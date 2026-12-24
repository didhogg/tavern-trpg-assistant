// 笔记与对象之间的双向索引（P8-5E E1，规划 §1.5、§3）：可丢弃、可重建、只在内存里，永不落盘。
//   移植自 Foam（foambubble/foam，MIT，packages/foam-core/src/model/graph.ts，提交 3e2911e，2026-12-19）的图结构与更新协议：
//   links（来源 → 它的出边）、backlinks（目标 → 指向它的入边）、placeholders（被指向却不存在的目标 = 失联）三张表；
//   改一份来源先撤掉它旧的全部出边、再连上新的；删来源只撤自己的边；增量维护的结果必须和从头重建一模一样（测试照 graph-incremental.test.ts 的做法）。
//   改动：Foam 的来源是文件、目标靠「文件名 / 目录名」解析（还要处理重名竞争、目录索引）——这正是本项目禁止的按名字猜，全部去掉；
//   这里来源和目标都是稳定身份的键（refKey / 笔记页键），没有解析这一步；一条边带「依据」（挂接 / 正文提及 / 手动）和来源页的返回位置；
//   限知过滤放在输出层（visible 回调），索引里存全量，所以删笔记、清文件前的「谁在用」检查仍然看得到隐藏的来源。
import type { HolderRef, TargetRef } from './refs'
import { refKey } from './refs'
import { linksIn } from './note-tags'
import { areaMentions } from './relations'
import { isExt } from './lineage'
import { noteRefs } from './journal'
import { readNoteLinks, readRelLinks } from './note-links'
import { MAP_FLAG } from './data'
import { bodyEnvOf, pageEntries, type BodyEnv } from './note-body'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export type Reason = 'attach' | 'mention' | 'manual'
export interface Connection {
  /** 来源的键：持有者 refKey，或某一页 pageKey。 */
  source: string
  /** 目标的键：持有者 / 实体 refKey，或笔记（整篇）/ 笔记某一页 noteKey。 */
  target: string
  reason: Reason
  /** 依据来自哪一页的哪里（正文提及时给，返回位置用）。 */
  at?: { note: string; page: string }
}

export const pageKey = (note: string, page: string): string => JSON.stringify(['page', note, page])
export const noteKey = (note: string, page?: string): string => JSON.stringify(['note', note, page ?? null])

export class NoteIndex {
  readonly links = new Map<string, Connection[]>()
  readonly backlinks = new Map<string, Connection[]>()
  /** 笔记 → 它有出边的页的来源键（不用每次翻全部来源去找一篇笔记的页）。 */
  private readonly byNote = new Map<string, Set<string>>()
  /** 目标是否存在：由调用方给（场景 / 要素 / 笔记页 / 人物 / 条目各自知道）；不存在的目标 = 失联，不删边。 */
  constructor(private exists: (target: string) => boolean = () => true) {}

  setExists(fn: (target: string) => boolean): void { this.exists = fn }

