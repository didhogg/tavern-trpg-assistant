<script setup lang="ts">
// 从库里加一条到这个人（空白卡建人 / 加职业 / 换种族 …）：作者「导入到人物」整路，作者要问的一题一题在这里答（同一个弹窗里换页，不叠窗口）。
// 一问一答：作者在小窗里停在题上，答一题接着跑一段（person.importStep）；答完先列出「会加上什么」，确认才写进存档（一条撤销），取消 = 什么都不变。
// 已答的题排在上面，点一题 = 回到那题重答（后面的答案丢掉）。题目文字已过唯一显示出口；界面只收选择。
import type { ImportHow, RedoLevel } from '../../../rules/kernel/import-flow'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { EntryRef } from '../../../library/scopes'
import type { AskAnswer } from '../../../rules/kernel/author-ask-types'
import type { ImportQuestion, ImportStep } from '../../../rules/kernel/import-flow'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import Icon from '../../kit/Icon.vue'
import Checkbox from '../../kit/Checkbox.vue'
import { useResultFill } from '../auto-fill'
import { openEntry } from '../../libview/open'
import AskAsi from './AskAsi.vue'
import AskEquipment from './AskEquipment.vue'
import AskForm from './AskForm.vue'
import AskParts from './AskParts.vue'
import { classBuilds } from '../view-tabs'
import ClassPrep, { type PrepAt, type PrepChip } from './ClassPrep.vue'

/** closeOnBack：直接打开的（升级）没有上一页，返回 = 关掉弹窗。 */
/** level：从等级菜单「改到第几级」进来的，等级题预先选好这一级。 */
/** embedded：嵌在别的页里（职业与出身弹窗右边）：确认后交 done 给外面，不动弹窗；backText = 第一题时返回按钮的字。 */
const props = defineProps<{ entryRef: EntryRef; name: string; replace?: { id: string; name: string }; closeOnBack?: boolean; level?: number; embedded?: boolean; stay?: boolean; spellSourceItem?: string; backText?: string; redoLevel?: RedoLevel }>()
/** shown：这一页该露面了（作者问了题 / 出错 / 要确认 / 职业先定等级）。作者一题都没问、直接写入的（加物品）一直不露面，外面的选择页留着显示「正在加…」。 */
const emit = defineEmits<{ back: []; done: []; shown: [] }>()
const person = usePersonStore()
// 升级（给了目标等级、不是重选某一级）：结果出来按「结果一并填入输入框」进酒馆输入框（auto-fill.ts 登记的「升级」）
const levelUp = computed(() => props.level !== undefined && !props.redoLevel && !props.replace)
const { autoFill: levelFill, report: reportLevel } = useResultFill('level')
const modal = useModalStore()

const answers = ref<AskAnswer[]>([])
const asked = ref<Array<{ question: ImportQuestion; answer: AskAnswer }>>([])
const step = shallowRef<ImportStep | null>(null)
const pending = shallowRef<AskAnswer | null>(null)
const busy = ref(false)
const slow = ref(false)
/** 作者一题都没问、会直接写入：不画「会带来」那一页（驾驶员 12-07：加物品时闪一下的窗口删掉）。 */
const quiet = ref(false)
let staged = false // 小窗里有没确认的改动（作者停在题上时已写了一部分；答完那一步是全部）
/** 职业 / 子职业：先定目标等级、子职业（ClassPrep），定好的交给作者（作者不再问等级）；重新选某一级直接定好。null = 还在定。 */
const how = shallowRef<ImportHow | null>(props.redoLevel ? { redo: props.redoLevel } : null)
const prepChips = ref<PrepChip[]>([])
const prepAt = shallowRef<PrepAt | null>(null)
/** 更换职业：被换掉的那个职业现在的等级（新职业默认也到这一级）。换的不是职业就是 undefined。 */
const replaceLevel = computed(() => (props.replace && person.sheet ? classBuilds(person.sheet).find((c) => c.id === props.replace!.id)?.levels : undefined))
const prepBack = computed(() => prepChips.value.filter((c) => !c.fixed).at(-1) ?? null)
function prepped(h: ImportHow, chips: PrepChip[]): void { how.value = { ...h, ...(props.spellSourceItem ? { spellSourceItem: props.spellSourceItem } : {}) }; prepChips.value = chips; void run() }

