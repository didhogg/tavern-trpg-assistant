// 名字格怎么存（稿 §5.1.3）：空着、没改 = 不存；正在存就不存第二遍；格子拆掉时填到一半的先存上，没存上弹出来说。
import { onScopeDispose, ref } from 'vue'
import { useToastStore } from '../../../stores/toast'

export function useNameEdit(p: { name: () => string; save: () => ((s: string) => void | Promise<void>) | undefined; blankOk: () => boolean }) {
  const open = ref(false), draft = ref(p.name()), bad = ref(''), toast = useToastStore()
  let busy = false, gone = false
  function begin(): void { draft.value = p.name(); bad.value = ''; open.value = true }
  function cancel(): void { draft.value = p.name(); bad.value = ''; open.value = false }
  async function commit(): Promise<void> {
    if (busy || !open.value) return // 已经在存（图钉改名要等官方整理）：离开、拆掉都不再存
    const s = draft.value.replace(/\s+/g, ' ').trim(), save = p.save()
    if (!save || (!s && !p.blankOk()) || s === p.name()) { cancel(); return }
    busy = true
    try { await save(s); bad.value = ''; open.value = false } catch (e) { bad.value = `没存上：${e instanceof Error ? e.message : String(e)}`; if (gone) toast.push('error', bad.value) } finally { busy = false }
  }
  onScopeDispose(() => { gone = true; void commit() })
  return { open, draft, bad, begin, cancel, commit }
}
