// 条目之间的"定位"（P5 B-05 / T4）：给 类别 + 作者编号，找出它在哪个包里（官方 / 自制 / 书与冒险全文 / 文档）。
// 搜索命中分流（B-01）和术语跳转（B-04）都用它。只读库，不改任何东西。
// P5 T4：书 / 冒险正文保留多个提供者（官方 + 自制），不再让后写的 Map.set 顶掉官方。
import { altsKey, type AltIndex } from './alternatives'
import type { BrewParseReport } from './brew'
import { DocumentStore } from './documents'
import { parsedKey } from './install'
import type { ParsedProp } from './runtime/frame/commands'
import type { TagMeta } from './runtime/frame/tag-commands'
import type { LibraryService } from './service'
import type { LibraryView } from './revision'
import { SOURCES, officialSourceOf, type SourceEntry } from './sources'

export interface CorpusProvider {
  id: string
  source: string | null
  /** 这本书 / 这个冒险自己的名字（作者书目里的 name）。 */
  name?: string
  /** 在哪个数据集（自制的书在自制数据集里）；官方不写。 */
  set?: string
}

/** 书、冒险这类"按本取全文"的类别：类别名 → 作者编号（小写）→ 提供者列表（官方优先，自制在后）。 */
export type CorpusIndex = Map<string, Map<string, CorpusProvider[]>>

export type LocatedKind = 'entry' | 'corpus' | 'document'

export interface Located {
  kind: LocatedKind
  /** 在哪个数据集里（官方或自制）。 */
  set: string
  prop: string
  hash: string
  source: string | null
  /** 书 / 冒险 / 文档的编号（kind 为 corpus 或 document 时有）。 */
  id: string | null
  /** 同一条正文有几个提供者（官方 + 自制）。 */
  providers?: CorpusProvider[]
}

/** index = 同名的第几个；第一个不写。 */
export interface DocumentSpot { id: string; chapter: number | null; header: string | null; index?: number }
/** 文档的作者编号形如 `bookref-quick,4,跳跃`（文档编号,章节序号,小节名），同名的第二个起再多一格。 */
export function parseDocumentHash(hash: string, documentIds: Iterable<string>): DocumentSpot | null {
  for (const id of documentIds) {
    if (hash !== id && !hash.startsWith(`${id},`)) continue
    const [, ch, ...rest] = hash.split(',')
    const chapter = ch !== undefined && ch !== '' && Number.isInteger(Number(ch)) ? Number(ch) : null
    // 节名里自己的逗号作者会转码；多出来的一格是数字，就是同名的第几个（从 0 数）
    const index = rest.length > 1 && /^\d+$/.test(rest.at(-1)!) ? Number(rest.pop()) : null
    let header: string | null = null
    if (rest.length) {
      try { header = decodeURIComponent(rest.join(',')) } catch { header = rest.join(',') }
    }
    return { id, chapter, header, ...(index ? { index } : {}) }
  }
  return null
}

export interface ResolvedTag {
  tag: string
  name: string
  displayText: string
  source: string | null
  page: string
  hash: string
  /** 书 / 冒险的章号、小节名，以及同名小节是第几个（作者 `UidUtil.unpackUidAdventureBook` 的 ixNamedSection；旧链接没有时为 null）。 */
  part?: { chapter: number | null; section: string | null; ixNamedSection?: number | null }
  located: Located | null
}

type CustomRef = { set: string; prop: string; hash: string }

export class EntryLinks {
  private readonly corpora = new Map<string, Promise<CorpusIndex>>()
  /** customRefs 的内存副本：库版本 + 作者程序那一套 → 结果。 */
  private readonly customMemo = new Map<string, Promise<Map<string, CustomRef>>>()
  /** 搜索定位用：已发布库版本里一套一类的「编号 → 出处」（P7-6 locateMany）。 */
  private readonly hashIndex = new Map<string, Promise<Map<string, string | null>>>()

