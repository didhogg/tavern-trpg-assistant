// 原件笔记与原件外链（P8-rendering 支线 2 返工，指令 §2、§3 + 方案 B）：任何读取器读出来的一条记录 → 笔记 + 外链。不分网站、不分读取器。
//   三种结果：
//   1. 地点自己的说明（说明列 + 指向同图地点的链接或正文里出现的链接）→ 【笔记】；
//   2. 地点自带的结构化外部网址 / 拼完 wikiBase 的百科页 → 【关联 › 其他 › 网址】（方案 B，不重复塞在【笔记】底部）；
//   3. 资料表里说这个地点的那一行（数据行块，内容现取）→ 【笔记】。
//   没动过的不进存档：固定编号由「来源＋列表＋记录编号」算出来；用户动它时才存成同编号的真笔记（note-ops），来源记一笔。
import { plainName } from './sources/match-records'
import { urlTargets, linkedNames } from './content/place-text'
import { linkListsIn, plainText, resolveWikiUrl, textToEntries, type Targets, type TextLink } from './rich-text'
import { editKey } from './sources/records'
import type { RowBlock } from './note-table'
import { refKey, type HolderRef } from './refs'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

export interface OriginNote {
  /** 固定编号（16 位，和笔记编号同样写法）。 */
  id: string
  /** 记去向的地方：来源编号 + editKey(子层, 记录)。 */
  source: string
  key: string
  kind: 'desc' | 'row'
  name: string
  /** 它说的地点（要素）。 */
  holders: Array<Extract<HolderRef, { kind: 'feature' }>>
  /** 搜索用的纯文字（标题在前）。 */
  text: string
  /** 正文打开时才做。 */
  entries: () => unknown[]
}

export interface OriginUrl { url: string; title: string }

/** 固定编号：同一来源、同一条记录永远是同一个。cyrb53 两遍，写成 16 位字母数字。 */
export function originId(source: string, key: string): string {
  const s = `${source}\n${key}`, ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
  const hash = (seed: number): number => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677) }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
    return 4294967296 * (2097151 & h2) + (h1 >>> 0)
  }
  let out = ''
  for (const seed of [1, 2]) { let n = hash(seed); for (let i = 0; i < 8; i++) { out += ABC[n % 62]; n = Math.floor(n / 62) } }
  return out
}

