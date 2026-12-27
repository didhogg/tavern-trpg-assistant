// 普通压缩包展开（P8-5B0，设计 §2）：压缩包只是运输容器，展开成「带包内路径的输入」，再走和文件夹同一套识别。
//   读目录、认加密、按条目解压、核对实际大小全部交 unzipit（成熟开源库，MIT，已随依赖安装；BlobReader 只读中央目录，不把整个压缩包读进内存，
//   条目按需逐个解压，实际输出和声明的大小对不上就报错）。unzipit 不核对内容校验值（CRC-32），所以每个条目解出来后再用 crc-32（成熟开源库，Apache-2.0）
//   对一遍中央目录里声明的 CRC：等长的单字节损坏（长度不变、解压不报错）也能发现，整个包按「不完整」拒收。这里只做门卫：条目数 / 展开字节 / 嵌套 / 压缩比 / 路径安全 / 加密 / 损坏，拒收 = 整个包不展开、零写入，原因写成人话。
//   专用工程包（KMZ、QGZ）和地图包（trpg-map）不在这里展开：它们各有自己的读取器 / 校验，原包字节完整保留。
import { BlobReader, unzipRaw, type ZipEntry } from 'unzipit'
import { buf as crc32Buf } from 'crc-32'
import type { ImportInput } from './import'
import type { BatchFile } from '../sources/readers/foundry-root'

/**
 * 展开限额。数值按本机真实大包实测定（work/p8-5b/b0/archive-measure.md）：单个压缩包展开后总量、单文件、条目数、嵌套层数、压缩比。
 * 压缩比只对「展开后不小」的条目查（几 KB 的表格压缩比天然很高，不算异常）。
 */
export interface ArchiveLimits { entries: number; entryBytes: number; totalBytes: number; depth: number; ratio: number; ratioFloor: number }
export const ARCHIVE_LIMITS: ArchiveLimits = {
  entries: 50_000,
  entryBytes: 768 * 1024 * 1024, // 单个文件展开后最大 768 MiB（天际最大的瓦片包 234 MB）
  totalBytes: 1024 * 1024 * 1024, // 一个压缩包展开后合计最大 1 GiB
  depth: 2, // 压缩包里再套一层普通压缩包可以，再多不行
  ratio: 1_000, // 展开 / 压缩 超过 1000 倍（且展开后 ≥ ratioFloor）= 疑似压缩炸弹
  ratioFloor: 64 * 1024 * 1024,
}

export type RefusalCode = 'too-large' | 'too-many' | 'too-deep' | 'ratio' | 'encrypted' | 'unsafe-path' | 'corrupt'
export interface Refusal { code: RefusalCode; message: string }
const MB = 1024 * 1024
const sizeText = (n: number): string => (n >= 1024 * MB ? `${(n / (1024 * MB)).toFixed(1)} GB` : `${Math.round(n / MB)} MB`)
const corrupt: Refusal = { code: 'corrupt', message: '压缩包不完整' }

const toBlob = (f: Blob | ArrayBuffer): Blob => (f instanceof Blob ? f : new Blob([f]))
/** 开头是不是 ZIP（本地文件头 / 空压缩包的结尾记录）。 */
export async function isZipBlob(b: Blob): Promise<boolean> {
  const h = new Uint8Array(await b.slice(0, 4).arrayBuffer())
  return h.length >= 4 && h[0] === 0x50 && h[1] === 0x4b && ((h[2] === 3 && h[3] === 4) || (h[2] === 5 && h[3] === 6))
}
/** 扩展名是 .zip = 普通压缩包（.kmz / .qgz / .trpgsave 等专用的各走各的）。 */
export const isPlainZipName = (name: string): boolean => /\.zip$/i.test(name)

const unsafe = (name: string): boolean => /^([a-z]:|\/|\\)/i.test(name) || name.split(/[\\/]/).includes('..') || [...name].some((c) => c.charCodeAt(0) < 32)

export interface ArchiveListing { entries: Array<{ path: string; size: number; compressed: number }>; total: number }
type Opened = { ok: true; files: ZipEntry[]; listing: ArchiveListing } | { ok: false; refusal: Refusal }

