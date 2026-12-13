<script setup lang="ts">
// < 地图管理 · 导入地图与跨战役同步（设计稿 §8.5.2）：顶部分段 [从文件导入] [从其他战役同步]（没开战役 / 从书架进来 = 只有「从文件导入到书架」）。
//   从文件导入：图片 / 地图包 / GIS → 导入页（战役里明确二选一「存入书架并放入本战役 / 仅放本战役」，默认仅本战役）；
//     战役地图数据（.trpgsave，format: 'trpg-map'）→ 战役里：校验查重后只写本战役；书架：直接收进书架。
//   从其他战役同步：按书架地图编号跨全部角色卡扫描（补充第 1 条，不按同名），勾选后复用存到书架第②步同款格式红横幅与查重，只写本战役。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { Incoming, ImportJob } from '../../../stores/map-transfers'
import type { PushChoice } from '../../../core/map/library/merge'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import Segmented from '../../kit/Segmented.vue'
import MapConflictList from './MapConflictList.vue'
import { openImport, reportError } from '../actions'

const props = defineProps<{ tab?: 'file' | 'sync'; shelf?: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const toShelf = computed(() => !map.inCampaign || !!props.shelf)
const TABS = [{ value: 'file', label: '从文件导入' }, { value: 'sync', label: '从其他战役同步' }]
const tab = ref(toShelf.value ? 'file' : props.tab ?? 'file')
const busy = ref(false)

// ───────── 页签①：从文件导入 ─────────
const picker = ref<HTMLInputElement | null>(null)
const over = ref(false)
const isMapData = (f: File) => /\.trpgsave$/i.test(f.name)
async function onFiles(list: File[]): Promise<void> {
  if (!list.length || busy.value) return
  const data = list.length === 1 && isMapData(list[0]!) ? list[0]! : null
  if (!data) { openImport({ files: list, push: true, shelfOnly: toShelf.value && map.inCampaign, title: toShelf.value ? '导入到书架' : '导入地图' }); return }
  busy.value = true
  try {
    if (toShelf.value) { const n = await map.absorbToShelf(data); toast.success(n ? `已收进地图库书架（${n} 个版本）` : '书架上已经有这些地图了'); modal.pop(); return }
    await read(data)
  } catch (e) { reportError(e, '读取文件没成功') } finally { busy.value = false; if (picker.value) picker.value.value = '' }
}

// ───────── 页签②：从其他战役同步 ─────────
const rows = shallowRef<Awaited<ReturnType<typeof map.sources>>>([])
const loaded = ref(false)
const picked = ref<Record<string, string[]>>({})
onMounted(async () => {
  if (toShelf.value) return
  try { rows.value = await map.sources(); picked.value = Object.fromEntries(rows.value.map((r) => [r.id, r.maps.filter((m) => m.changes || m.notes).map((m) => m.map)])) } catch (e) { reportError(e, '扫描其他战役没成功') } finally { loaded.value = true }
})
const chosenSave = computed(() => rows.value.find((r) => (picked.value[r.id] ?? []).length) ?? null)

// ───────── 校验查重（两个页签共用） ─────────
const data = shallowRef<Incoming | null>(null)
const jobs = shallowRef<ImportJob[]>([])
const selected = ref<string[]>([])
const choices = ref<Record<string, PushChoice>>({})
const removed = ref<string[]>([])
const state = ref(false)
const chosen = computed(() => jobs.value.filter((j) => selected.value.includes(j.id)))
async function read(source: File | string, only?: string[]): Promise<void> {
  const input = await map.incoming(source)
  const list = map.planIncoming(input.block).filter((j) => !only || only.includes(j.id))
  if (!list.length) throw Error('文件里没有能放进本战役的地图')
  jobs.value = list
  selected.value = list.map((j) => j.id)
  choices.value = {}; removed.value = []
  data.value = input
}
async function checkSync(): Promise<void> {
  const r = chosenSave.value
  if (!r) return
  busy.value = true
  try { await read(r.id, picked.value[r.id]) } catch (e) { reportError(e, '读取来源战役没成功') } finally { busy.value = false }
}
async function submit(): Promise<void> {
  if (!data.value) return
  busy.value = true
  try { await map.acceptIncoming(data.value, chosen.value, choices.value, removed.value, state.value); toast.success(`已写入本战役 ${chosen.value.length} 张图（记得点「保存」）`); modal.pop() } catch (e) { reportError(e, '写入本战役没成功') } finally { busy.value = false }
}
function togglePick(save: string, m: string, on: boolean): void {
  // 一次只从一个来源同步：勾了别的存档里的图，清掉其他存档的勾
  const next: Record<string, string[]> = on ? { [save]: [...(picked.value[save] ?? []), m] } : { ...picked.value, [save]: (picked.value[save] ?? []).filter((x) => x !== m) }
  picked.value = next
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-transfer">
    <div class="trpg-drawer__body map-form">
      <div v-if="!toShelf && !data" class="map-manage__switch"><Segmented v-model="tab" :options="TABS" label="导入来源" /></div>

      <template v-if="data">
        <p class="map-pos__hint">只写入当前战役，不改来源战役，也不改地图库书架。</p>
        <section v-for="j in jobs" :key="j.id" class="map-card-box" data-testid="map-transfer-job">
          <Checkbox :model-value="selected.includes(j.id)" @update:model-value="(v: boolean) => (selected = v ? [...selected, j.id] : selected.filter((x) => x !== j.id))">{{ j.mine.scene.name }}</Checkbox>
          <div v-if="j.plan.blockers.length && selected.includes(j.id)" class="map-banner-red" role="alert" data-testid="map-transfer-blocker"><strong><Icon name="warning" :size="14" /> 格式不匹配，无法合入</strong><span>{{ j.plan.blockers.join('；') }}</span></div>
          <MapConflictList v-if="selected.includes(j.id) && !j.plan.blockers.length" v-model:choices="choices" v-model:removed="removed" :plan="j.plan" :prefix="j.id" />
        </section>
        <Checkbox v-model="state" data-testid="map-transfer-state">附带来源的局面状态（队伍位置）</Checkbox>
      </template>

      <template v-else-if="tab === 'file'">
        <div class="map-drop" role="button" tabindex="0" data-autofocus :data-over="over" data-testid="map-transfer-drop" @click="picker?.click()" @keydown.enter.prevent="picker?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="over = false; onFiles([...($event.dataTransfer?.files ?? [])])">
          <Icon name="upload-simple" /><span>选择图片、地图包或战役地图数据（.zip / .uvtt / .trpgsave …）</span>
        </div>
        <input ref="picker" type="file" multiple hidden data-testid="map-transfer-file" @change="onFiles([...(($event.target as HTMLInputElement).files ?? [])])">
        <p v-if="toShelf" class="map-pos__hint">导入的地图直接收进地图库书架{{ map.inCampaign ? '，不放进当前战役' : '' }}。</p>
        <p v-else class="map-pos__hint">图片和地图包下一步选「放到哪里」（默认仅保存在当前战役）；战役地图数据会先校验查重，只写本战役。导入整包地图集时统一归属，绝不拆成一半在书架、一半在战役。</p>
      </template>

      <template v-else>
        <p class="map-pos__hint">已筛选出与当前战役引用同一张书架地图的其他战役（跨全部角色卡）：</p>
        <p v-if="!loaded" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在扫描所有角色卡的存档…</p>
        <p v-else-if="!rows.length" class="map-empty-note" data-testid="map-transfer-none">没有找到引用同一张书架地图的其他战役。</p>
        <div v-for="r in rows" :key="r.id" class="map-card-box" data-testid="map-transfer-source">
          <span class="map-card-box__title">角色卡：{{ r.card || '（没有名字的卡）' }}<template v-if="r.campaign"> · 战役「{{ r.campaign }}」</template> · 存档「{{ r.save }}」<span class="map-pos__hint">重叠 {{ r.maps.length }} 张图</span></span>
          <Checkbox v-for="m in r.maps" :key="m.map" :model-value="(picked[r.id] ?? []).includes(m.map)" data-testid="map-transfer-map" @update:model-value="(v: boolean) => togglePick(r.id, m.map, v)">{{ m.name }}（同一张书架地图 · 改动 {{ m.changes }} 项 · 改过的笔记 {{ m.notes }} 条）</Checkbox>
        </div>
      </template>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="map-transfer-back" @click="data ? (data = null) : modal.pop()">{{ data ? '上一步' : '取消' }}</button>
      <button v-if="data" class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || map.readOnly || !chosen.length || chosen.some((j) => j.plan.blockers.length)" data-testid="map-transfer-ok" @click="submit">写入本战役</button>
      <button v-else-if="tab === 'sync'" class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !chosenSave" data-testid="map-transfer-check" @click="checkSync">下一步：校验查重</button>
    </footer>
  </div>
</template>
