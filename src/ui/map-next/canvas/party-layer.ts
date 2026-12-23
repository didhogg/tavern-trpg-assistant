// 队伍标记和平时的点选（规划 §4.9；设计 M4 第 2、3 条，D26）：队伍图钉（可拖、磁吸）、附近半径参考圈、放置队伍、单击选中、双击进子图、点空白取消。
//   工具激活时不显示队伍，输入全交给工具层。
import type { SvgEntity } from '../../../core/map/svg-entities'
import { effectScope, watch, watchEffect } from 'vue'
import { gridOf, type Pt } from '../../../core/map/grid'
import { featureTo, selectKindOf } from '../../../core/map/layers'
import { radiusToDisplay } from '../../../core/map/nearby-radius'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { ICONS } from '../../kit/icons'
import { useMapNav } from '../nav'
import { calibratedGrid, radiusUnit, unitValueText } from '../nearby-view'
import { hoverRow } from '../party-hover'
import { snapPlace } from '../party-snap'
import { hitFeature, hitMarker, hitStack, overlapTier } from '../tool-select'
import { useMapTools } from '../tools'
import { createSheet } from './sheet'
import { draggable, pinned, Z, type Pointer, type Stage } from './stage'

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
/** 图钉：水滴 + 白色圆心 +「队伍」名牌；针尖对准落点。 */
function pinElement(): HTMLElement {
  const el = document.createElement('span'), d = /d="([^"]+)"/.exec(ICONS['map-pin-fill'] ?? '')?.[1] ?? ''
  el.className = 'mn-pin'
  el.innerHTML = `<svg class="mn-pin__svg" viewBox="40 16 176 224" width="${PIN_W}" height="${PIN_H}" aria-hidden="true"><circle class="mn-pin__core" cx="128" cy="104" r="34"/><path class="mn-pin__drop" d="${d}"/></svg><span class="mn-pin__tag">队伍</span><i class="mn-pin__shadow"></i>`
  return el
}

