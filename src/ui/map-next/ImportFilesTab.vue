<script setup lang="ts">
import { carryPicks } from '../../core/map/content/foundry-import'
// D09 页签①「从文件导入」（设计 D09-1，2A）：页签内两段 [本地文件与文件夹 | 在线地址与地图服务]，解析后进同一个导入预览，一次确认落地。
//   管线固定：analyzeFiles / analyzeFrom → buildPlan → planView / validatePlan → placePlan（stores/map-import.ts）。
//   取消 = 中断读取 + discardAnalysis，0 写入；失败整批退回，输入保留可重试；战役只读时整页灰禁。
//   预览里用户的改动只改内存里的计划（plan-edit.ts 纯函数），落点表单一变就按新目标重新排一遍。
import { computed, markRaw, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { openSaveToShelf } from './tree-dialogs'
import { atlasesOf, scenesIn } from '../../core/map/atlas'
import type { ImportAnalysis } from '../../core/map/content/import'
import { nothingToWrite, withoutSkipped, type VttBatch } from '../../core/map/content/vtt-plan'
import PackPicker, { type PackPick } from './PackPicker.vue'
import type { FoundryPackage } from '../../core/map/content/foundry-package'
import { assign, basesInto, carryEdits, fileKind, rename, setPendingParent, unassign, type DropTarget } from '../../core/map/content/plan-edit'
import type { ImportPlan, Ref } from '../../core/map/content/plan'
import { levelHasBase, levelsOf } from '../../core/map/data'
import { parseGridFromFilename } from '../../core/map/grid'
import { imagesOf, sourceCan } from '../../core/map/content/home'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import Segmented from '../kit/Segmented.vue'
import ImportPreview from './ImportPreview.vue'
import LossList from './LossList.vue'
import type { DeletionLoss } from '../../stores/map'
import FlipPreview from './FlipPreview.vue'
import { flipsOf, setFlip, type Flip } from '../../core/map/content/plan-flip'
import { baseSource } from '../../core/map/content/bases'
import { onlineOnly } from './online-probe'
import type { TileService } from '../../core/map/sources/builders/tiles'
import { planTables, tableFiles, type PlanTable } from '../../core/map/content/plan-tables'
import { openPlace, openReplace, type PlaceChoice } from './open-files'
import PackageImportPanel, { type PackageChoice } from './PackageImportPanel.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import type { MapPackage } from '../../stores/map'
import type { ImportInput } from '../../core/map/content/import'
import {
  DEFAULT_ATLAS_CHOICE, NEW_ATLAS_CHOICE, NEW_MAP_CHOICE, SERVICE_OPTIONS, TOP_PARENT, autoTargetOf, inputsFromDrop, inputsFromFiles, locationOf, uvttVersionNotes, type AddIntent, type ServiceKind, type TargetForm,
} from './import-flow'
import { NAME_MAX } from './new-blank'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ intent: AddIntent }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()

const mode = ref<'local' | 'online'>(props.intent.replace ? 'online' : 'local')
const address = ref('')
/** 进阶里填的：最多放大到第几级；空着 = 自动。 */
const deepest = ref('')
const serviceKind = ref<ServiceKind>('auto')
const advanced = ref(false)
const dragging = ref(false)
const phase = ref<'idle' | 'analyzing' | 'preview' | 'placing'>('idle')
const failure = ref('')
const analysis = shallowRef<ImportAnalysis | null>(null)
const plan = shallowRef<ImportPlan | null>(null)
/** 模组包挑地图：full = 全选那一份分析；picks = 改过的勾选。算完前确认键灰着，只认最后一次。 */
const full = shallowRef<ImportAnalysis | null>(null), picks = shallowRef<ReadonlyMap<FoundryPackage, PackPick>>(new Map()), picking = ref(false)
let pickTurn = 0
const pickOf = (pkg: FoundryPackage): PackPick => picks.value.get(pkg) ?? { off: new Set(), extras: false }
async function onPackPick(pkg: FoundryPackage, pick: PackPick): Promise<void> {
  const from = full.value
  if (!from) return
  picks.value = new Map(picks.value).set(pkg, pick)
  const turn = ++pickTurn
  picking.value = true
  try {
    const got = await map.choosePacks(from, picks.value)
    if (turn !== pickTurn || full.value !== from) return
    analysis.value = got
    replan(true)
  } catch (e) { if (turn === pickTurn) failure.value = `没能按这个挑法重新算：${said(e)}` } finally { if (turn === pickTurn) picking.value = false }
}
/** 放进已有的图时：每份新资料在图上对上了几条（和落地同一个核对）。null = 还没核对 / 不是放进已有的图。 */
const hits = shallowRef<ReadonlyMap<string, number> | null>(null), joining = ref(false)
let joinTurn = 0
/** 读到的地图包（.trpgsave，或内含 trpg-manifest 的压缩包）：同一个入口，走勾选 + 落点的包预览（设计 M6）；几个包、加散文件都在同一个预览里（设计 §2.1），一次确认。 */
interface PkgBlock { pkg: MapPackage; file: File; choice: PackageChoice | null; skip: boolean }
/** pkg（整包内容、文件字节）不进响应式；选择（choice）和「这一块不导入」（skip）要响应式。 */
const pkgs = ref<PkgBlock[]>([])
/** 拒收的压缩包、不能当地图包拆的存档备份：整个不导入，只在「读不了」里写原因。 */
const refused = ref<Array<{ name: string; reason: string }>>([])
/** 手机上一次导 500 MB 以上：提示一句，不拦。 */
const bigOnPhone = ref(false)
const BIG = 500 * 1024 * 1024
const onPhone = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (max-width: 800px)').matches
let lastInputs: ImportInput[] = []
const addInput = ref<HTMLInputElement | null>(null)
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

