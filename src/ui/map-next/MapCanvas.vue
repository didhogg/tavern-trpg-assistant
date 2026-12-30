<script setup lang="ts">
import type { BorrowedUrl } from '../../core/files/asset-urls'
// 画布宿主（规划 §4.9）：把 canvas/ 里的各层装到一起，管镜头（适应窗口、恢复上次、居中）和对外接口。画什么、怎么画都在 canvas/ 各文件里。
//   入参 scene、level；事件 zoom、phase；暴露 zoomIn、zoomOut、fit。
import { dimPins, litPins } from './lit-pins'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { foundryIconUrl, isFoundryIcon } from '../../core/assets/builtin/foundry-icons'
import { baseOf } from '../../core/map/base'
import type { LevelData, SceneData } from '../../core/map/data'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import { openAddMap } from './add-map'
import { useBase, type Phase } from './canvas/base'
import { featureLayer, type FeatureLayer } from './canvas/feature-layer'
import { createIconImages } from './canvas/icon-images'
import { labelLayer } from './canvas/label-layer'
import { partyLayer, PIN_H, PIN_W } from './canvas/party-layer'
import { wallLayer } from './canvas/wall-layer'
import { lightEditLayer } from './canvas/light-edit'
import { stairLayer } from './canvas/stair-layer'
import { rulerLayer } from './canvas/ruler-layer'
import { terrainLayer } from './canvas/terrain-layer'
import { scenePins, stackedTiles, underLayer, type SceneTilesLayer } from './canvas/scene-layer'
import { objectLayer, type ObjectLayer } from './canvas/object-layer'
import { hitObjects, needsLight, sameLighting, tileLayerList, underPictures, type SceneLightingFacts } from '../../core/map/scene-view'
import { cardKeys, hitsAt } from './canvas/hits'
import { selectLayer } from './canvas/select-layer'
import { createStage, type Pointer, type Screen, type Stage } from './canvas/stage'
import { tokenLayer } from './canvas/token-layer'
import { useMapTokensStore } from '../../stores/map-tokens'
import { toolsLayer } from './canvas/tools-layer'
import { labelMode } from './label-mode'
import type { LightLayer } from './canvas/light-layer'
import { sightLayer, type SightLayer } from './canvas/sight-layer'
import { armed } from './token/placing'
import { useMapSightStore } from '../../stores/map-sight'
import { paintMemory, useMapExploredStore } from '../../stores/map-explored'
import type { Sight } from '../../core/map/vendor/atlas-lighting/app/vision/sight'
import { envPreview } from './env-preview'
import { lightBlocked, lightKey, lightPrefs, lightScene, lightState, type LightQuality } from './local-prefs'
import { useMapNav } from './nav'
import { openSettings } from './open-settings'
import OverlapCard from './OverlapCard.vue'
import MapWriteMenu from './MapWriteMenu.vue'
import { focusKey, hoverRow } from './party-hover'
import { useMapTools } from './tools'
import { usePickOnMap } from './map-pick'
import { colorMap, type Extent } from './vector'

const props = defineProps<{ scene: SceneData; level: LevelData }>()
const emit = defineEmits<{ zoom: [state: { factor: number; canIn: boolean; canOut: boolean }]; phase: [p: Phase] }>()
const sight = useMapSightStore()
const explored = useMapExploredStore()
const map = useMapStore(), ui = useUiStore(), app = useAppStore(), nav = useMapNav(), tools = useMapTools(), toast = useToastStore()
const picks = usePickOnMap()
const host = ref<HTMLElement | null>(null), rootEl = ref<HTMLElement | null>(null), tip = ref<{ x: number; y: number; text: string } | null>(null)
const phase = ref<Phase>('loading'), iconTick = ref(0)
let stage: Stage | null = null, feats: FeatureLayer | null = null, labels: { refresh(): void } | null = null, tiles: SceneTilesLayer | null = null, pins: ReturnType<typeof scenePins> | null = null, objects: ObjectLayer | null = null
const parts: Array<{ destroy(): void }> = []

const sceneId = computed(() => props.scene._id)
const kept = computed(() => map.sceneLayers.reduce((n, l) => n + l.features.length, 0))
const hasVector = computed(() => { const i = map.featureItems; return i.regions.length + i.streets.length + i.markers.length > 0 })

