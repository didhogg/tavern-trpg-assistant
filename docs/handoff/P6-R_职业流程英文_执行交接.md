# P6-R 职业 / 等级流程里的英文：执行交接（驾驶员 2026-12-06 批准分工；套组特殊物品已做完，其余交给接手的 agent）

> 给之后接手的 agent，和 `P6-R_动作名译文_执行交接.md` 同属「译文核对」这一类繁琐重复的活，来源规则、禁止项一致。
> 驾驶员的原话：「回到复杂等级/职业登记调整流程中物品出现英文的问题，请你查证后向我请求批准，我批准后再写交接文档，我和之前的动作文件翻译一起交给另一个 agent 做这些繁琐重复的翻译核对工作」。批准内容：**A 全量扫描列清单、B 译文走现成来源再进已批准译文表；C（套组特殊物品）我先做完。**
> 关联：`P6-R_邪术士一级法术与换职业问题_调查.md` §5「英文」、`P6_完整建卡器_第3段_作者界面字中文包_交接.md`（作者界面字中文包的来源顺序与规则，**译名规则以它为准**）。

## 0. 一句话

作者导入程序（Plutonium）问答里还有几句英文：**一句是运行时拼出来的标题，一句是带等级范围的说明句**，我们的译文表只有同一句话的「单数」版本。你要做的是：先把全部职业 × 等级的问答扫一遍列出还有哪些英文句子，再按现成来源把它们补进中文包，不手写、不凭印象翻。

## 0.1 译文的挂法（驾驶员 12-06 稍后更正，先读这一节）

> 驾驶员：「翻译就算写清单，也是补挂在一个条目的编号上，从编号取的，不是一个一个单独从清单表映射查。」

```
能挂在条目编号上的   →  一律走「条目编号 + 位置」取中文（中文数据包里同编号条目、补充记录、套组 packContents…），不进任何译文表
没有条目可挂的       →  才是「作者界面句子」（作者程序写死的问答句子），走第 3 段交接定的译文表（按英文句子的编号），这是现有机制，
                       但要在汇报里单独标出来，驾驶员认不认这一类走表，要他点头
```

- **C（套组特殊物品）**：已按这条做——先按**套组条目的编号**（英文名 + 来源）把英中两版配对，再在这条条目里按位置取中文，没有任何「物品名 → 译名」的表。
- **② 额外法术标题**：括号里的子职业名本来就挂在子职业条目上，用 `fromEntry` 取（见 §4）；`Additional Spells` 这个固定词是作者界面句子，走译文表。
- **③ 填充法术书说明句**：这是作者程序写死的问答句子，**没有条目可挂**，只能走译文表（补一行复数模板）。这是例外，要驾驶员确认。
- **先核对「条目上是不是已经挂着中文」再谈翻译**：动作名那边就是例子——563 个「没中文」的名字里 197 个其实已经挂在中文数据包的补充文件里（见 `P6-R_动作名译文_执行交接.md` §0.1）。扫出来的每一句英文，先查它是不是出在某条条目的文字里、中文版同位置有没有，**有就走编号，不补表**。

## 1. 已经做完的（C，不用再做）

```
修之前：确认清单 / 人物背包页            修之后：
  战利品：Little Bag of Sand、Small Knife     战利品：小袋沙子、小刀
  装备：Vestments  容器：Alms Box             装备：祭袍  容器：募捐盒
  战利品：Block of Incense、Censer            战利品：香块、香炉
  战利品：Feet of String                      战利品：10尺的细绳
```

- **原因**：套组（学者套组、祭司套组、盗贼套组、除魔人套组）里的「特殊」物品，作者按套组条目里的一行文字造成杂项物品，库里没有它们自己的条目，名字只能到套组条目里按位置找中文。
- **做法**：`src/rules/kernel/sidecar.ts` 新增 `packPairsOf`，把物品总表（`data/items.json`）里每个带 `packContents` 的条目配成「英文 ⇄ 中文」对照，交给唯一显示出口（`display.ts`）按位置换。不写套组名单，没有新增存档字段（人物身上存的名字还是作者造的英文，显示时按位置取中文）。
- **验证**：`tests/e2e/library/p6-r-pack-special.mjs`（Chrome、WebKit 各通过）：法师、牧师、游荡者 1 级的确认清单和背包页（展开容器后）都没有英文物品名。单元测试在 `tests/unit/kernel-sidecar.test.ts`。
- **没验证**：圣武士只用确认清单看过（和牧师同一个祭司套组）；除魔人套组（那 8 条里的最后 1 条）没单独跑，机制相同。

