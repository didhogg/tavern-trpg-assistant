<script setup lang="ts">
// D05 左栏「地图」树（设计 §5.2 / C1 / C2 / a5fe6510 M2）：集 → 递归地图 → 层级，裁剪到层级。
// 行：[展开箭头] [⋮⋮ 拖柄] [!] 图标 名称 标签/份数 [⋯]。拖放三分区、触屏禁用拖放（走 [⋯] 等价操作）、0 卡死兜底、搜索高亮在这里。
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { levelsOf, type SceneData } from '../../core/map/data'
import { levelLine, sceneSecondary } from '../../core/map/row-info'
import { atlasOfScene, scenesIn } from '../../core/map/atlas'
import { breadcrumbOf, noParentChoice } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import IssuePopover from '../kit/IssuePopover.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { planDrop, zoneOf, type DropPlan, type DropTarget, type Zone } from './drop-plan'
import { useMapNav } from './nav'
import { openAddMap } from './add-map'
import { openNewBlank } from './open-new-blank'
import { openSettings } from './open-settings'
import { ancestorsOf, defaultOpenAtlas, indentOf, LOOSE_ID, treeRows, type TreeRow } from './tree-model'
import { openEditAtlas, openMergeVersion, openMoveAtlas, openMoveParent } from './tree-dialogs'
import { closedScene, initialised, openAtlas, showScene, toggleAtlas, toggleScene } from './tree-state'
import { useTreeIssues } from './tree-issues'
import { NO_PARENT_TIP, READ_ONLY_TIP } from './texts'

const props = defineProps<{ query: string }>()
const emit = defineEmits<{ picked: []; clear: [] }>()
const map = useMapStore()
const nav = useMapNav()
const toast = useToastStore()
const { levelIssues, sceneIssues } = useTreeIssues()
const root = ref<HTMLElement | null>(null)
const portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined)

/** 地图集编号 → 里面的图（未归类 = LOOSE_ID）。 */
const byAtlas = computed(() => { const m = new Map<string, readonly SceneData[]>(); for (const a of map.atlasList) m.set(a._id, map.scenesOf(a._id)); m.set(LOOSE_ID, map.loose); return m })
const atlasName = (id: string): string => (id === LOOSE_ID ? '未归类' : map.atlasList.find((a) => a._id === id)?.name ?? '')
const sceneById = (id: string): SceneData | undefined => map.scenes.find((s) => s._id === id)
/** 统一的灰字（设计 §5.4 M1，六处地图行共用一个算法 core/map/row-info.ts）。 */
function secondaryOf(sceneId: string): string { const s = sceneById(sceneId); return s ? sceneSecondary(s) : '' }
function levelDetail(sceneId: string, levelId: string): string {
  const l = levelsOf(sceneById(sceneId) ?? ({ _id: '', name: '' } as SceneData)).find((x) => x._id === levelId)
  if (!l) return ''
  const ln = levelLine(l, 0)
  return [ln.title.slice(l.name.length).trim(), ln.detail].filter(Boolean).join(' · ')
}
const atlasOfId = (id: string): string => { for (const [a, list] of byAtlas.value) if (list.some((s) => s._id === id)) return a; return LOOSE_ID }

if (!initialised.value) { openAtlas.value = defaultOpenAtlas(map.atlasId); initialised.value = true }
const match = computed(() => map.treeMatch(props.query))
const rows = computed<TreeRow[]>(() => treeRows({ atlases: map.atlasList.map((a) => ({ id: a._id, name: a.name })), scenes: byAtlas.value, levelsOf, openAtlas: openAtlas.value, closedScene: closedScene.value, match: match.value }))
const noMatch = computed(() => !!match.value && match.value.keep.size === 0)
const factsOf = (id: string) => map.rowFacts(id)
const tagOf = (id: string): { text: string; tip: string } | null => { const st = factsOf(id)?.state; return st === 'blank' ? { text: '空白', tip: '空白图：还没有底图或数据' } : st === 'data' ? { text: '仅数据', tip: '只有数据，没有底图图片' } : null }

// 当前图变了（搜索跳转、历史后退…）：把它所在的集和上级链展开，并滚到可见
watch(() => map.current?._id, async (id) => {
  const s = id ? sceneById(id) : null
  if (!s) return
  showScene(atlasOfId(s._id), ancestorsOf(byAtlas.value.get(atlasOfId(s._id)) ?? [], s._id))
  await nextTick()
  root.value?.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'nearest' })
}, { immediate: true, flush: 'post' })

