// 棋子的全部动作（P8-6A）：放、搬、改、撤下、血量、解除同步、关联、转成人物。
// 数据规则在 core/map/token-data.ts；地图里的改动一次动作一步撤销（stores/map.ts writeTokens）；有人物卡的棋子改血改状态走人物自己那一条。
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { EntryRef } from '../library/scopes'
import { getSource } from '../library/sources'
import type { StatusMeta } from '../core/status'
import { docId } from '../core/map/ids'
import { gridOf } from '../core/map/grid'
import { sceneRectOf } from '../core/map/scene-frame'
import { clampPlacement, snapPlacement, tokenFootprint } from '../core/map/space-place'
import { landed, lifted } from '../core/map/elevation'
import { bringHere, fold, gatherAll, markerOf, mergeTeam, personOf, tokenCentre, placeTeamHere, renameTeam, splitTeam, takeOut, teamState, teamsOf, unfold, type PartyChange, type Team, type Where, setLeader, type PartyVision } from '../core/map/party-effective'
import { allTokens, assertPersonFree, attached, findPersonToken, moveLinks, newToken, numberedName, tokenFlags, tokenRef, shownTokenName, withTokenFlags, type TokenAppearance, type TokenDoc, type TokenRuntime, type TokenSpot, type TokenTrpgFlags } from '../core/map/token-data'
import { independent, type GonePerson } from '../core/map/token-gone'
import { ownImage, tokenLook, usableImage, type TokenLook } from '../core/map/token-look'
import { MAP_FLAG } from '../core/map/data'
import { editsOfRuntime, runtimeOfPerson } from '../core/map/token-state'
import { takeDamage, takeHeal } from '../core/map/token-hp'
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
export type HpChange = { delta?: number; value?: number; max?: number; temp?: number; damage?: number; heal?: number }
interface SheetHp { attributes?: { hp?: { value?: number | null; max?: number | null; effectiveMax?: number | null; temp?: number | null } } }
const withoutBase = (appearance: TokenAppearance | undefined): TokenAppearance => { const { base: _b, ...rest } = appearance ?? {}; return rest }
/** 存到人物身上的样子：默认值不写，格式固定（好比对有没有变）。 */
function tidyLook(d: TokenAppearance): TokenAppearance {
  const v = d.view
  return {
    ...(d.src ? { src: d.src } : {}), ...(d.shape && d.shape !== 'round' ? { shape: d.shape } : {}), ...(d.ring ? { ring: d.ring } : {}), ...(d.back ? { back: d.back } : {}),
    ...(v && (v.x || v.y || v.scale !== 1) ? { view: v } : {}), ...((d.width ?? 1) !== 1 ? { width: d.width } : {}), ...((d.height ?? 1) !== 1 ? { height: d.height } : {}),
  }
}
type Actor = { id: string; name?: string; adjustments?: Record<string, unknown>; doc?: { img?: unknown; flags?: { 'tavern-trpg'?: { token?: TokenAppearance } } } }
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
  const actorsNow = (): Actor[] | undefined => (campaign.workspace?.data.kernel as { actors?: Actor[] } | undefined)?.actors
  /** 这个人还在不在（回收站里的不算在）。 */
  const personAlive = (actorId: string): boolean => actorsNow()?.some((a) => a.id === actorId && a.adjustments?.trashed !== true) ?? true
  const personName = (actorId: string): string | undefined => actorsNow()?.find((a) => a.id === actorId)?.name || rowOf(actorId)?.name || undefined
  const nameOf = (token: unknown): string => shownTokenName(token, personName)
  // ───────── 样子（token-look.ts） ─────────
  const avatarOf = (actorId: string): string => usableImage(actorsNow()?.find((a) => a.id === actorId)?.doc?.img ?? rowOf(actorId)?.img)
  /** 人物身上记的棋子样子；没设过 = 空对象（跟着头像）。 */
  const wornBy = (actorId: string): TokenAppearance => withoutBase(actorsNow()?.find((a) => a.id === actorId)?.doc?.flags?.['tavern-trpg']?.token)
  /** 写人物棋子样子的唯一入口（null = 恢复默认）：人物开没开着都能写，走改生命那条路，一步撤销。 */
  async function setPersonLook(actorId: string, look: TokenAppearance | null, label = '已换棋子图'): Promise<boolean> {
    const next = look ? tidyLook(look) : {}
    if (JSON.stringify(next) === JSON.stringify(tidyLook(wornBy(actorId)))) return true
    return useStatusService().apply(actorId, label, [{ kind: 'set', path: DEFAULT_TOKEN_FLAG, remove: true }, ...(Object.keys(next).length ? [{ kind: 'set' as const, path: DEFAULT_TOKEN_FLAG, value: next }] : [])])
  }
  const lookOf = (token: TokenDoc): TokenLook => { const id = tokenFlags(token).personId; return tokenLook({ ...token, name: nameOf(token) }, id ? avatarOf(id) : null) }
  /** 名册里的人：图上有他的棋子照那一枚，没有照他的默认棋子图和头像。 */
  function personLook(actorId: string): TokenLook {
    const spot = findPersonToken(map.wholeMap, actorId)
    if (spot) return lookOf(spot.token)
    const own = actorsNow()?.find((a) => a.id === actorId)?.doc?.flags?.['tavern-trpg']?.token ?? {}
    return tokenLook({ name: personName(actorId) ?? '', disposition: dispositionOf(actorId), texture: { src: own.src }, flags: { [MAP_FLAG]: { appearance: own } } }, avatarOf(actorId))
  }
  // ───────── 人物没了的唯一收口（返工 §5.1） ─────────
  /** 没了的人当时什么样：撤销旧的地图步骤把他的棋子带回来时也用这一份。各战役的人物编号会重复：换战役、读档、切分支就清掉。 */
  const remembered = new Map<string, GonePerson>()
  let rememberedFor = ''
  function goneMap(): Map<string, GonePerson> {
    const now = `${campaign.owner?.ownerKey}|${campaign.contextVersion}`
    if (now !== rememberedFor) { rememberedFor = now; remembered.clear() }
    for (const id of remembered.keys()) if (personAlive(id)) remembered.delete(id)
    return remembered
  }
  function personThen(actorId: string, before: readonly Actor[] | undefined): GonePerson {
    const actor = before?.find((a) => a.id === actorId) ?? actorsNow()?.find((a) => a.id === actorId), row = rowOf(actorId)
    const src = usableImage(actor?.doc?.img ?? row?.img)
    return { state: runtimeOfPerson(actor, lineOf(row)), ...(actor?.name || row?.name ? { name: actor?.name || row!.name } : {}), ...(src ? { src } : {}), ...(actor ? { look: withoutBase(actor.doc?.flags?.['tavern-trpg']?.token) } : {}) }
  }
  const goneFor = (actorId: string): GonePerson => goneMap().get(actorId) ?? personThen(actorId, undefined)
  /**
   * 写着 personId、而这个人不在名单里或在回收站的棋子（含收着的）变成独立的。一次写完，不进地图撤销历史。
   * before = 这次写入之前的名单（当时的状态从那里取）；读档时没有。campaign 在写完、读档、打开战役之后调，别处不许自己接。
   */
  function settleGonePeople(before?: readonly Actor[]): Promise<void> {
    // 同步记下没了的人当时什么样，晚一点读就没了
    for (const a of before ?? []) if (a.adjustments?.trashed !== true && !personAlive(a.id)) goneMap().set(a.id, personThen(a.id, before))
    return map.settlePeople((personId) => (personAlive(personId) ? null : goneMap().get(personId) ?? personThen(personId, before)))
      .then((changed) => { if (changed) toast.info('原人物已移除，它的棋子留在图上，不再同步') })
      .catch((e: unknown) => { toast.error(`人物没了的棋子没处理好：${said(e)}`) })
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
  watch([() => map.current?._id, () => map.wholeMap], () => { if (multi.value.length) multi.value = multi.value.filter((id) => !!map.current && !!spot(map.current._id, id)) })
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
    const scene = map.asWritten(sceneOf(sceneId) as Record<string, unknown>), frame = sceneRectOf(scene as never), grid = snap ? gridOf(scene) : null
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
  const dispositionOf = (actorId: string): number => ({ party: 1, npc: 0, enemy: -1 })[rowOf(actorId)?.category ?? 'npc'] ?? 0

  /** 名册人物：图上已经有 = 搬过来（同一枚），没有才新建。交回棋子编号。 */
  /** open = 放完选中它（左栏放的照旧选中；右栏放的停在原来那一页）。 */
  async function placePerson(actorId: string, at: Point, snap = true, open = true): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id
    if (!scene) return null
    const found = findPersonToken(map.wholeMap, actorId), name = personName(actorId) ?? '人物'
    if (found && !found.folded) {
      const token = { ...landed(lifted(found.token, sceneOf(found.scene), found.token.level as string | undefined), map.current, level), ...placeAt(scene, at, boxOf(found.token), snap), ...(level ? { level } : {}) }
      const id = token._id
      const moved = found.scene === scene
        ? await commit(`已把「${name}」搬过来`, [{ scene, id, token }])
        : await commit(`已把「${name}」搬过来`, [{ scene: found.scene, id, token: null }, { scene, id, token }], moveLinks(map.wholeMap, tokenRef(found.scene, id), tokenRef(scene, id)))
      if (moved && open) map.openThing(`tokens:${id}`)
      return moved ? id : null
    }
    const box = await freshPerson(actorId)
    if (found?.folded) {
      // 收着的人拖到图上 = 从标记里拿出来放下
      const token = { ...found.token, ...placeAt(scene, at, boxOf(found.token), snap) }
      const step = takeOut(map.wholeMap, [actorId], { scene, ...(level ? { level } : {}), token })
      try { await map.writeParty(step, `已放下「${name}」`) } catch (e) { toast.error(`没改成：${said(e)}`); return null }
      if (open) map.openThing(`tokens:${token._id}`)
      return token._id
    }
    try { assertPersonFree(map.wholeMap, actorId) } catch (e) { toast.info(said(e)); return null }
    const token = { ...landed(box, map.current, level), ...placeAt(scene, at, boxOf(box), snap), ...(level ? { level } : {}) }
    const id = token._id
    if (!(await commit(`已放上「${name}」`, [{ scene, id, token }]))) return null
    if (open) map.openThing(`tokens:${id}`)
    return id
  }
  /** 给人物做一枚新棋子（位置另定）：样子不抄，只带现在的占格好摆位置。 */
  async function freshPerson(actorId: string): Promise<TokenDoc> {
    const { width = 1, height = 1 } = wornBy(actorId)
    return newToken({ id: docId(), name: personName(actorId) ?? '人物', x: 0, y: 0, width, height, disposition: dispositionOf(actorId), flags: { personId: actorId } })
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
  /** 放到本图：图上的、收着的、没放过的一起围着 at 展开。stow = 收拢着带来（一个都没放过时给他们新做棋子收进标记）。 */
  async function teamTo(who: string, at: Point, stow: boolean): Promise<boolean> {
    const state = stateOfTeam(who), untouched = !state.here.length && !state.away.length && !state.folded.length
    let fresh: TokenDoc[]
    try { fresh = !stow || untouched ? await Promise.all(state.none.map(freshPerson)) : [] } catch (e) { toast.error(`没读出队员的样子：${said(e)}`); return false }
    return stow ? step('已带到这里', () => bringHere(map.wholeMap, teamBy(who), spotHere(at), fresh)) : step('已放置整队', () => placeTeamHere(map.wholeMap, teamBy(who), spotHere(at), fresh))
  }
  const placeTeamAt = (who: string, at: Point): Promise<boolean> => teamTo(who, at, false)
  const bringTeam = (who: string, at: Point): Promise<boolean> => teamTo(who, at, true)
  const splitParty = (ids: readonly string[], name: string): Promise<boolean> => step(`已分出「${name}」`, () => splitTeam(map.wholeMap, partyIds(), { id: docId(), name, members: [...ids] }))
  const mergeGroup = (groupId: string): Promise<boolean> => step('已并回主队', () => mergeTeam(map.wholeMap, groupId))
  const renameGroup = (groupId: string, name: string): Promise<boolean> => step('小队已改名', () => renameTeam(map.wholeMap, groupId, name))
  /** 换领队：一步撤销，不弹提示。 */
  /** 收拢着的队伍自己的光和视野。 */
  function setPartyVision(who: string, patch: Partial<PartyVision>): Promise<boolean> {
    const m = stateOfTeam(who).marker
    if (!m) return Promise.resolve(false)
    return step('已改队伍的光与视野', () => ({ tokens: [], party: { positions: [{ who, value: { ...m, vision: { ...m.vision, ...patch } } }], groups: [] } }))
  }
  async function chooseLeader(who: string, personId: string): Promise<void> {
    try { await map.writeParty(setLeader(map.wholeMap, who, personId)) } catch (e) { toast.error(`没改成：${said(e)}`) }
  }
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
  /** 还没放的资料条目：占几格、作者的棋子图（画拖动用的圆棋子和落位框）。 */
  async function entryFacts(ref: EntryRef): Promise<{ size: number; art: string } | null> {
    const item = await entryItem(ref)
    return item && specs.value ? { size: specs.value.stats(item).size ?? 1, art: await entryArt(ref, item) } : null
  }
  /** 一条资料给棋子带什么：数值按规则体系登记的读，图是作者给的那张。拖到图上和给棋子套资料共用。 */
  async function entryData(ref: EntryRef, label: string): Promise<{ stats: { hp?: number; ac?: number; speed?: string; moves?: Record<string, number>; size?: number; senses?: string[] }; art: string } | null> {
    const spec = specs.value
    if (!spec) return null
    let item: Row | null
    try { item = await entryItem(ref) } catch (e) { toast.error(`没读出「${label}」：${said(e)}`); return null }
    return { stats: item ? spec.stats(item) : {}, art: item ? await entryArt(ref, item) : '' }
  }
  const runtimeOfEntry = (stats: { hp?: number; ac?: number; speed?: string; moves?: Record<string, number>; senses?: string[] }): TokenRuntime => ({ ...(stats.senses ? { senses: stats.senses } : {}), ...(stats.hp !== undefined ? { hp: { value: stats.hp, max: stats.hp } } : {}), ...(stats.ac !== undefined ? { ac: stats.ac } : {}), ...(stats.speed ? { speed: stats.speed } : {}), ...(stats.moves ? { moves: stats.moves } : {}) })
  /** 资料库直拖：每拖一次一枚，名字自动编号。 */
  async function placeEntry(ref: EntryRef, label: string, at: Point, snap = true, open = true): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id, spec = specs.value
    if (!scene || !spec) return null
    const got = await entryData(ref, label)
    if (!got) return null
    const box = { width: got.stats.size ?? 1, height: got.stats.size ?? 1 }
    const id = docId(), name = numberedName(map.wholeMap, ref, label), runtime = runtimeOfEntry(got.stats)
    const token = newToken({ id, name, ...placeAt(scene, at, box, snap), ...box, level, src: got.art, disposition: spec.entries.find((e) => e.prop === ref.prop)?.disposition ?? 0, flags: { entryRef: { set: ref.set, prop: ref.prop, hash: ref.hash }, ...(Object.keys(runtime).length ? { runtime } : {}) } })
    if (!(await commit(`已放上「${name}」`, [{ scene, id, token: landed(token, map.current, level) }]))) return null
    if (open) map.openThing(`tokens:${id}`)
    return id
  }
  /**
   * 给图上一枚棋子套一份资料（或换一份）：只换数值、占格和资料编号；名字、图、位置、状态、笔记关联、导入原件的别的字段都不动。
   * keep = 已经填过的生命、护甲、速度留着（没填的那几项照样用资料的）。没有图的才用资料的图。
   */
  async function applyEntry(scene: string, id: string, ref: EntryRef, label: string, keep: boolean): Promise<boolean> {
    const got = await entryData(ref, label)
    if (!got) return false
    const t = must(scene, id)
    if (tokenFlags(t).personId) return false
    const had = tokenFlags(t).runtime ?? {}, from = runtimeOfEntry(got.stats)
    const runtime: TokenRuntime = keep ? { ...from, ...had } : { ...had, ...from }
    const size = got.stats.size ?? 1
    const resized = size !== Number(t.width ?? 1) || size !== Number(t.height ?? 1) ? sizeFields(scene, t, size) : {}
    const picture = !ownImage(t) && got.art ? { texture: { ...(t.texture as Row | undefined ?? {}), src: got.art } } : {}
    return update(scene, id, `已套用「${label}」`, (now) => ({ ...withTokenFlags(now, { entryRef: { set: ref.set, prop: ref.prop, hash: ref.hash }, ...(Object.keys(runtime).length ? { runtime } : {}) }), ...resized, ...picture }))
  }
  /** 取消套用：只去掉资料编号；数值、名字、图留着。 */
  const clearEntry = (scene: string, id: string): Promise<boolean> => setFlags(scene, id, '已取消套用', { entryRef: undefined })

  /** look = 素材卡上给这张图设过的样子（形状、框色、取景、占格）。 */
  async function placeBlank(at: Point, src = '', snap = true, look: TokenAppearance = {}): Promise<string | null> {
    const scene = map.current?._id, level = map.level?._id
    if (!scene) return null
    const n = allTokens(map.wholeMap).filter((s) => /^临时棋子 \d+$/.test(String(s.token.name))).length + 1
    const id = docId(), name = `临时棋子 ${n}`
    const { width = 1, height = 1, ...appearance } = look
    const token = newToken({ id, name, ...placeAt(scene, at, { width, height }, snap), width, height, level, src, flags: { appearance } })
    return (await commit(`已放上「${name}」`, [{ scene, id, token: landed(token, map.current, level) }])) ? (map.openThing(`tokens:${id}`), id) : null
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
  /** 改占格的那几格：中心不动。 */
  function sizeFields(scene: string, t: TokenDoc, size: number): Row {
    const frame = sceneRectOf(sceneOf(scene) as never), box = tokenFootprint({ x: Number(t.x), y: Number(t.y), ...boxOf(t) }, gridOf(sceneOf(scene)))
    const centre = { x: Number(t.x) - frame.x + box.width / 2, y: Number(t.y) - frame.y + box.height / 2 }
    return { width: size, height: size, ...placeAt(scene, centre, { ...boxOf(t), width: size, height: size }, false) }
  }
  const resize = (scene: string, id: string, size: number): Promise<boolean> => {
    const t = must(scene, id), person = tokenFlags(t).personId
    return person ? setPersonLook(person, { ...wornBy(person), width: size, height: size }, '已改占格') : setOfficial(scene, id, '已改占格', sizeFields(scene, t, size))
  }
  /**
   * 换皮：样子、图、占格一次写完，一步撤销；中心不动。
   * face = 形状、框色、底色、取景（不给 = 没选过框：导入的棋子保持不加框）；src = 单独设的图（'' = 不单独设）；size 不给 = 占格不动。
   */
  /** 「图片跟着转」开关。 */
  const setTurns = (scene: string, id: string, on: boolean): Promise<boolean> => setFlags(scene, id, on ? '图片跟着朝向转' : '图片保持正的', { turnSet: true }, { lockRotation: !on })
  function applyLook(scene: string, id: string, change: { face?: TokenAppearance; src: string; size?: number }): Promise<boolean> {
    const t = must(scene, id), flags = tokenFlags(t), had = withoutBase(flags.appearance)
    if (flags.personId) {
      // 有人物卡的：改的是人物身上那一份
      const { src: _s, shape: _h, ring: _r, back: _b, view: _v, ...box } = wornBy(flags.personId), face = change.face ?? had
      return setPersonLook(flags.personId, { ...box, ...face, src: change.src, ...(change.size !== undefined ? { width: change.size, height: change.size } : {}) })
    }
    const texture = (t.texture ?? {}) as Row, src = ownImage(t)
    const resized = change.size !== undefined && (change.size !== Number(t.width ?? 1) || change.size !== Number(t.height ?? 1)) ? sizeFields(scene, t, change.size) : {}
    const restyled = change.src !== src || (change.face !== undefined && (flags.appearance === undefined || JSON.stringify(change.face) !== JSON.stringify(had)))
    if (!restyled && !Object.keys(resized).length) return Promise.resolve(true)
    return update(scene, id, '已换棋子图', (now) => {
      if (!restyled) return { ...now, ...resized }
      const face: TokenAppearance = change.face ?? (flags.appearance === undefined ? { shape: 'none' } : had)
      const before = flags.appearance?.base ?? { texture: (t.texture as Row | undefined) ?? null, appearance: flags.appearance === undefined ? null : had }
      const { src: _old, ...rest } = texture
      return { ...withTokenFlags(now, { appearance: { ...face, base: before } }), texture: change.src ? { ...rest, src: change.src } : rest, ...resized }
    })
  }
  /** 恢复默认：把改样子之前的图和框原样放回；没改过的不写。占格不跟着变（同时改了占格的给 size，还是一步）。 */
  function restoreLook(scene: string, id: string, size?: number): Promise<boolean> {
    const t = must(scene, id), base = tokenFlags(t).appearance?.base, person = tokenFlags(t).personId
    if (person) return setPersonLook(person, null, '已恢复默认样子')
    const resized = size !== undefined && (size !== Number(t.width ?? 1) || size !== Number(t.height ?? 1)) ? sizeFields(scene, t, size) : {}
    if (!base) return Object.keys(resized).length ? setOfficial(scene, id, '已改占格', resized) : Promise.resolve(true)
    return update(scene, id, '已恢复默认样子', (now) => {
      const { texture: _t, ...rest } = withTokenFlags(now, { appearance: base.appearance ?? undefined })
      return { ...rest, ...(base.texture ? { texture: base.texture } : {}), ...resized } as TokenDoc
    })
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
  /** 人物这一行的速度写法：和资料库棋子同一个算法。 */
  const speedOf = (row: { speed?: number | null; moves?: Record<string, number> } | null | undefined): string | null =>
    specs.value ? specs.value.speed(row?.moves ?? (row?.speed != null ? { walk: row.speed } : null)) ?? null : row?.speed != null ? `${row.speed} 尺` : null
  const lineOf = <T extends { speed?: number | null; moves?: Record<string, number> }>(row: T | null | undefined) => (row ? { ...row, speed: speedOf(row) } : row)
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
    const hurt = next.damage !== undefined && now ? takeDamage(now, next.damage) : null
    const wanted = hurt ? hurt.value : next.heal !== undefined ? (now ? takeHeal(now, next.heal) : undefined) : next.delta !== undefined ? (now ? now.value + next.delta : undefined) : next.value
    const value = wanted !== undefined ? Math.max(0, Math.round(wanted)) : now?.value ?? 0
    const temp = next.temp !== undefined ? Math.max(0, Math.round(next.temp)) : hurt?.absorbed ? hurt.temp : undefined
    const label = hurt ? `${name}受到 ${Math.round(next.damage!)} 点伤害${hurt.absorbed ? `（临时 ${hurt.absorbed}，生命 ${now!.value - hurt.value}）` : ''}`
      : next.heal !== undefined ? `${name}恢复 ${value - (now?.value ?? 0)} 点生命`
        : temp !== undefined ? `${name}临时生命改为 ${temp}` : `${name}生命改为 ${Math.min(value, now?.max ?? value)}`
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
  /** 人物现在的状态记成棋子自己的一份（解除同步用）：从存档里这个人的完整数据取。 */
  const personState = (actorId: string): TokenRuntime => runtimeOfPerson(actorsNow()?.find((a) => a.id === actorId), lineOf(rowOf(actorId)))
  async function unlink(scene: string, id: string): Promise<boolean> {
    const actorId = tokenFlags(must(scene, id)).personId
    if (!actorId) return false
    const state = personState(actorId)
    const face = avatarOf(actorId)
    const done = await update(scene, id, '已解除同步（原人物的笔记仍留在人物卡）', (t) => independent(t, { state, name: nameOf(t), ...(face ? { src: face } : {}) }))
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
   * 转成人物 / 建为新人物：建人物和带上血量、状态、样子是同一次写入（撤一次人物就没了，棋子照带齐的那份变独立），建好才绑定。
   * 建不成 = 什么都没建、棋子不变；绑定失败 = 交回人物编号，让界面给「立即关联」，不重复建卡。
   */
  async function convert(scene: string, id: string, name: string, category: 'party' | 'npc' | 'enemy'): Promise<{ actorId: string | null; linked: boolean }> {
    const t = must(scene, id), ref = tokenFlags(t).entryRef, edits = carried(t, name)
    const actorId = ref && canConvert(t) ? await roster.addOneFromTemplate(ref, name, category, edits) : await roster.addBlank(name, category, edits)
    if (!actorId) return { actorId: null, linked: false }
    return { actorId, linked: await finishConvert(scene, id, actorId) }
  }
  async function finishConvert(scene: string, id: string, actorId: string): Promise<boolean> {
    try { return (await link(scene, id, actorId)).ok } catch (e) { toast.error(`人物已经建好，但没关联上：${said(e)}`); return false }
  }
  /** 棋子身上要带给新人物的东西。 */
  function carried(t: TokenDoc, name: string): SheetEdit[] {
    const flags = tokenFlags(t)
    const src = ownImage(t)
    return [
      { kind: 'set', path: 'name', value: name },
      ...editsOfRuntime(flags.runtime ?? {}),
      ...(flags.appearance || src || Number(t.width ?? 1) !== 1 || Number(t.height ?? 1) !== 1 ? [{ kind: 'set' as const, path: DEFAULT_TOKEN_FLAG, value: tidyLook({ ...(flags.appearance ? withoutBase(flags.appearance) : src ? { shape: 'none' as const } : {}), ...(src ? { src } : {}), width: Number(t.width ?? 1), height: Number(t.height ?? 1) }) }] : []),
    ]
  }

  return { setPartyVision, applyEntry, clearEntry, setPersonLook, wornBy, entryFacts, applyLook, restoreLook, lookOf, personLook, avatarOf, personOf, hasMainMarker, centreOf, teams, stateOfTeam, foldTeam, unfoldTeam, placeTeamAt, bringTeam, splitParty, mergeGroup, renameGroup, gatherTeams, chooseLeader, multiTeam, foldMulti, freshPerson, personAlive, personName, nameOf, goneFor, finishConvert, family, specs, selected, multi, members, manyFree, dispositionMany, setMulti, toggleMulti, clearMulti, secretMany, lockMany, moveMany, removeMany, spot, placeAt, placePerson, placeEntry, placeBlank, update, setOfficial, setFlags, setSecret, moveTo, resize, restack, remove, duplicate, setTurns, hpOf, speedOf, setHp, setRuntime, statusSheet, applyStatus, unlink, link, canConvert, convert, settleGonePeople }
})
