<script setup lang="ts">
// 工具总设置（自定义工具集）（设计 D02-C、D03-M3 第 7 条）：改动先在草稿里，[保存设置] 才写本机；[取消] / ✕ / Esc 丢弃。
// 内置集只读，给 [复制为自定义]；自定义集可勾选（至少留 1 个）、[↑][↓] 排序、新建、重命名、复制、删除（双键）。P9 的「场景联动」前不渲染。
import { computed, reactive, ref } from 'vue'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { useModalStore } from '../../stores/modal'
import { toolPrefs, setToolPrefs } from './local-prefs'
import { SET_NAME_MAX, TOOLS, copySet, createSet, deleteSet, moveTool, renameSet, setById, setNameError, toggleTool, toolDef, type ToolPrefs } from './tool-sets'

const modal = useModalStore()
const draft = reactive<ToolPrefs>({ activeToolSetId: toolPrefs.activeToolSetId, customToolSets: toolPrefs.customToolSets.map((s) => ({ ...s, tools: [...s.tools] })) })
const apply = (p: ToolPrefs): void => { draft.activeToolSetId = p.activeToolSetId; draft.customToolSets = p.customToolSets }
const sets = computed(() => [setById(draft, 'general'), setById(draft, 'all'), ...draft.customToolSets])
const cur = computed(() => setById(draft, draft.activeToolSetId))
const rows = computed(() => { // 已勾选的按集内顺序在前，没勾的按登记顺序跟后（内置集全勾）
  const on = cur.value.tools
  return [...on.map(toolDef), ...TOOLS.filter((t) => !on.includes(t.id))]
})
const note = ref('')
const tick = ref(0) // 被拦下的取消勾选：让勾选框重新画一遍，回到已勾选的样子
const mode = ref<'new' | 'rename' | null>(null)
const nameText = ref('')
const nameErr = computed(() => (mode.value ? setNameError(draft, nameText.value, mode.value === 'rename' ? cur.value.id : undefined) : ''))
const confirmDelete = ref(false)

function startNaming(m: 'new' | 'rename'): void { mode.value = m; nameText.value = m === 'rename' ? cur.value.name : ''; note.value = ''; confirmDelete.value = false }
function commitNaming(): void {
  if (nameErr.value || !mode.value) return
  apply(mode.value === 'new' ? createSet(draft, nameText.value) : renameSet(draft, cur.value.id, nameText.value))
  mode.value = null
}
function toggle(tool: (typeof TOOLS)[number]['id']): void { const r = toggleTool(draft, cur.value.id, tool); note.value = r.error; if (r.error) tick.value += 1; apply(r.prefs) }
const remove = (): void => { apply(deleteSet(draft, cur.value.id)); confirmDelete.value = false }
function save(): void { setToolPrefs({ activeToolSetId: draft.activeToolSetId, customToolSets: draft.customToolSets }); modal.close(true) }
</script>

<template>
  <div class="mn-form mn-tset" data-testid="map-tool-settings">
    <div class="mn-tset__bar">
      <label class="trpg-field__label" for="mn-tset-pick">工具集</label>
      <select id="mn-tset-pick" class="trpg-input" :value="draft.activeToolSetId" data-testid="map-tset-pick" @change="draft.activeToolSetId = ($event.target as HTMLSelectElement).value; mode = null; note = ''; confirmDelete = false">
        <option v-for="s in sets" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
      <span v-if="cur.builtin" class="mn-tset__badge" data-testid="map-tset-builtin">内置</span>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tset-new" @click="startNaming('new')"><Icon name="plus" :size="14" />新建工具集</button>
    </div>
    <div v-if="!cur.builtin" class="mn-tset__ops">
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tset-rename" @click="startNaming('rename')">重命名</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tset-copy" @click="apply(copySet(draft, cur.id))">复制</button>
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tset-delete" @click="confirmDelete = true; mode = null">删除</button>
    </div>
    <p v-if="cur.builtin" class="mn-tset__note" data-testid="map-tset-builtin-note">
内置工具集不可直接修改，点「复制为自定义」即可按习惯调整
      <button class="trpg-btn trpg-btn--small" type="button" data-testid="map-tset-copy-builtin" @click="apply(copySet(draft, cur.id))">复制为自定义</button>
    </p>
    <div v-if="mode" class="trpg-field mn-tset__name" data-testid="map-tset-naming">
      <input v-model="nameText" class="trpg-input" type="text" :maxlength="SET_NAME_MAX" placeholder="工具集名称" aria-label="工具集名称" data-autofocus data-testid="map-tset-name" autocomplete="off" @keydown.enter.prevent="commitNaming" />
      <span v-if="nameErr && nameText !== ''" class="trpg-field__err" data-testid="map-tset-name-err"><Icon name="warning" :size="14" />{{ nameErr }}</span>
      <span v-else-if="nameErr && mode === 'new' && nameText === ''" class="trpg-field__hint">请输入名称</span>
      <div class="mn-form__actions">
        <button class="trpg-btn trpg-btn--small" type="button" @click="mode = null">取消</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" :disabled="!!nameErr" data-testid="map-tset-name-ok" @click="commitNaming">{{ mode === 'new' ? '创建' : '保存名称' }}</button>
      </div>
    </div>
    <div v-if="confirmDelete" class="mn-tset__del" data-testid="map-tset-del-confirm">
      <span>确定删除工具集「{{ cur.name }}」？</span>
      <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" data-testid="map-tset-del-yes" @click="remove">删除</button>
      <button class="trpg-btn trpg-btn--small trpg-btn--primary" type="button" data-autofocus data-testid="map-tset-del-no" @click="confirmDelete = false">取消</button>
    </div>
    <p class="mn-tset__lead">勾选本工具集要显示的工具，用 [↑][↓] 调整从左到右的顺序：</p>
    <ul class="mn-tset__list" data-testid="map-tset-list">
      <li v-for="(t, i) in rows" :key="t.id" class="mn-tset__row">
        <Checkbox :key="`${t.id}-${tick}`" :model-value="cur.tools.includes(t.id)" :disabled="!!cur.builtin" :label="t.label" :data-testid="`map-tset-check-${t.id}`" @update:model-value="toggle(t.id)">
          <Icon :name="t.icon" :size="15" /><b>{{ t.label }}</b><small>{{ t.desc }}</small>
        </Checkbox>
        <span class="mn-tset__move">
          <button class="mn-iconbtn" type="button" :disabled="!!cur.builtin || !cur.tools.includes(t.id) || i === 0" aria-label="上移" :data-testid="`map-tset-up-${t.id}`" @click="apply(moveTool(draft, cur.id, t.id, -1))"><Icon name="caret-up" :size="14" /></button>
          <button class="mn-iconbtn" type="button" :disabled="!!cur.builtin || !cur.tools.includes(t.id) || i >= cur.tools.length - 1" aria-label="下移" :data-testid="`map-tset-down-${t.id}`" @click="apply(moveTool(draft, cur.id, t.id, 1))"><Icon name="caret-down" :size="14" /></button>
        </span>
      </li>
    </ul>
    <p class="mn-tset__hint">提示：未勾选的工具只是暂时收起，切到「全部工具」随时可直接启用。</p>
    <p v-if="note" class="trpg-field__err" role="alert" data-testid="map-tset-note"><Icon name="warning" :size="14" />{{ note }}</p>
    <div class="mn-form__actions">
      <button class="trpg-btn" type="button" data-testid="map-tset-cancel" @click="modal.close(true)">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="button" data-testid="map-tset-save" @click="save">保存设置</button>
    </div>
  </div>
</template>
