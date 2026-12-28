// 地图、地图集、楼层的菜单（稿 §5.8.5）：左栏【地图】和地图管理（本战役、地图库）共用一处出菜单、一处执行；⋯ 和右键是同一份。
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { levelsOf } from '../../core/map/data'
import { atlasStepOrder, peersOf, stepSlot, type Step } from '../../core/map/order'
import { descendantsOf } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { openAddMap } from './add-map'
import { useMapNav } from './nav'
import { openNewBlank } from './open-new-blank'
import { openExportMaps } from './open-export'
import { openShelfMap } from './open-preview'
import { openSettings } from './open-settings'
import type { MapTarget, useMapMoves } from './space-moves'
import { MANY_LEVELS_TIP, NAME_ORDER_TIP, ONE_LEVEL_TIP, READ_ONLY_TIP } from './texts'
import { openDelete, openEditAtlas, openLevelOp, openMergeVersion, openSaveToShelf } from './tree-dialogs'
import { LOOSE_ID } from './tree-model'

/** main：窄的时候行上放不下的主按钮，排成第一项。 */
export interface MainAct { label: string; disabled?: boolean; reason?: string }
/** close：跳到画布上去了，管理弹窗（中窄时的抽屉）关掉。 */
export function useSpaceMenus(shelf: () => boolean, moves: ReturnType<typeof useMapMoves>, close: () => void) {
  const map = useMapStore(), nav = useMapNav(), { ops } = moves
  const off = (): Pick<MenuItem, 'disabled' | 'reason'> => (map.readOnly ? { disabled: true, reason: READ_ONLY_TIP } : {})
  const why = (reason: string): Pick<MenuItem, 'disabled' | 'reason'> => (map.readOnly ? off() : reason ? { disabled: true, reason } : {})

  function arrange(t: MapTarget): MenuItem {
    const it = (key: string, label: string, stop: boolean, reason = ''): MenuItem => ({ key: `m:${key}`, label, ...(reason ? { disabled: true, reason } : stop ? { disabled: true } : {}) })
    let children: MenuItem[]
    if (t.kind === 'level') { const l = moves.floors(t.scene), i = l.indexOf(t.id); children = [it('up', '上移', i <= 0), it('down', '下移', i === l.length - 1)] }
    else if (t.kind === 'folder') {
      const named = ops().order.value === 'name' ? NAME_ORDER_TIP : '', l = moves.folderPeers(t.id).map((f) => f._id), i = l.indexOf(t.id)
      children = [it('up', '上移', i <= 0, named), it('down', '下移', i === l.length - 1, named), { key: 'm:to', label: '移到…', sep: true }]
    }
    else {
      const named = ops().order.value === 'name' ? NAME_ORDER_TIP : '', list = t.kind === 'atlas' ? ops().atlasesManual.value : moves.inAtlas(t.id)
      const stop = (how: Step): boolean => (t.kind === 'atlas' ? !atlasStepOrder(ops().atlasesManual.value, t.id, how) : !stepSlot(moves.inAtlas(t.id), t.id, how)), alone = (t.kind === 'atlas' ? list.length : peersOf(moves.inAtlas(t.id), t.id).length) < 2
      children = [it('up', '上移', stop('up'), named), it('down', '下移', stop('down'), named), it('first', '移到最前', stop('first'), named), it('last', '移到最后', stop('last'), named), it('at', '移到指定位置…', alone, named)]
      if (t.kind === 'scene') {
        children.push({ key: 'm:to', label: '移到…', sep: true })
        // 并进别的图只在本战役里做；不止一层的图并不进去
        if (!shelf()) children.push({ key: 'm:merge', label: '并入其他地图作为一层…', ...why(moves.floors(t.id).length !== 1 ? MANY_LEVELS_TIP : '') })
      }
    }
    return { key: 'arrange', label: '整理位置', ...off(), children }
  }
  const REN = (): MenuItem => ({ key: 'rename', label: '改名', keys: 'F2', ...off() }), DEL = (label: string): MenuItem => ({ key: 'delete', label, keys: 'Delete', danger: true, sep: true, ...off() })
  function menuOf(t: MapTarget, main: MainAct | null = null): MenuItem[] {
    const first: MenuItem[] = main ? [{ key: 'main', ...main }] : []
    if (t.kind === 'folder') return [...first, REN(), { ...arrange(t), sep: true }, DEL('删除…')]
    if (t.kind === 'atlas') return shelf()
      ? [...first, REN(), { key: 'edit', label: '编辑简介…', ...off() }, { key: 'import', label: '导入到此集…', ...off() }, ...(map.inCampaign ? [{ key: 'place', label: '整集放入本战役…', ...off() }] : []), { ...arrange(t), sep: true }, { key: 'export', label: '导出地图集…' }, DEL('删除地图集…')]
      : [...first, REN(), { key: 'edit', label: '编辑简介…', ...off() }, { key: 'import', label: '导入到此集…', ...off() }, { key: 'new', label: '新建空白地图…', ...off() }, { key: 'save', label: '将整集存到地图库…', ...off() }, { ...arrange(t), sep: true }, { key: 'export', label: '导出地图集…' }, DEL('删除地图集…')]
    if (t.kind === 'scene') return shelf()
      ? [...first, REN(), ...(map.inCampaign ? [{ key: 'place', label: '放入本战役…', ...off() }] : []), { key: 'detail', label: '地图详情…' }, { ...arrange(t), sep: true }, { key: 'export', label: '导出…' }, DEL('删除地图…')]
      : [...first, REN(), { key: 'settings', label: '地图设置…' }, { key: 'import', label: '导入到此图…', ...off() }, { key: 'new', label: '新建子地图…', ...off() }, { key: 'save', label: '存到地图库…', ...off() }, { ...arrange(t), sep: true }, { key: 'export', label: '导出…' }, DEL('删除地图…')]
    const l = map.mapView.scenes.find((s) => s._id === t.scene), others = l ? levelsOf(l).filter((x) => x._id !== t.id) : [], one = why(others.length ? '' : ONE_LEVEL_TIP)
    return [
      REN(), { key: 'settings', label: '地图设置（本层与文件）…' }, { ...arrange(t), sep: true }, { key: 'move', label: '搬到其他地图…', ...one }, { key: 'split', label: '拆成独立地图…', ...one },
      { key: 'merge', label: '合并到其他楼层作为版本…', ...one, ...(others.length ? { children: others.map((x) => { const no = map.mergeFloorBlocker(t.scene, t.id, x._id); return { key: `merge:${x._id}`, label: `并入「${x.name}」`, ...(no ? { disabled: true, reason: no } : {}) } }) } : {}) },
    ]
  }

  const view = () => ops().view.value
  const scenesOf = (atlas: string): string[] => scenesIn(view(), atlas === LOOSE_ID ? null : atlas).map((s) => s._id)
  const nameOf = (t: MapTarget): string => (t.kind === 'folder' ? view().folders.find((f) => f._id === t.id)?.name : t.kind === 'atlas' ? ops().atlases.value.find((a) => a._id === t.id)?.name : view().scenes.find((s) => s._id === (t.kind === 'level' ? t.scene : t.id))?.name) ?? ''
  /** 选中的图连同下级（放入、导出、存到地图库的预选）。 */
  const withKids = (id: string): string[] => [id, ...descendantsOf(view().scenes, id)]
  async function run(key: string, t: MapTarget): Promise<void> {
    const lib = shelf(), picks = t.kind === 'atlas' ? scenesOf(t.id) : t.kind === 'scene' ? withKids(t.id) : []
    if (key === 'main') { if (lib) openAddMap({ tab: 'shelf', shelfPicks: picks }); else { if (t.kind === 'atlas') map.loadAtlas(t.id); else nav.go({ scene: t.id }, 'tree'); close() } return }
    if (key === 'settings') { openSettings(t.kind === 'level' ? { scene: t.scene, level: t.id, tab: 'files' } : { scene: t.id }); return }
    if (key === 'detail') { openShelfMap(t.id, nameOf(t)); return }
    if (key === 'export') { openExportMaps(lib ? 'shelf' : 'campaign', picks, `${t.kind === 'atlas' ? '导出地图集' : '导出'} · ${nameOf(t)}`); return }
    if (map.readOnly) return
    if (key === 'place') openAddMap({ tab: 'shelf', shelfPicks: picks })
    else if (key === 'edit') openEditAtlas(t.id, lib)
    else if (key === 'import') openAddMap(lib ? { tab: 'import', target: 'shelf' } : t.kind === 'atlas' ? { atlas: t.id, atlasPicked: true } : { scene: t.id })
    else if (key === 'new') { if (t.kind === 'atlas') openNewBlank({ atlas: t.id }); else { const s = view().scenes.find((x) => x._id === t.id); openNewBlank({ atlas: (s && atlasOfScene(view(), s)) ?? map.atlasId, parent: t.id }) } }
    else if (key === 'save') openSaveToShelf(picks, nameOf(t), t.kind === 'atlas' ? nameOf(t) : undefined)
    else if (key === 'delete' && t.kind === 'folder') await moves.removeMiddle(t.id)
    else if (key === 'delete') { if (t.kind === 'atlas') await moves.removeAtlas(t.id); else openDelete(lib ? 'shelf-map' : 'campaign-map', t.id, nameOf(t)) }
    else if (key === 'move' || key === 'split') { if (t.kind === 'level') openLevelOp(key, t.scene, t.id) }
    else if (key.startsWith('merge:')) { if (t.kind === 'level') openMergeVersion(t.scene, t.id, key.slice(6)) }
    else if (key === 'm:to') await (t.kind === 'folder' ? moves.moveFolderTo(t.id) : moves.moveTo(t.id))
    else if (key === 'm:at') await moves.placeAt(t)
    else if (key === 'm:merge') openLevelOp('merge', t.id)
    else if (key.startsWith('m:')) await moves.step(t, key.slice(2) as Step)
  }
  return { menuOf, run: (key: string, t: MapTarget): void => { run(key, t).catch((e: unknown) => moves.fail('没能完成', e)) } }
}
