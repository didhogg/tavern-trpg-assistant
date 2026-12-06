# P6-R 邪术士（魔契师）1 级没问已知法术、换职业 / 改等级后的状态残留：调查与处理（2026-12-06；第 1、2、3 件已做，第 4 件留作下一个单元）

> 驾驶员报告：选了邪术士 1 级，职业出题没让选 1 环法术，法术页没有 1 环法术；1 级重选流程里有不少英文；更换职业或等级后生命值保持原值（8/8 变 8/16）、自动出现没选过的浴血、法术位不跟着新职业重算。
> 本文是真机探测加源码核对的结论。探测脚本在任务临时目录（不进仓库），全部用临时克隆资料，没碰真实存档。

## 1. 先说结论

```
① 没问 1 环法术   ← 不是我们职业模块出错，是作者的「加职业」流程本来就只问戏法（已知法术的组件在作者完整建卡器里）
② 浴血自己冒出来 ← 真 bug：换职业 / 重选 1 级 / 降级后，生命值已经回到满，浴血还留着（已复现 3 条路径）
③ 契约魔法法术位残留 ← 真 bug：换成术士后，旧职业的契约魔法位（1 环 ●）还显示
④ 8/8 变 8/16     ← 没复现；很可能就是 ② 的中间状态（见 §3）
⑤ 英文            ← 一半复现（确认清单里的两个物品名），一半没复现（装备下拉里的中英重复）
```

## 2. 真机复现的数据（Chrome，空白人物，库 = 本机中文 + 英文官方包）

| 操作 | 问了哪些题 | 结果 |
|---|---|---|
| 加魔契师 1 级（子职业不朽者宗主） | 技能熟练 → 起始装备 → 选择戏法（只选 2 个戏法） | 法术 3 条，全是 0 环（剑刃防护、轰雷剑、维生术）；**没有 1 环**；生命 8/8；状态空；契约魔法位 1/1 |
| 魔契师 1 级 → 重选第 1 级 | 同上三题 | 生命 8/8，**状态出现「浴血」** |
| 魔契师 1 级 → 更换成术士 1 级 | 技能、起始装备、选择戏法（4 个） | 生命 6/6，**状态「浴血」**；`spell1` 2/2 正常；**`pact` 还留着 value 1（没有上限）** |
| 魔契师 1 级 → 更换成术士 3 级 | 生命值增加方式、技能、起始装备、戏法、超魔法 | 生命 14/14，**「浴血」**；`spell1` 4/4、`spell2` 2/2 正常；`pact` 残留 value 1 |
| 魔契师 1 → 2 → 3 → 4（等级下拉，生命值方式依次试 最小值、最大值、取期望值） | 每次只问「选择生命值增加方式」 | 生命值跟着上限走（9/9、17/17、22/22）；**没有浴血**；**没有任何一次问已知法术** |
| 魔契师 3 级 → 降到 1 级 | 降级预览 → 确认 | 生命 8/8，**「浴血」**；契约魔法位 1/1 正常 |

## 3. 根因

### ① 已知法术没问（证据 + 推断）
- 作者的「加职业」（Class Importer）只有这几步：技能、起始装备、**选戏法（`Charactermancer_Spell_Modal`，弹窗标题 `Select Cantrips`，只设 `maxLearnedCantrips`）**、准备法术职业的「填充法术书」、子职业附带法术。作者更新日志里的相关条目：`Added cantrip selection step to Class Importer for spellcaster classes`（`plutonium-next-master/CHANGELOG.md`），没有「选已知法术」这一步。
- 邪术士、术士、吟游诗人、游侠这类「已知法术」职业，数量由职业数据里的 `Spells Known` 成长表给（魔契师 1 级 = 2，探测里读到：`ScaleValue "Spells Known"`，`scale: {"1":2,"2":3,"3":4,"4":5…}`）。
- 作者「已学法术」的现成逻辑在同一个组件 `Charactermancer_Spell` 里：`getFixedLearnedProgression`（按等级算每环可学几个）、`fixedLearnedProgression` 状态、`Spells learned: x/y` 显示（`Bundle.js` 约 139742 行、143113～143353 行）。弹窗版只给它塞了 `maxLearnedCantrips`，没塞已学法术数。
- 我们的问答（`frame/author-ask-forms.ts` 的 `cantripModal`）是照作者弹窗翻成问题，所以也只问戏法。**这是「作者这一条路径没有这一步」，不是我们改坏的。** 推断部分：作者调用弹窗的地方在混淆过的代码里，我没能读到它是否会把已学法术一起导入，需要先验证（方案 A 的第一步）。

