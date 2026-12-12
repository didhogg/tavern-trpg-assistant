// 顶栏搜索的来源登记表（P8-1 修订 §8-2，驾驶员 12-12）：顶栏搜索只搜「当前这张图里」的东西，每类东西登记一个来源。
// P8-1 地图上还没有任何要素，所以表是空的、顶栏搜索不显示（控件跟数据走）；P8-2 起登记地点 / 分类 / 区域，P8-5 登记笔记。
// 地图名的搜索不在这里：在左栏「地图」标签顶部（每个左栏标签都在自己顶部搜自己的内容）。
import type { LevelData, SceneData } from './data'

/** 一条可搜的东西：id 全表唯一（来源自己加前缀）；select = 选中后右栏打开哪个详情；at = 画布居中到哪（场景像素）；run = 别的动作（例：分类 → 左栏筛出这一类）。 */
export interface MapSearchItem { id: string; label: string; badge: string; select?: { kind: string; id: string }; at?: { x: number; y: number }; run?: () => void }
export interface MapSearchSource { id: string; label: string; items: (scene: SceneData, level: LevelData | null) => MapSearchItem[] }

/** 登记表：各 UNIT 在自己的登记模块里 push（页面打开前都已登记好）。 */
export const MAP_SEARCH_SOURCES: MapSearchSource[] = []

/** 当前图可搜的全部东西（各来源按登记顺序）。 */
export function searchItemsOf(scene: SceneData | null, level: LevelData | null, sources: readonly MapSearchSource[] = MAP_SEARCH_SOURCES): MapSearchItem[] {
  return scene ? sources.flatMap((s) => s.items(scene, level)) : []
}
