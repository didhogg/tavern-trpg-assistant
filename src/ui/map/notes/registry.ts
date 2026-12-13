// 笔记编辑器的登记表（UNIT 7，执行文档 P8-U7_笔记关联 §2 ④）：插入栏按钮、[🔗@引用] 的搜索来源、体系登记的那一份。
// 通用的（骰式 / 骰表 / 引用地图·实体·笔记）在 register.ts 登记；跟规则有关的（检定、人物、库内容）由体系的地图模块交来（ui/map/systems/*.ts 的 notes），
// 战役换体系时整份换掉（规划 §5b：体系没装就不出现）。界面按表画，不写死。
import { computed, reactive, type Component } from 'vue'

/** 插入栏按钮拿到的东西：往当前光标处插字 / 在正文末尾加几块。 */
export interface NoteInsertCtx {
  insert(text: string): void
  addBlocks(blocks: unknown[]): void
  codeSet: string
}
export interface NoteInsert {
  id: string
  label: string
  icon: string
  /** 插入栏里的先后（小的在前）。 */
  order: number
  /** 原地两行小气泡（组件收到 ctx，填完 emit('done')）。 */
  bubble?: Component
  /** 不要气泡的：点了直接做。 */
  run?: (ctx: NoteInsertCtx) => void | Promise<void>
}
/** [🔗@引用] 里的一条候选：tag = 插进正文的作者写法。 */
export interface RefItem { key: string; label: string; badge?: string; tag: string }
export interface RefSource {
  id: string
  label: string
  order: number
  search: (query: string) => Promise<RefItem[]> | RefItem[]
}
/** 体系给的人物链接（trpg:person/编号）：名字 + 打开人物卡。 */
export interface PersonLinks { name(id: string): string | null; open(id: string): void }

export const NOTE_INSERTS = reactive<NoteInsert[]>([])
export const NOTE_REF_SOURCES = reactive<RefSource[]>([])
/** 当前战役体系交来的那一份（ui/map/systems.ts 跟着体系换）。 */
export const systemNotes = reactive<{ inserts: NoteInsert[]; refSources: RefSource[]; person: PersonLinks | null }>({ inserts: [], refSources: [], person: null })

export const noteInserts = computed(() => [...NOTE_INSERTS, ...systemNotes.inserts].sort((a, b) => a.order - b.order))
export const refSources = computed(() => [...NOTE_REF_SOURCES, ...systemNotes.refSources].sort((a, b) => a.order - b.order))

// ───── 链接写法（驾驶员 12-13 §0-1：照 5etools 冒险导入能接上的写法，不新造标签） ─────
/** 标签里的字不能带 | 和 }（作者按它们拆）。 */
const clean = (s: string): string => s.replace(/[|{}]/g, ' ').trim() || '（无名）'
/** 地图上的东西：{@area 显示字|要素键}（5etools 冒险正文链区块的写法）。 */
export const areaTag = (name: string, key: string): string => `{@area ${clean(name)}|${key}}`
/** 地图 / 笔记 / 人物：作者现成的链接标签，网址用 trpg: 开头。 */
export type TrpgLinkKind = 'map' | 'note' | 'person'
export const trpgLinkTag = (name: string, kind: TrpgLinkKind, id: string): string => `{@link ${clean(name)}|trpg:${kind}/${id}}`
/** {@link 名字|trpg:map/编号} 的内容 → 种类 + 编号（不是 trpg: 链接 = null）。 */
export function parseTrpgLink(content: string): { name: string; kind: TrpgLinkKind; id: string } | null {
  const [name = '', url = ''] = content.split('|')
  const m = /^trpg:(map|note|person)\/(.+)$/.exec(url.trim())
  return m ? { name: name.trim(), kind: m[1] as TrpgLinkKind, id: m[2]! } : null
}
/** {@area 显示字|编号} → 显示字 + 编号。 */
export function parseArea(content: string): { name: string; id: string } | null {
  const [name = '', id = ''] = content.split('|')
  return id.trim() ? { name: name.trim(), id: id.trim() } : null
}
