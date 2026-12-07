# P6-R 法术页修订 · 执行文档（12-07，驾驶员「1-5 按推荐」批准；执行者自己追踪、做完逐项打勾）

依据：`work/p6-spell-review/法术页对照报告.md`（真跑数据 + Tidy5e / obr-suite / dnd5e 官方 / 作者包对照）。
范围：只做下面 A～F；**施放、掷骰、专注豁免、升阶施放归 P7，不做，只在报告里注明**。

## 要得到的效果

```
改前                                         改后
魔契师 1 环法术 → 「1 环」组，契约组空        → 「契约魔法 — 1 环」组（method=pact）
法师 9 个法术全「始终准备」按钮全灰           → 本书法术可准备 / 取消（0/1），已准备 x/y 有数
页底「新建法术」+ 每组「＋」→ 空「新法术」    → 都没有；选择页里「找不到？去库里新建法术」
行菜单有「复制一份」                           → 法术没有
选择页里已有的法术看不出来                     → 标「已有」
置顶法术 = 一个名字标签                        → 小卡：该环法术位圆点 + 准备开关 + 名字（施放等 P7）
编辑 = 整块 system 创建器                      → 法术卡：说明｜详情｜活动｜效果，详情全是中文下拉
「已准备 3/4」只读                             → 点它打开职业的准备公式
```

## 步骤（按依赖顺序：数据 → 后端登记 → 界面）

- [x] **A 数据根因**（`frame/known-spells.ts`）：给作者的法术组件补两项状态——`casterProgression`（作者自己的 `DataConverter.getMaxCasterProgression(cls, sc)`）和 `maxPrepared`（`existingCasterMeta.maxPreparedSpells`，有值才设）。作者组件据此写 `pact` / 可准备。
  - 验证：`p6-r-known-spells` 加断言——魔契师 1 级的 1 环法术 `method=pact`；法师本书法术 `prepared` 不是「始终」；去掉修复时红、加上时绿。
  - 实测：`DataConverter` 在作者包里是顶层类，要加进 `plutonium-build.ts` 的导出才能用（第一版用全局变量读不到，魔契师仍是 spell，改后 pact）。
  - 已建好的人物里写错的法术：**只改以后**（迁移分不清合法的「始终准备」和写错的；旧人物可「重选第 1 级」或用新法术卡的下拉改）。
- [x] **B 字段选项登记**（`frame/commands-fields.ts` FIELD_OPTIONS，加行不加接口）：`system.method`（官方 `spellcasting` 配置）、`system.school`（`spellSchools`）、`system.prepared`（`spellPreparationStates`，数值单选）、`system.level`（`spellLevels`，仅法术）、`system.sourceItem`（这个人物的职业 `class:<identifier>`，名字走显示出口）。
- [x] **C 法术卡**（`item-card-spec.ts` 登记 + `item-menu.ts` 编辑入口）：
  - `ITEM_TABS.spell = [desc, detail, acts, effects]`；`DETAIL_SECTIONS.spell`：法术（环阶 · 学派 · 成分）· 材料（有「材料」成分才出现）· 施放（时间 / 射程 / 持续 / 目标，官方字段）· 准备（用哪种法术位 · 准备状态仅可准备时 · 来源职业 · 施法属性）· 高级（识别符，折叠）。栏支持 `when`（登记表声明条件，不在模板写 if）。
  - 卡头：法术没有数量 / 重量 / 价格，头部条不画；`item-menu` 的「编辑」对法术开卡（不再整块 `system`）。
  - 说明页复用 `ItemDescription`（读模式 + 编辑说明）。
