<script setup lang="ts">
// D09 页签① 的「导入预览」（设计 D09-1）：同一棵树的缩小版，只画这次会碰到的地图集 / 地图 / 层级 / 文件。
//   [改落点▾]：待建图改名、改上级；文件移到别的图 / 单独成图 / 不导入。真正的修改都在 plan-edit.ts（纯函数），这里只发出意图。
//   图片文件名里认出的网格规格只做提示（导入后由画布上的一键套用轻条接手）；不按文件名猜父子结构。
import { baseSource } from '../../core/map/content/bases'
import { computed, markRaw, ref } from 'vue'
import type { ImportAnalysis } from '../../core/map/content/import'
import type { ImportPlan, PlanFile, PlanView, Ref } from '../../core/map/content/plan'
import { combineLevels, rename, reorderBases, splitLevel } from '../../core/map/content/plan-edit'
import { commonName } from '../../core/map/content/plan'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import IssuePopover from '../kit/IssuePopover.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import BaseOrderPage from './BaseOrderPage.vue'
import ImportOptional from './ImportOptional.vue'
import ImportTables from './ImportTables.vue'
import type { ColumnLink } from '../../core/map/content/table-links'
import type { PlanTable } from '../../core/map/content/plan-tables'
import { baseCombos, limitOf, placeText, previewRows, type BaseCombo, type PreviewRow } from './import-flow'

import SelectField from '../kit/SelectField.vue'
const props = defineProps<{
  view: PlanView
  notes: Record<string, string>
  /** 读不了的文件（不会导入）：文件名 + 一句人话原因。 */
  /** retry = 这份是「访问失败」（网络、权限、文件被挪走），重新读一遍可能就成了；格式不认识、文件不完整重读没用。由读取结果的结构决定，不看原因文字。 */
  unreadable?: Array<{ name: string; reason: string; retry?: boolean }>
  /** 待建图 key → 同层几份并成版本后少掉的层数（2V）。 */
  merged?: Record<string, number>
  /** 展开了的普通压缩包（预览里写「压缩包 · 展开 N 份」）。 */
  archives?: Array<{ path: string; entries: number }>
  readOnly?: boolean
  /** 这次带进来的资料表。 */
  tables?: readonly PlanTable[]
  /** 认不准、要用户勾的关联列；picked = 用户挑过的。 */
  links?: readonly ColumnLink[]
  picked?: Record<string, string>
  /** 放进已有的图。 */
  into?: boolean
  /** 放进已有的图时，和图上现成地点对上了的文件。 */
  joined?: ReadonlySet<string>
  /** 战役里已经导过的场景图：地图临时编号 → 那张图叫什么、这次怎么办。 */
  repeats?: ReadonlyArray<{ map: string; name: string; action: Choice; /** 正在核对能不能覆盖：算完前不能选覆盖。 */ checking?: boolean; /** 不能覆盖的原因。 */ blocked?: string; /** 几行都要覆盖同一张。 */ clash?: string; /** 覆盖时要提醒的话。 */ warn?: string }>
}>()
const mergedOf = (r: Extract<PreviewRow, { kind: 'map' }>): number => ('key' in r.ref ? props.merged?.[r.ref.key] ?? 0 : 0)
type Choice = 'skip' | 'copy' | 'overwrite'
const repeatOf = (ref: Ref): NonNullable<typeof props.repeats>[number] | undefined => ('key' in ref ? props.repeats?.find((x) => x.map === ref.key) : undefined)
const CHOICES: ReadonlyArray<{ id: Choice; label: string; all: string }> = [{ id: 'skip', label: '跳过', all: '全部跳过' }, { id: 'copy', label: '另存为新', all: '全部另存' }, { id: 'overwrite', label: '覆盖原图', all: '全部覆盖' }]
const options = (x: { name: string; action: Choice; blocked?: string; checking?: boolean }): Array<{ value: string; label: string }> => CHOICES.filter((c) => c.id !== 'overwrite' || x.action === 'overwrite' || (!x.blocked && !x.checking)).map((c) => ({ value: c.id, label: c.id === 'overwrite' ? `覆盖原图${x.name ? `「${x.name}」` : ''}` : c.label }))
/** 这一行属于一张跳过或覆盖的图：不是新建。 */
const notNew = (r: PreviewRow): boolean => { const x = r.kind === 'map' ? repeatOf(r.ref) : r.kind === 'level' ? repeatOf(r.map) : undefined; return !!x && x.action !== 'copy' }
const emit = defineEmits<{
  /** 已经导过的图怎么办；map = null：全部。 */
  choose: [map: string | null, choice: Choice]
  /** 「访问不了」的文件（网络、权限等一时读不到）：按同一批输入重新读一遍。 */
  retry: []
  rename: [key: string, name: string]
  reparent: [key: string, parent: Ref | null]
  moveFile: [source: string, to: { kind: 'map'; map: Ref } | { kind: 'atlas' }]
  /** 放到…（进「放到哪」选择页）。 */
  place: [source: string]
  drop: [source: string]
  /** 改计划（可选区勾选、随附资源、底图组合都走这一个口，真正的修改在 plan-edit.ts）。 */
  edit: [fn: (a: ImportAnalysis, p: ImportPlan) => ImportPlan]
  /** 资料表勾上 / 去掉。 */
  table: [table: PlanTable, on: boolean]
  /** 一列连到哪张表；'' = 不连。 */
  link: [key: string, to: string]
  /** 单个文件勾上 = 单独成一张新地图。 */
  alone: [source: string]
  /** 补上缺的配套文件：父级打开选文件框，选到的加进这一批重新分析。 */
  addFiles: [source: string]
}>()
const modal = useModalStore()

