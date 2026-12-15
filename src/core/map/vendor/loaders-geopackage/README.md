> P8-1（2026-12-15，驾驶员批）：旧的整库读取 parse-geopackage.ts 已删（GeoPackage 现在由 GDAL 读取器读）；这里只留 geometry.ts（GeoPackage 几何头解析，原生几何读取用）和它的类型。下文是当初搬入时的说明。

# loaders-geopackage（搬自 @loaders.gl/geopackage 4.5.5，MIT）

来源：`@loaders.gl/geopackage@4.5.5` 的 `src/lib/parse-geopackage.ts`、`src/lib/types.ts`（vis.gl contributors，MIT，许可原文见同目录 LICENSE；npm 包里没带 LICENSE 文件，这份是 MIT 标准原文 + 包里写的版权人）。
执行文档 §4 B3：「查明 loaders.gl 丢属性原因后只用一个」。查明的原因：`getDataColumns` 把 `gpkg_data_columns.name`（规范里可不填的显示名）直接当属性名，
不填时成了 `null`，整张表所有属性挤成一个 `"null"` 键。Toril `toril_gis_layers.gpkg` 的 data_columns 全部没填 name，所以属性全丢。

另一处（单元测试查出来的）：有 `gpkg_data_columns` 时只读里面列了的列，当白名单用；规范里它只是列的说明。Toril 每张表因此少 5 列（意大利文描述等）。

改动（文件里都标了「改：」）：
1. 属性一律读全部列、键用原列名（数据原样）；`gpkg_data_columns` 不再参与取属性（同时修掉上面两个问题）。显示名不填时对照表里也用列名。
2. 数据库用插件自带的 sql.js（`../../sqlite.ts`，wasm 内嵌版，不联网）；原来默认从 cdnjs 下 wasm。
3. 不在这里换投影（原来可选用 @math.gl/proj4）；坐标系定义原文放进 `schema.metadata.crs`，交插件统一换算（`../../crs.ts`）。
4. 选项类型只留用到的（原来从 geopackage-loader.ts 引）。
5. 读表可带筛选条件（WHERE），新加出口 `readGeoPackageLayers`（QGIS 工程每层 = 一张表 + subset 条件，交 SQLite 原样执行，和 QGIS 自己的读法一样）。

可以把这两个问题报给 loaders.gl（等驾驶员定）。
