<script setup lang="ts">
// 地图库里一张图的详情（设计 §5.4 M2，和本战役的 D08 是同一页的四个页签）：整理类（名称、所属集、上级）能改；内容类（底图、楼层、版本、玩家版、数据、笔记、关联）只看，
//   统一写一句「要修改内容，请放入本战役，改完再存到地图库」。未开战役时没有 [放入本战役…]；只读窗口全部只看、[删除地图…] 灰禁。
import { computed, onMounted, ref, watch } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import { levelsOf, parentOf, type SceneData } from '../../core/map/data'
import { levelLine } from '../../core/map/row-info'
import { sourceKeyOf } from '../../core/map/library/save'
import { useMapLibraryStore } from '../../stores/map-library'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import LevelThumb from './LevelThumb.vue'
import SettingsFiles from './SettingsFiles.vue'
import TabRow from './object/TabRow.vue'
import { relRowsOf } from '../../core/map/rel-edit'
import { insideDocs, shelfRels } from './related/shelf-rels'
import type { SettingsTab } from './open-settings'
import { openAddMap } from './add-map'
import { openBasePreview } from './open-preview'
import { useMapMoves } from './space-moves'
import { openDelete } from './tree-dialogs'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ scene: string; tab?: SettingsTab }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const tab = ref<SettingsTab>(props.tab ?? 'basic')
const sc = computed<SceneData | null>(() => map.shelfView.scenes.find((s) => s._id === props.scene) ?? null)
const version = computed(() => lib.baseOf(props.scene)?.versions.at(-1) ?? '')
const docs = computed(() => (version.value ? lib.lookup(version.value) : undefined))
const ro = computed(() => map.readOnly)
const moves = useMapMoves(() => true)
const moveTo = (): void => { moves.moveTo(props.scene).catch((e: unknown) => { failure.value = e instanceof Error ? e.message : String(e) }) }
const name = ref('')
const failure = ref('')
watch(sc, (s) => { if (s && s.name !== name.value && document.activeElement?.tagName !== 'INPUT') name.value = s.name }, { immediate: true })
watch(sc, (v) => { if (!v && lib.bases.length) modal.done() })
onMounted(async () => { await map.shelfSave.loadShelf() })
const atlasName = computed(() => { const s = sc.value; if (!s) return ''; const a = atlasOfScene(map.shelfView, s); return map.shelfAtlases.find((x) => x._id === a)?.name ?? '未归类' })
const parentName = computed(() => { const p = sc.value ? parentOf(sc.value) : null; return p ? map.shelfView.scenes.find((s) => s._id === p)?.name ?? '' : '' })
const levels = computed(() => (sc.value ? levelsOf(sc.value) : []))
const source = computed(() => { const m = docs.value ? sourceKeyOf(docs.value.scene as Record<string, unknown>) : null; return m ? `从【库】导入（${m.split('|')[2]?.toUpperCase() ?? ''}）` : '' })
async function rename(): Promise<void> {
  failure.value = ''
  const n = name.value.trim()
  if (!sc.value || n === sc.value.name) return
  try { await map.shelfRename(props.scene, n) } catch (e) { failure.value = e instanceof Error ? e.message : String(e); name.value = sc.value.name }
}
const noteNames = computed(() => (docs.value?.notes ?? []).map((n) => String(n.name ?? '')).filter(Boolean))
/** 这张图自己带着的关联：限知时设成秘密的不列。 */
const relRows = computed(() => { const d = docs.value; return d ? relRowsOf({ scenes: [d.scene], layers: d.layers, sources: d.sources, relLinks: d.links?.rels ?? [] }, { kind: 'scene', scene: props.scene }) : [] })
const rels = computed(() => shelfRels(relRows.value, props.scene, { full: map.local?.sight !== 'limited', scene: (id) => map.shelfView.scenes.find((s) => s._id === id)?.name ?? null, inside: (t) => insideDocs(docs.value, t) }))
const tabs = computed(() => [{ id: 'basic' as const, label: '基本与层级' }, { id: 'files' as const, label: '文件与数据' }, { id: 'notes' as const, label: '笔记', count: noteNames.value.length }, { id: 'related' as const, label: '关联', count: rels.value.length }])
const place = (): void => openAddMap({ tab: 'shelf', shelfPicks: [props.scene] })
const canPlace = computed(() => map.inCampaign)
</script>

