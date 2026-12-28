<script setup lang="ts">
// 删除一张地图（设计 D13 / D14；删地图集在 space-moves.ts，双键 C6：[取消] 是默认键，红色 [删除] 在右；选项只用复选框 / 单选承载，不造第二个确认页）。
//   campaign-map  D13-A  删本战役一张图：可选连下级一起删、可选删前先存到地图库（存不成功就中止，一张都不删）。只动本战役，不动书架、别的战役、历史存档。
//   shelf-map     D14-A  删书架地图：只动书架，已放进战役的和历史存档不受影响，没有任何「引用 / 锁」提示。
import { allTokens, tokenFlags } from '../../core/map/token-data'
import { computed, ref } from 'vue'
import { descendantsOf } from '../../core/map/tree'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { READ_ONLY_TIP } from './texts'
import LossList from './LossList.vue'

const props = defineProps<{ kind: 'campaign-map' | 'shelf-map'; id: string }>()
const map = useMapStore()
const modal = useModalStore()
const toast = useToastStore()
const busy = ref(false)
const failure = ref('')
const shelf = computed(() => props.kind.startsWith('shelf'))
const view = computed(() => (shelf.value ? map.shelfView : map.mapView))
const scene = computed(() => view.value.scenes.find((s) => s._id === props.id) ?? null)
const name = computed(() => scene.value?.name ?? '')
// 本战役一张图
const impact = computed(() => (props.kind === 'campaign-map' ? map.deleteImpact(props.id) : null))
const partyHere = computed(() => { const ids = new Set(map.members.map((m) => m.id)); return props.kind === 'campaign-map' && allTokens(map.wholeMap).some((t) => t.scene === props.id && ids.has(tokenFlags(t.token).personId ?? '')) })
const kids = computed(() => (props.kind === 'campaign-map' ? descendantsOf(map.scenes, props.id).size : 0))
const withKids = ref(false)
const saveFirst = ref(false)
const withNotes = ref(false)
const roReason = computed(() => (!shelf.value && map.readOnly ? READ_ONLY_TIP : ''))
const canGo = computed(() => !busy.value && !roReason.value && !!scene.value)
async function go(): Promise<void> {
  if (!canGo.value) return
  busy.value = true; failure.value = ''
  const n = name.value
  try {
    if (props.kind === 'campaign-map') {
      const undo = await map.tracked(() => map.remove(props.id, { withChildren: withKids.value, saveFirst: saveFirst.value, withNotes: withNotes.value })), said = `已删除「${n}」${saveFirst.value ? '，并已先存到地图库' : ''}`
      if (undo) toast.undoable(said, () => { try { undo() } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } }); else toast.success(said)
    } else {
      await map.shelfSave.removeFromShelf(props.id)
      toast.success(`已从地图库删除「${n}」`)
    }
    modal.done()
  } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="trpg-confirm mn-del" :data-testid="`map-delete-${kind}`" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" data-testid="map-delete-failure"><Icon name="warning" :size="14" />没有删除成功：{{ failure }}</p>
    <template v-if="kind === 'campaign-map'">
      <p class="trpg-confirm__message">将从当前战役删除「{{ name }}」（含本图内的修改）。不会影响地图库、其他战役或历史存档。</p>
      <LossList v-model="withNotes" :what="{ scene: id, withChildren: withKids }" />
      <p v-if="impact?.clearsPositions.length || partyHere" class="trpg-field__hint mn-form__hint" data-testid="map-delete-party"><Icon name="info" :size="14" />队伍当前位于此图，删除后队伍标记和队员棋子一起移走，队员变成未放（人物不删）。</p>
      <Checkbox v-if="kids > 0" v-model="withKids" class="mn-form__check" data-testid="map-delete-kids">同时删除下级 {{ kids }} 张子地图（不勾则子地图自动上移一级）</Checkbox>
      <Checkbox v-model="saveFirst" class="mn-form__check" data-testid="map-delete-save-first">删除前，先将{{ withKids && kids > 0 ? `这 ${kids + 1} 张地图` : '这张地图' }}保存到地图库（保存失败则中止删除）</Checkbox>
    </template>
    <template v-else>
      <p class="trpg-confirm__message">将从地图库永久删除「{{ name }}」，删除后无法恢复。已在战役中使用的地图和历史存档均不受影响。</p>
    </template>
    <p v-if="roReason" class="trpg-field__hint mn-form__hint"><Icon name="info" :size="14" />{{ roReason }}</p>
    <div class="trpg-confirm__actions">
      <button class="trpg-btn" type="button" data-autofocus data-testid="map-delete-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--danger" type="submit" :disabled="!canGo" data-testid="map-delete-go">{{ kind.startsWith('shelf') ? '永久删除' : '确认删除' }}</button>
    </div>
  </form>
</template>
