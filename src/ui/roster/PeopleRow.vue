<script setup lang="ts">
import AiEye from '../ai/AiEye.vue'
import { useImageSrc } from '../kit/use-image'
import { computed, ref } from 'vue'
import type { LoadedActor, RosterRow } from '../../rules/kernel/people'
import { CATEGORIES, categoryOf, isPinned } from '../../stores/roster'
import type { RosterDensity } from '../../stores/roster-view'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import { openCurrentMissing } from '../saves/open-missing'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import { crText } from '../person/view'

const props = defineProps<{ row: RosterRow; info?: LoadedActor; selecting: boolean; selected: boolean; trash: boolean; readOnly: boolean; density: RosterDensity }>()
const emit = defineEmits<{ toggle: []; menu: [key: string]; retry: []; open: [] }>()

const MAX_PILLS = 4
const usesCr = computed(() => props.row.type === 'npc' || ['npc', 'enemy'].includes(categoryOf(props.row)))
const rank = computed(() => usesCr.value ? `CR ${crText(props.row.cr)}` : props.row.level ? `${props.row.level} 级` : '等级 —')
const classes = computed(() => props.row.classes.map((c) => `${c.name}${c.levels ? ` ${c.levels} 级` : ''}${c.subclass ? `（${c.subclass}）` : ''}`).join('、'))
const facts = computed(() => {
  if (usesCr.value) return [props.row.kind.join(' · '), props.row.cr !== null && props.row.xp !== null ? `经验 ${props.row.xp}` : '', classes.value].filter(Boolean)
  const base = [classes.value, props.row.race ?? '']
  if (props.density === 'detailed' && props.row.background) base.push(props.row.background)
  return base.filter(Boolean)
})
const pills = computed(() => [...props.row.conditions, ...props.row.effects])
const shownPills = computed(() => props.density === 'detailed' ? pills.value : pills.value.slice(0, MAX_PILLS))
const morePills = computed(() => props.density === 'detailed' ? [] : pills.value.slice(MAX_PILLS))
const hp = computed(() => props.row.hp && props.row.hp.value !== null && (props.row.hp.effectiveMax || props.row.hp.max) ? props.row.hp : null)
const hpMax = computed(() => hp.value ? Math.max(1, hp.value.effectiveMax ?? hp.value.max ?? 1) : 1)
const pct = computed(() => hp.value ? Math.max(0, Math.min(100, Math.round(((hp.value.value ?? 0) / hpMax.value) * 100))) : 0)
const tempPct = computed(() => hp.value?.temp ? Math.min(100 - pct.value, Math.round((hp.value.temp / hpMax.value) * 100)) : 0)
const isLow = computed(() => !!hp.value && (hp.value.value ?? 0) > 0 && pct.value < 34)
const isDown = computed(() => !!hp.value && (hp.value.value ?? 0) <= 0)
const initText = computed(() => props.row.init === null ? null : `${props.row.init >= 0 ? '+' : ''}${props.row.init}`)
const passives = computed(() => [
  props.row.passivePerception !== null ? `察 ${props.row.passivePerception}` : '',
  props.row.passiveInsight !== null ? `洞 ${props.row.passiveInsight}` : '',
  props.row.passiveInvestigation !== null ? `调 ${props.row.passiveInvestigation}` : '',
].filter(Boolean))
const trouble = computed(() => props.info?.status === 'error' ? props.info.error ?? '读取失败' : props.info?.status === 'legacy' ? '旧格式人物，数值读不出来' : '')
const missing = computed(() => props.row.missing)
const broken = ref(false)
const image = useImageSrc(() => props.row.img)
const src = computed(() => (broken.value ? null : image.value))

