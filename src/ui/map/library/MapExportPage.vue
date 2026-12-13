<script setup lang="ts">
// 统一地图导出（设计稿 §8.5.3）：从哪点导出范围就是哪，同一个组件三种形态——
//   ① 没有子图的单图：只显示本体摘要 + 包含内容；② 带子图的父节点：以它为根的树多选（默认全选子树，[仅选本图] [全选子树]）；
//   ③ 地图集：整集的树多选（[全选] [全不选] [展开全部]）。顶部「全局包含内容」，每行 [随全局 ▾] 点了才原地展开这张图专属的包含项。
//   战役侧：地图库原图与底图 / 笔记与参考图 / 局面状态（默认不勾）；书架侧：版本（仅最新 / 全部）/ 底图与参考图 / 笔记，没有局面状态。
//   统一导出 .trpgsave（format: 'trpg-map'），保留地图集和父子层级。
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useMapLibraryStore } from '../../../stores/map-library'
import { useModalStore } from '../../../stores/modal'
import { useToastStore } from '../../../stores/toast'
import type { MapExportCounts } from '../../../stores/map-export'
import { buildTree, descendantsOf, flattenTree } from '../../../core/map/tree'
import type { SceneData } from '../../../core/map/data'
import Checkbox from '../../kit/Checkbox.vue'
import Icon from '../../kit/Icon.vue'
import Segmented from '../../kit/Segmented.vue'
import { downloadBytes } from '../../download'
import { formatBytes } from '../../format'
import { sceneFacts } from '../facts'
import { reportError } from '../actions'
import { dayOf } from './labels'

const props = defineProps<{ side: 'campaign' | 'shelf'; scene?: string; atlas?: string }>()
const map = useMapStore()
const lib = useMapLibraryStore()
const modal = useModalStore()
const toast = useToastStore()
const shelf = props.side === 'shelf'
onMounted(async () => { if (shelf) try { await map.loadCatalog() } catch (e) { reportError(e, '读地图库没成功') } })

// ───────── 范围：从哪点导出就是哪 ─────────
const pool = computed<SceneData[]>(() => (shelf ? map.shelfView.scenes : map.scenes))
const atlasOfScene = (s: SceneData) => (shelf ? map.shelfAtlasOf(s._id) : map.atlasOf(s))
const rows = computed(() => {
  if (props.atlas) return flattenTree(buildTree(pool.value.filter((s) => atlasOfScene(s) === props.atlas)))
  const root = pool.value.find((s) => s._id === props.scene)
  if (!root) return []
  const same = pool.value.filter((s) => atlasOfScene(s) === atlasOfScene(root))
  const kids = descendantsOf(same, root._id)
  const all = flattenTree(buildTree(same.filter((s) => s._id === root._id || kids.has(s._id))))
  const base = all.find((r) => r.scene._id === root._id)?.depth ?? 0
  return all.filter((r) => r.scene._id === root._id || kids.has(r.scene._id)).map((r) => ({ ...r, depth: r.depth - base }))
})
const form = computed(() => (props.atlas ? 3 : rows.value.length > 1 ? 2 : 1))
const rootName = computed(() => (props.atlas ? (shelf ? map.shelfAtlases : map.atlasList).find((a) => a._id === props.atlas)?.name ?? '未归类' : rows.value[0]?.scene.name ?? ''))
const picked = reactive(new Set<string>(rows.value.map((r) => r.scene._id)))
watch(rows, (list) => { if (!picked.size) for (const r of list) picked.add(r.scene._id) })
const collapsed = reactive(new Set<string>())
const parentOf = (s: SceneData) => (s.flags?.['trpg-assistant'] as { parent?: string } | undefined)?.parent ?? null
const hiddenByFold = (s: SceneData): boolean => { for (let p = parentOf(s); p; p = parentOf(pool.value.find((x) => x._id === p) ?? ({} as SceneData))) if (collapsed.has(p)) return true; return false }
const shownRows = computed(() => rows.value.filter((r) => !hiddenByFold(r.scene)))
const hasKids = (id: string) => rows.value.some((r) => parentOf(r.scene) === id)

