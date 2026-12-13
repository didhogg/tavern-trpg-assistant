<script setup lang="ts">
// 地图管理 · [地图库书架]（设计稿 §8.2.2；没开战役时也是书架单页的主体，§8.1.2）：合并原「全局管理 + 从库添加 + 版本历史 + 已隐藏」入口。
//   书架只存地图原始版本和各版本，不开画布；放入本战役只写引用。同名地图集冲突、选目标集都在原地展开，不弹新窗。
import { computed, onMounted, reactive, ref } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { PickGroup } from '../../../stores/map-pick'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Segmented from '../../kit/Segmented.vue'
import MapShelfRow from './MapShelfRow.vue'
import { reportError } from '../actions'
import { exportPage, hiddenPage, transferPage } from './actions'
import { manageExpand } from './manage-state'

defineProps<{ embedded?: boolean }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const loading = ref(true)
const busy = ref(false)
onMounted(async () => { try { await map.loadCatalog(); await lib.loadHolderCounts() } catch (e) { reportError(e, '读地图库没成功') } finally { loading.value = false } })
const run = async (what: string, fn: () => Promise<unknown>): Promise<boolean> => { busy.value = true; try { await fn(); return true } catch (e) { reportError(e, what); return false } finally { busy.value = false } }

const query = ref('')
const onlyNew = ref(false)
const q = computed(() => query.value.trim().toLowerCase())
const ORDER = [{ value: 'manual', label: '手动' }, { value: 'name', label: '按名称' }]
const order = ref('manual')
const keyOf = (g: PickGroup) => g.atlas ?? '__loose__'
const groups = computed(() => {
  const list = map.catalog.map((g) => ({ ...g, shown: g.items.filter((i) => (!onlyNew.value || !i.used) && (!q.value || i.scene.name.toLowerCase().includes(q.value) || g.name.toLowerCase().includes(q.value))) }))
    .filter((g) => !q.value && !onlyNew.value ? true : g.shown.length)
  return order.value === 'name' ? [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh')) : list
})
const closed = reactive(new Set<string>())
const hiddenCount = computed(() => lib.bases.length - lib.shownBases.length)

// ───────── 互斥：展开的图 / 新建集 / 编辑集 / 冲突二选一 / 移除集 ─────────
const openRow = ref<string | null>(manageExpand.value)
manageExpand.value = null
const form = ref<{ mode: 'new' | 'edit'; id: string | null; name: string; description: string } | null>(null)
const clashOpen = ref<string | null>(null)
const clashMode = ref<'merge' | 'new'>('merge')
const removing = ref<string | null>(null)
function closePanels(): void { form.value = null; clashOpen.value = null; removing.value = null }
function toggleRow(id: string): void { closePanels(); openRow.value = openRow.value === id ? null : id }
function startNew(): void { closePanels(); openRow.value = null; form.value = { mode: 'new', id: null, name: '', description: '' } }
function startEdit(g: PickGroup): void { closePanels(); openRow.value = null; const f = map.shelfAtlases.find((a) => a._id === g.atlas); form.value = { mode: 'edit', id: g.atlas, name: g.name, description: f?.description ?? '' } }
async function saveForm(): Promise<void> {
  const f = form.value
  if (!f || !f.name.trim()) return
  const ok = await run(f.mode === 'new' ? '新建书架地图集没成功' : '保存地图集没成功', async () => {
    if (f.mode === 'new') await map.shelfCreateAtlas(f.name, f.description)
    else if (f.id) await map.shelfEditAtlas(f.id, { name: f.name, description: f.description })
  })
  if (ok) { toast.success(f.mode === 'new' ? `已在书架新建地图集「${f.name.trim()}」` : '已保存'); form.value = null }
}
const missingIn = (g: PickGroup) => g.items.filter((i) => !i.used).length
async function addAtlas(g: PickGroup, confirmed = false): Promise<void> {
  if (g.clash && !confirmed) { closePanels(); clashOpen.value = keyOf(g); clashMode.value = 'merge'; return }
  await run('放入本战役没成功', async () => {
    const added = await map.addAtlas(g, g.clash ? clashMode.value : 'merge')
    toast.success(added.length ? `已放入本战役 ${added.length} 张图（只存引用，记得保存存档）` : '这个地图集的图都已经在本战役里了')
    clashOpen.value = null
  })
}
const ATLAS_MENU = computed(() => {
  const off = map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}
  return [{ key: 'edit', label: '编辑名称与简介', ...off }, { key: 'export', label: '导出地图集…' }, { key: 'remove', label: '移除地图集…', danger: true, sep: true, ...off }]
})
function onAtlasMenu(g: PickGroup, key: string): void {
  if (key === 'edit') startEdit(g)
  else if (key === 'export' && g.atlas) exportPage({ side: 'shelf', atlas: g.atlas })
  else if (key === 'remove') { closePanels(); openRow.value = null; removing.value = keyOf(g) }
}
async function removeAtlas(g: PickGroup): Promise<void> {
  if (!g.atlas) return
  const ok = await run('移除地图集没成功', () => map.shelfRemoveAtlas(g.atlas!, null))
  if (ok) { toast.success(`已移除书架地图集「${g.name}」，里面的图移到了「未归类」`); removing.value = null }
}
// 书架地图集手动排序：集头 ⋮⋮ 拖动
const drag = ref<string | null>(null)
function dropOn(g: PickGroup): void {
  const d = drag.value
  drag.value = null
  if (!d || !g.atlas || d === g.atlas || order.value !== 'manual') return
  const ids = map.shelfAtlases.map((a) => a._id).filter((id) => id !== d)
  ids.splice(ids.indexOf(g.atlas), 0, d)
  void run('书架地图集排序没成功', () => map.shelfOrder(ids))
}
</script>