const shape = computed(() => previewRows(props.view))
const tableSources = computed(() => new Set((props.tables ?? []).map((t) => t.source)))
/** 整份只是表（和随附资料）的文件：在下面的资料表里，树上不再单列。 */
const onlyTable = (source: string): boolean => tableSources.value.has(source) && (props.view.files.find((f) => f.source === source)?.placed.every((p) => p.as === 'table' || p.as === 'resource') ?? false)
const rows = computed(() => shape.value.rows.filter((r) => r.kind !== 'file' || !onlyTable(r.source)))
const unplaced = computed(() => shape.value.unplaced.filter((f) => !tableSources.value.has(f.source)))
const mapRows = computed(() => rows.value.filter((r): r is Extract<PreviewRow, { kind: 'map' }> => r.kind === 'map'))
const editing = ref<string | null>(null)
const draft = ref('')
const refOf = (key: string): Ref => (key.startsWith('key:') ? { key: key.slice(4) } : { id: key.slice(3) })

function startRename(row: Extract<PreviewRow, { kind: 'map' | 'level' }>): void { if ('key' in row.ref) { editing.value = row.ref.key; draft.value = row.name } }
function commitRename(): void {
  const key = editing.value
  editing.value = null
  if (key && draft.value.trim()) emit('rename', key, draft.value.trim())
}