/** 里面有模组清单 = 模组包：文件用到才解，不受合计展开上限（单个文件上限、压缩比、路径、加密、嵌套照查）。 */
const isModulePack = (names: readonly string[]): boolean => names.some((n) => n === 'module.json' || n.endsWith('/module.json'))
/** 只看目录、不解压：条目数、声明的大小、加密、路径，门卫在这里先挡一道（解压时 unzipit 还会按声明的大小核对实际输出）。 */
async function open(blob: Blob, limits: ArchiveLimits): Promise<Opened> {
  let all: ZipEntry[]
  try { all = (await unzipRaw(new BlobReader(blob))).entries } catch { return { ok: false, refusal: corrupt } }
  const files = all.filter((e) => !e.isDirectory && !e.name.endsWith('/'))
  if (files.some((e) => e.encrypted)) return { ok: false, refusal: { code: 'encrypted', message: '需要密码，打不开' } }
  if (files.some((e) => unsafe(e.name))) return { ok: false, refusal: { code: 'unsafe-path', message: '里面有不安全的路径，整个包没有展开' } }
  if (files.length > limits.entries) return { ok: false, refusal: { code: 'too-many', message: `压缩包里文件太多（${files.length} 个，上限 ${limits.entries}），没有展开` } }
  const total = files.reduce((s, x) => s + x.size, 0)
  const big = files.find((x) => x.size > limits.entryBytes)
  if (big || (total > limits.totalBytes && !isModulePack(files.map((x) => x.name)))) return { ok: false, refusal: { code: 'too-large', message: `压缩包太大（展开后超过 ${sizeText(big ? limits.entryBytes : limits.totalBytes)}），没有展开` } }
  if (files.some((x) => x.size >= limits.ratioFloor && x.compressedSize > 0 && x.size / x.compressedSize > limits.ratio)) return { ok: false, refusal: { code: 'ratio', message: '压缩包的压缩比异常（疑似压缩炸弹），没有展开' } }
  const seen = new Set<string>()
  for (const x of files) { const k = x.name.replace(/\\/g, '/').toLowerCase(); if (seen.has(k)) return { ok: false, refusal: { code: 'unsafe-path', message: '里面有重名的路径，整个包没有展开' } }; seen.add(k) }
  return { ok: true, files, listing: { entries: files.map((x) => ({ path: x.name.replace(/\\/g, '/'), size: x.size, compressed: x.compressedSize })), total } }
}
export async function inspectZip(blob: Blob, limits: ArchiveLimits = ARCHIVE_LIMITS): Promise<{ ok: true; listing: ArchiveListing } | { ok: false; refusal: Refusal }> {
  const r = await open(blob, limits)
  return r.ok ? { ok: true, listing: r.listing } : r
}

/** 压缩包中央目录里声明的 CRC-32（unzipit 没有公开字段，读它内部保存的原始条目；读不到 = 无法核对 = 当作损坏，宁可拒收不放行）。 */
const declaredCrc = (e: ZipEntry): number | null => {
  const v = (e as unknown as { _rawEntry?: { crc32?: unknown } })._rawEntry?.crc32
  return typeof v === 'number' ? v >>> 0 : null
}
const CRC_CHUNK = 8 * 1024 * 1024
/** 分块算一个 Blob 的 CRC-32（不把整份读成一块大内存）。 */
export async function blobCrc32(b: Blob, signal?: AbortSignal): Promise<number> {
  let crc = 0
  for (let o = 0; o < b.size; o += CRC_CHUNK) {
    signal?.throwIfAborted()
    crc = crc32Buf(new Uint8Array(await b.slice(o, o + CRC_CHUNK).arrayBuffer()), crc)
  }
  return crc >>> 0
}

/** 展开出的一个文件：字节交给 Blob 保管（不在内存里再留一份），head = 开头几个字节（认格式用）。 */
export interface ExpandedFile { path: string; blob: Blob; head: Uint8Array }

/** 展开一个普通压缩包（路径带上前缀 = 压缩包自己在批里的路径，同一路径在不同包里互不串）。逐条解压；取消 = 抛 signal.reason。 */
export async function expandZip(blob: Blob, prefix: string, opts: { limits?: ArchiveLimits; signal?: AbortSignal; onProgress?: (done: number, total: number) => void } = {}): Promise<{ ok: true; files: ExpandedFile[] } | { ok: false; refusal: Refusal }> {
  const got = await open(blob, opts.limits ?? ARCHIVE_LIMITS)
  if (!got.ok) return got
  const files: ExpandedFile[] = []
  try {
    for (const e of got.files) {
      opts.signal?.throwIfAborted()
      const b = await e.blob()
      if (declaredCrc(e) !== await blobCrc32(b, opts.signal)) return { ok: false, refusal: corrupt }
      files.push({ path: `${prefix}${e.name.replace(/\\/g, '/')}`, blob: b, head: new Uint8Array(await b.slice(0, 4).arrayBuffer()) })
      opts.onProgress?.(files.length, got.files.length)
    }
  } catch (e) {
    if (opts.signal?.aborted) throw e
    return { ok: false, refusal: corrupt }
  }
  return { ok: true, files }
}

// ───────── 一批输入 → 展开后的输入 ─────────
export interface PreparedInputs {
  /** 展开后交给识别的输入（普通压缩包已换成它里面的文件，路径 = 压缩包路径 + 包内路径）。模组压缩包里的还没解，用到才取（splitRoots）。 */
  inputs: BatchFile[]
  /** 地图包（trpg-map：.trpgsave，或内含 trpg-manifest.json 的压缩包）：不展开，原样交给地图包的读法与校验。 */
  packages: ImportInput[]
  /** 拒收的压缩包：整个包不展开，零写入。 */
  refused: Array<{ path: string; reason: string; code: RefusalCode }>
  /** 展开了的压缩包（预览里写「压缩包 · 展开 N 份」）。 */
  archives: Array<{ path: string; entries: number }>
}
const PACKAGE_MANIFEST = 'trpg-manifest.json'
/** 地图包的扩展名（顶层和压缩包里面共用同一条判断）。 */
const isPackageName = (name: string): boolean => /\.trpgsave$/i.test(name)
/** 一个外层压缩包（连同里面套的）已经展开的条目数和字节：限额按整个外层包累计，不按每一层各算各的。 */
interface Used { entries: number; bytes: number }

