import { defineStore } from 'pinia'
import { computed, watch } from 'vue'
import { isBannedKey, liveActorIds, pruneAiSettings, readAiSettings, type AiChannel, type AiMode, type AiOverride, type AiPartMode, type AiPool, type AiSendMode, type AiSettings, type AiVisibleMode } from '../ai/settings'
import { clearOverrides, presetOf, resetPreset as resetPresetOf, setNode, setOverrideMode, switchMode } from '../ai/tree'
import { aiView, summarize, type AiView, type AiViewBlock, type AiViewNode } from '../ai/view'
import { importSaveRefs as importSaveRefsOf } from '../ai/pool'
import type { AiTableShow } from '../ai/roll-marks'
import { bookChain, isBookId, type BookChoice, type BookId, type BookOutline } from '../ai/books'
import { hashValue } from '../core/hash'
import { systemSpec } from '../rules/system-modules'
import { personBlocks, rosterListText, type PersonBlock } from '../ai/people-text'
import { ROSTER_CATEGORIES } from '../rules/kernel/people-roster'
import { useRosterStore } from './roster'
import { createAiDelivery } from './ai-delivery'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useToastStore } from './toast'

/**
 * AI 开关表的状态入口（P11-1 T1）。读：当前存档里的开关表（坏项已换回默认）。
 * 写只有一个入口 write：走当前数据的统一写入（先改内存、稍后写盘），顺手清掉主人已被彻底清除的设置。
 * 批量操作（切模式、套预设、一键导入、树上批量勾）用 batch：写完弹 6 秒「撤销」提示条，撤销 = 整张表回到操作前。
 */
/** 库条目编号 ref:<库>|<类别>|<编号>（三段都有才算）。 */
const isEntryRef = (id: string): boolean => /^ref:[^|]+\|[^|]+\|.+/.test(id)
/**
 * 不在开关树上也能直接点亮的编号：库条目（T6，在资料库里点亮）、书 / 章 / 小节（T7，在阅读器里点亮）。
 * 写成它自己的手改；下次重算就进树（书：开关表里提到过的书才读章节进树）。
 */
export const isLightable = (id: string): boolean => isEntryRef(id) || isBookId(id)

