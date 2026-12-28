<script setup lang="ts">
// 资料库怪物「转成人物」、临时和导入棋子「建为新人物」共用的一步小窗（设计稿 §5.4③）。建好了没关联上只给「立即关联」，不重复建卡。
import { computed, ref } from 'vue'
import { tokenFlags } from '../../../core/map/token-data'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import { CATEGORIES, type CategoryId } from '../../../stores/roster'
import { useStatusNames } from '../../../stores/status-names'
import Segmented from '../../kit/Segmented.vue'
import { countNotes } from '../object/count-notes'
import { openPersonFromMap } from './open-token'

const props = defineProps<{ scene: string; id: string }>()
const tokens = useMapTokensStore(), map = useMapStore(), modal = useModalStore(), toast = useToastStore(), names = useStatusNames()
void names.load().catch((e: unknown) => console.warn('[trpg-assistant] 状态名单没读出来', e))
const token = computed(() => tokens.spot(props.scene, props.id)?.token ?? null)
const fromLibrary = computed(() => !!token.value && tokens.canConvert(token.value))
const name = ref(tokens.nameOf(token.value))
const category = ref<CategoryId>('npc')
const busy = ref(false), made = ref<string | null>(null)
const brought = computed(() => {
  const t = token.value
  if (!t) return []
  const r = tokenFlags(t).runtime ?? {}, out: string[] = []
  const marks = [...(r.statuses ?? []).map((id) => names.statuses.find((s) => s.id === id)?.name ?? id), ...(r.effects ?? []).map((e) => e.name), ...(r.statusLevels?.exhaustion ? [`力竭 ${r.statusLevels.exhaustion}`] : [])]
  if (r.hp) out.push(`当前生命值 ${r.hp.value} / ${r.hp.max}`)
  if (marks.length) out.push(`已挂状态（${marks.join('、')}）`)
  out.push('棋子现在的外观设为这个人物的默认棋子图', '地图位置不动')
  const notes = countNotes(map, { kind: 'embedded', scene: props.scene, field: 'tokens', id: props.id })
  out.push(notes ? `棋子上的笔记（${notes}）和关联并入人物` : '棋子上的关联并入人物')
  return out
})
function finished(actorId: string): void {
  modal.close(true)
  toast.push('success', `「${name.value}」已建成人物并关联`, { actions: [{ label: '打开人物卡', run: () => openPersonFromMap(actorId) }], ms: 8000 })
}
async function create(): Promise<void> {
  if (busy.value || !name.value.trim()) return
  busy.value = true
  try {
    const done = await tokens.convert(props.scene, props.id, name.value.trim(), category.value)
    if (done.actorId && done.linked) finished(done.actorId)
    else made.value = done.actorId
  } finally { busy.value = false }
}
async function relink(): Promise<void> {
  if (busy.value || !made.value) return
  busy.value = true
  try { if (await tokens.finishConvert(props.scene, props.id, made.value, name.value.trim())) finished(made.value) } finally { busy.value = false }
}
</script>

<template>
  <div class="mn-convert" data-testid="token-convert">
    <template v-if="made">
      <p role="alert">人物已经建好，但这枚棋子还没关联上。不会再建第二张卡。</p>
      <footer class="mn-convert__foot"><button type="button" class="trpg-btn trpg-btn--primary" :disabled="busy" data-testid="token-convert-relink" @click="relink">立即关联该人物</button></footer>
    </template>
    <template v-else>
      <p class="mn-tk-muted">来源：{{ fromLibrary ? `${String(token?.name ?? '')}（资料库）` : '新建空白人物卡' }}</p>
      <label class="mn-convert__row">人物名字<input v-model="name" class="trpg-input" type="text" data-testid="token-convert-name" @keydown.enter="create"></label>
      <div class="mn-convert__row">放进名册<Segmented v-model="category" label="放进名册" :options="CATEGORIES.map((c) => ({ value: c.id, label: c.label }))" /></div>
      <div>将自动带入：<ul class="mn-convert__list"><li v-for="line in brought" :key="line">{{ line }}</li></ul></div>
      <p class="mn-tk-muted">建卡后这枚棋子和人物卡同步，两边改哪边都算。</p>
      <footer class="mn-convert__foot">
        <button type="button" class="trpg-btn trpg-btn--quiet" @click="modal.close(true)">取消</button>
        <button type="button" class="trpg-btn trpg-btn--primary" :disabled="busy || !name.trim() || !token" data-testid="token-convert-go" @click="create">{{ busy ? '正在建…' : '创建并关联' }}</button>
      </footer>
    </template>
  </div>
</template>
