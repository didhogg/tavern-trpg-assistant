import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { upstreamKey, upstreamMessages } from '../../tools/lib/upstream-messages.mjs'

const zh = (): Record<string, unknown> => JSON.parse(readFileSync('vendor/foundry/modules/plutonium/lang/zh.json', 'utf8'))
const flatten = (o: Record<string, unknown>, pre = ''): Record<string, string> => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? Object.entries(flatten(v as Record<string, unknown>, `${pre}${k}.`)) : [[`${pre}${k}`, String(v)]]))

describe('作者字串提取范围（驾驶员 12-06 D9）：资料包里物品 / 特性 / 法术带的动作名也提取', () => {
  it('官方资料包写的动作名（如镣铐的 Attempt Escape）在提取结果里，出处标明是 system.activities', async () => {
    const rows = await upstreamMessages('vendor/foundry')
    const row = rows.find((r: { text: string }) => r.text === 'Attempt Escape')
    expect(row).toBeTruthy()
    expect(row!.origins.some((o: string) => o.includes('.system.activities.'))).toBe(true)
    expect(row!.key).toBe(upstreamKey('Attempt Escape'))
  }, 60_000)
  it('原有的进阶标题仍在提取结果里（扩范围没有丢旧的）', async () => {
    const rows = await upstreamMessages('vendor/foundry')
    expect(rows.some((r: { origins: string[] }) => r.origins.some((o) => o.includes('.system.advancement')))).toBe(true)
  }, 60_000)
})

describe('生成的中文包：动作名有译文的能取到，已定稿的界面字不被盖过', () => {
  const flat = flatten(zh())
  it('作者程序写死的动作名 Attack 有键（徒手打击的动作名）', () => {
    expect(flat[upstreamKey('Attack')]).toBe('攻击')
  })
  it('已有键一个没丢；界面字底稿里已定稿的 Hide 仍是「隐藏」，没被动作名里同一个词的自动译法（表皮）盖过', () => {
    expect(flat[upstreamKey('Hide')]).toBe('隐藏')
    expect(flat[upstreamKey('Unarmed Strike')]).toBe('徒手打击')
  })
})
