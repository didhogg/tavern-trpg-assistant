// P6 生命模块后端（2026-12-05）：最大生命组成（sheet.breakdown.hp）、带类型伤害明细（抗性 / 免疫 / 易伤）、专注 DC、官方自动处理（浴血、治疗清死亡豁免、临时生命）。
// 真实小窗验证（Chrome；ENGINE=webkit 换 WebKit）。原：
// 建卡加人 → 读人物页（官方分解、和基准不同的字段）→ 手改加值 / 基础值 → 回到自动（差别消失）
// → 扣血写入 → 撤销（小窗跟着退回，再做别的事撤掉的伤害不回来）→ 检定登记表 → 长休预览后取消（小窗按存档退回）
// → 升级 / 降级 → 复制（新种子）→ 从模板加入怪物 → 回收站 / 彻底删除 / 撤销 → 改动记录 → 关小窗按存档重建全员。
import { writeFile } from 'node:fs/promises'
import { startStatic } from './static.mjs'
import { buildAll, E2E_PORT, engines, freshFromBase, work } from './chain-common.mjs'

const LIMIT = 8 * 60_000
const killer = setTimeout(() => { console.error('超时 8 分钟'); process.exit(2) }, LIMIT)
await buildAll()
const [, type, options] = engines[process.env.ENGINE === 'webkit' ? 1 : 0]
const engine = process.env.ENGINE ?? 'chrome'
const { server, url } = await startStatic({ port: E2E_PORT })
const ctx = await type.launchPersistentContext(freshFromBase(engine, 'p6-people'), { ...options, viewport: { width: 1280, height: 800 } })
const page = await ctx.newPage()
page.setDefaultTimeout(LIMIT)
const errors = []
page.on('pageerror', (e) => errors.push(e.stack ?? String(e)))
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`) })
try {
  await page.goto(url)
  const r = await page.evaluate(async () => {
    const h = await import('/work/e2e-lib/harness.js')
    for (const id of ['cn-official', 'en-official']) {
      const audit = await h.offlineAudit(id)
      if (audit.set?.status !== 'installed' || audit.ok !== audit.planFiles) await h.install(id)
    }
    const library = h.defaultCampaignLibrary('dnd5e2014', 'cn')
    const { plan } = await h.pickChainEntries(library, 'barbarian')
    await h.userDb.workspaces.clear(); await h.userDb.saves.clear()
    const owner = 'char:p6people.png'
    await h.campaign.startNewCampaign({ ownerKey: owner, ownerLabel: 'P6 人物', ruleId: 'dnd5e2014', name: 'P6 人物' })
    await h.kernelSave.bind(owner, { rule: 'dnd5e2014', kernelVersion: 1, library, dataVersion: await h.dataVersion(), overrides: [], actors: [], revision: 0, undo: [] })
    const mk = () => new h.KernelRuntime({ revisions: h.revisions, pluginRoot: new URL('/', location.href), files: h.files, scoped: h.scoped, service: h.service, container: () => document.body,
      cache: { db: h.libraryDb, dataVersion: h.dataVersion }, campaignOf: async () => ({ rule: 'dnd5e2014', library, title: 'P6 人物' }) })
    const rt = mk()
    // 和 backend.ts 同样的接线：写入时按战役让小窗拆人物
    const saves = new h.kernelSave.constructor({ ...h.kernelSave.deps, compactActors: (k, ids) => rt.compact(k, ids), mapRef: (k) => rt.mapRef(k) })
    const people = new h.KernelPeople({ runtime: rt, saves })
    const out = {}
    const session = (await rt.session(owner)).session
    const src = async (id) => h.actorData(session, id)
    // P6-R：存档里每个人存完整数据（doc），旧格式才看差别
    const b = await people.build(owner, { name: '生命后端', items: ['race', 'background', 'class'].map((k) => plan[k].ref) }, { category: 'party' })
    const id = b.built.id
    const sheet = async () => (await people.sheet(owner, id)).result
    const hpOf = async () => { const hp = (await sheet()).system.attributes.hp; return { value: hp.value, max: hp.max, temp: hp.temp } }
    const effects = async () => (await src(id)).effects.map((e) => (e.statuses ?? []).join('/') || e.name)
    const dmg = async (d) => (await people.act(owner, id, 'damage', id, d, [], {})).outcome
    const heal = async () => { await dmg(-99) }

    // ---- 最大生命组成 ----
    const s0 = await sheet()
    out.bk = s0.breakdown?.hp ?? null
    out.start = await hpOf()
    out.numeric = { outcome: await dmg(4), hp: await hpOf() }
    await heal()
    // 没有抗性：带类型伤害原样
    out.typedPlain = { outcome: await dmg([{ value: 5, type: 'slashing' }]), hp: await hpOf() }
    await heal()
    // 火焰抗性：带类型 8 点火焰减半；纯数字 8 点不减半（官方当忽略）
    await people.edit(owner, id, [{ kind: 'set', path: 'system.traits.dr.value', value: ['fire'] }])
    out.typedFire = { outcome: await dmg([{ value: 8, type: 'fire' }]), hp: await hpOf() }
    await heal()
    out.numericFire = { outcome: await dmg(8), hp: await hpOf() }
    await heal()
    // 火焰免疫 + 易伤另一种
    await people.edit(owner, id, [{ kind: 'set', path: 'system.traits.dr.value', value: [] }, { kind: 'set', path: 'system.traits.di.value', value: ['cold'] }, { kind: 'set', path: 'system.traits.dv.value', value: ['acid'] }])
    out.immune = { outcome: await dmg([{ value: 6, type: 'cold' }]), hp: await hpOf() }
    await heal()
    out.vulnerable = { outcome: await dmg([{ value: 3, type: 'acid' }]), hp: await hpOf() }
    await heal()
    await people.edit(owner, id, [{ kind: 'set', path: 'system.traits.di.value', value: [] }, { kind: 'set', path: 'system.traits.dv.value', value: [] }])
    // 官方自动处理：浴血、0 血、治疗清死亡豁免
    await dmg([{ value: 6, type: 'slashing' }])
    out.bloodied = { hp: await hpOf(), effects: await effects() }
    await dmg([{ value: 99, type: 'slashing' }])
    await people.edit(owner, id, [{ kind: 'set', path: 'system.attributes.death.success', value: 2 }, { kind: 'set', path: 'system.attributes.death.failure', value: 1 }])
    await dmg(-3)
    const death = (await sheet()).system.attributes.death
    out.healFromZero = { hp: await hpOf(), death: { success: death.success, failure: death.failure } }
    await heal()
    // 临时生命（官方 temphp 类型）
    out.temphp = { outcome: await dmg([{ value: 5, type: 'temphp' }]), hp: await hpOf() }
    await dmg(-99)
    // 专注：没专注时不交 DC；有专注时按实际掉的生命交 DC
    out.noConc = await dmg([{ value: 8, type: 'slashing' }])
    await heal()
    await people.edit(owner, id, [{ kind: 'effectCreate', data: { name: '专注测试', statuses: ['concentrating'] } }])
    out.conc = await dmg([{ value: 8, type: 'slashing' }])
    await heal()
    out.concBig = await dmg([{ value: 11, type: 'slashing' }])
    await heal()
    // 体质调整值：为负时官方并进职业合计，不单列；为正时单列
    await people.edit(owner, id, [{ kind: 'set', path: 'system.abilities.con.value', value: 6 }])
    out.negCon = (await sheet()).breakdown.hp
    await people.edit(owner, id, [{ kind: 'set', path: 'system.abilities.con.value', value: 16 }])
    out.posCon = (await sheet()).breakdown.hp
    // 每级加值 / 全局加值的底值
    await people.edit(owner, id, [{ kind: 'set', path: 'system.attributes.hp.bonuses.level', value: '2' }, { kind: 'set', path: 'system.attributes.hp.bonuses.overall', value: '3' }])
    const withBonus = await sheet()
    out.bonus = { bk: withBonus.breakdown.hp, max: withBonus.system.attributes.hp.max }
    // 改到最大生命的效果：有名字、有值；人物直属效果没有来源物品
    await people.edit(owner, id, [{ kind: 'effectCreate', data: { name: '主持人奖励', system: { changes: [{ key: 'system.attributes.hp.bonuses.overall', type: 'add', value: '4' }] }, flags: { 'tavern-trpg': { manual: true } } } }])
    const withEffect = await sheet()
    out.effect = { rows: withEffect.breakdown.hp.effects.overall, max: withEffect.system.attributes.hp.max }
    // 覆盖上限（hp.max 非空）：引擎直接用它，职业 / 体质 / 加值都不参与；组成读数要说出来
    await people.edit(owner, id, [{ kind: 'set', path: 'system.attributes.hp.bonuses.level', value: '' }, { kind: 'set', path: 'system.attributes.hp.bonuses.overall', value: '' }])
    out.beforeOverride = (await sheet()).breakdown.hp
    await people.edit(owner, id, [{ kind: 'set', path: 'system.attributes.hp.max', value: 20 }])
    const over = await sheet()
    out.override = { bk: over.breakdown.hp, max: over.system.attributes.hp.max }
    return out
  })
  const han = (v) => /[\u4e00-\u9fff]/.test(typeof v === 'string' ? v : JSON.stringify(v ?? ''))
  const lost = (before, after) => before - after
  const checks = {
    组成_职业名是中文: han(r.bk?.classes?.[0]?.name) && !/Barbarian/.test(JSON.stringify(r.bk)),
    组成_职业合计是数: Number.isFinite(r.bk?.classes?.[0]?.total) && r.bk.classes[0].total > 0,
    组成_有浴血线但不当组成: r.bk?.bloodiedPct === 50 && !('anchor' in (r.bk ?? {})),
    组成_形状: Array.isArray(r.bk?.effects?.max) && Array.isArray(r.bk?.effects?.level) && Array.isArray(r.bk?.effects?.overall) && typeof r.bk?.bonuses?.level === 'string',
    负调整值_不单列: r.negCon.ability === null && r.negCon.classes[0].total < r.bk.classes[0].total,
    正调整值_单列: r.posCon.ability?.mod === 3 && han(r.posCon.ability?.name),
    效果条目_有名字有值且最大生命跟着变: r.effect.rows.length === 1 && han(r.effect.rows[0].name) && r.effect.rows[0].value === '4' && r.effect.rows[0].origin === null && r.effect.max === r.bonus.max + 4,
    组成_每个职业的合计加起来就是最大生命: r.bk.classes.reduce((n, c) => n + c.adjusted, 0) === r.bk.max && r.bk.overridden === null,
    组成_记了几级生命: r.bk.classes.every((c) => c.recorded === c.levels && c.levels >= 1),
    组成_体质为正时合计含体质: r.posCon.classes.reduce((n, c) => n + c.adjusted, 0) === r.posCon.max && r.posCon.classes[0].adjusted === r.posCon.classes[0].total + r.posCon.mod * r.posCon.classes[0].recorded,
    覆盖上限_说出来: r.beforeOverride.overridden === null && r.override.bk.overridden === 20 && r.override.max === 20,
    加值底值: r.bonus.bk.bonuses.level === '2' && r.bonus.bk.bonuses.overall === '3',
    纯数字_没有明细: r.numeric.outcome.status === 'complete' && r.numeric.outcome.result.rows === null && r.start.value - r.numeric.hp.value === 4,
    带类型无抗性_原样且没有说明: r.typedPlain.outcome.result.rows?.[0]?.from === 5 && r.typedPlain.outcome.result.rows[0].to === 5 && r.typedPlain.outcome.result.rows[0].notes.length === 0 && lost(r.start.value, r.typedPlain.hp.value) === 5,
    火焰抗性_减半且有说明: r.typedFire.outcome.result.rows?.[0]?.from === 8 && r.typedFire.outcome.result.rows[0].to === 4 && han(r.typedFire.outcome.result.rows[0].notes) && lost(r.start.value, r.typedFire.hp.value) === 4,
    纯数字_官方忽略抗性: lost(r.start.value, r.numericFire.hp.value) === 8,
    免疫_为零: r.immune.outcome.result.rows[0].to === 0 && han(r.immune.outcome.result.rows[0].notes) && r.immune.hp.value === r.start.value,
    易伤_翻倍: r.vulnerable.outcome.result.rows[0].to === 6 && lost(r.start.value, r.vulnerable.hp.value) === 6,
    浴血_官方自动加: r.bloodied.effects.includes('bloodied'),
    治疗_清死亡豁免: r.healFromZero.death.success === 0 && r.healFromZero.death.failure === 0 && r.healFromZero.hp.value === 3,
    临时生命类型: r.temphp.hp.temp === 5,
    没专注_没有DC: r.noConc.result.concentration === null,
    专注_最低DC10: r.conc.result.concentration?.dc === 10 && r.conc.result.concentration.lost === 8,
    专注_伤害大时DC跟着涨: r.concBig.result.concentration?.dc === 10 && r.concBig.result.concentration.lost === 11,
  }
  const ok = Object.values(checks).every(Boolean)
  await writeFile(`${work}/p6-hp-backend-${engine}.json`, JSON.stringify({ engine, ok, checks, ...r, errors }, null, 2))
  console.log(JSON.stringify({ ok, failed: Object.entries(checks).filter(([, v]) => !v).map(([k]) => k), errors: errors.slice(0, 3) }, null, 1))
  process.exitCode = ok ? 0 : 1
} finally { clearTimeout(killer); await ctx.close(); server.close() }