// ───── 哪些列是说明 ─────
/** 通用的说明列名（套一层的看最后一段：popup.description、popup_description）。 */
export const SAID = /^(description|desc|summary|notes|text|说明|描述|简介|介绍|备注|正文)$/i
const LONG = 80
/** 一个值里的字：直接是字，或者 {value: 字}（有的读法把网页写法包一层）。 */
const said = (v: unknown): string => (typeof v === 'string' ? v : isObject(v) && typeof v.value === 'string' ? v.value : '')
const atPath = (v: Doc, path: readonly string[]): unknown => path.reduce<unknown>((o, k) => (isObject(o) ? o[k] : undefined), v)
const prose = (s: string): boolean => (s.length > LONG || /\n|<(?:p|br|ul|li|b|i|a)\b|\[\[|'''/.test(s)) && !/^https?:\/\/\S+$/.test(s.trim()) && !/^[[{]\s*["[{]/.test(s.trim()) && /\s|\p{Script=Han}/u.test(s)

/** 一张列表里哪几列是说明：列名是通用说明名的；或者按内容看过半是成段的字。交回层层键名。 */
export function descriptionColumns(rows: readonly Doc[]): string[][] {
  const paths = new Map<string, string[]>()
  const walk = (v: Doc, at: string[]): void => {
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('_')) continue
      const path = [...at, k]
      if (said(x)) paths.set(path.join('\n'), path)
      else if (isObject(x) && path.length < 3) walk(x, path)
    }
  }
  for (const r of rows.length > 400 ? rows.filter((_, i) => i % Math.ceil(rows.length / 400) === 0) : rows) walk(r, [])
  const named: string[][] = [], long: string[][] = []
  for (const path of paths.values()) {
    if (SAID.test(path.at(-1)!.split(/[._]/).at(-1)!)) { named.push(path); continue }
    const values = rows.map((r) => said(atPath(r, path))).filter((s) => s.trim())
    if (values.filter(prose).length * 2 > values.length) long.push(path)
  }
  return [...named, ...long]
}

// ───── 地点自己的说明与外链 ─────
/** 一张画在图上的列表：现在的属性（叠过修改、删掉的不在），和它画在哪几处。 */
export interface DrawnList {
  source: string
  item: string
  layers: ReadonlyArray<{ layer: string; scene: string }>
  rows: ReadonlyArray<{ id: string; name: string; value: Doc }>
  /** 该来源的词条根地址（可选，自动嗅探或用户填写）。 */
  wikiBase?: string
}

/** 同一张图里的地点：网址、词条名各指着谁。 */
function targetsOf(lists: readonly DrawnList[]): Map<string, Targets> {
  const scenes = new Map<string, Array<{ list: DrawnList; layer: string }>>()
  for (const list of lists) for (const l of list.layers) { const at = scenes.get(l.scene); if (at) at.push({ list, layer: l.layer }); else scenes.set(l.scene, [{ list, layer: l.layer }]) }
  const out = new Map<string, Targets>()
  for (const [scene, here] of scenes) {
    let urls: Array<{ layer: string; ids: string[]; to: (url: string) => number | null }> | null = null
    let names: Map<string, string | null> | null = null
    out.set(scene, {
      place: (url) => {
        urls ??= here.map(({ list, layer }) => ({ layer, ids: list.rows.map((r) => r.id), to: urlTargets(list.rows) }))
        for (const u of urls) { const i = u.to(url); if (i !== null) return `${u.layer}/${u.ids[i]!}` }
        return null
      },
      term: (term) => {
        if (!names) {
          names = new Map()
          for (const { list, layer } of here) for (const r of list.rows) for (const n of new Set([r.name, ...linkedNames(r.value)].map((x) => plainName(x.replace(/_/g, ' '))))) if (n) { const key = `${layer}/${r.id}`, had = names.get(n); names.set(n, had === undefined || had === key ? key : null) }
        }
        return names.get(plainName(term.replace(/_/g, ' '))) ?? null
      },
    })
  }
  return out
}

export interface DescriptionBundle {
  notes: OriginNote[]
  /** refKey(feature) → 该地点自带的结构化外链（放入【关联 › 其他 › 网址】）。 */
  urls: Map<string, OriginUrl[]>
  /** 含有相对百科词条名（需要或可用 wikiBase 补全）的来源编号集合。 */
  relativeSources: Set<string>
}

/** 一次算完：地点说明笔记 + 地点自带结构化外链（方案 B：外链进【关联 › 其他 › 网址】，不塞在【笔记】底部）+ 相对词条来源标记。 */
export function buildOriginDescriptions(lists: readonly DrawnList[], columnsOf: (list: DrawnList) => string[][] = (l) => descriptionColumns(l.rows.map((r) => r.value))): DescriptionBundle {
  const notes: OriginNote[] = [], urls = new Map<string, OriginUrl[]>(), relativeSources = new Set<string>()
  const baseTargets = targetsOf(lists)
  const addUrl = (holders: ReadonlyArray<Extract<HolderRef, { kind: 'feature' }>>, u: OriginUrl): void => {
    for (const h of holders) {
      const k = refKey(h), cur = urls.get(k)
      if (!cur) urls.set(k, [u])
      else if (!cur.some((x) => x.url === u.url)) cur.push(u)
    }
  }
  for (const list of lists) {
    const columns = columnsOf(list), skip = new Set(columns.map((c) => c[0]!))
    const scene = list.layers[0]?.scene
    const base = scene ? baseTargets.get(scene) : undefined
    const targets: Targets = { ...(base ?? {}), ...(list.wikiBase ? { wikiBase: list.wikiBase } : {}) }
    for (const r of list.rows) {
      // 说明和名字一样的不算说明（有的数据把图钉上的字另存一格，内容就是名字）
      const texts = columns.map((c) => said(atPath(r.value, c)).trim()).filter((t) => t && plainName(plainText(t)) !== plainName(r.name))
      const body = [...new Set(texts)].join('\n\n')
      if (body.includes('[[')) relativeSources.add(list.source)
      const holders = list.layers.map((l): Extract<HolderRef, { kind: 'feature' }> => ({ kind: 'feature', layer: l.layer, feature: r.id }))
      const selfKeys = new Set(holders.map((h) => `${h.layer}/${h.feature}`))
      const rawLinks = linkListsIn(r.value, skip)
      const noteLinks: TextLink[] = []
      for (const l of rawLinks) {
        if (!l.url && l.term) relativeSources.add(list.source)
        const samePlace = l.url ? targets.place?.(l.url) ?? null : l.term && plainName(l.title) !== plainName(r.name) ? targets.term?.(l.term) ?? null : null
        const toOtherPlace = !!samePlace && !selfKeys.has(samePlace)
        const inBody = !!body && !!l.title && body.includes(l.title)
        if (toOtherPlace) {
          // 指向同图另一个地点（如夜之城 / 大镖客任务关联点）：留在笔记正文里做站内跳转
          noteLinks.push(l)
          continue
        }
        // 方案 B：结构化外部网址 / 拼完 wikiBase 的百科页 → 进【关联 › 其他 › 网址】，不再塞在【笔记】底部
        const external = l.url ? l.url : l.term && list.wikiBase ? resolveWikiUrl(list.wikiBase, l.term) : null
        if (external) {
          addUrl(holders, { url: external, title: l.title || l.term || external })
          // 如果该链接标题正好写在正文里，顺便把正文里的对应词点亮
          if (inBody) noteLinks.push({ ...l, url: external })
        }
      }
      if (!texts.length && !noteLinks.length) continue
      const key = editKey(list.item, r.id)
      let made: unknown[] | null = null
      notes.push({
        id: originId(list.source, key), source: list.source, key, kind: 'desc', name: r.name,
        holders,
        text: [r.name, plainText(body), ...noteLinks.map((l) => l.title)].join('\n'),
        entries: () => (made ??= textToEntries(body, noteLinks, targets)),
      })
    }
  }
  return { notes, urls, relativeSources }
}

/** 兼容便捷入口：只取说明笔记。 */
export function descriptionNotes(lists: readonly DrawnList[], columnsOf: (list: DrawnList) => string[][] = (l) => descriptionColumns(l.rows.map((r) => r.value))): OriginNote[] {
  return buildOriginDescriptions(lists, columnsOf).notes
}

/** 这几列已经在笔记里了（【详情】› 属性不再列一遍）。 */
export const columnKeys = (columns: readonly string[][]): string[] => [...new Set(columns.map((c) => c[0]!))]

// ───── 说这个地点的那一行 ─────
export interface AttachedRow { source: string; item: string; id: string; /** 表名。 */ table: string; values: Doc; places: ReadonlyArray<{ layer: string; feature: string }> }
export function rowNotes(rows: readonly AttachedRow[]): OriginNote[] {
  return rows.flatMap((r): OriginNote[] => {
    if (!r.places.length) return []
    const key = editKey(r.item, r.id), block: RowBlock = { type: 'trpgRow', source: r.source, item: r.item, id: r.id }
    const words = Object.entries(r.values).filter(([k, v]) => !k.startsWith('_') && v !== '' && v !== null && v !== undefined).map(([, v]) => (typeof v === 'string' ? plainText(v) : JSON.stringify(v)))
    return [{ id: originId(r.source, key), source: r.source, key, kind: 'row', name: r.table, holders: r.places.map((p) => ({ kind: 'feature', layer: p.layer, feature: p.feature })), text: [r.table, ...words].join('\n'), entries: () => [block] }]
  })
}
