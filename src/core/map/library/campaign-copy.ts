// 从其他战役复制地图（P8-4 4C，设计 C0–C6）：纯函数，只读存档行、只算不写。
//   · pickGroupsOf：列出能选的战役和存档（本战役其他存档 → 本角色卡其他战役 → 其他角色卡 → 其他规则；自动存档折在各战役下；最近删除不列）。
//   · readSourceMaps：只读取出一次保存里的地图块和每张图的全部条目，不碰当前数据、不写自动存档（所以不走 loadSave）。
//   · checkCopy：带走什么 / 链到没选的图 / 提到那边人物的笔记 / 缺的图片文件 / 缺的书 / 规则不同，全部是提醒不拦截。
// 复制 = 本战役独立的一份：落地走 overlay.addCopies（整份换新编号、同名加（2）、排最后），这里不写存档。
import type { SaveSlot } from '../../../schemas/campaign'
import { collectAssetHashes, collectOriginalHashes } from '../../files/assets'
import { campaignViewOf, type CampaignNode, type OtherCampaign } from '../../saves/view'
import { isObject } from '../../saves/state'
import { levelsOf, mapBlockOf, MAP_FLAG, readMap, type SceneData } from '../data'
import { featureTo } from '../layers'
import type { BaseDocs } from '../overlay'
import { versionsOf } from '../versions'
import { docsOfMap, personRefs } from './docs'
import { sourceKeyOf } from './save'

type Doc = Record<string, unknown>

// ───────── 态 A：能选哪些存档 ─────────
export interface PickSave { id: string; name: string; at: number; parentId: string | null; /** 自动存档的原因（读档前等）；手动存档没有。 */ auto?: string; /** 本战役正在用的那一份（取的是上次保存时的样子）。 */ current?: boolean }
export interface PickCampaign { id: string; name: string; at: number; ruleId: string; ownerLabel: string; sameCard: boolean; saves: PickSave[]; autos: PickSave[] }
export interface PickGroups {
  /** 本战役的存档（含当前这一份）；没有当前战役 = null。 */
  self: PickCampaign | null
  card: PickCampaign[]
  others: PickCampaign[]
  rules: Array<{ ruleId: string; campaigns: PickCampaign[] }>
}

const saveOf = (n: CampaignNode, current: boolean): PickSave => ({ id: n.id, name: n.name, at: n.updatedAt, parentId: n.parentId, ...(current ? { current: true } : {}) })

export function pickGroupsOf(rows: readonly SaveSlot[], at: { ownerKey: string; ruleId: string; currentSaveId: string | null }): PickGroups {
  const byId = new Map(rows.map((r) => [r.id, r]))
  const autosOf = (rootId: string): PickSave[] => {
    const root = byId.get(rootId)
    const key = root?.campaignId ?? rootId
    return rows.filter((s) => s.kind === 'auto' && s.deletedAt === undefined && s.campaignId === key).sort((a, b) => b.updatedAt - a.updatedAt)
      .map((s) => ({ id: s.id, name: s.name, at: s.updatedAt, parentId: null, ...(s.autoReason ? { auto: s.autoReason } : {}) }))
  }
  const campaignOf = (o: OtherCampaign): PickCampaign => ({ id: o.root.id, name: o.root.name, at: o.updatedAt, ruleId: o.root.ruleId, ownerLabel: o.root.ownerLabel, sameCard: o.sameCard, saves: o.members.map((m) => saveOf(m, false)), autos: autosOf(o.root.id) })
  const view = campaignViewOf([...rows], at)
  let self: PickCampaign | null = null
  if (view.root) {
    const members = [view.root, ...view.branches]
    self = { id: view.root.id, name: view.root.name, at: Math.max(...members.map((m) => m.updatedAt)), ruleId: view.root.ruleId, ownerLabel: view.root.ownerLabel, sameCard: true, saves: members.map((m) => saveOf(m, m.id === view.current?.id)).sort((a, b) => b.at - a.at), autos: autosOf(view.root.id) }
  }
  const sameRule = view.otherCampaigns.map(campaignOf)
  const ruleIds = [...new Set(rows.filter((r) => r.kind === 'manual' && r.deletedAt === undefined && r.ruleId !== at.ruleId).map((r) => r.ruleId))].sort()
  const rules = ruleIds.map((ruleId) => ({ ruleId, campaigns: campaignViewOf([...rows], { ownerKey: at.ownerKey, ruleId, currentSaveId: null }).otherCampaigns.map(campaignOf) })).filter((g) => g.campaigns.length)
  return { self, card: sameRule.filter((c) => c.sameCard), others: sameRule.filter((c) => !c.sameCard), rules }
}

