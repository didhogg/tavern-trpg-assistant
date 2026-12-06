# P6-R 物品动作名译文：执行交接（留后做；驾驶员 2026-12-06 叫停，**没有批准任何方案和任何译文**）

> 给之后接手的 agent。驾驶员 12-06 说「动作翻译先不做了，写交接文档留后」。本文只记：现状、已经查过的来源、可选方案、做的步骤和验收。**开工前必须先问驾驶员选哪个方案（§4）**，没问不准动译名表。
> 关联：`P6-R_物品动作_原理与方案.md`（动作从哪来、怎么显示）、`P6-R_背包页修订_最终方案与执行文档.md` §13（英文动作名三种来源）、§22（物品动作单元记录）、`P6_完整建卡器_第3段_作者界面字中文包_交接.md`（中文包生成器的来源顺序与规则，**译名的规则以它为准**）。

## 0.1 重要更正（12-06 稍后，驾驶员指出「翻译是挂在条目编号上、从编号取的，不是从清单表一个个映射」，我回头核对）

**下面 §1～§5 的做法（按名字、按词、按句式查表）整体建立在一个没核对完的前提上：「这些名字没有现成中文」。核对结果推翻了一部分。**

```
563 个“没中文”的动作名
 ├─ 197 个：中文数据包的补充文件（data/foundry-items.json 等）里，同一个条目、同一个位置，
 │         已经挂着中文（例：Use Poison → 使用毒药、Throw → 投掷、Count Beans → 数豆子），197 个都只有一种中文
 └─ 366 个：不在这几个补充文件里（来源是 dnd5e 官方资料包自己的物品 / 法术文档，没有中文对照条目）
```

- **证据**（真机，Chrome，2014 战役，`cn-official` / `en-official` 都已装）：用 `tests/e2e/library/harness.ts` 新增的 `readSourceFile` 读中英两版 `data/foundry-items.json`（item 419 条、baseitem、magicvariant）：抽 313 个带动作的条目，**313 个在中文版里都有同编号条目，动作名也都翻了**；再把 563 个名字对 6 个补充文件（items、class、spells、feats、optionalfeatures、races）里的全部动作名：197 个命中，且都有中文。
- **为什么之前没发现**：§2 的来源表只查了「条目名」「界面字」类的来源，**没有查中文数据包里按条目编号挂着的补充文件**；而这条路径已经有现成机制（`src/rules/kernel/sidecar.ts` 把条目和同编号补充记录配成英 ⇄ 中，交显示出口按位置换）。
- **现在动作名的显示走的是另一条路**：`frame/sheet-view.ts` 的 `markActivity` 只用 `uiText`（按英文句子的编号查译文表），没有走「条目 + 位置」这一路。所以那 197 个中文明明就挂在条目上，显示出口却没取到。
- **已做（12-06，驾驶员批准「你先做完」）**：`frame/sheet-view.ts` 的 `markActivity` 在取不到译文表、也不是句子里嵌物品名的情况下，改用 `fromEntry(动作名)`，显示出口在这个人物用到的条目和同编号补充记录里按位置找中文（`sidecar.ts` 现成的配对）。找不到或有多种中文就照旧显示英文，并记进「未翻译」。
  - 真机（Chrome、WebKit）：2024 版魔豆之袋的动作名从 `Count Beans / Dump Beans / Plant Bean` 变成 `数豆子 / 豆子倾泻 / 种植豆子`，刺客之血的 `Use Poison` 变成 `使用毒药`；2014 版魔豆之袋（本来就是中文）没变；毒药工具的 `Use Tools` 补充文件里没有，仍是英文。测试 `tests/e2e/library/p6-r-activity-names.mjs`。
  - 回归：`p6-r-activity`、`p6-r-bag`、`p6-r-card` 通过（Chrome）。
  - **注意口径**：197 是「**名字**」的个数（这些英文名在中文补充文件里有同位置中文）。具体哪件物品显示中文，取决于这个人物身上有没有带这个动作的条目（物品、职业、法术、专长、种族）。
