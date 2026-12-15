// 库里地图的身份与内嵌密钥地址（P8-2 首验退回问题一、二）：同一个身份函数贯穿目录、选图、落点和反查；带密钥的地址不分字段都认得出。
import { describe, expect, it } from 'vitest'
import { authorMapKey, libraryFlagHas } from '../../src/library/map-identity'
import { corpusRef, mapsFromChapters, parseCorpusRef } from '../../src/library/maps'
import { secretLinksIn, secretLinksInBytes, secretLinksInText, swapLinks } from '../../src/core/map/sources/records'
import { autoPlan } from '../../src/core/map/content/plan'
import type { ImportAnalysis } from '../../src/core/map/content/import'
import { atlasFolder, readMap } from '../../src/core/map/data'

const img = (o: Record<string, unknown>) => ({ type: 'image', imageType: 'map', ...o })
const href = (path: string) => ({ type: 'internal', path })

describe('地图身份（authorMapKey）', () => {
  it('有作者编号用编号；没有用图片路径；都没有 = 认不出（null），不拿顺序顶', () => {
    expect(authorMapKey({ id: '011', href: href('a.webp') })).toBe('011')
    expect(authorMapKey({ href: href('adventure/X/p.webp') })).toBe('href:adventure/X/p.webp')
    expect(authorMapKey({ href: { type: 'external', url: 'https://x/y.png' } })).toBe('href:https://x/y.png')
    expect(authorMapKey({})).toBeNull()
    expect(authorMapKey(null)).toBeNull()
  })
  it('目录：几张无编号图各有各的身份；同名不同图不合并；同一张图多章引用合成一条、章节各记', () => {
    const maps = mapsFromChapters('en-official', 'adventure', 'T', [
      { ix: 0, name: '一', images: [img({ title: 'Player Version', href: href('a-player.webp'), imageType: 'mapPlayer', mapParent: { id: 'A' } }), img({ title: 'Player Version', href: href('b-player.webp'), imageType: 'mapPlayer', mapParent: { id: 'B' } }), img({ id: 'A', title: 'Map', href: href('a.webp') })] },
      { ix: 2, name: '三', images: [img({ id: 'A', title: 'Map', href: href('a.webp') }), img({ title: '无引用' })] },
    ])
    expect(maps.map((m) => m.ref.map)).toEqual(['href:a-player.webp', 'href:b-player.webp', 'A'])
    expect(maps.filter((m) => m.id === null)).toHaveLength(2)
    expect(maps.find((m) => m.ref.map === 'A')!.chapters.map((c) => c.ix)).toEqual([0, 2])
    expect(maps.map((m) => m.parentKey)).toEqual(['A', 'B', null])
  })
  it('资料库引用：身份里的逗号、#、% 都转义，拆回来一字不差；旧写法（没转义的编号）照样能读', () => {
    const keys = ['011', 'href:adventure/X/a,b#c%20.webp']
    const ref = corpusRef('adventure', 'HBTD', keys)
    expect(parseCorpusRef(ref)).toEqual({ prop: 'adventure', corpus: 'HBTD', maps: keys })
    expect(parseCorpusRef('adventure:HBTD#011,012')!.maps).toEqual(['011', '012'])
  })
  it('场景标记反查：主图看 map，并进来的玩家版看 players；资料、本子对不上不算', () => {
    const flag = { set: 'S', prop: 'adventure', corpus: 'HBTD', map: '011', players: [{ map: 'href:p.webp', level: 'L1' }] }
    expect(libraryFlagHas(flag, { set: 'S', prop: 'adventure', corpus: 'hbtd', map: '011' })).toBe('map')
    expect(libraryFlagHas(flag, { set: 'S', prop: 'adventure', corpus: 'HBTD', map: 'href:p.webp' })).toBe('player')
    expect(libraryFlagHas(flag, { set: 'S', prop: 'adventure', corpus: 'HBTD', map: 'href:p.webp' }, { players: false })).toBeNull()
    expect(libraryFlagHas(flag, { set: 'S', prop: 'adventure', corpus: 'OTHER', map: '011' })).toBeNull()
    expect(libraryFlagHas({ ...flag, map: null }, { set: 'S', prop: 'adventure', corpus: 'HBTD', map: 'null' })).toBeNull()
  })
})

