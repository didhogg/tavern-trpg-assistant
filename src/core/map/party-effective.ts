// 队伍在哪（P8-6A 设计稿 §2.2）：唯一算「谁在哪、这一步要改什么」的地方。纯函数。
//   每个队员只有一种状态：没放 / 展开（图上有他的棋子）/ 收拢（整枚棋子存在编组标记的 folded 里）。
//   每个编组最多一个标记（positions[] 里 who = party 或 group:<id>）。分队、并回只改名单。
//   坐标：positions.point 是画布坐标（底图左上角起），棋子 x y 是场景坐标、外框左上角。
import { PARTY, mapBlockOf, type MapGroup, type PositionData } from './data'
import { gridOf } from './grid'
import { landed, lifted } from './elevation'
import { sceneRectOf } from './scene-frame'
import { findPlacementCells, staticBlockingWalls, tokenFootprint, type TokenBox } from './space-place'
import { allTokens, tokenFlags, type TokenDoc, type TokenSpot } from './token-data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

export interface Point { x: number; y: number }
export interface Where { scene: string; level?: string; point: Point; at?: string }
/** 收拢着的队伍自己的光和视野（6C-2）：off = 不给视野，darkvision = 默认黑暗视觉尺数，light = 带着的一盏（官方灯字段）。展开后不分给各人。 */
export interface PartyVision { off?: boolean; darkvision?: number; light?: Record<string, unknown>; lightPreset?: string }
export interface Marker extends PositionData { folded?: TokenDoc[]; vision?: PartyVision }
export interface Team { who: string; name: string; ids: string[] }
export interface TokenChange { scene: string; id: string; token: TokenDoc | null }
/** 标记和编组要换成什么（null = 删掉）。 */
export interface PartyPatch { positions: Array<{ who: string; value: Marker | null }>; groups: Array<{ id: string; value: MapGroup | null }>; /** 各队选的领队（人物编号；null = 去掉）。 */ leaders?: Array<{ who: string; value: string | null }> }
export interface PartyChange { tokens: TokenChange[]; party: PartyPatch; /** 有人只能叠着放。 */ crowded?: boolean }

const change = (): PartyChange => ({ tokens: [], party: { positions: [], groups: [] } })
export const groupWho = (id: string): string => `group:${id}`

export function applyParty(map: Row, patch: PartyPatch): Row {
  let next = map
  if (patch.positions.length) {
    const gone = new Set(patch.positions.map((p) => p.who))
    // 标记挪了地方是整条重建的：它自己的光和视野带过去
    const had = new Map(rows(next.positions).map((p) => [String(p.who), p.vision]))
    next = { ...next, positions: [...rows(next.positions).filter((p) => !gone.has(String(p.who))), ...patch.positions.flatMap((p) => (p.value ? [p.value.vision === undefined && had.get(p.who) ? { ...p.value, vision: had.get(p.who) } : p.value] : []))] }
  }
  if (patch.groups.length) {
    const gone = new Set(patch.groups.map((g) => g.id))
    next = { ...next, groups: [...rows(next.groups).filter((g) => !gone.has(String(g.id))), ...patch.groups.flatMap((g) => (g.value ? [g.value] : []))] }
  }
  if (patch.leaders?.length) {
    const leaders = { ...leadersOf(next) }
    for (const { who, value } of patch.leaders) { if (value) leaders[who] = value; else delete leaders[who] }
    next = { ...next, leaders }
  }
  return next
}
/** 撤销要换回去的那一份（在写之前算）。 */
export function partyBefore(map: unknown, patch: PartyPatch): PartyPatch {
  const { block } = mapBlockOf(map)
  return {
    positions: patch.positions.map(({ who }) => ({ who, value: (rows(block.positions).find((p) => p.who === who) as Marker | undefined) ?? null })),
    groups: patch.groups.map(({ id }) => ({ id, value: (rows(block.groups).find((g) => g.id === id) as MapGroup | undefined) ?? null })),
    ...(patch.leaders ? { leaders: patch.leaders.map(({ who }) => ({ who, value: leadersOf(block)[who] ?? null })) } : {}),
  }
}

