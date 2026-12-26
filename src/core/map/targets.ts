// 目标登记与解析（P8-5E R2，设计 E08.1）：【相关】分组、链接选择、药丸点开看到的东西，都从这里读「这是什么、叫什么、还在不在」。
//   每种对象登记一次（名称、图标、顺序、能不能挂笔记、能不能被链接）；界面只读登记，不为某一种写分支。
//   纯函数：现状由调用方的 env 给（地图块、人物内核数据、资料库查询结果），这里不读存档、不写存档。
import { sceneThings, unlisted } from './scene-view'
import { nameFromHash } from '../../library/hash-source'
import { extName, parseExt } from './lineage'
import type { KeyInfo } from './refs'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 种类登记：名称、图标、能不能挂笔记（持有者）、能不能被正文链接。以后加种类 = 这里加一行。 */
export interface TargetKindDef { kind: KeyInfo['kind']; label: string; icon: string; holder: boolean; linkable: boolean }
export const TARGET_KINDS: readonly TargetKindDef[] = [
  { kind: 'actor', label: '人物', icon: 'user', holder: true, linkable: true },
  { kind: 'item', label: '物品', icon: 'flask', holder: true, linkable: true },
  { kind: 'scene', label: '地图', icon: 'map-trifold', holder: true, linkable: true },
  { kind: 'feature', label: '地点', icon: 'map-pin', holder: true, linkable: true },
  { kind: 'embedded', label: '地图上的物件', icon: 'cube', holder: true, linkable: false },
  { kind: 'entry', label: '资料', icon: 'book-open', holder: true, linkable: true },
  { kind: 'note', label: '笔记', icon: 'note', holder: false, linkable: true },
  { kind: 'page', label: '笔记的一页', icon: 'note', holder: false, linkable: true },
  { kind: 'ext', label: '不在这个战役', icon: 'link-break', holder: false, linkable: false },
]
export const kindDef = (kind: string): TargetKindDef | undefined => TARGET_KINDS.find((k) => k.kind === kind)

const EMBEDDED_LABEL: Record<string, string> = { tiles: '图块', drawings: '手画', notes: '地图笔记标记', walls: '墙', regions: '区域', lights: '光源', sounds: '声音', tokens: '棋子', levels: '楼层' }
export interface EmbeddedInfo { name: string; exists: boolean; /** 有这件，这个视角看不见：不给名字。 */ hidden?: boolean }

/** 地图里一件嵌入物：在不在、看不看得见、叫什么。名字和秘密都照场景名单（scene-view.ts sceneThings），各处一样。场景不在 / 这件已删 = exists:false。 */
export function embeddedInfo(scene: unknown, field: string, id: string, noteName?: (entryId: string) => string | null, limited = false): EmbeddedInfo {
  const base = EMBEDDED_LABEL[field] ?? field
  if (!object(scene) || !Array.isArray(scene[field])) return { name: base, exists: false }
  if (field === 'levels') { const l = (scene[field] as unknown[]).find((x) => object(x) && x._id === id); return object(l) ? { name: str(l.name) || base, exists: true } : { name: base, exists: false } }
  const all = sceneThings(scene, { limited }), key = `${field}:${id}`, hit = all.byKey.get(key)
  if (all.hidden.has(key)) return { name: '', exists: true, hidden: true }
  if (!hit) {
    if (all.removed.has(key)) return { name: base, exists: false }
    const raw = unlisted(scene, field, id, limited)
    return !raw ? { name: base, exists: false } : raw.hidden ? { name: '', exists: true, hidden: true } : { name: raw.name ? `${base} · ${raw.name}` : base, exists: true }
  }
  if (field !== 'notes') return { name: hit.name, exists: true }
  const p = (scene[field] as unknown[]).find((x) => object(x) && x._id === id) as Row, n = str(p.entryId) ? noteName?.(str(p.entryId)) : null
  return { name: n ? `笔记图钉 · ${n}` : '笔记图钉', exists: true }
}

/** 人物里一件物品的名字：人物的完整数据（actor.doc / 战役层的 bases）里按物品编号找。没有完整数据（旧人物）= 'unknown'（人物在、物品读不出，不猜名字也不说没了）；人物不在 = null；有数据但没这件 = 'gone'。 */
export function actorItemName(kernel: unknown, actorId: string, itemId: string): { name: string } | 'unknown' | 'gone' | null {
  if (!object(kernel) || !Array.isArray(kernel.actors)) return null
  const actor = kernel.actors.find((a) => object(a) && a.id === actorId)
  if (!object(actor)) return null
  const bases = object(kernel.bases) ? kernel.bases : {}
  const doc = object(actor.doc) ? actor.doc : object(bases[actorId]) ? bases[actorId] as Row : null
  if (!doc || !Array.isArray(doc.items)) return 'unknown'
  const it = doc.items.find((x) => object(x) && x._id === itemId)
  return object(it) ? { name: str(it.name) || '未命名物品' } : 'gone'
}

