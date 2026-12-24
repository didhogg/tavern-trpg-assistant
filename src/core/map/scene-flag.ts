import { MAP_FLAG } from './data'

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** 改场景插件 flags 的一项（value = undefined → 删掉这项）。交回新场景对象（未经官方洗；flags 官方原样收）。 */
export function withSceneFlag<T extends Record<string, unknown>>(scene: T, key: string, value: unknown): T {
  const flags = isObject(scene.flags) ? scene.flags : {}
  const mine = { ...(isObject(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Record<string, unknown> : {}) }
  if (value === undefined) delete mine[key]
  else mine[key] = value
  return { ...scene, flags: { ...flags, [MAP_FLAG]: mine } }
}
