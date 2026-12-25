// 笔记窗口里的目录（稿 §5.4.16）：有没有按钮、开没开、正看到哪一节、点了去哪。开关只记在这台机器上，不进存档。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type NoteBody from './NoteBody.vue'
import { tocItems, type TocItem } from './outline'

const KEY = 'trpg-assistant:note-toc'
const read = (): boolean => { try { return localStorage.getItem(KEY) === 'open' } catch (error) { console.warn('[trpg-assistant] 读取目录开关失败', error); return false } }
const write = (on: boolean): void => { try { localStorage.setItem(KEY, on ? 'open' : 'closed') } catch (error) { console.warn('[trpg-assistant] 保存目录开关失败', error) } }

export function useToc(o: { body: Ref<InstanceType<typeof NoteBody> | null>; scroll: Ref<HTMLElement | null>; phone: Ref<boolean>; full: Ref<boolean>; editing: Ref<boolean> }) {
  /** 限知下秘密标题不出现，也不算数。 */
  const items = computed(() => tocItems((o.body.value?.outline ?? []).filter((h) => o.full.value || !h.secret)))
  const has = computed(() => items.value.length >= 2)
  /** 手机每次从收着开始。 */
  const want = ref(!o.phone.value && read())
  const open = computed(() => want.value && has.value)
  function toggle(): void { look(); want.value = !want.value; if (!o.phone.value) write(want.value) }

  const current = ref('')
  const element = (pos: number): HTMLElement | null => (o.body.value?.editor.view.nodeDOM(pos) as HTMLElement | null) ?? null
  /** 刚点过去的那一节：滚动还没停稳以前就标它；靠底的标题滚不到最上面，还看得见就一直标它。 */
  let held = 0, picked = ''
  function look(): void {
    const box = o.scroll.value
    // 手机上目录盖住正文时量不出位置：停在打开前的那一节
    if (!box || !has.value || (o.phone.value && open.value) || performance.now() < held) return
    const rect = box.getBoundingClientRect(), bottom = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2
    let now: TocItem | undefined = items.value[0]
    for (const x of items.value) { const el = element(x.pos); if (el && el.getBoundingClientRect().top < (bottom ? rect.bottom : rect.top + 40)) now = x; else break }
    const last = bottom ? items.value.find((x) => x.key === picked) : undefined, at = last ? element(last.pos)?.getBoundingClientRect().top : undefined
    current.value = (at !== undefined && at >= rect.top - 4 && at < rect.bottom ? last! : now)?.key ?? ''
  }
  let frame = 0
  const soon = (): void => { frame ||= requestAnimationFrame(() => { frame = 0; look() }) }
  // 装到页面上以后才量（只渲染不上页面时没有这些）
  onMounted(() => {
    watch(o.scroll, (now, old) => { old?.removeEventListener('scroll', soon); now?.addEventListener('scroll', soon, { passive: true }) }, { immediate: true })
    watch([items, open], () => void nextTick(soon), { immediate: true })
  })
  onBeforeUnmount(() => { o.scroll.value?.removeEventListener('scroll', soon); if (frame) cancelAnimationFrame(frame) })

  /** 正文滚过去、标题闪一下；编辑时光标也过去。 */
  async function jump(key: string): Promise<void> {
    const x = items.value.find((y) => y.key === key)
    if (!x) return
    if (o.phone.value) { want.value = false; await nextTick() }
    if (o.editing.value) o.body.value?.focusStart(x.pos)
    const to = (): void => { const el = element(x.pos), box = o.scroll.value; if (el && box) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 6 }
    held = performance.now() + 400; current.value = picked = key
    to(); requestAnimationFrame(to) // WebKit 拿焦点时自己会滚一下，画完一帧再对一次
    const el = element(x.pos)
    if (el) { el.classList.add('is-flash'); setTimeout(() => el.classList.remove('is-flash'), 1800) }
  }
  return { items, has, open, toggle, close: (): void => { want.value = false }, current, jump }
}
