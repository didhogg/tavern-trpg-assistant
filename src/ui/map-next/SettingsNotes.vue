<script setup lang="ts">
// D08 页签③「笔记与关联」（2A）：这张图的整图说明笔记（官方 Scene.journal 只放一条）。2A 只做「选一条已有笔记当说明 / 取消关联」，
//   完整笔记编辑器、新建笔记、关联网页与参考图归 P8-5（设计 2A 小节），这里不画假入口。
import { computed, ref } from 'vue'
import { useMapStore } from '../../stores/map'
import Icon from '../kit/Icon.vue'
import SelectField from '../kit/SelectField.vue'

const props = defineProps<{ scene: string }>()
const map = useMapStore()
const ro = computed(() => map.readOnly)
const failure = ref('')
const sc = computed(() => map.scenes.find((s) => s._id === props.scene)!)
const linkedId = computed(() => (typeof sc.value.journal === 'string' && sc.value.journal ? sc.value.journal : null))
const linked = computed(() => (linkedId.value ? map.notes.find((n) => n.id === linkedId.value) ?? null : null))
const options = computed(() => map.notes.map((n) => ({ value: n.id, label: n.name || '（未命名笔记）' })))
const excerpt = computed(() => { const t = (linked.value?.text ?? '').replace(new RegExp(`^${linked.value?.name ?? ''}\\n?`), '').trim(); return t.length > 160 ? `${t.slice(0, 160)}…` : t })
async function set(id: string | null): Promise<void> {
  failure.value = ''
  try { await map.setSceneNote(props.scene, id) } catch (e) { failure.value = e instanceof Error ? e.message : String(e) }
}
</script>

<template>
  <div class="mn-form mn-setn" data-testid="set-notes">
    <p v-if="failure" class="trpg-field__err mn-form__fail" role="alert" data-testid="set-notes-failure"><Icon name="warning" :size="14" />{{ failure }}</p>
    <div class="trpg-field">
      <span class="trpg-field__label">整图说明笔记</span>
      <div v-if="linked" class="mn-setn__card" data-testid="set-note-linked">
        <strong>{{ linked.name || '（未命名笔记）' }}</strong>
        <p v-if="excerpt">{{ excerpt }}</p>
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" data-testid="set-note-unlink" @click="set(null)">取消关联</button>
      </div>
      <p v-else-if="linkedId" class="trpg-field__hint" data-testid="set-note-missing"><Icon name="warning" :size="14" />这张图关联的笔记已经不存在了。<button class="trpg-btn trpg-btn--small" type="button" :disabled="ro" @click="set(null)">清除关联</button></p>
      <p v-else class="trpg-field__hint" data-testid="set-note-none"><Icon name="info" :size="14" />这张地图还没有说明笔记。</p>
      <SelectField v-if="options.length" :model-value="linkedId ?? undefined" label="选一条笔记当说明" :options="options" :selected-label="linked?.name || '选一条已有笔记…'" placeholder="选一条已有笔记…" :disabled="ro" data-testid="set-note-pick" @update:model-value="(v) => v && set(v)" />
      <p v-else class="trpg-field__hint"><Icon name="info" :size="14" />笔记库里还没有笔记。新建与编辑笔记在后面的阶段开放。</p>
    </div>
  </div>
</template>
