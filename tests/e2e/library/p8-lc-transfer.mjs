// P8-L 重构 L-C（设计稿 §8.5–§8.6，执行文档 §3）：统一导出三种形态、导入二选一归属、战役地图数据导入、跨卡同步、单存档附带地图、旧存档迁入书架。
//   ENGINE=chrome|webkit node tests/e2e/library/p8-lc-transfer.mjs
import { readFile, stat } from 'node:fs/promises'
import { deflateSync } from 'node:zlib'
import { fixture } from './p8-library-fixture.mjs'

/** 64×48 纯色 PNG（现场编码，不放二进制夹具）。 */
function png(w = 64, h = 48) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]) }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  const raw = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: w }, () => [180, 150, 100]).flat())])))
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const PNG = png()
const item = (page, text) => page.locator('.trpg-dropdown__item', { hasText: text }).first()

await fixture('lc', async ({ page, ev, settle, tid, modal, row, closeModal, rowMenu, newBlank, check, widths, shot, toastText }) => {
  const mrow = (name) => tid('map-manage-row').filter({ has: page.locator('.map-mrow__name', { hasText: new RegExp(`^${name}$`) }) })
  async function openManage() { if (!(await tid('map-manage').count())) { await tid('map-manage-btn').click(); await settle(900) } }

  // 准备：码头存入书架并让本战役改用它，再画一笔（本战役有改动）
  await newBlank('码头')
  await openManage(); await mrow('码头').locator('.map-mrow__line').click(); await settle(400)
  await tid('map-manage-push-new').click(); await settle(900)
  for (let i = 0; i < 2; i++) { await tid('push-next').click(); await settle(900) }
  await tid('map-push-switch').click(); await tid('push-next').click(); await settle(1300)
  await closeModal()
  const dock = await ev("map.scenes.find(s => s.name === '码头')._id")
  await ev(`(async () => { map.open(${JSON.stringify(dock)}); map.drawFeature('place', { type: 'Point', coordinates: [120, 90] }, { name: '渔市' }); await camp.flush() })()`)
  await settle(700)

  // ── 统一导出：左栏 [⋯] 导出…（形态①：没有子图 = 不出现树列表） ──
  await rowMenu('码头', '导出…')
  await settle(900)
  check('形态①：单图导出直达，没有树列表', (await tid('map-export').getAttribute('data-form')) === '1' && !(await tid('map-export-row').count()))
  check('写出地图本体摘要', (await tid('map-export-body').innerText()).includes('地图本体（必带）'))
  check('局面状态没有时灰掉写「没有」', (await tid('map-export-state').innerText()).includes('没有'))
  await shot('导出-单图')
  await widths('导出-单图-')
  const download = page.waitForEvent('download')
  await tid('map-export-ok').click()
  const file = await download
  await settle(800)
  check('导出 .trpgsave', file.suggestedFilename().endsWith('.trpgsave'), file.suggestedFilename())

  // ── 子图：形态②（树合集） ──
  await rowMenu('码头', '新建子地图…'); await settle(700)
  await tid('map-name').fill('鱼仓'); await tid('map-submit').click(); await settle(1200)
  await rowMenu('码头', '导出…'); await settle(900)
  check('形态②：带子图 = 子树多选', (await tid('map-export').getAttribute('data-form')) === '2' && (await tid('map-export-row').count()) === 2)
  await tid('map-export-override').first().click(); await settle(300)
  check('[随全局 ▾] 原地下拉单图覆盖', (await tid('map-export-override-box').count()) === 1)
  await tid('map-export-override-box').locator('label').first().click(); await settle(300)
  check('改完显示 [已单独设]', (await tid('map-export-override').first().innerText()).includes('已单独设'))
  await tid('map-export-reset').click(); await settle(300)
  await tid('map-export-only-root').click(); await settle(300)
  check('[仅选本图]', (await tid('map-export-ok').innerText()).includes('1 张'))
  await shot('导出-子树')
  await closeModal()

  // ── 形态③：地图集导出（集 [⋯] → 导出地图集…） ──
  await openManage()
  await tid('map-atlas-more').first().click(); await settle(300)
  await item(page, '导出地图集…').click(); await settle(900)
  check('形态③：整集的树', (await tid('map-export').getAttribute('data-form')) === '3')
  await tid('map-export-none').click(); await settle(300)
  check('[全不选] 后不能导出', await tid('map-export-ok').isDisabled())
  await shot('导出-地图集')
  await closeModal()

  // ── 导入：顶栏 [+ 导入] → 导入与跨战役同步；图片走「放到哪里」二选一，默认仅当前战役 ──
  await tid('map-import-btn').click(); await settle(900)
  check('两个页签', (await tid('map-transfer').innerText()).includes('从其他战役同步'))
  await shot('导入同步')
  await widths('导入同步-')
  await tid('map-transfer-file').setInputFiles({ name: '灯塔.png', mimeType: 'image/png', buffer: PNG })
  await settle(1500)
  check('「放到哪里」默认仅保存在当前战役', await tid('map-owner-branch').isChecked())
  await tid('map-owner-library').check(); await settle(300)
  await shot('导入-放到哪里')
  await tid('map-name').fill('灯塔')
  await tid('map-submit').click(); await settle(1800)
  check('选「存入地图库书架」= 进书架并放入本战役', await ev("lib.bases.some(b => b.name === '灯塔') && !!map.sceneMark(map.scenes.find(s => s.name === '灯塔')._id).map"), await toastText())

  // ── 导入战役地图数据（.trpgsave）：校验查重，只写本战役 ──
  await tid('map-import-btn').click(); await settle(900)
  await tid('map-transfer-file').setInputFiles({ name: file.suggestedFilename(), mimeType: 'application/octet-stream', buffer: await readFile(await file.path()) }); await settle(1500)
  check('读出要写入的地图', (await tid('map-transfer-job').count()) >= 1, await toastText())
  await tid('map-transfer-ok').click(); await settle(1000)
  check('战役地图数据只写本战役（书架不新增）', await ev("lib.bases.filter(b => b.name === '码头').length === 1"), await toastText())
  await closeModal()

  // ── 跨卡同步：别的卡用同一张书架图并改过 → 按书架地图编号找到 ──
  await ev(`(async () => {
    const o = { ownerKey: 'char:别卡.png', ownerLabel: '别卡' }
    const svc = app.svc().campaign
    await app.svc().backend.starter.startCampaign({ ...o, ruleId: 'dnd5e2014', name: '别卡战役', codeSet: 'cn' })
    const r = camp.workspace.data.map.refs.find(x => x.map === ${JSON.stringify(dock)})
    await svc.updateData(o.ownerKey, d => ({ ...d, map: { refs: [r], patches: { [r.map]: { scene: { name: '旧码头' } } } } }))
    await svc.branch(o.ownerKey, '别卡有图')
  })()`)
  await tid('map-import-btn').click(); await settle(900)
  await tid('map-transfer').getByRole('button', { name: '从其他战役同步', exact: true }).click(); await settle(1500)
  check('跨全部角色卡扫到同一张书架图', (await tid('map-transfer-source').count()) >= 1 && (await tid('map-transfer-source').first().innerText()).includes('别卡'))
  await shot('跨战役同步')
  await tid('map-transfer-check').click(); await settle(1200)
  await tid('map-transfer-ok').click(); await settle(1000)
  check('同步只写本战役', await ev(`map.scenes.find(s => s._id === ${JSON.stringify(dock)})?.name === '旧码头'`), await toastText())
  await closeModal()

  // ── 单个存档导出：默认勾「附带用到的地图库版本与图片」 ──
  await ev('(async () => { await camp.flush(); await camp.save() })()')
  async function exportSave(withBase) {
    await tid('save-chip').click()
    await tid('save-drawer').getByText('导出…', { exact: true }).first().click()
    await settle()
    if (!withBase) await tid('export-with-maps').click()
    const pending = page.waitForEvent('download')
    await modal.getByRole('button', { name: '导出', exact: true }).click()
    const saved = await pending
    await settle()
    await closeModal()
    return (await stat(await saved.path())).size
  }
  const bundled = await exportSave(true), lean = await exportSave(false)
  check('附带地图的单档更大', bundled > lean, [bundled, lean])

  // ── 旧存档迁入书架：先自动存「迁移前」，[暂不升级] 记本机，地图管理顶部手动入口 ──
  await ev(`(async () => { camp.updateData(d => ({ ...d, map: { ...d.map, scenes: (d.map.scenes || []).map(s => ({ ...s, flags: { ...s.flags, 'trpg-assistant': { ...(s.flags?.['trpg-assistant'] || {}), born: undefined } } })) } })); await camp.flush() })()`)
  await settle(900)
  check('旧版内嵌地图被认出来', await ev('map.legacy.length >= 1'))
  // 打开有旧版内嵌地图的战役：自动弹一次「批量存入书架预览」
  await tid('map-migrate').waitFor({ timeout: 10_000 }).catch(() => undefined)
  check('自动弹出批量存入书架预览', await tid('map-migrate').isVisible())
  await settle(1200)
  check('先自动存档', (await tid('map-migrate-backup').innerText()).includes('已先自动存档'))
  await shot('迁入书架')
  await widths('迁入书架-')
  await tid('map-migrate-skip').click(); await settle(600)
  check('[暂不升级] 记在本机，书架不变', await ev('map.migrationPref.skipMigrate && !lib.bases.some(b => b.name === "鱼仓")'), await toastText())
  await openManage()
  check('地图管理顶部手动入口', (await tid('map-manage-legacy').innerText()).includes('旧版内嵌地图'))
  await tid('map-manage-legacy-open').click(); await settle(1500)
  await tid('map-migrate-ok').click(); await settle(1500)
  check('确认后存入书架、编号不变', await ev('lib.bases.some(b => b.name === "鱼仓") && !map.legacy.length'), await toastText())
  void row
})
