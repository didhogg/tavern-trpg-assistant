import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc, inlineText, readsBack, type DocNode, type NoteDoc } from '../../src/core/map/note-doc'
import { dropLinks, fvttTarget, linksIn, mapLinks, parseTarget, readFvtt, targetString, type TrpgTarget } from '../../src/core/map/note-tags'
import { rekeyLayerRefs, rekeyRefs } from '../../src/core/map/feature-keys'
import { imageEntry, imagesInEntries, readRefImages } from '../../src/core/map/ref-images'
import { defaultSourceFolder, findFolderPath, newNoteData, pageHit, readNotes, sourceFolderPlan, textHit, type SourceFolderRule } from '../../src/core/map/journal'
import { readLayers } from '../../src/core/map/layers'

const F_DOC = { type: 'doc' as const }
const round = (e: unknown[]) => docToEntries(entriesToDoc(e))
const T = (text: string, ...marks: string[]): DocNode => ({ type: 'text', text, ...(marks.length ? { marks: marks.map((type) => ({ type })) } : {}) })
const P = (...content: DocNode[]): DocNode => ({ type: 'paragraph', ...(content.length ? { content } : {}) })
const doc = (...content: DocNode[]): NoteDoc => ({ ...F_DOC, content })
const pill = (raw: string, text: string | null = null): DocNode => ({ type: 'pill', attrs: { raw, text } })
/** 存一遍、读一遍，和屏幕上一样。 */
const keeps = (d: NoteDoc): unknown[] => { const e = docToEntries(d); expect(readsBack(d, e)).toBe(true); return e }