const leadersOf = (map: unknown): Record<string, string> => { const v = (mapBlockOf(map).block as Row).leaders; return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, string> : {} }
export const chosenLeader = (map: unknown, who: string): string | null => leadersOf(map)[who] ?? null
export function setLeader(map: unknown, who: string, personId: string): PartyChange {
  const out = change()
  if (chosenLeader(map, who) !== personId) out.party.leaders = [{ who, value: personId }]
  return out
}
/** 这一处谁带队：选的那个人；他不在场 = 名单里从他往后第一个在场的；没选过 = 名单里第一个在场的。 */
export function leaderAmong(map: unknown, team: Team, present: (id: string) => boolean): string | undefined {
  const at = Math.max(0, team.ids.indexOf(chosenLeader(map, team.who) ?? ''))
  return [...team.ids.slice(at), ...team.ids.slice(0, at)].find(present)
}
export const markerOf = (map: unknown, who: string): Marker | null => (rows(mapBlockOf(map).block.positions).find((p) => p.who === who) as Marker | undefined) ?? null
const foldedOf = (m: Marker | null): TokenDoc[] => (rows(m?.folded) as TokenDoc[])
export const personOf = (t: TokenDoc): string | undefined => tokenFlags(t).personId
const groupsIn = (map: unknown): MapGroup[] => rows(mapBlockOf(map).block.groups).filter((g) => typeof g.id === 'string' && Array.isArray(g.members)) as MapGroup[]

/** 编组：主队总在第一个（可以没人）；没有现任队员的小队不列。 */
export function teamsOf(map: unknown, members: ReadonlyArray<string>): Team[] {
  const left = new Set(members)
  const small: Team[] = []
  for (const g of groupsIn(map)) {
    const ids = members.filter((id) => left.has(id) && g.members.includes(id))
    if (!ids.length) continue
    ids.forEach((id) => left.delete(id))
    small.push({ who: groupWho(g.id), name: g.name, ids })
  }
  return [{ who: PARTY, name: small.length ? '主队' : '队伍', ids: members.filter((id) => left.has(id)) }, ...small]
}

export type MemberAt = { kind: 'none' } | { kind: 'map' | 'folded'; spot: TokenSpot }
export function memberAt(map: unknown, personId: string, spots: readonly TokenSpot[] = allTokens(map)): MemberAt {
  const spot = spots.find((s) => personOf(s.token) === personId)
  return spot ? { kind: spot.folded ? 'folded' : 'map', spot } : { kind: 'none' }
}
const levelOf = (s: TokenSpot): string | undefined => (typeof s.token.level === 'string' ? s.token.level : undefined)
const onLevel = (s: TokenSpot, scene: string, level: string | undefined): boolean => !s.folded && s.scene === scene && (!level || !levelOf(s) || levelOf(s) === level)

export interface TeamState {
  marker: Marker | null
  /** 标记在当前图当前层。 */
  markerHere: boolean
  /** 当前图当前层展开着的队员。 */
  here: TokenSpot[]
  folded: TokenSpot[]
  /** 在别的图或别的层展开着的。 */
  away: TokenSpot[]
  /** 没放过的人。 */
  none: string[]
}
export function teamState(map: unknown, team: Team, scene: string | undefined, level: string | undefined): TeamState {
  const spots = allTokens(map), marker = markerOf(map, team.who)
  const out: TeamState = { marker, markerHere: !!marker && marker.scene === scene && (!marker.level || marker.level === level), here: [], folded: [], away: [], none: [] }
  for (const id of team.ids) {
    const at = memberAt(map, id, spots)
    if (at.kind === 'none') out.none.push(id)
    else if (at.kind === 'folded') out.folded.push(at.spot)
    else (scene && onLevel(at.spot, scene, level) ? out.here : out.away).push(at.spot)
  }
  return out
}

