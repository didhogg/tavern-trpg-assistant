<script setup lang="ts">
// 条目「图片」页的一行（设计 §10.9 / §10.14 缺口 5）：原来的「点开才取」那一行（ImageBlock，原题、署名、重试都保留）+ 行尾 [⋯]：存到我的素材… / 复制出处；
//   已存过的行尾多小字「已存」（只有一张卡 → 点开那张卡；几张 → 先选）。只读窗口 [⋯] 里只剩「复制出处」。地图类图片不出这个菜单（仍归地图模块）。
//   「存到我的素材…」在同一个弹窗里换到下一页（不叠弹窗）；存的是网址 + 出处，不用先取图。
import { markRaw } from 'vue'
import type { AssetCard } from '../../core/assets/records'
import type { UseId } from '../../core/assets/registry/uses'
import { ROLE_LABEL, type EntryImage } from '../../library/entry-images'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import AssetDetailPage from '../assets/AssetDetailPage.vue'
import AssetSavePage from '../assets/AssetSavePage.vue'
import MoreMenu, { type MenuItem } from '../kit/MoreMenu.vue'
import ImageBlock from './ImageBlock.vue'

const props = defineProps<{ im: EntryImage; codeSet: string; set: string; prop: string; entry: string; entryName: string; saved: AssetCard[]; readOnly?: boolean; enemy?: boolean; creatureType?: string }>()
const emit = defineEmits<{ changed: [] }>()
const modal = useModalStore()
const toast = useToastStore()
const block = (): Record<string, unknown> => ({ type: 'image', href: props.im.href, ...(props.im.title ? { title: props.im.title } : {}), ...(props.im.credit ? { credit: props.im.credit } : {}) })
/** 作者角色 → 用途：棋子图→棋子，肖像→头像，插图 = 不选用途（本阶段插图用途停用，存进「未定用途」）。 */
const USE_OF: Record<string, UseId> = { token: 'token', portrait: 'portrait' }
const items = (): MenuItem[] => [...(props.readOnly || props.im.role === 'map' ? [] : [{ key: 'save', label: '存到我的素材…' }]), { key: 'copy', label: '复制出处' }]
const sourceText = (): string => [props.entryName, ROLE_LABEL[props.im.role], props.im.title, props.im.credit ? `署名：${props.im.credit}` : '', props.im.urls[0]].filter(Boolean).join(' · ')

function openSave(): void {
  const im = props.im
  const sourceLabel = [props.entryName, ROLE_LABEL[im.role], im.title].filter(Boolean).join(' · ')
  const hints = { prop: props.prop, ...(props.creatureType ? { creatureType: props.creatureType } : {}) }
  modal.push({
    key: `asset-save:${im.key}`, title: '存到我的素材', component: markRaw(AssetSavePage), variant: 'dialog', width: 560, height: 560,
    props: {
      items: [{ id: im.key, name: props.entryName, source: { kind: 'library', set: props.set, prop: props.prop, entry: props.entry, href: (im.href ?? '') as never, role: im.role, candidates: im.urls, title: sourceLabel, ...(im.credit ? { credit: im.credit } : {}) }, srcs: im.urls, hints, uses: USE_OF[im.role] ? [{ use: USE_OF[im.role]! }] : [] }],
      ctx: { scope: 'library', use: 'all' }, onSaved: () => emit('changed'),
    },
    onLeave: () => emit('changed'),
  })
}
function openCard(c: AssetCard): void {
  modal.push({ key: `asset-detail:${c.id}`, title: c.name, component: markRaw(AssetDetailPage), variant: 'dialog', width: 560, height: 640, props: { id: c.id, readOnly: props.readOnly, onChanged: () => emit('changed') }, onLeave: () => emit('changed') })
}
async function onMenu(k: string): Promise<void> {
  if (k === 'save') openSave()
  else if (k === 'copy') { try { await navigator.clipboard.writeText(sourceText()); toast.success('已复制出处') } catch (e) { console.error('[trpg-assistant] 复制出处失败', e); toast.error('没能复制出处') } }
}
</script>

<template>
  <div class="lib-imgrow" data-testid="entry-image-row" :data-role="im.role">
    <ImageBlock :block="block()" :code-set="codeSet" class="lib-imgrow__img" />
    <span class="lib-imgrow__acts">
      <template v-if="saved.length">
        <button v-if="saved.length === 1" class="lib-imgrow__saved" type="button" data-testid="entry-image-saved" :title="`已存成「${saved[0]!.name}」，点开看`" @click="openCard(saved[0]!)">已存</button>
        <MoreMenu v-else label="已存的素材" :text="`已存 ${saved.length}`" :items="saved.map((c) => ({ key: c.id, label: c.name }))" testid="entry-image-saved" @select="(id: string) => openCard(saved.find((c) => c.id === id)!)" />
      </template>
      <MoreMenu :label="`${entryName} 的这张图`" :items="items()" testid="entry-image-menu" @select="onMenu" />
    </span>
  </div>
</template>
