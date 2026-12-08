// P6-R 笔记页（驾驶员 12-08）：空白人物，逐项真点并读回个人调整里的 journal：
// ① 分页叫「笔记」，空着有提示；② 新建 = 最上面多一条、已展开、光标在标题，标题留空显示「未命名笔记」；③ 展开后标题和正文一直是文字框，没有 ✎ / 保存 / 取消 / 复制；
// ④ 打字离开框自动存、不弹撤销提示条；⑤ 停手 2 秒自动存；⑥ 搜索（标题 + 正文）/ 排序 / 筛选 / 置顶 / 全部展开收起；⑦ 删除先弹确认窗（取消不删、确认才删），页头 ↺ 能撤回；⑧ 打字时不跳位、连着改不丢。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, clearToasts, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-notes-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-notes'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const J = (x) => JSON.stringify(x)
const journal = () => page.evaluate(`(() => { const r = ${pinia}._s.get('person').row; return r?.adjustments?.journal ?? [] })()`)
const notes = () => page.getByTestId('ps-notes')
const rows = () => page.getByTestId('ps-note')
const titles = async () => (await rows().locator('.ps-note-title').allInnerTexts())
const toasts = () => page.locator('.trpg-toast').count()
/** 展开的那一条里的标题 / 正文框（第 i 条）。 */
const tbox = (i) => rows().nth(i).getByTestId('ps-note-title-input')
const bbox = (i) => rows().nth(i).getByTestId('ps-note-body-input')
const openRow = async (i) => { const r = rows().nth(i); if (!(await r.getAttribute('data-open'))) await r.getByTestId('ps-note-toggle').click(); await settle(page, 200) }
const addNote = async (title, body) => {
  await page.getByTestId('ps-notes-add').click(); await settle(page, 900)
  if (title) await page.getByTestId('ps-note-title-input').first().fill(title)
  if (body) await page.getByTestId('ps-note-body-input').first().fill(body)
  await page.mouse.click(5, 5); await page.getByTestId('ps-notes-search').focus(); await settle(page, 1300)
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '笔记页', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1000)

  // ① 分页叫「笔记」，空着有提示
  check('① 分页名是「笔记」', (await page.getByTestId('ps-tab-note').innerText()).trim() === '笔记')
  await page.getByTestId('ps-tab-note').click(); await notes().waitFor(); await settle(page, 500)
  check('① 空着：有提示、没有笔记行', await page.getByTestId('ps-notes-empty').count() === 1 && await rows().count() === 0)
  await page.screenshot({ path: `${shots}/1-empty.png` })

  // ② 新建：最上面多一条、已展开、光标在标题
  await clearToasts(page)
  await page.getByTestId('ps-notes-add').click(); await settle(page, 1200)
  check('② 新建后多了一条，已展开', await rows().count() === 1 && await rows().first().getAttribute('data-open') !== null)
  check('② 光标直接在标题框里', await page.evaluate(() => { const r = document.getElementById('trpg-assistant-root').shadowRoot; return r.activeElement?.getAttribute('data-testid') === 'ps-note-title-input' }))
  check('② 标题没写：列表里显示「未命名笔记」', J(await titles()) === J(['未命名笔记']), J(await titles()))
  check('② 存了一条（日期、标题空、正文空）', (await journal()).length === 1 && (await journal())[0].title === '' && (await journal())[0].text === '')

  // ③ 展开后是文字框，没有编辑 / 保存 / 取消 / 复制 按钮
  const btns = await rows().first().locator('.ps-note-body').getByRole('button').count()
  check('③ 展开的这条里没有任何按钮（没有 ✎ / 保存 / 取消 / 复制）', btns === 0, String(btns))
  check('③ 标题框是单行、正文框是多行', await tbox(0).evaluate((e) => e.tagName) === 'INPUT' && await bbox(0).evaluate((e) => e.tagName) === 'TEXTAREA')
  await page.getByTestId('ps-note-menu').first().click(); await settle(page, 300)
  const items = await page.getByRole('menuitem').allInnerTexts()
  check('③ ⋯ 菜单只有「置顶」和「删除」，没有「复制一份」', J(items.map((x) => x.trim())) === J(['置顶', '删除']), J(items))
  await page.keyboard.press('Escape'); await settle(page, 300)

  // ④ 打字离开框：自动存，不弹撤销提示条
  await clearToasts(page)
  await tbox(0).fill('矿坑里的发现'); await page.keyboard.press('Enter'); await settle(page, 200)
  check('④ 标题框按回车：光标跳到正文', await page.evaluate(() => document.getElementById('trpg-assistant-root').shadowRoot.activeElement?.getAttribute('data-testid') === 'ps-note-body-input'))
  await bbox(0).fill('先到了矿坑口，遇到三个地精。\n第二行'); await page.getByTestId('ps-notes-search').focus(); await settle(page, 1500)
  const j1 = await journal()
  check('④ 离开框后标题和正文都存了，还多了「最后修改」时间', j1[0].title === '矿坑里的发现' && j1[0].text === '先到了矿坑口，遇到三个地精。\n第二行' && typeof j1[0].updated === 'number', J(j1))
  check('④ 自动存不弹「撤销」提示条', await toasts() === 0, String(await toasts()))
  await page.screenshot({ path: `${shots}/2-open.png` })
  await rows().first().getByTestId('ps-note-toggle').click(); await settle(page, 300)
  check('④ 收起后一行：标题 + 一行预览（只有正文第一行）', (await rows().first().innerText()).includes('矿坑里的发现') && (await rows().first().locator('.ps-note-preview').innerText()) === '先到了矿坑口，遇到三个地精。')

  // ⑤ 停手 2 秒自动存
  await openRow(0)
  await bbox(0).fill('先到了矿坑口，遇到三个地精。\n第二行\n第三行'); await settle(page, 600)
  check('⑤ 刚打完字、2 秒之前还没写', (await journal())[0].text.endsWith('第二行'), J((await journal())[0].text))
  await settle(page, 2600)
  check('⑤ 停手 2 秒后自动存（还没离开框）', (await journal())[0].text.endsWith('第三行'), J((await journal())[0].text))
  await page.getByTestId('ps-notes-search').focus(); await settle(page, 800)

  // ⑥ 再加两条，试搜索 / 排序 / 筛选 / 置顶 / 全部展开
  await addNote('与龙女的约定', '她要我们在月圆前带回银钥匙')
  await addNote('', '')
  check('⑥ 现在三条，新建的在最上面（最近修改）：未命名 / 与龙女的约定 / 矿坑里的发现', J(await titles()) === J(['未命名笔记', '与龙女的约定', '矿坑里的发现']), J(await titles()))
  await page.getByTestId('ps-notes-search').fill('银钥匙'); await settle(page, 400)
  check('⑥ 搜正文里的字：只剩「与龙女的约定」', J(await titles()) === J(['与龙女的约定']), J(await titles()))
  await page.getByTestId('ps-notes-search').fill('矿坑'); await settle(page, 400)
  check('⑥ 搜标题里的字：只剩「矿坑里的发现」', J(await titles()) === J(['矿坑里的发现']), J(await titles()))
  await page.getByTestId('ps-notes-search').fill('没有这个词'); await settle(page, 400)
  check('⑥ 搜不到：写「没有符合的笔记」，不是空白', await page.getByTestId('ps-notes-none').count() === 1)
  await page.getByTestId('ps-notes-clear').click(); await settle(page, 400)
  check('⑥ 点「清除搜索和筛选」：三条都回来', await rows().count() === 3)
  await page.getByTestId('ps-notes-filters').click(); await settle(page, 300)
  await page.getByTestId('ps-notes-filter-blank').click(); await settle(page, 400)
  check('⑥ 筛选「空白」：只有没写正文的那条', J(await titles()) === J(['未命名笔记']), J(await titles()))
  await page.getByTestId('ps-notes-filter-all').click(); await settle(page, 300)
  await page.getByTestId('ps-notes-sort').click(); await page.getByRole('menuitem', { name: '按标题' }).click(); await settle(page, 400)
  check('⑥ 按标题排序（拼音：未命名 / 与龙女 / 矿坑 里按拼音）', (await titles()).length === 3 && J(await titles()) === J([...(await titles())].sort((a, b) => a.localeCompare(b, 'zh-CN'))), J(await titles()))
  await page.getByTestId('ps-notes-sort').click(); await page.getByRole('menuitem', { name: '最早创建' }).click(); await settle(page, 400)
  check('⑥ 最早创建：矿坑里的发现排最前', (await titles())[0] === '矿坑里的发现', J(await titles()))
  // 置顶
  await clearToasts(page)
  await rows().nth(2).getByTestId('ps-note-menu').click(); await page.getByRole('menuitem', { name: '置顶' }).click(); await settle(page, 1500)
  check('⑥ 置顶后排到最前，数据里 pinned = true', (await journal()).filter((x) => x.pinned).length === 1 && (await rows().first().getAttribute('data-pinned')) !== null, J(await titles()))
  await page.getByTestId('ps-notes-filter-pinned').click().catch(async () => { await page.getByTestId('ps-notes-filters').click(); await page.getByTestId('ps-notes-filter-pinned').click() }); await settle(page, 400)
  check('⑥ 筛选「置顶」：只有被置顶的一条', await rows().count() === 1)
  await page.getByTestId('ps-notes-filter-all').click(); await settle(page, 300)
  await rows().first().getByTestId('ps-note-menu').click(); await page.getByRole('menuitem', { name: '取消置顶' }).click(); await settle(page, 1500)
  check('⑥ 取消置顶后数据里没有 pinned', (await journal()).filter((x) => x.pinned).length === 0)
  // 全部展开 / 收起
  if (/全部收起/.test(await page.getByTestId('ps-notes-expand').innerText())) { await page.getByTestId('ps-notes-expand').click(); await settle(page, 300) } // 新建的笔记本来就是展开的，先收起
  check('⑥ 先全部收起：按钮写「全部展开」', /全部展开/.test(await page.getByTestId('ps-notes-expand').innerText()))
  await page.getByTestId('ps-notes-expand').click(); await settle(page, 400)
  check('⑥ 全部展开：三条都有文字框', await page.getByTestId('ps-note-body-input').count() === 3)
  await page.getByTestId('ps-notes-expand').click(); await settle(page, 400)
  check('⑥ 全部收起：没有文字框', await page.getByTestId('ps-note-body-input').count() === 0)
  await page.screenshot({ path: `${shots}/3-list.png` })

  // ⑧ 打字时不跳位：最近修改排序下，改最老的一条，离开前不动，离开后到最上面
  await page.getByTestId('ps-notes-sort').click(); await page.getByRole('menuitem', { name: '最近修改' }).click(); await settle(page, 500)
  const order0 = await titles()
  const last = order0[order0.length - 1]
  await openRow(order0.length - 1)
  await bbox(order0.length - 1).fill('（改了一笔）'); await settle(page, 2600)
  check('⑧ 打字并自动存之后（光标还在框里），这条没有跳到最上面', J(await titles()) === J(order0), J(await titles()))
  check('⑧ 重读后框里的字还在、光标没丢', await bbox(order0.length - 1).inputValue() === '（改了一笔）')
  await page.getByTestId('ps-notes-search').focus(); await settle(page, 1200)
  check('⑧ 离开这条之后，才按最近修改重排到最上面', (await titles())[0] === last, J(await titles()))
  // 连着改标题和正文：两个字段都不丢
  await openRow(0)
  await tbox(0).fill('甲'); await bbox(0).fill('乙'); await page.getByTestId('ps-notes-search').focus(); await settle(page, 1800)
  const jj = (await journal()).find((x) => x.title === '甲')
  check('⑧ 连着改标题和正文：两个都存下来了', jj?.text === '乙', J(jj))

  // ⑦ 删除：先弹确认窗
  await clearToasts(page)
  const before = (await journal()).length
  await rows().first().getByTestId('ps-note-menu').click(); await page.getByRole('menuitem', { name: '删除' }).click(); await settle(page, 600)
  check('⑦ 点删除：弹出确认窗，笔记还在', await page.getByTestId('confirm-page').count() === 1 && (await journal()).length === before)
  check('⑦ 确认窗写着是哪一条', /甲/.test(await page.getByTestId('confirm-page').innerText()), await page.getByTestId('confirm-page').innerText())
  await page.screenshot({ path: `${shots}/4-confirm.png` })
  await page.getByTestId('confirm-page').getByRole('button', { name: '取消' }).click(); await settle(page, 600)
  check('⑦ 点取消：没删', (await journal()).length === before && await page.getByTestId('confirm-page').count() === 0)
  await rows().first().getByTestId('ps-note-menu').click(); await page.getByRole('menuitem', { name: '删除' }).click(); await settle(page, 500)
  await page.getByTestId('confirm-page').getByRole('button', { name: '删除' }).click(); await settle(page, 1500)
  check('⑦ 点删除：这一条没了，剩下的还在', (await journal()).length === before - 1 && !(await journal()).some((x) => x.title === '甲'))
  await page.getByTestId('ps-undo').click(); await settle(page, 1500)
  check('⑦ 页头 ↺ 撤回：笔记回来了', (await journal()).length === before && (await journal()).some((x) => x.title === '甲'))

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 笔记页改版')
