// 彻底删除一张表的确认窗（稿 §10.2）：表格的 ⋯ 和「资料表…」单子里的 ⋯ 是同一个。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import LossConfirm from '../LossConfirm.vue'
import type { TableKey } from './model'

export function openTableDelete(table: TableKey, name: string): void {
  const map = useMapStore()
  useModalStore().open({ key: 'table-delete', title: `彻底删除「${name}」？`, component: markRaw(LossConfirm), props: { what: { table: table.source }, yes: '彻底删除', run: (withNotes: boolean) => map.deleteTable(table.source, name, { withNotes }) }, variant: 'dialog', width: 440, height: 340 })
}
/** 这张表的来源只当表用（才能彻底删；和地图是同一份文件的要删去地图设置）。 */
export function tableOnly(table: TableKey): boolean {
  const s = useMapStore().mapSources.find((x) => x.id === table.source)
  return !!s && s.uses.every((u) => u.as === 'table')
}
