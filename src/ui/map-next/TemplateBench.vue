<script setup lang="ts">
// 选中留在图上的范围模板时的轻量底栏（P8-6C 后）：没开工具时复用 TokenBench 同一个停靠位（宽屏停靠、窄屏悬浮）。
//   每个操作一次写入、一步撤销；图标一律 SVG，不用 Emoji。
import { computed } from 'vue'
import { readActionTemplateMeta } from '../../core/action-map/template-map'
import { isSquare } from '../../core/map/measure-template'
import { embeddedOf, templateName } from '../../core/map/objects'
import { findPersonToken } from '../../core/map/token-data'
import { useMapStore } from '../../stores/map'
import { useRosterStore } from '../../stores/roster'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { TEMPLATE_COLORS, useTemplateTool } from './template-tool'

defineProps<{ float?: boolean }>()
const map = useMapStore()
const roster = useRosterStore()
const toast = useToastStore()
const tpl = useTemplateTool()

const entry = computed(() => tpl.selectedEntry)
const item = computed(() => entry.value?.item ?? null)
const shape = computed(() => item.value?.shape ?? null)
const actionMeta = computed(() => {
  if (!item.value || !map.current) return null
  return readActionTemplateMeta(embeddedOf(map.current, 'regions', item.value.id))
})
const casterName = computed(() => (actionMeta.value ? roster.rows.find((r) => r.id === actionMeta.value!.casterId)?.name ?? actionMeta.value.casterId : ''))
function locateCaster(): void {
  const cid = actionMeta.value?.casterId
  if (!cid) return
  const spot = findPersonToken(map.wholeMap, cid)
  if (!spot || spot.folded) { toast.info('施法者当前不在地图上'); return }
  map.open(spot.scene)
  map.openThing(`tokens:${spot.token._id}`)
}
const ro = computed(() => map.readOnly)
const covered = computed(() => entry.value?.measured.covered.length ?? 0)
const label = computed(() => (shape.value ? templateName(shape.value.type).replace(/模板$/, '') : '范围'))
const color = computed(() => (item.value?.color || TEMPLATE_COLORS[0]).toLowerCase())
const square = computed(() => !!shape.value && isSquare(shape.value))

function val(field: 'radius' | 'length' | 'width' | 'height' | 'side' | 'angle'): string {
  return shape.value ? tpl.displayValue(field, shape.value) : ''
}
function setField(field: 'radius' | 'length' | 'width' | 'height' | 'side' | 'angle', e: Event): void {
  if (!item.value) return
  void tpl.setSavedField(item.value.id, field, (e.target as HTMLInputElement).value)
}
function setColor(c: string): void { if (item.value) void tpl.editSaved(item.value.id, { color: c }) }
function setClip(e: Event): void { if (item.value) void tpl.editSaved(item.value.id, { clipWalls: (e.target as HTMLInputElement).checked }) }
function toggleLock(): void { if (item.value) void tpl.editSaved(item.value.id, { locked: !item.value.locked }) }
function dup(): void { if (item.value) void tpl.duplicateSaved(item.value.id) }
function remove(): void { if (item.value) void tpl.removeSaved(item.value.id) }
</script>

