// 棋子的数据（P8-6A 开发指令 §3.1）：官方字段照用官方的，插件字段只在 token.flags["trpg-assistant"]。纯函数，读写存档里的原样 map 段。
// 绝对 1 人物卡对 1 棋子：名册里每个人物全战役最多一枚——场景的 tokens[] 和收拢记录 positions[].folded[] 一起查，拖入 / 关联 / 恢复全走这里。
import type { EntryRef } from '../../library/scopes'
import { MAP_FLAG, mapBlockOf } from './data'
import { ownImage } from './token-look'
import { mergeRelLinks, readNoteLinks, readRelLink, readRelLinks, scopeOf, setScope, type NoteLink, type RelLink } from './note-links'
import { refKey, type HolderRef, type TargetRef } from './refs'

export interface TokenEffect { id: string; name: string; kind?: 'disease' | 'status' | 'custom'; disabled?: boolean; duration?: string; description?: string; sourceRef?: EntryRef }
/** 没有人物卡的棋子自己记的状态（只作记号，不算规则）。 */
export interface TokenRuntime {
  hp?: { value: number; max: number; temp?: number }; ac?: number; speed?: string
  /** 各移动方式的尺数（资料里读来的数）。 */
  moves?: Record<string, number>
  /** 资料里读来的感官行（原文）。 */
  senses?: string[]
  statuses?: string[]; statusLevels?: Record<string, number>; effects?: TokenEffect[]
}
export interface TokenAppearance {
  src?: string; shape?: 'round' | 'square' | 'none'
  /** null = 按阵营 */ ring?: string | null
  /** null = 透明 */ back?: string | null
  view?: { x: number; y: number; scale: number }
  width?: number; height?: number
  /** 图上的棋子第一次改样子之前的两样（没有的 = null）；「恢复默认」照这个放回去。不带进人物的默认棋子图。 */
  base?: { texture: Record<string, unknown> | null; appearance: TokenAppearance | null }
}
/** 锁定用官方的 token.locked，不另记。 */
export interface TokenTrpgFlags { personId?: string; /** 有人物卡的棋子单独改过名；没有 = 显示人物卡现在的名字。 */ named?: boolean; entryRef?: EntryRef; secret?: boolean; runtime?: TokenRuntime; appearance?: TokenAppearance; /** 用户在这枚棋子上改过的感官。 */ senses?: Array<{ id: string; range?: number }>; /** 用户拨过的“视野”开关。 */ sight?: boolean; /** 随身光选的是哪一种（灯本身是官方 token.light）。 */ lightPreset?: string; /** 用户亲手改过「图片随朝向旋转」。 */ turnSet?: boolean; /** 战术移动 / 键盘走格 / 跟随落定时是否自动转向（默认开）。 */ autoTurn?: boolean }

export type TokenDoc = Record<string, unknown> & { _id: string }
type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])

export function tokenFlags(token: unknown): TokenTrpgFlags {
  const flags = isRow(token) && isRow(token.flags) ? token.flags[MAP_FLAG] : null
  return isRow(flags) ? flags as TokenTrpgFlags : {}
}
/** 改插件字段：值给 undefined = 删掉这一格；别家的 flags 原样。 */
export function withTokenFlags<T extends Row>(token: T, patch: { [K in keyof TokenTrpgFlags]?: TokenTrpgFlags[K] | undefined }): T {
  const own: Row = { ...tokenFlags(token) }
  for (const [k, v] of Object.entries(patch)) { if (v === undefined) delete own[k]; else own[k] = v }
  return { ...token, flags: { ...(isRow(token.flags) ? token.flags : {}), [MAP_FLAG]: own } }
}

