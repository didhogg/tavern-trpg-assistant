<script setup lang="ts">
import type { BorrowedUrl } from '../../core/files/asset-urls'
// 设置页里的小缩略图（D08 玩家底图管理）：只看本机已有的——本机文件直接显示，链接图只用读取缓存里已有的，不为了画缩略图联网（没有 = 灰底占位）。
import { onBeforeUnmount, ref, watch } from 'vue'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import type { SceneData } from '../../core/map/data'
import Icon from '../kit/Icon.vue'

/** doc 给了 = 用这份场景文档（地图库 / 地图包里的图）；不给 = 按 scene 编号在本战役里找。 */
const props = defineProps<{ scene: string; level: string; player?: boolean; version?: string | undefined; size?: number; doc?: SceneData | undefined }>()
const map = useMapStore()
const app = useAppStore()
const url = ref<string | null>(null)
let objectUrl: string | null = null
let token = 0
let lent: BorrowedUrl | null = null
const release = (): void => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null } lent?.release(); lent = null }
async function load(): Promise<void> {
  const mine = ++token
  try {
    const o = { player: !!props.player, offline: true, ...(props.version ? { version: props.version } : {}) }
    const r = props.doc ? await map.levelImageOf(props.doc, props.level, o) : await map.levelImage(props.scene, props.level, o)
    if (mine !== token) return
    release()
    if (r.state === 'asset') { lent = app.svc().assets.borrow(r.src); const got = await lent.url; if (mine === token) url.value = got }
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