// ───────── 镜头 ─────────
let home: { box: Extent; margin: number } | null = null, viewSet = false, saveTimer: ReturnType<typeof setTimeout> | undefined, refits: Array<ReturnType<typeof setTimeout>> = []
/** 用户自己动过镜头：没动过时容器大小变了（侧栏收放）就重新适应窗口，不然图会偏到一边。 */
let touched = false
const camera = (): { x: number; y: number; zoom: number } | null => { if (!stage || !viewSet) return null; const c = stage.center(); return { x: Math.round(c.x * 100) / 100, y: Math.round(c.y * 100) / 100, zoom: Math.round(stage.zoom() * 1000) / 1000 } }
const fit = (animate = true): void => { if (stage && home) stage.fit(home.box, home.margin, animate) }
const step = (by: number): void => { touched = true; if (stage) stage.moveTo({ zoom: stage.zoom() + by }) }
const zoomIn = (): void => step(0.5), zoomOut = (): void => step(-0.5)
defineExpose({ zoomIn, zoomOut, fit })
function report(): void { if (stage) emit('zoom', { factor: 2 ** stage.zoom(), canIn: stage.zoom() < stage.maxZoom() - 1e-6, canOut: stage.zoom() > stage.minZoom() + 1e-6 }) }
function onRest(): void {
  report()
  if (!stage || !viewSet) return
  const c = stage.center()
  if (rootEl.value) rootEl.value.dataset.view = `${Math.round(c.x * 10) / 10},${Math.round(c.y * 10) / 10},${Math.round(stage.zoom() * 100) / 100}`
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { const cam = camera(); if (cam && map.local) map.local.cameras[sceneId.value] = cam }, 250)
}
/** 第一次（或没有要保留的视角）：恢复上次镜头，没有就适应窗口；换层 keep = 保持中心和缩放。 */
let holdCorner = false, holding: ReturnType<typeof setTimeout> | undefined
watch(() => !useMapTools().active && (!!useMapTokensStore().selected || useMapTokensStore().members.length >= 2), () => { holdCorner = true; clearTimeout(holding); holding = setTimeout(() => { holdCorner = false }, 400) }, { flush: 'pre' })
function setHome(box: Extent, margin: number, keep: boolean, range?: (fit: number) => { min: number; max: number }): void {
  if (!stage) return
  stage.map.updateSize() // 先认到容器真实尺寸，再算适应窗口
  home = { box, margin }
  const fz = stage.zoomFor(box, margin)
  stage.limit(box, range?.(fz) ?? { min: fz - 3, max: fz + 7 })
  if (!(keep && viewSet)) {
    const cam = map.local?.cameras[sceneId.value]
    touched = !!cam && Number.isFinite(cam.zoom)
    if (touched) stage.moveTo({ center: cam!, zoom: cam!.zoom }, false); else fit(false)
    viewSet = true
  }
  report(); takeFocus(); takeLit()
}
/** 版面还在变（侧栏刚收放、弹窗刚关）时适应窗口会偏：没动过镜头的话，等一下再适应一次。 */
const refitSoon = (): void => { refits.push(...[120, 600].map((ms) => setTimeout(() => { if (!touched) fit(false) }, ms))) }
function setPhase(p: Phase): void {
  phase.value = p; emit('phase', p)
  // 读底图失败的层记到导航里：左栏树的 [!] 小窗据此说明原因
  if (p === 'file-missing' || p === 'net-failed') nav.setFailure(props.scene._id, props.level._id, p)
  else if (p === 'ready' || p === 'unsupported') nav.setFailure(props.scene._id, props.level._id, null)
}
const base = useBase(() => stage, { scene: () => props.scene, level: () => props.level, root: () => rootEl.value, setPhase, setHome, draw: () => draw(), refitSoon })
const { slow, notice, attribution, blurHint, videoUi, videoToggle, load } = base

