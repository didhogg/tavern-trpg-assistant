// 地图管理中心的界面态（只在这次打开插件时有效）：现在看哪个视角、要展开哪一张图。
//   从左栏 [⋯]「版本与存到书架…」、[有新版] 等地方打开地图管理时，先把这里设好，页面照着展开。
import { ref } from 'vue'

export const manageView = ref<'campaign' | 'shelf'>('campaign')
/** 要展开的那一行：本战役视角 = 场景编号；书架视角 = 图编号。 */
export const manageExpand = ref<string | null>(null)
/** 展开后直接打开「移至其他集」表单（左栏 [⋯]「移至其他地图集…」）。 */
export const manageMove = ref(false)
/** 打开后直接对一个地图集做事（左栏集行 [⋯]「编辑名称与简介…」「从本战役移出地图集…」）：展开它的改名表单 / 移出确认区。 */
export const manageAtlasAct = ref<{ id: string; act: 'edit' | 'delete' } | null>(null)
/** 这次打开插件里已经自动弹过「批量存入书架预览」的战役（每个战役最多自动弹一次）。 */
