<script setup lang="ts">
// 顶级【笔记】页（§3.1、§3.7、§3.8）：全战役唯一笔记总管；宽屏两栏大屏读写，窄屏两屏保活切页。
// 切篇、挑点、离开前先 settle；保活隐藏时不抢快捷键、不拿旧稿覆盖另一端刚保存的正文。
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { unitKey } from '../../core/map/note-places'
import { useCampaignStore } from '../../stores/campaign'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useUiStore, type PageId } from '../../stores/ui'
import Icon from '../kit/Icon.vue'
import MapSash from '../map-next/MapSash.vue'
import NoteEditorPane, { type Draft } from '../map-next/notes/NoteEditorPane.vue'
import NotesSidebar from './NotesSidebar.vue'
import { filterRecent, pushRecent, readLastNote, readRecent, saveLastNote, type RecentItem } from './note-views'
import { notesJump } from './notes-nav'

const map = useMapStore(), campaign = useCampaignStore(), ui = useUiStore(), modal = useModalStore()
const phone = computed(() => ui.layout === 'narrow')
const ownerKey = computed(() => campaign.owner?.ownerKey ?? '')

const sidebar = ref<InstanceType<typeof NotesSidebar> | null>(null)
const editor = ref<InstanceType<typeof NoteEditorPane> | null>(null)

const current = ref<{ note?: string; page?: string; edit?: boolean; find?: string; draft?: Draft } | null>(null)
const mobileDetail = ref(false)
const recent = ref<RecentItem[]>([])

const activeUnit = computed(() => (current.value?.note ? unitKey({ note: current.value.note, page: current.value.page ?? null }) : null))
const paneActive = computed(() => ui.page === 'notes' && !modal.visible && (!phone.value || mobileDetail.value))
const recentVisible = computed(() => filterRecent(recent.value, map.visibleById))
const emptyCabinet = computed(() => !map.visibleNotes.length && !map.allNoteFolders.length)
const backLabel = computed(() => (sidebar.value?.searching ? '返回结果' : '返回列表'))

function loadForCampaign(): void {
  recent.value = readRecent(ownerKey.value)
  const last = readLastNote(ownerKey.value)
  if (last && map.visibleById.has(last.note)) {
    const n = map.visibleById.get(last.note)!
    const pg = last.page && n.pages.some((p) => p.id === last.page) ? last.page : undefined
    current.value = { note: last.note, ...(pg ? { page: pg } : {}) }
  } else {
    current.value = null
  }
  mobileDetail.value = false
}

watch(ownerKey, () => loadForCampaign(), { immediate: true })

const SIDE_KEY = 'trpg-assistant:notes-side-w'
const SIDE_DEFAULT = 276, SIDE_MIN = 220, SIDE_MAX = 440
const sideW = ref(SIDE_DEFAULT)
try {
  const saved = Number(localStorage.getItem(SIDE_KEY))
  if (Number.isFinite(saved) && saved >= SIDE_MIN && saved <= SIDE_MAX) sideW.value = Math.round(saved)
} catch { /* 存储不可用时保留默认宽度 */ }
function setSideW(w: number): void {
  sideW.value = w
  try { localStorage.setItem(SIDE_KEY, String(w)) } catch { /* 存储不可用时忽略 */ }
}
function resetSideW(): void { setSideW(SIDE_DEFAULT) }

function applyTarget(t: { note: string; page: string | null; find?: string; edit?: boolean }): void {
  current.value = { note: t.note, ...(t.page ? { page: t.page } : {}), ...(t.edit ? { edit: true } : {}), ...(t.find ? { find: t.find } : {}) }
  recent.value = pushRecent(ownerKey.value, { note: t.note, page: t.page })
  saveLastNote(ownerKey.value, { note: t.note, page: t.page })
  if (phone.value) mobileDetail.value = true
}

function openTarget(t: { note: string; page: string | null; find?: string; edit?: boolean }): void {
  const apply = (): void => applyTarget(t)
  if (!editor.value || editor.value.leave(apply)) apply()
}

function openDraft(d: Draft): void {
  const apply = (): void => {
    current.value = { edit: true, draft: d }
    if (phone.value) mobileDetail.value = true
  }
  if (!editor.value || editor.value.leave(apply)) apply()
}

function onOpenedNote(id: string): void {
  current.value = { note: id, edit: editor.value?.editing ?? true }
  recent.value = pushRecent(ownerKey.value, { note: id, page: null })
  saveLastNote(ownerKey.value, { note: id, page: null })
}

