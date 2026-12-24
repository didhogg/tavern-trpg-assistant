# 支线 1 单元 1　开发指令：笔记正文和笔记窗口

长相和操作看[设计稿](P8-rendering_支线1_笔记与关联_UIUX设计.md) §5.4、§9.4。这一份写：数据存成什么样、改哪些文件、按什么次序做、每步在界面上怎么试。

做完以后，从左栏、右栏、图钉点任何一篇，打开的都是新窗口；自己写的和导入的日志，看、写、掷、盖秘密都一样。

## 1　正文存成什么样

存的位置不变：`journal[].pages[].flags['trpg-assistant'].entries`，5etools 正文数组。

### 1.1　作者本来就有的，照用

| 是什么 | 存成 |
|---|---|
| 段落 | `"字"` |
| 粗 斜 下划 删除 | `{@b 字}` `{@i 字}` `{@u 字}` `{@s 字}` |
| 大标题、小标题 | `{type:'entries', name, entries}`，小标题嵌在大标题里，和现在一样 |
| 圆点、编号 | `{type:'list', items}`；编号加 `style:'list-decimal'`；下一层是 items 里再放一个 list |
| 编号从几开始 | 编号那一条上加 `start:3`；从 1 开始的不写（render.js `_renderList` 认） |
| 表格 | `{type:'table', caption?, colLabels, colStyles?, rows}`；列宽写 `col-3-5`，对齐写 `text-center`、`text-right`，同一个字符串里空格隔开 |
| 引文 | `{type:'quote', entries, by?}` |
| 提示框 | `{type:'inset', name?, entries}` |
| 朗读段 | `insetReadaloud` 照引文的样子显示，存着的不改 |
| 分隔线、图片 | `{type:'hr'}`；`{type:'image', href, title?}` 照现在 `imageOfEntry` 认的写 |
| 图片 小 中 满 | 图片上加 `maxWidth:33`（小）、`maxWidth:66`（中），都写 `maxWidthUnits:'%'`；满 = 两个都不写（render.js `_renderImage_getStylePart` 认）。右栏、手机这类窄的地方，哪一档都占满一行 |
| 资料库条目的 整张、卡片 | `{type:'statblock', prop, hash, source, name, displayName?}`；卡片多一个 `collapsed:true` |

### 1.2　本插件的，就这几样，名字照这里

| 是什么 | 存成 | 注意 |
|---|---|---|
| 清单 | 现在的 `trpgChecklist` | 不变 |
| 整段秘密 | 现在的 `{type:'trpgSecret', entries}` | 不变 |
| 几个字的秘密 | `{@trpgSecret 字}` | 里面能套粗斜和药丸 |
| 人物、物品、地点、地图、楼层、图块、图钉、笔记的 卡片、整张 | `{type:'trpgCard', ref, name, view:'card' 或 'full'}` | `ref` 就是 1.3 的去处；`name` 存当时的名字，读不到时显示它 |
| 会撞符号的那一段 | `{type:'trpgText', runs:[{t:'字', m:['b','i','u','s','secret'], to?}, {raw:'{@dice 2d6}'}]}` | 只在读回来对不上时才用。表格格子里放成 `{type:'cell', entry:{type:'trpgText',…}}`；列表的一项直接放它；标题里撞了，把花括号和竖线换成全角 |
| 导入来的、认不出的一段 | `{type:'trpgHtml', html, secret?:true}` | 显示前过 DOMPurify；原文里有秘密段的写 `secret:true`，整块当秘密 |

### 1.3　链接的去处

`{@link 显示字|去处}`。现有的 `trpg:note`、`item`、`person`、`file`、`entry` 和 `{@area 名|图层/要素}`、`{@area 名|scene:图}` 不变，加：

| 去处 | 写法 |
|---|---|
| 图块、图钉、楼层 | `trpg:embedded/<地图>/<tiles、notes、levels>/<编号>`，和 `refs.ts` 的 `embedded` 一一对应，改编号直接走 `remapRef` |
| 笔记里的标题 | `trpg:heading/<笔记>/<页>/<标题的字>`，找不到这个标题就停在这一页开头 |
| 地点、地图（只给 `trpgCard.ref` 用） | `trpg:feature/<图层>/<要素>`、`trpg:scene/<地图>` |
| 只有 Foundry 才有的 | `fvtt:` 加 `encodeURIComponent(原写法)`，这样原写法里有什么符号都不会撞 |

都加进 `note-tags.ts` 的 `TrpgTarget`、`targetString`、`parseTarget`。`mapLinks`、`dropLinks` 跟着认。

