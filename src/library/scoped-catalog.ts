// 书架 / 包弹窗的书目行（P5 T4）：从 scoped.ts 拆出，保持单文件职责与行数上限。
import type { BookDirectory, DirectoryRecord } from './directory'
import type { LibraryService } from './service'
import type { LibraryView } from './revision'
import type { EditionInfo } from './runtime/frame/edit-commands'
import { autoAssignment, inScopeOf, membershipOf, sourceUnit, viewOf, type Assignment, type CampaignLibrary, type Membership, type ViewReason } from './scopes'
import type { SourceEntry } from './sources'
import { attachShelf, directoryRows, groupShelf, type ShelfInfo } from './shelf'
import { BrewPacks, type BrewPack } from './brew-packs'
import { BrewPairs, pairInstalledBrews } from './brew-pairing'
import { brewSourceOf, getSource } from './sources'
import { parsedKey } from './install'
import { sourceCountsAll } from './installed-sources'

export interface CatalogRow {
  kind: 'book' | 'adventure'
  set: string
  source: string
  id: string | null
  name: string
  abv: string
  count: number
  downloaded: boolean
  edition: EditionInfo | null
  membership: Membership
  view: { visible: boolean; reason: ViewReason }
  inScope: boolean
  corpora?: Array<{ prop: string; id: string; name: string }>
  alternatives: number
  shelf?: ShelfInfo | null
  pack?: { docIdLocal: string; filename: string | null; stableId: string | null; sources: string[] }
  /** 另一种语言的名字（官方：作者书目的 ENG_name / 配对语言书目里同来源的名字；自制：配对包的文件名）。没有时不给。用于中英都能搜到（P5 T6 #18）。 */
  altName?: string
}

export const packUrl = (p: BrewPack): string | null => p.url ?? (p.sources.length ? [...p.sources].map((x) => x.toLowerCase()).sort().join(' :: ') : null)

export interface CatalogDeps {
  lib: LibraryService
  directory?: BookDirectory
  sourcesFor: (codeSet: string) => SourceEntry[]
  assignments: () => Promise<Map<string, Assignment>>
  alternatives: (codeSet: string, view: LibraryView) => Promise<Map<string, { source: string | null }>>
  installed: (set: SourceEntry, view: LibraryView) => Promise<boolean>
  editions: (codeSet: string, sources: string[], view: LibraryView) => Promise<Record<string, EditionInfo>>
  sourceCounts: (setId: string, view: LibraryView) => Promise<Record<string, number>>
  adventures: (set: SourceEntry, view: LibraryView) => Promise<Array<{ id: string; source: string; hash: string; name?: string; downloaded: boolean }>>
}

type DirItem = { id?: unknown; name?: unknown; ENG_name?: unknown; source?: unknown }
/** 书按来源对，冒险按冒险编号对：有的冒险和书共用一个来源（MOT、FRAiF），按来源对会互相顶掉名字。 */
export const nameKey = (kind: 'book' | 'adventure', source: string, id: string | null): string => (kind === 'adventure' && id ? `adventure:${id.toLowerCase()}` : source.toLowerCase())
const dirItems = (rec: DirectoryRecord | null): Array<{ key: string; it: DirItem }> => {
  if (!rec) return []
  const of = (kind: 'book' | 'adventure', list: unknown[]) => (list as DirItem[]).filter((it) => typeof it.source === 'string').map((it) => ({ key: nameKey(kind, String(it.source), it.id == null ? null : String(it.id)), it }))
  return [...of('book', rec.books ?? []), ...of('adventure', rec.adventures ?? [])]
}

/** 另一种语言的名字：本语言书目的 ENG_name，或配对语言书目（只看缓存，不联网）里同来源那本的名字；自制按已装的中英配对包。 */
async function altNamesOf(deps: CatalogDeps, set: SourceEntry, rec: DirectoryRecord | null, view: LibraryView): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  if (set.kind === 'brew') {
    if (!set.pair) return out
    const isZh = set.lang === 'zh'
    for (const p of await new BrewPairs(deps.lib).installed(isZh ? set.id : set.pair, view)) {
      const here = isZh ? p.zh : p.en
      const other = isZh ? p.en : p.zh
      if (here && other?.filename) out.set(here.docIdLocal, other.filename)
    }
    return out
  }
  const partner = set.pair && deps.directory ? await deps.directory.peek(getSource(set.pair).codeSet) : null
  for (const { key, it } of dirItems(partner)) if (typeof it.name === 'string') out.set(key, it.name)
  for (const { key, it } of dirItems(rec)) if (typeof it.ENG_name === 'string' && it.ENG_name !== it.name && !out.has(key)) out.set(key, it.ENG_name)
  return out
}

