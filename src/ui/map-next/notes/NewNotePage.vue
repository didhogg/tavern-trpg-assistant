<script setup lang="ts">
// 新建笔记（P8-5E 设计 E02.4 / E06）：一页小窗，名字 + 起稿方式（空白或七种示例）。取消 = 零写入；创建 = 一次提交（新建 + 可选挂接），然后直接进编辑态。
import { computed, ref } from 'vue'
import SelectField from '../../kit/SelectField.vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { NOTE_TEMPLATES } from '../../../core/map/note-templates'
import type { HolderRef } from '../../../core/map/refs'
import { openNote } from './open'

const props = defineProps<{ holder?: HolderRef; folder?: string | null; name?: string }>()
const map = useMapStore()
const modal = useModalStore()
const name = ref(props.name ?? '')
const BLANK = '__blank__'
const tpl = ref(BLANK)
const busy = ref(false)
const failure = ref('')
const options = computed(() => [{ value: BLANK, label: '空白，直接开始写' }, ...NOTE_TEMPLATES.map((t) => ({ value: t.id, label: `示例：${t.label}（${t.hint}）` }))])
async function create(): Promise<void> {
  if (busy.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try {
    const t = NOTE_TEMPLATES.find((x) => x.id === tpl.value)
    const id = await map.createNote({ name: name.value, folder: props.folder ?? null, ...(props.holder ? { holder: props.holder } : {}), ...(t ? { entries: t.entries() } : {}) })
    modal.done()
    openNote({ note: id, edit: true })
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="nt-new" data-testid="note-new" @submit.prevent="create">
    <label class="nt-new__row"><span>名字</span><input v-model="name" type="text" maxlength="80" placeholder="新笔记（可以以后再改）" aria-label="笔记名字" data-testid="note-new-name" autofocus /></label>
    <label class="nt-new__row"><span>起稿</span><SelectField v-model="tpl" label="起稿方式" :options="options" data-testid="note-new-template" /></label>
    <p v-if="failure" class="nt-dlg__fail" role="alert" data-testid="note-new-failure">{{ failure }}</p>
    <div class="nt-new__acts"><button class="trpg-btn" type="button" data-testid="note-new-cancel" @click="modal.done()">取消</button><button class="trpg-btn trpg-btn--primary" type="submit" :disabled="busy || map.readOnly" data-testid="note-new-create">创建</button></div>
  </form>
</template>
