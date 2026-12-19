<script setup lang="ts">
// 移到分类（设计 §R7.5 多选条 / 卡片 [⋯]）：选这个用途下的一个分类（可以当场新建）。内置图标和我加的素材一起移，走同一个写入口；成功后 6 秒可撤销。
import { markRaw, onMounted, ref, shallowRef, watch } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { useDef, type UseId } from '../../core/assets/registry/uses'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Segmented from '../kit/Segmented.vue'
import CategoryFormPage from './CategoryFormPage.vue'
import CategoryPicker from './CategoryPicker.vue'

const props = defineProps<{ ids: string[]; uses: UseId[]; use?: UseId; onDone?: (moved: number) => void }>()
const svc = useAppStore().svc()
const modal = useModalStore()
const toast = useToastStore()
const use = ref<UseId>(props.use && props.uses.includes(props.use) ? props.use : props.uses[0]!)
const cat = ref<string | null>(null)
const nodes = shallowRef<CategoryNode[]>([])
const err = ref('')
const busy = ref(false)
const load = async (): Promise<void> => { nodes.value = await svc.assetCatalog.categoryNodes(use.value) }
onMounted(load)
watch(use, async () => { cat.value = null; await load() })
function create(): void {
  modal.push({ key: `asset-cat-new:${use.value}`, title: '新建分类', component: markRaw(CategoryFormPage), variant: 'dialog', width: 460, height: 420, props: { mode: 'new', uses: [use.value], use: use.value, onDone: async (r: { id: string }) => { await load(); cat.value = r.id } } })
}
async function submit(): Promise<void> {
  if (busy.value) return
  busy.value = true; err.value = ''
  try {
    const r = await svc.assetTargets.move(props.ids, use.value, cat.value)
    if ('error' in r) throw new Error(r.error)
    if (r.changed) toast.undoable(`已移动 ${r.changed} 个素材`, async () => { await svc.assetManager.undo(r.undo); props.onDone?.(0) })
    else if (r.skipped.length) toast.error(r.skipped[0]!.why)
    props.onDone?.(r.changed); modal.done()
  } catch (e) { err.value = `没有移动成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-three" data-testid="asset-move">
    <div class="as-three__body">
      <p v-if="err" class="as-edit__error" role="alert" data-testid="asset-move-error">{{ err }}</p>
      <p>把 {{ ids.length }} 个素材移到：</p>
      <div v-if="uses.length > 1" class="as-field"><span>用途</span><Segmented v-model="use" label="用途" :options="uses.map((u) => ({ value: u, label: useDef(u)?.label ?? u }))" /></div>
      <div class="as-field"><span>分类</span><CategoryPicker v-model="cat" :nodes="nodes" can-create testid="asset-move-cat" @create="create" /></div>
    </div>
    <div class="as-three__foot">
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="asset-move-ok" @click="submit">移到这里</button>
    </div>
  </div>
</template>
