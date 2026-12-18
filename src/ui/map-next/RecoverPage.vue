<script setup lang="ts">
// 异常恢复（设计 D15-A / §5.4 M7，非日常）：旧存档里「书架引用 + 补丁」的图，地图库里没有它的原版时才会走到这里（版本读得到的在打开存档时已经静默转成独立图）；
//   也接「底图文件丢了」。三个出路都复用现成页面，不新画：导入地图包找回（D09 页签①找回模式）、换替代底图（D08 [换图]，先用空白底图接管，笔记图层修改都保留）、只读先看保留了什么。
//   缺什么按真实原因写，不写术语；任何一步都不批改历史存档。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Icon from '../kit/Icon.vue'
import { openAddMap } from './add-map'
import { openSettings } from './open-settings'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ /** 缺原版的图（旧存档的书架引用编号）。 */ missing?: string; /** 底图文件丢了：哪张图哪一层。 */ scene?: string; level?: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const ro = computed(() => map.readOnly)
const row = computed(() => (props.missing ? map.missingBases.find((m) => m.ref.map === props.missing) ?? null : null))
const name = computed(() => (props.missing ? row.value?.ref.name ?? '这张地图' : map.scenes.find((s) => s._id === props.scene)?.name ?? '这张地图'))
const why = computed(() => (props.missing ? '历史存档缺了地图库里这张图的原版' : '这一层的底图文件找不到或已损坏'))
const kept = computed(() => (row.value ? [row.value.changes ? `${row.value.changes} 处修改` : '', row.value.notes ? `${row.value.notes} 条笔记` : '', row.value.layers ? `${row.value.layers} 个图层` : '', row.value.positions ? `${row.value.positions} 处队伍位置` : ''].filter(Boolean) : []))
const showKept = ref(false)
const busy = ref(false)
const failure = ref('')
function findBack(): void { openAddMap({ tab: 'import', recover: true }) }
async function replace(): Promise<void> {
  if (busy.value) return
  busy.value = true; failure.value = ''
  try {
    if (props.missing) {
      await map.adoptMissingAsBlank(props.missing)
      toast.success('已用空白底图接管，修改和笔记都保留；请在地图设置里换上新的底图')
      modal.close(true)
      openSettings({ scene: props.missing })
    } else if (props.scene) { modal.close(true); openSettings({ scene: props.scene, ...(props.level ? { level: props.level } : {}) }) }
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <div class="mn-form mn-recover" data-testid="map-recover">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="recover-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="lib-banner lib-banner--warn" data-testid="recover-why"><Icon name="warning" :size="16" /><span>「{{ name }}」：{{ why }}。{{ kept.length ? `已完好保留 ${kept.join('、')}。` : '' }}请选择处理方式：</span></div>
    <ul class="mn-recover__list">
      <li><span>导入地图包找回缺失的地图数据（找回后自动恢复显示）</span><button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" :title="ro ? READ_ONLY_TIP : undefined" data-testid="recover-find" @click="findBack">选择…</button></li>
      <li><span>重新选择替代地图或底图（保留本战役笔记）</span><button class="trpg-btn trpg-btn--small" type="button" :disabled="ro || busy" :title="ro ? READ_ONLY_TIP : undefined" data-testid="recover-replace" @click="replace">选择…</button></li>
      <li><span>先只读查看当前保留的修改与笔记（不写入改动）</span><button class="trpg-btn trpg-btn--small" type="button" data-testid="recover-view" @click="showKept = !showKept">{{ showKept ? '收起' : '查看' }}</button></li>
    </ul>
    <ul v-if="showKept" class="mn-recover__kept" data-testid="recover-kept"><li v-for="k in kept" :key="k">{{ k }}</li><li v-if="!kept.length">没有保留的修改。</li></ul>
    <div class="mn-form__actions"><button class="trpg-btn" type="button" data-testid="recover-back" @click="modal.done()">返回</button></div>
  </div>
</template>
