// 地图库界面的操作入口（P8-L1 L-A）：只接线，数据和判断都在 stores/map.ts（map-marks / map-draft / map-overlay）。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import { askChoice } from '../../kit/choice'
import { askConfirm } from '../../kit/confirm'
import { reportError } from '../actions'
import MapPublishPage from './MapPublishPage.vue'
import MapLibraryPickerPage from './MapLibraryPickerPage.vue'
import { useModalStore } from '../../../stores/modal'

/** 指向后面单元的入口：先显示出来，点了说明哪一单元开放（设计补稿第 8 条）。 */
export const SOON = { 'L-B': '下一单元（L-B）', 'L-C': 'L-C 单元' } as const
export function soon(what: string, unit: keyof typeof SOON): void {
  useToastStore().info(`「${what}」将在${SOON[unit]}开放`)
}
/** 菜单里「待开放」项的写法。 */
export const soonItem = (key: string, label: string, unit: keyof typeof SOON) => ({ key, label, tag: '待开放', hint: `将在 ${unit} 开放` })

/** [发布为 vN]：填备注 → 发布当前图。 */
export async function publishDraft(): Promise<void> {
  const map = useMapStore()
  const d = map.draft, s = map.current
  if (!d || !s) return
  const note = await askChoice<string | null>({ key: `map-publish:${s._id}`, title: `发布为 v${d.next}`, component: markRaw(MapPublishPage), props: (answer) => ({ name: s.name, next: d.next, changes: d.mark.changes, fresh: d.mark.kind === 'new', onAnswer: answer }) }, null)
  if (note === null) return
  try {
    const v = await map.publishCurrent(note)
    useToastStore().success(`已发布「${s.name}」v${v.seq}`)
  } catch (e) { reportError(e, '发布没成功') }
}

/** [放弃草稿]：当前图回到最新已发布版本。 */
export async function discardDraft(): Promise<void> {
  const map = useMapStore()
  const d = map.draft, s = map.current
  if (!d?.mark.map || !s) return
  const ok = await askConfirm({ title: '放弃草稿', message: `放弃「${s.name}」草稿里的 ${d.mark.changes} 项改动，回到 v${d.mark.seq ?? '?'} 的样子？已发布的版本不受影响。`, confirmLabel: '放弃草稿', danger: true })
  if (!ok) return
  try { map.discardCurrent(); useToastStore().success('草稿已放弃') } catch (e) { reportError(e, '放弃草稿没成功') }
}

/** 从地图库添加到当前战役（设计稿 §8.2.3）；push = 在管理弹窗里换页。 */
export function openLibraryPicker(push = false): void {
  const page = { key: 'map-library-picker', title: '从地图库添加到当前战役', component: markRaw(MapLibraryPickerPage), props: {}, variant: 'dialog' as const, width: 720, height: 720 }
  if (push) useModalStore().push(page); else useModalStore().open(page)
}
