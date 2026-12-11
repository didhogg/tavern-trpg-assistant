import { containedIn, KEY_PREFIX, scanResult, WI_WORLD } from '../ai/delivery'
import { getContext } from './context'
import type { EventHandler } from './types'

/**
 * 送给酒馆 AI 的那一头（P11-1 T3，执行文档 §4.5；接口和写法以 T0 真机试为准，见附录 A）：
 * - 常驻：setExtensionPrompt(key, value, position, depth, scan, role, filter)；键一律带 trpg-assistant. 前缀，别的插件的键不碰。
 * - 提到才送：WORLDINFO_ENTRIES_LOADED 时把本插件条目放进 chatLore（酒馆照常合并、判断关键词 / 预算 / 粘滞）。
 * - 记录：WORLDINFO_SCAN_DONE（预演和实发都有）记下本插件哪些条目触发了、哪些命中却被预算挤掉；
 *   CHAT_COMPLETION_PROMPT_READY（只看实发，dryRun 跳过）核对常驻块与触发块是否真的进了消息。
 * - 生成前：GENERATION_AFTER_COMMANDS 等送达内容算完（最多等 waitMs，算不完就用上一份，不卡住发送）。
 */
/** scan = 这段字参与世界书扫描（里面提到的名字能触发提到才送）。本插件的常驻块目前一律不扫（见 ai/delivery.ts）。 */
/** id = 块编号（names/<组>、head/<说明>、outlet/<出口>）；key = 酒馆键（前缀 + 序号 + 编号，酒馆按键名排序）；macro = 这一格只是 {{outlet::…}} 宏，不算本插件的正文。 */
export interface AiConstant { key: string; id: string; text: string; scan: boolean; macro?: boolean }
export interface AiDeliveryPayload {
  constants: AiConstant[]
  entries: Array<Record<string, unknown>>
  channel: { position: number; depth: number; role: number }
}
export interface AiRunRecord {
  at: number
  dryRun: boolean
  activated: number[]
  squeezed: number[]
}
export interface AiCalibration { at: number; missing: string[] }
/**
 * 本插件这一轮真正送进提示词的文字（最近一次预演或发送；AI 中心「本插件提示词」）。
 * 只留本插件自己交给酒馆的原文，按在酒馆整份提示词里出现的先后排；别人的内容（角色卡、世界书、别的插件）一概不留。
 * id = 块编号（常驻 / 提到才送）或 names/<组>（只给名字的一行）。missing = 本该进去却没在提示词里找到的。
 */
export interface AiSentPiece { id: string; text: string }
export interface AiSentSnapshot { at: number; dryRun: boolean; pieces: AiSentPiece[]; missing: string[] }

type ExtensionPrompts = Record<string, unknown>
type Ctx = ReturnType<typeof getContext> & {
  setExtensionPrompt: (key: string, value: string, position: number, depth: number, scan: boolean, role: number, filter?: (() => boolean) | null) => void
  extensionPrompts?: ExtensionPrompts
  generate?: (type: string, options: Record<string, unknown>, dryRun: boolean) => Promise<unknown>
}

let worldInfoTemplate: Promise<Record<string, unknown>> | null = null
/** 酒馆的世界书新条目模板（world-info.js 导出；TauriTavern 页面地址是 tauri://localhost/，要按页面地址拼）。 */
export function entryTemplate(): Promise<Record<string, unknown>> {
  worldInfoTemplate ??= import(/* @vite-ignore */ new URL('/scripts/world-info.js', location.href).href)
    .then((m: { newWorldInfoEntryTemplate?: Record<string, unknown> }) => {
      if (!m.newWorldInfoEntryTemplate) throw new Error('酒馆没有导出世界书条目模板（newWorldInfoEntryTemplate）')
      return m.newWorldInfoEntryTemplate
    })
  worldInfoTemplate.catch(() => { worldInfoTemplate = null })
  return worldInfoTemplate
}

/** 酒馆当前分词器数 token（getTokenCountAsync）；酒馆没就绪 = null。 */
export function tokenCounter(): ((text: string) => Promise<number>) | null {
  try {
    const fn = (getContext() as { getTokenCountAsync?: (s: string) => Promise<number> }).getTokenCountAsync
    return typeof fn === 'function' ? (text) => fn(text) : null
  } catch { return null }
}