// 换子职业 / 换种族 / 换背景：先按 B3 只算不存地演一遍旧条目会收回什么；和 ImportAsk 的“会加上”一起给玩家确认。
// 旧条目的删除仍由后端 importBegin 的 replaceItemId 做（同一条撤销），这里只显示预览，不另写删除逻辑。
type RemovePreview = NonNullable<Awaited<ReturnType<typeof person.removePreview>>>
const replacePreview = shallowRef<RemovePreview | null>(null)
const replacePreviewLoading = ref(false)
const replacePreviewError = ref<string | null>(null)
const removedRows = computed(() => {
  const p = replacePreview.value
  if (!p) return []
  const seen = new Set<string>()
  return [...p.removed, ...p.removedGrants].filter((it) => { if (seen.has(it.id)) return false; seen.add(it.id); return true })
})
let replacePreviewLoad: Promise<void> | null = null
function loadReplacePreview(): Promise<void> {
  if (!props.replace) return Promise.resolve()
  if (replacePreviewLoad) return replacePreviewLoad
  replacePreviewLoading.value = true
  replacePreviewError.value = null
  replacePreviewLoad = (async () => {
    try {
      replacePreview.value = await person.removePreview(props.replace!.id)
      if (!replacePreview.value) replacePreviewError.value = '没算出旧条目会收回什么；确认后仍由作者导入收尾，可以撤销。'
    } catch (e) {
      replacePreviewError.value = e instanceof Error ? e.message : String(e)
    } finally { replacePreviewLoading.value = false }
  })()
  return replacePreviewLoad
}
/** 回到目标等级 / 子职业那一步：作者那边的全部丢掉重来。 */
async function reprep(chip: PrepChip): Promise<void> {
  if (busy.value) return
  if (staged) { await person.importCancel(); staged = false }
  asked.value = []; answers.value = []; step.value = null
  prepAt.value = { stage: chip.stage, target: Math.max(1, ...(how.value?.levels ?? [1])) }
  how.value = null
}

async function run(): Promise<void> {
  busy.value = true
  const timer = setTimeout(() => { slow.value = true }, 400)
  try {
    // 换条目：先让删除预览把小窗里的人物按存档恢复完，再开始作者导入。
    // 反向并发会让导入握着恢复前的 actor，答完题后给新条目挂成长时找不到集合里的编号。
    if (props.replace) await loadReplacePreview()
    const out = await person.importStep(props.entryRef, answers.value, props.replace?.id, how.value ?? {})
    quiet.value = out?.status === 'ready' && !asked.value.length && !prepChips.value.length && !props.replace
    step.value = out ?? { status: 'error', error: '没有当前人物', ms: 0 }
    staged = out?.status === 'ready' || out?.status === 'question'
    pending.value = null
  } finally { clearTimeout(timer); busy.value = false; slow.value = false }
  // 作者一题都没问（加一瓶药水、没有选项的专长）：不多一步确认，直接写入（和把物品拖上表一样）
  // 换种族 / 背景 / 职业（replace）永远先给玩家看会去掉和会加上什么；职业 / 子职业先定等级时也一样。
  if (quiet.value) { try { await confirm(); useToastStore().success(`已加上${props.name}`) } finally { quiet.value = false } }
}
// 重新选某一级一开始就定好了，直接跑；其余等 ClassPrep 交 ready（子组件先挂好、先交，这里不能再跑一遍，否则同一条写两次）
onMounted(() => { if (props.replace) void loadReplacePreview(); if (props.redoLevel) void run() })

const question = computed(() => (step.value?.status === 'question' ? step.value.question : null))
// 不露面的只有一种：还在跑第一步、或作者没问题直接写入（quiet）。职业 / 子职业先定等级、换条目、重选某一级一开始就露面。
const needsPage = computed(() => props.entryRef.prop === 'class' || props.entryRef.prop === 'subclass' || !!props.replace || !!props.redoLevel || (!!step.value && !quiet.value))
watch(needsPage, (v) => { if (v) emit('shown') }, { immediate: true })
function next(a: AskAnswer | null = pending.value): void {
  if (!a || !question.value || busy.value) return
  asked.value = [...asked.value, { question: question.value, answer: a }]
  answers.value = [...answers.value, a]
  void run()
}
/** 回到第 i 题重答：它和后面的回答都丢掉。 */
async function redo(i: number): Promise<void> {
  if (busy.value) return
  if (staged) { await person.importCancel(); staged = false }
  asked.value = asked.value.slice(0, i)
  answers.value = answers.value.slice(0, i)
  await run()
}
async function back(): Promise<void> {
  if (asked.value.length) return redo(asked.value.length - 1)
  if (prepBack.value) return reprep(prepBack.value)
  if (staged) { await person.importCancel(); staged = false }
  if (props.closeOnBack) modal.done()
  else emit('back')
}
async function confirm(): Promise<void> {
  if (step.value?.status !== 'ready' || busy.value) return
  if (props.replace && (replacePreviewLoading.value || (!replacePreview.value && !replacePreviewError.value))) return
  busy.value = true
  try {
    const ok = await person.importConfirm(props.replace ? `把${props.replace.name}换成${props.name}` : `加了${props.name}`, step.value.changes)
    if (ok && levelUp.value) {
      const line = `${props.name}升到 ${props.level} 级`
      reportLevel({ source: 'level', title: `${person.sheet?.name ?? ''} · 升级`, subtitle: line, note: line, expression: '升级', formula: '升级', mode: 'normal', total: props.level ?? 0, line, details: [line], applied: true })
    }
    if (ok) {
      staged = false
      if (props.stay && !props.embedded && !quiet.value) useToastStore().success(`已加上${props.name}`)
      if (props.embedded || props.stay) emit('done'); else modal.done()
    }
  } finally { busy.value = false }
}
// 关掉弹窗 / 换页：没确认的改动退回
onBeforeUnmount(() => { if (staged) void person.importCancel() })

