<script setup lang="ts">
// < 地图管理 · 一次全部存进书架（设计稿 §8.6.3，驾驶员 12-14 改：不自动弹、不叫「旧版内嵌」）：入口只在地图管理 · 本战役地图顶部提示条。
//   打开先自动存一个「迁移前」自动存档，再列出还没存进书架的地图，勾选的收进书架当原始版本 v1，编号不变；历史旧存档节点原样不动。
import { watch, computed, onMounted, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import { reportError } from '../actions'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const key = map.migrationKey
const selected = ref<string[]>(map.legacy.map((s) => s.id))
const backup = ref('')
const busy = ref(true)
onMounted(async () => {
  try { backup.value = (await map.backupMigration()).name } catch (e) { reportError(e, '自动存档没存上，不能存进书架') } finally { busy.value = false }
})
const atlases = computed(() => [...new Set(map.legacy.filter((s) => selected.value.includes(s.id)).map((s) => s.atlas))])
const counts = ref<Record<string,number | '未知'>>({})
watch(() => map.legacy, async (rows, _, cleanup) => {
  let live = true
  cleanup(() => { live = false })
  const next: typeof counts.value = {}
  for (const r of rows) next[r.id] = await map.featureCount(r.docs)
  if (live) counts.value = next
}, { immediate: true })
const totals = computed(() => map.legacy.filter((s) => selected.value.includes(s.id)).reduce((t, s) => ({ features: t.features + Number(counts.value[s.id]), notes: t.notes + s.notes }), { features: 0, notes: 0 }))
function toggle(id: string, on: boolean): void { selected.value = on ? [...selected.value, id] : selected.value.filter((x) => x !== id) }
function skip(): void { modal.close(true) }
async function migrate(): Promise<void> {
  if (busy.value || !backup.value || key !== map.migrationKey || map.readOnly || !map.inCampaign) return
  busy.value = true
  try {
    const n = selected.value.length
    await map.settleNew(selected.value, 'library', '迁移')
    modal.close(true)
    toast.success(`已把 ${n} 张地图存入书架（编号不变，历史存档原样不动；记得点「保存」）`)
  } catch (e) { reportError(e, '存入书架没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-migrate">
    <div class="trpg-drawer__body map-form">
      <p class="map-hint-bar" role="status" data-testid="map-migrate-backup"><Icon :name="backup ? 'check-circle' : 'info'" :size="14" /><span>{{ backup ? `已先自动存档：「${backup}」` : busy ? '正在先存一个自动存档…' : '自动存档没存上，暂时不能存进书架' }}</span></p>
      <p class="map-pos__hint">本战役有 {{ map.legacy.length }} 张地图还没存进书架，别的战役用不到。勾选的会存进书架当原始版本 v1，本战役照常用它们；以前的存档不受影响。</p>
      <div class="map-card-box">
        <span class="map-form__label">即将收入书架</span>
        <span>· 地图集：{{ atlases.join('、') || '—' }}</span>
        <span>· 地图 {{ selected.length }} 张 · 要素 {{ Number.isFinite(totals.features) ? totals.features : '未知' }} 项 · 来源笔记 {{ totals.notes }} 条</span>
      </div>
      <div class="map-form__row">
        <Checkbox v-for="s in map.legacy" :key="s.id" :model-value="selected.includes(s.id)" data-testid="map-migrate-row" @update:model-value="(v: boolean) => toggle(s.id, v)">{{ s.atlas }} › {{ s.name }} · {{ counts[s.id] ?? '…' }} 项要素 · {{ s.notes }} 条来源笔记</Checkbox>
      </div>
      <p class="map-pos__hint"><Icon name="info" :size="12" /> 留在本战役：队伍位置、棋子、迷雾、行程、团记录、手写笔记和没勾的地图。</p>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="map-migrate-skip" @click="skip">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !backup || !selected.length || map.readOnly" data-testid="map-migrate-ok" @click="migrate">确认存入书架</button>
    </footer>
  </div>
</template>
