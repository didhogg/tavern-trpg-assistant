// 笔记页的纯函数（搜索 · 排序 · 筛选 · 日期写法）。笔记存在人物的个人调整 adjustments.journal 里，每条 { id, title, date, text, updated?, pinned? }：
// updated（最后修改时间）和 pinned（置顶）是 12-08 多出来的两个可选值，旧笔记没有就按创建时间算、不置顶，不用迁移。
export interface Note { id: string; title: string; date: number; text: string; updated?: number; pinned?: boolean }

/** 登记：排序方式 / 筛选项都从这里出，界面不写死。 */
export const NOTE_SORTS = [
  { key: 'recent', label: '最近修改' },
  { key: 'newest', label: '最新创建' },
  { key: 'oldest', label: '最早创建' },
  { key: 'title', label: '按标题' },
] as const
export const NOTE_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'pinned', label: '置顶' },
  { key: 'today', label: '今天' },
  { key: 'week', label: '近 7 天' },
  { key: 'blank', label: '空白' },
] as const
export type NoteSort = (typeof NOTE_SORTS)[number]['key']
export type NoteFilter = (typeof NOTE_FILTERS)[number]['key']

export const DAY = 24 * 3600 * 1000
export const touched = (n: Note): number => n.updated ?? n.date
const sameDay = (a: number, b: number): boolean => new Date(a).toDateString() === new Date(b).toDateString()
export const titleOf = (n: Note): string => n.title.trim() || '未命名笔记'

/** 日期写法：今天 / 昨天 / 12月7日 / 去年的带年份。 */
export function dateText(t: number, now = Date.now()): string {
  if (sameDay(t, now)) return '今天'
  if (sameDay(t, now - DAY)) return '昨天'
  const d = new Date(t)
  return d.getFullYear() === new Date(now).getFullYear() ? `${d.getMonth() + 1}月${d.getDate()}日` : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}
/** 一行预览：正文第一段有字的一行。 */
export const previewOf = (n: Note): string => n.text.split('\n').map((l) => l.trim()).find(Boolean) ?? ''

export function passes(n: Note, filter: NoteFilter, now = Date.now()): boolean {
  if (filter === 'pinned') return n.pinned === true
  if (filter === 'today') return sameDay(touched(n), now)
  if (filter === 'week') return now - touched(n) < 7 * DAY
  if (filter === 'blank') return !n.text.trim()
  return true
}
export const matches = (n: Note, query: string): boolean => {
  const q = query.trim().toLowerCase()
  return !q || n.title.toLowerCase().includes(q) || n.text.toLowerCase().includes(q)
}

/**
 * 排好的列表：先搜索 + 筛选，再按排序方式排，置顶的永远排在最前。
 * stamp = 「最近修改」排序时每条用的时间（给了就不用笔记自己的 updated）：打字时刚改的那条不会马上跳到最上面，离开输入框后再重排。
 */
export function arrange(list: Note[], opt: { query: string; filter: NoteFilter; sort: NoteSort; stamp?: Record<string, number>; now?: number }): Note[] {
  const at = (n: Note): number => opt.stamp?.[n.id] ?? touched(n)
  const cmp: Record<NoteSort, (a: Note, b: Note) => number> = {
    recent: (a, b) => at(b) - at(a),
    newest: (a, b) => b.date - a.date,
    oldest: (a, b) => a.date - b.date,
    title: (a, b) => titleOf(a).localeCompare(titleOf(b), 'zh-CN'),
  }
  return list
    .filter((n) => matches(n, opt.query) && passes(n, opt.filter, opt.now))
    .sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true) || cmp[opt.sort](a, b))
}