## 2. 还剩的英文（真机查到的，2014 战役，官方中文包 + 英文包）

| # | 英文句子 | 出现在 | 为什么没中文 |
|---|---|---|---|
| ② | `Additional Spells (Arcana Domain)` | 牧师（奥秘领域）加职业时「额外法术」那一题的标题 | 作者源码里标题是 `Additional Spells${来源名 ? ` (${来源名})` : ""}`，运行时拼出来；译文表（`tools/plutonium-ui-translations.json`）里没有这一句，括号里还夹着英文的子职业名，整句匹配不上 |
| ③ | `Do you want to populate the spellbook for this class (for class levels 1-5)?` | 牧师、圣武士、德鲁伊（准备法术职业）「填充法术书」那一题的说明句 | 译文表里只有**单数** `…(for class level {})?`（译为「要按这个职业（{} 级）把可准备的法术填进法术书吗？」），运行时一次加多个等级时是**复数加范围** `class levels 1-5`，对不上模板 |

> 这两句的位置：标题走 `frame/author-ask-composite.ts` 的 `additionalSpells.read`（`ui(comp.modalTitle)`）；说明句走 `frame/author-ask-kinds.ts` 的 `ui(plain(htmlDescription))`。取字函数是 `frame/system-text.ts` 的 `uiText`：先按作者程序字串编号精确匹配，再按含 `{}` 的模板句匹配，最后按原文反查。**所以补法是补译文表里的模板，不是改代码。**

**没复现、也不要硬说没问题的：**
- 起始装备下拉里的「手斧 / Handaxe、标枪 / Javelin 中英成对」：**12-07 已查明并修复**——驾驶员的战役屏蔽了 2024 版（XPHB），作者加载器读的是装了的全部书、不认战役范围，问答这条路没把看不见的 2024 版候选去掉，落回英文名。修法 `src/rules/kernel/ask-scope.ts`（问答交给界面前按战役范围筛候选，和建卡起始装备 `starting-options.ts` 同一条规则），测试 `p6-r-equip-scope`（战役屏蔽 2024 版）。此前「官方中英包范围内没复现」是因为测试战役没屏蔽 2024 版。
- 2024 规则战役现在建不了（产品提示结算规则没接入），所以只扫了 2014 战役；2024 版职业没扫。

## 3. 任务 A：全量扫描，列出所有还有英文的句子

**工具**：`tests/e2e/library/p6-r-english-scan.mjs`（不是测试，只收集）。每个「职业 × 目标等级」新建一个空白人物，按默认答完作者的问答，把每一题和最后确认清单整页里带英文的行收下来，起始装备下拉也一项项读。

```bash
# 工作目录 = 仓库根；一次一个，别并行；端口 47337；每次最多 2～3 个职业（单条命令不超过 10 分钟）
SKIP_BUILD=1 CLASSES=牧师,游荡者 LV=5 TAG=cleric-rogue-5 perl -e 'alarm 590; exec @ARGV' node tests/e2e/library/p6-r-english-scan.mjs
# 第一次不带 SKIP_BUILD（先构建一次）；WebKit 加 ENGINE=webkit
```

- 输出：`work/p6-english-scan/<TAG>.json`（每职业每一步的英文行、下拉统计），屏幕上按「英文句子 ← 出现位置」汇总。已经跑过：牧师 5 级、游荡者 5 级各一次，只剩 ②③ 两句。
- **要扫的范围**（别漏）：12 个 PHB 职业（战士、法师、牧师、游侠、吟游诗人、德鲁伊、野蛮人、武僧、圣武士、游荡者、术士、魔契师）× 目标等级 **1、3、5、9、13、17、20**（作者问答在这些等级会出子职业、属性提升 / 专长、专精、战斗风格、魔契 / 奥秘类选项、额外法术）；再加一个多职业例子（先加一个职业到 3 级，再加另一个职业，看兼职那一路的问答）。子职业用第一个。
- **把结果汇总成一份清单**：`work/p6-english-scan/英文句子清单.md`（git 忽略的 `work/` 里）。每行：英文原句、出现在哪个职业 / 等级 / 哪一题、是不是已有模板（查 `tools/plutonium-ui-translations.json`）。已经能确定属于 §2 的 ②③ 的不用再列。

## 4. 任务 B：把清单里的英文补成中文（走现成来源，不手写）

