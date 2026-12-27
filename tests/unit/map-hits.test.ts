// 返修 J3、J1③：点选分档。规则用手搓的最小场景；「到处弹卡」用 DOTMM 原件里的场景数点。
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { cardKeys, coveredArea, hitsAt } from '../../src/ui/map-next/canvas/hits'
import { overlapTier } from '../../src/ui/map-next/tool-select'
import { sceneView } from '../../src/core/map/scene-view'
import { sceneTilesOf, tileCorners } from '../../src/core/map/scene-frame'
import { tilesAt } from '../../src/core/map/scene-hit'
import { levelWorker, REFERENCE } from '../helpers/foundry-fixtures'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any -- 场景原件原样读

/** 画布问名单要的那几样，照 store 的写法从场景算出来。 */
function fake(scene: Row, level: string, rooms: Array<{ id: string; ring: Array<[number, number]> }> = []) {
  const view = sceneView(scene, { level, limited: false, marks: new Set(['+obj:region']) }), tiles = sceneTilesOf(scene as never).filter((t) => !t.levels.length || t.levels.includes(level))
  return {
    pickItems: { markers: [], streets: [], regions: [] }, sceneLayers: [], svgIndex: null, svgObjectOf: () => null, isBehind: () => false,
    sceneObjects: view, sceneTiles: tiles, sceneTilesAtPoint: (p: { x: number; y: number }) => tilesAt(tiles, p.x, p.y).map((t) => t.id),
    current: scene, objectItems: { regions: rooms.map((r) => ({ own: true, layerId: 'L', id: r.id, polygons: [r.ring] })) },
    objectRef: (r: { feature: string }) => ({ kind: 'embedded', field: 'notes', id: r.feature }),
  } as never
}
const square = (x: number, y: number, size: number): Array<[number, number]> => [[x, y], [x + size, y], [x + size, y + size], [x, y + size]]
const region = (id: string, x: number, y: number, size: number) => ({ _id: id, shapes: [{ type: 'rectangle', x, y, width: size, height: size }] })
const tile = (id: string, over: Row) => ({ _id: id, x: 0, y: 0, width: 100, height: 100, texture: { src: 'a.webp' }, ...over })
const base = { _id: 'S', width: 1000, height: 1000, padding: 0, grid: { size: 100 }, levels: [{ _id: 'L1' }] }
const regionsOn = new Set(['+obj:region'])
const ask = (scene: Row, x: number, y: number, rooms?: Parameters<typeof fake>[2]) => {
  const map = fake(scene, 'L1', rooms) as Row, view = sceneView(scene, { level: 'L1', limited: false, marks: regionsOn })
  map.sceneObjects = view
  const { order, stack } = hitsAt(map as never, { x, y }, 1)
  return { ids: order.map((h) => h.id), card: cardKeys(order, overlapTier(stack)), order }
}
const door = (id: string, y: number) => ({ _id: id, c: [300, y, 400, y], door: 1 })

describe('点选分档', () => {
  const regions = [region('big', 0, 0, 900), region('small', 200, 200, 300)]
  it('门压在区域上直接选门；两扇门挨着才弹卡，只列门', () => {
    const one = ask({ ...base, walls: [door('d', 350)], regions }, 350, 350)
    expect([one.ids[0], one.card]).toEqual(['walls:d', null])
    const two = ask({ ...base, walls: [door('d', 350), door('e', 354)], regions }, 350, 352)
    expect(two.card).toEqual(['walls:d', 'walls:e'])
  })
  it('只有面：不弹卡，小的在前', () => {
    const got = ask({ ...base, regions }, 250, 250)
    expect([got.ids, got.card]).toEqual([['regions:small', 'regions:big'], null])
  })
  it('透明的、铺满八成以上的图块点不中；小图块点得中', () => {
    const tiles = [tile('clear', { x: 200, y: 200, alpha: 0 }), tile('full', { x: 0, y: 0, width: 1000, height: 900 }), tile('small', { x: 200, y: 200 })]
    expect(ask({ ...base, tiles }, 250, 250).ids).toEqual(['tiles:small'])
  })
  it('铺满按和场景相交的实际面积算，旋转的按四角', () => {
    expect(coveredArea([[-500, -500], [500, -500], [500, 500], [-500, 500]], 1000, 1000)).toBe(250000)
    expect(coveredArea(tileCorners({ x: 0, y: 0, width: 1000, height: 1000, px: 500, py: 500, rotation: 45 }), 1000, 1000)).toBeCloseTo(828427, -1)
  })
  it('点图钉的房间空地 = 指着那个图钉；点在图钉上不重复算', () => {
    const scene = { ...base, notes: [{ _id: 'n', x: 250, y: 250, text: '一号' }] }, rooms = [{ id: 'n', ring: square(200, 200, 300) }]
    expect(ask(scene, 450, 450, rooms).ids).toEqual(['notes:n'])
    const on = ask(scene, 250, 250, rooms)
    expect([on.ids, on.order[0]!.level]).toEqual([['notes:n'], 'point'])
  })
})

const DIR = join(REFERENCE, 'tychmaps-dotmm-VTT/packs/adventure')
describe.skipIf(!existsSync(DIR))('DOTMM 原件：到处弹卡的那张图', () => {
  it('The Yawning Portal 第 1、2 层各点 60×60 个点，弹卡不到 1%', async () => {
    const files = new Map(readdirSync(DIR).map((n) => [n, new Blob([new Uint8Array(readFileSync(join(DIR, n)))])])), scenes: Row[] = []
    for await (const [key, value] of (await levelWorker()).read(files)) if (key.startsWith('!adventures!') && !key.slice(12).includes('!')) scenes.push(...(JSON.parse(value).scenes ?? []))
    const portal = scenes.filter((s) => /Yawning Portal/i.test(String(s.name)))
    expect(portal.length).toBeGreaterThan(0)
    let cards = 0, total = 0, things = 0
    for (const scene of portal) {
      const levels = scene.levels?.length ? scene.levels : [{ _id: 'L1' }]
      for (const level of levels.slice(0, 2)) {
        const map = fake({ ...scene, levels }, level._id) as Row, view = map.sceneObjects
        // 画布坐标从底图左上角起
        const w = scene.width, h = scene.height
        for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) {
          const p = { x: ((i + 0.5) * w) / 60, y: ((j + 0.5) * h) / 60 }, { order, stack } = hitsAt(map as never, p, 0.2)
          total++
          if (order.length) things++
          if (cardKeys(order, overlapTier(stack))) cards++
        }
        expect(view.paint.length).toBeGreaterThan(0)
      }
    }
    expect(things).toBeGreaterThan(total / 100) // 真的点到了东西
    expect(cards / total).toBeLessThan(0.01)
  }, 60000)
})
