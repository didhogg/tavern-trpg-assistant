<script setup lang="ts">
// [关联 → 相关地点]（骨架 §7.3.3-A，驾驶员 12-14，Kanka Connections + 参考图同构）：一行一个目标，来源合并去重写在后面
//   （手动关联 / 所属区域 / 笔记提及 / 被提及 / 被关联 / 父图入口）。[×] 只拿掉手动关联，笔记正文里的 @引用不动；
//   [定位] 本图居中选中、别的图先切过去；目标删了灰显「（已删除）」，手动的留 [×] 清理。规则在 core/map/relations.ts。
import { computed } from 'vue'
import { useMapStore } from '../../../stores/map'
import { REL_SOURCE_LABEL, holderKey, type Holder } from '../../../core/map/relations'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import { pickPlace } from '../notes/actions'

const props = defineProps<{ holder: Holder }>()
const map = useMapStore()
const rows = computed(() => map.relatedOf(props.holder).map((r) => ({ ...r, info: map.placeInfo(r.key), from: r.sources.map((x) => REL_SOURCE_LABEL[x]).join(' · ') })))
async function add(): Promise<void> {
  const key = await pickPlace(rows.value.filter((r) => r.manual).map((r) => r.key), holderKey(props.holder))
  if (key) try { await map.addRelated(props.holder, key) } catch (e) { reportError(e, '相关地点没加上') }
}
async function remove(key: string): Promise<void> { try { await map.removeRelated(props.holder, key) } catch (e) { reportError(e, '没拿掉') } }
function locate(key: string): void {
  try {
    if (key.startsWith('scene:')) { map.open(key.slice(6)); return }
    map.goToFeature(key)
    const p = map.featurePoint(key)
    if (p) map.focusOn(p)
  } catch (e) { reportError(e, '定位没成功') }
}
</script>

<template>
  <section class="map-rel__pane" data-testid="rel-places">
    <div class="map-rel__head"><span>手动关联的，加上自动找到的</span><button v-if="!map.readOnly" class="trpg-icon-btn" type="button" aria-label="加相关地点" data-testid="rel-places-add" @click="add"><Icon name="plus" :size="15" /></button></div>
    <ul v-if="rows.length" class="map-rel__list">
      <li v-for="r in rows" :key="r.key" class="map-rel__row" :data-gone="!r.info || undefined" :data-key="r.key" data-testid="rel-place-row">
        <Icon :name="r.info?.isMap ? 'map-trifold' : 'map-pin'" :size="14" />
        <span class="map-rel__main">
          <span class="map-rel__name">{{ r.info ? r.info.name : '（已删除）' }}<small v-if="r.info?.sceneName && r.info.scene !== map.current?._id"> · {{ r.info.sceneName }}</small></span>
          <small class="map-rel__src" data-testid="rel-place-src">{{ r.from }}</small>
        </span>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="!r.info" data-testid="rel-place-go" @click="locate(r.key)">定位</button>
        <button v-if="r.manual && !map.readOnly" class="trpg-icon-btn" type="button" aria-label="拿掉手动关联" data-testid="rel-place-x" @click="remove(r.key)"><Icon name="x" :size="14" /></button>
      </li>
    </ul>
    <small v-else class="map-rel__empty">还没有相关地点</small>
  </section>
</template>