/** 一枚棋子在哪。folded = 收在哪个队伍标记里（不在图上）。 */
export interface TokenSpot { scene: string; token: TokenDoc; folded?: string }
export function allTokens(map: unknown): TokenSpot[] {
  const { block } = mapBlockOf(map)
  const out: TokenSpot[] = []
  for (const s of rows(block.scenes)) for (const t of rows(s.tokens)) if (typeof t._id === 'string') out.push({ scene: String(s._id), token: t as TokenDoc })
  for (const p of rows(block.positions)) for (const t of rows(p.folded)) if (typeof t._id === 'string') out.push({ scene: String(p.scene), token: t as TokenDoc, folded: String(p.who) })
  return out
}
export const tokenAt = (map: unknown, scene: string, id: string): TokenDoc | null => allTokens(map).find((s) => !s.folded && s.scene === scene && s.token._id === id)?.token ?? null
/** 按图和编号找棋子（图上和收拢里的都找）。 */
export const findTokenSpot = (map: unknown, scene: string, id: string): TokenSpot | null => allTokens(map).find((s) => s.scene === scene && s.token._id === id) ?? null
/**
 * 唯一一处笔记挂点解析：只有同步着本战役 personId 的棋子归 actor，其余（临时、资料库、资料片外来 actorId、entryRef、personTemplateId、目标失效）均保持原挂点，不猜人物。
 * 只在笔记操作边界调用，不改全局 refKey 或正文 @ 引用。
 */
export function resolveNoteHolder(map: unknown, holder: HolderRef): HolderRef {
  if (holder.kind !== 'embedded' || holder.field !== 'tokens') return holder
  const spot = findTokenSpot(map, holder.scene, holder.id)
  const personId = spot ? tokenFlags(spot.token).personId : undefined
  return typeof personId === 'string' && personId ? { kind: 'actor', actor: personId } : holder
}
/** 这个人物现在的那一枚（唯一）。 */
export const findPersonToken = (map: unknown, personId: string): TokenSpot | null => allTokens(map).find((s) => tokenFlags(s.token).personId === personId) ?? null
export class PersonTaken extends Error {
  constructor(readonly spot: TokenSpot) { super('这个人物已经有棋子了') }
}
export function assertPersonFree(map: unknown, personId: string, except?: string): void {
  const spot = findPersonToken(map, personId)
  if (spot && spot.token._id !== except) throw new PersonTaken(spot)
}

/** 同一种资料库怪物的下一个编号名：取最小没用过的（全战役按条目算，不按图片）。 */
export function numberedName(map: unknown, ref: EntryRef, base: string): string {
  const used = new Set(allTokens(map).filter((s) => sameRef(tokenFlags(s.token).entryRef, ref)).map((s) => Number(/ (\d+)$/.exec(String(s.token.name ?? ''))?.[1] ?? 0)))
  let n = 1
  while (used.has(n)) n++
  return `${base} ${n}`
}
const sameRef = (a: EntryRef | undefined, b: EntryRef): boolean => !!a && a.set === b.set && a.prop === b.prop && a.hash === b.hash

export interface NewToken {
  id: string; name: string; x: number; y: number; level?: string; width?: number; height?: number
  src?: string; disposition?: number; flags?: TokenTrpgFlags
}
/** 一枚新棋子的官方原样（其余字段由官方场景类补齐）。 */
export function newToken(t: NewToken): TokenDoc {
  return {
    _id: t.id, name: t.name, x: Math.round(t.x), y: Math.round(t.y), elevation: 0, ...(t.level ? { level: t.level } : {}),
    width: t.width ?? 1, height: t.height ?? 1, rotation: 0, hidden: false, actorLink: false, disposition: t.disposition ?? 0,
    ...(t.src ? { texture: { src: t.src } } : {}), // 本插件放的棋子一律带 appearance（没改过 = 空对象）：样子函数靠它认「我们放的」
    flags: { [MAP_FLAG]: { ...(t.flags ?? {}), appearance: t.flags?.appearance ?? {} } },
  }
}

const refOf = (scene: string, id: string): HolderRef => ({ kind: 'embedded', scene, field: 'tokens', id })
export const tokenRef = refOf

/** 关联和笔记挂接里从 from 换成 to：交回换掉的旧行和换上的新行（撤销就是反过来换）。 */
export interface LinkPatch { noteLinks: { remove: NoteLink[]; add: NoteLink[] }; relLinks: { remove: unknown[]; add: RelLink[] } }
const sameScope = (a: 'whole' | string[] | null, b: 'whole' | string[] | null): boolean =>
  a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]))
