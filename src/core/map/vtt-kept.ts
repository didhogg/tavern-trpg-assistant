// 官方类装不下的部分（单元 3A §3.4）：清洗前隔离不认识的区域行为，清洗后按路径比出丢掉或改过的字段。
//   原值记在所属对象的 flags.trpg-assistant.kept（子对象没有就记在场景上），存档 §2 的 C。纯函数，官方类由调用方跑。
import { MAP_FLAG } from './data'

type Row = Record<string, unknown>
export interface Kept { path: string; value: unknown; why: string }
/** owner = 这一条记在哪个对象上：从场景往下的 [集合, 编号] 链；空 = 场景自己。 */
export interface Loss extends Kept { owner: Array<[string, string]> }

const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const hasIds = (v: unknown): v is Row[] => Array.isArray(v) && v.length > 0 && v.every((x) => isRow(x) && typeof x._id === 'string')

/** 不认识类型的区域行为单项拿出来（不然官方类整张场景报错）；区域形状和其他行为照样在。 */
export function isolateBehaviors(data: Row, known: (type: string) => boolean): { data: Row; losses: Loss[] } {
  const losses: Loss[] = []
  if (!Array.isArray(data.regions)) return { data, losses }
  const regions = (data.regions as unknown[]).map((r) => {
    if (!isRow(r) || !Array.isArray(r.behaviors)) return r
    const behaviors = (r.behaviors as unknown[]).filter((b, i) => {
      if (!isRow(b) || known(String(b.type ?? ''))) return true
      losses.push({ owner: typeof r._id === 'string' ? [['regions', r._id]] : [], path: `regions.${String(r._id)}.behaviors.${i}`, value: b, why: '不认识的区域行为，原样存着，不运行' })
      return false
    })
    return { ...r, behaviors }
  })
  return { data: { ...data, regions }, losses }
}

/** before 里有、after 里没有或值变了的部分。after 多出来的默认值不算。文档统计（_stats）是建文档时重盖的，不算。 */
export function lostFields(before: Row, after: Row): Loss[] {
  const out: Loss[] = []
  const walk = (a: unknown, b: unknown, path: string, owner: Array<[string, string]>, key: string): void => {
    if (a === b || key === '_stats') return
    if (hasIds(a) && Array.isArray(b)) {
      const byId = new Map((b as unknown[]).filter(isRow).map((x) => [x._id, x]))
      for (const x of a) {
        const id = x._id as string, hit = byId.get(id)
        if (hit) walk(x, hit, `${path}.${id}`, [...owner, [key, id]], '')
        else out.push({ owner, path: `${path}.${id}`, value: x, why: '官方格式装不下这一件' })
      }
      return
    }
    if (isRow(a) && isRow(b)) {
      for (const [k, v] of Object.entries(a)) {
        const p = path ? `${path}.${k}` : k
        // 只认真会存下来的字段：官方给改过名的旧字段挂着读得到、存不下的兼容别名
        if (Object.prototype.propertyIsEnumerable.call(b, k)) walk(v, b[k], p, owner, k)
        else if (k !== '_stats' && v !== undefined) out.push({ owner, path: p, value: v, why: '官方格式没有这个字段' })
      }
      return
    }
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) { a.forEach((v, i) => walk(v, b[i], `${path}.${i}`, owner, key)); return }
    out.push({ owner, path, value: a, why: '官方格式改了这个值，这是原值' })
  }
  walk(before, after, '', [], '')
  return out
}

/** 记到所属对象上。返回新对象，不改入参。 */
export function attachKept(scene: Row, losses: readonly Loss[]): Row {
  if (!losses.length) return scene
  const out = structuredClone(scene)
  for (const { owner, ...kept } of losses) {
    let target: Row = out
    for (const [collection, id] of owner) {
      const next = Array.isArray(target[collection]) ? (target[collection] as unknown[]).find((x): x is Row => isRow(x) && x._id === id) : undefined
      if (!next) break
      target = next
    }
    const flags = isRow(target.flags) ? target.flags : {}, mine = isRow(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
    target.flags = { ...flags, [MAP_FLAG]: { ...mine, kept: [...(Array.isArray(mine.kept) ? mine.kept : []), kept] } }
  }
  return out
}
