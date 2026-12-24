// 哪几行开着（五棵树共用）：没碰过的照各自第一次打开的样子；搜索时另记一份，清空就回到搜之前。
import { computed, ref, watch, type Ref } from 'vue'

/** own = 用户自己开过、收过的；base = 没碰过的行：first 照第一次打开的样子，全部展开、收起以后是 all、none。 */
export interface Folds { own: ReadonlyMap<string, boolean>; base: 'first' | 'all' | 'none' }
export const freshFolds = (): Folds => ({ own: new Map(), base: 'first' })
export function useFolds(state: Ref<Folds>, o: { query: Ref<string>; /** 第一次打开时开不开。 */ first: (key: string) => boolean; /** 能展开的全部。 */ all: () => readonly string[]; /** 全部收起时，选中那一行的上级留着。 */ stay: () => readonly string[] }) {
  const searching = computed(() => !!o.query.value.trim()), found = ref(new Map<string, boolean>())
  watch(o.query, () => { found.value = new Map() })
  /** fallback = 搜索时没碰过的开不开。 */
  const isOpen = (key: string, fallback = true): boolean => (searching.value ? found.value.get(key) ?? fallback : state.value.own.get(key) ?? (state.value.base === 'first' ? o.first(key) : state.value.base === 'all'))
  function openAll(keys: readonly string[], on = true): void { if (searching.value) found.value = new Map([...found.value, ...keys.map((k) => [k, on] as const)]); else state.value = { ...state.value, own: new Map([...state.value.own, ...keys.map((k) => [k, on] as const)]) } }
  const allOpen = computed(() => o.all().every((k) => isOpen(k)))
  function toggleAll(): void { const on = !allOpen.value; if (searching.value) openAll(o.all(), on); else state.value = { base: on ? 'all' : 'none', own: new Map(on ? [] : o.stay().map((k) => [k, true])) } }
  return { searching, isOpen, setOpen: (key: string, on: boolean): void => openAll([key], on), openAll, allOpen, toggleAll }
}
