<script setup lang="ts">
// 属性 / 技能 / 专注设置窗口的标题栏右侧（驾驶员 12-06）：撤销 · 重做 · 用回自动（这一块里手改过的字段全部回到自动给的原样，没改过就不出现）。
// 作为 ModalPage.header 放进窗口标题栏，拿到的是页面的 props（target 或 skillKey）。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ target?: { path: string }; skillKey?: string; title?: string; label?: string; sections?: Array<{ paths?: string[] }> }>()
const person = usePersonStore()
const prefix = computed(() => props.target?.path ?? (props.skillKey ? `system.skills.${props.skillKey}` : ''))
/** 窗口只摆了几个分组（如豁免卡的小齿轮只有「豁免组」）时，「用回自动」只管摆出来的这些字段。 */
const shown = computed(() => (props.sections ?? []).flatMap((s) => s.paths ?? []).map((x) => `${prefix.value}.${x}`))
const paths = computed(() => Object.keys((person.sheet?.autoValues ?? {}) as Record<string, unknown>).filter((p) => prefix.value && (p === prefix.value || p.startsWith(`${prefix.value}.`)) && (!props.sections || shown.value.includes(p))))
const name = computed(() => props.title ?? props.label ?? '这一项')
</script>

<template>
  <span class="fh" data-testid="fields-header">
    <button v-if="paths.length" class="trpg-btn trpg-btn--small trpg-btn--quiet fh-revert" type="button" :disabled="person.readOnly" title="这一块手改过的全部回到自动给的原样" data-testid="fields-revert-all" @click="person.revert(`${name}用回自动`, paths)"><Icon name="arrow-counter-clockwise" :size="14" />用回自动</button>
    <button class="trpg-icon-btn" type="button" aria-label="撤销" title="撤销" :disabled="person.readOnly" data-testid="fields-undo" @click="person.undo()"><Icon name="arrow-counter-clockwise" :size="18" /></button>
    <button class="trpg-icon-btn" type="button" aria-label="重做" title="重做" :disabled="person.readOnly || !person.canRedo" data-testid="fields-redo" @click="person.redo()"><Icon name="arrow-clockwise" :size="18" /></button>
  </span>
</template>