// ───────── 几何 ─────────
const sceneRow = (map: unknown, id: string): Row => {
  const s = rows(mapBlockOf(map).block.scenes).find((x) => x._id === id)
  if (!s) throw new Error('这张图已经不在了')
  return s
}
const boxOf = (t: TokenDoc): Pick<TokenBox, 'width' | 'height' | 'shape'> => ({ width: Number(t.width ?? 1), height: Number(t.height ?? 1), ...(typeof t.shape === 'number' ? { shape: t.shape } : {}) })
export function tokenCentre(scene: unknown, t: TokenDoc): Point {
  const frame = sceneRectOf(scene as never), f = tokenFootprint({ x: Number(t.x) - frame.x, y: Number(t.y) - frame.y, ...boxOf(t) }, gridOf(scene as Row))
  return { x: f.cx, y: f.cy }
}
/** 拿起来的棋子：图上的换成“离地多高”，收着的本来就是。 */
const taken = (map: unknown, s: TokenSpot): TokenDoc => (s.folded ? s.token : lifted(s.token, sceneRow(map, s.scene), levelOf(s)))
/** 围着一个点找空格子，不落到墙另一边。 */
function around(map: unknown, where: Where, tokens: readonly TokenDoc[]): { tokens: TokenDoc[]; crowded: boolean } {
  const scene = sceneRow(map, where.scene), frame = sceneRectOf(scene as never), grid = gridOf(scene)
  const moving = new Set(tokens.map((t) => t._id))
  const standing = rows(scene.tokens).filter((t) => !moving.has(String(t._id)) && (!where.level || !t.level || t.level === where.level))
    .map((t) => ({ x: Number(t.x) - frame.x, y: Number(t.y) - frame.y, ...boxOf(t as TokenDoc) }))
  const spots = findPlacementCells(where.point, tokens.length, tokens.map(boxOf), staticBlockingWalls(scene, where.level ?? null, frame), grid, frame, standing)
  return {
    crowded: spots.some((p) => p.crowded),
    tokens: tokens.map((t, i) => ({ ...landed(t, scene, where.level), x: Math.round(spots[i]!.x + frame.x), y: Math.round(spots[i]!.y + frame.y), ...(where.level ? { level: where.level } : {}) })),
  }
}
const mean = (points: readonly Point[]): Point => ({ x: points.reduce((n, p) => n + p.x, 0) / points.length, y: points.reduce((n, p) => n + p.y, 0) / points.length })
const marker = (who: string, where: Where, folded: readonly TokenDoc[] = []): Marker => ({
  who, scene: where.scene, ...(where.level ? { level: where.level } : {}), ...(where.at ? { at: where.at } : {}), point: { x: where.point.x, y: where.point.y }, ...(folded.length ? { folded: [...folded] } : {}),
})
const withFolded = (m: Marker, folded: readonly TokenDoc[]): Marker => {
  const { folded: _f, ...rest } = m
  return folded.length ? { ...rest, folded: [...folded] } : rest
}

// ───────── 动作 ─────────
/** 收拢这几枚（图上的）。标记在别处就不做；没有标记就放在它们中间。 */
export function fold(map: unknown, who: string, spots: readonly TokenSpot[]): PartyChange {
  const out = change()
  const first = spots[0]
  if (!first) return out
  const own = markerOf(map, who), scene = first.scene, level = levelOf(first)
  if (spots.some((s) => s.folded || s.scene !== scene || levelOf(s) !== level)) throw new Error('只能收拢同一张图同一层的人')
  if (own && (own.scene !== scene || (own.level && level && own.level !== level))) throw new Error('这个编组的标记在别处，可以先分出小队')
  const target = own ?? marker(who, { scene, ...(level ? { level } : {}), point: mean(spots.map((s) => tokenCentre(sceneRow(map, scene), s.token))) })
  out.party.positions.push({ who, value: withFolded(target, [...foldedOf(own), ...spots.map((s) => taken(map, s))]) })
  out.tokens = spots.map((s) => ({ scene, id: s.token._id, token: null }))
  return out
}
/** 展开：收拢着的人摆到标记周围。 */
export function unfold(map: unknown, who: string): PartyChange {
  const out = change(), m = markerOf(map, who), folded = foldedOf(m)
  if (!m?.point || !folded.length) return out
  const placed = around(map, { scene: m.scene, ...(m.level ? { level: m.level } : {}), point: m.point }, folded)
  out.party.positions.push({ who, value: withFolded(m, []) })
  out.tokens = placed.tokens.map((t) => ({ scene: m.scene, id: t._id, token: t }))
  out.crowded = placed.crowded
  return out
}
/** 一批队员（不管在哪）收进 who 的标记，标记放到 where。没放过的人还是没放。 */
function collect(map: unknown, ids: readonly string[]): { tokens: TokenDoc[]; removed: TokenChange[] } {
  const spots = allTokens(map), mine = spots.filter((s) => ids.includes(personOf(s.token) ?? ''))
  return { tokens: mine.map((s) => taken(map, s)), removed: mine.filter((s) => !s.folded).map((s) => ({ scene: s.scene, id: s.token._id, token: null })) }
}
/** 别的编组标记里还收着本队的人（改过名单）：从那边拿出来。 */
function strays(map: unknown, team: Team): PartyPatch['positions'] {
  const mine = (t: TokenDoc): boolean => team.ids.includes(personOf(t) ?? '')
  return (rows(mapBlockOf(map).block.positions) as Marker[]).filter((p) => p.who !== team.who && foldedOf(p).some(mine)).map((p) => ({ who: p.who, value: withFolded(p, foldedOf(p).filter((t) => !mine(t))) }))
}
/** 本队标记里不归本队的人（改过名单）：标记挪走时他们还跟着。 */
const guests = (map: unknown, team: Team): TokenDoc[] => foldedOf(markerOf(map, team.who)).filter((t) => !team.ids.includes(personOf(t) ?? ''))

