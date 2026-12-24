import { n as e } from "./rolldown-runtime-QGRDbDUS.js";
import { i as t } from "./registry-DosWLc5R.js";
// src/core/map/content/drawing.ts
var n = /* @__PURE__ */ new Set([
	"image/png",
	"image/jpeg",
	"image/gif",
	"image/webp",
	"image/svg+xml"
]), r = [
	{
		id: "level-image",
		label: "楼层底图图片（浏览器显示）",
		what: "picture",
		levelBackground: !0,
		draws: (e) => n.has(e.kind)
	},
	{
		id: "raster-gdal",
		label: "地理栅格（GDAL 按视野取块）",
		what: "picture",
		draws: (e) => e.kind === "raster"
	},
	{
		id: "tile-layers",
		label: "栅格瓦片（按级别取块）",
		what: "picture",
		draws: (e) => {
			let t = e.detail.header;
			return typeof t?.tileType == "number" && t.tileType >= 2 && t.tileType <= 5 || !!e.detail.service && typeof e.detail.service == "object";
		}
	},
	{
		id: "video-element",
		label: "视频底图（浏览器视频元素）",
		what: "picture",
		draws: (e) => e.key === "video" && /^video\//.test(e.kind)
	},
	{
		id: "vector",
		label: "点线面要素（Leaflet 矢量）",
		what: "thing",
		draws: (e, t) => t === !0
	}
];
function i(e, t = null) {
	return r.find((n) => n.what === e.what && n.draws(e, t)) ?? null;
}
// src/core/map/content/skip-reasons.ts
var a = [
	{
		test: /(^|\/)(\.ds_store|thumbs\.db|desktop\.ini|\._[^/]*)$|(^|\/)__macosx\//i,
		reason: "系统文件"
	},
	{
		test: /(^|\/)(readme|license|licence|copying|changelog|notice)[^/]*$/i,
		reason: "说明文档"
	},
	{
		test: /\.(md|markdown|txt|rtf|docx?|odt|html?|url|lnk)$/i,
		reason: "说明文档"
	}
];
function o(e) {
	return a.find((t) => t.test.test(e))?.reason ?? "不认识的格式，不是地图资料";
}
// src/core/map/content/home.ts
var s = /* @__PURE__ */ e({
	declaredGeometry: () => c,
	georefFromGdal: () => m,
	homeOf: () => d,
	imagesOf: () => h,
	locatedOf: () => l,
	sourceCan: () => f,
	svgSize: () => p
});
function c(e) {
	return Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields.length > 0 : e.kind !== "attributes" && null;
}
var l = (e) => e.detail.placed === !0 || c(e), u = {
	structure: "tree",
	picture: "canvas",
	article: "note",
	foreign: "outside"
};
function d(e, t = l(e)) {
	return e.count === 0 ? null : e.what === "thing" ? t === !1 ? "table" : "feature" : u[e.what];
}
function f(e, n) {
	let r = t(n.reader);
	if (!r.detect && !r.serves) return { none: {
		as: "skipped",
		reason: o(n.entry)
	} };
	let a = e.states.find((e) => e.id === n.id), s = e.loaded[n.id];
	if (!a?.read.ok || !s) return { none: {
		as: "failed",
		reason: a?.read.ok === !1 ? a.read.reason : "没有读出内容"
	} };
	let c = s.items, l = (e = "和地图无关，或者现在还画不了（现在只支持二维）") => ({ none: {
		as: "outside",
		reason: e
	} });
	if (r.relate === "document") return { scene: !0 };
	if (r.relate === "scenes") {
		let t = !!e.vtt[n.id]?.scenes.length, r = c.some((e) => e.what === "article");
		return t || r ? {
			...t ? { scene: !0 } : {},
			...r ? { article: !0 } : {}
		} : l();
	}
	let u = c.some((e) => e.what === "thing" || e.what === "structure") ? { data: !0 } : {};
	if (r.relate === "records") return c.length ? {
		...u,
		records: !0
	} : l("里面没有能用的列表");
	if (r.baseAs && c.some((e) => e.what === "picture")) return {
		base: r.baseAs,
		...u,
		...r.baseAs === "video" ? { media: !0 } : {}
	};
	let d = c.filter((e) => e.what === "picture"), f = d.find((e) => e.kind === "raster" && i(e));
	if (f) {
		let e = f.detail;
		if (e.size?.[0] && e.size[1]) return {
			base: "raster",
			...u,
			...m(e.geoTransform, e.coordinateSystem?.wkt) || n.deps.length ? {} : { media: !0 }
		};
	}
	let h = d.find((e) => i(e)?.levelBackground);
	if (h) {
		let e = h.detail, t = h.kind === "image/svg+xml" ? p(e.attrs) : null, r = e.width ?? t?.width ?? e.gdal?.size?.[0], i = e.height ?? t?.height ?? e.gdal?.size?.[1];
		if (!r || !i) return {
			media: !0,
			...l("读不出这张图的尺寸")
		};
		let a = n.files.find((e) => e.path === n.entry), o = m(e.gdal?.geoTransform, e.gdal?.coordinateSystem?.wkt);
		return {
			...u,
			image: {
				kind: "image",
				name: n.name,
				width: r,
				height: i,
				src: a.asset,
				bytes: a.size,
				type: a.mime,
				...o ? { georef: o } : {}
			},
			...o || n.deps.length ? {} : { media: !0 }
		};
	}
	return u.data ? u : {
		...c.every((e) => e.what === "picture" || e.what === "foreign") ? { media: !0 } : {},
		...l()
	};
}
function p(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => {
		let t = typeof e == "string" ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(e) : null, n = t ? Number(t[1]) : typeof e == "number" ? e : NaN;
		return Number.isFinite(n) && n > 0 ? n : void 0;
	}, r = typeof t.viewBox == "string" ? t.viewBox.trim().split(/[\s,]+/).map(Number) : [], i = r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0, a = n(t.width) ?? (i ? r[2] : void 0), o = n(t.height) ?? (i ? r[3] : void 0);
	return a && o ? {
		width: a,
		height: o
	} : null;
}
function m(e, t) {
	if (!Array.isArray(e) || e.length !== 6 || !e.every((e) => typeof e == "number" && Number.isFinite(e))) return;
	let [n, r, i, a, o, s] = e;
	if (r !== 1 || i !== 0 || n !== 0 || o !== 0 || s !== 1 || a !== 0) return {
		kind: "affine",
		a: r,
		b: i,
		c: n,
		d: o,
		e: s,
		f: a,
		source: "gdal",
		...t ? { crs: t } : {}
	};
}
function h(e) {
	return e.docs.filter((e) => !e.parent).flatMap((t) => {
		let n = f(e, t).image;
		return n ? [{
			source: t.id,
			name: t.name.replace(/\.[^.]+$/, ""),
			entry: t.entry,
			image: n
		}] : [];
	}).sort((e, t) => e.entry.localeCompare(t.entry, void 0, {
		numeric: !0,
		sensitivity: "base"
	})).map(({ source: e, name: t, image: n }) => ({
		source: e,
		name: t,
		image: n
	}));
}
export { h as a, s as i, m as n, f as o, d as r, i as s, c as t };
