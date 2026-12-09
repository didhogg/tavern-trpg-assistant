<script setup lang="ts">
// 属性页（照 Tidy5e tabs/CharacterAttributesTab.svelte）：左 技能卡 + 工具卡（SkillList：熟练圈 · 属性 · ★ ⚙）；
// 右 豁免卡（SavingThrowsCard：每项熟练开关 · ⚙ 属性设置；专注豁免行 + 专注中）+ 特质卡（CharacterTraits：职业 / 子职业 / 种族 / 背景 · 特质各组 · 全局加值）。
// 数全取官方显示数据；写入经人物 store；点名字掷骰 = P7。
import { computed, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { openCheckMenu, triggerCheck } from '../dice/entry'
import Icon from '../kit/Icon.vue'
import SkillList from './SkillList.vue'
import SkillsCard from './SkillsCard.vue'
import BuildRows from './BuildRows.vue'
import { openOrigins, openTraitPage, openTraits } from './unit-open'
import { openFields, openSpecialTraits } from './edit-open'
import { SAVE_SECTIONS } from './field-sections'
import TraitRows from './TraitRows.vue'
import type { SpecialTraits } from '../../rules/kernel/people'
import type { Displayed } from '../../rules/kernel/shown'
import type { SheetTraits } from '../../rules/kernel/frame/sheet-traits'
import { isNpc, named, signed, tools } from './view'

const person = usePersonStore()
/** 特质卡的「特殊特质」摘要行：现在生效的项（含种族 / 专长带来的），后端给；人物一变就重读，慢回来的旧结果丢掉。 */
const special = ref<SpecialTraits | null>(null)
let specialRound = 0
watch(() => person.sheet, async () => { const round = ++specialRound; const r = await person.specialTraits(); if (round === specialRound) special.value = r }, { immediate: true })
const s = computed(() => person.sheet!)
const g = computed(() => person.glossary)
const ro = computed(() => person.readOnly)
const toolRows = computed(() => tools(s.value))
const traitLines = computed(() => (s.value.traits as Displayed<SheetTraits> | undefined)?.rows ?? [])
const saves = computed(() => Object.keys(g.value?.tables.abilities ?? {}).filter((k) => s.value.system.abilities?.[k]).map((k) => {
  const a = s.value.system.abilities[k]
  return { key: k, label: named(g.value, 'abilities', k), save: a.save?.value ?? a.save, proficient: Number(a.proficient ?? 0) }
}))
const concentration = computed(() => s.value.system.attributes?.concentration?.save)
/* eslint-disable @typescript-eslint/no-explicit-any -- 人物效果数据没有类型声明 */
const concEffects = computed(() => ((s.value.effects ?? []) as any[]).filter((e) => (e.statuses ?? []).includes('concentrating') && !e.disabled))
/** 豁免熟练开关（Tidy5e ProficiencyCycle type=ability：0 ↔ 1，写 system.abilities.键.proficient）。 */
const toggleSave = (k: string, label: string, on: number): void => { void person.edit(`${label}豁免${on ? '取消熟练' : '熟练'}`, [{ kind: 'set', path: `system.abilities.${k}.proficient`, value: on ? 0 : 1 }]) }
const breakConc = (): void => { void person.edit('打断专注', concEffects.value.map((e) => ({ kind: 'effectDelete' as const, effectId: String(e._id ?? e.id) }))) }
function editTrait(key: string, title: string, body: boolean): void {
  if (body) openTraits({ focus: key })
  else openTraitPage(key, title)
}
</script>

<template>
  <div class="ps-attr" data-testid="ps-attr">
    <div class="ps-attr-col">
      <SkillsCard testid="ps-attr-skills" list-testid="ps-attr-skills-list" />
      <section class="ps-card" data-testid="ps-attr-tools">
        <button class="ps-pen" type="button" aria-label="改工具熟练" :disabled="ro" data-testid="ps-tools-config" @click="editTrait('tool', '工具熟练', false)"><Icon name="gear" :size="14" /></button>
        <h3>工具熟练</h3>
        <p v-if="!toolRows.length" class="ps-drawer-note">没有工具熟练。</p>
        <SkillList v-if="toolRows.length" :rows="toolRows" :passive="false" kind="tools" />
      </section>
    </div>
    <div class="ps-attr-col">
      <section class="ps-card" data-testid="ps-attr-saves">
        <h3>豁免</h3>
        <ul class="ps-saves">
          <li v-for="v in saves" :key="v.key">
            <button class="ps-prof ps-prof-btn" type="button" :data-level="v.proficient" :disabled="ro" :aria-label="`${v.label}豁免${v.proficient ? '熟练（点了取消）' : '不熟练（点了设为熟练）'}`" :data-testid="`ps-save-prof-${v.key}`" @click="toggleSave(v.key, v.label, v.proficient)">{{ v.proficient ? '●' : '○' }}</button>
            <button class="ps-roll-btn ps-save-roll" type="button" :data-testid="`ps-attr-save-${v.key}`" @click="triggerCheck({ actorId: person.id, kind: 'save', key: v.key }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'save', key: v.key }, $event)">
              <span class="ps-save-name">{{ v.label }}</span><b>{{ signed(v.save) }}</b>
            </button>
            <button class="ps-skill-icon" type="button" :aria-label="`${v.label}设置`" :disabled="ro" @click="openFields(`${v.label}豁免`, { path: `system.abilities.${v.key}` }, { sections: SAVE_SECTIONS, autoHeader: true })"><Icon name="gear" :size="12" /></button>
          </li>
          <li v-if="concentration !== undefined && concentration !== null" class="ps-saves-wide">
            <button v-if="concEffects.length" class="ps-conc-on" type="button" :disabled="ro" title="专注中（点了打断专注）" data-testid="ps-attr-conc-break" @click="breakConc"><Icon name="sparkle" :size="12" /></button>
            <span v-else class="ps-prof" />
            <button class="ps-roll-btn ps-save-roll" type="button" data-testid="ps-attr-conc-roll" @click="triggerCheck({ actorId: person.id, kind: 'concentration' }, $event)" @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: 'concentration' }, $event)">
              <span class="ps-save-name">专注</span><b>{{ signed(concentration) }}</b>
            </button>
            <button class="ps-skill-icon" type="button" aria-label="专注设置" :disabled="ro" @click="openFields('专注', { path: 'system.attributes.concentration' }, { autoHeader: true })"><Icon name="gear" :size="12" /></button>
          </li>
        </ul>
      </section>
      <section class="ps-card" data-testid="ps-attr-traits">
        <div class="ps-card-head">
          <h3>特质</h3>
          <span class="ps-card-head-acts">
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-special-traits" @click="openSpecialTraits('flags')"><Icon name="sparkle" :size="13" />特殊特质</button>
            <button class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" :disabled="ro" data-testid="ps-global-bonuses" @click="openSpecialTraits('bonuses')">全局调整值</button>
          </span>
        </div>
        <BuildRows v-if="!isNpc(s)" :show-actions="false" @pick="(key) => openOrigins({ start: key })" @level="(c, delta) => openOrigins({ level: { classId: c.id, delta } })" @action="(a) => openOrigins({ start: a.kind === 'class' && a.id ? `class:${a.id}` : a.kind === 'subclass' && a.id ? `sub:${a.id}` : a.kind === 'race' ? 'race' : a.kind === 'background' ? 'background' : undefined })" />
        <TraitRows :rows="traitLines" variant="card" editable @edit="(row) => editTrait(row.key, String(row.title), row.edit === 'body')">
          <template #tail>
            <dt>特殊特质</dt>
            <dd data-testid="ps-special-line">
              <span v-if="!special" class="ps-trait-empty">…</span>
              <span v-else-if="!special.active.length" class="ps-trait-empty">—</span>
              <span v-else class="ps-trait-values"><span v-for="a in special.active" :key="a.key" class="ps-trait-value" :data-key="a.key">{{ a.value === null || a.value === undefined ? a.name : `${a.name} ${a.value}` }}</span></span>
              <button class="ps-skill-icon" type="button" aria-label="改特殊特质" :disabled="ro" data-testid="ps-special-edit" @click="openSpecialTraits('flags')"><Icon name="pencil-simple" :size="12" /></button>
            </dd>
          </template>
        </TraitRows>
      </section>
    </div>
  </div>
</template>
