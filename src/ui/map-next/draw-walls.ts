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
export const OPENING_WHY = { unclear: '门要落在同一段墙上，或先用【选择】断开再换', opening: '这里已经是门了，用【选择】换', blocked: '这一段换不了' } as const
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

  /** 落点：墙端点 → （门窗）墙身 → 网格。alt = 这一下随便落。zoom = 场景一像素在屏幕上几像素。 */
  function snap(p: Pt, preset: WallPreset, o: { alt: boolean; zoom: number; grid: boolean; chain: readonly Pt[] }): Pt {
    if (o.alt) return p
    const walls = movement().walls()
    const end = options.snapEnds ? snapToEnd(walls, p, o.zoom, o.chain.slice(0, 1)) : null
    if (end) return end
    const g = o.grid ? map.gridOn : null, onGrid = g && g.type !== 0 ? snapToGrid(g, p, 'vertex') : null
    if (isOpening(preset)) {
      const near = nearestWall(walls, p, 12 / o.zoom)
      // 格角正好在墙上就用格角，不然贴到墙身
      if (near) return g && onGrid && nearestWall(walls, onGrid, 1) && Math.hypot(onGrid.x - p.x, onGrid.y - p.y) <= 12 / o.zoom ? onGrid : near.at
    }
    return onGrid ?? p
  }
  return { options, origin, note, begin, clear, snap }
}
