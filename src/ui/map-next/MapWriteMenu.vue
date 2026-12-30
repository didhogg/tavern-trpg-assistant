<script setup lang="ts">
// 右键地图、手机长按出来的菜单（稿 §3.2.1）：给点到的东西写一篇，或者在这个位置写一篇、多一个图钉。写什么都在笔记窗口里，这里不写存档。
import { computed, inject, nextTick, ref, watch } from 'vue'
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { refKey, type HolderRef } from '../../core/map/refs'
import { selectKindOf } from '../../core/map/layers'
import { useMapStore } from '../../stores/map'
import MenuBody from '../kit/MenuBody.vue'
import type { MenuItem } from '../kit/MoreMenu.vue'
import { hush } from '../kit/hush-keys'
import { writeAsk, type WriteAsk } from './map-write'
import { applyEntryTo, applyLabel, openTokenCard } from './token/open-token'
import { openPortraitStudio } from '../person/avatar/open-studio'
import { tokenFlags } from '../../core/map/token-data'
import { useMapTokensStore } from '../../stores/map-tokens'
import { useMapMovementStore } from '../../stores/map-movement'
import { wallProps } from '../../core/map/wall-props'
import { resolveMapNoteFolder } from './notes/map-folder'
import { openDraft } from './notes/open'
import { useNotesUi } from './notes/use-notes'
import { useTemplateTool } from './template-tool'

