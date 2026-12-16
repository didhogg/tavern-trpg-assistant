<script setup lang="ts">
// 面包屑下拉的内容（设计 C3 / a5fe6510 M2-8）：只列直属一层；> 8 项自动带筛选框；多层图在名字旁附「N层」小徽标（点开迷你层列表直选层）；
// 行尾固定槽放「(N) ›」二级钻取；无子图但有 ≥2 层时直接列楼层。mode：children = 直属子图；path = 上级路径（[⋯▾] 用）；atlas = 地图集顶层图 + 「切换其他地图集 ▸」。
import { computed, ref } from 'vue'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { levelsOf } from '../../core/map/data'
import { buildTree, type MapTreeNode } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { useMapNav } from './nav'

const props = defineProps<{ node: { kind: 'atlas'; id: string | null } | { kind: 'scene'; id: string } | { kind: 'path'; ids: Array<{ atlas?: string | null; scene?: string; name: string }> }; withPath?: Array<{ atlas?: string | null; scene?: string; name: string }> }>()
const emit = defineEmits<{ done: [] }>()
const map = useMapStore()
const nav = useMapNav()
const filter = ref('')
/** 钻取栈：点 › 才下钻一层（栈里存场景编号）。 */
const drill = ref<string[]>([])
const switching = ref(false)

const scope = computed<string | null>(() => {
  const n = props.node
  if (n.kind === 'atlas') return n.id
  if (n.kind === 'scene') { const sc = map.scenes.find((x) => x._id === n.id); return sc ? atlasOfScene(map.mapView, sc) : null }
  return null
})
const tree = computed(() => buildTree(scenesIn(map.mapView, scope.value)))
function findNode(nodes: readonly MapTreeNode[], id: string): MapTreeNode | null { for (const n of nodes) { if (n.scene._id === id) return n; const f = findNode(n.children, id); if (f) return f } return null }
const parentId = computed(() => drill.value[drill.value.length - 1] ?? (props.node.kind === 'scene' ? props.node.id : null))
const kids = computed<MapTreeNode[]>(() => (parentId.value ? findNode(tree.value, parentId.value)?.children ?? [] : tree.value))
const shown = computed(() => { const q = filter.value.trim().toLowerCase(); return q ? kids.value.filter((n) => n.scene.name.toLowerCase().includes(q)) : kids.value })
const title = computed(() => {
  const name = parentId.value ? map.scenes.find((s) => s._id === parentId.value)?.name ?? '' : map.atlasList.find((a) => a._id === scope.value)?.name ?? '未归类'
  return `${name}的直接子地图（共 ${kids.value.length} 张）`
})
const curLevels = computed(() => { const s = parentId.value ? map.scenes.find((x) => x._id === parentId.value) : null; return s ? levelsOf(s) : [] })
const open = ref<string | null>(null)

function goScene(id: string): void { if (nav.go({ scene: id }, 'crumb')) emit('done') }
function goLevel(scene: string, level: string): void { if (nav.go({ scene, level }, 'crumb')) emit('done') }
function goAtlas(id: string): void { if (nav.goAtlas(id)) emit('done') }
function goPath(p: { atlas?: string | null; scene?: string }): void { if (p.scene) goScene(p.scene); else if (p.atlas) goAtlas(p.atlas) }
</script>

