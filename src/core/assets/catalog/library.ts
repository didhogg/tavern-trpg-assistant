// 资料库范围（只读）：已装资料里的作者图。树 = 用途（按作者角色对应）→ 条目类别 → 书。
//   读法复用库服务的图片目录（library/book-images.ts）：条目页、选择器、素材页看到的是同一份结果；这里只做「按节点聚合 + 分批 + 取消 + 局部失败」。
//   · 点任意一层 = 这一层和全部后代里的图；父层不一次读全部：按「书」为单位往下读，读到够一页就停，游标记下一本。
//   · 第一页空但后面还有书 = done:false（调用方接着读），不报「没有」；一本书读失败只记 errors，其余照常。
//   · 数不准的数字不给（棋子图要逐条问作者程序）：count = null。
//   · 用途对应的作者角色见 registry/uses.ts ROLE_USE；没有对应角色就如实说明，主动「兼容选图」才显示别的角色（原角色照实标出）。
import type { BookImageItem, ImageProp, LibSet } from '../../../library/book-images'
import { portraitDeclared, ROLE_LABEL, type ImageRole } from '../../../library/entry-images'
import type { AuthorHref } from '../records'
import { sourceKey } from '../records'
import { acceptCheck, activeUses, ROLE_USE, rolesOfUse, useDef, type UseId } from '../registry/uses'
import { formatByExtension, formatOf } from '../registry/formats'
import { nodeId, parseNode, type NodePath } from './path'
import { DEFAULT_LIMIT, type CatalogError, type CatalogFilter, type CatalogItem, type CatalogNode, type ChildrenResult, type QueryPage, type QueryResult } from './types'

/** 库服务的图片目录（backend.library.images + 条目类别名）；测试和界面用同一个形状。 */
export interface LibraryImages {
  sets: (codeSet: string) => Promise<LibSet[]>
  categories: (set: string, codeSet: string) => Promise<ImageProp[]>
  books: (set: string, prop: string) => Promise<Array<{ source: string; count: number }>>
  bookCounts: (set: string, prop: string) => Promise<Record<string, number>>
  bookNames: (set: string, codeSet: string) => Promise<Record<string, string>>
  ofBook: (set: string, codeSet: string, prop: string, source: string, signal?: AbortSignal) => Promise<BookImageItem[]>
  /** 条目类别 → 中文名（作者格式表）。 */
  entryTypes: (codeSet: string) => Promise<Array<{ prop: string; name: string }>>
}

export interface LibraryDeps {
  images: LibraryImages
  /** 默认读哪套资料（已装的 cn / en）；都没装 = null。 */
  defaultCodeSet: () => Promise<string | null>
  /** 已存进我的素材的资料库图的来源身份（「已存」标记）。 */
  savedKeys: () => Promise<Set<string>>
}

const ALL_ROLES: readonly string[] = ['token', 'portrait', 'art']
/** 一次调用最多读几本书、最多读多久（真实资料里一本怪物书 450 条要 4 到 5 秒）：读不满一页就返回 done:false 让调用方接着读。 */
const UNITS_PER_CALL = 6
const CALL_BUDGET_MS = 2500

async function ctxOf(deps: LibraryDeps, f: CatalogFilter): Promise<{ codeSet: string; sets: LibSet[] } | { note: string }> {
  const codeSet = f.codeSet ?? (await deps.defaultCodeSet())
  if (!codeSet) return { note: '还没有装资料。去【库】→ 下载装一本，作者带的图就会出现在这里。' }
  const sets = await deps.images.sets(codeSet)
  if (!sets.length) return { note: '这套资料还没装（官方资料和自制包都没有），所以没有可看的图。' }
  return { codeSet, sets }
}

function wantedRoles(f: CatalogFilter, p: NodePath): readonly string[] {
  const use = p.use ?? (f.use === 'all' ? null : f.use)
  if (!use || f.compat) return ALL_ROLES
  return rolesOfUse(use)
}

