// 能不能掷、每行哪几号：拿作者自己的原函数（vendor 里那一份）在同一批表上跑出来的当标准。
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { evenNumbers, headFormula, hitRow, isRollableCell, rollCellOf, rollTableOf } from '../../src/core/rolltable'

const js = readFileSync(new URL('../../vendor/en/js/render.js', import.meta.url), 'utf8')
const cut = (from: string, to: string): string => { const a = js.indexOf(from); return js.slice(a, js.indexOf(to, a)) }
const Renderer = { dice: { POS_INFINITE: Infinity } } as unknown as { getRollableRow: (row: unknown[], o?: { cbErr?: () => void }) => Array<{ roll?: { exact?: number; min?: number; max?: number; pad?: boolean } }>; table: { isRollableCell: (c: unknown) => boolean } }
new Function('Renderer', 'MiscUtil', cut('Renderer.getRollableRow = function', 'Renderer.initLazyImageLoaders'))(Renderer, { copyFast: structuredClone })
Renderer.table = new Function('Renderer', `return class { ${cut('static _RE_TABLE_ROW_DASHED_NUMBERS', 'static getAutoConvertedRollMode')} ${cut('static isRollableCell (cell)', '\n};').replace(/Renderer\.table\._RE/g, 'this._RE')} }`)(Renderer) as never

const CELLS: unknown[] = ['1', '2-3', '4–6', '01', '01-05', '96-00', '00', '12+', '20 or lower', '99 or higher', 7, 2.5, '', null, '靠门', '3 只', '1 - 2', { type: 'cell', roll: { min: 1, max: 4 } }, { type: 'cell', roll: { exact: 5 } }, { type: 'cell', entry: '字' }]
describe('和作者的判定一样', () => {
  it('第一格算不算号', () => { for (const c of CELLS) expect([c, isRollableCell(c)]).toEqual([c, !!Renderer.table.isRollableCell(c)]) })
  it('每一格是哪几号：掷出 1 到 100，落不落在这一格都一样', () => {
    for (const c of CELLS) {
      let bad = false
      const theirs = c === null ? undefined : Renderer.getRollableRow([c, '字'], { cbErr: () => { bad = true } })[0]?.roll, mine = rollCellOf(c)
      if (bad || !theirs) { expect([c, mine]).toEqual([c, null]); continue }
      const max = theirs.max === 0 && theirs.pad ? 100 : theirs.max, exact = theirs.exact === 0 && theirs.pad ? 100 : theirs.exact
      for (let n = 1; n <= 100; n++) expect([c, n, hitRow({ rolls: [mine] }, n) === 0]).toEqual([c, n, exact != null ? exact === n : theirs.min! <= n && n <= max!])
    }
  })
})
describe('整张表', () => {
  const t = (head: unknown, rows: unknown[][]) => rollTableOf({ type: 'table', colLabels: [head, '藏着什么'], rows })
  it('表头是骰式、每行第一格是号才能掷', () => {
    expect(t('{@dice d6}', [['1-2', '药水'], ['3-6', '信']])).toMatchObject({ formula: 'd6', gaps: '' }); expect(t('d6', [['1-6', '药水']])?.formula).toBe('d6')
    expect(t('床位', [['1', '药水']])).toBeNull(); expect(t('{@dice d6}', [['', '药水']])).toBeNull(); expect(t('2024', [['1', 'x']])).toBeNull(); expect(rollTableOf({ type: 'table', colLabels: ['d6'], rows: [['1']] })).toBeNull(); expect(rollTableOf({ type: 'table', rows: [['d6', '1']] })).toBeNull()
    for (const f of ['d7', '2d6', 'd100', '1d20+2']) expect(headFormula(f)).toBe(f)
  })
  it('漏了哪几号说得出来，漏的那几号掷到就没有行', () => { const r = t('{@dice d8}', [['1-2', 'a'], ['4', 'b'], ['7-8', 'c']])!; expect(r.gaps).toBe('3、5-6'); expect(hitRow(r, 5)).toBeNull(); expect(hitRow(r, 8)).toBe(2) })
  it('平均分号：除不尽前面几行多一个；几颗骰子从最小的号起；行太多后面空着', () => {
    expect(evenNumbers('d6', 3)).toEqual(['1-2', '3-4', '5-6']); expect(evenNumbers('d8', 3)).toEqual(['1-3', '4-6', '7-8']); expect(evenNumbers('2d6', 2)).toEqual(['2-7', '8-12']); expect(evenNumbers('d4', 5)).toEqual(['1', '2', '3', '4', '']); expect(evenNumbers('d100', 4)).toEqual(['1-25', '26-50', '51-75', '76-100'])
  })
  it('分出来的号，每个点数都恰好落在一行', () => { for (const f of ['d4', 'd6', 'd10', 'd20', 'd100', '2d6', '3d6+1']) for (let n = 1; n <= 12; n++) { const l = evenNumbers(f, n)!.filter(Boolean), r = t(`{@dice ${f}}`, l.map((x) => [x, 'x']))!; expect([f, n, r.gaps]).toEqual([f, n, '']) } })
})
