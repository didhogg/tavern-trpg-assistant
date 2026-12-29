<script setup lang="ts">
// 右栏「已选 N 个」批量页（设计 §11）：先说每一项「用于几个、哪些不适用」，点下去才写；一次点击 = 一步撤销，中途失败整批退回、选择保留。
//   只改所选的这几个；改整类默认去分类行（5A §8）。只读窗口只显示数量和说明，不出写入项。
import { computed, ref } from 'vue'
import { countsText, usageText, type OpPlan } from '../../core/map/batch'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import { useIconActions } from './icon-actions'
import { RO_EDIT } from './texts'
import { useMapTools } from './tools'
import { DRAW_TYPES } from './tool-draw'
import { typeList } from '../../core/map/layers'

const map = useMapStore()
const tools = useMapTools()
const toast = useToastStore()
const icons = useIconActions()
const plan = computed(() => map.plan)
const total = computed(() => plan.value.total)
/** 选里有墙：墙在画图下栏改；这里只给删除（全是墙时）。 */
const hasWalls = computed(() => plan.value.counts.wall > 0)
const onlyWalls = computed(() => plan.value.counts.wall === total.value)
const ro = computed(() => map.readOnly)
const err = ref('')
/** 类型下拉：选中的东西所在各层的全部类别，加这几种几何画图常用的；同名的只列一次，写的时候各层换成自己的编号。 */
const catOptions = computed(() => {
  const common = (['point', 'line', 'area'] as const).filter((k) => plan.value.counts[k] > 0).flatMap((k) => DRAW_TYPES[k].map((t) => t.name))
  const layers = new Set(map.multi.flatMap((x) => map.featureAt(x.id)?.layer ?? []))
  return [...new Set([...[...layers].flatMap((l) => typeList(l).map((t) => t.name)), ...common])].map((n) => ({ value: n, label: n }))
})
const moveOptions = computed(() => map.moveTargets.map((t) => ({ value: t.id, label: t.name })))
const catDraft = ref<string | undefined>(undefined)
const moveDraft = ref<string | undefined>(undefined)
/** 选完就换一个新的下拉（不记着上次选的）：再选同一项也有反应（说「没有变化」），不是点了没动静。 */
const catKey = ref(0), moveKey = ref(0)

/** 一次批量写入：成功 = 提示条「N 个已改」+ [撤销]；没变化 = 说一声；失败 = 红字写原因（选择保留）。 */
async function run(done: string, fn: () => unknown): Promise<void> {
  err.value = ''
  try {
    const mark = map.undoMark()
    const r = await fn() as { status?: string } | undefined
    if (r?.status === 'unchanged') { toast.info('没有变化，什么都没写'); return }
    map.undoToast(done, mark)
  } catch (e) { err.value = `没改成：${e instanceof Error ? e.message : String(e)}`; toast.error(err.value) }
}
const onCategory = (v: string | undefined): void => { if (!v) return; catDraft.value = undefined; catKey.value++; void run(`${plan.value.category.n} 个已改成「${v}」`, () => map.batchCategory(v)) }
const onMove = (v: string | undefined): void => { if (!v) return; moveDraft.value = undefined; moveKey.value++; void run(`${plan.value.move.n} 个已换图层`, () => map.batchMoveToLayer(v)) }
const pickIcon = (): void => icons.choosePen((ic) => { void run(`${plan.value.icon.n} 个已换图标`, () => map.batchStyle({ icon: ic }, true)) })
const clearIcon = (): void => { void run(`${plan.value.icon.n} 个已清除图标`, () => map.batchStyle({ icon: undefined }, true)) }
const del = (): void => { void tools.deleteMulti() }
const copy = (): void => { try { map.openCopy(map.multi) } catch (e) { err.value = e instanceof Error ? e.message : String(e) } }
const note = (p: OpPlan): string => usageText(p)
</script>