**先问驾驶员**：这批句子的性质是作者界面字（`P6_完整建卡器_第3段_作者界面字中文包_交接.md` 管的那一类），`tools/plutonium-ui-translations.json` 里这类译文的 `note` 写着「驾驶员 11-24 授权细节自定」。**这个授权现在还算不算数，开工前问驾驶员一句**，他说不算就把译文逐条交他批。

**来源顺序**（照第 3 段交接文档，不要自己重排）：
1. 现成中文：dnd5e 中文包、`5e_chn` 社区文件、作者译名表、5etools 中文站，句子里的词优先取这些来源已有的译法（译名一致，例如「法术书」「职业等级」「额外法术」）。
2. 模板（仅限没有条目可挂的作者界面句子）：含运行时数字 / 名字的句子，写成含 `{}` 的模板（和 `Do you want to populate the spellbook for this class (for class level {})?` 一样），`{}` 位置的名字 / 数字由现有机制按顺序填。
3. 都没有，再起草，进 `tools/plutonium-ui-translations.json`（`status` 先写 `review`，等驾驶员批了才改 `final`）。

**写进哪里 / 怎么生效**：补 `tools/plutonium-ui-translations.json` 的行 → 重跑 `npm run gen:kernel-lang`（`tools/build-kernel-lang.mjs`）→ 语言包重新生成 → 显示出口取到。**不要改 `system-text.ts`、`author-ask-*.ts` 的取字逻辑去绕。**

**对 ②③ 具体要做的**：
- ③：再补一行复数模板 `Do you want to populate the spellbook for this class (for class levels {})?`，`{}` 是「1-5」这样的范围，中文译法和已有单数那行保持一致的措辞（「要按这个职业（{} 级）把可准备的法术填进法术书吗？」）。
- ②：这一句**不能只补模板**：括号里的 `Arcana Domain` 是子职业名，模板空位 `{}` 的参数现在原样显示（`uiText` 里模板参数走 `asData`，不会换成中文），补了模板也只会得到「额外法术（Arcana Domain）」。正确做法是小改一处代码：`author-ask-composite.ts` 的 `additionalSpells.read` 不再把整句 `comp.modalTitle` 交 `ui()`，而是拆成「固定词 `Additional Spells`（走译文表，补这一句单独的译文）+ 括号里的来源名（`comp._sourceHintText`，用 `fromEntry` 按条目位置换成本战役的名字，和这个文件里 `setLabel` 对方案名的做法一样）」，用 `plugin('{0}（{1}）', …)` 拼起来。**这是改代码，不是翻译**，改之前先把方案（含括号里的名字是怎么取到中文的）发给驾驶员预览。

## 5. 验收

- 重跑任务 A 的扫描：除了驾驶员批准保留的，**确认清单和每一步的问答都没有英文行**。
- `npm run gen:kernel-lang` 之后：`npx vitest run` 全过、`npx vue-tsc --noEmit`、eslint 0 错。
- 回归：`p6-r-pack-special`（本交接里已做的 C）、`p6-r-class-flow`、`p6-r-class-fix`，Chrome 一个、WebKit 一个（`ENGINE=webkit`）。
- 汇报：每条英文句子「原文 → 中文 → 来源」一行，驾驶员只看这张表。

## 6. 禁止

- 手写译文直接塞进译文表或代码；凭印象翻（先查现成来源，来源写进汇报）。
- 为了不显示英文去改取字逻辑、加物品名单、按职业名分支。
- 顺手做动作名译文（那是另一份交接 `P6-R_动作名译文_执行交接.md`，驾驶员叫停了要先选方案）。
- 把本机夹具装不上自制包写成「自制包没问题」。

## 7. 相关文件

- `src/rules/kernel/sidecar.ts`（套组对照，已做）、`src/rules/kernel/display.ts`（唯一显示出口）、`src/rules/kernel/locale.ts`（`zhAt` 按位置取中文）
- `src/rules/kernel/frame/system-text.ts`（`uiText`：作者界面字取中文的三道）、`frame/author-ask-composite.ts`、`frame/author-ask-kinds.ts`
- `tools/plutonium-ui-translations.json`（作者界面字译文表）、`tools/build-plutonium-ui-draft.mjs`（收字、算来源候选）、`tools/build-kernel-lang.mjs`（生成语言包）、`vendor/foundry/lang-packs.review.json`
- 测试：`tests/e2e/library/p6-r-pack-special.mjs`、`tests/e2e/library/p6-r-english-scan.mjs`、`tests/unit/kernel-sidecar.test.ts`
