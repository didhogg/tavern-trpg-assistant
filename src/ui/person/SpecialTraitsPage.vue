<script setup lang="ts">
// 特殊特质（照官方特殊特质页 / Tidy5e）：三栏——特性 · 种族特质 · 全局调整值，全部由后端按官方 characterFlags 与官方全局加值字段给；
// 卡头两个按钮各开相应的栏（only = flags 开前两栏，bonuses 只开全局调整值），改的是同一批官方字段，保存一次 = 一条撤销。
// 种族 / 专长 / 职业带来的项（后端 granted）显示成「开着、锁住」并写明来自哪件东西：要关得把那件东西取下，不是在这里拨开关。
import { computed, onMounted, reactive, ref } from 'vue'
import type { SpecialTraits } from '../../rules/kernel/people'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import SelectField from '../kit/SelectField.vue'
import Switch from '../kit/Switch.vue'
import AdjustInput from './AdjustInput.vue'

const props = defineProps<{ only?: 'flags' | 'bonuses' }>()
type Field = SpecialTraits['sections'][number]['fields'][number]
const person = usePersonStore()
const modal = useModalStore()
const info = ref<SpecialTraits | null>(null)
const draft = reactive<Record<string, unknown>>({})
const original: Record<string, unknown> = {}
const busy = ref(false)
const sections = computed(() => (info.value?.sections ?? []).filter((sec) => !props.only || sec.group === props.only))
const grantedBy = (f: Field): string => [...new Set(f.granted.map((g) => g.origin ?? g.name ?? '').filter(Boolean))].join('、')
onMounted(async () => {
  info.value = await person.specialTraits()
  for (const sec of info.value?.sections ?? []) for (const f of sec.fields) {
    const v = f.type === 'boolean' ? !!f.value : f.value ?? ''
    draft[f.path] = f.type === 'number' || f.choices ? String(v) : v
    original[f.path] = draft[f.path]
  }
})
async function save(): Promise<void> {
  if (!info.value || busy.value) return
  const edits: SheetEdit[] = []
  for (const sec of sections.value) for (const f of sec.fields) {
    const v = draft[f.path]
    if (v === original[f.path]) continue
    if (f.type === 'boolean') edits.push(v ? { kind: 'set', path: f.path, value: true } : { kind: 'set', path: f.path, remove: true })
    else if (v === '' || v === null) edits.push({ kind: 'set', path: f.path, remove: true })
    else edits.push({ kind: 'set', path: f.path, value: f.type === 'number' ? Number(v) : v })
  }
  if (!edits.length) { modal.done(); return }
  busy.value = true
  try { if (await person.edit('改了特殊特质', edits)) modal.done() } finally { busy.value = false }
}
</script>

<template>
  <form class="pf st" data-testid="special-traits" :data-only="only ?? 'all'" @submit.prevent="save">
    <div v-if="!info" class="pf-body"><div class="lib-skel" aria-busy="true"><i /><i style="width:80%" /><i style="width:60%" /></div></div>
    <div v-else class="pf-body">
      <section v-for="sec in sections" :key="sec.label" class="pf-card" :data-group="sec.group">
        <h4>{{ sec.label }}</h4>
        <div class="st-list">
          <div v-for="f in sec.fields" :key="f.key" class="st-row" :data-kind="f.type" :data-granted="f.granted.length ? '' : undefined" :data-path="f.path">
            <div class="st-main">
              <span class="st-name">{{ f.name }}</span>
              <span class="st-control">
                <Switch v-if="f.type === 'boolean'" :model-value="f.granted.length ? true : (draft[f.path] as boolean)" :label="f.name" :disabled="person.readOnly || !!f.granted.length" @update:model-value="draft[f.path] = $event" />
                <SelectField v-else-if="f.choices" v-model="draft[f.path] as string" :label="f.name" :options="[{ value: '', label: '—' }, ...f.choices]" :disabled="person.readOnly" />
                <AdjustInput v-else-if="f.type === 'formula'" v-model="draft[f.path] as string" :label="f.name" :disabled="person.readOnly" />
                <input v-else-if="f.type === 'number'" v-model="draft[f.path]" class="trpg-input pf-num" inputmode="numeric" :placeholder="f.placeholder === null ? undefined : String(f.placeholder)" :aria-label="f.name" :disabled="person.readOnly">
                <input v-else v-model="draft[f.path]" class="trpg-input" :aria-label="f.name" :disabled="person.readOnly">
              </span>
            </div>
            <small v-if="f.hint" class="st-hint">{{ f.hint }}</small>
            <small v-if="f.granted.length" class="st-grant" data-testid="st-grant">由「{{ grantedBy(f) }}」带来{{ f.type === 'boolean' ? '，要关掉得把它取下' : '' }}</small>
          </div>
        </div>
      </section>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="person.readOnly || busy || !info" data-testid="special-save">保存</button>
    </div>
  </form>
</template>