- **剩下的（交给接手的 agent）**：`tests/e2e/library/p6-r-activity-remaining.mjs`（扫描工具）会重算：563 个没有译文表中文的动作名里，**197 个已按条目显示中文（不用再管）**、同名多种中文 0 个、**366 个补充文件里没有**（来源是 dnd5e 官方资料包自己的物品 / 法术文档，例：`Use Tools`、`Card Effect`、`Escape Check`）。结果写进 `work/p6-display-fix/动作名剩余.json`（`left` 就是 366 个的清单，带出处）。
- **这 366 个怎么办（接手先问驾驶员）**：
  1. **先判断它们到底显示不显示给玩家**：名单来自官方资料包的全部文档，不等于玩家的人物上会出现（人物的物品是从中文 / 英文数据包条目导入的，动作来自补充文件，不是官方资料包）。**先用真机扫一批常见物品，看这 366 个里实际出现在人物上的有多少**（例：毒药工具的 `Use Tools` 出现了；方法参考 `p6-r-activity-names.mjs` 往背包加物品读动作名），再决定要不要全翻。
  2. 要翻的，译文**尽量挂在条目编号上**，不要做一张「英文句子 → 中文」的总表。挂在哪（存哪个文件、什么形状）会新增一种数据放法，**必须先问驾驶员**，不要自己定。
  3. §4 的三层方案（按词、按句式）只用于第 2 步剩下的，在驾驶员选定之前不动。

## 0. 一句话

玩家看物品里的动作时，有 563 个动作名还是英文（例：`Use Poison`、`Play a Known Tune`、`Exhale Fire`、`Trigger (1-4)`）。它们是作者导入程序（Plutonium）自己写的动作短语，不是游戏条目名，**本地和网上都没有现成的整套中文**。要变成中文，只能走「按词、按句式起草，驾驶员批」，经现有的中文包生成器出口。

## 1. 现状（2026-12-06 实测）

```
动作名（来自资料包 system.activities[].name）  共 948 个不同名字
 ├─ 385 个已有中文   （驾驶员批复 → 5e_chn → 大译名表，已接线，显示走 uiText 出口）
 └─ 563 个没有中文   （显示英文原文，共出现 833 次）
```

- **权威名单**：`vendor/foundry/lang-packs.review.json` 的 `upstreamMessages` 里，`origins` 含 `system.activities`、`translation` 为 `null` 的条目（948 条里 563 条）。名单每次重跑 `npm run gen:kernel-lang` 会变，**以重新取到的为准**，不要用旧清单。
- 旧清单（12-06 的快照）：`work/p6-display-fix/动作名复核清单.md`（一、没有中文 563 条，按出现次数排；二、自动取到中文的 385 条，请看有没有取错词义，例：`Drink → 饮品` 是名词、`Light → 光线`）。
- 分布：资料包 `equipment24` 216 个、`spells` 165、`items` 63、`monsterfeatures24` 49、`classes24` 45、`spells24` 25，其余很少。
- 形状：动词加名词短语 307 个；以 Save / Check / Damage / Attack 结尾 98 个；带括号限定 71 个（`Trigger (1-4)`）；冒号分段 61 个（`Earthquake: Save`）；单个词 26 个。
- 集中度：只出现 1 次的名字 487 个；出现最多的前 50 个名字只占 35% 的出现次数。**逐个批 563 条不划算。**
- 单词：这 563 个名字里一共 653 个不同单词；162 个在 dnd5e 中文包里有现成词，182 个只在 5etools 站或维基名表里有，**309 个哪里都没有**。

## 2. 已经查过的来源（别重查，结论在这里）

**本地**（数字是 12-06 脚本统计，近似）：

