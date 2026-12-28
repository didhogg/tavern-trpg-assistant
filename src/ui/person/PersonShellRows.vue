<script setup lang="ts">
import { computed } from 'vue'
import type { SpellSlot } from '../../rules/kernel/frame/shell-rows'
import type { Displayed } from '../../rules/kernel/shown'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import ShellRail from './ShellRail.vue'
import SpellSlotPips from './SpellSlotPips.vue'
import StatusBar from './StatusBar.vue'
import { openStatusPicker } from './status-open'
import { useStatusRows } from './use-status-rows'

const person = usePersonStore()
const slots = computed<Displayed<SpellSlot>[]>(() => person.sheet?.shellRows?.slots ?? [])
const status = useStatusRows()
const add = (): void => { if (person.id) openStatusPicker(person.id) }
</script>

<template>
  <div class="ps-shell-rows">
    <StatusBar :rows="status.rows.value" :readonly="person.readOnly" :busy="status.busy.value" :about="status.about" :can-see="status.canSee" @dismiss="status.dismiss" @level="status.level" @see="status.see">
      <template #end>
        <button
          v-if="!person.readOnly" class="trpg-icon-btn ps-shell-add" type="button" aria-label="添加状态与效果" title="添加状态与效果"
          :disabled="!person.glossary" data-testid="ps-shell-add-status" @click="add">
          <Icon name="plus" :size="16" />
        </button>
      </template>
    </StatusBar>
    <ShellRail label="法术位" data-testid="ps-shell-slots">
      <span v-if="!slots.length" class="ps-shell-empty">无</span>
      <SpellSlotPips v-for="slot in slots" :key="slot.key" :pool="slot" compact />
    </ShellRail>
  </div>
</template>
