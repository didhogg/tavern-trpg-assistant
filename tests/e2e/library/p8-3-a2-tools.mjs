// P8-3 A2 画布工具闭环（Chrome / WebKit 分开串行）：执行规划 §4 A2、设计 v5 D01–D03 / D03-0 / D24 入口位。
// 图号：A2-01 工作台展开 / 拖高 / 折叠（含窄档悬窗）· 02 同一队伍图章在进工具前 / 工具里 / 退出后 · 03 半成品继续 / 放弃 / 完成（画图、网格）· 04 只读与反复进出；
// 另拍左下 [#] / [☰ 显示]、测距药丸、Esc 两步。全部从真实控件操作，数据前后值从 store 独立读。
// 运行（仓库根）：perl -e 'alarm 590; exec @ARGV' node tests/e2e/library/p8-3-a2-tools.mjs   （ENGINE=webkit；SKIP_BUILD=1；E2E_DIST=隔离构建目录）
import { deflateSync } from 'node:zlib'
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
const IMG = { world: b64(png(800, 600, [196, 182, 150])), day: b64(png(640, 480, [170, 190, 160])), night: b64(png(640, 480, [70, 80, 110])) }
const WIN = { x: 160, y: 130, w: 960, h: 640 }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const R = `document.querySelector('#trpg-assistant-root').shadowRoot`