// ───────── 包含内容：全局 + 单行覆盖 ─────────
interface Inc { base: boolean; notes: boolean; state: boolean }
const global = reactive<Inc>({ base: true, notes: true, state: false })
const overrides = reactive(new Map<string, Inc>())
const openOverride = ref<string | null>(null)
const incOf = (id: string): Inc => overrides.get(id) ?? global
function override(id: string): Inc { if (!overrides.has(id)) overrides.set(id, { ...global }); return overrides.get(id)! }
const versionMode = ref<'latest' | 'all'>('latest')
const multiVersion = computed(() => rows.value.some((r) => (lib.baseOf(r.scene._id)?.versions.length ?? 0) > 1))
const VERSION_OPTS = computed(() => [{ value: 'latest', label: '仅最新' }, { value: 'all', label: '全部历史版本' }])

// 每张图的真实条数（0 = 灰掉写「没有」）
const counts = reactive(new Map<string, MapExportCounts>())
watch(rows, async (list) => {
  for (const r of list) if (!counts.has(r.scene._id)) try {
    if (shelf) {
      const v = lib.baseOf(r.scene._id)?.versions.at(-1); const d = v ? lib.lookup(v) : undefined
      counts.set(r.scene._id, { features: d ? d.layers.reduce((n, l) => n + (Array.isArray((l.data as { features?: unknown[] } | undefined)?.features) ? (l.data as { features: unknown[] }).features.length : 0), 0) : 0, notes: d?.notes.length ?? 0, state: 0, images: 0, bytes: 0 })
    } else counts.set(r.scene._id, await map.campaignCounts(r.scene._id))
  } catch (e) { console.error('[trpg-assistant] 数导出条数失败', e) }
}, { immediate: true })
const fromShelf = (id: string) => !shelf && !!map.sceneMark(id).map
const rowState = (s: SceneData) => {
  if (shelf) { const b = lib.baseOf(s._id); return b ? `${b.versions.length > 1 ? `共 ${b.versions.length} 个版本` : 'v1'}` : '' }
  const m = map.sceneMark(s._id)
  return m.kind === 'new' ? '仅本战役' : m.kind === 'changed' ? `库 v${m.seq ?? '?'} 已改 ${m.changes}` : `库 v${m.seq ?? '?'} 原样`
}
const countText = (id: string) => { const c = counts.get(id); return c ? `要素 ${c.features} · 笔记 ${c.notes}` : '…' }

// ───────── 预估大小 + 导出 ─────────
const chosen = computed(() => rows.value.filter((r) => picked.has(r.scene._id)).map((r) => r.scene._id))
const size = ref<number | null>(null)
let seq = 0
watch([chosen, () => ({ ...global }), () => [...overrides.entries()].map(([k, v]) => `${k}:${v.base}${v.notes}${v.state}`).join(), versionMode], async () => {
  const n = ++seq
  size.value = null
  if (!chosen.value.length) return
  try {
    const bytes = shelf
      ? await map.estimate('shelf', chosen.value, { all: versionMode.value === 'all', images: global.base, notes: global.notes })
      : await map.estimate('campaign', chosen.value.map((id) => ({ id, ...incOf(id), base: incOf(id).base && fromShelf(id) })))
    if (n === seq) size.value = bytes
  } catch (e) { if (n === seq) size.value = null; console.error('[trpg-assistant] 估算导出大小失败', e) }
}, { immediate: true, deep: true })
const day = dayOf({ createdAt: Date.now() })
const fileName = computed(() => `${(rootName.value || '地图').replace(/[\\/:*?"<>|]/g, '_')}${form.value === 2 ? '_子树' : ''}_${day}.trpgsave`)
const busy = ref(false)
async function run(): Promise<void> {
  busy.value = true
  try {
    const bytes = shelf
      ? await map.exportShelf(chosen.value, { all: versionMode.value === 'all', images: global.base, notes: global.notes })
      : await map.exportCampaign(chosen.value.map((id) => ({ id, ...incOf(id), base: incOf(id).base && fromShelf(id) })))
    downloadBytes(bytes, fileName.value)
    toast.success(`已导出 ${chosen.value.length} 张图`)
    if (modal.depth > 1) modal.pop(); else modal.close(true)
  } catch (e) { reportError(e, '导出没成功') } finally { busy.value = false }
}
const anyFromShelf = computed(() => chosen.value.some(fromShelf))
const totalState = computed(() => chosen.value.reduce((n, id) => n + (counts.get(id)?.state ?? 0), 0))
const totalNotes = computed(() => chosen.value.reduce((n, id) => n + (counts.get(id)?.notes ?? 0), 0))
</script>

