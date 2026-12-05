// 用官方资料和作者实际导入问答走出两份概览，再核对存档里的取下 / 补回。
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'
import { answerImport } from './ask-helper.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engineName = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, type, options] = engines.find((e) => e[0] === engineName)
const { server, url } = await startStatic({ port: E2E_PORT })
const shots = `${process.cwd()}/work/p6-ui/shots-origins-grants-${engineName}`
await mkdir(shots, { recursive: true })
const ctx = await type.launchPersistentContext(freshFromBase(engineName, 'p6-r-origins-grants'), {
  ...options, viewport: { width: 1480, height: 1040 },
})
const page = await ctx.newPage()
page.setDefaultTimeout(25_000)
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children]
  .map(c => c.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const person = async () => page.evaluate((p) => {
  const { sheet, id } = eval(p)._s.get('person')
  return { id, items: sheet.items, off: sheet.off }
}, pinia)
const nav = () => page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true })
const dialog = page.getByTestId('origins-dialog')
const overview = page.getByTestId('origins-grants')
const group = (id) => overview.getByTestId(`origin-grant-${id}`)
const featName = '八面玲珑之恩惠'
const shelter = /庇护/
const screenshot = (name) => page.screenshot({ path: `${shots}/${name}.png` })

async function importOrigin(kind, search, match, answers) {
  await dialog.getByTestId(`ps-build-pick-${kind}`).click()
  await page.getByTestId('ip-search').fill(search)
  await page.getByTestId('ip-row').filter({ hasText: match }).first().click()
  await page.getByTestId('ip-add').click()
  await page.getByTestId('import-ask').waitFor()
  const steps = await answerImport(page, answers)
  assert.ok(steps.some(step => step.done), JSON.stringify(steps))
  await page.waitForFunction(([p, k]) => eval(p)._s.get('person').sheet?.items.some(item => item.type === k), [pinia, kind])
}
async function selectOrigin(kind) {
  await dialog.getByTestId(`ps-build-${kind}`).click({ position: { x: 8, y: 10 } })
  await overview.waitFor()
}
async function boot() {
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
}