| 来源 | 位置 | 结论 |
|---|---|---|
| 驾驶员批复、5e_chn、大译名表 | `tools/approved-translations.json`、`vendor/foundry/systems/dnd5e/lang/{en,zh}.json`、`tools/lib/terms.mjs` | 现有三路；这 563 个都没对上 |
| 中文 5etools 站数据 + 灰机维基名表（共 6.5 万条英中对照） | `/Users/xxx/tavern-trpg-data-next/_upstream/dump_cn/*.json`（`ENG_name` 对 `name`）、`_upstream/wiki_names.json` | 整句完全一致的只有 **9 个名字**（22 次，占 2.6%）。名字里包着一个已知条目名的再有 122 个（去括号 37、冒号拆开 43、去结尾 Damage/Save/Check/Attack 42），但**只对上一块，不是整句译文**，还有歧义（`Light` 同时对上 光线 / 光亮术 / 轻型；`Escape` 对上 逃脱 / 逃亡 / 撤退）。其余 **432 个名字（634 次）里没有任何已知条目名** |
| 5e_chn 的子目录 PHB24、DMG24、MM25、TCE 等 | `/Users/xxx/DND- reference（DO NO DELETE！）/5e_chn-main/` | 只有语言键，没有物品或动作名 |
| foundry_chn、mega_chn、midi-qol | 同上参考目录 | 界面和模组翻译，无动作名；midi-qol 只有繁体界面 |
| Plutonium 各版本目录 | 同上 | 没有任何中文文件 |
| 5e-translator（社区工具） | 同上 | 用 AI 加术语库翻译 5etools 数据；是做法参考，不是现成译文 |

**上网**（12-06）：搜了「Plutonium 汉化」「dnd5e 活动汉化 Babele」「fvtt-cn compendium」「Plutonium zh-CN」。结论：Plutonium 没有汉化；fvtt-cn 组织 27 个仓库里没有 dnd5e 物品或法术的汉化仓库（只有 PF1e、PF2e、SWADE 的）；繁体 `dnd5e-taiwan-zh-tw`（GitLab `fvtt-zh_TW/dnd5e-taiwan-zh-tw`，Foundry 13）**目录和 README 没读出来，不能说它没有物品翻译**；西班牙语 `translate-dnd5e-sdr2-es`（GitHub `foundryvtt-sinregistrar`）用 Babele 的 `activities` 转换器翻活动名，说明做法通行，**转换器源码（`scripts/converters/activities.js`）没读**。

**调查脚本**（本机，`work/` 不进 git）：`work/p6-display-fix/action-name-research/`（`idx_sources.py` 建英中名字索引、`match563.py` 分层匹配、`act563.json` 当时的名单、`tiers.json` 分层结果）。名单变了要重跑。

## 3. 根因（为什么没中文）

这些名字是 Plutonium 作者给自动化数据（`foundry-items.json` 等）里的动作起的名字，译名只来自中文包生成器的来源链；链上的来源都是「条目名」或「界面字」，而这些是**动作短语**，没有对应的现成中文。不是接线问题。显示出口已经通了（`sheet-view.ts markActivity` → `uiText`）：生成器给了译文，界面立刻显示。

## 4. 方案（驾驶员没选；**接手先问**）

```
563 个名字
 ├─ 第 1 层 自动（不用批）：整句对得上已知条目的 9 个，直接用          → 约 2.6%
 ├─ 第 2 层 机器按句式拼「建议译法」进复核清单（不直接生效）
 │    句式：X: Y · X (Y) · X + Save/Check/Damage/Attack · 动词 + 名词…
 │    X 取已知条目名，句式词取 dnd5e 中文包的词，例：Hunter's Mark Damage → 猎人印记伤害
 │    有歧义的（Escape 等）标出来让驾驶员挑
 └─ 第 3 层 没有现成译词的约 309 个词：agent 起草词表，驾驶员按「词」批一次，所有名字共用
```

驾驶员要定的三件事：

1. **第 3 层谁起草？** A（推荐）：agent 起草约 309 个词的词表，加「前 50 个高频名字」一页完整译法，驾驶员批；B：只做第 1、2 层，其余继续显示英文；C：先找外部翻译工具（`5e-translator` 那种 AI 加术语库）批量起草——这是新机制，等 A 做完不够再说。
2. **第 2 层的拼接句式要不要做？** 它是一张小登记表（加一类句式 = 加一行），不是手写译文，但是新机制，要驾驶员点头。
3. **施法动作名（D12）**：导入程序给「施法」动作起的名字就是法术英文名，带着法术编号，可以按编号取【库】里的法术中文名。和上面互不依赖，可另开小单元。设计见 `P6-R_物品动作_原理与方案.md` §3 与执行文档 §13。