const map = useMapStore(), tokens = useMapTokensStore(), movement = useMapMovementStore(), ui = useNotesUi(), tpl = useTemplateTool(), portalTarget = inject<HTMLElement | undefined>('portalTarget', undefined), open = ref(false)
watch(writeAsk, (a) => { open.value = false; if (a) void nextTick(() => { open.value = true }) })
watch([() => map.current?._id, () => map.level?._id], () => { open.value = false })
const nameOf = (h: HolderRef): string => { const v = ui.view(h); return v.name || v.label }
const items = computed<MenuItem[]>(() => {
  const a = writeAsk.value, why = map.readOnly ? '这个窗口只能查看，不能修改' : '', no = (w: string): Partial<MenuItem> => (w ? { disabled: true, reason: w } : {})
  if (!a) return []
  const gate = a.door ? movement.wallById(a.door) : null
  if (gate) return doorItems(wallProps(gate).ds, why)
  if (a.template) return templateItems(a.template, why)
  return [...tokenItems(a, why), ...a.on.map((h): MenuItem => ({ key: refKey(h), label: `给「${nameOf(h)}」写…`, ...no(why) })), { key: 'here', label: '在这个位置写…', ...no(why || (map.placeBlocker ?? '')) }]
})
/** 右键范围模板：复制 / 锁定位置（或解锁）/ 删除。 */
function templateItems(id: string, why: string): MenuItem[] {
  const no = why ? { disabled: true, reason: why } : {}
  const item = tpl.savedOnLevel.find((t) => t.id === id)
  if (!item) return []
  return [
    { key: 'tpl:copy', label: '复制', ...no },
    { key: 'tpl:lock', label: item.locked ? '解锁' : '锁定位置', ...no },
    { key: 'tpl:remove', label: '删除 (Delete)', danger: true, ...no },
  ]
}
/** 右键门标：只出门自己的几项。 */
function doorItems(ds: number, why: string): MenuItem[] {
  const no = why ? { disabled: true, reason: why } : {}
  return [
    ...(ds === 2 ? [{ key: 'd:unlock', label: '解锁', ...no }, { key: 'd:open', label: '解锁并打开', ...no }] : [ds === 1 ? { key: 'd:close', label: '关上', ...no } : { key: 'd:open', label: '打开', ...no }, { key: 'd:lock', label: '上锁', ...no }]),
    { key: 'd:detail', label: '看详情' },
  ]
}
/** 棋子自己的几项排在最上面；空白处多一项「在此新建临时棋子」。 */
function tokenItems(a: WriteAsk, why: string): MenuItem[] {
  const no = why ? { disabled: true, reason: why } : {}, scene = map.current?._id
  if (!a.token || !scene) return a.on.length ? [] : [{ key: 't:new', label: '在此新建临时棋子', ...no }]
  const token = tokens.spot(scene, a.token)?.token
  if (!token) return []
  const flags = tokenFlags(token), linked = !!flags.personId
  return [
    { key: 't:centre', label: '居中' },
    { key: 't:multi', label: tokens.multi.includes(a.token) ? '移出多选' : '多选' },
    ...(linked || flags.entryRef ? [{ key: 't:card', label: linked ? '打开人物卡' : '查看资料卡' }] : []),
    { key: 't:skin', label: '换棋子图', ...no },
    ...(linked || !tokens.specs ? [] : flags.entryRef ? [{ key: 't:apply', label: '换一份资料…', ...no }, { key: 't:unapply', label: '取消套用', ...no }] : [{ key: 't:apply', label: applyLabel(), ...no }]),
    { key: 't:secret', label: flags.secret || token.hidden ? '取消秘密' : '设为秘密', ...no },
    { key: 't:lock', label: token.locked ? '解锁' : '锁定位置', ...no },
    { key: 't:top', label: '置顶', ...no }, { key: 't:bottom', label: '置底', ...no },
    ...(linked ? [] : [{ key: 't:copy', label: '复制一枚', ...no }]),
    { key: 't:remove', label: linked ? '撤下' : '删除', danger: true, ...no },
  ]
}
function chooseToken(key: string, a: WriteAsk): void {
  const scene = map.current?._id
  if (!scene) return
  if (key === 't:new') { void tokens.placeBlank({ x: a.at.x ?? 0, y: a.at.y ?? 0 }); return }
  const id = a.token!, token = tokens.spot(scene, id)?.token
  if (!token) return
  if (key === 't:multi') tokens.toggleMulti(id)
  else if (key === 't:centre') { map.openSceneObject('tokens', id); const shape = map.sceneObjects.items.find((i) => i.key === `tokens:${id}`)?.shape; if (shape?.type === 'rect') map.focusOn({ x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 }) }
  else if (key === 't:card') openTokenCard(scene, id)
  else if (key === 't:skin') openPortraitStudio(String(token.name ?? ''), { scene, id })
  else if (key === 't:apply') void applyEntryTo(scene, id)
  else if (key === 't:unapply') void tokens.clearEntry(scene, id)
  else if (key === 't:secret') void tokens.setSecret(scene, id, !(tokenFlags(token).secret || token.hidden))
  else if (key === 't:lock') void tokens.setOfficial(scene, id, token.locked ? '已解锁' : '已锁定位置', { locked: !token.locked })
  else if (key === 't:top' || key === 't:bottom') void tokens.restack(scene, id, key === 't:top' ? 'top' : 'bottom')
  else if (key === 't:copy') void tokens.duplicate(scene, id)
  else if (key === 't:remove') void tokens.remove(scene, id)
}
/** 菜单关好再开窗口，焦点才留在窗口里。 */
let after: (() => void) | null = null
function choose(key: string): void {
  const a = writeAsk.value
  if (!a) return
  if (key.startsWith('t:')) { chooseToken(key, a); return }
  if (key.startsWith('tpl:') && a.template) {
    const id = a.template
    if (key === 'tpl:copy') void tpl.duplicateSaved(id)
    else if (key === 'tpl:lock') { const cur = tpl.savedOnLevel.find((t) => t.id === id); if (cur) void tpl.editSaved(id, { locked: !cur.locked }) }
    else if (key === 'tpl:remove') void tpl.removeSaved(id)
    return
  }
  if (key.startsWith('d:') && a.door) {
    if (key === 'd:detail') map.openSceneObject('walls', a.door)
    else void movement.setDoor(a.door, key === 'd:open' ? 1 : key === 'd:lock' ? 2 : 0)
    return
  }
  const h = a.on.find((x) => refKey(x) === key)
  const sceneId = map.current?._id ?? a.at.scene ?? null
  after = h
    ? () => { select(h); void resolveMapNoteFolder(map, sceneId).then((folder) => openDraft({ holder: h, folder }), () => openDraft({ holder: h })) }
    : () => { void resolveMapNoteFolder(map, a.at.scene ?? sceneId).then((folder) => openDraft({ pin: a.at, folder }), () => openDraft({ pin: a.at })) }
}
function select(h: HolderRef): void {
  if (h.kind === 'feature') { const key = `${h.layer}/${h.feature}`, f = map.featureAt(key); if (f) map.select(selectKindOf(f.layer), key) }
  else if (h.kind === 'embedded') map.openSceneObject(h.field, h.id, h.scene)
}
function closed(e: Event): void { e.preventDefault(); const f = after; after = null; f?.() }
function keys(e: KeyboardEvent): void { hush(e); e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); open.value = false } }
</script>

<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger as-child><span class="tv-anchor" aria-hidden="true" :style="{ left: `${writeAsk?.x ?? 0}px`, top: `${writeAsk?.y ?? 0}px` }" /></DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent class="trpg-dropdown" align="start" :side-offset="0" :collision-padding="8" data-hush data-testid="map-write-menu" @close-auto-focus="closed" @keydown="keys" @keyup.stop @keypress.stop>
        <MenuBody :items="items" testid="map-write" @select="choose" @key="keys" />
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
