<script setup lang="ts">
// 笔记轻浮窗薄壳（§3.3）：复用 NoteEditorPane，只负责弹窗关闭与「在笔记页打开」跳转。
import type { HolderRef } from '../../../core/map/refs'
import { useModalStore } from '../../../stores/modal'
import { openNotesPage } from '../../notes/notes-nav'
import NoteEditorPane, { type Draft } from './NoteEditorPane.vue'

export type { Draft }
defineProps<{ winKey: string; openId?: string; openPage?: string; edit?: boolean; at?: number; focus?: string; find?: string; holder?: HolderRef; draft?: Draft }>()
const modal = useModalStore()
function onOpenInPage(target: { note: string; page?: string; edit: boolean }): void {
  modal.closeThen(() => openNotesPage(target), true)
}
</script>

<template>
  <NoteEditorPane
    mode="window"
    :win-key="winKey"
    :open-id="openId"
    :open-page="openPage"
    :edit="edit"
    :at="at"
    :focus="focus"
    :find="find"
    :holder="holder"
    :draft="draft"
    @open-in-page="onOpenInPage"
  />
</template>
