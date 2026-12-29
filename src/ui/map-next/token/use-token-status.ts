// 一枚棋子的状态：有人物卡读人物的，没有读棋子自己记的；写全走 status-service（同一个状态栏、同一个添加窗口）。
import { computed, onMounted, shallowRef, watch } from 'vue'
import { activeRows, remains, type ActiveRow, type StatusSheet, type StatusSource } from '../../../core/status'
import { useCampaignStore } from '../../../stores/campaign'
import { useMapStore } from '../../../stores/map'
import { usePersonStore } from '../../../stores/person'
import { useRosterStore } from '../../../stores/roster'
import { useStatusNames } from '../../../stores/status-names'
import { tokenTarget, useStatusService } from '../../../stores/status-service'
import { useToastStore } from '../../../stores/toast'
import { openEntry } from '../../libview/open'

export function useTokenStatus(target: () => string) {
  const campaign = useCampaignStore(), map = useMapStore(), person = usePersonStore(), roster = useRosterStore(), names = useStatusNames(), service = useStatusService(), toast = useToastStore()
  const sheet = shallowRef<StatusSheet | null>(null), error = shallowRef('')
  let turn = 0
  async function load(): Promise<void> {
    const mine = ++turn, asked = target()
    try {
      const got = await service.read(asked)
      if (mine !== turn) return
      sheet.value = got; error.value = ''
    } catch (e) { if (mine === turn) { sheet.value = null; error.value = e instanceof Error ? e.message : String(e) } }
  }
  onMounted(() => { void names.load().catch((e: unknown) => console.warn('[trpg-assistant] 状态名单没读出来', e)) })
  // 有人物卡的只看人物数据；没有的看棋子自己：走一格不重读人物
  watch([target, () => (tokenTarget(target()) ? map.wholeMap : campaign.workspace?.data.kernel), () => roster.rows, () => person.sheet], () => void load(), { immediate: true })
  const rows = computed<ActiveRow[]>(() => (sheet.value ? activeRows(sheet.value, names.statuses) : []))
  const effectOf = (s: StatusSource) => ((sheet.value?.effects ?? []) as Array<{ id: string; description?: unknown; mark?: { sourceRef?: unknown } | null }>).find((e) => e.id === s.effectId)
  const canSee = (s: StatusSource): boolean => !!effectOf(s)?.mark?.sourceRef
  const see = (s: StatusSource): void => { const from = effectOf(s)?.mark?.sourceRef; if (from) openEntry(from as never, s.label) }
  const about = (row: ActiveRow): string => (row.statusId ? names.statuses.find((s) => s.id === row.statusId)?.entry?.brief ?? '' : String(effectOf(row.sources[0]!)?.description ?? '').replace(/<[^>]+>/g, '').split('\n')[0]!.slice(0, 80))
  async function dismiss(row: ActiveRow): Promise<void> { const left = remains(row); if (await service.dismiss(target(), row) && left) toast.info(left) }
  const level = (row: ActiveRow, value: number): void => { if (row.statusId) void service.setLevel(target(), row.statusId, row.name, value) }
  return { rows, error, canSee, see, about, dismiss, level }
}
