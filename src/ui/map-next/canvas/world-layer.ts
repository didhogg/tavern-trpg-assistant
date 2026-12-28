// 受光的一块画布（单元 3C §4）：普通绘图、门扇图、棋子。光影盖在它上面。画什么只读 sceneView 的结果。
import { watch } from 'vue'
import { turning } from '../token/labels'
import { BARE_BACK, coverRect } from '../../../core/map/token-look'
import { bareRect } from '../../../core/map/token-view'
import { isVideo, tokenMedia } from './token-media'
import type { ViewItem } from '../../../core/map/scene-view'
import { paintLayer, Z, type Stage } from './stage'
import { paintDrawing } from './drawing-paint'
import { fitText, type ObjectImages } from './object-images'
import type { ObjectLayer } from './object-layer'

/** 下到上：绘图、门扇、棋子。 */
const rank = (i: ViewItem): number => (i.drawing ? 0 : i.shape.type === 'segment' ? 1 : 2)
/** 这块画不画它。 */
export const inWorld = (i: ViewItem): boolean => (i.drawing ? !i.interface : i.category === 'token' || !!i.art?.door)

export function worldLayer(stage: Stage, images: ObjectImages, resolve: (src: string) => Promise<string | null>): ObjectLayer {
  const media = tokenMedia(stage, resolve, () => layer.changed())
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
        const { x, y, width, height } = i.shape, rotation = turning.value?.key === i.key ? turning.value.rotation : i.shape.rotation
        const [cx, cy] = at(x + width / 2, y + height / 2)
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((rotation * Math.PI) / 180)
        const r = (Math.min(width, height) * s.k) / 2, art = i.art, face = art ? images.get(art.src) : null
        const w = width * s.k, h = height * s.k
        /** 框的外形：圆 = 内切圆，方 = 外框。 */
        const outline = (): void => { ctx.beginPath(); if (i.face?.shape === 'square') ctx.rect(-r, -r, r * 2, r * 2); else ctx.arc(0, 0, r, 0, Math.PI * 2) }
        const framed = !!i.face && i.face.shape !== 'none'
        // 视频画布画不了，盖在上面的那一层在播；播不了才画首字
        const loading = !!art && !face && (isVideo(art.src) ? !media.failed(art.src) : !images.failed(art.src))
        // 有框的：底色；图还在加载时只画框和底，不闪首字
        const back = i.face?.back ?? (framed && !face ? BARE_BACK : null)
        if (framed && back) { outline(); ctx.fillStyle = back; ctx.fill() }
        if (art && face) {
          const drawn = (art.tint ? images.tinted(art.src, art.tint) : null) ?? face
          ctx.save()
          if (framed) {
            // 有框的铺满框（token-look.ts coverRect：和小头像、换皮窗口同一个算式）
            outline(); ctx.clip()
            const at = coverRect(face.naturalWidth, face.naturalHeight, r * 2, r * 2, i.face!.view)
            ctx.translate(at.x + at.width / 2, at.y + at.height / 2)
            ctx.scale(art.scaleX ?? 1, art.scaleY ?? 1)
            ctx.drawImage(drawn, -at.width / 2, -at.height / 2, at.width, at.height)
          } else {
            // 按原图比例放进格子（fit），再乘贴图缩放
            const fx = w / face.naturalWidth, fy = h / face.naturalHeight
            const both = art.fit === 'fill' ? null : art.fit === 'cover' ? Math.max(fx, fy) : art.fit === 'width' ? fx : art.fit === 'height' ? fy : Math.min(fx, fy)
            const dw = face.naturalWidth * (both ?? fx) * (art.scaleX ?? 1), dh = face.naturalHeight * (both ?? fy) * (art.scaleY ?? 1)
            const at = bareRect(Math.abs(dw), Math.abs(dh), w, h, i.face?.view)
            // 取过景的按格子裁：和素材预览、换皮窗口看到的是同一块
            if (i.face?.view) { ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip() }
            ctx.translate(at.x + at.width / 2, at.y + at.height / 2)
            ctx.scale(Math.sign(dw) || 1, Math.sign(dh) || 1); ctx.drawImage(drawn, -at.width / 2, -at.height / 2, at.width, at.height)
          }
          ctx.restore()
        } else if (!loading) {
          // 没有图、加载不出来：名字首字
          ctx.fillStyle = framed ? '#fff' : BARE_BACK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${Math.max(10, r * 0.9)}px sans-serif`
          ctx.fillText(fitText(ctx, [...i.name][0] ?? '', w), 0, 0)
        }
        if (framed && i.face!.ring) { outline(); ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.strokeStyle = i.face!.ring; ctx.stroke() }
        if (picked) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.strokeRect(-w / 2, -h / 2, w, h) }
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  })
  stage.map.addLayer(layer)
  const unturn = watch(turning, () => { layer.changed(); media.place() })
  return {
    draw(next, pick) { items = next; selected = pick; layer.changed(); media.sync(next) },
    redraw: () => layer.changed(),
    destroy() { unturn(); media.destroy(); stage.map.removeLayer(layer) },
  }
}