describe('笔记正文 ⇄ 编辑器文档（无损）', () => {
  const samples: unknown[][] = [
    [''],
    ['老板左腿微跛，柜台下藏着 {@area 隐蔽活板门|L1/a}（{@dc 14}）。', '有 {@b 粗体 {@dice 1d6} 字} 和 {@i 斜体}。'],
    [{ type: 'entries', name: '地下室', entries: ['甲', { type: 'entries', name: '暗门', entries: ['乙', { type: 'list', items: ['一', '二 {@dice 2d6}'] }] }] }],
    [{ type: 'table', caption: 'd6', colLabels: ['d6', '事件'], rows: [['1-3', '卫兵'], ['4-6', '老鼠']] }, imageEntry({ src: 'trpg-asset/x', title: '草图' })],
    [{ type: 'list', style: 'list-hang', items: ['挂'] }],
    [{ type: 'entries', name: 'A', entries: [{ type: 'entries', name: 'B', entries: [{ type: 'entries', name: 'C', entries: ['深'] }] }] }],
    [{ type: 'list', items: ['甲', { type: 'list', style: 'list-decimal', items: ['一', { type: 'list', items: ['深'] }, '二'] }, '乙'] }],
    [{ type: 'quote', entries: ['引文'] }, { type: 'inset', entries: ['x', { type: 'list', items: ['y'] }] }, { type: 'insetReadaloud', entries: ['念'] }, { type: 'hr' }],
    ['他{@trpgSecret 就是{@b 报信}的 {@dice 2d6}}人', '{@u 下划}{@s 删}'],
    [{ type: 'statblock', prop: 'monster', hash: 'goblin_mm', source: 'MM', name: 'Goblin', displayName: '地精', collapsed: true }, { type: 'trpgCard', ref: 'trpg:person/p1', name: '杜兰', view: 'full' }],
    [{ type: 'trpgText', runs: [{ t: 'a{b', m: ['b'] }, { t: '灰|桥', to: 'trpg:feature/L1/a' }, { raw: '{@dice 2d6}' }] }],
    [{ type: 'table', colLabels: ['a'], rows: [[{ type: 'cell', entry: { type: 'trpgText', runs: [{ t: 'x}y', m: ['b'] }] } }]] }],
  ]
  it.each(samples.map((s, i) => [i, s]))('样本 %i 转过去再转回来一字不差', (_i, s) => { expect(round(s as unknown[])).toEqual(s) })
  it('没动过的几条照抄原来那几条，只有动过的那一条重新写（作者的附加字段、别的写法都不丢）', () => {
    const base = ['开头', { type: 'entries', name: '小节', entries: ['里面'] }, '小节后面的顶层字', { type: 'entries', name: '带样式', style: 'x', id: '0a1', entries: ['原样'] }, '{@i {@b 嵌套反着}}', '没配平的 {@b 括号', { type: 'section', name: '章', entries: ['字'] }, { type: 'statblockInline', name: '认不出' }]
    const d = entriesToDoc(base)
    expect(docToEntries(d, base)).toEqual(base)
    const next = { ...d, content: d.content.map((n, i) => (i === 0 ? P(T('改了')) : n)) }
    expect(docToEntries(next, base)).toEqual(['改了', ...base.slice(1)])
    const last = { ...d, content: [...d.content, P(T('新的一段'))] }
    expect(docToEntries(last, base)).toEqual([...base, '新的一段'])
  })
  it('块在最下面、最上面时编辑器垫的空行不算正文；原来就有的（哪怕在小标题底下）照留', () => {
    const hr = { type: 'horizontalRule' }
    expect(docToEntries(doc(P(), hr, P()), [{ type: 'hr' }])).toEqual([{ type: 'hr' }])
    expect(docToEntries(doc(P(T('字')), hr, P()), [''])).toEqual(['字', { type: 'hr' }])
    const base = [{ type: 'entries', name: '床位', entries: ['字', { type: 'list', items: ['点'] }, ''] }]
    expect(docToEntries(entriesToDoc(base), base)).toEqual(base)
    expect(docToEntries(entriesToDoc(['', { type: 'hr' }]), ['', { type: 'hr' }])).toEqual(['', { type: 'hr' }])
  })
  it('常见写法展开成编辑器节点：大标题 / 小标题 / 列表 / 药丸 / 粗斜体', () => {
    const d = entriesToDoc(samples[2]!)
    expect(d.content.map((n) => n.type === 'heading' ? `h${n.attrs!.level}` : n.type)).toEqual(['h1', 'paragraph', 'h2', 'paragraph', 'bulletList'])
    const p = entriesToDoc(samples[1]!).content[1]!
    expect(p.content!.map((n) => (n.type === 'pill' ? n.attrs!.raw : [n.text, n.marks?.map((m) => m.type).join('+') ?? '']))).toEqual([['有 ', ''], ['粗体 ', 'bold'], '{@dice 1d6}', [' 字', 'bold'], [' 和 ', ''], ['斜体', 'italic'], ['。', '']])
    expect(inlineText(p.content)).toBe(samples[1]![1])
  })
  it('编辑器里新加的大标题收走后面的段落；小标题进当前小节；没有大标题的小标题照作者的写法套一层没名字的', () => {
    const H = (level: number, t: string): DocNode => ({ type: 'heading', attrs: { level, depth: null, meta: null }, content: [T(t)] })
    expect(docToEntries(doc(P(T('前言')), H(1, '一'), P(T('a')), H(2, '一.1'), P()))).toEqual(['前言', { type: 'entries', name: '一', entries: ['a', { type: 'entries', name: '一.1', entries: [''] }] }])
    const only = doc(H(2, '小'), P(T('字')))
    expect(keeps(only)).toEqual([{ type: 'entries', entries: [{ type: 'entries', name: '小', entries: ['字'] }] }])
    keeps(doc({ type: 'heading', attrs: { level: 1, depth: null, meta: null } }, P(T('空标题下面的字')))) // 刚点了标题还没打字
  })
  it('「DC 15 察觉」屏幕上是一颗，存成两个标签', () => {
    const d = entriesToDoc(['{@dc 15} {@skill Perception||察觉} 能看出来。{@dc 13} {@actSave dex}'])
    expect(d.content[0]!.content!.filter((n) => n.type === 'pill').map((n) => n.attrs!.raw)).toEqual(['{@dc 15} {@skill Perception||察觉}', '{@dc 13} {@actSave dex}'])
    expect(keeps(d)).toEqual(['{@dc 15} {@skill Perception||察觉} 能看出来。{@dc 13} {@actSave dex}'])
  })
})

