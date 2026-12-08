// P6-R 背景页（驾驶员 12-08）：空白人物，逐项真点并读回。身份信息（阵营 / 性别 / 身高体重 / 信仰 / 自定义条目）已搬到名字模块（见 p6-r-identity），
// 这里只管背景页本身：① 六张文字卡一直是能打字的框，没有 ✎ / 保存 / 取消 / 🗑 / ＋收起，也没有「特征」卡；② 打字后离开框自动存、不弹撤销提示条；
// ③ 停手 2 秒自动存；④ 把字删掉 = 清空；⑤ 页头撤销能撤回自动存的那一步；⑥ 重读人物回来不冲掉正在打的字；⑦ 传记就是普通文字框，没有任何提示、没改动不写。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, clearToasts, failures, settle } from '../helpers.mjs'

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

  const box = (k) => page.getByTestId(`ps-bio-input-${k}`)
  const toasts = () => page.locator('.trpg-toast').count()
  // ① 空白：六张卡一直是文字框
  check('① 空白人物：外貌 传记 性格特点 理想 羁绊 缺点 六个文字框一直在', await bio().locator('textarea').count() === 6, String(await bio().locator('textarea').count()))
  check('① 没有 ✎ / 保存 / 取消 / 清空 / ＋收起 这些按钮', await bio().getByRole('button').count() === 0 && await bio().locator('.ps-add-chip').count() === 0, String(await bio().getByRole('button').count()))
  check('① 背景页没有「特征」卡（阵营、性别、体重……搬到名字模块了）', await page.getByTestId('ps-bio-traits').count() === 0 && !/特征/.test(await bio().innerText()))
  await page.screenshot({ path: `${shots}/1-empty.png` })

  // ② 打字 + 离开框：自动存进官方字段，不弹撤销提示条
  await clearToasts(page)
  await box('appearance').fill('高个子，左脸有疤'); await box('trait').focus(); await settle(page, 1200)
  check('② 外貌离开框后写进官方字段', await detail('appearance') === '高个子，左脸有疤', J(await detail('appearance')))
  check('② 自动存不弹「撤销」提示条', await toasts() === 0, String(await toasts()))
  check('② 存好后框里的字还在、右下角写「已保存」或已淡去', await box('appearance').inputValue() === '高个子，左脸有疤')

  // ③ 停手 2 秒：不离开框也存
  await box('trait').fill('嘴硬心软'); await settle(page, 600)
  check('③ 刚打完字、2 秒之前还没写', await detail('trait') === '', J(await detail('trait')))
  await settle(page, 2600)
  check('③ 停手 2 秒后自动存', await detail('trait') === '嘴硬心软', J(await detail('trait')))
  await box('trait').blur(); await settle(page, 600)

  // ⑤ 页头撤销撤回最近一次自动存
  await page.getByTestId('ps-undo').click(); await settle(page, 1500)
  check('⑤ 页头 ↺ 撤回自动存的那一步（性格特点回到空）', await detail('trait') === '', J(await detail('trait')))
  check('⑤ 撤回后文字框也回到空', await box('trait').inputValue() === '', J(await box('trait').inputValue()))

  // ④ 把字删掉 = 清空
  await box('appearance').fill(''); await box('ideal').focus(); await settle(page, 1200)
  check('④ 外貌框里的字删光再离开：官方字段清空', await detail('appearance') === '', J(await detail('appearance')))

  // ⑥ 正在打字时人物被重读回来：不冲掉草稿
  await box('bond').fill('草稿还没存'); await editRaw('x', [{ kind: 'set', path: 'system.details.flaw', value: '贪杯' }]); await settle(page, 1200)
  check('⑥ 重读人物后，正在打字的框里草稿还在', await box('bond').inputValue() === '草稿还没存', J(await box('bond').inputValue()))
  check('⑥ 别的框跟着数据更新（缺点 = 贪杯）', await box('flaw').inputValue() === '贪杯', J(await box('flaw').inputValue()))
  await box('bond').blur(); await settle(page, 1200)
  check('⑥ 离开后草稿存进羁绊', await detail('bond') === '草稿还没存', J(await detail('bond')))

  // ⑦ 传记：普通文字框，没有任何提示；没改动不写，改了按段落写回
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: '<p>你好</p>' }]); await settle(page, 800)
  check('⑦ 传记框里是普通文字', await box('biography').inputValue() === '你好', J(await box('biography').inputValue()))
  check('⑦ 没有任何提示文字', await page.getByTestId('ps-bio-biography').locator('.ps-text-hint').count() === 0)
  await box('biography').fill('你好呀\n\n第二段'); await box('appearance').focus(); await settle(page, 1200)
  check('⑦ 普通文字写回成段落', await detail('biography.value') === '<p>你好呀</p><p>第二段</p>', J(await detail('biography.value')))
  const rich = '<h2>出身</h2><p>生于<strong>北境</strong>。</p>'
  await editRaw('x', [{ kind: 'set', path: 'system.details.biography.value', value: rich }]); await settle(page, 800)
  const src = await box('biography').inputValue()
  check('⑦ 带格式的传记：框里也是普通文字（看不到格式代码），也没有提示', !/</.test(src) && /出身/.test(src) && /北境/.test(src) && !/纯文字|带格式/.test(await page.getByTestId('ps-bio-biography').innerText()), J(src))
  await box('biography').focus(); await box('appearance').focus(); await settle(page, 1200)
  check('⑦ 点进去又离开、没改动：不写，原来的格式还在', await detail('biography.value') === rich, J(await detail('biography.value')))
  await box('biography').fill('出身\n\n生于南岛。'); await box('appearance').focus(); await settle(page, 1200)
  check('⑦ 改了再离开：按纯文字段落写回', await detail('biography.value') === '<p>出身</p><p>生于南岛。</p>', J(await detail('biography.value')))
  await page.screenshot({ path: `${shots}/5-final.png`, fullPage: true })

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 背景页重做')
