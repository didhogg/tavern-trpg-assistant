// 【选择】里选中的墙（墙门并进画图 §3.8、§3.9、§4.2、§4.3）。选中只有一份：单选是 map.selected，多选是 map.multi；
//   这里只记本机界面态（点着的圆点、⊕ 在哪、拖着的预览），写入只经 map-movement。
import { defineStore } from 'pinia'
import { computed, shallowRef, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useMapMovementStore } from '../../stores/map-movement'
import type { Pt, Wall } from '../../core/map/wall-edits'

export const useWallSelect = defineStore('wall-select', () => {
  const map = useMapStore(), movement = useMapMovementStore()
  /** 选中的那几段（混着别的东西时为空：只给收窄和删除）。 */
  const ids = computed((): string[] => {
    if (map.multi.length >= 2) return map.multi.every((x) => x.kind === 'wall') ? map.multi.map((x) => x.id) : []
    const key = map.pickedThing
    return key?.startsWith('walls:') ? [key.slice(6)] : []
  })
  const walls = computed((): Wall[] => { if (!ids.value.length) return []; const want = new Set(ids.value); return movement.walls().filter((w) => want.has(w._id)) })
  const one = computed((): Wall | null => (ids.value.length === 1 ? walls.value[0] ?? null : null))
  /** 点着的圆点（Delete = 两边并成一段）。 */
  const dot = shallowRef<Pt | null>(null)
  /** ⊕ 的切口。 */
  const cut = shallowRef<Pt | null>(null)
  /** 拖着的预览：这几段会变成这样。 */
  const preview = shallowRef<Array<{ from: Pt; to: Pt; why: string }>>([])
  const reset = (): void => { dot.value = null; cut.value = null; preview.value = [] }
  watch(() => ids.value.join(), reset)

  /** 选中这一段（null = 取消）。 */
  function select(id: string | null): void {
    map.clearMulti()
    if (id) map.openSceneObject('walls', id); else map.clearSelection()
  }
  /** 选中一串 / 一批。 */
  function selectMany(list: readonly string[]): void {
    if (list.length < 2) return select(list[0] ?? null)
    map.clearSelection()
    map.setMulti(list.map((id) => ({ kind: 'wall' as const, id })))
  }
  /** Delete：点着圆点 = 并回；不然删选中的。 */
  async function remove(): Promise<boolean> {
    if (map.readOnly || !ids.value.length) return false
    if (dot.value) { const at = dot.value; dot.value = null; return movement.merge(at) }
    const list = [...ids.value]
    if (!await movement.removeWalls(list)) return false
    select(null)
    return true
  }
  const copy = (): Promise<boolean> => (ids.value.length && !map.readOnly ? movement.copyWalls(ids.value) : Promise.resolve(false))
  return { ids, walls, one, dot, cut, preview, reset, select, selectMany, remove, copy }
})
