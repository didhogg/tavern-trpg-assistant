// 点的「临时聚焦」（驾驶员 12-18 统一的一套高亮语法）：鼠标正指着它、还没点下去锁定。
//   来源三路合成一个状态：list = 左栏要素 / 右栏附近行悬停；cv = 画布上鼠标悬停；snap = 拖队伍图钉吸中 / 放置时悬停吸中。
//   只是界面瞬时状态，不存。画布按 focusKey() 在这个点上画同一种聚焦样式（点本体放大 1.2× + 贴身 2px 暖金细边 + 加深投影）。
import { reactive } from 'vue'
export const hoverRow = reactive<{ key: string | null; cv: string | null; snap: string | null; /** 画布上指着的场景图钉（「notes:编号」）。 */ thing: string | null }>({ key: null, cv: null, snap: null, thing: null })
/** 现在聚焦的要素键：吸附中 > 画布悬停 > 列表悬停。 */
export const focusKey = (): string | null => hoverRow.snap ?? hoverRow.cv ?? hoverRow.key
