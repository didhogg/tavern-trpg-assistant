// 全分页自动化与快捷掷骰接线验证（Chrome / WebKit）：
// 验证 法术页 [施] + 豁免DC/命中直点 + 展开活动[施]；背包页 [用] + 武器命中直点 + 容器外非可用项不显示[用]；
// 特性页 被动无[用]、带活动特性有[用]；侧栏收藏 [用]/[施]；物品卡「活动」页签 [用] 堆栈返回；效果页不强加[用]。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.BROWSER === 'webkit' || process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-workflow-tabs/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-workflow-all-tabs'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const ct = p._s.get('check-tray'); const cm = p._s.get('check-multi'); const ar = p._s.get('activity-roll'); const modal = p._s.get('modal'); return (${code}) })()`)
const snap = (casterId, enemyId) => ev(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const c = k.actors.find(a => a.id === ${JSON.stringify(casterId)})
  const e = k.actors.find(a => a.id === ${JSON.stringify(enemyId)})
  return {
    undo: k.undo.length,
    casterHp: c.doc.system.attributes.hp.value,
    slot1: c.doc.system.spells?.spell1?.value ?? null,
    enemyHp: e.doc.system.attributes.hp.value,
    itemsQty: Object.fromEntries((c.doc.items ?? []).map(i => [i.name, i.system?.quantity ?? null])),
  }
})()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:workflow-prefs')
    localStorage.removeItem('trpg-assistant:auto-fill-input')
    localStorage.removeItem('trpg-assistant:dice')
  })
  await page.locator('.trpg-ball').click()

  const ids = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '全分页接线测试', codeSet: 'cn' }))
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

  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByTestId('pp-row').filter({ hasText: '林恩' }).first().click()
  await page.getByTestId('ps-head').waitFor()

  const seeded = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const addByName = async (prop, reList) => {
      const p = await h.service.parsed('cn-official', prop)
      for (const re of reList) {
        const hits = []
        for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
        const pick = hits.find(i => p.sources[i] === 'PHB') ?? hits[0]
        if (pick !== undefined) await camp.backendWrite(k => be.people.add(k, person.id, [{ set: 'cn-official', prop, hash: p.hashes[pick] }]))
      }
    }
    await addByName('item', [/^轻弩$/, /^治疗药水$/, /^背包$/])
    await addByName('spell', [/^(光导箭|导引箭|曳光箭|曳光弹|致伤术)$/, /^圣火术$/])
    await addByName('feat', [/^警觉$/])
    // 为林恩加一条带主动治疗活动的新建特性，并补满 1 环法术位、扣掉少量 HP
    await person.create('测试主动特性', [{
      name: '引导神力：祈祷',
      type: 'feat',
      flags: { 'tavern-trpg': { named: true } },
      system: { type: { value: 'class' } },
    }])
    await person.reload()
    const createdFeat = person.sheet.items.find(i => i.type === 'feat' && /引导神力：祈祷/.test(i.name))
    if (createdFeat) {
      await person.edit('添加治疗活动', [{ kind: 'activity', itemId: createdFeat.id, op: 'create', type: 'heal' }])
      await person.reload()
    }
    const boltSpell = person.sheet.items.find(i => i.type === 'spell' && i.system?.level === 1 && /(光导|导引|曳光|致伤|Guiding|Inflict)/.test(i.name))
    const sacredSpell = person.sheet.items.find(i => i.type === 'spell' && /圣火|Sacred/.test(i.name))
    const crossbow = person.sheet.items.find(i => /Light Crossbow|轻弩/.test(i.name))
    const potion = person.sheet.items.find(i => /治疗药水|Potion of Healing/.test(i.name))
    const activeFeat = person.sheet.items.find(i => i.type === 'feat' && /引导神力：祈祷/.test(i.name))
    const edits = [
      { kind: 'set', path: 'system.spells.spell1.value', value: 2 },
      { kind: 'set', path: 'system.attributes.hp.value', value: Math.max(1, (person.sheet.system.attributes?.hp?.max ?? 8) - 4) },
    ]
    if (boltSpell) edits.push({ kind: 'item', itemId: boltSpell.id, path: 'system.prepared', value: 1 })
    if (crossbow && !crossbow.system?.equipped) edits.push({ kind: 'item', itemId: crossbow.id, path: 'system.equipped', value: true })
    await person.edit('初始化多页测试数据', edits)
    return {
      boltId: boltSpell?.id ?? null,
      sacredId: sacredSpell?.id ?? null,
      crossbowId: crossbow?.id ?? null,
      potionId: potion?.id ?? null,
      activeFeatId: activeFeat?.id ?? null,
    }
  })()`)
  assert.ok(seeded.boltId && seeded.sacredId && seeded.crossbowId && seeded.potionId && seeded.activeFeatId, `造数缺失: ${JSON.stringify(seeded)}`)

  // ==================== 1. 法术页 ====================
  await page.getByTestId('ps-tab-spell').click()
  await page.getByTestId('ps-spell').waitFor()
  const spellBoltRow = page.locator(`[data-testid="ps-spell"] .dt-row[data-id="${seeded.boltId}"]`).first()
  const spellSacredRow = page.locator(`[data-testid="ps-spell"] .dt-row[data-id="${seeded.sacredId}"]`).first()
  assert.equal(await spellBoltRow.getByTestId('ps-row-use').innerText(), '施', '法术页法术行应显示[施]')
  assert.equal(await spellSacredRow.getByTestId('ps-row-use').innerText(), '施', '戏法行应显示[施]')
  await shot('spells-tab')

  // 1A. 法术页列上直点 豁免 DC -> 骰盘多人豁免
  await spellSacredRow.getByTestId('ps-act-roll-save').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').tab === 'check' && (${pinia})._s.get('check-multi').scope === 'group'`)
  assert.equal(await ev(`cm.groupKind`), 'save', '法术页直点豁免 DC 应进入多人豁免骰盘')
  await page.getByRole('button', { name: '收起骰盘' }).click().catch(() => ev(`p._s.get('ui').diceOpen = false`))

  // 1B. 法术页点击 [施] -> 全流程施放光导箭扣法术位+敌人掉血，再单步撤销
  const beforeSpell = await snap(ids.partyId, ids.enemyId)
  await spellBoltRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  await page.getByTestId('wf-next').click()
  await page.getByTestId(`wf-target-${ids.enemyId}`).click()
  await ev(`ct.setPoints([18, 4, 4, 4, 4])`)
  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-step-summary').waitFor()
  await ev(`ct.setPoints(null)`)
  await page.getByTestId('wf-confirm').click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })
  const afterSpell = await snap(ids.partyId, ids.enemyId)
  assert.equal(afterSpell.slot1, beforeSpell.slot1 - 1, '法术页触发施放后 1 环法术位应 -1')
  assert.ok(afterSpell.enemyHp < beforeSpell.enemyHp, '法术页触发施放后敌人 HP 应下降')
  await page.getByTestId('ps-undo').click()
  await page.waitForFunction(`((async () => { const p = ${pinia}; const k = await p._s.get('app').svc().backend.kernelSave.read(p._s.get('campaign').owner.ownerKey); return k.undo.length === ${beforeSpell.undo}; })())`)

  // 1C. 展开光导箭行 -> 活动列表里也有 [施] 按钮且可拉起流程
  await spellBoltRow.getByTestId('ps-row-expand').click()
  await spellBoltRow.getByTestId('ps-act-detail-use').first().waitFor()
  await spellBoltRow.getByTestId('ps-act-detail-use').first().click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.getByTestId('wf-dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  // ==================== 2. 背包页 ====================
  await page.getByTestId('ps-tab-bag').click()
  await page.getByTestId('ps-bag-table').waitFor()
  const bagCrossbowRow = page.locator(`[data-testid="ps-bag-table"] .dt-row[data-id="${seeded.crossbowId}"]`).first()
  const bagPotionRow = page.locator(`[data-testid="ps-bag-table"] .dt-row[data-id="${seeded.potionId}"]`).first()
  assert.equal(await bagCrossbowRow.getByTestId('ps-row-use').innerText(), '用', '背包武器行应显示[用]')
  assert.equal(await bagPotionRow.getByTestId('ps-row-use').innerText(), '用', '背包药水行应显示[用]')
  const containerRow = page.getByTestId('ps-bag-table-container').getByTestId('ps-row').first()
  if ((await containerRow.count()) > 0) {
    assert.equal(await containerRow.getByTestId('ps-row-use').count(), 0, '容器行不应出现[用]')
  }
  await shot('bag-tab')

  // 2A. 背包武器列上直点命中 -> 打开骰盘武器试掷
  await bagCrossbowRow.getByTestId('ps-act-roll-hit').click()
  await page.waitForFunction(`(${pinia})._s.get('activity-roll').active?.itemId === ${JSON.stringify(seeded.crossbowId)}`)
  assert.equal(await ev(`ar.active?.itemId`), seeded.crossbowId, '背包武器命中直点应进入骰盘公式投掷')
  await ev(`(ar.clear(), p._s.get('ui').diceOpen = false)`)

  // 2B. 背包药水点击 [用] -> 治疗自己并确认落盘，再撤销
  const beforeBag = await snap(ids.partyId, ids.enemyId)
  await bagPotionRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  await page.getByTestId('wf-next').click()
  await page.getByTestId(`wf-target-${ids.partyId}`).click()
  await ev(`ct.setPoints([3, 3])`)
  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-step-summary').waitFor()
  await ev(`ct.setPoints(null)`)
  await page.getByTestId('wf-confirm').click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })
  const afterBag = await snap(ids.partyId, ids.enemyId)
  assert.ok(afterBag.casterHp > beforeBag.casterHp, `背包喝药水后自己 HP 应增加 (${beforeBag.casterHp} -> ${afterBag.casterHp})`)
  await page.getByTestId('ps-undo').click()
  await page.waitForFunction(`((async () => { const p = ${pinia}; const k = await p._s.get('app').svc().backend.kernelSave.read(p._s.get('campaign').owner.ownerKey); return k.undo.length === ${beforeBag.undo}; })())`)

  // ==================== 3. 特性页 ====================
  await page.getByTestId('ps-tab-feat').click()
  await page.getByTestId('ps-feat').waitFor()
  const featPassiveRow = page.locator('[data-testid="ps-feat"] .dt-row').filter({ hasText: /警觉|Alert/ }).first()
  if ((await featPassiveRow.count()) > 0) {
    assert.equal(await featPassiveRow.getByTestId('ps-row-use').count(), 0, '特性页纯被动专长不应显示[用]')
  }
  const featActiveRow = page.locator(`[data-testid="ps-feat"] .dt-row[data-id="${seeded.activeFeatId}"]`).first()
  assert.equal(await featActiveRow.getByTestId('ps-row-use').innerText(), '用', '特性页带主动活动的特性应显示[用]')
  await shot('features-tab')
  await featActiveRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  await page.getByTestId('wf-dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  // ==================== 4. 侧栏收藏 ====================
  await page.getByTestId('ps-tab-bag').click()
  await page.getByTestId('ps-bag-table').waitFor()
  await bagPotionRow.getByTestId('ps-row-fav').click()
  await page.getByTestId('ps-fav-use').first().waitFor()
  await page.getByTestId('ps-fav-use').first().click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.getByTestId('wf-dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  // ==================== 5. 物品卡「活动」页签 ====================
  // 通过 ⋯ -> 编辑武器 打开物品卡（稳妥打开任何物品卡）
  await bagCrossbowRow.locator('button[aria-haspopup="menu"]').last().click()
  await page.getByRole('menuitem', { name: /编辑|调整/ }).first().click()
  await page.getByTestId('item-card').waitFor()
  await page.getByTestId('ic-tab-acts').click()
  await page.getByTestId('ia-use').first().waitFor()
  await page.getByTestId('ia-use').first().click()
  await page.getByTestId('wf-dialog').waitFor()
  assert.equal(await ev(`modal.depth`), 2, '从物品卡打开向导应入栈为第 2 页')
  await page.getByTestId('wf-dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.getByTestId('item-card').waitFor()
  await page.getByTestId('item-card').getByRole('button', { name: '取消', exact: true }).click()

  // ==================== 6. 效果页 ====================
  await page.getByTestId('ps-tab-effect').click()
  await page.getByTestId('ps-eff').waitFor()
  assert.equal(await page.locator('[data-testid="ps-eff"] [data-testid="ps-row-use"]').count(), 0, '效果页不应强加[用]按钮')

  const realErrors = pageErrors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  assert.equal(realErrors.length, 0, `存在未捕获页面异常: ${realErrors.join(' | ')}`)
  console.log(`[PASS] p7-workflow-all-tabs (${engine})`)
} finally {
  clearTimeout(killer)
  await ctx.close()
  await new Promise((resolve) => server.close(resolve))
}
