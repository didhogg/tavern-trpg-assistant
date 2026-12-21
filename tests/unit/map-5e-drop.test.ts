// P8-5E R2：笔记树拖放判断——三分区、小动作 / 大动作、按名称与搜索时的说明、不能放的原因。
import { describe, expect, it } from 'vitest'
import { planNoteDrop, type DropCtx } from '../../src/core/map/note-drop'

const folders = [{ id: 'F1', name: '集一', parent: null, sort: 100 }, { id: 'F2', name: '集二', parent: 'F1', sort: 100 }]
const ctx = (over: Partial<DropCtx> = {}): DropCtx => ({
  order: 'manual', searching: false, folders,
  notesIn: (f) => (f === 'F1' ? ['A', 'B', 'C'] : f === null ? ['D'] : []), foldersIn: (p) => (p === null ? ['F1'] : p === 'F1' ? ['F2'] : []),
  pagesOf: (n) => (n === 'A' ? ['a1', 'a2', 'a3'] : n === 'B' ? ['b1'] : []), pageCount: (n) => (n === 'A' ? 3 : 1),
  name: (_k, id) => id, ...over,
})
describe('笔记拖放', () => {
  it('笔记：前 / 后 = 同级精确插入；里 = 并入（大动作）；到文件夹 = 放进去', () => {
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'C' }, { kind: 'note', id: 'A', folder: 'F1' }, 'before')).toMatchObject({ ok: true, op: 'place-note', folder: 'F1', before: 'A' })
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'A' }, { kind: 'note', id: 'B', folder: 'F1' }, 'after')).toMatchObject({ ok: true, op: 'place-note', before: 'C' })
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'D' }, { kind: 'note', id: 'B', folder: 'F1' }, 'into')).toMatchObject({ ok: true, op: 'merge-note', from: 'D', to: 'B', big: true })
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'D' }, { kind: 'folder', id: 'F2', folder: 'F1' }, 'before')).toMatchObject({ ok: true, op: 'place-note', folder: 'F2', before: null })
  })
  it('原地不动 / 拖到自己 = 软拒绝（不画红）', () => {
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'A' }, { kind: 'note', id: 'B', folder: 'F1' }, 'before')).toMatchObject({ ok: false, soft: true })
    expect(planNoteDrop(ctx(), { kind: 'note', id: 'A' }, { kind: 'note', id: 'A', folder: 'F1' }, 'into')).toMatchObject({ ok: false, soft: true })
  })
  it('按名称排列 / 搜索时不能精确插入，但放进文件夹、并入照常', () => {
    expect(planNoteDrop(ctx({ order: 'name' }), { kind: 'note', id: 'C' }, { kind: 'note', id: 'A', folder: 'F1' }, 'before')).toMatchObject({ ok: false, soft: true })
    expect(planNoteDrop(ctx({ searching: true }), { kind: 'note', id: 'C' }, { kind: 'note', id: 'A', folder: 'F1' }, 'after')).toMatchObject({ ok: false, why: expect.stringContaining('搜索') })
    expect(planNoteDrop(ctx({ order: 'name' }), { kind: 'note', id: 'D' }, { kind: 'folder', id: 'F1', folder: null }, 'into')).toMatchObject({ ok: true, op: 'place-note' })
    expect(planNoteDrop(ctx({ searching: true }), { kind: 'note', id: 'D' }, { kind: 'note', id: 'B', folder: 'F1' }, 'into')).toMatchObject({ ok: true, op: 'merge-note' })
  })
  it('页：本篇内前 / 后 = 调序；到别的笔记 = 搬页（大）；到文件夹 = 拆成独立笔记（大）；只有一页不能拆', () => {
    expect(planNoteDrop(ctx(), { kind: 'page', note: 'A', id: 'a3' }, { kind: 'page', note: 'A', id: 'a1', folder: 'F1' }, 'before')).toMatchObject({ ok: true, op: 'place-page', note: 'A', before: 'a1' })
    expect(planNoteDrop(ctx(), { kind: 'page', note: 'A', id: 'a1' }, { kind: 'page', note: 'B', id: 'b1', folder: 'F1' }, 'after')).toMatchObject({ ok: true, op: 'move-page', to: 'B', big: true })
    expect(planNoteDrop(ctx(), { kind: 'page', note: 'A', id: 'a2' }, { kind: 'note', id: 'B', folder: 'F1' }, 'into')).toMatchObject({ ok: true, op: 'move-page', to: 'B' })
    expect(planNoteDrop(ctx(), { kind: 'page', note: 'A', id: 'a2' }, { kind: 'folder', id: 'F2', folder: 'F1' }, 'into')).toMatchObject({ ok: true, op: 'split-page', folder: 'F2', big: true })
    expect(planNoteDrop(ctx(), { kind: 'page', note: 'B', id: 'b1' }, { kind: 'folder', id: 'F2', folder: 'F1' }, 'into')).toMatchObject({ ok: false })
  })
  it('文件夹：里 = 改上级；前 / 后 = 调序；不能放进自己的下级', () => {
    expect(planNoteDrop(ctx(), { kind: 'folder', id: 'F2' }, { kind: 'folder', id: 'F1', folder: null }, 'before')).toMatchObject({ ok: true, op: 'place-folder', parent: null, before: 'F1' })
    expect(planNoteDrop(ctx(), { kind: 'folder', id: 'F1' }, { kind: 'folder', id: 'F2', folder: 'F1' }, 'into')).toMatchObject({ ok: false, why: expect.stringContaining('自己') })
    expect(planNoteDrop(ctx(), { kind: 'folder', id: 'F1' }, { kind: 'note', id: 'D', folder: null }, 'into')).toMatchObject({ ok: false })
  })
})
