// P8-3 B1 共用树与左栏（Chrome / WebKit 分开串行）：执行规划 §5 B1、设计 v6 D05 / §5.2 / §5.3 C1–C2。
// 图号：B1-01 多集深树默认 · 02 长名与深层 · 03 搜索展开路径 / 搜不到 · 04 四种状态 + 只剩缺原版的集 · 05 [!] 小窗 · 06 点「N份」直开文件与数据 ·
//       07 三种落点连续帧与成功 · 08 拖放取消（Esc / 窗外松手 / 失焦）· 09 不合法被拒 / 写入失败清空 · 10 键盘走「整理层级位置 ▸」· 11 窄屏耳标盖层 · 12 地图设置同一套树行。
// 全部从真实控件操作（造数据除外），数据前后值从 store 独立读。
// 运行（仓库根）：perl -e 'alarm 590; exec @ARGV' node tests/e2e/library/p8-3-b1-tree.mjs   （ENGINE=webkit；SKIP_BUILD=1；E2E_DIST=隔离构建目录）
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
const IMG = { world: b64(png(800, 600, [196, 182, 150])), day: b64(png(640, 480, [170, 190, 160])), night: b64(png(640, 480, [70, 80, 110])), small: b64(png(320, 240, [180, 170, 140])) }
// 经纬度的点放到图片底图上 = 坐标和底图对不上（与事实稿图 03 同一种）
const GEO = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', id: 'p1', properties: { name: '呵欠门旅店' }, geometry: { type: 'Point', coordinates: [10, 10] } }] })
const GEO2 = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', id: 'g1', properties: { name: '城邦边界' }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [400, 0], [400, 300], [0, 300], [0, 0]]] } }] })
const GEO3 = JSON.stringify({ type: 'FeatureCollection', features: [{ type: 'Feature', id: 't1', properties: { name: '陷阱' }, geometry: { type: 'Point', coordinates: [12, 11] } }] })
const LONG_ATLAS = '剑湾北地·遗忘国度旧版大地图集（超长名字测试截断）'
const CITY = '深水城（白天 / 夜晚两层）'
const SEWER = '深水城下水道第三层东段（超长名字测试截断）'
const WIN = { x: 160, y: 130, w: 960, h: 640 }
const R = `document.querySelector('#trpg-assistant-root').shadowRoot`
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function main({ page, ev, settle, shot, tid, check, closeModal, toastText }) {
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
  const tree = page.locator('[data-testid="map-left"] [data-testid="map-tree"]')
  const rowOf = (name) => tree.locator('.map-tnode', { has: page.locator(':scope > .map-tnode__name .map-row__label', { hasText: new RegExp(`^${esc(name)}$`) }) }).first()
  const dropState = () => page.evaluate(([r]) => { const t = eval(r).querySelector('[data-testid="map-left"] [data-testid="map-tree"]'); return { drop: [...t.querySelectorAll('[data-drop]')].map((e) => e.getAttribute('data-drop')), dragging: t.querySelectorAll('[data-dragging]').length, hint: t.querySelector('[data-testid="map-drop-hint"]')?.textContent ?? '' } }, [R])
  const parentOf = (id) => ev(`(map.scenes.find(s => s._id === ${JSON.stringify(id)})?.flags?.['trpg-assistant']?.parent ?? null)`)
  const idOf = (name) => ev(`map.scenes.find(s => s.name === ${JSON.stringify(name)})?._id ?? null`)
  const menuLabels = () => page.locator('.trpg-dropdown__item .trpg-dropdown__label').allInnerTexts().then((a) => a.map((s) => s.trim()))
  const issueBeforeName = (loc) => loc.evaluate((el) => { const w = el.querySelector(':scope > .trpg-issue-btn'); const n = el.querySelector(':scope > .map-tnode__name'); return !!w && !!n && !!(w.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) })
  /** 真鼠标拖：从 from 的拖动柄拖到 to 行的 frac 高度处；finish = drop 松手 / esc 按 Esc / out 拖到窗外松手 / blur 失焦 / keep 停在那里。 */
  async function drag(from, to, frac, { name = null, finish = 'drop' } = {}) {
    await to.scrollIntoViewIfNeeded(); await from.scrollIntoViewIfNeeded(); await settle(150)
    const g = await from.locator(':scope > .map-tnode__grip').boundingBox()
    const t = await to.boundingBox()
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down()
    await page.mouse.move(g.x + g.width / 2 + 6, g.y + g.height / 2 + 6, { steps: 3 })
    const tx = t.x + t.width * 0.55, ty = t.y + t.height * frac
    await page.mouse.move(tx, ty, { steps: 10 }); await settle(150)
    // 浏览器拖动时最后一下移动要等下一次移动才送达：原地再挪两下，让落点停在这里
    await page.mouse.move(tx + 1, ty); await settle(80); await page.mouse.move(tx, ty); await settle(300)
    const mid = await dropState()
    if (name) await shot(name)
    if (finish === 'drop') await page.mouse.up()
    else if (finish === 'esc') { await page.keyboard.press('Escape'); await settle(150); await page.mouse.up() }
    else if (finish === 'out') { await page.mouse.move(4, 4, { steps: 6 }); await page.mouse.up() }
    else if (finish === 'blur') { await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await settle(150); await page.mouse.up() }
    await settle(700)
    return { mid, after: await dropState() }
  }

  await reloadAt()
  // ── 造数据：三个集 + 一个空集；多级树、长名、两层昼夜、只有数据、真空白；数据和底图对不上；三张缺原版的图 ──
  const ids = await ev(`(async () => {
    const f = (name, b64, type = 'image/png') => ({ path: name, file: new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type }) })
    const g = (name, text) => f(name, btoa(unescape(encodeURIComponent(text))), 'application/geo+json')
    const place = async (files, target) => { const an = await map.analyzeFiles(files); return (await map.placePlan(an, map.autoPlan(an, target))).first }
    const world = await place([f('north.png', '${IMG.world}')], { mode: 'new', atlas: { name: ${JSON.stringify(LONG_ATLAS)} }, parent: null, name: '北地全图' })
    const atlas = map.atlasOf(map.scenes.find((s) => s._id === world))
    const city = await place([f('city-day.png', '${IMG.day}'), g('inn.geojson', ${JSON.stringify(GEO)})], { mode: 'new', atlas: { id: atlas }, parent: world, name: ${JSON.stringify(CITY)} })
    await map.placeFile(new File([Uint8Array.from(atob('${IMG.night}'), (c) => c.charCodeAt(0))], 'city-night.png', { type: 'image/png' }), { scene: city, level: null, as: 'add' })
    const lv = map.scenes.find((s) => s._id === city).levels.map((l) => l._id)
    await map.renameLevel(city, lv[0], '白天'); await map.renameLevel(city, lv[1], '夜晚')
    // 只挂夜晚这一层的数据（也对不上）：层级行自己的 [!]
    await place([g('traps.geojson', ${JSON.stringify(GEO3)})], { mode: 'into', scene: city, level: lv[1] })
    const sewer = await place([f('sewer.png', '${IMG.small}')], { mode: 'new', atlas: { id: atlas }, parent: city, name: ${JSON.stringify(SEWER)} })
    let p = sewer
    for (const n of ['下水道密室', '密室甲', '密室乙', '密室丙']) p = await place([f(n + '.png', '${IMG.small}')], { mode: 'new', atlas: { id: atlas }, parent: p, name: n })
    const data = await place([g('borders.geojson', ${JSON.stringify(GEO2)})], { mode: 'new', atlas: { id: atlas }, parent: null, name: '城邦地理数据' })
    const two = await map.createAtlas('第二地图集')
    await place([f('port.png', '${IMG.small}')], { mode: 'new', atlas: { id: two }, parent: null, name: '港口城' })
    await place([f('isle.png', '${IMG.small}')], { mode: 'new', atlas: { id: two }, parent: null, name: '灯塔岛' })
    const onlyLost = await map.createAtlas('只剩缺原版的集')
    const empty = await map.createAtlas('空的地图集')
    await camp.flush()
    map.loadAtlas(atlas); map.open(city)
    return { world, city, sewer, data, atlas, two, onlyLost, empty, levels: lv }
  })()`)
  await settle(1200)
  // 新建空白图：从标签栏的 [＋] 真点（B1 把它从集名旁挪到标签栏右侧）
  await tid('map-new-top').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: '新建空白地图' }).first().click(); await settle(700)
  await tid('map-name').fill('旧仓库草图'); await tid('map-submit').click()
  await page.waitForFunction(`!${R}.querySelector('.trpg-modal')`, null, { timeout: 30_000 }); await settle(900)
  ids.blank = await idOf('旧仓库草图')
  check('[＋] 在「地图」标签栏右侧：新建的空白图进了当前集', !!ids.blank && (await ev(`map.atlasOf(map.scenes.find(s => s._id === ${JSON.stringify(ids.blank)}))`)) === ids.atlas)
  // 真空集（这时还没有缺原版的图）：写「「空的地图集」里还没有地图」
  await tree.locator(`[data-atlas="${ids.empty}"] > .map-tnode__name`).click(); await settle(900)
  check('真空集：写「「空的地图集」里还没有地图」', ((await tree.locator('[data-testid="map-atlas-empty-note"]').innerText().catch(() => '')) ?? '').includes('「空的地图集」里还没有地图'))
  await shot('B1-04c-真空集')
  // 空集的集行菜单：存书架、导出灰掉写原因
  await tree.locator(`[data-atlas="${ids.empty}"] > [data-testid="map-atlas-more"]`).click(); await settle(300)
  const emptyItems = await page.locator('.trpg-dropdown__item').evaluateAll((els) => els.map((e) => [e.querySelector('.trpg-dropdown__label')?.textContent?.trim(), e.hasAttribute('data-disabled'), e.querySelector('.trpg-dropdown__reason')?.textContent ?? '']))
  check('空集：「将整集存入书架…」「导出地图集…」灰掉，写「集里还没有地图」', emptyItems.filter(([l]) => l === '将整集存入书架…' || l === '导出地图集…').every(([, d, r]) => d && r === '集里还没有地图'), JSON.stringify(emptyItems))
  await page.keyboard.press('Escape'); await settle(300)
  await ev(`(map.loadAtlas(${JSON.stringify(ids.atlas)}), map.open(${JSON.stringify(ids.city)}), 0)`); await settle(800)
  // 缺原版的图：引用的版本书架上没有（同 la-manage 的造法）。LOST2 本战役改过集和上级（挂在深水城下），LOST3 改到「只剩缺原版的集」，LOST1 没改过
  await ev(`(async () => { const m = camp.workspace.data.map; camp.updateData(d => ({ ...d, map: { ...m, refs: [...(m.refs ?? []), { map: 'LOST1', version: 'NOPE1', name: '失落矿坑' }, { map: 'LOST2', version: 'NOPE2', name: '废弃灯塔' }, { map: 'LOST3', version: 'NOPE3', name: '沉没神殿' }], patches: { ...(m.patches ?? {}), LOST2: { scene: { folder: ${JSON.stringify(ids.atlas)}, flags: { 'trpg-assistant': { parent: ${JSON.stringify(ids.city)} } } } }, LOST3: { scene: { folder: ${JSON.stringify(ids.onlyLost)} } } } } })); await camp.flush() })()`)
  await settle(1500)
  await ev(`(map.loadAtlas(${JSON.stringify(ids.atlas)}), map.open(${JSON.stringify(ids.city)}), 0)`); await settle(800)
  check('缺原版的图读出来 3 张', (await ev('map.missingRows.length')) === 3, String(await ev('map.missingRows.length')))

  // ── B1-01 多集深树默认样子 ──
  await shot('B1-01-多集深树默认')
  const atlasRows = await tree.locator('[data-testid="map-atlas-row"]').count()
  check('四个地图集各一行（当前集展开，其他集折成一行）', atlasRows === 4, String(atlasRows))
  const cur = tree.locator(`[data-testid="map-atlas-row"][data-atlas="${ids.atlas}"]`)
  check('当前集：展开、标 [当前]', (await cur.getAttribute('aria-expanded')) === 'true' && (await cur.locator('[data-testid="map-atlas-current"]').count()) === 1)
  const second = tree.locator(`[data-testid="map-atlas-row"][data-atlas="${ids.two}"]`)
  check('其他集：收起，标「2图」', (await second.getAttribute('aria-expanded')) === 'false' && (await second.locator('.map-row__meta').innerText()) === '2图')
  check('原来的「当前集 ▾」头部没了；标签栏右侧有 [＋]；搜索框写「搜地图名…」，旁边有 [⇅]', (await tid('map-atlas-switch').count()) === 0 && (await page.locator('.map-side__tabs [data-testid="map-new-top"], [data-testid="map-left"] [data-testid="map-new-top"]').count()) >= 1 && (await tid('map-left-search').getAttribute('placeholder')) === '搜地图名…' && (await tid('map-tree-all').count()) === 1)
  const cityRow = rowOf(CITY)
  check('多层图标「2层」', (await cityRow.locator(':scope > .map-row__meta').innerText()) === '2层')
  check('相对书架没改过的图（本分支新建）不画圆圈、不标已改', (await tree.locator('[data-testid="map-row-changed"]').count()) === 0 && (await tree.locator('[data-node^="S|"] > .map-tnode__badge', { hasText: '●' }).count()) === 0)
  // 层级行份数：和「文件与数据」同一个目录（独立从 store 读那张图的目录对照）
  const cat = await ev(`map.mapContent(${JSON.stringify(ids.city)}).groups.map(g => [g.level, g.entries.length])`)
  const shown = await tree.locator(`[data-node^="V|${ids.city}|"]`).evaluateAll((els) => els.map((e) => [e.getAttribute('data-level'), e.querySelector('[data-testid="map-level-count"]')?.textContent ?? '']))
  const want = cat.filter(([l]) => l).map(([l, n]) => [l, n ? `${n}份` : ''])
  check('层级行「N份」= 地图设置「文件与数据」里这一层的行数', JSON.stringify([...shown].sort()) === JSON.stringify([...want].sort()), JSON.stringify({ shown, want }))
  const whole = cat.find(([l]) => l === null)?.[1] ?? 0
  check(whole ? `整图共用行在（${whole}份）` : '没有整图数据：不出整图共用行', whole ? (await tree.locator(`[data-node="W|${ids.city}"] [data-testid="map-whole-count"]`).innerText()) === `${whole}份` : (await tree.locator(`[data-node="W|${ids.city}"]`).count()) === 0)
  check('当前层级行：整行高亮 + 左边主色竖条（只有一层是当前，D05 的 ● 在窄栏放不下改成竖条）', (await tree.locator(`[data-node^="V|${ids.city}|"][data-current="true"]`).count()) === 1 && (await tree.locator(`[data-node^="V|${ids.city}|"][data-current="true"]`).evaluate((el) => getComputedStyle(el).boxShadow !== 'none')))
  // 默认窗口（左栏 208）：每一行名字至少露出两个字、状态字不被截断
  const squeeze = await tree.locator('.map-tnode').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => { const l = e.querySelector(':scope > .map-tnode__name .map-row__label'); const m = e.querySelector(':scope > .map-row__meta'); return { n: l?.textContent ?? '', lw: l ? Math.round(l.getBoundingClientRect().width) : 99, mOk: !m || m.scrollWidth <= m.clientWidth + 1 } }).filter((x) => x.n && (x.lw < 24 || !x.mOk)))
  check('默认窗口：每行名字至少露出两个字，状态字（N层 / 仅数据 / N图…）不截断', squeeze.length === 0, JSON.stringify(squeeze))
  const cutMenus = await page.evaluate(([r]) => { const b = eval(r).querySelector('[data-testid="map-left-body"]').getBoundingClientRect(); return [...eval(r).querySelectorAll('[data-testid="map-left"] [data-testid="map-tree"] .map-tnode > .trpg-more, [data-testid="map-left"] [data-testid="map-tree"] .map-tnode > .trpg-issue-btn')].filter((e) => e.offsetParent && e.getBoundingClientRect().right > b.right + 1).map((e) => e.closest('.map-tnode').getAttribute('data-node') + ':' + Math.round(e.getBoundingClientRect().right - b.right)) }, [R])
  check('默认窗口：每行的 [!] 和 [⋯] 都完整露在左栏里（没被挤出去）', cutMenus.length === 0, JSON.stringify(cutMenus))

  // ── B1-04 四种状态 ──
  const stateOf = (name) => rowOf(name).getAttribute('data-state')
  const metaOf = (name) => rowOf(name).locator(':scope > .map-row__meta').innerText().catch(() => '')
  check('有底图：北地全图（单层不标层数）', (await stateOf('北地全图')) === 'base' && (await metaOf('北地全图')) === '')
  check('仅数据：城邦地理数据（不再标空白，图标换成层级图标）', (await stateOf('城邦地理数据')) === 'data' && (await metaOf('城邦地理数据')) === '仅数据')
  check('真空白：旧仓库草图', (await stateOf('旧仓库草图')) === 'blank' && (await metaOf('旧仓库草图')) === '空白')
  const lost1 = tree.locator('[data-node="X|LOST1"]')
  check('缺少原版：失落矿坑在当前集末尾（原来的集不明），[!] 在最前', (await lost1.count()) === 1 && (await lost1.locator(':scope > .map-row__meta').innerText()) === '缺少原版' && await issueBeforeName(lost1))
  const lastTop = await tree.locator(`[data-node="A|${ids.atlas}"] + [role="group"] > .map-tnode`).last().getAttribute('data-node')
  check('失落矿坑排在当前集顶层最后一行', lastTop === 'X|LOST1', String(lastTop))
  check('废弃灯塔（本战役改过集和上级）挂回深水城下面', (await tree.locator(`[data-node="S|${ids.city}"] + [role="group"] > [data-node="X|LOST2"]`).count()) === 1)
  check('树下面不再单独列缺原版的行', (await page.locator('[data-testid="map-left"] .map-side__body > [data-testid="map-missing-tree-row"]').count()) === 0)
  await shot('B1-04a-四种状态')

  // ── C1 [!] 前置：图行和层级行 ──
  const cityWarn = cityRow.locator(':scope > [data-testid="map-row-bad"]')
  check('深水城（有对不上的数据）：[!] 在图标和名字前面', (await cityWarn.count()) === 1 && await issueBeforeName(cityRow))
  const badLevel = tree.locator(`[data-node^="V|${ids.city}|"]:has(> [data-testid="map-level-bad"])`)
  check('只有挂着对不上数据的夜晚层有 [!]（在名字前）；白天层没有', (await badLevel.count()) === 1 && (await badLevel.getAttribute('data-level')) === ids.levels[1] && await issueBeforeName(badLevel), String(await badLevel.count()))
  check('整张图共用的数据对不上：[!] 报在「整图共用」行，不在每层重复', (await tree.locator(`[data-node="W|${ids.city}"] > [data-testid="map-whole-bad"]`).count()) === 1)
  check('只剩缺原版的集（没切过去）：集行写「1图」', (await tree.locator(`[data-atlas="${ids.onlyLost}"] > .map-row__meta`).innerText()) === '1图')

  // ── B1-05 [!] 小窗：点开；鼠标移进去不消失；移出才收；按钮直达 ──
  await cityWarn.click(); await settle(400)
  const pop = page.locator('[data-testid="issue-popover"]')
  const popText = await pop.innerText().catch(() => '')
  check('点 [!]：小窗打开，写人话原因（整图共用一份、夜晚一份），每条带 [手动对齐位置…] [查看文件与数据…]', (await pop.count()) === 1 && popText.includes('整张图共用的 1 份') && popText.includes('层级「夜晚」有 1 份') && (await pop.locator('[data-testid="map-issue-align"], [data-testid="map-issue-fix"]').count()) === 2 && (await pop.locator('[data-testid="map-issue-files"]').count()) === 2, popText)
  const pb = await pop.boundingBox()
  await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2, { steps: 6 }); await settle(700)
  check('鼠标移进小窗：不消失', (await pop.count()) === 1)
  await shot('B1-05a-图行感叹号小窗')
  await page.mouse.move(pb.x + pb.width + 260, pb.y + pb.height + 200, { steps: 6 }); await settle(700)
  check('鼠标移出 [!] 和小窗：自动收起', (await pop.count()) === 0)
  await badLevel.first().locator(':scope > [data-testid="map-level-bad"]').click(); await settle(400)
  await shot('B1-05b-层级行感叹号小窗')
  const lvText = await pop.innerText()
  check('层级行小窗：写明哪一层、哪份数据对不上', lvText.includes('层级「') && lvText.includes('位置未对齐'), lvText)
  await pop.locator('[data-testid="map-issue-align"]').click(); await settle(900)
  check('[手动对齐位置…] 直达对齐页（先切到那张图那一层）', (await tid('map-align').count()) === 1 && (await ev('map.current?._id')) === ids.city)
  await closeModal()
  await tree.locator('[data-node="X|LOST1"] > [data-testid="map-missing-bad"]').click(); await settle(400)
  check('缺原版小窗：说明修改保留、原来的集不明，给 [处理缺少的原版…]', (await pop.innerText()).includes('原来所在的集不明') && (await pop.locator('[data-testid="map-issue-missing"]').count()) === 1)
  await shot('B1-05c-缺原版小窗')
  await pop.locator('[data-testid="map-issue-missing"]').click(); await settle(1000)
  check('[处理缺少的原版…] 直达处理页（3 张都列出）', (await tid('map-missing-row').count()) === 3, String(await tid('map-missing-row').count()))
  await closeModal()
  // 触屏：右上 × 关
  await cityWarn.click(); await settle(300)
  await tid('issue-popover-close').click(); await settle(300)
  check('小窗右上 × 能关', (await pop.count()) === 0)

  // ── B1-06 点「N份」：打开地图设置「文件与数据」并定位到这一层 ──
  const dayCount = tree.locator(`[data-node="V|${ids.city}|${ids.levels[0]}"] [data-testid="map-level-count"]`)
  if (await dayCount.count()) {
    await dayCount.click(); await settle(1000)
    const focus = await page.locator('[data-testid="map-files"] [data-focus="true"]').getAttribute('data-node').catch(() => null)
    check('点「N份」：地图设置开在「文件与数据」，定位到这一层', (await tid('map-files').count()) === 1 && focus === `L|${ids.levels[0]}`, String(focus))
    await shot('B1-06-点份数直开文件与数据')
    // ── B1-12 地图设置里同一套树行 ──
    const sameRow = await page.locator('[data-testid="map-files"] .map-tnode').first().evaluate((el) => el.classList.contains('map-row') && !!el.querySelector(':scope > .map-tnode__name'))
    check('地图设置「文件与数据」用的是同一套树行', sameRow)
    await closeModal()
  } else check('白天层有「N份」', false, '白天层没有份数')

  // ── B1-02 长名与深层 ──
  const atlasLabel = cur.locator(':scope > .map-tnode__name .map-row__label')
  check('长集名：省略显示、悬停看全名', await atlasLabel.evaluate((el) => el.scrollWidth > el.clientWidth) && (await atlasLabel.getAttribute('title')) === LONG_ATLAS)
  const deepRow = rowOf('密室丙'), capRow = rowOf('下水道密室')
  const padDeep = await deepRow.evaluate((el) => getComputedStyle(el).paddingLeft), padCap = await rowOf('密室甲').evaluate((el) => getComputedStyle(el).paddingLeft)
  check('超过 4 级不再加缩进（第 5、7 级同一缩进），改画浅竖线', padDeep === padCap && (await deepRow.locator(':scope > .map-tnode__deep').count()) === 1, `${padDeep} / ${padCap}`)
  const deepTitle = await deepRow.locator('.map-row__label').getAttribute('title')
  check('悬停看完整路径（集 › … › 密室丙）', deepTitle?.startsWith(LONG_ATLAS) && deepTitle.includes(SEWER) && deepTitle.endsWith('密室丙'), String(deepTitle))
  await capRow.scrollIntoViewIfNeeded()
  await deepRow.locator('.map-row__label').hover(); await settle(600)
  await shot('B1-02-长名与深层')

  // ── 切换集：点集头 = 切过去并展开 ──
  await second.locator(':scope > .map-tnode__name').click(); await settle(900)
  check('点「第二地图集」集头：切过去（当前集变了）并展开，原来的集收起', (await ev('map.atlasId')) === ids.two && (await second.getAttribute('aria-expanded')) === 'true' && (await cur.getAttribute('aria-expanded')) === 'false')
  await tree.locator(`[data-atlas="${ids.onlyLost}"] > .map-tnode__name`).click(); await settle(900)
  check('只剩缺原版的集：不写「还没有地图」，列出沉没神殿', (await tree.locator('[data-testid="map-atlas-empty-note"]').count()) === 0 && (await tree.locator('[data-node="X|LOST3"]').count()) === 1)
  await shot('B1-04b-只剩缺原版的集')
  await tree.locator(`[data-atlas="${ids.empty}"] > .map-tnode__name`).click(); await settle(900)
  check('有一张不知道原来在哪个集的缺原版图时：它排在当前看的集末尾，所以空集也不写「还没有地图」', (await tree.locator('[data-testid="map-atlas-empty-note"]').count()) === 0 && (await tree.locator(`[data-atlas="${ids.empty}"] + [role="group"] > [data-node="X|LOST1"]`).count()) === 1)
  await cur.locator(':scope > .map-tnode__name').click(); await settle(900)
  check('点回原来的集：回到上次看的深水城', (await ev('map.atlasId')) === ids.atlas && (await ev('map.current?._id')) === ids.city)

  // ── 集行 [⋯]：设计 agent 四段语法，和地图管理同名同序 ──
  await cur.locator(':scope > [data-testid="map-atlas-more"]').click(); await settle(300)
  const atlasItems = await menuLabels()
  check('集行菜单：编辑名称与简介… / 导入到此集… / 新建空白地图… / 将整集存入书架… / 导出地图集… / 从本战役移出地图集…', JSON.stringify(atlasItems) === JSON.stringify(['编辑名称与简介…', '导入到此集…', '新建空白地图…', '将整集存入书架…', '导出地图集…', '从本战役移出地图集…']), JSON.stringify(atlasItems))
  await shot('B1-01b-集行菜单')
  check('点集行 [⋯] 不切集、不收起', (await ev('map.atlasId')) === ids.atlas && (await cur.getAttribute('aria-expanded')) === 'true')
  await page.locator('.trpg-dropdown__item', { hasText: '编辑名称与简介…' }).click(); await settle(1200)
  check('编辑名称与简介…：打开地图管理，直接展开这个集的改名表单', (await tid('map-atlas-form').count()) === 1 && (await tid('map-atlas-form-name').inputValue()) === LONG_ATLAS)
  const manageItems = await (async () => { await page.locator('[data-testid="map-manage-campaign"] [data-testid="map-atlas-more"]').first().click(); await settle(300); const a = await menuLabels(); await page.keyboard.press('Escape'); await settle(300); return a })()
  check('地图管理里的集行菜单和左栏同名同序', JSON.stringify(manageItems) === JSON.stringify(atlasItems), JSON.stringify(manageItems))
  await closeModal()
  await cur.locator(':scope > [data-testid="map-atlas-more"]').click(); await settle(300)
  await page.locator('.trpg-dropdown__item', { hasText: '从本战役移出地图集…' }).click(); await settle(1200)
  check('从本战役移出地图集…：打开地图管理，直接展开移出确认区（还没删）', (await tid('map-atlas-delete').count()) === 1 && (await ev(`map.atlasList.some(a => a._id === ${JSON.stringify(ids.atlas)})`)))
  await closeModal()

  // ── 图行 [⋯]：设计顺序（「地图编辑」B3 前先留着） ──
  await cityRow.locator(':scope > [data-testid="map-row-more"]').click(); await settle(300)
  const mapItems = await menuLabels()
  check('图行菜单：地图设置… / 地图编辑 / 导入到此图… / 新建子地图… / 版本记录… / 整理层级位置 ▸ / 导出… / 从本战役移出…', JSON.stringify(mapItems) === JSON.stringify(['地图设置…', '地图编辑', '导入到此图…', '新建子地图…', '版本记录…', '整理层级位置', '导出…', '从本战役移出…']), JSON.stringify(mapItems))
  await page.keyboard.press('Escape'); await settle(300)

  // ── B1-10 键盘走「整理层级位置 ▸」 ──
  await cityRow.locator(':scope > [data-testid="map-row-more"]').focus()
  await page.keyboard.press('Enter'); await settle(300)
  for (let i = 0; i < 12; i++) { const t = await page.evaluate(([r]) => eval(r).querySelector('.trpg-dropdown__item[data-highlighted] .trpg-dropdown__label')?.textContent?.trim() ?? '', [R]); if (t === '整理层级位置') break; await page.keyboard.press('ArrowDown'); await settle(80) }
  await page.keyboard.press('ArrowRight'); await settle(400)
  const subItems = await page.locator('.trpg-dropdown').last().locator('.trpg-dropdown__label').allInnerTexts()
  check('键盘 → 打开二级菜单：改上级… / 移至其他集…（多层图没有「并入」）', JSON.stringify(subItems.map((s) => s.trim())) === JSON.stringify(['改上级…', '移至其他集…']), JSON.stringify(subItems))
  await shot('B1-10-键盘整理层级位置')
  await page.keyboard.press('Enter'); await settle(900)
  check('回车选「改上级…」：出选目标页（合法目标同一套判断，自己的下级灰掉）', (await tid('map-pick').count()) === 1 && await page.locator(`[data-testid="map-pick-option"][data-value="${ids.sewer}"]`).isDisabled())
  await page.keyboard.press('Escape'); await settle(500)
  check('Esc 关掉，什么都没改', (await parentOf(ids.city)) === ids.world)

  // ── B1-07 三种落点（拖放要起点和落点同时在眼前：换大窗口，深层分支先收起）──
  await reloadAt({ x: 16, y: 16, w: 1248, h: 868 })
  if ((await rowOf('下水道密室').getAttribute('aria-expanded')) === 'true') { await rowOf('下水道密室').locator(':scope > .map-row__twist').click(); await settle(400) }
  const blankRow = () => rowOf('旧仓库草图'), worldRow = () => rowOf('北地全图')
  const mid = await drag(blankRow(), worldRow(), 0.5, { name: 'B1-07a-中段成为子图' })
  check('拖到北地全图中段：整行浅底细框 + 小字「成为子图」', mid.mid.drop.join() === 'inside' && mid.mid.hint === '成为子图' && mid.mid.dragging === 1, JSON.stringify(mid.mid))
  check('松手：旧仓库草图成了北地全图的子图；指示和半透明清掉', (await parentOf(ids.blank)) === ids.world && mid.after.drop.length === 0 && mid.after.dragging === 0, JSON.stringify(mid.after))
  await shot('B1-07b-成为子图之后')
  const top = await drag(blankRow(), worldRow(), 0.1, { name: 'B1-07c-上方移到同级' })
  check('拖到北地全图上 1/4：上方 2px 横线 + 小字「移到同级 · 按名称排」', top.mid.drop.join() === 'before' && top.mid.hint === '移到同级 · 按名称排', JSON.stringify(top.mid))
  check('松手：旧仓库草图回到顶层（和北地全图同一级）', (await parentOf(ids.blank)) === null && top.after.drop.length === 0)
  const sib = await drag(rowOf('城邦地理数据'), rowOf(SEWER), 0.9, { name: 'B1-07d-下方移到同级' })
  check('拖到下水道行下 1/4：下方横线；松手 = 和下水道同一级（深水城下面）', sib.mid.drop.join() === 'after' && (await parentOf(ids.data)) === ids.city, JSON.stringify(sib.mid))
  await shot('B1-07e-移到同级之后')
  // 层级行拖到别的图中段：提示「移入此图作为一层」（这里只看指示，Esc 取消，不真搬）
  const lvRow = tree.locator(`[data-node="V|${ids.city}|${ids.levels[1]}"]`)
  const lvDrag = await drag(lvRow, worldRow(), 0.5, { name: 'B1-07f-层级拖到别的图', finish: 'esc' })
  check('层级行拖到北地全图中段：小字「移入此图作为一层」', lvDrag.mid.drop.join() === 'inside' && lvDrag.mid.hint === '移入此图作为一层', JSON.stringify(lvDrag.mid))

  // ── B1-08 取消：Esc / 窗外松手 / 失焦 ──
  check('Esc：指示清掉、层级没搬', lvDrag.after.drop.length === 0 && lvDrag.after.dragging === 0 && (await ev(`map.scenes.find(s => s._id === ${JSON.stringify(ids.city)}).levels.length`)) === 2, JSON.stringify(lvDrag.after))
  const before = await parentOf(ids.blank)
  const out = await drag(blankRow(), worldRow(), 0.5, { finish: 'out' })
  check('拖到窗外松手：指示清掉、没改', out.after.drop.length === 0 && out.after.dragging === 0 && (await parentOf(ids.blank)) === before, JSON.stringify(out.after))
  const blur = await drag(blankRow(), worldRow(), 0.5, { finish: 'blur' })
  check('拖动中窗口失焦：指示清掉、没改', blur.after.drop.length === 0 && blur.after.dragging === 0 && (await parentOf(ids.blank)) === before, JSON.stringify(blur.after))
  await shot('B1-08-取消后没有残留')

  // ── B1-09 不合法被拒 / 写入失败 ──
  const bad = await drag(cityRow, rowOf('下水道密室'), 0.5, { finish: 'drop' })
  check('深水城拖到自己的下级中段：不出指示（不合法），松手不改', bad.mid.drop.length === 0 && (await parentOf(ids.city)) === ids.world, JSON.stringify(bad.mid))
  await ev(`(map.__realSetParent = map.setParent, map.setParent = async () => { throw new Error('模拟写入失败') }, 0)`)
  const fail = await drag(blankRow(), worldRow(), 0.5, { finish: 'drop' })
  await settle(400)
  const toasts = await toastText()
  check('写入失败：提示「改上级没成功」，指示和半透明清掉，数据没变', toasts.includes('改上级没成功') && fail.after.drop.length === 0 && fail.after.dragging === 0 && (await parentOf(ids.blank)) === before, toasts)
  await shot('B1-09-写入失败')
  await ev('(map.setParent = map.__realSetParent, delete map.__realSetParent, 0)')

  // ── B1-03 搜索 ──
  await tid('map-left-search').fill('密室'); await settle(700)
  const hits = await tree.locator('.map-tnode__hit').count()
  check('搜「密室」：命中的深层图连同上级一起展开，命中的字高亮', (await rowOf('密室丙').isVisible()) && (await rowOf('下水道密室').isVisible()) && (await rowOf(SEWER).isVisible()) && hits >= 4, String(hits))
  check('搜索时没命中的图（北地全图之外的旁支）不列：城邦地理数据不在', (await rowOf('城邦地理数据').count()) === 0)
  await shot('B1-03a-搜索展开路径')
  await tid('map-left-search').fill('港口'); await settle(700)
  check('搜别的集里的图：那个集展开显示，不切当前集', (await rowOf('港口城').isVisible()) && (await ev('map.atlasId')) === ids.atlas)
  await tid('map-left-search').fill('博德之门'); await settle(700)
  check('搜不到：写明并给「去地图管理找」', (await tid('map-tree-none').count()) === 1 && (await tid('map-tree-none').innerText()).includes('去地图管理找'))
  await shot('B1-03b-搜不到')
  await tid('map-left-search').fill(''); await settle(600)
  check('清空搜索：回到原来的展开', (await cur.getAttribute('aria-expanded')) === 'true' && (await second.getAttribute('aria-expanded')) === 'false')

  // ── [⇅] 全部收起 / 展开 ──
  // 前面收起过下水道密室：第一下 = 全部展开
  await tid('map-tree-all').click(); await settle(500)
  check('[⇅] 有收起的：点一下全部展开（连下水道密室下面也展开）', (await rowOf('密室丙').isVisible()) && (await tid('map-tree-all').getAttribute('aria-label')) === '全部收起')
  await tid('map-tree-all').click(); await settle(500)
  check('[⇅] 再点全部收起：图都收起（北地全图下面的都看不见了），当前集还开着', (await rowOf('北地全图').getAttribute('aria-expanded')) === 'false' && (await cityRow.count()) === 0 && (await cur.getAttribute('aria-expanded')) === 'true')
  await shot('B1-01c-全部收起')
  await tid('map-tree-all').click(); await settle(500)
  check('[⇅] 再点全部展开', (await cityRow.getAttribute('aria-expanded')) === 'true' && (await rowOf('密室丙').isVisible()))

  // ── 只读：不能拖，写的菜单项灰掉写原因，导出照常 ──
  await ev('(camp.readOnly = true, 0)'); await settle(500)
  check('只读：拖动柄全没了', (await tree.locator('.map-tnode__grip').count()) === 0)
  await cityRow.locator(':scope > [data-testid="map-row-more"]').click(); await settle(300)
  const ro = await page.locator('.trpg-dropdown__item').evaluateAll((els) => Object.fromEntries(els.map((e) => [e.querySelector('.trpg-dropdown__label')?.textContent?.trim(), e.hasAttribute('data-disabled')])))
  check('只读：导入 / 新建子地图 / 移出灰掉，地图设置 / 版本记录 / 导出能用', ro['导入到此图…'] && ro['新建子地图…'] && ro['从本战役移出…'] && !ro['地图设置…'] && !ro['版本记录…'] && !ro['导出…'], JSON.stringify(ro))
  await page.keyboard.press('Escape'); await settle(300)
  await ev('(camp.readOnly = false, 0)'); await settle(500)

  // ── B1-11 窄屏耳标盖层 ──
  await page.setViewportSize({ width: 390, height: 844 }); await settle(900)
  if (!(await tree.isVisible())) { await tid('map-ear-left').first().click(); await settle(600) }
  check('窄屏：点耳标后树在盖层里，集行和图行都在', (await tree.isVisible()) && (await tree.locator('[data-testid="map-atlas-row"]').count()) === 4)
  // 量树的内容区（左栏边上突出的收起耳标是 A1 的设计，不算）
  const nar = await page.evaluate(([r]) => { const b = eval(r).querySelector('[data-testid="map-left-body"]'); const bb = b.getBoundingClientRect(); const wide = [...b.querySelectorAll('*')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.right > bb.right + 1 }).slice(0, 6).map((e) => `${typeof e.className === 'string' ? e.className : ''}:${Math.round(e.getBoundingClientRect().right)}`); return { sw: b.scrollWidth, cw: b.clientWidth, right: Math.round(bb.right), wide } }, [R])
  check('窄屏：树行都放得下（没有横向滚动、没有东西伸出内容区）', nar.sw <= nar.cw + 1 && nar.wide.length === 0, JSON.stringify(nar))
  await shot('B1-11-窄屏耳标盖层')
  await page.setViewportSize({ width: 1280, height: 900 }); await settle(600)
}

await fixture('3-b1', main)