// ───────── 行操作 ─────────
function pickScene(id: string): void { if (nav.go({ scene: id }, 'tree')) emit('picked') }
function pickLevel(scene: string, level: string): void { if (nav.go({ scene, level }, 'tree')) emit('picked') }
function atlasMenu(r: Extract<TreeRow, { kind: 'atlas' }>): MenuItem[] {
  const ro = map.readOnly
  return [
    { key: 'edit-atlas', label: '编辑名称与简介…', icon: 'pencil-simple', disabled: ro, reason: ro ? READ_ONLY_TIP : undefined },
    { key: 'import-in-atlas', label: '导入到此集…', icon: 'upload-simple', disabled: ro, reason: ro ? READ_ONLY_TIP : undefined },
    { key: 'new-in-atlas', label: '新建空白地图…', icon: 'plus', disabled: ro, reason: ro ? READ_ONLY_TIP : undefined },
  ].map((m) => ({ ...m, key: `${m.key}:${r.id}` }))
}
/** 这张图在它所在的集里一个能选的上级都没有（和「改上级」弹窗用同一份候选）。 */
function noParent(id: string): boolean { const s = sceneById(id); return !!s && noParentChoice(scenesIn(map.mapView, atlasOfScene(map.mapView, s)), id) }
function sceneMenu(r: Extract<TreeRow, { kind: 'scene' }>): MenuItem[] {
  const ro = map.readOnly
  const reason = ro ? READ_ONLY_TIP : undefined
  return [
    { key: `settings:${r.id}`, label: '地图设置…', icon: 'gear' },
    { key: `import-in-scene:${r.id}`, label: '导入到此图…', icon: 'upload-simple', disabled: ro, reason },
    { key: `new-child:${r.id}`, label: '新建子地图…', icon: 'plus', disabled: ro, reason },
    { key: `tidy:${r.id}`, label: '整理层级位置', icon: 'arrows-down-up', disabled: ro, reason, children: [
      { key: `reparent:${r.id}`, label: '改上级…', disabled: ro || noParent(r.id), reason: ro ? reason : noParent(r.id) ? NO_PARENT_TIP : undefined },
      { key: `to-atlas:${r.id}`, label: '移至其他集…', disabled: ro, reason },
    ] },
  ]
}
function levelMenu(r: Extract<TreeRow, { kind: 'level' }>): MenuItem[] {
  const others = levelsOf(sceneById(r.scene) ?? ({ _id: '', name: '' } as SceneData)).filter((l) => l._id !== r.id)
  return [
    { key: `settings-level:${r.scene}|${r.id}`, label: '地图设置（本层与文件）…', icon: 'gear' },
    // 合并到其他楼层作为版本（D08-V）：给旧存档里「日夜被导成两层」的用；选完目标层再弹确认
    { key: `merge:${r.scene}|${r.id}`, label: '合并到其他楼层作为版本…', icon: 'stack', sep: true, disabled: map.readOnly || !others.length, ...(map.readOnly ? { reason: READ_ONLY_TIP } : {}),
      children: others.map((l) => { const why = map.mergeFloorBlocker(r.scene, r.id, l._id); return { key: `merge-into:${r.scene}|${r.id}|${l._id}`, label: `并入「${l.name}」`, disabled: !!why, ...(why ? { reason: why } : {}) } }) },
  ]
}
function onMenu(key: string): void {
  const [op, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)]
  if (op === 'settings') { openSettings({ scene: id }); return }
  if (op === 'settings-level') { const [sc, lv] = id.split('|'); openSettings({ scene: sc!, level: lv!, tab: 'files' }); return }
  if (map.readOnly) return
  if (op === 'merge-into') { const [sc, from, into] = id.split('|'); openMergeVersion(sc!, from!, into!); return }
  if (op === 'edit-atlas') openEditAtlas(id)
  else if (op === 'new-in-atlas') openNewBlank({ atlas: id })
  else if (op === 'import-in-atlas') openAddMap({ atlas: id === LOOSE_ID ? null : id })
  else if (op === 'import-in-scene') openAddMap({ scene: id })
  else if (op === 'new-child') { const s = sceneById(id); openNewBlank({ atlas: s ? (atlasOfId(id) === LOOSE_ID ? null : atlasOfId(id)) : map.atlasId, parent: id }) }
  else if (op === 'reparent') { if (!noParent(id)) openMoveParent(id) }
  else if (op === 'to-atlas') openMoveAtlas(id)
}
const pathTip = (r: Extract<TreeRow, { kind: 'scene' }>): string => (r.depth > 4 ? breadcrumbOf(byAtlas.value.get(r.atlas) ?? [], r.id).map((s) => s.name).join(' › ') : r.name)

