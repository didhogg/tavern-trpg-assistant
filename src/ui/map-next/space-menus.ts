// 地图行 / 集行尾 [⋯] 菜单统一表（设计 §5.4 行尾菜单统一表，四段顺序同 D05：属性 / 添加 → 留库 / 整理 → 导出 → 分隔线 → 删除）：
//   左栏树和地图管理（本战役 / 地图库）共用这一处出菜单、一处执行，不各写一份。
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { noParentChoice } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { openAddMap } from './add-map'
import { useMapNav } from './nav'
import { openNewBlank } from './open-new-blank'
import { openExportMaps } from './open-export'
import { openShelfMap } from './open-preview'
import { openSettings } from './open-settings'
import { openDelete, openEditAtlas, openMoveAtlas, openMoveParent, openSaveToShelf } from './tree-dialogs'
import { NO_PARENT_TIP, READ_ONLY_TIP } from './texts'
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

  /** 本战役的图 / 地图库的图 [⋯]；main = 窄屏时行上放不下的主操作，插成第一项。 */
  function sceneMenu(id: string, shelf: boolean, main?: { label: string; disabled?: boolean; reason?: string } | null): MenuItem[] {
    const reason = why()
    const first: MenuItem[] = main ? [{ key: `main:${id}`, label: main.label, disabled: !!main.disabled, ...(main.reason ? { reason: main.reason } : {}) }] : []
    const tidy = (k: string): MenuItem => ({ key: `tidy:${id}`, label: shelf ? '整理位置' : '整理层级位置', icon: 'arrows-down-up', disabled: ro(), ...(reason ? { reason } : {}), children: [
      { key: `${k}reparent:${id}`, label: '改上级…', disabled: ro() || noParent(id, shelf), ...(ro() ? { reason: reason! } : noParent(id, shelf) ? { reason: NO_PARENT_TIP } : {}) },
      { key: `${k}to-atlas:${id}`, label: '移至其他集…', disabled: ro(), ...(reason ? { reason } : {}) },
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
      { key: `export-atlas:${id}`, label: '导出地图集…', icon: 'download-simple' },
      { key: `delete-atlas:${id}`, label: '删除地图集…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
    return [
      ...first,
      { key: `s-edit-atlas:${id}`, label: '编辑名称与简介…', icon: 'pencil-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      { key: `s-import-atlas:${id}`, label: '导入到此集…', icon: 'upload-simple', disabled: ro(), ...(reason ? { reason } : {}) },
      ...(map.inCampaign ? [{ key: `s-place-atlas:${id}`, label: '整集放入本战役…', icon: 'arrow-elbow-down-right', disabled: ro(), ...(reason ? { reason } : {}) }] : []),
      { key: `s-export-atlas:${id}`, label: '导出地图集…', icon: 'download-simple' },
      { key: `s-delete-atlas:${id}`, label: '删除地图集…', icon: 'trash', danger: true, sep: true, disabled: ro(), ...(reason ? { reason } : {}) },
    ]
  }

  const scenesOfAtlas = (id: string, shelf: boolean): string[] => (shelf ? map.shelfView : map.mapView).scenes.filter((s) => (id === LOOSE_ID ? !s.folder : s.folder === id)).map((s) => s._id)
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
    else if (op === 'new-child') openNewBlank({ atlas: (map.mapView.scenes.find((s) => s._id === id)?.folder as string | undefined) ?? map.atlasId, parent: id })
    else if (op === 'save-to-shelf') openSaveToShelf(withKids(id, false), sceneNameOf(id, false))
    else if (op === 'save-atlas-to-shelf') openSaveToShelf(scenesOfAtlas(id, false), atlasNameOf(id, false), atlasNameOf(id, false))
    else if (op === 'reparent') { if (!noParent(id, false)) openMoveParent(id) }
    else if (op === 'to-atlas') openMoveAtlas(id)
    else if (op === 's-reparent') { if (!noParent(id, true)) openMoveParent(id, true) }
    else if (op === 's-to-atlas') openMoveAtlas(id, true)
    else if (op === 'delete') openDelete('campaign-map', id, sceneNameOf(id, false))
    else if (op === 'delete-atlas') openDelete('campaign-atlas', id, atlasNameOf(id, false))
    else if (op === 'delete-shelf') openDelete('shelf-map', id, sceneNameOf(id, true))
    else if (op === 's-delete-atlas') openDelete('shelf-atlas', id, atlasNameOf(id, true))
  }
  return { sceneMenu, atlasMenu, run }
}
