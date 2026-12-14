# P8-F 地图数据底座重建 · Claude 执行交接

> 2026-12-14｜接手点 fb6f9687。F0 开机修复已交付（900ef00b，0.6.67）。F1 已做完（cd6923d7 + 收尾），驾驶员认可，进入 F2。QGIS 按下文「QGIS 运行约定」的改良乙执行（宿主不运行 qgis-js），该约定优先于勘测 v2 §9 中 qgis-js 的安排，D2 和其余读取器要求不变。
> [格式勘测 v2](P8-F_地图数据地基_格式勘测v2.md) 的 D1–D5、§5–6 格式范围和 §3 证据要求沿用。本文收拢开发顺序，取代原 F-A/B/C 和五单元排程。旧文末尾仅供追溯。新排程、发布节奏和涉及合同的调整随驾驶员批准本计划生效，不能把 D1–D5 当成对所有新细节的授权。

## 接手后直接做什么

按仓库开工规则读 RULE LIST、AGENTS、NEXT 和开发规范 §0，回到本文与 v2。先画下图，核对已获授权，未决的实质冲突一次列清。不要重写勘测、另起执行文档或重新询问 D1–D5。已有批准的范围直接执行。

```text
原件、目录、依赖、作者定义
          ↓
F1  证明一次导入能保存、重开、取回原对象
          ↓
F2  复用这条路径，覆盖 v2 的格式和内容
          ↓
F3  接回现有功能 → 切换存档与入口 → 验证后删旧路
          ↓
    一次正式安装，等驾驶员验收，停止
```

目标是让新导入的数据保真、旧战役继续可用。允许整体替换旧的有损导入和存储逻辑。保留已验证的官方核心、资产库、地图库、战役修正层、画布和现有界面。开发中用隔离样本验证新链路，不给旧链路逐格式补丁，不建永久双写或第二套存档。不得用 tavern-map 定义新数据或画法。

## 防止任务滚雪球（贯穿三个单元）

**只有 F1、F2、F3 三个交付结果。** 函数拆分、测试、调查和修错都是当前单元内部工作。不得加 F1a、预备单元、专项整治、二次调研或每种格式一个里程碑。下文表格是验收条件，不是待展开的任务树。

每次发现问题先说清「不处理会导致哪条已定验收失败」，再按下表处理。

| 判断 | 当场怎么做 | 何时结束 |
|---|---|---|
| 会失败，修复在授权内 | 在当前单元修共同原因，用失败样本复测。若多个格式同因，回到共用读取或存储逻辑 | 原失败和受影响的相邻用例通过，立即回主线 |
| 会失败，但需要改变数据含义、放弃内容、改合同、越权手写或换核心 | 按仓库强制自检停下受影响工作，给出最小复现、查过的上游能力、影响与一个推荐决定。可继续独立的已授权工作 | 等决定，不擅自降级、另起工程或把阻断项移到以后 |
| 不影响本轮验收 | 不实施。不重要的直接放下，确有决策价值的在 NEXT「等驾驶员定」合并为一行 | 不编号、不排期、不递归研究 |

同时只追一个阻断原因。支线再发现支线，回到原失败条件判断，禁止沿依赖无限展开。按仓库要求核实不同办法，不反复加超时或重复同一失败操作。遇到逐图、逐字段修补趋势就停下查共同原因。**不得用控范围为由放弃已承诺的数据完整性。**

每个单元只维护末尾一行进度。上下文切换时留下当前验收项、证据路径、唯一下一步和阻断项即可。已通过且依赖没变的工作不重查。到达出口立即结束该单元，不追加优化清单。

## F1　验证数据底座

**交付一条从原件到重开取对象的完整链路。** 第 14 版先用隔离存档验证，正式启用留在 F3。先用 Toril 工程及 GPKG、DEM 验证最高风险，再用 HouseOfRest UVTT 和图片加 GeoJSON 检验同一设计。探针属于 F1，不另发版本。

- 先核对 v2 §7 的来源记录能否表达同一文件多种用途、多个工程共用依赖、各子层不同坐标系与显示状态。按内容哈希复用字节，保留各自路径和引用。不可用单个 role、parent 或 crs 覆盖原始关系。确有表达缺口，带真实反例集中报批再改。
- 一个读取核心只接一次，按底图、数据两类用途登记和发现，允许同时提供两类能力。原件入库后按需读取。列内容、取结构、按来源和原编号取对象，支持分批返回和释放。缓存可丢弃，坐标换算和绘制简化只作用于派生结果。
- D2 要求插件目录离线按需加载。Chrome、WebKit、隔离真机都要验证实际读取、返回结果、释放和重开。所有读取器（含 GDAL）按后台执行要求验收；QGIS 工程按下列改良乙约定处理。
- 模拟缺依赖、读失败、取消、空间不足。缺什么明确列出，已入库原件可核对，取消不写入战役，失败不得留下假成功或破坏旧引用。不得静默改存转换结果。

### QGIS 运行约定（F1 内解决，不另拆任务；12-14 驾驶员改批改良乙，取代原改良 A）

**已作决定：改良乙。** 真机 TauriTavern 的网页内核没有 JSPI（`WebAssembly.Suspending` 不存在），也没有 SharedArrayBuffer，qgis-js 在宿主里起动不了，当前宿主不运行 qgis-js。原改良 A（主线程按需运行 qgis-js）作废，不再按它执行。

