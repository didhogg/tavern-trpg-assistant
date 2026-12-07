<script setup lang="ts">
// 效果页上面的「状态」卡（照 Tidy5e ActorConditionsQuadrone：官方状况一排，点一下开 / 关；力竭是 − 数 ＋）。
// 比 Tidy5e 多的两处（驾驶员 12-08）：官方其余状态（燃烧、失血、飞行……）也列出来；组头「从库添加」把库里的状况 / 疾病 / 状态加给这个人
// （走作者「条件与疾病」导入：一件带规则说明的特性，名字对得上官方状态的同时打开那个状态）。名字旁的 ⓘ = 看库里这一条的规则原文。
// 写入经人物 store（可撤销）；界面不算规则。
import { computed, onMounted, shallowRef } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useAppStore } from '../../stores/app'
import { useCampaignStore } from '../../stores/campaign'
import Icon from '../kit/Icon.vue'
import { openEntry } from '../libview/open'
import NumIn from './table/NumIn.vue'
import { openPick } from './edit-open'
import { statusRows, type StatusRow } from './view-tabs'

const person = usePersonStore()
const app = useAppStore()
const campaign = useCampaignStore()
const ro = computed(() => person.readOnly)
const rows = computed(() => (person.sheet ? statusRows(person.sheet, person.glossary) : []))
const groups = computed(() => [
  { key: 'condition', label: '状况', rows: rows.value.filter((r) => r.group === 'condition') },
  { key: 'other', label: '其它', rows: rows.value.filter((r) => r.group === 'other') },
].filter((g) => g.rows.length))

/** 库里「状况」条目：按名字（同一份中文）对上，点 ⓘ 看规则原文；对不上的（燃烧、飞行……库里没有这条）不给 ⓘ。 */
const refs = shallowRef(new Map<string, unknown>())
onMounted(async () => {
  try {
    const key = campaign.owner?.ownerKey
    if (!key) return
    const library = await app.svc().backend.kernelSave.libraryOf(key)
    const list = await app.svc().backend.library.scoped.query(library, 'condition')
    const map = new Map<string, unknown>()
    for (const row of list) { const name = String((row.item as { name?: unknown } | null)?.name ?? ''); if (name && !map.has(name)) map.set(name, row.ref) }
    refs.value = map
  } catch (e) { console.warn('[trpg-assistant] 状态规则条目没取到', e) }
})

const toggle = (r: StatusRow): void => { void person.edit(`${r.on ? '去掉' : '加上'}状态「${r.name}」`, [{ kind: 'status', statusId: r.id, active: !r.on }]) }
const setExhaustion = (v: number): void => { void person.edit(`力竭设为 ${v} 级`, [{ kind: 'set', path: 'system.attributes.exhaustion', value: v }]) }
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
      <div class="ps-conds">
        <template v-for="c in g.rows" :key="c.id">
          <span v-if="c.level !== null" class="ps-cond ps-cond--level" :data-on="c.on || undefined">{{ c.name }}
            <NumIn :value="c.level" :min="0" :max="6" step :label="`${c.name}等级`" :disabled="ro" @set="setExhaustion" />
          </span>
          <span v-else class="ps-cond-wrap">
            <button type="button" class="ps-cond" :aria-pressed="c.on" :disabled="ro || !!c.viaItem" :data-via="c.viaItem ? '' : undefined" :title="c.viaItem ? `由特性「${c.viaItem.name}」带来：要关掉，去特性页删掉这一条（或停用它的效果）` : undefined" :data-testid="`ps-cond-${c.id}`" @click="toggle(c)">{{ c.name }}</button>
            <button v-if="refs.has(c.name)" type="button" class="ps-cond-info" :aria-label="`看「${c.name}」的规则`" data-testid="ps-cond-info" @click="openEntry(refs.get(c.name) as never, c.name)"><Icon name="info" :size="14" /></button>
          </span>
        </template>
      </div>
    </div>
    </div>
  </section>
</template>
