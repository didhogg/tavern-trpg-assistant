// 场景物件（墙、门、窗、灯、声、棋子、绘图、区域）→ 右栏的一份说明（单元 3A §5.1、设计 §6）。
//   先从 sceneView 的结果里找：限知下看不到的东西这里就没有。详情只读原样列出，插件带的数据写明不运行。
import { FOUNDRY_ICON_NOTE, isFoundryIcon } from '../../../core/assets/builtin/foundry-icons'
import { deleteAsking } from '../delete-asking'
import { RO_EDIT } from '../texts'
import { samePlace, useUnits } from './position'
import { useShared } from './shared'
import { applyLegacyDoc } from '../../../core/map/content/legacy-objects'
import { computed, type ComputedRef } from 'vue'
import { MAP_FLAG } from '../../../core/map/data'
import { currentVersionOf } from '../../../core/map/versions'
import { centreOf, VIEW_CATEGORIES, type ViewItem } from '../../../core/map/scene-view'
import { useMapStore } from '../../../stores/map'
import type { DetailRow, ObjectModel } from './object-model'
import { asSeen } from '../../../core/map/wall-props'
import { regionCosts } from '../../../core/map/move-cost'
import { useMapTools } from '../tools'
import { useLightTool } from '../light-tool'
import { lightRows, zoneRows } from './light-rows'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const BLOCK: Record<number, string> = { 0: '不挡', 10: '有限', 20: '挡', 30: '近距', 40: '远距' }

export function useSceneModel(key: string): ComputedRef<ObjectModel | null> {
  const tools = useMapTools()
  useLightTool() // 右栏里改灯要用
  const cut = key.indexOf(':'), collection = key.slice(0, cut) as 'notes' | 'drawings', id = key.slice(cut + 1), u = useUnits()
  const { map, change, tell, off } = useShared(() => ({ holder: { kind: 'embedded', scene: map.current?._id ?? '', field: collection, id }, name: map.sceneObjects.items.find((i) => i.key === key)?.name ?? '' }))
  return computed(() => {
    const item = map.sceneObjects.items.find((i) => i.key === key), scene = map.current
    if (!item || !scene) return null
    const source = ((scene as unknown as Record<string, unknown>)[item.collection] as Row[] | undefined)?.find((x) => x._id === item.id) ?? {}
    // 属性照现在的样子（含以前改过的），「原件字段」照原件
    const raw = applyLegacyDoc(source, map.facesOf(scene._id).edit?.(item.collection, item.id))
    // 只在场景里、没有来源的图钉和绘图：改它自己那一条；墙、灯这些只看
    const w = map.sceneObject({ scene: scene._id, collection: item.collection, id: item.id }).write, mine = w.to === 'scene', secret = raw.hidden === true
    const at = centreOf(item), label = VIEW_CATEGORIES.find((c) => c.id === item.category)!.label
    const where = (): DetailRow[] => (w.to === 'none' && w.why ? [{ key: 'why', label: '不能改', value: w.why }] : !mine || !at ? [] : [{ key: 'at', label: item.shape.type === 'point' ? '位置' : '中心', value: u.xy(at), unit: u.unit.value, ...(map.readOnly ? { locked: RO_EDIT } : { start: u.xy(at), save: (v: string) => { const to = u.place(v, at); return typeof to === 'string' ? to : samePlace(to, at) ? undefined : change('已移动', () => map.editSceneDoc(collection, id, { x: Number(raw.x) + to.x - at.x, y: Number(raw.y) + to.y - at.y })) } }) }])
    return {
      key: item.key, holder: { kind: 'embedded', scene: scene._id, field: item.collection, id: item.id }, at, name: item.name, type: label,
      icon: item.shape.type === 'segment' ? 'line' : item.shape.type === 'point' ? 'point' : 'area', into: [],
      center: () => { if (at) map.focusOn(at) }, move: () => { if (at) map.placeParty(at) },
      ...(mine && !map.readOnly ? { rename: async (n: string) => { const bad = await change(`已改名「${n.trim()}」`, () => map.editSceneDoc(collection, id, { text: n.trim() })); if (bad) throw new Error(bad) } } : {}),
      ...(item.collection === 'walls' && !map.readOnly ? { edit: () => tools.editWall(item.id) } : {}),
      ...(item.collection === 'lights' && !map.readOnly ? { edit: () => tools.editLight(item.id) } : {}),
      menu: () => (mine ? [{ key: 'secret', label: secret ? '取消秘密' : '设为秘密', ...off() }, { key: 'delete', label: `删除「${item.name}」`, danger: true, sep: true, ...off() }] : []),
      act: (k) => { if (k === 'secret') tell(change(secret ? '已取消秘密' : '已设为秘密', () => map.editSceneDoc(collection, id, { hidden: !secret }))); else if (k === 'delete') void deleteAsking([{ kind: 'embedded', scene: scene._id, field: collection, id }], `删除「${item.name}」？`, (withNotes) => { tell(change('已删除', () => map.editSceneDoc(collection, id, null, { withNotes }))) }) },
      // 限知：原件位置、插件原文都不给（暗门会从「这是一扇 portal」里露出来）
      groups: () => [{ id: 'props', label: '属性', ...(item.collection === 'walls' || item.collection === 'lights' ? { edit: true } : {}), rows: [...where(), ...((item.collection === 'lights' && lightRows(item.id, unitOf((map.current as unknown as Row | undefined)?.grid))) || [...((item.collection === 'regions' && zoneRows(item.id)) || []), ...rowsOf(item, raw)])].filter((r) => map.local?.sight !== 'limited' || !r.key.startsWith('kept')) }, ...(map.local?.sight === 'limited' ? [] : [...original(source), ...plugins(raw)])],
    } satisfies ObjectModel
  })
}