- **工程结构。** 用成熟的通用 XML 读取库（fast-xml-parser，保序、留属性 / 注释 / CDATA）完整读入工程文档，整棵树原样进缓存；原件和用户提供的依赖完整存在资产库。允许按 QGIS 官方源码和格式定义编写工程结构访问与读取器接线代码：图层树、分组、名称、编号、顺序、默认显示状态、数据源、依赖关系、坐标定义、筛选条件等工程已有内容都可读。未支持的 XML 内容不删、不改写，原样留在每层的原始节点里。
- **数据与筛选。** GDAL 支持的数据读取和筛选全部交 GDAL 在后台执行；数据源拆法、筛选条件清理、SQL 与属性筛选的分流照 QGIS 源码移植（`qgsogrprovidermetadata.cpp` decodeUri、`qgsogrproviderutils.cpp` cleanSubsetString / setSubsetString）。GDAL 执行不了的条件原样保留并写明，不能用未经筛选的整表冒充筛选结果；编号不可靠（SQL 结果层、没编号、精度丢失、重号）时不建关联。
- **禁止。** 自写 QGIS 表达式引擎、渲染引擎、几何读取核心、投影算法或其他已有成熟实现的功能；按具体地图样本打补丁；恢复六种硬编码分类；改宿主、装全站 Service Worker、用外部程序、自行编译修改 QGIS。改良乙若要发展成大量手写工程解析逻辑，立即停下报告，退回甲方案（只保留原件）。
- **验收口径。** 工程结构访问不等于完整 QGIS 语义支持，保存、解析、显示、编辑继续分别验收。
- **qgis-js。** 保留官方核心接入方向；取消「当前宿主必须运行 qgis-js」的验收条件。将来启用前必须验证全部运行依赖和实际读取能力，不能只检查 JSPI。

```text
主动导入 / 明确重读 / 必要重建
  原件与依赖入库 → 后台认领（QGIS 工程 / UVTT / GeoJSON / 图片 / 其余交 GDAL 自己判断）
  → 后台读取：工程结构（XML 树）+ GDAL 读数据、执行筛选 → 核对完整性 → 发布缓存 → 关闭数据集、释放内存文件
普通重开 / 查询
  来源记录 → 命中持久缓存 → 按范围或编号读取（不起后台线程、不重解析）→ 叠加战役修改
  缺失或失效 → 说明原因与受影响范围 → 明确进入重建流程
```

- **持久缓存。** 按日常访问需要缓存目录、对象和筛选结果，重启后可用。依据原件与依赖内容哈希、相对路径关系、读法参数、读取器及缓存兼容版本判定复用。相同输入共享，按影响范围失效。改笔记、移动、保存和无关版本升级不触发重建。缓存不写进每个战役或导出包，不含玩家修改、笔记、关联，不取代原件。无需为此开发独立缓存管理页面。
- **失败与释放。** 仅完整核对后发布缓存（统一写入入口核对编号、查重、写后数实际行数）。取消、空间不足、读取器失效或传递失败时保留原件与玩家资料，清理半成品，不把旧结果冒充新版，不循环重试。现有匹配缓存仍可用时继续读取。无可用缓存时说明失败环节和重试方式，禁止静默降级。完成或失败均关闭数据集，释放内存文件。

**F1 只测数据链路。** 在 Chrome、WebKit、隔离真机上记录版本、样本、首次导入与重开耗时、最长界面阻塞、内存峰值及关闭后占用。无法测量的指标注明环境限制。记录 GDAL 初始化次数和后台线程启动次数，以免复用实例掩盖反复解析。

| 场景 | 通过条件 |
|---|---|
| Toril 首次导入 | 后台确实收到结果，主界面能按编号取回对象。用工程原 XML、SQLite 和原栅格信息独立核对结构、依赖、筛选结果、属性与几何，列明未开放能力 |
| 释放实例并重启插件后，直接调用读取入口 | 同一对象及关键字段一致，初始化和打开工程均新增 0 次，不能只测内存复用 |
| 仅删除隔离样本缓存，再主动重建 | 可从资产库恢复，原件哈希、笔记、关联和玩家修改不变。重建后再次命中缓存 |
| 模拟核心不可用或中途取消 | 原件仍在，无假成功，无反复自动启动，已有有效数据受保护 |

**出口** 三组样本均可独立核对文件哈希与依赖，清缓存重开后取得同一对象和关键内容。真机线程链路有实测证据。不能通过时先解决共用障碍，不铺开其余格式。

## F2　按读取核心覆盖格式

**交付一份复用 v2 §5、§6 原行的验证结果。** 使用同一测试流程，不按文件扩展名重建导入流程。以下是代码复用关系，不增加阶段。

| 共用核心 | 责任与限制 |
|---|---|
| QGIS 工程结构（改良乙）、GDAL | 工程组织、引用、表、矢量、栅格、配准、瓦片等按各自能力读取。保留原工程设置、表达式、说明表和依赖。接口未暴露的部分如实标记，保存 XML 不等于解析了表达式 |
| 格式作者库、浏览器、pdf.js、pmtiles | 复用原生地理数据、媒体、文档和瓦片读取。保留拓扑、扩展、目录和原始精度，PDF 页面图和解包瓦片只作缓存 |
| atlas-vtt、Foundry | UVTT 原件完整保留，墙门灯按作者流程映射。FVTT 原编号和关系可追溯。层名可改，原件无高度即未指定，文件名只建议名字 |
| v2 指定的地形与模型读取器 | 验证原值、单位、结构、外部资源与扩展的可访问性。此次不做三维展示 |

**出口** 对每项分别填「已保存／已解析／独立核对依据／未验证内容」。保存比原文件及依赖哈希，解析比对象身份、字段类型、代表值、坐标、层级、引用和格式特有内容。用独立工具或原始结构作答案。缺样本可用作者工具生成最小样本。动态驱动清单只说明可发现，不为每个驱动开任务，也不能据此声称全部验证。v2 承诺项缺证据就列明阻断，不把跳过写成通过。

### F2 交付表（12-14，Chrome / WebKit 各 57/57；F1 回归两内核各 29/29）

证据脚本：`tests/e2e/map-sources/f2-samples.mjs`（样本：参考库只读复制 + 作者工具生成 + 官方公开样例）、`f2-run.mjs`（逐格式检查）、`f1-run.mjs`（F1 三组样本回归）；记录 `work/p8-f/f2/f2-report-*.json`、`run-*.log`。「已保存」= 资产库里的原件哈希逐个等于磁盘原文件；「已解析」只写真正核对过的内容。

