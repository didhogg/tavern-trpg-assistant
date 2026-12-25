<script setup lang="ts">
// 导入预览的「可选」区（设计 §1、§1.2）：同一批里已经有明确的地图资料时，没有配准的普通图片 / 视频 / PDF / 图标目录等不知道属于哪张图，默认不导入。
//   一个目录里有好几份 = 一行文件夹（勾上后按整组处理，不逐张确认）；单独的文件一行。勾上才出「用途」：随附给某份数据（默认同一目录那份）/ 随附给整张图 / 每张单独成图。
//   一份资源可以随附给几处（文件只存一份）；不勾就不导入，不会默认变成楼层，也不会加进「我的素材」。真正的修改都在 plan-edit.ts，这里只发出意图（edit）。
import { computed, ref } from 'vue'
import type { ImportAnalysis } from '../../core/map/content/import'
import type { ImportPlan, PlanView } from '../../core/map/content/plan'
import { attachResources, attachToMap, unassign } from '../../core/map/content/plan-edit'
import Checkbox from '../kit/Checkbox.vue'
import Icon from '../kit/Icon.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import SelectField from '../kit/SelectField.vue'
import { attachHosts, groupChoice, optionalGroups, placeText, type OptionalGroup } from './import-flow'

const props = defineProps<{ view: PlanView; readOnly?: boolean; /** 另有自己那一段的（资料表）。 */ elsewhere?: ReadonlySet<string> }>()
const emit = defineEmits<{
  edit: [fn: (a: ImportAnalysis, p: ImportPlan) => ImportPlan]
  /** 单独成一张新地图（单个文件勾上）。 */
  alone: [source: string]
  /** 当底图用…（进「放到哪」选择页）。 */
  place: [source: string]
}>()

const groups = computed(() => optionalGroups(props.view, props.elsewhere))
/** 勾上了、但还没选用途的文件夹（分不清随附给谁时不替用户选，也不悄悄一张张建成地图）。 */
const pending = ref(new Set<string>())
const isOn = (g: OptionalGroup): boolean => groupChoice(g).on || pending.value.has(g.key)
const ALONE = '__alone__'
const WHOLE = '__map__'
/** 整张图 = 这次只新建了一张图时才有这个选项（有好几张图时不猜是哪张）。 */
const onlyMap = computed(() => {
  const maps = props.view.atlases.flatMap((a) => a.tree.flatMap(function walk(n): Array<{ ref: import('../../core/map/content/plan').Ref; pending: boolean }> { return [{ ref: n.item.ref, pending: n.item.pending }, ...n.children.flatMap(walk)] })).filter((m) => m.pending)
  return maps.length === 1 ? maps[0]!.ref : null
})
const hostsOf = (g: OptionalGroup) => attachHosts(props.view, g.dir)

/** 这一组现在选的用途（下拉的值）。 */
function useOf(g: OptionalGroup): string {
  const c = groupChoice(g)
  if (!c.on) return ''
  if (c.hosts.length === 1) return c.hosts[0]!
  if (c.hosts.length > 1) return WHOLE
  return ALONE
}
const ids = (g: OptionalGroup): string[] => g.files.map((f) => f.source)

