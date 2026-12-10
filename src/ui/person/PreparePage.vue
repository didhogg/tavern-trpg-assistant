<script setup lang="ts">
// 准备法术悬浮窗（点法术页施法卡上的「已准备 x / y」打开）：
//   「准备」页签：这个职业全部能准备的法术，一行一个大勾选框，顶上吸着「已准备 x / y」（超了变红，只提示不拦）；始终准备的标出来、不占名额。
//   「设置」页签：每天最多能准备几个怎么算——点选一种计算方式（公式由这个职业自己的数据拼，后端 prepareInfo）+ 预览（后端 evalFormula 算）→ 应用（写官方的准备公式字段，可撤销）。
// 界面不算数：上限、已准备数、预览的数都是后端 / 官方算好的。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方物品数据没有类型声明 */
import { computed, onMounted, ref, watch } from 'vue'
import { usePersonStore } from '../../stores/person'
import { useModalStore } from '../../stores/modal'
import type { PrepareInfo } from '../../stores/person-reads'
import { shownName, type DocRow } from './table/rows'
import { useItemMenu } from './table/item-menu'

const props = defineProps<{ itemId: string; label: string }>()
const person = usePersonStore()
const modal = useModalStore()
const menu = useItemMenu()
const ro = computed(() => person.readOnly)
const tab = ref<'prepare' | 'setup'>('prepare')
const info = ref<PrepareInfo | null>(null)
const squash = (f: string): string => f.replace(/\s+/g, '')

// ---------- 准备页签 ----------
const owner = computed<any>(() => ((person.sheet?.items ?? []) as any[]).find((i) => i.id === props.itemId) ?? null)
/** 这个职业的法术在法术上记的「来源」（官方存成 class:标识）；子职业带上它的职业。没记来源的，只有一个施法职业时算它的。 */
const sourceKeys = computed(() => { const o = owner.value; return o ? [`${o.type}:${o.system?.identifier}`, ...(o.type === 'subclass' ? [`class:${o.system?.classIdentifier}`] : [])] : [] })
const casterCount = computed(() => ((person.sheet?.view?.parts?.spells?.spellcasting ?? []) as unknown[]).length)
interface Line { id: string; name: string; level: number; always: boolean; on: boolean; disabled: boolean; row: DocRow }
const lines = computed<Line[]>(() => {
  const s = person.sheet; if (!s) return []
  const ic: Record<string, any> = s.view?.base?.itemContext ?? {}
  return ((s.items ?? []) as any[]).filter((i) => i.type === 'spell' && Number(i.system?.level) > 0 && ic[i.id]?.preparation?.applicable
    && (sourceKeys.value.includes(String(i.system?.sourceItem ?? '')) || (!i.system?.sourceItem && casterCount.value === 1)))
    .map((i) => {
      const p = ic[i.id].preparation
      const name = shownName(s, i.id)
      return { id: String(i.id), name, level: Number(i.system.level), always: Number(i.system.prepared) === 2, on: p.cls === 'active', disabled: ro.value || !!p.disabled, row: { id: String(i.id), name, item: i, ctx: ic[i.id], type: 'spell', children: [], subtitle: '', labels: {} } as DocRow }
    }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, 'zh-Hans-CN'))
})
const byLevel = computed(() => [...new Set(lines.value.map((l) => l.level))].map((lv) => ({ level: lv, rows: lines.value.filter((l) => l.level === lv) })))
const over = computed(() => (info.value && info.value.max > 0 ? Math.max(0, info.value.value - info.value.max) : 0))
const toggle = (l: Line): void => { menu.run(l.row, 'prepare') }

// ---------- 设置页签 ----------
const mode = ref('custom')
const fixed = ref(0)
const custom = ref('')
const preview = ref<number | null>(null)
const busy = ref(false)
const formula = computed(() => { const i = info.value; const m = i?.modes.find((x) => x.key === mode.value); return m ? m.formula : mode.value === 'fixed' ? String(Math.max(0, Math.trunc(Number(fixed.value) || 0))) : custom.value.trim() })
const changed = computed(() => !!info.value && squash(formula.value) !== squash(info.value.formula))
/** 把窗口里的选择摆回「现在存的公式」那一种（第一次读到、应用成功后各做一次，不覆盖玩家正在选的）。 */
function reset(): void {
  const i = info.value; if (!i) return
  const whole = /^\d+$/.test(i.formula.trim())
  mode.value = i.current ?? (whole ? 'fixed' : 'custom')
  fixed.value = whole ? Number(i.formula) : 0
  custom.value = i.formula
}
async function load(first = false): Promise<void> { info.value = await person.prepareInfo(props.itemId); if (first) reset() }
onMounted(() => load(true))
watch(() => person.sheet, () => load())
let timer: ReturnType<typeof setTimeout> | undefined
watch(formula, (f) => { clearTimeout(timer); timer = setTimeout(async () => { preview.value = await person.evalFormula(f, props.itemId) }, 200) }, { immediate: true })
const after = computed(() => preview.value)
async function apply(): Promise<void> {
  if (busy.value || !changed.value) return
  busy.value = true
  try {
    if (await person.edit(`改了${props.label}的准备法术数`, [{ kind: 'item', itemId: props.itemId, path: 'system.spellcasting.preparation.formula', value: formula.value }])) { await load(); reset() }
  } finally { busy.value = false }
}
</script>