// ───────── 内容 ─────────
const icons = createIconImages((src) => app.svc().assets.url(src), () => { iconTick.value++; drawFeatures(); drawObjects() })
watch(() => props.scene._id, () => icons.clear())
/** 下面有底图时，导入的线和面只轻轻描一下；手画的照常。没有底图的画布上，数据就是全部内容，也照常画。 */
const quietLayers = (): ReadonlySet<string> => new Set(baseOf(props.level).kind === 'image' || map.basesOn(props.scene._id, props.level._id).length > 0 ? map.sceneLayers.filter((l) => l.origin?.type === 'source').map((l) => l.id) : [])
function drawFeatures(): void { feats?.draw(map.featureItems, colorMap(map.sceneLayers), { w: props.scene.width ?? 0, h: props.scene.height ?? 0 }, quietLayers()); labels?.refresh() }
function draw(): void { syncUnder(); syncTiles(); syncPins(); drawFeatures(); drawObjects(); syncLight() }
/** 光影层：这一层要叠光、开着、这台设备画得出来才有。画布和引擎按需加载，晚到的结果作废。 */
let light: LightLayer | null = null, lightLevel: LightQuality | null = null, lightSig = '', lightFacts: SceneLightingFacts | null = null, lightSeq = 0
/** 看得见地图才跑光影：收起插件窗口、切到别的页就停，回来再接着。 */
const seen = computed(() => ui.windowOpen && ui.page === 'map')
watch(seen, (on) => light?.run(on))
function dropLight(): void { lightSeq++; light?.destroy(); light = null; lightLevel = null; lightSig = ''; lightFacts = null; lightSight = null }
/** 限知的遮盖：显卡光影正画着同一份视野时收起来，别的时候（没建好、关了、画不出、不需要光）靠它。 */
let fog: SightLayer | null = null, lightSight: Sight | null = null
const tokensStore = useMapTokensStore()
const placingTeam = computed(() => !!armed.value)
// 限知下画第一面墙，迷雾跟着默认打开、画面一黑：说一声，给回去接着画的路
watch([() => map.current?._id, () => map.level?._id, () => map.fogNow], ([scene, level, now], [scene0, level0, was]) => {
  if (now && !was && scene === scene0 && level === level0 && tools.active === 'draw' && map.local?.sight === 'limited') toast.push('info', '迷雾已打开', { actions: [{ label: '切到全知', run: () => { map.setSight('full') } }] })
})
/** 走现成的“点一下图放下”。 */
function placeTeam(): void {
  const team = tokensStore.teams.find((t) => t.who === map.focused.who) ?? tokensStore.teams[0]
  if (team) armed.value = { label: team.name, size: 1, run: (at) => tokensStore.placeTeamAt(team.who, at) }
}
function cover(): void {
  const view = sight.view, entry = explored.current
  // 全知下拿着迷雾工具：没探过的盖半透明
  const veil = !view && explored.editing && map.fogNow // 关掉迷雾，盖层也跟着没，看得出开关起作用
  fog?.veil(veil ? sight.bounds : null, veil ? memoryNow() : null)
  if (!view) { fog?.set(null); fog?.lid(null); return }
  if (entry && !entry.loaded) { fog?.set(view, undefined); fog?.lid(view, undefined); return } // 记忆没读好：全黑
  const memory = memoryNow()
  fog?.set(lightSight && lightSight === view.sight ? null : view, memory)
  fog?.lid(view, memory)
}
/** 探索记忆画成画布（两层画面都用它）；只在记忆变了时重画。 */
let memoryCanvas: HTMLCanvasElement | null = null, memoryKey = '', memoryVersion = 0
function memoryNow(): { canvas: HTMLCanvasElement; version: number } | null {
  const entry = explored.current
  if (!entry?.loaded) return null
  const key = `${entry.key}|${explored.tick}`
  if (key !== memoryKey) {
    if (memoryKey.split('|').slice(0, -1).join('|') !== entry.key) memoryCanvas = document.createElement('canvas')
    memoryKey = key; memoryVersion++; paintMemory(memoryCanvas!, entry.memory)
  }
  return { canvas: memoryCanvas!, version: memoryVersion }
}
/** 撑不住：降一档再来；流畅也不行就没光。用户选的画质不改。 */
function lightFailed(error: unknown): void {
  console.warn('[trpg-assistant] 光影画不出来', error)
  const at = lightLevel
  dropLight()
  if (at === 'high' || at === 'balanced') { lightState.lowered = at === 'high' ? 'balanced' : 'saver'; toast.push('info', `这张图太大，已改用${lightState.lowered === 'balanced' ? '均衡' : '流畅'}画质`) }
  else lightState.failed = sceneId.value // 只关这一张，换图再试
  syncLight()
}
function syncLight(): void {
  if (!stage) return
  cover()
  lightScene(sceneId.value)
  const saved = map.sceneObjects.lighting
  // 正拖着暗度、挑着颜色：先按预览画
  const facts = saved && (envPreview.darkness !== null || envPreview.color) ? { ...saved, ...(envPreview.darkness !== null ? { darkness: envPreview.darkness } : {}), ...(envPreview.color ? { ambientColor: envPreview.color } : {}) } : saved
  if (!facts || !needsLight(facts) || !lightPrefs[lightKey(facts)] || lightBlocked(sceneId.value)) { dropLight(); cover(); return }
  const level = lightState.lowered ?? lightPrefs.quality, seeing = sight.view && !sight.ignoreLight ? sight.view.sight : null
  const picture = rootEl.value?.querySelector<HTMLImageElement | HTMLVideoElement>('.mn-basepic') ?? null
  const flicker = level !== 'saver' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const memory = seeing ? memoryNow() : null
  const show = { facts, sight: seeing, flicker, picture, memory }
  const sig = `${!!seeing}|${flicker}|${picture?.currentSrc ?? ''}|${memory?.version ?? ''}`
  if (lightLevel !== level) {
    dropLight()
    lightLevel = level
    const mine = lightSeq, at = stage
    void import('./canvas/light-layer').then((m) => m.lightLayer(at, level, (e) => { if (mine === lightSeq) lightFailed(e) }, () => mine === lightSeq)).then((made) => {
      if (!made) return
      if (mine !== lightSeq) { made.destroy(); return }
      light = made; lightSig = ''; lightFacts = null; made.run(seen.value); syncLight()
    }).catch((e) => {
      if (mine !== lightSeq) return
      // 设备本身画不了：直接灰，不降档、不弹提示
      if (e instanceof Error && e.name === 'LightDeviceError') { console.warn('[trpg-assistant] 这台设备画不出光影', e); dropLight(); lightState.unsupported = true } else lightFailed(e)
    })
    return
  }
  if (!light || (sig === lightSig && seeing === lightSight && sameLighting(facts, lightFacts))) return
  lightSig = sig; lightFacts = facts; lightSight = seeing
  light.show(show)
  cover()
}
/** 场景里的贴图地址：只认本机存下的和网页链接；原来指着别处世界里的文件 = 读不到。 */
/** 画布上用到的图按图借一次，画布卸载时还。 */
const lent = new Map<string, BorrowedUrl>()
let gone = false
const assetUrl = (src: string): Promise<string | null> => {
  if (!gone && isFoundryIcon(src)) return foundryIconUrl(src) // Foundry 自带图标：用相近的代替
  if (gone || !/^(trpg-asset\/|https?:|data:|blob:)/.test(src)) return Promise.resolve(null)
  let l = lent.get(src)
  if (!l) { l = app.svc().assets.borrow(src); lent.set(src, l) }
  return l.url
}
/** 选中的物件没勾着也临时画出来（不改勾选）；限知下看不见的本来就不在结果里。 */
const pickedObject = (): string | null => map.pickedThing
function drawObjects(): void {
  const v = map.sceneObjects, key = pickedObject(), picked = v.items.find((i) => i.key === key)
  // 左栏点名字选中的：没画着的临时亮出来（墙段连线和门标一起）
  const held = picked && (picked.shape.type === 'segment' ? picked.line === false && !picked.badge : !picked.checked) ? [{ ...picked, ...(picked.shape.type === 'segment' ? { line: true } : {}) }] : []
  objects?.draw([...v.paint.filter((i) => !held.length || i.key !== key), ...held].filter((i) => i.collection !== 'tiles' && !i.pinned && !map.sensed.has(i.key)), key); labels?.refresh()
}
/** 场景图块：图块和贴图都没变，只是位置、大小变了就地更新；限知下秘密的不画；左栏「图块」取消勾选只留前景。 */
let tilesSig = '', missTimer: ReturnType<typeof setTimeout> | undefined
function dropTiles(): void { clearTimeout(missTimer); tiles?.destroy(); tiles = null; tilesSig = ''; map.sceneMissing = { tiles: 0, srcs: [] } }
let under: { destroy(): void } | null = null, underSig = ''
function syncUnder(): void {
  if (!stage) return
  const list = underPictures(props.scene, props.level._id), sig = list.map((p) => `${p.level}:${p.src}`).join()
  if (sig === underSig) return
  underSig = sig; under?.destroy(); under = list.length ? underLayer(stage, list, assetUrl) : null
}
function syncTiles(): void {
  if (!stage) return
  const limited = map.local?.sight === 'limited', list = tileLayerList(props.scene, map.sceneObjects.items, limited)
  const sig = `${props.level._id}|${limited}|${list.map((t) => `${t.id}:${t.src}:${!!t.head}`).join(',')}`
  if (sig === tilesSig && tiles) { tiles.update(list); tiles.under(sight.walkers); return }
  dropTiles()
  if (!list.length) return
  tilesSig = sig
  const mine = tiles = stackedTiles(stage, list, { level: props.level._id, limited, resolve: assetUrl })
  mine.select(map.selected?.kind === 'tile' ? map.selected.id : null)
  mine.under(sight.walkers)
  missTimer = setTimeout(() => { const m = mine.missing(); if (tiles !== mine || !m.tiles) return; map.sceneMissing = m; notice.value = `这个场景有 ${m.tiles} 个图块的贴图读不到（${m.srcs.length} 种），画成虚线框，其余照常显示。` }, 1500)
}
/** 来源带来的图钉也要写名字（画布上由场景物件那一层画）：名字用名单里的，各处一样。 */
function sourcePins(): typeof map.objectItems.markers {
  const names = new Map(map.sceneObjects.paint.map((i) => [i.key, i.name]))
  return map.objectItems.markers.map((m) => ({ ...m, name: names.get(`notes:${m.id}`) ?? m.name }))
}
/** 图钉也照场景物件的勾选画；选中的没勾着也临时画出来。 */
function shownPins(): ReturnType<typeof map.pinsOf> {
  const on = new Set(map.sceneObjects.paint.filter((i) => i.pinned).map((i) => i.id)), picked = map.selected?.kind === 'pin' ? map.selected.id : null
  return map.pinsOf(sceneId.value).filter((p) => on.has(p.id) || p.id === picked || (litPins.value?.scene === sceneId.value && litPins.value.ids.has(p.id)))
}
function syncPins(): void { pins?.update(shownPins().map((p) => ({ id: p.id, x: p.x, y: p.y, name: p.name, gone: p.gone })), map.selected?.kind === 'pin' ? map.selected.id : null, !map.readOnly && !picks.on.value, litPins.value?.scene === sceneId.value ? litPins.value.ids : undefined) }
/** 从笔记来看它的几个图钉：画面挪到把它们都放得下，只挪一次。 */
function takeLit(): void {
  const l = litPins.value
  if (!stage || !viewSet || !l || l.seen || l.scene !== sceneId.value) return
  const at = map.pinsOf(l.scene, { imported: true }).filter((p) => l.ids.has(p.id))
  if (!at.length) return
  l.seen = true; touched = true
  tools.bridge?.reveal({ x0: Math.min(...at.map((p) => p.x)), y0: Math.min(...at.map((p) => p.y)), x1: Math.max(...at.map((p) => p.x)), y1: Math.max(...at.map((p) => p.y)) }, { top: 70, left: 60, bottom: 60, right: 60 })
}
/** 拖完松手：写新位置，提示条 [撤销] 搬回原位；写不成说明原因，图钉弹回。 */
async function movePin(id: string, at: { x: number; y: number }): Promise<boolean> {
  const scene = sceneId.value, was = map.pinsOf(scene).find((p) => p.id === id), said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
  try { await map.movePin(scene, id, at) } catch (e) { toast.push('error', `没能搬动图钉：${said(e)}`); return false }
  if (was) toast.push('undo', '图钉已搬动', { undo: () => { void map.movePin(scene, id, { x: was.x, y: was.y }).catch((e: unknown) => toast.push('error', `没能撤销：${said(e)}`)) } })
  return true
}
/** 标签要绕开的屏幕外框：聚合圆和队伍图钉。 */
function blocked(s: Screen): Array<{ minX: number; minY: number; maxX: number; maxY: number }> {
  const at = (p: { x: number; y: number }): [number, number] => [s.ox + p.x * s.k, s.oy + p.y * s.k], out = (feats?.bubbles() ?? []).map((b) => { const [x, y] = at(b), r = b.d / 2; return { minX: x - r, minY: y - r, maxX: x + r, maxY: y + r } })
  if (map.partyMarker) { const [x, y] = at(map.partyMarker); out.push({ minX: x - PIN_W / 2, minY: y - PIN_H, maxX: x + PIN_W / 2, maxY: y }) }
  return out
}
// 悬停：80 毫秒后线和面描粗一点，180 毫秒后出名牌；移开立刻还原
let hoverTimers: Array<ReturnType<typeof setTimeout>> = [], hovered: unknown = null, hoverFrame = 0
function unhover(): void { cancelAnimationFrame(hoverFrame); hoverFrame = 0; hoverTimers.forEach(clearTimeout); hovered = null; hoverRow.thing = null; tip.value = null; feats?.emphasize(null); if (host.value) host.value.style.cursor = '' }
function onHover(e0: unknown): void {
  const e = e0 as Pointer, [x, y] = e.pixel as [number, number]
  if (e.dragging) { unhover(); return }
  if (!hoverFrame) hoverFrame = requestAnimationFrame(() => {
    hoverFrame = 0
    const s = stage!.screen(), pin = { x: (x - s.ox) / s.k, y: (y - s.oy) / s.k }, over = feats?.at({ x, y }) ?? null
    const thing = over || !map.knownAt(pin) ? null : hitObjects(map.sceneObjects.paint.filter((i) => i.category === 'token' || (i.category === 'pin' && !i.pinned)), pin.x, pin.y, 8 / s.k)[0]
    const got = over ?? (thing ? { feature: thing.key as unknown, name: thing.name, cluster: undefined } : null)
    if ((got?.feature ?? null) === hovered) return
    unhover()
    hovered = got?.feature ?? null
    hoverRow.thing = thing?.key ?? null // 指到来源图钉：房间一起亮；指到棋子：写名字和血条
    if (!got) return
    if (got.cluster !== undefined && host.value) host.value.style.cursor = 'pointer'
    hoverTimers = [setTimeout(() => { if (over) feats?.emphasize(over.feature) }, 80), setTimeout(() => { if (got.name && thing?.category !== 'token') tip.value = { x, y, text: got.name } }, 180)]
  })
}

