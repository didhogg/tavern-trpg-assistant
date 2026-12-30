// 验证全来源笔记平等归档（去 isOriginNote 隐藏）与地图内新建笔记自动归夹（resolveMapNoteFolder）。
import { computed, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { emptyMapBlock, type MapView, type SceneData } from '../../src/core/map/data'
import type { MapLayer } from '../../src/core/map/layers'
import { newFolderData, type NoteFolder } from '../../src/core/map/journal'
import { NoteIndexSync, noteKey } from '../../src/core/map/note-index'
import { noteModel } from '../../src/core/map/note-rows'
import type { OriginNote } from '../../src/core/map/origin-notes'
import { useMapNotes } from '../../src/stores/map-notes'
import { resolveMapNoteFolder } from '../../src/ui/map-next/notes/map-folder'

describe('resolveMapNoteFolder', () => {
  const mkHost = (folders: NoteFolder[], atlases: Array<{ _id: string; name: string }>, scenes: Array<{ _id: string; name: string; folder?: string | null }>) => {
    const created: Array<{ name: string; parent: string | null }> = []
    const view = {
      folders: atlases.map((a) => ({ _id: a._id, name: a.name, type: 'Scene', folder: null, sort: 0, flags: {} })),
      scenes,
      order: { scenes: scenes.map((s) => s._id) },
    } as unknown as MapView
    const createNoteFolder = vi.fn(async (name: string, parent: string | null = null) => {
      created.push({ name, parent })
      return `F_NEW_${created.length}`
    })
    return {
      created,
      host: {
        readOnly: false,
        scenes: scenes as unknown as SceneData[],
        mapView: view,
        noteFolders: folders,
        createNoteFolder,
      },
    }
  }

  it('优先复用地图同名顶层文件夹，其次地图集同名顶层文件夹', async () => {
    const folders: NoteFolder[] = [
      { id: 'F_ATLAS', name: '深水城：龙金劫', parent: null, sort: 100 },
      { id: 'F_SCENE', name: '散塔林会仓库', parent: null, sort: 200 },
    ]
    const { host, created } = mkHost(
      folders,
      [{ _id: 'A1', name: '深水城：龙金劫' }],
      [
        { _id: 'S1', name: '散塔林会仓库', folder: 'A1' },
        { _id: 'S2', name: '巨蛇小径', folder: 'A1' },
      ],
    )
    expect(await resolveMapNoteFolder(host, 'S1')).toBe('F_SCENE')
    expect(await resolveMapNoteFolder(host, 'S2')).toBe('F_ATLAS')
    expect(created).toEqual([])
  })

  it('无同名文件夹时：非默认地图集建地图集同名，否则建地图同名', async () => {
    const { host, created } = mkHost(
      [],
      [{ _id: 'A1', name: '凡戴尔的失落矿坑' }, { _id: 'A2', name: '默认地图集' }],
      [
        { _id: 'S1', name: '回声洞', folder: 'A1' },
        { _id: 'S2', name: 'Skyrim', folder: 'A2' },
      ],
    )
    expect(await resolveMapNoteFolder(host, 'S1')).toBe('F_NEW_1')
    expect(await resolveMapNoteFolder(host, 'S2')).toBe('F_NEW_2')
    expect(created).toEqual([
      { name: '凡戴尔的失落矿坑', parent: null },
      { name: 'Skyrim', parent: null },
    ])
  })
})

describe('全来源笔记平等归档（originNotes 进对应地图文件夹）', () => {
  it('尚无实文件夹时提供虚拟地图文件夹，有实文件夹时直接归入，realize 时保留地图文件夹归属', () => {
    const validSource = {
      id: 'src1',
      name: 'Skyrim',
      reader: 'generic',
      entry: 'data.json',
      deps: [],
      open: {},
      uses: [{ as: 'data', scene: 'S_SKY' }],
      view: {},
      batch: 'b1',
      files: [{ hash: 'h1', name: 'data.json', path: 'data.json', size: 10, mime: 'application/json', asset: 'trpg-asset/h1.json' }],
      notes: {},
    }
    const raw = ref<Record<string, unknown>>({
      ...emptyMapBlock(),
      sources: [validSource],
      folders: [],
      journal: [],
    })
    const scenes = computed(() => [{ _id: 'S_SKY', name: 'Skyrim', levels: [] }] as unknown as SceneData[])
    const allLayers = computed<MapLayer[]>(() => [{ id: 'L1', scene: 'S_SKY', name: '地标', features: [], style: {} } as unknown as MapLayer])
    const origin: OriginNote = {
      id: 'ORIG_1',
      source: 'src1',
      key: 'row:1',
      kind: 'desc',
      name: 'Whiterun',
      holders: [{ kind: 'feature', layer: 'L1', feature: 'p1' }],
      text: 'Whiterun\nformID=108278',
      entries: () => ['formID=108278'],
    }
    const api = useMapNotes({
      raw: computed(() => raw.value),
      readOnly: computed(() => false),
      allLayers,
      scenes,
      write: (fn) => { raw.value = fn(raw.value) },
      edit: async () => undefined,
      kernelFolder: async ({ data }) => data,
      kernelJournal: async (data) => data,
      storeBytes: async () => null,
      sight: () => 'full',
      origins: () => [origin],
    })

    // 1) 无实文件夹 → 自动提供虚拟 Skyrim 文件夹并把 Whiterun 放进去（绝不隐藏）
    expect(api.allNoteFolders.value.map((f) => [f.id, f.name])).toEqual([['origin-scene:S_SKY', 'Skyrim']])
    const tree1 = noteModel({
      groups: { maps: [], people: [] },
      notes: api.visibleNotes.value,
      folders: api.allNoteFolders.value,
      books: new Set(),
      placed: new Set(),
      order: 'manual',
      limited: false,
    })
    const mine1 = tree1.roots.at(-1)!
    expect(mine1.kids).toHaveLength(1)
    expect(mine1.kids[0]!.name).toBe('Skyrim')
    expect(mine1.kids[0]!.kids[0]!.name).toBe('Whiterun')

    // 2) 编辑落盘（realize）→ 自动建同名实文件夹并把笔记放入，不再掉回根目录
    api.keepNotes(['ORIG_1'])
    const realFolders = raw.value.folders as Array<{ _id: string; name: string }>
    const realJournal = raw.value.journal as Array<{ _id: string; folder: string | null }>
    expect(realFolders).toHaveLength(1)
    expect(realFolders[0]!.name).toBe('Skyrim')
    expect(realJournal[0]!.folder).toBe(realFolders[0]!._id)

    // 3) 若一开始已有同名实文件夹，直接归入实文件夹且不生成虚拟文件夹
    raw.value = {
      ...emptyMapBlock(),
      sources: [validSource],
      folders: [newFolderData('F_REAL_SKY', 'skyrim', null, 100)],
      journal: [],
    }
    expect(api.allNoteFolders.value.map((f) => f.id)).toEqual(['F_REAL_SKY'])
    expect(api.notes.value.find((n) => n.id === 'ORIG_1')?.folder).toBe('F_REAL_SKY')
  })

  it('5000 篇互动地图原件笔记：首次归档计算 < 500ms，挪动地图/位置时 originNotes 引用不变（零重算）', () => {
    const validSource = {
      id: 'src_big',
      name: 'BigMap',
      reader: 'generic',
      entry: 'data.json',
      deps: [],
      open: {},
      uses: [{ as: 'data', scene: 'S_BIG' }],
      view: {},
      batch: 'b1',
      files: [{ hash: 'h1', name: 'data.json', path: 'data.json', size: 10, mime: 'application/json', asset: 'trpg-asset/h1.json' }],
      notes: {},
    }
    const raw = ref<Record<string, unknown>>({
      ...emptyMapBlock(),
      sources: [validSource],
      folders: [],
      journal: [],
      positions: {},
    })
    const sceneRef = ref<SceneData[]>([{ _id: 'S_BIG', name: 'BigMap', levels: [] } as unknown as SceneData])
    // 图层故意不在 allLayers 中，强制走 sourceLayerScene 路径
    const allLayers = computed<MapLayer[]>(() => sceneRef.value.flatMap(() => []))
    const many: OriginNote[] = Array.from({ length: 5000 }, (_, i) => ({
      id: `O_${i}`,
      source: 'src_big',
      key: `row:${i}`,
      kind: 'desc',
      name: `地点 ${i}`,
      holders: [{ kind: 'feature', layer: `src.src_big.u0.item${i % 10}`, feature: `f_${i}` }],
      text: `地点 ${i}\nformID=${i}`,
      entries: () => [`formID=${i}`],
    }))
    const api = useMapNotes({
      raw: computed(() => raw.value),
      readOnly: computed(() => false),
      allLayers,
      scenes: computed(() => sceneRef.value),
      write: (fn) => { raw.value = fn(raw.value) },
      edit: async () => undefined,
      kernelFolder: async ({ data }) => data,
      kernelJournal: async (data) => data,
      storeBytes: async () => null,
      sight: () => 'full',
      origins: () => many,
    })

    const t0 = performance.now()
    const folders = api.allNoteFolders.value
    const notes1 = api.visibleNotes.value
    const tree = noteModel({
      groups: { maps: [], people: [] },
      notes: notes1,
      folders,
      books: new Set(),
      placed: new Set(),
      order: 'manual',
      limited: false,
    })
    const elapsed = performance.now() - t0
    expect(elapsed).toBeLessThan(500)
    expect(tree.roots.at(-1)!.kids[0]!.kids).toHaveLength(5000)

    // 模拟挪动地图/队伍/棋子：换 raw 对象与 scenes 数组引用，但保持 folders/sources 引用及 scene 名字不变
    raw.value = { ...raw.value, scenes: sceneRef.value }
    const beforeNotes = api.visibleNotes.value
    const beforeFolders = api.allNoteFolders.value
    // 右栏实际还会读反向关联。仅检查笔记对象相同，抓不到每次移动重新拼装全部挂接。
    const sync = vi.spyOn(NoteIndexSync.prototype, 'sync')
    try {
      const key = noteKey('O_1')
      expect(api.noteIndex.value.incoming(key)).toHaveLength(1)
      sync.mockClear()
      const t = performance.now()
      for (let i = 0; i < 10; i++) {
        raw.value = { ...raw.value, positions: { moved: i } }
        expect(api.noteIndex.value.incoming(key)).toHaveLength(1)
      }
      const mid = performance.now()
      const moves = sync.mock.calls.length
      for (let i = 0; i < 10; i++) {
        sceneRef.value = [{ ...sceneRef.value[0]!, tokens: [{ _id: 't', x: i }] } as unknown as SceneData]
        raw.value = { ...raw.value, scenes: sceneRef.value }
        expect(api.noteIndex.value.incoming(key)).toHaveLength(1)
      }
      console.log('索引读取 10 次，队伍 / 棋子 ms', mid - t, performance.now() - mid)
      expect(moves).toBe(0)
      expect(sync).not.toHaveBeenCalled()
      raw.value = { ...raw.value, scenes: [{ ...sceneRef.value[0], journal: 'O_1' }] }
      expect(api.noteIndex.value.incoming(key)).toHaveLength(2)
      raw.value = { ...raw.value, scenes: sceneRef.value }
      expect(api.noteIndex.value.incoming(key)).toHaveLength(1)
      raw.value = { ...raw.value, noteLinks: [{ holder: { kind: 'scene', scene: 'S_BIG' }, note: 'O_1' }] }
      expect(api.noteIndex.value.incoming(key)).toHaveLength(2)
      raw.value = { ...raw.value, noteLinks: [] }
      expect(api.noteIndex.value.incoming(key)).toHaveLength(1)
    } finally { sync.mockRestore() }
    expect(api.allNoteFolders.value).toBe(beforeFolders)
    expect(api.visibleNotes.value).toHaveLength(beforeNotes.length)
    expect(api.visibleNotes.value.every((n, idx) => n === beforeNotes[idx])).toBe(true)
  })
})