export async function prepareInputs(list: readonly ImportInput[], opts: { limits?: ArchiveLimits; signal?: AbortSignal; onStep?: (path: string, done: number, total: number) => void } = {}): Promise<PreparedInputs> {
  const limits = opts.limits ?? ARCHIVE_LIMITS
  const out: PreparedInputs = { inputs: [], packages: [], refused: [], archives: [] }
  for (const input of list) {
    opts.signal?.throwIfAborted()
    const name = input.path.split('/').pop() ?? input.path
    if (isPackageName(name)) { out.packages.push(input); continue }
    const blob = toBlob(input.file)
    if (!isPlainZipName(name) || !(await isZipBlob(blob))) { out.inputs.push(input); continue } // 扩展名是 .zip 但不是压缩包：当普通文件交给识别（会如实写不认识）
    const r = await expandNested({ path: input.path, file: blob }, 1, { entries: 0, bytes: 0 })
    if (r === 'package') { out.packages.push(input); continue }
    if (r.ok) { out.inputs.push(...r.files); out.packages.push(...r.packages); out.archives.push({ path: input.path, entries: r.files.length }) } else out.refused.push({ path: input.path, reason: r.refusal.message, code: r.refusal.code })
  }
  return out

  async function expandNested(input: { path: string; file: Blob }, depth: number, used: Used): Promise<'package' | { ok: true; files: BatchFile[]; packages: ImportInput[] } | { ok: false; refusal: Refusal }> {
    const seen = await inspectZip(input.file, limits)
    if (!seen.ok) return seen
    if (seen.listing.entries.some((x) => x.path === PACKAGE_MANIFEST)) return 'package'
    // 累计：这一层的条目数和展开字节加上外层已经展开的，超了照样拒收（嵌套不能绕开总量）
    if (used.entries + seen.listing.entries.length > limits.entries) return { ok: false, refusal: { code: 'too-many', message: `压缩包里文件太多（含里面套的共超过 ${limits.entries} 个），没有展开` } }
    const module = isModulePack(seen.listing.entries.map((x) => x.path))
    if (!module && used.bytes + seen.listing.total > limits.totalBytes) return { ok: false, refusal: { code: 'too-large', message: `压缩包太大（含里面套的，展开后合计超过 ${sizeText(limits.totalBytes)}），没有展开` } }
    used.entries += seen.listing.entries.length
    used.bytes += seen.listing.total
    if (module) return lazyModule(input)
    const got = await expandZip(input.file, `${input.path}/`, { limits, ...(opts.signal ? { signal: opts.signal } : {}), onProgress: (d, t) => opts.onStep?.(input.path, d, t) })
    if (!got.ok) return got
    // 里面的地图包先记在这一层的局部清单里：整个外层包成功才并入总清单；外层被拒收，里面的地图包不能留在候选里
    const files: BatchFile[] = []
    const packages: ImportInput[] = []
    for (const f of got.files) {
      // 压缩包里的地图包（.trpgsave）：和顶层同一条规则，不展开、不进普通识别
      if (isPackageName(f.path)) { packages.push({ path: f.path, file: f.blob }); continue }
      // 压缩包里再套一层普通压缩包：同样展开，层数有限
      if (isPlainZipName(f.path) && await isZipBlob(f.blob)) {
        if (depth + 1 > limits.depth) return { ok: false, refusal: { code: 'too-deep', message: '压缩包套得太深，整个包没有展开' } }
        const inner = await expandNested({ path: f.path, file: f.blob }, depth + 1, used)
        if (inner === 'package') { packages.push({ path: f.path, file: f.blob }); continue }
        if (!inner.ok) return inner
        files.push(...inner.files)
        packages.push(...inner.packages)
        continue
      }
      files.push({ path: f.path, file: f.blob })
    }
    return { ok: true, files, packages }
  }

  /** 模组压缩包：只记目录；取哪份解哪份，解出来照旧核 CRC。 */
  async function lazyModule(input: { path: string; file: Blob }): Promise<{ ok: true; files: BatchFile[]; packages: ImportInput[] } | { ok: false; refusal: Refusal }> {
    const got = await open(input.file, limits)
    if (!got.ok) return got
    return {
      ok: true, packages: [],
      files: got.files.map((e) => {
        const path = `${input.path}/${e.name.replace(/\\/g, '/')}`
        return {
          path, size: e.size,
          async blob() {
            let b: Blob
            try { b = await e.blob() } catch (error) { throw new Error(`压缩包里的「${path}」解不开，压缩包不完整`, { cause: error }) }
            if (declaredCrc(e) !== await blobCrc32(b, opts.signal)) throw new Error(`压缩包里的「${path}」校验不过，压缩包不完整`)
            return b
          },
        }
      }),
    }
  }
}
