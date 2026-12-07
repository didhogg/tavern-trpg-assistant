<script setup lang="ts">
// 物品卡「说明」页：默认读模式（库里有这条的，显示库里的中文资料；自制 / 改过的显示存下来的文字），点「编辑说明」才变成输入框。
// 输入框的起点 = 现在读到的这段文字（中文），保存才写进人物；写了以后这件物品的说明就是玩家自己的一份（flags.tavern-trpg.described），不再跟着库走。
// 没点编辑、没改字 = 什么都不写，存档里的原文不动。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useAppStore } from '../../stores/app'
import { useLibViewStore } from '../../stores/libview'
import type { SheetEdit } from '../../rules/kernel/frame/commands-sheet'
import EntryPage from '../libview/EntryPage.vue'
import { shownDescription, shownRef } from './table/rows'

const props = defineProps<{ itemId: string }>()
const person = usePersonStore()
const app = useAppStore()
const lib = useLibViewStore()
/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
const item = computed<any>(() => ((person.sheet?.items ?? []) as any[]).find((i) => i.id === props.itemId) ?? null)
const entryRef = computed(() => (person.sheet ? shownRef(person.sheet, props.itemId) : null))
const written = computed(() => item.value?.flags?.['tavern-trpg']?.described === true)
const fromLibrary = computed(() => !!entryRef.value && !written.value)
const htmlToText = (html: string): string => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim()
const escape = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const stored = computed(() => htmlToText(String(item.value?.system?.description?.value ?? '')))
/** 没有库条目可挂、也没被玩家改写过的（种族 / 背景特性等）：后端按条目位置取好的中文说明（和表格展开同一份）；没有就还是物品自己存的。 */
const plain = computed(() => (!written.value && person.sheet ? shownDescription(person.sheet, props.itemId) : '') || stored.value)
const body = ref<HTMLElement | null>(null)
const editing = ref(false)
const draft = ref('')
const origin = ref('')

/** 库条目正文（作者 entries）→ 纯文字：{@标签 显示字|…} 取显示字；带名字的小节名字放前面。 */
const untag = (t: string): string => { let out = t; for (let i = 0; i < 4 && /\{@/.test(out); i++) out = out.replace(/\{@\w+\s+([^{}]*)\}/g, (_m, a: string) => a.split('|')[0]); return out }
function flat(b: unknown): string[] {
  if (typeof b === 'string') return [untag(b)]
  if (Array.isArray(b)) return b.flatMap(flat)
  if (!b || typeof b !== 'object') return []
  const o = b as Record<string, unknown>
  return [...(typeof o.name === 'string' ? [untag(o.name)] : []), ...flat(o.entries), ...flat(o.items)]
}
/** 库里这条的中文正文（和读模式显示的同一条，只取说明文字，不带来源行 / 价格重量那一块）。 */
async function libraryText(): Promise<string> {
  const c = lib.campaignLib
  if (!c || !entryRef.value) return ''
  const d = await app.svc().backend.library.scoped.detail(c, entryRef.value as never, { browse: true })
  return d && !('hidden' in d) ? flat((d.item as { entries?: unknown }).entries).join('\n\n').trim() : ''
}
/** 读模式里作者卡片的「正文」那一格（作者渲染的说明段落，不含来源行和类型 / 价格 / 重量那一块）。 */
const renderedProse = (): string => (body.value?.querySelector<HTMLElement>('.lib-author-block td.ve-pb-2')?.innerText ?? '').replace(/\n{3,}/g, '\n\n').trim()
async function startEdit(): Promise<void> {
  if (fromLibrary.value) {
    origin.value = renderedProse() || (await libraryText().catch((e: unknown) => { console.warn('[trpg-assistant] 读库里说明没成功', e); return '' })) || (body.value?.innerText ?? '').trim()
  } else origin.value = plain.value
  draft.value = origin.value
  editing.value = true
}
const changed = computed(() => editing.value && draft.value.trim() !== origin.value)
/** 暂存的改动写成官方存的样子：一段一个 <p>，段里换行用 <br>。 */
function buildEdits(): SheetEdit[] {
  if (!changed.value) return []
  const html = draft.value.trim().split(/\n{2,}/).map((p) => `<p>${escape(p).replace(/\n/g, '<br>')}</p>`).join('')
  return [
    { kind: 'item', itemId: props.itemId, path: 'system.description.value', value: html },
    { kind: 'item', itemId: props.itemId, path: 'flags.tavern-trpg.described', value: true },
  ]
}
defineExpose({ pending: computed(() => (changed.value ? 1 : 0)), buildEdits, reset: () => { editing.value = false } })
</script>

<template>
  <div class="idesc" data-testid="ic-desc">
    <template v-if="!editing">
      <div ref="body" class="idesc-body" data-testid="ic-desc-body">
        <EntryPage v-if="fromLibrary" :entry-ref="entryRef as never" body-only />
        <p v-else-if="plain" class="dt-desc">{{ plain }}</p>
        <p v-else class="ps-drawer-note">这件物品还没有说明文字。点「编辑说明」写一段。</p>
      </div>
      <div class="idesc-foot">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="person.readOnly" data-testid="ic-desc-edit" @click="startEdit">编辑说明</button>
      </div>
    </template>
    <template v-else>
      <label class="idesc-field"><span>说明</span>
        <textarea v-model="draft" class="trpg-input idesc-text" rows="10" data-testid="ic-desc-text" />
      </label>
      <p class="ps-drawer-note">保存后，这件物品的说明就是你写的这一份，不再跟着资料库里的条目走（资料库里的原条目不会变）。</p>
      <div class="idesc-foot">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" data-testid="ic-desc-cancel" @click="editing = false">放弃修改</button>
      </div>
    </template>
  </div>
</template>
