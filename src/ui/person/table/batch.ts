// 背包的成批操作与自定义分组的增删改：每个操作攒成一批「人物编辑」交给 person.edit，一次写、一次撤销。
// 规则（装备、收藏、容器）都是官方字段，这里只决定写哪几个字段；删带东西的容器时不替玩家决定里面的去向，跳过并说一声。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { deleteAsking } from '../../map-next/delete-asking'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import type { SheetEdit } from '../../../rules/kernel/frame/commands-sheet'
import { SECTION_FLAG, SECTION_NAMES_PATH, sectionNamesOf, sectionOf } from './rows'

export function useBatch() {
  const person = usePersonStore()
  const toast = useToastStore()
  const items = (): any[] => (person.sheet?.items ?? []) as any[]
  const itemOf = (id: string): any => items().find((i) => i.id === id)
  const setNames = (names: string[]): SheetEdit => ({ kind: 'set', path: SECTION_NAMES_PATH, value: names })

  /** 新分组：只在名单里加一个名字（空分组也留着）。重名不加。 */
  async function addSection(name: string): Promise<boolean> {
    const n = name.trim()
    const names = sectionNamesOf(person.sheet!)
    if (!n) return false
    if (names.includes(n) || items().some((i) => sectionOf(i) === n)) { toast.error(`已经有叫「${n}」的分组`); return false }
    return person.edit(`新建分组「${n}」`, [setNames([...names, n])])
  }
  /** 改名：名单里的名字和用着这个名字的东西一起改。 */
  async function renameSection(from: string, to: string): Promise<boolean> {
    const n = to.trim()
    if (!n || n === from) return true
    const names = sectionNamesOf(person.sheet!)
    if (names.includes(n) || items().some((i) => sectionOf(i) === n)) { toast.error(`已经有叫「${n}」的分组`); return false }
    const next = names.includes(from) ? names.map((x) => (x === from ? n : x)) : [...names, n]
    const edits: SheetEdit[] = [setNames(next), ...items().filter((i) => sectionOf(i) === from).map((i): SheetEdit => ({ kind: 'item', itemId: i.id, path: SECTION_FLAG, value: n }))]
    return person.edit(`分组「${from}」改名为「${n}」`, edits)
  }
  /** 删分组：里面的东西放回默认分组（不删东西）。 */
  async function removeSection(name: string): Promise<boolean> {
    const edits: SheetEdit[] = [setNames(sectionNamesOf(person.sheet!).filter((x) => x !== name)), ...items().filter((i) => sectionOf(i) === name).map((i): SheetEdit => ({ kind: 'item', itemId: i.id, path: SECTION_FLAG, remove: true }))]
    return person.edit(`删除分组「${name}」（里面的东西放回默认分组）`, edits)
  }
  /** 批量装备 / 卸下：只动有「已装备」字段的。 */
  async function equip(ids: string[], on: boolean): Promise<boolean> {
    const edits = ids.map(itemOf).filter((i) => i && 'equipped' in (i.system ?? {}) && !!i.system.equipped !== on).map((i): SheetEdit => ({ kind: 'item', itemId: i.id, path: 'system.equipped', value: on }))
    if (!edits.length) { toast.info(on ? '选中的东西都已经装备了，或不能装备' : '选中的东西都没装备'); return false }
    return person.edit(`${on ? '装备' : '卸下'}了 ${edits.length} 件`, edits)
  }
  /** 批量收藏到侧栏（已经收藏的跳过）。 */
  async function favorite(ids: string[]): Promise<boolean> {
    const favs = ((person.sheet?.system.favorites ?? []) as Array<{ type: string; id: string; sort?: number }>)
    const add = ids.map((id) => `.Item.${id}`).filter((fid) => !favs.some((f) => f.id === fid))
    if (!add.length) { toast.info('选中的都已经收藏了'); return false }
    return person.edit(`收藏了 ${add.length} 件`, [{ kind: 'set', path: 'system.favorites', value: [...favs, ...add.map((id, i) => ({ type: 'item', id, sort: (favs.length + i + 1) * 100000 }))] }])
  }
  /** 批量删除：里面还有东西的容器跳过（里面的东西去哪里要玩家自己决定）。删成了叫 after。 */
  async function remove(ids: string[], after: () => void = () => {}): Promise<void> {
    // 里面还有没选上的东西的容器不删（选上的东西会一起删）
    const keepInside = new Set(items().filter((i) => i.system?.container && !ids.includes(i.id)).map((i) => i.system.container))
    const ok = ids.filter((id) => !keepInside.has(id))
    const skipped = ids.length - ok.length
    if (skipped) toast.info(`${skipped} 个容器里还有东西，没有删；先把里面的东西拿出来或一起选上`)
    if (!ok.length) return
    // 上面有只放在这里的笔记：先问要不要一起删
    await deleteAsking(ok.map((item) => ({ kind: 'item' as const, actor: person.id ?? '', item })), `删除 ${ok.length} 件？`, async (withNotes) => { if (await person.edit(`删除了 ${ok.length} 件`, ok.map((id): SheetEdit => ({ kind: 'itemDelete', itemId: id })), false, { withNotes })) after() })
  }
  return { addSection, renameSection, removeSection, equip, favorite, remove }
}