export function moveLinks(map: unknown, from: HolderRef, to: HolderRef): LinkPatch {
  const key = refKey(from), toKey = refKey(to)
  if (key === toKey) return { noteLinks: { remove: [], add: [] }, relLinks: { remove: [], add: [] } }
  const { block } = mapBlockOf(map)
  const mine = (r: TargetRef | { kind: 'ext'; ext: string }): boolean => r.kind !== 'ext' && refKey(r as HolderRef) === key
  const notes = readNoteLinks(block.noteLinks), goneNotes = notes.filter((l) => mine(l.holder))
  const keptNotes = notes.filter((l) => !mine(l.holder))
  const removeNotes: NoteLink[] = [...goneNotes], addNotes: NoteLink[] = []
  const seenNote = new Set<string>()
  for (const l of goneNotes) {
    if (seenNote.has(l.note)) continue
    seenNote.add(l.note)
    const fromSc = scopeOf(goneNotes, from, l.note)
    if (fromSc === null) continue
    const toSc = scopeOf(keptNotes, to, l.note)
    const merged: 'whole' | string[] = toSc === null ? fromSc
      : toSc === 'whole' || fromSc === 'whole' ? 'whole'
      : [...toSc, ...fromSc.filter((p) => !toSc.includes(p))]
    if (sameScope(toSc, merged)) continue
    if (toSc !== null) removeNotes.push(...keptNotes.filter((x) => x.note === l.note && refKey(x.holder) === toKey))
    addNotes.push(...setScope([], to, l.note, merged))
  }
  const raw = Array.isArray(block.relLinks) ? block.relLinks as unknown[] : []
  const touched = raw.filter((x) => { const l = readRelLink(x); return !!l && (mine(l.holder) || (l.type === 'entity' && mine(l.to))) })
  const kept = readRelLinks(raw.filter((x) => !touched.includes(x)))
  const moved = readRelLinks(touched).map((l) => ({ ...l, ...(mine(l.holder) ? { holder: to } : {}), ...(l.type === 'entity' && mine(l.to) ? { to } : {}) }) as RelLink)
    // 换完两头成了同一个东西 = 不成一条关联
    .filter((l) => !(l.type === 'entity' && l.holder.kind !== 'ext' && refKey(l.holder) === refKey(l.to)))
  return { noteLinks: { remove: removeNotes, add: addNotes }, relLinks: { remove: touched, add: mergeRelLinks(kept, moved).slice(kept.length) } }
}
/** 照补丁换一遍；dir = 'back' 反着换（撤销）。只动补丁里写着的行。 */
export function applyLinkPatch(map: Row, patch: LinkPatch, dir: 'forward' | 'back' = 'forward'): Row {
  const swap = (list: unknown, take: readonly unknown[], put: readonly unknown[]): unknown[] => {
    const gone = new Set(take.map((x) => JSON.stringify(x)))
    return [...(Array.isArray(list) ? list : []).filter((x) => !gone.has(JSON.stringify(x))), ...put]
  }
  const f = dir === 'forward'
  const out = { ...map }
  if (patch.noteLinks.remove.length || patch.noteLinks.add.length) out.noteLinks = swap(map.noteLinks, f ? patch.noteLinks.remove : patch.noteLinks.add, f ? patch.noteLinks.add : patch.noteLinks.remove)
  if (patch.relLinks.remove.length || patch.relLinks.add.length) out.relLinks = swap(map.relLinks, f ? patch.relLinks.remove : patch.relLinks.add, f ? patch.relLinks.add : patch.relLinks.remove)
  return out
}

/** 棋子现在叫什么：有人物卡、没单独改过名的跟着人物卡。 */
export function shownTokenName(token: unknown, personName: (id: string) => string | undefined): string {
  const flags = tokenFlags(token), own = isRow(token) && typeof token.name === 'string' ? token.name : ''
  return (flags.personId && !flags.named ? personName(flags.personId) : undefined) ?? own
}

/**
 * 写回棋子之前（改、撤销、重做都过这里）：人物已经不在（含回收站），或别处已经有他的棋子，这一枚不许带着人物编号回来，按独立棋子处理。
 * map = 写之前的地图段；incoming 里的这些编号不算“别处”。
 */
