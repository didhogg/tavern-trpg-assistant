// 地图行 / 集行尾 [⋯] 菜单统一表（设计 §5.4 行尾菜单统一表，四段顺序同 D05：属性 / 添加 → 留库 / 整理 → 导出 → 分隔线 → 删除）：
//   左栏树和地图管理（本战役 / 地图库）共用这一处出菜单、一处执行，不各写一份。
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { currentParent, siblingsUnder, stepSlot, type Step } from '../../core/map/order'
import { levelsOf } from '../../core/map/data'
import { atlasStepOrder } from '../../core/map/order'
import { noParentChoice } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { openAddMap } from './add-map'
import { useMapNav } from './nav'
import { openNewBlank } from './open-new-blank'
import { openExportMaps } from './open-export'
import { openShelfMap } from './open-preview'
import { openSettings } from './open-settings'
import { openDelete, openEditAtlas, openLevelOp, openMergeVersion, openMoveAtlas, openMoveParent, openPlaceAt, openSaveToShelf } from './tree-dialogs'
import { MANY_LEVELS_TIP, NAME_ORDER_TIP, NO_PARENT_TIP, ONE_LEVEL_TIP, READ_ONLY_TIP } from './texts'
import { LOOSE_ID } from './tree-model'
import { descendantsOf } from '../../core/map/tree'

