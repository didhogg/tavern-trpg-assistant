<script setup lang="ts">
// [先只读打开] 后画布上的只读态（设计稿 §8.4.3 B，补充第 9 条）：顶部常驻暖色条 + 无底图只读占位区，
//   列出本分支保留的位置、要素、笔记（能看、能选中复制，不能改）。打开时顶栏②工具条整条禁用（MapView 读 missingView）；
//   切到别的图就退出只读；找回原图或改用兼容图后自动打开那张图、套回全部保留的改动。
import { computed, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import Icon from '../../kit/Icon.vue'
import { missingPage } from './actions'
import { missingView, viewMissing } from './missing'

const map = useMapStore()
const lib = useMapLibraryStore()
const m = computed(() => map.missingBases.find((x) => x.ref.map === missingView.value) ?? null)
const seq = computed(() => (m.value ? lib.versionOf(m.value.ref.version)?.seq : undefined))
// 找回了：只读态结束，打开那张图
watch(m, (now, before) => { if (!now && before && missingView.value === before.ref.map) { viewMissing(null); if (map.scenes.some((s) => s._id === before.ref.map)) map.open(before.ref.map) } })
// 切到别的图：退出只读
watch(() => map.current?._id, () => { if (missingView.value) viewMissing(null) })
</script>

<template>
  <div v-if="m" class="map-missing-card" data-testid="map-missing-card">
    <div class="map-missing-bar" role="status">
      <Icon name="warning" :size="14" />
      <span><b>缺少地图原始版本{{ seq ? ` (v${seq})` : '' }} · 当前为只读查看</b> 本分支改动与笔记已原样保留，找回原图前不可修改这张图。</span>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-missing-card-import" @click="missingPage()">导入地图包…</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-missing-card-open" @click="missingPage()">处理缺少的地图…</button>
    </div>
    <div class="map-missing-card__body">
      <p class="map-center__title">「{{ m.ref.name || m.ref.map }}」（无底图 · 只读）</p>
      <p class="map-pos__hint" data-testid="map-missing-card-facts">已保留本分支 {{ m.read.features.length }} 项要素改动与 {{ m.read.notes.length }} 条笔记<template v-if="m.read.positions.length"> · {{ m.read.positions.length }} 个位置</template>，下面可以展开阅读和复制。</p>
      <details v-if="m.read.positions.length" open><summary>当前位置（只读）</summary><ul class="map-missing-card__list"><li v-for="(p, i) in m.read.positions" :key="i">{{ p }}</li></ul></details>
      <details v-if="m.read.features.length" open><summary>要素（{{ m.read.features.length }}）</summary><ul class="map-missing-card__list"><li v-for="(f, i) in m.read.features" :key="i">{{ f }}</li></ul></details>
      <details v-if="m.read.notes.length" open>
<summary>笔记（{{ m.read.notes.length }}）</summary>
        <div v-for="(n, i) in m.read.notes" :key="i" class="map-card-box" data-testid="map-missing-card-note"><b>{{ n.name }}</b><span class="map-missing-card__text">{{ n.text || '（没有正文）' }}</span></div>
      </details>
      <div class="map-actions"><button class="trpg-btn" type="button" data-testid="map-missing-card-close" @click="viewMissing(null)">关闭只读查看</button></div>
    </div>
  </div>
</template>
