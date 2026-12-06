<script setup lang="ts">
// 钱币管理（照官方 dnd5e CurrencyManager 的「换算」页，驾驶员 12-06 D2）：写明「换算」会做什么、现在有多少，点了才换，做完提示条里可撤销。
// 官方的「转移」页（把钱转给容器 / 队伍）内核还没接，没批准的后端（执行文档 §15 B4）之前不出现。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { named } from './view'

const person = usePersonStore()
const modal = useModalStore()
const coins = computed(() => Object.entries((person.sheet?.view?.parts?.inventory?.currency ?? person.sheet?.system.currency ?? {}) as Record<string, number>)
  .map(([key, value]) => ({ key, value: Number(value ?? 0), label: named(person.glossary, 'currencies', key) })))
async function convert(): Promise<void> {
  await person.convertCurrency()
  modal.done()
}
</script>

<template>
  <div class="pf" data-testid="currency-page">
    <div class="pf-body">
      <p class="pf-intro">「换算」会把身上所有钱币换成尽量少的枚数：按官方的换算比率，把攒下的小面额币凑成大面额的币。点了才执行，做完可以在提示条里撤销。</p>
      <ul class="cur-list" aria-label="现在的钱币">
        <li v-for="c in coins" :key="c.key" :data-coin="c.key"><span>{{ c.label }}</span><b>{{ c.value }}</b></li>
      </ul>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="person.readOnly" data-testid="currency-convert" @click="convert">换算成最少枚数</button>
    </div>
  </div>
</template>
