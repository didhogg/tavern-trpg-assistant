import L from 'leaflet'
import { effectScope, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import type { MapCanvasCtx } from '../shell'
import { useImageSrc } from '../../kit/use-image'
import type { Subject, Point } from '../../../core/map/positions'
import { reportError } from '../actions'

const pinIcon = L.divIcon({ className: 'map-pin', html: '<svg viewBox="0 0 24 34" aria-hidden="true"><path d="M12 1C6.5 1 2 5.5 2 11c0 7.6 10 22 10 22s10-14.4 10-22c0-5.5-4.5-10-10-10Z"/><circle cx="12" cy="11" r="3.4"/></svg>', iconSize: [24, 34], iconAnchor: [12, 33] })

function stamp(subject: Subject) {
  if (!subject.members.length) return pinIcon
  const faces = document.createElement('div')
  faces.className = 'map-faces'
  for (const person of subject.members.slice(0, 3)) {
    const face = document.createElement('span')
    face.textContent = person.name.slice(0, 1)
    faces.append(face)
    const src = useImageSrc(() => person.img)
    watch(src, url => {
      if (!url) return
      const img = new Image()
      img.alt = ''
      img.onload = () => face.replaceChildren(img)
      img.src = url
    }, { immediate: true })
  }
  const label = document.createElement('b')
  label.className = subject.members.length > 1 ? 'map-count' : 'map-person-name'
  label.textContent = subject.members.length > 1 ? String(subject.members.length) : subject.name
  faces.append(label)
  return L.divIcon({ className: 'map-pin map-stamp', html: faces, iconSize: [36, 36], iconAnchor: [18, 18] })
}

// tavern-map nearestMarkerAt：按屏幕距离吸附，不随缩放改变手感。
export function mountPositions({ map, proj }: MapCanvasCtx) {
  const store = useMapStore()
  const toast = useToastStore()
  const scope = effectScope()
  const screen = (p: Point) => map.latLngToContainerPoint(proj.toLatLng(p.x, p.y))
  const scale = () => Math.abs(proj.toPixel(map.containerPointToLatLng([1, 0])).x - proj.toPixel(map.containerPointToLatLng([0, 0])).x)
  const zoom = () => { store.sceneScale = scale() }
  zoom()
  map.on('zoom', zoom)
  function nearestMarkerAt(p: L.Point) {
    let best
    let distance = 18
    for (const marker of store.featureItems.markers) {
      const d = p.distanceTo(screen(marker))
      if (d < distance) { best = marker; distance = d }
    }
    return best
  }

  function mountStamp(subject: Subject, point: Point) {
    const who = subject.who
    const start = proj.toLatLng(point.x, point.y)
    const pin = L.marker(start, { icon: stamp(subject), title: subject.name, bubblingMouseEvents: false }).addTo(map)
    const el = pin.getElement()!
    el.dataset.who = who
    const selected = () => store.selected?.kind === 'party' && store.selected.id === who
    const enabled = () => !store.ui?.picking && !store.ui?.tool && !store.readOnly
    const draggable = () => enabled() && (subject.members.length > 0 || selected())
    watch(() => [selected(), draggable(), store.focused.who, store.ui?.picking, store.ui?.tool], () => {
      el.classList.toggle('map-pin--selected', selected())
      el.classList.toggle('map-pin--draggable', draggable())
      el.classList.toggle('map-stamp--focused', store.focused.who === who)
      // 放位置、用工具时图章照常显示，但点和拖都穿透给画布（P8-3 A2：工具激活时图章不抢点击、不能拖）
      el.style.pointerEvents = store.ui?.picking || store.ui?.tool ? 'none' : ''
    }, { immediate: true })
    let drag: { id: number; x: number; y: number; origin: L.Point; moved: boolean } | null = null
    let touch = false
    const choose = () => { store.choose(who); store.select('party', who) }
    pin.on('click', e => {
      L.DomEvent.stopPropagation(e)
      if (store.ui?.picking) return
      choose()
      if (touch && enabled()) store.startPicking()
    })
    el.onpointerdown = e => {
      touch = e.pointerType === 'touch'
      if (touch || !draggable() || drag || e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, origin: screen(point), moved: false }
      if (e.isTrusted) el.setPointerCapture(e.pointerId)
      el.classList.add('map-pin--dragging')
    }
    function target(e: PointerEvent, d: NonNullable<typeof drag>) {
      const loc = d.origin.add([e.clientX - d.x, e.clientY - d.y])
      const hit = store.local?.snapPlaces && !e.altKey ? nearestMarkerAt(loc) : undefined
      return { hit, ll: hit ? proj.toLatLng(hit.x, hit.y) : map.containerPointToLatLng(loc) }
    }
    el.onpointermove = e => {
      if (!drag || e.pointerId !== drag.id) return
      if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 3) return
      drag.moved = true
      const { hit, ll } = target(e, drag)
      pin.setLatLng(ll)
      if (hit) el.dataset.snap = hit.name
      else delete el.dataset.snap
    }
    const finish = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return
      const d = drag
      drag = null
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
      el.classList.remove('map-pin--dragging')
      delete el.dataset.snap
      if (!d.moved) return
      pin.setLatLng(start)
      if (e.type !== 'pointerup' || !enabled()) return
      const { hit, ll } = target(e, d)
      try {
        store.placeParty(hit ?? proj.toPixel(ll), hit?.key, who)
        choose()
        map.getContainer().focus({ preventScroll: true })
        if (hit) toast.push('info', subject.name + '在「' + hit.name + '」')
      } catch (error) { reportError(error, '移动位置没成功') }
    }
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = finish
    return pin
  }

  scope.run(() => {
    watch(() => store.onMap, (subjects, _, cleanup) => {
      const pins = effectScope()
      const markers = pins.run(() => subjects.map(s => mountStamp(s, s.position!.point!)))!
      cleanup(() => { pins.stop(); markers.forEach(pin => pin.remove()) })
    }, { immediate: true })
    // 半径以图宽为单位，在投影后按屏幕像素画圆。
    watch(() => [store.partyMarker, store.ringVisible, store.radius, store.sceneScale] as const, ([p, visible, radius, ratio], _, cleanup) => {
      if (!p || !visible) return
      const size = 2 * (store.current?.width ?? 0) * radius / ratio
      const icon = L.divIcon({ className: 'map-radius', iconSize: [size, size] })
      const ring = L.marker(proj.toLatLng(p.x, p.y), { icon, interactive: false, keyboard: false, pane: 'overlayPane' }).addTo(map)
      cleanup(() => ring.remove())
    }, { immediate: true })
    watch(() => store.fadeRing, fade => {
      map.getContainer().classList.toggle('map-fade-ring', fade)
    }, { immediate: true })
  })
  return { dispose() { scope.stop(); map.off('zoom', zoom) } }
}
