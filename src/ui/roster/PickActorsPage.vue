<script setup lang="ts">
// 挑战役里的人物（稿 §5.5.5）：掷骰里勾人的那份清单，加头像、“已经在这里”和底下那一条。
import { computed, onMounted } from 'vue'
import { relToKey } from '../../core/map/rel-edit'
import { useModalStore } from '../../stores/modal'
import { usePickStore, type Picked } from '../../stores/pick'
import { isTrashed, useRosterStore } from '../../stores/roster'
import { useUiStore } from '../../stores/ui'
import ActorList from '../dice/ActorList.vue'
import ErrorBanner from '../libview/ErrorBanner.vue'
import PickBar from '../kit/PickBar.vue'

const roster = useRosterStore(), pick = usePickStore(), modal = useModalStore(), ui = useUiStore()
onMounted(() => { if (!roster.rows.length && !roster.loading) void roster.load() })
const any = computed(() => roster.rows.some((r) => !isTrashed(r)))
const keyOf = (id: string): string => relToKey({ kind: 'actor', actor: id }), pickOf = (id: string): Picked => ({ key: keyOf(id), name: roster.rows.find((r) => r.id === id)?.name ?? '人物', to: { kind: 'actor', actor: id } })
const selected = computed(() => pick.picked.flatMap((p) => (p.to.kind === 'actor' ? [p.to.actor] : [])))
const finish = (): void => { void pick.finish() }
function only(id: string): void { if (pick.only(pickOf(id))) finish() }
function toPeople(): void { pick.cancel(); modal.closeThen(() => ui.go('people'), true) }
</script>

<template>
  <div class="pk-actors" data-testid="pick-actors">
    <ErrorBanner v-if="roster.error" :text="`人物没读出来：${roster.error}`" what="读取人物" :actions="[{ label: '重试', run: () => roster.load() }]" />
    <ActorList v-else-if="any" faces :selected-ids="selected" :why="(id) => pick.why(keyOf(id))" @toggle="pick.toggle(pickOf($event))" @only="only" @finish="finish" />
    <div v-else-if="roster.loading" class="lib-skel" aria-busy="true"><i /><i style="width:80%" /></div>
    <div v-else class="lib-state"><h3>这个战役还没有人物</h3><button type="button" class="trpg-btn" data-testid="pick-to-people" @click="toPeople">去人物页</button></div>
    <PickBar @finish="finish" />
  </div>
</template>
