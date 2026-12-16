// 同构树的拖动中状态（拖的是哪一项、落点指示在哪一行哪一段）：浏览器拖动时读不到拖的内容，悬停时靠这里判断能放到哪里。整页只有一个拖动。
//   0 卡死（设计 v6 §5.3 C2）：松手、拖动被取消（含 Esc、窗外松手）、窗口失焦、树卸载（切页、关窗）都调 clearDrag，指示线和半透明一律清掉。
import { shallowRef } from 'vue'

export const dragging = shallowRef<string | null>(null)
/** 现在指示的落点：哪一行、上方 / 里面 / 下方。 */
export const dropAt = shallowRef<{ id: string; zone: 'before' | 'inside' | 'after' } | null>(null)

let armed = false
export function clearDrag(): void {
  dragging.value = null
  dropAt.value = null
  if (armed) { window.removeEventListener('blur', clearDrag); window.removeEventListener('dragend', clearDrag, true); window.removeEventListener('drop', clearSoon, true); armed = false }
}
// 放下时先让行自己的 drop 处理读到落点，再清
const clearSoon = (): void => { setTimeout(clearDrag, 0) }
/** 开始拖：记住拖的是谁，并挂上全局兜底（任何结束方式都会清）。 */
export function startDrag(id: string): void {
  dragging.value = id
  dropAt.value = null
  if (!armed) { window.addEventListener('blur', clearDrag); window.addEventListener('dragend', clearDrag, true); window.addEventListener('drop', clearSoon, true); armed = true }
}