/** 已答的题在上面一行行列出：题目 + 玩家的选择（文字都来自题目本身，已过显示出口）。 */
function said(q: ImportQuestion, a: AskAnswer): string {
  if (a.skip) return '跳过'
  if (a.default) return '按默认'
  const f = q.form
  switch (f.type) {
    case 'boolean': return String(a.value ? f.yes ?? '是' : f.no ?? '否')
    case 'enum': return String(f.options[Number(a.value)]?.label ?? '')
    case 'number': case 'string': return String(a.value ?? '')
    case 'levels': { const top = Array.isArray(a.value) ? Math.max(...(a.value as number[])) : Number(a.value); return `到 ${top + 1} 级` }
    case 'choose': return (a.picks ?? []).flatMap((p, g) => p.map((o) => String(f.sets[a.set ?? 0]?.groups[g]?.options[o]?.label ?? ''))).join('、')
    case 'texts': return [...(a.picks ?? []).flatMap((p, g) => p.map((o) => String(f.groups[g]?.options[o]?.label ?? ''))), ...(a.texts ?? []).flat()].map((t) => (t.length > 12 ? `${t.slice(0, 12)}…` : t)).join('；')
    case 'equipment': return a.gold != null ? `起始金币 ${a.gold}` : `方案 ${(a.choice ?? []).map((c) => String.fromCharCode(97 + c)).join(' ')}`
    case 'parts': return f.parts.map((p, i) => said({ ...p, index: i } as ImportQuestion, a.parts?.[i] ?? {})).filter(Boolean).join('；')
    case 'asi': return a.featRef ? '改选专长' : Object.entries(a.bonus ?? {}).filter(([, n]) => n).map(([k, n]) => `${f.abilities.find((x) => x.key === k)?.label ?? k} +${n}`).join('、')
    default: return ''
  }
}
const groups = computed(() => {
  if (step.value?.status !== 'ready') return []
  const by = new Map<string, string[]>()
  for (const row of step.value.added) by.set(row.typeLabel, [...(by.get(row.typeLabel) ?? []), row.name])
  return [...by.entries()].map(([label, names]) => ({ label, names }))
})
const formKind = computed(() => { const t = question.value?.form.type; return t === 'equipment' ? AskEquipment : t === 'asi' ? AskAsi : t === 'parts' ? AskParts : AskForm })
</script>

