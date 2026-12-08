// P6-R 背景页重做（驾驶员 12-08）：空白人物，逐项真点并读回：
// ① 点＋直接进入编辑、取消 / 清空后收回成＋（删得掉）；② 体重 / 身高 = 数字 + 官方单位，写成「70 千克」；③ 信仰 = 写或从库里搜神；④ 阵营 = 打开「特征」弹窗里现成的阵营选择；
// ⑤ 自定义条目：加 / 改名 / 删；⑥ 大卡清空；⑦ 带格式的传记保存不压扁。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-bio-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-bio'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const bio = () => page.getByTestId('ps-bio')
const traits = () => page.getByTestId('ps-bio-traits')
const row = (path) => page.getByTestId(`ps-bio-trait-system.details.${path}`)
const chip = (path) => page.getByTestId(`ps-bio-trait-add-system.details.${path}`)
const detail = (k) => S(`s.system.details.${k}`)
const editRaw = (label, edits) => page.evaluate(async ([P, l, e]) => { const p = eval(P)._s.get('person'); return p.edit(l, e) }, [pinia, '探针写入', edits])
const saveRow = async (r) => { await r.getByRole('button', { name: '保存' }).click(); await settle(page, 900) }

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '背景页', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1000)
  await page.getByTestId('ps-tab-bio').click(); await settle(page, 1200)

  // ① 空白：九个特征都是＋，另有自定义条目＋
  check('① 空白人物：九个特征都收成＋', await traits().locator('.ps-add-chip').count() === 9 + 1, String(await traits().locator('.ps-add-chip').count()))
  check('① 有「＋ 自定义条目」', await page.getByTestId('ps-bio-extra-add').count() === 1)
  await page.screenshot({ path: `${shots}/1-empty.png` })

  // ① 点＋直接进入编辑；取消后收回
  await chip('weight').click(); await settle(page, 500)
  check('① 点＋体重：直接出现数字框和单位（不用再点 ✎）', await row('weight').getByTestId('ps-measure-num').isVisible() && await row('weight').getByTestId('ps-measure-unit').isVisible())
  await row('weight').getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  check('① 取消后这一行收回成＋', await row('weight').count() === 0 && await chip('weight').count() === 1)

  // ② 体重：数字 + 官方单位
  await chip('weight').click(); await settle(page, 400)
  await row('weight').getByTestId('ps-measure-num').fill('70')
  await row('weight').getByTestId('ps-measure-unit').click(); await settle(page, 300)
  const unitNames = await page.getByRole('option').allInnerTexts()
  check('② 体重的单位是官方登记的（磅 吨 千克 公吨）', ['磅', '千克'].every((u) => unitNames.includes(u)), J(unitNames))
  await page.getByRole('option', { name: '千克' }).click(); await settle(page, 300)
  await page.screenshot({ path: `${shots}/2-weight-edit.png` })
  await saveRow(row('weight'))
  check('② 体重写成「70 千克」', await detail('weight') === '70 千克', J(await detail('weight')))
  check('② 这一行显示 70 千克', /70 千克/.test(await row('weight').innerText()))
  await row('weight').getByRole('button', { name: '改体重' }).click(); await settle(page, 400)
  check('② 再编辑：数字框读回 70', await row('weight').getByTestId('ps-measure-num').inputValue() === '70')
  check('② 再编辑：单位读回千克', /千克/.test(await row('weight').getByTestId('ps-measure-unit').innerText()))
  await row('weight').getByRole('button', { name: '取消' }).click(); await settle(page, 400)
  check('② 取消编辑后值还在', await detail('weight') === '70 千克' && await row('weight').count() === 1)

  // ② 身高：官方长度单位
  await chip('height').click(); await settle(page, 400)
  await row('height').getByTestId('ps-measure-num').fill('1.75')
  await row('height').getByTestId('ps-measure-unit').click(); await settle(page, 300)
  await page.getByRole('option', { name: '米', exact: true }).click(); await settle(page, 300)
  await saveRow(row('height'))
  check('② 身高写成「1.75 米」', await detail('height') === '1.75 米', J(await detail('height')))
  // 读不懂的文字：原样保留，不被数字框吃掉
  await editRaw('x', [{ kind: 'set', path: 'system.details.height', value: '5\'10"' }]); await settle(page, 600)
  await row('height').getByRole('button', { name: '改身高' }).click(); await settle(page, 400)
  check('② 读不懂的身高（5\'10"）：给文字框原样保留', await row('height').getByTestId('ps-measure-raw').inputValue() === '5\'10"')
  await row('height').getByRole('button', { name: '取消' }).click(); await settle(page, 400)
  check('② 取消后原文没丢', await detail('height') === '5\'10"')

  // ① 清空 = 删除：行收回成＋
  await row('weight').getByRole('button', { name: '清空体重' }).click(); await settle(page, 900)
  check('① 🗑 清空体重：值清掉', await detail('weight') === '', J(await detail('weight')))
  check('① 清空后这一行收回成＋', await row('weight').count() === 0 && await chip('weight').count() === 1)
  // 清空也可以靠「改成空再保存」
  await row('height').getByRole('button', { name: '改身高' }).click(); await settle(page, 300)
  await row('height').getByTestId('ps-measure-raw').fill(''); await saveRow(row('height'))
  check('① 改成空再保存：这一行也收回', await row('height').count() === 0 && await detail('height') === '')

  // ③ 信仰：从库里搜神
  await chip('faith').click(); await settle(page, 800)
  check('③ 点＋信仰：有输入框和「从库里搜神祇」', await row('faith').getByTestId('ps-faith-input').isVisible() && await row('faith').locator('.trpg-combo').count() === 1)
  await row('faith').locator('.trpg-combo__input').click(); await row('faith').locator('.trpg-combo__input').fill('阿巴索'); await settle(page, 600)
  const deities = await page.locator('.trpg-select-item').allInnerTexts()
  check('③ 搜「阿巴索」：库里的神祇列出来（标神系和来源）', deities.length >= 1 && /阿巴索/.test(deities[0]) && /矮人/.test(deities[0]), J(deities.slice(0, 3)))
  await page.screenshot({ path: `${shots}/3-faith-search.png` })
  await page.locator('.trpg-select-item').first().click(); await settle(page, 500)
  check('③ 选中后名字填进输入框', await row('faith').getByTestId('ps-faith-input').inputValue() === '阿巴索')
  await saveRow(row('faith'))
  check('③ 信仰写成「阿巴索」', await detail('faith') === '阿巴索')
  await row('faith').getByRole('button', { name: '改信仰' }).click(); await settle(page, 400)
  await row('faith').getByTestId('ps-faith-input').fill('自己信的神'); await saveRow(row('faith'))
  check('③ 也可以自己写（不在库里的）', await detail('faith') === '自己信的神')

  // ④ 阵营：打开「特征」弹窗里现成的阵营选择
  await chip('alignment').click(); await page.getByTestId('traits-dialog').waitFor(); await settle(page, 1200)
  check('④ 点＋阵营：打开「特征」弹窗里的阵营一节', await page.getByTestId('traits-alignment').isVisible())
  await page.getByTestId('traits-alignment').getByRole('radio').first().click(); await settle(page, 900)
  const align = await detail('alignment')
  check('④ 在那里选了阵营，人物阵营有值', !!align, J(align))
  await closeModals(); await settle(page, 500)
  check('④ 背景页出现阵营这一行，值一致', (await row('alignment').innerText()).includes(String(align)))
  await page.screenshot({ path: `${shots}/4-traits.png` })

  // ⑤ 自定义条目
  await page.getByTestId('ps-bio-extra-add').click(); await settle(page, 400)
  const fresh = page.getByTestId('ps-bio-extra-new')
  check('⑤ 点＋自定义条目：出现名字和内容两个框', await fresh.getByTestId('ps-bio-custom-title').isVisible() && await fresh.getByTestId('ps-bio-row-input').isVisible())
  check('⑤ 没写名字不能保存', await fresh.getByRole('button', { name: '保存' }).isDisabled())
  await fresh.getByTestId('ps-bio-custom-title').fill('爱好'); await fresh.getByTestId('ps-bio-row-input').fill('钓鱼'); await saveRow(fresh)
  const extras = await S(`s.flags?.['tavern-trpg']?.bioExtra`)
  check('⑤ 自定义条目存在人物自己的记录里', Array.isArray(extras) && extras.length === 1 && extras[0].title === '爱好' && extras[0].text === '钓鱼', J(extras))
  check('⑤ 页面上看得到「爱好 钓鱼」', /爱好/.test(await traits().innerText()) && /钓鱼/.test(await traits().innerText()))
  const extra = page.getByTestId(`ps-bio-extra-${extras[0].id}`)
  await extra.getByRole('button', { name: '改爱好' }).click(); await settle(page, 300)
  await extra.getByTestId('ps-bio-custom-title').fill('兴趣'); await saveRow(extra)
  check('⑤ 名字能改', (await S(`s.flags['tavern-trpg'].bioExtra[0].title`)) === '兴趣')
  await extra.getByRole('button', { name: '删除兴趣' }).click(); await settle(page, 900)
  const left = await S(`s.flags?.['tavern-trpg']?.bioExtra`)
  check('⑤ 🗑 删除自定义条目：删得掉', Array.isArray(left) && left.length === 0 && await extra.count() === 0, J(left))

  // ⑥ 大卡：加 → 写 → 🗑 清空收回
  await page.getByTestId('ps-bio-add-appearance').click(); await settle(page, 700)
  await page.getByTestId('ps-bio-appearance').locator('textarea').fill('高个子，左脸有疤'); await page.getByTestId('ps-bio-appearance').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  check('⑥ 外貌写进官方字段', await detail('appearance') === '高个子，左脸有疤')
  await page.getByTestId('ps-bio-appearance').getByRole('button', { name: '清空外貌' }).click(); await settle(page, 900)
  check('⑥ 🗑 清空外貌：值清掉、卡收回成＋', await detail('appearance') === '' && await page.getByTestId('ps-bio-appearance').count() === 0 && await page.getByTestId('ps-bio-add-appearance').count() === 1)
  await page.getByTestId('ps-bio-add-trait').click(); await settle(page, 700)
  await page.getByTestId('ps-bio-trait').getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  check('⑥ 点＋后取消：卡收回成＋', await page.getByTestId('ps-bio-trait').count() === 0 && await page.getByTestId('ps-bio-add-trait').count() === 1)

  // ⑦ 传记：只有段落 = 普通文字；带格式 = 原始格式代码，保存不压扁
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: '<p>你好</p>' }]); await settle(page, 600)
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  check('⑦ 只有段落的传记：编辑框里是普通文字', await page.getByTestId('ps-bio-biography').locator('textarea').inputValue() === '你好')
  await page.getByTestId('ps-bio-biography').locator('textarea').fill('你好呀'); await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  check('⑦ 普通文字写回成段落', await detail('biography.value') === '<p>你好呀</p>', J(await detail('biography.value')))
  const rich = '<h2>出身</h2><p>生于<strong>北境</strong>。</p><ul><li>一</li></ul>'
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: rich }]); await settle(page, 600)
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  const src = await page.getByTestId('ps-bio-biography').locator('textarea').inputValue()
  check('⑦ 带格式的传记：编辑框里是原始格式代码', src === rich, J(src))
  check('⑦ 并给出提示', /带格式/.test(await page.getByTestId('ps-bio-biography').innerText()))
  await page.getByTestId('ps-bio-biography').locator('textarea').fill(rich.replace('北境', '南岛')); await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  const after = await detail('biography.value')
  check('⑦ 改完保存，标题 / 加粗 / 列表都还在', after.includes('<h2>') && after.includes('<strong>南岛</strong>') && after.includes('<ul>'), J(after))
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 600)
  check('⑦ 没改动就点保存：不写', await detail('biography.value') === after)
  await page.screenshot({ path: `${shots}/5-final.png`, fullPage: true })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背景页重做')
