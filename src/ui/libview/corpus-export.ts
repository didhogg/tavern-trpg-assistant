// 书 / 冒险的导出目标（P7-7 ⑥：导出从书架行挪到阅读器页头 ⋯，和别的条目详情一样）。
// 书目条目的编号按书目索引找（和书架同一份索引）；自制的带上所在包（后端从包里取）。导出本身走 export-menu 的同一个出口。
import type { Services } from '../../core/services'
import type { LibraryExportTarget } from '../../library/custom-export'
import { getSource } from '../../library/sources'

export async function corpusExportTarget(s: Services, r: { set: string; prop: string; id: string; docIdLocal?: string }): Promise<LibraryExportTarget | null> {
  const index = await s.backend.library.links.corpusIndex(getSource(r.set).codeSet)
  for (const [hash, providers] of index.get(r.prop) ?? []) {
    const p = providers.find((x) => x.id === r.id && (x.set ?? r.set) === r.set)
    if (p) return { kind: 'corpus', set: r.set, prop: r.prop, hash, source: p.source ?? r.id, ...(r.docIdLocal ? { docIdLocal: r.docIdLocal } : {}) }
  }
  return null
}
