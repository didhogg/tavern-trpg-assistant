// P7-1 骰盘人物检定定向回归：队伍/敌人、全入口与齿轮独立、优劣势与规则合并、下拉换人保留条件、
// 死亡豁免预览/取消/确认/撤销/重做/旧预览拦截/天然20、专注伤害DC/失败结束、统一历史、填入酒馆、宽中窄截图。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${process.cwd()}/work/p7-dice/shots-${engine}`
await mkdir(shots, { recursive: true })
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p7-dice-checks'), {
  ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce',
})
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)

const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const person = p._s.get('person'); const camp = p._s.get('campaign'); const be = p._s.get('app').svc().backend; const ct = p._s.get('check-tray'); const dice = p._s.get('dice'); return (${code}) })()`)
const snap = (actorId) => ev(`(async () => {
  const k = await be.kernelSave.read(camp.owner.ownerKey)
  const doc = k.actors.find(a => a.id === ${JSON.stringify(actorId ?? '')} || a.id === person.id).doc
  return {
    revision: k.revision, undo: k.undo.length, hp: doc.system.attributes.hp.value, temp: doc.system.attributes.hp.temp,
    death: { ...doc.system.attributes.death },
    concCount: (doc.effects || []).filter(e => (e.statuses || []).includes('concentrating') && !e.disabled).length,
  }
})()`)
const setPts = (pts) => ev(`ct.setPoints(${JSON.stringify(pts)})`)
const tray = page.locator('.trpg-dice')
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const waitResult = () => tray.getByTestId('check-result').waitFor()

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:dice-window'); localStorage.removeItem('trpg-assistant:dice') })
  await page.locator('.trpg-ball').click()

  const ids = await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '骰盘回归', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey; const lib = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(lib, 'cleric')
    await be.kernel.enter(owner)
    const party = await camp.backendWrite(k => be.people.build(k, { name: '卡尔', items: ['race', 'background', 'class'].map(x => plan[x].ref) }, { category: 'party' }))
    const pool = await h.scoped.query(lib, 'monster')
    const goblin = pool.find(r => String(r.item?.name) === '地精') ?? pool[0]
    const e1 = await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 1, { category: 'enemy' }))
    const e2 = await camp.backendWrite(k => be.people.fromTemplate(k, goblin.ref, 1, { category: 'enemy' }))
    return { partyId: party.built.id, enemy1: e1.made.actors[0].id, enemy2: e2.made.actors[0].id }
  })()`)

  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.getByTestId('pp-row').filter({ hasText: '卡尔' }).first().click()
  await page.getByTestId('ps-head').waitFor()
  await ev(`person.edit('布置测试状态', [
    { kind: 'set', path: 'system.tools.thief.value', value: 1 },
    { kind: 'set', path: 'system.favorites', value: [{ type: 'skill', id: 'ste', sort: 100000 }] },
    { kind: 'effectCreate', data: { name: '测试专注', statuses: ['concentrating'], duration: { rounds: 10 } } },
  ])`)

  // 1. 齿轮与掷骰入口独立
  await page.getByTestId('ps-ability-gear-str').click()
  await page.getByTestId('ability-dialog').waitFor()
  assert.equal(await tray.count(), 0, '点编辑齿轮不打开骰盘')
  await page.locator('.trpg-modal__close').last().click()

  // 2. 属性检定 / 豁免 / 先攻 + 固定骰点
  await setPts([15])
  await page.getByTestId('ps-ability-check-str').click()
  await tray.waitFor()
  await tray.getByTestId('check-rule-bonus').waitFor()
  await tray.getByTestId('check-roll-btn').click()
  await waitResult()
  const strMod = await ev(`person.sheet.system.abilities.str.mod`)
  assert.equal(Number(await tray.getByTestId('check-total').innerText()), 15 + strMod)

  // Shift+点直接掷战斗外先攻
  await setPts([11])
  await page.getByTestId('ps-init-roll').click({ modifiers: ['Shift'] })
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.kind === 'initiative' && !(${pinia})._s.get('check-tray').rolling`)
  const initTotal = await ev(`person.sheet.system.attributes.init.total`)
  assert.equal(Number(await tray.getByTestId('check-total').innerText()), 11 + initTotal)

  // 3. 右键菜单、收藏骰钮、工具与技能临时改用属性 + 额外加值 + 难度
  await page.getByTestId('ps-fav-roll-ste').click({ button: 'right' })
  await page.getByTestId('check-context-menu').waitFor()
  await page.getByTestId('check-menu-open').click()
  await tray.getByTestId('check-opts-toggle').click()
  await tray.getByTestId('check-temp-ability').click()
  await page.getByRole('option', { name: /力量/ }).click()
  await tray.getByTestId('check-dc').fill('15')
  await tray.getByTestId('check-bonus').fill('+2')
  await setPts([14])
  await tray.getByTestId('check-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.kind === 'skill' && !(${pinia})._s.get('check-tray').rolling`)
  await tray.getByTestId('check-detail-toggle').click()
  await shot('01-desktop-check')
  assert.equal(await tray.getByTestId('check-verdict').innerText(), '成功')

  // 工具与属性页豁免入口
  await page.getByTestId('ps-tab-attr').click()
  await page.getByTestId('ps-attr-save-wis').waitFor()
  await setPts([13])
  await page.getByTestId('ps-attr-save-wis').click({ modifiers: ['Shift'] })
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.kind === 'save' && !(${pinia})._s.get('check-tray').rolling`)
  await setPts([12])
  await page.getByTestId('ps-roll-tool-thief').click({ modifiers: ['Shift'] })
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.kind === 'tool' && !(${pinia})._s.get('check-tray').rolling`)

  // 4. 优劣势与中毒状态合并（中毒自带劣势，选优势时按官方规则抵消成普通）
  await ev(`person.edit('测试中毒', [{ kind: 'status', statusId: 'poisoned', active: true }])`)
  await tray.getByTestId('check-rule-mode').waitFor()
  await setPts([4, 17])
  await tray.getByTestId('check-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.mode === 'dis' && !(${pinia})._s.get('check-tray').rolling`)
  await tray.getByRole('button', { name: '优势', exact: true }).click()
  await setPts([16])
  await tray.getByTestId('check-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.mode === 'normal' && !(${pinia})._s.get('check-tray').rolling`)
  await ev(`person.edit('解除中毒', [{ kind: 'status', statusId: 'poisoned', active: false }])`)

  // 5. 骰盘内切换类别「敌人」与换人保留模式/难度
  await tray.getByRole('button', { name: '敌人', exact: true }).click()
  await tray.getByTestId('check-kind').click()
  await page.getByRole('option', { name: '属性豁免' }).click()
  await tray.getByTestId('check-key').click()
  await page.getByRole('option', { name: /敏捷/ }).click()
  await tray.getByTestId('check-dc').fill('15')
  await setPts([18])
  await tray.getByTestId('check-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.actorId === ${JSON.stringify(ids.enemy1)} && !(${pinia})._s.get('check-tray').rolling`)
  await tray.getByTestId('check-actor').locator('input').click()
  await page.getByRole('option').nth(1).click()
  await tray.getByTestId('check-rule-bonus').waitFor()
  assert.equal(await tray.getByTestId('check-dc').inputValue(), '15', '换敌人保留已填 DC')

  // 6. 死亡豁免：满血不可掷 → 0血预览/取消 → 确认 → 撤销/重做 → 旧预览拦截 → 天然20回血
  await page.getByTestId('ps-death-roll').click()
  await tray.getByTestId('check-blocked').waitFor()
  assert(await tray.getByTestId('check-roll-btn').isDisabled(), '满血时死亡豁免不可掷')

  await ev(`person.edit('归零生命', [{ kind: 'set', path: 'system.attributes.hp.value', value: 0 }])`)
  await tray.getByTestId('check-roll-btn').waitFor({ state: 'visible' })
  await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=check-roll-btn]').disabled`)
  const beforeCancel = await snap(ids.partyId)
  await setPts([12])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-pending').waitFor()
  await shot('03-desktop-pending-death')
  assert.deepEqual(await snap(ids.partyId), beforeCancel, '取消前存档未改')
  await tray.getByTestId('check-cancel').click()
  assert.deepEqual(await snap(ids.partyId), beforeCancel, '取消后存档仍未改')
  assert(await tray.getByTestId('check-unapplied').isVisible(), '取消后标未应用')

  await setPts([12])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-confirm').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').pending === null`)
  const afterDeath = await snap(ids.partyId)
  assert.equal(afterDeath.revision, beforeCancel.revision + 1)
  assert.equal(afterDeath.undo, beforeCancel.undo + 1)
  assert.equal(afterDeath.death.success, 1)

  await page.getByTestId('ps-undo').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet?.system.attributes.death.success === 0`)
  await page.getByTestId('ps-redo').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet?.system.attributes.death.success === 1`)

  // 旧预览拦截
  await setPts([8])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-pending').waitFor()
  await ev(`person.edit('队友治疗', [{ kind: 'set', path: 'system.attributes.hp.value', value: 5 }])`)
  const beforeStale = await snap(ids.partyId)
  await tray.getByTestId('check-confirm').click()
  await tray.getByTestId('check-error').waitFor()
  assert.equal((await snap(ids.partyId)).revision, beforeStale.revision, '旧预览拦截不写入')

  // 天然 20 恢复 1 点生命
  await ev(`person.edit('再次归零', [{ kind: 'set', path: 'system.attributes.hp.value', value: 0 }])`)
  await setPts([20])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-confirm').click()
  await page.waitForFunction(`(${pinia})._s.get('person').sheet?.system.attributes.hp.value === 1`)

  // 7. 专注检定：伤害算难度通过（不写）vs 手填高难度失败（预览并结束专注）
  await page.getByTestId('ps-conc-roll').click()
  await tray.getByTestId('check-damage').waitFor()
  await tray.getByTestId('check-damage').fill('24')
  await setPts([19])
  await tray.getByTestId('check-roll-btn').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').result?.roll?.success === true && !(${pinia})._s.get('check-tray').rolling`)
  assert.equal((await snap(ids.partyId)).concCount, 1)

  await tray.getByRole('button', { name: '手填难度' }).click()
  await tray.getByTestId('check-dc').fill('25')
  const beforeConc = await snap(ids.partyId)
  await setPts([2])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-pending').waitFor()
  assert.equal((await snap(ids.partyId)).concCount, 1, '专注失败确认前未移除')
  await tray.getByTestId('check-confirm').click()
  await page.waitForFunction(`(${pinia})._s.get('check-tray').pending === null`)
  assert.equal((await snap(ids.partyId)).concCount, 0, '专注失败确认后已结束')
  assert.equal((await snap(ids.partyId)).revision, beforeConc.revision + 1)

  // 8. 临时值确认结果写入统一历史 + 历史载入不改存档 + 填入酒馆只追加
  await page.getByTestId('ps-temp-btn').dispatchEvent('click')
  await page.getByTestId('ps-temp-input').fill('4')
  await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=ps-temp-save]').disabled`)
  await page.getByTestId('ps-temp-save').dispatchEvent('click')
  await page.getByTestId('ps-temp-dialog').waitFor({ state: 'hidden' })

  // 桌面宽窗双栏截图（先靠左停靠再拉宽到 >= 680px）
  await tray.getByTestId('dice-more').click()
  await page.getByRole('menuitem', { name: '靠左停靠' }).click()
  await page.waitForFunction(() => {
    const r = document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice')?.getBoundingClientRect()
    return document.body.style.pointerEvents === '' && r && r.left <= 1
  })
  const rb = await tray.getByTestId('dice-resize').boundingBox()
  await page.mouse.move(rb.x + 10, rb.y + 10)
  await page.mouse.down()
  await page.mouse.move(rb.x + 360, rb.y + 20, { steps: 6 })
  await page.mouse.up()
  await tray.locator('.trpg-dice__side').waitFor()
  await page.waitForFunction(() => (document.getElementById('trpg-assistant-root').shadowRoot.querySelector('.trpg-dice')?.getBoundingClientRect().width ?? 0) >= 680)
  await shot('02-desktop-wide-dual')

  const firstHist = await tray.getByTestId('dice-history-list').locator('.trpg-history__row').first().innerText()
  assert(/临时值调整/.test(firstHist), `临时值调整应进入统一历史：${firstHist}`)

  const beforeLoad = await snap(ids.partyId)
  await tray.getByTestId('dice-history-list').locator('.trpg-history__row').nth(1).click()
  await tray.getByTestId('history-load').first().click()
  assert.equal((await snap(ids.partyId)).revision, beforeLoad.revision, '载入历史不改存档')

  await page.evaluate(() => { document.getElementById('send_textarea').value = '现有草稿' })
  await tray.getByTestId('history-fill').first().click()
  const draftText = await page.evaluate(() => document.getElementById('send_textarea').value)
  assert(/^现有草稿\n<!-- \[掷骰\] .* -->$/.test(draftText), draftText)
  assert.equal(await page.evaluate(() => window.__mockInjected().length), 0)

  // 再掷一次载入的检定并核对 check-fill
  await setPts([15])
  await tray.getByTestId('check-roll-btn').click()
  await tray.getByTestId('check-fill').waitFor()
  await tray.getByTestId('check-fill').click()

  // 收起截图
  await tray.getByTestId('dice-collapse').click()
  await tray.locator('[data-testid=dice-expand]').waitFor()
  await shot('04-desktop-collapsed')
  await tray.getByTestId('dice-expand').click()

  // 窄屏贴底抽屉截图
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => {
    const root = document.getElementById('trpg-assistant-root').shadowRoot
    const r = root.querySelector('.trpg-dice')?.getBoundingClientRect()
    const w = root.querySelector('.trpg-window')?.getBoundingClientRect()
    return root.querySelector('.trpg-dice')?.getAttribute('data-narrow') === 'true'
      && root.querySelector('.trpg-window')?.getAttribute('data-fullscreen') === 'true'
      && r && w && Math.abs(r.width - 390) <= 2 && r.left <= 1 && Math.abs(w.width - 390) <= 2 && w.left <= 1
  })
  const nb = await tray.boundingBox()
  assert(nb && nb.y + nb.height <= 844 - 54, `窄屏骰盘应避开底栏：${JSON.stringify(nb)}`)
  await shot('05-narrow-drawer')

  console.log(`PASS p7-dice-checks (${engine})`)
} catch (err) {
  const state = await ev(`({ tab: ct.tab, target: { ...ct.target }, rolling: ct.rolling, rollError: ct.rollError, optionsError: ct.optionsError, pending: !!ct.pending, resultKind: ct.result?.roll?.kind ?? null })`).catch(() => null)
  console.error('p7-dice-checks failed state:', JSON.stringify(state))
  throw err
} finally {
  await ctx.close()
  await new Promise((resolve) => server.close(resolve))
}
