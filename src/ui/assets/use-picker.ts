// 素材选择器 A02 的数据（设计 §9.5.3 / §10.6 / §10.14）：区 → 一格一格的 Tile。界面（AssetPickerPage.vue）只管摆。
//   四个区：快捷（最近用过 / 本战役在用）、我的素材（每个用途一棵分类树）、资料库（只读：类别 → 书，点开才读那一本）、内置（只读：Phosphor）。
//   资料库、内置直接用，不用先存进我的素材；第一次真正用到才缓存（AssetCenter）。
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { formatByExtension, formatOf } from '../../core/assets/registry/formats'
import { loadPhosphor, PHOSPHOR_PACK, searchBuiltin, type PhosphorCatalog } from '../../core/assets/builtin/phosphor'
import { mergeCategories, categoryPath, type CategoryNode } from '../../core/assets/registry/categories'
import { acceptCheck, useDef, type UseId } from '../../core/assets/registry/uses'
import { sourceKey, type AssetCard, type AuthorHref } from '../../core/assets/records'
import { ROLE_LABEL, type ImageRole } from '../../library/entry-images'
import { officialSourceOf } from '../../library/sources'
import { useAppStore } from '../../stores/app'
import { useLibViewStore } from '../../stores/libview'
import type { IconOrigin } from '../../core/map/point-icon'
import type { Tile } from './tiles'

export type SectionKey = 'recent' | 'campaign' | 'mine' | 'library' | 'builtin'
export interface CampaignUse { src: string; copy?: string; name: string; origin: IconOrigin }
export const PAGE = 60

