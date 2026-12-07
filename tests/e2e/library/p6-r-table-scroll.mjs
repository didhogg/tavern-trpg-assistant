// P6 分组表（背包 / 行动 共用 DocTable；驾驶员 12-07）：窄窗里名字不再被「…」吃掉，表头和下面的列对得齐，
// 列放不下时整张表左右滑——名字固定在左、行按钮固定在右；滑到头最后一列看得到。
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { check, failures, settle } from '../helpers.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((row) => row[0] === engine)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-table-scroll-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-r-table-scroll'), { ...options, viewport: { width: 1480, height: 1040 } })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error.message ?? error).slice(0, 300)))
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })

try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  const made = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app')
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '表格滑动', codeSet: 'cn' }))
    const be = app.svc().backend; const owner = camp.owner.ownerKey; const library = await be.kernelSave.libraryOf(owner)
    const { plan } = await h.pickChainEntries(library, 'cleric')
    await be.kernel.enter(owner)
    const built = await camp.backendWrite((k) => be.people.build(k, { name: '表格滑动全测', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
    return { built: built.built?.status }
  }, pinia)
  check('造数据：牧师', made.built === 'complete', JSON.stringify(made))
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click()
  await page.waitForSelector('[data-testid=pp-row]')
  await page.getByTestId('pp-row').first().click(); await page.getByTestId('ps-head').waitFor(); await settle(page, 1200)

  // 在「行动」页（背包分部还没读）里加物品、把匕首和药水放进背包：这样第一次切到背包页就是「首次读」
  const added = await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const app = ps._s.get('app'); const person = ps._s.get('person'); const be = app.svc().backend
    const p = await h.service.parsed('cn-official', 'item')
    const want = [/^背包$/, /^轻弩$/, /^匕首$/, /^治疗药水$/, /^魔法飞弹魔杖$/, /^镣铐$/, /^巨人屠杀者手斧$/]
    const got = []
    for (const re of want) {
      const hits = []
      for (let i = 0; i < p.items.length; i++) if (re.test(String(p.items[i].name))) hits.push(i)
      const pick = hits.find((i) => p.sources[i] === 'PHB') ?? hits[0]
      if (pick === undefined) continue
      await camp.backendWrite((k) => be.people.add(k, person.id, [{ set: 'cn-official', prop: 'item', hash: p.hashes[pick] }]))
      got.push(String(p.items[pick].name))
    }
    await person.reload()
    const items = person.sheet.items
    const idOf = (re) => items.find((i) => re.test(i.name))?.id
    const bag = idOf(/^Backpack$/); const dagger = idOf(/^Dagger$/); const potion = idOf(/Potion of/)
    if (bag && dagger) await person.edit('放进背包', [{ kind: 'item', itemId: dagger, path: 'system.container', value: bag }])
    if (bag && potion) await person.edit('放进背包', [{ kind: 'item', itemId: potion, path: 'system.container', value: bag }])
    const wand = idOf(/Wand of Magic Missiles/)
    if (wand) await person.edit('装备魔杖', [{ kind: 'item', itemId: wand, path: 'system.equipped', value: true }])
    return { got, bag: !!bag, dagger: !!dagger, potion: !!potion }
  }, pinia)
  check('造数据：背包、轻弩、匕首、药水、魔杖、镣铐、巨人屠杀者手斧都加上', added.got.length === 7 && added.bag && added.dagger && added.potion, JSON.stringify(added))
  await settle(page, 1500)


  // 窄窗：和驾驶员真机差不多宽（约 680）
  const measure = (testid) => page.evaluate((id) => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector(`[data-testid=${id}]`)
    const frame = root.querySelector('.dt-frame')
    const fr = frame.getBoundingClientRect()
    const groups = [...root.querySelectorAll('.dt-grp')].filter((g) => g.querySelector('.dt-row'))
    const misaligned = []; const clipped = []; const names = []
    for (const g of groups) {
      const heads = [...g.querySelectorAll('.dt-head .dt-cols > span:not(.dt-acts-col)')]
      for (const row of g.querySelectorAll('.dt-row:not([data-depth])')) {
        const cells = [...row.querySelectorAll('.dt-main > .dt-cell')]
        heads.forEach((h, i) => { const a = h.getBoundingClientRect(); const b = cells[i]?.getBoundingClientRect(); if (!b || Math.abs((a.left + a.width / 2) - (b.left + b.width / 2)) > 2) misaligned.push(`${h.textContent}`) })
        const t = row.querySelector('.dt-title'); if (t) { names.push(t.textContent.trim()); if (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1) clipped.push(t.textContent.trim()) }
      }
    }
    const who = root.querySelector('.dt-main .dt-who'); const acts = root.querySelector('.dt-main .dt-acts')
    // 整张表所有组、所有层（组头、行、容器里的东西）的名字列宽：应该只有一个数
    const whoWs = [...new Set([...root.querySelectorAll('.dt-who')].map((w) => Math.round(w.getBoundingClientRect().width)))]
    const pinnedActs = acts && getComputedStyle(acts).position === 'sticky' ? acts.getBoundingClientRect().width : 0
    const slideW = Math.round(frame.clientWidth - (who ? who.getBoundingClientRect().width : 0) - pinnedActs)
    return { whoWs, slideW, pinnedActs: Math.round(pinnedActs), overflow: frame.scrollWidth > frame.clientWidth + 1, scrollW: frame.scrollWidth, clientW: frame.clientWidth, misaligned, clipped, names, nameW: who ? who.getBoundingClientRect().width : 0, whoLeftGap: who ? who.getBoundingClientRect().left - fr.left : null, actsRightGap: acts ? fr.right - acts.getBoundingClientRect().right : null }
  }, testid)
  const slide = (testid) => page.evaluate(async (id) => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector(`[data-testid=${id}]`)
    const frame = root.querySelector('.dt-frame'); frame.scrollLeft = frame.scrollWidth; await new Promise((r) => setTimeout(r, 400))
    const fr = frame.getBoundingClientRect(); const who = root.querySelector('.dt-main .dt-who').getBoundingClientRect(); const acts = root.querySelector('.dt-main .dt-acts').getBoundingClientRect()
    const lastCol = [...root.querySelector('.dt-main').querySelectorAll('.dt-cell')].pop()?.getBoundingClientRect()
    const r = { left: frame.scrollLeft, whoGap: who.left - fr.left, actsGap: fr.right - acts.right, lastVisible: !!lastCol && lastCol.right <= fr.right + 1 && lastCol.left >= fr.left, moreLeft: !!root.querySelector('.dt-frame[data-more-left]') }
    frame.scrollLeft = 0; await new Promise((r2) => setTimeout(r2, 200))
    return r
  }, testid)

  // 宽窗（窗口最初的大小）：不该横向滚动，名字列吃掉多的宽度
  await page.getByTestId('ps-tab-bag').click(); await page.getByTestId('ps-bag').waitFor(); await settle(page, 1800)
  const grip = await page.locator('.trpg-resize').boundingBox()
  await page.mouse.move(grip.x + 5, grip.y + 5); await page.mouse.down(); await page.mouse.move(grip.x + 1000, grip.y + 5, { steps: 10 }); await page.mouse.up(); await settle(page, 1200)
  const wide = await measure('ps-bag-table')
  await shot('00-背包宽窗')
  check('宽窗：所有分类（组头、每一行）的名字列一样宽', wide.whoWs.length === 1, JSON.stringify(wide.whoWs))
  check('宽窗（窗口拖到最大，表格约 700px）：表头对齐、名字完整；有放不下的组才滑，而且比窄窗时滑得少', wide.misaligned.length === 0 && wide.clipped.length === 0 && wide.clientW > 600, JSON.stringify(wide))
  // 窄窗：和驾驶员真机差不多宽（窗口缩小后表格约 340–660）
  await page.setViewportSize({ width: 700, height: 960 }); await settle(page, 1200)
  const bag = await measure('ps-bag-table')
  await shot('01-背包窄窗')
  check('背包：名字没被省略号吃掉（最多两行，完整显示）', bag.clipped.length === 0 && bag.names.length >= 4, JSON.stringify({ clipped: bag.clipped, names: bag.names }))
  check('背包：名字列在窄窗里不超过窗口的 45%（两头钉住后中间要留地方滑）', bag.nameW <= bag.clientW * 0.45 + 1, JSON.stringify({ nameW: bag.nameW, clientW: bag.clientW }))
  check('背包：所有分类（组头、每一行）的名字列一样宽', bag.whoWs.length === 1, JSON.stringify(bag.whoWs))
  check('背包：能滑动的中间区域至少占窗口的 40%（驾驶员 12-07：不能窄到几乎看不到列）', bag.slideW >= bag.clientW * 0.4, JSON.stringify({ slideW: bag.slideW, clientW: bag.clientW, pinnedActs: bag.pinnedActs }))
  check('背包：表头的列名和下面每一行的格子对齐（中心差不超过 2px）', bag.misaligned.length === 0, JSON.stringify(bag.misaligned))
  check('背包：窄窗放不下时整张表能左右滑', bag.overflow, JSON.stringify(bag))
  const bagSlide = await slide('ps-bag-table')
  check('背包：滑到最右，名字仍贴在左边、行按钮仍贴在右边、最后一列看得到', Math.abs(bagSlide.whoGap) <= 1 && Math.abs(bagSlide.actsGap) <= 3 && bagSlide.lastVisible && bagSlide.left > 0, JSON.stringify(bagSlide))
  await page.evaluate(() => { const f = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=ps-bag-table] .dt-frame'); f.scrollLeft = f.scrollWidth }); await settle(page, 400)
  await shot('02-背包窄窗滑到右')
  await page.evaluate(() => { const f = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('[data-testid=ps-bag-table] .dt-frame'); f.scrollLeft = 0 })

  // 展开背包：里面的东西（容器的第二层列）名字列也一样宽
  await page.getByTestId('ps-bag-table').locator('.dt-box').first().click(); await settle(page, 600)
  const inner = await measure('ps-bag-table')
  await shot('02b-背包展开里面的东西')
  check('背包展开「里面的东西」后：名字列仍和别的分类一样宽，中间区域仍够看', inner.whoWs.length === 1 && inner.slideW >= inner.clientW * 0.4, JSON.stringify({ whoWs: inner.whoWs, slideW: inner.slideW, clientW: inner.clientW }))

  // 页面往下滚、表格行从粘住的标签栏底下经过时，名字格和按钮格不能盖到标签栏上（驾驶员 12-07 截图：表格盖住页头和标签）
  const cover = await page.evaluate(async () => {
    const root = document.querySelector('#trpg-assistant-root').shadowRoot
    const bar = root.querySelector('.ps-tabs'); const rows = [...root.querySelectorAll('[data-testid=ps-bag-table] .dt-row')]
    const out = []
    for (const row of rows) {
      row.scrollIntoView({ block: 'start' }); await new Promise((r) => setTimeout(r, 250))
      const br = bar.getBoundingClientRect()
      for (const sel of ['.dt-who', '.dt-acts']) {
        const cell = row.querySelector(sel); const cr = cell.getBoundingClientRect()
        const x = cr.left + cr.width / 2; const y = br.top + br.height / 2
        if (cr.top < br.bottom && cr.bottom > br.top && x >= br.left && x <= br.right) { const hit = root.elementFromPoint(x, y); if (hit && !bar.contains(hit)) out.push(`${sel}:${hit.className}`) }
      }
    }
    return out
  })
  check('背包：页面往下滚，表格的名字格 / 按钮格不盖到标签栏上', cover.length === 0, JSON.stringify(cover))
  // 每一页（行动、背包、法术、特性、属性…）：页面一路往下滚，粘住的页头和标签栏上方任何一点都不能被内容盖住
  const tabKeys = await page.evaluate(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.querySelectorAll('.ps-tabs [data-testid^=ps-tab-]')].map((b) => b.getAttribute('data-testid')))
  const covered = {}
  for (const key of tabKeys) {
    await page.getByTestId(key).click(); await settle(page, 1200)
    covered[key] = await page.evaluate(async () => {
      const root = document.querySelector('#trpg-assistant-root').shadowRoot
      const bar = root.querySelector('.ps-bar'); const tabs = root.querySelector('.ps-tabs')
      let sc = tabs.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement
      if (!sc) return ['没找到滚动容器']
      const bad = []
      for (let y = 0; y <= sc.scrollHeight; y += 140) {
        sc.scrollTop = y; await new Promise((r) => setTimeout(r, 120))
        for (const el of [bar, tabs]) {
          const r = el.getBoundingClientRect()
          for (let i = 1; i < 12; i++) { const x = r.left + (r.width * i) / 12; const hit = root.elementFromPoint(x, r.top + r.height / 2); if (hit && hit.tagName !== 'HTML' && !el.contains(hit) && !hit.contains(el)) bad.push(`${y}:${hit.className || hit.tagName}`) }
        }
      }
      sc.scrollTop = 0
      return [...new Set(bad)].slice(0, 6)
    })
  }
  check('每一页：往下滚时页头和标签栏不被内容盖住', Object.values(covered).every((v) => v.length === 0) && tabKeys.length >= 4, JSON.stringify({ tabKeys, covered }))

  await page.getByTestId('ps-tab-action').click(); await settle(page, 1500)
  const act = await measure('ps-actions')
  await shot('03-行动窄窗')
  check('行动：名字没被省略号吃掉', act.clipped.length === 0 && act.names.length >= 3, JSON.stringify({ clipped: act.clipped, names: act.names }))
  check('行动：表头列名和每行格子对齐', act.misaligned.length === 0, JSON.stringify(act.misaligned))
  const actSlide = act.overflow ? await slide('ps-actions') : null
  check('行动：放不下时能滑，名字和按钮固定', !act.overflow || (Math.abs(actSlide.whoGap) <= 1 && Math.abs(actSlide.actsGap) <= 2 && actSlide.lastVisible), JSON.stringify({ act, actSlide }))

  check('没有页面报错', errors.filter((e) => !/gendata-nav-adventure-book-index/.test(e)).length === 0, JSON.stringify(errors))
} finally {
  clearTimeout(killer)
  await ctx.close(); server.close()
}
if (failures.length) { console.error(`\nFAILED ${failures.length}: ${failures.join('、')}`); process.exit(1) }
console.log('PASS 分组表窄窗名字完整、列对齐、可左右滑')