let labelTimer: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (!host.value || !rootEl.value) return
  const s = stage = createStage(host.value, () => !tools.active), root = rootEl.value
  const f = feats = featureLayer(s, icons, () => labels?.refresh(), (key) => !map.isBehind(key))
  s.onClick((e) => { if (tools.active || map.local?.ui.picking) return false; const [x, y] = e.pixel as [number, number], c = f.at({ x, y }); if (c?.cluster === undefined) return false; f.expand(c.cluster, s.pointOf(e)); return true }) // 数字圆：点一下放大拆开；正在放队伍、测距、画图时不拦，这一下是给它们的
  const l = labels = labelLayer(s, { mode: () => labelMode.value, items: () => map.featureItems, points: () => [...f.points(), ...sourcePins()], blocked, hover: focusKey, selected: () => map.paneOf(map.selected)?.id ?? null,
    onDraw: (p) => { clearTimeout(labelTimer); labelTimer = setTimeout(() => { root.dataset.labels = JSON.stringify(p.map((x) => [x.kind, x.text, Math.round(x.x), Math.round(x.y), ...(x.px ? [x.px, x.color ?? ''] : [])])) }, 200) } }) // 走查看字用，停下来才写
  objects = objectLayer(s, { resolve: assetUrl, icons })
  parts.push(objects)
  const p = pins = scenePins(s, { onSelect: (id) => {
    if (picks.on.value) { picks.thing(`notes:${id}`); return }
    // 图钉下面还叠着别的东西：和别处一样出「这里有几个」
    const at = map.pinsOf(sceneId.value).find((x) => x.id === id), keys = at ? cardKeys(hitsAt(map, at, s.screen().k).order, null) : null
    if (at && keys) { const px = s.toScreen(at); map.overlapCard = { at: { x: px.x, y: px.y }, keys }; return }
    map.openThing(`notes:${id}`)
  }, onMove: movePin })
  fog = sightLayer(s)
  parts.push(rulerLayer(stage), fog)
  parts.push(toolsLayer(s, root, () => tiles, icons, () => iconTick.value, () => { touched = true }), partyLayer(s, root), tokenLayer(s, root), selectLayer(s), wallLayer(s), lightEditLayer(s), stairLayer(s), terrainLayer(s), l, p, f)
  s.onMove(report); s.onMove(() => { tip.value = null }); s.onRest(onRest); s.onWheel(() => { touched = true })
  s.map.on('pointerdrag', () => { touched = true })
  s.map.on('pointermove', onHover)
  host.value.addEventListener('pointerleave', unhover)
  // 棋子快捷栏出来、收起时画布变高矮：画面左上角对着的地图位置不动；会盖住选中的棋子才往上推（P8-6A）
  // OpenLayers 自己也在看尺寸、比这里先认到新的高度，所以旧高度要自己记着
  let was = { w: host.value.clientWidth, h: host.value.clientHeight }
  const ro = new ResizeObserver(() => {
    const before = was
    s.map.updateSize()
    was = { w: host.value?.clientWidth ?? before.w, h: host.value?.clientHeight ?? before.h }
    if (holdCorner && viewSet) {
      const { k, ox, oy, w, h } = s.screen(), mid = { x: (w / 2 - ox) / k, y: (h / 2 - oy) / k }
      const corner = { x: mid.x - before.w / 2 / k, y: mid.y - before.h / 2 / k }
      const shape = map.sceneObjects.items.find((i) => i.key === map.pickedThing)?.shape
      const below = shape?.type === 'rect' ? Math.max(0, shape.y + shape.height + 12 / k - (corner.y + h / k)) : 0
      s.moveTo({ center: { x: corner.x + w / 2 / k, y: corner.y + h / 2 / k + below } }, false)
    } else if (!touched && viewSet) fit(false)
    report()
  })
  ro.observe(host.value)
  parts.push({ destroy: () => ro.disconnect() })
  void load()
})
// 换层、换底图、层级版本切换、限知切到玩家底图：不重建画布，只换内容，保持中心和缩放
watch(base.signature, () => { void load(true) })
// 数据读出来 / 变了：重画；没有底图图片、还没定下视角的按数据定
watch(() => map.featureItems, () => {
  if (!stage) return
  if (!base.ownsExtent() && baseOf(props.level).kind !== 'image' && (!viewSet || phase.value === 'unsupported')) { base.applyData(false); return }
  if (viewSet && phase.value !== 'loading') draw()
})
watch([() => map.sceneObjects, () => pickedObject(), () => map.sensed], () => { if (viewSet) { syncUnder(); syncTiles(); drawObjects(); syncPins() } })
watch(() => map.sceneObjects, () => { if (viewSet) syncLight() }) // 点选不重算光影
watch(() => sight.walkers, (w) => tiles?.under(w))
watch(() => sight.view, () => { if (viewSet) syncLight(); else cover() })
// 记忆多记了一块、读好了、换了一层：重画（移动时视野和记忆接连变，下一帧合成一次）
watch([() => explored.tick, () => explored.current, () => explored.editing, () => map.fogNow, () => explored.current?.loaded], () => { if (viewSet) syncLight(); else cover() }, { flush: 'post' })
watch([() => lightPrefs.quality, () => lightPrefs.on, () => lightPrefs.baked], ([q], [was]) => { if (q !== was) lightState.lowered = null; if (viewSet) syncLight() })
watch([() => envPreview.darkness, () => envPreview.color], () => { if (viewSet) syncLight() })
watch(() => [map.selected, focusKey(), map.partyMarker, labelMode.value], () => labels?.refresh())
watch(() => (map.selected?.kind === 'tile' ? map.selected.id : null), (id) => tiles?.select(id))
watch([() => map.selected?.kind === 'pin' ? map.selected.id : null, () => map.readOnly, () => map.local?.sight, () => (props.scene as { notes?: unknown }).notes, () => map.visibleNotes, () => picks.on.value], syncPins)
watch(() => [(props.scene as { tiles?: unknown }).tiles, map.local?.sight], () => { if (viewSet) syncTiles() })
// 历史前进后退恢复镜头；搜索选中、居中队伍、看某个对象
watch(() => nav.cameraRequest?.n, () => { const r = nav.cameraRequest; if (stage && r && Number.isFinite(r.zoom)) { touched = true; stage.moveTo({ center: r, zoom: r.zoom }, false) } })
watch(() => nav.retryN, () => { if (phase.value === 'net-failed') void load() })
function takeFocus(): void { const f = nav.pendingFocus; if (!stage || !viewSet || !f || f.scene !== sceneId.value) return; nav.pendingFocus = null; touched = true; stage.moveTo({ center: f }) }
watch(() => nav.pendingFocus, takeFocus)
watch(litPins, () => { syncPins(); takeLit() })
watch(() => [map.selected, sceneId.value], ([sel]) => { if (sel || (litPins.value && litPins.value.scene !== sceneId.value)) dimPins() }) // 选了别的、换了图：灭
watch(() => map.focus?.n, () => { const f = map.focus; if (stage && f) { touched = true; stage.moveTo({ center: f }) } })
onMounted(() => { nav.cameraGetter = camera })
onBeforeUnmount(() => {
  if (nav.cameraGetter === camera) nav.cameraGetter = null
  unhover(); clearTimeout(saveTimer); clearTimeout(labelTimer); refits.forEach(clearTimeout)
  for (const p of parts.splice(0)) p.destroy()
  fog = null; sight.reset()
  dropLight(); dropTiles(); under?.destroy(); under = null; underSig = ''; base.destroy(); stage?.destroy()
  gone = true
  for (const l of lent.values()) l.release()
  lent.clear()
  icons.clear()
  app.svc().assets.releaseUrls()
  stage = null; feats = null; labels = null; pins = null; objects = null
})
</script>