<template>
  <div class="mn-cm" data-testid="map-crumb-menu">
    <!-- 上级路径（[⋯▾] / 极窄点图名） -->
    <ul v-if="node.kind === 'path' || withPath?.length" class="mn-cm__list" :class="{ 'mn-cm__path': node.kind !== 'path' }">
      <li v-for="(p, i) in (node.kind === 'path' ? node.ids : withPath!)" :key="i"><button type="button" class="mn-cm__row" :style="{ paddingLeft: `${8 + i * 10}px` }" :data-testid="`map-crumb-path-${i}`" @click="goPath(p)"><Icon :name="p.scene ? 'map-trifold' : 'folder-simple'" :size="14" /><span class="mn-cm__name">{{ p.name }}</span></button></li>
    </ul>
    <template v-if="node.kind !== 'path'">
      <!-- 切换其他地图集 -->
      <template v-if="node.kind === 'atlas' && !drill.length">
        <button v-if="!switching" type="button" class="mn-cm__switch" data-testid="map-crumb-switch" @click="switching = true">切换其他地图集<Icon name="caret-right" :size="12" /></button>
        <ul v-else class="mn-cm__list" data-testid="map-crumb-atlases"><li v-for="a in map.atlasList" :key="a._id"><button type="button" class="mn-cm__row" :aria-current="a._id === map.atlasId ? 'true' : undefined" :data-testid="`map-crumb-atlas-${a._id}`" @click="goAtlas(a._id)"><Icon name="folder-simple" :size="14" /><span class="mn-cm__name">{{ a.name }}</span></button></li></ul>
      </template>
      <template v-if="!switching">
        <div class="mn-cm__head">
          <button v-if="drill.length" type="button" class="mn-cm__back" aria-label="返回上一层" data-testid="map-crumb-back" @click="drill.pop(); filter = ''"><Icon name="caret-left" :size="12" /></button>
          <span class="mn-cm__title" data-testid="map-crumb-title">{{ title }}</span>
        </div>
        <input v-if="kids.length > 8" v-model="filter" class="trpg-input mn-cm__filter" type="text" placeholder="筛选本级子图…" aria-label="筛选本级子图" data-autofocus data-testid="map-crumb-filter" autocomplete="off" />
        <ul class="mn-cm__list">
          <li v-for="n in shown" :key="n.scene._id" class="mn-cm__item">
            <div class="mn-cm__line">
              <button type="button" class="mn-cm__row" :aria-current="map.current?._id === n.scene._id ? 'true' : undefined" :title="n.scene.name" :data-testid="`map-crumb-row-${n.scene._id}`" @click="goScene(n.scene._id)"><Icon name="map-trifold" :size="14" /><span class="mn-cm__name">{{ n.scene.name }}</span></button>
              <button v-if="levelsOf(n.scene).length >= 2" type="button" class="mn-cm__badge" :aria-expanded="open === n.scene._id" :data-testid="`map-crumb-levels-${n.scene._id}`" @click="open = open === n.scene._id ? null : n.scene._id">{{ levelsOf(n.scene).length }}层</button>
              <span class="mn-cm__slot"><button v-if="n.children.length" type="button" class="mn-cm__drill" :aria-label="`进入 ${n.scene.name} 的子地图`" :data-testid="`map-crumb-drill-${n.scene._id}`" @click="drill.push(n.scene._id); filter = ''">({{ n.children.length }})<Icon name="caret-right" :size="12" /></button></span>
            </div>
            <ul v-if="open === n.scene._id" class="mn-cm__levels"><li v-for="l in levelsOf(n.scene)" :key="l._id"><button type="button" class="mn-cm__row" :data-testid="`map-crumb-level-${l._id}`" @click="goLevel(n.scene._id, l._id)"><Icon name="stack" :size="12" /><span class="mn-cm__name">{{ l.name }}</span></button></li></ul>
          </li>
          <li v-if="kids.length && !shown.length" class="mn-cm__none" data-testid="map-crumb-nomatch">没有匹配的子地图</li>
          <!-- 没有子图但有 ≥2 层：直接列楼层供切层 -->
          <li v-for="l in (!kids.length && parentId ? (curLevels.length >= 2 ? curLevels : []) : [])" :key="l._id"><button type="button" class="mn-cm__row" :aria-current="map.level?._id === l._id && map.current?._id === parentId ? 'true' : undefined" :data-testid="`map-crumb-level-${l._id}`" @click="goLevel(parentId!, l._id)"><Icon name="stack" :size="14" /><span class="mn-cm__name">{{ l.name }}</span></button></li>
        </ul>
      </template>
    </template>
  </div>
</template>
