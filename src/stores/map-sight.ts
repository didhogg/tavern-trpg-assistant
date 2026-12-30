// 限知下谁在看、看得见什么（6C-2 §2～4）。算法在 core/map/sight-visibility.ts，这里只凑“在看的”和接上存档。
//   只跟着存档里的数据走：按住拖的时候数据没变，就不重算。
import { sceneRectOf } from '../core/map/scene-frame'
import { defineStore } from 'pinia'
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { useMapStore } from './map'
import { useMapTokensStore } from './map-tokens'
import { useRosterStore } from './roster'
import { useCampaignStore } from './campaign'
import { useAppStore } from './app'
import { useStatusService, tokenTarget } from './status-service'
import { systemExplore } from '../rules/system-modules'
import { computeView, fogOn, reachOf, ViewCache, type ReachSet, type View, type Viewer } from '../core/map/sight-visibility'
import { parseSenseLines, sensesFor, sheetSenses, type Senses } from '../core/map/vision-senses'
import { eyeHeight, feetIn } from '../core/map/wall-height'
import { tokenCentre } from '../core/map/party-effective'
import { tokenFlags, type TokenDoc } from '../core/map/token-data'
import { groundOf } from '../core/map/elevation'
import { gridOf } from '../core/map/grid'
import { MAP_FLAG } from '../core/map/data'
import { sameLighting, type SceneLightingFacts } from '../core/map/scene-view'
import { GENERIC_SENSES } from '../core/map/vendor/atlas-lighting/app/gameSystems/senses/generic'
import type { WalkJob, Walker } from '../core/map/walk-explore'
import type { TokenSense } from '../core/map/vendor/atlas-lighting/app/types/senseTypes'

const NONE: ReadonlySet<string> = new Set()
const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => a.size === b.size && [...a].every((x) => b.has(x))

