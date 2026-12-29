import { readFileSync } from 'node:fs'
import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest'
import { createCoinCommands, type CoinRequest, type Coins, type Purse } from '../../src/rules/kernel/frame/coins'
import type { Operate } from '../../src/rules/kernel/frame/commands-items'

// Run the vendored functions themselves, without launching Foundry's DOM in Vitest.
const fiveE = readFileSync('vendor/foundry/systems/dnd5e/dnd5e.js', 'utf8')
const plutonium = readFileSync('vendor/foundry/modules/plutonium/js/Bundle.js', 'utf8')
const cut = (source: string, from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to, source.indexOf(from) + from.length))
const CONFIG = new Function(`const DND5E = {}; ${cut(fiveE, 'DND5E.currencies =', 'preLocalize("currencies"')} return { DND5E }`)()
const foundry = { utils: { deepClone: structuredClone } }
const { Award, CurrencyManager } = new Function('CONFIG', 'foundry', 'Math', `
  ${cut(fiveE, 'function roundCurrency(', '__name(roundCurrency')}
  return { Award: class { ${cut(fiveE, 'static async awardCurrency(', '/* -------------------------------------------- */')} },
    CurrencyManager: class { ${cut(fiveE, 'static convertCurrency(doc)', '/* -------------------------------------------- */')} } }
`)(CONFIG, foundry, Object.assign(Object.create(Math), { clamp: (v: number, min: number, max: number) => Math.min(max, Math.max(min, v)) }))
const CurrencyUtil = new Function('SortUtil', `const Parser = {};
  ${cut(plutonium, 'Parser.DEFAULT_CURRENCY_CONVERSION_TABLE =', 'Parser.FULL_CURRENCY_CONVERSION_TABLE =')}
  Parser.getCurrencyConversionTable = () => Parser.DEFAULT_CURRENCY_CONVERSION_TABLE;
  return class { ${cut(plutonium, 'static doSimplifyCoins (', '\n\t/**')} }
`)({ ascSort: (a: number, b: number) => a - b })
beforeAll(() => { vi.stubGlobal('CONFIG', CONFIG); vi.stubGlobal('dnd5e', { applications: { Award, CurrencyManager } }); vi.stubGlobal('CurrencyUtil', CurrencyUtil) })
afterAll(() => vi.unstubAllGlobals())

const empty = { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0 }
const full = (coins: Coins): Coins => ({ ...empty, ...coins })
const total = ({ pp, gp, ep, sp, cp }: Coins) => pp * 1000 + gp * 100 + ep * 50 + sp * 10 + cp
function wallet(name: string, coins: Coins, container: string | null = null) {
  return { name, type: 'container', system: { currency: full(coins), container }, writes: 0,
    async update(patch: Record<string, Coins | number>) {
      this.writes++
      for (const [path, value] of Object.entries(patch)) {
        if (path === 'system.currency') this.system.currency = { ...value as Coins }
        else this.system.currency[path.split('.').at(-1)!] = value as number
      }
    },
  }
}
const hero: Purse = { actorId: 'a' }, bag: Purse = { actorId: 'a', containerId: 'bag' }, inner: Purse = { actorId: 'a', containerId: 'inner' }
const recipients = ['b', 'c', 'd'].map(actorId => ({ actorId }))
const operate: Operate = async (_points, run) => run()
function fixture(coins: Coins) {
  const a = { ...wallet('甲', coins), items: new Map([['bag', { ...wallet('背包', {}), id: 'bag' }], ['inner', { ...wallet('钱袋', {}, 'bag'), id: 'inner' }]]) }
  const b = wallet('乙', { gp: 10 }), c = wallet('丙', {}), d = wallet('丁', {})
  const actors = { a, b, c, d }
  return { ...actors, ...createCoinCommands(operate, id => actors[id as keyof typeof actors]) }
}

