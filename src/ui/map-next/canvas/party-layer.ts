// 队伍标记和平时的点选（规划 §4.9；设计 M4 第 2、3 条，D26）：队伍图钉（可拖、磁吸）、附近半径参考圈、放置队伍、单击选中、双击进子图、点空白取消。
//   工具激活时不显示队伍，输入全交给工具层。
import { getActivePinia } from 'pinia'
import { createApp, effectScope, watch, watchEffect, type App } from 'vue'
import TeamToken from '../token/TeamToken.vue'
import { gridOf, type Pt } from '../../../core/map/grid'
import { featureTo, selectKindOf } from '../../../core/map/layers'
import { radiusToDisplay } from '../../../core/map/nearby-radius'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useMapMovementStore } from '../../../stores/map-movement'
import { ICONS } from '../../kit/icons'
import { useMapNav } from '../nav'
import { calibratedGrid, radiusUnit, unitValueText } from '../nearby-view'
import { dimPins } from '../lit-pins'
import { hoverRow } from '../party-hover'
import { snapPlace } from '../party-snap'
import { hitFeature, hitMarker, overlapTier } from '../tool-select'
import { hitObjects } from '../../../core/map/scene-view'
import { cyclePick, drawOrder, type Cycle } from '../../../core/map/token-stack'
import { onTop } from '../token/labels'
import { usePickOnMap } from '../map-pick'
import { openTokenCard } from '../token/open-token'
import { armed } from '../token/placing'
import { cardKeys, hitsAt, writeOn } from './hits'
import { writeAsk, writePress } from '../map-write'
import { useMapTools } from '../tools'
import { createSheet } from './sheet'
import { draggable, pinned, Z, type Pointer, type Stage } from './stage'
import { doorAt, doorLayer } from './door-layer'
import { dragKeys, draggingToken, pathPick, rulerOf, rulers } from '../token/ruler'

export const PIN_W = 28, PIN_H = 36
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
/** 小牌子（读数气泡）：离锚点的屏幕偏移由 CSS 变量给。 */
export function tag(text: string, cls: string, dx: number, dy: number): HTMLElement {
  const box = document.createElement('div'), el = document.createElement('span')
  box.className = 'mn-tl-wrap'; el.className = `mn-tl ${cls}`; el.textContent = text
  el.style.setProperty('--dx', `${dx}px`); el.style.setProperty('--dy', `${dy}px`)
  box.append(el)
  return box
}
/** 图钉：水滴 + 白色圆心 + 队名名牌；针尖对准落点。 */
function pinElement(): HTMLElement {
  const el = document.createElement('span'), d = /d="([^"]+)"/.exec(ICONS['map-pin-fill'] ?? '')?.[1] ?? ''
  el.className = 'mn-pin'
  el.innerHTML = `<svg class="mn-pin__svg" viewBox="40 16 176 224" width="${PIN_W}" height="${PIN_H}" aria-hidden="true"><circle class="mn-pin__core" cx="128" cy="104" r="34"/><path class="mn-pin__drop" d="${d}"/></svg><span class="mn-pin__tag"></span><i class="mn-pin__shadow"></i>`
  return el
}