### ② 浴血残留（已证实原因）
- dnd5e 官方只在**生命值更新**时（`onUpdateHP → updateBloodied`，`dnd5e.js` 约 8316、37786 行）判断要不要加或去掉浴血：`pct === 100 或 pct > 阈值` 去掉，否则加上。
- 换职业、重选 1 级、降级这些流程的中间状态会让生命值比例暂时 ≤ 50%（例：两个职业并存时上限 16、当前 8；降级时 18 的上限还在、当前已改小）。这时官方加上浴血。最后上限回落、生命值回到满，但**最大生命是派生值，不触发生命值更新**，没人再调 `updateBloodied`，浴血就留下了。
- 同一根因解释「8/8 变 8/16」：那是中间状态（旧职业没删完、新职业已加上）。我没在最终状态复现出 8/16；如果你的人物最终真的停在 8/16，请告诉我具体操作步骤（目标等级、选的生命值方式）。

### ③ 契约魔法位残留
- `spells.pact` 里存着 `value: 1`；旧职业没了，上限（`max`）字段不存在，官方不钳这个存值。
- 我们的法术位行（`frame/shell-rows.ts spellSlots`，第 77～88 行）条件是 `max > 0 || value > 0`，所以 `value` 残留就显示出一格「契约魔法 · 1 环」。
- 法术位本身（`spell1`、`spell2`）重算是对的，作者导入后也填满了。

### ⑤ 英文
- 复现的：确认清单里「战利品」有 `Little Bag of Sand、Small Knife`（这两件物品在本机中文库里只有英文名，数据线的问题，不是显示出口漏了）。
- 没复现的：装备下拉里「手斧 / Handaxe / 标枪 / Javelin」中英重复。我的探测里候选只有中文，只是同名物品 2014 版与 2024 版各一条（带 `（PHB）` `（XPHB）`），没有英文名。你那边的战役很可能装了英文官方包并算在资料范围里；候选清单由作者加载器给全部物品，再按战役资料范围筛（`commands-equipment.ts candidatesFor` 注释），需要看你那个战役的资料范围才能定。

## 4. 方案（都需要驾驶员批准再做）

```
第 1 件（小，一处后端）  流程收尾统一重算
   换职业 / 重选 / 升降级 / 删职业 做完后，调官方的 updateBloodied（和 updateDowned），
   并把当前生命值夹到新上限之内——一个统一出口，不是每个流程各补一遍。
   验证：上面 3 条复现路径浴血都消失；p6-r-class-flow、p6-r-class-fix 回归。

第 2 件（小，显示）  法术位行只显示「有上限」的
   max > 0 才列；不再因为残留的 value 多出一格。旧职业残留的存值要不要同时清零，你定。

第 3 件（要你选方向）  已知法术怎么问
   A（推荐）先验证：用作者自己的 Charactermancer_Spell 组件，在选戏法那一题旁边加「已知法术」一题，
            数量取作者的 getFixedLearnedProgression（职业成长表的 Spells Known），写入走作者原来的导入。
            第一步只做可行性验证（半天），行就接进去，不行就退到 C。
   B 我们自己写一道「选已知法术」的题：新机制，不推荐。
   C 不问，只在法术页给一行「已学法术 0 / 2」的提示和「从库里加法术」入口（属于法术单元）。

第 4 件（数据线）  Little Bag of Sand、Small Knife 没有中文名；装备下拉的中英重复要先看你那个战役的资料范围。
```

## 5. 相关文件

`src/rules/kernel/frame/author-ask-forms.ts`（`cantripModal`）、`native-builder-review.ts`、`frame/shell-rows.ts`（`spellSlots`）、`frame/commands-equipment.ts`（`candidatesFor`）、`vendor/private/modules/plutonium/js/Bundle.js`（`Charactermancer_Spell*`，仅本机，不进仓库）、`vendor/foundry/systems/dnd5e/dnd5e.js`（`updateBloodied`）。

## 6. 处理结果（2026-12-06，驾驶员批「做 1、2、4，3 先验证再回报」）