function mapMenu(r: Extract<PreviewRow, { kind: 'map' }>): MenuItem[] {
  if (!r.pending || !('key' in r.ref)) return []
  const self = r.ref.key
  const others = mapRows.value.filter((m) => m.key !== r.key)
  return [
    { key: `rename:${self}`, label: '改名…', icon: 'pencil-simple' },
    { key: `parent:${self}:`, label: '放在集顶层', sep: true },
    ...others.map((m) => ({ key: `parent:${self}:${m.ref && 'key' in m.ref ? `key:${m.ref.key}` : `id:${(m.ref as { id: string }).id}`}`, label: `放到「${m.name}」下面` })),
  ]
}
function fileMenu(r: Extract<PreviewRow, { kind: 'file' }>): MenuItem[] {
  return [
    { key: `place:${r.source}`, label: '放到…', icon: 'arrows-left-right' },
    { key: `alone:${r.source}`, label: '单独成一张新地图', sep: true },
    { key: `drop:${r.source}`, label: '不导入这份', danger: true, sep: true },
  ]
}
function onMenu(key: string): void {
  const [op, a, ...rest] = key.split(':')
  const tail = rest.join(':')
  if (op === 'rename') { const row = rows.value.find((r) => (r.kind === 'map' || r.kind === 'level') && 'key' in r.ref && r.ref.key === a); if (row && (row.kind === 'map' || row.kind === 'level')) startRename(row) }
  else if (op === 'parent') emit('reparent', a!, tail ? refOf(tail) : null)
  else if (op === 'place') emit('place', a!)
  else if (op === 'move') emit('moveFile', a!, { kind: 'map', map: refOf(tail) })
  else if (op === 'alone') emit('moveFile', a!, { kind: 'atlas' })
  else if (op === 'drop') emit('drop', a!)
}
const fileOf = computed(() => new Map(props.view.files.map((f) => [f.source, f])))
/** 一行文件的去向灰字（将来时）。 */
const whereText = (r: Extract<PreviewRow, { kind: 'file' }>): string => { const f = fileOf.value.get(r.source); return f ? (props.joined?.has(r.source) ? '补到现有地图' : f.placed.some((p) => p.as === 'resource') ? `随附资源` : placeText(f, r.where)) : '' }
const limitFor = (r: Extract<PreviewRow, { kind: 'file' }>) => { const f = fileOf.value.get(r.source); return f ? limitOf(f) : null }
const skipped = computed(() => props.view.files.filter((f) => f.category === 'skipped'))
const attached = (r: Extract<PreviewRow, { kind: 'file' }>): PlanFile[] => (fileOf.value.get(r.source)?.attached ?? []).flatMap((id) => { const f = fileOf.value.get(id); return f && !tableSources.value.has(id) ? [f] : [] })

// ───────── 同一张图里几份瓦片 / 视频底图：分开还是组合 ─────────
const combos = computed(() => baseCombos(props.view))
const comboOf = (r: Extract<PreviewRow, { kind: 'map' }>): BaseCombo | undefined => combos.value.find((c) => 'key' in c.map && 'key' in r.ref && c.map.key === r.ref.key)
function chooseCombo(c: BaseCombo, combine: boolean): void {
  if (combine === c.combined) return
  emit('edit', (a, p) => {
    if (!combine) return c.levels.filter((l) => l.bases.length > 1).reduce((acc, l) => splitLevel(a, acc, l.key), p)
    // 组合：高缩放级的放在上面（同一地点放大时细的盖住粗的）；缩放范围报不出的保持原来的先后
    const next = combineLevels(p, c.levels.map((l) => l.key))
    const head = next.levels.find((l) => l.key === c.levels[0]!.key)
    const top = (id: string): number => fileOf.value.get(baseSource(id))?.fact?.tile?.max ?? -1
    const ordered = head?.bases ? reorderBases(next, head.key, [...head.bases].sort((x, y) => top(y) - top(x))) : next
    // 合成一层后层名不再是某一份的文件名：用几份文件名共同的开头（只是可改的默认名）
    return head ? rename(ordered, head.key, commonName(c.sources.map((x) => nameOfSource(x).replace(/\.[^.]+$/, '')))) : ordered
  })
}
const baseSub = (id: string): string => { const f = fileOf.value.get(baseSource(id)); return f ? placeText(f, 'base').replace(/^底图 · /, '') : '' }
const nameOfSource = (id: string): string => fileOf.value.get(baseSource(id))?.name ?? id
function openOrder(c: BaseCombo): void {
  const level = c.levels.find((l) => l.bases.length > 1)
  if (!level) return
  modal.open({ key: 'import-base-order', title: '重叠时谁在上', component: markRaw(BaseOrderPage), props: { items: level.bases.map((s) => { const t = fileOf.value.get(baseSource(s))?.fact?.tile; return { source: s, name: nameOfSource(s), sub: baseSub(s), ...(t ? { range: { min: t.min, max: t.max } } : {}) } }), onDone: (order: string[]) => emit('edit', (_a, p) => reorderBases(p, level.key, order)) }, variant: 'dialog', width: 460, height: 420 })
}
const comboMenu = (c: BaseCombo): MenuItem[] => (c.combined ? [{ key: 'order', label: '重叠时谁在上…' }] : [])

