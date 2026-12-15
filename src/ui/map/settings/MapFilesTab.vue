<script setup lang="ts">
// 地图设置 ·「文件与数据」（P8-F3 前端①，设计 P05）：只看这一张图。按层级（整张图共用的只列一次，每层只列挂在这层的）或按格式类别浏览，
//   和导入工作台右栏同一棵树。子地图只给跳转，不把整棵树的数据混在一起。数据全来自 contentOf（来源记录 + 读出的子层），这里只排版和接动作：
//   查看表格（sourcePage）、读取数值（rasterWindow）、下载原始文件（exportOriginals，只含原文件、不含修改）、重新读取（rebuildSource，手动）。
import { computed, markRaw, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { levelsOf } from '../../../core/map/data'
import { effectiveParents } from '../../../core/map/tree'
import { sourceLayerId } from '../../../core/map/content/views'
import { useKeyOf } from '../../../core/map/sources/records'
import Segmented from '../../kit/Segmented.vue'
import Icon from '../../kit/Icon.vue'
import TreeView from '../tree/TreeView.vue'
import type { TreeNode } from '../tree/types'
import { downloadBytes } from '../../download'
import { openImport, openSettings, reportError } from '../actions'
import { formatOf } from '../import/import-tree'
import MapSourceTablePage from './MapSourceTablePage.vue'
import MapRasterValuePage from './MapRasterValuePage.vue'
import { chooseMoveLevel, splitOut } from '../tree/map-moves'

const props = defineProps<{ sceneId: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const scene = computed(() => map.scenes.find((s) => s._id === props.sceneId) ?? null)
const content = computed(() => map.contentOf(props.sceneId))
const legacy = computed(() => map.allLayers.filter((l) => l.scene === props.sceneId && !l.id.startsWith('src.')))
const view = ref<'level' | 'kind'>('level')
type Content = ReturnType<typeof map.contentOf>[number]

/** 一份来源在这张图上一处用途的行：格式 · 条数（未读 / 未知 / 真 0 分开写）。 */
function stateText(c: Content, base = false): { meta: string; warn: string | null } {
  if (c.state === 'error') return { meta: '打开失败', warn: `文件打开失败：${c.error ?? ''}（原始文件已保留，没改动地图）` }
  if (c.state === 'needs-build') return { meta: '要重新读取', warn: '本机的临时读取数据不在了，点 [⋯] → 重新读取' }
  if (c.state === 'closed') return { meta: '还没读取', warn: null }
  if (base) return { meta: '已读取', warn: c.items.flatMap((i) => i.problems)[0] ?? null }
  const counts = c.items.map((i) => i.count)
  const known = counts.filter((n): n is number => typeof n === 'number')
  const total = known.reduce((a, b) => a + b, 0)
  const n = c.items.length > 1 ? `${c.items.length} 层 · ` : ''
  return { meta: `${n}${known.length < counts.length ? (known.length ? `至少 ${total} 项` : '数量未知') : `${total} 项`}`, warn: c.items.flatMap((i) => i.problems)[0] ?? null }
}
function fileNode(c: Content, use: { as: string; level: string | null }): TreeNode {
  const st = stateText(c, use.as === 'base')
  const role = use.as === 'base' ? '底图' : '数据'
  const items: TreeNode[] = c.items.length > 1 ? c.items.map((it) => ({ id: `I|${c.id}|${use.level ?? ''}|${it.key}`, kind: 'file' as const, name: it.name, meta: `${it.count ?? '数量未知'}${it.count != null ? ' 项' : ''}`, warn: it.problems[0] ?? null, children: [], menu: itemMenu(c, it) })) : []
  return {
    id: `F|${c.id}|${use.as}|${use.level ?? ''}`, kind: 'file', name: c.name, meta: `${role} · ${formatOf(c.reader, c.name)} · ${st.meta}`, warn: st.warn,
    children: [...(c.deps.length ? [{ id: `D|${c.id}|${use.level ?? ''}`, kind: 'group' as const, name: `关联文件 ${c.deps.length} 个`, meta: c.deps.join('、'), muted: true, children: [] }] : []), ...items],
    menu: [...(c.items.length === 1 ? itemMenu(c, c.items[0]!) : []), { key: 'download', label: '下载原始文件（.zip）' }, ...(c.state === 'needs-build' || c.state === 'error' ? [{ key: 'rebuild', label: '重新读取' }] : [])],
    testid: 'map-files-row',
  }
}
const itemMenu = (c: Content, it: Content['items'][number]) => [
  { key: `table:${it.key}`, label: '查看表格…', disabled: c.state !== 'open', reason: c.state !== 'open' ? '还没读取' : undefined },
  ...(it.kind === 'raster' ? [{ key: `raster:${it.key}`, label: '读取高度 / 数值…' }] : []),
]
const nodes = computed<TreeNode[]>(() => {
  const s = scene.value
  if (!s) return []
  const list = content.value
  if (view.value === 'kind') {
    const by = new Map<string, TreeNode[]>()
    for (const c of list) for (const u of c.uses) { const k = u.as === 'base' ? '底图图片' : formatOf(c.reader, c.name); by.set(k, [...(by.get(k) ?? []), fileNode(c, u)]) }
    return [...by.entries()].map(([k, kids]) => ({ id: `K|${k}`, kind: 'group' as const, name: k, meta: `${kids.length} 份`, children: kids }))
  }
  const whole = list.flatMap((c) => c.uses.filter((u) => !u.level).map((u) => fileNode(c, u)))
  const out: TreeNode[] = whole.length ? [{ id: 'W', kind: 'group', name: '整张图共用', meta: `本图所有层级共用 · ${whole.length} 份`, children: whole }] : []
  for (const l of [...levelsOf(s)].reverse()) {
    const kids = list.flatMap((c) => c.uses.filter((u) => u.level === l._id).map((u) => fileNode(c, u)))
    out.push({ id: `L|${l._id}`, kind: 'level', name: l.name || '（没起名的层）', meta: kids.length ? `${kids.length} 份` : '这一层没有挂文件', current: map.level?._id === l._id && map.current?._id === s._id, children: kids, menu: [{ key: 'add', label: '往这一层导入…' }, { key: 'moveLevel', label: '搬到其他地图…', disabled: map.readOnly }, { key: 'split', label: '拆成独立地图…', disabled: map.readOnly || levelsOf(s).length <= 1 }] })
  }
  return out
})
const expanded = ref(new Set<string>(['W', ...levelsOf(scene.value ?? { levels: [] } as never).map((l) => `L|${l._id}`)]))
const kids = computed(() => { const s = scene.value; if (!s) return []; const ps = effectiveParents(map.scenes); return map.scenes.filter((x) => ps.get(x._id) === s._id) })

async function download(ids: string[], name: string): Promise<void> {
  try { downloadBytes(await map.exportOriginals(ids), `${name}-原始文件.zip`) } catch (e) { reportError(e, '下载原始文件没成功') }
}
function onMenu(n: TreeNode, key: string): void {
  const [k, id, , lv] = n.id.split('|')
  if (k === 'L' && key === 'add') { openImport({ into: props.sceneId, level: id, push: true, title: `往「${n.name}」导入` }); return }
  if (k === 'L' && key === 'moveLevel') { void chooseMoveLevel(props.sceneId, id!); return }
  if (k === 'L' && key === 'split') { void splitOut(props.sceneId, id!); return }
  const c = content.value.find((x) => x.id === id)
  if (!c) return
  const level = k === 'I' ? (n.id.split('|')[2] || null) : (lv || null)
  const as = k === 'I' ? (c.uses.find((u) => (u.level ?? null) === level)?.as ?? 'data') : (n.id.split('|')[2] as 'base' | 'data')
  if (key === 'download') void download([c.id], c.name)
  else if (key === 'rebuild') void map.rebuildSource(c.id).then(() => toast.push('success', `已重新读取「${c.name}」`), (e: unknown) => reportError(e, '重新读取没成功'))
  else if (key.startsWith('table:') || key.startsWith('raster:')) {
    const item = key.slice(key.indexOf(':') + 1)
    const it = c.items.find((x) => x.key === item)
    const layerId = sourceLayerId(c.id, useKeyOf({ as: as as 'data', scene: props.sceneId, ...(level ? { level } : {}) }), item)
    if (key.startsWith('table:')) modal.push({ key: `map-table:${layerId}`, title: `${it?.name ?? c.name} · 表格`, component: markRaw(MapSourceTablePage), props: { layerId, total: it?.count ?? null } })
    else modal.push({ key: `map-raster:${c.id}`, title: `${c.name} · 读取高度 / 数值`, component: markRaw(MapRasterValuePage), props: { sourceId: c.id } })
  }
}
</script>

<template>
  <div v-if="scene" class="map-form" data-testid="map-files">
    <TreeView v-model:expanded="expanded" :nodes="nodes" label="这张图的文件与数据" toolbar testid="map-files-tree" @menu="onMenu" @activate="(n) => { if (n.children.length) { const s = new Set(expanded); s.has(n.id) ? s.delete(n.id) : s.add(n.id); expanded = s } }">
      <template #bar>
        <Segmented v-model="view" :options="[{ value: 'level', label: '按地图层级' }, { value: 'kind', label: '按数据类别' }]" label="浏览方式" />
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-files-add" @click="openImport({ into: sceneId, push: true, title: `给「${scene.name}」导入` })"><Icon name="plus" :size="14" /> 添加数据…</button>
      </template>
      <template #empty><div v-if="!content.length" class="map-empty-note">这张图还没有导入的文件。</div></template>
    </TreeView>
    <p v-if="legacy.length" class="map-pos__hint" data-testid="map-files-legacy">这张图另有 {{ legacy.length }} 个手画 / 早期的图层，在左栏「要素」里管理。</p>
    <div v-if="kids.length" class="map-form__inline" data-testid="map-files-children">
      <span class="map-form__label">子地图（{{ kids.length }} 张，点开看它自己的文件）</span>
      <button v-for="c in kids" :key="c._id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="openSettings(c._id, true, 'files')">{{ c.name }} ›</button>
    </div>
    <p class="map-pos__hint">「下载原始文件」只含导入时的原文件，不含你的修改；要带修改，请从地图管理导出地图包。</p>
    <div class="map-actions">
      <button class="trpg-btn" type="button" :disabled="!content.length" data-testid="map-files-download-all" @click="download(content.map((c) => c.id), scene.name)"><Icon name="download-simple" :size="14" /> 下载本图全部原始文件（.zip）</button>
    </div>
  </div>
</template>
