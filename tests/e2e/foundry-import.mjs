// 单元 3 · B2 浏览器走查（固定脚本）：真导入界面拖模组包 → 预览 → 确认 → 看图 → 重开 → 再导一次。
//   node tests/e2e/foundry-import.mjs <chrome|webkit> <dotmm|mad|steves|sablewood|view>（view = 单元 3 · C 的查看走查）；E2E_DIST=构建目录，DOTMM_ZIP=DOTMM 压缩包，SHOTS=截图目录。
//   假宿主带 api.extension.store，文件写进临时目录，跑完删。
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { startStatic, root } from './library/static.mjs'
import { E2E_PORT, engines, freshFromBase } from './library/chain-common.mjs'

const [engine, sample] = process.argv.slice(2)
const samples = join(root, 'work/map-samples/单元3-待看')
const IMG = '/Users/xxx/DND- reference（DO NO DELETE！）/5etools-img-main' // 只读：书里的图从本机取
/** shots = 这份样本要拍哪几张（全部样本合起来不超过 15 张）。chrome 的 dotmm 走全程，webkit 只走导入和重开。 */
const SAMPLES = {
  dotmm: { file: process.env.DOTMM_ZIP, shots: engine === 'webkit' ? ['画面', '重开'] : ['预览', '画面', '图钉笔记', '重开', '再导预览'], pin: true, reopen: true, again: true },
  mad: { folder: join(samples, 'v13-MAD凡达林只有数据'), shots: ['图1', '图2'], open: 2 },
  steves: { folder: join(samples, 'v0.8-Steves场景'), shots: ['图1', '图2'], open: 2 },
  sablewood: { folder: join(samples, 'v14-Sablewood整本冒险带棋子'), shots: ['笔记树', '图片页', '右栏图片页'], notes: true },
  marks: { folder: join(samples, process.env.VIEW_SAMPLE ?? 'v14-Zeitgeist区域和声音'), shots: ['灯标在', '勾掉灯标'], marks: true },
  video: { folder: join(samples, 'v10-HoloGrounds视频底图和声音'), shots: ['视频底图'], video: true },
  light: { folder: join(samples, process.env.VIEW_SAMPLE ?? 'v14-ADayAt'), shots: engine === 'webkit' ? [] : ['夜景开', '近窗远窗', '夜景关'], walk: 'light' },
  fail: { folder: join(samples, 'v14-ADayAt'), shots: engine === 'webkit' ? [] : ['流畅档', '高画质', '窄屏'], walk: 'fail' },
  levels: { folder: join(samples, 'v14-Zeitgeist区域和声音'), shots: engine === 'webkit' ? [] : ['头顶盖灯'], walk: 'levels' },
  daynight: { file: process.env.UVTT_DIR && ['cave day', 'cave night', 'cave lit'].map((n) => join(process.env.UVTT_DIR, `${n}.dd2vtt`)), shots: [], walk: 'daynight' },
  folder: { file: process.env.UVTT_DIR && ['cave day'].map((n) => join(process.env.UVTT_DIR, `${n}.dd2vtt`)), shots: ['文件夹菜单'], walk: 'folder' },
  pl: { book: 'PL', shots: ['轮廓'], walk: 'pl' },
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
/** 单元 3 · C2 的走查补项。 */
const born = Date.now()
const root$ = `document.querySelector('#trpg-assistant-root').shadowRoot`
const lit = (page) => page.evaluate(`(() => { const r = ${root$}, box = r.querySelector('[data-testid="map-light"]'), b = r.querySelector('[data-testid="map-light-toggle"]'); return { layer: !!box, quality: box?.dataset.quality ?? '', toggle: !!b, disabled: !!b?.disabled, title: b?.title ?? '' } })()`)
/** 画布中间那块（躲开工具条和缩放钮）。 */
const snap = async (page, ev) => { await ev(`(S('toast').toasts.splice(0), 1)`); await page.waitForTimeout(600); const b = await page.locator('.mn-canvas__host').boundingBox(); return page.screenshot({ clip: { x: b.x + 70, y: b.y + 90, width: b.width - 160, height: b.height - 150 } }) }
/** 两张图不一样的像素占比；inside = 只看这些像素（布尔数组的下标）。 */
const differ = (page, a, b, mask, tolerance = 6) => page.evaluate(async ([a, b, mask, tolerance]) => {
  const px = async (s) => { const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, bmp.width, bmp.height).data }
  const [x, y] = [await px(a), await px(b)]
  const off = (i, p, q, t) => Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])) > t
  const m = mask && [await px(mask[0]), await px(mask[1])]
  let n = 0, total = 0
  for (let i = 0; i < x.length; i += 4) { if (m && !off(i, m[0], m[1], 40)) continue; total++; if (off(i, x, y, tolerance)) n++ }
  return { share: total ? n / total : 0, total }
}, [a.toString('base64'), b.toString('base64'), mask?.map((v) => v.toString('base64')) ?? null, tolerance])
const openScene = async (page, ev, id, ms = 5000) => { await ev(`(map.open(${JSON.stringify(id)}), map.setSight('full'), 1)`); await page.waitForTimeout(ms) }
/** 把场景里的一点放到画面中间并放大到 zoom（走真滚轮）。 */
const zoomTo = async (page, ev, p, zoom) => {
  for (let i = 0; i < 14; i++) {
    const at = await ev(`(() => { const s = map.current, r = ${root$}, box = r.querySelector('[data-testid="map-light"]'), [ox, oy, k] = box.dataset.at.split(',').map(Number), h = r.querySelector('.mn-canvas__host').getBoundingClientRect(), cell = s.grid?.size || 100, off = (side) => Math.ceil((side * (s.padding ?? 0)) / cell) * cell; return { x: h.left + ox + (${p.x} - off(s.width)) * k, y: h.top + oy + (${p.y} - off(s.height)) * k, k } })()`)
    if (at.k >= zoom) break
    await page.mouse.move(at.x, at.y); await page.mouse.wheel(0, -300); await page.waitForTimeout(350)
  }
  await page.waitForTimeout(1200)
}
const aligned = async (page, ev, check, label) => {
  await page.waitForTimeout(900)
  const off = await ev(`(() => { const r = ${root$}, box = r.querySelector('[data-testid="map-light"]'), img = r.querySelector('.mn-basepic'), host = r.querySelector('.mn-canvas__host'); if (!box || !img) return null; const [ox, oy, k] = box.dataset.at.split(',').map(Number), a = img.getBoundingClientRect(), h = host.getBoundingClientRect(), x = a.left - h.left, y = a.top - h.top, w = map.current.width * k, ht = map.current.height * k; return Math.max(Math.abs(x - ox), Math.abs(y - oy), Math.abs(x + a.width - ox - w), Math.abs(y + a.height - oy - ht)) })()`)
  check(`对齐-${label}`, off !== null && off < 0.5, off === null ? '没有光层或底图' : Math.round(off * 1000) / 1000)
}
const darkScenes = (ev) => ev(`camp.workspace.data.map.scenes.map((s) => { const lights = (s.lights ?? []).filter((l) => !l.hidden && (l.config?.dim || l.config?.bright)); const moving = lights.filter((l) => ['torch', 'flame', 'pulse', 'energy'].includes(l.config?.animation?.type)); return { id: s._id, name: s.name, d: s.environment?.darknessLevel ?? 0, lights: lights.length, moving: moving.length, lamp: lights[0] && { x: lights[0].x, y: lights[0].y }, flame: moving[0] && { x: moving[0].x, y: moving[0].y }, levels: s.levels.map((l) => l._id), heads: (s.tiles ?? []).filter((t) => (t.elevation ?? 0) >= (s.foregroundElevation ?? 20) && !t.hidden).length, w: s.width, h: s.height, walls: (s.walls ?? []).length } })`)

