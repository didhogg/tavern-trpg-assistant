# P8-F 地图数据地基 · 格式勘测（12-14，等驾驶员定范围）

> 起因：驾驶员 12-14 指出已做的地图单元只覆盖 tavern-map 有的那一半（图片 / GIS / 互动地图包），VTT 文件导不进、真实多层 GIS 对不准、3D / 高度图 / 白模没勘测；行程排序照 tavern-map 排。任务规划已重排（`P8_地图模块_任务规划.md` §1「数据地基」、§2 顺序 `… → 7 → F → 5 → 2b → 8 → 6 → 9`）。
> 本文补全 `P8-0_地基与探针.md` §9.3 的格式总表（那张表漏了高度、3D、白模、工程文件、地理配准、动态底图），和 §9.3 冲突时以本文为准。
> 铁律：tavern-map 文档里的「不做」只是它当时的取舍，不作为本插件范围依据（驾驶员 12-14）。不造新格式；每种格式用现成库或作者读法；读不了的先报，不手写绕路。
> 核实程度：**实测** = 本次拿真实样本跑过；**源码** = 读过现成实现；**资料** = 查到官方 / 作者 / 社区资料；**未核实** = 只知道有，开工前再查。

---

## 0. 结论

1. 现状（12-14 核对，代码 + 样本）：
   - 能导：图片（SVG 只当图片）、GIS 七种（GeoJSON / TopoJSON / KML·KMZ / GPX / Shapefile / FlatGeobuf / CSV）、tavern-map 包 / Fandom / MapGenie、FVTT 日志、插件自己的 `.trpgsave`。
   - 导不了：UVTT 一家、FVTT 场景、GeoPackage、GeoTIFF 高度、3D、QGIS 工程、PDF、视频地图……
   - 有缺陷：GIS 对图片底图时每层按各自外框拉伸 → 多层互相错位（Toril 海岸线外框经度约 355°、城镇约 163°）；经纬度原样只能放网墨卡托瓦片；按形状自动定种类（线 = 道路，经纬网格线也变道路）；导入分两条路（图片登记表 `MAP_IMPORTERS` 只有一项 + 数据另一个入口）；导出只有 `.trpgsave`，没有 P8-0 定的「FVTT 场景 JSON + GeoJSON + 图片」。
2. 整机候选（RULE LIST「先搬整台机器」）：
   - **loaders.gl**（vis.gl，MIT）本身就是登记式加载框架：每种格式一个 loader，`load(file, loaders)` 按扩展名 / MIME / 内容自动选。覆盖 GIS、GeoPackage、GeoTIFF / 地形、glTF / OBJ / PLY、3D Tiles、点云、PMTiles / MVT、KML、Shapefile、FlatGeobuf、WKT、CSV、zip。适合作为导入登记表的骨架；我们只加 VTT 类和 TTRPG 专有格式的 loader。
   - **atlas-vtt**（AGPL-3，参考库 `atlas-vtt-main`）的 UVTT 导入整套（`src/app/import/uvtt/` 16 个文件约 1300 行，带真实导出物单测）：多份 UVTT 合成一张图、一份一层，正好对上 HouseOfRest。还有视频地图导入（`videoMaps/`）。
3. 高度图 / 白模 / 3D 在 2D 底座（Leaflet）上能用的部分不需要 3D 引擎：高度图 = 每点查高度 + 地势着色 + 山体阴影；白模 = 带高度的区块；glb = 存原件 + 缩略图。要真的「转视角看 3D」得加 3D 引擎，是架构决定（§4 D3）。
4. 存放仍是 P8-0 合同：场景 = 官方 FVTT Scene，要素 = 每层 GeoJSON。新增两样要驾驶员批（§3）：栅格层（高度 / 影像，原文件进资产库 + 一条图层记录），3D 模型（原文件进资产库 + 挂在场景 / 要素上）。

---

## 1. 格式总表

列：格式 → 进插件后变成什么 → 现成读取 → 许可 → 核实 → 样本（参考库 `地图数据/`）

### 甲 单张底图

