// 标注的一块画布（单元 3C §4）：墙线、门标、灯标、声音、区域、导入的图钉、画在光影上面的绘图。画什么、画不画线和门标只读 sceneView。
//   墙线型照搬 Atlas（vendor/atlas-walls），线宽、虚线、点距按屏幕像素，任何缩放下一样。
import type { ViewItem } from '../../../core/map/scene-view'
import { doorBadgeSize } from '../../../core/map/scene-view'
import { WALL_COLOR, wallPaint } from './wall-paint'
import { DOOR_GLYPH_PATHS } from '../../../core/map/vendor/atlas-walls/doorGlyphs'
import { LIGHT_MARKER_GLYPH_SIZE, LIGHT_MARKER_RADIUS, lightColorNumber, readableTint } from '../../../core/map/vendor/atlas-lights/lightMarker'
import { mapMarkerScale } from '../../../core/map/vendor/atlas-lights/mapMarkerScale'
import { LIGHT_GLYPH_PATHS } from '../../../core/map/vendor/atlas-lights/lightGlyphs'
import { paintLayer, Z, type Stage } from './stage'
import { paintDrawing } from './drawing-paint'
import type { IconImages } from './icon-images'
import { inWorld } from './world-layer'
import { isFoundryIcon } from '../../../core/assets/builtin/foundry-icons'
import { fitText } from './object-images'
import type { ObjectLayer } from './object-layer'
import { ICONS } from '../../kit/icons'

const COLOR = { ...WALL_COLOR, sound: '#6fbf8f', region: '#7fa7d9', pin: '#c9574b' } as const
/** 灯标圆牌底色（主题由本插件给）。 */
const BADGE_BG = 0x262626

// 下到上：区域、绘图、墙线（整层一起画）、门标、灯声、图钉
const RANK: Record<string, number> = { region: 0, drawing: 1, wall: 2, window: 3, secret: 3, door: 4, sound: 5, light: 6, pin: 7 }
const rank = (i: ViewItem): number => RANK[i.category] ?? 2

