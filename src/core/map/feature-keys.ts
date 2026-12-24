// 要素身份的换名与对账（P8-5D 返工 R1/R2）：要素键 = 「图层编号/要素编号」，换图层、跨图复制都会让「谁是谁」变化。
//   这里只做纯计算：
//     · uniqueIds —— 一批要放进同一图层的要素，编号撞了（目标里已有、或这一批里自己撞）就给新编号，不撞的原样保留；
//     · rekeyRefs —— 把存档里所有「写着要素键」的地方（手动关联 relatedPlaces、笔记正文 {@area 字|键}、队伍位置 at）一起换成新键，整串相等才换；
//     · inversePairs —— 撤销用（新→旧）。
//   不碰界面和存储；写入走 stores/map.ts 的 commitMany（一次提交、一步撤销，撤销连同引用一起换回去）。
import { MAP_FLAG } from './data'
import { REL_FIELDS } from './relations'
import { areaKey, areaTarget, mapLinks, parseTarget, targetString, type TrpgTarget } from './note-tags'

export type KeyPair = [from: string, to: string]
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

export const inversePairs = (pairs: ReadonlyArray<KeyPair>): KeyPair[] => pairs.map(([a, b]) => [b, a] as KeyPair)

/**
 * 一批要素要放进同一个图层：已被占用的编号（目标里已有的 + 这一批前面已经用掉的）撞了就换成 fresh() 给的新编号。
 * 交回每一件最终的编号（和输入同序）；没撞的编号一个字都不改。
 */
export function uniqueIds(wanted: readonly string[], taken: ReadonlySet<string>, fresh: () => string): string[] {
  const used = new Set(taken)
  return wanted.map((id) => {
    let next = id
    // fresh() 是 16 位随机编号，撞的概率可忽略；仍然循环到不撞为止
    while (!next || used.has(next)) next = fresh()
    used.add(next)
    return next
  })
}

const AREA_TAG = /\{@area ([^|}]*)\|([^|}]+)\}/g
/** 传送区的目标（官方区块编号）：写全的 Scene.<场景>.Region.<区块>，或相对的 ...<场景>.Region.<区块>；指本场景的 ..<区块> 不用换。 */
export const REGION_UUID = /^(Scene\.|\.\.\.)([^.]+)(\.Region\..+)$/
/** 不进的键：几何坐标很大、里面没有要素键。 */
const SKIP = new Set(['coordinates', 'geometry'])

/**
 * 把地图块里所有写着「旧要素键」的地方换成新键（整串相等才换，前缀相同的别的键不动）：
 *   relatedPlaces[]（要素 / 场景 / 来源修改里的手动关联）、笔记正文里的 {@area 显示字|要素键}、队伍位置 positions[].at；
 *   正文里卡片和链接的去处（trpg:feature、scene、embedded）；
 *   笔记挂接和手动关联的持有者、目标（{ kind: 'feature', layer, feature }，图层和对象分两格存）；
 *   键是「scene:<场景>」时还有要素的 properties.to（通往哪张图）和传送区的 destination / destinations。
 * 没有任何一处变化时原样交回同一个对象（调用方用 === 判断有没有动）。
 */
export function rekeyRefs<T>(raw: T, pairs: ReadonlyArray<KeyPair>, whole = false): T {
  const map = new Map(pairs.filter(([a, b]) => a !== b))
  return map.size ? rekeyBy(raw, (k) => map.get(k), whole ? () => undefined : undefined) : raw
}
/** 图上的物件（图块、图钉、楼层）换了图、换了编号：笔记挂接、手动关联、正文里指着它们的一起换。fn 交回新的图和编号；undefined = 不动。 */
export type SpotMove = (scene: string, field: string, id: string) => { scene: string; id: string } | undefined
export const rekeySpots = <T>(raw: T, fn: SpotMove): T => rekeyBy(raw, () => undefined, fn)

/**
 * 整个图层换了编号（导入地图包 / 从书架放进来 / 复制整张图：每个图层整份换新编号）：写着「旧图层编号/要素编号」的关联和笔记提及，
 * 键里的图层编号部分换成新的（要素编号不变）。layers = 旧图层编号 → 新图层编号。
 */
export function rekeyLayerRefs<T>(raw: T, layers: ReadonlyMap<string, string>): T {
  if (!layers.size) return raw
  return rekeyBy(raw, (k) => { const i = k.indexOf('/'); const to = i > 0 ? layers.get(k.slice(0, i)) : undefined; return to ? `${to}${k.slice(i)}` : undefined })
}

