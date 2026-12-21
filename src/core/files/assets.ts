import { assetHashOf, assetHashesInText } from './asset-ref'

/**
 * 收集数据里引用到的图片，导出存档时把这些图片一起打包。两种写法都认：{ $asset: 哈希 }，
 * 以及人物数据里的图片表地址 trpg-asset/<哈希>.<扩展名>（asset-ref.ts；Foundry 字段只能放字符串）。
 */
export function collectAssetHashes(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (typeof value === 'string') {
    const hash = assetHashOf(value)
    if (hash) out.add(hash)
    else for (const h of assetHashesInText(value)) out.add(h) // 行内标签里的地址（笔记附件药丸）
  } else if (Array.isArray(value)) {
    for (const item of value) collectAssetHashes(item, out)
  } else if (value && typeof value === 'object') {
    const obj = value as { $asset?: unknown }
    if (typeof obj.$asset === 'string') out.add(obj.$asset)
    for (const item of Object.values(obj)) collectAssetHashes(item, out)
  }
  return out
}

/**
 * 地图原件（P8-F F3）：来源记录原件表里的文件（{ hash, path, asset… }，asset 指着同一个哈希）。
 * 原件可以是任何格式（GeoPackage、Shapefile、PDF…），不是图片；导入存档 / 地图包时这些文件按哈希校验内容，不按图片校验。
 */
export function collectOriginalHashes(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) { for (const item of value) collectOriginalHashes(item, out); return out }
  if (!value || typeof value !== 'object') return out
  const o = value as { hash?: unknown; path?: unknown; asset?: unknown }
  if (typeof o.hash === 'string' && typeof o.path === 'string' && assetHashOf(o.asset) === o.hash) out.add(o.hash)
  for (const item of Object.values(value)) if (item && typeof item === 'object') collectOriginalHashes(item, out)
  return out
}