| 格式 | 已保存 | 已解析 | 独立核对依据 | 未验证内容 |
|---|---|---|---|---|
| GeoPackage | ✓ | ✓ 11 张表（要素 / 说明表）、字段集合与逐字段值（按文件声明的 BOOLEAN / JSON 子类型）、几何 | SQLite 直接查；GeoPackage 二进制自己拆 | GDAL 按声明给值，JSON 文本原来的空格写法只在原件里 |
| GeoTIFF / DEM | ✓ | ✓ 波段、地理变换、无值、像素原值 | geotiff.js 独立读 |  |
| QGIS .qgs | ✓ | ✓ 44 层、图层树、数据源、筛选（where 交 GDAL，编号全等 SQLite）、说明表 | 工程 XML 计数；SQLite | 渲染器 / 标注 / 表达式只原样保存，没解释 |
| UVTT | ✓ | ✓ 全部数组字段原样（门旋转 / 独立、灯阴影、视线段） | 原 JSON | 墙门灯换成 FVTT 官方物件的映射在 F3 接回时验 |
| GeoJSON | ✓ | ✓ 全部要素原样（6133 个） | 原 JSON |  |
| 图片 PNG | ✓ | ✓ 尺寸、GDAL 波段信息 | 浏览器解码 + GDAL |  |
| Shapefile | ✓ | ✓ 要素、字段、坐标系 | dbf 文件头自己拆；.prj 原文 | provenance.json 不是 GDAL 文件，保存但没读取器认 |
| 图片 + 配准文件 | ✓ | ✓ 尺寸、地理变换、坐标系（GDAL 读 aux.xml） | world file 原文按 GDAL 规定换算 | — |
| 灰度高度图 PNG | ✓ | ✓ 位深、像素原值 | PIL | 原件不带范围与高度单位（读法参数要用户填，界面在 F3） |
| SVG | ✓ | ✓ 整份 XML 树、根属性 | 原文 | — |
| PDF 地图页 | ✓ | ✓ 页、尺寸、可选内容组 | pdfinfo | 阻断：地理 PDF 的配准——gdal3.js 的 PDF 驱动只能写不能读，pdf.js 不解析配准 |
| 视频 WebM | ✓ | ✓ 尺寸、时长（界面线程视频元素读） | ffprobe | MP4 没单测（同一读法） |
| MBTiles | ✓ | ✓ 说明表、范围、栅格（GDAL） | SQLite metadata / tiles 表 | 矢量 MBTiles 没样本 |
| PMTiles | ✓ | ✓ 头、目录每张瓦片编号、JSON 说明 | GDAL 生成时的参数 | 栅格 PMTiles 没样本 |
| STL / OBJ / PLY | ✓ | ✓ 顶点、索引、属性、包围盒 | STL 文件头三角形数、PLY 头、OBJ 面行数 | — |
| glTF / GLB | ✓ | ✓ 场景、节点、网格、材质、扩展 | glb 的 JSON 块 | — |
| glTF + 外部 .bin | ✓ | ✓ 同 GLB，外部资源按依赖读 | 原 .gltf JSON | — |
| KML | ✓ | ✓ Placemark、ExtendedData、文件夹树、原 XML 树 | SQLite 原表；原 KML 文本 | 样式只保存与 togeojson 给出的部分，没有 KML 渲染；不访问外部资源 |
| KMZ | ✓ | ✓ Placemark、ExtendedData、文件夹树、原 XML 树、包内目录 | SQLite 原表；原 KML 文本 | 样式只保存与 togeojson 给出的部分，没有 KML 渲染；不访问外部资源 |
| GPX | ✓ | ✓ 航点、扩展字段 | 原 GPX XML；SQLite 原表 | 轨迹 / 路线没样本 |
| CSV | ✓ | ✓ 行、列 | SQLite 原表 | — |
| FlatGeobuf | ✓ | ✓ 要素、属性、几何（坐标双精度原值） | SQLite 原表 + 自己拆的 GeoPackage 二进制 | 格式本身没有要素编号，编号 = 文件里的顺序号 |
| TopoJSON | ✓ | ✓ 命名对象、几何（拓扑不展开） | 原 JSON | — |
| CSV（指定经纬列） | ✓ | ✓ 点几何 | GDAL CSV 驱动打开选项 | 默认经纬列建议在 F3 导入预览 |
| CityJSON | ✓ | ✓ 城市对象、顶点、元数据 | 原 JSON | — |
| 3D Tiles | ✓ | ✓ 瓦片树、内容引用（glb 内容逐个读） | 原 tileset.json | b3dm / i3dm / pnts 旧内容格式没样本 |
| FVTT 场景 JSON | ✓ | ✓ 场景、内嵌集合按 _id | Foundry 实测导出原文 | — |
| QGIS .qgz | ✓ | ✓ 同 .qgs | 工程 XML | .qgd 等附带文件没样本 |
| 坐标精度 | ✓ | ✓ 原生几何双精度原值；GeoJSON 显示缓存有 14357 个数末位变化 | GeoPackage 二进制自己拆 | 原生几何这次只接 GeoPackage；其他驱动用 GeoJSON 缓存 |
| QGIS SQL 筛选 / 其他数据接口 | ✓ | ✓ 数量；不建关联；原样保留 | SQLite | SQL 结果编号对应原表的办法未定（照 QGIS 也不保证） |

F2 期间查实并在共用层修掉的（不是逐格式补丁）：
- 共用写入入口的编号检查（F1 收尾）；WebKit 读不了约 100 MB 以上的内存 Blob（110 MB OBJ 实测 NotReadableError）→ 后台线程里原件一律按字节用，只在库必须要 Blob 处现包。
- 高精度坐标：GeoJSON 显示缓存的文本坐标会丢末位（Toril 海岸线 fid 886 的 74188 个数里 14357 个末位变化）→ 加原生几何读取：GDAL 对原件执行 SQL 取该要素的原始 GeoPackage Binary，头按 loaders.gl 读、WKB 按 wkx 读，逐位等于原值；表名、几何列、编号列都取 GDAL 报的结构，按需取一个对象，不复制全部几何。loaders.gl 的 convertWKBToGeometry 会把多面读成单面（结构变了），不用于原生读取。
- KML / KMZ 换成同一个 KML 读取核心（@tmcw/togeojson + @xmldom/xmldom，驾驶员 12-14 批）：GDAL 的 KML 驱动没有 LIBKML，读不了 ExtendedData，也打不开 KMZ。原 XML 树、文件夹树、KMZ 包内目录、href 引用都保留可取。

