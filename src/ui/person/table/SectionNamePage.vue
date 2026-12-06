<script setup lang="ts">
// 新分组 / 给分组改名（背包「自定义分组」方式）：只要一个名字。分组只影响这一页怎么排，不改规则。
import { ref } from 'vue'
import { useModalStore } from '../../../stores/modal'
import { useBatch } from './batch'

const props = defineProps<{ from?: string }>()
const modal = useModalStore()
const batch = useBatch()
const text = ref(props.from ?? '')
async function save(): Promise<void> {
  const ok = props.from ? await batch.renameSection(props.from, text.value) : await batch.addSection(text.value)
  if (ok) modal.done()
}
</script>

<template>
  <form class="pf" data-testid="section-name-page" @submit.prevent="save">
    <div class="pf-body">
      <p class="pf-intro">分组只影响这一页怎么排，不改规则。{{ from ? '改名后，组里的东西跟着换名。' : '建好后在选择模式里把东西放进来，或用物品的「移到自定义分组」。' }}</p>
      <label class="pf-name"><span>分组名</span><input v-model="text" class="trpg-input" maxlength="60" placeholder="例如：常用、战斗前准备" data-testid="section-new-name" autofocus></label>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!text.trim()" data-testid="section-new-save">{{ from ? '改名' : '建好' }}</button>
    </div>
  </form>
</template>
