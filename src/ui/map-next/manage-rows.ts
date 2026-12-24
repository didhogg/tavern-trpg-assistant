// 勾选地图（放入本战役、导出时的那几棵）：勾父带子，可单独取消；只勾子图 = 子图自己；勾集头 = 整集。行在 tree-model.ts。
import type { SceneData } from '../../core/map/data'
import { descendantsOf } from '../../core/map/tree'

export type Check = 'all' | 'some' | 'none'

/** 切换一张图：勾上 = 它和它名下所有图一起；取消 = 只取消它自己和它名下所有图（父图保持）。 */
export function toggleScene(selected: ReadonlySet<string>, scene: string, scenes: readonly SceneData[], on: boolean): Set<string> {
  const out = new Set(selected)
  const family = [scene, ...descendantsOf(scenes, scene)]
  for (const id of family) { if (on) out.add(id); else out.delete(id) }
  return out
}
export function toggleAtlas(selected: ReadonlySet<string>, atlasScenes: readonly SceneData[], on: boolean): Set<string> {
  const out = new Set(selected)
  for (const s of atlasScenes) { if (on) out.add(s._id); else out.delete(s._id) }
  return out
}
export function checkOf(selected: ReadonlySet<string>, ids: readonly string[]): Check {
  const n = ids.filter((id) => selected.has(id)).length
  return n === 0 ? 'none' : n === ids.length ? 'all' : 'some'
}