- [x] **D 菜单 / 新建 / 复制**（登记表 `table/spec.ts` 声明哪类不出现）：法术行菜单没有「复制一份」；法术表去掉页底「新建法术」和每组「＋」（`creatable` 按登记）；选择页（`ItemPickPage`）法术页里加「找不到？去库里新建法术」（走库里同一套新建流程，`openNewOwn` 扩到法术）；选择页里人物已有的同一条标「已有」。
- [x] **E 置顶小卡**（`PinStrip.vue`）：法术的小卡 = 该环法术位圆点（`SpellSlotPips`，契约 / 普通按法术自己的 method 取槽键）+ 准备开关（复用行上同一写法）+ 名字；其他类型不变。施放按钮不做（P7）。
- [x] **F 已准备 x/y**（`SpellsTab.vue`）：点开职业的准备公式字段（`openFields` 打开职业的 `system.spellcasting.preparation.formula`）。
- [x] **测试**：`p6-r-known-spells`（A）· 新增 `p6-r-spell-page`（C～F：卡页签 / 下拉 / 无复制无新建 / 选择页已有 / 置顶小卡 / 已准备点开）· 回归 `p6-r-card`、`p6-r-bag`、`p6-r-table-scroll`；单元 `vitest`；Chrome 为主，卡与页再跑一遍 WebKit。
- [x] 重建 `dist/`、提交、推送、更新 `NEXT.md`（提交 dfe747a6）。
- [x] **之后**：继续查法术页还漏的功能（结果见下面「还漏的功能」）（对照 Tidy5e 全部法术相关组件），**骰盘 / 施放相关的只注明归 P7**。

## 不做（写明，免得回头滚雪球）
- 施放、升阶施放、专注豁免、仪式施放、法术攻击 / 伤害掷骰 → P7 骰盘接线。
- 旧人物法术的批量迁移。
- 动作名译文、德鲁伊那句。

## 还漏的功能（12-07 对照 Tidy5e / obr-suite / 官方查，来源都是读过的代码；标「未核」的没有真跑过）

**小可做（不动后端、加登记或改界面）**
1. 未准备的法术变淡（Tidy5e 行样式 `diminished`），一眼看出哪些准备了；现在只有圆圈图标变色。
2. 「准备法术数」窗口加常用公式按钮（Tidy5e `MaxPreparedSpellsConfig` 的示例公式）；现在是字段框 + 一句说明。
3. 超过准备上限时提示（现在只显示 x / y；Tidy5e 也没有，D&D Beyond 有）。
4. 法术位的 −/＋ 按钮和直接输入剩余数（Tidy5e「数字」模式）；现在只有圆点。
5. 施法卡补「施法属性调整值」小标签；多职业时卡片可折叠 / 紧凑（Tidy5e `SpellcastingClassSummaryCard`）。
6. 「手动排序」只是官方顺序，没有拖动或上下移的控件，排不了。
7. 没有法术时的空状态：现在一句话，Tidy5e 是「从库里加」按钮。

**要你定**
8. 准备模式（D&D Beyond 式）：一键进入，列出本职业全部可准备法术、勾选、实时 x / y、超出提示。
9. 契约魔法已学法术默认「未准备」：这是官方 `_preCreate`（玩家的法术默认未准备）+ 作者 pact 规则，不是 bug；但没有准备上限的职业（魔契师）准备开关没有意义，要不要隐藏 / 默认已准备？
10. 法术位显示方式（圆点 / 数字）做不做成设置。

**归 P7（骰盘 / 施放接线，先只注明）**
11. 施放按钮（行上「使用」、选环位升阶施放、扣法术位）。
12. 专注：施放自动进入专注、专注豁免掷骰（Tidy5e 页底专注按钮掷豁免；我们只有「专注中 · 打断」）。
13. 仪式施放（不准备也能仪式施放）。
14. 法术攻击 / 豁免 DC / 伤害点击掷骰（行上「命中」「公式」列）。
15. 置顶小卡、收藏里法术的施放按钮。
16. 施放活动分组设置（Tidy5e `castActivitySpellGrouping`）。

**归别的单元**
17. NPC / 怪物施法摘要卡（`SpellcastingNpcSummaryCard`）→ 单元 10 怪物与 NPC 详情。

**未核（只按官方分区代码判断，没真跑）**：种族天生施法 / 随意施法分区、物品自带法术分区（`cachedFor` + `displayInSpellbook`）、多职业各一张施法卡、旧人物里写错的法术（没迁移）。