| 格式 | 变成 | 读取 | 许可 | 核实 | 样本 |
|---|---|---|---|---|---|
| PNG JPG WebP AVIF GIF | 底图 | 浏览器 | — | 实测（已做） | HouseOfRest IMG / WEBP / PRINT / GRID / BW |
| SVG | 底图；带地理范围（如 Toril 的 `data-map-west/east/south/north`）= 地理底图；带命名路径 = 同时转要素 | 浏览器 + DOMParser；路径转几何待选（`svg-path-parser` 等，开工再比） | — | 实测：Toril 29 层 SVG 4000×2000，根节点有经纬范围；路径只有 `class` 没名字 | Toril `toril-gis-svg` |
| PDF 地图页 | 取一页成图 | pdfjs-dist 6.5（Apache-2.0） | Apache-2.0 | 资料 | Jungle Altar / Bandit Cave 的 .pdf |
| 视频 / 动态地图 WebM MP4 | 底图（动态） | 浏览器 `<video>`；atlas-vtt `videoMaps/` 读法 | AGPL-3 | 源码 | 无 |
| 多张图 = 一栋楼（文件名 Lvl1…Lvl4、Day/Night） | 一张图多楼层；日 / 夜 = 同层两张底图（全知 / 限知或变体） | atlas-vtt `uvttFloorNames.ts` 认楼层名 | AGPL-3 | 源码 | HouseOfRest、Trollskull Lvl0–5 |

### 乙 瓦片底图

| 格式 | 变成 | 读取 | 许可 | 核实 |
|---|---|---|---|---|
| XYZ / TMS | 瓦片底图 | Leaflet | BSD-2 | 实测（已做，网墨卡托） |
| MBTiles | 瓦片底图 | sql.js 1.17（MIT）读 SQLite | MIT | 资料 |
| PMTiles | 瓦片底图（栅格 / 矢量） | pmtiles 4.5（BSD-3）、protomaps-leaflet 5.1（BSD-3）；或 loaders.gl `pmtiles` | BSD-3 | 资料 |
| MVT 矢量瓦片 | 要素（按瓦片读） | @mapbox/vector-tile 3.0（BSD-3）；loaders.gl `mvt` | BSD-3 | 资料 |
| DZI / Zoomify 超大图 | 瓦片底图 | OpenSeadragon 6.1（BSD-3）的读法 / Leaflet 插件 | BSD-3 | 未核实 |
| 非网墨卡托瓦片（tavern-map 包里的格子瓦片） | 瓦片底图 | 现在显示不了，只导数据 | — | 实测（缺口） |

### 丙 GIS 要素

| 格式 | 变成 | 读取 | 许可 | 核实 | 样本 |
|---|---|---|---|---|---|
| GeoJSON TopoJSON KML/KMZ GPX Shapefile FlatGeobuf CSV | 要素层 | tavern-map 登记表（togeojson / shpjs / flatgeobuf / topojson-client / papaparse）；loaders.gl 都有对应 loader | 各 MIT/BSD/ISC | 实测（已做；对齐有缺陷） | Toril geojson 30 层、shapefiles |
| GeoPackage | 要素层（一个文件多张表） | 几何：loaders.gl `GeoPackageLoader` 4.5.5 读对（5 张表、点 2847 / 面 3338 / 线 2621），**属性全丢**（只剩 `{"null":null}`）；属性：@ngageoint/geopackage 4.2.10（MIT）`getFeatureDao(t).queryForAll()` 38 列全读到，但它转 GeoJSON 的接口在自定义坐标系（Toril GCS，编号 100000）上报错。两个都是现成库，开工时定组合或给作者报问题，不手写 | MIT | **实测** | `toril_gis_layers.gpkg` 40 MB |
| 坐标系 / 投影（.prj、EPSG、自定义 GCS） | 换算到场景 | proj4 2.23（MIT） | MIT | 资料；Toril 是自定义 GCS，范围 = 全球经纬度 | Toril shapefile .prj |
| WKT / WKB、Esri JSON | 要素 | @terraformer/wkt、@terraformer/arcgis 2.2（MIT）；loaders.gl `wkt` | MIT | 资料 |
| OSM XML / PBF | 要素 | osmtogeojson 3.0-beta（MIT） | MIT | 资料 |
| Watabou 城市 / 村庄 | GeoJSON 原样 | 同 GeoJSON | — | 资料 |
| Azgaar 世界生成器（GeoJSON 导出 + .map 存档 + 高度图） | 要素层 + 底图 + 高度（己） | GeoJSON 现成；.map 用作者源码读法（参考库 `地图调研-2026-12/Fantasy-Map-Generator`） | MIT | 资料 / 源码在库 |
| Fandom / MapGenie / tavern-map 包 | 底图 + 要素 | tavern-map 原样 | — | 实测（已做） |
| wiki.gg DataMaps、Obsidian Leaflet、Kanka | 底图 + 点 / 面 | 待写适配器 | — | 未核实 |

