<script setup lang="ts">
// 只从这一层移除确认窗（设计 P8-4 B1-3，双键 C6：[从这一层移除（红）] [取消●]）：
//   只在同一份数据还放在别的地图 / 楼层时才有这个入口；这里不再显示，别处照常显示，修改继续留在别处。
//   取消 / × / Esc = 0 写入；失败窗口不关、红字写原因，再点就是重试；成功关窗，6 秒提示条带 [撤销]（store 里发）。
//   真要把这份数据从本战役整个去掉，走 DeleteFileDialog（菜单里的「删除…」）。
import { computed, ref } from 'vue'
import type { Place } from '../../core/map/file-ops'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import LossList from './LossList.vue'

const props = defineProps<{ entryKey: string; name: string; at: Place }>()
const map = useMapStore()
const modal = useModalStore()
const whole = computed(() => !props.at.level)
const here = computed(() => (whole.value ? '这张图' : '这一层'))
const hereName = computed(() => map.placeText(props.at))
const facts = computed(() => map.fileFacts(props.entryKey))
const blocked = computed(() => map.removeFileBlocker(props.entryKey, props.at) ?? '')
const otherNames = computed(() => facts.value.everywhere.map((p) => `「${map.placeText(p)}」`).join('、'))
const busy = ref(false)
const withNotes = ref(false)
const failure = ref('')
async function go(): Promise<void> {
  if (busy.value || blocked.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try { await map.removeFileFrom(props.entryKey, props.at, props.name, { withNotes: withNotes.value }); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form mn-remove" data-testid="remove-file" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="remove-failure"><Icon name="warning" :size="14" />没有移除成功：{{ failure }}</p>
    <p v-if="blocked" class="trpg-field__err mn-form__fail" role="alert" data-testid="remove-blocked"><Icon name="warning" :size="14" />{{ blocked }}</p>
    <template v-else>
      <p class="mn-remove__lead" data-testid="remove-lead">「{{ hereName }}」上不再显示这份数据；{{ otherNames || '别处' }}上照常显示。</p>
      <LossList v-model="withNotes" :what="{ file: entryKey, at }" />
      <p class="mn-remove__keep" data-testid="remove-keep">你对这份数据的修改是各处共用的，会继续留在{{ otherNames || '别处' }}上。</p>
    </template>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy || !!blocked || map.readOnly" data-testid="remove-go">从{{ here }}移除</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="remove-cancel" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
