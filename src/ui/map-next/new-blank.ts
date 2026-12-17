// D09 页签② 新建空白图的表单校验（设计 1A 单元卡「五态规范·错误」）：纯函数，界面只显示结果。
import { parentOf, type SceneData } from '../../core/map/data'

/** 地图名与新建集名的字数上限（设计 Q3：60）。 */
export const NAME_MAX = 60
export const DUP_MESSAGE = '当前位置已有同名地图，请换个名称'

/** 地图集名称的校验（「编辑地图集」「移至其他集 · 新建并移入」共用）：必填、首尾 trim、≤60 字、同战役不重名。 */
export function atlasNameError(name: string, atlases: ReadonlyArray<{ _id: string; name: string }>, exceptId?: string): string {
  const n = name.trim()
  if (!n) return '请输入地图集名称'
  if (n.length > NAME_MAX) return `地图集名称最多 ${NAME_MAX} 个字符`
  if (atlases.some((a) => a._id !== exceptId && a.name.trim() === n)) return '已有同名地图集，请换个名称'
  return ''
}

export interface BlankForm {
  name: string
  /** 现有地图集编号；null = 默认地图集（后端自动建）；'__new__' = 原地新建，名字在 newAtlasName。 */
  atlas: string | null
  newAtlasName: string
  parent: string | null
}
export const NEW_ATLAS = '__new__'

export interface BlankCheck { name?: string; atlas?: string; ok: boolean }

/** 首尾 trim；空名、超长、同集同上级重名都在原地拦。不同集或不同上级允许重名。atlasScenes = 目标集里已有的图。 */
export function checkBlank(f: BlankForm, atlasScenes: SceneData[]): BlankCheck {
  const out: BlankCheck = { ok: true }
  const name = f.name.trim()
  if (!name) out.name = '请输入地图名称'
  else if (name.length > NAME_MAX) out.name = `地图名称最多 ${NAME_MAX} 个字符`
  else if (f.atlas !== NEW_ATLAS && atlasScenes.some((s) => s.name.trim() === name && (parentOf(s) ?? null) === (f.parent ?? null))) out.name = DUP_MESSAGE
  if (f.atlas === NEW_ATLAS) {
    const a = f.newAtlasName.trim()
    if (!a) out.atlas = '请输入新地图集的名称'
    else if (a.length > NAME_MAX) out.atlas = `地图集名称最多 ${NAME_MAX} 个字符`
  }
  out.ok = !out.name && !out.atlas
  return out
}
