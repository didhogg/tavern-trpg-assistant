// P8-6A 开发指令 §3.4：人物编号唯一性覆盖 scene.tokens[] 和 positions[].folded[]；降级；关联迁移原子、可原样换回。
import { describe, expect, it } from 'vitest'
import { allTokens, applyLinkPatch, assertPersonFree, attached, detached, findPersonToken, importedHp, moveLinks, withImportedHp, newToken, numberedName, PersonTaken, resolveNoteHolder, tokenFlags, tokenRef } from '../../src/core/map/token-data'
import { readNoteLinks, scopeOf } from '../../src/core/map/note-links'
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
  it('同篇不同页保序合并、整篇优先、未变目标不动，撤销还原双方原范围', () => {
    const g2 = tokenRef('s1', 'g2')
    const raw = {
      scenes: [],
      noteLinks: [
        { holder: to, note: 'N1', page: 'p1' }, { holder: from, note: 'N1', page: 'p2' }, { holder: from, note: 'N1', page: 'p3' },
        { holder: to, note: 'N2', page: 'p1' }, { holder: from, note: 'N2' },
        { holder: to, note: 'N3' }, { holder: from, note: 'N3', page: 'p2' },
        { holder: to, note: 'N4', page: 'p1' }, { holder: from, note: 'N4', page: 'p1' },
        { holder: g2, note: 'N1', page: 'p9' },
      ],
      relLinks: [],
    }
    const p = moveLinks(raw, from, to)
    // N3、N4 目标范围未变，原目标行不应进 remove/add
    expect(p.noteLinks.remove.some((l) => refKey(l.holder) === refKey(to) && (l.note === 'N3' || l.note === 'N4'))).toBe(false)
    expect(p.noteLinks.add.some((l) => l.note === 'N3' || l.note === 'N4')).toBe(false)
    const fwd = applyLinkPatch(raw, p, 'forward'), links = readNoteLinks(fwd.noteLinks)
    expect(scopeOf(links, from, 'N1')).toBeNull()
    expect(scopeOf(links, to, 'N1')).toEqual(['p1', 'p2', 'p3'])
    expect(scopeOf(links, to, 'N2')).toBe('whole')
    expect(scopeOf(links, to, 'N3')).toBe('whole')
    expect(scopeOf(links, to, 'N4')).toEqual(['p1'])
    // 同模板另一枚棋子 g2 不串
    expect(scopeOf(links, g2, 'N1')).toEqual(['p9'])
    // 撤销严格还原
    const back = applyLinkPatch(fwd, p, 'back'), bLinks = readNoteLinks(back.noteLinks)
    expect(scopeOf(bLinks, to, 'N1')).toEqual(['p1'])
    expect(scopeOf(bLinks, from, 'N1')).toEqual(['p2', 'p3'])
    expect(scopeOf(bLinks, to, 'N2')).toEqual(['p1'])
    expect(scopeOf(bLinks, from, 'N2')).toBe('whole')
    expect(scopeOf(bLinks, to, 'N3')).toBe('whole')
    expect(scopeOf(bLinks, from, 'N3')).toEqual(['p2'])
    expect(scopeOf(bLinks, to, 'N4')).toEqual(['p1'])
    expect(scopeOf(bLinks, from, 'N4')).toEqual(['p1'])
    expect(scopeOf(bLinks, g2, 'N1')).toEqual(['p9'])
  })
})

describe('笔记挂点唯一解析 resolveNoteHolder', () => {
  it('只有同步 personId 归 actor；外来 actorId / entryRef / personTemplateId / 失效棋子不猜人物', () => {
    const m = {
      scenes: [{
        _id: 's1',
        tokens: [
          tok('sync1', { personId: 'p1' }),
          { ...tok('foreign1', {}), actorId: 'p1' },
          tok('entry1', { entryRef: { set: 'cn', prop: 'monster', hash: 'gob' } }),
          { ...tok('tmpl1', {}), flags: { 'trpg-assistant': { personTemplateId: 'p1' } } },
        ],
      }],
      positions: [{ who: 'party', scene: 's1', folded: [tok('fold1', { personId: 'p2' })] }],
    }
    expect(resolveNoteHolder(m, tokenRef('s1', 'sync1'))).toEqual({ kind: 'actor', actor: 'p1' })
    expect(resolveNoteHolder(m, tokenRef('s1', 'fold1'))).toEqual({ kind: 'actor', actor: 'p2' })
    expect(resolveNoteHolder(m, tokenRef('s1', 'foreign1'))).toEqual(tokenRef('s1', 'foreign1'))
    expect(resolveNoteHolder(m, tokenRef('s1', 'entry1'))).toEqual(tokenRef('s1', 'entry1'))
    expect(resolveNoteHolder(m, tokenRef('s1', 'tmpl1'))).toEqual(tokenRef('s1', 'tmpl1'))
    expect(resolveNoteHolder(m, tokenRef('s1', 'gone99'))).toEqual(tokenRef('s1', 'gone99'))
    expect(resolveNoteHolder(m, { kind: 'scene', scene: 's1' })).toEqual({ kind: 'scene', scene: 's1' })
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
