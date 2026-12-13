<script setup lang="ts">
// < 地图管理 · 移除地图确认（设计稿 §8.4.5）：先扫全部角色卡的所有存档位置（当前工作副本、手动存档、分支、自动存档、最近删除）。
//   仍有引用 = 禁用物理删除，只能 [从书架列表隐藏]；无任何引用 = 二次确认后 [彻底删除]（图片文件暂不清理：插件还没有图片引用回收，见汇报）。
import { onMounted, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { MapHolder } from '../../../core/map/library/service'
import Icon from '../../kit/Icon.vue'
import { errorText } from '../../format'
import { reportError } from '../actions'
import MapHolderRows from './MapHolderRows.vue'

const props = defineProps<{ map: string }>()
const store = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const holders = shallowRef<MapHolder[] | null>(null)
const error = ref('')
const busy = ref(false)
const sure = ref(false)
const name = () => lib.baseOf(props.map)?.name || props.map
onMounted(async () => {
  try { await lib.refreshBases(); holders.value = await store.holdersOf(props.map) } catch (e) { console.error('[trpg-assistant] 查存档引用失败', e); error.value = errorText(e) }
})
const leave = () => (modal.depth > 1 ? modal.pop() : modal.close(true))
async function hide(): Promise<void> {
  busy.value = true
  try { await store.hideBase(props.map); toast.success(`已把「${name()}」从书架列表隐藏，可在「已隐藏」里恢复显示`); leave() } catch (e) { reportError(e, '隐藏没成功') } finally { busy.value = false }
}
async function purge(): Promise<void> {
  busy.value = true
  try { const n = name(); await store.purgeBase(props.map); toast.success(`已彻底删除「${n}」`); leave() } catch (e) { reportError(e, '删除没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-base-delete">
    <div class="trpg-drawer__body">
      <p v-if="!holders && !error" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在检查所有角色卡的存档…</p>
      <div class="trpg-checks">
        <div v-if="error" data-kind="block"><b><Icon name="warning" :size="16" />没能检查存档引用</b><span>{{ error }}</span><span class="trpg-field__hint">为保护存档，查不清楚时不删除。</span></div>
        <div v-else-if="holders && holders.length" data-kind="block" data-testid="map-base-delete-held">
          <b>无法彻底删除：仍有存档正在引用这张图</b>
          <span>「{{ name() }}」仍被以下 {{ holders.length }} 处存档引用，为保护历史存档不能物理删除：</span>
          <MapHolderRows :holders="holders" show-version />
          <span class="trpg-field__hint">可以先把它从书架列表隐藏（不破坏任何历史存档）；用到它的存档都删掉以后，在「已隐藏」里就能彻底清理。</span>
        </div>
        <div v-else-if="holders" data-testid="map-base-delete-free">
          <b>彻底删除「{{ name() }}」？</b>
          <span>已检查全部角色卡存档与最近删除，无人引用。</span>
          <span class="trpg-field__hint">删除后不可恢复：这张图的原始版本和全部版本一起删掉。</span>
          <span v-if="sure" class="map-error" role="alert" data-testid="map-base-purge-sure">再点一次「确认彻底删除」才会真的删掉。</span>
        </div>
      </div>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" @click="leave">取消</button>
      <button v-if="holders && holders.length" class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || store.readOnly" data-testid="map-base-hide" @click="hide">从书架列表隐藏</button>
      <button v-else-if="holders" class="trpg-btn trpg-btn--danger" type="button" :disabled="busy || store.readOnly" data-testid="map-base-purge" @click="sure ? purge() : (sure = true)">{{ sure ? '确认彻底删除' : '彻底删除' }}</button>
    </footer>
  </div>
</template>