### 1.4　骰子和检定

显示的字写进作者的显示字那一格，这样没有登记的战役里也读得通。

| 打的字 | 存成 |
|---|---|
| `2d6+3`、`d20` | `{@dice 2d6+3}`、`{@dice d20}` |
| `2d6+3 火焰伤害` | `{@damage 2d6+3\|2d6+3 火焰伤害\|fire}` |
| `命中 +5` | `{@hit 5\|命中 +5}` |
| `先攻 +2` | `{@initiative 2\|先攻 +2}` |
| `DC 15` | `{@dc 15}` |
| `DC 15 察觉`、`DC 15 的感知（察觉）检定` | `{@dc 15} {@skill Perception\|\|察觉}`，中间一个空格 |
| `DC 13 敏捷豁免` | `{@dc 13} {@actSave dex}` |
| `DC 15 力量检定` | `{@dc 15\|15 力量检定\|ability:str}`，单独一颗。第二格是显示字，作者自己在前面加"DC "；第三格作者不看，记查的是什么 |
| `DC 15 盗贼工具检定` | `{@dc 15\|15 盗贼工具检定\|tool:thief}`，冒号后面是骰盘用的编号。只写"力量检定"、没有难度的不变 |
| `25% 几率` | `{@chance 25\|25% 几率}`；填了成败写进作者的第 4、5 格 |
| `充能 5-6` | `{@recharge 5}` |

- 技能存作者的英文名，显示中文。骰盘要的是 `prc` 这种键，两边的对应从 `vendor/foundry/systems/dnd5e/lang/en.json` 和 `zh.json` 的 `DND5E.SkillPrc` 这类键取，生成出来，不手抄。
- `{@dc}` 紧跟着 `{@skill}` 或 `{@actSave}`、中间只有一个空格，编辑器里并成一颗；存回去还是两个标签。
- 存完读回来的显示字，和用户打的一个字不差。`DC 15 的感知（察觉）检定` 这种长写法，前后的字留成普通字，只把数和技能变成药丸。

## 2　数据这一层改哪些

### 2.1　一处读正文

新建 `src/core/map/note-body.ts`：

```ts
/** 这一页的正文：自己写的直接给；导入的把网页文字转成同一种（按原文缓存，不写回）；读不懂 = null。 */
export function pageEntries(page: Row, env: BodyEnv): unknown[] | null
/** 网页文字 → 正文数组。切段用 html-doc.ts 的 splitTopLevel。 */
export function htmlToEntries(html: string, env: BodyEnv): unknown[]
export interface BodyEnv {
  /** Foundry 的 UUID → 这里的去处；没有 = null，写成 fvtt: 链接。 */
  resolve(uuid: string): TrpgTarget | null
  /** &deg; 这类字符代号 → 字。正式代码用浏览器自己解（textarea），单元测试里传一个进来。 */
  decode(s: string): string
}
```

- `resolve` 按页编号在全部日志里找，不按"哪一篇的哪一页"找。单元 2 把一本拆成好几篇以后，链接还能对上。
- 你先试里的 `转日志.ts` 就是它的底子，把那张手写的字符代号名单换掉。

改成都从它读：

| 文件 | 现在 | 改成 |
|---|---|---|
| `journal.ts` `pageOf`、`readNotes`、`entriesText` 那几行 | 有 `entries` 用 `entries`，不然交 `html` | 一律交 `entries`；`html` 不再交给界面。原文只留在存档里 |
| `note-index.ts:183`、`note-assets.ts:51`、`note-move.ts:23` | 只看 `flags.entries` | 用 `pageEntries`，导入的日志也算得到提到谁、有哪些图 |
| `note-move.ts:52`、`note-order.ts:142`、`journal.ts:374` | 改编号时改 `flags.entries` | 不变。没换过存法的页，网页文字一个字不动 |

### 2.2　存

- 第一次真改导入页：只写 `flags.entries`，`text.content` 不动，它就是留着的原文。撤销时拿掉 `entries`，和原来逐字相同。`flags.htmlOriginal` 不碰。
- 删掉 `setPageHtmlIn`、`setNotePageHtml`、`html-doc.ts` 里存回去的那一半（`encode`、`orig`、`sig`、`docToHtml` 这些），`htmlToDoc` 也不要了。`splitTopLevel` 留着。
- `note-doc.ts` 重写 `entriesToDoc`、`docToEntries`，照 §1 的写法。花括号不放进粗斜秘密的标签里，单独放在外面。
- 每次存以前：`entries = docToEntries(doc)`，再 `entriesToDoc(entries)`，和 `doc` 比字、格式、药丸。不一样的那一段换 `trpgText` 再比一次；还不一样就不写，窗口里红字说没存上。
- 没改就不写：和打开时那一份 `entries` 一样，不调写入，也不显示"保存中"。

