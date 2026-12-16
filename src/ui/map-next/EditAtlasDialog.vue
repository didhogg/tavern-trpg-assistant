<script setup lang="ts">
// 「编辑地图集」小弹窗（设计 a5fe6510 M2-1）：名称必填 ≤60 字、首尾 trim、同战役不重名；简介选填 ≤300 字带计数。双键 [取消] [保存]。无改动 / 出错禁提交。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import { NAME_MAX } from './new-blank'

const DESC_MAX = 300
const props = defineProps<{ atlas: string }>()
const map = useMapStore()
const modal = useModalStore()
const cur = computed(() => map.atlasList.find((a) => a._id === props.atlas) ?? null)
const was = { name: cur.value?.name ?? '', desc: String((cur.value as unknown as { description?: string } | null)?.description ?? '') }
const name = ref(was.name)
const desc = ref(was.desc)
const busy = ref(false)
const failure = ref('')
const nameErr = computed(() => {
  const n = name.value.trim()
  if (!n) return '请输入地图集名称'
  if (n.length > NAME_MAX) return `地图集名称最多 ${NAME_MAX} 个字符`
  if (map.atlasList.some((a) => a._id !== props.atlas && a.name.trim() === n)) return '已有同名地图集，请换个名称'
  return ''
})
const changed = computed(() => name.value.trim() !== was.name.trim() || desc.value !== was.desc)
const canSave = computed(() => !nameErr.value && desc.value.length <= DESC_MAX && changed.value && !busy.value && !map.readOnly)

async function save(): Promise<void> {
  if (!canSave.value) return
  busy.value = true; failure.value = ''
  try { await map.editAtlas(props.atlas, { name: name.value.trim(), description: desc.value }); modal.close(true) } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-edit-atlas" novalidate @submit.prevent="save">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-edit-atlas-failure"><Icon name="warning" :size="14" />没有保存成功：{{ failure }}</p>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-atlas-name">地图集名称</label>
      <input id="mn-atlas-name" v-model="name" class="trpg-input" type="text" :maxlength="NAME_MAX" data-autofocus data-testid="map-edit-atlas-name" :aria-invalid="nameErr && name !== was.name ? 'true' : undefined" autocomplete="off" />
      <span v-if="nameErr && name !== was.name" class="trpg-field__err" data-testid="map-edit-atlas-name-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
    </div>
    <div class="trpg-field">
      <label class="trpg-field__label" for="mn-atlas-desc">简介（选填）</label>
      <textarea id="mn-atlas-desc" v-model="desc" class="trpg-input" rows="3" :maxlength="DESC_MAX" data-testid="map-edit-atlas-desc" />
      <span class="trpg-field__hint mn-form__count" data-testid="map-edit-atlas-count">{{ desc.length }} / {{ DESC_MAX }}</span>
    </div>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-edit-atlas-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canSave" data-testid="map-edit-atlas-save">保存</button>
    </div>
  </form>
</template>
