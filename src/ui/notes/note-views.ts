// 顶级【笔记】页纯 TS 视图计算：全文扁平搜索、最近打开（最多 5 篇）、未整理清单、地图/人物 1 层分组（含同步棋子只读投影）。
import { entriesText, pageHit, type Note, type NoteFolder } from '../../core/map/journal'
import { unitKey } from '../../core/map/note-places'
import type { Unit } from '../../core/map/note-rows'
import { visibleEntries } from '../../core/map/note-visibility'
import { refKey, type HolderRef } from '../../core/map/refs'
import { tokenFlags, type TokenDoc } from '../../core/map/token-data'
import type { NoteSubjectGroup, NoteSubjectItem } from '../../core/notes/subject-registry'

export interface SearchHitRow {
  key: string
  note: string
  page: string | null
  name: string
  path: string
  snippet: string
  matchCount: number
  by: 'name' | 'tag' | 'text'
}

export interface RecentItem {
  note: string
  page: string | null
}

const MAX_RECENT = 5

/** 文件夹路径（不含装自己下级的那一层；限知隐藏篇不露名）。 */
export function folderPathOf(note: Note, folders: readonly NoteFolder[], visibleById: ReadonlyMap<string, Note>, full: boolean): string {
  const byId = new Map(folders.map((f) => [f.id, f]))
  const names: string[] = []
  let id = note.folder
  for (let i = 0; id && i < 20; i++) {
    const f = byId.get(id)
    if (!f) break
    if (f.note !== note.id && !(!full && f.note && !visibleById.has(f.note))) names.unshift(f.name || '没有名字的文件夹')
    id = f.parent
  }
  return names.join(' › ')
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0
  const low = haystack.toLowerCase(), q = needle.toLowerCase()
  let n = 0, pos = 0
  while ((pos = low.indexOf(q, pos)) >= 0) { n++; pos += q.length }
  return n
}

/** 扁平全文搜索：严格只扫 visibleNotes（限知不匹配秘密篇、不扫秘密块）；标题命中排前，纯正文命中排后，同名靠路径区分。 */
export function searchNotes(
  visibleNotes: readonly Note[],
  folders: readonly NoteFolder[],
  books: ReadonlySet<string>,
  query: string,
  opts: { full: boolean; primaryPlace?: (note: string, page: string | null) => string },
): SearchHitRow[] {
  const q = query.trim()
  if (!q) return []
  const byId = new Map(visibleNotes.map((n) => [n.id, n]))
  const out: SearchHitRow[] = []
  for (const n of visibleNotes) {
    const isBook = books.has(n.id)
    const path = folderPathOf(n, folders, byId, opts.full)
    const units: Array<{ page: Note['pages'][number] | null; pageId: string | null; title: string }> = isBook
      ? n.pages.map((p) => ({ page: p, pageId: p.id, title: p.name || n.name || '没有名字的笔记' }))
      : [{ page: n.pages[0] ?? null, pageId: null, title: n.name || '没有名字的笔记' }]
    for (const u of units) {
      const text = u.page?.entries ? entriesText(opts.full ? u.page.entries : visibleEntries(u.page.entries)) : (u.page?.plain ?? '')
      const checkedPage = u.page ? { ...u.page, plain: text } : null
      const hit = pageHit(n, checkedPage, q, isBook)
      if (!hit) continue
      const extra = u.page?.rowWords ? `\n${u.page.rowWords}` : ''
      const matchCount = countOccurrences(`${text}${extra}`, q)
      const snippet = hit.text ? `${hit.text.before}${hit.text.hit}${hit.text.after}` : ''
      const placePath = isBook ? (path ? `${path} › ${n.name}` : n.name) : (path || opts.primaryPlace?.(n.id, u.pageId) || '最外层')
      out.push({
        key: unitKey({ note: n.id, page: u.pageId }),
        note: n.id,
        page: u.pageId,
        name: u.title,
        path: placePath,
        snippet,
        matchCount,
        by: hit.by,
      })
    }
  }
  const rank = (b: SearchHitRow['by']): number => (b === 'name' ? 0 : b === 'tag' ? 1 : 2)
  return out.sort((a, b) => rank(a.by) - rank(b.by) || a.name.localeCompare(b.name, 'zh-Hans-CN'))
}

