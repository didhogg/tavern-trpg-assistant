<script setup lang="ts">
// 彻底删除存档 / 清空最近删除（设计 §5.4 M5，C6 双键）：存档里有地图时多一个默认不勾的选项「删除前，把其中的地图存到地图库」。
//   进「最近删除」那一步可撤销、地图没丢，不出这个选项；只挂在这两步上。勾选后存到地图库走 D12 同一后端：每个存档一个以存档名命名的地图集，重复的一律另存（不更新书架里已有的）；
//   整批原子：任一存档的地图存不进去，整批一个都不删，红条写明是哪个存档 + [重试]；取消零写入；重试同一批不会重复入库。
import { computed, onMounted, ref } from 'vue'
import { mapsOfSaves } from '../../core/map/library/save-saves'
import { refsOf } from '../../core/map/overlay'
import { useMapLibraryStore } from '../../stores/map-library'
import { useMapStore } from '../../stores/map'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'

const props = defineProps<{ title: string; message: string; saves: Array<{ id: string; name: string; snapshot: unknown }>; onAnswer: (value: boolean) => void }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const withMaps = ref(false)
const busy = ref(false)
const failure = ref('')
const groups = ref<ReturnType<typeof mapsOfSaves>>([])
const total = computed(() => groups.value.reduce((n, g) => n + g.items.length, 0))
const single = computed(() => props.saves.length === 1)
onMounted(async () => {
  try {
    await lib.ensure(props.saves.flatMap((s) => (s.snapshot && typeof s.snapshot === 'object' ? refsOf((s.snapshot as { map?: unknown }).map).map((r) => r.version) : [])))
    groups.value = mapsOfSaves(props.saves, lib.lookup)
  } catch (e) { console.error('[trpg-assistant] 读存档里的地图失败', e) }
})
async function go(): Promise<void> {
  if (busy.value) return
  failure.value = ''
  if (!withMaps.value || !total.value) { props.onAnswer(true); return }
  busy.value = true
  try {
    await map.shelfSave.saveSavesBeforePurge(props.saves)
    props.onAnswer(true)
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-confirm" data-testid="purge-saves">
    <p class="trpg-confirm__message">{{ message }}</p>
    <template v-if="total > 0">
      <Checkbox v-model="withMaps" :disabled="busy" data-testid="purge-save-maps">{{ single ? `删除前，把其中的地图（${total} 张）存到地图库` : `删除前，把其中的地图（共 ${total} 张，来自 ${groups.length} 个存档）存到地图库` }}</Checkbox>
      <p v-if="withMaps" class="trpg-field__hint mn-form__hint" data-testid="purge-save-note"><Icon name="info" :size="14" />{{ single ? `存到新建的地图集「${saves[0]!.name}」。` : '每个存档各建一个以存档名命名的地图集。' }}重复的地图一律另存为新地图，不会更新地图库里已有的地图。</p>
    </template>
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="purge-save-failure"><Icon name="warning" :size="14" />地图没存进地图库，整批一个都没有删：{{ failure }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-autofocus :disabled="busy" data-testid="purge-cancel" @click="props.onAnswer(false)">取消</button>
      <button class="trpg-btn trpg-btn--danger" type="button" :disabled="busy" data-testid="purge-go" @click="go">{{ busy ? '正在存到地图库…' : failure ? '重试' : '彻底删除' }}</button>
    </div>
  </div>
</template>