明确不支持 / 没验证（不写成通过）：
- 地理 PDF 的内嵌配准：gdal3.js 的 PDF 驱动 isReadable = false；PDF 原件、页面读取保留，配准靠手动（驾驶员 12-14 定为本阶段不支持项）。
- 原生几何这次只接 GeoPackage；其他驱动只有 GeoJSON 缓存（末位可能变）。
- GDAL 能发现的其余驱动（矢量 53 / 栅格 128）只说明可发现，没逐个验证。
- 没样本的：GeoJSON 白模专门样本（读法同 GeoJSON，属性原样已验）、MP4、栅格 PMTiles、矢量 MBTiles、3D Tiles 旧内容格式（b3dm / i3dm / pnts）、GPX 轨迹 / 路线、.qgz 附带的 .qgd。
- UVTT 墙门灯 → FVTT 官方物件的映射、跨战役共用缓存、正式界面上的重复操作：F3。

## F3　一次切换与交验

**交付一个能替换当前插件、原有操作仍正常的版本。**

- 在隔离旧档完成迁移演练后启用第 14 版。旧转换层不丢、不伪造原件，按 D4 标明旧导入。重导只在身份可确定时接回笔记、修正、关联。重号、顺序变化、原件更新导致歧义时保留原绑定，列给用户选。地图库底本、战役修正、存档与地图包往返后原件、依赖和玩家修改一致。
- 单一导入入口显示识别结果、缺失依赖、真实保存与解析状态。保留层名和必要读法参数。存了但未解析与已解析暂不能画分开提示。不得重设计无关页面。
- 正式切换前接回地图树、要素列表、基础底图及点线面、搜索、附近、位置链、详情、笔记、关联、手绘、测距与网格。重点检查 map.ts 对 layers 的直接读取及 position-chain.ts 对 region 的依赖。旧档与新来源分别验证，不能让原本可见的地图在切换后变空。新高级画法留到后续。
- 新路通过后集中移除旧有损转换、固定六类限制、手写半套 QGIS、旧 GeoPackage 补丁、强制拆包和仅存渲染图的路径。按 D5 移除 tavern-map 包专用入口，保留通用格式与旧档读取。每项先查调用方，不误删共用库。清理后重跑受影响测试。

**F3 补测真实交互，F1 不提前做界面。** 首次导入成功后重启插件，从启动前开始计数。缓存有效时连续打开地图 5 次、切换图层 10 次，再切图、移动队伍、查附近、搜索、查看地点、编辑笔记、打开人物卡。在隔离测试档保存人物和战役。要求读取后台线程启动、GDAL 初始化、完整工程重解析三项增量均为 0，保存不重写整份地图资产或缓存。普通交互主线程连续阻塞以低于 50 毫秒为优化目标，记录实测最大值与触发动作，单列首次同步打开耗时。不得在驾驶员真实存档上执行保存或清缓存测试。

**出口** Chrome、WebKit 对照新旧档和地图业务回归，核对大文件响应、关闭重开、导出再导入。真机用隔离内容验证 Toril、HouseOfRest、高度图、glb。证据区分自动化、真机和驾驶员验收。未经许可不迁移或保存驾驶员战役，不改聊天、不退出应用。不能安全隔离就报告未验证。

## 验收与交接

日常按改动跑相关测试，命令按仓库要求包 perl alarm，单次 5–8 分钟。正式切换集中做地图相关回归。按授权在 main 逐文件暂存、提交、推送并核对远端。F1、F2 用隔离探针，不反复替换正式插件。F3 才统一发布安装，先确认宿主空闲和聊天状态。禁止改驾驶员保护文件。汇报前按 SELF CHECK 自检，给出提交号、测试与截图路径、失败和未验证边界。驾驶员验收前不开下一阶段。

| 单元 | 状态 | 证据或阻断 | 唯一下一步 |
|---|---|---|---|
| F1 | 做完，驾驶员 12-14 认可 | 改良乙；e2e `tests/e2e/map-sources/f1-run.mjs` Chrome / WebKit 各 29/29（三组样本：原件哈希、重开、删缓存重建、对象一致），真机 `f1-host.mjs` 14/14 + 单独复测重建 3 次（界面最长卡 46 / 131 / 633 毫秒，没有复现 1.76 秒）；单元 9/9（含统一写入入口编号核对）；记录 `work/p8-f/f1/` | — |
| F2 | 做完，等驾驶员看 | Chrome / WebKit 各 57/57，F1 回归各 29/29；交付表见上「F2 交付表」 | 驾驶员看过后开 F3 |
| F3 | 等 F2 | — | 用隔离旧档演练切换 |

---

## 历史记录（以下全部为旧版，不执行其中排程、批复或待办）

<details>
<summary>展开 0.6.65–0.6.66 原实施记录及旧方案</summary>

# P8-F 地图数据地基 · 执行文档（12-14 驾驶员批准）

> 12-14 起以 `P8-F_地图数据地基_格式勘测v2.md` 为准（第一版已移入 `归档/`；本文 F-A / F-B 的做法按 v2 §8 重定）。
> 原依据：`归档/P8-F_地图数据地基_格式勘测.md`（格式总表、缺陷 §2、存放增补 §3、3D 接口 §5）；任务规划 `P8_地图模块_任务规划.md` §1「数据地基」、§2 顺序 `… → 7 → F → 5 → 2b → 8 → 6 → 9`。
> 驾驶员 12-14 批准：勘测 §4 D1–D6 全按推荐；D4 按本文 §2 分批；最多拆 3 个单元分步完成（本文 §4 F-A / F-B / F-C）。
> 铁律：不造新格式（存放仍是 P8-0 合同：官方 Scene + 每层 GeoJSON，只加 §3 两样）；读取一律用现成库或作者读法；tavern-map 文档里的「不做」不作为范围依据；手写只限 §6 五项，超出先报驾驶员。