describe('撞记号的符号（{ } |）：存一遍读一遍，和打的一样', () => {
  const cases: Array<[string, DocNode[]]> = [
    ['粗体里有右花括号', [T('前 '), T('a}b', 'bold'), T(' 后')]],
    ['粗体里有左花括号', [T('a{b', 'bold'), T(' 后')]],
    ['斜体、秘密套着，里面有成对的', [T('{x}', 'secret', 'italic'), T('|')]],
    ['手打一段记号', [T('{@b 粗}')]],
    ['手打半截记号，后面跟真粗体', [T('{@b '), T('粗', 'bold')]],
    ['普通字里的三种符号', [T('a{b|c}d')]],
    ['名字里有符号', [pill('{@link 灰｜桥｝|trpg:person/p}', '灰|桥}')]],
    ['换行夹在粗体里', [T('一', 'bold'), { type: 'hardBreak', marks: [{ type: 'bold' }] }, T('二}', 'bold')]],
    ['手打的药丸写法', [T('掷 {@dice 2d6} 看')]],
  ]
  it.each(cases)('%s', (_n, nodes) => {
    keeps(doc(P(...nodes)))
    keeps(doc({ type: 'bulletList', content: [{ type: 'listItem', content: [P(...nodes)] }] }))
    keeps(doc({ type: 'table', attrs: { caption: null, meta: null }, content: [{ type: 'tableRow', content: [{ type: 'tableHeader', attrs: { colStyle: null }, content: [P(T('头'))] }] }, { type: 'tableRow', content: [{ type: 'tableCell', attrs: { colStyle: null }, content: [P(...nodes)] }] }] }))
    keeps(doc({ type: 'quote', attrs: { kind: 'quote', by: null, meta: null }, content: [P(...nodes)] }))
  })
  it('没撞的不换写法：存着的就是作者的写法', () => {
    expect(docToEntries(doc(P(T('普通 '), T('粗', 'bold'))))).toEqual(['普通 {@b 粗}'])
    expect(docToEntries(doc(P(T('a}b', 'bold'))))).toEqual([{ type: 'trpgText', runs: [{ t: 'a}b', m: ['b'] }] }])
  })
  it('标题里撞了的换成全角', () => {
    const e = docToEntries(doc({ type: 'heading', attrs: { level: 1, depth: null, meta: null }, content: [T('{@b 坏}')] }, P(T('字'))))
    expect(e).toEqual([{ type: 'entries', name: '｛@b 坏｝', entries: ['字'] }])
  })
})

