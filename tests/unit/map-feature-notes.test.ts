import { expect, it } from 'vitest'
import { collectNotes, noteIndex, reviseNote } from '../../src/core/map/feature-notes'

it('旧图只读转换，来源与手写引用共存，更新同包不覆盖手改', () => {
  const layer = (description: string) => [{ id: 'l', data: { features: [
    { id: 'x', properties: { note: ['existing'], description, sourceUrl: 'https://example.org', name: '客栈' } },
  ] } }]
  const old = layer('初稿')
  const first = collectNotes(old, [{ _id: 'existing' }])
  expect(old).toEqual(layer('初稿'))
  const [note] = [...noteIndex(first.journal).values()]
  expect(note!.text).toBe('初稿')
  expect(first.layers).toMatchObject([{ data: { features: [{ properties: { note: ['existing', note!.id] } }] } }])
  const second = collectNotes(layer('新版'), first.journal)
  expect(noteIndex(second.journal).get(note!.id)?.text).toBe('新版')
  const edited = reviseNote(second.journal, note!.id, '手改')
  const third = collectNotes(layer('第三版'), edited)
  expect(third.journal).toHaveLength(2)
  expect(noteIndex(third.journal).get(note!.id)?.text).toBe('手改')
  expect(collectNotes(third.layers, third.journal)).toEqual(third)
})
