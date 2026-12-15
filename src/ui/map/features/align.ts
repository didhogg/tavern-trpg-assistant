// 对齐页的入口与草稿（P8-F3 前端②，设计 P04）：在图上点选时弹窗要收起，点完再打开，草稿按图层留在内存里（不进存档）。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import MapAlignPage from './MapAlignPage.vue'

export interface AlignDraft {
  mode: 'pixel' | 'ranges' | 'points'
  data: { minX: number; minY: number; maxX: number; maxY: number }
  px: { x: number; y: number; width: number; height: number }
  yDown: boolean
  crs: string
  points: Array<{ px: { x: number; y: number } | null; data: { x: number; y: number } }>
}
const drafts = new Map<string, AlignDraft>()
export function alignDraft(layerId: string, init: () => AlignDraft): AlignDraft {
  let d = drafts.get(layerId)
  if (!d) { d = init(); drafts.set(layerId, d) }
  return d
}
export function openAlign(layerId: string, push = false): void {
  const l = useMapStore().allLayers.find((x) => x.id === layerId)
  const page = { key: `map-align:${layerId}`, title: `对齐数据与底图位置${l ? ` · ${l.name}` : ''}`, component: markRaw(MapAlignPage), props: { layerId }, variant: 'dialog' as const, width: 640, height: 760 }
  if (push) useModalStore().push(page); else useModalStore().open(page)
}
