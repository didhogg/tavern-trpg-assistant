<script setup lang="ts">
// 数据表页（设计 P8-4 B2-2，补 P8-3 D20-C）：一份数据的对象一页一页看，每页 50 条，按原文件顺序接着读，含你在本战役里的修改，删掉的不出现。
//   单击格子就地改（Enter / 点别处保存、Esc 放弃、Tab 跳右一格）；写入走和右栏同一组写函数，原始文件不动，改完右栏、画布名字、附近同步变。
//   改过的格子后面 [↺ 重置] 回到原始文件里的值；页头 [↶][↷] 撤销 / 重做这一页里做过的修改（含重置与删除）；行尾 [⋯]：详情 / 在地图上定位 / 删除这一条。
//   作者编号等身份字段灰底不能改。只读（只读模式 / 地图库）不出输入框和写入入口。窄屏（<520）每条一张卡，分页栏吸底。
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'

const props = defineProps<{ layer: string; name: string; needsBuild?: boolean; sourceId?: string | null; shelf?: boolean }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const PAGE = 50
const ro = computed(() => map.readOnly || !!props.shelf)
interface Row { id: string; props: Record<string, unknown>; geometry: unknown; edited: string[] }
const layer = computed(() => map.allLayers.find((l) => l.id === props.layer) ?? null)
const total = computed<number | null>(() => (layer.value && typeof layer.value.count === 'number' ? layer.value.count : null))
const pages = computed(() => (total.value === null ? null : Math.max(1, Math.ceil(total.value / PAGE))))
const page = ref(0)
const rows = ref<Row[]>([])
const state = ref<'loading' | 'ready' | 'failed' | 'build'>(props.needsBuild ? 'build' : 'loading')
const why = ref('')
const ended = ref(false)
let seq = 0
const nameField = computed(() => layer.value?.fields.name ?? 'name')
const IDENT = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key)$/i
const isIdent = (k: string): boolean => IDENT.test(k)
const hidden = (k: string): boolean => k.startsWith('_') && !isIdent(k)
const isPlain = (v: unknown): v is string | number | boolean | null => v === null || ['string', 'number', 'boolean'].includes(typeof v)

async function load(): Promise<void> {
  const n = ++seq
  state.value = rows.value.length ? state.value : 'loading'
  try {
    const list = await map.sourcePage(props.layer, page.value * PAGE, PAGE)
    if (n !== seq) return
    rows.value = list.map((f) => ({ id: f.id, props: f.properties ?? {}, geometry: f.geometry, edited: map.editedCells(props.layer, f.id) }))
    ended.value = list.length === 0 && page.value > 0
    state.value = 'ready'
  } catch (e) {
    if (n !== seq) return
    why.value = e instanceof Error ? e.message : String(e)
    state.value = /重新读取|缓存|needs/i.test(why.value) ? 'build' : 'failed'
  }
}
onMounted(() => { if (!props.needsBuild) void load() })
watch(page, () => { void load() })
async function rebuild(): Promise<void> {
  if (!props.sourceId) return
  state.value = 'loading'
  try { await map.rebuildSource(props.sourceId); toast.push('success', '已重新读取'); await load() } catch (e) { why.value = e instanceof Error ? e.message : String(e); state.value = 'failed' }
}

// ───────── 列 ─────────
const KEY = `trpg-map-table-cols:${props.layer}`
const off = ref<string[]>([])
try { off.value = JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[] } catch { off.value = [] }
const saveOff = (): void => { try { localStorage.setItem(KEY, JSON.stringify(off.value)) } catch { /* 本机记不住也不影响表 */ } }
const allCols = computed(() => {
  const out: string[] = []
  for (const r of rows.value) for (const k of Object.keys(r.props)) if (!hidden(k) && k !== nameField.value && !out.includes(k)) out.push(k)
  return out
})
const cols = computed(() => allCols.value.filter((c) => !off.value.includes(c)))
function toggleCol(c: string): void { off.value = off.value.includes(c) ? off.value.filter((x) => x !== c) : [...off.value, c]; saveOff() }
const colsOpen = ref(false)

