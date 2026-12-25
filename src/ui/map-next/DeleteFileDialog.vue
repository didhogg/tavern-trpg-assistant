<script setup lang="ts">
// 删除确认窗（设计 P8-4 B1-3，双键 C6：[删除（红）] [取消●]）：
//   从本战役删掉这份数据 / 底图 / 玩家版 / 版本：画布上它的对象一起消失；同一份数据放在别处的也一起删；你改过的内容一起删。
//   不影响地图库、其他战役和历史存档；删完几秒内可以撤销。文件没人用了由统一回收入口清，这里不提。
//   取消 / × / Esc = 0 写入；失败窗口不关、红字写原因，再点就是重试；成功关窗，6 秒提示条带 [撤销]（store 里发）。
import { computed, ref } from 'vue'
import type { Place } from '../../core/map/file-ops'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import LossList from './LossList.vue'

const props = defineProps<{ entryKey: string; name: string; role: 'data' | 'base' | 'player' | 'version'; at: Place; count: number | null }>()
const map = useMapStore()
const modal = useModalStore()
const facts = computed(() => map.fileFacts(props.entryKey))
const blocked = computed(() => map.removeFileBlocker(props.entryKey, props.at) ?? '')
const otherNames = computed(() => facts.value.everywhere.map((p) => `「${map.placeText(p)}」`).join('、'))
const lead = computed(() => {
  if (props.role === 'data') return `将从本战役删除这份数据${props.count ? `，画布上它的 ${props.count} 个对象一起消失` : ''}。`
  if (props.role === 'base') return `将从本战役删除「${map.placeText(props.at)}」的这张底图。`
  return props.role === 'player' ? `将从本战役删除「${map.placeText(props.at)}」的这张玩家版。` : `将从本战役删除「${map.placeText(props.at)}」的这个版本。`
})
const alsoElsewhere = computed(() => (props.role === 'data' && facts.value.everywhere.length ? `它还用在${otherNames.value}上，那里也会一起删掉。` : ''))
const edited = computed(() => (props.role === 'data' && facts.value.edited ? `你改过其中 ${facts.value.edited} 个对象，修改一起删除。` : ''))
const busy = ref(false)
const withNotes = ref(false)
const failure = ref('')
async function go(): Promise<void> {
  if (busy.value || blocked.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try { await map.deleteFileFrom(props.entryKey, props.at, props.name, { withNotes: withNotes.value }); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form mn-remove" data-testid="delete-file" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="delete-failure"><Icon name="warning" :size="14" />没有删除成功：{{ failure }}</p>
    <p v-if="blocked" class="trpg-field__err mn-form__fail" role="alert" data-testid="delete-blocked"><Icon name="warning" :size="14" />{{ blocked }}</p>
    <template v-else>
      <p class="mn-remove__lead" data-testid="delete-lead">{{ lead }}</p>
      <p v-if="alsoElsewhere" class="mn-remove__keep" data-testid="delete-elsewhere">{{ alsoElsewhere }}</p>
      <p v-if="edited" class="mn-impact__note" data-testid="delete-edited"><Icon name="info" :size="14" />{{ edited }}</p>
      <LossList v-model="withNotes" :what="{ file: entryKey, at, all: true }" />
      <p class="mn-remove__keep" data-testid="delete-safe">不会影响地图库、其他战役和历史存档。删完几秒内可以撤销。</p>
    </template>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy || !!blocked || map.readOnly" data-testid="delete-go">删除</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="delete-cancel" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
