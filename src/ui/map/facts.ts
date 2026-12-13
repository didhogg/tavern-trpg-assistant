// 一张图的规格短句（地图管理两个视角、预览共用）：空白 / N 层 · 底图种类或像素尺寸。
import { initialLevelOf, isBlank, levelsOf, type SceneData } from '../../core/map/data'
import { baseOf } from '../../core/map/base'

export function sceneFacts(s: SceneData, depth?: number): string {
  const parts: string[] = []
  if (isBlank(s)) parts.push('空白')
  else {
    parts.push(`${levelsOf(s).length} 层`)
    // 瓦片图的 width×height 是网墨卡托世界坐标，不是像素：只写底图种类（同 base.ts 登记的名字）
    const base = baseOf(initialLevelOf(s))
    if (base.kind === 'tiles') parts.push('files' in base.tiles && base.tiles.files ? '本地瓦片' : '在线瓦片')
    else if (s.width && s.height) parts.push(`${s.width}×${s.height}`)
  }
  if (depth === 0) parts.push('顶层')
  return parts.join(' · ')
}
