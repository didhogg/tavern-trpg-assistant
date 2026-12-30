// 旧版 Foundry 场景 → 当前写法（单元 3 · B2，执行规划 §6）。纯函数，只按字段认新旧，不看清单写的版本号。
//   只补出新字段，旧字段原样留着：官方类清洗时它们装不下，自动记进对象的 kept。原地改了值的，在这里记 kept。
//   缺的不猜；新写法一个字不动。换算发生在官方类补默认值以前。
import { attachKept, type Loss } from '../vtt-kept'
import { MAP_FLAG } from '../data'
import { templateName, type TemplateShape } from '../objects'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null)
/** 只带写过的字段。 */
const written = (o: Record<string, unknown>): Row => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))
/** 旧场景只有一层时的编号 = 官方自己的默认层号：每次一样，早先版本导进来的图里也是它，再导和覆盖对得上。 */
export const ONLY_FLOOR = 'defaultLevel0000'
/** 旧楼层表分出几层时的编号：从原场景号算出（16 位），每次一样。 */
export const floorId = (scene: string, n = 0): string => `lv${n}${scene}`.replace(/[^A-Za-z0-9]/g, '').slice(0, 16).padEnd(16, '0')

/** 记一处原地改掉的值。owner 空 = 场景自己。 */
type Note = (owner: Loss['owner'], path: string, value: unknown, why: string) => void
const own = (collection: string, x: Row): Loss['owner'] => (typeof x._id === 'string' ? [[collection, x._id]] : [])

/** v0.8 的阻挡值：0 无、1 普通、2 有限 → 0 / 20 / 10（foundry-vtt-types v0.8.9、v9 的 constants）。 */
const SENSE: Record<number, number> = { 0: 0, 1: 20, 2: 10 }
function wall(w: Row, note: Note): Row {
  if (!('sense' in w)) return w
  const at = own('walls', w), sense = SENSE[Number(w.sense)] ?? 20, sound = w.sound === undefined ? 20 : SENSE[Number(w.sound)] ?? 20
  // 移动阻挡只有无 / 普通；旧墙没写就是普通
  const move = w.move !== undefined && Number(w.move) === 0 ? 0 : 20
  for (const [k, v] of [['sound', sound], ['move', move]] as const) if (w[k] !== undefined && w[k] !== v) note(at, `walls.${String(w._id)}.${k}`, w[k], '旧版阻挡值换成现在的')
  return { ...w, sight: sense, light: sense, sound, move }
}

function light(l: Row, oldScene: boolean, note: Note): Row {
  const at = own('lights', l)
  if (isRow(l.config)) {
    if (!oldScene || l.config.angle !== 0) return l
    note(at, `lights.${String(l._id)}.config.angle`, 0, '原件写的是 0（旧版里 0 = 四周都照）')
    return { ...l, config: { ...l.config, angle: 360 } }
  }
  const angle = num(l.angle)
  if (angle === 0) note(at, `lights.${String(l._id)}.config.angle`, 0, '原件写的是 0（旧版里 0 = 四周都照）')
  return { ...l, config: written({ angle: angle === 0 ? 360 : angle ?? undefined, dim: l.dim, bright: l.bright, color: l.tintColor, alpha: l.tintAlpha, animation: l.lightAnimation, darkness: l.darkness }) }
}

/** img / icon → texture。extra = 这类对象另外并进贴图的几项。 */
function textured(x: Row, from: 'img' | 'icon', extra: Row = {}): Row {
  const src = x[from]
  if (typeof src !== 'string' || !src || (isRow(x.texture) && x.texture.src)) return x
  return { ...x, texture: { ...(isRow(x.texture) ? x.texture : {}), src, ...written(extra) } }
}
function token(t: Row): Row {
  const scale = num(t.scale)
  return textured(t, 'img', { tint: t.tint || undefined, scaleX: scale !== null || t.mirrorX ? (scale ?? 1) * (t.mirrorX ? -1 : 1) : undefined, scaleY: scale !== null || t.mirrorY ? (scale ?? 1) * (t.mirrorY ? -1 : 1) : undefined })
}
const pin = (n: Row): Row => textured(n, 'icon', { tint: n.iconTint || undefined })

