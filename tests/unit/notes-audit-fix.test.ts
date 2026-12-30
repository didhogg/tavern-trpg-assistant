// 笔记重构首轮盲审统一修正单测（B1–B4 唯一可见挂接真值、登记表联动、C2 高亮切分、A1 首存不重建编辑器）。
import { createPinia, setActivePinia } from 'pinia'
import { createRenderer, getCurrentInstance, h, nextTick, reactive, ssrContextKey, type ComponentInternalInstance } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { noteSubjects } from '../../src/core/notes/subject-registry'
import { newToken } from '../../src/core/map/token-data'
import { useAppStore } from '../../src/stores/app'
import { useCampaignStore } from '../../src/stores/campaign'
import { useMapStore } from '../../src/stores/map'
import { useRosterStore } from '../../src/stores/roster'
import NoteEditorPane from '../../src/ui/map-next/notes/NoteEditorPane.vue'
import { putMenu } from '../../src/ui/map-next/notes/pick-notes'
import { placesOf } from '../../src/ui/map-next/notes/places-of'
import { useNotesUi } from '../../src/ui/map-next/notes/use-notes'
import { booksOf, collectVisiblePlacements, holderLabelOf, holderStateOf } from '../../src/ui/map-next/notes/use-places'
import { buildMapGroups, matchPieces, searchNotes, type SubjectEnv } from '../../src/ui/notes/note-views'

vi.mock('../../src/ui/map-next/notes/NoteBody.vue', () => ({ default: { render: () => null } }))

const F = 'trpg-assistant'
const later = (): unknown => new Proxy(() => new Promise(() => undefined), { get: (_t, k) => (k === 'then' || typeof k === 'symbol' ? undefined : k === 'generation' ? 1 : later()) })
const official = new Proxy({}, { get: (_t, k) => (k === 'then' ? undefined : async (r: { data?: unknown }) => r?.data ?? r) })
const pg = (id: string, name: string, text: string) => ({ _id: id, name, type: 'text', flags: { [F]: { entries: [text] } } })

function seedCampaign() {
  const pinia = createPinia()
  setActivePinia(pinia)
  vi.spyOn(useAppStore(), 'svc').mockReturnValue(new Proxy({}, {
    get: (_t, k) => (k === 'rules' ? { get: () => null } : k === 'backend' ? { kernel: { session: async () => official } } : later()),
  }) as never)
  const campaign = useCampaignStore()
  campaign.owner = { ownerKey: `audit-${Math.random()}` } as never
  const tokSync = newToken({ id: 'TK_SYNC', name: '爱丽丝', x: 10, y: 10, flags: { personId: 'P1' } })
  campaign.workspace = {
    ruleId: 'dnd5e2014',
    data: {
      kernel: { actors: [{ id: 'P1', name: '爱丽丝', category: 'party' }] },
      map: {
        folders: [],
        journal: [
          { _id: 'N_PUB', name: '公开线索', folder: null, pages: [pg('np1', '公开线索', '写在密室上的公开线索')], flags: {} },
          { _id: 'N_PERSON', name: '角色秘密备忘', folder: null, pages: [pg('nr1', '角色秘密备忘', '爱丽丝的随身笔记')], flags: {} },
          { _id: 'N_OTHER', name: '另一篇', folder: null, pages: [pg('no1', '另一篇', '别处的内容')], flags: {} },
          { _id: 'BK', name: '冒险日志', folder: null, pages: [pg('bp1', '第一章', '起点'), pg('bp2', '第二章', '高潮')], flags: {} },
        ],
        noteLinks: [
          { holder: { kind: 'actor', actor: 'P1' }, note: 'N_PERSON' },
        ],
        relLinks: [],
        positions: [],
        groups: [],
        sources: [],
        scenes: [
          {
            _id: 'S1',
            name: '白石镇',
            width: 400,
            height: 300,
            padding: 0,
            levels: [{ _id: 'L1', name: '一层' }],
            flags: {},
            tokens: [tokSync],
            notes: [
              { _id: 'PIN1', entryId: 'BK', pageId: null, x: 50, y: 50, flags: { [F]: { pin: true } } },
              { _id: 'PIN2', entryId: 'BK', pageId: 'bp2', x: 80, y: 80, flags: { [F]: { pin: true } } },
            ],
          },
        ],
        layers: [
          {
            id: 'spots',
            scene: 'S1',
            name: '地点',
            kind: 'place',
            space: 'px',
            fields: { name: 'name' },
            style: {},
            data: {
              type: 'FeatureCollection',
              features: [
                {
                  type: 'Feature',
                  id: 'gm1',
                  gm: true,
                  geometry: { type: 'Point', coordinates: [20, 20] },
                  properties: { name: '秘密地窖', note: ['N_PUB'] },
                },
              ],
            },
          },
        ],
      },
    },
  } as never
  const roster = useRosterStore()
  roster.rows = [{ id: 'P1', name: '爱丽丝', category: 'party', adjustments: { trashed: false, pinned: false, tags: [] } }] as never
  const map = useMapStore()
  map.open('S1')
  map.setSight('full')
  return { pinia, campaign, map, roster }
}

