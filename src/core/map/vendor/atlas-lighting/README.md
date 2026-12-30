# Atlas VTT 0.12.1 的静态光影引擎

来源：Atlas VTT 0.12.1（AGPL-3.0-only，与本插件同一许可证）。`app/` 按原 `src/app/` 的目录原样放，只带引擎运行和换算用到的文件，加它们引到的类型文件。
原测试在 `tests/unit/atlas-lighting/`，只改了 import 路径，断言不改。
没带 `lightingBackBuffer.test.ts`：它要浏览器环境（jsdom），本项目没装，不为它加依赖；那一段在真浏览器走查里过。

## 改过的地方（其余一字未改）
- `app/types/widgetIcons.ts`：本插件写的替身（只留类型名；原文件是一批控件图标，用不上，不搬）。
- `app/i18n/index.ts`、`app/gameSystems/builtInPresets.ts`：本插件写的替身。前者是界面文字表，固定几个键；后者是游戏规则预设，空表。
  **P8-6 做棋子视野时要把原版 `builtInPresets` 接回来**（"目盲"之类状态怎么影响视野靠它）。
- `app/pixi/lighting/engine/PolygonLightMap.ts`、`ZoneMap.ts`：构造参数 `texel` 去掉没人读的 `private readonly`（本项目开了 noUnusedLocals）。
- `app/lighting/sightOnDrop.ts`：zustand 的 `shallow` 换成同义的一行（不加这个依赖）。
- 按距离透光的墙（Foundry `light` = 30 / 40）：`app/types/wallTypes.ts` 加可选字段 `seeThrough`；`app/lighting/segments.ts` 把这种墙和单向墙一样按灯单独判断；
  `app/vision/wallReach.ts` 的 `blocksFrom` 认它。官方的 `attenuation`（透过去的光变短）没做。
- 不受墙挡的灯（Foundry `walls: false`）：`types.ts` 的 `EngineLight` 加 `noWalls`；追踪画法在 `TileCache.ts` 里不追踪，共用一张全白单通道图当瓦片；
  流畅画法由换算层给圆形的 `area`，`PolygonWorld.ts` 不再拿墙给这种锥光算影子边。
- 灯光颜色层：`LightingEngine.ts` 加只读出口 `lightMap`（追踪画法的灯图），不改引擎的画法。

## 墙编辑（P8-6B 第 1 批，整份照搬、一字未改）
`app/pixi/lighting/wallEdits.ts`、`wallEnds.ts`、`wallJoints.ts`、`app/vision/wallList.ts`。
只拿它算几何；官方墙的字段保护在 `src/core/map/wall-edits.ts`。

## 剪掉的
界面文字表和各套游戏规则预设（见上面两个替身）。

## P8-6B 移动

- `app/online/movement/wallCollision.ts`：整份搬用（撞墙扫掠）。
- `app/grid/gridDistance.ts`：整份搬用（三种对角线和六角步数），两个类型引用换成本地最小声明。
- 走格累加困难地形的做法照 `app/grid/movementCost.ts` 改写在 `core/map/path-cost.ts`（倍率由区域给，不是固定两倍）。

- 墙高（P8-6C 第 1 批，2026-12-29）：墙段加 `band`（高度区间）、灯加 `z`。带高度的墙不进共用的墙场，按每盏灯自己的高度放进它那张小场（`TileCache`、`WallFields`、`WallBand`、`lightReaches`、`segments.wallsAt`、`wallChanges`）；仍只有一个引擎。灯到墙顶（含）或低于墙底才照过去。没有带高度的墙时和原来完全一样。

## 探索记忆（P8-6C 第 3 批）
`app/vision/exploredShapes.ts`：照搬，去掉只给“看下面楼层”用的 `within`。存取不搬它的 Pixi 那几个，用 `core/map/explored.ts`。
