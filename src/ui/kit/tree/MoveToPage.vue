<script setup lang="ts">
// 「移到…」「移到指定位置…」同一个小窗（稿 §5.8.7）：一串能选的去处，选一个，按 [移到这里]。去处由用它的那边列好；不能选的写着为什么。
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import Icon from '../Icon.vue'
import type { MoveAlso, MoveAnswer, MoveChoice } from './ask'

const props = defineProps<{ lead: string; choices: MoveChoice[]; go: string; start?: string; /** 多一个打勾的选项（地图：连同子地图）。 */ also?: MoveAlso; onAnswer: (v: MoveAnswer | null) => void }>()
const filter = ref(''), choice = ref<string | null>(props.start ?? null), name = ref(''), typed = ref(false), field = ref<HTMLInputElement | null>(null), also = ref(props.also?.on ?? false)
const shown = computed(() => { const q = filter.value.trim().toLowerCase(); return q ? props.choices.filter((c) => c.naming || c.label.toLowerCase().includes(q)) : props.choices })
const showAlso = computed(() => !!props.also && choice.value !== null && (props.also.when?.(choice.value) ?? true))
/** 一打开就选好的那一行滚到眼前。 */
const list = ref<HTMLElement | null>(null)
onMounted(() => { if (props.start) void nextTick(() => list.value?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: 'center' })) })
const naming = computed(() => props.choices.find((c) => c.key === choice.value)?.naming ?? null), bad = computed(() => naming.value?.check(name.value) ?? null)
watch(naming, (n) => { if (n) void nextTick(() => field.value?.focus()) })
function done(): void { typed.value = true; if (choice.value !== null && !bad.value) props.onAnswer({ key: choice.value, also: showAlso.value && also.value, ...(naming.value ? { name: name.value.trim() } : {}) }) }
</script>

<template>
  <form class="mn-form" data-testid="move-to" novalidate @submit.prevent="done">
    <p class="mn-form__lead">{{ lead }}</p>
    <input v-if="choices.length > 8" v-model="filter" class="trpg-input mn-form__filter" type="text" placeholder="搜名字…" aria-label="搜名字" data-autofocus data-testid="move-to-filter" autocomplete="off">
    <ul ref="list" class="mn-pick" role="radiogroup" :aria-label="lead" data-testid="move-to-list">
      <li v-for="c in shown" :key="c.key">
        <button type="button" class="mn-pick__row" role="radio" :aria-checked="choice === c.key" :disabled="c.here || !!c.why" :title="c.label" :style="c.depth ? { paddingLeft: `${8 + Math.min(c.depth, 5) * 14}px` } : undefined" :data-testid="`move-to-${c.key || 'top'}`" @click="choice = c.key">
          <i class="mn-pick__dot" aria-hidden="true" /><Icon v-if="c.icon" :name="c.icon" :size="16" /><span class="mn-pick__name">{{ c.label }}</span><em v-if="c.here || c.why" class="mn-pick__why">{{ c.here ? '现在在这里' : c.why }}</em>
        </button>
      </li>
      <li v-if="!shown.length" class="mn-pick__none">没有找到「{{ filter.trim() }}」</li>
    </ul>
    <div v-if="naming" class="trpg-field mn-form__newname">
      <input ref="field" v-model="name" class="trpg-input" type="text" maxlength="60" :placeholder="naming.hint" :aria-label="naming.hint" autocomplete="off" data-testid="move-to-name" @input="typed = true">
      <span v-if="bad && typed" class="trpg-field__err" role="alert"><Icon name="warning" :size="14" />{{ bad }}</span>
    </div>
    <label v-if="showAlso" class="mn-form__also"><input v-model="also" type="checkbox" data-testid="move-to-also"><span>{{ props.also!.label }}<small v-if="!also && props.also!.off">{{ props.also!.off }}</small></span></label>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="move-to-cancel" @click="onAnswer(null)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="choice === null || !!bad" data-testid="move-to-go">{{ go }}</button>
    </div>
  </form>
</template>
