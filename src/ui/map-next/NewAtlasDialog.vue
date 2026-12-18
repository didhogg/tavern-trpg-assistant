<script setup lang="ts">
// 「新建地图集」小弹窗（设计 §5.4：新建集走工具条 [＋ 新建集]，不进菜单）：名称必填 ≤60 字、首尾 trim、同一处不重名；简介选填。本战役和地图库同一个弹窗。
import { computed, ref } from 'vue'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { NAME_MAX, atlasNameError } from './new-blank'
import { useSpaceOps } from './space-ops'

const DESC_MAX = 300
const props = defineProps<{ shelf?: boolean }>()
const ops = useSpaceOps(!!props.shelf)
const modal = useModalStore()
const name = ref('')
const desc = ref('')
const busy = ref(false)
const failure = ref('')
const err = computed(() => atlasNameError(name.value, ops.atlases.value))
const canSave = computed(() => !err.value && desc.value.length <= DESC_MAX && !busy.value && !ops.readOnly.value)
async function save(): Promise<void> {
  if (!canSave.value) return
  busy.value = true; failure.value = ''
  try { await ops.createAtlas(name.value.trim(), desc.value); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-new-atlas-dialog" novalidate @submit.prevent="save">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert"><Icon name="warning" :size="14" />没有建成功：{{ failure }}</p>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-newatlas-name">地图集名称</label>
      <input id="mn-newatlas-name" v-model="name" class="trpg-input" type="text" :maxlength="NAME_MAX" data-autofocus data-testid="map-new-atlas-name" autocomplete="off" />
      <span v-if="err && name" class="trpg-field__err" data-testid="map-new-atlas-err"><Icon name="warning" :size="14" />{{ err }}</span>
    </div>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-newatlas-desc">简介（选填）</label>
      <textarea id="mn-newatlas-desc" v-model="desc" class="trpg-input" rows="3" :maxlength="DESC_MAX" />
    </div>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canSave" data-testid="map-new-atlas-save">新建</button>
    </div>
  </form>
</template>
