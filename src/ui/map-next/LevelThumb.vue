<script setup lang="ts">
// 设置页里的小缩略图（D08 玩家底图管理）：只看本机已有的——本机文件直接显示，链接图只用读取缓存里已有的，不为了画缩略图联网（没有 = 灰底占位）。
import { onBeforeUnmount, ref, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ scene: string; level: string; player?: boolean; version?: string | undefined; size?: number }>()
const map = useMapStore()
const app = useAppStore()
const url = ref<string | null>(null)
let objectUrl: string | null = null
let token = 0
const release = (): void => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null } }
async function load(): Promise<void> {
  const mine = ++token
  try {
    const r = await map.levelImage(props.scene, props.level, { player: !!props.player, offline: true, ...(props.version ? { version: props.version } : {}) })
    if (mine !== token) return
    release()
    if (r.state === 'asset') url.value = await app.svc().assets.url(r.src)
    else if (r.state === 'cached' || r.state === 'fetched') { objectUrl = URL.createObjectURL(r.blob); url.value = objectUrl }
    else url.value = null
  } catch { if (mine === token) url.value = null }
}
watch(() => [props.scene, props.level, props.player, props.version], () => { void load() }, { immediate: true })
onBeforeUnmount(() => { token++; release() })
</script>

<template>
  <span class="mn-thumb" :style="{ width: `${size ?? 44}px`, height: `${Math.round((size ?? 44) * 0.75)}px` }" aria-hidden="true" data-testid="level-thumb" :data-has="url ? 'true' : 'false'">
    <img v-if="url" :src="url" alt="" />
    <Icon v-else name="image" :size="14" />
  </span>
</template>
