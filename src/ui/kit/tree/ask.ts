// 树上的两个小窗：移到…、删一组。退出来（取消、Esc、✕）都等于不做，交回 null。
import { markRaw } from 'vue'
import { askChoice } from '../choice'
import DeleteGroupPage from './DeleteGroupPage.vue'
import MoveToPage from './MoveToPage.vue'

export interface MoveChoice { key: string; label: string; depth?: number; icon?: string; here?: boolean; why?: string }
let n = 0
export const askMoveTo = (o: { title: string; lead: string; choices: MoveChoice[]; go?: string; also?: { label: string; on: boolean; when?: (key: string) => boolean } }): Promise<{ key: string; also: boolean } | null> =>
  askChoice<{ key: string; also: boolean } | null>({ key: `move-to:${++n}`, title: o.title, component: markRaw(MoveToPage), props: (onAnswer) => ({ lead: o.lead, choices: o.choices, go: o.go ?? '移到这里', ...(o.also ? { also: o.also } : {}), onAnswer }) }, null)
export const askDeleteGroup = (o: { title: string; lead: string; keep: string; keepOff?: string; all?: string; notes?: string[]; go: string }): Promise<'keep' | 'all' | null> =>
  askChoice<'keep' | 'all' | null>({ key: `delete-group:${++n}`, title: o.title, component: markRaw(DeleteGroupPage), props: (onAnswer) => ({ lead: o.lead, keep: o.keep, ...(o.keepOff ? { keepOff: o.keepOff } : {}), all: o.all ?? '连里面的一起删', notes: o.notes ?? [], go: o.go, onAnswer }) }, null)
