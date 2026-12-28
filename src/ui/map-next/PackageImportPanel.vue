<script setup lang="ts">
// 地图包（.trpgsave，format: trpg-map）进 D09 页签①（设计 §5.4 M6）：和普通文件同一个入口、同一种预览——勾选树 + 落点，一步放入本战役（各自独立的一份，原件按哈希进资产库）；
//   导入到地图库时同一份勾选，下一步进 D12，遇重复走同一张清单（更新 / 另存 / 跳过）；找回模式（M7）只补缺的地图原版，已有的修改保留。
//   不另做导入页、不另做冲突报告页。
//   默认落点 =「按包里原来的地图集」（5B0，设计 §3）：每个原集在本战役新建一个同名集，重名「名（2）」，绝不并进已有的集；选已有集 / 新建一个集时全部放进去、父子关系保留。
//   embedded = 嵌在统一导入预览里（和散文件同一次确认、同一个事务）：这里只管勾选、落点和检查结果，把选择交给外层；确认按钮由外层给。
import { againView, type Again, type AgainView } from '../../core/map/content/again'
import ImportAgainPage from './ImportAgainPage.vue'
import { computed, ref, watch, shallowRef } from 'vue'
import { atlasesOf, atlasOfScene, scenesIn } from '../../core/map/atlas'
import { sourceKeyOf } from '../../core/map/library/save'
import { docsOfMaps } from '../../core/map/library/docs'
import type { Doc } from '../../core/map/overlay'
import type { CopyCheck } from '../../core/map/library/campaign-copy'
import { parentOf, readMap, type SceneData } from '../../core/map/data'
import { useMapStore, type MapPackage } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import { useUiStore } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import MapManageTree from './MapManageTree.vue'
import type { MapSpace } from './manage-space'
import { NAME_MAX } from './new-blank'
import { LOOSE_ID } from './tree-model'
import { openSaveToShelf } from './tree-dialogs'

const props = defineProps<{ pkg: MapPackage; file: File; toShelf?: boolean; recover?: boolean; embedded?: boolean }>()
export interface PackageChoice { ids: string[]; target: { atlas?: string; newAtlas?: string; parent?: string | null }; ok: boolean }
const emit = defineEmits<{ cancel: []; change: [choice: PackageChoice] }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useUiStore()
const NEW = '__new__'
const TOP = '__top__'
/** 默认：按包里原来的地图集。 */
const ORIGINAL = '__original__'
const q = ref('')
const busy = ref(false)
const failure = ref('')

