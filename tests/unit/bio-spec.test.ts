import { describe, expect, it } from 'vitest'
import { bioExtras, formatMeasure, htmlToText, parseMeasure, ruleOf, textToHtml, unitChoices } from '../../src/ui/person/bio-spec'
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

describe('传记的文字', () => {
  it('普通文字来回转换不丢内容', () => {
    const html = textToHtml('第一段\n还在第一段\n\n第二段 <尖括号> & 与')
    expect(html).toBe('<p>第一段<br>还在第一段</p><p>第二段 &lt;尖括号&gt; &amp; 与</p>')
    expect(htmlToText(html)).toBe('第一段\n还在第一段\n\n第二段 <尖括号> & 与')
  })
  it('原来带格式的传记读出来是去掉标签的文字', () => {
    expect(htmlToText('<h2>出身</h2><p>生于<strong>北境</strong>。</p><ul><li>一</li></ul>')).toBe('出身\n\n生于北境。\n\n一')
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
