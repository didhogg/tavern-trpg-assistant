// 「文件与数据」一行的文字（D08 页签② 和地图管理 / 地图库树的 L3 文件行共用，设计 §5.4 规则 1）。
import type { CatalogEntry } from '../../core/map/content/catalog'
import { READERS } from '../../core/map/sources/registry'

export const formatName = (e: CatalogEntry): string => READERS.find((r) => r.id === e.format)?.label ?? ({ image: '图片', video: '视频', tiles: '瓦片', canvas: '空白画布' } as Record<string, string>)[e.format] ?? e.format
export const roleName = (e: CatalogEntry): string => `${e.role === 'base' ? (e.backup ? '备用底图' : '底图') : e.role === 'player' ? '玩家版' : '数据'}${e.version ? ` · ${e.version.name}` : ''}`
export const countText = (e: CatalogEntry): string => { const n = e.parts.reduce((s, p) => s + (p.count ?? 0), 0); return n > 0 ? `${n} 项` : '' }
export const stateText = (e: CatalogEntry): string => (e.state === 'needs-build' ? '需要重新读取' : e.state === 'error' ? `读取失败：${e.error ?? ''}` : e.state === 'no-reader' ? '已保存 · 暂不能在画布显示' : e.original === 'none' ? '原始文件缺失' : '')
