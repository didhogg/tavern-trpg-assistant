// 读取器登记名 → 读法（P8-F）：登记表（registry.ts）里每个读取器在这里有且只有一个读法。
import type { Builder } from '../build-core'
import { buildGdal } from './gdal'
import { buildKml } from './kml'
import { buildCityJson, buildFvtt, buildGeoJson, buildTileset, buildTopoJson, buildUvtt } from './json'
import { buildImage, buildPdf, buildSvg, buildVideo } from './media'
import { buildFlatgeobuf, buildGltf, buildMesh, buildPmtiles } from './models'
import { buildQgis } from './qgis'

export const BUILDERS: Record<string, Builder> = {
  qgis: buildQgis, uvtt: buildUvtt, fvtt: buildFvtt, geojson: buildGeoJson, topojson: buildTopoJson, cityjson: buildCityJson, tileset3d: buildTileset,
  image: buildImage, svg: buildSvg, pdf: buildPdf, video: buildVideo, gltf: buildGltf, mesh: buildMesh, pmtiles: buildPmtiles, flatgeobuf: buildFlatgeobuf,
  kml: buildKml, gdal: buildGdal,
}
