// 底图里本来就画着的图形 → 右栏的一份说明。改不了、没有自己的编号可以挂东西，写第一篇笔记就在那里插一个图钉。
import { computed, type ComputedRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { DetailRow, ObjectModel } from './object-model'

export function useSvgModel(id: string): ComputedRef<ObjectModel | null> {
  const map = useMapStore(), e = computed(() => map.svgIndex?.entities.find((x) => x.id === id) ?? null)
  return computed(() => {
    const x = e.value
    if (!x) return null
    const at = { x: x.box.x + x.box.w / 2, y: x.box.y + x.box.h / 2 }, row = (key: string, label: string, value: string, raw = false): DetailRow => ({ key, label, value, locked: '这是底图里画着的，不能改', ...(raw ? { raw: true as const } : {}) })
    return {
      key: id, holder: null, at, icon: 'drawn', name: x.label, type: '底图里的图形', into: [], center: () => map.focusOn(at), move: () => map.placeParty(at), menu: () => [], act: () => undefined,
      groups: () => [{ id: 'map', label: '图上', rows: [
        ...(x.text ? [row('text', '文字', x.text)] : []), ...(x.group.length ? [row('group', '分组', x.group.join(' › '))] : []), row('id', '编号', x.id), row('box', '外框', `${Math.round(x.box.w)} × ${Math.round(x.box.h)} 像素`),
        ...Object.entries(x.attrs).map(([k, v]) => row(`a:${k}`, k, v, true)),
      ] }],
    } satisfies ObjectModel
  })
}
