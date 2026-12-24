// 【关联】的 ＋ 做什么。去各自的界面里挑是下一步的事，现在资料、人物、地图先用原来的挑选页。
import type { HolderRef } from '../../../core/map/refs'
import type { RelTo } from '../../../core/map/rel-edit'
import { useMapStore } from '../../../stores/map'
import { useToastStore } from '../../../stores/toast'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { askWebLink, pickAsset, srcOf } from '../notes/asset-pick'
import { openLinkPicker } from '../notes/open'
import type { BlockId } from './use-links'

export const OTHER_ADD: MenuItem[] = [{ key: 'url', label: '网址…' }, { key: 'image', label: '图片…' }, { key: 'file', label: '文件…' }]
export const ADD_LABEL: Record<Exclude<BlockId, 'other'>, string> = { entry: '从资料库里挑', person: '从战役人物里挑', map: '到地图上挑' }

export function useAddRelated(holder: () => HolderRef) {
  const map = useMapStore(), toast = useToastStore()
  function put(to: RelTo): void { try { toast.undoable('已关联', map.addRels(holder(), [to])) } catch (e) { toast.error(`没能关联：${e instanceof Error ? e.message : String(e)}`) } }
  async function other(k: string): Promise<void> {
    if (k === 'url') { const w = await askWebLink(); if (w) put({ kind: 'url', url: w.url.trim(), ...(w.title.trim() ? { title: w.title.trim() } : {}) }); return }
    const use = k === 'image' ? 'reference' as const : 'attachment' as const
    pickAsset(use, (p) => put({ kind: 'asset', src: srcOf(p), use, ...(p.name ? { name: p.name } : {}), ...(p.mime ? { mime: p.mime } : {}) }))
  }
  return { other, pick: (): void => openLinkPicker('relate', holder()) }
}
