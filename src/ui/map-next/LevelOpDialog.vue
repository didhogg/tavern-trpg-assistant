<script setup lang="ts">
// 楼层三件事的确认窗（设计 P8-4 A5，三个窗长一个样，照 MergeVersionDialog）：
//   move  搬到其他地图…（楼层行 [⋯] / 把楼层拖到别的地图行上）
//   split 拆成独立地图…（楼层行 [⋯]）
//   merge 并入其他地图作为一层…（地图行 整理层级位置 ▸；只有一层的图）
//   一句话说明 → 选目标 →「会发生什么」（带走 / 留下 / 提醒，打开和换目标时调「只算不写」预览，数字就是真搬时的那次计算）→ [取消] [动作●]。
//   取消 / × / Esc = 0 写入；失败窗口不关、红字写原因、数据不变，再点主按钮 = 重试；成功关窗，6 秒提示条带 [撤销]（store 里发）。
//   确认时再算一遍：和窗里显示的不一样了就刷新并要求再点一次。地图库里不提供（规则 7）。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { scenesIn } from '../../core/map/atlas'
import { levelsOf } from '../../core/map/data'
import { buildTree, flattenTree } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { levelImpactText, mergeImpactText } from './level-op-text'
import { NAME_MAX } from './new-blank'
import { indentOf } from '../kit/tree/types'
import { LOOSE_ID } from './tree-model'

const props = defineProps<{ mode: 'move' | 'split' | 'merge'; scene: string; level?: string; target?: string }>()
const map = useMapStore()
const modal = useModalStore()
const src = computed(() => map.scenes.find((s) => s._id === props.scene) ?? null)
const levelName = computed(() => (src.value && props.level ? levelsOf(src.value).find((l) => l._id === props.level)?.name ?? '' : ''))
const srcName = computed(() => src.value?.name ?? '')
const VERB = { move: '搬过去', split: '拆成新地图', merge: '并入' } as const
const FAIL = { move: '搬过去', split: '拆出', merge: '并入' } as const

// ───────── 选目标（move / merge）：按地图集分组，只到地图一级 ─────────
const q = ref('')
const pick = ref<string | null>(props.target ?? null)
interface Row { id: string; name: string; depth: number; why: string; levels: number }
interface Group { id: string; name: string; rows: Row[] }
const onlyLevelWhy = computed(() => (props.mode === 'merge' && src.value && levelsOf(src.value).length !== 1 ? '只有一层的图才能并成别的图的一层，可以先把其他层拆出去' : ''))
const groups = computed<Group[]>(() => {
  if (props.mode === 'split') return []
  const key = q.value.trim().toLowerCase()
  const out: Group[] = []
  const list = [...map.atlasList.map((a) => ({ id: a._id, name: a.name })), ...(map.loose.length ? [{ id: LOOSE_ID, name: '未归类' }] : [])]
  for (const a of list) {
    const scenes = a.id === LOOSE_ID ? map.loose : scenesIn(map.mapView, a.id)
    const rows: Row[] = flattenTree(buildTree(scenes, map.sceneOrder)).map(({ scene, depth }) => ({
      id: scene._id, name: scene.name, depth, levels: levelsOf(scene).length,
      why: scene._id === props.scene ? (props.mode === 'merge' ? '它自己' : '本图') : props.mode === 'merge' ? map.mergeMapBlockerOf(props.scene, scene._id) ?? '' : '',
    })).filter((r) => !key || r.name.toLowerCase().includes(key))
    if (rows.length) out.push({ id: a.id, name: a.name, rows })
  }
  return out
})
const many = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0) > 8 || q.value !== '')

// ───────── 拆成独立地图：名称 / 地图集 / 上级 ─────────
const TOP = '__top__'
const atlasOf = computed(() => (src.value ? map.atlasOf(src.value) : null))
const name = ref('')
const atlasPick = ref<string>('')
const parentPick = ref<string>(TOP)
const touched = ref(false)
// 这一层是谁的、能不能并回要看两张图的原件清单：先读好，「会发生什么」才和真搬时一样
watch(pick, (to) => { void map.loadOriginals([props.scene, ...(to ? [to] : [])]) }, { immediate: true })
onMounted(() => {
  if (props.mode !== 'split') return
  name.value = `${srcName.value} · ${levelName.value}`.slice(0, NAME_MAX)
  atlasPick.value = atlasOf.value ?? map.atlasList[0]?._id ?? ''
})
const atlasOptions = computed(() => map.atlasList.map((a) => ({ value: a._id, label: a.name })))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...map.flatIn(atlasPick.value || null).map(({ scene, depth }) => ({ value: scene._id, label: `${'　'.repeat(indentOf({ depth: depth }))}${scene.name}` }))])
watch(atlasPick, () => { if (!parentOptions.value.some((o) => o.value === parentPick.value)) parentPick.value = TOP })
const labelOf = (v: string, opts: Array<{ value: string; label: string }>): string => opts.find((o) => o.value === v)?.label.trim() ?? ''
const nameErr = computed(() => {
  if (props.mode !== 'split') return ''
  const n = name.value.trim()
  if (!n) return '新地图名称不能为空'
  if (n.length > NAME_MAX) return `新地图名称最多 ${NAME_MAX} 个字`
  if (map.nameTakenUnder(atlasPick.value || null, parentPick.value === TOP ? null : parentPick.value, n)) return `同一上级下已经有叫「${n}」的地图`
  return ''
})
const showNameErr = computed(() => !!nameErr.value && (touched.value || name.value !== ''))

