<script setup lang="ts">
// 人物摘要（P8-5E 设计 E04.3）：点正文里的人物药丸看到的小页——头像、名字、类别、职业 / 生命、简短说明，只用现有字段；[去人物页 ▸] 跳过去。
import { computed } from 'vue'
import { useRosterStore } from '../../../stores/roster'
import { CATEGORIES } from '../../../stores/roster'
import { goToPerson } from './open-target'

const props = defineProps<{ actor: string; /** 从哪篇笔记来的（跳走后提示条给「回到…」）。 */ from?: { note: string; page?: string; name: string } }>()
const roster = useRosterStore()
const row = computed(() => roster.rows.find((r) => r.id === props.actor) ?? null)
const cat = computed(() => CATEGORIES.find((c) => c.id === row.value?.category)?.label ?? '')
const line = computed(() => {
  const r = row.value
  if (!r) return ''
  const cls = r.classes.map((c) => `${c.name}${c.levels ? ` ${c.levels}` : ''}`).join(' / ')
  return [r.race, cls || (r.kind.length ? r.kind.join(' · ') : '')].filter(Boolean).join(' · ')
})
</script>

<template>
  <div class="nt-sum" data-testid="person-summary">
    <p v-if="!row" class="nt-dlg__muted" data-testid="person-summary-gone">这个人物已经不在了。</p>
    <template v-else>
      <div class="nt-sum__head">
        <img v-if="row.img" class="nt-sum__img" :src="row.img" alt="" />
        <div><strong data-testid="person-summary-name">{{ row.name }}</strong><br><em class="nt-dlg__muted">{{ cat }}<template v-if="line"> · {{ line }}</template></em></div>
      </div>
      <p v-if="row.hp && row.hp.max !== null" class="nt-sum__line" data-testid="person-summary-hp">生命 {{ row.hp.value ?? '—' }} / {{ row.hp.effectiveMax ?? row.hp.max }}<template v-if="row.ac !== null"> · 护甲 {{ row.ac }}</template></p>
      <button class="trpg-btn" type="button" data-testid="person-summary-go" @click="goToPerson(actor, from)">去人物页 ▸</button>
    </template>
  </div>
</template>
