// 自制包里的 5etools 格式书 / 冒险带地图（imageType map / mapPlayer、mapRegions）：地图目录读得出来（和官方包同一个后端、同一个目录格式）。
// 用法：node tests/e2e/library/p8-brew-maps.mjs（ENGINE=webkit 换 WebKit；E2E_DIST=别处 可另建构建目录）
import { check, failures } from '../helpers.mjs'
import { openLibrary } from './p55-ui-common.mjs'

const { ctx, page, server, svc, realErrors } = await openLibrary('brew-maps', { width: 1000, height: 760 })
page.setDefaultTimeout(120000)
try {
  const settled = () => svc(async (s) => { const c = s.backend.library.custom; for (let i = 0; i < 120; i++) { const p = await c.pending('cn'); if (!p.packs.length && !p.busy) return true; await new Promise((r) => setTimeout(r, 500)) } return false })
  const pack = await svc(async (s) => (await s.backend.library.custom.createPack('cn', { json: 'MAPBREW', full: '地图测试包', abbreviation: 'MB' }, { rule: 'dnd5e2014' })).id)
  const chapters = [
    { type: 'section', name: '第一章：港口', entries: [
      '港口很热闹。',
      { type: 'image', imageType: 'map', id: 'harbor-map', title: '港口全图', href: { type: 'external', url: 'https://example.invalid/harbor.png' }, width: 1000, height: 800,
        mapRegions: [{ area: 'dock', points: [[0, 0], [100, 0], [100, 100], [0, 100]] }] },
      { type: 'image', imageType: 'mapPlayer', title: '港口全图（玩家版）', href: { type: 'external', url: 'https://example.invalid/harbor-player.png' }, mapParent: { id: 'harbor-map' } },
      { type: 'entries', name: '码头', id: 'dock', entries: ['船。'] },
    ] },
  ]
  for (const kind of ['book', 'adventure']) {
    const blank = await svc((s, [pack, kind]) => s.backend.library.custom.blankEntry('cn', kind, { pack }), [pack, kind])
    await svc((s, [pack, blank, chapters, kind]) => s.backend.library.custom.saveEntry('cn', kind, { ...blank, name: kind === 'book' ? '港口手册' : '港口冒险' }, { pack, rule: 'dnd5e2014', attached: { data: chapters } }), [pack, blank, chapters, kind])
    check(`${kind} 存好后台整理完`, await settled())
  }
  // 地图 store 到地图页才建：先去一趟（只为建 store，不动数据）
  await page.evaluate(async ([P]) => { eval(P)._s.get('ui').go('map'); for (let i = 0; i < 50 && !eval(P)._s.get('map'); i++) await new Promise((r) => setTimeout(r, 100)); eval(P)._s.get('map') ?? (await import('/dist/index.js')) }, [(await import('./p55-ui-common.mjs')).P])
  const corpora = await svc((s) => s.backend.library.service.brewCorpora('cn-brew'))
  for (const kind of ['book', 'adventure']) {
    const row = (corpora[kind] ?? [])[0]
    check(`自制${kind === 'book' ? '书' : '冒险'}目录里有这一本`, !!row, JSON.stringify(corpora))
    if (!row) continue
    const r = await page.evaluate(async ([P, id, kind]) => { const map = eval(P)._s.get('map'); return map.libraryCorpusMaps('cn-brew', kind, id) }, [(await import('./p55-ui-common.mjs')).P, row.id, kind])
    check(`自制${kind === 'book' ? '书' : '冒险'}：地图目录 ok，主图 + 玩家版 2 条`, r.state === 'ok' && r.maps.length === 2, JSON.stringify(r).slice(0, 400))
    const main = r.maps?.find((m) => m.imageType === 'map')
    check('主图身份 = 作者编号，区块多边形原样，标题原样', main?.ref.map === 'harbor-map' && main.regions.length === 1 && main.title === '港口全图', JSON.stringify(main).slice(0, 300))
    check('玩家版靠 mapParent 配对到主图', r.maps?.find((m) => m.imageType === 'mapPlayer')?.parentKey === 'harbor-map')
  }
  // 整套资料列表（页签④ / 全局搜索）：官方 + 自制一起列
  const all = await page.evaluate(async ([P]) => { const map = eval(P)._s.get('map'); const a = await map.librarySetMaps('cn-brew'); return a.map((x) => `${x.prop}:${x.corpus}:${x.result.state}`) }, [(await import('./p55-ui-common.mjs')).P])
  check('整套自制资料列表：书和冒险各一本，状态 ok', all.filter((x) => x.endsWith(':ok')).length === 2, JSON.stringify(all))
} catch (e) {
  check('脚本没有抛错', false, String(e?.stack ?? e).slice(0, 600))
} finally {
  const bad = realErrors()
  check('没有页面报错', bad.length === 0, bad.join(' | '))
  await ctx.close(); server.close()
  console.log(failures.length ? `失败 ${failures.length} 项` : '全部通过')
  process.exit(failures.length ? 1 : 0)
}
