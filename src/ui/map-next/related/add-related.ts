// 【关联】的 ＋ 做什么（稿 §5.5.2、§5.9.6）：停在哪一块就去哪挑。挑好一次写进去、一步撤销；回来新的亮一下，只加一条的光标在说明里。
import { computed, shallowRef } from 'vue'
import { wholeKey } from '../../../core/map/links-of'
import { refKey, type HolderRef } from '../../../core/map/refs'
import { relToKey, type RelTo } from '../../../core/map/rel-edit'
import { useMapStore } from '../../../stores/map'
import { isPeople, type ExtKind } from '../../../core/map/lineage'
import { askOne, relTo, type PickJob } from '../../../stores/pick'
import { useToastStore } from '../../../stores/toast'
import type { MenuItem } from '../../kit/MoreMenu.vue'
import { pickActors, pickLibrary } from '../../kit/open-pick'
import { pickOnMap } from '../map-pick'
import { askWebLink, pickAsset, srcOf } from '../notes/asset-pick'
import { useNotesUi } from '../notes/use-notes'
import type { BlockId } from './use-links'

export const OTHER_ADD: MenuItem[] = [{ key: 'url', label: '网址…' }, { key: 'image', label: '图片…' }, { key: 'file', label: '文件…' }]
export const ADD_LABEL: Record<Exclude<BlockId, 'other'>, string> = { entry: '从资料库里挑', person: '从战役人物里挑', map: '到地图上挑' }
/** 刚加上的：给谁加的、哪几条。【关联】看到是自己的就亮一下，用完清掉。 */
export const landed = shallowRef<{ holder: string; keys: string[]; /** 只亮一下，不把光标放进说明。 */ quiet?: true } | null>(null)

export function useAddRelated(holder: () => HolderRef, title: () => string | undefined) {
  const map = useMapStore(), toast = useToastStore(), ui = useNotesUi()
  const have = (h: HolderRef): Set<string> => new Set(map.relsOf(h).map((r) => relToKey(r.other)))
  function add(h: HolderRef, l: readonly RelTo[]): void {
    const was = have(h), keys = l.map(relToKey).filter((k) => !was.has(k)), undo = map.addRels(h, l)
    if (!keys.length) { toast.info('已经在这里了'); return }
    toast.push('undo', keys.length > 1 ? `已加上 ${keys.length} 条关联` : '已关联', { undo: () => { try { undo() } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } } })
    // 等挑的那一页关好、焦点还回来，再去亮那一条：早了光标会被抢走
    setTimeout(() => { landed.value = { holder: refKey(h), keys } }, 80)
  }
  function job(): PickJob {
    const h = holder(), me = refKey(h), here = computed(() => have(h)), name = title() || ui.viewKey(me)?.name || '这里'
    return { mode: 'relate', who: { holder: h, name }, title: `给「${name}」加关联`, done: '加上', doneText: (n) => (n ? `添加 ${n} 项关联` : '添加关联'), many: true, state: (k) => (wholeKey(k) === me ? 'self' : here.value.has(k) ? 'here' : null), finish: (l) => add(h, l.map(relTo)),
      lost: () => (h.kind !== 'entry' && ui.viewKey(me)?.state === 'gone' ? `「${name}」已经不在了` : null), has: (k) => ui.viewKey(k)?.state !== 'gone' }
  }
  /** 不在这个战役的那一条换成别的：只挑一个，说明、秘密跟过去，一步撤销。 */
  async function swap(from: RelTo, kind: ExtKind, was: string): Promise<void> {
    const h = holder(), me = refKey(h), got = await askOne(isPeople(kind) ? pickActors : pickOnMap, { who: { holder: h, name: title() || ui.viewKey(me)?.name || '这里' }, title: `把「${was}」换成…`, done: '换成它', state: (k) => (wholeKey(k) === me ? 'self' : null), lost: () => null })
    if (!got) return
    try {
      const undo = map.swapRel(h, from, relTo(got))
      toast.push('undo', `已换成「${got.name}」`, { undo: () => { try { undo() } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } } })
      setTimeout(() => { landed.value = { holder: me, keys: [got.key], quiet: true } }, 80)
    } catch (e) { toast.error(`没换成：${e instanceof Error ? e.message : String(e)}`) }
  }
  const put = (to: RelTo): void => { try { add(holder(), [to]) } catch (e) { toast.error(`没能关联：${e instanceof Error ? e.message : String(e)}`) } }
  async function other(k: string): Promise<void> {
    if (k === 'url') { const w = await askWebLink(); if (w) put({ kind: 'url', url: w.url.trim(), ...(w.title.trim() ? { title: w.title.trim() } : {}) }); return }
    const use = k === 'image' ? 'reference' as const : 'attachment' as const
    pickAsset(use, (p) => put({ kind: 'asset', src: srcOf(p), use, ...(p.name ? { name: p.name } : {}), ...(p.mime ? { mime: p.mime } : {}) }))
  }
  const go = (b: Exclude<BlockId, 'other'>): void => { if (b === 'entry') pickLibrary(job()); else if (b === 'person') pickActors(job()); else pickOnMap(job()) }
  return { other, go, swap }
}
