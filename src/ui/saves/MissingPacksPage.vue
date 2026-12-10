<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { errorText } from '../format'
import MissingPackList from './MissingPackList.vue'
import { downloadPacks, packDownloadable, packKey, type PackItem } from './missing-packs'

/**
 * 补包窗（P7-7 ⑤）：存档页「⚠ 缺 N 个包」、人物列表 / 人物详情的 ⚠ 点开都是这一页。
 * 清单就是读档前那份检查的结果（默认全勾）；点【下载】在后台下，进度在【库】标志，没网会出横幅带【重试】。
 * save = 某份存档（读它记下的检查结果）；不给 = 当前战役（现查）。
 */
const props = defineProps<{ name: string; save?: { id: string; updatedAt: number }; ownerKey?: string }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const items = shallowRef<PackItem[] | null>(null)
const error = ref('')
const picks = ref<Record<string, boolean>>({})

onMounted(async () => {
  try {
    const s = app.svc()
    items.value = props.save
      ? (await s.missingPacks.get(props.save)).download
      : props.ownerKey ? (await s.backend.kernelSave.check(props.ownerKey)).plan.download : []
  } catch (e) {
    console.error('[trpg-assistant] 查缺包失败', e)
    error.value = errorText(e)
  }
})
const chosen = computed(() => (items.value ?? []).filter((d) => packDownloadable(d) && (picks.value[packKey(d)] ?? true)))
function go(): void {
  downloadPacks(app.svc(), chosen.value, toast)
  toast.success(`已开始下载 ${chosen.value.length} 个包，进度见【库】标志`)
  modal.pop()
}
</script>

<template>
  <div class="trpg-drawer" data-testid="missing-packs">
    <div class="trpg-drawer__body">
      <p v-if="!items && !error" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在查「{{ name }}」缺哪些包…</p>
      <div class="trpg-checks">
        <div v-if="error"><b>没能查出缺哪些包</b><span>{{ error }}</span></div>
        <div v-else-if="items && !items.length"><b>不缺包了</b><span>「{{ name }}」用到的资料都在本机。</span></div>
        <div v-else-if="items">
          <b>「{{ name }}」缺这些数据包</b>
          <span class="trpg-field__hint">下载在后台进行，进度见【库】标志；装好后用到它们的人物自动恢复。</span>
          <MissingPackList :items="items" :picks="picks" @pick="(k, v) => (picks[k] = v)" />
        </div>
      </div>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <button class="trpg-btn" type="button" @click="modal.pop()">以后再说</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="missing-packs-go" data-autofocus :disabled="!chosen.length" @click="go">下载 {{ chosen.length || '' }} 个包</button>
    </footer>
  </div>
</template>
