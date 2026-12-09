// P7-2 骰盘扩展回归：SelectField 选中 ✓、先攻改名、自动 DC、列表多选直达群体先攻、群体豁免改 DC + 半伤参考、群体检定半数、对抗（含平局与被动）+ 复制与填入酒馆。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-dice/shots-multi-${engine}`
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-dice-multi'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const ct = p._s.get('check-tray'); const cm = p._s.get('check-multi'); const dice = p._s.get('dice'); return (${code}) })()`)
const setPts = (pts) => ev(`ct.setPoints(${JSON.stringify(pts)})`)
const tray = page.locator('.trpg-dice')
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:dice-window'); localStorage.removeItem('trpg-assistant:dice') })
  await page.locator('.trpg-ball').click()

  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '多人与对抗回归', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey; const lib = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(lib, 'cleric')
    await be.kernel.enter(owner)
    await camp.backendWrite(k => be.people.build(k, { name: '卡尔', items: ['race', 'background', 'class'].map(x => plan[x].ref) }, { category: 'party' }))
    const pool = await h.scoped.query(lib, 'monster')
    const goblin = pool.find(r => String(r.item?.name) === '地精') ?? pool[0]
    await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 1, { category: 'enemy' }))
    await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 1, { category: 'enemy' }))
    return true
  })()`)

  // 1. 人物掷骰：SelectField ✓ 标记 + 先攻改名 + 自动 DC（人物 DC / 对方被动）
  await page.getByTestId('nav-dice').click()
  await tray.waitFor()
  await tray.getByTestId('dice-tab-check').click()
  await tray.getByTestId('check-kind').waitFor()
  await tray.getByTestId('check-kind').click()
  const initOption = page.getByRole('option', { name: '先攻', exact: true })
  await initOption.waitFor()
  assert.equal(await page.getByRole('option', { name: /战斗外/ }).count(), 0, '不应再叫先攻（战斗外）')
  const checkedMark = page.locator('[data-state="checked"] .trpg-select-check svg')
  await checkedMark.waitFor()
  await page.keyboard.press('Escape')

  await tray.getByTestId('check-opts-toggle').click()
  await tray.getByRole('button', { name: '人物 DC', exact: true }).click()
  await tray.getByTestId('autodc-preview').waitFor()
  const spellDcTxt = await tray.getByTestId('autodc-preview').innerText()
  assert.match(spellDcTxt, /DC \d+/, `应自动读取人物 DC：${spellDcTxt}`)
  await shot('01-select-and-autodc')

  await tray.getByRole('button', { name: '对方被动', exact: true }).click()
  await tray.getByTestId('autodc-preview').waitFor()
  const passiveTxt = await tray.getByTestId('autodc-preview').innerText()
  assert.match(passiveTxt, /被动.*DC \d+/, `应自动读取被动 DC：${passiveTxt}`)

  // 2. 人物列表多选栏 -> 群体先攻（顺序重排 + 1条历史 + 复制与填入酒馆）
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByTestId('pp-select').click()
  await page.getByRole('button', { name: '全选这一类', exact: true }).click()
  await page.getByTestId('pp-sel-roll').click()
  await page.getByRole('menuitem', { name: '群体先攻' }).click()
  await tray.getByTestId('group-roll-btn').waitFor()
  await tray.getByTestId('group-sel-combat').click()
  await page.waitForFunction(`(${pinia})._s.get('check-multi').groupIds.length === 3`)

  await setPts([4, 19, 11])
  await tray.getByTestId('group-roll-btn').click()
  await tray.getByTestId('group-result').waitFor()
  const initRows = await tray.getByTestId('group-result-rows').locator('li').allInnerTexts()
  assert.equal(initRows.length, 3)
  assert.match(initRows[0], /^#1/)
  assert.match(initRows[0], /地精/)
  await tray.getByTestId('group-copy').click()
  await tray.getByTestId('group-copy').filter({ hasText: '已复制 ✓' }).waitFor()
  await page.evaluate(() => { document.getElementById('send_textarea').value = '遭遇开始' })
  await tray.getByTestId('group-fill').click()
  const initDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.match(initDraft, /^遭遇开始\n<!-- \[掷骰\] 群体先攻（3 人）：先攻顺位：#1 /)
  assert.equal(await page.evaluate(() => window.__mockInjected().length), 0)
  await shot('02-group-init')

  // 3. 群体豁免（掷后改 DC 实时重判 + 半伤参考 + 复制/填入）& 群体技能半数通过
  await tray.getByTestId('group-kind').click()
  await page.getByRole('option', { name: '属性豁免' }).click()
  await tray.getByTestId('group-key').click()
  await page.getByRole('option', { name: /敏捷/ }).click()
  await setPts([4, 17, 6])
  await tray.getByTestId('group-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-multi').groupResult?.kind === 'save' && !(${pinia})._s.get('check-multi').groupRolling`)
  await tray.getByTestId('group-live-dc').fill('15')
  await tray.getByTestId('group-dmg-toggle').click()
  await tray.getByTestId('group-dmg-input').fill('28')
  await tray.getByText('参考 −14').waitFor()
  await tray.getByText('参考 −28').first().waitFor()
  await page.evaluate(() => { document.getElementById('send_textarea').value = '' })
  await tray.getByTestId('group-fill').click()
  const saveDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.match(saveDraft, /参考14/)
  assert.match(saveDraft, /参考28/)
  await shot('03-group-save')

  await tray.getByTestId('group-kind').click()
  await page.getByRole('option', { name: '技能检定' }).click()
  await setPts([18, 17, 2])
  await tray.getByTestId('group-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-multi').groupResult?.kind === 'skill' && !(${pinia})._s.get('check-multi').groupRolling`)
  await tray.getByTestId('group-live-dc').fill('12')
  assert.match(await tray.getByTestId('group-verdict').innerText(), /群体检定通过（≥半数）/)

  // 4. 对抗检定：1v2 主动掷骰含平局，再测 1v2 被动察觉对抗 + 复制/填入
  await tray.getByRole('button', { name: '对抗', exact: true }).click()
  await tray.getByTestId('contest-def-sel-enemy').click()
  await page.waitForFunction(`(${pinia})._s.get('check-multi').defenderIds.length === 2`)
  const mods = await ev(`(async () => {
    const cm = ${pinia}._s.get('check-multi')
    const iOpts = await cm.ensureActorOptions(cm.initiator.actorId)
    const dOpts = await cm.ensureActorOptions(cm.defenderIds[0])
    const im = iOpts.skills.find(s => s.key === cm.initiator.key)?.total ?? 0
    const dm = dOpts.skills.find(s => s.key === cm.defenderKey)?.total ?? 0
    return { im, dm }
  })()`)
  const tieTarget = 12 + mods.im
  const defTieDie = Math.max(1, Math.min(20, tieTarget - mods.dm))
  await setPts([12, defTieDie, 2])
  await tray.getByTestId('contest-roll-btn').click()
  await tray.getByTestId('contest-result').waitFor()
  const outcomes = await tray.getByTestId('contest-outcome').allInnerTexts()
  assert.equal(outcomes.length, 2)
  assert.ok(outcomes.some((t) => t.includes('平局 · 维持现状')), `应命中平局：${outcomes.join(' | ')}`)

  await tray.getByRole('button', { name: '用被动值对抗', exact: true }).click()
  await setPts([18])
  await tray.getByTestId('contest-roll-btn').click()
  await tray.getByText('被动值').first().waitFor()
  await tray.getByTestId('contest-copy').click()
  await tray.getByTestId('contest-copy').filter({ hasText: '已复制 ✓' }).waitFor()
  await page.evaluate(() => { document.getElementById('send_textarea').value = '' })
  await tray.getByTestId('contest-fill').click()
  const contestDraft = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert.match(contestDraft, /<!-- \[掷骰\] 对抗 · 卡尔 .* -->/)
  await shot('04-contest')

  const histCount = await ev(`dice.history.length`)
  assert.ok(histCount >= 5)
  console.log(`PASS p7-dice-multi (${engine})`)
} finally {
  await ctx.close()
  server.close()
}
