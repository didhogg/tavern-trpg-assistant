<script setup lang="ts">
// 背景页（线框 p6-12，照 Tidy5e 传记页 CharacterBiographyTab）：外貌 · 传记（大卡）· 性格特点 · 理想 · 羁绊 · 缺点，六张卡一直显示，每张就是一个能打字的框。
// 阵营和官方传记页的特征项（性别 年龄 身高 体重 眼睛 皮肤 头发 信仰）+ 自己加的条目，12-08 起搬到「名字」模块（名字弹窗里改、页头名字块里显示），这一页不再有。
// 12-08（驾驶员）：不要「编辑 / 保存 / 撤销」按钮，也不要「＋收起」「🗑 清空」——一直是文字框，打字自动存（离开框 / 停手 2 秒 / 离开页面），清空 = 把字删掉；
// 写进人物的官方字段，页头 ↺ 照样能撤回，不弹提示条。传记就是普通文字框，保存时一段一段写回官方 HTML 字段；没改动不写。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import AutoText from './AutoText.vue'
import { htmlToText, textToHtml } from './bio-spec'

const person = usePersonStore()
const d = computed(() => person.sheet?.system.details ?? {})
const ro = computed(() => person.readOnly)

const biographyHtml = computed(() => String(d.value.biography?.value ?? ''))
interface Card { key: string; title: string; path: string; text: string; html?: boolean; rows?: number }
const cards = computed<Card[]>(() => [
  { key: 'appearance', title: '外貌', path: 'system.details.appearance', text: String(d.value.appearance ?? '') },
  { key: 'biography', title: '传记', path: 'system.details.biography.value', text: htmlToText(biographyHtml.value), html: true, rows: 8 },
  { key: 'trait', title: '性格特点', path: 'system.details.trait', text: String(d.value.trait ?? '') },
  { key: 'ideal', title: '理想', path: 'system.details.ideal', text: String(d.value.ideal ?? '') },
  { key: 'bond', title: '羁绊', path: 'system.details.bond', text: String(d.value.bond ?? '') },
  { key: 'flaw', title: '缺点', path: 'system.details.flaw', text: String(d.value.flaw ?? '') },
])
const asHtml = (c: Card, text: string): string => (c.html ? textToHtml(text) : text)
const save = (c: Card, text: string): Promise<boolean> => person.edit(`${text ? '改了' : '清空了'}${c.title}`, [{ kind: 'set', path: c.path, value: asHtml(c, text) }], true)
</script>

<template>
  <div class="ps-bio" data-testid="ps-bio">
    <div class="ps-bio-main">
      <section v-for="c in cards" :key="c.key" class="ps-text-card" :data-testid="`ps-bio-${c.key}`">
        <header class="ps-grp-head"><b>{{ c.title }}</b></header>
        <div class="ps-text-field">
          <AutoText :text="c.text" :save="(t) => save(c, t)" :label="c.title" :min-rows="c.rows ?? 3" :placeholder="`还没写${c.title}。直接在这里打字。`" :read-only="ro" :testid="`ps-bio-input-${c.key}`" />
        </div>
      </section>
    </div>
  </div>
</template>
