<script setup lang="ts">
// 背景页（线框 p6-12，照 Tidy5e 传记页 CharacterBiographyTab；12-08 重做成一张声明表，见 bio-spec.ts）：
//   左：外貌 · 传记（大卡）· 性格特点 · 理想 · 羁绊 · 缺点；右：特征（官方传记页给的全部项：阵营、性别、年龄、身高、体重、眼睛、皮肤、头发、信仰；一行一项）+ 玩家自己加的条目。
// 显示规则（和 Tidy5e 一样）：有值就显示，没值收成「＋」；点＋直接进入编辑，保存 / 取消后还是没值就收回；每项有 🗑 清空（可撤销）。
// 怎么填由登记表定：身高 / 体重 = 数字 + 单位；信仰 = 写或从库里选神；阵营 = 打开「特征」弹窗里现成的阵营选择；其余普通文字。
// 保存 = 写人物的官方字段（可撤销）；自定义条目存在人物自己的记录里（flags.tavern-trpg.bioExtra），不进官方数据。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import BioRow from './BioRow.vue'
import TextCard from './TextCard.vue'
import { BIO_EXTRA_PATH, bioExtras, htmlToText, isPlainHtml, newExtraId, ruleOf, textToHtml, unitChoices, type BioExtra } from './bio-spec'
import { openTraits } from './unit-open'
import { characteristics } from './view-tabs'

const person = usePersonStore()
const d = computed(() => person.sheet?.system.details ?? {})
const ro = computed(() => person.readOnly)

// ---- 左边的文字卡 ----
const biographyHtml = computed(() => String(d.value.biography?.value ?? ''))
const richBio = computed(() => !isPlainHtml(biographyHtml.value))
interface Card { key: string; title: string; path: string; text: string; html?: boolean }
const cards = computed<Card[]>(() => [
  { key: 'appearance', title: '外貌', path: 'system.details.appearance', text: String(d.value.appearance ?? '') },
  { key: 'biography', title: '传记', path: 'system.details.biography.value', text: htmlToText(biographyHtml.value), html: true },
  { key: 'trait', title: '性格特点', path: 'system.details.trait', text: String(d.value.trait ?? '') },
  { key: 'ideal', title: '理想', path: 'system.details.ideal', text: String(d.value.ideal ?? '') },
  { key: 'bond', title: '羁绊', path: 'system.details.bond', text: String(d.value.bond ?? '') },
  { key: 'flaw', title: '缺点', path: 'system.details.flaw', text: String(d.value.flaw ?? '') },
])
/** 刚点了「＋」、还没有值的项：编辑结束（保存 / 取消 / 清空）就收回。 */
const opened = ref<Set<string>>(new Set())
const open = (key: string): void => { opened.value = new Set([...opened.value, key]) }
const close = (key: string): void => { const n = new Set(opened.value); n.delete(key); opened.value = n }
const filled = computed(() => cards.value.filter((c) => c.text || opened.value.has(c.key)))
const empty = computed(() => cards.value.filter((c) => !c.text && !opened.value.has(c.key)))
const cardRefs = ref<Record<string, InstanceType<typeof TextCard> | null>>({})
async function add(c: Card): Promise<void> { open(c.key); await Promise.resolve(); setTimeout(() => cardRefs.value[c.key]?.start(), 0) }
/** 传记带格式（标题 / 列表 / 加粗 / 链接）：编辑框里是原始格式代码、原样写回，不压扁；只有段落的才按普通文字写。 */
const asHtml = (c: Card, text: string): string => (c.html ? (richBio.value ? text : textToHtml(text)) : text)
async function saveCard(c: Card, text: string): Promise<void> { await person.edit(`改了${c.title}`, [{ kind: 'set', path: c.path, value: asHtml(c, text) }]); close(c.key) }
async function clearCard(c: Card): Promise<void> { await person.edit(`清空了${c.title}`, [{ kind: 'set', path: c.path, value: '' }]); close(c.key) }

