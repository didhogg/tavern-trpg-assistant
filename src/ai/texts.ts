import { htmlToText } from '../core/html-text'
import { headingKey } from '../library/reader-content'
import { refKey } from '../core/saves/split'
import type { FetchResult } from '../library/scoped'
import type { EntryRef } from '../library/scopes'
import type { AiPersist } from './persist'
import type { PoolOwn } from './pool'

/**
 * 给 AI 的文字（P11-1 T2b）：资料块 = 【库】里本战役选定版本的条目，经作者「导出 Markdown」整机出完整纯文字（D1，不概括不截断）；
 * 自建块 = 它自己存的说明（和物品卡「说明」页同一个转法）。每块第一行是标题行，AI 靠它知道这段在讲什么。
 * token 按酒馆当前分词器数，同一段文字只数一次。
 */
export interface AiText { title: string; text: string }

/**
 * 作者整条导出顺手记下的分块（P11-2 ④，frame aiMarkdown）：pieces = 作者拼好的各段（职业 = 各级特性、种族 = 属性 + 正文……），
 * 有名字的段才有 key（段名 + 第几个同名，和书的小节同一种编号）；fluff = 描述那一段。作者这一类不走通用渲染 = pieces 为 null。
 */
export interface AiPiece { key: string | null; name: string | null; level: number | null; text: string }
export interface AiSplit { body: string; pieces: AiPiece[] | null; fluff: string | null }
/** 作者导出原样给回来的（frame aiMarkdown 的结果）。 */
export interface AiRendered { whole: string; body: string; pieces: Array<{ name: string | null; level: number | null; text: string }> | null; fluff: string | null }

/** names = 这条的几种叫法（中文名、英文名、所属职业），提到才送的触发词用；text = 整条（和以前一样）。 */
export type AiTextResult = (AiText & { ok: true; names: string[]; split?: AiSplit }) | { ok: false; reason: string }

/** 作者导出 → 分块（给有名字的段编号）。 */
export function splitOf(r: AiRendered): AiSplit {
  const counts = new Map<string, number>()
  const pieces = r.pieces?.map((p) => {
    if (!p.name) return { ...p, key: null }
    const k = headingKey(p.name)
    const i = counts.get(k) ?? 0
    counts.set(k, i + 1)
    return { ...p, key: `${k}#${i}` }
  }) ?? null
  return { body: r.body, pieces, fluff: r.fluff }
}

export interface AiTextDeps {
  /** 本战役的【库】按引用取条目（选定版本；ScopedLibrary.fetch）。 */
  fetch: (refs: EntryRef[]) => Promise<FetchResult[]>
  /** 作者小窗整条导出（frame aiMarkdown）。 */
  render: (ref: EntryRef, item: unknown) => Promise<AiRendered>
  /** 【库】版本戳：库变了（换版本、装卸书）缓存作废。 */
  stamp: () => Promise<string>
  /** 跨刷新留着（键前缀区分战役）；不给 = 只在内存里。 */
  persist?: { store: AiPersist; prefix: string }
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 标题行：中文名（英文名）。英文名取作者中文数据自带的 ENG_name。 */
export function entryTitle(item: unknown, fallback: string): string {
  const o = item && typeof item === 'object' ? item as Record<string, unknown> : {}
  const name = str(o.name) || fallback
  const eng = str(o.ENG_name)
  return `【资料·${name}${eng && eng !== name ? `（${eng}）` : ''}】`
}

/**
 * 条目的几种叫法：中文名、作者中文数据自带的英文名 ENG_name；作者数据写着属于哪个职业的（子职 className）也算——
 * 提到职业时子职跟着来（P11-2 ④：AI 拿到人物真有的子职特性）。
 */
export function entryNames(item: unknown): string[] {
  const o = item && typeof item === 'object' ? item as Record<string, unknown> : {}
  return [...new Set([str(o.name), str(o.ENG_name), str(o.className)].filter(Boolean))]
}

export function ownText(own: PoolOwn): AiText {
  const title = `【${own.kind === 'effect' ? '效果' : '自建'}·${own.actorName}·${own.name}】`
  return { title, text: htmlToText(own.html) }
}

export class AiTexts {
  private stampNow = ''
  private readonly cache = new Map<string, AiTextResult>()
  /** 正在导出的（同一条同时被要两次只导出一次）。 */
  private readonly inflight = new Map<string, Promise<AiTextResult>>()

  constructor(private readonly deps: AiTextDeps) {}

  /** 库版本变了：内存里的全部作废。 */
  private async sync(): Promise<string> {
    const stamp = await this.deps.stamp()
    if (stamp !== this.stampNow) { this.cache.clear(); this.inflight.clear(); this.stampNow = stamp }
    return stamp
  }

  private persistKey(key: string): string { return `${this.deps.persist!.prefix}${key}` }

