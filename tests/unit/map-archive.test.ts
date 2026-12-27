// P8-5B0：普通压缩包展开的门卫（core/map/content/archive.ts）。压缩包全部现场用 fflate 造出来，预期按造包时写的内容逐项核对。
import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { ARCHIVE_LIMITS, expandZip, inspectZip, isPlainZipName, isZipBlob, prepareInputs } from '../../src/core/map/content/archive'

const zip = (files: Record<string, string | Uint8Array>, level: 0 | 6 = 6): Uint8Array => zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === 'string' ? strToU8(v) : v])), { level })
const small = { ...ARCHIVE_LIMITS, entries: 5, entryBytes: 1000, totalBytes: 1500, ratioFloor: 1000, ratio: 50 }
const text = (b: Uint8Array): string => new TextDecoder().decode(b)
const blob = (z: Uint8Array): Blob => new Blob([z as BlobPart])

describe('展开普通压缩包', () => {
  it('每个文件展开成「压缩包路径 + 包内路径」，字节和造包时一模一样；目录条目不算文件', async () => {
    const z = zip({ 'a/x.txt': 'hello', 'a/b/y.json': '{"k":1}', 'z.bin': new Uint8Array([1, 2, 3]) }, 0)
    const r = await expandZip(blob(z), 'p.zip/')
    expect(r.ok && r.files.map((f) => f.path).sort()).toEqual(['p.zip/a/b/y.json', 'p.zip/a/x.txt', 'p.zip/z.bin'])
    const bytes = async (p: string): Promise<Uint8Array> => new Uint8Array(await (r.ok ? r.files.find((f) => f.path === p)! : (undefined as never)).blob.arrayBuffer())
    expect(text(await bytes('p.zip/a/x.txt'))).toBe('hello')
    expect([...await bytes('p.zip/z.bin')]).toEqual([1, 2, 3])
  })
  it('同名文件在不同压缩包里互不串（路径带各自的压缩包路径）', async () => {
    const out = await prepareInputs([{ path: 'one.zip', file: new Blob([zip({ 'map.json': '1' }) as BlobPart]) }, { path: 'two.zip', file: new Blob([zip({ 'map.json': '2' }) as BlobPart]) }])
    expect(out.inputs.map((x) => x.path)).toEqual(['one.zip/map.json', 'two.zip/map.json'])
    expect(out.archives).toEqual([{ path: 'one.zip', entries: 1 }, { path: 'two.zip', entries: 1 }])
  })
  it('只看目录就把条目数、总量、单文件超限挡在展开之前', async () => {
    expect(await inspectZip(blob(zip({ a: '1', b: '1', c: '1', d: '1', e: '1', f: '1' })), small)).toMatchObject({ ok: false, refusal: { code: 'too-many' } })
    expect(await inspectZip(blob(zip({ a: 'x'.repeat(1200) })), small)).toMatchObject({ ok: false, refusal: { code: 'too-large' } })
    expect(await inspectZip(blob(zip({ a: 'x'.repeat(900), b: 'y'.repeat(900) })), small)).toMatchObject({ ok: false, refusal: { code: 'too-large' } })
    expect(await inspectZip(blob(zip({ a: 'x'.repeat(900) })), small)).toMatchObject({ ok: true, listing: { total: 900 } }) // 没超限的照常放行
  })
  it('压缩比异常（疑似压缩炸弹）拒收；小文件压缩比高不算', async () => {
    const bomb = zip({ a: new Uint8Array(900_000) })
    expect(await inspectZip(blob(bomb), { ...small, entryBytes: 5e6, totalBytes: 5e6, ratioFloor: 100_000 })).toMatchObject({ ok: false, refusal: { code: 'ratio' } })
    expect(await inspectZip(blob(zip({ a: new Uint8Array(900) })), { ...small, entryBytes: 5e6 })).toMatchObject({ ok: true })
  })
  it('路径不安全（绝对路径、..、盘符）或大小写重名：整个包不展开，零输出', async () => {
    expect(await inspectZip(blob(zip({ '../evil.txt': 'x' })))).toMatchObject({ ok: false, refusal: { code: 'unsafe-path', message: '里面有不安全的路径，整个包没有展开' } })
    expect(await inspectZip(blob(zip({ 'C:/x.txt': 'x' })))).toMatchObject({ ok: false, refusal: { code: 'unsafe-path' } })
    expect(await inspectZip(blob(zip({ 'a/X.txt': '1', 'a/x.txt': '2' })))).toMatchObject({ ok: false, refusal: { code: 'unsafe-path' } })
    const out = await prepareInputs([{ path: 'bad.zip', file: new Blob([zip({ '../evil.txt': 'x', 'ok.txt': 'y' }) as BlobPart]) }])
    expect(out.inputs).toEqual([])
    expect(out.refused).toEqual([{ path: 'bad.zip', code: 'unsafe-path', reason: '里面有不安全的路径，整个包没有展开' }])
  })
  it('损坏的包：「压缩包不完整」，不是别的原因', async () => {
    const z = zip({ a: 'hello world'.repeat(50) })
    expect(await inspectZip(blob(z.slice(0, z.length - 30)))).toMatchObject({ ok: false, refusal: { code: 'corrupt', message: '压缩包不完整' } })
    const out = await prepareInputs([{ path: 'half.zip', file: new Blob([z.slice(0, 40) as BlobPart]) }])
    expect(out.refused[0]).toMatchObject({ path: 'half.zip', code: 'corrupt' })
  })
  it('加密条目（库读出的加密标志）：写「需要密码，打不开」；没加密的不误报', async () => {
    const plain = zip({ a: 'x' })
    expect(await inspectZip(blob(plain))).toMatchObject({ ok: true })
    // 把中央目录里第一条的通用标志位第 0 位置 1（造一个「加密」的头；条目内容不动）
    const enc = plain.slice()
    const v = new DataView(enc.buffer)
    for (let i = enc.length - 22; i >= 0; i--) if (v.getUint32(i, true) === 0x06054b50) { const cd = v.getUint32(i + 16, true); v.setUint16(cd + 8, v.getUint16(cd + 8, true) | 1, true); break }
    expect(await inspectZip(blob(enc))).toMatchObject({ ok: false, refusal: { code: 'encrypted', message: '需要密码，打不开' } })
  })
  it('嵌套：里面再套一层普通压缩包可以展开；再多一层拒收', async () => {
    const inner = zip({ 'm.json': '1' })
    const mid = zip({ 'inner.zip': inner })
    const ok = await prepareInputs([{ path: 'top.zip', file: new Blob([zip({ 'mid.zip': mid, 'x.txt': 'x' }) as BlobPart]) }], { limits: { ...ARCHIVE_LIMITS, depth: 3 } })
    expect(ok.inputs.map((x) => x.path).sort()).toEqual(['top.zip/mid.zip/inner.zip/m.json', 'top.zip/x.txt'])
    const deep = await prepareInputs([{ path: 'top.zip', file: new Blob([zip({ 'mid.zip': mid }) as BlobPart]) }], { limits: { ...ARCHIVE_LIMITS, depth: 2 } })
    expect(deep.refused).toEqual([{ path: 'top.zip', code: 'too-deep', reason: '压缩包套得太深，整个包没有展开' }])
  })
  it('外层压缩包被拒收时，里面已经认出的地图包也不留在候选清单里；外层成功才带出里面的地图包', async () => {
    const pkg = zip({ 'trpg-manifest.json': '{}', 'maps/work.json': '{}' })
    const mid = zip({ 'inner.zip': zip({ 'm.json': '1' }) })
    const bad = await prepareInputs([{ path: 'top.zip', file: new Blob([zip({ 'a-pkg.zip': pkg, 'mid.zip': mid }) as BlobPart]) }], { limits: { ...ARCHIVE_LIMITS, depth: 2 } })
    expect(bad.refused.map((x) => x.code)).toEqual(['too-deep'])
    expect(bad.packages).toEqual([])
    expect(bad.inputs).toEqual([])
    const good = await prepareInputs([{ path: 'top.zip', file: new Blob([zip({ 'a-pkg.zip': pkg, 'x.txt': 'x' }) as BlobPart]) }])
    expect(good.refused).toEqual([])
    expect(good.packages.map((x) => x.path)).toEqual(['top.zip/a-pkg.zip'])
    expect(good.inputs.map((x) => x.path)).toEqual(['top.zip/x.txt'])
  })
  it('限额按整个外层包累计：每一层单独都没超，加起来超了照样拒收，零输出', async () => {
    const lim = { ...ARCHIVE_LIMITS, totalBytes: 1000, entryBytes: 1000, ratioFloor: 1e9 }
    const inner = zip({ 'b.txt': 'x'.repeat(700) })
    const outer = zip({ 'a.txt': 'x'.repeat(700), 'inner.zip': inner })
    expect((await inspectZip(blob(outer), lim)).ok).toBe(true) // 外层单看没超
    expect((await inspectZip(blob(inner), lim)).ok).toBe(true) // 里层单看也没超
    const r = await prepareInputs([{ path: 'top.zip', file: blob(outer) }], { limits: lim })
    expect(r.refused.map((x) => x.code)).toEqual(['too-large'])
    expect(r.inputs).toEqual([])
    expect(r.packages).toEqual([])
    expect(r.archives).toEqual([])
    const few = { ...ARCHIVE_LIMITS, entries: 3 }
    const r2 = await prepareInputs([{ path: 'top.zip', file: blob(zip({ 'a.txt': '1', 'inner.zip': zip({ 'x.txt': '1', 'y.txt': '2' }) })) }], { limits: few })
    expect(r2.refused.map((x) => x.code)).toEqual(['too-many'])
    expect(r2.inputs).toEqual([])
    // 没超累计就照常展开
    const ok = await prepareInputs([{ path: 'top.zip', file: blob(outer) }], { limits: { ...lim, totalBytes: 5000 } })
    expect(ok.refused).toEqual([])
    expect(ok.inputs.map((x) => x.path).sort()).toEqual(['top.zip/a.txt', 'top.zip/inner.zip/b.txt'])
  })
  it('压缩包里的 .trpgsave 和顶层同一条规则：进地图包清单，不进普通文件识别', async () => {
    const r = await prepareInputs([{ path: 'top.zip', file: blob(zip({ 'maps/x.trpgsave': 'pkg', 'readme.txt': 'r', 'deep.zip': zip({ 'y.trpgsave': 'p2' }) })) }])
    expect(r.packages.map((x) => x.path).sort()).toEqual(['top.zip/deep.zip/y.trpgsave', 'top.zip/maps/x.trpgsave'])
    expect(r.inputs.map((x) => x.path)).toEqual(['top.zip/readme.txt'])
  })
  it('地图包不展开：.trpgsave 一律、改名成 .zip 的看包里有没有 trpg-manifest.json；专用工程包（.kmz）原样留给读取器', async () => {
    const pkg = zip({ 'trpg-manifest.json': '{}', 'maps/work.json': '{}' })
    const out = await prepareInputs([
      { path: 'a.trpgsave', file: new Blob(['x']) },
      { path: 'renamed.zip', file: new Blob([pkg as BlobPart]) },
      { path: 'tour.kmz', file: new Blob([zip({ 'doc.kml': '<kml/>' }) as BlobPart]) },
      { path: 'loose.geojson', file: new Blob(['{}']) },
    ])
    expect(out.packages.map((x) => x.path)).toEqual(['a.trpgsave', 'renamed.zip'])
    expect(out.inputs.map((x) => x.path)).toEqual(['tour.kmz', 'loose.geojson'])
    expect(out.refused).toEqual([])
  })
  it('取消：展开过程中被取消就抛出，不留半截结果', async () => {
    const ctl = new AbortController()
    ctl.abort(new Error('已取消'))
    await expect(prepareInputs([{ path: 'a.zip', file: new Blob([zip({ a: 'x' }) as BlobPart]) }], { signal: ctl.signal })).rejects.toThrow('已取消')
  })
  it('名字和头的判断', async () => {
    expect(isPlainZipName('A.ZIP')).toBe(true)
    expect(isPlainZipName('a.kmz')).toBe(false)
    expect(await isZipBlob(blob(zip({ a: 'x' })))).toBe(true)
    expect(await isZipBlob(blob(new Uint8Array([1, 2, 3, 4])))).toBe(false)
  })
})

