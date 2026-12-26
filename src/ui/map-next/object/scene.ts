// 场景物件（墙、门、窗、灯、声、棋子、绘图、区域）→ 右栏的一份说明（单元 3A §5.1、设计 §6）。
//   先从 sceneView 的结果里找：限知下看不到的东西这里就没有。详情只读原样列出，插件带的数据写明不运行。
import { computed, type ComputedRef } from 'vue'
import { MAP_FLAG } from '../../../core/map/data'
import { VIEW_CATEGORIES, type ViewItem } from '../../../core/map/scene-view'
import { useMapStore } from '../../../stores/map'
import type { DetailRow, ObjectModel } from './object-model'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const BLOCK: Record<number, string> = { 0: '不挡', 10: '有限', 20: '挡', 30: '近距', 40: '远距' }

export function useSceneModel(key: string): ComputedRef<ObjectModel | null> {
  const map = useMapStore()
  return computed(() => {
    const item = map.sceneObjects.items.find((i) => i.key === key), scene = map.current
    if (!item || !scene) return null
    const raw = ((scene as unknown as Record<string, unknown>)[item.collection] as Row[] | undefined)?.find((x) => x._id === item.id) ?? {}
    const at = centre(item), label = VIEW_CATEGORIES.find((c) => c.id === item.category)!.label
    return {
      key: item.key, holder: { kind: 'embedded', scene: scene._id, field: item.collection, id: item.id }, at, name: item.name, type: label,
      icon: item.shape.type === 'segment' ? 'line' : item.shape.type === 'point' ? 'point' : 'area', into: [],
      center: () => { if (at) map.focusOn(at) }, move: () => { if (at) map.placeParty(at) }, menu: () => [], act: () => undefined,
      // 限知：原件位置、插件原文都不给（暗门会从「这是一扇 portal」里露出来）
      groups: () => [{ id: 'props', label: '属性', rows: rowsOf(item, raw).filter((r) => map.local?.sight !== 'limited' || !r.key.startsWith('kept')) }, ...(map.local?.sight === 'limited' ? [] : plugins(raw))],
    } satisfies ObjectModel
  })
}

function centre(i: ViewItem): { x: number; y: number } | null {
  const s = i.shape
  return s.type === 'segment' ? { x: (s.c[0] + s.c[2]) / 2, y: (s.c[1] + s.c[3]) / 2 } : s.type === 'rect' ? { x: s.x + s.width / 2, y: s.y + s.height / 2 } : s.type === 'point' ? { x: s.x, y: s.y } : null
}

function rowsOf(item: ViewItem, raw: Row): DetailRow[] {
  const map = useMapStore(), out: DetailRow[] = []
  const add = (k: string, label: string, value: string, note = ''): void => { if (value) out.push({ key: k, label, value, ...(note ? { note } : {}) }) }
  const levels = Array.isArray(raw.levels) ? raw.levels : typeof raw.level === 'string' ? [raw.level] : []
  const names = (map.current?.levels ?? []) as Array<{ _id: string; name?: string }>
  add('level', '楼层', levels.length ? levels.map((l) => names.find((x) => x._id === l)?.name ?? '不存在的楼层').join('、') : '每层都有')
  if (item.collection === 'walls') {
    if (item.category === 'door' || item.category === 'secret') add('state', '状态', raw.ds === 1 ? '开着' : raw.ds === 2 ? '锁着' : '关着', '这个阶段不能开关')
    for (const [k, label] of [['move', '移动'], ['sight', '视线'], ['light', '光'], ['sound', '声音']] as const) if (typeof raw[k] === 'number') add(k, `挡${label}`, BLOCK[raw[k] as number] ?? String(raw[k]))
    if (Number(raw.dir)) add('dir', '方向', raw.dir === 1 ? '单向（左）' : '单向（右）')
  }
  if (item.collection === 'lights' || item.collection === 'sounds') {
    const config = isRow(raw.config) ? raw.config : {}
    if (item.collection === 'lights') {
      add('state', '状态', item.off ? '关着，不发光' : '开着')
      add('bright', '亮光', `${Number(config.bright) || 0}`, '尺')
      add('dim', '微光', `${Number(config.dim) || 0}`, '尺')
      add('color', '颜色', typeof config.color === 'string' ? config.color : '')
      if (typeof config.angle === 'number' && config.angle !== 360) add('angle', '角度', `${config.angle}°`)
    } else {
      add('path', '声音文件', typeof raw.path === 'string' ? raw.path : '', '这个阶段不播放')
      add('radius', '范围', `${Number(raw.radius) || 0}`, '尺')
    }
  }
  if (item.collection === 'tokens') {
    add('size', '大小', `${Number(raw.width) || 1}×${Number(raw.height) || 1} 格`)
    add('disposition', '态度', raw.disposition === 1 ? '友善' : raw.disposition === 0 ? '中立' : raw.disposition === -1 ? '敌对' : raw.disposition === -2 ? '秘密' : '')
    add('actor', '原生物', typeof raw.name === 'string' ? raw.name : '', '角色卡暂未接入')
  }
  if (item.collection === 'regions') {
    const behaviors = Array.isArray(raw.behaviors) ? raw.behaviors.filter(isRow) : []
    for (const [i, b] of behaviors.entries()) {
      const system = isRow(b.system) ? b.system : {}, to = [...(Array.isArray(system.destinations) ? system.destinations : []), system.destination].filter((x): x is string => typeof x === 'string' && !!x)
      add(`behavior${i}`, '行为', String(b.name || b.type || ''), to.length ? `通往 ${to.map((u) => map.scenes.find((s) => u.includes(s._id))?.name ?? '这张图还没导入').join('、')}；这个阶段踩上去不会传送` : '这个阶段不运行')
    }
  }
  const own = isRow(raw.flags) && isRow((raw.flags as Row)[MAP_FLAG]) ? (raw.flags as Row)[MAP_FLAG] as Row : {}
  const kept = Array.isArray(own.kept) ? (own.kept as Array<{ file?: string; path?: string; value?: unknown; why?: string }>) : []
  for (const [i, k] of kept.entries()) add(`kept${i}`, k.value === undefined ? '来自原件' : '原件原值', k.value === undefined ? `${k.file ?? ''} · ${k.path ?? ''}` : `${k.path ?? ''} = ${JSON.stringify(k.value)}`, k.why ?? '')
  return out
}

/** 插件带的数据：原样存着、列得出、写明不运行。 */
function plugins(raw: Row): Array<{ id: string; label: string; rows: DetailRow[] }> {
  const flags = isRow(raw.flags) ? Object.entries(raw.flags).filter(([k]) => k !== MAP_FLAG) : []
  if (!flags.length) return []
  return [{ id: 'plugins', label: '插件带的数据', rows: flags.map(([k, v]) => ({ key: k, label: k, raw: true as const, value: JSON.stringify(v), note: '原样存着，这个阶段不运行' })) }]
}
