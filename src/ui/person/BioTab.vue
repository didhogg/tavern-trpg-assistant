<script setup lang="ts">
// 背景页（线框 p6-12，照 Tidy5e 传记页 CharacterBiographyTab）：外貌 · 传记（大卡）· 性格特点 · 理想 · 羁绊 · 缺点（文字卡）。
// 阵营和官方传记页的特征项（性别 年龄 身高 体重 眼睛 皮肤 头发 信仰）+ 自己加的条目，12-08 起搬到「名字」模块（名字弹窗里改、页头名字块里显示），这一页不再有。
// 显示规则（和 Tidy5e 一样）：有值就显示，没值收成「＋」；点＋直接进入编辑，保存 / 取消后还是没值就收回；每张卡有 🗑 清空（可撤销）。
// 传记编辑框就是普通文字框；保存 = 写人物的官方字段（可撤销）。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import TextCard from './TextCard.vue'
import { htmlToText, textToHtml } from './bio-spec'

const person = usePersonStore()
const d = computed(() => person.sheet?.system.details ?? {})
const ro = computed(() => person.readOnly)

// ---- 左边的文字卡 ----
const biographyHtml = computed(() => String(d.value.biography?.value ?? ''))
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
/** 传记编辑框就是普通文字框（驾驶员 12-08：和别的文字一样直接写，不提示）：保存时一段一段写回官方 HTML 字段；没改动不写。 */
const asHtml = (c: Card, text: string): string => (c.html ? textToHtml(text) : text)
async function saveCard(c: Card, text: string): Promise<void> { await person.edit(`改了${c.title}`, [{ kind: 'set', path: c.path, value: asHtml(c, text) }]); close(c.key) }
async function clearCard(c: Card): Promise<void> { await person.edit(`清空了${c.title}`, [{ kind: 'set', path: c.path, value: '' }]); close(c.key) }

</script>

<template>
  <div class="ps-bio" data-testid="ps-bio">
    <div class="ps-bio-main">
      <TextCard
        v-for="c in filled" :key="c.key" :ref="(el) => (cardRefs[c.key] = el as InstanceType<typeof TextCard>)" :title="c.title" :text="c.text"
        removable :read-only="ro" :testid="`ps-bio-${c.key}`" @save="(t) => saveCard(c, t)" @cancel="close(c.key)" @remove="clearCard(c)">
        <p v-for="(para, i) in c.text.split(/\n{2,}/)" :key="i">{{ para }}</p>
        <p v-if="!c.text" class="ps-drawer-note">还没写。</p>
      </TextCard>
      <p v-if="empty.length" class="ps-bio-empty">还没写的：<button v-for="c in empty" :key="c.key" type="button" class="ps-add-chip" :disabled="ro" :data-testid="`ps-bio-add-${c.key}`" @click="add(c)">＋ {{ c.title }}</button></p>
    </div>
  </div>
</template>
