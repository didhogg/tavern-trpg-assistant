// P8-3 A1 外壳布局、拖宽与记忆（Chrome / WebKit 分开串行）：执行规划 §4 A1、设计 v5 D01 / D04 / §4。
// 固定图号：A1-02 改后 960×640 · 03 拖宽极限与复位 · 04 收起刷新回宽 · 05 地图页 720/719 · 06 500/499/440/439 · 07 大窗口；
// 另拍空战役、未开战役、只读、搜索浮层、窄档。每张图记 DOM 实测宽高（evidence-<engine>.json）。改前图沿用事实稿图 03（同数据、同窗口）。
// 运行（仓库根）：perl -e 'alarm 590; exec @ARGV' node tests/e2e/library/p8-3-a1-shell.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { writeFile } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'
import { root } from './static.mjs'
import { fixture } from './p8-library-fixture.mjs'

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; const d = ((x >> 5) + (y >> 5)) & 1 ? 18 : 0; raw[o] = rgb[0] - d; raw[o + 1] = rgb[1] - d; raw[o + 2] = rgb[2] - d }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const b64 = (b) => b.toString('base64')
const IMG = { world: b64(png(800, 600, [196, 182, 150])), city: b64(png(640, 480, [170, 190, 160])), night: b64(png(640, 480, [70, 80, 110])), player: b64(png(640, 480, [220, 210, 190])) }
const GEO = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', id: 'p1', properties: { name: '呵欠门旅店' }, geometry: { type: 'Point', coordinates: [10, 10] } }] })
const LONG_ATLAS = '剑湾北地·遗忘国度旧版大地图集（超长名字测试截断）'
const WIN = { x: 160, y: 130, w: 960, h: 640 }
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const evidence = []
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`

/** DOM 实测：插件窗口、地图页、顶栏、左右栏、画布、药丸、缩放列（取整 px）。 */
const measure = (page) => page.evaluate(() => {
  const r = document.querySelector('#trpg-assistant-root').shadowRoot
  const box = (sel) => { const e = r.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
  const p = r.querySelector('[data-testid="map-page"]')
  return {
    window: box('.trpg-window'), page: box('[data-testid="map-page"]'), layout: p?.getAttribute('data-layout') ?? null,
    top: box('.map-top'), left: box('[data-testid="map-left"]'), leftOverlay: r.querySelector('[data-testid="map-left"]')?.getAttribute('data-overlay') === 'true',
    right: box('[data-testid="map-right"]'), bottom: box('[data-testid="map-bottom"]'), stage: box('.map-stage'),
    pill: box('[data-testid="map-toolbar"]'), zoom: box('.map-zoom'), overhead: box('.map-overhead'), search: box('[data-testid="map-search-pop"]'), searchBar: box('.map-top__search'), crumbs: box('.map-crumbs'), sight: box('[data-testid="map-sight"]'),
    pillText: (() => { const ts = [...r.querySelectorAll('[data-testid="map-toolbar"] .map-tool')]; return ts.length > 0 && ts.every((b) => { const sp = b.querySelector('span'); return !!sp && sp.textContent.trim().length > 0 && sp.getBoundingClientRect().width > 0 }) })(),
    pillTight: r.querySelector('.map-stage')?.getAttribute('data-pill-tight') === 'true',
    /** 触控尺寸：顶栏按钮与画布角上按钮的高 / 宽（窄屏 ≥44）。 */
    hits: [...r.querySelectorAll('.map-top button, .map-zoom button, [data-testid="map-locate"]')].filter((e) => e.getBoundingClientRect().width > 0 && !e.closest('.map-search')).map((e) => ({ id: e.getAttribute('data-testid') ?? e.getAttribute('aria-label') ?? e.className, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })),
  }
})
const overlap = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

async function main({ page, ev, settle, shot, tid, check }) {
  const snap = async (name, extra = {}) => { await shot(name); const m = await measure(page); evidence.push({ shot: name, ...m, ...extra }); console.log(`· ${name}: 页 ${m.page?.w}×${m.page?.h} ${m.layout} 左 ${m.left?.w ?? '-'}${m.leftOverlay ? '(盖)' : ''} 右 ${m.right?.w ?? '-'} 画布 ${m.stage?.w}×${m.stage?.h}`); return m }
  const boot = () => page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  async function toMap() {
    if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
  }
  /** 默认插件窗口 960×640；刷新 = 同时验证本机记忆。 */
  async function reloadAt(rect = WIN, vp = { width: 1280, height: 900 }) {
    await page.setViewportSize(vp)
    await page.evaluate((r) => localStorage.setItem('trpg-assistant:window', JSON.stringify(r)), rect)
    await page.reload(); await boot(); await settle(800); await toMap(); await settle(700)
  }
  /** 把地图页宽调到正好 target（改插件窗口宽，量了再校正）。 */
  async function pageWidth(target, h = 640) {
    let w = target + 202
    for (let i = 0; i < 4; i++) {
      // 插件窗口大小只在组件里：写本机窗口位置后刷新（刷新也顺带验证记忆）
      await reloadAt({ x: 20, y: 20, w, h }, { width: Math.max(1280, w + 60), height: 900 })
      await settle(500)
      const got = (await measure(page)).page?.w ?? 0
      if (got === target) return got
      w += target - got
    }
    return (await measure(page)).page?.w ?? 0
  }

  await reloadAt()
  await snap('A1-附-空战役-960x640')
  const empty = await measure(page)
  check('空战役：顶栏只有地图管理与导入，没有视角下拉、没有工具药丸', !empty.sight && !empty.pill && (await tid('map-manage-btn').count()) === 1)

  // 造数据：多级树、长名、昼夜两层 + 玩家版、只有数据的图（与事实稿图 03 同一套）
  const ids = await ev(`(async () => {
    const f = (name, b64, type = 'image/png') => ({ path: name, file: new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type }) })
    const place = async (files, target) => { const an = await map.analyzeFiles(files); return (await map.placePlan(an, map.autoPlan(an, target))).first }
    const world = await place([f('north.png', '${IMG.world}')], { mode: 'new', atlas: { name: ${JSON.stringify(LONG_ATLAS)} }, parent: null, name: '北地全图' })
    const atlas = map.atlasOf(map.scenes.find((s) => s._id === world))
    const city = await place([f('city-day.png', '${IMG.city}'), f('inn.geojson', btoa(unescape(encodeURIComponent(${JSON.stringify(GEO)}))), 'application/geo+json')], { mode: 'new', atlas: { id: atlas }, parent: world, name: '深水城（白天 / 夜晚两层）' })
    await map.placeFile(new File([Uint8Array.from(atob('${IMG.night}'), (c) => c.charCodeAt(0))], 'city-night.png', { type: 'image/png' }), { scene: city, level: null, as: 'add' })
    const cs = map.scenes.find((s) => s._id === city)
    const lv = cs.levels.map((l) => l._id)
    await map.renameLevel(city, lv[0], '白天'); await map.renameLevel(city, lv[1], '夜晚')
    await map.placeFile(new File([Uint8Array.from(atob('${IMG.player}'), (c) => c.charCodeAt(0))], 'city-player.png', { type: 'image/png' }), { scene: city, level: lv[0], as: 'player' })
    await camp.flush()
    map.loadAtlas(atlas); map.open(city)
    return { world, city, atlas }
  })()`)
  await settle(1200)
  // 队伍放在深水城（A2 才验队伍交互；这里只保证外壳改动后队伍图钉和位置入口还在）
  await ev(`(map.startPicking(), map.acceptPick({ x: 320, y: 240 }, 1), 0)`); await settle(800)
  await reloadAt()

  // ── A1-02 改后 960×640 ──
  const m2 = await snap('A1-02-改后-960x640')
  check('默认窗口：地图页 758、宽档三栏', m2.page?.w === 758 && m2.layout === 'wide', JSON.stringify(m2.page))
  check('默认宽度：左 208 + 1 边线、右 220 + 1 边线（含边线的盒宽 209/221 或 208/220）', [208, 209].includes(m2.left?.w) && [220, 221].includes(m2.right?.w), `${m2.left?.w}/${m2.right?.w}`)
  check('画布宽 ≥ 326（≈328）且比改前 298 宽', m2.stage?.w >= 326, String(m2.stage?.w))
  check('画布高 = 顶栏以下全部（没有工具行）', m2.stage && m2.top && m2.stage.y === m2.top.y + m2.top.h + 0 || Math.abs(m2.stage.y - (m2.top.y + m2.top.h)) <= 1, `${m2.stage?.y} vs ${m2.top?.y + m2.top?.h}`)
  check('工具药丸浮在画布里、不和右上缩放键重叠', !!m2.pill && m2.pill.y >= m2.stage.y && m2.pill.y + m2.pill.h <= m2.stage.y + 60 && !overlap(m2.pill, m2.zoom), JSON.stringify({ pill: m2.pill, zoom: m2.zoom }))
  check('默认窗口：药丸常驻带字（画图 / 网格 / 测距 都显示名字），放得下就居中、缩放列不挪', m2.pillText && !m2.pillTight, JSON.stringify({ pill: m2.pill, tight: m2.pillTight }))
  check('桌面宽窗：顶栏按钮保持紧凑（没有被触控尺寸撑高）', m2.hits.filter((x) => /map-(manage|import)-btn/.test(x.id)).every((x) => x.h < 40), JSON.stringify(m2.hits))
  check('药丸里是原来三个工具（画图 / 网格 / 测距）', (await page.locator('[data-testid="map-toolbar"] .map-tool').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).join(',') === '画图,网格,测距')
  check('顶栏：宽屏搜索框常驻（没有 [搜] 按钮）+ [全知 ▾] 下拉，没有两段按钮、没有模式控件', !!m2.searchBar && (await tid('map-search-btn').count()) === 0 && !!m2.sight && (await page.locator('.map-top .trpg-seg').count()) === 0 && !(await page.locator('.map-top').innerText()).includes('跑团'))
  check('队伍图钉与 ◎ 仍在', (await page.locator('.map-pin').count()) >= 1 && (await tid('map-locate').count()) === 1)
  check('刷新后停在原图（深水城）', (await ev('map.current?.name')) === '深水城（白天 / 夜晚两层）')

  // ── 警告不上画布：左栏这张图的 [!]，点开从图标上方弹出小窗（驾驶员 12-16）──
  check('画布上没有异常胶囊', (await tid('map-banner').count()) === 0)
  const warnBtn = page.locator('[data-testid="map-left"] [data-testid="map-row-bad"]').first()
  check('左栏深水城行有 [!]', (await warnBtn.count()) === 1)
  await warnBtn.click(); await settle(400)
  const pop = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const b = r.querySelector('[data-testid="map-left"] [data-testid="map-row-bad"]').getBoundingClientRect(); const c = r.querySelector('[data-testid="issue-popover"]')?.getBoundingClientRect(); return c ? { above: c.bottom <= b.top + 1, btnTop: Math.round(b.top), popBottom: Math.round(c.bottom) } : null })
  const fixes = (await page.locator('[data-testid="issue-popover"] button').allInnerTexts()).map((x) => x.trim())
  await shot('A1-附-左栏警告小窗')
  check('[!] 小窗在图标上方弹出', !!pop?.above, JSON.stringify(pop))
  check('小窗里带原画布胶囊的修复动作「手动对齐位置…」，原有动作也在', fixes.includes('手动对齐位置…') && fixes.includes('查看文件与数据…'), fixes.join(','))
  await page.keyboard.press('Escape'); await settle(300)

  // 引导条排在药丸下面（放位置引导）
  await tid('map-locate').evaluate((e) => e.click()).catch(() => undefined)
  await ev(`(map.startPicking(), 0)`); await settle(400)
  const mg = await measure(page)
  check('放位置时：引导条在药丸下面，不叠', !!mg.overhead && mg.overhead.y >= mg.pill.y + mg.pill.h, JSON.stringify({ pill: mg.pill, overhead: mg.overhead }))
  await shot('A1-附-引导条在药丸下')
  await ev(`(map.stopPicking(), 0)`); await settle(300)

  // ── 宽屏搜索框（驾驶员 12-16：[放大镜]▾ 搜…，点 ▾ 下面列范围）──
  check('宽屏搜索框在顶栏一行里，不压视角下拉、不压面包屑', !!m2.searchBar && Math.abs((m2.searchBar.y + m2.searchBar.h / 2) - (m2.top.y + m2.top.h / 2)) <= 2 && !overlap(m2.searchBar, m2.sight) && !overlap(m2.searchBar, m2.crumbs), JSON.stringify({ bar: m2.searchBar, sight: m2.sight }))
  const inner = await page.evaluate(() => {
    const r = document.querySelector('#trpg-assistant-root').shadowRoot
    const bar = r.querySelector('.map-top__search .map-search').getBoundingClientRect()
    const icon = r.querySelector('.map-top__search .map-search__icon').getBoundingClientRect()
    const caret = r.querySelector('[data-testid="map-search-scope"]').getBoundingClientRect()
    const input = r.querySelector('.map-top__search [data-testid="map-search-input"]')
    const cs = getComputedStyle(input)
    return { inside: icon.left >= bar.left && icon.right <= caret.left + 1 && caret.right <= input.getBoundingClientRect().left + 1, inputBorder: cs.borderTopWidth, selects: r.querySelectorAll('.map-top select').length }
  })
  check('放大镜、▾ 都在框内左边，输入框本身无边框，没有原生下拉框', inner.inside && inner.inputBorder === '0px' && inner.selects === 0, JSON.stringify(inner))
  await tid('map-search-input').click(); await settle(200)
  const ring = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return { input: getComputedStyle(r.querySelector('.map-top__search [data-testid="map-search-input"]')).boxShadow, bar: getComputedStyle(r.querySelector('.map-top__search .map-search')).borderTopColor } })
  check('聚焦：输入框没有焦点圈，只有外框变主色', ring.input === 'none', JSON.stringify(ring))
  await shot('A1-附-搜索框聚焦')
  await tid('map-search-scope').click(); await settle(300)
  const items = (await page.locator('.trpg-dropdown__item').allInnerTexts()).map((x) => x.trim())
  await shot('A1-附-搜索范围菜单')
  check('点 ▾：下面列出 本图 / 当前地图集 / 全部地图', items.join(',') === '本图,当前地图集,全部地图', items.join(','))
  await page.locator('.trpg-dropdown__item', { hasText: '当前地图集' }).click(); await settle(300)
  check('选「当前地图集」：占位字换成「在当前地图集里搜…」，▾ 变主色提示非默认范围', (await tid('map-search-input').getAttribute('placeholder')) === '在当前地图集里搜…' && (await tid('map-search').first().getAttribute('data-scope')) === 'atlas')
  // 当前地图集范围走后端筛选：只搜本集图（另一个地图集的图搜不到）
  const atlasHits = await ev(`(async () => { const other = await map.createAtlas('别的集'); const f = (n, b) => ({ path: n, file: new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/png' }) }); const an = await map.analyzeFiles([f('far.png', '${IMG.world}')]); await map.placePlan(an, map.autoPlan(an, { mode: 'new', atlas: { id: other }, parent: null, name: '别集远方' })); map.loadAtlas(${JSON.stringify('__ATLAS__')}); map.open(${JSON.stringify('__CITY__')}); const scenes = map.scenes.filter((s) => map.atlasOf(s) === ${JSON.stringify('__ATLAS__')}).map((s) => s._id); return { other, inAtlas: scenes.length, otherAtlasScene: map.scenes.some((s) => map.atlasOf(s) === other) } })()`.replace(/__ATLAS__/g, ids.atlas).replace(/__CITY__/g, ids.city))
  await settle(900)
  // 测试数据的图层没选名称字段，要素名按编号显示（p1）：用编号搜
  const scoped = await ev(`(async () => { const a = await map.searchFeatures('p1', { atlas: ${JSON.stringify(ids.atlas)} }); const o = await map.searchFeatures('p1', { atlas: ${JSON.stringify(atlasHits.other)} }); const all = await map.searchFeatures('p1', {}); return { a: a.map((h) => h.scene), o: o.length, all: all.length } })()`)
  check('后端：地图集范围只搜本集——本集搜到深水城的点，别的集 0 条，全部地图照常', atlasHits.otherAtlasScene && scoped.a.length >= 1 && scoped.a.every((sc) => sc === ids.city) && scoped.o === 0 && scoped.all >= 1, JSON.stringify({ atlasHits, scoped }))
  await tid('map-search-scope').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: '本图' }).click(); await settle(300)
  await page.keyboard.press('Escape'); await settle(200)

  // ── 视角下拉：真点选项 ──
  await tid('map-sight').click(); await settle(300)
  await page.locator('.trpg-select-item', { hasText: '限知' }).first().click(); await settle(600)
  check('视角下拉切到限知（写本机，不改存档）', (await ev('map.local.sight')) === 'limited')
  await tid('map-sight').click(); await settle(300)
  await page.locator('.trpg-select-item', { hasText: '全知' }).first().click(); await settle(500)

  // ── A1-03 拖宽极限与复位 ──
  const sash = async (side) => (await tid(`map-sash-${side}`).boundingBox())
  async function drag(side, dx) {
    const b = await sash(side); const x = b.x + b.width / 2, y = b.y + 80 /* 竖向正中被耳标盖着，从偏上处拖 */
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y, { steps: 4 }); await page.mouse.move(x + dx, y, { steps: 4 }); await page.mouse.up(); await settle(350)
  }
  // 拖动中两侧耳标让位；松手后分隔线不留焦点（不出金框）
  { const b = await sash('left'); const x = b.x + b.width / 2, y = b.y + 80 /* 竖向正中被耳标盖着，从偏上处拖 */
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 20, y, { steps: 3 })
    await settle(250) // 耳标淡出有 0.12s 过渡
    const mid = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; return { drag: r.querySelector('[data-testid="map-page"]').getAttribute('data-sash-drag'), ear: getComputedStyle(r.querySelector('[data-testid="map-ear-right"]')).opacity } })
    await shot('A1-03-拖动中耳标让位')
    await page.mouse.up(); await settle(400)
    const after = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const s = r.querySelector('[data-testid="map-sash-left"]'); return { focused: r.activeElement === s, shadow: getComputedStyle(s).boxShadow, ear: getComputedStyle(r.querySelector('[data-testid="map-ear-right"]')).opacity } })
    check('拖动中两侧耳标隐藏，松手恢复', mid.drag === 'true' && mid.ear === '0' && after.ear === '1', JSON.stringify({ mid, after }))
    check('鼠标拖完分隔线不留焦点、不出框', !after.focused && after.shadow === 'none', JSON.stringify(after))
    await page.mouse.move(10, 10); await settle(300); await shot('A1-03-松手后') }
  const sashLine = await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const s = r.querySelector('[data-testid="map-sash-left"]'); return { opacity: getComputedStyle(s, '::after').opacity, width: s.getBoundingClientRect().width, left: r.querySelector('[data-testid="map-left"]').getBoundingClientRect().width } })
  check('平时分隔线不可见（只剩原来 1px 边线）', sashLine.opacity === '0', JSON.stringify(sashLine))
  await drag('left', 400)
  const a = await measure(page)
  check('左栏往右拖到底：画布停在 ≥300（左栏被画布保底挡住）', a.stage.w >= 299 && a.stage.w <= 302, `左 ${a.left.w} 画布 ${a.stage.w}`)
  await shot('A1-03a-左栏拖到最宽')
  await drag('left', -400)
  const b1 = await measure(page)
  check('左栏往左拖到底：180', Math.abs(b1.left.w - 180) <= 1, String(b1.left.w))
  await shot('A1-03b-左栏拖到最窄')
  { const b = await sash('left'); await page.mouse.dblclick(b.x + b.width / 2, b.y + 80) }; await settle(350)
  check('双击左分隔：回默认 208', Math.abs((await measure(page)).left.w - 208) <= 1)
  await tid('map-sash-left').focus(); await page.keyboard.press('ArrowRight'); await settle(250)
  check('键盘 → ：左栏 +16（224）', Math.abs((await measure(page)).left.w - 224) <= 1)
  await page.keyboard.press('ArrowLeft'); await settle(250)
  await drag('right', -400)
  const r1 = await measure(page)
  check('右栏往左拖到底：画布停在 ≥300', r1.stage.w >= 299 && r1.stage.w <= 302, `右 ${r1.right.w} 画布 ${r1.stage.w}`)
  await shot('A1-03c-右栏拖到最宽')
  { const b = await sash('right'); await page.mouse.dblclick(b.x + b.width / 2, b.y + 80) }; await settle(350)
  check('双击右分隔：回默认 220', Math.abs((await measure(page)).right.w - 220) <= 1)
  await shot('A1-03d-双击复位')
  check('分隔线有键盘名与范围（role=separator）', (await tid('map-sash-left').getAttribute('role')) === 'separator' && !!(await tid('map-sash-left').getAttribute('aria-valuemax')))

  // ── A1-04 收起 → 刷新 → 仍收起 → 展开回到记住的宽度 ──
  // 默认 758 宽：左 208 + 右 220 + 画布 300 只余 28px，左拖 +20、右拖 +8 正好把画布压到 300
  await drag('left', 20); await drag('right', -8)
  const saved = await ev('({ l: map.local.leftWidth, r: map.local.rightWidth })')
  check('拖动写进本机记忆（不进存档）', Math.abs(saved.l - 228) <= 1 && Math.abs(saved.r - 228) <= 1 && !JSON.stringify(await ev('camp.workspace.data.map ?? {}')).includes('leftWidth'), JSON.stringify(saved))
  await shot('A1-04a-拖好宽度')
  await page.locator('[data-testid="map-left"] [data-testid="map-ear-left"]').click(); await settle(400)
  await shot('A1-04b-收起左栏')
  check('左栏收起时：左耳标带警告小点（这张图有问题）', (await tid('map-ear-warn').count()) === 1)
  await reloadAt()
  const c1 = await measure(page)
  check('刷新后：左栏仍收起，画布占满左侧', !c1.left && c1.stage.x <= c1.page.x + 1, JSON.stringify(c1.left))
  await shot('A1-04c-刷新后仍收起')
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(400)
  const c2 = await measure(page)
  check('展开：回到记住的宽度', Math.abs(c2.left.w - saved.l) <= 1 && Math.abs(c2.right.w - saved.r) <= 1, `${c2.left.w}/${c2.right.w}`)
  await shot('A1-04d-展开回到记住宽度')

  // ── A1-05 地图页 720 / 719；缩窗不冲掉记忆 ──
  await pageWidth(720)
  const t720 = await snap('A1-05a-地图页720')
  check('720：宽档三栏，画布 ≥300', t720.layout === 'wide' && t720.stage.w >= 299 && !t720.leftOverlay, `${t720.page.w} ${t720.layout} 画布 ${t720.stage.w}`)
  check('缩窗只临时压窄：记住的宽度没变', JSON.stringify(await ev('({ l: map.local.leftWidth, r: map.local.rightWidth })')) === JSON.stringify(saved))
  await pageWidth(719)
  const t719 = await snap('A1-05b-地图页719')
  check('719：中档，左栏收成耳标，右栏常驻', t719.layout === 'mid' && !t719.left && !!t719.right, `${t719.page.w} ${t719.layout}`)
  await page.locator('.map-stage [data-testid="map-ear-left"]').click(); await settle(400)
  const peek = await snap('A1-05c-地图页719-左栏临时盖出')
  check('中档左栏是盖层（不挤画布），宽度跟记住的值', peek.leftOverlay && Math.abs(peek.left.w - saved.l) <= 1 && Math.abs(peek.stage.w - t719.stage.w) <= 1, `${peek.left?.w}`)
  // 盖层自动收起（设计 v5 §4.1-2、D01③）：Esc 关并把焦点还给耳标；点盖层里面不关；点外面（画布）关；在盖层里选图后自动收回
  const leftShown = async () => (await tid('map-left').count()) === 1
  const earInStage = page.locator('.map-stage [data-testid="map-ear-left"]')
  await page.keyboard.press('Escape'); await settle(300)
  check('盖层：Esc 收起，焦点回到左耳标', !(await leftShown()) && await page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid') === 'map-ear-left'))
  await earInStage.click(); await settle(400)
  await tid('map-left-tab-features').click(); await settle(300)
  check('盖层：点盖层里面（切页签）不收', await leftShown())
  await tid('map-left-tab-maps').click(); await settle(300)
  { const sb = (await measure(page)).stage; await page.mouse.click(sb.x + sb.w - 60, sb.y + sb.h - 60) }
  await settle(400)
  check('盖层：点外面（画布）收起，左栏收起状态不被记成「用户收起」', !(await leftShown()) && (await ev('map.local.left')) !== false)
  await earInStage.click(); await settle(400)
  await page.locator('[data-testid="map-left"]').getByText('北地全图', { exact: true }).first().click(); await settle(700)
  await shot('A1-05d-地图页719-盖层选图后收回')
  check('盖层：在左栏里选了另一张图 → 打开那张图并自动收回', !(await leftShown()) && (await ev('map.current?.name')) === '北地全图', String(await ev('map.current?.name')))
  await ev(`(map.open(${JSON.stringify(ids.city)}), 0)`); await settle(700)

  // ── A1-06 500 / 499 / 440 / 439 ──
  const rows = []
  for (const t of [501, 500, 499, 440, 439]) {
    const got = await pageWidth(t)
    const m = await snap(`A1-06-地图页${t}`)
    rows.push({ t, got, layout: m.layout, right: m.right?.w ?? null, stage: m.stage?.w, bottom: !!m.bottom, pillText: m.pillText, tight: m.pillTight, pillZoom: overlap(m.pill, m.zoom), pillIn: !!m.pill && m.pill.x >= m.stage.x && m.pill.x + m.pill.w <= m.stage.x + m.stage.w })
  }
  const R = Object.fromEntries(rows.map((x) => [x.t, x]))
  check('501：右栏 200、画布 300', R[501].right <= 201 && R[501].stage >= 299, JSON.stringify(R[501]))
  check('500 / 499 / 440：右栏保持 200（最小），画布让步', [500, 499, 440].every((t) => R[t].layout === 'mid' && R[t].right >= 200 && R[t].right <= 201 && R[t].stage === R[t].got - R[t].right), JSON.stringify([R[500], R[499], R[440]]))
  check('439：窄档，右栏挪到画布下面，画布全宽', R[439].layout === 'stack' && R[439].bottom && R[439].stage >= 438, JSON.stringify(R[439]))
  check('501–439 每一档：药丸都带字、在画布内、不叠缩放列（画布放不下时缩放列挪到药丸下面）', rows.every((x) => x.pillText && x.pillIn && !x.pillZoom), JSON.stringify(rows.map(({ t, stage, tight, pillZoom, pillIn }) => ({ t, stage, tight, pillZoom, pillIn }))))
  await pageWidth(440); await shot('A1-06b-地图页440-药丸带字缩放列下移')

  // ── A1-07 大窗口 ──
  await reloadAt({ x: 20, y: 20, w: 1640, h: 1000 }, { width: 1700, height: 1080 })
  const big = await snap('A1-07-大窗口')
  check('大窗口：两栏回到记住的宽度，药丸带文字', Math.abs(big.left.w - saved.l) <= 1 && Math.abs(big.right.w - saved.r) <= 1 && big.pillText, `${big.left?.w}/${big.right?.w} labels=${big.pillText}`)
  await drag('left', 400); await drag('right', -400)
  const max = await measure(page)
  check('大窗口拖到上限：左 340、右 360', Math.abs(max.left.w - 340) <= 1 && Math.abs(max.right.w - 360) <= 1, `${max.left.w}/${max.right.w}`)
  await shot('A1-07b-大窗口两栏拖到上限')

  // ── 只读外壳 ──
  await reloadAt()
  await ev('(camp.readOnly = true, 0)'); await settle(600)
  const ro = await snap('A1-附-只读-960x640')
  const tools = await page.locator('[data-testid="map-toolbar"] .map-tool').evaluateAll((els) => els.map((e) => [e.getAttribute('aria-label'), e.disabled, e.getAttribute('title')]))
  check('只读：画图 / 网格灰掉并写明原因，测距可用；导入灰', tools.find((t) => t[0] === '画图')?.[1] && tools.find((t) => t[0] === '画图')?.[2]?.includes('另一个窗口在改') && tools.find((t) => t[0] === '网格')?.[1] && tools.find((t) => t[0] === '测距')?.[1] === false && await tid('map-import-btn').isDisabled(), JSON.stringify(tools))
  check('只读时仍能拖宽（本机显示偏好，不写存档）', !!ro.left && (await tid('map-sash-left').count()) === 1)
  await ev('(camp.readOnly = false, 0)'); await settle(300)
  for (const t of await page.locator('.trpg-toast').all()) await t.click().catch(() => undefined) // 只读提示条别挡后面的窄档截图
  await settle(400)

  // ── 窄档（手机竖屏 390）──
  await page.setViewportSize({ width: 390, height: 844 }); await settle(800)
  const n = await snap('A1-附-窄档390')
  check('窄 390：右栏在下面、药丸带字且不叠缩放键', n.layout === 'stack' && !!n.bottom && n.pillText && !overlap(n.pill, n.zoom), JSON.stringify({ pill: n.pill, zoom: n.zoom }))
  check('窄屏触控：顶栏按钮、缩放键、◎ 可点范围都 ≥44×44（面包屑当前图名只要求高 ≥44）', n.hits.length >= 6 && n.hits.every((x) => x.h >= 44 && (x.w >= 44 || x.id === 'map-crumb')), JSON.stringify(n.hits))
  check('窄屏触控：顶栏变高后，画布顶仍紧接顶栏、页面不横向溢出', Math.abs(n.stage.y - (n.top.y + n.top.h)) <= 1 && n.top.w <= n.page.w + 1, JSON.stringify({ top: n.top, stage: n.stage }))
  check('窄屏：顶栏只有 [放大镜]，没有常驻搜索框', (await tid('map-search-btn').count()) === 1 && !n.searchBar)
  await tid('map-search-btn').click(); await settle(400)
  const ns = await snap('A1-附-窄档390-搜索浮层')
  check('点 [放大镜]：同一个搜索框浮在顶栏下面、在页面内，焦点在输入框', !!ns.search && ns.search.y >= ns.top.y + ns.top.h - 1 && ns.search.x >= ns.page.x && ns.search.x + ns.search.w <= ns.page.x + ns.page.w + 1 && await page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid') === 'map-search-input'), JSON.stringify(ns.search))
  await tid('map-search-scope').click(); await settle(300)
  check('浮出的搜索框里 ▾ 同样能选范围（点菜单不会把浮层关掉）', (await page.locator('.trpg-dropdown__item').count()) === 3)
  await page.locator('.trpg-dropdown__item', { hasText: '全部地图' }).click(); await settle(300)
  check('选完范围浮层还在', (await tid('map-search-pop').count()) === 1)
  check('选完范围焦点回到输入框，可以接着打字', await page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid') === 'map-search-input'))
  await page.keyboard.type('呵'); await settle(300)
  await tid('map-search-close').click(); await settle(200)
  check('[×] 先清空文字', (await tid('map-search-input').inputValue()) === '' && (await tid('map-search-pop').count()) === 1)
  await tid('map-search-close').click(); await settle(300)
  check('再点 [×] 收起，焦点回 [放大镜]', (await tid('map-search-pop').count()) === 0 && await page.evaluate(() => document.querySelector('#trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid') === 'map-search-btn'))
  await tid('map-search-btn').click(); await settle(300)
  await page.keyboard.press('Escape'); await settle(300)
  check('Esc 也能收起', (await tid('map-search-pop').count()) === 0)
}

await fixture('3-a1', async (a) => {
  try { await main(a) } finally { await writeFile(`${root}/work/p8-3-a1/evidence-${engine}.json`, JSON.stringify(evidence, null, 1)) }
}, async ({ page, settle, shot, tid, check }) => {
  // 未开战役：书架单页（外壳不该变）
  await page.evaluate((r) => localStorage.setItem('trpg-assistant:window', JSON.stringify(r)), WIN)
  await page.reload()
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await settle(800)
  if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1200)
  await shot('A1-附-未开战役-960x640')
  check('未开战役：书架单页，没有画布与药丸', (await tid('map-shelf-page').count()) === 1 && (await tid('map-toolbar').count()) === 0)
})
