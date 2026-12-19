// 素材目录（返修 §0.3-2 / §0.5）：同一套「列子项 / 查节点及后代」在我的素材、资料库、内置三个范围上的行为。
//   资料库用模拟的作者数据驱动真实的目录逻辑；真实资料包的核对见 work/p8-asset/evidence.md。
import { describe, expect, it } from 'vitest'
import { AssetCatalog, type LibraryImages } from '../../src/core/assets/catalog'
import { AssetCenter } from '../../src/core/assets/center'
import { systemCategoryId } from '../../src/core/assets/registry/categories'
import { systemAssetSpecs } from '../../src/rules/system-modules'
import type { BookImageItem } from '../../src/library/book-images'
import { describeEntryImages } from '../../src/library/entry-images'
import { withDb } from '../helpers/fixtures'

const png = (n: number): Uint8Array => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n, n, n])
const SET = 'cn-official'
const BREW = 'cn-brew'
const img = (path: string, title = '') => ({ type: 'image', href: { type: 'internal', path }, title })

/** 一个条目：想要的图（token / art）。 */
function item(set: string, prop: string, source: string, name: string, opts: { token?: boolean; art?: string[] }): BookImageItem {
  const list = describeEntryImages({
    set, prop, entry: `${prop}-${name}`, item: { name }, fluff: opts.art ? { images: opts.art.map((p) => img(p, `${name}图`)) } : null,
    token: opts.token ? { state: 'ok', path: `tokens/${source}/${name}.webp` } : { state: 'none' },
  })
  return { entry: `${prop}-${name}`, name, source, list }
}

// 官方：monster（棋子图规则）MM 里 3 条（龙 = 棋子 + 插图，史莱姆只有棋子，影魔只有插图）、VGM 里 1 条；spell（只有插图）PHB 里 2 条
// 自制：monster HB 里 1 条（只有插图）
const BOOKS: Record<string, Record<string, Record<string, BookImageItem[]>>> = {
  [SET]: {
    monster: {
      MM: [item(SET, 'monster', 'MM', '龙', { token: true, art: ['d.webp'] }), item(SET, 'monster', 'MM', '史莱姆', { token: true }), item(SET, 'monster', 'MM', '影魔', { art: ['s.webp'] })],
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
  return { center, catalog, images }
}
const card = (id: string, uses: Array<{ use: string; category: string | null }>) => ({ id, name: id, source: { kind: 'local' as const }, format: 'image', uses: uses.map((u) => ({ ...u, settings: {} })) })

describe('我的素材：树 = 用途 → 分类 → 子分类，点哪层查哪层及全部后代', () => {
  it('全部页：根列各用途 + 未定用途；多用途卡在根只出现一次，在各用途分支里各能找到', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      await center.store.create(card('甲', [{ use: 'token', category: null }, { use: 'portrait', category: null }]), { file: { bytes: png(1) } })
      await center.store.create(card('乙', []), { file: { bytes: png(2) } })
      const root = await catalog.children({ scope: 'mine', use: 'all' })
      expect(root.nodes.map((n) => n.label)).toContain('棋子')
      expect(root.nodes.at(-1)).toMatchObject({ id: 'unset', label: '未定用途', count: 1 })
      expect((await catalog.query({ scope: 'mine', use: 'all' })).items.map((i) => i.name).sort()).toEqual(['乙', '甲'])
      expect((await catalog.query({ scope: 'mine', use: 'all' }, 'u:token')).items.map((i) => i.name)).toEqual(['甲'])
      expect((await catalog.query({ scope: 'mine', use: 'all' }, 'u:portrait')).items.map((i) => i.name)).toEqual(['甲'])
      expect((await catalog.query({ scope: 'mine', use: 'all' }, 'unset')).items.map((i) => i.name)).toEqual(['乙'])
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
      // 素材记录没被改写
      expect((await center.store.get('旧龙'))!.uses[0]!.category).toBe('default:token:enemy:dragon')
    })
  })
  it('搜索覆盖整个节点范围，分批：游标续读不重不漏', async () => {
    await withDb(async (db) => {
      const { center, catalog } = await make(db)
      for (let i = 0; i < 25; i++) await center.store.create({ ...card(`图${String(i).padStart(2, '0')}`, [{ use: 'illustration', category: null }]) }, { file: { bytes: png(i + 1) } })
      const f = { scope: 'mine' as const, use: 'illustration' as const, sort: 'name' as const }
      const seen: string[] = []
      let cursor: string | null = null
      for (let n = 0; n < 5; n++) { const r = await catalog.query(f, null, { limit: 10, cursor }); seen.push(...r.items.map((i) => i.name)); cursor = r.cursor; if (r.done) break }
      expect(seen).toHaveLength(25)
      expect(new Set(seen).size).toBe(25)
      expect((await catalog.query({ ...f, q: '图24' }, null)).items.map((i) => i.name)).toEqual(['图24'])
    })
  })
})

