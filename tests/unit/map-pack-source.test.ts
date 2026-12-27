// 单元 3 · B2：模组包「其余资料」那一条来源。删掉同包最后一张图时一起删，别的删除不碰它。
import { describe, expect, it } from 'vitest'
import { lossOf } from '../../src/core/map/cut'
import { dropSceneSources, readSources, type SourceDoc } from '../../src/core/map/sources/records'
import { readFvttPack } from '../../src/core/map/sources/readers/json'

const src = (id: string, uses: SourceDoc['uses'], pack?: string): SourceDoc => ({ id, reader: uses[0]!.as === 'pack' ? 'fvtt-pack' : 'fvtt', entry: `${id}.json`, deps: [], open: {}, uses, view: {}, name: id, batch: 'b', files: [{ hash: id, name: `${id}.json`, path: `${id}.json`, size: 1, mime: 'application/json', asset: `trpg-asset/${id}.json` }], ...(pack ? { package: { id: pack } } : {}) })
const on = (scene: string) => [{ as: 'data' as const, scene }]
const ids = (map: unknown) => readSources(map).sources.map((s) => s.id)

describe('包内其余资料', () => {
  const map = { sources: [src('甲', on('s1'), 'mod'), src('乙', on('s2'), 'mod'), src('余', [{ as: 'pack' }], 'mod'), src('只有日志的包', [{ as: 'pack' }], 'books'), src('别的', on('s3'))] }
  it('记录能读回；删一张还有别的图在 = 留着；删最后一张 = 一起删；没带地图的包和无关的删除不动', () => {
    expect(readSources(map).problems).toEqual([])
    const one = dropSceneSources(map, 's1')
    expect(ids(one)).toEqual(['乙', '余', '只有日志的包', '别的'])
    expect(lossOf(map, one).extras).toBe(0)
    const two = dropSceneSources(one, 's2')
    expect(ids(two)).toEqual(['只有日志的包', '别的'])
    expect(lossOf(one, two).extras).toBe(1)
    expect(ids(dropSceneSources(map, 's3'))).toEqual(['甲', '乙', '余', '只有日志的包'])
  })
  it('读取器：每个合集一项，记录原样', () => {
    const got = readFvttPack({ manifest: { id: 'mod' }, packs: [{ decl: { name: 'actors', label: '角色', type: 'Actor' }, entries: [['!actors!a', { name: '某', system: { hp: 1 } }]] }] })
    expect(got.items.map((i) => [i.key, i.name, i.what, i.count])).toEqual([['actors', '角色', 'foreign', 1]])
    expect(got.objects.get('actors')).toEqual([{ id: '!actors!a', value: { name: '某', system: { hp: 1 } } }])
  })
})