### 丁 VTT 场景

| 格式 | 变成 | 读取 | 许可 | 核实 | 样本 |
|---|---|---|---|---|---|
| UVTT 一家 `.uvtt .dd2vtt .df2vtt`（Dungeondraft、DungeonFog、Dungeon Alchemist、Arkenforge、Auto-Wall 都导出） | 官方场景：底图（内嵌 base64 PNG）+ 网格（`resolution.pixels_per_grid`、`map_origin`、`map_size` 格数）+ 墙（`line_of_sight` 折线、`objects_line_of_sight`）+ 门（`portals`：端点、旋转、开关）+ 灯（`lights`：颜色、强度、范围）+ 环境光；多份 = 多楼层 | **atlas-vtt 整套**（AGPL-3，带真实导出单测）为主；FVTT-DD-Import（MIT）对照字段到 FVTT Wall / Light | AGPL-3 / MIT | **实测**样本结构：HouseOfRest Lvl1 = 14×17 格、100 px/格、墙 51 段、门 21、灯 20、`format 0.3` | HouseOfRest UVTT 8 份（日 / 夜 × 4 层）+ LEVELS 透明层图 |
| FVTT 场景 JSON / 冒险包 / 合集 | 场景原样 | 官方 `Scene.create` / 冒险导入（结算小窗） | — | 实测（P8-0 §2 a） | 无 |
| 5etools 冒险地图 | 场景 + 编号图钉 + 区块 | Plutonium 原导入 | — | 实测（P8-0 §2 e）；归 UNIT 2b | 库里冒险 |
| Dungeondraft 原文件 `.dungeondraft_map` | — | 没有公开格式文档，没找到解析器；作者导出 UVTT 即可 | — | 资料（社区说「没文档」） | 无 |
| MapTool `.rpmap` | 场景 | zip + XML（Tiled 能导出这个格式，可当读法参考） | — | 资料 | 无 |
| Fantasy Grounds `.mod` | 场景 + 日志 | zip + `definition.xml` / `db.xml`；视线数据是图片同名 `.xml`；网格在图片同名 xml `<gridsize>` | — | 资料（官方开发者 wiki） | 无 |
| Tiled `.tmx` / `.tmj`（瓦片拼图地图） | 底图（拼出来）+ 对象层 = 要素 | 官方 JSON 格式文档；JS 读取库待选 | — | 资料 | 无 |
| Roll20、Owlbear Rodeo | — | 没有官方导出文件格式 | — | 资料（没查到） | — |

### 戊 格子 / 六角地图

| 格式 | 变成 | 读取 | 核实 |
|---|---|---|---|
| Worldographer `.wxx` | 网格 + 每格一个面要素（地形属性） | wxconv（Apache-2.0，Go）读法：gzip + UTF-16 XML | 资料 |
| Hexographer、Hex Kit、donjon、Dungeon Scrawl、Watabou 单页地牢 | 同上 / 底图 + 墙 | 待写 | 未核实 |

### 己 高度 / 地形（12-14 补）

