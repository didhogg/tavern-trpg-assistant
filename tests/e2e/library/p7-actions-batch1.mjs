// P7-4 第一批 行动页多视图与快捷掷骰（Chrome / WebKit）：
// 三视图默认（队伍=按类别含来源，敌人=按动作经济）、三分类独立持久记忆、[行动 ⚙] 设置抽屉（被动默认开/无骰盘开关/日用杂物/0dN折叠/重置）、
// 快捷命中与暴击伤害（零存档写入+填入酒馆）、点击豁免DC跳群体豁免预填、宽屏与390px窄屏布局。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-actions/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-actions-batch1'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const ct = p._s.get('check-tray'); const ap = p._s.get('actions-prefs'); const act = p._s.get('activity-roll'); const multi = p._s.get('check-multi'); const dice = p._s.get('dice'); return (${code}) })()`)
const snap = (actorId) => ev(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const doc = k.actors.find(a => a.id === ${JSON.stringify(actorId ?? '')} || a.id === person.id).doc
  return { revision: k.revision, undo: k.undo.length, hp: doc.system.attributes.hp.value }
})()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const root = page.locator('#trpg-assistant-root')

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:actions-prefs')
    localStorage.removeItem('trpg-assistant:dice-window')
    localStorage.removeItem('trpg-assistant:dice')
  })
  await page.locator('.trpg-ball').click()

  const ids = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '行动页批1测试', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey
    const lib = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(lib, 'cleric')
    await be.kernel.enter(owner)
    const party = await camp.backendWrite(k => be.people.build(k, {
      name: '林恩',
      items: ['race', 'background', 'class'].map(x => plan[x].ref),
    }, { category: 'party' }))
    const pool = await h.scoped.query(lib, 'monster')
    const goblin = pool.find(r => String(r.item?.name) === '地精') ?? pool[0]
    const e1 = await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 1, { category: 'enemy' }))
    return { partyId: party.built.id, enemyId: e1.made.actors[0].id }
  })()`)

  // 打开主角人物卡并灌入测试用武器/消耗品/0d8戏法/豁免戏法
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByTestId('pp-row').filter({ hasText: '林恩' }).first().click()
  await page.getByTestId('ps-head').waitFor()

  const seeded = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const addByName = async (prop, reList) => {
      const p = await h.service.parsed('cn-official', prop)
      const got = []
      for (const re of reList) {
        const hits = []
        for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
        const pick = hits.find(i => p.sources[i] === 'PHB') ?? hits[0]
        if (pick === undefined) continue
        await camp.backendWrite(k => be.people.add(k, person.id, [{ set: 'cn-official', prop, hash: p.hashes[pick] }]))
        got.push(String(p.items[pick].name))
      }
      return got
    }
    const items = await addByName('item', [/^轻弩$/, /^匕首$/, /^治疗药水$/, /^口粮/])
    const spells = await addByName('spell', [/^轰雷剑$/, /^圣火术$/])
    const feats = await addByName('feat', [/^警觉$/, /^健壮$/])
    await person.reload()
    const crossbow = person.sheet.items.find(i => /Light Crossbow|轻弩/.test(i.name))
    const dagger = person.sheet.items.find(i => /Dagger|匕首/.test(i.name))
    const edits = []
    if (crossbow && !crossbow.system?.equipped) edits.push({ kind: 'item', itemId: crossbow.id, path: 'system.equipped', value: true })
    if (dagger && dagger.system?.equipped) edits.push({ kind: 'item', itemId: dagger.id, path: 'system.equipped', value: false })
    if (edits.length) await person.edit('设置装备状态', edits)
    return {
      items, spells, feats, crossbowId: crossbow?.id ?? null,
      allTypes: person.sheet.items.map(i => [i.name, i.type]),
    }
  })()`)
  assert.ok(seeded.crossbowId && seeded.spells.length >= 2 && seeded.feats.length >= 1, `造数失败: ${JSON.stringify(seeded)}`)

  // 1. 队伍默认视图：按类别（含来源），.dt-subgrp 子标题存在，未装备匕首和口粮隐藏，0d8 折叠，被动特性默认显示
  await page.getByTestId('ps-tab-action').click()
  await page.getByTestId('ps-act-cat:weapon').waitFor()
  await page.getByTestId('ps-act-cat:spell').waitFor()
  await page.getByTestId('ps-act-cat:feat').waitFor()
  assert.ok((await page.getByTestId('ps-subgrp').count()) >= 1, '类别视图应显示来源子标题')
  assert.equal(await page.locator('[data-testid^="ps-act-"] .dt-row').filter({ hasText: /匕首|Dagger/ }).count(), 0, '未装备匕首默认不入行动页')
  assert.equal(await page.locator('[data-testid^="ps-act-"] .dt-row').filter({ hasText: /口粮|Rations/ }).count(), 0, '日用杂物口粮默认隐藏')
  assert.ok((await page.getByTestId('ps-act-folded-0d').count()) >= 1, '1级轰雷剑 0d8 默认应折叠为 —')
  await shot('party-category-wide')

  // 2. [ 行动 ⚙ ] 设置抽屉：无骰盘开关、被动默认开启、开日用杂物、关 0dN 折叠、重置
  await page.getByTestId('ps-action-gear').click()
  const drawer = page.getByTestId('actions-settings')
  await drawer.waitFor()
  assert.equal(await drawer.getByText(/骰盘/).count(), 0, '设置抽屉不得出现骰盘联动开关')
  assert.equal(await drawer.getByTestId('actions-set-passive').getByRole('switch').getAttribute('aria-checked'), 'true', '被动特性开关默认开启')

  await drawer.getByTestId('actions-set-utility-consumable').getByRole('switch').click()
  await drawer.getByTestId('actions-set-fold0').getByRole('switch').click()
  await drawer.getByTestId('actions-settings-done').click()
  await page.locator('[data-testid="ps-act-cat:gear"] .dt-row').filter({ hasText: /口粮|Rations/ }).first().waitFor()
  assert.ok((await page.locator('[data-testid="ps-act-cat:spell"] [data-testid="ps-act-roll-dmg"]').filter({ hasText: /0d8/ }).count()) >= 1, '关闭折叠后轰雷剑应显示 0d8')

  await page.getByTestId('ps-action-gear').click()
  await drawer.waitFor()
  await drawer.getByTestId('actions-settings-reset').click()
  await drawer.getByTestId('actions-settings-done').click()
  assert.equal(await page.locator('[data-testid^="ps-act-"] .dt-row').filter({ hasText: /口粮|Rations/ }).count(), 0, '重置后口粮应重新隐藏')

  // 3. 切换到敌人：默认按动作经济、被动默认显示；改视图与队伍相互独立并跨 reload 保留
  await page.getByTestId('ps-back').click()
  await page.getByTestId('pp-tab-enemy').click()
  await page.getByTestId('pp-row').first().click()
  await page.getByTestId('ps-head').waitFor()
  await page.getByTestId('ps-tab-action').click()
  await page.getByTestId('ps-act-econ:action').waitFor()
  await shot('enemy-economy-wide')

  await page.getByTestId('ps-action-gear').click()
  await drawer.getByTestId('actions-set-view').getByRole('button', { name: '按来源' }).click()
  await drawer.getByTestId('actions-settings-done').click()
  await page.locator('[data-testid^="ps-act-orig:"]').first().waitFor()

  // 切回队伍，验证队伍依然是 category；再验证 reload 后两者各自记忆不串
  await page.getByTestId('ps-back').click()
  await page.getByTestId('pp-tab-party').click()
  await page.getByTestId('pp-row').filter({ hasText: '林恩' }).first().click()
  await page.getByTestId('ps-tab-action').click()
  await page.getByTestId('ps-act-cat:weapon').waitFor()
  await ev(`ap.reload()`)
  assert.equal(await ev(`ap.prefsFor('party').view`), 'category')
  assert.equal(await ev(`ap.prefsFor('enemy').view`), 'origin')

  // 4. 列上快捷掷骰（命中 -> 零存档写入 -> 填入输入框 -> 继续掷伤害 -> 天然20自动暴击）
  const before = await snap(ids.partyId)
  const crossbowRow = page.locator('[data-testid="ps-act-cat:weapon"] .dt-row').filter({ hasText: /轻弩|Light Crossbow/ }).first()
  await ev(`ct.setPoints([14])`)
  await crossbowRow.getByTestId('ps-act-roll-hit').click()
  await page.getByTestId('activity-quick-roll').waitFor()
  await page.getByTestId('act-roll-ac').fill('12')
  await page.getByTestId('act-roll-go').click()
  await page.waitForFunction(`(${pinia})._s.get('activity-roll').attackResult || (${pinia})._s.get('activity-roll').rollError`)
  const atkErr = await ev(`act.rollError`)
  assert.equal(atkErr, '', `快捷攻击掷骰报错: ${atkErr}`)
  await page.getByTestId('act-attack-result').waitFor()
  assert.ok((await page.getByTestId('act-attack-result').innerText()).includes('命中'), '14+加值应命中 AC 12')
  const afterAtk = await snap(ids.partyId)
  assert.deepEqual(afterAtk, before, '快捷攻击掷骰不得写入存档或增加撤销栈')

  await page.getByTestId('act-roll-fill').click()
  const draft = await page.evaluate(() => document.querySelector('#send_textarea')?.value ?? '')
  assert.ok(draft.includes('轻弩') || draft.includes('Light Crossbow'), `酒馆输入框草稿应包含武器名: ${draft}`)

  await ev(`ct.setPoints([6])`)
  await page.getByTestId('act-next-damage').click()
  await page.getByTestId('act-roll-go').click()
  await page.waitForFunction(`(${pinia})._s.get('activity-roll').damageResult || (${pinia})._s.get('activity-roll').rollError`)
  assert.equal(await ev(`act.rollError`), '', '快捷伤害掷骰不应报错')
  await page.getByTestId('act-damage-result').waitFor()
  assert.deepEqual(await snap(ids.partyId), before, '快捷伤害掷骰不得写入存档')
  await shot('quick-roll-tray-wide')

  // 天然 20 自动联动暴击伤害
  await page.getByTestId('act-roll-back').click()
  await ev(`ct.setPoints([20])`)
  await crossbowRow.getByTestId('ps-act-roll-hit').click()
  await page.getByTestId('act-roll-go').click()
  await page.waitForFunction(`(${pinia})._s.get('activity-roll').attackResult || (${pinia})._s.get('activity-roll').rollError`)
  assert.equal(await ev(`act.rollError`), '', '暴击攻击掷骰不应报错')
  await page.getByTestId('act-attack-result').waitFor()
  assert.ok((await page.getByTestId('act-attack-result').innerText()).includes('暴击'), '天然 20 应显示暴击徽章')
  await page.getByTestId('act-next-damage').click()
  assert.equal(await page.getByTestId('act-dmg-crit').getByRole('button', { name: '暴击（双倍骰）' }).getAttribute('aria-pressed'), 'true', '天然 20 后切伤害应自动勾暴击')
  await ev(`ct.setPoints([5, 6])`)
  await page.getByTestId('act-roll-go').click()
  await page.waitForFunction(`(${pinia})._s.get('activity-roll').damageResult || (${pinia})._s.get('activity-roll').rollError`)
  assert.equal(await ev(`act.rollError`), '', '暴击伤害掷骰不应报错')
  await page.getByTestId('act-damage-result').waitFor()
  await page.getByTestId('act-damage-result').getByRole('button', { name: /明细/ }).click()
  const critFormula = await page.getByTestId('act-damage-result').innerText()
  assert.ok(/2d8/.test(critFormula), `暴击伤害公式应双倍骰 (2d8): ${critFormula}`)
  await ev(`ct.setPoints(null)`)
  await page.getByTestId('act-damage-result').getByRole('button', { name: '再掷一次' }).click()
  await page.waitForFunction(`!(${pinia})._s.get('activity-roll').rolling && ((${pinia})._s.get('activity-roll').damageResult || (${pinia})._s.get('activity-roll').rollError)`)
  assert.equal(await ev(`act.rollError`), '', '随机真骰重掷伤害不应报错')

  // 5. 点击 豁免 DC -> 自动跳群体豁免并预填属性与手动 DC
  const sacredRow = page.locator('[data-testid="ps-act-cat:spell"] .dt-row').filter({ hasText: /圣火术|Sacred Flame/ }).first()
  await sacredRow.getByTestId('ps-act-roll-save').click()
  await page.getByTestId('group-opts-toggle').click()
  const dcVal = await page.getByTestId('group-dc').inputValue()
  assert.ok(Number(dcVal) > 0, `群体豁免 DC 应自动预填 (>0), 实际: ${dcVal}`)
  assert.equal(await ev(`multi.groupKind`), 'save')
  assert.ok((await ev(`multi.groupIds.length`)) >= 1, '群体豁免应自动选中敌对分类角色')
  await shot('save-dc-group-wide')

  // 6. 390px 窄屏检查（关闭骰盘先截行动页，再截设置抽屉）
  await ev(`(p._s.get('ui').diceOpen = false, true)`)
  await root.locator('.trpg-dice').waitFor({ state: 'hidden' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByTestId('ps-actions').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  assert.equal(overflow, false, '390px 窄屏整页不得横向溢出')
  await shot('party-actions-narrow')
  await page.getByTestId('ps-action-gear').click()
  await drawer.waitFor()
  await page.waitForTimeout(300)
  await shot('actions-settings-narrow')

  const realErrors = pageErrors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  assert.equal(realErrors.length, 0, `存在未捕获页面异常: ${realErrors.join(' | ')}`)
  console.log(`[PASS] p7-actions-batch1 (${engine})`)
} finally {
  clearTimeout(killer)
  await ctx.close()
  await new Promise((resolve) => server.close(resolve))
}