### 第 1 件 浴血残留：已做
- 新增 `frame/derived-sync.ts`（`syncBloodied`），由 `frame/commands.ts` 的统一执行入口 `execute` 在每条命令算完后调用（`capture` 加了收尾回调，收尾发出的写入和本次操作记成同一步）。
- 规则：本次动过的人物，浴血还在、但生命值比例已高于阈值（或满）→ 调官方 `updateBloodied`（此时它就是删掉）。不替人加浴血，生命值确实低时不动（官方加的、手动开关的都不碰）。
- 复测（`tests/e2e/library/p6-r-class-state.mjs`，Chrome）：魔契师 1 级 → 重选第 1 级 → 换成术士 3 级 → 降回 1 级，每一步生命满、状态里没有浴血；再把生命改成 2/6，浴血在，之后做无关改动它仍在。
### 第 2 件 契约魔法位残留：已做
- `frame/shell-rows.ts spellSlots`：只列有上限（`max > 0`）的，存值夹到上限以内。换成术士后法术位行只剩 1 环、2 环，没有契约魔法；降回 1 级只剩 `L1 2/2`。
- 回归：`p6-r-class-flow`（34 条）、`p6-r-class-fix`（23）、`p6-r-level-module`、`p6-r-shell`（31）Chrome 通过；`tests/unit` 856 条通过；类型检查与 lint 0 错。
### 第 3 件 已知法术：已做（驾驶员 12-06 指示「只修职业 / 等级出题缺可选内容这个 bug」）
- **接线没接错，是作者的职业导入器缺这一步**：问答桥（`author-ask.ts`）接的是作者的两个总提问入口，按组件类名登记转接件（`author-ask-kinds.ts` ASK_KINDS），作者问什么都能接住。作者的职业导入器（`ImporterClass`，我们照它的 `SheetLevelUpButtonManager._pHandleClick_levelUpLegacy` 整段搬进 `class-import.ts`）里只有三个法术步骤：`_pImportCasterCantrips`（选戏法）、`_pImportPreparedCasterSpells`（准备法术职业的「填充法术书」）、额外法术。「选戏法」那一步还只在这一次有戏法可学时才弹窗、弹窗只建 0 环一层（`maxLevel: 0`）。而作者的法术组件 `Charactermancer_Spell` 本来就支持已学法术（`getExistingCasterMeta` 的 `fixedLearnedProgression` 已经算好每环能学几个）。已学法术的步骤在作者的完整建卡器（Charactermancer）里，职业导入器没有。
- **做法**：新增 `frame/known-spells.ts`，照作者自己的 `_pImportCasterCantrips` 的结构补一步（算元数据、开同一个法术组件带 1～9 环、问答桥交玩家选、交作者原来的 `pApplyFormDataToActor` 写入）；挂在导入器每次「选戏法」之后（`class-import.ts` 的 `hookKnownSpells`）；`plutonium-build.ts` 给作者模块加 3 个出口（`Charactermancer_Spell_Modal`、`Charactermancer_Spell_Util`、`Vetools`）；问答转接件 `cantripModal` 认组件上的标记，出「选择已学法术」一题，每环一组。数量、候选、写入全是作者组件的，不按职业写表。每环还差几个 = 作者的总数 − 人物身上作者已算「已学」的（`getExistingSpellMeta_(...).isLearned`）。
- **复测**（`tests/e2e/library/p6-r-known-spells.mjs`，Chrome 与 WebKit 各 10 条通过）：魔契师 1 级问 2 个已学（人物 2 个 1 环）；升 2 级再问 1 个（共 3）；升 3 级再问 1 个（共 4，1 环 3 + 2 环 1）；术士 3 级 4 个；法师 1 级 6 个（法术书）；游侠 2 级（没有戏法这一步）2 个；牧师（准备法术职业）题目不变。回归：`p6-r-class-state`（9）、`p6-r-class-flow`（34）、`p6-r-class-fix`（23）、`p6-r-blank`（59）、`p6-r-tidy`（38）Chrome 通过；单元 856 条通过。
- **没做 / 未验证**：已学法术在子职业施法（奥法骑士、奥法诡术师）上没单独试；多职业叠加施法没试；候选里 2014 版与 2024 版同名法术各一条（戏法那一题早就如此），没处理。

### 第 4 件 数据线：结论，待你定
- **只有英文名的两件物品**：`Little Bag of Sand`、`Small Knife` 是作者按学者套组里的「special」文字现造的战利品（`hash: little%20bag%20of%20sand_phb`），库里没有这两个条目，所以显示出口按编号取不到中文。中文数据里学者套组同一位置写着 `小袋沙子`、`小刀`。这类「special」套组内容全库只有 **8 条**（学者套组 2、神职套组 4、盗贼套组 1、除魔人套组 1）。可选：①按套组里的位置把英中配对自动生成（一个小机制，覆盖这 8 条）；②交驾驶员批 8 条译文。我不手写。
- **装备下拉中英重复**：我的战役里候选只有中文（同名物品 2014 版与 2024 版各一条，带 `（PHB）` `（XPHB）`），复现不了英文重复。候选先由作者加载器给全部物品、再按战役资料范围筛（`starting-options.ts labelSections`）；你的战役里英文官方包很可能也在资料范围里，英文条目和中文条目是两个条目编号，没有被当成同一件。要定的规则：中文战役里，有中文配对的英文官方条目在选择列表里隐藏（或合并成一条）。需要看你那个战役的资料范围确认。
