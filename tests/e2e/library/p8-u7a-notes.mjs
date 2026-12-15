// P8 UNIT 7a 笔记库 · 12-13 改版整改（Chrome / WebKit）：骨架 §0.6 / §7.8，执行文档 docs/handoff/P8-U7_笔记关联_执行文档.md §11。
// 来源笔记自动进真文件夹 + [全部|手写|来源] 分流 → 左栏 [＋] 原地新建（标题→回车→正文）→ 条目卡折叠 / 展开阅读 / [✎][⤢][⋯] →
// 右栏 [＋] → 写作框：「/」菜单 → 骰式浮层（不顶正文）/ 检定浮层（下拉真点）、「@」分类抽屉（地点要素 · 当前地图）、药丸 × →
// 阅读态药丸能点（骰盘 / 选中区块）→ [⤢] 大窗：属性摘要 / 展开 / 标签 / 挂到其他地点（双向）/ 工具栏（大标题 / 骰表块 [改] / 图片抽屉 + 收进参考图）/
// 预览互动 / 源码 → 打开再保存不改存档 → [关联 → 参考图]（×只删参考图）→ 没挂接的笔记图在自己身上、挂上后进实体参考图 →
// 还挂于 → 移到文件夹 / 取消挂接 / 彻底删除 → 库资料嵌数值摘要块 → 零彩色表情 → 三档宽度截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u7a-notes.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u7a2/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u7a-notes'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(`[${results.at(-1)?.name ?? '开始'} 之后] ${String(e.message ?? e).slice(0, 200)} @ ${String(e.stack ?? '').split('\n').slice(1, 14).map((l) => l.trim().replace(/http:\/\/127.0.0.1:47337\/dist\/index.js:/, '')).join(' / ')}`))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.locator('.trpg-window').screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
async function pickSelect(locator, label) {
  await locator.click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
async function pickMenu(trigger, label) {
  await trigger.click(); await settle(250)
  await page.getByRole('menuitem', { name: label }).first().click(); await settle(400)
}
async function answerName(text) { await tid('note-name-input').fill(text); await tid('note-name-ok').click(); await settle(500) }
async function screenOf(x, y) {
  const vb = JSON.parse(await ev('JSON.stringify(map.viewBounds)'))
  const box = await tid('map-canvas').boundingBox()
  return { x: box.x + ((x - vb.minX) / (vb.maxX - vb.minX)) * box.width, y: box.y + ((y - vb.minY) / (vb.maxY - vb.minY)) * box.height }
}
async function clickAt(x, y, wait = 500) { const p = await screenOf(x, y); await page.mouse.click(p.x, p.y); await settle(wait) }
const journal = () => ev(`JSON.stringify(camp.workspace.data.map.journal ?? [])`).then(JSON.parse)
const noteNamed = async (name) => (await journal()).find((j) => j.name === name)
const doc = (scope) => (scope ?? page).locator('[data-testid="note-doc"]').first()
const entriesOf = async (name) => (await noteNamed(name))?.pages?.[0]?.flags?.['trpg-assistant']?.entries ?? null
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '笔记测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const image = new File([blob], 'floor.svg', { type: 'image/svg+xml' })
    const city = await mapWithImage({ name: '深水城', parent: null }, image)
    map.open(city)
    const item = (name, type, coordinates, props = {}) => ({ type: 'Feature', id: name, properties: { name, ...props }, geometry: { type, coordinates } })
    map.addLayers(city, [
      { name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [item('客栈', 'Point', [600, 450])] } },
      { name: '区块', kind: 'region', space: 'px', data: { type: 'FeatureCollection', features: [item('码头区', 'Polygon', [[[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]]])] } },
      { name: '地标', kind: 'place', space: 'px', fields: { name: 'name' }, source: { kind: 'tavern-map', key: 'pkg', label: '深水城包' }, data: { type: 'FeatureCollection', features: [item('灯塔', 'Point', [900, 300], { description: '古老的灯塔，夜里会亮。' })] } },
    ])
  })()`)
  await settle(900)

  // ───── 1 左栏：来源笔记进真文件夹、分流 ─────
  await tid('map-left-tab-notes').click(); await settle(1200)
  const src = (await journal()).find((j) => j.name === '灯塔')
  const srcFolder = await ev(`JSON.stringify(camp.workspace.data.map.folders.find(f => f.type === 'JournalEntry' && f.name === '来源 · 深水城') ?? null)`).then(JSON.parse)
  check('来源笔记自动收进真文件夹「来源 · 深水城」（官方 Folder 洗过；记上 filed）', !!srcFolder && 'sorting' in srcFolder && src?.folder === srcFolder._id && src.flags['trpg-assistant'].filed === true, JSON.stringify(src?.flags))
  check('分流胶囊 [全部 | 手写 0 | 来源 1]', (await tid('notes-kinds').innerText()).replace(/\s+/g, '') === '全部手写0来源1')
  await pickMenu(tid('notes-more'), '新建文件夹'); await answerName('主线剧情')
  check('[⋯] 新建文件夹 = 官方 Folder（type JournalEntry）；地图集不受影响', await ev(`map.noteFolders.some(f => f.name === '主线剧情') && map.atlasList.length === 1`))

  // ───── 2 左栏 [＋] 原地新建：标题 → 回车 → 正文 ─────
  await tid('notes-add-note').click(); await settle(900)
  check('[＋] 原地展开、光标在标题框、默认名全选（不弹命名窗）', await page.locator('.trpg-modal').isVisible().catch(() => false) === false && await tid('note-title').evaluate((el) => el === el.getRootNode().activeElement && el.value === '新笔记' && el.selectionEnd - el.selectionStart === 3))
  await page.keyboard.type('城市概况'); await page.keyboard.press('Enter'); await settle(200)
  await page.keyboard.type('深水城是剑湾最大的城市。'); await settle(200)
  check('窄栏编辑没有工具栏、没有 B I 行和「+文字段」按钮', await tid('note-toolbar').count() === 0 && await tid('notes-panel').getByText('文字段').count() === 0)
  await tid('note-done').click(); await settle(900)
  check('自动存：正文 = 5etools 数组', JSON.stringify(await entriesOf('城市概况')) === JSON.stringify(['深水城是剑湾最大的城市。']), JSON.stringify(await entriesOf('城市概况')))
  const card = tid('notes-panel').locator('[data-testid="note-item"]').filter({ hasText: '城市概况' })
  check('展开 = 阅读态：正文直接显示，没有输入框', (await card.innerText()).includes('剑湾最大') && await card.locator('input, textarea').count() === 0)
  const order = await card.locator('.map-note-item__row').evaluate((row) => [...row.querySelectorAll('[data-testid]')].map((e) => e.getAttribute('data-testid')).filter((t) => t !== 'note-item-head'))
  check('右上固定 [✎] [⤢] [⋯]（放大在 ⋯ 左边）', order.join(',') === 'note-edit,note-expand,note-menu', order.join(','))
  await shot('01-左栏阅读')
  await card.locator('[data-testid="note-item-head"]').click(); await settle(300)
  check('折叠：标题 + 1 行预览，不显示来源字样', (await card.innerText()).includes('剑湾最大') && !(await card.innerText()).includes('来源'))
  await pickMenu(card.locator('[data-testid="note-menu"]'), '移到文件夹…')
  await tid('note-folder-page').getByText('主线剧情').click(); await settle(500)
  check('[⋯] 移到文件夹', (await noteNamed('城市概况')).folder === (await ev(`map.noteFolders.find(f => f.name === '主线剧情').id`)))

  // ───── 3 右栏 [＋]：写作框、「/」、浮层、「@」抽屉、药丸 × ─────
  await clickAt(600, 450); await tid('map-detail-tab-notes').click(); await settle(300)
  await tid('note-add').click(); await settle(900)
  check('右栏 [＋]：挂上 ③、原地编辑、光标在标题', await ev(`(() => { const f = map.featureAt(map.selected.id).feature; return Array.isArray(f.properties.note) && f.properties.note.length === 1 })()`) && await tid('note-title').evaluate((el) => el === el.getRootNode().activeElement))
  await page.keyboard.type('客栈'); await page.keyboard.press('Enter'); await settle(200)
  await page.keyboard.type('老板杜尔南。 '); await settle(100)
  const before = await doc(tid('note-held-tab')).boundingBox()
  await page.keyboard.type('/'); await settle(500)
  check('打「/」= 插入菜单浮层（字不打进正文）', await tid('note-slash').isVisible() && !(await doc(tid('note-held-tab')).innerText()).includes('/'))
  await shot('03-斜杠菜单')
  await tid('note-slash').getByRole('menuitem', { name: '骰式' }).click(); await settle(400)
  const after = await doc(tid('note-held-tab')).boundingBox()
  check('骰式浮层盖在上面，不把正文往下顶', await tid('note-dice-bubble').isVisible() && Math.abs(after.height - before.height) < 2 && await tid('note-dice-bubble').evaluate((el) => !el.closest('[data-testid="note-held-tab"]')))
  await shot('04-骰式浮层')
  await tid('note-dice-formula').fill('1d20+5'); await tid('note-dice-ok').click(); await settle(500)
  check('骰式插成药丸（不露源码）', await doc(tid('note-held-tab')).locator('[data-testid="note-pill"]').count() === 1 && !(await doc(tid('note-held-tab')).innerText()).includes('{@'))
  await page.keyboard.type('@'); await settle(800)
  const tabs = await tid('note-ref-page').locator('[role="tab"]').allInnerTexts()
  check('打「@」= 分类抽屉：全部 / 人物 / 地图 / 地点/要素 / 笔记 / 库资料', tabs.map((t) => t.trim()).join(',') === '全部,人物,地图,地点/要素,笔记,库资料', tabs.join(','))
  await tid('note-ref-tab-features').click(); await settle(400)
  check('地点/要素默认当前地图', (await tid('note-ref-scope-scene').getAttribute('aria-checked')) === 'true')
  await shot('05-引用抽屉')
  await tid('note-ref-row').filter({ hasText: '码头区' }).first().click(); await settle(600)
  await page.keyboard.type('/'); await settle(400)
  check('引用插完回到正文，接着打「/」照样开菜单', await tid('note-slash').isVisible(), await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot; const a = r.activeElement; return `${a?.tagName}.${a?.className} | ${r.querySelector('[data-testid="note-held-tab"] [data-testid="note-doc"]')?.innerHTML.slice(-300)}` }))
  await tid('note-slash').getByRole('menuitem', { name: '检定' }).click(); await settle(500)
  const bub = await tid('note-check-bubble').boundingBox(), ed = await doc(tid('note-held-tab')).boundingBox()
  check('检定浮层出在光标附近（不是窗口角落）', !!bub && !!ed && Math.abs(bub.y - ed.y) < 260 && bub.x > ed.x - 320, JSON.stringify({ bub, ed }))
  const okKind = await pickSelect(tid('note-check-kind'), '豁免')
  const okPick = await pickSelect(tid('note-check-pick'), '敏捷')
  await tid('note-check-num').fill('3'); await tid('note-check-ok').click(); await settle(500)
  const pills = doc(tid('note-held-tab')).locator('[data-testid="note-pill"]')
  check('检定浮层：下拉真点（种类 / 属性），插成药丸', okKind && okPick && await pills.count() === 3)
  await shot('02-窄栏编辑')
  await pills.nth(2).locator('[data-testid="note-pill-x"]').click(); await settle(300)
  check('药丸尾巴 × 一键删整枚', await pills.count() === 2)
  await tid('note-done').click(); await settle(1000)
  const innE = await entriesOf('客栈')
  check('存成作者写法：{@dice} {@area 码头区|图层/要素}，删掉的检定不在', /\{@dice 1d20\+5\}/.test(innE?.[0]) && /\{@area 码头区\|[^}]+\}/.test(innE?.[0]) && !/savingThrow/.test(JSON.stringify(innE)), JSON.stringify(innE))
  const held = tid('note-held-tab')
  check('阅读态药丸带单色图标、能点', await held.locator('.map-pill svg').count() >= 2 && await held.locator('.map-pill .lib-dice').count() === 1)
  await held.locator('.map-pill .lib-dice').click(); await settle(900)
  check('点骰子药丸 = 骰盘弹出、骰式填好', await page.locator('.trpg-dice').isVisible() && (await page.locator('.trpg-dice').innerText()).includes('1d20'))
  await page.getByRole('button', { name: '关闭掷骰' }).click(); await settle(300)
  await held.locator('[data-testid="inline-hook"]').first().click(); await settle(600)
  check('点地点药丸 = 选中码头区', await ev(`map.selected?.kind === 'region'`) && (await tid('map-detail-name').innerText()) === '码头区')
  await tid('map-detail-back').click(); await settle(400); await tid('map-detail-tab-notes').click(); await settle(300)

  // ───── 4 [⤢] 大窗 ─────
  const innCard = tid('note-held-tab').locator('[data-testid="note-item"]').filter({ hasText: '客栈' })
  if (await innCard.locator('[data-testid="note-expand"]').count() === 0) await innCard.locator('[data-testid="note-item-head"]').click()
  await innCard.locator('[data-testid="note-expand"]').click(); await settle(900)
  const dr = tid('note-drawer')
  check('[⤢] 打开全功能大窗：属性默认一行摘要', await dr.isVisible() && (await tid('note-props-toggle').innerText()).includes('挂于 1 处'))
  const bar = await tid('note-toolbar').innerText()
  check('单行完整工具栏：骰式 检定 骰表 图片 @引用 ＋块，格式键 5 个', ['骰式', '检定', '骰表', '图片', '@引用', '＋块'].every((t) => bar.includes(t)) && await tid('note-toolbar').locator('[data-testid^="note-fmt-"]').count() === 5, bar)
  await shot('07-大窗')
  await tid('note-props-toggle').click(); await settle(300)
  await tid('note-tag-add').click(); await tid('note-tag-input').fill('线索'); await tid('note-tag-input').press('Enter'); await settle(300)
  await tid('note-props-attach').click(); await settle(500)
  await tid('note-attach-row').filter({ hasText: '码头区' }).first().click(); await settle(600)
  check('属性区：标签 + [＋挂到其他地点]（双向：码头区也挂上）', (await noteNamed('客栈')).flags['trpg-assistant'].tags?.[0] === '线索' && (await tid('note-props-held').count()) === 2)
  await shot('08-大窗属性')
  await doc(dr).click(); await page.keyboard.press('Control+End'); await page.keyboard.press('Meta+ArrowDown'); await page.keyboard.press('End'); await page.keyboard.press('Enter')
  await tid('note-fmt-h1').click(); await page.keyboard.type('地下室'); await page.keyboard.press('Enter'); await page.keyboard.type('潮湿。'); await settle(200)
  await tid('note-insert-table').click(); await settle(1500)
  await tid('note-insert-image').click(); await settle(600)
  check('图片抽屉：没有参考图时直接到「上传 / 链接」', (await tid('note-image-tab-new').getAttribute('aria-selected')) === 'true' && await tid('note-image-collect').isChecked())
  await tid('note-image-file').setInputFiles('tests/fixtures/p8-1-floor.svg'); await settle(800)
  await tid('note-image-caption').fill('平面图')
  await shot('09-图片抽屉')
  await tid('note-image-insert').click(); await settle(1000)
  await page.keyboard.press('Tab'); await settle(900)
  const de = await entriesOf('客栈')
  const sec = de?.find((e) => e && e.type === 'entries' && e.name === '地下室')
  check('大标题 = 作者小节；骰表块、图片块收进这一节', !!sec && sec.entries[0] === '潮湿。' && sec.entries.some((e) => e.type === 'table') && sec.entries.some((e) => e.type === 'image' && e.title === '平面图'), JSON.stringify(de).slice(0, 400))
  const imgSrc = sec?.entries.find((e) => e.type === 'image')?.href?.url
  check('勾「收进参考图」：两个挂接处（客栈、码头区）都收进', !!imgSrc && await ev(`map.allLayers.flatMap(l => l.features).filter(f => (f.properties.images ?? []).some(i => i.src === ${JSON.stringify(imgSrc)})).length === 2`))
  await dr.locator('[data-testid="note-block"][data-kind="骰表"] [data-testid="note-block-edit"]').click(); await settle(400)
  check('骰表块 [改]：在大窗里展开表格编辑（表名框）', await dr.locator('[data-kind="骰表"]').getByLabel('骰表的表名').isVisible())
  await dr.locator('[data-kind="骰表"] [data-testid="note-block-edit"]').click(); await settle(300)
  await tid('note-preview').click(); await settle(500)
  check('[预览互动]：工具栏收起、骰表表头能掷（只读）', await tid('note-toolbar').count() === 0 && await dr.locator('[contenteditable="true"].map-doc').count() === 0)
  await tid('note-preview').click(); await settle(300)
  await pickMenu(tid('note-drawer-menu'), '查看 / 编辑源码')
  check('[⋯] 查看 / 编辑源码 = JSON 框', await dr.locator('.cm-editor, textarea').first().isVisible())
  await pickMenu(tid('note-drawer-menu'), '回到写作框')
  const snap = JSON.stringify((await noteNamed('客栈')).pages)
  await tid('note-finish').click(); await settle(500)
  await innCard.locator('[data-testid="note-expand"]').click(); await settle(900)
  await tid('note-finish').click(); await settle(700)
  check('打开再关掉、什么都没改：存档里的正文一字不差', JSON.stringify((await noteNamed('客栈')).pages) === snap)

  // ───── 5 [关联 → 参考图] ─────
  await tid('map-detail-tab-links').click(); await settle(400)
  await tid('rel-tab-images').click(); await settle(300)  // 7b：[关联] 每类一个子页签
  check('[关联] 有「参考图」一栏，收进来的图在', await tid('ref-image').count() === 1)
  await shot('10-参考图')
  await tid('ref-image-x').click(); await settle(400)
  check('参考图 [×] 只拿掉参考图，正文里的图还在', await tid('ref-image').count() === 0 && JSON.stringify(await entriesOf('客栈')).includes(imgSrc))

  // ───── 6 没挂接的笔记：图在自己身上，挂上后进实体参考图 ─────
  await tid('map-left-tab-notes').click(); await settle(300)
  const fold = tid('notes-folder').filter({ hasText: '主线剧情' }).locator('.map-notes__tname')
  if ((await fold.getAttribute('aria-expanded')) !== 'true') { await fold.click(); await settle(300) }
  const cityCard = tid('notes-panel').locator('[data-testid="note-item"]').filter({ hasText: '城市概况' })
  if ((await cityCard.locator('[data-testid="note-item-head"]').getAttribute('aria-expanded')) !== 'true') { await cityCard.locator('[data-testid="note-item-head"]').click(); await settle(300) }
  await cityCard.locator('[data-testid="note-expand"]').click(); await settle(800)
  await tid('note-insert-image').click(); await settle(500)
  await tid('note-image-url').fill('https://example.com/a.png'); await tid('note-image-insert').click(); await settle(800)
  await tid('note-finish').click(); await settle(600)
  check('没挂接的笔记：图收在笔记自己身上', (await noteNamed('城市概况')).flags['trpg-assistant'].images?.[0]?.src === 'https://example.com/a.png')
  await clickAt(600, 450); await tid('map-detail-tab-notes').click(); await settle(300)
  await pickMenu(tid('note-held-more'), '关联已有笔记…')
  await tid('note-pick-page').getByText('城市概况').click(); await settle(600)
  check('挂到实体上：笔记的图自动进实体参考图', await ev(`(map.featureAt(map.selected.id).feature.properties.images ?? []).some(i => i.src === 'https://example.com/a.png')`))
  const innC = tid('note-held-tab').locator('[data-testid="note-item"]').filter({ hasText: '老板杜尔南' })
  if ((await innC.locator('[data-testid="note-item-head"]').getAttribute('aria-expanded')) !== 'true') { await innC.locator('[data-testid="note-item-head"]').click(); await settle(400) }
  const foot = await innC.locator('[data-testid="note-foot"]').innerText().catch(() => '')
  check('「还挂于：码头区」；只挂这里的笔记不显示挂于自己', foot.includes('还挂于') && foot.includes('码头区') && !foot.includes('客栈') && await tid('note-held-tab').locator('[data-testid="note-item"]').filter({ hasText: '剑湾最大' }).locator('[data-testid="note-foot"]').count() === 0, foot)
  await shot('02b-右栏阅读')

  // ───── 7 左栏分流 / 标签 / 搜索 ─────
  await tid('map-left-tab-notes').click(); await settle(300)
  await tid('notes-kind-source').click(); await settle(300)
  check('[来源]：只剩来源笔记', (await tid('notes-panel').locator('[data-testid="note-item"]').count()) === 1 && (await tid('notes-panel').innerText()).includes('灯塔'))
  await tid('notes-kind-all').click(); await settle(200)
  await tid('notes-tag').filter({ hasText: '线索' }).click(); await settle(300)
  check('#线索 筛选', (await tid('notes-panel').locator('[data-testid="note-item"]').count()) === 1)
  await tid('notes-tag').filter({ hasText: '线索' }).click(); await settle(200)
  await page.getByPlaceholder('搜笔记标题或正文…').fill('潮湿'); await settle(400)
  check('搜正文', (await tid('notes-panel').locator('[data-testid="note-item"]').count()) === 1)
  await page.getByPlaceholder('搜笔记标题或正文…').fill(''); await settle(300)

  // ───── 8 取消挂接 / 彻底删除 ─────
  await clickAt(600, 450); await tid('map-detail-tab-notes').click(); await settle(300)
  await pickMenu(tid('note-held-tab').locator('[data-testid="note-item"]').filter({ hasText: '城市概况' }).locator('[data-testid="note-menu"]'), '取消挂接到这里（不删笔记）')
  check('取消挂接：笔记还在', !!(await noteNamed('城市概况')) && await tid('note-held-tab').locator('[data-testid="note-item"]').count() === 1)
  await pickMenu(tid('note-held-tab').locator('[data-testid="note-menu"]').first(), '彻底删除')
  check('删除确认列出挂在哪', (await tid('confirm-page').innerText()).includes('码头区'))
  await tid('confirm-page').getByRole('button', { name: '删除' }).click(); await settle(500)
  check('彻底删除：笔记没了，参考图原件不删', !(await noteNamed('客栈')) && await ev(`(map.featureAt(map.selected.id).feature.properties.images ?? []).length === 1`))

  // ───── 9 库资料：嵌数值摘要块 ─────
  await tid('note-add').click(); await settle(900)
  await page.keyboard.type('怪物'); await page.keyboard.press('Enter'); await settle(100)
  await page.keyboard.type('@'); await settle(500)
  await tid('note-ref-tab-library').click(); await tid('note-ref-search').fill('火球术'); await settle(4500)
  const lib = tid('note-ref-row').first()
  const hasLib = await lib.isVisible().catch(() => false)
  const canBlock = await tid('note-ref-mode-block').isVisible().catch(() => false)
  const libText = await tid('note-ref-page').innerText().catch(() => '')
  await shot('06b-库资料')
  if (canBlock) await tid('note-ref-mode-block').check()
  if (hasLib) await lib.click(); else await page.getByRole('button', { name: '取消' }).last().click().catch(() => {})
  await settle(800); await tid('note-held-tab').locator('[data-testid="note-done"]').click(); await settle(1000)
  const me = await entriesOf('怪物')
  check('库资料：选「嵌入数值摘要块」= 作者 statblock 块', hasLib && canBlock && JSON.stringify(me).includes('"type":"statblock"'), `${hasLib} ${canBlock} ${JSON.stringify(me).slice(0, 300)} | ${libText.slice(0, 300)}`)
  await settle(2500)
  const sb = tid('note-held-tab').locator('[data-testid="note-block"]').first()
  check('数值摘要块显示出库里的那一条（不是「库里没有这一条」）', !(await sb.innerText()).includes('库里没有') && (await sb.innerText()).includes('火球'), (await sb.innerText()).slice(0, 200))

  check('本体系显示角标', (await sb.innerText()).includes('5e'))
  // 隔离浏览器中模拟另一体系，只换登记表的返回值，不把测试体系写入战役。
  await ev(`(()=>{const rules=app.svc().rules;const get=rules.get;window.restoreRules=()=>{rules.get=get;camp.workspace={...camp.workspace}};rules.get=function(id){const r=get.call(this,id);return r?{...r,family:'fixture'}:r};camp.workspace={...camp.workspace}})()`)
  await settle(450)
  check('其他体系数值摘要只读且有提示',await sb.getAttribute('data-foreign')==='true' && (await sb.innerText()).includes('当前战役体系不参与结算') && await sb.locator('[inert]').count()>0)
  await ev('window.restoreRules()');await settle(450)
  check('切回体系后原文仍在', (await sb.innerText()).includes('火球'))
  // ───── 10 零彩色表情 + 三档宽度 ─────
  check('笔记界面没有彩色表情', !EMOJI.test(await tid('note-held-tab').innerText()) && !EMOJI.test(await tid('map-left').innerText()))
  for (const [w, name] of [[1248, 'wide'], [640, 'mid'], [420, 'stack']]) {
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    const x = h.x + h.width / 2, y = h.y + h.height / 2
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + w - win.width, y, { steps: 12 }); await page.mouse.up(); await settle(700)
    check(`${name}：笔记标签没有横向溢出`, (await tid('map-page').getAttribute('data-layout')) === name && await tid('note-held-tab').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await shot(`11-${name}`)
  }
  check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('脚本跑完', false, String(e).slice(0, 400))
  await shot('99-出错').catch(() => {})
} finally {
  clearTimeout(killer)
  await writeFile(`${shots}/results.json`, JSON.stringify({ results, pageErrors }, null, 2))
  const bad = results.filter((r) => !r.ok)
  console.log(bad.length ? `FAILED ${bad.length}/${results.length}` : `ALL PASS ${results.length}`)
  await ctx.close(); server.close()
  process.exit(bad.length ? 1 : 0)
}