/** 收拢带来：整个编组以收拢状态放到当前图当前层，原来的棋子一起收走。fresh = 一个都没放过时给他们新做的棋子。 */
export function bringHere(map: unknown, team: Team, where: Where, fresh: readonly TokenDoc[] = []): PartyChange {
  const out = change(), got = collect(map, team.ids)
  out.party.positions.push(...strays(map, team), { who: team.who, value: marker(team.who, where, [...guests(map, team), ...got.tokens, ...fresh]) })
  out.tokens = got.removed
  return out
}
/** 整队放到本图（棋子画法）：图上的、收着的、没放过的（fresh）一起围着落点展开，别处不留。 */
export function placeTeamHere(map: unknown, team: Team, where: Where, fresh: readonly TokenDoc[] = []): PartyChange {
  const out = change(), got = collect(map, team.ids), all = [...got.tokens, ...fresh]
  out.party.positions.push(...strays(map, team), { who: team.who, value: marker(team.who, where, guests(map, team)) })
  if (!all.length) return out
  const placed = around(map, where, all)
  // 本图上原来就有的是改位置，别的图上的要先删掉
  out.tokens = [...got.removed.filter((x) => x.scene !== where.scene), ...placed.tokens.map((t) => ({ scene: where.scene, id: t._id, token: t }))]
  out.crowded = placed.crowded
  return out
}
/** 拖水滴（坐标画法）：本层本队展开着的人收拢，跟着水滴到新位置；别层、别图的人和别的小队不动。 */
export function moveMarker(map: unknown, team: Team, where: Where): PartyChange {
  const out = change(), m = markerOf(map, team.who), here = teamState(map, team, where.scene, where.level).here
  if (foldedOf(m).length && m && (m.scene !== where.scene || (m.level && where.level && m.level !== where.level))) throw new Error('这个编组在别处还收着人，先去那边展开，或分出小队')
  out.party.positions.push({ who: team.who, value: marker(team.who, where, [...foldedOf(m), ...here.map((s) => taken(map, s))]) })
  out.tokens = here.map((s) => ({ scene: s.scene, id: s.token._id, token: null }))
  return out
}
/** 拖队伍棋子（棋子画法）：只挪标记，收着的人跟着；展开着的人不动。 */
export function shiftMarker(map: unknown, who: string, where: Where): PartyChange {
  const out = change()
  out.party.positions.push({ who, value: marker(who, where, foldedOf(markerOf(map, who))) })
  return out
}
/** 撤下本队：所有图上的和收着的都撤掉；人物卡、别的小队不动。 */
export function withdraw(map: unknown, team: Team): PartyChange {
  const out = change(), got = collect(map, team.ids), keep = guests(map, team), m = markerOf(map, team.who)
  out.party.positions.push(...strays(map, team))
  if (m) out.party.positions.push({ who: team.who, value: keep.length ? withFolded(m, keep) : null })
  out.tokens = got.removed
  return out
}
/** 水滴画在哪（现算，不写数据）：本层有展开的队员 = 他们和收着那一堆的中心；没有 = 标记。 */
export function teamPin(map: unknown, team: Team, scene: string | undefined, level: string | undefined): Point | null {
  const s = teamState(map, team, scene, level), at = s.markerHere && s.marker?.point ? s.marker.point : null
  if (!s.here.length) return at
  const spots = s.here.map((x) => tokenCentre(sceneRow(map, x.scene), x.token))
  return mean(at && foldedOf(s.marker).length ? [...spots, at] : spots)
}
/** 分出小队：只改名单；分出的人里收拢着的，在原标记旁边放小队自己的标记。 */
export function splitTeam(map: unknown, members: readonly string[], group: MapGroup): PartyChange {
  const main = teamsOf(map, members)[0]!
  if (!group.members.length || group.members.some((id) => !main.ids.includes(id))) throw new Error('只能从主队里分人')
  if (group.members.length >= main.ids.length) throw new Error('主队至少留一个人')
  const out = change()
  out.party.groups.push({ id: group.id, value: group })
  const m = markerOf(map, PARTY), moving = foldedOf(m).filter((t) => group.members.includes(personOf(t) ?? ''))
  if (m?.point && moving.length) {
    const scene = sceneRow(map, m.scene), frame = sceneRectOf(scene as never), size = gridOf(scene)?.size ?? 100
    const x = m.point.x + size <= frame.width ? m.point.x + size : m.point.x - size
    out.party.positions.push(
      { who: PARTY, value: withFolded(m, foldedOf(m).filter((t) => !moving.includes(t))) },
      { who: groupWho(group.id), value: marker(groupWho(group.id), { scene: m.scene, ...(m.level ? { level: m.level } : {}), point: { x: Math.max(0, x), y: m.point.y } }, moving) },
    )
  }
  return out
}
/** 并回主队：改名单；它标记里收拢着的人并进主队标记（主队没有标记 = 小队的标记变成主队的）。 */
export function mergeTeam(map: unknown, groupId: string): PartyChange {
  const out = change(), who = groupWho(groupId), own = markerOf(map, who), main = markerOf(map, PARTY)
  out.party.groups.push({ id: groupId, value: null })
  if (!own) return out
  out.party.positions.push({ who, value: null })
  if (!foldedOf(own).length) return out
  out.party.positions.push({ who: PARTY, value: main ? withFolded(main, [...foldedOf(main), ...foldedOf(own)]) : { ...own, who: PARTY } })
  return out
}
/** 全部汇合：所有人收进主队标记，小队取消。主队没有标记 = 要给 where。 */
export function gatherAll(map: unknown, members: readonly string[], where?: Where): PartyChange {
  const out = change(), main = markerOf(map, PARTY)
  const target = where ?? (main?.point ? { scene: main.scene, ...(main.level ? { level: main.level } : {}), point: main.point, ...(main.at ? { at: main.at } : {}) } : null)
  if (!target) throw new Error('先点地图选汇合的地方')
  const got = collect(map, members)
  const others = foldedOf(main).filter((t) => !members.includes(personOf(t) ?? ''))
  for (const g of groupsIn(map)) {
    out.party.groups.push({ id: g.id, value: null })
    if (markerOf(map, groupWho(g.id))) out.party.positions.push({ who: groupWho(g.id), value: null })
  }
  out.party.positions.push({ who: PARTY, value: marker(PARTY, target, [...others, ...got.tokens]) })
  out.tokens = got.removed
  return out
}
export function renameTeam(map: unknown, groupId: string, name: string): PartyChange {
  const out = change(), g = groupsIn(map).find((x) => x.id === groupId), next = name.trim()
  if (g && next && next !== g.name) out.party.groups.push({ id: groupId, value: { ...g, name: next } })
  return out
}
/** 把一个收拢着的人从标记里拿出来（拖头像到图上 = 放到 to；不给 to = 放到原标记旁边）。 */
export function takeOut(map: unknown, personIds: ReadonlyArray<string>, to?: { scene: string; level?: string; token: TokenDoc }): PartyChange {
  const out = change()
  let now = mapBlockOf(map).block as unknown as Row
  for (const p of rows(now.positions) as Marker[]) {
    const leaving = foldedOf(p).filter((t) => personIds.includes(personOf(t) ?? ''))
    if (!leaving.length) continue
    out.party.positions.push({ who: p.who, value: withFolded(p, foldedOf(p).filter((t) => !leaving.includes(t))) })
    if (to) { out.tokens.push({ scene: to.scene, id: to.token._id, token: { ...landed(to.token, sceneRow(map, to.scene), to.level), ...(to.level ? { level: to.level } : {}) } }); continue }
    if (!p.point) continue
    const placed = around(now, { scene: p.scene, ...(p.level ? { level: p.level } : {}), point: p.point }, leaving)
    now = { ...now, scenes: rows(now.scenes).map((s) => (s._id === p.scene ? { ...s, tokens: [...rows(s.tokens), ...placed.tokens] } : s)) }
    out.tokens.push(...placed.tokens.map((t) => ({ scene: p.scene, id: t._id, token: t })))
  }
  return out
}