/** 一共有没有能选的存档（空状态用）：本战役有 ≥1 份存档就算有（当前存档也能选）。 */
export const hasAnyPick = (g: PickGroups): boolean => !!g.self?.saves.length || g.card.length > 0 || g.others.length > 0 || g.rules.length > 0

// ───────── 态 B：读出这一次保存里的地图 ─────────
export interface SourceMaps {
  saveId: string
  saveName: string
  campaignName: string
  ruleId: string
  at: number
  /** 来源存档的地图块（地图集文件夹随它带过来）。 */
  block: Doc
  items: Array<{ id: string; docs: BaseDocs }>
}
export type SourceRead = { state: 'ok'; source: SourceMaps } | { state: 'deleted' } | { state: 'empty' } | { state: 'failed'; why: string }

/** 只读取出一次保存里的地图。找不到 / 已删除 / 没有地图 / 读不出来各给一个状态，绝不换成别的存档。 */
export function readSourceMaps(row: SaveSlot | null | undefined, campaignName: string): SourceRead {
  if (!row || row.deletedAt !== undefined) return { state: 'deleted' }
  try {
    const raw = isObject(row.snapshot) ? (row.snapshot as Doc).map : undefined
    if (!isObject(raw)) return { state: 'empty' }
    const block = { ...mapBlockOf(raw).block, ...raw } as Doc
    const items = readMap(block).view.scenes.flatMap((s) => { const docs = docsOfMap(block, s._id); return docs ? [{ id: s._id, docs }] : [] })
    if (!items.length) return { state: 'empty' }
    return { state: 'ok', source: { saveId: row.id, saveName: row.name, campaignName, ruleId: row.ruleId, at: row.updatedAt, block, items } }
  } catch (e) { return { state: 'failed', why: e instanceof Error ? e.message : String(e) } }
}

// ───────── 检查结果（只算不写） ─────────
export interface CopyCheck {
  maps: number
  levels: number
  /** 除第一个以外的版本数。 */
  versions: number
  players: number
  data: number
  /** 你在那边改过内容的数据份数 + 手画图层数。 */
  edited: number
  notes: number
  /** 图里的链接指向没选的图：按图列出，missing 里是没选的那几张。 */
  dangling: Array<{ scene: string; name: string; count: number; missing: Array<{ id: string; name: string }> }>
  /** 笔记提到那边战役的人物（按名字去重）。 */
  people: { notes: number; names: string[] }
  /** 来源里就缺图片 / 文件的图（名字 + 缺几个）。 */
  missingFiles: Array<{ scene: string; name: string; count: number }>
  /** 图钉要靠的资料（书 / 冒险）本战役没装：名字。 */
  books: string[]
  /** 规则不同时那边用的规则编号；相同 = null。 */
  otherRule: string | null
}
export interface CheckEnv {
  hasFile: (hash: string) => boolean
  targetRuleId: string
  /** 某个图钉资料引用本战役没装 → 给出名字；装了 = null。由界面层异步查好再给。 */
  missingBook?: (ref: { set: string; prop: string; corpus: string; source: string }) => string | null
}

const arr = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObject) as Doc[] : [])
const featuresOf = (l: Doc): Doc[] => (isObject(l.data) ? arr((l.data as Doc).features) : [])
const toOf = (f: Doc): string[] => featureTo({ properties: isObject(f.properties) ? f.properties : {} } as never)
const NAME_LINK = /\{@link ([^|}]+)\|trpg:person\//g

