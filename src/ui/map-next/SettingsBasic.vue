<script setup lang="ts">
// D08 页签①「基本与层级」（2A）：地图名、所属地图集、上级地图；层级清单（高的在上，⋮⋮ 拖动排序）、换底图、设 / 换玩家版。
//   改了就存，没有「确定」；失败在原地写原因。层级版本（2V，D08-V）：只有一张底图的层多一个 [＋版本]；≥2 个版本的层原位展开成小清单（单选圆点切换、行内改名、换图、玩家版、[×] 删除带撤销）。
import { computed, markRaw, nextTick, reactive, ref, watch } from 'vue'
import { atlasesOf, atlasOfScene } from '../../core/map/atlas'
import { levelsOf, playerImageOf, type LevelData } from '../../core/map/data'
import { floorOf, levelBelowOf, lowerLevelsOf, overlappingLevels } from '../../core/map/floor-height'
import { gridOf } from '../../core/map/grid'
import { isFeet } from '../../core/map/movement'
import { currentVersionOf, shownPlayerOf, versionBlocker, versionsOf, type LevelVersion } from '../../core/map/versions'
import { baseLabel, baseOf } from '../../core/map/base'
import { parentChoices } from '../../core/map/tree'
import { parentOf } from '../../core/map/data'
import { scenesIn } from '../../core/map/atlas'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import LossConfirm from './LossConfirm.vue'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import { formatName } from './entry-text'
import { DUP_MESSAGE, NAME_MAX } from './new-blank'
import PlayerPair from './PlayerPair.vue'
import { openMergeVersion, openPlayerFromLevel } from './tree-dialogs'

const props = defineProps<{ scene: string; focusLevel: string | null }>()
const modal = useModalStore(), map = useMapStore()
const toast = useToastStore()
const sc = computed(() => map.scenes.find((s) => s._id === props.scene)!)
const ro = computed(() => map.readOnly)
const failure = ref('')
const said = (e: unknown): string => (e instanceof Error ? e.message : String(e))
async function guarded(fn: () => Promise<unknown>): Promise<boolean> {
  failure.value = ''
  try { await fn(); return true } catch (e) { failure.value = said(e); return false }
}

// ───────── 基本 ─────────
const name = ref(sc.value.name)
watch(() => sc.value.name, (n) => { name.value = n })
const atlasId = computed(() => atlasOfScene(map.mapView, sc.value))
const siblings = computed(() => scenesIn(map.mapView, atlasId.value).filter((s) => s._id !== props.scene && (parentOf(s) ?? null) === (parentOf(sc.value) ?? null)))
const nameErr = computed(() => {
  const n = name.value.trim()
  if (!n) return '请输入地图名称'
  if (n.length > NAME_MAX) return `地图名称最多 ${NAME_MAX} 个字符`
  return siblings.value.some((s) => s.name.trim() === n) ? DUP_MESSAGE : ''
})
async function commitName(): Promise<void> {
  const n = name.value.trim()
  if (n === sc.value.name) return
  if (nameErr.value) return
  await guarded(() => map.rename(props.scene, n))
}
const atlasOptions = computed(() => atlasesOf(map.mapView).map((a) => ({ value: a._id, label: a.name })))
const atlasLabel = computed(() => atlasOptions.value.find((o) => o.value === atlasId.value)?.label ?? '未归类')
async function onAtlas(to: string | undefined): Promise<void> { if (to && to !== atlasId.value) await guarded(() => map.moveToAtlas(props.scene, to, true)) }
const TOP = '__top__'
const choices = computed(() => parentChoices(scenesIn(map.mapView, atlasId.value), props.scene))
const parentOptions = computed(() => choices.value.map((c) => ({ value: c.id ?? TOP, label: `${'　'.repeat(c.depth)}${c.name}`, disabled: !!c.why && c.why !== '当前上级' })))
const parentNow = computed(() => { const p = parentOf(sc.value); return p && scenesIn(map.mapView, atlasId.value).some((s) => s._id === p) ? p : TOP })
const parentLabel = computed(() => (parentNow.value === TOP ? '放在集顶层（无上级）' : (map.scenes.find((s) => s._id === parentNow.value)?.name ?? '')))
async function onParent(to: string | undefined): Promise<void> { if (to && to !== parentNow.value) await guarded(() => map.setParent(props.scene, to === TOP ? null : to)) }