export function marksLayer(stage: Stage, icons: Pick<IconImages, 'canvas'>): ObjectLayer {
  let items: readonly ViewItem[] = [], selected: string | null = null, walls = wallPaint([])
  const glyphs = { closed: new Path2D(DOOR_GLYPH_PATHS.closed), open: new Path2D(DOOR_GLYPH_PATHS.open), locked: new Path2D(/ d="([^"]+)"/.exec(ICONS.lock!)![1]!) }
  const bulbs = { custom: new Path2D(LIGHT_GLYPH_PATHS.custom), darkness: new Path2D(LIGHT_GLYPH_PATHS.darkness) }
  /** 要画的，已经排好先后：数据变了才重排，平移缩放不重排。 */
  let ordered: readonly ViewItem[] = []
  const layer = paintLayer('mn-objects', Z.marks, (ctx, s) => {
    const at = (x: number, y: number): [number, number] => [s.ox + x * s.k, s.oy + y * s.k]
    const disc = (x: number, y: number, r: number, fill: string): void => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.stroke() }
    const range = (x: number, y: number, r: number, color: string): void => { if (!(r > 0)) return; ctx.beginPath(); ctx.arc(x, y, r * s.k, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([]) }
    let drawn = false
    for (const i of ordered) {
      if (!drawn && rank(i) >= 2) { drawn = true; walls(ctx, at, selected) }
      const picked = i.key === selected
      ctx.globalAlpha = i.secret ? 0.55 : 1
      if (i.drawing) paintDrawing(ctx, i, s.k, at, picked)
      else if (i.shape.type === 'segment') {
        const a = at(i.shape.c[0], i.shape.c[1]), b = at(i.shape.c[2], i.shape.c[3])
        if (i.badge) {
          // 门标：有没有门扇图、门多短都画；大小跟地图走（doorBadgeSize），图案占的比例照灯标
          const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, r = doorBadgeSize(i.badge, s.k) / 2, size = (r * LIGHT_MARKER_GLYPH_SIZE) / LIGHT_MARKER_RADIUS
          disc(x, y, r, i.category === 'secret' ? COLOR.secret : COLOR.door)
          if (picked) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke() }
          const locked = i.doorState === 2, grid = locked ? 256 : 512
          ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / grid, size / grid); ctx.fillStyle = '#1b1b1b'; ctx.fill(locked ? glyphs.locked : i.doorState === 1 ? glyphs.open : glyphs.closed); ctx.restore()
        }
      } else if (i.shape.type === 'point') {
        const [x, y] = at(i.shape.x, i.shape.y)
        if (i.category === 'pin') {
          // 来源带来的图钉：有图标画图标（和地点图标同一套），没有画圆点
          const look = i.look ?? (i.art && isFoundryIcon(i.art.src) ? { icon: { src: i.art.src, tint: !!i.art.tint }, px: Math.max(16, (i.art.size ?? 40) * s.k), color: i.art.tint ?? '' } : null), face = look ? icons.canvas(look.icon, i.look ? look.px : Math.min(256, Math.ceil(look.px / 32) * 32), look.color) : null, half = face && look ? look.px / 2 : 8
          if (face) ctx.drawImage(face, x - half, y - half, half * 2, half * 2); else disc(x, y, half, COLOR.pin)
          if (picked) { ctx.beginPath(); ctx.arc(x, y, half + 4, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke() }
        } else if (i.category === 'light' || i.category === 'sound') {
          const color = i.category === 'light' ? i.color ?? '#ffd27a' : COLOR.sound
          if (i.category === 'sound') disc(x, y, picked ? 9 : 7, i.off ? 'rgba(90,90,90,.8)' : color)
          else {
            // 灯标照 Atlas：深色圆牌上画灯泡（黑暗光画月牙），颜色按对比度提亮；关着的灯圈淡、图暗
            const scale = mapMarkerScale(s.k) * s.k, r = LIGHT_MARKER_RADIUS * scale, size = LIGHT_MARKER_GLYPH_SIZE * scale
            const tint = `#${readableTint(lightColorNumber(i.color ?? ''), BADGE_BG).toString(16).padStart(6, '0')}`
            disc(x, y, r, `#${BADGE_BG.toString(16).padStart(6, '0')}`)
            const ring = ctx.globalAlpha
            ctx.globalAlpha = ring * (i.off ? 0.3 : 0.9); ctx.lineWidth = picked ? 3 : 1.5; ctx.strokeStyle = tint; ctx.stroke()
            ctx.globalAlpha = ring * (i.off ? 0.4 : 1)
            ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 512, size / 512); ctx.fillStyle = i.off ? '#9a9a9a' : tint; ctx.fill(i.dark ? bulbs.darkness : bulbs.custom); ctx.restore()
            ctx.globalAlpha = ring
          }
          if (picked) range(x, y, i.radius ?? 0, color)
        }
      } else if (i.shape.type === 'area') {
        const path = new Path2D()
        for (const ring of i.shape.polygons.flat()) { ring.forEach(([x, y], n) => path[n ? 'lineTo' : 'moveTo'](...at(x, y))); path.closePath() }
        const color = i.color ?? COLOR.region, outer = i.shape.polygons.flatMap((p) => p[0] ?? [])
        ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = color; ctx.fill(path, 'evenodd'); ctx.restore()
        ctx.lineWidth = picked ? 3 : 1.5; ctx.strokeStyle = color; ctx.stroke(path)
        if (i.label && outer.length) {
          // 名字写在区域正中，宽不过区域
          const xs = outer.map((p) => p[0]), ys = outer.map((p) => p[1]), [x, y] = at((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2)
          ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          const text = fitText(ctx, i.label, (Math.max(...xs) - Math.min(...xs)) * s.k - 8)
          if (text) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(text, x, y); ctx.fillStyle = '#fff'; ctx.fillText(text, x, y) }
        }
      }
    }
    ctx.globalAlpha = 1
  })
  stage.map.addLayer(layer)
  return {
    draw(next, pick) {
      if (next !== items) { walls = wallPaint(next); ordered = next.filter((x) => x.shape.type === 'segment' || !inWorld(x)).sort((a, b) => rank(a) - rank(b)) }
      items = next; selected = pick; layer.changed()
    },
    destroy() { stage.map.removeLayer(layer) },
  }
}
