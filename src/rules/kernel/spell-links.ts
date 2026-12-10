// P7-11 根 11 读档修复：旧存档里的怪物是「完整数据」建回的，「施法」动作的法术链接还写着当初导入时那个人物 / 物品的编号
// （Actor.<导入编号>.Item.<导入物品编号>），读档建回后官方取不到法术。
// 修法（出处精确，不按名字猜）：按怪物自己的引用重新导入一次作者条目 →
//   存档里的「施法」物品 ──同一作者出处（flags.plutonium page|source|hash）──> 新导入里的同一件物品
//   ──同一个活动编号（Plutonium 按顺序给 dnd5eactivity000…）──> 新导入里的链接 ──> 新导入里被指的法术
//   ──同一作者出处──> 存档里的那件法术 → 链接改成「本人物 + 这件法术的编号」。
// 只在发现断链时导入；改的是官方原字段，存档下次保存就是好的。
import type { KernelRef } from '../../schemas/kernel'
import type { KernelSession } from './host'

type Doc = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 人物文档 JSON
const LINK = /^Actor\.([^.]+)\.Item\.([^.]+)$/

function keyOf(item: Doc | undefined): string | null {
  const f = item?.flags?.plutonium
  return f?.hash ? `${f.page ?? ''}|${f.source ?? ''}|${f.hash}` : null
}

/** 作者出处 → 物品；同一出处出现两次就不认（不猜）。 */
function byKey(items: Doc[]): Map<string, Doc | null> {
  const out = new Map<string, Doc | null>()
  for (const item of items) {
    const k = keyOf(item)
    if (k) out.set(k, out.has(k) ? null : item)
  }
  return out
}

function castLinks(doc: Doc): Array<{ item: Doc; activityId: string; activity: Doc; actorId: string; itemId: string }> {
  const out = []
  for (const item of doc.items ?? []) {
    for (const [activityId, activity] of Object.entries<Doc>(item?.system?.activities ?? {})) {
      const m = LINK.exec(String(activity?.spell?.uuid ?? ''))
      if (m) out.push({ item, activityId, activity, actorId: m[1]!, itemId: m[2]! })
    }
  }
  return out
}

/** 指向的不是本人物身上现有物品的链接条数。 */
export function brokenSpellLinks(doc: Doc, actorId: string): number {
  const own = new Set((doc.items ?? []).map((i: Doc) => String(i?._id)))
  return castLinks(doc).filter((l) => l.actorId !== actorId || !own.has(l.itemId)).length
}

/** 按新导入的作者数据把断链对回本人物的物品（原地改 doc）；返回修好的条数。 */
export function relinkFromImport(doc: Doc, actorId: string, imported: Doc): number {
  const importById = new Map<string, Doc>((imported.items ?? []).map((i: Doc) => [String(i?._id), i]))
  const importByKey = byKey(imported.items ?? [])
  const docByKey = byKey(doc.items ?? [])
  const own = new Set((doc.items ?? []).map((i: Doc) => String(i?._id)))
  let fixed = 0
  for (const l of castLinks(doc)) {
    if (l.actorId === actorId && own.has(l.itemId)) continue
    const k = keyOf(l.item)
    const source = k ? importByKey.get(k) : null
    const m = LINK.exec(String(source?.system?.activities?.[l.activityId]?.spell?.uuid ?? ''))
    const target = m ? importById.get(m[2]!) : undefined
    const tk = keyOf(target)
    const mine = tk ? docByKey.get(tk) : null
    if (!mine?._id) continue
    l.activity.spell.uuid = `Actor.${actorId}.Item.${mine._id}`
    fixed++
  }
  return fixed
}

export type MonsterEntryOf = (refs: KernelRef[]) => Promise<unknown | null>

/** 读档建回前：有断链的怪物按自己的引用重新导入一次作者条目，对回链接。返回（可能修过的）完整数据。 */
export async function repairSpellLinks(session: KernelSession, rows: Array<{ base: Doc; id?: string; refs: KernelRef[] }>, entryOf: MonsterEntryOf): Promise<Doc[]> {
  const out: Doc[] = []
  for (const row of rows) {
    const actorId = String(row.id ?? row.base._id ?? '')
    const monster = row.refs.filter((r) => r.prop === 'monster' || r.kind === 'creature')
    if (!actorId || monster.length !== 1 || !brokenSpellLinks(row.base, actorId)) { out.push(row.base); continue }
    const entry = await entryOf(monster)
    const call = entry ? await session.call('importMonsterData', entry) : null
    const data = (call?.result as { data?: Doc } | undefined)?.data
    if (call?.status !== 'complete' || !data) { out.push(row.base); continue }
    const base = structuredClone(row.base)
    relinkFromImport(base, actorId, data)
    out.push(base)
  }
  return out
}
