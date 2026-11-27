// 单元 1 外壳 · 第 ① 步参考实录（只录参考那边）：
//   A Tidy5e 角色卡骨架（页头、每个分页、侧栏开关、锁）  B 头像（锁着点 / 解锁点 / 头像形状）
//   C 窄屏（同一张卡按窄宽度开）  D 队伍卡（对上「队伍」标签）  E 遭遇卡（对上「敌人」标签）  F NPC 卡（单元 11 先看一眼）
// 人物用插件自带的 dnd5e 资料包：英雄（dnd5e.heroes）、怪物（dnd5e.monsters），在参考小窗里新建，不动我们的插件。
export const title = '单元 1 外壳：Tidy5e 角色卡骨架、头像、窄屏、队伍卡、遭遇卡（只录参考）'

/** 点开这张卡上每一个分页（按 Tidy5e 自己登记的分页按钮，不写死分页名）。 */
async function everyTab(ctx, tag) {
  const tabs = ctx.ref().locator('[role=tab][data-tab-id]')
  const ids = await tabs.evaluateAll((els) => els.map((e) => e.getAttribute('data-tab-id')))
  for (const id of ids) {
    await ctx.tryStep('ref', `${tag} 分页 ${id}`, async () => {
      const tab = ctx.ref().locator(`[role=tab][data-tab-id="${id}"]`).first()
      const label = (await tab.innerText()).trim().replace(/\s+/g, ' ') || id
      await tab.click(); await ctx.settle(1200)
      await ctx.shot('ref', `${tag} 点分页「${label}」`)
    })
  }
  return ids
}

/** 关掉弹出来的东西（看大图、选文件、右键菜单）。 */
const dismiss = async (ctx) => {
  await ctx.page.keyboard.press('Escape'); await ctx.settle(300)
  // 右键菜单按 Escape 不关：点一下窗口外的空白处
  await ctx.page.mouse.click(1390, 890); await ctx.settle(500)
}

/** 锁 / 解锁开关（Tidy5e 页头左上角，SheetHeaderModeToggleV2.svelte 的 header-sheet-edit-mode-toggle）。 */
async function toggleLock(ctx) {
  await ctx.ref().locator('.header-sheet-edit-mode-toggle').first().click({ timeout: 8000 }); await ctx.settle(1000)
}

