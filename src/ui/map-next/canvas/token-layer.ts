// 棋子的手势和选中装饰（P8-6A 设计稿 §5.5）：按住拖动、松手吸附；选中的那一枚外缘一个旋转手柄；选中或指着时写名字和血条。
//   画棋子本身在 world-layer；单击选中、叠选卡、长按菜单仍走 party-layer——这里拖的时候只把画布平移关掉，不拦事件。
import { hpShares } from '../../../core/map/token-hp'
import { artLocked, facingOf, facingPoint, snapTurn } from '../../../core/map/facing'
import { effectScope, watch } from 'vue'
import { hitObjects, type ViewItem } from '../../../core/map/scene-view'
import { sceneRectOf } from '../../../core/map/scene-frame'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useMapMovementStore } from '../../../stores/map-movement'
import { useToastStore } from '../../../stores/toast'
import { usePickOnMap } from '../map-pick'
import { hoverRow } from '../party-hover'
import { useMapTools } from '../tools'
import { flashed, onTop, raise, tokenLabels, tokenMarks, turning } from '../token/labels'
import { drawOrder, piles } from '../../../core/map/token-stack'
import { createApp, type App } from 'vue'
import { getActivePinia } from 'pinia'
import PileCard from '../token/PileCard.vue'
import TokenFace from '../token/TokenFace.vue'
import { tapDoor } from './door-layer'
import { armed, stageNow } from '../token/placing'
import { pinned, type Stage } from './stage'
import { dragKeys, heightOpen, pathPick, rulerOf, rulers } from '../token/ruler'
import { badgeText } from '../../../core/map/elevation'
import { useTemplateTool } from '../template-tool'
import { useActionMapPickStore } from '../../../stores/action-map-pick'
import { resumeActionWorkflow } from '../../workflow/action-map-launch'

/** 拖的过程中找绕路，每帧最多这么久（毫秒）。 */
const ROUTE_MS = 8

type Rect = { x: number; y: number; width: number; height: number; rotation: number }
const rectOf = (i: ViewItem): Rect => i.shape as Rect

