// 搬层 / 拆出 / 并入 确认窗里「会发生什么」的文字（设计 P8-4 A5）：数字全部来自 core/map/level-move.ts 真正搬时的那一次计算，
//   某一类为 0 就不写那一项。纯函数，界面只排版。
import type { LevelFacts } from '../../core/map/level-move'

export interface ImpactText {
  /** 带走 / 留下各一句（没有内容 = 没有这一行）。 */
  take: string
  keep: string
  /** [info] 提示。 */
  infos: string[]
  /** [warning] 提醒。 */
  warns: string[]
}

export function takeText(f: LevelFacts): string {
  const parts: string[] = [f.versions > 1 ? `底图和 ${f.versions} 个版本` : '底图']
  if (f.player) parts.push('玩家版')
  if (f.georef) parts.push('对齐设置')
  if (f.layers > 0) parts.push(`${f.layers} 个图层${f.features > 0 ? `（共 ${f.features} 个要素）` : ''}`)
  if (f.sources > 0) parts.push(`${f.sources} 份数据来源`)
  for (const o of f.objects) parts.push(`只属于这一层的 ${o.n} 个${o.label}`)
  return parts.join('、')
}
export function keepText(f: LevelFacts): string {
  const parts: string[] = []
  if (f.keptShared > 0) parts.push(`整张图共用的 ${f.keptShared} 份数据`)
  if (f.keptSplit > 0) parts.push(`跨几层的 ${f.keptSplit} 个物件在原图留一份`)
  return parts.join('；')
}

/** 搬到其他地图 / 拆成独立地图。toName = 去的那张图（拆出时不写）。 */
export function levelImpactText(f: LevelFacts, o: { levelName: string; toName?: string; renamed: { from: string; to: string } | null; warnings: readonly string[]; moved: boolean }): ImpactText {
  const infos: string[] = []
  if (f.positions > 0) infos.push(o.toName ? `队伍 / 人物现在在这一层，会跟着到「${o.toName}」。` : '队伍 / 人物现在在这一层，会跟着到新地图。')
  if (f.sources > 0 || f.layers > 0) infos.push('笔记里指向这一层的链接会自动改指新位置。')
  if (o.renamed) infos.push(`目标图已有「${o.renamed.from}」，搬过去后叫「${o.renamed.to}」。`)
  if (o.moved) infos.push('搬过去放在最上面，可以在地图设置里再调楼层顺序。')
  return { take: takeText(f), keep: keepText(f), infos, warns: [...o.warnings] }
}

/** 并入其他地图作为一层。 */
export function mergeImpactText(o: { fromName: string; intoName: string; kids: number; newParent: string | null; atlasName: string; renamed: { from: string; to: string } | null; warnings: readonly string[] }): string[] {
  const lines = [
    `「${o.fromName}」的底图、版本、玩家版和全部数据，变成「${o.intoName}」的一层「${o.renamed?.to ?? o.fromName}」。`,
    `指向「${o.fromName}」的笔记链接和关联，改指「${o.intoName}」。`,
    `「${o.fromName}」从地图树里消失。`,
  ]
  if (o.kids > 0) lines[2] = `「${o.fromName}」从地图树里消失；它的 ${o.kids} 张子地图${o.newParent ? `改挂到「${o.newParent}」下` : `留在「${o.atlasName}」顶层`}。`
  return lines
}
