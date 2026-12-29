// 棋子名字和血条（设计稿 P8-6A §5.5）：平时不写，指着或选中的才写；两个总开关默认关。
//   本机观看偏好，存法照 label-mode.ts：不写存档、不进撤销。导入的棋子也听这两个开关，不照原件的 displayName / displayBars。
import { shallowRef } from 'vue'
import { reactive } from 'vue'

const KEYS = { name: 'trpg-assistant.map.tokenNames', hp: 'trpg-assistant.map.tokenBars' } as const
export type TokenLabelKind = keyof typeof KEYS
const read = (k: TokenLabelKind): boolean => { try { return localStorage.getItem(KEYS[k]) === '1' } catch { return false } }
export const tokenLabels = reactive<Record<TokenLabelKind, boolean>>({ name: read('name'), hp: read('hp') })
export function setTokenLabel(kind: TokenLabelKind, on: boolean): void {
  tokenLabels[kind] = on
  try { if (on) localStorage.setItem(KEYS[kind], '1'); else localStorage.removeItem(KEYS[kind]) } catch { /* 存不了本机偏好：这次照样生效，下次回默认 */ }
}
export function resetTokenLabels(): void { setTokenLabel('name', false); setTokenLabel('hp', false) }

/** 这一帧要给哪些棋子挂装饰：focused = 选中或指着的（带框，名字血条都写）；别的只在开关开着、且在屏幕里时写开着的那样。 */
export function tokenMarks<T extends { key: string; inView: boolean }>(list: readonly T[], focused: ReadonlySet<string>): Array<T & { focused: boolean; name: boolean; bar: boolean }> {
  return list.flatMap((i) => {
    const on = focused.has(i.key)
    if (!on && !(i.inView && (tokenLabels.name || tokenLabels.hp))) return []
    return [{ ...i, focused: on, name: on || tokenLabels.name, bar: on || tokenLabels.hp }]
  })
}

/** 正在拖着转的那一枚：图层照它临时画（只改预览，不写存档）。rotation = 图画多少度。 */
export const turning = shallowRef<{ key: string; rotation: number } | null>(null)

/** 要提到最上面画的棋子（多选的、选中的、正在拖的；越靠后越上）。只管画的次序。 */
export const onTop = shallowRef<readonly string[]>([])
export function raise(keys: readonly string[]): void { if (keys.join() !== onTop.value.join()) onTop.value = keys }
/** 刚从右栏头像找过来的那一枚：闪一圈亮边，约一秒。 */
export const flashed = shallowRef<string | null>(null)
let off: ReturnType<typeof setTimeout> | undefined
export function flash(key: string): void { clearTimeout(off); flashed.value = key; off = setTimeout(() => { flashed.value = null }, 1100) }
