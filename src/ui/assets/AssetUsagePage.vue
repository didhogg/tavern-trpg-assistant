<script setup lang="ts">
// 用在哪 A07（设计 §11.3）：这份文件被谁用着。打开才查（素材页浏览不扫存档），结果带查到时间，[重新查] 才刷新。
//   三种数分开：同一份文件的其他素材卡 / 放置处（当前战役、其他存档、地图库）/ 历史保留（最近删除的存档）；标题只写「用在 N 处」。
//   能定位的只有当前打开的那张地图上的点（[定位]）；别的只查到存档一级，照实写「要打开存档才能看」，不假装能跳。
import { computed, markRaw, onMounted, ref } from 'vue'
import { usageOfCard, type UsageReport } from '../../core/assets/usage'
import { iconDependencies } from '../../core/map/icon-resolve'
import { tileUsages } from '../../core/map/tile-usage'
import { tokenImageUsages, type PersonImage, type TokenUsage } from '../../core/map/token-usage'
import { tileCorners } from '../../core/map/scene-frame'
import { assetHashOf } from '../../core/files/asset-ref'
import { featureName, selectKindOf } from '../../core/map/layers'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { useMapTokensStore } from '../../stores/map-tokens'
import { tokenFlags } from '../../core/map/token-data'
import { useModalStore } from '../../stores/modal'
import { useUiStore } from '../../stores/ui'
import { openLoadConfirm } from '../saves/actions'
import AssetDetailPage from './AssetDetailPage.vue'

const props = defineProps<{ cardId: string; readOnly?: boolean }>()
const app = useAppStore()
const campaign = useCampaignStore()
const map = useMapStore()
const tokens = useMapTokensStore()
const ui = useUiStore()
const modal = useModalStore()
const svc = app.svc()
const report = ref<UsageReport | null>(null)
const name = ref('')
const busy = ref(false)
const error = ref('')
const saves = ref<Record<string, { id: string; name: string; ruleId: string; ownerKey: string; ownerLabel: string }>>({})
const objects = ref<Array<{ key: string; layer: string; name: string; scene?: string }>>([])
/** 这份文件当图块贴图的摆放（按场景 + 楼层；当前战役里查得到的）。 */
const tilePlaces = ref<Array<{ scene: string; sceneName: string; level: string; levelName: string; count: number; firstId: string }>>([])

/** 当前战役里画着这张图的棋子、默认棋子图设成它的人物。 */
const tokenPlaces = ref<TokenUsage[]>([]), tokenPersons = ref<Array<{ id: string; name: string }>>([])
interface Row { label: string; id?: string; owner?: string; count: number }
const group = (kind: string): Row[] => report.value?.groups.find((g) => g.kind === kind)?.holders ?? []
const mine = computed(() => campaign.owner?.ownerKey ?? '')
const current = computed(() => group('workspace').filter((r) => r.owner === mine.value))
const otherWorkspace = computed(() => group('workspace').filter((r) => r.owner !== mine.value))
const total = computed(() => report.value?.placements ?? 0)
const timeText = computed(() => (report.value ? new Date(report.value.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) : ''))
const shelf = computed(() => [...group('shelf-version'), ...group('shelf-draft')])
const recentUse = computed(() => group('settings').some((r) => r.label.includes('assets.recent')))
const otherSettings = computed(() => group('settings').filter((r) => !r.label.includes('assets.recent')))

/** 当前打开的这张地图上，用到这份文件的点（能定位的只有这些）。 */
function scanMap(hash: string | null): void {
  objects.value = []; tilePlaces.value = []; tokenPlaces.value = []; tokenPersons.value = []
  if (!hash) return
  const found = tokenImageUsages(map.wholeMap, (campaign.workspace?.data.kernel as { actors?: PersonImage[] } | undefined)?.actors ?? [], hash)
  tokenPlaces.value = map.local?.sight === 'limited' ? found.tokens.filter((t) => !tokenFlags(tokens.spot(t.scene, t.id)?.token).secret) : found.tokens
  tokenPersons.value = found.persons
  try { tilePlaces.value = tileUsages(map.scenes as never, { limited: map.local?.sight === 'limited' }).filter((u) => assetHashOf(u.src) === hash).flatMap((u) => u.places) } catch { tilePlaces.value = [] }
  try {
    for (const layer of map.allLayers) for (const f of layer.features) {
      // 用到这份文件的点 = 持有它的任何一级（单点 / 分类 / 地图自带 / 图层默认），不只是画面上显示的那一张
      if (iconDependencies(layer, f).some((ic) => [ic.src, ic.copy].some((s) => assetHashOf(s) === hash))) objects.value.push({ key: `${layer.id}/${f.id}`, layer: layer.name ?? '', name: featureName(layer, f) || '未命名', ...(layer.scene ? { scene: layer.scene } : {}) })
    }
  } catch { objects.value = [] }
}
async function run(): Promise<void> {
  busy.value = true; error.value = ''
  try {
    const card = await svc.assetCenter.store.get(props.cardId)
    if (!card) { error.value = '这个素材已经不在了'; return }
    name.value = card.name
    report.value = await usageOfCard(svc.db, card, svc.now)
    const ids = group('save').concat(group('recent-deleted-save')).map((r) => r.id).filter((x): x is string => !!x)
    const rows = await svc.db.saves.bulkGet(ids)
    saves.value = Object.fromEntries(rows.filter((s): s is NonNullable<typeof s> => !!s).map((s) => [s.id, { id: s.id, name: s.name, ruleId: s.ruleId, ownerKey: s.ownerKey, ownerLabel: s.ownerLabel ?? s.ownerKey }]))
    scanMap(report.value.hash)
  } catch (e) { error.value = `没查成：${e instanceof Error ? e.message : String(e)}` } finally { busy.value = false }
}
onMounted(run)