| 格式 | 变成 | 读取 | 许可 | 核实 | 样本 |
|---|---|---|---|---|---|
| GeoTIFF DEM | 栅格层（高度）：点任意位置查高度、地势着色、山体阴影；行程 / 测距可算爬升 | geotiff.js 3.0（MIT）；显示 georaster-layer-for-leaflet 4.1（Apache-2.0）；或 loaders.gl `geotiff` / `raster` | MIT / Apache | **实测**：`dem_v4.tif` 10000×5000、Int16、范围全球经纬度、无值 −32768，按窗口读出高度值；作者带一份 manifest（单位米、海平面 0、−2984…11124） | Toril `dem_v3.tif`、`dem_v4.tif` |
| 灰度高度图 PNG（8 / 16 位；Azgaar、Gaea、World Machine 等导出） | 同上（要填范围和高度比例） | 浏览器解码（16 位要 UTIF / png 解码库）；loaders.gl `terrain` | MIT | 资料（Azgaar 导出高度图 PNG 已查到；Gaea / World Machine 没查到原始资料） | 无 |
| 地形瓦片 Terrain-RGB / Terrarium | 瓦片高度 | loaders.gl `terrain`；MapLibre 原生 | MIT / BSD-3 | 资料 | 无 |
| quantized-mesh（Cesium 地形） | 同上 | loaders.gl `terrain` | MIT | 资料 | 无 |

### 庚 3D / 2.5D（12-14 补）

| 格式 | 变成 | 读取 / 显示 | 许可 | 核实 |
|---|---|---|---|---|
| GeoJSON 2.5D 白模（面 + `height` / `min_height` / `building:levels`，OSM Simple 3D Buildings 约定：`height` 是顶到地面，`min_height` 是底，只有层数时约 3 米一层） | 区块属性原样；2D 里按高度着色 / 标高；3D 里拉伸成楼块 | 2D：现有要素层；3D：MapLibre `fill-extrusion`（BSD-3）、deck.gl（MIT）、three-geojson-geometry（MIT） | — | 资料（OSM wiki） |
| CityJSON / CityGML | 3D 建筑 | cityjson-threejs-loader 0.4（MIT） | MIT | 资料 |
| glTF / GLB | 3D 模型：存原件，挂场景或要素；2D 显示缩略图 / 俯视渲染；3D 里原样显示（接口见 §5） | three 0.187 `GLTFLoader`（MIT）；@gltf-transform/core 4.5（MIT）读结构；loaders.gl `gltf` | MIT | **实测**（§5.1：群岛样本 glb / STL / 16 位高度图）。FVTT「3D Canvas」模组（theripper93）就是把 glb 当 3D 瓦片放进场景、每个 3D 瓦片配一张 2D 占位图，可作数据挂法参考 |
| OBJ / PLY / STL / FBX | 同上 | three 各 loader；loaders.gl `obj` `ply` | MIT | 资料 |
| 3D Tiles / I3S | 大场景 3D | 3d-tiles-renderer 0.5（Apache-2.0，NASA-AMMOS）；loaders.gl `3d-tiles` | Apache / MIT | 资料 |
| 点云 LAS / LAZ / PCD | 3D 点云 | loaders.gl `las` `pcd` | MIT | 资料（跑团用得少） |
| 3D 跑团地图工具（Dungeon Alchemist、TaleSpire） | — | Dungeon Alchemist 对外是 UVTT / 图片；3D 整图导出只查到用户功能请求；TaleSpire 没查到导出格式 | — | 资料 / 没查到 |

### 辛 工程与样式文件（12-14 补）

| 格式 | 变成 | 读取 | 核实 | 样本 |
|---|---|---|---|---|
| QGIS 工程 `.qgs` / `.qgz`（zip） | 作者自己的图层组织：图层树分组、**互斥组**（正好对上我们的镜片 / 互斥组）、每层数据源（gpkg 哪张表 + 筛选条件）、分类样式（按 `feature_class` 等列上色） | XML（fast-xml-parser 5.12，MIT）；没有现成 JS 解析器，qgis2web（GPL-2，Python 插件）的转换逻辑可当读法参考 | **实测**：Toril `toril_gis.qgs` 44 层、7 个分组（含 2 个互斥组）、分类 / 规则 / 单一样式 34 个；数据源是 gpkg 表 + `subset="layer_id" = '…'`，经纬网格线是它自己的一层，不会被当成道路 | Toril `toril-gis-2026-12-13_3/` |
| 地理配准边车文件：world file（`.pgw` `.jgw` `.tfw`）、`.aux.xml`、`.prj` | 告诉一张普通图片对应哪块经纬度 → GIS 层能精确叠上去（替代现在的「铺满」） | 文本，6 个数，proj4 换算 | 资料 | 无 |
| Toril 作者 manifest（`toril-gis-manifest.json`、`dem_v4.manifest.json`） | 包内容清单 / 高度单位 | JSON 原样 | 实测 | Toril |

