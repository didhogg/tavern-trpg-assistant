// P8 UNIT 1，底图用仓库测试图，现场生成要素和队员。
import { mkdir, writeFile } from 'node:fs/promises'
import { startStatic, root } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase } from './chain-common.mjs'

if (!process.env.SKIP_BUILD) await buildAll()
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const [, browser, options] = engines.find(([name]) => name === engine)
const shots = `${root}work/p8-u1/shots-${engine}`
await mkdir(shots, { recursive: true })
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, 8 * 60_000)

const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await browser.launchPersistentContext(freshFromBase(engine, 'p8-u1-position'), { ...options, viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e.message ?? e).slice(0, 300)))
const results = []
const check = (name, ok, extra = '') => { results.push({ name, ok: !!ok, extra }); console.log(`${ok ? '✔' : '✘'} ${name}${ok ? '' : `  ${extra}`}`) }
const pinia = `(() => [...document.querySelector('#trpg-assistant-root').shadowRoot.children].map(e => e.__vue_app__).find(Boolean).config.globalProperties.$pinia)()`
const ev = (code) => page.evaluate(`(async () => { const p = ${pinia}; const camp = p._s.get('campaign'); const map = p._s.get('map'); const app = p._s.get('app'); return (${code}) })()`)
const settle = (ms = 400) => page.waitForTimeout(ms)
const shot = (name) => page.screenshot({ path: `${shots}/${name}.png` })
const tid = (id) => page.locator(`[data-testid="${id}"]`)
const pe = () => page.evaluate(() => document.body.style.pointerEvents)
async function pickSelect(testid, label) {
  await tid(testid).first().click(); await settle(250)
  await page.locator('.trpg-select-item', { hasText: label }).first().click(); await settle(400)
  return (await pe()) === ''
}
/** MoreMenu：点开 → 点菜单项。 */
async function pickMenu(trigger, label) {
  await trigger.click(); await settle(250)
  await page.getByRole('menuitem', { name: label }).first().click(); await settle(400)
}
/** 场景像素 → 屏幕点（按画布视野线性换算；图片地图精确，小范围瓦片近似）。 */
async function screenOf(x, y) {
  const vb = JSON.parse(await ev('JSON.stringify(map.viewBounds)'))
  const box = await tid('map-canvas').boundingBox()
  return { x: box.x + ((x - vb.minX) / (vb.maxX - vb.minX)) * box.width, y: box.y + ((y - vb.minY) / (vb.maxY - vb.minY)) * box.height }
}
try {
  await page.goto(url)
  await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.evaluate(() => { localStorage.removeItem('trpg-assistant:map-view-v1'); localStorage.setItem('trpg-assistant:window', JSON.stringify({ x: 16, y: 16, w: 1248, h: 868 })) })
  await page.reload(); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click()
  await ev("camp.startNew({ruleId:'dnd5e2014', name:'无内核'})")
  const nav = page.locator('.trpg-window nav')
  await nav.getByRole('button',{ name:'地图', exact:true }).click()
  check('无内核可打开地图，成员来源空', await ev("!camp.workspace.data.kernel && !map.members.length && map.focused.name === '我'"))
  await nav.getByRole('button',{ name:'首页', exact:true }).click()
  await ev(`(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) { const a = await h.offlineAudit(id); if (a.set?.status !== 'installed' || a.ok !== a.planFiles) await h.install(id) }
    await camp.startWith(s => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '位置测试', codeSet: 'cn' }))
    await app.svc().backend.kernel.enter(camp.owner.ownerKey)
  })()`)
  await settle(800)
  await page.locator('.trpg-window nav').getByRole('button', { name: '地图', exact: true }).click(); await settle(800)

  await ev(`map.create({name:'空图',parent:null})`)
  check('空图禁放', await tid('map-position-place').isDisabled())
  await ev(`(async () => {
    const blob = await (await fetch('/tests/fixtures/p8-1-floor.svg')).blob()
    const mapWithImage = async (input, file) => { const id = await map.create(input); await map.placeFile(file, { scene: id, level: map.scenes.find((s) => s._id === id).levels[0]._id, as: 'base' }); map.open(id); return id } // 正式入口：建图 + 放底图（和地图设置同一条路）
    const image = new File([blob], 'floor.svg', { type:'image/svg+xml' })
    const city = await mapWithImage({ name:'测试城', parent:null }, image)
    const child = await mapWithImage({ name:'旅馆', parent:city }, image)
    map.open(city)
    const item = (name,type,coordinates,props={}) => ({type:'Feature', id:name, properties:{name,...props}, geometry:{type,coordinates}})
    const layer = (kind,...features) => ({name:kind,kind,space:'px',data:{type:'FeatureCollection',features}})
    map.addLayers(city,[
      layer('place', item('客栈','Point',[600,450],{to:[child]}), item('旅店','Point',[650,430]),item('码头','Point',[920,580])),
      layer('road',item('长街','LineString',[[100,520],[1100,520]])),
      layer('region',item('海区','Polygon',[[[280,160],[680,160],[680,680],[280,680],[280,160]]]),item('邻区','Polygon',[[[680,160],[1120,160],[1120,680],[680,680],[680,160]]])),
    ])
  })()`)
  await settle(750)
  async function clickMap(x,y) {
    const pt = await screenOf(x,y)
    await page.mouse.click(pt.x,pt.y)
    await settle(250)
  }
  await tid('map-position-place').click()
  await clickMap(470,420)
  check('无队员显示我', (await tid('map-position').innerText()).includes('我') && !await tid('map-groups').count())
  await ev(`(async () => {
    const roster = p._s.get('people')
    for (const name of ['盖尔','艾琳','托姆']) await roster.addBlank(name,'party')
  })()`)
  await settle(800)
  const pin = page.locator('.map-stamp[data-who="party"]')
  check('真实队伍名单和人数', await pin.innerText().then(s => s.includes('3')))
  async function drag(x,y,alt=false) {
    const b = await pin.boundingBox()
    const pt = await screenOf(x,y)
    if (alt) await page.keyboard.down('Alt')
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    await page.mouse.down()
    await page.mouse.move(pt.x,pt.y,{steps:8})
    await page.mouse.up()
    if (alt) await page.keyboard.up('Alt')
    await settle(300)
  }
  await drag(610,450)
  check('拖动吸附、位置链',await ev("map.party.at?.endsWith('/客栈') && map.nearby[0].direction==='原地' && map.nearby[0].distancePercent===0 && map.chain.join('/') === '客栈/海区/测试城'"))
  await drag(663,430,true)
  check('Alt 自由放',await ev('!map.party.at && map.party.point.x > 650'))
  await page.keyboard.press('Control+z')
  await settle(250)
  check('撤销',await ev("map.party.at?.endsWith('/客栈')"))
  const ring = page.locator('.map-radius')
  check('默认不画',!(await ring.count()))
  await tid('map-percent').fill('1.25')
  await tid('map-percent').press('Enter')
  check('手填图宽百分比', await ev('map.party.radius === 0.0125'))
  const slider = tid('map-radius')
  const box = await slider.boundingBox()
  await page.mouse.move(box.x+box.width*0.2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*0.4,box.y+box.height/2)
  await settle(200)
  check('调整时画圈',await ring.count()===1)
  await page.mouse.up()
  await settle(1400)
  check('松手后隐藏',!(await ring.count()) && await ev('map.party.radius > 0.2'))
  await slider.press('ArrowRight')
  check('键盘调节显示',await ring.count()===1)
  await tid('map-near').locator('.trpg-check').first().click()
  await settle(1500)
  check('取消勾选后常显',await ring.count()===1)
  const near = page.locator('.map-near-list')
  const move = () => tid('map-detail-actions').getByRole('button',{name:/移.*到这里/}).click()
  await tid('map-near-filter').getByRole('button', { name: 'road', exact: true }).click()
  check('附近道路筛选',await near.locator('button').count()===1)
  await near.getByText('长街').click()
  await move()
  await clickMap(500,525)
  check('道路吸附',await ev('map.party.point.y === 520'),await ev('JSON.stringify([map.party,map.ui.picking,p._s.get("toast")?.toasts])'))
  await tid('map-near-filter').getByRole('button', { name: 'region', exact: true }).click()
  await near.getByText('邻区',{exact:true}).click()
  await move()
  await clickMap(550,420)
  check('选区外点仍等待',await ev('map.ui.picking'))
  await clickMap(710,440)
  check('区内落位',await ev("!map.ui.picking && map.chain.includes('邻区')"))
  await tid('map-near-filter').getByRole('button', { name: 'place', exact: true }).click()
  await near.getByText('客栈').click()
  await move()
  check('地点直接移动',await ev("map.party.at?.endsWith('/客栈')"))
  await pickMenu(tid('map-groups'),'原地展开')
  check('展开个人棋子',await page.locator('.map-stamp').count()===3)
  await pickSelect('map-subject','托姆')
  check('切换视角',await ev("map.focused.name==='托姆'"))
  await pickMenu(tid('map-groups'),'原地合回')
  const originalNearby = await ev("JSON.stringify(map.nearby.map(r=>r.key))")
  await pickMenu(tid('map-groups'),'拆出小队')
  await tid('map-group-page').getByRole('checkbox',{name:'盖尔'}).click()
  await pickSelect('group-target','在地图上点选')
  await tid('group-apply').click()
  await clickMap(920,580)
  check('拆出小队及附近重算',await ev("map.focused.name==='盖尔' && map.nearby[0].name==='码头'"))
  await pickSelect('map-subject','队伍')
  check('主队附近',await ev("JSON.stringify(map.nearby.map(r=>r.key))")===originalNearby && await ev("map.focused.who==='party'"))
  await ev("map.open(map.scenes.find(s=>s.name==='旅馆')._id)")
  check('跨图不带队', (await tid('map-position-move').innerText()).includes('带到这张图'))
  await tid('map-position-move').click()
  await clickMap(500,450)
  check('跨图位置链',await ev("map.chain.join('/')==='旅馆/海区/测试城'"))
  await pickSelect('map-subject','跳转')
  check('异图跳转',await ev("map.current.name==='测试城' && map.focused.name==='盖尔'"))
  await pickMenu(tid('map-groups'),'合并成队伍')
  await pickSelect('group-target','盖尔')
  await tid('group-apply').click()
  await settle(400)
  check('合并为全队',await ev('map.subjects.length===1 && map.focused.members.length===3 && !camp.workspace.data.map.groups.length'))
  await tid('map-fit').click()
  await settle(450)
  for (const [w,name] of [[1248,'wide'],[640,'mid'],[420,'stack']]) {
    const win = await page.locator('.trpg-window').boundingBox()
    const h = await page.locator('.trpg-resize').boundingBox()
    const x = h.x+h.width/2, y = h.y+h.height/2
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+w-win.width,y,{steps:12})
    await page.mouse.up()
    await settle(600)
    check(name,await tid('map-page').getAttribute('data-layout')===name && await tid('map-position').evaluate(el => el.scrollWidth <= el.clientWidth+1))
    await page.locator('.trpg-window').screenshot({path:shots+'/'+name+'.png'})
  }
  check('连续移动只撤销最近十步', await ev(`(() => {
    for (let i = 0; i < 11; i++) map.placeParty({ x: 100 + i, y: 100 })
    if (map.local.posHistory.length !== 10) return false
    for (let i = 0; i < 11; i++) map.undoPosition()
    return map.party.point.x === 100 && map.local.posHistory.length === 0
  })()`))
  check('没有页面报错', pageErrors.length === 0, pageErrors.join(' | '))
} catch (e) {
  console.error(e); check('脚本跑完', false, String(e).slice(0, 400))
  await shot('99-出错')
} finally {
  clearTimeout(killer)
  await writeFile(`${shots}/results.json`, JSON.stringify({ results, pageErrors }, null, 2))
  const bad = results.filter((r) => !r.ok)
  console.log(bad.length ? `FAILED ${bad.length}/${results.length}` : `ALL PASS ${results.length}`)
  await ctx.close(); server.close()
  process.exit(bad.length ? 1 : 0)
}
