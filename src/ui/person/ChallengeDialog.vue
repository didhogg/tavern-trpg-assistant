<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import type { ChallengePreview } from '../../rules/kernel/person-views'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'
import SelectField from '../kit/SelectField.vue'
import { challengeOf, crText, isNpc, rewardOf, signed } from './view'

const person = usePersonStore()
const modal = useModalStore()
const sheet = computed(() => person.sheet!)
const npc = computed(() => isNpc(sheet.value))
const current = computed<number | null>(() => challengeOf(sheet.value))
const unset = 'unset'
const selected = ref(current.value === null ? unset : String(current.value))
const next = computed(() => selected.value === unset ? null : Number(selected.value))
const changed = computed(() => next.value !== current.value)
const choices = computed(() => {
  const ranks = new Set<number>(sheet.value.challengeRatings ?? [])
  if (current.value !== null) ranks.add(current.value)
  return [{ value: unset, label: '未设置' }, ...[...ranks].sort((a, b) => a - b).map(cr => ({ value: String(cr), label: crText(cr) }))]
})
const preview = shallowRef<ChallengePreview | null>(null)
const loading = ref(false)
const saving = ref(false)
const error = ref(false)
const shown = computed(() => changed.value ? preview.value : {
  xp: rewardOf(sheet.value), proficiency: sheet.value.system.attributes.prof ?? null,
})
watch(selected, async (_selected, _old, onCleanup) => {
  let stale = false
  onCleanup(() => { stale = true })
  preview.value = null
  loading.value = changed.value
  error.value = false
  if (!changed.value) return
  try {
    const result = await person.previewChallenge(next.value)
    if (!stale) { preview.value = result; error.value = result === null }
  } catch (e) {
    console.warn('[trpg-assistant] 挑战等级预览失败', e)
    if (!stale) error.value = true
  } finally { if (!stale) loading.value = false }
})
async function save(): Promise<void> {
  if (!changed.value || loading.value || saving.value || !preview.value || person.readOnly) return
  saving.value = true
  try {
    const value = next.value
    // 怪物类型写官方字段；玩家角色类型官方没有，写人物上的记录（清空 = 删掉这条记录）
    const edit = npc.value ? { kind: 'set' as const, path: 'system.details.cr', value } : value === null ? { kind: 'set' as const, path: 'flags.tavern-trpg.challengeRating', remove: true } : { kind: 'set' as const, path: 'flags.tavern-trpg.challengeRating', value }
    if (await person.edit(value === null ? '清除挑战等级' : `挑战等级改为 ${crText(value)}`, [edit])) modal.done()
  } finally { saving.value = false }
}
</script>

<template>
  <form class="pf" data-testid="challenge-dialog" @submit.prevent="save">
    <div class="pf-body">
      <div class="pf-row">
        <span class="pf-label">挑战等级</span>
        <SelectField v-model="selected" label="挑战等级" :options="choices" :disabled="person.readOnly || saving" data-testid="challenge-select" />
      </div>
      <p v-if="!npc" class="pf-intro" data-testid="challenge-note">玩家角色类型官方没有挑战等级：这个数记在人物上，用来查击败经验，不改它的等级、熟练加值和其他数据。</p>
      <p v-if="loading" class="pf-intro" role="status">正在计算经验和熟练加值…</p>
      <p v-else-if="error" class="pf-intro" role="alert">预览读取失败。请重新选择挑战等级。</p>
      <div v-else-if="shown" class="ld-summary" role="status" data-testid="challenge-preview">
        <span>击败经验 <b>{{ shown.xp == null ? '—' : shown.xp.toLocaleString('zh-CN') + ' XP' }}</b></span>
        <span>熟练加值 <b>{{ shown.proficiency == null ? '—' : signed(shown.proficiency) }}</b></span>
      </div>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="saving" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!changed || loading || saving || !preview || person.readOnly" data-testid="challenge-save">{{ saving ? '正在保存…' : '保存' }}</button>
    </div>
  </form>
</template>