### 壬 一整个地图包（文件夹 / zip）

没有通用的「地图包」标准，不造新格式。做法：文件夹 / zip 里的文件逐个交给上面的读取器，再按作者已有的组织文件拼起来：
- 有 `.qgs` → 按工程的图层树和样式；
- 有作者 manifest → 按 manifest；
- 一组同名不同层的图片 / UVTT → 多楼层；
- 有 world file / `.prj` → 精确对齐；
- 其余 → 底图 + 各层，预览里给用户改。

---

## 2. 现有缺陷（地基要一起修）

1. 对齐：同一次导入的所有层要共用一个坐标框；支持经纬度范围底图（等距圆柱，例 Toril SVG / DEM 的 −180…180、−90…90）、world file、自定义坐标系（proj4），不再各层乱拉。
2. 种类：优先读作者的组织（.qgs 分组、layer_id、feature_class），按形状猜只做兜底，导入预览可改。
3. 一个登记表：图片、数据、VTT 走同一条路（`import-registry.ts` 现在只有图片）。
4. 导出：补「FVTT 场景 JSON + GeoJSON + 原图」（P8-0 §9.3 定案），`.trpgsave` 留作插件之间搬运。
5. 大文件：Toril geojson 全套 235 MB、gpkg 40 MB、DEM 10000×5000；读取要放到后台线程（loaders.gl 自带 worker），存放按资产库走，不塞进存档正文。

---

## 3. 存放合同增补（要驾驶员批）

```
存档 map（P8-0 §3 原样）
├ scenes[]   官方 Scene：UVTT / FVTT 的墙、门、灯、网格、楼层全部原样进官方字段
├ layers[]   每层 GeoJSON（原样）
│   + 新：栅格层 { kind: 'raster', role: 高度 | 影像, src: trpg-asset/<hash>（原文件）, bounds, crs, 无值, 单位 }
│     ← 原文件不改，只记「它在哪、对应哪块范围」；高度查询现读
├ 3D 模型    原文件进资产库；挂在 Scene.flags / 要素 properties 上（位置、旋转、缩放），参考 FVTT 3D Canvas 的 3D 瓦片挂法
└ 作者组织   .qgs / manifest 原文件进资产库，图层记 source 指回去（重导、导出时按原组织）
```

---

## 4. 等驾驶员定

| # | 事 | 选项 | 建议 |
|---|---|---|---|
| D1 | 导入骨架 | A：loaders.gl 当登记表骨架，VTT / TTRPG 格式自己加 loader；B：沿用 tavern-map 登记表，缺的逐个接库 | A：一台现成的登记式机器，格式最全，自带后台线程；tavern-map 那几个读取器本来就是 loaders.gl 也有的 |
| D2 | UVTT 读法 | A：搬 atlas-vtt 整套（AGPL-3，多楼层、真实导出单测）；B：照 FVTT-DD-Import（MIT）| A，换算到官方 Wall / Light 时对照 B |
| D3 | 3D 显示 | A：这次只做「导入 + 原样存 + 2D 能用的部分」，3D 视角以后；B：现在加 3D 视图（three.js 单独一个 3D 视图，或 MapLibre 换掉 Leaflet 底座，地形 / 白模原生） | A：导入不被显示挡住；B 是换不换底座的大事，等格式进来、有样本再比 |
| D4 | 这次地基范围 | 全部表里「资料」以上的格式一次做完；或分两批（第一批：甲全部、乙 MBTiles / PMTiles、丙全部 + GeoPackage + 坐标系、丁 UVTT / FVTT、己 GeoTIFF / 灰度高度图、庚 白模 / glb 存原件、辛 .qgs + world file、壬 文件夹包；第二批：DZI、MapTool、FG、Tiled、六角工具、3D Tiles、点云、CityJSON） | 驾驶员定 |
| D5 | 导出 | 补 FVTT 场景 + GeoJSON + 原图导出 | 补 |
| D6 | 存放合同增补 §3 + 3D 接口 §5.3 七项 | 批 / 改 | 批：七项都只是留位置和一个查高度函数，3D 显示仍按 D3 以后再做 |

---