export interface CatalogOptions {
  remote?: boolean
  record?: DirectoryRecord
  view?: LibraryView
  brew?: { packs: BrewPack[]; altNames: Map<string, string> }
}

/** 书目行。默认只列已装好的数据集；remote = true 时没装的官方数据集也列。 */
export async function catalogFor(deps: CatalogDeps, c: CampaignLibrary, { remote = false, record, view: viewArg, brew }: CatalogOptions = {}): Promise<CatalogRow[]> {
    if (remote && !deps.directory) throw new Error('没有接书目入口')
    const view = await (viewArg ? Promise.resolve(viewArg) : deps.lib.currentView())
    const [assigns, alts] = await Promise.all([deps.assignments(), deps.alternatives(c.codeSet, view)])
    const altBySource = new Map<string, number>()
    for (const r of alts.values()) if (r.source) altBySource.set(r.source.toLowerCase(), (altBySource.get(r.source.toLowerCase()) ?? 0) + 1)
    const rows: Array<Omit<CatalogRow, 'name' | 'abv' | 'edition' | 'membership' | 'view' | 'inScope'> & { nameHint?: string; abvHint?: string }> = []
    const alt = new Map<string, Map<string, string>>()
    const known: Record<string, { full: string; abv: string; edition: EditionInfo }> = {}
    for (const set of deps.sourcesFor(c.codeSet)) {
      const rec = remote && set.kind === 'official' ? (record ?? await deps.directory!.get(c.codeSet)) : null
      if (rec) Object.assign(known, rec.sources)
      if (set.kind === 'brew' && brew) alt.set(set.id, brew.altNames)
      else try { alt.set(set.id, await altNamesOf(deps, set, rec ?? (set.kind === 'official' && deps.directory ? await deps.directory.peek(c.codeSet) : null), view)) } catch (e) { console.warn('[trpg-assistant] 另一语言书名读取失败', set.id, e) }
      if (!(set.kind === 'brew' && brew) && !(await deps.installed(set, view))) {
        if (rec) for (const r of directoryRows(set.id, rec)) rows.push({ ...r, alternatives: altBySource.get(r.source.toLowerCase()) ?? 0 })
        continue
      }
      if (set.kind === 'brew') {
        // 自制：一行 = 一个真实作者包（同一来源多个包不再合并 / 猜第一个）
        const packs = brew?.packs ?? await new BrewPacks(deps.lib).list(set.id, view).catch(() => [])
        if (!packs.length) continue
        const brewBooks = await deps.lib.brewCorpora(set.id, view)
        for (const pack of packs) {
          const sources = pack.sources.length ? pack.sources : [pack.filename ?? pack.docIdLocal]
          const corpora = Object.entries(brewBooks).flatMap(([prop, list]) => list.filter((b) => sources.some((s) => s.toLowerCase() === b.source.toLowerCase())).map((b) => ({ prop, id: b.id, name: b.name })))
          rows.push({
            kind: 'book', set: set.id, source: sources[0], id: null, nameHint: pack.filename ?? sources[0], count: pack.entryCount, downloaded: true,
            abvHint: pack.sourceInfo.find((s) => s.json === sources[0])?.abbreviation ?? undefined,
            alternatives: sources.reduce((n, s) => n + (altBySource.get(s.toLowerCase()) ?? 0), 0), ...(corpora.length ? { corpora } : {}),
            pack: { docIdLocal: pack.docIdLocal, filename: pack.filename, stableId: packUrl(pack), sources },
          })
        }
        continue
      }
      const allowed = remote ? null : await view.visibleSources(set.id)
      const counts = { ...(await deps.sourceCounts(set.id, view)) }
      const installedBooks = await view.installedBooks(set.id)
      const bookSources = new Set<string>()
      // 已装一套资料时，仍把作者书目里的每一本列出来； downloaded 只说明这一本在不在本地。
      // 已装书架再按 downloaded 过滤，下载目录则能看到下一本。
      for (const book of (rec?.books ?? []) as Array<{ id?: unknown; source?: unknown }>) {
        const id = String(book.id ?? '')
        const source = String(book.source ?? '')
        if (!id || !source) continue
        if (allowed && !allowed.some((s) => s.toLowerCase() === source.toLowerCase())) continue
        bookSources.add(source.toLowerCase())
        const downloaded = !installedBooks || installedBooks.includes(id)
        const row = { kind: 'book' as const, set: set.id, source, id, count: counts[source] ?? 0, downloaded, alternatives: altBySource.get(source.toLowerCase()) ?? 0 }
        rows.push(rec ? { ...row, shelf: attachShelf(row, rec) } : row)
      }
      // 冒险自带的条目（怪物、物品…）来源就是冒险编号：条目数并进作者冒险目录里那一行，不另起一行“书”（否则掉进“其他”分组、同名两行）。
      const adventures = await deps.adventures(set, view)
      const advBySource = new Map(adventures.map((a) => [a.source.toLowerCase(), a]))
      const advCounts = new Map<string, number>()
      // 来源索引里有、但作者书目没列出对应书号的共享/来源行，仍给一行“来源”身份。
      for (const [source, count] of Object.entries(counts)) {
        if (bookSources.has(source.toLowerCase())) continue
        const adv = advBySource.get(source.toLowerCase())
        if (adv) { advCounts.set(adv.id, (advCounts.get(adv.id) ?? 0) + count); continue }
        if (allowed && !allowed.some((s) => s.toLowerCase() === source.toLowerCase())) continue
        const row = { kind: 'book' as const, set: set.id, source, id: null, count, downloaded: true, alternatives: altBySource.get(source.toLowerCase()) ?? 0 }
        rows.push(rec ? { ...row, shelf: attachShelf(row, rec) } : row)
      }
      for (const a of adventures) {
        // 冒险用自己的名字（和书共用来源的冒险，来源全名是那本书的）
        const row = { kind: 'adventure' as const, set: set.id, source: a.source, id: a.id, ...(a.name ? { nameHint: a.name } : {}), count: advCounts.get(a.id) ?? 0, downloaded: a.downloaded, alternatives: altBySource.get(a.source.toLowerCase()) ?? 0 }
        rows.push(rec ? { ...row, shelf: attachShelf(row, rec) } : row)
      }
    }
    const sources = [...new Set(rows.map((r) => r.source))]
    const rest = sources.filter((s) => !known[s])
    const canRead = rest.length && (!brew || await deps.lib.officialInstalled(c.codeSet, view))
    const names = canRead ? await (await deps.lib.frameOf(c.codeSet, view)).call('sourceNames', rest) : {}
    const eds = canRead ? await deps.editions(c.codeSet, rest, view) : {}
    return rows.map((r) => {
      const unit = sourceUnit(r.source)
      const edition = known[r.source]?.edition ?? eds[r.source] ?? null
      const m = membershipOf(undefined, assigns.get(unit), autoAssignment(edition ?? undefined))
      const viewRow = viewOf(c, { entry: unit, source: unit }, m)
      const altName = alt.get(r.set)?.get(r.pack ? r.pack.docIdLocal : nameKey(r.kind, r.source, r.id))
      return {
        ...r, ...(altName ? { altName } : {}), name: r.nameHint ?? known[r.source]?.full ?? names[r.source]?.full ?? r.source,
        abv: known[r.source]?.abv ?? names[r.source]?.abv ?? r.abvHint ?? r.source, edition, membership: m, view: viewRow, inScope: inScopeOf(viewRow),
      }
    })
  }

