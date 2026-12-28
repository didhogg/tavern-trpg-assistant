/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 棋子样子只听一个函数（P8-6A 返工 §5.3）。
import { describe, expect, it } from 'vitest'
import { coverRect, tokenLook } from '../../src/core/map/token-look'
import { newToken } from '../../src/core/map/token-data'
import { sceneView } from '../../src/core/map/scene-view'

const stock = 'systems/dnd5e/icons/svg/actors/character.svg', head = 'https://img.test/a.png'
const ours = (more: Record<string, unknown> = {}) => ({ name: '阿岚', disposition: 1, flags: { 'trpg-assistant': { personId: 'p1', appearance: {} } }, ...more })
const imported = (more: Record<string, unknown> = {}) => ({ name: '地精', disposition: -1, flags: {}, texture: { src: 'https://img.test/g.webp' }, ...more })

describe('样子', () => {
  it('有头像、没单独设过：头像套阵营色圆框；换头像跟着变', () => {
    expect(tokenLook(ours(), head)).toMatchObject({ src: head, shape: 'round', ring: '#4f9d5d', framed: true, letter: '阿' })
    expect(tokenLook(ours(), 'https://img.test/b.png').src).toBe('https://img.test/b.png')
  })
  it('单独设过图的不跟着头像换', () => {
    expect(tokenLook(ours({ texture: { src: 'https://img.test/own.png' } }), head).src).toBe('https://img.test/own.png')
  })
  it('没头像、官方默认图、官方人影：首字圆框', () => {
    for (const person of [undefined, stock]) expect(tokenLook(ours(), person)).toMatchObject({ src: '', framed: true, ring: '#4f9d5d' })
    expect(tokenLook(imported({ texture: { src: 'icons/svg/mystery-man.svg' } }))).toMatchObject({ src: '', framed: true, letter: '地' })
  })
  it('导入没改过的照原图，不加框；改过（哪怕只写了空格）就有框', () => {
    expect(tokenLook(imported())).toMatchObject({ framed: false, ring: null, shape: 'none' })
    expect(tokenLook(imported({ flags: { 'trpg-assistant': { appearance: {} } } }))).toMatchObject({ framed: true, ring: '#c9574b' })
  })
  it('无配图的怪物、空白临时棋子：放下时就带 appearance，存取一次空对象还在', () => {
    const token = newToken({ id: 't', name: '怪 1', x: 0, y: 0 })
    const back = JSON.parse(JSON.stringify(token))
    expect((back.flags as any)['trpg-assistant'].appearance).toEqual({})
    expect(tokenLook(back)).toMatchObject({ src: '', framed: true })
  })
  it('地图画面用的就是它', () => {
    const scene = { _id: 's', width: 500, height: 500, grid: { type: 1, size: 100 }, levels: [{ _id: 'l' }], tokens: [{ _id: 'a', x: 0, y: 0, width: 1, height: 1, ...ours() }] }
    const item = sceneView(scene as never, { level: 'l', limited: false, marks: new Set(), faces: { avatar: () => head } }).items.find((i) => i.category === 'token')!
    expect([item.art?.src, item.face?.ring, item.face?.shape]).toEqual([head, '#4f9d5d', 'round'])
  })
  it('裁法：竖图顶边对齐，横图居中；位移和缩放从默认位置算起', () => {
    expect(coverRect(100, 200, 100, 100)).toEqual({ x: -50, y: -50, width: 100, height: 200 })
    expect(coverRect(200, 100, 100, 100)).toEqual({ x: -100, y: -50, width: 200, height: 100 })
    expect(coverRect(100, 200, 100, 100, { x: 0, y: -0.1, scale: 1 })).toEqual({ x: -50, y: -60, width: 100, height: 200 })
    // 拖不出框（§8.7）：这个方向本来就刚好盖满，横着挪不动
    expect(coverRect(100, 200, 100, 100, { x: 0.1, y: 0, scale: 1 })).toEqual({ x: -50, y: -50, width: 100, height: 200 })
    expect(coverRect(100, 100, 100, 100, { x: 0, y: 0, scale: 2 })).toEqual({ x: -100, y: -100, width: 200, height: 200 })
  })
})