## 5. 执行步骤（驾驶员选定方案后）

1. **取名单**：重跑 `npm run gen:kernel-lang`（不改任何输入，只为拿最新的 `lang-packs.review.json`），按 §1 的口径取出没有中文的动作名。
2. **第 1 层**：给生成器加一路「按名字对中文条目」的来源（读 `_upstream/dump_cn` 的 `ENG_name`↔`name`，登记式，加一路 = 加一行；位置在大译名表之后、复核之前），只收**整句一致且只有一种中文**的；多种中文的进复核清单。生成器是 `tools/build-kernel-lang.mjs`，来源读取参考 `tools/lib/community-langs.mjs`、`tools/lib/site-pairs.mjs` 的写法。
3. **第 2 层**（若批准）：句式登记表放在 `tools/` 下一个独立的小文件（登记式），只产出**建议译法**写进复核清单（`status: review`），不进 `zh.json`。
4. **第 3 层**（若批准）：起草的词表和高频名字写成复核表，格式照 `work/p6-display-fix/动作名复核清单.md`（英文 | 建议译法 | 出现次数 | 出处 | 备注）。翻译规则照 `P6_完整建卡器_第3段_作者界面字中文包_交接.md` §3.2（术语统一：法术、专长、检定、豁免、熟练…；全角标点；保留 `{}` 与骰子式；不臆造规则意思）。
5. **批复落盘**：驾驶员批过的条目写进 `tools/approved-translations.json`，格式不变：
   ```json
   { "lang": "zh", "package": "plutonium", "text": "Use Poison", "translation": "使用毒药", "approval": "驾驶员 2026-xx-xx 批复动作名复核清单" }
   ```
6. **重生成**：`npm run gen:kernel-lang`，看 `lang-packs.review.json` 里动作名的 `translation: null` 数是否下降到预期。
7. **验收**：
   - 单元测试全过（`npx vitest run tests/unit`），类型检查和 lint 0 错；
   - 真机：`tests/e2e/library/p6-r-activity.mjs`（物品卡「活动」页签的动作名）、`p6-r-card.mjs`（行动页动作名）、`p6-r-bag.mjs` 各跑 Chrome 一遍；选一件带英文动作名的物品（例：镣铐，`Attempt Escape` 等）看到中文；
   - 报告里写：没有译文的剩多少、哪些是驾驶员留着不翻的。

## 6. 禁止

- **不手写译文塞进程序**，不新建语言文件、不新建第二套译名格式（见 `P6_显示文字统一取字_修复与参考核查.md` 与 R26、R35）。
- **不替驾驶员批译文**：agent 起草的一律进复核清单，驾驶员批了才写 `approved-translations.json`。
- 不用「相似度」或「重叠最多」去配对英中名字（项目规则：比对追出处，不做相似度配对）。
- 不为了过测试改断言；失败先反省方法（比如匹配规则的大小写、括号、标点）。
- 不碰界面（物品卡、行动页）和动作的读写代码；这件事只在生成器和译名表里。

## 7. 相关文件

| 文件 | 作用 |
|---|---|
| `tools/build-kernel-lang.mjs`（`npm run gen:kernel-lang`） | 中文包生成器；产出各包 `lang/zh.json`、`lang-packs.json`、`vendor/foundry/lang-packs.review.json` |
| `tools/lib/upstream-messages.mjs` | 从资料包里提取待翻字串，含 `system.activities[].name`（第 38 行） |
| `tools/approved-translations.json` | 驾驶员批过的译文，最高优先 |
| `tools/lib/terms.mjs`、`community-langs.mjs`、`site-pairs.mjs` | 大译名表、5e_chn、中文站配对的读取 |
| `src/rules/kernel/frame/sheet-view.ts` `markActivity` | 动作名走显示出口（已通，不用改） |
| `work/p6-display-fix/动作名复核清单.md` | 12-06 快照名单 |
| `work/p6-display-fix/action-name-research/` | 本次调查脚本与结果 |
