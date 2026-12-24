<script setup lang="ts">
// 「放到哪」选择页（设计 P8-4 B1-1；导入预览改落点 / 移到其他位置… / 同时放到其他位置… 三处共用，栈内入页，左上 < 返回）：
//   M1 树只展开到楼层：先选位置（某张图的「整图共用」或某一层），再选当作什么（底图 / 玩家版 / 新版本 / 新楼层；数据文件固定「数据」）。
//   本批新建的图放在最上面的「本次新建」组（导入预览才有）。目标层已有底图时原地三选一，默认「作为新版本」。
//   选好只回调 onPick（谁调用谁去写：live = store.putFileTo；导入预览 = 改放置计划），这一页自己不写存档。
import { computed, ref } from 'vue'
import { scenesIn } from '../../core/map/atlas'
import { backgroundOf, levelHasBase, levelsOf, type LevelData } from '../../core/map/data'
import type { PlanView, Ref as PlanRef } from '../../core/map/content/plan'
import type { Place, PutAs, PutMode } from '../../core/map/file-ops'
import { versionBlocker } from '../../core/map/versions'
import { buildTree, flattenTree } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { indentOf } from '../kit/tree/types'
import { LOOSE_ID } from './tree-model'

/** 选好的结果：放到哪张图（已有的 id / 本批新建的 key）的哪一层（null = 整图共用），当作什么。 */
export interface PlaceChoice { map: PlanRef; level: PlanRef | null; as: PutAs }

const props = defineProps<{
  fileName: string
  /** data = 数据文件；image = 图片（底图 / 玩家版 / 新版本 / 新楼层）。 */
  kind: 'data' | 'image'
  /** live 移到 / 同时放到：这一行文件的目录键 + 现在放在哪（用来出「会发生什么」和拦截原因）；导入预览不给。 */
  live?: { mode: PutMode; key: string; at: Place }
  /** 导入预览：本批新建的图（放在「本次新建」组）。 */
  plan?: PlanView
  onPick: (c: PlaceChoice) => Promise<void> | void
}>()
const map = useMapStore()
const modal = useModalStore()

const refId = (r: PlanRef): string => ('key' in r ? `key:${r.key}` : `id:${r.id}`)
interface LevelRow { ref: PlanRef; name: string; hasBase: boolean; baseName: string; pending: boolean; blocker: { version: string | null; player: string | null } }
interface MapRow { ref: PlanRef; name: string; depth: number; pending: boolean; levels: LevelRow[]; player: boolean }
interface Group { id: string; name: string; maps: MapRow[]; fresh?: boolean }

/** 资产库里的文件名是一长串哈希，不给用户看；别的名字（文件名、网址末段）照写。 */
const readable = (n: string): string => (/^[0-9a-f]{16,}(\.\w+)?$/i.test(n) ? '' : n)
const levelRow = (l: LevelData): LevelRow => ({ ref: { id: l._id }, name: l.name || '（未命名的层）', hasBase: levelHasBase(l), baseName: readable((backgroundOf(l) ?? '').split('/').pop() ?? ''), pending: false, blocker: { version: versionBlocker(l), player: levelHasBase(l) ? null : '这一层还没有底图，不能先放玩家版' } })
const groups = computed<Group[]>(() => {
  const out: Group[] = []
  if (props.plan) {
    const fresh: MapRow[] = []
    for (const at of props.plan.atlases) {
      const walk = (nodes: typeof at.tree, depth: number): void => {
        for (const n of nodes) {
          const v = n.item
          if (v.pending) fresh.push({ ref: v.ref, name: v.name, depth, pending: true, player: false, levels: v.levels.map((l): LevelRow => ({ ref: l.ref, name: l.name, hasBase: !!(l.base || l.uvtt || l.native), baseName: '', pending: l.pending, blocker: { version: '本批新建的层不能再加版本', player: '本批新建的层不能先放玩家版' } })) })
          walk(n.children, depth + 1)
        }
      }
      walk(at.tree, 0)
    }
    if (fresh.length) out.push({ id: '__fresh__', name: '本次新建', maps: fresh, fresh: true })
  }
  const list = [...map.atlasList.map((a) => ({ id: a._id, name: a.name })), ...(map.loose.length ? [{ id: LOOSE_ID, name: '未归类' }] : [])]
  for (const a of list) {
    const scenes = a.id === LOOSE_ID ? map.loose : scenesIn(map.mapView, a.id)
    const maps = flattenTree(buildTree(scenes, map.sceneOrder)).map(({ scene, depth }): MapRow => ({ ref: { id: scene._id }, name: scene.name, depth, pending: false, player: false, levels: [...levelsOf(scene)].reverse().map(levelRow) }))
    if (maps.length) out.push({ id: a.id, name: a.name, maps })
  }
  return out
})

