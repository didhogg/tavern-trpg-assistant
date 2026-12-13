<script setup lang="ts">
// 地图树的一行（递归）：点名字切图；[⋯] 地图设置与底图（楼层、换底图同一页） / 要素数据 / 新建子地图 / 删除（骨架 §7.3.1；星标 12-12 晚去掉）。
// UNIT 3（驾驶员 12-12）：这张图有数据和底图格式对不上 → 行尾感叹号（悬停看原因）；[⋯] 能随时换底图、导入 / 管理数据。
// P8-L1 L-A（设计稿 §8.1.3）：四态标记（原样不加 / ● 已改 / (新建) / [新版]）；[⋯] 按本战役、地图库两套列；后面单元的项标「待开放」。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import { isBlank, levelsOf } from '../../core/map/data'
import type { MapTreeNode } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import { confirmDelete, openImport, openSettings } from './actions'
import { openDataImport } from './features/actions'
import { askConfirm } from '../kit/confirm'
import { soon, soonItem } from './library/actions'

const props = defineProps<{ node: MapTreeNode; collapsed: Set<string> }>()
const emit = defineEmits<{ toggle: [id: string] }>()
const map = useMapStore()
const s = computed(() => props.node.scene)
const open = computed(() => !props.collapsed.has(s.value._id))
const meta = computed(() => {
  if (isBlank(s.value)) return '（空白）'
  const n = levelsOf(s.value).length
  return n > 1 ? `· ${n} 层` : ''
})
/** 数据和底图对不上的原因（没有 = null）。 */
const bad = computed(() => map.mismatchScenes.get(s.value._id) ?? null)
const off = computed(() => (map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : map.editorPending ? { disabled: true, reason: '准备编辑环境…' } : {}))
const lib = computed(() => map.space === 'library')
/** 这张图的状态（P8-L1）：原样 / 已改 / 本分支新建（地图库 = 还没发布），有没有新版。 */
const mark = computed(() => map.sceneMark(s.value._id))
const dotTip = computed(() => `基于底本 v${mark.value.seq ?? '?'} · ${lib.value ? '草稿' : '本分支'}改动 ${mark.value.changes} 项`)
const items = computed(() => {
  const m = mark.value
  const common = [
    { key: 'settings', label: '地图设置与底图…', ...off.value },
    { key: 'data', label: '要素数据（导入 / 管理）…', ...off.value },
    { key: 'child', label: '新建子地图…', ...off.value },
  ]
  if (lib.value) return [...common,
    { ...soonItem('merge', '导入战役数据合入底本…', 'L-C'), sep: true },
    soonItem('history', '版本历史与存档引用…', 'L-B'),
    soonItem('export-base', '导出底本包…', 'L-C'),
    m.kind === 'new' ? { key: 'delete', label: '删除地图…', danger: true, sep: true, ...off.value } : { ...soonItem('hide', '从地图库隐藏 / 删除…', 'L-B'), danger: true, sep: true },
  ]
  return [...common,
    { ...soonItem('push', '将数据存回全局地图内…', 'L-B'), sep: true },
    soonItem('export-data', '导出本图战役数据…', 'L-C'),
    ...(m.newer ? [soonItem('newer', `查看底本新版 (v${m.seq ?? '?'} → v${m.newer.seq})…`, 'L-B')] : []),
    ...(m.kind === 'changed' ? [{ key: 'restore', label: '还原为底本原样…', ...off.value }] : []),
    { key: 'delete', label: m.kind === 'new' ? '删除地图…' : '从本战役移出地图…', danger: true, sep: true, ...off.value },
  ]
})
const SOON_LABEL: Record<string, [string, 'L-B' | 'L-C']> = { merge: ['导入战役数据合入底本', 'L-C'], history: ['版本历史与存档引用', 'L-B'], 'export-base': ['导出底本包', 'L-C'], hide: ['从地图库隐藏 / 删除', 'L-B'], push: ['将数据存回全局地图内', 'L-B'], 'export-data': ['导出本图战役数据', 'L-C'], newer: ['底本新版对比与升级', 'L-B'] }
async function restore(): Promise<void> {
  const m = mark.value
  if (!m.map) return
  const ok = await askConfirm({ title: '还原为底本原样', message: `「${s.value.name}」在本分支的 ${m.changes} 项改动全部去掉，回到底本 v${m.seq ?? '?'} 的样子？地图库里的底本不受影响。`, confirmLabel: '还原', danger: true })
  if (ok) map.restoreBase(m.map)
}
function onMenu(key: string): void {
  const later = SOON_LABEL[key]
  if (later) { soon(later[0], later[1]); return }
  if (key === 'settings') openSettings(s.value._id)
  else if (key === 'data') openDataImport(s.value._id, { manage: true })
  else if (key === 'child') openImport({ parent: s.value._id, title: `新建「${s.value.name}」的子地图` })
  else if (key === 'restore') void restore()
  else if (key === 'delete') void confirmDelete(s.value._id)
}
</script>

<template>
  <div class="map-row" role="treeitem" :aria-expanded="node.children.length ? open : undefined" :data-current="map.current?._id === s._id" :data-scene="s._id" :style="{ paddingLeft: `${node.depth * 14}px` }">
    <button class="map-row__twist" type="button" :aria-hidden="!node.children.length" :aria-label="open ? '收起下级' : '展开下级'" :tabindex="node.children.length ? 0 : -1" @click="emit('toggle', s._id)">
      <Icon :name="open ? 'caret-down' : 'caret-right'" :size="14" />
    </button>
    <button class="map-row__name" type="button" :aria-current="map.current?._id === s._id ? 'page' : undefined" @click="map.open(s._id)">
      <span class="map-row__label">{{ s.name }}</span><span v-if="meta" class="map-row__meta">{{ meta }}</span>
      <span v-if="mark.kind === 'changed'" class="map-row__dot" role="img" :aria-label="dotTip" :title="dotTip" data-testid="map-row-changed" />
      <span v-else-if="mark.kind === 'new'" class="map-row__mark" data-testid="map-row-new">{{ lib ? '(未发布)' : '(新建)' }}</span>
      <span v-else-if="lib" class="map-row__mark" data-testid="map-row-version">(v{{ mark.seq ?? '?' }})</span>
    </button>
    <button v-if="!lib && mark.newer" class="map-row__newer" type="button" :title="`底本已有新版 v${mark.newer.seq}（对比升级将在 L-B 开放）`" data-testid="map-row-newer" @click="soon('底本新版对比与升级', 'L-B')">新版</button>
    <span v-if="bad" class="map-row__bad" role="img" :aria-label="`数据和底图对不上：${bad}`" :title="`数据和底图对不上：${bad}`" data-testid="map-row-bad"><Icon name="warning" :size="14" /></span>
    <MoreMenu :label="s.name" :items="items" testid="map-row-more" @select="onMenu" />
  </div>
  <template v-if="open">
    <MapTreeRow v-for="c in node.children" :key="c.scene._id" :node="c" :collapsed="collapsed" @toggle="emit('toggle', $event)" />
  </template>
</template>
