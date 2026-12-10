// P7-11 根 11：作者导入的怪物里，「施法」动作的法术链接写的是导入时那个人物 / 物品的编号（Actor.<导入编号>.Item.<旧编号>）。
// 小窗建人物时换了人物和物品编号，链接就断了，官方 CastActivity 取不到法术。
// 修法：按导入数据的原顺序把旧物品编号一一对到新建出来的物品（出处精确，同一份数组同一个位置），链接改成本人物 + 新编号。
// 名字只用来核对位置没错位，不拿名字去配对。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */

const OWN_ITEM = /^Actor\.[^.]+\.Item\.([^.]+)$/

/** 建之前记下导入数据里每件物品的旧编号与名字（调用方随后会删掉 _id 再建）。 */
export function itemIdsOf(data: any): Array<{ id: string | null; name: string }> {
  return (data?.items ?? []).map((i: any) => ({ id: i?._id ? String(i._id) : null, name: String(i?.name ?? '') }))
}

export async function relinkOwnItems(created: any, before: Array<{ id: string | null; name: string }>): Promise<number> {
  const made = [...(created?.items?.contents ?? [])]
  if (!made.length || made.length !== before.length) return 0
  const map = new Map<string, string>()
  before.forEach((b, i) => { if (b.id && made[i]?.name === b.name) map.set(b.id, String(made[i].id)) })
  if (!map.size) return 0
  const updates: Record<string, unknown>[] = []
  for (const item of made) {
    const patch: Record<string, unknown> = {}
    for (const act of item.system?.activities ?? []) {
      const m = OWN_ITEM.exec(String(act.spell?.uuid ?? ''))
      const to = m ? map.get(m[1]!) : undefined
      if (to) patch[`system.activities.${act.id}.spell.uuid`] = `${created.uuid}.Item.${to}`
    }
    if (Object.keys(patch).length) updates.push({ _id: item.id, ...patch })
  }
  if (updates.length) await created.updateEmbeddedDocuments('Item', updates)
  return updates.length
}