const items = computed<MenuItem[]>(() => {
  const off = props.readOnly ? { disabled: true, reason: '插件在另一个窗口里已打开，这个窗口只能查看' } : {}
  return [
    { key: isPinned(props.row) ? 'unpin' : 'pin', label: isPinned(props.row) ? '取消置顶' : '置顶', ...off },
    ...CATEGORIES.filter((c) => c.id !== categoryOf(props.row)).map((c) => ({ key: `move:${c.id}`, label: `移到${c.label}`, ...off })),
    { key: 'copy', label: '复制一份', ...off },
    { key: 'trash', label: '删除', danger: true, ...off },
  ]
})

function onRowClick(e: MouseEvent): void {
  if (props.selecting) { emit('toggle'); return }
  if ((e.target as HTMLElement | null)?.closest('button, a, input, [role="menu"]')) return
  emit('open')
}
</script>

<template>
  <li
    class="pp-row"
    :data-density="density"
    :data-selected="selected || undefined"
    :data-selecting="selecting || undefined"
    data-testid="pp-row"
    @click="onRowClick"
  >
    <span class="pp-avatar" :data-down="isDown || undefined" aria-hidden="true">
      <img v-if="src" :src="src" alt="" @error="broken = true" />
      <Icon v-else :name="row.type === 'character' || row.type === null ? 'user' : 'skull'" :size="density === 'detailed' ? 28 : density === 'normal' ? 24 : 20" />
      <span v-if="isDown" class="pp-avatar__down">倒</span>
    </span>

    <div class="pp-main">
      <div class="pp-name">
        <button v-if="!selecting && !trash" class="pp-name-open" type="button" @click.stop="emit('open')"><b>{{ row.name }}</b></button>
        <b v-else>{{ row.name }}</b>
        <span class="pp-rank" data-testid="pp-rank" :aria-label="usesCr ? `挑战等级 ${crText(row.cr)}` : `总等级 ${row.level || '未设置'}`">{{ rank }}</span>
        <span v-if="row.inspiration" class="pp-insp" title="拥有灵感"><Icon name="star-fill" :size="12" /></span>
        <Icon v-if="isPinned(row)" name="push-pin-fill" :size="12" />
        <span v-if="row.exhaustion > 0" class="pp-badge pp-badge--warn">力竭 {{ row.exhaustion }}</span>
        <span v-if="density === 'compact' && pills.length" class="pp-pill pp-pill--more" :title="pills.join('、')">状态 {{ pills.length }}</span>
      </div>

      <div v-if="density !== 'compact' && facts.length" class="pp-facts" data-testid="pp-facts"><span v-for="f in facts" :key="f">{{ f }}</span></div>

      <div v-if="density === 'detailed'" class="pp-detail-vitals">
        <template v-if="hp">
          <span class="pp-detail-lbl">生命</span>
          <span class="pp-bar pp-bar--detail" role="img" :aria-label="`生命 ${hp.value} / ${hpMax}`"><i :style="{ width: `${pct}%` }" :data-low="isLow || undefined" /><u v-if="tempPct" :style="{ width: `${tempPct}%` }" /></span>
          <span class="pp-hp__num"><b>{{ hp.value }}</b> / {{ hpMax }}<em v-if="hp.temp"> +{{ hp.temp }}</em></span>
          <span v-if="isDown" class="pp-badge pp-badge--danger">倒地</span>
          <span v-else-if="isLow" class="pp-badge pp-badge--danger">危急</span>
        </template>
        <span v-else class="pp-hp__none" aria-label="数值读不到">生命 —</span>
        <span v-if="row.hd" class="pp-detail-hd">骰池 {{ row.hd.value }}/{{ row.hd.max }}</span>
      </div>

      <div v-if="density !== 'compact' && pills.length" class="pp-pills" data-testid="pp-pills">
        <span v-for="(p, i) in shownPills" :key="`${i}-${p}`" class="pp-pill">{{ p }}</span>
        <span v-if="morePills.length" class="pp-pill pp-pill--more" :title="morePills.join('、')">+{{ morePills.length }}</span>
      </div>

      <div v-if="missing.length || trouble" class="pp-tags">
        <button v-if="missing.length" class="pp-tag pp-tag--btn" type="button" data-testid="pp-missing" :title="`缺：${missing.join('、')}；点开勾选下载缺的包`" @click.stop="openCurrentMissing"><Icon name="warning" :size="12" />{{ density === 'compact' ? `缺 ${missing.length}` : `${missing.length} 项资料不可用 · 去下载` }}</button>
        <span v-if="trouble" class="pp-tag" :title="trouble"><Icon name="warning" :size="12" />{{ trouble }}</span>
        <button v-if="info?.status === 'error'" class="trpg-btn trpg-btn--small trpg-btn--quiet" type="button" @click.stop="emit('retry')">重试</button>
      </div>
    </div>

    <template v-if="density === 'detailed'">
      <div class="pp-detail-stats">
        <div class="pp-detail-statrow">
          <span class="pp-stat-chip" data-testid="pp-ac"><small>AC</small><b>{{ row.loaded && row.ac !== null ? row.ac : '—' }}</b></span>
          <span v-if="initText !== null" class="pp-stat-chip"><small>先攻</small><b>{{ initText }}</b></span>
          <span v-if="row.speed !== null" class="pp-stat-chip"><small>速度</small><b>{{ row.speed }}尺</b></span>
        </div>
        <div v-if="row.spellDc !== null || passives.length" class="pp-detail-subrow">
          <span v-if="row.spellDc !== null" class="pp-detail-dc">法术DC {{ row.spellDc }}</span>
          <span v-if="passives.length" class="pp-detail-passives">{{ passives.join(' · ') }}</span>
        </div>
        <div v-if="row.spellSlots.length" class="pp-detail-slots">
          <span v-for="s in row.spellSlots" :key="s.key" class="pp-slot-chip">{{ s.label }} {{ s.value }}/{{ s.max }}</span>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="pp-hp">
        <template v-if="hp">
          <span class="pp-hp__num"><b>{{ hp.value }}</b> / {{ hpMax }}<em v-if="hp.temp"> +{{ hp.temp }}</em><span v-if="isDown" class="pp-badge pp-badge--danger">倒</span><span v-else-if="isLow" class="pp-badge pp-badge--danger">危</span></span>
          <span class="pp-bar" role="img" :aria-label="`生命 ${hp.value} / ${hpMax}`"><i :style="{ width: `${pct}%` }" :data-low="isLow || undefined" /><u v-if="tempPct" :style="{ width: `${tempPct}%` }" /></span>
          <span v-if="density === 'normal' && row.hd" class="pp-hp__hd">生命骰 {{ row.hd.value }}/{{ row.hd.max }}</span>
        </template>
        <span v-else class="pp-hp__none" aria-label="数值读不到">—</span>
      </div>
      <div class="pp-ac" data-testid="pp-ac"><span v-if="row.loaded && row.ac !== null" class="pp-ac__box"><small>AC</small><b>{{ row.ac }}</b></span></div>
      <div class="pp-extra">
        <span v-if="row.speed !== null">{{ row.speed }} 尺</span>
        <span v-else class="pp-hp__none">—</span>
        <small v-if="density === 'normal' && row.passivePerception !== null">察 {{ row.passivePerception }}</small>
      </div>
    </template>

    <div class="pp-act" @click.stop>
      <Checkbox v-if="selecting" :model-value="selected" :label="`选择${row.name}`" @update:model-value="emit('toggle')" />
      <template v-else-if="trash">
        <button class="trpg-btn trpg-btn--small" type="button" :disabled="readOnly" @click="emit('menu', 'restore')">恢复</button>
        <button class="trpg-btn trpg-btn--small trpg-btn--danger" type="button" :disabled="readOnly" @click="emit('menu', 'purge')">彻底删除</button>
      </template>
      <template v-else>
        <AiEye :target="`actor/${row.id}`" :name="row.name" />
        <MoreMenu :label="row.name" :items="items" @select="(k) => emit('menu', k)" />
      </template>
    </div>
  </li>
</template>
