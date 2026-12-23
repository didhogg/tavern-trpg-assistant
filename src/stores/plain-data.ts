// 存进存档的一律是干净的数据（稿 §9.2 第 37 条）：界面的响应式对象（Vue 的 reactive / ref 里取出来的）浏览器数据库不收，
//   混进来一个，整份战役就再也写不进磁盘。这里只认「是不是界面对象」，不认字段名；是就把那一块抄一份普通的，和界面脱开。
//   没混进来的原样留着同一个引用（大地图每次只改一格，不能整份重抄）；上一版里已经在的那些不再走进去看。
//   函数、网页节点这类本来就存不了的不在这里丢掉：写磁盘时会失败，由 stores/campaign.ts 说出来。
import { isProxy, toRaw } from 'vue'

type Row = Record<string, unknown>
const isPlain = (v: object): boolean => { const p = Object.getPrototypeOf(v) as unknown; return p === Object.prototype || p === null }

/** 界面对象 → 一份普通的（里面每一层都是新的）。 */
function copyOf(v: unknown): unknown {
  if (v === null || typeof v !== 'object') return v
  const raw = toRaw(v)
  if (Array.isArray(raw)) return raw.map(copyOf)
  if (!isPlain(raw)) return raw
  return Object.fromEntries(Object.entries(raw).map(([k, x]) => [k, copyOf(x)]))
}

/** next = 要存的；prev = 现在存着的那一版（已经是干净的），一样的引用不用再看。 */
export function plainData<T>(next: T, prev?: unknown): T {
  return clean(next, prev) as T
}
function clean(next: unknown, prev: unknown): unknown {
  if (next === prev || next === null || typeof next !== 'object') return next
  if (isProxy(next)) return copyOf(next)
  if (Array.isArray(next)) {
    // 插一条、删一条以后位置会错开，所以按「上一版里有没有它」认，不按第几个认
    const old = Array.isArray(prev) ? prev : [], had = old.length ? new Set<unknown>(old) : null
    let out: unknown[] | null = null
    for (let i = 0; i < next.length; i++) {
      const v = next[i] as unknown
      if (v === null || typeof v !== 'object' || had?.has(v)) continue
      const c = clean(v, old[i])
      if (c !== v) (out ??= [...next as unknown[]])[i] = c
    }
    return out ?? next
  }
  if (!isPlain(next)) return next
  const was = prev !== null && typeof prev === 'object' ? prev as Row : {}
  let out: Row | null = null
  for (const k of Object.keys(next)) {
    const v = (next as Row)[k], c = clean(v, was[k])
    if (c !== v) (out ??= { ...next as Row })[k] = c
  }
  return out ?? next
}
