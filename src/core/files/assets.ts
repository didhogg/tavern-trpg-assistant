import { assetHashOf } from './asset-ref'

/**
 * 收集数据里引用到的图片，导出存档时把这些图片一起打包。两种写法都认：{ $asset: 哈希 }，
 * 以及人物数据里的图片表地址 trpg-asset/<哈希>.<扩展名>（asset-ref.ts；Foundry 字段只能放字符串）。
 */
export function collectAssetHashes(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (typeof value === 'string') {
    const hash = assetHashOf(value)
    if (hash) out.add(hash)
  } else if (Array.isArray(value)) {
    for (const item of value) collectAssetHashes(item, out)
  } else if (value && typeof value === 'object') {
    const obj = value as { $asset?: unknown }
    if (typeof obj.$asset === 'string') out.add(obj.$asset)
    for (const item of Object.values(obj)) collectAssetHashes(item, out)
  }
  return out
}