// ───────── 会发生什么（只算不写）─────────
const impact = computed(() => {
  if (props.mode === 'move') return pick.value && props.level ? { kind: 'level' as const, r: map.levelMoveImpactOf(props.scene, props.level, pick.value) } : null
  if (props.mode === 'split') return props.level ? { kind: 'level' as const, r: map.splitImpactOf(props.scene, props.level) } : null
  return pick.value ? { kind: 'merge' as const, r: map.mergeMapImpactOf(props.scene, pick.value) } : null
})
const blocked = computed(() => {
  const i = impact.value
  if (onlyLevelWhy.value) return onlyLevelWhy.value
  if (!i) return ''
  if (i.kind === 'level') return i.r.ok ? '' : i.r.why
  return i.r.ok ? '' : i.r.why
})
const text = computed(() => {
  const i = impact.value
  if (!i || blocked.value) return null
  if (i.kind === 'level' && i.r.ok) return { level: levelImpactText(i.r.move.facts, { levelName: levelName.value, ...(props.mode === 'move' && pick.value ? { toName: map.scenes.find((s) => s._id === pick.value)?.name ?? '' } : {}), renamed: i.r.move.renamed, warnings: i.r.move.warnings, moved: props.mode === 'move' }) }
  if (i.kind === 'merge' && i.r.ok && pick.value) {
    const p = i.r.plan
    return { merge: mergeImpactText({ fromName: srcName.value, intoName: map.scenes.find((s) => s._id === pick.value)?.name ?? '', kids: p.movedUp.length, newParent: p.newParent?.name ?? null, atlasName: map.atlasName(atlasOf.value), renamed: p.renamed, warnings: p.warnings }), warns: p.warnings, takeInfos: p.renamed ? [`目标图已有「${p.renamed.from}」，并入后这一层叫「${p.renamed.to}」。`] : [] }
  }
  return null
})
/** 确认时再算一遍用的指纹：数字、拦截、提醒任何一项变了就算「变了」。 */
const stamp = (): string => JSON.stringify(impact.value && (impact.value.kind === 'level' ? (impact.value.r.ok ? { f: impact.value.r.move.facts, w: impact.value.r.move.warnings, n: impact.value.r.move.renamed } : impact.value.r.why) : (impact.value.r.ok ? { f: impact.value.r.plan.facts, w: impact.value.r.plan.warnings, k: impact.value.r.plan.movedUp } : impact.value.r.why)))
let shownStamp = stamp()
watch(impact, () => { shownStamp = stamp(); changedNote.value = false })

// ───────── 窄屏：「会发生什么」折成一行 ─────────
const root = ref<HTMLElement | null>(null)
const narrow = ref(false)
const expanded = ref(false)
let ro: ResizeObserver | undefined
onMounted(() => { if (root.value && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(([e]) => { narrow.value = (e?.contentRect.width ?? 999) < 420 }); ro.observe(root.value) } })
onBeforeUnmount(() => ro?.disconnect())
const summary = computed(() => {
  const t = text.value
  if (!t) return ''
  if ('level' in t && t.level) return `带走 ${t.level.take.split('、').length} 项${t.level.keep ? ` · 留下 ${t.level.keep.split('；').length} 项` : ''}`
  return '并入后会发生 3 件事'
})

