// 素材目录（返修 §0.3-2 / §0.5）：同一套「列子项 / 查节点及后代」在我的素材（含并入的内置图标）、资料库两个范围上的行为。
//   资料库用模拟的作者数据驱动真实的目录逻辑；真实资料包的核对见 work/p8-asset/evidence.md。
import { describe, expect, it } from 'vitest'
import { AssetCatalog, libraryRoleFor, type LibraryImages } from '../../src/core/assets/catalog'
import { AssetManager } from '../../src/core/assets/manage'
import { AssetTargets } from '../../src/core/assets/target'
import { AssetCenter } from '../../src/core/assets/center'
import { defaultCategoryId, placeIcon, ICON_GROUPS, systemCategoryId } from '../../src/core/assets/registry/categories'
import { builtinPack } from '../../src/core/assets/catalog/builtin'
import { systemAssetSpecs } from '../../src/rules/system-modules'
import type { BookImageItem } from '../../src/library/book-images'
import { describeEntryImages } from '../../src/library/entry-images'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const SET = 'cn-official'
const BREW = 'cn-brew'
const img = (path: string, title = '') => ({ type: 'image', href: { type: 'internal', path }, title })

/** 一个条目：想要的图（token / art）。 */
function item(set: string, prop: string, source: string, name: string, opts: { token?: boolean; art?: string[]; type?: string }): BookImageItem {
  const list = describeEntryImages({
    set, prop, entry: `${prop}-${name}`, item: { name }, fluff: opts.art ? { images: opts.art.map((p) => img(p, `${name}图`)) } : null,
    token: opts.token ? { state: 'ok', path: `tokens/${source}/${name}.webp` } : { state: 'none' },
  })
  return { entry: `${prop}-${name}`, name, source, list, ...(opts.type ? { creatureType: opts.type } : {}) }
}

// 官方：monster（棋子图规则）MM 里 3 条（龙 = 棋子 + 插图，史莱姆只有棋子，影魔只有插图）、VGM 里 1 条；spell（只有插图）PHB 里 2 条
// 自制：monster HB 里 1 条（只有插图）
const BOOKS: Record<string, Record<string, Record<string, BookImageItem[]>>> = {
  [SET]: {
    monster: {
      MM: [item(SET, 'monster', 'MM', '龙', { token: true, art: ['d.webp'], type: 'dragon' }), item(SET, 'monster', 'MM', '史莱姆', { token: true }), item(SET, 'monster', 'MM', '影魔', { art: ['s.webp'] })],
      VGM: [item(SET, 'monster', 'VGM', '食人魔', { token: true })],
    },
    spell: { PHB: [item(SET, 'spell', 'PHB', '火球', { art: ['f.webp'] }), item(SET, 'spell', 'PHB', '冰锥', { art: ['i.webp'] })] },
  },
  [BREW]: { monster: { HB: [item(BREW, 'monster', 'HB', '自制怪', { art: ['h.webp'] })] } },
}

function fakeImages(over: { failBook?: string; sets?: Array<{ id: string; kind: 'official' | 'brew'; label: string }> } = {}): LibraryImages & { calls: string[] } {
  const calls: string[] = []
  return {
    calls,
    sets: async () => over.sets ?? [{ id: SET, kind: 'official', label: '官方资料' }, { id: BREW, kind: 'brew', label: '我的库' }],
    categories: async (set) => Object.keys(BOOKS[set] ?? {}).map((prop) => ({ prop, count: 1, tokens: prop === 'monster' && set === SET })),
    books: async (set, prop) => Object.entries(BOOKS[set]?.[prop] ?? {}).map(([source, rows]) => ({ source, count: rows.length })),
    bookCounts: async (set, prop) => Object.fromEntries(Object.entries(BOOKS[set]?.[prop] ?? {}).map(([s, rows]) => [s, rows.reduce((n, r) => n + r.list.images.filter((i) => i.role !== 'token').length, 0)])),
    bookNames: async () => ({ mm: '怪物图鉴', phb: '玩家手册', hb: '我的自制' }),
    ofBook: async (set, _cs, prop, source) => {
      calls.push(`${prop}/${source}`)
      if (over.failBook === `${prop}/${source}`) throw new Error('读不出来')
      return BOOKS[set]?.[prop]?.[source] ?? []
    },
    entryTypes: async () => [{ prop: 'monster', name: '怪物' }, { prop: 'spell', name: '法术' }],
  }
}

