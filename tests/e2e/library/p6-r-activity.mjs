// P6 物品动作单元（驾驶员 12-06 批准方案 A）：物品卡「活动」页签里看 · 加 · 改 · 复制 · 收藏 · 删除一件物品自己的动作；入口在背包展开、行 ⋯ 菜单（背包与行动页共用）。
// 字段与选项全由官方动作模型给：这里真点页签、真点下拉选项、真点保存，再读人物身上的数据对账。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-activity-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-activity'), { ...options, viewport: { width: 1480, height: 1040 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const S = (js) => page.evaluate(`(() => { const s = ${pinia}._s.get('person').sheet; return (${js}) })()`)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const J = (x) => JSON.stringify(x)
const itemBy = (re) => `s.items.find((i) => ${re}.test(i.name))`
const acts = (re) => S(`Object.values(${itemBy(re)}.system.activities ?? {})`)

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '物品动作', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '动作全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', J(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)
  const added = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app'); const person = ps._s.get('person'); const be = app.svc().backend
    const p = await h.service.parsed('cn-official', 'item')
    const got = []
    for (const re of [/^轻弩$/, /^治疗药水$/, /^魔法飞弹魔杖$/, /^镣铐$/]) {
      const hits = []
      for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
      const pick = hits.find((i) => p.sources[i] === 'PHB') ?? hits[0]
      if (pick === undefined) continue
      await camp.backendWrite((k) => be.people.add(k, person.id, [{ set: 'cn-official', prop: 'item', hash: p.hashes[pick] }]))
      got.push(String(p.items[pick].name))
    }
    await person.reload()
    return got
  }, pinia)
  check('造数据：轻弩、治疗药水、魔法飞弹魔杖、镣铐', added.length === 4, J(added))
  await settle(page, 1500)

  // ---- 入口 1：行动页的行 ⋯ 菜单「调整动作」（和背包共用同一个菜单）----
  await page.getByTestId('ps-tab-action').click(); await settle(page, 1500)
  const actRow = page.getByTestId('ps-actions').getByTestId('ps-row').filter({ has: page.locator('.dt-title', { hasText: '轻弩' }) }).first()
  await actRow.locator('[aria-haspopup=menu]').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '调整动作' }).click(); await page.getByTestId('item-card').waitFor(); await settle(page, 800)
  check('行动页行菜单「调整动作」：打开轻弩的物品卡，停在「活动」页签', (await page.getByTestId('ic-tab-acts').getAttribute('aria-selected')) === 'true' && (await page.getByTestId('ic-name').inputValue()).length > 0)
  await page.getByTestId('item-card').getByRole('button', { name: '取消', exact: true }).click(); await settle(page, 400)

  // ---- 入口 2：背包展开里的「调整动作」----
  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
  const table = page.getByTestId('ps-bag-table')
  const xbow = table.getByTestId('ps-row').filter({ hasText: '轻弩' }).first()
  await xbow.getByTestId('ps-row-expand').click(); await settle(page, 500)
  await xbow.getByTestId('ps-adjust-acts').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 800)
  check('背包展开里的「调整动作」：打开物品卡并停在「活动」页签', (await page.getByTestId('ic-tab-acts').getAttribute('aria-selected')) === 'true')
  const n0 = (await acts(/Light Crossbow/)).length
  check('活动页签列出轻弩的动作，行上有 编辑入口 · ★ · ⋯ 菜单', n0 >= 1 && (await page.getByTestId('ia-open').count()) === n0 && (await page.getByTestId('ia-fav').count()) === n0 && (await page.getByTestId('ia-menu').count()) === n0, `身上 ${n0}`)
  await shot('01-活动列表')

  // ---- 编辑一条（攻击）：标识 · 激活 · 效果三页，字段与选项来自官方动作模型 ----
  const attackId = (await acts(/Light Crossbow/)).find((a) => a.type === 'attack')?.id ?? (await acts(/Light Crossbow/))[0].id
  await page.locator(`[data-act="${attackId}"] [data-testid=ia-open]`).click(); await settle(page, 1200)
  const title = (await page.getByTestId('ia-title').innerText()).replace(/\s+/g, ' ')
  check('编辑页标题：物品名 › 动作名，卡自己的底栏收起（只有一个「保存这个动作」）', /›/.test(title) && (await page.getByTestId('ia-save').count()) === 1 && (await page.getByTestId('ic-save').count()) === 0, title)
  check('三页：标识 · 激活 · 效果', (await page.locator('[data-testid^=ia-page-]').allInnerTexts()).join('|') === '标识|激活|效果')
  const row = (suffix) => page.locator(`.pf-row[data-path$="${suffix}"]`)
  const own = (id, rest) => page.locator(`.pf-row[data-path="system.activities.${id}.${rest}"]`)
  await own(attackId, 'name').locator('input').fill('连发射击')
  await shot('02-标识页')
  await page.getByTestId('ia-page-activation').click(); await settle(page, 500)
  const label = (await row('.activation.type').locator('label').first().innerText()).split('\n')[0].trim()
  await page.getByRole('combobox', { name: label, exact: true }).click(); await settle(page, 300)
  const opts = await page.getByRole('option').allInnerTexts()
  check('激活类型下拉有官方的选项（动作 / 附赠动作 / 反应…），名字是中文', opts.length >= 5 && opts.every((o) => /[一-鿿]/.test(o)), J(opts))
  await page.getByRole('option', { name: opts.find((o) => /附赠/.test(o)) ?? opts[1], exact: true }).click(); await settle(page, 300)
  await shot('03-激活页')
  await page.getByTestId('ia-page-effect').click(); await settle(page, 500)
  const effectText = (await page.locator('.ia').innerText()).replace(/\s+/g, ' ')
  check('效果页有攻击自己的字段（命中加值 / 攻击类型…），没有露出英文字段名', /命中加值/.test(effectText) && /攻击类型/.test(effectText) && !/\b(abilities|threshold|classification)\b/.test(effectText), effectText.slice(0, 300))
  const rec = page.locator('.pf-records[data-path$=".damage.parts"]')
  check('效果页有一行一条的「伤害」栏（官方 damage.parts）', (await rec.count()) === 1)
  await rec.getByTestId('pf-record-add').click(); await settle(page, 300)
  const recText = (await rec.innerText()).replace(/\s+/g, ' ')
  check('伤害栏每一项都有中文名字（骰子数量、骰子面数、加值、类型…），没有露出英文字段名', /骰子数量|数量/.test(recText) && !/\b(number|denomination|bonus|types|modifiers|formula|enabled|mode)\b/.test(recText), recText.slice(0, 260))
  await rec.getByTestId('pf-record-number').first().fill('2')
  // 骰面：官方动作窗口给的是下拉（d4 / d6 / d8 …，official-form.ts 读官方整页），选 d8
  await rec.getByRole('combobox', { name: '骰面', exact: true }).first().click(); await settle(page, 300)
  await page.getByRole('option', { name: 'd8', exact: true }).click(); await settle(page, 300)
  await shot('04-效果页')
  await page.getByTestId('ia-save').click(); await settle(page, 2200)
  const a1 = (await acts(/Light Crossbow/)).find((a) => a.id === attackId)
  // 人物读数里的伤害栏还带官方算出来的「基础伤害」行（base）；存的只有我们新建的这一条
  const mine = (a) => (a?.damage?.parts ?? []).filter((p) => !p.base)
  check('保存这个动作后：名字、激活类型、新建的伤害一条（2d8）都写进了人物', a1?.name === '连发射击' && a1?.activation?.type === 'bonus' && mine(a1).length === 1 && mine(a1)[0].number === 2 && mine(a1)[0].denomination === 8, J({ n: a1?.name, t: a1?.activation?.type, p: a1?.damage?.parts }))
  check('保存后回到列表，列表里是新名字，动作数没变', (await page.getByTestId('ia-open').count()) === n0 && /连发射击/.test(await page.getByTestId('ic-acts').innerText()))
  await page.evaluate(`${pinia}._s.get('person').undo()`); await settle(page, 2200)
  const a1u = (await acts(/Light Crossbow/)).find((a) => a.id === attackId)
  check('一次撤销：名字、激活类型、伤害一起回去', a1u?.name !== '连发射击' && a1u?.activation?.type !== 'bonus' && mine(a1u).length === 0, J({ n: a1u?.name, t: a1u?.activation?.type, p: a1u?.damage?.parts }))

  // ---- 添加：选类型 → 直接进编辑页 ----
  await page.getByTestId('ia-add').first().click(); await page.getByTestId('ia-types').waitFor(); await settle(page, 500)
  const typeNames = await page.getByTestId('ia-type').allInnerTexts()
  const typeKeys = await page.getByTestId('ia-type').evaluateAll((els) => els.map((e) => e.getAttribute('data-type')))
  check('选类型小窗：官方的动作类型（攻击 · 豁免 · 实用 · 治疗…），名字是中文', typeKeys.includes('attack') && typeKeys.includes('save') && typeKeys.includes('utility') && typeKeys.includes('heal') && typeNames.every((n) => /[一-鿿]/.test(n)), J({ typeKeys, typeNames }))
  check('选类型小窗没有会裂开的小图', (await page.getByTestId('ia-types').locator('img').count()) === 0)
  await shot('05-选类型')
  await page.locator('[data-testid=ia-type][data-type=utility]').click(); await settle(page, 2200)
  const n1 = (await acts(/Light Crossbow/)).length
  check('选了「实用」：人物多一条实用动作，直接进了它的编辑页', n1 === n0 + 1 && (await page.getByTestId('ia-save').count()) === 1 && (await acts(/Light Crossbow/)).some((a) => a.type === 'utility'), `身上 ${n1}`)
  const madeAct = (await acts(/Light Crossbow/)).find((a) => a.type === 'utility')
  await own(madeAct.id, 'name').locator('input').fill('测试动作')
  await page.getByTestId('ia-save').click(); await settle(page, 2200)
  check('给新动作起名并保存：列表里出现「测试动作」', /测试动作/.test(await page.getByTestId('ic-acts').innerText()) && (await acts(/Light Crossbow/)).find((a) => a.id === madeAct.id)?.name === '测试动作')

  // ---- 复制 · 收藏 · 删除 ----
  const li = page.locator(`[data-act="${madeAct.id}"]`)
  await li.getByTestId('ia-menu').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '复制一份' }).click(); await settle(page, 2200)
  const afterCopy = await acts(/Light Crossbow/)
  check('复制一份：多一条，名字带「（副本）」，编号是新的', afterCopy.length === n0 + 2 && afterCopy.some((a) => a.name === '测试动作（副本）' && a.id !== madeAct.id), J(afterCopy.map((a) => a.name)))
  await li.getByTestId('ia-fav').click(); await settle(page, 2000)
  const favId = `.Item.${await S(`${itemBy(/Light Crossbow/)}.id`)}.Activity.${madeAct.id}`
  check('★ 收藏：官方收藏里记了这条动作（type = activity）', (await S(`s.system.favorites.some((f) => f.type === 'activity' && f.id === ${J(favId)})`)) === true)
  await shot('06-复制与收藏')
  await li.getByTestId('ia-menu').click(); await settle(page, 300)
  await page.getByRole('menuitem', { name: '删除' }).click(); await settle(page, 600)
  await page.getByRole('button', { name: '删除', exact: true }).last().click(); await settle(page, 2200)
  const afterDel = await acts(/Light Crossbow/)
  check('删除（带确认）：这条没了，其余还在', afterDel.length === n0 + 1 && !afterDel.some((a) => a.id === madeAct.id), `身上 ${afterDel.length}`)
  await page.evaluate(`${pinia}._s.get('person').undo()`); await settle(page, 2200)
  check('一次撤销：删掉的动作回来了', (await acts(/Light Crossbow/)).some((a) => a.id === madeAct.id))

  // ---- 其他类型：施法（魔杖）与治疗（药水）的字段来自各自的官方模型 ----
  await page.getByTestId('item-card').getByRole('button', { name: '取消', exact: true }).click(); await settle(page, 500)
  const open = async (title) => { const r = table.getByTestId('ps-row').filter({ hasText: title }).first(); await r.getByTestId('ps-row-expand').click(); await settle(page, 400); await r.getByTestId('ps-adjust-acts').click(); await page.getByTestId('item-card').waitFor(); await settle(page, 800) }
  await open('魔法飞弹魔杖')
  await page.getByTestId('ia-open').first().click(); await settle(page, 1000)
  await page.getByTestId('ia-page-effect').click(); await settle(page, 400)
  const castText = (await page.locator('.ia').innerText()).replace(/\s+/g, ' ')
  const wandTitle = (await page.getByTestId('ia-title').innerText()).replace(/\s+/g, ' ')
  check('魔杖的施法动作：标题里的动作名也走中文出口（不是英文 Magic Missile）', /›\s*[一-鿿]/.test(wandTitle) && !/Magic Missile/.test(wandTitle), wandTitle)
  check('魔杖的施法动作：效果页有「施法属性 · 要施展的法术」', /施法属性/.test(castText) && /要施展的法术/.test(castText), castText.slice(0, 260))
  await shot('07-施法动作效果页')
  await page.getByRole('button', { name: '返回（不保存）' }).click(); await settle(page, 300)
  await page.getByTestId('item-card').getByRole('button', { name: '取消', exact: true }).click(); await settle(page, 500)
  await open('治疗药水')
  await page.getByTestId('ia-open').first().click(); await settle(page, 1000)
  await page.getByTestId('ia-page-effect').click(); await settle(page, 400)
  const healText = (await page.locator('.ia').innerText()).replace(/\s+/g, ' ')
  check('药水的治疗动作：效果页有「骰子数量 · 治疗类型」，类型是官方的选项按钮', /骰子数量/.test(healText) && /治疗类型/.test(healText) && (await page.locator('.pf-row[data-path$=".healing.types"] .pf-chip').count()) >= 1, healText.slice(0, 260))
  await shot('08-治疗动作效果页')
  await page.getByRole('button', { name: '返回（不保存）' }).click(); await settle(page, 300)
  await page.getByTestId('item-card').getByRole('button', { name: '取消', exact: true }).click(); await settle(page, 500)
  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, J(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 物品动作单元')