### 2.3　限知下看和改

`note-visibility.ts` 加两个，`visibleEntries` 照旧给搜索、左栏、数量、导出用：

```ts
/** 盖住：秘密换成占位，字不交出来。n = 第几块（按原文从前往后数），len = 大约多少字。shown 里的照原样给。 */
export function coverSecrets(entries: unknown[], shown: ReadonlySet<number>): unknown[]
//   整段 → {type:'trpgHidden', n}      几个字 → {@trpgHidden n|len}
/** 放回去：把占位换回 base 里第 n 块。占位被删了的，放回它原来前后那一段旁边。 */
export function restoreSecrets(edited: unknown[], base: unknown[]): unknown[]
```

- `base` 是打开窗口时那一份，窗口开着期间编号不重排。
- `stores/map-notes.ts` 的 `setNotePage(id, pageId, entries, base?)`：限知下先 `restoreSecrets` 再写，去掉"整页有盖着的就拒绝"。存档里出现 `trpgHidden` 就抛错，不许写进去。
- 另给一个 `noteForWindow(id, pageId)`：交名字、`base`、盖好的 `entries`、放在哪、能不能改。露出一块时向它要第 n 块的内容，不从页面里藏着的地方拿。
- 设为秘密不受限知限制；刚设的先露着。

### 2.4　规则体系登记

`rules/system-modules.ts` 的 `SystemModuleSpec` 加一格 `notes`，dnd5e 登记：

```ts
export interface SystemNotesSpec {
  /** 单子里有哪几种、打什么字会变（通用的骰式、几率、随机表、名字、网址不在这里）。 */
  pills: readonly { id: 'check' | 'save' | 'dc' | 'damage' | 'hit' | 'initiative' | 'recharge'; label: string; sample: string }[]
  skills: readonly { tag: string; check: string; label: string }[]      // { tag:'Perception', check:'prc', label:'察觉' }
  abilities: readonly { tag: string; label: string }[]                   // { tag:'dex', label:'敏捷' }
  damageTypes: readonly { tag: string; label: string }[]                 // { tag:'fire', label:'火焰' }
  /** 卡片上写哪几项，列成一张表给哪几列（单元 3 也用它）。 */
  cardFields: Readonly<Record<string, readonly { label: string; field: string }[]>>
}
```

自动认字的规矩写成一张表 `src/core/map/note-autopill.ts`：`{ id, 认什么, 变成什么 }`，通用的写在里面，体系的从登记里生成。界面、粘贴、⋯ 里的"认出正文里的骰式和检定"都调同一个 `findPills(text, spec)`。

### 2.5　不靠资料库掷

- 骰式、伤害、命中、先攻、几率、充能：`useDiceStore()` 的 `setText`、`rollFormula`，不经过 `library-dice.ts`。
- 随机表能不能掷：把 5etools `js/utils.js` 的 `getColRollType`、`getFullRollCol` 和认行首号的那几条搬到 `src/core/rolltable.ts`（MIT，登记进 `THIRD_PARTY_NOTICES.md`），认骰式用 `rules/dice`；落在哪一行用现成的 `rowIndexOf`。
- 检定：`CheckEntryRequest` 加 `dc?: number`，在 `check-tray.ts` 的 `applyEntry` 里 `resetDraft` 之后填；写法照 `ui/dice/entry.ts` 的 `openSaveDcGroup`。

### 2.6　另外几件

| 做什么 | 在哪 |
|---|---|
| 改了人物、地点、笔记的名字，正文里没另写字的药丸跟着变 | 显示时按去处现查名字；`{@link}` 里存的字和当时的名字相同才算没另写 |
| 没有地图也能切限知 | `MapTopBar.vue:49` 的 `disabled` 去掉 `!map.current`；`MapShell.vue:35` 的 Alt+V 同样 |
| 导出给 Foundry | `exportNoteText`：每页的 `text.content` 写一份网页文字（骰式写 `[[/r 2d6]]`，`fvtt:` 还原成原写法，指向同一文件里的写 `@UUID`，其余留字；有几个字秘密的整段写成 `<section class="secret">`），`flags` 里自己那份照留。导回来：`text.content` 和自己转出来的一样就用自己那份，不一样用它的 |
| 提到图块、图钉、楼层、标题 | `targets.ts` 的 `viewOfTarget` 认 `embedded`；标题照笔记显示，后面写"· 标题" |

