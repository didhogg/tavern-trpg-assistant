// 【关联】里一个东西一行（稿 §5.9.4，单元 3 §2.2）：你加的 + 笔记提到的，现算，不存。
//   次序写死：先按全知、限知去掉看不到的原因，再把同一个东西并成一行；数、搜、排都在这之后（界面）。
//   只追一层；自己不列自己；放在这里的笔记不列（它们在【笔记】里）。
import { mentionKeys, noteKey, quotesIn } from './note-mentions'
import type { NoteIndex } from './note-index'
import { parseKey, refKey, spotOf, wholeOf, type HolderRef, type TargetRef } from './refs'
import { relToKey, type Rel, type RelTo } from './rel-edit'

export interface Mention { note: string; page: string; quote: string }
export interface LinkItem {
  /** refKey、noteKey、url:…、asset:…、ext:… */
  key: string
  /** 你加的那一份；网址的标题、文件名在 to 里。 */
  added?: { to: RelTo; say?: string; secret?: true; at: number }
  /** 来源原件自带的外部网址（如地点百科页）；懒读不落盘，进【关联 › 其他 › 网址】。 */
  originUrl?: { url: string; title: string }
  /** 以前版本绑在地点上的资料，存着的标签原样；去掉时按它删。 */
  bound?: string[]
  mentions: Mention[]
  /** 是一篇笔记，它的正文提到了这里（排在「提到这里的笔记」）。 */
  back?: true
  /** 对方指着这里的哪一层楼、哪一处；整个的不写。 */
  here?: string[]
  gone?: 'deleted' | 'moved' | 'book'
}
export interface LinksCtx {
  /** 全知。限知时设成秘密的关联不算。 */
  full: boolean
  rels: (h: HolderRef) => readonly Rel[]
  /** 以前绑的资料，作者标签原样（{@creature goblin|MM}）。 */
  bound: (h: HolderRef) => readonly string[]
  /** 来源原件自带的外部网址（方案 B：进【关联 › 其他 › 网址】）。 */
  originUrls?: (h: HolderRef) => ReadonlyArray<{ url: string; title: string }>
  held: (h: HolderRef) => ReadonlyArray<{ note: string; page?: string }>
  /** 这一篇现在看得见的页。 */
  pages: (note: string) => readonly string[]
  /** 这一页现在看得见的正文（限知：秘密的字已经去掉）；整页看不见 = null。 */
  entries: (note: string, page: string) => unknown
  /** 可能提到它的页（全量，会不会露出来由 entries 决定）。 */
  mentioners: (h: HolderRef) => ReadonlyArray<{ note: string; page: string }>
  /** 作者标签认成哪一条资料：键 = 认到了，null = 不是条目或认不出，undefined = 还没认。
   *  note = 这句话在哪一篇里（区域链接、书里插图只在那本书里认）。 */
  entryOf: (tag: string, note?: string) => string | null | undefined
  /** 这一篇写的是图上哪几处（图钉、区块）；它自己没放在图上 = 往上找装着它的那一篇。给地图用：图印在哪几处的正文里，就从哪几处过来。 */
  spotsOf?: (note: string) => ReadonlyArray<{ key: string; scene: string }>
  /** 碰到还没认过的标签：交出去认。 */
  ask?: (tag: string) => void
  /** 对方现在看不看得见（限知下看不见的，连有这一条都不说）。 */
  visible: (key: string) => boolean
  gone?: (key: string) => LinkItem['gone'] | null
}

/** 键指着的整个东西：楼层 → 那张图，书里一处 → 那本书；别的原样。 */
export function wholeKey(key: string): string {
  const i = key.startsWith('[') ? parseKey(key) : null
  return i && i.kind !== 'note' && i.kind !== 'page' && i.kind !== 'ext' && spotOf(i) ? refKey(wholeOf(i)) : key
}