const busy = ref(false)
const failure = ref('')
const changedNote = ref(false)
const canGo = computed(() => !busy.value && !map.readOnly && !blocked.value && (props.mode === 'split' ? !nameErr.value : !!pick.value))
async function go(): Promise<void> {
  touched.value = true
  if (!canGo.value || !src.value) return
  // 确认时后端再复核一次：和窗里显示的不一样了 = 刷新并要求再点一次
  if (stamp() !== shownStamp) { shownStamp = stamp(); changedNote.value = true; return }
  busy.value = true; failure.value = ''
  try {
    if (props.mode === 'move') { const r = await map.moveLevelTo(props.scene, props.level!, pick.value!); void r }
    else if (props.mode === 'split') { const r = await map.splitLevel(props.scene, props.level!, { name: name.value, atlas: atlasPick.value || null, parent: parentPick.value === TOP ? null : parentPick.value }); void r }
    else await map.mergeMap(props.scene, pick.value!)
    modal.close(true)
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form ref="root" class="mn-form mn-levelop" :data-mode="mode" :data-testid="`map-levelop-${mode}`" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="map-levelop-failure"><Icon name="warning" :size="14" />没有{{ FAIL[mode] }}成功：{{ failure }}</p>
    <p v-if="mode === 'move'" class="mn-form__lead">把「{{ levelName }}」搬到哪张地图</p>
    <p v-else-if="mode === 'merge'" class="mn-form__lead">把「{{ srcName }}」整张并到哪张地图，成为它的一层</p>

    <p v-if="onlyLevelWhy" class="trpg-field__err mn-form__fail" data-testid="map-levelop-blocked"><Icon name="warning" :size="14" />{{ onlyLevelWhy }}</p>

    <template v-if="mode !== 'split'">
      <input v-if="many" v-model="q" class="trpg-input mn-form__filter" type="text" placeholder="搜地图…" aria-label="搜地图" data-autofocus data-testid="map-levelop-filter" autocomplete="off" />
      <div class="mn-pick mn-levelop__pick" role="radiogroup" :aria-label="mode === 'move' ? '选择目标地图' : '选择要并进的地图'" data-testid="map-levelop-list">
        <template v-for="g in groups" :key="g.id">
          <p class="mn-levelop__group">{{ g.name }}</p>
          <button v-for="r in g.rows" :key="r.id" type="button" class="mn-pick__row" role="radio" :aria-checked="pick === r.id" :disabled="!!r.why || !!onlyLevelWhy" :style="{ paddingLeft: `${8 + indentOf({ depth: r.depth }) * 14}px` }" :data-testid="`map-levelop-opt-${r.id}`" @click="pick = r.id">
            <i class="mn-pick__dot" aria-hidden="true" /><Icon name="map-trifold" :size="14" /><span class="mn-pick__name">{{ r.name }}</span><em v-if="r.why" class="mn-pick__why">{{ r.why }}</em><em v-else class="mn-pick__why">{{ r.levels }}层</em>
          </button>
        </template>
        <p v-if="!groups.length" class="mn-pick__none">没有匹配的地图</p>
      </div>
    </template>

    <template v-else>
      <div class="trpg-field">
        <label class="trpg-field__label" for="mn-split-name">新地图名称</label>
        <input id="mn-split-name" v-model="name" class="trpg-input" type="text" :maxlength="NAME_MAX" data-autofocus data-testid="map-levelop-name" :aria-invalid="showNameErr ? 'true' : undefined" autocomplete="off" @blur="touched = true" />
        <span v-if="showNameErr" class="trpg-field__err" data-testid="map-levelop-name-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
      </div>
      <div class="trpg-field">
        <span class="trpg-field__label">放到地图集</span>
        <SelectField v-model="atlasPick" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(atlasPick, atlasOptions)" data-testid="map-levelop-atlas" />
      </div>
      <div class="trpg-field">
        <span class="trpg-field__label">上级地图</span>
        <SelectField v-model="parentPick" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentPick, parentOptions) || '放在集顶层（无上级）'" data-testid="map-levelop-parent" />
      </div>
    </template>

    <section v-if="blocked && !onlyLevelWhy" class="mn-levelop__blocked" role="alert" data-testid="map-levelop-blocked"><Icon name="warning" :size="14" />{{ blocked }}</section>
    <section v-else-if="text" class="mn-impact" data-testid="map-levelop-impact">
      <p class="mn-impact__head">会发生什么<button v-if="narrow" class="mn-impact__tog" type="button" data-testid="map-levelop-tog" @click="expanded = !expanded">{{ summary }} [ {{ expanded ? '收起' : '展开' }} ]</button></p>
      <div v-show="!narrow || expanded" class="mn-impact__body">
        <template v-if="'level' in text && text.level">
          <p class="mn-impact__line"><b>带走</b>{{ text.level.take }}</p>
          <p v-if="text.level.keep" class="mn-impact__line"><b>留下</b>{{ text.level.keep }}</p>
          <p v-for="t in text.level.infos" :key="t" class="mn-impact__note"><Icon name="info" :size="14" />{{ t }}</p>
          <p v-for="t in text.level.warns" :key="t" class="mn-impact__note is-warn"><Icon name="warning" :size="14" />{{ t }}</p>
        </template>
        <template v-else-if="'merge' in text && text.merge">
          <p v-for="t in text.merge" :key="t" class="mn-impact__line">{{ t }}</p>
          <p v-for="t in text.takeInfos" :key="t" class="mn-impact__note"><Icon name="info" :size="14" />{{ t }}</p>
          <p v-for="t in text.warns" :key="t" class="mn-impact__note is-warn"><Icon name="warning" :size="14" />{{ t }}</p>
        </template>
      </div>
    </section>
    <p v-if="changedNote" class="mn-impact__note is-warn" role="status" data-testid="map-levelop-changed"><Icon name="warning" :size="14" />内容刚刚有变化，上面已刷新，请再确认一次。</p>
    <div class="mn-form__actions mn-levelop__actions">
      <button class="trpg-btn" type="button" data-testid="map-levelop-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-levelop-go">{{ VERB[mode] }}</button>
    </div>
  </form>
</template>
