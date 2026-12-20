// P8-5B1：在线瓦片读不到时分哪几种、怎么说（content/tile-failure.ts）。原因文字取自 net.ts 抛的真实错误写法。
import { describe, expect, it } from 'vitest'
import { classifyTileFailure, tileFailureNote } from '../../src/core/map/content/tile-failure'
import { fetchBytes } from '../../src/core/map/content/net'

describe('分类（用 fetchBytes 真实抛出的错误）', () => {
  const run = (f: typeof fetch, online = () => true) => fetchBytes('https://t.example/1/2/3.png', { fetch: f, online }).then(() => '', (e: Error) => e.message)
  it('429 → 限流；断网 → 没联网；fetch 抛错 → 连不上或被拦；404 / 410 → 这一块不存在；500 → 别的', async () => {
    expect(classifyTileFailure(await run(async () => new Response('', { status: 429, headers: { 'retry-after': '30' } })))).toBe('limited')
    expect(classifyTileFailure(await run(async () => { throw new TypeError('Failed to fetch') }, () => false))).toBe('offline')
    expect(classifyTileFailure(await run(async () => { throw new TypeError('Failed to fetch') }))).toBe('blocked')
    expect(classifyTileFailure(await run(async () => new Response('', { status: 404, statusText: 'Not Found' })))).toBe('absent')
    expect(classifyTileFailure(await run(async () => new Response('', { status: 410 })))).toBe('absent')
    expect(classifyTileFailure(await run(async () => new Response('', { status: 500 })))).toBe('other')
  })
})
describe('提示', () => {
  it('没读不到的 = 不说话；少于 3 块的连不上 / 404 不吵', () => {
    expect(tileFailureNote({}, 10)).toBeNull()
    expect(tileFailureNote({ blocked: 2, absent: 2 }, 10)).toBeNull()
  })
  it('限流和断网 1 块就说（会自动重试）', () => {
    expect(tileFailureNote({ limited: 1 }, 5)).toMatch(/限流.*自动重试/)
    expect(tileFailureNote({ offline: 1 }, 5)).toMatch(/没联网.*联网后会自动重试/)
  })
  it('局部缺块（404）说「服务在这一片没有图」，不当故障；跟别的原因分开说', () => {
    const s = tileFailureNote({ absent: 5, blocked: 0 }, 20)!
    expect(s).toMatch(/这一片没有图（5 块不存在）：不是故障/)
    expect(s).not.toMatch(/连不上/)
  })
  it('一块都没画出来又连不上：整个服务的说法，不猜是跨站还是断了', () => {
    const s = tileFailureNote({ blocked: 6 }, 0)!
    expect(s).toMatch(/连不上，或不允许本插件跨站读取（浏览器没法区分）/)
  })
})
