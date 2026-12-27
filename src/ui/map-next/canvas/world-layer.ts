// 受光的一块画布（单元 3C §4）：普通绘图、门扇图、棋子。光影盖在它上面。画什么只读 sceneView 的结果。
import type { ViewItem } from '../../../core/map/scene-view'
import { paintLayer, Z, type Stage } from './stage'
import { paintDrawing } from './drawing-paint'
import { fitText, type ObjectImages } from './object-images'
import type { ObjectLayer } from './object-layer'

/** 下到上：绘图、门扇、棋子。 */
const rank = (i: ViewItem): number => (i.drawing ? 0 : i.shape.type === 'segment' ? 1 : 2)
/** 这块画不画它。 */
export const inWorld = (i: ViewItem): boolean => (i.drawing ? !i.interface : i.category === 'token' || !!i.art?.door)

export function worldLayer(stage: Stage, images: ObjectImages): ObjectLayer {
  let items: readonly ViewItem[] = [], selected: string | null = null
  const layer = paintLayer('mn-world', Z.objects, (ctx, s) => {
    const at = (x: number, y: number): [number, number] => [s.ox + x * s.k, s.oy + y * s.k]
    for (const i of items.filter(inWorld).sort((a, b) => rank(a) - rank(b))) {
      const picked = i.key === selected
      ctx.globalAlpha = (i.secret ? 0.55 : 1) * (i.alpha ?? 1)
      if (i.drawing) paintDrawing(ctx, i, s.k, at, picked)
      else if (i.shape.type === 'segment') {
        // 门扇图沿墙段摆：长度 = 墙段长，厚度按原图比例；推拉门开着滑出去，平开门开着绕起点转 90 度
        const art = i.art!, d = art.door!, leaf = images.get(art.src)
        if (!leaf) continue
        const a = at(i.shape.c[0], i.shape.c[1]), b = at(i.shape.c[2], i.shape.c[3]), long = Math.hypot(b[0] - a[0], b[1] - a[1]), wide = (long * leaf.naturalHeight) / leaf.naturalWidth
        ctx.save(); ctx.translate(...a); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]))
        if (d.open && (d.type === 'slide' || d.type === 'ascend' || d.type === 'descend')) ctx.translate(long * d.direction, 0)
        else if (d.open) ctx.rotate((d.direction * Math.PI) / 2)
        if (d.flip) ctx.scale(1, -1)
        ctx.drawImage(leaf, 0, -wide / 2, long, wide); ctx.restore()
      } else if (i.shape.type === 'rect') {
        const { x, y, width, height, rotation } = i.shape
        const [cx, cy] = at(x + width / 2, y + height / 2)
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((rotation * Math.PI) / 180)
        const r = (Math.min(width, height) * s.k) / 2, art = i.art, face = art ? images.get(art.src) : null
        if (art && face) {
          // 按原图比例放进格子（fit），再乘贴图缩放
          const w = width * s.k, h = height * s.k, fx = w / face.naturalWidth, fy = h / face.naturalHeight
          const both = art.fit === 'fill' ? null : art.fit === 'cover' ? Math.max(fx, fy) : art.fit === 'width' ? fx : art.fit === 'height' ? fy : Math.min(fx, fy)
          const dw = face.naturalWidth * (both ?? fx) * (art.scaleX ?? 1), dh = face.naturalHeight * (both ?? fy) * (art.scaleY ?? 1)
          ctx.save(); ctx.scale(Math.sign(dw) || 1, Math.sign(dh) || 1); ctx.drawImage((art.tint ? images.tinted(art.src, art.tint) : null) ?? face, -Math.abs(dw) / 2, -Math.abs(dh) / 2, Math.abs(dw), Math.abs(dh)); ctx.restore()
          if (picked) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeRect(-w / 2, -h / 2, w, h) }
        } else {
          ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#c9574b'; ctx.fill(); ctx.lineWidth = picked ? 3 : 1.5; ctx.strokeStyle = picked ? '#fff' : 'rgba(0,0,0,.7)'; ctx.stroke()
          // 缺图占位写全名，放不下省略；悬停看全
          ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.max(10, r * 0.4)}px sans-serif`
          ctx.fillText(fitText(ctx, i.name, Math.max(width, height) * s.k), 0, 0)
        }
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  })
  stage.map.addLayer(layer)
  return {
    draw(next, pick) { items = next; selected = pick; layer.changed() },
    redraw: () => layer.changed(),
    destroy() { stage.map.removeLayer(layer) },
  }
}
