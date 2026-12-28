<script setup lang="ts">
// 编辑窗口里的一组字段（P6-R）：按官方字段定义一层层摆出来；控件按字段种类选（数 / 开关 / 单选 / 多选 / 标签 / 文字 / 公式 / 正文）。
// 官方算出来、不存的字段不在这里改（编辑窗口顶上的“明细”里显示）。
import { computed } from 'vue'
import type { ShownField } from '../../rules/kernel/people'
import Icon from '../kit/Icon.vue'
import FieldControl from './FieldControl.vue'

defineOptions({ name: 'FieldTree' })
const props = defineProps<{ node: ShownField; depth?: number; readOnly?: boolean; names?: Record<string, string>; foldHints?: boolean; noSegment?: boolean; needIssues?: Record<string, string> }>()
/** 官方没给名字的分组（每个属性、每个技能）：按路径最后一段查调用方给的名字表。 */
const groupName = (n: ShownField): string | null => (n.label ? String(n.label) : props.names?.[n.path.split('.').pop() ?? ''] ?? null)

const hasEditable = (n: ShownField): boolean => n.children ? n.children.some(hasEditable) : !n.derived
const leaves = computed(() => (props.node.children ?? []).filter((c) => !c.children && !c.derived))
const groups = computed(() => (props.node.children ?? []).filter((c) => c.children && hasEditable(c)))
/** 有名字的分组默认收起（点组名展开）；整个窗口只有这一组时直接展开。属性值 = 六项一行一个、点开再展开（线框 p6-13b）。 */
const openByDefault = computed(() => !(props.depth ?? 0) && groups.value.length === 1 && !leaves.value.length)
const id = (path: string): string => `pf-${path.replace(/[^\w]/g, '-')}`
</script>

<template>
  <div class="pf-fields">
    <template v-for="n in leaves" :key="n.path">
      <div class="pf-row" :data-kind="n.kind" :data-path="n.path">
        <label class="pf-label" :for="id(n.path)">{{ n.label ?? n.path.split('.').pop() }}<small v-if="n.hint && !foldHints" class="pf-hint">{{ n.hint }}</small><details v-else-if="n.hint" class="pf-hintfold"><summary aria-label="说明" title="说明"><Icon name="info" :size="13" /></summary><small class="pf-hint" data-testid="pf-hint">{{ n.hint }}</small></details></label>
        <div class="pf-control"><FieldControl :id="id(n.path)" :node="n" :read-only="readOnly" :no-segment="noSegment" /><small v-if="needIssues?.[n.path]" class="pf-need-warn" data-testid="pf-need-warn">{{ needIssues[n.path] }}</small></div>
      </div>
    </template>
    <template v-for="grp in groups" :key="grp.path">
      <details v-if="groupName(grp)" class="pf-group" :open="openByDefault" :data-depth="depth ?? 0" :data-path="grp.path">
        <summary class="pf-group-title"><Icon name="caret-right" :size="12" />{{ groupName(grp) }}</summary>
        <FieldTree :node="grp" :depth="(depth ?? 0) + 1" :read-only="readOnly" :names="names" :fold-hints="foldHints" :no-segment="noSegment" :need-issues="needIssues" />
      </details>
      <section v-else class="pf-group" data-plain :data-depth="depth ?? 0">
        <FieldTree :node="grp" :depth="(depth ?? 0) + 1" :read-only="readOnly" :names="names" :fold-hints="foldHints" :no-segment="noSegment" :need-issues="needIssues" />
      </section>
    </template>
  </div>
</template>