describe('只选玩家版：落点', () => {
  const lib = (map: string) => ({ flags: { 'trpg-assistant': { libraryMap: { set: 'S', prop: 'adventure', corpus: 'HBTD', map } } } })
  const analysis = (): ImportAnalysis => ({
    batch: 'B', files: [], problems: [], fresh: [],
    states: [{ id: 'F', name: 'HBTD.scenes.json', reader: 'fvtt', saved: { ok: true, missing: [] }, read: { ok: true }, items: [], problems: [] }],
    loaded: { F: { key: 'k', items: [{ key: 'scenes', name: 'scenes', kind: 'Scene', family: 'data', count: 1, detail: {} }], objects: new Map(), problems: [] } },
    docs: [{ id: 'F', reader: 'fvtt', entry: 'HBTD.scenes.json', deps: [], open: {}, uses: [], view: {}, name: 'HBTD.scenes.json', batch: 'B', files: [] }],
    vtt: { F: { scenes: [{ id: 'sp', name: 'Player Version', levels: [{ id: 'LP', name: '一层' }], playerOf: { set: 'S', prop: 'adventure', corpus: 'HBTD', map: '011' }, library: { set: 'S', prop: 'adventure', corpus: 'HBTD', map: 'href:p.webp' } }], journal: 0 } },
  })
  const target = { mode: 'new' as const, atlas: { name: '冒险' }, parent: null, name: '' }
  it('本空间恰好有一张记着主图身份的图 = 并进它，不新建', () => {
    const view = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [{ _id: 'M1', name: '011', folder: 'AT1', levels: [{ _id: 'LV', name: '一层' }], ...lib('011') }] }).view
    const plan = autoPlan(analysis(), target, view)
    expect(plan.maps).toEqual([])
    expect(plan.puts).toEqual([{ source: 'F', as: 'player', scene: 'sp', map: { id: 'M1' } }])
  })
  it('没有主图 / 有两张都像 = 单独建一张（不猜；预览里可改落点）', () => {
    const none = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [] }).view
    expect(autoPlan(analysis(), target, none).maps.map((m) => m.fvtt?.scene)).toEqual(['sp'])
    const two = readMap({ folders: [atlasFolder('AT1', '既有')], scenes: [{ _id: 'M1', name: 'a', folder: 'AT1', levels: [{ _id: 'L1', name: '一层' }], ...lib('011') }, { _id: 'M2', name: 'b', folder: 'AT1', levels: [{ _id: 'L2', name: '一层' }], ...lib('011') }] }).view
    expect(autoPlan(analysis(), target, two).maps.map((m) => m.fvtt?.scene)).toEqual(['sp'])
  })
})

describe('带密钥的地址（不分字段）', () => {
  const T = 'FAKE-7f3a'
  const scene = { background: { src: `https://h/a.png?access_token=${T}` }, levels: [{ background: { src: 'https://h/ok.png' } }], tiles: [{ texture: { src: `https://h/t.png?X-Amz-Signature=${T}&X-Amz-Credential=c` } }], pages: [{ text: { content: `<p><img src="https://h/i.png?sig=${T}"></p>` } }] }
  it('底图、图块、正文里夹着的都找出来；普通链接不算', () => {
    const got = secretLinksIn(scene)
    expect(got).toHaveLength(3)
    expect(got.every((u) => u.includes(T))).toBe(true)
    expect(secretLinksInText('see https://h/ok.png and https://h/x?v=1')).toEqual([])
  })
  it('换成本机原件：只换那几处，别的不动', () => {
    const swap = new Map(secretLinksIn(scene).map((u, i) => [u, `trpg-asset/h${i}.png`]))
    const out = swapLinks(scene, swap)
    expect(JSON.stringify(out)).not.toContain(T)
    expect(out.levels[0]!.background.src).toBe('https://h/ok.png')
    expect(out.pages[0]!.text.content).toMatch(/<img src="trpg-asset\/h2\.png">/)
  })
  it('原件字节：文本类（JSON / XML）看，图片等二进制不看', () => {
    expect(secretLinksInBytes(new TextEncoder().encode(JSON.stringify(scene)))).toHaveLength(3)
    expect(secretLinksInBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...new TextEncoder().encode(`https://h/a.png?token=${T}`)]))).toEqual([])
  })
})
