// 地图库界面共用的显示字（条目种类）。
import type { EntryKind } from '../../../core/map/library/merge'

export const KIND_LABEL: Record<EntryKind | 'file', string> = { scene: '地图设置', layer: '图层', feature: '要素', note: '笔记', nfolder: '笔记文件夹', source: '地图文件', file: '地图文件内容' }

/** 版本的日期（被覆盖改写过的按改写时间）：2026-12-13。 */
export function dayOf(v: { createdAt: number; editedAt?: number } | undefined): string {
  if (!v) return ''
  const d = new Date(v.editedAt ?? v.createdAt)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