const WALKS = {
  async fail({ page, ev, T, shot, check, out, booted }) {
    const list = await darkScenes(ev), dark = list.filter((x) => x.d >= 0.4 && x.lights).sort((a, b) => b.moving - a.moving || b.lights - a.lights)
    const night = dark[0], other = dark[1]
    out.用的图 = { 夜景: night.name, 带动画的灯: night.moving, 另一张: other?.name }
    await openScene(page, ev, night.id, 8000)
    await zoomTo(page, ev, night.flame ?? night.lamp, 0.35)
    const pickQuality = async (q) => {
      const nav = page.locator('.trpg-window nav'); await nav.getByRole('button', { name: '设置' }).click()
      await T('settings-map').or(T('settings-map-page')).first().waitFor(); if (await T('settings-map').count()) await T('settings-map').click()
      await T(`light-quality-${q}`).click(); await nav.getByRole('button', { name: '地图' }).click(); await page.waitForTimeout(6000)
    }
    // 三档同一处各一张
    for (const [q, name] of [['saver', '流畅档'], ['high', '高画质']]) {
      await ev(`(map.open(${JSON.stringify(night.id)}), 1)`)
      await pickQuality(q)
      if (process.env.STEPS) console.error(`${Math.round((Date.now() - born) / 1000)}秒 画质 ${q}`, JSON.stringify(await lit(page)))
      await shot(name)
    }
    await pickQuality('balanced')
    // 减少动态效果：不闪（先证明平时会闪，这条才算数）
    const twice = async () => { const a = await snap(page, ev); await page.waitForTimeout(700); return (await differ(page, a, await snap(page, ev), null, 0)).share }
    const moving = await twice()
    await page.emulateMedia({ reducedMotion: 'reduce' }); await T('map-light-toggle').click(); await T('map-light-toggle').click(); await page.waitForTimeout(5000)
    const still = await twice()
    // 显卡重画偶尔差一级颜色，肉眼看不出：不到千分之一的像素算没动，平时闪的要多出十倍以上
    check('减少动态效果不闪', still < 0.001 && moving > Math.max(0.001, still * 10), { 平时两帧不同: moving, 减少动态时: still })
    // 丢一次显卡上下文再恢复
    await T('map-light-toggle').click(); const plain = await snap(page, ev); await T('map-light-toggle').click(); await page.waitForTimeout(5000)
    const before = await snap(page, ev)
    check('开光影和关掉画面不同（下面的比较才有意义）', (await differ(page, plain, before)).share > 0.2)
    const lose = () => page.evaluate(`(() => { const c = ${root$}.querySelector('[data-testid="map-light"] canvas'); window.__ext = c.getContext('webgl2').getExtension('WEBGL_lose_context'); window.__ext.loseContext() })()`)
    const restore = async () => { await page.evaluate(() => window.__ext.restoreContext()); await page.waitForTimeout(4000) }
    await lose(); await page.waitForTimeout(1200)
    check('丢上下文的那会儿画面照常（等于没有光影）', (await differ(page, plain, await snap(page, ev))).share === 0)
    await restore()
    const back = await differ(page, before, await snap(page, ev))
    check('丢一次再恢复，光回来', back.share < 0.02 && (await lit(page)).quality === 'balanced', back.share)
    await ev(`(S('toast').toasts.splice(0), 1)`)
    await lose()
    const said = await page.waitForFunction(`(() => { const t = [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map((e) => e.__vue_app__).find(Boolean).config.globalProperties.$pinia._s.get('toast').toasts.map((x) => x.message).join('|'); return t.includes('改用') && t })()`, null, { timeout: 8000 }).then((h) => h.jsonValue(), () => '')
    await page.waitForTimeout(4000)
    const now = await lit(page), kept = await page.evaluate(() => JSON.parse(localStorage.getItem('trpg-assistant:map-light-v1') ?? '{}').quality ?? '默认')
    check('连丢两次降一档并提示，选的画质不变', now.quality === 'saver' && said.includes('这张图太大，已改用流畅画质') && kept === 'balanced', { 现在: now.quality, 提示: said, 存的: kept })
    // 流畅档也失败
    await lose(); await restore(); await lose(); await page.waitForTimeout(3000)
    const gone = await lit(page), same = await differ(page, plain, await snap(page, ev))
    check('流畅也不行：光层撤掉、画面和关掉逐像素一样、◐ 灰', !gone.layer && gone.disabled && gone.title === '这张图画不出光影' && same.share === 0, { ...gone, 不同像素占比: same.share })
    if (other) { await openScene(page, ev, other.id, 7000); const next = await lit(page); check('换一张图又有光（画质回到选的那档）', next.layer && !next.disabled && next.quality === 'balanced', next); await openScene(page, ev, night.id, 7000); const again = await lit(page); check('切回原来那张会再试', again.layer && !again.disabled && again.quality === 'balanced', again) }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    // 显卡画布建不起来
    await page.evaluate(() => localStorage.setItem('e2eNoGl', '1'))
    await page.reload(); await booted()
    if (!(await ev(`S('ui').windowOpen`))) await page.locator('.trpg-ball').click()
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图' }).click(); await openScene(page, ev, night.id, 7000)
    const none = await lit(page), words = await ev(`S('toast').toasts.map((t) => t.message).join('|')`), picture = await page.locator('.mn-basepic').count()
    check('没有 WebGL：直接灰、不弹降档、地图照常', !none.layer && none.disabled && none.title === '这台设备画不出光影' && !words.includes('改用') && picture > 0, { ...none, 提示: words, 底图: picture })
    await page.evaluate(() => localStorage.removeItem('e2eNoGl'))
    // 窄屏
    await page.setViewportSize({ width: 390, height: 844 }); await page.reload(); await booted()
    if (!(await ev(`S('ui').windowOpen`))) await page.locator('.trpg-ball').click()
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图' }).click(); await openScene(page, ev, night.id, 8000)
    const boxes = await page.evaluate(`(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const of = (id) => { const e = r.querySelector('[data-testid="' + id + '"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, w: b.width, h: b.height, t: b.top, b: b.bottom } }; return { toggle: of('map-light-toggle'), scale: of('map-scale'), grid: of('map-grid-toggle') } })()`)
    const fit = boxes.toggle && boxes.scale && boxes.toggle.w > 0 && boxes.toggle.r <= 390 && boxes.scale.l >= 0 && boxes.scale.w > 40 && boxes.scale.r <= boxes.toggle.l + 1
    check('窄屏：◐ 看得到、不挤掉比例尺', !!fit, boxes)
    await shot('窄屏')
    const had = (await lit(page)).layer; await T('map-light-toggle').click(); await page.waitForTimeout(1500)
    check('窄屏：◐ 点得到', had && !(await lit(page)).layer)
    await T('map-light-toggle').click()
  },
  async levels({ page, ev, T, shot, check, out }) {
    const list = await darkScenes(ev)
    const many = list.filter((x) => x.levels.length >= 2 && x.lights).sort((a, b) => b.levels.length - a.levels.length || b.lights - a.lights)
    out.多层带灯的图 = many.length
    if (!many.length) { check('样本里有多层带灯的图', false, list.filter((x) => x.levels.length >= 2).length); return }
    const scene = many[0]
    out.用的图 = { name: scene.name, 层: scene.levels.length, 灯: scene.lights }
    await openScene(page, ev, scene.id, 8000)
    for (const [i, level] of scene.levels.entries()) {
      await ev(`(map.openLevel(${JSON.stringify(level)}), 1)`); await page.waitForTimeout(6000)
      const now = await lit(page)
      if (now.layer) await aligned(page, ev, check, `第${i + 1}层`); else out[`第${i + 1}层`] = '这层没有光影数据'
    }
    // 头顶：找一层勾上「头顶」后有图的
    let found = null
    for (const s of list.filter((x) => x.lights).sort((a, b) => b.heads - a.heads).slice(0, 8)) {
      await openScene(page, ev, s.id, 2500)
      for (const level of s.levels) {
        await ev(`(map.openLevel(${JSON.stringify(level)}), 1)`)
        const n = await ev(`map.sceneObjects.items.filter((i) => i.category === 'head').length`)
        if (n && await ev(`!!map.sceneObjects.lighting`)) { found = { ...s, level, n }; break }
      }
      if (found) break
    }
    if (!found) { check('样本里有盖得住灯的头顶', false); return }
    out.头顶用的图 = { name: found.name, 头顶件数: found.n }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openScene(page, ev, found.id, 7000); await ev(`(map.openLevel(${JSON.stringify(found.level)}), 1)`); await page.waitForTimeout(6000)
    const headOn = `(map.setHidden([...map.hiddenKeys, '+obj:head@' + map.level._id]), 1)`
    const offNoHead = await (async () => { await T('map-light-toggle').click(); return snap(page, ev) })()
    await ev(headOn); await page.waitForTimeout(3000)
    const offHead = await snap(page, ev)
    await T('map-light-toggle').click(); await page.waitForTimeout(6000)
    const onHead = await snap(page, ev)
    const under = await differ(page, offHead, onHead, [offNoHead, offHead]), all = await differ(page, offHead, onHead)
    check('头顶那块不受光影影响', under.total > 500 && under.share < 0.1 && all.share > under.share, { 头顶像素: under.total, 头顶里变了的占比: under.share, 整块画面变了的占比: all.share })
    await shot('头顶盖灯')
  },
  // 返修 Y1：中间文件夹，真鼠标改名、拖动、删除、撤销
  async folder({ page, ev, T, check, out, shot }) {
    const made = await ev(`(async () => { const other = await map.createAtlas('乙集'); const m = camp.workspace.data.map, top = m.folders.find((f) => !f.folder && f._id !== other)._id
      const box = (id, name, up) => ({ ...JSON.parse(JSON.stringify(m.folders.find((f) => f._id === top))), _id: id, name, folder: up, sort: 100 })
      camp.updateData((data) => ({ ...data, map: { ...data.map, folders: [...data.map.folders, box('chapter000000001', '外层', top), box('chapter000000002', '里层', 'chapter000000001')], scenes: data.map.scenes.map((s) => ({ ...s, folder: 'chapter000000002' })) } }))
      return { top, other } })()`)
    await page.waitForTimeout(800)
    const tree = page.getByTestId('map-tree'), row = (name) => tree.getByText(name, { exact: true }).first()
    const folders = () => ev(`JSON.stringify(camp.workspace.data.map.folders.filter((f) => f.folder).map((f) => [f.name, f.folder]))`)
    const sceneAt = () => ev(`camp.workspace.data.map.scenes[0].folder`)
    if (!(await row('里层').count())) await T('map-tree-all').first().click().catch(() => undefined)
    await row('外层').click({ button: 'right' }); await page.waitForTimeout(500)
    const items = await page.evaluate(`[...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[role="menuitem"]')].map((e) => e.innerText.split('\\n')[0])`)
    check('中间文件夹有菜单', ['改名', '整理位置', '删除…'].every((x) => items.some((i) => i.startsWith(x))), items)
    await shot('文件夹菜单')
    await page.getByRole('menuitem', { name: /改名/ }).click(); await T('tv-rename').fill('改过名'); await page.keyboard.press('Enter'); await page.waitForTimeout(800)
    check('改名', (await folders()).includes('改过名'), await folders())
    const a = await row('里层').boundingBox(), b = await row('乙集').boundingBox()
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 }); await page.waitForTimeout(400); await page.mouse.up(); await page.waitForTimeout(1200)
    check('真鼠标拖到别的地图集，里面的图跟着走', (await folders()).includes(`["里层","${made.other}"]`) && (await sceneAt()) === 'chapter000000002', await folders())
    const before = await folders()
    await ev(`(S('toast').toasts.splice(0), 1)`)
    if (!(await row('里层').isVisible())) await T('map-tree-all').first().click()
    await row('里层').click({ button: 'right' }); await page.getByRole('menuitem', { name: /删除/ }).click(); await T('delete-group-keep').check(); await T('delete-group-go').click(); await page.waitForTimeout(1200)
    check('只删文件夹：图上提到地图集', (await sceneAt()) === made.other && !(await folders()).includes('里层'), await folders())
    await page.getByRole('button', { name: '撤销' }).first().click(); await page.waitForTimeout(1500)
    check('撤销后和删前一样', (await folders()) === before && (await sceneAt()) === 'chapter000000002', await folders())
    out.树 = await tree.innerText()
  },
  async daynight({ page, ev, check, out }) {
    const scene = await ev(`(() => { const s = camp.workspace.data.map.scenes[0]; return { id: s._id, maps: camp.workspace.data.map.scenes.length, versions: (s.levels[0].flags?.['trpg-assistant']?.versions ?? []).map((v) => ({ id: v.id, name: v.name, env: v.environment })) } })()`)
    out.版本 = scene
    check('导成一张图三个版本', scene.maps === 1 && scene.versions.length === 3, scene.maps)
    await openScene(page, ev, scene.id, 5000)
    const seen = {}
    for (const v of scene.versions) {
      await ev(`map.switchLevelVersion(map.current._id, map.level._id, ${JSON.stringify(v.id)})`)
      await page.waitForTimeout(5000)
      const l = await lit(page), dark = await ev(`map.sceneObjects.lighting?.darkness ?? null`)
      const b = await snap(page, ev)
      const mean = await page.evaluate(async (s) => { const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(bmp.width, bmp.height), g = c.getContext('2d'); g.drawImage(bmp, 0, 0); const d = g.getImageData(0, 0, bmp.width, bmp.height).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2]; return Math.round(sum / (d.length / 4) / 3) }, b.toString('base64'))
      seen[v.name] = { 暗度: dark, 光层: l.layer, 开关: l.toggle, 画面亮度: mean }
    }
    out.各版 = seen
    const all = Object.entries(seen), night = all.find(([n]) => /night/i.test(n))?.[1], day = all.find(([n]) => /day/i.test(n))?.[1], baked = all.find(([n]) => /lit/i.test(n))?.[1]
    check('夜晚比白天暗', !!night?.光层 && !!day && night.画面亮度 < day.画面亮度, seen)
    check('画进图里的那版：◐ 在、默认不叠光', !!baked && !baked.光层 && !!baked.开关, baked)
    const pickVersion = async (re) => { await ev(`map.switchLevelVersion(map.current._id, map.level._id, ${JSON.stringify(scene.versions.find((v) => re.test(v.name)).id)})`); await page.waitForTimeout(3000) }
    await pickVersion(/lit/i); const hint = (await lit(page)).title; await page.getByTestId('map-light-toggle').click(); await page.waitForTimeout(3000)
    const opened = await lit(page); await pickVersion(/night/i); const nightNow = await lit(page)
    check('点开画好的那版才叠光；别的版本的开关不变', hint.startsWith('这张图已经画好了光影') && opened.layer && nightNow.layer, { hint, opened, nightNow })
  },
  async pl({ page, ev, T, check, out, shot }) {
    await page.route((u) => /^https?:$/.test(u.protocol) && !/^(127\.0\.0\.1|localhost|host\.store)$/.test(u.hostname), (r) => {
      const p = decodeURIComponent(new URL(r.request().url()).pathname), i = p.search(/\/(adventure|book|covers)\//), f = i >= 0 && !p.includes('/data/') ? join(IMG, p.slice(i + 1)) : ''
      return f && existsSync(f) && /\.(webp|png|jpe?g)$/i.test(f) ? r.fulfill({ path: f, headers: { 'access-control-allow-origin': '*' } }) : r.continue() // 本机有的图不走网；数据和文件清单照常取
    })
    await ev(`(async () => { const r = await app.svc().backend.library.downloads.adventure('cn-official', 'PL'); await Promise.all(r.tasks.map((x) => app.svc().backend.library.tasks.wait(x.taskId))); return 1 })()`)
    await page.getByRole('button', { name: /添加地图/ }).first().click(); await page.getByRole('tab', { name: '从资料库选取' }).click()
    await T('lib-corpus').click(); await page.getByRole('option', { name: /拉莫迪亚|PL|Lamordia/ }).first().click(); await page.waitForTimeout(1500)
    const rows = await page.evaluate(`[...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('[data-testid^="lib-pick-"]')].map((e) => [e.dataset.testid, e.closest('label').innerText])`)
    const one = rows.find((r) => /1\.1/.test(r[1]))
    out.可选 = rows.slice(0, 6).map((r) => r[1])
    if (!one) { check('书里找得到 Map 1.1', false, rows.map((r) => r[1])); return }
    await T(one[0]).check(); await T('lib-confirm').click()
    await page.waitForFunction(() => !document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-modal'), null, { timeout: 180_000 }); await page.waitForTimeout(8000)
    const got = await ev(`(() => { const s = map.current; return { name: s.name, walls: (s.walls ?? []).length, lights: (s.lights ?? []).length, regions: (s.regions ?? []).length, darkness: s.environment?.darknessLevel ?? 0 } })()`)
    check('Map 1.1：墙 312、灯 11、区域 2', got.walls === 312 && got.lights === 11 && got.regions === 2, got)
    const now = await lit(page)
    check('Map 1.1 有光、有 ◐', now.layer && now.toggle && !now.disabled, now)
    out.导入提示 = await ev(`S('toast').toasts.map((t) => t.message).join('|')`)
    // 返修 J1、J3：点房间空地选中图钉、描出房间；同一处接着点过完一轮取消选中，双击不换
    await ev(`(S('toast').toasts.splice(0), 1)`)
    const spot = await ev(`(() => { const s = map.current, r = ${root$}, box = r.querySelector('[data-testid="map-light"]'), [ox, oy, k] = box.dataset.at.split(',').map(Number), h = r.querySelector('.mn-canvas__host').getBoundingClientRect(), cell = s.grid?.size || 100, off = (side) => Math.ceil((side * (s.padding ?? 0)) / cell) * cell
      const busy = [...map.sceneObjects.paint.filter((i) => i.shape.type === 'point'), ...map.sceneObjects.paint.filter((i) => i.shape.type === 'segment').flatMap((i) => [{ shape: { x: (i.shape.c[0] + i.shape.c[2]) / 2, y: (i.shape.c[1] + i.shape.c[3]) / 2 } }])]
      for (const room of map.objectItems.regions.filter((x) => x.own)) { const ring = room.polygons[0], cx = ring.reduce((n, p) => n + p[0], 0) / ring.length, cy = ring.reduce((n, p) => n + p[1], 0) / ring.length
        for (const [dx, dy] of [[0, 0], [60, 40], [-60, -40], [40, -60]]) { const x = cx + dx, y = cy + dy, sx = h.left + ox + x * k, sy = h.top + oy + y * k
          if (busy.every((b) => Math.hypot(b.shape.x - x, b.shape.y - y) * k > 40) && sx > h.left + 200 && sx < h.right - 200 && sy > h.top + 150 && sy < h.bottom - 150) return { x: sx, y: sy } } }
      return null })()`)
    if (!spot) { check('找得到房间里的空地', false); return }
    const picked = () => ev(`[map.pickedThing, map.selected?.kind ?? null, !!map.overlapCard]`)
    await page.mouse.click(spot.x, spot.y); await page.waitForTimeout(900)
    const first = await picked(), ring = await page.evaluate(`document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('.mn-selring').length`)
    check('点房间空地选中图钉、房间描边、不弹卡', String(first[0]).startsWith('notes:') && !first[2] && ring > 0, { first, ring })
    await shot('轮廓')
    const seen = [first[0]]
    for (let i = 0; i < 6 && seen.at(-1); i++) { await page.waitForTimeout(700); await page.mouse.click(spot.x, spot.y); await page.waitForTimeout(500); seen.push((await picked())[0]) }
    check('接着点同一处：过完一轮取消选中', seen.at(-1) === null && new Set(seen).size === seen.length, seen)
    await page.waitForTimeout(700); await page.mouse.dblclick(spot.x, spot.y); await page.waitForTimeout(900)
    check('双击的第二下不换下一个', (await picked())[0] === first[0], await picked())
  },
}

const s = SAMPLES[sample], shots = process.env.SHOTS
await mkdir(shots, { recursive: true })
const store = await mkdtemp(join(tmpdir(), 'trpg-e2e-host-'))
// 资料库装在浏览器里按网址认：从资料库导书要用统一端口
const { server, url } = await startStatic({ distDir: process.env.E2E_DIST, ...(s.book ? { port: E2E_PORT } : {}) })
const [, browser, options] = engines.find(([n]) => n === engine)
const ctx = await browser.launchPersistentContext(freshFromBase(engine, `foundry-${engine}-${process.pid}`), { ...options, viewport: { width: 1440, height: 900 } })
const out = { engine, sample }, failures = [], errorsSeen = []
let shown = null
const check = (name, ok, more) => { out[name] = more ?? ok; if (!ok) failures.push(name); if (process.env.STEPS) console.error(`${Math.round((Date.now() - born) / 1000)}秒 ${ok ? '过' : '没过'} ${name}`) }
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
  await ctx.addInitScript(() => { const all = window.__gl = []; const old = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...more) { const gl = /webgl/.test(kind) && localStorage.getItem('e2eNoGl') ? null : old.call(this, kind, ...more); if (gl && /webgl/.test(kind) && !all.some((x) => x.gl === gl)) all.push({ gl, canvas: this }); return gl } })
  const page = shown = await ctx.newPage()
  page.setDefaultTimeout(60_000)
  if (process.env.STEPS) { page.on('crash', () => console.error(`${Math.round((Date.now() - born) / 1000)}秒 页面崩溃`)); page.on('close', () => console.error(`${Math.round((Date.now() - born) / 1000)}秒 页面关掉`)) }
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
  if (s.book) await WALKS[s.walk]({ page, ev, T, shot, check, out, booted })
  else {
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
  if (s.walk === 'light') await lightWalk(page, ev, T, shot)
  else if (s.walk) await WALKS[s.walk]({ page, ev, T, shot, check, out, booted })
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
  }
} catch (error) {
  failures.push(String(error).split('\n')[0]); out.报错 = errorsSeen.slice(0, 8)
  await shown?.screenshot({ path: join(shots, `${sample}-${engine}-9卡住.png`) }).catch(() => undefined)
} finally {
  await ctx.close(); server.close()
  await rm(store, { recursive: true, force: true })
}
console.log(JSON.stringify({ ...out, 没过: failures }, null, 1))
process.exit(failures.length ? 1 : 0)
