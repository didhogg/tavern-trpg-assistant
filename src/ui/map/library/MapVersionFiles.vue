<script setup lang="ts">
// 书架某一版的「数据」页签（P8-F3 前端③，设计 P09-B）：只读，和地图设置「文件与数据」同一棵树（整张图共用只列一次，每层列挂在这层的）。
//   内容全取自这一版自己存的文档（lib.lookup：场景 + 来源记录），不切换当前战役、不读别的版本。原件在书架里，下载走导出。
import { computed, ref, watch } from 'vue'
import { useMapLibraryStore } from '../../../stores/map-library'
import { levelsOf, type SceneData } from '../../../core/map/data'
import TreeView from '../tree/TreeView.vue'
import type { TreeNode } from '../tree/types'
import { formatOf } from '../import/import-tree'
import { reportError } from '../actions'

const props = defineProps<{ version: string }>()
const lib = useMapLibraryStore()
const loading = ref(true)
watch(() => props.version, async (v) => { loading.value = true; try { await lib.ensure([v]) } catch (e) { reportError(e, '读这一版没成功') } finally { loading.value = false } }, { immediate: true })
const docs = computed(() => lib.lookup(props.version))
type Use = { as?: string; scene?: string; level?: string }
type Src = { id: string; name: string; reader: string; uses: Use[]; deps?: string[]; parent?: string }
const nodes = computed<TreeNode[]>(() => {
  const d = docs.value
  if (!d) return []
  const scene = d.scene as unknown as SceneData
  const sources = (d.sources as unknown as Src[]).filter((s) => !s.parent)
  const file = (s: Src, u: Use): TreeNode => ({ id: `F|${s.id}|${u.level ?? ''}|${u.as}`, kind: 'file', name: s.name, meta: `${u.as === 'base' ? '底图' : u.as === 'notes' ? '笔记' : '数据'} · ${formatOf(s.reader, s.name)}${s.deps?.length ? ` · 跟着 ${s.deps.length} 个关联文件` : ''}`, children: [] })
  const on = (level: string | null) => sources.flatMap((s) => s.uses.filter((u) => u.scene === scene._id && (u.level ?? null) === level && u.as !== 'notes').map((u) => file(s, u)))
  const whole = on(null)
  const out: TreeNode[] = whole.length ? [{ id: 'W', kind: 'group', name: '整张图共用', meta: `${whole.length} 份`, children: whole }] : []
  for (const l of [...levelsOf(scene)].reverse()) { const kids = on(l._id); out.push({ id: `L|${l._id}`, kind: 'level', name: l.name || '（没起名的层）', meta: kids.length ? `${kids.length} 份` : '这一层没有挂文件', children: kids }) }
  return out
})
const expanded = ref(new Set<string>())
watch(nodes, (l) => { expanded.value = new Set(l.map((n) => n.id)) }, { immediate: true })
const legacy = computed(() => docs.value?.layers.length ?? 0)
</script>

<template>
  <div class="map-form" data-testid="map-version-files">
    <div v-if="loading" class="map-pos__hint">正在读这一版…</div>
    <div v-else-if="!docs" class="map-empty-note">这一版在本机读不到（缺底本）。</div>
    <template v-else>
      <TreeView v-model:expanded="expanded" :nodes="nodes" label="这一版的文件与数据" toolbar testid="map-version-tree">
        <template #empty><div v-if="!nodes.some((n) => n.children.length)" class="map-empty-note">这一版没有导入的文件。</div></template>
      </TreeView>
      <p v-if="legacy" class="map-pos__hint">另有 {{ legacy }} 个手画 / 早期的图层。</p>
    </template>
  </div>
</template>