/** repicked = 换了挑图的勾选：改过的名字、上级、已导过的图怎么办带过来。 */
function replan(repicked = false): void {
  const a = analysis.value
  if (!a) return
  try {
    let p = map.buildPlan(a, autoTargetOf(form.value))
    // 从空白层 / 指定层进来（设计 C5 / C6）：图片直接当那一层的底图，不再另加一层
    if (form.value.into !== NEW_MAP_CHOICE && form.value.level) {
      // 没有去处的图片默认不导入；指定了层、又只有这一张没去处的图时，直接当这层的底图，好几张不猜
      const images = imagesOf(a)
      const lost = new Set((a.relations?.left ?? []).map((x) => x.end.source))
      const pick = images.filter((l) => !lost.has(l.source) || images.filter((x) => lost.has(x.source)).length === 1)
      for (const l of pick) {
        try { p = assign(a, p, map.mapView, l.source, { kind: 'level', map: { id: form.value.into }, level: { id: form.value.level } }) } catch {
          // 这一层已经有底图 / 已安排了别的图：这份保留自动排的新层
        }
      }
    }
    // 从「添加底图…」进来、那一层还没有底图：瓦片包、链接直接当那一层的底图，不另加一层
    if (form.value.into !== NEW_MAP_CHOICE && form.value.level) p = basesInto(p, form.value.into, form.value.level, !!intoLevel.value && !levelHasBase(intoLevel.value) && !map.basesOn(form.value.into, form.value.level).length)
    // 用户在预览里挑过的（放不放笔记、上下翻）换了落点照样算数
    const before = plan.value
    if (repicked && before) p = carryEdits(before, p)
    const kept = { ...p, ...(before?.tableNotes ? { tableNotes: before.tableNotes } : {}), ...(before?.links ? { links: before.links } : {}), ...(before?.vtt && !repicked ? { vtt: before.vtt } : {}) }
    plan.value = asChosen(a, before ? flipsOf(a, before).filter((f) => f.flipped).reduce((acc, f) => setFlip(acc, f, true), kept) : kept)
    failure.value = ''
  } catch (e) { failure.value = said(e) }
  void rejoin(a)
}
/** 放进已有的图：和图上现成的地点核对一遍（清单里写对上了几个）。 */
async function rejoin(a: ImportAnalysis): Promise<void> {
  const turn = ++joinTurn, scene = form.value.into
  hits.value = null
  if (scene === NEW_MAP_CHOICE || !plan.value) { joining.value = false; return }
  joining.value = true
  try {
    const got = await map.previewJoin(a, scene)
    if (turn !== joinTurn || analysis.value !== a || !plan.value) return
    hits.value = got
    plan.value = asChosen(a, plan.value, got)
  } catch (e) { if (turn === joinTurn) failure.value = `没能和图上的地点核对：${said(e)}` } finally { if (turn === joinTurn) joining.value = false }
}
// ───────── 文件没写哪边朝上：看着缩略图挑 ─────────
const flips = computed(() => (analysis.value && plan.value ? flipsOf(analysis.value, plan.value) : []))
/** 这份数据要放的那张图的底图（这批里新带的，或已有图上的）。 */
function pictureOf(f: Flip): string {
  const a = analysis.value, p = plan.value, put = p?.puts.find((x) => x.source === f.source && x.as === 'data')
  if (!a || !p || put?.as !== 'data') return ''
  if ('id' in put.map) { const s = map.scenes.find((x) => x._id === (put.map as { id: string }).id); return (s && levelsOf(s)[0]?.background?.src) || '' }
  const key = put.map.key, base = p.levels.find((l) => 'key' in l.map && l.map.key === key && l.base)?.base
  const doc = base ? a.docs.find((d) => d.id === baseSource(base)) : null
  return (doc && sourceCan(a, doc).image?.src) || ''
}
const flipPoints = (f: Flip) => (): Promise<Array<[number, number]>> => (analysis.value ? map.flipPoints(analysis.value, f.source, f.items) : Promise.resolve([]))
const nameOfSource = (id: string): string => analysis.value?.docs.find((d) => d.id === id)?.name ?? id
const onFlip = (f: Flip, on: boolean): void => edit((_a, p) => setFlip(p, f, on))
const joined = computed(() => new Set([...(hits.value ?? [])].map(([id]) => id)))
const have = computed(() => tableFiles(map.mapSources))
const listTables = (a: ImportAnalysis, p: ImportPlan, got: ReadonlyMap<string, number> | undefined): PlanTable[] => planTables(a, p, got, have.value)
/** 勾选就是导不导入的那几行（整份重复的、战役里已经有的）：照这次放到哪，导入一份进计划。 */
function bring(a: ImportAnalysis, p: ImportPlan, t: PlanTable, on: boolean): ImportPlan {
  if (!on) return unassign(p, t.source)
  const into = form.value.into
  return assign(a, p, map.mapView, t.source, into !== NEW_MAP_CHOICE ? { kind: 'map', map: { id: into } } : { kind: 'atlas', atlas: { id: form.value.atlas } })
}
/** 重新排过计划以后：勾选就是导不导入的那几行，勾过才留在计划里。 */
function asChosen(a: ImportAnalysis, p: ImportPlan, got?: ReadonlyMap<string, number>): ImportPlan {
  let next = p
  for (const t of listTables(a, p, got).filter((x) => x.bring)) {
    const want = p.tableNotes?.[t.key] === true
    if (want !== t.included) next = bring(a, next, t, want)
  }
  return next
}
const tables = computed(() => (analysis.value && plan.value ? listTables(analysis.value, plan.value, hits.value ?? undefined) : []))
/** 认不准、要用户勾的那几列：只列这次导入的表里的。 */
const links = computed(() => (analysis.value?.relations?.links ?? []).filter((l) => l.auto === null && tables.value.some((t) => t.included && t.source === l.source && t.item === l.item)))
function onLink(key: string, to: string): void { edit((_a, p) => ({ ...p, links: { ...p.links, [key]: to } })) }
function onTable(t: PlanTable, on: boolean): void {
  const noted = (p: ImportPlan): ImportPlan => ({ ...p, tableNotes: { ...p.tableNotes, [t.key]: on } })
  if (!t.bring) { edit((_a, p) => noted(p)); return }
  edit((a, p) => noted(bring(a, p, t, on)))
}
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))

