// 场景物件（墙、门、窗、暗门、灯标、声音、棋子、绘图、区域、导入的图钉）：受光、标注两块画布合起来用。图块和本插件的图钉另有图层。
import type { ViewItem } from '../../../core/map/scene-view'
import { marksLayer } from './marks-layer'
import { objectImages } from './object-images'
import { worldLayer } from './world-layer'
import type { Stage } from './stage'
import type { IconImages } from './icon-images'

export interface ObjectLayer { draw(items: readonly ViewItem[], selected: string | null): void; /** 贴图取到了：原样重画。 */ redraw?(): void; destroy(): void }

export function objectLayer(stage: Stage, o: { resolve: (src: string) => Promise<string | null>; icons: Pick<IconImages, 'canvas'> }): ObjectLayer {
  let world: ObjectLayer | null = null
  const images = objectImages(o.resolve, () => world?.redraw?.())
  const parts = [world = worldLayer(stage, images, o.resolve), marksLayer(stage, o.icons)]
  return {
    draw: (items, selected) => {
      images.keep(new Set(items.flatMap((i) => (i.art ? [i.art.src] : []))))
      for (const p of parts) p.draw(items, selected)
    },
    destroy: () => { images.keep(new Set()); for (const p of parts) p.destroy() },
  }
}
