// P7-5 人物列表三视图重做与多人短休/长休（Chrome / WebKit）：
// 1. 表头与行严格列对齐（修复 PreparePage .pp-row 冲突）
// 2. 红色生命条（正常/危急/临时生命）与放大肖像比例（紧凑 36x42 / 普通 50x62 / 详细 56x74）
// 3. 三视图（紧凑/普通/详细）按分类各自持久记忆 + 详细视图紧凑卡片不撑爆
// 4. 多人短休（全队入口）与多人长休（多选入口）：黎明黄昏默认不勾、单人跳过/展开微调/重掷、中文名称、单次原子写入与一步撤销、填入酒馆与骰盘历史
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.BROWSER === 'webkit' || process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-roster/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-roster-views-and-rest'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const roster = p._s.get('people'); const dice = p._s.get('dice'); return (${code}) })()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const snap = (ids) => ev(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const out = { revision: k.revision, undo: k.undo.length, actors: {} }
  for (const id of ${JSON.stringify(ids)}) {
    const a = k.actors.find(x => x.id === id)
    out.actors[id] = {
      hp: a.doc.system.attributes.hp.value,
      temp: a.doc.system.attributes.hp.temp ?? 0,
      slot1: a.doc.system.spells?.spell1?.value ?? null,
    }
  }
  return out
})()`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => {
    localStorage.removeItem('trpg-assistant:roster-density-v1')
    localStorage.removeItem('trpg-assistant:auto-fill-input')
    localStorage.removeItem('trpg-assistant:dice')
  })
  await page.locator('.trpg-ball').click()

  const seeded = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '列表与多人休息测试', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey
    const lib = await be.kernelSave.libraryOf(owner)
    const { plan: basePlan } = await h.pickChainEntries(lib, 'wizard')
    const classesList = await h.scoped.query(lib, 'class')
    const findCls = (re) => classesList.find(r => re.test(String(r.item?.name)))?.ref ?? basePlan.class.ref
    await be.kernel.enter(owner)

    const buildOne = async (name, clsRe) => {
      const res = await camp.backendWrite(k => be.people.build(k, {
        name,
        items: [basePlan.race.ref, basePlan.background.ref, findCls(clsRe)],
      }, { category: 'party' }))
      return res.built.id
    }
    const gaelId = await buildOne('盖尔', /法师|Wizard/)
    const caspianId = await buildOne('卡斯宾', /圣武士|Paladin/)
    const ireneId = await buildOne('艾琳', /战士|Fighter/)
    const aliceId = await buildOne('爱丽丝', /游荡者|Rogue/)

    // 给盖尔加一个 1 环法术并造伤 + 灵感 + 状态 + 花掉 1 环法术位（保留 1 颗生命骰供短休回血）
    const spellParsed = await h.service.parsed('cn-official', 'spell')
    const mmIdx = spellParsed.items.findIndex(i => Number(i.level) === 1 && /魔法飞弹|燃烧之手|护盾术/.test(String(i.name)))
    if (mmIdx >= 0) {
      await camp.backendWrite(k => be.people.add(k, gaelId, [{ set: 'cn-official', prop: 'spell', hash: spellParsed.hashes[mmIdx] }]))
    }

    const kNow = await be.kernelSave.read(owner)
    const gaelActor = kNow.actors.find(a => a.id === gaelId)
    const gaelMax = gaelActor.doc.system.attributes.hp.max || 6
    await camp.backendWrite(k => be.people.edit(k, gaelId, [
      { kind: 'set', path: 'system.attributes.hp.value', value: Math.max(1, gaelMax - 4) },
      { kind: 'set', path: 'system.attributes.inspiration', value: true },
      { kind: 'set', path: 'system.spells.spell1.value', value: 1 },
      { kind: 'status', statusId: 'poisoned' },
      { kind: 'effectCreate', data: { name: '法师护甲', duration: { rounds: 10 }, changes: [] } },
    ]))

    const casActor = kNow.actors.find(a => a.id === caspianId)
    const casMax = casActor.doc.system.attributes.hp.max || 10
    await camp.backendWrite(k => be.people.edit(k, caspianId, [
      { kind: 'set', path: 'system.attributes.hp.value', value: Math.max(1, Math.floor(casMax * 0.2)) },
      { kind: 'set', path: 'system.attributes.hp.temp', value: 4 },
    ]))

    const aliActor = kNow.actors.find(a => a.id === aliceId)
    const aliMax = aliActor.doc.system.attributes.hp.max || 8
    await camp.backendWrite(k => be.people.edit(k, aliceId, [
      { kind: 'set', path: 'system.attributes.hp.value', value: Math.max(1, aliMax - 3) },
    ]))

    const pool = await h.scoped.query(lib, 'monster')
    const goblin = pool.find(r => String(r.item?.name) === '地精') ?? pool[0]
    await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 2, { category: 'enemy' }))

    return { gaelId, caspianId, ireneId, aliceId }
  })()`)

  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid="pp-row"]')
  await page.waitForFunction(`Object.keys(${pinia}._s.get('people').loaded).length >= 4`)
  await page.waitForTimeout(300)

  // 1. 普通视图：检查严格列对齐、红色血条（非绿色）、较大肖像
  const normalMetrics = await page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const colHp = root.querySelector('[data-testid="pp-col-hp"]').getBoundingClientRect()
    const colAc = root.querySelector('[data-testid="pp-col-ac"]').getBoundingClientRect()
    const rows = [...root.querySelectorAll('[data-testid="pp-row"]')]
    const hpCenters = rows.map(r => { const b = r.querySelector('.pp-hp').getBoundingClientRect(); return b.left + b.width / 2 })
    const acCenters = rows.map(r => { const b = r.querySelector('.pp-ac').getBoundingClientRect(); return b.left + b.width / 2 })
    const avatar = rows[0].querySelector('.pp-avatar').getBoundingClientRect()
    const normalBar = rows[0].querySelector('.pp-bar > i')
    const lowBar = rows.find(r => r.textContent.includes('卡斯宾'))?.querySelector('.pp-bar > i')
    const rgb = (el) => {
      const m = getComputedStyle(el).backgroundColor.match(/\d+/g)?.map(Number) ?? [0, 0, 0]
      return { r: m[0], g: m[1], b: m[2] }
    }
    return {
      colHpCenter: colHp.left + colHp.width / 2,
      colAcCenter: colAc.left + colAc.width / 2,
      hpCenters,
      acCenters,
      avatarW: Math.round(avatar.width),
      avatarH: Math.round(avatar.height),
      normalRgb: rgb(normalBar),
      lowRgb: lowBar ? rgb(lowBar) : null,
    }
  })
  for (const cx of normalMetrics.hpCenters) {
    assert.ok(Math.abs(cx - normalMetrics.colHpCenter) <= 6, `普通视图生命列未对齐表头: ${cx} vs ${normalMetrics.colHpCenter}`)
  }
  for (const cx of normalMetrics.acCenters) {
    assert.ok(Math.abs(cx - normalMetrics.colAcCenter) <= 6, `普通视图 AC 列未对齐表头: ${cx} vs ${normalMetrics.colAcCenter}`)
  }
  assert.ok(normalMetrics.avatarW >= 48 && normalMetrics.avatarH >= 60, `普通视图头像应放大为 ~50x62: ${normalMetrics.avatarW}x${normalMetrics.avatarH}`)
  assert.ok(normalMetrics.normalRgb.r > normalMetrics.normalRgb.g && normalMetrics.normalRgb.r > normalMetrics.normalRgb.b, `血条应为红色系: ${JSON.stringify(normalMetrics.normalRgb)}`)
  if (normalMetrics.lowRgb) {
    assert.ok(normalMetrics.lowRgb.r > normalMetrics.lowRgb.g, `危急血条应为红色系: ${JSON.stringify(normalMetrics.lowRgb)}`)
  }
  await shot('normal')

  // 2. 紧凑视图
  await page.getByTestId('pp-density-compact').click()
  await page.waitForTimeout(200)
  const compactH = await page.locator('[data-testid="pp-row"]').first().evaluate(el => el.getBoundingClientRect().height)
  assert.ok(compactH <= 58, `紧凑行应足够紧凑 (<=58px)，实际 ${compactH}px`)
  await shot('compact')

  // 3. 详细视图：紧凑卡片、无六维条、3.5+ 张能同屏
  await page.getByTestId('pp-density-detailed').click()
  await page.waitForTimeout(200)
  const detailedMetrics = await page.evaluate(() => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const rows = [...root.querySelectorAll('[data-testid="pp-row"]')]
    const heights = rows.map(r => Math.round(r.getBoundingClientRect().height))
    const avatar = rows[0].querySelector('.pp-avatar').getBoundingClientRect()
    const statsText = rows.find(r => r.textContent.includes('盖尔'))?.querySelector('.pp-detail-stats')?.textContent ?? ''
    const allText = rows[0].textContent ?? ''
    return { heights, avatarW: Math.round(avatar.width), avatarH: Math.round(avatar.height), statsText, allText }
  })
  assert.ok(Math.max(...detailedMetrics.heights) <= 140, `详细卡不能太高 (>140px): ${JSON.stringify(detailedMetrics.heights)}`)
  assert.ok(detailedMetrics.avatarW >= 54 && detailedMetrics.avatarH >= 70, `详细卡肖像应为 ~56x74: ${detailedMetrics.avatarW}x${detailedMetrics.avatarH}`)
  assert.ok(detailedMetrics.statsText.includes('AC') && detailedMetrics.statsText.includes('先攻'), `详细卡右侧数据盒缺核心指标: ${detailedMetrics.statsText}`)
  assert.ok(!/力量.*敏捷.*体质.*智力.*感知.*魅力/.test(detailedMetrics.allText), '详细卡不应包含六属性修正条')
  await shot('detailed')

  // 4. 校验按分类各自持久记忆（party=detailed, enemy=compact），刷新页面后仍保持
  await page.getByTestId('pp-tab-enemy').click()
  await page.waitForTimeout(150)
  assert.equal(await page.getByTestId('pp-density-normal').getAttribute('aria-pressed'), 'true', '敌人栏初始应为普通视图')
  await page.getByTestId('pp-density-compact').click()
  await page.getByTestId('pp-tab-party').click()
  await page.waitForTimeout(150)
  assert.equal(await page.getByTestId('pp-density-detailed').getAttribute('aria-pressed'), 'true', '切回队伍应保留详细视图')

  await page.reload()
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid="pp-row"]')
  assert.equal(await page.getByTestId('pp-density-detailed').getAttribute('aria-pressed'), 'true', '刷新后队伍仍记住详细视图')
  await page.getByTestId('pp-tab-enemy').click()
  assert.equal(await page.getByTestId('pp-density-compact').getAttribute('aria-pressed'), 'true', '刷新后敌人仍记住紧凑视图')
  await page.getByTestId('pp-tab-party').click()
  await page.getByTestId('pp-density-normal').click()

  // 5. 多人短休（队伍页顶部「集体休息 -> 全队短休」）
  await page.evaluate(() => {
    let box = document.querySelector('#send_textarea')
    if (!box) {
      box = document.createElement('textarea')
      box.id = 'send_textarea'
      document.body.appendChild(box)
    }
    box.value = ''
  })
  const beforeShort = await snap([seeded.gaelId, seeded.caspianId, seeded.ireneId, seeded.aliceId])

  await page.getByTestId('pp-party-rest').click()
  await page.getByRole('menuitem', { name: '全队短休' }).click()
  await page.getByTestId('group-rest-short').waitFor()
  await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="group-rest-confirm"]').disabled`)

  // 展开本次时间检查黎明/黄昏/换日默认不勾选
  await page.locator('.rest-section summary').filter({ hasText: '本次时间' }).click()
  const periodChecked = await page.locator('.rest-period input[type="checkbox"]:checked').count()
  assert.equal(periodChecked, 0, '黎明/黄昏/换日应默认全不勾选')

  // 展开盖尔微调，检查无 16 位原始 ID
  const gaelCard = page.getByTestId(`gr-card-${seeded.gaelId}`)
  await gaelCard.getByTestId('gr-expand').click()
  await page.waitForTimeout(150)
  const gaelBodyText = await gaelCard.locator('.gr-body').innerText()
  assert.ok(!/[A-Za-z0-9]{16}/.test(gaelBodyText.replace(/\s+/g, ' ')), `微调项不应漏出 16 位原始 ID: ${gaelBodyText}`)

  // 取消参与「爱丽丝」+ 单人重掷盖尔 + 勾选填入酒馆
  const aliceCard = page.getByTestId(`gr-card-${seeded.aliceId}`)
  await aliceCard.getByTestId('gr-include').click()
  assert.ok((await page.getByTestId('gr-summary').innerText()).includes('已参与 3 人'), '跳过 1 人后应显示已参与 3 人')
  if ((await gaelCard.getByTestId('gr-reroll-one').count()) > 0) {
    await gaelCard.getByTestId('gr-reroll-one').click()
    await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="group-rest-confirm"]').disabled`)
  }
  const autoFillInput = page.getByTestId('group-rest-autofill').locator('input[type="checkbox"]')
  if (!(await autoFillInput.isChecked())) await page.getByTestId('group-rest-autofill').click()
  await shot('group-short-rest')

  await page.getByTestId('group-rest-confirm').click()
  await page.getByTestId('group-rest-short').waitFor({ state: 'hidden' })

  const afterShort = await snap([seeded.gaelId, seeded.caspianId, seeded.ireneId, seeded.aliceId])
  assert.equal(afterShort.undo, beforeShort.undo + 1, '多人短休应合并为单条撤销记录')
  assert.ok(afterShort.actors[seeded.gaelId].hp > beforeShort.actors[seeded.gaelId].hp, '参与的盖尔应回血')
  assert.ok(afterShort.actors[seeded.caspianId].hp > beforeShort.actors[seeded.caspianId].hp, '参与的卡斯宾应回血')
  assert.equal(afterShort.actors[seeded.aliceId].hp, beforeShort.actors[seeded.aliceId].hp, '跳过的爱丽丝血量不得改动')

  const chatDraft = await page.evaluate(() => document.querySelector('#send_textarea')?.value ?? '')
  assert.ok(chatDraft.includes('多人短休汇总') && chatDraft.includes('盖尔') && !chatDraft.includes('爱丽丝'), `酒馆输入框应追加多人汇总草稿: ${chatDraft}`)
  assert.equal(await ev(`dice.history[0]?.source`), 'rest', '骰盘最近历史应记录多人休息')

  // 点击 Toast「撤销」，一步全员退回短休前
  await page.locator('.trpg-toast').getByRole('button', { name: /撤销/ }).first().click()
  await page.waitForFunction(`((async () => { const p = ${pinia}; const k = await p._s.get('app').svc().backend.kernelSave.read(p._s.get('campaign').owner.ownerKey); return k.undo.length === ${beforeShort.undo}; })())`)
  const afterShortUndo = await snap([seeded.gaelId, seeded.caspianId, seeded.ireneId, seeded.aliceId])
  assert.equal(afterShortUndo.actors[seeded.gaelId].hp, beforeShort.actors[seeded.gaelId].hp, '一步撤销应还原盖尔 HP')
  assert.equal(afterShortUndo.actors[seeded.caspianId].hp, beforeShort.actors[seeded.caspianId].hp, '一步撤销应还原卡斯宾 HP')

  // 6. 多人长休（多选模式：选盖尔 + 爱丽丝）
  await page.getByTestId('pp-select').click()
  await page.getByTestId('pp-row').filter({ hasText: '盖尔' }).first().click()
  await page.getByTestId('pp-row').filter({ hasText: '爱丽丝' }).first().click()
  await page.getByTestId('pp-sel-rest').click()
  await page.getByRole('menuitem', { name: '群体长休' }).click()
  await page.getByTestId('group-rest-long').waitFor()
  await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid="group-rest-confirm"]').disabled`)
  await shot('group-long-rest')

  await page.getByTestId('group-rest-confirm').click()
  await page.getByTestId('group-rest-long').waitFor({ state: 'hidden' })
  const afterLong = await snap([seeded.gaelId, seeded.aliceId])
  assert.equal(afterLong.actors[seeded.gaelId].slot1, 2, '多人长休应回满盖尔 1 环法术位')
  assert.ok(afterLong.actors[seeded.aliceId].hp > beforeShort.actors[seeded.aliceId].hp, '多人长休应回满爱丽丝生命')
  assert.ok((await ev(`dice.history[0]?.title`)).includes('多人长休汇总'), '骰盘最近历史应记录多人长休汇总')

  const realErrors = pageErrors.filter((e) => !/gendata-nav-adventure-book-index/.test(e))
  assert.equal(realErrors.length, 0, `存在未捕获页面异常: ${realErrors.join(' | ')}`)
  console.log(`[PASS] p7-roster-views-and-rest (${engine})`)
} finally {
  clearTimeout(killer)
  await ctx.close()
  await new Promise((resolve) => server.close(resolve))
}
