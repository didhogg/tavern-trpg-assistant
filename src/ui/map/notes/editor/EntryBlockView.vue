<script setup lang="ts">
// 渲染块（骨架 §7.8.3 / §7.8.5）：一块 5etools 正文原样（骰表、库数值摘要、图片、框…），整块不可拆。
//   不编辑：用库渲染器显示（骰表表头能掷、数值摘要可读），图片点了看大图；
//   编辑：右上 [改][×]（图片 = [图注][放大][×]）。[改] 就地展开库的块编辑（表格单元格 / 小标题段 / 列表；认不出的块 = 这一块的源码框）。
//   [×] 只删正文里这一块；图片同时也在参考图里的，参考图原件不动。
import { mapContentSystem } from "../../systems"
import { computed, inject, provide, ref } from 'vue'
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'
import Icon from '../../../kit/Icon.vue'
import { useImageSrc } from '../../../kit/use-image'
import EntryBody from '../../../libview/EntryBody.vue'
import EntryBlock from '../../../libview/EntryBlock.vue'
import JsonBox from '../../../libview/JsonBox.vue'
import { CODESET_KEY } from '../../../libview/entry-blocks'
import { imageOfEntry } from '../../../../core/map/ref-images'
import { askName, openImage } from '../actions'
import { NOTE_EDITING } from './keys'

const props = defineProps(nodeViewProps)
const editing = inject(NOTE_EDITING, ref(false))
provide(CODESET_KEY, computed(() => 'cn'))
const data = computed(() => props.node.attrs.data as unknown)
const image = computed(() => imageOfEntry(data.value))
const src = useImageSrc(() => image.value?.src)
const kind = computed(() => (image.value ? '图片' : (data.value as { type?: string } | null)?.type === 'table' ? '骰表' : (data.value as { type?: string } | null)?.type === 'statblock' ? '数值摘要' : '块'))
const set = (v: unknown) => props.updateAttributes({ data: v })

// [改]：就地展开
const open = ref(false)
const json = ref<string | null>(null)
const jsonError = ref<string | null>(null)
function applyJson(): void {
  try { set(JSON.parse(json.value ?? 'null') as unknown); json.value = null; jsonError.value = null } catch (e) { jsonError.value = e instanceof Error ? e.message : String(e) }
}
async function caption(): Promise<void> {
  const t = await askName({ title: '图注', label: '图注（可留空）', value: image.value?.title ?? '', allowEmpty: true })
  if (t === null || !data.value || typeof data.value !== 'object') return
  const next = { ...(data.value as Record<string, unknown>) }
  if (t.trim()) next.title = t.trim(); else delete next.title
  set(next)
}
const system = computed(()=>mapContentSystem(undefined,data.value))
</script>

<template>
  <NodeViewWrapper :title="system?.title" :data-foreign="system?.ro" class="map-eblock" :class="{ 'is-editing': editing, 'is-selected': selected }" :data-kind="kind" data-testid="note-block">
    <small v-if="system">{{ system.ro?system.title:system.label }}</small>
    <div v-if="editing && !system?.ro" class="map-eblock__ctl" contenteditable="false">
      <template v-if="image">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="note-block-caption" @click="caption">图注</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click="openImage(image.src, image.title)">放大</button>
      </template>
      <button v-else class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :aria-pressed="open" data-testid="note-block-edit" @click="open = !open; json = null">{{ open ? '完成' : '改' }}</button>
      <button class="trpg-icon-btn" type="button" :aria-label="`删掉这个${kind}`" data-testid="note-block-x" @click="deleteNode()"><Icon name="x" :size="14" /></button>
    </div>
    <div contenteditable="false">
      <figure v-if="image" class="map-eblock__img">
        <button class="map-eblock__imgbtn" type="button" :disabled="!src" :aria-label="`看大图：${image.title ?? '图片'}`" data-testid="note-image" @click="openImage(image.src, image.title)">
          <img v-if="src" :src="src" :alt="image.title ?? '图片'" referrerpolicy="no-referrer">
          <span v-else class="map-empty">图片读不出来</span>
        </button>
        <figcaption v-if="image.title">{{ image.title }}</figcaption>
      </figure>
      <template v-else-if="editing && open">
        <template v-if="json !== null">
          <JsonBox v-model="json" :label="`这个${kind}的源码`" />
          <p v-if="jsonError" class="trpg-field__err" role="alert">{{ jsonError }}</p>
          <div class="lib-inline"><button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" @click="applyJson">用这份源码</button><button class="trpg-btn trpg-btn--small" type="button" @click="json = null">不改了</button></div>
        </template>
        <EntryBlock v-else :value="data" :label="kind" @update="set" @json="json = JSON.stringify(data, null, 1)" />
      </template>
      <div v-else :inert="system?.ro" class="lib-reader-body"><EntryBody :block="data" code-set="cn" /></div>
    </div>
  </NodeViewWrapper>
</template>
