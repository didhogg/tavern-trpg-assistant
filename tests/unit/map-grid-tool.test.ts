// 网格工具的状态：选「无网格」再选回来数不丢；应用无网格后的提示说的是「已改成无网格」。
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { gridOf } from '../../src/core/map/grid'

const scene = { width: 3000, height: 2000, grid: { type: 4, size: 111, distance: 1, units: 'mi' }, shiftX: 40, shiftY: 12, flags: { 'trpg-assistant': { gridCalibrated: true, exactGrid: { type: 4, size: 111.26, x: 40, y: 12, stretchX: 0.994, stretchY: 1, rotation: 0 } } } }
const said: string[] = []
const map = { current: { ...scene, _id: 's1' }, level: null, grid: gridOf(scene)!, gridOn: gridOf(scene), mapSources: [], readOnly: false, undoMark: () => null, undoToast: (m: string) => { said.push(m); return true }, setGrid: vi.fn(), flushGrid: async () => undefined }
vi.mock('../../src/stores/map', () => ({ useMapStore: () => map }))
vi.mock('../../src/stores/app', () => ({ useAppStore: () => ({}) }))
vi.mock('../../src/stores/toast', () => ({ useToastStore: () => ({ push: (_k: string, m: string) => said.push(m) }) }))

const { useGridTool } = await import('../../src/ui/map-next/grid-tool')
const open = () => { const t = useGridTool({ active: () => true, narrow: () => false, focus: () => undefined, fold: () => undefined, exit: () => undefined }); t.enter(); return t }

beforeEach(() => { said.length = 0; map.setGrid.mockClear() })

describe('网格工具：无网格来回', () => {
  it('调好以后选无网格再选回原来那种：格子大小、拉伸、⊕ 一个数不差', () => {
    const t = open()
    t.key('ArrowRight', 'ArrowRight', true, false)
    const before = t.hex.value
    expect(before!.exact).toMatchObject({ size: 111.26, stretchX: 0.994 })
    t.setKind('none'); t.setKind('cols')
    expect(t.hex.value).toEqual(before)
    expect(t.kind.value).toBe('cols')
  })
  it('从无网格换到别的种类：照离开前那一份换过去（大小和 ⊕ 不变）', () => {
    const t = open(), a = { ax: t.hex.value!.ax, ay: t.hex.value!.ay }
    t.setKind('none'); t.setKind('rows')
    expect([t.hex.value!.exact.size, t.hex.value!.ax, t.hex.value!.ay]).toEqual([111.26, a.ax, a.ay])
    t.setKind('none'); t.setKind('square')
    expect([t.calib.value!.size, t.calib.value!.ax, t.calib.value!.ay]).toEqual([111, a.ax, a.ay])
  })
  it('撤回到无网格那一步再选回来，还是离开前那一份', () => {
    const t = open(), before = t.hex.value
    t.setKind('none'); t.setKind('rows'); t.undo()
    expect(t.kind.value).toBe('none')
    t.setKind('cols')
    expect(t.hex.value!.exact).toEqual(before!.exact)
  })
  it('应用无网格提示「已改成无网格」，别的仍是「网格已校准」', async () => {
    const t = open()
    t.setKind('none'); await t.apply()
    expect(map.setGrid).toHaveBeenLastCalledWith({ type: 0 })
    const u = open(); u.key('ArrowRight', 'ArrowRight', false, false); await u.apply()
    expect(said).toEqual(['已改成无网格', '网格已校准'])
  })
})
