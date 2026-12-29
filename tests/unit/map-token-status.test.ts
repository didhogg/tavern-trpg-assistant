// P8-6A：没有人物卡的棋子，状态记在自己身上；读出来的形状让状态栏和添加窗口原样能用。
import { describe, expect, it } from 'vitest'
import { activeRows, dismissEdits, entryEdits, levelEdits, pickerBar, statusEdits, type LibStatus, type StatusMeta } from '../../src/core/status'
import { applyRuntimeEdits, runtimeSheet } from '../../src/core/map/token-status'
import type { TokenRuntime } from '../../src/core/map/token-data'

const STATUSES: StatusMeta[] = [
  { id: 'prone', name: '倒地', hud: true, special: null }, { id: 'exhaustion', name: '力竭', hud: true, special: null, levels: 6 },
  { id: 'half', name: '半身掩护', hud: true, special: null, group: 'cover' }, { id: 'three', name: '四分之三掩护', hud: true, special: null, group: 'cover' },
]
const disease: LibStatus = { prop: 'disease', name: '热病', english: 'Fever', source: 'DMG', refs: [{ set: 's', prop: 'disease', hash: 'h' }] }
let n = 0
const write = (r: TokenRuntime, edits: Parameters<typeof applyRuntimeEdits>[1]) => applyRuntimeEdits(r, edits, STATUSES, () => `id${++n}`)
const rows = (r: TokenRuntime) => activeRows(runtimeSheet(r), STATUSES)

describe('独立棋子的状态', () => {
  it('加、去掉；同组掩护只留一个；力竭按等级；血量等别的字段不动', () => {
    let r: TokenRuntime = { hp: { value: 3, max: 9 } }
    r = write(r, [...statusEdits('prone', true), ...statusEdits('half', true), ...levelEdits('exhaustion', 2)])
    r = write(r, statusEdits('three', true))
    expect(r).toEqual({ hp: { value: 3, max: 9 }, statuses: ['prone', 'three'], statusLevels: { exhaustion: 2 } })
    expect(rows(r).map((x) => [x.statusId, x.level])).toEqual([['exhaustion', 2], ['prone', null], ['three', null]])
    r = write(r, rows(r).flatMap(dismissEdits))
    expect(r).toEqual({ hp: { value: 3, max: 9 } })
  })
  it('疾病：停用后进已停用，再开是原来那一条', () => {
    let r = write({}, entryEdits(runtimeSheet({}), disease, true))
    expect(rows(r).map((x) => x.name)).toEqual(['热病'])
    r = write(r, entryEdits(runtimeSheet(r), disease, false))
    expect(rows(r)).toEqual([])
    expect(pickerBar(runtimeSheet(r), rows(r), STATUSES, { statusId: null, entry: disease })).toEqual({ kind: 'disabled' })
    r = write(r, entryEdits(runtimeSheet(r), disease, true))
    expect(r.effects).toHaveLength(1)
  })
  it('自己写的记号只有名字、说明、持续；改数值的写不进来', () => {
    const r = write({}, [{ kind: 'effectCreate', data: { name: '祝福', system: { changes: [] }, description: '<p>好运</p>', duration: { value: 10, units: 'rounds' }, flags: { 'tavern-trpg': { manual: true } } } }])
    expect(r.effects).toEqual([{ id: expect.any(String), name: '祝福', kind: 'custom', duration: '10 轮', description: '好运' }])
    expect(() => write(r, [{ kind: 'set', path: 'system.attributes.ac.bonus', value: 1 }])).toThrow()
  })
})