// ───────── 层级 ─────────
/** 高的在上：后端按 sort 从低到高，这里倒过来画。 */
const levels = computed<LevelData[]>(() => [...levelsOf(sc.value)].reverse())
const renaming = ref<string | null>(null)
const draft = ref('')
const busyLevel = ref<string | null>(null)
/** 底图写原文件名（目录里这一层底图那一行的名字）；目录里没有（存档里直接存的旧图）只写种类，不露哈希路径。 */
const baseText = (l: LevelData): string => {
  const b = baseOf(l)
  const entry = map.mapContent(props.scene)?.groups.find((g) => g.level === l._id)?.entries.find((e) => e.role === 'base')
  if (entry?.source) return `${formatName(entry)} · ${entry.name}` // 瓦片、视频、影像：底图在来源记录里，楼层自己那一格是空的
  if (b.kind === 'none') return '没有底图'
  return entry?.name ? `${baseLabel(b)} · ${entry.name}` : baseLabel(b)
}
// ───────── 玩家底图（12-18 定案）：未设 = 单行 [玩家版：未设 ▾]（点开 2 项轻菜单，不直接弹文件框）；已设 = 两行双槽 ─────────
const playerNote = computed(() => { const n = levels.value.filter((l) => !!shownPlayerOf(l)).length; return n > 0 && n < levels.value.length ? `已配玩家底图 ${n} / ${levels.value.length} 层` : '' })
const entryName = (l: LevelData, key: string, fallback: string): string => map.mapContent(props.scene)?.groups.find((g) => g.level === l._id)?.entries.find((e) => e.key === key)?.name ?? fallback
const playerFile = (l: LevelData, v: LevelVersion | null): string => entryName(l, v && !v.first ? `player:${l._id}:${v.id}` : `player:${l._id}`, '玩家底图')
const playerMenu = (): MenuItem[] => [
  { key: 'local', label: '从本地选择图片…', disabled: ro.value },
  { key: 'other', label: '从本战役其他地图/楼层选取…', disabled: ro.value },
]
const localInput = ref<HTMLInputElement | null>(null)
const localFor = ref<{ l: LevelData; v: LevelVersion | null } | null>(null)
function onPlayerMenu(key: string, l: LevelData, v: LevelVersion | null): void {
  if (ro.value) return
  if (key === 'local') { localFor.value = { l, v }; localInput.value?.click() }
  else if (key === 'other') openPlayerFromLevel(props.scene, l._id, v && !v.first ? v.id : undefined)
}
function onLocalPlayer(e: Event): void {
  const t = localFor.value
  localFor.value = null
  if (!t) { (e.target as HTMLInputElement).value = ''; return }
  void (t.v ? onVersionFile(e, t.l, t.v, 'player') : pickFile(e, t.l, 'player'))
}
const swapWhy = (l: LevelData, v: LevelVersion | null): string | null => map.swapPlayerBlocker(props.scene, l._id, v && !v.first ? v.id : undefined)
async function swapPair(l: LevelData, v: LevelVersion | null): Promise<void> { await guarded(() => map.swapBaseAndPlayer(props.scene, l._id, v && !v.first ? v.id : undefined)) }
// ───────── 层级版本（2V）─────────
const verDraft = reactive<Record<string, string>>({})
const verErr = reactive<Record<string, string>>({})
const verFile = (l: LevelData, v: LevelVersion): string => {
  const e = map.mapContent(props.scene)?.groups.find((g) => g.level === l._id)?.entries.find((x) => x.role === 'base' && x.version?.name === v.name)
  return e?.name ?? '图片'
}
const addBlocker = (l: LevelData): string | null => versionBlocker(l)
async function onVersionFile(e: Event, l: LevelData, v: LevelVersion | null, as: 'base' | 'player'): Promise<void> {
  const el = e.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (!file || ro.value) return
  busyLevel.value = l._id
  await guarded(() => (v === null ? map.placeFile(file, { scene: props.scene, level: l._id, as: 'version' }) : map.placeFile(file, { scene: props.scene, level: l._id, as, ...(v.first ? {} : { version: v.id }) })))
  busyLevel.value = null
}
async function switchTo(l: LevelData, v: LevelVersion): Promise<void> { if (!ro.value) await guarded(() => map.switchLevelVersion(props.scene, l._id, v.id)) }
async function commitVersionName(l: LevelData, v: LevelVersion): Promise<void> {
  const text = (verDraft[v.id] ?? v.name).trim()
  delete verDraft[v.id]
  delete verErr[v.id]
  if (text === v.name) return
  try { await map.renameLevelVersion(props.scene, l._id, v.id, text) } catch (e) { verErr[v.id] = said(e) }
}
const resetVersionName = (v: LevelVersion): void => { delete verDraft[v.id]; delete verErr[v.id] }
/** 只属于这一版的物件和上面的笔记一起删：有要删的才弹窗。 */
async function deleteVersion(l: LevelData, v: LevelVersion): Promise<void> {
  await guarded(async () => {
    const loss = map.versionLoss(props.scene, l._id, v.id)
    if (!loss.refs.length) { await map.removeLevelVersion(props.scene, l._id, v.id); return }
    modal.open({ key: 'delete-asking', title: `删除版本「${v.name || '未命名'}」？`, component: markRaw(LossConfirm), props: { what: { refs: loss.refs }, yes: '删除', also: `只属于这一版的一起删：${loss.counts.map((c) => `${c.name} ${c.count} 个`).join('、')}。`, run: (withNotes: boolean) => map.removeLevelVersion(props.scene, l._id, v.id, { withNotes }) }, variant: 'dialog', width: 440, height: 340 })
  })
}

