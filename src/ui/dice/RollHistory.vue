<script setup lang="ts">
import { ref } from 'vue'
import { useCheckTrayStore } from '../../stores/check-tray'
import { useDiceStore, type RollRecord } from '../../stores/dice'
import Icon from '../kit/Icon.vue'

const dice = useDiceStore()
const tray = useCheckTrayStore()
const expanded = ref<Set<number>>(new Set())

const toggle = (id: number): void => {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}

const timeText = (at: number): string => new Date(at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
const titleOf = (rec: RollRecord): string => rec.title || `${rec.formula}${rec.note ? ` · ${rec.note}` : ''}`
const loadLabel = (rec: RollRecord): string => {
  if (rec.source === 'group' && rec.group) return '载入群体'
  if (rec.source === 'contest' && rec.contest) return '载入对抗'
  return rec.source === 'check' && rec.check ? '载入检定' : '载入骰式'
}
const canLoad = (rec: RollRecord): boolean => !rec.source || rec.source === 'free' || !!rec.check || !!rec.group || !!rec.contest
const fillLabel = (rec: RollRecord): string => (dice.rowFill?.id === rec.id ? (dice.rowFill.state === 'done' ? '已填入 ✓' : '尚未填入') : '填入酒馆')
</script>

<template>
  <section class="trpg-history" aria-label="最近记录" data-testid="dice-history">
    <header class="trpg-history__head">
      <span>最近 {{ dice.history.length }} 条</span>
      <button v-if="dice.history.length" class="trpg-btn trpg-btn--quiet trpg-btn--small" type="button" data-testid="dice-history-clear" @click="dice.clearHistory()">清空记录</button>
    </header>
    <p v-if="!dice.history.length" class="trpg-dice__empty">还没有掷骰或结算记录。</p>
    <ul v-else class="trpg-dice__list" data-testid="dice-history-list">
      <li v-for="rec in dice.history" :key="rec.id" class="trpg-history__item" :data-source="rec.source ?? 'free'">
        <button type="button" class="trpg-history__row" :aria-expanded="expanded.has(rec.id)" @click="toggle(rec.id)">
          <b>{{ rec.source === 'inspiration' ? (rec.total ? '★' : '☆') : rec.total }}</b>
          <span class="trpg-history__main">
            <span class="trpg-history__title">{{ titleOf(rec) }}</span>
            <small v-if="rec.subtitle">{{ rec.subtitle }}</small>
          </span>
          <span v-if="rec.applied === false" class="trpg-badge">未应用</span>
          <time>{{ timeText(rec.at) }}</time>
          <Icon :name="expanded.has(rec.id) ? 'caret-down' : 'caret-right'" :size="13" />
        </button>
        <div v-if="expanded.has(rec.id)" class="trpg-history__detail">
          <p class="trpg-dice__small">{{ rec.line }}</p>
          <p v-for="(d, i) in rec.details" :key="i" class="trpg-dice__small">{{ d }}</p>
          <div class="trpg-history__acts">
            <button v-if="canLoad(rec)" type="button" class="trpg-btn trpg-btn--small" data-testid="history-load" @click="tray.loadFromHistory(rec)">{{ loadLabel(rec) }}</button>
            <button type="button" class="trpg-btn trpg-btn--small" data-testid="history-copy" @click="dice.copy(rec)">{{ dice.rowCopiedId === rec.id ? '已复制 ✓' : '复制' }}</button>
            <button type="button" class="trpg-btn trpg-btn--small trpg-btn--primary" data-testid="history-fill" @click="dice.fill(rec)">{{ fillLabel(rec) }}</button>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
