<script setup lang="ts">
// < 地图管理 · 存到地图库书架（设计稿 §8.3，三步都在同一弹窗里换页）。驾驶员 12-14 版本口径：
//   存为书架新版本 = 加一个覆盖层版本；覆盖书架 vK = 把那一版（原始版本或任一版本）改写成现在的样子；另存为新地图 = 库里一张新图。
//   永远用当前数据的最新样子（没点「保存」也一样）。①选方式、内容、位置 → ②格式检查 + 按编号查重 + 人物引用 → ③确认。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { PushJob, PushMode, PushPlace } from '../../../stores/map-push'
import type { PushChoice } from '../../../core/map/library/merge'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import SelectField from '../../kit/SelectField.vue'
import MapConflictList from './MapConflictList.vue'
import { reportError } from '../actions'

const props = defineProps<{ scene?: string; atlas?: string; mode?: 'new' | 'overwrite' | 'copy'; version?: string }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const scene = computed(() => (props.scene ? map.scenes.find((s) => s._id === props.scene) ?? null : null))
const sourceAtlas = computed(() => props.atlas ?? (scene.value ? map.atlasOf(scene.value) : null))
const sourceAtlasName = computed(() => map.atlasList.find((a) => a._id === sourceAtlas.value)?.name ?? '未归类')
const sources = computed(() => (props.atlas ? map.scenes.filter((s) => map.atlasOf(s) === props.atlas) : scene.value ? [scene.value] : []))
const mark = computed(() => (scene.value ? map.sceneMark(scene.value._id) : null))
const fromShelf = computed(() => !!mark.value?.map)
const counts = computed(() => map.pushCounts(sources.value.map((s) => s._id)))
const step = ref(1)
const busy = ref(false)

// ───────── 第①步 ─────────
const mode = ref<PushMode>(props.atlas ? (props.mode === 'overwrite' ? 'overwrite' : 'version') : !fromShelf.value || props.mode === 'copy' ? 'copy' : props.mode === 'overwrite' ? 'overwrite' : 'version')
const versions = computed(() => (mark.value?.map ? [...lib.versionsOf(mark.value.map)].reverse() : []))
const overVersion = ref(props.version ?? mark.value?.version ?? '')
const overOptions = computed(() => versions.value.map((v) => ({ value: v.id, label: v.seq === 1 ? `原始版本 v1${v.id === mark.value?.version ? '（本战役正在用）' : ''}` : `v${v.seq}${v.id === mark.value?.version ? '（本战役正在用）' : ''}` })))
const overSeq = computed(() => lib.versionOf(overVersion.value)?.seq ?? '?')
const nextSeq = computed(() => (mark.value?.map ? map.nextSeq(mark.value.map) : 1))
const include = ref({ features: true, notes: true })
const twin = computed(() => map.shelfTwin(sourceAtlas.value))
const place = ref<'same' | 'shelf'>('same')
const placeAtlas = ref('')
const shelfOptions = computed(() => map.shelfAtlases.map((a) => ({ value: a._id, label: a.name })))
const copyName = ref(scene.value ? (fromShelf.value ? `${scene.value.name} · 战后版` : scene.value.name) : '')
const needsPlace = computed(() => mode.value === 'copy' || (!!props.atlas && sources.value.some((s) => !map.sceneMark(s._id).map)))
onMounted(async () => {
  try {
    await map.loadPushTree()
    if (twin.value) { place.value = 'shelf'; placeAtlas.value = twin.value._id } else placeAtlas.value = shelfOptions.value[0]?.value ?? ''
  } catch (e) { reportError(e, '读地图库没成功') }
})
const placeOf = (): PushPlace => (place.value === 'shelf' && placeAtlas.value ? { kind: 'shelf', atlas: placeAtlas.value } : { kind: 'same' })
const step1Ok = computed(() => !!sources.value.length && (mode.value !== 'copy' || !!props.atlas || !!copyName.value.trim()) && (!needsPlace.value || place.value === 'same' || !!placeAtlas.value))