/** 官方文档编号（16 位随机字母数字）：整串相等不会是碰巧。 */
const DOC_ID = /^[A-Za-z0-9]{16}$/
/**
 * 场景文档里别的软件或模块自己写的「去哪张图」（记在各种 flags 里，字段名各家不同）：不认字段名，整串等于这一批某张图旧编号的就换成新编号。
 * 插件自己的 flags 不碰（来源身份、作者图身份记的就是旧编号，上级另有专门的换法）。
 */
export function rekeySceneIds<T>(scene: T, ids: ReadonlyMap<string, string>): T {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return DOC_ID.test(v) ? ids.get(v) ?? v : v
    if (!v || typeof v !== 'object') return v
    const entries = Object.entries(v as Row).map(([k, x]) => [k, k === MAP_FLAG ? x : walk(x), x] as const)
    if (entries.every(([, n, x]) => n === x)) return v
    return Array.isArray(v) ? entries.map(([, n]) => n) : Object.fromEntries(entries.map(([k, n]) => [k, n]))
  }
  return ids.size ? walk(scene) as T : scene
}

/**
 * 一批里几份文件带着同编号的场景（同一张图在两份文件里各写了一份）：source 这份文件里写的旧编号，指自己文件里的那张；自己文件里没有才指别份文件的（先放的那张）。
 * 交回要换的「旧编号 → 新编号」；没变的不在里面。
 */
export function movedScenes(placed: ReadonlyArray<{ source: string; was: string; now: string }>, source: string): Map<string, string> {
  const at = new Map<string, string>()
  for (const p of [...placed].sort((a, b) => Number(b.source === source) - Number(a.source === source))) if (!at.has(p.was)) at.set(p.was, p.now)
  return new Map([...at].filter(([was, now]) => was !== now))
}