export function tokenLayer(stage: Stage, root: HTMLElement): { destroy(): void } {
  const movement = useMapMovementStore(), toast = useToastStore()
  const map = useMapStore(), tools = useMapTools(), tokens = useMapTokensStore(), tpl = useTemplateTool(), picks = usePickOnMap(), actPick = useActionMapPickStore(), scope = effectScope()
  let paintOf: unknown = null, tokensOf: ViewItem[] = []
  /** 画着的棋子：数据没变就用上次挑好的。 */
  const shown = (): ViewItem[] => { const all = map.sceneObjects.paint; if (all !== paintOf) { paintOf = all; tokensOf = all.filter((i) => i.collection === 'tokens' && i.shape.type === 'rect') } return tokensOf }
  const busy = (): boolean => !!tools.active || tools.placing || !!map.local?.ui.picking || picks.on.value || actPick.on || !!map.guide?.pick
  const selectedKey = (): string | null => (map.pickedThing?.startsWith('tokens:') ? map.pickedThing : null)

  // ───────── 选中和指着的装饰 ─────────
  const marks = new Map<string, { el: HTMLElement; at: ReturnType<typeof pinned>; box: Rect; turn: HTMLElement | null; facing: number }>()
  /** 拖或转的过程中只预览：这一枚画在哪、转到几度。 */
  let preview: { key: string; x: number; y: number; rotation: number; facing?: number } | null = null
  /** 整批拖的位移。 */
  let shift: { dx: number; dy: number } | null = null
  /** 按住拖着的那一枚。 */
  let dragged: string | null = null
  /** 平移缩放时看这个：画面里有哪几枚、哪几枚小到不写角标。没变就只改大小，不重算叠放、不重写文字。 */
  function viewKey(): string {
    const a = stage.fromScreen({ x: 0, y: 0 }), b = stage.fromScreen({ x: root.clientWidth, y: root.clientHeight }), k = 2 ** stage.zoom()
    let key = ''
    for (const i of shown()) { const r = rectOf(i); if (r.x + r.width >= a.x && r.x <= b.x && r.y + r.height >= a.y && r.y <= b.y) key += `${i.key}${Math.min(r.width, r.height) * k < 32 ? '-' : ''}|` }
    return key
  }
  let seenKey = '', seenZoom = NaN
  /** 箭头中心位置：框外再留看得见的缝（方框按角度算到边的距离，圆框按半径）。 */
  const arrowAt = (w: number, h: number, facing: number, round: boolean, turned: number, gap = 18): { x: number; y: number } => {
    // 框自己转了多少度也算进去：框跟着朝向转时，正前方永远是边的中间
    const a = ((facing - turned + 90) * Math.PI) / 180, ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a))
    const edge = round ? Math.min(w, h) / 2 : Math.min((w / 2) / (ca || 1e-6), (h / 2) / (sa || 1e-6))
    return facingPoint({ x: w / 2, y: h / 2 }, facing, edge + gap)
  }
  const hasTip = (t: Record<string, unknown> | undefined): boolean => {
    if (!t) return false
    const light = t.light as { angle?: unknown; dim?: unknown; bright?: unknown } | undefined
    const lAngle = Number(light?.angle), lLit = Math.max(Number(light?.dim) || 0, Number(light?.bright) || 0) > 0
    if (lLit && lAngle > 0 && lAngle < 360) return true
    const sAngle = Number((t.sight as { angle?: unknown } | undefined)?.angle)
    return sAngle > 0 && sAngle < 360
  }
  function moved(): void {
    if (viewKey() !== seenKey) { sync(); return }
    const zoom = stage.zoom()
    if (zoom === seenZoom) return
    seenZoom = zoom
    const k = 2 ** zoom
    for (const m of marks.values()) {
      const w = m.box.width * k, h = m.box.height * k
      m.el.style.width = `${w}px`; m.el.style.height = `${h}px`
      m.el.style.setProperty('--px', `${Math.min(w, h, 120)}px`)
      if (m.turn) { const at = arrowAt(w, h, m.facing, m.el.dataset.round === '1', m.box.rotation); m.turn.style.left = `${at.x}px`; m.turn.style.top = `${at.y}px` }
      const tip = m.el.querySelector('.mn-tok__tip') as HTMLElement | null
      if (tip) { const at = arrowAt(w, h, m.facing, m.el.dataset.round === '1', m.box.rotation, 3); tip.style.left = `${at.x}px`; tip.style.top = `${at.y}px` }
    }
  }
  const stackItems = (): Array<ViewItem & Rect> => drawOrder(shown(), onTop.value).map((i) => ({ ...i, ...rectOf(i) }))
  function box(i: ViewItem): Rect {
    const r = rectOf(i)
    if (shift && tokens.multi.includes(i.id) && !i.locked) return { ...r, x: r.x + shift.dx, y: r.y + shift.dy }
    return preview?.key === i.key ? { ...r, x: preview.x, y: preview.y, rotation: preview.rotation } : r
  }
  function sync(): void {
    seenKey = viewKey(); seenZoom = stage.zoom()
    raise([...tokens.multi.map((id) => `tokens:${id}`), ...[selectedKey(), dragged].filter((k): k is string => !!k)].filter((k, i, all) => all.lastIndexOf(k) === i))
    // 叠着的那几堆：数字写在最上面那一枚左上角
    const heaps = new Map(piles(stackItems()).map((p) => [p.at(-1)!.key, p.map((i) => i.key)]))
    const focused = new Set(shown().filter((i) => tokens.multi.includes(i.id) || i.key === selectedKey() || i.key === flashed.value || i.key === hoverRow.thing || i.key === preview?.key).map((i) => i.key))
    // 开着总开关时只画屏幕里看得见的
    const a = stage.fromScreen({ x: 0, y: 0 }), b = stage.fromScreen({ x: root.clientWidth, y: root.clientHeight })
    const inView = (r: Rect): boolean => r.x + r.width >= a.x && r.x <= b.x && r.y + r.height >= a.y && r.y <= b.y
    const want = new Map(tokenMarks(shown().map((i) => ({ key: i.key, item: i, inView: inView(rectOf(i)) })), focused).map((m) => [m.key, m]))
    // 离地 / 沉在下面的棋子没开名字血条也要有角标和影子
    for (const i of shown()) {
      const token = !want.has(i.key) && map.current && inView(rectOf(i)) ? tokens.spot(map.current._id, i.id)?.token : null
      if (token && (movement.aboveOf(token) || heaps.has(i.key))) want.set(i.key, { key: i.key, item: i, inView: true, name: false, bar: false, focused: false })
    }
    for (const i of shown()) if ((map.sensed.has(i.key) || (map.inDark.has(i.key) && !want.has(i.key)) || tpl.coveredKeys.has(i.key) || actPick.pickedTokenKeys.includes(i.key)) && inView(rectOf(i))) want.set(i.key, { key: i.key, item: i, inView: true, name: false, bar: false, focused: actPick.pickedTokenKeys.includes(i.key) }) // 只感到的：也要有那圈轮廓；模板盖住与行动挑中的也要亮描边
    for (const i of shown()) {
      if (want.has(i.key) || !inView(rectOf(i)) || !map.current) continue
      const tk = tokens.spot(map.current._id, i.id)?.token
      if (hasTip(tk)) want.set(i.key, { key: i.key, item: i, inView: true, name: false, bar: false, focused: false })
    }
    for (const [key, m] of marks) if (!want.has(key)) { m.at.remove(); marks.delete(key) }
    const k = 2 ** stage.zoom()
    for (const [key, { item: i, name, bar: showBar, focused: framed }] of want) {
      const r = box(i), w = r.width * k, h = r.height * k
      let m = marks.get(key)
      if (!m) {
        const el = document.createElement('div')
        el.className = 'mn-tok'
        el.innerHTML = '<span class="mn-tok__ring"></span><span class="mn-tok__name"></span><span class="mn-tok__hp"><i></i><b></b></span>'
        m = { el, at: pinned(stage, el, { x: r.x, y: r.y }, [0, 0]), box: r, turn: null, facing: 0 }
        // 装饰层不接事件：点和拖都落到下面的画布上
        ;(el.parentElement ?? el).style.pointerEvents = 'none'
        marks.set(key, m)
      }
      m.at.move({ x: r.x, y: r.y })
      m.el.style.width = `${w}px`; m.el.style.height = `${h}px`
      m.el.classList.toggle('is-selected', key === selectedKey() || tokens.multi.includes(i.id))
      m.el.classList.toggle('is-ghost', preview?.key === key)
      m.el.classList.toggle('is-flash', flashed.value === key)
      m.el.classList.toggle('is-dark', map.inDark.has(key)) // 自己人站在黑处：一圈实线
      m.el.classList.toggle('is-felt', map.sensed.has(key)) // 限知下只靠震颤这类感到：只画轮廓
      m.el.classList.toggle('is-covered', tpl.coveredKeys.has(key)) // 范围模板盖住（仅可见棋子）
      m.el.dataset.testid = framed ? 'map-token-mark' : 'map-token-label'
      m.el.dataset.token = i.id
      ;(m.el.querySelector('.mn-tok__ring') as HTMLElement).style.transform = `rotate(${r.rotation}deg)`
      const label = m.el.querySelector('.mn-tok__name') as HTMLElement
      label.textContent = i.name
      label.hidden = !name
      m.el.classList.toggle('is-plain', !framed)
      const found = map.current ? tokens.spot(map.current._id, i.id) : null, hp = found ? tokens.hpOf(found.token) : null
      altitude(m.el, i, r)
      count(m.el, heaps.get(key))
      const holder = m.el.parentElement
      if (holder) holder.style.zIndex = String(onTop.value.indexOf(key) + 1)
      const bar = m.el.querySelector('.mn-tok__hp') as HTMLElement
      bar.hidden = !hp || !showBar
      if (hp) { const w = hpShares(hp); (bar.firstElementChild as HTMLElement).style.width = `${w.value}%`; (bar.lastElementChild as HTMLElement).style.width = `${w.temp}%` }
      // 朝向手柄：框外留看得见的缝，只给选中、能转、且没在拖动的那一枚
      let turn = m.el.querySelector('.mn-tok__turn') as HTMLElement | null
      const round = !!found && tokens.lookOf(found.token).shape === 'round'
      m.el.dataset.round = round ? '1' : '0'
      const can = key === selectedKey() && !i.locked && !map.readOnly && !busy() && dragged !== key
      const facing = preview?.key === key && preview.facing !== undefined ? preview.facing : i.facing ?? 0
      if (can && !turn) {
        turn = document.createElement('button')
        turn.className = 'mn-tok__turn'
        turn.setAttribute('type', 'button'); turn.setAttribute('aria-label', '拖着转朝向'); turn.title = '拖着转朝向，Alt 随意转；也可以按住 Shift 滚轮'
        turn.dataset.testid = 'map-token-turn'
        turn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15 1.5 3.5 8 6.5l6.5-3z"/></svg><span></span>'
        // 指针落在棋子图形里（含转过的框）一律拖棋子，不抢事件
        turn.addEventListener('pointerdown', (e) => { if (tokenAt(e)) return; startTurn(e, key) })
        m.el.append(turn)
      } else if (!can && turn) { turn.remove(); turn = null }
      if (turn) {
        const at = arrowAt(w, h, facing, round, r.rotation)
        turn.style.left = `${at.x}px`; turn.style.top = `${at.y}px`
        ;(turn.firstElementChild as HTMLElement).style.transform = `rotate(${facing}deg)`
        const read = turn.lastElementChild as HTMLElement
        // 角度写在箭头外侧，朝哪边都不盖住棋子
        const out = facingPoint({ x: 0, y: 0 }, facing, 1); read.style.transform = `translate(-50%, -50%) translate(${out.x * 32}px, ${out.y * 24}px)`
        read.textContent = `${Math.round(facing)}°`; read.hidden = preview?.key !== key || preview.facing === undefined
      }
      // 没选中但带锥光或窄视野角：边框上一个小尖，只看不能点
      let tip = m.el.querySelector('.mn-tok__tip') as HTMLElement | null
      const showTip = key !== selectedKey() && dragged !== key && hasTip(found?.token)
      if (showTip && !tip) {
        tip = document.createElement('span')
        tip.className = 'mn-tok__tip'; tip.dataset.testid = 'map-token-tip'; tip.setAttribute('aria-hidden', 'true')
        tip.innerHTML = '<svg viewBox="0 0 10 10"><path d="M5 9 1 2l4 2 4-2z"/></svg>'
        m.el.append(tip)
      } else if (!showTip && tip) { tip.remove(); tip = null }
      if (tip) {
        const at = arrowAt(w, h, facing, round, r.rotation, 3)
        tip.style.left = `${at.x}px`; tip.style.top = `${at.y}px`
        tip.style.transform = `translate(-50%, -50%) rotate(${facing}deg)`
      }
      // 箭头在下方时名字和血条让开
      m.box = r; m.turn = turn; m.facing = facing
      m.el.classList.toggle('is-arrow-below', !!turn && (facing <= 45 || facing >= 315))
    }
  }

  // ───────── 叠着的数字和名单（§12.3） ─────────
  let pile: { el: HTMLElement; app: App; keys: string[] } | null = null
  function closePile(): void { pile?.app.unmount(); pile?.el.remove(); pile = null }
  function count(el: HTMLElement, keys: string[] | undefined): void {
    let badge = el.querySelector('.mn-tok__count') as HTMLButtonElement | null
    if (!keys) { badge?.remove(); return }
    if (!badge) {
      badge = document.createElement('button')
      badge.type = 'button'; badge.className = 'mn-tok__count'; badge.dataset.testid = 'map-token-count'; badge.innerHTML = '<span></span>'
      // 和高度角标一样：按住照样能拖棋子，没挪动才算点数字
      const open = (): void => { setTimeout(() => openPile(badge!.dataset.key!)) }
      badge.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return
        if (!tokenAt(e)) e.stopPropagation()
        window.addEventListener('pointerup', (u) => { if (u.pointerId === e.pointerId && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < 4) open() }, { once: true })
      })
      badge.addEventListener('click', (e) => { e.stopPropagation(); if (!e.detail) open() })
      el.append(badge)
    }
    badge.dataset.key = keys.at(-1)!
    badge.setAttribute('aria-label', `这里叠着 ${keys.length} 枚棋子`)
    badge.firstElementChild!.textContent = String(keys.length)
  }
  function openPile(top: string): void {
    closePile()
    const scene = map.current?._id, items = stackItems(), heap = piles(items).find((p) => p.some((i) => i.key === top))
    if (!scene || !heap) return
    const el = document.createElement('div')
    el.className = 'mn-pile-at'
    const rows = [...heap].reverse().flatMap((i) => {
      const token = tokens.spot(scene, i.id)?.token
      return token ? [{ key: i.key, name: i.name, look: tokens.lookOf(token), height: badgeText(movement.aboveOf(token)), selected: i.key === selectedKey() }] : []
    })
    const app = createApp(PileCard, {
      rows, readOnly: map.readOnly,
      onPick: (key: string) => { closePile(); map.openThing(key) },
      onClose: closePile,
      onSpread: () => { const keep = selectedKey() && heap.some((i) => i.key === selectedKey()) ? selectedKey()! : heap.at(-1)!.key; closePile(); void movement.spread(heap.map((i) => i.id), keep.slice(7)) },
      // 按住名字往外拖 = 直接拖那一枚；没挪动 = 选中
      onPress: (key: string, e: PointerEvent) => {
        const item = shown().find((i) => i.key === key)
        if (!item || e.button > 0 || map.readOnly || busy()) return
        beginDrag(e, item, { x: 0, y: 0 }, () => { closePile(); map.openThing(key) }, () => { el.style.visibility = 'hidden' }, closePile)
      },
    })
    app.use(getActivePinia()!); app.mount(el)
    root.append(el)
    pile = { el, app, keys: heap.map((i) => i.key) }
    // 在最上面那一枚旁边；贴着画布边就挪进来
    const r = rectOf(heap.at(-1)!), at = stage.toScreen({ x: r.x + r.width, y: r.y })
    el.style.left = `${Math.max(4, Math.min(at.x + 8, root.clientWidth - el.offsetWidth - 4))}px`
    el.style.top = `${Math.max(4, Math.min(at.y, root.clientHeight - el.offsetHeight - 4))}px`
  }
  const awayFromPile = (e: Event): void => { if (pile && !e.composedPath().includes(pile.el)) closePile() }
  const escPile = (e: KeyboardEvent): void => { if (e.key === 'Escape' && pile) { e.stopPropagation(); e.preventDefault(); closePile() } }
  window.addEventListener('pointerdown', awayFromPile, true); window.addEventListener('keydown', escPile, true)

  // ───────── 拖动和旋转 ─────────
  let stop: (() => void) | null = null
  /** 按住以后跟着指针走；超过 4 像素才算拖。move 交回 true = 绕路还没找完，下一帧接着找。 */
  function follow(down: PointerEvent, move: (e: PointerEvent) => boolean | void, done: (e: PointerEvent, commit: boolean) => void, keys?: { point(e: PointerEvent): void; back(): void; rise(feet: number): void }, ends?: { tap?: () => void; start?: () => void; over?: () => void }): void {
    stop?.()
    const from = stage.rel(down)
    let on = false
    stage.panning(false)
    const onMove = (e: PointerEvent): void => {
      if (e.pointerId !== down.pointerId) return
      const q = stage.rel(e)
      if (!on && Math.hypot(q.x - from.x, q.y - from.y) < 4) return
      if (!on) ends?.start?.()
      if (!on && keys) off = dragKeys(() => { if (last) { keys.point(last); drive() } }, () => { if (last) { keys.back(); drive() } }, (dir, fine) => { if (last) { keys.rise(dir * (fine ? 1 : movement.heightStep)); drive() } })
      on = true
      last = e
      // 一帧只算一次：找路的时间是按帧给的，一帧里来几次移动也只花一份
      frame ||= requestAnimationFrame(drive)
    }
    let frame = 0
    const drive = (): void => {
      cancelAnimationFrame(frame); frame = 0
      if (last && move(last)) frame = requestAnimationFrame(drive)
      sync()
    }
    let last: PointerEvent | null = null, off: (() => void) | null = null
    const end = (e?: PointerEvent): void => {
      if (e && (e.pointerId !== down.pointerId || (e.type === 'pointerup' && e.button > 0))) return
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); window.removeEventListener('keydown', onKey, true)
      stop = null
      cancelAnimationFrame(frame)
      stage.panning(true)
      off?.(); off = null
      if (keys) rulers.value = []
      dragged = null
      if (on && e) done(e, e.type === 'pointerup')
      else { preview = null; turning.value = null; sync(); if (e?.type === 'pointerup') ends?.tap?.() }
      if (on) ends?.over?.()
    }
    const onKey = (e: KeyboardEvent): void => { if (e.key !== 'Escape') return; e.stopPropagation(); end() }
    stop = () => end()
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end); window.addEventListener('keydown', onKey, true)
  }
  /** 战术移动里按住 Alt = 这一下随便放（不撞墙、不吸附、不算步速）；自由拖动里 Alt 照旧临时反过来吸附。 */
  const dragOpts = (ev: PointerEvent): { tactical: boolean; snap: boolean } => {
    const tactical = movement.style === 'tactical' && !ev.altKey
    return { tactical, snap: movement.style === 'tactical' && ev.altKey ? false : tools.snapFor(ev.altKey) }
  }
  /** 高度：低于地面一圈内阴影（离地的影子画在棋子图下面，见 world-layer）；角标点开高度尺。缩得很小时角标收起。 */
  function altitude(el: HTMLElement, i: ViewItem, r: { width: number; height: number }): void {
    const token = tokens.spot(map.current!._id, i.id)?.token, above = token && preview?.key !== i.key ? movement.aboveOf(token) : 0 // 正在拖的那枚：高度写在尺子上，不再画角标和影子
    const px = Math.min(r.width, r.height) * 2 ** stage.zoom()
    el.classList.toggle('is-sunk', above < 0)
    el.style.setProperty('--px', `${Math.min(px, 120)}px`)
    let badge = el.querySelector('.mn-tok__alt') as HTMLButtonElement | null
    if (!above || px < 32) { badge?.remove(); return }
    if (!badge) {
      badge = document.createElement('button')
      badge.type = 'button'; badge.className = 'mn-tok__alt'; badge.dataset.testid = 'map-token-alt'; badge.innerHTML = '<span></span>'
      // 角标压着棋子（自己的或旁边的）：按住照样能拖，没挪动才算点角标；飞着的棋子不能因为角标拖不动
      // 选中棋子会重画角标，等不到 click，所以看松手的位置；click 只管键盘
      const openRuler = (): void => { if (map.readOnly) return; map.openThing(badge!.dataset.key!); setTimeout(() => { heightOpen.value = true }) }
      badge.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return
        if (!tokenAt(e)) e.stopPropagation()
        window.addEventListener('pointerup', (u) => { if (u.pointerId === e.pointerId && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < 4) openRuler() }, { once: true })
      })
      badge.addEventListener('click', (e) => { e.stopPropagation(); if (!e.detail) openRuler() })
      el.append(badge)
    }
    badge.dataset.key = i.key
    badge.disabled = map.readOnly
    badge.setAttribute('aria-label', `高度 ${above} 尺`)
    badge.firstElementChild!.textContent = badgeText(above)
  }

  const ruler = (p: NonNullable<ReturnType<typeof movement.plan>>) => rulerOf(p, tokens.specs?.movement?.modes[0]?.id)

  // ───────── 手机上点着走（底栏 [移动]） ─────────
  let strip: HTMLElement | null = null
  function syncPick(): void {
    strip?.remove(); strip = null
    const pick = pathPick.value
    if (!pick) { rulers.value = []; return }
    const points = [...pick.points, ...(pick.target ? [{ ...pick.target, up: pick.up ?? 0 }] : [])]
    const p = points.length ? movement.plan(pick.id, points, { tactical: movement.style === 'tactical', snap: tools.snapOn }) : null
    rulers.value = p ? [ruler(p)] : []
    strip = document.createElement('div'); strip.className = 'mn-tok-arm mn-tok-path'; strip.dataset.testid = 'map-token-path'
    const text = document.createElement('span'); text.className = 'mn-tok-arm__text'; text.textContent = pick.target ? '' : '点地图选要走到的地方'
    if (text.textContent) strip.append(text)
    const button = (label: string, id: string, on: boolean, run: () => void, primary = false): void => {
      const b = document.createElement('button')
      b.type = 'button'; b.className = `trpg-btn trpg-btn--small${primary ? ' trpg-btn--primary' : ''}`; b.textContent = label; b.disabled = !on; b.dataset.testid = id
      b.addEventListener('click', run); strip!.append(b)
    }
    const up = pick.up ?? 0, step = movement.heightStep, token = tokens.spot(map.current!._id, pick.id)?.token
    button('▼', 'map-path-down', true, () => { pathPick.value = { ...pick, up: up - step } })
    const high = document.createElement('span'); high.className = 'mn-tok-arm__text'; high.dataset.testid = 'map-path-height'; high.textContent = `${(token ? movement.aboveOf(token) : 0) + up} 尺`; strip.append(high)
    button('▲', 'map-path-up', true, () => { pathPick.value = { ...pick, up: up + step } })
    button('加路点', 'map-path-point', !!pick.target, () => { pathPick.value = { ...pick, points: [...pick.points, { ...pick.target!, up }], target: null } })
    button('退一点', 'map-path-back', points.length > 0, () => { pathPick.value = { ...pick, points: pick.target ? pick.points : pick.points.slice(0, -1), target: null } })
    // 只升降、不挪地方也能确认
    const go = points.length ? points : up && token ? [{ ...tokens.centreOf(map.current!._id, token), up }] : []
    button('确认移动', 'map-path-go', go.length > 0, () => {
      pathPick.value = null
      void movement.moveTokens([{ id: pick.id, points: go }], { tactical: movement.style === 'tactical', snap: tools.snapOn })
    }, true)
    button('取消', 'map-path-cancel', true, () => { pathPick.value = null })
    strip.addEventListener('pointerdown', (e) => e.stopPropagation())
    root.append(strip)
  }
  const offPick = stage.onClick((e) => {
    const pick = pathPick.value
    if (!pick) return false
    pathPick.value = { ...pick, target: stage.pointOf(e) }
    return true
  })

  // ───────── 走不到：想去的地方留个影子，挡路的门亮一圈 ─────────
  const exits: Array<{ el: HTMLElement; pin: ReturnType<typeof pinned>; w: number; h: number; app?: App }> = []
  /** 影子在屏幕上至少这么大：地图缩得很小也看得见、点得到。 */
  const GHOST_MIN = 32
  function fitExits(): void {
    const k = 2 ** stage.zoom()
    for (const x of exits) {
      // 门的亮圈（没有高）：套住门，最小 22、最大 38，地图缩小时不盖住旁边的棋子
      const w = x.h ? Math.max(GHOST_MIN, x.w * k) : Math.max(22, Math.min(38, x.w * k + 8)), h = x.h ? Math.max(GHOST_MIN, x.h * k) : w
      x.el.style.width = `${w}px`; x.el.style.height = `${h}px`; x.el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`
    }
  }
  /** 压着图上的棋子时：停下的那几枚照样拖得动，别的棋子让影子和门先接。 */
  function onTap(el: HTMLElement, run: () => void): void {
    let through = false
    el.addEventListener('pointerdown', (e) => { 
      const hit = tokenAt(e), me = el.getBoundingClientRect(), r = hit && rectOf(hit), p = stage.rel(e)
      const mid = r && stage.toScreen({ x: r.x + r.width / 2, y: r.y + r.height / 2 })
      // 离谁的中心近算谁的
      const nearer = !!mid && Math.hypot(p.x - mid.x, p.y - mid.y) < Math.hypot(e.clientX - me.x - me.width / 2, e.clientY - me.y - me.height / 2)
      through = nearer && !!movement.stuck?.moved.includes(hit!.id)
      if (!through) e.stopPropagation()
    })
    el.addEventListener('click', () => { if (!through) run(); through = false })
  }
  function syncStuck(): void {
    for (const x of exits.splice(0)) { x.app?.unmount(); x.pin.remove() }
    for (const a of movement.stuck?.actions ?? []) {
      const button = (className: string, testid: string, label: string): HTMLButtonElement => {
        const el = document.createElement('button')
        el.type = 'button'; el.className = className; el.dataset.testid = testid; el.title = label; el.setAttribute('aria-label', label)
        return el
      }
      const doorNow = (): ViewItem | undefined => map.sceneObjects.items.find((i) => i.key === `walls:${a.door}`)
      const gate = a.door ? doorNow()?.shape : null
      if (gate?.type === 'segment') {
        const at = { x: (gate.c[0] + gate.c[2]) / 2, y: (gate.c[1] + gate.c[3]) / 2 }
        const el = button('mn-exit-door', 'map-exit-door', a.label === '开门' ? '这扇门挡着，点它开门' : '这扇门锁着，点它解锁')
        // 和平时点门同一套：关着就开，锁着先问
        onTap(el, () => { const door = doorNow(); if (door) tapDoor.current?.(door) })
        exits.push({ el, pin: pinned(stage, el, at, [0, 0]), w: Math.hypot(gate.c[2] - gate.c[0], gate.c[3] - gate.c[1]), h: 0 })
      }
      for (const [i, g] of (a.ghosts ?? []).entries()) {
        const el = button('mn-exit-ghost', 'map-exit-ghost', `${g.name}：${a.label}`), face = document.createElement('span'), text = document.createElement('span')
        face.className = 'mn-exit-ghost__face'; text.className = 'mn-exit-ghost__text'; text.textContent = a.label
        if (i) text.dataset.quiet = '' // 几个人一起的只在第一个影子上写字，别的移上去才写
        el.append(face, text)
        onTap(el, a.run)
        const app = g.looks[0] ? createApp(TokenFace, { look: g.looks[0], big: true }) : undefined
        app?.use(getActivePinia()!); app?.mount(face)
        exits.push({ el, pin: pinned(stage, el, g.to, [0, 0]), w: g.width, h: g.height, ...(app ? { app } : {}) })
      }
    }
    fitExits()
  }
  /** 点别处、再拖、按 Esc：影子收掉。 */
  const awayFromStuck = (e: Event): void => { if (movement.stuck && !e.composedPath().some((n) => exits.some((x) => x.el === n) || (n instanceof Element && n.classList.contains('mn-door-bubble')))) movement.unstick() }
  const escStuck = (e: KeyboardEvent): void => { if (e.key === 'Escape' && movement.stuck) { e.stopPropagation(); e.preventDefault(); movement.unstick() } }
  window.addEventListener('pointerdown', awayFromStuck, true); window.addEventListener('keydown', escStuck, true)

  /** 指针底下是哪一枚棋子。 */
  function tokenAt(e: PointerEvent): ViewItem | undefined {
    const p = stage.fromScreen(stage.rel(e)), hit = new Set(hitObjects(shown(), p.x, p.y, 4 / 2 ** stage.zoom()).map((i) => i.key))
    return drawOrder(shown(), onTop.value).filter((i) => hit.has(i.key)).at(-1)
  }
  const onDown = (e: PointerEvent): void => {
    if (e.button > 0 || e.shiftKey || tools.spaceDown || map.readOnly || busy() || pathPick.value || !map.current) return
    if ((e.target as HTMLElement).closest?.('.ol-overlay-container button:not(.mn-tok__turn, .mn-tok__alt, .mn-tok__count, .mn-exit-ghost, .mn-exit-door)')) return
    const p = stage.fromScreen(stage.rel(e)), hit = tokenAt(e)
    if (!hit) return
    const r = rectOf(hit)
    beginDrag(e, hit, { x: p.x - r.x - r.width / 2, y: p.y - r.y - r.height / 2 })
  }
  /** grab = 指针离棋子中心多远（画布坐标）；从名单里拖出来的是 0。 */
  function beginDrag(e: PointerEvent, hit: ViewItem, grab: { x: number; y: number }, tap?: () => void, began?: () => void, over?: () => void): void {
    if (!map.current) return
    const ends = { ...(tap ? { tap } : {}), over: () => { over?.() }, start: () => { dragged = hit.key; began?.() } }
    if (hit.locked) {
      // 锁着不算卡死：拖它时告诉为什么，给一个解开
      const scene = map.current._id
      follow(e, () => {}, () => toast.push('info', '位置锁着', { actions: [{ label: '解开', run: () => void tokens.setOfficial(scene, hit.id, '已解锁', { locked: false }) }], ms: 8000 }), undefined, ends)
      return
    }
    const scene = map.current._id, start = rectOf(hit)
    const centreAt = (ev: PointerEvent): { x: number; y: number } => { const q = stage.fromScreen(stage.rel(ev)); return { x: q.x - grab.x, y: q.y - grab.y } }
    // 拖的是多选里的一枚：整批平移，位移按这一枚吸附后的落点算
    if (tokens.multi.includes(hit.id)) {
      const offset = (ev: PointerEvent): { dx: number; dy: number } => {
        const found = tokens.spot(scene, hit.id), frame = sceneRectOf(map.current as never)
        if (!found) return { dx: 0, dy: 0 }
        const at = tokens.placeAt(scene, centreAt(ev), { width: Number(found.token.width ?? 1), height: Number(found.token.height ?? 1) }, tools.snapFor(ev.altKey))
        return { dx: at.x - frame.x - start.x, dy: at.y - frame.y - start.y }
      }
      // 拐点记成相对位移：每一枚照着同样的弯走
      const bends: Array<{ dx: number; dy: number; up: number }> = []
      let up = 0
      const listOf = (to: { dx: number; dy: number }) => shown().filter((i) => tokens.multi.includes(i.id) && !i.locked).map((i) => {
        const r = rectOf(i), cx = r.x + r.width / 2, cy = r.y + r.height / 2
        return { id: i.id, points: [...bends, { ...to, up }].map((d) => ({ x: cx + d.dx, y: cy + d.dy, up: d.up })) }
      })
      follow(e, (ev) => {
        shift = offset(ev)
        const opts = { ...dragOpts(ev), deadline: performance.now() + ROUTE_MS }
        const plans = opts.tactical ? listOf(shift).flatMap((x) => movement.plan(x.id, x.points, opts) ?? []) : []
        rulers.value = plans.map(ruler)
        return plans.some((p) => p.pending)
      }, (ev, commit) => {
        const to = offset(ev)
        if (!commit) { shift = null; sync(); return }
        // 几枚各走各的、各自停
        void movement.moveTokens(listOf(to), dragOpts(ev)).then(() => { shift = null; sync() })
      }, { point: (ev) => { bends.push({ ...offset(ev), up }) }, back: () => { bends.pop() }, rise: (feet) => { up += feet } }, ends)
      return
    }
    const bends: Array<{ x: number; y: number; up: number }> = []
    let up = 0
    follow(e, (ev) => {
      const opts = { ...dragOpts(ev), deadline: performance.now() + ROUTE_MS }, p = movement.plan(hit.id, [...bends, { ...centreAt(ev), up }], opts)
      if (!p) return
      const end = p.path.at(-1)!
      preview = { key: hit.key, x: end.x - start.width / 2, y: end.y - start.height / 2, rotation: start.rotation }
      rulers.value = opts.tactical ? [ruler(p)] : []
      return p.pending
    }, (ev, commit) => {
      if (!commit) { preview = null; sync(); return }
      void movement.moveTokens([{ id: hit.id, points: [...bends, { ...centreAt(ev), up }] }], dragOpts(ev)).then((ok) => { preview = null; sync(); if (ok) map.openThing(hit.key) })
    }, { point: (ev) => { bends.push({ ...centreAt(ev), up }) }, back: () => { bends.pop() }, rise: (feet) => { up += feet } }, ends)
  }
  function startTurn(e: PointerEvent, key: string): void {
    e.preventDefault(); e.stopPropagation()
    const scene = map.current?._id, item = shown().find((i) => i.key === key), found = scene && item ? tokens.spot(scene, item.id) : null
    if (!scene || !item || !found) return
    const r = rectOf(item), centre = { x: r.x + r.width / 2, y: r.y + r.height / 2 }
    const pointer = (ev: PointerEvent): number => facingOf(centre, stage.fromScreen(stage.rel(ev)))
    // 按下那一刻指针和箭头差多少，拖的时候扣掉，按下不跳
    const off = pointer(e) - (item.facing ?? 0), locked = artLocked(found.token)
    const angle = (ev: PointerEvent): number => snapTurn(pointer(ev) - off, ev.altKey)
    const done = (): void => { preview = null; turning.value = null; sync() }
    follow(e, (ev) => {
      const to = angle(ev), art = locked ? 0 : to
      preview = { key, x: r.x, y: r.y, rotation: art, facing: to }
      turning.value = { key, rotation: art }
    }, (ev, commit) => {
      if (!commit) { done(); return }
      void tokens.setOfficial(scene, item.id, '已转向', { rotation: angle(ev) }).then(done)
    })
  }

  // ───────── 点一下放下 ─────────
  stageNow.value = stage
  let banner: HTMLElement | null = null
  function syncBanner(): void {
    banner?.remove(); banner = null
    const a = armed.value
    if (!a) return
    banner = document.createElement('div'); banner.className = 'mn-tok-arm'; banner.dataset.testid = 'map-token-arm'
    const cancel = document.createElement('button')
    cancel.type = 'button'; cancel.className = 'trpg-btn trpg-btn--small'; cancel.textContent = '取消'
    cancel.addEventListener('click', () => { armed.value = null })
    // 画布窄时字缩短；名字太长用省略号，[取消] 一直看得见。按住 Alt 临时反过来吸附
    const narrow = root.clientWidth < 520, text = document.createElement('span'), name = document.createElement('span'), tail = document.createElement('span')
    text.className = 'mn-tok-arm__text'; name.className = 'mn-tok-arm__name'; name.textContent = a.label; tail.textContent = '」'
    text.append(narrow ? '点地图放下「' : '轻点地图放下「', name, tail)
    banner.append(text)
    if (!narrow && tools.snapAvail && matchMedia('(pointer: fine)').matches) {
      const alt = document.createElement('small')
      alt.textContent = tools.snapOn ? '按住 Alt 不吸附' : '按住 Alt 吸附网格'
      banner.append(alt)
    }
    banner.append(cancel)
    banner.addEventListener('pointerdown', (e) => e.stopPropagation())
    root.append(banner)
  }
  const offClick = stage.onClick((e) => {
    // 行动地图挑选模式（target / teleport / summon）优先拦截单击，严守限知可见集合
    if (actPick.on && actPick.active !== 'template') {
      const pt = stage.pointOf(e)
      if (actPick.active === 'target') {
        const hit = hitObjects(shown(), pt.x, pt.y, 6 / 2 ** stage.zoom())[0]
        if (hit) actPick.toggleTokenKey(hit.key)
      } else {
        actPick.pickPoint(pt)
      }
      return
    }
    const a = armed.value
    if (!a) return
    armed.value = null
    void a.run(stage.pointOf(e), tools.snapFor((e.originalEvent as PointerEvent).altKey))
  })
  const onEsc = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && actPick.on) {
      e.stopPropagation(); e.preventDefault()
      actPick.cancel()
      resumeActionWorkflow()
      return
    }
    if (e.key === 'Escape' && (armed.value || pathPick.value)) { e.stopPropagation(); e.preventDefault(); armed.value = null; pathPick.value = null }
  }
  window.addEventListener('keydown', onEsc, true)

  // Shift + 滚轮转朝向（15° 一档，连滚并成一步撤销；苹果系统 Shift 滚动量在 deltaX，触控板攒够一档再转）
  let wheelAcc = 0, turnTo: { id: string; to: number; writing: boolean } | null = null
  /** 一次只写一笔：写的时候又滚了，写完接着写最新的角度，滚得再快也不丢格。 */
  async function writeTurn(scene: string): Promise<void> {
    const t = turnTo
    if (!t || t.writing) return
    t.writing = true
    try {
      for (let done = NaN; done !== t.to;) {
        done = t.to
        const prev = map.undoMark()
        if (!await tokens.setOfficial(scene, t.id, '已转向', { rotation: done })) break
        map.mergeSteps(prev, `turn:${t.id}`)
      }
    } finally { if (turnTo === t) turnTo = null }
  }
  const onTurnWheel = (e: WheelEvent): void => {
    if (!e.shiftKey || tools.active || map.readOnly || !map.current) return
    const key = selectedKey(), item = key ? shown().find((i) => i.key === key) : undefined
    if (!item || item.locked || tokens.multi.length >= 2) return
    const raw = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (!raw) return
    e.preventDefault(); e.stopPropagation()
    wheelAcc += raw * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)
    const steps = Math.trunc(wheelAcc / 30)
    if (!steps) return
    wheelAcc -= steps * 30
    const from = turnTo?.id === item.id ? turnTo.to : item.facing ?? 0, to = snapTurn(from + steps * 15, false)
    if (turnTo?.id === item.id) turnTo.to = to
    else turnTo = { id: item.id, to, writing: false }
    void writeTurn(map.current._id)
  }
  stage.host.addEventListener('wheel', onTurnWheel, { capture: true, passive: false })
  stage.host.addEventListener('pointerdown', onDown)
  const off = stage.onMove(() => { moved(); fitExits() })
  scope.run(() => {
    watch(armed, syncBanner, { immediate: true })
    watch(pathPick, syncPick)
    watch(() => movement.stuck, syncStuck, { immediate: true })
    watch([() => map.current?._id, () => map.level?._id, () => selectedKey(), () => tools.active], () => { if (pathPick.value && (tools.active || selectedKey() !== `tokens:${pathPick.value.id}`)) pathPick.value = null })
    watch(() => map.current?._id, () => { armed.value = null; closePile() })
    watch(onTop, sync, { flush: 'post' })
    watch(flashed, sync, { flush: 'post' })
    watch([() => map.sensed, () => map.inDark, () => tpl.coveredSig, () => actPick.pickedTokenKeys.join('|')], sync, { flush: 'post' })
    watch(() => tokens.multi, sync, { flush: 'post' })
    watch(() => [tokenLabels.name, tokenLabels.hp], sync, { flush: 'post' })
    watch([() => map.sceneObjects, () => selectedKey(), () => hoverRow.thing, () => tools.active, () => map.readOnly], sync, { immediate: true, flush: 'post' })
    // 限知下看不见的（刚切过去、刚设成秘密）：选中立刻清掉
    watch([() => map.local?.sight, () => map.sceneObjects], () => { const key = selectedKey(); if (key && map.local?.sight === 'limited' && !map.sceneObjects.items.some((i) => i.key === key)) map.clearSelection() })
  })
  root.dataset.tokens = ''
  return { destroy() {
    stop?.(); scope.stop(); off(); offClick(); offPick(); banner?.remove(); strip?.remove(); pathPick.value = null; rulers.value = []; window.removeEventListener('pointerdown', awayFromStuck, true); window.removeEventListener('pointerdown', awayFromPile, true); window.removeEventListener('keydown', escPile, true); closePile(); window.removeEventListener('keydown', escStuck, true); for (const x of exits.splice(0)) { x.app?.unmount(); x.pin.remove() }
      window.removeEventListener('keydown', onEsc, true); stage.host.removeEventListener('pointerdown', onDown); stage.host.removeEventListener('wheel', onTurnWheel, true)
    if (stageNow.value === stage) stageNow.value = null
    for (const m of marks.values()) m.at.remove()
    marks.clear()
  } }
}
