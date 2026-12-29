import type { ActorGetter, Operate } from './commands-items'

export type Coins = Record<string, number>
export type Purse = { actorId: string; containerId?: string | null }
export type CoinRequest =
  | { op: 'add' | 'spend'; purse: Purse; amounts: Coins }
  | { op: 'transfer'; from: Purse; to: Purse[]; amounts: Coins; each: boolean }
  | { op: 'convert'; purse: Purse }
export interface PurseRow { purse: Purse; name: string; path: string[]; currency: Coins | null }
export interface CoinPurses { keys: string[]; wallets: PurseRow[] }
export interface CoinRow { purse: Purse; before: Coins; after: Coins; changed: string[] }
export interface CoinPreview {
  rows: CoinRow[]; changed: boolean; shortfall?: Coins
  change?: { missing: string[]; broken: Coins; used: Coins; returned: Coins }
  shortage?: { key: string; need: number; have: number }
  split?: { perShare: Coins; extra: { purse: Purse; amounts: Coins }[]; total: Coins; eachTotal: Coins | null }
}

type Patch = Record<string, Coins | number>
type Wallet = { system: { currency: Coins }; update: (patch: Patch) => Promise<unknown> }
type CurrencyConfig = Record<string, { conversion: number }>
const g = globalThis as typeof globalThis & {
  CONFIG: { DND5E: { currencies: CurrencyConfig } }
  CurrencyUtil: { doSimplifyCoins: (amounts: Coins, options: object) => Coins }
  dnd5e: { applications: {
    CurrencyManager: { convertCurrency: (doc: Wallet) => Promise<unknown> }
    Award: { awardCurrency: (amounts: Coins, docs: Wallet[], config: { each: boolean; origin?: Wallet }) => Promise<void> }
  } }
}

export const purseKey = (p: Purse): string => JSON.stringify([p.actorId, p.containerId ?? null])
function pursesOf(req: CoinRequest): Purse[] {
  if (req.op !== 'transfer') return [req.purse]
  if (!req.to.length) throw Error('请至少选择一个收款钱包')
  if (req.to.some(p => purseKey(p) === purseKey(req.from))) throw Error('不能转给同一个钱包')
  return [req.from, ...new Map(req.to.map(p => [purseKey(p), p])).values()]
}
export const coinActorIds = (req: CoinRequest): string[] => [...new Set((req.op === 'transfer' ? [req.from, ...req.to] : [req.purse]).map(p => p.actorId))]

function safe(n: number): number {
  if (!Number.isSafeInteger(n) || n < 0) throw Error('钱币数量必须是非负的安全整数')
  return n
}
const entries = (keys: string[], value: (key: string) => number): Coins => Object.fromEntries(keys.map(k => [k, value(k)]))
const nonzero = (coins: Coins): Coins => Object.fromEntries(Object.entries(coins).filter(([, n]) => n > 0))
const currencyOf = (doc: Wallet, keys: string[]): Coins => entries(keys, k => safe(doc.system.currency[k] ?? 0))
const update = (doc: Wallet, currency: Coins) => doc.update({ 'system.currency': currency })
function draft(currency: Coins): Wallet {
  return { system: { currency: { ...currency } }, async update(patch) {
    if (patch['system.currency']) this.system.currency = { ...patch['system.currency'] as Coins }
    for (const [key, value] of Object.entries(patch)) if (key.startsWith('system.currency.')) this.system.currency[key.slice('system.currency.'.length)] = value as number
  } }
}

function faces(config: CurrencyConfig) {
  const smallest = Math.max(...Object.values(config).map(c => c.conversion))
  return Object.entries(config).map(([key, c]) => ({ key, value: BigInt(Math.round(smallest / c.conversion)) }))
    .sort((a, b) => a.value < b.value ? -1 : a.value > b.value ? 1 : 0)
}
type Faces = ReturnType<typeof faces>
const total = (coins: Coins, sizes: Faces): bigint => sizes.reduce((sum, { key, value }) => sum + BigInt(coins[key] ?? 0) * value, 0n)
const simplify = (value: bigint, sizes: Faces): Coins => g.CurrencyUtil.doSimplifyCoins({ [sizes[0].key]: safe(Number(value)) }, {})