/** 书架以当前语言展示配对包，同时列出另一语言独有的在线下载包。 */
export async function shelfCatalog(deps: CatalogDeps, c: CampaignLibrary, viewArg?: LibraryView, allDownloads = false) {
  const view = viewArg ?? await deps.lib.currentView()
  const record = await deps.directory!.get(c.codeSet)
  const here = brewSourceOf(c.codeSet)
  const other = getSource(here.pair ?? here.id)
  const brewPacks = new BrewPacks(deps.lib)
  const errors: string[] = []
  const list = async (set: SourceEntry): Promise<BrewPack[]> => {
    try { return await brewPacks.list(set.id, view) } catch (e) {
      if (set.id === here.id || allDownloads) errors.push(`${set.id}：${e instanceof Error ? e.message : String(e)}`)
      return []
    }
  }
  const [own, counterpart] = await Promise.all([list(here), here.id === other.id ? Promise.resolve([]) : list(other)])
  const mineIsZh = here.lang === 'zh'
  const pair = (mine: BrewPack[], theirs: BrewPack[]) => mineIsZh
    ? pairInstalledBrews(mine, theirs, here, other)
    : pairInstalledBrews(theirs, mine, other, here)
  const primaryNames = new Map<string, string>()
  for (const { zh, en } of pair(own, counterpart)) {
    const current = mineIsZh ? zh : en
    const opposite = mineIsZh ? en : zh
    if (current && opposite?.filename) primaryNames.set(current.docIdLocal, opposite.filename)
  }
  const rows = await catalogFor(deps, c, { remote: true, record, view, brew: { packs: own, altNames: primaryNames } })
  if (allDownloads) {
    const downloaded = (packs: BrewPack[]) => packs.filter((p) => p.origin === 'download')
    const extra = pair(downloaded(own), downloaded(counterpart)).flatMap(({ zh, en }) => {
      const current = mineIsZh ? zh : en
      const opposite = mineIsZh ? en : zh
      return !current && opposite ? [opposite] : []
    })
    if (extra.length) {
      const counterpartRows = await catalogFor({ ...deps, sourcesFor: () => [other] }, { ...c, codeSet: other.codeSet }, { view, brew: { packs: extra, altNames: new Map() } })
      rows.push(...counterpartRows)
    }
  }
  const groups = record.groups.some((g) => g.group === 'homebrew') ? record.groups : [...record.groups, { group: 'homebrew', displayName: '自制内容' }]
  return { groups: groupShelf(rows, groups), booksError: record.errors.books, adventuresError: record.errors.adventures, brewError: errors.join('；') || null, minePacks: own.filter((p) => p.origin === 'import') }
}

