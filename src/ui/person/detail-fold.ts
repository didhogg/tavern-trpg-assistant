// 展开区「动作」「说明」的折叠记忆：每一块各自开关，全人物、全页共用一份，存在本机；默认都展开。
// 读写失败只警告，当次仍能折叠 / 展开。写法照 growth-fold.ts。
import { ref, type Ref } from 'vue'

export type DetailKind = 'actions' | 'desc'
export interface DetailFoldState { actions: boolean; desc: boolean }

const KEY = 'trpg-assistant.detail-fold'
const DEFAULTS: DetailFoldState = { actions: true, desc: true }

function parse(raw: string | null): DetailFoldState {
  if (!raw) return { ...DEFAULTS }
  try {
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULTS }
    const rec = value as Record<string, unknown>
    return {
      actions: typeof rec.actions === 'boolean' ? rec.actions : DEFAULTS.actions,
      desc: typeof rec.desc === 'boolean' ? rec.desc : DEFAULTS.desc,
    }
  } catch {
    return { ...DEFAULTS }
  }
}

function read(): DetailFoldState {
  try { return parse(localStorage.getItem(KEY)) } catch (error) {
    console.warn('[trpg-assistant] 读取展开区折叠记忆失败', error)
    return { ...DEFAULTS }
  }
}
function write(state: DetailFoldState): void {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (error) {
    console.warn('[trpg-assistant] 保存展开区折叠记忆失败', error)
  }
}

/** 本机记住的状态：所有展开区的动作块 / 说明块共用同一份。 */
const state: Ref<DetailFoldState> = ref(read())

export function useDetailFold() {
  const isOpen = (kind: DetailKind): boolean => state.value[kind]
  function setOpen(kind: DetailKind, open: boolean): void {
    if (state.value[kind] === open) return
    state.value = { ...state.value, [kind]: open }
    write(state.value)
  }
  function toggle(kind: DetailKind): void { setOpen(kind, !isOpen(kind)) }
  return { isOpen, setOpen, toggle }
}
