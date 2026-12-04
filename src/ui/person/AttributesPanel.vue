<script setup lang="ts">
// 整体属性面板（页头属性区块右上角铅笔打开）：整体属性账本 / 属性生成。
import { onMounted, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import AttributeLedger from './AttributeLedger.vue'
import AbilityGeneration from './AbilityGeneration.vue'

const person = usePersonStore()
const modal = useModalStore()
const tab = ref<'ledger' | 'gen'>('ledger')
onMounted(async () => { await person.loadAttributePanel() })
</script>

<template>
  <div class="attr-panel" data-testid="attributes-panel">
    <div class="attr-tabs" role="tablist" aria-label="属性面板">
      <button type="button" role="tab" :aria-selected="tab === 'ledger'" data-testid="attributes-tab-ledger" @click="tab = 'ledger'">整体属性</button>
      <button type="button" role="tab" :aria-selected="tab === 'gen'" data-testid="attributes-tab-gen" @click="tab = 'gen'">属性生成</button>
    </div>
    <div v-if="person.attrLoading && !person.attrPanel" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div>
    <p v-else-if="person.attrError" class="ps-drawer-note" role="alert">{{ person.attrError }} <button class="trpg-btn trpg-btn--small" type="button" @click="person.loadAttributePanel()">重试</button></p>
    <template v-else-if="person.attrPanel">
      <AttributeLedger v-if="tab === 'ledger'" :panel="person.attrPanel" />
      <AbilityGeneration v-else :panel="person.attrPanel" @applied="modal.done()" />
    </template>
    <div class="attr-foot"><span /><button class="trpg-btn" type="button" @click="modal.done()">完成</button></div>
  </div>
</template>
