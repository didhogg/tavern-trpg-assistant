// 地图界面里写在模板里的图标名，必须都在 ui/kit/icons.ts 的登记里（不在 = 画出来是空的，视频控制条的按钮就这样白板过一次）。
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ICONS } from '../../src/ui/kit/icons'

describe('地图界面用到的图标都登记了', () => {
  const dir = new URL('../../src/ui/map-next/', import.meta.url)
  const names = new Map<string, Set<string>>()
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.vue'))) {
    const text = readFileSync(new URL(f, dir), 'utf8')
    for (const m of text.matchAll(/<Icon\b[^>]*?\sname="([a-z0-9-]+)"/g)) (names.get(m[1]!) ?? names.set(m[1]!, new Set()).get(m[1]!)!).add(f)
    // :name="cond ? 'a' : 'b'" 里的字面量
    for (const m of text.matchAll(/<Icon\b[^>]*?:name="([^"]+)"/g)) {
      const e = m[1]!.trim()
      const t = /^[^?]+\?\s*'([a-z0-9-]+)'\s*:\s*'([a-z0-9-]+)'$/.exec(e) // 条件 ? 'a' : 'b'
      const lits = t ? [t[1]!, t[2]!] : /^'([a-z0-9-]+)'$/.test(e) ? [e.slice(1, -1)] : []
      for (const n of lits) (names.get(n) ?? names.set(n, new Set()).get(n)!).add(f)
    }
  }
  it('没有缺的', () => {
    const missing = [...names].filter(([n]) => !(n in ICONS)).map(([n, f]) => `${n}（${[...f].join('、')}）`)
    expect(missing).toEqual([])
  })
})
