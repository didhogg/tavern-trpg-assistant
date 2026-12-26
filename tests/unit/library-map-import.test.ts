// 从【库】导入的编排（ui/libview/map-actions.ts）：走真 store 真落地，不拿假函数只数调用。勾选怎么变成「要哪几本、哪几张、是不是整本」也在这里。
import { describe, expect, it } from 'vitest'
import { bookKey, importPicks, picksOf, type MapPick } from '../../src/ui/libview/map-actions'
import { sectionOfArea } from '../../src/ui/map-next/notes/area-link'
import type { MapRow } from '../../src/library/map-view'
import { bench, type Shelf } from '../helpers/map-bench'

const img = (id: string) => ({ type: 'image', imageType: 'map', id, title: `图${id}`, href: { type: 'internal', path: `${id}.webp` }, width: 100, height: 100 })
const book = (id: string, ...maps: string[]) => ({ head: { id, name: id, source: id, contents: [{ name: '章' }] }, data: [{ type: 'section', id: 'c', name: '章', entries: ['字', ...maps.map(img)] }] })
const shelf = (): Shelf => ({ 'cn-official|adventure|A': book('A', '1', '2'), 'cn-official|adventure|B': book('B', '3') })
const pick = (corpus: string, maps: string[]): MapPick => ({ set: 'cn-official', prop: 'adventure', corpus, corpusName: corpus, maps })
const NEW = { atlas: { name: '新集' }, parent: null }

describe('importPicks', () => {
  it('两本落进同一个新地图集；张数、第一张图对得上存档', async () => {
    const b = await bench(shelf()), out = await importPicks(b.map, [pick('A', ['1', '2']), pick('B', ['3'])], NEW), m = b.raw()
    expect([out.landed, out.scenes, out.failed]).toEqual([3, 3, []])
    expect(m.folders.filter((f: { type: string; folder: unknown }) => f.type === 'Scene' && !f.folder)).toMatchObject([{ _id: out.atlasId, name: '新集' }])
    expect(out.firstScene).toBe(m.scenes[0]._id)
  }, 30_000)
  it('这一版没给出的图记为失败，其余照常；读不到的那本整批失败，别的本照常', async () => {
    const b = await bench(shelf()), out = await importPicks(b.map, [pick('A', ['1', '没有']), pick('没这本', ['1']), pick('B', ['3'])], NEW)
    expect(out.failed.map((x) => `${x.pick.corpus}:${x.map}`)).toEqual(['A:没有', '没这本:1']); expect(b.raw().scenes).toHaveLength(2)
  }, 30_000)
  it('停下：后面的本不再导，已经放好的本留着', async () => {
    const ctl = new AbortController(), b = await bench(shelf()); let n = 0; b.outside.onScenes = () => { if (++n === 2) ctl.abort() }
    await expect(importPicks(b.map, [pick('A', ['1']), pick('B', ['3'])], NEW, ctl.signal)).rejects.toBeDefined(); expect(b.raw().scenes).toHaveLength(1)
  }, 30_000)
})

describe('勾选 → 要导的几本', () => {
  const row = (set: string, prop: string, map: string, players: string[] = []): MapRow => ({ key: `${set}${prop}${map}`, corpusName: 'X', map: { ref: { set, prop, corpus: 'X', map } }, players: players.map((p) => ({ ref: { map: p } })) }) as never
  const rows = [row('cn', 'adventure', '1', ['1p']), row('cn', 'adventure', '2'), row('en', 'adventure', '1'), row('cn', 'book', '1')], all = new Set(rows.map((r) => r.key))
  it('同号的中文版、英文版、书和冒险各是一本', () => {
    expect(picksOf(rows, all, {}, new Set()).map((p) => [p.set, p.prop, p.maps])).toEqual([['cn', 'adventure', ['1', '1p', '2']], ['en', 'adventure', ['1']], ['cn', 'book', ['1']]])
  })
  it('全勾上不等于整本，主动全选才是；只落到那一本；去掉玩家版照去掉的来；重试只传没成功的', () => {
    expect(picksOf(rows, all, {}, new Set()).some((p) => p.whole)).toBe(false)
    expect(picksOf(rows, all, {}, new Set([bookKey({ set: 'cn', prop: 'adventure', corpus: 'X' })])).map((p) => !!p.whole)).toEqual([true, false, false])
    expect(picksOf(rows, new Set([rows[0]!.key]), { [rows[0]!.key]: false }, new Set())[0]!.maps).toEqual(['1'])
    const failed = [{ pick: { set: 'en', prop: 'adventure', corpus: 'X', corpusName: 'X', maps: [] }, map: '1', reason: '' }] as never
    expect(picksOf(rows, all, {}, new Set(), failed).map((p) => p.set)).toEqual(['en'])
  })
})

describe('图没导进来时，区域链接开哪本书', () => {
  const scene = (set: string, corpus: string) => ({ _id: set + corpus, flags: { 'trpg-assistant': { libraryMap: { set, prop: 'adventure', corpus, map: '1' } } } })
  const open = (names: Record<string, string>, label: string, from: { set: string; prop: string; corpus: string } | null, order: string[]) => sectionOfArea({} as never, { scenes: order.map((c) => scene('cn', c)), libraryAreas: async (_s: string, _p: string, c: string) => ({ found: names[c] ? { a1: { name: names[c] } } : {} }) } as never, { shelf: { groups: [] }, load: async () => undefined } as never, 'a1', label, from)
  it('认得出处就开那本；认不出又撞号：名字能分就开对的，分不出就不开，先后换了也一样', async () => {
    for (const order of [['甲', '乙'], ['乙', '甲']]) {
      expect((await open({ 甲: '大厅', 乙: '大厅' }, '大厅', { set: 'cn', prop: 'adventure', corpus: '乙' }, order))?.id).toBe('乙')
      expect((await open({ 甲: '大厅', 乙: '酒窖' }, '酒窖', null, order))?.id).toBe('乙')
      expect(await open({ 甲: '大厅', 乙: '大厅' }, '大厅', null, order)).toBeNull()
    }
  })
})
