// P8-1 架构 §3 第 5、8 条：位置、格式、用途互相独立；访问失败和「没有读取器」分开；位置不许带密钥。
import { describe, expect, it } from 'vitest'
import { checkLocation, locationOf, readSources } from '../../src/core/map/sources/records'
import { AccessError, analyzeLocation, reachFiles, serviceReader } from '../../src/core/map/content/locations'
import type { MapContentService } from '../../src/core/map/content/service'

const file = { hash: 'h1', name: 'a.geojson', path: 'a.geojson', size: 3, mime: 'application/geo+json', asset: 'trpg-asset/h1.geojson' }
const base = { id: 's1', reader: 'geojson', entry: 'a.geojson', deps: [], open: {}, uses: [], view: {}, name: 'a.geojson', batch: 'b1', files: [file] }

describe('来源位置', () => {
  it('没写位置 = 本机资产库（现有存档全部照旧）', () => {
    const { sources, problems } = readSources({ sources: [base] })
    expect(problems).toEqual([])
    expect(locationOf(sources[0]!)).toEqual({ kind: 'asset' })
  })
  it('在线文件、资料库引用带原件表；在线服务可以没有原件表；位置写错的进 problems 不进视图', () => {
    const { sources, problems } = readSources({ sources: [
      { ...base, id: 'u', location: { kind: 'url', url: 'https://example.test/a.geojson' } },
      { ...base, id: 'l', location: { kind: 'library', pack: 'adventure-x', ref: 'map-1' } },
      { ...base, id: 'v', reader: 'none', entry: 'https://tiles.example.test/{z}/{x}/{y}.png', files: [], location: { kind: 'service', protocol: 'xyz', url: 'https://tiles.example.test/{z}/{x}/{y}.png' } },
      { ...base, id: 'bad', location: { kind: 'ftp' } },
      { ...base, id: 'nofile', files: [], location: { kind: 'url', url: 'https://example.test/a.geojson' } },
    ] })
    expect(sources.map((s) => s.id)).toEqual(['u', 'l', 'v'])
    expect(problems).toHaveLength(2)
  })
  it('地址带用户名密码、不是 http(s) = 不能写进存档和地图包；凭据编号可以', () => {
    expect(() => checkLocation({ kind: 'url', url: 'https://user:pw@example.test/a.json' })).toThrow(/用户名或密码/)
    expect(() => checkLocation({ kind: 'service', protocol: 'xyz', url: 'file:///etc/passwd' })).toThrow(/http/)
    expect(() => checkLocation({ kind: 'url', url: 'https://example.test/a.json', auth: { ref: 'cred-1' } })).not.toThrow()
  })
})

describe('拿数据：访问失败单独写', () => {
  const loc = { kind: 'url' as const, url: 'https://example.test/dir/%E5%9C%B0%E5%9B%BE.geojson' }
  it('在线文件拿到字节 = 一份导入输入，文件名取地址最后一段', async () => {
    const got = await reachFiles(loc, { fetchFile: async () => new ArrayBuffer(3) })
    expect(got.map((x) => x.path)).toEqual(['地图.geojson'])
  })
  it('取不到 = AccessError，写明位置和原话', async () => {
    const e = await reachFiles(loc, { fetchFile: async () => { throw new Error('HTTP 404') } }).catch((x: unknown) => x)
    expect(e).toBeInstanceOf(AccessError)
    expect(String((e as Error).message)).toMatch(/HTTP 404/)
    await expect(reachFiles(loc, {})).rejects.toBeInstanceOf(AccessError)
    await expect(reachFiles({ kind: 'library', pack: 'p', ref: 'r' }, { library: async () => [] })).rejects.toBeInstanceOf(AccessError)
  })
  it('在线服务：没登记能读它的读取器 = 没有读取器（不是访问失败），位置照样记下', async () => {
    expect(serviceReader('xyz')).toBe('none')
    const a = await analyzeLocation({} as MapContentService, { kind: 'service', protocol: 'xyz', url: 'https://tiles.example.test/{z}/{x}/{y}.png' }, {})
    expect(a.docs[0]).toMatchObject({ reader: 'none', files: [], location: { kind: 'service', protocol: 'xyz' } })
    expect(a.states[0]!.read).toMatchObject({ ok: false })
    expect(a.states[0]!.saved.ok).toBe(true)
  })
})
