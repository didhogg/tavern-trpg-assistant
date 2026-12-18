<script setup lang="ts">
// 「从本战役其他地图 / 楼层选取…」玩家底图小窗（D08 页签①，12-18 定案；同 MergeVersionDialog 一种小窗）：
//   下拉可选本图其他楼层，或本战役其他地图的某一层底图，旁边小缩略预览。默认只复用那张底图、原层原图不动；
//   可勾「设为玩家底图后移除原楼层 / 原地图」（勾后列出影响，一步撤销）。取消 / ✕ / Esc = 0 写入。
import { computed, ref } from 'vue'
import { baseOf } from '../../core/map/base'
import { levelsOf } from '../../core/map/data'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'
import LevelThumb from './LevelThumb.vue'

const props = defineProps<{ scene: string; level: string; version?: string | undefined }>()
const map = useMapStore()
const modal = useModalStore()
const target = computed(() => ({ scene: props.scene, level: props.level, ...(props.version ? { version: props.version } : {}) }))
const targetName = computed(() => levelsOf(map.scenes.find((s) => s._id === props.scene)!).find((l) => l._id === props.level)?.name ?? '')
/** 候选：本图其他楼层排前，再是别的地图的各层；只列有图片底图的。 */
const options = computed(() => {
  const out: Array<{ value: string; label: string; scene: string; level: string }> = []
  const own = map.scenes.filter((s) => s._id === props.scene)
  const others = map.scenes.filter((s) => s._id !== props.scene)
  for (const s of [...own, ...others]) {
    const lvs = levelsOf(s)
    for (const l of lvs) {
      if (s._id === props.scene && l._id === props.level) continue
      if (baseOf(l).kind !== 'image') continue
      out.push({ value: `${s._id}|${l._id}`, label: s._id === props.scene ? `本图 · ${l.name || '未命名层'}` : lvs.length > 1 ? `${s.name} · ${l.name || '未命名层'}` : s.name, scene: s._id, level: l._id })
    }
  }
  return out
})
const pick = ref<string | undefined>(options.value[0]?.value)
const from = computed(() => { const o = options.value.find((x) => x.value === pick.value); return o ? { scene: o.scene, level: o.level } : null })
const remove = ref(false)
const busy = ref(false)
const failure = ref('')
const removeWhy = computed(() => (from.value ? map.assignPlayerBlocker(target.value, from.value, true) : '先选一张图'))
const impact = computed(() => (from.value ? map.assignPlayerImpact(from.value) : null))
const removeOk = computed(() => !removeWhy.value)
const why = computed(() => (from.value ? map.assignPlayerBlocker(target.value, from.value, remove.value && removeOk.value) : '本战役里没有别的带图片底图的地图或楼层可选'))
const canGo = computed(() => !busy.value && !map.readOnly && !why.value && !!from.value)
async function go(): Promise<void> {
  if (!canGo.value || !from.value) return
  busy.value = true; failure.value = ''
  try { await map.assignPlayerFromLevel(target.value, from.value, remove.value && removeOk.value); modal.done() } catch (e) { failure.value = e instanceof Error ? e.message : String(e) } finally { busy.value = false }
}
</script>

<template>
  <form class="mn-form" data-testid="map-player-from" novalidate @submit.prevent="go">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="map-player-from-failure"><Icon name="warning" :size="14" />没有设成功：{{ failure }}</p>
    <p class="mn-form__lead">选一张图，作为「{{ targetName }}」的玩家底图</p>
    <div v-if="options.length" class="mn-pfl">
      <SelectField v-model="pick" label="玩家底图来源" :options="options.map((o) => ({ value: o.value, label: o.label }))" :selected-label="options.find((o) => o.value === pick)?.label ?? ''" data-testid="map-player-from-select" />
      <LevelThumb v-if="from" :scene="from.scene" :level="from.level" :size="132" />
    </div>
    <p v-else class="trpg-field__hint" data-testid="map-player-from-none"><Icon name="info" :size="14" />本战役里没有别的带图片底图的地图或楼层可选。</p>
    <label class="mn-pfl__check" :class="{ 'is-disabled': !removeOk }" :title="removeWhy ?? undefined">
      <input v-model="remove" type="checkbox" :disabled="!removeOk || !from" data-testid="map-player-from-remove" />
      设为玩家底图后移除原{{ impact?.removes === 'scene' ? '地图' : '楼层' }}
    </label>
    <p v-if="removeWhy && from" class="trpg-field__hint" data-testid="map-player-from-remove-why"><Icon name="info" :size="14" />不能移除原图：{{ removeWhy }}</p>
    <ul v-if="remove && removeOk && impact" class="mn-merge__list" data-testid="map-player-from-impact">
      <li v-if="impact.removes === 'level'">「{{ impact.levelName }}」这一层会从「{{ impact.sceneName }}」里消失。</li>
      <li v-else>「{{ impact.sceneName }}」整张地图会被移除；队伍如果在这张图上，位置回到「还没放」。</li>
      <li v-if="impact.own > 0" class="mn-merge__warn">只属于它的 {{ impact.own }} 项内容（地点、墙灯、手画等）不再显示。</li>
      <li>只移除这一层 / 这张图本身，那张底图图片继续作为玩家底图使用；设好后几秒内可撤销，一步回到设置前。</li>
    </ul>
    <p v-if="why && from" class="trpg-field__err mn-form__fail" data-testid="map-player-from-blocked"><Icon name="warning" :size="14" />{{ why }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-player-from-cancel" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!canGo" data-testid="map-player-from-go">设为玩家底图</button>
    </div>
  </form>
</template>