/** 旧图块：x y 是左上角、绕中心转。没转的锚点记 0、位置不动（镜像的也一样，对过作者用官方工具升的同一批图）；转过的 x y 换成中心点、锚点 0.5。 */
function tile(t: Row, note: Note): Row {
  const x = textured(t, 'img', { tint: t.tint || undefined })
  const tex = isRow(x.texture) ? x.texture : {}
  const at = own('tiles', t), plain = !num(t.rotation)
  const sort = t.sort === undefined && t.z !== undefined ? { sort: t.z } : {}
  if (plain) {
    if (tex.anchorX === 0.5 || tex.anchorY === 0.5) note(at, `tiles.${String(t._id)}.texture.anchor`, { anchorX: tex.anchorX, anchorY: tex.anchorY }, '旧版的 x y 是左上角，锚点改记 0')
    return { ...x, ...sort, texture: { ...tex, anchorX: 0, anchorY: 0 } }
  }
  const px = num(t.x), py = num(t.y), w = num(t.width), h = num(t.height)
  if (px === null || py === null || w === null || h === null) return x
  note(at, `tiles.${String(t._id)}.position`, { x: t.x, y: t.y }, '旧版的 x y 是左上角，换成中心点')
  return { ...x, ...sort, x: Math.round(px + w / 2), y: Math.round(py + h / 2), texture: { ...tex, anchorX: 0.5, anchorY: 0.5 } }
}

/** 绘图：类型和大小写在外层 → shape。手绘（f）就是折线加平滑；纯文字（t）现在是带文字的矩形。原类型还在 type 字段里。 */
function drawing(d: Row): Row {
  if (isRow(d.shape) || typeof d.type !== 'string') return d
  const points = Array.isArray(d.points) ? d.points.flatMap((p) => (Array.isArray(p) ? p.slice(0, 2) : [p])) : []
  return { ...d, shape: written({ type: d.type === 'f' ? 'p' : d.type === 't' ? 'r' : d.type, width: d.width, height: d.height, radius: null, points }) }
}

/** 扁平网格（gridType、grid = 像素数…）→ grid 对象。 */
function grid(s: Row, note: Note): Row {
  if (isRow(s.grid) || (s.gridType === undefined && typeof s.grid !== 'number')) return s
  if (s.grid !== undefined) note([], 'grid', s.grid, '旧版网格写法')
  return { ...s, grid: written({ type: s.gridType ?? 1, size: s.grid, distance: s.gridDistance, units: s.gridUnits, color: s.gridColor ?? undefined, alpha: s.gridAlpha }) }
}

/** 场景上的明暗、迷雾写法 → environment / fog。 */
function ambience(s: Row): Row {
  let out = s
  if (s.environment === undefined && (s.darkness !== undefined || s.globalLight !== undefined || s.globalLightThreshold !== undefined)) {
    const max = num(s.globalLightThreshold)
    out = { ...out, environment: written({ darknessLevel: s.darkness, globalLight: s.globalLight === undefined && max === null ? undefined : written({ enabled: s.globalLight, darkness: max === null ? undefined : { min: 0, max } }) }) }
  }
  if (s.fog === undefined && (s.fogExploration !== undefined || s.fogReset !== undefined)) out = { ...out, fog: written({ exploration: s.fogExploration, reset: s.fogReset ?? undefined }) }
  // 探索开关现在是 fog.mode：关 = 0，开 = 各记各的（1）
  if (isRow(out.fog) && typeof out.fog.exploration === 'boolean' && out.fog.mode === undefined) out = { ...out, fog: { ...out.fog, mode: out.fog.exploration ? 1 : 0 } }
  return out
}

