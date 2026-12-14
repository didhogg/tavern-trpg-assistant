import { openSqlite as e } from "./sqlite-BKTqu6ox.js";
// node_modules/@loaders.gl/gis/dist/lib/geometry-converters/convert-binary-geometry-to-geojson.js
function t(e, t, a) {
	switch (e.type) {
		case "Point": return i(e, t, a);
		case "LineString": return r(e, t, a);
		case "Polygon": return n(e, t, a);
		default: throw Error(`Unsupported geometry type: ${e?.type}`);
	}
}
function n(e, t = -Infinity, r = Infinity) {
	let { positions: i } = e, o = e.polygonIndices.value.filter((e) => e >= t && e <= r), s = e.primitivePolygonIndices.value.filter((e) => e >= t && e <= r);
	if (!(o.length > 2)) {
		let e = [];
		for (let t = 0; t < s.length - 1; t++) {
			let n = s[t], r = s[t + 1], o = a(i, n, r);
			e.push(o);
		}
		return {
			type: "Polygon",
			coordinates: e
		};
	}
	let c = [];
	for (let t = 0; t < o.length - 1; t++) {
		let r = o[t], i = o[t + 1], a = n(e, r, i).coordinates;
		c.push(a);
	}
	return {
		type: "MultiPolygon",
		coordinates: c
	};
}
function r(e, t = -Infinity, n = Infinity) {
	let { positions: r } = e, i = e.pathIndices.value.filter((e) => e >= t && e <= n);
	if (!(i.length > 2)) return {
		type: "LineString",
		coordinates: a(r, i[0], i[1])
	};
	let o = [];
	for (let e = 0; e < i.length - 1; e++) {
		let t = a(r, i[e], i[e + 1]);
		o.push(t);
	}
	return {
		type: "MultiLineString",
		coordinates: o
	};
}
function i(e, t, n) {
	let { positions: r } = e, i = a(r, t, n);
	return i.length > 1 ? {
		type: "MultiPoint",
		coordinates: i
	} : {
		type: "Point",
		coordinates: i[0]
	};
}
function a(e, t, n) {
	t ||= 0, n ||= e.value.length / e.size;
	let r = [];
	for (let i = t; i < n; i++) {
		let t = [];
		for (let n = i * e.size; n < (i + 1) * e.size; n++) t.push(Number(e.value[n]));
		r.push(t);
	}
	return r;
}
// node_modules/@loaders.gl/gis/dist/lib/utils/concat-typed-arrays.js
function o(e) {
	let t = 0;
	for (let n = 0; n < e.length; ++n) t += e[n].byteLength;
	let n = new Uint8Array(t), r = 0;
	for (let i = 0; i < e.length; ++i) {
		let a = new Uint8Array(e[i].buffer);
		t = a.length;
		for (let e = 0; e < t; ++e) n[r++] = a[e];
	}
	return n;
}
// node_modules/@loaders.gl/gis/dist/lib/binary-geometry-api/concat-binary-geometry.js
function s(e, t) {
	let n = e.map((e) => e.positions.value);
	return {
		type: "Point",
		positions: {
			value: new Float64Array(o(n).buffer),
			size: t
		}
	};
}
function c(e, t) {
	let n = e.map((e) => e.positions.value), r = new Float64Array(o(n).buffer), i = n.map((e) => e.length / t).map(u(0));
	return i.unshift(0), {
		type: "LineString",
		positions: {
			value: r,
			size: t
		},
		pathIndices: {
			value: new Uint32Array(i),
			size: 1
		}
	};
}
function l(e, t) {
	let n = [], r = [];
	for (let t of e) {
		let { positions: e, primitivePolygonIndices: i } = t;
		n.push(e.value), r.push(i.value);
	}
	let i = new Float64Array(o(n).buffer), a = n.map((e) => e.length / t).map(u(0));
	a.unshift(0);
	let s = [0];
	for (let e of r) s.push(...e.filter((e) => e > 0).map((e) => e + s[s.length - 1]));
	return {
		type: "Polygon",
		positions: {
			value: i,
			size: t
		},
		polygonIndices: {
			value: new Uint32Array(a),
			size: 1
		},
		primitivePolygonIndices: {
			value: new Uint32Array(s),
			size: 1
		}
	};
}
var u = (e) => (t) => e += t, d;
(function(e) {
	e[e.Point = 1] = "Point", e[e.LineString = 2] = "LineString", e[e.Polygon = 3] = "Polygon", e[e.MultiPoint = 4] = "MultiPoint", e[e.MultiLineString = 5] = "MultiLineString", e[e.MultiPolygon = 6] = "MultiPolygon", e[e.GeometryCollection = 7] = "GeometryCollection";
})(d ||= {});
var f = 2147483648, p = 1073741824, m = 536870912, h = [
	"POINT(",
	"LINESTRING(",
	"POLYGON(",
	"MULTIPOINT(",
	"MULTILINESTRING(",
	"MULTIPOLYGON(",
	"GEOMETRYCOLLECTION("
], g = new TextEncoder(), _ = h.map((e) => g.encode(e));
// node_modules/@loaders.gl/gis/dist/lib/geometry-converters/wkb/helpers/parse-wkb-header.js
function v(e) {
	return y(e) !== null;
}
function y(e) {
	if (typeof e == "string") {
		let t = h.findIndex((t) => e.startsWith(t));
		return t >= 0 ? t + 1 : null;
	}
	let t = new Uint8Array(e), n = _.findIndex((e) => e.every((e, n) => e === t[n]));
	return n >= 0 ? n + 1 : null;
}
function b(e, t) {
	let n = Object.assign(t || {}, {
		type: "wkb",
		variant: "wkb",
		geometryType: 1,
		dimensions: 2,
		coordinates: "xy",
		littleEndian: !0,
		byteOffset: 0
	});
	if (v(e.buffer)) throw Error("WKB: Cannot parse WKT data");
	n.littleEndian = e.getUint8(n.byteOffset) === 1, n.byteOffset++;
	let r = e.getUint32(n.byteOffset, n.littleEndian);
	n.byteOffset += 4, n.geometryType = r & 7;
	let i = (r - n.geometryType) / 1e3;
	switch (i) {
		case 0: break;
		case 1:
			n.variant = "iso-wkb", n.dimensions = 3, n.coordinates = "xyz";
			break;
		case 2:
			n.variant = "iso-wkb", n.dimensions = 3, n.coordinates = "xym";
			break;
		case 3:
			n.variant = "iso-wkb", n.dimensions = 4, n.coordinates = "xyzm";
			break;
		default: throw Error(`WKB: Unsupported iso-wkb type: ${i}`);
	}
	let a = r & f, o = r & p, s = r & m;
	return a && o ? (n.variant = "ewkb", n.dimensions = 4, n.coordinates = "xyzm") : a ? (n.variant = "ewkb", n.dimensions = 3, n.coordinates = "xyz") : o && (n.variant = "ewkb", n.dimensions = 3, n.coordinates = "xym"), s && (n.variant = "ewkb", n.srid = e.getUint32(n.byteOffset, n.littleEndian), n.byteOffset += 4), n;
}
// node_modules/@loaders.gl/gis/dist/lib/geometry-converters/wkb/convert-wkb-to-binary-geometry.js
function x(e) {
	let t = new DataView(e), n = b(t), { geometryType: r, dimensions: i, littleEndian: a } = n, o = n.byteOffset;
	switch (r) {
		case d.Point: return S(t, o, i, a).geometry;
		case d.LineString: return C(t, o, i, a).geometry;
		case d.Polygon: return T(t, o, i, a).geometry;
		case d.MultiPoint:
			let e = E(t, o, i, a);
			return e.type = "Point", e;
		case d.MultiLineString:
			let n = D(t, o, i, a);
			return n.type = "LineString", n;
		case d.MultiPolygon:
			let s = O(t, o, i, a);
			return s.type = "Polygon", s;
		default: throw Error(`WKB: Unsupported geometry type: ${r}`);
	}
}
function S(e, t, n, r) {
	let i = new Float64Array(n);
	for (let a = 0; a < n; a++) i[a] = e.getFloat64(t, r), t += 8;
	return {
		geometry: {
			type: "Point",
			positions: {
				value: i,
				size: n
			}
		},
		offset: t
	};
}
function C(e, t, n, r) {
	let i = e.getUint32(t, r);
	t += 4;
	let a = new Float64Array(i * n);
	for (let o = 0; o < i * n; o++) a[o] = e.getFloat64(t, r), t += 8;
	let o = [0];
	return i > 0 && o.push(i), {
		geometry: {
			type: "LineString",
			positions: {
				value: a,
				size: n
			},
			pathIndices: {
				value: new Uint32Array(o),
				size: 1
			}
		},
		offset: t
	};
}
var w = (e) => (t) => e += t;
function T(e, t, n, r) {
	let i = e.getUint32(t, r);
	t += 4;
	let a = [];
	for (let o = 0; o < i; o++) {
		let i = C(e, t, n, r), { positions: o } = i.geometry;
		t = i.offset, a.push(o.value);
	}
	let s = new Float64Array(o(a).buffer), c = [0];
	s.length > 0 && c.push(s.length / n);
	let l = a.map((e) => e.length / n).map(w(0));
	return l.unshift(0), {
		geometry: {
			type: "Polygon",
			positions: {
				value: s,
				size: n
			},
			polygonIndices: {
				value: new Uint32Array(c),
				size: 1
			},
			primitivePolygonIndices: {
				value: new Uint32Array(l),
				size: 1
			}
		},
		offset: t
	};
}
function E(e, t, n, r) {
	let i = e.getUint32(t, r);
	t += 4;
	let a = [];
	for (let r = 0; r < i; r++) {
		let r = e.getUint8(t) === 1;
		if (t++, e.getUint32(t, r) % 1e3 != 1) throw Error("WKB: Inner geometries of MultiPoint not of type Point");
		t += 4;
		let i = S(e, t, n, r);
		t = i.offset, a.push(i.geometry);
	}
	return s(a, n);
}
function D(e, t, n, r) {
	let i = e.getUint32(t, r);
	t += 4;
	let a = [];
	for (let r = 0; r < i; r++) {
		let r = e.getUint8(t) === 1;
		if (t++, e.getUint32(t, r) % 1e3 != 2) throw Error("WKB: Inner geometries of MultiLineString not of type LineString");
		t += 4;
		let i = C(e, t, n, r);
		t = i.offset, a.push(i.geometry);
	}
	return c(a, n);
}
function O(e, t, n, r) {
	let i = e.getUint32(t, r);
	t += 4;
	let a = [];
	for (let r = 0; r < i; r++) {
		let r = e.getUint8(t) === 1;
		if (t++, e.getUint32(t, r) % 1e3 != 3) throw Error("WKB: Inner geometries of MultiPolygon not of type Polygon");
		t += 4;
		let i = T(e, t, n, r);
		t = i.offset, a.push(i.geometry);
	}
	return l(a, n);
}
// node_modules/@loaders.gl/gis/dist/lib/geometry-converters/wkb/convert-wkb-to-geometry.js
function k(e) {
	return t(x(e));
}
// src/core/map/vendor/loaders-geopackage/parse-geopackage.ts
var A = {
	0: 0,
	1: 32,
	2: 48,
	3: 48,
	4: 64,
	5: 0,
	6: 0,
	7: 0
}, j = {
	BOOLEAN: "bool",
	TINYINT: "int8",
	SMALLINT: "int16",
	MEDIUMINT: "int32",
	INT: "int32",
	INTEGER: "int32",
	FLOAT: "float32",
	DOUBLE: "float64",
	REAL: "float64",
	TEXT: "utf8",
	BLOB: "binary",
	DATE: "utf8",
	DATETIME: "utf8",
	GEOMETRY: "binary",
	POINT: "binary",
	LINESTRING: "binary",
	POLYGON: "binary",
	MULTIPOINT: "binary",
	MULTILINESTRING: "binary",
	MULTIPOLYGON: "binary",
	GEOMETRYCOLLECTION: "binary"
};
async function M(t, n) {
	let r = "WGS84", i = await e(new Uint8Array(t)), a = N(i), o = F(i), s = a.find((e) => e.table_name === n?.geopackage?.table), c = s ? s.table_name : a[0].table_name, l = n?.geopackage?.shape;
	switch (l) {
		case "geojson-table": return P(i, c, o, {
			reproject: !1,
			_targetCrs: r
		});
		case "tables":
			let e = {
				shape: "tables",
				tables: []
			};
			for (let t of a) {
				let { table_name: n } = t;
				e.tables.push({
					name: n,
					table: P(i, n, o, {
						reproject: !1,
						_targetCrs: r
					})
				});
			}
			return e;
		default: throw Error(l);
	}
}
function N(e) {
	let t = e.prepare("SELECT * FROM gpkg_contents WHERE data_type='features';"), n = [];
	for (; t.step();) {
		let e = t.getAsObject();
		n.push(e);
	}
	return n;
}
function P(e, t, n, { reproject: r, _targetCrs: i, where: a }) {
	let o = V(e, t), s = B(e, t), c = L(e, t), { columns: l, values: u } = e.exec(`SELECT * FROM \`${t}\`${a ? ` WHERE ${a}` : ""};`)[0] ?? {
		columns: [],
		values: []
	}, d = [];
	for (let e of u) {
		let t = I(l, e, s, o, c);
		d.push(t);
	}
	let f = H(e, t), p = n[s.srs_id];
	return p && (f.metadata = {
		...f.metadata,
		crs: String(p)
	}), {
		shape: "geojson-table",
		schema: f,
		type: "FeatureCollection",
		features: d
	};
}
function F(e) {
	let t = e.prepare("SELECT * FROM gpkg_spatial_ref_sys;"), n = {};
	for (; t.step();) {
		let { srs_id: e, definition: r } = t.getAsObject();
		n[e] = r;
	}
	return n;
}
function I(e, t, n, r, i) {
	let a = e.indexOf(i), o = t[a], s = e.indexOf(n.column_name), c = R(t[s].buffer), l = {};
	for (let n = 0; n < e.length; n++) {
		if (n === a || n === s) continue;
		let r = e[n];
		l[r] = t[n];
	}
	return {
		id: o,
		type: "Feature",
		geometry: c,
		properties: l
	};
}
function L(e, t) {
	let n = e.prepare(`PRAGMA table_info(\`${t}\`)`);
	for (; n.step();) {
		let { name: e, pk: t } = n.getAsObject();
		if (t) return e;
	}
	return null;
}
function R(e) {
	let { envelopeLength: t, emptyGeometry: n } = z(new DataView(e).getUint8(3));
	if (n) return null;
	let r = 8 + t;
	return k(e.slice(r));
}
function z(e) {
	let t = A[(e & 14) / 2];
	return {
		littleEndian: !!(e & 1),
		envelopeLength: t,
		emptyGeometry: !!(e & 16),
		extendedGeometryType: !!(e & 32)
	};
}
function B(e, t) {
	let n = e.prepare("SELECT * FROM gpkg_geometry_columns WHERE table_name=:tableName;");
	return n.bind({ ":tableName": t }), n.step(), n.getAsObject();
}
function V(e, t) {
	let n;
	try {
		n = e.prepare("SELECT * FROM gpkg_data_columns WHERE table_name=:tableName;");
	} catch (e) {
		if (e.message.includes("no such table")) return null;
		throw e;
	}
	n.bind({ ":tableName": t });
	let r = {};
	for (; n.step();) {
		let { column_name: e, name: t } = n.getAsObject();
		r[e] = t || e;
	}
	return r;
}
function H(e, t) {
	let n = e.prepare(`PRAGMA table_info(\`${t}\`)`), r = [];
	for (; n.step();) {
		let { name: e, type: t, notnull: i } = n.getAsObject(), a = {
			name: e,
			type: j[t],
			nullable: !i
		};
		r.push(a);
	}
	return {
		fields: r,
		metadata: {}
	};
}
async function U(t, n) {
	let r = await e(new Uint8Array(t));
	try {
		let e = new Set(N(r).map((e) => e.table_name)), t = F(r);
		return n.map((n) => e.has(n.table) ? P(r, n.table, t, {
			reproject: !1,
			_targetCrs: "WGS84",
			where: n.where
		}) : null);
	} finally {
		r.close();
	}
}
export { M as parseGeoPackage, U as readGeoPackageLayers };
