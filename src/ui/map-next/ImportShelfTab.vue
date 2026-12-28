<script setup lang="ts">
// D09 页签③「从地图库选取」（设计 §5.4 M3，选法和页签④ 同构）：勾选树（勾父带子、勾集头 = 整集）+ 页签内落点 + 一步 [放入本战役（N 张）]。
//   放入 = 本战役独立的一份（楼层、层级版本、玩家版、绘制与要素、地图笔记都带，不带队伍位置），修改不影响地图库；同一张图可以反复放，互不串改。
//   同一集同一上级下同名自动改成「名（2）」；整集 / 多张默认新建同名地图集，单张默认当前地图集顶层。失败整批回退，保留勾选与落点可重试。
import { againView, type Again, type AgainView } from '../../core/map/content/again'
import ImportAgainPage from './ImportAgainPage.vue'
import { computed, onMounted, ref, shallowRef } from 'vue'
import { atlasesOf, scenesIn } from '../../core/map/atlas'
import { sourceKeyOf } from '../../core/map/library/save'
import { useMapLibraryStore } from '../../stores/map-library'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { importBlocker } from '../libview/map-actions'
import type { AddIntent } from './import-flow'
import MapManageTree from './MapManageTree.vue'
import { useShelfSpace } from './manage-space'
import { toggleScene } from './manage-rows'
import { NAME_MAX } from './new-blank'

const props = defineProps<{ intent: AddIntent }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useUiStore()
const space = useShelfSpace()
const NEW = '__new__'
const TOP = '__top__'
const q = ref('')
const loading = ref(true)
const selected = ref<Set<string>>(new Set())
const phase = ref<'idle' | 'placing'>('idle')
const failure = ref('')
const atlasChoice = ref<string>(NEW)
const newAtlasName = ref('')
const parentChoice = ref(TOP)
const touchedTarget = ref(false)
const blocker = computed(() => importBlocker())
const labelOf = (v: string, list: Array<{ value: string; label: string }>): string => list.find((o) => o.value === v)?.label ?? ''

