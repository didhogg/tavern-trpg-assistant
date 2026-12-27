<script setup lang="ts">
// 就地看的一篇（开发指令 §3）：和笔记窗口的「查看」是同一个正文组件——药丸、骰式、[掷] 能点，清单能勾，限知下盖着点一下露出来。要写，双击正文去笔记窗口，光标落在那个字上。
import { fullImageSrc, noteImageSrc } from './image-src'
import { useLibViewStore } from '../../../stores/libview'
import { openRow } from '../table/open-row'
import { computed, ref } from 'vue'
import { isBlankPage } from '../../../core/map/note-pane'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { useAppStore } from '../../../stores/app'
import { useToastStore } from '../../../stores/toast'
import NoteBody from './NoteBody.vue'
import NotePic from './NotePic.vue'
import { findKey } from './find'
import type { Heads } from './heads'
import { openNote, viewImage } from './open'
import { infoOfPill } from './open-target'
import { usePills } from './use-pills'
import type { PillHit, PillLook } from './views'

const props = defineProps<{ note: string; page: string; readonly?: boolean; /** 挑笔记时标题前面的框。 */ heads?: Heads; /** 放在哪个东西上看的：正文里点名的就是它，写成普通字；点了别的走开，[回到 …] 回它。 */ on?: { holder: HolderRef; name: string } }>()
const app = useAppStore(), toast = useToastStore()
const { ui, look, act, spec } = usePills(() => props.on ?? (n.value ? { note: n.value.id, page: props.page, name: n.value.name } : undefined), () => n.value?.id)
const n = computed(() => ui.map.visibleById.get(props.note) ?? null), cur = computed(() => n.value?.pages.find((p) => p.id === props.page) ?? null)
/** 给完整的，限知下由正文组件盖着。 */
const whole = computed(() => (cur.value ? ui.map.noteById.get(props.note)?.pages.find((p) => p.id === props.page)?.entries ?? null : null))
const body = ref<InstanceType<typeof NoteBody> | null>(null), me = computed(() => (props.on ? refKey(props.on.holder) : ''))
const plain = computed(() => { const f = look.value; return (raw: string, own: string | null): PillLook => { const v = f(raw, own), i = me.value ? infoOfPill(raw) : null; return i && refKey(i as HolderRef) === me.value ? { icon: '', text: v.text, role: 'plain' } : v } })
const image = (src: string): Promise<string | null> => noteImageSrc(app, useLibViewStore(), src)
const fullSrc = (src: string): string => fullImageSrc(app, useLibViewStore(), src)
const write = computed(() => (props.readonly || ui.map.readOnly || !cur.value ? undefined : (l: unknown[]): void => ui.map.setNotePage(props.note, props.page, l, true)))
function state(s: string, why: string): void { if (s === 'failed') toast.push('error', `没存上：${why}`) }
function pill(h: PillHit): void { void act(h.raw, h.text, h.event, body.value?.nearOf(h.pos)) }
const edit = (at?: number): void => openNote({ note: props.note, page: props.page, edit: true, ...(at === undefined ? {} : { at }) })
let touch = false
const pressed = (e: PointerEvent): void => { touch = e.pointerType === 'touch' }
function dbl(e: MouseEvent): void { if (write.value && !touch && !(e.target as HTMLElement).closest('.nw-pill, .nw-card, input, button, [data-hidden]')) edit(body.value?.editor.view.posAtCoords({ left: e.clientX, top: e.clientY })?.pos) }
/** 在这篇里标出 q；at = 停在第几处，-1 = 都不停。交回一共几处。 */
function find(q: string, at: number): number {
  const v = body.value?.editor.view
  if (!v) return 0
  v.dispatch(v.state.tr.setMeta(findKey, { q, at }).setMeta('addToHistory', false))
  return findKey.getState(v.state)?.hits.length ?? 0
}
const now = (): HTMLElement | null => body.value?.editor.view.dom.querySelector<HTMLElement>('.nw-hit.is-now') ?? null
defineExpose({ find, now, edit })
</script>

<template>
  <div v-if="n && cur" class="nw-inline" data-testid="note-read" @pointerdown="pressed">
    <p v-if="whole && isBlankPage(whole)" class="nw-gone">这篇还是空的。<button v-if="write" class="ob-link" type="button" data-testid="note-read-start" @click="edit()">写点什么</button></p>
    <NoteBody
      v-else-if="whole" ref="body" :key="`${n.id}:${page}`" :note="n.id" :heads="heads" :entries="whole" :covered="!ui.full.value" :write="write" :checkable="!!write" :look="plain" :image="image" :spec="spec"
      @state="state" @pill="pill" @card="(raw) => act(raw, null)" @image="(h) => viewImage(fullSrc(h.src), h.title)" @dblclick="dbl" @table="(at) => openNote({ note, page, at })" @row="(r, n) => openRow(r, n)" zoomable
    />
    <NotePic v-else-if="cur.src" :src="cur.src" :video="cur.type === 'video'" />
    <p v-else class="nw-gone">这篇读不出来，原样留着。</p>
  </div>
</template>
