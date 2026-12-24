// 在地图页上挑的时候键盘归谁（稿 §5.5.6、§5.5.8）：图上原来选中的还在，Delete、撤销不能动它；Esc 一下就取消。
import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const spy = { deleteFeatures: vi.fn(), undoDraw: vi.fn(async () => {}), undoPosition: vi.fn(), clearSelection: vi.fn(), closeOverlap: vi.fn() }
const map = reactive({ ...spy, selected: { kind: 'feature', id: 'p/a', scene: 's' }, multi: [] as unknown[], readOnly: false, overlapCard: null as unknown, local: { ui: { picking: false, tool: null }, posHistory: [{}] }, drawHistory: { past: [{}], future: [{}] }, base: { kind: 'image' }, current: { _id: 's', width: 100 }, featureAt: () => ({ layer: { id: 'p' }, feature: { id: 'a', properties: {} } }), toolGate: null, sceneLayers: [], allLayers: [] })
vi.mock('../../src/stores/map', () => ({ useMapStore: () => map }))
const { useMapTools } = await import('../../src/ui/map-next/tools')
const { usePickStore } = await import('../../src/stores/pick')

const key = (k: string, more: object = {}): KeyboardEvent => ({ key: k, code: k, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, isComposing: false, keyCode: 0, defaultPrevented: false, target: null, composedPath: () => [], preventDefault: () => {}, stopPropagation: () => {}, ...more }) as unknown as KeyboardEvent
function picking() { const pick = usePickStore(), closed = vi.fn(); pick.start({ title: '', done: '加上', many: true, state: () => null, finish: () => {}, lost: () => null }, closed, 'map'); return { pick, closed, tools: useMapTools() } }

describe('在地图页上挑的时候', () => {
  beforeEach(() => { setActivePinia(createPinia()); Object.values(spy).forEach((f) => f.mockClear()); map.overlapCard = null; map.multi = [] })
  it('Delete、Backspace、撤销、重做、工具快捷键：都不处理，什么都不动；选了一批也一样', () => {
    const { tools, pick } = picking(), all = [key('Delete'), key('Backspace'), key('z', { ctrlKey: true }), key('z', { metaKey: true }), key('y', { ctrlKey: true }), key('d'), key('m'), key('g')]
    for (const multi of [[], [{ kind: 'feature', id: 'p/a' }, { kind: 'feature', id: 'p/b' }]]) { map.multi = multi; expect(all.map((e) => tools.onKey(e))).toEqual(all.map(() => false)) }
    for (const f of Object.values(spy)) expect(f).not.toHaveBeenCalled(); expect(pick.job).not.toBeNull()
  })
  it('图上选中着东西，Esc 一下就取消，选中不动', () => { const { tools, pick, closed } = picking(); expect(tools.onKey(key('Escape'))).toBe(true); expect(pick.job).toBeNull(); expect(closed).toHaveBeenCalledOnce(); expect(spy.clearSelection).not.toHaveBeenCalled() })
  it('叠选卡开着：Esc 先关它，再按才取消', () => { const { tools, pick } = picking(); map.overlapCard = {}; expect(tools.onKey(key('Escape'))).toBe(true); expect(spy.closeOverlap).toHaveBeenCalledOnce(); expect(pick.job).not.toBeNull(); map.overlapCard = null; tools.onKey(key('Escape')); expect(pick.job).toBeNull() })
  it('没在挑：Ctrl+Z 照旧撤销图上的上一步', () => { const tools = useMapTools(); expect(tools.onKey(key('z', { ctrlKey: true }))).toBe(true); expect(spy.undoDraw).toHaveBeenCalledOnce() })
})