export function partyLayer(stage: Stage, root: HTMLElement): { destroy(): void } {
  const map = useMapStore(), tools = useMapTools(), nav = useMapNav(), toast = useToastStore(), scope = effectScope()
  const ring = createSheet(stage, Z.ring)
  const scale = (): number => 2 ** stage.zoom()

  // ───────── 队伍图钉 ─────────
  let pin: { el: HTMLElement; move(p: Pt): void; remove(): void } | null = null, dragging = false
  const place = (): Pt | null => (map.partyMarker && !tools.active ? map.partyMarker : null)
  /** 被吸中的点走统一的「临时聚焦」；右栏「在：…」实时回显。at 空 = 取消。 */
  function showSnap(at?: string): void {
    const on = !!at && map.featureItems.markers.some((x) => x.key === at)
    hoverRow.snap = on ? at : null
    pin?.el.classList.toggle('is-snapped', on)
  }
  const candidate = (p: Pt, free: boolean) => snapPlace(map.featureItems.markers, p, scale(), free)
  const settle = (p: Pt, at: string | undefined, what: string): void => { try { map.placeParty(p, at) } catch (e) { toast.push('error', `没能${what}：${said(e)}`) } }
  function syncPin(): void {
    const p = place()
    if (!p) { pin?.remove(); pin = null; showSnap(); return }
    if (dragging) return
    if (pin) pin.move(p)
    else {
      const el = pinElement(), at = pinned(stage, el, p, [-PIN_W / 2, -PIN_H])
      pin = { el, ...at }
      draggable(stage, el, {
        where: () => place() ?? p, enabled: () => !map.readOnly && !tools.placing,
        tap: () => { map.clearSelection(); map.select('party', map.focused.who) },
        start: () => { dragging = true; el.classList.add('is-lifted') },
        move: (q, e) => { const s = candidate(q, e.altKey); at.move(s.at ? s.point : q); map.dragPreview = { point: s.point, ...(s.at ? { at: s.at } : {}) }; showSnap(s.at) },
        end: (q, e, cancelled) => { const s = candidate(q, e.altKey); dragging = false; showSnap(); map.dragPreview = null; el.classList.remove('is-lifted'); if (!cancelled) settle(s.point, s.at, '移动队伍'); syncPin() }, // 成功 = 已是新位置；失败 = 弹回原处
      })
    }
    pin.el.classList.toggle('is-selected', map.selected?.kind === 'party')
    pin.el.classList.toggle('is-readonly', map.readOnly)
  }

  // ───────── 附近半径参考圈 ─────────
  function syncRing(): void {
    ring.clear()
    const p = place(), w = map.current?.width ?? 0, live = map.adjusting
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
  /** 图里哪些点得到：只有标出的地点，并且在左栏勾着（左栏里没有这一层的老图不管勾）。散字（标题、比例尺、一个个字母）、只分层用的组不算东西，点到等于点空地。 */
  function svgOk(): (x: SvgEntity) => boolean { const listed = map.sceneLayers.some((l) => l.meta?.paintedByBase); return (x) => !!x.place && (!listed || map.svgObjectOf(x.id) !== null) }
  function onClick(e: Pointer): void {
    if (tools.active || map.guide?.pick) return // 工具和「点图放下」的引导自己接管
    const p = stage.pointOf(e), k = scale()
    if (map.local?.ui.picking) {
      if (map.pickRequest) { map.acceptPick(p, 1 / k); return }
      const s = candidate(p, e.originalEvent.altKey)
      settle(s.point, s.at, '放置')
      return
    }
    map.closeOverlap()
    // 这个位置命中的全部东西，最该选的在前（tool-select.ts hitStack）> SVG 实体 > 图块。叠选卡只在点（或线）这一档有 ≥ 2 个时弹；Alt + 点击 = 选当前选中对象下面的那一个
    const stack = hitStack(map.featureItems, p, k, touch(e)), svgHit = map.svgIndex?.hit(p.x, p.y, svgOk()), mine = svgHit ? map.svgObjectOf(svgHit.id) : null
    // 这个图形是左栏里的一个地点（或它的港口、名字标签）：当那个对象选；不是才当普通图形
    if (mine && !stack.markers.includes(mine) && !stack.lines.includes(mine) && !stack.regions.includes(mine)) { stack.markers.push(mine); stack.order.unshift(mine) }
    const svg = mine ? null : svgHit
    const order: Array<{ kind: 'feature' | 'svg' | 'tile'; id: string }> = [
      ...stack.order.map((id) => ({ kind: 'feature' as const, id })), ...(svg ? [{ kind: 'svg' as const, id: svg.id }] : []), ...map.sceneTilesAtPoint(p).map((id) => ({ kind: 'tile' as const, id }))]
    const tier = e.originalEvent.altKey ? null : overlapTier(stack)
    if (tier) { map.overlapCard = { at: { x: e.pixel[0]!, y: e.pixel[1]! }, keys: tier }; return }
    const cur = e.originalEvent.altKey && map.selected && map.selected.kind !== 'party' ? order.findIndex((o) => o.id === map.selected!.id) : -1
    const hit = order[cur >= 0 ? Math.min(order.length - 1, cur + 1) : 0], h = hit?.kind === 'feature' ? map.featureAt(hit.id) : null
    if (h) map.select(selectKindOf(h.layer), hit!.id)
    else if (hit && hit.kind !== 'feature') map.select(hit.kind, hit.id)
    else if (map.selected) map.clearSelection()
  }
  function onDouble(e: Pointer): void {
    if (tools.active === 'measure' || tools.active === 'draw' || map.local?.ui.picking) return
    const p = stage.pointOf(e), key = tools.active ? null : hitFeature(map.featureItems, p, scale(), touch(e)), h = key ? map.featureAt(key) : null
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
    point(!tools.active && !map.local?.ui.picking ? hitMarker(map.featureItems, p, scale(), touch(e))?.key ?? null : null)
    showSnap(picking ? candidate(p, e.originalEvent.altKey).at : undefined)
  }
  const onLeave = (): void => { if (!dragging) showSnap(); point(null) }
  const offs = [stage.onClick(onClick), stage.onDouble(onDouble)]
  stage.map.on('pointermove', onMove)
  stage.host.addEventListener('pointerleave', onLeave)

  scope.run(() => {
    watchEffect(() => { root.classList.toggle('is-placing', tools.placing && !map.pickRequest); root.classList.toggle('is-placing-pick', tools.placing && !!map.pickRequest) })
    watch(() => [map.partyMarker, map.selected, tools.active, map.readOnly, tools.placing, map.current?._id, map.level?._id], syncPin, { immediate: true, flush: 'post' })
    watch(() => [map.partyMarker, tools.active, map.radius, map.adjusting, map.fadeRing, map.cellPx, map.current?._id], syncRing, { immediate: true, flush: 'post' })
    // 参考圈一直留到选中别的或切图
    watch(() => map.current?._id, () => { map.adjusting = false; map.fadeRing = false; map.radiusPreview = null })
    watch(() => map.selected, (s) => { if (s && s.kind !== 'party') map.fadeRing = false })
  })
  return { destroy() {
    scope.stop(); offs.forEach((f) => f()); stage.map.un('pointermove', onMove); stage.host.removeEventListener('pointerleave', onLeave)
    pin?.remove(); pin = null; hoverRow.snap = null; hoverRow.cv = null; ring.destroy(); root.classList.remove('is-placing', 'is-placing-pick')
  } }
}
