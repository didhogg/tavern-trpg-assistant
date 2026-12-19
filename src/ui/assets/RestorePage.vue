<script setup lang="ts">
// 恢复（设计 §R6.7 / §R8.3）：恢复默认分类…（列出被删 / 改名 / 挪位置的默认分类，可勾，默认全勾）、恢复内置图标…（找回已删除的 / 把改过名挪过位置的放回原处）。
//   只恢复分类本身 / 内置图标本身，素材不挪回去；撤销提示条 6 秒。
import { computed, onMounted, ref } from 'vue'
import type { CategoryNode } from '../../core/assets/registry/categories'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'

const props = defineProps<{ kind: 'categories' | 'builtin'; use: string; onDone?: () => void }>()
const svc = useAppStore().svc()
const modal = useModalStore()
const toast = useToastStore()
const err = ref('')
const busy = ref(false)
const loaded = ref(false)
interface Row { id: string; name: string; text: string; on: boolean }
const rows = ref<Row[]>([])
const sum = ref({ deleted: 0, edited: 0 })
const wantDeleted = ref(true)
const wantEdits = ref(true)
const label = (id: string | null, nodes: CategoryNode[]): string => nodes.find((n) => n.id === id)?.name ?? '顶层'
onMounted(async () => {
  if (props.kind === 'builtin') sum.value = await svc.assetOps.builtinSummary()
  else {
    const nodes = await svc.assetCatalog.categoryNodes(props.use)
    rows.value = svc.assetManager.restorable(nodes).map((r) => ({ id: r.id, name: r.name, on: true, text: r.reasons.map((x) => (x === 'deleted' ? '已删除' : x === 'renamed' ? `改名为「${r.nowName}」` : `移到了「${label(r.nowParent, nodes)}」下面`)).join('，') }))
  }
  loaded.value = true
})
const ok = computed(() => (props.kind === 'builtin' ? (wantDeleted.value && sum.value.deleted > 0) || (wantEdits.value && sum.value.edited > 0) : rows.value.some((r) => r.on)))
async function submit(): Promise<void> {
  if (busy.value || !ok.value) return
  busy.value = true; err.value = ''
  try {
    if (props.kind === 'builtin') {
      const undo = await svc.assetOps.restoreBuiltin({ deleted: wantDeleted.value, edits: wantEdits.value })
      toast.undoable('已恢复内置图标', () => svc.assetOps.undoBuiltin(undo))
    } else {
      const undo = await svc.assetManager.restoreDefaults(rows.value.filter((r) => r.on).map((r) => r.id))
      toast.undoable('已恢复默认分类', () => svc.assetManager.undo(undo))
    }
    props.onDone?.(); modal.done()
  } catch (e) { err.value = `没有恢复成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-three" data-testid="asset-restore">
    <div class="as-three__body">
      <p v-if="err" class="as-edit__error" role="alert">{{ err }}</p>
      <p v-if="!loaded" class="as-edit__hint">读取中…</p>
      <template v-else-if="kind === 'builtin'">
        <label class="as-check"><Checkbox v-model="wantDeleted" :disabled="!sum.deleted" data-testid="restore-deleted" /><span>找回已删除的内置图标<small>（{{ sum.deleted }} 个）</small></span></label>
        <label class="as-check"><Checkbox v-model="wantEdits" :disabled="!sum.edited" data-testid="restore-edits" /><span>把改过名、挪过位置的放回原处<small>（{{ sum.edited }} 个）</small></span></label>
        <p v-if="!sum.deleted && !sum.edited" class="as-edit__hint">内置图标都是原样，没有可恢复的。</p>
      </template>
      <template v-else>
        <p v-if="!rows.length" class="as-edit__hint">默认分类都是原样，没有可恢复的。</p>
        <label v-for="r in rows" :key="r.id" class="as-check"><Checkbox v-model="r.on" :data-testid="`restore-${r.id}`" /><span>{{ r.name }}<small>&emsp;{{ r.text }}</small></span></label>
        <p v-if="rows.length" class="as-edit__hint">只恢复分类本身，素材不会被挪回去。</p>
      </template>
    </div>
    <div class="as-three__foot">
      <button class="trpg-btn" type="button" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !ok" data-testid="asset-restore-ok" @click="submit">{{ kind === 'builtin' ? '恢复' : '恢复所选' }}</button>
    </div>
  </div>
</template>
