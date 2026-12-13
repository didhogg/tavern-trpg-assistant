// 打开右栏「地图编辑」（骨架 §7.3.3-B / §8.1.1：地图树 [⋯] 第一项、地图管理展开区 [地图编辑]）：右栏切成这张图的详情，停在 [设置]。
import { nextTick } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'

export function openMapEdit(sceneId: string): void {
  const map = useMapStore()
  // 还没打开任何图：先打开它，等换图侦听清完选中再选（stores/map.ts 换图清选中）
  if (!map.current) { map.open(sceneId); void nextTick(() => openMapEdit(sceneId)); return }
  map.select('scene', sceneId)
  const u = map.ui
  if (u) u.detailTab.scene = 'settings'
  if (map.local) map.local.right = true
  const modal = useModalStore()
  if (modal.visible) modal.close(true)
}