function spend(before: Coins, amounts: Coins, sizes: Faces) {
  const keys = Object.keys(before)
  const short = total(amounts, sizes) - total(before, sizes)
  if (short > 0n) return { shortfall: simplify(short, sizes) }
  const paid = entries(keys, k => Math.min(before[k], amounts[k] ?? 0))
  const after = entries(keys, k => before[k] - paid[k])
  let due = total(amounts, sizes) - total(paid, sizes)
  if (!due) return { after }
  const missing = keys.filter(k => (amounts[k] ?? 0) > paid[k])
  for (const { key, value } of sizes) {
    const n = Math.min(after[key], Number(due / value))
    after[key] -= n
    due -= BigInt(n) * value
  }
  if (due) {
    const coin = sizes.find(({ key, value }) => after[key] && value > due)
    if (!coin) throw Error('无法完成钱币找零')
    after[coin.key]--
    for (const [key, n] of Object.entries(simplify(coin.value - due, sizes))) after[key] = safe(after[key] + n)
  }
  const broken: Coins = {}, used: Coins = {}, returned: Coins = {}
  const smallestMissing = sizes.find(({ key }) => missing.includes(key))!.value
  for (const { key, value } of sizes) {
    const diff = before[key] - after[key] - paid[key]
    if (diff < 0) returned[key] = -diff
    else if (diff > 0) (value > smallestMissing ? broken : used)[key] = diff
  }
  return { after, change: { missing, broken, used, returned } }
}

