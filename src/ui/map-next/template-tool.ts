// [测距] 范围模板状态与读写入口（P8-6C 后）：五合一形状选择、临时预览（0 写入）、填尺数、留图转正、选中留图模板、
//   与画布共享同一份“看得见的棋子”判断和 ViewCache 墙体缓存。算法全调 core/map/measure-template.ts，不另写。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { readActionTemplateMeta } from '../../core/action-map/template-map'
import { MAP_FLAG } from '../../core/map/data'
import { tokenCentre } from '../../core/map/party-effective'
import { allTokens, findPersonToken } from '../../core/map/token-data'
import { useCampaignStore } from '../../stores/campaign'
import { useMapMovementStore } from '../../stores/map-movement'
import { CONE_ANGLE, templateName, type TemplateItem, type TemplateShape } from '../../core/map/objects'
import {
  dragShape,
  isSquare,
  measureTemplate,
  originOf,
  placedShape,
  pxOf,
  sizeText,
  valueOf,
  withSize,
  type Footprint,
  type Measured,
  type Scale,
  type SizeField,
  type TemplateKind,
} from '../../core/map/measure-template'
import { sceneRectOf } from '../../core/map/scene-frame'
import { ViewCache } from '../../core/map/sight-visibility'
import { groundOf } from '../../core/map/elevation'
import { eyeHeight } from '../../core/map/wall-height'
import { gridOf, type Pt } from '../../core/map/grid'
import { isFeet } from '../../core/map/movement'
import { useMapStore } from '../../stores/map'
import { useMapSightStore } from '../../stores/map-sight'
import { useToastStore } from '../../stores/toast'
import type { Known } from '../../core/map/fog-known'

export type MeasureMode = 'polyline' | TemplateKind

export const TEMPLATE_COLORS = ['#854535', '#c05621', '#2b6cb0', '#2f855a', '#6b46c1'] as const
export const MEASURE_MODES: ReadonlyArray<{ id: MeasureMode; label: string; icon: string }> = [
  { id: 'polyline', label: '折线', icon: 'ruler' },
  { id: 'circle', label: '圆形', icon: 'circle' },
  { id: 'cone', label: '锥形', icon: 'triangle' },
  { id: 'line', label: '线形', icon: 'minus' },
  { id: 'rectangle', label: '方形', icon: 'square' },
]

