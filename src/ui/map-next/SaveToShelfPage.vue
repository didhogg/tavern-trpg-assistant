<script setup lang="ts">
import type { BlobSource } from '../../core/transfer/blobSource'
// D12「存到地图库」（设计 §5.4 M4）：单张 / 整集 / 多张同一页。绝不静默更新：有可更新的书架图就列出来让用户选「更新 / 另存为新地图 / 跳过」；
//   默认不带队伍位置、棋子状态、跑团记录、当前视野（它们不属于一张图的内容）；取消 0 写入，失败整批回退并保留选择可重试。
//   界面只说「更新」，不出现「版本」二字（版本专指层级版本）；数据层每次追加一份、旧的不删。
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { atlasOfScene } from '../../core/map/atlas'
import { collectAssetHashes, collectOriginalHashes } from '../../core/files/assets'
import type { BaseDocs, Doc } from '../../core/map/overlay'
import type { SaveCandidate, SaveDecision, SaveItem, SaveRow } from '../../core/map/library/save'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { NAME_MAX, NEW_ATLAS } from './new-blank'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ scenes: string[]; /** 整集存时：campaign 地图集名（新建书架地图集默认用它）。 */ atlasName?: string; /** 从「导入到地图库」来：这些图现在在地图库草稿里，页面关掉（存好 / 取消）就从草稿清掉，写入口切回战役。 */ fromImport?: boolean; /** 地图包导入到地图库：这些图不在本战役里，内容从这里取。 */ source?: (id: string) => BaseDocs | null ; /** 这些图原来所在的地图集名（地图包里的集 / 导入草稿里的集）：给了就多一个默认项「按包里原来的地图集」。 */ originals?: Record<string, string>; /** 地图包导入到地图库：确认保存时才把选中的图用到的原件存进资产库（取消 / 没存成不留孤件）。 */ stage?: { images: ReadonlyMap<string, BlobSource> }; /** 草稿导入时这次新存进资产库的原件：关掉页面时没人用的清掉。 */ fresh?: string[]; /** 草稿导入时这次新建的地图集：关掉页面时一起去掉。 */ draftAtlases?: string[]; /** 地图包里的文件夹：分组跟着存。 */ folders?: Doc[] }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const NEW = NEW_ATLAS
const ORIGINAL = '__original__'
const loading = ref(true)
const busy = ref(false)
const failure = ref('')
// 条目文档很大、还要整份克隆：用浅层引用，别包成响应式代理（代理不能 structuredClone）
const items = shallowRef<SaveItem[]>([])
const rows = ref<SaveRow[]>([])
const withFeatures = ref(true)
const withNotes = ref(true)
/** 连着人物、物品的有几处；从别处存进来的（不是本战役的图）不数。 */
const people = computed(() => (props.source ? 0 : map.peopleOn(props.scenes.map((id) => ({ id, notes: withNotes.value })))))
const atlasChoice = ref<string>(props.originals ? ORIGINAL : NEW)
const newAtlasName = ref(props.atlasName ?? '')
const nameOf = (id: string): string => (props.source ? String(props.source(id)?.scene.name ?? '') : map.scenes.find((s) => s._id === id)?.name ?? '')
onBeforeUnmount(() => { if (props.fromImport) { map.endShelfImport(props.scenes, props.draftAtlases ?? []); void map.discardFresh(props.fresh ?? []) } })
const firstName = computed(() => nameOf(props.scenes[0] ?? ''))
const atlasOptions = computed(() => [...(props.originals ? [{ value: ORIGINAL, label: '按包里原来的地图集（默认）' }] : []), ...map.shelfAtlases.map((a) => ({ value: a._id, label: a.name })), { value: NEW, label: '＋ 新建地图集…' }])
const labelOf = (v: string, opts: Array<{ value: string; label: string }>): string => opts.find((o) => o.value === v)?.label ?? ''
const atlasId = computed(() => (atlasChoice.value === NEW || atlasChoice.value === ORIGINAL ? null : atlasChoice.value))
const dateOf = (t: number): string => { const d = new Date(t); return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')}` }

/** 重新查重（目标集或勾选内容变了）：保留用户已选的做法（还有效的）。 */
async function replan(): Promise<void> {
  loading.value = true; failure.value = ''
  try {
    const p = await map.shelfSave.plan(props.scenes, atlasId.value, { features: withFeatures.value, notes: withNotes.value }, props.source)
    const was = new Map(rows.value.map((r) => [r.scene, r.decision]))
    items.value = p.items
    rows.value = p.rows.map((r) => { const d = was.get(r.scene); return d && (d.kind !== 'update' || r.candidates.some((c) => c.map === d.target)) ? { ...r, decision: d } : r })
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { loading.value = false }
}
onMounted(async () => {
  // 默认目标集：书架里有同名集就用它，否则新建同名
  await map.shelfSave.loadShelf()
  const s = props.source ? null : map.scenes.find((x) => x._id === props.scenes[0])
  const atlasNameNow = props.atlasName ?? (s ? map.atlasList.find((a) => a._id === atlasOfScene(map.mapView, s))?.name : '') ?? ''
  newAtlasName.value = atlasNameNow || '默认地图集'
  atlasChoice.value = props.originals ? ORIGINAL : (map.shelfAtlases.find((a) => a.name === atlasNameNow)?._id ?? NEW)
  await replan()
})
watch([atlasChoice, withFeatures, withNotes], () => { void replan() })

const single = computed(() => rows.value.length === 1)
const dupCount = computed(() => rows.value.filter((r) => r.candidates.length).length)
const active = computed(() => rows.value.filter((r) => r.decision.kind !== 'skip').length)
const newNameErr = computed(() => (atlasChoice.value !== NEW ? '' : !newAtlasName.value.trim() ? '请输入新地图集的名称' : newAtlasName.value.trim().length > NAME_MAX ? `名称最多 ${NAME_MAX} 个字` : map.shelfAtlases.some((a) => a.name === newAtlasName.value.trim()) ? '书架上已有同名地图集，请直接选它' : ''))
const canGo = computed(() => !busy.value && !loading.value && !map.readOnly && active.value > 0 && !newNameErr.value)
function setDecision(scene: string, d: SaveDecision): void { rows.value = rows.value.map((r) => (r.scene === scene ? { ...r, decision: d } : r)) }
function setAll(kind: 'update' | 'new' | 'skip'): void {
  rows.value = rows.value.map((r) => {
    if (!r.candidates.length) return r
    return { ...r, decision: kind === 'update' ? { kind: 'update', target: r.candidates[0]!.map } : kind === 'new' ? { kind: 'new' } : { kind: 'skip' } }
  })
}
const choiceOf = (r: SaveRow): string => (r.decision.kind === 'update' ? `update:${r.decision.target}` : r.decision.kind)
function choose(r: SaveRow, v: string): void { setDecision(r.scene, v.startsWith('update:') ? { kind: 'update', target: v.slice(7) } : v === 'skip' ? { kind: 'skip' } : { kind: 'new' }) }
const optionsOf = (r: SaveRow): Array<{ value: string; label: string }> => [
  ...r.candidates.map((c: SaveCandidate) => ({ value: `update:${c.map}`, label: `更新地图库里的「${c.name}」（${dateOf(c.updatedAt)} 存入${c.reason === 'source' ? ' · 同来源' : ''}）` })),
  { value: 'new', label: r.candidates.length ? '另存为新地图' : '新增到地图库' }, { value: 'skip', label: '跳过' },
]
const newName = (r: SaveRow): string => (r.decision.kind === 'new' ? r.decision.name ?? '' : '')

async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  try {
    const target = atlasChoice.value === ORIGINAL ? { original: props.originals ?? {}, except: props.draftAtlases ?? [] } : atlasChoice.value === NEW ? { newAtlas: newAtlasName.value.trim() } : { atlas: atlasChoice.value }
    // 地图包导入：确认时才存原件，只存要保存的那几张用到的；没存成（失败 / 全部跳过）就清掉这次新存的
    const stored: string[] = []
    let out: Awaited<ReturnType<typeof map.shelfSave.apply>>
    try {
      if (props.stage) {
        const chosen = new Set(rows.value.filter((r) => r.decision.kind !== 'skip').map((r) => r.scene))
        const docs = items.value.filter((i) => chosen.has(i.scene)).map((i) => i.docs)
        const need = collectOriginalHashes(docs, collectAssetHashes(docs))
        await map.storeImages(new Map([...props.stage.images].filter(([h]) => need.has(h))), stored) // 写到一半失败，已经存好的也在 stored 里
      }
      out = await map.shelfSave.apply(items.value, rows.value, target, props.folders)
    } catch (e) { await map.discardFresh(stored); throw e }
    if (!out.length) await map.discardFresh(stored)
    else await map.settleFresh(stored)
    const upd = out.filter((e) => e.kind === 'update').length
    toast.success(`已存到地图库：${out.length - upd ? `新增 ${out.length - upd} 张` : ''}${out.length - upd && upd ? '，' : ''}${upd ? `更新 ${upd} 张` : ''}`)
    modal.done()
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form mn-save" data-testid="map-save-shelf" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="map-save-failure"><Icon name="warning" :size="14" />没有存成功（地图库没有改动，选择都还在，可以重试）：{{ failure }}</p>
    <div class="trpg-field">
      <span class="trpg-field__label">存到地图集</span>
      <SelectField v-model="atlasChoice" label="存到地图库的哪个地图集" :options="atlasOptions" :selected-label="labelOf(atlasChoice, atlasOptions)" data-testid="map-save-atlas" />
      <input v-if="atlasChoice === NEW" v-model="newAtlasName" class="trpg-input mn-save__newname" type="text" :maxlength="NAME_MAX" placeholder="新地图集的名称" aria-label="新地图集的名称" data-testid="map-save-newatlas" autocomplete="off" />
      <span v-if="newNameErr" class="trpg-field__err" data-testid="map-save-atlas-err"><Icon name="warning" :size="14" />{{ newNameErr }}</span>
    </div>
    <div class="trpg-field">
      <span class="trpg-field__label">保存内容</span>
      <div class="mn-save__inc">
        <Checkbox :model-value="true" disabled data-testid="map-save-inc-base">底图、楼层、版本与玩家版</Checkbox>
        <Checkbox v-model="withFeatures" data-testid="map-save-inc-features">绘制与要素</Checkbox>
        <Checkbox v-model="withNotes" data-testid="map-save-inc-notes">地图笔记</Checkbox>
      </div>
      <p class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />队伍位置、棋子状态、跑团记录、当前视野不会存入地图库。</p>
      <p v-if="people" class="trpg-field__hint mn-form__hint" data-testid="map-save-people"><Icon name="info" :size="14" />{{ people }} 处连着人物、物品：放进别的战役会连不上，带回来自动接上。</p>
    </div>
    <p v-if="loading" class="mn-save__loading lib-skel" data-testid="map-save-loading">正在检查地图库里有没有可更新的地图…</p>
    <template v-else>
      <!-- 单张：D12-A 单选 -->
      <div v-if="single" class="trpg-field" data-testid="map-save-single">
        <template v-if="rows[0]!.candidates.length">
          <p class="trpg-field__hint mn-form__hint" data-testid="map-save-dup"><Icon name="warning" :size="14" />地图库{{ atlasChoice === ORIGINAL ? '' : `「${atlasId ? labelOf(atlasChoice, atlasOptions) : newAtlasName}」` }}里检测到可更新的已有地图，不会替你直接更新：</p>
          <ul class="mn-pick" role="radiogroup" aria-label="怎么存">
            <li v-for="o in optionsOf(rows[0]!).filter((x) => x.value !== 'skip')" :key="o.value"><button type="button" class="mn-pick__row" role="radio" :aria-checked="choiceOf(rows[0]!) === o.value" :data-testid="`map-save-opt-${o.value.replace(':', '-')}`" @click="choose(rows[0]!, o.value)"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">{{ o.label }}</span></button></li>
          </ul>
        </template>
        <template v-if="choiceOf(rows[0]!) === 'new'">
          <label class="trpg-field__label" for="mn-save-name">{{ rows[0]!.candidates.length ? '另存的名称' : '地图名称' }}</label>
          <input id="mn-save-name" class="trpg-input" type="text" :maxlength="NAME_MAX" :value="newName(rows[0]!)" :placeholder="firstName" data-testid="map-save-name" autocomplete="off" @input="setDecision(rows[0]!.scene, { kind: 'new', name: ($event.target as HTMLInputElement).value })" />
          <span class="trpg-field__hint">留空 = 用「{{ firstName }}」，同名自动加（2）。</span>
        </template>
      </div>
      <!-- 多张：D12-B 清单 -->
      <div v-else class="trpg-field" data-testid="map-save-multi">
        <div class="mn-save__bar">
          <span>{{ dupCount ? `检测到 ${dupCount} 张可更新的重复地图` : '地图库里没有重复的，全部新增' }}</span>
          <span v-if="dupCount" class="mn-save__all">重复项统一：<button class="trpg-btn trpg-btn--small" type="button" data-testid="map-save-all-update" @click="setAll('update')">全部更新</button><button class="trpg-btn trpg-btn--small" type="button" data-testid="map-save-all-new" @click="setAll('new')">全部另存</button><button class="trpg-btn trpg-btn--small" type="button" data-testid="map-save-all-skip" @click="setAll('skip')">跳过</button></span>
        </div>
        <ul class="mn-save__list">
          <li v-for="r in rows" :key="r.scene" class="mn-save__row" :data-testid="`map-save-row-${r.scene}`">
            <Checkbox :model-value="r.decision.kind !== 'skip'" :label="`存 ${r.name}`" @update:model-value="setDecision(r.scene, $event ? (r.candidates.length ? { kind: 'update', target: r.candidates[0]!.map } : { kind: 'new' }) : { kind: 'skip' })" />
            <span class="mn-save__name">{{ r.name }}</span>
            <em v-if="!r.candidates.length" class="mn-save__state">地图库暂无 · 新增</em>
            <SelectField v-else :model-value="choiceOf(r)" label="这张图怎么存" :options="optionsOf(r)" :selected-label="labelOf(choiceOf(r), optionsOf(r))" @update:model-value="choose(r, $event ?? 'new')" />
          </li>
        </ul>
        <p class="trpg-field__hint">父子关系随勾选一并保留；上级没有一起存的，放在集顶层。取消 0 写入，失败整批回退。</p>
      </div>
    </template>
    <div class="mn-form__actions">
      <span v-if="map.readOnly" class="trpg-field__hint">{{ READ_ONLY_TIP }}</span>
      <button class="trpg-btn" type="button" data-testid="map-save-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-save-go">{{ busy ? '正在保存…' : active > 1 ? `确认保存（${active} 张）` : '确认保存' }}</button>
    </div>
  </form>
</template>