const saveRows = computed(() => group('save').map((r) => ({ ...r, save: r.id ? saves.value[r.id] : undefined })))
const whyNoOpen = (s: { ownerKey: string } | undefined): string => (!s ? '这份存档找不到了' : props.readOnly || campaign.readOnly ? '这个窗口只能查看，不能读档' : s.ownerKey !== mine.value ? '这是别的角色卡的存档，先切到那张角色卡' : '')
const openSave = (s: NonNullable<(typeof saveRows.value)[number]['save']>): void => openLoadConfirm(s)
function locateTile(p: { scene: string; level: string; firstId: string }): void {
  modal.closeThen(async () => {
    ui.go('map')
    if (map.current?._id !== p.scene) await map.open(p.scene)
    if (p.level) map.openLevel(p.level)
    map.select('tile', p.firstId)
    const t = map.sceneTiles.find((x) => x.id === p.firstId)
    if (t) { const c = tileCorners(t); map.focusOn({ x: (c[0]![0] + c[2]![0]) / 2, y: (c[0]![1] + c[2]![1]) / 2 }) }
  }, true)
}
function locateToken(t: TokenUsage): void {
  modal.closeThen(async () => {
    ui.go('map')
    if (map.current?._id !== t.scene) await map.open(t.scene)
    map.openThing(`tokens:${t.id}`)
  }, true)
}
function locate(o: { key: string; scene?: string }): void {
  modal.closeThen(async () => {
    ui.go('map')
    if (o.scene && map.current?._id !== o.scene) await map.open(o.scene)
    const h = map.featureAt(o.key)
    const p = map.featurePoint(o.key)
    if (h) map.select(selectKindOf(h.layer), o.key)
    if (p) map.focusOn(p)
  }, true)
}
function openCard(id: string): void { modal.push({ key: `asset-edit:${id}`, title: '素材', component: markRaw(AssetDetailPage), variant: 'dialog', width: 560, height: 640, props: { id, readOnly: props.readOnly } }) }
const title = computed(() => (report.value?.hash ? `这份文件用在 ${total.value} 处` : `这张图用在 ${total.value} 处`))
</script>

