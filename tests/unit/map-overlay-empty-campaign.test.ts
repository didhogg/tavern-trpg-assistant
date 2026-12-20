// P8-5B 空库往返：导出的地图包放进「还没有任何地图块」的空战役（写入回调收到 undefined）不能报错。回归：以前 addCopies 的写入回调直接读 undefined.folders，空库导入整个失败。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMapOverlay } from '../../src/stores/map-overlay'
import type { Doc } from '../../src/core/map/overlay'

describe('addCopies 放进空战役', () => {
  beforeEach(() => setActivePinia(createPinia()))
  it('写入回调收到 undefined（战役还没有地图块）：照样放进去，原集新建、图和图层都在', () => {
    let block: unknown
    const deps = { raw: computed(() => block), composition: computed(() => ({ block: block ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { block = fn(block) }, writeStored: () => undefined, stored: () => block }
    const o = useMapOverlay(deps as never)
    const from = { folders: [{ _id: 'A1', name: '世界', type: 'Scene', sort: 100 }] } as Doc
    const scene = { _id: 'S1', name: '城', width: 100, height: 80, folder: 'A1', levels: [{ _id: 'L1', name: '地面' }], flags: {} }
    const out = o.addCopies([{ map: 'S1', version: 'package', docs: { scene, layers: [], notes: [], nfolders: [], sources: [] } } as never], {}, from)
    expect(out).toHaveLength(1)
    const b = block as { scenes: Array<{ name: string; folder: string }>; folders: Array<{ name: string }> }
    expect(b.scenes.map((s) => s.name)).toEqual(['城'])
    expect(b.folders.map((f) => f.name)).toEqual(['世界'])
    expect(b.scenes[0]!.folder).toBe((b.folders[0] as unknown as { _id: string })._id)
  })
})