/** 未整理：既未归入文件夹（在根目录且无下级），又未挂接到任何已登记实体的零散笔记。 */
export function unorganizedNotes(
  visibleNotes: readonly Note[],
  folders: readonly NoteFolder[],
  placed: ReadonlySet<string>,
  books: ReadonlySet<string>,
): Array<{ key: string; note: string; page: string | null; name: string }> {
  const headWithKids = new Set(folders.filter((f) => !!f.note).map((f) => f.note!))
  const out: Array<{ key: string; note: string; page: string | null; name: string }> = []
  for (const n of visibleNotes) {
    if (n.folder || headWithKids.has(n.id) || placed.has(n.id) || books.has(n.id)) continue
    out.push({ key: unitKey({ note: n.id, page: null }), note: n.id, page: null, name: n.name || '没有名字的笔记' })
  }
  return out
}

/** 某词在文本中的所有命中区间（不区分大小写，供搜索结果标题/摘要高亮）。 */
export function matchPieces(text: string, query: string): Array<{ t: string; hit: boolean }> {
  const q = query.trim()
  if (!q || !text) return [{ t: text, hit: false }]
  const low = text.toLowerCase(), ql = q.toLowerCase()
  const out: Array<{ t: string; hit: boolean }> = []
  let i = 0, pos: number
  while ((pos = low.indexOf(ql, i)) >= 0) {
    if (pos > i) out.push({ t: text.slice(i, pos), hit: false })
    out.push({ t: text.slice(pos, pos + q.length), hit: true })
    i = pos + q.length
  }
  if (i < text.length) out.push({ t: text.slice(i), hit: false })
  return out.length ? out : [{ t: text, hit: false }]
}

/** 地图 & 人物挂点显示名解析环境（供 subject-registry describe 使用）。 */
export interface DescribeEnv {
  scenes: ReadonlyArray<{ _id: string; name: string; levels?: ReadonlyArray<{ _id: string; name?: string }> }>
  thingName: (holder: HolderRef) => string
  rosterName: ReadonlyMap<string, string>
}

export function describeMapHolder(holder: HolderRef, env: DescribeEnv): string | null {
  if (holder.kind === 'scene') return env.scenes.find((s) => s._id === holder.scene)?.name ?? null
  if (holder.kind === 'embedded' && holder.field === 'levels') {
    const sc = env.scenes.find((s) => s._id === holder.scene)
    const lv = sc?.levels?.find((l) => l._id === holder.id)
    return sc && lv ? `${sc.name || '地图'} · ${lv.name || '楼层'}` : null
  }
  if (holder.kind === 'feature' || holder.kind === 'embedded') return env.thingName(holder) || null
  return null
}

export function describePersonHolder(holder: HolderRef, env: DescribeEnv): string | null {
  if (holder.kind !== 'actor') return null
  return env.rosterName.get(holder.actor) || env.thingName(holder) || null
}

// ───── 地图 & 人物 1 层分组构建（供登记表 map / person 适配器调用） ─────
export interface SubjectEnv {
  scenes: ReadonlyArray<{ _id: string; name: string; levels?: ReadonlyArray<{ _id: string; name?: string }>; tokens?: ReadonlyArray<TokenDoc> }>
  currentSceneId: string | null
  visibleById: ReadonlyMap<string, Note>
  books: ReadonlySet<string>
  held: ReadonlyArray<{ holder: HolderRef; notes: readonly Unit[] }>
  /** 已按统一规则展开的图钉列表（整本指针已展开为第一可见页）。 */
  pins: ReadonlyArray<{ scene: string; pin: string; note: string; page: string | null; name?: string; unitName?: string }>
  sceneOf: (layer: string) => string | null
  thingName: (holder: HolderRef) => string
  roster: ReadonlyArray<{ id: string; name: string; category: 'party' | 'npc' | 'enemy' }>
  /** 某张图上当前视角可见的棋子（限知下排除隐藏/未见棋子）。 */
  visibleTokensOf: (sceneId: string) => ReadonlyArray<TokenDoc>
  /** 某个人物挂着的可见笔记单元。 */
  actorUnitsOf: (actorId: string) => readonly Unit[]
}