describe('钱币：官方命令、预览与真正写入', () => {
  it.each([
    [{ gp: 106, sp: 25 }, { gp: 1, sp: 5 }, { gp: 105, sp: 20 }],
    [{ gp: 106 }, { sp: 18 }, { gp: 104, sp: 2 }],
    [{ pp: 1 }, { cp: 3 }, { gp: 9, sp: 9, cp: 7 }],
    [{ pp: 2, sp: 3 }, { gp: 5 }, { pp: 1, gp: 5, sp: 3 }],
  ])('支出 %j − %j = %j', async (before, amounts, after) => {
    const f = fixture(before as Coins)
    const req: CoinRequest = { op: 'spend', purse: hero, amounts: amounts as Coins }
    const preview = await f.previewCoins(req)
    expect(preview.rows[0]).toMatchObject({ before: full(before as Coins), after: full(after as Coins) })
    expect(f.a.writes).toBe(0)
    expect(await f.applyCoins(req)).toEqual(preview)
    expect(f.a.system.currency).toEqual(full(after as Coins))
  })

  it('固定种子 20000 笔：总额守恒、够钱一定能付、每种都够时不动其他硬币', async () => {
    let seed = 17
    const next = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 20) % 23
    const keys = Object.keys(empty)
    const f = fixture({})
    for (let i = 0; i < 20_000; i++) {
      const before = Object.fromEntries(keys.map(k => [k, next()]))
      const amounts = Object.fromEntries(keys.map(k => [k, i % 2 ? next() : Math.max(0, before[k] - next())]))
      if (!total(amounts)) continue
      f.a.system.currency = before
      const result = await f.previewCoins({ op: 'spend', purse: hero, amounts })
      const rest = total(before) - total(amounts)
      if (rest < 0) { expect(total(full(result.shortfall!))).toBe(-rest); continue }
      const after: Coins = result.rows[0].after
      expect(total(after)).toBe(rest)
      expect(Object.values(after).every(n => Number.isInteger(n) && n >= 0)).toBe(true)
      if (keys.every(k => before[k] >= amounts[k])) expect(after).toEqual(Object.fromEntries(keys.map(k => [k, before[k] - amounts[k]])))
    }
    expect(f.a.writes).toBe(0)
  })

  it('平分采用官方尾份余数，钱不足不静默少转，不改请求', async () => {
    const f = fixture({ gp: 106 })
    const req: CoinRequest = { op: 'transfer', from: hero, to: recipients, amounts: { gp: 100 }, each: false }
    const preview = await f.previewCoins(req)
    expect(preview.rows.map((r: { after: Coins }) => r.after.gp)).toEqual([6, 43, 33, 34])
    expect(preview.split?.extra).toEqual([{ purse: recipients[2], amounts: { gp: 1 } }])
    expect([f.a, f.b, f.c, f.d].map(w => w.writes)).toEqual([0, 0, 0, 0])
    await expect(f.applyCoins({ ...req, to: recipients.slice(0, 2), each: true })).rejects.toThrow()
    expect([f.a, f.b, f.c, f.d].map(w => w.writes)).toEqual([0, 0, 0, 0])
    expect(await f.applyCoins(req)).toEqual(preview)
    expect(req.amounts).toEqual({ gp: 100 })
    expect([f.a, f.b, f.c, f.d].map(w => w.system.currency.gp)).toEqual([6, 43, 33, 34])
  })

  it('容器路径、随身与容器双向、容器互转、容器给队友', async () => {
    const f = fixture({ gp: 12 })
    expect((await f.coinPurses(['a', 'b'], 'a')).wallets).toMatchObject([
      { purse: hero, currency: full({ gp: 12 }) }, { purse: bag, path: ['背包'] }, { purse: inner, path: ['背包', '钱袋'] },
      { purse: recipients[0], currency: full({ gp: 10 }) },
    ])
    for (const [from, to] of [[hero, bag], [bag, inner], [inner, hero], [hero, inner], [inner, recipients[0]]]) {
      const req: CoinRequest = { op: 'transfer', from, to: [to, to], amounts: { gp: 4 }, each: false }
      const preview = await f.previewCoins(req)
      expect(await f.applyCoins(req)).toEqual(preview)
    }
    expect([f.a.system.currency.gp, f.a.items.get('bag')!.system.currency.gp, f.a.items.get('inner')!.system.currency.gp, f.b.system.currency.gp]).toEqual([8, 0, 0, 14])
    await expect(f.applyCoins({ op: 'transfer', from: hero, to: [{ ...hero, containerId: null }], amounts: { gp: 1 }, each: false })).rejects.toThrow()
  })

  it('收入与官方换算：预览零写入，确认逐项一致，再换不写', async () => {
    const f = fixture({ gp: 106, sp: 25, cp: 4 })
    for (const [req, after] of [[{ op: 'add', purse: bag, amounts: { gp: 12345 } }, { gp: 12345 }], [{ op: 'convert', purse: hero }, { pp: 10, gp: 8, ep: 1, cp: 4 }]] as const) {
      const doc = req.purse.containerId ? f.a.items.get(req.purse.containerId)! : f.a
      const preview = await f.previewCoins(req)
      expect(preview.rows[0].after).toEqual(full(after))
      expect(doc.writes).toBe(0)
      expect(await f.applyCoins(req)).toEqual(preview)
      expect(doc.system.currency).toEqual(full(after))
    }
    expect((await f.applyCoins({ op: 'convert', purse: hero })).changed).toBe(false)
    expect(f.a.writes).toBe(1)
  })

  it('错误输入、缺失钱包和收款溢出均不得写入', async () => {
    const f = fixture({ gp: Number.MAX_SAFE_INTEGER })
    const invalid: Coins[] = [{ gp: 1.5 }, { cp: -1 }, { gp: Number.MAX_SAFE_INTEGER + 1 }, { xyz: 1 }, {}, { ep: 0 }, { gp: 1 }]
    for (const amounts of invalid) {
      await expect(f.applyCoins({ op: 'add', purse: hero, amounts })).rejects.toThrow()
    }
    await expect(f.applyCoins({ op: 'convert', purse: { actorId: 'gone' } })).rejects.toThrow()
    expect(f.a.writes).toBe(0)
    await expect(f.applyCoins({ op: 'transfer', from: hero, to: recipients, amounts: { gp: Number.MAX_SAFE_INTEGER }, each: false })).resolves.toMatchObject({ changed: true })
    const overflowing = fixture({ gp: Number.MAX_SAFE_INTEGER })
    await expect(overflowing.applyCoins({ op: 'transfer', from: hero, to: [recipients[0]], amounts: { gp: Number.MAX_SAFE_INTEGER }, each: false })).rejects.toThrow()
    expect([overflowing.a.writes, overflowing.b.writes]).toEqual([0, 0])
  })
})
