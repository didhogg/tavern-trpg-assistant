// 图块与素材库的接线（P8-5D 步骤 4，设计 §9.3 / §9.4 / §10）：选贴图（A02「选择场景图块」）、换贴图（单件 / 本场景同图一批）、找回原贴图、存到我的素材、用在哪。
//   只管「怎么选、怎么写」：选择页、确认窗、存入页都是现有弹窗；写入一律走 map.editTiles（一次确认 = 一步撤销，失败整批退回、如实提示）。
import { fileStoreOf } from '../../core/files/file-store'
import { markRaw } from 'vue'
import type { Picked } from '../../core/assets/center'
import type { CampaignUse, OwnUse } from '../../core/assets/catalog'
import type { IncomingFile } from '../../core/assets/card-store'
import type { AssetSource } from '../../core/assets/records'
import { assetHashOf } from '../../core/files/asset-ref'
import { retexturePatch } from '../../core/map/tile-edit'
import { aspectChanged, isOriginalPath, pathAgrees, recoverCandidates, replaceImpact, sameTextureTiles, tileUsages } from '../../core/map/tile-usage'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import AssetPickerPage from '../assets/AssetPickerPage.vue'
import AssetSavePage from '../assets/AssetSavePage.vue'
import TileReplacePage from './TileReplacePage.vue'
import TileUsagePage from './TileUsagePage.vue'
import { useTileTools } from './tile-tools'


