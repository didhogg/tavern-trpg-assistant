// 一页表格的状态（搜索 · 排序 · 分组方式 · 展开 · 官方筛选 · 选择模式）与它派生出的分组表。写入经人物 store。
import { computed, markRaw, ref, watch } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import SectionPage from './SectionPage.vue'
import SectionNamePage from './SectionNamePage.vue'
import { customGroups, docGroups, flatRows, listControls, refine, sectionOf, sectionNamesOf, withSections, type DocGroup, type DocRow } from './rows'
import { HIDDEN_FILTERS } from './spec'
import { attachInventoryColumns } from './bag-columns'
import { DEFAULT_BAG_FILTERS, bagFilterActiveCount, bagFilterOptions, refineBag, type BagFilters } from './bag-filter'
import { bagGroupingOptions, inventoryContainerGroups, inventoryTypeGroups, subtypeOfGroups } from './bag-groups'
import { readBagPrefs, writeBagPrefs } from './bag-prefs'
import { pruneSelection, toggleSelected } from './bag-select'
import { useBatch } from './batch'
import { spellItemGroups } from './spell-item-groups'
import { SPELL_ORIGIN_FILTERS } from '../../../rules/kernel/frame/spell-origin'

/** 背包多出来的一种分组方式（玩家自己起名的分组）；官方只有 按类型 / 不分组。 */
export const CUSTOM_GROUPING = 'custom'