const heightUnit = computed(() => { const u = gridOf(sc.value as never)?.units ?? ''; return isFeet(u) ? '尺' : u })
const hasOverlap = computed(() => overlappingLevels(sc.value).length > 0)
const belowChoices = (id: string) => lowerLevelsOf(sc.value, id).map((x) => ({ id: String(x._id ?? ''), name: String(x.name ?? '') || '（未命名层）' }))
const belowSelected = (id: string): string[] => levelBelowOf(sc.value, id)
async function toggleBelow(levelId: string, lowerId: string, checked: boolean): Promise<void> {
  const cur = new Set(belowSelected(levelId))
  if (checked) cur.add(lowerId); else cur.delete(lowerId)
  await guarded(() => map.setLevelBelow(props.scene, levelId, [...cur]))
}
/** 改一头；空着 = 不写。没改成就把框里还原。 */
async function setHeight(id: string, end: 'bottom' | 'top', e: Event): Promise<void> {
  const el = e.target as HTMLInputElement, was = floorOf(sc.value, id), v = el.value.trim() === '' ? null : Number(el.value)
  await guarded(() => map.setFloorHeight(props.scene, id, { ...was, [end]: v }))
  el.value = String(floorOf(sc.value, id)[end] ?? (end === 'bottom' ? 0 : ''))
}
async function addLevel(): Promise<void> { await guarded(async () => { await map.addLevel(props.scene) }) }
function startRename(l: LevelData): void { renaming.value = l._id; draft.value = l.name ?? ''; void nextTick(() => document.querySelector<HTMLInputElement>('[data-testid="set-level-rename"]')?.focus()) }
async function commitRename(): Promise<void> {
  const id = renaming.value
  renaming.value = null
  const n = draft.value.trim()
  if (!id || !n || n === (levelsOf(sc.value).find((l) => l._id === id)?.name ?? '')) return
  await guarded(() => map.renameLevel(props.scene, id, n))
}
async function reorder(id: string, dir: -1 | 1): Promise<void> {
  const order = levelsOf(sc.value).map((l) => l._id) // 低 → 高
  const i = order.indexOf(id), j = i + dir
  if (i < 0 || j < 0 || j >= order.length) return
  ;[order[i], order[j]] = [order[j]!, order[i]!]
  await guarded(() => map.orderLevels(props.scene, order))
}
async function pickFile(e: Event, l: LevelData, as: 'base' | 'player'): Promise<void> {
  const el = e.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (!file || ro.value) return
  busyLevel.value = l._id
  await guarded(() => map.placeFile(file, { scene: props.scene, level: l._id, as }))
  busyLevel.value = null
}
async function clearPair(l: LevelData, v: LevelVersion | null): Promise<void> { await guarded(() => (v ? map.setLevelVersionPlayer(props.scene, l._id, v.id, null) : map.setPlayerImage(props.scene, l._id, null))) }
function levelMenu(l: LevelData, i: number): MenuItem[] {
  return [
    { key: `rename:${l._id}`, label: '重命名…', icon: 'pencil-simple', disabled: ro.value },
    { key: `up:${l._id}`, label: '上移一层', disabled: ro.value || i === 0, sep: true },
    { key: `down:${l._id}`, label: '下移一层', disabled: ro.value || i === levels.value.length - 1 },
    // 合并到其他楼层作为版本（D08-V）：给旧存档里「日夜被导成两层」的用
    { key: `merge:${l._id}`, label: '合并到其他楼层作为版本…', icon: 'stack', sep: true, disabled: ro.value || levels.value.length < 2,
      children: levels.value.filter((x) => x._id !== l._id).map((x) => { const why = map.mergeFloorBlocker(props.scene, l._id, x._id); return { key: `merge-into:${l._id}|${x._id}`, label: `并入「${x.name}」`, disabled: !!why, ...(why ? { reason: why } : {}) } }) },
  ]
}
function onMenu(key: string): void {
  const [op, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (op === 'merge-into') { const [from, into] = id.split('|'); if (!ro.value) openMergeVersion(props.scene, from!, into!); return }
  const l = levelsOf(sc.value).find((x) => x._id === id)
  if (!l) return
  if (op === 'rename') startRename(l)
  else if (op === 'up') void reorder(id, 1) // 画面上的「上」= 更高一层
  else if (op === 'down') void reorder(id, -1)
}

// ⋮⋮ 拖动排序：只在这一页内、纵向、等高行；松手一次写入。
const drag = ref<{ id: string; over: number } | null>(null)
const listEl = ref<HTMLElement | null>(null)
function rowIndexAt(y: number): number {
  const rows = [...(listEl.value?.querySelectorAll<HTMLElement>('[data-level-row]') ?? [])]
  const i = rows.findIndex((r) => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2 })
  return i < 0 ? rows.length - 1 : i
}
function beginDrag(e: PointerEvent, l: LevelData): void {
  if (ro.value || e.pointerType === 'touch') return
  e.preventDefault()
  drag.value = { id: l._id, over: levels.value.findIndex((x) => x._id === l._id) }
  const move = (ev: PointerEvent): void => { if (drag.value) drag.value = { ...drag.value, over: rowIndexAt(ev.clientY) } }
  const end = async (ev: PointerEvent, commit: boolean): Promise<void> => {
    window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', cancel, true); window.removeEventListener('blur', blur); window.removeEventListener('keydown', key, true)
    const d = drag.value
    drag.value = null
    if (!commit || !d) return
    const shown = levels.value.map((x) => x._id)
    const from = shown.indexOf(d.id)
    const to = rowIndexAt(ev.clientY)
    if (from < 0 || to === from) return
    shown.splice(to, 0, shown.splice(from, 1)[0]!)
    await guarded(() => map.orderLevels(props.scene, [...shown].reverse()))
  }
  const up = (ev: PointerEvent): void => { void end(ev, true) }
  const cancel = (ev: PointerEvent): void => { void end(ev, false) }
  const blur = (): void => { void end(new PointerEvent('pointercancel'), false) }
  const key = (ev: KeyboardEvent): void => { if (ev.key === 'Escape') { ev.stopPropagation(); void end(new PointerEvent('pointercancel'), false) } }
  window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', cancel, true); window.addEventListener('blur', blur); window.addEventListener('keydown', key, true)
}
void toast
</script>

