import { afterEach, describe, expect, it } from 'vitest'
import { activityRef, activityTypes, activityWritable } from '../../src/rules/kernel/frame/activities'
import { ACTIVITY_OPTIONS } from '../../src/rules/kernel/frame/activity-options'
import { ACTIVITY_PAGES, ACTIVITY_SECTIONS } from '../../src/ui/person/activity-spec'

// 物品动作（12-06）：路径认动作、能不能改按这条动作自己的官方模型、选项表的路径登记、编辑页的分栏登记。
const g = globalThis as Record<string, unknown>
afterEach(() => { delete g.CONFIG })

/** 一件假物品：动作表里有一条编号 act1，它自己的模型只认 activation.type 和 damage.parts。 */
const itemWith = (known: string[]) => ({ system: { activities: new Map([['act1', { constructor: { schema: { getField: (p: string) => (known.includes(p) ? { name: p } : undefined) } } }]]) } })

describe('动作路径', () => {
  it('认出动作编号和动作内的子路径', () => {
    expect(activityRef('system.activities.act1.activation.type')).toEqual({ id: 'act1', rest: 'activation.type' })
    expect(activityRef('system.activities.act1')).toEqual({ id: 'act1', rest: null })
    expect(activityRef('system.uses.max')).toBeNull()
    expect(activityRef('system.activities')).toBeNull()
  })
  it('能不能改：问这条动作自己的模型；编号、类型、整条动作不能被「设成」一个值；非动作路径交回 null', () => {
    const item = itemWith(['activation.type', 'damage.parts'])
    expect(activityWritable(item, 'system.activities.act1.activation.type')).toBe(true)
    expect(activityWritable(item, 'system.activities.act1.damage.parts')).toBe(true)
    expect(activityWritable(item, 'system.activities.act1.nope')).toBe(false)
    expect(activityWritable(item, 'system.activities.act2.activation.type')).toBe(false)
    expect(activityWritable(item, 'system.activities.act1._id')).toBe(false)
    expect(activityWritable(item, 'system.activities.act1.type')).toBe(false)
    expect(activityWritable(item, 'system.activities.act1')).toBe(false)
    expect(activityWritable(item, 'system.quantity')).toBeNull()
  })
})

describe('新建动作的类型清单', () => {
  it('取官方「新建动作」小窗同一个清单（_createDialogTypes），名字与图标取登记表', () => {
    const doc = (title: string, img: string, extra: object = {}) => ({ documentClass: { metadata: { title, img }, ...extra } })
    g.CONFIG = { DND5E: { activityTypes: {
      attack: { documentClass: { metadata: { title: 'T.Attack', img: 'a.svg' }, _createDialogTypes: () => ['attack', 'utility'] } },
      utility: doc('T.Utility', 'u.svg'),
      order: doc('T.Order', 'o.svg'),
    } } }
    const out = activityTypes({}, (key) => ({ $t: 'system', key } as never))
    expect(out.map((t) => t.value)).toEqual(['attack', 'utility'])
    expect(out[0]).toMatchObject({ img: 'a.svg' })
  })
})

describe('动作字段的选项表与分栏登记', () => {
  const rule = (path: string) => ACTIVITY_OPTIONS.filter((r) => r.path.test(path))
  it('剩下的选项行只认动作里的路径，物品自己同名字段不受影响；其余选项读官方整页（official-form.ts），不再登记', () => {
    expect(rule('system.activities.x1.target.template.units')).toHaveLength(1)
    expect(rule('system.activities.x1.healing.scaling.mode')).toHaveLength(1)
    expect(rule('system.activities.x1.uses.recovery.period')).toHaveLength(1)
    expect(rule('system.target.template.units')).toHaveLength(0)
    expect(rule('system.activities.x1.damage.parts.types')).toHaveLength(0)
    expect(rule('system.activities.x1.activation.type')).toHaveLength(0)
  })
  it('编辑页三页、每个栏都属于某一页，「效果」页收所有没被认领的字段', () => {
    const pages = ACTIVITY_PAGES.map((p) => p.key)
    expect(pages).toEqual(['identity', 'activation', 'effect'])
    expect(ACTIVITY_SECTIONS.every((s) => pages.includes(s.page))).toBe(true)
    expect(ACTIVITY_SECTIONS.filter((s) => s.rest).map((s) => s.page)).toEqual(['effect'])
    expect(ACTIVITY_SECTIONS.find((s) => s.rest)?.skip).toEqual(expect.arrayContaining(['_id', 'type', 'sort']))
  })
})
