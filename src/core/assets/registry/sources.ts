// 来源登记（设计 §9.3.1）：素材从哪来。「本战役在用」不是来源，是快捷分区里现算的查看范围。
export type SourceKindId = 'local' | 'online' | 'library' | 'builtin'
export interface SourceDef {
  id: SourceKindId
  label: string
  /** 左栏分区；只读的分区不能改、不能加。 */
  section: 'mine' | 'library' | 'builtin'
  editable: boolean
  /** 素材格上的角标（本地不加）。 */
  badge?: string
  /** 直接使用要不要先存成卡（都不要：资料库、内置直接用，用到才缓存）。 */
  needsCard: boolean
}
export const SOURCES: readonly SourceDef[] = [
  { id: 'local', label: '本地', section: 'mine', editable: true, needsCard: true },
  { id: 'online', label: '在线', section: 'mine', editable: true, badge: 'link', needsCard: false },
  { id: 'library', label: '资料库', section: 'library', editable: false, badge: '资料库', needsCard: false },
  { id: 'builtin', label: '内置', section: 'builtin', editable: false, badge: '内置', needsCard: false },
]
export const sourceDef = (id: string): SourceDef => SOURCES.find((s) => s.id === id) ?? SOURCES[0]!
