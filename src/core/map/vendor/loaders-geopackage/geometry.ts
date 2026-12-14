// loaders.gl @loaders.gl/geopackage parse-geopackage.ts 里的 GeoPackage Binary 几何读法（MIT，原样搬出成单独文件，P8-F F2）：
//   让地图读取后台线程只带这一段（不带 sql.js），原生几何读取用（readers/gdal.ts nativeGeometry）。逻辑未改。
import {convertWKBToGeometry} from '@loaders.gl/gis';
import type {Geometry} from '@loaders.gl/schema';
import type {GeometryBitFlags} from './types';

const ENVELOPE_BYTE_LENGTHS: Record<number, number> = {
  0: 0,
  1: 32,
  2: 48,
  3: 48,
  4: 64,
  // values 5-7 are invalid and _should_ never show up
  5: 0,
  6: 0,
  7: 0
};

/**
 * Parse geometry buffer
 * GeoPackage vector geometries are slightly extended past the WKB standard
 * See: https://www.geopackage.org/spec121/#gpb_format
 *
 * @param arrayBuffer geometry buffer
 * @return GeoJSON geometry (in original CRS)
 */
// 改：导出给原生几何读取用（P8-F F2：GeoPackage Binary → 几何，坐标按 Float64 原值，不经 GeoJSON 文本）
export function parseGeometry(arrayBuffer: ArrayBuffer): Geometry | null {
  const view = new DataView(arrayBuffer);
  const {envelopeLength, emptyGeometry} = parseGeometryBitFlags(view.getUint8(3));

  // A Feature object has a member with the name "geometry".  The value of the
  // geometry member SHALL be either a Geometry object as defined above or, in
  // the case that the Feature is unlocated, a JSON null value.
  /** @see https://tools.ietf.org/html/rfc7946#section-3.2 */
  if (emptyGeometry) {
    return null;
  }

  // Do I need to find the srid here? Is it necessarily the same for every
  // geometry in a table?
  // const srid = view.getInt32(4, littleEndian);

  // 2 byte magic, 1 byte version, 1 byte flags, 4 byte int32 srid
  const wkbOffset = 8 + envelopeLength;

  const wkbBytes = arrayBuffer.slice(wkbOffset);
  return convertWKBToGeometry(wkbBytes);
}

/**
 * Parse geometry header flags
 * https://www.geopackage.org/spec121/#flags_layout
 *
 * @param byte uint8 number representing flags
 * @return object representing information from bit flags
 */
export function parseGeometryBitFlags(byte: number): GeometryBitFlags {
  // Are header values little endian?
  const envelopeValue = (byte & 0b00001110) / 2;

  // TODO: Not sure the best way to handle this. Throw an error if envelopeValue outside 0-7?
  const envelopeLength = ENVELOPE_BYTE_LENGTHS[envelopeValue] as number;

  return {
    littleEndian: Boolean(byte & 0b00000001),
    envelopeLength,
    emptyGeometry: Boolean(byte & 0b00010000),
    extendedGeometryType: Boolean(byte & 0b00100000)
  };
}

