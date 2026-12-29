// 画图里的墙（墙门并进画图 §3.5–3.7、§4.1）：专有选项、落点吸附、起笔记下哪张图哪一层、写入。
//   落笔的点、撤点、收笔和线面共用 tools.ts 那一套；墙怎么算在 core/map/wall-edits.ts，写入只经 map-movement。
import { reactive, ref, shallowRef } from 'vue'
import type { useMapStore } from '../../stores/map'
import type { useMapMovementStore, WallAt } from '../../stores/map-movement'
import { useCampaignStore } from '../../stores/campaign'
import { snapToGrid, type Pt } from '../../core/map/grid'
import { nearestWall, snapToEnd, type Opening, type WallPreset } from '../../core/map/wall-edits'
import type { TypeSet } from './tool-draw'

export const isOpening = (p: WallPreset | null): p is Opening => p === 'door' || p === 'secret' || p === 'window'
export const OPENING_WHY = {
  junction: '这里有岔口，门要避开它',
  opening: '这里已经有门窗，用【选择】改',
  noted: '这段墙挂着笔记，先解除或换个地方',
  differs: '这几段墙的设置不一样',
  apart: '两头要在同一串墙上',
  unclear: '这样放会和墙叠在一起，沿着墙拖，或换个地方',
} as const
/** 起笔时记下的：这一笔画的是什么、写到哪个战役的哪张图哪一层。写入只认这份，不读“当前”。 */
export interface Origin extends WallAt { owner: string; preset: WallPreset }

export function createWallPen(map: ReturnType<typeof useMapStore>, movement: () => ReturnType<typeof useMapMovementStore>) {
  const options = reactive({
    /** 连续绘制：按类型集各记各的，战术默认勾。 */
    continuous: { common: false, tactic: true, custom: false } as Record<TypeSet, boolean>,
    snapEnds: true,
    /** 单向墙挡哪边：线 = 左 / 右；面 = 从外面进不来 / 从里面出不去。 */
    side: { line: 'left' as 'left' | 'right', area: 'out' as 'out' | 'in' },
    /** 门画好后：关着 / 锁着。 */
    locked: false,
  })
  const origin = shallowRef<Origin | null>(null)
  /** 下栏的一句话：为什么这一下没写。 */
  const note = ref('')

  const begin = (preset: WallPreset): void => {
    const scene = map.current
    if (!scene) return
    origin.value = { owner: useCampaignStore().owner?.ownerKey ?? '', scene: scene._id, level: map.level?._id ?? null, preset }
  }
  const clear = (): void => { origin.value = null; note.value = '' }

  /** 落点：墙端点 → 网格。门窗不在这里贴墙身（放门的计算自己找墙）。alt = 这一下随便落。 */
  function snap(p: Pt, preset: WallPreset, o: { alt: boolean; zoom: number; grid: boolean; chain: readonly Pt[] }): Pt {
    if (o.alt) return p
    const end = options.snapEnds ? snapToEnd(movement().walls(), p, o.zoom, o.chain.slice(0, 1)) : null
    if (end) return end
    const g = o.grid ? map.gridOn : null
    // 门窗贴着墙时由放门的计算沿墙停在格线上，这里只管空地
    return g && g.type !== 0 && !(isOpening(preset) && nearestWall(movement().walls(), p, 12 / o.zoom)) ? snapToGrid(g, p, 'vertex') : p
  }
  return { options, origin, note, begin, clear, snap }
}
