// P8-5D 步骤 4：场景图块的素材用途、默认大小、使用统计、换贴图影响预览、找回原贴图配对。
import { describe, expect, it } from 'vitest'
import { activeUses, defaultSettings, readDefaultSize, useDef, acceptCheck } from '../../src/core/assets/registry/uses'
import { aspectChanged, isOriginalPath, recoverCandidates, replaceImpact, sameTextureTiles, tileUsages } from '../../src/core/map/tile-usage'

const tile = (id: string, src: string, levels: string[] = [], extra: Record<string, unknown> = {}) => ({ _id: id, x: 0, y: 0, width: 100, height: 100, texture: { src }, levels, ...extra })
const scene = (id: string, name: string, tiles: unknown[], levels: Array<{ _id: string; name: string }> = []) => ({ _id: id, name, tiles, levels, width: 1000, height: 1000, padding: 0, grid: { size: 100 } })

describe('场景图块用途登记', () => {
  it('登记了，开放，接受图片、动图、视频，不取景，原比例', () => {
    const u = useDef('sceneTile')!
    expect(u.label).toBe('场景图块'); expect(u.active).toBe(true); expect(u.cropFirst).toBe(false); expect(u.shape).toBe('original')
    expect(activeUses().some((x) => x.id === 'sceneTile')).toBe(true)
    for (const f of ['image', 'animated', 'video'] as const) expect(acceptCheck('sceneTile', f, (x) => x)).toEqual({ ok: true })
    expect(acceptCheck('sceneTile', 'audio' as never, (x) => x).ok).toBe(false)
  })
  it('默认设置不带 defaultSize 键（没设 = 沿用原图大小，不回填旧卡）', () => {
    expect(defaultSettings('sceneTile')).toEqual({})
  })
  it('头像、棋子、图标的原有设置不被串', () => {
    expect(Object.keys(defaultSettings('token'))).toContain('width')
    expect(defaultSettings('icon')).toHaveProperty('tint')
    expect(defaultSettings('portrait')).toHaveProperty('view')
  })
  it('默认大小：单位只有格或像素，两维要有限正值，不合格当作没设', () => {
    expect(readDefaultSize({ unit: 'grid', width: 2, height: 1.5 })).toEqual({ unit: 'grid', width: 2, height: 1.5 })
    expect(readDefaultSize({ unit: 'px', width: 90, height: 30 })).toEqual({ unit: 'px', width: 90, height: 30 })
    for (const bad of [null, undefined, 3, {}, { unit: 'cm', width: 1, height: 1 }, { unit: 'grid', width: 0, height: 1 }, { unit: 'grid', width: -1, height: 1 }, { unit: 'grid', width: NaN, height: 1 }, { unit: 'grid', width: 'x', height: 1 }]) expect(readDefaultSize(bad)).toBeNull()
  })
})

describe('图块贴图使用统计', () => {
  const s1 = scene('s1', '酒馆', [tile('a', 'trpg-asset/aa.webp', ['L1']), tile('b', 'trpg-asset/aa.webp', ['L1']), tile('c', 'trpg-asset/aa.webp', ['L2']), tile('d', 'trpg-asset/bb.png', [])], [{ _id: 'L1', name: '1F' }, { _id: 'L2', name: '2F' }])
  const s2 = scene('s2', '地牢', [tile('e', 'trpg-asset/aa.webp', []), tile('f', '', [])])
  it('同一张贴图一条、件数是摆了几件，空地址不算', () => {
    const u = tileUsages([s1, s2] as never)
    expect(u.map((x) => [x.src, x.count])).toEqual([['trpg-asset/aa.webp', 4], ['trpg-asset/bb.png', 1]])
  })
  it('分布按场景 + 楼层，定位到第一件', () => {
    const aa = tileUsages([s1, s2] as never)[0]!
    expect(aa.places.map((p) => [p.sceneName, p.levelName, p.count, p.firstId])).toEqual([['酒馆', '1F', 2, 'a'], ['酒馆', '2F', 1, 'c'], ['地牢', '', 1, 'e']])
  })
  it('跨好几层的图块只算一件', () => {
    const u = tileUsages([scene('s', 'x', [tile('a', 'trpg-asset/aa.webp', ['L1', 'L2'])], [{ _id: 'L1', name: '1F' }, { _id: 'L2', name: '2F' }])] as never)
    expect(u[0]!.count).toBe(1); expect(u[0]!.places).toHaveLength(1)
  })
  it('没有图块的场景给空表', () => { expect(tileUsages([scene('s', 'x', [])] as never)).toEqual([]) })
})

describe('换掉全部同贴图：只算本场景，限知不碰隐藏件', () => {
  const s = scene('s1', '酒馆', [tile('a', 'u', ['L1']), tile('b', 'u', ['L1']), tile('c', 'u', ['L2'], { hidden: true }), tile('d', 'v', ['L1'])], [{ _id: 'L1', name: '1F' }, { _id: 'L2', name: '2F' }])
  it('全知：3 件，1F 2 件、2F 1 件', () => {
    const t = sameTextureTiles(s as never, 'u')
    expect(t.map((x) => x.id)).toEqual(['a', 'b', 'c'])
    expect(replaceImpact(s as never, t)).toEqual({ count: 3, byLevel: [{ level: 'L1', levelName: '1F', count: 2 }, { level: 'L2', levelName: '2F', count: 1 }] })
  })
  it('限知：看不见作者隐藏的 c，也不会被批量改到', () => {
    expect(sameTextureTiles(s as never, 'u', { limited: true }).map((x) => x.id)).toEqual(['a', 'b'])
  })
})

describe('比例提示与原件路径', () => {
  it('长宽比差 5% 以内不提示，差得多才提示', () => {
    expect(aspectChanged({ w: 100, h: 100 }, { w: 102, h: 100 })).toBe(false)
    expect(aspectChanged({ w: 100, h: 100 }, { w: 200, h: 100 })).toBe(true)
    expect(aspectChanged({ w: 0, h: 100 }, { w: 200, h: 100 })).toBe(false)
  })
  it('只有没配上文件的官方路径才算原件路径', () => {
    expect(isOriginalPath('modules/x/door.webp')).toBe(true)
    for (const s of ['trpg-asset/aa.webp', 'https://a/b.png', 'data:image/png;base64,AA', 'blob:x', '']) expect(isOriginalPath(s)).toBe(false)
  })
  it('找回原贴图：按文件名配（不分大小写、不看目录）；0 个或多个都如实交回', () => {
    const files = [{ name: 'Door.WEBP' }, { name: 'door.png' }, { name: 'door.webp' }]
    expect(recoverCandidates('modules/x/door.webp', files)).toEqual([0, 2])
    expect(recoverCandidates('modules/x/door.png', files)).toEqual([1])
    expect(recoverCandidates('modules/x/none.png', files)).toEqual([])
    expect(recoverCandidates('modules/x/%E9%97%A8.png', [{ name: '门.png' }])).toEqual([0])
  })
})
