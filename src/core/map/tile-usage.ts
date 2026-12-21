// 场景图块用了哪些贴图、用在哪（P8-5D 步骤 4，设计 §9.4 / §10.2 / §10.4）：纯函数，不碰界面和存储。
//   · 「本战役在用」按各场景实际摆放现算：同一张贴图一条，带件数（12 件）；一件一个对象身份，跨层只算一件。
//   · 「用在哪」按场景 + 楼层列出件数，能定位到第一件。
//   · 换贴图的影响预览：这张地图（场景）里用同一贴图的几件、分布在哪些楼层。
import { levelsOf } from './data'
import { sceneTilesOf, type SceneTile } from './scene-frame'

/** 场景最少要有的几个字段（SceneData 的子集，测试好造）。 */
export interface TileScene { _id: string; name?: string; tiles?: unknown; levels?: unknown; [k: string]: unknown }

export interface TilePlace { scene: string; sceneName: string; /** 没分楼层的场景 = ''。 */ level: string; levelName: string; count: number; /** 这一处的第一件（定位用）。 */ firstId: string }
export interface TileUsage { src: string; count: number; places: TilePlace[] }

const NO_LEVEL = ''
const tilesOnly = (scene: TileScene, limited = false): SceneTile[] => sceneTilesOf(scene as never).filter((t) => t.kind === 'tile' && !(limited && t.hidden))

/** 贴图地址是不是官方原件路径（既不是本机图库地址也不是网址）：导入时没配上文件的图块就是这种，「找回原贴图」只认它。 */
export const isOriginalPath = (src: string): boolean => !!src && !/^(trpg-asset\/|https?:|data:|blob:)/.test(src)

/**
 * 各场景用到的贴图（按地址去重；空地址不算）；件数 = 摆了几件，places = 在哪些场景、楼层。
 * limited = 限知视角：作者隐藏的图块不算（和画布、选择同一个范围，不会通过素材页的件数、用在哪、定位查到藏起来的东西）。
 * 文件回收、引用保护、完整备份不走这里（要看全部实际数据），别传 limited。
 */
export function tileUsages(scenes: readonly TileScene[], opts: { limited?: boolean } = {}): TileUsage[] {
  const out = new Map<string, TileUsage>()
  for (const scene of scenes) {
    const lv = new Map(levelsOf(scene as never).map((l) => [l._id, l.name ?? ''] as const))
    for (const t of tilesOnly(scene, opts.limited)) {
      if (!t.src) continue
      const u = out.get(t.src) ?? { src: t.src, count: 0, places: [] }
      u.count += 1
      // 跨多层的图块只记在它第一层（一物一件，不重复计数）
      const level = t.levels[0] ?? NO_LEVEL
      const p = u.places.find((x) => x.scene === scene._id && x.level === level)
      if (p) p.count += 1
      else u.places.push({ scene: scene._id, sceneName: String(scene.name ?? ''), level, levelName: lv.get(level) ?? '', count: 1, firstId: t.id })
      out.set(t.src, u)
    }
  }
  return [...out.values()].sort((a, b) => b.count - a.count || a.src.localeCompare(b.src))
}

/** 一个场景里用某张贴图的全部图块（含各楼层）；`sight: 'limited'` 时看不到作者隐藏的图块，也不会被批量改到。 */
export function sameTextureTiles(scene: TileScene, src: string, opts: { limited?: boolean } = {}): SceneTile[] {
  return tilesOnly(scene, opts.limited).filter((t) => t.src === src)
}

export interface ReplaceImpact { count: number; byLevel: Array<{ level: string; levelName: string; count: number }> }
/** 换掉全部同贴图图块前的影响预览：几件、各在哪层。 */
export function replaceImpact(scene: TileScene, tiles: readonly SceneTile[]): ReplaceImpact {
  const lv = new Map(levelsOf(scene as never).map((l) => [l._id, l.name ?? ''] as const))
  const by = new Map<string, number>()
  for (const t of tiles) by.set(t.levels[0] ?? NO_LEVEL, (by.get(t.levels[0] ?? NO_LEVEL) ?? 0) + 1)
  return { count: tiles.length, byLevel: [...by.entries()].map(([level, count]) => ({ level, levelName: lv.get(level) ?? '', count })) }
}

/** 换贴图的比例提示：新旧长宽比差 5% 以上才算不同（给「会按原尺寸拉伸」的提醒）。 */
export function aspectChanged(from: { w: number; h: number }, to: { w: number; h: number }): boolean {
  if (!(from.w > 0 && from.h > 0 && to.w > 0 && to.h > 0)) return false
  return Math.abs(from.w / from.h / (to.w / to.h) - 1) > 0.05
}

/** 「找回原贴图」的候选配对：按原路径的文件名（不分大小写、不看目录）找本机文件；0 个 / 多个都交回，让界面问用户，不猜。 */
export function recoverCandidates(originalPath: string, files: ReadonlyArray<{ name: string }>): number[] {
  const base = (p: string): string => decodeURIComponent(p.split(/[\\/]/).pop() ?? p).toLowerCase()
  const want = base(originalPath)
  return files.flatMap((f, i) => (base(f.name) === want ? [i] : []))
}

/** 选的文件带了所在文件夹路径、并且和作者原路径从尾巴起至少两段一样（文件夹 + 文件名）= 有路径佐证；只有文件名 = 没有。 */
export function pathAgrees(originalPath: string, picked: string | undefined): boolean {
  const seg = (p: string): string[] => p.split(/[\\/]/).filter(Boolean).map((x) => { try { return decodeURIComponent(x).toLowerCase() } catch { return x.toLowerCase() } })
  const a = seg(originalPath), b = seg(picked ?? '')
  let n = 0
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++
  return n >= 2
}
