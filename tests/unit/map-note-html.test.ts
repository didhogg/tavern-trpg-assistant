// 导出给 Foundry、导回来、改了又撤销：两份真的日志从头走一遍（开发指令 §2.6，过关第 9 条）。
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { entriesText, readNotes, setPageEntries, unsetPageEntries } from '../../src/core/map/journal'
import { bodyEnvOf, htmlToEntries, pageEntries } from '../../src/core/map/note-body'
import { entriesToHtml, followIds, journalForFoundry, pageFromFoundry } from '../../src/core/map/note-html'
import { linkPill } from '../../src/core/map/note-doc'
import { isNameOf, labelsIn, linkTag, relabel } from '../../src/core/map/note-tags'
import { systemNotes } from '../../src/rules/system-modules'

type Row = Record<string, unknown>
const J = JSON.stringify, FLAG = 'trpg-assistant'
const FILES = ['/Users/xxx/tavern-trpg-assistant/work/p8-rendering/支线1基准/开发用/官方dnd5e-2014日志.json', '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/tychmaps-dotmm/vtt-data/module-vtt-bundle.json']
/** 文件里所有的日志（合集里的在哪一层都找出来）。 */
const journals = (v: unknown, out: Row[] = []): Row[] => { if (Array.isArray(v)) v.forEach((x) => journals(x, out)); else if (v && typeof v === 'object') { const o = v as Row; if (Array.isArray(o.pages) && typeof o.name === 'string') out.push(o); else Object.values(o).forEach((x) => journals(x, out)) } return out }
const squash = (s: string): string => s.replace(/\s+/g, '')