export function linksOf(h: HolderRef, ctx: LinksCtx): LinkItem[] {
  const me = refKey(h), out = new Map<string, LinkItem>()
  const at = (key: string): LinkItem => { let i = out.get(key); if (!i) { i = { key, mentions: [] }; out.set(key, i) } return i }
  const here = (i: LinkItem, spot: string | null): void => { if (spot && !i.here?.includes(spot)) (i.here ??= []).push(spot) }
  const real = (k: string, note?: string): string | null => { if (!k.startsWith('tag:')) return k; const e = ctx.entryOf(k.slice(4), note); if (e === undefined) ctx.ask?.(k.slice(4)); return e ?? null }
  const say = (i: LinkItem, note: string, page: string, quotes: readonly string[]): void => { for (const quote of quotes.length ? quotes : ['']) if (!i.mentions.some((m) => m.note === note && m.page === page && m.quote === quote)) i.mentions.push({ note, page, quote }) }
  const noteAt = (note: string, page?: string): string => noteKey(note, ctx.pages(note).length > 1 ? page : undefined)

  // 你加的
  for (const r of ctx.rels(h)) {
    const key = relToKey(r.other)
    if ((r.secret && !ctx.full) || !ctx.visible(key)) continue
    const i = at(key)
    here(i, r.here)
    if (!i.added) i.added = { to: r.other, at: r.at, ...(r.say ? { say: r.say } : {}), ...(r.secret ? { secret: true } : {}) }
    else { if (!i.added.say && r.say) i.added.say = r.say; if (r.secret) i.added.secret = true }
  }
  // 以前绑的资料
  for (const t of ctx.bound(h)) { const m = /^\{@(\S+) ([^]*)\}$/.exec(t), key = m ? real(`tag:${m[1]}|${m[2]}`) : null; if (key && key !== me && ctx.visible(key)) (at(key).bound ??= []).push(t) }
  // 原件自带的结构化外链（方案 B：地点百科网址等）
  for (const u of ctx.originUrls?.(h) ?? []) {
    const key = `url:${u.url}`
    if (!ctx.visible(key)) continue
    const i = at(key)
    if (!i.added && !i.originUrl) i.originUrl = u
  }
  // 放在这里的笔记提到了谁
  const held = ctx.held(h), mine = new Set(held.flatMap((x) => (x.page ? [noteAt(x.note, x.page)] : [noteKey(x.note), ...ctx.pages(x.note).map((p) => noteKey(x.note, p))])))
  for (const x of held) for (const page of x.page ? [x.page] : ctx.pages(x.note)) {
    const entries = ctx.entries(x.note, page)
    if (!entries) continue
    for (const raw of mentionKeys(entries)) {
      const k = real(raw, x.note), info = k ? parseKey(k) : null
      if (!k) continue
      const key = info?.kind === 'note' ? noteAt(info.note, info.page) : k
      if (wholeKey(key) === me || mine.has(key) || !ctx.visible(key)) continue
      say(at(key), x.note, page, quotesIn(entries, raw))
    }
  }
  // 别处的笔记提到了这里
  for (const x of ctx.mentioners(h)) {
    const key = noteAt(x.note, x.page), held = mine.has(key), entries = ctx.entries(x.note, x.page)
    if (!entries || (!held && !ctx.visible(key))) continue
    const is = (raw: string): boolean => { const k = real(raw, x.note); return !!k && wholeKey(k) === me }, hits = mentionKeys(entries).filter(is)
    if (!hits.length) continue
    // 已经挂在这里的那篇不再当“提到这里的”列一遍
    if (!held) {
      const i = at(key)
      i.back = true
      for (const k of hits) { const info = parseKey(real(k, x.note)!); here(i, info ? spotOf(info as TargetRef) : null) }
      say(i, x.note, x.page, quotesIn(entries, is))
    }
    // 书把这张图印在某一处的正文里：那一处所在的图也列出来（上级图不止一张、没有自动接的，在这里找得到）
    if (h.kind === 'scene' && hits.some((k) => k.startsWith('tag:mapimg|'))) for (const p of ctx.spotsOf?.(x.note) ?? []) if (p.scene !== h.scene && ctx.visible(p.key)) say(at(p.key), x.note, x.page, quotesIn(entries, is))
  }
  if (ctx.gone) for (const i of out.values()) { const g = ctx.gone(i.key); if (g) i.gone = g }
  return [...out.values()]
}

// ───── 谁提到了它：从笔记索引里查（指着某一层、某一处的也算） ─────
const spots = new WeakMap<NoteIndex, Map<string, string[]>>()
function byWhole(index: NoteIndex): Map<string, string[]> {
  let m = spots.get(index)
  if (!m) { m = new Map(); for (const k of index.backlinks.keys()) { const w = wholeKey(k); if (w !== k) { const l = m.get(w); if (l) l.push(k); else m.set(w, [k]) } } spots.set(index, m) }
  return m
}
/** 索引里还没认过的作者标签（看资料卡之前全部认完）。 */
export const tagsOf = (index: NoteIndex): string[] => [...index.backlinks.keys()].filter((k) => k.startsWith('tag:')).map((k) => k.slice(4))
export function mentionersOf(index: NoteIndex, h: HolderRef, entryOf?: LinksCtx['entryOf']): Array<{ note: string; page: string }> {
  // 资料看全部标签；地点、地图只看书里的区域链接和地图插图（认成哪一处由界面层现查）
  const mine = h.kind === 'entry' ? tagsOf(index) : h.kind === 'feature' || h.kind === 'scene' ? tagsOf(index).filter((t) => t.startsWith('area|') || t.startsWith('mapimg|')) : []
  const me = refKey(h), out = new Map<string, { note: string; page: string }>()
  const take = (k: string, only?: (note: string) => boolean): void => { for (const c of index.incoming(k)) if (c.reason === 'mention' && c.at && (!only || only(c.at.note))) out.set(c.source, c.at) }
  for (const k of [me, ...(byWhole(index).get(me) ?? [])]) take(k)
  // 同一个标签在不同书的笔记里指的不是同一处：一篇一篇认
  if (entryOf) for (const t of mine) take(`tag:${t}`, (note) => { const e = entryOf(t, note); return !!e && wholeKey(e) === me })
  return [...out.values()]
}
