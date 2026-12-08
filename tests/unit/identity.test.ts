import { describe, expect, it } from 'vitest'
import { identityFields, identityShown } from '../../src/ui/person/identity'
import type { PersonSheet } from '../../src/stores/person'

// 名字模块的身份信息（12-08）：阵营 + 官方传记特征 + 自己加的条目；顺序照 Tidy5e，只显示填了的。
const c = (k: string, label: string, value = '') => ({ name: `system.details.${k}`, label, value })
const sheet = (chars: unknown[] | undefined, extra: Record<string, unknown> = {}, alignmentLabel = ''): PersonSheet => ({
  view: { parts: chars ? { biography: { characteristics: chars } } : {}, base: { system: { details: { alignment: 'raw' } } } },
  system: { details: {} }, traits: { alignmentLabel }, flags: { 'tavern-trpg': extra },
}) as unknown as PersonSheet
const officialOrder = [c('alignment', '阵营', 'LG'), c('eyes', '眼睛', '绿'), c('height', '身高', '1.7 米'), c('faith', '信仰', '提尔'), c('hair', '头发'), c('weight', '体重', '60 千克'), c('gender', '性别', '女'), c('skin', '皮肤'), c('age', '年龄', '25')]

describe('身份信息', () => {
  it('字段顺序：阵营 性别 年龄 身高 体重 眼睛 皮肤 头发 信仰；身高体重带官方单位', () => {
    const f = identityFields(sheet(officialOrder), { weightUnits: { kg: '千克', lb: '磅' }, movementUnits: { m: '米' } })
    expect(f.map((x) => x.label)).toEqual(['阵营', '性别', '年龄', '身高', '体重', '眼睛', '皮肤', '头发', '信仰'])
    expect(f.find((x) => x.label === '体重')?.units).toEqual([{ value: 'kg', label: '千克' }, { value: 'lb', label: '磅' }])
    expect(f.find((x) => x.label === '阵营')?.kind).toBe('align')
  })
  it('阵营显示用作者阵营表的中文，读不到才用存的字', () => {
    expect(identityFields(sheet(officialOrder, {}, '守序善良'), undefined)[0].value).toBe('守序善良')
  })
  it('怪物 / NPC 没有传记特征：只有阵营一行', () => {
    const f = identityFields(sheet(undefined, {}, '中立'), undefined)
    expect(f.map((x) => x.label)).toEqual(['阵营'])
    expect(f[0].value).toBe('中立')
  })
  it('页头只显示填了的，自己加的条目排在后面', () => {
    const shown = identityShown(sheet(officialOrder, { bioExtra: [{ id: 'a', title: '爱好', text: '钓鱼' }, { id: 'b', title: '空的', text: '' }] }, '守序善良'))
    expect(shown.map((x) => `${x.label} ${x.text}`)).toEqual(['阵营 守序善良', '性别 女', '年龄 25', '身高 1.7 米', '体重 60 千克', '眼睛 绿', '信仰 提尔', '爱好 钓鱼'])
  })
})
