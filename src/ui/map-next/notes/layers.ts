// 笔记窗口里一层一层开着的东西（单子、小窗、找字条）：按 Esc 只退最上面那一层（稿 §5.4.2）。焦点多半还在正文里，所以由窗口来问，不靠焦点在哪。
const open: Array<() => void> = []
export function pushLayer(close: () => void): () => void {
  open.push(close)
  return () => { const i = open.lastIndexOf(close); if (i >= 0) open.splice(i, 1) }
}
/** 单子里只亮一行：键盘停在哪行就亮哪行，鼠标真的动了才换成鼠标底下那行（单子刚弹出来时鼠标正好压着的不算）。 */
export const moved = (e: MouseEvent): boolean => !!(e.movementX || e.movementY)
/** 退一层；没有开着的 = false。 */
export function closeTop(): boolean { const f = open.at(-1); f?.(); return !!f }
export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
/** 快捷键写给人看：苹果电脑上写它自己的符号。 */
export const keyText = (s: string): string => (isMac ? s.replace(/Ctrl\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥') : s)
