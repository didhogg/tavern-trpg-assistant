<script setup lang="ts">
// 「移至其他集…」小弹窗（设计 a5fe6510 M2-2；12-18 驾驶员改）：其他地图集单选，底部多一项「＋ 新建地图集并移入…」——选中它才在原地展开名称输入框并聚焦（不再叠第二个弹窗）；
// 只有 1 个地图集时没有别的集可选：直接默认「新建并移入」，输入框已展开。有子图时显示「连同 N 张子地图一起移过去」（默认勾选，取消 = 子图留原集并上移一级）。
// 新建并移入：名称必填、首尾 trim、≤60 字、同战役不重名（和「编辑地图集」同一条规则）；移动失败会把刚建的空集删掉。双键 [取消] [确认移动 / 新建并移动]。
import { computed, nextTick, ref, watch } from 'vue'
import { descendantsOf, effectiveParents } from '../../core/map/tree'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { useModalStore } from '../../stores/modal'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { NAME_MAX, NEW_ATLAS, atlasNameError } from './new-blank'
import { useSpaceOps } from './space-ops'

const props = defineProps<{ scene: string; shelf?: boolean; target?: string }>()
const ops = useSpaceOps(!!props.shelf)
const modal = useModalStore()
const me = computed(() => ops.view.value.scenes.find((s) => s._id === props.scene) ?? null)
const from = computed(() => (me.value ? atlasOfScene(ops.view.value, me.value) : null))
const others = computed(() => ops.atlases.value.filter((a) => a._id !== from.value))
const kids = computed(() => (me.value ? descendantsOf(scenesIn(ops.view.value, from.value), props.scene).size : 0))
// 没有别的集可选 = 直接是「新建并移入」
const target = ref<string | null>(props.target && others.value.some((a) => a._id === props.target) ? props.target : others.value.length ? null : NEW_ATLAS)
const isNew = computed(() => target.value === NEW_ATLAS)
const newName = ref('')
const touched = ref(false)
const nameInput = ref<HTMLInputElement | null>(null)
const withKids = ref(true)
/** A6：不带走子地图时，写清它们留在哪、改挂到谁下面（同删图「子地图自动上移一级」同一规则）。 */
const stay = computed(() => {
  const inFrom = scenesIn(ops.view.value, from.value)
  const up = effectiveParents(inFrom).get(props.scene) ?? null
  return { atlas: ops.atlases.value.find((a) => a._id === from.value)?.name ?? '未归类', up: up ? inFrom.find((s) => s._id === up)?.name ?? null : null }
})
const busy = ref(false)
const failure = ref('')
const nameErr = computed(() => atlasNameError(newName.value, ops.atlases.value))
const showErr = computed(() => !!nameErr.value && (touched.value || newName.value.length > 0))
const canGo = computed(() => !busy.value && !ops.readOnly.value && (isNew.value ? !nameErr.value : !!target.value))
watch(isNew, (v) => { if (v) void nextTick(() => nameInput.value?.focus()) })
async function go(): Promise<void> {
  touched.value = true
  if (!canGo.value || !me.value) return
  busy.value = true; failure.value = ''
  try {
    if (isNew.value) {
      const n = newName.value.trim()
      await ops.moveToNewAtlas(props.scene, n, kids.value > 0 ? withKids.value : true)
      modal.done()
    } else {
      await ops.moveToAtlas(props.scene, target.value!, kids.value > 0 ? withKids.value : true)
      modal.done()
    }
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-move-atlas" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-move-failure"><Icon name="warning" :size="14" />没有移动成功：{{ failure }}</p>
    <p class="mn-form__lead">把「{{ me?.name }}」移到哪个地图集</p>
    <p v-if="!others.length" class="trpg-field__hint mn-form__hint" data-testid="map-move-atlas-none"><Icon name="info" :size="14" />当前只有 1 个地图集，可直接新建并移入：</p>
    <ul v-else class="mn-pick" role="radiogroup" aria-label="选择地图集" data-testid="map-move-atlas-list">
      <li v-for="a in others" :key="a._id">
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="target === a._id" :data-testid="`map-move-atlas-${a._id}`" @click="target = a._id"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">{{ a.name }}</span></button>
      </li>
      <li>
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="isNew" data-testid="map-move-atlas-new" @click="target = NEW_ATLAS"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">＋ 新建地图集并移入…</span></button>
      </li>
    </ul>
    <div v-if="isNew" class="trpg-field mn-form__newname" data-testid="map-move-newname-field">
      <label class="trpg-field__label" for="mn-move-newname">新地图集名称</label>
      <input id="mn-move-newname" ref="nameInput" v-model="newName" class="trpg-input" type="text" :maxlength="NAME_MAX" placeholder="输入新地图集名称…" data-autofocus data-testid="map-move-newname" :aria-invalid="showErr ? 'true' : undefined" autocomplete="off" @blur="touched = true" />
      <span v-if="showErr" class="trpg-field__err" data-testid="map-move-newname-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
    </div>
    <Checkbox v-if="kids > 0" v-model="withKids" class="mn-form__check" data-testid="map-move-with-kids">连同 {{ kids }} 张子地图一起移过去</Checkbox>
    <p v-if="kids > 0 && !withKids" class="trpg-field__hint mn-form__hint" data-testid="map-move-kids-stay"><Icon name="info" :size="14" />不带走的 {{ kids }} 张子地图留在「{{ stay.atlas }}」，{{ stay.up ? `改挂到「${stay.up}」下` : '放在集顶层' }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-move-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-move-go">{{ isNew ? '新建并移动' : '确认移动' }}</button>
    </div>
  </form>
</template>
