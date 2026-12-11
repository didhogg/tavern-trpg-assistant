import { computed, ref } from 'vue'
import type { AiMode } from '../../ai/settings'
import { useAiStore } from '../../stores/ai'
import { useToastStore } from '../../stores/toast'

/**
 * 切模式（D4b，执行文档 §6.5）：手动 → 半自动 / 自动直接切（当前勾选原样带过去）；
 * 半自动 / 自动 → 手动先在原处出一行轻确认：保留当前生效的清单，或恢复之前的手动清单（只在之前有过时出现）。
 * AI 中心的模式卡和顶栏窄屏浮卡共用这一份。
 */
export function useModeSwitch() {
  const ai = useAiStore()
  const toast = useToastStore()
  const asking = ref(false)
  const hasPrevious = computed(() => !!ai.settings.manualSnapshot && Object.keys(ai.settings.manualSnapshot).length > 0)

  function run(to: AiMode, keep?: 'current' | 'previous'): void {
    try { ai.setMode(to, keep) } catch (error) {
      console.warn('[trpg-assistant] 切模式没成功', error)
      toast.error(`没切成：${error instanceof Error ? error.message : String(error)}`)
    }
  }

  function choose(to: AiMode): void {
    if (to === ai.settings.mode) { asking.value = false; return }
    if (to === 'manual') { asking.value = true; return }
    asking.value = false
    run(to)
  }
  function keep(which: 'current' | 'previous'): void {
    asking.value = false
    run('manual', which)
  }
  const cancel = (): void => { asking.value = false }

  return { asking, hasPrevious, choose, keep, cancel }
}
