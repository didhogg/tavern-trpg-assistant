// 法术页的 spellSetup 只读取数：人物一变就重读；失败交回 error，调用方写明失败（不一直“正在读取”）。
import { onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import type { Displayed } from '../../rules/kernel/shown'
import type { SpellSetup } from '../../stores/person-reads'

export function useSpellSetup(enabled: () => boolean = () => true) {
  const person = usePersonStore()
  const setup = ref<Displayed<SpellSetup> | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  let seq = 0
  async function reload(): Promise<void> {
    if (!enabled()) {
      setup.value = null; loading.value = false; error.value = null
      return
    }
    const n = ++seq
    loading.value = true
    error.value = null
    try {
      const out = await person.spellSetup()
      if (n !== seq) return
      if (!out) throw new Error('没读出法术位和法术上限')
      setup.value = out
    } catch (e) {
      if (n !== seq) return
      setup.value = null
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      if (n === seq) loading.value = false
    }
  }
  onMounted(() => { if (enabled()) void reload() })
  watch(() => person.id, () => { setup.value = null; if (enabled()) void reload() })
  watch(() => person.sheet, (now, was) => { if (now && now !== was && enabled()) void reload() })
  watch(enabled, (on) => { if (on) void reload() })
  return { setup, loading, error, reload }
}
