import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import type { Glossary } from '../../src/rules/kernel/people'
import { coinName } from '../../src/ui/person/view'

it('按作者表完整显示五种中文币名和编号，表外只显示编号', () => {
  const source = readFileSync('vendor/cn/js/parser.js', 'utf8')
  const table = JSON.parse(source.match(/Parser\.COIN_ABV_TO_FULL\s*=\s*(\{[\s\S]*?\});/)![1].replace(/,\s*}/, '}'))
  const glossary = { tables: { currencies: table }, statuses: [] } as Glossary
  expect(['pp', 'gp', 'ep', 'sp', 'cp'].map(key => coinName(glossary, key))).toEqual(['铂金币 PP', '金币 GP', '银金币 EP', '银币 SP', '铜币 CP'])
  expect(coinName(glossary, 'new')).toBe('NEW')
  expect(coinName(null, 'pp')).toBe('PP')
  expect(coinName(glossary, 'gp', 'short')).toBe('金币')
})