async function make(db: Parameters<Parameters<typeof withDb>[0]>[0], over: Parameters<typeof fakeImages>[0] = {}) {
  const center = new AssetCenter(db)
  const images = fakeImages(over)
  const catalog = new AssetCatalog({
    store: center.store, systems: systemAssetSpecs(),
    dynamic: { creatureTypes: async () => [{ value: 'dragon', label: '龙' }, { value: 'giant', label: '巨人' }] },
    library: { images, defaultCodeSet: async () => 'cn', savedKeys: async () => new Set() },
  })
  return { center, catalog, images, manager: new AssetManager(db) }
}
async function makeWithTargets(db: Parameters<Parameters<typeof withDb>[0]>[0]) {
  const m = await make(db)
  return { ...m, targets: new AssetTargets({ catalog: m.catalog, center: m.center, manager: m.manager }) }
}
const card = (id: string, uses: Array<{ use: string; category: string | null }>) => ({ id, name: id, source: { kind: 'local' as const }, format: 'image', uses: uses.map((u) => ({ ...u, settings: {} })) })

describe('我的素材：树 = 用途 → 分类（任意层）→ 子分类，点哪层查哪层及全部后代', () => {
  it('全部页：根列各用途 + 未定用途；多用途卡在根只出现一次，在各用途分支里各能找到', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      await center.store.create(card('甲', [{ use: 'token', category: null }, { use: 'portrait', category: null }]), { file: { bytes: png(1) } })
      await center.store.create(card('乙', []), { file: { bytes: png(2) } })
      const root = await catalog.children({ scope: 'mine', use: 'all' })
      expect(root.nodes.map((n) => n.label)).toContain('棋子')
      expect(root.nodes.map((n) => n.label)).not.toContain('插图') // 插图本阶段停用，不出空用途
      expect(root.nodes.at(-1)).toMatchObject({ id: 'unset', label: '未定用途', count: 1 })
      const mine = { scope: 'mine' as const, use: 'all' as const, source: 'mine' as const }
      expect((await catalog.query(mine)).items.map((i) => i.name).sort()).toEqual(['乙', '甲'])
      expect((await catalog.query(mine, 'u:token')).items.map((i) => i.name)).toEqual(['甲'])
      expect((await catalog.query(mine, 'u:portrait')).items.map((i) => i.name)).toEqual(['甲'])
      expect((await catalog.query(mine, 'unset')).items.map((i) => i.name)).toEqual(['乙'])
    })
  })
  it('旧插图卡（用途已停用）进「未定用途」照常看得见，记录不改', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      await center.store.create(card('旧插图', [{ use: 'illustration', category: null }]), { file: { bytes: png(1) } })
      const unset = await catalog.query({ scope: 'mine', use: 'all', source: 'mine' }, 'unset')
      expect(unset.items.map((i) => i.name)).toEqual(['旧插图'])
      expect((await center.store.get('旧插图'))!.uses[0]!.use).toBe('illustration')
    })
  })
  it('父分类含子分类的素材；未分类单独一个节点；用途页（use 指定）根就是这个用途的分类', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      const dragon = systemCategoryId('dnd5e', 'token', 'creature', 'dragon')
      const creature = systemCategoryId('dnd5e', 'token', 'creature')
      await center.store.create(card('龙卡', [{ use: 'token', category: dragon }]), { file: { bytes: png(1) } })
      await center.store.create(card('生物卡', [{ use: 'token', category: creature }]), { file: { bytes: png(2) } })
      await center.store.create(card('无类', [{ use: 'token', category: null }]), { file: { bytes: png(3) } })
      const f = { scope: 'mine' as const, use: 'token' as const, system: 'dnd5e' }
      const top = await catalog.children(f)
      expect(top.nodes.map((n) => [n.label, n.count])).toEqual([['生物', 2], ['载具', 0], ['物件', 0], ['未分类', 1]])
      const sub = await catalog.children(f, `u:token/c:${creature}`)
      expect(sub.nodes.map((n) => n.label)).toEqual(['龙', '巨人'])
      expect((await catalog.query(f, `u:token/c:${creature}`)).items.map((i) => i.name).sort()).toEqual(['生物卡', '龙卡'])
      expect((await catalog.query(f, `u:token/c:${dragon}`)).items.map((i) => i.name)).toEqual(['龙卡'])
      expect((await catalog.query(f, 'u:token/none')).items.map((i) => i.name)).toEqual(['无类'])
      expect((await catalog.query(f)).total).toBe(3) // 用途根 = 这个用途全部
    })
  })
  it('任意层嵌套：数量 = 这一层及以下全部去重数；点哪一层右边的「共 N 张」都和左边数字一致', async () => {
    await withDb(async (db) => {
      const { center, catalog, manager } = await make(db)
      const a = await manager.createCategory('token', null, 'A', await catalog.categoryNodes('token'))
      const b = await manager.createCategory('token', a.id, 'B', await catalog.categoryNodes('token'))
      const c = await manager.createCategory('token', b.id, 'C', await catalog.categoryNodes('token'))
      await center.store.create(card('在C', [{ use: 'token', category: c.id }]), { file: { bytes: png(1) } })
      await center.store.create(card('在B', [{ use: 'token', category: b.id }]), { file: { bytes: png(2) } })
      const f = { scope: 'mine' as const, use: 'token' as const }
      const top = await catalog.children(f)
      const na = top.nodes.find((n) => n.label === 'A')!
      expect(na).toMatchObject({ count: 2, expandable: true })
      expect((await catalog.query(f, na.id)).total).toBe(na.count)
      const nb = (await catalog.children(f, na.id)).nodes[0]!
      expect(nb).toMatchObject({ label: 'B', count: 2 })
      const nc = (await catalog.children(f, nb.id)).nodes[0]!
      expect(nc).toMatchObject({ label: 'C', count: 1, expandable: false })
      expect((await catalog.query(f, nb.id)).items.map((i) => i.name).sort()).toEqual(['在B', '在C'])
    })
  })
  it('旧默认分类（敌人 › 类型）的卡在新「生物 › 同一类型」下找得到；旧「队伍」在有卡时才出现且不丢', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      await center.store.create(card('旧龙', [{ use: 'token', category: 'default:token:enemy:dragon' }]), { file: { bytes: png(1) } })
      await center.store.create(card('旧队伍', [{ use: 'token', category: 'default:token:party' }]), { file: { bytes: png(2) } })
      const f = { scope: 'mine' as const, use: 'token' as const, system: 'dnd5e' }
      const dragon = systemCategoryId('dnd5e', 'token', 'creature', 'dragon')
      expect((await catalog.query(f, `u:token/c:${dragon}`)).items.map((i) => i.name)).toEqual(['旧龙'])
      const top = await catalog.children(f)
      expect(top.nodes.find((n) => n.label === '队伍')).toMatchObject({ legacy: true, count: 1 })
      expect((await catalog.query(f, 'u:token/c:default:token:party')).items.map((i) => i.name)).toEqual(['旧队伍'])
      expect((await center.store.get('旧龙'))!.uses[0]!.category).toBe('default:token:enemy:dragon') // 素材记录没被改写
    })
  })
  it('搜索覆盖整个节点范围，分批：游标续读不重不漏', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      for (let i = 0; i < 25; i++) await center.store.create({ ...card(`图${String(i).padStart(2, '0')}`, [{ use: 'token', category: null }]) }, { file: { bytes: png(i + 1) } })
      const f = { scope: 'mine' as const, use: 'token' as const, sort: 'name' as const }
      const seen: string[] = []
      let cursor: string | null = null
      for (let n = 0; n < 5; n++) { const r = await catalog.query(f, null, { limit: 10, cursor }); seen.push(...r.items.map((i) => i.name)); cursor = r.cursor; if (r.done) break }
      expect(seen).toHaveLength(25)
      expect(new Set(seen).size).toBe(25)
      expect((await catalog.query({ ...f, q: '图24' }, null)).items.map((i) => i.name)).toEqual(['图24'])
    })
  })
})

