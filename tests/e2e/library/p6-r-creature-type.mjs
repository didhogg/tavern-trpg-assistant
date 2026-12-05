import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find(row => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-creature-type'), {
  ...options, viewport: { width: 1480, height: 1040 },
})
const page = await ctx.newPage()
page.setDefaultTimeout(18_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const origins = page.getByTestId('origins-dialog')
const traits = page.getByTestId('traits-dialog')
const state = traits.getByTestId('traits-type-state')
const subtype = traits.getByTestId('traits-subtype')
const close = () => page.locator('.trpg-modal__close').last().click()
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const data = () => page.evaluate(p => eval(p)._s.get('person').sheet.traits.type, pinia)
const boot = async () => {
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
}
const openTraits = async () => {
  await page.getByTestId('ps-traits-edit').click()
  await state.waitFor()
}

async function race(search, match, answerOptions = {}) {
  await page.getByTestId('ip-search').fill(search)
  await page.getByTestId('ip-row').filter({ hasText: match }).first().click()
  await page.getByTestId('ip-add').click()
  const steps = await answerImport(page, answerOptions)
  assert.ok(steps.some(step => step.done), JSON.stringify(steps))
  if (await origins.isVisible()) await close()
  const reveal = page.getByTestId('ps-reveal-origins')
  if (await reveal.isVisible() && await reveal.getAttribute('aria-expanded') === 'false') await reveal.click()
  await page.getByTestId('ps-unit-race').getByText(new RegExp(search)).first().waitFor()
}

async function addMimic() {
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '从库里加…' }).click()
  await page.getByTestId('tp-search').fill('拟身怪')
  await page.getByTestId('tp-row').filter({ has: page.locator('.lib-name', { hasText: /^拟身怪$/ }) }).first().click()
  await page.getByTestId('tp-add').click()
  await page.getByTestId('tp-added').waitFor()
  await close()
  await page.getByTestId('pp-row').getByRole('button', { name: /^拟身怪(?:\s+\d+)?$/ }).click()
  await openTraits()
}

