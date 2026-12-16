// 集行的 [⋯]（P8-3 B1，设计 v6 D05「行尾 [⋯] 统一四段语法」）：左栏地图树和地图管理 · 本战役用同一份菜单，同名同序。
//   ① 属性：编辑名称与简介… ② 添加：导入到此集… / 新建空白地图… ③ 版本：将整集存入书架… ④ 导出地图集… ── ⑤ 从本战役移出地图集…（C3 改成「删除地图集…」）。
//   只读：除导出外都灰掉写原因；空集：存书架、导出灰掉写「集里还没有地图」。这里只接线，命令都是现有的。
import { useMapStore } from '../../../stores/map'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { openImport } from '../actions'
import { exportPage, openManage, pushPage } from './actions'
import { manageAtlasAct } from './manage-state'

export function atlasMenu(atlasId: string): MenuItem[] {
  const map = useMapStore()
  const off = map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}
  const empty = map.scenesOf(atlasId).length ? {} : { disabled: true, reason: '集里还没有地图' }
  return [
    { key: 'edit', label: '编辑名称与简介…', ...off },
    { key: 'import', label: '导入到此集…', ...off },
    { key: 'blank', label: '新建空白地图…', ...off },
    { key: 'push', label: '将整集存入书架…', ...off, ...empty },
    { key: 'export', label: '导出地图集…', ...empty },
    { key: 'delete', label: '从本战役移出地图集…', danger: true, sep: true, ...off },
  ]
}

/**
 * 执行集行菜单。inManage = 在地图管理里点的（编辑 / 移出由那一页自己就地展开表单；导入页在同一个弹窗里换页）；
 * 左栏点的 = 打开地图管理并定位到这个集，直接展开改名表单 / 移出确认区（不另做弹窗）。
 */
export function runAtlasMenu(atlasId: string, key: string, inManage = false): void {
  const map = useMapStore()
  const name = map.atlasList.find((a) => a._id === atlasId)?.name ?? '地图集'
  if (key === 'edit' || key === 'delete') { manageAtlasAct.value = { id: atlasId, act: key }; if (!inManage) openManage({ view: 'campaign' }) }
  else if (key === 'import') openImport({ atlas: atlasId, title: `导入到「${name}」`, push: inManage })
  else if (key === 'blank') openImport({ atlas: atlasId, blank: true, title: '新建空白地图', push: inManage })
  else if (key === 'push') pushPage({ atlas: atlasId })
  else if (key === 'export') exportPage({ side: 'campaign', atlas: atlasId }, !inManage)
}
