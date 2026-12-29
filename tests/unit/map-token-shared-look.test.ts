/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 人物和棋子的样子只存一份（P8-6B「第 1 批加做」）：读出来一律按人物身上那份，占格同一个数；没有人物卡的照旧各自一份。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { newToken } from '../../src/core/map/token-data'
import { settleLostPeople } from '../../src/core/map/token-gone'
import { tokenImageUsages } from '../../src/core/map/token-usage'
import { wearMap } from '../../src/core/map/token-wear'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa', B = 'scenebbbbbbbbbbb'
const PIC = 'trpg-asset/1111111111111111111111111111111111111111111111111111111111111111.png'
const scene = (id: string, tokens: unknown[]) => ({ _id: id, name: id, width: 2000, height: 2000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'trpg-asset/bg.png' } }], tokens })
const linked = (id: string, person: string, at: number) => newToken({ id, name: person, x: at, y: 100, flags: { personId: person } })
const goblin = (id: string, at: number) => newToken({ id, name: id, x: at, y: 500, src: 'https://img.test/g.webp', flags: { appearance: { shape: 'square' } } })
const block = () => ({ scenes: [scene(A, [linked('tokenaaaaaaaaaaa', 'p1', 100), goblin('gob1aaaaaaaaaaaa', 500), goblin('gob2aaaaaaaaaaaa', 700)]), scene(B, [linked('tokenbbbbbbbbbbb', 'p2', 300)])], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })

async function table() {
  const b = await bench({})
  b.load(block())
  const campaign = useCampaignStore()
  /** 名单整个换一份（和真实写入一样）：代替 Foundry 小窗把这一下写进人物。 */
  const put = (actors: unknown[]) => { const ws = campaign.workspace!; campaign.workspace = { ...ws, data: { ...ws.data, kernel: { actors } } } as never }
  const actors = new Map<string, any>([['p1', { id: 'p1', name: '阿岚', doc: { flags: {} } }], ['p2', { id: 'p2', name: '贝', doc: { flags: {} } }]])
  put([...actors.values()])
  const wear = (id: string, look: unknown) => { actors.set(id, { ...actors.get(id), doc: { flags: look ? { 'tavern-trpg': { token: look } } : {} } }); put([...actors.values()]) }
  const tokens = useMapTokensStore()
  b.map.open(A)
  const at = (scene: string, id: string): any => (b.map.wholeMap as any).scenes.find((s: any) => s._id === scene).tokens.find((t: any) => t._id === id)
  return { b, tokens, wear, at }
}

describe('样子只存一份', () => {
  it('人物身上一改，图上的（含别的图上的）立刻一样；占格跟着变、中心不动', async () => {
    const t = await table()
    t.wear('p1', { src: PIC, ring: '#4a7fb5', width: 2, height: 2 })
    t.wear('p2', { width: 3, height: 3 })
    const one = t.at(A, 'tokenaaaaaaaaaaa')
    expect([one.texture.src, one.width, one.x, one.y, one.flags['trpg-assistant'].appearance]).toEqual([PIC, 2, 50, 50, { ring: '#4a7fb5' }])
    expect(t.at(B, 'tokenbbbbbbbbbbb').width).toBe(3)
    expect(t.tokens.lookOf(one)).toMatchObject({ src: PIC, ring: '#4a7fb5' })
    expect((t.b.map.sceneObjects.items.find((i) => i.key === 'tokens:tokenaaaaaaaaaaa')!.shape as any).width).toBe(200)
    // 恢复默认：回到头像圆框、一格
    t.wear('p1', null)
    expect([t.at(A, 'tokenaaaaaaaaaaa').width, t.at(A, 'tokenaaaaaaaaaaa').x, t.at(A, 'tokenaaaaaaaaaaa').texture?.src]).toEqual([1, 100, undefined])
  })
  it('没有人物卡的两枚同种怪物各自独立', async () => {
    const t = await table()
    await t.tokens.applyLook(A, 'gob1aaaaaaaaaaaa', { face: { shape: 'round', ring: '#e8e4da' }, src: PIC })
    expect([t.at(A, 'gob1aaaaaaaaaaaa').texture.src, t.at(A, 'gob2aaaaaaaaaaaa').texture.src]).toEqual([PIC, 'https://img.test/g.webp'])
  })
  it('人物没了：当时的图和占格整份写回棋子', () => {
    const look = { src: PIC, width: 2, height: 2 }
    const worn = wearMap(block() as any, new Map([['p1', look]]))
    for (const map of [worn, block() as any]) { // 读过的和存档里还是旧样子的，写回结果一样
      const out = settleLostPeople(map, (id) => (id === 'p1' ? { state: {}, name: '阿岚', look } : null))
      const token = (out.map as any).scenes[0].tokens[0]
      expect([token.texture.src, token.width, token.x, token.flags['trpg-assistant'].personId]).toEqual([PIC, 2, 50, undefined])
    }
  })
  it('素材“用在哪”认得人物身上的图', () => {
    const use = tokenImageUsages(block(), [{ id: 'p1', name: '阿岚', doc: { flags: { 'tavern-trpg': { token: { src: PIC } } } } }], '1'.repeat(64))
    expect([use.tokens.map((x) => x.id), use.persons.map((x) => x.id)]).toEqual([['tokenaaaaaaaaaaa'], ['p1']])
  })
})