  /**
   * otherLang：一条官方条目在另一种语言里是哪一条（counterpart.ts，作者配对表）。中文库的条目编号按中文名算，
   * 用英文名写的链接（tavern-map / FVTT / 英文冒险导进来的正文、老笔记）在中文库里按编号找不到，就经配对表换成中文那一条。
   */
  constructor(private readonly lib: LibraryService, readonly docs: DocumentStore, private readonly otherLang?: (ref: { set: string; prop: string; hash: string }) => Promise<{ status: string; refs: Array<{ set: string; prop: string; hash: string }> }>) {}

  reset(): void {
    this.corpora.clear()
    this.customMemo.clear()
    this.hashIndex.clear()
  }

  /** 一套一类里有哪些编号、各自出处：和 storedItem 同一份解析结果（读不到 = 空）。只有已发布的库版本（不再变）才记住。 */
  private hashesOf(setId: string, prop: string, view: LibraryView): Promise<Map<string, string | null>> {
    const key = `${view.id}|${setId}|${prop}`
    const hit = view.published && !view.legacy ? this.hashIndex.get(key) : undefined
    if (hit) return hit
    const made = this.lib.parsed(setId, prop, view).then((p) => new Map<string, string | null>(p.hashes.flatMap((h, i) => (h ? [[h, p.sources[i] ?? null] as [string, string | null]] : []))), () => new Map<string, string | null>())
    if (view.published && !view.legacy) this.hashIndex.set(key, made)
    return made
  }

  /**
   * 一批一起定位（全库搜索的结果，P7-6）：判断和逐条 locate 完全相同；条目在不在某一套按类别一次查对照表，不再逐条读条目。
   * 文档、书 / 冒险正文（少数）照逐条 locate。
   */
  async locateMany(codeSet: string, items: Array<{ prop: string; hash: string }>, viewArg?: LibraryView): Promise<Array<Located | null>> {
    const view = viewArg ?? await this.lib.currentView()
    const official = officialSourceOf(codeSet)
    const corpus = await this.corpusIndex(codeSet, view)
    const sets: SourceEntry[] = [official, ...SOURCES.filter((s) => s.codeSet === codeSet && s.kind === 'brew')]
    const usable: SourceEntry[] = []
    for (const set of sets) {
      const ok = set.id === official.id ? (await view.officialState(set.id))?.status === 'installed' : !!(await view.brewState(set.id)) || !!(await view.derivedGet(`audit:${set.id}`))
      if (ok) usable.push(set)
    }
    const allowed = typeof view.visibleSources === 'function' ? await view.visibleSources(official.id) : null
    const out: Array<Located | null> = []
    for (const { prop, hash } of items) {
      if (prop === 'document' || corpus.get(prop)?.get(hash.toLowerCase())?.length) { out.push(await this.locate(codeSet, prop, hash, view)); continue }
      let hit: Located | null = null
      for (const set of usable) {
        const index = await this.hashesOf(set.id, prop, view)
        if (!index.has(hash)) continue
        const source = index.get(hash) ?? null
        if (set.id === official.id && allowed && source && !allowed.some((src) => src.toLowerCase() === source.toLowerCase())) continue
        hit = { kind: 'entry', set: set.id, prop, hash, source, id: null }
        break
      }
      out.push(hit)
    }
    return out
  }

