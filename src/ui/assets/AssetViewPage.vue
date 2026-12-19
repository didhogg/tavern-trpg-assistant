<script setup lang="ts">
// 格式预览器 A04（设计 §10.3）：看大图。图片 / SVG 只当图片显示（脚本和外链不执行）；动图一直播放，系统「减少动态效果」时先停在首帧、点 ▶ 才播；
//   视频静音循环带播放控制；音频播放条（全插件同时只播一个）；文档 / 3D / 认不出：格式图标 + 文件名（不尝试打开）；太大：点一下才预览。
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { formatByExtension, formatOf, type FormatId } from '../../core/assets/registry/formats'
import Icon from '../kit/Icon.vue'
import { useAssetDisplay, type Displayable } from './display'
import { playOnly, reducedMotion, stillOf } from './still'

const props = defineProps<{ source: Displayable; name: string; format?: FormatId; size?: number }>()
const display = useAssetDisplay(() => props.source)
const fmt = computed<FormatId>(() => props.format ?? ((): FormatId => { const ext = /\.([a-z0-9]+)(?:$|[?#])/i.exec(props.source.src)?.[1]; return (ext && (formatByExtension(ext)?.format as FormatId)) || 'image' })())
const def = computed(() => formatOf(fmt.value))
const big = computed(() => !!props.size && def.value.autoPreviewLimit > 0 && props.size > def.value.autoPreviewLimit)
const allowed = ref(false)
const still = ref<string | null>(null)
const playing = ref(!reducedMotion())
watch([() => display.url.value, fmt], async ([u, f]) => { still.value = null; if (u && f === 'animated' && reducedMotion()) { still.value = await stillOf(u); playing.value = false } }, { immediate: true })
const media = ref<HTMLMediaElement | null>(null)
function onPlay(): void { if (media.value) playOnly(media.value) }
onBeforeUnmount(() => media.value?.pause())
const ICON: Record<string, string> = { document: 'file-text', model3d: 'cube', audio: 'music-note', unknown: 'file', video: 'play', image: 'image', animated: 'image' }
</script>

<template>
  <div class="as-view" data-testid="asset-view">
    <p v-if="display.state.value === 'file-missing' || display.state.value === 'unreadable'" class="as-view__note" role="alert" data-testid="asset-view-gone">{{ display.why.value || '这张图读不到了' }}</p>
    <p v-else-if="display.state.value === 'loading'" class="as-view__note">正在读取…</p>
    <template v-else-if="display.url.value">
      <div v-if="big && !allowed" class="as-view__box">
        <Icon :name="ICON[fmt] ?? 'file'" :size="40" /><p>文件较大，点一下才预览</p>
        <button class="trpg-btn trpg-btn--small" type="button" data-testid="asset-view-load" @click="allowed = true">预览</button>
      </div>
      <template v-else>
        <div v-if="fmt === 'image' || fmt === 'animated'" class="as-view__box as-view__box--img">
          <img :src="(!playing && still) || display.url.value" :alt="name" draggable="false">
          <button v-if="fmt === 'animated' && !playing && still" class="as-view__play trpg-btn trpg-btn--small" type="button" aria-label="播放" @click="playing = true"><Icon name="play" :size="14" />播放</button>
        </div>
        <div v-else-if="fmt === 'video'" class="as-view__box as-view__box--img"><video ref="media" :src="display.url.value" muted loop controls playsinline @play="onPlay" /></div>
        <div v-else-if="fmt === 'audio'" class="as-view__box"><Icon name="music-note" :size="40" /><audio ref="media" :src="display.url.value" controls @play="onPlay" /></div>
        <div v-else class="as-view__box"><Icon :name="ICON[fmt] ?? 'file'" :size="40" /><p class="as-view__file">{{ name }}</p><small>{{ def.label }}{{ size ? ` · ${Math.round(size / 1024)} KB` : '' }}</small></div>
      </template>
    </template>
    <p class="as-view__cap">{{ name }}</p>
  </div>
</template>
