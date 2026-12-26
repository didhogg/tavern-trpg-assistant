// 官方类装不下的部分：比对和隔离是纯函数，这里用一份手写的「清洗结果」核对路径、归属和原值。
/* eslint-disable @typescript-eslint/no-explicit-any -- 场景原件是任意 JSON，和别的地图单测一样直接按路径读 */
import { describe, expect, it } from 'vitest'
import { fileResolver } from '../../src/core/map/tile-origin'
import type { OriginalFile } from '../../src/core/map/sources/types'
import { attachKept, isolateBehaviors, lostFields } from '../../src/core/map/vtt-kept'
import { mapFvttRefs, fvttFileRefs } from '../../src/core/map/sources/readers/json'

const scene: any = {
  _id: 's1', name: 's', width: 100, height: 100, grid: { size: 100 }, walls: [{ _id: 'w1', c: [0, 0, 1, 1], animation: { texture: 'doors/a.png' }, flags: { 'mod': { sound: 'doors/a.png', scene: 'abc' } } }],
  sounds: [{ _id: 'n1', path: 'audio/x.ogg', volume: 0.207 }], drawings: [{ _id: 'd1', texture: 'tex/p.png' }],
  levels: [{ _id: 'l1', background: { src: 'maps/b.webp' }, fog: { src: 'maps/fog.webp', tint: '#112233' } }],
  regions: [{ _id: 'r1', shapes: [{ type: 'rectangle' }], behaviors: [{ _id: 'b1', type: 'teleportToken', system: { destination: 'Scene.x' } }, { _id: 'b2', type: 'environmentFeature', system: { a: 1 } }] }],
}

describe('mapFvttRefs', () => {
  it('收集和改指是同一份字段清单；插件参数里同样的字符串不动', () => {
    expect(fvttFileRefs(scene).map((r) => `${r.where} ${r.src}`).sort()).toEqual(['background maps/b.webp', 'door doors/a.png', 'drawing tex/p.png', 'fog maps/fog.webp', 'sound audio/x.ogg'])
    const next: any = mapFvttRefs(scene, (_w, src) => `asset:${src}`)
    expect([next.walls[0].animation.texture, next.sounds[0].path, next.levels[0].fog.src, next.drawings[0].texture]).toEqual(['asset:doors/a.png', 'asset:audio/x.ogg', 'asset:maps/fog.webp', 'asset:tex/p.png'])
    expect(next.walls[0].flags).toEqual(scene.walls[0].flags)
    expect(scene.walls[0].animation.texture).toBe('doors/a.png')
  })
})

describe('装不下的部分', () => {
  it('不认识的区域行为单项拿出来，认识的和形状留着', () => {
    const { data, losses } = isolateBehaviors(scene, (t) => t === 'teleportToken')
    expect((data as any).regions[0].behaviors.map((b: any) => b._id)).toEqual(['b1'])
    expect(losses).toEqual([{ owner: [['regions', 'r1']], path: 'regions.r1.behaviors.1', value: scene.regions[0].behaviors[1], why: '不认识的区域行为，原样存着，不运行' }])
  })
  it('洗掉和改过的字段按路径记到所属对象上，原值一字不差；默认值不算', () => {
    const after = structuredClone(scene)
    after.sounds[0].volume = 0.21
    after.sounds[0].easing = true
    delete after.levels[0].fog.tint
    after._stats = { created: 1 }
    const losses = lostFields(scene, after)
    expect(losses.map((l) => [l.path, l.value])).toEqual([['sounds.n1.volume', 0.207], ['levels.l1.fog.tint', '#112233']])
    const kept: any = attachKept(after, losses)
    expect(kept.sounds[0].flags['trpg-assistant'].kept).toEqual([{ path: 'sounds.n1.volume', value: 0.207, why: '官方格式改了这个值，这是原值' }])
    expect(kept.levels[0].flags['trpg-assistant'].kept[0].value).toBe('#112233')
    // 插件的行为参数、flags 原样
    expect(kept.walls[0].flags).toEqual(scene.walls[0].flags)
    expect(kept.regions).toEqual(scene.regions)
  })
})

describe('按路径找原件', () => {
  const f = (path: string): OriginalFile => ({ path, name: path.split('/').pop()!, asset: path, hash: path, mime: 'image/png', bytes: 1 }) as unknown as OriginalFile
  it('一字不差的先认；忽略大小写只有一个才认；两个候选不猜', () => {
    const find = fileResolver([f('maps/Hall.png'), f('maps/hall.png'), f('tiles/Rock.png'), f('a/x.png'), f('b/x.png')])
    expect(['maps/Hall.png', 'maps/hall.png', 'maps/HALL.png', '/tiles/rock.png', 'elsewhere/rock.png', 'elsewhere/x.png'].map((r) => find(r)?.path)).toEqual(['maps/Hall.png', 'maps/hall.png', undefined, 'tiles/Rock.png', 'tiles/Rock.png', undefined])
  })
})