<template>
  <section class="mn-detail mn-batch" data-testid="map-batch">
    <div class="mn-detail__bar">
      <strong class="mn-batch__title" data-testid="map-batch-title">已选 {{ total }} 个</strong>
      <span class="mn-detail__gap" />
      <button class="trpg-btn mn-small" type="button" data-testid="map-batch-clear" @click="map.clearMulti()">取消选择</button>
    </div>
    <p class="mn-batch__counts" data-testid="map-batch-counts">{{ countsText(plan.counts) }}</p>
    <p v-if="ro" class="mn-batch__hint" data-testid="map-batch-ro">{{ RO_EDIT }}。这里只能看数量，不能改。</p>
    <template v-else-if="hasWalls">
      <p class="mn-batch__hint" data-testid="map-batch-walls">{{ onlyWalls ? '种类、阻挡和方向在画图下栏改。' : '墙和别的一起选着：在画图下栏点 [只留墙] 或 [只留要素]。' }}</p>
      <div v-if="onlyWalls" class="mn-batch__row"><button class="trpg-btn mn-small trpg-btn--danger" type="button" data-testid="map-batch-delete-walls" @click="del">删除 {{ total }} 段墙</button></div>
    </template>
    <template v-else>
      <div class="mn-batch__row" data-testid="map-batch-category-row">
        <b>改类型 / 分类</b>
        <SelectField :key="catKey" v-model="catDraft" label="改类型" placeholder="选一个类型…" :options="catOptions" :disabled="plan.category.n === 0" class="mn-batch__sel" data-testid="map-batch-category" @update:model-value="onCategory" />
        <small class="mn-batch__use" data-testid="map-batch-category-use">{{ note(plan.category) }}</small>
      </div>
      <div class="mn-batch__row" data-testid="map-batch-icon-row">
        <b>换图标</b>
        <span class="mn-batch__btns"><button class="trpg-btn mn-small" type="button" :disabled="plan.icon.n === 0" data-testid="map-batch-icon" @click="pickIcon">换图标…</button><button class="trpg-btn mn-small" type="button" :disabled="plan.icon.n === 0" data-testid="map-batch-icon-clear" @click="clearIcon">清除图标</button></span>
        <small class="mn-batch__use" data-testid="map-batch-icon-use">{{ note(plan.icon) }}</small>
      </div>
      <div class="mn-batch__row" data-testid="map-batch-move-row">
        <b>移到图层</b>
        <SelectField :key="moveKey" v-model="moveDraft" label="移到图层" placeholder="选一个图层…" :options="moveOptions" :disabled="plan.move.n === 0 || !moveOptions.length" class="mn-batch__sel" data-testid="map-batch-move" @update:model-value="onMove" />
        <small class="mn-batch__use" data-testid="map-batch-move-use">{{ note(plan.move) }}<template v-if="plan.move.n > 0 && !moveOptions.length">；这一层没有别的能放的图层</template></small>
      </div>
      <div class="mn-batch__row" data-testid="map-batch-copy-row">
        <b>复制到其他地图</b>
        <span class="mn-batch__btns"><button class="trpg-btn mn-small" type="button" :disabled="plan.copy.n === 0" data-testid="map-batch-copy" @click="copy">复制到其他地图…</button></span>
        <small class="mn-batch__use" data-testid="map-batch-copy-use">{{ note(plan.copy) }}</small>
      </div>
      <p v-if="err" class="trpg-field__err" role="alert" data-testid="map-batch-err">{{ err }}</p>
      <div class="mn-batch__row mn-batch__row--danger">
        <button class="trpg-btn mn-small mn-batch__del" type="button" data-testid="map-batch-delete" @click="del"><Icon name="trash" :size="14" />删除 {{ total }} 个</button>
      </div>
    </template>
    <p class="mn-batch__hint" data-testid="map-batch-class-hint">要改整类的默认图标？去分类行设置。</p>
  </section>
</template>