export class AiChannelHost {
  private payload: AiDeliveryPayload = { constants: [], entries: [], channel: { position: 1, depth: 1, role: 0 } }
  private ownKeys = new Set<string>()
  private handlers: Array<[string, EventHandler]> = []
  private run: AiRunRecord | null = null
  /** 本轮临时跳过的块（块编号）：常驻块的 filter 与放世界书条目时看它；真发一次后清空。 */
  private readonly skipped = new Set<string>()

  constructor(private readonly deps: {
    /** 生成前等送达算完。 */
    ready: () => Promise<void>
    /** 算完之后、酒馆拼提示词之前再做的一步（P7-12：重掷「本次骰出」并换上新文字）。 */
    beforeSend?: () => Promise<void>
    onRun: (run: AiRunRecord) => void
    onCalibrate: (c: AiCalibration) => void
    /** 本插件这一轮真正送进去的文字（AI 中心「本插件提示词」）。 */
    onSent?: (p: AiSentSnapshot) => void
    waitMs?: number
  }) {}

  /** 酒馆还没就绪（或在测试里）= null：这时什么都不送、不清。 */
  private ctx(): Ctx | null {
    try { return getContext() as Ctx } catch { return null }
  }

  /** 挂上酒馆事件（插件启动时一次）。 */
  attach(): void {
    if (this.handlers.length) return
    const ctx = this.ctx()
    if (!ctx) return
    const t = ctx.event_types
    const on = (name: string | undefined, fn: EventHandler) => {
      if (!name) { console.warn('[trpg-assistant] 酒馆没有这个事件，AI 送达少一环', fn.name); return }
      ctx.eventSource.on(name, fn)
      this.handlers.push([name, fn])
    }
    on(t.WORLDINFO_ENTRIES_LOADED, (lore) => this.loreLoaded(lore))
    on(t.WORLDINFO_SCAN_DONE, (args) => this.scanDone(args))
    on(t.CHAT_COMPLETION_PROMPT_READY, (data) => this.promptReady(data))
    on(t.GENERATION_AFTER_COMMANDS, () => this.beforeGenerate())
  }

  detach(): void {
    const ctx = this.ctx()
    if (!ctx) return
    for (const [name, fn] of this.handlers) (ctx.eventSource.removeListener ?? ctx.eventSource.off)?.call(ctx.eventSource, name, fn)
    this.handlers = []
    this.clear()
  }

  /** 换上新的一份送达内容：常驻键按差量增删（只动本插件的键）。 */
  apply(next: AiDeliveryPayload): void {
    const ctx = this.ctx()
    if (!ctx) return
    const keep = new Set(next.constants.map((c) => c.key))
    for (const key of this.ownKeys) if (!keep.has(key)) this.removeKey(ctx, key)
    for (const c of next.constants) {
      if (!c.key.startsWith(KEY_PREFIX)) throw new Error(`常驻键必须带 ${KEY_PREFIX} 前缀：${c.key}`)
      const block = c.id
      ctx.setExtensionPrompt(c.key, c.text, next.channel.position, next.channel.depth, c.scan, next.channel.role, () => !this.skipped.has(block))
      this.ownKeys.add(c.key)
    }
    this.payload = next
  }

  /** 收尾：清掉所有本插件的常驻键（包括上次启动留下的），不再往世界书里放条目。 */
  clear(): void {
    const ctx = this.ctx()
    if (!ctx) return
    for (const key of this.ownKeys) this.removeKey(ctx, key)
    for (const key of Object.keys(ctx.extensionPrompts ?? {})) if (key.startsWith(KEY_PREFIX)) this.removeKey(ctx, key)
    this.ownKeys.clear()
    this.payload = { ...this.payload, constants: [], entries: [] }
  }

  /** 本轮临时跳过（下一次真发送不送这几块，发完自动恢复；预演不算）。 */
  skipOnce(blockIds: readonly string[]): void {
    for (const id of blockIds) this.skipped.add(id)
  }
  skippedBlocks(): string[] { return [...this.skipped] }

  /**
   * 预演一次（AI 中心「↻ 刷新」）：酒馆只拼装上下文、不发送、不建聊天记录、不读输入框（T0 试3 写法甲，约 0.5 秒）。
   * 拼装过程中照常发世界书扫描结束与消息拼好两个事件，所以这一轮的触发记录会跟着更新。
   */
  async preview(): Promise<void> {
    const ctx = this.ctx()
    if (!ctx) throw new Error('酒馆还没就绪')
    if (typeof ctx.generate !== 'function') throw new Error('这个版本的酒馆不能预演（没有 generate）')
    await ctx.generate('normal', {}, true)
  }