export async function ref(ctx) {
  const { ref, refCall, refEval, pack, shot, settle, tryStep } = ctx
  const heroes = await pack('dnd5e.heroes')
  const monsters = await pack('dnd5e.monsters')
  const byName = (list, re) => list.find((a) => re.test(a.name))
  const heroIds = await refCall('createActors', heroes.slice(0, 4))
  const monIds = await refCall('createActors', [/^Goblin$/, /^Wolf$/, /^Bugbear$/].map((re) => byName(monsters, re)).filter(Boolean))

  // A 角色卡骨架（宽屏）
  await refCall('openSheet', heroIds[0]); await settle(2500)
  await shot('ref', 'A 角色卡整体（宽屏，锁着）')
  await everyTab(ctx, 'A')
  await tryStep('ref', 'A 侧栏开关', async () => {
    await ref().locator('[role=tab][data-tab-id]').first().click(); await settle(800)
    await ref().locator('.sidebar-toggle').first().click(); await settle(800); await shot('ref', 'A 点侧栏开关：收起')
    await ref().locator('.sidebar-toggle').first().click(); await settle(800); await shot('ref', 'A 再点：展开')
  })
  await tryStep('ref', 'A 解锁（编辑模式）', async () => { await toggleLock(ctx); await shot('ref', 'A 解锁后的页头和第一页（编辑模式）'); await toggleLock(ctx) })

  // B 头像
  await tryStep('ref', 'B 锁着点头像', async () => { await ref().locator('.actor-image').first().click(); await settle(1500); await shot('ref', 'B 锁着时点头像'); await dismiss(ctx) })
  await tryStep('ref', 'B 解锁后点头像、头像形状', async () => {
    await toggleLock(ctx)
    await ref().locator('.actor-image').first().hover(); await settle(600)
    await shot('ref', 'B 解锁后鼠标移到头像上')
    // 头像形状：头像角上的齿轮（ActorPortrait.svelte .portrait-shape-config），选项在鼠标移上去时出现
    await ref().locator('.portrait-shape-config .button-config').first().hover({ force: true, timeout: 8000 }); await settle(800)
    await shot('ref', 'B 鼠标移到头像角上的齿轮：头像形状选项')
    await ref().locator('.actor-image').first().click({ position: { x: 20, y: 20 }, timeout: 8000 }); await settle(1500)
    await shot('ref', 'B 解锁时点头像'); await dismiss(ctx)
    await toggleLock(ctx)
  })

  // C 窄屏：同一张卡按窄宽度开（手机竖屏大约 400，平板 / 小窗 700）
  for (const w of [420, 700]) {
    await tryStep('ref', `C 宽 ${w}`, async () => {
      await refCall('openSheet', heroIds[0], w); await settle(2000); await shot('ref', `C 角色卡宽 ${w}：第一屏`)
      await ref().locator('.window-content').first().evaluate((el) => { el.scrollTop = el.scrollHeight / 2 }); await settle(600)
      await shot('ref', `C 角色卡宽 ${w}：往下滚一半`)
    })
  }

  // D 队伍卡：dnd5e 官方的「队伍」人物 + 官方加成员（addMember）
  const partyId = await refEval(async (win, ids) => {
    const party = await win.Actor.create(win.JSON.parse(JSON.stringify({ name: '冒险小队', type: 'group', system: { type: { value: 'party' } } })))
    for (const id of ids) await party.system.addMember(win.game.actors.get(id))
    return party.id
  }, heroIds.slice(0, 3))
  await refCall('openSheet', partyId); await settle(2500)
  await shot('ref', 'D 队伍卡整体（3 个成员，官方加成员）')
  await everyTab(ctx, 'D')
  await tryStep('ref', 'D 成员行右键菜单', async () => {
    await ref().locator('[role=tab][data-tab-id]').first().click(); await settle(800)
    await ref().locator('[data-action="showDocument"]').first().click({ button: 'right' }); await settle(800)
    await shot('ref', 'D 右键一个成员：出现的菜单'); await dismiss(ctx)
  })
  await tryStep('ref', 'D 点成员名字', async () => { await ref().locator('[data-action="showDocument"]').first().click(); await settle(2000); await shot('ref', 'D 点成员名字：打开他的角色卡') })

  // E 遭遇卡：dnd5e 官方的「遭遇」人物 + 官方加成员（同一只怪再加一次 = 数量 +1）
  const encId = await refEval(async (win, ids) => {
    const enc = await win.Actor.create(win.JSON.parse(JSON.stringify({ name: '林间伏击', type: 'encounter' })))
    for (const id of [...ids, ids[0]]) await enc.system.addMember(win.game.actors.get(id))
    return enc.id
  }, monIds)
  await refCall('openSheet', encId); await settle(2500)
  await shot('ref', 'E 遭遇卡整体（地精 ×2、狼、熊地精）')
  await everyTab(ctx, 'E')
  await tryStep('ref', 'E 成员行右键菜单', async () => {
    await ref().locator('[role=tab][data-tab-id]').first().click(); await settle(800)
    await ref().locator('[data-action="showDocument"]').first().click({ button: 'right' }); await settle(800)
    await shot('ref', 'E 右键一只怪：出现的菜单'); await dismiss(ctx)
  })

  // F NPC 卡（单元 11 用，这里只先看一眼骨架）
  await tryStep('ref', 'F NPC 卡', async () => { await refCall('openSheet', monIds[0]); await settle(2500); await shot('ref', 'F 怪物（地精）的 NPC 卡整体') })
}
