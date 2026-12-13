// 笔记编辑器的登记表（UNIT 7，骨架 §7.8.3 / §7.8.4）：插入栏按钮、[＋块▾]、[@引用] 的分类来源、药丸图标、来源文件夹规则。
// 通用的（骰式 / 骰表 / 图片 / @引用；地图 · 地点要素 · 笔记）在 register.ts 登记；跟规则有关的（检定、人物、库资料、5etools 冒险的来源文件夹）
// 由体系的地图模块交来（ui/map/systems/*.ts 的 notes），战役换体系时整份换掉（规划 §5b：体系没装就不出现）。界面按表画，不写死；图标一律 icons.ts 单色线框（零 Emoji）。
import { computed, reactive, type Component } from 'vue'
import type { SourceFolderRule } from '../../../core/map/journal'

/** 插入栏 / [＋块▾] / 「/」菜单拿到的东西。 */
export interface NoteInsertCtx {
  /** 往光标处插一段带 {@…} 标签的字（变成药丸）。 */
  insert(text: string): void
  /** 在光标处插几块 5etools 正文（表格、数值摘要、图片…变成渲染块）。 */
  addBlocks(blocks: unknown[]): void
  codeSet: string
  /** 正在写的笔记。 */
  noteId: string
  /** 从哪个实体打开的（要素键；左栏打开 = null），插图「本实体参考图」用。 */
  holder: string | null
}
export interface NoteInsert {
  id: string
  label: string
  icon: string
  /** 先后（小的在前）。 */
  order: number
  /** 浮层小气泡（盖在按钮 / 光标下方，不把正文往下顶；组件收到 ctx，填完 emit('done')）。 */
  bubble?: Component
  /** 不要气泡的：点了直接做。 */
  run?: (ctx: NoteInsertCtx) => void | Promise<void>
}
/** [@引用] 里的一条候选：tag = 插进正文的作者写法；block = 能嵌成数值摘要块时的 5etools 块（库怪物 / 法术 / 物品）。 */
export interface RefItem { key: string; label: string; icon: string; badge?: string; tag: string; block?: unknown; kind?: string }
export interface RefSource {
  id: string
  /** 分类页签的名字。 */
  label: string
  icon: string
  order: number
  /** scene = 只搜当前地图（「地点/要素」默认当前地图优先）。 */
  search: (query: string, scope: 'scene' | 'all') => Promise<RefItem[]> | RefItem[]
  /** 有「当前地图 | 全部地图」范围切换。 */
  scoped?: boolean
  /** 没输入时不搜（库太大）。 */
  needsQuery?: boolean
}
/** [@引用] / 「@」交回的：行内药丸，或嵌入的块。 */
export type RefAnswer = { kind: 'inline'; tag: string } | { kind: 'block'; block: unknown }
/** 药丸前面的图标：认得这个标签就交图标名。 */
export type PillIcon = (tag: string, content: string) => string | null
/** 体系给的人物链接（trpg:person/编号）：名字 + 打开人物卡。 */
export interface PersonLinks { name(id: string): string | null; open(id: string): void }

export const NOTE_INSERTS = reactive<NoteInsert[]>([])
/** [＋块▾]：特定触发 / 互动式的块（驾驶员 12-13）。 */
export const NOTE_BLOCKS = reactive<NoteInsert[]>([])
export const NOTE_REF_SOURCES = reactive<RefSource[]>([])
export const PILL_ICONS = reactive<PillIcon[]>([])
/** 当前战役体系交来的那一份（ui/map/systems.ts 跟着体系换）。 */
export const systemNotes = reactive<{
  inserts: NoteInsert[]; blocks: NoteInsert[]; refSources: RefSource[]; pillIcons: PillIcon[]; sourceFolders: SourceFolderRule[]; person: PersonLinks | null
}>({ inserts: [], blocks: [], refSources: [], pillIcons: [], sourceFolders: [], person: null })

const byOrder = <T extends { order: number }>(a: T[]) => a.sort((x, y) => x.order - y.order)
export const noteInserts = computed(() => byOrder([...NOTE_INSERTS, ...systemNotes.inserts]))
export const noteBlocks = computed(() => byOrder([...NOTE_BLOCKS, ...systemNotes.blocks]))
export const refSources = computed(() => byOrder([...NOTE_REF_SOURCES, ...systemNotes.refSources]))
/** 药丸图标：体系的先问，再问通用的；都不认 = 库资料的书本图标（只改样式的标签没有图标）。 */
export function pillIcon(tag: string, content: string): string | null {
  for (const f of [...systemNotes.pillIcons, ...PILL_ICONS]) { const i = f(tag, content); if (i) return i }
  return null
}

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
