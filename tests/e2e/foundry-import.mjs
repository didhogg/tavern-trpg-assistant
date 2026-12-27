// 单元 3 · B2 浏览器走查（固定脚本）：真导入界面拖模组包 → 预览 → 确认 → 看图 → 重开 → 再导一次。
//   node tests/e2e/foundry-import.mjs <chrome|webkit> <dotmm|mad|steves|sablewood>；E2E_DIST=构建目录，DOTMM_ZIP=DOTMM 压缩包，SHOTS=截图目录。
//   假宿主带 api.extension.store，文件写进临时目录，跑完删。
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { startStatic, root } from './library/static.mjs'
import { engines, freshFromBase } from './library/chain-common.mjs'

const [engine, sample] = process.argv.slice(2)
const samples = join(root, 'work/map-samples/单元3-待看')
/** shots = 这份样本要拍哪几张（全部样本合起来不超过 15 张）。chrome 的 dotmm 走全程，webkit 只走导入和重开。 */
const SAMPLES = {
  dotmm: { file: process.env.DOTMM_ZIP, shots: engine === 'webkit' ? ['画面', '重开'] : ['预览', '画面', '图钉笔记', '重开', '再导预览'], pin: true, reopen: true, again: true },
  mad: { folder: join(samples, 'v13-MAD凡达林只有数据'), shots: ['图1', '图2'], open: 2 },
  steves: { folder: join(samples, 'v0.8-Steves场景'), shots: ['图1', '图2'], open: 2 },
  sablewood: { folder: join(samples, 'v14-Sablewood整本冒险带棋子'), shots: ['笔记树', '图片页', '右栏图片页'], notes: true },
}
const s = SAMPLES[sample], shots = process.env.SHOTS
await mkdir(shots, { recursive: true })
const store = await mkdtemp(join(tmpdir(), 'trpg-e2e-host-'))
const { server, url } = await startStatic({ distDir: process.env.E2E_DIST })
const [, browser, options] = engines.find(([n]) => n === engine)
const ctx = await browser.launchPersistentContext(freshFromBase(engine, `foundry-${engine}-${process.pid}`), { ...options, viewport: { width: 1440, height: 900 } })
const out = { engine, sample }, failures = [], errorsSeen = []
let shown = null
const check = (name, ok, more) => { out[name] = more ?? ok; if (!ok) failures.push(name) }
try {
  // 宿主专用存储：页面发请求，这里落盘
  await ctx.route('http://host.store/**', async (route) => {
    const q = route.request(), u = new URL(q.url()), file = join(store, encodeURIComponent(u.pathname.slice(1)))
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-methods': '*', 'access-control-allow-headers': '*' }
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (u.pathname === '/list') return route.fulfill({ headers, contentType: 'application/json', body: JSON.stringify((await readdir(store)).map(decodeURIComponent)) })
    if (q.method() === 'PUT') { await writeFile(file, q.postDataBuffer() ?? Buffer.alloc(0)); return route.fulfill({ status: 200, headers }) }
    if (q.method() === 'DELETE') { await rm(file, { force: true }); return route.fulfill({ status: 200, headers }) }
    try { return route.fulfill({ headers, body: await readFile(file) }) } catch { return route.fulfill({ status: 404, headers }) }
  })
  await ctx.addInitScript(() => {
    const at = (o) => `http://host.store/${encodeURIComponent(`${o.namespace}~${o.table}~${o.key}`)}`
    const ok = async (r) => { if (!(await r).ok) throw new Error('宿主存储出错') }
    window.__TAURITAVERN__ = { ready: Promise.resolve(), api: { extension: { store: {
      // WebKit 下测试框架拿不到 Blob 请求体（落盘成空文件），先转成字节再发
      setBlob: async (o) => ok(fetch(at(o), { method: 'PUT', body: await o.data.arrayBuffer() })),
      getBlob: async (o) => { const r = await fetch(at(o)); if (!r.ok) throw new Error('没有这个文件'); return r.blob() },
      deleteBlob: (o) => ok(fetch(at(o), { method: 'DELETE' })),
      listBlobKeys: async (o) => (await (await fetch('http://host.store/list')).json()).filter((k) => k.startsWith(`${o.namespace}~${o.table}~`)).map((k) => k.split('~')[2]),
    } } } }
  })
  const page = shown = await ctx.newPage()
  page.setDefaultTimeout(60_000)
  const errors = errorsSeen
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && m.text().includes('trpg-assistant'))) errors.push(m.text().slice(0, 900)) })
  const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
  const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const S = (n) => p._s.get(n); const camp = S('campaign'), map = S('map'), app = S('app'); return ${code} })()`)
  const T = (id) => page.getByTestId(id), shot = async (k) => { if (s.shots.includes(k)) await page.screenshot({ path: join(shots, `${sample}-${engine}-${k}.png`) }) }
  /** 右栏「笔记」页签就地读到了正文（不是空态），右栏标题是那一页 / 那一篇的名字。 */
  const readPinned = async (label, name) => {
    await page.locator('.trpg-window').getByRole('tab', { name: '笔记' }).last().click(); await page.waitForTimeout(2500)
    const got = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return { 正文: [...r.querySelectorAll('.nw-inline')].map((e) => e.innerText.trim()), 标题: r.querySelector('[data-testid="object-pane"] .ob-name, [data-testid="object-pane"] header')?.innerText ?? '' } })
    check(label, got.正文.some((t) => t.length > 0) && got.标题.includes(name), { 图钉名: name, 标题: got.标题.slice(0, 80), 正文: got.正文.map((t) => t.slice(0, 40)) })
  }
  const booted = async () => { await page.waitForFunction(`(() => { try { return !!(${pinia})._s.get('app')?.booted } catch { return false } })()`); await page.waitForTimeout(400) }
  const openMap = async () => {
    if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) await page.locator('.trpg-ball').click()
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图' }).click()
    const w = await page.locator('.trpg-window').boundingBox(); await page.mouse.move(w.x + w.width / 3, w.y + 12); await page.mouse.down(); await page.mouse.move(w.width / 3 + 8, 20, { steps: 4 }); await page.mouse.up()
    const h = await page.locator('.trpg-resize').boundingBox(); await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(1432, 892, { steps: 4 }); await page.mouse.up()
  }
  const facts = () => ev(`(() => { const m = JSON.parse(JSON.stringify(camp.workspace.data.map)); const ids = new Set((m.journal ?? []).map(n => n._id)), pins = m.scenes.flatMap(s => s.notes ?? []); return { maps: m.scenes.length, notes: (m.journal ?? []).length, pins: pins.length, linked: pins.filter(p => ids.has(p.entryId)).length, sources: m.sources.length, text: JSON.stringify(m) } })()`)
  const load = async (tag) => {
    await T('map-top-new').or(T('map-card-add')).first().click(); await T('map-add').waitFor()
    const t0 = Date.now()
    if (s.folder) await T('import-folder-input').setInputFiles(s.folder); else await T('import-file-input').setInputFiles(s.file)
    await T('import-preview').or(T('import-failure')).first().waitFor({ timeout: 240_000 })
    out[`${tag}分析秒`] = Math.round((Date.now() - t0) / 1000)
    if (await T('import-failure').count() && !(await T('import-preview').count())) throw new Error((await T('map-add').innerText()).slice(0, 400))
  }
  const confirm = async (tag) => {
    const t0 = Date.now()
    await T('import-confirm').click()
    await T('map-add').waitFor({ state: 'detached', timeout: 300_000 })
    out[`${tag}落地秒`] = Math.round((Date.now() - t0) / 1000)
  }

  await page.goto(url); await booted()
  await ev(`(async () => { await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '走查', codeSet: 'cn' })); await app.svc().backend.kernel.enter(camp.owner.ownerKey) })()`)
  await openMap()
  await load('首次'); await shot('预览')
  out.预览提示 = (await T('import-problems').count()) ? (await T('import-problems').innerText()).slice(0, 300) : ''
  await confirm('首次')
  await page.waitForTimeout(3000); await shot('画面')
  const first = await facts()
  out.结果 = { maps: first.maps, notes: first.notes, pins: first.pins, linked: first.linked, sources: first.sources }
  check('进了图', first.maps > 0)
  check('图钉都接上', !first.notes || !first.pins || first.linked === first.pins)
  out.宿主文件数 = (await readdir(store)).length
  // 打开几张带墙的图看底图、楼层、墙门
  if (s.open) {
    const ids = await ev(`map.scenes.filter(s => (s.walls ?? []).length).map(s => s._id).slice(0, ${s.open})`)
    for (const [i, id] of ids.entries()) {
      await ev(`(map.open(${JSON.stringify(id)}), 1)`); await page.waitForTimeout(4000); await shot(`图${i + 1}`)
      out[`图${i + 1}`] = await ev(`(() => { const s = map.current; return { name: s.name, levels: s.levels.length, walls: (s.walls ?? []).length } })()`)
    }
  }
  if (s.pin) {
    // 换到另一张带图钉的图，把图钉挪到画面中央，用鼠标点它
    const pin = await ev(`(() => { const sc = map.scenes.filter(x => (x.notes ?? []).length && x._id !== map.current?._id)[0], n = sc.notes[0], g = sc.grid?.size ?? 100, pad = sc.padding ?? 0; const ox = Math.ceil(sc.width * pad / g) * g, oy = Math.ceil(sc.height * pad / g) * g; const note = camp.workspace.data.map.journal.find(j => j._id === n.entryId); return { scene: sc._id, x: n.x - ox, y: n.y - oy, text: n.text ?? '', note: note.name, page: note.pages.find(p => p._id === n.pageId)?.name ?? '' } })()`)
    await ev(`(map.open(${JSON.stringify(pin.scene)}), 1)`); await page.waitForTimeout(3000); await shot('换图')
    await ev(`(map.focusOn({ x: ${pin.x}, y: ${pin.y} }), 1)`); await page.waitForTimeout(2000)
    const box = await page.locator('.trpg-window canvas').first().boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(2500); await shot('图钉笔记')
    await readPinned('点图钉看到笔记', pin.text || pin.page || pin.note); await shot('图钉笔记')
  }
  if (s.notes) {
    await page.locator('.trpg-window').getByRole('tab', { name: '笔记' }).click(); await page.waitForTimeout(1000)
    const info = await ev(`(() => { const m = camp.workspace.data.map; const pinned = new Set(m.scenes.flatMap(s => (s.notes ?? []).map(n => n.entryId))); const pics = m.journal.filter(j => j.pages.some(p => p.type === 'image')); return { loose: m.journal.filter(j => !pinned.has(j._id)).map(j => j.name), pics: pics.map(j => ({ name: j.name, page: j.pages.find(p => p.type === 'image').name })) } })()`)
    out.没有图钉的日志 = info.loose.length; out.带图片页的 = info.pics.length
    // 笔记树默认收着：按「全部展开」
    const all = page.locator('.trpg-window [aria-label*="展开"], .trpg-window [title*="展开"]')
    out.展开键 = await all.evaluateAll((l) => l.map((e) => e.getAttribute('aria-label') ?? e.getAttribute('title')))
    await page.locator('.trpg-window [aria-label="全部展开"], .trpg-window [title="全部展开"]').first().click(); await page.waitForTimeout(800)
    await shot('笔记树')
    const pic = info.pics[0]
    await page.locator('.trpg-window').getByText(pic.page, { exact: true }).first().click(); await page.waitForTimeout(3000); await shot('图片页')
    // 只认这一页自己的图：笔记窗口一次，右栏就地读一次
    const width = (sel) => page.evaluate((sel) => [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll(sel)].map((i) => i.naturalWidth), sel)
    const inWindow = await width('.nw img.nw-pic')
    check('图片页的图出来了（弹窗）', inWindow.some((w) => w > 0), { 页: pic.page, 图宽: inWindow })
    await page.locator('.trpg-window .nw').getByRole('button', { name: '关闭' }).click().catch(async () => page.locator('.trpg-window [aria-label="关闭"]').last().click()); await page.locator('.trpg-window .nw').waitFor({ state: 'detached', timeout: 10000 })
    // 右栏就地读：有图钉的那张图上点图钉。这里用没有图钉的也能读的办法：挂到当前图上看
    { // 原样导入的图钉：右栏「笔记」页签就地读得到
      const o = await ev(`(() => { const m = camp.workspace.data.map; const sc = m.scenes.find(s => (s.notes ?? []).length), n = sc.notes[0]; const j = m.journal.find(x => x._id === n.entryId), p = j.pages.find(x => x._id === n.pageId); const g = sc.grid?.size ?? 100, pad = sc.padding ?? 0; return { scene: sc._id, x: n.x - Math.ceil(sc.width * pad / g) * g, y: n.y - Math.ceil(sc.height * pad / g) * g, text: n.text ?? '', note: j.name, page: p?.name ?? '', type: p?.type ?? '' } })()`)
      await ev(`(map.open(${JSON.stringify(o.scene)}), 1)`); await page.waitForTimeout(2500)
      await ev(`(map.focusOn({ x: ${o.x}, y: ${o.y} }), 1)`); await page.waitForTimeout(2000)
      const b = await page.locator('.trpg-window canvas').first().boundingBox()
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(1500)
      await page.locator('.trpg-window').getByRole('tab', { name: '笔记' }).last().click(); await page.waitForTimeout(2500)
      await readPinned('原样图钉的右栏读得到笔记', o.text || o.page || o.note)
      await page.screenshot({ path: join(shots, `${sample}-${engine}-原样图钉.png`) })
    }
    // 这份样本没有图钉指着图片页：走查里临时把一个图钉改成本插件样式并指过去（只改这次假宿主里的数据），再点它
    const spot = await ev(`(() => { const m = camp.workspace.data.map; const sc = m.scenes.find(s => (s.notes ?? []).length), n = sc.notes[0]; const j = m.journal.find(x => x.pages.some(p => p.type === 'image')), p = j.pages.find(x => x.type === 'image'); camp.updateData(d => ({ ...d, map: { ...d.map, scenes: d.map.scenes.map(s => s._id !== sc._id ? s : { ...s, notes: s.notes.map(x => x._id !== n._id ? x : { ...x, entryId: j._id, pageId: p._id, flags: { ...x.flags, 'trpg-assistant': { ...(x.flags ?? {})['trpg-assistant'], pin: true } } }) }) } })); const g = sc.grid?.size ?? 100, pad = sc.padding ?? 0; return { scene: sc._id, x: n.x - Math.ceil(sc.width * pad / g) * g, y: n.y - Math.ceil(sc.height * pad / g) * g, page: p.name } })()`)
    out.钉着图片页的图钉 = spot ? spot.page : '没有'
    if (spot) {
      await ev(`(map.open(${JSON.stringify(spot.scene)}), 1)`); await page.waitForTimeout(2500)
      await ev(`(map.focusOn({ x: ${spot.x}, y: ${spot.y} }), 1)`); await page.waitForTimeout(2000)
      const box = await page.locator('.trpg-window canvas').first().boundingBox()
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(1500)
      await page.locator('.trpg-window').getByRole('tab', { name: '笔记' }).last().click(); await page.waitForTimeout(2500); await shot('右栏图片页')
      const inline = await width('.nw-inline img.nw-pic')
      check('图片页的图出来了（右栏）', inline.some((w) => w > 0), { 页: spot.page, 图宽: inline })
    }
  }
  if (s.reopen) {
    await page.waitForTimeout(2000)
    await page.reload(); await booted(); await openMap(); await page.waitForTimeout(3000); await shot('重开')
    const back = await facts()
    check('重开还在', back.maps === first.maps && back.notes === first.notes && back.pins === first.pins, { maps: back.maps, notes: back.notes, pins: back.pins })
    if (s.again && engine === 'chrome') {
      await load('再导'); await page.waitForTimeout(3000); await shot('再导预览')
      // 全都默认跳过、没有别的可写时，确认键是灰的
      const off = await T('import-confirm').isDisabled()
      out.再导确认键 = off ? '灰（没有可写的）' : '可点'
      if (off) { await T('map-add').getByRole('button', { name: '取消' }).click(); await T('map-add').waitFor({ state: 'detached' }) } else await confirm('再导')
      await page.waitForTimeout(2000)
      const again = await facts()
      check('再导零写入', again.text === back.text, again.text === back.text ? true : { maps: again.maps, notes: again.notes, sources: again.sources })
    }
  }
  out.报错 = [...new Set(errors)].slice(0, 8)
} catch (error) {
  failures.push(String(error).split('\n')[0]); out.报错 = errorsSeen.slice(0, 8)
  await shown?.screenshot({ path: join(shots, `${sample}-${engine}-9卡住.png`) }).catch(() => undefined)
} finally {
  await ctx.close(); server.close()
  await rm(store, { recursive: true, force: true })
}
console.log(JSON.stringify({ ...out, 没过: failures }, null, 1))
process.exit(failures.length ? 1 : 0)
