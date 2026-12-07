# P6-R 特性页修订 · 执行文档（12-08，驾驶员「按推荐做，写执行文档后直接动手」；执行者自己追踪、做完逐项打勾）

依据：`work/p6-feature-review/特性页对照报告.md`（真跑数据 + 对照 Tidy5e / obr-suite）。方案 A：轻量快捷新建。
**不做**：行动 / 背包 / 法术的列宽改动（只做特性与效果两页）、拖动排序、法术位、施放 / 掷骰（P7）、上游库里缺中文名的条目（如 Religious Community，只报告不手翻）、库里直接加的专长的英文「先决条件」文字（记进 NEXT）。

## 要得到的效果
```
改前                                         改后
来源列  Warlock 1 (Undying) / Human (Variant)   魔契师 1（不朽者宗主）/ 人类 (变体) / 博德之门侍僧
展开    英文原文，@spell[…] 标记露出来           库里的中文条目（和库里「看资料」同一份）
标题    不可点                                   可点，打开库资料
列宽    名字列吃掉所有空位，四列推到最右          名字列只留到够用；「来源」列吃剩余宽度，不再挤两行
新建    页底一个按钮，点了悄悄建「新特性」        工具条里「从库里加」旁边有「新建特性」；点开小窗：名字 · 放哪一组 · 一句说明 → 建好并打开特性卡
组「＋」 点哪组都建到「其他特性」                  点哪组就预选哪组（用官方每组自带的 dataset 写，不写死组名）
编辑    整块 system 原样铺开（含载具掩护 / crewed）  特性卡：说明｜详情｜活动｜效果
```

## 步骤（后端 → 登记 → 界面）
- [x] **A1 后端 · 挂库条目（frame/sheet-texts.ts `itemText`）**：作者页码本身就是条目类别的（classFeature / subclassFeature / raceFeature / backgroundFeature …，`flags.plutonium.page` 不是 `.html`）也当作者编号交给显示出口（和 `.html` 页面按作者自己的页面→类别登记补类别同一做法，按作者登记取，不写类别名清单）；名字取不到库名时仍退回原来的「条目里的位置」，名字不能变坏。目标：这些行的 `shown.items[].ref` 有值。**先实测，没值就查作者写法，不手写对照。**
- [x] **A2 后端 · 来源中文（新 frame/feature-source.ts + commands-sheet 的 items 带 `requirements`）**：这件特性是「谁送来的」按官方数据读：`flags.dnd5e.advancementOrigin`（`物品编号.授予编号`）→ 那件物品（职业 / 子职业 / 种族 / 背景）的显示名（FrameText，走同一出口）；来自职业 / 子职业时加授予等级（授予自己的等级字段），子职业补上所属职业名。没有这条记录的（库里直接加的专长、手建的）不动，仍显示它自己存的 requirements。
- [x] **B 物品卡登记（item-card-spec.ts + commands-fields.ts）**：`DETAIL_SECTIONS.feat` = 特性（类型 / 子类 / 要求 / 特质词条）+ 高级；`ITEM_TABS.feat` = 说明 · 详情 · 活动 · 效果；`KIND_NOUN.feat = 特性`；字段下拉走已有的统一字段选项登记表（`system.type.value` / `subtype` 先看官方字段自带的选项够不够，不够再加行）。
- [x] **C 列宽（table/spec.ts + DocTable.vue）**：登记表 `GROW_COL`：特性 = 来源、效果 = 来源（行动 / 背包 / 法术不登记 = 原样）。登记了的页：名字列宽 = 本表最长名字估宽（至少 13rem，至多窗口 42%），该列 `minmax(9rem, 1fr)` 吃剩余宽度，不留空位列；窄了照旧整张表左右滑。纯函数加单元测试。
- [x] **D 前端读后端 · 来源与说明**：`rows.ts` 读 `shown.items[].requirements`；`Cell.vue` 来源列显示它（没有退回 `system.requirements`）；展开走已有的 `r.ref → EntryPage`（A1 之后自然是中文）。
- [x] **E 新建（FeaturesTab.vue + 新 table/NewFeaturePage.vue）**：「新建特性」按钮挪到「从库里加专长 / 特性」旁；去掉页底一条；小窗问 名字 · 放哪一组（候选 = 这页现有的组，选中那一组的官方 dataset 写进新条目，自定义分组写 `flags.tavern-trpg.section`）· 一句说明（可空）；「建好并打开」→ 创建 → 开特性卡。组标题「＋」带上这一组。创建仍经 `person.create`（一条撤销），写官方 feat 条目，不加字段。
- [x] **测试**：新 `p6-r-features.mjs`（魔契师 + 人类变体 + 侍僧：来源是中文、行有库链接、展开中文、列贴近名字、按钮位置、新建小窗 → 条目进选中组 → 特性卡打开、组「＋」带组、编辑页没有载具字段）· 回归 `p6-r-card`、`p6-r-table-scroll`、`p6-r-bag`、`p6-r-activity`、`p6-r-spell-page` · 单元（列宽函数、卡登记）· vue-tsc · eslint · Chrome 为主，特性页再跑 WebKit。
- [x] 重建 `dist/`、提交、推送、更新 `NEXT.md`、回报（提交 a0028ab1）。

