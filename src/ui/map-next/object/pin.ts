// 图钉 → 右栏的一份说明（稿 §5.6）：插在地图上的一篇笔记。名字没单独起过就跟着那篇的标题走；选中就能直接拖，不用先进“在图上编辑”。
import { computed, type ComputedRef } from 'vue'
import { pinnedNote } from '../../../core/map/note-pane'
import { RO_EDIT } from '../texts'
import { openNote } from '../notes/open'
import { deleteAsking } from '../delete-asking'
import { usePinOps } from './pin-ops'
import type { ObjectModel } from './object-model'
import { samePlace, useUnits } from './position'
import { useShared } from './shared'

export function usePinModel(id: string): ComputedRef<ObjectModel | null> {
  const u = useUnits(), ops = usePinOps(), pin = computed(() => (map.current ? map.pinsOf(map.current._id).find((p) => p.id === id) ?? null : null))
  const { map, change, where, off } = useShared(() => ({ holder: { kind: 'embedded', scene: map.current?._id ?? '', field: 'notes', id }, name: pin.value?.name ?? '图钉' }))
  return computed(() => {
    const p = pin.value, s = map.current
    if (!p || !s) return null
    const at = { x: p.x, y: p.y }, own = pinnedNote(p, map.noteById, map.visibleById).own, text = u.xy(at)
    return {
      key: id, holder: { kind: 'embedded', scene: s._id, field: 'notes', id }, pin: { scene: s._id, id, note: p.note, page: p.page }, at, icon: 'pin', name: p.name, type: '图钉', into: [], blankOk: true,
      ...(map.readOnly ? {} : { rename: async (n: string) => { await map.renamePin(s._id, id, n) } }),
      center: () => map.focusOn(at), move: () => map.placeParty(at),
      menu: () => [{ key: 'swap', label: '换成别的笔记…', ...off() }, { key: 'off', label: '从地图上拿掉', ...off() }],
      act: (k) => { if (k === 'swap') ops.swap(s._id, id); else void deleteAsking([{ kind: 'embedded', scene: s._id, field: 'notes', id }], `从地图上拿掉「${p.name}」？`, (withNotes) => ops.takeOff(s._id, id, s.name, own.unit, withNotes)) },
      groups: () => [{ id: 'map', label: '图上', rows: [
        { key: 'at', label: '位置', value: text, unit: u.unit.value, note: map.readOnly ? '' : '也能直接拖', ...(map.readOnly ? { locked: RO_EDIT } : { start: text, save: (v: string) => { const to = u.place(v, at); return typeof to === 'string' ? to : samePlace(to, at) ? undefined : change('已移动图钉', () => map.movePin(s._id, id, to)) } }) },
        { key: 'note', label: '笔记', value: own.gone ? '已经不在了' : own.name, ...(own.gone ? {} : { go: () => openNote({ note: own.unit.note, ...(own.unit.page ? { page: own.unit.page } : {}) }) }) },
        where(s._id, map.areasAround(at)),
      ] }],
    } satisfies ObjectModel
  })
}
