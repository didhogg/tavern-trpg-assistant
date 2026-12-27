// 地图点对象的自定义图标（P8-ASSET-1，设计 §10.10）：右栏对象详情左上的素材格点开菜单——选择图标… / 调整显示… / 看大图 / 存到我的素材… / 清除自定义图标。
//   不用先点 [编辑]：换图标是一步完成、可撤销的动作（和人物页点头像出菜单一致）；改名、改类型仍走 [编辑]。
//   手画点和导入点一视同仁（写入统一走 map.setFeatureIcon → editFeatureProps，进地图的 ↶↷ 撤销栈）；只有点有此入口。
import { fileStoreOf } from '../../core/files/file-store'
import { markRaw } from 'vue'
import type { Picked } from '../../core/assets/center'
import type { IncomingFile } from '../../core/assets/card-store'
import type { AssetSource } from '../../core/assets/records'
import { featureName, readFeatureStyle, FEATURE_STYLE_KEY } from '../../core/map/layers'
import { shownColor } from '../../core/map/layer-draw'
import { effectiveIcon, iconDependencies, layerRuleIcons, ownIcons } from '../../core/map/icon-resolve'
import type { IconView, PointIcon } from '../../core/map/point-icon'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import { useModalStore } from '../../stores/modal'
import { useToastStore } from '../../stores/toast'
import AssetCropPage from '../assets/AssetCropPage.vue'
import AssetSavePage from '../assets/AssetSavePage.vue'
import AssetPickerPage from '../assets/AssetPickerPage.vue'
import AssetViewPage from '../assets/AssetViewPage.vue'
import type { CampaignUse, OwnUse } from '../../core/assets/catalog'
import { PALETTE, colorMap } from './vector'

const isDefaultView = (v: IconView | undefined): boolean => !v || (v.scale === 1 && v.x === 0 && v.y === 0)

/** 选好的素材 → 点的图标。内置图标都是单色，默认跟随配色；别的要用户在设置里开（只有单色 SVG 能开）。 */
export function iconFromPicked(p: Picked): PointIcon {
  const view = p.settings.view as IconView | undefined
  const tint = p.origin.kind === 'builtin' ? !!p.monochrome : !!p.settings.tint && !!p.monochrome
  return { src: p.src, ...(p.copy ? { copy: p.copy } : {}), origin: p.origin, ...(isDefaultView(view) ? {} : { view: view! }), ...(tint ? { tint: true } : {}) }
}

