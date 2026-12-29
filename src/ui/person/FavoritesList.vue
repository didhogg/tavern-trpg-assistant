<script setup lang="ts">
// 侧栏「收藏」（照 Tidy5e character-parts/favorites/*：FavoriteItem / FavoriteSlot / FavoriteSkillTool / FavoriteEffect / FavoriteActivity）。
// 清单与每条的数都取官方 _prepareFavorites（侧栏部分 favorites）：标题 · 副标题 · 次数 / 剩余法术位 原地改 · 加值 / 被动 · 豁免 DC · 数量 · 开关（装备 / 效果启用）· × 取消收藏。
// 写入经人物 store（可撤销）；点名字掷骰 = P7。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明 */
import { computed } from 'vue'
import { usePersonStore } from '../../stores/person'
import { openCheckMenu, triggerCheck } from '../dice/entry'
import Icon from '../kit/Icon.vue'
import Switch from '../kit/Switch.vue'
import NumIn from './table/NumIn.vue'
import { signed } from './view'
import { openFields, openItemCard } from './edit-open'
import { canUseActivity, canUseRawItem, openActionWorkflow } from '../workflow/entry'
import UseButton from './UseButton.vue'
import { itemRowUseState } from './use-button-text'

const person = usePersonStore()
const ro = computed(() => person.readOnly)
const rows = computed<any[]>(() => (person.sheet?.view?.parts?.sidebar?.favorites ?? []) as any[])
const plain = (t: unknown): string => String(t ?? '').replace(/&bull;/g, '·').replace(/<[^>]+>/g, '').trim()
/** 次数栏（§7）：喝掉就没的（single）不写 1 / 1；附带法术这行不写法杖剩余（悬停能看到）。 */
function showFavUses(f: any): boolean {
  if (!f.uses?.max) return false
  const ctx = ctxOf(f)
  if (ctx?.single === true) return false
  const it = itemOf(f)
  if (it?.type === 'spell' && it?.system?.linkedActivity) return false
  return true
}

function setUses(f: any, v: number): void {
  const max = Number(f.uses?.max ?? 0)
  if (f.type === 'activity' && f.itemId && f.activityId) void person.edit(`${plain(f.title)}剩余次数 ${v}`, [{ kind: 'item', itemId: f.itemId, path: `system.activities.${f.activityId}.uses.spent`, value: Math.max(0, max - v) }])
  else if (f.type === 'item' && f.itemId) void person.edit(`${plain(f.title)}剩余次数 ${v}`, [{ kind: 'item', itemId: f.itemId, path: 'system.uses.spent', value: Math.max(0, max - v) }])
  else if (f.type === 'slots') void person.edit(`${plain(f.title)}剩 ${v}`, [{ kind: 'set', path: `system.spells.${f.id}.value`, value: v }])
}
function toggle(f: any, on: boolean): void {
  if (f.type === 'effect' && f.effectId) void person.edit(`${on ? '启用' : '停用'}效果「${plain(f.title)}」`, [{ kind: 'effect', effectId: f.effectId, ...(f.parentId ? { itemId: f.parentId } : {}), path: 'disabled', value: !on }])
  else if (f.type === 'item' && f.itemId) void person.edit(`${on ? '装备' : '卸下'}${plain(f.title)}`, [{ kind: 'item', itemId: f.itemId, path: 'system.equipped', value: on }])
}
function setQty(f: any, v: number): void {
  if (f.itemId) void person.edit(`${plain(f.title)}数量改为 ${v}`, [{ kind: 'item', itemId: f.itemId, path: 'system.quantity', value: v }])
}
/** 点名字：有数量的物品打开物品卡（和背包同一张）；法术、特性等打开原字段窗。技能、工具、法术位这类没有物品的不动。 */
function open(f: any): void {
  const it = ((person.sheet?.items ?? []) as any[]).find((i) => i.id === f.itemId)
  if (!it) return
  if ('quantity' in (it.system ?? {})) openItemCard(it.id, f.type === 'activity' ? 'acts' : undefined)
  else openFields(plain(f.title), { itemId: it.id, path: 'system' }, { width: 680, itemName: String(it.name ?? '') })
}
function unfav(f: any): void {
  const next = ((person.sheet?.system.favorites ?? []) as Array<{ id: string }>).filter((x) => x.id !== f.id)
  void person.edit(`取消收藏${plain(f.title)}`, [{ kind: 'set', path: 'system.favorites', value: next }])
}
const itemOf = (f: any): any => ((person.sheet?.items ?? []) as any[]).find((i) => i.id === f.itemId) ?? null
const ctxOf = (f: any): any => (f.itemId ? person.sheet?.view?.base?.itemContext?.[f.itemId] : undefined)
function canUseFav(f: any): boolean {
  const it = itemOf(f)
  if (!it) return false
  if (f.type === 'activity' && f.activityId) return canUseActivity(it, ctxOf(f), String(f.activityId))
  if (f.type === 'item') return canUseRawItem(it, ctxOf(f))
  return false
}
function useFav(f: any): void {
  if (!person.id || !f.itemId) return
  const it = itemOf(f)
  openActionWorkflow({
    actorId: person.id,
    itemId: String(f.itemId),
    itemType: it?.type,
    itemDisplayName: plain(f.title),
    activityId: f.type === 'activity' && f.activityId ? String(f.activityId) : undefined,
  })
}
/** 收藏行的 [施]/[用] 花费：动作取那条动作的；物品取这一行（和表格同一套）。 */
function favUse(f: any): { costs: any[]; showPrice: boolean; recovery: string[] } {
  const ctx = ctxOf(f) ?? {}
  if (f.type === 'activity' && f.activityId) {
    const act = (Array.isArray(ctx.allActivities) ? ctx.allActivities : []).find((a: any) => String(a.id) === String(f.activityId))
    return { costs: act?.costs ?? [], showPrice: true, recovery: ctx.linked?.uses ? (ctx.linked.recovery ?? []) : (ctx.recovery ?? []) }
  }
  return itemRowUseState(itemOf(f), ctx)
}
</script>

