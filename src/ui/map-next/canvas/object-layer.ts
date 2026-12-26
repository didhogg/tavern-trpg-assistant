// 场景物件（单元 3A）：墙、门、窗、暗门、灯标、声音、棋子、绘图、区域、头顶楼层。画什么只读 sceneView 的结果（core/map/scene-view.ts）。
//   墙线型照搬 Atlas（vendor/atlas-walls），线宽、虚线、点距按屏幕像素，任何缩放下一样。图块和图钉另有图层。
import type { ViewItem } from '../../../core/map/scene-view'
import { CASING, DOT_RADIUS, HOLLOW, kindDots, kindStrokes, WIDTH, type Blocks } from '../../../core/map/vendor/atlas-walls/wallKindLook'
import { DOOR_GLYPH_PATHS } from '../../../core/map/vendor/atlas-walls/doorGlyphs'
import { LIGHT_MARKER_GLYPH_SIZE, LIGHT_MARKER_RADIUS, lightColorNumber, readableTint } from '../../../core/map/vendor/atlas-lights/lightMarker'
import { mapMarkerScale } from '../../../core/map/vendor/atlas-lights/mapMarkerScale'
import { LIGHT_GLYPH_PATHS } from '../../../core/map/vendor/atlas-lights/lightGlyphs'
import { paintLayer, Z, type Stage } from './stage'
import { paintDrawing } from './drawing-paint'
import type { IconImages } from './icon-images'

const COLOR = { wall: '#e8e2d0', window: '#7fc4e8', door: '#d9a441', secret: '#b783d6', sound: '#6fbf8f', region: '#7fa7d9', token: '#c9574b' } as const
const BADGE = 22
/** 灯标圆牌底色（主题由本插件给）。 */
const BADGE_BG = 0x262626

export interface ObjectLayer { draw(items: readonly ViewItem[], selected: string | null): void; destroy(): void }