describe('链接的去处', () => {
  it('图上的物件、标题、地点、地图、只有 Foundry 才有的：写出去读回来一样，编号里有怪符号也不撞', () => {
    const all: TrpgTarget[] = [{ kind: 'embedded', scene: 'S/1', field: 'tiles', id: 'a|b}' }, { kind: 'heading', note: 'N', page: 'P', heading: '床位 {x}|y' }, { kind: 'feature', layer: 'L 1', feature: 'a/b' }, { kind: 'scene', scene: 'S' }, { kind: 'feature', layer: 'ext:包/x', feature: '' }]
    for (const t of all) { expect(parseTarget(targetString(t))).toEqual(t); expect(targetString(t)).not.toMatch(/[|{}]/) }
    expect(readFvtt(fvttTarget('@UUID[Macro.abc]{点 | 我}'))).toBe('@UUID[Macro.abc]{点 | 我}')
  })
  it('卡片和保底块里的去处也认：改号、去掉、数数', () => {
    const e = ['见 {@link 甲|trpg:note/A}', { type: 'trpgCard', ref: 'trpg:note/A/p', name: '甲', view: 'card' }, { type: 'trpgText', runs: [{ t: '}', to: 'trpg:note/A' }] }]
    expect(linksIn(e)).toHaveLength(3)
    const moved = mapLinks(e, (t) => (t.kind === 'note' ? { ...t, note: 'B' } : undefined))
    expect(JSON.stringify(moved)).not.toContain('note/A')
    expect(dropLinks(e, () => true)).toEqual(['见 ', { type: 'trpgText', runs: [] }])
  })
  it('整层换编号、换图：放成卡片的地点和图上的物件跟着换', () => {
    const block = { journal: [{ pages: [{ flags: { 'trpg-assistant': { entries: [{ type: 'trpgCard', ref: 'trpg:feature/L1/a', name: '塔', view: 'card' }, '{@link 桌|trpg:embedded/S1/tiles/t} {@area 塔|L1/a}'] } } }] }] }
    const s = JSON.stringify(rekeyRefs(rekeyLayerRefs(block, new Map([['L1', 'L2']])), [['scene:S1', 'scene:S2']]))
    expect(s).toContain('trpg:feature/L2/a'); expect(s).toContain('trpg:embedded/S2/tiles/t'); expect(s).toContain('{@area 塔|L2/a}')
  })
})

describe('参考图', () => {
  it('读不懂的那一项跳过；正文里的图能找出来', () => {
    expect(readRefImages([{ src: 'u1' }, { bad: 1 }, { src: 'u2', title: '新' }])).toEqual([{ src: 'u1' }, { src: 'u2', title: '新' }])
    expect(imagesInEntries([{ type: 'entries', name: 'x', entries: [imageEntry({ src: 'trpg-asset/a' })] }])).toEqual([{ src: 'trpg-asset/a' }])
  })
})

describe('来源文件夹', () => {
  const F = 'trpg-assistant'
  const layers = readLayers({ layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', data: { type: 'FeatureCollection', features: [] } }] }).layers
  const src = (id: string, extra: Record<string, unknown> = {}) => ({ ...newNoteData(id, `${id}p`, id), flags: { [F]: { origin: JSON.stringify(['L1', 'a']), source: '包', ...extra } } })
  it('没归过档的来源笔记 → 和地图同名的文件夹；手写、已在文件夹、归过的不动；体系规则在前', () => {
    const notes = readNotes([src('A'), src('B', { filed: true }), { ...src('C'), folder: 'F1' }, newNoteData('M', 'Mp', '手写')])
    expect(sourceFolderPlan(notes, layers, () => '深水城', [])).toEqual([{ id: 'A', path: ['深水城'] }])
    const adventure: SourceFolderRule = (o) => (o.note.source === '包' ? ['失落矿坑', '第一章'] : null)
    expect(sourceFolderPlan(notes, layers, () => '深水城', [adventure])[0]!.path).toEqual(['失落矿坑', '第一章'])
    expect(defaultSourceFolder({ note: notes[0]!, layer: null, featureId: null, sceneName: '' })).toEqual(['包'])
  })
  it('按名字一级级找已有文件夹', () => {
    const folders = [{ id: 'f1', name: '失落矿坑', parent: null, sort: 0 }]
    expect(findFolderPath(folders, ['失落矿坑', '第一章'])).toEqual({ parent: 'f1', missing: ['第一章'] })
  })
})

describe('5E：表格、清单、秘密段往返无损', () => {
  const table = { type: 'table', caption: '价目', colLabels: ['物品', '价格'], colStyles: ['col-6', 'col-6 text-right'], rows: [['麦酒', '4 铜'], ['烤肉', '1 银']] }
  it('简单表格进编辑器是 table（第一行表头），存回去一字不差；只写骰点的格子也是能改的表', () => {
    const doc = entriesToDoc([table])
    expect(doc.content[0]!.type).toBe('table')
    expect(docToEntries(doc)).toEqual([table])
    const odd = { type: 'table', colLabels: ['a'], rows: [[{ type: 'cell', roll: { min: 1 } }]] }
    expect(entriesToDoc([odd]).content[0]!.type).toBe('table')
    expect(docToEntries(entriesToDoc([odd]))).toEqual([odd])
  })
  it('秘密段里再放清单和表格；清单勾选状态跟项走', () => {
    const e = [{ type: 'trpgSecret', entries: ['暗门', { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '撬锁', checked: true }, { type: 'item', entry: '搜身', checked: false }] }, table] }]
    const doc = entriesToDoc(e)
    expect(doc.content[0]!.type).toBe('secretBlock')
    expect(docToEntries(doc)).toEqual(e)
  })
})