// ───────── 读取 ─────────
const busy = computed(() => phase.value === 'analyzing' || phase.value === 'placing')
const step = computed(() => map.importStep)
/** 在线地址 / 服务：只有散文件这一种预览。 */
async function run(read: (signal: AbortSignal) => Promise<ImportAnalysis>): Promise<void> {
  if (busy.value || map.readOnly) return
  await dropAnalysis()
  failure.value = ''
  phase.value = 'analyzing'
  const ctl = (abort = new AbortController())
  try {
    const a = await read(ctl.signal)
    if (abort !== ctl) { await map.discardAnalysis(a); return }
    analysis.value = a
    replan()
    phase.value = 'preview'
  } catch (e) {
    if (abort !== ctl) return // 这一批已经作废：晚到的错误不显示
    phase.value = 'idle'
    if (!ctl.signal.aborted) failure.value = `没能读取：${said(e)}`
  } finally { if (abort === ctl) abort = null }
}
/** 本地一批输入（文件、文件夹、压缩包、地图包混选）：普通压缩包展开、地图包不展开，其余走同一套识别，进同一个预览。 */
async function readInputs(inputs: ImportInput[]): Promise<void> {
  if (!inputs.length) { failure.value = '没有读到文件：请选择地图文件、压缩包或文件夹'; return }
  if (busy.value || map.readOnly) return
  lastInputs = inputs
  const kept = full.value?.picker && picks.value.size ? { from: full.value.picker.packs, picks: picks.value } : null // 补文件、重读：勾选带过来
  await dropAnalysis()
  pkgs.value = []; refused.value = []
  bigOnPhone.value = onPhone() && inputs.reduce((n, x) => n + (x.file instanceof Blob ? x.file.size : x.file.byteLength), 0) >= BIG
  failure.value = ''; phase.value = 'analyzing'
  const ctl = (abort = new AbortController())
  try {
    const r = await map.analyzeBatch(inputs, ctl.signal)
    if (abort !== ctl) { if (r.analysis) await map.discardAnalysis(r.analysis); return }
    refused.value = r.refused.map((x) => ({ name: x.path.split('/').pop() ?? x.path, reason: x.reason }))
    const blocks: PkgBlock[] = []
    for (const pk of r.packages) {
      const file = pk.file instanceof File ? pk.file : new File([pk.file], pk.path.split('/').pop() ?? pk.path)
      try {
        const got = await map.readMapPackage(file)
        if (!got) refused.value = [...refused.value, { name: file.name, reason: '是存档或完整备份，不是地图包；要恢复存档请到「存档」里导入' }]
        else blocks.push({ pkg: markRaw(got), file: markRaw(file), choice: null, skip: false })
      } catch (e) { refused.value = [...refused.value, { name: file.name, reason: `没能读取这个地图包：${said(e)}` }] }
    }
    pkgs.value = blocks
    analysis.value = r.analysis
    full.value = r.analysis; picks.value = new Map(); picking.value = false; pickTurn++
    if (r.analysis) replan()
    phase.value = 'preview'
    if (kept && r.analysis?.picker) for (const [pkg, pick] of carryPicks(kept.from, kept.picks, r.analysis.picker.packs)) void onPackPick(pkg, pick)
  } catch (e) {
    if (abort !== ctl) return // 这一批已经作废：晚到的错误不显示
    phase.value = 'idle'
    if (!ctl.signal.aborted) failure.value = `没能读取：${said(e)}`
  } finally { if (abort === ctl) abort = null }
}
function onPick(e: Event, folder = false): void {
  const el = e.target as HTMLInputElement
  const files = el.files ? inputsFromFiles(el.files) : []
  el.value = ''
  if (folder && !files.length) { failure.value = '这个文件夹里没有读到文件'; return }
  void readInputs(files)
}
/** 「访问不了」的文件一时读不到（网络、权限）：同一批输入重新读一遍，预览原位刷新。 */
function retryRead(): void { if (lastInputs.length) void readInputs(lastInputs) }
/** 补上缺的配套文件：选到的加进这一批，整批重新分析（预览原位刷新）。 */
function onAddFiles(_source: string): void { addInput.value?.click() }
function onAdded(e: Event): void {
  const el = e.target as HTMLInputElement
  const more = el.files ? inputsFromFiles(el.files) : []
  el.value = ''
  if (more.length) void readInputs([...lastInputs, ...more.filter((m) => !lastInputs.some((x) => x.path === m.path))])
}
async function onDrop(e: DragEvent): Promise<void> {
  dragging.value = false
  if (!e.dataTransfer || busy.value || map.readOnly) return
  try { await readInputs(await inputsFromDrop(e.dataTransfer)) } catch (err) { failure.value = `没能读取拖进来的内容：${said(err)}` }
}
/** 「换成在线地址…」：读新地址、和原来那张比内容都算「正在读取」，读好直接到换文件的确认窗。这之前什么都没写，随时能取消。 */
async function readSwap(loc: Parameters<typeof map.analyzeFrom>[0], to: NonNullable<AddIntent['replace']>): Promise<void> {
  if (busy.value || map.readOnly) return
  await dropAnalysis()
  failure.value = ''
  phase.value = 'analyzing'
  const ctl = (abort = new AbortController())
  try {
    const a = await map.analyzeFrom(loc, undefined, ctl.signal)
    if (abort !== ctl) { await map.discardAnalysis(a); return }
    const draft = await map.prepareReplace(to.key, to.at, a, to.name)
    if (abort !== ctl) { await map.cancelReplace(draft.id); return }
    landed = true // 这一批交给换文件的窗管了（取消、失败由它清）
    modal.pop()
    openReplace(draft, map.fileFacts(to.key).others.length, map.placeText(to.at))
  } catch (e) {
    if (abort !== ctl) return
    phase.value = 'idle'
    if (!ctl.signal.aborted) failure.value = `没能读取：${said(e)}`
  } finally { if (abort === ctl) abort = null }
}
async function onParse(): Promise<void> {
  // 数字框交回的是数字，空着是空串
  const typed = String(deepest.value ?? '').trim(), level = typed ? Number(typed) : undefined
  if (level !== undefined && !(Number.isInteger(level) && level >= 0 && level <= 30)) { failure.value = '最多放大到第几级：填 0 到 30 的整数，或空着'; return }
  const r = locationOf(address.value, serviceKind.value, level)
  if (!r.ok) { failure.value = r.error; return }
  if (props.intent.replace) await readSwap(r.loc, props.intent.replace)
  else await run((signal) => map.analyzeFrom(r.loc, undefined, signal))
}

