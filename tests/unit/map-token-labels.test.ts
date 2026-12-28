// 棋子名字和血条什么时候写（P8-6A 返工 §5.5、设计稿 §5.5）。
import { afterEach, describe, expect, it } from 'vitest'
import { resetTokenLabels, setTokenLabel, tokenLabels, tokenMarks } from '../../src/ui/map-next/token/labels'

const all = [{ key: 'tokens:a', inView: true }, { key: 'tokens:b', inView: true }, { key: 'tokens:far', inView: false }]
const run = (focused: string[]) => Object.fromEntries(tokenMarks(all, new Set(focused)).map((m) => [m.key, [m.name, m.bar, m.focused]]))
afterEach(() => resetTokenLabels())

describe('名字和血条', () => {
  it('默认两个都关：平时不写，指着或选中的才写', () => {
    expect([tokenLabels.name, tokenLabels.hp]).toEqual([false, false])
    expect(run([])).toEqual({})
    expect(run(['tokens:b'])).toEqual({ 'tokens:b': [true, true, true] })
  })
  it('开了一个只写那一样；选中框仍只给指着和选中的；屏幕外不画', () => {
    setTokenLabel('name', true)
    expect(run(['tokens:b'])).toEqual({ 'tokens:a': [true, false, false], 'tokens:b': [true, true, true] })
    setTokenLabel('name', false); setTokenLabel('hp', true)
    expect(run([])).toEqual({ 'tokens:a': [false, true, false], 'tokens:b': [false, true, false] })
  })
  it('恢复默认两个一起关', () => {
    setTokenLabel('name', true); setTokenLabel('hp', true); resetTokenLabels()
    expect(run([])).toEqual({})
  })
})