<template>
  <section v-if="item && shape" class="mn-bench mn-tplbench" :class="{ 'mn-bench--float': float }" data-testid="template-bench">
    <header class="mn-bench__head">
      <Icon :name="shape.type === 'circle' ? 'circle' : shape.type === 'cone' ? 'triangle' : shape.type === 'line' ? 'minus' : 'square'" :size="14" />
      <b data-testid="template-bench-title">{{ label }}</b>
      <template v-if="shape.type === 'circle'">
        <label class="mn-gf"><span>半径</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('radius')" data-testid="template-bench-radius" @change="setField('radius', $event)"><span>{{ tpl.unitLabel }}</span></label>
      </template>
      <template v-else-if="shape.type === 'cone'">
        <label class="mn-gf"><span>长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('radius')" data-testid="template-bench-length" @change="setField('radius', $event)"><span>{{ tpl.unitLabel }}</span></label>
        <label class="mn-gf"><input class="trpg-input mn-gf__n" type="number" min="1" max="359" :disabled="ro" :value="val('angle')" data-testid="template-bench-angle" @change="setField('angle', $event)"><span>°</span></label>
      </template>
      <template v-else-if="shape.type === 'line'">
        <label class="mn-gf"><span>长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('length')" data-testid="template-bench-length" @change="setField('length', $event)"></label>
        <label class="mn-gf"><span>宽</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('width')" data-testid="template-bench-width" @change="setField('width', $event)"><span>{{ tpl.unitLabel }}</span></label>
      </template>
      <template v-else>
        <label v-if="square" class="mn-gf"><span>边长</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('side')" data-testid="template-bench-side" @change="setField('side', $event)"><span>{{ tpl.unitLabel }}</span></label>
        <template v-else>
          <label class="mn-gf"><span>宽</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('width')" data-testid="template-bench-width" @change="setField('width', $event)"></label>
          <label class="mn-gf"><span>高</span><input class="trpg-input mn-gf__n" type="number" min="0.1" step="any" :disabled="ro" :value="val('height')" data-testid="template-bench-height" @change="setField('height', $event)"><span>{{ tpl.unitLabel }}</span></label>
        </template>
      </template>
      <span class="mn-bench__sp" />
      <span class="mn-bench__sum" data-testid="template-bench-covered">盖住 {{ covered }} 枚</span>
      <button class="mn-iconbtn" type="button" aria-label="关闭" title="取消选中" data-testid="template-bench-close" @click="tpl.selectSaved(null)"><Icon name="x" :size="14" /></button>
    </header>
    <div class="mn-bench__body">
      <div v-if="actionMeta" class="mn-bench__row" data-testid="template-bench-action-meta">
        <b>来源</b>
        <span>{{ actionMeta.actionName }}</span>
        <small class="mn-muted">· 施法者：{{ casterName }}</small>
        <small v-if="actionMeta.durationLabel" class="mn-muted">· {{ actionMeta.durationLabel }}</small>
        <small v-if="actionMeta.concentrationEffectId" class="mn-muted">· 专注</small>
        <small v-if="actionMeta.isEmanation" class="mn-muted">· 灵气</small>
        <span class="mn-bench__sp" />
        <button class="mn-pod mn-pod--tool" type="button" data-testid="template-bench-locate-caster" @click="locateCaster">定位施法者</button>
      </div>
      <div class="mn-bench__row">
        <b>颜色</b>
        <span class="mn-dots" role="group" aria-label="颜色">
          <button v-for="c in TEMPLATE_COLORS" :key="c" class="mn-dotbtn" :class="{ 'is-on': color === c }" type="button" :disabled="ro" :style="{ '--dot': c }" :aria-label="`颜色 ${c}`" :aria-pressed="color === c" :data-testid="`template-bench-color-${c.slice(1)}`" @click="setColor(c)"><i /></button>
        </span>
        <label class="mn-bench__chk"><input type="checkbox" :disabled="ro" :checked="item.clipWalls" data-testid="template-bench-clipwalls" @change="setClip"> 受墙阻挡</label>
        <button class="mn-pod mn-pod--tool" :class="{ 'is-on': item.locked }" type="button" :disabled="ro" :aria-pressed="item.locked" data-testid="template-bench-lock" @click="toggleLock"><Icon :name="item.locked ? 'lock' : 'lock-open'" :size="13" /><span>{{ item.locked ? '解锁' : '锁定' }}</span></button>
        <button class="mn-pod mn-pod--tool" type="button" :disabled="ro" data-testid="template-bench-copy" @click="dup"><Icon name="copy" :size="13" /><span>复制</span></button>
        <span class="mn-bench__sp" />
        <button class="mn-bench__del" type="button" :disabled="ro" data-testid="template-bench-delete" @click="remove"><Icon name="trash" :size="13" /><span>删除</span></button>
      </div>
    </div>
  </section>
</template>