try {
  await page.goto(url)
  await boot()
  await page.evaluate(async p => {
    const camp = eval(p)._s.get('campaign')
    await camp.startWith(s => s.backend.starter.startCampaign({
      ...camp.owner, ruleId: 'dnd5e2014', name: '种族背景概览回归', codeSet: 'cn',
    }))
  }, pinia)
  const handle = await page.locator('.trpg-resize').boundingBox()
  await page.mouse.move(handle.x + 10, handle.y + 10)
  await page.mouse.down()
  await page.mouse.move(handle.x + 170, handle.y + 190, { steps: 6 })
  await page.mouse.up()
  await nav().click()
  await page.getByRole('button', { name: '新建', exact: true }).click()
  await page.getByRole('menuitem', { name: '直接新建（空白人物卡）' }).click()
  await page.getByTestId('ps-origins-edit').click()
  await importOrigin('race', '人类', /人类\s*\(变体\).*PHB/, {
    prefer: { '属性值加成': ['力量', '敏捷'], '技能熟练': ['驯兽'], '语言熟练项': ['精灵语'], '专长': [featName] },
  })
  await selectOrigin('race')
  const raceFeat = group('features').locator('li').filter({ hasText: featName })
  await raceFeat.waitFor()
  assert.ok(await group('features').evaluate((section) => section.open))
  const featureId = (await raceFeat.getAttribute('data-grant-id')).slice('item:'.length)
  assert.ok(await dialog.getByTestId('origins-race-base').isVisible())
  assert.match(await group('abilities').innerText(), /力量 \+1[\s\S]*敏捷 \+1/)
  assert.match(await group('proficiencies').innerText(), /驯兽[\s\S]*通用语[\s\S]*精灵语/)
  assert.match(await group('other').innerText(), /中型[\s\S]*30/)
  assert.equal(await group('other').getByTestId('origin-grant-title').count(), await group('other').locator('li').count())
  for (const [type, title] of [['Size', '体型'], ['CreatureType', '生物类型'], ['movement', '速度']]) {
    assert.equal(await group('other').locator(`[data-grant-type="${type}"]`).getByTestId('origin-grant-title').innerText(), title)
  }
  assert.match(await group('other').locator('[data-grant-type="movement"]').innerText(), /速度\s*步行 30 尺/)
  await group('other').locator('[data-grant-type="movement"]').scrollIntoViewIfNeeded()
  await screenshot('04-其他项目标题')
  assert.deepEqual(await group('features').locator('li').evaluateAll(rows => rows.map(row => row.querySelector('.grant-copy').firstElementChild.textContent.trim())), [featName])
  const featSummary = await raceFeat.getByTestId('origin-grant-summary').innerText()
  assert.match(featSummary, /[\u3400-\u9fff]{2}/)
  assert.ok(await raceFeat.getByRole('button', { name: `查看${featName}的资料` }).isVisible())
  await raceFeat.scrollIntoViewIfNeeded()
  await screenshot('01-变体人类')
  // 说明条目仍在作者数据里，过滤发生于概览。
  assert.ok((await person()).items.some(item => item.flags?.plutonium?.page === 'raceFeature' && item.name === 'Age'))
  await dialog.getByTestId('origins-tab-info').click()
  await dialog.getByText(/年龄/, { exact: false }).first().waitFor()
  await dialog.getByTestId('origins-tab-overview').click()

  await raceFeat.getByTestId('origin-grant-take').click()
  await raceFeat.getByTestId('origin-grant-restore').waitFor()
  assert.ok(!(await person()).items.some(item => item.id === featureId))
  assert.match(await raceFeat.getAttribute('class'), /grant-row--off/)
  assert.equal(await raceFeat.getByTestId('origin-grant-summary').innerText(), featSummary)
  await raceFeat.scrollIntoViewIfNeeded()
  await screenshot('02-已取下')
  // 用存档读回的完整基准恢复名称、摘要和分类，不能靠浮窗里的旧状态。
  await page.evaluate(async p => {
    const camp = eval(p)._s.get('campaign')
    if (!await camp.save()) throw Error('未能保存战役')
  }, pinia)
  const { id: who } = await person()
  await page.reload()
  await boot()
  await nav().click()
  await page.getByTestId('pp-row').first().click()
  await page.getByTestId('ps-head').waitFor()
  assert.equal((await person()).id, who)
  await page.getByTestId('ps-origins-edit').click()
  await selectOrigin('race')
  assert.equal(await raceFeat.getByTestId('origin-grant-summary').innerText(), featSummary)
  await raceFeat.getByTestId('origin-grant-restore').click()
  await raceFeat.getByTestId('origin-grant-take').waitFor()
  assert.ok((await person()).items.some(item => item.id === featureId))
  assert.equal((await person()).off.length, 0)
  const speed = group('other').locator('li').filter({ hasText: /30/ })
  await speed.getByTestId('origin-grant-take').click()
  await speed.getByTestId('origin-grant-restore').waitFor()
  assert.equal(await speed.getByTestId('origin-grant-title').innerText(), '速度')
  assert.ok((await person()).off.some((row) => row.part === 'system.movement.speeds.walk'))
  await speed.getByTestId('origin-grant-restore').click()
  await speed.getByTestId('origin-grant-take').waitFor()
  assert.equal((await person()).off.length, 0)
  console.log('PASS 变体人类分类、资料页、正文摘要、专长取下 / 刷新 / 补回、速度取下 / 补回')

  await importOrigin('background', '侍僧', /^侍僧/, {
    preferNo: ['自定义背景：技能'], prefer: { '语言 / 工具熟练': ['巨人语', '地精语'] },
  })
  await selectOrigin('background')
  const bg = group('features').locator('li').filter({ hasText: shelter })
  await bg.waitFor()
  assert.ok((await bg.getByTestId('origin-grant-summary').innerText()).length > 12)
  const prof = (await group('proficiencies').locator('li').allTextContents()).map(text => text.trim())
  assert.ok(prof.some(label => /洞悉/.test(label)) && prof.some(label => /宗教/.test(label)), JSON.stringify(prof))
  assert.ok(prof.some(label => /巨人语/.test(label)) && prof.some(label => /地精语/.test(label)), JSON.stringify(prof))
  assert.equal(new Set(prof).size, prof.length)
  await bg.scrollIntoViewIfNeeded()
  await screenshot('03-侍僧')
  console.log('PASS 侍僧背景特性、正文摘要、技能和语言不重复')
} finally {
  await ctx.close()
  server.close()
}