// ───────── 预览里的改动（只改内存计划） ─────────
const view = computed(() => (analysis.value && plan.value ? map.planView(analysis.value, plan.value) : null))
const problems = computed(() => view.value?.problems ?? [])
/** 已经导过的场景图怎么办：整批只有 store 算的这一份（认到哪张、能不能覆盖、合起来断开什么、印记），确认写入用的也是它。null = 还没核对完。 */
const batch = shallowRef<VttBatch | null>(null), oldNotes = shallowRef<ReadonlySet<string>>(new Set())
let batchTurn = 0
/** 没核对完时先列出哪几行导过。 */
const vttEntries = computed(() => batch.value?.rows ?? (analysis.value && plan.value ? map.vttGuess(analysis.value, plan.value).rows : []))
const repeats = computed(() => vttEntries.value.filter((x) => x.repeat))
/** 用户自己的选择（勾不勾删笔记不算）。 */
const asked = computed(() => JSON.stringify([plan.value?.vtt, plan.value?.maps.map((m) => m.key), plan.value?.levels.map((l) => [l.key, l.map, l.name, l.uvtt])]))
const withNotes = ref(false)
/** 用户看过以后，要改动的内容又变了。 */
const changed = ref(false)
let shown: { asked: string; seen: string } | null = null
// 选择变了、战役里任何地方变了都重算；晚到的旧结果不算数
watch([asked, () => map.wholeMap], async () => {
  const mine = ++batchTurn, a = analysis.value, p = plan.value, key = asked.value
  batch.value = null
  if (!a || !p || !map.vttGuess(a, p).rows.some((x) => x.repeat)) { shown = null; changed.value = false; withNotes.value = false; return }
  try {
    const [got, old] = await Promise.all([map.vttBatch(a, p), map.nothingNew(a)])
    if (mine !== batchTurn) return
    oldNotes.value = old
    if (shown && shown.seen !== got.seen) { withNotes.value = false; changed.value = shown.asked === key }
    shown = { asked: key, seen: got.seen }; batch.value = got
  } catch (e) { if (mine === batchTurn) failure.value = said(e) }
}, { immediate: true })
/** 预览每一行用的：正在核对、不能覆盖的原因、几行撞到一张、要提醒的话。 */
const repeatRows = computed(() => repeats.value.map((x) => ({
  map: x.map, name: map.scenes.find((s) => s._id === x.existing)?.name ?? '', action: x.action === 'create' ? 'skip' as const : x.action, checking: !batch.value,
  ...(x.why ? { blocked: x.why } : {}), ...(x.clash ? { clash: x.clash } : {}),
  ...(x.partial || x.plan?.notes.length ? { warn: [...(x.partial ? ['部分文件相同，请核对要覆盖的地图'] : []), ...(x.plan?.notes ?? [])].join('；') } : {}),
})))
/** 整批核对完、选了覆盖的都能覆盖，才许确认。 */
const overwriteReady = computed(() => !repeats.value.length || (!!batch.value && batch.value.ok))
const allSkipped = computed(() => !!plan.value && repeats.value.length > 0 && nothingToWrite(map.withoutRepeatedNotes(withoutSkipped(plan.value, vttEntries.value), oldNotes.value)))
function onChoose(key: string | null, choice: 'skip' | 'copy' | 'overwrite'): void {
  const p = plan.value, can = (k: string): boolean => choice !== 'overwrite' || (!!batch.value && !batch.value.rows.find((r) => r.map === k)?.why)
  if (p) plan.value = { ...p, vtt: { ...p.vtt, ...Object.fromEntries((key ? [key] : repeats.value.map((x) => x.map)).filter(can).map((k) => [k, choice])) } }
}
/** 会断开、能删哪几篇（整批一份）。 */
const loss = computed<DeletionLoss | null>(() => (batch.value?.gone.length ? { ...batch.value.loss, places: 0, tables: [] } : null))
watch(withNotes, (yes) => { if (yes) changed.value = false; if (plan.value && !!plan.value.vttNotes !== yes) plan.value = { ...plan.value, vttNotes: yes } })
const tableCount = computed(() => tables.value.filter((t) => t.included).length)
const ALL_SKIPPED = '这几张图都已经导过、现在是「跳过」，没有要写入的东西。要再导一份，请改成「另存为新」。'
const nothing = computed(() => !plan.value || (!plan.value.maps.length && !plan.value.levels.length && !plan.value.puts.length))
/** 要写的地图包块（没被「这一块不导入」去掉、至少选了一张图）。 */
const packs = computed(() => pkgs.value.filter((b) => !b.skip && !!b.choice && b.choice.ids.length > 0))
const packsBad = computed(() => pkgs.value.some((b) => !b.skip && !!b.choice && b.choice.ids.length > 0 && !b.choice.ok))
const packMaps = computed(() => packs.value.reduce((n, b) => n + b.choice!.ids.length, 0))
/** 散文件这一块会建几张图（放进已有的图时按加几层算）。 */
/** 跳过的已导图不算。 */
const fileMaps = computed(() => { const p = plan.value && withoutSkipped(plan.value, vttEntries.value); return p ? (p.maps.length || p.levels.length) : 0 })
const canConfirm = computed(() => phase.value === 'preview' && !picking.value && overwriteReady.value && !joining.value && !map.readOnly && !packsBad.value && (packMaps.value > 0 || (!nothing.value && !allSkipped.value && !problems.value.length && !atlasNameBad.value)) && !(problems.value.length && !nothing.value))
const mixed = computed(() => pkgs.value.length > 0 && !!analysis.value)
/** 「将导入：1 张图、2 张表」，没有的不写。 */
const summary = computed(() => { const maps = packMaps.value + (analysis.value && !nothing.value ? fileMaps.value : 0), sheets = analysis.value && !nothing.value ? tableCount.value : 0; return [maps ? `${maps} 张图` : '', sheets ? `${sheets} 张表` : ''].filter(Boolean).join('、') })
/** 只有一个地图包、又是「找回」或「导入到地图库」：包自己带完整的确认流程。 */
const soloPanel = computed(() => pkgs.value.length === 1 && !analysis.value && (toShelf || !!props.intent.recover))
function edit(fn: (a: ImportAnalysis, p: ImportPlan) => ImportPlan): void {
  if (!analysis.value || !plan.value) return
  try { plan.value = fn(analysis.value, plan.value); failure.value = '' } catch (e) { failure.value = said(e) }
}
const onRename = (key: string, name: string): void => edit((_a, p) => rename(p, key, name))
const onReparent = (key: string, parent: Ref | null): void => edit((_a, p) => setPendingParent(p, map.mapView, key, parent))
const onDrop1 = (source: string): void => edit((_a, p) => unassign(p, source))
const onEdit = (fn: (a: ImportAnalysis, p: ImportPlan) => ImportPlan): void => edit(fn)
/** 单个文件勾上 = 单独成一张新地图（放到第一个待建图所在的地图集，或表单里选的地图集）。 */
const onAlone = (source: string): void => onMove(source, { kind: 'atlas' })
function onMove(source: string, to: { kind: 'map'; map: Ref } | { kind: 'atlas' }): void {
  edit((a, p) => {
    if (to.kind === 'map') return assign(a, p, map.mapView, source, { kind: 'map', map: to.map })
    const first = p.maps.find((m) => 'key' in m.atlas)?.atlas ?? ({ id: form.value.atlas } as Ref)
    return assign(a, p, map.mapView, source, { kind: 'atlas', atlas: first })
  })
}

