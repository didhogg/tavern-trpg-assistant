// 页头状态栏和效果页「当前状态」共用的一份接线：同一批行、同一套点 × / 调级 / 看来源。
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { activeRows, closable, remains, type ActiveRow, type StatusSheet, type StatusSource } from '../../core/status'
import { usePersonStore } from '../../stores/person'
import { useStatusNames } from '../../stores/status-names'
import { brief, useStatusService } from '../../stores/status-service'
import { useAppStore } from '../../stores/app'
import { useLibViewStore } from '../../stores/libview'
import { useToastStore } from '../../stores/toast'
import { openEntry } from '../libview/open'
import { openFields } from './edit-open'
import { changeLines, effectTargets } from './effect-targets'
import type { ShownFieldInfo } from '../../rules/kernel/people'
import { shownName, shownRef } from './table/rows'

interface Raw { id: string; description?: unknown; changes?: Array<{ key?: unknown }>; mark?: { sourceRef?: unknown } | null }
const firstLine = (html: unknown): string => String(html ?? '').replace(/<\/(p|div|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim().split('\n')[0]!.slice(0, 80)

export function useStatusRows() {
  const person = usePersonStore()
  const service = useStatusService()
  const names = useStatusNames()
  const toast = useToastStore()
  const load = (): void => { void names.load().catch((e: unknown) => console.warn('[trpg-assistant] 状态名单没读出来，先用内核叫法', e)) }
  onMounted(load)
  watch(() => person.glossary, load)
  const rows = computed<ActiveRow[]>(() => (person.sheet ? activeRows(person.sheet as StatusSheet, names.statuses) : []))
  /** 装备、种族带的效果常常自己没写说明：读一次那件东西在库里的第一句。 */
  const app = useAppStore()
  const lib = useLibViewStore()
  const items = reactive<Record<string, string>>({})
  const asked = new Set<string>()
  watch(() => [rows.value, lib.campaignLib] as const, ([list, campaignLib]) => {
    for (const id of list.flatMap((r) => r.sources.flatMap((s) => (s.itemId ? [s.itemId] : [])))) {
      const ref = person.sheet ? shownRef(person.sheet, id) : null
      if (!ref || !campaignLib || asked.has(id)) continue
      asked.add(id)
      void app.svc().backend.library.scoped.detail(campaignLib, ref as never, { browse: true })
        .then((d) => { items[id] = d && !('hidden' in d) ? brief((d.item as { entries?: unknown }).entries) : '' })
        .catch((e: unknown) => { items[id] = ''; console.warn('[trpg-assistant] 来源说明没读出来', e) })
    }
  }, { immediate: true })
  const busy = ref(false)
  async function guard(action: () => Promise<unknown>): Promise<void> {
    if (busy.value || person.readOnly) return
    busy.value = true
    try { await action() } finally { busy.value = false }
  }

  const dismiss = (row: ActiveRow): Promise<void> => guard(async () => {
    if (!person.id || !closable(row)) return
    const left = remains(row)
    if (await service.dismiss(person.id, row) && left) toast.info(left)
  })
  const level = (row: ActiveRow, value: number): Promise<void> => guard(async () => {
    if (person.id && row.statusId) await service.setLevel(person.id, row.statusId, row.name, value)
  })

  const effectOf = (source: StatusSource): Raw | undefined => ((person.sheet?.effects ?? []) as Raw[]).find((e) => e.id === source.effectId)
  const canSee = (source: StatusSource): boolean => !!source.itemId || !!effectOf(source)?.mark?.sourceRef
  /** 看来源：装备 = 库里那一条（没有就看它的字段）；库条目效果 = 原文。 */
  function see(source: StatusSource): void {
    const sheet = person.sheet
    if (!sheet) return
    if (source.itemId) {
      const ref = shownRef(sheet, source.itemId), name = shownName(sheet, source.itemId)
      if (ref) openEntry(ref as never, name)
      else openFields(name, { itemId: source.itemId, path: 'system' }, { width: 680, itemName: name })
      return
    }
    const from = effectOf(source)?.mark?.sourceRef
    if (from) openEntry(from as never, source.label)
  }
  /** 兜底说明要字段名（和效果页同一份），真用到才读，读一次。 */
  const info = shallowRef<ShownFieldInfo | null>(null)
  let wanted = false
  function fieldNames(): ShownFieldInfo | null {
    if (!wanted) {
      wanted = true
      queueMicrotask(() => { void person.fields({ path: 'system' }).then((got) => { info.value = got }).catch((e: unknown) => { wanted = false; console.warn('[trpg-assistant] 效果字段名没取到', e) }) })
    }
    return info.value
  }
  /** 把这几条效果的改动写成话（一件东西带几条的都列）。 */
  function changed(sources: StatusSource[]): string {
    const all = sources.flatMap((s) => effectOf(s)?.changes ?? [])
    if (!all.length) return ''
    const names = fieldNames()
    if (!names) return ''
    const targets = effectTargets(names.tree, person.glossary, all.map((c) => String(c.key ?? '')))
    return changeLines(all, targets, names.modes.map((m) => ({ value: String(m.value), label: String(m.label) }))).join('；')
  }
  /** 来源小窗里那一句说明：效果自己写的 → 库里那一条的第一句 → 改动写成话；都没有就不写。 */
  function about(row: ActiveRow): string {
    if (row.statusId) return names.statuses.find((s) => s.id === row.statusId)?.entry?.brief ?? ''
    const source = row.sources[0]!, effect = effectOf(source)
    const from = effect?.mark?.sourceRef as { hash?: string } | undefined
    const own = firstLine(effect?.description) || (from ? names.catalog.find((e) => e.refs.some((r) => r.hash === from.hash))?.brief ?? '' : '')
    if (own) return own
    const id = source.itemId
    // 这件东西在库里有原文、还没读完：先不写，读完自己换上
    if (id && person.sheet && shownRef(person.sheet, id) && lib.campaignLib && items[id] === undefined) return ''
    return (id ? items[id] : '') || changed(row.sources)
  }
  return { rows, busy, dismiss, level, see, canSee, about }
}
