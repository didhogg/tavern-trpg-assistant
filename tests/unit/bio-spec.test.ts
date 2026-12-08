import { describe, expect, it } from 'vitest'
import { bioExtras, formatMeasure, htmlToText, isPlainHtml, parseMeasure, ruleOf, textToHtml, unitChoices } from '../../src/ui/person/bio-spec'
import type { PersonSheet } from '../../src/stores/person'

// 背景页条目登记（12-08）：身高体重带单位、传记保存不压扁格式、自定义条目读写。
const weight = unitChoices({ lb: '磅', tn: '吨', kg: '千克', Mg: '公吨' })

describe('背景页字段登记', () => {
  it('身高 / 体重 / 信仰 / 阵营各有类型，其余默认普通文字', () => {
    expect(ruleOf('system.details.weight')).toEqual({ kind: 'measure', units: 'weightUnits' })
    expect(ruleOf('system.details.height').units).toBe('movementUnits')
    expect(ruleOf('system.details.faith').kind).toBe('faith')
    expect(ruleOf('system.details.alignment').kind).toBe('align')
    expect(ruleOf('system.details.eyes').kind).toBe('text')
    expect(ruleOf('system.details.没登记的').kind).toBe('text')
  })
})

describe('数字 + 单位', () => {
  it('官方名字或代号都认，读不懂的返回 null（界面原样保留）', () => {
    expect(parseMeasure('70 千克', weight)).toEqual({ num: '70', unit: 'kg' })
    expect(parseMeasure('70kg', weight)).toEqual({ num: '70', unit: 'kg' })
    expect(parseMeasure('180.5 磅', weight)).toEqual({ num: '180.5', unit: 'lb' })
    expect(parseMeasure('70', weight)).toEqual({ num: '70', unit: '' })
    expect(parseMeasure('', weight)).toEqual({ num: '', unit: '' })
    expect(parseMeasure('约七十', weight)).toBeNull()
    expect(parseMeasure('5\'10"', weight)).toBeNull()
    expect(parseMeasure('70 斤', weight)).toBeNull()
  })
  it('写回一段文字：只拼字，不换算', () => {
    expect(formatMeasure('70', 'kg', weight)).toBe('70 千克')
    expect(formatMeasure(' 1.75 ', '', weight)).toBe('1.75')
    expect(formatMeasure('', 'kg', weight)).toBe('')
    expect(parseMeasure(formatMeasure('70', 'kg', weight), weight)).toEqual({ num: '70', unit: 'kg' })
  })
})

describe('传记的格式', () => {
  it('只有段落和换行 = 普通文字；有标题 / 加粗 / 列表 / 链接 = 有格式', () => {
    expect(isPlainHtml('<p>你好</p><p>第二段<br>换行</p>')).toBe(true)
    expect(isPlainHtml('')).toBe(true)
    expect(isPlainHtml('<h2>标题</h2><p>x</p>')).toBe(false)
    expect(isPlainHtml('<p>有<strong>加粗</strong></p>')).toBe(false)
    expect(isPlainHtml('<ul><li>a</li></ul>')).toBe(false)
    expect(isPlainHtml('<p>@UUID[Actor.x]{某人}</p>')).toBe(true)
    expect(isPlainHtml('<p><a href="x">链</a></p>')).toBe(false)
  })
  it('普通文字来回转换不丢内容', () => {
    const html = textToHtml('第一段\n还在第一段\n\n第二段 <尖括号> & 与')
    expect(isPlainHtml(html)).toBe(true)
    expect(htmlToText(html)).toBe('第一段\n还在第一段\n\n第二段 <尖括号> & 与')
  })
})

describe('自定义条目', () => {
  const sheet = (bioExtra: unknown): PersonSheet => ({ flags: { 'tavern-trpg': { bioExtra } } }) as unknown as PersonSheet
  it('读出合格的条目，坏数据丢掉不报错', () => {
    expect(bioExtras(sheet([{ id: 'a', title: '爱好', text: '钓鱼' }, { id: 5 }, null, { id: 'b', title: '口头禅' }]))).toEqual([
      { id: 'a', title: '爱好', text: '钓鱼' }, { id: 'b', title: '口头禅', text: '' },
    ])
    expect(bioExtras(sheet(undefined))).toEqual([])
    expect(bioExtras({} as PersonSheet)).toEqual([])
  })
})