function clear(p: ImportPlan, g: OptionalGroup): ImportPlan { return ids(g).reduce((acc, s) => unassign(acc, s), p) }
function apply(_a: ImportAnalysis, p: ImportPlan, g: OptionalGroup, use: string): ImportPlan {
  const base = clear(p, g)
  if (use === WHOLE) { if (!onlyMap.value) throw new Error('这次有好几张图，请选具体随附给哪份数据'); return attachToMap(base, onlyMap.value, ids(g)) }
  if (use === ALONE) return base // 单独成图由父级逐个文件走 alone（要建新地图）
  return attachResources(base, use, ids(g))
}
function toggle(g: OptionalGroup, on: boolean): void {
  pending.value.delete(g.key)
  if (!on) { emit('edit', (_a, p) => clear(p, g)); return }
  const { preferred } = hostsOf(g)
  if (g.folder && preferred) { emit('edit', (a, p) => apply(a, p, g, preferred)); return }
  if (g.folder) { pending.value.add(g.key); return } // 分不清随附给谁：让用户在「用途」里选
  for (const s of ids(g)) emit('alone', s)
}
function choose(g: OptionalGroup, use: string): void {
  pending.value.delete(g.key)
  if (use === ALONE) { emit('edit', (_a, p) => clear(p, g)); for (const s of ids(g)) emit('alone', s); return }
  emit('edit', (a, p) => apply(a, p, g, use))
}
function alsoItems(g: OptionalGroup): MenuItem[] {
  const have = new Set(groupChoice(g).hosts)
  return hostsOf(g).options.filter((o) => !have.has(o.source)).map((o) => ({ key: o.source, label: `也随附给「${o.name}」` }))
}
function also(g: OptionalGroup, host: string): void { emit('edit', (_a, p) => attachResources(p, host, ids(g))) }
function options(g: OptionalGroup): Array<{ value: string; label: string }> {
  const out = hostsOf(g).options.map((o) => ({ value: o.source, label: `随附给「${o.name}」` }))
  if (onlyMap.value && out.length) out.push({ value: WHOLE, label: '随附给整张图' })
  out.push({ value: ALONE, label: '每张单独成一张图' })
  return out
}
const labelOf = (g: OptionalGroup): string => options(g).find((o) => o.value === useOf(g))?.label ?? '（选一个用途）'
const info = (g: OptionalGroup): string => (g.folder ? `${g.files.length} 张文件` : [placeText(g.files[0]!, 'base'), g.files[0]!.reason].filter(Boolean).join(' · '))
const isMedia = (g: OptionalGroup): boolean => !g.folder && (g.files[0]!.category === 'levels' || g.files[0]!.category === 'bases')
</script>

<template>
  <section v-if="groups.length" class="mn-opt" data-testid="import-optional">
    <p class="mn-prev__lead"><Icon name="info" :size="14" />可选：不确定属于哪张图，默认不导入</p>
    <ul class="mn-opt__list">
      <li v-for="g in groups" :key="g.key" class="mn-opt__row" :data-testid="`import-optional-row`" :data-key="g.key">
        <div class="mn-opt__main">
          <Checkbox :model-value="isOn(g)" :disabled="readOnly" :label="`导入 ${g.name}`" :data-testid="`import-optional-check`" @update:model-value="toggle(g, $event)">
            <Icon :name="g.folder ? 'folder-simple' : 'file'" :size="14" /> <span class="mn-prev__name" :title="g.dir || g.name">{{ g.name }}</span>
          </Checkbox>
          <span class="mn-prev__note">{{ info(g) }}</span>
          <button v-if="isMedia(g) && !readOnly" class="trpg-btn trpg-btn--small trpg-btn--quiet mn-opt__place" type="button" data-testid="import-optional-place" @click="emit('place', g.files[0]!.source)">当底图用…</button>
        </div>
        <div v-if="isOn(g)" class="mn-opt__use">
          <span class="mn-opt__lbl">用途</span>
          <SelectField :model-value="useOf(g)" label="用途" :options="options(g)" :selected-label="labelOf(g)" :disabled="readOnly" data-testid="import-optional-use" @update:model-value="choose(g, $event ?? ALONE)" />
          <MoreMenu v-if="alsoItems(g).length && !!useOf(g) && useOf(g) !== ALONE && useOf(g) !== WHOLE && !readOnly" label="也随附给…" text="＋ 也随附给…" :items="alsoItems(g)" testid="import-optional-also" @select="also(g, $event)" />
          <span v-if="groupChoice(g).hosts.length > 1" class="mn-prev__note">随附给 {{ groupChoice(g).hosts.length }} 处，文件只存一份</span>
        </div>
      </li>
    </ul>
  </section>
</template>
