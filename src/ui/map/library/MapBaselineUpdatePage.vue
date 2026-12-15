<script setup lang="ts">
// < 地图管理 · 切换版本（设计稿 §8.4.1，对齐 D2-P3 §4.4–4.5）：本战役用的版本 vs 目标版本、版本备注、变化摘要；冲突逐条选，绝不静默丢数据。
//   [恢复原样（继续用 v1）] 可勾「暂不升级，且不再提醒」（记在本机）；[采用现在的 (v2)] = 一次战役编辑（点亮「保存」红按钮），历史存档仍锁定 v1。
import { computed, onMounted, reactive, ref, shallowRef } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { BaselineInfo } from '../../../stores/map-baseline'
import type { RebaseChoice } from '../../../core/map/library/merge'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import { errorText } from '../../format'
import { reportError } from '../actions'
import { KIND_LABEL, dayOf } from './labels'

const props = defineProps<{ map: string; target?: string | null }>()
const store = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const info = shallowRef<BaselineInfo | null>(null)
const error = ref('')
const busy = ref(false)
const skip = ref(false)
const picks = reactive<Record<string, RebaseChoice>>({})
onMounted(async () => {
  try {
    info.value = await store.baselineInfo(props.map, props.target ?? undefined)
    for (const c of info.value.conflicts) picks[c.key] = 'mine'
  } catch (e) { console.error('[trpg-assistant] 读要切换的版本失败', e); error.value = errorText(e) }
})
const day = (t?: number) => (t ? dayOf({ createdAt: t }) : '日期不明')
const from = computed(() => `v${info.value?.from.seq ?? '?'}`)
const to = computed(() => `v${info.value?.to.seq ?? '?'}`)
/** 变化摘要：只列有变化的种类。 */
const summary = computed(() => {
  const c = info.value?.changes
  if (!c) return []
  return (Object.keys(c) as Array<keyof typeof c>).flatMap((k) => {
    const x = c[k], parts = [x.added && `新增 ${x.added}`, x.changed && `修改 ${x.changed}`, x.removed && `删除 ${x.removed}`].filter(Boolean)
    return parts.length ? [`${KIND_LABEL[k]}：${parts.join(' · ')}`] : []
  })
})
const BOTH = computed(() => [{ v: 'mine', l: '保留本战役改动' }, { v: 'theirs', l: `采用 ${to.value} 内容` }, { v: 'copy', l: '两者都留（存副本）' }] as const)
const GONE = [{ v: 'mine', l: '留成本战役自己的' }, { v: 'theirs', l: '放弃修改' }] as const
const optionsOf = (c: BaselineInfo['conflicts'][number]) => (c.kind === 'gone' ? GONE : c.entry === 'note' || c.entry === 'feature' ? BOTH.value : BOTH.value.slice(0, 2))
const why = (c: BaselineInfo['conflicts'][number]) => (c.kind === 'gone' ? `${to.value} 删掉了它，本战役还改过或在用` : `${to.value} 改了它，本战役也改了它`)

function keepOld(): void {
  if (skip.value && info.value && store.local) store.local.skipNewer[props.map] = info.value.to.id
  toast.info(skip.value ? `继续用 ${from.value}，不再提醒 ${to.value} 版本` : `继续用 ${from.value}`)
  if (modal.depth > 1) modal.pop()
  else modal.close(true)
}
async function adopt(): Promise<void> {
  const i = info.value
  if (!i) return
  busy.value = true
  try {
    await store.rebase(props.map, i.to.id, { ...picks })
    if (store.local) delete store.local.skipNewer[props.map]
    toast.success(`「${i.name}」已改用 ${to.value}（记得点「保存」；历史存档仍是 ${from.value}）`)
    if (modal.depth > 1) modal.pop()
  else modal.close(true)
  } catch (e) { reportError(e, '采用新版没成功') } finally { busy.value = false }
}
</script>

<template>
  <div class="trpg-drawer" data-testid="map-baseline">
    <div class="trpg-drawer__body">
      <p v-if="!info && !error" class="trpg-loading" role="status"><span class="trpg-spinner" aria-hidden="true" />正在比较两个版本…</p>
      <p v-if="error" class="map-error">{{ error }}</p>
      <div v-if="info" class="trpg-checks">
        <div data-testid="map-baseline-head">
          <span>当前战役使用：{{ from }}（{{ day(info.from.createdAt) }}） · 目标版本：{{ to }}（{{ day(info.to.createdAt) }}）</span>
          <span v-if="info.to.note" class="trpg-field__hint">版本备注：{{ info.to.note }}</span>
        </div>
        <div v-if="info.blockers.length" class="map-banner-red" role="alert" data-testid="map-baseline-blocked">
          <strong><Icon name="warning" :size="14" /> 底图和坐标系不一致，无法切换</strong>
          <span v-for="b in info.blockers" :key="b">{{ b }}</span>
          <span>本战役的要素坐标没法直接套到 {{ to }} 上，请继续用 {{ from }}。</span>
        </div>
        <div data-testid="map-baseline-summary">
          <b>变化摘要（按官方编号比对）</b>
          <span v-if="!info.blockers.length">· 底图与坐标系：一致（无兼容问题）</span>
          <span>· 书架变化：{{ summary.length ? summary.join(' · ') : '地图设置、图层、要素、笔记没有变化' }}</span>
          <span class="trpg-field__hint" data-testid="map-baseline-files-note">· 地图文件的增减还没算进这份摘要（统计待后端补上，不代表没有变化）</span>
        </div>
        <div data-testid="map-baseline-mine">
          <b>套用本战役修改预览（本战役共改了 {{ info.mine }} 项）</b>
          <span>· 可自动套用：{{ Math.max(info.mine - info.conflicts.length, 0) }} 项 · 冲突项：{{ info.conflicts.length }} 项（绝不静默丢失）</span>
          <div v-for="c in info.conflicts" :key="c.key" class="map-conflict" data-testid="map-baseline-conflict">
            <span>{{ KIND_LABEL[c.entry] }} · {{ c.label }} <span class="trpg-field__hint">{{ why(c) }}</span></span>
            <span class="map-conflict__opts">
              <label v-for="o in optionsOf(c)" :key="o.v" class="map-radio"><input v-model="picks[c.key]" type="radio" :value="o.v" :data-testid="`map-baseline-pick-${o.v}`"> {{ o.l }}</label>
            </span>
          </div>
        </div>
      </div>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <Checkbox v-model="skip" data-testid="map-baseline-skip">暂不升级，且不再提醒 {{ to }} 版本（记在本机）</Checkbox>
      <button class="trpg-btn" type="button" :disabled="busy" data-testid="map-baseline-keep" @click="keepOld">恢复原样（继续用 {{ from }}）</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!info || busy || store.readOnly || skip || !!info.blockers.length" data-testid="map-baseline-adopt" @click="adopt">采用现在的 ({{ to }})</button>
    </footer>
  </div>
</template>