/** 这个用途在资料库里有没有「作者明确给的」图；没有就说原因。 */
function emptyReason(use: string, f: CatalogFilter): string | null {
  if (f.compat) return null
  const roles = rolesOfUse(use)
  if (!roles.length) return `资料库里没有专门给「${useDef(use)?.label ?? use}」的图。要选别的图，请打开「从其他图片选」。`
  if (roles.every((r) => r === 'portrait') && !portraitDeclared()) return '资料里没有标明哪些图是肖像，所以这里没有头像。要选别的图，请打开「从其他图片选」。'
  return null
}

const bookKey = (set: string, source: string): string => `${set}|${source}`

export async function libraryChildren(deps: LibraryDeps, f: CatalogFilter, id: string | null): Promise<ChildrenResult> {
  const p = parseNode(id)
  const use = p.use ?? (f.use === 'all' ? null : f.use)
  if (!use) {
    const nodes = activeUses().filter((u) => Object.values(ROLE_USE).includes(u.id)).map((u): CatalogNode => {
      const why = emptyReason(u.id, f)
      return { id: nodeId.use(u.id), kind: 'use', label: u.label, parent: null, expandable: !why, count: null, writable: false, ...(why ? { note: why } : {}) }
    })
    return { nodes, errors: [] }
  }
  const why = emptyReason(use, f)
  if (why) return { nodes: [], errors: [], note: why }
  const ctx = await ctxOf(deps, f)
  if ('note' in ctx) return { nodes: [], errors: [], note: ctx.note }
  const errors: CatalogError[] = []
  const roles = wantedRoles(f, p)
  const onlyToken = roles.length === 1 && roles[0] === 'token'
  const typeNames = new Map((await deps.images.entryTypes(ctx.codeSet).catch(() => [])).map((t) => [t.prop, t.name]))

  if (!p.prop) {
    // 类别层：几个数据源合并（官方 + 自制）
    const merged = new Map<string, { tokens: boolean }>()
    for (const s of ctx.sets) {
      try { for (const c of await deps.images.categories(s.id, ctx.codeSet)) merged.set(c.prop, { tokens: (merged.get(c.prop)?.tokens ?? false) || c.tokens }) } catch (e) { errors.push({ where: s.label, why: msgOf(e) }) }
    }
    const nodes = [...merged].filter(([, v]) => !onlyToken || v.tokens).map(([prop]): CatalogNode => ({ id: nodeId.prop(use, prop), kind: 'prop', label: typeNames.get(prop) ?? prop, parent: nodeId.use(use), expandable: true, count: null, writable: false }))
    nodes.sort((a, b) => a.label.localeCompare(b.label, 'zh'))
    return { nodes, errors }
  }
  if (!p.book) {
    const nodes: CatalogNode[] = []
    for (const s of ctx.sets) {
      try {
        const cats = await deps.images.categories(s.id, ctx.codeSet)
        const cat = cats.find((c) => c.prop === p.prop)
        if (!cat) continue
        const [books, names] = await Promise.all([deps.images.books(s.id, p.prop), deps.images.bookNames(s.id, ctx.codeSet).catch(() => ({} as Record<string, string>))])
        // 数得准的才给图数（不含棋子图规则的类别）；数出 0 张的书不列
        const exact = !cat.tokens && !onlyToken ? await deps.images.bookCounts(s.id, p.prop).catch(() => null) : null
        for (const b of books) {
          const images = exact?.[b.source]
          if (exact && !images) continue
          nodes.push({ id: nodeId.book(use, p.prop, s.id, b.source), kind: 'book', label: names[b.source.toLowerCase()] ?? b.source, parent: nodeId.prop(use, p.prop), expandable: false, count: exact ? images ?? 0 : null, writable: false })
        }
      } catch (e) { errors.push({ where: s.label, why: msgOf(e) }) }
    }
    return { nodes, errors }
  }
  return { nodes: [], errors }
}

interface Unit { set: string; prop: string; source: string }

