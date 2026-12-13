<script setup lang="ts">
// [关联 → 参考图]（驾驶员 12-13，从 7b 提前；骨架 §0.6）：这个实体的场景氛围图等，以后「关联酒馆背景图」直接用。
//   缩略图点了看大图，[×] 拿掉（只拿掉参考图，笔记正文里引用的图照样在）；[＋] 上传本机图片（存档图片库）或贴网址。
//   笔记插图勾了「收进参考图」、没挂接的笔记挂上来时，图会自动进到这里（stores/map-notes.ts）。
import { computed, ref } from 'vue'
import type { Holder } from '../../../core/map/relations'
import { useMapStore } from '../../../stores/map'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import { openImage } from './actions'
import ImageThumb from './ImageThumb.vue'

// 7b：要素和整张地图共用（holder；旧写法 featureKey 照旧认）
const props = defineProps<{ featureKey?: string; holder?: Holder }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const h = computed<Holder>(() => props.holder ?? { kind: 'feature', key: props.featureKey ?? '' })
const images = computed(() => (h.value.kind === 'scene' ? map.sceneImages(h.value.id) : map.featureImages(h.value.key)))
async function setAll(list: { src: string; title?: string }[]): Promise<void> {
  const x = h.value
  if (x.kind === 'scene') await map.setSceneImages(x.id, list)
  else map.setFeatureImages(x.key, list)
}
const adding = ref(false)
const url = ref('')
const busy = ref(false)
async function add(src: string): Promise<void> { try { await setAll([...images.value.filter((x) => x.src !== src), { src }]); url.value = ''; adding.value = false } catch (e) { reportError(e, '参考图没加上') } }
async function upload(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  busy.value = true
  try { await add(await map.storeImage(f)) } catch (err) { reportError(err, '图片没存上') } finally { busy.value = false }
}
async function remove(src: string): Promise<void> { try { await setAll(images.value.filter((x) => x.src !== src)) } catch (e) { reportError(e, '参考图没拿掉') } }
</script>

<template>
  <section class="map-refimgs" data-testid="ref-images">
    <div class="map-refimgs__head"><strong>参考图</strong><button v-if="!ro" class="trpg-icon-btn" type="button" aria-label="加参考图" data-testid="ref-images-add" @click="adding = !adding"><Icon name="plus" :size="15" /></button></div>
    <div v-if="adding" class="map-refimgs__add">
      <label class="trpg-btn trpg-btn--small map-image-pick__file"><Icon name="upload-simple" :size="14" />{{ busy ? '存图中…' : '上传图片' }}<input type="file" accept="image/*" :disabled="busy" data-testid="ref-images-file" @change="upload"></label>
      <input v-model="url" class="map-input" type="url" placeholder="或粘贴图片网址" aria-label="图片网址" data-testid="ref-images-url" @keydown.enter.prevent="/^https?:\/\//i.test(url.trim()) && add(url.trim())">
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="!/^https?:\/\//i.test(url.trim())" @click="add(url.trim())">加</button>
    </div>
    <div v-if="images.length" class="map-thumbs">
      <span v-for="im in images" :key="im.src" class="map-thumbs__item" data-testid="ref-image">
        <button class="map-thumbs__btn" type="button" :aria-label="`看大图 ${im.title ?? ''}`" @click="openImage(im.src, im.title)"><ImageThumb :src="im.src" :title="im.title" /></button>
        <button v-if="!ro" class="trpg-icon-btn map-thumbs__x" type="button" :aria-label="`拿掉参考图 ${im.title ?? ''}`" data-testid="ref-image-x" @click="remove(im.src)"><Icon name="x" :size="12" /></button>
      </span>
    </div>
    <small v-else-if="!adding" class="map-refimgs__empty">还没有参考图</small>
  </section>
</template>
