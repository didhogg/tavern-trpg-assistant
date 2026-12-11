import { effectScope, reactive, watch } from 'vue'
import { AI_VISIBLE_MODES, type AiVisibleMode } from '../../ai/settings'

/**
 * AI 可见性的本机偏好（执行文档 §4.6：不进存档，只存在这台机器的浏览器里）：
 * 关总开关时隐藏各页面的眼睛、单击眼睛的行为、点亮从没设过的块时的默认送法、首次提示看过没有。
 */
export interface AiPrefs {
  hideEyesWhenOff: boolean
  click: 'toggle' | 'detail'
  defaultLit: AiVisibleMode
  tipSeen: boolean
  /** 第一次点眼睛时的「⌘+点击 / 右键 / 长按可调详细送法」提示条，出过一次就不再出。 */
  eyeHintSeen: boolean
}

const KEY = 'trpg-assistant.ai-prefs'
const DEFAULTS: AiPrefs = { hideEyesWhenOff: true, click: 'toggle', defaultLit: 'mention', tipSeen: false, eyeHintSeen: false }

function load(): AiPrefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    const v = JSON.parse(raw) as Partial<AiPrefs>
    return {
      hideEyesWhenOff: typeof v.hideEyesWhenOff === 'boolean' ? v.hideEyesWhenOff : DEFAULTS.hideEyesWhenOff,
      click: v.click === 'detail' ? 'detail' : 'toggle',
      defaultLit: (AI_VISIBLE_MODES as readonly string[]).includes(v.defaultLit as string) ? (v.defaultLit as AiVisibleMode) : DEFAULTS.defaultLit,
      tipSeen: v.tipSeen === true,
      eyeHintSeen: v.eyeHintSeen === true,
    }
  } catch (error) {
    console.warn('[trpg-assistant] AI 本机偏好读不出来，用默认', error)
    return { ...DEFAULTS }
  }
}

let prefs: AiPrefs | null = null

/** 全插件同一份（响应式，改了自动存）。 */
export function useAiPrefs(): AiPrefs {
  if (prefs) return prefs
  const state = reactive(load())
  // 自动保存挂在独立作用域上：不跟第一个用到它的组件一起卸载（否则那个组件一走，之后改的偏好都存不进去）
  effectScope(true).run(() => watch(state, (v) => {
    try { localStorage.setItem(KEY, JSON.stringify(v)) } catch (error) { console.warn('[trpg-assistant] AI 本机偏好存不进去', error) }
  }, { deep: true }))
  prefs = state
  return state
}