async function unitsOf(deps: LibraryDeps, codeSet: string, sets: LibSet[], f: CatalogFilter, p: NodePath, errors: CatalogError[]): Promise<Unit[]> {
  const roles = wantedRoles(f, p)
  const onlyToken = roles.length === 1 && roles[0] === 'token'
  const out: Unit[] = []
  for (const s of sets) {
    if (p.book && p.book.set !== s.id) continue
    try {
      const cats = (await deps.images.categories(s.id, codeSet)).filter((c) => (!p.prop || c.prop === p.prop) && (!onlyToken || c.tokens))
      cats.sort((a, b) => a.prop.localeCompare(b.prop))
      for (const c of cats) {
        const books = p.book ? [{ source: p.book.source }] : await deps.images.books(s.id, c.prop)
        for (const b of books) out.push({ set: s.id, prop: c.prop, source: b.source })
      }
    } catch (e) { errors.push({ where: s.label, why: msgOf(e) }) }
  }
  return out
}

const fmtOfSrc = (src: string): string => { const ext = /\.([a-z0-9]+)(?:$|[?#])/i.exec(src)?.[1]; return (ext && formatByExtension(ext)?.format) || 'image' }

export async function libraryQuery(deps: LibraryDeps, f: CatalogFilter, id: string | null, page: QueryPage = {}): Promise<QueryResult> {
  const p = parseNode(id)
  const use = p.use ?? (f.use === 'all' ? null : f.use)
  const why = use ? emptyReason(use, f) : null
  if (why) return { items: [], cursor: null, done: true, total: 0, errors: [], note: why }
  const ctx = await ctxOf(deps, f)
  if ('note' in ctx) return { items: [], cursor: null, done: true, total: 0, errors: [], note: ctx.note }
  const errors: CatalogError[] = []
  const units = await unitsOf(deps, ctx.codeSet, ctx.sets, f, p, errors)
  const roles = new Set(wantedRoles(f, p))
  const q = (f.q ?? '').normalize('NFKC').trim().toLowerCase()
  const limit = page.limit ?? DEFAULT_LIMIT
  const saved = await deps.savedKeys().catch(() => new Set<string>())
  const checkUse = (use ?? 'illustration') as UseId
  let i = Number(page.cursor ?? 0) || 0
  const items: CatalogItem[] = []
  let read = 0
  const t0 = Date.now()
  while (i < units.length && items.length < limit && read < UNITS_PER_CALL && (read === 0 || Date.now() - t0 < CALL_BUDGET_MS)) {
    if (page.signal?.aborted) break
    const u = units[i++]!
    read++
    let rows: BookImageItem[]
    try { rows = await deps.images.ofBook(u.set, ctx.codeSet, u.prop, u.source, page.signal) } catch (e) { errors.push({ where: `${u.prop} · ${u.source}`, why: msgOf(e) }); continue }
    for (const it of rows) {
      if (it.list.token.state === 'failed' && roles.has('token')) errors.push({ where: `${it.name}（棋子图）`, why: it.list.token.reason })
      for (const im of it.list.images) {
        if (im.role === 'map' || !roles.has(im.role)) continue
        const label = ROLE_LABEL[im.role as ImageRole]
        if (q && !`${it.name} ${im.title} ${label}`.toLowerCase().includes(q)) continue
        const ck = acceptCheck(checkUse, fmtOfSrc(im.urls[0] ?? '') as never, (fid) => formatOf(fid).label)
        const src = { kind: 'library' as const, set: u.set, prop: u.prop, entry: it.entry, href: (im.href ?? '') as AuthorHref, role: im.role, candidates: [] as string[] }
        items.push({
          key: `lib:${u.set}:${it.entry}:${im.key}`, name: it.name, sub: im.title || label, srcs: im.urls, role: im.role,
          input: { kind: 'library', set: u.set, prop: u.prop, entry: it.entry, href: src.href, role: im.role, candidates: im.urls, name: it.name, ...(im.title ? { title: im.title } : {}), ...(im.credit ? { credit: im.credit } : {}) },
          badge: 'library', ...(use && !f.compat && !ck.ok ? { disabled: ck.why } : {}),
          ...(saved.has(sourceKey(src) ?? '') ? { saved: true } : {}),
        })
      }
    }
  }
  const done = i >= units.length
  return { items, cursor: done ? null : String(i), done, total: null, errors }
}

const msgOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))
export { bookKey }
