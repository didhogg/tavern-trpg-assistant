<script setup lang="ts">
// 地图集管理（骨架 §7.3.2；执行文档 P8-U2a补_地图集 §3-4）：主参 FVTT 场景目录 + 文件夹（搜索、排序、折叠、拖动、两种删除），
// 辅参 tavern-map 地图包管理（缩略图 + 摘要、原位展开编辑 / 删除确认，不叠第二层弹窗）。计算都在 stores/map.ts 与 core/map/atlas.ts。
// P8-L1 L-A（设计稿 §8.2.2）：同一页按空间分成「本战役地图管理」「全局地图库管理」两套说明、灰标、每行版本字、底部按钮；本战役里不放任何 [编辑底本]。
import { computed, reactive, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import type { FolderData, SceneData } from '../../core/map/data'
import { sceneFacts } from './facts'
import { buildTree, descendantsOf, flattenTree } from '../../core/map/tree'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import Segmented from '../kit/Segmented.vue'
import SelectField from '../kit/SelectField.vue'
import MapThumb from './MapThumb.vue'
import { confirmDelete, openImport, openSettings, reportError } from './actions'
import { useMapLibraryStore } from '../../stores/map-library'
import { openLibraryPicker, soon, soonItem } from './library/actions'

const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
const lib = useMapLibraryStore()
const inLib = computed(() => map.space === 'library')
if (inLib.value) void lib.refreshBases().then(() => lib.loadHolderCounts()).catch((e: unknown) => console.error('[trpg-assistant] 读底本引用数失败', e))
const ORIGIN = { library: '引自地图库', mixed: '含本分支新建', branch: '仅本分支' } as const
const originText = (g: { rows: Array<{ scene: SceneData }> }) => { const o = map.originOf(g.rows.map((r) => r.scene._id)); return o ? ORIGIN[o] : null }
/** 每行的版本字：本战役 = 底本 v1 / v1 已改 3 / v1→有 v2 / 本分支新建；地图库 = v2 · 3 存档引用 / 未发布。 */
function verText(s: SceneData): string {
  const m = map.sceneMark(s._id)
  if (inLib.value) return m.kind === 'new' ? '未发布' : `v${m.seq ?? '?'}${m.changes ? ` · 草稿改 ${m.changes}` : ''} · ${lib.holderCounts.get(m.map!) ?? '…'} 存档引用`
  if (m.kind === 'new') return '本分支新建'
  return `${m.kind === 'changed' ? `v${m.seq ?? '?'} 已改 ${m.changes}` : `底本 v${m.seq ?? '?'}`}${m.newer ? ` → 有 v${m.newer.seq}` : ''}`
}
/** 行尾删除：本战役的底本图 = 从本战役移出；地图库里发布过的 = 隐藏 / 删除（L-B）。 */
function onRowDelete(s: SceneData): void {
  if (inLib.value && map.sceneMark(s._id).kind !== 'new') { soon('从地图库隐藏 / 删除', 'L-B'); return }
  void confirmDelete(s._id)
}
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
const groups = computed<Group[]>(() => {
  const out: Group[] = map.atlasesShown.map((f) => {
    const rows = rowsFromStore(f._id)
    return { id: f._id, key: f._id, folder: f, rows, matched: !!q.value && (f.name.toLowerCase().includes(q.value) || rows.some((r) => hit(r.scene))) }
  })
  if (map.loose.length) { const rows = rowsFromStore(null); out.push({ id: null, key: LOOSE, folder: null, rows, matched: !!q.value && rows.some((r) => hit(r.scene)) }) }
  return q.value ? out.filter((g) => g.matched) : out
})
function rowsFromStore(id: string | null) {
  const list = map.scenes.filter((s) => map.atlasOf(s) === id)
  return flattenTree(buildTree(list)).map((r) => ({ ...r, kids: descendantsOf(list, r.scene._id).size }))
}
const isOpen = (g: Group) => (q.value ? g.matched : g.id === null || openSet.has(g.key))
function toggle(g: Group): void { if (openSet.has(g.key)) openSet.delete(g.key); else openSet.add(g.key) }
const allOpen = computed(() => groups.value.every((g) => isOpen(g)))
function toggleAll(): void { if (allOpen.value) openSet.clear(); else for (const g of groups.value) openSet.add(g.key) }

// ───────── 摘要 ─────────
const partyAtlasId = computed(() => map.partyAtlas?._id ?? null)
const countText = (g: Group) => `${g.rows.length} 张图`
const facts = (r: { scene: SceneData; depth: number }): string => sceneFacts(r.scene, r.depth)

// ───────── 新建 / 编辑（原位表单） ─────────
const form = ref<{ mode: 'new' | 'edit'; id: string | null; name: string; description: string } | null>(null)
/** 新建、编辑、删除、移至 同一时间只展开一个（BUG-3：以前编辑和删除会叠在一起）。 */
function closePanels(): void { form.value = null; deleting.value = null; moving.value = null }
function startNew(): void { closePanels(); form.value = { mode: 'new', id: null, name: '', description: '' } }
function startEdit(f: FolderData): void { closePanels(); form.value = { mode: 'edit', id: f._id, name: f.name, description: f.description ?? '' } }
async function saveForm(): Promise<void> {
  const f = form.value
  if (!f || !f.name.trim()) return
  const ok = await run(f.mode === 'new' ? '新建地图集没成功' : '保存地图集没成功', async () => {
    if (f.mode === 'new') { const id = await map.createAtlas(f.name, f.description); openSet.add(id) }
    else if (f.id) await map.editAtlas(f.id, { name: f.name, description: f.description })
  })
  if (ok) { toast.push('success', f.mode === 'new' ? `已新建地图集「${f.name.trim()}」` : '已保存'); form.value = null }
}

// ───────── 加载 ─────────
function loadAtlas(id: string): void { map.loadAtlas(id); modal.close(true) }
function loadScene(id: string): void { map.open(id); modal.close(true) }

// ───────── 移至（原位：目标集 + 有子图时二选一） ─────────
const moving = ref<{ id: string; target: string; withChildren: boolean } | null>(null)
const otherAtlases = (fromId: string | null) => map.atlasList.filter((a) => a._id !== fromId).map((a) => ({ value: a._id, label: a.name }))
function startMove(r: { scene: SceneData }, target?: string): void {
  const from = map.atlasOf(r.scene)
  const options = otherAtlases(from)
  if (!options.length) { toast.push('info', '没有别的地图集可以移，先新建一个'); return }
  closePanels()
  moving.value = { id: r.scene._id, target: target ?? options[0].value, withChildren: true }
}
async function doMove(): Promise<void> {
  const m = moving.value
  if (!m) return
  const name = map.scenes.find((s) => s._id === m.id)?.name ?? ''
  const ok = await run('移到别的地图集没成功', () => map.moveToAtlas(m.id, m.target, m.withChildren))
  if (ok) { toast.push('success', `已把「${name}」移到「${map.atlasName(m.target)}」`); openSet.add(m.target); moving.value = null }
}

// ───────── 拖动：集头 ≡ 排序（手动时）；图行拖到别的集头 = 移至 ─────────
const drag = ref<{ kind: 'atlas' | 'scene'; id: string } | null>(null)
const over = ref<string | null>(null)
function dropOnAtlas(target: FolderData): void {
  const d = drag.value
  drag.value = null; over.value = null
  if (!d) return
  if (d.kind === 'scene') {
    const s = map.scenes.find((x) => x._id === d.id)
    if (!s || map.atlasOf(s) === target._id) return
    const kids = descendantsOf(map.scenes.filter((x) => map.atlasOf(x) === map.atlasOf(s)), s._id).size
    if (kids) { startMove({ scene: s }, target._id); return }
    void run('移到别的地图集没成功', () => map.moveToAtlas(s._id, target._id, false)).then((ok) => { if (ok) toast.push('success', `已把「${s.name}」移到「${target.name}」`) })
    return
  }
  if (order.value !== 'manual' || d.id === target._id) return
  const ids = map.atlasList.map((a) => a._id).filter((id) => id !== d.id)
  ids.splice(ids.indexOf(target._id), 0, d.id)
  void run('地图集排序没成功', () => map.orderAtlases(ids))
}

// ───────── 删除地图集（原位警示块） ─────────
const deleting = ref<{ id: string; mode: 'move' | 'all'; target: string } | null>(null)
function startDelete(f: FolderData): void {
  const others = otherAtlases(f._id)
  closePanels()
  deleting.value = { id: f._id, mode: others.length ? 'move' : 'all', target: others[0]?.value ?? '' }
}
const delImpact = computed(() => (deleting.value ? map.atlasDeleteImpact(deleting.value.id) : null))
async function doDelete(): Promise<void> {
  const d = deleting.value
  const impact = delImpact.value
  if (!d || !impact) return
  const moveTo = impact.scenes.length && d.mode === 'move' ? d.target : null
  if (impact.scenes.length && d.mode === 'move' && !d.target) return
  const ok = await run('删除地图集没成功', () => map.removeAtlas(d.id, moveTo))
  if (ok) { toast.push('success', `已删除地图集「${impact.atlas.name}」`); deleting.value = null }
}
function atlasMenu(g?: { rows: Array<{ scene: SceneData }> }) {
  const off = map.readOnly ? { disabled: true, reason: '另一个窗口在改' } : {}
  const later = inLib.value ? [] : [{ ...soonItem('push', '将整集存回全局地图内…', 'L-B'), sep: true }, soonItem('export', '导出本集战役数据…', 'L-C')]
  return [{ key: 'import', label: '在此集新建 / 导入地图…', ...off }, ...later, { key: 'delete', label: !inLib.value && g && map.originOf(g.rows.map((r) => r.scene._id)) !== 'branch' && g.rows.length ? '从本战役移出地图集…' : '删除此地图集…', danger: true, sep: true, ...off }]
}
function onAtlasMenu(f: FolderData, key: string): void {
  if (key === 'push') soon('将整集存回全局地图内', 'L-B')
  else if (key === 'export') soon('导出本集战役数据', 'L-C')
  else if (key === 'import') openImport({ atlas: f._id, title: `在「${f.name}」新建 / 导入地图`, push: true })
  else if (key === 'delete') startDelete(f)
}

// ───────── 未归类 → 转为新地图集 ─────────
async function adoptLoose(): Promise<void> {
  const list = [...map.loose]
  await run('转为新地图集没成功', async () => {
    const id = await map.createAtlas('未归类的地图')
    const tops = new Set(buildTree(list).map((n) => n.scene._id))
    for (const s of list) if (tops.has(s._id)) await map.moveToAtlas(s._id, id, true)
    openSet.add(id)
  })
}
</script>

<template>
  <div class="map-atlas" data-testid="map-atlas-page">
    <p class="map-atlas__lead" data-testid="map-atlas-lead">{{ inLib ? '所有战役共用的干净底本库。发布改动会生成新版本，不影响已引用旧版本的存档。' : '这里的改动只影响当前战役分支，不会修改全局地图库里的底本。' }}</p>
    <div class="map-atlas__bar">
      <input v-model="query" class="map-input map-atlas__search" type="search" placeholder="搜索地图集或地图名…" aria-label="搜索地图集或地图名" data-testid="map-atlas-search">
      <Segmented v-model="order" :options="ORDER" label="地图集顺序" />
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-atlas-fold" @click="toggleAll">{{ allOpen ? '全部折叠' : '全部展开' }}</button>
      <button v-if="inLib" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="将在 L-B 开放" data-testid="map-atlas-hidden" @click="soon('已隐藏的底本', 'L-B')">已隐藏 ({{ lib.bases.length - lib.shownBases.length }})</button>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="map.readOnly || map.editorPending" data-testid="map-atlas-new" @click="startNew"><Icon name="plus" :size="14" /> {{ inLib ? '新建全局地图集' : '新建空白集' }}</button>
      <button v-if="!inLib" class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="map.readOnly" data-testid="map-atlas-from-library" @click="openLibraryPicker(true)"><Icon name="books" :size="14" /> 从地图库添加</button>
    </div>

    <div v-if="form?.mode === 'new'" class="map-atlas__form" data-testid="map-atlas-form">
      <label class="map-form__row"><span class="map-form__label">名称</span><input v-model="form.name" class="map-input" type="text" maxlength="60" placeholder="例：位面·深渊" data-testid="map-atlas-form-name"></label>
      <label class="map-form__row"><span class="map-form__label">简介（可不填）</span><input v-model="form.description" class="map-input" type="text" maxlength="200"></label>
      <div class="map-actions"><button class="trpg-btn" type="button" @click="form = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!form.name.trim() || busy" data-testid="map-atlas-form-save" @click="saveForm">新建</button></div>
    </div>

    <div class="map-atlas__list">
      <section
        v-for="g in groups" :key="g.key" class="map-atlas__group" :data-atlas="g.id ?? 'loose'" :data-current="g.id !== null && g.id === map.atlasId" :data-over="over === g.key"
        :data-testid="g.id === null ? 'map-atlas-loose' : 'map-atlas-group'"
        @dragover.prevent="g.folder && (over = g.key)" @dragleave="over = null" @drop.prevent="g.folder && dropOnAtlas(g.folder)">
        <header class="map-atlas__head">
          <span
            v-if="g.folder" class="map-atlas__grip" :draggable="order === 'manual' && !map.readOnly" :aria-hidden="true" :title="order === 'manual' ? '拖动调整顺序' : '按名称排序时不能拖'"
            @dragstart="drag = { kind: 'atlas', id: g.folder._id }" @dragend="drag = null; over = null"><Icon name="dots-six-vertical" :size="14" /></span>
          <button class="map-row__twist" type="button" :aria-label="isOpen(g) ? '收起' : '展开'" :aria-expanded="isOpen(g)" @click="toggle(g)"><Icon :name="isOpen(g) ? 'caret-down' : 'caret-right'" :size="14" /></button>
          <span class="map-atlas__name">{{ g.folder?.name ?? '未归类' }}</span>
          <span v-if="!inLib && originText(g)" class="trpg-badge" data-testid="map-atlas-origin">{{ originText(g) }}</span>
          <span class="map-atlas__facts">{{ countText(g) }}<template v-if="g.id !== null && g.id === map.atlasId"> · 当前</template><template v-if="g.id !== null && g.id === partyAtlasId"> · 队伍在此</template><template v-if="!g.folder"> · 数据里找不到所属地图集</template></span>
          <span class="map-atlas__acts">
            <template v-if="g.folder">
              <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-atlas-load" @click="loadAtlas(g.folder._id)">加载地图集</button>
              <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-atlas-edit" @click="startEdit(g.folder)">编辑</button>
              <MoreMenu :label="g.folder.name" :items="atlasMenu(g)" testid="map-atlas-more" @select="(k: string) => onAtlasMenu(g.folder!, k)" />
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
          <template v-if="!delImpact.scenes.length">
            <span>删除空地图集「{{ g.folder.name }}」？</span>
          </template>
          <template v-else>
            <label class="map-radio"><input v-model="deleting.mode" type="radio" value="move" :disabled="!otherAtlases(g.folder._id).length"> 只删地图集，把里面的 {{ delImpact.scenes.length }} 张地图移到：</label>
            <div v-if="otherAtlases(g.folder._id).length" class="map-atlas__indent"><SelectField v-model="deleting.target" :options="otherAtlases(g.folder._id)" label="移到哪个地图集" data-testid="map-atlas-delete-target" /></div>
            <div v-else class="map-atlas__indent map-pos__hint">这是唯一的地图集：先新建一个目标地图集，或选下面的全部删除</div>
            <label class="map-radio map-atlas__danger"><input v-model="deleting.mode" type="radio" value="all" data-testid="map-atlas-delete-all"> 连同里面的 {{ delImpact.scenes.length }} 张地图一起{{ !inLib && map.originOf(delImpact.scenes.map((x) => x._id)) !== 'branch' ? '从本战役移出（地图库底本不删）' : '彻底删除' }}</label>
            <div v-if="deleting.mode === 'all'" class="map-atlas__indent map-error">独立笔记保留<template v-if="delImpact.clearsPositions.length">；队伍在这批地图里，删除后位置清空</template></div>
          </template>
          <div class="map-actions"><button class="trpg-btn" type="button" @click="deleting = null">取消</button><button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy || (!!delImpact.scenes.length && deleting.mode === 'move' && !deleting.target)" data-testid="map-atlas-delete-ok" @click="doDelete">确认删除</button></div>
        </div>

        <ul v-if="isOpen(g)" class="map-atlas__rows">
          <li v-for="r in g.rows" :key="r.scene._id">
            <div
              class="map-atlas__row" :data-scene="r.scene._id" :data-hit="hit(r.scene) || undefined" :draggable="!map.readOnly" data-testid="map-atlas-row"
              @dragstart="drag = { kind: 'scene', id: r.scene._id }" @dragend="drag = null; over = null">
              <MapThumb :scene="r.scene" />
              <span class="map-atlas__scene" :style="{ paddingLeft: `${r.depth * 14}px` }">{{ r.scene.name }}</span>
              <span class="map-atlas__facts">{{ facts(r) }} · <span data-testid="map-atlas-row-ver">{{ verText(r.scene) }}</span></span>
              <span class="map-atlas__acts">
                <button v-if="map.current?._id === r.scene._id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" disabled>当前</button>
                <button v-else class="trpg-btn trpg-btn--small" type="button" data-testid="map-atlas-row-load" @click="loadScene(r.scene._id)">加载</button>
                <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="map.readOnly" data-testid="map-atlas-row-move" @click="startMove(r)">移至</button>
                <button class="trpg-icon-btn" type="button" :aria-label="`${r.scene.name} 设置`" @click="openSettings(r.scene._id, true)"><Icon name="gear" :size="16" /></button>
                <button class="trpg-icon-btn" type="button" :aria-label="!inLib && map.sceneMark(r.scene._id).kind !== 'new' ? `从本战役移出 ${r.scene.name}` : `删除 ${r.scene.name}`" :disabled="map.readOnly" @click="onRowDelete(r.scene)"><Icon name="trash" :size="16" /></button>
              </span>
            </div>
            <div v-if="moving && moving.id === r.scene._id" class="map-atlas__warn map-atlas__move" data-testid="map-atlas-move">
              <div class="map-form__inline"><span>移到</span><SelectField v-model="moving.target" :options="otherAtlases(map.atlasOf(r.scene))" label="移到哪个地图集" data-testid="map-atlas-move-target" /></div>
              <template v-if="r.kids">
                <label class="map-radio"><input v-model="moving.withChildren" type="radio" :value="true"> 连同下属的 {{ r.kids }} 张子地图一起移过去（保留父子结构）</label>
                <label class="map-radio"><input v-model="moving.withChildren" type="radio" :value="false" data-testid="map-atlas-move-only"> 只移这一张（子图留在原集并上移一级）</label>
              </template>
              <div class="map-actions"><button class="trpg-btn" type="button" @click="moving = null">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="map-atlas-move-ok" @click="doMove">移过去</button></div>
            </div>
          </li>
          <li v-if="!g.rows.length" class="map-empty-note">这个地图集里还没有地图</li>
        </ul>
      </section>
      <div v-if="!groups.length" class="map-empty-note">{{ q ? '没有找到' : '还没有地图集' }}</div>
    </div>

    <footer class="map-atlas__foot">
      <span class="map-pos__hint">{{ inLib ? '删除仍被存档引用的底本只会从列表隐藏。' : '移出地图集不删地图库底本，也不删独立笔记。' }}</span>
      <span class="map-atlas__acts">
        <button class="trpg-btn" type="button" :disabled="map.readOnly || map.editorPending" data-testid="map-atlas-import" @click="openImport({ atlas: map.atlasId, push: true })"><Icon name="upload-simple" :size="14" /> {{ inLib ? '导入地图包…' : '导入…' }}</button>
        <button v-if="!inLib" class="trpg-btn trpg-btn--quiet" type="button" title="将在 L-C 开放" @click="soon('导入战役数据', 'L-C')">导入战役数据…<span class="map-soon">待开放</span></button>
        <button class="trpg-btn" type="button" @click="modal.close(true)">关闭</button>
      </span>
    </footer>
  </div>
</template>
