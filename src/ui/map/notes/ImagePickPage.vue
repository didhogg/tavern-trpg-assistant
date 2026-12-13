<script setup lang="ts">
// [图片] 插入抽屉（骨架 §7.8.4-2）：两个页签。
//   ① 从参考图引用：这条笔记挂接处（本实体在前）/ 当前地图 / 笔记自己的参考图，点一张直接插入（不重复存）；
//   ② 上传 / 链接新图片：本机图片存进存档图片库，或贴网址；图注可选；勾「收进参考图」（默认勾）= 挂着就收进每个挂接处，没挂就收在笔记自己身上（驾驶员 12-13）。
//   正文里点图片块的 [×] 只删正文里的这张，参考图原件不动。
import { computed, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import type { RefImage } from '../../../core/map/ref-images'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'
import ImageThumb from './ImageThumb.vue'

const props = defineProps<{ noteId: string; holder: string | null; onAnswer: (v: { image: RefImage; collect: boolean } | null) => void }>()
const map = useMapStore()
const held = computed(() => map.holders.get(props.noteId) ?? [])
const groups = computed(() => {
  const out: { key: string; label: string; images: RefImage[] }[] = []
  const features = held.value.filter((h) => h.kind === 'feature').map((h) => (h as { key: string }).key).sort((a, b) => Number(b === props.holder) - Number(a === props.holder))
  for (const k of features) out.push({ key: k, label: k === props.holder ? '本实体参考图' : `${map.featureLabel(k) ?? '图上的东西'} 的参考图`, images: map.featureImages(k) })
  const scenes = new Set(held.value.filter((h) => h.kind === 'scene').map((h) => h.scene))
  if (map.current) scenes.add(map.current._id)
  for (const s of scenes) out.push({ key: `scene:${s}`, label: s === map.current?._id ? '当前地图参考图' : `地图「${map.scenes.find((x) => x._id === s)?.name ?? '？'}」参考图`, images: map.sceneImages(s) })
  out.push({ key: 'note', label: '这条笔记的参考图', images: map.noteById.get(props.noteId)?.images ?? [] })
  return out.filter((g) => g.images.length)
})
const tab = ref<'ref' | 'new'>(groups.value.length ? 'ref' : 'new')
const group = ref(groups.value[0]?.key ?? '')
const images = computed(() => groups.value.find((g) => g.key === group.value)?.images ?? [])

const src = ref('')
const url = ref('')
const caption = ref('')
const collect = ref(true)
const busy = ref(false)
const collectLabel = computed(() => (held.value.length ? '自动收进挂接处的「关联 → 参考图」' : '收进这条笔记自己的参考图（以后挂到实体上会自动收进去）'))
async function upload(e: Event): Promise<void> {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  busy.value = true
  try { src.value = await map.storeImage(f); url.value = '' } catch (err) { reportError(err, '图片没存上') } finally { busy.value = false }
}
const chosen = computed(() => src.value || (/^https?:\/\//i.test(url.value.trim()) ? url.value.trim() : ''))
function insertNew(): void { if (chosen.value) props.onAnswer({ image: { src: chosen.value, ...(caption.value.trim() ? { title: caption.value.trim() } : {}) }, collect: collect.value }) }
</script>

<template>
  <div class="trpg-confirm map-image-pick" data-testid="note-image-page">
    <div class="map-ref-pick__tabs" role="tablist" aria-label="图片从哪来">
      <button class="map-chip" type="button" role="tab" :aria-selected="tab === 'ref'" data-testid="note-image-tab-ref" @click="tab = 'ref'"><Icon name="image" :size="12" />从参考图引用</button>
      <button class="map-chip" type="button" role="tab" :aria-selected="tab === 'new'" data-testid="note-image-tab-new" @click="tab = 'new'"><Icon name="upload-simple" :size="12" />上传 / 链接新图片</button>
    </div>
    <div class="trpg-confirm__scroll">
      <template v-if="tab === 'ref'">
        <div v-if="groups.length > 1" class="map-ref-pick__sub" role="radiogroup" aria-label="谁的参考图">
          <button v-for="g in groups" :key="g.key" class="map-chip" type="button" role="radio" :aria-checked="group === g.key" @click="group = g.key">{{ g.label }}</button>
        </div>
        <p v-else-if="groups.length" class="map-ref-pick__sub">{{ groups[0]!.label }}</p>
        <div v-if="images.length" class="map-thumbs">
          <button v-for="im in images" :key="im.src" class="map-thumbs__btn" type="button" :aria-label="`插入 ${im.title ?? '这张图'}`" data-testid="note-image-ref" @click="onAnswer({ image: im, collect: false })"><ImageThumb :src="im.src" :title="im.title" /></button>
        </div>
        <p v-else class="map-empty">还没有参考图。到「上传 / 链接新图片」加一张。</p>
      </template>
      <div v-else class="map-image-pick__new">
        <label class="trpg-btn trpg-btn--small map-image-pick__file"><Icon name="upload-simple" :size="14" />{{ busy ? '存图中…' : '选择本地图片' }}<input type="file" accept="image/*" :disabled="busy" data-testid="note-image-file" @change="upload"></label>
        <span>或</span>
        <input v-model="url" class="map-input" type="url" placeholder="粘贴图片网址…" aria-label="图片网址" data-testid="note-image-url" @input="src = ''">
        <ImageThumb v-if="chosen" :src="chosen" />
        <label class="map-image-pick__field">图注（可选）<input v-model="caption" class="map-input" aria-label="图注" data-testid="note-image-caption"></label>
        <label class="map-image-pick__check"><input v-model="collect" type="checkbox" data-testid="note-image-collect">{{ collectLabel }}</label>
      </div>
    </div>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="onAnswer(null)">取消</button>
      <button v-if="tab === 'new'" class="trpg-btn trpg-btn--primary" type="button" :disabled="!chosen" data-testid="note-image-insert" @click="insertNew">插入</button>
    </div>
  </div>
</template>
