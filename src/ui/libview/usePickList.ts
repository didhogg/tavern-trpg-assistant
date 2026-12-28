// 从库里选一条的列表（从模板加入、人物加物品共用）：本战役能看到的某一类条目（和库同一份数据）+ 搜名字 + 当前选中 + 虚拟滚动。
import { computed, nextTick, onMounted, ref, shallowRef, watch, type Ref } from 'vue'
import type { CampaignLibrary, EntryRef } from '../../library/scopes'
import type { ScopedRow } from '../../library/scoped'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useLibViewStore } from '../../stores/libview'
import { nameOf } from './pack-data'
import { useVirtual } from './useVirtual'

export interface PickItem { row: ScopedRow; name: string }
export const pickKey = (r: ScopedRow): string => `${r.ref.set}:${r.ref.prop}:${r.ref.hash}:${r.pack?.docIdLocal ?? ''}`

/** propOf：按本战役的库定是哪一类（规则数据里写着）；没有就抛错说明。 */
/** keep：只留哪些行（例：选子职业只留这个人职业的子职业；兼职不列已有的职业），不给 = 全部。 */
export type PickKeep = (item: Record<string, unknown>, ref: EntryRef) => boolean
const decoded = (hash: string): string => { try { return decodeURIComponent(hash) } catch { return hash } }
/** 条目编号：同一个编号可能一边是作者原始写法、一边是 URL 编码后的写法，比较时按解码后的值认。 */
export const sameRef = (a: EntryRef | null | undefined, b: EntryRef | null | undefined): boolean => !!a && !!b && a.set === b.set && a.prop === b.prop && decoded(a.hash) === decoded(b.hash)

/** 本战役库里的这一条（和选条目列表同一份）：选子职业要按这个职业在库里的名字 + 来源对上子职业（同一个包里写法一致）。 */
export async function libraryRow(ref: EntryRef): Promise<ScopedRow | null> {
  const app = useAppStore()
  const key = useCampaignStore().owner?.ownerKey
  if (!key) return null
  const library = await app.svc().backend.kernelSave.libraryOf(key)
  return (await app.svc().backend.library.scoped.query(library, ref.prop)).find((row) => sameRef(row.ref, ref)) ?? null
}

/** 这条子职业属于这个职业吗：子职业条目记着所属职业的名字和来源（和同一个包里职业条目的写法一致）。 */
export const subclassOf = (sub: Record<string, unknown>, cls: Record<string, unknown>): boolean =>
  String(sub.className ?? '') === String(cls.name ?? '') && String(sub.classSource ?? '').toLowerCase() === String(cls.source ?? '').toLowerCase()

/** allow：另一个只看某一类的限制（人物页组头「＋ 从库添加」按这一组过滤；null = 不限制），按 pickKey 认。 */
/** arrange：接在搜索和来源之后，再筛一遍、排个序（人物加物品的筛选条传进来）；不传时和现在一样。 */
export function usePickList(propOf: (lib: CampaignLibrary) => string | string[], scrollEl: Ref<HTMLElement | null>, what: string, keep?: PickKeep, allow?: Ref<Set<string> | null>, arrange?: Ref<(rows: PickItem[]) => PickItem[]>) {
  const app = useAppStore()
  const campaign = useCampaignStore()
  const lib = useLibViewStore()
  const rows = shallowRef<PickItem[] | null>(null)
  const error = ref<string | null>(null)
  const q = ref('')
  const source = ref('all')
  const picked = ref<string | null>(null)
  async function load(): Promise<void> {
    error.value = null
    try {
      const key = campaign.owner?.ownerKey
      if (!key) throw new Error('还没有当前战役')
      const library = await app.svc().backend.kernelSave.libraryOf(key)
      const props = propOf(library)
      const list = (await Promise.all((Array.isArray(props) ? props : [props]).map((prop) => app.svc().backend.library.scoped.query(library, prop)))).flat()
      rows.value = list.filter((row) => !keep || keep(row.item as Record<string, unknown>, row.ref)).map((row) => ({ row, name: nameOf(row.item) })).sort((a, b) => a.name.localeCompare(b.name, 'zh'))
    } catch (e) { console.error(`[trpg-assistant] 读取${what}失败`, e); error.value = e instanceof Error ? e.message : String(e) }
  }
  // 资料卡（库的条目页）要读「本战役选书设置」：没读过就先读
  onMounted(() => { void load(); if (!lib.campaignLib || !lib.bound) void lib.load(app.svc(), campaign.owner?.ownerKey ?? null) })
  const sources = computed(() => {
    const installed = new Set((rows.value ?? []).flatMap(({ row }) => row.source ? [row.source] : []))
    const names = new Map<string, string>()
    for (const group of lib.shelf?.groups ?? []) {
      for (const book of [...group.books, ...group.adventures]) names.set(book.source, book.name)
    }
    return [
      { value: 'all', label: '全部来源' },
      ...[...installed].sort().map((value) => ({ value, label: names.has(value) ? `${names.get(value)}（${value}）` : value })),
    ]
  })
  const shown = computed(() => {
    const n = q.value.trim().toLowerCase()
    const filtered = (rows.value ?? []).filter(({ name, row }) => {
      if (source.value !== 'all' && row.source !== source.value) return false
      if (allow?.value && !allow.value.has(pickKey(row))) return false
      if (!n) return true
      const english = (row.item as { ENG_name?: unknown } | null)?.ENG_name
      return name.toLowerCase().includes(n) || (typeof english === 'string' && english.toLowerCase().includes(n))
    })
    return arrange?.value ? arrange.value(filtered) : filtered
  })
  const current = computed(() => shown.value.find((r) => pickKey(r.row) === picked.value) ?? null)
  // 搜索后当前这条不在结果里：自动换成结果里的第一条
  watch(shown, (list) => { if (!list.some((r) => pickKey(r.row) === picked.value)) picked.value = list[0] ? pickKey(list[0].row) : null }, { immediate: true })
  const { range, toTop } = useVirtual(scrollEl, computed(() => shown.value.length))
  // 搜索、来源一变，列表回到顶部（新条件筛掉选中项时，下面 watch(shown) 自动换第一条）
  watch([q, source], toTop)
  if (arrange) watch(shown, toTop)
  const visible = computed(() => shown.value.slice(range.value.start, range.value.end))
  const ref_ = computed<EntryRef | null>(() => current.value?.row.ref ?? null)
  return { rows, error, q, source, sources, picked, load, shown, current, range, visible, ref_, lib }
}

/**
 * 统一两栏页的窄屏走法（总账 G6）：宽屏点一条 = 右边换成它的资料；窄屏点一条先进资料页（同一页里换，
 * 搜索词 / 筛选 / 选中 / 滚动位置都留着），资料页上才确认；「回到列表」回原位。从库里加人、人物页加东西共用这一份。
 */
export function useNarrowPick(wide: Ref<boolean>, picked: Ref<string | null>, scrollEl: Ref<HTMLElement | null>) {
  const viewing = ref(false)
  let savedTop = 0
  function tap(key: string): void {
    picked.value = key
    if (wide.value) return
    savedTop = scrollEl.value?.scrollTop ?? 0
    viewing.value = true
  }
  async function backToList(): Promise<void> {
    viewing.value = false
    await nextTick()
    if (scrollEl.value) scrollEl.value.scrollTop = savedTop
  }
  return { viewing, tap, backToList }
}
