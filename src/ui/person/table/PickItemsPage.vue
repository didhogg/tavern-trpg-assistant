<script setup lang="ts">
// 把现有的几件东西放进一个容器（第 4 批 §5）：走现成的挑东西流程（openPick + PickBox + PickBar），
// 只列能放进来的（不列自己、装着自己的祖先、已经在里面的），每行写明现在在哪；放完一次写入、一步撤销。
import { computed } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { usePickStore, type Picked } from '../../../stores/pick'
import PickBar from '../../kit/PickBar.vue'
import PickBox from '../../kit/PickBox.vue'
import { locationLabel, putCandidates } from './bag-container'
import { shownName } from './rows'

type LooseItem = Record<string, unknown>
const props = defineProps<{ containerId: string; containerName?: string }>()
const person = usePersonStore()
const pick = usePickStore()
const items = computed<LooseItem[]>(() => (person.sheet?.items ?? []) as LooseItem[])
const rows = computed(() => putCandidates(items.value, props.containerId) as LooseItem[])
const nameOf = (it: LooseItem): string => shownName(person.sheet!, String(it.id)) || String(it.name ?? '')
const title = computed(() => props.containerName || nameOf(items.value.find((i) => String(i.id) === String(props.containerId)) ?? {}) || '容器')
const toPick = (it: LooseItem): Picked => ({ key: String(it.id), name: nameOf(it), to: { kind: 'item', actor: person.id ?? '', item: String(it.id) } })
const where = (it: LooseItem): string => locationLabel(items.value, String(it.id), (c: LooseItem) => nameOf(c))
function toggle(it: LooseItem): void { pick.toggle(toPick(it)) }
function finish(): void { void pick.finish() }
</script>

<template>
  <div class="pf pi-pick" data-testid="pick-put-items">
    <div class="pf-body">
      <p class="pf-intro">选要放进「{{ title }}」的东西。现在在哪写在每一行下面；自己、装着自己的容器和已经在里面的不列。</p>
      <div class="pi-list" role="group" :aria-label="`放进${title}`">
        <div v-for="it in rows" :key="String(it.id)" class="pi-row" data-testid="pick-put-row" @click="toggle(it)">
          <PickBox :pick="toPick(it)" />
          <span class="pi-main"><b>{{ nameOf(it) }}</b><small>在 {{ where(it) }}</small></span>
        </div>
        <p v-if="!rows.length" class="ps-drawer-note" data-testid="pick-put-empty">没有能放进来的东西。</p>
      </div>
    </div>
    <PickBar @finish="finish" />
  </div>
</template>
