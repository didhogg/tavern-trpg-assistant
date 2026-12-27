// 从一批已经展开的文件里分出 Foundry 模组（单元 3 · A，开发指令 §2、§3）。在 prepareInputs 之后、analyzeFiles 之前：模组里的文件归模组，不当散图、散 JSON 另建图。
//   只看文件自己写的：module.json 的内容、world.json 的内容、文件所在的目录。目录和 ZIP 走同一套（ZIP 展开后就是带路径的文件）。
//   每个文件只去一处：最里层的那个模组、散件、或排除（世界存档）。排除的不回到散件里。
import type { ImportInput } from '../../content/import'

type Doc = Record<string, unknown>
const isDoc = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** 说明一件没读成、没接上的事：在哪个包、哪个合集、哪条记录的哪个字段，为什么。 */
export interface FoundryIssue { code: string; reason: string; /** 包根目录（批内路径）。 */ root?: string; pack?: string; /** 记录在库里的原键，或 .db 的行号。 */ key?: string; field?: string; path?: string }
export interface PackDecl { name: string; label: string; /** 清单写的文档类型（type，旧写法 entity）。 */ type: string; path: string; raw: Doc }
export interface PackageRoot {
  /** 批内目录，带末尾的 /（最外层 = 空）。 */
  path: string
  id: string; title: string; version: string
  /** 清单原文，一个字段不动。 */
  manifest: Doc
  packs: PackDecl[]
  /** 包内相对路径 → 文件。文件夹和压缩包同一种：用到才取。 */
  files: Map<string, PackageFile>
}
/** 一份包内文件：大小先知道，内容用到才给（压缩包里的到这时才解）。 */
export interface PackageFile { size: number; blob(): Promise<Blob> }
/** 批里的一份：已经在手上的，或还在压缩包里没解的。 */
export type BatchFile = ImportInput | ({ path: string } & PackageFile)
export interface SplitRoots { /** 不归任何模组的：这时已经取出来了。 */ roots: PackageRoot[]; loose: ImportInput[]; issues: FoundryIssue[] }

export const ONLY_MANIFEST = '这里只拿到了清单，请拖入完整的模组文件夹或 ZIP。'
const WORLD = '这是 Foundry 的世界存档，不导入；请拖入模组文件夹或 ZIP。'
const dirOf = (p: string): string => p.slice(0, p.lastIndexOf('/') + 1)
const fileOf = (f: BatchFile): PackageFile => {
  if (!('file' in f)) return f
  const blob = f.file instanceof Blob ? f.file : new Blob([f.file])
  return { size: blob.size, blob: async () => blob }
}
const plain = (p: string): string => p.replace(/\\/g, '/').replace(/^(\.?\/)+/, '')

async function jsonOf(f: BatchFile): Promise<unknown> { try { return JSON.parse((await (await fileOf(f).blob()).text()).replace(/^\uFEFF/, '')) } catch { return undefined } }
/** 模组清单：有包编号（id，旧写法 name），并且至少写了一样清单才有的东西。别的软件的 module.json 不算。 */
const isModule = (v: unknown): v is Doc => isDoc(v) && !!(str(v.id) || str(v.name)) && (Array.isArray(v.packs) || ['title', 'compatibility', 'minimumCoreVersion', 'esmodules', 'scripts'].some((k) => k in v)) && !('system' in v && 'coreVersion' in v)
const isWorld = (v: unknown): v is Doc => isDoc(v) && !!str(v.system) && ['coreVersion', 'compatibility', 'minimumCoreVersion', 'systemVersion'].some((k) => k in v)

export async function splitRoots(inputs: readonly BatchFile[], signal?: AbortSignal): Promise<SplitRoots> {
  const issues: FoundryIssue[] = [], roots: PackageRoot[] = [], loose: ImportInput[] = []
  /** 目录 → 归谁（null = 排除）。 */
  const owner = new Map<string, PackageRoot | null>(), skip = new Set<BatchFile>(), named = (n: string): BatchFile[] => inputs.filter((f) => f.path.slice(f.path.lastIndexOf('/') + 1) === n)
  for (const f of named('module.json')) {
    signal?.throwIfAborted()
    const path = dirOf(f.path), others = inputs.filter((x) => x !== f && x.path.startsWith(path)), v = await jsonOf(f)
    if (!isModule(v)) {
      // 清单坏了、旁边确实放着合集：是一个坏包，不拆成一堆散图
      if (v === undefined && others.some((x) => x.path.startsWith(`${path}packs/`))) { owner.set(path, null); issues.push({ code: 'bad-manifest', root: path, path: f.path, reason: '模组清单读不出来，这个模组没有读' }) }
      continue
    }
    const packs = (Array.isArray(v.packs) ? v.packs : []).filter(isDoc).map((p): PackDecl => ({ name: str(p.name), label: str(p.label) || str(p.name), type: str(p.type) || str(p.entity), path: str(p.path), raw: p }))
    // 只选了清单：旁边没有别的文件；或是一个个挑的文件（没有目录），里面没有它写的合集
    if (!others.length || (!path && !others.some((x) => x.path.startsWith('packs/') || packs.some((p) => p.path && x.path.startsWith(plain(p.path)))))) { skip.add(f); issues.push({ code: 'manifest-only', root: path, path: f.path, reason: ONLY_MANIFEST }); continue }
    const root: PackageRoot = { path, id: str(v.id) || str(v.name), title: str(v.title) || str(v.id) || str(v.name), version: v.version === undefined ? '' : String(v.version), manifest: v, packs, files: new Map() }
    owner.set(path, root); roots.push(root)
  }
  for (const f of named('world.json')) {
    const path = dirOf(f.path)
    if (!isWorld(await jsonOf(f))) continue
    // 同一个目录既是模组又是世界：模组照读，世界自己的 data 目录不碰
    owner.set(owner.get(path) ? `${path}data/` : path, null)
    issues.push({ code: 'world', root: path, path: f.path, reason: WORLD })
  }
  for (const f of inputs) {
    if (skip.has(f)) continue
    let dir = dirOf(f.path)
    while (dir && !owner.has(dir)) dir = dirOf(dir.slice(0, -1))
    const to = owner.get(dir)
    if (to === undefined) loose.push('file' in f ? f : { path: f.path, file: await f.blob() })
    else if (to) to.files.set(f.path.slice(to.path.length), fileOf(f))
  }
  return { roots, loose, issues }
}

/** 清单和文档里写的路径 → 包内路径；指到包外面的 = null。旧写法 /packs/x、./packs/x、modules/<本包>/packs/x 都是包内。 */
export function insidePath(root: Pick<PackageRoot, 'id'>, path: string): string | null {
  const p = plain(path), own = `modules/${root.id}/`, rel = p.startsWith(own) ? p.slice(own.length) : p
  return rel.split('/').includes('..') || /^[a-z][a-z0-9+.-]*:/i.test(rel) ? null : rel
}
