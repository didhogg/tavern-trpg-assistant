<script setup lang="ts">
// 删除职业 / 子职业 / 种族 / 背景前的预览：只算不存（people.removePreview），确认后才走 people.remove。
// 删除子职业会留下“待选”；删除职业会连子职业一起走。所有名字都走人物页统一的显示出口。
import { computed, onMounted, ref } from 'vue'
import LossList from '../map-next/LossList.vue'
import { useModalStore } from '../../stores/modal'
import { usePersonStore } from '../../stores/person'

const props = defineProps<{ itemId: string; name: string; type: string; embedded?: boolean }>()
const emit = defineEmits<{ back: []; done: [] }>()
const person = usePersonStore()
const modal = useModalStore()
type Preview = Awaited<ReturnType<typeof person.removePreview>>
const preview = ref<Preview>(null)
/** 删掉的这几件上面的笔记、关联。 */
const withNotes = ref(false)
const what = computed(() => ({ refs: [props.itemId, ...(preview.value?.removed.map((x) => x.id) ?? [])].map((item) => ({ kind: 'item' as const, actor: person.id ?? '', item })) }))
const loading = ref(true)
onMounted(async () => {
  preview.value = await person.removePreview(props.itemId)
  loading.value = false
})
function cancel(): void {
  if (props.embedded) emit('back')
  else modal.done()
}
async function confirm(): Promise<void> {
  if (await person.remove(`删除了${props.name}`, props.itemId, { withNotes: withNotes.value })) {
    if (props.embedded) emit('done')
    else modal.done()
  }
}
</script>

<template>
  <div class="od" data-testid="remove-confirm">
    <h3 class="od-title">删除{{ name }}</h3>
    <p v-if="loading" class="od-hint">正在算会收回什么…</p>
    <template v-else-if="preview">
      <p class="od-hint">这是预览，还没有写进人物。</p>
      <h4 class="od-sub">会收回的物品 / 成长</h4>
      <ul class="od-removed">
        <li v-for="it in preview.removed" :key="it.id">{{ it.name }}</li>
        <li v-for="it in preview.removedGrants" :key="`g:${it.id}`">{{ it.name }}（作者导入）</li>
        <li v-if="!preview.removed.length && !preview.removedGrants.length" class="od-hint">没有物品会被收回</li>
      </ul>
      <p v-if="preview.subclassRemoved" class="od-warn">子职业「{{ preview.subclassRemoved.name }}」会一起删除。</p>
      <p class="od-hint">生命上限 {{ preview.hp.from }} → {{ preview.hp.to }}，总等级 {{ preview.level.from }} → {{ preview.level.to }}</p>
      <LossList v-model="withNotes" :what="what" />
      <div class="od-actions">
        <button class="trpg-btn" type="button" @click="cancel">取消</button>
        <button class="trpg-btn trpg-btn--danger" type="button" :disabled="person.readOnly" data-testid="remove-confirm-ok" @click="confirm">确认删除{{ name }}</button>
      </div>
    </template>
    <template v-else>
      <p class="od-warn">没算出删除预览；为避免删错，先不删除。</p>
      <div class="od-actions"><button class="trpg-btn" type="button" @click="cancel">关闭</button></div>
    </template>
  </div>
</template>