## 5. 3D 地图：样本实测与现在就要留的接口（驾驶员 12-14：不详细做也要留好接口，免得以后改数据底座）

### 5.1 样本实测（参考库 `地图数据/3d fantasy map/`）

| 文件 | 实测内容 |
|---|---|
| `fantasy-map-archipelago-meshy-heightmap.png` | 360×240，16 位灰度；0–65535；海面以下全是 0（没有海床）；没有任何范围 / 高度单位元数据 |
| `fantasy-map-archipelago-meshy.glb` | glTF 2.0（three.js GLTFExporter r170 导出），three 0.187 `GLTFLoader` 读通。结构：根节点「The Oakport Isles」（地图名）下两块网格：`terrain` 86400 顶点（= 360×240，一像素一顶点）+ 顶点颜色（地貌着色）+ 法线；`sea` 4 顶点的海面（半透明材质）。坐标 **Y 朝上**，X −1500…1500、Z −998.6…998.6（3:2 = 图宽高比），高度 Y −20…170（有海床） |
| `fantasy-map-archipelago-meshy.stl` | 二进制 STL，391044 个三角形，three `STLLoader` 读通；**Z 朝上**，200×133.3（打印用毫米）× 高 0…17.8；带底座的实心体；没有颜色、没有名字 |

- 高度图和 glb 是同一块地形：逐像素对 glb 顶点高度，相关系数 0.979，方向一致（图片第一行 = glb 的 Z 最小边）；上下翻转只有 0.24。换算约「像素值 × 0.00286 − 9」，但这是从两份文件反推的，**高度图自己不带换算**。
- 同一块地形三种文件、三套坐标：glb Y 朝上、单位任意；STL Z 朝上、毫米；PNG 只有像素。**接口不能假定轴向和单位，每个文件都要记「它的坐标怎么对到场景」。**

### 5.2 原则

- 平面坐标仍只有一套：场景像素（P8-0 合同，左上原点）。3D 只是在它上面加一根高度轴，单位 = 场景官方 `grid.units` / `grid.distance`（不另起单位）。
- 高度一律用现成字段：官方 FVTT v14 已有（类型源码实测）——Token / Tile / Note / Drawing / AmbientLight / AmbientSound / MeasuredTemplate 的 `elevation`，Region、Level 的 `elevation {bottom, top}`，测距尺和移动路点也带 elevation。要素属性用 OSM 约定 `height` / `min_height` / `building:levels` 原样，不改名。
- 功能只读写数据合同和统一的后端函数，不直接碰 Leaflet 对象；以后加 3D 视图 = 多登记一个视图，不改数据。

### 5.3 UNIT F 里必须一起做的接口（不做就会以后返工）

```
① 坐标保留高度   GeoJSON 坐标第三位 [x, y, z] 原样留着
                  现状：会丢——feature-import.ts 第 197 行（铺满）、第 222 行（缩放）、
                  layers.ts 平移 / 缩放的换算只返回 [x, y]；画图编辑改顶点同样要保住 z
② 高度层          layers[] 加栅格层（§3）：
                  { kind:'raster', role:'height', src:资产库原文件, bounds:场景像素矩形,
                    encoding:{ bits, nodata, scale, offset }（像素值 → 高度）, units }
                  原文件不改；PNG 没元数据 → 导入时填范围（有同组 glb 时可以给出推算值让人确认）
③ 一个查高度函数  heightAt(scene, x, y) → 高度或「没有」
                  二维地势着色、测距爬升、行程耗时、AI 位置文字、以后的 3D 视图都只调它
④ 3D 模型资产     { kind:'model', src:资产库原文件, format:glb|gltf|stl|obj,
                    frame:{ upAxis:'y'|'z', matrix:4×4（glTF 同款列主序）或 bounds 对场景矩形, unitsPerSceneUnit },
                    role:'terrain'|'building'|'prop', name（glb 节点名原样） }
                  挂在哪：整块地形 = 场景 flags["trpg-assistant"].models[]；
                          单个物件 = 官方 Tile（elevation 官方字段）+ flags 指向模型。
                  FVTT 3D Canvas 就是「3D 模型当瓦片、配一张 2D 占位图」，它的 flag 写法没查到公开资料，开工前读模组源码，能照抄就照抄
⑤ 2D 占位图       每个 3D 文件导入时生成一张俯视图当底图 / 瓦片图（glb 用顶点颜色俯视渲染；
                  高度图生成晕渲），2D 底座照常能放位置、画图、挂笔记
⑥ 一组文件认一块地形  同一前缀的 高度图 + glb + stl 在导入预览里列成「一块地形的几种文件」，
                  用户确认后共用一个 frame；不靠猜自动合并
⑦ 视图登记口      外壳加「视图」登记表：现在只有「平面（Leaflet）」一项；
                  开工时核对哪些功能直接用了 Leaflet 对象，列给驾驶员
```

