<script setup lang="ts">
// 5e 地图模块的 [🎯检定] 气泡（骨架 §7.8.1；规划 §5b 笔记里嵌的检定属 5e）：技能检定 / 豁免 / DC → 作者写法
//   {@skillCheck 察觉 5} · {@savingThrow dex 3} · {@dc 15}。技能名、属性名照作者自己的表（小窗 checkOptions），点了交骰盘是 P7-12 现成的。
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useAppStore } from '../../../stores/app'
import SelectField from '../../kit/SelectField.vue'
import type { NoteInsertCtx } from '../notes/registry'

const props = defineProps<{ ctx: NoteInsertCtx }>()
const emit = defineEmits<{ done: [] }>()
const app = useAppStore()
const KINDS = [{ value: 'skillCheck', label: '技能检定' }, { value: 'savingThrow', label: '豁免' }, { value: 'dc', label: 'DC' }]
const kind = ref('skillCheck')
const opts = shallowRef<{ skills: string[]; abilities: { abv: string; name: string }[] } | null>(null)
const error = ref<string | null>(null)
const pick = ref<string>()
const num = ref(0)
onMounted(async () => {
  try { opts.value = await (await app.svc().backend.library.service.frameOf(props.ctx.codeSet)).call('checkOptions') as typeof opts.value } catch (e) { error.value = e instanceof Error ? e.message : String(e) }
})
const choices = computed(() => (kind.value === 'skillCheck' ? (opts.value?.skills ?? []).map((s) => ({ value: s, label: s })) : kind.value === 'savingThrow' ? (opts.value?.abilities ?? []).map((a) => ({ value: a.abv, label: a.name })) : []))
const shown = computed(() => (kind.value === 'skillCheck' ? `${pick.value ?? ''}检定` : `${opts.value?.abilities.find((a) => a.abv === pick.value)?.name ?? ''}豁免`))
function ok(): void {
  const n = Math.round(num.value || 0)
  if (kind.value === 'dc') props.ctx.insert(`{@dc ${n}}`)
  // 显示字照作者写法的第二段（{@savingThrow dex 3|敏捷豁免 +3}），不然作者只显示「dex 3」
  else if (pick.value) props.ctx.insert(`{@${kind.value} ${pick.value} ${n}|${shown.value} ${n >= 0 ? '+' : ''}${n}}`)
  else return
  emit('done')
}
</script>

<template>
  <form class="map-note-bubble" data-testid="note-check-bubble" @submit.prevent="ok">
    <SelectField v-model="kind" :options="KINDS" label="检定种类" data-testid="note-check-kind" @update:model-value="pick = undefined" />
    <SelectField v-if="kind !== 'dc'" v-model="pick" :options="choices" :label="kind === 'skillCheck' ? '技能' : '属性'" :placeholder="kind === 'skillCheck' ? '选技能' : '选属性'" data-testid="note-check-pick" />
    <label>{{ kind === 'dc' ? 'DC' : '加值' }}<input v-model.number="num" class="map-input" type="number" step="1" :aria-label="kind === 'dc' ? 'DC' : '加值'" data-testid="note-check-num"></label>
    <p v-if="error" class="trpg-field__err">{{ error }}</p>
    <div class="lib-inline"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="submit" :disabled="kind !== 'dc' && !pick" data-testid="note-check-ok">插入</button><button class="trpg-btn trpg-btn--small" type="button" @click="emit('done')">取消</button></div>
  </form>
</template>