/** 场景写的长度单位，中文显示；没写按官方默认的尺。 */
const unitOf = (grid: unknown): string => { const u = isRow(grid) && typeof grid.units === 'string' ? grid.units.trim() : ''; return !u || /^(ft|feet|foot|尺|英尺)\.?$/i.test(u) ? '尺' : /^(m|meters?|metres?|米)$/i.test(u) ? '米' : u }
const yes = (v: unknown): string => (typeof v === 'boolean' ? (v ? '是' : '否') : '')
const amount = (v: unknown, unit = ''): string => (typeof v === 'number' && Number.isFinite(v) ? `${v}${unit ? ` ${unit}` : ''}` : '')
const animationOf = (v: unknown): string => (isRow(v) && typeof v.type === 'string' && v.type ? [v.type, typeof v.speed === 'number' ? `速度 ${v.speed}` : '', typeof v.intensity === 'number' ? `强度 ${v.intensity}` : ''].filter(Boolean).join(' · ') : '')

function rowsOf(item: ViewItem, doc: Row): DetailRow[] {
  const map = useMapStore(), out: DetailRow[] = []
  // 限知下的暗门在详情里也只是一面普通墙
  const raw = item.collection === 'walls' ? asSeen(doc, map.local?.sight === 'limited') : doc
  const add = (k: string, label: string, value: string, note = ''): void => { if (value) out.push({ key: k, label, value, ...(note ? { note } : {}) }) }
  const unit = unitOf((map.current as unknown as Row | undefined)?.grid)
  const levels = Array.isArray(raw.levels) ? raw.levels : typeof raw.level === 'string' ? [raw.level] : []
  const names = (map.current?.levels ?? []) as Array<{ _id: string; name?: string }>
  add('level', '楼层', levels.length ? levels.map((l) => names.find((x) => x._id === l)?.name ?? '不存在的楼层').join('、') : '每层都有')
  if (item.collection === 'walls') {
    if (item.category === 'door' || item.category === 'secret') add('state', '状态', (item.doorState ?? raw.ds) === 1 ? '开着' : (item.doorState ?? raw.ds) === 2 ? '锁着' : '关着', '在地图上点门开关')
    for (const [k, label] of [['move', '移动'], ['sight', '视线'], ['light', '光'], ['sound', '声音']] as const) if (typeof raw[k] === 'number') add(k, `挡${label}`, BLOCK[raw[k] as number] ?? String(raw[k]))
    if (Number(raw.dir)) add('dir', '方向', raw.dir === 1 ? '单向（左）' : '单向（右）')
    const threshold = isRow(raw.threshold) ? raw.threshold : {}
    for (const [k, label] of [['light', '光'], ['sight', '视线'], ['sound', '声音']] as const) add(`threshold-${k}`, `${label}的距离阈值`, amount(threshold[k], unit))
    add('attenuation', '阈值处渐弱', yes(threshold.attenuation))
    const anim = isRow(raw.animation) ? raw.animation : {}
    add('door-image', '门扇图', typeof anim.texture === 'string' ? anim.texture : '')
    add('door-motion', '开门方式', typeof anim.type === 'string' ? anim.type : '')
  }
  if (item.collection === 'regions') {
    const by = regionCosts(raw), values = by ? [...new Set(Object.values(by).filter((v) => v !== 1))] : []
    if (values.length) add('difficult', '困难地形', `移动消耗 ×${values.join(' / ×')}`)
  }
  if (item.collection === 'lights' || item.collection === 'sounds') {
    const config = isRow(raw.config) ? raw.config : {}
    if (item.collection === 'lights') {
      add('state', '状态', item.off ? '关着，不发光' : '开着')
      add('bright', '亮光', `${Number(config.bright) || 0} ${unit}`)
      add('dim', '微光', `${Number(config.dim) || 0} ${unit}`)
      add('color', '颜色', typeof config.color === 'string' ? config.color : '')
      add('alpha', '颜色强度', amount(config.alpha))
      add('luminosity', '亮度', amount(config.luminosity))
      add('negative', '黑暗光', yes(config.negative))
      add('animation', '动画', animationOf(config.animation))
      add('walls', '受墙阻挡', yes(raw.walls))
      add('vision', '提供视野', yes(raw.vision))
      add('baked', '光已画在底图里', yes(map.level ? currentVersionOf(map.level as never)?.environment?.baked : undefined))
      if (typeof config.angle === 'number' && config.angle !== 360) add('angle', '角度', `${config.angle}°`)
    } else {
      add('path', '声音文件', typeof raw.path === 'string' ? raw.path : '', '这个阶段不播放')
      add('radius', '范围', `${Number(raw.radius) || 0} ${unit}`)
      add('volume', '音量', typeof raw.volume === 'number' ? `${Math.round(raw.volume * 100)}%` : '')
      add('easing', '随距离减弱', yes(raw.easing))
      add('walls', '受墙阻挡', yes(raw.walls))
    }
  }
  if (item.collection === 'tokens') {
    add('size', '大小', `${Number(raw.width) || 1}×${Number(raw.height) || 1} 格`)
    add('disposition', '态度', raw.disposition === 1 ? '友善' : raw.disposition === 0 ? '中立' : raw.disposition === -1 ? '敌对' : raw.disposition === -2 ? '秘密' : '')
    add('actor', '原生物', typeof raw.name === 'string' ? raw.name : '', '角色卡暂未接入')
    const art = isRow(raw.texture) && typeof raw.texture.src === 'string' ? raw.texture.src : ''
    add('image', '贴图', art, isFoundryIcon(art) ? FOUNDRY_ICON_NOTE : '')
    add('elevation', '高度', amount(raw.elevation, unit))
    const light = isRow(raw.light) ? raw.light : {}, sight = isRow(raw.sight) ? raw.sight : {}
    if (Number(light.bright) || Number(light.dim)) add('own-light', '自带光', `亮光 ${Number(light.bright) || 0} ${unit} · 微光 ${Number(light.dim) || 0} ${unit}${typeof light.color === 'string' ? ` · ${light.color}` : ''}`)
    if (typeof sight.enabled === 'boolean') add('sight', '视觉', sight.enabled ? `有${typeof sight.range === 'number' ? ` · ${sight.range} ${unit}` : ''}${typeof sight.visionMode === 'string' ? ` · ${sight.visionMode}` : ''}` : '关')
  }
  if (item.collection === 'regions') {
    const behaviors = Array.isArray(raw.behaviors) ? raw.behaviors.filter(isRow) : []
    for (const [i, b] of behaviors.entries()) {
      if (b.type === 'adjustDarknessLevel') continue // 明暗区另有能改的两项
      const system = isRow(b.system) ? b.system : {}, to = [...(Array.isArray(system.destinations) ? system.destinations : []), system.destination].filter((x): x is string => typeof x === 'string' && !!x)
      add(`behavior${i}`, '行为', String(b.name || BEHAVIOR_NAMES[String(b.type)] || b.type || ''), b.disabled === true ? '停用' : to.length ? `通往 ${to.map((u) => map.scenes.find((s) => u.includes(s._id))?.name ?? (u.startsWith('..') && !u.startsWith('...') ? '本图另一处' : '这张图还没导入')).join('、')}；棋子停在里面时点按钮过去` : b.type === 'changeLevel' ? '换层：棋子停在里面时点按钮' : b.type === 'modifyMovementCost' ? '走进去多花步数' : '这个阶段不运行')
    }
  }
  const own = isRow(raw.flags) && isRow((raw.flags as Row)[MAP_FLAG]) ? (raw.flags as Row)[MAP_FLAG] as Row : {}
  const kept = Array.isArray(own.kept) ? (own.kept as Array<{ file?: string; path?: string; value?: unknown; why?: string }>) : []
  for (const [i, k] of kept.entries()) add(`kept${i}`, k.value === undefined ? '来自原件' : '原件原值', k.value === undefined ? `${k.file ?? ''} · ${k.path ?? ''}` : `${k.path ?? ''} = ${JSON.stringify(k.value)}`, k.why ?? '')
  return out
}

/** 官方行为的中文叫法（作者自己起了名字的照作者的）。 */
const BEHAVIOR_NAMES: Record<string, string> = { changeLevel: '换层', teleportToken: '传送' }

/** 原件里这件东西的全部字段，原样可查（插件的另列一组）。 */
function original(raw: Row): Array<{ id: string; label: string; rows: DetailRow[] }> {
  const rows = Object.entries(raw).filter(([k]) => k !== '_id' && k !== 'flags').map(([k, v]): DetailRow => ({ key: `raw-${k}`, label: k, raw: true as const, value: typeof v === 'string' ? v : JSON.stringify(v) }))
  return rows.length ? [{ id: 'original', label: '原件字段', rows }] : []
}

/** 插件带的数据：原样存着、列得出、写明不运行。 */
function plugins(raw: Row): Array<{ id: string; label: string; rows: DetailRow[] }> {
  const flags = isRow(raw.flags) ? Object.entries(raw.flags).filter(([k]) => k !== MAP_FLAG) : []
  if (!flags.length) return []
  return [{ id: 'plugins', label: '插件带的数据', rows: flags.map(([k, v]) => ({ key: k, label: k, raw: true as const, value: JSON.stringify(v), note: '原样存着，这个阶段不运行' })) }]
}
