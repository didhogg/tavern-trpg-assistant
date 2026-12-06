<script setup lang="ts">
// 快捷新建（背包「新建物品」/ 组头 ＋）：只问类型、名字、数量，建成人物手里的一件（本次战役用，不入库），建好直接打开物品卡接着填。
// 不是库里新建条目：库里新建在【库】页。快捷新建的物品没有库里的出处，展开时没有库原文和术语链接。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, ref } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { openItemCard } from '../edit-open'

const props = defineProps<{ type?: string }>()
const person = usePersonStore()
const modal = useModalStore()
/** 类型 = 官方背包分组的类型（武器 / 装备 / 消耗品 / 工具 / 容器 / 战利品）。 */
const kinds = computed(() => ((person.sheet?.view?.parts?.inventory?.sections ?? []) as any[]).filter((g) => g.groups?.type).map((g) => ({ key: String(g.groups.type), label: String(g.label ?? g.groups.type) })))
const kind = ref(props.type ?? kinds.value[0]?.key ?? 'loot')
const label = computed(() => kinds.value.find((k) => k.key === kind.value)?.label ?? '物品')
const name = ref('')
const quantity = ref(1)
const busy = ref(false)
async function save(): Promise<void> {
  if (busy.value) return
  const before = new Set(((person.sheet?.items ?? []) as any[]).map((i) => String(i.id)))
  const title = name.value.trim() || `新${label.value}`
  busy.value = true
  try {
    const ok = await person.create(`新建了${title}`, [{ name: title, type: kind.value, flags: { 'tavern-trpg': { named: true } }, system: { quantity: Math.max(1, Math.trunc(Number(quantity.value) || 1)) } }])
    if (!ok) return
    const made = ((person.sheet?.items ?? []) as any[]).find((i) => !before.has(String(i.id)))
    if (made) openItemCard(String(made.id), undefined, true)
    else modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="new-item" @submit.prevent="save">
    <div class="pf-body">
      <p class="pf-intro">给这个人物添一件只在这场战役里用的物品，不会存进【库】。建好后接着在物品卡里填重量、价格等。</p>
      <div class="pf-chips" role="radiogroup" aria-label="类型">
        <button v-for="k in kinds" :key="k.key" class="trpg-btn trpg-btn--small pf-chip" type="button" role="radio" :aria-checked="kind === k.key" :aria-pressed="kind === k.key" :data-testid="`new-kind-${k.key}`" @click="kind = k.key">{{ k.label }}</button>
      </div>
      <label class="ic-name"><span class="ps-drawer-note">名字</span><input v-model="name" type="text" class="trpg-input" :placeholder="`新${label}`" data-testid="new-name" autofocus></label>
      <label class="ic-name"><span class="ps-drawer-note">数量</span><input v-model.number="quantity" type="number" min="1" step="1" class="trpg-input" data-testid="new-quantity"></label>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy" data-testid="new-save">{{ busy ? '正在建…' : '建好并打开' }}</button>
    </div>
  </form>
</template>