const q = ref('')
const key = computed(() => q.value.trim().toLowerCase())
const shown = computed(() => groups.value.map((g) => ({ ...g, maps: g.maps.filter((m) => !key.value || m.name.toLowerCase().includes(key.value) || m.levels.some((l) => l.name.toLowerCase().includes(key.value))) })).filter((g) => g.maps.length))
const opened = ref<Record<string, boolean>>({})
const firstOpen = computed(() => (props.live ? `id:${props.live.at.scene}` : groups.value[0]?.maps[0] ? refId(groups.value[0].maps[0].ref) : ''))
const isOpen = (m: MapRow): boolean => !!key.value || (opened.value[refId(m.ref)] ?? refId(m.ref) === firstOpen.value)
const toggle = (m: MapRow): void => { opened.value = { ...opened.value, [refId(m.ref)]: !isOpen(m) } }

// ───────── 选位置 ─────────
const pickMap = ref<MapRow | null>(null)
const pickLevel = ref<LevelRow | null>(null)
const as = ref<PutAs>(props.kind === 'data' ? 'data' : 'base')
function choose(m: MapRow, l: LevelRow | null): void {
  pickMap.value = m; pickLevel.value = l
  if (props.kind === 'data') { as.value = 'data'; return }
  as.value = !l ? 'level' : l.hasBase ? 'version' : 'base' // 已有底图 → 默认「作为新版本」
}
const isPicked = (m: MapRow, l: LevelRow | null): boolean => !!pickMap.value && refId(pickMap.value.ref) === refId(m.ref) && (l ? !!pickLevel.value && refId(pickLevel.value.ref) === refId(l.ref) : !pickLevel.value)

const AS_NAME: Record<PutAs, string> = { data: '数据', base: '底图', player: '玩家版', version: '新版本', level: '新楼层' }
const asDisabled = (a: PutAs): string => {
  if (props.kind === 'data') return a === 'data' ? '' : '数据文件只能当数据放'
  const l = pickLevel.value
  if (!pickMap.value) return '先选一个位置'
  if (a === 'level') return l ? '要放成新楼层，请选这张图的「整图共用」' : ''
  if (!l) return '选了「整图共用」时只能当新楼层'
  if (a === 'player') return l.blocker.player ?? ''
  if (a === 'version') return l.blocker.version ?? ''
  return l.pending && l.hasBase ? '这一层已经安排了底图' : ''
}
const asOptions = computed<PutAs[]>(() => (props.kind === 'data' ? ['data'] : ['base', 'player', 'version', 'level']))

const blocker = computed(() => {
  const m = pickMap.value
  if (!m) return ''
  if (props.kind === 'image' && asDisabled(as.value)) return asDisabled(as.value)
  if (props.live && !m.pending && 'id' in m.ref) {
    return map.fileBlocker(props.live.key, props.live.at, { scene: m.ref.id, level: pickLevel.value && 'id' in pickLevel.value.ref ? pickLevel.value.ref.id : null, as: as.value }, props.live.mode) ?? ''
  }
  return ''
})
const whereName = computed(() => (pickMap.value ? `${pickMap.value.name}${pickLevel.value ? ` · ${pickLevel.value.name}` : '（整图共用）'}` : ''))
const what = computed(() => {
  if (!props.live || !pickMap.value || blocker.value) return ''
  const name = props.fileName
  const from = map.placeText(props.live.at)
  const where = whereName.value
  if (props.live.mode === 'move') return `${name} 不再显示在「${from}」，改到「${where}」。它在别处的使用不变。`
  return `「${from}」照旧显示，「${where}」也开始显示。两处共用同一份文件，在任一处改动，两处一起变。`
})
const existingBase = computed(() => (props.kind === 'image' && pickLevel.value?.hasBase ? pickLevel.value : null))

