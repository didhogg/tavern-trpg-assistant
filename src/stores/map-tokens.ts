// 棋子的全部动作（P8-6A）：放、搬、改、撤下、血量、解除同步、关联、转成人物。
// 数据规则在 core/map/token-data.ts；地图里的改动一次动作一步撤销（stores/map.ts writeTokens）；有人物卡的棋子改血改状态走人物自己那一条。
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { EntryRef } from '../library/scopes'
import { getSource } from '../library/sources'
import { activeRows, type StatusMeta } from '../core/status'
import { docId } from '../core/map/ids'
import { gridOf } from '../core/map/grid'
import { sceneRectOf } from '../core/map/scene-frame'
import { clampPlacement, snapPlacement, tokenFootprint } from '../core/map/space-place'
import { bringHere, fold, gatherAll, markerOf, mergeTeam, personOf, tokenCentre, placeTeam, renameTeam, splitTeam, takeOut, teamState, teamsOf, unfold, type PartyChange, type Team, type Where } from '../core/map/party-effective'
import { allTokens, assertPersonFree, attached, detached, findPersonToken, moveLinks, newToken, numberedName, tokenFlags, tokenRef, shownTokenName, withTokenFlags, type TokenAppearance, type TokenDoc, type TokenRuntime, type TokenSpot, type TokenTrpgFlags } from '../core/map/token-data'
import { applyRuntimeEdits, runtimeSheet } from '../core/map/token-status'
import { systemTokens } from '../rules/system-modules'
import { peopleProp } from '../rules/kernel/card-types'
import type { SheetEdit } from '../rules/kernel/frame/commands-sheet'
import { useAppStore } from './app'
import { useCampaignStore } from './campaign'
import { useMapStore } from './map'
import { usePersonStore } from './person'
import { useRosterStore } from './roster'
import { useStatusNames } from './status-names'
import { useStatusService } from './status-service'
import { useToastStore } from './toast'

const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
export const DEFAULT_TOKEN_FLAG = 'flags.tavern-trpg.token'
type Row = Record<string, unknown>
export type HpChange = { delta?: number; value?: number; max?: number; temp?: number }
interface SheetHp { attributes?: { hp?: { value?: number | null; max?: number | null; effectiveMax?: number | null; temp?: number | null } } }
const UNITS: Record<string, string> = { 轮: 'rounds', 回合: 'turns', 秒: 'seconds', 分钟: 'minutes', 小时: 'hours', 天: 'days', 月: 'months', 年: 'years' }
/** 棋子上记的持续是一句话（“10 轮”），带回人物时拆回数和单位。 */
function durationOf(text: string | undefined): { value: number; units: string } | null {
  const m = /(\d+)\s*(轮|回合|秒|分钟|小时|天|月|年)/.exec(text ?? '')
  return m ? { value: Number(m[1]), units: UNITS[m[2]!]! } : null
}
export interface TokenHp { value: number; max: number; temp: number }
export interface Point { x: number; y: number }