export function useTable(part: string) {
  const person = usePersonStore()
  const modal = useModalStore()
  const batch = useBatch()
  const saved = part === 'inventory' ? readBagPrefs() : { grouping: '', sort: '', subtypes: false }
  const query = ref('')
  const sort = ref(saved.sort)
  const grouping = ref(saved.grouping)
  /** 背包「按类型」时大类下面要不要再分细分类（分组菜单底下的开关，默认开）。 */
  const subtypes = ref(saved.subtypes)
  const expand = ref<boolean | null>(null)
  const filters = ref<string[]>([])
  /** 法术页可见来源筛选：'' = 全部，其余 = 物品 / 职业 / 手动 / 其他；和官方筛选同时生效。 */
  const origin = ref('')
  const originOptions = part === 'spells' ? SPELL_ORIGIN_FILTERS.map((o) => ({ ...o })) : []
  const bagFilters = ref<BagFilters>({ ...DEFAULT_BAG_FILTERS })
  const passing = ref<Set<string> | null>(null)
  const rarityNames = computed<Record<string, string>>(() => ((person.glossary?.tables?.itemRarity ?? {}) as Record<string, string>))
  /** 选择模式：开了之后行前出现勾选框，底下出现批量操作条。 */
  const selecting = ref(false)
  const selected = ref(new Set<string>())
  watch([filters, () => person.sheet], async ([f]) => { passing.value = f.length ? await person.filterIds(f) : null }, { deep: true })
  const controls = computed(() => {
    const lc = person.sheet ? listControls(person.sheet, part) : null
    if (!lc) return lc
    const hidden = HIDDEN_FILTERS[part] ?? []
    const grouped = part === 'inventory' ? bagGroupingOptions(lc) : lc.grouping
    return { ...lc, grouping: grouped, filters: hidden.length ? lc.filters.filter((f) => !hidden.includes(f.key)) : lc.filters }
  })
  /** 背包下拉选项（只列背包里真有的）；换大类 / 物品变化后把不存在的已选值清掉。 */
  const bagOptions = computed(() => (part === 'inventory' && person.sheet ? bagFilterOptions(person.sheet, bagFilters.value, rarityNames.value) : { kinds: [], subtypes: [], rarities: [] }))
  watch(bagOptions, (o) => {
    if (part !== 'inventory' || !o.kinds.length) return
    const f = bagFilters.value
    const next = { ...f }
    if (next.kind && !o.kinds.some((k) => k.value === next.kind)) { next.kind = ''; next.subtype = ''; next.rarity = '' }
    if (next.subtype && !o.subtypes.some((k) => k.value === next.subtype)) next.subtype = ''
    if (next.rarity && !o.rarities.some((k) => k.value === next.rarity)) next.rarity = ''
    if (JSON.stringify(next) !== JSON.stringify(f)) bagFilters.value = next
  })
  // 记住背包选过的分组方式和排序方式（本机，不进存档）；读回来的值不在可选项里就回到默认。
  watch(controls, (c) => {
    if (part !== 'inventory' || !c) return
    if (grouping.value && !c.grouping.some((o) => o.key === grouping.value)) grouping.value = ''
    if (sort.value && !c.sorting.some((o) => o.key === sort.value)) sort.value = ''
  })
  watch([grouping, sort, subtypes], ([g, s, sub]) => { if (part === 'inventory') writeBagPrefs({ grouping: g, sort: s, subtypes: sub }) })
  /** 现在生效的排序方式（工具条没选 = 官方列表的第一个）。 */
  const sortKey = computed(() => sort.value || controls.value?.sorting[0]?.key || '')
  const groupingKey = computed(() => {
    const c = controls.value
    return c?.grouping.some((o) => o.key === grouping.value) ? grouping.value : (c?.grouping[0]?.key ?? '')
  })
  const groups = computed<DocGroup[]>(() => {
    if (!person.sheet) return []
    if (part === 'inventory') {
      const key = groupingKey.value
      let g: DocGroup[]
      if (key === CUSTOM_GROUPING) {
        // 自定义分组：先取官方「不分组」的那一组（全部东西），再按分组名拆开
        const flat = listControls(person.sheet, part)?.grouping.find((o) => o.key !== 'type')?.key ?? undefined
        g = customGroups(docGroups(person.sheet, part, flat), sectionNamesOf(person.sheet))
      } else if (key === 'type' && subtypes.value) {
        g = subtypeOfGroups(withSections(inventoryTypeGroups(person.sheet)))
      } else if (key === 'container') {
        g = withSections(inventoryContainerGroups(person.sheet))
      } else {
        g = withSections(docGroups(person.sheet, part, key || undefined))
      }
      return refineBag(attachInventoryColumns(g), query.value, sortKey.value, passing.value, bagFilters.value, rarityNames.value)
    }
    const raw = docGroups(person.sheet, part, grouping.value || undefined)
    const g = withSections(part === 'spells' ? spellItemGroups(raw, person.sheet) : raw)
    const filtered = refine(g, query.value, sortKey.value, passing.value)
    if (part !== 'spells' || !origin.value) return filtered
    return filtered.map((grp) => ({ ...grp, rows: grp.rows.filter((r) => r.origin?.kind === origin.value) })).filter((grp) => grp.rows.length || grp.usesSlots)
  })
  const hasActiveFilters = computed(() => filters.value.length > 0 || (part === 'inventory' && bagFilterActiveCount(bagFilters.value) > 0) || (part === 'spells' && origin.value !== ''))
  function clearFilters(): void {
    filters.value = []
    if (part === 'spells') origin.value = ''
    if (part === 'inventory') bagFilters.value = { ...DEFAULT_BAG_FILTERS }
  }
  // 多选：换搜索 / 筛选后，看不见的自动取消勾选。
  watch(groups, (gs) => {
    if (!selected.value.size) return
    const visible = new Set(gs.flatMap((g) => flatRows(g.rows).map((r) => r.id)))
    const next = pruneSelection(selected.value, visible)
    if (next.size !== selected.value.size) selected.value = next
  })
  const total = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0))
  function section(r: DocRow): void {
    modal.open({ key: `person-section:${r.id}`, title: `「${r.name}」放进哪个分组`, component: markRaw(SectionPage), props: { itemId: r.id, name: r.name, current: sectionOf(r.item) }, variant: 'dialog', width: 480, height: 360 })
  }
  /** 新建一件空白条目：type = 物品类型；extra = 这一组要带的字段（法术的环与施法方式）。 */
  function create(type: string, label: string, extra: Record<string, unknown> = {}): void {
    void person.create(`新建了${label}`, [{ name: `新${label}`, type, flags: { 'tavern-trpg': { named: true } }, ...(Object.keys(extra).length ? { system: extra } : {}) }])
  }
  /** 新分组 / 给分组改名（from = 原来的名字）。 */
  function sectionName(from?: string): void {
    modal.open({ key: `person-section-name:${from ?? ''}`, title: from ? `给分组「${from}」改名` : '新分组', component: markRaw(SectionNamePage), props: { from }, variant: 'dialog', width: 460, height: 300 })
  }
  /** 删掉一个分组：里面的东西放回默认分组，名单里去掉这个名字。 */
  function sectionRemove(name: string): void { void batch.removeSection(name) }
  // ---- 选择模式 ----
  const ids = (g: DocGroup): string[] => flatRows(g.rows).map((r) => r.id)
  const pick = (id: string): void => { const n = new Set(selected.value); if (n.has(id)) n.delete(id); else n.add(id); selected.value = n }
  const groupAll = (g: DocGroup): boolean => ids(g).length > 0 && ids(g).every((i) => selected.value.has(i))
  function pickGroup(g: DocGroup): void { selected.value = toggleSelected(selected.value, ids(g)) }
  function pickIds(rows: string[]): void { selected.value = toggleSelected(selected.value, rows) }
  function stopSelecting(): void { selecting.value = false; selected.value = new Set() }
  return { query, sort, sortKey, grouping, groupingKey, subtypes, expand, filters, origin, originOptions, bagFilters, bagOptions, rarityNames, hasActiveFilters, clearFilters, controls, groups, total, section, create, sectionName, sectionRemove, selecting, selected, pick, pickGroup, pickIds, groupAll, stopSelecting }
}
