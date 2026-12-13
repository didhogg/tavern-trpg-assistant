<script setup lang="ts">
// 地图管理 · [本战役地图]（设计稿 §8.2.1）：本战役的地图集 + 地图，单栏手风琴。搜索、排序、折叠、拖动、新建集、编辑、移至、移出集照原地图集管理（骨架 §7.3.2）。
//   同一时间最多展开一张图或一个内联表单（BUG-3）；只有一个 [+ 新建集] 入口。计算都在 stores/map.ts 与 core/map/atlas.ts。
import { computed, reactive, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { FolderData, SceneData } from '../../../core/map/data'
import { buildTree, descendantsOf, flattenTree } from '../../../core/map/tree'
import Icon from '../../kit/Icon.vue'
import MoreMenu from '../../kit/MoreMenu.vue'
import Segmented from '../../kit/Segmented.vue'
import SelectField from '../../kit/SelectField.vue'
import MapManageSceneRow from './MapManageSceneRow.vue'
import { reportError } from '../actions'
import { exportPage, migrationPage, pushPage, transferPage } from './actions'
import { manageExpand, manageMove } from './manage-state'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
const run = async (what: string, fn: () => Promise<unknown>): Promise<boolean> => { busy.value = true; try { await fn(); return true } catch (e) { reportError(e, what); return false } finally { busy.value = false } }

// ───────── 搜索 / 排序 / 折叠 ─────────
const query = ref('')
const q = computed(() => query.value.trim().toLowerCase())
const hit = (s: SceneData) => !!q.value && s.name.toLowerCase().includes(q.value)
const ORDER = [{ value: 'manual', label: '手动' }, { value: 'name', label: '按名称' }]
const order = computed({ get: () => map.local?.atlasOrder ?? 'manual', set: (v: string) => map.setAtlasOrder(v === 'name' ? 'name' : 'manual') })
const openSet = reactive(new Set<string>(map.atlasId ? [map.atlasId] : []))
const LOOSE = '__loose__'
interface Group { id: string | null; key: string; folder: FolderData | null; rows: Array<{ scene: SceneData; depth: number; kids: number }>; matched: boolean }
function rowsOf(id: string | null) {
  const list = map.scenes.filter((s) => map.atlasOf(s) === id)
  return flattenTree(buildTree(list)).map((r) => ({ ...r, kids: descendantsOf(list, r.scene._id).size }))
}
const groups = computed<Group[]>(() => {
  const out: Group[] = map.atlasesShown.map((f) => { const rows = rowsOf(f._id); return { id: f._id, key: f._id, folder: f, rows, matched: !!q.value && (f.name.toLowerCase().includes(q.value) || rows.some((r) => hit(r.scene))) } })
  if (map.loose.length) { const rows = rowsOf(null); out.push({ id: null, key: LOOSE, folder: null, rows, matched: !!q.value && rows.some((r) => hit(r.scene)) }) }
  return q.value ? out.filter((g) => g.matched) : out
})
const isOpen = (g: Group) => (q.value ? g.matched : g.id === null || openSet.has(g.key))
function toggle(g: Group): void { if (openSet.has(g.key)) openSet.delete(g.key); else openSet.add(g.key) }
const allOpen = computed(() => groups.value.every((g) => isOpen(g)))
function toggleAll(): void { if (allOpen.value) openSet.clear(); else for (const g of groups.value) openSet.add(g.key) }
const partyAtlasId = computed(() => map.partyAtlas?._id ?? null)

// ───────── 互斥：展开的图 / 新建集 / 编辑集 / 移出集 / 移至 ─────────
const openRow = ref<string | null>(null)
const form = ref<{ mode: 'new' | 'edit'; id: string | null; name: string; description: string } | null>(null)
const deleting = ref<{ id: string; mode: 'move' | 'all'; target: string } | null>(null)
const moving = ref<{ id: string; target: string; withChildren: boolean } | null>(null)
function closePanels(): void { form.value = null; deleting.value = null; moving.value = null }
function toggleRow(id: string): void { closePanels(); openRow.value = openRow.value === id ? null : id }

function startNew(): void { closePanels(); openRow.value = null; form.value = { mode: 'new', id: null, name: '', description: '' } }
function startEdit(f: FolderData): void { closePanels(); openRow.value = null; form.value = { mode: 'edit', id: f._id, name: f.name, description: f.description ?? '' } }
async function saveForm(): Promise<void> {
  const f = form.value
  if (!f || !f.name.trim()) return
  const ok = await run(f.mode === 'new' ? '新建地图集没成功' : '保存地图集没成功', async () => {
    if (f.mode === 'new') { const id = await map.createAtlas(f.name, f.description); openSet.add(id) }
    else if (f.id) await map.editAtlas(f.id, { name: f.name, description: f.description })
  })
  if (ok) { toast.push('success', f.mode === 'new' ? `已新建地图集「${f.name.trim()}」` : '已保存'); form.value = null }
}
function loadAtlas(id: string): void { map.loadAtlas(id); modal.close(true) }

const otherAtlases = (fromId: string | null) => map.atlasList.filter((a) => a._id !== fromId).map((a) => ({ value: a._id, label: a.name }))
function startMove(s: SceneData, target?: string): void {
  const options = otherAtlases(map.atlasOf(s))
  if (!options.length) { toast.push('info', '没有别的地图集可以移，先新建一个'); return }
  closePanels(); openRow.value = s._id
  moving.value = { id: s._id, target: target ?? options[0]!.value, withChildren: true }
}
async function doMove(): Promise<void> {
  const m = moving.value
  if (!m) return
  const name = map.scenes.find((s) => s._id === m.id)?.name ?? ''
  const ok = await run('移到别的地图集没成功', () => map.moveToAtlas(m.id, m.target, m.withChildren))
  if (ok) { toast.push('success', `已把「${name}」移到「${map.atlasName(m.target)}」`); openSet.add(m.target); moving.value = null }
}

// ───────── 拖动：集头 ⋮⋮ 排序（手动时）；图行拖到别的集头 = 移至 ─────────
const drag = ref<{ kind: 'atlas' | 'scene'; id: string } | null>(null)
const over = ref<string | null>(null)
function dropOnAtlas(target: FolderData): void {
  const d = drag.value
  drag.value = null; over.value = null
  if (!d) return
  if (d.kind === 'scene') {
    const s = map.scenes.find((x) => x._id === d.id)
    if (!s || map.atlasOf(s) === target._id) return
    if (descendantsOf(map.scenes.filter((x) => map.atlasOf(x) === map.atlasOf(s)), s._id).size) { startMove(s, target._id); return }
    void run('移到别的地图集没成功', () => map.moveToAtlas(s._id, target._id, false)).then((ok) => { if (ok) toast.push('success', `已把「${s.name}」移到「${target.name}」`) })
    return
  }
  if (order.value !== 'manual' || d.id === target._id) return
  const ids = map.atlasList.map((a) => a._id).filter((id) => id !== d.id)
  ids.splice(ids.indexOf(target._id), 0, d.id)
  void run('地图集排序没成功', () => map.orderAtlases(ids))
}

// ───────── 从本战役移出地图集（原地确认区，绝不删书架上的地图） ─────────
function startDelete(f: FolderData): void {
  const others = otherAtlases(f._id)
  closePanels(); openRow.value = null
  deleting.value = { id: f._id, mode: others.length ? 'move' : 'all', target: others[0]?.value ?? '' }
}
const delImpact = computed(() => (deleting.value ? map.atlasDeleteImpact(deleting.value.id) : null))
async function doDelete(): Promise<void> {
  const d = deleting.value, impact = delImpact.value
  if (!d || !impact) return
  if (impact.scenes.length && d.mode === 'move' && !d.target) return
  const ok = await run('移出地图集没成功', () => map.removeAtlas(d.id, impact.scenes.length && d.mode === 'move' ? d.target : null))
  if (ok) { toast.push('success', `已从本战役移出地图集「${impact.atlas.name}」`); deleting.value = null }
}
const ATLAS_MENU = computed(() => {
  const off = map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}
  return [{ key: 'edit', label: '编辑名称与简介', ...off }, { key: 'push', label: '将整集存入书架…', ...off }, { key: 'export', label: '导出地图集…' }, { key: 'delete', label: '从本战役移出地图集…', danger: true, sep: true, ...off }]
})
function onAtlasMenu(f: FolderData, key: string): void {
  if (key === 'edit') startEdit(f)
  else if (key === 'push') pushPage({ atlas: f._id })
  else if (key === 'export') exportPage({ side: 'campaign', atlas: f._id })
  else if (key === 'delete') startDelete(f)
}
async function adoptLoose(): Promise<void> {
  const list = [...map.loose]
  await run('转为新地图集没成功', async () => {
    const id = await map.createAtlas('未归类的地图')
    const tops = new Set(buildTree(list).map((n) => n.scene._id))
    for (const s of list) if (tops.has(s._id)) await map.moveToAtlas(s._id, id, true)
    openSet.add(id)
  })
}
// 从左栏 [⋯]「版本与存到书架…」打开：展开那一张，它所在的集也展开
watch(manageExpand, (id) => {
  if (!id) return
  const s = map.scenes.find((x) => x._id === id)
  if (s) { const a = map.atlasOf(s); if (a) openSet.add(a); closePanels(); openRow.value = id; if (manageMove.value) startMove(s) }
  manageExpand.value = null
  manageMove.value = false
}, { immediate: true })
</script>

