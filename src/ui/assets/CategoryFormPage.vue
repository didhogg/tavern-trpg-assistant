<script setup lang="ts">
// 新建分类 / 改名（设计 §R6.2 / §R6.3）：左栏 [＋]、分类 [⋯] 的「新建子分类… / 改名…」、选分类下拉底部「＋ 新建分类…」共用。
//   名字必填、去首尾空格、≤60 字、同一层不重名；写失败窗口不关、顶部红字，再点就是重试（不做两遍）。三段固定骨架：标题 / 正文自己滚 / 底部双键。
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { useDef, type UseId } from '../../core/assets/registry/uses'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Segmented from '../kit/Segmented.vue'
import CategoryPicker from './CategoryPicker.vue'

const props = defineProps<{
  mode: 'new' | 'rename'
  /** 新建：可选的用途（全部页签且不在具体用途里才有多个，要让用户选）；只有一个就不显示。 */
  uses: UseId[]
  use: UseId
  /** 新建：放在哪（null = 顶层）。 */
  parent?: string | null
  /** 改名：要改的分类。 */
  node?: CategoryNode
  onDone?: (r: { id: string }) => void
}>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const use = ref<UseId>(props.use)
const name = ref(props.node?.name ?? '')
const parent = ref<string | null>(props.parent ?? null)
const nodes = shallowRef<CategoryNode[]>([])
const err = ref('')
const busy = ref(false)
async function load(): Promise<void> { nodes.value = await svc.assetCatalog.categoryNodes(use.value) }
onMounted(load)
watch(use, async () => { parent.value = null; await load() })
const dup = computed(() => {
  const n = name.value.trim().toLowerCase()
  if (!n) return ''
  const same = nodes.value.some((x) => !x.hidden && x.id !== props.node?.id && x.parent === (props.mode === 'rename' ? props.node?.parent ?? null : parent.value) && x.name.toLowerCase() === n)
  return same ? `这一层已经有「${name.value.trim()}」了` : ''
})
const canRestoreName = computed(() => props.mode === 'rename' && !!props.node?.def && props.node.def.name !== props.node.name)
async function submit(): Promise<void> {
  if (busy.value || !name.value.trim() || dup.value) return
  busy.value = true; err.value = ''
  try {
    if (props.mode === 'new') {
      const r = await svc.assetManager.createCategory(use.value, parent.value, name.value, nodes.value)
      toast.undoable(`已新建「${name.value.trim()}」`, () => svc.assetManager.undo(r.undo))
      props.onDone?.({ id: r.id })
    } else {
      const undo = await svc.assetManager.renameCategory(use.value, props.node!, name.value, nodes.value)
      toast.undoable('已改名', () => svc.assetManager.undo(undo))
      props.onDone?.({ id: props.node!.id })
    }
    modal.done()
  } catch (e) { err.value = `没有${props.mode === 'new' ? '新建' : '改'}成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
async function restoreName(): Promise<void> {
  if (busy.value || !props.node) return
  busy.value = true; err.value = ''
  try {
    const undo = await svc.assetManager.restoreName(use.value, props.node, nodes.value)
    toast.undoable('已恢复原名', () => svc.assetManager.undo(undo))
    props.onDone?.({ id: props.node.id }); modal.done()
  } catch (e) { err.value = `没有恢复成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-three" data-testid="asset-cat-form">
    <div class="as-three__body">
      <p v-if="err" class="as-edit__error" role="alert" data-testid="asset-cat-error">{{ err }}</p>
      <div v-if="mode === 'new' && uses.length > 1" class="as-field"><span>所属用途</span><Segmented v-model="use" label="所属用途" :options="uses.map((u) => ({ value: u, label: useDef(u)?.label ?? u }))" /></div>
      <label class="as-field"><span>分类名称</span><input v-model="name" type="text" maxlength="60" data-autofocus data-testid="asset-cat-name" @keydown.enter="submit"></label>
      <p v-if="dup" class="as-edit__error" role="alert" data-testid="asset-cat-dup">{{ dup }}</p>
      <div v-if="mode === 'new'" class="as-field"><span>放在哪</span><CategoryPicker v-model="parent" :nodes="nodes" label="放在哪" testid="asset-cat-parent" /></div>
      <button v-if="canRestoreName" class="trpg-btn trpg-btn--small" type="button" data-testid="asset-cat-restorename" @click="restoreName">恢复原名「{{ node!.def!.name }}」</button>
    </div>
    <div class="as-three__foot">
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !name.trim() || !!dup" data-testid="asset-cat-ok" @click="submit">{{ mode === 'new' ? '新建' : '确定' }}</button>
    </div>
  </div>
</template>