// ───────── 楼层 ─────────
interface Band { name: string; bottom: number; top: number }
/** 高度段和楼层：有限区间以正长度相交算跨层；点高度在交界上归上层。 */
function floorsOf(bands: readonly Band[], bottom: number | null, top: number | null): number[] {
  if (bottom === null && top === null) return []
  const lo = bottom ?? -Infinity, hi = top ?? Infinity
  const hit = bands.flatMap((b, i) => (lo === hi ? (lo >= b.bottom && lo <= b.top ? [i] : []) : Math.min(hi, b.top) - Math.max(lo, b.bottom) > 0 ? [i] : []))
  return lo === hi && hit.length > 1 ? [hit.reduce((a, b) => (bands[b]!.bottom > bands[a]!.bottom ? b : a))] : hit
}
const flag = (x: Row, mod: string): Row => { const f = isRow(x.flags) ? x.flags[mod] : undefined; return isRow(f) ? f : {} }
/** 一件东西写明的高度范围（墙高插件、Levels、官方 elevation）。 */
function range(collection: string, x: Row): [number | null, number | null] {
  if (collection === 'walls') { const h = flag(x, 'wall-height'); return [num(h.bottom), num(h.top)] }
  const lv = flag(x, 'levels'), at = num(x.elevation), lo = num(lv.rangeBottom) ?? at, hi = num(lv.rangeTop) ?? (collection === 'tokens' || collection === 'notes' ? lo : null)
  return [lo, hi]
}
/** Levels 插件的楼层表 [[下, 上, 名字]]。读不成数、上下相等的行作废；表坏了且墙的高度分得出两段以上，按墙分。 */
function bandsOf(s: Row, problems: string[]): Band[] | null {
  const table = flag(s, 'levels').sceneLevels
  if (!Array.isArray(table) || !table.length) return null
  const good = table.flatMap((r): Band[] => {
    if (!Array.isArray(r)) return []
    const bottom = num(r[0]), top = num(r[1])
    return bottom === null || top === null || bottom === top ? [] : [{ name: typeof r[2] === 'string' ? r[2] : '', bottom: Math.min(bottom, top), top: Math.max(bottom, top) }]
  })
  if (good.length) return good
  const heights = new Map(rows(s.walls).flatMap((w) => { const [a, b] = range('walls', w); return a === null || b === null || a >= b ? [] : [[`${a}|${b}`, { name: '', bottom: a, top: b }] as const] }))
  const by = [...heights.values()].sort((a, b) => a.bottom - b.bottom)
  if (by.length >= 2 && by.every((b, i) => !i || b.bottom >= by[i - 1]!.top)) { problems.push(`「${String(s.name ?? '')}」楼层表读不出，按墙的高度分`); return by }
  problems.push(`「${String(s.name ?? '')}」楼层表读不出，没有分层`)
  return null
}

const COLLECTIONS = ['walls', 'lights', 'tiles', 'tokens', 'notes', 'drawings', 'sounds'] as const

/** 没有 levels 的场景：底图、前景、雾图收进楼层；有旧 Levels 楼层表的分成几层，对象按高度归层。 */
function levels(s: Row, problems: string[]): Row {
  const id = typeof s._id === 'string' ? s._id : ''
  const bg = isRow(s.background) ? s.background : {}, src = bg.src ?? s.img
  const picture = written({ src: src ?? undefined, color: s.backgroundColor ?? undefined, tint: bg.tint ?? undefined, alphaThreshold: bg.alphaThreshold })
  const textures = written({ anchorX: bg.anchorX, anchorY: bg.anchorY, fit: bg.fit, scaleX: bg.scaleX, scaleY: bg.scaleY, rotation: bg.rotation })
  const fog = isRow(s.fog) ? s.fog.overlay ?? s.fog.src : undefined
  const dress = written({ background: Object.keys(picture).length ? picture : undefined, textures: Object.keys(textures).length ? textures : undefined, foreground: typeof s.foreground === 'string' && s.foreground ? { src: s.foreground } : undefined, fog: typeof fog === 'string' && fog ? { src: fog } : undefined })
  // 照官方：底图偏移是场景根上的 shiftX / shiftY（原件自己写了的不动）
  const shift = written({ shiftX: 'shiftX' in s ? undefined : bg.offsetX, shiftY: 'shiftY' in s ? undefined : bg.offsetY })
  const bands = bandsOf(s, problems), top = num(s.foregroundElevation)
  if (!bands) return { ...s, ...shift, levels: [{ _id: ONLY_FLOOR, name: '一层', sort: 0, ...dress, ...(top ? { elevation: { top } } : {}) }] }
  // 场景自己的底图归写明的那个高度所在的层；没写就归最接近地面的一层
  const said = num(flag(s, 'levels').backgroundElevation), ground = said ?? 0
  // 写了高度却不在任何一层里：归最近的一层，一样近取低的
  const away = (i: number): number => Math.max(bands[i]!.bottom - ground, ground - bands[i]!.top, 0)
  const nearest = [...bands.keys()].sort((a, b) => away(a) - away(b) || bands[a]!.bottom - bands[b]!.bottom)[0]!
  const home = floorsOf(bands, ground, ground)[0] ?? (said === null ? 0 : nearest)
  const floors = bands.map((b, i) => ({ _id: floorId(id, i), name: b.name.trim() || `第 ${i + 1} 层`, sort: i, elevation: { bottom: b.bottom, top: b.top }, ...(i === home ? dress : {}) }))
  const out: Row = { ...s, ...shift, levels: floors }
  for (const c of COLLECTIONS) {
    if (!Array.isArray(s[c])) continue
    out[c] = (s[c] as unknown[]).map((x) => {
      if (!isRow(x) || Array.isArray(x.levels)) return x
      let on = floorsOf(bands, ...range(c, x))
      if (c === 'tokens') on = on.slice(-1)
      return c === 'tokens' ? (on.length ? { ...x, level: floors[on[0]!]!._id } : x) : on.length ? { ...x, levels: on.map((i) => floors[i]!._id) } : x
    })
  }
  return out
}

