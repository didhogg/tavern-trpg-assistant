<script setup lang="ts">
// 地图包（.trpgsave，format: trpg-map）进 D09 页签①（设计 §5.4 M6）：和普通文件同一个入口、同一种预览——勾选树 + 落点，一步放入本战役（各自独立的一份，原件按哈希进资产库）；
//   导入到地图库时同一份勾选，下一步进 D12，遇重复走同一张清单（更新 / 另存 / 跳过）；找回模式（M7）只补缺的地图原版，已有的修改保留。
//   不另做导入页、不另做冲突报告页。
import { computed, ref } from 'vue'
import { atlasesOf, scenesIn } from '../../core/map/atlas'
import { sourceKeyOf } from '../../core/map/library/save'
import type { SceneData } from '../../core/map/data'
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

const props = defineProps<{ pkg: MapPackage; file: File; toShelf?: boolean; recover?: boolean }>()
const emit = defineEmits<{ cancel: [] }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const ui = useUiStore()
const NEW = '__new__'
const TOP = '__top__'
const q = ref('')
const busy = ref(false)
const failure = ref('')

const scenes = computed(() => props.pkg.items.map((i) => i.docs.scene as unknown as SceneData))
const folders = computed(() => (Array.isArray(props.pkg.block.folders) ? (props.pkg.block.folders as Array<{ _id: string; name: string; type?: string }>).filter((f) => f.type === 'Scene') : []))
const space = computed<MapSpace>(() => {
  const by = new Map<string, SceneData[]>()
  for (const f of folders.value) by.set(f._id, [])
  by.set(LOOSE_ID, [])
  for (const s of scenes.value) (by.get(String(s.folder)) ?? by.get(LOOSE_ID)!).push(s)
  return { kind: 'package', atlases: folders.value.map((f) => ({ id: f._id, name: f.name })), scenes: by, all: scenes.value, order: 'name', catalogOf: (id) => { const it = props.pkg.items.find((x) => x.id === id); return it ? map.docsContent(id, it.docs) : null } }
})
const selected = ref<Set<string>>(new Set(props.recover ? [] : scenes.value.map((s) => s._id)))
const count = computed(() => selected.value.size)
const usedKeys = computed(() => new Set(map.scenes.map((s) => sourceKeyOf(s as unknown as Record<string, unknown>)).filter((k): k is string => !!k)))
const tagOf = (s: { flags?: unknown }): string => { const k = sourceKeyOf(s as Record<string, unknown>); return k && usedKeys.value.has(k) ? '本战役已用' : '' }
// 落点（放入本战役）
const atlasChoice = ref<string>(NEW)
const newAtlasName = ref(props.file.name.replace(/\.[^.]+$/, '').slice(0, NAME_MAX))
const parentChoice = ref(TOP)
const atlasOptions = computed(() => [{ value: NEW, label: `新建地图集「${newAtlasName.value || '地图包'}」` }, ...atlasesOf(map.mapView).map((a) => ({ value: a._id, label: a.name }))])
const inAtlas = computed(() => (atlasChoice.value === NEW ? [] : scenesIn(map.mapView, atlasChoice.value)))
const parentOptions = computed(() => [{ value: TOP, label: '放在集顶层（无上级）' }, ...inAtlas.value.map((s) => ({ value: s._id, label: s.name }))])
const labelOf = (v: string, o: Array<{ value: string; label: string }>): string => o.find((x) => x.value === v)?.label ?? ''
const canGo = computed(() => !busy.value && count.value > 0 && (props.toShelf || !map.readOnly) && (props.toShelf || atlasChoice.value !== NEW || !!newAtlasName.value.trim()))