<template>
  <div class="pf prep-page" data-testid="prepare-page">
    <div class="pf-body">
      <div class="pp-sticky" data-testid="pp-count" :data-over="over || undefined">
        <template v-if="info && info.max > 0"><b>已准备 {{ info.value }} / {{ info.max }}</b><small v-if="over" class="pp-over">超出 {{ over }} 个（只是提示，不会替你取消）</small></template>
        <template v-else><b>已准备 {{ info?.value ?? 0 }}</b><small>这个职业还没有设准备上限</small></template>
      </div>
      <div class="ic-tabs" role="tablist" aria-label="准备法术">
        <button type="button" role="tab" class="ic-tab" :aria-selected="tab === 'prepare'" data-testid="pp-tab-prepare" @click="tab = 'prepare'">准备</button>
        <button type="button" role="tab" class="ic-tab" :aria-selected="tab === 'setup'" data-testid="pp-tab-setup" @click="tab = 'setup'">设置</button>
      </div>
      <section v-show="tab === 'prepare'" role="tabpanel" data-testid="pp-prepare">
        <p v-if="!byLevel.length" class="ps-drawer-note">这个职业还没有能准备的法术。先「从库里加法术」。</p>
        <div v-for="g in byLevel" :key="g.level" class="pp-level">
          <h4>{{ g.level }} 环</h4>
          <label v-for="l in g.rows" :key="l.id" class="pp-row" :data-always="l.always || undefined" data-testid="pp-row">
            <input type="checkbox" :checked="l.on" :disabled="l.disabled" :aria-label="`准备${l.name}`" @change="toggle(l)">
            <span class="pp-name">{{ l.name }}</span>
            <small v-if="l.always">始终准备，不占名额</small>
          </label>
        </div>
      </section>
      <section v-show="tab === 'setup'" role="tabpanel" data-testid="pp-setup">
        <template v-if="info">
          <p class="ps-drawer-note">每天最多能准备几个？选一种算法，预览在下面，点「应用」才生效。</p>
          <p class="pp-preview" data-testid="pp-preview">现在每天最多 <b>{{ info.max }}</b> 个 → 改后 <b>{{ after ?? '…' }}</b> 个
            <small v-if="after !== null">你已经准备了 {{ info.value }} 个，{{ info.value > after && after > 0 ? `超出 ${info.value - after} 个` : '没有超出' }}。</small></p>
          <div class="pp-modes" role="radiogroup" aria-label="计算方式">
            <label v-for="m in info.modes" :key="m.key" class="pp-mode"><input v-model="mode" type="radio" :value="m.key" :disabled="ro" :data-testid="`pp-mode-${m.key}`">{{ m.label }}</label>
            <label class="pp-mode"><input v-model="mode" type="radio" value="fixed" :disabled="ro" data-testid="pp-mode-fixed">固定数
              <input v-if="mode === 'fixed'" v-model.number="fixed" type="number" min="0" step="1" class="trpg-input pp-num" aria-label="固定数" data-testid="pp-fixed"></label>
            <label class="pp-mode"><input v-model="mode" type="radio" value="custom" :disabled="ro" data-testid="pp-mode-custom">自定义公式（高级）
              <input v-if="mode === 'custom'" v-model="custom" type="text" class="trpg-input" aria-label="自定义公式" data-testid="pp-custom"></label>
          </div>
        </template>
        <p v-else class="ps-drawer-note">正在读取…</p>
      </section>
    </div>
    <div class="pf-foot">
      <span class="pf-gap" />
      <button class="trpg-btn" type="button" @click="modal.done()">{{ tab === 'setup' && changed ? '取消' : '关闭' }}</button>
      <button v-if="tab === 'setup'" class="trpg-btn trpg-btn--primary" type="button" :disabled="ro || busy || !changed" data-testid="pp-apply" @click="apply">{{ busy ? '正在应用…' : '应用' }}</button>
    </div>
  </div>
</template>
