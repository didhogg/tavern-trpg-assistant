// 【选择】里墙的手势（墙门并进画图 §3.8、§4.2、§4.3）：命中、双击选串、拖圆点、⊕ 断开或拉出拐点。
//   一个位置只管一件事：墙身 = 选中；圆点 = 拖；⊕ = 断开或拉拐点。计算在 core，写入只经 map-movement。
import { useMapStore } from '../../../stores/map'
import { useMapMovementStore } from '../../../stores/map-movement'
import { chainOf, cutPoint, nearestWall, snapToEnd, type Pt, type Wall } from '../../../core/map/wall-edits'
import { asSeen, wallProps, wallKind } from '../../../core/map/wall-props'
import { snapToGrid } from '../../../core/map/grid'
import { useMapTools } from '../tools'
import { useWallSelect } from '../wall-select'
import { doorAt } from './door-layer'
import type { Stage } from './stage'

/** ⊕ 离墙身多远（屏幕像素）：和圆点、墙身的点按范围不重叠。 */
export const PLUS_AWAY = 28
/** ⊕ 画在墙的哪一侧：朝屏幕上方。 */
export function plusAt(wall: Wall, cut: Pt, k: number): Pt {
  const dx = wall.c[2]! - wall.c[0]!, dy = wall.c[3]! - wall.c[1]!, len = Math.hypot(dx, dy) || 1
  let nx = -dy / len, ny = dx / len
  if (ny > 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny }
  return { x: cut.x + (nx * PLUS_AWAY) / k, y: cut.y + (ny * PLUS_AWAY) / k }
}
const gap = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y)

type Hold = (e: PointerEvent, take: boolean, gate: number, g: { move(q: Pt, ev: PointerEvent): void; end(q: Pt, ev: PointerEvent | null, commit: boolean): void }) => void