async function main({ page, ev, settle, shot, tid, check }) {
  const boot = () => page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  async function toMap() {
    if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) { await page.locator('.trpg-ball').click(); await settle(600) }
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(900)
  }
  async function reloadAt(rect = WIN, vp = { width: 1280, height: 900 }) {
    await page.setViewportSize(vp)
    await page.evaluate((r) => localStorage.setItem('trpg-assistant:window', JSON.stringify(r)), rect)
    await page.reload(); await boot(); await settle(800); await toMap(); await settle(700)
  }
  const box = (sel) => page.evaluate(([r, s]) => { const e = eval(r).querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }, [R, sel])
  const stage = () => box('.map-stage')
  /** 在画布中间一块（底图范围内）按比例点。 */
  async function clickAt(fx, fy, opts = {}) { const s = await stage(); await page.mouse.click(s.x + s.w * fx, s.y + s.h * fy, opts); await settle(250) }
  const busy = () => ev(`(() => { const t = ${R}.querySelector('[data-testid="map-draw-cancel"]'); return !!t })()`)
  const features = () => ev('map.sceneLayers.reduce((n, l) => n + l.features.length, 0)')
  const party = () => ev('JSON.stringify(map.partyMarker)')
  const hist = () => ev('map.local.posHistory.length')
  const modalOpen = async () => (await tid('map-leave-confirm').count()) === 1
  const tool = () => ev('map.ui.tool')
  const has = async (id) => (await tid(id).count()) > 0
  /** 药丸整条在画布里、内容没有横向溢出。 */
  const pillFits = () => page.evaluate(([r]) => {
    const root = eval(r); const t = root.querySelector('[data-testid="map-toolbar"]'); const s = root.querySelector('.map-stage').getBoundingClientRect(); const b = t.getBoundingClientRect()
    const z = root.querySelector('.map-zoom')?.getBoundingClientRect(); const h = root.querySelector('[data-testid="map-pill-hint"]')?.getBoundingClientRect()
    const hit = (a, c) => !!a && !!c && a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom
    return t.scrollWidth <= b.width + 1 && b.left >= s.left - 1 && b.right <= s.right + 1 && !hit(b, z) && !hit(h, z)
  }, [R])

  await reloadAt()
  // 造数据：大世界 → 深水城（白天 / 夜晚两层）；队伍放在深水城
  const ids = await ev(`(async () => {
    const f = (name, b64) => ({ path: name, file: new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }) })
    const place = async (files, target) => { const an = await map.analyzeFiles(files); return (await map.placePlan(an, map.autoPlan(an, target))).first }
    const world = await place([f('north.png', '${IMG.world}')], { mode: 'new', atlas: { name: '剑湾北地' }, parent: null, name: '北地全图' })
    const atlas = map.atlasOf(map.scenes.find((s) => s._id === world))
    const city = await place([f('city-day.png', '${IMG.day}')], { mode: 'new', atlas: { id: atlas }, parent: world, name: '深水城' })
    await map.placeFile(new File([Uint8Array.from(atob('${IMG.night}'), (c) => c.charCodeAt(0))], 'city-night.png', { type: 'image/png' }), { scene: city, level: null, as: 'add' })
    const cs = map.scenes.find((s) => s._id === city)
    const lv = cs.levels.map((l) => l._id)
    await map.renameLevel(city, lv[0], '白天'); await map.renameLevel(city, lv[1], '夜晚')
    await camp.flush()
    map.loadAtlas(atlas); map.open(city); map.openLevel(lv[1])
    return { world, city, atlas, day: lv[0], night: lv[1] }
  })()`)
  await settle(1200)
  await ev(`(map.startPicking(), map.acceptPick({ x: 320, y: 240 }, 1), 0)`); await settle(600)
  await reloadAt()
  for (const t of await page.locator('.trpg-toast').all()) await t.click().catch(() => undefined)

  // ── 左下视图胶囊：没校准 =「比例未校准」+ [☰]；[☰] 小窗只放已有能力 ──
  check('左下：没校准时没有 [#]，有「比例未校准」和 [☰ 显示]', !(await has('map-grid-toggle')) && (await tid('map-scale').innerText()).includes('比例未校准') && await has('map-display-btn'))
  await tid('map-display-btn').click(); await settle(400)
  const lenses = (await page.locator('[data-testid^="map-display-lens-"]').allInnerTexts()).map((x) => x.trim())
  const popText = await tid('map-display-pop').innerText()
  await shot('A2-附-地图显示小窗')
  check('[☰] 小窗：顶上写明只影响自己屏幕；快捷方案 = 左栏现有镜片（跑团默认 / 仅地理 / 战术格子 / 纯净）；没有后端没有的滑杆', popText.includes('只影响你自己的屏幕') && lenses.join(',') === '跑团默认,仅地理,战术格子,纯净' && (await page.locator('[data-testid="map-display-pop"] input[type="range"]').count()) === 0, lenses.join(','))
  await tid('map-display-lens-仅地理').click(); await settle(300)
  check('点「仅地理」= 套用左栏同一个镜片（本机界面态）', (await ev(`map.ui.lens[${JSON.stringify(ids.city)}]`)) === '仅地理')
  await tid('map-display-lens-跑团默认').click(); await settle(300)
  await tid('map-display-features').click(); await settle(400)
  check('「去左栏要素」：左栏切到「要素」并打开，小窗收起', (await ev('map.ui.leftTab')) === 'features' && (await has('map-left')) && !(await has('map-display-pop')))
  await tid('map-left-tab-maps').click(); await settle(300)

  // ── A2-03 网格：只预览、[取消调整] 回原样、Esc 拦截、[应用校准] 写一次 ──
  const rawGrid = () => ev('JSON.stringify(map.current.grid ?? null)')
  const before = await rawGrid()
  await tid('map-tool-grid').click(); await settle(500)
  check('进网格：药丸变成「‹ 退出 │ 网格显示 │ 取消调整 / 应用校准 …」，其他工具按钮收起', (await tid('map-tool-exit').count()) === 1 && await has('map-grid-shown') && await has('map-grid-apply') && (await tid('map-grid-cancel').isDisabled()) && !(await has('map-tool-draw')))
  check('默认 960×640 放不下完整网格药丸：「校准中」让位、[参数] 收进 [⋯]，药丸整条在画布内不溢出', await pillFits() && await has('map-pill-more') && !(await has('map-pill-label')))
  check('工具开的工作台没有 [完成]，「退出后仍显示网格」已删', !(await has('map-workbench-done')) && !(await has('map-grid-visible')) && await has('map-grid-bench'))
  await shot('A2-03c-网格进入')
  await tid('map-grid-type-1').click(); await settle(300)
  await tid('map-grid-size').fill('50'); await tid('map-grid-size').press('Enter'); await settle(900)
  check('改格宽：画布按草稿画，存档没写（等 0.9 秒仍是进入前）', (await ev('map.grid.size')) === 50 && (await rawGrid()) === before && (await ev('map.gridDirty')) === true)
  await tid('map-grid-cancel').click(); await settle(300)
  check('[取消调整]：回到进入前、留在工具里', (await ev('map.gridDirty')) === false && (await rawGrid()) === before && (await tool()) === 'grid')
  await tid('map-grid-type-1').click(); await settle(200)
  await tid('map-grid-size').fill('50'); await tid('map-grid-size').press('Enter'); await settle(300)
  await page.mouse.click(10, 10); await settle(200)
  await page.keyboard.press('Escape'); await settle(400)
  const gmsg = await tid('map-leave-confirm').innerText().catch(() => '')
  const gbtn = await page.locator('[data-testid="map-leave-confirm"] .trpg-confirm__actions button').allInnerTexts()
  await shot('A2-03d-网格未应用拦截')
  check('网格有没应用的调整，按 Esc：弹确认，只有两个按钮「放弃调整并退出 / 继续校准」，带「不再提醒」', gmsg.includes('还没有应用') && gbtn.map((x) => x.trim()).join('|') === '放弃调整并退出|继续校准' && await has('map-leave-mute'), JSON.stringify(gbtn))
  await page.keyboard.press('Escape'); await settle(400)
  check('确认窗按 Esc = 继续校准：草稿还在、工具还在', !(await modalOpen()) && (await ev('map.gridDirty')) === true && (await tool()) === 'grid')
  // 键盘微调（设计 v5 T4）：方向键 1 像素、Shift 5 像素、+ / − 0.5 像素；只改草稿
  await page.mouse.click(10, 10); await settle(150)
  const k0 = await ev('({ x: map.grid.shiftX, y: map.grid.shiftY, s: map.grid.size })')
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Shift+ArrowDown'); await page.keyboard.press('+'); await settle(300)
  const k1 = await ev('({ x: map.grid.shiftX, y: map.grid.shiftY, s: map.grid.size })')
  check('键盘微调：→ 挪 1 像素、Shift+↓ 挪 5 像素、+ 格宽加 0.5（只改草稿）', k1.x === k0.x - 1 && k1.y === k0.y - 5 && k1.s === k0.s + 0.5 && (await rawGrid()) === before, JSON.stringify({ k0, k1 }))
  await page.keyboard.press('-'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Shift+ArrowUp'); await settle(300)
  await tid('map-grid-apply').click(); await settle(900)
  const applied = await ev('({ size: map.current.grid?.size, dirty: map.gridDirty, tool: map.ui.tool })')
  check('[应用校准]：一次写进存档、退出工具', applied.size === 50 && applied.dirty === false && applied.tool === null, JSON.stringify(applied))
  await shot('A2-03e-网格应用后')

  // ── 左下 [#]：本机观看开关，只读也能改，不写存档 ──
  check('校准后左下出现 [#] 和「5尺/格」', await has('map-grid-toggle') && (await tid('map-scale').innerText()).includes('格'))
  const shownBefore = await ev('map.gridShown')
  const raw1 = await rawGrid()
  await tid('map-grid-toggle').click(); await settle(300)
  check('点 [#]：网格显示切换（本机），存档里的网格不变', (await ev('map.gridShown')) === !shownBefore && (await rawGrid()) === raw1 && (await tid('map-grid-toggle').getAttribute('aria-pressed')) === String(!shownBefore))
  if (!(await ev('map.gridShown'))) { await tid('map-grid-toggle').click(); await settle(200) }
  await tid('map-tool-grid').click(); await settle(400)
  await tid('map-grid-shown').click(); await settle(200)
  check('校准药丸里的「网格显示」和左下 [#] 是同一个开关', (await ev('map.gridShown')) === false && (await tid('map-grid-toggle').getAttribute('aria-pressed')) === 'false')
  await tid('map-grid-shown').click(); await settle(200)
  await tid('map-tool-exit').click(); await settle(400)
  check('没改网格时 [‹ 退出] 直接退出，不弹窗', !(await modalOpen()) && (await tool()) === null)
  await shot('A2-附-左下网格键')

  // ── A2-03 画图：半成品继续 / 放弃 / 完成；Esc 两步；切层、换页拦截；不再提醒 ──
  await tid('map-tool-draw').click(); await settle(500)
  check('默认 960×640：画图药丸完整放得下（不收 [⋯]、不横向溢出）', await pillFits() && !(await has('map-pill-more')))
  check('进画图：药丸「‹ 退出 │ 区块 · 多边形 │ ↶ ↷ │ 详情」，工作台无 [完成]、标题栏不再有撤销', (await tid('map-pill-label').innerText()).includes('区块·多边形') && await has('map-draw-undo') && await has('map-pill-fold') && !(await has('map-workbench-done')) && (await page.locator('[data-testid="map-workbench"] [data-testid="map-draw-undo"]').count()) === 0)
  const f0 = await features()
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38); await clickAt(0.55, 0.62)
  const pts = await ev('(() => { const s = ' + R + '.querySelector(\'[data-testid="map-pill-hint"]\'); return s?.textContent ?? "" })()')
  await shot('A2-03a-画到一半')
  check('药丸下面的提示行不挡画布点击（鼠标穿过）', await page.evaluate(([r]) => getComputedStyle(eval(r).querySelector('[data-testid="map-pill-hint"]')).pointerEvents === 'none', [R]))
  check('点了 3 下：药丸多出 [取消本笔] [完成本笔●]，下面提示「已点 3 处」；放不下时名字让位、次要键收进 [⋯]，整条不溢出', (await busy()) && await has('map-draw-finish') && pts.includes('已点 3 处') && await pillFits(), pts)
  const tip = await page.locator('.leaflet-tooltip, .leaflet-pm-tooltip').allInnerTexts().catch(() => [])
  check('画图时跟鼠标的提示是中文（Geoman 自带简体中文）', tip.length > 0 && tip.every((t) => !/[A-Za-z]{4,}/.test(t)), JSON.stringify(tip))
  await tid('map-tool-exit').click(); await settle(400)
  const dmsg = await tid('map-leave-confirm').innerText().catch(() => '')
  const dbtn = (await page.locator('[data-testid="map-leave-confirm"] .trpg-confirm__actions button').allInnerTexts()).map((x) => x.trim())
  await shot('A2-03b-画图半成品拦截')
  check('点 [‹ 退出]：弹确认，写明丢 3 个点；两个按钮「放弃未完成部分并退出 / 继续编辑」', dmsg.includes('3 个点') && dbtn.join('|') === '放弃未完成部分并退出|继续编辑', dbtn.join('|'))
  check('确认窗的主按钮（默认焦点）是「继续编辑」', (await page.locator('[data-testid="map-leave-stay"]').getAttribute('class')).includes('primary'))
  await tid('map-leave-stay').click(); await settle(400)
  check('点「继续编辑」：三个点原样还在，仍在画图', (await busy()) && (await tool()) === 'draw' && (await ev('(() => { const s = ' + R + '.querySelector(\'[data-testid="map-pill-hint"]\'); return s?.textContent ?? "" })()')).includes('已点 3 处'))
  await shot('A2-03b2-继续编辑点位还在')
  await tid('map-draw-finish').click(); await settle(700)
  check('[完成本笔]：写进存档一笔，不再有半成品', (await features()) === f0 + 1 && !(await busy()), `${f0} → ${await features()}`)
  await shot('A2-03f-完成本笔')
  await clickAt(0.3, 0.7); await clickAt(0.4, 0.75)
  await tid('map-draw-cancel').click(); await settle(300)
  check('[取消本笔]：清掉这一笔、不写，人还在画图里', !(await busy()) && (await features()) === f0 + 1 && (await tool()) === 'draw')
  await clickAt(0.3, 0.7); await clickAt(0.4, 0.75); await clickAt(0.35, 0.82)
  await page.keyboard.press('Escape'); await settle(400)
  check('Esc 第一下：只取消没画完的一笔，不弹窗、不退出', !(await busy()) && !(await modalOpen()) && (await tool()) === 'draw')
  await page.keyboard.press('Escape'); await settle(400)
  check('Esc 第二下：没东西可取消了，退出画图', (await tool()) === null && !(await modalOpen()))

  // 切层拦截：放弃 = 退出工具并切过去
  await tid('map-tool-draw').click(); await settle(400)
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38)
  await page.locator('[data-testid="map-floors"] button', { hasText: '白天' }).click(); await settle(400)
  const smsg = (await page.locator('[data-testid="map-leave-confirm"] .trpg-confirm__actions button').allInnerTexts()).map((x) => x.trim())
  check('画到一半点楼层「白天」：先拦（放弃未完成部分并切换 / 继续编辑），层没切', smsg.join('|') === '放弃未完成部分并切换|继续编辑' && (await ev('map.level._id')) === ids.night, smsg.join('|'))
  await tid('map-leave-go').click(); await settle(600)
  const switched = { lv: await ev('map.level._id'), tool: await tool() }
  await page.locator('[data-testid="map-floors"] button', { hasText: '夜晚' }).click(); await settle(500)
  check('选放弃：半成品清掉、退出工具、切到白天（回夜晚核对：只有之前完成的那一笔）', switched.lv === ids.day && switched.tool === null && (await features()) === f0 + 1, JSON.stringify({ ...switched, day: ids.day, f: await features(), f0 }))

  // 换页拦截 + 不再提醒
  const nav = (name) => page.locator('.trpg-window nav').getByRole('button', { name, exact: true }).first()
  await tid('map-tool-draw').click(); await settle(400)
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38)
  await nav('首页').click(); await settle(500)
  check('画到一半点「首页」：先拦（放弃未完成部分并离开），还在地图页', (await ev(`${pinia}._s.get('ui').page`)) === 'map' && (await page.locator('[data-testid="map-leave-go"]').innerText()).includes('并离开'))
  await shot('A2-03g-换页拦截')
  await tid('map-leave-stay').click(); await settle(300)
  check('「继续编辑」：留在地图页，点位还在', (await ev(`${pinia}._s.get('ui').page`)) === 'map' && (await busy()))
  await nav('首页').click(); await settle(500)
  await tid('map-leave-mute').click(); await settle(150)
  await tid('map-leave-go').click(); await settle(700)
  check('勾「不再提醒」再放弃：去了首页、记下不再提醒（本机）', (await ev(`${pinia}._s.get('ui').page`)) === 'home' && (await page.evaluate(() => localStorage.getItem('trpg-assistant:map-tool-noask-v1'))) === '1')
  await toMap(); await settle(500)
  check('回地图页：画图工具还开着（换页只放弃半成品，不关工具），没有半成品', (await tool()) === 'draw' && !(await busy()) && (await features()) === f0 + 1)
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38)
  await tid('map-tool-exit').click(); await settle(400)
  check('不再提醒后：有半成品点退出也不问，直接放弃退出', !(await modalOpen()) && (await tool()) === null && (await features()) === f0 + 1)
  await page.evaluate(() => localStorage.removeItem('trpg-assistant:map-tool-noask-v1'))

  // ── 用工具时点 [放置] = 切换（驾驶员 12-16 第 2 条按推荐） ──
  await tid('map-tool-ruler').click(); await settle(300)
  await tid('map-position-move').click(); await settle(400)
  check('测距里点右栏 [放置]（没半成品）：退出测距、进入放位置', (await tool()) === null && (await ev('map.ui.picking')) === true)
  await page.keyboard.press('Escape'); await settle(300)
  await tid('map-tool-draw').click(); await settle(400)
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38)
  await tid('map-position-move').click(); await settle(400)
  check('画到一半点 [放置]：先拦；继续编辑 = 不进放位置', await modalOpen())
  await tid('map-leave-stay').click(); await settle(300)
  check('继续编辑后：仍在画图、没进放位置', (await tool()) === 'draw' && (await ev('map.ui.picking')) === false && (await busy()))
  await page.keyboard.press('Escape'); await settle(300); await page.keyboard.press('Escape'); await settle(300)

  // ── A2-02 同一个队伍图章：进工具前 / 工具里 / 退出后 ──
  const stamp = page.locator('[data-who]').first()
  const stampBox = async () => { const b = await stamp.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 } }
  async function dragStamp(dx, dy) { const p = await stampBox(); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + dx / 2, p.y + dy / 2, { steps: 4 }); await page.mouse.move(p.x + dx, p.y + dy, { steps: 4 }); await page.mouse.up(); await settle(500) }
  await stamp.click(); await settle(300)
  await shot('A2-02a-进工具前-图章可拖')
  const p0 = await party(), h0 = await hist()
  const recenter = async () => { await tid('map-position-center').click(); await settle(500) }
  for (const t of ['draw', 'grid', 'ruler']) {
    await recenter()
    await tid(`map-tool-${t}`).click(); await settle(400)
    const pe = await stamp.evaluate((e) => getComputedStyle(e).pointerEvents)
    if (t === 'draw') await shot('A2-02b-工具里-图章可见不可拖')
    await dragStamp(60, 30)
    await page.locator('.leaflet-container').first().focus(); await page.keyboard.press('Control+z'); await settle(300)
    check(`${t}：图章照常显示但点击穿透（pointer-events none）；在图章上拖 + Ctrl+Z，队伍位置和位置撤销记录都不变`, pe === 'none' && (await stamp.isVisible()) && (await party()) === p0 && (await hist()) === h0, `pe=${pe}`)
    if (await busy()) { await page.keyboard.press('Escape'); await settle(300) }
    if (await modalOpen()) { await tid('map-leave-go').click(); await settle(400) }
    await tid('map-tool-exit').click().catch(() => undefined); await settle(400)
    if (await modalOpen()) { await tid('map-leave-go').click(); await settle(400) }
  }
  check('三种工具退出后没有动过数据：笔画数不变', (await features()) === f0 + 1)
  await recenter()
  await stamp.click(); await settle(300)
  await dragStamp(50, 0)
  const p1 = await party()
  check('退出工具后：真拖图章，队伍位置变了、撤销记录 +1', p1 !== p0 && (await hist()) === h0 + 1, `${p0} → ${p1}`)
  await shot('A2-02c-退出后-真拖动')
  await page.locator('.leaflet-container').first().focus(); await page.keyboard.press('Control+z'); await settle(500)
  check('Ctrl+Z 撤回：队伍回到原位', (await party()) === p0, `${await party()} vs ${p0}`)

  // ── 测距药丸 ──
  await tid('map-tool-ruler').click(); await settle(300)
  check('测距没开始时：药丸「测距」，下面提示怎么量', (await tid('map-pill-label').innerText()).trim() === '测距' && (await tid('map-pill-hint').innerText()).includes('单击加折点'))
  const s0 = await stage()
  await page.mouse.click(s0.x + s0.w * 0.3, s0.y + s0.h * 0.5); await settle(200)
  await page.mouse.dblclick(s0.x + s0.w * 0.7, s0.y + s0.h * 0.5); await settle(500)
  const rt = (await tid('map-pill-label').innerText()).trim()
  await shot('A2-附-测距药丸')
  check('量完：药丸写「测距 · 共 N 尺（N 格）」，提示行收起', rt.startsWith('测距 · 共') && rt.includes('格') && !(await has('map-pill-hint')), rt)
  await tid('map-ruler-clear').click(); await settle(200)
  check('[清除]：回到「测距」', (await tid('map-pill-label').innerText()).trim() === '测距')
  await tid('map-tool-exit').click(); await settle(300)

  // ── A2-01 工作台：拖高、折成细条（工具仍有效）、双击回默认 ──
  await tid('map-tool-draw').click(); await settle(500)
  const b0 = await box('[data-testid="map-workbench"]')
  await shot('A2-01a-工作台默认')
  const grip = await box('[data-testid="map-workbench-grip"]')
  await page.mouse.move(grip.x + 60, grip.y + grip.h / 2); await page.mouse.down(); await page.mouse.move(grip.x + 60, grip.y - 30, { steps: 4 }); await page.mouse.move(grip.x + 60, grip.y - 60, { steps: 4 }); await page.mouse.up(); await settle(400)
  const b1 = await box('[data-testid="map-workbench"]')
  check('拖上沿：工作台变高并记在本机', b1.h >= b0.h + 50 && (await ev('map.local.benchHeight')) >= b0.h + 50, `${b0.h} → ${b1.h}`)
  await shot('A2-01b-工作台拖高')
  await tid('map-pill-fold').click(); await settle(400)
  const b2 = await box('[data-testid="map-workbench"]')
  check('药丸 [详情 ⌄]：工作台折成 ≤32px 细条，画图工具仍开着；药丸和提示行都不压缩放列', b2.h <= 33 && (await tool()) === 'draw' && await pillFits(), String(b2.h))
  await shot('A2-01c-工作台折成细条')
  await tid('map-pill-fold').click(); await settle(400)
  check('再点展开：回到拖好的高度', Math.abs((await box('[data-testid="map-workbench"]')).h - b1.h) <= 2)
  { const g = await box('[data-testid="map-workbench-grip"]'); await page.mouse.dblclick(g.x + 60, g.y + g.h / 2) } await settle(400)
  check('双击上沿：回默认高度', (await ev('map.local.benchHeight')) === null && Math.abs((await box('[data-testid="map-workbench"]')).h - b0.h) <= 2)
  await tid('map-tool-exit').click(); await settle(300)

  // ── 大窗口：画图 / 网格药丸完整样子（不收 [⋯]） ──
  await reloadAt({ x: 20, y: 20, w: 1640, h: 1000 }, { width: 1700, height: 1080 })
  await tid('map-tool-grid').click(); await settle(500)
  check('大窗口网格药丸完整：「‹ 退出 │ 校准中 │ 网格显示 ━● │ 取消调整 / 应用校准 │ 参数 ⌄」', (await tid('map-pill-label').innerText()).includes('校准中') && await has('map-pill-fold') && !(await has('map-pill-more')) && await pillFits())
  await shot('A2-附-大窗口网格药丸')
  await tid('map-tool-exit').click(); await settle(300)
  await tid('map-tool-draw').click(); await settle(400)
  await clickAt(0.35, 0.35); await clickAt(0.62, 0.38); await clickAt(0.55, 0.62)
  check('大窗口落笔后药丸完整：名字、[取消本笔] [完成本笔]、↶ ↷、详情都在', await has('map-pill-label') && await has('map-draw-finish') && await has('map-draw-undo') && await has('map-pill-fold') && await pillFits())
  await shot('A2-附-大窗口画图药丸')
  await page.keyboard.press('Escape'); await settle(300); await page.keyboard.press('Escape'); await settle(300)
  await reloadAt()

  // ── A2-04 反复进出：没有重复画布 / 图章 / 监听留下的东西 ──
  const count = () => page.evaluate(([r]) => { const root = eval(r); return { canvas: root.querySelectorAll('.map-stage canvas').length, stamps: root.querySelectorAll('[data-who]').length, pm: root.querySelectorAll('.leaflet-pm-draggable, .marker-icon').length } }, [R])
  const round = async () => { for (const t of ['draw', 'grid', 'ruler']) { await tid(`map-tool-${t}`).click(); await settle(80); await tid('map-tool-exit').click(); await settle(80); if (await modalOpen()) await tid('map-leave-go').click() } }
  const cBefore = await count()
  await round(); await settle(300)
  const c0 = await count()
  console.log('canvas before any tool', JSON.stringify(cBefore), 'after first round', JSON.stringify(c0))
  for (let i = 0; i < 10; i++) for (const t of ['draw', 'grid', 'ruler']) { await tid(`map-tool-${t}`).click(); await settle(80); await tid('map-tool-exit').click(); await settle(80); if (await modalOpen()) await tid('map-leave-go').click() }
  await settle(400)
  const c1 = await count()
  check('三种工具各进出 10 次：画布、图章、编辑手柄数量不变，没改数据', JSON.stringify(c0) === JSON.stringify(c1) && (await features()) === f0 + 1 && (await party()) === p0, `${JSON.stringify(c0)} → ${JSON.stringify(c1)}`)

  // ── A2-04 只读：测距能用、[#] 能切，画图 / 网格灰 ──
  await ev('(camp.readOnly = true, 0)'); await settle(500)
  for (const t of await page.locator('.trpg-toast').all()) await t.click().catch(() => undefined)
  check('只读：画图 / 网格灰掉，测距可用', (await tid('map-tool-draw').isDisabled()) && (await tid('map-tool-grid').isDisabled()) && !(await tid('map-tool-ruler').isDisabled()))
  const ro0 = await rawGrid(), sh0 = await ev('map.gridShown')
  await tid('map-grid-toggle').click(); await settle(300)
  check('只读：左下 [#] 照样能切（本机），存档不变', (await ev('map.gridShown')) === !sh0 && (await rawGrid()) === ro0)
  await tid('map-grid-toggle').click(); await settle(200)
  await tid('map-tool-ruler').click(); await settle(300)
  await page.mouse.click(s0.x + s0.w * 0.3, s0.y + s0.h * 0.4); await page.mouse.dblclick(s0.x + s0.w * 0.6, s0.y + s0.h * 0.4); await settle(400)
  check('只读：测距照常量', (await tid('map-pill-label').innerText()).includes('共'))
  await shot('A2-04a-只读测距')
  await tid('map-tool-exit').click(); await settle(300)
  await ev('(camp.readOnly = false, 0)'); await settle(300)
  for (const t of await page.locator('.trpg-toast').all()) await t.click().catch(() => undefined)

  // ── A2-01 窄档（390）：工作台浮窗 [⌄][×]，药丸次要按钮收进 [⋯] ──
  await page.setViewportSize({ width: 390, height: 844 }); await settle(900)
  await tid('map-tool-draw').click(); await settle(500)
  const fl = await page.evaluate(([r]) => { const root = eval(r); const b = root.querySelector('[data-testid="map-workbench"]'); const st = root.querySelector('.map-stage').getBoundingClientRect(); const bb = b?.getBoundingClientRect(); return { float: b?.getAttribute('data-float'), inStage: !!bb && bb.top >= st.top && bb.bottom <= st.bottom + 1 } }, [R])
  check('窄档：工作台浮在画布里（不压到下面的右栏），有 [⌄] 和 [×]', fl.float === 'true' && fl.inStage && await has('map-workbench-fold') && await has('map-workbench-close'), JSON.stringify(fl))
  check('窄档没落笔：药丸放得下，完整显示', !(await has('map-pill-more')) && await has('map-draw-undo'))
  await clickAt(0.35, 0.3); await clickAt(0.62, 0.32); await clickAt(0.5, 0.5)
  check('窄档落笔后放不下：名字先藏、↶ ↷ 和详情收进 [⋯]，[取消本笔] [完成本笔] 留在药丸上', await has('map-pill-more') && !(await has('map-draw-undo')) && !(await has('map-pill-label')) && await has('map-draw-finish') && await has('map-draw-cancel'))
  const pillOk = await page.evaluate(([r]) => { const root = eval(r); const p = root.querySelector('[data-testid="map-toolbar"]').getBoundingClientRect(); const s = root.querySelector('.map-stage').getBoundingClientRect(); return p.left >= s.left && p.right <= s.right + 1 }, [R])
  check('窄档药丸在画布内放得下', pillOk)
  await shot('A2-01d-窄档工作台浮窗')
  await page.keyboard.press('Escape'); await settle(300)
  await tid('map-workbench-fold').click(); await settle(300)
  await shot('A2-01e-窄档浮窗收起')
  check('窄档 [⌄]：浮窗收起，工具仍开着', (await page.locator('[data-testid="map-workbench"]').getAttribute('data-folded')) === 'true' && (await tool()) === 'draw')
  await tid('map-workbench-fold').click(); await settle(300)
  await tid('map-workbench-close').click(); await settle(400)
  check('窄档 [×]（没半成品）：退出画图', (await tool()) === null)
}

await fixture('3-a2', main)
