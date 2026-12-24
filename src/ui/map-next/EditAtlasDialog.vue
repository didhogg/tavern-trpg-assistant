<script setup lang="ts">
// 「编辑简介…」小窗：选填 ≤300 字带计数。改名在树上原地打字。双键 [取消] [保存]，没改不能存。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { useSpaceOps } from './space-ops'

const DESC_MAX = 300
const props = defineProps<{ atlas: string; shelf?: boolean }>()
const ops = useSpaceOps(!!props.shelf)
const modal = useModalStore(), map = useMapStore()
const cur = computed(() => ops.atlases.value.find((a) => a._id === props.atlas) ?? null)
const was = String((cur.value as unknown as { description?: string } | null)?.description ?? '')
const desc = ref(was)
const busy = ref(false)
const failure = ref('')
const canSave = computed(() => desc.value.length <= DESC_MAX && desc.value !== was && !busy.value && !map.readOnly)

async function save(): Promise<void> {
  if (!canSave.value) return
  busy.value = true; failure.value = ''
  try { await ops.editAtlas(props.atlas, { description: desc.value }); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-edit-atlas" novalidate @submit.prevent="save">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-edit-atlas-failure"><Icon name="warning" :size="14" />没有保存成功：{{ failure }}</p>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-atlas-desc">「{{ cur?.name }}」的简介（选填）</label>
      <textarea id="mn-atlas-desc" v-model="desc" class="trpg-input" rows="4" data-autofocus :maxlength="DESC_MAX" data-testid="map-edit-atlas-desc" />
      <span class="trpg-field__hint mn-form__count" data-testid="map-edit-atlas-count">{{ desc.length }} / {{ DESC_MAX }}</span>
    </div>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-edit-atlas-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canSave" data-testid="map-edit-atlas-save">保存</button>
    </div>
  </form>
</template>
