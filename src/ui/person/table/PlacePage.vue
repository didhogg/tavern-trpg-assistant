<script setup lang="ts">
// 放到哪个容器（取代 ⋯ 菜单里一个容器一行的「放进…」和「从容器里拿出来」；驾驶员 12-06 菜单瘦身）：
// 选「不放进容器」或一个容器，写这件物品的 system.container（官方字段），一条撤销。自定义分组仍在「移到自定义分组…」（D 单元并进这里）。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, ref } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useModalStore } from '../../../stores/modal'
import { shownName } from './rows'
import { placeableContainers } from './bag-container'

const props = defineProps<{ itemId: string; name: string; current: string | null; /** 选择模式里一批物品一起放；不给就是 itemId 这一件。 */ itemIds?: string[] }>()
const ids = computed(() => props.itemIds ?? [props.itemId])
const person = usePersonStore()
const modal = useModalStore()
const picked = ref<string | null>(props.current)
const boxes = computed(() => placeableContainers((person.sheet?.items ?? []) as any[], ids.value).map((c) => ({ id: String(c.id), name: shownName(person.sheet!, String(c.id)) || String(c.name ?? '') })))
async function save(): Promise<void> {
  if (!props.itemIds && picked.value === (props.current || null)) { modal.done(); return }
  const to = boxes.value.find((b) => b.id === picked.value)
  const label = ids.value.length > 1 ? `${ids.value.length} 件` : props.name
  if (await person.edit(to ? `把${label}放进${to.name}` : `把${label}拿出容器`, ids.value.map((id) => ({ kind: 'item' as const, itemId: id, path: 'system.container', value: picked.value })))) modal.done()
}
</script>

<template>
  <form class="pf" data-testid="place-page" @submit.prevent="save">
    <div class="pf-body">
      <p class="pf-intro">{{ ids.length > 1 ? `选中的 ${ids.length} 件` : `「${name}」` }}放在哪里？容器里的东西在背包里列在容器下面，重量算进容器的容量。</p>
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