describe('内容校验（CRC-32）：长度不变的损坏也要拒收', () => {
  // 不改长度、不改压缩结构，只把存储（未压缩）条目里的一个字节改掉：unzipit 本身发现不了，坐标 12 会变成 52
  const corruptByte = (z: Uint8Array, needle: string, from: string, to: string): Uint8Array => {
    const out = z.slice()
    const at = new TextDecoder('latin1').decode(out).indexOf(needle)
    expect(at).toBeGreaterThan(-1)
    out[at + needle.indexOf(from)] = to.charCodeAt(0)
    return out
  }
  const geo = '{"type":"Point","coordinates":[12,34]}'
  it('存储条目等长损坏：整个包拒收（corrupt），零输出', async () => {
    const bad = corruptByte(zip({ 'a.geojson': geo }, 0), '[12,34]', '1', '5')
    const r = await expandZip(blob(bad), 'p.zip/')
    expect(r).toMatchObject({ ok: false, refusal: { code: 'corrupt' } })
    const out = await prepareInputs([{ path: 'p.zip', file: blob(bad) }, { path: 'other.geojson', file: new Blob([geo]) }])
    expect(out.inputs.map((x) => x.path)).toEqual(['other.geojson']) // 损坏的包零候选，别的独立输入不受影响
    expect(out.refused).toMatchObject([{ path: 'p.zip', code: 'corrupt' }])
  })
  it('没损坏的存储条目和压缩条目都照常展开', async () => {
    expect((await expandZip(blob(zip({ 'a.geojson': geo }, 0)), 'p.zip/')).ok).toBe(true)
    expect((await expandZip(blob(zip({ 'a.geojson': geo.repeat(50) }, 6)), 'p.zip/')).ok).toBe(true)
  })
  it('套在里面的普通压缩包损坏：外层整个拒收', async () => {
    const inner = corruptByte(zip({ 'a.geojson': geo }, 0), '[12,34]', '1', '5')
    const outer = zip({ 'inner.zip': inner, 'ok.txt': 'x' }, 0)
    const out = await prepareInputs([{ path: 'outer.zip', file: blob(outer) }])
    expect(out.inputs).toEqual([])
    expect(out.refused).toMatchObject([{ path: 'outer.zip', code: 'corrupt' }])
  })
})