// ───────── 拖放（设计 C2 / M2-3 / M2-6）─────────
interface DragState { id: string; name: string; kids: number; atlas: string; x: number; y: number; gw: number; gh: number; dx: number; dy: number; icon: string; over: { key: string; zone: Zone } | null; plan: DropPlan | null; live: boolean }
const drag = ref<DragState | null>(null)
const ctxOf = (id: string, atlas: string) => ({ dragId: id, dragAtlas: atlas, scenesOf: (a: string) => byAtlas.value.get(a) ?? [] })
let start: { x: number; y: number } | null = null
let hoverTimer: ReturnType<typeof setTimeout> | undefined
let hoverKey = ''
const isTouch = (e: PointerEvent): boolean => e.pointerType === 'touch'

function resetDrag(): void {
  clearTimeout(hoverTimer); hoverKey = ''; start = null; drag.value = null
  window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', cancel, true)
  window.removeEventListener('blur', cancel); window.removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', cancel)
}
const cancel = (): void => resetDrag()
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') { e.stopPropagation(); resetDrag() } }
function beginDrag(e: PointerEvent, r: Extract<TreeRow, { kind: 'scene' }>): void {
  if (isTouch(e) || e.button !== 0 || map.readOnly || drag.value) return
  e.preventDefault()
  start = { x: e.clientX, y: e.clientY }
  const scenes = byAtlas.value.get(r.atlas) ?? []
  const rowEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('.mn-tree__row')
  const box = rowEl?.getBoundingClientRect()
  drag.value = { id: r.id, name: r.name, kids: kidsOf(scenes, r.id), atlas: r.atlas, x: e.clientX, y: e.clientY, gw: Math.min(box?.width ?? 200, 340), gh: box?.height ?? 32, dx: box ? e.clientX - box.left : 12, dy: box ? e.clientY - box.top : 12, icon: factsOf(r.id)?.state === 'data' ? 'stack' : 'map-trifold', over: null, plan: null, live: false }
  window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', cancel, true)
  window.addEventListener('blur', cancel); window.addEventListener('keydown', onKey, true); document.addEventListener('visibilitychange', cancel)
}
const kidsOf = (scenes: readonly SceneData[], id: string): number => { const by = new Map<string, string[]>(); for (const s of scenes) { const p = (s.flags as Record<string, { parent?: string }> | undefined)?.['trpg-assistant']?.parent; if (p) by.set(p, [...(by.get(p) ?? []), s._id]) } let n = 0; const walk = (i: string, seen: Set<string>): void => { for (const c of by.get(i) ?? []) if (!seen.has(c)) { seen.add(c); n += 1; walk(c, seen) } }; walk(id, new Set([id])); return n }
function onMove(e: PointerEvent): void {
  const d = drag.value
  if (!d || !start) return
  if (!d.live && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4) return
  d.live = true; d.x = e.clientX; d.y = e.clientY
  autoScroll(e.clientY)
  const scope = root.value?.getRootNode() as Document | ShadowRoot | undefined // 插件在 Shadow DOM 里：必须用自己的根节点找命中元素
  const el = scope?.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-row-key]')
  if (!el || !root.value?.contains(el)) { d.over = null; d.plan = null; clearTimeout(hoverTimer); hoverKey = ''; return }
  const kind = el.dataset.rowKind, id = el.dataset.rowId!, atlas = el.dataset.rowAtlas!
  if (kind === 'level') { d.over = null; d.plan = null; return }
  const rect = el.getBoundingClientRect()
  const target: DropTarget = kind === 'scene' ? { kind: 'scene', id, atlas } : { kind: 'atlas', id: atlas }
  const zone: Zone = kind === 'scene' ? zoneOf(e.clientY - rect.top, rect.height) : 'into'
  const plan = planDrop(ctxOf(d.id, d.atlas), target, zone)
  d.over = { key: el.dataset.rowKey!, zone }; d.plan = plan
  // 悬停 600ms 自动展开折叠的目标（图 / 集）
  const key = `${el.dataset.rowKey}:${zone === 'into'}`
  if (key !== hoverKey) {
    hoverKey = key; clearTimeout(hoverTimer)
    const closed = kind === 'scene' ? el.dataset.rowOpen === 'false' && el.dataset.rowExpandable === 'true' : el.dataset.rowOpen === 'false'
    if (closed && zone === 'into') hoverTimer = setTimeout(() => { if (kind === 'scene') { if (closedScene.value.has(id)) toggleScene(id) } else if (!openAtlas.value.has(atlas)) toggleAtlas(atlas) }, 600)
  }
}
function autoScroll(y: number): void {
  const box = root.value?.parentElement
  if (!box) return
  const r = box.getBoundingClientRect()
  if (y < r.top + 24) box.scrollTop -= 10
  else if (y > r.bottom - 24) box.scrollTop += 10
}
async function onUp(): Promise<void> {
  const d = drag.value
  const plan = d?.live ? d.plan : null
  resetDrag()
  if (!d || !plan || !plan.ok) return
  try {
    if (plan.op === 'parent') {
      await map.setParent(d.id, plan.parent)
      if (plan.parent) showScene(d.atlas, [plan.parent])
    } else {
      await map.moveToAtlas(d.id, plan.atlas, true)
      showScene(plan.atlas, [])
      toast.push('success', `已将「${d.name}」移至「${atlasName(plan.atlas)}」`)
    }
  } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
}
onBeforeUnmount(resetDrag)

