<script setup lang="ts">
// 快捷新建特性（特性页「新建特性」/ 组标题的 ＋）：只问名字、放哪一组、一句说明；建成人物手里的一条特性（本次战役用，不入库），建好直接打开特性卡接着填次数、恢复等。
// 不是库里新建条目：库里新建在【库】页。放哪一组 = 写官方的「授予者」标记（feature-create.ts），不存新字段。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, ref } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { openItemCard } from '../edit-open'
import { descriptionHtml, mergeFlags, placeOptions } from './feature-create'

const props = defineProps<{ place?: string }>()
const person = usePersonStore()
const modal = useModalStore()
const options = computed(() => (person.sheet ? placeOptions(person.sheet) : []))
const place = ref(props.place && options.value.some((o) => o.key === props.place) ? props.place : (options.value.find((o) => o.key === 'other') ?? options.value[0])?.key ?? 'other')
const name = ref('')
const text = ref('')
const busy = ref(false)
async function save(): Promise<void> {
  if (busy.value) return
  const before = new Set(((person.sheet?.items ?? []) as any[]).map((i) => String(i.id)))
  const title = name.value.trim() || '新特性'
  const where = options.value.find((o) => o.key === place.value)
  const html = descriptionHtml(text.value)
  busy.value = true
  try {
    const ok = await person.create(`新建了${title}`, [{ name: title, type: 'feat', flags: mergeFlags({ 'tavern-trpg': { named: true } }, where?.flags ?? {}), ...(html ? { system: { description: { value: html } } } : {}) }])
    if (!ok) return
    const made = ((person.sheet?.items ?? []) as any[]).find((i) => !before.has(String(i.id)))
    if (made) openItemCard(String(made.id), undefined, true)
    else modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="new-feature" @submit.prevent="save">
    <div class="pf-body">
      <p class="pf-intro">给这个人物添一条只在这场战役里用的特性（主持人给的恩惠、剧情奖励、房规特性……），不会存进【库】。建好后接着在特性卡里填次数、恢复等。</p>
      <label class="ic-name"><span class="ps-drawer-note">名字</span><input v-model="name" type="text" class="trpg-input" placeholder="新特性" data-testid="nf-name" autofocus></label>
      <label class="ic-name"><span class="ps-drawer-note">放哪一组</span>
        <select v-model="place" class="trpg-input" data-testid="nf-place">
          <option v-for="o in options" :key="o.key" :value="o.key">{{ o.label }}</option>
        </select>
      </label>
      <label class="ic-name"><span class="ps-drawer-note">一句说明（可以空着，建好后还能改）</span><textarea v-model="text" class="trpg-input" rows="4" data-testid="nf-text" /></label>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy" data-testid="nf-save">{{ busy ? '正在建…' : '建好并打开' }}</button>
    </div>
  </form>
</template>