const ENGLISH_TEMPLATE_NAMES = /^(circle|cone|rectangle|line)\s+template(?:\s*\[[^\]]*\])?$/i
const isCoreTemplate = (r: Row): boolean => isRow(r.flags) && isRow(r.flags.core) && r.flags.core.MeasuredTemplate === true
const isMarkedTemplate = (r: Row): boolean => isRow(r.flags) && isRow(r.flags[MAP_FLAG]) && (r.flags[MAP_FLAG] as Row).template === true
const templateKindOfShape = (s: unknown): TemplateShape['type'] | null => {
  const t = isRow(s) ? s.type : null
  return t === 'circle' || t === 'cone' || t === 'rectangle' || t === 'line' ? t : null
}
/** 照官方 BaseRegion._migrateMeasuredTemplateData（foundry.mjs:25209）把旧版 scene.templates[] 换成 regions[]；不搬 ownership 和作者名。 */
function migrateLegacyTemplate(t: Row, gridInfo: { size: number; distance: number }, note: Note): Row {
  const kind = t.t === 'cone' || t.t === 'rect' || t.t === 'ray' ? t.t : 'circle'
  const x = Math.round(num(t.x) ?? 0), y = Math.round(num(t.y) ?? 0)
  const elevation = num(t.elevation) ?? 0
  const distance = Math.abs(num(t.distance) ?? 0)
  const direction = (((num(t.direction) ?? 0) % 360) + 360) % 360
  const angle = Math.max(0, Math.min(360, t.angle === null ? 90 : num(t.angle) ?? 0))
  const width = Math.abs(num(t.width) ?? 0)
  const fillColor = typeof t.fillColor === 'string' && t.fillColor ? t.fillColor : '#ff0000'
  const pxPerDist = gridInfo.distance > 0 ? gridInfo.size / gridInfo.distance : 20
  let shape: Record<string, unknown>
  if (kind === 'circle') {
    shape = { type: 'circle', x, y, radius: distance * pxPerDist, gridBased: false }
  } else if (kind === 'cone') {
    shape = { type: 'cone', x, y, radius: distance * pxPerDist, angle, rotation: direction, curvature: 'round', gridBased: false }
  } else if (kind === 'rect') {
    const rad = (direction * Math.PI) / 180
    let w = Math.abs(Math.cos(rad) * distance * pxPerDist)
    let h = Math.abs(Math.sin(rad) * distance * pxPerDist)
    const rotation = Math.floor(direction / 90) * 90
    if (rotation === 90 || rotation === 270) [w, h] = [h, w]
    shape = { type: 'rectangle', x, y, width: w, height: h, anchorX: 0, anchorY: 0, rotation, gridBased: false }
  } else {
    shape = { type: 'line', x, y, length: distance * pxPerDist, width: width * pxPerDist, rotation: direction, gridBased: false }
  }
  const shapeType = shape.type as TemplateShape['type']
  const origFlags = isRow(t.flags) ? structuredClone(t.flags) : {}
  const origCore = isRow(origFlags.core) ? origFlags.core : {}
  const origMine = isRow(origFlags[MAP_FLAG]) ? origFlags[MAP_FLAG] as Row : {}
  const id = typeof t._id === 'string' && t._id ? t._id : ''
  note([], `templates.${id || kind}`, t, '旧版范围模板换成区域')
  return {
    _id: t._id ?? null,
    name: templateName(shapeType),
    color: fillColor,
    shapes: [shape],
    elevation: { bottom: elevation, top: null },
    levels: [],
    restriction: { enabled: false, type: 'move', priority: 0 },
    attachment: { token: null },
    behaviors: [],
    visibility: t.hidden ? 3 : 2, // REGION_VISIBILITY.OBSERVER / ALWAYS
    highlightMode: 'coverage',
    displayMeasurements: true,
    hidden: false,
    locked: false,
    flags: { ...origFlags, core: { ...origCore, MeasuredTemplate: true }, [MAP_FLAG]: { ...origMine, template: true } },
  }
}
/** v14 导入的 region 若带 flags.core.MeasuredTemplate === true：补上本插件 template 标记，官方英文模板名换成中文。 */
function markV14Template(r: Row, note: Note): Row {
  if (!isCoreTemplate(r)) return r
  const kind = Array.isArray(r.shapes) ? templateKindOfShape(r.shapes[0]) : null
  const needFlag = !isMarkedTemplate(r)
  const rawName = typeof r.name === 'string' ? r.name.trim() : ''
  const needName = !!kind && (!rawName || ENGLISH_TEMPLATE_NAMES.test(rawName))
  if (!needFlag && !needName) return r
  const at = own('regions', r)
  if (needName) note(at, `regions.${String(r._id)}.name`, r.name, '官方英文模板名换成中文')
  const flags = isRow(r.flags) ? r.flags : {}, mine = isRow(flags[MAP_FLAG]) ? flags[MAP_FLAG] as Row : {}
  return {
    ...r,
    ...(needName && kind ? { name: templateName(kind) } : {}),
    ...(needFlag ? { flags: { ...flags, [MAP_FLAG]: { ...mine, template: true } } } : {}),
  }
}
/** 把场景里旧版 templates[] 并进 regions[]（已有同 _id 的跳过，保证幂等）。 */
function templates(s: Row, note: Note): Row {
  const legacy = rows(s.templates)
  if (!legacy.length) return s
  const g = isRow(s.grid) ? s.grid : {}
  const gridInfo = { size: num(g.size) ?? 100, distance: num(g.distance) || 5 }
  const current = Array.isArray(s.regions) ? [...s.regions] : []
  const have = new Set(current.filter(isRow).map((r) => String(r._id ?? '')))
  let added = false
  for (const t of legacy) {
    const id = typeof t._id === 'string' ? t._id : ''
    if (id && have.has(id)) continue
    current.push(migrateLegacyTemplate(t, gridInfo, note))
    if (id) have.add(id)
    added = true
  }
  return added ? { ...s, regions: current } : s
}

