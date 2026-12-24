// 统一对象引用（P8-5E E1，规划 §1.1、差额卡 1）：笔记挂接、手动关联、跨包外部引用共用同一种「指向谁」的写法。
//   只表达稳定身份：标题、显示字、坐标、数组位置、文件名、URL 都不是身份。读不懂的一行原样跳过，不猜。
//   kind 统一用 kind（和 map.noteLinks / map.relLinks 里存的字段同名）。
type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const text = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 能被挂笔记 / 挂手动关联的持有者（有实际挂接能力的对象）。笔记自己不是持有者：笔记之间只走正文链接。 */
export type HolderRef =
  | { kind: 'scene'; scene: string }
  | { kind: 'feature'; layer: string; feature: string }
  | { kind: 'embedded'; scene: string; field: string; id: string }
  | { kind: 'actor'; actor: string }
  | { kind: 'item'; actor: string; item: string }
  | { kind: 'entry'; set: string; prop: string; hash: string }
/** 手动关联能指向的实体：持有者之外多一种「包外的目标」（跨包失联时保留的外部身份，见 lineage.ts）。 */
export type TargetRef =
  | Exclude<HolderRef, { kind: 'scene' | 'entry' }>
  /** level = 指着这张图的某一层楼；part = 指着书里的一处（sec:作者编号、map:作者编号、href:图片路径）。都可以不写，写了和没写算两个不同的东西。 */
  | { kind: 'scene'; scene: string; level?: string }
  | { kind: 'entry'; set: string; prop: string; hash: string; part?: string }
  | { kind: 'ext'; ext: string }

/** 不在这个战役里的那一头。 */
export type ExtRef = Extract<TargetRef, { kind: 'ext' }>

export const HOLDER_KINDS = ['scene', 'feature', 'embedded', 'actor', 'item', 'entry'] as const

const FIELDS: Record<string, readonly string[]> = {
  scene: ['scene'], feature: ['layer', 'feature'], embedded: ['scene', 'field', 'id'], actor: ['actor'], item: ['actor', 'item'], entry: ['set', 'prop', 'hash'], ext: ['ext'],
}

/** 可以不写的一格：只有「指向谁」能带，持有者不带。 */
const OPTIONAL: Record<string, string> = { scene: 'level', entry: 'part' }

/** 读一个持有者（缺字段 / 不认识的种类 = null）。只留约定的字段，多余的丢掉，保证同一对象只有一种写法。 */
export function readHolder(v: unknown): HolderRef | null {
  const r = readTarget(v)
  return r && r.kind !== 'ext' ? wholeOf(r) as HolderRef : null
}
export function readTarget(v: unknown): TargetRef | null {
  if (!isObject(v) || typeof v.kind !== 'string') return null
  const fields = FIELDS[v.kind]
  if (!fields) return null
  const out: Row = { kind: v.kind }
  for (const f of fields) { const s = text(v[f]); if (!s) return null; out[f] = s }
  const more = OPTIONAL[v.kind], extra = more ? text(v[more]) : ''
  if (extra) out[more!] = extra
  return out as unknown as TargetRef
}
/** 多写的那一格：哪一层楼、书里的哪一处；没写 = null。 */
export const spotOf = (r: TargetRef): string | null => text((r as unknown as Row)[OPTIONAL[r.kind] ?? '']) || null
/** 去掉多写的那一格：整张图、整本书。没写就是同一个对象。 */
export function wholeOf<T extends TargetRef>(r: T): T {
  const more = OPTIONAL[r.kind]
  if (!more || !(more in r)) return r
  const { [more]: _drop, ...rest } = r as unknown as Row
  return rest as unknown as T
}

/** 一个引用的规范键（去重、比较用；字段顺序固定）。 */
export function refKey(r: TargetRef): string {
  if (r.kind === 'ext') return r.ext // 只有这一种写法，两头排序拼钥匙才对得上
  const spot = spotOf(r)
  return JSON.stringify([r.kind, ...(FIELDS[r.kind] ?? []).map((f) => (r as unknown as Row)[f]), ...(spot ? [spot] : [])])
}
export const sameRef = (a: TargetRef, b: TargetRef): boolean => refKey(a) === refKey(b)

/** 各种编号换成新编号的对照（放入 / 复制 / 换层时整批给）。没写的不动。 */
export interface IdMaps {
  scenes?: ReadonlyMap<string, string>
  layers?: ReadonlyMap<string, string>
  notes?: ReadonlyMap<string, string>
}
/** 引用里的图和图层编号按对照换新（来源图层的前缀换写由 rewrite 统一做，不在这里）。 */
export function remapRef<T extends TargetRef>(r: T, m: IdMaps): T {
  const sc = (id: string): string => m.scenes?.get(id) ?? id
  switch (r.kind) {
    case 'scene': return { ...r, scene: sc(r.scene) }
    case 'feature': return { ...r, layer: m.layers?.get(r.layer) ?? r.layer }
    case 'embedded': return { ...r, scene: sc(r.scene) }
    default: return r
  }
}

/** 持有者属于哪张图（不属于任何图 = null：人物、物品、资料条目）。layerScene：图层编号 → 图；来源图层由调用方的 sceneOfLayer 解析。 */
export function sceneOfHolder(h: TargetRef, sceneOfLayer: (layer: string) => string | null): string | null {
  switch (h.kind) {
    case 'scene': return h.scene
    case 'embedded': return h.scene
    case 'feature': return sceneOfLayer(h.layer)
    default: return null
  }
}

/** 索引里的键（refKey / noteKey / pageKey / ext 串）→ 读回种类；读不懂 = null。 */
export type KeyInfo = TargetRef | { kind: 'note'; note: string; page?: string } | { kind: 'page'; note: string; page: string }
export function parseKey(key: string): KeyInfo | null {
  if (key.startsWith('ext:')) return { kind: 'ext', ext: key }
  let v: unknown
  try { v = JSON.parse(key) } catch { return null }
  if (!Array.isArray(v) || typeof v[0] !== 'string') return null
  const [kind, ...rest] = v as [string, ...unknown[]]
  if (kind === 'note' && typeof rest[0] === 'string') return { kind: 'note', note: rest[0], ...(typeof rest[1] === 'string' ? { page: rest[1] } : {}) }
  if (kind === 'page' && typeof rest[0] === 'string' && typeof rest[1] === 'string') return { kind: 'page', note: rest[0], page: rest[1] }
  const fields = FIELDS[kind]
  const more = OPTIONAL[kind], names = fields && more && rest.length === fields.length + 1 ? [...fields, more] : fields
  if (!names || names.length !== rest.length || rest.some((x) => typeof x !== 'string')) return null
  return Object.fromEntries([['kind', kind], ...names.map((f, i) => [f, rest[i]])]) as unknown as TargetRef
}
