<script setup lang="ts">
// 临时值（页头生命卡的「临时值」按钮，驾驶员 12-05）：临时生命和临时上限在一个小弹窗里写，回车或「保存」= 一条撤销记录。
// 写入后血量条的黄段、数字旁的标记直接跟着变（都读人物读数）。伤害先扣临时生命这类规则不在这里，属于骰盘阶段。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'

const person = usePersonStore()
const modal = useModalStore()
const hp = person.sheet?.system.attributes.hp
const was = { temp: Number(hp?.temp ?? 0), tempmax: Number(hp?.tempmax ?? 0) }
const temp = ref<number | string>(was.temp)
const tempmax = ref<number | string>(was.tempmax)
const busy = ref(false)
const whole = (v: number | string): number | null => { if (v === '' || v === null) return null; const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : null }
const tempN = computed(() => whole(temp.value))
const maxN = computed(() => whole(tempmax.value))
const valid = computed(() => tempN.value !== null && tempN.value >= 0 && maxN.value !== null)
const changed = computed(() => valid.value && (tempN.value !== was.temp || maxN.value !== was.tempmax))

async function save(): Promise<void> {
  if (busy.value || person.readOnly || !valid.value) return
  if (!changed.value) { modal.done(); return }
  busy.value = true
  try {
    const edits = []
    if (tempN.value !== was.temp) edits.push({ kind: 'set' as const, path: 'system.attributes.hp.temp', value: tempN.value })
    if (maxN.value !== was.tempmax) edits.push({ kind: 'set' as const, path: 'system.attributes.hp.tempmax', value: maxN.value })
    if (await person.edit(`临时值：临时生命 ${tempN.value}，临时上限 ${maxN.value}`, edits)) modal.done()
  } finally { busy.value = false }
}
const pick = (e: FocusEvent): void => (e.target as HTMLInputElement).select()
</script>

<template>
  <form class="pf" data-testid="ps-temp-dialog" @submit.prevent="save">
    <div class="pf-body">
      <div class="pf-fields">
        <div class="pf-row">
          <label class="pf-label" for="ps-td-temp">临时生命<small class="pf-hint">不能为负</small></label>
          <div class="pf-control"><input id="ps-td-temp" v-model="temp" class="trpg-input pf-num" type="number" min="0" step="1" :disabled="person.readOnly" data-autofocus data-testid="ps-temp-input" @focus="pick"></div>
        </div>
        <div class="pf-row">
          <label class="pf-label" for="ps-td-max">临时上限<small class="pf-hint">可正可负</small></label>
          <div class="pf-control"><input id="ps-td-max" v-model="tempmax" class="trpg-input pf-num" type="number" step="1" :disabled="person.readOnly" data-testid="ps-tempmax-input" @focus="pick"></div>
        </div>
      </div>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !valid" data-testid="ps-temp-save">保存</button>
    </div>
  </form>
</template>
