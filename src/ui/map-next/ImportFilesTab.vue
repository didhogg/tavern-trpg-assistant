<script setup lang="ts">
// D09 页签①「从文件导入」（设计 D09-1，2A）：页签内两段 [本地文件与文件夹 | 在线地址与地图服务]，解析后进同一个导入预览，一次确认落地。
//   管线固定：analyzeFiles / analyzeFrom → autoPlan → planView / validatePlan → placePlan（stores/map-import.ts）。
//   取消 = 中断读取 + discardAnalysis，0 写入；失败整批退回，输入保留可重试；战役只读时整页灰禁。
//   预览里用户的改动只改内存里的计划（plan-edit.ts 纯函数），落点表单一变就按新目标重新排一遍。
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { openSaveToShelf } from './tree-dialogs'
import { atlasesOf, scenesIn } from '../../core/map/atlas'
import type { ImportAnalysis } from '../../core/map/content/import'
import { assign, fileKind, rename, setPendingParent, unassign, type DropTarget } from '../../core/map/content/plan-edit'
import type { ImportPlan, Ref } from '../../core/map/content/plan'
import { levelsOf } from '../../core/map/data'
import { parseGridFromFilename } from '../../core/map/grid'
import { placementOf } from '../../core/map/content/import'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import Segmented from '../kit/Segmented.vue'
import ImportPreview from './ImportPreview.vue'
import { openPlace, type PlaceChoice } from './open-files'
import PackageImportPanel from './PackageImportPanel.vue'
import type { MapPackage } from '../../stores/map'
import {
  DEFAULT_ATLAS_CHOICE, NEW_ATLAS_CHOICE, NEW_MAP_CHOICE, SERVICE_OPTIONS, TOP_PARENT, autoTargetOf, inputsFromDrop, inputsFromFiles, locationOf, uvttVersionNotes, type AddIntent, type ServiceKind, type TargetForm,
} from './import-flow'
import { NAME_MAX } from './new-blank'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ intent: AddIntent }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()

const mode = ref<'local' | 'online'>('local')
const address = ref('')
const serviceKind = ref<ServiceKind>('auto')
const advanced = ref(false)
const dragging = ref(false)
const phase = ref<'idle' | 'analyzing' | 'preview' | 'placing'>('idle')
const failure = ref('')
const analysis = shallowRef<ImportAnalysis | null>(null)
const plan = shallowRef<ImportPlan | null>(null)
/** 读到的是地图包（.trpgsave）：同一个入口，走勾选 + 落点的包预览（设计 M6）。 */
const pkg = shallowRef<{ pkg: MapPackage; file: File } | null>(null)
let abort: AbortController | null = null
let landed = false
// 导入到地图库（M6）：整个导入先落在地图库草稿里，落好后接着进 D12 存到书架；没走到那一步（取消 / 关窗）就把写入口切回战役
const toShelf = props.intent.target === 'shelf'
let handedOff = false
if (toShelf) map.beginShelfImport()

