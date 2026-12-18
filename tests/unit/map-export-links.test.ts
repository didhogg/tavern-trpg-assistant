// P8-2：导出时如实区分「只有链接」和「带着原件」（驾驶员 12-15：只含链接的包不能标成离线完整）。
import { describe, expect, it } from 'vitest'
import { linkOnlyOf } from '../../src/core/map/library/export'
import { MAP_FLAG } from '../../src/core/map/data'

describe('导出：只有链接的内容', () => {
  it('楼层底图 / 玩家版是网址、来源是在线服务 = 列出来，离线不完整', () => {
    const block = {
      scenes: [{ _id: 'S1', levels: [{ _id: 'L1', background: { src: 'https://img.example.test/a.webp' }, flags: { [MAP_FLAG]: { playerImage: 'https://img.example.test/a-player.webp' } } }] }],
      sources: [{ id: 'T', location: { kind: 'service', protocol: 'xyz', url: 'https://t.example.test/{z}/{x}/{y}.png' } }],
    }
    const r = linkOnlyOf(block, { objects: [] })
    expect(r.links.map((x) => [x.kind, x.url])).toEqual([['background', 'https://img.example.test/a.webp'], ['player', 'https://img.example.test/a-player.webp']])
    expect(r.services).toEqual([{ source: 'T', url: 'https://t.example.test/{z}/{x}/{y}.png' }])
    expect(r.offlineComplete).toBe(false)
  })
  it('底图都在图片表（trpg-asset）、来源都有原件 = 离线完整', () => {
    const block = { scenes: [{ _id: 'S1', levels: [{ _id: 'L1', background: { src: 'trpg-asset/abc.png' } }] }], sources: [{ id: 'G', files: [{ hash: 'h' }] }] }
    expect(linkOnlyOf(block, { objects: [] })).toEqual({ links: [], services: [], offlineComplete: true })
  })
  it('书架版本里的场景也算', () => {
    const r = linkOnlyOf({}, { objects: [{ data: { _id: 'S2', levels: [{ _id: 'L', background: { src: 'http://x.test/b.png' } }] } }] })
    expect(r.links).toHaveLength(1)
  })
})

describe('层级版本的链接（2V）', () => {
  it('其余版本的底图 / 玩家版是网址：导出时一并列为只有链接', () => {
    const block = { scenes: [{ _id: 'S', name: 'x', levels: [{ _id: 'L', name: '1F', background: { src: 'trpg-asset/a.png' }, flags: { 'trpg-assistant': { versions: [{ id: 'a', name: '白天' }, { id: 'b', name: '夜晚', src: 'https://example.org/night.png', playerImage: 'https://example.org/nightp.png' }] } } }] }] }
    const r = linkOnlyOf(block as never, { objects: [] })
    expect(r.links.map((x) => [x.kind, x.url])).toEqual([['background', 'https://example.org/night.png'], ['player', 'https://example.org/nightp.png']])
    expect(r.offlineComplete).toBe(false)
  })
})
