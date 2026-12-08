<script setup lang="ts">
// 外壳「添加状态」弹窗（驾驶员 12-08）：和效果页状态卡同一个来源（status-pills.ts）——库里的「状况 / 疾病 / 状态」条目按库的类别分组，能搜；
// 点一条：官方有对应状态的直接打开，其余走作者导入加给这个人；已经生效 / 已有的灰着。
import { computed, nextTick, ref } from 'vue'
import Icon from '../kit/Icon.vue'
import { useStatusPills, type Pill } from './status-pills'

const props = defineProps<{ answer: (value: string | null) => void }>()
const { groups, activate } = useStatusPills(true)
const q = ref('')
const shown = computed(() => groups.value.map((g) => ({ ...g, pills: g.pills.filter((p) => !q.value.trim() || p.name.includes(q.value.trim())) })).filter((g) => g.pills.length))
/** 先关掉这个选择窗，再做（作者导入 / 确认窗要自己开新的窗，不能和这个窗叠在一起）。 */
async function pick(p: Pill): Promise<void> { props.answer(null); await nextTick(); await activate(p) }
</script>

<template>
  <div class="ps-add-conditions" data-testid="ps-add-conditions">
    <span class="dt-search ps-add-conditions-search">
      <Icon name="magnifying-glass" :size="14" />
      <input v-model="q" class="trpg-input" type="search" placeholder="搜状态或疾病" aria-label="搜状态或疾病" data-testid="ps-add-conditions-search">
    </span>
    <div v-for="g in shown" :key="g.key" class="ps-conds-group" :data-testid="`ps-add-conditions-${g.key}`">
      <h4 class="ps-conds-label">{{ g.label }}</h4>
      <div class="ps-conds">
        <button
          v-for="p in g.pills" :key="p.key" class="ps-cond" type="button" :disabled="p.on" :aria-pressed="p.on"
          :data-testid="p.official ? `ps-add-condition-${p.official.id}` : `ps-add-condition-lib-${p.key}`" @click="pick(p)">
          {{ p.name }}<small v-if="p.on">{{ p.official ? '已生效' : '已有' }}</small>
        </button>
      </div>
    </div>
    <p v-if="!shown.length" class="ps-drawer-note">{{ q.trim() ? '没有符合的。' : '这套资料里没有状态或疾病条目。' }}</p>
    <div class="ps-add-conditions-foot"><button class="trpg-btn" type="button" @click="answer(null)">取消</button></div>
  </div>
</template>