<template>
  <div class="map-atlas map-manage__view" data-testid="map-manage-shelf">
    <div class="map-atlas__bar">
      <input v-model="query" class="map-input map-atlas__search" type="search" placeholder="搜索书架地图集或地图名…" aria-label="搜索书架地图集或地图名" data-testid="map-shelf-search">
      <Segmented v-model="order" :options="ORDER" label="书架地图集顺序" />
      <Checkbox v-if="map.inCampaign" v-model="onlyNew" data-testid="map-shelf-only-new">仅看未加入</Checkbox>
      <button v-if="hiddenCount > 0" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-shelf-hidden" @click="hiddenPage()">已隐藏 ({{ hiddenCount }})</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-shelf-new" @click="startNew"><Icon name="plus" :size="14" /> 建集</button>
    </div>
    <div v-if="form?.mode === 'new'" class="map-atlas__form" data-testid="map-shelf-form">
      <label class="map-form__row"><span class="map-form__label">名称</span><input v-model="form.name" class="map-input" type="text" maxlength="60" data-testid="map-shelf-form-name"></label>
      <label class="map-form__row"><span class="map-form__label">简介（可不填）</span><input v-model="form.description" class="map-input" type="text" maxlength="200"></label>
      <div class="map-actions"><button class="trpg-btn" type="button" @click="form = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!form.name.trim() || busy" data-testid="map-shelf-form-save" @click="saveForm">新建</button></div>
    </div>
    <div class="map-atlas__list">
      <div v-if="loading" class="map-empty-note"><span class="trpg-spinner" aria-hidden="true" /> 正在读地图库…</div>
      <section v-for="g in groups" :key="keyOf(g)" class="map-atlas__group" data-testid="map-shelf-group" @dragover.prevent @drop.prevent="dropOn(g)">
        <header class="map-atlas__head">
          <span v-if="g.atlas" class="map-atlas__grip" :draggable="order === 'manual' && !map.readOnly" aria-hidden="true" :title="order === 'manual' ? '拖动调整顺序' : '按名称排序时不能拖'" @dragstart="drag = g.atlas" @dragend="drag = null"><Icon name="dots-six-vertical" :size="14" /></span>
          <button class="map-row__twist" type="button" :aria-label="closed.has(keyOf(g)) ? '展开' : '收起'" :aria-expanded="!closed.has(keyOf(g))" @click="closed.has(keyOf(g)) ? closed.delete(keyOf(g)) : closed.add(keyOf(g))"><Icon :name="closed.has(keyOf(g)) ? 'caret-right' : 'caret-down'" :size="14" /></button>
          <span class="map-atlas__name">{{ g.name }}</span>
          <span class="map-atlas__facts">{{ g.items.length }} 张图</span>
          <span class="map-atlas__acts">
            <button v-if="map.inCampaign" class="trpg-btn trpg-btn--small" type="button" :disabled="busy || map.readOnly || !missingIn(g)" data-testid="map-shelf-add-atlas" @click="addAtlas(g)">整集放入本战役</button>
            <MoreMenu v-if="g.atlas" :label="g.name" :items="ATLAS_MENU" testid="map-shelf-atlas-more" @select="(k: string) => onAtlasMenu(g, k)" />
          </span>
        </header>
        <div v-if="form?.mode === 'edit' && form.id === g.atlas" class="map-atlas__form" data-testid="map-shelf-form">
          <label class="map-form__row"><span class="map-form__label">名称</span><input v-model="form.name" class="map-input" type="text" maxlength="60" data-testid="map-shelf-form-name"></label>
          <label class="map-form__row"><span class="map-form__label">简介（可不填）</span><input v-model="form.description" class="map-input" type="text" maxlength="200"></label>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="form = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!form.name.trim() || busy" data-testid="map-shelf-form-save" @click="saveForm">保存</button></div>
        </div>
        <div v-if="clashOpen === keyOf(g) && g.clash" class="map-atlas__warn" data-testid="map-shelf-clash">
          <label class="map-radio"><input v-model="clashMode" type="radio" value="merge" data-testid="map-shelf-merge"> 合并进本战役的「{{ g.clash.name }}」：已存在的图保持原样跳过，仅补入缺少的 {{ missingIn(g) }} 张图（推荐）</label>
          <label class="map-radio"><input v-model="clashMode" type="radio" value="new" data-testid="map-shelf-new-atlas"> 在本战役新建独立地图集「{{ map.nextAtlasName(g.name) }}」并放入全部 {{ g.items.length }} 张图</label>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="clashOpen = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-shelf-clash-ok" @click="addAtlas(g, true)">放入</button></div>
        </div>
        <div v-if="removing === keyOf(g)" class="map-atlas__warn" role="alert" data-testid="map-shelf-remove-atlas">
          <span>移除书架地图集「{{ g.name }}」？里面的 {{ g.items.length }} 张图不会删，会移到「未归类」。</span>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="removing = null">取消</button><button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy" data-testid="map-shelf-remove-atlas-ok" @click="removeAtlas(g)">移除地图集</button></div>
        </div>
        <ul v-if="!closed.has(keyOf(g))" class="map-atlas__rows">
          <MapShelfRow v-for="i in g.shown" :key="i.map" :item="i" :group="g" :open="openRow === i.map" @toggle="toggleRow(i.map)" />
          <li v-if="!g.shown.length" class="map-empty-note">这个地图集里还没有地图</li>
        </ul>
      </section>
      <div v-if="!loading && !groups.length" class="map-empty-note">{{ q || onlyNew ? '没有找到' : '地图库书架里还没有地图：点下面的「导入到书架」，或在战役里把地图存入书架' }}</div>
    </div>
    <footer class="map-atlas__foot">
      <span class="map-pos__hint">书架用于跨战役储存与分发，编辑地图请在战役画布中进行。</span>
      <span class="map-atlas__acts">
        <button class="trpg-btn" type="button" :disabled="map.readOnly" data-testid="map-shelf-import" @click="transferPage('file', true)"><Icon name="upload-simple" :size="14" /> 导入到书架…</button>
        <button v-if="!embedded" class="trpg-btn" type="button" @click="modal.close(true)">关闭</button>
      </span>
    </footer>
  </div>
</template>
