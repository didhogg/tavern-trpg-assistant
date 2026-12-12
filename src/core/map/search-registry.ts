// 顶栏搜索的来源登记表（P8-1 修订 §8-2，驾驶员 12-12）：顶栏搜索只搜「当前这张图里」的东西，每类东西登记一个来源。
// P8-1 地图上还没有任何要素，所以表是空的、顶栏搜索不显示（控件跟数据走）；P8-2 起登记地点 / 分类 / 区域，P8-5 登记笔记。
// 地图名的搜索不在这里：在左栏「地图」标签顶部（每个左栏标签都在自己顶部搜自己的内容）。
import type { LevelData, SceneData } from './data'

export interface MapSearchItem { id: string; label: string; badge: string }
export interface MapSearchSource { id: string; label: string; items: (scene: SceneData, level: LevelData | null) => MapSearchItem[] }

export const MAP_SEARCH_SOURCES: readonly MapSearchSource[] = []

/** 当前图可搜的全部东西（各来源按登记顺序）。 */
export function searchItemsOf(scene: SceneData | null, level: LevelData | null, sources: readonly MapSearchSource[] = MAP_SEARCH_SOURCES): MapSearchItem[] {
  return scene ? sources.flatMap((s) => s.items(scene, level)) : []
}
