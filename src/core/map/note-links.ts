// 战役里的扩展挂接和手动关联（P8-5E E1，差额卡 2、3）：只存原生槽位表达不了的关系，一条关系只有一个写入位置。
//   map.noteLinks[]  = { holder, note, page? }：整篇（没有 page）或指定页，同一持有者同一篇只允许整篇或一组指定页；
//   map.relLinks[]   = { holder, type:'entity', to } | { holder, type:'url', url, title?, id? } | { holder, type:'asset', src, use }，都能带 say?（说明）、secret?（秘密）。
//   新加的关联一律写这里；地点和地图自己的格子里那几条，写了说明或设了秘密也搬到这里。
//   原生槽原样保留（Scene.journal / journalEntryPage、要素 properties.note、来源 edits 里的 note、relatedPlaces / links / libRefs），不在这里重复登记。
//   纯函数：只读数组、交回新数组；读不懂的行原样跳过；自动提及 / 反链永不落盘。
import { readHolder, readTarget, refKey, remapRef, sceneOfHolder, spotOf, type ExtRef, type HolderRef, type IdMaps, type TargetRef } from './refs'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const text = (v: unknown): string => (typeof v === 'string' ? v : '')

export interface NoteLink { holder: HolderRef; note: string; page?: string }
/** 素材库里的文件（用途 reference / attachment）：src = trpg-asset/<哈希>.<扩展名>；没有原生参考图槽的持有者（人物、物品、资料条目、图块…）和所有附件都记在这里。 */
export type AssetUse = 'reference' | 'attachment'
/** 用户写的一句说明、设成的秘密：都可以不写，三种行都能带。 */
export interface RelSaid { say?: string; secret?: true }
export type RelLink = RelSaid & (
  /** 持有者平时在这个战役里；对方指着这里的某一层楼、自己又不在这个战役时，才是 ext（翻过来会丢掉是哪一层）。 */
  | { holder: HolderRef | ExtRef; type: 'entity'; to: TargetRef }
  /** more = 从地点、地图自己的网址格子里搬过来时带着的（抄下来的正文、抓取时间…），原样留着。 */
  | { holder: HolderRef; type: 'url'; url: string; title?: string; id?: string; kind?: string; text?: string; fetchedAt?: number; status?: string }
  | { holder: HolderRef; type: 'asset'; src: string; use: AssetUse; name?: string; mime?: string })

const noteKey = (l: NoteLink): string => JSON.stringify([refKey(l.holder), l.note, l.page ?? null])
const relKey = (l: RelLink): string => JSON.stringify(l.type === 'entity' ? [refKey(l.holder), 'entity', refKey(l.to)] : l.type === 'asset' ? [refKey(l.holder), 'asset', l.use, l.src] : [refKey(l.holder), 'url', l.url])

