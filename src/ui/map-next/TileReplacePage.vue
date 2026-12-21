<script setup lang="ts">
// 换贴图确认窗（设计 §9.4 / §9.7）：只换这一件 / 换掉这张图的全部 N 件 / 找回原贴图，三种共用一个窗。
//   列出新旧两张图、件数和各层分布，说明不动什么；新图长宽比不同时给真实预览和一行提示。确认才写，一次确认 = 一步撤销；写不成整批不动，红字写原因、窗口留着可重试。
import { computed, onMounted, ref } from 'vue'
import { isVideoSrc } from '../../core/map/tile-edit'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'

const props = defineProps<{
  kind: 'one' | 'all' | 'recover'
  count: number
  oldSrc: string; oldName: string
  newSrc: string; newName: string
  byLevel?: Array<{ levelName: string; count: number }>
  stretch?: boolean
  /** 找回时只有文件名对得上（没有原始相对路径佐证）：提示用户自己确认。 */
  nameOnly?: boolean
  ratio?: { from: { w: number; h: number }; to: { w: number; h: number } }
  onConfirm: () => Promise<void>
}>()
const app = useAppStore()
const modal = useModalStore()
const oldUrl = ref<string | null>(null), newUrl = ref<string | null>(null)
const busy = ref(false), err = ref('')
onMounted(async () => {
  const url = async (s: string): Promise<string | null> => (/^(trpg-asset\/|https?:|data:|blob:)/.test(s) ? app.svc().assets.url(s).catch(() => null) : null)
  ;[oldUrl.value, newUrl.value] = await Promise.all([url(props.oldSrc), url(props.newSrc)])
})
const lead = computed(() => {
  if (props.kind === 'one') return `把这一件换成「${props.newName}」？`
  if (props.kind === 'recover') return `把这张地图里用「${props.oldName}」的 ${props.count} 件，接上你选的文件「${props.newName}」？`
  return `把这张地图里用「${props.oldName}」的 ${props.count} 件换成「${props.newName}」？`
})
const where = computed(() => (props.byLevel && props.byLevel.length > 1 ? props.byLevel.map((l) => `${l.levelName} ${l.count} 件`).join(' · ') : ''))
const ratioText = computed(() => (props.ratio ? `${Math.round((props.ratio.from.w / props.ratio.from.h) * 100) / 100}:1 → ${Math.round((props.ratio.to.w / props.ratio.to.h) * 100) / 100}:1` : ''))
const label = computed(() => (props.kind === 'recover' ? '找回' : props.kind === 'one' ? '换掉' : '全部换掉'))
async function go(): Promise<void> {
  if (busy.value) return
  busy.value = true; err.value = ''
  try { await props.onConfirm(); modal.done() } catch (e) { err.value = `没换成：${e instanceof Error ? e.message : String(e)}。图块都没有改。` } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-confirm mn-replace" data-testid="tile-replace">
    <p class="mn-replace__lead" data-testid="tile-replace-lead">{{ lead }}</p>
    <div class="mn-replace__pair">
      <figure><template v-if="oldUrl"><video v-if="isVideoSrc(oldSrc)" :src="oldUrl" muted preload="metadata" /><img v-else :src="oldUrl" alt=""></template><span v-else class="mn-replace__none">读不到</span><figcaption>现在 · {{ oldName }}</figcaption></figure>
      <span aria-hidden="true">→</span>
      <figure><template v-if="newUrl"><video v-if="isVideoSrc(newSrc)" :src="newUrl" muted preload="metadata" /><img v-else :src="newUrl" alt=""></template><span v-else class="mn-replace__none">读不到</span><figcaption>换成 · {{ newName }}</figcaption></figure>
    </div>
    <p v-if="where" class="as-edit__hint" data-testid="tile-replace-where">{{ where }}。</p>
    <p class="as-edit__hint">位置、尺寸、旋转、叠放、透明度都不变{{ kind === 'recover' ? '，只是把缺的图接上' : '' }}。只改这张地图；其他地图、我的素材、原文件都不动。</p>
    <p v-if="kind === 'recover' && nameOnly" class="as-edit__hint" data-testid="tile-replace-nameonly">只是文件名对得上，没有原始路径能证明它就是原来那张图；确认是原来的图再找回。</p>
    <p v-if="stretch" class="as-edit__hint" data-testid="tile-replace-stretch">新图长宽比不同（{{ ratioText }}），会按原尺寸拉伸显示。</p>
    <p v-if="err" class="as-edit__error" role="alert" data-testid="tile-replace-err">{{ err }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="tile-replace-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-autofocus data-testid="tile-replace-ok" @click="go">{{ busy ? '处理中…' : label }}</button>
    </div>
  </div>
</template>
