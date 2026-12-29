// 楼梯按钮（6C-1 §7）：谁停在通道里、能去哪几处、点了怎么走。永远不自动走。
//   搬棋子走 map-movement.sendHere（笔记关联跟着走、一步撤销、照旧发移动通知）；收拢的队伍走 map-tokens.bringTeam。
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useMapStore } from './map'
import { useMapMovementStore } from './map-movement'
import { useMapTokensStore } from './map-tokens'
import { atHeight, inside, landingOf, middleOf, passagesOf, type Passage, type Way } from '../core/map/stairs'
import { levelsOf } from '../core/map/data'
import { groundOf } from '../core/map/elevation'
import { sceneRectOf } from '../core/map/scene-frame'
import { gridOf } from '../core/map/grid'
import { findPlacementCells, staticBlockingWalls, tokenFootprint } from '../core/map/space-place'
import { tokenCentre } from '../core/map/party-effective'
import { allTokens, tokenFlags, type TokenDoc } from '../core/map/token-data'

export interface StairOption { key: string; label: string; disabled: boolean; way: Way }
/** 现在出按钮的那一处：at = 画布坐标。 */
export interface StairSpot { at: { x: number; y: number }; options: StairOption[] }

export const useMapStairsStore = defineStore('map-stairs', () => {
  const map = useMapStore(), movement = useMapMovementStore(), tokens = useMapTokensStore()
  const limited = (): boolean => map.local?.sight === 'limited'
  const scene = computed(() => map.current as unknown as Record<string, unknown> | null)
  const passages = computed((): Passage[] => passagesOf(scene.value, map.level?._id, limited()))
  const frame = () => sceneRectOf(scene.value as never)

  /** 队伍在哪些图层待过（这一批只记本次打开期间见到的；第 3 批换成探索记录）。 */
  const visited = ref(new Set<string>())
  const partyIds = computed(() => new Set(map.members.map((m) => m.id)))
  const standing = computed((): string[] => {
    const block = (map.wholeMap ?? {}) as { positions?: Array<{ scene?: string; level?: string }> }
    return [...(block.positions ?? []).map((p) => `${p.scene}|${p.level ?? ''}`), ...allTokens(block as never).filter((x) => !x.folded && partyIds.value.has(tokenFlags(x.token).personId ?? '')).map((x) => `${x.scene}|${x.token.level ?? ''}`)]
  })
  watch(standing, (list) => { for (const k of list) visited.value.add(k) }, { immediate: true })
  const seen = (sceneId: string, level: string | null): boolean => [...visited.value].some((k) => { const [s, l] = k.split('|'); return s === sceneId && (!l || !level || l === level) })

  /** 选中的棋子。 */
  const picked = computed((): Array<{ id: string; token: TokenDoc }> => {
    const id = map.pickedThing?.startsWith('tokens:') ? map.pickedThing.slice(7) : null
    const single = id ? ((scene.value?.tokens ?? []) as TokenDoc[]).find((t) => t._id === id) : undefined
    const all = tokens.members.length ? tokens.members : single ? [{ id: single._id, token: single }] : []
    return all.filter((w) => !map.level || !w.token.level || w.token.level === map.level._id)
  })
  /** 收拢着、站在本层的那一队。 */
  const marker = computed(() => {
    const who = map.local?.focus
    if (!who || picked.value.length) return null
    const state = tokens.stateOfTeam(who), m = state.marker
    return m?.point && state.folded.length && m.scene === map.current?._id && (!map.level || !m.level || m.level === map.level._id) ? { who, point: m.point } : null
  })
  const walkers = computed(() => picked.value.filter((p) => p.token.locked !== true))

  function labelOf(way: Way): { label: string; disabled: boolean } {
    const here = map.current!, levels = levelsOf(here as never) as unknown as Array<{ _id: string; name?: string; sort?: number; elevation?: { bottom?: number } }>
    const height = (l: (typeof levels)[number] | undefined): number => l?.elevation?.bottom ?? l?.sort ?? 0
    const upDown = (to: string, named: boolean): string => {
      const target = levels.find((l) => l._id === to), d = height(target) - height(levels.find((l) => l._id === map.level?._id))
      if (!named) return d > 0 ? '↑ 上楼' : d < 0 ? '↓ 下楼' : '走过去'
      return `${d > 0 ? '↑ 上到 ' : d < 0 ? '↓ 下到 ' : '去 '}${target?.name || '另一层'}`
    }
    if (way.kind === 'level') return { label: upDown(way.level, !limited() || seen(here._id, way.level)), disabled: false }
    const land = way.kind === 'region' ? landingOf(map.scenes, way, map.level?._id ?? null) : null
    if (!land) return { label: '那张图还没导入', disabled: true }
    const id = String(land.scene._id), named = !limited() || seen(id, land.level)
    if (id !== here._id) return { label: named ? `去 ${String(land.scene.name ?? '另一张图')}` : '走过去', disabled: false }
    return { label: land.level && map.level && land.level !== map.level._id ? upDown(land.level, named) : '走过去', disabled: false }
  }

  const spot = computed((): StairSpot | null => {
    if (!scene.value || map.readOnly || map.ui?.tool || !passages.value.length) return null
    const f = frame()
    // 收拢的队伍站在本层地面上；棋子按自己的高度算，飞在通道上面的不出
    const centres = marker.value ? [{ ...marker.value.point, z: groundOf(scene.value, map.level?._id) }] : walkers.value.map((w) => ({ ...tokenCentre(scene.value as never, w.token), z: Number(w.token.elevation) || 0 }))
    if (!centres.length) return null
    // 几枚都在同一块里才出
    const here = passages.value.filter((p) => centres.every((c) => atHeight(p, c.z) && inside(p.polygons, c.x + f.x, c.y + f.y)))
    if (!here.length) return null
    const options = here.flatMap((p) => p.ways.map((way, i) => ({ key: `${p.region}:${i}`, way, ...labelOf(way) })))
    return { at: { x: centres[0]!.x, y: centres[0]!.y }, options }
  })

  /** 这一点（存档坐标）有没有本层的棋子挨着；reach = 图标自己占多大（场景像素）。 */
  function covered(at: { x: number; y: number }, reach = 0): boolean {
    const s = scene.value
    if (!s) return false
    const f = frame(), size = gridOf(s as never)?.size || 100
    return ((s.tokens ?? []) as TokenDoc[]).some((t) => {
      if (map.level && t.level && t.level !== map.level._id) return false
      const c = tokenCentre(s as never, t)
      return Math.hypot(c.x + f.x - at.x, c.y + f.y - at.y) < (Math.max(Number(t.width ?? 1), Number(t.height ?? 1)) * size) / 2 + reach
    })
  }

  const busy = ref(false)
  async function go(option: StairOption): Promise<void> {
    const from = map.current, way = option.way, team = marker.value, list = walkers.value
    if (busy.value || option.disabled || !from || (!team && !list.length)) return
    busy.value = true
    try {
      const land = way.kind === 'region' ? landingOf(map.scenes, way, map.level?._id ?? null) : null
      if (way.kind === 'missing' || (way.kind === 'region' && !land)) return
      // 同图换层：平面位置不动
      const here = team ? team.point : tokenCentre(from as never, list[0]!.token)
      const sceneId = land ? String(land.scene._id) : from._id, level = way.kind === 'level' ? way.level : land!.level
      if (sceneId !== from._id) map.open(sceneId)
      if (level && levelsOf(map.current as never).length) map.openLevel(level)
      const f = sceneRectOf(map.current as never), middle = land ? middleOf(land.polygons) : null, at = middle ? { x: middle.x - f.x, y: middle.y - f.y } : here
      let moved = false
      if (team) moved = await tokens.bringTeam(team.who, at)
      else {
        const ids = list.map((w) => ({ scene: from._id, id: w.id }))
        if (!land) moved = await movement.sendHere(ids, at, false)
        else {
          // 落在对面区域里：几枚自动排开，不隔墙、不叠
          const target = map.current as unknown as { tokens?: TokenDoc[]; _id: string }, moving = new Set(list.map((w) => w.id))
          const box = (t: TokenDoc) => ({ width: Number(t.width ?? 1), height: Number(t.height ?? 1), ...(typeof t.shape === 'number' ? { shape: t.shape } : {}) })
          const standingThere = (target.tokens ?? []).filter((t) => !(target._id === from._id && moving.has(t._id)) && (!level || !t.level || t.level === level)).map((t) => ({ ...box(t), x: Number(t.x) - f.x, y: Number(t.y) - f.y }))
          const spots = findPlacementCells(at, list.length, list.map((w) => box(w.token)), staticBlockingWalls(target as never, level, f), gridOf(target as never), f, standingThere)
          // 楼梯比格子小或没对齐格子时，按格落位会落到外面、回不去了：第一枚放回楼梯中间（那儿有人就照旧）
          const grid = gridOf(target as never), size = tokenFootprint({ x: 0, y: 0, ...box(list[0]!.token) }, grid), first = spots[0]
          const inIt = first && inside(land.polygons, first.x + size.width / 2 + f.x, first.y + size.height / 2 + f.y)
          const taken = standingThere.some((t) => { const o = tokenFootprint(t, grid); return Math.abs(o.x + o.width / 2 - at.x) < (o.width + size.width) / 2 && Math.abs(o.y + o.height / 2 - at.y) < (o.height + size.height) / 2 })
          if (first && !inIt && !taken) spots[0] = { ...first, x: at.x - size.width / 2, y: at.y - size.height / 2 }
          moved = await movement.sendHere(ids, at, false, spots)
        }
      }
      if (!moved) { map.open(from._id); return }
      if (list.length > 1) tokens.setMulti(list.map((w) => w.id))
      else if (list.length === 1 && !team) map.openThing(`tokens:${list[0]!.id}`)
      map.focusOn(at)
    } finally { busy.value = false }
  }
  return { passages, spot, go, busy, covered }
})
