// 库里地图在【库】页里怎么列（P8-3 单元② 2B，设计 D16-A/B/C/E）：把后端目录（maps.ts 的 CorpusMapsState，作者 MapsUtil 提取的）整理成列表行。
//   纯函数，不取图、不读存档、不改数据形状：行只是目录里 LibraryMap 的另一种排法（主图并入配对玩家版、算显示名、算状态文字）。
//   身份一律用目录里的 ref（作者编号，没编号 = href:图片路径），不拿标题或列表序号配对。
import { hrefPathOf } from './map-identity'
import type { CorpusMapsState, LibraryMap } from './maps'

/** 列表里的一行：一张主图（并入它的玩家版），或一张找不到主图的玩家版。 */
export interface MapRow {
  /** 行身份 = 行本体那张图的 mapRefKey。 */
  key: string
  map: LibraryMap
  /** 并入这一行的玩家版（作者 mapParent 指向本行主图的）。孤儿玩家版自己是行本体，这里空。 */
  players: LibraryMap[]
  orphanPlayer: boolean
  name: string
  /** 第一处出现的章节序号 / 名字，其余出现处的个数。 */
  chapterIx: number
  chapterName: string
  chapterMore: number
  chapterAll: string
  regions: number
  /** 来源缩写（书目的 source，例 HBTD）；这一本的名字。 */
  source: string
  corpusName: string
  /** 目录里的先后（章节内正文出现顺序的稳定排序依据）。 */
  order: number
}

/** 文件名（去目录、去扩展名）。取不到 = null。 */
function stemOf(m: LibraryMap): string | null {
  const p = hrefPathOf(m.href)
  if (!p) return null
  const tail = p.split(/[\\/]/).filter(Boolean).at(-1) ?? ''
  const stem = tail.replace(/\.[A-Za-z0-9]{1,5}$/, '')
  return stem || null
}

/** 显示名：作者标题；没有 = 图片文件名；再没有 = 「所属章节名 · 地图」。不拿序号冒充名字（设计 D16-B 第 6 条）。 */
export function nameOfMap(m: LibraryMap): string {
  if (m.title && m.title.trim()) return m.title
  const stem = stemOf(m)
  if (stem) return stem
  return `${m.chapters[0]?.name ?? '本书'} · 地图`
}

/** 一本书 / 冒险的目录 → 行。非 ok（没装、没解析、读取失败、确无地图）= 空。 */
export function rowsOfCorpus(state: CorpusMapsState, orderBase = 0): MapRow[] {
  if (state.state !== 'ok') return []
  const mains = state.maps.filter((m) => m.imageType !== 'mapPlayer')
  const byKey = new Map(mains.map((m) => [m.ref.map, m]))
  const attached = new Map<string, LibraryMap[]>()
  const orphans: LibraryMap[] = []
  for (const m of state.maps) {
    if (m.imageType !== 'mapPlayer') continue
    const parent = m.parentKey ? byKey.get(m.parentKey) : undefined
    if (parent) attached.set(parent.ref.map, [...(attached.get(parent.ref.map) ?? []), m])
    else orphans.push(m)
  }
  const build = (m: LibraryMap, players: LibraryMap[], orphanPlayer: boolean, order: number): MapRow => {
    const first = m.chapters[0]
    return {
      key: m.key, map: m, players, orphanPlayer, name: nameOfMap(m),
      chapterIx: first?.ix ?? -1, chapterName: first?.name ?? '', chapterMore: Math.max(0, m.chapters.length - 1), chapterAll: m.chapters.map((c) => c.name).join('、'),
      regions: m.regions.length, source: state.head.source, corpusName: state.head.name, order,
    }
  }
  const out: MapRow[] = []
  state.maps.forEach((m, i) => {
    if (m.imageType === 'mapPlayer') { if (orphans.includes(m)) out.push(build(m, [], true, orderBase + i)); return }
    out.push(build(m, attached.get(m.ref.map) ?? [], false, orderBase + i))
  })
  return out
}

export interface CorpusOutcome { prop: 'adventure' | 'book'; corpus: string; name: string; state: CorpusMapsState }

export interface MapListing {
  rows: MapRow[]
  /** 读不出来的本（没装 / 没解析 / 读取失败 / 资料没装）；确无地图不算问题。 */
  problems: CorpusOutcome[]
  /** 已有结果的本数 / 总本数（还在算 = loaded < total）。 */
  loaded: number
  total: number
}

/** 一个包 / 一套资料里各本的结果 → 列表。 */
export function listingOf(outcomes: CorpusOutcome[], total = outcomes.length): MapListing {
  const rows: MapRow[] = []
  const problems: CorpusOutcome[] = []
  for (const o of outcomes) {
    if (o.state.state === 'ok') rows.push(...rowsOfCorpus(o.state, rows.length))
    else if (o.state.state !== 'no-maps') problems.push(o)
  }
  return { rows, problems, loaded: outcomes.length, total }
}

/** 整个列表是什么情况：有地图 / 算完确无地图 / 全部读不出来（取第一个问题的状态）/ 还在算。 */
export function listingState(l: MapListing): { kind: 'rows' } | { kind: 'loading' } | { kind: 'none' } | { kind: 'broken'; outcome: CorpusOutcome } {
  if (l.rows.length) return { kind: 'rows' }
  if (l.loaded < l.total) return { kind: 'loading' }
  if (l.problems.length) return { kind: 'broken', outcome: l.problems[0]! }
  return { kind: 'none' }
}