<template>
  <p v-if="!rows.length" class="ps-drawer-note">还没有收藏。物品、法术、特性在各页 ⋯ 里「收藏到侧栏」；技能、工具在属性页悬停点 ★。</p>
  <ul v-else class="ps-favs" data-testid="ps-favs">
    <li v-for="f in rows" :key="f.id" class="ps-fav" :data-type="f.type" :data-off="f.toggle && !f.toggle.value || undefined">
      <span class="ps-fav-main">
        <b class="ps-fav-name"><button v-if="f.itemId" class="ps-fav-open" type="button" :aria-label="`打开${plain(f.title)}`" data-testid="ps-fav-open" @click="open(f)">{{ plain(f.title) }}</button><template v-else>{{ plain(f.title) }}</template><small v-if="f.quantity && !(f.type === 'item' && f.itemId)" class="dt-qty">×{{ f.quantity }}</small></b>
        <small v-if="plain(f.subtitle)">{{ plain(f.subtitle) }}</small>
      </span>
      <span class="ps-fav-val">
        <span v-if="f.type === 'item' && f.itemId && f.quantity !== undefined && f.quantity !== null" class="ps-fav-qty"><small>数量</small><NumIn :value="Number(f.quantity)" :label="`${plain(f.title)}数量`" step :disabled="ro" data-testid="ps-fav-qty" @set="(v) => setQty(f, v)" /></span>
        <span v-if="showFavUses(f)" class="ps-uses" :title="Array.isArray(ctxOf(f)?.recovery) && ctxOf(f).recovery.length ? ctxOf(f).recovery.join('、') : undefined"><NumIn :value="Number(f.uses.value ?? 0)" :max="Number(f.uses.max)" :label="`${plain(f.title)}剩余`" :disabled="ro" @set="(v) => setUses(f, v)" /><small>/ {{ f.uses.max }}</small></span>
        <b v-else-if="f.modifier !== undefined && f.modifier !== null && f.modifier !== ''" class="ps-mod">{{ typeof f.modifier === 'number' ? signed(f.modifier) : f.modifier }}<small v-if="f.passive" class="ps-fav-passive">({{ f.passive }})</small></b>
        <span v-else-if="f.save?.dc" class="ps-stack"><small>{{ f.save.ability }}</small><b>{{ f.save.dc }}</b></span>
        <b v-else-if="f.value !== undefined && f.value !== null && f.value !== ''">{{ f.value }}</b>
        <button
          v-if="f.type === 'skill' || f.type === 'tool'" class="trpg-icon-btn ps-fav-roll" type="button"
          :aria-label="`掷${plain(f.title)}`" :title="`掷${plain(f.title)}`" :data-testid="`ps-fav-roll-${f.id}`"
          @click="triggerCheck({ actorId: person.id, kind: f.type, key: f.id }, $event)"
          @contextmenu.prevent="openCheckMenu({ actorId: person.id, kind: f.type, key: f.id }, $event)"
        ><Icon name="dice-five" :size="14" /></button>
        <Switch v-if="f.toggle?.applicable" :model-value="!!f.toggle.value" :label="`${plain(f.title)}开关`" :disabled="ro" @update:model-value="(v: boolean) => toggle(f, v)" />
        <UseButton v-if="canUseFav(f)" class="ps-fav-use" :verb="itemOf(f)?.type === 'spell' ? '施' : '用'" :name="plain(f.title)" :costs="favUse(f).costs" :hide-price="!favUse(f).showPrice" :recovery="favUse(f).recovery" :disabled="ro" data-testid="ps-fav-use" @click.stop="useFav(f)" />
      </span>
      <button class="trpg-icon-btn ps-fav-x" type="button" :aria-label="`取消收藏${plain(f.title)}`" :disabled="ro" @click="unfav(f)"><Icon name="x" :size="12" /></button>
    </li>
  </ul>
</template>