const fmtOfSrc = (src: string): string => { const ext = /\.([a-z0-9]+)(?:$|[?#])/i.exec(src)?.[1]; return (ext && formatByExtension(ext)?.format) || 'image' }
const fmtLabel = (id: string): string => formatOf(id).label

export function usePicker(use: UseId, opts: { inCampaign?: () => CampaignUse[]; subCategories?: () => Promise<Array<{ value: string; label: string }>> }) {
  const app = useAppStore()
  const lib = useLibViewStore()
  const center = app.svc().assetCenter
  const def = useDef(use)!
  const backend = app.svc().backend.library
  const codeSet = computed(() => lib.campaignLib?.codeSet ?? 'cn')
  const setId = computed(() => officialSourceOf(codeSet.value).id)

  const section = ref<SectionKey>('recent')
  const sub = reactive({ category: 'all' as string | null | 'all', libProp: '', libBook: '', builtinCat: '' })
  const query = ref('')
  const role = ref<ImageRole | 'all'>(use === 'token' ? 'token' : use === 'portrait' ? 'portrait' : 'art')
  const limit = ref(PAGE)
  const tiles = shallowRef<Tile[]>([])
  const loading = ref(false)
  const error = ref('')
  const note = ref('')

  // ── 左栏数据
  const cats = shallowRef<CategoryNode[]>([])
  const counts = ref<{ recent: number; campaign: number }>({ recent: 0, campaign: 0 })
  const libCats = shallowRef<Array<{ prop: string; name: string; count: number }>>([])
  const libBooks = shallowRef<Array<{ source: string; name: string; count: number; open: boolean }>>([])
  const phosphor = shallowRef<PhosphorCatalog | null>(null)
  const savedKeys = shallowRef<Set<string>>(new Set())
  const hasCampaign = computed(() => !!opts.inCampaign)
  const roles = ref<ImageRole[]>([])
  const libEmpty = ref(false)
  let seq = 0

  async function loadCategories(): Promise<void> {
    const subs = (await opts.subCategories?.().catch(() => [])) ?? []
    cats.value = mergeCategories(use, def.categories, subs, await center.store.categoriesOf(use))
  }
  const sectionLabel = computed(() => ({ recent: '最近用过', campaign: '本战役在用', mine: '我的素材', library: '资料库', builtin: '内置' }[section.value]))

  async function cardTile(c: AssetCard): Promise<Tile> {
    const u = c.uses.find((x) => x.use === use)
    const ck = acceptCheck(use, c.format as never, fmtLabel)
    const src = c.file?.src ?? (c.source.kind === 'online' ? c.source.url : c.source.kind === 'library' ? c.source.candidates[0] ?? '' : '')
    return {
      key: `card:${c.id}`, name: c.name, sub: categoryPath(cats.value, u?.category ?? null), srcs: [src].filter(Boolean), ...(c.copy ? { copy: c.copy.src } : {}),
      input: { kind: 'card', id: c.id }, card: c, ...(ck.ok ? {} : { disabled: ck.why }),
      ...(c.source.kind === 'online' ? { badge: 'link' as const } : c.source.kind === 'library' ? { badge: 'library' as const } : {}),
      ...(use === 'token' && u ? { corner: `${u.settings.width ?? 1}×${u.settings.height ?? 1}` } : {}),
    }
  }

  async function load(): Promise<void> {
    const mine = ++seq
    loading.value = true; error.value = ''; note.value = ''; limit.value = PAGE
    try {
      const q = query.value.normalize('NFKC').trim().toLowerCase()
      const hit = (t: Tile): boolean => !q || `${t.name} ${t.sub ?? ''}`.toLowerCase().includes(q)
      let out: Tile[] = []
      if (section.value === 'recent') {
        const rows = await center.recent.list(use)
        out = rows.map((e): Tile => ({ key: `recent:${e.key}`, name: e.name, srcs: [e.src], input: recentInput(e), ...(e.source?.kind === 'online' ? { badge: 'link' as const } : e.source?.kind === 'library' ? { badge: 'library' as const } : {}) })).filter(hit)
      } else if (section.value === 'campaign') {
        out = (opts.inCampaign?.() ?? []).map((u, i): Tile => ({ key: `camp:${i}:${u.src}`, name: u.name, srcs: [u.copy ?? u.src], input: { kind: 'stored', src: u.src, ...(u.copy ? { copy: u.copy } : {}), name: u.name, origin: u.origin } })).filter(hit)
      } else if (section.value === 'mine') {
        await loadCategories()
        const cards = await center.store.byUse(use)
        const want = sub.category
        const inCat = (c: AssetCard): boolean => {
          if (want === 'all') return true
          const cid = c.uses.find((x) => x.use === use)?.category ?? null
          if (want === null) return cid === null
          const node = cats.value.find((n) => n.id === want)
          return cid === want || (!!node && !node.parent && cats.value.some((n) => n.id === cid && n.parent === want))
        }
        out = (await Promise.all(cards.filter(inCat).sort((a, b) => (b.usedAt ?? b.updatedAt) - (a.usedAt ?? a.updatedAt)).map(cardTile))).filter(hit)
      } else if (section.value === 'builtin') {
        const cat = (phosphor.value ??= await loadPhosphor())
        out = searchBuiltin(cat, q, sub.builtinCat || undefined).map((i): Tile => {
          const svg = cat.svgOf(i.name)!
          return { key: `builtin:${i.name}`, name: i.name, sub: i.categories.map((c) => cat.categories.find((x) => x.id === c)?.label ?? c).join(' · '), srcs: [], svg, badge: 'builtin', input: { kind: 'builtin', pack: PHOSPHOR_PACK, id: i.name, name: i.name, svg } }
        })
      } else {
        out = await loadLibrary(q)
      }
      if (mine !== seq) return
      // 「已存」：资料库图按来源身份对一下已有的卡
      if (section.value === 'library') {
        const keys = savedKeys.value
        out = out.map((t) => (t.input.kind === 'library' && keys.has(sourceKey({ kind: 'library', set: t.input.set, prop: t.input.prop, entry: t.input.entry, href: t.input.href, role: t.input.role, candidates: [] }) ?? '') ? { ...t, saved: true } : t))
      }
      tiles.value = out
    } catch (e) {
      if (mine === seq) { error.value = e instanceof Error ? e.message : String(e); tiles.value = [] }
    } finally { if (mine === seq) loading.value = false }
  }

  function recentInput(e: { card?: string; source?: import('../../core/assets/records').AssetSource; name: string; src: string }): Tile['input'] {
    if (e.card) return { kind: 'card', id: e.card }
    const s = e.source
    if (s?.kind === 'library') return { kind: 'library', set: s.set, prop: s.prop, entry: s.entry, href: s.href, role: s.role, candidates: s.candidates, ...(s.title ? { title: s.title } : {}), ...(s.credit ? { credit: s.credit } : {}) }
    if (s?.kind === 'online') return { kind: 'url', url: s.url }
    return { kind: 'stored', src: e.src, name: e.name, origin: { kind: s?.kind === 'builtin' ? 'builtin' : 'local', label: e.name } }
  }

  async function loadLibrary(q: string): Promise<Tile[]> {
    if (!libCats.value.length) await loadLibraryTree()
    if (!sub.libProp || !sub.libBook) return []
    const items = await backend.images.ofBook(setId.value, codeSet.value, sub.libProp, sub.libBook)
    const open = libBooks.value.find((b) => b.source === sub.libBook)?.open ?? true
    const out: Tile[] = []
    const present = new Set<ImageRole>()
    for (const it of items) for (const im of it.list.images) if (im.role !== 'map') present.add(im.role)
    roles.value = [...present]
    // 角色按当前用途预选：棋子 → 棋子图，头像 → 肖像，其他 → 插图；这一本里没有那个角色就看全部（不显示空页）
    const want: ImageRole | 'all' = role.value === 'all' || present.has(role.value) ? role.value : 'all'
    for (const it of items) for (const im of it.list.images) {
      if (im.role === 'map' || (want !== 'all' && im.role !== want)) continue
      const hint = fmtOfSrc(im.urls[0] ?? '')
      const ck = acceptCheck(use, hint as never, fmtLabel)
      const t: Tile = {
        key: `lib:${it.entry}:${im.key}`, name: it.name, sub: im.title || ROLE_LABEL[im.role], srcs: im.urls,
        input: { kind: 'library', set: setId.value, prop: sub.libProp, entry: it.entry, href: (im.href ?? '') as AuthorHref, role: im.role, candidates: im.urls, name: it.name, ...(im.title ? { title: im.title } : {}), ...(im.credit ? { credit: im.credit } : {}) },
        badge: 'library', ...(!open ? { disabled: '这个战役没开这本书' } : !ck.ok ? { disabled: ck.why } : {}),
      }
      if (!q || `${t.name} ${t.sub}`.toLowerCase().includes(q)) out.push(t)
    }
    return out
  }

  async function loadLibraryTree(): Promise<void> {
    try {
      const [rows, types] = await Promise.all([backend.images.categories(setId.value, codeSet.value), backend.custom.entryTypes(codeSet.value).catch(() => [])])
      const names = new Map(types.map((t) => [t.prop, t.name]))
      libCats.value = rows.map((r) => ({ prop: r.prop, name: names.get(r.prop) ?? r.prop, count: r.count }))
      libEmpty.value = !rows.length
    } catch (e) { libCats.value = []; libEmpty.value = true; note.value = e instanceof Error ? e.message : String(e) }
  }
  async function loadBooks(prop: string): Promise<void> {
    sub.libProp = prop; sub.libBook = ''; libBooks.value = []
    const [books, names] = await Promise.all([backend.images.books(setId.value, prop), bookNames()])
    libBooks.value = books.map((b) => ({ source: b.source, count: b.count, name: names.get(b.source.toLowerCase())?.name ?? b.source, open: names.get(b.source.toLowerCase())?.open ?? true }))
  }
  let nameCache: Map<string, { name: string; open: boolean }> | null = null
  async function bookNames(): Promise<Map<string, { name: string; open: boolean }>> {
    if (nameCache) return nameCache
    const m = new Map<string, { name: string; open: boolean }>()
    const c = lib.campaignLib
    if (c) for (const r of await app.svc().backend.library.scoped.catalog(c).catch(() => [])) m.set(r.source.toLowerCase(), { name: r.name || r.abv || r.source, open: r.inScope })
    return (nameCache = m)
  }
  async function refreshSaved(): Promise<void> {
    const cards = await center.store.all()
    savedKeys.value = new Set(cards.flatMap((c) => (c.source.kind === 'library' ? [sourceKey(c.source) ?? ''] : [])))
  }

  watch([section, () => sub.category, () => sub.libProp, () => sub.libBook, () => sub.builtinCat, role], () => void load())
  let qTimer: ReturnType<typeof setTimeout> | undefined
  watch(query, () => { clearTimeout(qTimer); qTimer = setTimeout(() => void load(), 200) })

  async function start(): Promise<void> {
    await refreshSaved()
    const recent = await center.recent.list(use)
    counts.value = { recent: recent.length, campaign: opts.inCampaign?.().length ?? 0 }
    await loadCategories()
    section.value = recent.length ? 'recent' : 'mine'
    await load()
  }
  return { def, section, sectionLabel, sub, query, role, roles, limit, tiles, loading, error, note, cats, counts, libCats, libBooks, libEmpty, phosphor, hasCampaign, start, load, loadBooks, loadLibraryTree, loadCategories, refreshSaved, center, codeSet, setId }
}
