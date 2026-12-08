// P6-R 背景页（驾驶员 12-08）：空白人物，逐项真点并读回。身份信息（阵营 / 性别 / 身高体重 / 信仰 / 自定义条目）已搬到名字模块（见 p6-r-identity），
// 这里只管背景页本身：① 只剩六张文字卡、没有「特征」卡；⑥ 点＋直接进入编辑、取消 / 清空（🗑）后收回成＋；⑦ 传记就是普通文字框，没有任何提示、没改动不写。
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
const detail = (k) => S(`s.system.details.${k}`)
const editRaw = (label, edits) => page.evaluate(async ([P, l, e]) => { const p = eval(P)._s.get('person'); return p.edit(l, e) }, [pinia, '探针写入', edits])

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

  // ① 空白：只剩六张文字卡的＋，没有「特征」卡
  check('① 空白人物：外貌 传记 性格特点 理想 羁绊 缺点 六个＋', await bio().locator('.ps-add-chip').count() === 6, String(await bio().locator('.ps-add-chip').count()))
  check('① 背景页没有「特征」卡（阵营、性别、体重……搬到名字模块了）', await page.getByTestId('ps-bio-traits').count() === 0 && !/特征/.test(await bio().innerText()) && !/＋ (阵营|性别|体重|身高|信仰)/.test(await bio().innerText()))
  await page.screenshot({ path: `${shots}/1-empty.png` })

  // ⑥ 大卡：加 → 写 → 🗑 清空收回
  await page.getByTestId('ps-bio-add-appearance').click(); await settle(page, 700)
  await page.getByTestId('ps-bio-appearance').locator('textarea').fill('高个子，左脸有疤'); await page.getByTestId('ps-bio-appearance').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  check('⑥ 外貌写进官方字段', await detail('appearance') === '高个子，左脸有疤')
  await page.getByTestId('ps-bio-appearance').getByRole('button', { name: '清空外貌' }).click(); await settle(page, 900)
  check('⑥ 🗑 清空外貌：值清掉、卡收回成＋', await detail('appearance') === '' && await page.getByTestId('ps-bio-appearance').count() === 0 && await page.getByTestId('ps-bio-add-appearance').count() === 1)
  await page.getByTestId('ps-bio-add-trait').click(); await settle(page, 700)
  await page.getByTestId('ps-bio-trait').getByRole('button', { name: '取消' }).click(); await settle(page, 500)
  check('⑥ 点＋后取消：卡收回成＋', await page.getByTestId('ps-bio-trait').count() === 0 && await page.getByTestId('ps-bio-add-trait').count() === 1)

  // ⑦ 传记：编辑框就是普通文字框，没有任何提示；没改动不写，改了按段落写回
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: '<p>你好</p>' }]); await settle(page, 600)
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  check('⑦ 传记编辑框里是普通文字', await page.getByTestId('ps-bio-biography').locator('textarea').inputValue() === '你好')
  check('⑦ 没有任何提示文字', await page.getByTestId('ps-bio-biography').locator('.ps-text-hint').count() === 0)
  await page.getByTestId('ps-bio-biography').locator('textarea').fill('你好呀\n\n第二段'); await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  check('⑦ 普通文字写回成段落', await detail('biography.value') === '<p>你好呀</p><p>第二段</p>', J(await detail('biography.value')))
  const rich = '<h2>出身</h2><p>生于<strong>北境</strong>。</p>'
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: rich }]); await settle(page, 600)
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  const src = await page.getByTestId('ps-bio-biography').locator('textarea').inputValue()
  check('⑦ 带格式的传记：编辑框里也是普通文字（看不到格式代码）', !/</.test(src) && /出身/.test(src) && /北境/.test(src), J(src))
  check('⑦ 带格式的传记也没有提示文字', await page.getByTestId('ps-bio-biography').locator('.ps-text-hint').count() === 0 && !/纯文字|带格式/.test(await page.getByTestId('ps-bio-biography').innerText()))
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 600)
  check('⑦ 没改动就点保存：不写，原来的格式还在', await detail('biography.value') === rich, J(await detail('biography.value')))
  await page.getByTestId('ps-bio-biography').getByRole('button', { name: '改传记' }).click(); await settle(page, 300)
  await page.getByTestId('ps-bio-biography').locator('textarea').fill('出身\n\n生于南岛。'); await page.getByTestId('ps-bio-biography').getByRole('button', { name: '保存' }).click(); await settle(page, 900)
  check('⑦ 改了再保存：按纯文字段落写回', await detail('biography.value') === '<p>出身</p><p>生于南岛。</p>', J(await detail('biography.value')))
  await page.screenshot({ path: `${shots}/5-final.png`, fullPage: true })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背景页重做')