export const useTemplateTool = defineStore('map-template-tool', () => {
  const map = useMapStore()
  const sight = useMapSightStore()
  const toast = useToastStore()
  const campaign = useCampaignStore()

  // 监听正式专注效果结束：弹出轻提示让用户一键移除绑定该 concentrationEffectId 的模板与召唤物
  const seenActiveConc = new Set<string>()
  const promptedEndedConc = new Set<string>()
  function actorConcIds(actorId: string): Set<string> | null {
    const actors = (campaign.workspace?.data.kernel as { actors?: Array<{ id: string; doc?: { effects?: Array<{ _id?: string; id?: string; statuses?: string[]; flags?: Record<string, Record<string, unknown>> }> } }> } | undefined)?.actors
    const a = actors?.find((x) => x.id === actorId)
    if (!a?.doc) return null
    const ids = new Set<string>()
    for (const e of a.doc.effects ?? []) {
      const eid = String(e._id ?? e.id ?? '')
      if (eid) ids.add(eid)
    }
    return ids
  }
  async function removeByConcentration(concId: string): Promise<void> {
    if (map.readOnly) return
    const regs = (map.current?.regions as Array<Record<string, unknown>> | undefined ?? [])
      .filter((r) => readActionTemplateMeta(r)?.concentrationEffectId === concId)
      .map((r) => String(r._id ?? ''))
      .filter(Boolean)
    const toks = allTokens(map.wholeMap)
      .filter((s) => !s.folded && ((s.token.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]?.concentrationEffectId === concId))
    if (regs.length) await map.clearTemplates(regs)
    if (toks.length) await map.writeTokens(toks.map((t) => ({ scene: t.scene, id: t.token._id, token: null })))
    if (regs.length || toks.length) toast.info(`已移除专注关联的 ${regs.length} 个模板、${toks.length} 枚召唤物`)
  }
  watch(() => [campaign.workspace?.data.kernel, map.current?.regions], () => {
    if (map.readOnly || !map.current) return
    const tracked = new Map<string, { casterId: string; actionName: string }>()
    for (const r of (map.current.regions as Array<Record<string, unknown>> | undefined ?? [])) {
      const meta = readActionTemplateMeta(r)
      if (meta?.concentrationEffectId) tracked.set(meta.concentrationEffectId, { casterId: meta.casterId, actionName: meta.actionName })
    }
    for (const s of allTokens(map.wholeMap)) {
      const own = (s.token.flags as Record<string, Record<string, unknown>> | undefined)?.[MAP_FLAG]
      if (typeof own?.concentrationEffectId === 'string' && typeof own?.summonCasterId === 'string') {
        tracked.set(own.concentrationEffectId, { casterId: own.summonCasterId, actionName: String(own.summonActionName ?? '专注法术') })
      }
    }
    for (const [concId, info] of tracked) {
      const ids = actorConcIds(info.casterId)
      if (!ids) continue
      if (ids.has(concId)) { seenActiveConc.add(concId); continue }
      if (seenActiveConc.has(concId) && !promptedEndedConc.has(concId)) {
        promptedEndedConc.add(concId)
        toast.push('info', `「${info.actionName}」专注已结束，是否移除关联模板/召唤物？`, {
          actions: [{ label: '移除', run: () => { void removeByConcentration(concId) } }],
        })
      }
    }
  }, { deep: false, immediate: true })

  /** 将灵气模板形状的中心对齐到施法者棋子中心（支持 circle/cone/line/rectangle）。 */
  function recenterTemplate(s: TemplateShape, c: Pt): TemplateShape {
    if (s.type === 'rectangle') return { ...s, x: c.x - s.width / 2, y: c.y - s.height / 2 }
    return { ...s, x: c.x, y: c.y }
  }
  function emanationTarget(region: Record<string, unknown> | undefined): Pt | null {
    const meta = readActionTemplateMeta(region)
    if (!meta?.isEmanation || !meta.casterId || !map.current) return null
    const spot = findPersonToken(map.wholeMap, meta.casterId)
    if (!spot || spot.folded || spot.scene !== map.current._id) return null
    return tokenCentre(map.current, spot.token)
  }
  const movement = useMapMovementStore()
  movement.onNotice((ev) => {
    if (ev.kind !== 'move' || map.readOnly || !map.current) return
    const regs = (map.current.regions as Array<Record<string, unknown>> | undefined) ?? []
    for (const r of regs) {
      const c = emanationTarget(r)
      if (!c) continue
      const item = map.templates.find((t) => t.id === String(r._id ?? ''))
      if (!item) continue
      const f = frame.value
      const curCanvas = { x: item.shape.x - f.x, y: item.shape.y - f.y }
      const next = recenterTemplate(item.shape, c)
      if (Math.hypot(next.x - curCanvas.x, next.y - curCanvas.y) > 1) {
        void map.editTemplate(item.id, { shape: next })
      }
    }
  })

  // 当前测距形状（记住上次选的；首次是折线）
  const mode = ref<MeasureMode>('polyline')
  const isShape = computed(() => mode.value !== 'polyline')
  const shapeKind = computed<TemplateKind>(() => (mode.value === 'polyline' ? 'circle' : mode.value))

  // 新模板参数
  const color = ref<string>(TEMPLATE_COLORS[0])
  const clipWalls = ref(true)
  const coneAngle = ref(CONE_ANGLE)
  const coneCurvature = ref<'round' | 'flat'>('round')
  const lineWidthCells = ref(1)
  const rectSquare = ref(true)

  // 还没画过时直接填的默认大小（像素，按场景换算）
  const defaultSizePx = ref<Record<TemplateKind, number>>({ circle: 0, cone: 0, line: 0, rectangle: 0 })
  const defaultHeightPx = ref(0)

  // 临时预览（0 写入，不进撤销）
  const draft = shallowRef<TemplateShape | null>(null)
  /** 正在图上拖某个留图模板的手柄或整体时，先只改画面预览，松手一次写入。 */
  const savedPreview = shallowRef<{ id: string; shape: TemplateShape } | null>(null)
  /** 临时预览每帧最多算一次：画布拖动写在这里，rAF 里同步进 draft。 */
  let pendingDraft: TemplateShape | null | undefined
  let draftFrame = 0
  function setDraftLive(next: TemplateShape | null): void {
    pendingDraft = next
    if (draftFrame) return
    draftFrame = requestAnimationFrame(() => {
      draftFrame = 0
      if (pendingDraft !== undefined) {
        draft.value = pendingDraft
        pendingDraft = undefined
      }
    })
  }
  function flushDraft(next: TemplateShape | null): void {
    if (draftFrame) { cancelAnimationFrame(draftFrame); draftFrame = 0 }
    pendingDraft = undefined
    draft.value = next
  }

  // ───────── 比例尺与坐标换算 ─────────
  const sceneW = computed(() => map.current?.width ?? 0)
  const frame = computed(() => (map.current ? sceneRectOf(map.asWritten(map.current as never) as never) : { x: 0, y: 0, width: 0, height: 0 }))
  const scale = computed<Scale | null>(() => {
    const g = map.gridOn
    if (!g || !(g.size > 0)) return null
    const dist = g.distance || 5, rawUnit = g.units.trim()
    return { unitsPerPx: dist / g.size, unit: isFeet(rawUnit) ? '尺' : (rawUnit || '格'), cellPx: g.size }
  })
  const cellPx = computed(() => {
    const g = map.current ? gridOf(map.current) : null
    return g?.size || 100
  })
  const unitLabel = computed(() => (scale.value ? scale.value.unit : '% 图宽'))
  const lineWidthPx = computed(() => {
    if (scale.value) return Math.max(1, lineWidthCells.value * scale.value.cellPx)
    return lineWidthCells.value > 0 ? Math.max(1, pxOf(lineWidthCells.value, null, sceneW.value || 1000)) : 40
  })

  // ───────── 墙缓存 & 可见棋子（单一真值）─────────
  const wallCache = new ViewCache()
  function wallsFor(origin: Pt, shouldClip: boolean) {
    if (!shouldClip) return null
    const facts = map.seenObjects.lighting
    if (!facts || !facts.walls.length) return null
    wallCache.use(facts)
    const eye = groundOf(map.current, map.level?._id) + eyeHeight(sight.explore, sight.units, 1)
    return wallCache.wallsFor(facts, { x: origin.x, y: origin.y, eye })
  }
  const knownHere = computed<Known | null>(() => {
    if (!sight.on || !map.current) return null
    return map.fogGate?.at(map.current._id, map.level?._id ?? null) ?? null
  })
  /** 和 token-layer.ts 同一个判断：只取画布上现在画着的、且不是仅靠震颤感知到的棋子。 */
  const visibleTokens = computed<Footprint[]>(() => {
    const paint = map.sceneObjects.paint
    const out: Footprint[] = []
    for (const i of paint) {
      if (i.collection !== 'tokens' || i.shape.type !== 'rect' || map.sensed.has(i.key)) continue
      out.push({ key: i.key, x: i.shape.x, y: i.shape.y, width: i.shape.width, height: i.shape.height, rotation: i.shape.rotation })
    }
    return out
  })

  function measureOne(shape: TemplateShape, shouldClip: boolean): Measured {
    return measureTemplate({
      shape,
      cell: cellPx.value,
      walls: wallsFor(originOf(shape), shouldClip),
      known: knownHere.value,
      tokens: visibleTokens.value,
    })
  }

  // ───────── 留图模板列表（画布坐标）─────────
  const savedOnLevel = computed<TemplateItem[]>(() => {
    const lv = map.level?._id ?? ''
    const f = frame.value
    const regs = (map.current?.regions as Array<Record<string, unknown>> | undefined) ?? []
    const shiftShape = (s: TemplateShape): TemplateShape => ({ ...s, x: s.x - f.x, y: s.y - f.y })
    return map.templates
      .filter((t) => !t.levels.length || !lv || t.levels.includes(lv))
      .map((t) => {
        const reg = regs.find((r) => String(r._id ?? '') === t.id)
        const c = emanationTarget(reg)
        return { ...t, shape: c ? recenterTemplate(t.shape, c) : shiftShape(t.shape) }
      })
  })
  const savedMeasured = computed(() => {
    const preview = savedPreview.value
    const mapOut = new Map<string, { item: TemplateItem; measured: Measured }>()
    for (const item of savedOnLevel.value) {
      const shape = preview && preview.id === item.id ? preview.shape : item.shape
      mapOut.set(item.id, { item: shape === item.shape ? item : { ...item, shape }, measured: measureOne(shape, item.clipWalls) })
    }
    return mapOut
  })

  // 当前选中的留图模板（跟随 map.pickedThing）
  const selectedId = computed<string | null>(() => {
    const k = map.pickedThing
    if (!k || !k.startsWith('regions:')) return null
    const id = k.slice(8)
    return savedOnLevel.value.some((t) => t.id === id) ? id : null
  })
  const selectedEntry = computed(() => (selectedId.value ? savedMeasured.value.get(selectedId.value) ?? null : null))
  function selectSaved(id: string | null): void {
    if (!id) { if (selectedId.value) map.clearSelection(); return }
    map.openSceneObject('regions', id)
  }

  // 临时模板测量
  const draftMeasured = computed<Measured | null>(() => (draft.value ? measureOne(draft.value, clipWalls.value) : null))
  const draftText = computed(() => {
    if (!draft.value) return ''
    const base = sizeText(draft.value, scale.value, sceneW.value)
    const n = draftMeasured.value?.covered.length ?? 0
    return `${base} · 盖住 ${n} 枚`
  })
  const selectedText = computed(() => {
    const e = selectedEntry.value
    if (!e) return ''
    return sizeText(e.item.shape, scale.value, sceneW.value)
  })

  /** 当前需要高亮的被盖住棋子（临时预览优先，其次选中的留图模板）。 */
  const coveredKeys = computed<ReadonlySet<string>>(() => {
    const list = draftMeasured.value?.covered ?? selectedEntry.value?.measured.covered
    return list?.length ? new Set(list) : new Set()
  })
  const coveredSig = computed(() => [...coveredKeys.value].sort().join('|'))

  // ───────── 动作 ─────────
  function setMode(next: MeasureMode): void {
    mode.value = next
    flushDraft(null)
  }
  function clearDraft(): void {
    flushDraft(null)
  }
  function currentOpts() {
    return {
      widthPx: lineWidthPx.value,
      angle: coneAngle.value,
      curvature: coneCurvature.value,
      square: rectSquare.value,
    }
  }
  function dragTo(from: Pt, to: Pt, live = false): boolean {
    if (!isShape.value) return false
    const next = dragShape(shapeKind.value, from, to, currentOpts())
    if (!next) return false
    if (live) setDraftLive(next)
    else flushDraft(next)
    return true
  }
  /** 没拖过、填了默认大小时点一下就放下临时预览。 */
  function placeDefault(at: Pt): boolean {
    if (!isShape.value) return false
    const k = shapeKind.value
    const px = defaultSizePx.value[k]
    if (px > 0) {
      flushDraft(placedShape(k, at, px, { ...currentOpts(), height: defaultHeightPx.value || px }))
      return true
    }
    // 没填过默认数时给个合理初始值：4 格（未校准 20% 图宽）
    const fallback = scale.value ? (k === 'line' ? 6 : 4) * scale.value.cellPx : (sceneW.value || 1000) * 0.15
    flushDraft(placedShape(k, at, fallback, currentOpts()))
    return true
  }
  /** 读当前某一项表单数值（单位 = 尺数 / 未校准为 % 图宽）。 */
  function displayValue(field: SizeField, shape: TemplateShape | null = draft.value): string {
    const sc = scale.value, w = sceneW.value
    if (shape) {
      if (field === 'angle' && shape.type === 'cone') return String(Math.round(shape.angle * 10) / 10)
      if (field === 'radius' && (shape.type === 'circle' || shape.type === 'cone')) return String(Math.round(valueOf(shape.radius, sc, w) * 10) / 10)
      if (field === 'length' && shape.type === 'line') return String(Math.round(valueOf(shape.length, sc, w) * 10) / 10)
      if (field === 'width' && (shape.type === 'line' || shape.type === 'rectangle')) return String(Math.round(valueOf(shape.width, sc, w) * 10) / 10)
      if (field === 'height' && shape.type === 'rectangle') return String(Math.round(valueOf(shape.height, sc, w) * 10) / 10)
      if (field === 'side' && shape.type === 'rectangle') return String(Math.round(valueOf(shape.width, sc, w) * 10) / 10)
    }
    if (field === 'angle') return String(Math.round(coneAngle.value * 10) / 10)
    if (field === 'width' && shapeKind.value === 'line') {
      const px = lineWidthPx.value
      return String(Math.round(valueOf(px, sc, w) * 10) / 10)
    }
    if (field === 'height') {
      const px = defaultHeightPx.value || defaultSizePx.value.rectangle
      return px > 0 ? String(Math.round(valueOf(px, sc, w) * 10) / 10) : ''
    }
    const px = defaultSizePx.value[shapeKind.value]
    return px > 0 ? String(Math.round(valueOf(px, sc, w) * 10) / 10) : ''
  }
  /** 表单直接填尺数（或未校准时的 % 图宽）。 */
  function setFieldValue(field: SizeField, raw: string | number): void {
    const num = Number(raw)
    if (!Number.isFinite(num) || num <= 0) return
    if (field === 'angle') {
      const a = Math.max(1, Math.min(359, num))
      coneAngle.value = a
      if (draft.value?.type === 'cone') flushDraft(withSize(draft.value, 'angle', a))
      return
    }
    const px = Math.max(1, pxOf(num, scale.value, sceneW.value || 1000))
    if (field === 'width' && shapeKind.value === 'line') {
      lineWidthCells.value = scale.value ? px / scale.value.cellPx : num
      if (draft.value?.type === 'line') flushDraft(withSize(draft.value, 'width', px))
      return
    }
    if (field === 'height') {
      defaultHeightPx.value = px
      if (draft.value?.type === 'rectangle') flushDraft(withSize(draft.value, 'height', px))
      return
    }
    defaultSizePx.value = { ...defaultSizePx.value, [shapeKind.value]: px }
    if (draft.value) flushDraft(withSize(draft.value, field, px))
  }
  function setConeCurvature(c: 'round' | 'flat'): void {
    coneCurvature.value = c
    if (draft.value?.type === 'cone') flushDraft({ ...draft.value, curvature: c })
  }
  function setRectSquare(sq: boolean): void {
    rectSquare.value = sq
    if (draft.value?.type === 'rectangle' && sq && !isSquare(draft.value)) {
      flushDraft({ ...draft.value, height: draft.value.width })
    }
  }
  function setLineWidthCells(cells: number): void {
    lineWidthCells.value = cells
    const px = scale.value ? Math.max(1, cells * scale.value.cellPx) : Math.max(1, pxOf(cells * 5, null, sceneW.value || 1000))
    if (draft.value?.type === 'line') flushDraft(withSize(draft.value, 'width', px))
  }

  // ───────── 留图、改、复制、删除、清空（每个动作一次写入、一步撤销）─────────
  const failText = (e: unknown): string => (e instanceof Error ? e.message : String(e))
  async function pinDraft(): Promise<string | null> {
    const s = draft.value
    if (!s || map.readOnly) return null
    const mark = map.undoMark()
    try {
      const id = await map.addTemplate(s, templateName(s.type), { color: color.value, clipWalls: clipWalls.value })
      flushDraft(null)
      map.undoToast('已留在图上', mark)
      return id
    } catch (e) {
      toast.push('error', `没留住：${failText(e)}`)
      return null
    }
  }
  async function editSaved(id: string, patch: { shape?: TemplateShape; name?: string; color?: string; locked?: boolean; clipWalls?: boolean }): Promise<boolean> {
    if (map.readOnly) return false
    try {
      await map.editTemplate(id, patch)
      return true
    } catch (e) {
      toast.push('error', `没改成：${failText(e)}`)
      return false
    }
  }
  async function setSavedField(id: string, field: SizeField, raw: string | number): Promise<boolean> {
    const item = savedOnLevel.value.find((t) => t.id === id)
    if (!item) return false
    const num = Number(raw)
    if (!Number.isFinite(num) || num <= 0) return false
    const val = field === 'angle' ? Math.max(1, Math.min(359, num)) : Math.max(1, pxOf(num, scale.value, sceneW.value || 1000))
    return editSaved(id, { shape: withSize(item.shape, field, val) })
  }
  async function duplicateSaved(id: string): Promise<string | null> {
    if (map.readOnly) return null
    try {
      const next = await map.duplicateTemplate(id)
      selectSaved(next)
      return next
    } catch (e) {
      toast.push('error', `没复制成：${failText(e)}`)
      return null
    }
  }
  async function removeSaved(id: string): Promise<boolean> {
    if (map.readOnly) return false
    const mark = map.undoMark()
    try {
      await map.deleteObject('template', id)
      map.undoToast('已删除模板', mark)
      return true
    } catch (e) {
      toast.push('error', `没删成：${failText(e)}`)
      return false
    }
  }
  async function clearAllSaved(): Promise<number> {
    if (map.readOnly) return 0
    const ids = savedOnLevel.value.map((t) => t.id)
    if (!ids.length) return 0
    const mark = map.undoMark()
    try {
      const n = await map.clearTemplates(ids)
      map.undoToast(`已清空 ${n} 个模板`, mark)
      return n
    } catch (e) {
      toast.push('error', `没清空：${failText(e)}`)
      return 0
    }
  }

  return {
    mode, isShape, shapeKind, color, clipWalls, coneAngle, coneCurvature, lineWidthCells, rectSquare,
    draft, savedPreview, scale, sceneW, unitLabel, cellPx, lineWidthPx,
    savedOnLevel, savedMeasured, selectedId, selectedEntry, selectedText,
    draftMeasured, draftText, coveredKeys, coveredSig, visibleTokens,
    setMode, clearDraft, dragTo, setDraftLive, flushDraft, placeDefault,
    displayValue, setFieldValue, setConeCurvature, setRectSquare, setLineWidthCells,
    selectSaved, pinDraft, editSaved, setSavedField, duplicateSaved, removeSaved, clearAllSaved, removeByConcentration,
  }
})
