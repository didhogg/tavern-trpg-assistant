import { expect, it } from 'vitest'
import { parseCoinFields } from '../../src/ui/person/CoinFields.vue'

it('保留有问题的输入，空格子不算钱，不能把小数或超大数截成合法金额', () => {
  const keys = ['pp', 'gp', 'ep', 'sp', 'cp']
  expect(parseCoinFields(keys, {})).toEqual({ amounts: {}, invalid: [] })
  expect(parseCoinFields(keys, { gp: '12345', cp: '0002', sp: '0' })).toEqual({ amounts: { gp: 12345, cp: 2 }, invalid: [] })
  expect(parseCoinFields(keys, { pp: '2.5', gp: '-1', ep: '银币', sp: '9007199254740992', cp: '1e3' })).toEqual({ amounts: {}, invalid: keys })
})
