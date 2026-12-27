// 单元 3 · B2 浏览器走查（固定脚本）：真导入界面拖模组包 → 预览 → 确认 → 看图 → 重开 → 再导一次。
//   node tests/e2e/foundry-import.mjs <chrome|webkit> <dotmm|mad|steves|sablewood|view>（view = 单元 3 · C 的查看走查）；E2E_DIST=构建目录，DOTMM_ZIP=DOTMM 压缩包，SHOTS=截图目录。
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
  marks: { folder: join(samples, process.env.VIEW_SAMPLE ?? 'v14-Zeitgeist区域和声音'), shots: ['灯标在', '勾掉灯标'], marks: true },
  video: { folder: join(samples, 'v10-HoloGrounds视频底图和声音'), shots: ['视频底图'], video: true },
  light: { folder: join(samples, process.env.VIEW_SAMPLE ?? 'v14-ADayAt'), shots: engine === 'webkit' ? [] : ['夜景开', '近窗远窗', '夜景关'], light: true },
  view: { folder: join(samples, process.env.VIEW_SAMPLE ?? 'v14-Sablewood整本冒险带棋子'), shots: ['挑图', '挑两张', '画面', '其余资料', '原文', '图钉笔记', '出现在', '跳回地图', '勾掉灯标'], view: true },
}
/** 单元 3 · C2 光影走查。 */
async function lightWalk(page, ev, T, shot) {
  const asked = []
  page.on('request', (r) => { if (/light-layer|LightingEngine/i.test(r.url())) asked.push(r.url().split('/').pop()) })
  const picks = await ev(`(() => { const list = camp.workspace.data.map.scenes.map((s) => {
      const d = s.environment?.darknessLevel ?? 0, walls = s.walls ?? [], lights = (s.lights ?? []).filter((l) => !l.hidden && (l.config?.dim || l.config?.bright))
      const unit = s.grid?.distance || 5, cell = s.grid?.size || 100
      const gap = (l, w) => { const [ax, ay, bx, by] = w.c, dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((l.x - ax) * dx + (l.y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(l.x - ax - dx * t, l.y - ay - dy * t) }
      const windows = walls.filter((w) => w.light === 30 && w.threshold?.light > 0)
      let near = null, best = Infinity, through = 0, stopped = 0
      for (const l of lights) for (const w of windows) {
        const g = gap(l, w), limit = (w.threshold.light * cell) / unit
        if (g >= (l.config.dim * cell) / unit) continue
        if (g < limit) { through++; if (l.config.dim >= 15 && g > 20 && g < best) { best = g; near = l } } else stopped++
      }
      return { id: s._id, name: s.name, d, lights: lights.length, windows: windows.length, through, stopped, gap: Math.round(best), lamp: (near ?? lights[0]) && { x: (near ?? lights[0]).x, y: (near ?? lights[0]).y }, pad: s.padding ?? 0, w: s.width, h: s.height, cell }
    })
    const dark = list.filter((s) => s.d >= 0.4 && s.lights).sort((a, b) => Math.min(b.through, b.stopped) - Math.min(a.through, a.stopped) || b.lights - a.lights)
    return { night: dark[0], other: dark[1], plain: list.find((s) => !s.d && !s.lights), dark: dark.length } })()`)
  out.挑的图 = picks
  const { night, other, plain } = picks
  if (!night) { check('样本里有夜景', false); return }
  const open = async (id, ms = 4000) => { await ev(`(map.open(${JSON.stringify(id)}), map.setSight('full'), 1)`); await page.waitForTimeout(ms) }
  if (plain) { asked.length = 0; await open(plain.id); check('无光图没请求引擎文件', !asked.length && !(await T('map-light').count()) && !(await T('map-light-toggle').count()), asked.slice(0, 3)) }
  await open(night.id, 8000)
  check('夜景有光层和开关', (await T('map-light').count()) === 1 && (await T('map-light-toggle').count()) === 1)
  /** 光层认的屏幕换算和底图实际摆的地方差几个像素（左上、右上、左下三点）。 */
  const aligned = async (label) => {
    await page.waitForTimeout(800)
    const got = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot, box = r.querySelector('[data-testid="map-light"]'), img = r.querySelector('.mn-basepic'), host = r.querySelector('.mn-canvas__host'); if (!box || !img) return null; const [ox, oy, k] = box.dataset.at.split(',').map(Number), a = img.getBoundingClientRect(), h = host.getBoundingClientRect(), w = img.naturalWidth || img.videoWidth; return { at: [ox, oy, k], img: [a.left - h.left, a.top - h.top, a.width, a.height], w } })
    const scene = await ev(`({ w: map.current.width, h: map.current.height })`)
    const off = got && Math.max(Math.abs(got.img[0] - got.at[0]), Math.abs(got.img[1] - got.at[1]), Math.abs(got.img[0] + got.img[2] - (got.at[0] + scene.w * got.at[2])), Math.abs(got.img[1] + got.img[3] - (got.at[1] + scene.h * got.at[2])))
    check(`对齐-${label}`, off !== null && off < 1.5, off === null ? '没有光层或底图' : Math.round(off * 100) / 100)
  }
  await aligned('整图'); await shot('夜景开')
  // 放大到灯和窗跟前
  const lampAt = async () => page.evaluate(({ lamp, night }) => { const r = document.querySelector('#trpg-assistant-root').shadowRoot, [ox, oy, k] = r.querySelector('[data-testid="map-light"]').dataset.at.split(',').map(Number), h = r.querySelector('.mn-canvas__host').getBoundingClientRect(), off = (side) => Math.ceil((side * night.pad) / night.cell) * night.cell; return { x: h.left + ox + (lamp.x - off(night.w)) * k, y: h.top + oy + (lamp.y - off(night.h)) * k, k } }, { lamp: night.lamp, night })
  for (let i = 0; i < 12; i++) { const at = await lampAt(); if (at.k >= 0.3) break; await page.mouse.move(at.x, at.y); await page.mouse.wheel(0, -300); await page.waitForTimeout(350) }
  await ev(`(map.setHidden([...map.hiddenKeys, '+obj:window']), 1)`) // 这一张把窗线画出来，看得出哪边是窗
  await page.waitForTimeout(1500); await aligned('放大'); await shot('近窗远窗')
  await ev(`(map.setHidden([...map.hiddenKeys].filter((k) => k !== '+obj:window')), 1)`)
  await T('map-light-toggle').click(); await page.waitForTimeout(800)
  check('关掉后光层撤掉', (await T('map-light').count()) === 0)
  await shot('夜景关')
  await T('map-light-toggle').click(); await page.waitForTimeout(3000)
  check('再开回来', (await T('map-light').count()) === 1)
  // 光层不接鼠标：开着光影点门标，照样选中那扇门
  const door = await ev(`(() => { const s = map.current, box = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="map-light"]'), [ox, oy, k] = box.dataset.at.split(',').map(Number), h = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.mn-canvas__host').getBoundingClientRect(), cell = s.grid?.size || 100, off = (side) => Math.ceil((side * (s.padding ?? 0)) / cell) * cell
    for (const w of s.walls) { if (w.door !== 1) continue; const x = h.left + ox + ((w.c[0] + w.c[2]) / 2 - off(s.width)) * k, y = h.top + oy + ((w.c[1] + w.c[3]) / 2 - off(s.height)) * k; if (x > h.left + 150 && x < h.right - 150 && y > h.top + 150 && y < h.bottom - 150) return { x, y, id: w._id } } return null })()`)
  if (door) { await page.mouse.click(door.x, door.y); await page.waitForTimeout(1200); const got = await ev(`JSON.stringify([map.selected, map.pickedThing, !!map.overlapCard])`); check('开着光影能点中门', got.includes(door.id) || got.endsWith('true]'), got) } else check('开着光影能点中门', false, '画面里没找到门')
  const ear = T('map-ear-left').first()
  await ear.click(); await aligned('收左栏'); await ear.click(); await page.waitForTimeout(800)
  // 三档画质：全局设置里改，马上生效；不写进存档
  const before = await ev(`JSON.stringify(camp.workspace.data.map)`)
  for (const q of ['saver', 'high', 'balanced']) {
    const nav = page.locator('.trpg-window nav')
    await nav.getByRole('button', { name: '设置' }).click()
    if (await T('settings-map').count()) await T('settings-map').click()
    await T(`light-quality-${q}`).click()
    await nav.getByRole('button', { name: '地图' }).click(); await page.waitForTimeout(5000)
    const got = await page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="map-light"]')?.dataset.quality ?? '')
    check(`画质-${q}`, got === q, got)
  }
  check('开关画质不进存档', before === (await ev(`JSON.stringify(camp.workspace.data.map)`)))
  if (other) for (let i = 0; i < 5; i++) { await open(other.id, 1500); await open(night.id, 1500) }
  await page.waitForTimeout(3000)
  const gl = await page.evaluate(() => window.__gl.filter((x) => !x.gl.isContextLost()).map((x) => `${x.canvas.width}x${x.canvas.height}${x.canvas.isConnected ? '' : ' 离屏'}`))
  check('切图 10 次后只剩一个在页面上的显卡上下文', gl.filter((x) => !x.includes('离屏')).length === 1, gl)
  // 限知
  await ev(`(map.setSight('limited'), 1)`); await page.waitForTimeout(3000)
  check('限知也有光', (await T('map-light').count()) === 1 && (await T('map-light-toggle').count()) === 1)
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
  // 光影走查：记下建过哪些显卡上下文
  await ctx.addInitScript(() => { const all = window.__gl = []; const old = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...more) { const gl = old.call(this, kind, ...more); if (gl && /webgl/.test(kind) && !all.some((x) => x.gl === gl)) all.push({ gl, canvas: this }); return gl } })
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
  if (s.view) {
    // 挑 2 张带图钉的图：先全不勾，再勾两张，勾上余料
    const picker = T('pack-picker').first()
    await picker.scrollIntoViewIfNeeded(); await shot('挑图')
    const rows = await picker.getByTestId('pack-pick-map').allInnerTexts()
    out.可挑的图 = rows.map((t) => t.replace(/\s+/g, ' ').slice(0, 60))
    const score = (t) => Number(/图钉 (\d+)/.exec(t)?.[1] ?? 0)
    const two = rows.map((t, i) => [score(t), i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1])
    await picker.getByTestId('pack-pick-all').click()
    for (const i of two) await picker.getByTestId('pack-pick-map').nth(i).locator('input').click()
    await picker.getByTestId('pack-pick-extras').click()
    await page.waitForFunction(() => !document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="import-confirm"]').disabled, null, { timeout: 120_000 })
    await picker.getByTestId('pack-pick-rest').scrollIntoViewIfNeeded(); await shot('挑两张')
    out.已选 = await picker.getByTestId('pack-pick-count').innerText(); out.余料行 = await picker.getByTestId('pack-pick-rest').innerText()
  }
  await confirm('首次')
  await page.waitForTimeout(3000); await shot('画面')
  const first = await facts()
  out.结果 = { maps: first.maps, notes: first.notes, pins: first.pins, linked: first.linked, sources: first.sources }
  check('进了图', first.maps > 0)
  check('图钉都接上', !first.notes || !first.pins || first.linked === first.pins)
  if (s.light) await lightWalk(page, ev, T, shot)
  out.宿主文件数 = (await readdir(store)).length
  // 打开几张带墙的图看底图、楼层、墙门
  if (s.open) {
    const ids = await ev(`map.scenes.filter(s => (s.walls ?? []).length).map(s => s._id).slice(0, ${s.open})`)
    for (const [i, id] of ids.entries()) {
      await ev(`(map.open(${JSON.stringify(id)}), 1)`); await page.waitForTimeout(4000); await shot(`图${i + 1}`)
      out[`图${i + 1}`] = await ev(`(() => { const s = map.current; return { name: s.name, levels: s.levels.length, walls: (s.walls ?? []).length } })()`)
    }
  }
  if (s.view) {
    check('只进了挑的两张', first.maps === 2, first.maps)
    const info = await ev(`(() => { const m = camp.workspace.data.map; const sc = [...m.scenes].sort((a, b) => (b.notes ?? []).length - (a.notes ?? []).length)[0]; const g = sc.grid?.size ?? 100, pad = sc.padding ?? 0, ox = Math.ceil(sc.width * pad / g) * g, oy = Math.ceil(sc.height * pad / g) * g; const n = (sc.notes ?? [])[0]; const j = n && m.journal.find(x => x._id === n.entryId); return { scene: sc._id, name: sc.name, x: n ? n.x - ox : null, y: n ? n.y - oy : null, note: j?.name ?? '', page: j?.pages.find(p => p._id === n.pageId)?.name ?? j?.pages[0]?.name ?? '', text: n?.text ?? '', walls: (sc.walls ?? []).length, lights: (sc.lights ?? []).length, tokens: (sc.tokens ?? []).length, regions: (sc.regions ?? []).length, pins: (sc.notes ?? []).length } })()`)
    out.看的图 = info
    await ev(`(map.open(${JSON.stringify(info.scene)}), map.setSight('full'), 1)`); await page.waitForTimeout(5000); await shot('画面')
    // 其余资料：地图树右键 → 地图设置 → 文件与数据
    const win = page.locator('.trpg-window')
    await win.getByTestId('map-tree').getByText(info.name, { exact: true }).first().click({ button: 'right' })
    await page.getByRole('menuitem', { name: '地图设置…' }).click()
    await page.getByRole('tab', { name: '文件与数据' }).or(page.getByRole('button', { name: '文件与数据' })).first().click()
    await T('set-pack-extras').scrollIntoViewIfNeeded(); await T('set-pack-extras-open').first().click()
    await T('pack-extras').waitFor(); await page.waitForTimeout(2500); await shot('其余资料')
    out.其余资料行 = (await T('pack-extras-tree').innerText()).replace(/\s+/g, ' ').slice(0, 200)
    await T('pack-extras-tree').getByRole('treeitem').nth(1).click(); await T('pack-raw').waitFor(); await page.waitForTimeout(500); await shot('原文')
    for (let i = 0; i < 3 && await T('map-settings').or(T('pack-extras')).or(T('pack-raw')).count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400) }
    for (let i = 0; i < 3 && await T('set-files').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(400) }
    // 点图钉 → 笔记 → 从笔记跳回地图
    if (info.x !== null) {
      await ev(`(map.focusOn({ x: ${info.x}, y: ${info.y} }), 1)`); await page.waitForTimeout(2000)
      const box = await win.locator('canvas').first().boundingBox()
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(2000)
      await readPinned('点图钉看到笔记', info.text || info.page || info.note); await shot('图钉笔记')
      await page.keyboard.press('Escape'); await ev(`(map.focusOn({ x: 0, y: 0 }), 1)`)
      await win.getByRole('tab', { name: '笔记' }).first().click(); await page.waitForTimeout(1500)
      await win.locator('[aria-label="全部展开"], [title="全部展开"]').first().click(); await page.waitForTimeout(800)
      await win.getByText(info.page || info.note, { exact: true }).first().click(); await page.waitForTimeout(2500); await shot('出现在')
      const where = T('note-where')
      out.出现在 = (await where.count()) ? (await where.first().innerText()).replace(/\s+/g, ' ').slice(0, 200) : '没有笔记窗口'
      await where.first().locator('button.nw-name').first().click(); await page.waitForTimeout(3000); await shot('跳回地图')
    } else out.图钉 = '这两张图没有图钉'
  }
  if (s.marks) {
    // 灯最多的一张：看灯标、区域；左栏勾掉灯标
    const info = await ev(`(() => { const m = camp.workspace.data.map; const sc = [...m.scenes].sort((a, b) => (b.lights ?? []).length - (a.lights ?? []).length)[0]; return { scene: sc._id, name: sc.name, walls: (sc.walls ?? []).length, lights: (sc.lights ?? []).length, regions: (sc.regions ?? []).length } })()`)
    out.看的图 = info
    await ev(`(map.open(${JSON.stringify(info.scene)}), map.setSight('full'), 1)`); await page.waitForTimeout(6000)
    const win = page.locator('.trpg-window')
    await win.getByRole('tab', { name: '要素' }).first().click(); await page.waitForTimeout(1200)
    const box = (name) => win.getByTestId('map-feat-tree').getByRole('treeitem').filter({ hasText: new RegExp(`^\\s*${name}`) }).first().locator('input, [role="checkbox"]').first()
    await box('光源').click(); await box('区域').click(); await page.waitForTimeout(2500); await shot('灯标在')
    await box('光源').click(); await page.waitForTimeout(2000); await shot('勾掉灯标')
  }
  if (s.video) {
    const info = await ev(`(() => { const m = camp.workspace.data.map; const where = (v, at) => typeof v === 'string' ? (/webm|mp4/i.test(v) ? [at + '=' + v.slice(-50)] : []) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => where(x, at + '.' + k)) : []; const hits = m.scenes.map(s => ({ scene: s._id, name: s.name, at: where(s, '') })).filter(x => x.at.length); const base = hits.find(x => x.at.some(a => /background|levels/.test(a))) ?? hits[0]; return base ? { ...base, at: base.at.slice(0, 3), 带视频的图: hits.length } : null })()`)
    out.视频图 = info
    check('样本里有视频底图', !!info)
    if (info) {
      await ev(`(map.open(${JSON.stringify(info.scene)}), 1)`); await page.waitForTimeout(8000); await shot('视频底图')
      out.画面里的视频 = await page.evaluate(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('video')].map((v) => ({ 宽: v.videoWidth, 在放: !v.paused })))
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