/** 人物现在叫什么：人物的完整数据里写的（改完马上就是新的；人物列表要回到列表页才刷新）。没有完整数据 = null。 */
export function actorDocName(kernel: unknown, actorId: string): string | null {
  if (!object(kernel) || !Array.isArray(kernel.actors)) return null
  const actor = kernel.actors.find((a) => object(a) && a.id === actorId), bases = object(kernel.bases) ? kernel.bases : {}
  if (!object(actor)) return null
  const doc = object(actor.doc) ? actor.doc : object(bases[actorId]) ? bases[actorId] as Row : null
  return doc && typeof doc.name === 'string' && doc.name ? doc.name : null
}

/** 药丸 / 相关行点开时给的「状态」：在、没了、读不出、还在查、没装。 */
export type TargetState = 'ok' | 'gone' | 'unknown' | 'pending' | 'uninstalled' | 'failed'
export interface TargetView { name: string; state: TargetState; kind: string; label: string; icon: string; /** 资料条目的类别（怪物、物品…，【库】登记的分类名）。 */ category?: string }

export interface TargetEnv {
  scene: (id: string) => { name: string } | null
  scenes: () => Row[]
  feature: (layer: string, feature: string) => { name: string; place?: string } | null
  actor: (id: string) => { name: string } | null
  /** 人物内核数据（actors + bases）；读不到 = null。 */
  kernel: () => unknown
  note: (note: string, page?: string) => { name: string; hidden?: boolean } | 'gone' | 'hidden'
  /** 资料条目的名字和类别（异步查库；还没读完 = 'pending'，库里没有、没装 = 'uninstalled'，读的时候出错 = 'failed'，可以再试）。 */
  entry: (set: string, prop: string, hash: string) => { name: string; category: string } | 'pending' | 'uninstalled' | 'failed'
  noteName: (id: string) => string | null
  /** 地图上的一件东西现在怎样（界面里由 store 回答：带视角和图钉名）；没给 = 照场景原样、全知。 */
  thing?: (scene: string, field: string, id: string) => EmbeddedInfo
}

/** 一个键（持有者 / 目标）现在是什么样；看不见（限知）的由 env.note 返回 'hidden'，调用方不显示。 */
export function viewOfTarget(info: KeyInfo, env: TargetEnv): TargetView {
  const def = kindDef(info.kind)!
  const out = (name: string, state: TargetState, category?: string): TargetView => ({ name, state, kind: info.kind, label: def.label, icon: def.icon, ...(category ? { category } : {}) })
  switch (info.kind) {
    case 'scene': { const s = env.scene(info.scene); return s ? out(s.name || '未命名地图', 'ok') : out('地图', 'gone') }
    case 'feature': { const f = env.feature(info.layer, info.feature); return f ? out(f.name || '未命名', 'ok') : out('地点', 'gone') }
    case 'embedded': { const e = env.thing?.(info.scene, info.field, info.id) ?? embeddedInfo(env.scenes().find((x) => x._id === info.scene), info.field, info.id, env.noteName); return out(e.name, e.exists && !e.hidden ? 'ok' : 'gone') }
    case 'actor': { const a = env.actor(info.actor); return a ? out(a.name || '未命名人物', 'ok') : out('人物', 'gone') }
    case 'item': {
      const a = env.actor(info.actor)
      if (!a) return out('物品', 'gone')
      const it = actorItemName(env.kernel(), info.actor, info.item)
      if (it === 'gone') return out(`${a.name}的物品`, 'gone')
      if (it === 'unknown' || it === null) return out(`${a.name}的一件物品`, 'unknown')
      return out(`${it.name} · ${a.name}`, 'ok')
    }
    case 'entry': { const e = env.entry(info.set, info.prop, info.hash); if (typeof e !== 'string') return out(e.name, 'ok', e.category); return out(nameFromHash(info.hash).name || '资料', e, info.prop) }
    case 'note': case 'page': {
      const n = env.note(info.note, 'page' in info && info.page ? info.page : undefined)
      if (n === 'gone') return out('笔记', 'gone')
      if (n === 'hidden') return out('', 'gone')
      return out(n.name, 'ok')
    }
    case 'ext': return out(extName(parseExt(info.ext)), 'gone')
  }
}

/** 人物的全部物品（人物完整数据里的物品：编号、名字、持有人）；没有完整数据的旧人物列不出（不猜）。选择页「物品」一类、相关行都读这里。 */
export function actorItems(kernel: unknown): Array<{ actor: string; actorName: string; item: string; name: string }> {
  if (!object(kernel) || !Array.isArray(kernel.actors)) return []
  const bases = object(kernel.bases) ? kernel.bases : {}
  const out: Array<{ actor: string; actorName: string; item: string; name: string }> = []
  for (const a of kernel.actors) {
    if (!object(a) || typeof a.id !== 'string') continue
    const doc = object(a.doc) ? a.doc : object(bases[a.id]) ? bases[a.id] as Row : null
    if (!doc || !Array.isArray(doc.items)) continue
    for (const it of doc.items) if (object(it) && typeof it._id === 'string' && str(it.name)) out.push({ actor: a.id, actorName: str(a.name), item: it._id, name: str(it.name) })
  }
  return out
}
