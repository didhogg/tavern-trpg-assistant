// 地图页的操作入口（P8-1）：打开弹窗页、删除确认。计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { askConfirm } from '../kit/confirm'
import MapImportPage from './MapImportPage.vue'
import MapSettingsPage from './MapSettingsPage.vue'
import MapAtlasPage from './MapAtlasPage.vue'

/** 新建 / 导入地图（同一个弹窗：选了文件 = 导入，没选 = 空白地图）。into = 放进已有的这张图；atlas = 默认所属地图集；push = 在当前弹窗里换页。 */
export function openImport(opts: { parent?: string | null; into?: string; atlas?: string | null; title?: string; push?: boolean } = {}): void {
  const page = { key: `map-import:${opts.into ?? opts.parent ?? opts.atlas ?? 'top'}`, title: opts.title ?? '导入地图', component: markRaw(MapImportPage), props: { parent: opts.parent ?? null, into: opts.into ?? null, atlas: opts.atlas ?? null }, variant: 'dialog' as const, width: 560, height: 640 }
  if (opts.push) useModalStore().push(page); else useModalStore().open(page)
}

export function openSettings(sceneId: string, push = false): void {
  const map = useMapStore()
  const s = map.scenes.find((x) => x._id === sceneId)
  const page = { key: `map-settings:${sceneId}`, title: `${s?.name ?? '地图'} · 地图设置`, component: markRaw(MapSettingsPage), props: { sceneId }, variant: 'dialog' as const, width: 560, height: 640 }
  if (push) useModalStore().push(page); else useModalStore().open(page)
}

/** 地图集管理（骨架 §7.3.2）：左栏 [管理] / 面包屑最前的地图集名。 */
export function openAtlasManager(): void {
  useModalStore().open({ key: 'map-atlas', title: '地图集管理', component: markRaw(MapAtlasPage), props: {}, variant: 'dialog', width: 720, height: 720 })
}

/** 出错统一提示（不吞错误：控制台留原文）。 */
export function reportError(error: unknown, what: string): void {
  console.error(`[trpg-assistant] ${what}`, error)
  useToastStore().push('error', `${what}：${error instanceof Error ? error.message : String(error)}`)
}

/** 删图：先列影响（驾驶员 12-12：下级上移一级；队伍在这张图上 → 变「还没放」），确认后删。 */
export async function confirmDelete(sceneId: string): Promise<void> {
  const map = useMapStore()
  const impact = map.deleteImpact(sceneId)
  if (!impact) return
  const sections = []
  if (impact.movedUp.length) sections.push({ title: `下级地图上移到「${impact.newParent?.name ?? '顶层'}」`, items: impact.movedUp.map((s) => s.name), tone: 'keep' as const })
  if (impact.clearsPositions.length) sections.push({ title: '队伍在这张图上，删除后变成「还没放」', items: ['队伍'], tone: 'must' as const })
  const ok = await askConfirm({ title: '删除地图', message: `删除「${impact.scene.name}」？这张图的楼层和底图设置一起删掉。`, sections, confirmLabel: '删除', danger: true })
  if (!ok) return
  try {
    await map.remove(sceneId)
    useToastStore().push('success', `已删除「${impact.scene.name}」`)
  } catch (error) { reportError(error, '删除地图没成功') }
}
