<script setup lang="ts">
// 阅读器页头 [地图 N ▾]（设计 D16-D，2B-03）：本章含地图时在 [下一章] 右侧亮，点开贴靠的轻浮层列本章地图。
//   每张：[看原图与详情]（弹窗里前进到地图详情并自动取原图）、[导入到地图…]、▸ 编号区块（点编号 = 关浮层、正文平滑滚到小标题）。
//   目录在后台算（不取图）；计算期间和本章确无地图都不显示按钮；正文读出来但目录读取失败 = [地图 !]，点开给原因和重试。
//   未开战役 / 只读：导入灰禁并写原因（不隐藏）。数据整理在 library/map-view.ts。
import { computed, inject, onMounted, ref, shallowRef, watch } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import Icon from '../kit/Icon.vue'
import { rowsOfCorpus, stateText, type MapRow } from '../../library/map-view'
import { CODE_SETS, getSource } from '../../library/sources'
import { libraryHasMaps } from '../../rules/system-modules'
import { useMapStore } from '../../stores/map'
import { importBlocker } from './map-actions'
import { openMapImport } from './map-import-entry'
import { openMapDetail } from './open'

const props = defineProps<{ set: string; prop: string; id: string; name: string; chapter: number; narrow?: boolean }>()
const emit = defineEmits<{ area: [chapter: number, section: string | null] }>()
const map = useMapStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const on = computed(() => (props.prop === 'book' || props.prop === 'adventure') && libraryHasMaps(CODE_SETS[getSource(props.set).codeSet]?.format))
const rows = shallowRef<MapRow[]>([])
const failed = ref<string | null>(null)
const ready = ref(false)
const open = ref(false)
const expanded = ref<string | null>(null)
const areas = ref<Record<string, Record<string, { chapter: number; name: string | null }>>>({})
const blocker = computed(() => importBlocker())

async function load(): Promise<void> {
  if (!on.value) return
  ready.value = false
  failed.value = null
  try {
    const dir = await map.libraryCorpusMaps(props.set, props.prop as 'adventure' | 'book', props.id)
    if (dir.state === 'ok') rows.value = rowsOfCorpus(dir)
    else if (dir.state === 'failed') failed.value = dir.message
    else rows.value = []
  } catch (e) { failed.value = e instanceof Error ? e.message : String(e) } finally { ready.value = true }
}
onMounted(() => void load())
watch(() => props.id, () => void load())
const here = computed(() => rows.value.filter((r) => r.map.chapters.some((c) => c.ix === props.chapter)))
const shown = computed(() => ready.value && (failed.value !== null || here.value.length > 0))

async function showAreas(r: MapRow): Promise<void> {
  expanded.value = expanded.value === r.key ? null : r.key
  if (expanded.value && !areas.value[r.key] && r.map.regions.length) {
    const got = await map.libraryAreas(props.set, props.prop as 'adventure' | 'book', props.id, r.map.regions.map((x) => x.area))
    if (got.state === 'ok') areas.value = { ...areas.value, [r.key]: got.found }
  }
}
const regionLabel = (r: MapRow, area: string, i: number): string => `${i + 1}. ${areas.value[r.key]?.[area]?.name ?? r.map.regions[i]?.name ?? area}`
function toArea(r: MapRow, area: string): void { const a = areas.value[r.key]?.[area]; if (!a) return; open.value = false; emit('area', a.chapter, a.name) }
function detail(r: MapRow): void { open.value = false; openMapDetail({ ...r.map.ref, name: r.name, from: 'reader' }) }
function doImport(r: MapRow): void { open.value = false; void openMapImport({ ...r.map.ref, name: r.name }) }
</script>

<template>
  <PopoverRoot v-if="shown" v-model:open="open">
    <PopoverTrigger as-child>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="reader-maps" :aria-label="failed ? '地图（目录读取失败）' : `本章地图 ${here.length}`" :data-warn="failed ? 'true' : undefined">
        <Icon :name="failed ? 'warning' : 'map-trifold'" :size="14" />{{ narrow ? '' : '地图 ' }}{{ failed ? '!' : here.length }}<Icon name="caret-down" :size="12" />
      </button>
    </PopoverTrigger>
    <PopoverPortal :to="portalTarget">
      <PopoverContent class="trpg-popover lib-mapsmenu" :side-offset="6" align="end" :collision-padding="8" data-testid="reader-maps-menu">
        <template v-if="failed">
          <p class="lib-muted" style="margin: 0">{{ stateText('failed', failed).title }}：{{ failed }}</p>
          <button class="trpg-btn" type="button" data-testid="reader-maps-retry" @click="load">重试</button>
        </template>
        <template v-else>
          <b>本章地图（{{ here.length }}）</b>
          <div v-for="r in here" :key="r.key" class="lib-mapsmenu__row" data-testid="reader-map-row">
            <span class="lib-name">{{ r.name }}</span>
            <small class="lib-muted">{{ r.players.length ? '含玩家版 · ' : '' }}{{ r.regions ? `${r.regions} 个编号区块` : '无编号区块' }}</small>
            <span class="lib-mapsmenu__acts">
              <button class="trpg-btn trpg-btn--small" type="button" data-testid="reader-map-detail" @click="detail(r)">看原图与详情</button>
              <button class="trpg-btn trpg-btn--small" type="button" data-testid="reader-map-import" :disabled="!!blocker" :title="blocker ?? undefined" @click="doImport(r)">导入到地图…</button>
              <button v-if="r.regions" class="trpg-btn trpg-btn--small" type="button" data-testid="reader-map-areas" :aria-expanded="expanded === r.key" @click="showAreas(r)">▸ 编号区块（{{ r.regions }}）</button>
            </span>
            <span v-if="expanded === r.key" class="lib-mapsmenu__areas">
              <template v-for="(g, i) in r.map.regions" :key="g.area"><button class="lib-link" type="button" data-testid="reader-map-area" :disabled="!areas[r.key]?.[g.area]" @click="toArea(r, g.area)">{{ regionLabel(r, g.area, i) }}</button><span v-if="i < r.map.regions.length - 1"> · </span></template>
            </span>
          </div>
          <small v-if="blocker" class="lib-muted" data-testid="reader-maps-why">{{ blocker }}</small>
        </template>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