---

## 1. 定案（驾驶员 12-14）

| # | 事 | 定 |
|---|---|---|
| D1 | 导入骨架 | loaders.gl（MIT）登记式加载当导入登记表骨架；VTT / TTRPG 专有格式自己加 loader；现有 tavern-map 读取器原样挂进来 |
| D2 | UVTT | 搬参考库 `atlas-vtt-main/src/app/import/uvtt/` 整套（AGPL-3，多楼层、真实导出单测），换算到官方 Wall / AmbientLight 时对照 FVTT-DD-Import（MIT） |
| D3 | 3D 显示 | 这次不做 3D 视图；只做导入 + 原样存 + 平面能用的部分 + §5 接口 |
| D4 | 范围 | 见 §2 |
| D5 | 导出 | 补「FVTT 场景 JSON + GeoJSON + 原图」；`.trpgsave` 照旧 |
| D6 | 存放增补 | 栅格层、3D 模型记录、坐标带高度、heightAt、视图登记（勘测 §3、§5.3 七项） |
| 界面 | 新控件 | 设计稿没有的（地形分组确认、高度范围填写、对齐方式、多文件预览清单、标准导出入口）由驾驶员找设计 agent 出稿；出稿前只做数据和后端，界面用临时默认值，只在导入页加一行「认出了什么」 |

---

## 2. 范围

这次做：

| 类 | 格式 |
|---|---|
| 甲 底图 | PNG JPG WebP AVIF GIF；SVG（带经纬范围 = 地理底图）；PDF 取页；视频地图 WebM / MP4；一组同名多层图片 = 多楼层（日 / 夜 = 同层两张底图） |
| 乙 瓦片 | 现有 XYZ；MBTiles；PMTiles |
| 丙 GIS | 现有七种 + GeoPackage + 坐标系（.prj / EPSG / 自定义 GCS，proj4） |
| 丁 VTT | UVTT 一家（.uvtt .dd2vtt .df2vtt，多份 = 多楼层）；FVTT 场景 JSON |
| 己 高度 | GeoTIFF；8 / 16 位灰度高度图 |
| 庚 3D | GeoJSON 白模属性原样（height / min_height / building:levels）；glb / gltf / stl / obj 原件 + 俯视占位图 |
| 辛 工程 | QGIS 工程 .qgs / .qgz（图层树、互斥组、数据源、配色原样存）；world file（.pgw .jgw .tfw）、.aux.xml、.prj；作者清单 json |
| 壬 包 | 整个文件夹 / zip：逐个交读取器，按 .qgs / 清单 / 同名分组拼成一张图 |

第二批（有样本再做）：DZI / Zoomify、MapTool、Fantasy Grounds、Tiled、六角地图工具、3D Tiles、点云、CityJSON。
不在这里：3D 视图（D3）；5etools 冒险图（UNIT 2b）；Azgaar `.map` 存档（2b，GeoJSON 导出本来就能导）。

---

## 3. 数据合同增补（D6）

```
存档 map（P8-0 §3 原样）
├ scenes[]   官方 Scene：UVTT / FVTT 的 walls / lights / grid / levels 原样进官方字段；
│            高度用官方 elevation（Token / Tile / Note / Drawing / Light / Sound / Template；Region、Level 的 {bottom, top}）
│            flags["trpg-assistant"].models[]：整块地形用的 3D 模型记录（见下）
│            flags["trpg-assistant"].source：作者组织文件（.qgs / 清单）在资产库的地址
│            level.flags["trpg-assistant"].georef：这层底图的地理配准（F-A 加；仿射六参数 = world file 写法，来源 svg-bounds / world-file / aux-xml；经纬度数据原样存、画时换算）
├ layers[]   每层 GeoJSON，坐标第三位 z 原样保留
│   + 栅格层 { id, scene, level?, name, kind:'raster', role:'height'|'image',
│              src: trpg-asset/<hash>（原文件）, bounds:{x,y,w,h}（场景像素）, crs?,
│              encoding:{ bits, nodata?, scale, offset }（像素值 → 高度）, units }
└ 3D 模型记录 { id, src: trpg-asset/<hash>, format:'glb'|'gltf'|'stl'|'obj', role:'terrain'|'building'|'prop',
               frame:{ upAxis:'y'|'z', matrix?:16 个数（glTF 列主序） | bounds?:{ min, max } 对 场景矩形, unitsPerSceneUnit? },
               name（模型根节点名原样）, preview: trpg-asset/<hash>（俯视占位图） }
             单个物件 = 官方 Tile（elevation 官方）+ flags 指向模型记录（照 FVTT 3D Canvas 写法，开工读其源码定 flag 名）
```

- 存档 +1 版，迁移只加空位，旧档内容原样、哈希不变（照第 9–11 版做法）。
- 读：认不出的栅格 / 模型记录原样留着，不进视图，列进 problems；写：只改按编号找到的那条。
- 统一函数：`heightAt(scene, x, y, level?) → number | null`（core 层，纯函数 + 栅格读取缓存）。
- 视图登记：外壳加 `MAP_VIEWS`，现在只登记「平面（Leaflet）」；core 层去掉对 Leaflet 的依赖（`core/map/coords.ts` 现在 import leaflet，挪到 ui 层或改纯算式）。

---

## 4. 三个单元

### F-A 地基：合同 + 一个登记表 + 对齐

