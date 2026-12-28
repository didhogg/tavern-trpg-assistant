<script setup lang="ts">
// 状态栏（P8-6A，页头与效果页同一个组件，以后棋子也用它）：生效中的状态、疾病、效果、专注，一个一格。
// 页头固定一行左右滑动（驾驶员 2026-12-28）；效果页 wrap = 换行全部列出。能去掉的带 ×，别的东西带来的带锁、点了看来源；几个来源的点开逐条处理。
import { locked, MANUAL, type ActiveRow, type StatusSource } from '../../core/status'
import Icon from '../kit/Icon.vue'
import MoreMenu from '../kit/MoreMenu.vue'
import ShellRail from './ShellRail.vue'
import NumIn from './table/NumIn.vue'

defineProps<{ rows: ActiveRow[]; readonly?: boolean; busy?: boolean; wrap?: boolean }>()
const emit = defineEmits<{ dismiss: [row: ActiveRow, source: StatusSource]; level: [row: ActiveRow, value: number]; see: [row: ActiveRow, source: StatusSource] }>()

const label = (row: ActiveRow): string => (row.kind === 'concentration' && row.name !== '专注' ? `专注：${row.name}` : row.name)
const only = (row: ActiveRow): StatusSource | null => (row.sources.length === 1 ? row.sources[0]! : null)
/** 只有一个来源、且不是手动加的：名字可以点开看来源。 */
const external = (s: StatusSource): boolean => s.label !== MANUAL
const menu = (row: ActiveRow) => row.sources.flatMap((s, i) => [
  ...(s.dismiss ? [{ key: `off:${i}`, label: `解除：${s.label}` }] : []),
  ...(external(s) ? [{ key: `see:${i}`, label: `看来源：${s.label}` }] : []),
])
function pick(row: ActiveRow, key: string): void {
  const [what, at] = key.split(':')
  const source = row.sources[Number(at)]
  if (!source) return
  if (what === 'off') emit('dismiss', row, source)
  else emit('see', row, source)
}
</script>

<template>
  <component :is="wrap ? 'div' : ShellRail" v-bind="wrap ? {} : { label: '状态', wheel: true }" class="ps-status" :data-wrap="wrap || undefined" data-testid="ps-shell-status">
    <span v-if="!rows.length" class="ps-shell-empty">无</span>
    <span v-for="row in rows" :key="row.key" class="ps-shell-effect" :data-kind="row.kind" :data-testid="`ps-status-${row.statusId ?? row.kind}`">
      <Icon v-if="row.kind === 'concentration'" name="sparkle" :size="13" />
      <Icon v-else-if="locked(row)" name="lock" :size="13" />
      <template v-if="row.sources.length > 1">
        <MoreMenu :label="`${row.name}的来源`" :text="`${label(row)}·${row.sources.length}处`" :items="menu(row)" testid="ps-status-sources" @select="pick(row, $event)" />
      </template>
      <template v-else>
        <button v-if="external(only(row)!)" type="button" class="ps-status-name" :title="`来源：${only(row)!.label}`" @click="emit('see', row, only(row)!)">{{ label(row) }}</button>
        <span v-else>{{ label(row) }}</span>
        <NumIn v-if="row.kind === 'level' && wrap" :value="row.level ?? 0" :min="0" :max="6" step :label="`${row.name}等级`" :disabled="readonly || busy" @set="(v: number) => emit('level', row, v)" />
        <b v-else-if="row.level !== null">{{ row.level }}</b>
        <small v-if="row.duration">{{ row.duration }}</small>
        <button v-if="only(row)!.dismiss && !readonly" class="trpg-icon-btn" type="button" :aria-label="`去掉${row.name}`" :aria-disabled="busy || undefined" data-testid="ps-status-x" @click="emit('dismiss', row, only(row)!)">
          <Icon name="x" :size="13" />
        </button>
      </template>
    </span>
    <template v-if="!wrap" #end><slot name="end" /></template>
  </component>
</template>
