<script setup lang="ts">
// 详情页顶栏的人物切换（驾驶员 2026-12-05 定，取代原来「改分类」的下拉）：按钮写当前人物所在的分类（队伍 / NPC / 敌人），
// 点开是这一类里的人物列表，一次看 5 个、往下滑看更多；点谁就切到谁。改分类放在「⋯ 更多」里（移到 xx）。
import { computed, inject, nextTick } from 'vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { usePersonStore } from '../../stores/person'
import { CATEGORIES, categoryOf, useRosterStore } from '../../stores/roster'
import Icon from '../kit/Icon.vue'

const person = usePersonStore()
const roster = useRosterStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const category = computed(() => (person.row ? categoryOf(person.row) : null))
const label = computed(() => CATEGORIES.find((c) => c.id === category.value)?.label ?? '')
const peers = computed(() => (category.value ? roster.peersOf(category.value) : []))
const summary = (r: (typeof peers.value)[number]): string => [r.classes.map((c) => c.name).join('/'), r.race].filter(Boolean).join(' · ')
/** 打开时把当前这位滚到可见处（名单长了不用自己找）。 */
function onOpen(open: boolean): void {
  if (!open) return
  void nextTick(() => setTimeout(() => document.querySelector('.ps-switch [data-current]')?.scrollIntoView({ block: 'nearest' }), 0))
}
const pick = (id: string): void => { if (id !== person.id) person.open(id) }
</script>

<template>
  <DropdownMenuRoot v-if="category" @update:open="onOpen">
    <DropdownMenuTrigger class="trpg-btn trpg-btn--small trpg-btn--quiet" data-testid="ps-switch" :aria-label="`切换${label}里的人物`">
      {{ label }}<small class="ps-switch-count">{{ peers.length }}</small><Icon name="caret-down" :size="14" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown ps-switch" align="start" :side-offset="4" :collision-padding="8" data-testid="ps-switch-list">
        <DropdownMenuItem v-for="r in peers" :key="r.id" class="trpg-dropdown__item" :data-current="r.id === person.id || undefined" :data-testid="`ps-switch-${r.id}`" @select="pick(r.id)">
          <span class="ps-switch-name">{{ r.name }}<small v-if="summary(r)">{{ summary(r) }}</small></span>
          <Icon v-if="r.id === person.id" name="check" :size="14" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
