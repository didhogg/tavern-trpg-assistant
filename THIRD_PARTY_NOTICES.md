# 第三方声明

本项目代码以 AGPL-3.0 发布。以下第三方组件按各自的许可使用：

| 组件 | 用途 | 许可 |
|---|---|---|
| OpenLayers 10.11.0（`ol`） | 地图页画布：图片、瓦片、视频、点线面、镜头和手势（`src/ui/map-next/canvas/`，P8-5-R 第 4 步） | BSD-2-Clause |
| Leaflet 1.9.4 | 地图页底座（P8-1：单张底图像素坐标显示、拖动、缩放；P8-0 定案 B） | BSD-2-Clause |
| tavern-map `src/layer-image.ts` 的读图片尺寸（`src/core/map/image-read.ts`，整段搬入，注明改动） | 导入底图时读图片宽高 | 驾驶员自己的项目 |
| Leaflet-Geoman 免费版 2.20.8（@geoman-io/leaflet-geoman-free） | 地图画图：打点 / 折线 / 多边形 / 矩形 / 圆、拖顶点、吸附已有点和边（UNIT 4；构建时给它注入插件自己的 Leaflet，不挂全局） | MIT |
| honeycomb-grid 4.1.5 | 六角网格坐标：点在哪一格、格心、格角（UNIT 4，`src/core/map/grid.ts`） | MIT |
| tavern-map 网格校准与距离文字（`layer-map.ts` drawGrid / 网格拉手 / Alt+滚轮、`layer-distance.ts` roundAmount / formatCellDistance，搬进 `src/core/map/grid.ts`、`src/ui/map/draw/`，注明改动） | 网格画法与校准手感、距离显示（UNIT 4） | 驾驶员自己的项目 |
| topojson-client 3.1.0 | 读 TopoJSON（UNIT 3） | ISC |
| @tmcw/togeojson 7.1.4 | 读 KML / KMZ / GPX（UNIT 3） | BSD-2-Clause |
| shpjs 6.2.0 | 读 Shapefile（zip）（UNIT 3） | MIT |
| flatgeobuf 4.6.1 | 读 FlatGeobuf（UNIT 3） | BSD-3-Clause |
| papaparse 5.7.1 | 读 CSV / TSV（UNIT 3） | MIT |
| @dice-roller/rpg-dice-roller | 自由骰纯 JS 掷骰与公式解析引擎（支持骰池取舍、爆炸、重骰、成功数与 Fate 骰） | MIT |
| tsx | 开发期直接运行 TypeScript 构建脚本（`tools/data/`） | MIT |
| Phosphor Icons（Regular） | 界面图标，以内联 SVG 路径写入 `src/ui/kit/icons.ts`；素材库「内置」预置 `@phosphor-icons/core` 的全部 Regular 图标（`src/core/assets/builtin/phosphor-regular.generated.ts`，懒加载，由 `npm run assets:phosphor` 生成） | MIT |
| Foundry dnd5e 6.1.0 | 2014 SRD 结构化字段的交叉校验、部分 uses/effects/activities | 系统代码 MIT；SRD 5.1 内容 CC BY 4.0 |
| 5e-bits/5e-database | 2014 法术位/职业资源值的公开 API 对照，不导入 | MIT（底层 SRD OGL 1.0a） |
| Open5e | 公开 SRD 数据对照，不导入 | 修改版 MIT（SRD OGL 1.0a） |
| sharp | 开发期头像解码、缩放、灰度（`art:focus`） | Apache-2.0 |
| @techstark/opencv-js | 开发期 token 模板匹配（`art:focus`） | Apache-2.0 |
| smartcrop-sharp | 开发期头像画面重心裁切（`art:focus`） | MIT |
| Game-icons（game-icons.net，官方仓库 game-icons/icons，提交 82d9488） | ① 素材库「内置」整包预置 4180 个图标（`src/core/assets/builtin/game-icons.generated.ts`，懒加载，由 `npm run assets:gameicons` 从官方仓库整包生成，每个图标的作者 = 官方仓库里它所在的作者文件夹）；② 生物类型图标（`src/ui/kit/creatureIcons.ts`） | CC BY 3.0（Viscious Speed、Zeromancer 为 CC0）；全部作者名单见 设置 › 关于 › 第三方资源与许可（来自官方 license.txt）；②的作者：Lorc（beast-eye、flat-paw-print、flat-star、gear-hammer、dragon-head、flame-tunnel、fairy、daemon-skull、monster-grasp、goo-skull、flamed-leaf、crowned-skull、uncertainty）、Delapouite（giant、person）。修改：去掉原图的黑色底方块，颜色改为跟随界面配色 |
| js-yaml | 开发期把 dnd5e 作者 YAML 资料包原样转 JSON（`tools/vendor-kernel-data.mjs`） | MIT |
| ajv 8.18.0 | 自制 JSON 结构校验：开发期把作者结构定义预编译成独立校验器（`tools/build-brew-validator.mjs`，P5 B-12），产物 `vendor/brew-schema/validator.js` 里带着它的两个运行时小函数 | MIT |
| esbuild 0.28.2 | 开发期把上面的校验器压缩打包成单个文件 | MIT |
| fast-uri 3.1.0 | 同上，开发期 ajv 解析结构文件之间的相对引用；固定在 3.1.0（3.1.9 起解析相对引用的结果变了，编译会失败） | BSD-3-Clause |
| json-source-map 0.6.1 | 同上，运行时给校验错误标出原文行列（作者的校验器用的也是它） | MIT |
| 5etools-utils 0.17.24 的 `schema/brew`（`vendor/brew-schema/schema/`，由 `tools/vendor-brew-schema.mjs` 原样取自 npm） | 作者的自制数据结构定义，校验自制 JSON 用 | MIT（包的 package.json 声明；包内无单独许可文件） |
| 5etools-cn `validate-homebrew-json-shim.mjs` 里的结构扩展（`tools/build-brew-validator.mjs` 的 `applyCnSchemaExtensions`，照抄其做法并注明出处） | 给作者自制结构定义补中文仓库自己加的 `ENG_name`（及 `_meta.translators`），避免中文自制被误判不合格 | MIT（5etools-cn 的 `package.json` 与 LICENSE 第 I 部分：源码为 MIT） |
| plutonium-scenes 的 `test/schema/shared.json`（`vendor/brew-schema/remote/`） | 上面结构定义里唯一的外部引用（作者测试器联网取，这里随插件带一份，约 7 KB） | 该仓库未声明许可（GitHub 查不到许可证）；随插件带属驾驶员判断承担的风险，与结构定义同属 5etools 生态 |

