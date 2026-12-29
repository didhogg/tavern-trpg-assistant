// 选中棋子（或战术移动里选中收拢的队伍）后，WASD / 方向键按格走（P8-6B §3.3 第 4 条）。
// 优先级：输入框和弹窗、开着的工具都在这之前；没选中时这些键照旧（W 开墙门、方向键挪画面）。
import { cellAt, cellSizeOf, isHex, type GridSpec, type Pt } from '../../../core/map/grid'
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { armed, stageNow } from './placing'
import { pathPick, rulers } from './ruler'

type Target = { kind: 'tokens'; ids: string[] } | { kind: 'party'; who: string }

/** 现在这几个键归谁；null = 归画面和工具。 */
export function walkTarget(): Target | null {
  const map = useMapStore(), tokens = useMapTokensStore()
  if (map.readOnly || !map.current || map.local?.ui.tool || armed.value || pathPick.value) return null
  const unlocked = (ids: string[]): string[] => ids.filter((id) => tokens.spot(map.current!._id, id)?.token.locked !== true)
  if (tokens.multi.length >= 2) { const ids = unlocked([...tokens.multi]); return ids.length ? { kind: 'tokens', ids } : null }
  if (tokens.selected) { const ids = unlocked([tokens.selected.id]); return ids.length ? { kind: 'tokens', ids } : null }
  return map.selected?.kind === 'party' && useMapMovementStore().style === 'tactical' ? { kind: 'party', who: map.focused!.who } : null
}

const DIRS: Record<string, [number, number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
}
/** 走一格落到哪。六角格没有正上正下（或正左正右）的邻格：左右交替着走斜邻格，走两步就是直的。 */
export function stepFrom(g: GridSpec | null, from: Pt, [dx, dy]: [number, number]): Pt {
  const size = g ? cellSizeOf(g) : 50
  if (!g || !isHex(g)) return { x: from.x + dx * size, y: from.y + dy * size }
  const pointy = g.type === 2 || g.type === 3, c = cellAt(g, from), along = size * Math.sqrt(3) / 2
  if (pointy && dy) return { x: from.x + (c.i % 2 ? -1 : 1) * size / 2, y: from.y + dy * along }
  if (!pointy && dx) return { x: from.x + dx * along, y: from.y + (c.j % 2 ? -1 : 1) * size / 2 }
  return { x: from.x + dx * size, y: from.y + dy * size }
}

/** 快走到边上时画面跟过去。 */
function keepInView(at: Pt): void {
  const stage = stageNow.value
  if (!stage) return
  const p = stage.toScreen(at), { w, h } = stage.size()
  if (p.x < w * 0.15 || p.x > w * 0.85 || p.y < h * 0.15 || p.y > h * 0.85) useMapStore().focusOn(at)
}

let hint: ReturnType<typeof setTimeout> | undefined
/** E / Q 原地升降：棋子旁短暂写一下现在多高，免得误触没发现。 */
async function riseKey(ids: string[], feet: number): Promise<void> {
  const map = useMapStore(), movement = useMapMovementStore(), tokens = useMapTokensStore()
  if (!(await movement.rise(ids, feet))) return
  const token = tokens.spot(map.current!._id, ids[0]!)?.token
  if (!token) return
  const at = tokens.centreOf(map.current!._id, token), above = movement.aboveOf(token), unit = map.gridOn?.units === 'ft' || !map.gridOn ? '尺' : map.gridOn.units
  const label = above ? `${above > 0 ? '升到' : '降到'} ${Math.abs(above)} ${unit}` : '回到地面'
  rulers.value = [{ path: [at], want: at, band: null, blocked: false, label }]
  clearTimeout(hint)
  hint = setTimeout(() => { rulers.value = [] }, 1400)
}

let chain: Promise<unknown> = Promise.resolve(), waiting = 0
/** 返回 true = 这个键归走格。 */
export function walkKey(e: KeyboardEvent): boolean {
  if ((e.code === 'KeyE' || e.code === 'KeyQ') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const target = walkTarget()
    if (target?.kind !== 'tokens') return false
    const feet = (e.shiftKey ? 1 : useMapMovementStore().heightStep) * (e.code === 'KeyE' ? 1 : -1)
    chain = chain.then(() => riseKey(target.ids, feet))
    return true
  }
  const dir = DIRS[e.code]
  if (!dir || e.ctrlKey || e.metaKey || !walkTarget()) return false
  // 按住不放时最多排一步，松手就停
  if (waiting > 1) return true
  waiting++
  const free = e.altKey
  chain = chain.then(async () => {
    const map = useMapStore(), movement = useMapMovementStore(), tokens = useMapTokensStore(), target = walkTarget(), g = map.gridOn
    if (!target) return
    const opts = { tactical: movement.style === 'tactical' && !free, snap: !!g, route: false }
    if (target.kind === 'party') {
      const at = tokens.stateOfTeam(target.who).marker?.point
      if (at) { await movement.moveTeam(target.who, [stepFrom(g, at, dir)], opts); const now = tokens.stateOfTeam(target.who).marker?.point; if (now) keepInView(now) }
      return
    }
    const list = target.ids.flatMap((id) => { const t = tokens.spot(map.current!._id, id)?.token; return t ? [{ id, points: [stepFrom(g, tokens.centreOf(map.current!._id, t), dir)] }] : [] })
    const done = await movement.moveTokens(list, opts)
    if (done?.actors[0]) keepInView(done.actors[0].to.at)
  }).finally(() => { waiting-- })
  return true
}