const busy = ref(false)
const failure = ref('')
const canGo = computed(() => !!pickMap.value && !blocker.value && !busy.value && !map.readOnly)
async function go(): Promise<void> {
  if (!canGo.value || !pickMap.value) return
  busy.value = true; failure.value = ''
  try {
    await props.onPick({ map: pickMap.value.ref, level: pickLevel.value ? pickLevel.value.ref : null, as: as.value })
    modal.done()
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form mn-place" data-testid="place-page" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="place-failure"><Icon name="warning" :size="14" />没有放成功：{{ failure }}</p>
    <p class="mn-form__lead">把「{{ fileName }}」放到哪里</p>
    <input v-model="q" class="trpg-input mn-form__filter" type="text" placeholder="搜地图或楼层…" aria-label="搜地图或楼层" data-autofocus data-testid="place-filter" autocomplete="off" />
    <div class="mn-pick mn-place__list" role="radiogroup" aria-label="选择位置" data-testid="place-list">
      <template v-for="g in shown" :key="g.id">
        <p class="mn-levelop__group" :data-testid="`place-group-${g.id}`">{{ g.name }}</p>
        <div v-for="m in g.maps" :key="refId(m.ref)" class="mn-place__map" :data-testid="`place-map-${refId(m.ref)}`">
          <button type="button" class="mn-pick__row mn-place__maphead" :style="{ paddingLeft: `${8 + indentOf({ depth: m.depth }) * 14}px` }" :aria-expanded="isOpen(m)" @click="toggle(m)">
            <Icon :name="isOpen(m) ? 'caret-down' : 'caret-right'" :size="12" /><Icon name="map-trifold" :size="14" /><span class="mn-pick__name">{{ m.name }}</span>
            <em v-if="m.pending" class="mn-place__new">新建</em><em v-else class="mn-pick__why">{{ m.levels.length }}层</em>
          </button>
          <template v-if="isOpen(m)">
            <button type="button" class="mn-pick__row mn-place__leaf" role="radio" :aria-checked="isPicked(m, null)" :style="{ paddingLeft: `${28 + indentOf({ depth: m.depth }) * 14}px` }" :data-testid="`place-shared-${refId(m.ref)}`" @click="choose(m, null)">
              <i class="mn-pick__dot" aria-hidden="true" /><Icon name="file" :size="14" /><span class="mn-pick__name">整图共用</span>
            </button>
            <button v-for="l in m.levels" :key="refId(l.ref)" type="button" class="mn-pick__row mn-place__leaf" role="radio" :aria-checked="isPicked(m, l)" :style="{ paddingLeft: `${28 + indentOf({ depth: m.depth }) * 14}px` }" :data-testid="`place-level-${refId(l.ref)}`" @click="choose(m, l)">
              <i class="mn-pick__dot" aria-hidden="true" /><Icon name="stack" :size="14" /><span class="mn-pick__name">{{ l.name }}</span>
              <em v-if="l.pending" class="mn-place__new">新建</em><em v-else-if="l.hasBase && kind === 'image'" class="mn-pick__why" :title="l.baseName">已有底图{{ l.baseName ? ` ${l.baseName}` : '' }}</em>
            </button>
          </template>
        </div>
      </template>
      <p v-if="!shown.length" class="mn-pick__none">没有匹配的地图</p>
    </div>

    <div v-if="kind === 'image' && !existingBase" class="trpg-field mn-place__as">
      <span class="trpg-field__label">当作</span>
      <div class="trpg-seg" role="group" aria-label="当作什么">
        <button v-for="a in asOptions" :key="a" type="button" :aria-pressed="as === a" :disabled="!!asDisabled(a)" :title="asDisabled(a) || undefined" :data-testid="`place-as-${a}`" @click="as = a">{{ AS_NAME[a] }}</button>
      </div>
    </div>
    <section v-if="existingBase" class="mn-impact mn-place__exist" data-testid="place-existing">
      <p class="mn-impact__head">「{{ pickLevel?.name }}」已有底图{{ existingBase.baseName ? ` ${existingBase.baseName}` : '' }}</p>
      <label class="mn-place__opt"><input v-model="as" type="radio" value="version" name="place-existing" data-testid="place-existing-version" />作为新版本（原底图保留，可在版本胶囊里切换）</label>
      <label class="mn-place__opt"><input v-model="as" type="radio" value="base" name="place-existing" data-testid="place-existing-base" />换成这张（原底图不再显示在这里）</label>
      <label class="mn-place__opt"><input v-model="as" type="radio" value="player" name="place-existing" data-testid="place-existing-player" />作为玩家版</label>
    </section>

    <section v-if="blocker" class="mn-levelop__blocked" role="alert" data-testid="place-blocked"><Icon name="warning" :size="14" />{{ blocker }}</section>
    <section v-else-if="what" class="mn-impact" data-testid="place-impact"><p class="mn-impact__head">会发生什么</p><p class="mn-impact__line">{{ what }}</p></section>
    <div class="mn-form__actions mn-levelop__actions">
      <button class="trpg-btn" type="button" data-testid="place-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="place-go">放到这里</button>
    </div>
  </form>
</template>
