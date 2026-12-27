// 灯光颜色层（单元 3C §10）：引擎的灯图减掉白的那份，剩下的颜色用「颜色减淡」叠在明暗上面。和光影层共用一块显卡画布：
//   按一半尺寸画到它左上角、拷进自己的二维画布，再让光影层画。灯图、镜头没变就不重画，不读回像素。自己出错只丢颜色。
import { Container, Geometry, GlProgram, Mesh, Shader, type Texture, type WebGLRenderer } from 'pixi.js'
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

export function lightTint(renderer: WebGLRenderer, engine: LightingEngine) {
  const box = document.createElement('div'), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')
  box.className = 'mn-light-tint'; box.dataset.testid = 'map-light-tint'
  box.style.cssText = 'inset:0;pointer-events:none;mix-blend-mode:color-dodge;display:none'
  canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'
  box.append(canvas)
  const root = new Container()
  let mesh: Mesh<Geometry, Shader> | null = null, of: Texture | null = null, drawn = '', version = 0, broken = false
  const drop = (): void => { if (!mesh) return; root.removeChildren(); mesh.shader?.destroy(); mesh.geometry.destroy(); mesh.destroy(); mesh = null; of = null }
  const hide = (): void => { box.style.display = 'none'; drawn = '' }
  return {
    box, hide,
    /** 灯图的内容变了（换了场景、灯闪了一下）：下次重画。 */
    changed(): void { version++ },
    /** 在光影层画之前调。 */
    draw(screen: Screen, wanted: boolean): void {
      const map = wanted && !broken && ctx ? engine.lightMap : null
      if (!map) { hide(); if (!wanted) drop(); return }
      const key = `${screen.ox},${screen.oy},${screen.k},${screen.w},${screen.h},${renderer.resolution},${version}`
      if (key === drawn && of === map.texture) return
      try {
        if (of !== map.texture) {
          drop(); of = map.texture
          const [w, h] = map.world
          mesh = new Mesh({
            geometry: new Geometry({ attributes: { aPosition: [0, 0, w, 0, w, h, 0, h] }, indexBuffer: [0, 1, 2, 0, 2, 3] }),
            shader: new Shader({ glProgram: GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT }), resources: { uLightMap: map.texture.source, u: { uLightWorld: { value: new Float32Array(map.world), type: 'vec2<f32>' } } } }),
          })
          root.addChild(mesh)
        }
        root.position.set(screen.ox / 2, screen.oy / 2); root.scale.set(screen.k / 2)
        renderer.render(root)
        const w = Math.ceil((screen.w * renderer.resolution) / 2), h = Math.ceil((screen.h * renderer.resolution) / 2)
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
        ctx!.clearRect(0, 0, w, h); ctx!.drawImage(renderer.canvas as HTMLCanvasElement, 0, 0, w, h, 0, 0, w, h)
        // 拷完立刻清掉：同一帧里画布不会自己清，明暗那层透明的地方会露出这次画的颜色
        const gl = renderer.gl
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
        box.style.display = ''; drawn = key
      } catch (e) { broken = true; hide(); console.warn('[trpg-assistant] 灯光颜色层画不出，只丢颜色', e) }
    },
    destroy(): void { drop(); root.destroy(); box.remove() },
  }
}
