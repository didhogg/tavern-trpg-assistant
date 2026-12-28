// P6-R 物品动作（驾驶员 12-06 批准方案 A）：动作 = 物品里 system.activities 的一条。
// 官方存法：ActivitiesField（编号 → 动作），每条动作是 TypeDataField5e（按 type 换用不同的数据模型，攻击 / 施法 / 豁免…共 13 种）。
//   ① 字段：路径落在某个动作里（system.activities.<编号>[.子路径]）时，字段定义取这条动作自己的官方模型——字段树生成器和「能不能改」检查共用这一处，不为各类型写页面。
//   ② 添加 / 删除 / 复制：走官方 createActivity / deleteActivity（不拼路径写）。
//   ③ 类型清单：官方「新建动作」小窗用的同一个 _createDialogTypes（再按官方登记表给名字、图标）。
/* eslint-disable @typescript-eslint/no-explicit-any -- Foundry / dnd5e 文档对象没有类型声明。 */
import type { FrameText } from '../shown'

const g = globalThis as any
const ACTIVITY_PATH = /^system\.activities\.([^.]+)(?:\.(.+))?$/

/** 路径是不是落在某条动作里：给出动作编号和动作内的子路径（整条动作时 rest = null）。 */
export function activityRef(path: string): { id: string; rest: string | null } | null {
  const m = ACTIVITY_PATH.exec(path)
  return m ? { id: m[1]!, rest: m[2] ?? null } : null
}

/** 动作内部官方不让改的键：编号、类型（类型换了模型就变，要换类型只能删了重建）。 */
const FIXED = /^(_id|type)$/

/** 这条路径的官方字段定义（按这条动作自己的类型取模型）；不是动作路径、或这条动作不存在返回 undefined。 */
export function activityField(doc: any, path: string): any | undefined {
  const ref = activityRef(path)
  if (!ref) return undefined
  const activity = doc.system?.activities?.get?.(ref.id)
  if (!activity) return undefined
  const schema = activity.constructor?.schema
  return ref.rest ? schema?.getField?.(ref.rest) : schema
}

/** 动作里的这个路径能不能改：字段在这条动作的官方模型里，且不是编号 / 类型；整条动作不能被「设成」一个值（删除、复制走 activity 改动）。 */
export function activityWritable(doc: any, path: string): boolean | null {
  const ref = activityRef(path)
  if (!ref) return null
  if (!ref.rest || FIXED.test(ref.rest.split('.')[0]!)) return false
  return !!activityField(doc, path)
}

export interface ActivityTypeInfo { value: string; label: FrameText | null; img: string | null }
/** 这件物品能新建的动作类型：官方「新建动作」小窗的清单（隐藏的、不可配置的、这类物品用不了的不列），名字和图标取官方登记表。 */
export function activityTypes(item: any, text: (key: unknown) => FrameText | null): ActivityTypeInfo[] {
  const cfg = g.CONFIG?.DND5E?.activityTypes ?? {}
  const any = Object.values<any>(cfg)[0]?.documentClass
  const keys: string[] = typeof any?._createDialogTypes === 'function' ? any._createDialogTypes(item) : Object.keys(cfg)
  return keys.filter((k) => cfg[k]?.documentClass).map((k) => ({ value: k, label: text(cfg[k].documentClass.metadata?.title), img: cfg[k].documentClass.metadata?.img ?? null }))
}

/** 官方动作模型给默认值；只把新动作放进内存副本，绝不调用文档 update/create。 */
export function draftActivity(item: any, type: string): { doc: any; path: string } {
  const Cls = g.CONFIG.DND5E.activityTypes[type]?.documentClass
  if (!item.system?.activities || !Cls || !activityTypes(item, () => null).some(t => t.value === type)) throw Error(`这件物品不能添加此动作：${type}`)
  const source = item.toObject()
  const doc = new item.constructor(source, { parent: item.parent })
  const act = new Cls({ type }, { parent: doc })
  source.system.activities = { ...source.system.activities, [act.id]: act.toObject() }
  return { doc: new item.constructor(source, { parent: item.parent }), path: `system.activities.${act.id}` }
}

/** 物品上的动作改动：新建一条指定类型的（可带初始数据）、删除、复制。 */
export type ActivityEdit =
  | { kind: 'activity'; itemId: string; op: 'create'; type: string; data?: Record<string, unknown> }
  | { kind: 'activity'; itemId: string; op: 'delete' | 'duplicate'; id: string }

/** 执行一条动作改动（只走官方方法；起新编号和排序都由官方 createActivity 管）。 */
export async function applyActivityEdit(actor: any, e: ActivityEdit): Promise<void> {
  const item = actor.items.get(e.itemId, { strict: true })
  if (!item.system?.activities) throw Error(`这件物品没有动作这一项：${item.name}`)
  if (e.op === 'create') { await item.createActivity(e.type, e.data ?? {}, { renderSheet: false }); return }
  const source = item.system.activities.get(e.id)
  if (!source) throw Error(`这件物品里没有这条动作：${e.id}`)
  if (e.op === 'delete') { await item.deleteActivity(e.id); return }
  // 复制 = 取出这条动作的数据，去掉编号，再按它的类型新建（Tidy5e 也是这个做法）；有名字的加「（副本）」，没名字的保持没名字（默认名由官方按类型给，写进去会变成英文）
  const data = source.toObject()
  delete data._id
  if (typeof data.name === 'string' && data.name) data.name = `${data.name}（副本）`
  await item.createActivity(data.type, data, { renderSheet: false })
}