const unitTitle = (env: SubjectEnv, u: Unit): string => {
  const n = env.visibleById.get(u.note)
  if (!n) return ''
  if (u.page && env.books.has(u.note)) return n.pages.find((p) => p.id === u.page)?.name || n.name || '没有名字的笔记'
  return n.name || '没有名字的笔记'
}

export function buildMapGroups(env: SubjectEnv): NoteSubjectGroup[] {
  const byScene = new Map<string, NoteSubjectItem[]>()
  const push = (sceneId: string, item: NoteSubjectItem): void => {
    const l = byScene.get(sceneId)
    if (l) l.push(item); else byScene.set(sceneId, [item])
  }
  const sceneMap = new Map(env.scenes.map((s) => [s._id, s]))

  // 1. 真实挂接（整图、楼层、要素、区域、图块、独立棋子）
  for (const { holder, notes } of env.held) {
    let sceneId: string | null = null, badge = '', icon = 'file-text'
    if (holder.kind === 'scene') { sceneId = holder.scene; badge = '整图'; icon = 'map-trifold' }
    else if (holder.kind === 'feature') { sceneId = env.sceneOf(holder.layer); badge = env.thingName(holder) || '地点'; icon = 'map-pin' }
    else if (holder.kind === 'embedded') {
      sceneId = holder.scene
      if (holder.field === 'levels') {
        const lv = sceneMap.get(sceneId)?.levels?.find((l) => l._id === holder.id)
        badge = lv?.name ? `${lv.name} 本层` : '本层'; icon = 'stack'
      } else if (holder.field === 'tokens') {
        badge = env.thingName(holder) || '棋子'; icon = 'user'
      } else if (holder.field === 'regions') {
        badge = env.thingName(holder) || '区域'; icon = 'polygon'
      } else {
        badge = env.thingName(holder) || '物件'; icon = 'cube'
      }
    }
    if (!sceneId || !sceneMap.has(sceneId)) continue
    for (const u of notes) {
      const name = unitTitle(env, u)
      if (!name) continue
      push(sceneId, { key: `h:${refKey(holder)}:${unitKey(u)}`, note: u.note, page: u.page, name, badge, icon, holder, target: holder })
    }
  }

  // 2. 图钉（每枚独立，使用统一展开后的 unitName，保证整本日志图钉与地图左栏同名）
  for (const p of env.pins) {
    if (!sceneMap.has(p.scene)) continue
    const name = p.unitName || unitTitle(env, { note: p.note, page: p.page })
    if (!name) continue
    push(p.scene, {
      key: `pin:${p.scene}:${p.pin}:${unitKey({ note: p.note, page: p.page })}`,
      note: p.note,
      page: p.page,
      name,
      badge: p.name && p.name !== name && p.name !== '笔记图钉' ? p.name : '图钉',
      icon: 'map-pin-fill',
      holder: null,
      pins: { scene: p.scene, ids: [p.pin] },
      target: { kind: 'embedded', scene: p.scene, field: 'notes', id: p.pin },
    })
  }

  // 3. 同步人物棋子在地图上的只读位置投影（不生第二条挂接，只展示可见棋子对应的人物笔记）
  const personNameById = new Map(env.roster.map((r) => [r.id, r.name]))
  for (const sc of env.scenes) {
    const seenPerson = new Set<string>()
    for (const tok of env.visibleTokensOf(sc._id)) {
      const pid = tokenFlags(tok).personId
      if (!pid || seenPerson.has(pid)) continue
      seenPerson.add(pid)
      const pName = personNameById.get(pid) || String(tok.name || '人物')
      for (const u of env.actorUnitsOf(pid)) {
        const name = unitTitle(env, u)
        if (!name) continue
        push(sc._id, {
          key: `proj:${sc._id}:${tok._id}:${unitKey(u)}`,
          note: u.note,
          page: u.page,
          name,
          badge: `${pName} · 棋子`,
          icon: 'user',
          holder: { kind: 'actor', actor: pid },
          projected: { personId: pid, personName: pName, scene: sc._id, tokenId: tok._id },
          target: { kind: 'embedded', scene: sc._id, field: 'tokens', id: tok._id },
        })
      }
    }
  }

  const out: NoteSubjectGroup[] = []
  for (const sc of env.scenes) {
    const items = byScene.get(sc._id)
    if (!items?.length) continue
    out.push({
      id: sc._id,
      name: sc.name || '未命名地图',
      icon: 'map-trifold',
      pinTop: sc._id === env.currentSceneId,
      target: { kind: 'scene', scene: sc._id },
      items,
    })
  }
  return out.sort((a, b) => Number(!!b.pinTop) - Number(!!a.pinTop))
}

