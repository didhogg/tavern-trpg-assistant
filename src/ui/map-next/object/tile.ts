// 图块 → 右栏的一份说明。名字是贴图的文件名，不能改；大小、旋转、位置、透明度点哪格改哪格。
import { FOUNDRY_ICON_NOTE, foundryIconUrl, isFoundryIcon } from '../../../core/assets/builtin/foundry-icons'
import { computed, ref, shallowRef, watch, type ComputedRef } from 'vue'
import { SECRET_TEXT } from '../../../core/map/content/doc-geometry'
import { readXY } from '../../../core/map/object-rows'
import { settledGeom } from '../../../core/map/scene-frame'
import { centerOf } from '../../../core/map/tile-edit'
import { changedTileParts, restorePatch } from '../../../core/map/tile-origin'
import { isOriginalPath } from '../../../core/map/tile-usage'
import { useAppStore } from '../../../stores/app'
import { RO_DELETE, RO_EDIT } from '../texts'
import { tileLabel } from '../feature-model'
import { useTileAssets } from '../tile-assets'
import { useTileTools } from '../tile-tools'
import type { DetailRow, ObjectModel } from './object-model'
import { samePlace, useUnits } from './position'
import { useShared } from './shared'

export function useTileModel(id: string): ComputedRef<ObjectModel | null> {
  const app = useAppStore(), tt = useTileTools(), ta = useTileAssets(), u = useUnits()
  const { map, tools, said, change, tell, where, off } = useShared(() => ({ holder: { kind: 'embedded', scene: map.current?._id ?? '', field: 'tiles', id }, name: tile.value ? tt.labelOf(tile.value) : '图块' }))
  const tile = computed(() => map.sceneTiles.find((t) => t.id === id) ?? null)
  const thumb = ref<string | null>(null), readable = ref(true)
  watch(() => tile.value?.src, async (src) => {
    thumb.value = null; readable.value = !!src
    if (!src) return
    const url = isFoundryIcon(src) ? await foundryIconUrl(src) : /^(trpg-asset\/|https?:|data:|blob:)/.test(src) ? await app.svc().assets.url(src).catch(() => null) : null
    if (tile.value?.src === src) { thumb.value = url; readable.value = !!url }
  }, { immediate: true })
  /** 导入来的这一件原来什么样；对不上（自己放的、旧档没依据）就没有，不猜。 */
  const original = shallowRef<Record<string, unknown> | null>(null)
  watch(() => map.current?._id, async (scene) => {
    original.value = null
    if (scene) { const o = await map.originalTileOf(scene, id).catch((e: unknown) => { console.warn('[trpg-assistant] 图块的原件没读出来', e); return null }); if (map.current?._id === scene) original.value = o }
  }, { immediate: true })
  /** 图块那几个动作自己报错，这里只管撤销提示。 */
  const act = async (text: string, run: () => Promise<boolean>): Promise<string | undefined> => { if (!tile.value) return '没改成：这个图块已经不在图上了'; const mark = map.undoMark(); if (await run()) said(text, mark); return undefined }
  const num = (s: string): number | null => (s.trim() && Number.isFinite(Number(s.replace(/[%°]\s*$/, ''))) ? Number(s.replace(/[%°]\s*$/, '')) : null)

  function rows(t: NonNullable<typeof tile.value>): DetailRow[] {
    const was = map.tileOf(id), g = tt.live && was && map.current ? settledGeom(map.current as never, was, tt.live) : t, [x, y] = centerOf(g), size = `${u.fmt(g.width)} × ${u.fmt(g.height)}`, ro = map.readOnly, same = ta.sameOnes(t.src).length, raw = map.tileOf(id), changed = original.value && raw ? changedTileParts(original.value, raw) : []
    const edit = (start: string, save: NonNullable<DetailRow['save']>): Partial<DetailRow> => (ro ? { locked: RO_EDIT } : { start, save })
    return [
      { key: 'src', label: '贴图', value: tileLabel({ src: t.src }, map.assetNameOf), ...(isFoundryIcon(t.src) ? { note: FOUNDRY_ICON_NOTE } : readable.value ? {} : { note: isOriginalPath(t.src) || !t.src ? '贴图读不到' : '贴图读不到。这件图块的原贴图来源记录不全，只能换成别的图' }), menu: { label: '换贴图', items: [
        { key: 'one', label: '只换这一件…', ...off() }, { key: 'all', label: `换掉这张图的全部 ${same} 件…`, ...(same < 2 ? { disabled: true, reason: '这张地图里只有这一件用它' } : off()) },
        ...(!readable.value && isOriginalPath(t.src) ? [{ key: 'recover', label: '找回原贴图…', sep: true, ...off() }] : []),
      ], run: (k) => { if (k === 'one') ta.replaceOne(id); else if (k === 'all') ta.replaceAll(id); else ta.recover(id) } } },
      { key: 'size', label: '大小', value: size, unit: u.unit.value, ...edit(size, (s) => { const v = readXY(s.replace(/[×xX*]/g, ' ')); return !v || v[0] <= 0 || v[1] <= 0 ? '写宽和高两个大于 0 的数' : act('已改大小', () => tt.setSizeOf(id, v[0] * u.k.value, v[1] * u.k.value)) }) },
      { key: 'rot', label: '旋转', value: `${Math.round(g.rotation * 100) / 100}°`, ...edit(String(Math.round(g.rotation * 100) / 100), (s) => { const v = num(s); return v === null ? '写一个数，单位是度' : act('已改旋转', () => tt.setRot(id, v)) }) },
      { key: 'at', label: '位置', value: u.xy({ x, y }), unit: u.unit.value, ...edit(u.xy({ x, y }), (s) => { const to = u.place(s, { x, y }); return typeof to === 'string' ? to : samePlace(to, { x, y }) ? undefined : act('已移动', () => tt.setCentre(id, to.x, to.y)) }) },
      { key: 'order', label: '叠放', value: `第 ${map.sceneTiles.findIndex((z) => z.id === id) + 1} 个`, locked: '在图上编辑时，工作台上能往上往下挪' },
      { key: 'alpha', label: '透明度', value: `${Math.round(t.alpha * 100)}%`, ...edit(String(Math.round(t.alpha * 100)), (s) => { const v = num(s); return v === null || v < 0 || v > 100 ? '写 0 到 100 的数' : act('已改透明度', () => tt.setAlpha(id, v / 100)) }) },
      ...(t.hidden ? [{ key: 'hidden', label: '状态', value: SECRET_TEXT }] : []),
      where(map.current!._id, map.areasAround({ x, y })),
      ...(changed.length ? [{ key: 'edited', label: '改过', value: changed.join('、'), menu: { label: '恢复', items: [{ key: 'all', label: '全部恢复', ...off() }], run: () => tell(change('已恢复原样', () => map.editTiles([{ id, patch: restorePatch(original.value!, map.tileOf(id)!) }]))) } }] : []),
    ]
  }
  function run(k: string): void {
    const t = tile.value
    if (!t) return
    if (k === 'reuse') { if (tools.active !== 'draw') tools.editTile(id); void tt.reuse(id) }
    else if (k === 'save') void ta.saveToMine(id)
    else if (k === 'usage') ta.whereUsed(t.src)
    else if (k === 'copy') void act('已复制一件', () => tt.copy(id))
    else if (k === 'secret') tell(change(t.hidden ? '已取消秘密' : '已设为秘密', () => map.editTiles([{ id, patch: { hidden: !t.hidden } }])))
    else if (k === 'delete') void act('已删除这件图块', () => tt.remove(id))
  }
  return computed(() => {
    const t = tile.value, s = map.current
    if (!t || !s) return null
    const [x, y] = centerOf(t), none = t.src ? {} : { disabled: true, reason: '这件图块没有贴图' }
    return {
      key: id, holder: { kind: 'embedded', scene: s._id, field: 'tiles', id }, at: { x, y }, icon: 'tile', ...(thumb.value ? { thumb: thumb.value } : {}), name: tt.labelOf(t), type: '图块', into: [],
      center: () => map.focusOn({ x, y }), move: () => map.placeParty({ x, y }),
      menu: () => [
        { key: 'reuse', label: '再用这张贴图', ...off(), ...none }, { key: 'save', label: '存到我的素材…', ...(readable.value ? {} : { disabled: true, reason: '贴图读不到' }) }, { key: 'usage', label: '用在哪…', ...none }, { key: 'copy', label: '复制', ...off() },
        { key: 'secret', label: t.hidden ? '取消秘密' : '设为秘密', ...off() }, { key: 'delete', label: '删除这件图块', danger: true, sep: true, ...(map.readOnly ? { disabled: true, reason: RO_DELETE } : {}) },
      ],
      act: run, ...(map.readOnly ? {} : { edit: () => tools.editTile(id) }), groups: () => [{ id: 'map', label: '图上', rows: rows(t), edit: true }],
    } satisfies ObjectModel
  })
}
