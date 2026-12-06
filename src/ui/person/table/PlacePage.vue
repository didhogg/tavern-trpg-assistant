<script setup lang="ts">
// 放到哪个容器（取代 ⋯ 菜单里一个容器一行的「放进…」和「从容器里拿出来」；驾驶员 12-06 菜单瘦身）：
// 选「不放进容器」或一个容器，写这件物品的 system.container（官方字段），一条撤销。自定义分组仍在「移到自定义分组…」（D 单元并进这里）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, ref } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { shownName } from './rows'

const props = defineProps<{ itemId: string; name: string; current: string | null }>()
const person = usePersonStore()
const modal = useModalStore()
const picked = ref<string | null>(props.current)
const boxes = computed(() => ((person.sheet?.items ?? []) as any[]).filter((c) => c.type === 'container' && c.id !== props.itemId).map((c) => ({ id: String(c.id), name: shownName(person.sheet!, String(c.id)) || String(c.name ?? '') })))
async function save(): Promise<void> {
  if (picked.value === (props.current || null)) { modal.done(); return }
  const to = boxes.value.find((b) => b.id === picked.value)
  if (await person.edit(to ? `把${props.name}放进${to.name}` : `把${props.name}拿出容器`, [{ kind: 'item', itemId: props.itemId, path: 'system.container', value: picked.value }])) modal.done()
}
</script>

<template>
  <form class="pf" data-testid="place-page" @submit.prevent="save">
    <div class="pf-body">
      <p class="pf-intro">「{{ name }}」放在哪里？容器里的东西在背包里列在容器下面，重量算进容器的容量。</p>
      <div class="pf-chips" role="radiogroup" aria-label="放在哪个容器">
        <button class="trpg-btn trpg-btn--small pf-chip" type="button" role="radio" :aria-checked="picked === null" :aria-pressed="picked === null" data-testid="place-none" @click="picked = null">不放进容器</button>
        <button v-for="b in boxes" :key="b.id" class="trpg-btn trpg-btn--small pf-chip" type="button" role="radio" :aria-checked="picked === b.id" :aria-pressed="picked === b.id" :data-testid="`place-${b.id}`" @click="picked = b.id">{{ b.name }}</button>
      </div>
      <p v-if="!boxes.length" class="ps-drawer-note">这个人还没有容器。先加一个背包、小包之类的容器。</p>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" data-testid="place-save">放这里</button>
    </div>
  </form>
</template>
