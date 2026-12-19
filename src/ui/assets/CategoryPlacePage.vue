<script setup lang="ts">
// 整理位置的两个小窗（设计 §R6.4）：移到指定位置…（列同层全部同级：放在最前 / 放在「X」之后）、改上级…（只列同一用途的分类，首项「放在顶层」，自己和子孙灰显）。
import { computed, ref } from 'vue'
import { descendantsOf, type CategoryNode } from '../../core/assets/registry/categories'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'

const props = defineProps<{ mode: 'position' | 'parent'; use: string; node: CategoryNode; nodes: CategoryNode[]; onDone?: () => void }>()
const svc = useAppStore().svc()
const modal = useModalStore()
const toast = useToastStore()
const err = ref('')
const busy = ref(false)
const sibs = computed(() => props.nodes.filter((x) => x.parent === props.node.parent && !x.hidden && x.id !== props.node.id).sort((a, b) => a.order - b.order))
/** 位置选项：值 = 放在这个同级之前（null = 放最后）。「放在最前」= 放在第一个同级之前。 */
const posOptions = computed(() => [{ value: sibs.value[0]?.id ?? '__end', label: '放在最前' }, ...sibs.value.map((s, i) => ({ value: sibs.value[i + 1]?.id ?? '__end', label: `放在「${s.name}」之后` }))])
const pos = ref<string>('')
const banned = computed(() => new Set([props.node.id, ...descendantsOf(props.nodes, props.node.id)]))
const flat = computed(() => {
  const out: Array<{ n: CategoryNode; depth: number }> = []
  const walk = (p: string | null, d: number): void => { for (const n of props.nodes.filter((x) => x.parent === p && !x.hidden).sort((a, b) => a.order - b.order)) { out.push({ n, depth: d }); walk(n.id, d + 1) } }
  walk(null, 0)
  return out
})
const parent = ref<string | null | undefined>(undefined)
const ok = computed(() => (props.mode === 'position' ? !!pos.value : parent.value !== undefined && parent.value !== props.node.parent))
async function submit(): Promise<void> {
  if (busy.value || !ok.value) return
  busy.value = true; err.value = ''
  try {
    const undo = props.mode === 'position'
      ? await svc.assetManager.placeCategory(props.use, props.node, { parent: props.node.parent, before: pos.value === '__end' ? null : pos.value }, props.nodes)
      : await svc.assetManager.placeCategory(props.use, props.node, { parent: parent.value ?? null }, props.nodes)
    if (undo) toast.undoable(`已移动「${props.node.name}」`, () => svc.assetManager.undo(undo))
    props.onDone?.()
    modal.done()
  } catch (e) { err.value = `没有移动成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-three" data-testid="asset-cat-place">
    <div class="as-three__body">
      <p v-if="err" class="as-edit__error" role="alert">{{ err }}</p>
      <fieldset v-if="mode === 'position'" class="as-radios"><legend>把「{{ node.name }}」</legend>
        <label v-for="o in posOptions" :key="o.value"><input v-model="pos" type="radio" name="pos" :value="o.value"><span>{{ o.label }}</span></label>
      </fieldset>
      <fieldset v-else class="as-radios"><legend>把「{{ node.name }}」放进</legend>
        <label><input v-model="parent" type="radio" name="par" :value="null"><span>放在顶层</span></label>
        <label v-for="r in flat" :key="r.n.id" :class="{ 'is-off': banned.has(r.n.id) }" :style="{ paddingLeft: `${Math.min(r.depth, 4) * 14}px` }"><input v-model="parent" type="radio" name="par" :value="r.n.id" :disabled="banned.has(r.n.id)"><span>{{ r.n.name }}<small v-if="banned.has(r.n.id)">&emsp;不能放进自己里面</small></span></label>
      </fieldset>
    </div>
    <div class="as-three__foot">
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !ok" data-testid="asset-cat-place-ok" @click="submit">移到这里</button>
    </div>
  </div>
</template>
