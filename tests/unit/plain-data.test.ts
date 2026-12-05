import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { plainData } from '../../src/core/plain'

describe('plainData（交给小窗的数据去掉 Vue 响应式代理）', () => {
  it('reactive 数组 / 嵌套对象变成能 structuredClone 的普通数据', () => {
    const draft = reactive({ calcs: ['armored', 'unarmored'], rows: [{ label: 'a', n: 1 }] })
    expect(() => structuredClone(draft.calcs)).toThrow()
    const out = plainData([{ kind: 'set', path: 'x', value: draft.calcs }, draft.rows])
    expect(() => structuredClone(out)).not.toThrow()
    expect(out).toEqual([{ kind: 'set', path: 'x', value: ['armored', 'unarmored'] }, [{ label: 'a', n: 1 }]])
  })
  it('undefined、null、非有限数、Date 原样保留', () => {
    const d = new Date(0)
    const out = plainData({ a: undefined, b: null, c: Infinity, d })
    expect('a' in out && out.a === undefined).toBe(true)
    expect(out.b).toBeNull()
    expect(out.c).toBe(Infinity)
    expect(out.d).toBe(d)
  })
})