  /** 作者书目里每一本书、每个冒险的编号、来源（读本地 books.json / adventures.json），以及自制里的书。 */
  corpusIndex(codeSet: string, viewArg?: LibraryView): Promise<CorpusIndex> {
    const key = `${viewArg?.id ?? 'current'}:${codeSet}`
    let p = this.corpora.get(key)
    if (!p) {
      p = (async () => {
        const view = viewArg ?? await this.lib.currentView()
        const frame = await this.lib.frameOf(codeSet, view)
        const out: CorpusIndex = new Map()
        const add = (prop: string, row: { id: string; source: string | null; hash: string; name?: string }, set?: string): void => {
          const into = out.get(prop) ?? out.set(prop, new Map()).get(prop)!
          const list = into.get(row.hash.toLowerCase()) ?? []
          if (!list.some((x) => x.id === row.id && x.set === set && x.source === row.source)) list.push({ id: row.id, source: row.source, ...(row.name ? { name: row.name } : {}), ...(set ? { set } : {}) })
          into.set(row.hash.toLowerCase(), list)
        }
        for (const loader of (await frame.call('loaders')).filter((l) => l.kind === 'corpus' && l.index && l.page)) {
          const prop = loader.props[0]
          for (const r of await frame.call('corpusList', loader.index as string, prop, loader.page as string)) add(prop, r)
        }
        for (const brew of SOURCES.filter((s) => s.codeSet === codeSet && s.kind === 'brew')) {
          if (!(await view.brewState(brew.id)) && !(await view.derivedGet(`audit:${brew.id}`))) continue
          for (const [prop, rows] of Object.entries(await this.lib.brewCorpora(brew.id, view))) for (const r of rows) add(prop, r, brew.id)
        }
        return out
      })()
      p.catch(() => this.corpora.delete(key))
      this.corpora.set(key, p)
    }
    return p
  }

  async documentIds(codeSet: string, viewArg?: LibraryView): Promise<string[]> {
    const view = viewArg ?? await this.lib.currentView()
    return (await this.docs.list(officialSourceOf(codeSet), view)).map((d) => d.id)
  }

  /** 找条目所在的包。顺序：文档 → 书 / 冒险（官方优先，再自制）→ 官方条目 → 自制条目。 */
  async locate(codeSet: string, prop: string, hash: string, viewArg?: LibraryView): Promise<Located | null> {
    const view = viewArg ?? await this.lib.currentView()
    const official = officialSourceOf(codeSet)
    if (prop === 'document') {
      const doc = parseDocumentHash(hash, await this.documentIds(codeSet, view))
      return doc ? { kind: 'document', set: official.id, prop, hash, source: null, id: doc.id } : null
    }
    const providers = (await this.corpusIndex(codeSet, view)).get(prop)?.get(hash.toLowerCase()) ?? []
    for (const p of providers) {
      if (p.set) {
        if (!(await view.brewState(p.set)) && !(await view.derivedGet(`audit:${p.set}`))) continue
        return { kind: 'corpus', set: p.set, prop, hash, source: p.source, id: p.id, providers }
      }
      const state = await view.officialState(official.id)
      if (state?.status !== 'installed') continue
      const installed = prop === 'adventure' ? state.adventures : state.books
      if (installed && !installed.includes(p.id)) continue
      return { kind: 'corpus', set: official.id, prop, hash, source: p.source, id: p.id, providers }
    }
    const sets: SourceEntry[] = [official, ...SOURCES.filter((s) => s.codeSet === codeSet && s.kind === 'brew')]
    for (const set of sets) {
      if (set.id === official.id) {
        if ((await view.officialState(set.id))?.status !== 'installed') continue
      } else if (!(await view.brewState(set.id)) && !(await view.derivedGet(`audit:${set.id}`))) continue
      const stored = await this.lib.storedItem(set.id, prop, hash, view)
      if (stored) {
        const allowed = set.id === official.id && typeof view.visibleSources === 'function' ? await view.visibleSources(set.id) : null
        if (allowed && stored.source && !allowed.some((src) => src.toLowerCase() === stored.source!.toLowerCase())) continue
        return { kind: 'entry', set: set.id, prop, hash, source: stored.source, id: null }
      }
    }
    return null
  }

