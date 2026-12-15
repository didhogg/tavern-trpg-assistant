<script setup lang="ts">
// 地图管理 · [地图库书架] 的一行（设计稿 §8.2.2）：44×32 缩略图 + 名 + 规格与版本数 + 本战役状态（[放入本战役] / 已放入(vK) 灰显 / 本战役正用 vK [更新到 vN…]）+ [▾]。
//   展开：每个版本一行（[放入此版] [引用]，带引用数）+ 底行 [预览底图] [移至其他书架集] [导出…] [从书架移除…]。
//   放入目标：本战役只有一个地图集（或没有）= 直接放；有多个 = 行下原地展开目标下拉。
import { computed, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useToastStore } from '../../../stores/toast'
import type { PickGroup, PickItem } from '../../../stores/map-pick'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import MapThumb from '../MapThumb.vue'
import { sceneFacts } from '../facts'
import { reportError } from '../actions'
import { deletePage, exportPage, holdersPage, previewPage, updatePage } from './actions'
import { dayOf } from './labels'
import Segmented from '../../kit/Segmented.vue'
import MapVersionFiles from './MapVersionFiles.vue'

const props = defineProps<{ item: PickItem; group: PickGroup; open: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const toast = useToastStore()
const busy = ref(false)
const versions = computed(() => lib.versionsOf(props.item.map))
const latest = computed(() => versions.value[0])
const used = computed(() => props.item.used)
const off = computed(() => map.readOnly || busy.value)
const facts = computed(() => `${sceneFacts(props.item.scene)} · ${versions.value.length > 1 ? `共 ${versions.value.length} 个版本` : `v${latest.value?.seq ?? 1}`}`)
// 每个版本被几处存档引用（展开时读一次）
const counts = ref<Record<string, number>>({})
watch(() => props.open, async (on) => {
  if (!on) return
  try { const hs = await lib.holdersOf(props.item.map); counts.value = Object.fromEntries(versions.value.map((v) => [v.id, hs.filter((h) => h.versions.includes(v.id)).length])) } catch (e) { reportError(e, '读存档引用没成功') }
}, { immediate: true })

// 展开后两个页签（设计 P09-B）：数据（只读看某一版各层的文件，默认最新版）/ 版本
const tab = ref<'data' | 'versions'>('data')
const viewVersion = ref('')
const viewOptions = computed(() => versions.value.map((v) => ({ value: v.id, label: `v${v.seq}${v.id === latest.value?.id ? '（最新）' : ''}` })))
watch(() => props.open, (on) => { if (on && !viewVersion.value) viewVersion.value = latest.value?.id ?? '' }, { immediate: true })

// ───────── 放入本战役 ─────────
const AUTO = 'auto'
const choosing = ref<string | null>(null)
const target = ref(AUTO)
const targets = computed(() => [{ value: AUTO, label: `沿用原名「${props.group.name}」（推荐）` }, ...map.atlasList.map((a) => ({ value: a._id, label: `放进本战役的「${a.name}」` }))])
function put(version: string): void {
  if (used.value) { if (used.value.version !== version) updatePage(props.item.map, version); return }
  if (map.atlasList.length > 1) { choosing.value = version; target.value = AUTO; return }
  void doPut(version)
}
async function doPut(version: string): Promise<void> {
  busy.value = true
  try {
    const added = await map.addMaps([{ ...props.item, version }], target.value)
    const where = target.value === AUTO ? props.group.name : map.atlasName(target.value)
    toast.success(added.length ? `已放入本战役「${where}」（只存引用，记得保存存档）` : '这张图已经在本战役里了')
    choosing.value = null
  } catch (e) { reportError(e, '放入本战役没成功') } finally { busy.value = false }
}

// ───────── 移至其他书架集 ─────────
const moving = ref(false)
const moveTo = ref('')
const otherShelf = computed(() => map.shelfAtlases.filter((a) => a._id !== props.group.atlas).map((a) => ({ value: a._id, label: a.name })))
async function doMove(): Promise<void> {
  if (!moving.value || !moveTo.value) return
  busy.value = true
  try { await map.shelfMove(props.item.map, moveTo.value); toast.success(`已把「${props.item.scene.name}」移到书架「${otherShelf.value.find((o) => o.value === moveTo.value)?.label ?? ''}」`); moving.value = false } catch (e) { reportError(e, '移到别的书架集没成功') } finally { busy.value = false }
}
</script>

<template>
  <li class="map-mrow" :data-open="open || undefined" :data-map="item.map" :data-used="used ? 'true' : undefined" data-testid="map-shelf-row">
    <div class="map-mrow__line" @click="emit('toggle')">
      <MapThumb :scene="item.scene" />
      <span class="map-mrow__name" :title="item.scene.name">{{ item.scene.name }}</span>
      <span class="map-mrow__facts">{{ facts }}<template v-if="used && used.version !== item.version"> · <span data-testid="map-shelf-using">本战役正用 v{{ used.seq ?? '?' }}</span></template></span>
      <span class="map-mrow__acts" @click.stop>
        <template v-if="map.inCampaign">
          <button v-if="!used" class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-shelf-put" @click="put(item.version)">放入本战役</button>
          <button v-else-if="used.version !== item.version" class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-shelf-update" @click="updatePage(item.map, item.version)">更新到 v{{ item.seq }}…</button>
          <span v-else class="map-mrow__done" data-testid="map-shelf-in">已放入(v{{ used.seq ?? item.seq }})</span>
        </template>
        <button class="trpg-icon-btn" type="button" :aria-label="open ? `收起 ${item.scene.name}` : `展开 ${item.scene.name}`" :aria-expanded="open" data-testid="map-shelf-expand" @click="emit('toggle')"><Icon :name="open ? 'caret-up' : 'caret-down'" :size="14" /></button>
      </span>
    </div>
    <div v-if="choosing && !open" class="map-atlas__warn map-mrow__pick" data-testid="map-shelf-target">
      <div class="map-form__inline"><span>放入本战役：</span><SelectField v-model="target" :options="targets" label="放入本战役的哪个地图集" data-testid="map-shelf-target-select" /></div>
      <div class="map-actions"><button class="trpg-btn" type="button" @click="choosing = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-shelf-target-ok" @click="doPut(choosing)">确认放入</button></div>
    </div>
    <div v-if="open" class="map-mrow__body" data-testid="map-shelf-body">
      <Segmented v-model="tab" :options="[{ value: 'data', label: '数据' }, { value: 'versions', label: '版本' }]" label="展开内容" data-testid="map-shelf-tab" />
      <template v-if="tab === 'data'">
        <div class="map-form__inline"><span>查看版本</span><SelectField v-model="viewVersion" :options="viewOptions" label="查看哪一版" data-testid="map-shelf-view-version" /></div>
        <MapVersionFiles v-if="viewVersion" :version="viewVersion" />
      </template>
      <div v-if="tab === 'versions'" class="map-mrow__sub">书架版本（可任选一版放入本战役，或查看引用存档）</div>
      <ul v-if="tab === 'versions'" class="map-vers" data-testid="map-shelf-versions">
        <li v-for="v in versions" :key="v.id" class="map-vers__row">
          <span class="map-vers__seq">v{{ v.seq }}<template v-if="v.id === latest?.id">（最新）</template></span>
          <span class="map-vers__day">{{ dayOf(v) }}</span>
          <span class="map-vers__note">{{ v.note || (v.seq === 1 ? '原始版本' : '') }} · {{ counts[v.id] ?? '…' }} 处引用</span>
          <span class="map-vers__acts">
            <template v-if="map.inCampaign">
              <span v-if="used?.version === v.id" class="map-mrow__done">本战役正在用</span>
              <button v-else class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="map-shelf-put-version" @click="put(v.id)">放入此版</button>
            </template>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-shelf-holders" @click="holdersPage(item.map)">引用</button>
          </span>
        </li>
      </ul>
      <div v-if="choosing" class="map-atlas__warn map-mrow__pick" data-testid="map-shelf-target">
        <div class="map-form__inline"><span>放入本战役：</span><SelectField v-model="target" :options="targets" label="放入本战役的哪个地图集" data-testid="map-shelf-target-select" /></div>
        <div class="map-actions"><button class="trpg-btn" type="button" @click="choosing = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-shelf-target-ok" @click="doPut(choosing)">确认放入</button></div>
      </div>
      <div class="map-mrow__btns map-mrow__btns--foot">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-shelf-preview" @click="previewPage(item.map, item.version)">预览底图</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="off || !otherShelf.length" :title="otherShelf.length ? undefined : '书架上没有别的地图集，先建一个'" data-testid="map-shelf-move" @click="moveTo = otherShelf[0]?.value ?? ''; moving = true">移至其他书架集</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-shelf-export" @click="exportPage({ side: 'shelf', scene: item.map })">导出…</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet map-mrow__danger" type="button" :disabled="off" data-testid="map-shelf-remove" @click="deletePage(item.map)">从书架移除…</button>
      </div>
      <div v-if="moving" class="map-atlas__warn" data-testid="map-shelf-move-box">
        <div class="map-form__inline"><span>移到</span><SelectField v-model="moveTo" :options="otherShelf" label="移到哪个书架地图集" data-testid="map-shelf-move-target" /></div>
        <div class="map-actions"><button class="trpg-btn" type="button" @click="moving = false">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-shelf-move-ok" @click="doMove">移过去</button></div>
      </div>
    </div>
  </li>
</template>