  /** 每份「贡献」（一页正文、一个持有者的原生挂接、一个持有者的扩展挂接…）现在的全部出边；同一个来源可以有几份贡献，互不覆盖。 */
  private readonly parts = new Map<string, readonly Connection[]>()
  /** 这份贡献现在的全部出边（先撤旧的、再连新的）。交回边是不是真的变了：重算出来一模一样的不动。 */
  set(part: string, next: readonly Connection[]): boolean {
    const old = this.parts.get(part)
    if (JSON.stringify(old ?? []) === JSON.stringify(next)) return false
    this.remove(part)
    if (!next.length) return true
    this.parts.set(part, next)
    for (const c of next) {
      const o = this.links.get(c.source); if (o) o.push(c); else this.links.set(c.source, [c])
      const a = this.backlinks.get(c.target); if (a) a.push(c); else this.backlinks.set(c.target, [c])
      if (c.at) { const set = this.byNote.get(c.at.note) ?? new Set<string>(); set.add(c.source); this.byNote.set(c.at.note, set) }
    }
    return true
  }
  /** 一篇笔记里有出边的页（页来源键）。 */
  pagesOf(note: string): string[] { return [...(this.byNote.get(note) ?? [])] }
  /** 贡献没了：只撤它自己的边（按边对象本身认，不动同一来源的别份贡献）。 */
  remove(part: string): boolean {
    const old = this.parts.get(part)
    if (!old) return false
    const mine = new Set(old)
    for (const c of old) {
      const rest = (this.backlinks.get(c.target) ?? []).filter((x) => !mine.has(x))
      if (rest.length) this.backlinks.set(c.target, rest); else this.backlinks.delete(c.target)
      const out = (this.links.get(c.source) ?? []).filter((x) => !mine.has(x))
      if (out.length) this.links.set(c.source, out); else { this.links.delete(c.source); if (c.at) { const set = this.byNote.get(c.at.note); set?.delete(c.source); if (set && !set.size) this.byNote.delete(c.at.note) } }
    }
    this.parts.delete(part)
    return true
  }
  /** 指向 target 的全部入边（全量，含隐藏来源；对外用 backlinksOf 过滤）。 */
  incoming(target: string): Connection[] { return this.backlinks.get(target) ?? [] }
  /** 被指向却不存在的目标（失联）。 */
  get placeholders(): string[] { return [...this.backlinks.keys()].filter((t) => !this.exists(t)) }

  /** 对外的入边：先过滤（visible 回调按来源判断可见）、再按来源去重合并依据。过滤在前，计数也只数过滤后的。 */
  backlinksOf(target: string, visible: (c: Connection) => boolean = () => true): Array<{ source: string; reasons: Reason[]; at: Array<{ note: string; page: string }> }> {
    const out = new Map<string, { source: string; reasons: Set<Reason>; at: Array<{ note: string; page: string }> }>()
    for (const c of this.incoming(target)) {
      if (!visible(c)) continue
      const e = out.get(c.source) ?? { source: c.source, reasons: new Set<Reason>(), at: [] }
      e.reasons.add(c.reason)
      if (c.at && !e.at.some((a) => a.note === c.at!.note && a.page === c.at!.page)) e.at.push(c.at)
      out.set(c.source, e)
    }
    return [...out.values()].map((e) => ({ source: e.source, reasons: [...e.reasons], at: e.at }))
  }
}

// ───── 把存档里的东西变成来源的出边（每份来源单独算，换了才重算） ─────
const noteTargetOfLink = (t: ReturnType<typeof linksIn>[number]['target']): string | null => {
  switch (t.kind) {
    case 'note': return noteKey(t.note, t.page)
    case 'item': return refKey({ kind: 'item', actor: t.actor, item: t.item })
    case 'person': return refKey({ kind: 'actor', actor: t.person })
    case 'entry': return refKey({ kind: 'entry', set: t.set, prop: t.prop, hash: t.hash })
    case 'heading': return noteKey(t.note, t.page)
    case 'embedded': return refKey(t)
    case 'file': return null // 附件不是「关联的对象」，在「图片与附件」组里显示
    case 'feature': case 'scene': return null // 地点和地图由 areaMentions 一起数
  }
}