export function useIconActions() {
  const map = useMapStore()
  const app = useAppStore()
  const modal = useModalStore()
  const toast = useToastStore()
  const hit = (key: string) => map.featureAt(key)
  const iconAt = (key: string): PointIcon | null => { const h = hit(key); return h ? readFeatureStyle(h.feature.properties[FEATURE_STYLE_KEY])?.icon ?? null : null }
  /** 这个点的颜色（跟随配色用）：自己的 → 所在文件夹的 → 图层的。 */
  const colorAt = (key: string): string => { const h = hit(key), c = (h && colorMap(map.sceneLayers).get(h.layer.id)) || PALETTE[0]!; return h ? shownColor(h.layer, h.feature, c) : c }

  /** 这个点现在显示的图标 + 来自哪一级（统一有效图标；右栏、左栏、画布同一个结果）。 */
  const effectiveAt = (key: string) => { const h = hit(key); return h ? effectiveIcon(h.layer, h.feature) : null }

  /** 本战役在用：当前战役所有图标——含被单点盖掉的分类图标、地图自带、图层默认（完整依赖，不只是画面上那一张），同一张只列一次。 */
  function campaignIcons(): CampaignUse[] {
    const seen = new Map<string, CampaignUse>()
    const add = (ic: PointIcon, fallback: string): void => { if (!seen.has(ic.src)) seen.set(ic.src, { src: ic.src, ...(ic.copy ? { copy: ic.copy } : {}), name: ic.origin?.label || fallback || '图标', origin: ic.origin ?? { kind: ic.src.startsWith('trpg-asset/') ? 'local' : 'online' } }) }
    for (const layer of map.allLayers) {
      for (const ic of layerRuleIcons(layer)) add(ic, layer.name)
      for (const f of layer.features) for (const ic of iconDependencies(layer, f)) add(ic, featureName(layer, f))
    }
    return [...seen.values()]
  }
  /** 本图自带：当前这张图所属来源带的全部图片（按来源文件分组；没有就为空，选图标页里这一项不出现）。 */
  function ownList(): OwnUse[] {
    return ownIcons(map.sceneLayers).map((o) => ({ src: o.icon.src, name: o.name, source: o.source }))
  }

  function set(key: string, next: PointIcon | null, say?: string): void {
    const prev = iconAt(key)
    map.setFeatureIcon(key, next)
    if (say) toast.undoable(say, () => { try { map.setFeatureIcon(key, prev) } catch (e) { toast.error(`没能撤销：${e instanceof Error ? e.message : String(e)}`) } })
  }

  function choose(key: string): void {
    if (map.readOnly) return
    modal.open({ key: 'asset-picker', title: '选择图标', component: markRaw(AssetPickerPage), variant: 'dialog', width: 840, height: 600, props: {
      use: 'icon', inCampaign: campaignIcons, inOwn: ownList, failPrefix: '图标没换成',
      onPick: (picked: Picked) => set(key, iconFromPicked(picked), iconAt(key) ? '已换图标' : '已设置图标'),
    } })
  }
  /** 画图 → 点：给画笔选图标（设计 §3；只改本机画笔状态，不写任何点）。取消 = 什么都不变（外观仍是圆点）。 */
  function choosePen(apply: (icon: PointIcon) => void): void {
    if (map.readOnly) return
    modal.open({ key: 'asset-picker', title: '选择地图图标 · 画点用', component: markRaw(AssetPickerPage), variant: 'dialog', width: 840, height: 600, props: {
      use: 'icon', inCampaign: campaignIcons, inOwn: ownList, failPrefix: '图标没选成',
      onPick: (picked: Picked) => apply(iconFromPicked(picked)),
    } })
  }
  function adjust(key: string): void {
    const ic = iconAt(key)
    if (!ic || map.readOnly) return
    modal.push({ key: 'asset-crop', title: '调整显示 · 作为地图图标', component: markRaw(AssetCropPage), variant: 'dialog', width: 520, props: {
      source: { src: ic.src, ...(ic.copy ? { copy: ic.copy } : {}) }, shape: 'square', ...(ic.view ? { view: ic.view } : {}), tint: !!ic.tint, color: colorAt(key),
      onApply: (view: IconView) => { try { set(key, { ...ic, ...(isDefaultView(view) ? {} : { view }) }, '已调整图标显示') } catch (e) { toast.error(`图标没调整成：${e instanceof Error ? e.message : String(e)}`) } },
    } })
  }
  function view(key: string): void {
    const ic = iconAt(key)
    if (ic) modal.push({ key: 'asset-view', title: ic.origin?.label || '图标', component: markRaw(AssetViewPage), variant: 'dialog', width: 560, props: { source: { src: ic.src, ...(ic.copy ? { copy: ic.copy } : {}) }, name: ic.origin?.label || '图标' } })
  }
  /** 清除，哪来的都能清：自己设的，去掉就退回分类或地图自带的；本来就是分类、地图自带的，这个点改成只画圆点，同类的别的点不变。 */
  function clear(key: string): void {
    if (map.readOnly) return
    try {
      if (iconAt(key)) { set(key, null, '已清除图标'); return }
      if (!effectiveAt(key)) return
      const mark = map.undoMark(); map.editFeatureProps(key, { [FEATURE_STYLE_KEY]: { icon: { none: true } } }); map.undoToast('这个点改成只画圆点', mark)
    } catch (e) { toast.error(`没能清除：${e instanceof Error ? e.message : String(e)}`) }
  }

  /** 存到我的素材…：按图标的来源还原成素材卡的来源；本地 / 内置要把文件字节带上（同一个事务写入）。 */
  async function save(key: string): Promise<void> {
    const ic = iconAt(key)
    if (!ic || map.readOnly) return
    const o = ic.origin
    let source: AssetSource, file: IncomingFile | undefined, format: string | undefined
    const hash = /([0-9a-f]{64})/.exec(ic.src)?.[1]
    if (o?.kind === 'library' && o.set && o.prop && o.entry) source = { kind: 'library', set: o.set, prop: o.prop, entry: o.entry, href: o.href ?? '', role: o.role ?? 'art', candidates: o.candidates ?? [], ...(o.label ? { title: o.label } : {}) }
    else if (/^https?:/.test(ic.src)) source = { kind: 'online', url: ic.src }
    else {
      const rec = hash ? await fileStoreOf(app.svc().db).get(hash) : undefined
      if (!rec) { toast.error('本机找不到这个文件，没法存'); return }
      file = { bytes: rec.bytes, mime: rec.mime, name: o?.label ?? `${hash!.slice(0, 8)}.${/\.([a-z0-9]+)$/i.exec(ic.src)?.[1] ?? 'bin'}` }
      source = o?.kind === 'builtin' && o.pack && o.id ? { kind: 'builtin', pack: o.pack, id: o.id } : { kind: 'local', ...(o?.label ? { fileName: o.label } : {}) }
      format = 'image'
    }
    const h = hit(key)
    const name = o?.label || (h ? featureName(h.layer, h.feature) : '') || '图标'
    const preview = file ? URL.createObjectURL(new Blob([file.bytes as BlobPart], { type: file.mime ?? 'image/svg+xml' })) : ic.copy ?? ic.src
    modal.push({ key: 'asset-save', title: '存到我的素材', component: markRaw(AssetSavePage), variant: 'dialog', width: 560, height: 560, props: {
      items: [{ id: 'icon', name, source, ...(format ? { format } : {}), uses: [{ use: 'icon' }], srcs: [ic.copy ?? ic.src], previewUrl: preview, monochrome: !!ic.tint || /\.svg$/i.test(ic.src), ...(file ? { file } : {}) }],
      ctx: { scope: 'mine', use: 'icon' },
      onSaved: (cards: Array<{ id: string }>) => { const card = cards[0]; const cur = iconAt(key); if (card && cur) { try { map.setFeatureIcon(key, { ...cur, origin: { ...(cur.origin ?? { kind: 'local' as const }), card: card.id } }) } catch (e) { toast.error(`图标已存好，但没能记下来源：${e instanceof Error ? e.message : String(e)}`) } } },
    } })
  }
  return { iconAt, effectiveAt, colorAt, campaignIcons, ownList, choose, choosePen, adjust, view, clear, save }
}
