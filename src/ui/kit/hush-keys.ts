// 弹窗、菜单、小窗里收下的键，松开时也不漏给酒馆：按 Esc 关掉弹窗，焦点马上就到了外面，松开的那一下会落在酒馆的页面上（它拿 Esc 停止生成）。
//   画弹层的那个元素上写 data-hush，按下时调 hush，松开时自己 .stop。里面的控件照常收得到松开（编辑器要用）。
const held = new Set<string>()
const keyOf = (e: KeyboardEvent): string => e.code || e.key
function up(e: KeyboardEvent): void {
  if (!held.delete(keyOf(e))) return
  if (!e.composedPath().some((x) => x instanceof HTMLElement && x.dataset.hush !== undefined)) e.stopImmediatePropagation()
}
let on = false
export function hush(e: KeyboardEvent): void {
  held.add(keyOf(e))
  if (on) return
  on = true
  window.addEventListener('keyup', up, true); window.addEventListener('blur', () => held.clear())
}