/** 一页正文的出边：{@link … trpg:…} 链接和 {@area 字|要素键} 提及；ext（包外）的目标原样当失联目标连着。 */
export function pageConnections(note: string, page: string, entries: unknown): Connection[] {
  const source = pageKey(note, page), at = { note, page }
  const out: Connection[] = []
  for (const l of linksIn(entries)) { const target = noteTargetOfLink(l.target); if (target) out.push({ source, target, reason: 'mention', at }) }
  for (const key of areaMentions(entries)) {
    const i = key.indexOf('/')
    if (isExt(key)) out.push({ source, target: key, reason: 'mention', at })
    else if (key.startsWith('scene:')) out.push({ source, target: refKey({ kind: 'scene', scene: key.slice(6) }), reason: 'mention', at })
    else if (i > 0) out.push({ source, target: refKey({ kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) }), reason: 'mention', at })
  }
  return out
}
/** 一个原生持有者（要素 / 场景 / 来源对象）的出边：整篇挂接 + 手动关联的要素键。 */
export function nativeConnections(holder: HolderRef, props: Row | null | undefined, journalRef?: { note: string; page?: string } | null): Connection[] {
  const source = refKey(holder)
  const out: Connection[] = []
  for (const id of noteRefs(props?.note)) out.push({ source, target: noteKey(id), reason: 'attach' })
  if (journalRef) out.push({ source, target: noteKey(journalRef.note, journalRef.page), reason: 'attach' })
  const manual = Array.isArray(props?.relatedPlaces) ? props!.relatedPlaces as unknown[] : []
  for (const k of manual) {
    if (typeof k !== 'string' || !k) continue
    const i = k.indexOf('/')
    if (isExt(k)) out.push({ source, target: k, reason: 'manual' })
    else if (k.startsWith('scene:')) out.push({ source, target: refKey({ kind: 'scene', scene: k.slice(6) }), reason: 'manual' })
    else if (i > 0) out.push({ source, target: refKey({ kind: 'feature', layer: k.slice(0, i), feature: k.slice(i + 1) }), reason: 'manual' })
  }
  return out
}
/** 战役扩展挂接 / 手动关联的出边：按持有者分组，一个持有者一份来源。 */
export function extensionConnections(block: Row): Map<string, Connection[]> {
  const out = new Map<string, Connection[]>()
  const add = (c: Connection): void => { const a = out.get(c.source); if (a) a.push(c); else out.set(c.source, [c]) }
  for (const l of readNoteLinks(block.noteLinks)) add({ source: refKey(l.holder), target: noteKey(l.note, l.page), reason: 'attach' })
  for (const l of readRelLinks(block.relLinks)) if (l.type === 'entity') add({ source: refKey(l.holder), target: l.to.kind === 'ext' ? l.to.ext : refKey(l.to as TargetRef), reason: 'manual' })
  return out
}

/**
 * 和存档同步：每份来源（页、要素、场景、来源对象、扩展持有者）和上一次同一个对象比，没换（引用相同）的不重算，
 * 换了的重新算出边并替换，没了的撤掉。parses = 实际重算的来源个数；visits = 实际翻看过的叶子个数（页、要素、场景…）。
 * 逐层记「容器」的引用（整个 journal 数组、每篇的页数组、整个 layers 数组、每层的要素数组、scenes 数组）：容器没换就整个跳过，不进去数。
 * 测试用这两个数证明：改一页不会把全部要素和页重新翻一遍。
 */
export class NoteIndexSync {
  readonly index: NoteIndex
  parses = 0
  visits = 0
  private seen = new Map<string, unknown>()
  private env: BodyEnv | null = null
  private memo = new Map<string, { stamp: unknown; parts: string[]; kids: string[] }>()
  /** 交给界面的壳：读的都是 index 那一份。边真的变过才换新的壳，Vue 的 computed 交回同一个对象会当没变，后面的就不重算。 */
  private shell: NoteIndex
  constructor(exists?: (target: string) => boolean) { this.index = new NoteIndex(exists); this.shell = Object.create(this.index) as NoteIndex }