<template>
  <div class="map-atlas map-manage__view" data-testid="map-manage-campaign">
    <div v-if="map.legacy.length" class="map-hint-bar" data-testid="map-manage-legacy">
      <Icon name="info" :size="14" /><span>本战役有 {{ map.legacy.length }} 张旧版内嵌地图尚未存入书架（跨战役暂不可复用）</span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-manage-legacy-open" @click="migrationPage()">批量存入书架预览…</button>
    </div>
    <div class="map-atlas__bar">
      <input v-model="query" class="map-input map-atlas__search" type="search" placeholder="搜索本战役地图集或地图名…" aria-label="搜索本战役地图集或地图名" data-testid="map-atlas-search">
      <Segmented v-model="order" :options="ORDER" label="地图集顺序" />
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-atlas-fold" @click="toggleAll">{{ allOpen ? '全部折叠' : '全部展开' }}</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly" data-testid="map-atlas-new" @click="startNew"><Icon name="plus" :size="14" /> 新建集</button>
    </div>
    <div v-if="form?.mode === 'new'" class="map-atlas__form" data-testid="map-atlas-form">
      <label class="map-form__row"><span class="map-form__label">名称</span><input v-model="form.name" class="map-input" type="text" maxlength="60" placeholder="例：位面·深渊" data-testid="map-atlas-form-name"></label>
      <label class="map-form__row"><span class="map-form__label">简介（可不填）</span><input v-model="form.description" class="map-input" type="text" maxlength="200"></label>
      <div class="map-actions"><button class="trpg-btn" type="button" @click="form = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!form.name.trim() || busy" data-testid="map-atlas-form-save" @click="saveForm">新建</button></div>
    </div>

    <div class="map-atlas__list">
      <section
        v-for="g in groups" :key="g.key" class="map-atlas__group" :data-atlas="g.id ?? 'loose'" :data-current="g.id !== null && g.id === map.atlasId" :data-over="over === g.key"
        :data-testid="g.id === null ? 'map-atlas-loose' : 'map-atlas-group'" @dragover.prevent="g.folder && (over = g.key)" @dragleave="over = null" @drop.prevent="g.folder && dropOnAtlas(g.folder)">
        <header class="map-atlas__head">
          <span v-if="g.folder" class="map-atlas__grip" :draggable="order === 'manual' && !map.readOnly" aria-hidden="true" :title="order === 'manual' ? '拖动调整顺序' : '按名称排序时不能拖'" @dragstart="drag = { kind: 'atlas', id: g.folder._id }" @dragend="drag = null; over = null"><Icon name="dots-six-vertical" :size="14" /></span>
          <button class="map-row__twist" type="button" :aria-label="isOpen(g) ? '收起' : '展开'" :aria-expanded="isOpen(g)" @click="toggle(g)"><Icon :name="isOpen(g) ? 'caret-down' : 'caret-right'" :size="14" /></button>
          <span class="map-atlas__name">{{ g.folder?.name ?? '未归类' }}</span>
          <span class="map-atlas__facts">{{ g.rows.length }} 张图<template v-if="g.id !== null && g.id === map.atlasId"> · 当前</template><template v-if="g.id !== null && g.id === partyAtlasId"> · 队伍在此</template></span>
          <span class="map-atlas__acts">
            <template v-if="g.folder">
              <button v-if="g.id !== map.atlasId" class="trpg-btn trpg-btn--small" type="button" data-testid="map-atlas-load" @click="loadAtlas(g.folder._id)">切换本集</button>
              <MoreMenu :label="g.folder.name" :items="ATLAS_MENU" testid="map-atlas-more" @select="(k: string) => onAtlasMenu(g.folder!, k)" />
            </template>
            <button v-else class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly || busy" data-testid="map-atlas-adopt" @click="adoptLoose">转为新地图集</button>
          </span>
        </header>
        <p v-if="g.folder?.description" class="map-atlas__desc">{{ g.folder.description }}</p>
        <div v-if="form?.mode === 'edit' && g.folder && form.id === g.folder._id" class="map-atlas__form" data-testid="map-atlas-form">
          <label class="map-form__row"><span class="map-form__label">名称</span><input v-model="form.name" class="map-input" type="text" maxlength="60" data-testid="map-atlas-form-name"></label>
          <label class="map-form__row"><span class="map-form__label">简介（可不填）</span><input v-model="form.description" class="map-input" type="text" maxlength="200"></label>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="form = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!form.name.trim() || busy" data-testid="map-atlas-form-save" @click="saveForm">保存</button></div>
        </div>
        <div v-if="deleting && g.folder && deleting.id === g.folder._id && delImpact" class="map-atlas__warn" role="alert" data-testid="map-atlas-delete">
          <span v-if="!delImpact.scenes.length">从本战役移出空地图集「{{ g.folder.name }}」？</span>
          <template v-else>
            <label class="map-radio"><input v-model="deleting.mode" type="radio" value="move" :disabled="!otherAtlases(g.folder._id).length"> 只移出地图集，把里面的 {{ delImpact.scenes.length }} 张地图移到：</label>
            <div v-if="otherAtlases(g.folder._id).length" class="map-atlas__indent"><SelectField v-model="deleting.target" :options="otherAtlases(g.folder._id)" label="移到哪个地图集" data-testid="map-atlas-delete-target" /></div>
            <label class="map-radio map-atlas__danger"><input v-model="deleting.mode" type="radio" value="all" data-testid="map-atlas-delete-all"> 连同里面的 {{ delImpact.scenes.length }} 张地图一起从本战役移出（书架上的地图不删）</label>
            <div v-if="deleting.mode === 'all'" class="map-atlas__indent map-error">独立笔记保留<template v-if="delImpact.clearsPositions.length">；队伍在这批地图里，移出后位置清空</template></div>
          </template>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="deleting = null">取消</button><button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy || (!!delImpact.scenes.length && deleting.mode === 'move' && !deleting.target)" data-testid="map-atlas-delete-ok" @click="doDelete">确认移出</button></div>
        </div>
        <ul v-if="isOpen(g)" class="map-atlas__rows">
          <MapManageSceneRow
            v-for="r in g.rows" :key="r.scene._id" :scene="r.scene" :depth="r.depth" :kids="r.kids" :open="openRow === r.scene._id" :busy="busy"
            :moving="moving && moving.id === r.scene._id ? moving : null" :draggable="!map.readOnly" :data-hit="hit(r.scene) || undefined"
            @dragstart="drag = { kind: 'scene', id: r.scene._id }" @dragend="drag = null; over = null"
            @toggle="toggleRow(r.scene._id)" @move="startMove(r.scene)" @move-cancel="moving = null" @move-ok="doMove" @move-set="(v) => moving && (moving = { ...moving, ...v })" />
          <li v-if="!g.rows.length" class="map-empty-note">这个地图集里还没有地图</li>
        </ul>
      </section>
      <div v-if="!groups.length" class="map-empty-note">{{ q ? '没有找到' : '还没有地图集' }}</div>
    </div>
    <footer class="map-atlas__foot">
      <span class="map-pos__hint">移出地图不删书架上的地图与独立笔记。</span>
      <span class="map-atlas__acts">
        <button class="trpg-btn" type="button" :disabled="map.readOnly" data-testid="map-manage-import" @click="transferPage('file')"><Icon name="upload-simple" :size="14" /> 导入 / 从其他战役同步…</button>
        <button class="trpg-btn" type="button" data-testid="map-manage-close" @click="modal.close(true)">关闭</button>
      </span>
    </footer>
  </div>
</template>
