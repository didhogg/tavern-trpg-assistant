// 物品附带的法术（官方活动生成、没有作者编号）按作者编号认出库里那一条。
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { itemText, linkedSpellAuthor } from '../../src/rules/kernel/frame/sheet-texts'

const g = globalThis as unknown as Record<string, unknown>
const spell = (more: Record<string, unknown> = {}) => ({ type: 'spell', name: 'Wall of Fire', flags: { dnd5e: { cachedFor: '.Item.a.Activity.b' } }, system: { source: { rules: '2014' } }, ...more })

describe('linkedSpellAuthor', () => {
  const keep: Record<string, unknown> = {}
  beforeEach(() => {
    for (const k of ['Parser', 'UrlUtil', 'game']) keep[k] = g[k]
    g.Parser = { SRC_PHB: 'PHB', SRC_XPHB: 'XPHB' }
    g.UrlUtil = { PG_SPELLS: 'spells.html', URL_TO_HASH_BUILDER: { 'spells.html': (it: { name: string; source: string }) => `${it.name}_${it.source}`.toLowerCase() } }
    g.game = { i18n: { translations: {}, _fallback: {}, has: () => false, localize: (x: string) => x } }
  })
  afterEach(() => { for (const k of Object.keys(keep)) g[k] = keep[k] })

  it('按规则年份和英文名算编号', () => {
    expect(linkedSpellAuthor(spell())).toEqual({ propDroppable: 'spell', source: 'PHB', hash: 'wall of fire_phb' })
    expect(linkedSpellAuthor(spell({ system: { source: { rules: '2024' } } }))?.source).toBe('XPHB')
  })
  it('自学的、已有作者编号的、没写规则年份的、不是法术的都不认', () => {
    expect([spell({ flags: {} }), spell({ flags: { plutonium: {}, dnd5e: { cachedFor: 'x' } } }), spell({ system: {} }), spell({ type: 'feat' })].map(linkedSpellAuthor)).toEqual([null, null, null, null])
  })
  it('显示时带上编号；用户改过的名字照用户的', () => {
    expect(itemText(spell(), []).author?.hash).toBe('wall of fire_phb')
    const mine = itemText(spell({ flags: { dnd5e: { cachedFor: 'x' }, 'tavern-trpg': { named: true } } }), [])
    expect(JSON.stringify(mine.name)).toContain('Wall of Fire')
    expect(mine.author?.hash).toBe('wall of fire_phb')
  })
})
