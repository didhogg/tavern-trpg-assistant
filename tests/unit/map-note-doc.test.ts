import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc, inlineText, inlineNodesOf, type NoteDoc } from '../../src/core/map/note-doc'
import { imageEntry, imagesInEntries, mergeRefImages, readRefImages } from '../../src/core/map/ref-images'
import { defaultSourceFolder, findFolderPath, newNoteData, readNotes, sourceFolderPlan, type SourceFolderRule } from '../../src/core/map/journal'
import { readLayers } from '../../src/core/map/layers'

const round = (e: unknown[]) => docToEntries(entriesToDoc(e))

describe('笔记正文 ⇄ 编辑器文档（无损）', () => {
  const samples: unknown[][] = [
    [''],
    ['老板左腿微跛，柜台下藏着 {@area 隐蔽活板门|L1/a}（{@dc 14}）。', '有 {@b 粗体 {@dice 1d6} 字} 和 {@i 斜体}。'],
    [{ type: 'entries', name: '地下室', entries: ['甲', { type: 'entries', name: '暗门', entries: ['乙', { type: 'list', items: ['一', '二 {@dice 2d6}'] }] }] }],
    ['开头', { type: 'entries', name: '小节', entries: ['里面'] }, '小节后面的顶层字'],
    [{ type: 'table', caption: 'd6', colLabels: ['d6', '事件'], rows: [['1-3', '卫兵'], ['4-6', '老鼠']] }, imageEntry({ src: 'trpg-asset/x', title: '草图' })],
    [{ type: 'entries', name: '带样式', style: 'x', entries: ['原样'] }, { type: 'list', style: 'list-hang', items: ['挂'] }],
    ['{@i {@b 嵌套反着}}', '没配平的 {@b 括号', { type: 'inset', name: '框', entries: ['x'] }],
    [{ type: 'entries', name: 'A', entries: [{ type: 'entries', name: 'B', entries: [{ type: 'entries', name: 'C', entries: ['深'] }] }] }],
  ]
  it.each(samples.map((s, i) => [i, s]))('样本 %i 转过去再转回来一字不差', (_i, s) => { expect(round(s as unknown[])).toEqual(s) })
  it('常见写法展开成编辑器节点：大标题 / 小标题 / 列表 / 药丸 / 粗斜体', () => {
    const d = entriesToDoc(samples[2]!)
    expect(d.content.map((n) => n.type === 'heading' ? `h${n.attrs.level}` : n.type)).toEqual(['h1', 'paragraph', 'h2', 'paragraph', 'bulletList'])
    const p = entriesToDoc(samples[1]!).content[1]!
    expect(p.type === 'paragraph' && p.content!.map((n) => (n.type === 'tagPill' ? n.attrs.raw : [n.text, n.marks?.map((m) => m.type).join('+') ?? '']))).toEqual([['有 ', ''], ['粗体 ', 'bold'], '{@dice 1d6}', [' 字', 'bold'], [' 和 ', ''], ['斜体', 'italic'], ['。', '']])
    expect(inlineText((p as { content?: never[] }).content)).toBe(samples[1]![1])
  })
  it('顶层小节后面跟着顶层字：不展开小节（保证存回去不变）', () => {
    const d = entriesToDoc(samples[3]!)
    expect(d.content.some((n) => n.type === 'heading')).toBe(false)
  })
  it('编辑器里新加的大标题收走后面的段落；小标题进当前小节', () => {
    const doc: NoteDoc = { type: 'doc', content: [
      { type: 'paragraph', content: inlineNodesOf('前言') },
      { type: 'heading', attrs: { level: 1 }, content: inlineNodesOf('一') },
      { type: 'paragraph', content: inlineNodesOf('a') },
      { type: 'heading', attrs: { level: 2 }, content: inlineNodesOf('一.1') },
      { type: 'paragraph' },
    ] }
    expect(docToEntries(doc)).toEqual(['前言', { type: 'entries', name: '一', entries: ['a', { type: 'entries', name: '一.1', entries: [''] }] }])
  })
})

describe('参考图', () => {
  it('同一张图只留一份；正文里的图能找出来', () => {
    const a = mergeRefImages(readRefImages([{ src: 'u1' }, { bad: 1 }]), [{ src: 'u1', title: '重复' }, { src: 'u2', title: '新' }])
    expect(a).toEqual([{ src: 'u1' }, { src: 'u2', title: '新' }])
    expect(imagesInEntries([{ type: 'entries', name: 'x', entries: [imageEntry({ src: 'trpg-asset/a' })] }])).toEqual([{ src: 'trpg-asset/a' }])
  })
})

describe('来源文件夹', () => {
  const F = 'trpg-assistant'
  const layers = readLayers({ layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', data: { type: 'FeatureCollection', features: [] } }] }).layers
  const src = (id: string, extra: Record<string, unknown> = {}) => ({ ...newNoteData(id, `${id}p`, id), flags: { [F]: { origin: JSON.stringify(['L1', 'a']), source: '包', ...extra } } })
  it('没归过档的来源笔记 → 「来源 · 地图名」；手写、已在文件夹、归过的不动；体系规则在前', () => {
    const notes = readNotes([src('A'), src('B', { filed: true }), { ...src('C'), folder: 'F1' }, newNoteData('M', 'Mp', '手写')])
    expect(sourceFolderPlan(notes, layers, () => '深水城', [])).toEqual([{ id: 'A', path: ['来源 · 深水城'] }])
    const adventure: SourceFolderRule = (o) => (o.note.source === '包' ? ['失落矿坑', '第一章'] : null)
    expect(sourceFolderPlan(notes, layers, () => '深水城', [adventure])[0]!.path).toEqual(['失落矿坑', '第一章'])
    expect(defaultSourceFolder({ note: notes[0]!, layer: null, featureId: null, sceneName: '' })).toEqual(['来源 · 包'])
  })
  it('按名字一级级找已有文件夹', () => {
    const folders = [{ id: 'f1', name: '失落矿坑', parent: null, sort: 0 }]
    expect(findFolderPath(folders, ['失落矿坑', '第一章'])).toEqual({ parent: 'f1', missing: ['第一章'] })
  })
})

describe('5E：表格、清单、秘密段往返无损', () => {
  const table = { type: 'table', caption: '价目', colLabels: ['物品', '价格'], colStyles: ['col-6', 'col-6 text-right'], rows: [['麦酒', '4 铜'], ['烤肉', '1 银']] }
  it('简单表格进编辑器是 table（第一行表头），存回去一字不差；带非字格子的表格仍是原样块', () => {
    const doc = entriesToDoc([table])
    expect(doc.content[0]!.type).toBe('table')
    expect(docToEntries(doc)).toEqual([table])
    const odd = { type: 'table', colLabels: ['a'], rows: [[{ type: 'cell', roll: { min: 1 } }]] }
    expect(entriesToDoc([odd]).content[0]!.type).toBe('entryBlock')
    expect(docToEntries(entriesToDoc([odd]))).toEqual([odd])
  })
  it('秘密段里再放清单和表格；清单勾选状态跟项走', () => {
    const e = [{ type: 'trpgSecret', entries: ['暗门', { type: 'list', style: 'trpgChecklist', items: [{ type: 'item', entry: '撬锁', checked: true }, { type: 'item', entry: '搜身', checked: false }] }, table] }]
    const doc = entriesToDoc(e)
    expect(doc.content[0]!.type).toBe('secret')
    expect(docToEntries(doc)).toEqual(e)
  })
})