export const useMapTokensStore = defineStore('map-tokens', () => {
  const app = useAppStore(), campaign = useCampaignStore(), map = useMapStore(), roster = useRosterStore(), toast = useToastStore()

  const family = computed(() => (campaign.workspace ? app.svc().rules.get(campaign.workspace.ruleId)?.family ?? null : null))
  const specs = computed(() => systemTokens(family.value))
  const sceneOf = (id: string): Row => {
    const s = map.scenes.find((x) => x._id === id)
    if (!s) throw new Error('这张图已经不在了')
    return s as unknown as Row
  }
  const rowOf = (actorId: string) => roster.rows.find((r) => r.id === actorId) ?? null
  const actorsNow = (): Array<{ id: string; name?: string; adjustments?: Record<string, unknown> }> | undefined => (campaign.workspace?.data.kernel as { actors?: Array<{ id: string; name?: string; adjustments?: Record<string, unknown> }> } | undefined)?.actors
  /** 这个人还在不在（回收站里的不算在）。 */
  const personAlive = (actorId: string): boolean => actorsNow()?.some((a) => a.id === actorId && a.adjustments?.trashed !== true) ?? true
  const personName = (actorId: string): string | undefined => actorsNow()?.find((a) => a.id === actorId)?.name || rowOf(actorId)?.name || undefined
  const nameOf = (token: unknown): string => shownTokenName(token, personName)
  /** 删人之前记下的状态；撤销把他的棋子带回来时用。 */
  const lastState = new Map<string, TokenRuntime>()
  function stateFor(actorId: string): TokenRuntime {
    const hp = rowOf(actorId)?.hp
    return lastState.get(actorId) ?? (hp?.max ? { hp: { value: hp.value ?? 0, max: hp.max } } : {})
  }
  const spot = (scene: string, id: string): TokenSpot | null => allTokens(map.wholeMap).find((s) => !s.folded && s.scene === scene && s.token._id === id) ?? null
  function must(scene: string, id: string): TokenDoc {
    const s = spot(scene, id)
    if (!s) throw new Error('这枚棋子已经不在了')
    return s.token
  }
  /** 现在选中的那一枚（当前这张图）。 */
  const selected = computed(() => {
    const key = map.pickedThing, scene = map.current?._id
    if (!key?.startsWith('tokens:') || !scene) return null
    const found = spot(scene, key.slice(7))
    return found ? { scene, id: found.token._id, token: found.token, flags: tokenFlags(found.token) } : null
  })

  // ───────── 多选 ─────────
  /** 多选的棋子（当前这张图）；少于 2 枚时底栏按单枚走。 */
  const multi = ref<string[]>([])
  watch(() => [map.current?._id, map.wholeMap], () => { if (multi.value.length) multi.value = multi.value.filter((id) => !!map.current && !!spot(map.current._id, id)) })
  watch(() => map.current?._id, () => { multi.value = [] })
  watch(() => map.pickedThing, (key) => { if (key && !key.startsWith('tokens:')) multi.value = [] })
  function setMulti(ids: readonly string[]): void {
    const next = [...new Set(ids)]
    if (next.length === 1) { multi.value = []; map.openThing(`tokens:${next[0]}`); return }
    map.clearSelection(); multi.value = next
  }
  /** Shift 点、长按「多选」：已经单选着一枚的，它算第一个。 */
  function toggleMulti(id: string): void {
    const one = selected.value?.id
    const base = multi.value.length ? multi.value : one && one !== id ? [one] : []
    const next = base.includes(id) ? base.filter((x) => x !== id) : [...base, id]
    if (map.selected) map.clearSelection()
    multi.value = next
  }
  const clearMulti = (): void => { if (multi.value.length) multi.value = [] }
  const members = computed(() => (map.current ? multi.value.flatMap((id) => { const s = spot(map.current!._id, id); return s ? [{ id, token: s.token, flags: tokenFlags(s.token) }] : [] }) : []))
  /** 多选能做哪些（底栏和右栏同一个判断）：拖动、锁定总能做；里面有队员就不能整批改态度、设秘密、移走。 */
  const manyFree = computed(() => members.value.every((m) => !m.flags.personId || rowOf(m.flags.personId)?.category !== 'party'))
  const dispositionMany = (value: number): Promise<boolean> => many('已改态度', (t) => ({ ...t, disposition: value }))
  /** 一批一起改，一步撤销。 */
  function many(label: string, patch: (t: TokenDoc) => TokenDoc | null): Promise<boolean> {
    const scene = map.current?._id
    if (!scene) return Promise.resolve(false)
    return commit(label, members.value.map((m) => ({ scene, id: m.id, token: patch(structuredClone(m.token)) })))
  }
  const secretMany = (on: boolean): Promise<boolean> => many(on ? '已设为秘密' : '已取消秘密', (t) => ({ ...withTokenFlags(t, { secret: on || undefined }), ...(on ? {} : { hidden: false }) }))
  const lockMany = (on: boolean): Promise<boolean> => many(on ? '已锁定位置' : '已解锁', (t) => ({ ...t, locked: on }))
  const moveMany = (dx: number, dy: number): Promise<boolean> => many('棋子已移动', (t) => (t.locked === true ? t : { ...t, x: Math.round(Number(t.x) + dx), y: Math.round(Number(t.y) + dy) }))
  const removeMany = async (): Promise<void> => { if (await many(`已移走 ${members.value.length} 枚棋子`, () => null)) clearMulti() }

  // ───────── 位置 ─────────
  /** at = 画布上想让棋子中心落在哪；交回官方坐标（场景坐标）。snap = 按网格吸附；出图夹回来。 */
  function placeAt(sceneId: string, at: Point, box: { width: number; height: number; shape?: number }, snap: boolean): Point {
    const scene = sceneOf(sceneId), frame = sceneRectOf(scene as never), grid = snap ? gridOf(scene) : null
    const size = gridOf(scene)
    const free = tokenFootprint({ x: 0, y: 0, ...box }, size)
    const top = grid ? snapPlacement(at, box, grid) : { x: at.x - free.width / 2, y: at.y - free.height / 2 }
    const kept = clampPlacement(top, box, size, frame)
    return { x: Math.round(kept.x + frame.x), y: Math.round(kept.y + frame.y) }
  }
  const boxOf = (token: TokenDoc): { width: number; height: number; shape?: number } => ({ width: Number(token.width ?? 1), height: Number(token.height ?? 1), ...(typeof token.shape === 'number' ? { shape: token.shape } : {}) })

  async function commit(label: string | null, changes: Parameters<typeof map.writeTokens>[0], links?: Parameters<typeof map.writeTokens>[1]): Promise<boolean> {
    try {
      const mark = map.undoMark()
      await map.writeTokens(changes, links)
      if (label && map.undoMark() !== mark) map.undoToast(label, mark)
      return true
    } catch (e) { toast.error(`没改成：${said(e)}`); return false }
  }

  // ───────── 放到图上 ─────────
  /** 人物的默认棋子样子（头像与 Token 窗口存的）；没设过就用头像套圆框。 */
  async function personAppearance(actorId: string): Promise<{ appearance: TokenAppearance; src: string }> {
    const key = campaign.owner?.ownerKey
    const out = key ? await app.svc().backend.people.sheet(key, actorId, { kind: 'page', parts: [] }) : null
    const flags = out?.status === 'complete' ? (out.result as unknown as { flags?: { 'tavern-trpg'?: { token?: TokenAppearance } } }).flags : undefined
    const own = flags?.['tavern-trpg']?.token ?? {}
    return { appearance: own, src: own.src ?? rowOf(actorId)?.img ?? '' }
  }
  const dispositionOf = (actorId: string): number => ({ party: 1, npc: 0, enemy: -1 })[rowOf(actorId)?.category ?? 'npc'] ?? 0

  /** 名册人物：图上已经有 = 搬过来（同一枚），没有才新建。交回棋子编号。 */
  async function placePerson(actorId: string, at: Point, snap = true): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id
    if (!scene) return null
    const found = findPersonToken(map.wholeMap, actorId), name = personName(actorId) ?? '人物'
    if (found && !found.folded) {
      const token = { ...found.token, ...placeAt(scene, at, boxOf(found.token), snap), ...(level ? { level } : {}) }
      const id = token._id
      const moved = found.scene === scene
        ? await commit(`已把「${name}」搬过来`, [{ scene, id, token }])
        : await commit(`已把「${name}」搬过来`, [{ scene: found.scene, id, token: null }, { scene, id, token }], moveLinks(map.wholeMap, tokenRef(found.scene, id), tokenRef(scene, id)))
      if (moved) map.openThing(`tokens:${id}`)
      return moved ? id : null
    }
    const box = await freshPerson(actorId)
    if (found?.folded) {
      // 收着的人拖到图上 = 从标记里拿出来放下
      const token = { ...found.token, ...placeAt(scene, at, boxOf(found.token), snap) }
      const step = takeOut(map.wholeMap, [actorId], { scene, ...(level ? { level } : {}), token })
      try { await map.writeParty(step, `已放下「${name}」`) } catch (e) { toast.error(`没改成：${said(e)}`); return null }
      map.openThing(`tokens:${token._id}`)
      return token._id
    }
    try { assertPersonFree(map.wholeMap, actorId) } catch (e) { toast.info(said(e)); return null }
    const token = { ...box, ...placeAt(scene, at, boxOf(box), snap), ...(level ? { level } : {}) }
    const id = token._id
    return (await commit(`已放上「${name}」`, [{ scene, id, token }])) ? (map.openThing(`tokens:${id}`), id) : null
  }
  /** 给人物做一枚新棋子（位置另定）。 */
  async function freshPerson(actorId: string): Promise<TokenDoc> {
    const { appearance, src } = await personAppearance(actorId)
    return newToken({ id: docId(), name: personName(actorId) ?? '人物', x: 0, y: 0, width: appearance.width ?? 1, height: appearance.height ?? 1, src, disposition: dispositionOf(actorId), flags: { personId: actorId, ...(Object.keys(appearance).length ? { appearance } : {}) } })
  }

  // ───────── 队伍 ─────────
  const partyIds = (): string[] => map.members.map((m) => m.id)
  const teams = computed<Team[]>(() => teamsOf(map.wholeMap, partyIds()))
  const teamBy = (who: string): Team => teams.value.find((t) => t.who === who) ?? teams.value[0]!
  const stateOfTeam = (who: string) => teamState(map.wholeMap, teamBy(who), map.current?._id, map.level?._id)
  async function step(label: string, make: () => PartyChange): Promise<boolean> {
    try { await map.writeParty(make(), label); return true } catch (e) { toast.error(`没改成：${said(e)}`); return false }
  }
  const spotHere = (at: Point): Where => {
    const scene = map.current?._id
    if (!scene) throw new Error('请先打开地图')
    return { scene, ...(map.level?._id ? { level: map.level._id } : {}), point: at }
  }
  /** 收拢本层：当前图当前层展开着的队员。 */
  const foldTeam = (who: string): Promise<boolean> => step('已收拢', () => fold(map.wholeMap, who, stateOfTeam(who).here))
  const unfoldTeam = (who: string): Promise<boolean> => step('已展开', () => unfold(map.wholeMap, who))
  /** 放置整队：标记放到 at，没放过的人围着展开。 */
  async function placeTeamAt(who: string, at: Point): Promise<boolean> {
    let fresh: TokenDoc[]
    try { fresh = await Promise.all(stateOfTeam(who).none.map(freshPerson)) } catch (e) { toast.error(`没读出队员的样子：${said(e)}`); return false }
    return step('已放置整队', () => placeTeam(map.wholeMap, who, spotHere(at), fresh))
  }
  const bringTeam = (who: string, at: Point): Promise<boolean> => step('已带到这里', () => bringHere(map.wholeMap, teamBy(who), spotHere(at)))
  const splitParty = (ids: readonly string[], name: string): Promise<boolean> => step(`已分出「${name}」`, () => splitTeam(map.wholeMap, partyIds(), { id: docId(), name, members: [...ids] }))
  const mergeGroup = (groupId: string): Promise<boolean> => step('已并回主队', () => mergeTeam(map.wholeMap, groupId))
  const renameGroup = (groupId: string, name: string): Promise<boolean> => step('小队已改名', () => renameTeam(map.wholeMap, groupId, name))
  /** 全部汇合；主队还没有标记时由调用方给 at（画布坐标）。 */
  const gatherTeams = (at?: Point): Promise<boolean> => step('已全部汇合', () => gatherAll(map.wholeMap, partyIds(), at ? spotHere(at) : undefined))
  const hasMainMarker = (): boolean => !!markerOf(map.wholeMap, 'party')?.point
  /** 一枚棋子中心的画布坐标。 */
  const centreOf = (sceneId: string, token: TokenDoc): Point => tokenCentre(sceneOf(sceneId), token)
  /** 多选里全是同一编组展开着的队员时，是哪个编组；否则 null。 */
  const multiTeam = computed<Team | null>(() => {
    const ids = members.value.map((m) => m.flags.personId ?? '')
    return ids.length ? teams.value.find((t) => ids.every((id) => t.ids.includes(id))) ?? null : null
  })
  async function foldMulti(): Promise<boolean> {
    const team = multiTeam.value, scene = map.current?._id
    if (!team || !scene) return false
    const spots = members.value.flatMap((m) => { const x = spot(scene, m.id); return x ? [x] : [] })
    const done = await step('已收拢', () => fold(map.wholeMap, team.who, spots))
    if (done) clearMulti()
    return done
  }
  // 名单里改了分类、不再是队员的：图上的棋子照旧同步；收着的先放到标记旁边
  watch(() => {
    const folded = allTokens(map.wholeMap).filter((x) => x.folded).map((x) => tokenFlags(x.token).personId ?? '')
    return folded.filter((id) => { const r = rowOf(id); return !!r && r.category !== 'party' && personAlive(id) }).join('|')
  }, (ids) => { if (ids && !map.readOnly) void step('不在队伍里的人已放到标记旁边', () => takeOut(map.wholeMap, ids.split('|'))) }, { immediate: true })

  async function entryItem(ref: EntryRef): Promise<Row | null> {
    const key = campaign.owner?.ownerKey
    if (!key) return null
    const library = await app.svc().backend.kernelSave.libraryOf(key)
    const got = await app.svc().backend.library.scoped.detail(library, ref, { browse: true })
    return got && !('hidden' in got) ? got.item as Row : null
  }
  /** 作者给这条登记的棋子图的网址（只存链接）；没有 = 空，画布上画圆框加名字首字。 */
  async function entryArt(ref: EntryRef, item: Row): Promise<string> {
    const images = app.svc().backend.library.images
    try {
      const path = await images.token(getSource(ref.set).codeSet, ref.prop, item)
      return path ? images.urls(ref.set, /^https?:/.test(path) ? { type: 'external', url: path } : { type: 'internal', path })[0] ?? '' : ''
    } catch (e) { console.warn('[trpg-assistant] 棋子图地址没算出来', e); return '' }
  }
  /** 资料库直拖：每拖一次一枚，名字自动编号，起始血量等按规则体系登记的读。 */
  async function placeEntry(ref: EntryRef, label: string, at: Point, snap = true): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id, spec = specs.value
    if (!scene || !spec) return null
    let item: Row | null
    try { item = await entryItem(ref) } catch (e) { toast.error(`没读出「${label}」：${said(e)}`); return null }
    const stats = item ? spec.stats(item) : {}, box = { width: stats.size ?? 1, height: stats.size ?? 1 }
    const id = docId(), name = numberedName(map.wholeMap, ref, label), src = item ? await entryArt(ref, item) : ''
    const runtime: TokenRuntime = { ...(stats.hp !== undefined ? { hp: { value: stats.hp, max: stats.hp } } : {}), ...(stats.ac !== undefined ? { ac: stats.ac } : {}), ...(stats.speed ? { speed: stats.speed } : {}) }
    const token = newToken({ id, name, ...placeAt(scene, at, box, snap), ...box, level, src, disposition: spec.entries.find((e) => e.prop === ref.prop)?.disposition ?? 0, flags: { entryRef: { set: ref.set, prop: ref.prop, hash: ref.hash }, ...(Object.keys(runtime).length ? { runtime } : {}) } })
    return (await commit(`已放上「${name}」`, [{ scene, id, token }])) ? (map.openThing(`tokens:${id}`), id) : null
  }
  async function placeBlank(at: Point, src = '', snap = true): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id
    if (!scene) return null
    const n = allTokens(map.wholeMap).filter((s) => /^临时棋子 \d+$/.test(String(s.token.name))).length + 1
    const id = docId(), name = `临时棋子 ${n}`
    const token = newToken({ id, name, ...placeAt(scene, at, { width: 1, height: 1 }, snap), level, src })
    return (await commit(`已放上「${name}」`, [{ scene, id, token }])) ? (map.openThing(`tokens:${id}`), id) : null
  }

  // ───────── 改这一枚 ─────────
  const update = (scene: string, id: string, label: string | null, patch: (t: TokenDoc) => TokenDoc): Promise<boolean> =>
    commit(label, [{ scene, id, token: patch(structuredClone(must(scene, id))) }])
  const setOfficial = (scene: string, id: string, label: string | null, fields: Row): Promise<boolean> => update(scene, id, label, (t) => ({ ...t, ...fields }))
  const setFlags = (scene: string, id: string, label: string | null, patch: { [K in keyof TokenTrpgFlags]?: TokenTrpgFlags[K] | undefined }, fields: Row = {}): Promise<boolean> =>
    update(scene, id, label, (t) => ({ ...withTokenFlags(t, patch), ...fields }))
  /** 秘密只有一种记号：取消时原件带来的 hidden 也一起放开。 */
  const setSecret = (scene: string, id: string, on: boolean): Promise<boolean> => setFlags(scene, id, on ? '已设为秘密' : '已取消秘密', { secret: on || undefined }, on ? {} : { hidden: false })
  const moveTo = (scene: string, id: string, centre: Point, snap = true): Promise<boolean> => {
    const t = must(scene, id)
    return setOfficial(scene, id, '棋子已移动', { ...placeAt(scene, centre, boxOf(t), snap) })
  }
  /** 改占格：中心不动。 */
  function resize(scene: string, id: string, size: number): Promise<boolean> {
    const t = must(scene, id), frame = sceneRectOf(sceneOf(scene) as never), box = tokenFootprint({ x: Number(t.x), y: Number(t.y), ...boxOf(t) }, gridOf(sceneOf(scene)))
    const centre = { x: Number(t.x) - frame.x + box.width / 2, y: Number(t.y) - frame.y + box.height / 2 }
    return setOfficial(scene, id, '已改占格', { width: size, height: size, ...placeAt(scene, centre, { ...boxOf(t), width: size, height: size }, false) })
  }
  /** 叠放顺序：官方 token.sort，大的在上。 */
  function restack(scene: string, id: string, to: 'top' | 'bottom'): Promise<boolean> {
    const sorts = allTokens(map.wholeMap).filter((s) => s.scene === scene && !s.folded && s.token._id !== id).map((s) => Number(s.token.sort ?? 0))
    const sort = to === 'top' ? Math.max(0, ...sorts) + 1 : Math.min(0, ...sorts) - 1
    return setOfficial(scene, id, to === 'top' ? '已置顶' : '已置底', { sort })
  }
  const remove = async (scene: string, id: string): Promise<boolean> => {
    const t = must(scene, id), name = String(t.name ?? '棋子')
    const done = await commit(tokenFlags(t).personId ? `已撤下「${name}」` : `已删除「${name}」`, [{ scene, id, token: null }])
    if (done) map.clearSelection()
    return done
  }
  /** 复制一枚（有人物卡的没有分身）。 */
  async function duplicate(scene: string, id: string): Promise<string | null> {
    const t = must(scene, id), flags = tokenFlags(t)
    if (flags.personId) { toast.info('有人物卡的棋子只有一枚，要几个就在名册里复制人物'); return null }
    const size = gridOf(sceneOf(scene))?.size ?? 100, next = docId(), ref = flags.entryRef
    const name = ref ? numberedName(map.wholeMap, ref, String(t.name ?? '').replace(/ \d+$/, '')) : String(t.name ?? '棋子')
    const token = { ...structuredClone(t), _id: next, name, x: Number(t.x) + size, y: Number(t.y) }
    return (await commit(`已复制「${name}」`, [{ scene, id: next, token }])) ? (map.openThing(`tokens:${next}`), next) : null
  }

  // ───────── 血量和状态 ─────────
  function hpOf(token: TokenDoc): TokenHp | null {
    const flags = tokenFlags(token)
    if (flags.personId) {
      const person = usePersonStore()
      const hp = (person.id === flags.personId ? (person.sheet?.system as SheetHp | undefined)?.attributes?.hp : null) ?? rowOf(flags.personId)?.hp
      return hp && hp.max !== null && hp.max !== undefined ? { value: hp.value ?? 0, max: hp.effectiveMax ?? hp.max, temp: hp.temp ?? 0 } : null
    }
    const hp = flags.runtime?.hp
    return hp ? { value: hp.value, max: hp.max, temp: hp.temp ?? 0 } : null
  }
  /** 没有人物卡的棋子：改自己记的那份。 */
  const setRuntime = (scene: string, id: string, label: string | null, patch: (r: TokenRuntime) => TokenRuntime): Promise<boolean> =>
    update(scene, id, label, (t) => withTokenFlags(t, { runtime: patch(tokenFlags(t).runtime ?? {}) }))
  /** 改生命一个接一个做，每次按最新的值算：连点两下 -1 就是扣 2。右栏和底栏共用。 */
  let hpQueue: Promise<unknown> = Promise.resolve()
  function setHp(scene: string, id: string, next: HpChange): Promise<boolean> {
    const run = hpQueue.then(() => writeHp(scene, id, next))
    hpQueue = run.catch(() => undefined)
    return run
  }
  async function writeHp(scene: string, id: string, next: HpChange): Promise<boolean> {
    const t = must(scene, id), personId = tokenFlags(t).personId, name = nameOf(t)
    let now = hpOf(t)
    if (personId) {
      try {
        const hp = ((await useStatusService().read(personId)).system as SheetHp | undefined)?.attributes?.hp
        if (hp && hp.max != null) now = { value: hp.value ?? 0, max: hp.effectiveMax ?? hp.max, temp: hp.temp ?? 0 }
      } catch (e) { toast.error(`没读出${name}现在的生命：${said(e)}`); return false }
    }
    const wanted = next.delta !== undefined ? (now ? now.value + next.delta : undefined) : next.value
    const value = wanted !== undefined ? Math.max(0, Math.round(wanted)) : now?.value ?? 0
    const temp = next.temp !== undefined ? Math.max(0, Math.round(next.temp)) : undefined
    const label = temp !== undefined ? `${name}临时生命改为 ${temp}` : `${name}生命改为 ${Math.min(value, now?.max ?? value)}`
    if (personId) {
      const edits: SheetEdit[] = [
        ...(wanted !== undefined ? [{ kind: 'set' as const, path: 'system.attributes.hp.value', value: Math.min(value, now?.max ?? value) }] : []),
        ...(temp !== undefined ? [{ kind: 'set' as const, path: 'system.attributes.hp.temp', value: temp }] : []),
      ]
      return useStatusService().apply(personId, label, edits)
    }
    return setRuntime(scene, id, label, (r) => {
      const max = next.max !== undefined ? Math.max(1, Math.round(next.max)) : r.hp?.max ?? Math.max(1, value)
      const keep = temp ?? r.hp?.temp
      return { ...r, hp: { value: Math.min(next.max !== undefined && !r.hp ? max : value, max), max, ...(keep ? { temp: keep } : {}) } }
    })
  }
  /** 状态栏 / 添加窗口用的读数和写入（没有人物卡的棋子）。 */
  const statusSheet = (scene: string, id: string) => runtimeSheet(tokenFlags(must(scene, id)).runtime ?? {})
  async function applyStatus(scene: string, id: string, label: string, edits: SheetEdit[]): Promise<boolean> {
    const statuses = useStatusNames().statuses as StatusMeta[]
    try { return await setRuntime(scene, id, label, (r) => applyRuntimeEdits(r, edits, statuses, docId)) } catch (e) { toast.error(`${label}失败：${said(e)}`); return false }
  }

  // ───────── 和人物卡的关系 ─────────
  /** 人物现在的状态记成棋子自己的一份（解除同步、人物进回收站时用）。 */
  async function personState(actorId: string): Promise<TokenRuntime> {
    const row = rowOf(actorId), sheet = await useStatusService().read(actorId)
    const names = useStatusNames()
    await names.load()
    const lines = activeRows(sheet, names.statuses).filter((r) => !r.passive)
    const statuses = lines.flatMap((r) => (r.kind === 'status' && r.statusId ? [r.statusId] : []))
    const exhaustion = lines.find((r) => r.statusId === 'exhaustion')?.level
    const effects = lines.filter((r) => r.kind === 'effect' || r.kind === 'concentration').map((r) => ({ id: docId(), name: r.name, kind: 'custom' as const, ...(r.duration ? { duration: r.duration } : {}) }))
    const hp = row?.hp
    return {
      ...(hp && hp.max ? { hp: { value: hp.value ?? 0, max: hp.effectiveMax ?? hp.max, ...(hp.temp ? { temp: hp.temp } : {}) } } : {}),
      ...(row?.ac != null ? { ac: row.ac } : {}), ...(row?.speed != null ? { speed: `${row.speed} 尺` } : {}),
      ...(statuses.length ? { statuses } : {}), ...(exhaustion ? { statusLevels: { exhaustion } } : {}), ...(effects.length ? { effects } : {}),
    }
  }
  async function unlink(scene: string, id: string): Promise<boolean> {
    const actorId = tokenFlags(must(scene, id)).personId
    if (!actorId) return false
    let state: TokenRuntime
    try { state = await personState(actorId) } catch (e) { toast.error(`没读出人物现在的状态，没有解除：${said(e)}`); return false }
    const done = await update(scene, id, '已解除同步（原人物的笔记仍留在人物卡）', (t) => ({ ...detached(t, state), name: nameOf(t) }))
    return done
  }
  /** 关联已有人物：采用人物现在的状态；棋子上的笔记和关联并进人物。对方已有棋子 = 不做，交回那一枚的位置。 */
  async function link(scene: string, id: string, actorId: string): Promise<{ ok: true } | { ok: false; taken?: TokenSpot }> {
    const taken = findPersonToken(map.wholeMap, actorId)
    if (taken && taken.token._id !== id) return { ok: false, taken }
    const t = must(scene, id), name = rowOf(actorId)?.name ?? '人物'
    const ok = await commit(`已关联「${name}」，采用人物现在的状态`, [{ scene, id, token: attached(t, actorId) }], moveLinks(map.wholeMap, tokenRef(scene, id), { kind: 'actor', actor: actorId }))
    return { ok }
  }
  /** 能不能「转成人物」：只有人物内核支持的那一类资料。 */
  const canConvert = (token: TokenDoc): boolean => {
    const ref = tokenFlags(token).entryRef, rule = campaign.workspace?.ruleId
    return !!ref && !!rule && ref.prop === peopleProp(rule)
  }
  /**
   * 转成人物 / 建为新人物：先建人物拿到编号，再带上当前血量、状态和样子，带成了才绑定。
   * 建人物失败 = 棋子不变；带状态或绑定失败 = 棋子原样，交回人物编号，让界面给「立即关联」，不重复建卡。
   */
  async function convert(scene: string, id: string, name: string, category: 'party' | 'npc' | 'enemy'): Promise<{ actorId: string | null; linked: boolean }> {
    const t = must(scene, id), ref = tokenFlags(t).entryRef
    const actorId = ref && canConvert(t) ? await roster.addOneFromTemplate(ref, name, category) : await roster.addBlank(name, category)
    if (!actorId) return { actorId: null, linked: false }
    return { actorId, linked: await finishConvert(scene, id, actorId, name) }
  }
  /** 已经带过状态的人物：只差绑定时不再带第二遍。 */
  const brought = new Set<string>()
  async function finishConvert(scene: string, id: string, actorId: string, name: string): Promise<boolean> {
    try {
      const t = must(scene, id)
      if (!brought.has(actorId)) {
        if (!(await useStatusService().apply(actorId, `${name}带上棋子现在的状态`, carried(t, name)))) return false
        brought.add(actorId)
      }
      return (await link(scene, id, actorId)).ok
    } catch (e) { toast.error(`人物已经建好，但没关联上：${said(e)}`); return false }
  }
  /** 棋子身上要带给新人物的东西。 */
  function carried(t: TokenDoc, name: string): SheetEdit[] {
    const flags = tokenFlags(t), runtime = flags.runtime ?? {}, hp = runtime.hp
    const src = (t.texture as { src?: string } | undefined)?.src
    return [
      { kind: 'set', path: 'name', value: name },
      ...(hp ? [{ kind: 'set' as const, path: 'system.attributes.hp.max', value: hp.max }, { kind: 'set' as const, path: 'system.attributes.hp.value', value: hp.value }] : []),
      ...(hp?.temp ? [{ kind: 'set' as const, path: 'system.attributes.hp.temp', value: hp.temp }] : []),
      ...(runtime.statuses ?? []).map((statusId): SheetEdit => ({ kind: 'status', statusId, active: true })),
      ...(runtime.statusLevels?.exhaustion ? [{ kind: 'set' as const, path: 'system.attributes.exhaustion', value: runtime.statusLevels.exhaustion }] : []),
      ...(runtime.effects ?? []).map((e): SheetEdit => {
        const duration = durationOf(e.duration)
        return { kind: 'effectCreate', data: { name: e.name, disabled: !!e.disabled, ...(duration ? { duration } : {}), ...(e.description ? { description: `<p>${e.description}</p>` } : {}), flags: { 'tavern-trpg': { manual: true, ...(e.kind === 'disease' ? { kind: 'disease', sourceRef: e.sourceRef } : {}) } } } }
      }),
      ...(flags.appearance || src ? [{ kind: 'set' as const, path: DEFAULT_TOKEN_FLAG, value: { ...(flags.appearance ?? {}), ...(src ? { src } : {}), width: Number(t.width ?? 1), height: Number(t.height ?? 1) } }] : []),
    ]
  }

  /**
   * 人物进回收站 / 彻底删除之前调：先取当前状态；交回的函数在删成之后调，把那枚棋子变成独立的（外观、位置、当前状态留着）。
   * 取状态失败就抛错，棋子不动。恢复人物不会反向覆盖这枚棋子。
   */
  async function beforeRemovePeople(actorIds: readonly string[]): Promise<() => Promise<void>> {
    const found: Array<{ spot: TokenSpot; state: TokenRuntime }> = []
    for (const actorId of actorIds) {
      const s = findPersonToken(map.wholeMap, actorId)
      if (!s) continue
      const state = await personState(actorId)
      lastState.set(actorId, state)
      found.push({ spot: s, state })
    }
    return async () => {
      const stowed = found.filter((f) => f.spot.folded)
      if (stowed.length) {
        const out = takeOut(map.wholeMap, stowed.map((f) => tokenFlags(f.spot.token).personId!))
        out.tokens = out.tokens.map((c) => { const f = stowed.find((x) => x.spot.token._id === c.id); return f && c.token ? { ...c, token: { ...detached(c.token, f.state), name: nameOf(f.spot.token) } } : c })
        try { await map.writeParty(out) } catch (e) { toast.error(`收着的棋子没放出来：${said(e)}`) }
      }
      for (const { spot: s, state } of found.filter((f) => !f.spot.folded)) {
        const now = spot(s.scene, s.token._id)?.token ?? s.token
        await commit(null, [{ scene: s.scene, id: s.token._id, token: { ...detached(now, state), name: nameOf(s.token) } }])
      }
      if (found.length) toast.info(`原人物已移除，它的棋子留在图上，不再同步`)
    }
  }

  return { personOf, hasMainMarker, centreOf, teams, stateOfTeam, foldTeam, unfoldTeam, placeTeamAt, bringTeam, splitParty, mergeGroup, renameGroup, gatherTeams, multiTeam, foldMulti, freshPerson, personAlive, personName, nameOf, stateFor, finishConvert, family, specs, selected, multi, members, manyFree, dispositionMany, setMulti, toggleMulti, clearMulti, secretMany, lockMany, moveMany, removeMany, spot, placeAt, placePerson, placeEntry, placeBlank, update, setOfficial, setFlags, setSecret, moveTo, resize, restack, remove, duplicate, hpOf, setHp, setRuntime, statusSheet, applyStatus, unlink, link, canConvert, convert, beforeRemovePeople }
})