describe('模组压缩包：用到才解', () => {
  const lim = { ...ARCHIVE_LIMITS, totalBytes: 100 }
  const module = { 'm/module.json': '{"id":"m","packs":[]}', 'm/big.txt': 'x'.repeat(500), 'm/b.txt': 'y' }
  const blobOfZip = (o: Record<string, string>): Blob => new Blob([zipSync(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new TextEncoder().encode(v)])), { level: 0 }) as BlobPart])
  it('不受合计展开上限；取到才解，内容一致；没有清单的照旧拒收', async () => {
    const got = await prepareInputs([{ path: 'm.zip', file: blobOfZip(module) }], { limits: lim })
    expect([got.refused, got.inputs.map((x) => x.path).sort()]).toEqual([[], ['m.zip/m/b.txt', 'm.zip/m/big.txt', 'm.zip/m/module.json']])
    const big = got.inputs.find((x) => x.path.endsWith('big.txt'))!
    expect('file' in big).toBe(false)
    if (!('file' in big)) expect([big.size, await (await big.blob()).text()]).toEqual([500, 'x'.repeat(500)])
    const plain = await prepareInputs([{ path: 'p.zip', file: blobOfZip({ 'big.txt': 'x'.repeat(500) }) }], { limits: lim })
    expect(plain.refused.map((x) => x.code)).toEqual(['too-large'])
    const one = await prepareInputs([{ path: 'm.zip', file: blobOfZip(module) }], { limits: { ...lim, entryBytes: 100 } })
    expect(one.refused.map((x) => x.code)).toEqual(['too-large'])
  })
  it('内容损坏（长度不变）：取那一份时报出来', async () => {
    const bytes = new Uint8Array(await blobOfZip(module).arrayBuffer())
    bytes[bytes.indexOf('y'.charCodeAt(0), bytes.indexOf('x'.charCodeAt(0)) + 500)] = 'z'.charCodeAt(0)
    const got = await prepareInputs([{ path: 'm.zip', file: new Blob([bytes as BlobPart]) }])
    const b = got.inputs.find((x) => x.path.endsWith('b.txt'))!
    if (!('file' in b)) await expect(b.blob()).rejects.toThrow('校验不过')
    expect('file' in b).toBe(false)
  })
})
