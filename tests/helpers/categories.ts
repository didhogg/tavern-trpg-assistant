// 分类测试用的小垫片：只看「默认分类 + 用户自建」的树（没有体系、没有动态子分类）。
import { categoryNodes, type SystemAssets } from '../../src/core/assets/registry/categories'
import type { AssetCategory } from '../../src/core/assets/records'
export const nodesOf = (use: string, rows: readonly AssetCategory[], system?: SystemAssets | null, used?: ReadonlySet<string>) => categoryNodes({ use, rows, ...(system ? { system, allSystems: [system] } : {}), ...(used ? { used } : {}) })
