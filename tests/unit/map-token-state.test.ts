// 状态在人物和棋子之间搬（P8-6A 盲审返工 §5.4）。人物数据的样子照真内核写出来的 kernel.actors[].doc。
import { describe, expect, it } from 'vitest'
import { editsOfRuntime, runtimeOfPerson } from '../../src/core/map/token-state'
import { applyRuntimeEdits, runtimeSheet } from '../../src/core/map/token-status'
import { entryEdits, type LibStatus } from '../../src/core/status'
import type { SheetEdit } from '../../src/rules/kernel/frame/commands-sheet'

const ref = { set: 'cn', prop: 'disease' as const, hash: 'blight' }
const disease: LibStatus = { prop: 'disease', name: '奥术枯萎病', english: 'Arcane Blight', source: 'X', refs: [ref] }
const own = (name: string, more: Record<string, unknown> = {}, mark: Record<string, unknown> = { manual: true }) => ({ name, flags: { 'tavern-trpg': mark }, disabled: false, duration: { value: null, units: 'seconds' }, ...more })
const actor = {
  id: 'p1',
  doc: {
    system: { attributes: { hp: { value: 7, temp: 3 }, exhaustion: 2 } },
    effects: [
      own('自制无持续', { description: '<p>a &lt; b &amp; c</p><p>第二段</p>' }),
      own('奥术枯萎病', { description: '<p>病</p>' }, { manual: true, kind: 'disease', sourceRef: ref }),
      own('停用的', { disabled: true, duration: { value: 3, units: 'rounds' } }),
      own('自制状态', {}, { manual: true, kind: 'status', sourceRef: { set: 'cn', prop: 'condition', hash: 'z' } }),
      { name: '倒地', type: 'condition', statuses: ['prone'], description: '@Embed[x]', disabled: false, flags: {} },
      { name: '力竭', type: 'condition', statuses: ['exhaustion'], disabled: false, flags: {} },
      { name: '种族常驻', disabled: false, flags: {}, duration: { value: null } },
    ],
    items: [{ effects: [{ name: '装备常驻', disabled: false, statuses: [], duration: {} }, { name: '药水麻痹', disabled: false, statuses: ['paralyzed'], duration: { value: 10, units: 'rounds' } }] }],
  },
}
const row = { hp: { value: 9, max: 10, effectiveMax: 12, temp: 0 }, ac: 15, speed: 30 }
/** 写回人物：按 effectCreate 拼出内核会存的样子。 */
function written(edits: SheetEdit[]) {
  const effects: unknown[] = [], attributes: Record<string, any> = { hp: {} } // eslint-disable-line @typescript-eslint/no-explicit-any
  for (const e of edits) {
    if (e.kind === 'effectCreate') effects.push({ disabled: false, ...(e.data as object) })
    else if (e.kind === 'status') effects.push({ name: e.statusId, type: 'condition', statuses: [e.statusId], disabled: false, flags: {} })
    else if (e.kind === 'set' && e.path.startsWith('system.attributes.hp.')) attributes.hp[e.path.split('.').pop()!] = e.value
    else if (e.kind === 'set' && e.path === 'system.attributes.exhaustion') attributes.exhaustion = e.value
  }
  return { doc: { system: { attributes }, effects } }
}

describe('人物和棋子之间搬状态', () => {
  const runtime = runtimeOfPerson(actor, row)
  it('带齐血量、状态、疾病、自制、没写持续的、停用的、说明；装备种族常驻不带', () => {
    expect(runtime.hp).toEqual({ value: 7, max: 12, temp: 3 })
    expect([runtime.ac, runtime.speed]).toEqual([15, '30 尺'])
    expect([runtime.statuses, runtime.statusLevels]).toEqual([['prone', 'paralyzed'], { exhaustion: 2 }])
    expect(runtime.effects!.map((e) => [e.name, e.kind, !!e.disabled, e.duration, e.description, e.sourceRef?.hash])).toEqual([
      ['自制无持续', 'custom', false, undefined, 'a < b & c\n第二段', undefined],
      ['奥术枯萎病', 'disease', false, undefined, '病', 'blight'],
      ['停用的', 'custom', true, '3 轮', undefined, undefined],
      ['自制状态', 'status', false, undefined, undefined, 'z'],
    ])
  })
  it('走一圈回到人物再取一次，内容不变；说明转义', () => {
    const edits = editsOfRuntime(runtime)
    const first = edits.find((e) => e.kind === 'effectCreate') as Extract<SheetEdit, { kind: 'effectCreate' }>
    expect((first.data as { description: string }).description).toBe('<p>a &lt; b &amp; c</p><p>第二段</p>')
    const back = runtimeOfPerson(written(edits), { hp: { value: 7, max: 12 }, ac: 15, speed: 30 })
    expect({ ...back, effects: back.effects!.map(({ id: _id, ...e }) => e) }).toEqual({ ...runtime, effects: runtime.effects!.map(({ id: _id, ...e }) => e) })
  })
  it('解除同步后再加同一种病，还是一条', () => {
    const before = runtime.effects!.length
    const after = applyRuntimeEdits(runtime, entryEdits(runtimeSheet(runtime), disease, true), [], () => 'new')
    expect([after.effects!.length, after.effects!.filter((e) => e.name === '奥术枯萎病').length]).toEqual([before, 1])
  })
  it('没有人物数据（读档后）只留名单里读得到的', () => {
    expect(runtimeOfPerson(undefined, row)).toEqual({ hp: { value: 9, max: 12 }, ac: 15, speed: '30 尺' })
  })
})