## 实际做成与预览的差别 / 结果
- **A1 实测结果**：`flags.plutonium.page` 是 classFeature 这类（不是 *.html）时，按作者自己的编号构造表（`UrlUtil.URL_TO_HASH_BUILDER`）认它是条目类别，交出口配库条目。职业 / 子职业特性行有了库链接和中文说明。**种族 / 背景特性库里没有单独一条**（它们是种族 / 背景主条目里的一小段），所以挂不上引用。
- **与预览的差别**：为种族 / 背景特性新增 `featureText`（`frame/feature-source.ts`）：作者编号在条目里定位到那一小段，取其中的文字段落，各按「条目里的位置」交出口取中文（展开显示 `ps-shown-desc`）；只取纯文字段落，列表 / 表格不取，定位不到就仍显示物品自己存的说明。来源列另加：授予者是职业时带等级「魔契师 1」，子职业「魔契师 1（不朽者宗主）」，其余是授予者中文名。
- **「放哪一组」的写法**：官方特性页按 `advancementRoot`（授予它的职业 / 种族 / 背景那件物品）分「来源」组，所以放进某一组 = 给新条目写这个官方标记（候选取这个人物现有的官方来源分组 + 自定义分组，`table/feature-create.ts`）；自定义分组写 `flags.tavern-trpg.section`。「主动 / 被动」分组由物品自己的特质与动作算出，不是能选的组。
- **顺带**：特性卡「次数」栏的「max」补官方名字（最大使用次数 / 已用 / 恢复）；展开里 / 菜单 / 窗口标题的「这个法术 / 这件物品」改成按登记（`kindPhrase`：这条特性）；名字列宽按本表最长名字估算，汉字算 1、字母约半个。
- 测试：Chrome `p6-r-features` 19 项（新）、`p6-r-card` 36、`p6-r-table-scroll` 19、`p6-r-bag` 30、`p6-r-activity` 27、`p6-r-spell-page` 36、`p6-r-origins-grants` 2、`p6-r-class-subclass-zh` 5、`p6-r-english-scan` 0 条英文；WebKit 特性页 19；单元 887 全过（新增 `feature-page.test.ts`）；vue-tsc 干净，eslint 0 错误。
- **没验证 / 没做**：库里直接加的专长（如异变内构）来源仍是它自己存的英文先决条件（如 Ravenloft Campaign），要走「候选前置条件」那条出口，另算；「Religious Community」名字是英文 = 库里没有它的中文名（上游缺，不手翻）；只测了魔契师 + 人类变体 + 侍僧一个人物；2024 版特性没跑；特性很多（20 级人物）时 `featureText` 的显示取字耗时没量，若慢改成展开时再取。
