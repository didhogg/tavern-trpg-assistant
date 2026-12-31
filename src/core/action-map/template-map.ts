// 9 种官方 dnd5e 模板形状 → 插件地图 TemplateShape 与带行动元数据的 Region 文档（纯函数）。
import { CONE_ANGLE, templateRegion, type TemplateShape } from '../map/objects'
import { pxOf, type Scale } from '../map/measure-template'
import type { ActionTemplateData } from '../../rules/kernel/workflow-types'
import { MAP_FLAG } from '../map/data'

/** 按单位换算像素；未校准网格时按图宽百分比粗估，绝不编造尺数。 */
function lengthPx(rawValue: number | null, units: string | null, scale: Scale | null, sceneWidth: number): number {
  const fallback = scale ? 4 * scale.cellPx : Math.max(80, (sceneWidth || 1000) * 0.12)
  if (!(typeof rawValue === 'number' && rawValue > 0)) return fallback
  if (!scale) return Math.max(12, pxOf(Math.min(40, rawValue), null, sceneWidth || 1000))
  const u = String(units ?? 'ft').toLowerCase()
  const multiplier = u === 'm' ? 3.28084 : u === 'mi' ? 5280 : 1
  return Math.max(12, pxOf(rawValue * multiplier, scale, sceneWidth))
}

/**
 * 将全部 9 种官方模板形状（circle / sphere / cylinder / radius / cone / cube / square / line / wall）
 * 转成地图层可绘制与裁剪的 TemplateShape（画布坐标）。
 */
export function templateShapeFromOfficial(
  data: ActionTemplateData,
  origin: { x: number; y: number },
  scale: Scale | null,
  sceneWidth: number,
  rotation = 0,
): TemplateShape {
  const sizePx = lengthPx(data.size, data.units, scale, sceneWidth)
  const widthPx = lengthPx(data.width ?? (scale ? scale.cellPx * scale.unitsPerPx : 5), data.units, scale, sceneWidth)
  const kind = String(data.type ?? 'circle').toLowerCase()

  if (kind === 'circle' || kind === 'sphere' || kind === 'cylinder' || kind === 'radius') {
    return { type: 'circle', x: origin.x, y: origin.y, radius: sizePx }
  }
  if (kind === 'cone') {
    return { type: 'cone', x: origin.x, y: origin.y, radius: sizePx, angle: CONE_ANGLE, rotation, curvature: 'round' }
  }
  if (kind === 'cube' || kind === 'square') {
    return { type: 'rectangle', x: origin.x - sizePx / 2, y: origin.y - sizePx / 2, width: sizePx, height: sizePx, rotation }
  }
  if (kind === 'line' || kind === 'wall') {
    const thickness = data.width && data.width > 0 ? widthPx : Math.max(12, scale ? scale.cellPx : widthPx)
    return { type: 'line', x: origin.x, y: origin.y, length: sizePx, width: thickness, rotation }
  }
  return { type: 'circle', x: origin.x, y: origin.y, radius: sizePx }
}

export interface ActionTemplateMeta {
  actionName: string
  casterId: string
  concentrationEffectId?: string | null
  durationLabel?: string
  isEmanation?: boolean
  summonCastId?: string | null
  itemId?: string
  activityId?: string
}

/** 构造带官方 template 标记与行动元数据的 Region 文档（扩展字段一律收在 flags['trpg-assistant']）。 */
export function buildActionTemplateRegion(
  id: string,
  name: string,
  shape: TemplateShape,
  meta: ActionTemplateMeta,
  extra: { color?: string; levels?: string[]; locked?: boolean; clipWalls?: boolean } = {},
): Record<string, unknown> {
  const base = templateRegion(id, name, shape, extra)
  const flags = (base.flags ?? {}) as Record<string, unknown>
  const mine = (flags[MAP_FLAG] ?? {}) as Record<string, unknown>
  return {
    ...base,
    flags: {
      ...flags,
      [MAP_FLAG]: {
        ...mine,
        template: true,
        actionName: meta.actionName,
        casterId: meta.casterId,
        ...(meta.itemId ? { itemId: meta.itemId } : {}),
        ...(meta.activityId ? { activityId: meta.activityId } : {}),
        ...(meta.concentrationEffectId ? { concentrationEffectId: meta.concentrationEffectId } : {}),
        ...(meta.durationLabel ? { durationLabel: meta.durationLabel } : {}),
        ...(meta.isEmanation ? { isEmanation: true } : {}),
        ...(meta.summonCastId ? { summonCastId: meta.summonCastId } : {}),
      },
    },
  }
}

/** 读取留图模板上挂着的行动元数据（没有 = null）。 */
export function readActionTemplateMeta(region: Record<string, unknown> | null | undefined): ActionTemplateMeta | null {
  if (!region) return null
  const flags = region.flags as Record<string, unknown> | undefined
  const mine = flags?.[MAP_FLAG] as Record<string, unknown> | undefined
  if (!mine || typeof mine.casterId !== 'string' || typeof mine.actionName !== 'string') return null
  return {
    actionName: mine.actionName,
    casterId: mine.casterId,
    concentrationEffectId: typeof mine.concentrationEffectId === 'string' ? mine.concentrationEffectId : null,
    durationLabel: typeof mine.durationLabel === 'string' ? mine.durationLabel : undefined,
    isEmanation: mine.isEmanation === true,
    summonCastId: typeof mine.summonCastId === 'string' ? mine.summonCastId : null,
    itemId: typeof mine.itemId === 'string' ? mine.itemId : undefined,
    activityId: typeof mine.activityId === 'string' ? mine.activityId : undefined,
  }
}
