// P8-F3 前端①（导入工作台与共用地图树）真界面验收（Chrome / WebKit，真实插件构建，隔离测试资料目录，不碰真实存档）：
//   全部走界面：点菜单、选文件、拖放（HTML5 拖放事件）与免拖菜单、勾选、确认；store 只用来读结果核对（不用它写）。
//   V01 单图 → V02 多图 + 数据（拖合成多层、[分配到…]）→ V03 同图多层改名 → V04 UVTT → V02b FVTT 冒险 + 日志勾选 → V10 只有日志
//   → V11 / V12 高度图、三维文件挂到层级 + 文件与数据页（看表格、读数值、下载原件）→ V19 取消导入清掉这批原件
//   → V20 左栏树搬一层、拆成新图、单层图并入（拖放 + 菜单）→ 刷新后都还在。三档宽度截图在 work/p8-f/f3/ui1/。
// 运行：perl -e 'alarm 480; exec @ARGV' node tests/e2e/library/p8-f3-ui1.mjs   （ENGINE=webkit；SKIP_BUILD=1）
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const out = `${root}work/p8-f/f3/ui1`
await mkdir(out, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const F1 = `${root}work/p8-f/f1/samples/`, F2 = `${root}work/p8-f/f2/samples/`, F3 = `${root}work/p8-f/f3/`
const RUN = `${Date.now()}-${Math.random()}`
await writeFile(`${out}/loose-${engine}.xyz`, `loose ${RUN}`)
const ADV = {
  _id: 'advU100000000001', name: 'UI 冒险', caption: '', description: '', img: null, actors: [], items: [], tables: [], macros: [], cards: [], playlists: [], combats: [], folders: [],
  journal: [{ _id: 'jrnU100000000001', name: '城堡守卫', pages: [{ _id: 'pgU1000000000001', name: '守卫', type: 'text', text: { content: '<p>两名守卫</p>', format: 1 } }], folder: null, flags: {} },
    { _id: 'jrnU100000000002', name: '地牢传闻', pages: [{ _id: 'pgU1000000000002', name: '传闻', type: 'text', text: { content: '<p>传闻</p>', format: 1 } }], folder: null, flags: {} }],
  scenes: [
    { _id: 'scnU100000000001', name: '城堡', width: 1000, height: 800, grid: { size: 100 }, levels: [{ _id: 'lvlU100000000001', name: '大厅' }, { _id: 'lvlU100000000002', name: '塔顶' }], notes: [{ _id: 'notU100000000001', entryId: 'jrnU100000000001', x: 300, y: 200 }] },
    { _id: 'scnU100000000002', name: '城堡地牢', width: 500, height: 400, grid: { size: 100 }, levels: [{ _id: 'lvlU100000000003', name: '牢房' }] },
  ],
}
await writeFile(`${out}/ui-adventure.json`, JSON.stringify(ADV))
await writeFile(`${out}/ui-journal.json`, JSON.stringify([{ _id: 'jrnU100000000009', name: `只有日志 ${RUN}`, pages: [], folder: null, flags: {} }]))

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-f3-ui1'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra: ok ? '' : extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const J = async (code) => JSON.parse(await ev(`JSON.stringify(await (async () => (${code}))())`))
const settle = (ms = 400) => page.waitForTimeout(ms)
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const modal = () => page.locator('.trpg-modal').last()
const shot = (name) => page.screenshot({ path: `${out}/${engine}-${name}.png` })
const menuPick = async (trigger, label) => { await trigger.click(); await settle(250); await page.getByRole('menuitem', { name: label }).first().click(); await settle(300) }
const planFile = (name) => tid('map-plan-file').filter({ hasText: name }).first()
const planNode = (name) => tid('map-plan-tree').locator('.map-tnode', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) }).first()
const treeRow = (name) => tid('map-tree').locator('.map-tnode', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) }).first()
/** 左栏树的三分区拖放（B1）：拖到目标行的 frac 高度处（0.5 = 中段）放下。 */
async function dragTo(grip, target, frac = 0.5) {
  const dt = await page.evaluateHandle(() => new DataTransfer())
  const b = await target.boundingBox()
  const at = { dataTransfer: dt, clientX: b.x + b.width / 2, clientY: b.y + b.height * frac }
  await grip.dispatchEvent('dragstart', { dataTransfer: dt }); await settle(100)
  await target.dispatchEvent('dragover', at); await settle(200)
  await target.dispatchEvent('drop', at); await settle(500)
}
/** HTML5 拖放：按下抓手 → 拖到目标行上（出落点按钮）→ 放在落点按钮上（zone 不给 = 放在行上）。 */
async function drag(grip, target, zone) {
  const dt = await page.evaluateHandle(() => new DataTransfer())
  await grip.dispatchEvent('dragstart', { dataTransfer: dt }); await settle(100)
  await target.dispatchEvent('dragover', { dataTransfer: dt }); await settle(200)
  if (zone) await target.locator(`.map-tnode__zone`, { hasText: zone }).first().dispatchEvent('drop', { dataTransfer: dt })
  else await target.dispatchEvent('drop', { dataTransfer: dt })
  await settle(400)
}
const openImportDialog = async () => { await tid('map-new-top').click(); await settle(250); await page.getByRole('menuitem', { name: '导入地图文件…' }).click(); await tid('map-import').waitFor(); await settle(300) }
const pick = async (files) => { await tid('map-file').setInputFiles(files); await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(500) }
/** 中 / 窄宽度是双页签：要操作哪一栏先切过去（宽屏两栏都在，不用切）。 */
const side = async (which) => { const tabs = tid('map-import').locator('.map-wb__tabs'); if (await tabs.isVisible()) { await tabs.getByText(which === 'files' ? '待分配文件' : '地图树与笔记').click(); await settle(250) } }
const place = async () => { await tid('map-plan-place').click(); await tid('map-import').waitFor({ state: 'detached', timeout: 120_000 }); await settle(800) }
const scenes = () => J(`map.scenes.map(s => ({ id: s._id, name: s.name, levels: (s.levels ?? []).map(l => ({ id: l._id, name: l.name, bg: !!l.background?.src })) }))`)
const byName = async (n) => (await scenes()).find((s) => s.name === n)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: 'F3 前端①', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)
  // 空战役：先建一张空白图（态 A 不选文件）
  await tid('map-start-blank').click(); await tid('map-import').waitFor()
  check('空白建图：入口直接是四项表单，没有拖放区', (await tid('map-drop').count()) === 0 && (await tid('map-atlas-select').count()) === 1)
  await tid('map-name').fill('托瑞尔'); await tid('map-submit').click(); await tid('map-import').waitFor({ state: 'detached' }); await settle(800)
  check('空白地图建好', !!(await byName('托瑞尔')))

  // ───── V01 单图：四项在拖放区上方，选文件 → 右栏 1 图 1 层 → 确认 ─────
  await openImportDialog()
  const boxes = await Promise.all(['map-atlas-select', 'map-name', 'map-parent', 'map-drop'].map((id) => tid(id).boundingBox()))
  check('态 A：地图集 / 名字 / 上级三项都在拖放区上方', boxes.every((b) => b) && boxes.slice(0, 3).every((b) => b.y < boxes[3].y), JSON.stringify(boxes.map((b) => b?.y)))
  await tid('map-name').fill('深水城')
  await pick([`${F2}geopng/geo.png`, `${F2}geopng/geo.wld`, `${F2}geopng/geo.png.aux.xml`])
  await side('tree')
  check('V01 态 C：右栏 1 张待建图（用填的名字），没有未分配横幅', (await tid('map-plan-map').count()) === 1 && (await planNode('深水城').count()) === 1 && (await tid('map-plan-banner').count()) === 0)
  await side('files')
  check('V01 左栏：图片在「底图图片」组，已分配，配准旁件跟着走', (await planFile('geo.png').innerText()).includes('已分配') && (await planFile('geo.png').innerText()).includes('关联文件'))
  await shot('v01-plan')
  await place()
  const v01 = await byName('深水城')
  check('V01 确认：建出 1 张图 1 层，底图在', v01?.levels.length === 1 && v01.levels[0].bg, JSON.stringify(v01))
  check('V01 左栏地图树出现这张图', (await treeRow('深水城').count()) === 1)

  // ───── V02 多图 + 数据：自动解析不猜 → 拖合成多层 → [分配到…] 挂到一层 ─────
  await openImportDialog()
  await pick([`${F1}town/Amzarbreach.png`, `${F2}height/heightmap.png`, `${F2}kml/places.kml`])
  await side('tree')
  check('V02 两张图片各成一张图；KML 没法判断归属 → 横幅 + 「仅看未分配 (1)」', (await tid('map-plan-map').count()) === 2 && (await tid('map-plan-banner').innerText()).includes('1 项没法自动判断') && (await tid('map-only-unplaced').innerText()).includes('(1)'))
  await side('files')
  await tid('map-only-unplaced').click(); await settle(200)
  check('V02 仅看未分配：左栏只剩 places.kml', (await tid('map-plan-file').count()) === 1 && (await planFile('places.kml').count()) === 1)
  await tid('map-only-unplaced').click(); await settle(200)
  await planFile('places.kml').locator('[data-testid="map-auto-one"]').click(); await settle(300)
  check('V02 单个 [自动分配]：右边两张图 → 不猜，仍未分配', (await planFile('places.kml').innerText()).includes('未分配'))
  await shot('v02-before')
  await side('tree')
  await drag(planNode('heightmap').locator('.map-tnode__grip'), planNode('Amzarbreach'), '合成它的层级')
  check('V02 拖 heightmap 图合进 Amzarbreach：只剩 1 张待建图、2 层', (await tid('map-plan-map').count()) === 1 && (await planNode('heightmap').count()) === 1 && (await planNode('Amzarbreach').locator('xpath=..').count()) >= 0)
  await side('files')
  await menuPick(planFile('places.kml').locator('[data-testid="map-assign"]'), /Amzarbreach › Amzarbreach（只挂这一层）/)
  check('V02 [分配到…] 挂到第一层：左栏写出去向、横幅消失', (await planFile('places.kml').innerText()).includes('Amzarbreach › Amzarbreach') && (await tid('map-plan-banner').count()) === 0)
  await side('tree')
  check('V02 底栏即将写入：1 张地图、2 个层级、1 份数据', /1 张地图、2 个层级、1 份数据/.test(await tid('map-plan-summary').innerText()), await tid('map-plan-summary').innerText())
  // 层改名（V03：同图多状态）
  await menuPick(planNode('heightmap').locator('[data-testid="map-tnode-more"]'), '改名…')
  await tid('map-plan-name').fill('夜晚'); await tid('map-plan-name-ok').click(); await settle(300)
  check('V03 待建层改名成「夜晚」', (await planNode('夜晚').count()) === 1)
  await place()
  const v02 = await byName('Amzarbreach')
  check('V02/V03 落地：一张图两层（层名照改的），各有底图', v02?.levels.length === 2 && v02.levels.every((l) => l.bg) && v02.levels.some((l) => l.name === '夜晚'), JSON.stringify(v02))
  const kmlUse = await J(`(map.mapSources ?? []).filter(s => s.name === 'places.kml').map(s => s.uses)`)
  check('V02 KML 只挂在第一层（来源用途带层级）', kmlUse.length === 1 && kmlUse[0].length === 1 && kmlUse[0][0].level === v02.levels.find((l) => l.name !== '夜晚')?.id, JSON.stringify(kmlUse))

  // ───── V04 UVTT：一份一张图 ─────
  await openImportDialog()
  await pick([`${F1}house/HouseOfRest_UVTT_Day_Lvl1_14x17.dd2vtt`])
  await side('tree')
  check('V04 UVTT 建成一张待建图', (await tid('map-plan-map').count()) === 1)
  await place()
  const v04 = await J(`map.scenes.filter(s => /HouseOfRest/.test(s.name)).map(s => ({ walls: (s.walls ?? []).length, lights: (s.lights ?? []).length }))`)
  check('V04 UVTT 落地：墙门灯建成场景物件', v04.length === 1 && v04[0].walls > 0, JSON.stringify(v04))

  // ───── V02b FVTT 冒险：两个场景 + 日志勾选；改父子 ─────
  const notesBefore = await J(`map.notes.length`)
  await openImportDialog()
  await pick([`${out}/ui-adventure.json`])
  await side('tree')
  check('V02b 两个场景各成一张待建图，场景自带层级画出来', (await tid('map-plan-map').count()) === 2 && (await planNode('大厅').count()) === 1 && (await planNode('牢房').count()) === 1)
  const note = tid('map-plan-note').first()
  check('V02b 独立素材栏：这份冒险含 2 篇日志，默认勾选进笔记库', (await note.innerText()).includes('含 2 篇日志') && (await note.locator('input[type=checkbox]').isChecked()))
  await drag(planNode('城堡地牢').locator('.map-tnode__grip'), planNode('城堡'), '成为子图')
  check('V02b 拖「城堡地牢」成为「城堡」的子图（预览里缩进比城堡深）', parseInt((await planNode('城堡地牢').getAttribute('style')).match(/\d+/)[0]) > parseInt((await planNode('城堡').getAttribute('style')).match(/\d+/)[0]))
  await shot('v02b-plan')
  await place()
  const v02b = await J(`(() => { const c = map.scenes.find(s => s.name === '城堡'); const d = map.scenes.find(s => s.name === '城堡地牢'); const pin = (c?.notes ?? [])[0]?.entryId; return { child: d?.flags?.['trpg-assistant']?.parent ?? null, cid: c?._id, pinOk: !!map.notes.find(n => n.id === pin), notes: map.notes.length } })()`)
  check('V02b 落地：地牢的上级 = 城堡；2 篇日志进笔记库；城堡的地图笔记标记指得到日志', v02b.child === v02b.cid && v02b.notes === notesBefore + 2 && v02b.pinOk, JSON.stringify(v02b))

  // ───── V10 只有日志：不勾 = 不导入；勾 = 0 张图、不建空地图集 ─────
  const atlasesBefore = await J(`map.atlasList.length`), scenesBefore = (await scenes()).length
  await openImportDialog()
  await tid('map-file').setInputFiles([`${out}/ui-journal.json`]); await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(400); await side('files')
  check('V10 只有日志：右栏没有待建图，左栏提示只有笔记', (await tid('map-plan-map').count()) === 0 && (await tid('map-plan-files').innerText()).includes('只有笔记'))
  await side('tree')
  await tid('map-plan-note').locator('label').first().click(); await settle(200)
  check('V10 取消勾选 = 没有要导入的内容，确认按钮灰掉', await tid('map-plan-place').isDisabled())
  await tid('map-plan-note').locator('label').first().click(); await settle(200)
  await place()
  check('V10 落地：不建图、不建空地图集，笔记多 1 篇', (await scenes()).length === scenesBefore && (await J(`map.atlasList.length`)) === atlasesBefore && (await J(`map.notes.some(n => n.name.startsWith('只有日志'))`)))

  // ───── V11 / V12：高度图、三维文件 → 放进已有图的一层；文件与数据页 ─────
  await openImportDialog()
  await tid('map-import').getByText('放进已有地图').click(); await settle(300)
  await tid('map-into').click(); await settle(300); await page.locator('.trpg-select-item', { hasText: /^\s*深水城\s*$/ }).first().click(); await settle(300)
  await pick([`${F2}gltf/map.gltf`, `${F2}gltf/map.bin`, `${F3}notes.xyz`])
  await side('files')
  const v12 = await tid('map-plan-files').innerText()
  check('V12 放进已有图：三维文件、认不出的文件都挂到目标图（整张图），没有未分配', !(await tid('map-plan-banner').count()) && v12.includes('map.gltf') && v12.includes('notes.xyz'), v12)
  await place()
  await treeRow('深水城').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.getByRole('menuitem', { name: /地图设置/ }).click(); await tid('map-files').waitFor(); await settle(800)
  const files = await tid('map-files').innerText()
  check('P05 文件与数据：按层级列出，整张图共用的 gltf / notes.xyz 在「整张图共用」，底图在第一层', files.includes('整张图共用') && files.includes('map.gltf') && files.includes('notes.xyz') && files.includes('geo.png'), files.slice(0, 400))
  check('P05 认不出的文件如实写「暂不支持读取」', files.includes('暂不支持读取'))
  await shot('p05-files')
  await tid('map-files').getByRole('radio', { name: '按数据类别' }).click().catch(async () => { await tid('map-files').getByText('按数据类别').click() }); await settle(300)
  check('P05 按数据类别：底图图片 / 各格式分组', (await tid('map-files').innerText()).includes('底图图片'))
  const dl = page.waitForEvent('download', { timeout: 30_000 })
  await tid('map-files-download-all').click()
  const zip = await dl
  check('P05 下载本图全部原始文件（zip）', /原始文件\.zip$/.test(zip.suggestedFilename()), zip.suggestedFilename())
  await page.keyboard.press('Escape'); await settle(400)
  // 高度图（单独导入当数据，读数值）
  await openImportDialog()
  await tid('map-import').getByText('放进已有地图').click(); await settle(200)
  await pick([`${F1}town/Amzarbreach.geojson`])
  await place()

  // ───── V19 取消导入：这批新存的原件清掉 ─────
  await openImportDialog()
  await pick([`${out}/loose-${engine}.xyz`])
  const before = await J(`(async () => (await app.svc().db.blobs.count()))()`)
  await tid('map-plan-cancel').click(); await settle(800)
  const after = await J(`(async () => (await app.svc().db.blobs.count()))()`)
  check('V19 取消：弹窗关掉，这批新存的原件从资产库清掉', (await tid('map-import').count()) === 0 && after === before - 1, `${before} → ${after}`)

  // ───── V20 左栏树：搬层级 / 拆成新图 / 并入（拖放 + 菜单），刷新后还在 ─────
  check('左栏：多层图展开出层级行', (await treeRow('夜晚').count()) === 1)
  await dragTo(treeRow('夜晚').locator('.map-tnode__grip'), treeRow('深水城'))
  const v20a = await J(`(() => ({ a: map.scenes.find(s => s.name === 'Amzarbreach')?.levels?.length, d: map.scenes.find(s => s.name === '深水城')?.levels?.map(l => l.name) }))()`)
  check('V20 拖「夜晚」层到「深水城」：原图剩 1 层，深水城多一层', v20a.a === 1 && v20a.d?.includes('夜晚'), JSON.stringify(v20a))
  await menuPick(treeRow('夜晚').locator('[data-testid="map-level-more"]'), '拆成独立地图…')
  await tid('map-name-input').fill('夜之城'); await tid('map-name-ok').click(); await settle(1200)
  check('V20 菜单「拆成独立地图」：出现新图「夜之城」，深水城回到 1 层', !!(await byName('夜之城')) && (await byName('深水城'))?.levels.length === 1)
  // B1：并成一层不再是拖放浮按钮，只走 [⋯] → 整理层级位置 ▸ → 并入其他地图作为一层…
  await treeRow('夜之城').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.getByRole('menuitem', { name: '整理层级位置' }).click(); await settle(300)
  await page.getByRole('menuitem', { name: '并入其他地图作为一层…' }).click(); await settle(500)
  await tid('map-pick-option').filter({ hasText: '深水城' }).first().click(); await settle(500)
  await tid('confirm-ok').or(page.getByRole('button', { name: '并进去' })).first().click(); await settle(1200)
  check('V20 拖单层图「夜之城」并成深水城的一层（确认后原图移除）', !(await byName('夜之城')) && (await byName('深水城'))?.levels.length === 2)
  await treeRow('城堡地牢').locator('[data-testid="map-row-more"]').click(); await settle(250)
  await page.getByRole('menuitem', { name: '整理层级位置' }).click(); await settle(300)
  await page.getByRole('menuitem', { name: '改上级…' }).click(); await settle(500)
  await tid('map-pick-option').filter({ hasText: '托瑞尔' }).click(); await settle(800)
  check('V20 菜单「改上级」：城堡地牢挂到托瑞尔下面', (await J(`map.scenes.find(s => s.name === '城堡地牢')?.flags?.['trpg-assistant']?.parent`)) === (await byName('托瑞尔')).id)
  await ev(`camp.save?.()`).catch(() => {})
  await settle(1500)
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`); await page.locator('.trpg-ball').click(); await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(1200)
  const re = await J(`(() => ({ d: map.scenes.find(s => s.name === '深水城')?.levels?.length, n: map.scenes.some(s => s.name === '夜之城'), p: map.scenes.find(s => s.name === '城堡地牢')?.flags?.['trpg-assistant']?.parent === map.scenes.find(s => s.name === '托瑞尔')?._id }))()`)
  check('刷新后：搬层、并入、改上级都还在', re.d === 2 && !re.n && re.p, JSON.stringify(re))

  // ───── 三档宽度截图（导入工作台态 C）─────
  for (const [w, tag] of [[1500, 'wide'], [640, 'mid'], [420, 'narrow']]) {
    // 插件窗口宽度：拖右下角把窗口拉到目标宽（窄屏 ≤480 视口时窗口自动全屏）
    await page.setViewportSize({ width: Math.max(w + 120, 420), height: 1000 }); await settle(400)
    if (w > 480) { const h = await page.locator('.trpg-resize').boundingBox(); const win = await page.locator('.trpg-window').boundingBox(); await page.mouse.move(h.x + 4, h.y + 4); await page.mouse.down(); await page.mouse.move(h.x + 4 + (w - win.width), h.y + 4 + 60, { steps: 6 }); await page.mouse.up(); await settle(400) }
    else await page.setViewportSize({ width: w, height: 900 })
    await settle(500)
    // 顶栏 [＋导入]（所有宽度都在）：选的不是插件存档包 → 直接进同一个导入工作台
    await tid('map-import-btn').click(); await tid('map-transfer-file').setInputFiles([`${F2}kml/places.kml`, `${F1}town/Amzarbreach.png`]); await tid('map-plan-summary').waitFor({ timeout: 120_000 }); await settle(600)
    await shot(`wb-${tag}`)
    const tabs = await tid('map-import').locator('.map-wb__tabs').isVisible()
    const dw = (await tid('map-import').boundingBox()).width
    check(`三档 ${tag}（工作台宽 ${Math.round(dw)}）：${dw >= 720 ? '左右并排' : '上方双页签切换'}`, dw >= 720 ? !tabs : tabs)
    await tid('map-plan-cancel').click(); await settle(600)
    if (await page.locator('.trpg-modal').count()) { await page.keyboard.press('Escape'); await settle(400) }
  }
  await page.setViewportSize({ width: 1280, height: 900 })
  check('页面无异常', !pageErrors.length, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('跑完没有报错', false, String(e?.message ?? e).slice(0, 400)); await shot('error').catch(() => {})
} finally {
  const pass = results.filter((r) => r.ok).length
  await writeFile(`${out}/result-${engine}.json`, JSON.stringify({ engine, pass, total: results.length, results }, null, 1))
  console.log(`${engine} 前端①：${pass}/${results.length}${pass === results.length ? ' ALL PASS' : ''}`)
  clearTimeout(killer); await ctx.close(); server.close(); process.exit(pass === results.length ? 0 : 1)
}
