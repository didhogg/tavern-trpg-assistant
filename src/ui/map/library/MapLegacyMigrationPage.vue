<script setup lang="ts">
// < 地图管理 · 批量存入书架预览（设计稿 §8.6.3）：首次打开仍有旧版内嵌地图的战役时，先自动存一个「迁移前」自动存档，再列出要收进书架的
//   地图集、地图、要素与来源笔记数量（保留原官方编号），以及留在本战役的局面状态。历史旧存档节点原样不动。
//   [暂不升级]：按战役记在本机，以后不再自动弹（4 秒提示；手动入口 = 地图管理 · 本战役地图顶部提示条）。真机上迁不迁由驾驶员自己点。
import { computed, onMounted, ref } from 'vue'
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
  try { backup.value = (await map.backupMigration()).name } catch (e) { reportError(e, '「迁移前」自动存档没存上，不能迁移') } finally { busy.value = false }
})
const atlases = computed(() => [...new Set(map.legacy.filter((s) => selected.value.includes(s.id)).map((s) => s.atlas))])
const totals = computed(() => map.legacy.filter((s) => selected.value.includes(s.id)).reduce((t, s) => ({ features: t.features + s.features, notes: t.notes + s.notes }), { features: 0, notes: 0 }))
function toggle(id: string, on: boolean): void { selected.value = on ? [...selected.value, id] : selected.value.filter((x) => x !== id) }
function skip(): void {
  map.migrationPref.skipMigrate = true
  modal.close(true)
  toast.info('已跳过自动提示，之后可随时在「地图管理」顶部手动存入书架')
}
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
      <p class="map-hint-bar" role="status" data-testid="map-migrate-backup"><Icon :name="backup ? 'check-circle' : 'info'" :size="14" /><span>{{ backup ? `已先自动存档：「${backup}」` : busy ? '正在存「迁移前」自动存档…' : '「迁移前」自动存档没存上，暂时不能迁移' }}</span></p>
      <p class="map-pos__hint">本战役有 {{ map.legacy.length }} 张旧版内嵌地图还没存入地图库书架（跨战役暂不可复用）。勾选的地图会收进书架当作原始版本 v1，编号不变；历史旧存档节点本身原样不动。</p>
      <div class="map-card-box">
        <span class="map-form__label">即将收入书架</span>
        <span>· 地图集：{{ atlases.join('、') || '—' }}</span>
        <span>· 地图 {{ selected.length }} 张 · 要素 {{ totals.features }} 项 · 来源笔记 {{ totals.notes }} 条</span>
      </div>
      <div class="map-form__row">
        <Checkbox v-for="s in map.legacy" :key="s.id" :model-value="selected.includes(s.id)" data-testid="map-migrate-row" @update:model-value="(v: boolean) => toggle(s.id, v)">{{ s.atlas }} › {{ s.name }} · {{ s.features }} 项要素 · {{ s.notes }} 条来源笔记</Checkbox>
      </div>
      <p class="map-pos__hint"><Icon name="info" :size="12" /> 留在本战役：队伍位置、棋子、迷雾、行程、团记录、手写笔记和没勾的地图。</p>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="map-migrate-skip" @click="skip">暂不升级</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !backup || !selected.length || map.readOnly" data-testid="map-migrate-ok" @click="migrate">确认存入书架</button>
    </footer>
  </div>
</template>
