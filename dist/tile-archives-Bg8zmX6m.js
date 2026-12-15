import { t as e } from "./mercator-DSQAUGJj.js";
// src/core/map/tile-archives.ts
var t = {
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	webp: "image/webp",
	avif: "image/avif"
};
function n(t, n, r, i) {
	let a;
	if (r) {
		let t = e(r[0], r[3]), n = e(r[2], r[1]);
		a = {
			minX: t.wx,
			maxX: n.wx,
			minY: t.wy,
			maxY: n.wy
		};
	} else {
		let e = i.map((e) => e.split("/").map(Number)).filter(([e]) => e === t), n = 2 ** t;
		a = {
			minX: Math.min(...e.map((e) => e[2])) / n,
			maxX: (Math.max(...e.map((e) => e[2])) + 1) / n,
			minY: Math.min(...e.map((e) => e[1])) / n,
			maxY: (Math.max(...e.map((e) => e[1])) + 1) / n
		};
	}
	let o = 2 ** t;
	return {
		template: "",
		minZoom: t,
		maxZoom: n,
		xMin: Math.floor(a.minX * o),
		yMin: Math.floor(a.minY * o),
		count: 1,
		projection: "webmercator",
		worldBounds: a,
		coverageMinZoom: t,
		coverageMaxZoom: n,
		expectedCount: i.length
	};
}
async function r(e) {
	let { openSqlite: r } = await import("./sqlite-CvghluWy.js"), i = await r(new Uint8Array(await e.arrayBuffer()));
	try {
		let r = {};
		for (let [e, t] of i.exec("SELECT name, value FROM metadata")[0]?.values ?? []) r[String(e)] = t;
		let a = String(r.format ?? "png").toLowerCase();
		if (a === "pbf" || a === "mvt") throw Error("这是矢量瓦片（pbf），底图只能用图片瓦片");
		let o = t[a];
		if (!o) throw Error(`瓦片格式 ${a} 认不出`);
		let s = {}, c = i.prepare("SELECT zoom_level, tile_column, tile_row, tile_data FROM tiles"), l = Infinity, u = -Infinity;
		for (; c.step();) {
			let [e, t, n, r] = c.get(), i = 2 ** e - 1 - n;
			s[`${e}/${i}/${t}`] = new Blob([r], { type: o }), l = Math.min(l, e), u = Math.max(u, e);
		}
		c.free();
		let d = Object.keys(s);
		if (!d.length) throw Error("包里没有瓦片");
		let f = typeof r.bounds == "string" ? r.bounds.split(",").map(Number) : null, p = f && f.length === 4 && f.every(Number.isFinite) ? f : null;
		return {
			name: String(r.name ?? e.name.replace(/\.[^.]+$/, "")),
			tiles: n(l, u, p, d),
			files: s,
			metadata: r
		};
	} finally {
		i.close();
	}
}
async function i(e) {
	let { PMTiles: r, FileSource: i, TileType: a, tileIdToZxy: o } = await import("./esm-BUv-TdQy.js"), s = new i(e), c = new r(s), l = await c.getHeader(), u = {
		[a.Png]: "png",
		[a.Jpeg]: "jpg",
		[a.Webp]: "webp",
		[a.Avif]: "avif"
	}[l.tileType];
	if (!u) throw Error(l.tileType === a.Mvt || l.tileType === a.Mlt ? "这是矢量瓦片，底图只能用图片瓦片" : "瓦片格式认不出");
	let d = [], f = async (e, t, n) => {
		let r = await c.cache.getDirectory(s, e, t, l);
		for (let e of r) if (e.runLength === 0) n < 3 && await f(l.leafDirectoryOffset + e.offset, e.length, n + 1);
		else for (let t = 0; t < e.runLength; t++) d.push(e.tileId + t);
	};
	await f(l.rootDirectoryOffset, l.rootDirectoryLength, 0);
	let p = {};
	for (let e of d) {
		let [n, r, i] = o(e), a = await c.getZxy(n, r, i);
		a && (p[`${n}/${i}/${r}`] = new Blob([a.data], { type: t[u] }));
	}
	let m = Object.keys(p);
	if (!m.length) throw Error("包里没有瓦片");
	let h = await c.getMetadata().then((e) => e, (e) => ({ error: `元数据读不出：${e instanceof Error ? e.message : String(e)}` })), g = l.minLon < l.maxLon && l.minLat < l.maxLat;
	return {
		name: String(h.name ?? e.name.replace(/\.[^.]+$/, "")),
		tiles: n(l.minZoom, l.maxZoom, g ? [
			l.minLon,
			l.minLat,
			l.maxLon,
			l.maxLat
		] : null, m),
		files: p,
		metadata: h
	};
}
export { r as readMbtiles, i as readPmtiles };
