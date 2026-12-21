// 要素身份的换名与对账（P8-5D 返工 R1/R2）：要素键 = 「图层编号/要素编号」，换图层、跨图复制都会让「谁是谁」变化。
//   这里只做纯计算：
//     · uniqueIds —— 一批要放进同一图层的要素，编号撞了（目标里已有、或这一批里自己撞）就给新编号，不撞的原样保留；
//     · rekeyRefs —— 把存档里所有「写着要素键」的地方（手动关联 relatedPlaces、笔记正文 {@area 字|键}、队伍位置 at）一起换成新键，整串相等才换；
//     · inversePairs —— 撤销用（新→旧）。
//   不碰界面和存储；写入走 stores/map.ts 的 commitMany（一次提交、一步撤销，撤销连同引用一起换回去）。
import { REL_FIELDS } from './relations'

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
/** 不进的键：几何坐标很大、里面没有要素键。 */
const SKIP = new Set(['coordinates', 'geometry'])

/**
 * 把地图块里所有写着「旧要素键」的地方换成新键（整串相等才换，前缀相同的别的键不动）：
 *   relatedPlaces[]（要素 / 场景 / 来源修改里的手动关联）、笔记正文里的 {@area 显示字|要素键}、队伍位置 positions[].at。
 * 没有任何一处变化时原样交回同一个对象（调用方用 === 判断有没有动）。
 */
export function rekeyRefs<T>(raw: T, pairs: ReadonlyArray<KeyPair>): T {
  const map = new Map(pairs.filter(([a, b]) => a !== b))
  return map.size ? rekeyBy(raw, (k) => map.get(k)) : raw
}

/**
 * 整个图层换了编号（导入地图包 / 从书架放进来 / 复制整张图：每个图层整份换新编号）：写着「旧图层编号/要素编号」的关联和笔记提及，
 * 键里的图层编号部分换成新的（要素编号不变）。layers = 旧图层编号 → 新图层编号。
 */
export function rekeyLayerRefs<T>(raw: T, layers: ReadonlyMap<string, string>): T {
  if (!layers.size) return raw
  return rekeyBy(raw, (k) => { const i = k.indexOf('/'); const to = i > 0 ? layers.get(k.slice(0, i)) : undefined; return to ? `${to}${k.slice(i)}` : undefined })
}

/** 共用的遍历：fn(旧键) = 新键，不管的返回 undefined。 */
function rekeyBy<T>(raw: T, fn: (key: string) => string | undefined): T {
  const re = (k: string): string => fn(k) ?? k
  const str = (s: string): string => (s.includes('{@area ') ? s.replace(AREA_TAG, (all, text: string, key: string) => { const n = fn(key); return n === undefined ? all : `{@area ${text}|${n}}` }) : s)
  const walk = (v: unknown, key?: string): unknown => {
    if (typeof v === 'string') return str(v)
    if (Array.isArray(v)) {
      let out: unknown[] | null = null
      v.forEach((x, i) => {
        const n = key === REL_FIELDS.places && typeof x === 'string' ? re(x) : walk(x)
        if (n !== x) { out ??= v.slice(); out[i] = n }
      })
      return out ?? v
    }
    if (isObject(v)) {
      let out: Row | null = null
      for (const [k, x] of Object.entries(v)) {
        if (SKIP.has(k)) continue
        const n = walk(x, k)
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