describe('内置图标并入「我的素材 › 地图图标」：18 个互斥分类，一个图标只落一组', () => {
  it('分类 = 18 个互斥内容分类，全部列出（没有「更多」）；每个内置图标恰好在一组里或未分类', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const top = await catalog.children({ scope: 'mine', use: 'icon' })
      const labels = top.nodes.map((n) => n.label)
      expect(labels.slice(0, 18)).toEqual(ICON_GROUPS.map((g) => g.name))
      expect(labels.at(-1)).toBe('未分类')
      expect(labels.some((l) => /更多/.test(l))).toBe(false)
      const sum = top.nodes.reduce((n, x) => n + (x.count ?? 0), 0)
      const all = await catalog.query({ scope: 'mine', use: 'icon' }, null, { limit: 1 })
      expect(sum).toBe(all.total) // 互斥：各组加起来 = 全部，没有重复也没有漏
      expect(all.total).toBeGreaterThan(1000)
    })
  })
  it('整词匹配：computer-tower 不会因为含 tower 落进建筑；名字在前的名词才算（tree-palm 属于 tree）', () => {
    expect(placeIcon({ name: 'tower', categories: [], tags: [] })).toBe('building')
    expect(placeIcon({ name: 'computer-tower', categories: ['technology & development'], tags: ['desktop', 'pc'] })).toBe('device')
    expect(placeIcon({ name: 'tree-palm', categories: ['nature'], tags: [] })).toBe('terrain')
    expect(placeIcon({ name: 'treehouse-fake', categories: [], tags: [] })).toBeNull() // 子串不算
    // 优先级：名称 / 官方标签 → 包自带分类整类映射 → 未分类。食品、酒水的官方标签先于「商业」整类映射
    expect(placeIcon({ name: 'acorn', categories: ['finances', 'nature'], tags: ['savings', 'food', 'groceries'] })).toBe('item')
    expect(placeIcon({ name: 'beer-bottle', categories: ['maps & travel'], tags: ['drinks'] })).toBe('item')
    expect(placeIcon({ name: 'chart-x', categories: ['finances'], tags: [] })).toBe('money')
    expect(placeIcon({ name: 'bed', categories: ['maps & travel'], tags: [] })).toBeNull() // 混合类不整类硬塞
    expect(placeIcon({ name: 'zzz', categories: [], tags: [] })).toBeNull()
    // 名字词序自由的包（Game-icons）：名字里任一个词算；名词在前的包（Phosphor）不这样判，shield-check 不会进武器
    expect(placeIcon({ name: 'crossed-swords', categories: [], tags: [], naming: 'any' })).toBe('weapon')
    expect(placeIcon({ name: 'shield-check', categories: ['system'], tags: [], naming: 'head' })).toBe('device')
  })
  it('内置虚拟卡：来源写明内置；排序默认「最近加的」我加的严格排在内置前；来源筛、搜索、名称排序', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      const pack = await builtinPack()
      const g = defaultCategoryId('icon', 'settlement')
      await center.store.create({ ...card('我的旗', [{ use: 'icon', category: g }]), name: 'zz我的旗' }, { file: { bytes: png(1) } })
      const f = { scope: 'mine' as const, use: 'icon' as const }
      const r = await catalog.query(f, `u:icon/c:${g}`, { limit: 200 })
      expect(r.items[0]!.name).toBe('zz我的旗')
      expect(r.items.slice(1).every((i) => i.badge === 'builtin')).toBe(true)
      expect(r.total).toBe(1 + pack.cards.filter((c) => c.uses[0]!.category === g).length)
      expect((await catalog.query({ ...f, source: 'mine' }, null)).items.map((i) => i.name)).toEqual(['zz我的旗'])
      expect((await catalog.query({ ...f, source: 'builtin' }, null, { limit: 5 })).items.every((i) => i.badge === 'builtin' && !!i.svg)).toBe(true)
      expect((await catalog.query({ ...f, q: 'castle' }, null, { limit: 50 })).items.some((i) => i.name === 'castle-turret')).toBe(true)
      // 内置图标只在地图图标里：头像、棋子里没有
      expect((await catalog.query({ scope: 'mine', use: 'token' }, null)).total).toBe(0)
      expect((await catalog.query({ ...f, sort: 'name' }, null, { limit: 3 })).items.length).toBe(3)
    })
  })
  it('用户对内置图标的改动差别（B2 接口）：改名 / 挪分类 / 已删除立即体现在查询和数量里', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db)
      const g1 = defaultCategoryId('icon', 'settlement')
      const g2 = defaultCategoryId('icon', 'building')
      const catalog = new AssetCatalog({ store: center.store, systems: systemAssetSpecs(), builtinOverlay: async () => new Map([['builtin:phosphor:castle-turret', { name: '我的城堡', category: g2 }], ['builtin:phosphor:house', { deleted: true }]]) })
      const inG1 = (await catalog.query({ scope: 'mine', use: 'icon' }, `u:icon/c:${g1}`, { limit: 500 })).items.map((i) => i.key)
      expect(inG1).not.toContain('builtin:phosphor:castle-turret')
      expect(inG1).not.toContain('builtin:phosphor:house')
      const inG2 = (await catalog.query({ scope: 'mine', use: 'icon' }, `u:icon/c:${g2}`, { limit: 500 })).items.map((i) => i.name)
      expect(inG2).toContain('我的城堡')
    })
  })
})

