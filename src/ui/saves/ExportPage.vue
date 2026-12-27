<script setup lang="ts">
import { fileStoreOf } from '../../core/files/file-store'
import { computed, onMounted, ref, watch } from 'vue'
import { markBackupExported } from '../../core/backup'
import { estimateExport, exportSaves, type ExportScope } from '../../core/transfer/exporter'
import { APP_VERSION } from '../../core/services'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { downloadBytes } from '../download'
import { errorText, formatBytes } from '../format'
import Checkbox from '../kit/Checkbox.vue'
import {refsOf} from '../../core/map/overlay'
import {collectAssetHashes} from '../../core/files/assets'
import Segmented from '../kit/Segmented.vue'

const props = defineProps<{ saveId?: string; mode?: 'backup' }>()
const app = useAppStore()
const campaign = useCampaignStore()
const modal = useModalStore()
const toast = useToastStore()

const target = ref(props.saveId ?? campaign.currentSave?.id ?? '')
const mode = ref<'save' | 'backup'>(props.mode === 'backup' ? 'backup' : props.saveId || campaign.currentSave ? 'save' : 'backup')
const saveName = ref('存档')
const estimate = ref<{ saveBytes: number } | null>(null)
const withMaps=ref(true)
const count=ref(0),mapSize=ref(0)
const working = ref(false)

const scope = computed<ExportScope>(() => (mode.value === 'backup' ? { type: 'backup' } : { type: 'save', saveId: target.value }))
const deps = () => ({ withMaps:withMaps.value, db: app.svc().db, now: app.svc().now, appVersion: APP_VERSION, library: app.svc().backend.transfer.library, mapLibrary: app.svc().mapLibrary })
const sizeText = computed(() => formatBytes(estimate.value?.saveBytes ?? 0))
const stamp = computed(() => new Date(app.svc().now()).toISOString().slice(0, 10))
const filename = computed(() => (mode.value === 'backup' ? `TRPG备份_${stamp.value}.trpgsave` : `${saveName.value.replace(/\s+/g, '_')}_${stamp.value}.trpgsave`))

async function refresh(): Promise<void> {
  try {
    if (mode.value === 'save') {
      const save=await app.svc().campaign.getSave(target.value)
      saveName.value=save?.name??'存档'
      const refs=refsOf(save?.snapshot.map)
      count.value=refs.length
      if(refs.length){
        const bundle=await app.svc().mapLibrary.bundle(refs.map(r=>r.version))
        let images=0
        for(const h of collectAssetHashes(bundle.objects)) images+=await fileStoreOf(app.svc().db).size(h)??0 // 一份一份问大小，不同时留着内容
        mapSize.value=new Blob([JSON.stringify(bundle)]).size+images
      }
    }
    estimate.value = await estimateExport(deps(), scope.value)
  } catch (error) {
    console.error('[trpg-assistant] 估算导出大小失败', error)
    estimate.value = null
  }
}
onMounted(refresh)
watch([mode,withMaps], refresh)

async function doExport(): Promise<void> {
  working.value = true
  try {
    const { blob, filename: name } = await exportSaves(deps(), scope.value)
    downloadBytes(blob, name)
    if (mode.value === 'backup') {
      await markBackupExported(app.svc().db, app.svc().now())
      await app.refreshBackup()
    }
    toast.success(`已导出「${name}」`)
    modal.close(true)
  } catch (error) {
    console.error('[trpg-assistant] 导出失败', error)
    toast.error(`导出失败：${errorText(error)}`)
  } finally {
    working.value = false
  }
}
</script>

<template>
  <div class="page-stack">
    <div class="trpg-field">
      <span class="trpg-field__label">范围</span>
      <Segmented v-model="mode" label="导出范围" :options="[{ value: 'save', label: saveName }, { value: 'backup', label: '全部（完整备份）' }]" />
    </div>
    <Checkbox v-if="mode==='save' && count" v-model="withMaps" data-testid="export-with-maps">附带这个存档用到的地图库版本与图片（{{ count }} 张地图 · 约 {{ formatBytes(mapSize) }}）</Checkbox>
    <p class="trpg-field__hint">文件名 {{ filename }} · 约 {{ sizeText }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="working || (mode === 'save' && !target)" @click="doExport">{{ working ? '打包中…' : '导出' }}</button>
    </div>
  </div>
</template>
