// P8 UNIT 7a 笔记库（Chrome / WebKit）：执行文档 docs/handoff/P8-U7_笔记关联_执行文档.md §2 ①–⑤。
// 左栏 [笔记] 空态 → ＋文件夹（官方 Folder 洗过）→ ＋笔记（放大阅读页直接能写）→ 点地点 → 详情 [笔记] ＋新建（挂上 ③）→
// 插入栏：骰式气泡 / 检定气泡（下拉真点）/ 骰表 / 打「@」引用区块 / 打「/」开插入菜单 → 自动存 → 显示时骰子交骰盘、{@area} 点了选中区块 →
// 多页（文字页 + 图片页）→ 标签 / 置顶 / 小分组 → 关联已有（挂于两处）→ 左栏标签筛 / 搜索 / 移到文件夹 / 删文件夹（笔记移上一级）→
// 取消挂接（笔记还在）→ 彻底删除（从要素上摘掉）→ 引用库内容 → 三档宽度截图。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-u7a-notes.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u7a/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u7a-notes'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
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
const closeModal = async () => { for (let i = 0; i < 4 && await page.locator('.trpg-modal').isVisible().catch(() => false); i++) { await page.locator('.trpg-modal__close').click().catch(() => {}); await settle(400) } }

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
    const image = await map.readFile(new File([blob], 'floor.svg', { type: 'image/svg+xml' }))
    const city = await map.create({ name: '深水城', parent: null, image })
    map.open(city)
    const item = (name, type, coordinates, props = {}) => ({ type: 'Feature', id: name, properties: { name, ...props }, geometry: { type, coordinates } })
    map.addLayers(city, [
      { name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features: [item('客栈', 'Point', [600, 450])] } },
      { name: '区块', kind: 'region', space: 'px', data: { type: 'FeatureCollection', features: [item('码头区', 'Polygon', [[[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]]])] } },
    ])
  })()`)
  await settle(900)

  // ───── 1 左栏 [笔记] 空态 + 新建文件夹 / 笔记 ─────
  await tid('map-left-tab-notes').click(); await settle(400)
  check('左栏有 [笔记] 标签，空态提示', (await tid('notes-panel').innerText()).includes('还没有笔记'))
  await tid('notes-add-folder').click(); await settle(300)
  await answerName('深水城笔记')
  const folders = await ev(`JSON.stringify(camp.workspace.data.map.folders.filter(f => f.type === 'JournalEntry'))`).then(JSON.parse)
  check('＋文件夹 = 官方 Folder（type JournalEntry，官方洗过带 sorting / color）', folders.length === 1 && folders[0].name === '深水城笔记' && 'sorting' in folders[0] && 'color' in folders[0])
  check('地图集不受影响（笔记文件夹不当地图集）', await ev(`map.atlasList.length === 1`))
  await tid('notes-add-note').click(); await settle(800)
  check('＋笔记：放大阅读页打开、空页直接是编辑框', await tid('note-read-page').isVisible() && await tid('note-editor').isVisible())
  await tid('note-title').fill('城市概况'); await tid('note-title').press('Enter'); await settle(200)
  await tid('note-editor').locator('textarea').first().fill('深水城是剑湾最大的城市。'); await settle(1200)
  let city = await noteNamed('城市概况')
  check('笔记 = 官方 JournalEntry 形状（_stats / ownership，页有 title / text），正文写进 flags.entries', !!city && !!city._stats && !!city.ownership && city.pages[0].title !== undefined && city.pages[0].text !== undefined && city.pages[0].flags['trpg-assistant'].entries[0] === '深水城是剑湾最大的城市。', JSON.stringify(city?.pages?.[0] ?? null).slice(0, 300))
  await tid('note-done').click(); await settle(300)
  await shot('01-放大阅读')
  await closeModal()
  check('左栏列出这条笔记（最外层）', (await tid('notes-row').count()) === 1 && (await tid('notes-row').innerText()).includes('城市概况'))

  // ───── 2 地点详情 [笔记] ＋新建 + 插入栏 ─────
  await clickAt(600, 450)
  check('点地点进详情', (await tid('map-detail-name').innerText()) === '客栈')
  await tid('map-detail-tab-notes').click(); await settle(300)
  check('详情 [笔记]：空态 + 顶行三件', (await tid('note-held-tab').innerText()).includes('暂无笔记') && await tid('note-held-search').isVisible() && await tid('note-link-existing').isVisible() && await tid('note-add').isVisible())
  await tid('note-add').click(); await settle(1000)
  check('＋新建：挂到地点上（③ properties.note）、展开成编辑框、标题 = 地点名', await ev(`(() => { const f = map.featureAt(map.selected.id).feature; return Array.isArray(f.properties.note) && f.properties.note.length === 1 })()`) && await tid('note-editor').isVisible() && (await tid('note-title').inputValue()) === '客栈')
  const box = tid('note-editor').locator('textarea').first()
  await box.click(); await box.fill('老板杜尔南。'); await settle(100)
  await box.press('End')
  // 骰式气泡
  await tid('note-insert-dice').click(); await settle(200)
  await tid('note-dice-formula').fill('1d20+5'); await tid('note-dice-ok').click(); await settle(300)
  check('[骰式] 气泡：插 {@dice 1d20+5}', (await box.inputValue()).includes('{@dice 1d20+5}'), await box.inputValue())
  // 检定气泡（两个下拉真点）
  await tid('note-insert-check').click(); await settle(400)
  check('[检定] 下拉：真点「豁免」', await pickSelect(tid('note-check-kind'), '豁免'))
  check('[检定] 下拉：真点「敏捷」', await pickSelect(tid('note-check-pick'), '敏捷'))
  await tid('note-check-num').fill('3'); await tid('note-check-ok').click(); await settle(300)
  check('[检定] 插 {@savingThrow dex 3|敏捷豁免 +3}（作者写法，第二段是显示字）', /\{@savingThrow dex 3\|敏捷\S*豁免 \+3\}/.test(await box.inputValue()), await box.inputValue())
  // 打「@」引用区块
  await box.press('End'); await box.pressSequentially(' @'); await settle(600)
  check('打「@」= 开引用搜索', await tid('note-ref-page').isVisible())
  await tid('note-ref-search').fill('码头'); await settle(700)
  await tid('note-ref-row').filter({ hasText: '📍 码头区' }).first().click(); await settle(500)
  const withArea = await box.inputValue()
  check('选区块 = 插 {@area 码头区|图层/要素}（5etools 冒险写法），「@」被换掉', /\{@area 码头区\|[^}]+\/码头区\}/.test(withArea) && !withArea.includes(' @{'), withArea)
  // 打「/」开插入菜单 → 骰表
  await box.press('End'); await box.pressSequentially(' /'); await settle(400)
  check('打「/」= 开插入菜单', await tid('note-slash').isVisible())
  await tid('note-slash').getByRole('menuitem', { name: '骰表' }).click(); await settle(1200)
  check('[骰表]：正文末尾加一张作者写法的表格（表名框）、「/」被去掉', await tid('note-editor').getByPlaceholder('表名').count() === 1 && !(await box.inputValue()).trimEnd().endsWith('/'), await box.inputValue())
  await settle(1200)
  const inn = await noteNamed('客栈')
  const entries = inn?.pages?.[0]?.flags?.['trpg-assistant']?.entries ?? []
  check('自动存：正文 = 5etools 数组（文字段 + 表格）', typeof entries[0] === 'string' && entries.some((e) => e && e.type === 'table'), JSON.stringify(entries).slice(0, 300))
  await shot('02-编辑器')
  await tid('note-done').click(); await settle(800)
  check('[完成]：用库渲染器显示，骰子 / 检定是可点的骰子', await tid('note-body').locator('.lib-dice').count() >= 2)
  await tid('note-body').scrollIntoViewIfNeeded(); await shot('03-显示')
  await tid('note-body').locator('.lib-dice').first().click(); await settle(900)
  check('点骰子 = 骰盘弹出、骰式填好（P7-12 现成）', await page.locator('.trpg-dice').isVisible() && (await page.locator('.trpg-dice').innerText()).includes('1d20'))
  await shot('03b-骰盘')
  await page.getByRole('button', { name: '关闭掷骰' }).click(); await settle(300)
  await tid('note-body').locator('[data-testid="inline-hook"]').first().click(); await settle(600)
  check('点 {@area 码头区} = 选中区块', await ev(`map.selected?.kind === 'region'`) && (await tid('map-detail-name').innerText()) === '码头区')
  await tid('map-detail-back').click(); await settle(400)

  // ───── 3 多页 + 标签 + 置顶 + 小分组 ─────
  await tid('map-detail-tab-notes').click(); await settle(300)
  await tid('feature-note').locator('.map-notes__head').first().click(); await settle(400)
  await pickMenu(tid('note-page-add'), '文字页'); await answerName('地下室')
  check('＋加一页：长出页签条（两页）、新页直接编辑', (await tid('note-page-tab').count()) === 2 && await tid('note-editor').isVisible())
  await tid('note-editor').locator('textarea').first().fill('地下有个井口。'); await tid('note-done').click(); await settle(900)
  await pickMenu(tid('note-page-add'), '图片页'); await answerName('平面图')
  await page.getByLabel('图片网址').fill('https://example.com/plan.png'); await page.getByLabel('图片网址').press('Enter'); await settle(500)
  const pages = (await noteNamed('客栈')).pages
  check('图片页 = 官方 image 页（src = 网址）；三页', pages.length === 3 && pages.some((p) => p.type === 'image' && p.src === 'https://example.com/plan.png'))
  await tid('note-tag-add').click(); await tid('note-tag-input').fill('线索'); await tid('note-tag-input').press('Enter'); await settle(300)
  check('标签存在笔记 flags.tags', (await noteNamed('客栈')).flags['trpg-assistant'].tags?.[0] === '线索')
  await pickMenu(tid('note-menu'), '📌 置顶')
  await pickMenu(tid('note-menu'), '📁 归入小分组'); await answerName('酒馆')
  const f = (await noteNamed('客栈')).flags['trpg-assistant']
  check('置顶 + 小分组名存在笔记自己身上；详情出分组头', f.pinned === true && f.group === '酒馆' && await tid('note-group').isVisible())
  await shot('04-多页分组')

  // ───── 4 关联已有：一条笔记挂两处 ─────
  await clickAt(200, 200)
  check('选中码头区', (await tid('map-detail-name').innerText()) === '码头区')
  await tid('map-detail-tab-notes').click(); await settle(300)
  await tid('note-link-existing').click(); await settle(400)
  await tid('note-pick-row').filter({ hasText: '城市概况' }).click(); await settle(600)
  await clickAt(600, 450); await tid('map-detail-tab-notes').click(); await settle(300)
  await tid('note-link-existing').click(); await settle(400)
  check('关联已有：已挂的不列', !(await tid('note-pick-page').innerText()).includes('客栈'))
  await tid('note-pick-row').filter({ hasText: '城市概况' }).click(); await settle(600)
  const heldText = await tid('feature-note').filter({ hasText: '剑湾' }).locator('[data-testid="note-held"]').innerText()
  check('一条笔记挂两处：挂于胶囊列出两处（现算）', heldText.includes('码头区') && heldText.includes('客栈'), heldText)

  // ───── 5 左栏：标签筛 / 搜索 / 移到文件夹 / 删文件夹 ─────
  await tid('map-left-tab-notes').click(); await settle(300)
  await tid('notes-tag').filter({ hasText: '线索' }).click(); await settle(300)
  check('按 #线索 筛：只剩客栈', (await tid('notes-row').count()) === 1 && (await tid('notes-row').innerText()).includes('客栈'))
  await tid('notes-tag').filter({ hasText: '线索' }).click(); await settle(200)
  await page.getByPlaceholder('搜笔记标题或正文…').fill('井口'); await settle(400)
  check('搜正文（第二页的字）也能找到', (await tid('notes-row').count()) === 1 && (await tid('notes-row').innerText()).includes('客栈'))
  await page.getByPlaceholder('搜笔记标题或正文…').fill(''); await settle(300)
  await pickMenu(tid('notes-row-menu').first(), '📁 移到文件夹…')
  await tid('note-folder-page').getByText('深水城笔记').click(); await settle(500)
  check('移到文件夹：folder 改了、挂接不断', (await noteNamed('城市概况')).folder === folders[0]._id && await ev(`map.holders.get(${JSON.stringify(city._id)})?.length === 2`))
  await shot('05-左栏')
  await pickMenu(tid('notes-folder-menu'), '删除文件夹'); await tid('confirm-page').getByRole('button', { name: '删除文件夹' }).click(); await settle(500)
  check('删文件夹：笔记移到最外层、不删', (await noteNamed('城市概况'))?.folder === null && await ev(`map.noteFolders.length === 0`))

  // ───── 6 取消挂接 / 彻底删除 ─────
  await clickAt(600, 450); await tid('map-detail-tab-notes').click(); await settle(300)
  await pickMenu(tid('feature-note').filter({ hasText: '剑湾' }).locator('[data-testid="note-menu"]'), '🔗 取消挂接到这里（不删笔记）')
  check('取消挂接：这里不挂了，笔记还在（码头区还挂着）', !!(await noteNamed('城市概况')) && await ev(`map.holders.get(${JSON.stringify(city._id)})?.length === 1`))
  await pickMenu(tid('note-menu').first(), '🗑 彻底删除')
  check('删除确认列出挂在哪', (await tid('confirm-page').innerText()).includes('客栈'))
  await tid('confirm-page').getByRole('button', { name: '删除' }).click(); await settle(500)
  check('彻底删除：笔记没了、地点 note 上摘掉', !(await noteNamed('客栈')) && await ev(`!map.featureAt(map.selected.id).feature.properties.note`))

  // ───── 7 引用库内容（5e 体系登记的来源） ─────
  await tid('note-add').click(); await settle(1000)
  const box2 = tid('note-editor').locator('textarea').first()
  await box2.click(); await box2.pressSequentially('@'); await settle(500)
  await tid('note-ref-search').fill('火球术'); await settle(4000)
  const libRow = tid('note-ref-row').filter({ hasText: '火球术' }).first()
  const hasLib = await libRow.isVisible().catch(() => false)
  const refText = await tid('note-ref-page').innerText().catch(() => '')
  if (hasLib) await libRow.click(); else await page.getByRole('button', { name: '取消' }).last().click().catch(() => {})
  await settle(500)
  check('[@引用] 库内容：插作者法术标签 {@spell …}', hasLib && /\{@spell [^}]+\}/.test(await box2.inputValue()), (await box2.inputValue()) + ' | ' + refText.slice(0, 300))
  await tid('note-done').click(); await settle(1500)
  check('法术标签显示成库链接', (await tid('note-body').innerText()).includes('火球'))

  // ───── 8 三档宽度 ─────
  for (const [w, name] of [[1248, 'wide'], [640, 'mid'], [420, 'stack']]) {
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    const x = h.x + h.width / 2, y = h.y + h.height / 2
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + w - win.width, y, { steps: 12 }); await page.mouse.up(); await settle(700)
    check(`${name}：笔记标签没有横向溢出`, (await tid('map-page').getAttribute('data-layout')) === name && await tid('note-held-tab').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    await shot(`06-${name}`)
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