| 步 | 做什么 |
|---|---|
| A1 合同 | §3 全部字段进存档结构（zod 读写清洗、迁移 +1 版）；修丢 z 的换算：`feature-import.ts` 铺满 / 缩放、`layers.ts` 平移缩放、画图改顶点；`heightAt` 先接口 + 空实现；`MAP_VIEWS` 登记表；core 去 Leaflet |
| A2 登记表 | 接 loaders.gl（按格式懒加载，不进开机包）；`import-registry.ts` 改成唯一入口：图片、tavern-map 包、GIS 七种都登记进来，`data-import.ts` 并进去；一次导入 = 一组文件（文件夹 / zip / 多选）→ 读取器各自读 → 交「拼图」 |
| A3 拼图 | 按作者组织拼：有 .qgs / 作者清单照它；同名多份（Lvl1… / Day、Night）= 多楼层 / 同层多底图；其余每个文件一层；种类先看作者组织，按几何猜只做兜底 |
| A4 对齐 | 一次导入共用一个坐标框：像素原样 / 经纬度范围（等距圆柱）/ world file / .prj + proj4 / 网墨卡托瓦片；都没有才「铺满」且整组共用一个外框；修掉「各层各自铺满」 |

出口：
- 单元 `tests/unit/` 新增：合同读写 + 迁移；z 保留；登记表认格式；对齐（Toril 两层抽样外框不同但对齐后同一经纬点落同一像素）。
- 原有 GIS / tavern-map / 图片导入回归不变：`p8-u3-features`、`p8-u2a-atlas`、`p8-1-map-shell`、`p8-u0-shell` 两内核全过。
- e2e 新 `p8-f-a-registry.mjs`（Chrome + WebKit）：Toril geojson 抽 3 层一次导入 → 画布上同一城镇点落在海岸线内；导入页「认出了什么」一行。

### F-B 格式：VTT + GIS 加项 + 底图补齐

| 步 | 做什么 |
|---|---|
| B1 UVTT | 搬 atlas-vtt UVTT 整套（解析、楼层命名、裁切、图片）进 `core/map/vendor/atlas-uvtt/`，只改出口：→ 官方 Scene（grid、levels、background、walls `c/move/sight/light/sound/door/ds`、lights）；对照 FVTT-DD-Import 的字段换算；多份 = 多楼层，日 / 夜 = 同层两张底图 |
| B2 FVTT 场景 | 场景 JSON（单个 / 数组）原样进，`_id` 撞了重编号（同 7b FVTT 日志做法） |
| B3 GeoPackage | 几何 loaders.gl `GeoPackageLoader` + 属性 @ngageoint/geopackage（或查明 loaders.gl 丢属性原因后只用一个）；自定义坐标系走 proj4 / 作者范围 |
| B4 QGIS 工程 | XML 读图层树（分组、互斥组、可见）、数据源（gpkg 表 + subset 条件）、配色原样存进图层 style；互斥组对到现有镜片 / 互斥组 |
| B5 底图补齐 | SVG 经纬范围、PDF 取页（pdfjs-dist）、视频地图（照 atlas-vtt `videoMaps/`）、MBTiles（sql.js）、PMTiles（pmtiles） |

出口：
- 单元：UVTT 换算（HouseOfRest Lvl1：14×17 格、100 px、墙 51、门 21、灯 20）；GeoPackage 5 张表 + 属性列数；.qgs 分组 / 互斥组数。
- e2e `p8-f-b-formats.mjs`（两内核，测试包用样本裁小，真包不进仓库）：HouseOfRest 4 份 UVTT 一次导入 → 1 张图 4 层、楼层条可切、墙门在图层里；Toril gpkg + qgs 小样 → 分组照工程、经纬网不进道路；SVG 地理底图上 GeoJSON 对齐。
- F-A 的 e2e 与地图回归两内核全过。

### F-C 高度、3D、导出

| 步 | 做什么 |
|---|---|
| C1 高度 | GeoTIFF（geotiff.js）、8 / 16 位灰度图 → 栅格层；`heightAt` 实装；平面地势着色 / 晕渲（先找现成库，找不到报驾驶员）；高度范围：文件自带就用，没有时导入用临时默认值（0–1 归一）并在详情里可改，等设计稿 |
| C2 3D | glb / gltf / stl / obj 原件进资产库 + 模型记录；读结构用 three 的 loader（懒加载）；俯视占位图（glb 顶点色 / 贴图俯视渲染，stl 用高度着色），当底图；同前缀的高度图 + glb + stl 认成一块地形、共用一个 frame（导入页用临时默认「是一组」，等设计稿确认控件） |
| C3 导出 | 「FVTT 场景 JSON + GeoJSON + 原图」zip；栅格 / 模型原件一起带上；入口先放在现有导出页一个选项（等设计稿定位置） |
| C4 验收 | 真机装、刷新后：导 HouseOfRest 文件夹、3d fantasy map 文件夹、Toril 小样；不点保存存档 |

出口：
- 单元：群岛样本 heightAt 与 glb 顶点高度相关（≥ 0.97，同勘测 §5.1）；模型 frame 两种轴向对到同一场景矩形；导出 zip 里的场景 JSON 能被结算小窗官方 `Scene.fromSource` 读回。
- e2e `p8-f-c-terrain.mjs`（两内核）：3d fantasy map 三个文件一次导入 → 一张图、占位底图可见、点一处显示海拔；导出再导回字段不丢。
- 全部 F 的 e2e 与地图回归两内核全过；`test:fast` 过。

每个单元：测试过 → 提交 → push origin main → 装真机 → 汇报写提交号，等驾驶员看过再开下一个单元。

---

## 5. 测试规矩

- 日常只跑相关单元 + 本单元 e2e；每条命令 `perl -e 'alarm N'` 包住，上限 5–8 分钟，超 10 分钟先问。
- 下拉类控件真点选项，Chrome + WebKit 都跑；截图自己逐张看过。
- 测试不写死条目数量（用样本自身读出的数对照）；样本只读，裁小的测试包放 `tests/fixtures/`，真包不进仓库。
- e2e 不复用旧构建（不加 SKIP_BUILD，除非刚构建过同一份代码）。

---

## 6. 手写清单（只这五项，超出先报）