export const useAiStore = defineStore('ai', () => {
  const campaign = useCampaignStore()
  const toast = useToastStore()
  const app = useAppStore()
  const roster = useRosterStore()

  const read = computed(() => {
    const out = readAiSettings(campaign.workspace?.data.ai)
    if (out.problems.length) console.warn('[trpg-assistant] AI 开关表有项目读不懂，已按默认处理：', out.problems.join('、'))
    return out
  })
  const settings = computed<AiSettings>(() => read.value.settings)
  const problems = computed(() => read.value.problems)

  /** 唯一写入口。 */
  function write(update: (current: AiSettings) => AiSettings): void {
    campaign.updateData((data) => {
      const current = readAiSettings(data.ai).settings
      const next = pruneAiSettings(update(current), liveActorIds(data))
      return { ...data, ai: next }
    })
  }

  /** 批量操作：写入后给一条可撤销的提示条。 */
  function batch(label: string, update: (current: AiSettings) => AiSettings): void {
    const before = campaign.workspace?.data.ai
    write(update)
    toast.push('undo', label, () => {
      campaign.updateData((data) => {
        const rest = { ...data }
        if (before === undefined) delete rest.ai
        else rest.ai = before
        return rest
      })
    })
  }

  /** 当前战役的体系（dnd5e……）；没有战役 = null。 */
  const family = (): string | null => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null)

  /**
   * 人物给 AI 的文字（P11-1 T2c，驾驶员 12-11）：作者整机 GG Sheet Export 导出、按体系登记分块（ai/people-text.ts）。
   * 存档里这个人没变就用上次的（一个人一份）；一个一个排队，不并发占小窗。
   */
  const personCache = new Map<string, { fp: string; blocks: PersonBlock[] }>()
  let personQueue: Promise<unknown> = Promise.resolve()
  function personText(actorId: string): Promise<PersonBlock[]> {
    const run = personQueue.then(async () => {
      const zones = systemSpec(family())?.ai?.people
      const ownerKey = campaign.owner?.ownerKey
      if (!zones?.length || !ownerKey) throw new Error('这个规则体系的人物还不能给 AI')
      const kernel = campaign.workspace?.data.kernel as { actors?: Array<{ id?: string; adjustments?: Record<string, unknown> }> } | undefined
      const actor = kernel?.actors?.find((a) => a.id === actorId)
      if (!actor) throw new Error(`存档里没有这个人物：${actorId}`)
      const fp = hashValue(actor)
      const hit = personCache.get(actorId)
      if (hit && hit.fp === fp) return hit.blocks
      const blocks = personBlocks(await app.svc().backend.ai.person(ownerKey, actorId, zones, fp), zones, actor.adjustments)
      personCache.set(actorId, { fp, blocks })
      return blocks
    })
    personQueue = run.then(() => undefined, () => undefined)
    return run
  }

  /** 各分类的名单块（人物列表同一份行）。 */
  function rosterLists(): PersonBlock[] {
    return ROSTER_CATEGORIES.flatMap((cat) => rosterListText(cat, roster.rows) ?? [])
  }

  /**
   * 送达（P11-1 T3）：开关表、存档、人物名单一变就（防抖后）整份重算交给酒馆；总开关关 / 没有战役 = 清掉本插件的键。
   * 插件启动时挂上酒馆事件（App.vue 启动时就建这个状态入口）。
   */
  const delivery = createAiDelivery({
    settings: () => settings.value,
    spec: () => systemSpec(family()) ?? null,
    ownerKey: () => campaign.owner?.ownerKey ?? null,
    data: () => (campaign.workspace?.data as Record<string, unknown> | undefined) ?? null,
    backend: () => app.svc().backend,
    personText,
    rosterList: (cat) => ((ROSTER_CATEGORIES as readonly string[]).includes(cat) ? rosterListText(cat as (typeof ROSTER_CATEGORIES)[number], roster.rows) : null),
  })
  delivery.attach()
  watch(() => [settings.value, campaign.owner?.ownerKey, campaign.workspace?.data, roster.rows], () => delivery.schedule(), { immediate: true })

  // ───────── 给界面的统一入口（P11-1 T4，执行文档 §4.7）：读 = view；写 = 下面几个，全部经 write / batch 进存档 ─────────

  /** 一次给全：总开关、模式、预设、数据池、树（每节点汇总）、块（原文、状态、token）、这一轮触发、实发校准。 */
  const view = computed<AiView>(() => aiView({
    settings: settings.value,
    ai: systemSpec(family())?.ai,
    snapshot: delivery.snapshot.value,
    tokens: delivery.tokens.value,
    run: delivery.lastRun.value,
    skipped: delivery.skippedList.value,
    calibration: delivery.calibration.value,
    sent: delivery.sent.value,
  }))

  const aiSpec = () => systemSpec(family())?.ai
  function treeOrThrow() {
    const tree = delivery.snapshot.value?.tree
    if (!tree) throw new Error('AI 开关树还没算好（没有战役或体系不支持）')
    return tree
  }

  /**
   * 改节点（树上任何一层；按当前模式落位，见 tree.ts setNode）。一次可改几个（人物页一个分页管好几个分区），只写一次存档。
   * mode = 送法；keys = 提到才送的触发词（空数组 / null = 回到自动生成）；reset = 清掉这个节点覆盖到的手改送法。
   * 库条目（ref:…）不在树上也能改：在资料库里直接点亮一条存档里没有的，写成它自己的手改，下次重算就出现在「开着的库」那一组（T6）。
   */
  function set(target: string | readonly string[], patch: { mode?: AiSendMode; keys?: string[] | null; reset?: true }): void {
    const tree = treeOrThrow()
    const ids = typeof target === 'string' ? [target] : [...target]
    for (const id of ids) if (!tree.byId.has(id) && !isLightable(id)) throw new Error(`开关树上没有这个节点：${id}`)
    write((cur) => {
      let next = cur
      for (const nodeId of ids) {
        const inTree = tree.byId.has(nodeId)
        if (patch.reset) next = inTree ? clearOverrides(next, tree, nodeId) : setOverrideMode(next, nodeId, null)
        if (patch.mode) next = inTree ? setNode(next, tree, aiSpec(), nodeId, patch.mode) : setOverrideMode(next, nodeId, patch.mode === 'inherit' ? null : patch.mode)
        if (patch.keys !== undefined) {
          const keys = (patch.keys ?? []).map((k) => k.trim()).filter(Boolean)
          const prev = { ...next.overrides[nodeId] }
          if (keys.length) prev.keys = keys
          else delete prev.keys
          const overrides = { ...next.overrides }
          if (Object.keys(prev).length) overrides[nodeId] = prev
          else delete overrides[nodeId]
          next = { ...next, overrides }
        }
      }
      return next
    })
  }

  /** 眼睛看到的样子：一个节点 / 一块，或几块合起来（view.ts summarize）；库条目还没进树 = 不送。 */
  function look(target: string | readonly string[]): AiViewNode | AiViewBlock | null {
    if (typeof target !== 'string') return summarize(view.value, target)
    const hit = view.value.blocks.find((b) => b.id === target) ?? view.value.nodes.find((n) => n.id === target)
    if (hit) return hit
    // 刚点亮、还没重算进树的库条目 / 书：先按开关表里的手改送法显示（书的小节跟章、章跟整本），不等下一次重算
    const chain = isEntryRef(target) ? [target] : isBookId(target) ? bookChain(target) : []
    const m = chain.map((id) => settings.value.overrides[id]?.mode).find((x): x is Exclude<AiSendMode, 'inherit'> => !!x && x !== 'inherit')
    if (!m) return null
    return { id: target, label: target, parent: null, mode: m, overridden: settings.value.overrides[target]?.mode === m, status: m === 'off' ? 'off' : m === 'mention' ? 'waiting' : m === 'names' ? 'names' : 'constant' }
  }

  /** 从「不送」点亮时用哪种送法：上次的可见送法（lastVisible），从没设过 = fallback。 */
  const lightMode = (id: string, fallback: AiVisibleMode): AiVisibleMode => settings.value.overrides[id]?.lastVisible ?? fallback
  /** 现在算不算「有送」（眼睛亮着）：全送 / 半送 = 是。 */
  function shownOf(target: string | readonly string[]): boolean {
    const node = look(target)
    return !!node && ('check' in node ? node.check === 'on' || node.check === 'mixed' : node.mode !== 'off')
  }

  /**
   * 眼睛单击（§6.3）：有送的（全送 / 半送）→ 不送；不送 → 恢复上次的可见送法（lastVisible），从没设过 = fallback（本机偏好「点亮默认送法」）。
   * 几块一起时：都不送才算「不送」，点亮时每块各自恢复自己上次的送法。
   */
  function flip(target: string | readonly string[], fallback: AiVisibleMode): void {
    const ids = typeof target === 'string' ? [target] : [...target]
    if (!look(target) && !ids.every(isLightable)) throw new Error(`开关树上没有这个节点：${ids.join('、')}`)
    if (shownOf(target)) { set(ids, { mode: 'off' }); return }
    const byMode = new Map<AiVisibleMode, string[]>()
    for (const id of ids) {
      const m = lightMode(id, fallback)
      byMode.set(m, [...(byMode.get(m) ?? []), id])
    }
    for (const [mode, list] of byMode) set(list, { mode })
  }

  /**
   * 区块树的勾选框（§6.5 面板 1 第 2 段）：勾掉 = 不送；勾上（含从半选 ⊟ 再点）= 全选，送法用节点自己设的可见送法，
   * 没设过就用它现在统一的送法，再不行用 fallback（本机偏好「点亮默认送法」）。
   */
  function tick(nodeId: string, on: boolean, fallback: AiVisibleMode): void {
    if (!on) { set(nodeId, { mode: 'off' }); return }
    const node = view.value.nodes.find((n) => n.id === nodeId)
    if (!node) throw new Error(`开关树上没有这个节点：${nodeId}`)
    const visible = (m: string | null | undefined): m is AiVisibleMode => m === 'constant' || m === 'mention' || m === 'names'
    set(nodeId, { mode: visible(node.own) ? node.own : visible(node.mode) ? node.mode : settings.value.overrides[nodeId]?.lastVisible ?? fallback })
  }

  /** 「↺ 清除手改」/「↺ 重置为自动」：去掉全部手改送法（触发词等照留），可撤销。 */
  function resetAll(): void {
    const tree = treeOrThrow()
    batch('清除全部手改', (cur) => clearOverrides(cur, tree))
  }

  /** 总开关。 */
  function toggle(on: boolean = !settings.value.enabled): void { write((cur) => ({ ...cur, enabled: on })) }

  /** 切模式（不丢配置；切回手动时 keep = 'current' 把当前生效的写成手动清单，'previous' = 恢复之前的手动清单）。 */
  function setMode(to: AiMode, keep: 'current' | 'previous' = 'current'): void {
    const tree = treeOrThrow()
    batch(`切到${to === 'manual' ? '手动' : to === 'semi' ? '半自动' : '自动'}`, (cur) => switchMode(cur, tree, aiSpec(), to, keep))
  }

  /** 自动模式选预设（微调各自保留）。 */
  function setPreset(id: string): void {
    const preset = presetOf(aiSpec(), id)
    if (!preset) throw new Error(`没有这套预设：${id}`)
    batch(`套用预设「${preset.label}」`, (cur) => ({ ...cur, mode: 'auto', preset: id }))
  }

  /** 「恢复此预设默认」。 */
  function resetPreset(): void { batch('恢复预设默认', (cur) => resetPresetOf(cur)) }

  /** 数据池与库类别：半自动写自己的；自动写进当前预设的微调；手动模式不扫池。 */
  function setPool(pool: AiPool, kinds?: string[]): void {
    if (settings.value.mode === 'manual') throw new Error('手动模式没有数据池（只送你点亮的）')
    write((cur) => {
      if (cur.mode === 'semi') return { ...cur, semiPool: pool, ...(kinds ? { semiKinds: [...kinds] } : {}) }
      if (cur.mode === 'auto' && cur.preset) {
        const tweak = cur.presetTweaks[cur.preset] ?? {}
        return { ...cur, presetTweaks: { ...cur.presetTweaks, [cur.preset]: { ...tweak, pool, ...(kinds ? { kinds: [...kinds] } : {}) } } }
      }
      return cur
    })
  }
  const setKinds = (kinds: string[]): void => setPool(view.value.pool?.pool ?? 'save+library', kinds)

  /** 通道参数（常驻块位置 / 深度 / 角色、扫描深度、粘滞、递归）。 */
  function setChannel(patch: Partial<AiChannel>): void { write((cur) => ({ ...cur, channel: { ...cur.channel, ...patch } })) }

  /** 资料条目里一块的送法（P11-2 ④）：mode = null 去掉手改，回到默认（手动 = 跟条目；自动 / 半自动 = 体系登记的默认）。 */
  function setPart(blockId: string, key: string, mode: AiPartMode | null): void {
    write((cur) => {
      const prev = cur.overrides[blockId] ?? {}
      const parts = { ...(prev.parts ?? {}) }
      if (mode) parts[key] = mode
      else delete parts[key]
      const next: AiOverride = { ...prev, parts }
      if (!Object.keys(parts).length) delete next.parts
      const overrides = { ...cur.overrides }
      if (Object.keys(next).length) overrides[blockId] = next
      else delete overrides[blockId]
      return { ...cur, overrides }
    })
  }

  /** 这一块里的骰表怎么给 AI（P7-12）：null = 去掉手改，跟通道参数。 */
  function setTableShow(blockId: string, show: AiTableShow | null): void {
    write((cur) => {
      const next: AiOverride = { ...(cur.overrides[blockId] ?? {}) }
      if (show) next.tableShow = show
      else delete next.tableShow
      const overrides = { ...cur.overrides }
      if (Object.keys(next).length) overrides[blockId] = next
      else delete overrides[blockId]
      return { ...cur, overrides }
    })
  }

  /** 不当触发词（P11-2 ②）：加进名单 / 从名单拿掉；自动生成的触发词遇到名单里的词就不用。 */
  function banKey(word: string): void {
    const w = word.trim()
    if (!w) return
    write((cur) => (isBannedKey(cur.bannedKeys, w) ? cur : { ...cur, bannedKeys: [...cur.bannedKeys, w] }))
  }
  function unbanKey(word: string): void {
    write((cur) => ({ ...cur, bannedKeys: cur.bannedKeys.filter((b) => !isBannedKey([word], b)) }))
  }

  /** 手动模式「一键导入当前存档引用」：存档池全部点亮（提到才送）。 */
  async function importSaveRefs(): Promise<void> {
    const ownerKey = campaign.owner?.ownerKey
    const data = campaign.workspace?.data as Record<string, unknown> | undefined
    if (!ownerKey || !data) throw new Error('没有打开的战役')
    const pool = await app.svc().backend.ai.pool(ownerKey, data)
    batch('一键导入存档引用', (cur) => importSaveRefsOf(cur, pool))
  }

  /** 本轮临时跳过（只影响下一次真发送，不进存档）。 */
  const skipOnce = (blockIds: string[]): void => delivery.skipOnce(blockIds)
  /** AI 中心「↻ 刷新」：重算 + 酒馆预演一次（不发送）。 */
  const preview = (): Promise<void> => delivery.preview()

  // ───────── 书（T7）：阅读器与书籍管理器读写同一份开关；下面几个是读章节 / 原文 / 估 token 的入口 ─────────

  /** 本战役开着的书与冒险（「+ 选择书籍…」）。 */
  async function books(): Promise<BookChoice[]> {
    const ownerKey = campaign.owner?.ownerKey
    if (!ownerKey) throw new Error('没有打开的战役')
    return app.svc().backend.ai.books(ownerKey)
  }
  /** 书籍管理器「清空本书」：这本书（含各章各节）的手改送法与触发词全部去掉 = 不再送；可撤销。 */
  function clearBook(bookId: string): void {
    if (!isBookId(bookId)) throw new Error(`不是书的编号：${bookId}`)
    batch('清空这本书的 AI 设置', (cur) => ({ ...cur, overrides: Object.fromEntries(Object.entries(cur.overrides).filter(([id]) => id !== bookId && !id.startsWith(`${bookId}/`))) }))
  }
  /** 一本书的章与小节块（编号和送达同一套）。 */
  const outline = (book: BookId): Promise<BookOutline> => delivery.outline(book)
  /** 书的一块要送的纯文字与 token（不管现在送不送）。 */
  const peek = (blockId: string): Promise<{ title: string; text: string; tokens: number | null }> => delivery.peekBook(blockId)
  /** 书 / 章合起来约多少 token（不管送不送）；数不出来 = null。 */
  const measure = (nodeId: string): Promise<number | null> => delivery.measureBook(nodeId)
  /**
   * 整章 / 整本设常驻前的确认（§6.7 第 5 条）：超过通道参数「整章确认阈值」就返回约多少 token，没超 / 不是书的章或整本 = null。
   */
  async function overLimit(target: string, mode: AiSendMode): Promise<number | null> {
    if (mode !== 'constant' || !isBookId(target) || bookChain(target).length > 2) return null
    const tokens = await delivery.measureBook(target)
    return tokens !== null && tokens > settings.value.channel.chapterLimit ? tokens : null
  }

  return { settings, problems, write, batch, personText, rosterLists, delivery, view, set, toggle, setMode, setPreset, resetPreset, setPool, setKinds, setChannel, setPart, setTableShow, banKey, unbanKey, importSaveRefs, skipOnce, flip, look, tick, resetAll, preview, books, outline, peek, overLimit, lightMode, shownOf, clearBook, measure }
})
