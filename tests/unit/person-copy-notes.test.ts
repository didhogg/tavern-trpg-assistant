// P8-6A：复制人物挂上同一批笔记；撤销复制一起退，原来那人和别人的挂接不动。
import { describe, expect, it } from 'vitest'
import { copyActorNotes, dropActorNotes, readNoteLinks } from '../../src/core/map/note-links'

const actor = (id: string) => ({ kind: 'actor' as const, actor: id })
const block = { journal: [{ _id: 'n1' }], noteLinks: [{ holder: actor('a'), note: 'n1' }, { holder: actor('a'), note: 'n2', page: 'p1' }, { holder: actor('b'), note: 'n3' }] }

describe('复制人物的笔记', () => {
  it('新人挂上同几篇（含指定页），笔记本身不复制；撤销后和原来一样', () => {
    const next = copyActorNotes(block, [['a', 'c']])
    const of = (id: string) => readNoteLinks(next.noteLinks).filter((l) => l.holder.kind === 'actor' && l.holder.actor === id).map((l) => [l.note, l.page])
    expect(of('c')).toEqual(of('a'))
    expect(of('c')).toHaveLength(2)
    expect(next.journal).toBe(block.journal)
    expect(dropActorNotes(next, new Set(['c']))).toEqual(block)
  })
  it('原来没挂笔记就什么都不写', () => {
    expect(copyActorNotes(block, [['x', 'y']])).toBe(block)
  })
})