export function freePersons<T extends Row | null>(map: unknown, incoming: ReadonlyArray<{ scene: string; id: string; token: T }>, alive: (personId: string) => boolean, personOf: (personId: string) => GonePerson): { tokens: Array<T | TokenDoc>; dropped: string[] } {
  const touched = new Set(incoming.map((c) => `${c.scene}/${c.id}`)), dropped: string[] = []
  const taken = new Set(allTokens(map).filter((s) => !touched.has(`${s.scene}/${s.token._id}`)).flatMap((s) => tokenFlags(s.token).personId ?? []))
  const tokens = incoming.map((c) => {
    const person = c.token ? tokenFlags(c.token).personId : undefined
    if (!c.token || !person) return c.token
    if (alive(person) && !taken.has(person)) { taken.add(person); return c.token }
    dropped.push(person)
    return independent(c.token as unknown as TokenDoc, personOf(person))
  })
  return { tokens, dropped }
}

/** 脱开人物以后读不到头像了：没单独设过图的把当时的头像写进去（记着的改之前样子里也补上），脸不丢。 */
export function withFace<T extends object>(token: T, src: string): T {
  if (!src) return token
  const t = token as T & { texture?: unknown }, appearance = tokenFlags(token).appearance, base = appearance?.base
  const put = (texture: unknown): Row => ({ ...(isRow(texture) ? texture : {}), src })
  const out = (ownImage(token) ? token : { ...token, texture: put(t.texture) }) as Row
  if (!base || ownImage({ texture: base.texture, flags: { [MAP_FLAG]: base.appearance ? { appearance: base.appearance } : {} } })) return out as T
  return withTokenFlags(out, { appearance: { ...appearance, base: { ...base, texture: put(base.texture) } } }) as T
}
/** 人物没了那一刻记下的：状态、名字、头像。 */
export interface GonePerson { state: TokenRuntime; name?: string; src?: string; /** 他身上记的棋子样子（没设过 = 空对象）；不认识这个人 = 不给。 */ look?: TokenAppearance }
/** 一枚棋子脱开人物：血量状态记到自己身上，名字和脸留着。 */
export function independent(token: TokenDoc, person: GonePerson): TokenDoc {
  const out = detached(token, person.state)
  return withFace(!tokenFlags(token).named && person.name ? { ...out, name: person.name } : out, person.src ?? '')
}
/** 解除同步 / 人物没了：清掉人物编号，把当时的状态记在棋子自己身上。外观、位置不动。 */
export const detached = (token: TokenDoc, state: TokenRuntime): TokenDoc => withTokenFlags(token, { personId: undefined, runtime: state })
/** 关联人物：采用人物现在的状态，棋子自己记的那份丢掉。 */
export const attached = (token: TokenDoc, personId: string): TokenDoc => ({ ...withTokenFlags(token, { personId, runtime: undefined }), actorLink: false })

/** 导入棋子的起始生命值：棋子自己的 delta 盖在包里角色上；两处都没写 = 不给。原件的 delta 不动。 */
export function importedHp(token: unknown, actor: unknown): TokenRuntime['hp'] | undefined {
  const at = (x: unknown): Row => { const sys = isRow(x) && isRow(x.system) ? x.system : {}; const attr = isRow(sys.attributes) ? sys.attributes : {}; return isRow(attr.hp) ? attr.hp : {} }
  const hp: Row = { ...at(actor), ...at(isRow(token) ? token.delta : null) }
  const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
  const value = num(hp.value), max = num(hp.max) || value
  if (!max) return undefined
  const temp = num(hp.temp)
  return { value: value ?? max, max, ...(temp ? { temp } : {}) }
}
/** 一张刚读出来的场景：给棋子记上起始生命值（已经记着的不动）。 */
export function withImportedHp<T extends Row>(scene: T, hpOf: (token: Row) => TokenRuntime['hp'] | undefined): T {
  if (!Array.isArray(scene.tokens)) return scene
  let changed = false
  const tokens = (scene.tokens as unknown[]).map((t) => {
    if (!isRow(t) || tokenFlags(t).runtime?.hp) return t
    const hp = hpOf(t)
    if (!hp) return t
    changed = true
    return withTokenFlags(t, { runtime: { ...(tokenFlags(t).runtime ?? {}), hp } })
  })
  return changed ? { ...scene, tokens } : scene
}