/** 没有可选的图时是哪一种情况（设计 D16-E 六类）：整套资料没装 > 有读不出的本（取第一个）> 一本都没装 > 装了确无地图。有图 = null。 */
export function emptyStateOf(l: MapListing, setMissing: boolean): { state: MapProblemState; message: string } | null {
  if (l.rows.length) return null
  if (setMissing) return { state: 'set-missing', message: '' }
  const st = listingState(l)
  if (st.kind === 'broken') return { state: st.outcome.state.state as MapProblemState, message: 'message' in st.outcome.state ? st.outcome.state.message : '' }
  if (st.kind === 'none') return { state: l.total === 0 ? 'not-installed' : 'no-maps', message: '' }
  return null
}

export type MapSortKey = 'name' | 'chapter'
/** 排序：默认章节序号升序、同章按目录先后；点列头切名称 / 章节（key 空 = 默认）。 */
export function sortRows(rows: readonly MapRow[], key: MapSortKey | null, dir: 'asc' | 'desc'): MapRow[] {
  const sign = dir === 'asc' ? 1 : -1
  const byDefault = (a: MapRow, b: MapRow): number => (a.chapterIx - b.chapterIx) || (a.order - b.order)
  const out = [...rows]
  if (!key) return out.sort(byDefault)
  if (key === 'chapter') return out.sort((a, b) => sign * byDefault(a, b))
  return out.sort((a, b) => sign * a.name.localeCompare(b.name, 'zh-Hans-CN') || byDefault(a, b))
}

/** 名字 / 章节 / 书名里含搜索词（忽略大小写和首尾空格）；空词 = 全部。 */
export function matchRows(rows: readonly MapRow[], q: string): MapRow[] {
  const k = q.trim().toLowerCase()
  if (!k) return [...rows]
  return rows.filter((r) => [r.name, r.chapterAll, r.corpusName].some((t) => t.toLowerCase().includes(k)))
}

/** 状态列（设计 D16-B 表内口径 1）：使用维度一格，已缓存跟在后面。两者都有优先「本战役已用」。 */
export function statusLabel(uses: ReadonlyArray<{ where: 'campaign' | 'library-draft' | 'shelf' }>, imageCached: boolean): string {
  const main = uses.some((u) => u.where === 'campaign') ? '本战役已用' : uses.length ? '地图库已存' : '未导入'
  return imageCached ? `${main} · 已缓存` : main
}

/** 玩家版列：有并入的玩家版 = 有；孤儿玩家版 = 独立；其余 —。 */
export const playerCell = (r: MapRow): string => (r.orphanPlayer ? '独立' : r.players.length ? '有' : '—')

/** 区块列。 */
export const regionsCell = (r: MapRow): string => (r.regions ? `${r.regions} 区块` : '—')

/** 章节列：第一处名字，多处在末尾附 +N。 */
export const chapterCell = (r: MapRow): string => (r.chapterName ? `${r.chapterName}${r.chapterMore ? ` +${r.chapterMore}` : ''}` : '—')

export type MapProblemState = Exclude<CorpusMapsState['state'], 'ok'>
/** 六类 .lib-state 文案（设计 D16-E 表）。failed 的正文用后端给的具体原因。 */
export function stateText(state: MapProblemState, message = ''): { title: string; body: string; action: 'download' | 'reinstall' | 'retry' | null } {
  switch (state) {
    case 'set-missing': return { title: '相关资料源尚未安装', body: '这套资料还没有安装到本机，暂时无法查看其中的地图。', action: 'download' }
    case 'not-installed': return { title: '这本资料的正文还没下载', body: '下载这本资料后，就可以查看并导入其中的地图。', action: 'download' }
    case 'not-parsed': return { title: '这本资料的正文还没整理完成', body: '重新安装一次这本资料即可补齐正文与地图目录。', action: 'reinstall' }
    case 'failed': return { title: '地图目录暂时读不出来', body: message || '读取地图目录时出错了。', action: 'retry' }
    case 'no-maps': return { title: '这本资料里没有收录地图', body: '仅含文字与规则条目，没有可供导入的地图。', action: null }
  }
}

/** 地图上一个要素指回库里哪个区块（P8-3 2B）：图钉（作者导入给的 FVTT 笔记，libRef 在 flags 里）和区块多边形（5etools 地图数据读取器给的，libRef 在属性里）同一个写法。资料编号取自这张图落地时记的库身份。 */
export interface FeatureLibRef { set: string; prop: 'adventure' | 'book'; corpus: string; source: string; area: string; anchor: string }
export function featureLibRef(properties: Record<string, unknown> | null | undefined, set: string | null | undefined): FeatureLibRef | null {
  if (!properties || !set) return null
  const o = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null)
  const flagged = o(o(o(properties.flags)?.['trpg-assistant'])?.libRef)
  const ref = o(properties.libRef) ?? flagged
  if (!ref) return null
  const prop = ref.prop === 'adventure' || ref.prop === 'book' ? ref.prop : null
  const corpus = typeof ref.corpus === 'string' ? ref.corpus : ''
  const area = typeof ref.area === 'string' ? ref.area : ''
  return prop && corpus && area ? { set, prop, corpus, source: typeof ref.source === 'string' ? ref.source : '', area, anchor: typeof ref.anchor === 'string' ? ref.anchor : '' } : null
}
