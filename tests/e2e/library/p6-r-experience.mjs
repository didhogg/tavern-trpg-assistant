import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { start } from '../../../tools/p6-ref/scenarios/levelup-druid.mjs'

const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, engine, launch] = engines.find(row => row[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const context = await engine.launchPersistentContext(freshFromBase(engineName, 'p6-r-experience'), {
  ...launch, viewport: { width: 1440, height: 1000 },
})
const page = await context.newPage()
page.setDefaultTimeout(18_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const dialog = page.getByTestId('experience-dialog')
const input = dialog.getByTestId('experience-input')
const submit = dialog.getByTestId('experience-submit')
const preview = dialog.getByTestId('experience-preview')
const level = page.getByTestId('ps-level')
const xpIs = value => page.waitForFunction(([p, xp]) => eval(p)._s.get('person').sheet?.system.details.xp.value === xp, [pinia, value])
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const boot = async () => {
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
}

try {
  await page.goto(url)
  await boot()
  await page.evaluate(async p => {
    const camp = eval(p)._s.get('campaign')
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '经验奖励回归', codeSet: 'cn' }))
  }, pinia)
  await nav().click()
  const actorId = await start({ page, pinia, settle: ms => page.waitForTimeout(ms) })
  await xpIs(0)
  await level.getByRole('button', { name: '编辑等级与经验', exact: true }).click()
  await dialog.getByRole('button', { name: '更正经验', exact: true }).click()
  await input.fill('280')
  await submit.click()
  await xpIs(280)
  await page.locator('.trpg-modal__close').last().click()
  await dialog.waitFor({ state: 'hidden' })

  await level.getByTestId('ps-add-xp').click()
  await input.fill('-40')
  assert.equal(await submit.isDisabled(), true)
  await input.fill('2.5')
  assert.equal(await submit.isDisabled(), true)
  await input.fill('40')
  assert.match(await preview.innerText(), /当前\s*280 XP[\s\S]*加入后\s*320 XP/)
  assert.match(await dialog.innerText(), /已达到下一级门槛，多出 20 XP/)
  const shots = `${process.cwd()}/work/p6-ui/shots-experience-${engineName}`
  await mkdir(shots, { recursive: true })
  if (engineName === 'webkit') await page.setViewportSize({ width: 420, height: 846 })
  await dialog.screenshot({ path: `${shots}/01-经验预览.png` })
  if (engineName === 'webkit') await page.setViewportSize({ width: 1440, height: 1000 })
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  await xpIs(280)
  await level.getByTestId('ps-add-xp').click()
  await input.fill('40')
  await input.press('Enter')
  await dialog.waitFor({ state: 'hidden' })
  await xpIs(320)
  await level.getByRole('button', { name: '升级', exact: true }).waitFor()
  assert.equal(await page.evaluate(p => eval(p)._s.get('person').sheet.system.details.level, pinia), 1)
  const toast = page.locator('.trpg-toast').filter({ hasText: '已加 40 XP' })
  await toast.getByRole('button', { name: '撤销', exact: true }).click()
  await xpIs(280)
  assert.equal(await level.getByRole('button', { name: '升级', exact: true }).count(), 0)

  await level.getByRole('button', { name: '编辑等级与经验', exact: true }).click()
  await input.fill('50')
  await submit.click()
  await xpIs(330)
  await page.evaluate(async p => { if (!await eval(p)._s.get('campaign').save()) throw Error('存档失败') }, pinia)
  await page.reload()
  await boot()
  await nav().click()
  await page.getByTestId('pp-row').first().click()
  await xpIs(330)
  assert.equal(await page.evaluate(p => eval(p)._s.get('person').id, pinia), actorId)
  console.log('PASS 页头和等级抽屉加经验，预览、取消、无效输入、升级提醒、撤销、存档读回')
} finally {
  await context.close()
  server.close()
}
