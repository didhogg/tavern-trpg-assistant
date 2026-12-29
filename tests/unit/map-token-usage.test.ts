// 素材「用在哪」列得出棋子和人物默认 Token（P8-6A 返工 问题 8）。
import { describe, expect, it } from 'vitest'
import { tokenImageUsages } from '../../src/core/map/token-usage'

const hash = 'a'.repeat(64), src = `trpg-asset/${hash}.png`
const map = {
  scenes: [{ _id: 's1', name: '酒馆', tokens: [{ _id: 't1', name: '地精', texture: { src } }, { _id: 't2', name: '别的', texture: { src: 'https://img.test/x.png' } }, { _id: 't3', name: '旧名', flags: { 'trpg-assistant': { personId: 'p1', appearance: {} } } }] }],
  positions: [{ scene: 's1', who: 'party', folded: [{ _id: 't4', name: '收着的', texture: { src } }] }],
}
const actors = [{ id: 'p1', name: '阿岚', doc: { img: src } }, { id: 'p2', name: '布鲁', doc: { flags: { 'tavern-trpg': { token: { src } } } } }, { id: 'p3', name: '删掉的', adjustments: { trashed: true }, doc: { flags: { 'tavern-trpg': { token: { src } } } } }]

describe('棋子图用在哪', () => {
  it('棋子（含收着的、跟着头像的）给地图名和棋子名，人物默认 Token 给人名', () => {
    const out = tokenImageUsages(map, actors, hash)
    expect(out.tokens.map((t) => [t.sceneName, t.name, t.folded])).toEqual([['酒馆', '地精', false], ['酒馆', '阿岚', false], ['酒馆', '收着的', true]])
    expect(out.persons).toEqual([{ id: 'p2', name: '布鲁' }])
  })
  it('没人用就是空的', () => { expect(tokenImageUsages(map, actors, 'b'.repeat(64))).toEqual({ tokens: [], persons: [] }) })
})