  /**
   * 这一套自制里的全部条目：「类别|作者编号」→ 库引用。所有类别一视同仁（不认类别名）。
   * 结算小窗里的人物带着作者编号（Plutonium flags 的 类别 + 编号），存档要把它对回库条目；官方来源另有对照，这里只管自制。
   * 含战役里已停用的条目：人物身上已有的东西，存档不因为停用就存不下。
   *
   * 取自装包时作者对整套自制的解析结果（parseBrew 存的 parsed:<自制>:<类别>，类别以那次解析报告登记的为准），
   * 和库打开条目（storedItem）同一份——存档能指向的就是库能打开的；再加上和官方同编号、解析结果里换成官方的那些（备选表的目标）。
   * 驾驶员 2026-11-22～23：原来逐包开隔离作者小窗重解析（真机 24 包、11 秒），还漏了跨包生成的魔法变体、自制子职等 1265 条。
   */
  async customRefs(codeSet: string, viewArg?: LibraryView): Promise<Map<string, CustomRef>> {
    const view = viewArg ?? await this.lib.currentView()
    const memoKey = `${view.id}|${codeSet}`
    let pending = this.customMemo.get(memoKey)
    if (!pending) {
      pending = this.customRefsOf(codeSet, view)
      this.customMemo.set(memoKey, pending)
      pending.catch(() => this.customMemo.delete(memoKey))
    }
    return pending
  }

  private async customRefsOf(codeSet: string, view: LibraryView): Promise<Map<string, CustomRef>> {
    const out = new Map<string, CustomRef>()
    const add = (set: string, prop: string, hash: string): void => { out.set(`${prop}|${hash}`, { set, prop, hash }) }
    for (const set of SOURCES.filter((s) => s.codeSet === codeSet && s.kind === 'brew')) {
      // 没有解析报告 = 这套自制没解析过，库里也打不开它的条目
      const report = (await view.derivedGet(`audit:${set.id}`))?.value as BrewParseReport | undefined
      for (const prop of Object.keys(report?.parse.props ?? {})) {
        const parsed = (await view.derivedGet(parsedKey(set.id, prop)))?.value as ParsedProp | undefined
        for (const hash of parsed?.hashes ?? []) if (hash) add(set.id, prop, hash)
      }
      const alts = (await view.derivedGet(altsKey(set.id)))?.value as AltIndex | undefined
      for (const { target } of Object.values(alts?.targets ?? {})) add(set.id, target.prop, target.hash)
    }
    return out
  }

  async resolveTag(codeSet: string, tag: string, text: string, viewArg?: LibraryView): Promise<ResolvedTag | null> {
    const view = viewArg ?? await this.lib.currentView()
    const meta: TagMeta | null = await (await this.lib.frameOf(codeSet, view)).call('tagMeta', tag, text)
    return meta ? this.resolveMeta(codeSet, meta, view) : null
  }

  /** 本语言里找不到：把编号当成配对语言（英文）的编号，经作者配对表换成本语言那一条再找。配到多条取第一条。 */
  private async viaOtherLang(codeSet: string, meta: TagMeta, view: LibraryView): Promise<Located | null> {
    const pair = officialSourceOf(codeSet).pair
    if (!this.otherLang || !pair) return null
    for (const prop of meta.props) {
      const c = await this.otherLang({ set: pair, prop, hash: meta.hash }).catch(() => null)
      const ref = c?.status === 'found' || c?.status === 'ambiguous' ? c.refs[0] : undefined
      const located = ref ? await this.locate(codeSet, prop, ref.hash, view) : null
      if (located) return located
    }
    return null
  }

  async resolveMeta(codeSet: string, meta: TagMeta, viewArg?: LibraryView): Promise<ResolvedTag> {
    const view = viewArg ?? await this.lib.currentView()
    let located: Located | null = null
    for (const prop of [...meta.props, 'document']) {
      located = await this.locate(codeSet, prop, meta.hash, view)
      if (located) break
    }
    if (!located) located = await this.viaOtherLang(codeSet, meta, view)
    const document = located?.kind === 'document' ? parseDocumentHash(meta.hash, [located.id!]) : null
    const part = meta.part ?? (document ? { chapter: document.chapter, section: document.header, ...(document.index ? { ixNamedSection: document.index } : {}) } : null)
    return { tag: meta.tag, name: meta.name, displayText: meta.displayText, source: meta.source, page: meta.page, hash: meta.hash, ...(part ? { part } : {}), located }
  }
}