<template>
  <div v-if="sc" class="mn-set" data-testid="shelf-map-page">
    <div class="mn-set__head">
      <TabRow v-model="tab" :tabs="tabs" label="地图库里的地图" />
    </div>
    <p v-if="ro" class="trpg-field__hint mn-form__hint" data-testid="shelf-readonly"><Icon name="lock" :size="14" />{{ READ_ONLY_TIP }}，只能查看。</p>
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="shelf-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="mn-set__body">
      <div v-if="tab === 'basic'" class="mn-form" data-testid="shelf-basic">
        <div class="trpg-field">
          <label class="trpg-field__label" for="shelf-name">名称</label>
          <input id="shelf-name" v-model="name" class="trpg-input" type="text" maxlength="60" :disabled="ro" data-testid="shelf-name" autocomplete="off" @change="rename" @keydown.enter.prevent="($event.target as HTMLInputElement).blur()" />
        </div>
        <div class="trpg-field mn-shelf__place">
          <span class="trpg-field__label">所属集</span><span data-testid="shelf-atlas">{{ atlasName }}</span>
        </div>
        <div class="trpg-field mn-shelf__place">
          <span class="trpg-field__label">上级</span><span data-testid="shelf-parent">{{ parentName || '放在集顶层（无上级）' }}</span>
          <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="shelf-move" @click="moveTo">移到…</button>
        </div>
        <div class="trpg-field">
          <span class="trpg-field__label">楼层（要修改内容，请放入本战役，改完再存到地图库）</span>
          <ul class="mn-shelf__levels">
            <li v-for="l in levels" :key="l._id" class="mn-shelf__level" :data-testid="`shelf-level-${l._id}`">
              <LevelThumb :scene="scene" :level="l._id" :doc="sc" :size="44" />
              <span class="mn-shelf__ltext"><strong>{{ levelLine(l, 0).title }}</strong><em v-if="levelLine(l, 0).detail">{{ levelLine(l, 0).detail }}</em></span>
              <button class="trpg-btn trpg-btn--small" type="button" :data-testid="`shelf-preview-${l._id}`" @click="openBasePreview(scene, true, l._id)">预览</button>
            </li>
          </ul>
        </div>
        <p v-if="source" class="trpg-field__hint" data-testid="shelf-source">来源：{{ source }}</p>
      </div>
      <SettingsFiles v-else-if="tab === 'files'" :scene="scene" :focus-level="null" :shelf-version="version" />
      <div v-else-if="tab === 'related'" class="mn-form" data-testid="shelf-related">
        <div class="trpg-field">
          <span class="trpg-field__label">这张图带的关联（只看）</span>
          <ul v-if="rels.length" class="mn-shelf__notes"><li v-for="r in rels" :key="r.key">{{ r.name }}<small v-if="r.say">{{ r.say }}</small></li></ul>
          <p v-else class="trpg-field__hint"><Icon name="info" :size="14" />这张图没有带关联。</p>
        </div>
      </div>
      <div v-else class="mn-form" data-testid="shelf-notes">
        <div class="trpg-field">
          <span class="trpg-field__label">这张图带的笔记（只看）</span>
          <ul v-if="noteNames.length" class="mn-shelf__notes"><li v-for="(n, i) in noteNames" :key="i">{{ n }}</li></ul>
          <p v-else class="trpg-field__hint"><Icon name="info" :size="14" />这张图没有带笔记。</p>
        </div>
      </div>
    </div>
    <div class="mn-set__foot">
      <button class="trpg-btn trpg-btn--danger" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="shelf-delete" @click="openDelete('shelf-map', scene, sc.name)">删除地图…</button>
      <span class="mn-set__note" />
      <button v-if="canPlace" class="trpg-btn" type="button" :disabled="ro" data-testid="shelf-place" @click="place">放入本战役…</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="shelf-done" @click="modal.done()">完成</button>
    </div>
  </div>
</template>