1. 读取器结果 → 合同的接线（每种格式一个小适配器）。
2. UVTT → 官方 Wall / Light 的对照（atlas-vtt 为主，DD-Import 对照）。
3. .qgs 读图层树 / 数据源 / 配色（XML 解析用 fast-xml-parser；复杂规则配色原样存不翻译）。
4. 晕渲 / 俯视占位图（先找现成库）。
5. heightAt 读像素按 encoding 换算。

---

## 7. 等驾驶员 / 设计 agent

- 设计 agent 补稿：地形分组确认、高度范围填写、对齐方式选择、多文件预览清单、标准导出入口。
- 第二批格式：有样本时再排。

---

## 8. 实施记录

（每个单元做完在这里记：改了什么、测试结果、截图路径、提交号、真机。）

### 8.1 F-A 地基（12-14，0.6.65）

做了什么：
- 合同（A1）：`core/map/georef.ts` 楼层地理配准（仿射六参数，SVG 根节点经纬范围 / world file / .aux.xml 三种来源）；`core/map/rasters.ts` 栅格层（layers[] 里 kind = 'raster'，readLayers 跳过不算坏层）；`core/map/models.ts` 3D 模型记录（scene.flags.models）；`core/map/height.ts` 唯一的查高度函数 heightAt + 取样器登记（F-C 接上读像素）；存档第 13 版（只加空位，12 → 13 不改内容、已保存哈希不变）；坐标第三位高度在导入铺满 / 缩放、整图缩放、换到像素、改形状（`carryZ`：同位置用原高度，新加顶点没有）时都留着；`coords.ts`（Leaflet）挪到 `ui/map/`，core 不再依赖 Leaflet；外壳加视图登记表 `MAP_VIEWS`（现在只有「平面」）。
- 底图（A1/A4）：`base.ts` 带配准的图片底图能画经纬度数据，补反向换算 `fromScenePx`；画图编辑经纬度图层改走它（原来只适用于网墨卡托瓦片）；所在 / 附近算区块时经纬度的层也换成像素一起算（`projectLayer`；原来只算像素层）。
- 登记表（A2）：`import-registry.ts` 一张表，读取项是 loaders.gl Loader 形状，`loaderFor` 用 loaders.gl selectLoader 先按内容、再按扩展名挑；登记了图片（SVG 读经纬范围）、JSON（Fandom / MapGenie 交原读取器，其余当 GeoJSON）、zip、GIS 七种、world file、.aux.xml、.prj。loaders.gl 打成 17 KB 的按需小包，导入时才加载。
- 拼图（A3）：`data-import.ts` 一组文件：tavern-map 包标记 / 互动地图 JSON → 原读取器；其余图片配同名配准当底图、数据表、.prj 原文，认不出的列进「跳过」（不报错）。文件夹不再一律当 tavern-map 包。多张图片拼多楼层留给 F-B。
- 对齐（A4）：`feature-import.ts` `gisDrafts` 从导入页挪进 core；一次导入的所有表共用一个外框（原来各表各自铺满 → 互相错位）；底图带配准时默认「按经纬度」原样存；外框正好 360° 的表（经纬网）也认作经纬度。导入页只加「认出：…」「跳过：…」两行，有底图就显示对齐方式；存储 `create` / 换底图 / 加楼层时把图片配准写到那层楼（场景尺寸和图片不同时配准跟着缩放）。

测试：
- 单元 `tests/unit/map-foundation.test.ts` 18 项（配准换算、world file 格角、SVG 经纬范围、栅格 / 模型读写、heightAt、z 保留、carryZ、共用外框、按经纬度、登记表挑读取项、一组文件拼图、Fandom 仍走包、存档 13 版）；地图单元合计 144 项全过；`test:fast` 过。
- e2e `tests/e2e/library/p8-f-a-registry.mjs` Chrome / WebKit 各 17/17：Toril 小样（运行时从参考库只读裁，不进仓库）SVG + 三层 GeoJSON 一次导入、经纬度原样存、楼层配准、城镇落点 = (经度+180)/360×4000；放进已有图再导一层对上；PNG + .pgw + GeoJSON 点落在 world file 算的像素。
- 回归两内核全过：p8-u3-features 73、p8-1-map-shell、p8-u2a-atlas、p8-u0-shell 65、p8-u1-position 31、p8-u4-draw 44、p8-u7a-notes 55、p8-u7b-relations 46、p8-l0-overlay 26、p8-la-manage 63、p8-lc-transfer 32、p8-la-spike。p8-1 / u2a 各一条写死「存档第 12 版」的断言改成「第 12 版起」（有意升到 13）。u3 Chrome 第一次有一条「认出包和数量」读早了（新登记表第一次加载慢一点），重跑 73/73。
- 截图：`work/p8-f/shots-chrome/`、`work/p8-f/shots-webkit/`（01 导入预览 / 02 Toril 画布 / 03 world file）。

看到的、没在本单元改的：
- 字段自动识别（tavern-map detectFields，UNIT 3 起就这样）把 Toril 的「分类列」选成 uuid、没认出 name_en 当名字列；F-B 读 QGIS 工程时按作者的标注列和分类配色来。
- 经纬网按形状兜底成「道路」画；F-B 按 .qgs 分层。


### 8.2 F-B 格式（12-14，0.6.66）

