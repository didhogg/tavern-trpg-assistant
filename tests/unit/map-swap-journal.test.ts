// 覆盖导入：原来挂在整张图上的那篇说明要留住。
import { describe, expect, it } from 'vitest'
import { swapIn } from '../../src/core/map/content/again'

describe('覆盖后整图说明还在', () => {
  const block = (scenes: unknown[]) => ({ scenes, layers: [], folders: [] })
  const old = { _id: 'old', name: '图', journal: 'mine', journalEntryPage: null }, fresh = { _id: 'new', name: '图', journal: null }
  it('原图挂着的照旧；原图没挂的用新图带来的', () => {
    const after = swapIn(block([old]), block([old, fresh]), [['new', 'old']])
    expect((after.scenes as Array<{ _id: string; journal: unknown }>).map((s) => [s._id, s.journal])).toEqual([['old', 'mine']])
    const bare = { ...old, journal: null }
    expect((swapIn(block([bare]), block([bare, { ...fresh, journal: 'from-file' }]), [['new', 'old']]).scenes as Array<{ journal: unknown }>)[0]!.journal).toBe('from-file')
  })
})
