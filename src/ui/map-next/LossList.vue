<script setup lang="ts">
// 删之前会影响什么（稿 §6 J）：几个地点、哪几张表、几条关联、哪几篇笔记里的表块；上面的笔记默认留下，勾了才删。
//   删地图、删文件、删地图集、删地点和图钉、彻底删人物用同一块。
import { computed, ref, watch } from 'vue'
import { useMapStore, type DeletionLoss, type DeletionTarget } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ what: DeletionTarget; /** 调用处已经算好的（覆盖预览：和确认写入用的是同一份），不再另算。 */ loss?: DeletionLoss }>()
const withNotes = defineModel<boolean>({ default: false })
const emit = defineEmits<{ ready: [ok: boolean] }>()
const map = useMapStore()
const counted = ref<DeletionLoss | null>(null), loss = computed(() => props.loss ?? counted.value), failure = ref('')
let turn = 0
watch(() => JSON.stringify(props.what), async () => {
  const mine = ++turn
  counted.value = null; failure.value = ''
  if (props.loss) { emit('ready', true); return }
  emit('ready', false)
  try { const got = await map.deletionLoss(props.what); if (mine === turn) { counted.value = got; emit('ready', true) } } catch (e) { if (mine === turn) { failure.value = e instanceof Error ? e.message : String(e); emit('ready', true) } }
}, { immediate: true })
const table = computed(() => 'table' in props.what), whole = computed(() => !('refs' in props.what) && !table.value)
const mine = computed(() => loss.value?.notes.filter((n) => !n.elsewhere) ?? [])
const names = (l: ReadonlyArray<{ name: string }>): string => l.map((x) => `《${x.name || '没有名字的笔记'}》`).join('')
const num = (n: number): string => n.toLocaleString('en-US')
const lines = computed(() => {
  const l = loss.value
  if (!l) return []
  const out: string[] = []
  // 删文件的窗开头已经写了几个对象，不再说一遍
  if (whole.value && l.places && !('file' in props.what && props.what.all)) out.push(`图上的 ${num(l.places)} 个地点一起删掉。`)
  if (whole.value && l.tables.length) out.push(`跟这张图一起导入的表一起删掉：${l.tables.map((t) => t.name).join('、')}。`)
  if (table.value && l.tables.length > 1) out.push(`这几张表在同一份文件里，一起删掉：${l.tables.map((t) => t.name).join('、')}。`)
  if (l.extras) out.push('包内其余资料（角色、物品等原样存着的记录）一起删掉。')
  if (l.rels) out.push(`${num(l.rels)} 条关联自动断开。`)
  if (l.tableNotes.length) out.push(table.value ? `有 ${l.tableNotes.length} 篇笔记放着它，那一块会一起去掉，笔记里你写的字不动。` : `笔记${names(l.tableNotes)}里放着这些表，只去掉那一块，字不动。`)
  return out
})
</script>

<template>
  <div class="mn-loss" data-testid="loss-list">
    <p v-if="failure" class="trpg-field__err" role="alert"><Icon name="warning" :size="14" />数不出会影响什么：{{ failure }}</p>
    <p v-else-if="!loss" class="trpg-field__hint" role="status">正在数会影响什么…</p>
    <p v-for="x in lines" :key="x" class="mn-remove__keep">{{ x }}</p>
    <Checkbox v-if="mine.length" v-model="withNotes" class="mn-form__check" data-testid="loss-notes">上面的 {{ mine.length }} 篇笔记也删掉</Checkbox>
    <!-- 整张图、整份文件删的时候，上面还列着别的笔记名，这里写明说的是哪几篇（多篇时区内滚动，不把删除按钮顶出弹窗） -->
    <p v-if="mine.length && whole" class="trpg-field__hint mn-loss__names" data-testid="loss-note-names">挂在要删的东西上的：{{ names(mine) }}</p>
  </div>
</template>