<template>
  <div class="trpg-drawer" data-testid="map-export" :data-form="form">
    <div class="trpg-drawer__body map-form">
      <p v-if="form === 1 && rows[0]" class="map-pos__hint" data-testid="map-export-body">地图本体（必带）：{{ sceneFacts(rows[0].scene) }} · 地理要素 {{ counts.get(rows[0].scene._id)?.features ?? '…' }} 项<template v-if="counts.get(rows[0].scene._id)?.bytes"> · 约 {{ formatBytes(counts.get(rows[0].scene._id)!.bytes) }}</template></p>

      <div class="map-card-box" data-testid="map-export-global">
        <span class="map-form__label">{{ form === 1 ? `包含内容（来自${shelf ? '地图库书架' : '当前战役'}）` : '全局包含内容（默认应用到下方全部已勾选地图）' }}</span>
        <template v-if="shelf">
          <div v-if="multiVersion" class="map-form__inline"><span>导出版本：</span><Segmented v-model="versionMode" :options="VERSION_OPTS" label="导出哪些版本" /></div>
          <Checkbox v-model="global.base" data-testid="map-export-images">底图与参考图文件</Checkbox>
          <Checkbox :model-value="!!totalNotes && global.notes" :disabled="!totalNotes" data-testid="map-export-notes" @update:model-value="(v: boolean) => (global.notes = v)">地点与地图笔记<template v-if="totalNotes">（{{ totalNotes }} 条）</template><template v-else>（没有）</template></Checkbox>
        </template>
        <template v-else>
          <Checkbox v-if="anyFromShelf" v-model="global.base" data-testid="map-export-base">地图库原图与底图<span class="map-pos__hint">（取消勾选只导纯改动，收的那边书架里要有这张图）</span></Checkbox>
          <Checkbox :model-value="!!totalNotes && global.notes" :disabled="!totalNotes" data-testid="map-export-notes" @update:model-value="(v: boolean) => (global.notes = v)">地点与地图笔记及参考图<template v-if="totalNotes">（{{ totalNotes }} 条）</template><template v-else>（没有）</template></Checkbox>
          <Checkbox :model-value="!!totalState && global.state" :disabled="!totalState" data-testid="map-export-state" @update:model-value="(v: boolean) => (global.state = v)">局面状态：队伍位置、行程、棋子、迷雾、团记录<template v-if="totalState">（{{ totalState }} 项，默认不带）</template><template v-else>（没有）</template></Checkbox>
        </template>
      </div>

      <template v-if="form > 1">
        <div class="map-mrow__btns">
          <span class="map-form__label">{{ form === 2 ? '选择要导出的地图（保留父子层级作为一棵树合集导出）' : `地图列表（共 ${rows.length} 张，已选 ${chosen.length} 张）` }}</span>
          <template v-if="form === 2">
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-export-only-root" @click="picked.clear(); picked.add(rows[0]!.scene._id)">仅选本图</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-export-all" @click="rows.forEach((r) => picked.add(r.scene._id))">全选子树</button>
          </template>
          <template v-else>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-export-all" @click="rows.forEach((r) => picked.add(r.scene._id))">全选</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-export-none" @click="picked.clear()">全不选</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="collapsed.clear()">展开全部</button>
          </template>
        </div>
        <ul class="map-atlas__rows map-export__rows">
          <li v-for="r in shownRows" :key="r.scene._id" class="map-mrow" data-testid="map-export-row">
            <div class="map-mrow__line">
              <Checkbox :model-value="picked.has(r.scene._id)" :label="`选 ${r.scene.name}`" @update:model-value="(v: boolean) => (v ? picked.add(r.scene._id) : picked.delete(r.scene._id))" />
              <button v-if="hasKids(r.scene._id)" class="map-row__twist" type="button" :aria-label="collapsed.has(r.scene._id) ? '展开下级' : '收起下级'" @click="collapsed.has(r.scene._id) ? collapsed.delete(r.scene._id) : collapsed.add(r.scene._id)"><Icon :name="collapsed.has(r.scene._id) ? 'caret-right' : 'caret-down'" :size="14" /></button>
              <span class="map-mrow__name" :style="{ paddingLeft: `${r.depth * 14}px` }">{{ r.scene.name }}</span>
              <span class="map-mrow__facts">{{ sceneFacts(r.scene) }} · {{ rowState(r.scene) }} · {{ countText(r.scene._id) }}</span>
              <span class="map-mrow__acts">
                <span v-if="!picked.has(r.scene._id)" class="map-mrow__done">未勾选</span>
                <button v-else-if="!shelf" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-expanded="openOverride === r.scene._id" data-testid="map-export-override" @click="openOverride = openOverride === r.scene._id ? null : r.scene._id">{{ overrides.has(r.scene._id) ? '已单独设' : '随全局' }} <Icon :name="openOverride === r.scene._id ? 'caret-up' : 'caret-down'" :size="12" /></button>
              </span>
            </div>
            <div v-if="openOverride === r.scene._id && picked.has(r.scene._id)" class="map-mrow__body" data-testid="map-export-override-box">
              <div class="map-mrow__btns"><span class="map-form__label">单独调整「{{ r.scene.name }}」的包含内容</span><button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="map-export-reset" @click="overrides.delete(r.scene._id)">恢复随全局</button></div>
              <Checkbox v-if="fromShelf(r.scene._id)" :model-value="incOf(r.scene._id).base" @update:model-value="(v: boolean) => (override(r.scene._id).base = v)">地图库原图与底图</Checkbox>
              <Checkbox :model-value="!!counts.get(r.scene._id)?.notes && incOf(r.scene._id).notes" :disabled="!counts.get(r.scene._id)?.notes" @update:model-value="(v: boolean) => (override(r.scene._id).notes = v)">笔记与参考图<template v-if="counts.get(r.scene._id)?.notes">（{{ counts.get(r.scene._id)!.notes }} 条）</template><template v-else>（没有）</template></Checkbox>
              <Checkbox :model-value="!!counts.get(r.scene._id)?.state && incOf(r.scene._id).state" :disabled="!counts.get(r.scene._id)?.state" @update:model-value="(v: boolean) => (override(r.scene._id).state = v)">局面状态<template v-if="counts.get(r.scene._id)?.state">（{{ counts.get(r.scene._id)!.state }} 项）</template><template v-else>（没有）</template></Checkbox>
            </div>
          </li>
        </ul>
      </template>
    </div>
    <footer class="trpg-drawer__bottom trpg-drawer__bottom--confirm">
      <span class="map-pos__hint" data-testid="map-export-file">{{ form === 2 ? `已选 ${chosen.length} 张图（树合集） · ` : '' }}文件名：{{ fileName }} · {{ size === null ? '正在估算…' : `约 ${formatBytes(size)}` }}</span>
      <button class="trpg-btn" type="button" @click="modal.depth > 1 ? modal.pop() : modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !chosen.length" data-testid="map-export-ok" @click="run">{{ form === 1 ? '导出文件' : `导出 ${chosen.length} 张图` }}</button>
    </footer>
  </div>
</template>
