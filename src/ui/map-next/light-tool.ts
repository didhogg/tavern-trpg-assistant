// 画图里的 [灯光] 和选中的灯（6C-1 §4）。选中只有一份：map.selected。这里只记画笔的预设和拖着的预览；写入只经 map.applySceneBatch。
import { useMapTokensStore } from '../../stores/map-tokens'
import { MAP_FLAG } from '../../core/map/data'
import { tokenFlags, withTokenFlags } from '../../core/map/token-data'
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
import { isStair } from '../../core/map/stair-edits'
import { defaultRange, fromFeet, newLight, presetIdOf, rangeOf, sameRange, toFeet, withPreset, withRange, type LightDoc, type LightRange } from '../../core/map/light-edits'
import { lightRange, rememberRange } from './local-prefs'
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

  // ───── 随身光（6C-2 §5）：同一套预设和范围，编号写成 token:棋子，落在官方 token.light ─────
  type Carried = Record<string, unknown> & { _id: string; light?: Record<string, unknown> }
  const carriers = (): Carried[] => ((map.current as unknown as { tokens?: Carried[] } | null)?.tokens ?? [])
  const lampOfToken = (t: Carried): LightDoc => ({ _id: `token:${t._id}`, x: 0, y: 0, config: t.light ?? {}, flags: { [MAP_FLAG]: { preset: tokenFlags(t).lightPreset } } })
  const lit = (l: LightDoc | null): boolean => { const c = (l?.config ?? {}) as { bright?: number; dim?: number }; return Number(c.bright) > 0 || Number(c.dim) > 0 }
  /** 这个编号的灯：场景灯，或某枚棋子身上的。 */
  const find = (id: string): LightDoc | null => {
    if (id.startsWith('party:')) { const who = id.slice(6), v = useMapTokensStore().stateOfTeam(who).marker?.vision; return { _id: id, x: 0, y: 0, config: v?.light ?? {}, flags: { [MAP_FLAG]: { preset: v?.lightPreset } } } }
    if (!id.startsWith('token:')) return lights.value.find((x) => x._id === id) ?? null
    const t = carriers().find((x) => `token:${x._id}` === id)
    return t ? lampOfToken(t) : null
  }
  /** 几枚的灯一次写、一步撤销。 */
  async function writeCarried(list: ReadonlyArray<{ id: string; light: Record<string, unknown>; preset: string | undefined }>): Promise<boolean> {
    const team = list.find((x) => x.id.startsWith('party:'))
    if (team) return useMapTokensStore().setPartyVision(team.id.slice(6), { light: team.light, ...(team.preset ? { lightPreset: team.preset } : {}) })
    const scene = map.current?._id
    if (!scene || map.readOnly) return false
    const changes = list.flatMap((x) => { const t = carriers().find((c) => c._id === x.id); return t ? [{ scene, id: x.id, token: { ...withTokenFlags(t, { lightPreset: x.preset }), light: x.light } }] : [] })
    try { await map.writeTokens(changes); return true } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return false }
  }
  const presetFlag = (l: LightDoc): string | undefined => ((l.flags as Record<string, { preset?: string }> | undefined)?.[MAP_FLAG]?.preset)
  /** 给这几枚换一种随身光；null = 熄掉（别的字段留着）。 */
  function carry(ids: readonly string[], preset: LightPreset | null): Promise<boolean> {
    return writeCarried(ids.flatMap((id) => {
      const team = id.startsWith('party:'), t = team ? null : carriers().find((c) => c._id === id)
      if (!team && !t) return []
      const now = team ? find(id)! : lampOfToken(t!)
      if (!preset) return [{ id, light: { ...(now.config as object), bright: 0, dim: 0 }, preset: undefined }]
      const next = lit(now) ? withPreset(now, preset, units.value, presets.value) : { ...newLight(id, { x: 0, y: 0 }, preset, units.value), config: { ...(now.config as object), ...(newLight(id, { x: 0, y: 0 }, preset, units.value).config as object) } }
      return [{ id, light: next.config as Record<string, unknown>, preset: presetFlag(next) }]
    }))
  }
  async function write(put: LightDoc[], remove: string[] = []): Promise<boolean> {
    if (map.readOnly) return false
    const carried = put.filter((l) => l._id.startsWith('token:') || l._id.startsWith('party:'))
    if (carried.length) return writeCarried(carried.map((l) => ({ id: l._id.startsWith('token:') ? l._id.slice(6) : l._id, light: l.config as Record<string, unknown>, preset: presetFlag(l) })))
    try { await map.applySceneBatch('lights', { put, remove }, { canvas: true }); return true } catch (e) { toast.push('error', `没能保存：${e instanceof Error ? e.message : String(e)}`); return false }
  }
  /** 改选中的那一盏。 */
  const change = (make: (l: LightDoc) => LightDoc): Promise<boolean> => (selected.value ? write([make(selected.value)]) : Promise.resolve(false))
  const usePreset = (p: LightPreset): Promise<boolean> => change((l) => withPreset(l, p, units.value, presets.value))
  const make = (at: { x: number; y: number }): LightDoc => newLight(docId(), at, pen.value, units.value, { range: lightRange.last ?? defaultRange(pen.value), level: (map.current?.levels?.length ?? 0) > 1 ? map.level?._id ?? null : null, elevation: Number((map.level as unknown as { elevation?: { bottom?: number } } | null)?.elevation?.bottom) || 0 })
  // ───── 范围（6C-1b §3b）：下栏、右栏、拖圈、拖出来都走这里。数按场景单位。 ─────
  /** 这盏灯（不给 = 画笔下一盏）现在照多远、这一种默认多远；认不出种类的灯没有默认。 */
  function rangeFacts(l: LightDoc | null): { bright: number; dim: number; fallback: LightRange | null; changed: boolean } {
    const kind = l ? presets.value.find((p) => p.id === presetIdOf(l, presets.value, units.value)) ?? null : pen.value
    const at = l ? rangeOf(l, units.value) : lightRange.last ?? defaultRange(pen.value)
    const fallback = kind || !presets.value.length ? defaultRange(kind) : null, show = (n: number): number => fromFeet(n, units.value)
    return { bright: show(at.bright), dim: show(at.dim), fallback: fallback && { bright: show(fallback.bright), dim: show(fallback.dim) }, changed: !!fallback && !sameRange(at, fallback) }
  }
  /** 用户改的范围：和默认一样 = 没改过（忘掉），不然记下来给下一盏。 */
  function noteRange(l: LightDoc): void {
    if (l._id.includes(':')) return
    const facts = rangeFacts(l)
    rememberRange(facts.fallback && !facts.changed ? null : rangeOf(l, units.value))
  }
  async function setRange(id: string | null, patch: { bright?: number; dim?: number }): Promise<boolean> {
    const feet = { ...(patch.bright !== undefined ? { bright: toFeet(patch.bright, units.value) } : {}), ...(patch.dim !== undefined ? { dim: toFeet(patch.dim, units.value) } : {}) }
    if (!id) { const at = { ...(lightRange.last ?? defaultRange(pen.value)), ...feet }; rememberRange(sameRange(at, defaultRange(pen.value)) ? null : at); return true }
    const l = find(id)
    if (!l) return false
    const next = withRange(l, { ...rangeOf(l, units.value), ...feet }, units.value)
    if (!await write([next])) return false
    noteRange(next)
    return true
  }
  /** 用回默认：回到这一种的默认，记着的范围忘掉。 */
  async function resetRange(id: string | null): Promise<void> {
    if (!id) { rememberRange(null); return }
    const l = find(id), back = l ? rangeFacts(l).fallback : null
    if (l && back && await write([withRange(l, { bright: toFeet(back.bright, units.value), dim: toFeet(back.dim, units.value) }, units.value)]) && !id.includes(':')) rememberRange(null)
  }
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
  /** 能在图上改形状的那一块：明暗区或楼梯，同一套。 */
  const shapeDoc = computed(() => { const id = map.pickedThing?.startsWith('regions:') ? map.pickedThing.slice(8) : null, r = id ? regions.value.find((x) => x._id === id) : undefined; return r && (zoneOf(r) || isStair(r)) ? r : null })
  /** 选中的区域能改形状的那一圈（画布坐标，首尾相同）；圆、带洞的 = null。 */
  const shapeRing = computed((): Array<[number, number]> | null => {
    const ring = zoneOutline(shapeDoc.value)
    if (!ring || !map.current) return null
    const f = sceneRectOf(map.asWritten(map.current as never) as never)
    return ring.map(([x, y]) => [x - f.x, y - f.y])
  })
  /** 拖着的预览（画布坐标）。 */
  const shapePreview = shallowRef<ReadonlyArray<readonly number[]> | null>(null)
  const reshape = (ring: ReadonlyArray<readonly number[]>): Promise<boolean> => {
    if (!shapeDoc.value || !map.current) return Promise.resolve(false)
    const f = sceneRectOf(map.asWritten(map.current as never) as never)
    return writeZone([withOutline(shapeDoc.value, ring.map((p) => [p[0]! + f.x, p[1]! + f.y]))])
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
  return { find, carry, lit, presetIdFor: (l: LightDoc) => presetIdOf(l, presets.value, units.value), rangeFacts, noteRange, setRange, resetRange, zonePen, regions, shapeDoc, zoneDoc, selectedZone, shapeRing, shapePreview, reshape, changeZone, addZone, removeZone, presets, penId, pen, units, pxPerUnit, preview, lights, selectedId, selected, presetOfSelected, change, write, usePreset, make, remove }
})
