// 地图页的操作入口（P8-1）：打开弹窗页、删除确认。计算都在 stores/map.ts 与 core/map/*，这里只接线。
import { markRaw } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { askConfirm } from '../kit/confirm'
import MapImportWorkbench from './import/MapImportWorkbench.vue'
import MapSettingsPage from './MapSettingsPage.vue'

/** 新建 / 导入地图（同一个弹窗：选了文件 = 导入，没选 = 空白地图）。into = 放进已有的这张图；atlas = 默认所属地图集；push = 在当前弹窗里换页。 */
/** 所有导入入口共用一个导入工作台（P8-F3 前端①，设计 P01）。level = 放进已有图的哪一层（换底图 / 只挂这一层）。 */
export function openImport(opts: { blank?: boolean; parent?: string | null; into?: string | null; level?: string | null; atlas?: string | null; title?: string; push?: boolean; files?: File[]; shelfOnly?: boolean } = {}): void {
  const page = { key: `map-import:${opts.into ?? opts.parent ?? opts.atlas ?? 'top'}`, title: opts.title ?? (opts.blank ? '新建空白地图' : '导入地图'), component: markRaw(MapImportWorkbench), props: { blank: opts.blank, parent: opts.parent ?? null, into: opts.into ?? null, level: opts.level ?? null, atlas: opts.atlas ?? null, files: opts.files ?? null, shelfOnly: !!opts.shelfOnly }, variant: 'dialog' as const, width: opts.blank ? 560 : 980, height: 860 }
  if (opts.push) useModalStore().push(page); else useModalStore().open(page)
}

/**
 * 地图设置（tab：基本与层级 / 文件与数据，设计 P05）。focus = 打开「文件与数据」时定位到哪一组：层级编号，或 'W' = 整张图共用
 * （左栏层级行的「2份」、整图共用行，P8-3 B1 / 设计 v6 §5.2）。
 */
export function openSettings(sceneId: string, push = false, tab: 'basic' | 'files' = 'basic', focus: string | null = null): void {
  const map = useMapStore()
  const s = map.scenes.find((x) => x._id === sceneId)
  const page = { key: `map-settings:${sceneId}`, title: `${s?.name ?? '地图'} · 地图设置`, component: markRaw(MapSettingsPage), props: { sceneId, tab, focus }, variant: 'dialog' as const, width: 640, height: 720 }
  if (push) useModalStore().push(page); else useModalStore().open(page)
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
  // 本战役里移出书架上的图 = 只在本分支记「移出」，书架不动，可在「已在本分支移除」还原（设计稿 §8.1.1）
  const fromBase = map.space === 'campaign' && map.sceneMark(sceneId).kind !== 'new'
  const ok = fromBase
    ? await askConfirm({ title: '从本战役移出地图', message: `把「${impact.scene.name}」从本战役移出？只影响当前战役分支，地图库书架上的地图不会删；左栏底部「已在本分支移除」里可以还原。`, sections, confirmLabel: '移出', danger: true })
    : await askConfirm({ title: '删除地图', message: `删除「${impact.scene.name}」？这张图的楼层和底图设置一起删掉。`, sections, confirmLabel: '删除', danger: true })
  if (!ok) return
  try {
    await map.remove(sceneId)
    useToastStore().push('success', fromBase ? `已从本战役移出「${impact.scene.name}」` : `已删除「${impact.scene.name}」`)
  } catch (error) { reportError(error, fromBase ? '移出地图没成功' : '删除地图没成功') }
}
