// 笔记实体挂接登记表（§0.3、§3.2、§6）：纯 TS、不引 Vue；只做分组、出处显示与「放到」菜单声明，跳转与挑选由 UI 回调承接。
// 当前只登记地图（map）与人物（person）；未来模块（如任务、遭遇）登记适配器后自动出现在「按关联」药丸与「出现在」解析中，无需改笔记核心。
import type { HolderRef } from '../map/refs'

export interface NoteSubjectItem {
  key: string
  note: string
  page: string | null
  name: string
  badge?: string
  icon?: string
  /** 真实挂接持有者（null 表示图钉或只读投影）。 */
  holder?: HolderRef | null
  /** 图钉信息（每枚图钉独立一条）。 */
  pins?: { scene: string; ids: string[] }
  /** 同步人物棋子在地图上的只读投影：不生第二条挂接，仅用于定位与展示。 */
  projected?: { personId: string; personName: string; scene: string; tokenId: string }
  /** 定位跳转目标。 */
  target?: HolderRef | null
}

export interface NoteSubjectGroup {
  id: string
  name: string
  icon: string
  /** 画布当前打开的地图置顶并默认展开。 */
  pinTop?: boolean
  target?: HolderRef | null
  items: NoteSubjectItem[]
}

export interface NoteSubjectAdapter<Env = unknown> {
  id: string
  label: string
  icon: string
  order: number
  /** 出现在「放到…」菜单里的文案；不给则不列进「放到」。 */
  putLabel?: string
  /** 按关联 1 层扁平分组。 */
  groups: (env: Env) => NoteSubjectGroup[]
  /** 可选：解析该类型挂点的显示名（用于「出现在」或目录右侧出处）。 */
  describe?: (holder: HolderRef, env: Env) => string | null
}

export interface SubjectRegistry<Env = unknown> {
  register: (adapter: NoteSubjectAdapter<Env>) => () => void
  unregister: (id: string) => void
  get: (id: string) => NoteSubjectAdapter<Env> | undefined
  list: () => NoteSubjectAdapter<Env>[]
  putMenu: () => Array<{ key: string; label: string }>
  describe: (holder: HolderRef, env: Env) => string | null
}

export function createSubjectRegistry<Env = unknown>(): SubjectRegistry<Env> {
  const map = new Map<string, NoteSubjectAdapter<Env>>()
  const list = (): NoteSubjectAdapter<Env>[] => [...map.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
  return {
    register(adapter) {
      map.set(adapter.id, adapter)
      return () => { if (map.get(adapter.id) === adapter) map.delete(adapter.id) }
    },
    unregister(id) { map.delete(id) },
    get(id) { return map.get(id) },
    list,
    putMenu() {
      return list().filter((a) => !!a.putLabel).map((a) => ({ key: `put:${a.id}`, label: a.putLabel! }))
    },
    describe(holder, env) {
      for (const a of list()) {
        const name = a.describe?.(holder, env)
        if (name) return name
      }
      return null
    },
  }
}

export const noteSubjects = createSubjectRegistry()
export const registerNoteSubject = <Env = unknown>(adapter: NoteSubjectAdapter<Env>): (() => void) =>
  noteSubjects.register(adapter as NoteSubjectAdapter<unknown>)
export const unregisterNoteSubject = (id: string): void => noteSubjects.unregister(id)
export const listNoteSubjects = (): NoteSubjectAdapter<unknown>[] => noteSubjects.list()