async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  const ids = [...selected.value]
  try {
    if (props.toShelf) {
      await map.storeImages(props.pkg.images)
      const docs = new Map(props.pkg.items.map((i) => [i.id, i.docs]))
      modal.pop()
      openSaveToShelf(ids, '地图包', undefined, false, (id) => docs.get(id) ?? null)
      return
    }
    let created: string | null = null
    try {
      let atlas = atlasChoice.value
      if (atlas === NEW) { atlas = await map.createAtlas(newAtlasName.value.trim() || '地图包'); created = atlas }
      const placed = await map.placeMapPackage(props.pkg, ids, { atlas, parent: atlasChoice.value === NEW || parentChoice.value === TOP ? null : parentChoice.value })
      const first = placed[0]?.map
      modal.close(true)
      toast.push('success', `已导入 ${placed.length} 张地图（本战役独立的一份）`, first ? { actions: [{ label: '去看地图', run: () => { ui.go('map'); void map.open(first) } }], ms: 6000 } : undefined)
      if (first) void map.open(first)
    } catch (e) {
      if (created) await map.removeAtlas(created, null).catch((u: unknown) => console.warn('[trpg-assistant] 撤销刚建的地图集没成功', u))
      throw e
    }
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
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="pkg-failure"><Icon name="warning" :size="14" />没有导入成功（本战役没有改动，可以重试）：{{ failure }}</p>
    <div v-if="recover" class="lib-banner" data-testid="pkg-recover-note"><Icon name="info" :size="16" /><span>找回模式：只补缺的部分，已有修改保留。</span></div>
    <template v-if="recover">
      <p class="lib-muted">「{{ file.name }}」里带有 {{ pkg.items.length }} 张地图的原版数据；点下面的按钮把本战役缺的那部分补回来，本战役自己改过的地方不会被动。</p>
      <div class="mn-form__actions"><button class="trpg-btn" type="button" @click="emit('cancel')">取消</button><button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy" data-testid="pkg-recover-go" @click="doRecover">{{ busy ? '正在补回…' : '补上缺的部分' }}</button></div>
    </template>
    <template v-else>
      <div class="lib-banner" data-testid="pkg-intro"><Icon name="info" :size="16" /><span>「{{ file.name }}」是地图包，里面有 {{ pkg.items.length }} 张地图。勾选要导入的：</span></div>
      <input v-model="q" class="trpg-input" type="search" placeholder="搜地图…" aria-label="搜地图" autocomplete="off" />
      <MapManageTree class="mn-shelfpick__tree" :space="space" mode="select" :query="q" :selected="selected" :tag-of="tagOf" @update:selected="selected = $event" />
      <p class="lib-muted" data-testid="pkg-count">已选 {{ count }} 张（父子关系一起保留）</p>
      <div v-if="!toShelf" class="mn-importlib__target">
        <SelectField v-model="atlasChoice" label="放到地图集" :options="atlasOptions" :selected-label="labelOf(atlasChoice, atlasOptions)" data-testid="pkg-atlas" />
        <input v-if="atlasChoice === NEW" v-model="newAtlasName" class="trpg-input" type="text" :maxlength="NAME_MAX" aria-label="新地图集的名称" data-testid="pkg-atlas-name" />
        <SelectField v-model="parentChoice" label="上级地图" :options="parentOptions" :selected-label="labelOf(parentChoice, parentOptions) || '放在集顶层（无上级）'" :disabled="atlasChoice === NEW || !inAtlas.length" data-testid="pkg-parent" />
      </div>
      <p class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />{{ toShelf ? '下一步选存到哪个地图集；地图库里已有的会列出来让你选更新、另存或跳过。' : '放入后是本战役独立的一份，原件按内容进资产库，不重复占空间。' }}</p>
      <div class="mn-form__actions">
        <button class="trpg-btn" type="button" data-testid="pkg-cancel" @click="emit('cancel')">取消</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="!canGo" data-testid="pkg-go" @click="go">{{ busy ? '正在导入…' : toShelf ? `下一步（${count} 张）` : `放入本战役（${count} 张）` }}</button>
      </div>
    </template>
  </div>
</template>
