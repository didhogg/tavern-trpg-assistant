// 单元 1 第 ④ 步：「复制一份」出来的人和原来的人比（同一套比法 compare.mjs）：应当只差名字（编号已按「指的是什么」换成标签）。
//   perl -e 'alarm 480; exec @ARGV' node tools/p6-ref/copy-check.mjs     报告 work/p6-ref/copy-check/report.md
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { root, startStatic } from '../../tests/e2e/library/static.mjs'
import { E2E_PORT, engines, freshFromBase } from '../../tests/e2e/library/chain-common.mjs'
import { settle } from '../../tests/e2e/helpers.mjs'
import { compareActors, diffReport } from './compare.mjs'

const out = join(root, 'work/p6-ref/copy-check'); await mkdir(out, { recursive: true })
const [, type, options] = engines[0]
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await type.launchPersistentContext(freshFromBase('chrome', 'p6-copy-check'), { ...options, viewport: { width: 1280, height: 860 } })
const page = await ctx.newPage(); page.setDefaultTimeout(4 * 60_000)
const pinia = `(() => { const h = document.querySelector('#trpg-assistant-root'); return [...h.shadowRoot.children].map((c) => c.__vue_app__).find(Boolean).config.globalProperties.$pinia })()`
let code = 1
try {
  await page.goto(url); await page.waitForFunction(`!!(${pinia})._s.get('app')?.booted`)
  await page.locator('.trpg-ball').click(); await settle(page, 500)
  // 用户的路：真实战役里建一个牧师（作者导入，带特性 / 法术 / 装备），在人物列表行 ⋯ 点「复制一份」
  await page.evaluate(async (P) => {
    const h = await import('/work/e2e-lib/harness.js')
    const ps = eval(P); const camp = ps._s.get('campaign'); const be = ps._s.get('app').svc().backend
    await camp.startWith((s) => s.backend.starter.startCampaign({ ...camp.owner, ruleId: 'dnd5e2014', name: '复制核对', codeSet: 'cn' }))
    const owner = camp.owner.ownerKey
    const { plan } = await h.pickChainEntries(await be.kernelSave.libraryOf(owner), 'cleric')
    await be.kernel.enter(owner)
    await camp.backendWrite((k) => be.people.build(k, { name: '安娜', items: ['race', 'background', 'class'].map((key) => plan[key].ref) }, { category: 'party' }))
  }, pinia)
  await page.locator('.trpg-window nav').getByRole('button', { name: '人物', exact: true }).click(); await settle(page, 1000)
  await page.locator('.pp-row', { hasText: '安娜' }).first().getByRole('button', { name: /的更多操作/ }).click()
  await page.getByRole('menuitem', { name: '复制一份' }).click(); await settle(page, 3000)
  const pair = await page.evaluate(async (P) => {
    const ps = eval(P); const be = ps._s.get('app').svc().backend; const owner = ps._s.get('campaign').owner.ownerKey
    const { session } = await be.people.deps.runtime.session(owner)
    const all = await session.call('preparedActors')
    return all.filter((a) => /安娜/.test(String(a.source.name)))
  }, pinia)
  if (pair.length !== 2) throw new Error(`复制后应有两个安娜，实际 ${pair.length} 个：${pair.map((a) => a.source.name).join('、')}`)
  const d = compareActors(pair[0], pair[1])
  const onlyName = d.actor.every((r) => r.path === 'name' || r.path.startsWith('prototypeToken.name'))
  const rest = d.computed.length + d.items.onlyRef.length + d.items.onlyOurs.length + d.items.changed.length + d.effects.onlyRef.length + d.effects.onlyOurs.length + d.effects.changed.length
  const ok = onlyName && rest === 0
  await writeFile(join(out, 'report.md'), [`# 复制一份：原来的人 vs 复制出来的人（${new Date().toISOString()}）`, '', `结论：${ok ? '一致（只差名字）' : '有名字以外的差别'}`, '', '左列「参考那边」= 原来的人，右列「我们这边」= 复制出来的人。', '', diffReport(d)].join('\n'))
  console.log(ok ? 'COPY OK：只差名字' : 'COPY DIFF：见报告')
  code = ok ? 0 : 1
} catch (e) {
  console.error(e)
} finally {
  await ctx.close(); server.close()
  process.exit(code)
}
