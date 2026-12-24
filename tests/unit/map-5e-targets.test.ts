// P8-5E R2：目标登记与解析——已删内嵌对象、旧人物物品、资料（读取中 / 未安装）、笔记（隐藏 / 删除）各自显示成什么。
import { describe, expect, it } from 'vitest'
import { actorItemName, embeddedInfo, kindDef, viewOfTarget, type TargetEnv } from '../../src/core/map/targets'
import { parseKey } from '../../src/core/map/refs'

type Row = Record<string, unknown>
const kernel = {
  actors: [{ id: 'A1', name: '艾莉丝', doc: { items: [{ _id: 'I1', name: '治疗药水' }, { _id: 'I2', name: '治疗药水' }] } }, { id: 'A2', name: '旧人物' }],
  bases: {} as Record<string, Row>,
}
const scene = { _id: 'S', name: '图', tiles: [{ _id: 't1', texture: { src: 'trpg-asset/' + 'a'.repeat(64) + '.png' } }, { _id: 't2', texture: { src: 'maps/torch.webp' } }], notes: [{ _id: 'n1', entryId: 'N', pageId: 'p' }], regions: [{ _id: 'r1', name: '祭坛' }] }
const env = (over: Partial<TargetEnv> = {}): TargetEnv => ({
  scene: (id) => (id === 'S' ? { name: '图' } : null), scenes: () => [scene],
  feature: (l, f) => (l === 'L' && f === 'f' ? { name: '酒馆' } : null),
  actor: (id) => (id === 'A1' ? { name: '艾莉丝' } : id === 'A2' ? { name: '旧人物' } : null), kernel: () => kernel,
  note: (n) => (n === 'N' ? { name: '黑龙酒馆' } : n === 'SECRET' ? 'hidden' : 'gone'), entry: () => 'pending', noteName: (id) => (id === 'N' ? '黑龙酒馆' : null),
  ...over,
})
const view = (key: string, e = env()) => viewOfTarget(parseKey(key)!, e)
const k = (...a: unknown[]): string => JSON.stringify(a)

describe('已删内嵌对象', () => {
  it('图块、图钉、区域还在 = 有名字；删了 = 找不到了（不猜名字）', () => {
    expect(embeddedInfo(scene, 'tiles', 't2')).toEqual({ name: '图块 · torch', exists: true })
    expect(embeddedInfo(scene, 'tiles', 't1')).toEqual({ name: '图块', exists: true }) // 哈希文件名不当名字
    expect(embeddedInfo(scene, 'regions', 'r1')).toEqual({ name: '祭坛', exists: true })
    expect(embeddedInfo(scene, 'notes', 'n1', (id) => (id === 'N' ? '黑龙酒馆' : null))).toEqual({ name: '笔记图钉 · 黑龙酒馆', exists: true })
    expect(embeddedInfo(scene, 'tiles', 'deleted')).toEqual({ name: '图块', exists: false })
    expect(embeddedInfo(undefined, 'tiles', 't1').exists).toBe(false)
    expect(view(k('embedded', 'S', 'tiles', 'deleted')).state).toBe('gone')
    expect(view(k('embedded', 'S', 'tiles', 't2')).state).toBe('ok')
    expect(view(k('embedded', 'GONE', 'tiles', 't2')).state).toBe('gone')
  })
})

describe('人物物品身份', () => {
  it('完整数据里按物品编号找；两件同名物品各写持有人，仍是两件不同的目标', () => {
    expect(actorItemName(kernel, 'A1', 'I1')).toEqual({ name: '治疗药水' })
    expect(view(k('item', 'A1', 'I1'))).toMatchObject({ name: '治疗药水 · 艾莉丝', state: 'ok' })
    expect(view(k('item', 'A1', 'I1')).name).toBe(view(k('item', 'A1', 'I2')).name)
    expect(k('item', 'A1', 'I1')).not.toBe(k('item', 'A1', 'I2'))
  })
  it('没有完整数据的旧人物：人物在、物品读不出 = unknown（不猜名字也不说没了）；有数据但没这件 = gone；人物不在 = gone', () => {
    expect(actorItemName(kernel, 'A2', 'X')).toBe('unknown')
    expect(view(k('item', 'A2', 'X'))).toMatchObject({ name: '旧人物的一件物品', state: 'unknown' })
    expect(view(k('item', 'A1', 'DELETED')).state).toBe('gone')
    expect(view(k('item', 'NOBODY', 'I1')).state).toBe('gone')
    expect(actorItemName(undefined, 'A1', 'I1')).toBeNull()
  })
})

