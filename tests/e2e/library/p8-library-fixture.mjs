import { mkdir } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

/** before：开战役之前跑（没开战役 = 地图页是书架单页）。 */
export async function fixture(key, body, before) {
  if (!process.env.SKIP_BUILD) await buildAll()
  const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
  const [, browser, options] = engines.find(([name]) => name === engine)
  const shots = `${root}/work/p8-${key}/shots-${engine}`
  await mkdir(shots, { recursive: true })
  const killer = setTimeout(() => {
    console.error('超时 8 分钟')
    process.exit(2)
  }, 8 * 60_000)

  const { server, url } = await startStatic({ port: Number(process.env.MAP_TEST_PORT) || E2E_PORT })
  const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-' + key), {
    ...options,
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(30_000)
  const pageErrors = []
  page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
  const results = []
  const check = (name, ok, extra = '') => {
    results.push({ name, ok: !!ok, extra })
    console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`)
  }
  const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
  const ev = (code) =>
    page.evaluate(
      `(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const lib = p._s.get('mapLibrary'); const app = p._s.get('app'); return (${code}) })()`
    )
  const settle = (ms = 400) => page.waitForTimeout(ms)
  const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
  const tid = (id) => page.locator(`[data-testid="${id}"]`)
  const modal = page.locator('.trpg-modal')
  const pe = () => page.evaluate(() => document.body.style.pointerEvents)
  const row = (name) => page.locator('[data-testid="map-tree"] .map-row', { has: page.locator('.map-row__label', { hasText: new RegExp(`^${name}$`) }) })
  /** 地图管理顶部的两个视角。 */
  const seg = (name) => tid('map-manage-switch').getByRole('button', { name, exact: true })
  const toastText = () =>
    page
      .locator('.trpg-toast')
      .allInnerTexts()
      .then((a) => a.join(' | '))
  async function closeModal() {
    for (let i = 0; i < 4 && (await modal.count()); i++) {
      await page.locator('.trpg-modal__close').first().click()
      await settle(400)
    }
  }
  const boot = async () => {
    await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  }
  async function toMap() {
    if (!(await page.evaluate(`${pinia}._s.get('ui').windowOpen`))) {
      await page.locator('.trpg-ball').click()
      await settle(600)
    }
    await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click()
    await settle(900)
  }
  /** 下拉菜单：真点选项，等稳定再读，确认弹层关了（开发规范 §5.3）。 */
  async function rowMenu(name, label) {
    await row(name).locator('[data-testid="map-row-more"]').click()
    await settle(300)
    const items = (await page.locator('.trpg-dropdown__item').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim())
    if (label) await page.locator('.trpg-dropdown__item', { hasText: label }).first().click()
    else await page.keyboard.press('Escape')
    await settle(500)
    return items
  }
  async function pickSelect(testid, label) {
    await tid(testid).click()
    await settle(250)
    await page.locator('.trpg-select-item', { hasText: label }).first().click()
    await settle(400)
    return (await pe()) === ''
  }
  async function confirmOk() {
    await page.locator('[data-testid="confirm-page"] .trpg-btn--primary, [data-testid="confirm-page"] .trpg-btn--danger').first().click()
    await settle(700)
  }
  /** 新建空白图（左栏 [+] → 新建空白地图…；新地图默认只放当前战役，驾驶员 12-14）。 */
  async function newBlank(name) {
    // 窄档截图以后插件窗口不会自己放大回去：左栏收成耳标时先点耳标打开
    if (!(await tid('map-new-top').isVisible())) { await tid('map-ear-left').first().click(); await settle(500) }
    await tid('map-new-top').click()
    await settle(300)
    await page.locator('.trpg-dropdown__item', { hasText: '新建空白地图' }).first().click()
    await settle(600)
    await tid('map-name').fill(name)
    await tid('map-submit').click()
    await page.waitForFunction(`!document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-modal')`, null, { timeout: 30_000 })
    await settle(900)
  }
  const featureId = (name) =>
    ev(
      `(() => { for (const l of map.allLayers) { const f = l.features.find(x => x.properties.name === ${JSON.stringify(name)}); if (f) return { layer: l.id, id: f.id, key: l.id + '/' + f.id } } return null })()`
    )

  try {
    await page.goto(url)
    await boot()
    await page.evaluate(() => {
      localStorage.removeItem('trpg-assistant:map-view-v1')
      localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 }))
    })
    await page.reload()
    await boot()
    await toMap()
    if (before) await before({ page, ev, settle, shot, tid, modal, check, toastText })

    await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '地图管理测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
    await settle(1200)
    await toMap()
    /** 宽 / 中 / 窄三档截图（prefix 区分是哪一页）。 */
    async function widths(prefix = '') {
      for (const [w, h] of [
        [1280, 900],
        [800, 800],
        [390, 844],
      ]) {
        await page.setViewportSize({ width: w, height: h })
        await settle(600)
        await shot(`${prefix}${w}`)
        if (await modal.count()) check(`${prefix}弹窗无横向越界 ${w}`, await modal.first().evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
        else check(`${prefix}页面无横向越界 ${w}`, await page.evaluate(() => { const r = document.querySelector('#trpg-assistant-root').shadowRoot.querySelector('.trpg-content'); return !r || r.scrollWidth <= r.clientWidth + 1 }))
      }
      await page.setViewportSize({ width: 1280, height: 900 })
      await settle(500)
      // 视口缩窄时插件窗口跟着收窄，放宽视口它不会自己放大：拖右下角把窗口拉回原来的大小（同用户手动拖）
      const grip = await page.locator('.trpg-resize').boundingBox()
      if (grip) {
        await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2)
        await page.mouse.down()
        await page.mouse.move(1262, 882, { steps: 8 })
        await page.mouse.up()
      }
      await settle(700)
    }
    await body({ page, ev, settle, shot, tid, modal, row, seg, toastText, closeModal, rowMenu, pickSelect, confirmOk, newBlank, featureId, check, widths })
    check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
  } catch (e) {
    check('脚本跑完', false, String(e?.stack ?? e).slice(0, 1200))
    await shot('fail').catch(() => undefined)
  }
  const failed = results.filter((r) => !r.ok)
  console.log(`${engine} p8-${key}: ${failed.length ? `FAIL ${failed.length}/${results.length}` : `ALL PASS ${results.length}`}`)
  clearTimeout(killer)
  await ctx.close()
  server.close()
  process.exit(failed.length ? 1 : 0)
}