// ───────── 放到哪里 ─────────
const atlases = computed(() => atlasesOf(map.mapView))
const form = ref<TargetForm>({
  into: props.intent.scene ?? NEW_MAP_CHOICE,
  level: props.intent.level ?? null,
  atlas: props.intent.atlas ?? map.atlasId ?? (atlases.value[0]?._id ?? DEFAULT_ATLAS_CHOICE),
  newAtlasName: '',
  parent: props.intent.parent ?? TOP_PARENT,
  name: '',
})
const isNew = computed(() => form.value.into === NEW_MAP_CHOICE)
const atlasOptions = computed(() => [
  ...(atlases.value.length ? atlases.value.map((a) => ({ value: a._id, label: a.name })) : [{ value: DEFAULT_ATLAS_CHOICE, label: '默认地图集' }]),
  { value: NEW_ATLAS_CHOICE, label: '＋ 新建地图集…' },
])
const inAtlas = computed(() => (form.value.atlas === NEW_ATLAS_CHOICE || form.value.atlas === DEFAULT_ATLAS_CHOICE ? [] : scenesIn(map.mapView, form.value.atlas)))
const parentOptions = computed(() => [{ value: TOP_PARENT, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const intoOptions = computed(() => [{ value: NEW_MAP_CHOICE, label: '新建一张地图' }, ...map.scenes.map((s) => ({ value: s._id, label: `放进「${s.name}」` }))])
const labelOf = (v: string, o: Array<{ value: string; label: string }>): string => o.find((x) => x.value === v)?.label ?? ''
const intoScene = computed(() => map.scenes.find((s) => s._id === form.value.into) ?? null)
const intoLevel = computed(() => (intoScene.value && form.value.level ? levelsOf(intoScene.value).find((l) => l._id === form.value.level) ?? null : null))
/** 目标放在哪，一句话。 */
const whereText = computed(() => (isNew.value
  ? `新建 · ${labelOf(form.value.atlas, atlasOptions.value)} · ${labelOf(form.value.parent, parentOptions.value) === '放在集顶层（无上级）' ? '顶层' : labelOf(form.value.parent, parentOptions.value)}`
  : `「${intoScene.value?.name ?? ''}」${intoLevel.value ? ` · ${intoLevel.value.name || '未命名层'}` : ' 整张图'}`))
const atlasNameBad = computed(() => form.value.atlas === NEW_ATLAS_CHOICE && !form.value.newAtlasName.trim())

function replan(): void {
  const a = analysis.value
  if (!a) return
  try {
    let p = map.autoPlan(a, autoTargetOf(form.value, '默认地图集'))
    // 从空白层 / 指定层进来（设计 C5 / C6）：图片直接当那一层的底图，不再另加一层
    if (form.value.into !== NEW_MAP_CHOICE && form.value.level) {
      for (const l of placementOf(a).levels) {
        try { p = assign(a, p, map.mapView, l.source, { kind: 'level', map: { id: form.value.into }, level: { id: form.value.level } }) } catch {
          // 这一层已经有底图 / 已安排了别的图：这份保留自动排的新层
        }
      }
    }
    // 读不了的文件不进计划（预览里单独列出来，不会导入）
    for (const u of unreadableDocs.value) p = unassign(p, u.id)
    plan.value = p
    failure.value = ''
  } catch (e) { failure.value = said(e) }
}
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))

// ───────── 读取 ─────────
const busy = computed(() => phase.value === 'analyzing' || phase.value === 'placing')
const step = computed(() => map.importStep)
async function run(read: (signal: AbortSignal) => Promise<ImportAnalysis>): Promise<void> {
  if (busy.value || map.readOnly) return
  await dropAnalysis()
  failure.value = ''
  phase.value = 'analyzing'
  abort = new AbortController()
  try {
    const a = await read(abort.signal)
    analysis.value = a
    replan()
    phase.value = 'preview'
    if (a.problems.length) failure.value = ''
  } catch (e) {
    phase.value = 'idle'
    if (!abort?.signal.aborted) failure.value = `没能读取：${said(e)}`
  } finally { abort = null }
}
async function readInputs(inputs: ReturnType<typeof inputsFromFiles>): Promise<void> {
  if (!inputs.length) { failure.value = '没有读到文件：请选择地图文件、压缩包或文件夹'; return }
  const only = inputs.length === 1 ? inputs[0]!.file : null
  if (only instanceof File && /\.trpgsave$/i.test(only.name)) { await readPackage(only); return }
  await run((signal) => map.analyzeFiles(inputs, signal))
}
function onPick(e: Event, folder = false): void {
  const el = e.target as HTMLInputElement
  const files = el.files ? inputsFromFiles(el.files) : []
  el.value = ''
  if (folder && !files.length) { failure.value = '这个文件夹里没有读到文件'; return }
  void readInputs(files)
}
/** 地图包：读出来看；是存档 / 备份文件就指路去存档页，不在这里处理。 */
async function readPackage(file: File): Promise<void> {
  if (busy.value) return
  failure.value = ''; phase.value = 'analyzing'
  try {
    const got = await map.readMapPackage(file)
    if (!got) { phase.value = 'idle'; failure.value = '这是存档或完整备份文件，不是地图包：请到「存档」里导入'; return }
    pkg.value = { pkg: got, file }
    phase.value = 'preview'
  } catch (e) { phase.value = 'idle'; failure.value = `没能读取这个地图包：${said(e)}` }
}
async function onDrop(e: DragEvent): Promise<void> {
  dragging.value = false
  if (!e.dataTransfer || busy.value || map.readOnly) return
  try { await readInputs(await inputsFromDrop(e.dataTransfer)) } catch (err) { failure.value = `没能读取拖进来的内容：${said(err)}` }
}
async function onParse(): Promise<void> {
  const r = locationOf(address.value, serviceKind.value)
  if (!r.ok) { failure.value = r.error; return }
  await run((signal) => map.analyzeFrom(r.loc, undefined, signal))
}

// ───────── 预览里的改动（只改内存计划） ─────────
const view = computed(() => { if (!analysis.value || !plan.value) return null; const v = map.planView(analysis.value, plan.value); const bad = new Set(unreadableDocs.value.map((u) => u.id)); return bad.size ? { ...v, unplaced: v.unplaced.filter((id) => !bad.has(id)) } : v })
const problems = computed(() => view.value?.problems ?? [])
const nothing = computed(() => !plan.value || (!plan.value.maps.length && !plan.value.levels.length && !plan.value.puts.length))
const canConfirm = computed(() => phase.value === 'preview' && !map.readOnly && !nothing.value && !problems.value.length && !atlasNameBad.value)
function edit(fn: (a: ImportAnalysis, p: ImportPlan) => ImportPlan): void {
  if (!analysis.value || !plan.value) return
  try { plan.value = fn(analysis.value, plan.value); failure.value = '' } catch (e) { failure.value = said(e) }
}
const onRename = (key: string, name: string): void => edit((_a, p) => rename(p, key, name))
const onReparent = (key: string, parent: Ref | null): void => edit((_a, p) => setPendingParent(p, map.mapView, key, parent))
const onDrop1 = (source: string): void => edit((_a, p) => unassign(p, source))
function onMove(source: string, to: { kind: 'map'; map: Ref } | { kind: 'atlas' }): void {
  edit((a, p) => {
    if (to.kind === 'map') return assign(a, p, map.mapView, source, { kind: 'map', map: to.map })
    const first = p.maps.find((m) => 'key' in m.atlas)?.atlas ?? ({ id: form.value.atlas } as Ref)
    return assign(a, p, map.mapView, source, { kind: 'atlas', atlas: first })
  })
}

/** 读不了的文件（不会导入）：读不到字节的 + 读取器读到一半失败的；每份写一句人话原因，不写术语。 */
const plain = (reason: string): string => (/不完整|截断|unexpected end|EOF|truncat/i.test(reason) ? '文件不完整，读到一半就结束了' : /密码|权限|permission|encrypt|denied/i.test(reason) ? '需要密码或权限，打不开' : /格式|format|no reader|不认识|unsupported/i.test(reason) ? '不认识的格式' : /网址|http|network|fetch|地址/i.test(reason) ? '网址读不到' : '没能读出内容')
const unreadableDocs = computed(() => {
  const a = analysis.value
  if (!a) return [] as Array<{ id: string; name: string; reason: string }>
  return a.states.flatMap((st) => (!st.read.ok && st.reader !== 'none' && !st.read.reason.includes('读取器') ? [{ id: st.id, name: st.name, reason: plain(st.read.reason) }] : []))
})
const unreadable = computed(() => [
  ...(analysis.value?.unreadable ?? []).map((u) => ({ name: u.path.split('/').pop() ?? u.path, reason: '打不开，读不到这个文件' })),
  ...unreadableDocs.value.map((u) => ({ name: u.name, reason: u.reason })),
])
/** 放到…：进「放到哪」选择页；选好后改内存里的计划（非法落点把原因交回选择页红字显示）。 */
function onPlace(source: string): void {
  const a = analysis.value, v = view.value
  if (!a || !v) return
  const file = v.files.find((f) => f.source === source)
  const image = fileKind(a, source) === 'image'
  openPlace({
    fileName: file?.name ?? '这份文件', kind: image ? 'image' : 'data', plan: v,
    onPick: (c: PlaceChoice) => {
      const to: DropTarget = c.level ? { kind: 'level', map: c.map, level: c.level, ...(c.as === 'player' || c.as === 'version' ? { as: c.as } : {}) } : { kind: 'map', map: c.map }
      if (!analysis.value || !plan.value) return
      plan.value = assign(analysis.value, plan.value, map.mapView, source, to)
      failure.value = ''
    },
  })
}
/** 同一张图里同层号的几份 UVTT（2V）：每份旁的说明 + 每张待建图实际会少几层。 */
const versionInfo = computed(() => {
  const a = analysis.value
  const byMap = new Map<string, string[]>()
  for (const l of plan.value?.levels ?? []) if (l.uvtt && 'key' in l.map) byMap.set(l.map.key, [...(byMap.get(l.map.key) ?? []), l.uvtt])
  if (!a) return { notes: {} as Record<string, string>, merged: {} as Record<string, number> }
  const keys = [...byMap.keys()]
  const r = uvttVersionNotes(a.docs, keys.map((k) => byMap.get(k)!))
  return { notes: r.notes, merged: Object.fromEntries(keys.map((k, i) => [k, r.merged[i]!])) as Record<string, number> }
})
/** 图片文件名里认出的网格规格：只提示，导入后在画布上由「一键套用」轻条接手；UVTT 自带网格导入后自动标为已校准。 */
const notes = computed<Record<string, string>>(() => {
  const a = analysis.value
  if (!a) return {}
  const out: Record<string, string> = {}
  for (const l of placementOf(a).levels) {
    const img = l.image
    const g = parseGridFromFilename(a.docs.find((d) => d.id === l.source)?.name ?? l.name, img.width, img.height)
    if (g) out[l.source] = `检测到文件名网格 ${g.via === 'ppi' ? `${Math.round(g.size)} ppi` : `${g.cols}×${g.rows}`}（约 ${Math.round(g.size)} px/格），导入后可在画布上一键套用`
  }
  for (const s of placementOf(a).scenes) if (a.docs.find((d) => d.id === s)?.reader === 'uvtt') out[s] = '自带网格，导入后自动标为已校准'
  // 同一张图里同层号的几份 UVTT 会并成一层楼的几个版本（和落地同一个分法）
  for (const [id, text] of Object.entries(versionInfo.value.notes)) out[id] = out[id] ? `${out[id]}；${text}` : text
  return out
})

// ───────── 确认 / 取消 ─────────
async function confirm(): Promise<void> {
  const a = analysis.value, p = plan.value
  if (!a || !p || !canConfirm.value) return
  phase.value = 'placing'
  failure.value = ''
  try {
    const res = await map.placePlan(a, p)
    landed = true
    if (toShelf) {
      const ids = [...new Set(Object.values(res.maps))]
      handedOff = true
      if (res.problems.length) toast.push('info', res.problems.join('；'))
      modal.pop()
      openSaveToShelf(ids, '导入的地图', undefined, true)
      return
    }
    if (res.problems.length) toast.push('info', res.problems.join('；'))
    else toast.push('success', '已导入')
    modal.close(true)
  } catch (e) { phase.value = 'preview'; failure.value = said(e) }
}
async function dropAnalysis(): Promise<void> {
  const a = analysis.value
  analysis.value = null; plan.value = null
  if (a && !landed) { try { await map.discardAnalysis(a) } catch (e) { toast.push('error', `清理这次读到的文件没成功：${said(e)}`) } }
}
async function cancel(): Promise<void> {
  if (phase.value === 'placing') return
  abort?.abort()
  await dropAnalysis()
  // 从地图设置里点「添加文件…」进来的：取消回到设置页（设计 D09：取消返回原位）；其余入口直接关闭
  if (modal.depth > 1) modal.pop(); else modal.close(true)
}
async function again(): Promise<void> { await dropAnalysis(); pkg.value = null; phase.value = 'idle'; failure.value = '' }
onBeforeUnmount(() => { abort?.abort(); void dropAnalysis(); if (toShelf && !handedOff) map.endShelfImport() })
const folderSupported = typeof document !== 'undefined' && 'webkitdirectory' in document.createElement('input')
</script>

<template>
  <div class="mn-form mn-import" data-testid="map-import-tab">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="import-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <p v-if="map.readOnly" class="trpg-field__hint mn-form__hint" data-testid="import-readonly"><Icon name="lock" :size="14" />{{ READ_ONLY_TIP }}，无法导入。</p>

    <template v-if="phase === 'idle' || phase === 'analyzing'">
      <div v-if="intent.recover" class="lib-banner" data-testid="import-recover-note"><Icon name="info" :size="16" /><span>找回模式：选一个带有缺失地图原版的地图包（.trpgsave），只补缺的部分，已有修改保留。</span></div>
      <Segmented v-model="mode" label="来源方式" :options="[{ value: 'local', label: '本地文件与文件夹' }, { value: 'online', label: '在线地址与地图服务' }]" class="mn-import__seg" :class="{ 'is-busy': busy }" data-testid="import-mode" />
      <div v-if="mode === 'local'" class="mn-drop" :class="{ 'is-over': dragging, 'is-busy': busy }" data-testid="import-drop" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop">
        <Icon name="upload-simple" :size="24" />
        <p>拖入地图文件、压缩包或文件夹到这里</p>
        <div class="mn-drop__btns">
          <label class="trpg-btn" :class="{ 'is-disabled': busy || map.readOnly }"><input class="mn-drop__input" type="file" multiple :disabled="busy || map.readOnly" data-testid="import-file-input" @change="onPick($event)" />选择文件…</label>
          <label v-if="folderSupported" class="trpg-btn" :class="{ 'is-disabled': busy || map.readOnly }"><input class="mn-drop__input" type="file" webkitdirectory :disabled="busy || map.readOnly" data-testid="import-folder-input" @change="onPick($event, true)" />选择文件夹…</label>
        </div>
      </div>
      <div v-else class="mn-online">
        <div class="trpg-field">
          <label class="trpg-field__label" for="mn-addr">地址</label>
          <div class="mn-online__row">
            <input id="mn-addr" v-model="address" class="trpg-input" type="url" placeholder="图片网址、在线地图链接、XYZ / TMS 瓦片地址" autocomplete="off" :disabled="busy || map.readOnly" data-testid="import-address" @keydown.enter.prevent="onParse" />
            <button class="trpg-btn" type="button" :disabled="busy || map.readOnly" data-testid="import-parse" @click="onParse">解析</button>
          </div>
        </div>
        <button class="mn-import__adv" type="button" :aria-expanded="advanced" data-testid="import-advanced" @click="advanced = !advanced"><Icon :name="advanced ? 'caret-down' : 'caret-right'" :size="12" />进阶选项</button>
        <div v-if="advanced" class="trpg-field">
          <span class="trpg-field__label">服务类型</span>
          <SelectField v-model="serviceKind" label="服务类型" :options="SERVICE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))" :selected-label="SERVICE_OPTIONS.find((o) => o.value === serviceKind)?.label" data-testid="import-service" />
          <span class="trpg-field__hint">需要登录或密钥的地址，请先把凭据存在本机后再用；带临时授权参数的地址会被拒绝。</span>
        </div>
      </div>
      <div v-if="phase === 'analyzing'" class="mn-import__busy" role="status" data-testid="import-progress">
        <Icon name="circle-notch" :size="16" class="mn-spin" /><span>{{ step ? `${step.step}（${step.done}/${step.total}）` : '正在读取…' }}</span>
      </div>
    </template>

    <PackageImportPanel v-else-if="pkg" :pkg="pkg.pkg" :file="pkg.file" :to-shelf="toShelf" :recover="!!intent.recover" @cancel="cancel" />

    <template v-else>
      <div class="mn-import__target" data-testid="import-target">
        <div class="trpg-field">
          <span class="trpg-field__label">放到</span>
          <SelectField v-model="form.into" label="放到" :options="intoOptions" :selected-label="labelOf(form.into, intoOptions)" :disabled="phase === 'placing'" data-testid="import-into" @update:model-value="replan()" />
        </div>
        <template v-if="isNew">
          <div class="trpg-field">
            <span class="trpg-field__label">地图集</span>
            <SelectField v-model="form.atlas" label="地图集" :options="atlasOptions" :selected-label="labelOf(form.atlas, atlasOptions)" :disabled="phase === 'placing'" data-testid="import-atlas" @update:model-value="form.parent = TOP_PARENT; replan()" />
            <input v-if="form.atlas === NEW_ATLAS_CHOICE" v-model="form.newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" placeholder="新地图集的名称" aria-label="新地图集的名称" data-testid="import-atlas-name" @change="replan()" />
          </div>
          <div class="trpg-field">
            <span class="trpg-field__label">上级地图</span>
            <SelectField v-model="form.parent" label="上级地图" :options="parentOptions" :selected-label="labelOf(form.parent, parentOptions)" :disabled="phase === 'placing' || !inAtlas.length" data-testid="import-parent" @update:model-value="replan()" />
          </div>
        </template>
        <p class="mn-import__where" data-testid="import-where"><Icon name="map-pin" :size="14" />放到：{{ whereText }}</p>
      </div>
      <p v-if="analysis?.problems.length" class="trpg-field__hint mn-form__hint" data-testid="import-problems"><Icon name="info" :size="14" />{{ analysis.problems.join('；') }}</p>
      <ul v-if="problems.length" class="mn-import__issues" data-testid="import-issues"><li v-for="p in problems" :key="p" class="trpg-field__err"><Icon name="warning" :size="14" />{{ p }}</li></ul>
      <ImportPreview v-if="view" :view="view" :notes="notes" :unreadable="unreadable" :merged="versionInfo.merged" :read-only="map.readOnly || phase === 'placing'" @rename="onRename" @reparent="onReparent" @move-file="onMove" @place="onPlace" @drop="onDrop1" />
      <p v-if="nothing" class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />这批文件没有可导入的内容。</p>
      <div v-if="phase === 'placing'" class="mn-import__busy" role="status" data-testid="import-placing"><Icon name="circle-notch" :size="16" class="mn-spin" /><span>{{ step ? `${step.step}（${step.done}/${step.total}）` : '正在导入…' }}</span></div>
    </template>

    <div v-if="!pkg" class="mn-form__actions">
      <button v-if="phase === 'preview'" class="trpg-btn trpg-btn--quiet mn-import__again" type="button" data-testid="import-again" @click="again">重新选择</button>
      <button class="trpg-btn" type="button" :disabled="phase === 'placing'" data-testid="import-cancel" @click="cancel">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canConfirm" :title="map.readOnly ? READ_ONLY_TIP : phase !== 'preview' ? '先选择要导入的文件' : undefined" data-testid="import-confirm" @click="confirm">确认导入</button>
    </div>
  </div>
</template>