export function wallGestures(stage: Stage, hold: Hold, scale: () => number, inScene: (p: Pt) => Pt, quiet: () => void) {
  const map = useMapStore(), movement = useMapMovementStore(), tools = useMapTools(), pick = useWallSelect()
  /** 现在点得到的墙：画图里全部画着时是本层全部，不然只是左栏勾着的。 */
  const reachable = (): Wall[] => {
    if (tools.showWalls) return movement.walls()
    const shown = new Set(map.sceneObjects.paint.filter((i) => i.collection === 'walls').map((i) => i.id))
    return movement.walls().filter((w) => shown.has(w._id))
  }
  /** 这一点上的墙：门标优先；alt = 在叠着的几段里换下一个。 */
  function wallAt(p: Pt, touch: boolean, alt = false): string | null {
    const walls = reachable(), k = scale()
    if (!walls.length) return null
    const gate = doorAt(map.sceneObjects.paint, p.x, p.y, k, touch)
    if (alt) {
      const under = walls.filter((w) => nearestWall([w], p, 12 / k)), at = under.findIndex((w) => w._id === pick.one?._id)
      if (under.length) return under[(at + 1) % under.length]!._id
    }
    return (gate && walls.some((w) => w._id === gate.id) ? gate.id : nearestWall(walls, p, (touch ? 20 : 12) / k)?.wall._id) ?? null
  }
  const ends = (w: Wall): [Pt, Pt] => [{ x: w.c[0]!, y: w.c[1]! }, { x: w.c[2]!, y: w.c[3]! }]
  const long = (w: Wall): boolean => gap(...ends(w)) * scale() >= 60
  const gridOf = (alt: boolean) => (tools.snapFor(alt) && map.gridOn && map.gridOn.type !== 0 ? map.gridOn : null)

  /** ⊕ 跟着指针沿墙走。 */
  function hover(p: Pt, alt: boolean): void {
    const w = pick.one
    if (!w || map.readOnly || !long(w)) { pick.cut = null; return }
    const k = scale(), cur = pick.cut
    // 指针往 ⊕ 上凑的时候别跟着跑
    if (cur && gap(p, plusAt(w, cur, k)) * k <= 16) return
    pick.cut = nearestWall([w], p, (PLUS_AWAY + 14) / k) ? cutPoint(w, p, gridOf(alt)) : null
  }

  function onDown(e: PointerEvent): boolean {
    const w = pick.one
    if (!w || map.readOnly) return false
    const p = stage.fromScreen(stage.rel(e)), k = scale(), touch = e.pointerType === 'touch', reach = (touch ? 20 : 9) / k
    const [a, b] = ends(w)
    if (pick.cut && gap(p, plusAt(w, pick.cut, k)) <= Math.max(reach, 12 / k)) { dragPlus(e, w, pick.cut); return true }
    // 短墙短门两个圆点挨得近：抓离指针近的那个
    const near = gap(p, a) <= gap(p, b) ? a : b, end = gap(p, near) <= reach ? near : null
    if (end) { dragDot(e, w, end, end === a ? b : a); return true }
    // 触屏没有悬停：点一下已选中的墙，⊕ 浮在那一点旁边
    if (touch && long(w) && nearestWall([w], p, 20 / k)) pick.cut = cutPoint(w, p, gridOf(false))
    return false
  }
  const snapped = (q: Pt, ev: PointerEvent, from: Pt): Pt => {
    if (ev.altKey) return q
    const end = snapToEnd(movement.walls().filter((w) => gap(ends(w)[0], from) > 1 && gap(ends(w)[1], from) > 1), q, scale()), g = gridOf(false)
    return end ?? (g ? snapToGrid(g, q, 'vertex') : q)
  }
  function dragPlus(e: PointerEvent, wall: Wall, cut: Pt): void {
    const [a, b] = ends(wall)
    let to: Pt | null = null
    hold(e, true, 4, {
      move(q, ev) { to = snapped(inScene(q), ev, cut); pick.preview = [{ from: a, to, why: '' }, { from: to, to: b, why: '' }] },
      end(_q, _ev, commit) {
        pick.preview = []
        quiet()
        if (!commit) return
        pick.cut = null
        void movement.split(wall._id, cut, to ?? undefined)
      },
    })
  }
  function dragDot(e: PointerEvent, wall: Wall, end: Pt, fixed: Pt): void {
    const look = asSeen(wall, map.local?.sight === 'limited'), opening = !!wallProps(look).door || wallKind(look) === 'window', at = map.current ? { scene: map.current._id, level: map.level?._id ?? null } : null
    let to: Pt | null = null, resize: Pt | null = null
    const place = (alt: boolean) => ({ at: at!, tolerance: 12 / scale(), grid: tools.snapFor(alt) })
    hold(e, true, 4, {
      move(q, ev) {
        const raw = inScene(q), made = opening && at ? movement.previewResize(wall._id, fixed, raw, place(ev.altKey)) : null
        if (made) { // 门窗的圆点先沿着接着的墙滑
          resize = raw; to = null
          pick.preview = ['error' in made ? { ...made.ghost, why: '放不了' } : { ...made.door, why: '' }]
          return
        }
        resize = null
        to = snapped(raw, ev, end)
        pick.preview = movement.walls().flatMap((w) => { const [x, y] = ends(w); return gap(x, end) < 2 ? [{ from: to!, to: y, why: '' }] : gap(y, end) < 2 ? [{ from: x, to: to!, why: '' }] : [] })
      },
      end(_q, ev, commit) {
        pick.preview = []
        if (!to && !resize) { if (commit) pick.dot = end; return } // 点一下圆点 = 选中它，Delete 并回
        quiet()
        if (!commit) return
        pick.dot = null
        if (resize && at) void movement.resizeDoor(wall._id, fixed, resize, place(!!ev?.altKey)).then((r) => { if (r && 'error' in r && r.error !== 'failed') tools.wallNote(r.error) })
        else if (to) void movement.moveCorner(end, to)
      },
    })
  }
  /** 双击：选中连着的一串同一种墙。 */
  function chain(p: Pt, touch: boolean): boolean {
    const id = wallAt(p, touch)
    if (!id) return false
    // 限知下没公开的暗门当普通墙，选串也不能看出它是门
    pick.selectMany(chainOf(movement.walls().map((w) => asSeen(w, map.local?.sight === 'limited') as Wall), id))
    return true
  }
  return { reachable, wallAt, hover, onDown, chain }
}
