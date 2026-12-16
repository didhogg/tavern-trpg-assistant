// 导航历史的纯计算（设计 C4 / D06）：纯内存栈，上限 50 步，不写 localStorage、不进存档。
// 每一项 = 一个「位置」（图集、图、层、镜头、可恢复的选中、来源）；entries[index] 就是当前位置。
export const HISTORY_MAX = 50

export type NavSource = 'tree' | 'crumb' | 'search' | 'history' | 'pin' | 'floor' | 'start'
export interface NavCamera { x: number; y: number; zoom: number }
export interface NavEntry { atlas: string | null; scene: string; level: string | null; camera: NavCamera | null; selected: { kind: string; id: string } | null; source: NavSource }
export interface History { entries: NavEntry[]; index: number }

export const emptyHistory = (): History => ({ entries: [], index: -1 })
const samePlace = (a: NavEntry, b: NavEntry): boolean => a.scene === b.scene && a.level === b.level

/** 离开当前位置前，把它最新的镜头 / 选中写回当前项（后退时才能原样恢复）。 */
export function refreshCurrent(h: History, now: NavEntry | null): History {
  if (!now || h.index < 0 || !samePlace(h.entries[h.index]!, now)) return h
  const entries = h.entries.slice()
  entries[h.index] = { ...h.entries[h.index]!, camera: now.camera, selected: now.selected }
  return { entries, index: h.index }
}

/** 去到一个新位置：丢掉「前进」那一半，同一张图同一层不重复记，超过 50 步从最早的开始丢。 */
export function pushEntry(h: History, next: NavEntry): History {
  const cur = h.index >= 0 ? h.entries[h.index]! : null
  if (cur && samePlace(cur, next)) { const entries = h.entries.slice(); entries[h.index] = { ...next, source: cur.source }; return { entries, index: h.index } }
  const kept = h.entries.slice(0, h.index + 1)
  kept.push(next)
  const over = Math.max(0, kept.length - HISTORY_MAX)
  const entries = kept.slice(over)
  return { entries, index: entries.length - 1 }
}

export const canBack = (h: History): boolean => h.index > 0
export const canForward = (h: History): boolean => h.index >= 0 && h.index < h.entries.length - 1

export interface StepResult { history: History; entry: NavEntry | null; dropped: number }
/**
 * 后退（dir = -1）/ 前进（+1）：遇到已经不存在的图，把失效项从栈里移除并顺延到下一条有效记录。
 * entry = null：一条有效记录都没有，栈只剩当前位置（dropped = 被移除的失效项数）。
 */
export function step(h: History, dir: -1 | 1, valid: (e: NavEntry) => boolean): StepResult {
  const entries = h.entries.slice()
  let index = h.index
  let dropped = 0
  for (;;) {
    const at = index + dir
    if (at < 0 || at >= entries.length) return { history: { entries, index }, entry: null, dropped }
    const e = entries[at]!
    if (valid(e)) return { history: { entries, index: at }, entry: e, dropped }
    entries.splice(at, 1)
    dropped += 1
    if (dir < 0) index -= 1
  }
}
