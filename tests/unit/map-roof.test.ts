// 屋顶淡出（6C-2 §8）：occlusion 各取值、限知不看勾选、前景分片。
import { describe, expect, it } from 'vitest'
import { sceneTilesOf } from '../../src/core/map/scene-frame'
import { sceneView, tileLayerList } from '../../src/core/map/scene-view'
import { tileFade } from '../../src/core/map/roof-fade'
import { piecesUnder, roofPieces } from '../../src/core/map/roof-pieces'

const tile = (id: string, modes: number[], extra: object = {}) => ({ _id: id, x: 500, y: 500, width: 200, height: 200, elevation: 20, levels: ['ground'], occlusion: { modes, alpha: 0.25 }, texture: { src: `${id}.webp`, anchorX: 0.5, anchorY: 0.5 }, ...extra })
const scene = {
  _id: 's', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' },
  levels: [
    { _id: 'ground', name: '一层', elevation: { bottom: 0, top: 20 }, foreground: { src: 'fg.webp' }, background: { src: 'a.webp' }, visibility: { levels: ['upper'] } },
    { _id: 'upper', name: '二层', elevation: { bottom: 20, top: 40 }, background: { src: 'b.webp' } },
  ],
  tiles: [tile('roof', [1]), tile('ring', [4]), tile('plain', []), tile('secret', [1], { flags: { 'trpg-assistant': { secret: true } } })],
}
const view = (limited: boolean, marks: string[] = []) => sceneView(scene, { level: 'ground', limited, marks: new Set(marks) })
const drawn = (limited: boolean, marks: string[] = []) => tileLayerList(scene, view(limited, marks).items, limited).map((t) => t.id).sort()
const walker = { x: 500, y: 500, size: 100, elevation: 0 }
const of = (id: string) => sceneTilesOf(scene as never).find((t) => t.id === id)!

describe('屋顶淡出', () => {
  it('空 = 不淡；4 = 透一圈；1 / 2 / 8 = 整块淡到 alpha；站上面、站外面不触发', () => {
    expect(tileFade(of('plain'), [walker])).toBeNull()
    expect(tileFade(of('ring'), [walker])).toEqual({ alpha: 0.25, holes: [{ x: 100, y: 100, r: 100 }] })
    expect(tileFade(of('roof'), [walker])).toEqual({ alpha: 0.25 })
    for (const m of [2, 8]) expect(tileFade({ ...of('roof'), occlusion: { modes: [m], alpha: 0 } }, [walker])).toEqual({ alpha: 0 })
    expect(tileFade(of('roof'), [{ ...walker, elevation: 20 }])).toBeNull()
    expect(tileFade(of('roof'), [{ ...walker, x: 900 }])).toBeNull()
  })
  it('限知没勾也画：整张前景和会淡的头顶图块；不会淡的、秘密的、点名的上层楼不画', () => {
    expect(drawn(true)).toEqual(['foreground:ground', 'ring', 'roof'])
    expect(tileFade(tileLayerList(scene, view(true).items, true).find((t) => t.id === 'roof')!, [walker])).toEqual({ alpha: 0.25 })
  })
  it('全知照旧：勾了才画', () => {
    expect(drawn(false)).toEqual([])
    expect(drawn(false, ['+obj:head@ground'])).toEqual(['foreground:ground', 'level:upper', 'plain', 'ring', 'roof', 'secret'])
  })
  it('整张前景分片：只认头上那一片', () => {
    const alpha = new Uint8Array(20 * 4)
    for (let y = 0; y < 4; y++) for (let x = 0; x < 20; x++) if (x < 4 || x > 14) alpha[y * 20 + x] = 255
    const p = roofPieces(alpha, 20, 4)
    expect([p.count, [...piecesUnder(p, [{ u: 0.05, v: 0.5 }])], [...piecesUnder(p, [{ u: 0.5, v: 0.5 }])]]).toEqual([2, [1], []])
  })
})
