<script setup lang="ts">
// 获取经验（怪物页头挑战等级卡的按钮）：击败这个怪物，把经验发给队伍里勾选的人。
// 照官方发放经验窗口（dnd5e Award）：一个经验数、平分 / 每人各得、接收人逐个勾选。发放和取整全由官方 Award.awardXP 算，这里只收选择；
// 点「发放」才一次写进存档（一条撤销），没点就关掉 = 什么都没写。名单取人物列表里「队伍」栏的全部人物；只有玩家角色类型能记经验，其余灰着写明原因。
import { computed, ref } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import { useRosterStore } from '../../stores/roster'
import Checkbox from '../kit/Checkbox.vue'
import Segmented from '../kit/Segmented.vue'
import { useResultFill } from './auto-fill'

const person = usePersonStore()
const modal = useModalStore()
const roster = useRosterStore()
const { autoFill, report } = useResultFill('experience')
const fmt = (n: number): string => n.toLocaleString('zh-CN')
const reward = Number(person.sheet?.rewardXp ?? 0)
const draft = ref(Number.isFinite(reward) && reward > 0 ? String(reward) : '')
const mode = ref<'split' | 'each'>('split')
const party = computed(() => roster.peersOf('party').map((row) => ({ row, can: row.type === 'character' && row.loaded })))
const chosen = ref<string[]>(party.value.filter((p) => p.can).map((p) => p.row.id))
const ids = computed(() => party.value.filter((p) => p.can && chosen.value.includes(p.row.id)).map((p) => p.row.id))
const eligible = computed(() => party.value.filter((p) => p.can).length)
const amount = computed(() => /^[0-9]+$/.test(draft.value.trim()) ? Number(draft.value) : NaN)
const valid = computed(() => Number.isSafeInteger(amount.value) && amount.value > 0 && ids.value.length > 0)
const busy = ref(false)
const all = computed({
  get: () => !!eligible.value && ids.value.length === eligible.value,
  set: (on: boolean) => { chosen.value = on ? party.value.filter((p) => p.can).map((p) => p.row.id) : [] },
})
function flip(id: string, on: boolean): void { chosen.value = on ? [...new Set([...chosen.value, id])] : chosen.value.filter((x) => x !== id) }
const why = (p: (typeof party.value)[number]): string => p.row.type !== 'character' ? '怪物类型，不记经验' : !p.row.loaded ? '资料不可用' : ''

async function apply(): Promise<void> {
  if (busy.value || person.readOnly || !valid.value) return
  busy.value = true
  const each = mode.value === 'each', who = party.value.filter((p) => ids.value.includes(p.row.id)).map((p) => p.row.name), total = amount.value
  try {
    if (!(await person.awardExperienceTo(ids.value, total, each))) return
    // 每人所得照官方发放（dnd5e Award.awardXP）：各得 = 这个数；平分 = 总数除以人数取整
    const per = each ? total : Math.floor(total / who.length)
    const line = `${each ? `每人 ${fmt(total)} XP` : `${fmt(total)} XP 平分`}：${who.join('、')} 各 +${fmt(per)} XP`
    report({ source: 'experience', title: `${person.sheet?.name ?? ''} · 获取经验`, subtitle: line, note: line, expression: '经验', formula: '经验', mode: 'normal', total: per, line, details: [line], applied: true })
    modal.done()
  } finally { busy.value = false }
}
</script>

<template>
  <form class="pf" data-testid="award-dialog" @submit.prevent="apply">
    <div class="pf-body">
      <div class="pf-row">
        <label class="pf-label" for="award-xp-value">本次经验</label>
        <div class="pf-control pf-xp-input">
          <input id="award-xp-value" v-model="draft" inputmode="numeric" class="trpg-input" :disabled="person.readOnly || busy" data-autofocus data-testid="award-input">
          <span>XP</span>
        </div>
      </div>
      <div class="pf-row">
        <span class="pf-label">怎么发</span>
        <div class="pf-control">
          <Segmented v-model="mode" label="怎么发" :options="[{ value: 'split', label: '平分' }, { value: 'each', label: '每人各得' }]" />
          <p class="pf-intro" data-testid="award-mode-note">{{ mode === 'split' ? '总数平分给勾选的人，不能整除的零头不发。' : '勾选的每个人都得到上面这个数。' }}</p>
        </div>
      </div>
      <div class="aw-head">
        <b>队伍</b>
        <Checkbox v-model="all" :indeterminate="ids.length > 0 && !all" :disabled="!eligible || person.readOnly" label="全选" data-testid="award-all">全选</Checkbox>
      </div>
      <p v-if="!party.length" class="pf-intro" role="status" data-testid="award-empty">「队伍」栏里还没有人物。</p>
      <ul v-else class="aw-list" data-testid="award-list">
        <li v-for="p in party" :key="p.row.id" class="aw-row" :data-disabled="!p.can || undefined" data-testid="award-row">
          <Checkbox :model-value="chosen.includes(p.row.id)" :disabled="!p.can || person.readOnly || busy" :label="p.row.name" @update:model-value="flip(p.row.id, $event)">
            <span class="aw-name">{{ p.row.name }}</span>
          </Checkbox>
          <small class="aw-meta">{{ why(p) || `${p.row.level ? `${p.row.level} 级 · ` : ''}现有 ${fmt(Number(p.row.xp ?? 0))} XP` }}</small>
        </li>
      </ul>
      <p v-if="draft && !Number.isSafeInteger(amount)" class="pf-intro" role="status">请输入有效的正整数经验值。</p>
    </div>
    <div class="pf-foot">
      <Checkbox v-model="autoFill" class="pf-autofill" data-testid="award-autofill">结果一并填入输入框</Checkbox>
      <small v-if="party.length" class="pf-count" data-testid="award-count">已选 {{ ids.length }} 人</small>
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" :disabled="busy" @click="modal.done()">取消</button>
      <button class="trpg-btn trpg-btn--primary" type="submit" :disabled="!valid || busy || person.readOnly" data-testid="award-submit">{{ busy ? '正在发放…' : '发放' }}</button>
    </div>
  </form>
</template>