## 3　界面

新文件都在 `src/ui/map-next/notes/`，样式只写 `src/ui/styles/notes.css`，影子根里 SFC 的 `<style>` 不生效。

```text
NoteWindow.vue          标题栏 [查看][编辑]、出现在、文件夹、工具条、存的状态
 └─ NoteBody.vue        正文。editable 开关切查看和编辑，同一个编辑器实例，撤销不断
     ├─ schema.ts       节点和标记，一处定义；什么能放进什么写在 content 表达式里
     ├─ PillView.vue    药丸（查看时下划线字，编辑时细边带 ×）
     ├─ PillPopover.vue 小窗：骰式、检定豁免、伤害、几率、名字、网址，一个架子
     ├─ InsertMenu.vue  ＋插入、左边 ＋、打 / 共用这一张
     ├─ FormatMenu.vue  格式单子；浮条和工具条共用按钮
     ├─ BlockHandle.vue 左边的 ＋ ⠿
     ├─ table/          搬 Milkdown 的抓手、拖动、落点线；加号条、三张菜单、[掷]
     └─ SecretCover.vue 遮挡块
右栏 NotesSection.vue、图钉 PinDetail.vue 直接放 <NoteBody :editable="false">
```

尺寸，先照这个做，在真窗口里看了再微调：

| 哪里 | 数 |
|---|---|
| 窗口 | `modal.open` 宽 718 高 550；手机铺满 |
| 标题栏、出现在、工具条 | 44、28、40 高；工具条一行放得下，按钮 28 × 28 |
| 正文 | 字 14，行高 1.7，左 44（留给 ＋ ⠿）右 24；段与段 8 |
| 大标题、小标题 | 18 和 15，加粗，上 16 下 6 |
| 药丸 | 高 22，左右 6，圆角 `--r-sm`，图标 13，和字同一条基线，不把行撑高 |
| 药丸的 × | 看得见 14，能点 24 × 24；手机上不画 |
| 表格 | 格子左右 10 上下 6；抓手 20；加号条 14 宽，鼠标到边上才出来 |
| 遮挡条 | 高 30，锁图标 14，字 13 |
| 秘密底色 | 浅 `#FCEFB4` 深 `#4A3F1C`，加进 `tokens.css` 当变量；别的颜色全用现有变量 |
| 手机上能点的 | 44 高 |

按键：`ModalHost.vue` 的 `onKeydown` 先看正文收没收（`event.defaultPrevented`），收了就不管；没收的 Esc、Tab 才归窗口。菜单、小窗画在弹窗外面的，在它们自己的容器上 `@keydown.stop`，不要拦在插件最外层，地图的快捷键还要用。

## 4　先不碰

- 左栏的样子和拖动、好几页的日志变文件夹（单元 2）。这一步只要：`openNote` 给了页就打开那一页，标题是页名；没给就第一页，标题下面多一行"整本 24 篇 ›"，点了选一篇。
- 去资料库、人物、地图里挑（单元 3）。单子里这几项先不画：资料库、人物、地图和地点、图块和图钉、笔记和标题、书和章节、列成一张表；"出现在"的 ＋；"文件夹 ▾"；小窗里的 [换成别的…]。打 @ 直接搜名字要能用。
- 右栏的排版（单元 4）。

## 5　八步，按这个次序

每步做完本地提交一次，写清做到哪。前一步没走通不往下铺。