function onDeleted(): void {
  current.value = null
  saveLastNote(ownerKey.value, null)
  mobileDetail.value = false
}

function onBack(): void {
  const apply = (): void => { mobileDetail.value = false }
  if (!editor.value || editor.value.leave(apply)) apply()
}

// 响应跨页跳转（浮窗 [↗ 在笔记页打开]、showBook、地图搜无结果跳全库、看笔记）：等 sidebar 挂载完成再消费，避免首次进入时丢 query/mode/book
function applyJump(): void {
  const j = notesJump.value
  if (!j || !sidebar.value) return
  notesJump.value = null
  if (j.mode) sidebar.value.setMode(j.mode)
  if (j.query !== undefined) sidebar.value.setSearch(j.query)
  if (j.book) sidebar.value.revealBook(j.book)
  if (j.note) openTarget({ note: j.note, page: j.page ?? null, ...(j.edit ? { edit: true } : {}), ...(j.find ? { find: j.find } : {}) })
}
watch(() => notesJump.value?.n, () => applyJump())

// 离开笔记页前先 settle（失败则拦截）
function leaveGuard(next: PageId): boolean {
  if (ui.page !== 'notes' || next === 'notes' || !editor.value) return true
  return editor.value.leave(() => ui.go(next))
}
onMounted(() => { ui.leaveGuards.add(leaveGuard); void applyJump() })
onBeforeUnmount(() => ui.leaveGuards.delete(leaveGuard))
</script>

<template>
  <div class="np-page" :data-narrow="phone" data-testid="notes-page">
    <NotesSidebar
      v-show="!phone || !mobileDetail"
      ref="sidebar"
      :style="!phone ? { width: `${sideW}px` } : undefined"
      :active-unit="activeUnit"
      :recent="recent"
      @open="openTarget"
      @draft="openDraft"
    />
    <MapSash v-if="!phone" side="left" :width="sideW" :min="SIDE_MIN" :max="SIDE_MAX" label="拖动调整笔记栏宽度" data-testid="notes-sash" @resize="setSideW" @reset="resetSideW" />
    <main v-show="!phone || mobileDetail" class="np-main" data-testid="notes-main">
      <NoteEditorPane
        v-if="current"
        ref="editor"
        mode="page"
        :active="paneActive"
        :open-id="current.note"
        :open-page="current.page"
        :edit="current.edit"
        :find="current.find"
        :draft="current.draft"
        :back-label="backLabel"
        @back="onBack"
        @opened-note="onOpenedNote"
        @deleted="onDeleted"
      />
      <div v-else-if="emptyCabinet" class="np-welcome" data-testid="notes-welcome">
        <Icon name="note" :size="36" class="np-welcome__ic" />
        <h2>还没有战役笔记</h2>
        <p>写下线索、NPC 秘密或地点说明，随时放到地图和人物上。</p>
        <div v-if="!map.readOnly" class="np-welcome__acts">
          <button class="trpg-btn trpg-btn--primary" type="button" data-testid="notes-welcome-new" @click="openDraft({ folder: null, top: true })"><Icon name="plus" :size="14" />写第一篇笔记</button>
          <button class="trpg-btn" type="button" data-testid="notes-welcome-import" @click="sidebar?.triggerImport()">导入笔记…</button>
        </div>
      </div>
      <div v-else class="np-welcome" data-testid="notes-idle">
        <Icon name="note" :size="32" class="np-welcome__ic" />
        <h2>选择一篇笔记开始阅读或续写</h2>
        <div v-if="recentVisible.length" class="np-idle__recent">
          <p class="np-idle__k">最近打开</p>
          <ul>
            <li v-for="r in recentVisible" :key="r.key">
              <button class="nw-name" type="button" @click="openTarget(r)">{{ r.name }}</button>
            </li>
          </ul>
        </div>
        <div v-if="!map.readOnly" class="np-welcome__acts">
          <button class="trpg-btn trpg-btn--primary" type="button" data-testid="notes-idle-new" @click="openDraft({ folder: null, top: true })"><Icon name="plus" :size="14" />新建笔记</button>
          <button class="trpg-btn" type="button" data-testid="notes-idle-import" @click="sidebar?.triggerImport()">导入笔记…</button>
        </div>
      </div>
    </main>
  </div>
</template>
