// 工具集（设计 D02-C / D03-M3 第 7 条）：已实装工具的登记、内置集（只读）、自定义集的增删改与本机偏好。
// 只存两个全局字段：activeToolSetId 与 customToolSets（驾驶员 12-17 裁决），不进战役存档。
export type ToolId = 'draw' | 'grid' | 'measure' | 'fog'
export interface ToolDef { id: ToolId; label: string; icon: string; key: string; desc: string }
/** 登记顺序 = 药丸里从左到右的固定顺序：画图 → 网格 → 测距（不画未实装的空按钮）；墙门在画图里，快捷键 W。 */
export const TOOLS: readonly ToolDef[] = [
  { id: 'draw', label: '画图', icon: 'pencil-simple', key: 'D', desc: '绘制点标记、线要素与面区域' },
  { id: 'grid', label: '网格', icon: 'grid-four', key: 'G', desc: '对齐网格与校准比例尺' },
  { id: 'measure', label: '测距', icon: 'ruler', key: 'M', desc: '测量距离与格数（直线、折线共用一把尺）' },
  { id: 'fog', label: '迷雾', icon: 'cloud-fog', key: 'F', desc: '手动揭开和遮住迷雾' },
]
export const toolDef = (id: ToolId): ToolDef => TOOLS.find((t) => t.id === id)!

export interface ToolSet { id: string; name: string; tools: ToolId[]; builtin?: boolean }
export const GENERAL_ID = 'general'
export const ALL_ID = 'all'
const ORDER = TOOLS.map((t) => t.id)
export const BUILTIN_SETS: readonly ToolSet[] = [
  { id: GENERAL_ID, name: '通用', tools: [...ORDER], builtin: true },
  { id: ALL_ID, name: '全部工具', tools: [...ORDER], builtin: true },
]
/** 内置名保留（含后续阶段的「跑团」「改图」），自定义集不能重名。 */
export const RESERVED_NAMES = ['通用', '全部工具', '跑团', '改图'] as const
export const SET_NAME_MAX = 20
export const MIN_ONE_TOOL = '每个工具集至少保留 1 个工具'

export interface ToolPrefs { activeToolSetId: string; customToolSets: ToolSet[] }
export const blankPrefs = (): ToolPrefs => ({ activeToolSetId: GENERAL_ID, customToolSets: [] })

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** 从本机读出来的东西不可信：逐项过滤，坏的丢掉。 */
export function sanitizePrefs(raw: unknown): ToolPrefs {
  const out = blankPrefs()
  if (!isObj(raw)) return out
  const seen = new Set<string>()
  if (Array.isArray(raw.customToolSets)) {
    for (const s of raw.customToolSets) {
      if (!isObj(s) || typeof s.id !== 'string' || !s.id.startsWith('custom:') || typeof s.name !== 'string' || seen.has(s.id)) continue
      const name = s.name.trim()
      if (!name || name.length > SET_NAME_MAX || (RESERVED_NAMES as readonly string[]).includes(name) || out.customToolSets.some((x) => x.name === name)) continue
      // 旧的“墙门”工具并进了画图
      const tools = Array.isArray(s.tools) ? s.tools.map((t) => (t === 'walls' ? 'draw' : t)).filter((t): t is ToolId => ORDER.includes(t as ToolId)) : []
      const uniq = tools.filter((t, i) => tools.indexOf(t) === i)
      if (!uniq.length) continue
      seen.add(s.id)
      out.customToolSets.push({ id: s.id, name, tools: uniq })
    }
  }
  if (typeof raw.activeToolSetId === 'string' && [...BUILTIN_SETS, ...out.customToolSets].some((s) => s.id === raw.activeToolSetId)) out.activeToolSetId = raw.activeToolSetId
  return out
}

export const allSets = (p: ToolPrefs): ToolSet[] => [...BUILTIN_SETS.map((s) => ({ ...s, tools: [...s.tools] })), ...p.customToolSets]
export const setById = (p: ToolPrefs, id: string): ToolSet => allSets(p).find((s) => s.id === id) ?? allSets(p)[0]!

