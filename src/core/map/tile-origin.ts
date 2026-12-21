// 图块的「原件依据」（P8-5D 返工 R3-2）：导入的 FVTT 场景，作者原来写了哪些图块、用的哪些贴图文件、各自原始相对路径。
//   依据只认三样已经存着的东西：来源记录（map.sources[]：这一批导入的原件表，含原始相对路径）、
//   来源里作者原样的 Scene（图块的原始位置、尺寸、旋转、贴图写法）、以及「这张图是这份来源放进来的」（来源的用途里写着这张图）。
//   文件名只用来在同一批原件表里对文件，不拿它去证明「就是原来那张」；同名多份、路径对不上都不配，不猜。
//   纯函数，不碰界面和存储；读来源的异步动作在 stores/map.ts。
import { assetHashOf } from '../files/asset-ref'
import { fvttFileRefs, refFileName } from './sources/readers/json'
import type { OriginalFile } from './sources/types'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)

/** 同一批原件表里按「引用路径」找文件：先按完整路径，再按文件名（同名多份 = 分不清，不配）。vtt.ts 导入时用的同一条规则。 */
export function fileResolver(files: readonly OriginalFile[]): (ref: string) => OriginalFile | undefined {
  const byPath = new Map(files.map((f) => [f.path.replace(/^\/+/, '').toLowerCase(), f]))
  const byName = new Map<string, OriginalFile[]>()
  for (const f of files) byName.set(refFileName(f.path), [...(byName.get(refFileName(f.path)) ?? []), f])
  return (ref) => byPath.get(ref.replace(/^\/+/, '').toLowerCase()) ?? (byName.get(refFileName(ref))?.length === 1 ? byName.get(refFileName(ref))![0] : undefined)
}

/** 本图自带的一张贴图：作者原来写在图块里的、导入时配上了原件的那些。 */
export interface OwnTile { /** 作者只在隐藏的图块里用过它（限知视角不列，不泄露隐藏内容）。 */ hiddenOnly: boolean; /** 导入后的本机地址。 */ src: string; /** 作者原来的文件名（去掉扩展名）。 */ name: string; /** 原始相对路径。 */ path: string; source: string; sourceId: string }

const baseName = (p: string): string => { const f = decodeURIComponentSafe(p.split(/[\\/]/).pop() ?? p); return f.replace(/\.[^.]+$/, '') }
function decodeURIComponentSafe(s: string): string { try { return decodeURIComponent(s) } catch { return s } }

/** 这个来源里作者原样的场景，图块引用到的、配上原件的贴图（含现在一处都没用的；按本机地址去重）。 */
export function ownTilesOf(doc: { id: string; name: string; entry?: string; files: readonly OriginalFile[] }, originalScene: unknown): OwnTile[] {
  const resolve = fileResolver(doc.files.filter((f) => f.path !== doc.entry))
  const out = new Map<string, OwnTile>()
  const tiles = isObject(originalScene) && Array.isArray(originalScene.tiles) ? originalScene.tiles.filter(isObject) : []
  for (const r of fvttFileRefs(originalScene).filter((x) => x.where === 'tile')) {
    const f = resolve(r.src)
    if (!f) continue
    const users = tiles.filter((t) => isObject(t.texture) && t.texture.src === r.src)
    const hiddenOnly = users.length > 0 && users.every((t) => t.hidden === true)
    const had = out.get(f.asset)
    if (had) { had.hiddenOnly = had.hiddenOnly && hiddenOnly; continue }
    out.set(f.asset, { src: f.asset, name: baseName(f.path), path: f.path, source: doc.name, sourceId: doc.id, hiddenOnly })
  }
  return [...out.values()]
}

/**
 * 作者原来的这一件图块，贴图换成导入后的本机地址（和现在场景里的图块同一种写法，可以直接拿来恢复）。
 * 找不到（作者场景里没有这个编号）= null；贴图在原件里配不上时贴图保持作者原路径（恢复后仍是「读不到」，不装作有）。
 */
export function originalTile(doc: { files: readonly OriginalFile[]; entry?: string }, originalScene: unknown, tileId: string): Doc | null {
  const list = isObject(originalScene) && Array.isArray(originalScene.tiles) ? originalScene.tiles : []
  const t = list.find((x) => isObject(x) && x._id === tileId)
  if (!isObject(t)) return null
  const out = structuredClone(t) as Doc
  const tex = isObject(out.texture) ? out.texture : null
  if (tex && typeof tex.src === 'string' && tex.src) {
    const f = fileResolver(doc.files.filter((x) => x.path !== doc.entry))(tex.src)
    if (f) tex.src = f.asset
  }
  return out
}

/** 恢复原样时，哪些「改过」：按人话分组（位置 / 大小 / 旋转 / 透明度 / 贴图 / 叠放 / 隐藏）。完全一样 = 空。 */
const GROUPS: Array<{ label: string; keys: string[] }> = [
  { label: '位置', keys: ['x', 'y'] },
  { label: '大小', keys: ['width', 'height', 'texture.scaleX', 'texture.scaleY'] },
  { label: '旋转', keys: ['rotation'] },
  { label: '透明度', keys: ['alpha'] },
  { label: '贴图', keys: ['texture.src'] },
  { label: '叠放', keys: ['elevation', 'sort'] },
  { label: '隐藏', keys: ['hidden'] },
]
/** 官方没写就是默认值（导入时官方类会把默认值补上，不算「改过」）。 */
const DEFAULTS: Record<string, unknown> = { 'texture.scaleX': 1, 'texture.scaleY': 1, alpha: 1, rotation: 0, elevation: 0, sort: 0, hidden: false }
const pick = (o: Doc, key: string): unknown => key.split('.').reduce<unknown>((acc, k) => (isObject(acc) ? acc[k] : undefined), o) ?? DEFAULTS[key]
export function changedTileParts(original: Doc, current: Doc): string[] {
  return GROUPS.filter((g) => g.keys.some((k) => JSON.stringify(pick(original, k)) !== JSON.stringify(pick(current, k)))).map((g) => g.label)
}

/** 恢复原样会写回的字段（位置、大小、旋转、透明度、贴图、叠放、隐藏）；楼层归属等导入时被官方类整理过的字段不动。 */
const RESTORE_KEYS = ['x', 'y', 'width', 'height', 'rotation', 'alpha', 'texture', 'elevation', 'sort', 'hidden'] as const
/** 恢复用的补丁：这些字段按作者原样写回去；作者没写、现在多出来的清掉。图块编号不动。 */
export function restorePatch(original: Doc, current: Doc): Doc {
  const patch: Doc = {}
  for (const k of RESTORE_KEYS) { if (k in original) patch[k] = original[k]; else if (k in current) patch[k] = undefined }
  return patch
}

/** 一个本机地址（任一写法）对应哪个来源文件名：「本战役在用」里给贴图起名用（按文件内容哈希对，不按文件名）。 */
export function namesByHash(docs: ReadonlyArray<{ files: readonly OriginalFile[] }>): Map<string, string> {
  const out = new Map<string, string>()
  for (const d of docs) for (const f of d.files) { const h = assetHashOf(f.asset); if (h && !out.has(h)) out.set(h, baseName(f.path)) }
  return out
}