  private removeKey(ctx: Ctx, key: string): void {
    if (!key.startsWith(KEY_PREFIX)) return
    if (ctx.extensionPrompts && key in ctx.extensionPrompts) delete ctx.extensionPrompts[key]
    else ctx.setExtensionPrompt(key, '', 0, 0, false, 0)
    this.ownKeys.delete(key)
  }

  private loreLoaded(lore: unknown): void {
    this.run = { at: Date.now(), dryRun: false, activated: [], squeezed: [] }
    const chatLore = (lore as { chatLore?: unknown[] } | undefined)?.chatLore
    if (!Array.isArray(chatLore) || !this.payload.entries.length) return
    // 酒馆每次都重读世界书再发这个事件；防同一数组被别的监听者重复推，先去掉本插件的旧条目
    for (let i = chatLore.length - 1; i >= 0; i--) if ((chatLore[i] as { world?: unknown })?.world === WI_WORLD) chatLore.splice(i, 1)
    chatLore.push(...this.payload.entries.filter((e) => !this.skipped.has(String(e.comment))).map((e) => ({ ...e })))
  }

  private scanDone(args: unknown): void {
    if (!this.run) this.run = { at: Date.now(), dryRun: false, activated: [], squeezed: [] }
    const got = scanResult(args)
    this.run.activated = [...new Set([...this.run.activated, ...got.activated])]
    this.run.squeezed = [...new Set([...this.run.squeezed, ...got.squeezed])].filter((uid) => !this.run!.activated.includes(uid))
    this.deps.onRun({ ...this.run })
  }

  private promptReady(data: unknown): void {
    const d = (data ?? {}) as { chat?: Array<{ content?: unknown }>; dryRun?: boolean }
    if (this.run) { this.run.dryRun = !!d.dryRun; this.deps.onRun({ ...this.run }) }
    if (!Array.isArray(d.chat)) return
    const texts = d.chat.map((m) => (typeof m.content === 'string' ? m.content : JSON.stringify(m.content ?? '')))
    if (this.deps.onSent) {
      const candidates = [
        ...this.payload.constants.filter((c) => !c.macro && !this.skipped.has(c.id)).map((c) => ({ id: c.id, text: c.text })),
        ...this.payload.entries.filter((e) => this.run?.activated.includes(Number(e.uid))).map((e) => ({ id: String(e.comment ?? e.uid), text: String(e.content ?? '') })),
      ].filter((x) => x.text.trim())
      // 和 containedIn 同一口径（空白压成一格、比前 200 字）；只用来定先后与有没有进去，酒馆整份提示词不留
      const flat = texts.join('\n').replace(/\s+/g, ' ')
      const found = candidates.map((x) => ({ ...x, at: flat.indexOf(x.text.replace(/\s+/g, ' ').trim().slice(0, 200)) }))
      this.deps.onSent({
        at: Date.now(),
        dryRun: !!d.dryRun,
        pieces: found.filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map(({ id, text }) => ({ id, text })),
        missing: found.filter((x) => x.at < 0).map((x) => x.id),
      })
    }
    if (d.dryRun) return
    const all = texts.join('\n')
    const expected = [
      ...this.payload.constants.filter((c) => !c.macro && !this.skipped.has(c.id)).map((c) => ({ id: c.id, text: c.text })),
      ...this.payload.entries.filter((e) => this.run?.activated.includes(Number(e.uid))).map((e) => ({ id: String(e.comment ?? e.uid), text: String(e.content ?? '') })),
    ]
    this.deps.onCalibrate({ at: Date.now(), missing: expected.filter((x) => !containedIn(all, x.text)).map((x) => x.id) })
    this.skipped.clear()
  }

  private async beforeGenerate(): Promise<void> {
    const wait = this.deps.waitMs ?? 3000
    let timer: ReturnType<typeof setTimeout> | undefined
    await Promise.race([
      this.deps.ready()
        .then(() => this.deps.beforeSend?.())
        .catch((e: unknown) => console.warn('[trpg-assistant] AI 送达内容没算完，用上一份', e)),
      new Promise<void>((r) => { timer = setTimeout(r, wait) }),
    ])
    if (timer !== undefined) clearTimeout(timer)
  }
}