export const useMapSightStore = defineStore('map-sight', () => {
  const map = useMapStore(), tokens = useMapTokensStore(), roster = useRosterStore(), campaign = useCampaignStore(), app = useAppStore()
  const explore = computed(() => systemExplore(campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
  const definitions = computed(() => explore.value?.senses ?? GENERIC_SENSES)
  /** 内容没变就交回旧的那份：存探索图引用这类写入会让整张图换新，视野不该跟着白算。 */
  const facts = computed((old: SceneLightingFacts | null | undefined) => { const now = map.seenObjects.lighting; return now && old && sameLighting(now, old) ? old : now })
  const scene = computed(() => map.current as unknown as (Record<string, unknown> & { _id: string; tokens?: TokenDoc[]; flags?: Record<string, { fog?: boolean; reach?: ReachSet }> }) | null)
  /** 限知、且这张图开着迷雾：只有这时候遮。 */
  const on = computed(() => map.local?.sight === 'limited' && !!facts.value && fogOn(scene.value, map.level?._id ?? null))
  /** “仅看此人”：只换画面。 */
  const focus = ref<string | null>(null)
  const party = computed(() => new Set(map.members.map((m) => m.id)))
  const here = computed((): TokenDoc[] => (scene.value?.tokens ?? []).filter((t) => !map.level || !t.level || t.level === map.level._id))
  const isParty = (t: TokenDoc): boolean => party.value.has(tokenFlags(t).personId ?? '')
  const concealed = (t: TokenDoc): boolean => t.hidden === true || tokenFlags(t).secret === true

  // ───── 状态：失明、隐形 ─────
  /** 有人物卡的棋子身上的状态编号（读人物是异步的，读到之前当没有）。 */
  const personStatus = reactive(new Map<string, string[]>())
  watch(() => (on.value ? here.value.flatMap((t) => tokenFlags(t).personId ?? []).join() : ''), () => void readStatuses(), { immediate: true })
  // 每次写存档人物段都换新的：只重读真的变了的那几个（读一个人的读数要跑结算小窗，走一步读全队会卡）
  const readAs = new Map<string, string>()
  watch(() => campaign.workspace?.data.kernel, () => void readStatuses())
  const savedAs = (id: string): string => JSON.stringify((campaign.workspace?.data.kernel as { actors?: Array<{ id: string }> } | undefined)?.actors?.find((a) => a.id === id) ?? null)
  async function readStatuses(): Promise<void> {
    if (!on.value) return
    for (const id of new Set(here.value.flatMap((t) => tokenFlags(t).personId ?? []))) {
      if (tokenTarget(id)) continue
      const now = savedAs(id)
      if (readAs.get(id) === now) continue
      readAs.set(id, now)
      try {
        const sheet = await useStatusService().read(id), ids = (sheet.shellRows?.effects ?? []).flatMap((e) => e.statuses)
        if (ids.join() !== (personStatus.get(id) ?? []).join()) personStatus.set(id, ids)
      } catch (e) { readAs.delete(id); console.warn('[trpg-assistant] 读不到人物状态，当没有', id, e) }
    }
  }
  const statusesOf = (t: TokenDoc): string[] => { const f = tokenFlags(t); return f.personId ? personStatus.get(f.personId) ?? [] : f.runtime?.statuses ?? [] }

  // ───── 感官 ─────
  function sensesOfToken(t: TokenDoc): Senses {
    const f = tokenFlags(t), row = f.personId ? roster.rows.find((r) => r.id === f.personId) : undefined
    return sensesFor({
      user: f.senses as TokenSense[] | undefined,
      sheet: row ? sheetSenses(row.senses, definitions.value) : undefined,
      entry: f.runtime?.senses ? parseSenseLines(f.runtime.senses, definitions.value) : undefined,
    })
  }
  /** 这枚棋子给不给视野。队伍成员默认给（导入原件的开关靠不住），友善的看原件或用户，别的永远不给。 */
  const gives = (t: TokenDoc): boolean => {
    if (concealed(t)) return false
    const own = tokenFlags(t).sight
    if (isParty(t)) return own ?? true
    return Number(t.disposition) === 1 && (own ?? (t.sight as { enabled?: unknown } | undefined)?.enabled === true)
  }

  // ───── 站在屋顶底下的己方（屋顶淡出，全知限知都算）─────
  const walkers = computed(() => {
    const s = scene.value
    if (!s) return []
    const cell = Number(gridOf(s)?.size ?? 100)
    const out = here.value.filter(gives).map((t) => ({ ...tokenCentre(s as never, t), size: Math.max(Number(t.width ?? 1), Number(t.height ?? 1)) * cell, elevation: Number(t.elevation) || 0 }))
    for (const team of tokens.teams) {
      const state = tokens.stateOfTeam(team.who), m = state.marker
      if (m?.point && (state.folded.length || !team.ids.length) && state.markerHere) out.push({ x: m.point.x, y: m.point.y, size: cell, elevation: groundOf(s, map.level?._id) })
    }
    return out
  })

  // ───── 在看的 ─────
  const units = computed(() => String((scene.value ? gridOf(scene.value)?.units : '') ?? ''))
  /** 尺换成场景单位；换不了按原数。 */
  const inUnits = (ft: number): number => feetIn(ft, units.value) ?? ft
  const eyeOf = (cells: number): number => eyeHeight(explore.value, units.value, cells)
  /** 全队（不管“仅看此人”）。 */
  const everyone = computed((old: Viewer[] | undefined): Viewer[] => { const now = lookers(); return old && JSON.stringify(old) === JSON.stringify(now) ? old : now })
  function lookers(): Viewer[] {
    const s = scene.value
    if (!on.value || !s) return []
    const out: Viewer[] = [], people = new Set<string>()
    for (const t of here.value) {
      const person = tokenFlags(t).personId
      if (!gives(t) || (person && people.has(person))) continue
      if (person) people.add(person)
      const centre = tokenCentre(s as never, t), got = sensesOfToken(t), sight = t.sight as { angle?: unknown } | undefined, size = Math.max(Number(t.width ?? 1), Number(t.height ?? 1))
      out.push({
        id: String(t._id), x: centre.x, y: centre.y, eye: (Number(t.elevation) || 0) + eyeOf(size), size,
        senses: got.senses.map((x) => (x.range === undefined ? x : { ...x, range: inUnits(x.range) })),
        ...(got.sightFt !== undefined ? { sight: inUnits(got.sightFt) } : {}),
        ...(typeof sight?.angle === 'number' && sight.angle > 0 && sight.angle < 360 ? { angle: sight.angle, rotation: Number(t.rotation) || 0 } : {}),
        ...(statusesOf(t).includes('blinded') ? { blinded: true } : {}),
      })
    }
    // 收拢的队伍：算一个，一套默认感官
    for (const team of tokens.teams) {
      const state = tokens.stateOfTeam(team.who), m = state.marker
      // 队伍里一张人物卡都没有：标记自己就是队伍，照样看得见（不然刚开的战役放下队伍还是全黑）
      if (!m?.point || !(state.folded.length || !team.ids.length) || !state.markerHere) continue
      if (m.vision?.off || state.folded.some((x) => people.has(tokenFlags(x.token).personId ?? ''))) continue
      const own = m.vision?.darkvision, senses = (explore.value?.partySenses ?? []).map((x) => (own !== undefined && x.id.endsWith('darkvision') ? { ...x, range: own } : x))
      out.push({ id: `party:${team.who}`, x: m.point.x, y: m.point.y, eye: groundOf(s, map.level?._id) + eyeOf(1), senses: senses.filter((x) => x.range !== 0).map((x) => (x.range === undefined ? x : { ...x, range: inUnits(x.range) })) })
    }
    // 提供视野的场景灯：只看得见它自己照到的范围（官方也是这样）
    for (const l of facts.value!.lights) {
      const c = (l.doc.config ?? {}) as { bright?: unknown; dim?: unknown }
      if (l.doc.vision === true && l.doc.hidden !== true) out.push({ id: `light:${l.id}`, x: l.x, y: l.y, eye: Number(l.doc.elevation) || 0, senses: [], sight: Math.max(Number(c.bright) || 0, Number(c.dim) || 0) })
    }
    return out
  }
  /** 画面照着看的：仅看此人时只剩那一个。 */
  const viewers = computed((): Viewer[] => { const only = focus.value ? everyone.value.filter((v) => v.id === focus.value) : []; return only.length ? only : everyone.value })

  const reachSet = computed(() => scene.value?.flags?.[MAP_FLAG]?.reach)
  const reach = computed(() => (facts.value ? reachOf(facts.value, units.value, explore.value, reachSet.value, !!map.gridOn) : null))
  const cache = new ViewCache()
  /** 现在的视野；null = 不遮。 */
  const view = shallowRef<View | null>(null)
  /** 全队的视野：记探索用它（仅看此人时画面是一个人的，记的还是全队）。没聚焦时就是同一份。 */
  const partyView = shallowRef<View | null>(null)
  watch([on, viewers, everyone, facts, definitions, () => reach.value?.px, () => reach.value?.ignoreLight], () => {
    const see = (list: Viewer[]): View => computeView({ facts: facts.value!, viewers: list, definitions: definitions.value, reach: reach.value! }, cache)
    const can = on.value && facts.value && reach.value
    view.value = can ? see(viewers.value) : null
    partyView.value = !can ? null : viewers.value === everyone.value ? view.value : see(everyone.value)
  }, { immediate: true, flush: 'sync' })
  /** 走过的路要记探索：此刻的墙、灯、感官和这几个走路的，凑成一份交出去算（walk-explore.ts）。谁都不给视野 = null。 */
  function walkOf(paths: ReadonlyArray<{ who: string; points: Array<{ x: number; y: number }> }>): Omit<WalkJob, 'memory'> | null {
    const f = facts.value
    if (!on.value || !f || !reach.value) return null
    const walkers = paths.flatMap(({ who, points }): Walker[] => { const viewer = everyone.value.find((x) => x.id === who); const token = here.value.find((t) => t._id === who); return viewer && points.length ? [{ viewer, lamp: who.startsWith('party:') ? who : `token:${who}`, points, ...(token && token.locked !== true && tokenFlags(token).autoTurn !== false ? { turns: true } : {}) }] : [] })
    return walkers.length ? { facts: f, definitions: definitions.value, reach: reach.value, walkers } : null
  }
  const bounds = computed(() => (facts.value ? { width: facts.value.width, height: facts.value.height } : null))
  /** 别的图多大（撤销、搜索用）。 */
  const boundsOf = (sceneId: string): { width: number; height: number } | null => {
    const s = map.scenes.find((x) => x._id === sceneId)
    if (!s) return null
    const f = sceneRectOf(map.asWritten(s as never) as never)
    return { width: f.width, height: f.height }
  }

  // ───── 哪些棋子看不见 ─────
  watch([view, here, () => [...personStatus.values()]], () => {
    const v = view.value, s = scene.value, hidden = new Set<string>(), felt = new Set<string>(), dark = new Set<string>()
    if (v && s) {
      const ground = groundOf(s, map.level?._id)
      for (const t of here.value) {
        // 自己人（队伍、给视野的友善棋子）一直在
        if (isParty(t) || gives(t)) { if (v.at(tokenCentre(s as never, t)) === 'unseen') dark.add(`tokens:${t._id}`); continue }
        const state = statusesOf(t), got = v.at(tokenCentre(s as never, t), { invisible: state.includes('invisible'), airborne: (Number(t.elevation) || 0) > ground })
        if (got === 'unseen') hidden.add(`tokens:${t._id}`)
        else if (got === 'sensed') felt.add(`tokens:${t._id}`)
      }
    }
    if (!sameSet(map.unseen, hidden)) map.unseen = hidden.size ? hidden : NONE
    if (!sameSet(map.sensed, felt)) map.sensed = felt.size ? felt : NONE
    if (!sameSet(map.inDark, dark)) map.inDark = dark.size ? dark : NONE
    if (map.pickedThing && hidden.has(map.pickedThing)) map.clearSelection()
  }, { immediate: true })
  /** 画布收起来：不再遮。 */
  function reset(): void { focus.value = null; map.unseen = NONE; map.sensed = NONE; map.inDark = NONE }
  watch(() => map.pickedThing, (key) => { if (focus.value && key !== `tokens:${focus.value}`) focus.value = null })

  const ignoreLight = computed(() => !!reach.value?.ignoreLight)
  return { anyone: computed(() => everyone.value.length > 0), facts, reach, reachSet, walkOf, cell: computed(() => facts.value?.cell ?? 100), walkers, partyView, bounds, boundsOf, on, view, focus, ignoreLight, explore, definitions, sensesOfToken, gives, isParty, units, reset }
})