// ---- 右边的特征：官方传记页给的各项 + 自己加的 ----
const allTraits = computed(() => (person.sheet ? characteristics(person.sheet) : []).map((c) => {
  const rule = ruleOf(c.path)
  return { key: c.path, title: c.label, path: c.path, text: c.value, kind: rule.kind, units: rule.units ? unitChoices(person.glossary?.tables?.[rule.units]) : undefined }
}))
type Trait = (typeof allTraits.value)[number]
const traits = computed(() => allTraits.value.filter((t) => t.text || opened.value.has(t.key)))
const emptyTraits = computed(() => allTraits.value.filter((t) => !t.text && !opened.value.has(t.key)))
async function saveTrait(t: Trait, text: string): Promise<void> { await person.edit(`改了${t.title}`, [{ kind: 'set', path: t.path, value: text }]); close(t.key) }
async function clearTrait(t: Trait): Promise<void> { await person.edit(`清空了${t.title}`, [{ kind: 'set', path: t.path, value: '' }]); close(t.key) }
/** 点「＋」：阵营直接开「特征」弹窗里现成的阵营选择，其余在这一行里编辑。 */
function addTrait(t: Trait): void { if (t.kind === 'align') openTraits({ focus: 'alignment' }); else open(t.key) }

// ---- 自定义条目（官方人物没有这些字段）----
const extras = computed(() => (person.sheet ? bioExtras(person.sheet) : []))
const adding = ref(false)
const writeExtras = (label: string, list: BioExtra[]): Promise<boolean> => person.edit(label, [{ kind: 'set', path: BIO_EXTRA_PATH, value: list }])
async function addExtra(text: string, title: string): Promise<void> { adding.value = false; await writeExtras(`加了条目「${title}」`, [...extras.value, { id: newExtraId(), title, text }]) }
const saveExtra = (e: BioExtra, text: string, title: string): Promise<boolean> => writeExtras(`改了条目「${title}」`, extras.value.map((x) => (x.id === e.id ? { ...x, title, text } : x)))
const removeExtra = (e: BioExtra): Promise<boolean> => writeExtras(`删了条目「${e.title}」`, extras.value.filter((x) => x.id !== e.id))
</script>

<template>
  <div class="ps-bio" data-testid="ps-bio">
    <div class="ps-bio-main">
      <TextCard
        v-for="c in filled" :key="c.key" :ref="(el) => (cardRefs[c.key] = el as InstanceType<typeof TextCard>)" :title="c.title" :text="c.text" :edit-text="c.html && richBio ? biographyHtml : undefined"
        :hint="c.html && richBio ? '这段传记带格式（标题、列表、加粗等），这里显示的是原始格式代码，改文字时请保留 < > 之间的标签。' : undefined"
        removable :read-only="ro" :testid="`ps-bio-${c.key}`" @save="(t) => saveCard(c, t)" @cancel="close(c.key)" @remove="clearCard(c)">
        <p v-for="(para, i) in c.text.split(/\n{2,}/)" :key="i">{{ para }}</p>
        <p v-if="!c.text" class="ps-drawer-note">还没写。</p>
      </TextCard>
      <p v-if="empty.length" class="ps-bio-empty">还没写的：<button v-for="c in empty" :key="c.key" type="button" class="ps-add-chip" :disabled="ro" :data-testid="`ps-bio-add-${c.key}`" @click="add(c)">＋ {{ c.title }}</button></p>
    </div>
    <section class="ps-text-card ps-bio-traits" data-testid="ps-bio-traits">
      <header class="ps-grp-head"><b>特征</b></header>
      <ul class="ps-bio-rows">
        <BioRow
          v-for="t in traits" :key="t.key" :title="t.title" :text="t.text" :kind="t.kind" :units="t.units" :read-only="ro" :auto-edit="opened.has(t.key)" :testid="`ps-bio-trait-${t.key}`"
          @save="(text) => saveTrait(t, text)" @cancel="close(t.key)" @remove="clearTrait(t)" @external="openTraits({ focus: 'alignment' })" />
        <BioRow
          v-for="e in extras" :key="e.id" :title="e.title" :text="e.text" kind="text" custom :read-only="ro" :testid="`ps-bio-extra-${e.id}`"
          @save="(text, title) => saveExtra(e, text, title)" @remove="removeExtra(e)" />
        <BioRow v-if="adding" title="" text="" kind="text" custom auto-edit testid="ps-bio-extra-new" @save="addExtra" @cancel="adding = false" @remove="adding = false" />
      </ul>
      <p class="ps-bio-empty ps-bio-traits-add">
        <button v-for="t in emptyTraits" :key="t.key" type="button" class="ps-add-chip" :disabled="ro" :data-testid="`ps-bio-trait-add-${t.key}`" @click="addTrait(t)">＋ {{ t.title }}</button>
        <button type="button" class="ps-add-chip" :disabled="ro || adding" data-testid="ps-bio-extra-add" @click="adding = true">＋ 自定义条目</button>
      </p>
    </section>
  </div>
</template>
