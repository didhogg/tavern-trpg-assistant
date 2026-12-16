// 镜片（左栏「要素」头部的下拉、左下 [☰ 显示] 小窗的「快捷方案」共用一份；UNIT 3 / P8-3 A2）。
// 镜片 = 一组图层 / 分类 / 物件层开关的快照：内置的在登记表 MAP_LENSES，自己存的按图记在本机界面态。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { MAP_LENSES, MAP_OBJECT_ROWS, objectKey } from './object-rows'

export function useLenses() {
  const map = useMapStore()
  /** 这张图上有的物件层行（隐藏键）。 */
  const objects = computed(() => MAP_OBJECT_ROWS.filter((r) => r.label() !== null).map((r) => objectKey(r.id)))
  const saved = computed(() => (map.current ? map.ui?.lenses[map.current._id] ?? [] : []))
  /** 现在用的镜片名（内置名 / my:自己的名）；改过开关 = null（「自定」），什么都没藏 = 跑团默认。 */
  const current = computed<string | null>(() => { const n = map.current ? map.ui?.lens[map.current._id] : undefined; return n ?? (map.hiddenKeys.size ? null : '跑团默认') })
  function apply(name: string): void {
    const mine = name.startsWith('my:') ? saved.value.find((l) => l.name === name.slice(3)) : null
    const builtin = MAP_LENSES.find((l) => l.name === name)
    if (mine) map.setHidden(mine.hidden, name)
    else if (builtin) map.setHidden(builtin.hidden(map.sceneLayers, objects.value), name)
  }
  return { builtin: MAP_LENSES, objects, saved, current, apply }
}