// ───────── 第②步 ─────────
const jobs = shallowRef<PushJob[]>([])
const choices = ref<Record<string, PushChoice>>({})
const removed = ref<string[]>([])
const blocked = computed(() => jobs.value.some((j) => j.plan.blockers.length))
const persons = computed(() => jobs.value.reduce((n, j) => n + j.plan.items.filter((i) => i.persons.length && i.kind === 'note').length, 0))
// ───────── 第③步 ─────────
const note = ref('')
const switchRef = ref(false)
const usedBy = ref(0)
const canSwitch = computed(() => !props.atlas && (mode.value === 'version' || (mode.value === 'overwrite' && overVersion.value !== mark.value?.version)))
const tally = computed(() => {
  let added = 0, over = 0, both = 0, skip = 0
  for (const j of jobs.value) for (const i of j.plan.items) {
    if (i.status === 'new') added++
    if (i.status !== 'changed') continue
    const c = choices.value[`${j.scene._id}|${i.key}`] ?? 'overwrite'
    if (c === 'overwrite') over++; else if (c === 'both') both++; else skip++
  }
  return { added, over, both, skip }
})
const destination = computed(() => {
  if (mode.value === 'copy') return `地图库书架 › ${place.value === 'shelf' ? shelfOptions.value.find((o) => o.value === placeAtlas.value)?.label ?? '' : sourceAtlasName.value} › ${props.atlas ? `${sources.value.length} 张图` : copyName.value.trim()}`
  if (props.atlas) return `地图库书架 › 本集 ${sources.value.length} 张图`
  const g = map.catalog.find((x) => x.items.some((i) => i.map === mark.value?.map))
  return `地图库书架 › ${g?.name ?? '未归类'} › ${scene.value?.name ?? ''}`
})
const how = computed(() => {
  if (mode.value === 'copy') return '另存为新地图（书架上一张新图的原始版本）'
  if (props.atlas) return mode.value === 'overwrite' ? '覆盖每张图本战役正在用的那一版' : '每张图各存为书架新版本（原有版本原样保留）'
  return mode.value === 'overwrite' ? `覆盖书架 ${overSeq.value === 1 ? '原始版本 v1' : `v${overSeq.value}`}` : `存为书架新版本 v${nextSeq.value}（原有版本原样保留）`
})

async function next(): Promise<void> {
  if (busy.value || map.readOnly) return
  busy.value = true
  try {
    if (step.value === 1) {
      jobs.value = await map.planJobs({ ...(props.atlas ? { atlas: props.atlas } : { scene: props.scene }), mode: mode.value, version: overVersion.value }, include.value)
      choices.value = {}; removed.value = []
    } else if (step.value === 2) {
      usedBy.value = 0
      if (mode.value === 'overwrite') for (const j of jobs.value) if (j.target) usedBy.value += Math.max(0, (await map.holdersCount(j.target.map, j.target.version)) - (j.target.version === map.sceneMark(j.scene._id).version ? 1 : 0))
    } else {
      const out = await map.runJobs(jobs.value, { include: include.value, choices: choices.value, removedSync: removed.value, note: note.value, switchRef: switchRef.value, place: placeOf(), sourceAtlas: sourceAtlas.value, name: copyName.value.trim() })
      useToastStore().success(mode.value === 'overwrite' ? `已覆盖书架上的 ${out.length} 张图` : `已存入地图库书架：${out.map((v) => `v${v.seq}`).join('、')}`)
      modal.pop()
      return
    }
    step.value++
  } catch (e) { reportError(e, '存到书架没成功') } finally { busy.value = false }
}
function back(): void { if (step.value === 1) modal.pop(); else step.value-- }
</script>

