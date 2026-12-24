// P8-5E 七种起稿示例：全部是普通内容，编辑器里可编辑、存回去无损；每次生成都是独立的一份（改一份不影响下次）。
import { describe, expect, it } from 'vitest'
import { docToEntries, entriesToDoc } from '../../src/core/map/note-doc'
import { NOTE_TEMPLATES } from '../../src/core/map/note-templates'

describe('起稿示例', () => {
  it('七种，各有名字和提示', () => {
    expect(NOTE_TEMPLATES.map((t) => t.id)).toEqual(['person', 'place', 'quest', 'encounter', 'shop', 'loot', 'gallery'])
    expect(NOTE_TEMPLATES.every((t) => t.label && t.hint)).toBe(true)
  })
  for (const t of NOTE_TEMPLATES) it(`${t.label}：进编辑器再转回来一字不差，不出现原样块（全部可编辑）`, () => {
    const entries = t.entries()
    const doc = entriesToDoc(entries)
    expect(JSON.stringify(doc)).not.toContain('"raw","attrs"')
    expect(docToEntries(doc)).toEqual(entries)
  })
  it('每次生成独立：改一份不影响下一份', () => {
    const a = NOTE_TEMPLATES[0]!.entries() as Array<{ entries: unknown[] }>
    a[0]!.entries.push('改过')
    expect((NOTE_TEMPLATES[0]!.entries() as Array<{ entries: unknown[] }>)[0]!.entries).not.toContain('改过')
  })
})