/** 正文里官方写法的链接：@UUID[Scene.编号…] 指地图，@UUID[JournalEntry.编号…] 指日志。只换这一批里有新编号的；指到包外的原文不动。 */
const DOC_LINK = /@UUID\[(Scene|JournalEntry)\.([A-Za-z0-9]{16})(?=[.\]#])/g
/** 一份内容整份换编号之后，日志旧编号 → 新编号（给正文里的日志链接用）。 */
export const notePairs = (was: { notes: readonly Row[] }, now: { notes: readonly Row[] }): KeyPair[] => was.notes.map((n, i): KeyPair => [`note:${String(n._id)}`, `note:${String(now.notes[i]?._id)}`])
/** 整串等于旧编号的字符串换成新编号（图层编号单独写着的地方）；不进几何坐标。 */
export function swapWhole<T>(raw: T, pairs: ReadonlyArray<KeyPair>): T {
  const map = new Map(pairs.filter(([a, b]) => a !== b))
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return map.get(v) ?? v
    if (Array.isArray(v)) { let out: unknown[] | null = null; v.forEach((x, i) => { const n = walk(x); if (n !== x) (out ??= [...v])[i] = n }); return out ?? v }
    if (isObject(v)) { let out: Row | null = null; for (const [k, x] of Object.entries(v)) { if (SKIP.has(k)) continue; const n = walk(x); if (n !== x) (out ??= { ...v })[k] = n } return out ?? v }
    return v
  }
  return map.size ? walk(raw) as T : raw
}
/** 地图块里每一处写着对象键的地方（换编号用的同一套遍历，只看不改）。修改（edits）的键、没接上的表不在里面，由调用方从来源记录里取。 */
export function refCollector(raw: unknown): Array<{ key: string; where: 'note' | 'relation' | 'party' | 'text' }> {
  const out: Array<{ key: string; where: 'note' | 'relation' | 'party' | 'text' }> = []
  const see = (where: 'note' | 'relation' | 'party' | 'text') => (key: string): undefined => { out.push({ key, where }); return undefined }
  if (!isObject(raw)) return out
  const { noteLinks, relLinks, positions, ...rest } = raw
  rekeyBy({ noteLinks }, see('note')); rekeyBy({ relLinks }, see('relation')); rekeyBy({ positions }, see('party')); rekeyBy(rest, see('text'))
  return out
}
/** 共用的遍历：fn(旧键) = 新键，不管的返回 undefined。 */
function rekeyBy<T>(raw: T, fn: (key: string) => string | undefined, spot?: SpotMove): T {
  const re = (k: string): string => fn(k) ?? k
  const area = (s: string): string => (s.includes('{@area ') ? s.replace(AREA_TAG, (all, text: string, key: string) => { const n = fn(key); return n === undefined ? all : `{@area ${text}|${n}}` }) : s)
  const scene = (id: string): string => { const n = fn(`scene:${id}`); return n?.startsWith('scene:') ? n.slice(6) : id }
  const str = (s: string): string => (s.includes('@UUID[') ? area(s).replace(DOC_LINK, (_all, kind: string, id: string) => `@UUID[${kind}.${kind === 'Scene' ? scene(id) : fn(`note:${id}`)?.replace(/^note:/, '') ?? id}`) : area(s))
  /** 物件、楼层：给了 spot 就照它；没给 = 只跟着图换编号。 */
  const place: SpotMove = spot ?? ((sc, _field, id) => { const n = scene(sc); return n === sc ? undefined : { scene: n, id } })
  /** 正文里新的那几种去处：地点、地图、图上的物件（卡片的 ref、保底块的 to 是整串，链接夹在字里）。 */
  const target = (t: TrpgTarget): TrpgTarget | undefined => {
    if (t.kind === 'embedded') { const n = place(t.scene, t.field, t.id); return n ? { ...t, ...n } : undefined }
    const n = fn(areaKey(t) ?? '')
    return n === undefined ? undefined : areaTarget(n)
  }
  const linked = (s: string): string => {
    if (s.includes('|trpg:')) return mapLinks(s, target)
    const t = s.startsWith('trpg:') ? parseTarget(s) : null, n = t ? target(t) : undefined
    return n ? targetString(n) : s
  }
  const region = (s: string): string => { const m = REGION_UUID.exec(s); return m ? `${m[1]}${scene(m[2]!)}${m[3]}` : s }
  const walk = (v: unknown, key?: string, up?: string): unknown => {
    if (typeof v === 'string') return key === 'destination' ? region(v) : linked(str(v))
    if (Array.isArray(v)) {
      let out: unknown[] | null = null
      v.forEach((x, i) => {
        const n = typeof x !== 'string' ? walk(x) : key === REL_FIELDS.places ? re(x) : key === 'to' && up === 'properties' ? scene(x) : key === 'destinations' ? region(x) : walk(x)
        if (n !== x) { out ??= v.slice(); out[i] = n }
      })
      return out ?? v
    }
    // 笔记挂接、手动关联里图层和对象分两格存（refs.ts）：合起来当一个键查，换了再拆回两格
    if (isObject(v) && v.kind === 'feature' && typeof v.layer === 'string' && typeof v.feature === 'string') {
      const n = fn(`${v.layer}/${v.feature}`), i = n?.indexOf('/') ?? -1
      return n && i > 0 ? { ...v, layer: n.slice(0, i), feature: n.slice(i + 1) } : v
    }
    if (isObject(v) && v.kind === 'embedded' && typeof v.scene === 'string' && typeof v.field === 'string' && typeof v.id === 'string') { const n = place(v.scene, v.field, v.id); return n ? { ...v, ...n } : v }
    if (isObject(v) && v.kind === 'scene' && typeof v.scene === 'string') {
      if (typeof v.level === 'string') { const n = place(v.scene, 'levels', v.level); return n ? { ...v, scene: n.scene, level: n.id } : v }
      const n = scene(v.scene); return n === v.scene ? v : { ...v, scene: n }
    }
    if (isObject(v)) {
      let out: Row | null = null
      for (const [k, x] of Object.entries(v)) {
        if (SKIP.has(k)) continue
        const n = walk(x, k, key)
        if (n !== x) { out ??= { ...v }; out[k] = n }
      }
      return out ?? v
    }
    return v
  }
  if (!isObject(raw)) return raw
  const next = walk(raw) as Row
  // 队伍位置指着的要素：positions[].at 整串相等
  const pos = Array.isArray(next.positions) ? next.positions : null
  if (pos && pos.some((p) => isObject(p) && typeof p.at === 'string' && fn(p.at) !== undefined)) {
    return { ...next, positions: pos.map((p) => (isObject(p) && typeof p.at === 'string' && fn(p.at) !== undefined ? { ...p, at: fn(p.at)! } : p)) } as T
  }
  return next as T
}
