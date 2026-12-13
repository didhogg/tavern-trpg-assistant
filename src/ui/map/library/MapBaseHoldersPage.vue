<script setup lang="ts">
// < 地图管理 · 存档引用（设计稿 §8.4.4）：按版本倒序分组，最新版和有引用的展开、没引用的旧版折叠；只看不删，不做跨版本对比。
import { computed, onMounted, reactive, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import type { MapHolder } from '../../../core/map/library/service'
import Icon from '../../kit/Icon.vue'
import { errorText } from '../../format'
import MapHolderRows from './MapHolderRows.vue'

const props = defineProps<{ map: string }>()
const store = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const holders = shallowRef<MapHolder[] | null>(null)
const error = ref('')
onMounted(async () => {
  try { await lib.refreshBases(); holders.value = await store.holdersOf(props.map) } catch (e) { console.error('[trpg-assistant] 查存档引用失败', e); error.value = errorText(e) }
})
const groups = computed(() => lib.versionsOf(props.map).map((v, i) => ({ v, latest: i === 0, rows: (holders.value ?? []).filter((h) => h.versions.includes(v.id)) })))
const closed = reactive(new Set<string>())
const opened = reactive(new Set<string>())
const isOpen = (g: { v: { id: string }; latest: boolean; rows: unknown[] }) => (opened.has(g.v.id) ? true : closed.has(g.v.id) ? false : g.latest || g.rows.length > 0)
function toggle(id: string, now: boolean): void { if (now) { opened.delete(id); closed.add(id) } else { closed.delete(id); opened.add(id) } }
const total = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0))
const time = (t: number) => new Date(t).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <div class="trpg-drawer" data-testid="map-history">
    <div class="trpg-drawer__body">
      <p class="trpg-field__hint">「{{ lib.baseOf(map)?.name ?? map }}」每个版本被哪些存档用着（所有角色卡，含自动存档和最近删除）。</p>
      <p v-if="!holders && !error" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在查所有存档…</p>
      <p v-if="error" class="map-error">没能查出存档引用：{{ error }}</p>
      <section v-for="g in groups" :key="g.v.id" class="map-history__group" data-testid="map-history-group">
        <button class="map-history__head" type="button" :aria-expanded="isOpen(g)" @click="toggle(g.v.id, isOpen(g))">
          <Icon :name="isOpen(g) ? 'caret-down' : 'caret-right'" :size="14" />
          <b>v{{ g.v.seq }}<template v-if="g.latest"> · 最新</template></b>
          <span class="map-history__time">{{ time(g.v.editedAt ?? g.v.createdAt) }}</span>
          <span class="map-history__note">{{ g.v.note || (g.v.seq === 1 ? '原始版本' : '') }}</span>
          <span class="map-history__count" data-testid="map-history-count">{{ holders ? `${g.rows.length} 处引用` : '…' }}</span>
        </button>
        <template v-if="isOpen(g)">
          <MapHolderRows v-if="g.rows.length" :holders="g.rows" />
          <p v-else-if="holders" class="map-empty-note">没有存档在用这一版</p>
        </template>
      </section>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <span class="map-pos__hint" data-testid="map-history-foot">共 {{ groups.length }} 个版本 · {{ holders ? total : '…' }} 处存档引用</span>
      <button class="trpg-btn" type="button" data-testid="map-history-back" @click="modal.depth > 1 ? modal.pop() : modal.close(true)">返回</button>
    </footer>
  </div>
</template>