<template>
  <div class="mn-form mn-setb" data-testid="set-basic">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="set-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-set-name">地图名称</label>
      <input id="mn-set-name" v-model="name" class="trpg-input" type="text" :maxlength="NAME_MAX" :disabled="ro" autocomplete="off" :aria-invalid="nameErr ? 'true' : undefined" data-testid="set-name" @blur="commitName" @keydown.enter.prevent="commitName" />
      <span v-if="nameErr" class="trpg-field__err" data-testid="set-name-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
    </div>
    <div class="mn-setb__pair">
      <div class="trpg-field">
        <span class="trpg-field__label">所属地图集</span>
        <SelectField :model-value="atlasId ?? undefined" label="所属地图集" :options="atlasOptions" :selected-label="atlasLabel" :disabled="ro" data-testid="set-atlas" @update:model-value="onAtlas" />
      </div>
      <div class="trpg-field">
        <span class="trpg-field__label">上级地图</span>
        <SelectField :model-value="parentNow" label="上级地图" :options="parentOptions" :selected-label="parentLabel" :disabled="ro" data-testid="set-parent" @update:model-value="onParent" />
      </div>
    </div>

    <div class="mn-setb__levels-head">
      <span class="trpg-field__label">地图层级（拖动 ⋮⋮ 排序，高的在上）<span v-if="hasOverlap" class="mn-setb__note" data-testid="set-level-overlap">部分楼层高度范围有重叠</span><span v-if="playerNote" class="mn-setb__note" data-testid="set-player-note">{{ playerNote }}</span></span>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="set-add-level" @click="addLevel"><Icon name="plus" :size="14" />添加层级</button>
    </div>
    <ul ref="listEl" class="mn-lv" data-testid="set-levels">
      <li v-for="(l, i) in levels" :key="l._id" class="mn-lv__row" :class="{ 'is-focus': focusLevel === l._id, 'is-drag': drag?.id === l._id, 'is-over': drag && drag.over === i && drag.id !== l._id }" data-level-row :data-testid="`set-level-${l._id}`">
        <button class="mn-lv__grip" type="button" tabindex="-1" aria-label="拖动排序" :disabled="ro || levels.length < 2" :data-testid="`set-grip-${l._id}`" @pointerdown="beginDrag($event, l)"><Icon name="dots-six-vertical" :size="14" /></button>
        <div class="mn-lv__main">
          <template v-if="renaming === l._id">
            <input v-model="draft" class="trpg-input mn-lv__edit" type="text" :maxlength="NAME_MAX" aria-label="层级名称" data-testid="set-level-rename" @keydown.enter.prevent="commitRename" @keydown.esc.stop.prevent="renaming = null" @blur="commitRename" />
          </template>
          <strong v-else class="mn-lv__name">{{ l.name || '（未命名层）' }}</strong>
          <span class="mn-lv__height" :data-testid="`set-height-${l._id}`">
            <span>高度 底</span><input class="trpg-input" type="number" :value="floorOf(sc, l._id).bottom ?? 0" :disabled="ro" :aria-label="`${l.name} 的底高`" :data-testid="`set-height-bottom-${l._id}`" @change="setHeight(l._id, 'bottom', $event)" @keydown.stop @keyup.stop>
            <span>~ 顶</span><input class="trpg-input" type="number" :value="floorOf(sc, l._id).top ?? ''" :disabled="ro" :aria-label="`${l.name} 的顶高`" :data-testid="`set-height-top-${l._id}`" @change="setHeight(l._id, 'top', $event)" @keydown.stop @keyup.stop>
            <span>{{ heightUnit }}</span>
          </span>
          <template v-if="versionsOf(l).length >= 2">
            <span class="mn-lv__meta" :data-testid="`set-versions-count-${l._id}`">共 {{ versionsOf(l).length }} 个版本（本层要素与笔记各版本共用）</span>
          </template>
          <template v-else-if="!playerImageOf(l)">
            <span class="mn-lv__meta" :title="baseText(l)">底图：{{ baseText(l) }}</span>
          </template>
          <div v-if="levels.length >= 2 && belowChoices(l._id).length" class="mn-lv__below" :data-testid="`set-below-${l._id}`" title="仅透出所选楼层的底图画面（适合透明二楼地板），不跨层显示下层的棋子与灯光">
            <span>同时显示下层底图：</span>
            <label v-for="b in belowChoices(l._id)" :key="b.id" class="mn-lv__chk">
              <input type="checkbox" :disabled="ro" :checked="belowSelected(l._id).includes(b.id)" :data-testid="`set-below-${l._id}-${b.id}`" @change="toggleBelow(l._id, b.id, ($event.target as HTMLInputElement).checked)">
              <span>{{ b.name }}</span>
            </label>
          </div>
        </div>
        <div class="mn-lv__btns">
          <template v-if="versionsOf(l).length < 2 && !playerImageOf(l)">
            <label class="trpg-btn trpg-btn--small" :class="{ 'is-disabled': ro || busyLevel === l._id }"><input class="mn-drop__input" type="file" accept="image/*" :disabled="ro || busyLevel === l._id" :data-testid="`set-base-input-${l._id}`" @change="pickFile($event, l, 'base')" />换图</label>
            <MoreMenu label="设玩家版" text="玩家版：未设" :items="playerMenu()" :testid="`set-player-menu-${l._id}`" @select="onPlayerMenu($event, l, null)" />
          </template>
          <label class="trpg-btn trpg-btn--small" :class="{ 'is-disabled': ro || busyLevel === l._id || !!addBlocker(l) }" :title="addBlocker(l) ?? '再加一张底图，作为这一层的另一个版本'"><input class="mn-drop__input" type="file" accept="image/*" :disabled="ro || busyLevel === l._id || !!addBlocker(l)" :data-testid="`set-version-add-${l._id}`" @change="onVersionFile($event, l, null, 'base')" /><Icon name="plus" :size="14" />版本</label>
          <MoreMenu :label="`${l.name || '层级'} 的更多操作`" :items="levelMenu(l, i)" :testid="`set-level-menu-${l._id}`" @select="onMenu" />
        </div>
        <PlayerPair v-if="versionsOf(l).length < 2 && playerImageOf(l)" :scene="scene" :level="l._id" :base-name="baseText(l)" :player-name="playerFile(l, null)" :disabled="ro" :busy="busyLevel === l._id" :swap-why="swapWhy(l, null)" :ids="l._id" :base-input-id="`set-base-input-${l._id}`" @base="pickFile($event, l, 'base')" @menu="onPlayerMenu($event, l, null)" @swap="swapPair(l, null)" @clear="clearPair(l, null)" />
        <ul v-if="versionsOf(l).length >= 2" class="mn-ver__list" :aria-label="`${l.name} 的版本`" :data-testid="`set-versions-${l._id}`">
          <li v-for="v in versionsOf(l)" :key="v.id" class="mn-ver__row" :data-testid="`set-version-${v.id}`">
            <button class="mn-ver__radio" type="button" role="radio" :aria-checked="currentVersionOf(l)?.id === v.id" :disabled="ro" :aria-label="`切换到版本：${v.name}`" :data-testid="`set-version-radio-${v.id}`" @click="switchTo(l, v)"><i aria-hidden="true" /></button>
            <div class="mn-ver__fields">
              <input :value="verDraft[v.id] ?? v.name" class="trpg-input mn-ver__name-input" type="text" :maxlength="NAME_MAX" :disabled="ro" aria-label="版本名称" :aria-invalid="verErr[v.id] ? 'true' : undefined" :data-testid="`set-version-name-${v.id}`" @input="verDraft[v.id] = ($event.target as HTMLInputElement).value" @keydown.enter.prevent="commitVersionName(l, v)" @keydown.esc.stop.prevent="resetVersionName(v)" @blur="commitVersionName(l, v)" />
              <span class="mn-lv__meta" :title="verFile(l, v)">{{ verFile(l, v) }}</span>
              <span v-if="verErr[v.id]" class="trpg-field__err" :data-testid="`set-version-err-${v.id}`"><Icon name="warning" :size="14" />{{ verErr[v.id] }}</span>
            </div>
            <div class="mn-lv__btns">
              <template v-if="!v.player">
                <label class="trpg-btn trpg-btn--small" :class="{ 'is-disabled': ro || busyLevel === l._id }"><input class="mn-drop__input" type="file" accept="image/*" :disabled="ro || busyLevel === l._id" :data-testid="`set-version-base-${v.id}`" @change="onVersionFile($event, l, v, 'base')" />换图</label>
                <MoreMenu label="设玩家版" text="玩家版：未设" :items="playerMenu()" :testid="`set-version-player-menu-${v.id}`" @select="onPlayerMenu($event, l, v)" />
              </template>
              <button class="trpg-icon-btn" type="button" :disabled="ro" :aria-label="`删除版本：${v.name}`" :title="`删除版本「${v.name}」`" :data-testid="`set-version-del-${v.id}`" @click="deleteVersion(l, v)"><Icon name="x" :size="16" /></button>
            </div>
            <PlayerPair v-if="v.player" :scene="scene" :level="l._id" :version="v.first ? undefined : v.id" :base-name="verFile(l, v)" :player-name="playerFile(l, v)" :disabled="ro" :busy="busyLevel === l._id" :swap-why="swapWhy(l, v)" :ids="`${l._id}-${v.id}`" :base-input-id="`set-version-base-${v.id}`" @base="onVersionFile($event, l, v, 'base')" @menu="onPlayerMenu($event, l, v)" @swap="swapPair(l, v)" @clear="clearPair(l, v)" />
          </li>
        </ul>
      </li>
    </ul>
    <input ref="localInput" hidden type="file" accept="image/*" data-testid="set-player-local-input" @change="onLocalPlayer" />
    <p v-if="!levels.length" class="trpg-field__hint" data-testid="set-no-levels"><Icon name="info" :size="14" />还没有层级。添加层级后，可以为它换底图。</p>
  </div>
</template>
