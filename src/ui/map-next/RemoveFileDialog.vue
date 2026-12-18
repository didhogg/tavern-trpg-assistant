<script setup lang="ts">
// 从这一层移除确认窗（设计 P8-4 B1-3，双键 C6：[从这一层移除（红）] [取消●]）：
//   写清「这不是删除文件」，别的地方还在不在用；是最后一处时说明；你改过对象就提醒会一起去掉，撤销可以找回。
//   取消 / × / Esc = 0 写入；失败窗口不关、红字写原因，再点就是重试；成功关窗，6 秒提示条带 [撤销]（store 里发）。
import { computed, ref } from 'vue'
import type { Place } from '../../core/map/file-ops'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ entryKey: string; name: string; role: 'data' | 'base' | 'player' | 'version'; at: Place; count: number | null }>()
const map = useMapStore()
const modal = useModalStore()
const whole = computed(() => !props.at.level)
const here = computed(() => (whole.value ? '这张图' : '这一层'))
const hereName = computed(() => map.placeText(props.at))
const facts = computed(() => map.fileFacts(props.entryKey))
const blocked = computed(() => map.removeFileBlocker(props.entryKey, props.at) ?? '')
const otherNames = computed(() => facts.value.others.map((p) => map.placeText(p)))
const lead = computed(() => {
  if (props.role === 'data') return `「${hereName.value}」上不再显示这份数据${props.count ? `，画布上它的 ${props.count} 个对象会消失` : ''}。`
  if (props.role === 'base') return `「${hereName.value}」不再显示这张底图。`
  return props.role === 'player' ? `「${hereName.value}」不再有这张玩家版。` : `「${hereName.value}」去掉这个版本。`
})
const keep = computed(() => {
  if (props.role !== 'data') return '这不是删除文件：别的地方放着的同一张图不受影响。'
  if (facts.value.others.length) return `这不是删除文件：它还用在${otherNames.value.map((n) => `「${n}」`).join('、')}上，那里照常显示。`
  return `这不是删除文件，但这是它在本战役里最后一处用到的地方：移除后它不再属于这张图。6 秒内可以点 [撤销] 找回。`
})
const edited = computed(() => (props.role === 'data' && facts.value.last && facts.value.edited ? `你改过其中 ${facts.value.edited} 个对象，移除后这些修改一起去掉，撤销可以找回。` : ''))
const busy = ref(false)
const failure = ref('')
async function go(): Promise<void> {
  if (busy.value || blocked.value || map.readOnly) return
  busy.value = true; failure.value = ''
  try { await map.removeFileFrom(props.entryKey, props.at, props.name); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form mn-remove" data-testid="remove-file" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="remove-failure"><Icon name="warning" :size="14" />没有移除成功：{{ failure }}</p>
    <p v-if="blocked" class="trpg-field__err mn-form__fail" role="alert" data-testid="remove-blocked"><Icon name="warning" :size="14" />{{ blocked }}</p>
    <template v-else>
      <p class="mn-remove__lead" data-testid="remove-lead">{{ lead }}</p>
      <p class="mn-remove__keep" data-testid="remove-keep">{{ keep }}</p>
      <p v-if="edited" class="mn-impact__note" data-testid="remove-edited"><Icon name="info" :size="14" />{{ edited }}</p>
    </template>
    <div class="mn-form__actions">
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="busy || !!blocked || map.readOnly" data-testid="remove-go">从{{ here }}移除</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-autofocus data-testid="remove-cancel" @click="modal.done()">取消</button>
    </div>
  </form>
</template>
