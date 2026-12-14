# atlas-uvtt（搬自 atlas-vtt，AGPL-3.0-only）

来源：参考库 `atlas-vtt-main/src/app/import/uvtt/`（atlas-vtt 0.12.1，作者 Fabian Urbanek，AGPL-3.0-only；本插件同为 AGPL-3.0-only）。
执行文档 `docs/handoff/P8-F_地图数据地基_执行文档.md` §4 B1、定案 D2：整套搬，只改出口。

原样搬的（只改了两处）：`uvttTypes` `uvttFields` `uvttImage` `parseUvtt` `uvttClip` `uvttFloors` `uvttFloorNames` `uvttFileNames`。
- 改 1：atlas 自己的工具函数（`utils/guards`、`services/assetPaths`、`i18n`）换成同目录 `atlas-shims.ts`（同样的写法）。
- 改 2：给人看的拒收原因原位改成中文（界面一律中文）。
- `uvttFloorNames.ts` 把 atlas 内部的 `labelOf` / `wordsOf` / `sharedWords` 加了 export，给日 / 夜分组用（逻辑没改）。

没搬的：`uvttToScene`（atlas 自己的场景形状 → 本插件改成官方 FVTT Scene，见 `../../uvtt-scene.ts`，对照 FVTT-DD-Import 的字段）；
`uvttCrowding`（atlas 光照引擎的接墙耗时检查，官方 FVTT 不需要）；`importUvtt*` / `run*` / `uvttSource`（atlas 存文件 / 界面流程）。
