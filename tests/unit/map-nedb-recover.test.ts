// @vitest-environment node
// 断言来自 @seald-io/nedb 4.1.2 的 test/persistence.test.js（MIT），改成不起数据库、直接喂文本；最后两条是本仓库改动处（坏行报行号、日期保持原写法）。
import { describe, expect, it } from 'vitest'
import { dateOf, treatRawData } from '../../src/core/map/vendor/nedb/recover'

const j = (x: unknown): string => JSON.stringify(x), docs = (raw: string): unknown[] => treatRawData(raw).docs.map((x) => x.doc)
const one = { _id: '1', a: 2, ages: [1, 5, 12] }, two = { _id: '2', hello: 'world' }, three = { _id: '3', nested: { today: { $$date: 1700000000000 } } }

describe('旧库恢复（上游用例）', () => {
  it('一行一条', () => expect(docs([one, two, three].map(j).join('\n'))).toEqual([one, two, three]))
  it('坏行不影响别的行', () => expect(docs(`${j(one)}\ngarbage\n${j(three)}`)).toEqual([one, three]))
  it('没有编号的不算进资料', () => expect(docs([one, two, { nested: 1 }].map(j).join('\n'))).toEqual([one, two]))
  it('同一编号写了几次，最后一次算', () => expect(docs([one, two, { _id: '1', nested: 3 }].map(j).join('\n'))).toEqual([{ _id: '1', nested: 3 }, two]))
  it('$$deleted 删掉', () => expect(docs([one, two, { _id: '1', $$deleted: true }, three].map(j).join('\n'))).toEqual([two, three]))
  it('先删没有的、再加：在', () => expect(docs([{ _id: '1', $$deleted: true }, two, one].map(j).join('\n'))).toEqual([two, one]))
  it('索引行不是资料；加了又去掉就没有', () => {
    const r = treatRawData([one, { $$indexCreated: { fieldName: 'test', unique: true } }, { $$indexCreated: { fieldName: 'x' } }, { $$indexRemoved: 'x' }, two].map(j).join('\n'))
    expect([r.docs.map((x) => x.doc), r.indexes, r.unnamed]).toEqual([[one, two], ['test'], []])
  })
})
describe('旧库恢复（本仓库的改动）', () => {
  it('坏行、没编号的行交回行号，不悄悄丢', () => { const r = treatRawData(`${j(one)}\n{"_id":"2",\n\n${j({ nested: 1 })}\n[1]\n`); expect([r.bad.map((x) => x.line), r.unnamed]).toEqual([[2, 5], [{ line: 4, doc: { nested: 1 } }]]) })
  it('日期保持原写法，存回去不走样；要用时给得出日期', () => { expect(j(docs(j(three))[0])).toBe(j(three)); expect(dateOf(three.nested.today)).toEqual(new Date(1700000000000)) })
})
