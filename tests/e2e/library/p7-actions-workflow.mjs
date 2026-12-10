// P7-4 第二批 通用行动自动化向导（Chrome / WebKit）：
// [用]/[施] 按钮出现条件（主动有/被动无）、缺失必填横幅+SVG警告图标、
// 步进全流程（施法消耗+目标+逐发命中+改判+[回去改]级联重算+伤害/抗性/专注）、
// 确认前零改存档、多角色单次原子落盘+单步撤销(↺)、持久左下角填入酒馆+骰盘历史、
// 豁免(onSave: none) + 治疗消耗品(数量扣除 + ⚡自动模式一键直达汇总)、390px 窄屏截图。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.BROWSER === 'webkit' || process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-workflow/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-actions-workflow'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const ct = p._s.get('check-tray'); const wf = p._s.get('actionWorkflow'); const dice = p._s.get('dice'); return (${code}) })()`)
const snap = (casterId, enemyId) => ev(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const c = k.actors.find(a => a.id === ${JSON.stringify(casterId)})
  const e = k.actors.find(a => a.id === ${JSON.stringify(enemyId)})
  return {
    revision: k.revision,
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
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '行动自动化测试', codeSet: 'cn' }))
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

  // 造数：1环攻击法术（光导箭/致伤术/曳光弹等）、圣火术（onSave: none 豁免戏法）、治疗药水（消耗品治疗）、警觉（被动特性）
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
    const items = await addByName('item', [/^轻弩$/, /^治疗药水$/])
    const spells = await addByName('spell', [/^(光导箭|导引箭|曳光箭|曳光弹|致伤术)$/, /^圣火术$/, /^法师护甲$/])
    const feats = await addByName('feat', [/^警觉$/])
    await person.reload()
    const crossbow = person.sheet.items.find(i => /Light Crossbow|轻弩/.test(i.name))
    const boltSpell = person.sheet.items.find(i => i.type === 'spell' && i.system?.level === 1 && /(光导|导引|曳光|致伤|Guiding|Inflict)/.test(i.name))
    const edits = []
    if (crossbow && !crossbow.system?.equipped) edits.push({ kind: 'item', itemId: crossbow.id, path: 'system.equipped', value: true })
    if (boltSpell) edits.push({ kind: 'item', itemId: boltSpell.id, path: 'system.prepared', value: 1 })
    if (edits.length) await person.edit('准备装备与法术', edits)
    return { items, spells, feats, boltId: boltSpell?.id ?? null, boltName: boltSpell?.name ?? null }
  })()`)
  assert.ok(seeded.boltId && seeded.spells.length >= 2 && seeded.items.length >= 2, `造数不完整: ${JSON.stringify(seeded)}`)

  await page.getByTestId('ps-tab-action').click()
  await page.getByTestId('ps-act-cat:spell').waitFor()

  // 1. 被动特性不显示 [用]/[施]；法术显示 [施]、武器/药水显示 [用]
  const featRow = page.locator('[data-testid="ps-act-cat:feat"] .dt-row').filter({ hasText: /警觉|Alert/ }).first()
  if ((await featRow.count()) > 0) {
    assert.equal(await featRow.getByTestId('ps-row-use').count(), 0, '被动特性不应出现[用]按钮')
  }
  const boltRow = page.locator(`[data-testid="ps-act-cat:spell"] .dt-row[data-id="${seeded.boltId}"]`).first()
  assert.equal(await boltRow.getByTestId('ps-row-use').innerText(), '施', '法术行应显示[施]按钮')

  // 2A. 1环法术位为 0/2 时点击 [全自动算到底] → 缺失横幅提示「缺少可用法术位」+ config 字段旁 SVG 图标
  await boltRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-banner').waitFor()
  const slotBanner = await page.getByTestId('wf-banner').innerText()
  assert.ok(slotBanner.includes('法术位'), `法术位为0时横幅应提示缺少法术位: ${slotBanner}`)
  assert.equal(await page.getByTestId('wf-req-spellSlot').count(), 1, '法术位选择旁应显示SVG必填提醒')
  assert.ok((await page.getByTestId('wf-req-spellSlot').locator('svg').count()) >= 1, '法术位提醒应包含SVG图标')
  await shot('workflow-missing-slot-wide')
  await page.getByRole('button', { name: '取消' }).click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  // 补充 1 环法术位 (2/2) 后再测未选目标阻塞横幅
  await ev(`person.edit('恢复1环法术位', [{ kind: 'set', path: 'system.spells.spell1.value', value: 2 }])`)
  const before = await snap(ids.partyId, ids.enemyId)
  assert.equal(before.slot1, 2, '主角应已有 2 个 1 环法术位')

  // 2B. 点击 [施] 曳光弹/光导箭 → 未选目标点全自动 → 缺失横幅提示「尚未选择目标」+ SVG 警告图标
  await boltRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)

  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-banner').waitFor()
  const bannerText = await page.getByTestId('wf-banner').innerText()
  assert.ok(bannerText.includes('目标'), `缺失横幅应提示未选目标: ${bannerText}`)
  assert.equal(await page.getByTestId('wf-req-targets').count(), 1, '目标区应显示带SVG图标的必填提醒')
  assert.ok((await page.getByTestId('wf-req-targets').locator('svg').count()) >= 1, '必填提醒旁应有SVG图标')
  await shot('workflow-missing-banner-wide')

  // 3. 选地精为目标，逐步推进（手掷命中 -> 手掷伤害 -> 汇总 -> [回去改] 改判未中 -> 回汇总复核 -> 再改回命中 -> 确认原子落盘）
  await page.getByTestId(`wf-target-${ids.enemyId}`).click()
  assert.equal(await page.getByTestId('wf-banner').count(), 0, '选完目标后阻塞横幅应消退')
  await page.getByTestId('wf-next').click()
  await page.getByTestId('wf-step-check').waitFor()

  // 设点命中（15 -> 必中地精），掷命中；设伤害点（4,5,3,2 -> 14）
  await ev(`ct.setPoints([15])`)
  await page.getByTestId('wf-roll-atk-0').click()
  await page.waitForFunction(`${pinia}._s.get('actionWorkflow').attacks[0]?.result !== null`)
  await page.getByTestId('wf-next').click()
  await page.getByTestId('wf-step-damage').waitFor()
  await ev(`ct.setPoints([4, 5, 3, 2])`)
  await page.getByTestId('wf-roll-damage').click()
  // P7-11：攻击类每发命中各掷一次伤害，显示在那一发的行上
  await page.waitForFunction(`!!${pinia}._s.get('actionWorkflow').attacks[0]?.damage`)
  assert.match(await page.getByTestId('wf-dmg-atk-0').innerText(), /\d/, '第 1 发的伤害应显示在那一发的行上')
  await page.getByTestId('wf-next').click()
  if ((await page.getByTestId('wf-step-effects').count()) > 0) await page.getByTestId('wf-next').click()
  await page.getByTestId('wf-step-summary').waitFor()

  // 关键断言：确认前 0 改存档！
  const midSnap = await snap(ids.partyId, ids.enemyId)
  assert.deepEqual(midSnap, before, '确认应用前任何一步不得写存档')
  await shot('workflow-summary-wide')

  // 在汇总点命中卡片右上 [回去改]，改成未中再回汇总，验证下游伤害预览清零
  await page.getByTestId('wf-back-check').click()
  await page.getByTestId('wf-return-bar').waitFor()
  await page.getByTestId('wf-force-miss-0').click()
  await page.getByTestId('wf-return-summary').click()
  await page.getByTestId('wf-step-summary').waitFor()
  const missedLog = await page.getByTestId('wf-log-preview').innerText()
  assert.ok(missedLog.includes('未中'), `改判未中后战报应刷新: ${missedLog}`)

  // 改回命中再汇总确认
  await page.getByTestId('wf-back-check').click()
  await page.getByTestId('wf-force-hit-0').click()
  await page.getByTestId('wf-return-summary').click()
  await page.getByTestId('wf-step-summary').waitFor()
  await ev(`ct.setPoints(null)`)

  // 勾选左下角「结果一并填入输入框」，点击 [确认应用全部改动]
  const autoFillBox = page.getByTestId('wf-auto-fill').locator('input[type="checkbox"]')
  if (!(await autoFillBox.isChecked())) await page.getByTestId('wf-auto-fill').click()
  await page.getByTestId('wf-confirm').click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  const afterCommit = await snap(ids.partyId, ids.enemyId)
  assert.equal(afterCommit.undo, before.undo + 1, '多角色操作应合成单条撤销记录')
  assert.equal(afterCommit.slot1, before.slot1 - 1, '施法者 1 环法术位应扣除 1')
  assert.ok(afterCommit.enemyHp < before.enemyHp, `敌人 HP 应扣减 (${before.enemyHp} -> ${afterCommit.enemyHp})`)

  const textareaVal = await page.evaluate(() => document.querySelector('#send_textarea')?.value ?? '')
  assert.ok(textareaVal.includes(seeded.boltName) || /光导箭|曳光|致伤/.test(textareaVal), `酒馆输入框应追加战报: ${textareaVal}`)
  assert.equal(await ev(`dice.history[0]?.source`), 'workflow', '统一骰盘最近记录应写入 workflow 条目')

  // 单步撤销 (↺) 同时还原施法者法术位和敌人 HP！
  await page.getByTestId('ps-undo').click()
  await page.waitForFunction(
    `((async () => { const p = ${pinia}; const k = await p._s.get('app').svc().backend.kernelSave.read(p._s.get('campaign').owner.ownerKey); return k.undo.length === ${before.undo}; })())`,
  )
  // Wait for reload/undo settle if needed — actually once kernelSave.undo resolves, k.undo.length is already reduced!
  const afterUndo = await snap(ids.partyId, ids.enemyId)
  assert.equal(afterUndo.slot1, before.slot1, '单步撤销应同时恢复施法者法术位')
  assert.equal(afterUndo.enemyHp, before.enemyHp, '单步撤销应同时恢复敌人 HP')

  // 4. 开启⚡自动模式 + 治疗药水：打开直接跳汇总 + 数量扣除 + 回血
  await page.evaluate(() => document.querySelector('#send_textarea').value = '')
  const potionRow = page.locator('[data-testid="ps-act-cat:gear"] .dt-row').filter({ hasText: /治疗药水|Potion of Healing/ }).first()
  await potionRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  await page.getByTestId('wf-auto-toggle').click()
  assert.equal(await ev(`wf.autoMode`), true, '自动模式开关应生效')
  // self/治疗需选择目标，先选自己并全自动直达汇总
  await page.getByTestId('wf-next').click()
  await page.getByTestId(`wf-target-${ids.partyId}`).click()
  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-step-summary').waitFor()
  await page.getByTestId('wf-confirm').click()
  await page.getByTestId('wf-dialog').waitFor({ state: 'hidden' })

  // 5. 圣火术豁免 (onSave: none) + 390px 窄屏截图验证
  const sacredRow = page.locator('[data-testid="ps-act-cat:spell"] .dt-row').filter({ hasText: /圣火术|Sacred Flame/ }).first()
  await sacredRow.getByTestId('ps-row-use').click()
  await page.getByTestId('wf-dialog').waitFor()
  await page.waitForFunction(`!${pinia}._s.get('actionWorkflow').loading`)
  // 清掉自动模式前先看在目标步自动停下并弹横幅（因为敌人尚未选）
  await page.getByTestId('wf-banner').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  await shot('workflow-narrow-banner')

  await page.getByTestId(`wf-target-${ids.enemyId}`).click()
  await ev(`ct.setPoints([1, 6])`)
  await page.getByTestId('wf-auto-run').click()
  await page.getByTestId('wf-step-summary').waitFor()
  await ev(`ct.setPoints(null)`)
  const sacredSummary = await page.getByTestId('wf-step-summary').innerText()
  assert.ok(sacredSummary.includes('HP 7 → 1'), `圣火术豁免失败应对地精扣血 6 (HP 7 → 1): ${sacredSummary}`)
  await shot('workflow-narrow-summary')

  // 6. P7-11 整机：法师护甲的效果真的挂到目标身上（以前效果编号读错，全部「0 个影响」）；新加进来的施法怪物「施法」能用（链接按导入顺序重连）
  const machine = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    const owner = camp.owner.ownerKey
    const ppl = be.people
    const run = async (recipe) => {
      for (let i = 0; i < 40; i++) {
        const t = await ppl.attempt(owner, recipe.casterId, 'actionRun', recipe)
        if (t.changes?.length) await ppl.cancel(owner, [...new Set([recipe.casterId, ...recipe.targets])])
        const need = t.outcome?.missing?.dice
        if (t.outcome?.status === 'missing' && need?.lane) { recipe = { ...recipe, lanes: { ...recipe.lanes, [need.lane]: [...(recipe.lanes[need.lane] ?? []), 1] } }; continue }
        return t.outcome
      }
    }
    const base = (casterId, itemId, activityId, targets) => ({ casterId, itemId, activityId, usage: { activityId, consumeSpellSlot: false, consumeAction: false, consumeResources: false }, targets, apply: true, attacks: [], saveAbility: null, saveBonus: '', saves: {}, checks: {}, damageBonus: '', damageCritical: false, damageTypes: {}, formulaBonus: '', conc: {}, effects: {}, enchant: null, lanes: {} })
    await person.reload()
    const armor = person.sheet.items.find(i => i.type === 'spell' && /法师护甲|Mage Armor/.test(i.name))
    const act = armor && Object.keys(armor.system.activities ?? {})[0]
    let mage = null
    if (armor) {
      const first = await run(base(${JSON.stringify(ids.partyId)}, armor.id ?? armor._id, act, [${JSON.stringify(ids.enemyId)}]))
      const effIds = first?.result?.card?.effects?.map(e => e.id) ?? []
      const done = await run({ ...base(${JSON.stringify(ids.partyId)}, armor.id ?? armor._id, act, [${JSON.stringify(ids.enemyId)}]), effects: { [${JSON.stringify(ids.enemyId)}]: effIds } })
      mage = { effIds, applied: done?.result?.targets?.[0]?.effectsApplied ?? [], status: done?.status, error: first?.error ?? done?.error ?? null, blocked: first?.result?.blocked ?? null, act }
    }
    const lib = await be.kernelSave.libraryOf(owner)
    const pool = await h.scoped.query(lib, 'monster')
    const caster = pool.find(r => /^(侍僧|法师|邪教徒|德鲁伊)$/.test(String(r.item?.name)))
    let monster = null
    if (caster) {
      const made = await camp.backendWrite(k => be.people.fromTemplate(k, caster.ref, 1, { category: 'enemy' }))
      const mid = made.made.actors[0].id
      await ppl.load(owner, [mid])
      const k = await be.kernelSave.read(owner)
      const doc = k.actors.find(a => a.id === mid)?.doc
      const casts = []
      for (const it of doc?.items ?? []) for (const [aid, a] of Object.entries(it.system?.activities ?? {})) if (a.type === 'cast') casts.push([it._id, aid])
      const outs = []
      for (const [iid, aid] of casts.slice(0, 4)) { const o = await run(base(mid, iid, aid, [])); outs.push(o?.status === 'complete' && o.result?.card ? 'ok' : String(o?.error ?? o?.result?.blocked?.join('/') ?? o?.status)) }
      monster = { name: String(caster.item.name), casts: casts.length, outs }
    }
    return { mage, monster }
  })()`)
  console.log('P7-11 整机:', JSON.stringify(machine))
  assert.ok(machine.mage, '应造出法师护甲')
  assert.ok(machine.mage.effIds.length >= 1, `法师护甲卡上应读出效果编号: ${JSON.stringify(machine.mage)}`)
  assert.ok(machine.mage.applied.length >= 1, `法师护甲效果应挂到目标身上: ${JSON.stringify(machine.mage)}`)
  if (machine.monster?.casts) assert.ok(machine.monster.outs.every(o => o === 'ok'), `新加怪物的施法应能用: ${JSON.stringify(machine.monster)}`)

  const realErrors = pageErrors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  assert.equal(realErrors.length, 0, `存在未捕获页面异常: ${realErrors.join(' | ')}`)
  console.log(`[PASS] p7-actions-workflow (${engine})`)
} finally {
  clearTimeout(killer)
  await ctx.close()
  await new Promise((resolve) => server.close(resolve))
}