describe('搜索中在哪（单元 2 §2.3）', () => {
  it('正文：前后各留 12 个字，换行当空格，不分大小写，位置对得上', () => {
    const text = '一二三四五六七八九十甲乙丙丁\n戊Goblin己庚辛', h = textHit(text, 'goblin')!
    expect(h).toEqual({ before: '…五六七八九十甲乙丙丁 戊', hit: 'Goblin', after: '己庚辛', index: text.indexOf('Goblin') }); expect(textHit('短', '短')).toEqual({ before: '', hit: '短', after: '', index: 0 }); expect(textHit('a', 'b')).toBeNull(); expect(textHit('x(1)*', '(1)*')!.hit).toBe('(1)*'); expect(textHit('字', ' ')).toBeNull()
  })
  it('名字、以前打的标签、正文，先中哪样说哪样；好几页的日志看的是页名', () => {
    const n = { name: '守卫名册', tags: ['秘闻'] }, p = { name: '夜班', entries: ['老汤姆在这里'] }
    expect(pageHit(n, p, '守卫')).toEqual({ by: 'name' }); expect(pageHit(n, p, '守卫', true)).toBeNull(); expect(pageHit(n, p, '夜', true)).toEqual({ by: 'name' }); expect(pageHit(n, p, '秘闻')).toEqual({ by: 'tag' }); expect(pageHit(n, p, '汤姆')!.text).toMatchObject({ before: '老', hit: '汤姆', after: '在这里' })
  })
})

describe('提示框的名字、引文是谁说的：没有单独的格子', () => {
  const base = [{ type: 'inset', name: '夜里', page: 12, entries: ['别点灯。'] }, { type: 'quote', entries: ['她不喝酒。'], by: '侄女' }, '后面一段']
  const lines = (n: DocNode | undefined): string[] => (n?.content ?? []).map((p) => (p.content ?? []).map((t) => t.text ?? '').join(''))
  it('读进来是框里的字：名字 = 加粗的第一行，谁说的 = 最后一行', () => {
    const d = entriesToDoc(base)
    expect([lines(d.content[0]), lines(d.content[1])]).toEqual([['夜里', '别点灯。'], ['她不喝酒。', '—— 侄女']])
    expect(d.content[0]!.content![0]!.content![0]!.marks).toEqual([{ type: 'bold' }])
  })
  it('打开不改、改别的一段：这两块逐字相同；改了那一块才按屏幕上的字存，字都在', () => {
    const d = entriesToDoc(base)
    expect(JSON.stringify(docToEntries(d, base))).toBe(JSON.stringify(base))
    d.content[2]!.content![0]!.text = '后面一段改了'
    expect(JSON.stringify(docToEntries(d, base))).toBe(JSON.stringify([base[0], base[1], '后面一段改了']))
    d.content[0]!.content![1]!.content![0]!.text = '别点灯！'; d.content[1]!.content![0]!.content![0]!.text = '她滴酒不沾。'
    const next = docToEntries(d, base)
    expect(next.slice(0, 2)).toEqual([{ type: 'inset', page: 12, entries: ['{@b 夜里}', '别点灯！'] }, { type: 'quote', entries: ['她滴酒不沾。', '—— 侄女'] }])
    expect(readsBack(d, next, base)).toBe(true)
  })
})