/** 这套资料每个来源几条，只留这个库版本里看得到的来源（从 scoped.ts 拆出，行为不变）。 */
export async function visibleSourceCounts(view: LibraryView, setId: string): Promise<Record<string, number>> {
  const allowed = await view.visibleSources(setId)
  const counts = await sourceCountsAll(view, setId)
  if (allowed) for (const key of Object.keys(counts)) if (!allowed.some((s) => s.toLowerCase() === key.toLowerCase())) delete counts[key]
  return counts
}

/** 这套资料的冒险目录（作者书目 + 哪些已下载；从 scoped.ts 拆出，行为不变）。 */
type AdventureRow = { id: string; source: string; hash: string; name?: string; downloaded: boolean }
/** 冒险目录：只随库版本变（已发布版本不可变），按版本记在派生表里，刷新后第一次看书架不用为它开作者小窗（P7-7 ⑦，真机约 2 秒）。 */
export async function adventuresOf(lib: LibraryService, set: SourceEntry, view: LibraryView): Promise<AdventureRow[]> {
  const cacheable = view.published && !view.legacy
  const key = `adventure-list:${set.id}`
  if (cacheable) {
    const hit = await view.derivedGet(key)
    if (hit?.fingerprint === view.id && Array.isArray(hit.value)) return hit.value as AdventureRow[]
  }
  const out = await adventuresNow(lib, set, view)
  if (cacheable) await view.derivedPut(key, view.id, out).catch((e: unknown) => console.warn('[trpg-library] 记下冒险目录没成功（下次再读）', e))
  return out
}

async function adventuresNow(lib: LibraryService, set: SourceEntry, view: LibraryView): Promise<AdventureRow[]> {
  const frame = await lib.frameOf(set.codeSet, view)
  const loader = (await frame.call('loaders')).find((l) => l.kind === 'corpus' && l.props.includes('adventureData'))
  if (!loader?.index || !loader.page) return []
  const installed = await view.installedAdventures(set.id)
  const out = []
  for (const it of await frame.call('corpusList', loader.index, loader.props[0], loader.page)) {
    const downloaded = installed ? installed.includes(it.id) : !!(await view.derivedGet(parsedKey(set.id, loader.props[0], it.id)))
    out.push({ ...it, downloaded })
  }
  return out
}