<template>
  <div class="as-usage" data-testid="asset-usage">
    <header class="as-usage__head">
      <strong data-testid="asset-usage-title">「{{ name }}」{{ title }}</strong>
      <small v-if="report">查到时间 {{ timeText }}</small>
      <button class="trpg-btn trpg-btn--small" type="button" :disabled="busy" data-testid="asset-usage-refresh" @click="run">{{ busy ? '查询中…' : '重新查' }}</button>
    </header>
    <p v-if="error" class="as-edit__error" role="alert">{{ error }}</p>
    <p v-else-if="busy && !report" class="ps-drawer-note">正在查谁在用……</p>
    <template v-if="report">
      <p v-for="f in report.failed" :key="f" class="as-edit__error" role="alert" data-testid="asset-usage-failed">这一类没查成：{{ f }}<button class="trpg-btn trpg-btn--small" type="button" @click="run">重试</button></p>
      <p class="as-edit__hint" data-testid="asset-usage-split">素材卡 {{ report.sameFileCards.length + 1 }} 张用着这个文件 · 放置 {{ current.reduce((n, r) => n + r.count, 0) + otherWorkspace.reduce((n, r) => n + r.count, 0) + shelf.reduce((n, r) => n + r.count, 0) }} 处 · 历史保留 {{ saveRows.reduce((n, r) => n + r.count, 0) + group('recent-deleted-save').reduce((n, r) => n + r.count, 0) }} 处</p>
      <section v-if="report.sameFileCards.length" class="as-usage__sec"><h4>同一份文件的其他素材（{{ report.sameFileCards.length }}）</h4>
        <ul><li v-for="c in report.sameFileCards" :key="c.id"><span>{{ c.name }}</span><button class="trpg-btn trpg-btn--small" type="button" :data-testid="`usage-open-card`" @click="openCard(c.id)">打开</button></li></ul>
      </section>
      <section class="as-usage__sec"><h4>当前战役（{{ current.reduce((n, r) => n + r.count, 0) }}）</h4>
        <ul v-if="objects.length"><li v-for="o in objects" :key="o.key"><span>图层{{ o.layer ? `「${o.layer}」` : '' }} · 对象「{{ o.name }}」图标</span><button class="trpg-btn trpg-btn--small" type="button" data-testid="usage-locate" @click="locate(o)">定位</button></li></ul>
        <ul v-if="tilePlaces.length" data-testid="usage-tiles"><li v-for="p in tilePlaces" :key="`${p.scene}:${p.level}`"><span>地图「{{ p.sceneName || '未命名' }}」{{ p.levelName ? ` · ${p.levelName}` : '' }} · 图块 {{ p.count }} 件</span><button class="trpg-btn trpg-btn--small" type="button" data-testid="usage-locate-tile" @click="locateTile(p)">定位</button></li></ul>
        <ul v-if="tokenPlaces.length" data-testid="usage-tokens"><li v-for="t in tokenPlaces" :key="`${t.scene}:${t.id}`"><span>地图「{{ t.sceneName }}」 · 棋子「{{ t.name }}」{{ t.folded ? '（收在队伍里）' : '' }}</span><button v-if="!t.folded" class="trpg-btn trpg-btn--small" type="button" data-testid="usage-locate-token" @click="locateToken(t)">定位</button></li></ul>
        <ul v-if="tokenPersons.length" data-testid="usage-token-persons"><li v-for="p in tokenPersons" :key="p.id"><span>人物「{{ p.name }}」的默认棋子图</span></li></ul>
        <p v-if="current.length" class="as-edit__hint">{{ objects.length || tilePlaces.length || tokenPlaces.length || tokenPersons.length ? '这里列的是这份战役当前地图数据里查到的对象；其余的（存档里的旧数据）只能查到「用到了」。' : '在这份战役数据里用到了；具体在哪张地图，要打开那张地图才能看。' }}</p>
        <p v-else-if="!objects.length && !tilePlaces.length && !tokenPlaces.length && !tokenPersons.length" class="as-edit__hint">没有</p>
      </section>
      <section v-if="otherWorkspace.length" class="as-usage__sec"><h4>别的战役的当前数据（{{ otherWorkspace.length }}）</h4><ul><li v-for="r in otherWorkspace" :key="r.label"><span>{{ r.label }}</span></li></ul></section>
      <section v-if="saveRows.length" class="as-usage__sec"><h4>其他存档（{{ saveRows.length }}）</h4>
        <ul><li v-for="r in saveRows" :key="r.id" data-testid="usage-save-row"><span>{{ r.label }}<small class="as-edit__hint"> 用到了这份文件；具体在哪，要打开存档才能看</small></span>
          <span class="as-usage__act"><button class="trpg-btn trpg-btn--small" type="button" :disabled="!!whyNoOpen(r.save)" data-testid="usage-open-save" @click="r.save && openSave(r.save)">打开存档…</button><small v-if="whyNoOpen(r.save)" class="as-edit__hint">{{ whyNoOpen(r.save) }}</small></span></li></ul>
      </section>
      <section v-if="group('recent-deleted-save').length" class="as-usage__sec"><h4>最近删除的存档（{{ group('recent-deleted-save').length }}）</h4><ul><li v-for="r in group('recent-deleted-save')" :key="r.id"><span>{{ r.label }}</span><small class="as-edit__hint">先恢复存档才能打开</small></li></ul></section>
      <section class="as-usage__sec"><h4>地图库（{{ shelf.reduce((n, r) => n + r.count, 0) }}）</h4><p v-if="shelf.length" class="as-edit__hint">{{ shelf.map((r) => r.label).join('、') }}里用到了</p><p v-else class="as-edit__hint">没有</p></section>
      <p v-if="recentUse || otherSettings.length" class="as-edit__hint" data-testid="usage-recent">{{ recentUse ? '「最近用过」的记录里有它。' : '' }}{{ otherSettings.map((r) => r.label).join('、') }}</p>
    </template>
  </div>
</template>