describe('左栏上段固定视图：最近用过 / 本战役在用 / 读不到的在线素材，覆盖直接使用和内置', () => {
  it('最近用过（30 天）：直接使用的资料库图（没建卡）、内置图标、素材卡都在，按时间从新到旧；超过 30 天的不在', async () => {
    await withDb(async (db) => {
      const t = 1_800_000_000_000
      const center = new AssetCenter(db, { now: () => t })
      const catalog = new AssetCatalog({ store: center.store, systems: systemAssetSpecs(), recent: (u) => center.recent.list(u), now: () => t })
      const c = await center.store.create(card('卡', [{ use: 'icon', category: null }]), { file: { bytes: png(1) } })
      await center.recent.record({ use: 'icon', name: '卡', src: 'x', card: c.id })
      await center.recent.record({ use: 'icon', name: 'castle', src: 'y', source: { kind: 'builtin', pack: 'phosphor', id: 'castle-turret' } })
      await center.recent.record({ use: 'icon', name: '资料图', src: 'https://a/b.png', source: { kind: 'library', set: SET, prop: 'monster', entry: 'e1', href: 'a.webp', role: 'art', candidates: ['https://a/b.png'] } })
      const r = await catalog.query({ scope: 'mine', use: 'icon', view: 'recent' })
      expect(r.items.map((i) => i.name)).toEqual(['资料图', 'castle-turret', '卡'])
      expect(r.items[0]).toMatchObject({ badge: 'library', origin: { kind: 'library', set: SET } })
      expect(r.items[1]).toMatchObject({ badge: 'builtin' })
      const later = new AssetCatalog({ store: center.store, systems: systemAssetSpecs(), recent: (u) => center.recent.list(u), now: () => t + 31 * 86_400_000 })
      expect((await later.query({ scope: 'mine', use: 'icon', view: 'recent' })).items).toEqual([])
      expect(await catalog.quickCounts({ scope: 'mine', use: 'icon' })).toMatchObject({ recent: 3, campaign: 0, unreachable: 0 })
    })
  })
  it('本战役在用：调用方给列表；兼容 46ae6a1f 时期直接使用（没存卡）的资料库图：照常显示，带来历，能转成存入草稿', async () => {
    await withDb(async (db) => {
      const { catalog, targets } = await makeWithTargets(db)
      const origin = { kind: 'library' as const, set: SET, prop: 'monster', entry: 'e1', href: 'tokens/MM/龙.webp', role: 'token', candidates: ['https://a/b.webp'], label: '龙 · 棋子图' }
      const r = await catalog.query({ scope: 'mine', use: 'token', view: 'campaign', campaign: [{ src: 'trpg-asset/aa.png', name: '龙', origin }] })
      expect(r.items).toHaveLength(1)
      expect(r.items[0]).toMatchObject({ badge: 'library', origin: { set: SET } })
      const draft = targets.draftFrom(r.items[0]!, { scope: 'mine', use: 'token' })
      expect(draft).toMatchObject({ name: '龙', source: { kind: 'library', set: SET, prop: 'monster', entry: 'e1' }, uses: [{ use: 'token' }] })
    })
  })
  it('读不到的在线素材：按卡的最近一次取图结果列出', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      const c = await center.store.create({ ...card('坏链', [{ use: 'icon', category: null }]), source: { kind: 'online', url: 'https://x/y.png' } })
      await center.store.update(c.id, (x) => ({ ...x, health: { at: 1, ok: false, why: '404' } }))
      const r = await catalog.query({ scope: 'mine', use: 'icon', view: 'unreachable' })
      expect(r.items.map((i) => i.name)).toEqual(['坏链'])
    })
  })
})

