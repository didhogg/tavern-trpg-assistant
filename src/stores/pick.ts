// 挑一次东西（稿 §5.5，单元 3 §4.1）：给谁挑、勾了哪几个、收尾怎么写进去。去哪个界面挑、那个界面长什么样，不归这里管。
//   没有正在挑的时候 job 是 null，各处界面和平时一模一样。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, toRef, watch, type Ref } from 'vue'
import type { HolderRef } from '../core/map/refs'
import type { RelTo } from '../core/map/rel-edit'
import { useCampaignStore } from './campaign'
import { useUiStore } from './ui'

/** 一篇笔记，或里面的一个标题；page = 好几页的日志里的哪一篇。 */
export interface NoteTo { kind: 'note'; note: string; page: string | null; heading?: string }
/** 地图上的一个位置：放笔记时点空白处，收尾时在那里放图钉。 */
export interface SpotTo { kind: 'spot'; scene: string; x: number; y: number }
/** 规则速查里的一节：没有编号，只能写进正文，不能关联。chapter 从 0 数；index = 同名的第几个。 */
export interface QuickTo { kind: 'quick'; chapter: number; section: string; index: number }
export interface Picked { key: string; name: string; to: RelTo | NoteTo | SpotTo | QuickTo }
/** 能关联的那几种；笔记、位置不能关联。 */
export function relTo(p: Picked): RelTo { if (p.to.kind === 'note' || p.to.kind === 'spot' || p.to.kind === 'quick') throw new Error(`「${p.name}」不能关联`); return p.to }
export type PickLook = 'name' | 'card' | 'full' | 'table'
export interface PickJob {
  /** 给谁挑：在地图页上挑时右栏停在它上面。 */
  who?: { holder: HolderRef; name: string }
  /** 挑东西的目的（地图底栏据此切 3 套直白文案）。 */
  mode?: 'ref' | 'put' | 'relate'
  /** 给「黑龙酒馆」加关联 */
  title: string
  /** 收尾按钮：加上、放到这里、插进正文…… */
  done: string
  /** 动态主按钮文案（如「插入 2 项」「放到这 2 处」「添加 2 项关联」）。 */
  doneText?: (count: number) => string
  /** false = 只能勾一个，再勾就换成它。 */
  many: boolean
  /** 勾不了的原因：已经在这里、就是它自己、别的；null = 能勾。 */
  state: (key: string) => null | 'here' | 'self' | { no: string }
  /** 一次写进去；写不进去就抛错，勾的都留着。 */
  finish: (picked: readonly Picked[]) => void | Promise<void>
  /** 给谁加的那个：还在 = null，不在了 = 写什么（「黑龙酒馆」已经不在了）。 */
  lost: () => string | null
  /** 勾着的那个还在不在；不给 = 都在。 */
  has?: (key: string) => boolean
  /** 在地图上挑时，点空白处算选这个位置（放笔记用）。 */
  spots?: true
  /** 资料库里只列这几类（作者的数据类别名）；不给 = 全列。 */
  props?: readonly string[]
  /** 规则速查里没有编号的一节也能勾（写进正文用）。 */
  quick?: true
  /** 笔记里搜不到时，直接新建这一篇放上去。 */
  fresh?: (name: string) => Promise<void>
  /** 从正文来的：插入为哪种样子；no = 为什么不能放成这样（空 = 能）；allowed = 这种来源真正支持的样式。 */
  looks?: { at: Ref<PickLook>; no: (look: PickLook, picked: readonly Picked[]) => string; allowed?: readonly PickLook[] }
  /** 这次挑结束了（写成了、取消、关掉、作废都算）。 */
  ended?: () => void
}

/** 只挑一个就交回来（换成别的…）：start 去开那一页。取消、关掉、作废 = null。 */
export const askOne = (start: (job: PickJob) => void, o: Pick<PickJob, 'who' | 'title' | 'done' | 'state' | 'lost' | 'has' | 'props'>): Promise<Picked | null> => new Promise((resolve) => {
  let got: Picked | null = null
  start({ ...o, many: false, finish: (l) => { got = l[0] ?? null }, ended: () => resolve(got) })
})

export function createPick(d: { /** 战役、存档一换就变。 */ version: Ref<number>; page: Ref<string> }) {
  const job = shallowRef<PickJob | null>(null), picked = shallowRef<readonly Picked[]>([]), busy = ref(false), error = ref(''), note = ref('')
  /** 在哪挑：开一页去挑，还是就在地图页上。 */
  const onMap = ref(false)
  let close: (() => void) | null = null
  function reset(): void { const j = job.value; job.value = null; picked.value = []; busy.value = false; error.value = ''; note.value = ''; close = null; onMap.value = false; j?.ended?.() }
  /** shut = 收尾、作废时把挑的那一页关掉。 */
  function start(j: PickJob, shut: () => void, where: 'page' | 'map' = 'page'): void { cancel(); job.value = j; close = shut; onMap.value = where === 'map' }
  /** 什么都不写，回原处。 */
  function cancel(): void { const shut = close; reset(); shut?.() }
  /** 那一页自己关了（✕、Esc、‹）：等于取消。 */
  function left(j: PickJob): void { if (job.value === j) reset() }
  function why(key: string): string { const s = job.value?.state(key) ?? null; return s === null ? '' : s === 'here' ? '已经在这里' : s === 'self' ? '就是它自己' : s.no }
  const keys = computed(() => new Set(picked.value.map((p) => p.key))), lost = computed(() => job.value?.lost() ?? null), ready = computed(() => !!job.value && picked.value.length > 0 && !busy.value && !lost.value)
  function drop(key: string): void { picked.value = picked.value.filter((p) => p.key !== key); error.value = '' }
  function toggle(p: Picked): void {
    const j = job.value
    if (!j || busy.value) return
    note.value = ''
    if (keys.value.has(p.key)) drop(p.key)
    else if (!why(p.key)) { picked.value = j.many ? [...picked.value, p] : [p]; error.value = '' }
  }
  /** 双击：只勾它。勾不了就不动，交回 false。 */
  function only(p: Picked): boolean { if (!job.value || busy.value || why(p.key)) return false; picked.value = [p]; error.value = ''; return true }
  /** 写进去，成了就关掉那一页。没成停在原处，勾的都在。 */
  async function finish(): Promise<boolean> {
    const j = job.value, v = d.version.value
    if (!j || !ready.value) return false
    busy.value = true; error.value = ''
    try { await j.finish(picked.value) } catch (e) { if (job.value === j) { busy.value = false; error.value = `没存上：${e instanceof Error ? e.message : String(e)}` } return false }
    if (job.value === j && d.version.value === v) cancel()
    return true
  }
  // 换了战役、读了别的存档：这次作废；去了别的页：等于取消
  watch([d.version, d.page], () => { if (job.value) cancel() }, { flush: 'sync' })
  // 勾着的被删了：从已勾里去掉，写一句
  watch(() => (job.value?.has ? picked.value.filter((p) => !job.value!.has!(p.key)) : []), (gone) => { if (!gone.length) return; const k = new Set(gone.map((p) => p.key)); picked.value = picked.value.filter((p) => !k.has(p.key)); note.value = `${gone.map((p) => `「${p.name}」`).join('')}已经不在了，去掉了` })
  return { job, onMap, picked, keys, busy, error, note, lost, ready, start, cancel, left, why, toggle, only, drop, finish }
}
export const usePickStore = defineStore('pick', () => createPick({ version: toRef(useCampaignStore(), 'contextVersion'), page: toRef(useUiStore(), 'page') }))
