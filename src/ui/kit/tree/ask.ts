// 树上的两个小窗：移到…、删一组。退出来（取消、Esc、✕）都等于不做，交回 null。
import { markRaw } from 'vue'
import { askChoice } from '../choice'
import DeleteGroupPage from './DeleteGroupPage.vue'
import MoveToPage from './MoveToPage.vue'

export interface MoveChoice { key: string; label: string; depth?: number; icon?: string; here?: boolean; why?: string; /** 选它要先起个名字（新建一个再放进去）。 */ naming?: { hint: string; check: (name: string) => string | null } }
let n = 0
/** start = 一打开就选好的；also = 打勾的选项，off = 不勾时下面写的一行。 */
export interface MoveAlso { label: string; on: boolean; off?: string; when?: (key: string) => boolean }
export interface MoveAnswer { key: string; also: boolean; name?: string }
export const askMoveTo = (o: { title: string; lead: string; choices: MoveChoice[]; go?: string; start?: string; also?: MoveAlso }): Promise<MoveAnswer | null> =>
  askChoice<MoveAnswer | null>({ key: `move-to:${++n}`, title: o.title, component: markRaw(MoveToPage), props: (onAnswer) => ({ lead: o.lead, choices: o.choices, go: o.go ?? '移到这里', ...(o.start ? { start: o.start } : {}), ...(o.also ? { also: o.also } : {}), onAnswer }) }, null)
export const askDeleteGroup = (o: { title: string; lead: string; keep: string; keepOff?: string; all?: string; notes?: string[]; go: string }): Promise<'keep' | 'all' | null> =>
  askChoice<'keep' | 'all' | null>({ key: `delete-group:${++n}`, title: o.title, component: markRaw(DeleteGroupPage), props: (onAnswer) => ({ lead: o.lead, keep: o.keep, ...(o.keepOff ? { keepOff: o.keepOff } : {}), all: o.all ?? '连里面的一起删', notes: o.notes ?? [], go: o.go, onAnswer }) }, null)