/** 读 map.noteLinks（坏的行跳过；同一行只留一份；同一持有者同一篇整篇和指定页并存时，整篇在前、指定页被它盖住的情况原样保留以便界面提示，不在读里改）。 */
export function readNoteLinks(v: unknown): NoteLink[] {
  const seen = new Set<string>(), out: NoteLink[] = []
  for (const x of Array.isArray(v) ? v : []) {
    if (!isObject(x)) continue
    const holder = readHolder(x.holder)
    const note = text(x.note)
    if (!holder || !note) continue
    const page = text(x.page)
    const row: NoteLink = { holder, note, ...(page ? { page } : {}) }
    const k = noteKey(row)
    if (!seen.has(k)) { seen.add(k); out.push(row) }
  }
  return out
}
const said = (x: Row): RelSaid => ({ ...(text(x.say) ? { say: text(x.say) } : {}), ...(x.secret === true ? { secret: true as const } : {}) })
const copied = (x: Row): Pick<Extract<RelLink, { type: 'url' }>, 'kind' | 'text' | 'fetchedAt' | 'status'> => ({ ...(text(x.kind) ? { kind: text(x.kind) } : {}), ...(text(x.text) ? { text: text(x.text) } : {}), ...(typeof x.fetchedAt === 'number' ? { fetchedAt: x.fetchedAt } : {}), ...(text(x.status) ? { status: text(x.status) } : {}) })
/** 一行；读不懂 = null（写的时候原样留着，不丢）。 */
export function readRelLink(x: unknown): RelLink | null {
  if (!isObject(x)) return null
  const holder = readHolder(x.holder)
  if (!holder) {
    const from = x.type === 'entity' ? readTarget(x.holder) : null, to = from?.kind === 'ext' ? readTarget(x.to) : null
    return from?.kind === 'ext' && to && to.kind !== 'ext' ? { holder: from, type: 'entity', to, ...said(x) } : null
  }
  let row: RelLink | null = null
  if (x.type === 'entity') { const to = readTarget(x.to); if (to) row = { holder, type: 'entity', to, ...said(x) } }
  else if (x.type === 'url') {
    const url = text(x.url)
    if (/^https?:\/\//i.test(url)) row = { holder, type: 'url', url, ...(text(x.title) ? { title: text(x.title) } : {}), ...(text(x.id) ? { id: text(x.id) } : {}), ...copied(x), ...said(x) }
  }
  else if (x.type === 'asset') {
    const src = text(x.src)
    // 参考图可以是网上的图（原生格子里一直允许）；附件只有存好的文件
    if ((x.use === 'reference' || x.use === 'attachment') && (/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(src) || (x.use === 'reference' && /^https?:\/\//i.test(src)))) row = { holder, type: 'asset', src, use: x.use, ...(text(x.name) ? { name: text(x.name) } : {}), ...(text(x.mime) ? { mime: text(x.mime) } : {}), ...said(x) }
  }
  return row
}
export function readRelLinks(v: unknown): RelLink[] {
  const seen = new Set<string>(), out: RelLink[] = []
  for (const x of Array.isArray(v) ? v : []) {
    const row = readRelLink(x)
    if (!row) continue
    const k = relKey(row)
    if (!seen.has(k)) { seen.add(k); out.push(row) }
  }
  return out
}

/** 一个持有者对一篇笔记现在的挂接范围：null = 没挂；'whole' = 整篇；数组 = 指定页（保持加入顺序）。 */
export function scopeOf(links: readonly NoteLink[], holder: HolderRef, note: string): 'whole' | string[] | null {
  const hk = refKey(holder)
  const mine = links.filter((l) => l.note === note && refKey(l.holder) === hk)
  if (!mine.length) return null
  if (mine.some((l) => !l.page)) return 'whole'
  return mine.map((l) => l.page!)
}
/**
 * 设定挂接范围（幂等）：scope = 'whole' 整篇；string[] 指定页（空数组 = 解除）；null = 解除。
 * 换范围是一次明确的替换：整篇换成指定页时整篇那行拿掉，指定页换整篇时所有页行拿掉，不会留下被盖住的旧行、解除后也不会复活。
 */
export function setScope(links: readonly NoteLink[], holder: HolderRef, note: string, scope: 'whole' | readonly string[] | null): NoteLink[] {
  const hk = refKey(holder)
  const rest = links.filter((l) => !(l.note === note && refKey(l.holder) === hk))
  if (scope === null) return rest
  if (scope === 'whole') return [...rest, { holder, note }]
  const pages = [...new Set(scope.filter(Boolean))]
  return [...rest, ...pages.map((page) => ({ holder, note, page }))]
}
/** 在原有指定页上再加一页（整篇已挂时不动，交回原样：要换范围必须走 setScope，明确替换）。 */
export function addPage(links: readonly NoteLink[], holder: HolderRef, note: string, page: string): NoteLink[] {
  const now = scopeOf(links, holder, note)
  if (now === 'whole') return [...links]
  return setScope(links, holder, note, [...(now ?? []), page])
}

/** 一篇笔记（或一页）被谁挂着。 */
export const holdersOf = (links: readonly NoteLink[], note: string, page?: string): NoteLink[] => links.filter((l) => l.note === note && (page === undefined || !l.page || l.page === page))

/** 删笔记 / 删页：拿掉指向它的行（页行只拿掉那一页）。 */
export const dropNote = (links: readonly NoteLink[], note: string, page?: string): NoteLink[] => links.filter((l) => !(l.note === note && (page === undefined || l.page === page)))

/** 拿掉持有者满足 pred 的行（删图、删对象时同一次提交清掉）。 */
export function dropHolders<T extends { holder: HolderRef }>(rows: readonly T[], pred: (h: HolderRef) => boolean): T[] { return rows.filter((l) => !pred(l.holder)) }

/** 这些行里属于 sceneId 这张图的（人物、物品、资料条目的行不属于任何图，不在里面）。 */
export function rowsInScene<T extends { holder: HolderRef }>(rows: readonly T[], scene: string, sceneOfLayer: (layer: string) => string | null): T[] {
  return rows.filter((l) => sceneOfHolder(l.holder, sceneOfLayer) === scene)
}

/**
 * 跟着这张图走的关联：两头任一头在图上都算。记在图外那头的翻过来，让图上这头记着；
 * 对方是资料的不翻（资料在哪个战役都是同一条），指着这张图某一层楼的也不翻（持有者记不下是哪一层）。
 */
export function relRowsOn(rows: readonly RelLink[], scene: string, sceneOfLayer: (layer: string) => string | null): RelLink[] {
  return rows.flatMap((l): RelLink[] => {
    if (sceneOfHolder(l.holder, sceneOfLayer) === scene) return [l]
    if (l.type !== 'entity' || l.to.kind === 'ext' || sceneOfHolder(l.to, sceneOfLayer) !== scene) return []
    return [l.holder.kind === 'entry' || spotOf(l.to) ? l : { ...l, holder: l.to as HolderRef, to: l.holder }]
  })
}

/** 编号换新（放入 / 复制整张图时）：持有者的图、图层、笔记编号按对照换，没写的原样。页编号不变（页只在笔记里唯一）。 */
export function remapNoteLinks(links: readonly NoteLink[], m: IdMaps): NoteLink[] {
  return links.map((l) => ({ ...l, holder: remapRef(l.holder, m), note: m.notes?.get(l.note) ?? l.note }))
}
export function remapRelLinks(links: readonly RelLink[], m: IdMaps): RelLink[] {
  return links.map((l) => ({ ...l, holder: remapRef(l.holder, m), ...(l.type === 'entity' ? { to: remapRef(l.to, m) } : {}) }) as RelLink)
}

/** 两组行合并（同一行只留一份；同一持有者同一篇已有行的，按新来的范围替换会改掉用户的选择，所以合并只补缺：已有范围优先）。 */
export function mergeNoteLinks(base: readonly NoteLink[], add: readonly NoteLink[]): NoteLink[] {
  let out = [...base]
  const done = new Set<string>()
  for (const l of add) {
    const k = JSON.stringify([refKey(l.holder), l.note])
    if (done.has(k)) continue
    done.add(k)
    if (scopeOf(out, l.holder, l.note) !== null) continue
    const sc = scopeOf(add, l.holder, l.note)
    out = setScope(out, l.holder, l.note, sc === null ? null : sc)
  }
  return out
}
const pairKey = (l: RelLink): string => (l.type === 'entity' ? JSON.stringify([refKey(l.holder), refKey(l.to)].sort()) : relKey(l))
/** 撞上同一条（两头反过来的也是同一条）：说明、秘密原来没有的用新来的补，有的不动。 */
export function mergeRelLinks(base: readonly RelLink[], add: readonly RelLink[]): RelLink[] {
  const out = [...base], at = new Map(base.map((l, i) => [pairKey(l), i]))
  for (const l of add) {
    const k = pairKey(l), i = at.get(k)
    if (i === undefined) { at.set(k, out.length); out.push(l); continue }
    const was = out[i]!
    if ((!was.say && l.say) || (!was.secret && l.secret)) out[i] = { ...was, ...(was.say ? {} : l.say ? { say: l.say } : {}), ...(l.secret ? { secret: true as const } : {}) }
  }
  return out
}

/** 复制人物：新人挂上原来那人挂着的同一批笔记（笔记本身不复制）。没挂着笔记 = 原样交回。 */
export function copyActorNotes(block: Record<string, unknown>, pairs: ReadonlyArray<readonly [from: string, to: string]>): Record<string, unknown> {
  const links = Array.isArray(block.noteLinks) ? block.noteLinks as Array<{ holder?: { kind?: unknown; actor?: unknown } }> : []
  const added = pairs.flatMap(([from, to]) => links.filter((l) => l.holder?.kind === 'actor' && l.holder.actor === from).map((l) => ({ ...l, holder: { kind: 'actor', actor: to } })))
  return added.length ? { ...block, noteLinks: [...links, ...added] } : block
}
/** 撤销复制：那几个新人身上的挂接一起拿掉。 */
export function dropActorNotes(block: Record<string, unknown>, actors: ReadonlySet<string>): Record<string, unknown> {
  if (!Array.isArray(block.noteLinks)) return block
  const links = block.noteLinks as Array<{ holder?: { kind?: unknown; actor?: unknown } }>
  const kept = links.filter((l) => !(l.holder?.kind === 'actor' && actors.has(String(l.holder.actor))))
  return kept.length === links.length ? block : { ...block, noteLinks: kept }
}
