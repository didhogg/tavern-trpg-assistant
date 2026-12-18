<script setup lang="ts">
// 删除（设计 D13 / D14，双键 C6：[取消] 是默认键，红色 [删除] 在右；选项只用复选框 / 单选承载，不造第二个确认页）。
//   campaign-map  D13-A  删本战役一张图：可选连下级一起删、可选删前先存到地图库（存不成功就中止，一张都不删）。只动本战役，不动书架、别的战役、历史存档。
//   campaign-atlas D13-C 删本战役地图集：集里的图转去默认地图集后只删空集，或连同集里的图一起删。
//   shelf-map     D14-A  删书架地图：只动书架，已放进战役的和历史存档不受影响，没有任何「引用 / 锁」提示。
//   shelf-atlas   D14-B  删书架地图集：同 D13-C 的两种做法，只动书架。
import { computed, ref } from 'vue'
import { atlasesOf } from '../../core/map/atlas'
import { DEFAULT_ATLAS_NAME } from '../../core/map/data'
import { descendantsOf } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { READ_ONLY_TIP } from './texts'

const props = defineProps<{ kind: 'campaign-map' | 'campaign-atlas' | 'shelf-map' | 'shelf-atlas'; id: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
const failure = ref('')
const shelf = computed(() => props.kind.startsWith('shelf'))
const view = computed(() => (shelf.value ? map.shelfView : map.mapView))
const scene = computed(() => view.value.scenes.find((s) => s._id === props.id) ?? null)
const atlas = computed(() => atlasesOf(view.value).find((a) => a._id === props.id) ?? null)
const name = computed(() => scene.value?.name ?? atlas.value?.name ?? '')
// 本战役一张图
const impact = computed(() => (props.kind === 'campaign-map' ? map.deleteImpact(props.id) : null))
const kids = computed(() => (props.kind === 'campaign-map' ? descendantsOf(map.scenes, props.id).size : 0))
const withKids = ref(false)
const saveFirst = ref(false)
// 地图集
const inAtlas = computed(() => (atlas.value ? view.value.scenes.filter((s) => s.folder === props.id).length : 0))
const isDefaultAtlas = computed(() => atlas.value?.name === DEFAULT_ATLAS_NAME)
const inside = ref<'move' | 'delete'>(isDefaultAtlas.value ? 'delete' : 'move')
const roReason = computed(() => (!shelf.value && map.readOnly ? READ_ONLY_TIP : ''))
const canGo = computed(() => !busy.value && !roReason.value && !!(scene.value ?? atlas.value))
async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  const n = name.value
  try {
    if (props.kind === 'campaign-map') {
      await map.remove(props.id, { withChildren: withKids.value, saveFirst: saveFirst.value })
      toast.success(`已删除「${n}」${saveFirst.value ? '，并已先存到地图库' : ''}`)
    } else if (props.kind === 'campaign-atlas') {
      const home = inside.value === 'move' ? (map.atlasList.find((a) => a.name === DEFAULT_ATLAS_NAME && a._id !== props.id)?._id ?? await map.createAtlas(DEFAULT_ATLAS_NAME)) : null
      await map.removeAtlas(props.id, home)
      toast.success(`已删除地图集「${n}」`)
    } else if (props.kind === 'shelf-map') {
      await map.shelfSave.removeFromShelf(props.id)
      toast.success(`已从地图库删除「${n}」`)
    } else {
      await map.shelfSave.removeShelfAtlas(props.id, inside.value)
      toast.success(`已从地图库删除地图集「${n}」`)
    }
    modal.done()
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="trpg-confirm mn-del" :data-testid="`map-delete-${kind}`" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-delete-failure"><Icon name="warning" :size="14" />没有删除成功：{{ failure }}</p>
    <template v-if="kind === 'campaign-map'">
      <p class="trpg-confirm__message">将从当前战役永久删除「{{ name }}」（含本图内的修改与地图笔记）。不会影响地图库、其他战役或历史存档。</p>
      <p v-if="impact?.clearsPositions.length" class="trpg-field__hint mn-form__hint" data-testid="map-delete-party"><Icon name="info" :size="14" />队伍当前位于此图，删除后队伍位置将被清空。</p>
      <Checkbox v-if="kids > 0" v-model="withKids" class="mn-form__check" data-testid="map-delete-kids">同时删除下级 {{ kids }} 张子地图（不勾则子地图自动上移一级）</Checkbox>
      <Checkbox v-model="saveFirst" class="mn-form__check" data-testid="map-delete-save-first">删除前，先将{{ withKids && kids > 0 ? `这 ${kids + 1} 张地图` : '这张地图' }}保存到地图库（保存失败则中止删除）</Checkbox>
    </template>
    <template v-else-if="kind === 'shelf-map'">
      <p class="trpg-confirm__message">将从地图库永久删除「{{ name }}」，删除后无法恢复。已在战役中使用的地图和历史存档均不受影响。</p>
    </template>
    <template v-else>
      <p class="trpg-confirm__message">{{ shelf ? '已在战役中使用的地图和历史存档均不受影响。' : '不会影响地图库、其他战役、历史存档与独立笔记。' }}</p>
      <p class="mn-form__lead">集内 {{ inAtlas }} 张地图处理方式：</p>
      <ul class="mn-pick" role="radiogroup" aria-label="集内地图的处理方式">
        <li><button type="button" class="mn-pick__row" role="radio" :aria-checked="inside === 'move'" :disabled="isDefaultAtlas" data-testid="map-delete-inside-move" @click="inside = 'move'"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">移到默认地图集后，仅删除这个空集</span><em v-if="isDefaultAtlas" class="mn-pick__why">这就是默认地图集</em></button></li>
        <li><button type="button" class="mn-pick__row" role="radio" :aria-checked="inside === 'delete'" data-testid="map-delete-inside-delete" @click="inside = 'delete'"><i class="mn-pick__dot" aria-hidden="true" /><span class="mn-pick__name">连同集内 {{ inAtlas }} 张地图一起{{ shelf ? '从地图库永久删除' : '从当前战役删除' }}</span></button></li>
      </ul>
    </template>
    <p v-if="roReason" class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />{{ roReason }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-autofocus data-testid="map-delete-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="!canGo" data-testid="map-delete-go">{{ kind.startsWith('shelf') ? '永久删除' : '确认删除' }}</button>
    </div>
  </form>
</template>