const scenes = computed(() => props.pkg.items.map((i) => i.docs.scene as unknown as SceneData))
const pkgView = computed(() => readMap(props.pkg.block).view)
const folders = computed(() => atlasesOf(pkgView.value))
const space = computed<MapSpace>(() => {
  const by = new Map<string, SceneData[]>()
  for (const f of folders.value) by.set(f._id, [])
  by.set(LOOSE_ID, [])
  for (const s of scenes.value) (by.get(atlasOfScene(pkgView.value, s) ?? '') ?? by.get(LOOSE_ID)!).push(s)
  return { kind: 'package', atlases: folders.value.map((f) => ({ id: f._id, name: f.name })), scenes: by, all: scenes.value, folders: pkgView.value.folders, order: 'name', catalogOf: (id) => { const it = props.pkg.items.find((x) => x.id === id); return it ? map.docsContent(id, it.docs) : null } }
})
const selected = ref<Set<string>>(new Set(props.recover ? [] : scenes.value.map((s) => s._id)))
const count = computed(() => selected.value.size)
const usedKeys = computed(() => new Set(map.scenes.map((s) => sourceKeyOf(s as unknown as Record<string, unknown>)).filter((k): k is string => !!k)))
const tagOf = (s: { flags?: unknown }): string => { const k = sourceKeyOf(s as Record<string, unknown>); return k && usedKeys.value.has(k) ? '本战役已用' : '' }
// 落点（放入本战役）
const atlasChoice = ref<string>(props.toShelf ? NEW : ORIGINAL)
const newAtlasName = ref(props.file.name.replace(/\.[^.]+$/, '').slice(0, NAME_MAX))
const parentChoice = ref(TOP)
const atlasOptions = computed(() => [
  ...(props.toShelf ? [] : [{ value: ORIGINAL, label: '按包里原来的地图集（默认）' }]),
  ...atlasesOf(map.mapView).map((a) => ({ value: a._id, label: a.name })),
  { value: NEW, label: `＋ 新建地图集「${newAtlasName.value || '地图包'}」…` },
])
const inAtlas = computed(() => (atlasChoice.value === NEW || atlasChoice.value === ORIGINAL ? [] : scenesIn(map.mapView, atlasChoice.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const labelOf = (v: string, o: Array<{ value: string; label: string }>): string => o.find((x) => x.value === v)?.label ?? ''
const targetOf = (): PackageChoice['target'] => (atlasChoice.value === ORIGINAL ? {} : atlasChoice.value === NEW ? { newAtlas: newAtlasName.value.trim() || '地图包', parent: null } : { atlas: atlasChoice.value, parent: parentChoice.value === TOP ? null : parentChoice.value })
const canGo = computed(() => !busy.value && count.value > 0 && (props.toShelf || !map.readOnly) && (props.toShelf || atlasChoice.value !== NEW || !!newAtlasName.value.trim()))
watch([selected, atlasChoice, newAtlasName, parentChoice], () => { if (props.embedded) emit('change', { ids: [...selected.value], target: targetOf(), ok: canGo.value }) }, { immediate: true, deep: true })

// ───────── 检查结果（只算不写，和「从其他战役复制」同一个算法；全部是提醒不拦截） ─────────
const check = ref<CopyCheck | null>(null)
let seq = 0
watch(selected, (ids) => {
  const n = ++seq
  if (!ids.size || props.recover) { check.value = null; return }
  void map.checkPackage(props.pkg, [...ids]).then((c) => { if (n === seq) check.value = c }).catch((e: unknown) => console.warn('[trpg-assistant] 地图包检查没算出来', e))
}, { immediate: true, deep: true })
const atlasNameOf = (s: SceneData): string => folders.value.find((f) => f._id === atlasOfScene(pkgView.value, s))?.name ?? ''
/** 按原来的地图集放入时，本战役已有同名集的：会新建「名（2）」。 */
const sameAtlas = computed(() => {
  if (atlasChoice.value !== ORIGINAL) return [] as string[]
  const have = new Set(atlasesOf(map.mapView).map((a) => a.name.trim()))
  return [...new Set(scenes.value.filter((s) => selected.value.has(s._id)).map(atlasNameOf).filter((n) => n && have.has(n.trim())))]
})
/** 选了子图、没选它的上级（上级在包里）：会放在集顶层。 */
const noParent = computed(() => scenes.value.filter((s) => selected.value.has(s._id)).flatMap((s) => { const p = parentOf(s); const up = p ? scenes.value.find((x) => x._id === p) : undefined; return p && up && !selected.value.has(p) ? [{ name: s.name, parent: up.name, id: p }] : [] }))
function alsoPick(ids: string[]): void { selected.value = new Set([...selected.value, ...ids]) }
const hasNotes = computed(() => !!sameAtlas.value.length || !!noParent.value.length || !!check.value?.dangling.length || !!check.value?.missingFiles.length)

/** 战役里已经有其中的图时换成问话页。 */
const asking = shallowRef<AgainView | null>(null)
async function go(again?: Again): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  const ids = [...selected.value]
  try {
    if (props.toShelf) {
      // 原件不在这里存：存到地图库的页面点「确认保存」才存（取消就什么都没存），按每张图原来的地图集放入
      const docs = docsOfMaps(props.pkg.block, ids)
      const originals = Object.fromEntries(scenes.value.filter((s) => selected.value.has(s._id)).map((s) => [s._id, atlasNameOf(s)]))
      modal.pop()
      openSaveToShelf(ids, '地图包', undefined, false, (id) => docs.get(id) ?? null, { originals, stage: { images: props.pkg.images }, folders: (props.pkg.block.folders ?? []) as Doc[] })
      return
    }
    const target = targetOf()
    if (!again) {
      const hits = map.packageAgain(props.pkg, ids, target)
      if (hits.length) { asking.value = againView(map.wholeMap, hits, ids.length, target.atlas ? { id: target.atlas } : { name: target.newAtlas ?? props.file.name.replace(/\.[^.]+$/, '') }); return }
    }
    asking.value = null
    // 地图集（新建的也算）和图在同一个事务里：失败整批退回，不留空地图集
    const { maps: placed } = await map.placeAll({ packages: [{ pkg: props.pkg, ids, target: { ...target, ...(again ? { again } : {}) } }] })
    const first = placed[0]?.map
    modal.close(true)
    toast.push('success', `已导入 ${placed.length} 张地图（本战役独立的一份）${map.awaySaid(placed)}`, first ? { actions: [{ label: '去看地图', run: () => { ui.go('map'); void map.open(first) } }], ms: 6000 } : undefined)
    if (first) void map.open(first)
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
async function doRecover(): Promise<void> {
  busy.value = true; failure.value = ''
  try {
    const ok = await map.recoverMapFile(props.file)
    if (ok) { toast.success('已补上缺的地图原版，已有的修改都保留'); modal.close(true) }
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <div class="mn-form mn-pkg" data-testid="map-import-package">
    <ImportAgainPage v-if="asking" :view="asking" :busy="busy" @go="go" @back="asking = null" />
    <div v-show="!asking" class="mn-again-rest">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="pkg-failure"><Icon name="warning" :size="14" />没有导入成功（本战役没有改动，可以重试）：{{ failure }}</p>
    <div v-if="recover" class="lib-banner" data-testid="pkg-recover-note"><Icon name="info" :size="16" /><span>找回模式：只补缺的部分，已有修改保留。</span></div>
    <template v-if="recover">
      <p class="lib-muted">「{{ file.name }}」里带有 {{ pkg.items.length }} 张地图的原版数据；点下面的按钮把本战役缺的那部分补回来，本战役自己改过的地方不会被动。</p>
      <div class="mn-form__actions"><button class="trpg-btn" type="button" @click="emit('cancel')">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="pkg-recover-go" @click="doRecover">{{ busy ? '正在补回…' : '补上缺的部分' }}</button></div>
    </template>
    <template v-else>
      <div v-if="!embedded" class="lib-banner" data-testid="pkg-intro"><Icon name="info" :size="16" /><span>「{{ file.name }}」是地图包，里面有 {{ pkg.items.length }} 张地图。勾选要导入的：</span></div>
      <input v-model="q" class="trpg-input" type="search" placeholder="搜地图…" aria-label="搜地图" autocomplete="off" />
      <MapManageTree class="mn-shelfpick__tree" :space="space" mode="select" v-model:query="q" :selected="selected" :tag-of="tagOf" @update:selected="selected = $event" />
      <p class="lib-muted" data-testid="pkg-count">已选 {{ count }} 张（父子关系一起保留）</p>
      <div v-if="!toShelf" class="mn-importlib__target">
        <SelectField v-model="atlasChoice" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(atlasChoice, atlasOptions)" data-testid="pkg-atlas" />
        <input v-if="atlasChoice === NEW" v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" aria-label="新地图集的名称" data-testid="pkg-atlas-name" />
        <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="atlasChoice === ORIGINAL ? '保持原样' : labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="atlasChoice === NEW || atlasChoice === ORIGINAL || !inAtlas.length" data-testid="pkg-parent" />
      </div>
      <section v-if="hasNotes && !recover" class="mn-cross__check" data-testid="pkg-check">
        <p v-for="n in sameAtlas" :key="`a${n}`" class="mn-cross__note" data-testid="pkg-check-atlas"><Icon name="info" :size="14" />本战役已有地图集「{{ n }}」：会新建「{{ n }}（2）」，不会混进去。</p>
        <p v-for="d in check?.dangling ?? []" :key="d.scene" class="mn-cross__note is-warn" :data-testid="`pkg-dangling-${d.scene}`"><Icon name="warning" :size="14" />「{{ d.name }}」里有 {{ d.count }} 个链接指向没选的「{{ d.missing.map((m) => m.name).join('」「') }}」，导入后这 {{ d.count }} 个链接会失效。<button type="button" class="trpg-btn trpg-btn--small" @click="alsoPick(d.missing.map((m) => m.id))">把「{{ d.missing.map((m) => m.name).join('」「') }}」也勾上</button></p>
        <p v-for="n in noParent" :key="`p${n.id}`" class="mn-cross__note" :data-testid="`pkg-noparent-${n.id}`"><Icon name="info" :size="14" />「{{ n.name }}」的上级「{{ n.parent }}」没选，会放在集顶层。<button type="button" class="trpg-btn trpg-btn--small" @click="alsoPick([n.id])">把「{{ n.parent }}」也勾上</button></p>
        <p v-for="m in check?.missingFiles ?? []" :key="m.scene" class="mn-cross__note is-warn"><Icon name="warning" :size="14" />「{{ m.name }}」有 {{ m.count }} 个图片文件在包里就缺了，导入后会显示 [!] 底图丢失，之后可以换图。</p>
      </section>
      <p v-if="!embedded" class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />{{ toShelf ? '下一步选存到哪个地图集；地图库里已有的会列出来让你选更新、另存或跳过。' : '放入后是本战役独立的一份，文件按内容只存一份，不重复占空间。' }}</p>
      <div v-if="!embedded || toShelf" class="mn-form__actions">
        <button class="trpg-btn" type="button" data-testid="pkg-cancel" @click="emit('cancel')">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canGo" data-testid="pkg-go" @click="go()">{{ busy ? '正在导入…' : toShelf ? `下一步（${count} 张）` : `放入本战役（${count} 张）` }}</button>
      </div>
    </template>
    </div>
  </div>
</template>