/** 一张场景换成当前写法。交回换好的场景和要告诉用户的话；新写法原样交回（同一个对象）。 */
export function toCurrentScene(raw: Row): { scene: Row; problems: string[] } {
  const losses: Loss[] = [], problems: string[] = []
  const note: Note = (owner, path, value, why) => { losses.push({ owner, path, value, why }) }
  // 没有 levels 这个字段 = v13 及以前
  const early = !('levels' in raw), oldLight = raw.img !== undefined || raw.gridType !== undefined
  let out = raw
  const each = (key: string, fn: (x: Row) => Row): void => {
    if (!Array.isArray(out[key])) return
    let changed = false
    const next = (out[key] as unknown[]).map((x) => { if (!isRow(x)) return x; const y = fn(x); changed ||= y !== x; return y })
    if (changed) out = { ...out, [key]: next }
  }
  out = grid(out, note)
  out = ambience(out)
  each('walls', (w) => wall(w, note))
  each('lights', (l) => light(l, oldLight, note))
  each('tokens', token)
  each('notes', pin)
  each('drawings', drawing)
  each('regions', (r) => markV14Template(r, note))
  out = templates(out, note)
  if (early) { each('tiles', (t) => tile(t, note)); out = levels(out, problems) }
  return { scene: losses.length ? attachKept(out, losses) : out, problems }
}
