// 3D 模型记录（P8-F，执行文档 §3 / 勘测 §5.3 ④）：这次只存、不画 3D（D3）。
//   整块地形 / 建筑用的模型挂在场景 flags["trpg-assistant"].models[]；单个物件以后 = 官方 Tile + flags 指向这里的编号。
//   { id, src（资产库原文件）, format, role, frame:{ upAxis, matrix? | bounds?, unitsPerSceneUnit? }, name?, preview? }
//   frame 记「模型自己的坐标怎么对到场景」：同一块地形 glb（Y 朝上、任意单位）和 stl（Z 朝上、毫米）各记各的（勘测 §5.1）。
import { z } from 'zod'
import { pluginFlags } from './data'

const vec3 = z.tuple([z.number(), z.number(), z.number()])
export const modelSchema = z.looseObject({
  id: z.string().min(1),
  src: z.string().min(1),
  format: z.enum(['glb', 'gltf', 'stl', 'obj', 'ply']),
  role: z.enum(['terrain', 'building', 'prop']),
  frame: z.looseObject({
    upAxis: z.enum(['y', 'z']),
    /** 模型 → 场景的 4×4（glTF 同款列主序，16 个数）。 */
    matrix: z.array(z.number()).length(16).optional(),
    /** 或者：模型外框（模型单位）对到场景矩形（像素）。 */
    bounds: z.object({ min: vec3, max: vec3, rect: z.object({ x: z.number(), y: z.number(), w: z.number().positive(), h: z.number().positive() }) }).optional(),
    /** 模型一个单位 = 多少场景高度单位（官方 grid.units）。 */
    unitsPerSceneUnit: z.number().positive().optional(),
  }),
  name: z.string().optional(),
  /** 俯视占位图（资产库地址；平面底座照常用）。 */
  preview: z.string().optional(),
  level: z.string().optional(),
})
export type MapModel = z.infer<typeof modelSchema>

/** 一张图上的模型记录（坏的跳过，原样留在存档里）。 */
export function modelsOf(scene: { flags?: Record<string, unknown> } | null | undefined): MapModel[] {
  const list = pluginFlags(scene).models
  if (!Array.isArray(list)) return []
  return list.flatMap((m) => { const p = modelSchema.safeParse(m); return p.success ? [p.data] : [] })
}
