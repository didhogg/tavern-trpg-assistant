<script setup lang="ts">
// 1A 左栏：极简平铺地图清单（设计 Q1 方案 A）。顶部只有 [地图●] 与 [＋]；按地图集名作静默小标题，平铺列出每张图，单击切图。
// 1B 原位升级为 D05 的 4 层归一化树；这里不做折叠、搜图、拖放、[⋯] 菜单。
import { computed } from 'vue'
import { scenesIn } from '../../core/map/atlas'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import { openNewBlank } from './open-new-blank'
import { NO_MAPS, READ_ONLY_TIP } from './texts'

const emit = defineEmits<{ picked: [] }>()
const map = useMapStore()
const groups = computed(() => {
  const out = map.atlasList.map((a) => ({ id: a._id, name: a.name, scenes: scenesIn(map.mapView, a._id) })).filter((g) => g.scenes.length)
  const loose = map.loose
  if (loose.length) out.push({ id: '__loose__', name: '未归类', scenes: loose })
  return out
})
/** 行尾状态标签：只有「空白」「仅数据」两种需要标，有底图是常态不标。 */
function tagOf(id: string): { text: string; tip: string } | null {
  const st = map.rowFacts(id)?.state
  return st === 'blank' ? { text: '空白', tip: '空白图：还没有底图或数据' } : st === 'data' ? { text: '仅数据', tip: '只有数据，没有底图图片' } : null
}
function pick(id: string): void { map.open(id); emit('picked') }
</script>

<template>
  <div class="mn-left" data-testid="map-left">
    <div class="mn-left__tabs">
      <span class="mn-left__tab" aria-current="true">地图</span>
      <button class="mn-iconbtn" type="button" aria-label="添加地图" :title="map.readOnly ? READ_ONLY_TIP : '添加地图'" :disabled="map.readOnly" data-testid="map-left-new" @click="openNewBlank({ atlas: map.atlasId })"><Icon name="plus" :size="16" /></button>
    </div>
    <div class="mn-left__scroll">
      <p v-if="!groups.length" class="mn-left__none" data-testid="map-left-none">{{ NO_MAPS }}</p>
      <section v-for="g in groups" :key="g.id" class="mn-left__group">
        <h3 class="mn-left__head">{{ g.name }}</h3>
        <ul>
          <li v-for="s in g.scenes" :key="s._id">
            <button class="mn-left__row" type="button" :aria-current="map.current?._id === s._id ? 'true' : undefined" :title="s.name" :data-testid="`map-row-${s._id}`" @click="pick(s._id)">
              <Icon name="map-trifold" :size="16" /><span class="mn-left__name">{{ s.name }}</span><em v-if="tagOf(s._id)" class="mn-left__tag" :title="tagOf(s._id)!.tip" data-testid="map-tag-state">{{ tagOf(s._id)!.text }}</em>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