<template>
  <div class="trpg-drawer map-push" data-testid="map-push">
    <div class="trpg-drawer__body map-form">
      <p class="map-push-step" data-testid="map-push-step">存到地图库书架 · 第 {{ step }}/3 步{{ step === 2 ? '（校验与查重）' : step === 3 ? '（确认）' : '' }}</p>

      <template v-if="step === 1">
        <div v-if="props.atlas || fromShelf" class="map-form__row map-choice" role="radiogroup" aria-label="存储方式">
          <span class="map-form__label">存储方式</span>
          <label class="map-radio"><input v-model="mode" type="radio" value="version" data-testid="map-push-mode-version"> 存为新版本<template v-if="!props.atlas"> (v{{ nextSeq }})</template></label>
          <label class="map-radio"><input v-model="mode" type="radio" value="overwrite" data-testid="map-push-mode-overwrite"> {{ props.atlas ? '覆盖书架原版（每张图本战役正在用的那一版）' : '覆盖书架上的' }}<SelectField v-if="!props.atlas" v-model="overVersion" :options="overOptions" label="覆盖哪一版" data-testid="map-push-over-version" /></label>
          <label v-if="!props.atlas" class="map-radio"><input v-model="mode" type="radio" value="copy" data-testid="map-push-mode-copy"> 另存为新地图</label>
        </div>
        <div class="map-form__row">
          <span class="map-form__label">存回内容（来源：本战役 · {{ props.atlas ? `${sourceAtlasName} 整集 ${sources.length} 张图` : scene?.name }}）</span>
          <Checkbox :model-value="true" disabled>地图设置、底图与楼层</Checkbox>
          <Checkbox v-model="include.features" data-testid="map-push-features">地理要素改动与新增（{{ counts.features }} 项）</Checkbox>
          <Checkbox v-model="include.notes" data-testid="map-push-notes">跟随地点的笔记（{{ counts.notes }} 条）与参考图（{{ counts.images }} 张）</Checkbox>
          <p class="map-pos__hint"><Icon name="info" :size="12" /> 队伍位置、棋子、迷雾、行程与团记录属于本战役局面，不会存进书架。</p>
        </div>
        <div v-if="needsPlace" class="map-card-box map-choice" data-testid="map-push-place">
          <span class="map-form__label">存到书架的哪里？</span>
          <p v-if="!twin" class="map-pos__hint"><Icon name="info" :size="12" /> 提示：来源地图集「{{ sourceAtlasName }}」目前不在书架中。</p>
          <label class="map-radio"><input v-model="place" type="radio" value="same" data-testid="map-push-place-same"> {{ twin ? `并入书架上同名的「${twin.name}」` : `在书架新建同名地图集「${sourceAtlasName}」并存入（推荐）` }}</label>
          <label v-if="shelfOptions.length" class="map-radio"><input v-model="place" type="radio" value="shelf" data-testid="map-push-place-shelf"> 并入书架已有地图集：<SelectField v-model="placeAtlas" :options="shelfOptions" label="并入书架上的哪个地图集" data-testid="map-push-place-atlas" /></label>
          <label v-if="mode === 'copy' && !props.atlas" class="map-form__row"><span class="map-form__label">新地图名称</span><input v-model="copyName" class="map-input" type="text" maxlength="80" data-testid="map-push-name"></label>
        </div>
      </template>

      <template v-else-if="step === 2">
        <div v-for="j in jobs.filter((x) => x.plan.blockers.length)" :key="`b:${j.scene._id}`" class="map-banner-red" role="alert" data-testid="map-push-blocker">
          <strong><Icon name="warning" :size="14" /> 格式不匹配，无法合入书架上的这一版</strong>
          <span>「{{ j.scene.name }}」：{{ j.plan.blockers.join('；') }}。请返回改选「另存为新地图」。</span>
        </div>
        <p v-if="persons" class="map-hint-bar" data-testid="map-push-persons"><Icon name="info" :size="14" /><span>检测到 {{ persons }} 条笔记引用了本战役人物（行尾已标注）；存入书架给其他战役使用时，找不到对应人物的引用会自动显示为「本战役没有这个人」，不会报错。</span></p>
        <section v-for="j in jobs" :key="j.scene._id" class="map-push-job">
          <strong v-if="jobs.length > 1">{{ j.scene.name }}</strong>
          <MapConflictList v-model:choices="choices" v-model:removed="removed" :prefix="j.scene._id" :plan="j.plan" />
        </section>
      </template>

      <template v-else>
        <div class="map-card-box" data-testid="map-push-summary">
          <span class="map-form__label">即将执行：</span>
          <span>· 目标：{{ destination }}</span>
          <span>· 方式：{{ how }}</span>
          <span>· 变更：新增 {{ tally.added }} 项 · 覆盖 {{ tally.over }} 项 · 保留副本 {{ tally.both }} 项 · 跳过 {{ tally.skip }} 项</span>
        </div>
        <p v-if="mode === 'overwrite'" class="map-hint-bar" data-testid="map-push-overwrite-note"><Icon name="warning" :size="14" /><span>覆盖会直接改写书架上的这一版。<template v-if="usedBy">另有 {{ usedBy }} 处存档用到了这一版，它们读出来也会变成新内容（各自的修改照旧盖在上面）。</template><template v-else>除本战役外没有别的存档用到这一版。</template></span></p>
        <label class="map-form__row"><span class="map-form__label">版本备注（可选）</span><input v-model="note" class="map-input" type="text" maxlength="200" placeholder="例：补充码头区商铺与城堡区巡逻笔记" data-testid="map-push-note"></label>
        <Checkbox v-if="canSwitch || mode === 'copy'" v-model="switchRef" data-testid="map-push-switch">存完后让本战役切换引用此新版本（默认不勾选：当前战役不变）</Checkbox>
      </template>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="map-push-back" @click="back">{{ step === 1 ? '取消' : '上一步' }}</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="push-next" :disabled="busy || map.readOnly || (step === 1 && !step1Ok) || (step === 2 && blocked)" @click="next">{{ step === 1 ? '下一步：检查' : step === 2 ? '下一步：确认' : '确认存入书架' }}</button>
    </footer>
  </div>
</template>
