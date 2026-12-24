<script setup lang="ts">
// 点正文、【关联】里的人物、地图、地点弹出来的卡片（稿 §5.9.16）：上面就是正文里那张卡片，下面是它自己的【笔记】【关联】；按了 [打开人物页] [在地图上看] 才离开。
import { computed, ref } from 'vue'
import type { HolderRef } from '../../../core/map/refs'
import { targetString } from '../../../core/map/note-tags'
import HeldEnd from '../object/HeldEnd.vue'
import HeldPane from '../object/HeldPane.vue'
import TabRow from '../object/TabRow.vue'
import { useHeld, type HeldPage } from '../object/use-held'
import NoteCard from './NoteCard.vue'
import { goToPerson, type From } from './open-target'
import { usePlaceCard, type CardPlace } from './use-place-card'
import { useNotesUi } from './use-notes'

const props = defineProps<{ to: Extract<HolderRef, { kind: 'actor' }> | CardPlace; from?: From }>()
const ui = useNotesUi(), person = props.to.kind === 'actor' ? props.to.actor : null
const place = person === null ? usePlaceCard(() => props.to as CardPlace, () => props.from) : null
const state = computed(() => place?.state.value ?? 'ok'), view = computed(() => (props.to.kind === 'actor' ? ui.view(props.to) : null))
/** 已经没有了 = 不摆页签，也没有去处。 */
const name = computed(() => (place ? place.info.value?.name ?? null : view.value && view.value.state !== 'gone' ? view.value.name : null))
const holder = computed<HolderRef>(() => (place ? place.holder.value : { kind: 'actor', actor: person! }))
const data = computed(() => { const h = holder.value; return { ref: targetString(h.kind === 'actor' ? { kind: 'person', person: h.actor } : h as never), name: name.value ?? '', ...(h.kind === 'actor' ? { view: 'full' } : {}) } }) // 人物写全：等级、生命、护甲、种族、职业
const floor = computed(() => (props.to.kind === 'scene' && props.to.level ? place?.info.value?.path ?? '' : ''))
const go = (): void => { if (place) place.go(); else goToPerson(person!, props.from) }
const label = computed(() => ({ actor: '打开人物页', scene: '打开这张地图' } as Record<string, string>)[props.to.kind] ?? '在地图上看')
const held = useHeld(() => holder.value, () => name.value ?? ''), page = ref<HeldPage>('notes')
</script>

<template>
  <div class="cp" data-testid="card-page">
    <p v-if="state === 'wait'" class="np-soft rl-wait" data-testid="card-wait">正在读…</p>
    <p v-else-if="state === 'failed'" data-testid="card-failed">没读出来：{{ place!.why.value }} <button class="ob-link" type="button" data-testid="card-retry" @click="place!.load(true)">再试</button></p>
    <p v-else-if="name === null" class="np-soft" data-testid="card-gone">已经不在了。</p>
    <template v-else>
      <NoteCard :data="data" :spec="null" :look="() => ({}) as never" :image="async () => null" @open="go" />
      <p v-if="floor" class="np-soft">{{ floor }}</p>
      <button class="trpg-btn trpg-btn--small cp-go" type="button" data-testid="card-go" @click="go">{{ label }} ▸</button>
      <TabRow v-model="page" :tabs="held.tabs.value" label="笔记、关联"><template #end><HeldEnd :held="held" :page="page" /></template></TabRow>
      <HeldPane :held="held" :page="page" />
    </template>
  </div>
</template>
