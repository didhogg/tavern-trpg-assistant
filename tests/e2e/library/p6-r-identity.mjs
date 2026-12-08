// P6-R 名字模块 + 身份信息（驾驶员 12-08）：空白人物，逐项真点并读回：
// ① 页头名字块：没填时只有名字；② 名字弹窗：名字 · 英文名 · 身份（阵营下拉、性别、年龄、身高 / 体重 = 数字 + 官方单位、眼睛、皮肤、头发、信仰 = 写或从库里搜神）+ 自定义条目，一次保存；
// ③ 页头名字块分行带标签显示填了的；④ 特征模块（页头特征框 / 属性页 / 特征弹窗）没有阵营；⑤ 清空：改成空再保存，页头跟着收回；自定义条目删得掉。怪物页头阵营在名字块里：见 p6-r-traits、p6-ui-1。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-identity-${engineName}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-identity'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(String(e.message ?? e).slice(0, 300)))
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const J = (x) => JSON.stringify(x)
const closeModals = async () => { for (let i = 0; i < 4; i++) { const b = page.locator('.trpg-modal__close').last(); if (!(await b.count())) break; await b.click({ timeout: 2000 }).catch(() => {}); await settle(page, 300) } }
const detail = (k) => S(`s.system.details.${k}`)
const name = () => page.getByTestId('ps-unit-name')
const dlg = () => page.getByTestId('ps-name-dialog')
const field = (k) => dlg().getByTestId(`ps-identity-${k}`)
const openDialog = async () => { await page.getByTestId('ps-name-edit').click(); await dlg().waitFor(); await settle(page, 1200) }
const save = async () => { await page.getByTestId('ps-name-save').click(); await settle(page, 1500) }
const pickFrom = async (root, query, hasText) => {
  await root.locator('.trpg-combo__input').click(); await root.locator('.trpg-combo__input').fill(query); await settle(page, 500)
  await page.locator('.trpg-select-item').filter({ hasText }).first().click(); await settle(page, 400)
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '身份信息', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor(); await settle(page, 1000)

  // ① 没填时名字块里没有身份行
  check('① 没填任何身份信息：名字块里没有身份行', await page.getByTestId('ps-identity').count() === 0)

  // ② 名字弹窗
  await openDialog()
  check('② 名字弹窗有「身份」一节：阵营 性别 年龄 身高 体重 眼睛 皮肤 头发 信仰', await Promise.all(['alignment', 'gender', 'age', 'height', 'weight', 'eyes', 'skin', 'hair', 'faith'].map((k) => field(k).count())).then((n) => n.every((x) => x === 1)))
  const labels = await dlg().locator('[data-testid^="ps-identity-"].pf-row .pf-label').allInnerTexts()
  check('② 顺序：阵营 性别 年龄 身高 体重 瞳色 肤色 发色 信仰', J(labels) === J(['阵营', '性别', '年龄', '身高', '体重', '瞳色', '肤色', '发色', '信仰']), J(labels))
  await page.screenshot({ path: `${shots}/1-dialog-empty.png` })

  check('② 阵营只有一个框（不再是「显示框 + 搜索框」两个）', await field('alignment').locator('input').count() === 1 && await field('alignment').getByTestId('ps-align-pick').count() === 0)
  await field('alignment').getByTestId('ps-align-input').click(); await settle(page, 500)
  check('② 点一下框：框里空白时直接下拉出全部阵营（九个加无阵营）', await page.locator('.trpg-select-item').count() >= 10, String(await page.locator('.trpg-select-item').count()))
  await field('alignment').getByTestId('ps-align-input').fill('混乱'); await settle(page, 400)
  check('② 打「混乱」：下拉只剩混乱的三个', await page.locator('.trpg-select-item').count() === 3, String(await page.locator('.trpg-select-item').count()))
  await field('alignment').getByTestId('ps-align-input').fill(''); await settle(page, 300)
  await pickFrom(field('alignment'), '善良', '守序善良')
  check('② 阵营：下拉里搜「善良」选中，名字填进输入框', await field('alignment').getByTestId('ps-align-input').inputValue() === '守序善良')
  await dlg().getByTestId('ps-english-input').fill('Ayla')
  await field('gender').getByTestId('ps-identity-input-gender').fill('女')
  await field('age').getByTestId('ps-identity-input-age').fill('25')
  await field('height').getByTestId('ps-measure-num').fill('1.7')
  await field('height').getByTestId('ps-measure-unit').click(); await settle(page, 300)
  await page.getByRole('option', { name: '米', exact: true }).click(); await settle(page, 300)
  await field('weight').getByTestId('ps-measure-num').fill('60')
  await field('weight').getByTestId('ps-measure-unit').click(); await settle(page, 300)
  const units = await page.getByRole('option').allInnerTexts()
  check('② 体重的单位是官方登记的（磅 吨 千克 公吨）', ['磅', '千克'].every((u) => units.includes(u)), J(units))
  await page.getByRole('option', { name: '千克' }).click(); await settle(page, 300)
  await field('eyes').getByTestId('ps-identity-input-eyes').fill('绿')
  await pickFrom(field('faith'), '阿巴索', '阿巴索')
  check('② 信仰：从库里搜神，选中填进输入框', await field('faith').getByTestId('ps-faith-input').inputValue() === '阿巴索')
  await dlg().getByTestId('ps-identity-extra-add').click(); await settle(page, 300)
  await dlg().getByTestId('ps-identity-extra-title-0').fill('爱好'); await dlg().getByTestId('ps-identity-extra-text-0').fill('钓鱼')
  await page.screenshot({ path: `${shots}/2-dialog-filled.png` })
  await save()
  check('② 保存后弹窗关了', await dlg().count() === 0)
  const got = { a: await detail('alignment'), g: await detail('gender'), age: await detail('age'), h: await detail('height'), w: await detail('weight'), e: await detail('eyes'), f: await detail('faith') }
  check('② 官方字段都写进去了（阵营 性别 年龄 身高 体重 眼睛 信仰）', got.a === '守序善良' && got.g === '女' && got.age === '25' && got.h === '1.7 米' && got.w === '60 千克' && got.e === '绿' && got.f === '阿巴索', J(got))
  const extras = await S(`s.flags?.['tavern-trpg']?.bioExtra`)
  check('② 自定义条目存在人物自己的记录里', Array.isArray(extras) && extras.length === 1 && extras[0].title === '爱好' && extras[0].text === '钓鱼', J(extras))

  check('② 英文名也一起保存，显示在名字旁', /Ayla/.test(await name().innerText()))

  // ③ 页头名字块：分行带标签
  const items = await name().getByTestId('ps-identity-item').allInnerTexts()
  const flat = items.map((t) => t.replace(/\s+/g, ' ').trim())
  check('③ 页头名字块分行带标签显示填了的，没填的（肤色、发色）不占位', J(flat) === J(['阵营 守序善良', '性别 女', '年龄 25', '身高 1.7 米', '体重 60 千克', '瞳色 绿', '信仰 阿巴索', '爱好 钓鱼']), J(flat))
  await page.screenshot({ path: `${shots}/3-header.png` })

  // ④ 特征模块没有阵营
  const head = await page.getByTestId('ps-unit-traits').innerText()
  check('④ 页头特征框里没有阵营', !/阵营|守序善良/.test(head), head.replace(/\s+/g, ' '))
  await page.getByTestId('ps-traits-edit').click(); await page.getByTestId('traits-dialog').waitFor(); await settle(page, 1200)
  check('④ 特征弹窗里没有阵营一节', await page.getByTestId('traits-alignment').count() === 0 && !/阵营/.test(await page.getByTestId('traits-dialog').innerText()))
  await closeModals(); await settle(page, 400)
  await page.getByTestId('ps-tab-attr').click(); await settle(page, 800)
  check('④ 属性页特质卡里没有阵营', !/阵营/.test(await page.getByTestId('ps-attr-traits').innerText()))
  await page.getByTestId('ps-tab-bio').click(); await settle(page, 600)
  check('④ 背景页没有「特征」卡', await page.getByTestId('ps-bio-traits').count() === 0)

  // ⑤ 再打开弹窗：读回现值；改一项、清一项、删自定义条目
  await openDialog()
  check('⑤ 再打开：阵营、体重数字和单位读回', await field('alignment').getByTestId('ps-align-input').inputValue() === '守序善良' && await field('weight').getByTestId('ps-measure-num').inputValue() === '60' && /千克/.test(await field('weight').getByTestId('ps-measure-unit').innerText()))
  check('⑤ 自定义条目读回', await dlg().getByTestId('ps-identity-extra-title-0').inputValue() === '爱好')
  await field('gender').getByTestId('ps-identity-input-gender').fill('')
  await field('alignment').getByTestId('ps-align-input').fill('自己的阵营')
  await dlg().getByTestId('ps-identity-extra-remove-0').click(); await settle(page, 300)
  await save()
  check('⑤ 清空性别：值清掉；阵营可以自己写；自定义条目删得掉', await detail('gender') === '' && await detail('alignment') === '自己的阵营' && (await S(`s.flags?.['tavern-trpg']?.bioExtra`)).length === 0)
  const after = (await name().getByTestId('ps-identity-item').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())
  check('⑤ 页头跟着变：性别和爱好收回，阵营变成自己写的', !after.some((t) => /^性别|^爱好/.test(t)) && after.includes('阵营 自己的阵营'), J(after))
  // 没改动直接保存：不写
  await openDialog(); const before = await S('s.system.details.age'); await save()
  check('⑤ 没改动点保存：弹窗直接关，值不变', await dlg().count() === 0 && await S('s.system.details.age') === before)
  // 一次保存一条撤销
  await page.getByTestId('ps-undo').click(); await settle(page, 1500)
  check('⑤ 撤销：回到删之前（爱好又在了）', (await S(`s.flags?.['tavern-trpg']?.bioExtra`)).length === 1)

  await page.screenshot({ path: `${shots}/4-end.png` })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 名字模块与身份信息')
