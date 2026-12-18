<script setup lang="ts">
// 面包屑（设计 C3 / D06 / a5fe6510 M2-8）：地图集 › 父图 › 当前图。点任意一段（或段旁 ▾）列出它的直属一层；路径 ≥ 4 级折成 [⋯▾]；
// 中窄 = [⋯▾] › 当前图▾；极窄 = 只有 当前图▾（浮层里先列路径再列直属子图）。当前图没有子图且只有 1 层时不画 ▾。
import { computed, ref } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { inject } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import { levelsOf } from '../../core/map/data'
import { versionsOf } from '../../core/map/versions'
import { buildTree } from '../../core/map/tree'
import { scenesIn } from '../../core/map/atlas'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import CrumbMenu from './CrumbMenu.vue'
import VersionMenu from './VersionMenu.vue'
import type { Tier } from './layout'
import { NO_MAPS_CRUMB } from './texts'

defineProps<{ tier: Tier }>()
const map = useMapStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const openKey = ref<string | null>(null)
const atlasName = computed(() => map.atlas?.name ?? '未归类')
const chain = computed(() => map.breadcrumb)
const cur = computed(() => map.current)
const curKids = computed(() => { const s = cur.value; if (!s) return 0; const all = buildTree(scenesIn(map.mapView, atlasOfScene(map.mapView, s))); const f = (ns: typeof all): number => { for (const n of ns) { if (n.scene._id === s._id) return n.children.length; const r = f(n.children); if (r >= 0) return r } return -1 }; return Math.max(0, f(all)) })
/** 当前图有可点开的东西吗：有子图，或者没子图但 ≥2 层。 */
const curHasMenu = computed(() => curKids.value > 0 || (cur.value ? levelsOf(cur.value).length >= 2 : false))
const path = computed(() => [{ atlas: map.atlasId, name: atlasName.value }, ...chain.value.map((s) => ({ scene: s._id, name: s.name }))])
const folded = computed(() => path.value.length >= 4)
const mids = computed(() => path.value.slice(1, -1))
/** 当前层有 ≥2 个版本：当前图后面接「楼层 · 版本名▾」（楼层 ≥2 才写楼层；D06 / D08-V）。 */
const hasVersions = computed(() => !!map.level && versionsOf(map.level).length >= 2)
const floorName = computed(() => (cur.value && levelsOf(cur.value).length >= 2 ? map.level?.name ?? '' : ''))
const done = (): void => { openKey.value = null }
const ancestors = computed(() => chain.value.slice(0, -1))
</script>

