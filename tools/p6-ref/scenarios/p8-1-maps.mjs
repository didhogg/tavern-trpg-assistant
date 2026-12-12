// P8-1 地图壳与地图树 · 参考实录（只录参考那边）：官方 FVTT v14 怎么管场景、上下级（文件夹）、楼层、场景导航。
//   A 建几张场景（托瑞尔 / 深水城 / 呵欠门旅店 3 层 / 旧仓库空白）+ 场景文件夹，打开侧栏场景目录
//   B 场景目录右键菜单（官方对一张场景能做的事）
//   C 场景设置（基本 / 楼层页）
//   D 场景导航条（官方顶部那一条）
// 场景数据用官方文档类在参考小窗里建；底图用插件自带的一张图（不碰任何外部资料）。
export const title = 'P8-1 地图壳与地图树：官方场景目录、右键菜单、场景设置楼层页、场景导航（只录参考）'

export async function ref(ctx) {
  const { ref, refEval, shot, settle, tryStep } = ctx
  const ids = await refEval(async (win) => {
    const J = (v) => win.JSON.parse(JSON.stringify(v))
    const folder = await win.Folder.create(J({ name: '剑湾', type: 'Scene' }))
    const img = 'icons/svg/mystery-man.svg'
    const mk = (name, extra = {}) => win.Scene.create(J({ name, navigation: true, ...extra }))
    const a = await mk('托瑞尔', { background: { src: img } })
    const b = await mk('深水城', { folder: folder.id, background: { src: img } })
    const c = await mk('呵欠门旅店', { folder: folder.id, background: { src: img } })
    await c.createEmbeddedDocuments('Level', J([{ name: '2F', background: { src: img } }, { name: 'B1' }]))
    const d = await mk('旧仓库', { folder: folder.id })
    return { a: a.id, b: b.id, c: c.id, d: d.id, levels: c.levels.contents.map((l) => l.name) }
  })
  await tryStep('ref', 'A 侧栏场景目录', async () => {
    await refEval(async (win) => { await win.ui.sidebar?.render?.({ force: true }); win.ui.sidebar?.changeTab?.('scenes', 'primary'); await win.ui.scenes?.render?.({ force: true }) })
    await settle(1500); await shot('ref', `A 侧栏场景目录（4 张场景 + 文件夹「剑湾」；旅店楼层：${ids.levels.join(' / ')}）`)
  })
  await tryStep('ref', 'B 场景右键菜单', async () => {
    await ref().locator(`[data-entry-id="${ids.c}"]`).first().click({ button: 'right', timeout: 8000 }); await settle(800)
    await shot('ref', 'B 右键「呵欠门旅店」：官方菜单')
    await ctx.page.keyboard.press('Escape'); await settle(300)
  })
  await tryStep('ref', 'C 场景设置', async () => {
    await refEval(async (win, id) => { await win.game.scenes.get(id).sheet.render({ force: true }) }, ids.c); await settle(1500)
    await shot('ref', 'C 场景设置（打开时第一页）')
    const tabs = ref().locator('.window-app nav [data-tab], .application nav [data-tab]')
    const names = await tabs.evaluateAll((els) => els.map((e) => e.getAttribute('data-tab')))
    for (const t of [...new Set(names)]) {
      await tryStep('ref', `C 设置页 ${t}`, async () => { await ref().locator(`nav [data-tab="${t}"]`).first().click({ timeout: 5000 }); await settle(800); await shot('ref', `C 场景设置：「${t}」页`) })
    }
  })
  await tryStep('ref', 'D 场景导航条', async () => {
    await refEval(async (win) => { await win.ui.nav?.render?.({ force: true }) }); await settle(1200)
    await shot('ref', 'D 官方场景导航条')
  })
}