  /** layers 给了就用它读来源图层（block.layers 里没有的图层，带来源对象的修改）；普通图层仍按存档里的引用逐层跳过。 */
  sync(block: Row, layers?: ReadonlyArray<{ id: string; features: ReadonlyArray<{ id: string; properties: Row }> }>, env: BodyEnv = bodyEnvOf(block)): NoteIndex {
    let changed = false
    // 日志、页的编号变了：导入的页里那些链接的去处可能跟着变，逐页重看（正文没变的那几页仍然不重算）
    if (this.env !== env) { this.env = env; for (const k of [...this.memo.keys()]) if (k === 'journal' || k.startsWith('j|')) this.memo.delete(k) }
    const live = new Set<string>(), liveMemo = new Set<string>()
    const upd = (source: string, stamp: unknown, make: () => Connection[]): string => {
      live.add(source)
      this.visits++
      if (this.seen.get(source) !== stamp) { this.seen.set(source, stamp); this.parses++; if (this.index.set(source, make())) changed = true }
      return source
    }
    const touch = (key: string): void => { liveMemo.add(key); this.memo.get(key)?.kids.forEach(touch) }
    type Group = (key: string, stamp: unknown, walk: (kid: Group) => string[]) => string[]
    const group: Group = (key, stamp, walk) => {
      const hit = this.memo.get(key)
      if (hit && hit.stamp === stamp) { touch(key); for (const p of hit.parts) live.add(p); return hit.parts }
      liveMemo.add(key)
      const kids: string[] = []
      const kid: Group = (k, st, w) => { kids.push(k); return group(k, st, w) }
      const parts = walk(kid)
      this.memo.set(key, { stamp, parts, kids })
      return parts
    }
    const arr = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isObject) as Row[] : [])
    const rawLayers = Array.isArray(block.layers) ? block.layers : []
    group('journal', block.journal, (kid) => arr(block.journal).flatMap((n) => {
      const id = String(n._id ?? '')
      return kid(`j|${id}`, n.pages, () => arr(n.pages).flatMap((p) => {
        const pid = String(p._id ?? '')
        if (!id || !pid) return []
        const entries = pageEntries(p, env)
        return [upd(`p|${pageKey(id, pid)}`, entries, () => pageConnections(id, pid, entries))]
      }))
    }))
    group('layers', rawLayers, (kid) => arr(rawLayers).flatMap((l) => {
      const layer = String(l.id ?? '')
      const feats = isObject(l.data) ? l.data.features : undefined
      return kid(`l|${layer}`, feats, () => arr(feats).flatMap((f) => {
        const fid = String(f.id ?? '')
        if (!layer || !fid) return []
        const holder: HolderRef = { kind: 'feature', layer, feature: fid }
        const props = (isObject(f.properties) ? f.properties : undefined) as Row | undefined
        return [upd(`n|${refKey(holder)}`, props ?? f, () => nativeConnections(holder, props))]
      }))
    }))
    if (layers) {
      const ordinary = new Set(arr(rawLayers).map((l) => String(l.id ?? '')))
      // 来源图层（存档里没有这个图层，来自来源记录）：带着对原对象的修改，只能从读出来的图层里取
      for (const l of layers) {
        if (ordinary.has(l.id)) continue
        group(`s|${l.id}`, l.features, () => l.features.map((f) => { const holder: HolderRef = { kind: 'feature', layer: l.id, feature: f.id }; return upd(`n|${refKey(holder)}`, f.properties, () => nativeConnections(holder, f.properties as Row | undefined)) }))
      }
    }
    group('scenes', block.scenes, () => arr(block.scenes).flatMap((s) => {
      const id = String(s._id ?? '')
      if (!id) return []
      const flags = isObject(s.flags) && isObject(s.flags[MAP_FLAG]) ? s.flags[MAP_FLAG] as Row : {}
      const holder: HolderRef = { kind: 'scene', scene: id }
      const ref = typeof s.journal === 'string' && s.journal ? { note: s.journal, page: typeof s.journalEntryPage === 'string' && s.journalEntryPage ? s.journalEntryPage : undefined } : null
      return [upd(`n|${refKey(holder)}`, s, () => nativeConnections(holder, flags, ref))]
    }))
    // 扩展挂接 / 手动关联：两个数组都没换就沿用上次分好的持有者分组
    if (!this.extRef || this.extRef[0] !== block.noteLinks || this.extRef[1] !== block.relLinks) {
      this.extRef = [block.noteLinks, block.relLinks]
      this.extParts = [...extensionConnections(block)].map(([source, conns]) => ({ source, conns }))
    }
    for (const { source, conns } of this.extParts) upd(`x|${source}`, JSON.stringify(conns), () => conns)
    for (const part of [...this.seen.keys()]) if (!live.has(part)) { this.seen.delete(part); if (this.index.remove(part)) changed = true }
    for (const k of [...this.memo.keys()]) if (!liveMemo.has(k)) this.memo.delete(k)
    if (changed) this.shell = Object.create(this.index) as NoteIndex
    return this.shell
  }
  private extRef: readonly [unknown, unknown] | null = null
  private extParts: Array<{ source: string; conns: Connection[] }> = []
}
