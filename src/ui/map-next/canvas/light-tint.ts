// 灯光颜色层（单元 3C §10）：引擎的灯图减掉白的那份，剩下的颜色用「颜色减淡」叠在明暗上面。
//   颜色只跟灯和墙有关，和镜头、火光跳动无关：整张图按灯图的精细度画一次、读回来存着；镜头变了才从存着的那张往屏幕这么大的画布上抄一次（普通画布抄普通画布）。
//   不用样式把小图放大到整张地图那么大：Safari 内核会把超大的层切块分批画，上面有东西一动就露出空白方块。
//   不许每帧从显卡画布抄图或转位图：抄图在 Safari 内核里会拿到旧画面（闪出 2 倍大的灯光），整屏转位图每秒几百 MB。自己出错只丢颜色。
import { Container, Geometry, GlProgram, Mesh, RenderTexture, Shader, type WebGLRenderer } from 'pixi.js'
import { LIGHT_CEILING } from '../../../core/map/vendor/atlas-lighting/app/lighting/lightingConstants'
import type { LightingEngine } from '../../../core/map/vendor/atlas-lighting/app/pixi/lighting/engine/LightingEngine'
import type { Screen } from './stage'

/** 颜色的强度（驾驶员定：样张的一半）。 */
const STRENGTH = 0.5
const VERTEX = `#version 300 es
in vec2 aPosition; out vec2 vWorld; uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main() { vWorld = aPosition; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`
// 多灯叠在一处时照明暗那层一样收住，再减掉白的那份（白灯正好剩 0）；魔法黑暗引擎画灯图时已经扣掉了
const FRAGMENT = `#version 300 es
precision highp float; in vec2 vWorld; out vec4 finalColor; uniform sampler2D uLightMap; uniform vec2 uLightWorld;
vec3 toSrgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec4 l = textureLod(uLightMap, vWorld / uLightWorld, 0.0);
  float all = dot(l.rgb, vec3(0.2126, 0.7152, 0.0722)), strongest = min(l.a, all), rest = all - strongest;
  if (rest > 0.0 && strongest > 0.0) l.rgb *= (strongest + rest / (1.0 + rest / (${Math.max(1, LIGHT_CEILING.reach).toFixed(4)} * strongest))) / all;
  finalColor = vec4(toSrgb(clamp(l.rgb - min(l.r, min(l.g, l.b)), 0.0, 1.0)) * ${STRENGTH.toFixed(4)}, 1.0);
}`

/** 最长边最多这么多像素：灯图本身不比这细多少，一次读回几 MB。 */
const MAX_SIDE = 1536

export function lightTint(renderer: WebGLRenderer, engine: LightingEngine) {
  const box = document.createElement('div'), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
  /** 整张图的颜色（不在网页上）。 */
  const whole = document.createElement('canvas'), store = whole.getContext('2d')
  box.className = 'mn-light-tint'; box.dataset.testid = 'map-light-tint'
  box.style.cssText = 'inset:0;overflow:hidden;pointer-events:none;mix-blend-mode:color-dodge;display:none'
  canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'
  box.append(canvas)
  /** 存着的那张一个像素是地图上多大。 */
  let texel = 0, broken = false, last: Screen | null = null
  const hide = (): void => { box.style.display = 'none'; texel = 0 }
  const place = (screen: Screen): void => {
    last = screen
    if (!texel || !ctx) return
    const w = Math.max(1, Math.round(screen.w)), h = Math.max(1, Math.round(screen.h))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } else ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(whole, screen.ox, screen.oy, whole.width * texel * screen.k, whole.height * texel * screen.k)
  }
  return {
    box, hide, place,
    /** 灯、墙变了：整张图重画一次。wanted = 这张图有彩色的灯。 */
    redraw(wanted: boolean): void {
      const map = wanted && !broken && ctx && store ? engine.lightMap : null
      if (!map) { hide(); return }
      const [w, h] = map.world, shrink = Math.min(1, map.texture.source.pixelWidth / w, MAX_SIDE / Math.max(w, h))
      const width = Math.max(1, Math.round(w * shrink)), height = Math.max(1, Math.round(h * shrink))
      let target: RenderTexture | null = null, mesh: Mesh<Geometry, Shader> | null = null
      const root = new Container()
      try {
        mesh = new Mesh({
          geometry: new Geometry({ attributes: { aPosition: [0, 0, w, 0, w, h, 0, h] }, indexBuffer: [0, 1, 2, 0, 2, 3] }),
          shader: new Shader({ glProgram: GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT }), resources: { uLightMap: map.texture.source, u: { uLightWorld: { value: new Float32Array(map.world), type: 'vec2<f32>' } } } }),
        })
        root.addChild(mesh); root.scale.set(width / w, height / h)
        target = RenderTexture.create({ width, height, resolution: 1 })
        renderer.render({ container: root, target, clear: true })
        const { pixels } = renderer.texture.getPixels(target)
        if (whole.width !== width || whole.height !== height) { whole.width = width; whole.height = height }
        store!.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer as ArrayBuffer, pixels.byteOffset, width * height * 4), width, height), 0, 0)
        texel = w / width; box.style.display = ''
        if (last) place(last)
      } catch (e) { broken = true; hide(); console.warn('[trpg-assistant] 灯光颜色层画不出，只丢颜色', e) } finally {
        root.removeChildren(); mesh?.shader?.destroy(); mesh?.geometry.destroy(); mesh?.destroy(); root.destroy(); target?.destroy(true)
      }
    },
    destroy(): void { canvas.width = canvas.height = whole.width = whole.height = 0; box.remove() },
  }
}
