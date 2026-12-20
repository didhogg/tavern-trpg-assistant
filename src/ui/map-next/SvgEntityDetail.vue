<script setup lang="ts">
// 右栏「SVG 实体」详情（P8-5B2，设计 §5.1 / §9.6）：只读。点中 SVG 底图里有 id 的图形或文字，右栏出它的类型、名称 / 文字、id、所在分组、外框和 class / data-* 属性。
//   SVG 底图原文件一个字不改；这里不出 [编辑]、不放假按钮；[居中] 是现在真能做的。
import { computed } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ entityId: string }>()
const map = useMapStore()
const e = computed(() => map.svgIndex?.entities.find((x) => x.id === props.entityId) ?? null)
const attrs = computed(() => Object.entries(e.value?.attrs ?? {}))
const TAG: Record<string, string> = { path: '路径', use: '符号引用', circle: '圆', rect: '矩形', polygon: '多边形', polyline: '折线', line: '直线', ellipse: '椭圆', image: '内嵌图片', text: '文字', g: '分组' }
function center(): void { const x = e.value; if (x) map.focusOn({ x: x.box.x + x.box.w / 2, y: x.box.y + x.box.h / 2 }) }
</script>

<template>
  <section v-if="e" class="mn-detail" data-testid="map-svg-detail">
    <div class="mn-detail__bar">
      <span class="mn-detail__gap" />
      <button class="mn-iconbtn" type="button" aria-label="关闭详情" data-testid="map-detail-close" @click="map.clearSelection()"><Icon name="x" :size="16" /></button>
    </div>
    <div class="mn-detail__head">
      <Icon :name="e.tag === 'text' ? 'text-aa' : 'polygon'" :size="16" class="mn-detail__icon" />
      <strong class="mn-detail__name" :title="e.label" data-testid="map-svg-name">{{ e.label }}</strong>
    </div>
    <dl class="mn-detail__rows">
      <div class="mn-detail__row"><dt>类型</dt><dd>SVG 实体 · {{ TAG[e.tag] ?? e.tag }}</dd></div>
      <div v-if="e.text" class="mn-detail__row"><dt>文字</dt><dd data-testid="map-svg-text">{{ e.text }}</dd></div>
      <div class="mn-detail__row"><dt>编号</dt><dd data-testid="map-svg-id">{{ e.id }}</dd></div>
      <div v-if="e.group.length" class="mn-detail__row"><dt>分组</dt><dd data-testid="map-svg-group">{{ e.group.join(' › ') }}</dd></div>
      <div class="mn-detail__row"><dt>外框</dt><dd data-testid="map-svg-box">{{ Math.round(e.box.w) }} × {{ Math.round(e.box.h) }} 像素，左上角 ({{ Math.round(e.box.x) }}, {{ Math.round(e.box.y) }})</dd></div>
      <div v-for="[k, v] in attrs" :key="k" class="mn-detail__row"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
      <div class="mn-detail__row"><dt>来源</dt><dd>{{ map.current?.name }} · SVG 底图</dd></div>
    </dl>
    <div class="mn-detail__acts"><button class="trpg-btn mn-small" type="button" data-testid="map-svg-center" @click="center">居中</button></div>
  </section>
</template>