export function partyLayer(stage: Stage, root: HTMLElement): { destroy(): void } {
  const map = useMapStore(), tools = useMapTools(), nav = useMapNav(), toast = useToastStore(), tokens = useMapTokensStore(), picks = usePickOnMap(), scope = effectScope()
  const movement = useMapMovementStore()
  const ring = createSheet(stage, Z.ring)
  const scale = (): number => 2 ** stage.zoom()

  // ───────── 队伍图钉 ─────────
  let pin: { el: HTMLElement; move(p: Pt): void; remove(): void } | null = null, dragging = false
  /** 水滴只在坐标画法出现，位置现算（core/map/party-effective.ts teamPin）。 */
  const place = (): Pt | null => (!tools.active ? map.partyPin : null)
  /** 参考圈围着队伍：坐标画法 = 水滴；棋子画法收拢着 = 队伍棋子。 */
  const around = (): Pt | null => {
    if (tools.active) return null
    if (map.partyStyle === 'mark') return map.partyPin
    return map.partyMarker && tokens.stateOfTeam(map.focused.who).folded.length ? map.partyMarker : null
  }
  /** 被吸中的点走统一的「临时聚焦」；右栏「在：…」实时回显。at 空 = 取消。 */
  function showSnap(at?: string): void {
    const on = !!at && map.pickItems.markers.some((x) => x.key === at)
    hoverRow.snap = on ? at : null
    pin?.el.classList.toggle('is-snapped', on)
  }
  const candidate = (p: Pt, free: boolean) => snapPlace(map.pickItems.markers, p, scale(), free)
  const settle = (p: Pt, at: string | undefined, what: string, drag = false): void => { try { (drag ? map.dragParty : map.placeParty)(p, at) } catch (e) { toast.push('error', `没能${what}：${said(e)}`) } }
  function syncPin(): void {
    const p = place()
    if (!p) { pin?.remove(); pin = null; showSnap(); return }
    if (dragging) return
    if (pin) pin.move(p)
    else {
      const el = pinElement(), at = pinned(stage, el, p, [-PIN_W / 2, -PIN_H])
      pin = { el, ...at }
      draggable(stage, el, {
        where: () => place() ?? p, enabled: () => !map.readOnly && !tools.placing && !picks.on.value,
        tap: () => { if (picks.on.value) return; map.clearSelection(); map.select('party', map.focused.who) },
        start: () => { dragging = true; el.classList.add('is-lifted') },
        move: (q, e) => { const s = candidate(q, e.altKey); at.move(s.at ? s.point : q); map.dragPreview = { point: s.point, ...(s.at ? { at: s.at } : {}) }; showSnap(s.at) },
        end: (q, e, cancelled) => { const s = candidate(q, e.altKey); dragging = false; showSnap(); map.dragPreview = null; el.classList.remove('is-lifted'); if (!cancelled) settle(s.point, s.at, '移动队伍', true); syncPin() }, // 成功 = 已是新位置；失败 = 弹回原处
      })
    }
    pin.el.querySelector('.mn-pin__tag')!.textContent = tokens.teams.find((t) => t.who === map.focused.who)?.name ?? '队伍'
    pin.el.classList.toggle('is-selected', map.selected?.kind === 'party')
    pin.el.classList.toggle('is-readonly', map.readOnly)
  }

  // ───────── 队伍棋子：棋子画法下收拢的每一队一枚（坐标画法里当前这一队画水滴，别的队照常） ─────────
  let bends: Pt[] = [], lastAt: Pt | null = null, offKeys: (() => void) | null = null
  let looking = 0, again: (() => void) | null = null
  const folded = new Map<string, { el: HTMLElement; app: App; at: ReturnType<typeof pinned>; point: Pt; sig: string }>()
  const dropTeam = (who: string): void => { const t = folded.get(who); if (!t) return; t.app.unmount(); t.at.remove(); folded.delete(who) }
  let holding = ''
  function syncTeams(): void {
    const want = new Map<string, { point: Pt; name: string; ids: string[] }>()
    if (!tools.active) for (const team of tokens.teams) {
      if (map.partyStyle === 'mark' && team.who === map.focused.who) continue
      const s = tokens.stateOfTeam(team.who)
      if (s.markerHere && s.marker?.point && s.folded.length) want.set(team.who, { point: s.marker.point, name: team.name, ids: s.folded.map((x) => tokens.personOf(x.token) ?? '').filter(Boolean) })
    }
    for (const who of folded.keys()) if (!want.has(who)) dropTeam(who)
    const g = gridOf(map.current), side = Math.max(28, (g?.size ?? 100) * scale())
    for (const [who, team] of want) {
      let t = folded.get(who)
      const sig = JSON.stringify([team.name, team.ids, team.ids.map((id) => tokens.personLook(id))])
      if (t && t.sig !== sig) { dropTeam(who); t = undefined }
      if (!t) {
        const el = document.createElement('div')
        el.className = 'mn-teamtok'; el.dataset.testid = 'map-team-token'; el.dataset.team = who
        const app = createApp(TeamToken, { name: team.name, looks: team.ids.slice(0, 3).map((id) => tokens.personLook(id)), count: team.ids.length })
        app.use(getActivePinia()!); app.mount(el)
        const at = pinned(stage, el, team.point, [0, 0])
        const made = { el, app, at, point: team.point, sig }
        folded.set(who, made); t = made
        draggable(stage, el, {
          where: () => made.point, enabled: () => !map.readOnly && !tools.placing && !picks.on.value,
          tap: () => { if (picks.on.value) return; map.clearSelection(); map.choose(who); map.select('party', who) },
          start: () => {
            holding = who; el.classList.add('is-lifted'); bends = []
            offKeys = dragKeys(() => { if (lastAt) bends.push(lastAt) }, () => { bends.pop() })
          },
          move: (q, e) => {
            lastAt = q
            const tactical = movement.style === 'tactical' && !e.altKey
            const look = (): void => {
              const p = tactical ? movement.planTeam(who, [...bends, q], { tactical, snap: tools.snapOn, deadline: performance.now() + 8 }) : null
              rulers.value = p ? [rulerOf(p, tokens.specs?.movement?.modes[0]?.id)] : []
              at.move(p ? p.path.at(-1)! : q)
              // 绕路没找完：下一帧接着找
              if (p?.pending) later()
            }
            // 一帧只算一次（松手了就不算了）
            const later = (): void => { looking ||= requestAnimationFrame(() => { looking = 0; if (holding === who) again?.() }) }
            again = look
            later()
          },
          end: (q, e, cancelled) => {
            holding = ''; cancelAnimationFrame(looking); looking = 0; again = null; el.classList.remove('is-lifted'); offKeys?.(); offKeys = null; rulers.value = []
            if (!cancelled) {
              const tactical = movement.style === 'tactical' && !e.altKey
              void movement.moveTeam(who, [...bends, q], { tactical, snap: movement.style === 'tactical' && e.altKey ? false : tools.snapFor(e.altKey) }).catch((err: unknown) => toast.push('error', `没能移动队伍：${said(err)}`))
            }
            syncTeams()
          },
        })
      }
      t.point = team.point
      t.el.style.width = t.el.style.height = `${side}px`
      t.el.style.margin = `-${side / 2}px 0 0 -${side / 2}px`
      t.el.classList.toggle('is-selected', map.selected?.kind === 'party' && who === map.focused.who)
      if (holding !== who) t.at.move(team.point)
    }
  }
  const offZoom = stage.onMove(() => { if (folded.size) syncTeams() })

  // ───────── 附近半径参考圈 ─────────
  function syncRing(): void {
    ring.clear()
    const p = around(), w = map.current?.width ?? 0, live = map.adjusting
    if (!p || !w || (!live && !map.fadeRing)) return
    const r = map.radius * w, edge = { x: p.x + r, y: p.y }
    ring.circle(p, r, `mn-ring${live ? '' : ' is-ref'}`)
    if (!live) return
    ring.line([p, edge], 'mn-ring-line')
    const g = gridOf(map.current), u = radiusUnit(calibratedGrid(g) ? g : null)
    ring.mark(edge, tag(`${unitValueText(radiusToDisplay(map.radius, w, map.cellPx), u.per)}${u.label === '% 图宽' ? '%' : u.label}`, 'mn-tl--bubble', 10, 0))
  }

  // ───────── 输入 ─────────
  const touch = (e: Pointer): boolean => e.originalEvent.pointerType === 'touch'
  // 右键、长按：点到谁就给谁写，或者在这个位置写（稿 §3.2.1）。点到谁和单击问的是同一份
  const doors = doorLayer(stage)
  const door = (p: Pt, finger: boolean) => doorAt(map.sceneObjects.paint, p.x, p.y, scale(), finger)
  const press = writePress(stage.host, {
    free: () => !!map.current && !tools.active && !tools.placing && !map.local?.ui.picking && !picks.on.value && !map.guide?.pick && !dragging && !draggingToken.value,
    ask: (e, finger) => {
      const p = stage.fromScreen(stage.rel(e)), { stack, order } = hitsAt(map, p, scale(), finger)
      map.closeOverlap(); doors.close()
      const token = order[0]?.id.startsWith('tokens:') ? order[0].id.slice(7) : undefined, gate = door(p, finger)?.id
      const template = order[0]?.id.startsWith('regions:') && map.sceneObjects.templates.some((t) => t.key === order[0]!.id) ? order[0].id.slice(8) : undefined
      writeAsk.value = { x: e.clientX, y: e.clientY, on: writeOn(order, cardKeys(order, overlapTier(stack))), at: { scene: map.current!._id, x: Math.round(p.x), y: Math.round(p.y) }, ...(token ? { token } : {}), ...(gate ? { door: gate } : {}), ...(template ? { template } : {}) }
    },
  })
  let cycle: Cycle | null = null
  /** 指针底下的棋子编号，看得见的次序从上到下。 */
  function tokensAt(p: Pt, finger: boolean): string[] {
    const shown = map.sceneObjects.paint.filter((i) => i.collection === 'tokens' && i.shape.type === 'rect')
    const hit = new Set(hitObjects(shown, p.x, p.y, (finger ? 10 : 4) / scale()).map((i) => i.key))
    return drawOrder(shown, onTop.value).filter((i) => hit.has(i.key)).map((i) => i.key).reverse()
  }
  /** 同一处接着点：面和线一个一个往大里换。 */
  let turned: { x: number; y: number; where: string } | null = null
  function onClick(e: Pointer, second = false): void {
    if (press.eat()) return
    if (picks.on.value) { picks.click(stage.pointOf(e), scale(), touch(e), e.pixel); return }
    if (tools.active || map.guide?.pick || armed.value || pathPick.value) return // 工具、「点图放下」的引导、放棋子、点着走自己接管
    const p = stage.pointOf(e), k = scale()
    if (map.local?.ui.picking) {
      if (map.pickRequest) { map.acceptPick(p, 1 / k); return }
      const s = candidate(p, e.originalEvent.altKey)
      settle(s.point, s.at, '放置')
      return
    }
    // 限知下没探过的地方：只点得中自己人的棋子，别的当点空白（放棋子、点着走上面已经放行，黑处照样能去）
    if (!map.knownAt(p) && !hitsAt(map, p, k, touch(e)).order[0]?.id.startsWith('tokens:')) {
      doors.close(); map.closeOverlap(); dimPins(); cycle = null; turned = null
      if (tokens.multi.length) tokens.clearMulti()
      else if (map.selected) map.clearSelection()
      return
    }
    // 点门标 = 开关门（贴着门的棋子不挡它）；Alt + 点照旧当普通点选
    doors.close()
    const gate = e.originalEvent.altKey ? null : door(p, touch(e))
    if (gate) { map.closeOverlap(); if (!second) doors.tap(gate); return }
    // 多选着棋子：点棋子加减，点别处取消多选
    if (tokens.multi.length) {
      const top = hitsAt(map, p, k, touch(e)).order[0]
      if (top?.id.startsWith('tokens:')) { tokens.toggleMulti(top.id.slice(7)); return }
      tokens.clearMulti()
    }
    map.closeOverlap(); dimPins()
    // 同一处叠着几枚棋子：连着点一枚一枚往下轮（不弹叠选卡）
    if (!e.originalEvent.altKey) {
      const under = tokensAt(p, touch(e)), first = hitsAt(map, p, k, touch(e)).order[0]
      if (under.length > 1 && first?.id.startsWith('tokens:') && hitsAt(map, p, k, touch(e)).order.every((h) => h.level !== 'point' || h.id.startsWith('tokens:'))) {
        if (second) return
        const got = cyclePick(cycle, under, e.pixel[0]!, e.pixel[1]!, Date.now())
        cycle = got.state
        map.openThing(got.pick)
        return
      }
    }
    cycle = null
    // 这个位置命中的全部东西，最该选的在前（hits.ts）。叠选卡只在点（或线）这一档有 ≥ 2 个时弹；Alt + 点击 = 选当前选中对象下面的那一个
    const { stack, order } = hitsAt(map, p, k, touch(e))
    const tier = e.originalEvent.altKey ? null : cardKeys(order, overlapTier(stack))
    if (tier) { turned = null; map.overlapCard = { at: { x: e.pixel[0]!, y: e.pixel[1]! }, keys: tier }; return }
    const alt = e.originalEvent.altKey, where = `${map.current?._id}|${map.level?._id}`
    const cur = map.selected && map.selected.kind !== 'party' ? order.findIndex((o) => (o.kind === 'thing' ? o.id === map.pickedThing : o.id === map.selected!.id)) : -1
    let next = alt && cur >= 0 ? Math.min(order.length - 1, cur + 1) : 0
    if (!alt && order.length && order[0]!.level !== 'point') {
      const same = !!turned && turned.where === where && Math.hypot(turned.x - e.pixel[0]!, turned.y - e.pixel[1]!) < 6
      if (same && cur >= 0) {
        if (second) return // 双击的第二下不换
        if (cur === order.length - 1) { turned = null; map.clearSelection(); return } // 过完一轮
        next = cur + 1
      }
      turned = { x: e.pixel[0]!, y: e.pixel[1]!, where }
    } else turned = null
    const hit = order[next], h = hit?.kind === 'feature' ? map.featureAt(hit.id) : null
    if (h) map.select(selectKindOf(h.layer), hit!.id)
    else if (hit?.kind === 'thing') map.openThing(hit.id)
    else if (hit?.kind === 'svg') map.select('svg', hit.id)
    else if (map.selected) map.clearSelection()
  }
  function onDouble(e: Pointer): void {
    if (tools.active === 'measure' || tools.active === 'draw' || map.local?.ui.picking || picks.on.value) return
    if (!tools.active && door(stage.pointOf(e), touch(e))) return // 连点门不放大
    // 双击棋子 = 点右栏的第一个主按钮（打开人物卡 / 资料卡）
    if (!tools.active) {
      const under = tokensAt(stage.pointOf(e), touch(e)), top = hitsAt(map, stage.pointOf(e), scale(), touch(e)).order[0]
      if (top?.id.startsWith('tokens:')) { const key = under.length > 1 && map.pickedThing && under.includes(map.pickedThing) ? map.pickedThing : top.id; if (map.current) openTokenCard(map.current._id, key.slice(7)); return }
    }
    const p = stage.pointOf(e), key = tools.active || !map.knownAt(p) ? null : hitFeature(map.pickItems, p, scale(), touch(e)), h = key ? map.featureAt(key) : null
    if (h) {
      const targets = featureTo(h.feature).filter((id) => map.scenes.some((s) => s._id === id))
      if (targets.length === 1) { nav.go({ scene: targets[0]! }, 'pin'); return }
      const at = map.featurePoint(key!)
      if (at) { stage.moveTo({ center: at, zoom: stage.zoom() + 1 }); return }
    }
    stage.moveTo({ zoom: stage.zoom() + (e.originalEvent.shiftKey ? -1 : 1), anchor: p })
  }
  const point = (key: string | null): void => { if (hoverRow.cv === key) return; hoverRow.cv = key; if (!tools.active) root.dataset.cursor = key ? 'pointer' : '' }
  function onMove(e0: unknown): void {
    const e = e0 as Pointer
    if (e.dragging || dragging) return
    const p = stage.pointOf(e), picking = map.local?.ui.picking && !map.pickRequest && !tools.active
    point(!tools.active && !map.local?.ui.picking ? door(p, touch(e))?.key ?? hitMarker(map.pickItems, p, scale(), touch(e))?.key ?? null : null)
    showSnap(picking ? candidate(p, e.originalEvent.altKey).at : undefined)
  }
  const onLeave = (): void => { if (!dragging) showSnap(); point(null) }
  const offs = [stage.onClick(onClick), stage.onDouble(onDouble)]
  stage.map.on('pointermove', onMove)
  stage.host.addEventListener('pointerleave', onLeave)

  scope.run(() => {
    watchEffect(() => { root.classList.toggle('is-placing', tools.placing && !map.pickRequest); root.classList.toggle('is-placing-pick', tools.placing && !!map.pickRequest) })
    watch([() => map.partyPin, () => map.wholeMap, () => map.partyStyle, () => map.focused.who, () => map.selected, () => tools.active, () => map.readOnly, () => tools.placing, () => map.current?._id, () => map.level?._id], () => { syncPin(); syncTeams() }, { immediate: true, flush: 'post' })
    watch([() => map.partyMarker, () => map.partyPin, () => map.partyStyle, () => tools.active, () => map.radius, () => map.adjusting, () => map.fadeRing, () => map.cellPx, () => map.current?._id], syncRing, { immediate: true, flush: 'post' })
    // 参考圈一直留到选中别的或切图
    watch(() => map.current?._id, () => { map.adjusting = false; map.fadeRing = false; map.radiusPreview = null })
    watch(() => map.selected, (s) => { if (s && s.kind !== 'party') map.fadeRing = false })
  })
  return { destroy() {
    press.off(); doors.destroy(); writeAsk.value = null; scope.stop(); offs.forEach((f) => f()); stage.map.un('pointermove', onMove); stage.host.removeEventListener('pointerleave', onLeave)
    offZoom(); for (const who of [...folded.keys()]) dropTeam(who)
    pin?.remove(); pin = null; hoverRow.snap = null; hoverRow.cv = null; ring.destroy(); root.classList.remove('is-placing', 'is-placing-pick')
  } }
}
