<script setup lang="ts">
// 统一地图导出页（设计 §5.4 M6 / D15-B）：左栏、地图管理、地图库的 [⋯]→导出… 都进这一页，预先勾好调用的那张 / 那一集；单张无子图也进来（看检查结果）。
//   一个 .trpgsave 地图包：带齐地图本地原件和用户的修改，书架不用预装；在线链接 / 服务只带链接，如实写「离线打开看不到，联网后自动加载」，不强制下载；
//   地址里带访问密钥 / 令牌的红框拦断并点名，[导出] 灰禁到去掉为止。进行中禁重复提交、可取消（0 写出）；失败顶部红条 + [重试]，勾选保留。只读窗口也能导出。
import { computed, onMounted, ref, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { downloadBytes } from '../download'
import { openExport } from '../saves/fileActions'
import MapManageTree from './MapManageTree.vue'
import { useCampaignSpace, useShelfSpace } from './manage-space'
import { toggleScene } from './manage-rows'
import { openSettings } from './open-settings'
import type { LinkReport } from '../../stores/map-export'

const props = defineProps<{ scope: 'campaign' | 'shelf'; picks: string[] }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const space = props.scope === 'campaign' ? useCampaignSpace() : useShelfSpace()
const selected = ref<Set<string>>(new Set())
const withBase = ref(true)
const withNotes = ref(true)
const withState = ref(false)
const q = ref('')
const report = ref<LinkReport | null>(null)
const checking = ref(false)
const phase = ref<'idle' | 'packing'>('idle')
const failure = ref('')
let ticket = 0
let cancelled = false

onMounted(async () => {
  if (props.scope === 'shelf') await map.shelfSave.loadShelf()
  let sel = new Set<string>()
  for (const id of props.picks) sel = toggleScene(sel, id, space.value.all, true)
  selected.value = sel
})
const ids = computed(() => space.value.all.filter((s) => selected.value.has(s._id)).map((s) => s._id))
const outside = computed(() => (props.scope === 'campaign' && withNotes.value ? map.outsideNotes(campaignPicks()) : { actor: 0, item: 0, entry: 0 }))
const people = computed(() => (props.scope === 'campaign' && ids.value.length ? map.peopleOn(campaignPicks()) : 0))
const campaignPicks = (): Array<{ id: string; base: boolean; notes: boolean; state: boolean }> => ids.value.map((id) => ({ id, base: withBase.value, notes: withNotes.value, state: withState.value }))
/** 打开 / 勾选 / 选项变了就重新检查（离线缺口、带密钥的地址）。 */
async function check(): Promise<void> {
  const n = ++ticket
  report.value = null
  if (!ids.value.length) return
  checking.value = true
  try {
    const r = props.scope === 'campaign' ? await map.exportLinkReport('campaign', campaignPicks()) : await map.exportLinkReport('shelf', ids.value, { all: false, images: withBase.value, notes: withNotes.value })
    if (n === ticket) report.value = r
  } catch (e) { if (n === ticket) failure.value = e instanceof Error ? e.message : String(e) } finally { if (n === ticket) checking.value = false }
}
watch([ids, withBase, withNotes, withState], () => { failure.value = ''; void check() })
const blocked = computed(() => (report.value?.unsafe.length ?? 0) > 0)
const canGo = computed(() => ids.value.length > 0 && !blocked.value && !checking.value && phase.value === 'idle')
const nLinks = computed(() => (report.value?.links.length ?? 0) + (report.value?.services.length ?? 0))
const stamp = (): string => new Date().toISOString().slice(0, 10).replace(/-/g, '')
const firstName = computed(() => space.value.all.find((s) => s._id === ids.value[0])?.name ?? '地图')

async function go(): Promise<void> {
  if (!canGo.value) return
  failure.value = ''; phase.value = 'packing'; cancelled = false
  try {
    const bytes = props.scope === 'campaign' ? await map.exportCampaign(campaignPicks()) : await map.exportShelf(ids.value, { all: false, images: withBase.value, notes: withNotes.value })
    if (cancelled) { phase.value = 'idle'; return }
    const n = ids.value.length
    downloadBytes(bytes, `地图包_${firstName.value.replace(/\s+/g, '_')}${n > 1 ? `等${n}张` : ''}_${stamp()}.trpgsave`)
    toast.success(`已导出 ${n} 张地图（${firstName.value}${n > 1 ? '等' : ''}）`)
    modal.done()
  } catch (e) { if (!cancelled) failure.value = e instanceof Error ? e.message : String(e) } finally { phase.value = 'idle' }
}
const cancelPack = (): void => { cancelled = true; phase.value = 'idle' }
const toBackup = (): void => openExport(undefined, 'backup')
const toSettings = (): void => { const s = ids.value[0]; if (s && props.scope === 'campaign') openSettings({ scene: s, tab: 'files' }) }
</script>

<template>
  <div class="mn-exp" data-testid="map-export">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="export-failure"><Icon name="warning" :size="14" />导出没成功：{{ failure }}<button class="trpg-btn trpg-btn--small" type="button" data-testid="export-retry" @click="go">重试</button></p>
    <div class="trpg-field">
      <span class="trpg-field__label">范围</span>
      <input v-model="q" class="trpg-input" type="search" placeholder="搜地图…" aria-label="搜地图" data-testid="export-search" autocomplete="off" />
      <MapManageTree class="mn-exp__tree" :space="space" mode="select" scenes-only v-model:query="q" :selected="selected" @update:selected="selected = $event" />
    </div>
    <div class="trpg-field">
      <span class="trpg-field__label">一起导出</span>
      <div class="mn-save__inc">
        <Checkbox v-model="withBase" data-testid="export-base">底图、版本与玩家版</Checkbox>
        <Checkbox v-model="withNotes" data-testid="export-notes">地图笔记</Checkbox>
        <Checkbox v-if="scope === 'campaign'" v-model="withState" data-testid="export-state">队伍位置（仅本战役）</Checkbox>
      </div>
    </div>
    <div class="trpg-field" data-testid="export-checks">
      <span class="trpg-field__label">检查结果</span>
      <p v-if="checking" class="lib-skel" data-testid="export-checking">正在检查…</p>
      <template v-else-if="report">
        <p v-if="outside.actor + outside.item + outside.entry" class="trpg-field__hint mn-form__hint" data-testid="export-outside"><Icon name="info" :size="14" />带走的笔记还放在{{ [outside.actor && `${outside.actor} 处人物`, outside.item && `${outside.item} 处物品`, outside.entry && `${outside.entry} 处资料条目`].filter(Boolean).join('、') }}上：放在那里这件事不随包带走，对方那边要自己再放一次（不会按名字自动配对）。</p>
        <p v-if="people" class="trpg-field__hint mn-form__hint" data-testid="export-people"><Icon name="info" :size="14" />{{ people }} 处连着人物、物品：放进别的战役会连不上，带回来自动接上。</p>
        <p v-if="nLinks" class="trpg-field__hint mn-form__hint" data-testid="export-offline"><Icon name="info" :size="14" />{{ nLinks }} 处是在线链接 / 服务：离线打开时看不到，联网后自动加载。</p>
        <p v-else-if="ids.length && !report.iconLinks.length" class="trpg-field__hint mn-form__hint" data-testid="export-ok"><Icon name="check-circle" :size="14" />没有发现问题，离线也能完整打开。</p>
        <p v-if="report.iconLinks.length" class="trpg-field__hint mn-form__hint" data-testid="export-icon-links"><Icon name="info" :size="14" />图标：已有的离线副本会一起带上；有 {{ report.iconLinks.length }} 个图标只有网址、没有离线副本，对方打开时要联网才能看到（{{ report.iconLinks.slice(0, 3).map((i) => i.label).join('、') }}{{ report.iconLinks.length > 3 ? ' 等' : '' }}）。</p>
        <div v-for="u in report.unsafe" :key="u.name" class="mn-exp__bad" role="alert" data-testid="export-unsafe"><Icon name="warning" :size="16" /><span>不能导出：「{{ u.name }}」的地址里带着访问密钥，导出会把密钥一起交出去。请先去掉密钥再导出。</span><button v-if="scope === 'campaign'" class="trpg-btn trpg-btn--small" type="button" data-testid="export-to-settings" @click="toSettings">去地图设置</button></div>
      </template>
      <p v-else-if="!ids.length" class="trpg-field__hint">先在上面勾选要导出的地图。</p>
    </div>
    <div class="mn-exp__foot">
      <button class="lib-link mn-exp__backup" type="button" data-testid="export-backup-link" @click="toBackup">要备份全部存档与设置？去存档抽屉的「导出」→ 备份</button>
      <div class="mn-form__actions">
        <button class="trpg-btn" type="button" data-testid="export-cancel" @click="phase === 'packing' ? cancelPack() : modal.done()">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canGo" data-testid="export-go" @click="go">{{ phase === 'packing' ? '正在打包…' : ids.length ? `导出（${ids.length} 张）` : '导出' }}</button>
      </div>
    </div>
  </div>
</template>
