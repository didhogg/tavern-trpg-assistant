// P8-6A 开发指令 §3.4：人物编号唯一性覆盖 scene.tokens[] 和 positions[].folded[]；降级；关联迁移原子、可原样换回。
import { describe, expect, it } from 'vitest'
import { allTokens, applyLinkPatch, assertPersonFree, attached, detached, findPersonToken, importedHp, moveLinks, withImportedHp, newToken, numberedName, PersonTaken, tokenFlags, tokenRef } from '../../src/core/map/token-data'
import { refKey } from '../../src/core/map/refs'

const tok = (id: string, more: Parameters<typeof newToken>[0]['flags'] = {}, name = id) => newToken({ id, name, x: 0, y: 0, flags: more })
const map = {
  scenes: [{ _id: 's1', name: '一', tokens: [tok('a', { personId: 'p1' }), tok('g1', { entryRef: { set: 'x', prop: 'monster', hash: 'gob' } }, '地精 1')] }, { _id: 's2', name: '二', tokens: [] }],
  positions: [{ who: 'party', scene: 's2', folded: [tok('b', { personId: 'p2' })] }],
}

describe('绝对 1 人物卡对 1 棋子', () => {
  it('图上的和收拢里的都算', () => {
    expect(allTokens(map).map((s) => [s.scene, s.token._id, s.folded ?? null])).toEqual([['s1', 'a', null], ['s1', 'g1', null], ['s2', 'b', 'party']])
    expect(findPersonToken(map, 'p2')?.folded).toBe('party')
    expect(() => assertPersonFree(map, 'p2')).toThrow(PersonTaken)
    expect(() => assertPersonFree(map, 'p1', 'a')).not.toThrow()
    expect(() => assertPersonFree(map, 'p3')).not.toThrow()
  })
  it('解除同步记下当时状态；关联丢掉自己记的那份', () => {
    const solo = detached(tok('a', { personId: 'p1', secret: true }), { hp: { value: 3, max: 9 } })
    expect(tokenFlags(solo)).toEqual({ secret: true, appearance: {}, runtime: { hp: { value: 3, max: 9 } } })
    expect(tokenFlags(attached(solo, 'p9'))).toEqual({ secret: true, appearance: {}, personId: 'p9' })
    expect(attached(solo, 'p9').actorLink).toBe(false)
  })
  it('同种怪物取最小没用过的号（全战役）', () => {
    const ref = { set: 'x', prop: 'monster', hash: 'gob' }
    expect(numberedName(map, ref, '地精')).toBe('地精 2')
    expect(numberedName({ scenes: [] }, ref, '地精')).toBe('地精 1')
  })
})

describe('笔记和关联跟着换', () => {
  const from = tokenRef('s1', 'g1'), to = { kind: 'actor' as const, actor: 'p9' }
  const block = {
    scenes: [], noteLinks: [{ holder: from, note: 'n1' }, { holder: to, note: 'n2' }, { holder: from, note: 'n2' }],
    relLinks: [
      { holder: from, type: 'url', url: 'https://a.example' },
      { holder: { kind: 'scene', scene: 's1' }, type: 'entity', to: from, say: '藏在这', secret: true },
      { holder: from, type: 'entity', to },
      { broken: true },
    ],
  }
  const patch = moveLinks(block, from, to)
  const after = applyLinkPatch(block, patch)
  it('两头都迁，说明、秘密留着；本来就指着对方的那条去掉；读不懂的行原样', () => {
    const text = JSON.stringify(after)
    expect(text).not.toContain('"id":"g1"')
    expect((after.noteLinks as Array<{ holder: never; note: string }>).map((l) => [refKey(l.holder), l.note]).sort()).toEqual([[refKey(to), 'n1'], [refKey(to), 'n2']])
    expect(after.relLinks).toContainEqual({ holder: { kind: 'scene', scene: 's1' }, type: 'entity', to, say: '藏在这', secret: true })
    expect(after.relLinks).toContainEqual({ holder: to, type: 'url', url: 'https://a.example' })
    expect(after.relLinks).toContainEqual({ broken: true })
    expect((after.relLinks as unknown[]).length).toBe(3)
  })
  it('撤销原样换回；人物原来就挂着的那篇不被带走', () => {
    const back = applyLinkPatch(after, patch, 'back')
    const sort = (v: unknown): string[] => (v as unknown[]).map((x) => JSON.stringify(x)).sort()
    expect(sort(back.noteLinks)).toEqual(sort(block.noteLinks))
    expect(sort(back.relLinks)).toEqual(sort(block.relLinks))
  })
})

describe('导入棋子的起始生命值', () => {
  const actor = { system: { attributes: { hp: { value: 9, max: 12 } } } }
  it('棋子 delta 盖在包里角色上；两处都没有就空着；已记着的不动', () => {
    expect(importedHp({}, actor)).toEqual({ value: 9, max: 12 })
    expect(importedHp({ delta: { system: { attributes: { hp: { value: 3 } } } } }, actor)).toEqual({ value: 3, max: 12 })
    expect(importedHp({ delta: {} }, null)).toBeUndefined()
    const scene = { tokens: [{ _id: 'a' }, { _id: 'b', flags: { 'trpg-assistant': { runtime: { hp: { value: 1, max: 1 } } } } }] }
    const out = withImportedHp(scene, () => ({ value: 5, max: 5 }))
    expect(out.tokens.map((t) => tokenFlags(t).runtime?.hp?.value)).toEqual([5, 1])
    expect(withImportedHp(scene, () => undefined)).toBe(scene)
  })
})