<template>
  <div ref="rootEl" class="mn-canvas" :class="{ 'is-data': !base.pictureOn.value }" :data-phase="phase" :data-scene="sceneId" :data-vector="hasVector ? 'true' : 'false'" data-testid="map-canvas">
    <div ref="host" class="mn-canvas__host" />
    <div v-if="tip" class="mn-tip" :style="{ left: `${tip.x}px`, top: `${tip.y - 8}px` }">{{ tip.text }}</div>
    <div v-if="attribution" class="mn-canvas__attr" data-testid="map-canvas-attribution" :title="attribution">{{ attribution }}</div>
    <OverlapCard />
    <!-- 限知、迷雾开着、没有人在看（6C-3 §7）：说清楚为什么只剩探过的地方 -->
    <div v-if="sight.on && !sight.anyone && !placingTeam" class="mn-nobody" data-testid="map-nobody">
      <span>队伍不在这张图上</span>
      <button v-if="!map.readOnly" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-nobody-place" @click="placeTeam">放队伍</button>
    </div>
    <MapWriteMenu />
    <div v-if="blurHint" class="mn-canvas__hint" role="status" data-testid="map-blur-hint">{{ blurHint }}</div>
    <div v-if="notice" class="mn-canvas__note" role="status" data-testid="map-canvas-note"><Icon name="info" :size="14" /><span>{{ notice }}</span><button type="button" aria-label="关闭这条说明" data-testid="map-canvas-note-close" @click="notice = ''"><Icon name="x" :size="12" /></button></div>
    <div v-if="videoUi" class="mn-vctl" :class="{ 'is-open': videoUi.expanded }" role="group" aria-label="视频底图控制" data-testid="map-video-ctl">
      <template v-if="videoUi.expanded">
        <button class="mn-vctl__btn mn-vctl__toggle" type="button" :aria-pressed="videoUi.loop" :title="videoUi.loop ? '循环播放：开' : '循环播放：关'" aria-label="循环播放" data-testid="map-video-loop" @click="videoToggle('loop')"><Icon name="repeat" :size="16" /><i class="mn-vctl__dot" aria-hidden="true" /></button>
        <button class="mn-vctl__btn mn-vctl__toggle" type="button" :aria-pressed="!videoUi.mute" :title="videoUi.mute ? '声音：关' : '声音：开'" aria-label="声音" data-testid="map-video-mute" @click="videoToggle('mute')"><Icon :name="videoUi.mute ? 'speaker-slash' : 'speaker-high'" :size="16" /><i class="mn-vctl__dot" aria-hidden="true" /></button>
        <span class="mn-vctl__sep" aria-hidden="true" />
      </template>
      <button class="mn-vctl__btn mn-vctl__play" :class="{ 'is-blocked': videoUi.blocked, 'is-sound': !videoUi.mute && videoUi.playing }" type="button" :title="videoUi.blocked ? '点一下开始播放' : videoUi.playing ? '暂停' : '播放'" :aria-label="videoUi.playing ? '暂停' : '播放'" data-testid="map-video-play" @click="videoToggle('play')"><Icon :name="videoUi.playing ? 'pause' : 'play'" :size="16" /></button>
      <button class="mn-vctl__btn" type="button" :aria-label="videoUi.expanded ? '收起' : '展开'" :aria-expanded="videoUi.expanded" data-testid="map-video-open" @click="videoToggle('open')"><Icon :name="videoUi.expanded ? 'caret-right' : 'caret-left'" :size="14" /></button>
    </div>
    <div v-if="phase === 'loading' && slow" class="mn-canvas__loading" role="status" data-testid="map-canvas-loading"><span class="mn-spin" aria-hidden="true" />正在加载地图底图…</div>
    <div v-if="phase === 'file-missing' || phase === 'net-failed'" class="mn-canvas__fail" data-testid="map-canvas-fail" :data-kind="phase">
      <div class="mn-card is-static">
        <Icon name="warning" :size="24" />
        <strong>{{ phase === 'file-missing' ? '底图文件找不到或已损坏' : '底图加载失败' }}</strong>
        <span>{{ phase === 'net-failed' ? '网络已断开或地址暂不可访问' : '请检查文件是否仍在本机' }}{{ kept ? `（本图已存的 ${kept} 个地点与笔记完好）` : '' }}</span>
        <div class="mn-card__acts">
          <button v-if="phase === 'net-failed'" class="trpg-btn" type="button" data-testid="map-canvas-retry" @click="load()">重试加载</button>
          <button class="trpg-btn" type="button" data-testid="map-canvas-change-base" @click="openSettings({ scene: props.scene._id, level: props.level._id })">更换底图…</button>
        </div>
      </div>
    </div>
    <div v-if="phase === 'unsupported'" class="mn-canvas__fail" data-testid="map-canvas-unsupported">
      <div class="mn-card is-static">
        <Icon name="stack" :size="24" />
        <strong>暂不支持在画布直接显示</strong>
        <span>原始文件已完整保留</span>
        <div class="mn-card__acts">
          <button class="trpg-btn" type="button" data-testid="map-canvas-view-files" @click="openSettings({ scene: props.scene._id, level: props.level._id, tab: 'files' })">查看文件与数据…</button>
          <button class="trpg-btn" type="button" :disabled="map.readOnly" data-testid="map-canvas-add-base" @click="openAddMap({ scene: props.scene._id, level: props.level._id })">添加底图…</button>
        </div>
      </div>
    </div>
  </div>
</template>