try {
  page.on('pageerror', err => console.error(err.message))
  page.on('console', msg => { if (msg.type() === 'error' && /特征/.test(msg.text())) console.error(msg.text()) })
  await page.goto(url)
  await boot()
  await page.evaluate(async p => {
    const c = eval(p)._s.get('campaign')
    await c.startWith(s => s.backend.starter.startCampaign({ ...c.owner, ruleId: 'dnd5e2014', name: '生物子类型回归', codeSet: 'cn' }))
  }, pinia)
  await nav().click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-origins-edit').click()
  await origins.getByTestId('ps-build-pick-race').click()
  await race('人类', /人类\s*\(变体\).*PHB/, { prefer: { 专长: ['八面玲珑之恩惠'] } })
  await openTraits()
  assert.match(await state.innerText(), /类人（人类）/)
  const human = await data()
  await traits.getByTestId('traits-type-select').click()
  await page.getByRole('option', { name: /妖精|精类/ }).first().click()
  await page.waitForFunction(p => eval(p)._s.get('person').sheet?.traits?.type?.value === 'fey', pinia)
  await subtype.click()
  const available = await page.getByRole('option').allInnerTexts()
  assert.ok(available.includes('人马') && !available.includes('人类'), JSON.stringify(available))
  assert.equal((await data()).subtype, '')
  await page.getByRole('option', { name: '人马', exact: true }).click()
  await state.getByText(/人马/).waitFor()
  assert.equal((await data()).target.itemId, human.target.itemId)
  assert.equal((await data()).subtype, '人马')
  const shots = `${process.cwd()}/work/p6-ui/shots-creature-type-${engine}`
  await mkdir(shots, { recursive: true })
  await traits.getByTestId('traits-type').screenshot({ path: `${shots}/01-手动切换.png` })
  await traits.getByTestId('traits-type-reset').click()
  await state.getByText(/类人（人类）/).waitFor()
  assert.equal((await data()).target.itemId, human.target.itemId)
  assert.equal((await data()).subtype, human.subtype)
  await close()

  await page.getByTestId('ps-origins-edit').click()
  await origins.getByTestId('ps-build-race').getByRole('button', { name: /更多操作/ }).click()
  await page.getByRole('menuitem', { name: /更换该种族/ }).click()
  await race('矮人', /山地.*PHB/)
  await openTraits()
  assert.match(await state.innerText(), /类人（矮人）/)
  assert.notEqual((await data()).target.itemId, human.target.itemId)
  await subtype.click()
  const dwarf = await page.getByRole('option').allInnerTexts()
  assert.ok(dwarf.includes('矮人') && !dwarf.includes('人马'), JSON.stringify(dwarf))
  await page.keyboard.press('Escape')
  await traits.getByTestId('traits-type').screenshot({ path: `${shots}/02-换种族.png` })
  await close()
  await page.getByTestId('ps-back').click()
  await page.getByTestId('pp-tab-npc').click()
  await addMimic()
  const imported = await data()
  assert.match(await state.innerText(), /怪兽（变形生物）/)
  await close()
  const reveal = page.getByTestId('ps-reveal-traits')
  if (await reveal.isVisible()) await reveal.click()
  assert.match(await page.getByTestId('ps-unit-traits').innerText(), /变形生物/)

  // 旧存档可能带 @ 标签，也没有原值记录。重新走实际写入及读数路径。
  await page.evaluate(async p => {
    const person = eval(p)._s.get('person')
    await person.edit('测试旧存档的模板类型', [
      { kind: 'set', path: 'flags.tavern-trpg.creatureTypeSource', remove: true },
      { kind: 'set', path: 'system.details.type.subtype', value: '@shapechanger' },
    ])
  }, pinia)
  await openTraits()
  assert.equal((await data()).subtype, '@shapechanger')
  assert.match(await state.innerText(), /怪兽（变形生物）/)
  await traits.getByTestId('traits-type-select').click()
  await page.getByRole('option', { name: /邪魔|魔族/ }).first().click()
  await page.waitForFunction(p => eval(p)._s.get('person').sheet?.traits?.type?.value === 'fiend', pinia)
  await subtype.click()
  const fiendOptions = await page.getByRole('option').allInnerTexts()
  assert.ok(fiendOptions.some(name => /恶魔|魔鬼/.test(name)) && !fiendOptions.includes('人类'), JSON.stringify(fiendOptions))
  await page.getByRole('option', { name: '自定义…', exact: true }).click()
  await traits.getByTestId('traits-subtype-custom').fill('测试子类型')
  await traits.getByRole('button', { name: '应用', exact: true }).click()
  await state.getByText(/测试子类型/).waitFor()
  await subtype.click()
  await page.getByRole('option', { name: '无子类型', exact: true }).click()
  await page.waitForFunction(p => eval(p)._s.get('person').sheet?.traits?.type?.subtype === '', pinia)
  await traits.getByTestId('traits-type').screenshot({ path: `${shots}/03-模板用回原值.png` })
  await traits.getByTestId('traits-type-reset').click()
  await state.getByText(/怪兽（变形生物）/).waitFor()
  assert.equal((await data()).value, imported.value)
  assert.equal((await data()).subtype, imported.subtype)
  await close()

  // 直接从另外两个名单导入同一模板，也走同一个特征抽屉。
  for (const tab of ['party', 'enemy']) {
    await page.getByTestId('ps-back').click()
    await page.getByTestId(`pp-tab-${tab}`).click()
    await addMimic()
    assert.match(await state.innerText(), /怪兽（变形生物）/)
    assert.equal(await subtype.isEnabled(), true)
    await close()
  }
  console.log('PASS 子类型中文、父类型筛选、手填与清空、种族和旧模板恢复、三个名单入口')
} finally {
  await ctx.close()
  server.close()
}