export function objectLayer(stage: Stage, o: { resolve: (src: string) => Promise<string | null>; icons: Pick<IconImages, 'canvas'> }): ObjectLayer {
  let items: readonly ViewItem[] = [], selected: string | null = null
  const glyphs = { closed: new Path2D(DOOR_GLYPH_PATHS.closed), open: new Path2D(DOOR_GLYPH_PATHS.open) }
  // 贴图只取一次；取到了重画，取不到就一直画占位
  const images = new Map<string, HTMLImageElement | null>()
  const image = (src: string): HTMLImageElement | null => {
    if (!images.has(src)) {
      images.set(src, null)
      void o.resolve(src).then((url) => { if (!url) return; const img = new Image(); img.onload = () => { images.set(src, img); layer.changed() }; img.src = url }).catch(() => undefined)
    }
    return images.get(src) ?? null
  }
  const bulbs = { custom: new Path2D(LIGHT_GLYPH_PATHS.custom), darkness: new Path2D(LIGHT_GLYPH_PATHS.darkness) }
  const layer = paintLayer('mn-objects', Z.tiles + 50, (ctx, s) => {
    const at = (x: number, y: number): [number, number] => [s.ox + x * s.k, s.oy + y * s.k]
    const line = (a: [number, number], b: [number, number], color: string, blocks: Blocks, limited: boolean, hollow: boolean): void => {
      const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy)
      if (!(length > 0)) return
      const on = (d: number): [number, number] => [a[0] + (dx / length) * d, a[1] + (dy / length) * d]
      if (limited) {
        const dots = kindDots(length, 1, blocks)
        for (const [r, fill] of [[DOT_RADIUS + CASING, 'rgba(0,0,0,.55)'], [DOT_RADIUS, color]] as const) { ctx.beginPath(); for (const d of dots) { const [x, y] = on(d); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2) } ctx.fillStyle = fill; ctx.fill() }
        return
      }
      const path = (): void => { ctx.beginPath(); for (const [from, to] of kindStrokes(length, 1, blocks)) { ctx.moveTo(...on(from)); ctx.lineTo(...on(to)) } }
      ctx.lineCap = 'round'
      path(); ctx.lineWidth = WIDTH + 2 * CASING; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke()
      path(); ctx.lineWidth = WIDTH; ctx.strokeStyle = color; ctx.stroke()
      if (hollow) { path(); ctx.lineWidth = WIDTH * HOLLOW; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.stroke() }
    }
    const disc = (x: number, y: number, r: number, fill: string): void => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.stroke() }
    const range = (x: number, y: number, r: number, color: string): void => { if (!(r > 0)) return; ctx.beginPath(); ctx.arc(x, y, r * s.k, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([]) }
    const boxed = (x: number, y: number, w: number, h: number, rotation: number, run: () => void): void => {
      const [cx, cy] = at(x + w / 2, y + h / 2)
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((rotation * Math.PI) / 180); run(); ctx.restore()
    }
    // 下到上：区域、绘图、墙、门、灯声、棋子
    const rank = (i: ViewItem): number => ({ region: 0, drawing: 1, wall: 2, window: 3, secret: 3, door: 4, sound: 5, light: 6, token: 7, pin: 8 } as Record<string, number>)[i.category] ?? 2
    for (const i of [...items].sort((a, b) => rank(a) - rank(b))) {
      const picked = i.key === selected
      ctx.globalAlpha = i.secret ? 0.55 : 1
      if (i.drawing) paintDrawing(ctx, i, s.k, at, picked)
      else if (i.shape.type === 'segment') {
        const a = at(i.shape.c[0], i.shape.c[1]), b = at(i.shape.c[2], i.shape.c[3])
        if (picked) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineWidth = WIDTH + 8; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke() }
        const color = i.category === 'door' ? COLOR.door : i.category === 'secret' ? COLOR.secret : i.category === 'window' ? COLOR.window : COLOR.wall
        line(a, b, color, i.category === 'window' ? 'movement' : i.category === 'secret' || i.kind === 'oneway' ? 'sight' : undefined, i.kind === 'terrain', i.category === 'secret')
        // 门扇图沿墙段摆：长度 = 墙段长，厚度按原图比例；推拉门开着滑出去，平开门开着绕起点转 90 度
        const art = i.art, leaf = art ? image(art.src) : null, long = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (art?.door && leaf) {
          const d = art.door, wide = (long * leaf.naturalHeight) / leaf.naturalWidth
          ctx.save(); ctx.translate(...a); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]))
          if (d.open && (d.type === 'slide' || d.type === 'ascend' || d.type === 'descend')) ctx.translate(long * d.direction, 0)
          else if (d.open) ctx.rotate((d.direction * Math.PI) / 2)
          if (d.flip) ctx.scale(1, -1)
          ctx.drawImage(leaf, 0, -wide / 2, long, wide); ctx.restore()
        }
        if (i.category === 'door' && long >= BADGE && !leaf) {
          const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2
          disc(x, y, BADGE / 2, COLOR.door)
          ctx.save(); ctx.translate(x - BADGE * 0.36, y - BADGE * 0.36); ctx.scale((BADGE * 0.72) / 512, (BADGE * 0.72) / 512); ctx.fillStyle = '#1b1b1b'; ctx.fill(art?.door?.open ? glyphs.open : glyphs.closed); ctx.restore()
        }
      } else if (i.shape.type === 'point') {
        const [x, y] = at(i.shape.x, i.shape.y)
        if (i.category === 'pin') {
          // 来源带来的图钉：有图标画图标（和地点图标同一套），没有画圆点
          const look = i.look, face = look ? o.icons.canvas(look.icon, look.px, look.color) : null, half = face && look ? look.px / 2 : 8
          if (face) ctx.drawImage(face, x - half, y - half, half * 2, half * 2); else disc(x, y, half, COLOR.token)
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
      } else if (i.shape.type === 'rect' && i.category === 'token') {
        const { x, y, width, height, rotation } = i.shape
        boxed(x, y, width, height, rotation, () => {
          const r = (Math.min(width, height) * s.k) / 2, art = i.art, face = art ? image(art.src) : null
          if (art && face) {
            // 按原图比例放进格子（fit），再乘贴图缩放
            const w = width * s.k, h = height * s.k, fx = w / face.naturalWidth, fy = h / face.naturalHeight
            const both = art.fit === 'fill' ? null : art.fit === 'cover' ? Math.max(fx, fy) : art.fit === 'width' ? fx : art.fit === 'height' ? fy : Math.min(fx, fy)
            const dw = face.naturalWidth * (both ?? fx) * (art.scaleX ?? 1), dh = face.naturalHeight * (both ?? fy) * (art.scaleY ?? 1)
            ctx.save(); ctx.scale(Math.sign(dw) || 1, Math.sign(dh) || 1); ctx.drawImage(face, -Math.abs(dw) / 2, -Math.abs(dh) / 2, Math.abs(dw), Math.abs(dh)); ctx.restore()
            if (picked) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeRect(-w / 2, -h / 2, w, h) }
            return
          }
          disc(0, 0, r, COLOR.token)
          if (picked) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke() }
          ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.max(10, r * 0.55)}px sans-serif`
          ctx.fillText(i.name.slice(0, 4), 0, 0)
        })
      } else if (i.shape.type === 'area') {
        const path = new Path2D()
        for (const ring of i.shape.polygons.flat()) { ring.forEach(([x, y], n) => path[n ? 'lineTo' : 'moveTo'](...at(x, y))); path.closePath() }
        ctx.save(); ctx.globalAlpha *= 0.18; ctx.fillStyle = COLOR.region; ctx.fill(path, 'evenodd'); ctx.restore()
        ctx.lineWidth = picked ? 3 : 1.5; ctx.strokeStyle = COLOR.region; ctx.stroke(path)
      }
    }
    ctx.globalAlpha = 1
  })
  stage.map.addLayer(layer)
  return {
    draw(next, pick) { items = next; selected = pick; layer.changed() },
    destroy() { stage.map.removeLayer(layer) },
  }
}
