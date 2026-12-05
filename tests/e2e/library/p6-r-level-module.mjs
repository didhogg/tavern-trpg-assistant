import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'
import { start } from '../../../tools/p6-ref/scenarios/levelup-druid.mjs'

const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, engine, launch] = engines.find(row => row[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const context = await engine.launchPersistentContext(freshFromBase(engineName, 'p6-r-level-module'), {
  ...launch, viewport: { width: 1440, height: 1000 },
})
const page = await context.newPage()
page.setDefaultTimeout(20_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const data = () => page.evaluate(p => {
  const s = eval(p)._s.get('person').sheet
  return { level: s.system.details.level, cr: s.system.details.cr, xp: s.system.details.xp.value, prof: s.system.attributes.prof }
}, pinia)
const waitForLevel = value => page.waitForFunction(([p, n]) => eval(p)._s.get('person').sheet?.system.details.level === n, [pinia, value])
const waitForCr = value => page.waitForFunction(([p, n]) => eval(p)._s.get('person').sheet?.system.details.cr === n, [pinia, value])
const close = () => page.locator('.trpg-modal__close').last().click()
const level = page.getByTestId('ps-level')
const drawer = page.getByTestId('level-dialog')
const editLevel = () => level.getByRole('button', { name: '编辑等级与经验' }).click()
const upload = (term, match) => async () => {
  await page.getByTestId('ip-search').fill(term)
  await page.getByTestId('ip-row').filter({ hasText: match }).first().click()
  await page.getByTestId('ip-add').click()
}
const shotFolder = `${process.cwd()}/work/p6-ui/shots-level-module-${engineName}`
const shot = (name, locator) => locator.screenshot({ path: `${shotFolder}/${name}.png` })

try {
  await mkdir(shotFolder, { recursive: true })
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await page.evaluate(async p => {
    const c = eval(p)._s.get('campaign')
    await c.startWith(s => s.backend.starter.startCampaign({ ...c.owner, ruleId: 'dnd5e2014', name: '等级模块回归', codeSet: 'cn' }))
  }, pinia)
  await nav().click()
  await start({ page, pinia, settle: ms => page.waitForTimeout(ms) })
  assert.match(await level.innerText(), /距 2 级还差 300 XP/)
  await editLevel()
  assert.match(await drawer.innerText(), /总等级\s*1[\s\S]*熟练加值\s*\+2[\s\S]*德鲁伊/)
  await shot('01-等级与经验', drawer)
  await drawer.getByRole('button', { name: '看已获成长' }).click()
  await page.getByTestId('class-growth').getByTestId('level-group-1').waitFor()
  await page.keyboard.press('Escape')
  await drawer.waitFor()
  await close()
  await level.getByTestId('ps-add-xp').click()
  await page.getByTestId('experience-input').fill('300')
  await page.getByTestId('experience-submit').click()
  await level.getByRole('button', { name: '升级', exact: true }).click()
  await page.getByTestId('ip-search').waitFor()
  assert.equal(await drawer.count(), 0)
  await close()
  assert.equal((await data()).level, 1)
  await editLevel()
  await drawer.getByRole('button', { name: '添加兼职' }).click()
  await upload('战士', /^战士\s*PHB/)()
  await page.getByTestId('import-ask').waitFor()
  const answers = await answerImport(page)
  assert.ok(answers.some(step => step.done), JSON.stringify(answers))
  await waitForLevel(2)
  await drawer.getByTestId('level-class-row').filter({ hasText: '战士' }).waitFor()
  await close()

  await level.getByTestId('ps-add-xp').click()
  await page.getByTestId('experience-input').fill('700')
  await page.getByTestId('experience-submit').click()
  await level.getByRole('button', { name: '升级', exact: true }).click()
  assert.equal(await drawer.getByTestId('level-class-row').count(), 2)
  const xpBeforeUpgrade = (await data()).xp
  await drawer.getByTestId('level-class-row').filter({ hasText: '德鲁伊' }).getByRole('button', { name: '升到 2 级' }).click()
  await upload('月亮', /月亮结社.*PHB/)()
  await page.getByTestId('import-ask').waitFor()
  if (engineName === 'webkit') await page.setViewportSize({ width: 414, height: 640 })
  const upgradeAnswers = await answerImport(page, {
    onStep: async (step) => {
      if (step !== 1) return
      const geometry = await page.getByTestId('import-ask').evaluate(ask => {
        const body = ask.querySelector('.ask-body')
        const title = ask.querySelector('.ask-title').getBoundingClientRect()
        const firstOption = body.querySelector('.ask-row').getBoundingClientRect()
        const footer = ask.querySelector('.ask-foot').getBoundingClientRect()
        const viewport = body.getBoundingClientRect()
        return { titleTop: title.top, firstOptionBottom: firstOption.bottom, footerTop: footer.top, visibleTop: viewport.top, visibleBottom: viewport.bottom }
      })
      await shot('06-升级问答', page.locator('.trpg-modal').last())
      assert.ok(geometry.titleTop >= geometry.visibleTop && geometry.firstOptionBottom <= geometry.visibleBottom,
        `升级题与选项应有可见空间 ${JSON.stringify(geometry)}`)
      assert.ok(geometry.visibleBottom <= geometry.footerTop + 1, '底栏应在问答内容下方')
    },
  })
  if (engineName === 'webkit') await page.setViewportSize({ width: 1440, height: 1000 })
  assert.ok(upgradeAnswers.some(step => step.done), JSON.stringify(upgradeAnswers))
  await waitForLevel(3)
  assert.equal((await data()).xp, xpBeforeUpgrade)
  await drawer.waitFor()
  await close()
  await editLevel()
  await drawer.getByRole('button', { name: '更改德鲁伊等级' }).click()
  await page.getByRole('menuitem', { name: /1 级（-1）/ }).click()
  await page.getByTestId('origins-level-down-list').waitFor()
  await shot('02-降级预览', page.getByTestId('origins-level-down'))
  await page.getByTestId('origins-level-down-ok').click()
  await waitForLevel(2)
  await drawer.waitFor()
  await close()
  // 保留真实职业分配，在窄屏名单检查总等级与逐职业等级同时存在。
  if (engineName === 'webkit') await page.setViewportSize({ width: 414, height: 850 })
  await page.getByTestId('ps-back').click()
  const teamMember = page.getByTestId('pp-row').first()
  await teamMember.getByText('2 级', { exact: true }).waitFor()
  assert.match(await teamMember.getByTestId('pp-facts').innerText(), /德鲁伊 1 级[\s\S]*战士 1 级/)
  await shot('03-队伍总等级', teamMember)
  await teamMember.getByRole('button', { name: /^新人物\s+\d+$/ }).press('Enter')
  await level.waitFor()
  await page.getByTestId('ps-back').click()
  await page.getByTestId('pp-tab-npc').click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '从库里加…' }).click()
  await page.getByTestId('tp-search').fill('地精')
  await page.getByTestId('tp-row').filter({ has: page.locator('.lib-name', { hasText: /^地精$/ }) }).first().click()
  await page.getByTestId('tp-add').click()
  await page.getByTestId('tp-added').waitFor()
  await close()
  const goblin = page.getByTestId('pp-row').filter({ hasText: '地精' }).first()
  await goblin.getByText('CR 1/4', { exact: true }).waitFor()
  await shot('04-NPC挑战等级', goblin)
  await goblin.getByRole('button', { name: '地精', exact: true }).click()
  const challenge = page.getByTestId('challenge-dialog')
  const select = challenge.getByTestId('challenge-select')
  const preview = challenge.getByTestId('challenge-preview')
  async function pickCr(name, xp) {
    await select.click()
    await page.getByRole('option', { name, exact: true }).click()
    await preview.getByText(xp, { exact: true }).first().waitFor()
  }
  await level.getByRole('button', { name: '改挑战等级' }).click()
  await pickCr('5', '1,800 XP')
  assert.match(await preview.innerText(), /\+3/)
  assert.equal((await data()).cr, 0.25)
  await shot('05-挑战等级预览', challenge)
  await challenge.getByRole('button', { name: '取消' }).click()
  assert.equal((await data()).cr, 0.25)
  await level.getByRole('button', { name: '改挑战等级' }).click()
  await pickCr('0', '10 XP')
  await challenge.getByTestId('challenge-save').click()
  await waitForCr(0)
  await challenge.waitFor({ state: 'hidden' })
  await page.getByTestId('ps-back').click()
  await goblin.getByText('CR 0', { exact: true }).waitFor()
  await goblin.click()
  await level.getByRole('button', { name: '改挑战等级' }).click()
  await pickCr('未设置', '—')
  await challenge.getByTestId('challenge-save').click()
  await waitForCr(null)
  await challenge.waitFor({ state: 'hidden' })
  await page.getByTestId('ps-back').click()
  await goblin.getByText('CR —', { exact: true }).waitFor()
  console.log('PASS 等级抽屉、兼职、已获成长、多职业升级、降级预览、名单、CR 预览／取消／保存、CR 0 与缺值')
} finally {
  await context.close()
  server.close()
}