/** 拖动时目标行的外观：上 / 下横线、中间整行高亮、禁放。 */
function dropClass(key: string): string | undefined {
  const d = drag.value
  if (!d?.live || d.over?.key !== key || !d.plan?.ok) return undefined
  return d.plan.op === 'atlas' ? 'is-drop-into' : `is-drop-${d.plan.zone}`
}
const hint = computed(() => {
  const d = drag.value
  if (!d?.live || !d.plan) return ''
  if (!d.plan.ok) return d.plan.why
  return d.plan.op === 'parent' && d.plan.zone !== 'into' ? '移为同级（本阶段按名称排列）' : ''
})
const rowStyle = (depth: number) => ({ paddingLeft: `${4 + indentOf(depth) * 12}px`, '--mn-line-x': `${4 + indentOf(depth) * 12 + 16}px` })
</script>

<template>
  <div ref="root" class="mn-tree" :class="{ 'is-dragging': drag?.live, 'is-bad': drag?.live && drag.plan && !drag.plan.ok }" role="tree" data-testid="map-tree">
    <div v-if="noMatch" class="mn-tree__none" data-testid="map-tree-none">
      <p>没有找到匹配地图</p>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tree-clear" @click="emit('clear')">清除搜索</button>
    </div>
    <template v-for="r in rows" :key="r.key">
      <!-- 集行 -->
      <div v-if="r.kind === 'atlas'" class="mn-tree__row is-atlas" :class="[dropClass(r.key), { 'is-sel': map.atlasId === r.id }]" role="treeitem" :aria-expanded="r.open" :data-row-key="r.key" data-row-kind="atlas" :data-row-id="r.id" :data-row-atlas="r.id" :data-row-open="r.open" :data-testid="`map-atlas-${r.id}`" :style="rowStyle(0)">
        <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`map-atlas-main-${r.id}`" @click="toggleAtlas(r.id)">
          <Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" class="mn-tree__caret" /><Icon name="folder-simple" :size="16" />
          <span class="mn-tree__name">{{ r.name }}</span><em class="mn-tree__meta" data-testid="map-atlas-count">{{ r.count }}图</em><em v-if="map.atlasId === r.id && !r.loose" class="mn-left__tag is-cur">当前</em>
        </button>
        <MoreMenu v-if="!r.loose" :label="r.name" :items="atlasMenu(r)" :testid="`map-atlas-menu-${r.id}`" @select="onMenu" />
      </div>
      <!-- 空地图集提示 -->
      <p v-else-if="r.kind === 'empty'" class="mn-tree__empty" :class="dropClass(`a:${r.atlas}`)" :data-row-key="`a:${r.atlas}`" data-row-kind="atlas" :data-row-id="r.atlas" :data-row-atlas="r.atlas" data-row-open="true" data-testid="map-atlas-empty">这个地图集里还没有地图</p>
      <!-- 地图行 -->
      <div v-else-if="r.kind === 'scene'" class="mn-tree__row is-scene" :class="[dropClass(r.key), { 'is-cur': map.current?._id === r.id, 'is-dim': r.dim, 'is-src': drag?.live && drag.id === r.id, 'is-deep': r.depth > 4 }]" role="treeitem" :aria-expanded="r.expandable ? r.open : undefined" :aria-current="map.current?._id === r.id ? 'true' : undefined" :data-current="map.current?._id === r.id" :data-row-key="r.key" data-row-kind="scene" :data-row-id="r.id" :data-row-atlas="r.atlas" :data-row-open="r.open" :data-row-expandable="r.expandable" :data-testid="`map-row-${r.id}`" :style="rowStyle(r.depth)">
        <button v-if="r.expandable" class="mn-tree__tog" type="button" :aria-label="r.open ? '收起' : '展开'" :data-testid="`map-tog-${r.id}`" @click="toggleScene(r.id)"><Icon :name="r.open ? 'caret-down' : 'caret-right'" :size="12" /></button><span v-else class="mn-tree__tog is-blank" />
        <button v-if="!map.readOnly" class="mn-tree__grip" type="button" tabindex="-1" aria-label="拖动调整位置" title="拖动调整位置" :data-testid="`map-grip-${r.id}`" @pointerdown="beginDrag($event, r)"><Icon name="dots-six-vertical" :size="14" /></button>
        <IssuePopover v-if="sceneIssues(r.id, levelsOf(sceneById(r.id)!)).length" :title="r.name" :issues="sceneIssues(r.id, levelsOf(sceneById(r.id)!))" :test-id="`map-issue-${r.id}`" :size="13" />
        <button class="mn-tree__main" type="button" :title="pathTip(r)" :data-testid="`map-main-${r.id}`" @click="pickScene(r.id)">
          <Icon :name="factsOf(r.id)?.state === 'data' ? 'stack' : 'map-trifold'" :size="16" />
          <span class="mn-tree__name" :class="{ 'is-hit': r.hit }">{{ r.name }}</span>
          <em v-if="tagOf(r.id)" class="mn-left__tag" :title="tagOf(r.id)!.tip" data-testid="map-tag-state">{{ tagOf(r.id)!.text }}</em>
          <em v-if="secondaryOf(r.id)" class="mn-tree__meta mn-tree__sub" :title="secondaryOf(r.id)" :data-testid="`map-sub-${r.id}`">{{ secondaryOf(r.id) }}</em>
        </button>
        <MoreMenu :label="r.name" :items="sceneMenu(r)" :testid="`map-menu-${r.id}`" @select="onMenu" />
      </div>
      <!-- 层级行（1B 不渲染 [⋯]） -->
      <div v-else class="mn-tree__row is-level" :class="{ 'is-cur': map.current?._id === r.scene && map.level?._id === r.id }" role="treeitem" :aria-current="map.current?._id === r.scene && map.level?._id === r.id ? 'true' : undefined" :data-row-key="r.key" data-row-kind="level" :data-row-id="r.id" :data-testid="`map-level-${r.id}`" :style="rowStyle(r.depth)">
        <span class="mn-tree__tog is-blank" />
        <IssuePopover v-if="levelIssues(r.scene, r.id, r.name).length" :title="r.name" :issues="levelIssues(r.scene, r.id, r.name)" :test-id="`map-issue-level-${r.id}`" :size="13" />
        <button class="mn-tree__main" type="button" :title="r.name" :data-testid="`map-level-main-${r.id}`" @click="pickLevel(r.scene, r.id)">
          <Icon name="stack" :size="14" /><span class="mn-tree__name">{{ r.name }}</span>
          <em v-if="levelDetail(r.scene, r.id)" class="mn-tree__ver mn-tree__sub" :title="levelDetail(r.scene, r.id)" :data-testid="`map-ver-${r.id}`">{{ levelDetail(r.scene, r.id) }}</em>
          <i v-if="map.current?._id === r.scene && map.level?._id === r.id" class="mn-tree__dot" aria-hidden="true" />
        </button>
        <button v-if="factsOf(r.scene)?.levels.get(r.id)" class="mn-tree__meta mn-tree__share" type="button" title="查看这一层的文件与数据" :data-testid="`map-level-share-${r.id}`" @click="openSettings({ scene: r.scene, level: r.id, tab: 'files' })">{{ factsOf(r.scene)!.levels.get(r.id) }}份</button>
        <MoreMenu :label="`${r.name} 的更多操作`" :items="levelMenu(r)" :testid="`map-level-menu-${r.id}`" @select="onMenu" />
      </div>
    </template>
    <Teleport :to="portalTarget" :disabled="!portalTarget">
      <div v-if="drag?.live" class="mn-dragghost" :style="{ left: `${drag.x - drag.dx}px`, top: `${drag.y + 8}px`, width: `${drag.gw}px`, height: `${drag.gh}px` }" data-testid="map-ghost">
        <span class="mn-dragghost__rect"><Icon :name="drag.icon" :size="16" /><span class="mn-dragghost__name">{{ drag.name }}</span><em v-if="drag.kids > 0">(+{{ drag.kids }} 子图)</em></span>
        <span v-if="hint" class="mn-dragghost__hint" :data-bad="drag.plan && !drag.plan.ok ? 'true' : undefined" data-testid="map-ghost-hint">{{ hint }}</span>
      </div>
    </Teleport>
  </div>
</template>