export function useSpaceMenus() {
  const map = useMapStore()
  const nav = useMapNav()
  const ro = (): boolean => map.readOnly
  const why = (): string | undefined => (ro() ? READ_ONLY_TIP : undefined)
  const noParent = (id: string, shelf: boolean): boolean => {
    const view = shelf ? map.shelfView : map.mapView
    const s = view.scenes.find((x) => x._id === id)
    return !!s && noParentChoice(scenesIn(view, atlasOfScene(view, s)), id)
  }

  const orderOf = (shelf: boolean) => (shelf ? map.libraryOrder : map.sceneOrder)
  /** 整理位置的几项（上移 / 下移 / 移到最前 / 移到最后 / 移到指定位置…）：按名称或只读时灰显并写原因；已在头 / 尾的灰显（无原因）。 */
  function orderItems(prefix: string, id: string, shelf: boolean, atlas = false): MenuItem[] {
    const nameMode = orderOf(shelf) === 'name'
    const reasonOf = (): { reason?: string } => (ro() ? { reason: READ_ONLY_TIP } : nameMode ? { reason: NAME_ORDER_TIP } : {})
    const view = shelf ? map.shelfView : map.mapView
    let edge: Record<Step, boolean>
    let alone: boolean
    if (atlas) {
      const list = shelf ? map.shelfAtlasesManual : map.atlasListManual
      edge = { up: !atlasStepOrder(list, id, 'up'), down: !atlasStepOrder(list, id, 'down'), first: !atlasStepOrder(list, id, 'first'), last: !atlasStepOrder(list, id, 'last') }
      alone = list.length < 2
    } else {
      const s = view.scenes.find((x) => x._id === id)
      const list = s ? scenesIn(view, atlasOfScene(view, s)) : []
      edge = { up: !stepSlot(list, id, 'up'), down: !stepSlot(list, id, 'down'), first: !stepSlot(list, id, 'first'), last: !stepSlot(list, id, 'last') }
      alone = siblingsUnder(list, currentParent(list, id)).length < 2
    }
    const off = ro() || nameMode
    const item = (op: string, label: string, e: boolean): MenuItem => ({ key: `${prefix}${op}:${id}`, label, disabled: off || e, ...reasonOf() })
    return [item('up', '上移', edge.up), item('down', '下移', edge.down), item('first', '移到最前', edge.first), item('last', '移到最后', edge.last), { key: `${prefix}place-at:${id}`, label: '移到指定位置…', disabled: off || alone, ...reasonOf() }]
  }
  /** 楼层行 [⋯]（D05 / D08 / D10 同名同序）：地图设置（本层与文件）… / 搬到其他地图… / 拆成独立地图… / 合并到其他楼层作为版本…（后者由调用方接上）。 */
  function levelMenuItems(sceneId: string, levelId: string, opts: { settings?: boolean } = {}): MenuItem[] {
    const sc = map.mapView.scenes.find((s) => s._id === sceneId)
    const one = !sc || levelsOf(sc).length <= 1
    const others = sc ? levelsOf(sc).filter((l) => l._id !== levelId) : []
    const reason = ro() ? READ_ONLY_TIP : one ? ONE_LEVEL_TIP : undefined
    return [
      ...(opts.settings === false ? [] : [{ key: `settings-level:${sceneId}|${levelId}`, label: '地图设置（本层与文件）…', icon: 'gear' }]),
      { key: `move-level:${sceneId}|${levelId}`, label: '搬到其他地图…', icon: 'arrow-elbow-down-right', disabled: ro() || one, ...(reason ? { reason } : {}), sep: opts.settings === false ? false : undefined },
      { key: `split-level:${sceneId}|${levelId}`, label: '拆成独立地图…', icon: 'copy', disabled: ro() || one, ...(reason ? { reason } : {}) },
      // 合并到其他楼层作为版本（D08-V）：给旧存档里「日夜被导成两层」的用；选完目标层再弹确认
      { key: `merge:${sceneId}|${levelId}`, label: '合并到其他楼层作为版本…', icon: 'stack', sep: true, disabled: ro() || !others.length, ...(ro() ? { reason: READ_ONLY_TIP } : {}),
        children: others.map((l) => { const why = map.mergeFloorBlocker(sceneId, levelId, l._id); return { key: `merge-into:${sceneId}|${levelId}|${l._id}`, label: `并入「${l.name}」`, disabled: !!why, ...(why ? { reason: why } : {}) } }) },
    ]
  }

  /** 本战役的图 / 地图库的图 [⋯]；main = 窄屏时行上放不下的主操作，插成第一项。 */
  function sceneMenu(id: string, shelf: boolean, main?: { label: string; disabled?: boolean; reason?: string } | null): MenuItem[] {
    const reason = why()
    const first: MenuItem[] = main ? [{ key: `main:${id}`, label: main.label, disabled: !!main.disabled, ...(main.reason ? { reason: main.reason } : {}) }] : []
    const sc = (shelf ? map.shelfView : map.mapView).scenes.find((x) => x._id === id)
    const manyLevels = !!sc && levelsOf(sc).length !== 1
    const tidy = (k: string): MenuItem => ({ key: `tidy:${id}`, label: shelf ? '整理位置' : '整理层级位置', icon: 'arrows-down-up', disabled: ro(), ...(reason ? { reason } : {}), children: [
      ...orderItems(k, id, shelf),
      { key: `${k}reparent:${id}`, label: '改上级…', sep: true, disabled: ro() || noParent(id, shelf), ...(ro() ? { reason: reason! } : noParent(id, shelf) ? { reason: NO_PARENT_TIP } : {}) },
      { key: `${k}to-atlas:${id}`, label: '移至其他集…', disabled: ro(), ...(reason ? { reason } : {}) },
      // 并入：地图库不提供（规则 7）；多层的图灰显写原因
      ...(shelf ? [] : [{ key: `merge-map:${id}`, label: '并入其他地图作为一层…', disabled: ro() || manyLevels, ...(ro() ? { reason: reason! } : manyLevels ? { reason: MANY_LEVELS_TIP } : {}) }]),
    ] })
    if (!shelf) return [
      ...first,
      { key: `settings:${id}`, label: '地图设置…', icon: 'gear' },
      { key: `import-in-scene:${id}`, label: '导入到此图…', icon: 'upload-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `new-child:${id}`, label: '新建子地图…', icon: 'plus', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `save-to-shelf:${id}`, label: '存到地图库…', icon: 'archive', disabled: ro(), ...(reason ? { reason } : {}) },
      tidy(''),
      { key: `export:${id}`, label: '导出…', icon: 'download-simple' },
      { key: `delete:${id}`, label: '删除地图…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
    return [
      ...first,
      ...(map.inCampaign ? [{ key: `place:${id}`, label: '放入本战役…', icon: 'arrow-elbow-down-right', disabled: ro(), ...(reason ? { reason } : {}) }] : []),
      { key: `detail:${id}`, label: '地图详情…', icon: 'info' },
      tidy('s-'),
      { key: `export-shelf:${id}`, label: '导出…', icon: 'download-simple' },
      { key: `delete-shelf:${id}`, label: '删除地图…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
  }

  function atlasMenu(id: string, shelf: boolean, main?: { label: string } | null): MenuItem[] {
    const reason = why()
    const first: MenuItem[] = main ? [{ key: `atlas-main:${id}`, label: main.label }] : []
    if (!shelf) return [
      ...first,
      { key: `edit-atlas:${id}`, label: '编辑名称与简介…', icon: 'pencil-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `import-in-atlas:${id}`, label: '导入到此集…', icon: 'upload-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `new-in-atlas:${id}`, label: '新建空白地图…', icon: 'plus', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `save-atlas-to-shelf:${id}`, label: '将整集存到地图库…', icon: 'archive', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `atlas-tidy:${id}`, label: '整理位置', icon: 'arrows-down-up', disabled: ro(), ...(reason ? { reason } : {}), children: orderItems('a-', id, false, true) },
      { key: `export-atlas:${id}`, label: '导出地图集…', icon: 'download-simple' },
      { key: `delete-atlas:${id}`, label: '删除地图集…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
    return [
      ...first,
      { key: `s-edit-atlas:${id}`, label: '编辑名称与简介…', icon: 'pencil-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `s-import-atlas:${id}`, label: '导入到此集…', icon: 'upload-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      ...(map.inCampaign ? [{ key: `s-place-atlas:${id}`, label: '整集放入本战役…', icon: 'arrow-elbow-down-right', disabled: ro(), ...(reason ? { reason } : {}) }] : []),
      { key: `s-atlas-tidy:${id}`, label: '整理位置', icon: 'arrows-down-up', disabled: ro(), ...(reason ? { reason } : {}), children: orderItems('s-a-', id, true, true) },
      { key: `s-export-atlas:${id}`, label: '导出地图集…', icon: 'download-simple' },
      { key: `s-delete-atlas:${id}`, label: '删除地图集…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
  }

  const scenesOfAtlas = (id: string, shelf: boolean): string[] => { const v = shelf ? map.shelfView : map.mapView; return scenesIn(v, id === LOOSE_ID ? null : id).map((s) => s._id) }
  const atlasNameOf = (id: string, shelf: boolean): string => (shelf ? map.shelfAtlases : map.atlasList).find((a) => a._id === id)?.name ?? ''
  const sceneNameOf = (id: string, shelf: boolean): string => (shelf ? map.shelfView : map.mapView).scenes.find((s) => s._id === id)?.name ?? ''
  /** 选中的图连同下级（放入 / 导出的预选）。 */
  const withKids = (id: string, shelf: boolean): string[] => [id, ...descendantsOf((shelf ? map.shelfView : map.mapView).scenes, id)]

  /** 执行菜单项；返回 true = 这个操作要关掉管理弹窗（跳去画布）。 */
  function run(key: string, close: () => void): void {
    const at = key.indexOf(':')
    const op = key.slice(0, at)
    const id = key.slice(at + 1)
    if (op === 'settings') { openSettings({ scene: id }); return }
    if (op === 'settings-level') { const [sc, lv] = id.split('|'); openSettings({ scene: sc!, level: lv!, tab: 'files' }); return }
    if (op === 'detail') { openShelfMap(id, sceneNameOf(id, true)); return }
    if (op === 'merge-into') { if (map.readOnly) return; const [sc, from, into] = id.split('|'); openMergeVersion(sc!, from!, into!); return }
    if (op === 'merge') return
    if (op === 'move-level' || op === 'split-level') { const [sc, lv] = id.split('|'); if (!map.readOnly) openLevelOp(op === 'move-level' ? 'move' : 'split', sc!, lv!); return }
    if (op === 'export' || op === 'export-shelf') { openExportMaps(op === 'export' ? 'campaign' : 'shelf', withKids(id, op === 'export-shelf'), `导出 · ${sceneNameOf(id, op === 'export-shelf')}`); return }
    if (op === 'export-atlas' || op === 's-export-atlas') { const sh = op === 's-export-atlas'; openExportMaps(sh ? 'shelf' : 'campaign', scenesOfAtlas(id, sh), `导出地图集 · ${atlasNameOf(id, sh)}`); return }
    if (op === 'place') { openAddMap({ tab: 'shelf', shelfPicks: withKids(id, true) }); return }
    if (op === 's-place-atlas') { openAddMap({ tab: 'shelf', shelfPicks: scenesOfAtlas(id, true) }); return }
    if (op === 's-import-atlas') { openAddMap({ tab: 'import', target: 'shelf' }); return }
    if (op === 'main') { nav.go({ scene: id }, 'tree'); close(); return }
    if (op === 'atlas-main') { map.loadAtlas(id); close(); return }
    if (map.readOnly) return
    if (op === 'edit-atlas') openEditAtlas(id)
    else if (op === 's-edit-atlas') openEditAtlas(id, true)
    else if (op === 'import-in-atlas') openAddMap({ atlas: id === LOOSE_ID ? null : id })
    else if (op === 'import-in-scene') openAddMap({ scene: id })
    else if (op === 'new-in-atlas') openNewBlank({ atlas: id })
    else if (op === 'new-child') { const s = map.mapView.scenes.find((x) => x._id === id); openNewBlank({ atlas: (s && atlasOfScene(map.mapView, s)) ?? map.atlasId, parent: id }) }
    else if (op === 'save-to-shelf') openSaveToShelf(withKids(id, false), sceneNameOf(id, false))
    else if (op === 'save-atlas-to-shelf') openSaveToShelf(scenesOfAtlas(id, false), atlasNameOf(id, false), atlasNameOf(id, false))
    else if (op === 'reparent') { if (!noParent(id, false)) openMoveParent(id) }
    else if (op === 'to-atlas') openMoveAtlas(id)
    else if (op === 's-reparent') { if (!noParent(id, true)) openMoveParent(id, true) }
    else if (op === 's-to-atlas') openMoveAtlas(id, true)
    else if (op === 'merge-map') openLevelOp('merge', id)
    else if (/^(s-)?(a-)?(up|down|first|last)$/.test(op)) void step(op, id)
    else if (/^(s-)?(a-)?place-at$/.test(op)) openPlaceAt(op.includes('a-') ? 'atlas' : 'scene', id, op.startsWith('s-'))
    else if (op === 'delete') openDelete('campaign-map', id, sceneNameOf(id, false))
    else if (op === 'delete-atlas') openDelete('campaign-atlas', id, atlasNameOf(id, false))
    else if (op === 'delete-shelf') openDelete('shelf-map', id, sceneNameOf(id, true))
    else if (op === 's-delete-atlas') openDelete('shelf-atlas', id, atlasNameOf(id, true))
  }
  /** 上移 / 下移 / 移到最前 / 移到最后：按完整同级列表算（含被搜索隐藏的）。 */
  async function step(op: string, id: string): Promise<void> {
    const shelf = op.startsWith('s-'), atlas = op.includes('a-')
    const how = op.replace(/^s-/, '').replace(/^a-/, '') as Step
    try {
      if (atlas) { if (shelf) await map.shelfStepAtlas(id, how); else await map.stepAtlas(id, how) }
      else if (shelf) await map.shelfStepScene(id, how)
      else await map.stepScene(id, how)
    } catch (e) { useToastStore().error(e instanceof Error ? e.message : String(e)) }
  }
  return { sceneMenu, atlasMenu, levelMenuItems, run }
}