onMounted(async () => {
  await map.shelfSave.loadShelf()
  let sel = new Set<string>()
  for (const id of props.intent.shelfPicks ?? []) sel = toggleScene(sel, id, space.value.all, true)
  selected.value = sel
  loading.value = false
})
const picked = computed(() => space.value.all.filter((s) => selected.value.has(s._id)))
const count = computed(() => picked.value.length)
/** 选中的图来自哪个书架地图集（单一来源 = 它的名字，多个来源或没来源 = 空）。 */
const sourceAtlas = computed(() => {
  const names = new Set(picked.value.map((s) => space.value.atlases.find((a) => space.value.scenes.get(a.id)?.some((x) => x._id === s._id))?.name ?? ''))
  return names.size === 1 ? [...names][0]! : ''
})
const wholeSet = computed(() => count.value > 1)
// 默认落点：整集 / 多张 = 新建同名集（本战役已有同名集就沿用）；单张 = 当前地图集
const defaultName = computed(() => (sourceAtlas.value || '地图库地图').slice(0, NAME_MAX))
const sameNamed = computed(() => atlasesOf(map.mapView).find((a) => a.name === defaultName.value)?._id ?? null)
const chosenAtlas = computed(() => {
  if (touchedTarget.value) return atlasChoice.value
  if (wholeSet.value) return sameNamed.value ?? NEW
  return map.atlasId ?? sameNamed.value ?? NEW
})
const atlasOptions = computed(() => [{ value: NEW, label: `新建地图集「${(newAtlasName.value || defaultName.value)}」` }, ...atlasesOf(map.mapView).map((a) => ({ value: a._id, label: a.name }))])
const inAtlas = computed(() => (chosenAtlas.value === NEW ? [] : scenesIn(map.mapView, chosenAtlas.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const parentOk = computed(() => parentChoice.value === TOP || inAtlas.value.some((s) => s._id === parentChoice.value))
function setAtlas(v: string): void { atlasChoice.value = v; touchedTarget.value = true; parentChoice.value = TOP }
/** 战役里已经有其中的图时换成问话页。 */
const asking = shallowRef<AgainView | null>(null)
/** 本战役里已有同一张图（按作者地图身份认；认不出来的不乱标）。 */
const usedKeys = computed(() => new Set(map.scenes.map((s) => sourceKeyOf(s as unknown as Record<string, unknown>)).filter((k): k is string => !!k)))
const tagOf = (s: { flags?: unknown }): string => { const k = sourceKeyOf(s as Record<string, unknown>); return k && usedKeys.value.has(k) ? '本战役已用' : '' }
const nameErr = computed(() => (chosenAtlas.value === NEW && !(newAtlasName.value || defaultName.value).trim() ? '请填写地图集名称' : ''))
const canGo = computed(() => !blocker.value && !loading.value && count.value > 0 && !nameErr.value && phase.value === 'idle')

async function go(again?: Again): Promise<void> {
  if (!canGo.value) return
  failure.value = ''
  try {
    const items = picked.value.map((s) => ({ map: s._id, version: lib.baseOf(s._id)!.versions.at(-1)! }))
    const parent = parentOk.value && parentChoice.value !== TOP ? parentChoice.value : null
    const into = chosenAtlas.value === NEW ? { newAtlas: (newAtlasName.value || defaultName.value).trim(), parent } : { atlas: chosenAtlas.value, parent, auto: !touchedTarget.value }
    if (!again) {
      const { picked: coming, from } = await map.shelfItems(items), hits = map.copiesAgain(coming, into, from)
      if (hits.length) { asking.value = againView(map.wholeMap, hits, items.length, into.atlas ? { id: into.atlas, auto: into.auto } : { name: into.newAtlas }); return }
    }
    asking.value = null; phase.value = 'placing'
    const placed = await map.addFromLibrary(items, { ...into, ...(again ? { again } : {}) })
    const first = placed[0]?.map
    modal.close(true)
    toast.push('success', `已放入 ${placed.length} 张地图（本战役独立的一份，修改不影响地图库）${map.awaySaid(placed)}`, first ? { actions: [{ label: '去看地图', run: () => { ui.go('map'); void map.open(first) } }], ms: 6000 } : undefined)
    if (first) void map.open(first)
  } catch (e) {
    console.error('[trpg-assistant] 从地图库放入没成功', e)
    failure.value = e instanceof Error ? e.message : String(e)
    phase.value = 'idle'
  }
}
const cancel = (): void => { if (modal.depth > 1) modal.pop(); else modal.close(true) }
</script>

<template>
  <div class="mn-importlib mn-shelfpick" data-testid="map-add-shelf">
    <ImportAgainPage v-if="asking" :view="asking" :busy="phase === 'placing'" @go="go" @back="asking = null" />
    <div v-show="!asking" class="mn-again-rest">
    <div v-if="blocker" class="lib-banner" data-testid="shelf-pick-blocked"><Icon name="info" :size="16" /><span>{{ blocker }}</span></div>
    <input v-model="q" class="trpg-input" type="search" placeholder="搜地图库…" aria-label="搜地图库" data-testid="shelf-pick-search" autocomplete="off" />
    <div v-if="loading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <div v-else-if="!space.all.length" class="lib-state" data-testid="shelf-pick-empty"><h3>地图库里还没有地图</h3><p class="lib-muted">在地图管理里把战役里的地图「存到地图库…」，或用「导入到地图库…」放进来，就能在这里选取。</p></div>
    <MapManageTree v-else class="mn-shelfpick__tree" :space="space" mode="select" v-model:query="q" :selected="selected" :tag-of="tagOf" @update:selected="selected = $event" />
    <p class="lib-muted" data-testid="shelf-pick-count">已选 {{ count }} 张（父子关系一起保留）</p>
    <div class="mn-importlib__target">
      <SelectField :model-value="chosenAtlas" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(chosenAtlas, atlasOptions)" data-testid="shelf-pick-atlas" @update:model-value="setAtlas($event ?? NEW)" />
      <input v-if="chosenAtlas === NEW" v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" :placeholder="defaultName" aria-label="新地图集的名称" data-testid="shelf-pick-atlas-name" />
      <span v-if="nameErr" class="trpg-field__err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
      <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="chosenAtlas === NEW || !inAtlas.length" data-testid="shelf-pick-parent" />
    </div>
    <p class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />放入后是本战役独立的一份，修改不影响地图库。</p>
    <div v-if="failure" class="lib-banner lib-banner--warn" data-testid="shelf-pick-error"><Icon name="warning" :size="16" /><span>{{ failure }}</span></div>
    <div class="mn-importlib__foot">
      <button class="trpg-btn" type="button" data-testid="shelf-pick-cancel" @click="cancel">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="shelf-pick-confirm" :disabled="!canGo" :title="blocker ?? undefined" @click="go()">{{ phase === 'placing' ? '正在放入…' : count ? `放入本战役（${count} 张）` : '放入本战役' }}</button>
    </div>
    </div>
  </div>
</template>