// ───────── 改格子 ─────────
const editing = ref<{ id: string; col: string } | null>(null)
const draft = ref('')
const identNote = ref('')
const done = ref<number>(0) // 这一页里做过的修改数（撤销只退到这里，不动画布上画过的）
const undone = ref<number>(0)
const cellText = (v: unknown): string => (v === null || v === undefined ? '（空）' : isPlain(v) ? String(v) : JSON.stringify(v))
function begin(r: Row, col: string): void {
  if (ro.value) return
  if (isIdent(col)) { identNote.value = '这是作者编号，不能改'; return }
  const v = r.props[col]
  if (!isPlain(v) && v !== undefined) { identNote.value = '这一格里是一组内容，不能在表里直接改，请在右栏详情里改'; return }
  identNote.value = ''
  editing.value = { id: r.id, col }
  draft.value = v === null || v === undefined ? '' : String(v)
  void nextTick(() => { const el = root.value?.querySelector('[data-cell-input]') as HTMLInputElement | null; el?.focus(); el?.select() })
}
const parse = (old: unknown, text: string): unknown => (typeof old === 'number' && text.trim() !== '' && Number.isFinite(Number(text)) ? Number(text) : typeof old === 'boolean' && /^(true|false)$/.test(text) ? text === 'true' : text)
async function commit(r: Row, col: string): Promise<void> {
  const e = editing.value
  if (!e || e.id !== r.id || e.col !== col) return
  editing.value = null
  const old = r.props[col]
  const next = parse(old, draft.value)
  if (next === old || (old === undefined && draft.value === '')) return
  try { map.editCell(props.layer, r.id, { [col]: next }); done.value++; undone.value = 0; await load() } catch (err) { toast.error(`没有改成功：${err instanceof Error ? err.message : String(err)}`) }
}
const cancelEdit = (): void => { editing.value = null }
async function tab(r: Row, col: string, e: KeyboardEvent): Promise<void> {
  e.preventDefault()
  await commit(r, col)
  const all = [nameField.value, ...cols.value]
  const next = all[all.indexOf(col) + 1]
  if (next) begin(rows.value.find((x) => x.id === r.id) ?? r, next)
}
async function reset(r: Row, col: string): Promise<void> {
  try { map.resetCell(props.layer, r.id, col); done.value++; undone.value = 0; await load() } catch (err) { toast.error(`没有重置成功：${err instanceof Error ? err.message : String(err)}`) }
}
async function del(r: Row): Promise<void> {
  try { map.deleteCell(props.layer, r.id); done.value++; undone.value = 0; await load() } catch (err) { toast.error(`没有删除成功：${err instanceof Error ? err.message : String(err)}`) }
}
async function undo(): Promise<void> { if (done.value > 0) { await map.undoDraw(); done.value--; undone.value++; await load() } }
async function redo(): Promise<void> { if (undone.value > 0) { await map.redoDraw(); undone.value--; done.value++; await load() } }
function onKey(e: KeyboardEvent): void {
  if (editing.value) return
  const mod = e.ctrlKey || e.metaKey
  if (mod && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); void undo() }
  else if (mod && ((e.shiftKey && e.key.toLowerCase() === 'z') || e.key.toLowerCase() === 'y')) { e.preventDefault(); void redo() }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

// ───────── 行尾 ⋯、详情 ─────────
const detail = ref<Row | null>(null)
const rowMenu = (r: Row) => [
  { key: `detail:${r.id}`, label: '详情…', icon: 'info' },
  ...(r.geometry ? [{ key: `locate:${r.id}`, label: '在地图上定位', icon: 'crosshair' }] : []),
  ...(!ro.value ? [{ key: `delete:${r.id}`, label: '删除这一条', danger: true, sep: true, icon: 'trash' }] : []),
]
function onRow(key: string): void {
  const [op, ...rest] = key.split(':')
  const r = rows.value.find((x) => x.id === rest.join(':'))
  if (!r) return
  if (op === 'detail') detail.value = r
  else if (op === 'locate') { try { map.goToFeature(`${props.layer}/${r.id}`); modal.close(true) } catch (e) { toast.error(e instanceof Error ? e.message : String(e)) } }
  else if (op === 'delete') void del(r)
}
watch(rows, (list) => { if (detail.value) detail.value = list.find((x) => x.id === detail.value!.id) ?? null })
const nameOf = (r: Row): string => { const v = r.props[nameField.value]; return typeof v === 'string' && v ? v : r.id }