for (const f of FILES) describe.skipIf(!existsSync(f))(f.split('/').at(-1)!, () => {
  const all = existsSync(f) ? journals(JSON.parse(readFileSync(f, 'utf8'))) : [], env = bodyEnvOf({ journal: all }), pages = all.flatMap((j) => (j.pages as Row[]).map((p) => ({ j, p, e: pageEntries(p, env) }))).filter((x) => x.e?.length)
  it('每一页改一句再导出：那边看得到全部的字；导回来还是自己那份，一字不差', () => {
    expect(pages.length).toBeGreaterThan(3)
    const edited = all.map((j) => ({ ...j, pages: (j.pages as Row[]).map((p) => { const e = pageEntries(p, env); return e?.length ? { ...p, flags: { ...(p.flags as Row), [FLAG]: { entries: ['新写的一句。', ...e] } } } : p }) })) as Row[], text = J(edited), sent = journalForFoundry(edited)
    expect(J(edited)).toBe(text)
    let n = 0
    sent.forEach((j, a) => (j.pages as Row[]).forEach((p, b) => {
      const own = ((edited[a]!.pages as Row[])[b]!.flags as Row | undefined)?.[FLAG] as Row | undefined
      if (!own) return
      n++
      const html = (p.text as Row).content as string, again = htmlToEntries(html, env); expect(html).not.toMatch(/\{@|trpg:|fvtt:/); expect(squash(entriesText(again))).toBe(squash(entriesText(own.entries)))
      const back = pageFromFoundry(JSON.parse(J(p))) as Row; expect(J(((back.flags as Row)[FLAG] as Row).entries)).toBe(J(own.entries)); expect((back.flags as Row)[FLAG]).not.toHaveProperty('sent'); expect(J(back.text)).toBe(J(((edited[a]!.pages as Row[])[b]!).text))
      const touched = pageFromFoundry({ ...p, text: { ...(p.text as Row), content: `${html}<p>那边加的</p>` } }) as Row; expect((touched.flags as Row)[FLAG]).not.toHaveProperty('entries')
    }))
    expect(n).toBe(pages.length)
  })
  it('没改过的页导出来原样', () => { expect(J(journalForFoundry(all))).toBe(J(all)) })
  it('改了又撤销到底：每一篇和改以前逐字相同；中间改过名，就只拿掉这一页', () => {
    for (const { j, p } of pages.slice(0, 40)) {
      const id = String(j._id), pid = String(p._id), one = setPageEntries([j], id, pid, ['改过']); expect(J(one)).not.toBe(J([j])); expect(J(unsetPageEntries(one, id, pid, j))).toBe(J([j]))
      const renamed = [{ ...(one[0] as Row), name: '新名字' }], left = unsetPageEntries(renamed, id, pid, j)[0] as Row; expect(left.name).toBe('新名字'); expect(J(left)).not.toContain('改过')
    }
  })
})

describe('各种块写成网页文字', () => {
  const E: unknown[] = ['{@b 粗}{@i 斜}<尖>&', '{@dice 2d6}，{@damage 3d6|3d6 火焰伤害|fire}，{@dc 15} {@skill Perception||察觉}', '{@link 甲|trpg:note/n1/p1}{@link 外|trpg:note/zz}{@link 站|https://a.b/?x=1&y=2}{@link 旧|fvtt:%40UUID%5BActor.x%5D%7B%E6%97%A7%7D}', '前{@trpgSecret 暗}后', { type: 'trpgSecret', entries: ['整段暗'] }, { type: 'table', colLabels: ['a', 'b'], rows: [['1', '{@trpgSecret 二}']] }, { type: 'image', href: { type: 'external', url: 'https://x/y.png' }, title: '图' }, { type: 'image', href: { type: 'external', url: 'trpg-asset/ab.png' } }]
  const html = entriesToHtml(E, new Map([['n1', new Set(['p1'])]]))
  it('骰式、链接、秘密、图片', () => {
    expect(html).toContain('<strong>粗</strong><em>斜</em>&lt;尖&gt;&amp;'); expect(html).toContain('[[/r 2d6]]，[[/r 3d6]]{3d6 火焰伤害}，DC 15 察觉'); expect(html).toContain('@UUID[JournalEntry.n1.JournalEntryPage.p1]{甲}外<a href="https://a.b/?x=1&amp;y=2">站</a>@UUID[Actor.x]{旧}')
    expect(html).toContain('<section class="secret"><p>前暗后</p></section>'); expect(html).toContain('<section class="secret"><p>整段暗</p></section>'); expect(html).toMatch(/<section class="secret"><table>[\s\S]*二[\s\S]*<\/table><\/section>/); expect(html).toContain('<img src="https://x/y.png" alt="图">'); expect(html).not.toContain('trpg-asset')
  })
  it('编号换了，同一个文件里互相指的跟着换', () => { const r = followIds({ _id: 'new', pages: [{ _id: 'p', flags: { [FLAG]: { entries: ['{@link 甲|trpg:note/old/p}'] } } }] }, new Map([['old', 'new']])); expect(J(r)).toContain('trpg:note/new/p') })
  it('读得出自己那份', () => { const n = readNotes([{ _id: 'a', name: 'x', pages: [pageFromFoundry({ _id: 'p', type: 'text', text: { content: '' }, flags: { [FLAG]: { entries: ['字'] } } })] }]); expect(n[0]!.pages[0]!.entries).toEqual(['字']) })
})

describe('没给显示字的 @UUID', () => {
  const A = 'aaaaaaaaaaaaaaa1', B = 'bbbbbbbbbbbbbbb2', env = bodyEnvOf({ journal: [{ _id: 'jjjjjjjjjjjjjjj1', name: '本子', pages: [{ _id: A, name: '第一页' }, { _id: B, name: '第二页' }] }] })
  it.each([
    ['名字当编号', '@UUID[Compendium.某系统.conditions.Item.Unconscious]', 'Unconscious'], ['名字里有空格', '@UUID[Compendium.某系统.actions.Item.Treat Wounds]', 'Treat Wounds'], ['名字里有点', '@UUID[Compendium.a.b.Actor.Mr. X]', 'Mr. X'],
    ['随机编号', '@UUID[Compendium.a.b.Item.CAxSzHWizrafT033]', 'Foundry 的物品'], ['随机编号带锚点', '@UUID[Compendium.a.b.JournalEntry.CAxSzHWizrafT033.JournalEntryPage.Bnn9Nzajixvow9xi#some-part]', 'Foundry 的日志页'], ['名字带锚点', '@UUID[Compendium.a.b.Item.Prone#x]', 'Prone'],
    ['老写法，没有类别', '@UUID[Compendium.a.b.Fireball]', 'Fireball'], ['给了显示字', '@UUID[Compendium.a.b.Item.Prone]{趴下}', '趴下'],
  ])('%s', (_n, code, want) => {
    const e = htmlToEntries(`<p>前${code}后</p>`, env); expect(entriesText(e)).toBe(`前${want}后`); expect(entriesToHtml(e, new Map())).toBe(`<p>前${code}后</p>`)
  })
  it('点开头的是同一本里的页：写那一页的名字，指得到', () => {
    const e = htmlToEntries(`<p>见@UUID[.${B}]和@UUID[.${A}#x]</p>`, env); expect(entriesText(e)).toBe('见第二页和第一页'); expect(J(e)).toContain(`trpg:note/jjjjjjjjjjjjjjj1/${B}`)
    expect(entriesToHtml(e, new Map([['jjjjjjjjjjjjjjj1', new Set([A, B])]]))).toContain(`@UUID[JournalEntry.jjjjjjjjjjjjjjj1.JournalEntryPage.${B}]{第二页}`)
  })
})

describe('改了名，没另写过字的跟着变', () => {
  const E: unknown[] = ['{@b 看{@link 杜兰|trpg:person/p}}和{@link 那个人|trpg:person/p}、{@link 杜兰|trpg:person/别人}、{@area 杜兰|层/#1}', { type: 'trpgCard', ref: 'trpg:person/p', name: '杜兰', view: 'card' }, { type: 'trpgText', runs: [{ t: '杜兰', to: 'trpg:person/p' }, { t: '杜兰' }] }]
  it('只换写的就是旧名字、指的就是它的那几处', () => {
    const key = labelsIn(E).find((k) => k.includes('person/p'))!, out = relabel(E, (k, t) => (k === key && t === '杜兰' ? '新|名' : undefined))
    expect(out).toEqual(['{@b 看{@link 新｜名|trpg:person/p}}和{@link 那个人|trpg:person/p}、{@link 杜兰|trpg:person/别人}、{@area 杜兰|层/#1}', { type: 'trpgCard', ref: 'trpg:person/p', name: '新|名', view: 'card' }, { type: 'trpgText', runs: [{ t: '新|名', to: 'trpg:person/p' }, { t: '杜兰' }] }])
    expect(relabel(E, () => undefined)).toBe(E)
  })
  it('名字里有 { } |：药丸上换成全角，改名照样跟着变；以前存成圆括号的也认；自己另写的字不变', () => {
    const name = '甲{乙}|丙', at = { kind: 'note' as const, note: 'n' }, put = linkTag(name, at), old = '{@link 甲（乙）｜丙|trpg:note/n}', own = '{@link 我写的|trpg:note/n}', run = { type: 'trpgText', runs: [{ t: name, to: 'trpg:note/n' }] }
    expect(put).toBe('{@link 甲｛乙｝｜丙|trpg:note/n}'); expect(linkPill(name, 'trpg:note/n').attrs!.raw).toBe(put)
    expect(relabel([put, old, own, run], (_k, t) => (isNameOf(t, name) ? '丁{戊}' : undefined))).toEqual(['{@link 丁｛戊｝|trpg:note/n}', '{@link 丁｛戊｝|trpg:note/n}', own, { type: 'trpgText', runs: [{ t: '丁{戊}', to: 'trpg:note/n' }] }])
  })
})

describe('官方 dnd5e 的括号写法', () => {
  const f = systemNotes('dnd5e')!.foundry!
  it.each([
    ['&Reference[prone apply=false]', '{@condition 倒地}'], ['&Reference[condition=blinded]', '{@condition 目盲}'], ['&Reference[lightly obscured]{x}', '{@variantrule 轻度遮蔽|XPHB}'], ['&Reference[darkness]', '{@variantrule 黑暗|XPHB}'], ['&Reference[不认识]', null],
    ['[[/check skill=prc dc=15]]', '{@dc 15} {@skill Perception||察觉}'], ['[[/skill perception 15]]', '{@dc 15} {@skill Perception||察觉}'], ['[[/check ability=str dc=12]]', '{@dc 12|12 力量检定|ability:str}'], ['[[/check strength 12]]', '{@dc 12|12 力量检定|ability:str}'], ['[[/tool thief dc=15]]', '{@dc 15|15 盗贼工具检定|tool:thief}'], ['[[/check skill=ath/acr dc=15]]', null],
    ['[[/save dex 13]]', '{@dc 13} {@actSave dex}'], ['[[/save ability=dexterity dc=13]]', '{@dc 13} {@actSave dex}'], ['[[/damage 2d6 fire]]', '{@damage 2d6|2d6 火焰伤害|fire}'], ['[[/damage formula=2d6+3 type=fire]]', '{@damage 2d6+3|2d6+3 火焰伤害|fire}'], ['[[/attack +5]]', '{@hit 5|命中 +5}'], ['[[/heal 2d4+2]]', '{@dice 2d4+2}'],
  ])('%s', (code, want) => { expect(f(code)).toBe(want) })
})