## 结算小窗随插件带的原件（`vendor/foundry/`，P3-2）

| 组件 | 用途 | 许可 |
|---|---|---|
| Foundry Virtual Tabletop 客户端（`scripts/foundry.mjs`、官方页面引用的脚本、模板、语言） | 结算小窗内无界面运行官方规则 | Foundry Gaming LLC 商业许可，非开源；随插件带原文属驾驶员判断承担的风险（蓝图决定 8） |
| Foundry 官方页面附带的第三方脚本（jQuery、PIXI、Socket.IO 等） | 同上，原样加载 | 各自开源许可（多为 MIT），以原件内声明为准 |
| dnd5e 系统 6.1.0（`systems/dnd5e/`、`packs/`） | 2014 规则实现与 SRD 资料包 | 代码 MIT（版权 Andrew Clayton，原文随附 `systems/dnd5e/LICENSE.txt`）；SRD 5.1 内容 CC BY 4.0 |
| libWrapper 1.13.5.1（`modules/lib-wrapper/`） | Plutonium 依赖 | LGPL-3.0；许可原文随附 `modules/lib-wrapper/LICENSE`，未修改 |
| Plutonium 2.20.1.v14（`modules/plutonium/`，仅录到的文件） | 把 5etools 条目转成 dnd5e 数据 | 原包 `module.json` 标为 UNLICENSED（未授予开源许可）；随插件带属驾驶员判断承担的风险 |
| 社区翻译 5e_chn（FVTT-CN，提交 `910a980`，[仓库](https://github.com/fvtt-cn/5e_chn)） | 结算小窗 dnd5e 界面文字的中文：生成工具按同一编号取进 `systems/dnd5e/lang/zh.json`（原文件放仓库外，不随插件带） | 仓库未声明许可证（2026-11-17 查）；随插件带它的译文属驾驶员判断承担的风险 |

5etools 条目本身不随插件带：Plutonium 读 5etools 数据时由玩家安装的【库】回答。

数据内容的来源与许可见 `packs/DATA-NOTICE.md` 与各条目的 `credit`。
| Atlas VTT 0.12.1（本地参考副本 atlas-vtt-main，上游版权归其作者，AGPL-3.0-only，与本插件同一许可证） | 搬入并适配 5 个文件，2026-12-20 前后（P8-5B1）：`src/core/map/video-open.ts`（来自 `src/app/pixi/mosaicCanvas/video/videoElement.ts`，改动：去掉 Atlas 的 DOM 宿主层，视频元素挂进 Leaflet videoOverlay）、`src/core/map/video-playback.ts`（来自 `mapVideoPlayback.ts`）、`tests/unit/map-video-playback.test.ts`（来自上游对应测试）、`tests/fixtures/video-map-fixture.ts`（来自 `tests/fixtures/videoMapFixture.ts`，原样，128×64、2 秒、VP8 WebM 样本）。每个文件头写明来源路径和改动。分发及网络使用时按 AGPL-3.0 提供对应源码 | AGPL-3.0-only |
| Atlas VTT 0.12.1（同上） | 六边形格线识别，2026-12-26（P8-rendering 单元 2）：`src/core/map/grid-detect/` 下 12 个识别文件（来自 `src/app/pixi/spectralEngine/`）和 7 个格子几何、画法辅助文件（来自 `src/app/grid/`），`tests/unit/grid-detect/` 下 5 个测试和样本生成器（来自 `tests/unit/spectralEngine/`）。算法未改；改动只有引用路径、建画布的方式、去掉从 Atlas 地图对象取画面的几个函数。`types.ts` 抄了两个类型定义。每个文件头写明来源和改动 | AGPL-3.0-only |
| Atlas VTT 0.12.1（同上） | 墙线型与门标，2026-12-26（P8-rendering 单元 3A）：`src/core/map/vendor/atlas-walls/` 2 个文件（来自 `src/app/pixi/vision/wallKindLook.ts` 的纯几何部分、`src/app/lighting/doorGlyphs.ts`）和 `tests/unit/map-wall-look.test.ts`（断言来自上游对应测试）。绘制改为 Canvas2D。门标图形 closed-doors、open-gate 作者 Delapouite（https://game-icons.net），CC BY 3.0，去掉黑底、重新上色 | AGPL-3.0-only；图标 CC BY 3.0 |
| Atlas VTT 0.12.1（同上） | 灯标，2026-12-26（P8-rendering 单元 3A）：`src/core/map/vendor/atlas-lights/`（来自 `src/app/pixi/lighting/lightMarker.ts` 的纯函数、`src/app/pixi/utils/mapMarkerScale.ts`、`src/app/lighting/lightGlyphs.ts` 的两个图形）和 `tests/unit/map-light-marker.test.ts`。绘制改为 Canvas2D。灯泡图形 light-bulb 作者 Lorc（https://game-icons.net），CC BY 3.0，去掉黑底、重新上色 | AGPL-3.0-only；图标 CC BY 3.0 |
| Atlas VTT 0.12.1（同上） | 静态光影引擎，2026-12-27（P8-rendering 单元 3·C2）：`src/core/map/vendor/atlas-lighting/`（按原 `src/app/` 目录搬入引擎运行和换算用到的文件）和 `tests/unit/atlas-lighting/`。改过的地方（两个替身文件、按距离透光的墙、不受墙挡的灯等）逐条写在该目录的 `README.md`，改过的文件头有标注 | AGPL-3.0-only |
| Atlas VTT 0.12.1（同上） | 5e 灯光表，2026-12-29（P8-6C 第 1 批）：`src/rules/system-modules.ts` 的 `DND5E_EXPLORE`（来自 `src/app/gameSystems/lightPresets/dnd5e.ts`、`lightPresetHelpers.ts`），改动：名字换成中文、动画名换成官方灯的叫法、只取用得上的字段 | AGPL-3.0-only |
| pixi.js 8.22.0（依赖 earcut、eventemitter3、gifuct-js、js-binary-schema-parser、ismobilejs、parse-svg-path、tiny-lru、@pixi/colord、@xmldom/xmldom、@webgpu/types、@types/earcut） | 光影的显卡绘制（只在图上需要叠光时加载） | MIT（earcut：ISC；tiny-lru、@webgpu/types：BSD-3-Clause） |
| clipper2-ts 2.0.1-18 | 光影引擎里的多边形裁剪与合并 | BSL-1.0 |
| pmtiles 4.5.0 | 本地 PMTiles 底图：读头与目录、Leaflet 栅格图层（`src/ui/map-next/tile-layers.ts`、`src/core/map/sources/pmtiles-read.ts`） | BSD-3-Clause |
| proj4 2.23.0 | 坐标系换算：数据 / 配准的投影坐标 ↔ 经纬度（`src/core/map/crs.ts`） | MIT |
| gdal3.js 2.8.1（GDAL 编译成 WebAssembly） | 地理栅格、GeoPackage、MBTiles、矢量数据的读取（`src/core/map/sources/readers/gdal.ts`） | LGPL-2.1-or-later |
| @techstark/opencv-js 5.0.0-release.1（OpenCV 编译成 WebAssembly，未修改；随插件放在 `dist/opencv/opencv.js`，用到才加载） | 底图和数据都没写位置时，拿线条对位置：ORB、BFMatcher、estimateAffine2D（`src/core/map/sources/align-match.ts`，P8-5-R，2026-12-22） | Apache-2.0 |
| QGIS `src/providers/delimitedtext/qgsdelimitedtextsourceselect.cpp` 的 `trySetXYField`、kepler.gl `src/constants/src/default-settings.ts` 的 `TRIP_POINT_FIELDS` | 只取坐标列常用列名，合成一份清单（`src/core/map/sources/readers/gdal.ts` 的 `XY_NAMES`，P8-5-R，2026-12-22），没有搬代码 | GPL-2.0-or-later；MIT |
| QGIS `src/core/vector/qgsvectorlayerutils.cpp` 的 `QgsVectorLayerUtils::guessFriendlyIdentifierField`（2026-12-22 取自 master） | 作者没写明名称列时猜哪一列是名称：候选词、排除词、先后次序照搬，改写成 TypeScript（`src/core/map/sources/readers/name-column.ts`，P8-5-R）；改动：只留「整名相同」「包含且不带排除词」两档 | GPL-2.0-or-later |
| supercluster 9.1.0 | 点聚合，只改显示不改对象（`src/core/map/cluster.ts`，P8-5B2） | ISC |
| unzipit 2.1.1 | 普通压缩包展开（带条目数、字节数限额） | MIT |
| sql.js 1.17.0 | 读 MBTiles 瓦片包（`src/core/map/sources/mbtiles-read.ts`）；GeoPackage 几何头读取所需的 SQLite（`src/core/map/vendor/loaders-geopackage/`） | MIT |
| rbush 4.0.1（及开发期类型 @types/rbush 4.0.0） | 文字标注避让：已放标注的碰撞检测（`src/core/map/labels.ts`） | MIT |
| polylabel 2.1.0（Mapbox） | 面的标注位置 = 最大内切圆中心，凹形面也落在区域内部（`src/core/map/labels.ts`） | ISC |
| DOMPurify 3.5.1（Cure53） | SVG 底图实体选择：先净化 SVG（去脚本、事件属性、外部引用、foreignObject）再量外框（`src/core/map/svg-entities.ts`）；双许可（MPL-2.0 或 Apache-2.0），本项目按 Apache-2.0 使用 | MPL-2.0 OR Apache-2.0 |
| crc-32 1.2.2（SheetJS） | 普通压缩包展开后核对每个条目的内容校验值（CRC-32），长度不变的损坏也能发现（`src/core/map/content/archive.ts`） | Apache-2.0 |
| Foam（foambubble/foam）`packages/foam-core/src/model/graph.ts` 的双向索引结构与增量更新协议（links / backlinks / placeholders 三张表、改一份先撤旧再连新、「增量等于重建」的测试写法），移植进 `src/core/map/note-index.ts`；版本 @foam/core 0.55.0，提交 3e2911e（2026-12-19）；改动：来源和目标换成稳定身份的键，去掉 Foam 按文件名 / 目录名解析和重名竞争的部分，边带依据与来源页返回位置，限知过滤放在输出层（P8-5E） | 笔记与对象的反向引用、失联目标保留 | MIT（Copyright 2020 - present Jani Eväkallio） |
| @tiptap/core、@tiptap/pm、@tiptap/starter-kit、@tiptap/vue-3、@tiptap/extensions、@tiptap/extension-list、@tiptap/extension-table、@tiptap/suggestion 3.35.1 | 战役笔记编辑器（P8-5E） | MIT |
| Milkdown 7.26.1（[仓库](https://github.com/Milkdown/milkdown)，提交 8fbd719，Copyright (c) 2020-present Mirone）`packages/components/src/table-block` 的 `dnd/calc-drag-over.ts`、`dnd/preview.ts`、`dnd/drag-over-handler.ts` | 笔记表格里拖行、拖列换位置：指着哪一行列、跟着走的影子、落点线（`src/ui/map-next/notes/table/drag.ts`，2026-12-24）；改动：三个文件合成一个，网页拖放换成指针事件，位置改成相对正文，去掉 CSS 缩放换算和 floating-ui | MIT |
| 5etools v2.41.0（Copyright (c) 2017 TheGiddyLimit and contributors）`js/utils.js` 的 `RollerUtil.getColRollType`，`js/render.js` 的 `getAutoConvertedRollMode`、`isEveryRowRollable`、`isRollableCell`、`getRollableRow` | 一张表能不能掷、每一行是哪几号，不开资料库也能判（`src/core/rolltable.ts`，2026-12-24）；改动：改写成 TypeScript，认骰式换成本插件的 `rules/dice`，表头里要真有骰子，「00」读成 100，不收「d100 + 等级」这种要填数的；单元测试拿 `vendor/en/js/render.js` 的原函数对过 | MIT |
| 官方 dnd5e 系统 6.1（[仓库](https://github.com/foundryvtt/dnd5e)，Copyright 2021 Andrew Clayton）`module/enrichers.mjs` 的 `parseConfig` | 导入的 Foundry 日志里，`[[/check …]]`、`&Reference[…]` 这类写法怎么拆成一项一项（`src/rules/dnd5e-foundry.ts`，2026-12-24）；改动：改写成 TypeScript，只取拆开那一步，后面换成本插件的作者标签 | MIT |
| Clipper 6.4.2（Angus Johnson；JavaScript 版 Timo；仓库里随结算小窗带的那份 `vendor/foundry/scripts/clipper/clipper.js`，没改） | 场景区域形状的合并与挖洞，和 Foundry 用同一份算法（`src/core/map/region-shapes.ts`，P8-rendering 单元 3A） | BSL-1.0 |
| Foundry CLI（foundryvtt/foundryvtt-cli，提交 99a5ecf436ccf076f0156ed0a7f9f77e3a21b803） | 读 Foundry 模组的合集，2026-12-27（P8-rendering 单元 3 · A）：`src/core/map/vendor/foundry-cli/hierarchy.ts`（来自 `lib/package.mjs` 的集合定义、`keyJoin` 和按父键拼回子记录的走法）。改成同步、从内存取、不补默认值；上游仓库没有测试文件 | MIT（许可原文见同目录 `LICENSE`） |
| @seald-io/nedb 4.1.2 | 读旧版 Foundry 合集（.db），2026-12-27（P8-rendering 单元 3 · A）：`src/core/map/vendor/nedb/recover.ts`（来自 `lib/persistence.js` 的 `treatRawData`、`lib/model.js` 的 `deserialize`）和 `tests/unit/map-nedb-recover.test.ts`（断言来自上游 `test/persistence.test.js`）。只移植只读恢复，坏行和没编号的行改为交回行号，日期保持原写法；没有安装整个库 | MIT（许可原文见同目录 `LICENSE`） |
| @jsprismarine/leveldb 0.30.1（连同它自带的 @jsprismarine/errors 0.30.1） | 读新版 Foundry 合集（LevelDB），2026-12-27（P8-rendering 单元 3 · A）：只打进后台线程 `dist/foundry-db-worker.js`，遇到新库才加载，只读。没有修改；它要用的 Node 模块由 `src/core/map/sources/foundry-db/node/` 的替身提供 | MIT OR MPL-2.0，本项目按 MIT 使用 |
| buffer 5.7.1、fflate | 同上，供那个后台线程使用（二进制读写、解压缩过的数据块） | MIT |
