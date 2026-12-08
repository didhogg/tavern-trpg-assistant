<script setup lang="ts">
// 效果页上面的「状态」卡（照 Tidy5e ActorConditionsQuadrone：点一下开 / 关；力竭是 − 数 ＋）。
// 驾驶员 12-08：分类和名字取自【库】的「状况 / 疾病 / 状态」条目（status-pills.ts，外壳「添加状态」同一个来源），不在界面里写死；
// 库里没有、官方有的状态（燃烧、失血、飞行……）单列「其它」。组头「从库添加」走作者「条件与疾病」导入；名字旁 ⓘ = 看库里这一条的规则原文。
// 写入经人物 store（可撤销）；界面不算规则。
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import Icon from '../kit/Icon.vue'
import { openEntry } from '../libview/open'
import NumIn from './table/NumIn.vue'
import { openPick } from './edit-open'
import { useStatusPills, type Pill } from './status-pills'

const person = usePersonStore()
const ro = computed(() => person.readOnly)
const { groups, activate } = useStatusPills(false)

const setExhaustion = (v: number): void => { void person.edit(`力竭设为 ${v} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: v }]) }
const via = (p: Pill): { id: string; name: string } | null => p.official?.viaItem ?? null
</script>

<template>
  <section class="dt-grp ps-conds-card" data-testid="ps-conds-card">
    <header class="dt-head">
      <span class="dt-fold"><b>状态</b><small>点一下开 / 关</small></span>
      <span class="dt-cols"><span class="dt-acts-col">
        <button class="trpg-btn trpg-btn--small trpg-btn--quiet ps-conds-add" type="button" :disabled="ro" data-testid="ps-conds-add" @click="openPick('conditions')"><Icon name="plus" :size="14" />从库添加</button>
      </span></span>
    </header>
    <div data-testid="ps-conds">
    <div v-for="g in groups" :key="g.key" class="ps-conds-group" :data-testid="`ps-conds-${g.key}`">
      <h4 class="ps-conds-label">{{ g.label }}</h4>
      <div v-if="g.pills.length" class="ps-conds">
        <template v-for="p in g.pills" :key="p.key">
          <span v-if="p.official && p.official.level !== null" class="ps-cond ps-cond--level" :data-on="p.on || undefined">{{ p.name }}
            <NumIn :value="p.official.level" :min="0" :max="6" step :label="`${p.name}等级`" :disabled="ro" @set="setExhaustion" />
          </span>
          <span v-else class="ps-cond-wrap">
            <button type="button" class="ps-cond" :aria-pressed="p.on" :disabled="ro || !!via(p)" :data-via="via(p) ? '' : undefined" :title="via(p) ? `由特性「${via(p)!.name}」带来：要关掉，去特性页删掉这一条（或停用它的效果）` : p.owned ? '点一下移除' : undefined" :data-testid="p.official ? `ps-cond-${p.official.id}` : `ps-cond-lib-${p.key}`" @click="activate(p)">{{ p.name }}</button>
            <button v-if="p.refs.length" type="button" class="ps-cond-info" :aria-label="`看「${p.name}」的规则`" data-testid="ps-cond-info" @click="openEntry(p.refs[0] as never, p.name)"><Icon name="info" :size="14" /></button>
          </span>
        </template>
      </div>
      <p v-else class="ps-drawer-note ps-conds-none" data-testid="ps-conds-none">人物身上还没有。点右上「从库添加」选。</p>
    </div>
    </div>
  </section>
</template>
