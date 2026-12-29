<script setup lang="ts">
// 正文里的一张卡片、整张（稿 §5.4.8）。内容跟着原来那份走，用资料库、人物、地图现成的显示，不重画；写几格由规则体系登记。
import { openRow } from '../table/open-row'
import { computed, defineAsyncComponent, inject, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from 'vue'
import { cardRows, lookOfCard, paramRows } from '../../../core/map/note-card'
import { linkPill } from '../../../core/map/note-doc'
import { linkTag, parseTarget, areaKey } from '../../../core/map/note-tags'
import { entriesText } from '../../../core/map/journal'
import { visibleEntries } from '../../../core/map/note-visibility'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import { CATEGORIES, useRosterStore } from '../../../stores/roster'
import type { SystemNotesSpec } from '../../../rules/system-modules'
import EmbeddedEntity from '../../libview/EmbeddedEntity.vue'
import { useCategoryNames } from '../../libview/useCategoryNames'
import Icon from '../../kit/Icon.vue'
import { useImageSrc } from '../../kit/use-image'
import LevelThumb from '../LevelThumb.vue'
import { infoOfPill, pillIcon } from './open-target'
import { locateCard } from './use-cards'
import { useNotesUi } from './use-notes'
import type { PillLook } from './views'

const NoteBody = defineAsyncComponent(() => import('./NoteBody.vue'))
type Row = Record<string, unknown>
const props = defineProps<{ data: Row; spec: SystemNotesSpec | null; look: (raw: string, text: string | null) => PillLook; image: (src: string) => Promise<string | null> }>()
const emit = defineEmits<{ open: [raw: string] }>()
const app = useAppStore(), lib = useLibViewStore(), ui = useNotesUi(), roster = useRosterStore(), catName = useCategoryNames()
/** 笔记里的笔记只再往里一层，更里面的都写成卡片，免得绕圈。 */
const depth = inject<number>('noteCardDepth', 0)
provide('noteCardDepth', depth + 1)

// ───── 资料条目 ─────
const entry = shallowRef<{ item: Row; ref: { set: string; prop: string; hash: string } } | 'loading' | 'gone'>('loading')
const isEntry = computed(() => props.data.type === 'statblock')
let seq = 0
watch([() => isEntry.value ? JSON.stringify([props.data.prop, props.data.hash, props.data.tag, props.data.name, props.data.source]) : '', () => lib.campaignLib, () => app.svc().backend.library.service.generation], async ([k]) => {
  if (!k) return
  const me = ++seq
  try {
    const at = await locateCard(props.data), c = lib.campaignLib, d = at && c ? await app.svc().backend.library.scoped.detail(c, at, { browse: true }) : null, item = d && 'item' in d ? d.item as Row | null : null
    if (!c) return // 资料库还没读进来：先写存着的名字
    if (me === seq) entry.value = at && item ? { item, ref: at } : 'gone'
  } catch (e) { console.warn('[trpg-assistant] 笔记里的资料卡读不出来', e); if (me === seq) entry.value = 'gone' }
}, { immediate: true })
ui.needLib()
const got = computed(() => (typeof entry.value === 'object' ? entry.value : null))

// ───── 别的：人物、物品、地图、地点、图块、图钉、楼层、笔记 ─────
const target = computed(() => (typeof props.data.ref === 'string' ? parseTarget(props.data.ref) : null))
const raw = computed(() => (got.value ? linkTag(String(got.value.item.name ?? props.data.name), { kind: 'entry', ...got.value.ref }) : typeof props.data.ref === 'string' ? String(linkPill(String(props.data.name ?? ''), props.data.ref).attrs!.raw) : ''))
const info = computed(() => (isEntry.value || !raw.value ? null : infoOfPill(raw.value)))
const view = computed(() => (info.value ? ui.view(info.value) : null))
const person = computed(() => (info.value?.kind === 'actor' ? roster.rows.find((r) => r.id === (info.value as { actor: string }).actor) ?? null : null))
const face = useImageSrc(() => person.value?.img ?? null)
const note = computed(() => { const t = target.value; if (t?.kind !== 'note' && t?.kind !== 'heading') return null; const n = ui.map.visibleById.get(t.note); return n ? n.pages.find((p) => p.id === t.page) ?? n.pages[0] ?? null : null })
const feature = computed(() => (target.value?.kind === 'feature' ? ui.map.featureAnywhere(areaKey(target.value)!) : null))
const scene = computed(() => { const t = target.value, id = t?.kind === 'scene' || t?.kind === 'embedded' ? t.scene : feature.value?.layer.scene; return id ? ui.map.scenes.find((s) => s._id === id) ?? null : null })
const level = computed(() => { const t = target.value, l = (scene.value as { levels?: Array<{ _id?: string }> } | null)?.levels; return t?.kind === 'embedded' && t.field === 'levels' ? t.id : l?.[0]?._id ?? '' })
const where = computed(() => (feature.value ? `${scene.value?.name ?? ''} › ${feature.value.layer.name}` : target.value?.kind === 'embedded' ? scene.value?.name ?? '' : ''))

const gone = computed(() => (isEntry.value ? entry.value === 'gone' : !view.value || view.value.state === 'gone'))
const name = computed(() => String(props.data.displayName ?? (got.value ? got.value.item.name : view.value?.state === 'ok' ? view.value.name : null) ?? props.data.name ?? '没有名字'))
const side = computed(() => (isEntry.value ? [got.value ? catName(got.value.ref.prop) : '', String(props.data.source ?? '')] : [view.value?.label ?? '', full.value && person.value ? CATEGORIES.find((c) => c.id === person.value!.category)?.label ?? '' : '', where.value]).filter(Boolean).join(' · '))
const rows = computed(() => {
  if (got.value) return cardRows(got.value.item, props.spec?.cardFields[got.value.ref.prop])
  const p = person.value
  if (p) return [...(p.level ? [{ label: '等级', value: String(p.level) }] : p.cr !== null && p.cr !== undefined ? [{ label: '挑战', value: String(p.cr) }] : []), ...(p.hp && p.hp.max !== null ? [{ label: '生命', value: `${p.hp.value ?? '—'} / ${p.hp.effectiveMax ?? p.hp.max}` }] : []), ...(full.value && p.ac !== null ? [{ label: '护甲', value: String(p.ac) }] : []), ...(full.value && p.race ? [{ label: '种族', value: p.race }] : []), ...(full.value && p.classes.length ? [{ label: '职业', value: p.classes.map((c) => `${c.name}${c.levels ? ` ${c.levels}` : ''}`).join(' / ') }] : [])]
  return full.value && feature.value ? paramRows(feature.value.feature.properties) : []
})
/** 完整的正文；限知下整张里由正文组件盖着，卡片上那两行只写看得见的字。 */
const whole = computed((): unknown[] => { const t = target.value, p = note.value; return (t && 'note' in t && p ? ui.map.noteById.get(t.note)?.pages.find((x) => x.id === p.id)?.entries : null) ?? [] })
const lines = computed(() => (note.value ? entriesText(ui.full.value ? whole.value : visibleEntries(whole.value) as unknown[]).split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 2) : []))