/** 带走这批图的检查结果。ids = 勾选的图（子图随父图的勾选由界面决定）。 */
export function checkCopy(src: SourceMaps, ids: readonly string[], env: CheckEnv): CopyCheck {
  const picked = new Set(ids)
  const chosen = src.items.filter((i) => picked.has(i.id))
  const nameOf = new Map(src.items.map((i) => [i.id, String(i.docs.scene.name ?? '')]))
  const out: CopyCheck = { maps: chosen.length, levels: 0, versions: 0, players: 0, data: 0, edited: 0, notes: 0, dangling: [], people: { notes: 0, names: [] }, missingFiles: [], books: [], otherRule: src.ruleId === env.targetRuleId ? null : src.ruleId }
  const people = new Set<string>()
  const books = new Set<string>()
  for (const it of chosen) {
    const scene = it.docs.scene as unknown as SceneData
    const lvls = levelsOf(scene)
    out.levels += lvls.length
    for (const l of lvls) {
      const vs = versionsOf(l)
      out.versions += Math.max(0, vs.length - 1)
      out.players += vs.length ? vs.filter((v) => v.player).length : (l.flags?.[MAP_FLAG] as Doc | undefined)?.playerImage ? 1 : 0
    }
    const sources = it.docs.sources.filter((s) => !s.parent)
    out.data += sources.filter((s) => arr(s.uses).some((u) => u.as === 'data')).length
    out.edited += sources.filter((s) => isObject(s.edits) && Object.keys(s.edits as Doc).length > 0).length + it.docs.layers.filter((l) => featuresOf(l).length > 0).length
    out.notes += it.docs.notes.length
    // 链到没选的图
    const links = new Map<string, number>()
    const count = (to: string[]): void => { for (const t of to) if (!picked.has(t) && nameOf.has(t)) links.set(t, (links.get(t) ?? 0) + 1) }
    for (const l of it.docs.layers) for (const f of featuresOf(l)) count(toOf(f))
    for (const s of it.docs.sources) for (const e of Object.values(isObject(s.edits) ? s.edits as Doc : {})) if (isObject(e) && isObject(e.properties)) count(toOf({ properties: e.properties }))
    if (links.size) out.dangling.push({ scene: it.id, name: nameOf.get(it.id) ?? '', count: [...links.values()].reduce((a, b) => a + b, 0), missing: [...links.keys()].map((id) => ({ id, name: nameOf.get(id) ?? '' })) })
    // 提到那边战役人物的笔记
    let withPeople = 0
    for (const n of it.docs.notes) {
      if (!personRefs(n).length) continue
      withPeople++
      for (const m of JSON.stringify(n).matchAll(NAME_LINK)) people.add(m[1]!.trim())
    }
    out.people.notes += withPeople
    // 缺的图片 / 文件：来源存档里就没有
    const hashes = new Set<string>()
    collectAssetHashes({ scene: it.docs.scene, layers: it.docs.layers, sources: it.docs.sources }, hashes)
    collectOriginalHashes(it.docs.sources, hashes)
    const gone = [...hashes].filter((h) => !env.hasFile(h)).length
    if (gone) out.missingFiles.push({ scene: it.id, name: nameOf.get(it.id) ?? '', count: gone })
    // 图钉要靠的资料
    const set = (scene.flags?.[MAP_FLAG] as { libraryMap?: { set?: string } } | undefined)?.libraryMap?.set
    if (set && env.missingBook) for (const l of it.docs.layers) for (const f of featuresOf(l)) {
      const p = isObject(f.properties) ? f.properties : {}
      const flagged = isObject(p.flags) && isObject((p.flags as Doc)[MAP_FLAG]) ? ((p.flags as Doc)[MAP_FLAG] as Doc).libRef : undefined
      const r = (isObject(p.libRef) ? p.libRef : flagged) as Doc | undefined
      if (r && typeof r.corpus === 'string' && (r.prop === 'adventure' || r.prop === 'book')) { const miss = env.missingBook({ set, prop: r.prop, corpus: r.corpus, source: typeof r.source === 'string' ? r.source : '' }); if (miss) books.add(miss) }
    }
  }
  out.people.names = [...people]
  out.books = [...books]
  return out
}

/** 勾选的图里，本战役已经有同一张图的（按作者地图身份认；认不出来的不乱标）。 */
export function alreadyHere(src: SourceMaps, ids: readonly string[], here: readonly SceneData[]): string[] {
  const keys = new Set(here.map((s) => sourceKeyOf(s as unknown as Doc)).filter((k): k is string => !!k))
  return src.items.filter((i) => ids.includes(i.id) && keys.has(sourceKeyOf(i.docs.scene) ?? '\0')).map((i) => i.id)
}

const PERSON_LINK = /\{@link ([^|}]+)\|trpg:person\/[^}|"\\]+\}/g
/**
 * 复制过来的笔记里，指向那边战役人物的链接换成纯名字（本战役里同编号的人不是同一个人，绝不连过去）。
 * 返回新的条目（原条目不改）。
 */
export function withoutPersonLinks(docs: BaseDocs): BaseDocs {
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return v.includes('trpg:person/') ? v.replace(PERSON_LINK, '$1') : v
    if (Array.isArray(v)) return v.map(walk)
    if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    return v
  }
  const out = walk(docs) as BaseDocs
  // 手动关联也一样：指着那边人物、物品的不带过来，免得连到这边同编号的另一个人
  const rels = out.links?.rels.filter((r) => !(isObject(r.to) && (r.to.kind === 'actor' || r.to.kind === 'item')))
  return out.links && rels!.length !== out.links.rels.length ? { ...out, links: { ...out.links, rels: rels! } } : out
}
