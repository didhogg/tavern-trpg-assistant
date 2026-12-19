// 素材中心（P8-ASSET-1 步骤 3）：直接使用不建卡、取不到的三种处理、存卡、同一张判断、最近用过。
import { describe, expect, it } from 'vitest'
import { AssetCenter } from '../../src/core/assets/center'
import { checkPublicUrl } from '../../src/core/assets/acquire'
import { withDb } from '../helpers/fixtures'

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4])
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M0 0h8v8z"/></svg>'
const ok = (bytes: Uint8Array, type = 'image/png') => async (): Promise<Response> => new Response(bytes as BlobPart, { status: 200, headers: { 'content-type': type } })
const lib = (candidates: string[]) => ({ kind: 'library' as const, set: 'cn-official', prop: 'monster', entry: 'h1', href: { type: 'internal', path: 'bestiary/MM/A.webp' }, role: 'art', candidates, title: '地精' })

describe('网址能不能存', () => {
  it('只认 http(s)、不带账号密码、不是临时授权链接', () => {
    expect(checkPublicUrl(' https://a.example/x.png ')).toEqual({ ok: true, url: 'https://a.example/x.png' })
    expect(checkPublicUrl('ftp://a.example/x.png').ok).toBe(false)
    expect(checkPublicUrl('https://u:p@a.example/x.png')).toMatchObject({ ok: false, why: '网址里带了账号密码，不能存' })
    expect(checkPublicUrl('https://a.example/x.png?X-Amz-Signature=abc&X-Amz-Credential=c')).toMatchObject({ ok: false })
    expect(checkPublicUrl('not a url').ok).toBe(false)
  })
})

describe('直接使用', () => {
  it('资料库图：第一个能读到字节的地址；自动存离线副本；不建素材卡；记最近用过', async () => {
    await withDb(async (db) => {
      const seen: string[] = []
      const center = new AssetCenter(db, { fetch: (async (u: string) => { seen.push(String(u)); return String(u).includes('b.example') ? ok(PNG)() : new Response('', { status: 404 }) }) as never })
      const r = await center.pick('icon', lib(['https://a.example/x.webp', 'https://b.example/x.webp']))
      expect(r.ok && r.picked).toMatchObject({ src: 'https://b.example/x.webp', origin: { kind: 'library', label: '地精' }, format: 'image' })
      expect(r.ok && r.picked.copy).toMatch(/^trpg-asset\/[0-9a-f]{64}\.png$/)
      expect(seen).toEqual(['https://a.example/x.webp', 'https://b.example/x.webp'])
      expect(await db.assetCards.count()).toBe(0)
      expect((await center.recent.list('icon')).map((e) => e.name)).toEqual(['地精'])
    })
  })
  it('读不到字节但图能显示：照常使用，如实说离线副本没存成', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db, { fetch: (async () => { throw new TypeError('Failed to fetch') }) as never, probe: async (u) => u.includes('shows') })
      const r = await center.pick('icon', lib(['https://shows.example/x.webp']))
      expect(r.ok && r.picked).toMatchObject({ src: 'https://shows.example/x.webp', copyFailed: expect.stringContaining('离线副本没存成') })
      expect(r.ok && r.picked.copy).toBeUndefined()
    })
  })
  it('什么都读不到：交回 unreachable 让界面问；选「仍然使用」才用（先画圆点）', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db, { fetch: (async () => { throw new TypeError('Failed to fetch') }) as never, online: () => false })
      const first = await center.pick('icon', lib(['https://a.example/x.webp']))
      expect(first).toMatchObject({ ok: false, state: 'unreachable', why: expect.stringContaining('没联网') })
      expect((await center.recent.list()).length).toBe(0)
      const forced = await center.pick('icon', lib(['https://a.example/x.webp']), { allowUnreachable: true })
      expect(forced.ok && forced.picked).toMatchObject({ src: 'https://a.example/x.webp', unreachable: true })
    })
  })
  it('内置图标：SVG 写成本机文件，使用处自己带着；单色 SVG 标 monochrome', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db)
      const r = await center.pick('icon', { kind: 'builtin', pack: 'phosphor', id: 'tent', name: '帐篷', svg: SVG })
      expect(r.ok && r.picked).toMatchObject({ origin: { kind: 'builtin', pack: 'phosphor', id: 'tent' }, monochrome: true, mime: 'image/svg+xml' })
      expect(r.ok && r.picked.src).toMatch(/^trpg-asset\/[0-9a-f]{64}\.svg$/)
      expect(await db.blobs.count()).toBe(1)
      expect(await db.assetCards.count()).toBe(0)
    })
  })
  it('格式不适合这个用途：blocked，写「<用途>只能用…」', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db)
      const r = await center.pick('icon', { kind: 'file', file: { bytes: new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0]), name: 'a.webm' } })
      expect(r).toMatchObject({ ok: false, state: 'blocked', why: '地图图标只能用图片或动图' })
    })
  })
})

describe('存到我的素材', () => {
  it('资料库图：默认存网址 + 出处，能取到就顺带存离线副本；之后用卡不再联网；同图可再存一张；已存可查到', async () => {
    await withDb(async (db) => {
      let hits = 0
      const center = new AssetCenter(db, { fetch: (async () => { hits++; return ok(PNG)() }) as never })
      const src = lib(['https://a.example/x.webp'])
      const source = { kind: 'library' as const, set: src.set, prop: src.prop, entry: src.entry, href: src.href, role: 'art', candidates: src.candidates }
      const { card } = await center.saveToMine({ name: '地精', source, uses: [{ use: 'token', category: null, settings: {} }] })
      expect(card.copy?.src).toMatch(/^trpg-asset\//)
      expect(card.file).toBeUndefined()
      const used = await center.pick('token', { kind: 'card', id: card.id })
      expect(used.ok && used.picked).toMatchObject({ src: 'https://a.example/x.webp', copy: card.copy!.src, origin: { card: card.id } })
      expect(hits).toBe(1)
      expect((await center.findSaved(source)).map((c) => c.id)).toEqual([card.id])
      const again = await center.saveToMine({ name: '地精', source, uses: [{ use: 'icon', category: null, settings: {} }] })
      expect(again.card.id).not.toBe(card.id)
      expect((await center.findSaved(source)).length).toBe(2)
      expect(await db.blobs.count()).toBe(1)
    })
  })
  it('网址打不开也照存（卡片只存网址，以后可重新获取）；用的时候第一次取到就补上离线副本', async () => {
    await withDb(async (db) => {
      let up = false
      const center = new AssetCenter(db, { fetch: (async () => (up ? ok(PNG)() : Promise.reject(new TypeError('Failed to fetch')))) as never, online: () => false })
      const source = { kind: 'online' as const, url: 'https://a.example/y.png' }
      const saved = await center.saveToMine({ name: '网图', source, uses: [{ use: 'icon', category: null, settings: {} }] })
      expect(saved.card.copy).toBeUndefined()
      expect(saved.copyFailed).toContain('没联网')
      up = true
      const r = await center.pick('icon', { kind: 'card', id: saved.card.id })
      expect(r.ok).toBe(true)
      expect((await center.store.get(saved.card.id))!.copy?.src).toMatch(/^trpg-asset\//)
    })
  })
  it('用已经被删的卡：missing，写「这个素材刚被删除了」', async () => {
    await withDb(async (db) => {
      const center = new AssetCenter(db)
      expect(await center.pick('icon', { kind: 'card', id: 'nope' })).toMatchObject({ ok: false, state: 'missing', why: '这个素材刚被删除了' })
    })
  })
})
