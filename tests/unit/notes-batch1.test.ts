// P8-6 后笔记重构第 1 批核心纯 TS 单测：实体登记表（虚拟 quest 适配器验证）、扁平全文搜索、限知防泄密、最近打开、未整理与地图/人物 1 层分组（含同步棋子投影）。
import { describe, expect, it } from 'vitest'
import { createSubjectRegistry } from '../../src/core/notes/subject-registry'
import type { Note, NoteFolder } from '../../src/core/map/journal'
import { newToken } from '../../src/core/map/token-data'
import { buildMapGroups, buildPersonGroups, filterRecent, searchNotes, unorganizedNotes, type SubjectEnv } from '../../src/ui/notes/note-views'

const mkNote = (id: string, name: string, opts: { folder?: string | null; entries?: unknown[]; secret?: boolean; pages?: Note['pages'] } = {}): Note => ({
  id,
  name,
  folder: opts.folder ?? null,
  sort: 0,
  top: false,
  tags: [],
  pinned: false,
  group: null,
  secret: !!opts.secret,
  source: '',
  origin: null,
  filed: false,
  images: [],
  pages: opts.pages ?? [{ id: `${id}p1`, name, type: 'text', entries: opts.entries ?? [''], imported: false, src: null, exact: true, secret: false, readable: true }],
  links: [],
  text: '',
})

const mkFolder = (id: string, name: string, parent: string | null = null, note?: string): NoteFolder => ({
  id, name, parent, sort: 0, ...(note ? { note } : {}),
})

describe('实体登记表 subject-registry', () => {
  it('注册虚拟 quest 适配器后无需改笔记核心即可产出药丸、放到项与出处名', () => {
    const reg = createSubjectRegistry<{ questNames: Record<string, string> }>()
    const off = reg.register({
      id: 'quest',
      label: '任务',
      icon: 'flag',
      order: 30,
      putLabel: '任务…',
      groups: () => [{ id: 'q1', name: '营救铁匠', icon: 'flag', items: [{ key: 'k1', note: 'n1', page: null, name: '线索' }] }],
      describe: (h, env) => (h.kind === 'scene' ? env.questNames[h.scene] ?? null : null),
    })
    expect(reg.list().map((a) => a.id)).toEqual(['quest'])
    expect(reg.putMenu()).toEqual([{ key: 'put:quest', label: '任务…' }])
    expect(reg.get('quest')!.groups({ questNames: {} })[0]!.name).toBe('营救铁匠')
    expect(reg.describe({ kind: 'scene', scene: 'q1' }, { questNames: { q1: '营救铁匠' } })).toBe('营救铁匠')
    off()
    expect(reg.list()).toEqual([])
  })
})

describe('顶级笔记页纯视图计算', () => {
  const folders = [mkFolder('f1', '第1部'), mkFolder('f2', '克拉摩窝点', 'f1'), mkFolder('f3', '废弃矿坑')]
  const n1 = mkNote('n1', '地精暗哨', { folder: 'f2', entries: ['两名地精躲在灌木丛后，另有暗道。'] })
  const n2 = mkNote('n2', '地精暗哨', { folder: 'f3', entries: ['矿坑入口的哨塔。'] })
  const n3 = mkNote('n3', '铁匠日志', {
    folder: null,
    entries: ['普通段落包含线索。', { type: 'trpgSecret', entries: ['秘密段落包含地精首领真名。'] }],
  })
  const nUnorg = mkNote('n4', '随手记', { folder: null, entries: ['未整理内容'] })

  it('扁平全文搜索：标题命中排前、同名靠文件夹路径区分、限知绝不匹配秘密段', () => {
    const hitsLimited = searchNotes([n1, n2, n3], folders, new Set(), '地精', { full: false })
    expect(hitsLimited.map((h) => [h.note, h.path])).toEqual([
      ['n1', '第1部 › 克拉摩窝点'],
      ['n2', '废弃矿坑'],
    ])
    // n3 的「地精」只在秘密段里，限知绝对不能命中
    expect(hitsLimited.some((h) => h.note === 'n3')).toBe(false)
    // 全知下可命中 n3 的正文，且排在标题命中之后
    const hitsFull = searchNotes([n1, n2, n3], folders, new Set(), '地精', { full: true })
    expect(hitsFull.map((h) => [h.note, h.by])).toEqual([
      ['n1', 'name'],
      ['n2', 'name'],
      ['n3', 'text'],
    ])
  })

  it('未整理只列根目录且未挂接的零散笔记', () => {
    const out = unorganizedNotes([n1, n3, nUnorg], folders, new Set(['n3']), new Set())
    expect(out.map((x) => x.note)).toEqual(['n4'])
  })

  it('最近打开最多 5 篇，切限知立刻过滤隐藏篇', () => {
    const visible = new Map([[n1.id, n1], [n2.id, n2]])
    const got = filterRecent([
      { note: 'secret-id', page: null },
      { note: 'n1', page: null },
      { note: 'n2', page: null },
    ], visible)
    expect(got.map((x) => x.note)).toEqual(['n1', 'n2'])
  })

  it('按关联 1 层分组：当前地图置顶、多图钉独立、同步棋子只作投影标人物名、人物按队伍→NPC→敌人排序', () => {
    const tokSync = newToken({ id: 'tk1', name: '爱丽丝', x: 0, y: 0, flags: { personId: 'p1' } })
    const env: SubjectEnv = {
      scenes: [
        { _id: 's1', name: '凡达林', tokens: [] },
        { _id: 's2', name: '克拉摩窝点', tokens: [tokSync] },
      ],
      currentSceneId: 's2',
      visibleById: new Map([[n1.id, n1], [n2.id, n2], [n3.id, n3]]),
      books: new Set(),
      held: [{ holder: { kind: 'scene', scene: 's1' }, notes: [{ note: 'n2', page: null }] }],
      pins: [
        { scene: 's2', pin: 'pinA', note: 'n1', page: null, name: '东门图钉' },
        { scene: 's2', pin: 'pinB', note: 'n1', page: null, name: '西门图钉' },
      ],
      sceneOf: () => null,
      thingName: () => '',
      roster: [
        { id: 'e1', name: '克劳格', category: 'enemy' },
        { id: 'p1', name: '爱丽丝', category: 'party' },
        { id: 'npc1', name: '铁匠', category: 'npc' },
      ],
      projections: [{ scene: 's2', tokenId: 'tk1', personId: 'p1', personName: '爱丽丝', notes: [{ note: 'n3', page: null }] }],
      actorUnitsOf: (aid) => (aid === 'p1' ? [{ note: 'n3', page: null }] : aid === 'e1' ? [{ note: 'n2', page: null }] : []),
    }
    const maps = buildMapGroups(env)
    expect(maps.map((g) => [g.id, !!g.pinTop])).toEqual([['s2', true], ['s1', false]])
    expect(maps[0]!.items.map((x) => [x.note, x.badge, x.pins?.ids, x.projected?.personName])).toEqual([
      ['n1', '东门图钉', ['pinA'], undefined],
      ['n1', '西门图钉', ['pinB'], undefined],
      ['n3', '爱丽丝 · 棋子', undefined, '爱丽丝'],
    ])
    const people = buildPersonGroups(env)
    expect(people.map((g) => g.id)).toEqual(['p1', 'e1'])
  })
})
