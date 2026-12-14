// 同构树的拖动中状态（拖的是哪一项）：浏览器拖动时读不到拖的内容，悬停时靠这里判断能放到哪里。整页只有一个拖动。
import { shallowRef } from 'vue'

export const dragging = shallowRef<string | null>(null)
