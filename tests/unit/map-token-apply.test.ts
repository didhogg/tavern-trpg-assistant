/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 给临时、导入的棋子套资料（P8-6B「第 1 批再加做」）：只换数值、占格和资料编号，别的一个字不变。
import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { bench } from '../helpers/map-bench'
import { useAppStore } from '../../src/stores/app'
import { useMapTokensStore } from '../../src/stores/map-tokens'

const A = 'sceneaaaaaaaaaaa', ID = 'tokenaaaaaaaaaaa'
const VET = { set: '5etools-2014', prop: 'monster', hash: 'veteran' }
const imported = { _id: ID, name: '看门的', x: 500, y: 500, width: 1, height: 1, elevation: 5, rotation: 90, disposition: -1, locked: false, texture: { src: 'https://img.test/g.webp', scaleX: -1 }, flags: { dnd5e: { keep: 1 }, 'trpg-assistant': { secret: true, runtime: { statuses: ['prone'] } } }, delta: { x: 1 }, sight: { range: 60 } }

async function table(token: Record<string, unknown> = imported) {
  const b = await bench({})
  const backend = useAppStore().svc().backend as any
  backend.kernelSave = { libraryOf: async () => ({}) }
  backend.library.scoped = { detail: async () => ({ item: { name: '老兵', ac: [17], hp: { average: 58 }, speed: { walk: 30 }, size: ['M'] } }) }
  backend.library.images = { token: async () => null, urls: () => [] }
  b.load({ scenes: [{ _id: A, name: A, width: 2000, height: 2000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: 'defaultLevel0000', name: '一层', background: { src: 'trpg-asset/bg.png' } }], tokens: [structuredClone(token)] }], layers: [], folders: [], journal: [], sources: [], positions: [], groups: [], noteLinks: [], relLinks: [] })
  ;(useAppStore().svc() as any).rules = { get: () => ({ family: 'dnd5e' }) }
  const tokens = useMapTokensStore()
  b.map.open(A)
  const at = (): any => (b.raw() as any).scenes[0].tokens[0]
  return { b, tokens, at }
}

describe('套用资料', () => {
  it('只换数值、占格和资料编号；导入原件别的字段一个字不变；一步撤销', async () => {
    const t = await table(), was = structuredClone(t.at())
    expect(await t.tokens.applyEntry(A, ID, VET, '老兵', false)).toBe(true)
    const now = t.at()
    expect([now.flags['trpg-assistant'].runtime.hp, now.flags['trpg-assistant'].runtime.ac]).toEqual([{ value: 58, max: 58 }, 17])
    expect(now.flags['trpg-assistant'].entryRef).toEqual(VET)
    expect({ ...now, flags: undefined }).toEqual({ ...was, flags: undefined })
    expect([now.flags.dnd5e, now.flags['trpg-assistant'].secret, now.flags['trpg-assistant'].runtime.statuses]).toEqual([{ keep: 1 }, true, ['prone']])
    await t.b.map.undoDraw()
    expect(t.at()).toEqual(was)
  })
  it('填过生命的两种选择；换一份资料照同一规则；占格变大中心不动', async () => {
    const filled = { ...imported, flags: { 'trpg-assistant': { runtime: { hp: { value: 3, max: 9 } } } } }
    const mine = await table(filled)
    await mine.tokens.applyEntry(A, ID, VET, '老兵', true)
    expect([mine.at().flags['trpg-assistant'].runtime.hp, mine.at().flags['trpg-assistant'].runtime.ac]).toEqual([{ value: 3, max: 9 }, 17])
    const theirs = await table(filled)
    ;(useAppStore().svc().backend.library.scoped as any).detail = async () => ({ item: { name: '巨人', ac: [13], hp: { average: 90 }, size: ['L'] } })
    await theirs.tokens.applyEntry(A, ID, VET, '巨人', false)
    const now = theirs.at()
    expect([now.flags['trpg-assistant'].runtime.hp, now.width, now.x, now.y]).toEqual([{ value: 90, max: 90 }, 2, 450, 450])
  })
  it('套用后复制两枚，血量各算各的', async () => {
    const t = await table()
    await t.tokens.applyEntry(A, ID, VET, '老兵', false)
    const copy = await t.tokens.duplicate(A, ID)
    await t.tokens.setHp(A, copy!, { delta: -10 })
    const list = (t.b.raw() as any).scenes[0].tokens
    expect(list.map((x: any) => x.flags['trpg-assistant'].runtime.hp.value)).toEqual([58, 48])
  })
  it('取消套用只去掉资料编号，数值留着', async () => {
    const t = await table({ ...imported, flags: { 'trpg-assistant': { entryRef: VET, runtime: { hp: { value: 3, max: 58 }, ac: 17 } } } })
    await t.tokens.clearEntry(A, ID)
    expect(t.at().flags['trpg-assistant']).toEqual({ runtime: { hp: { value: 3, max: 58 }, ac: 17 } })
  })
})
