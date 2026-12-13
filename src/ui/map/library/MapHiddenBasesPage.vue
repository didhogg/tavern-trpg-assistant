<script setup lang="ts">
// < 地图管理 · 已隐藏的地图（设计稿 §8.4.5）：仍有存档引用的 = [查看引用]（卡片内原地下拉）[恢复显示]，清理按钮灰掉并写原因；
//   引用数为 0 的 = [恢复显示] [彻底清理]（卡片内原地确认条）；底栏有无引用项时显示 [清理全部无引用 (N)]。全部处理完显示空态。
import { computed, onMounted, reactive, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { MapHolder } from '../../../core/map/library/service'
import type { SceneData } from '../../../core/map/data'
import MapThumb from '../MapThumb.vue'
import MapHolderRows from './MapHolderRows.vue'
import { sceneFacts } from '../facts'
import { reportError } from '../actions'
import { askConfirm } from '../../kit/confirm'

const store = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
const loading = ref(true)
const holders = reactive(new Map<string, MapHolder[]>())
async function load(): Promise<void> {
  await lib.refreshBases()
  await lib.ensure(store.hiddenBases.map((b) => b.versions.at(-1)!).filter(Boolean))
  for (const b of store.hiddenBases) holders.set(b.map, await lib.holdersOf(b.map))
}
onMounted(async () => { try { await load() } catch (e) { reportError(e, '读已隐藏的地图没成功') } finally { loading.value = false } })
const sceneOf = (map: string): SceneData | null => { const v = lib.baseOf(map)?.versions.at(-1); const d = v ? lib.lookup(v) : undefined; return d ? (d.scene as unknown as SceneData) : null }
const countOf = (map: string): number | undefined => holders.get(map)?.length
const free = computed(() => store.hiddenBases.filter((b) => countOf(b.map) === 0))
const peek = ref<string | null>(null)
const confirming = ref<string | null>(null)
async function run(what: string, fn: () => Promise<void>): Promise<void> {
  busy.value = true
  try { await fn(); await load() } catch (e) { reportError(e, what) } finally { busy.value = false }
}
function unhide(map: string, name: string): Promise<void> {
  return run('恢复显示没成功', async () => {
    const had = store.shelfAtlasOf(map)
    await store.unhideBase(map)
    toast.success(had || store.shelfAtlasOf(map) ? `已恢复显示「${name}」` : `已恢复显示「${name}」；原来的地图集已不在书架上，放进了「未归类」`)
  })
}
const purge = (map: string, name: string) => run('清理没成功', async () => { await store.purgeBase(map); confirming.value = null; toast.success(`已彻底清理「${name}」`) })
async function purgeAll(): Promise<void> {
  const list = [...free.value]
  if (!(await askConfirm({ title: '清理全部无引用', message: `彻底删除这 ${list.length} 张已经没有存档在用的地图？此操作不可恢复。`, confirmLabel: '全部清理', danger: true }))) return
  await run('清理没成功', async () => { for (const b of list) await store.purgeBase(b.map); toast.success(`已清理 ${list.length} 张没人用的地图`) })
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-hidden">
    <div class="trpg-drawer__body map-form">
      <p class="map-pos__hint">这些地图已从书架列表隐藏，但因曾被历史存档引用而暂留本地。恢复显示后可重新在书架中选用；引用数降为 0 后可彻底清理释放空间。</p>
      <p v-if="loading" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在检查所有存档…</p>
      <div v-for="b in store.hiddenBases" :key="b.map" class="map-card-box" data-testid="map-hidden-row">
        <div class="map-mrow__line">
          <MapThumb v-if="sceneOf(b.map)" :scene="sceneOf(b.map)!" />
          <span class="map-mrow__name">{{ b.name || b.map }}</span>
          <span class="map-mrow__facts">{{ sceneOf(b.map) ? `${sceneFacts(sceneOf(b.map)!)} · ` : '' }}共 {{ b.versions.length }} 个版本</span>
        </div>
        <div class="map-mrow__btns">
          <span class="map-pos__hint" data-testid="map-hidden-count">{{ countOf(b.map) === undefined ? '…' : countOf(b.map) ? `仍有 ${countOf(b.map)} 处存档引用（含最近删除）` : '已无任何存档引用' }}</span>
          <button v-if="countOf(b.map)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-hidden-peek" @click="peek = peek === b.map ? null : b.map">查看引用</button>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy || store.readOnly" data-testid="map-hidden-restore" @click="unhide(b.map, b.name)">恢复显示</button>
          <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="busy || store.readOnly || countOf(b.map) !== 0" :title="countOf(b.map) ? '还有存档在用：先删掉这些存档（含清空最近删除）才能清理' : undefined" data-testid="map-hidden-purge" @click="confirming = b.map">彻底清理</button>
        </div>
        <MapHolderRows v-if="peek === b.map && holders.get(b.map)?.length" :holders="holders.get(b.map)!" show-version />
        <div v-if="confirming === b.map" class="map-atlas__warn" role="alert" data-testid="map-hidden-confirm">
          <span>彻底删除「{{ b.name || b.map }}」？此操作不可恢复。</span>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="confirming = null">取消</button><button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy" data-testid="map-hidden-confirm-ok" @click="purge(b.map, b.name)">确认清理</button></div>
        </div>
      </div>
      <p v-if="!loading && !store.hiddenBases.length" class="map-empty-note" data-testid="map-hidden-empty">没有已隐藏的地图了</p>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <span class="map-pos__hint">有引用的地图需先删除对应存档（含清空最近删除）后才可彻底清理。</span>
      <button v-if="free.length" class="trpg-btn trpg-btn--danger" type="button" :disabled="busy || store.readOnly" data-testid="map-hidden-purge-all" @click="purgeAll">清理全部无引用 ({{ free.length }})</button>
      <button class="trpg-btn" type="button" data-testid="map-hidden-back" @click="modal.depth > 1 ? modal.pop() : modal.close(true)">返回</button>
    </footer>
  </div>
</template>
