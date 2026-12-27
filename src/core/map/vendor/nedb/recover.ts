// 来源：@seald-io/nedb 4.1.2 的 lib/persistence.js（treatRawData）与 lib/model.js（deserialize）。MIT（许可原文见 ./LICENSE）。
// 照搬：一行一条；同编号后写的盖前面的；$$deleted 删掉；$$indexCreated / $$indexRemoved 是索引行，不是资料；空行不算。
// 改动：① 只读，不带数据库；② 上游坏行不到一成就悄悄跳过，这里逐行交回行号和原因；③ 上游悄悄丢掉没有编号的行，这里也交回；
//      ④ 上游把 {"$$date": 毫秒} 变成 Date 对象，存回 JSON 就走样了，这里保持原写法（要用日期时用 dateOf）。

export interface NedbLine { line: number; doc: Record<string, unknown> }
export interface NedbData { docs: NedbLine[]; /** 没有编号、又不是索引行的。 */ unnamed: NedbLine[]; bad: Array<{ line: number; reason: string }>; indexes: string[] }

/** 日期的存法（model.js deserialize 的 $$date）：是日期就给 Date。 */
export const dateOf = (v: unknown): Date | undefined => (!!v && typeof v === 'object' && typeof (v as { $$date?: unknown }).$$date === 'number' ? new Date((v as { $$date: number }).$$date) : undefined)

export function treatRawData(rawData: string): NedbData {
  const byId = new Map<string, NedbLine>(), indexes = new Set<string>(), unnamed: NedbLine[] = [], bad: NedbData['bad'] = []
  for (const [i, datum] of rawData.replace(/^\uFEFF/, '').split('\n').entries()) {
    if (datum.trim() === '') continue
    const line = i + 1
    let doc: Record<string, unknown>
    try {
      const v: unknown = JSON.parse(datum)
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('这一行不是一条记录')
      doc = v as Record<string, unknown>
    } catch (e) { bad.push({ line, reason: e instanceof Error ? e.message : String(e) }); continue }
    const made = doc.$$indexCreated as { fieldName?: unknown } | undefined
    if (doc._id) { if (doc.$$deleted === true) byId.delete(String(doc._id)); else byId.set(String(doc._id), { line, doc }) }
    else if (made?.fieldName != null) indexes.add(String(made.fieldName))
    else if (typeof doc.$$indexRemoved === 'string') indexes.delete(doc.$$indexRemoved)
    else unnamed.push({ line, doc })
  }
  return { docs: [...byId.values()], unnamed, bad, indexes: [...indexes] }
}
