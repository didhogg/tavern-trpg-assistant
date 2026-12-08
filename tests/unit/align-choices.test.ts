import { describe, expect, it } from 'vitest'
import { alignChoices } from '../../src/ui/person/align-choices'

// 阵营下拉的选项：来自库的阵营代号表，按两条轴拼（特征弹窗和背景页同一份）。
const table = { L: '守序', N: '中立', C: '混乱', G: '善良', E: '邪恶', U: '无阵营' }
describe('阵营下拉选项', () => {
  it('九个组合 + 无阵营，纯中立只出现一次', () => {
    expect(alignChoices(table).map((c) => c.label)).toEqual(['守序善良', '守序中立', '守序邪恶', '中立善良', '中立', '中立邪恶', '混乱善良', '混乱中立', '混乱邪恶', '无阵营'])
  })
  it('库表缺哪个就少哪个，不手写补', () => {
    expect(alignChoices({ L: '守序', G: '善良' }).map((c) => c.label)).toEqual(['守序善良'])
    expect(alignChoices({})).toEqual([])
  })
})