describe('资料库（专供「从资料库导入」）：条目类别 → 书，官方与自制合并；用作者角色筛，不再有用途层', () => {
  it('同一书里棋子图和插图都在；全部不过滤；棋子只看棋子图；插图只看插图', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const MM = 'p:monster/b:cn-official|MM'
      const all = await catalog.query({ scope: 'library', use: 'all', q: '龙' }, null, { limit: 100 })
      expect(all.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['龙:art', '龙:token'])
      const tokens = await catalog.query({ scope: 'library', use: 'token' }, MM)
      expect(tokens.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['史莱姆:token', '龙:token'])
      const art = await catalog.query({ scope: 'library', use: 'all', role: 'art' }, MM)
      expect(art.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['影魔:art', '龙:art'])
    })
  })
  it('根、类别节点（不点书）也返回内容：不再是空列表；官方 + 自制都读', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const root = await catalog.query({ scope: 'library', use: 'all' }, null, { limit: 100 })
      expect(root.done).toBe(true)
      expect(root.items.map((i) => i.name)).toContain('自制怪')
      const tok = await catalog.query({ scope: 'library', use: 'token' }, null, { limit: 100 })
      expect(tok.items.every((i) => i.role === 'token')).toBe(true)
      expect(tok.items.map((i) => i.name).sort()).toEqual(['史莱姆', '食人魔', '龙'])
      const prop = await catalog.query({ scope: 'library', use: 'all', role: 'art' }, 'p:monster', { limit: 100 })
      expect(prop.items.map((i) => i.name).sort()).toEqual(['影魔', '自制怪', '龙'])
    })
  })
  it('列子项只有两层：条目类别 → 书；书名取自资料；数得准才给数（有棋子图规则的类别 = null）', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const props = await catalog.children({ scope: 'library', use: 'all' })
      expect(props.nodes.map((n) => n.label)).toEqual(['法术', '怪物'])
      expect(props.nodes[0]).toMatchObject({ parent: null, kind: 'prop' })
      expect((await catalog.children({ scope: 'library', use: 'token' })).nodes.map((n) => n.label)).toEqual(['怪物'])
      const spellBooks = await catalog.children({ scope: 'library', use: 'all', role: 'art' }, 'p:spell')
      expect(spellBooks.nodes.map((n) => [n.label, n.count])).toEqual([['玩家手册', 2]])
      expect(spellBooks.nodes[0]!.parent).toBe('p:spell')
      const monsterBooks = await catalog.children({ scope: 'library', use: 'all', role: 'art' }, 'p:monster')
      expect(monsterBooks.nodes.every((n) => n.count === null || typeof n.count === 'number')).toBe(true)
    })
  })
  it('从「头像」进：资料没标明肖像 → 默认直接看全部图，并带一行轻提示；明确要「肖像」才如实说没有', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const role = libraryRoleFor('portrait')
      expect(role.role).toBe('all')
      expect(role.note).toMatch(/未单独标明肖像/)
      const kids = await catalog.children({ scope: 'library', use: 'portrait' })
      expect(kids.portraitDeclared).toBe(false)
      expect(kids.nodes.length).toBeGreaterThan(0) // 不给空白页
      const r = await catalog.query({ scope: 'library', use: 'portrait' }, 'p:monster/b:cn-official|MM')
      expect(r.items.length).toBeGreaterThan(0)
      const strict = await catalog.query({ scope: 'library', use: 'portrait', role: 'portrait' }, null)
      expect(strict.items).toEqual([])
      expect(strict.note).toMatch(/没有标明/)
      expect(libraryRoleFor('token').role).toBe('token')
      expect(libraryRoleFor('icon').role).toBe('all')
    })
  })
  it('分批：按书往下读，读够一页停；第一页空但后面还有 = done:false；搜索能搜到后面的书；游标不重不漏', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const f = { scope: 'library' as const, use: 'all' as const }
      const seen: string[] = []
      let cursor: string | null = null
      let pages = 0
      for (;;) { const r = await catalog.query(f, null, { limit: 2, cursor }); seen.push(...r.items.map((i) => i.key)); cursor = r.cursor; pages++; if (r.done) break; if (pages > 20) throw new Error('没读完') }
      expect(new Set(seen).size).toBe(seen.length)
      const items: string[] = []
      let c2: string | null = null
      for (let n = 0; n < 10; n++) { const r = await catalog.query({ ...f, q: '自制怪' }, null, { limit: 5, cursor: c2 }); items.push(...r.items.map((i) => i.name)); c2 = r.cursor; if (r.done) break }
      expect(items).toEqual(['自制怪'])
    })
  })
  it('一本书读失败只记在 errors 里（带书的节点编号，界面行尾 [!] 点开重试），其余照常；没装资料和「零条」分开', async () => {
    await withDb(async (db) => {
      const bad = await make(db, { failBook: 'monster/MM' })
      const r = await bad.catalog.query({ scope: 'library', use: 'all' }, null, { limit: 100 })
      expect(r.errors.map((e) => [e.where, e.node])).toEqual([['monster · MM', 'p:monster/b:cn-official|MM']])
      expect(r.items.map((i) => i.name)).toContain('火球')
      const none = await make(db, { sets: [] })
      const empty = await none.catalog.query({ scope: 'library', use: 'all' }, null)
      expect(empty.items).toEqual([])
      expect(empty.note).toMatch(/没装/)
    })
  })
  it('取消：已中止的请求不再往下读', async () => {
    await withDb(async (db) => {
      const { catalog, images } = await make(db)
      const ac = new AbortController(); ac.abort()
      const r = await catalog.query({ scope: 'library', use: 'all' }, null, { signal: ac.signal })
      expect(r.items).toEqual([])
      expect(images.calls).toEqual([])
    })
  })
  it('导入默认用途：从具体用途进 = 那个用途；从「全部」进按作者角色（棋子图→棋子，肖像→头像，插图→未定用途）；怪物按生物类型给分类建议', async () => {
    await withDb(async (db) => {
      const { catalog, targets } = await makeWithTargets(db)
      const r = await catalog.query({ scope: 'library', use: 'all' }, 'p:monster/b:cn-official|MM', { limit: 100 })
      const tok = r.items.find((i) => i.role === 'token')!
      const art = r.items.find((i) => i.role === 'art')!
      expect(targets.draftFrom(tok, { scope: 'library', use: 'all' })!.uses).toEqual([{ use: 'token' }])
      expect(targets.draftFrom(art, { scope: 'library', use: 'all' })!.uses).toEqual([]) // 未定用途
      expect(targets.draftFrom(art, { scope: 'library', use: 'portrait' })!.uses).toEqual([{ use: 'portrait' }])
      expect(tok.hints).toMatchObject({ prop: 'monster', creatureType: 'dragon' })
      const pv = await targets.preview([targets.draftFrom(tok, { scope: 'library', use: 'all', system: 'dnd5e' })!], { scope: 'library', use: 'all', system: 'dnd5e' })
      expect(pv[0]!.targets[0]).toMatchObject({ use: 'token', category: systemCategoryId('dnd5e', 'token', 'creature', 'dragon'), basis: 'suggested' })
    })
  })
})
