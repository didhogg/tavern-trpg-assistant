<script setup lang="ts">
// 行内药丸（骨架 §7.8.1 / §7.8.5）：一个 {@…} 标签原文，不可拆。
//   不编辑：交库的行内渲染（地图链接跳过去、骰子 / 检定交骰盘、库条目开阅读页），前面带单色图标；
//   编辑：显示字 + 尾巴 [×] 一键删掉整枚（不留半截源码）。
import { mapContentSystem } from "../../systems"
import { computed, inject, ref } from 'vue'
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'
import { splitInline, tagLabel } from '../../../../library/inline-text'
import Icon from '../../../kit/Icon.vue'
import InlineText from '../../../libview/InlineText.vue'
import { inlineHookHit } from '../../../libview/inline-hooks'
import { pillIcon } from '../registry'
import { NOTE_EDITING } from './keys'

const props = defineProps(nodeViewProps)
const editing = inject(NOTE_EDITING, ref(false))
const raw = computed(() => String(props.node.attrs.raw ?? ''))
const seg = computed(() => { const s = splitInline(raw.value)[0]; return s?.kind === 'tag' ? s : null })
const icon = computed(() => (seg.value ? pillIcon(seg.value.tag, seg.value.content) : null))
const label = computed(() => (seg.value ? inlineHookHit(seg.value.tag, seg.value.content)?.label ?? tagLabel(seg.value.content, seg.value.tag) : raw.value))
const system = computed(()=>mapContentSystem(seg.value?.tag))
</script>

<template>
  <NodeViewWrapper :title="system?.title" :data-foreign="system?.ro" as="span" class="map-pill" :class="{ 'is-editing': editing, 'is-selected': selected }" data-testid="note-pill" :data-raw="raw">
    <Icon v-if="icon" :name="icon" :size="12" class="map-pill__icon" />
    <small v-if="system">{{ system.label }}</small>
    <span v-if="system?.ro">{{ label }} · {{ system.title }}</span>
    <template v-else-if="editing">
      <span class="map-pill__label">{{ label }}</span>
      <button class="map-pill__x" type="button" :aria-label="`删掉「${label}」`" contenteditable="false" data-testid="note-pill-x" @mousedown.prevent @click.stop="deleteNode()">×</button>
    </template>
    <InlineText v-else :text="raw" code-set="cn" />
  </NodeViewWrapper>
</template>