<template>
  <nav class="mn-crumb" aria-label="当前位置" data-testid="map-crumb">
    <template v-if="cur">
      <!-- 宽窗：地图集 ▾ › [⋯▾] › 当前图▾ -->
      <template v-if="tier === 'wide'">
        <PopoverRoot :open="openKey === 'atlas'" @update:open="(v: boolean) => (openKey = v ? 'atlas' : null)">
          <PopoverTrigger as-child><button type="button" class="mn-crumb__seg mn-crumb__btn" :title="atlasName" data-testid="map-crumb-atlas"><span>{{ atlasName }}</span><Icon name="caret-down" :size="10" /></button></PopoverTrigger>
          <PopoverPortal :to="portalTarget" :disabled="!portalTarget"><PopoverContent class="trpg-popover mn-cm__pop" side="bottom" align="start" :side-offset="4" :collision-padding="8"><CrumbMenu :node="{ kind: 'atlas', id: map.atlasId }" @done="done" /></PopoverContent></PopoverPortal>
        </PopoverRoot>
        <template v-if="!folded">
          <template v-for="s in ancestors" :key="s._id">
            <span class="mn-crumb__sep">›</span>
            <PopoverRoot :open="openKey === s._id" @update:open="(v: boolean) => (openKey = v ? s._id : null)">
              <PopoverTrigger as-child><button type="button" class="mn-crumb__seg mn-crumb__btn" :title="s.name" :data-testid="`map-crumb-seg-${s._id}`"><span>{{ s.name }}</span><Icon name="caret-down" :size="10" /></button></PopoverTrigger>
              <PopoverPortal :to="portalTarget" :disabled="!portalTarget"><PopoverContent class="trpg-popover mn-cm__pop" side="bottom" align="start" :side-offset="4" :collision-padding="8"><CrumbMenu :node="{ kind: 'scene', id: s._id }" @done="done" /></PopoverContent></PopoverPortal>
            </PopoverRoot>
          </template>
        </template>
        <template v-else>
          <span class="mn-crumb__sep">›</span>
          <PopoverRoot :open="openKey === 'fold'" @update:open="(v: boolean) => (openKey = v ? 'fold' : null)">
            <PopoverTrigger as-child><button type="button" class="mn-crumb__seg mn-crumb__btn mn-crumb__more" aria-label="中间层级" data-testid="map-crumb-fold"><span>⋯</span><Icon name="caret-down" :size="10" /></button></PopoverTrigger>
            <PopoverPortal :to="portalTarget" :disabled="!portalTarget"><PopoverContent class="trpg-popover mn-cm__pop" side="bottom" align="start" :side-offset="4" :collision-padding="8"><CrumbMenu :node="{ kind: 'path', ids: mids }" @done="done" /></PopoverContent></PopoverPortal>
          </PopoverRoot>
        </template>
        <span class="mn-crumb__sep">›</span>
      </template>
      <!-- 中窄：[⋯▾] › -->
      <template v-else-if="tier === 'mid'">
        <PopoverRoot :open="openKey === 'path'" @update:open="(v: boolean) => (openKey = v ? 'path' : null)">
          <PopoverTrigger as-child><button type="button" class="mn-crumb__seg mn-crumb__btn mn-crumb__more" aria-label="上级路径" data-testid="map-crumb-fold"><span>⋯</span><Icon name="caret-down" :size="10" /></button></PopoverTrigger>
          <PopoverPortal :to="portalTarget" :disabled="!portalTarget"><PopoverContent class="trpg-popover mn-cm__pop" side="bottom" align="start" :side-offset="4" :collision-padding="8"><CrumbMenu :node="{ kind: 'path', ids: path.slice(0, -1) }" @done="done" /></PopoverContent></PopoverPortal>
        </PopoverRoot>
        <span class="mn-crumb__sep">›</span>
      </template>
      <!-- 当前图（所有档位）：有可点开的内容才画 ▾ -->
      <PopoverRoot v-if="curHasMenu || tier === 'narrow'" :open="openKey === 'cur'" @update:open="(v: boolean) => (openKey = v ? 'cur' : null)">
        <PopoverTrigger as-child><button type="button" class="mn-crumb__cur mn-crumb__btn" :class="{ 'is-ver': hasVersions }" :title="cur.name" data-testid="map-crumb-cur"><span>{{ cur.name }}</span><Icon name="caret-down" :size="10" /></button></PopoverTrigger>
        <PopoverPortal :to="portalTarget" :disabled="!portalTarget"><PopoverContent class="trpg-popover mn-cm__pop" side="bottom" align="start" :side-offset="4" :collision-padding="8"><CrumbMenu :node="{ kind: 'scene', id: cur._id }" :with-path="tier === 'narrow' ? path.slice(0, -1) : undefined" @done="done" /></PopoverContent></PopoverPortal>
      </PopoverRoot>
      <span v-else class="mn-crumb__cur" :class="{ 'is-ver': hasVersions }" :title="cur.name" data-testid="map-crumb-cur">{{ cur.name }}</span>
      <template v-if="hasVersions">
        <span v-if="floorName" class="mn-crumb__sep">·</span><span v-if="floorName" class="mn-crumb__floor" :title="floorName" data-testid="map-crumb-floor">{{ floorName }}</span>
        <span class="mn-crumb__sep">·</span><VersionMenu variant="crumb" />
      </template>
    </template>
    <span v-else class="mn-crumb__cur" data-testid="map-crumb-none">{{ NO_MAPS_CRUMB }}</span>
  </nav>
</template>