const CAT_RANK: Record<'party' | 'npc' | 'enemy', number> = { party: 0, npc: 1, enemy: 2 }

export function buildPersonGroups(env: SubjectEnv): NoteSubjectGroup[] {
  const sorted = [...env.roster].sort((a, b) => CAT_RANK[a.category] - CAT_RANK[b.category])
  const out: NoteSubjectGroup[] = []
  for (const r of sorted) {
    const units = env.actorUnitsOf(r.id)
    if (!units.length) continue
    const holder: HolderRef = { kind: 'actor', actor: r.id }
    const items: NoteSubjectItem[] = []
    for (const u of units) {
      const name = unitTitle(env, u)
      if (!name) continue
      items.push({ key: `a:${r.id}:${unitKey(u)}`, note: u.note, page: u.page, name, icon: 'file-text', holder, target: holder })
    }
    if (items.length) out.push({ id: r.id, name: r.name, icon: 'user', target: holder, items })
  }
  return out
}

// ───── 最近打开 & 上次打开本机记忆 ─────
const RECENT_KEY = (owner: string) => `trpg-assistant:notes-recent:${owner}`
const LAST_KEY = (owner: string) => `trpg-assistant:notes-last:${owner}`

export function readRecent(owner: string): RecentItem[] {
  if (!owner) return []
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY(owner)) ?? '[]')
    return Array.isArray(raw) ? raw.filter((x): x is RecentItem => !!x && typeof x.note === 'string').slice(0, MAX_RECENT) : []
  } catch { return [] }
}

export function pushRecent(owner: string, item: RecentItem): RecentItem[] {
  const k = unitKey(item)
  const next = [item, ...readRecent(owner).filter((x) => unitKey(x) !== k)].slice(0, MAX_RECENT)
  if (owner) { try { localStorage.setItem(RECENT_KEY(owner), JSON.stringify(next)) } catch { /* 存储配额满时忽略 */ } }
  return next
}

export function filterRecent(list: readonly RecentItem[], visibleById: ReadonlyMap<string, Note>): Array<RecentItem & { key: string; name: string }> {
  const out: Array<RecentItem & { key: string; name: string }> = []
  for (const r of list) {
    const n = visibleById.get(r.note)
    if (!n) continue
    const pg = r.page ? n.pages.find((p) => p.id === r.page) : null
    if (r.page && !pg) continue
    out.push({ ...r, key: unitKey(r), name: pg ? (pg.name || n.name) : (n.name || '没有名字的笔记') })
    if (out.length >= MAX_RECENT) break
  }
  return out
}

export function readLastNote(owner: string): RecentItem | null {
  if (!owner) return null
  try {
    const x = JSON.parse(localStorage.getItem(LAST_KEY(owner)) ?? 'null')
    return x && typeof x.note === 'string' ? { note: x.note, page: typeof x.page === 'string' ? x.page : null } : null
  } catch { return null }
}

export function saveLastNote(owner: string, item: RecentItem | null): void {
  if (!owner) return
  try {
    if (item) localStorage.setItem(LAST_KEY(owner), JSON.stringify(item))
    else localStorage.removeItem(LAST_KEY(owner))
  } catch { /* 忽略 */ }
}