### 5.4 以后再定（不影响数据）

- 3D 视图用谁画：three.js 单独一个 3D 视图（glb、STL、3D Tiles 读取器现成；参考库 atlas-vtt 已经用 three 画骰子），还是把底座换成 MapLibre（地形、白模原生，glb 要插件）。数据按 §5.3 存，两种都能接。
- 3D 里的视线 / 碰撞、楼层剖切、模型编辑。

---

## 6. 证据与没核实的

- 实测脚本在会话临时目录（`$CLAUDE_JOB_DIR/tmp/fmt/t1–t4.mjs`，不进仓库）：geotiff.js 读 DEM；loaders.gl / @ngageoint 读 gpkg；python sqlite 只读看 gpkg 表结构；UVTT、.qgs、SVG、manifest 直接看文件。
- 库版本 / 许可来自 npm 登记（12-14）。
- 3D 样本（§5.1）：python 解 glb 二进制块与 16 位 PNG 逐像素比对；three 0.187 GLTFLoader / STLLoader 读通（`$CLAUDE_JOB_DIR/tmp/fmt/h.py`、`g.mjs`）。官方高度字段来自参考库 `地图调研-2026-12/foundry-vtt-types` 类型源码。
- 没核实：OBJ / 3D Tiles / 点云 / CityJSON（没有样本）；FVTT 3D Canvas 存模型的 flag 写法（没查到公开资料）；PMTiles / MBTiles / DZI（没样本）；MapTool / FG / Tiled / 六角工具（只查到格式资料）；Gaea / World Machine 高度图（没查到原始资料）；Dungeon Alchemist / TaleSpire 3D 导出（只查到功能请求）；loaders.gl 除 GeoPackage 外的 loader 没逐个跑。开工时每类先拿样本跑一遍。
- GIS 多层错位是读代码 + 量外框推出的，没在界面里实际导一遍。

来源：
- loaders.gl 模块清单（npm `@loaders.gl/*`）；atlas-vtt 源码 `src/app/import/uvtt/`、`videoMaps/`、CHANGELOG「Import a building's Universal VTT files together as one scene with a floor each」
- OSM 3D 建筑约定：https://wiki.openstreetmap.org/wiki/Simple_3D_Buildings 、https://wiki.openstreetmap.org/wiki/Key:building:levels
- FVTT 3D Canvas 3D 瓦片：https://github.com/theripper93/canvas3dcompendium/wiki/Tiles/cbfab75b772b914ba8e130a09ecb24d152670b3d
- Fantasy Grounds 模组文件：https://fantasygroundsunity.atlassian.net/wiki/spaces/FGCP/pages/996644362/Module+-+Data+Files 、https://fantasygroundsunity.atlassian.net/wiki/spaces/FGCP/pages/996645681
- Tiled 导出 MapTool / JSON 格式：https://doc.mapeditor.org/en/latest/manual/export-other/ 、https://tiled.readthedocs.io/reference/json-map-format/
- Dungeondraft UVTT：https://dungeondraft-encyclopaedia.gitbook.io/guide/final-steps/exporting-your-map/universal-vtt ；原文件无文档：https://itch.io/t/1134731/is-the-json-format-documented-anywhere
- Azgaar 高度图 / GIS 导出：https://github.com/Azgaar/Fantasy-Map-Generator 、https://github-wiki-see.page/m/Azgaar/Fantasy-Map-Generator/wiki/GIS-data-export
- Dungeon Alchemist 3D 导出请求：https://dungeonalchemist.featurebase.app/p/3d-map-export-for-tabletop-simulator
