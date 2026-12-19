<script setup lang="ts">
// 导出素材（设计 §11.6.1）：选范围（全部 / 当前用途 / 当前分类 / 所选）、带不带分类和本机文件；在线素材只带网址，读不到的单独点名。
//   打包复用存档导出那一套（core/assets/bundle.ts），文件是 .trpgassets（zip + 说明文件 + 哈希校验）。
import { computed, onMounted, ref, watch } from 'vue'
import { estimateAssetExport, exportAssetBundle, type AssetExportEstimate, type ExportRange } from '../../core/assets/bundle'
import { useAppStore } from '../../stores/app'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { APP_VERSION } from '../../core/services'
import { downloadBytes } from '../download'
import Checkbox from '../kit/Checkbox.vue'
import Segmented from '../kit/Segmented.vue'
import { kb } from './asset-lib'

const props = defineProps<{ useLabel?: string; use?: string; categoryLabel?: string; category?: string | null; ids?: string[]; initial?: 'all' | 'use' | 'category' | 'ids' }>()
const app = useAppStore()
const modal = useModalStore()
const toast = useToastStore()
const svc = app.svc()
const which = ref<'all' | 'use' | 'category' | 'ids'>(props.initial ?? (props.ids?.length ? 'ids' : 'all'))
const withCats = ref(true)
const withFiles = ref(true)
const est = ref<AssetExportEstimate | null>(null)
const busy = ref(false)
const showBad = ref(false)
const error = ref('')
const options = computed(() => [
  { value: 'all', label: '全部我的素材' },
  ...(props.use ? [{ value: 'use', label: `当前用途：${props.useLabel}` }] : []),
  ...(props.use && props.categoryLabel ? [{ value: 'category', label: `当前分类：${props.categoryLabel}` }] : []),
  ...(props.ids?.length ? [{ value: 'ids', label: `所选 ${props.ids.length} 个` }] : []),
])
const range = computed<ExportRange>(() => (which.value === 'use' ? { type: 'use', use: props.use! } : which.value === 'category' ? { type: 'category', use: props.use!, category: props.category ?? null } : which.value === 'ids' ? { type: 'ids', ids: props.ids ?? [] } : { type: 'all' }))
const opts = computed(() => ({ range: range.value, withCategories: withCats.value, withFiles: withFiles.value }))
async function refresh(): Promise<void> { try { est.value = await estimateAssetExport(svc.db, opts.value); error.value = '' } catch (e) { error.value = e instanceof Error ? e.message : String(e) } }
onMounted(refresh)
watch([which, withCats, withFiles], refresh)
async function go(): Promise<void> {
  busy.value = true; error.value = ''
  try {
    const out = await exportAssetBundle({ db: svc.db, now: svc.now, appVersion: APP_VERSION }, opts.value)
    downloadBytes(out.bytes, out.filename)
    toast.success(`已导出 ${out.count} 个素材`)
    modal.close(true)
  } catch (e) { error.value = `导出没成功：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
</script>

<template>
  <div class="as-exp" data-testid="asset-export">
    <div class="trpg-field"><span class="trpg-field__label">导出哪些</span><Segmented v-model="which" label="导出范围" :options="options" /></div>
    <div class="as-exp__row"><span class="trpg-field__label">一起带上</span><Checkbox v-model="withCats" data-testid="export-with-cats">分类</Checkbox><Checkbox v-model="withFiles" data-testid="export-with-files">本机文件{{ est ? `（${kb(est.bytes)}）` : '' }}</Checkbox></div>
    <p v-if="est && est.online" class="as-edit__hint" data-testid="export-online">在线素材（{{ est.online }} 个）只带网址，不带离线副本。<template v-if="est.unreachable.length">有 {{ est.unreachable.length }} 个现在读不到，对方打开可能也读不到<button class="mn-link" type="button" @click="showBad = !showBad">{{ showBad ? '收起' : '看是哪些' }}</button></template></p>
    <ul v-if="showBad && est" class="as-clean__list"><li v-for="u in est.unreachable" :key="u.id">{{ u.name }}</li></ul>
    <p class="as-edit__hint" data-testid="export-size">{{ est ? `${est.cards} 个素材 · 本机文件 ${est.files} 个，约 ${kb(est.bytes)}` : '估算中…' }}</p>
    <p v-if="error" class="as-edit__error" role="alert" data-testid="export-error">{{ error }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="modal.pop()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !est || !est.cards" data-testid="export-go" @click="go">{{ busy ? '打包中…' : '导出' }}</button>
    </div>
  </div>
</template>
