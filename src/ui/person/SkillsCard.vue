<script setup lang="ts">
// 技能卡（属性页和左侧栏共用一个组件，驾驶员 12-06）：标题 · ▿ 筛选（按属性、只看有熟练的；不持久记忆）· 搜索 · 全部用回自动 · ✎ 技能一览；
// 表头（加值 / 被动）和下面每行用同一套列宽；改过的技能行齿轮右边有 ↺ 用回自动（后端记的「自动给的原样」，sheet.autoValues）。
// 属性页 = 带框的卡片，侧栏 = 紧凑（compact，搜索框另起一行）。筛选和搜索只是显示过滤，不碰数据。
import { computed, inject, ref } from 'vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import SkillList from './SkillList.vue'
import { openSkillTable } from './edit-open'
import { named, skills } from './view'

const props = defineProps<{ compact?: boolean; testid?: string; listTestid?: string }>()
const person = usePersonStore()
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)
const ro = computed(() => person.readOnly)
const all = computed(() => (person.sheet ? skills(person.sheet) : []))
const query = ref('')
/** 筛选：点一下就生效，三类互斥——全部 / 只看熟练项 / 某个属性（不持久记忆）。 */
const mode = ref<string>('all')
const open = ref(false)
const abilities = computed(() => Object.keys(person.glossary?.tables.abilities ?? {}).map((key) => ({ key, label: named(person.glossary, 'abilities', key) })))
const options = computed(() => [{ key: 'all', label: '全部' }, { key: 'prof', label: '只看熟练项' }, ...abilities.value])
const modeLabel = computed(() => options.value.find((o) => o.key === mode.value)?.label ?? '')
const shown = computed(() => {
  const q = query.value.trim().toLowerCase()
  return all.value.filter((k) => (mode.value === 'all' || (mode.value === 'prof' ? k.proficient > 0 : k.baseAbility === mode.value)) && (!q || k.label.toLowerCase().includes(q)))
})
const choose = (key: string): void => { mode.value = key; open.value = false }
const clear = (): void => { mode.value = 'all'; query.value = '' }

const auto = computed(() => (person.sheet?.autoValues ?? {}) as Record<string, { v?: unknown }>)
const autoPaths = computed(() => Object.keys(auto.value).filter((p) => p.startsWith('system.skills.')))
const revertOne = (key: string): void => { void person.revert(`${all.value.find((k) => k.key === key)?.label ?? key}用回自动`, autoPaths.value.filter((p) => p.startsWith(`system.skills.${key}.`))) }
const revertAll = (): void => { void person.revert('全部技能用回自动', autoPaths.value) }
</script>

<template>
  <section class="sk" :class="{ 'ps-card': !props.compact }" :data-compact="props.compact || undefined" :data-testid="testid">
    <header class="sk-head">
      <h3>技能</h3>
      <PopoverRoot v-model:open="open">
        <PopoverTrigger class="sk-filter" :data-on="mode !== 'all' || undefined" :aria-label="`筛选技能（现在：${modeLabel}）`" :title="`筛选技能（现在：${modeLabel}）`" data-testid="sk-filter"><Icon name="caret-down" :size="12" /><b v-if="mode !== 'all'">{{ modeLabel }}</b></PopoverTrigger>
        <PopoverPortal :to="portalTarget">
          <PopoverContent class="trpg-popover sk-pop" align="start" :side-offset="6" :collision-padding="8" data-testid="sk-pop" @open-auto-focus.prevent>
            <template v-for="(o, i) in options" :key="o.key">
              <button class="sk-opt" type="button" :aria-pressed="mode === o.key" :data-testid="`sk-opt-${o.key}`" @click="choose(o.key)"><Icon v-if="mode === o.key" name="check" :size="14" /><span v-else class="sk-opt-gap" />{{ o.label }}</button>
              <hr v-if="i === 1" class="sk-pop-sep" aria-hidden="true">
            </template>
          </PopoverContent>
        </PopoverPortal>
      </PopoverRoot>
      <span class="sk-search">
        <Icon name="magnifying-glass" :size="14" />
        <input v-model="query" class="trpg-input" type="search" placeholder="搜技能" aria-label="搜技能" data-testid="sk-search">
        <button v-if="query" class="trpg-icon-btn" type="button" aria-label="清除搜索" @click="query = ''"><Icon name="x" :size="12" /></button>
      </span>
      <span class="sk-head-gap" />
      <button v-if="autoPaths.length" class="trpg-icon-btn sk-revert" type="button" :disabled="ro" aria-label="全部技能用回自动" title="把改过的技能全部用回自动" data-testid="sk-revert-all" @click="revertAll"><Icon name="arrow-counter-clockwise" :size="16" /></button>
      <button v-if="props.compact" class="trpg-icon-btn" type="button" aria-label="技能一览（改全部技能）" :disabled="ro" data-testid="sk-table-edit" @click="openSkillTable"><Icon name="pencil-simple" :size="14" /></button>
      <button v-else class="ps-pen" type="button" aria-label="技能一览（改全部技能）" :disabled="ro" data-testid="sk-table-edit" @click="openSkillTable"><Icon name="pencil-simple" :size="14" /></button>
    </header>
    <p v-if="!all.length" class="ps-drawer-note">没有列出的技能。</p>
    <template v-else>
      <div class="sk-cols" aria-hidden="true"><span /><span>属性</span><span>技能</span><span>加值</span><span>被动</span><span /></div>
      <SkillList v-if="shown.length" :rows="shown" kind="skills" :testid="listTestid" :auto="auto" @revert="revertOne" />
      <p v-else class="ps-drawer-note" data-testid="sk-empty">没有符合的技能。<button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="clear">清除筛选</button></p>
    </template>
  </section>
</template>
