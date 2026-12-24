<script setup lang="ts">
// 右栏、图钉里就地看的一篇（开发指令 §3）：和笔记窗口的「查看」是同一个正文组件——药丸、骰式、[掷] 能点，清单能勾，限知下盖着点一下露出来。好几页的有上一页、下一页。要写，双击正文去笔记窗口。
import { computed, ref, watch } from 'vue'
import { useAppStore } from '../../../stores/app'
import { useToastStore } from '../../../stores/toast'
import NoteBody from './NoteBody.vue'
import type { Heads } from './heads'
import { openNote, viewImage } from './open'
import { usePills } from './use-pills'
import type { PillHit } from './views'

const props = defineProps<{ note: string; /** 这一处放的页（整篇 = 全部看得到的页）；按顺序翻。 */ pages: string[]; /** 打开时停在哪一页。 */ start?: string; readonly?: boolean; /** 挑笔记时标题前面的框。 */ heads?: Heads }>()
const app = useAppStore(), toast = useToastStore()
const { ui, look, act, spec } = usePills(() => (n.value ? { note: n.value.id, ...(cur.value ? { page: cur.value.id } : {}), name: n.value.name } : undefined))
const n = computed(() => ui.map.visibleById.get(props.note) ?? null)
const list = computed(() => n.value?.pages.filter((p) => props.pages.includes(p.id)) ?? [])
const at = ref(Math.max(0, props.pages.indexOf(props.start ?? '')))
watch(list, (l) => { if (at.value >= l.length) at.value = Math.max(0, l.length - 1) })
watch(() => props.start, (s) => { const i = list.value.findIndex((p) => p.id === s); if (i >= 0) at.value = i })
const cur = computed(() => list.value[at.value] ?? null)
/** 给完整的，限知下由正文组件盖着。 */
const whole = computed(() => (cur.value ? ui.map.noteById.get(props.note)?.pages.find((p) => p.id === cur.value!.id)?.entries ?? null : null))
const body = ref<InstanceType<typeof NoteBody> | null>(null)
const image = async (src: string): Promise<string | null> => (/^https?:|^data:image\//.test(src) ? src : src.startsWith('trpg-asset/') ? app.svc().assets.url(src).catch(() => null) : null)
const write = computed(() => { const id = props.note, page = cur.value?.id; return props.readonly || ui.map.readOnly || !page ? undefined : (l: unknown[]): void => ui.map.setNotePage(id, page, l, true) })
function state(s: string, why: string): void { if (s === 'failed') toast.push('error', `没存上：${why}`) }
function pill(h: PillHit): void { void act(h.raw, h.text, h.event, body.value?.nearOf(h.pos)) }
function dbl(e: MouseEvent): void { if (write.value && !(e.target as HTMLElement).closest('.nw-pill, .nw-card, input, button, [data-hidden]')) openNote({ note: props.note, ...(cur.value ? { page: cur.value.id } : {}), edit: true }) }
</script>

<template>
  <div v-if="n && cur" class="nw-inline" data-testid="note-inline">
    <p v-if="list.length > 1" class="nw-inline__nav" data-testid="note-inline-page"><button class="nw-tb" type="button" aria-label="上一页" :disabled="at === 0" @click="at--">‹</button><span>{{ cur.name || '没有名字的一页' }}</span><small>{{ at + 1 }} / {{ list.length }}</small><button class="nw-tb" type="button" aria-label="下一页" :disabled="at >= list.length - 1" @click="at++">›</button></p>
    <NoteBody v-if="whole" ref="body" :heads="heads" :key="`${n.id}:${cur.id}`" :entries="whole" :covered="!ui.full.value" :write="write" :checkable="!!write" :look="look" :image="image" :spec="spec" @state="state" @pill="pill" @card="(raw) => act(raw, null)" @image="(h) => viewImage(h.src, h.title)" @fail="(w) => toast.push('error', w)" @dblclick="dbl" />
    <img v-else-if="cur.src" class="nw-pic" :src="cur.src" alt="">
    <p v-else class="nw-gone">这一页读不出来，原样留着。</p>
  </div>
  <p v-else-if="n" class="nw-gone" data-testid="note-inline-gone">放在这里的那一页已经不在了。</p>
</template>