/** 读不了的文件（不会导入）：读不到字节的、读取器读到一半失败的、拒收的压缩包 / 不能拆的存档备份；每份写一句人话原因，不写术语。原因文字只用来显示，能不能导入由读取结果的结构决定。 */
const plain = (reason: string): string => (/不完整|截断|unexpected end|EOF|truncat/i.test(reason) ? '文件不完整，读到一半就结束了' : /密码|权限|permission|encrypt|denied/i.test(reason) ? '打不开：需要密码或权限' : /格式|format|no reader|不认识|unsupported/i.test(reason) ? '不认识的格式' : /网址|http|network|fetch|地址/i.test(reason) ? '访问不了，网址读不到' : '没能读出内容')
const unreadable = computed((): Array<{ name: string; reason: string; retry?: boolean }> => [
  ...refused.value,
  ...(analysis.value?.unreadable ?? []).map((u) => ({ name: u.path.split('/').pop() ?? u.path, reason: '访问不了：读不到这个文件', retry: true })),
  ...(analysis.value?.docs.filter((d) => !d.parent).flatMap((d) => { const n = sourceCan(analysis.value!, d).none; return n?.as === 'failed' ? [{ name: d.name, reason: plain(n.reason) }] : [] }) ?? []),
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
/** 只能在线看的在线底图：解析完试一块就知道。 */
const onlineNotes = ref<Record<string, string>>({})
watch(analysis, async (a) => {
  onlineNotes.value = {}
  if (!a) return
  for (const doc of a.docs) {
    const services = (a.loaded[doc.id]?.items ?? []).flatMap((i) => (i.detail.service ? [i.detail.service as TileService] : []))
    if (!services.length || doc.location?.kind === 'service' && doc.location.auth) continue
    if (await onlineOnly(services[0]!) && analysis.value === a) onlineNotes.value = { ...onlineNotes.value, [doc.id]: '只能在线看，断网看不到' }
  }
})
/** 图片文件名里认出的网格规格：只提示，导入后在画布上由「一键套用」轻条接手；UVTT 自带网格导入后自动标为已校准。 */
const notes = computed<Record<string, string>>(() => {
  const a = analysis.value
  if (!a) return {}
  const out: Record<string, string> = {}
  for (const l of imagesOf(a)) {
    const img = l.image
    const g = parseGridFromFilename(a.docs.find((d) => d.id === l.source)?.name ?? l.name, img.width, img.height)
    if (g) out[l.source] = `检测到文件名网格 ${g.via === 'ppi' ? `${Math.round(g.size)} ppi` : `${g.cols}×${g.rows}`}（约 ${Math.round(g.size)} px/格），导入后可在画布上一键套用`
  }
  for (const d of a.docs) if (d.reader === 'uvtt' && !d.parent) out[d.id] = '自带网格，导入后自动标为已校准'
  // 同一张图里同层号的几份 UVTT 会并成一层楼的几个版本（和落地同一个分法）
  for (const [id, text] of [...Object.entries(versionInfo.value.notes), ...Object.entries(onlineNotes.value)]) out[id] = out[id] ? `${out[id]}；${text}` : text
  return out
})

// ───────── 确认 / 取消 ─────────
async function confirm(): Promise<void> {
  const a = analysis.value, p = plan.value
  if (!canConfirm.value) return
  // 哪几张表放笔记：照预览现在的勾选交下去
  const files = a && p && !nothing.value ? { analysis: a, plan: { ...p, tableNotes: Object.fromEntries(tables.value.map((t) => [t.key, t.on && t.included])), ...(batch.value ? { vttSeen: batch.value.seen } : {}) } } : undefined
  if (toShelf && packs.value.length && files) { failure.value = '导入到地图库一次只能选地图包，或者只选散文件；请分两次导入'; return }
  phase.value = 'placing'
  failure.value = ''
  try {
    // 「换成在线地址…」：读好的这份链接换掉那一张底图，不另加
    if (props.intent.replace && a) {
      const { key, at, name } = props.intent.replace, draft = await map.prepareReplace(key, at, a, name)
      landed = true // 这一批交给换文件的窗管了（取消、失败由它清）
      modal.pop()
      openReplace(draft, 0, map.placeText(at))
      return
    }
    // 导入和给表放笔记是同一步：完成提示带撤销，一步整份回到导入以前（放进已有的图时那张图上可能已经有笔记和修改）
    const into = !toShelf && !!files && !isNew.value ? intoScene.value?.name ?? '' : null
    let res!: Awaited<ReturnType<typeof map.placeAll>>
    const place = async (): Promise<void> => { res = await map.placeAll({ packages: packs.value.map((b) => ({ pkg: b.pkg, ids: b.choice!.ids, target: b.choice!.target })), ...(files ? { files } : {}) }) }
    let back: (() => void) | null = null
    if (toShelf) await place(); else back = await map.tracked(place)
    if (a && !files) await dropAnalysis() // 地图包和散文件混选、散文件全被跳过：读它们时新存的原件没人用，当场清（共享的、别处引用着的不删）
    landed = true
    const note: string[] = []
    if (res.place?.problems.length) note.push(res.place.problems.join('；'))
    if (unreadable.value.length) note.push(`另有 ${unreadable.value.length} 份读不了的没有导入`)
    const total = res.maps.length + Object.keys(res.place?.maps ?? {}).length
    const first = res.place?.first ?? res.maps[0]?.map ?? null
    if (toShelf) {
      // 地图包放进草稿的图也要交过去（以前只交散文件那块的编号，几个地图包会整个丢掉）；各自原来所在的集名取草稿里的集，保存页默认按它们放
      const ids = [...new Set([...res.maps.map((m) => m.map), ...Object.values(res.place?.maps ?? {})])]
      const originals = Object.fromEntries(ids.map((id) => [id, res.origins[id] ?? '']))
      handedOff = true
      if (note.length) toast.push('info', note.join('；'))
      modal.pop()
      openSaveToShelf(ids, '导入的地图', undefined, true, undefined, { originals, fresh: [...new Set([...res.fresh, ...(files ? a!.fresh : [])])], draftAtlases: res.atlases })
      return
    }
    const tail = note.length ? `，${note.join('；')}` : ''
    // 只导表：说几张表，不说"0 张地图"
    const made = tableCount.value, done = into !== null ? `已放进「${into}」${tail}` : total ? `已导入 ${total} 张地图${tail}` : `已导入 ${made} 张表${tail}`
    if (back) { const undo = back; toast.undoable(done, () => { try { undo() } catch (e) { toast.error(`没能撤销：${said(e)}`) } }) } else toast.push(note.length ? 'info' : 'success', done)
    modal.close(true)
    if (first) void map.open(first)
  } catch (e) { phase.value = 'preview'; failure.value = `没有导入成功，本战役没有任何改动：${said(e).replace(/^导入没完成[^：]*：/, '')}` }
}
async function dropAnalysis(): Promise<void> {
  const a = analysis.value
  analysis.value = null; plan.value = null; hits.value = null; joinTurn++; joining.value = false
  full.value = null; picks.value = new Map(); pickTurn++; picking.value = false
  if (a && !landed) { try { await map.discardAnalysis(a) } catch (e) { toast.push('error', `清理这次读到的文件没成功：${said(e)}`) } }
}
async function cancel(): Promise<void> {
  if (phase.value === 'placing') return
  abort?.abort(); abort = null
  await dropAnalysis()
  // 从地图设置里点「添加文件…」进来的：取消回到设置页（设计 D09：取消返回原位）；其余入口直接关闭
  if (modal.depth > 1) modal.pop(); else modal.close(true)
}
async function again(): Promise<void> { await dropAnalysis(); pkgs.value = []; refused.value = []; phase.value = 'idle'; failure.value = '' }
onMounted(() => { if (props.intent.files?.length) void readInputs(inputsFromFiles(props.intent.files)) })
onBeforeUnmount(() => { abort?.abort(); abort = null; void dropAnalysis(); if (toShelf && !handedOff) map.endShelfImport() })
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
            <input id="mn-addr" v-model="address" class="trpg-input" type="url" placeholder="图片网址、瓦片网址" autocomplete="off" :disabled="busy || map.readOnly" data-testid="import-address" @keydown.enter.prevent="onParse" />
            <button class="trpg-btn" type="button" :disabled="busy || map.readOnly" data-testid="import-parse" @click="onParse">解析</button>
          </div>
        </div>
        <button class="mn-import__adv" type="button" :aria-expanded="advanced" data-testid="import-advanced" @click="advanced = !advanced"><Icon :name="advanced ? 'caret-down' : 'caret-right'" :size="12" />进阶选项</button>
        <div v-if="advanced" class="trpg-field">
          <span class="trpg-field__label">服务类型</span>
          <SelectField v-model="serviceKind" label="服务类型" :options="SERVICE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))" :selected-label="SERVICE_OPTIONS.find((o) => o.value === serviceKind)?.label" data-testid="import-service" />
          <span class="trpg-field__label">最多放大到第几级</span>
          <input v-model="deepest" class="trpg-input" type="number" inputmode="numeric" min="0" max="30" placeholder="自动" aria-label="最多放大到第几级" :disabled="busy || map.readOnly" data-testid="import-deepest" />
          <span class="trpg-field__hint">需要登录或密钥的地址，请先把凭据存在本机后再用；带临时授权参数的地址会被拒绝。</span>
        </div>
      </div>
      <div v-if="phase === 'analyzing'" class="mn-import__busy" role="status" data-testid="import-progress">
        <Icon name="circle-notch" :size="16" class="mn-spin" /><span>{{ step ? `${step.step}（${step.done}/${step.total}）` : '正在读取…' }}</span>
      </div>
    </template>

    <!-- 只有一个地图包、而且是「找回」或「导入到地图库」：包自己带完整的确认流程 -->
    <PackageImportPanel v-else-if="soloPanel" :pkg="pkgs[0]!.pkg" :file="pkgs[0]!.file" :to-shelf="toShelf" :recover="!!intent.recover" @cancel="cancel" />

    <template v-else>
      <div v-if="!analysis && unreadable.length" class="mn-prev__unread" role="alert" data-testid="import-unreadable">
        <p class="mn-prev__lead is-warn"><Icon name="warning" :size="14" />这 {{ unreadable.length }} 份读不了，不会导入：<button v-if="unreadable.some((u) => u.retry) && !map.readOnly && !busy" class="trpg-btn trpg-btn--small" type="button" data-testid="import-unreadable-retry" @click="retryRead"><Icon name="arrow-clockwise" :size="14" />重试读取</button></p>
        <ul><li v-for="u in unreadable" :key="u.name" class="mn-prev__row is-file" style="--d: 0"><Icon name="file" :size="14" /><span class="mn-prev__name" :title="u.name">{{ u.name }}</span><span class="mn-prev__note">{{ u.reason }}</span></li></ul>
      </div>
      <section v-for="(b, i) in pkgs" :key="b.file.name + i" class="mn-blk" :class="{ 'is-framed': mixed || pkgs.length > 1 }" :data-testid="`import-block-pkg`">
        <header v-if="mixed || pkgs.length > 1" class="mn-blk__head">
          <h4>{{ mixed || pkgs.length > 1 ? ['①', '②', '③', '④', '⑤', '⑥'][i] : '' }} 地图包 · {{ b.file.name }}（{{ b.pkg.items.length }} 张地图）</h4>
          <MoreMenu v-if="!map.readOnly && phase === 'preview'" :label="`地图包：${b.file.name}`" :items="[b.skip ? { key: 'back', label: '恢复导入这一块' } : { key: 'skip', label: '这一块不导入' }]" :testid="`import-block-menu`" @select="b.skip = $event === 'skip'" />
        </header>
        <p v-if="b.skip" class="mn-blk__off" data-testid="import-block-off">{{ b.file.name }} · 不导入 <button class="mn-link" type="button" @click="b.skip = false">恢复</button></p>
        <PackageImportPanel v-else :pkg="b.pkg" :file="b.file" embedded @cancel="cancel" @change="b.choice = $event" />
      </section>
      <section v-if="analysis" class="mn-blk" :class="{ 'is-framed': pkgs.length > 0 }" data-testid="import-block-files">
        <header v-if="pkgs.length" class="mn-blk__head"><h4>{{ ['①', '②', '③', '④', '⑤', '⑥', '⑦'][pkgs.length] }} 其他文件{{ analysis.archives?.length ? `（${analysis.archives.map((z) => `${z.path.split('/').pop()} 展开 ${z.entries} 份`).join('、')}）` : '' }}</h4></header>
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
        <p v-if="bigOnPhone" class="trpg-field__hint mn-form__hint" data-testid="import-big"><Icon name="info" :size="14" />这批文件较大，建议在电脑上导入。</p>
        <p v-if="analysis?.problems.length" class="trpg-field__hint mn-form__hint" data-testid="import-problems"><Icon name="info" :size="14" />{{ analysis.problems.join('；') }}</p>
        <ul v-if="problems.length" class="mn-import__issues" data-testid="import-issues"><li v-for="p in problems" :key="p" class="trpg-field__err"><Icon name="warning" :size="14" />{{ p }}</li></ul>
        <FlipPreview v-for="f in flips" :key="f.source" :flip="f" :name="nameOfSource(f.source)" :picture="pictureOf(f)" :points="flipPoints(f)" :read-only="map.readOnly || phase === 'placing'" @set="(on) => onFlip(f, on)" />
        <PackPicker v-for="x in full?.picker?.packs ?? []" :key="x.bundle.id" :title="x.bundle.title" :pkg="x.pkg" :pick="pickOf(x.pkg)" :disabled="map.readOnly || phase !== 'preview'" @change="onPackPick(x.pkg, $event)" />
        <ImportPreview v-if="view" :view="view" :tables="tables" :links="links" :picked="plan?.links" :into="!isNew" :joined="joined" :repeats="repeatRows" @choose="onChoose" :notes="notes" :unreadable="unreadable" :merged="versionInfo.merged" :archives="analysis.archives" :read-only="map.readOnly || phase === 'placing'" @table="onTable" @link="onLink" @retry="retryRead" @rename="onRename" @reparent="onReparent" @move-file="onMove" @place="onPlace" @drop="onDrop1" @edit="onEdit" @alone="onAlone" @add-files="onAddFiles" />
        <p v-if="changed" class="trpg-field__hint mn-form__hint" role="status" data-testid="import-changed"><Icon name="warning" :size="14" />要改动的内容变了，请重新核对</p>
        <LossList v-if="loss" v-model="withNotes" :what="{ refs: batch!.gone }" :loss="loss" />
        <p v-if="nothing && !tables.length" class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />这批文件里没有能导入的地图资料。</p>
      </section>
      <p v-else-if="!pkgs.length" class="trpg-field__hint mn-form__hint" data-testid="import-nothing"><Icon name="info" :size="14" />这批文件里没有能导入的地图资料。</p>
      <p v-if="mixed" class="trpg-field__hint mn-form__hint" data-testid="import-all-or-none"><Icon name="info" :size="14" />两块一起导入：任何一块没写成功，两块都不会写入。</p>
      <div v-if="phase === 'placing'" class="mn-import__busy" role="status" data-testid="import-placing"><Icon name="circle-notch" :size="16" class="mn-spin" /><span>{{ step ? `${step.step}（${step.done}/${step.total}）` : '正在导入…' }}</span><small>写入中不能取消；如果失败会整批退回，不会留下一半</small></div>
    </template>

    <input ref="addInput" class="mn-setf__picker" type="file" multiple tabindex="-1" aria-hidden="true" data-testid="import-add-input" @change="onAdded" />
    <div v-if="!soloPanel" class="mn-form__footer">
      <p v-if="phase === 'preview' && allSkipped && !packMaps" class="mn-form__sum" data-testid="import-why">{{ ALL_SKIPPED }}</p>
      <p v-else-if="phase === 'preview' && summary" class="mn-form__sum" data-testid="import-sum">将导入：{{ summary }}</p>
      <div class="mn-form__actions">
        <button v-if="phase === 'preview'" class="trpg-btn trpg-btn--quiet mn-import__again" type="button" data-testid="import-again" @click="again">重新选择</button>
        <button class="trpg-btn" type="button" :disabled="phase === 'placing'" :title="phase === 'placing' ? '写入中不能取消；如果失败会整批退回，不会留下一半' : undefined" data-testid="import-cancel" @click="cancel">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canConfirm || phase === 'placing'" :title="map.readOnly ? READ_ONLY_TIP : phase !== 'preview' ? '先选择要导入的文件' : allSkipped ? ALL_SKIPPED : undefined" data-testid="import-confirm" @click="confirm">{{ phase === 'placing' ? '正在导入…' : `确认导入${packMaps + (analysis && !nothing ? fileMaps : 0) ? `（${packMaps + (analysis && !nothing ? fileMaps : 0)} 张图）` : ''}` }}</button>
      </div>
    </div>
  </div>
</template>