做了什么：
- B1 UVTT：atlas-vtt UVTT 读取整套搬进 `core/map/vendor/atlas-uvtt/`（AGPL-3.0，本插件同许可；只改 import 路径和拒收原因的中文，见目录 README）；出口换成官方场景 `core/map/uvtt-scene.ts`：墙 / 门 / 窗 / 灯照 FVTT-DD-Import 的字段（窗 = 光 / 视线「近距」+ 阈值，灯 dim = 格数 × 官方每格距离、bright 一半，图上已画光晕的灯关着放），图外一格以上的照 atlas 不放（Dungeondraft 导出整张画布的墙，图只截一块），padding 0；几份 = 几层楼（atlas floorNaming 排序命名），层号重复（Day / Night）= 同一层几份，名字「第 N 层 · Day」，同高；楼层高度和灯的范围在结算小窗里按官方每格距离算（`commands-map.ts` create 加 floors / lightCells）。画布只画当前层的墙（官方 Wall.levels），多层图上新画的墙只属于当前层。
- B2 FVTT 场景 JSON：登记表认场景（单个 / 一组），原样交官方 Scene 类；编号撞了换新（同 7b FVTT 日志）；底图路径的文件名和一起选进来的图片同名就用那张，没有就写明。
- B3 GeoPackage：loaders.gl 的读法搬进 `vendor/loaders-geopackage/`（MIT）。查明属性丢失的原因：loaders.gl 把 `gpkg_data_columns` 当白名单、拿可不填的显示名当属性名（Toril 全没填 → 属性挤成一个 "null"，每张表还少 5 列）→ 改成全部列、原列名；sql.js 用插件自带的 wasm 内嵌版（不联网）。坐标系统一在 `core/map/crs.ts`：地理坐标系（含 Toril GCS）原样用，投影坐标系交 proj4 换成经纬度，高度留着；GeoPackage 自带的定义和同名 .prj 都走这里。
- B4 QGIS 工程：`core/map/qgis.ts`（fast-xml-parser 按原顺序读）+ `qgis-import.ts`：每层照工程的名字、分组、勾选；数据按工程数据源取，GeoPackage 的 subset 条件原样交 SQLite 执行（和 QGIS 自己一样）；单一配色 → 图层颜色，按字段分类配色 → 分类列 + 各类颜色，规则 / 表达式配色和标注不翻译、整段原样存进 style.qgis；线层默认「自定义」（经纬网不再当道路，可改）；栅格层（dem）、没有几何的说明表写明跳过；没勾的层导入后先藏着，互斥组每个选项 = 一个镜片（「PLANET LEVELS：Underdark」），工程原件存进资产库、地址记在 scene flags.source（§3）。
- B5 底图补齐：PDF（pdfjs-dist legacy，每页画成 PNG，后台线程文件构建时拷进 dist）；视频地图（atlas-vtt 做法：原件按字节存，画布用 Leaflet 视频层静音循环）；MBTiles（sql.js，TMS 行号换 XYZ）/ PMTiles（pmtiles，按目录列出全部瓦片）→ 原有网墨卡托瓦片底图那条路；几张图片（含 PDF 多页）= 一张图几层楼（atlas 认楼层名；名字里都没层号 = 同一层几个版本、同高）。SVG 经纬范围 F-A 已做。
- 导入页：「认得：」一行改成按登记表生成；VTT 场景只能新建（放进已有地图那项点不了）；改名后的图层设置不再丢（预览按位置对，原来按名字对，改了名就对不上——顺手修的老问题）。
- 资产库（图片表）登记的类型加了视频（webm / mp4）和 QGIS 工程（qgs / qgz），给 §3「原件进资产库」用。

测试：
- 单元：`tests/unit/map-uvtt.test.ts`（HouseOfRest 真样本只读：网格、尺寸、门窗灯数全按文件自己数；日夜分组；四层）、`tests/unit/map-formats.test.ts`（Toril GeoPackage 每张表条数 / 列全对 SQLite 直接查；坐标系：自定义 GCS 原样、UTM 换经纬度留高度；FVTT 场景认法；QGIS 图层树 / 互斥组 / 配色，每层条数 = subset 条件查出的数；多层图片命名；MBTiles），两个文件 13 项全过（加 F-A 的 18 项共 31 项）；`test:fast` 过。全部单元一起跑时库模块有 5 条测试超时（和 e2e 同时跑、机器忙），单独跑 35/35 过，和地图无关。
- e2e `tests/e2e/library/p8-f-b-formats.mjs` Chrome / WebKit 各 32/32：HouseOfRest 白天四份 UVTT 一次导入（4 层、高度往上叠、网格 = 每格像素、墙门灯进官方字段、灯的范围 = 格数 × 每格距离、画布只画当前层的墙、楼层条真点换层）；同一场景当 FVTT 场景 JSON 再导（编号换新、墙灯楼层原样）；Toril QGIS 工程 + GeoPackage（运行时只读裁成每层 5 条，不进仓库）：每行 = 工程一层、经纬网不当道路、栅格 / 说明表写明跳过、来源 / 分类配色 / 没勾的藏着 / 互斥组镜片、每层条数 = subset 条件查出的数、镜片下拉真点选项；三张同名多层图片 → 3 层楼日夜同高；Bandit Cave PDF → 底图；现场造的 MBTiles → 瓦片底图 5 张；页面现场录的视频 → 视频底图（两个引擎都录得出来）。
- 回归两内核全过：p8-f-a-registry 17、p8-u3-features 73、p8-1-map-shell、p8-u2a-atlas、p8-u0-shell 65、p8-u1-position 31、p8-u4-draw 44、p8-u7a-notes 55、p8-u7b-relations 46、p8-l0-overlay 26、p8-la-manage 63、p8-lc-transfer 32、p8-la-spike。
- 截图：`work/p8-f/shots-b-chrome/`、`work/p8-f/shots-b-webkit/`（01 UVTT 预览 / 02 第一层 / 03 换层 / 04 QGIS 预览 / 05 镜片 / 06 PDF / 07 MBTiles / 08 视频）。

看到的、没在本单元做的：
- Toril 工程本身没有底图（全是矢量层），导进来是「只要数据」的图，画不出来；要和 SVG 底图一起导，或以后定「没底图时按经纬度直接画」。
- QGIS 的规则配色 / 表达式标注（Toril 18 层标注是 `eval(@tg_f_label_abb)`）原样存着没翻译，名字列交原自动识别。
- PMTiles 没有样本，只测了 MBTiles（现场造的）。视频只测了浏览器现场录的一段。
- HouseOfRest 文件夹里 `LEVELS/` 那几张透明楼层图：UVTT 自带底图，这几张列进「跳过」，放法等驾驶员定。
- 构建：sql.js 内嵌版要用到主包里的一个小帮手，主程序挪进 `main-*.js`，`index.js` 只剩一行引它；开机加载的东西没变多，新库都是导入时才加载的分包。

</details>
