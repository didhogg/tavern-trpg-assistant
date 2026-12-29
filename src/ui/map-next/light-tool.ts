// 画图里的 [灯光] 和选中的灯（6C-1 §4）。选中只有一份：map.selected。这里只记画笔的预设和拖着的预览；写入只经 map.applySceneBatch。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { useMapStore } from '../../stores/map'
import { useCampaignStore } from '../../stores/campaign'
import { useAppStore } from '../../stores/app'
import { useToastStore } from '../../stores/toast'
import { gridOf } from '../../core/map/grid'
import { docId } from '../../core/map/ids'
import { sceneRectOf } from '../../core/map/scene-frame'
import { newZone, withOutline, withZone, zoneOf, zoneOutline, type ZoneState } from '../../core/map/dark-zones'
import { newLight, presetIdOf, withPreset, type LightDoc } from '../../core/map/light-edits'
import type { LightPreset } from '../../core/map/sight-types'
import { systemExplore } from '../../rules/system-modules'

export const useLightTool = defineStore('light-tool', () => {
  const app = useAppStore(), map = useMapStore(), campaign = useCampaignStore(), toast = useToastStore()
  const presets = computed((): readonly LightPreset[] => systemExplore(campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null)?.lights ?? [])
  const penId = ref('dnd5e-torch')
  const pen = computed(() => presets.value.find((p) => p.id === penId.value) ?? presets.value[0] ?? null)
  const units = computed(() => (map.current ? gridOf(map.current)?.units ?? '' : ''))
  /** 一个场景距离单位几像素。 */
  const pxPerUnit = computed(() => { const g = map.current ? gridOf(map.current) : null; return g && g.distance > 0 ? g.size / g.distance : 20 })
  /** 拖着的预览（画布坐标）。 */
  const preview = shallowRef<LightDoc | null>(null)

  /** 本层的灯，坐标换成画布上的。 */
  const lights = computed((): LightDoc[] => {
    const scene = map.current as unknown as Record<string, unknown> | null, level = map.level?._id ?? ''
    if (!scene) return []
    const f = sceneRectOf(map.asWritten(scene as never) as never)
    return ((scene.lights ?? []) as LightDoc[]).filter((l) => !Array.isArray(l.levels) || !l.levels.length || (l.levels as string[]).includes(level)).map((l) => ({ ...l, x: l.x - f.x, y: l.y - f.y }))
  })
  const selectedId = computed(() => (map.pickedThing?.startsWith('lights:') ? map.pickedThing.slice(7) : null))
  const selected = computed(() => lights.value.find((l) => l._id === selectedId.value) ?? null)
  const presetOfSelected = computed(() => (selected.value ? presetIdOf(selected.value, presets.value, units.value) : null))

  async function write(put: LightDoc[], remove: string[] = []): Promise<boolean> {
    if (map.readOnly) return false
    try { await map.applySceneBatch('lights', { put, remove }, { canvas: true }); return true } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return false }
  }
  /** 改选中的那一盏。 */
  const change = (make: (l: LightDoc) => LightDoc): Promise<boolean> => (selected.value ? write([make(selected.value)]) : Promise.resolve(false))
  const usePreset = (p: LightPreset): Promise<boolean> => change((l) => withPreset(l, p, units.value))
  const make = (at: { x: number; y: number }): LightDoc => newLight(docId(), at, pen.value, units.value, { level: (map.current?.levels?.length ?? 0) > 1 ? map.level?._id ?? null : null, elevation: Number((map.level as unknown as { elevation?: { bottom?: number } } | null)?.elevation?.bottom) || 0 })
  async function remove(): Promise<boolean> {
    const id = selectedId.value
    if (!id || !await write([], [id])) return false
    map.clearSelection()
    return true
  }
  /** 画明暗区时挑好的暗度。 */
  const zonePen = ref(0.85)
  const regions = computed(() => ((map.current as unknown as { regions?: Array<Record<string, unknown> & { _id: string }> } | null)?.regions ?? []))
  const zoneDoc = computed(() => { const id = map.pickedThing?.startsWith('regions:') ? map.pickedThing.slice(8) : null, r = id ? regions.value.find((x) => x._id === id) : undefined; return r && zoneOf(r) ? r : null })
  const selectedZone = computed(() => zoneOf(zoneDoc.value))
  async function writeZone(put: Array<Record<string, unknown> & { _id: string }>, gone: string[] = [], canvas = false): Promise<boolean> {
    if (map.readOnly) return false
    try { await map.applySceneBatch('regions', { put, remove: gone }, { canvas }); return true } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return false }
  }
  /** 选中的明暗区能改形状的那一圈（画布坐标，首尾相同）；圆、带洞的 = null。 */
  const zoneRing = computed((): Array<[number, number]> | null => {
    const ring = zoneOutline(zoneDoc.value)
    if (!ring || !map.current) return null
    const f = sceneRectOf(map.asWritten(map.current as never) as never)
    return ring.map(([x, y]) => [x - f.x, y - f.y])
  })
  /** 拖着的预览（画布坐标）。 */
  const zonePreview = shallowRef<ReadonlyArray<readonly number[]> | null>(null)
  const reshapeZone = (ring: ReadonlyArray<readonly number[]>): Promise<boolean> => {
    if (!zoneDoc.value || !map.current) return Promise.resolve(false)
    const f = sceneRectOf(map.asWritten(map.current as never) as never)
    return writeZone([withOutline(zoneDoc.value, ring.map((p) => [p[0]! + f.x, p[1]! + f.y]))])
  }
  const changeZone = (patch: Partial<ZoneState>): Promise<boolean> => (zoneDoc.value ? writeZone([withZone(zoneDoc.value, patch)]) : Promise.resolve(false))
  async function addZone(points: ReadonlyArray<{ x: number; y: number }>): Promise<string | null> {
    const n = regions.value.filter((r) => zoneOf(r)).length + 1
    const made = newZone({ region: docId(), behavior: docId() }, points, zonePen.value, `明暗区 ${n}`, (map.current?.levels?.length ?? 0) > 1 ? map.level?._id ?? null : null)
    return await writeZone([made], [], true) ? made._id : null
  }
  async function removeZone(): Promise<boolean> {
    const r = zoneDoc.value
    if (!r || !await writeZone([], [r._id])) return false
    map.clearSelection()
    return true
  }
  return { zonePen, regions, zoneDoc, selectedZone, zoneRing, zonePreview, reshapeZone, changeZone, addZone, removeZone, presets, penId, pen, units, pxPerUnit, preview, lights, selectedId, selected, presetOfSelected, change, write, usePreset, make, remove }
})
