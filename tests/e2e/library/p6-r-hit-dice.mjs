// 生命骰从真实职业 / 怪物库进人物卡，再用实际抽屉比对每一步的存档和读数。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `work/p6-ui/shots-hit-dice-${engine}`
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p6-r-hit-dice'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ps = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; return (${code}) })()`)
const close = async () => {
  const last = page.locator('.trpg-modal__close').last()
  if (await last.count()) await last.click()
}
const modal = page.getByTestId('ps-drawer-hitDice')
const pool = (name) => modal.getByTestId('ps-hit-die-pool').filter({ hasText: name })
const preview = modal.getByTestId('ps-hit-die-preview')
const confirm = modal.getByTestId('ps-hit-die-confirm')

const snapshot = () => ps(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const doc = k.actors.find(a => a.id === person.id).doc
  const spent = Object.fromEntries(doc.items.filter(i => i.type === 'class').map(i => [i._id, i.system.hd.spent]))
  return { hp: doc.system.attributes.hp.value, spent, npcSpent: doc.system.attributes.hd?.spent ?? null, revision: k.revision, undo: k.undo.length }
})()`)
const waitHp = (hp) => page.waitForFunction(`(${pinia})._s.get('person').sheet?.system.attributes.hp.value === ${hp}`)
const setHp = (hp) => ps(`person.edit('测试生命', [{kind: 'set', path: 'system.attributes.hp.value', value: ${hp}}], true)`)

async function addClass(name, multiclass) {
  const beforeClasses = await ps(`person.sheet.items.filter(i => i.type === 'class').length`)
  await page.getByTestId('ps-origins-edit').click()
  await page.getByTestId(multiclass ? 'ps-build-multiclass' : 'ps-build-add-class').click()
  await page.getByTestId('ip-search').fill(name)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click()
  await page.getByTestId('ip-add').click()
  for (let i = 0; i < 3; i++) {
    const ready = page.locator('[data-testid=import-ask], [data-testid=class-prep-level], [data-testid=ip-title]')
    await ready.first().waitFor()
    if (await page.getByTestId('import-ask').isVisible()) break
    if (await page.getByTestId('class-prep-level').isVisible()) {
      await page.getByTestId('prep-level-1').click()
      await page.getByTestId('prep-level-next').click()
      await page.getByTestId('class-prep-level').waitFor({ state: 'hidden' })
    } else {
      await page.getByTestId('ip-row').first().click()
      await page.getByTestId('ip-add').click()
      await page.getByTestId('ip-title').waitFor({ state: 'hidden' })
    }
  }
  await answerImport(page)
  await page.getByTestId('import-ask').waitFor({ state: 'hidden' })
  await close()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet?.items.filter(i => i.type === 'class').length > ${beforeClasses}`)
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ps(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({...camp.owner, ruleId: 'dnd5e2014', name: '生命骰', codeSet: 'cn'}))
    p._s.get('dice').setPoints([5])
  })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByRole('button', { name: '新建' }).click()
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor()
  await addClass('德鲁伊', false)
  await addClass('魔契师', true)
  const classes = await ps(`person.sheet.shown.items.filter(i => person.sheet.items.some(row => row.id === i.id && row.type === 'class')).map(i => ({ name: i.name, id: i.id, die: person.sheet.items.find(row => row.id === i.id).system.hd.denomination }))`)
  const druid = classes.find(row => row.name === '德鲁伊')
  const warlock = classes.find(row => row.name === '魔契师')
  assert.equal(druid?.die, 'd8')
  assert.equal(warlock?.die, 'd8')
  assert.ok(await setHp(1))
  await page.getByTestId('ps-hd').click()
  assert.ok(await pool('德鲁伊').getByRole('button', { name: '德鲁伊生命骰少一颗' }).isEnabled())
  const before = await snapshot()

  await modal.getByTestId('ps-hit-die-autofill').locator('input[type=checkbox]').waitFor()
  assert.equal(await modal.getByTestId('ps-hit-die-autofill').locator('input[type=checkbox]').isChecked(), false, '生命骰自动填入默认不勾选')
  await page.evaluate(() => { document.getElementById('send_textarea').value = '初始草稿' })

  const rollWarlock = pool('魔契师').getByTestId('ps-hit-die-roll')
  await rollWarlock.click()
  await preview.getByText('待应用 · 魔契师 d8').waitFor()
  assert.deepEqual(await snapshot(), before)
  assert.ok(await pool('德鲁伊').getByRole('button', { name: '德鲁伊生命骰少一颗' }).isDisabled())
  await page.screenshot({ path: `${shots}/01-preview.png` })
  await modal.getByRole('button', { name: '取消' }).click()
  assert.deepEqual(await snapshot(), before)
  await rollWarlock.click()
  await confirm.click()
  await preview.waitFor({ state: 'hidden' })
  assert.equal(await page.evaluate(() => document.getElementById('send_textarea').value), '初始草稿', '未勾选时不自动填入酒馆输入框')
  const after = await snapshot()
  assert.ok(after.hp > before.hp)
  assert.equal(after.spent[druid.id], before.spent[druid.id])
  assert.equal(after.spent[warlock.id], before.spent[warlock.id] + 1)
  assert.equal(after.undo, before.undo + 1)
  assert.ok(await rollWarlock.isDisabled())
  console.log('PASS 同为 d8：预览和取消不写，确认只扣魔契师并回血')

  await close()
  await page.getByTestId('ps-undo').click()
  await waitHp(before.hp)
  const undone = await snapshot()
  assert.deepEqual(undone.spent, before.spent)
  await page.getByTestId('ps-redo').click()
  await waitHp(after.hp)
  assert.deepEqual((await snapshot()).spent, after.spent)
  console.log('PASS 一次撤销同时退生命和骰数，重做复用原骰点')

  await page.getByTestId('ps-hd').click()
  await pool('魔契师').getByRole('button', { name: '魔契师生命骰还回一颗' }).click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.items.find(i => i.id === ${JSON.stringify(warlock.id)}).system.hd.spent === 0`)
  await pool('魔契师').getByRole('button', { name: '魔契师生命骰少一颗' }).click()
  await rollWarlock.waitFor()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.items.find(i => i.id === ${JSON.stringify(warlock.id)}).system.hd.spent === 1`)
  assert.equal((await snapshot()).hp, after.hp)
  assert.ok(await rollWarlock.isDisabled())
  console.log('PASS 行上直接加减库存，只改该职业的剩余')

  await pool('德鲁伊').getByTestId('ps-hit-die-roll').click()
  await confirm.waitFor()
  await setHp(before.hp)
  const intervening = await snapshot()
  await confirm.click()
  await modal.getByTestId('ps-hit-die-error').waitFor()
  assert.deepEqual(await snapshot(), intervening)
  console.log('PASS 存档变化后旧预览不可应用')

  await page.setViewportSize({ width: 390, height: 760 })
  await ps(`p._s.get('toast').toasts.map(t => t.id).forEach(id => p._s.get('toast').dismiss(id))`)
  await page.locator('.trpg-toasts__list .trpg-toast').first().waitFor({ state: 'hidden' })
  await pool('德鲁伊').getByTestId('ps-hit-die-roll').click()
  await confirm.waitFor()
  await page.screenshot({ path: `${shots}/02-narrow.png` })
  assert.ok(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  assert.ok(await confirm.evaluate((button) => {
    const clip = button.closest('.trpg-modal').getBoundingClientRect()
    const box = button.getBoundingClientRect()
    return box.top >= clip.top && box.bottom <= clip.bottom
  }))
  await close()
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.getByTestId('ps-back').click()
  assert.ok(await ps(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const lib = await be.kernelSave.libraryOf(camp.owner.ownerKey)
    const { monster } = await h.pickChainEntries(lib, 'barbarian')
    return p._s.get('people').addFromTemplate(monster.ref, '生命骰怪物', 1, 'enemy')
  })()`))
  await page.getByTestId('pp-tab-enemy').click()
  await page.getByTestId('pp-row').locator('.pp-name-open').click()
  await page.getByTestId('ps-hd').waitFor()
  assert.ok(await setHp(1))
  const enemyBefore = await snapshot()
  await page.getByTestId('ps-hd').click()
  const enemyFillBox = modal.getByTestId('ps-hit-die-autofill').locator('input[type=checkbox]')
  await enemyFillBox.check()
  assert.equal(await enemyFillBox.isChecked(), true)
  await close()
  await page.getByTestId('ps-hd').click()
  assert.equal(await modal.getByTestId('ps-hit-die-autofill').locator('input[type=checkbox]').isChecked(), true, '生命骰勾选自动填入应持久记住')
  await page.evaluate(() => { document.getElementById('send_textarea').value = '生命骰前草稿' })
  await pool('本体').getByTestId('ps-hit-die-roll').click()
  await confirm.waitFor()
  assert.deepEqual(await snapshot(), enemyBefore)
  await confirm.click()
  await preview.waitFor({ state: 'hidden' })
  const enemyDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.ok(enemyDraft.startsWith('生命骰前草稿\n<!-- [掷骰] ') && /生命骰/.test(enemyDraft) && /生命/.test(enemyDraft), enemyDraft)
  const enemyAfter = await snapshot()
  assert.ok(enemyAfter.hp > enemyBefore.hp)
  assert.equal(enemyAfter.npcSpent, (enemyBefore.npcSpent ?? 0) + 1)
  console.log('PASS 敌人使用本体骰库，确认前后读回正确')
} finally {
  await ctx.close()
  server.close()
}
