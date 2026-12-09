import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `work/p6-ui/shots-rest-${engine}`
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const context = await browser.launchPersistentContext(freshFromBase(engine, 'p6-r-rest'), { ...options, viewport: { width: 1280, height: 900 } })
const page = await context.newPage()
page.setDefaultTimeout(24000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const call = code => page.evaluate(`(async () => {
  const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign')
  const be = p._s.get('app').svc().backend
  return (${code})
})()`)
const snapshot = () => call(`(async () => {
  const saved = await be.kernelSave.read(camp.owner.ownerKey)
  const doc = saved.actors.find(r => r.id === person.id).doc
  return { revision:saved.revision, undo:saved.undo.length, hp:doc.system.attributes.hp.value, temp:doc.system.attributes.hp.temp,
    pact:doc.system.spells.pact.value, spells:doc.system.spells.spell1.value, uses:Object.fromEntries(doc.items.filter(i => i.name.startsWith('测试')).map(i => [i.name,i.system.uses.spent])),
    dice:Object.fromEntries(doc.items.filter(i => i.type==='class').map(i=>[i._id,i.system.hd.spent])),
    prepared:Object.fromEntries(doc.items.filter(i => i.type==='spell').map(i=>[i._id,i.system.prepared])),
    effects:doc.effects.filter(e => e.name.startsWith('测试')).map(e => e.name) }
})()`)
const close = async () => {
  const btn = page.locator('.trpg-modal__close').last()
  if (await btn.count()) await btn.click()
}
async function addClass(name, multiclass) {
  const beforeClasses = await call(`person.sheet.items.filter(i => i.type === 'class').length`)
  await page.getByTestId('ps-origins-edit').click()
  await page.getByTestId(multiclass ? 'ps-build-multiclass' : 'ps-build-add-class').click()
  await page.getByTestId('ip-search').fill(name)
  await page.getByTestId('ip-row').filter({ hasText: name }).filter({ hasText: 'PHB' }).filter({ hasNotText: 'XPHB' }).first().click()
  await page.getByTestId('ip-add').click()
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-testid=import-ask], [data-testid=class-prep-level], [data-testid=ip-title]').first().waitFor()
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
const confirmed = page.getByTestId('rest-confirm')
const hp = page.getByTestId('rest-hp')
async function ready(kind) {
  const drawer = page.getByTestId(`rest-${kind}`)
  await drawer.waitFor()
  await drawer.locator('.pf-body[aria-busy="false"]').waitFor()
  const message = await drawer.locator('[role=alert]').allTextContents()
  assert.deepEqual(message, [])
}

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await call(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    const r = await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '休息验证', codeSet: 'cn' })); return r.finished })()`)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-head').waitFor()
  await addClass('德鲁伊', false)
  await addClass('魔契师', true)
  const classes = await call(`person.sheet.items.filter(i => i.type === 'class').map(i => [i.system.identifier,i.id])`)
  assert.equal(classes.length, 2, JSON.stringify(classes))
  const druid = classes.find(([id]) => id === 'druid')[1]
  const warlock = classes.find(([id]) => id === 'warlock')[1]
  const fixture = await call(`person.create('添加休息测试资源', [
    { name: '测试休息充能', type: 'feat', system: { uses: { max: '12', spent: 10, recovery: [{ period: 'sr', type: 'formula', formula: '1d4+1' }] } } },
    { name: '测试黎明充能', type: 'feat', system: { uses: { max: '5', spent: 4, recovery: [{ period: 'dawn', type: 'recoverAll' }] } } },
    { name: '测试黄昏充能', type: 'feat', system: { uses: { max: '5', spent: 4, recovery: [{ period: 'dusk', type: 'recoverAll' }] } } }
  ])`)
  assert.ok(fixture)
  assert.ok(await call(`person.edit('准备休息样本', [
    {kind:'set',path:'system.attributes.hp.value',value:2},
    {kind:'set',path:'system.attributes.hp.temp',value:3},
    {kind:'set',path:'system.spells.pact.value',value:0},
    {kind:'set',path:'system.spells.spell1.value',value:0},
    {kind:'effectCreate',data:{name:'测试计时效果',duration:{value:1,units:'seconds'}}},
    {kind:'effectCreate',data:{name:'测试休息到期',duration:{expiry:'longRest'}}}
  ],true)`))
  const before = await snapshot()
  await page.getByTestId('ps-short-rest').click()
  await ready('short')
  const short = page.getByTestId('rest-short')
  assert.match(await hp.innerText(), /2 → \d+/)
  await short.getByTestId('rest-dice-limit').fill('1')
  await short.getByRole('button', { name: '先用', exact: true }).last().click()
  await ready('short')
  const first = short.getByTestId('rest-life-rolls')
  await first.getByText(/魔契师 d8/).waitFor()
  const charge = short.locator('.rest-row').filter({ hasText: '测试休息充能' })
  await charge.getByRole('checkbox').uncheck()
  await charge.getByText('保留原值').waitFor()
  await short.getByTestId('rest-reroll').click()
  await ready('short')
  assert.deepEqual(await snapshot(), before)
  await call(`p._s.get('toast').toasts.map(t => t.id).forEach(id => p._s.get('toast').dismiss(id))`)
  await short.locator('.pf-body').evaluate(el => { el.scrollTop = 0 })
  await page.screenshot({ path: `${shots}/01-short.png` })
  const shortFill = short.getByTestId('rest-short-autofill').locator('input[type=checkbox]')
  assert.equal(await shortFill.isChecked(), false, '短休自动填入默认不勾选')
  await shortFill.check()
  await short.getByRole('button', { name: '取消', exact: true }).click()
  assert.deepEqual(await snapshot(), before)
  await page.getByTestId('ps-short-rest').click()
  await ready('short')
  assert.equal(await short.getByTestId('rest-short-autofill').locator('input[type=checkbox]').isChecked(), true, '短休勾选应持久记住')
  await page.evaluate(() => { document.getElementById('send_textarea').value = '休息前草稿' })
  await short.getByTestId('rest-dice-limit').fill('1')
  await short.getByRole('button', { name: '先用', exact: true }).last().click()
  await ready('short')
  const previewHp = Number((await hp.innerText()).match(/→ (\d+)/)[1])
  await confirmed.click()
  await short.waitFor({ state: 'hidden' })
  const shortDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.ok(shortDraft.startsWith('休息前草稿\n<!-- [掷骰] ') && /短休汇总/.test(shortDraft) && /生命/.test(shortDraft), shortDraft)
  const afterShort = await snapshot()
  assert.equal(afterShort.hp, previewHp)
  assert.equal(afterShort.dice[druid], before.dice[druid])
  assert.equal(afterShort.dice[warlock], before.dice[warlock] + 1)
  assert.equal(afterShort.pact, 1)
  assert.equal(afterShort.temp, before.temp)
  assert.deepEqual(afterShort.effects, before.effects)
  assert.ok(afterShort.uses['测试休息充能'] < before.uses['测试休息充能'])
  assert.equal(afterShort.undo, before.undo + 1)
  await page.getByTestId('ps-undo').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.system.attributes.hp.value === ${before.hp}`)
  assert.deepEqual((await snapshot()).dice, before.dice)
  assert.deepEqual((await snapshot()).uses, before.uses)
  await page.getByTestId('ps-redo').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet.system.attributes.hp.value === ${afterShort.hp}`)
  assert.deepEqual((await snapshot()).dice, afterShort.dice)
  assert.deepEqual((await snapshot()).uses, afterShort.uses)

  await page.getByTestId('ps-long-rest').click()
  await ready('long')
  const long = page.getByTestId('rest-long')
  assert.equal(await long.getByTestId('rest-long-autofill').locator('input[type=checkbox]').isChecked(), false, '长休自动填入与短休互相独立')
  const caster = (await call(`(await person.beginRest('long')).options.casters`)).find(c => c.id === druid)
  assert.ok(caster, '导入的德鲁伊要有可准备法术')
  const nextSpell = caster.spells.find(s => !s.prepared && !s.always)
  assert.ok(nextSpell)
  await long.locator('summary').filter({ hasText: '重新准备法术' }).click()
  await long.locator('summary').filter({ hasText: '德鲁伊' }).click()
  await long.locator(`[data-rest-spell=${JSON.stringify(nextSpell.id)}] input`).check()
  await ready('long')
  assert.deepEqual((await snapshot()).prepared, afterShort.prepared)
  await long.locator('summary').filter({ hasText: '重新准备法术' }).click()
  await long.locator('summary').filter({ hasText: '本次时间' }).click()
  await long.getByRole('checkbox', { name: '黎明', exact: true }).check()
  await long.getByText('测试黎明充能').waitFor()
  assert.equal(await long.getByText('测试黄昏充能').count(), 0)
  await long.getByRole('checkbox', { name: '临时生命', exact: true }).uncheck()
  await long.getByText('保留原值').waitFor()
  await long.locator('summary').filter({ hasText: '将结束的效果' }).click()
  await long.getByRole('checkbox', { name: '测试休息到期' }).waitFor()
  assert.equal(await long.getByText('测试计时效果').count(), 0)
  await ready('long')
  await call(`p._s.get('toast').toasts.map(t => t.id).forEach(id => p._s.get('toast').dismiss(id))`)
  await page.setViewportSize({ width: 390, height: 760 })
  await page.screenshot({ path: `${shots}/02-long-narrow.png` })
  assert.ok(await long.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
  assert.ok(await confirmed.isVisible())
  await confirmed.click()
  await long.waitFor({ state: 'hidden' })
  const afterLong = await snapshot()
  assert.ok(afterLong.effects.includes('测试计时效果'))
  assert.ok(!afterLong.effects.includes('测试休息到期'))
  assert.notEqual(afterLong.prepared[nextSpell.id], afterShort.prepared[nextSpell.id])
  assert.equal(afterLong.temp, before.temp)
  assert.equal(afterLong.uses['测试黎明充能'], 0)
  assert.equal(afterLong.uses['测试黄昏充能'], before.uses['测试黄昏充能'])
  assert.equal(afterLong.dice[druid] + afterLong.dice[warlock], Math.max(0, afterShort.dice[druid] + afterShort.dice[warlock] - 1))

  // 满状态、且即使没有待充能时点物品：仍常驻显示黎明/黄昏/换日（默认全不勾选），且确认按钮可点并记入骰盘历史
  const fullCheck = await call(`person.edit('清理测试充能', [
    ...person.sheet.items.filter(i => i.name.startsWith('测试')).map(i => ({ kind: 'itemDelete', itemId: i.id })),
    ...person.sheet.items.filter(i => i.type === 'class').map(i => ({ kind: 'item', itemId: i.id, path: 'system.hd.spent', value: 0 })),
    { kind: 'set', path: 'system.attributes.hp.temp', value: 0 },
  ])`)
  assert.ok(fullCheck)
  const beforeFullRest = await snapshot()
  await page.getByTestId('ps-long-rest').click()
  await ready('long')
  await long.getByText('当前生命与资源已满').waitFor()
  await long.locator('summary').filter({ hasText: '本次时间' }).click()
  for (const label of ['黎明', '黄昏', '换日']) {
    const box = long.getByRole('checkbox', { name: label, exact: true })
    await box.waitFor()
    assert.equal(await box.isChecked(), false, `${label} 默认不应勾选`)
  }
  await long.getByRole('checkbox', { name: '黄昏', exact: true }).check()
  await long.getByTestId('rest-long-autofill').locator('input[type=checkbox]').check()
  await ready('long')
  await call(`p._s.get('toast').toasts.map(t => t.id).forEach(id => p._s.get('toast').dismiss(id))`)
  await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=rest-confirm]').disabled`)
  await page.evaluate(() => { document.getElementById('send_textarea').value = '' })
  await page.screenshot({ path: `${shots}/03-long-full-timing.png` })
  await confirmed.click()
  await long.waitFor({ state: 'hidden' })
  const longDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.ok(/^<!-- \[掷骰\] /.test(longDraft) && /长休汇总/.test(longDraft) && /黄昏/.test(longDraft), longDraft)
  await page.getByTestId('ps-long-rest').click()
  await ready('long')
  assert.equal(await long.getByTestId('rest-long-autofill').locator('input[type=checkbox]').isChecked(), true, '长休勾选应持久记住')
  await long.getByRole('button', { name: '取消', exact: true }).click()
  await long.waitFor({ state: 'hidden' })
  const afterFullRest = await snapshot()
  assert.equal(afterFullRest.revision, beforeFullRest.revision, '无变动确认休息不写空存档')
  assert.equal(afterFullRest.undo, beforeFullRest.undo, '无变动确认休息不增撤销栈')
  const restHist = await call(`p._s.get('dice').history[0]`)
  assert.equal(restHist.source, 'rest')
  assert.match(restHist.line, /黄昏/)
  console.log('PASS 自动掷生命骰与充能、同骰型只扣所选职业、重掷与取消不写、一次确认与撤销重做、黎明独立触发、仅结算休息到期效果、保留临时生命、重新准备法术、窄屏、常驻时点与无变动确认')
} finally {
  await context.close()
  server.close()
}