describe('资料库：按作者角色对应用途，点任意一层都读得到', () => {
  it('同一书里棋子图和插图都在；全部不过滤；棋子只看棋子图；插图只看插图', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      // 全部（根）不按角色过滤：同一个条目的棋子图和插图都在
      const all = await catalog.query({ scope: 'library', use: 'all', q: '龙' }, null, { limit: 100 })
      expect(all.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['龙:art', '龙:token'])
      const tokens = await catalog.query({ scope: 'library', use: 'token' }, 'u:token/p:monster/b:cn-official|MM')
      expect(tokens.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['史莱姆:token', '龙:token'])
      const art = await catalog.query({ scope: 'library', use: 'illustration' }, 'u:illustration/p:monster/b:cn-official|MM')
      expect(art.items.map((i) => `${i.name}:${i.role}`).sort()).toEqual(['影魔:art', '龙:art'])
    })
  })
  it('根、用途、类别节点（不点书）也返回内容：不再是空列表；官方 + 自制都读', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const root = await catalog.query({ scope: 'library', use: 'all' }, null, { limit: 100 })
      expect(root.done).toBe(true)
      expect(root.items.length).toBeGreaterThan(5)
      expect(root.items.map((i) => i.name)).toContain('自制怪')
      const use = await catalog.query({ scope: 'library', use: 'token' }, 'u:token', { limit: 100 })
      expect(use.items.every((i) => i.role === 'token')).toBe(true)
      expect(use.items.map((i) => i.name).sort()).toEqual(['史莱姆', '食人魔', '龙'])
      const prop = await catalog.query({ scope: 'library', use: 'illustration' }, 'u:illustration/p:monster', { limit: 100 })
      expect(prop.items.map((i) => i.name).sort()).toEqual(['影魔', '自制怪', '龙'])
    })
  })
  it('列子项：用途 → 条目类别 → 书；书名取自资料；数得准才给数（有棋子图规则的类别 = null）', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const root = await catalog.children({ scope: 'library', use: 'all' })
      expect(root.nodes.map((n) => n.label)).toEqual(['头像', '棋子', '插图'])
      expect(root.nodes[0]!.note).toMatch(/没有标明/)
      const props = await catalog.children({ scope: 'library', use: 'illustration' })
      expect(props.nodes.map((n) => n.label)).toEqual(['法术', '怪物'])
      const tokenProps = await catalog.children({ scope: 'library', use: 'token' })
      expect(tokenProps.nodes.map((n) => n.label)).toEqual(['怪物'])
      const spellBooks = await catalog.children({ scope: 'library', use: 'illustration' }, 'u:illustration/p:spell')
      expect(spellBooks.nodes.map((n) => [n.label, n.count])).toEqual([['玩家手册', 2]])
      const monsterBooks = await catalog.children({ scope: 'library', use: 'illustration' }, 'u:illustration/p:monster')
      expect(monsterBooks.nodes.every((n) => n.count === null || typeof n.count === 'number')).toBe(true)
    })
  })
  it('头像：资料没有标明肖像 → 如实说明、不是 0；主动「从其他图片选」才读到别的角色，原角色照实带着', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const r = await catalog.query({ scope: 'library', use: 'portrait' }, null)
      expect(r.items).toEqual([])
      expect(r.note).toMatch(/没有标明/)
      const compat = await catalog.query({ scope: 'library', use: 'portrait', compat: true }, 'u:portrait/p:monster/b:cn-official|MM')
      expect(compat.items.map((i) => i.role).sort()).toEqual(['art', 'art', 'token', 'token'])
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
      const one = await catalog.query({ ...f, q: '自制怪' }, null, { limit: 5 })
      // 自制怪在最后一本书里：一次读不到也不能说没有
      const items = [...one.items]
      let c2 = one.cursor
      while (!one.done && c2) { const r = await catalog.query({ ...f, q: '自制怪' }, null, { limit: 5, cursor: c2 }); items.push(...r.items); c2 = r.cursor; if (r.done) break }
      expect(items.map((i) => i.name)).toEqual(['自制怪'])
    })
  })
  it('一本书读失败只记在 errors 里，其余照常；没装资料 / 缺包和「零条」分开', async () => {
    await withDb(async (db) => {
      const bad = await make(db, { failBook: 'monster/MM' })
      const r = await bad.catalog.query({ scope: 'library', use: 'all' }, null, { limit: 100 })
      expect(r.errors.map((e) => e.where)).toEqual(['monster · MM'])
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
})

describe('内置：按地图用途分组 + Phosphor 原分类，同一层全部列出', () => {
  it('地图图标：声明的分组按关键词认图标；原分类也在同一层；没被分组认到的图标在原分类里找得到', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const kids = await catalog.children({ scope: 'builtin', use: 'icon' })
      const labels = kids.nodes.map((n) => n.label)
      expect(labels.slice(0, 7)).toEqual(['城镇与聚落', '建筑与设施', '自然与地形', '道路与通行', '探索与冒险', '危险与事件', '人物与生物'])
      expect(labels.length).toBeGreaterThan(7 + 10) // 后面是 Phosphor 原有分类，没有「更多图标」收纳
      expect(labels).not.toContain('更多图标')
      expect(kids.nodes.slice(0, 7).every((n) => (n.count ?? 0) > 0)).toBe(true)
      const root = await catalog.query({ scope: 'builtin', use: 'icon' }, 'u:icon', { limit: 5 })
      expect(root.total).toBeGreaterThan(1000)
      const town = await catalog.query({ scope: 'builtin', use: 'icon' }, kids.nodes[0]!.id, { limit: 500 })
      expect(town.items.length).toBe(kids.nodes[0]!.count)
    })
  })
  it('通用符号默认不混进头像 / 插图 / 棋子；兼容选图才显式给', async () => {
    await withDb(async (db) => {
      const { catalog } = await make(db)
      const no = await catalog.children({ scope: 'builtin', use: 'portrait' })
      expect(no.nodes).toEqual([])
      expect(no.note).toMatch(/地图图标/)
      expect((await catalog.query({ scope: 'builtin', use: 'portrait' }, null)).items).toEqual([])
      expect((await catalog.children({ scope: 'builtin', use: 'portrait', compat: true })).nodes.length).toBeGreaterThan(7)
    })
  })
})