| 步 | 做什么 | 做完在界面上试 | 相关测试 |
|---|---|---|---|
| 1 | §1、§2.1、§2.2：`note-doc.ts`、`note-body.ts`、`note-tags.ts`、`journal.ts` 和那三处读的地方 | 用试验页打开两份日志样本翻一遍；字、标题、表格、列表、图、秘密、链接和 `真值/` 一样 | `map-note-doc` `map-5e-html-doc` `map-journal` `map-5e-assets` `map-5e-e1-samples` |
| 2 | `NoteWindow`、`NoteBody`、`schema.ts`：标题、段落、列表、清单、引文、提示框、图片、分隔线；查看和编辑切换；自动存；【格式】、浮条、＋ ⠿。`openNote`、`openDraft` 改开它 | 新建一篇写满这些块，切查看，关掉，重开，一样；每种块按三种办法都出得来、都删得掉 | `map-5e-editor` `map-5e-templates` `modal` |
| 3 | §1.4、§2.4、§2.5：药丸、小窗、打字自动变、/ 和 @、点了掷、检定带难度 | 把 §1.4 那张表的左列挨个打一遍；没装资料库的战役里点 `2d6` 也掷得出 | `free-dice-engine` `dice-store` `system-modules` |
| 4 | 表格和随机表：先把搬来的零件放进真弹窗，718 和 390 宽看过，再接菜单、加号条、列宽、左上角骰式、[掷] | 粘一块 Excel；拖行拖列；左上角打 `d6` 按 Tab；掷三次看亮哪行 | 新加 `rolltable` |
| 5 | §2.3：盖住、露出、限知下编辑、放回去；没有地图也能切 | 限知下在秘密前后各写一句，全选删除，切回全知：秘密一字不差 | `map-journal` 加一组 |
| 6 | 导入的日志接进新窗口；第一次改换存法；改名跟着变；导出给 Foundry | 打开 Tych 的 Map Keys 改一句，撤销，和原文件逐字相同；导出再导回一样 | `map-export-roundtrip` `map-roundtrip-relations` |
| 7 | 右栏、图钉换成 `NoteBody`；手机工具条；按键不漏给酒馆。删 `NoteDialog` `NoteEditor` `NotePagePreview` `NewNotePage` `note-extensions` `pill-click`，`mapEnrich`、`enrichNoteHtml` 一起删；`NotesPanel.vue:150` 的"从示例新建"改成开新窗口 | 手机 390 宽写一段、点药丸、删药丸；搜旧文件名一个不剩 | `make test-changed` |
| 8 | 照 §6 从头走一遍，三种宽度逐张看截图，不齐、挤、难认的当场改 | 见 §6 | 前面这些 |

## 6　做成了是什么样：照着点一遍

用 `旧存档/` 的副本和一个新战役各走一遍。Chrome 全走；WebKit 走打字、输入法、拖、键盘、滚动。

1. 新建一篇，标题不写，正文打"火油罐炸开 2d6 火焰伤害，DC 15 察觉能发现引线。"两处自己变成药丸，按退格能变回字。开着中文输入法再来一遍。
2. 点 `2d6 火焰伤害`：编辑里出小窗，改成 `3d6` 药丸跟着变，按一次 ↶ 回到 `2d6`。切到查看再点，骰盘里是 `2d6`。
3. 点 `DC 15 察觉`：骰盘停在检定页，察觉、难度 15 都填好。
4. 列表里套列表，提示框里放表格，格子里打粗体和药丸。用空行回车、↓、Ctrl+回车三种办法各出来一次。反复加块三十次，加不出套娃，任何时候关得掉。
5. 表格：加行加列、拖换位置、改列宽、按 Tab 接着打字不盖掉原来的、按列排序。关窗重开，列宽和次序都在。
6. 左上角打 `d6` 按 Tab，号自己编好；掷三次，亮的那行和点数对得上。没装资料库的战役里也一样。
7. 选中半句点【秘密】变黄；选中三段再点，整块变黄。切到限知都盖着，页面里搜不到那些字；点一下露出来；关窗重开重新盖上。
8. 限知下，在秘密前、后、中间各写一句，全选删除。切回全知，秘密原文一字不差，公开的删掉了。
9. 打开导入的日志：表格、图片、骰子都能用，没有露出 `@UUID[`、`[[/r`。只看就关，存档不变。改一句再撤销，和原文件逐字相同。
10. 旧存档每一篇打开看一遍就关，存档一个字节不变。每篇的字和 `旧存档/每篇正文.json` 一样。
11. 写到一半关掉浏览器页面再开，接着写，再开，两次写的都在。
12. 粗体、斜体、秘密、格子、名字里各打一遍 `{`、`}`、`|`，再手打一段 `{@b 粗}`，存了再开和打的一样。
13. 手机 390 宽：工具条贴在键盘上面，八个按钮不折行，点药丸工具条换成它的，删得掉。
14. 窗口里、菜单开着时各按一次 Ctrl+回车、Esc、Tab，酒馆没有反应。
15. 真编辑器随机操作 1,200 次，存一遍读一遍，没有报错、没有丢字。

截图至少这几张，默认、最窄、手机三种宽度：查看、编辑、药丸小窗、插入单子、表格带抓手、限知盖着、导入的日志、右栏里的同一篇。

## 7　样本在哪

- 日志样本和标准答案：`work/p8-rendering/支线1基准/开发用/`、`真值/`；地下城那份在参考目录 `地图数据/tychmaps-dotmm/vtt-data/module-vtt-bundle.json`，只读。
- 旧存档：`work/p8-rendering/支线1基准/旧存档/`，打开办法看 `说明.md`。
- 起界面的台子：`旧存档/台.mjs`、`work/p8-rendering/返工基准/台子.mjs`。
