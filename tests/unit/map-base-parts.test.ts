// 同一层的好几张底图：身份、换掉一张、留作备用（P8-rendering 单元 1，规划 §3「多张底图」）。
import { describe, expect, it } from 'vitest'
import { basePartsOn, patchBase, replaceBase } from '../../src/core/map/base-combo'
import type { SourceDoc } from '../../src/core/map/sources/records'

type W = { sources: SourceDoc[] }
const ITEMS: Record<string, string[]> = { U: ['overlay', 'tilelayer'], L: ['tiles'], N: ['tiles'] }, items = (s: SourceDoc) => ITEMS[s.id]!
const src = (id: string, view?: Record<string, unknown>, level = 'L1'): SourceDoc => ({ id, reader: 'x', entry: id, deps: [], open: {}, uses: [{ as: 'base', scene: 'M', level, ...(view ? { view } : {}) }], view: {}, name: id, batch: 'b', files: [] } as unknown as SourceDoc)
const on = (w: W, level = 'L1') => basePartsOn(w.sources, 'M', level, items).map((p) => [p.key, p.backupOf ?? null])
const part = (w: W, key: string) => basePartsOn(w.sources, 'M', 'L1', items).find((p) => p.key === key)!
const back = (source: string, item: string) => ({ backupOf: { source, item } })

describe('备用关系只认一层', () => {
  it('写明的备用认得出', () => expect(on({ sources: [src('L'), src('N', { tiles: back('L', 'tiles') })] })).toEqual([['L', null], ['N', 'L']]))
  it('指着自己、互相备用、备用的备用、指到别的楼层、指到不在的：都当没写，照常是一张底图', () => {
    expect(on({ sources: [src('L', { tiles: back('L', 'tiles') })] })).toEqual([['L', null]])
    expect(on({ sources: [src('L', { tiles: back('N', 'tiles') }), src('N', { tiles: back('L', 'tiles') })] })).toEqual([['L', null], ['N', null]])
    expect(on({ sources: [src('L', undefined, 'L2'), src('N', { tiles: back('L', 'tiles') })] })).toEqual([['N', null]])
    expect(on({ sources: [src('N', { tiles: back('没有', 'tiles') })] })).toEqual([['N', null]])
  })
})
describe('换掉一张', () => {
  const two = (): W => ({ sources: [src('U'), src('N')] })
  it('一份文件两张底图，只换下面那张：上面那张不动、次序不变；是同一张图就留作备用', () => {
    const w = two(), r = replaceBase(w, part(w, 'U#tilelayer'), { source: 'N', item: 'tiles' }, true, items) as unknown as W
    expect(on(r)).toEqual([['U#overlay', null], ['N', null], ['U#tilelayer', 'N']])
  })
  it('不是同一张图：换掉的那张拿走，另一张还在', () => {
    const w = two(), r = replaceBase(w, part(w, 'U#tilelayer'), { source: 'N', item: 'tiles' }, false, items) as unknown as W
    expect(on(r)).toEqual([['U#overlay', null], ['N', null]])
  })
  it('换掉的是一张备用：新的接着当备用，不跑到上面盖住主图', () => {
    const w = { sources: [src('L'), src('U', { tilelayer: back('L', 'tiles'), overlay: { removed: true, purged: true } }), src('N')] } as W
    const one = { ...w, sources: w.sources }, spare = basePartsOn(one.sources, 'M', 'L1', items).find((p) => p.item === 'tilelayer')!
    expect(spare.backupOf).toBe('L')
    const r = replaceBase(one, spare, { source: 'N', item: 'tiles' }, false, items) as unknown as W
    expect(on(r).filter(([k]) => k === 'L' || k === 'N')).toEqual([['L', null], ['N', 'L']])
  })
  it('主图没了，它的备用重新成为正常底图', () => {
    const w: W = { sources: [src('L'), src('N', { tiles: back('L', 'tiles') })] }
    expect(on({ sources: w.sources.slice(1) })).toEqual([['N', null]])
    expect(on(patchBase(w, part(w, 'N'), { backupOf: undefined }) as unknown as W)).toEqual([['L', null], ['N', null]])
  })
})
