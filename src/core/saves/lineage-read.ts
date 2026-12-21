// 当前战役的「来源上下文」（P8-5E 跨包身份）：战役编号 + 当前存档到祖先的存档线。只读：不写库、不补编号
//   （campaign.ts 的 campaignIdOf 在旧数据缺编号时会写回数据库，导出预览不能走那条路）。
import type { Lineage } from '../map/lineage'
import type { SaveSlot, Workspace } from '../../schemas/campaign'
import { campaignIdOfSave } from './view'

/** rows = 全部存档行；ws = 当前战役的工作区。读不出战役编号 = null（不盖章、导出的 ext 永不恢复）。 */
export function readLineage(rows: readonly SaveSlot[], ws: Pick<Workspace, 'campaignId' | 'currentSaveId'> | null | undefined): Lineage | null {
  if (!ws) return null
  const all = [...rows]
  const byId = new Map(all.map((s) => [s.id, s]))
  const cur = ws.currentSaveId ? byId.get(ws.currentSaveId) : undefined
  const campaign = ws.campaignId ?? (cur ? campaignIdOfSave(all, cur) : null)
  if (!campaign) return null
  const saves: string[] = []
  for (let s = cur, guard = 0; s && guard < 10000 && !saves.includes(s.id); s = s.branchedFrom ? byId.get(s.branchedFrom) : undefined, guard++) saves.push(s.id)
  // 一份存档都还没有（新战役没存过盘）：用战役自己当唯一依据，之后存过盘的线不再认它（保守：不兼容就保持失联）
  return { campaign, saves: saves.length ? saves : [`workspace:${campaign}`] }
}
