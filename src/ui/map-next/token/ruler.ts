// 拖棋子时画在图上的尺子、拐点键、手机上点着走的状态（P8-6B §3.3）。只管画面，不写数据。
import { shallowRef } from 'vue'
import type { Pt } from '../../../core/map/grid'
import { isFeet, type SpeedBand, type MoveOption } from '../../../core/map/movement'
import type { PathCost } from '../../../core/map/path-cost'

export interface RulerLine { path: Pt[]; want: Pt; band: SpeedBand | null; blocked: boolean; label: string; previewPath?: Pt[]; previewTail?: Pt[]; doorsToOpen?: number }
export const rulers = shallowRef<readonly RulerLine[]>([])
/** 正在拖棋子或队伍：这时右键是打拐点，不出菜单。 */
export const draggingToken = shallowRef(false)
/** 高度尺开着没有（下栏按钮和画布角标开的是同一个）。 */
export const heightOpen = shallowRef(false)
/** 手机上点底栏 [移动] 以后：点地图选落点，可以加路点。null = 没在选。 */
export const pathPick = shallowRef<{ id: string; points: Array<Pt & { up?: number }>; target: Pt | null; /** 终点比现在高多少。 */ up?: number } | null>(null)

interface Measured { path: Array<Pt & { up?: number }>; want: Pt; band: SpeedBand | null; by: unknown; distance: number | null; units: string; mode: MoveOption | null; cost: PathCost | null; previewPath?: Array<Pt & { up?: number }>; previewTail?: Array<Pt & { up?: number }>; doorsToOpen?: number }
/** 尺子上写什么。first = 体系的默认移动方式（它不写方式名）。 */
export function rulerOf(p: Measured, first: string | undefined): RulerLine {
  const feet = isFeet(p.units), unit = feet ? '尺' : p.units
  const words: string[] = []
  if (p.distance !== null) words.push(p.mode && feet ? `${p.mode.id === first ? '' : `${p.mode.label} `}${p.distance}/${p.mode.feet} ${unit}` : `${p.distance} ${unit}`)
  if (p.band === 'dash') words.push('需疾走')
  if (p.band === 'over') words.push('超步速')
  if (p.cost && p.cost.extra > 0) words.push('含困难地形')
  if (p.cost?.vault) words.push('含翻越')
  const up = (p.previewPath ?? p.path).at(-1)?.up ?? 0
  if (up) words.push(`${up > 0 ? '升' : '降'} ${Math.abs(up)}`)
  if (p.doorsToOpen && p.doorsToOpen > 0) words.push(`要开 ${p.doorsToOpen} 扇门`)
  return { path: p.path, want: p.want, band: p.band, blocked: !!p.by, label: words.join(' · '), ...(p.previewPath ? { previewPath: p.previewPath, previewTail: p.previewTail } : {}), ...(p.doorsToOpen ? { doorsToOpen: p.doorsToOpen } : {}) }
}

/**
 * 拖的过程中的拐点键：空格或右键打一个、退格删一个。返回摘掉监听的函数。
 * 右键在左键按着时不发 pointerdown，只能从 pointermove 的 buttons 里看。
 */
export function dragKeys(point: () => void, back: () => void, rise?: (dir: 1 | -1, fine: boolean) => void): () => void {
  let held = false
  const key = (e: KeyboardEvent): void => {
    if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) point() }
    else if (e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); back() }
    else if (rise && (e.code === 'KeyE' || e.code === 'KeyQ') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopPropagation(); rise(e.code === 'KeyE' ? 1 : -1, e.shiftKey) }
  }
  const button = (e: PointerEvent): void => { const down = (e.buttons & 2) !== 0; if (down && !held) point(); held = down }
  const menu = (e: Event): void => { e.preventDefault(); e.stopPropagation() }
  window.addEventListener('keydown', key, true); window.addEventListener('pointermove', button, true); window.addEventListener('contextmenu', menu, true)
  draggingToken.value = true
  return () => {
    window.removeEventListener('keydown', key, true); window.removeEventListener('pointermove', button, true)
    // 右键松开的那一下菜单事件可能晚到一拍
    setTimeout(() => { window.removeEventListener('contextmenu', menu, true); draggingToken.value = false }, 50)
  }
}
