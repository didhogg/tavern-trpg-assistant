// 小窗里的随机编号：按存档重建人、换算资料时每次一样（旧存档的改动按编号对回去）；用户动手加东西时每次都不一样。
// 2026-12-24：每次开门都从同一个起点发，“重开后头一件事加法杖”连做两次，第二支盖掉第一支；动作也一样（稿 §9.2 第 39 条）。
import { describe, expect, it } from 'vitest'
import { freely, installSeededCrypto, keepMode, withSeed } from '../../src/rules/kernel/frame/random'

/** 开一次小窗：装随机源、按固定种子起头（main.ts boot）。 */
function openFrame() {
  const target = { crypto: { getRandomValues: <T extends ArrayBufferView | null>(a: T): T => globalThis.crypto.getRandomValues(a as never) as T } as Crypto }
  const reseed = installSeededCrypto(target)
  reseed('kernel')
  return { reseed, id: () => [...target.crypto.getRandomValues(new Uint8Array(16))].join('.') }
}

describe('随机编号', () => {
  it('用户动手加的东西：每次重开后的头一个号都不一样', async () => {
    const first = openFrame(), a = await freely(async () => first.id())
    const again = openFrame(), b = await freely(async () => again.id())
    expect(a).not.toBe(b)
  })

  it('按存档重建人、换算资料照旧：同一个种子每次一样，中间夹着用户的改动也不挪位', async () => {
    const one = openFrame(), a = [one.id(), one.id()]
    const two = openFrame(), b = [two.id()]
    await freely(async () => { two.id(); two.id() })
    b.push(two.id())
    expect(b).toEqual(a)
  })

  it('加东西的半路换算资料：换算出来的编号照旧固定，换算完接着用不会重的号', async () => {
    const run = async () => {
      const f = openFrame()
      return freely(async () => {
        const converted = await keepMode(async () => { f.reseed('entry:item'); return f.id() })
        return { converted, own: f.id(), side: await withSeed('pack', async () => f.id()), after: f.id() }
      })
    }
    const a = await run(), b = await run()
    expect(b.converted).toBe(a.converted)
    expect(b.side).toBe(a.side)
    expect(b.own).not.toBe(a.own)
    expect(b.after).not.toBe(a.after)
  })

  it('建新人物：按这个人自己的种子发，读档重建时一样；命令出错也换得回来', async () => {
    const f = openFrame()
    const built = await freely(async () => { f.reseed('这个人的种子'); return [f.id(), f.id()] })
    f.reseed('这个人的种子')
    expect([f.id(), f.id()]).toEqual(built)
    f.reseed('x'); const want = f.id(); f.reseed('x')
    await expect(freely(async () => { throw new Error('半路出错') })).rejects.toThrow('半路出错')
    expect(f.id()).toBe(want)
  })
})