// ───────── 分页 ─────────
const jump = ref('')
const hasNext = computed(() => (pages.value === null ? !ended.value && rows.value.length > 0 : page.value + 1 < pages.value))
const range = computed(() => `第 ${page.value * PAGE + 1}–${page.value * PAGE + Math.max(rows.value.length, 1)} 条`)
function goto(): void { const n = Number(jump.value); if (pages.value && Number.isInteger(n) && n >= 1 && n <= pages.value) { page.value = n - 1 } jump.value = '' }

// ───────── 窄屏 ─────────
const root = ref<HTMLElement | null>(null)
const narrow = ref(false)
let obs: ResizeObserver | undefined
onMounted(() => { if (root.value && typeof ResizeObserver !== 'undefined') { obs = new ResizeObserver(([e]) => { narrow.value = (e?.contentRect.width ?? 999) < 520 }); obs.observe(root.value) } })
onBeforeUnmount(() => obs?.disconnect())
</script>

<template>
  <div ref="root" class="mn-table" data-testid="data-table">
    <template v-if="detail">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="table-detail-back" @click="detail = null"><Icon name="caret-left" :size="14" />回到表</button>
      <h3 class="mn-table__dh">{{ nameOf(detail) }}</h3>
      <dl class="mn-table__dl" data-testid="table-detail">
        <template v-for="(v, k) in detail.props" :key="k"><template v-if="!hidden(String(k))">
          <dt>{{ k }}</dt>
          <dd>
            <template v-if="!ro && isPlain(v) && !isIdent(String(k))">
              <input v-if="editing && editing.id === detail.id && editing.col === String(k)" v-model="draft" class="trpg-input" data-cell-input @keydown.enter.prevent="commit(detail, String(k))" @keydown.esc.stop.prevent="cancelEdit" @blur="commit(detail, String(k))" />
              <button v-else type="button" class="mn-table__cell" @click="begin(detail, String(k))">{{ cellText(v) }}</button>
            </template>
            <span v-else :class="{ 'is-ident': isIdent(String(k)) }">{{ cellText(v) }}</span>
            <button v-if="!ro && detail.edited.includes(String(k))" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="回到原始文件里的值" @click="reset(detail, String(k))"><Icon name="arrow-counter-clockwise" :size="12" />重置</button>
          </dd>
        </template></template>
      </dl>
      <p v-if="detail.geometry" class="mn-table__actions"><button class="trpg-btn trpg-btn--small" type="button" data-testid="table-detail-locate" @click="onRow(`locate:${detail.id}`)"><Icon name="crosshair" :size="14" />在地图上定位</button></p>
      <p v-else class="trpg-field__hint">这一条没有位置，只有属性。</p>
    </template>

    <template v-else>
      <div class="mn-table__bar">
        <span class="mn-table__count" data-testid="table-range">{{ total !== null ? `共 ${total} 条 · ` : '' }}{{ state === 'ready' ? range : '' }}</span>
        <span class="mn-setf__sp" />
        <div class="mn-table__cols">
          <button class="trpg-btn trpg-btn--small" type="button" :aria-expanded="colsOpen" data-testid="table-cols" @click="colsOpen = !colsOpen">显示的列 <Icon name="caret-down" :size="12" /></button>
          <ul v-if="colsOpen" class="mn-table__colpop" data-testid="table-cols-pop">
            <li v-for="c in allCols" :key="c"><label><input type="checkbox" :checked="!off.includes(c)" @change="toggleCol(c)" />{{ c }}</label></li>
          </ul>
        </div>
        <template v-if="!ro">
          <button class="mn-pod mn-pod--icon" type="button" :disabled="done < 1" title="撤销 (Ctrl+Z)" aria-label="撤销" data-testid="table-undo" @click="undo"><Icon name="arrow-counter-clockwise" :size="14" /></button>
          <button class="mn-pod mn-pod--icon" type="button" :disabled="undone < 1" title="重做 (Ctrl+Shift+Z)" aria-label="重做" data-testid="table-redo" @click="redo"><Icon name="arrow-clockwise" :size="14" /></button>
        </template>
      </div>
      <p v-if="identNote" class="trpg-field__hint" role="status" data-testid="table-ident">{{ identNote }}</p>

      <div v-if="state === 'loading'" class="lib-skel" data-testid="table-loading"><i /><i /><i /><i /></div>
      <div v-else-if="state === 'failed'" class="lib-state" data-testid="table-failed"><h3>读不出这份数据</h3><p>{{ why }}</p><button class="trpg-btn" type="button" data-testid="table-retry" @click="load">重试</button></div>
      <div v-else-if="state === 'build'" class="lib-state" data-testid="table-build"><h3>这份数据需要重新读取后才能查看</h3><button class="trpg-btn trpg-btn--primary" type="button" :disabled="!sourceId || map.readOnly" data-testid="table-rebuild" @click="rebuild">重新读取数据</button></div>
      <p v-else-if="!rows.length" class="mn-pick__none" data-testid="table-empty">这一层没有数据条目</p>
      <template v-else>
        <div v-if="!narrow" class="mn-table__scroll">
          <table class="mn-table__t" data-testid="table-grid">
            <thead><tr><th class="mn-table__fix">{{ nameField }}（名称）</th><th v-for="c in cols" :key="c" :class="{ 'is-ident': isIdent(c) }">{{ c }}</th><th class="mn-table__end" /></tr></thead>
            <tbody>
              <tr v-for="r in rows" :key="r.id" :data-testid="`table-row-${r.id}`">
                <td v-for="c in [nameField, ...cols]" :key="c" :class="[{ 'is-ident': isIdent(c), 'is-edited': r.edited.includes(c) }, c === nameField ? 'mn-table__fix' : '']" :data-testid="`table-cell-${r.id}-${c}`">
                  <span v-if="c === nameField && r.edited.length" class="mn-table__pen" title="本战役改过">✎</span>
                  <input v-if="editing && editing.id === r.id && editing.col === c" v-model="draft" class="trpg-input mn-table__input" data-cell-input @keydown.enter.prevent="commit(r, c)" @keydown.esc.stop.prevent="cancelEdit" @keydown.tab="tab(r, c, $event)" @blur="commit(r, c)" />
                  <button v-else type="button" class="mn-table__cell" :title="isIdent(c) ? '这是作者编号，不能改' : ro ? undefined : '单击修改'" @click="begin(r, c)">{{ cellText(r.props[c]) }}</button>
                  <button v-if="!ro && r.edited.includes(c)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="回到原始文件里的值" :data-testid="`table-reset-${r.id}-${c}`" @click="reset(r, c)"><Icon name="arrow-counter-clockwise" :size="12" />重置</button>
                </td>
                <td class="mn-table__end"><MoreMenu :label="`${nameOf(r)} 的更多操作`" :items="rowMenu(r)" :testid="`table-menu-${r.id}`" @select="onRow" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul v-else class="mn-table__cards" data-testid="table-cards">
          <li v-for="r in rows" :key="r.id" class="mn-table__card" :data-testid="`table-card-${r.id}`">
            <p class="mn-table__ctitle"><span v-if="r.edited.length" class="mn-table__pen">✎</span>{{ nameOf(r) }}<MoreMenu :label="`${nameOf(r)} 的更多操作`" :items="rowMenu(r)" :testid="`table-menu-${r.id}`" @select="onRow" /></p>
            <p v-for="c in cols.slice(0, 3)" :key="c" class="mn-table__cfield"><b>{{ c }}</b>
              <input v-if="editing && editing.id === r.id && editing.col === c" v-model="draft" class="trpg-input" data-cell-input @keydown.enter.prevent="commit(r, c)" @keydown.esc.stop.prevent="cancelEdit" @blur="commit(r, c)" />
              <button v-else type="button" class="mn-table__cell" @click="begin(r, c)">{{ cellText(r.props[c]) }}</button>
              <button v-if="!ro && r.edited.includes(c)" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" title="回到原始文件里的值" @click="reset(r, c)"><Icon name="arrow-counter-clockwise" :size="12" />重置</button>
            </p>
          </li>
        </ul>
        <p class="trpg-field__hint">✎ = 本战役改过。原始文件不会被改，点格子旁的「重置」回到原来的值。</p>
      </template>

      <div class="mn-table__pager" data-testid="table-pager">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="page === 0" data-testid="table-prev" @click="page--"><Icon name="caret-left" :size="12" />上一页</button>
        <span data-testid="table-page">{{ pages ? `第 ${page + 1} / ${pages} 页` : `第 ${page + 1} 页` }}</span>
        <label v-if="pages" class="mn-table__jump">跳到 <input v-model="jump" class="trpg-input" inputmode="numeric" aria-label="跳到第几页" data-testid="table-jump" @keydown.enter.prevent="goto" /> 页</label>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="!hasNext" data-testid="table-next" @click="page++">下一页<Icon name="caret-right" :size="12" /></button>
      </div>
    </template>
  </div>
</template>
