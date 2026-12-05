<script setup lang="ts">
// 怪物类型的总等级：官方怪物数据模型没有这个字段（它只有挑战等级），值记在人物自己的记录里（flags.tavern-trpg.totalLevel），不改任何官方数据、不参与官方计算。
// 玩家角色类型的总等级由职业等级算出，在「等级与经验」里改。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { noteLevelOf } from './view'

const person = usePersonStore()
const modal = useModalStore()
const current = computed(() => (person.sheet ? noteLevelOf(person.sheet) : null))
const draft = ref(current.value === null ? '' : String(current.value))
const max = computed<number>(() => Number(person.sheet?.maxLevel ?? 20))
const value = computed<number | null>(() => draft.value.trim() === '' ? null : /^[0-9]+$/.test(draft.value.trim()) ? Number(draft.value) : NaN)
const valid = computed(() => value.value === null || (Number.isInteger(value.value) && value.value >= 0 && value.value <= max.value))
const changed = computed(() => value.value !== current.value)
const busy = ref(false)
async function save(): Promise<void> {
  if (!valid.value || !changed.value || busy.value || person.readOnly) return
  busy.value = true
  try {
    const edit = value.value === null ? { kind: 'set' as const, path: 'flags.tavern-trpg.totalLevel', remove: true } : { kind: 'set' as const, path: 'flags.tavern-trpg.totalLevel', value: value.value }
    if (await person.edit(value.value === null ? '清除总等级' : `总等级记为 ${value.value}`, [edit])) modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="total-level-dialog" @submit.prevent="save">
    <div class="pf-body">
      <div class="pf-row">
        <label class="pf-label" for="total-level-value">总等级</label>
        <div class="pf-control"><input id="total-level-value" v-model="draft" inputmode="numeric" class="trpg-input" placeholder="不填" :disabled="person.readOnly || busy" data-autofocus data-testid="total-level-input"></div>
      </div>
      <p class="pf-intro">怪物类型官方没有总等级：这个数记在人物上，不改它的挑战等级、熟练加值和其他数据。不填 = 清除。</p>
      <p v-if="!valid" class="pf-intro" role="status">请输入 0 到 {{ max }} 的整数。</p>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="busy" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!valid || !changed || busy || person.readOnly" data-testid="total-level-save">{{ busy ? '正在保存…' : '保存' }}</button>
    </div>
  </form>
</template>