  /** 内存里没有的，到跨刷新的缓存里找（只认导出成功的；同一个库版本）。 */
  private async loadSaved(keys: string[], stamp: string): Promise<void> {
    const persist = this.deps.persist
    const missing = keys.filter((k) => !this.cache.has(k))
    if (!persist || !missing.length) return
    const saved = await persist.store.getMany(missing.map((k) => this.persistKey(k)), stamp)
    if (stamp !== this.stampNow) return
    for (const k of missing) {
      const v = saved.get(this.persistKey(k)) as AiTextResult | undefined
      if (v?.ok) this.cache.set(k, v)
    }
  }

  /** 已经导出过的（这次刷新之前导出过的也算；不取、不导出）。开着的库候选上千条时，送达先用已有的，其余后台慢慢导出。 */
  async peek(refs: EntryRef[]): Promise<Map<string, AiTextResult>> {
    const stamp = await this.sync()
    await this.loadSaved(refs.map(refKey), stamp)
    const out = new Map<string, AiTextResult>()
    for (const r of refs) { const hit = this.cache.get(refKey(r)); if (hit) out.set(refKey(r), hit) }
    return out
  }

  /** 一批资料块的文字（同一批一起取，小窗一条一条导出）；没装 / 找不到的给原因，不报错。 */
  async entries(refs: EntryRef[]): Promise<Map<string, AiTextResult>> {
    const stamp = await this.sync()
    await this.loadSaved(refs.map(refKey), stamp)
    const out = new Map<string, AiTextResult>()
    const waiting: Array<[string, Promise<AiTextResult>]> = []
    const todo: EntryRef[] = []
    const queued = new Set<string>()
    for (const r of refs) {
      const key = refKey(r)
      const hit = this.cache.get(key)
      if (hit) out.set(key, hit)
      else if (this.inflight.has(key)) waiting.push([key, this.inflight.get(key)!])
      else if (!queued.has(key)) { queued.add(key); todo.push(r) }
    }
    if (todo.length) {
      const job = this.exportMany(todo, stamp)
      for (const r of todo) {
        const key = refKey(r)
        const one = job.then((m) => m.get(key) ?? { ok: false as const, reason: '【库】里找不到这一条' })
        this.inflight.set(key, one)
        waiting.push([key, one])
      }
      job.finally(() => { for (const r of todo) this.inflight.delete(refKey(r)) }).catch(() => undefined)
    }
    for (const [key, p] of waiting) out.set(key, await p)
    return out
  }

  /** 取 + 作者导出一批，写进内存与跨刷新缓存。 */
  private async exportMany(todo: EntryRef[], stamp: string): Promise<Map<string, AiTextResult>> {
    const out = new Map<string, AiTextResult>()
    const fetched = await this.deps.fetch(todo)
    const fresh: Array<{ key: string; value: unknown }> = []
    for (const row of fetched) {
      const key = refKey(row.ref)
      let result: AiTextResult
      if (!row.ok) result = { ok: false, reason: row.reason === 'not-installed' ? '这本书没装' : '【库】里找不到这一条' }
      else {
        try {
          const r = await this.deps.render(row.ref, row.item)
          result = { ok: true, title: entryTitle(row.item, row.ref.hash), text: r.whole, names: entryNames(row.item), split: splitOf(r) }
          if (this.deps.persist) fresh.push({ key: this.persistKey(key), value: result })
        } catch (e) {
          console.warn(`[trpg-assistant] AI 资料块：作者导出「${key}」失败`, e)
          result = { ok: false, reason: `作者导出失败：${e instanceof Error ? e.message : String(e)}` }
        }
      }
      if (stamp === this.stampNow) this.cache.set(key, result)
      out.set(key, result)
    }
    if (stamp === this.stampNow) this.deps.persist?.store.putMany(fresh, stamp)
    return out
  }
}

/** 数 token：酒馆当前分词器（getTokenCountAsync）；同一段文字只数一次。 */
export class AiTokens {
  private readonly cache = new Map<string, number>()
  constructor(private readonly count: (text: string) => Promise<number>, private readonly max = 5000) {}

  /** 数过的直接给，没数过 = undefined（不去数）。 */
  known(text: string): number | undefined { return this.cache.get(text) }

  async of(text: string): Promise<number> {
    const hit = this.cache.get(text)
    if (hit !== undefined) return hit
    const n = await this.count(text)
    if (this.cache.size >= this.max) this.cache.delete(this.cache.keys().next().value as string)
    this.cache.set(text, n)
    return n
  }
}

/**
 * K1（执行文档 §5.1、§8 T0 试 4 实测）：「提到才送」候选条数 → 每次生成前大约多等几秒。实测点之间按直线估，超出最后一点按最后一段斜率外推。
 * 只是给玩家看的估计；超过 warnAt 条界面变黄提醒。
 */
export const K1_MEASURED: ReadonlyArray<readonly [number, number]> = [[0, 0], [1000, 0.3], [3000, 0.75], [10000, 4]]
export const K1_WARN_AT = 3000
export function estimateDelay(candidates: number): number {
  const pts = K1_MEASURED
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]
    if (candidates <= x1 || i === pts.length - 1) return Math.max(0, y0 + (y1 - y0) * (candidates - x0) / (x1 - x0))
  }
  return 0
}