describe('资料条目与笔记', () => {
  it('读取中 / 未安装 / 有名字和类别', () => {
    expect(view(k('entry', 'dnd5e', 'monster', 'h1')).state).toBe('pending')
    expect(view(k('entry', 'dnd5e', 'monster', 'h1'), env({ entry: () => 'uninstalled' }))).toMatchObject({ name: 'h1', state: 'uninstalled' })
    // 没读完、没装、没读出来：名字都从作者编号里读得出，三种不混
    const bubble = k('entry', 'cn-official', 'spell', '%e7%a9%ba%e6%b0%94%e6%b3%a1%e6%b3%a1_aag')
    for (const s of ['pending', 'uninstalled', 'failed'] as const) expect(view(bubble, env({ entry: () => s }))).toMatchObject({ name: '空气泡泡', state: s })
    expect(view(k('entry', 'dnd5e', 'monster', 'h1'), env({ entry: () => ({ name: '夺心魔', category: '怪物' }) }))).toMatchObject({ name: '夺心魔', category: '怪物', state: 'ok' })
  })
  it('笔记：在 / 删了 / 限知隐藏（不返回名字）', () => {
    expect(view(k('note', 'N', null))).toMatchObject({ name: '黑龙酒馆', state: 'ok' })
    expect(view(k('note', 'DEL', null)).state).toBe('gone')
    expect(view(k('note', 'SECRET', null))).toMatchObject({ name: '', state: 'gone' })
  })
  it('登记：每种都有名称和图标；笔记不是持有者，嵌入物不能被正文链接', () => {
    for (const kind of ['actor', 'item', 'scene', 'feature', 'embedded', 'entry', 'note', 'page', 'ext']) expect(kindDef(kind)).toBeTruthy()
    expect(kindDef('note')!.holder).toBe(false)
    expect(kindDef('embedded')!.linkable).toBe(false)
  })
})

import { linkTag, linksIn, parseTarget, targetString } from '../../src/core/map/note-tags'
import { pageConnections } from '../../src/core/map/note-index'
import { refKey } from '../../src/core/map/refs'
describe('trpg: 链接族（含资料条目、附件）', () => {
  it('每种都能写出再读回；编号里的 / | } 不撞分隔符', () => {
    const all = [
      { kind: 'note', note: 'N/1', page: 'p|2' }, { kind: 'item', actor: 'a}', item: 'i/x' }, { kind: 'person', person: 'p1' },
      { kind: 'entry', set: 'dnd5e', prop: 'monster', hash: 'ab/c|d' }, { kind: 'file', file: `${'a'.repeat(64)}.pdf` },
    ] as const
    for (const t of all) expect(parseTarget(targetString(t))).toEqual(t)
    expect(linksIn(all.map((t) => linkTag('字', t))).map((l) => l.target)).toEqual(all)
  })
  it('资料条目进关联索引（目标身份 = 数据集 + 类别 + 作者编号）；附件不是关联对象', () => {
    const conns = pageConnections('N', 'p', [linkTag('夺心魔', { kind: 'entry', set: 'dnd5e', prop: 'monster', hash: 'h1' }), linkTag('地契', { kind: 'file', file: `${'b'.repeat(64)}.pdf` })])
    expect(conns.map((c) => c.target)).toEqual([refKey({ kind: 'entry', set: 'dnd5e', prop: 'monster', hash: 'h1' })])
  })
  it('读不懂的资料链接（段数不对）原样不认', () => {
    expect(parseTarget('trpg:entry/dnd5e/monster')).toBeNull()
    expect(parseTarget('trpg:file/not-a-hash.pdf')).toBeNull()
  })
})

import { actorItems } from '../../src/core/map/targets'
describe('人物物品清单（选择页「物品」一类）', () => {
  it('列出有完整数据的人物的全部物品，两件同名各带持有人；旧人物不猜', () => {
    const got = actorItems(kernel)
    expect(got.map((x) => [x.actorName, x.name, x.item])).toEqual([['艾莉丝', '治疗药水', 'I1'], ['艾莉丝', '治疗药水', 'I2']])
    expect(actorItems(undefined)).toEqual([])
  })
})