/** One path for simulation and application; preflight official routines before they touch live documents. */
export async function runCoins(request: CoinRequest, resolve: (purse: Purse) => Wallet, apply = false): Promise<CoinPreview> {
  const config = g.CONFIG.DND5E.currencies, keys = Object.keys(config)
  const purses = pursesOf(request), docs = purses.map(resolve), before = docs.map(d => currencyOf(d, keys))
  const copies = before.map(draft)
  const { Award, CurrencyManager } = g.dnd5e.applications
  const results = (wallets: Wallet[], extra: Partial<CoinPreview> = {}): CoinPreview => {
    const rows = wallets.map((doc, i) => {
      const after = currencyOf(doc, keys)
      return { purse: purses[i], before: before[i], after, changed: keys.filter(k => after[k] !== before[i][k]) }
    })
    return { rows, changed: rows.some(r => r.changed.length > 0), ...extra }
  }
  const verified = (plan: CoinPreview) => {
    if (apply && plan.rows.some(({ after }, i) => keys.some(k => after[k] !== docs[i].system.currency[k]))) throw Error('实际钱包变化和预览不一致')
    return plan
  }
  if (request.op === 'convert') {
    await CurrencyManager.convertCurrency(copies[0])
    const result = results(copies), sizes = faces(config)
    if (total(result.rows[0].after, sizes) !== total(before[0], sizes)) throw Error('这笔钱超出官方换算的精确范围')
    if (apply && result.changed) await CurrencyManager.convertCurrency(docs[0])
    return verified(result)
  }
  const amounts = nonzero(Object.fromEntries(Object.entries(request.amounts ?? {}).map(([key, n]) => {
    if (!Object.hasOwn(config, key)) throw Error(`未知币种：${key}`)
    return [key, safe(n)]
  })))
  if (!Object.keys(amounts).length) throw Error('请至少填一种钱币的数量')
  if (request.op === 'transfer') {
    const shares = docs.length - 1
    const multiplied = Object.fromEntries(Object.entries(amounts).map(([k, n]) => [k, n * shares]))
    const eachTotal = Object.values(multiplied).every(Number.isSafeInteger) ? multiplied : null
    if (request.each && !eachTotal) throw Error('每份金额乘以份数超出安全整数范围')
    const required = request.each ? eachTotal! : amounts
    const award = (wallets: Wallet[]) => Award.awardCurrency({ ...amounts }, wallets.slice(1), { each: request.each, origin: wallets[0] })
    const lacking = Object.entries(required).find(([key, need]) => before[0][key] < need)
    if (apply && lacking) throw Error(`${lacking[0].toUpperCase()} 不够：要 ${lacking[1]}，现有 ${before[0][lacking[0]]}`)
    if (!lacking) await award(copies)
    let shared: Coins[]
    if (!request.each && !lacking) shared = copies.slice(1).map((doc, i) => entries(keys, k => safe(doc.system.currency[k]) - before[i + 1][k]))
    else {
      const empty = entries(keys, () => 0), targets = purses.slice(1).map(() => draft(empty))
      await Award.awardCurrency({ ...amounts }, targets, { each: false })
      shared = targets.map(doc => doc.system.currency)
    }
    const perShare = nonzero(entries(keys, k => shared.reduce((min, row) => Math.min(min, row[k]), Infinity)))
    const extra = shared.flatMap((row, i) => {
      const extra = nonzero(entries(keys, k => row[k] - (perShare[k] ?? 0)))
      return Object.keys(extra).length ? [{ purse: purses[i + 1], amounts: extra }] : []
    })
    const split = { total: required, eachTotal, perShare, extra }
    if (lacking) return results(copies, { shortage: { key: lacking[0], need: lacking[1], have: before[0][lacking[0]] }, split })
    const result = results(copies, { split }) // validates all destinations before a live write
    if (apply) await award(docs)
    return verified(result)
  }
  const plan = request.op === 'spend' ? spend(before[0], amounts, faces(config)) : { after: entries(keys, k => safe(before[0][k] + (amounts[k] ?? 0))) }
  if (plan.shortfall) {
    if (apply) throw Error('钱包里的钱不够支付')
    return results(copies, { shortfall: plan.shortfall })
  }
  await update(copies[0], plan.after!)
  const result = results(copies, plan.change && { change: plan.change })
  if (apply && result.changed) await update(docs[0], plan.after!)
  return verified(result)
}

export function createCoinCommands(operate: Operate, actor: ActorGetter) {
  const resolve = (p: Purse): Wallet => {
    const a = actor(p.actorId), doc = p.containerId ? a?.items.get(p.containerId) : a
    if (!doc?.system?.currency || (p.containerId && doc.type !== 'container')) throw Error('找不到这个钱包')
    return doc
  }
  return {
    coinPurses: (actorIds: string[], ownerActorId: string) => operate([], async () => {
      const keys = Object.keys(g.CONFIG.DND5E.currencies), wallets: PurseRow[] = []
      for (const actorId of new Set(actorIds)) {
        const a = actor(actorId)
        if (!a) continue
        const row = (doc: typeof a, purse: Purse, path: string[]) => wallets.push({ purse, path, name: doc.name, currency: doc.system?.currency ? currencyOf(doc, keys) : null })
        row(a, { actorId }, [])
        if (actorId !== ownerActorId) continue
        for (const item of a.items.values()) {
          if (item.type !== 'container') continue
          const path: string[] = [], seen = new Set<string>()
          for (let doc = item, id = item.id; doc?.type === 'container' && !seen.has(id); id = doc.system.container, doc = a.items.get(id)) {
            seen.add(id); path.unshift(doc.name)
          }
          row(item, { actorId, containerId: item.id }, path)
        }
      }
      return { keys, wallets }
    }),
    previewCoins: (request: CoinRequest) => operate([], () => runCoins(request, resolve)),
    applyCoins: (request: CoinRequest) => operate([], () => runCoins(request, resolve, true), coinActorIds(request)),
  }
}
