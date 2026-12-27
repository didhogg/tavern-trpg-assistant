// 来源：foundryvtt/foundryvtt-cli，提交 99a5ecf436ccf076f0156ed0a7f9f77e3a21b803 的 lib/package.mjs。MIT，Copyright (c) 2023 Foundry Virtual Tabletop（许可原文见 ./LICENSE）。
// 照搬：HIERARCHY、ADVENTURE_DOCS、TYPE_COLLECTION_MAP、COLLECTION_TYPE_MAP、keyJoin，以及 extractClassicLevel 里「按父键把分开存的子记录拼回去」的走法。
// 改动：① 从内存里的键值表取子记录，不开数据库，改成同步；② 上游的 mapHierarchy 会给没写的集合补 [] 或 null，这里没写就不补（原件的字段不许被默认值覆盖）；
//      ③ 子记录已经是整条的（没分开存）原样用；找不到的留原编号并交回，不抛错。

/** 文档里嵌着哪些集合：[] = 一组，{} = 一条。 */
export const HIERARCHY: Record<string, Record<string, readonly never[] | Record<string, never>>> = {
  actors: { items: [], effects: [] },
  cards: { cards: [] },
  combats: { combatants: [], groups: [] },
  delta: { items: [], effects: [] },
  effects: {},
  items: { effects: [] },
  journal: { pages: [], categories: [] },
  playlists: { sounds: [] },
  regions: { behaviors: [] },
  tables: { results: [] },
  tokens: { delta: {} },
  scenes: { drawings: [], tokens: [], levels: [], lights: [], notes: [], regions: [], sounds: [], templates: [], tiles: [], walls: [] },
}
/** 冒险里装着的文档集合。 */
export const ADVENTURE_DOCS = ['actors', 'cards', 'combats', 'folders', 'items', 'journal', 'playlists', 'scenes', 'tables', 'macros'] as const
export const TYPE_COLLECTION_MAP: Record<string, string> = {
  ActiveEffect: 'effects', Actor: 'actors', Adventure: 'adventures', Cards: 'cards', ChatMessage: 'messages', Combat: 'combats', FogExploration: 'fog', Folder: 'folders',
  Item: 'items', JournalEntry: 'journal', Macro: 'macros', Playlist: 'playlists', RollTable: 'tables', Scene: 'scenes', Setting: 'settings', User: 'users',
}
export const COLLECTION_TYPE_MAP: Record<string, string> = Object.fromEntries(Object.entries(TYPE_COLLECTION_MAP).map(([k, v]) => [v, k]))

export const keyJoin = (...args: Array<string | undefined>): string => args.filter((x) => x).join('.')

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 一条主文档的各级子记录按父键取回、按原来的编号次序放回原处。get 取不到 = missing 记下那个键。 */
export function unpackDoc(doc: Doc, collection: string, get: (key: string) => unknown, missing: (key: string) => void, sublevelPrefix?: string, idPrefix?: string): Doc {
  const sublevel = keyJoin(sublevelPrefix, collection), id = keyJoin(idPrefix, String(doc._id ?? ''))
  for (const [name, type] of Object.entries(HIERARCHY[collection] ?? {})) {
    const one = (entry: unknown): unknown => {
      if (typeof entry !== 'string') return isDoc(entry) ? unpackDoc(entry, name, get, missing, sublevel, id) : entry
      const key = `!${sublevel}.${name}!${id}.${entry}`, child = get(key)
      if (!isDoc(child)) { missing(key); return entry }
      return unpackDoc(child, name, get, missing, sublevel, id)
    }
    const embedded = doc[name]
    if (Array.isArray(type) ? Array.isArray(embedded) : !!embedded) doc[name] = Array.isArray(embedded) ? embedded.map(one) : one(embedded)
  }
  return doc
}
