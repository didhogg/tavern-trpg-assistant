// 昼夜和全局照明（6C-1 §3）：读、写场景上的这几项。纯函数。
//   暗度：官方 environment.darknessLevel；当前版本自己带暗度的（VTT 多版本底图），读写都走那个版本。
//   全局照明：只写 environment.globalLight.enabled，bright、darkness.min/max 等原样留着。
//   环境光颜色：插件标记 flags['trpg-assistant'].ambientColor；不写 = 跟着昼夜走。原件的 environment.base / dark 不动。
import { MAP_FLAG, pluginFlags, type LevelData } from './data'
import { currentVersionOf } from './versions'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const obj = (v: unknown): Doc => (isObj(v) ? v : {})
const clamp = (n: number): number => Math.max(0, Math.min(1, n))

export interface EnvState { darkness: number; global: boolean; color: string | null }
export type EnvPatch = Partial<EnvState>

const levelOf = (scene: Doc, level: string | null): Doc | null => (Array.isArray(scene.levels) ? (scene.levels as Doc[]).find((l) => l._id === level) ?? null : null)
/** 这一层自己带暗度的那个版本（没有 = null）。at = 认定某个版本（撤销用）；不给 = 现在这个。 */
function versionDarkness(scene: Doc, level: string | null, at?: string | null): { id: string; darkness: number } | null {
  if (at === null) return null
  const l = levelOf(scene, level) as unknown as LevelData | null
  const v = !l ? null : at === undefined ? currentVersionOf(l) : ((pluginFlags(l) as { versions?: Array<{ id: string; environment?: Doc }> }).versions ?? []).find((x) => x.id === at) ?? null
  const d = v?.environment?.darkness
  return v && typeof d === 'number' ? { id: v.id, darkness: d } : null
}
/** 暗度现在记在哪个版本上；null = 记在整张图上。撤销要写回同一处。 */
export const darknessHome = (scene: Doc, level: string | null): string | null => versionDarkness(scene, level)?.id ?? null

export function envState(scene: Doc, level: string | null): EnvState {
  const env = obj(scene.environment), own = versionDarkness(scene, level), color = obj(obj(scene.flags)[MAP_FLAG]).ambientColor
  return {
    darkness: clamp(own ? own.darkness : typeof env.darknessLevel === 'number' ? env.darknessLevel : 0),
    global: obj(env.globalLight).enabled === true,
    color: typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : null,
  }
}

export function withEnv(scene: Doc, level: string | null, patch: EnvPatch, at?: string | null): Doc {
  let out = scene
  if (patch.darkness !== undefined) {
    const own = versionDarkness(out, level, at), darkness = clamp(patch.darkness)
    if (own) out = {
      ...out,
      levels: (out.levels as Doc[]).map((l) => {
        if (l._id !== level) return l
        const flags = pluginFlags(l as unknown as LevelData) as Doc
        const versions = (flags.versions as Doc[]).map((v) => (v.id === own.id ? { ...v, environment: { ...obj(v.environment), darkness } } : v))
        return { ...l, flags: { ...obj(l.flags), [MAP_FLAG]: { ...flags, versions } } }
      }),
    }
    else out = { ...out, environment: { ...obj(out.environment), darknessLevel: darkness } }
  }
  if (patch.global !== undefined) out = { ...out, environment: { ...obj(out.environment), globalLight: { ...obj(obj(out.environment).globalLight), enabled: patch.global } } }
  if (patch.color !== undefined) {
    const { ambientColor: _old, ...mine } = obj(obj(out.flags)[MAP_FLAG])
    out = { ...out, flags: { ...obj(out.flags), [MAP_FLAG]: patch.color ? { ...mine, ambientColor: patch.color } : mine } }
  }
  return out
}
