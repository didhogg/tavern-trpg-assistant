<script setup lang="ts">
// 书架某一版的「数据」页签（P8-F3 前端③，设计 P09-B）：只读，和地图设置「文件与数据」同一棵树（整张图共用只列一次，每层列挂在这层的）。
//   内容全取自这一版自己存的文档，经整张图内容目录（versionContent）排出，不切换当前战役、不读别的版本。原件在书架里，下载走导出。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import TreeView from '../tree/TreeView.vue'
import type { TreeNode } from '../tree/types'
import { catalogNodes } from '../settings/catalog-tree'
import { reportError } from '../actions'

const props = defineProps<{ version: string }>()
const map = useMapStore()
const loading = ref(true)
// 这一版自己的文档 → 同一个整张图内容目录（读取目录按「版本|来源」分开记，不切换当前战役、不读别的版本）
watch(() => props.version, async (v) => { loading.value = true; try { await map.openVersionContent(v) } catch (e) { reportError(e, '读这一版没成功') } finally { loading.value = false } }, { immediate: true })
const catalog = computed(() => map.versionContent(props.version))
const nodes = computed<TreeNode[]>(() => (catalog.value ? catalogNodes(catalog.value, 'level', { readOnly: true }) : []))
const expanded = ref(new Set<string>())
watch(nodes, (l) => { expanded.value = new Set(l.map((n) => n.id)) }, { immediate: true })
</script>

<template>
  <div class="map-form" data-testid="map-version-files">
    <div v-if="loading" class="map-pos__hint">正在读这一版…</div>
    <div v-else-if="!catalog" class="map-empty-note">这一版在本机读不到（缺底本）。</div>
    <template v-else>
      <TreeView v-model:expanded="expanded" :nodes="nodes" label="这一版的文件与数据" toolbar testid="map-version-tree">
        <template #empty><div v-if="!nodes.some((n) => n.children.length)" class="map-empty-note">这一版没有导入的文件。</div></template>
      </TreeView>
    </template>
  </div>
</template>
