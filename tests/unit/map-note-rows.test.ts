// 左栏【笔记】的行（稿 §5.3）：几组怎么摆、哪几篇出现在「我的文件夹」、灰字、搜索。期望照稿手写。
import { describe, expect, it } from 'vitest'
import { readNoteFolders, readNotes } from '../../src/core/map/journal'
import { chainTo, flatRows, folds, noteModel, type NoteModelInput, type NoteTreeRow } from '../../src/core/map/note-rows'
import type { PlaceNode, PlacedNote } from '../../src/core/map/note-places'

type Row = Record<string, unknown>
const F = 'trpg-assistant', T = { manual: true }
const page = (id: string, text = '', mine: Row = {}): Row => ({ _id: id, name: id, type: 'text', flags: { [F]: { entries: [text], ...mine } } })
const note = (id: string, text = '', folder: string | null = null, mine: Row = {}, sort = 0): Row => ({ _id: id, name: id, folder, sort, pages: [page(`${id}p`, text)], flags: { [F]: { ...T, ...mine } } })
const folder = (id: string, up: string | null = null, sort = 0): Row => ({ _id: id, name: id, type: 'JournalEntry', folder: up, sort })
const SPOT = (n: string): PlacedNote['via'] => ({ kind: 'feature', layer: 'L', feature: n }), PIN: PlacedNote['via'] = { kind: 'pin', scene: 'S', pin: 'x' }
const at = (kind: PlaceNode['kind'], name: string, notes: PlacedNote[], kids: PlaceNode[] = []): PlaceNode => ({ kind, key: name, name, notes, kids, count: 0 })
const put = (n: string, via: PlacedNote['via'], p: string | null = null): PlacedNote => ({ note: n, page: p, via })
const journal = [
  note('仆人宿舍'), note('敲门暗号', '会惊动旧塔上的哨兵。'), note('哨兵'), note('蜡是新的', '', '伏笔'), note('杜兰小传', '', '人物'), note('开团准备', '先读一遍旧塔那张图。', null, {}, 200), note('自己放最外', '', null, { top: true }, 100), note('秘闻', '旧塔', null, { secret: true, tags: ['旧塔'] }, 300),
  { ...note('名册', '', '人物'), pages: [page('白班'), page('夜班', '旧塔下面')] },
]
const folders = [folder('人物', null, 200), folder('伏笔', null, 100), folder('空的', '伏笔')]
const maps = [at('atlas', '剑湾', [], [at('scene', '北地', [], [at('area', '公国', [], [at('spot', '白石村', [put('仆人宿舍', SPOT('村')), put('敲门暗号', SPOT('村'))]), at('spot', '河口', [put('仆人宿舍', SPOT('河'))])]), at('scene', '旧塔', [put('哨兵', PIN), put('自己放最外', { kind: 'scene', scene: 'T' })])])])]
const input = (more: Partial<NoteModelInput> = {}, sight?: 'limited'): NoteModelInput => ({ groups: { maps, people: [], items: [], entries: [] }, notes: readNotes(journal, sight ? { sight } : {}), folders: readNoteFolders(folders), books: new Set(['名册']), placed: new Set(['仆人宿舍', '敲门暗号', '哨兵', '自己放最外']), order: 'manual', limited: !!sight, ...more })
const draw = (l: NoteTreeRow[]): string[] => l.map((r) => `${'  '.repeat(r.depth)}${r.open === undefined ? '-' : r.open ? '▾' : '▸'} ${r.name}${r.count === undefined ? '' : ` ${r.count}`}${r.hint ? `（${r.hint}）` : ''}${r.dim ? ' 灰' : ''}${r.line ? ` ｜${r.line.text}` : ''}`)
const all = (i: NoteModelInput, q = ''): string[] => draw(flatRows(noteModel(i).roots, { open: () => true, query: q, notes: new Map(i.notes.map((n) => [n.id, n])) }))

