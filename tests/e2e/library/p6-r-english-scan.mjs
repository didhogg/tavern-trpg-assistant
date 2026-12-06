// P6-R 职业流程里的英文：扫描工具（不是测试，不判通过 / 失败；交接文档 P6-R_职业流程英文_执行交接.md 的第 1 步用它）。
//   对每个「职业 × 目标等级」新建一个空白人物、按默认答完作者的导入问答，把每一题和最后「确认清单」整页文字里带英文的行收下来，
//   起始装备的下拉也一项项读（有没有汉字、同名条数）。结果写 work/p6-english-scan/<TAG>.json，并在屏幕上按「英文句子 → 出现位置」汇总。
//   用法（工作目录 = 仓库根，一次一个，别并行；套 perl alarm 590）：
//     SKIP_BUILD=1 CLASSES=战士,牧师 LV=5 TAG=a perl -e 'alarm 590; exec @ARGV' node tests/e2e/library/p6-r-english-scan.mjs
//   CLASSES = 职业中文名（逗号分隔，按库里的 PHB 版本选）；LV = 目标等级（默认 1）；TAG = 输出文件名；ENGINE=webkit 换内核。
//   只扫 2014 战役（2024 规则战役现在建不了）；本机夹具装不上自制包，自制包里的英文这里扫不到。
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { settle } from '../helpers.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const classes = (process.env.CLASSES ?? '战士').split(',')
const level = process.env.LV ?? '1'
const tag = process.env.TAG ?? 'scan'
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const killer = setTimeout(() => { console.error('超时 9 分钟'); process.exit(2) }, 9 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-english-scan'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(60_000)
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
const hasCjk = (s) => /[一-鿿]/.test(s)
/** 带英文的行：一行里出现 3 个以上连续英文字母；单个字母（方案 a b c 的标记）不算。 */
const englishLines = (text) => text.split('\n').map((l) => l.trim()).filter((l) => /[A-Za-z]{3,}/.test(l))
const found = new Map() // 英文行 → 出现位置
const note = (line, where) => found.set(line, [...(found.get(line) ?? []), where])
const out = { level, classes: {} }
const ask = () => page.getByTestId('import-ask')
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    const ps = eval(P); const camp = ps._s.get('campaign')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '英文扫描', codeSet: 'cn' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 600)
  for (const cls of classes) {
    if (await page.getByTestId('ps-head').isVisible()) { await page.locator('.trpg-modal__close').first().click({ timeout: 2000 }).catch(() => {}); await page.getByTestId('ps-back').click(); await settle(page, 600) }
    await page.getByRole('button', { name: '新建' }).click(); await settle(page, 250)
    await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
    await page.getByTestId('ps-head').waitFor(); await settle(page, 800)
    await page.getByTestId('ps-name-edit').click(); await page.getByTestId('ps-name-input').fill(`扫${cls}`); await page.getByTestId('ps-name-input').press('Enter'); await settle(page, 1500)
    const dlg = page.getByTestId('origins-dialog')
    await page.getByTestId('ps-origins-edit').click(); await dlg.waitFor(); await settle(page, 400)
    await dlg.getByTestId('ps-build-add-class').click()
    await page.getByTestId('ip-search').waitFor(); await page.getByTestId('ip-search').fill(cls); await settle(page, 500)
    await page.getByTestId('ip-row').filter({ hasText: cls }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click(); await settle(page, 500)
    await page.getByTestId('ip-add').click()
    await page.getByTestId('class-prep-level').waitFor(); await page.getByTestId(`prep-level-${level}`).click(); await page.getByTestId('prep-level-next').click(); await settle(page, 1200)
    if (await page.getByTestId('ip-title').count()) { await page.getByTestId('ip-row').first().click(); await settle(page, 400); await page.getByTestId('ip-add').click(); await settle(page, 900) }
    await ask().waitFor()
    const rec = { steps: [], dropdowns: [] }
    const read = async (title) => {
      const lines = englishLines(await ask().innerText())
      rec.steps.push({ title, english: lines })
      // 页面顶部的「已答 n 题」摘要会重复前面已答的题，只记第一次出现的位置
      for (const l of lines) if (!(found.get(l) ?? []).length) note(l, `${cls} ${level} 级 · ${title}`)
    }
    await answerImport(page, {
      onReady: () => read('确认清单'),
      onStep: async (n, title) => {
        await read(title)
        if (!(await page.locator('.ask-equip').count())) return
        const choices = page.locator('.ask-equip .ask-equip-choice')
        for (let i = 0; i < await choices.count(); i++) {
          const radio = choices.nth(i).locator('input[type=radio]')
          if (await radio.count()) await radio.check()
          const boxes = choices.nth(i).locator('button[role=combobox]')
          for (let j = 0; j < await boxes.count(); j++) {
            await boxes.nth(j).click()
            const labels = await page.locator('.trpg-select-content [role=option]').allInnerTexts()
            const base = labels.map((l) => l.replace(/（[^）]*）$/, ''))
            rec.dropdowns.push({ slot: await boxes.nth(j).innerText(), count: labels.length, noChinese: labels.filter((l) => !hasCjk(l)), sameName: [...new Set(base.filter((b, k) => base.indexOf(b) !== k))] })
            for (const l of labels.filter((x) => !hasCjk(x))) note(l, `${cls} ${level} 级 · 起始装备下拉`)
            await page.keyboard.press('Escape'); await settle(page, 200)
          }
        }
        // 还原：每组选回第一个方案，答题助手才点得到
        const groups = page.locator('.ask-equip .ask-group')
        for (let g = 0; g < await groups.count(); g++) { const r = groups.nth(g).locator('input[type=radio]'); if (await r.count()) await r.first().check() }
      },
    })
    await settle(page, 1500)
    out.classes[cls] = rec
  }
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
out.english = [...found].map(([line, where]) => ({ line, where }))
const dir = `${process.cwd()}/work/p6-english-scan`
await mkdir(dir, { recursive: true })
await writeFile(`${dir}/${tag}.json`, JSON.stringify(out, null, 1))
console.log(`写到 work/p6-english-scan/${tag}.json；共 ${out.english.length} 条不同的英文行`)
for (const { line, where } of out.english) console.log(`${line}  ←  ${where[0]}${where.length > 1 ? `（另 ${where.length - 1} 处）` : ''}`)