// ───── 多大 ─────
const root = ref<HTMLElement | null>(null), width = ref(999)
let ro: ResizeObserver | undefined
onMounted(() => { ro = new ResizeObserver(([e]) => { width.value = e!.contentRect.width }); if (root.value) ro.observe(root.value) })
onBeforeUnmount(() => { ro?.disconnect(); seq++ })
/** 作者的怪物卡最少要 348 宽：放不下就写成卡片，给一个「看整张」。 */
const tight = computed(() => got.value?.ref.prop === 'monster' && width.value < 348)
const full = computed(() => lookOfCard(props.data) === 'full' && depth === 0 && !tight.value)
</script>

<template>
  <div ref="root" class="nw-card__in" :data-look="full ? 'full' : 'card'" :data-gone="gone" data-testid="note-card">
    <header class="nw-card__head">
      <LevelThumb v-if="scene && level && !gone" :scene="scene._id" :level="level" :size="40" />
      <img v-else-if="face" class="nw-card__face" :src="face" alt="">
      <Icon v-else :name="isEntry ? 'book-open' : pillIcon(raw)" :size="15" />
      <button class="nw-name" type="button" :disabled="gone" @click="emit('open', raw)">{{ name }}</button>
      <small>{{ side }}</small>
    </header>
    <p v-if="gone" class="nw-card__say">{{ isEntry ? '没装这本书，名字先留着。' : '找不到了，可能已经删了。' }}</p>
    <template v-else>
      <dl v-if="rows.length && !(full && got)" class="nw-card__rows"><div v-for="r in rows" :key="r.label"><dt>{{ r.label }}</dt><dd>{{ r.value }}</dd></div></dl>
      <template v-if="note && !full"><p v-for="(l, i) in lines" :key="i" class="nw-card__line">{{ l }}</p></template>
      <NoteBody v-if="note && full" :note="note.id" :entries="whole" :covered="!ui.full.value" :look="look" :image="image" :spec="spec" @pill="(h) => emit('open', h.raw)" @row="(r, n) => openRow(r, n)" />
      <EmbeddedEntity v-if="full && got && lib.campaignLib" class="nw-card__full lib-dbody" :prop="got.ref.prop" :item="got.item" :code-set="lib.campaignLib.codeSet" />
      <button v-if="tight && lookOfCard(data) === 'full'" class="nw-name" type="button" @click="emit('open', raw)">看整张</button>
    </template>
  </div>
</template>
