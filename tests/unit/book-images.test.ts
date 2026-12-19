// 资料库图片目录（返修 §0.3-1）：同一批模拟作者数据，证明「全部漏棋子 / 根与类别返回空 / 条目数当图数 / 正文独有图被漏」这几类问题已修。
//   模拟的作者数据只用来驱动真实的 bookImages / imageProps / bookImageCounts；真实资料包的核对见 work/p8-asset/evidence.md。
import { describe, expect, it } from 'vitest'
import { bookImageCounts, bookImages, booksOf, imageProps, type BookImagesDeps } from '../../src/library/book-images'
import type { TokenInfo } from '../../src/library/entry-images'

type Row = { hash: string; source: string; excluded: boolean; item: Record<string, unknown> }
const img = (path: string, title = '') => ({ type: 'image', href: { type: 'internal', path }, title })

// 数据源 cn-official：怪物（有棋子图规则、有 Fluff）、法术（只有正文里有图，没有 Fluff 表）、变体规则（没有任何图）
const DATA: Record<string, Record<string, Row[]>> = {
  "cn-official": {
    monster: [
      { hash: 'm1', source: 'MM', excluded: false, item: { name: '龙', source: 'MM' } },
      { hash: 'm2', source: 'MM', excluded: false, item: { name: '史莱姆', source: 'MM' } },
      { hash: 'm3', source: 'VGM', excluded: false, item: { name: '无图怪', source: 'VGM' } },
    ],
    monsterFluff: [
      { hash: 'f1', source: 'MM', excluded: false, item: { name: '龙', source: 'MM', images: [img('bestiary/MM/dragon.webp', '龙')] } },
    ],
    spell: [
      { hash: 'sp1', source: 'PHB', excluded: false, item: { name: '火球', source: 'PHB', entries: ['x', img('spells/fireball.webp')] } },
      { hash: 's2', source: 'PHB', excluded: false, item: { name: '魔法飞弹', source: 'PHB', entries: ['y'] } },
    ],
    variantrule: [{ hash: 'v1', source: 'DMG', excluded: false, item: { name: '规则', source: 'DMG', entries: ['z'] } }],
  },
}
const TOKENS: Record<string, TokenInfo> = { 龙: { state: 'ok', path: 'bestiary/tokens/MM/dragon.webp' }, 史莱姆: { state: 'ok', path: 'bestiary/tokens/MM/slime.webp' } }

function deps(over: Partial<BookImagesDeps> = {}): BookImagesDeps {
  return {
    service: {
      categories: async (set: string) => Object.fromEntries(Object.entries(DATA[set] ?? {}).map(([p, r]) => [p, r.length])),
      query: async (set: string, prop: string, o: { source?: string } = {}) => (DATA[set]?.[prop] ?? []).filter((r) => !o.source || r.source === o.source),
    } as never,
    tokenProps: async () => ['monster'],
    tokenInfo: async (_c, _p, item) => TOKENS[(item as { name: string }).name] ?? { state: 'none' },
    stamp: async () => String(Math.random()),
    ...over,
  }
}

describe('imageProps：有图的类别按作者数据里真的找得到图来判', () => {
  it('有棋子图规则的、只有正文有图的都在；没有任何图的类别不在', async () => {
    const props = await imageProps(deps(), 'cn-official', 'cn')
    expect(props.map((p) => p.prop).sort()).toEqual(['monster', 'spell'])
    expect(props.find((p) => p.prop === 'monster')?.tokens).toBe(true)
    expect(props.find((p) => p.prop === 'spell')?.tokens).toBe(false)
  })
})

describe('bookImageCounts：书旁的数是图数，不是条目数', () => {
  it('法术书 PHB 有 2 个条目但只有 1 张图', async () => {
    expect((await booksOf(deps(), 'cn-official', 'spell')).find((b) => b.source === 'PHB')?.count).toBe(2)
    expect((await bookImageCounts(deps(), 'cn-official', 'spell')).get('PHB')).toBe(1)
  })
  it('没有图的书数 0（调用方据此不把它当成「有图的书」）', async () => {
    expect((await bookImageCounts(deps(), 'cn-official', 'monster')).get('VGM')).toBe(0)
  })
})

describe('bookImages：同一个条目的棋子图和插图都读得出', () => {
  it('龙：棋子图 + 插图两张，角色分开；无图怪不出现；失败的棋子图带原因出现', async () => {
    const mm = await bookImages(deps(), 'cn-official', 'cn', 'monster', 'MM')
    const dragon = mm.find((i) => i.name === '龙')!
    expect(dragon.list.images.map((i) => i.role).sort()).toEqual(['art', 'token'])
    expect(mm.find((i) => i.name === '史莱姆')!.list.images.map((i) => i.role)).toEqual(['token'])
    expect(await bookImages(deps(), 'cn-official', 'cn', 'monster', 'VGM')).toEqual([])
    const failing = deps({ tokenInfo: async () => ({ state: 'failed', reason: '作者程序报错' }) })
    const vgm = await bookImages(failing, 'cn-official', 'cn', 'monster', 'VGM')
    expect(vgm[0]?.list.token).toEqual({ state: 'failed', reason: '作者程序报错' })
  })
  it('只有正文有图的法术也读得到（原来要有 Fluff 表才行）', async () => {
    const phb = await bookImages(deps(), 'cn-official', 'cn', 'spell', 'PHB')
    expect(phb.map((i) => i.name)).toEqual(['火球'])
    expect(phb[0]!.list.images[0]!.role).toBe('art')
  })
})