it('几组怎么摆：没有笔记的组不出；在地点上写的不进我的文件夹，自己放最外层的两边都在；好几页的日志是文件夹', () => {
  expect(all(input())).toEqual([
    '▾ 地图上的笔记 4', '  ▾ 剑湾 4', '    ▾ 北地 4', '      ▾ 公国 2', '        ▾ 白石村 2', '          - 仆人宿舍（另有 1 处）', '          - 敲门暗号', '        ▾ 河口 1', '          - 仆人宿舍（另有 1 处）', '      ▾ 旧塔 2', '        - 哨兵（图钉）', '        - 自己放最外',
    '▾ 我的文件夹 7', '  ▾ 伏笔 1', '    ▾ 空的 0', '    - 蜡是新的', '  ▾ 人物 3', '    ▾ 名册 2', '      - 白班', '      - 夜班', '    - 杜兰小传', '  - 自己放最外（旧塔）', '  - 开团准备', '  - 秘闻',
  ])
})
it('灰字：放在一处写名字，几处写等几处；两处都是同一篇选中的样子', () => {
  const m = noteModel(input({ notes: readNotes([note('仆人宿舍', '', '伏笔')]), placed: new Set(['仆人宿舍']) })), l = flatRows(m.roots, { open: () => true, unit: '仆人宿舍|' }); expect(l.filter((r) => r.current).map((r) => [r.path, r.hint])).toEqual([['地图上的笔记 › 剑湾 › 北地 › 公国 › 白石村 › 仆人宿舍', '另有 1 处'], ['地图上的笔记 › 剑湾 › 北地 › 公国 › 河口 › 仆人宿舍', '另有 1 处'], ['我的文件夹 › 伏笔 › 仆人宿舍', '白石村 等 2 处']])
})
it('限知：秘密的没有，数字也不算；一篇都看不见的文件夹整个不列', () => { const l = all(input({}, 'limited')); expect(l.some((x) => x.includes('秘闻') || x.includes('空的'))).toBe(false); expect(l).toContain('▾ 我的文件夹 6') })
it('锁和读不出', () => { const m = noteModel(input({ notes: readNotes([note('秘闻', '', null, { secret: true }), { ...note('坏'), pages: [{ _id: 'q', name: '坏', type: 'text' }] }]), folders: [] })), k = m.roots.at(-1)!.kids; expect(k.map((x) => [x.name, x.icon, x.bad])).toEqual([['坏', 'file-text', true], ['秘闻', 'lock', false]]) })
describe('搜索', () => {
  it('标题、正文、标签、地点名；只留搜到的和上级；搜到地点，下面的全留着；正文中了带那一句', () => {
    expect(all(input(), '旧塔')).toEqual([
      '▾ 地图上的笔记 灰', '  ▾ 剑湾 灰', '    ▾ 北地 灰', '      ▾ 公国 灰', '        ▾ 白石村 灰', '          - 敲门暗号 ｜会惊动旧塔上的哨兵。', '      ▾ 旧塔 2', '        - 哨兵（图钉）', '        - 自己放最外',
      '▾ 我的文件夹 灰', '  ▾ 人物 灰', '    ▾ 名册 灰', '      - 夜班 ｜旧塔下面', '  - 开团准备 ｜先读一遍旧塔那张图。', '  - 秘闻',
    ])
  })
  it('文件夹名中了，里面的全留着；名字里标的是那几个字；没搜到是空的', () => { expect(all(input(), '伏笔')).toEqual(['▾ 我的文件夹 灰', '  ▾ 伏笔 1', '    ▾ 空的 0', '    - 蜡是新的']); const m = noteModel(input()); expect(flatRows(m.roots, { open: () => true, query: '宿舍' }).find((r) => r.leaf)!.hits).toEqual([[2, 4]]); expect(all(input(), '没有这个')).toEqual([]) })
  it('搜的时候收起一层，下面的不列', () => expect(flatRows(noteModel(input()).roots, { open: (n) => n.name !== '人物', query: '杜兰' }).map((r) => r.name)).toEqual(['我的文件夹', '人物']))
})
it('按名字排只管看；上级绕成一圈的文件夹当最外层，不丢', () => {
  expect(noteModel(input({ order: 'name' })).roots.at(-1)!.kids.map((k) => k.name)).toEqual(['伏笔', '人物', '开团准备', '秘闻', '自己放最外']); expect(noteModel(input({ folders: readNoteFolders([folder('甲', '乙'), folder('乙', '甲')]), notes: [] })).roots.at(-1)!.kids.map((k) => k.name)).toEqual(['甲', '乙'])
})
it('能展开的行；走到一行要经过哪几级', () => { const m = noteModel(input()); expect(folds(m.roots).map((n) => n.name)).toEqual(['地图上的笔记', '剑湾', '北地', '公国', '白石村', '河口', '旧塔', '我的文件夹', '伏笔', '人物', '名册']); expect(chainTo(m.roots, (n) => n.name === '河口')!.above.map((n) => n.name)).toEqual(['地图上的笔记', '剑湾', '北地', '公国']) })

describe('一栋建筑一行（稿 §10.9）', () => {
  const spot = (notes: PlacedNote[]): Partial<NoteModelInput> => ({ groups: { maps: [at('scene', '城', [], [at('spot', '听雨楼', notes)])], people: [], items: [], entries: [] }, notes: readNotes([note('听雨楼', '掌故'), note('宅邸', '看守赵一'), note('手记')]), folders: [], books: new Set(), placed: new Set(['听雨楼', '宅邸', '手记']), original: (n) => n !== '手记', data: (n) => n.id !== '手记' })
  const two = [put('听雨楼', SPOT('楼')), put('宅邸', SPOT('楼'))]
  it('说明和表里那一行合成一行，写地点名，不写表名；两篇都搜得到', () => {
    expect(all(input(spot(two)))).toEqual(['▾ 地图上的笔记 2', '  ▾ 城 2', '    - 听雨楼', '▾ 我的文件夹 0'])
    expect(all(input(spot(two)), '赵一')).toEqual(['▾ 地图上的笔记 灰', '  ▾ 城 灰', '    - 听雨楼 ｜看守赵一'])
  })
  it('只有表里那一行也写地点名；另有自己写的笔记时，照资料出的仍只占一行', () => {
    expect(all(input(spot([put('宅邸', SPOT('楼'))])))).toContain('    - 听雨楼')
    expect(all(input(spot([...two, put('手记', SPOT('楼'))])))).toEqual(['▾ 地图上的笔记 3', '  ▾ 城 3', '    ▾ 听雨楼 3', '      - 听雨楼', '      - 手记', '▾ 我的文件夹 0'])
  })
})