/** 名称校验：必填、trim、≤20 字、不与内置名或其他自定义集重名。返回提示文字（空串 = 可用）。 */
export function setNameError(p: ToolPrefs, name: string, selfId?: string): string {
  const n = name.trim()
  if (!n) return '工具集名称不能为空'
  if (n.length > SET_NAME_MAX) return `名称最多 ${SET_NAME_MAX} 个字`
  if ((RESERVED_NAMES as readonly string[]).includes(n) || p.customToolSets.some((s) => s.id !== selfId && s.name === n)) return '已有同名工具集，请换个名称'
  return ''
}

let counter = 0
const newId = (): string => `custom:${Date.now().toString(36)}${(counter++).toString(36)}`
/** 新建（默认带全部工具，以免空药丸）。 */
export function createSet(p: ToolPrefs, name: string, tools: ToolId[] = [...ORDER]): ToolPrefs {
  const err = setNameError(p, name)
  if (err) throw new Error(err)
  const set: ToolSet = { id: newId(), name: name.trim(), tools: tools.length ? [...tools] : [...ORDER] }
  return { activeToolSetId: set.id, customToolSets: [...p.customToolSets, set] }
}
export function renameSet(p: ToolPrefs, id: string, name: string): ToolPrefs {
  const err = setNameError(p, name, id)
  if (err) throw new Error(err)
  return { ...p, customToolSets: p.customToolSets.map((s) => (s.id === id ? { ...s, name: name.trim() } : s)) }
}
/** 复制：内置或自定义都行；副本是自定义集，名字自动取一个不重名的（「通用 副本」「通用 副本 2」…）。 */
export function copySet(p: ToolPrefs, id: string): ToolPrefs {
  const src = setById(p, id)
  const base = `${src.name} 副本`.slice(0, SET_NAME_MAX)
  let name = base, i = 2
  while (setNameError(p, name)) name = `${base.slice(0, SET_NAME_MAX - String(i).length - 1)} ${i++}`
  return createSet(p, name, src.tools)
}
export function deleteSet(p: ToolPrefs, id: string): ToolPrefs {
  const customToolSets = p.customToolSets.filter((s) => s.id !== id)
  return { customToolSets, activeToolSetId: p.activeToolSetId === id ? GENERAL_ID : p.activeToolSetId }
}
/** 勾选 / 取消勾选一个工具；只剩最后 1 项时不许取消。新勾的工具放到登记顺序里它该在的位置之后（不打乱用户排序：追加到末尾）。 */
export function toggleTool(p: ToolPrefs, id: string, tool: ToolId): { prefs: ToolPrefs; error: string } {
  const s = p.customToolSets.find((x) => x.id === id)
  if (!s) return { prefs: p, error: '' }
  const has = s.tools.includes(tool)
  if (has && s.tools.length <= 1) return { prefs: p, error: MIN_ONE_TOOL }
  const tools = has ? s.tools.filter((t) => t !== tool) : [...s.tools, tool]
  return { prefs: { ...p, customToolSets: p.customToolSets.map((x) => (x.id === id ? { ...x, tools } : x)) }, error: '' }
}
/** 上移 / 下移（首尾不动）。 */
export function moveTool(p: ToolPrefs, id: string, tool: ToolId, dir: -1 | 1): ToolPrefs {
  const s = p.customToolSets.find((x) => x.id === id)
  const i = s ? s.tools.indexOf(tool) : -1
  if (!s || i < 0 || i + dir < 0 || i + dir >= s.tools.length) return p
  const tools = [...s.tools]
  ;[tools[i], tools[i + dir]] = [tools[i + dir]!, tools[i]!]
  return { ...p, customToolSets: p.customToolSets.map((x) => (x.id === id ? { ...x, tools } : x)) }
}