export function useTileAssets() {
  const map = useMapStore()
  const app = useAppStore()
  const modal = useModalStore()
  const toast = useToastStore()
  const tt = useTileTools()
  const limited = (): boolean => map.local?.sight === 'limited'

  const originOf = (src: string): CampaignUse['origin'] => ({ kind: /^https?:/.test(src) ? 'online' : 'local', label: tt.labelOf({ id: '', src }) })
  /** 本战役在用：各场景实际摆放现算（同图一张卡，角标「N 件」）。没配上文件的官方路径选不了，留给「找回原贴图」。 */
  function campaignTiles(): CampaignUse[] {
    return tileUsages(map.scenes as never, { limited: limited() }).filter((u) => !isOriginalPath(u.src)).map((u) => ({ src: u.src, name: tt.labelOf({ id: '', src: u.src }), origin: originOf(u.src), count: u.count }))
  }
  /**
   * 本图自带：作者导入这张图时带进来的贴图（来自来源原件表 + 作者原样的场景，含现在一处都没摆的；删光了仍在，可以再放）。
   * 件数 = 现在这张图里摆了几件；限知下，用着它的图块全是秘密的不列；没有来源证据（手画图、旧档、来源读不出）= 空，不推断、不扫整库。
   */
  async function ownTiles(): Promise<OwnUse[]> {
    const cur = map.current
    if (!cur) return []
    const count = (hide: boolean): Map<string | null, number> => new Map(tileUsages([cur as never], { limited: hide }).map((u) => [assetHashOf(u.src), u.count] as const)), used = count(limited()), all = limited() ? count(false) : used
    const r = await map.ownTileResources(cur._id).catch(() => ({ list: [], why: '' }))
    return r.list.filter((o) => !all.get(assetHashOf(o.src)) || !!used.get(assetHashOf(o.src))).map((o) => { const n = used.get(assetHashOf(o.src)) ?? 0; return { src: o.src, name: o.name, source: o.source, ...(n ? { count: n } : {}) } })
  }

  async function openPicker(title: string, onPick: (p: Picked) => void): Promise<void> {
    if (map.readOnly) return
    const own = await ownTiles()
    modal.open({ key: 'asset-picker', title, component: markRaw(AssetPickerPage), variant: 'dialog', width: 840, height: 600, props: {
      use: 'sceneTile', inCampaign: campaignTiles, inOwn: () => own, failPrefix: '贴图没选成', onPick,
    } })
  }
  /** 准备放置选贴图：取消 = 什么都不变。 */
  const choosePen = (): void => void openPicker('选择场景图块', (p) => void tt.applyPicked(p))

  // ───────── 换贴图 ─────────
  const labelOfTile = (src: string): string => tt.labelOf({ id: '', src })
  async function natOf(src: string): Promise<{ w: number; h: number } | null> {
    try { const u = await app.svc().assets.url(src); return u ? await tt.measure(u, src) : null } catch { return null }
  }
  /** 把这些图块换成新贴图：一次写入、一步撤销；换不成整批不动。 */
  async function applyRetexture(ids: readonly string[], src: string): Promise<void> {
    const changes = ids.flatMap((id) => { const raw = map.tileOf(id); return raw ? [{ id, patch: retexturePatch(raw as never, src) as Record<string, unknown> }] : [] })
    if (changes.length !== ids.length) throw new Error('有图块已经不在图上了，这次没有换')
    await map.editTiles(changes)
  }
  async function confirmReplace(o: { kind: 'one' | 'all' | 'recover'; ids: string[]; oldSrc: string; newSrc: string; newName: string; byLevel?: Array<{ levelName: string; count: number }>; nameOnly?: boolean }): Promise<void> {
    const t = map.tileOf(o.ids[0] ?? '')
    const [a, b] = await Promise.all([natOf(o.oldSrc), natOf(o.newSrc)])
    const raw = t as Record<string, unknown> | null
    const from = a ?? (raw ? { w: Number(raw.width), h: Number(raw.height) } : null)
    modal.open({ key: 'tile-replace', title: o.kind === 'all' ? '换掉这张图的全部' : o.kind === 'recover' ? '找回原贴图' : '换贴图', component: markRaw(TileReplacePage), variant: 'dialog', width: 520, fit: true, props: {
      kind: o.kind, count: o.ids.length, oldSrc: o.oldSrc, oldName: labelOfTile(o.oldSrc), newSrc: o.newSrc, newName: o.newName, ...(o.byLevel?.length ? { byLevel: o.byLevel } : {}),
      ...(o.nameOnly ? { nameOnly: true } : {}), stretch: !!from && !!b && aspectChanged(from, b), ...(from && b ? { ratio: { from, to: b } } : {}),
      onConfirm: async () => { const mark = map.undoMark(); await applyRetexture(o.ids, o.newSrc); map.undoToast(o.kind === 'one' ? '已换贴图' : `已换 ${o.ids.length} 件的贴图`, mark) },
    } })
  }
  const tileOf = (id: string) => map.sceneTiles.find((t) => t.id === id) ?? null
  /** 只换这一件。 */
  function replaceOne(id: string): void {
    const t = tileOf(id)
    if (!t) return
    void openPicker(`选择场景图块 · 只换「${tt.labelOf(t)}」`, (p) => void confirmReplace({ kind: 'one', ids: [t.id], oldSrc: t.src, newSrc: p.copy ?? p.src, newName: p.name }))
  }
  /** 这张地图（场景）里和这一件同一贴图的全部图块（限知下看不到秘密的，也不改它们）。 */
  const sameOnes = (src: string) => (map.current ? sameTextureTiles(map.current as never, src, { limited: limited() }) : [])
  function replaceAll(id: string): void {
    const t = tileOf(id)
    if (!t) return
    const same = sameOnes(t.src)
    if (!same.length) return
    const impact = replaceImpact(map.current as never, same)
    void openPicker(`选择场景图块 · 换掉 ${same.length} 件`, (p) => void confirmReplace({ kind: 'all', ids: same.map((x) => x.id), oldSrc: t.src, newSrc: p.copy ?? p.src, newName: p.name, byLevel: impact.byLevel.map((l) => ({ levelName: l.levelName || '本层', count: l.count })) }))
  }
  /** 找回原贴图：选本机文件，按原路径的文件名配对；配不上或配到多个由用户选，不猜。这张地图里用这份原贴图的图块一起恢复。 */
  function recover(id: string): void {
    const t = tileOf(id)
    if (!t || map.readOnly || !isOriginalPath(t.src)) return
    const input = document.createElement('input')
    input.type = 'file'; input.multiple = true; input.accept = 'image/*,video/*,.svg'
    input.onchange = async () => {
      const files = [...(input.files ?? [])]
      if (!files.length) return
      const hits = recoverCandidates(t.src, files)
      if (hits.length !== 1) { toast.error(hits.length ? `有 ${hits.length} 个文件名都叫「${labelOfTile(t.src)}」，请只选其中一个` : `选的文件里没有叫「${labelOfTile(t.src)}」的；请选原来的那个文件`); return }
      const f = files[hits[0]!]!
      const r = await app.svc().assetCenter.pick('sceneTile', { kind: 'file', file: { bytes: new Uint8Array(await f.arrayBuffer()), name: f.name, mime: f.type } })
      if (!r.ok) { toast.error(r.why); return }
      const same = sameOnes(t.src)
      void confirmReplace({ kind: 'recover', nameOnly: !pathAgrees(t.src, f.webkitRelativePath), ids: same.map((x) => x.id), oldSrc: t.src, newSrc: r.picked.src, newName: r.picked.name, byLevel: replaceImpact(map.current as never, same).byLevel.map((l) => ({ levelName: l.levelName || '本层', count: l.count })) })
    }
    input.click()
  }

  // ───────── 存到我的素材 ─────────
  /** 单件：存入页里「默认大小」先填成这件当前的大小（有网格存「格」、没有存「像素」），用户可改可清除；不影响地图。 */
  async function saveToMine(id: string): Promise<void> {
    const t = tileOf(id)
    if (!t || map.readOnly) return
    const hash = assetHashOf(t.src)
    let source: AssetSource, file: IncomingFile | undefined
    if (/^https?:/.test(t.src)) source = { kind: 'online', url: t.src }
    else {
      const rec = hash ? await fileStoreOf(app.svc().db).get(hash) : undefined
      if (!rec) { toast.error('本机找不到这张贴图的文件，没法存'); return }
      const name = tt.labelOf(t)
      file = { bytes: rec.bytes, mime: rec.mime, name: /\.[a-z0-9]+$/i.test(name) ? name : `${name}.${/\.([a-z0-9]+)$/i.exec(t.src)?.[1] ?? 'bin'}` }
      source = { kind: 'local', fileName: file.name ?? name }
    }
    const cell = tt.cell
    const size = cell ? { unit: 'grid' as const, width: +(t.width / cell).toFixed(2), height: +(t.height / cell).toFixed(2) } : { unit: 'px' as const, width: Math.round(t.width), height: Math.round(t.height) }
    const preview = file ? URL.createObjectURL(new Blob([file.bytes as BlobPart], { type: file.mime ?? 'application/octet-stream' })) : t.src
    modal.push({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetSavePage), variant: 'dialog', width: 560, height: 620, props: {
      items: [{ id: 'tile', name: tt.labelOf(t).replace(/\.[a-z0-9]+$/i, ''), source, uses: [{ use: 'sceneTile', settings: { defaultSize: size } }], srcs: [t.src], previewUrl: preview, ...(file ? { file } : {}) }],
      ctx: { scope: 'mine', use: 'sceneTile' },
      onSaved: () => undefined,
    } })
  }

  // ───────── 用在哪 ─────────
  function whereUsed(src: string): void {
    modal.open({ key: 'tile-usage', title: '用在哪', component: markRaw(TileUsagePage), variant: 'dialog', width: 520, height: 520, props: { src, name: labelOfTile(src) } })
  }
  return { campaignTiles, ownTiles, choosePen, replaceOne, replaceAll, recover, saveToMine, whereUsed, sameOnes, applyRetexture }
}
