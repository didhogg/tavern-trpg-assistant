<script setup lang="ts">
// 墙门工作台（P8-6B §3.2）：模式、预设 / 门窗种类 / 选中墙的改法、撤销重做。
import { computed } from 'vue'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import { useMapStore } from '../../stores/map'
import { useMapMovementStore } from '../../stores/map-movement'
import { OPENINGS, WALL_PRESETS } from '../../core/map/wall-edits'
import { asSeen, wallProps } from '../../core/map/wall-props'
import { useWallTool, WALL_MODES } from './wall-tool'

const map = useMapStore(), movement = useMapMovementStore(), tool = useWallTool()
const picked = computed(() => {
  const raw = tool.selected ? movement.walls().find((w) => w._id === tool.selected) : null
  return raw ? wallProps(asSeen(raw, map.local?.sight === 'limited')) : null
})
const BLOCKS = [['move', '挡移动'], ['sight', '挡视线'], ['light', '挡光'], ['sound', '挡声音']] as const
const width = (d: number): void => { tool.cells = Math.min(6, Math.max(0.5, tool.cells + d)) }
const undo = (): void => { tool.finish(); void map.undoDraw() }
const redo = (): void => { tool.finish(); void map.redoDraw() }
</script>

<template>
  <div class="mn-bench__row">
    <b>模式</b>
    <span class="mn-seg" role="group" aria-label="模式"><button v-for="m in WALL_MODES" :key="m.id" class="mn-seg__b" :class="{ 'is-on': tool.mode === m.id }" type="button" :aria-pressed="tool.mode === m.id" :data-testid="`map-wall-mode-${m.id}`" @click="tool.setMode(m.id)">{{ m.label }}</button></span>
    <button class="mn-iconbtn" type="button" title="撤销 (Ctrl+Z)" aria-label="撤销" :disabled="!map.drawHistory.past.length" data-testid="map-wall-undo" @click="undo"><Icon name="arrow-counter-clockwise" :size="14" /></button>
    <button class="mn-iconbtn" type="button" title="重做 (Ctrl+Shift+Z)" aria-label="重做" :disabled="!map.drawHistory.future.length" data-testid="map-wall-redo" @click="redo"><Icon name="arrow-clockwise" :size="14" /></button>
  </div>
  <div v-if="tool.mode === 'line' || tool.mode === 'free'" class="mn-bench__row">
    <b>种类</b>
    <span class="mn-seg mn-seg--wrap" role="group" aria-label="墙的种类"><button v-for="p in WALL_PRESETS" :key="p.id" class="mn-seg__b" :class="{ 'is-on': tool.preset === p.id }" type="button" :aria-pressed="tool.preset === p.id" :data-testid="`map-wall-preset-${p.id}`" @click="tool.preset = p.id">{{ p.label }}</button></span>
  </div>
  <div v-if="tool.mode === 'line'" class="mn-bench__row">
    <label class="mn-gf"><span>吸附端点</span><Switch v-model="tool.snapEnds" label="吸附端点" data-testid="map-wall-snap" /></label>
    <label class="mn-gf"><span>连续绘制</span><Switch v-model="tool.continuous" label="连续绘制" data-testid="map-wall-continuous" /></label>
    <template v-if="tool.chain.length">
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-wall-back" @click="tool.back()">退一点</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-testid="map-wall-done" @click="tool.finish()">完成</button>
    </template>
  </div>
  <div v-if="tool.mode === 'cut'" class="mn-bench__row">
    <b>开什么</b>
    <span class="mn-seg" role="group" aria-label="开什么"><button v-for="o in OPENINGS" :key="o.id" class="mn-seg__b" :class="{ 'is-on': tool.opening === o.id }" type="button" :aria-pressed="tool.opening === o.id" :data-testid="`map-wall-cut-${o.id}`" @click="tool.opening = o.id">{{ o.label }}</button></span>
    <span class="mn-gf"><span>宽</span><button class="mn-iconbtn" type="button" aria-label="窄一点" @click="width(-0.5)"><Icon name="minus" :size="12" /></button><b data-testid="map-wall-width">{{ tool.cells }}</b><button class="mn-iconbtn" type="button" aria-label="宽一点" @click="width(0.5)"><Icon name="plus" :size="12" /></button><span>格</span></span>
  </div>
  <template v-if="tool.mode === 'edit'">
    <p v-if="!picked" class="mn-bench__hint">点一面墙或一扇门来改；拖圆点挪拐点，接着的墙一起动。</p>
    <template v-else>
      <div class="mn-bench__row">
        <b>改成</b>
        <span class="mn-seg mn-seg--wrap" role="group" aria-label="改成"><button v-for="p in WALL_PRESETS" :key="p.id" class="mn-seg__b" type="button" :data-testid="`map-wall-kind-${p.id}`" @click="movement.setKind(tool.selected!, p.id)">{{ p.label }}</button></span>
      </div>
      <div class="mn-bench__row">
        <label v-for="[key, label] in BLOCKS" :key="key" class="mn-gf"><span>{{ label }}</span><Switch :model-value="picked[key] !== 0" :label="label" :data-testid="`map-wall-block-${key}`" @update:model-value="movement.setBlock(tool.selected!, key, $event)" /></label>
      </div>
      <div class="mn-bench__row">
        <button v-if="picked.dir" class="trpg-btn trpg-btn--small" type="button" data-testid="map-wall-flip" @click="movement.flip(tool.selected!)">换一边挡</button>
        <button v-if="picked.door" class="trpg-btn trpg-btn--small" type="button" data-testid="map-wall-lock" @click="movement.setDoor(tool.selected!, picked.ds === 2 ? 0 : 2)">{{ picked.ds === 2 ? '解锁' : '上锁' }}</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" data-testid="map-wall-delete" @click="tool.removeSelected()">{{ picked.door ? '删门' : '删墙' }}</button>
      </div>
    </template>
  </template>
</template>
