// P8-1 架构 §3 第 5、8 条：位置、格式、用途互相独立；访问失败和「没有读取器」分开；位置不许带密钥。
import { describe, expect, it } from 'vitest'
import { checkLocation, locationOf, readSources, shownLocation, shownUrl } from '../../src/core/map/sources/records'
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

describe('P8-2 第一步：地址里的密钥不进存档、报错不露完整地址', () => {
  it('登记了的临时授权 / 密钥参数 = 不能写进存档；普通参数可以', () => {
    for (const q of ['access_token=t0p', 'X-Amz-Signature=abc', 'X-Goog-Signature=abc', 'sig=abc&sv=2024', 'Signature=a&Key-Pair-Id=b', 'api_key=1', 'key=1', 'token=1'])
      expect(() => checkLocation({ kind: 'url', url: `https://example.test/a.geojson?${q}` })).toThrow(/临时授权或密钥/)
    expect(() => checkLocation({ kind: 'url', url: 'https://example.test/a.geojson#access_token=t0p' })).toThrow(/临时授权或密钥/)
    expect(() => checkLocation({ kind: 'url', url: 'https://example.test/a.geojson?format=json&layer=2' })).not.toThrow()
    expect(() => checkLocation({ kind: 'service', protocol: 'xyz', url: 'https://tiles.example.test/{z}/{x}/{y}.png?token=1' })).toThrow(/临时授权或密钥/)
  })
  it('报错里只有不带参数的地址（没登记的密钥写法也不露）', () => {
    expect(shownUrl('https://u:p@example.test/a/%E5%9C%B0.geojson?weird_secret=XYZ#f')).toBe('https://example.test/a/地.geojson?…')
    expect(shownLocation({ kind: 'url', url: 'https://example.test/a?q=SECRET' })).not.toMatch(/SECRET/)
    let msg = ''
    try { checkLocation({ kind: 'url', url: 'https://example.test/a?token=SECRET' }) } catch (e) { msg = String(e) }
    expect(msg).not.toMatch(/SECRET/)
  })
  it('访问失败的报错、错误对象里的位置都不带参数', async () => {
    const e = await reachFiles({ kind: 'url', url: 'https://example.test/a.geojson?weird=SECRET' }, { fetchFile: async () => { throw new Error('HTTP 403') } }).catch((x: unknown) => x) as AccessError
    expect(e).toBeInstanceOf(AccessError)
    expect(e.message).not.toMatch(/SECRET/)
    expect(JSON.stringify(e.location)).not.toMatch(/SECRET/)
  })
  it('带密钥的在线文件：取一次、只留原件、来源不记这个地址', async () => {
    const svc = fakeSvc({})
    const a = await analyzeLocation(svc, { kind: 'url', url: 'https://example.test/a.geojson?X-Amz-Signature=SECRET' }, { fetchFile: async () => new Blob(['{}']) })
    expect(a.docs[0]!.location).toBeUndefined()
    expect(a.problems[0]).toMatch(/没有记下这个地址/)
    expect(JSON.stringify(a)).not.toMatch(/SECRET/)
  })
})

describe('P8-2 第二步：在线文件按入口写明的相对引用补取依赖', () => {
  it('同站相对依赖去取，别的网站不取；取不到的写进 problems；三层以内', async () => {
    const asked: string[] = []
    const svc = fakeSvc({ 'proj.qgs': ['data/a.gpkg', 'https://other.test/x.gpkg'], 'data/a.gpkg': [] })
    const a = await analyzeLocation(svc, { kind: 'url', url: 'https://example.test/maps/proj.qgs?format=1' }, { fetchFile: async (u) => { asked.push(u); if (u.includes('other')) throw new Error('不该取'); return new Blob(['x']) } })
    expect(asked).toEqual(['https://example.test/maps/proj.qgs?format=1', 'https://example.test/maps/data/a.gpkg'])
    expect(a.problems.some((p) => /别的网站/.test(p))).toBe(true)
    expect(a.docs.every((d) => d.location?.kind === 'url')).toBe(true)
  })
  it('依赖 404：入口照样导入，problems 写明哪个依赖、原因', async () => {
    const svc = fakeSvc({ 'proj.qgs': ['data/a.gpkg'] })
    const a = await analyzeLocation(svc, { kind: 'url', url: 'https://example.test/proj.qgs' }, { fetchFile: async (u) => { if (u.endsWith('.gpkg')) throw new Error('HTTP 404'); return new Blob(['x']) } })
    expect(a.problems.find((p) => /依赖「data\/a.gpkg」没取到.*HTTP 404/.test(p))).toBeTruthy()
  })
})

/** 只够跑 analyzeLocation 的假后台：wanted = 每个入口「要哪些文件」（模拟 claim 的 wanted），原件只记路径。 */
function fakeSvc(wants: Record<string, string[]>): MapContentService {
  const files = (inputs: Array<{ path: string }>) => inputs.map((x) => ({ hash: 'h-' + x.path, name: x.path.split('/').pop()!, path: x.path, size: 1, mime: 'application/octet-stream', asset: 'trpg-asset/h-' + x.path }))
  return {
    reader: () => ({
      ingest: async (inputs: Array<{ path: string }>) => ({ files: files(inputs), added: inputs.map((x) => 'h-' + x.path), unreadable: [] }),
      claim: async (fs: Array<{ path: string }>) => {
        const have = new Set(fs.map((f) => f.path))
        const wanted: Record<string, string[]> = {}
        for (const f of fs) { const w = (wants[f.path] ?? []).filter((p) => !have.has(p) && !/^[a-z]+:/i.test(p)); const abs = (wants[f.path] ?? []).filter((p) => /^[a-z]+:/i.test(p)); if (w.length || abs.length) wanted[f.path] = [...w, ...abs] }
        return { sources: [], unread: fs.map((f) => f.path), problems: [], ...(Object.keys(wanted).length ? { wanted } : {}) }
      },
    }),
  } as unknown as MapContentService
}