beforeEach(() => {
  (globalThis as { window?: unknown }).window ??= globalThis
  ;(globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame ??= (cb: () => void) => setTimeout(cb, 0)
  ;(globalThis as { cancelAnimationFrame?: unknown }).cancelAnimationFrame ??= (id: ReturnType<typeof setTimeout>) => clearTimeout(id)
})

describe('B1–B3 唯一可见挂接真值', () => {
  it('同一份夹具下：全知可见gm地点，限知隐藏gm地点名/计数/路径；多页书图钉四处同名；同步棋子只作投影不生真实挂点', () => {
    const { map, roster } = seedCampaign()
    const ui = useNotesUi()
    const rosterName = new Map(roster.rows.map((r) => [r.id, r.name]))
    const books = booksOf(map.rawJournal)

    // 1) 全知视角：秘密地窖可见
    const full = collectVisiblePlacements(ui, { rosterName, books })
    expect(full.held.some((h) => h.holder.kind === 'feature' && h.holder.feature === 'gm1' && h.name === '秘密地窖')).toBe(true)
    expect(placesOf(ui, 'N_PUB').map((p) => p.name)).toEqual(['秘密地窖'])

    // 2) 多页日志两枚图钉：整本指针(pageId=null)展开第一可见页「第一章」，指定页展开「第二章」，两枚独立
    expect(full.pins.map((p) => [p.pin, p.page, p.unitName])).toEqual([
      ['PIN1', 'bp1', '第一章'],
      ['PIN2', 'bp2', '第二章'],
    ])
    const env = (full: ReturnType<typeof collectVisiblePlacements>): SubjectEnv => ({
      scenes: map.scenes as never,
      currentSceneId: 'S1',
      visibleById: map.visibleById,
      books,
      held: full.held.filter((h) => h.holder.kind !== 'actor').map(({ holder, notes }) => ({ holder, notes })),
      pins: full.pins.map((p) => ({ scene: p.scene, pin: p.pin, note: p.note, page: p.page, name: p.pinName, unitName: p.unitName })),
      sceneOf: (layer) => full.layerScene.get(layer) ?? null,
      thingName: (x) => full.describe(x) ?? '',
      roster: roster.rows.map((r) => ({ id: r.id, name: r.name, category: r.category })),
      projections: full.projections,
      actorUnitsOf: () => [],
    })
    const mapItems = buildMapGroups(env(full))[0]!.items
    expect(mapItems.some((i) => i.projected?.tokenId === 'TK_SYNC')).toBe(true)
    expect(mapItems.filter((i) => i.pins).map((i) => [i.pins!.ids[0], i.name])).toEqual([
      ['PIN1', '第一章'],
      ['PIN2', '第二章'],
    ])
    expect(placesOf(ui, 'BK', 'bp1').map((p) => p.name)).toEqual(['白石镇 · 图钉'])
    expect(placesOf(ui, 'BK', 'bp2').map((p) => p.name)).toEqual(['白石镇 · 图钉'])

    // 3) 同步棋子只在 projections 中出现，不写进 attached/held
    expect(full.projections.map((p) => [p.personId, p.tokenId, p.notes[0]!.note])).toEqual([['P1', 'TK_SYNC', 'N_PERSON']])
    expect(full.held.some((h) => h.holder.kind === 'embedded' && h.holder.field === 'tokens')).toBe(false)

    // 4) 切限知：公开笔记挂在 gm 地点上（含 source/table 层未剥离 gm 的情况），四处均不再暴露「秘密地窖」且计数清零
    map.setSight('limited')
    vi.spyOn(map, 'featureAnywhere').mockImplementation((k) => (k === 'spots/gm1'
      ? { layer: { id: 'spots', scene: 'S1', name: '地点', features: [] } as never, feature: { id: 'gm1', gm: true, geometry: { type: 'Point', coordinates: [20, 20] }, properties: { name: '秘密地窖', note: ['N_PUB'] } } as never }
      : null))
    const lim = collectVisiblePlacements(ui, { rosterName, books })
    expect(holderLabelOf(ui, { kind: 'feature', layer: 'missing', feature: 'pending' }, 'wait')).toBeNull()
    expect(buildMapGroups(env(lim)).flatMap((g) => g.items).some((i) => i.note === 'N_PUB')).toBe(false)
    expect(lim.held.some((h) => h.holder.kind === 'feature' && h.holder.feature === 'gm1')).toBe(false)
    expect(placesOf(ui, 'N_PUB')).toEqual([])
    const hits = searchNotes(map.visibleNotes, map.noteFolders, books, '公开线索', {
      full: false,
      primaryPlace: (note, page) => lim.byUnit.get(`${note}:${page ?? ''}`)?.[0]?.name ?? '',
    })
    expect(hits).toHaveLength(1)
    expect(hits[0]!.path).toBe('最外层')
    expect(JSON.stringify(lim.held)).not.toContain('秘密地窖')
  })

  it('先判可见再取名：即使 tableLayers 未剥离 gm 要素或原件隐藏，限知下 holderStateOf 也判 hidden 且 label 为 null', () => {
    const { map } = seedCampaign()
    map.setSight('limited')
    const ui = useNotesUi()
    const layerScene = new Map([['table.src.1', 'S1'], ['orig.src.1', 'S1']])
    // 模拟 tableLayers 仍返回含 gm: true 的要素
    vi.spyOn(map, 'featureAnywhere').mockImplementation((k) => (k === 'table.src.1/t1'
      ? { layer: { id: 'table.src.1', scene: 'S1', name: '表层', features: [] } as never, feature: { id: 't1', gm: true, geometry: { type: 'Point', coordinates: [0, 0] }, properties: { name: '绝密表项' } } as never }
      : null))
    vi.spyOn(map, 'originPlace').mockImplementation((h) => (h.kind === 'feature' && h.layer === 'orig.src.1'
      ? { name: '隐藏原件地点', category: null, rank: 0, hidden: true }
      : null))

    const stTable = holderStateOf(ui, { kind: 'feature', layer: 'table.src.1', feature: 't1' }, layerScene)
    expect(stTable).toBe('hidden')
    expect(holderLabelOf(ui, { kind: 'feature', layer: 'table.src.1', feature: 't1' }, stTable)).toBeNull()

    const stOrig = holderStateOf(ui, { kind: 'feature', layer: 'orig.src.1', feature: 'o1' }, layerScene)
    expect(stOrig).toBe('hidden')
    expect(holderLabelOf(ui, { kind: 'feature', layer: 'orig.src.1', feature: 'o1' }, stOrig)).toBeNull()
  })
})

describe('B4 登记表联动 & C2 高亮切分', () => {
  it('putMenu 动态读取登记表，holderLabelOf 调用适配器的 describe', () => {
    const { map } = seedCampaign()
    const ui = useNotesUi()
    const off = noteSubjects.register({
      id: 'quest-test',
      label: '任务',
      icon: 'flag',
      order: 99,
      putLabel: '任务（测试）…',
      groups: () => [],
      describe: (holder) => (holder.kind === 'scene' && holder.scene === 'S1' ? '任务适配器标题' : null),
    })
    try {
      expect(putMenu().some((m) => m.key === 'put:quest-test' && m.label === '任务（测试）…')).toBe(true)
      expect(holderLabelOf(ui, { kind: 'scene', scene: 'S1' }, 'ok')).toBe('白石镇')
      // 移除内置 map 匹配场景名校验：用自定义 entry 测 describe 被直接调用
      const off2 = noteSubjects.register({
        id: 'entry-test',
        label: '测试条目',
        icon: 'flag',
        order: 1,
        putLabel: '测试条目…',
        groups: () => [],
        describe: (holder) => (holder.kind === 'entry' && holder.hash === 'h_x' ? '适配器描述成功' : null),
      })
      try {
        expect(holderLabelOf(ui, { kind: 'entry', set: 'cn', prop: 'item', hash: 'h_x' }, 'ok')).toBe('适配器描述成功')
      } finally { off2() }
    } finally { off() }
    void map
  })

  it('matchPieces 不区分大小写精确切出命中区间', () => {
    expect(matchPieces('Sablewood 的 地精暗哨', '地精')).toEqual([
      { t: 'Sablewood 的 ', hit: false },
      { t: '地精', hit: true },
      { t: '暗哨', hit: false },
    ])
    expect(matchPieces('Hello WORLD', 'world')).toEqual([
      { t: 'Hello ', hit: false },
      { t: 'WORLD', hit: true },
    ])
  })
})

describe('A1 新建草稿首次保存不重建编辑器', () => {
  it('本草稿获正式 ID 时 gen 不递增且仅建 1 篇；真正切到另一篇时才递增 gen', async () => {
    const { pinia, campaign } = seedCampaign()
    const props = reactive<{ openId?: string; openPage?: string; edit?: boolean; draft?: { folder: null; top: true } }>({
      edit: true,
      draft: { folder: null, top: true },
    })
    let editorInst: ComponentInternalInstance | null = null
    type Node = { tag?: string; children: Node[] }
    const mkNode = (tag?: string): Node => ({ tag, children: [] })
    const renderer = createRenderer<Node, Node>({
      patchProp: () => undefined,
      insert: (child, parent) => { parent.children.push(child) },
      remove: (child) => { void child },
      createElement: (type) => mkNode(type),
      createText: () => mkNode('#text'),
      createComment: () => mkNode('#comment'),
      setText: () => undefined,
      setElementText: () => undefined,
      parentNode: () => null,
      nextSibling: () => null,
    })
    const host = mkNode('root')
    const app = renderer.createApp({
      render: () => h(NoteEditorPane, {
        mode: 'page',
        active: true,
        openId: props.openId,
        openPage: props.openPage,
        edit: props.edit,
        draft: props.draft,
        onOpenedNote: (id: string) => {
          props.openId = id
          props.draft = undefined
        },
      }),
    })
    app.mixin({
      created() {
        const inst = getCurrentInstance()
        if (inst?.type === NoteEditorPane) {
          editorInst = inst
          ;(inst as unknown as { render: () => null }).render = () => null
        }
      },
    })
    app.provide(ssrContextKey, { modules: new Set() })
    app.use(pinia)
    app.mount(host)
    try {
      const setup = (editorInst as unknown as { setupState: { write: (l: unknown[]) => Promise<void> | undefined; gen: number; noteId: string } }).setupState
      const genBefore = setup.gen
      const countBefore = ((campaign.workspace as unknown as { data: { map: { journal: unknown[] } } }).data.map.journal).length

      await setup.write(['首存测试正文'])
      await nextTick()
      await nextTick()

      expect(setup.noteId).toBeTruthy()
      expect(props.openId).toBe(setup.noteId)
      expect(setup.gen).toBe(genBefore)
      expect(((campaign.workspace as unknown as { data: { map: { journal: unknown[] } } }).data.map.journal).length).toBe(countBefore + 1)

      // 真正切换到另一篇笔记时才重置 gen（等待父渲染→子props→子watch flush）
      props.openId = 'N_OTHER'
      await new Promise((r) => setTimeout(r, 10))
      await nextTick()
      const instProps = (editorInst as unknown as { props: { openId?: string } }).props
      expect(instProps.openId).toBe('N_OTHER')
      expect(setup.noteId).toBe('N_OTHER')
      expect(setup.gen).toBe(genBefore + 1)
    } finally {
      app.unmount()
    }
  })
})