const unplacedMenu = (f: PlanFile): MenuItem[] => [
  { key: `place:${f.source}`, label: '放到…', icon: 'arrows-left-right' },
  { key: `alone:${f.source}`, label: '单独成一张新地图', sep: true },
]
</script>

<template>
  <div class="mn-prev" data-testid="import-preview">
    <div v-if="unreadable?.length" class="mn-prev__unread" role="alert" data-testid="import-unreadable">
      <p class="mn-prev__lead is-warn"><Icon name="warning" :size="14" />这 {{ unreadable.length }} 份读不了，不会导入：<button v-if="unreadable.some((u) => u.retry) && !readOnly" class="trpg-btn trpg-btn--small" type="button" data-testid="import-unreadable-retry" @click="emit('retry')"><Icon name="arrow-clockwise" :size="14" />重试读取</button></p>
      <ul><li v-for="u in unreadable" :key="u.name" class="mn-prev__row is-file" style="--d: 0"><Icon name="file" :size="14" /><span class="mn-prev__name" :title="u.name">{{ u.name }}</span><span class="mn-prev__note">{{ u.reason }}</span></li></ul>
    </div>
    <p v-for="z in archives" :key="z.path" class="mn-prev__lead" data-testid="import-archive"><Icon name="package" :size="14" />{{ z.path }}（压缩包 · 展开 {{ z.entries }} 份）</p>
    <div v-if="repeats?.length" class="mn-prev__repeats" data-testid="import-repeats">
      <span>{{ repeats.length }} 张已经导过</span>
      <button v-for="c in CHOICES" :key="c.id" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="readOnly" :aria-disabled="c.id === 'overwrite' && repeats.some((x) => x.checking)" :data-testid="`import-repeat-all-${c.id}`" @click="emit('choose', null, c.id)">{{ c.all }}</button>
      <p v-if="repeats.some((x) => x.action === 'overwrite')" class="mn-prev__note"><Icon name="info" :size="12" />覆盖会换掉 {{ repeats.filter((x) => x.action === 'overwrite').length }} 张图的底图和物件。只替换原文件带来的底图和物件，它们上面的修改也会被替换。自己加的和从别处搬来的内容保留。只有新版里消失的物件才会断开关联。笔记默认保留。导入后可以撤销。</p>
    </div>
    <ul v-if="rows.length" class="mn-prev__tree">
      <template v-for="r in rows" :key="r.key">
        <li class="mn-prev__row" :class="[`is-${r.kind}`, { 'is-new': 'pending' in r && r.pending, 'is-repeat': r.kind === 'map' && !!repeatOf(r.ref) }]" :style="{ '--d': r.depth }" :data-testid="`import-row-${r.kind}`">
          <Icon :name="r.kind === 'atlas' ? 'folder-simple' : r.kind === 'map' ? 'map-trifold' : r.kind === 'level' ? 'stack' : r.where === 'base' ? 'image' : r.where === 'scene' ? 'map-trifold' : 'file'" :size="14" />
          <template v-if="editing && r.kind !== 'file' && 'key' in r.ref && r.ref.key === editing">
            <input v-model="draft" class="trpg-input mn-prev__edit" type="text" :maxlength="60" aria-label="新名称" data-testid="import-rename-input" @keydown.enter.prevent="commitRename" @keydown.esc.stop.prevent="editing = null" @blur="commitRename" />
          </template>
          <template v-else>
            <span class="mn-prev__name" :title="r.name">{{ r.name }}</span>
            <span v-if="r.kind === 'file'" class="mn-prev__tag" :data-testid="`import-where-${r.source}`">{{ whereText(r) }}</span>
            <span v-else-if="'pending' in r && r.pending && !notNew(r)" class="mn-prev__tag is-new">新建</span>
            <span v-if="r.kind === 'map'" class="mn-prev__meta">{{ r.levels ? `${r.levels - mergedOf(r)} 层${mergedOf(r) ? `（另有 ${mergedOf(r)} 份并成版本）` : ''} · ` : '' }}{{ r.files }} 份文件</span>
            <span v-if="r.kind === 'map' && r.missing" class="mn-prev__limit is-missing" data-testid="import-missing-base">缺底图：{{ r.missing }}（地点照样能看，底图以后从「添加底图…」补）</span>
            <span v-if="r.kind === 'file' && notes[r.source]" class="mn-prev__note" :data-testid="`import-note-${r.source}`"><Icon name="info" :size="12" />{{ notes[r.source] }}</span>
            <span v-if="r.kind === 'file' && limitFor(r)" class="mn-prev__limit" :class="`is-${limitFor(r)!.kind}`" :data-testid="`import-limit-${r.source}`">
              <IssuePopover v-if="limitFor(r)!.kind !== 'undrawable'" :title="limitFor(r)!.kind === 'missing' ? '缺的配套文件' : '没能读出的部分'" :issues="limitFor(r)!.detail.map((t) => ({ text: t }))" :size="13" label="看缺什么" :test-id="`import-limit-pop-${r.source}`" />
              {{ limitFor(r)!.text }}
              <button v-if="limitFor(r)!.kind === 'missing' && !readOnly" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :data-testid="`import-add-files-${r.source}`" @click="emit('addFiles', r.source)">补上文件…</button>
            </span>
          </template>
          <template v-if="r.kind === 'map' && repeatOf(r.ref)">
            <span class="mn-prev__tag">已导过{{ repeatOf(r.ref)!.name ? `「${repeatOf(r.ref)!.name}」` : '' }}</span>
            <SelectField :model-value="repeatOf(r.ref)!.action" label="怎么办" :options="options(repeatOf(r.ref)!)" :selected-label="options(repeatOf(r.ref)!).find((o) => o.value === repeatOf(r.ref)!.action)!.label" :disabled="readOnly" :data-testid="`import-repeat-${r.key}`" @update:model-value="emit('choose', repeatOf(r.ref)!.map, $event as Choice)" />
            <span v-if="repeatOf(r.ref)!.checking" class="mn-prev__note" data-testid="import-repeat-checking">正在核对</span>
            <span v-else-if="repeatOf(r.ref)!.blocked || repeatOf(r.ref)!.clash || (repeatOf(r.ref)!.action === 'overwrite' && repeatOf(r.ref)!.warn)" class="mn-prev__limit is-missing" data-testid="import-repeat-limit">{{ repeatOf(r.ref)!.blocked ?? repeatOf(r.ref)!.clash ?? repeatOf(r.ref)!.warn }}</span>
          </template>
          <MoreMenu v-if="r.kind === 'map' && r.pending && !readOnly" :label="`改落点：${r.name}`" :items="mapMenu(r)" text="改落点" :testid="`import-menu-${r.key}`" @select="onMenu" />
          <MoreMenu v-else-if="r.kind === 'file' && !readOnly" :label="`移动：${r.name}`" :items="fileMenu(r)" :testid="`import-menu-${r.key}`" @select="onMenu" />
        </li>
        <li v-if="r.kind === 'file' && attached(r).length" class="mn-prev__row is-file is-attached" :style="{ '--d': r.depth + 1 }" :data-testid="`import-attached-${r.source}`">
          <Icon name="folder-simple" :size="14" /><span class="mn-prev__name">随附资源 · {{ attached(r).length }} 份</span><span class="mn-prev__note">{{ attached(r).slice(0, 3).map((f) => f.name).join('、') }}{{ attached(r).length > 3 ? '…' : '' }}</span>
        </li>
        <li v-if="r.kind === 'map' && comboOf(r)" class="mn-prev__combo" :style="{ '--d': r.depth + 1 }" :data-testid="`import-combo`">
          <p class="mn-prev__lead"><Icon name="stack" :size="14" />这张图有 {{ comboOf(r)!.sources.length }} 份底图</p>
          <ul class="mn-prev__combolist">
            <li v-for="(s, i) in (comboOf(r)!.combined ? comboOf(r)!.levels.flatMap((l) => l.bases) : comboOf(r)!.sources)" :key="s" class="mn-prev__row is-file" :data-testid="`import-combo-base`"><b v-if="comboOf(r)!.combined" class="mn-prev__n">{{ i + 1 }}</b><span class="mn-prev__name" :title="nameOfSource(s)">{{ nameOfSource(s) }}</span><span class="mn-prev__note">{{ baseSub(s) }}</span></li>
          </ul>
          <p v-if="comboOf(r)!.hint" class="mn-prev__note" data-testid="import-combo-hint"><Icon name="info" :size="12" />{{ comboOf(r)!.hint }}</p>
          <p v-for="g in comboOf(r)!.gaps" :key="g" class="mn-prev__note" data-testid="import-combo-gap"><Icon name="info" :size="12" />{{ g }}</p>
          <div class="mn-prev__choice" role="radiogroup" aria-label="怎么放">
            <span class="mn-opt__lbl">怎么放</span>
            <label class="mn-prev__radio"><input type="radio" name="combo" :checked="!comboOf(r)!.combined" :disabled="readOnly" data-testid="import-combo-split" @change="chooseCombo(comboOf(r)!, false)" />分开（各放一层）</label>
            <label class="mn-prev__radio"><input type="radio" name="combo" :checked="comboOf(r)!.combined" :disabled="readOnly" data-testid="import-combo-join" @change="chooseCombo(comboOf(r)!, true)" />组合成一张底图，按缩放自动切换</label>
            <MoreMenu v-if="comboMenu(comboOf(r)!).length && !readOnly" label="更多" :items="comboMenu(comboOf(r)!)" testid="import-combo-menu" @select="openOrder(comboOf(r)!)" />
          </div>
        </li>
      </template>
    </ul>
    <ImportTables v-if="tables?.length" :tables="tables" :links="links" :picked="picked" :into="into" :read-only="readOnly" @toggle="(t, on) => emit('table', t, on)" @link="(key, to) => emit('link', key, to)" />
    <ImportOptional :view="view" :read-only="readOnly" :elsewhere="tableSources" @edit="emit('edit', $event)" @alone="emit('alone', $event)" @place="emit('place', $event)" />
    <div v-if="skipped.length" class="mn-prev__skipped" data-testid="import-skipped">
      <p class="mn-prev__lead"><Icon name="info" :size="14" />跳过（不是地图资料）共 {{ skipped.length }} 份</p>
      <ul class="mn-prev__skiplist"><li v-for="f in skipped" :key="f.source" class="mn-prev__row is-file" style="--d: 0"><Icon name="file" :size="14" /><span class="mn-prev__name" :title="f.entry">{{ f.entry }}</span><span class="mn-prev__note">{{ f.reason }}</span></li></ul>
    </div>
    <div v-if="unplaced.filter((f) => !f.candidate).length" class="mn-prev__unplaced" data-testid="import-unplaced">
      <p class="mn-prev__lead"><Icon name="info" :size="14" />这些文件还没有安排去处，确认导入时不会写入：</p>
      <ul>
        <li v-for="f in unplaced.filter((x) => !x.candidate)" :key="f.source" class="mn-prev__row is-file" style="--d: 0">
          <Icon name="file" :size="14" /><span class="mn-prev__name" :title="f.name">{{ f.name }}</span><span v-if="f.reason" class="mn-prev__note">{{ f.reason }}</span>
          <MoreMenu v-if="!readOnly" :label="`安排：${f.name}`" :items="unplacedMenu(f)" text="安排去处" :testid="`import-place-${f.source}`" @select="onMenu" />
        </li>
      </ul>
    </div>
    <p class="mn-prev__keep" data-testid="import-keep-note"><Icon name="info" :size="12" />取消后不会留下任何地图、楼层或文件。</p>
  </div>
</template>
