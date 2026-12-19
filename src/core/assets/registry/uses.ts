// 用途登记（设计 §9.3.3 / §10.7 / §10.14）：素材能拿去干嘛。别处取素材只说「我要哪个用途」，格式、形状、设置、取景都读这里。
//   加一个用途 / 给用途加一个设置字段 = 这里加一行，选择器、详情、存入页的控件自动多出来，界面不改。
//   「待某阶段加字段」的用途 fields 先空着，到时在那一行补。
import type { FormatId } from './formats'

export type UseId = 'portrait' | 'token' | 'marker' | 'icon' | 'reference' | 'illustration' | 'attachment' | 'audio' | 'model3d'
export type Shape = 'portrait' | 'round' | 'square' | 'original'

/** 设置字段（A13 用途设置块的控件由它生成）。 */
export type FieldDef =
  | { key: string; label: string; kind: 'number-pair'; keys: [string, string]; min: number; max: number; default: [number, number]; unit?: string }
  | { key: string; label: string; kind: 'choice'; options: Array<{ value: string; label: string }>; default: string }
  | { key: string; label: string; kind: 'color-or-auto'; autoLabel: string; default: string | null }
  | { key: string; label: string; kind: 'toggle'; default: boolean; /** 只有单色 SVG 才能开（其他格式灰禁并写原因）。 */ needsMonochrome?: boolean; whyNot?: string }
  | { key: string; label: string; kind: 'crop'; default: { x: number; y: number; scale: number } }

export interface UseDef {
  id: UseId
  label: string
  /** 接受的格式。 */
  accepts: readonly FormatId[] | 'all'
  /** 素材小卡的形状（A15）。 */
  shape: Shape
  /** 选完图要不要先进取景框（头像：是；其余直接用默认取景，事后再调）。 */
  cropFirst: boolean
  fields: readonly FieldDef[]
  /** 这一单元就有真实接入吗（没有的用途先登记，界面里不出现假入口）。 */
  active: boolean
}

const crop = (): FieldDef => ({ key: 'view', label: '显示哪一块', kind: 'crop', default: { x: 0, y: 0, scale: 1 } })

export const USES: readonly UseDef[] = [
  { id: 'portrait', label: '头像', accepts: ['image', 'animated'], shape: 'portrait', cropFirst: true, active: true, fields: [crop()] },
  { id: 'token', label: '棋子', accepts: ['image', 'animated', 'video'], shape: 'round', cropFirst: false, active: true, fields: [
    { key: 'size', label: '占格', kind: 'number-pair', keys: ['width', 'height'], min: 0.5, max: 12, default: [1, 1], unit: '格' }, // 字段名照 Foundry 棋子 width / height
    { key: 'shape', label: '形状', kind: 'choice', options: [{ value: 'round', label: '圆' }, { value: 'square', label: '方' }, { value: 'none', label: '不加框' }], default: 'round' }, // ring.enabled（不加框 = 关）
    { key: 'ring', label: '框色', kind: 'color-or-auto', autoLabel: '按阵营', default: null }, // ring.colors.ring（按阵营 = 留空）
    { key: 'back', label: '底色', kind: 'color-or-auto', autoLabel: '无', default: null }, // ring.colors.background
    crop(), // texture 缩放与对齐
  ] },
  { id: 'marker', label: '战术标记', accepts: ['image', 'animated', 'video'], shape: 'round', cropFirst: false, active: false, fields: [] }, // P8-6 加字段
  { id: 'icon', label: '地图图标', accepts: ['image', 'animated'], shape: 'square', cropFirst: false, active: true, fields: [
    { key: 'tint', label: '跟随配色', kind: 'toggle', default: false, needsMonochrome: true, whyNot: '这张图不是单色的，不能跟随配色' },
    crop(),
  ] },
  { id: 'reference', label: '参考图', accepts: ['image'], shape: 'original', cropFirst: false, active: false, fields: [] },
  { id: 'illustration', label: '插图', accepts: ['image', 'animated'], shape: 'original', cropFirst: false, active: false, fields: [] }, // 本阶段停用（12-19）：不出空页签；旧插图卡在「未定用途」照常可见、记录不改；资料库导入里「插图」作为作者角色仍可浏览导入
  { id: 'attachment', label: '附件', accepts: 'all', shape: 'square', cropFirst: false, active: false, fields: [] },
  { id: 'audio', label: '音乐音效', accepts: ['audio'], shape: 'square', cropFirst: false, active: false, fields: [] }, // P8-7 加循环、音量
  { id: 'model3d', label: '3D 模型', accepts: ['model3d'], shape: 'square', cropFirst: false, active: false, fields: [] },
]

export const useDef = (id: string): UseDef | undefined => USES.find((u) => u.id === id)
export const activeUses = (): UseDef[] => USES.filter((u) => u.active)

/** 这个格式能不能用于这个用途；不能时给原因句（「棋子只能用图片、动图或视频」）。 */
export function acceptCheck(use: UseId, format: FormatId, formatLabels: (id: FormatId) => string): { ok: true } | { ok: false; why: string } {
  const u = useDef(use)
  if (!u) return { ok: false, why: '这个用途还不能用' }
  if (u.accepts === 'all' || u.accepts.includes(format)) return { ok: true }
  const names = u.accepts.map(formatLabels)
  return { ok: false, why: `${u.label}只能用${names.length > 1 ? `${names.slice(0, -1).join('、')}或${names[names.length - 1]}` : names[0]}` }
}

/** 一个用途的设置默认值（取用 / 存入时先带上；字段读登记，不写死）。 */
export function defaultSettings(use: UseId): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const f of useDef(use)?.fields ?? []) {
    if (f.kind === 'number-pair') { out[f.keys[0]] = f.default[0]; out[f.keys[1]] = f.default[1] } else out[f.key] = f.default
  }
  return out
}

/**
 * 作者图的角色 → 用途（返修 §0.2）：棋子图（作者的 token）→ 棋子，肖像（作者明确标注）→ 头像，插图 → 插图。
 * 没有对应角色的用途（地图图标等）在资料库里没有专属图，只能「兼容选图」显式选别的角色，原角色照实标出。
 */
export const ROLE_USE: Readonly<Record<string, UseId>> = { token: 'token', portrait: 'portrait', art: 'illustration' }
export const rolesOfUse = (use: string): string[] => Object.entries(ROLE_USE).filter(([, u]) => u === use).map(([r]) => r)
