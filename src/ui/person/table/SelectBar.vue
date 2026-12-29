<script setup lang="ts">
// 选择模式的批量操作条（背包页）：已选 N 件 · 装备 · 卸下 · ★收藏 · 放到容器… · 移到分组… · 删除 · 取消。
// 每个操作一次写、一次撤销（batch.ts）。
import { computed, markRaw } from 'vue'
import { usePersonStore } from '../../../stores/person'
import { useCampaignStore } from '../../../stores/campaign'
import { useModalStore } from '../../../stores/modal'
import Icon from '../../kit/Icon.vue'
import PlacePage from './PlacePage.vue'
import SectionPage from './SectionPage.vue'
import GivePage from '../GivePage.vue'
import { otherActors } from '../give-targets'
import { useBatch } from './batch'

const props = defineProps<{ selected: Set<string> }>()
const emit = defineEmits<{ cancel: [] }>()
const person = usePersonStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const batch = useBatch()
const ids = computed(() => [...props.selected].filter((id) => ((person.sheet?.items ?? []) as Array<{ id: string }>).some((i) => i.id === id)))
const others = computed(() => otherActors(((campaign.workspace?.data.kernel as { actors?: Array<{ id: string; adjustments?: Record<string, unknown> }> } | undefined)?.actors ?? []), person.id ?? '').length)
const off = computed(() => person.readOnly || !ids.value.length)
function place(): void { modal.open({ key: 'person-place:batch', title: `选中的 ${ids.value.length} 件放到哪个容器`, component: markRaw(PlacePage), props: { itemId: ids.value[0], itemIds: ids.value, name: '', current: null }, variant: 'dialog', width: 460, height: 380 }) }
function section(): void { modal.open({ key: 'person-section:batch', title: `选中的 ${ids.value.length} 件放进哪个分组`, component: markRaw(SectionPage), props: { itemId: ids.value[0], itemIds: ids.value, name: '', current: '' }, variant: 'dialog', width: 480, height: 360 }) }
function give(): void { modal.open({ key: 'person-give:batch', title: '交给…', component: markRaw(GivePage), props: { itemIds: ids.value, onDone: () => emit('cancel') }, variant: 'dialog', width: 560, height: 660 }) }
function remove(): void { void batch.remove(ids.value, () => emit('cancel')) }
</script>

<template>
  <div class="sel-bar" role="toolbar" aria-label="批量操作" data-testid="sel-bar">
    <b class="sel-count" data-testid="sel-count">已选 {{ ids.length }} 件</b>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="sel-equip" @click="batch.equip(ids, true)">装备</button>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="sel-unequip" @click="batch.equip(ids, false)">卸下</button>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="sel-fav" @click="batch.favorite(ids)"><Icon name="star" :size="14" />收藏</button>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="sel-place" @click="place">放到容器…</button>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off || !others" :title="others ? undefined : '战役里还没有别的人物'" data-testid="sel-give" @click="give">交给…</button>
    <button class="trpg-btn trpg-btn--small" type="button" :disabled="off" data-testid="sel-section" @click="section">移到分组…</button>
    <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="off" data-testid="sel-remove" @click="remove"><Icon name="trash" :size="14" />删除</button>
    <span class="pf-gap" />
    <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="sel-cancel" @click="emit('cancel')">取消</button>
  </div>
</template>