<template>
  <ClassPrep v-if="!how" :entry-ref="entryRef" :name="name" :level="level" :replace-level="replaceLevel" :at="prepAt" :back-text="backText ?? (closeOnBack ? '关掉' : '换一个')" @ready="prepped" @back="back" />
  <div v-else class="ask" data-testid="import-ask" :aria-busy="busy || undefined">
    <header class="ask-head">
      <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="busy" data-testid="ask-back" @click="back"><Icon name="caret-left" :size="14" />{{ asked.length || prepBack ? '上一步' : backText ?? (closeOnBack ? '关掉' : '换一个') }}</button>
      <b class="ask-what">{{ replace ? `${replace.name} → ${name}` : name }}</b>
      <small v-if="asked.length" class="ask-count">已答 {{ asked.length }} 题</small>
    </header>

    <ol v-if="asked.length || prepChips.length" class="ask-done" aria-label="已答的题">
      <li v-for="chip in prepChips" :key="chip.title" data-testid="ask-prep-chip"><button type="button" :disabled="busy || chip.fixed" title="回到这一步重选" @click="reprep(chip)"><span>{{ chip.title }}</span><b>{{ chip.said }}</b></button></li>
      <li v-for="(row, i) in asked" :key="i"><button type="button" :disabled="busy" :title="`回到这一题重答`" @click="redo(i)"><span>{{ row.question.title }}</span><b>{{ said(row.question, row.answer) }}</b></button></li>
    </ol>

    <div class="ask-body">
      <div v-if="!step || quiet" class="lib-skel" aria-busy="true"><i /><i style="width:70%" /><i style="width:50%" /></div>
      <template v-else-if="question">
        <h3 class="ask-title" data-testid="ask-title">{{ question.title ?? '请选择' }}</h3>
        <p v-if="question.note" class="ask-note">{{ question.note }}</p>
        <component :is="formKind" :key="answers.length" :question="question" :busy="busy" :level="level" :data-testid="question.form.type === 'parts' ? 'ask-parts' : undefined" @answer="(a: AskAnswer | null) => (pending = a)" @submit="(a: AskAnswer) => next(a)" />
      </template>
      <div v-else-if="step.status === 'ready'" class="ask-ready" data-testid="ask-ready">
        <section v-if="replace" class="ask-removed" data-testid="ask-replace">
          <h3 class="ask-title">换掉{{ replace.name }}会去掉</h3>
          <p v-if="replacePreviewLoading" class="ask-note">正在算旧条目会收回什么…</p>
          <p v-else-if="replacePreviewError" class="ask-note" role="alert">{{ replacePreviewError }}</p>
          <ul v-else-if="removedRows.length" class="od-removed">
            <li v-for="it in removedRows" :key="it.id">{{ it.name }}</li>
          </ul>
          <p v-else class="ask-note">旧条目没有会单独收回的特性或物品。</p>
          <p v-if="replacePreview?.subclassRemoved" class="ask-note">旧子职业「{{ replacePreview.subclassRemoved.name }}」会一起删除。</p>
          <p v-if="replacePreview" class="ask-note">生命上限 {{ replacePreview.hp.from }} → {{ replacePreview.hp.to }}，总等级 {{ replacePreview.level.from }} → {{ replacePreview.level.to }}。</p>
        </section>
        <h3 class="ask-title">{{ replace ? `换成${name}后会加上` : `加上${name}会带来` }}</h3>
        <dl class="ask-added" data-testid="ask-added">
          <template v-for="f in step.facts" :key="f.title"><dt>{{ f.title }}</dt><dd>{{ f.text }}</dd></template>
          <template v-for="grp in groups" :key="grp.label"><dt>{{ grp.label }}</dt><dd>{{ grp.names.join('、') }}</dd></template>
        </dl>
      </div>
      <p v-else class="pp-error" role="alert" data-testid="ask-error"><Icon name="warning" :size="16" />{{ step.status === 'error' ? step.error : '' }}{{ step.status === 'error' ? '。这次没有确认写入，可以重试。' : '' }}</p>
      <p v-if="slow" class="ask-slow" role="status">作者正在准备下一步…</p>
    </div>

    <footer class="ask-foot">
      <Checkbox v-if="levelUp" v-model="levelFill" class="pf-autofill" data-testid="ask-level-autofill">结果一并填入输入框</Checkbox>
      <span class="pf-gap" />
      <template v-if="question">
        <button v-if="question.skippable" class="trpg-btn" type="button" :disabled="busy" data-testid="ask-skip" @click="next({ skip: true })">跳过</button>
        <button v-if="question.form.type !== 'boolean'" class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || !pending" data-testid="ask-next" @click="next()">下一步</button>
      </template>
      <template v-else-if="step?.status === 'ready' && !quiet">
        <button class="trpg-btn" type="button" :disabled="busy" @click="back">改一改</button>
        <button class="trpg-btn trpg-btn--primary" type="button" :disabled="busy || person.readOnly || (!!replace && (replacePreviewLoading || (!replacePreview && !replacePreviewError)))" data-testid="ask-confirm" @click="confirm"><Icon name="check" :size="14" />{{ busy ? '正在写入…' : replace ? '确认换上' : '确认加上' }}</button>
      </template>
      <template v-else-if="step?.status === 'error'">
        <button class="trpg-btn" type="button" data-testid="ask-open-entry" @click="openEntry(entryRef, name)">到库里打开这一条</button>
        <button class="trpg-btn" type="button" :disabled="busy" @click="run">重试</button>
      </template>
    </footer>
  </div>
</template>
