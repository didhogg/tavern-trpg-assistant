import { R as e, l as t, r as n, z as r } from "./__vite-browser-external-Djg7L3Lf.js";
import { _t as i, ct as a, dt as o, ft as s, gt as c, lt as l, mt as u, nt as d, pt as f, yt as p, z as m } from "./tokens-DEIKY9eI.js";
// src/core/errors.ts
var h = class extends Error {
	code;
	details;
	constructor(e, t, n) {
		super(t), this.name = "TrpgError", this.code = e, this.details = n;
	}
};
function g(e) {
	return e?.name === "QuotaExceededError";
}
var _ = "存储空间不足：可以清空最近删除的存档", v = {
	IMAGE: {
		apng: "image/apng",
		avif: "image/avif",
		bmp: "image/bmp",
		gif: "image/gif",
		jpeg: "image/jpeg",
		jpg: "image/jpeg",
		png: "image/png",
		svg: "image/svg+xml",
		tiff: "image/tiff",
		webp: "image/webp"
	},
	VIDEO: {
		m4v: "video/mp4",
		mp4: "video/mp4",
		ogv: "video/ogg",
		webm: "video/webm"
	},
	AUDIO: {
		aac: "audio/aac",
		flac: "audio/flac",
		m4a: "audio/mp4",
		mid: "audio/midi",
		mp3: "audio/mpeg",
		ogg: "audio/ogg",
		opus: "audio/opus",
		wav: "audio/wav",
		webm: "audio/webm"
	},
	TEXT: {
		csv: "text/csv",
		json: "application/json",
		md: "text/markdown",
		pdf: "application/pdf",
		tsv: "text/tab-separated-values",
		txt: "text/plain",
		xml: "application/xml",
		yml: "application/yaml",
		yaml: "application/yaml"
	},
	FONT: {
		otf: "font/otf",
		ttf: "font/ttf",
		woff: "font/woff",
		woff2: "font/woff2"
	},
	GRAPHICS: {
		fbx: "application/octet-stream",
		glb: "model/gltf-binary",
		gltf: "model/gltf+json",
		mtl: "model/mtl",
		obj: "model/obj",
		stl: "model/stl",
		usdz: "model/vnd.usdz+zip"
	}
}, y = 1048576, b = [
	{
		id: "image",
		label: "图片",
		foundry: ["IMAGE"],
		preview: "image",
		autoPreviewLimit: 12 * y
	},
	{
		id: "animated",
		label: "动图",
		foundry: [],
		preview: "image",
		autoPreviewLimit: 6 * y
	},
	{
		id: "video",
		label: "视频",
		foundry: ["VIDEO"],
		preview: "video",
		autoPreviewLimit: 24 * y
	},
	{
		id: "audio",
		label: "音频",
		foundry: ["AUDIO"],
		preview: "audio",
		autoPreviewLimit: 0
	},
	{
		id: "document",
		label: "文档",
		foundry: ["TEXT"],
		preview: "text",
		autoPreviewLimit: 1 * y
	},
	{
		id: "model3d",
		label: "3D",
		foundry: ["GRAPHICS"],
		preview: "icon",
		autoPreviewLimit: 0
	},
	{
		id: "unknown",
		label: "未知格式",
		foundry: [],
		preview: "icon",
		autoPreviewLimit: 0
	}
], x = (e) => b.find((t) => t.id === e) ?? b[b.length - 1];
function ee(e) {
	let t = e.toLowerCase().replace(/^\./, "");
	for (let e of b) for (let n of e.foundry) {
		let r = v[n][t];
		if (r) return {
			format: e.id,
			mime: r
		};
	}
	return null;
}
function S(e) {
	let t = e.toLowerCase(), n = [];
	for (let e of Object.keys(v)) for (let [r, i] of Object.entries(v[e])) i === t && !n.includes(r) && n.push(r);
	return n.length ? n.includes("jpg") ? "jpg" : n.find((e) => e !== "m4v" && e !== "mid") ?? n[0] : null;
}
// src/core/assets/registry/sniff.ts
var C = (e, t, n) => String.fromCharCode(...e.subarray(t, Math.min(n, e.length))), w = (e, t) => e[t] ?? -1, T = [
	{
		mime: "image/png",
		test: (e) => w(e, 0) === 137 && C(e, 1, 4) === "PNG",
		format: (e) => E(e, "acTL") ? "animated" : "image"
	},
	{
		mime: "image/jpeg",
		test: (e) => w(e, 0) === 255 && w(e, 1) === 216 && w(e, 2) === 255
	},
	{
		mime: "image/gif",
		test: (e) => /^GIF8[79]a$/.test(C(e, 0, 6)),
		format: (e) => D(e) > 1 ? "animated" : "image"
	},
	{
		mime: "image/webp",
		test: (e) => C(e, 0, 4) === "RIFF" && C(e, 8, 12) === "WEBP",
		format: (e) => C(e, 12, 16) === "VP8X" && w(e, 20) & 2 ? "animated" : "image"
	},
	{
		mime: "image/avif",
		test: (e) => C(e, 4, 8) === "ftyp" && /^avi[fs]/.test(C(e, 8, 12))
	},
	{
		mime: "image/bmp",
		test: (e) => C(e, 0, 2) === "BM" && e.length > 14
	},
	{
		mime: "image/tiff",
		test: (e) => ["II*\0", "MM\0*"].includes(C(e, 0, 4))
	},
	{
		mime: "video/mp4",
		test: (e) => C(e, 4, 8) === "ftyp" && !/^avi[fs]/.test(C(e, 8, 12))
	},
	{
		mime: "video/webm",
		test: (e) => w(e, 0) === 26 && w(e, 1) === 69 && w(e, 2) === 223 && w(e, 3) === 163
	},
	{
		mime: "audio/ogg",
		test: (e) => C(e, 0, 4) === "OggS"
	},
	{
		mime: "audio/flac",
		test: (e) => C(e, 0, 4) === "fLaC"
	},
	{
		mime: "audio/wav",
		test: (e) => C(e, 0, 4) === "RIFF" && C(e, 8, 12) === "WAVE"
	},
	{
		mime: "audio/mpeg",
		test: (e) => C(e, 0, 3) === "ID3" || w(e, 0) === 255 && (w(e, 1) & 224) == 224
	},
	{
		mime: "application/pdf",
		test: (e) => C(e, 0, 5) === "%PDF-"
	},
	{
		mime: "model/gltf-binary",
		test: (e) => C(e, 0, 4) === "glTF"
	}
], te = (e) => e.startsWith("image/") ? "image" : e.startsWith("video/") ? "video" : e.startsWith("audio/") ? "audio" : e === "application/pdf" ? "document" : e.startsWith("model/") ? "model3d" : "unknown";
function E(e, t) {
	for (let n = 8; n + 8 <= e.length;) {
		let r = (w(e, n) << 24 | w(e, n + 1) << 16 | w(e, n + 2) << 8 | w(e, n + 3)) >>> 0, i = C(e, n + 4, n + 8);
		if (i === t) return !0;
		if (i === "IDAT" || i === "IEND") return !1;
		n += 12 + r;
	}
	return !1;
}
function D(e) {
	let t = 0;
	for (let n = 13; n + 1 < e.length; n++) if (e[n] === 33 && e[n + 1] === 249 && (t++, t > 1)) return t;
	return t;
}
var O = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i, k = (e) => new TextDecoder("utf-8", { fatal: !1 }).decode(e.subarray(0, Math.min(e.length, 262144)));
function A(e) {
	if (/<(?:style|script|image|foreignObject|linearGradient|radialGradient|pattern|filter|mask)\b|url\(/i.test(e)) return !1;
	let t = /<svg\b([^>]*)>/i.exec(e)?.[1] ?? "", n = (e, t) => {
		let n = RegExp(`(?:^|\\s)${t}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(e);
		if (n) return (n[1] ?? n[2] ?? "").trim();
		let r = /(?:^|\s)style\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(e), i = r ? r[1] ?? r[2] ?? "" : "";
		return RegExp(`(?:^|;)\\s*${t}\\s*:\\s*([^;]+)`, "i").exec(i)?.[1]?.trim();
	}, r = (e) => e.toLowerCase().replace(/\s+/g, ""), i = n(t, "fill"), a = n(t, "stroke"), o = /* @__PURE__ */ new Set(), s = e.match(/<(?:path|circle|rect|ellipse|polygon|polyline|line|text|use)\b[^>]*>/gi) ?? [];
	if (!s.length) return !1;
	for (let e of s) {
		let t = e.replace(/^<\w+/, ""), s = n(t, "fill") ?? i ?? "black", c = n(t, "stroke") ?? a;
		/^(none|transparent)$/i.test(s) || o.add(r(s)), c && !/^(none|transparent)$/i.test(c) && o.add(r(c));
	}
	return o.size === 1;
}
function j(e, t = {}) {
	let n = /\.([a-z0-9]+)$/i.exec(t.name ?? "")?.[1]?.toLowerCase(), r = n ? ee(n) : null, i = T.find((t) => t.test(e)), a, o, s = "content";
	if (i) a = i.mime, t.mime?.startsWith("audio/") && (a === "video/webm" || a === "audio/ogg") && (a = t.mime), o = i.format ? i.format(e) : te(a);
	else if (O.test(k(e))) a = "image/svg+xml", o = "image";
	else if (r) a = r.mime, o = r.format, s = "extension";
	else return {
		format: "unknown",
		mime: t.mime || "application/octet-stream",
		ext: n ?? "bin",
		trusted: "none",
		mismatch: !1
	};
	let c = S(a) ?? n ?? "bin", l = r?.mime;
	return {
		format: o,
		mime: a,
		ext: c,
		trusted: s,
		mismatch: s === "content" && !!l && l !== a && (l !== "video/webm" || a !== "audio/webm"),
		...a === "image/svg+xml" ? { monochrome: A(k(e)) } : {}
	};
}
var ne = [
	{
		mime: "image/png",
		test: (e) => e.length >= 8 && e[0] === 137 && e[1] === 80 && e[2] === 78 && e[3] === 71
	},
	{
		mime: "image/jpeg",
		test: (e) => e.length >= 3 && e[0] === 255 && e[1] === 216 && e[2] === 255
	},
	{
		mime: "image/gif",
		test: (e) => e.length >= 6 && String.fromCharCode(...e.slice(0, 6)).match(/^GIF8[79]a$/) !== null
	},
	{
		mime: "image/webp",
		test: (e) => e.length >= 12 && String.fromCharCode(...e.slice(0, 4)) === "RIFF" && String.fromCharCode(...e.slice(8, 12)) === "WEBP"
	}
];
function M(e) {
	return ne.find((t) => t.test(e))?.mime;
}
function N(e, t) {
	let n = M(t);
	if (n) {
		if (t.length > 10485760) throw new h("E_BAD_CONTENT", `文件内容损坏：图片「${e}」过大`);
		return n;
	}
	let r = j(t);
	if (r.trusted !== "content") throw new h("E_BAD_CONTENT", `文件内容损坏：图片「${e}」不合法`);
	if (t.length > 67108864) throw new h("E_BAD_CONTENT", `文件内容损坏：素材「${e}」过大`);
	return r.mime;
}
function re(e) {
	let t = j(e);
	return t.trusted === "content" ? t.mime : "application/octet-stream";
}
(/* @__PURE__ */ e(((e, t, n) => {
	(function(n, r) {
		typeof e == "object" && t !== void 0 ? t.exports = r() : typeof define == "function" && define.amd ? define(r) : (n = typeof globalThis < "u" ? globalThis : n || self).initGdalJs = r();
	})(n, function() {
		function e(e, t) {
			var n, r = Object.keys(e);
			return Object.getOwnPropertySymbols && (n = Object.getOwnPropertySymbols(e), t && (n = n.filter(function(t) {
				return Object.getOwnPropertyDescriptor(e, t).enumerable;
			})), r.push.apply(r, n)), r;
		}
		function t(t) {
			for (var n = 1; n < arguments.length; n++) {
				var r = arguments[n] == null ? {} : arguments[n];
				n % 2 ? e(Object(r), !0).forEach(function(e) {
					var n = t, i = r[e = e];
					(e = c(e)) in n ? Object.defineProperty(n, e, {
						value: i,
						enumerable: !0,
						configurable: !0,
						writable: !0
					}) : n[e] = i;
				}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(t, Object.getOwnPropertyDescriptors(r)) : e(Object(r)).forEach(function(e) {
					Object.defineProperty(t, e, Object.getOwnPropertyDescriptor(r, e));
				});
			}
			return t;
		}
		function n(e) {
			return (n = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
				return typeof e;
			} : function(e) {
				return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
			})(e);
		}
		function r(e, t) {
			for (var n = 0; n < t.length; n++) {
				var r = t[n];
				r.enumerable = r.enumerable || !1, r.configurable = !0, "value" in r && (r.writable = !0), Object.defineProperty(e, c(r.key), r);
			}
		}
		function i(e, t) {
			return function(e) {
				if (Array.isArray(e)) return e;
			}(e) || function(e, t) {
				var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
				if (n != null) {
					var r, i, a, o, s = [], c = !0, l = !1;
					try {
						if (a = (n = n.call(e)).next, t === 0) {
							if (Object(n) !== n) return;
							c = !1;
						} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
					} catch (e) {
						l = !0, i = e;
					} finally {
						try {
							if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
						} finally {
							if (l) throw i;
						}
					}
					return s;
				}
			}(e, t) || o(e, t) || function() {
				throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
			}();
		}
		function a(e) {
			return function(e) {
				if (Array.isArray(e)) return s(e);
			}(e) || function(e) {
				if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
			}(e) || o(e) || function() {
				throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
			}();
		}
		function o(e, t) {
			var n;
			if (e) return typeof e == "string" ? s(e, t) : (n = (n = Object.prototype.toString.call(e).slice(8, -1)) === "Object" && e.constructor ? e.constructor.name : n) === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? s(e, t) : void 0;
		}
		function s(e, t) {
			(t == null || t > e.length) && (t = e.length);
			for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
			return r;
		}
		function c(e) {
			return e = function(e, t) {
				if (typeof e != "object" || !e) return e;
				var n = e[Symbol.toPrimitive];
				if (n === void 0) return String(e);
				if (typeof (n = n.call(e, t)) != "object") return n;
				throw TypeError("@@toPrimitive must return a primitive value.");
			}(e, "string"), typeof e == "symbol" ? e : String(e);
		}
		function l(e) {
			return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
		}
		function u(e) {
			var t, n;
			return e.__esModule ? e : (typeof (t = e.default) == "function" ? (n = function e() {
				return this instanceof e ? Reflect.construct(t, arguments, this.constructor) : t.apply(this, arguments);
			}).prototype = t.prototype : n = {}, Object.defineProperty(n, "__esModule", { value: !0 }), Object.keys(e).forEach(function(t) {
				var r = Object.getOwnPropertyDescriptor(e, t);
				Object.defineProperty(n, t, r.get ? r : {
					enumerable: !0,
					get: function() {
						return e[t];
					}
				});
			}), n);
		}
		var d, f = u(Object.freeze({
			__proto__: null,
			default: {}
		})), p = Object.prototype.toString.call(typeof process < "u" ? process : 0) === "[object process]", m = { exports: {} }, h = u(Object.freeze({
			__proto__: null,
			default: {}
		})), g = u(Object.freeze({
			__proto__: null,
			default: {}
		})), _ = m;
		function v() {
			var e, t, r, i, a, o, s, c, l, u, p = 0 < arguments.length && arguments[0] !== void 0 ? arguments[0] : {}, m = p;
			function _() {
				function e(e, t) {
					if (!e) throw t + (/* @__PURE__ */ Error()).stack;
				}
				function t(e, t, n) {
					this.start = e, this.end = t, this.audio = n;
				}
				m.FS_createPath("/", "usr", !0, !0), m.FS_createPath("/usr", "share", !0, !0), m.FS_createPath("/usr/share", "gdal", !0, !0), m.FS_createPath("/usr/share", "proj", !0, !0), t.prototype = {
					requests: {},
					open: function(e, t) {
						this.name = t, this.requests[t] = this, m.addRunDependency(`fp ${this.name}`);
					},
					send: function() {},
					onload: function() {
						var e = this.byteArray.subarray(this.start, this.end);
						this.finish(e);
					},
					finish: function(e) {
						m.FS_createDataFile(this.name, null, e, !0, !0, !0), m.removeRunDependency(`fp ${this.name}`), this.requests[this.name] = null;
					}
				};
				for (var n = r.files, i = 0; i < n.length; ++i) new t(n[i].start, n[i].end, n[i].audio || 0).open("GET", n[i].filename);
				function a(n) {
					e(n, "Loading data file failed."), e(n.constructor.name === ArrayBuffer.name, "bad input to processPackageData");
					for (var n = new Uint8Array(n), i = (t.prototype.byteArray = n, r.files), a = 0; a < i.length; ++a) t.prototype.requests[i[a].filename].onload();
					m.removeRunDependency("datafile_/home/bugra/Documents/MiniProject/gdal3.js/build/package/gdal3WebAssembly.data");
				}
				m.addRunDependency("datafile_/home/bugra/Documents/MiniProject/gdal3.js/build/package/gdal3WebAssembly.data"), m.preloadResults ||= {}, m.preloadResults["/home/bugra/Documents/MiniProject/gdal3.js/build/package/gdal3WebAssembly.data"] = { fromCache: !1 }, u ? (a(u), u = null) : l = a;
			}
			m.ready = new Promise(function(n, r) {
				e = n, t = r;
			}), m.expectedDataFileDownloads ||= 0, m.expectedDataFileDownloads++, m.ENVIRONMENT_IS_PTHREAD || m.$ww || (r = {
				files: [
					{
						filename: "/usr/share/gdal/GDALLogoBW.svg",
						start: 0,
						end: 13022
					},
					{
						filename: "/usr/share/gdal/GDALLogoColor.svg",
						start: 13022,
						end: 25327
					},
					{
						filename: "/usr/share/gdal/GDALLogoGS.svg",
						start: 25327,
						end: 37632
					},
					{
						filename: "/usr/share/gdal/LICENSE.TXT",
						start: 37632,
						end: 59473
					},
					{
						filename: "/usr/share/gdal/bag_template.xml",
						start: 59473,
						end: 68493
					},
					{
						filename: "/usr/share/gdal/cubewerx_extra.wkt",
						start: 68493,
						end: 80470
					},
					{
						filename: "/usr/share/gdal/default.rsc",
						start: 80470,
						end: 544102
					},
					{
						filename: "/usr/share/gdal/ecw_cs.wkt",
						start: 544102,
						end: 908134
					},
					{
						filename: "/usr/share/gdal/eedaconf.json",
						start: 908134,
						end: 908545
					},
					{
						filename: "/usr/share/gdal/epsg.wkt",
						start: 908545,
						end: 908572
					},
					{
						filename: "/usr/share/gdal/esri_StatePlane_extra.wkt",
						start: 908572,
						end: 1241118
					},
					{
						filename: "/usr/share/gdal/gdalicon.png",
						start: 1241118,
						end: 1243139
					},
					{
						filename: "/usr/share/gdal/gdalinfo_output.schema.json",
						start: 1243139,
						end: 1251130
					},
					{
						filename: "/usr/share/gdal/gdalmdiminfo_output.schema.json",
						start: 1251130,
						end: 1257673
					},
					{
						filename: "/usr/share/gdal/gdalvrt.xsd",
						start: 1257673,
						end: 1291600
					},
					{
						filename: "/usr/share/gdal/gfs.xsd",
						start: 1291600,
						end: 1308069
					},
					{
						filename: "/usr/share/gdal/gml_registry.xml",
						start: 1308069,
						end: 1314712
					},
					{
						filename: "/usr/share/gdal/gml_registry.xsd",
						start: 1314712,
						end: 1321174
					},
					{
						filename: "/usr/share/gdal/gmlasconf.xml",
						start: 1321174,
						end: 1328606
					},
					{
						filename: "/usr/share/gdal/gmlasconf.xsd",
						start: 1328606,
						end: 1377260
					},
					{
						filename: "/usr/share/gdal/grib2_center.csv",
						start: 1377260,
						end: 1381431
					},
					{
						filename: "/usr/share/gdal/grib2_process.csv",
						start: 1381431,
						end: 1386357
					},
					{
						filename: "/usr/share/gdal/grib2_subcenter.csv",
						start: 1386357,
						end: 1388685
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_0.csv",
						start: 1388685,
						end: 1399048
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_1.csv",
						start: 1399048,
						end: 1415553
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_13.csv",
						start: 1415553,
						end: 1425149
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_14.csv",
						start: 1425149,
						end: 1434700
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_15.csv",
						start: 1434700,
						end: 1444546
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_16.csv",
						start: 1444546,
						end: 1454217
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_17.csv",
						start: 1454217,
						end: 1455140
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_18.csv",
						start: 1455140,
						end: 1465364
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_19.csv",
						start: 1465364,
						end: 1477238
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_190.csv",
						start: 1477238,
						end: 1486745
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_191.csv",
						start: 1486745,
						end: 1496365
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_2.csv",
						start: 1496365,
						end: 1507257
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_20.csv",
						start: 1507257,
						end: 1519548
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_21.csv",
						start: 1519548,
						end: 1529810
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_3.csv",
						start: 1529810,
						end: 1540368
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_4.csv",
						start: 1540368,
						end: 1550679
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_5.csv",
						start: 1550679,
						end: 1560505
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_6.csv",
						start: 1560505,
						end: 1572147
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_0_7.csv",
						start: 1572147,
						end: 1582639
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_0.csv",
						start: 1582639,
						end: 1594461
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_1.csv",
						start: 1594461,
						end: 1604086
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_191.csv",
						start: 1604086,
						end: 1613720
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_2.csv",
						start: 1613720,
						end: 1623832
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_3.csv",
						start: 1623832,
						end: 1633821
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_10_4.csv",
						start: 1633821,
						end: 1644637
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_1_0.csv",
						start: 1644637,
						end: 1654779
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_1_1.csv",
						start: 1654779,
						end: 1664434
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_1_2.csv",
						start: 1664434,
						end: 1674232
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_20_0.csv",
						start: 1674232,
						end: 1683875
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_20_1.csv",
						start: 1683875,
						end: 1693726
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_20_2.csv",
						start: 1693726,
						end: 1703232
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_2_0.csv",
						start: 1703232,
						end: 1715898
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_2_3.csv",
						start: 1715898,
						end: 1726532
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_2_4.csv",
						start: 1726532,
						end: 1737760
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_2_5.csv",
						start: 1737760,
						end: 1747273
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_2_6.csv",
						start: 1747273,
						end: 1756872
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_0.csv",
						start: 1756872,
						end: 1767823
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_1.csv",
						start: 1767823,
						end: 1778486
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_2.csv",
						start: 1778486,
						end: 1782319
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_3.csv",
						start: 1782319,
						end: 1783103
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_4.csv",
						start: 1783103,
						end: 1784154
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_5.csv",
						start: 1784154,
						end: 1785074
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_3_6.csv",
						start: 1785074,
						end: 1785893
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_0.csv",
						start: 1785893,
						end: 1795446
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_1.csv",
						start: 1795446,
						end: 1805132
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_10.csv",
						start: 1805132,
						end: 1814833
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_2.csv",
						start: 1814833,
						end: 1824493
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_3.csv",
						start: 1824493,
						end: 1834215
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_4.csv",
						start: 1834215,
						end: 1843905
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_5.csv",
						start: 1843905,
						end: 1853400
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_6.csv",
						start: 1853400,
						end: 1863033
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_7.csv",
						start: 1863033,
						end: 1872589
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_8.csv",
						start: 1872589,
						end: 1882275
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_4_9.csv",
						start: 1882275,
						end: 1891811
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_Canada.csv",
						start: 1891811,
						end: 1892144
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_HPC.csv",
						start: 1892144,
						end: 1892231
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_MRMS.csv",
						start: 1892231,
						end: 1907818
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_NCEP.csv",
						start: 1907818,
						end: 1935795
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_NDFD.csv",
						start: 1935795,
						end: 1938454
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_2_local_index.csv",
						start: 1938454,
						end: 1938705
					},
					{
						filename: "/usr/share/gdal/grib2_table_4_5.csv",
						start: 1938705,
						end: 1948718
					},
					{
						filename: "/usr/share/gdal/grib2_table_versions.csv",
						start: 1948718,
						end: 1948756
					},
					{
						filename: "/usr/share/gdal/gt_datum.csv",
						start: 1948756,
						end: 1964560
					},
					{
						filename: "/usr/share/gdal/gt_ellips.csv",
						start: 1964560,
						end: 1966279
					},
					{
						filename: "/usr/share/gdal/header.dxf",
						start: 1966279,
						end: 1972851
					},
					{
						filename: "/usr/share/gdal/inspire_cp_BasicPropertyUnit.gfs",
						start: 1972851,
						end: 1974591
					},
					{
						filename: "/usr/share/gdal/inspire_cp_CadastralBoundary.gfs",
						start: 1974591,
						end: 1976241
					},
					{
						filename: "/usr/share/gdal/inspire_cp_CadastralParcel.gfs",
						start: 1976241,
						end: 1978691
					},
					{
						filename: "/usr/share/gdal/inspire_cp_CadastralZoning.gfs",
						start: 1978691,
						end: 1983503
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_AdmArea.gfs",
						start: 1983503,
						end: 1985143
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_AdmBdry.gfs",
						start: 1985143,
						end: 1986525
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_AdmPt.gfs",
						start: 1986525,
						end: 1988158
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_BldA.gfs",
						start: 1988158,
						end: 1989659
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_BldL.gfs",
						start: 1989659,
						end: 1991162
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_Cntr.gfs",
						start: 1991162,
						end: 1992663
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_CommBdry.gfs",
						start: 1992663,
						end: 1994047
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_CommPt.gfs",
						start: 1994047,
						end: 1995682
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_Cstline.gfs",
						start: 1995682,
						end: 1997191
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_ElevPt.gfs",
						start: 1997191,
						end: 1998691
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_GCP.gfs",
						start: 1998691,
						end: 2001214
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_LeveeEdge.gfs",
						start: 2001214,
						end: 2002600
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RailCL.gfs",
						start: 2002600,
						end: 2004107
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdASL.gfs",
						start: 2004107,
						end: 2005358
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdArea.gfs",
						start: 2005358,
						end: 2006873
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdCompt.gfs",
						start: 2006873,
						end: 2008519
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdEdg.gfs",
						start: 2008519,
						end: 2010161
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdMgtBdry.gfs",
						start: 2010161,
						end: 2011547
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RdSgmtA.gfs",
						start: 2011547,
						end: 2013191
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_RvrMgtBdry.gfs",
						start: 2013191,
						end: 2014579
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_SBAPt.gfs",
						start: 2014579,
						end: 2015954
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_SBArea.gfs",
						start: 2015954,
						end: 2017461
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_SBBdry.gfs",
						start: 2017461,
						end: 2018714
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_WA.gfs",
						start: 2018714,
						end: 2020211
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_WL.gfs",
						start: 2020211,
						end: 2021710
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_WStrA.gfs",
						start: 2021710,
						end: 2023213
					},
					{
						filename: "/usr/share/gdal/jpfgdgml_WStrL.gfs",
						start: 2023213,
						end: 2024718
					},
					{
						filename: "/usr/share/gdal/netcdf_config.xsd",
						start: 2024718,
						end: 2032209
					},
					{
						filename: "/usr/share/gdal/nitf_spec.xml",
						start: 2032209,
						end: 2219654
					},
					{
						filename: "/usr/share/gdal/nitf_spec.xsd",
						start: 2219654,
						end: 2228162
					},
					{
						filename: "/usr/share/gdal/ogrinfo_output.schema.json",
						start: 2228162,
						end: 2239289
					},
					{
						filename: "/usr/share/gdal/ogrvrt.xsd",
						start: 2239289,
						end: 2265210
					},
					{
						filename: "/usr/share/gdal/osmconf.ini",
						start: 2265210,
						end: 2270610
					},
					{
						filename: "/usr/share/gdal/ozi_datum.csv",
						start: 2270610,
						end: 2279092
					},
					{
						filename: "/usr/share/gdal/ozi_ellips.csv",
						start: 2279092,
						end: 2280441
					},
					{
						filename: "/usr/share/gdal/pci_datum.txt",
						start: 2280441,
						end: 2315535
					},
					{
						filename: "/usr/share/gdal/pci_ellips.txt",
						start: 2315535,
						end: 2319050
					},
					{
						filename: "/usr/share/gdal/pdfcomposition.xsd",
						start: 2319050,
						end: 2353384
					},
					{
						filename: "/usr/share/gdal/pds4_template.xml",
						start: 2353384,
						end: 2356817
					},
					{
						filename: "/usr/share/gdal/plscenesconf.json",
						start: 2356817,
						end: 2398189
					},
					{
						filename: "/usr/share/gdal/ruian_vf_ob_v1.gfs",
						start: 2398189,
						end: 2444924
					},
					{
						filename: "/usr/share/gdal/ruian_vf_st_uvoh_v1.gfs",
						start: 2444924,
						end: 2447520
					},
					{
						filename: "/usr/share/gdal/ruian_vf_st_v1.gfs",
						start: 2447520,
						end: 2493420
					},
					{
						filename: "/usr/share/gdal/ruian_vf_v1.gfs",
						start: 2493420,
						end: 2560672
					},
					{
						filename: "/usr/share/gdal/s57agencies.csv",
						start: 2560672,
						end: 2573976
					},
					{
						filename: "/usr/share/gdal/s57attributes.csv",
						start: 2573976,
						end: 2593977
					},
					{
						filename: "/usr/share/gdal/s57expectedinput.csv",
						start: 2593977,
						end: 2614862
					},
					{
						filename: "/usr/share/gdal/s57objectclasses.csv",
						start: 2614862,
						end: 2668287
					},
					{
						filename: "/usr/share/gdal/seed_2d.dgn",
						start: 2668287,
						end: 2677503
					},
					{
						filename: "/usr/share/gdal/seed_3d.dgn",
						start: 2677503,
						end: 2679551
					},
					{
						filename: "/usr/share/gdal/stateplane.csv",
						start: 2679551,
						end: 2689911
					},
					{
						filename: "/usr/share/gdal/template_tiles.mapml",
						start: 2689911,
						end: 2691858
					},
					{
						filename: "/usr/share/gdal/tms_LINZAntarticaMapTileGrid.json",
						start: 2691858,
						end: 2695973
					},
					{
						filename: "/usr/share/gdal/tms_MapML_APSTILE.json",
						start: 2695973,
						end: 2702246
					},
					{
						filename: "/usr/share/gdal/tms_MapML_CBMTILE.json",
						start: 2702246,
						end: 2710038
					},
					{
						filename: "/usr/share/gdal/tms_NZTM2000.json",
						start: 2710038,
						end: 2715303
					},
					{
						filename: "/usr/share/gdal/trailer.dxf",
						start: 2715303,
						end: 2717578
					},
					{
						filename: "/usr/share/gdal/vdv452.xml",
						start: 2717578,
						end: 2743394
					},
					{
						filename: "/usr/share/gdal/vdv452.xsd",
						start: 2743394,
						end: 2746248
					},
					{
						filename: "/usr/share/gdal/vicar.json",
						start: 2746248,
						end: 2749858
					},
					{
						filename: "/usr/share/proj/CH",
						start: 2749858,
						end: 2750955
					},
					{
						filename: "/usr/share/proj/GL27",
						start: 2750955,
						end: 2751683
					},
					{
						filename: "/usr/share/proj/ITRF2000",
						start: 2751683,
						end: 2753782
					},
					{
						filename: "/usr/share/proj/ITRF2008",
						start: 2753782,
						end: 2759464
					},
					{
						filename: "/usr/share/proj/ITRF2014",
						start: 2759464,
						end: 2762953
					},
					{
						filename: "/usr/share/proj/deformation_model.schema.json",
						start: 2762953,
						end: 2780624
					},
					{
						filename: "/usr/share/proj/nad.lst",
						start: 2780624,
						end: 2787009
					},
					{
						filename: "/usr/share/proj/nad27",
						start: 2787009,
						end: 2806544
					},
					{
						filename: "/usr/share/proj/nad83",
						start: 2806544,
						end: 2823137
					},
					{
						filename: "/usr/share/proj/other.extra",
						start: 2823137,
						end: 2827052
					},
					{
						filename: "/usr/share/proj/proj.db",
						start: 2827052,
						end: 11539244
					},
					{
						filename: "/usr/share/proj/proj.ini",
						start: 11539244,
						end: 11541351
					},
					{
						filename: "/usr/share/proj/projjson.schema.json",
						start: 11541351,
						end: 11579663
					},
					{
						filename: "/usr/share/proj/triangulation.schema.json",
						start: 11579663,
						end: 11588066
					},
					{
						filename: "/usr/share/proj/world",
						start: 11588066,
						end: 11595145
					}
				],
				remote_package_size: 11595145
			}, (typeof window > "u" ? "undefined" : n(window)) === "object" ? window.encodeURIComponent(window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf("/")) + "/") : typeof process > "u" && typeof location < "u" && encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf("/")) + "/"), S = "gdal3WebAssembly.data", typeof m.locateFilePackage != "function" || m.locateFile || (m.locateFile = m.locateFilePackage, oe("warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)")), S = m.locateFile ? m.locateFile(S, "") : S, D = r.remote_package_size, l = null, (u = m.getPreloadedPackage ? m.getPreloadedPackage(S, D) : null) || (i = S, a = D, o = function(e) {
				l ? (l(e), l = null) : u = e;
			}, s = function(e) {
				console.error("package error:", e);
			}, (typeof process > "u" ? "undefined" : n(process)) === "object" && n(process.versions) === "object" && typeof process.versions.node == "string" ? f.readFile(i, function(e, t) {
				e ? s(e) : o(t.buffer);
			}) : ((c = new XMLHttpRequest()).open("GET", i, !0), c.responseType = "arraybuffer", c.onprogress = function(e) {
				var t = i, n = a;
				if (e.total && (n = e.total), e.loaded) {
					c.addedTotal ? m.dataFileDownloads[t].loaded = e.loaded : (c.addedTotal = !0, m.dataFileDownloads ||= {}, m.dataFileDownloads[t] = {
						loaded: e.loaded,
						total: n
					});
					var r, o = 0, s = 0, l = 0;
					for (r in m.dataFileDownloads) {
						var u = m.dataFileDownloads[r];
						o += u.total, s += u.loaded, l++;
					}
					o = Math.ceil(o * m.expectedDataFileDownloads / l), m.setStatus && m.setStatus(`Downloading data... (${s}/${o})`);
				} else m.dataFileDownloads || m.setStatus && m.setStatus("Downloading data...");
			}, c.onerror = function(e) {
				throw Error("NetworkError for: " + i);
			}, c.onload = function(e) {
				if (!(c.status == 200 || c.status == 304 || c.status == 206 || c.status == 0 && c.response)) throw Error(c.statusText + " : " + c.responseURL);
				var t = c.response;
				o(t);
			}, c.send(null))), m.calledRun ? _() : (m.preRun ||= [], m.preRun.push(_)));
			var v, y, b, x, ee, S = Object.assign({}, m), C = "./this.program", w = function(e, t) {
				throw t;
			}, T = (typeof window > "u" ? "undefined" : n(window)) == "object", te = typeof importScripts == "function", E = (typeof process > "u" ? "undefined" : n(process)) == "object" && n(process.versions) == "object" && typeof process.versions.node == "string", D = "";
			E ? (v = f, y = h, D = te ? y.dirname(D) + "/" : __dirname + "/", b = function(e, t) {
				return e = be(e) ? new URL(e) : y.normalize(e), v.readFileSync(e, t ? void 0 : "utf8");
			}, x = function(e) {
				return e = b(e, !0), e = e.buffer ? e : new Uint8Array(e);
			}, ee = function(e, t, n) {
				var r = !(3 < arguments.length && arguments[3] !== void 0) || arguments[3];
				e = be(e) ? new URL(e) : y.normalize(e), v.readFile(e, r ? void 0 : "utf8", function(e, i) {
					e ? n(e) : t(r ? i.buffer : i);
				});
			}, !m.thisProgram && 1 < process.argv.length && (C = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), w = function(e, t) {
				throw process.exitCode = e, t;
			}, m.inspect = function() {
				return "[Emscripten Module object]";
			}) : (T || te) && (te ? D = self.location.href : typeof document < "u" && document.currentScript && (D = document.currentScript.src), D = (D = d || D).indexOf("blob:") === 0 ? "" : D.substr(0, D.replace(/[?#].*/, "").lastIndexOf("/") + 1), b = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.send(null), t.responseText;
			}, te && (x = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.responseType = "arraybuffer", t.send(null), new Uint8Array(t.response);
			}), ee = function(e, t, n) {
				var r = new XMLHttpRequest();
				r.open("GET", e, !0), r.responseType = "arraybuffer", r.onload = function() {
					r.status == 200 || r.status == 0 && r.response ? t(r.response) : n();
				}, r.onerror = n, r.send(null);
			});
			var O, k, A, j, ne, M, N, re, ie, ae = m.print || console.log.bind(console), oe = m.printErr || console.error.bind(console), se = (Object.assign(m, S), m.arguments && m.arguments, m.thisProgram && (C = m.thisProgram), m.quit && (w = m.quit), m.wasmBinary && (O = m.wasmBinary), (typeof WebAssembly > "u" ? "undefined" : n(WebAssembly)) != "object" && ve("no native wasm support detected"), !1);
			function ce(e, t) {
				e || ve(t);
			}
			function le() {
				var e = k.buffer;
				m.HEAP8 = A = new Int8Array(e), m.HEAP16 = ne = new Int16Array(e), m.HEAPU8 = j = new Uint8Array(e), m.HEAPU16 = new Uint16Array(e), m.HEAP32 = M = new Int32Array(e), m.HEAPU32 = N = new Uint32Array(e), m.HEAPF32 = re = new Float32Array(e), m.HEAPF64 = ie = new Float64Array(e);
			}
			var ue = [], de = [], fe = [];
			function pe() {
				if (m.preRun) for (typeof m.preRun == "function" && (m.preRun = [m.preRun]); m.preRun.length;) e = m.preRun.shift(), ue.unshift(e);
				var e;
				we(ue);
			}
			function me() {
				if (m.postRun) for (typeof m.postRun == "function" && (m.postRun = [m.postRun]); m.postRun.length;) e = m.postRun.shift(), fe.unshift(e);
				var e;
				we(fe);
			}
			var P = 0, he = null;
			function ge(e) {
				var t;
				P++, (t = m.monitorRunDependencies) != null && t.call(m, P);
			}
			function _e(e) {
				var t;
				P--, (t = m.monitorRunDependencies) != null && t.call(m, P), P == 0 && he && (t = he, he = null, t());
			}
			function ve(e) {
				(n = m.onAbort) != null && n.call(m, e), oe(e = "Aborted(" + e + ")"), se = !0, e += ". Build with -sASSERTIONS for more info.";
				var n = new WebAssembly.RuntimeError(e);
				throw t(n), n;
			}
			var ye, F, I, L = function(e) {
				return e.startsWith("data:application/octet-stream;base64,");
			}, be = function(e) {
				return e.startsWith("file://");
			};
			function xe(e) {
				if (e == ye && O) return new Uint8Array(O);
				if (x) return x(e);
				throw "both async and sync fetching of the wasm failed";
			}
			function Se(e, t, n) {
				return function(e) {
					if (!O && (T || te)) {
						if (typeof fetch == "function" && !be(e)) return fetch(e, { credentials: "same-origin" }).then(function(t) {
							if (t.ok) return t.arrayBuffer();
							throw "failed to load wasm binary file at '" + e + "'";
						}).catch(function() {
							return xe(e);
						});
						if (ee) return new Promise(function(t, n) {
							ee(e, function(e) {
								return t(new Uint8Array(e));
							}, n);
						});
					}
					return Promise.resolve().then(function() {
						return xe(e);
					});
				}(e).then(function(e) {
					return WebAssembly.instantiate(e, t);
				}).then(function(e) {
					return e;
				}).then(n, function(e) {
					oe(`failed to asynchronously prepare wasm: ${e}`), ve(e);
				});
			}
			function Ce(e) {
				this.name = "ExitStatus", this.message = `Program terminated with exit(${e})`, this.status = e;
			}
			function we(e) {
				for (; 0 < e.length;) e.shift()(m);
			}
			L(ye = "gdal3WebAssembly.wasm") || (it = ye, ye = m.locateFile ? m.locateFile(it, D) : D + it);
			var Te = m.noExitRuntime || !0;
			function Ee(e, t, n) {
				for (var r = t + n, i = t; e[i] && !(r <= i);) ++i;
				if (16 < i - t && e.buffer && Oe) return Oe.decode(e.subarray(t, i));
				for (var a = ""; t < i;) {
					var o, s, c = e[t++];
					128 & c ? (s = 63 & e[t++], (224 & c) == 192 ? a += String.fromCharCode((31 & c) << 6 | s) : (o = 63 & e[t++], (c = (240 & c) == 224 ? (15 & c) << 12 | s << 6 | o : (7 & c) << 18 | s << 12 | o << 6 | 63 & e[t++]) < 65536 ? a += String.fromCharCode(c) : (s = c - 65536, a += String.fromCharCode(55296 | s >> 10, 56320 | 1023 & s)))) : a += String.fromCharCode(c);
				}
				return a;
			}
			function R(e, t) {
				return e ? Ee(j, e, t) : "";
			}
			function z(e) {
				var t = ke[e];
				return t || (e >= ke.length && (ke.length = e + 1), ke[e] = t = De.get(e)), t;
			}
			var De, Oe = typeof TextDecoder < "u" ? new TextDecoder("utf8") : void 0, ke = [], B = [], Ae = 0, je = 0;
			function Me(e) {
				this.excPtr = e, this.ptr = e - 24, this.set_type = function(e) {
					N[this.ptr + 4 >> 2] = e;
				}, this.get_type = function() {
					return N[this.ptr + 4 >> 2];
				}, this.set_destructor = function(e) {
					N[this.ptr + 8 >> 2] = e;
				}, this.get_destructor = function() {
					return N[this.ptr + 8 >> 2];
				}, this.set_caught = function(e) {
					A[this.ptr + 12 | 0] = e = +!!e;
				}, this.get_caught = function() {
					return A[this.ptr + 12 | 0] != 0;
				}, this.set_rethrown = function(e) {
					A[this.ptr + 13 | 0] = e = +!!e;
				}, this.get_rethrown = function() {
					return A[this.ptr + 13 | 0] != 0;
				}, this.init = function(e, t) {
					this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(t);
				}, this.set_adjusted_ptr = function(e) {
					N[this.ptr + 16 >> 2] = e;
				}, this.get_adjusted_ptr = function() {
					return N[this.ptr + 16 >> 2];
				}, this.get_exception_ptr = function() {
					var e;
					return Ft(this.get_type()) ? N[this.excPtr >> 2] : (e = this.get_adjusted_ptr()) === 0 ? this.excPtr : e;
				};
			}
			function Ne(e) {
				var t = je;
				if (!t) return At(0), 0;
				var n = new Me(t), r = (n.set_adjusted_ptr(t), n.get_type());
				if (r) {
					for (var i in e) {
						if (i = e[i], i === 0 || i === r) break;
						var a = n.ptr + 16;
						if (Pt(i, r, a)) return At(i), t;
					}
					At(r);
				} else At(0);
				return t;
			}
			var V = {
				isAbs: function(e) {
					return e.charAt(0) === "/";
				},
				splitPath: function(e) {
					return /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e).slice(1);
				},
				normalizeArray: function(e, t) {
					for (var n = 0, r = e.length - 1; 0 <= r; r--) {
						var i = e[r];
						i === "." ? e.splice(r, 1) : i === ".." ? (e.splice(r, 1), n++) : n && (e.splice(r, 1), n--);
					}
					if (t) for (; n; n--) e.unshift("..");
					return e;
				},
				normalize: function(e) {
					var t = V.isAbs(e), n = e.substr(-1) === "/";
					return (e = (e = V.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || t ? e : ".") && n && (e += "/"), (t ? "/" : "") + e;
				},
				dirname: function(e) {
					var e = V.splitPath(e), t = e[0], e = e[1];
					return t || e ? t + (e &&= e.substr(0, e.length - 1)) : ".";
				},
				basename: function(e) {
					var t;
					return e === "/" ? "/" : (t = (e = (e = V.normalize(e)).replace(/\/$/, "")).lastIndexOf("/")) === -1 ? e : e.substr(t + 1);
				},
				join: function() {
					var e = Array.prototype.slice.call(arguments);
					return V.normalize(e.join("/"));
				},
				join2: function(e, t) {
					return V.normalize(e + "/" + t);
				}
			}, Pe = function() {
				if ((typeof crypto > "u" ? "undefined" : n(crypto)) == "object" && typeof crypto.getRandomValues == "function") return function(e) {
					return crypto.getRandomValues(e);
				};
				if (E) try {
					var e, t = g;
					return t.randomFillSync ? function(e) {
						return t.randomFillSync(e);
					} : (e = t.randomBytes, function(t) {
						return t.set(e(t.byteLength)), t;
					});
				} catch {}
				ve("initRandomDevice");
			}, Fe = function(e) {
				return (Fe = Pe())(e);
			}, Ie = {
				resolve: function() {
					for (var e = "", t = !1, n = arguments.length - 1; -1 <= n && !t; n--) {
						var r = 0 <= n ? arguments[n] : K.cwd();
						if (typeof r != "string") throw TypeError("Arguments to path.resolve must be strings");
						if (!r) return "";
						e = r + "/" + e, t = V.isAbs(r);
					}
					return (t ? "/" : "") + (e = V.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || ".";
				},
				relative: function(e, t) {
					function n(e) {
						for (var t = 0; t < e.length && e[t] === ""; t++);
						for (var n = e.length - 1; 0 <= n && e[n] === ""; n--);
						return n < t ? [] : e.slice(t, n - t + 1);
					}
					e = Ie.resolve(e).substr(1), t = Ie.resolve(t).substr(1);
					for (var r = n(e.split("/")), i = n(t.split("/")), a = Math.min(r.length, i.length), o = a, s = 0; s < a; s++) if (r[s] !== i[s]) {
						o = s;
						break;
					}
					for (var c = [], s = o; s < r.length; s++) c.push("..");
					return (c = c.concat(i.slice(o))).join("/");
				}
			}, Le = [], Re = function(e) {
				for (var t = 0, n = 0; n < e.length; ++n) {
					var r = e.charCodeAt(n);
					r <= 127 ? t++ : r <= 2047 ? t += 2 : 55296 <= r && r <= 57343 ? (t += 4, ++n) : t += 3;
				}
				return t;
			}, ze = function(e, t, n, r) {
				if (!(0 < r)) return 0;
				for (var i = n, a = n + r - 1, o = 0; o < e.length; ++o) {
					var s = e.charCodeAt(o);
					if ((s = 55296 <= s && s <= 57343 ? 65536 + ((1023 & s) << 10) | 1023 & e.charCodeAt(++o) : s) <= 127) {
						if (a <= n) break;
						t[n++] = s;
					} else {
						if (s <= 2047) {
							if (a <= n + 1) break;
							t[n++] = 192 | s >> 6;
						} else {
							if (s <= 65535) {
								if (a <= n + 2) break;
								t[n++] = 224 | s >> 12;
							} else {
								if (a <= n + 3) break;
								t[n++] = 240 | s >> 18, t[n++] = 128 | s >> 12 & 63;
							}
							t[n++] = 128 | s >> 6 & 63;
						}
						t[n++] = 128 | 63 & s;
					}
				}
				return t[n] = 0, n - i;
			};
			function Be(e, t, n) {
				return n = 0 < n ? n : Re(e) + 1, n = Array(n), e = ze(e, n, 0, n.length), t && (n.length = e), n;
			}
			function Ve(e) {
				n = e, t = 65536, e = Math.ceil(n / t) * t;
				var t, n = kt(65536, e);
				return n ? (t = n, n = e, j.fill(0, t, t + n), t) : 0;
			}
			function He(e, t) {
				var n = 0;
				return e && (n |= 365), t && (n |= 146), n;
			}
			var Ue = {
				ttys: [],
				init: function() {},
				shutdown: function() {},
				register: function(e, t) {
					Ue.ttys[e] = {
						input: [],
						output: [],
						ops: t
					}, K.registerDevice(e, Ue.stream_ops);
				},
				stream_ops: {
					open: function(e) {
						var t = Ue.ttys[e.node.rdev];
						if (!t) throw new K.ErrnoError(43);
						e.tty = t, e.seekable = !1;
					},
					close: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					fsync: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					read: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.get_char) throw new K.ErrnoError(60);
						for (var a, o = 0, s = 0; s < r; s++) {
							try {
								a = e.tty.ops.get_char(e.tty);
							} catch {
								throw new K.ErrnoError(29);
							}
							if (a === void 0 && o === 0) throw new K.ErrnoError(6);
							if (a == null) break;
							o++, t[n + s] = a;
						}
						return o && (e.node.timestamp = Date.now()), o;
					},
					write: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.put_char) throw new K.ErrnoError(60);
						try {
							for (var a = 0; a < r; a++) e.tty.ops.put_char(e.tty, t[n + a]);
						} catch {
							throw new K.ErrnoError(29);
						}
						return r && (e.node.timestamp = Date.now()), a;
					}
				},
				default_tty_ops: {
					get_char: function(e) {
						if (!Le.length) {
							var t = null;
							if (E) {
								var n = Buffer.alloc(256), r = 0, i = process.stdin.fd;
								try {
									r = v.readSync(i, n);
								} catch (e) {
									if (!e.toString().includes("EOF")) throw e;
									r = 0;
								}
								t = 0 < r ? n.slice(0, r).toString("utf-8") : null;
							} else typeof window < "u" && typeof window.prompt == "function" ? (t = window.prompt("Input: ")) !== null && (t += "\n") : typeof readline == "function" && (t = readline()) !== null && (t += "\n");
							if (!t) return null;
							Le = Be(t, !0);
						}
						return Le.shift();
					},
					put_char: function(e, t) {
						t === null || t === 10 ? (ae(Ee(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (ae(Ee(e.output, 0)), e.output = []);
					},
					ioctl_tcgets: function(e) {
						return {
							c_iflag: 25856,
							c_oflag: 5,
							c_cflag: 191,
							c_lflag: 35387,
							c_cc: [
								3,
								28,
								127,
								21,
								4,
								0,
								1,
								0,
								17,
								19,
								26,
								0,
								18,
								15,
								23,
								22,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0,
								0
							]
						};
					},
					ioctl_tcsets: function(e, t, n) {
						return 0;
					},
					ioctl_tiocgwinsz: function(e) {
						return [24, 80];
					}
				},
				default_tty1_ops: {
					put_char: function(e, t) {
						t === null || t === 10 ? (oe(Ee(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (oe(Ee(e.output, 0)), e.output = []);
					}
				}
			}, H = {
				ops_table: null,
				mount: function(e) {
					return H.createNode(null, "/", 16895, 0);
				},
				createNode: function(e, t, n, r) {
					if (K.isBlkdev(n) || K.isFIFO(n)) throw new K.ErrnoError(63);
					return H.ops_table ||= {
						dir: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr,
								lookup: H.node_ops.lookup,
								mknod: H.node_ops.mknod,
								rename: H.node_ops.rename,
								unlink: H.node_ops.unlink,
								rmdir: H.node_ops.rmdir,
								readdir: H.node_ops.readdir,
								symlink: H.node_ops.symlink
							},
							stream: { llseek: H.stream_ops.llseek }
						},
						file: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr
							},
							stream: {
								llseek: H.stream_ops.llseek,
								read: H.stream_ops.read,
								write: H.stream_ops.write,
								allocate: H.stream_ops.allocate,
								mmap: H.stream_ops.mmap,
								msync: H.stream_ops.msync
							}
						},
						link: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr,
								readlink: H.node_ops.readlink
							},
							stream: {}
						},
						chrdev: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr
							},
							stream: K.chrdev_stream_ops
						}
					}, n = K.createNode(e, t, n, r), K.isDir(n.mode) ? (n.node_ops = H.ops_table.dir.node, n.stream_ops = H.ops_table.dir.stream, n.contents = {}) : K.isFile(n.mode) ? (n.node_ops = H.ops_table.file.node, n.stream_ops = H.ops_table.file.stream, n.usedBytes = 0, n.contents = null) : K.isLink(n.mode) ? (n.node_ops = H.ops_table.link.node, n.stream_ops = H.ops_table.link.stream) : K.isChrdev(n.mode) && (n.node_ops = H.ops_table.chrdev.node, n.stream_ops = H.ops_table.chrdev.stream), n.timestamp = Date.now(), e && (e.contents[t] = n, e.timestamp = n.timestamp), n;
				},
				getFileDataAsTypedArray: function(e) {
					return e.contents ? e.contents.subarray ? e.contents.subarray(0, e.usedBytes) : new Uint8Array(e.contents) : /* @__PURE__ */ new Uint8Array();
				},
				expandFileStorage: function(e, t) {
					var n = e.contents ? e.contents.length : 0;
					t <= n || (t = Math.max(t, n * (n < 1048576 ? 2 : 1.125) >>> 0), n != 0 && (t = Math.max(t, 256)), n = e.contents, e.contents = new Uint8Array(t), 0 < e.usedBytes && e.contents.set(n.subarray(0, e.usedBytes), 0));
				},
				resizeFileStorage: function(e, t) {
					var n;
					e.usedBytes != t && (t == 0 ? (e.contents = null, e.usedBytes = 0) : (n = e.contents, e.contents = new Uint8Array(t), n && e.contents.set(n.subarray(0, Math.min(t, e.usedBytes))), e.usedBytes = t));
				},
				node_ops: {
					getattr: function(e) {
						var t = {};
						return t.dev = K.isChrdev(e.mode) ? e.id : 1, t.ino = e.id, t.mode = e.mode, t.nlink = 1, t.uid = 0, t.gid = 0, t.rdev = e.rdev, t.size = K.isDir(e.mode) ? 4096 : K.isFile(e.mode) ? e.usedBytes : K.isLink(e.mode) ? e.link.length : 0, t.atime = new Date(e.timestamp), t.mtime = new Date(e.timestamp), t.ctime = new Date(e.timestamp), t.blksize = 4096, t.blocks = Math.ceil(t.size / t.blksize), t;
					},
					setattr: function(e, t) {
						t.mode !== void 0 && (e.mode = t.mode), t.timestamp !== void 0 && (e.timestamp = t.timestamp), t.size !== void 0 && H.resizeFileStorage(e, t.size);
					},
					lookup: function(e, t) {
						throw K.genericErrors[44];
					},
					mknod: function(e, t, n, r) {
						return H.createNode(e, t, n, r);
					},
					rename: function(e, t, n) {
						if (K.isDir(e.mode)) {
							var r;
							try {
								r = K.lookupNode(t, n);
							} catch {}
							if (r) for (var i in r.contents) throw new K.ErrnoError(55);
						}
						delete e.parent.contents[e.name], e.parent.timestamp = Date.now(), e.name = n, t.contents[n] = e, t.timestamp = e.parent.timestamp, e.parent = t;
					},
					unlink: function(e, t) {
						delete e.contents[t], e.timestamp = Date.now();
					},
					rmdir: function(e, t) {
						for (var n in K.lookupNode(e, t).contents) throw new K.ErrnoError(55);
						delete e.contents[t], e.timestamp = Date.now();
					},
					readdir: function(e) {
						for (var t = [".", ".."], n = 0, r = Object.keys(e.contents); n < r.length; n++) {
							var i = r[n];
							t.push(i);
						}
						return t;
					},
					symlink: function(e, t, n) {
						return e = H.createNode(e, t, 41471, 0), e.link = n, e;
					},
					readlink: function(e) {
						if (K.isLink(e.mode)) return e.link;
						throw new K.ErrnoError(28);
					}
				},
				stream_ops: {
					read: function(e, t, n, r, i) {
						var a = e.node.contents;
						if (i >= e.node.usedBytes) return 0;
						var o = Math.min(e.node.usedBytes - i, r);
						if (8 < o && a.subarray) t.set(a.subarray(i, i + o), n);
						else for (var s = 0; s < o; s++) t[n + s] = a[i + s];
						return o;
					},
					write: function(e, t, n, r, i, a) {
						if (t.buffer === A.buffer && (a = !1), !r) return 0;
						var o = e.node;
						if (o.timestamp = Date.now(), t.subarray && (!o.contents || o.contents.subarray)) {
							if (a) return o.contents = t.subarray(n, n + r), o.usedBytes = r;
							if (o.usedBytes === 0 && i === 0) return o.contents = t.slice(n, n + r), o.usedBytes = r;
							if (i + r <= o.usedBytes) return o.contents.set(t.subarray(n, n + r), i), r;
						}
						if (H.expandFileStorage(o, i + r), o.contents.subarray && t.subarray) o.contents.set(t.subarray(n, n + r), i);
						else for (var s = 0; s < r; s++) o.contents[i + s] = t[n + s];
						return o.usedBytes = Math.max(o.usedBytes, i + r), r;
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && K.isFile(e.node.mode) && (t += e.node.usedBytes), t < 0) throw new K.ErrnoError(28);
						return t;
					},
					allocate: function(e, t, n) {
						H.expandFileStorage(e.node, t + n), e.node.usedBytes = Math.max(e.node.usedBytes, t + n);
					},
					mmap: function(e, t, n, r, i) {
						if (!K.isFile(e.node.mode)) throw new K.ErrnoError(43);
						var a, o, e = e.node.contents;
						if (2 & i || e.buffer !== A.buffer) {
							if ((0 < n || n + t < e.length) && (e = e.subarray ? e.subarray(n, n + t) : Array.prototype.slice.call(e, n, n + t)), o = !0, !(a = Ve(t))) throw new K.ErrnoError(48);
							A.set(e, a);
						} else o = !1, a = e.byteOffset;
						return {
							ptr: a,
							allocated: o
						};
					},
					msync: function(e, t, n, r, i) {
						return H.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, We = m.preloadPlugins || [], U = {
				EPERM: 63,
				ENOENT: 44,
				ESRCH: 71,
				EINTR: 27,
				EIO: 29,
				ENXIO: 60,
				E2BIG: 1,
				ENOEXEC: 45,
				EBADF: 8,
				ECHILD: 12,
				EAGAIN: 6,
				EWOULDBLOCK: 6,
				ENOMEM: 48,
				EACCES: 2,
				EFAULT: 21,
				ENOTBLK: 105,
				EBUSY: 10,
				EEXIST: 20,
				EXDEV: 75,
				ENODEV: 43,
				ENOTDIR: 54,
				EISDIR: 31,
				EINVAL: 28,
				ENFILE: 41,
				EMFILE: 33,
				ENOTTY: 59,
				ETXTBSY: 74,
				EFBIG: 22,
				ENOSPC: 51,
				ESPIPE: 70,
				EROFS: 69,
				EMLINK: 34,
				EPIPE: 64,
				EDOM: 18,
				ERANGE: 68,
				ENOMSG: 49,
				EIDRM: 24,
				ECHRNG: 106,
				EL2NSYNC: 156,
				EL3HLT: 107,
				EL3RST: 108,
				ELNRNG: 109,
				EUNATCH: 110,
				ENOCSI: 111,
				EL2HLT: 112,
				EDEADLK: 16,
				ENOLCK: 46,
				EBADE: 113,
				EBADR: 114,
				EXFULL: 115,
				ENOANO: 104,
				EBADRQC: 103,
				EBADSLT: 102,
				EDEADLOCK: 16,
				EBFONT: 101,
				ENOSTR: 100,
				ENODATA: 116,
				ETIME: 117,
				ENOSR: 118,
				ENONET: 119,
				ENOPKG: 120,
				EREMOTE: 121,
				ENOLINK: 47,
				EADV: 122,
				ESRMNT: 123,
				ECOMM: 124,
				EPROTO: 65,
				EMULTIHOP: 36,
				EDOTDOT: 125,
				EBADMSG: 9,
				ENOTUNIQ: 126,
				EBADFD: 127,
				EREMCHG: 128,
				ELIBACC: 129,
				ELIBBAD: 130,
				ELIBSCN: 131,
				ELIBMAX: 132,
				ELIBEXEC: 133,
				ENOSYS: 52,
				ENOTEMPTY: 55,
				ENAMETOOLONG: 37,
				ELOOP: 32,
				EOPNOTSUPP: 138,
				EPFNOSUPPORT: 139,
				ECONNRESET: 15,
				ENOBUFS: 42,
				EAFNOSUPPORT: 5,
				EPROTOTYPE: 67,
				ENOTSOCK: 57,
				ENOPROTOOPT: 50,
				ESHUTDOWN: 140,
				ECONNREFUSED: 14,
				EADDRINUSE: 3,
				ECONNABORTED: 13,
				ENETUNREACH: 40,
				ENETDOWN: 38,
				ETIMEDOUT: 73,
				EHOSTDOWN: 142,
				EHOSTUNREACH: 23,
				EINPROGRESS: 26,
				EALREADY: 7,
				EDESTADDRREQ: 17,
				EMSGSIZE: 35,
				EPROTONOSUPPORT: 66,
				ESOCKTNOSUPPORT: 137,
				EADDRNOTAVAIL: 4,
				ENETRESET: 39,
				EISCONN: 30,
				ENOTCONN: 53,
				ETOOMANYREFS: 141,
				EUSERS: 136,
				EDQUOT: 19,
				ESTALE: 72,
				ENOTSUP: 138,
				ENOMEDIUM: 148,
				EILSEQ: 25,
				EOVERFLOW: 61,
				ECANCELED: 11,
				ENOTRECOVERABLE: 56,
				EOWNERDEAD: 62,
				ESTRPIPE: 135
			}, W = {
				isWindows: !1,
				staticInit: function() {
					W.isWindows = !!process.platform.match(/^win/);
					var e = process.binding("constants");
					e.fs && (e = e.fs), W.flagsForNodeMap = {
						1024: e.O_APPEND,
						64: e.O_CREAT,
						128: e.O_EXCL,
						256: e.O_NOCTTY,
						0: e.O_RDONLY,
						2: e.O_RDWR,
						4096: e.O_SYNC,
						512: e.O_TRUNC,
						1: e.O_WRONLY,
						131072: e.O_NOFOLLOW
					};
				},
				convertNodeCode: function(e) {
					return e = e.code, U[e];
				},
				mount: function(e) {
					return W.createNode(null, "/", W.getMode(e.opts.root), 0);
				},
				createNode: function(e, t, n, r) {
					if (K.isDir(n) || K.isFile(n) || K.isLink(n)) return (e = K.createNode(e, t, n)).node_ops = W.node_ops, e.stream_ops = W.stream_ops, e;
					throw new K.ErrnoError(28);
				},
				getMode: function(e) {
					var t;
					try {
						t = v.lstatSync(e), W.isWindows && (t.mode |= (292 & t.mode) >> 2);
					} catch (e) {
						throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
					}
					return t.mode;
				},
				realPath: function(e) {
					for (var t = []; e.parent !== e;) t.push(e.name), e = e.parent;
					return t.push(e.mount.opts.root), t.reverse(), V.join.apply(null, t);
				},
				flagsForNode: function(e) {
					e &= -2721793;
					var t, n = 0;
					for (t in W.flagsForNodeMap) e & t && (n |= W.flagsForNodeMap[t], e ^= t);
					if (e) throw new K.ErrnoError(28);
					return n;
				},
				node_ops: {
					getattr: function(e) {
						var t, e = W.realPath(e);
						try {
							t = v.lstatSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						return W.isWindows && !t.blksize && (t.blksize = 4096), W.isWindows && !t.blocks && (t.blocks = (t.size + t.blksize - 1) / t.blksize | 0), {
							dev: t.dev,
							ino: t.ino,
							mode: t.mode,
							nlink: t.nlink,
							uid: t.uid,
							gid: t.gid,
							rdev: t.rdev,
							size: t.size,
							atime: t.atime,
							mtime: t.mtime,
							ctime: t.ctime,
							blksize: t.blksize,
							blocks: t.blocks
						};
					},
					setattr: function(e, t) {
						var n, r = W.realPath(e);
						try {
							t.mode !== void 0 && (v.chmodSync(r, t.mode), e.mode = t.mode), t.timestamp !== void 0 && (n = new Date(t.timestamp), v.utimesSync(r, n, n)), t.size !== void 0 && v.truncateSync(r, t.size);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					lookup: function(e, t) {
						var n = V.join2(W.realPath(e), t), n = W.getMode(n);
						return W.createNode(e, t, n);
					},
					mknod: function(e, t, n, r) {
						e = W.createNode(e, t, n, r), t = W.realPath(e);
						try {
							K.isDir(e.mode) ? v.mkdirSync(t, e.mode) : v.writeFileSync(t, "", { mode: e.mode });
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						return e;
					},
					rename: function(e, t, n) {
						var r = W.realPath(e), t = V.join2(W.realPath(t), n);
						try {
							v.renameSync(r, t);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						e.name = n;
					},
					unlink: function(e, t) {
						e = V.join2(W.realPath(e), t);
						try {
							v.unlinkSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					rmdir: function(e, t) {
						e = V.join2(W.realPath(e), t);
						try {
							v.rmdirSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					readdir: function(e) {
						e = W.realPath(e);
						try {
							return v.readdirSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					symlink: function(e, t, n) {
						e = V.join2(W.realPath(e), t);
						try {
							v.symlinkSync(n, e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					readlink: function(e) {
						var t = W.realPath(e);
						try {
							return t = v.readlinkSync(t), y.relative(y.resolve(e.mount.opts.root), t);
						} catch (e) {
							throw e.code ? e.code === "UNKNOWN" ? new K.ErrnoError(28) : new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					}
				},
				stream_ops: {
					open: function(e) {
						var t = W.realPath(e.node);
						try {
							K.isFile(e.node.mode) && (e.nfd = v.openSync(t, W.flagsForNode(e.flags)));
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					close: function(e) {
						try {
							K.isFile(e.node.mode) && e.nfd && v.closeSync(e.nfd);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					read: function(e, t, n, r, i) {
						if (r === 0) return 0;
						try {
							return v.readSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
					},
					write: function(e, t, n, r, i) {
						try {
							return v.writeSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
					},
					llseek: function(e, t, n) {
						if (n === 1) t += e.position;
						else if (n === 2 && K.isFile(e.node.mode)) try {
							t += v.fstatSync(e.nfd).size;
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
						if (t < 0) throw new K.ErrnoError(28);
						return t;
					},
					mmap: function(e, t, n, r, i) {
						var a;
						if (K.isFile(e.node.mode)) return a = Ve(t), W.stream_ops.read(e, A, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new K.ErrnoError(43);
					},
					msync: function(e, t, n, r, i) {
						return W.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, G = {
				DIR_MODE: 16895,
				FILE_MODE: 33279,
				reader: null,
				mount: function(e) {
					ce(te), G.reader ||= new FileReaderSync();
					var t = G.createNode(null, "/", G.DIR_MODE, 0), n = {};
					function r(e) {
						for (var r = e.split("/"), i = t, a = 0; a < r.length - 1; a++) {
							var o, s = r.slice(0, a + 1).join("/");
							n[o = s] || (n[o] = G.createNode(i, r[a], G.DIR_MODE, 0)), i = n[s];
						}
						return i;
					}
					function i(e) {
						return e = e.split("/"), e[e.length - 1];
					}
					return Array.prototype.forEach.call(e.opts.files || [], function(e) {
						G.createNode(r(e.name), i(e.name), G.FILE_MODE, 0, e, e.lastModifiedDate);
					}), (e.opts.blobs || []).forEach(function(e) {
						G.createNode(r(e.name), i(e.name), G.FILE_MODE, 0, e.data);
					}), (e.opts.packages || []).forEach(function(e) {
						e.metadata.files.forEach(function(t) {
							var n = t.filename.substr(1);
							G.createNode(r(n), i(n), G.FILE_MODE, 0, e.blob.slice(t.start, t.end));
						});
					}), t;
				},
				createNode: function(e, t, n, r, i, a) {
					var o = K.createNode(e, t, n);
					return o.mode = n, o.node_ops = G.node_ops, o.stream_ops = G.stream_ops, o.timestamp = (a || /* @__PURE__ */ new Date()).getTime(), ce(G.FILE_MODE !== G.DIR_MODE), n === G.FILE_MODE ? (o.size = i.size, o.contents = i) : (o.size = 4096, o.contents = {}), e && (e.contents[t] = o), o;
				},
				node_ops: {
					getattr: function(e) {
						return {
							dev: 1,
							ino: e.id,
							mode: e.mode,
							nlink: 1,
							uid: 0,
							gid: 0,
							rdev: 0,
							size: e.size,
							atime: new Date(e.timestamp),
							mtime: new Date(e.timestamp),
							ctime: new Date(e.timestamp),
							blksize: 4096,
							blocks: Math.ceil(e.size / 4096)
						};
					},
					setattr: function(e, t) {
						t.mode !== void 0 && (e.mode = t.mode), t.timestamp !== void 0 && (e.timestamp = t.timestamp);
					},
					lookup: function(e, t) {
						throw new K.ErrnoError(44);
					},
					mknod: function(e, t, n, r) {
						throw new K.ErrnoError(63);
					},
					rename: function(e, t, n) {
						throw new K.ErrnoError(63);
					},
					unlink: function(e, t) {
						throw new K.ErrnoError(63);
					},
					rmdir: function(e, t) {
						throw new K.ErrnoError(63);
					},
					readdir: function(e) {
						for (var t = [".", ".."], n = 0, r = Object.keys(e.contents); n < r.length; n++) {
							var i = r[n];
							t.push(i);
						}
						return t;
					},
					symlink: function(e, t, n) {
						throw new K.ErrnoError(63);
					}
				},
				stream_ops: {
					read: function(e, t, n, r, i) {
						return i >= e.node.size ? 0 : (e = e.node.contents.slice(i, i + r), i = G.reader.readAsArrayBuffer(e), t.set(new Uint8Array(i), n), e.size);
					},
					write: function(e, t, n, r, i) {
						throw new K.ErrnoError(29);
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && K.isFile(e.node.mode) && (t += e.node.size), t < 0) throw new K.ErrnoError(28);
						return t;
					}
				}
			}, K = {
				root: null,
				mounts: [],
				devices: {},
				streams: [],
				nextInode: 1,
				nameTable: null,
				currentPath: "/",
				initialized: !1,
				ignorePermissions: !0,
				ErrnoError: null,
				genericErrors: {},
				filesystems: null,
				syncFSRequests: 0,
				lookupPath: function(e) {
					var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : {};
					if (!(e = Ie.resolve(e))) return {
						path: "",
						node: null
					};
					if (8 < (t = Object.assign({
						follow_mount: !0,
						recurse_count: 0
					}, t)).recurse_count) throw new K.ErrnoError(32);
					for (var n = e.split("/").filter(function(e) {
						return !!e;
					}), r = K.root, i = "/", a = 0; a < n.length; a++) {
						var o = a === n.length - 1;
						if (o && t.parent) break;
						if (r = K.lookupNode(r, n[a]), i = V.join2(i, n[a]), !K.isMountpoint(r) || o && !t.follow_mount || (r = r.mounted.root), !o || t.follow) for (var s = 0; K.isLink(r.mode);) {
							var c = K.readlink(i), i = Ie.resolve(V.dirname(i), c), r = K.lookupPath(i, { recurse_count: t.recurse_count + 1 }).node;
							if (40 < s++) throw new K.ErrnoError(32);
						}
					}
					return {
						path: i,
						node: r
					};
				},
				getPath: function(e) {
					for (var t, n;;) {
						if (K.isRoot(e)) return n = e.mount.mountpoint, t ? n[n.length - 1] === "/" ? n + t : `${n}/${t}` : n;
						t = t ? `${e.name}/${t}` : e.name, e = e.parent;
					}
				},
				hashName: function(e, t) {
					for (var n = 0, r = 0; r < t.length; r++) n = (n << 5) - n + t.charCodeAt(r) | 0;
					return (e + n >>> 0) % K.nameTable.length;
				},
				hashAddNode: function(e) {
					var t = K.hashName(e.parent.id, e.name);
					e.name_next = K.nameTable[t], K.nameTable[t] = e;
				},
				hashRemoveNode: function(e) {
					var t = K.hashName(e.parent.id, e.name);
					if (K.nameTable[t] === e) K.nameTable[t] = e.name_next;
					else for (var n = K.nameTable[t]; n;) {
						if (n.name_next === e) {
							n.name_next = e.name_next;
							break;
						}
						n = n.name_next;
					}
				},
				lookupNode: function(e, t) {
					var n = K.mayLookup(e);
					if (n) throw new K.ErrnoError(n, e);
					for (var n = K.hashName(e.id, t), r = K.nameTable[n]; r; r = r.name_next) {
						var i = r.name;
						if (r.parent.id === e.id && i === t) return r;
					}
					return K.lookup(e, t);
				},
				createNode: function(e, t, n, r) {
					return e = new K.FSNode(e, t, n, r), K.hashAddNode(e), e;
				},
				destroyNode: function(e) {
					K.hashRemoveNode(e);
				},
				isRoot: function(e) {
					return e === e.parent;
				},
				isMountpoint: function(e) {
					return !!e.mounted;
				},
				isFile: function(e) {
					return (61440 & e) == 32768;
				},
				isDir: function(e) {
					return (61440 & e) == 16384;
				},
				isLink: function(e) {
					return (61440 & e) == 40960;
				},
				isChrdev: function(e) {
					return (61440 & e) == 8192;
				},
				isBlkdev: function(e) {
					return (61440 & e) == 24576;
				},
				isFIFO: function(e) {
					return (61440 & e) == 4096;
				},
				isSocket: function(e) {
					return (49152 & e) == 49152;
				},
				flagsToPermissionString: function(e) {
					var t = [
						"r",
						"w",
						"rw"
					][3 & e];
					return 512 & e && (t += "w"), t;
				},
				nodePermissions: function(e, t) {
					return K.ignorePermissions || (!t.includes("r") || 292 & e.mode) && (!t.includes("w") || 146 & e.mode) && (!t.includes("x") || 73 & e.mode) ? 0 : 2;
				},
				mayLookup: function(e) {
					return K.nodePermissions(e, "x") || (e.node_ops.lookup ? 0 : 2);
				},
				mayCreate: function(e, t) {
					try {
						return K.lookupNode(e, t), 20;
					} catch {}
					return K.nodePermissions(e, "wx");
				},
				mayDelete: function(e, t, n) {
					var r;
					try {
						r = K.lookupNode(e, t);
					} catch (e) {
						return e.errno;
					}
					if (t = K.nodePermissions(e, "wx"), t) return t;
					if (n) {
						if (!K.isDir(r.mode)) return 54;
						if (K.isRoot(r) || K.getPath(r) === K.cwd()) return 10;
					} else if (K.isDir(r.mode)) return 31;
					return 0;
				},
				mayOpen: function(e, t) {
					return e ? K.isLink(e.mode) ? 32 : K.isDir(e.mode) && (K.flagsToPermissionString(t) !== "r" || 512 & t) ? 31 : K.nodePermissions(e, K.flagsToPermissionString(t)) : 44;
				},
				MAX_OPEN_FDS: 4096,
				nextfd: function() {
					for (var e = 0; e <= K.MAX_OPEN_FDS; e++) if (!K.streams[e]) return e;
					throw new K.ErrnoError(33);
				},
				getStreamChecked: function(e) {
					if (e = K.getStream(e), e) return e;
					throw new K.ErrnoError(8);
				},
				getStream: function(e) {
					return K.streams[e];
				},
				createStream: function(e) {
					var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : -1;
					return K.FSStream || (K.FSStream = function() {
						this.shared = {};
					}, K.FSStream.prototype = {}, Object.defineProperties(K.FSStream.prototype, {
						object: {
							get: function() {
								return this.node;
							},
							set: function(e) {
								this.node = e;
							}
						},
						isRead: { get: function() {
							return (2097155 & this.flags) != 1;
						} },
						isWrite: { get: function() {
							return !!(2097155 & this.flags);
						} },
						isAppend: { get: function() {
							return 1024 & this.flags;
						} },
						flags: {
							get: function() {
								return this.shared.flags;
							},
							set: function(e) {
								this.shared.flags = e;
							}
						},
						position: {
							get: function() {
								return this.shared.position;
							},
							set: function(e) {
								this.shared.position = e;
							}
						}
					})), e = Object.assign(new K.FSStream(), e), t == -1 && (t = K.nextfd()), e.fd = t, K.streams[t] = e;
				},
				closeStream: function(e) {
					K.streams[e] = null;
				},
				chrdev_stream_ops: {
					open: function(e) {
						var t, n = K.getDevice(e.node.rdev);
						e.stream_ops = n.stream_ops, (t = (n = e.stream_ops).open) != null && t.call(n, e);
					},
					llseek: function() {
						throw new K.ErrnoError(70);
					}
				},
				major: function(e) {
					return e >> 8;
				},
				minor: function(e) {
					return 255 & e;
				},
				makedev: function(e, t) {
					return e << 8 | t;
				},
				registerDevice: function(e, t) {
					K.devices[e] = { stream_ops: t };
				},
				getDevice: function(e) {
					return K.devices[e];
				},
				getMounts: function(e) {
					for (var t = [], n = [e]; n.length;) {
						var r = n.pop();
						t.push(r), n.push.apply(n, r.mounts);
					}
					return t;
				},
				syncfs: function(e, t) {
					typeof e == "function" && (t = e, e = !1), K.syncFSRequests++, 1 < K.syncFSRequests && oe(`warning: ${K.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
					var n = K.getMounts(K.root.mount), r = 0;
					function i(e) {
						return K.syncFSRequests--, t(e);
					}
					function a(e) {
						if (e) return a.errored ? void 0 : (a.errored = !0, i(e));
						++r >= n.length && i(null);
					}
					n.forEach(function(t) {
						if (!t.type.syncfs) return a(null);
						t.type.syncfs(t, e, a);
					});
				},
				mount: function(e, t, n) {
					var r, i = n === "/", a = !n;
					if (i && K.root) throw new K.ErrnoError(10);
					if (!i && !a) {
						if (a = K.lookupPath(n, { follow_mount: !1 }), n = a.path, r = a.node, K.isMountpoint(r)) throw new K.ErrnoError(10);
						if (!K.isDir(r.mode)) throw new K.ErrnoError(54);
					}
					return a = {
						type: e,
						opts: t,
						mountpoint: n,
						mounts: []
					}, t = e.mount(a), (t.mount = a).root = t, i ? K.root = t : r && (r.mounted = a, r.mount) && r.mount.mounts.push(a), t;
				},
				unmount: function(e) {
					if (e = K.lookupPath(e, { follow_mount: !1 }), !K.isMountpoint(e.node)) throw new K.ErrnoError(28);
					var e = e.node, t = e.mounted, n = K.getMounts(t), t = (Object.keys(K.nameTable).forEach(function(e) {
						for (var t = K.nameTable[e]; t;) {
							var r = t.name_next;
							n.includes(t.mount) && K.destroyNode(t), t = r;
						}
					}), e.mounted = null, e.mount.mounts.indexOf(t));
					e.mount.mounts.splice(t, 1);
				},
				lookup: function(e, t) {
					return e.node_ops.lookup(e, t);
				},
				mknod: function(e, t, n) {
					var r = K.lookupPath(e, { parent: !0 }).node, e = V.basename(e);
					if (!e || e === "." || e === "..") throw new K.ErrnoError(28);
					var i = K.mayCreate(r, e);
					if (i) throw new K.ErrnoError(i);
					if (r.node_ops.mknod) return r.node_ops.mknod(r, e, t, n);
					throw new K.ErrnoError(63);
				},
				create: function(e, t) {
					return K.mknod(e, t = (t = t === void 0 ? 438 : t) & 4095 | 32768, 0);
				},
				mkdir: function(e, t) {
					return K.mknod(e, t = (t = t === void 0 ? 511 : t) & 1023 | 16384, 0);
				},
				mkdirTree: function(e, t) {
					for (var n = e.split("/"), r = "", i = 0; i < n.length; ++i) if (n[i]) {
						r += "/" + n[i];
						try {
							K.mkdir(r, t);
						} catch (e) {
							if (e.errno != 20) throw e;
						}
					}
				},
				mkdev: function(e, t, n) {
					return n === void 0 && (n = t, t = 438), K.mknod(e, t |= 8192, n);
				},
				symlink: function(e, t) {
					if (!Ie.resolve(e)) throw new K.ErrnoError(44);
					var n = K.lookupPath(t, { parent: !0 }).node;
					if (!n) throw new K.ErrnoError(44);
					var t = V.basename(t), r = K.mayCreate(n, t);
					if (r) throw new K.ErrnoError(r);
					if (n.node_ops.symlink) return n.node_ops.symlink(n, t, e);
					throw new K.ErrnoError(63);
				},
				rename: function(e, t) {
					var n = V.dirname(e), r = V.dirname(t), i = V.basename(e), a = V.basename(t), o = K.lookupPath(e, { parent: !0 }), o = o.node, s = K.lookupPath(t, { parent: !0 }).node;
					if (!o || !s) throw new K.ErrnoError(44);
					if (o.mount !== s.mount) throw new K.ErrnoError(75);
					var c, l = K.lookupNode(o, i), e = Ie.relative(e, r);
					if (e.charAt(0) !== ".") throw new K.ErrnoError(28);
					if ((e = Ie.relative(t, n)).charAt(0) !== ".") throw new K.ErrnoError(55);
					try {
						c = K.lookupNode(s, a);
					} catch {}
					if (l !== c) {
						if (r = K.isDir(l.mode), t = K.mayDelete(o, i, r), t ||= c ? K.mayDelete(s, a, r) : K.mayCreate(s, a)) throw new K.ErrnoError(t);
						if (!o.node_ops.rename) throw new K.ErrnoError(63);
						if (K.isMountpoint(l) || c && K.isMountpoint(c)) throw new K.ErrnoError(10);
						if (s !== o && (t = K.nodePermissions(o, "w"))) throw new K.ErrnoError(t);
						K.hashRemoveNode(l);
						try {
							o.node_ops.rename(l, s, a);
						} catch (e) {
							throw e;
						} finally {
							K.hashAddNode(l);
						}
					}
				},
				rmdir: function(e) {
					var t = K.lookupPath(e, { parent: !0 }).node, e = V.basename(e), n = K.lookupNode(t, e), r = K.mayDelete(t, e, !0);
					if (r) throw new K.ErrnoError(r);
					if (!t.node_ops.rmdir) throw new K.ErrnoError(63);
					if (K.isMountpoint(n)) throw new K.ErrnoError(10);
					t.node_ops.rmdir(t, e), K.destroyNode(n);
				},
				readdir: function(e) {
					if (e = K.lookupPath(e, { follow: !0 }).node, e.node_ops.readdir) return e.node_ops.readdir(e);
					throw new K.ErrnoError(54);
				},
				unlink: function(e) {
					var t = K.lookupPath(e, { parent: !0 }).node;
					if (!t) throw new K.ErrnoError(44);
					var e = V.basename(e), n = K.lookupNode(t, e), r = K.mayDelete(t, e, !1);
					if (r) throw new K.ErrnoError(r);
					if (!t.node_ops.unlink) throw new K.ErrnoError(63);
					if (K.isMountpoint(n)) throw new K.ErrnoError(10);
					t.node_ops.unlink(t, e), K.destroyNode(n);
				},
				readlink: function(e) {
					if (e = K.lookupPath(e).node, !e) throw new K.ErrnoError(44);
					if (e.node_ops.readlink) return Ie.resolve(K.getPath(e.parent), e.node_ops.readlink(e));
					throw new K.ErrnoError(28);
				},
				stat: function(e, t) {
					if (e = K.lookupPath(e, { follow: !t }).node, !e) throw new K.ErrnoError(44);
					if (e.node_ops.getattr) return e.node_ops.getattr(e);
					throw new K.ErrnoError(63);
				},
				lstat: function(e) {
					return K.stat(e, !0);
				},
				chmod: function(e, t, n) {
					if (!(n = typeof e == "string" ? K.lookupPath(e, { follow: !n }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					n.node_ops.setattr(n, {
						mode: 4095 & t | -4096 & n.mode,
						timestamp: Date.now()
					});
				},
				lchmod: function(e, t) {
					K.chmod(e, t, !0);
				},
				fchmod: function(e, t) {
					e = K.getStreamChecked(e), K.chmod(e.node, t);
				},
				chown: function(e, t, n, r) {
					if (!(r = typeof e == "string" ? K.lookupPath(e, { follow: !r }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					r.node_ops.setattr(r, { timestamp: Date.now() });
				},
				lchown: function(e, t, n) {
					K.chown(e, t, n, !0);
				},
				fchown: function(e, t, n) {
					e = K.getStreamChecked(e), K.chown(e.node, t, n);
				},
				truncate: function(e, t) {
					if (t < 0) throw new K.ErrnoError(28);
					if (!(e = typeof e == "string" ? K.lookupPath(e, { follow: !0 }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					if (K.isDir(e.mode)) throw new K.ErrnoError(31);
					if (!K.isFile(e.mode)) throw new K.ErrnoError(28);
					var n = K.nodePermissions(e, "w");
					if (n) throw new K.ErrnoError(n);
					e.node_ops.setattr(e, {
						size: t,
						timestamp: Date.now()
					});
				},
				ftruncate: function(e, t) {
					if (e = K.getStreamChecked(e), !(2097155 & e.flags)) throw new K.ErrnoError(28);
					K.truncate(e.node, t);
				},
				utime: function(e, t, n) {
					e = K.lookupPath(e, { follow: !0 }).node, e.node_ops.setattr(e, { timestamp: Math.max(t, n) });
				},
				open: function(e, t, r) {
					if (e === "") throw new K.ErrnoError(44);
					if (r = r === void 0 ? 438 : r, r = 64 & (t = typeof t == "string" ? function(e) {
						var t = {
							r: 0,
							"r+": 2,
							w: 577,
							"w+": 578,
							a: 1089,
							"a+": 1090
						}[e];
						if (t === void 0) throw Error(`Unknown file open mode: ${e}`);
						return t;
					}(t) : t) ? 4095 & r | 32768 : 0, n(e) == "object") i = e;
					else {
						e = V.normalize(e);
						try {
							var i = K.lookupPath(e, { follow: !(131072 & t) }).node;
						} catch {}
					}
					var a = !1;
					if (64 & t) {
						if (i) {
							if (128 & t) throw new K.ErrnoError(20);
						} else i = K.mknod(e, r, 0), a = !0;
					}
					if (!i) throw new K.ErrnoError(44);
					if (K.isChrdev(i.mode) && (t &= -513), 65536 & t && !K.isDir(i.mode)) throw new K.ErrnoError(54);
					if (!a && (r = K.mayOpen(i, t), r)) throw new K.ErrnoError(r);
					return 512 & t && !a && K.truncate(i, 0), t &= -131713, r = K.createStream({
						node: i,
						path: K.getPath(i),
						flags: t,
						seekable: !0,
						position: 0,
						stream_ops: i.stream_ops,
						ungotten: [],
						error: !1
					}), r.stream_ops.open && r.stream_ops.open(r), !m.logReadFiles || 1 & t || (K.readFiles ||= {}, e in K.readFiles) || (K.readFiles[e] = 1), r;
				},
				close: function(e) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					e.getdents &&= null;
					try {
						e.stream_ops.close && e.stream_ops.close(e);
					} catch (e) {
						throw e;
					} finally {
						K.closeStream(e.fd);
					}
					e.fd = null;
				},
				isClosed: function(e) {
					return e.fd === null;
				},
				llseek: function(e, t, n) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					if (!e.seekable || !e.stream_ops.llseek) throw new K.ErrnoError(70);
					if (n != 0 && n != 1 && n != 2) throw new K.ErrnoError(28);
					return e.position = e.stream_ops.llseek(e, t, n), e.ungotten = [], e.position;
				},
				read: function(e, t, n, r, i) {
					if (r < 0 || i < 0) throw new K.ErrnoError(28);
					if (K.isClosed(e) || (2097155 & e.flags) == 1) throw new K.ErrnoError(8);
					if (K.isDir(e.node.mode)) throw new K.ErrnoError(31);
					if (!e.stream_ops.read) throw new K.ErrnoError(28);
					var a = i !== void 0;
					if (a) {
						if (!e.seekable) throw new K.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.read(e, t, n, r, i), a || (e.position += t), t;
				},
				write: function(e, t, n, r, i, a) {
					if (r < 0 || i < 0) throw new K.ErrnoError(28);
					if (K.isClosed(e) || !(2097155 & e.flags)) throw new K.ErrnoError(8);
					if (K.isDir(e.node.mode)) throw new K.ErrnoError(31);
					if (!e.stream_ops.write) throw new K.ErrnoError(28);
					e.seekable && 1024 & e.flags && K.llseek(e, 0, 2);
					var o = i !== void 0;
					if (o) {
						if (!e.seekable) throw new K.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.write(e, t, n, r, i, a), o || (e.position += t), t;
				},
				allocate: function(e, t, n) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					if (t < 0 || n <= 0) throw new K.ErrnoError(28);
					if (!(2097155 & e.flags)) throw new K.ErrnoError(8);
					if (!K.isFile(e.node.mode) && !K.isDir(e.node.mode)) throw new K.ErrnoError(43);
					if (!e.stream_ops.allocate) throw new K.ErrnoError(138);
					e.stream_ops.allocate(e, t, n);
				},
				mmap: function(e, t, n, r, i) {
					if (2 & r && !(2 & i) && (2097155 & e.flags) != 2 || (2097155 & e.flags) == 1) throw new K.ErrnoError(2);
					if (e.stream_ops.mmap) return e.stream_ops.mmap(e, t, n, r, i);
					throw new K.ErrnoError(43);
				},
				msync: function(e, t, n, r, i) {
					return e.stream_ops.msync ? e.stream_ops.msync(e, t, n, r, i) : 0;
				},
				munmap: function(e) {
					return 0;
				},
				ioctl: function(e, t, n) {
					if (e.stream_ops.ioctl) return e.stream_ops.ioctl(e, t, n);
					throw new K.ErrnoError(59);
				},
				readFile: function(e) {
					var t, n = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : {};
					if (n.flags = n.flags || 0, n.encoding = n.encoding || "binary", n.encoding !== "utf8" && n.encoding !== "binary") throw Error(`Invalid encoding type "${n.encoding}"`);
					var r = K.open(e, n.flags), e = K.stat(e).size, i = new Uint8Array(e);
					return K.read(r, i, 0, e, 0), n.encoding === "utf8" ? t = Ee(i, 0) : n.encoding === "binary" && (t = i), K.close(r), t;
				},
				writeFile: function(e, t) {
					var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : {}, e = (n.flags = n.flags || 577, K.open(e, n.flags, n.mode));
					if (typeof t == "string") {
						var r = new Uint8Array(Re(t) + 1), i = ze(t, r, 0, r.length);
						K.write(e, r, 0, i, void 0, n.canOwn);
					} else {
						if (!ArrayBuffer.isView(t)) throw Error("Unsupported data type");
						K.write(e, t, 0, t.byteLength, void 0, n.canOwn);
					}
					K.close(e);
				},
				cwd: function() {
					return K.currentPath;
				},
				chdir: function(e) {
					if (e = K.lookupPath(e, { follow: !0 }), e.node === null) throw new K.ErrnoError(44);
					if (!K.isDir(e.node.mode)) throw new K.ErrnoError(54);
					var t = K.nodePermissions(e.node, "x");
					if (t) throw new K.ErrnoError(t);
					K.currentPath = e.path;
				},
				createDefaultDirectories: function() {
					K.mkdir("/tmp"), K.mkdir("/home"), K.mkdir("/home/web_user");
				},
				createDefaultDevices: function() {
					K.mkdir("/dev"), K.registerDevice(K.makedev(1, 3), {
						read: function() {
							return 0;
						},
						write: function(e, t, n, r, i) {
							return r;
						}
					}), K.mkdev("/dev/null", K.makedev(1, 3)), Ue.register(K.makedev(5, 0), Ue.default_tty_ops), Ue.register(K.makedev(6, 0), Ue.default_tty1_ops), K.mkdev("/dev/tty", K.makedev(5, 0)), K.mkdev("/dev/tty1", K.makedev(6, 0));
					function e() {
						return n === 0 && (n = Fe(t).byteLength), t[--n];
					}
					var t = /* @__PURE__ */ new Uint8Array(1024), n = 0;
					K.createDevice("/dev", "random", e), K.createDevice("/dev", "urandom", e), K.mkdir("/dev/shm"), K.mkdir("/dev/shm/tmp");
				},
				createSpecialDirectories: function() {
					K.mkdir("/proc");
					var e = K.mkdir("/proc/self");
					K.mkdir("/proc/self/fd"), K.mount({ mount: function() {
						var t = K.createNode(e, "fd", 16895, 73);
						return t.node_ops = { lookup: function(e, t) {
							var n = K.getStreamChecked(+t), t = {
								parent: null,
								mount: { mountpoint: "fake" },
								node_ops: { readlink: function() {
									return n.path;
								} }
							};
							return t.parent = t;
						} }, t;
					} }, {}, "/proc/self/fd");
				},
				createStandardStreams: function() {
					m.stdin ? K.createDevice("/dev", "stdin", m.stdin) : K.symlink("/dev/tty", "/dev/stdin"), m.stdout ? K.createDevice("/dev", "stdout", null, m.stdout) : K.symlink("/dev/tty", "/dev/stdout"), m.stderr ? K.createDevice("/dev", "stderr", null, m.stderr) : K.symlink("/dev/tty1", "/dev/stderr"), K.open("/dev/stdin", 0), K.open("/dev/stdout", 1), K.open("/dev/stderr", 1);
				},
				ensureErrnoError: function() {
					K.ErrnoError || (K.ErrnoError = function(e, t) {
						this.name = "ErrnoError", this.node = t, this.setErrno = function(e) {
							this.errno = e;
						}, this.setErrno(e), this.message = "FS error";
					}, K.ErrnoError.prototype = /* @__PURE__ */ Error(), K.ErrnoError.prototype.constructor = K.ErrnoError, [44].forEach(function(e) {
						K.genericErrors[e] = new K.ErrnoError(e), K.genericErrors[e].stack = "<generic error, no stack>";
					}));
				},
				staticInit: function() {
					K.ensureErrnoError(), K.nameTable = Array(4096), K.mount(H, {}, "/"), K.createDefaultDirectories(), K.createDefaultDevices(), K.createSpecialDirectories(), K.filesystems = {
						MEMFS: H,
						NODEFS: W,
						WORKERFS: G
					};
				},
				init: function(e, t, n) {
					K.init.initialized = !0, K.ensureErrnoError(), m.stdin = e || m.stdin, m.stdout = t || m.stdout, m.stderr = n || m.stderr, K.createStandardStreams();
				},
				quit: function() {
					K.init.initialized = !1;
					for (var e = 0; e < K.streams.length; e++) {
						var t = K.streams[e];
						t && K.close(t);
					}
				},
				findObject: function(e, t) {
					return e = K.analyzePath(e, t), e.exists ? e.object : null;
				},
				analyzePath: function(e, t) {
					try {
						e = (r = K.lookupPath(e, { follow: !t })).path;
					} catch {}
					var n = {
						isRoot: !1,
						exists: !1,
						error: 0,
						name: null,
						path: null,
						object: null,
						parentExists: !1,
						parentPath: null,
						parentObject: null
					};
					try {
						var r = K.lookupPath(e, { parent: !0 });
						n.parentExists = !0, n.parentPath = r.path, n.parentObject = r.node, n.name = V.basename(e), r = K.lookupPath(e, { follow: !t }), n.exists = !0, n.path = r.path, n.object = r.node, n.name = r.node.name, n.isRoot = r.path === "/";
					} catch (e) {
						n.error = e.errno;
					}
					return n;
				},
				createPath: function(e, t, n, r) {
					e = typeof e == "string" ? e : K.getPath(e);
					for (var i = t.split("/").reverse(); i.length;) {
						var a = i.pop();
						if (a) {
							var o = V.join2(e, a);
							try {
								K.mkdir(o);
							} catch {}
							e = o;
						}
					}
					return o;
				},
				createFile: function(e, t, n, r, i) {
					return e = V.join2(typeof e == "string" ? e : K.getPath(e), t), t = He(r, i), K.create(e, t);
				},
				createDataFile: function(e, t, n, r, i, a) {
					var o = t, t = (e && (e = typeof e == "string" ? e : K.getPath(e), o = t ? V.join2(e, t) : e), He(r, i)), e = K.create(o, t);
					if (n) {
						if (typeof n == "string") {
							for (var s = Array(n.length), c = 0, l = n.length; c < l; ++c) s[c] = n.charCodeAt(c);
							n = s;
						}
						K.chmod(e, 146 | t), r = K.open(e, 577), K.write(r, n, 0, n.length, 0, a), K.close(r), K.chmod(e, t);
					}
				},
				createDevice: function(e, t, n, r) {
					var e = V.join2(typeof e == "string" ? e : K.getPath(e), t), t = He(!!n, !!r), i = (K.createDevice.major || (K.createDevice.major = 64), K.makedev(K.createDevice.major++, 0));
					return K.registerDevice(i, {
						open: function(e) {
							e.seekable = !1;
						},
						close: function(e) {
							var t;
							r != null && (t = r.buffer) != null && t.length && r(10);
						},
						read: function(e, t, r, i, a) {
							for (var o, s = 0, c = 0; c < i; c++) {
								try {
									o = n();
								} catch {
									throw new K.ErrnoError(29);
								}
								if (o === void 0 && s === 0) throw new K.ErrnoError(6);
								if (o == null) break;
								s++, t[r + c] = o;
							}
							return s && (e.node.timestamp = Date.now()), s;
						},
						write: function(e, t, n, i, a) {
							for (var o = 0; o < i; o++) try {
								r(t[n + o]);
							} catch {
								throw new K.ErrnoError(29);
							}
							return i && (e.node.timestamp = Date.now()), o;
						}
					}), K.mkdev(e, t, i);
				},
				forceLoadFile: function(e) {
					if (e.isDevice || e.isFolder || e.link || e.contents) return !0;
					if (typeof XMLHttpRequest < "u") throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
					if (!b) throw Error("Cannot load without read() or XMLHttpRequest.");
					try {
						e.contents = Be(b(e.url), !0), e.usedBytes = e.contents.length;
					} catch {
						throw new K.ErrnoError(29);
					}
				},
				createLazyFile: function(e, t, n, r, i) {
					function a() {
						this.lengthKnown = !1, this.chunks = [];
					}
					if (a.prototype.get = function(e) {
						var t;
						if (!(e > this.length - 1 || e < 0)) return t = e % this.chunkSize, e = e / this.chunkSize | 0, this.getter(e)[t];
					}, a.prototype.setDataGetter = function(e) {
						this.getter = e;
					}, a.prototype.cacheLength = function() {
						var e = new XMLHttpRequest();
						if (e.open("HEAD", n, !1), e.send(null), !(200 <= e.status && e.status < 300 || e.status === 304)) throw Error("Couldn't load " + n + ". Status: " + e.status);
						var t, r = Number(e.getResponseHeader("Content-length")), i = (t = e.getResponseHeader("Accept-Ranges")) && t === "bytes", e = (t = e.getResponseHeader("Content-Encoding")) && t === "gzip", a = 1048576, o = (i || (a = r), this);
						o.setDataGetter(function(e) {
							var t = e * a, i = (e + 1) * a - 1, i = Math.min(i, r - 1);
							if (o.chunks[e] === void 0 && (o.chunks[e] = function(e, t) {
								if (t < e) throw Error("invalid range (" + e + ", " + t + ") or no bytes requested!");
								if (r - 1 < t) throw Error("only " + r + " bytes available! programmer error!");
								var i = new XMLHttpRequest();
								if (i.open("GET", n, !1), r !== a && i.setRequestHeader("Range", "bytes=" + e + "-" + t), i.responseType = "arraybuffer", i.overrideMimeType && i.overrideMimeType("text/plain; charset=x-user-defined"), i.send(null), 200 <= i.status && i.status < 300 || i.status === 304) return i.response === void 0 ? Be(i.responseText || "", !0) : new Uint8Array(i.response || []);
								throw Error("Couldn't load " + n + ". Status: " + i.status);
							}(t, i)), o.chunks[e] === void 0) throw Error("doXHR failed!");
							return o.chunks[e];
						}), !e && r || (a = r = 1, r = this.getter(0).length, a = r, ae("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = r, this._chunkSize = a, this.lengthKnown = !0;
					}, typeof XMLHttpRequest < "u") {
						if (!te) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
						var o = new a(), o = (Object.defineProperties(o, {
							length: { get: function() {
								return this.lengthKnown || this.cacheLength(), this._length;
							} },
							chunkSize: { get: function() {
								return this.lengthKnown || this.cacheLength(), this._chunkSize;
							} }
						}), {
							isDevice: !1,
							contents: o
						});
					} else o = {
						isDevice: !1,
						url: n
					};
					var s = K.createFile(e, t, o, r, i), c = (o.contents ? s.contents = o.contents : o.url && (s.contents = null, s.url = o.url), Object.defineProperties(s, { usedBytes: { get: function() {
						return this.contents.length;
					} } }), {});
					function l(e, t, n, r, i) {
						var a = e.node.contents;
						if (i >= a.length) return 0;
						var o = Math.min(a.length - i, r);
						if (a.slice) for (var s = 0; s < o; s++) t[n + s] = a[i + s];
						else for (s = 0; s < o; s++) t[n + s] = a.get(i + s);
						return o;
					}
					return Object.keys(s.stream_ops).forEach(function(e) {
						var t = s.stream_ops[e];
						c[e] = function() {
							return K.forceLoadFile(s), t.apply(null, arguments);
						};
					}), c.read = function(e, t, n, r, i) {
						return K.forceLoadFile(s), l(e, t, n, r, i);
					}, c.mmap = function(e, t, n, r, i) {
						K.forceLoadFile(s);
						var a = Ve(t);
						if (a) return l(e, A, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new K.ErrnoError(48);
					}, s.stream_ops = c, s;
				}
			}, q = {
				DEFAULT_POLLMASK: 5,
				calculateAt: function(e, t, n) {
					if (V.isAbs(t)) return t;
					if (e = e === -100 ? K.cwd() : q.getStreamFromFD(e).path, t.length != 0) return V.join2(e, t);
					if (n) return e;
					throw new K.ErrnoError(44);
				},
				doStat: function(e, t, n) {
					try {
						var r = e(t);
					} catch (e) {
						if (e && e.node && V.normalize(t) !== V.normalize(K.getPath(e.node))) return -54;
						throw e;
					}
					M[n >> 2] = r.dev, M[n + 4 >> 2] = r.mode, N[n + 8 >> 2] = r.nlink, M[n + 12 >> 2] = r.uid, M[n + 16 >> 2] = r.gid, M[n + 20 >> 2] = r.rdev, I = [r.size >>> 0, (F = r.size, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[n + 24 >> 2] = I[0], M[n + 28 >> 2] = I[1], M[n + 32 >> 2] = 4096, M[n + 36 >> 2] = r.blocks;
					var e = r.atime.getTime(), t = r.mtime.getTime(), i = r.ctime.getTime();
					return I = [Math.floor(e / 1e3) >>> 0, (F = Math.floor(e / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[n + 40 >> 2] = I[0], M[n + 44 >> 2] = I[1], N[n + 48 >> 2] = e % 1e3 * 1e3, I = [Math.floor(t / 1e3) >>> 0, (F = Math.floor(t / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[n + 56 >> 2] = I[0], M[n + 60 >> 2] = I[1], N[n + 64 >> 2] = t % 1e3 * 1e3, I = [Math.floor(i / 1e3) >>> 0, (F = Math.floor(i / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[n + 72 >> 2] = I[0], M[n + 76 >> 2] = I[1], N[n + 80 >> 2] = i % 1e3 * 1e3, I = [r.ino >>> 0, (F = r.ino, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[n + 88 >> 2] = I[0], M[n + 92 >> 2] = I[1], 0;
				},
				doMsync: function(e, t, n, r, i) {
					if (!K.isFile(t.node.mode)) throw new K.ErrnoError(43);
					if (2 & r) return 0;
					e = j.slice(e, e + n), K.msync(t, e, i, n, r);
				},
				varargs: void 0,
				get: function() {
					var e = M[q.varargs >> 2];
					return q.varargs += 4, e;
				},
				getp: function() {
					return q.get();
				},
				getStr: function(e) {
					return R(e);
				},
				getStreamFromFD: function(e) {
					return K.getStreamChecked(e);
				}
			};
			function Ge(e, t) {
				return t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 4294967296 * t : NaN;
			}
			function Ke(e) {
				M[Dt() >> 2] = e;
			}
			var qe = function(e, t, n) {
				return ze(e, j, t, n);
			}, J = {
				BUCKET_BUFFER_SIZE: 8192,
				mount: function(e) {
					return K.createNode(null, "/", 16895, 0);
				},
				createPipe: function() {
					var e = {
						buckets: [],
						refcnt: 2
					}, t = (e.buckets.push({
						buffer: new Uint8Array(J.BUCKET_BUFFER_SIZE),
						offset: 0,
						roffset: 0
					}), J.nextname()), n = J.nextname(), r = K.createNode(J.root, t, 4096, 0), i = K.createNode(J.root, n, 4096, 0), e = (r.pipe = e, i.pipe = e, K.createStream({
						path: t,
						node: r,
						flags: 0,
						seekable: !1,
						stream_ops: J.stream_ops
					})), t = (r.stream = e, K.createStream({
						path: n,
						node: i,
						flags: 1,
						seekable: !1,
						stream_ops: J.stream_ops
					}));
					return i.stream = t, {
						readable_fd: e.fd,
						writable_fd: t.fd
					};
				},
				stream_ops: {
					poll: function(e) {
						var t = e.node.pipe;
						if ((2097155 & e.flags) == 1) return 260;
						if (0 < t.buckets.length) for (var n = 0; n < t.buckets.length; n++) {
							var r = t.buckets[n];
							if (0 < r.offset - r.roffset) return 65;
						}
						return 0;
					},
					ioctl: function(e, t, n) {
						return 28;
					},
					fsync: function(e) {
						return 28;
					},
					read: function(e, t, n, r, i) {
						for (var a = e.node.pipe, o = 0, s = 0; s < a.buckets.length; s++) {
							var c = a.buckets[s];
							o += c.offset - c.roffset;
						}
						var l = t.subarray(n, n + r);
						if (r <= 0) return 0;
						if (o == 0) throw new K.ErrnoError(6);
						for (var u = Math.min(o, r), e = u, d = 0, s = 0; s < a.buckets.length; s++) {
							var f = a.buckets[s], p = f.offset - f.roffset;
							if (u <= p) {
								var m = f.buffer.subarray(f.roffset, f.offset);
								u < p ? (m = m.subarray(0, u), f.roffset += u) : d++, l.set(m);
								break;
							}
							m = f.buffer.subarray(f.roffset, f.offset), l.set(m), l = l.subarray(m.byteLength), u -= m.byteLength, d++;
						}
						return d && d == a.buckets.length && (a.buckets[--d].offset = 0, a.buckets[d].roffset = 0), a.buckets.splice(0, d), e;
					},
					write: function(e, t, n, r, i) {
						var a = e.node.pipe, o = t.subarray(n, n + r), e = o.byteLength;
						if (e <= 0) return 0;
						if (t = null, a.buckets.length == 0 ? (t = {
							buffer: new Uint8Array(J.BUCKET_BUFFER_SIZE),
							offset: 0,
							roffset: 0
						}, a.buckets.push(t)) : t = a.buckets[a.buckets.length - 1], ce(t.offset <= J.BUCKET_BUFFER_SIZE), n = J.BUCKET_BUFFER_SIZE - t.offset, e <= n) t.buffer.set(o, t.offset), t.offset += e;
						else {
							0 < n && (t.buffer.set(o.subarray(0, n), t.offset), t.offset += n, o = o.subarray(n, o.byteLength));
							for (var s = o.byteLength / J.BUCKET_BUFFER_SIZE | 0, r = o.byteLength % J.BUCKET_BUFFER_SIZE, c = 0; c < s; c++) {
								var l = {
									buffer: new Uint8Array(J.BUCKET_BUFFER_SIZE),
									offset: J.BUCKET_BUFFER_SIZE,
									roffset: 0
								};
								a.buckets.push(l), l.buffer.set(o.subarray(0, J.BUCKET_BUFFER_SIZE)), o = o.subarray(J.BUCKET_BUFFER_SIZE, o.byteLength);
							}
							0 < r && (l = {
								buffer: new Uint8Array(J.BUCKET_BUFFER_SIZE),
								offset: o.byteLength,
								roffset: 0
							}, a.buckets.push(l), l.buffer.set(o));
						}
						return e;
					},
					close: function(e) {
						e = e.node.pipe, e.refcnt--, e.refcnt === 0 && (e.buckets = null);
					}
				},
				nextname: function() {
					return J.nextname.current || (J.nextname.current = 0), "pipe[" + J.nextname.current++ + "]";
				}
			};
			function Je(e) {
				return N[e >> 2] + 4294967296 * M[e + 4 >> 2];
			}
			function Ye(e) {
				return (Xe(e.getFullYear()) ? Ze : Qe)[e.getMonth()] + e.getDate() - 1;
			}
			var Xe = function(e) {
				return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
			}, Ze = [
				0,
				31,
				60,
				91,
				121,
				152,
				182,
				213,
				244,
				274,
				305,
				335
			], Qe = [
				0,
				31,
				59,
				90,
				120,
				151,
				181,
				212,
				243,
				273,
				304,
				334
			];
			function $e(e) {
				var t = Re(e) + 1, n = Ot(t);
				return n && qe(e, n, t), n;
			}
			function et() {
				return 2147483648;
			}
			function tt() {
				if (!tt.strings) {
					var e = {
						USER: "web_user",
						LOGNAME: "web_user",
						PATH: "/",
						PWD: "/",
						HOME: "/home/web_user",
						LANG: ((typeof navigator > "u" ? "undefined" : n(navigator)) == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
						_: st()
					};
					for (t in ot) ot[t] === void 0 ? delete e[t] : e[t] = ot[t];
					var t, r = [];
					for (t in e) r.push(`${t}=${e[t]}`);
					tt.strings = r;
				}
				return tt.strings;
			}
			function nt(e) {
				var t;
				lt() || ((t = m.onExit) != null && t.call(m, e), se = !0), w(e, new Ce(e));
			}
			function rt(e, t) {
				nt(e);
			}
			var it = et, at = function() {
				return performance.now();
			}, ot = {}, st = function() {
				return C || "./this.program";
			}, ct = 0, lt = function() {
				return Te || 0 < ct;
			};
			function ut(e, t, n, r) {
				for (var i = 0, a = 0; a < n; a++) {
					var o = N[t >> 2], s = N[t + 4 >> 2], o = (t += 8, K.read(e, A, o, s, r));
					if (o < 0) return -1;
					if (i += o, o < s) break;
					r !== void 0 && (r += o);
				}
				return i;
			}
			function dt(e, t) {
				A.set(e, t);
			}
			function ft(e, t, n, r) {
				var i = N[r + 40 >> 2], a = {
					tm_sec: M[r >> 2],
					tm_min: M[r + 4 >> 2],
					tm_hour: M[r + 8 >> 2],
					tm_mday: M[r + 12 >> 2],
					tm_mon: M[r + 16 >> 2],
					tm_year: M[r + 20 >> 2],
					tm_wday: M[r + 24 >> 2],
					tm_yday: M[r + 28 >> 2],
					tm_isdst: M[r + 32 >> 2],
					tm_gmtoff: M[r + 36 >> 2],
					tm_zone: i ? R(i) : ""
				}, o = R(n), s = {
					"%c": "%a %b %d %H:%M:%S %Y",
					"%D": "%m/%d/%y",
					"%F": "%Y-%m-%d",
					"%h": "%b",
					"%r": "%I:%M:%S %p",
					"%R": "%H:%M",
					"%T": "%H:%M:%S",
					"%x": "%m/%d/%y",
					"%X": "%H:%M:%S",
					"%Ec": "%c",
					"%EC": "%C",
					"%Ex": "%m/%d/%y",
					"%EX": "%H:%M:%S",
					"%Ey": "%y",
					"%EY": "%Y",
					"%Od": "%d",
					"%Oe": "%e",
					"%OH": "%H",
					"%OI": "%I",
					"%Om": "%m",
					"%OM": "%M",
					"%OS": "%S",
					"%Ou": "%u",
					"%OU": "%U",
					"%OV": "%V",
					"%Ow": "%w",
					"%OW": "%W",
					"%Oy": "%y"
				};
				for (h in s) o = o.replace(new RegExp(h, "g"), s[h]);
				var c = [
					"Sunday",
					"Monday",
					"Tuesday",
					"Wednesday",
					"Thursday",
					"Friday",
					"Saturday"
				], l = [
					"January",
					"February",
					"March",
					"April",
					"May",
					"June",
					"July",
					"August",
					"September",
					"October",
					"November",
					"December"
				];
				function u(e, t, n) {
					for (var r = typeof e == "number" ? e.toString() : e || ""; r.length < t;) r = n[0] + r;
					return r;
				}
				function d(e, t) {
					return u(e, t, "0");
				}
				function f(e, t) {
					function n(e) {
						return e < 0 ? -1 : +(0 < e);
					}
					var r;
					return r = (r = n(e.getFullYear() - t.getFullYear())) === 0 && (r = n(e.getMonth() - t.getMonth())) === 0 ? n(e.getDate() - t.getDate()) : r;
				}
				function p(e) {
					switch (e.getDay()) {
						case 0: return new Date(e.getFullYear() - 1, 11, 29);
						case 1: return e;
						case 2: return new Date(e.getFullYear(), 0, 3);
						case 3: return new Date(e.getFullYear(), 0, 2);
						case 4: return new Date(e.getFullYear(), 0, 1);
						case 5: return new Date(e.getFullYear() - 1, 11, 31);
						case 6: return new Date(e.getFullYear() - 1, 11, 30);
					}
				}
				function m(e) {
					var e = function(e, t) {
						for (var n = new Date(e.getTime()); 0 < t;) {
							var r = Xe(n.getFullYear()), i = n.getMonth(), r = (r ? yt : bt)[i];
							if (!(t > r - n.getDate())) return n.setDate(n.getDate() + t), n;
							t -= r - n.getDate() + 1, n.setDate(1), i < 11 ? n.setMonth(i + 1) : (n.setMonth(0), n.setFullYear(n.getFullYear() + 1));
						}
						return n;
					}(new Date(e.tm_year + 1900, 0, 1), e.tm_yday), t = new Date(e.getFullYear(), 0, 4), n = new Date(e.getFullYear() + 1, 0, 4), t = p(t), n = p(n);
					return f(t, e) <= 0 ? f(n, e) <= 0 ? e.getFullYear() + 1 : e.getFullYear() : e.getFullYear() - 1;
				}
				var h, g = {
					"%a": function(e) {
						return c[e.tm_wday].substring(0, 3);
					},
					"%A": function(e) {
						return c[e.tm_wday];
					},
					"%b": function(e) {
						return l[e.tm_mon].substring(0, 3);
					},
					"%B": function(e) {
						return l[e.tm_mon];
					},
					"%C": function(e) {
						return d((e.tm_year + 1900) / 100 | 0, 2);
					},
					"%d": function(e) {
						return d(e.tm_mday, 2);
					},
					"%e": function(e) {
						return u(e.tm_mday, 2, " ");
					},
					"%g": function(e) {
						return m(e).toString().substring(2);
					},
					"%G": m,
					"%H": function(e) {
						return d(e.tm_hour, 2);
					},
					"%I": function(e) {
						return e = e.tm_hour, e == 0 ? e = 12 : 12 < e && (e -= 12), d(e, 2);
					},
					"%j": function(e) {
						return d(e.tm_mday + function(e, t) {
							for (var n = 0, r = 0; r <= t; n += e[r++]);
							return n;
						}(Xe(e.tm_year + 1900) ? yt : bt, e.tm_mon - 1), 3);
					},
					"%m": function(e) {
						return d(e.tm_mon + 1, 2);
					},
					"%M": function(e) {
						return d(e.tm_min, 2);
					},
					"%n": function() {
						return "\n";
					},
					"%p": function(e) {
						return 0 <= e.tm_hour && e.tm_hour < 12 ? "AM" : "PM";
					},
					"%S": function(e) {
						return d(e.tm_sec, 2);
					},
					"%t": function() {
						return "	";
					},
					"%u": function(e) {
						return e.tm_wday || 7;
					},
					"%U": function(e) {
						return e = e.tm_yday + 7 - e.tm_wday, d(Math.floor(e / 7), 2);
					},
					"%V": function(e) {
						var t, n = Math.floor((e.tm_yday + 7 - (e.tm_wday + 6) % 7) / 7);
						return (e.tm_wday + 371 - e.tm_yday - 2) % 7 <= 2 && n++, n ? n != 53 || (t = (e.tm_wday + 371 - e.tm_yday) % 7) == 4 || t == 3 && Xe(e.tm_year) || (n = 1) : (n = 52, ((t = (e.tm_wday + 7 - e.tm_yday - 1) % 7) == 4 || t == 5 && Xe(e.tm_year % 400 - 1)) && n++), d(n, 2);
					},
					"%w": function(e) {
						return e.tm_wday;
					},
					"%W": function(e) {
						return e = e.tm_yday + 7 - (e.tm_wday + 6) % 7, d(Math.floor(e / 7), 2);
					},
					"%y": function(e) {
						return (e.tm_year + 1900).toString().substring(2);
					},
					"%Y": function(e) {
						return e.tm_year + 1900;
					},
					"%z": function(e) {
						var t = 0 <= (e = e.tm_gmtoff), e = Math.abs(e) / 60;
						return (t ? "+" : "-") + String("0000" + (e / 60 * 100 + e % 60)).slice(-4);
					},
					"%Z": function(e) {
						return e.tm_zone;
					},
					"%%": function() {
						return "%";
					}
				}, o = o.replace(/%%/g, "\0\0");
				for (h in g) o.includes(h) && (o = o.replace(new RegExp(h, "g"), g[h](a)));
				return (r = Be(o = o.replace(/\0\0/g, "%"), !1)).length > t ? 0 : (dt(r, e), r.length - 1);
			}
			function pt(e) {
				return m["_" + e];
			}
			function mt(e, t, n, r, i) {
				var a = {
					string: function(e) {
						var t, n, r = 0;
						return e != null && e !== 0 && (t = Re(e = e) + 1, n = jt(t), qe(e, n, t), r = n), r;
					},
					array: function(e) {
						var t = jt(e.length);
						return dt(e, t), t;
					}
				}, e = pt(e), o = [], s = 0;
				if (r) for (var c = 0; c < r.length; c++) {
					var l = a[n[c]];
					l ? (s === 0 && (s = Z()), o[c] = l(r[c])) : o[c] = r[c];
				}
				return e = e = e.apply(null, o), s !== 0 && Q(s), e = e, t === "string" ? R(e) : t === "boolean" ? !!e : e;
			}
			function ht(e, t) {
				De.set(e, t), ke[e] = De.get(e);
			}
			function gt(e, t, n, r) {
				this.parent = e ||= this, this.mount = e.mount, this.mounted = null, this.id = K.nextInode++, this.name = t, this.mode = n, this.node_ops = {}, this.stream_ops = {}, this.rdev = r;
			}
			var _t, vt, yt = [
				31,
				29,
				31,
				30,
				31,
				30,
				31,
				31,
				30,
				31,
				30,
				31
			], bt = [
				31,
				28,
				31,
				30,
				31,
				30,
				31,
				31,
				30,
				31,
				30,
				31
			], xt = function(e, t) {
				e < 128 ? t.push(e) : t.push(e % 128 | 128, e >> 7);
			}, St = function(e) {
				for (var t = {
					i: "i32",
					j: "i64",
					f: "f32",
					d: "f64",
					e: "externref",
					p: "i32"
				}, n = {
					parameters: [],
					results: e[0] == "v" ? [] : [t[e[0]]]
				}, r = 1; r < e.length; ++r) n.parameters.push(t[e[r]]);
				return n;
			}, Ct = function(e, t) {
				var n = e.slice(0, 1), r = e.slice(1), i = {
					i: 127,
					p: 127,
					j: 126,
					f: 125,
					d: 124,
					e: 111
				};
				t.push(96), xt(r.length, t);
				for (var a = 0; a < r.length; ++a) t.push(i[r[a]]);
				n == "v" ? t.push(0) : t.push(1, i[n]);
			}, wt = function(e, t) {
				if (_t) for (var n = e; n < e + t; n++) {
					var r = z(n);
					r && _t.set(r, n);
				}
			}, Tt = [], Et = (Object.defineProperties(gt.prototype, {
				read: {
					get: function() {
						return (365 & this.mode) == 365;
					},
					set: function(e) {
						e ? this.mode |= 365 : this.mode &= -366;
					}
				},
				write: {
					get: function() {
						return (146 & this.mode) == 146;
					},
					set: function(e) {
						e ? this.mode |= 146 : this.mode &= -147;
					}
				},
				isFolder: { get: function() {
					return K.isDir(this.mode);
				} },
				isDevice: { get: function() {
					return K.isChrdev(this.mode);
				} }
			}), K.FSNode = gt, K.createPreloadedFile = function(e, t, n, r, i, a, o, s, c, l) {
				var u, d, f, p, m, h = t ? Ie.resolve(V.join2(e, t)) : e;
				function g(n) {
					function u(n) {
						l?.(), s || K.createDataFile(e, t, n, r, i, c), a?.(), _e();
					}
					var d = n, f = h, p = u, m = function() {
						o?.(), _e();
					}, g;
					typeof Browser < "u" && Browser.init(), g = !1, We.forEach(function(e) {
						g || e.canHandle(f) && (e.handle(d, f, p, m), g = !0);
					}), g || u(n);
				}
				ge(), typeof n == "string" ? (u = n, d = function(e) {
					g(e);
				}, f = o, m = p ? "" : `al ${u}`, ee(u, function(e) {
					ce(e, `Loading data file "${u}" failed (no arrayBuffer).`), d(new Uint8Array(e)), m && _e();
				}, function(e) {
					if (!f) throw `Loading data file "${u}" failed.`;
					f();
				}), m && ge()) : g(n);
			}, K.staticInit(), m.FS_createPath = K.createPath, m.FS_createDataFile = K.createDataFile, m.FS_createPreloadedFile = K.createPreloadedFile, m.FS_unlink = K.unlink, m.FS_createLazyFile = K.createLazyFile, m.FS_createDevice = K.createDevice, E && W.staticInit(), {
				y: function(e, t, n, r) {
					ve(`Assertion failed: ${R(e)}, at: ` + [
						t ? R(t) : "unknown filename",
						n,
						r ? R(r) : "unknown function"
					]);
				},
				Ke: function(e, t) {
					return z(e)(t);
				},
				p: function(e) {
					return e = new Me(e), e.get_caught() || (e.set_caught(!0), Ae--), e.set_rethrown(!1), B.push(e), Mt(e.excPtr), e.get_exception_ptr();
				},
				v: function() {
					X(0, 0);
					var e = B.pop();
					Nt(e.excPtr), je = 0;
				},
				a: function() {
					return Ne([]);
				},
				i: function(e) {
					return Ne([e]);
				},
				x: function(e, t) {
					return Ne([e, t]);
				},
				Ab: function() {
					var e = B.pop(), t = (e || ve("no exception to throw"), e.excPtr);
					throw e.get_rethrown() || (B.push(e), e.set_rethrown(!0), e.set_caught(!1), Ae++), je = t;
				},
				B: function(e, t, n) {
					throw new Me(e).init(t, n), Ae++, je = e;
				},
				xc: function() {
					return Ae;
				},
				e: function(e) {
					throw je ||= e;
				},
				ic: function(e, t) {
					try {
						return e = q.getStr(e), K.chmod(e, t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				af: function(e, t, n) {
					try {
						var r, i = q.getStreamFromFD(e);
						return i.fd === t ? -28 : ((r = K.getStream(t)) && K.close(r), K.createStream(i, t).fd);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				qc: function(e, t, n, r) {
					try {
						var i, a;
						return t = q.getStr(t), t = q.calculateAt(e, t), -8 & n ? -28 : (i = K.lookupPath(t, { follow: !0 }).node) ? (a = "", 4 & n && (a += "r"), 2 & n && (a += "w"), 1 & n && (a += "x"), a && K.nodePermissions(i, a) ? -2 : 0) : -44;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Rd: function(e, t, n, r, i, a) {
					var o, n = Ge(n, r), r = Ge(i, a);
					try {
						return isNaN(n) ? 61 : (o = q.getStreamFromFD(e), K.allocate(o, n, r), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				jc: function(e, t) {
					try {
						return K.fchmod(e, t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				hc: function(e, t, n) {
					try {
						return K.fchown(e, t, n), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ua: function(e, t, n) {
					q.varargs = n;
					try {
						var r = q.getStreamFromFD(e);
						switch (t) {
							case 0:
								if ((i = q.get()) < 0) return -28;
								for (; K.streams[i];) i++;
								return K.createStream(r, i).fd;
							case 1:
							case 2: return 0;
							case 3: return r.flags;
							case 4:
								var i = q.get();
								return r.flags |= i, 0;
							case 5: return i = q.getp(), ne[i + 0 >> 1] = 2, 0;
							case 6:
							case 7: return 0;
							case 16:
							case 8: return -28;
							case 9: return Ke(28), -1;
							default: return -28;
						}
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				lc: function(e) {
					try {
						return q.getStreamFromFD(e), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				je: function(e, t) {
					try {
						var n = q.getStreamFromFD(e);
						return q.doStat(K.stat, n.path, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				be: function(e, t, n) {
					t = Ge(t, n);
					try {
						return isNaN(t) ? 61 : (K.ftruncate(e, t), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				yc: function(e, t) {
					try {
						var n, r;
						return t === 0 ? -28 : (n = K.cwd(), t < (r = Re(n) + 1) ? -68 : (qe(n, e, t), r));
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				sc: function(e, t, n) {
					try {
						for (var r = q.getStreamFromFD(e), i = (r.getdents ||= K.readdir(r.path), 0), a = K.llseek(r, 0, 1), o = Math.floor(a / 280); o < r.getdents.length && i + 280 <= n;) {
							var s, c, l, u = r.getdents[o];
							c = u === "." ? (s = r.node.id, 4) : u === ".." ? (s = K.lookupPath(r.path, { parent: !0 }).node.id, 4) : (s = (l = K.lookupNode(r.node, u)).id, K.isChrdev(l.mode) ? 2 : K.isDir(l.mode) ? 4 : K.isLink(l.mode) ? 10 : 8), I = [s >>> 0, (F = s, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[t + i >> 2] = I[0], M[t + i + 4 >> 2] = I[1], I = [280 * (o + 1) >>> 0, (F = 280 * (o + 1), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[t + i + 8 >> 2] = I[0], M[t + i + 12 >> 2] = I[1], ne[t + i + 16 >> 1] = 280, A[t + i + 18 | 0] = c, qe(u, t + i + 19, 256), i += 280, o += 1;
						}
						return K.llseek(r, 280 * o, 0), i;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ue: function(e, t, n) {
					q.varargs = n;
					try {
						var r, i = q.getStreamFromFD(e);
						switch (t) {
							case 21509: return i.tty ? 0 : -59;
							case 21505:
								if (!i.tty) return -59;
								if (i.tty.ops.ioctl_tcgets) {
									var a = i.tty.ops.ioctl_tcgets(i), o = q.getp();
									M[o >> 2] = a.c_iflag || 0, M[o + 4 >> 2] = a.c_oflag || 0, M[o + 8 >> 2] = a.c_cflag || 0, M[o + 12 >> 2] = a.c_lflag || 0;
									for (var s = 0; s < 32; s++) A[o + s + 17 | 0] = a.c_cc[s] || 0;
								}
								return 0;
							case 21510:
							case 21511:
							case 21512: return i.tty ? 0 : -59;
							case 21506:
							case 21507:
							case 21508:
								if (!i.tty) return -59;
								if (i.tty.ops.ioctl_tcsets) {
									for (var o = q.getp(), c = M[o >> 2], l = M[o + 4 >> 2], u = M[o + 8 >> 2], d = M[o + 12 >> 2], f = [], s = 0; s < 32; s++) f.push(A[o + s + 17 | 0]);
									return i.tty.ops.ioctl_tcsets(i.tty, t, {
										c_iflag: c,
										c_oflag: l,
										c_cflag: u,
										c_lflag: d,
										c_cc: f
									});
								}
								return 0;
							case 21519: return i.tty ? (o = q.getp(), M[o >> 2] = 0) : -59;
							case 21520: return i.tty ? -28 : -59;
							case 21531: return o = q.getp(), K.ioctl(i, t, o);
							case 21523: return i.tty ? (i.tty.ops.ioctl_tiocgwinsz && (r = i.tty.ops.ioctl_tiocgwinsz(i.tty), o = q.getp(), ne[o >> 1] = r[0], ne[o + 2 >> 1] = r[1]), 0) : -59;
							case 21524:
							case 21515: return i.tty ? 0 : -59;
							default: return -28;
						}
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Fd: function(e, t) {
					try {
						return e = q.getStr(e), q.doStat(K.lstat, e, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				uc: function(e, t, n) {
					try {
						return t = q.getStr(t), t = q.calculateAt(e, t), (t = V.normalize(t))[t.length - 1] === "/" && (t = t.substr(0, t.length - 1)), K.mkdir(t, n, 0), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Qd: function(e, t, n, r) {
					try {
						t = q.getStr(t);
						var i = 256 & r, a = 4096 & r;
						return r &= -6401, t = q.calculateAt(e, t, a), q.doStat(i ? K.lstat : K.stat, t, n);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Sb: function(e, t, n, r) {
					q.varargs = r;
					try {
						t = q.getStr(t), t = q.calculateAt(e, t);
						var i = r ? q.get() : 0;
						return K.open(t, n, i).fd;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				bf: function(e) {
					try {
						if (e == 0) throw new K.ErrnoError(21);
						var t = J.createPipe();
						return M[e >> 2] = t.readable_fd, M[e + 4 >> 2] = t.writable_fd, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				gc: function(e, t, n, r) {
					try {
						var i, a, o;
						return t = q.getStr(t), t = q.calculateAt(e, t), r <= 0 ? -28 : (i = K.readlink(t), a = Math.min(r, Re(i)), o = A[n + a], qe(i, n, r + 1), A[n + a] = o, a);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				vc: function(e, t, n, r) {
					try {
						return t = q.getStr(t), r = q.getStr(r), t = q.calculateAt(e, t), r = q.calculateAt(n, r), K.rename(t, r), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				tc: function(e) {
					try {
						return e = q.getStr(e), K.rmdir(e), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				$d: function(e, t) {
					try {
						return e = q.getStr(e), q.doStat(K.stat, e, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				rc: function(e, t, n) {
					try {
						return e = q.getStr(e), M[n + 4 >> 2] = 4096, M[n + 40 >> 2] = 4096, M[n + 8 >> 2] = 1e6, M[n + 12 >> 2] = 5e5, M[n + 16 >> 2] = 5e5, M[n + 20 >> 2] = K.nextInode, M[n + 24 >> 2] = 1e6, M[n + 28 >> 2] = 42, M[n + 44 >> 2] = 2, M[n + 36 >> 2] = 255, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				wc: function(e, t, n) {
					try {
						return t = q.getStr(t), t = q.calculateAt(e, t), n === 0 ? K.unlink(t) : n === 512 ? K.rmdir(t) : ve("Invalid flags passed to unlinkat"), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				kc: function(e, t, n, r) {
					try {
						var i, a;
						return t = q.getStr(t), t = q.calculateAt(e, t, !0), a = n ? (i = 1e3 * Je(n) + M[n + 8 >> 2] / 1e6, 1e3 * Je(n += 16) + M[n + 8 >> 2] / 1e6) : i = Date.now(), K.utime(t, i, a), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Ie: function() {
					return 1;
				},
				Le: function() {
					Te = !1, ct = 0;
				},
				Ue: function() {
					throw 1 / 0;
				},
				ge: function(e, t, n) {
					var e = Ge(e, t), t = /* @__PURE__ */ new Date(1e3 * e), e = (M[n >> 2] = t.getSeconds(), M[n + 4 >> 2] = t.getMinutes(), M[n + 8 >> 2] = t.getHours(), M[n + 12 >> 2] = t.getDate(), M[n + 16 >> 2] = t.getMonth(), M[n + 20 >> 2] = t.getFullYear() - 1900, M[n + 24 >> 2] = t.getDay(), 0 | Ye(t)), e = (M[n + 28 >> 2] = e, M[n + 36 >> 2] = -60 * t.getTimezoneOffset(), new Date(t.getFullYear(), 0, 1)), r = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), e = e.getTimezoneOffset(), t = 0 | (r != e && t.getTimezoneOffset() == Math.min(e, r));
					M[n + 32 >> 2] = t;
				},
				he: function(e) {
					t = new Date(M[e + 20 >> 2] + 1900, M[e + 16 >> 2], M[e + 12 >> 2], M[e + 8 >> 2], M[e + 4 >> 2], M[e >> 2], 0), n = M[e + 32 >> 2], r = t.getTimezoneOffset(), o = new Date(t.getFullYear(), 0, 1), i = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), o = o.getTimezoneOffset(), a = Math.min(o, i), n < 0 ? M[e + 32 >> 2] = Number(i != o && a == r) : 0 < n != (a == r) && (o = Math.max(o, i), i = 0 < n ? a : o, t.setTime(t.getTime() + 6e4 * (i - r))), M[e + 24 >> 2] = t.getDay(), n = 0 | Ye(t), M[e + 28 >> 2] = n, M[e >> 2] = t.getSeconds(), M[e + 4 >> 2] = t.getMinutes(), M[e + 8 >> 2] = t.getHours(), M[e + 12 >> 2] = t.getDate(), M[e + 16 >> 2] = t.getMonth(), M[e + 20 >> 2] = t.getYear(), a = t.getTime();
					var t, n, r, i, a, o = isNaN(a) ? (Ke(61), -1) : a / 1e3;
					return At((F = o, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)), o >>> 0;
				},
				Od: function(e, t, n, r, i, a, o, s) {
					var c, l, u, i = Ge(i, a);
					try {
						return isNaN(i) ? 61 : (c = q.getStreamFromFD(r), u = (l = K.mmap(c, e, i, t, n)).ptr, M[o >> 2] = l.allocated, N[s >> 2] = u, 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Pd: function(e, t, n, r, i, a, o) {
					a = Ge(a, o);
					try {
						if (isNaN(a)) return 61;
						var s = q.getStreamFromFD(i);
						2 & n && q.doMsync(e, s, t, r, a), K.munmap(s);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ud: function(e, t, n) {
					var r = (/* @__PURE__ */ new Date()).getFullYear(), i = new Date(r, 0, 1), r = new Date(r, 6, 1), a = i.getTimezoneOffset(), o = r.getTimezoneOffset(), s = Math.max(a, o);
					function c(e) {
						return e = e.toTimeString().match(/\(([A-Za-z ]+)\)$/), e ? e[1] : "GMT";
					}
					N[e >> 2] = 60 * s, M[t >> 2] = Number(a != o), e = c(i), s = c(r), t = $e(e), i = $e(s), o < a ? (N[n >> 2] = t, N[n + 4 >> 2] = i) : (N[n >> 2] = i, N[n + 4 >> 2] = t);
				},
				_: function() {
					ve("");
				},
				$a: function() {
					return Date.now();
				},
				Oe: it,
				ob: at,
				De: function(e, t, n) {
					return j.copyWithin(e, t, t + n);
				},
				ff: function(e) {
					var t = j.length, n = (e >>>= 0, et());
					if (!(n < e)) for (var r, i = 1; i <= 4; i *= 2) {
						var a = t * (1 + .2 / i), a = Math.min(a, e + 100663296);
						if (function(e) {
							e = (e - k.buffer.byteLength + 65535) / 65536;
							try {
								return k.grow(e), le(), 1;
							} catch {}
						}(Math.min(n, (a = Math.max(e, a)) + ((r = 65536) - a % r) % r))) return !0;
					}
					return !1;
				},
				nc: function(e, t) {
					var n = 0;
					return tt().forEach(function(r, i) {
						for (var a = t + n, o = (N[e + 4 * i >> 2] = a, r), s = a, c = 0; c < o.length; ++c) A[s++ | 0] = o.charCodeAt(c);
						A[s | 0] = 0, n += r.length + 1;
					}), 0;
				},
				oc: function(e, t) {
					var n = tt(), r = (N[e >> 2] = n.length, 0);
					return n.forEach(function(e) {
						return r += e.length + 1;
					}), N[t >> 2] = r, 0;
				},
				wa: rt,
				Sa: function(e) {
					try {
						var t = q.getStreamFromFD(e);
						return K.close(t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Yb: function(e, t) {
					try {
						var n = q.getStreamFromFD(e), r = n.tty ? 2 : K.isDir(n.mode) ? 3 : K.isLink(n.mode) ? 7 : 4;
						return A[t | 0] = r, ne[t + 2 >> 1] = 0, I = [0, (F = 0, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[t + 8 >> 2] = I[0], M[t + 12 >> 2] = I[1], I = [0, (F = 0, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[t + 16 >> 2] = I[0], M[t + 20 >> 2] = I[1], 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ae: function(e, t, n, r, i, a) {
					var o, s, r = Ge(r, i);
					try {
						return isNaN(r) ? 61 : (o = q.getStreamFromFD(e), s = ut(o, t, n, r), N[a >> 2] = s, 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Gb: function(e, t, n, r) {
					try {
						var i = ut(q.getStreamFromFD(e), t, n);
						return N[r >> 2] = i, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ie: function(e, t, n, r, i) {
					var a, t = Ge(t, n);
					try {
						return isNaN(t) ? 61 : (a = q.getStreamFromFD(e), K.llseek(a, t, r), I = [a.position >>> 0, (F = a.position, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], M[i >> 2] = I[0], M[i + 4 >> 2] = I[1], a.getdents && t === 0 && r === 0 && (a.getdents = null), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				sb: function(e, t, n, r) {
					try {
						var i = function(e, t, n, r) {
							for (var i = 0, a = 0; a < n; a++) {
								var o = N[t >> 2], s = N[t + 4 >> 2], o = (t += 8, K.write(e, A, o, s, r));
								if (o < 0) return -1;
								i += o, r !== void 0 && (r += o);
							}
							return i;
						}(q.getStreamFromFD(e), t, n);
						return N[r >> 2] = i, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				df: function(e, t) {
					return Fe(j.subarray(e, e + t)), 0;
				},
				ac: function(e, t) {
					var n = Z();
					try {
						return z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				cb: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				rb: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				We: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				m: function(e, t) {
					var n = Z();
					try {
						return z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				X: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				u: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Aa: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				A: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				D: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ja: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				qa: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Zb: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Hb: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ua: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ma: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				t: function(e) {
					var t = Z();
					try {
						return z(e)();
					} catch (e) {
						if (Q(t), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ia: function(e, t) {
					var n = Z();
					try {
						return z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				xe: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ha: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ma: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ve: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C) {
					var w = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C);
					} catch (e) {
						if (Q(w), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ha: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				L: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				T: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				b: function(e, t) {
					var n = Z();
					try {
						return z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				z: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Q: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				S: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				O: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Z: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ca: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ra: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ya: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ge: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				tb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Te: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Me: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b) {
					var x = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b);
					} catch (e) {
						if (Q(x), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				$b: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				_a: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Da: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ya: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Wb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				w: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ee: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				c: function(e, t, n) {
					var r = Z();
					try {
						return z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				E: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Vb: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				fa: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ea: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				La: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				hb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Q(v), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ob: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Rb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ub: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				md: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return bn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Xe: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Tb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ce: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				pa: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Qa: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				V: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ab: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Pb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				_b: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				d: function(e, t, n, r) {
					var i = Z();
					try {
						return z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Y: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				re: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				mb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Q(g), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ia: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Mb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Nb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ne: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Fa: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				pb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				k: function(e, t, n, r, i) {
					var a = Z();
					try {
						return z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ba: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Se: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ib: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				pe: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Lb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				aa: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ef: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ub: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				n: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Wa: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Fb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ae: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Q(v), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Be: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Q(g), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				_e: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				se: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ka: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Pa: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				s: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Fe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				le: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Re: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Q(_), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				te: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ve: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				F: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				oe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Cb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Q(_), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				we: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				H: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Pe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Je: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Kb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				M: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ba: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ea: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				la: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ke: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ca: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				gb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Oa: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Q(g), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				pc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (Q(y), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = Z();
					try {
						return z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (Q(b), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				zc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Z();
					try {
						return cr(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Q(v), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				hd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = Z();
					try {
						return Dn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (Q(y), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				yd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = Z();
					try {
						return mn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (Q(b), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				zd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Z();
					try {
						return hn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Q(g), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Z();
					try {
						return ir(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Q(_), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Oc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return Xn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Xc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						return Vn(e, t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Yc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						return Bn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Qc: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return Jn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				wd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return Cn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Uc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return Wn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				sd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return $t(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				vd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return xn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Gc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return Xt(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Cd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return Tn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Sd: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return Yt(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Kd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return ln(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Nc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return Zn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Bd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return gn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Rc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return Gn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Vc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return Un(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				qd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return Vt(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ld: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return tn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				gd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return On(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				td: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return an(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Xd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return qt(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Yd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return Wt(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Wd: function(e, t, n, r, i) {
					var a = Z();
					try {
						return Gt(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				rd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return Ht(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Dc: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return ar(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				pd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return vn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ad: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return Fn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Hd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						return Ln(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Jd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return dn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ad: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						return _n(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				_c: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return In(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				cd: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						return Nn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Wc: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						return Hn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				id: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return En(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Zd: function(e, t, n, r) {
					var i = Z();
					try {
						return Bt(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Pc: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return Yn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				_d: function(e, t, n, r, i) {
					var a = Z();
					try {
						return Rt(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				nd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return Qt(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Vd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return Kt(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Bb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return kn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ac: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return $(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Jc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						return tr(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Dd: function(e, t, n) {
					var r = Z();
					try {
						return nn(e, t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ud: function(e, t, n, r) {
					var i = Z();
					try {
						return Ut(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Td: function(e) {
					var t = Z();
					try {
						return Jt(e);
					} catch (e) {
						if (Q(t), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				de: function(e, t) {
					var n = Z();
					try {
						return zt(e, t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ce: function(e, t, n) {
					var r = Z();
					try {
						return Lt(e, t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Md: function(e, t, n, r) {
					var i = Z();
					try {
						return sn(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Kc: function(e, t, n, r, i) {
					var a = Z();
					try {
						return rr(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				fe: function(e, t, n, r, i) {
					var a = Z();
					try {
						return It(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				od: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C, w) {
					var T = Z();
					try {
						return yn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C, w);
					} catch (e) {
						if (Q(T), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				bd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return Rn(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				$c: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						return zn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ic: function(e, t, n, r) {
					var i = Z();
					try {
						return fn(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Mc: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						return er(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Cc: function(e, t, n, r) {
					var i = Z();
					try {
						return or(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				l: function(e) {
					var t = Z();
					try {
						z(e)();
					} catch (e) {
						if (Q(t), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ja: function(e, t) {
					var n = Z();
					try {
						z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ne: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Db: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				g: function(e, t) {
					var n = Z();
					try {
						z(e)(t);
					} catch (e) {
						if (Q(n), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				R: function(e, t, n) {
					var r = Z();
					try {
						z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				I: function(e, t, n, r) {
					var i = Z();
					try {
						z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				W: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				da: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				vb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ye: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				fb: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				kb: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				sa: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				N: function(e, t, n, r) {
					var i = Z();
					try {
						z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				lb: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				$: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Eb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				h: function(e, t, n) {
					var r = Z();
					try {
						z(e)(t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				C: function(e, t, n, r) {
					var i = Z();
					try {
						z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				J: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ga: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ta: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Xa: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ye: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				nb: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				bc: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				K: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				eb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				f: function(e, t, n, r) {
					var i = Z();
					try {
						z(e)(t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ka: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				bb: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				cf: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				j: function(e, t, n, r, i) {
					var a = Z();
					try {
						z(e)(t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ra: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				xa: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				db: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ec: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ib: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				wb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ta: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Na: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Qb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				o: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						z(e)(t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x) {
					var ee = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x);
					} catch (e) {
						if (Q(ee), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				zb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Q(m), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				yb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				q: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						z(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				G: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						z(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				me: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				U: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				He: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				P: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				na: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Q(d), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				qb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Q(f), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				dc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Q(p), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Q(h), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ga: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Q(g), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				cc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Z();
					try {
						z(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Q(v), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				xd: function(e, t, n, r, i, a, o, s, c) {
					var l = Z();
					try {
						Sn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Q(l), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ld: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						cn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Bc: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						sr(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Id: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						un(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				dd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						Pn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Gd: function(e, t, n, r, i) {
					var a = Z();
					try {
						on(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ec: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						rn(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ee: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						An(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				jd: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						$n(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Zc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						Mn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Nd: function(e, t, n, r) {
					var i = Z();
					try {
						en(e, t, n, r);
					} catch (e) {
						if (Q(i), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Hc: function(e, t, n, r, i) {
					var a = Z();
					try {
						Qn(e, t, n, r, i);
					} catch (e) {
						if (Q(a), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Sc: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						qn(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				fd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						Zt(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Lc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Z();
					try {
						nr(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Q(u), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Tc: function(e, t, n, r, i, a, o) {
					var s = Z();
					try {
						Kn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Q(s), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				kd: function(e, t, n, r, i, a) {
					var o = Z();
					try {
						wn(e, t, n, r, i, a);
					} catch (e) {
						if (Q(o), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				ed: function(e, t, n, r, i, a, o, s) {
					var c = Z();
					try {
						jn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Q(c), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				Ed: function(e, t, n) {
					var r = Z();
					try {
						pn(e, t, n);
					} catch (e) {
						if (Q(r), e !== e + 0) throw e;
						X(1, 0);
					}
				},
				r: function(e) {
					return e;
				},
				$e: nt,
				oa: ft,
				mc: function(e, t, n, r, i) {
					return ft(e, t, n, r);
				}
			}), Y = function() {
				var e, n, r, i = { a: Et };
				function a(e, t) {
					return Y = e.exports, k = Y.gf, le(), De = Y.hh, e = Y.hf, de.unshift(e), _e(), Y;
				}
				if (ge(), m.instantiateWasm) try {
					return m.instantiateWasm(i, a);
				} catch (e) {
					oe(`Module.instantiateWasm callback failed with error: ${e}`), t(e);
				}
				return e = ye, n = i, r = function(e) {
					a(e.instance);
				}, (O || typeof WebAssembly.instantiateStreaming != "function" || L(e) || be(e) || E || typeof fetch != "function" ? Se(e, n, r) : fetch(e, { credentials: "same-origin" }).then(function(t) {
					return WebAssembly.instantiateStreaming(t, n).then(r, function(t) {
						return oe(`wasm streaming compile failed: ${t}`), oe("falling back to ArrayBuffer instantiation"), Se(e, n, r);
					});
				})).catch(t), {};
			}(), Dt = (m._CPLSetConfigOption = function(e, t) {
				return (m._CPLSetConfigOption = Y.jf)(e, t);
			}, m._CPLSetThreadLocalConfigOption = function(e, t) {
				return (m._CPLSetThreadLocalConfigOption = Y.kf)(e, t);
			}, m._CPLError = function(e, t, n, r) {
				return (m._CPLError = Y.lf)(e, t, n, r);
			}, m._CPLErrorReset = function() {
				return (m._CPLErrorReset = Y.mf)();
			}, m._CPLGetLastErrorNo = function() {
				return (m._CPLGetLastErrorNo = Y.nf)();
			}, m._CPLGetLastErrorType = function() {
				return (m._CPLGetLastErrorType = Y.of)();
			}, m._CPLGetLastErrorMsg = function() {
				return (m._CPLGetLastErrorMsg = Y.pf)();
			}, m._CPLQuietErrorHandler = function(e, t, n) {
				return (m._CPLQuietErrorHandler = Y.qf)(e, t, n);
			}, m._CPLSetErrorHandler = function(e) {
				return (m._CPLSetErrorHandler = Y.rf)(e);
			}, m._CSLCount = function(e) {
				return (m._CSLCount = Y.sf)(e);
			}, m._CPLAtof = function(e) {
				return (m._CPLAtof = Y.tf)(e);
			}, m._GDALSuggestedWarpOutput = function(e, t, n, r, i, a) {
				return (m._GDALSuggestedWarpOutput = Y.uf)(e, t, n, r, i, a);
			}, m._GDALGenImgProjTransform = function(e, t, n, r, i, a, o) {
				return (m._GDALGenImgProjTransform = Y.vf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateGenImgProjTransformer = Y.wf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer2 = function(e, t, n) {
				return (m._GDALCreateGenImgProjTransformer2 = Y.xf)(e, t, n);
			}, m._GDALDestroyGenImgProjTransformer = function(e) {
				return (m._GDALDestroyGenImgProjTransformer = Y.yf)(e);
			}, m._GDALInvGeoTransform = function(e, t) {
				return (m._GDALInvGeoTransform = Y.zf)(e, t);
			}, m._GDALReprojectImage = function(e, t, n, r, i, a, o, s, c, l) {
				return (m._GDALReprojectImage = Y.Af)(e, t, n, r, i, a, o, s, c, l);
			}, m._OSRNewSpatialReference = function(e) {
				return (m._OSRNewSpatialReference = Y.Bf)(e);
			}, m._OSRDestroySpatialReference = function(e) {
				return (m._OSRDestroySpatialReference = Y.Cf)(e);
			}, m._OSRExportToWkt = function(e, t) {
				return (m._OSRExportToWkt = Y.Df)(e, t);
			}, m._OSRSetFromUserInput = function(e, t) {
				return (m._OSRSetFromUserInput = Y.Ef)(e, t);
			}, m._OSRImportFromEPSG = function(e, t) {
				return (m._OSRImportFromEPSG = Y.Ff)(e, t);
			}, m._OSRSetAxisMappingStrategy = function(e, t) {
				return (m._OSRSetAxisMappingStrategy = Y.Gf)(e, t);
			}, m._OCTDestroyCoordinateTransformation = function(e) {
				return (m._OCTDestroyCoordinateTransformation = Y.Hf)(e);
			}, m._OCTNewCoordinateTransformation = function(e, t) {
				return (m._OCTNewCoordinateTransformation = Y.If)(e, t);
			}, m._OCTTransform = function(e, t, n, r, i) {
				return (m._OCTTransform = Y.Jf)(e, t, n, r, i);
			}, m._GDALAllRegister = function() {
				return (m._GDALAllRegister = Y.Kf)();
			}, m._OGRGetDriverCount = function() {
				return (m._OGRGetDriverCount = Y.Lf)();
			}, m._OGRGetDriver = function(e) {
				return (m._OGRGetDriver = Y.Mf)(e);
			}, m._OGR_L_GetFeatureCount = function(e, t) {
				return (m._OGR_L_GetFeatureCount = Y.Nf)(e, t);
			}, m._OGR_L_GetName = function(e) {
				return (m._OGR_L_GetName = Y.Of)(e);
			}, m._OGR_DS_GetLayerCount = function(e) {
				return (m._OGR_DS_GetLayerCount = Y.Pf)(e);
			}, m._OGR_DS_GetLayer = function(e, t) {
				return (m._OGR_DS_GetLayer = Y.Qf)(e, t);
			}, m._OGR_DS_GetName = function(e) {
				return (m._OGR_DS_GetName = Y.Rf)(e);
			}, m._OGR_DS_GetDriver = function(e) {
				return (m._OGR_DS_GetDriver = Y.Sf)(e);
			}, m._OGR_Dr_GetName = function(e) {
				return (m._OGR_Dr_GetName = Y.Tf)(e);
			}, m._GDALCreate = function(e, t, n, r, i, a, o) {
				return (m._GDALCreate = Y.Uf)(e, t, n, r, i, a, o);
			}, m._GDALCreateCopy = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateCopy = Y.Vf)(e, t, n, r, i, a, o);
			}, m._GDALGetDriverShortName = function(e) {
				return (m._GDALGetDriverShortName = Y.Wf)(e);
			}, m._GDALGetDriverLongName = function(e) {
				return (m._GDALGetDriverLongName = Y.Xf)(e);
			}, m._GDALGetDriverCount = function() {
				return (m._GDALGetDriverCount = Y.Yf)();
			}, m._GDALGetDriver = function(e) {
				return (m._GDALGetDriver = Y.Zf)(e);
			}, m._GDALGetDriverByName = function(e) {
				return (m._GDALGetDriverByName = Y._f)(e);
			}, m._GDALGetRasterXSize = function(e) {
				return (m._GDALGetRasterXSize = Y.$f)(e);
			}, m._GDALGetRasterYSize = function(e) {
				return (m._GDALGetRasterYSize = Y.ag)(e);
			}, m._GDALGetRasterBand = function(e, t) {
				return (m._GDALGetRasterBand = Y.bg)(e, t);
			}, m._GDALGetRasterCount = function(e) {
				return (m._GDALGetRasterCount = Y.cg)(e);
			}, m._GDALGetSpatialRef = function(e) {
				return (m._GDALGetSpatialRef = Y.dg)(e);
			}, m._GDALGetProjectionRef = function(e) {
				return (m._GDALGetProjectionRef = Y.eg)(e);
			}, m._GDALSetProjection = function(e, t) {
				return (m._GDALSetProjection = Y.fg)(e, t);
			}, m._GDALGetGeoTransform = function(e, t) {
				return (m._GDALGetGeoTransform = Y.gg)(e, t);
			}, m._GDALSetGeoTransform = function(e, t) {
				return (m._GDALSetGeoTransform = Y.hg)(e, t);
			}, m._GDALGetDatasetDriver = function(e) {
				return (m._GDALGetDatasetDriver = Y.ig)(e);
			}, m._GDALGetFileList = function(e) {
				return (m._GDALGetFileList = Y.jg)(e);
			}, m._GDALOpen = function(e, t) {
				return (m._GDALOpen = Y.kg)(e, t);
			}, m._GDALOpenEx = function(e, t, n, r, i) {
				return (m._GDALOpenEx = Y.lg)(e, t, n, r, i);
			}, m._GDALClose = function(e) {
				return (m._GDALClose = Y.mg)(e);
			}, m._GDALDatasetGetLayerCount = function(e) {
				return (m._GDALDatasetGetLayerCount = Y.ng)(e);
			}, m._GDALDatasetGetLayer = function(e, t) {
				return (m._GDALDatasetGetLayer = Y.og)(e, t);
			}, m._GDALGetRasterDataType = function(e) {
				return (m._GDALGetRasterDataType = Y.pg)(e);
			}, m._GDALGetRasterNoDataValue = function(e, t) {
				return (m._GDALGetRasterNoDataValue = Y.qg)(e, t);
			}, m._GDALGetRasterMaximum = function(e, t) {
				return (m._GDALGetRasterMaximum = Y.rg)(e, t);
			}, m._GDALGetRasterMinimum = function(e, t) {
				return (m._GDALGetRasterMinimum = Y.sg)(e, t);
			}, m._GDALGetRasterStatistics = function(e, t, n, r, i, a, o) {
				return (m._GDALGetRasterStatistics = Y.tg)(e, t, n, r, i, a, o);
			}, m._GDALSetCacheMax = function(e) {
				return (m._GDALSetCacheMax = Y.ug)(e);
			}, m._GDALGetDescription = function(e) {
				return (m._GDALGetDescription = Y.vg)(e);
			}, m._GDALGetMetadataItem = function(e, t, n) {
				return (m._GDALGetMetadataItem = Y.wg)(e, t, n);
			}, m._GDALInfo = function(e, t) {
				return (m._GDALInfo = Y.xg)(e, t);
			}, m._GDALInfoOptionsNew = function(e, t) {
				return (m._GDALInfoOptionsNew = Y.yg)(e, t);
			}, m._GDALInfoOptionsFree = function(e) {
				return (m._GDALInfoOptionsFree = Y.zg)(e);
			}, m._GDALBuildVRT = function(e, t, n, r, i, a) {
				return (m._GDALBuildVRT = Y.Ag)(e, t, n, r, i, a);
			}, m._GDALBuildVRTOptionsFree = function(e) {
				return (m._GDALBuildVRTOptionsFree = Y.Bg)(e);
			}, m._GDALBuildVRTOptionsNew = function(e, t) {
				return (m._GDALBuildVRTOptionsNew = Y.Cg)(e, t);
			}, m._GDALTranslate = function(e, t, n, r) {
				return (m._GDALTranslate = Y.Dg)(e, t, n, r);
			}, m._GDALTranslateOptionsNew = function(e, t) {
				return (m._GDALTranslateOptionsNew = Y.Eg)(e, t);
			}, m._GDALTranslateOptionsFree = function(e) {
				return (m._GDALTranslateOptionsFree = Y.Fg)(e);
			}, m._GDALRasterize = function(e, t, n, r, i) {
				return (m._GDALRasterize = Y.Gg)(e, t, n, r, i);
			}, m._GDALRasterizeOptionsNew = function(e, t) {
				return (m._GDALRasterizeOptionsNew = Y.Hg)(e, t);
			}, m._GDALRasterizeOptionsFree = function(e) {
				return (m._GDALRasterizeOptionsFree = Y.Ig)(e);
			}, m._GDALWarp = function(e, t, n, r, i, a) {
				return (m._GDALWarp = Y.Jg)(e, t, n, r, i, a);
			}, m._GDALWarpAppOptionsNew = function(e, t) {
				return (m._GDALWarpAppOptionsNew = Y.Kg)(e, t);
			}, m._GDALWarpAppOptionsFree = function(e) {
				return (m._GDALWarpAppOptionsFree = Y.Lg)(e);
			}, m._GDALWarpAppOptionsSetProgress = function(e, t, n) {
				return (m._GDALWarpAppOptionsSetProgress = Y.Mg)(e, t, n);
			}, m._GDALVectorInfoOptionsFree = function(e) {
				return (m._GDALVectorInfoOptionsFree = Y.Ng)(e);
			}, m._GDALVectorInfo = function(e, t) {
				return (m._GDALVectorInfo = Y.Og)(e, t);
			}, m._GDALVectorInfoOptionsNew = function(e, t) {
				return (m._GDALVectorInfoOptionsNew = Y.Pg)(e, t);
			}, m._GDALVectorTranslate = function(e, t, n, r, i, a) {
				return (m._GDALVectorTranslate = Y.Qg)(e, t, n, r, i, a);
			}, m._GDALVectorTranslateOptionsNew = function(e, t) {
				return (m._GDALVectorTranslateOptionsNew = Y.Rg)(e, t);
			}, m._GDALVectorTranslateOptionsFree = function(e) {
				return (m._GDALVectorTranslateOptionsFree = Y.Sg)(e);
			}, m._GDALDEMProcessing = function(e, t, n, r, i, a) {
				return (m._GDALDEMProcessing = Y.Tg)(e, t, n, r, i, a);
			}, m._GDALDEMProcessingOptionsNew = function(e, t) {
				return (m._GDALDEMProcessingOptionsNew = Y.Ug)(e, t);
			}, m._GDALDEMProcessingOptionsFree = function(e) {
				return (m._GDALDEMProcessingOptionsFree = Y.Vg)(e);
			}, function() {
				return (Dt = Y.Wg)();
			}), Ot = m._malloc = function(e) {
				return (Ot = m._malloc = Y.Xg)(e);
			}, kt = (m._free = function(e) {
				return (m._free = Y.Yg)(e);
			}, function(e, t) {
				return (kt = Y.Zg)(e, t);
			}), X = function(e, t) {
				return (X = Y._g)(e, t);
			}, At = function(e) {
				return (At = Y.$g)(e);
			}, Z = function() {
				return (Z = Y.ah)();
			}, Q = function(e) {
				return (Q = Y.bh)(e);
			}, jt = function(e) {
				return (jt = Y.ch)(e);
			}, Mt = function(e) {
				return (Mt = Y.dh)(e);
			}, Nt = function(e) {
				return (Nt = Y.eh)(e);
			}, Pt = function(e, t, n) {
				return (Pt = Y.fh)(e, t, n);
			}, Ft = function(e) {
				return (Ft = Y.gh)(e);
			}, It = m.dynCall_jiiii = function(e, t, n, r, i) {
				return (It = m.dynCall_jiiii = Y.ih)(e, t, n, r, i);
			}, Lt = m.dynCall_jii = function(e, t, n) {
				return (Lt = m.dynCall_jii = Y.jh)(e, t, n);
			}, Rt = m.dynCall_iiji = function(e, t, n, r, i) {
				return (Rt = m.dynCall_iiji = Y.kh)(e, t, n, r, i);
			}, zt = m.dynCall_ji = function(e, t) {
				return (zt = m.dynCall_ji = Y.lh)(e, t);
			}, Bt = m.dynCall_iij = function(e, t, n, r) {
				return (Bt = m.dynCall_iij = Y.mh)(e, t, n, r);
			}, $ = m.dynCall_iijj = function(e, t, n, r, i, a) {
				return ($ = m.dynCall_iijj = Y.nh)(e, t, n, r, i, a);
			}, Vt = m.dynCall_iiiij = function(e, t, n, r, i, a) {
				return (Vt = m.dynCall_iiiij = Y.oh)(e, t, n, r, i, a);
			}, Ht = m.dynCall_iiiji = function(e, t, n, r, i, a) {
				return (Ht = m.dynCall_iiiji = Y.ph)(e, t, n, r, i, a);
			}, Ut = m.dynCall_iji = function(e, t, n, r) {
				return (Ut = m.dynCall_iji = Y.qh)(e, t, n, r);
			}, Wt = m.dynCall_iiiijjjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Wt = m.dynCall_iiiijjjii = Y.rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Gt = m.dynCall_iiij = function(e, t, n, r, i) {
				return (Gt = m.dynCall_iiij = Y.sh)(e, t, n, r, i);
			}, Kt = m.dynCall_iijiiii = function(e, t, n, r, i, a, o, s) {
				return (Kt = m.dynCall_iijiiii = Y.th)(e, t, n, r, i, a, o, s);
			}, qt = m.dynCall_iiiijjji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (qt = m.dynCall_iiiijjji = Y.uh)(e, t, n, r, i, a, o, s, c, l, u);
			}, Jt = m.dynCall_j = function(e) {
				return (Jt = m.dynCall_j = Y.vh)(e);
			}, Yt = m.dynCall_iiiiij = function(e, t, n, r, i, a, o) {
				return (Yt = m.dynCall_iiiiij = Y.wh)(e, t, n, r, i, a, o);
			}, Xt = m.dynCall_iiiiiijj = function(e, t, n, r, i, a, o, s, c, l) {
				return (Xt = m.dynCall_iiiiiijj = Y.xh)(e, t, n, r, i, a, o, s, c, l);
			}, Zt = m.dynCall_vijii = function(e, t, n, r, i, a) {
				return (Zt = m.dynCall_vijii = Y.yh)(e, t, n, r, i, a);
			}, Qt = m.dynCall_iijii = function(e, t, n, r, i, a) {
				return (Qt = m.dynCall_iijii = Y.zh)(e, t, n, r, i, a);
			}, $t = m.dynCall_iiiiiij = function(e, t, n, r, i, a, o, s) {
				return ($t = m.dynCall_iiiiiij = Y.Ah)(e, t, n, r, i, a, o, s);
			}, en = m.dynCall_vij = function(e, t, n, r) {
				return (en = m.dynCall_vij = Y.Bh)(e, t, n, r);
			}, tn = m.dynCall_iiiiji = function(e, t, n, r, i, a, o) {
				return (tn = m.dynCall_iiiiji = Y.Ch)(e, t, n, r, i, a, o);
			}, nn = m.dynCall_ij = function(e, t, n) {
				return (nn = m.dynCall_ij = Y.Dh)(e, t, n);
			}, rn = m.dynCall_viiji = function(e, t, n, r, i, a) {
				return (rn = m.dynCall_viiji = Y.Eh)(e, t, n, r, i, a);
			}, an = m.dynCall_iiiijji = function(e, t, n, r, i, a, o, s, c) {
				return (an = m.dynCall_iiiijji = Y.Fh)(e, t, n, r, i, a, o, s, c);
			}, on = m.dynCall_viij = function(e, t, n, r, i) {
				return (on = m.dynCall_viij = Y.Gh)(e, t, n, r, i);
			}, sn = m.dynCall_jiii = function(e, t, n, r) {
				return (sn = m.dynCall_jiii = Y.Hh)(e, t, n, r);
			}, cn = m.dynCall_viiiij = function(e, t, n, r, i, a, o) {
				return (cn = m.dynCall_viiiij = Y.Ih)(e, t, n, r, i, a, o);
			}, ln = m.dynCall_iiiiiji = function(e, t, n, r, i, a, o, s) {
				return (ln = m.dynCall_iiiiiji = Y.Jh)(e, t, n, r, i, a, o, s);
			}, un = m.dynCall_viiiji = function(e, t, n, r, i, a, o) {
				return (un = m.dynCall_viiiji = Y.Kh)(e, t, n, r, i, a, o);
			}, dn = m.dynCall_iiijiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (dn = m.dynCall_iiijiiiiii = Y.Lh)(e, t, n, r, i, a, o, s, c, l, u);
			}, fn = m.dynCall_jij = function(e, t, n, r) {
				return (fn = m.dynCall_jij = Y.Mh)(e, t, n, r);
			}, pn = m.dynCall_vj = function(e, t, n) {
				return (pn = m.dynCall_vj = Y.Nh)(e, t, n);
			}, mn = m.dynCall_iiiiiiiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b) {
				return (mn = m.dynCall_iiiiiiiiiiiiijjji = Y.Oh)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b);
			}, hn = m.dynCall_iiiiiiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g) {
				return (hn = m.dynCall_iiiiiiiiiiijji = Y.Ph)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g);
			}, gn = m.dynCall_iiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (gn = m.dynCall_iiiiijiiiii = Y.Qh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, _n = m.dynCall_iiijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (_n = m.dynCall_iiijiiiiiii = Y.Rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, vn = m.dynCall_iiijiii = function(e, t, n, r, i, a, o, s) {
				return (vn = m.dynCall_iiijiii = Y.Sh)(e, t, n, r, i, a, o, s);
			}, yn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, ee, S, C, w, T) {
				return (yn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = Y.Th)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, ee, S, C, w, T);
			}, bn = m.dynCall_iiiddddji = function(e, t, n, r, i, a, o, s, c, l) {
				return (bn = m.dynCall_iiiddddji = Y.Uh)(e, t, n, r, i, a, o, s, c, l);
			}, xn = m.dynCall_iiiiiijii = function(e, t, n, r, i, a, o, s, c, l) {
				return (xn = m.dynCall_iiiiiijii = Y.Vh)(e, t, n, r, i, a, o, s, c, l);
			}, Sn = m.dynCall_viiiiiji = function(e, t, n, r, i, a, o, s, c) {
				return (Sn = m.dynCall_viiiiiji = Y.Wh)(e, t, n, r, i, a, o, s, c);
			}, Cn = m.dynCall_iiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Cn = m.dynCall_iiiiiiijiii = Y.Xh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, wn = m.dynCall_vijj = function(e, t, n, r, i, a) {
				return (wn = m.dynCall_vijj = Y.Yh)(e, t, n, r, i, a);
			}, Tn = m.dynCall_iiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Tn = m.dynCall_iiiiiijjii = Y.Zh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, En = m.dynCall_iiijjiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (En = m.dynCall_iiijjiji = Y._h)(e, t, n, r, i, a, o, s, c, l, u);
			}, Dn = m.dynCall_iiiiiiiiiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y) {
				return (Dn = m.dynCall_iiiiiiiiiiiiijjii = Y.$h)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y);
			}, On = m.dynCall_iiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (On = m.dynCall_iiiijiiiii = Y.ai)(e, t, n, r, i, a, o, s, c, l, u);
			}, kn = m.dynCall_iijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (kn = m.dynCall_iijiiiiiii = Y.bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, An = m.dynCall_viijj = function(e, t, n, r, i, a, o) {
				return (An = m.dynCall_viijj = Y.ci)(e, t, n, r, i, a, o);
			}, jn = m.dynCall_vijjj = function(e, t, n, r, i, a, o, s) {
				return (jn = m.dynCall_vijjj = Y.di)(e, t, n, r, i, a, o, s);
			}, Mn = m.dynCall_viijjji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Mn = m.dynCall_viijjji = Y.ei)(e, t, n, r, i, a, o, s, c, l);
			}, Nn = m.dynCall_iiijj = function(e, t, n, r, i, a, o) {
				return (Nn = m.dynCall_iiijj = Y.fi)(e, t, n, r, i, a, o);
			}, Pn = m.dynCall_viiijj = function(e, t, n, r, i, a, o, s) {
				return (Pn = m.dynCall_viiijj = Y.gi)(e, t, n, r, i, a, o, s);
			}, Fn = m.dynCall_iiijiiii = function(e, t, n, r, i, a, o, s, c) {
				return (Fn = m.dynCall_iiijiiii = Y.hi)(e, t, n, r, i, a, o, s, c);
			}, In = m.dynCall_iiijiiiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (In = m.dynCall_iiijiiiji = Y.ii)(e, t, n, r, i, a, o, s, c, l, u);
			}, Ln = m.dynCall_iiijiiiii = function(e, t, n, r, i, a, o, s, c, l) {
				return (Ln = m.dynCall_iiijiiiii = Y.ji)(e, t, n, r, i, a, o, s, c, l);
			}, Rn = m.dynCall_jiiji = function(e, t, n, r, i, a) {
				return (Rn = m.dynCall_jiiji = Y.ki)(e, t, n, r, i, a);
			}, zn = m.dynCall_jiijji = function(e, t, n, r, i, a, o, s) {
				return (zn = m.dynCall_jiijji = Y.li)(e, t, n, r, i, a, o, s);
			}, Bn = m.dynCall_iiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h) {
				return (Bn = m.dynCall_iiiiiiiijjji = Y.mi)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h);
			}, Vn = m.dynCall_iiiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
				return (Vn = m.dynCall_iiiiiiiijiii = Y.ni)(e, t, n, r, i, a, o, s, c, l, u, d, f);
			}, Hn = m.dynCall_iiijjii = function(e, t, n, r, i, a, o, s, c) {
				return (Hn = m.dynCall_iiijjii = Y.oi)(e, t, n, r, i, a, o, s, c);
			}, Un = m.dynCall_iiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Un = m.dynCall_iiiiijjii = Y.pi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Wn = m.dynCall_iiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Wn = m.dynCall_iiiiiiijji = Y.qi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Gn = m.dynCall_iiiiijji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Gn = m.dynCall_iiiiijji = Y.ri)(e, t, n, r, i, a, o, s, c, l);
			}, Kn = m.dynCall_vijiii = function(e, t, n, r, i, a, o) {
				return (Kn = m.dynCall_vijiii = Y.si)(e, t, n, r, i, a, o);
			}, qn = m.dynCall_vijid = function(e, t, n, r, i, a) {
				return (qn = m.dynCall_vijid = Y.ti)(e, t, n, r, i, a);
			}, Jn = m.dynCall_iiiiiiij = function(e, t, n, r, i, a, o, s, c) {
				return (Jn = m.dynCall_iiiiiiij = Y.ui)(e, t, n, r, i, a, o, s, c);
			}, Yn = m.dynCall_iijdddd = function(e, t, n, r, i, a, o, s) {
				return (Yn = m.dynCall_iijdddd = Y.vi)(e, t, n, r, i, a, o, s);
			}, Xn = m.dynCall_iiiiiiiijii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Xn = m.dynCall_iiiiiiiijii = Y.wi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Zn = m.dynCall_iiiiijiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Zn = m.dynCall_iiiiijiiii = Y.xi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Qn = m.dynCall_viji = function(e, t, n, r, i) {
				return (Qn = m.dynCall_viji = Y.yi)(e, t, n, r, i);
			}, $n = m.dynCall_viijji = function(e, t, n, r, i, a, o, s) {
				return ($n = m.dynCall_viijji = Y.zi)(e, t, n, r, i, a, o, s);
			}, er = m.dynCall_jijj = function(e, t, n, r, i, a) {
				return (er = m.dynCall_jijj = Y.Ai)(e, t, n, r, i, a);
			}, tr = m.dynCall_iijjjddi = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (tr = m.dynCall_iijjjddi = Y.Bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, nr = m.dynCall_vijiidddi = function(e, t, n, r, i, a, o, s, c, l) {
				return (nr = m.dynCall_vijiidddi = Y.Ci)(e, t, n, r, i, a, o, s, c, l);
			}, rr = m.dynCall_jiiid = function(e, t, n, r, i) {
				return (rr = m.dynCall_jiiid = Y.Di)(e, t, n, r, i);
			}, ir = m.dynCall_iiiiiiiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _) {
				return (ir = m.dynCall_iiiiiiiiiijiiiii = Y.Ei)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _);
			}, ar = m.dynCall_iiijii = function(e, t, n, r, i, a, o) {
				return (ar = m.dynCall_iiijii = Y.Fi)(e, t, n, r, i, a, o);
			}, or = m.dynCall_jji = function(e, t, n, r) {
				return (or = m.dynCall_jji = Y.Gi)(e, t, n, r);
			}, sr = m.dynCall_viiij = function(e, t, n, r, i, a) {
				return (sr = m.dynCall_viiij = Y.Hi)(e, t, n, r, i, a);
			}, cr = m.dynCall_iiiiiiiiiiiiiijj = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v) {
				return (cr = m.dynCall_iiiiiiiiiiiiiijj = Y.Ii)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v);
			};
			function lr() {
				function t() {
					vt || (vt = !0, m.calledRun = !0, se) || (m.noFSInit || K.init.initialized || K.init(), K.ignorePermissions = !1, J.root = K.mount(J, {}, null), we(de), e(m), m.onRuntimeInitialized && m.onRuntimeInitialized(), me());
				}
				0 < P || (pe(), 0 < P) || (m.setStatus ? (m.setStatus("Running..."), setTimeout(function() {
					setTimeout(function() {
						m.setStatus("");
					}, 1), t();
				}, 1)) : t());
			}
			if (m.addRunDependency = ge, m.removeRunDependency = _e, m.FS_createPath = K.createPath, m.FS_createLazyFile = K.createLazyFile, m.FS_createDevice = K.createDevice, m.ENV = ot, m.ccall = mt, m.cwrap = function(e, t, n, r) {
				var i = !n || n.every(function(e) {
					return e === "number" || e === "boolean";
				});
				return t !== "string" && i && !r ? pt(e) : function() {
					return mt(e, t, n, arguments);
				};
			}, m.addFunction = function(e, t) {
				n = e, _t || (_t = /* @__PURE__ */ new WeakMap(), wt(0, De.length));
				var n = _t.get(n) || 0;
				if (n) return n;
				var r, n = function() {
					if (Tt.length) return Tt.pop();
					try {
						De.grow(1);
					} catch (e) {
						throw e instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e;
					}
					return De.length - 1;
				}();
				try {
					ht(n, e);
				} catch (a) {
					if (!(a instanceof TypeError)) throw a;
					r = e, t = t;
					var i = typeof WebAssembly.Function == "function" ? new WebAssembly.Function(St(t), r) : (Ct(t, t = [1]), xt(t.length, i = [
						0,
						97,
						115,
						109,
						1,
						0,
						0,
						0,
						1
					]), i.push.apply(i, t), i.push(2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0), t = new WebAssembly.Module(new Uint8Array(i)), new WebAssembly.Instance(t, { e: { f: r } }).exports.f);
					ht(n, i);
				}
				return _t.set(e, n), n;
			}, m.setValue = function(e, t) {
				var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : "i8";
				switch (n = n.endsWith("*") ? "*" : n) {
					case "i1":
					case "i8":
						A[e | 0] = t;
						break;
					case "i16":
						ne[e >> 1] = t;
						break;
					case "i32":
						M[e >> 2] = t;
						break;
					case "i64": ve("to do setValue(i64) use WASM_BIGINT");
					case "float":
						re[e >> 2] = t;
						break;
					case "double":
						ie[e >> 3] = t;
						break;
					case "*":
						N[e >> 2] = t;
						break;
					default: ve(`invalid type for setValue: ${n}`);
				}
			}, m.getValue = function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : "i8";
				switch (t = t.endsWith("*") ? "*" : t) {
					case "i1":
					case "i8": return A[e | 0];
					case "i16": return ne[e >> 1];
					case "i32": return M[e >> 2];
					case "i64": ve("to do getValue(i64) use WASM_BIGINT");
					case "float": return re[e >> 2];
					case "double": return ie[e >> 3];
					case "*": return N[e >> 2];
					default: ve(`invalid type for getValue: ${t}`);
				}
			}, m.UTF8ToString = R, m.stringToUTF8 = qe, m.lengthBytesUTF8 = Re, m.FS_createPreloadedFile = K.createPreloadedFile, m.FS = K, m.FS_createDataFile = K.createDataFile, m.FS_unlink = K.unlink, m.MEMFS = H, m.WORKERFS = G, m.NODEFS = W, he = function e() {
				vt || lr(), vt || (he = e);
			}, m.preInit) for (typeof m.preInit == "function" && (m.preInit = [m.preInit]); 0 < m.preInit.length;) m.preInit.pop()();
			return lr(), p.ready;
		}
		d = typeof document < "u" && document.currentScript ? document.currentScript.src : void 0, typeof __filename < "u" && (d ||= __filename), _.exports = v;
		var y = l(m.exports), b = { Module: {} };
		function x() {
			var e = b.CPLGetLastErrorMsg(), t = b.CPLGetLastErrorNo();
			return b.CPLErrorReset(), {
				no: t,
				message: e
			};
		}
		function ee(e) {
			for (var t = [], n = {}, r = 0; r < e.length; r += 1) {
				var i = e[r];
				i === "--config" ? (n[e[r + 1]] = e[r + 2], r += 2) : t.push(i);
			}
			var a = t.map(function(e) {
				return b.Module._malloc(b.Module.lengthBytesUTF8(e) + 1);
			}), o = (a.push(0), Uint32Array.from(a)), s = (t.forEach(function(e, t) {
				b.Module.stringToUTF8(e, o[t], b.Module.lengthBytesUTF8(e) + 1);
			}), b.Module._malloc(o.length * o.BYTES_PER_ELEMENT));
			return b.Module.HEAPU32.set(o, s / o.BYTES_PER_ELEMENT), {
				ptr: s,
				ptrArray: a,
				config: n
			};
		}
		function S(e) {
			b.Module._free(e.ptr), e.ptrArray.forEach(function(e) {
				b.Module._free(e);
			});
		}
		var C = "/input", w = "/output", T = w, _ = {}, m = u(Object.freeze({
			__proto__: null,
			default: {}
		})), te = u(Object.freeze({
			__proto__: null,
			default: {}
		})), E = _, D = (E.parser = function(e, t) {
			return new O(e, t);
		}, E.SAXParser = O, E.SAXStream = j, E.createStream = function(e, t) {
			return new j(e, t);
		}, E.MAX_BUFFER_LENGTH = 65536, [
			"comment",
			"sgmlDecl",
			"textNode",
			"tagName",
			"doctype",
			"procInstName",
			"procInstBody",
			"entity",
			"attribName",
			"attribValue",
			"cdata",
			"script"
		]);
		function O(e, t) {
			if (!(this instanceof O)) return new O(e, t);
			for (var n = this, r = n, i = 0, a = D.length; i < a; i++) r[D[i]] = "";
			n.q = n.c = "", n.bufferCheckPosition = E.MAX_BUFFER_LENGTH, n.opt = t || {}, n.opt.lowercase = n.opt.lowercase || n.opt.lowercasetags, n.looseCase = n.opt.lowercase ? "toLowerCase" : "toUpperCase", n.tags = [], n.closed = n.closedRoot = n.sawRoot = !1, n.tag = n.error = null, n.strict = !!e, n.noscript = !(!e && !n.opt.noscript), n.state = P.BEGIN, n.strictEntities = n.opt.strictEntities, n.ENTITIES = n.strictEntities ? Object.create(E.XML_ENTITIES) : Object.create(E.ENTITIES), n.attribList = [], n.opt.xmlns && (n.ns = Object.create(ie)), n.trackPosition = !1 !== n.opt.position, n.trackPosition && (n.position = n.line = n.column = 0), he(n, "onready");
		}
		E.EVENTS = [
			"text",
			"processinginstruction",
			"sgmldeclaration",
			"doctype",
			"comment",
			"opentagstart",
			"attribute",
			"opentag",
			"closetag",
			"opencdata",
			"cdata",
			"closecdata",
			"error",
			"end",
			"ready",
			"script",
			"opennamespace",
			"closenamespace"
		], Object.create || (Object.create = function(e) {
			function t() {}
			return t.prototype = e, new t();
		}), Object.keys || (Object.keys = function(e) {
			var t, n = [];
			for (t in e) e.hasOwnProperty(t) && n.push(t);
			return n;
		}), O.prototype = {
			end: function() {
				F(this);
			},
			write: function(e) {
				var t = this;
				if (this.error) throw this.error;
				if (t.closed) return ye(t, "Cannot write after close. Assign an onready handler.");
				if (e === null) return F(t);
				typeof e == "object" && (e = e.toString());
				for (var n, r, i = 0, a = ""; a = Te(e, i++), t.c = a;) switch (t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++), t.state) {
					case P.BEGIN:
						if (t.state = P.BEGIN_WHITESPACE, a === "﻿") continue;
						we(t, a);
						continue;
					case P.BEGIN_WHITESPACE:
						we(t, a);
						continue;
					case P.TEXT:
						if (t.sawRoot && !t.closedRoot) {
							for (var o = i - 1; a && a !== "<" && a !== "&";) (a = Te(e, i++)) && t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++);
							t.textNode += e.substring(o, i - 1);
						}
						a !== "<" || t.sawRoot && t.closedRoot && !t.strict ? (le(a) || t.sawRoot && !t.closedRoot || I(t, "Text data outside of root node."), a === "&" ? t.state = P.TEXT_ENTITY : t.textNode += a) : (t.state = P.OPEN_WAKA, t.startTagPosition = t.position);
						continue;
					case P.SCRIPT:
						a === "<" ? t.state = P.SCRIPT_ENDING : t.script += a;
						continue;
					case P.SCRIPT_ENDING:
						a === "/" ? t.state = P.CLOSE_TAG : (t.script += "<" + a, t.state = P.SCRIPT);
						continue;
					case P.OPEN_WAKA:
						a === "!" ? (t.state = P.SGML_DECL, t.sgmlDecl = "") : le(a) || (de(ae, a) ? (t.state = P.OPEN_TAG, t.tagName = a) : a === "/" ? (t.state = P.CLOSE_TAG, t.tagName = "") : a === "?" ? (t.state = P.PROC_INST, t.procInstName = t.procInstBody = "") : (I(t, "Unencoded <"), t.startTagPosition + 1 < t.position && (o = t.position - t.startTagPosition, a = Array(o).join(" ") + a), t.textNode += "<" + a, t.state = P.TEXT));
						continue;
					case P.SGML_DECL:
						(t.sgmlDecl + a).toUpperCase() === ne ? (ge(t, "onopencdata"), t.state = P.CDATA, t.sgmlDecl = "", t.cdata = "") : t.sgmlDecl + a === "--" ? (t.state = P.COMMENT, t.comment = "", t.sgmlDecl = "") : (t.sgmlDecl + a).toUpperCase() === M ? (t.state = P.DOCTYPE, (t.doctype || t.sawRoot) && I(t, "Inappropriately located doctype declaration"), t.doctype = "", t.sgmlDecl = "") : a === ">" ? (ge(t, "onsgmldeclaration", t.sgmlDecl), t.sgmlDecl = "", t.state = P.TEXT) : (ue(a) && (t.state = P.SGML_DECL_QUOTED), t.sgmlDecl += a);
						continue;
					case P.SGML_DECL_QUOTED:
						a === t.q && (t.state = P.SGML_DECL, t.q = ""), t.sgmlDecl += a;
						continue;
					case P.DOCTYPE:
						a === ">" ? (t.state = P.TEXT, ge(t, "ondoctype", t.doctype), t.doctype = !0) : (t.doctype += a, a === "[" ? t.state = P.DOCTYPE_DTD : ue(a) && (t.state = P.DOCTYPE_QUOTED, t.q = a));
						continue;
					case P.DOCTYPE_QUOTED:
						t.doctype += a, a === t.q && (t.q = "", t.state = P.DOCTYPE);
						continue;
					case P.DOCTYPE_DTD:
						t.doctype += a, a === "]" ? t.state = P.DOCTYPE : ue(a) && (t.state = P.DOCTYPE_DTD_QUOTED, t.q = a);
						continue;
					case P.DOCTYPE_DTD_QUOTED:
						t.doctype += a, a === t.q && (t.state = P.DOCTYPE_DTD, t.q = "");
						continue;
					case P.COMMENT:
						a === "-" ? t.state = P.COMMENT_ENDING : t.comment += a;
						continue;
					case P.COMMENT_ENDING:
						a === "-" ? (t.state = P.COMMENT_ENDED, t.comment = ve(t.opt, t.comment), t.comment && ge(t, "oncomment", t.comment), t.comment = "") : (t.comment += "-" + a, t.state = P.COMMENT);
						continue;
					case P.COMMENT_ENDED:
						a === ">" ? t.state = P.TEXT : (I(t, "Malformed comment"), t.comment += "--" + a, t.state = P.COMMENT);
						continue;
					case P.CDATA:
						a === "]" ? t.state = P.CDATA_ENDING : t.cdata += a;
						continue;
					case P.CDATA_ENDING:
						a === "]" ? t.state = P.CDATA_ENDING_2 : (t.cdata += "]" + a, t.state = P.CDATA);
						continue;
					case P.CDATA_ENDING_2:
						a === ">" ? (t.cdata && ge(t, "oncdata", t.cdata), ge(t, "onclosecdata"), t.cdata = "", t.state = P.TEXT) : a === "]" ? t.cdata += "]" : (t.cdata += "]]" + a, t.state = P.CDATA);
						continue;
					case P.PROC_INST:
						a === "?" ? t.state = P.PROC_INST_ENDING : le(a) ? t.state = P.PROC_INST_BODY : t.procInstName += a;
						continue;
					case P.PROC_INST_BODY:
						if (!t.procInstBody && le(a)) continue;
						a === "?" ? t.state = P.PROC_INST_ENDING : t.procInstBody += a;
						continue;
					case P.PROC_INST_ENDING:
						a === ">" ? (ge(t, "onprocessinginstruction", {
							name: t.procInstName,
							body: t.procInstBody
						}), t.procInstName = t.procInstBody = "", t.state = P.TEXT) : (t.procInstBody += "?" + a, t.state = P.PROC_INST_BODY);
						continue;
					case P.OPEN_TAG:
						de(oe, a) ? t.tagName += a : (function(e) {
							e.strict || (e.tagName = e.tagName[e.looseCase]());
							var t = e.tags[e.tags.length - 1] || e, n = e.tag = {
								name: e.tagName,
								attributes: {}
							};
							e.opt.xmlns && (n.ns = t.ns), e.attribList.length = 0, ge(e, "onopentagstart", n);
						}(t), a === ">" ? xe(t) : a === "/" ? t.state = P.OPEN_TAG_SLASH : (le(a) || I(t, "Invalid character in tag name"), t.state = P.ATTRIB));
						continue;
					case P.OPEN_TAG_SLASH:
						a === ">" ? (xe(t, !0), Se(t)) : (I(t, "Forward-slash in opening tag not followed by >"), t.state = P.ATTRIB);
						continue;
					case P.ATTRIB:
						if (le(a)) continue;
						a === ">" ? xe(t) : a === "/" ? t.state = P.OPEN_TAG_SLASH : de(ae, a) ? (t.attribName = a, t.attribValue = "", t.state = P.ATTRIB_NAME) : I(t, "Invalid attribute name");
						continue;
					case P.ATTRIB_NAME:
						a === "=" ? t.state = P.ATTRIB_VALUE : a === ">" ? (I(t, "Attribute without value"), t.attribValue = t.attribName, be(t), xe(t)) : le(a) ? t.state = P.ATTRIB_NAME_SAW_WHITE : de(oe, a) ? t.attribName += a : I(t, "Invalid attribute name");
						continue;
					case P.ATTRIB_NAME_SAW_WHITE:
						if (a === "=") t.state = P.ATTRIB_VALUE;
						else {
							if (le(a)) continue;
							I(t, "Attribute without value"), t.tag.attributes[t.attribName] = "", t.attribValue = "", ge(t, "onattribute", {
								name: t.attribName,
								value: ""
							}), t.attribName = "", a === ">" ? xe(t) : de(ae, a) ? (t.attribName = a, t.state = P.ATTRIB_NAME) : (I(t, "Invalid attribute name"), t.state = P.ATTRIB);
						}
						continue;
					case P.ATTRIB_VALUE:
						if (le(a)) continue;
						ue(a) ? (t.q = a, t.state = P.ATTRIB_VALUE_QUOTED) : (I(t, "Unquoted attribute value"), t.state = P.ATTRIB_VALUE_UNQUOTED, t.attribValue = a);
						continue;
					case P.ATTRIB_VALUE_QUOTED:
						if (a !== t.q) {
							a === "&" ? t.state = P.ATTRIB_VALUE_ENTITY_Q : t.attribValue += a;
							continue;
						}
						be(t), t.q = "", t.state = P.ATTRIB_VALUE_CLOSED;
						continue;
					case P.ATTRIB_VALUE_CLOSED:
						le(a) ? t.state = P.ATTRIB : a === ">" ? xe(t) : a === "/" ? t.state = P.OPEN_TAG_SLASH : de(ae, a) ? (I(t, "No whitespace between attributes"), t.attribName = a, t.attribValue = "", t.state = P.ATTRIB_NAME) : I(t, "Invalid attribute name");
						continue;
					case P.ATTRIB_VALUE_UNQUOTED:
						if (!function(e) {
							return e === ">" || le(e);
						}(a)) {
							a === "&" ? t.state = P.ATTRIB_VALUE_ENTITY_U : t.attribValue += a;
							continue;
						}
						be(t), a === ">" ? xe(t) : t.state = P.ATTRIB;
						continue;
					case P.CLOSE_TAG:
						if (t.tagName) a === ">" ? Se(t) : de(oe, a) ? t.tagName += a : t.script ? (t.script += "</" + t.tagName, t.tagName = "", t.state = P.SCRIPT) : (le(a) || I(t, "Invalid tagname in closing tag"), t.state = P.CLOSE_TAG_SAW_WHITE);
						else {
							if (le(a)) continue;
							(function(e, t) {
								return !de(e, t);
							})(ae, a) ? t.script ? (t.script += "</" + a, t.state = P.SCRIPT) : I(t, "Invalid tagname in closing tag.") : t.tagName = a;
						}
						continue;
					case P.CLOSE_TAG_SAW_WHITE:
						if (le(a)) continue;
						a === ">" ? Se(t) : I(t, "Invalid characters in closing tag");
						continue;
					case P.TEXT_ENTITY:
					case P.ATTRIB_VALUE_ENTITY_Q:
					case P.ATTRIB_VALUE_ENTITY_U:
						switch (t.state) {
							case P.TEXT_ENTITY:
								n = P.TEXT, r = "textNode";
								break;
							case P.ATTRIB_VALUE_ENTITY_Q:
								n = P.ATTRIB_VALUE_QUOTED, r = "attribValue";
								break;
							case P.ATTRIB_VALUE_ENTITY_U: n = P.ATTRIB_VALUE_UNQUOTED, r = "attribValue";
						}
						var s;
						a === ";" ? t.opt.unparsedEntities ? (s = Ce(t), t.entity = "", t.state = n, t.write(s)) : (t[r] += Ce(t), t.entity = "", t.state = n) : de(t.entity.length ? ce : se, a) ? t.entity += a : (I(t, "Invalid character in entity name"), t[r] += "&" + t.entity + a, t.entity = "", t.state = n);
						continue;
					default: throw Error(t, "Unknown state: " + t.state);
				}
				return t.position >= t.bufferCheckPosition && function(e) {
					for (var t = Math.max(E.MAX_BUFFER_LENGTH, 10), n = 0, r = 0, i = D.length; r < i; r++) {
						var a = e[D[r]].length;
						if (t < a) switch (D[r]) {
							case "textNode":
								_e(e);
								break;
							case "cdata":
								ge(e, "oncdata", e.cdata), e.cdata = "";
								break;
							case "script":
								ge(e, "onscript", e.script), e.script = "";
								break;
							default: ye(e, "Max buffer length exceeded: " + D[r]);
						}
						n = Math.max(n, a);
					}
					e.bufferCheckPosition = E.MAX_BUFFER_LENGTH - n + e.position;
				}(t), t;
			},
			resume: function() {
				return this.error = null, this;
			},
			close: function() {
				return this.write(null);
			},
			flush: function() {
				var e;
				_e(e = this), e.cdata !== "" && (ge(e, "oncdata", e.cdata), e.cdata = ""), e.script !== "" && (ge(e, "onscript", e.script), e.script = "");
			}
		};
		try {
			k = m.Stream;
		} catch {
			k = function() {};
		}
		var k = k || function() {}, A = E.EVENTS.filter(function(e) {
			return e !== "error" && e !== "end";
		});
		function j(e, t) {
			if (!(this instanceof j)) return new j(e, t);
			k.apply(this), this._parser = new O(e, t), this.writable = !0, this.readable = !0;
			var n = this;
			this._parser.onend = function() {
				n.emit("end");
			}, this._parser.onerror = function(e) {
				n.emit("error", e), n._parser.error = null;
			}, this._decoder = null, A.forEach(function(e) {
				Object.defineProperty(n, "on" + e, {
					get: function() {
						return n._parser["on" + e];
					},
					set: function(t) {
						if (!t) return n.removeAllListeners(e), n._parser["on" + e] = t;
						n.on(e, t);
					},
					enumerable: !0,
					configurable: !1
				});
			});
		}
		(j.prototype = Object.create(k.prototype, { constructor: { value: j } })).write = function(e) {
			var t;
			return typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(e) && (this._decoder ||= (t = te.StringDecoder, new t("utf8")), e = this._decoder.write(e)), this._parser.write(e.toString()), this.emit("data", e), !0;
		}, j.prototype.end = function(e) {
			return e && e.length && this.write(e), this._parser.end(), !0;
		}, j.prototype.on = function(e, t) {
			var n = this;
			return n._parser["on" + e] || A.indexOf(e) === -1 || (n._parser["on" + e] = function() {
				var t = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
				t.splice(0, 0, e), n.emit.apply(n, t);
			}), k.prototype.on.call(n, e, t);
		};
		var ne = "[CDATA[", M = "DOCTYPE", N = "http://www.w3.org/XML/1998/namespace", re = "http://www.w3.org/2000/xmlns/", ie = {
			xml: N,
			xmlns: re
		}, ae = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, oe = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, se = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, ce = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		function le(e) {
			return e === " " || e === "\n" || e === "\r" || e === "	";
		}
		function ue(e) {
			return e === "\"" || e === "'";
		}
		function de(e, t) {
			return e.test(t);
		}
		var fe, pe, me, P = 0;
		for (fe in E.STATE = {
			BEGIN: P++,
			BEGIN_WHITESPACE: P++,
			TEXT: P++,
			TEXT_ENTITY: P++,
			OPEN_WAKA: P++,
			SGML_DECL: P++,
			SGML_DECL_QUOTED: P++,
			DOCTYPE: P++,
			DOCTYPE_QUOTED: P++,
			DOCTYPE_DTD: P++,
			DOCTYPE_DTD_QUOTED: P++,
			COMMENT_STARTING: P++,
			COMMENT: P++,
			COMMENT_ENDING: P++,
			COMMENT_ENDED: P++,
			CDATA: P++,
			CDATA_ENDING: P++,
			CDATA_ENDING_2: P++,
			PROC_INST: P++,
			PROC_INST_BODY: P++,
			PROC_INST_ENDING: P++,
			OPEN_TAG: P++,
			OPEN_TAG_SLASH: P++,
			ATTRIB: P++,
			ATTRIB_NAME: P++,
			ATTRIB_NAME_SAW_WHITE: P++,
			ATTRIB_VALUE: P++,
			ATTRIB_VALUE_QUOTED: P++,
			ATTRIB_VALUE_CLOSED: P++,
			ATTRIB_VALUE_UNQUOTED: P++,
			ATTRIB_VALUE_ENTITY_Q: P++,
			ATTRIB_VALUE_ENTITY_U: P++,
			CLOSE_TAG: P++,
			CLOSE_TAG_SAW_WHITE: P++,
			SCRIPT: P++,
			SCRIPT_ENDING: P++
		}, E.XML_ENTITIES = {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'"
		}, E.ENTITIES = {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'",
			AElig: 198,
			Aacute: 193,
			Acirc: 194,
			Agrave: 192,
			Aring: 197,
			Atilde: 195,
			Auml: 196,
			Ccedil: 199,
			ETH: 208,
			Eacute: 201,
			Ecirc: 202,
			Egrave: 200,
			Euml: 203,
			Iacute: 205,
			Icirc: 206,
			Igrave: 204,
			Iuml: 207,
			Ntilde: 209,
			Oacute: 211,
			Ocirc: 212,
			Ograve: 210,
			Oslash: 216,
			Otilde: 213,
			Ouml: 214,
			THORN: 222,
			Uacute: 218,
			Ucirc: 219,
			Ugrave: 217,
			Uuml: 220,
			Yacute: 221,
			aacute: 225,
			acirc: 226,
			aelig: 230,
			agrave: 224,
			aring: 229,
			atilde: 227,
			auml: 228,
			ccedil: 231,
			eacute: 233,
			ecirc: 234,
			egrave: 232,
			eth: 240,
			euml: 235,
			iacute: 237,
			icirc: 238,
			igrave: 236,
			iuml: 239,
			ntilde: 241,
			oacute: 243,
			ocirc: 244,
			ograve: 242,
			oslash: 248,
			otilde: 245,
			ouml: 246,
			szlig: 223,
			thorn: 254,
			uacute: 250,
			ucirc: 251,
			ugrave: 249,
			uuml: 252,
			yacute: 253,
			yuml: 255,
			copy: 169,
			reg: 174,
			nbsp: 160,
			iexcl: 161,
			cent: 162,
			pound: 163,
			curren: 164,
			yen: 165,
			brvbar: 166,
			sect: 167,
			uml: 168,
			ordf: 170,
			laquo: 171,
			not: 172,
			shy: 173,
			macr: 175,
			deg: 176,
			plusmn: 177,
			sup1: 185,
			sup2: 178,
			sup3: 179,
			acute: 180,
			micro: 181,
			para: 182,
			middot: 183,
			cedil: 184,
			ordm: 186,
			raquo: 187,
			frac14: 188,
			frac12: 189,
			frac34: 190,
			iquest: 191,
			times: 215,
			divide: 247,
			OElig: 338,
			oelig: 339,
			Scaron: 352,
			scaron: 353,
			Yuml: 376,
			fnof: 402,
			circ: 710,
			tilde: 732,
			Alpha: 913,
			Beta: 914,
			Gamma: 915,
			Delta: 916,
			Epsilon: 917,
			Zeta: 918,
			Eta: 919,
			Theta: 920,
			Iota: 921,
			Kappa: 922,
			Lambda: 923,
			Mu: 924,
			Nu: 925,
			Xi: 926,
			Omicron: 927,
			Pi: 928,
			Rho: 929,
			Sigma: 931,
			Tau: 932,
			Upsilon: 933,
			Phi: 934,
			Chi: 935,
			Psi: 936,
			Omega: 937,
			alpha: 945,
			beta: 946,
			gamma: 947,
			delta: 948,
			epsilon: 949,
			zeta: 950,
			eta: 951,
			theta: 952,
			iota: 953,
			kappa: 954,
			lambda: 955,
			mu: 956,
			nu: 957,
			xi: 958,
			omicron: 959,
			pi: 960,
			rho: 961,
			sigmaf: 962,
			sigma: 963,
			tau: 964,
			upsilon: 965,
			phi: 966,
			chi: 967,
			psi: 968,
			omega: 969,
			thetasym: 977,
			upsih: 978,
			piv: 982,
			ensp: 8194,
			emsp: 8195,
			thinsp: 8201,
			zwnj: 8204,
			zwj: 8205,
			lrm: 8206,
			rlm: 8207,
			ndash: 8211,
			mdash: 8212,
			lsquo: 8216,
			rsquo: 8217,
			sbquo: 8218,
			ldquo: 8220,
			rdquo: 8221,
			bdquo: 8222,
			dagger: 8224,
			Dagger: 8225,
			bull: 8226,
			hellip: 8230,
			permil: 8240,
			prime: 8242,
			Prime: 8243,
			lsaquo: 8249,
			rsaquo: 8250,
			oline: 8254,
			frasl: 8260,
			euro: 8364,
			image: 8465,
			weierp: 8472,
			real: 8476,
			trade: 8482,
			alefsym: 8501,
			larr: 8592,
			uarr: 8593,
			rarr: 8594,
			darr: 8595,
			harr: 8596,
			crarr: 8629,
			lArr: 8656,
			uArr: 8657,
			rArr: 8658,
			dArr: 8659,
			hArr: 8660,
			forall: 8704,
			part: 8706,
			exist: 8707,
			empty: 8709,
			nabla: 8711,
			isin: 8712,
			notin: 8713,
			ni: 8715,
			prod: 8719,
			sum: 8721,
			minus: 8722,
			lowast: 8727,
			radic: 8730,
			prop: 8733,
			infin: 8734,
			ang: 8736,
			and: 8743,
			or: 8744,
			cap: 8745,
			cup: 8746,
			int: 8747,
			there4: 8756,
			sim: 8764,
			cong: 8773,
			asymp: 8776,
			ne: 8800,
			equiv: 8801,
			le: 8804,
			ge: 8805,
			sub: 8834,
			sup: 8835,
			nsub: 8836,
			sube: 8838,
			supe: 8839,
			oplus: 8853,
			otimes: 8855,
			perp: 8869,
			sdot: 8901,
			lceil: 8968,
			rceil: 8969,
			lfloor: 8970,
			rfloor: 8971,
			lang: 9001,
			rang: 9002,
			loz: 9674,
			spades: 9824,
			clubs: 9827,
			hearts: 9829,
			diams: 9830
		}, Object.keys(E.ENTITIES).forEach(function(e) {
			var t = E.ENTITIES[e], t = typeof t == "number" ? String.fromCharCode(t) : t;
			E.ENTITIES[e] = t;
		}), E.STATE) E.STATE[E.STATE[fe]] = fe;
		function he(e, t, n) {
			e[t] && e[t](n);
		}
		function ge(e, t, n) {
			e.textNode && _e(e), he(e, t, n);
		}
		function _e(e) {
			e.textNode = ve(e.opt, e.textNode), e.textNode && he(e, "ontext", e.textNode), e.textNode = "";
		}
		function ve(e, t) {
			return e.trim && (t = t.trim()), t = e.normalize ? t.replace(/\s+/g, " ") : t;
		}
		function ye(e, t) {
			return _e(e), e.trackPosition && (t += "\nLine: " + e.line + "\nColumn: " + e.column + "\nChar: " + e.c), t = Error(t), e.error = t, he(e, "onerror", t), e;
		}
		function F(e) {
			return e.sawRoot && !e.closedRoot && I(e, "Unclosed root tag"), e.state !== P.BEGIN && e.state !== P.BEGIN_WHITESPACE && e.state !== P.TEXT && ye(e, "Unexpected end"), _e(e), e.c = "", e.closed = !0, he(e, "onend"), O.call(e, e.strict, e.opt), e;
		}
		function I(e, t) {
			if (typeof e != "object" || !(e instanceof O)) throw Error("bad call to strictFail");
			e.strict && ye(e, t);
		}
		function L(e, t) {
			var n = e.indexOf(":") < 0 ? ["", e] : e.split(":"), r = n[0], n = n[1];
			return t && e === "xmlns" && (r = "xmlns", n = ""), {
				prefix: r,
				local: n
			};
		}
		function be(e) {
			var t, n, r;
			e.strict || (e.attribName = e.attribName[e.looseCase]()), e.attribList.indexOf(e.attribName) !== -1 || e.tag.attributes.hasOwnProperty(e.attribName) || (e.opt.xmlns ? (n = (t = L(e.attribName, !0)).prefix, t = t.local, n === "xmlns" && (t === "xml" && e.attribValue !== N ? I(e, "xml: prefix must be bound to " + N + "\nActual: " + e.attribValue) : t === "xmlns" && e.attribValue !== re ? I(e, "xmlns: prefix must be bound to " + re + "\nActual: " + e.attribValue) : (n = e.tag, r = e.tags[e.tags.length - 1] || e, n.ns === r.ns && (n.ns = Object.create(r.ns)), n.ns[t] = e.attribValue)), e.attribList.push([e.attribName, e.attribValue])) : (e.tag.attributes[e.attribName] = e.attribValue, ge(e, "onattribute", {
				name: e.attribName,
				value: e.attribValue
			}))), e.attribName = e.attribValue = "";
		}
		function xe(e, t) {
			if (e.opt.xmlns) {
				var n = e.tag, r = L(e.tagName), r = (n.prefix = r.prefix, n.local = r.local, n.uri = n.ns[r.prefix] || "", n.prefix && !n.uri && (I(e, "Unbound namespace prefix: " + JSON.stringify(e.tagName)), n.uri = r.prefix), e.tags[e.tags.length - 1] || e);
				n.ns && r.ns !== n.ns && Object.keys(n.ns).forEach(function(t) {
					ge(e, "onopennamespace", {
						prefix: t,
						uri: n.ns[t]
					});
				});
				for (var i = 0, a = e.attribList.length; i < a; i++) {
					var o = e.attribList[i], s = o[0], o = o[1], c = L(s, !0), l = c.prefix, c = c.local, u = l !== "" && n.ns[l] || "", o = {
						name: s,
						value: o,
						prefix: l,
						local: c,
						uri: u
					};
					l && l !== "xmlns" && !u && (I(e, "Unbound namespace prefix: " + JSON.stringify(l)), o.uri = l), e.tag.attributes[s] = o, ge(e, "onattribute", o);
				}
				e.attribList.length = 0;
			}
			e.tag.isSelfClosing = !!t, e.sawRoot = !0, e.tags.push(e.tag), ge(e, "onopentag", e.tag), t || (e.state = e.noscript || e.tagName.toLowerCase() !== "script" ? P.TEXT : P.SCRIPT, e.tag = null, e.tagName = ""), e.attribName = e.attribValue = "", e.attribList.length = 0;
		}
		function Se(e) {
			if (e.tagName) {
				if (e.script) {
					if (e.tagName !== "script") return e.script += "</" + e.tagName + ">", e.tagName = "", void (e.state = P.SCRIPT);
					ge(e, "onscript", e.script), e.script = "";
				}
				for (var t = e.tags.length, n = e.tagName, r = n = e.strict ? n : n[e.looseCase](); t-- && e.tags[t].name !== r;) I(e, "Unexpected close tag");
				if (t < 0) I(e, "Unmatched closing tag: " + e.tagName), e.textNode += "</" + e.tagName + ">";
				else {
					e.tagName = n;
					for (var i = e.tags.length; i-- > t;) {
						var a, o = e.tag = e.tags.pop();
						for (a in e.tagName = e.tag.name, ge(e, "onclosetag", e.tagName), o.ns) o.ns[a];
						var s = e.tags[e.tags.length - 1] || e;
						e.opt.xmlns && o.ns !== s.ns && Object.keys(o.ns).forEach(function(t) {
							var n = o.ns[t];
							ge(e, "onclosenamespace", {
								prefix: t,
								uri: n
							});
						});
					}
					t === 0 && (e.closedRoot = !0), e.tagName = e.attribValue = e.attribName = "", e.attribList.length = 0;
				}
			} else I(e, "Weird empty close tag."), e.textNode += "</>";
			e.state = P.TEXT;
		}
		function Ce(e) {
			var t, n = e.entity, r = n.toLowerCase(), i = "";
			return e.ENTITIES[n] || e.ENTITIES[r] || ((n = r).charAt(0) === "#" && (i = n.charAt(1) === "x" ? (n = n.slice(2), (t = parseInt(n, 16)).toString(16)) : (n = n.slice(1), (t = parseInt(n, 10)).toString(10))), n = n.replace(/^0+/, ""), isNaN(t) || i.toLowerCase() !== n ? (I(e, "Invalid character entity"), "&" + e.entity + ";") : String.fromCodePoint(t));
		}
		function we(e, t) {
			t === "<" ? (e.state = P.OPEN_WAKA, e.startTagPosition = e.position) : le(t) || (I(e, "Non-whitespace before first tag."), e.textNode = t, e.state = P.TEXT);
		}
		function Te(e, t) {
			var n = "";
			return n = t < e.length ? e.charAt(t) : n;
		}
		function Ee() {
			var e = [], t = -1, n = arguments.length;
			if (!n) return "";
			for (var r = ""; ++t < n;) {
				var i = Number(arguments[t]);
				if (!isFinite(i) || i < 0 || 1114111 < i || me(i) !== i) throw RangeError("Invalid code point: " + i);
				i <= 65535 ? e.push(i) : e.push(55296 + ((i -= 65536) >> 10), i % 1024 + 56320), (t + 1 === n || 16384 < e.length) && (r += pe.apply(null, e), e.length = 0);
			}
			return r;
		}
		P = E.STATE, String.fromCodePoint || (pe = String.fromCharCode, me = Math.floor, Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
			value: Ee,
			configurable: !0,
			writable: !0
		}) : String.fromCodePoint = Ee);
		var R, z, m = function(e) {
			return Array.isArray ? Array.isArray(e) : Object.prototype.toString.call(e) === "[object Array]";
		}, De = m, Oe = {
			copyOptions: function(e) {
				var t, n = {};
				for (t in e) e.hasOwnProperty(t) && (n[t] = e[t]);
				return n;
			},
			ensureFlagExists: function(e, t) {
				e in t && typeof t[e] == "boolean" || (t[e] = !1);
			},
			ensureSpacesExists: function(e) {
				"spaces" in e && (typeof e.spaces == "number" || typeof e.spaces == "string") || (e.spaces = 0);
			},
			ensureAlwaysArrayExists: function(e) {
				"alwaysArray" in e && (typeof e.alwaysArray == "boolean" || De(e.alwaysArray)) || (e.alwaysArray = !1);
			},
			ensureKeyExists: function(e, t) {
				e + "Key" in t && typeof t[e + "Key"] == "string" || (t[e + "Key"] = t.compact ? "_" + e : e);
			},
			checkFnExists: function(e, t) {
				return e + "Fn" in t;
			}
		}, ke = _, B = Oe, Ae = m;
		function je(e) {
			var t, n = Number(e);
			return isNaN(n) ? (t = e.toLowerCase()) === "true" || t !== "false" && e : n;
		}
		function Me(e, t) {
			var n, r;
			if (R.compact) {
				if (!z[R[e + "Key"]] && (Ae(R.alwaysArray) ? R.alwaysArray.indexOf(R[e + "Key"]) !== -1 : R.alwaysArray) && (z[R[e + "Key"]] = []), z[R[e + "Key"]] && !Ae(z[R[e + "Key"]]) && (z[R[e + "Key"]] = [z[R[e + "Key"]]]), e + "Fn" in R && typeof t == "string" && (t = R[e + "Fn"](t, z)), e === "instruction" && ("instructionFn" in R || "instructionNameFn" in R)) for (n in t) t.hasOwnProperty(n) && ("instructionFn" in R ? t[n] = R.instructionFn(t[n], n, z) : (r = t[n], delete t[n], t[R.instructionNameFn(n, r, z)] = r));
				Ae(z[R[e + "Key"]]) ? z[R[e + "Key"]].push(t) : z[R[e + "Key"]] = t;
			} else {
				z[R.elementsKey] || (z[R.elementsKey] = []);
				var i = {};
				if ((i[R.typeKey] = e) === "instruction") {
					for (n in t) if (t.hasOwnProperty(n)) break;
					i[R.nameKey] = "instructionNameFn" in R ? R.instructionNameFn(n, t, z) : n, R.instructionHasAttributes ? (i[R.attributesKey] = t[n][R.attributesKey], "instructionFn" in R && (i[R.attributesKey] = R.instructionFn(i[R.attributesKey], n, z))) : ("instructionFn" in R && (t[n] = R.instructionFn(t[n], n, z)), i[R.instructionKey] = t[n]);
				} else e + "Fn" in R && (t = R[e + "Fn"](t, z)), i[R[e + "Key"]] = t;
				R.addParent && (i[R.parentKey] = z), z[R.elementsKey].push(i);
			}
		}
		function Ne(e) {
			var t, n;
			if ("attributesFn" in R && (e &&= R.attributesFn(e, z)), (R.trim || "attributeValueFn" in R || "attributeNameFn" in R || R.nativeTypeAttributes) && e) for (t in e) e.hasOwnProperty(t) && (R.trim && (e[t] = e[t].trim()), R.nativeTypeAttributes && (e[t] = je(e[t])), "attributeValueFn" in R && (e[t] = R.attributeValueFn(e[t], t, z)), "attributeNameFn" in R) && (n = e[t], delete e[t], e[R.attributeNameFn(t, e[t], z)] = n);
			return e;
		}
		function V(e) {
			var t, n = {};
			if (e.body && (e.name.toLowerCase() === "xml" || R.instructionHasAttributes)) {
				for (var r, i = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\w+))\s*/g; (r = i.exec(e.body)) !== null;) n[r[1]] = r[2] || r[3] || r[4];
				n = Ne(n);
			}
			e.name.toLowerCase() === "xml" ? R.ignoreDeclaration || (z[R.declarationKey] = {}, Object.keys(n).length && (z[R.declarationKey][R.attributesKey] = n), R.addParent && (z[R.declarationKey][R.parentKey] = z)) : R.ignoreInstruction || (R.trim && (e.body = e.body.trim()), t = {}, R.instructionHasAttributes && Object.keys(n).length ? (t[e.name] = {}, t[e.name][R.attributesKey] = n) : t[e.name] = e.body, Me("instruction", t));
		}
		function Pe(e, t) {
			if (typeof e == "object" && (t = e.attributes, e = e.name), t = Ne(t), "elementNameFn" in R && (e = R.elementNameFn(e, z)), R.compact) {
				var n, r = {};
				if (!R.ignoreAttributes && t && Object.keys(t).length) for (n in r[R.attributesKey] = {}, t) t.hasOwnProperty(n) && (r[R.attributesKey][n] = t[n]);
				e in z || (Ae(R.alwaysArray) ? R.alwaysArray.indexOf(e) === -1 : !R.alwaysArray) || (z[e] = []), z[e] && !Ae(z[e]) && (z[e] = [z[e]]), Ae(z[e]) ? z[e].push(r) : z[e] = r;
			} else z[R.elementsKey] || (z[R.elementsKey] = []), (r = {})[R.typeKey] = "element", r[R.nameKey] = e, !R.ignoreAttributes && t && Object.keys(t).length && (r[R.attributesKey] = t), R.alwaysChildren && (r[R.elementsKey] = []), z[R.elementsKey].push(r);
			r[R.parentKey] = z, z = r;
		}
		function Fe(e) {
			R.ignoreText || (e.trim() || R.captureSpacesBetweenElements) && (R.trim && (e = e.trim()), R.nativeType && (e = je(e)), Me("text", e = R.sanitize ? e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : e));
		}
		function Ie(e) {
			R.ignoreComment || Me("comment", e = R.trim ? e.trim() : e);
		}
		function Le(e) {
			var t = z[R.parentKey];
			R.addParent || delete z[R.parentKey], z = t;
		}
		function Re(e) {
			R.ignoreCdata || Me("cdata", e = R.trim ? e.trim() : e);
		}
		function ze(e) {
			R.ignoreDoctype || (e = e.replace(/^ /, ""), Me("doctype", e = R.trim ? e.trim() : e));
		}
		function Be(e) {
			e.note = e;
		}
		function Ve(e, t) {
			var n = ke.parser(!0, {}), r = {};
			return z = r, R = B.copyOptions(t), B.ensureFlagExists("ignoreDeclaration", R), B.ensureFlagExists("ignoreInstruction", R), B.ensureFlagExists("ignoreAttributes", R), B.ensureFlagExists("ignoreText", R), B.ensureFlagExists("ignoreComment", R), B.ensureFlagExists("ignoreCdata", R), B.ensureFlagExists("ignoreDoctype", R), B.ensureFlagExists("compact", R), B.ensureFlagExists("alwaysChildren", R), B.ensureFlagExists("addParent", R), B.ensureFlagExists("trim", R), B.ensureFlagExists("nativeType", R), B.ensureFlagExists("nativeTypeAttributes", R), B.ensureFlagExists("sanitize", R), B.ensureFlagExists("instructionHasAttributes", R), B.ensureFlagExists("captureSpacesBetweenElements", R), B.ensureAlwaysArrayExists(R), B.ensureKeyExists("declaration", R), B.ensureKeyExists("instruction", R), B.ensureKeyExists("attributes", R), B.ensureKeyExists("text", R), B.ensureKeyExists("comment", R), B.ensureKeyExists("cdata", R), B.ensureKeyExists("doctype", R), B.ensureKeyExists("type", R), B.ensureKeyExists("name", R), B.ensureKeyExists("elements", R), B.ensureKeyExists("parent", R), B.checkFnExists("doctype", R), B.checkFnExists("instruction", R), B.checkFnExists("cdata", R), B.checkFnExists("comment", R), B.checkFnExists("text", R), B.checkFnExists("instructionName", R), B.checkFnExists("elementName", R), B.checkFnExists("attributeName", R), B.checkFnExists("attributeValue", R), B.checkFnExists("attributes", R), n.opt = { strictEntities: !0 }, n.onopentag = Pe, n.ontext = Fe, n.oncomment = Ie, n.onclosetag = Le, n.onerror = Be, n.oncdata = Re, n.ondoctype = ze, n.onprocessinginstruction = V, n.write(e).close(), r[R.elementsKey] && (t = r[R.elementsKey], delete r[R.elementsKey], r[R.elementsKey] = t, delete r.text), r;
		}
		var He = Oe, Ue = Ve, H, We, U = Oe, W = m;
		function G(e, t, n) {
			return (!n && e.spaces ? "\n" : "") + Array(t + 1).join(e.spaces);
		}
		function K(e, t, n) {
			if (t.ignoreAttributes) return "";
			var r, i, a, o, s = [];
			for (r in e = "attributesFn" in t ? t.attributesFn(e, We, H) : e) e.hasOwnProperty(r) && e[r] !== null && e[r] !== void 0 && (o = t.noQuotesForNativeAttributes && typeof e[r] != "string" ? "" : "\"", i = (i = "" + e[r]).replace(/"/g, "&quot;"), a = "attributeNameFn" in t ? t.attributeNameFn(r, i, We, H) : r, s.push(t.spaces && t.indentAttributes ? G(t, n + 1, !1) : " "), s.push(a + "=" + o + ("attributeValueFn" in t ? t.attributeValueFn(i, r, We, H) : i) + o));
			return e && Object.keys(e).length && t.spaces && t.indentAttributes && s.push(G(t, n, !1)), s.join("");
		}
		function q(e, t, n) {
			return H = e, We = "xml", t.ignoreDeclaration ? "" : "<?xml" + K(e[t.attributesKey], t, n) + "?>";
		}
		function Ge(e, t, n) {
			if (t.ignoreInstruction) return "";
			for (var r in e) if (e.hasOwnProperty(r)) break;
			var i = "instructionNameFn" in t ? t.instructionNameFn(r, e[r], We, H) : r;
			return typeof e[r] == "object" ? "<?" + (We = i) + K((H = e)[r][t.attributesKey], t, n) + "?>" : (n = e[r] || "", "<?" + i + ((n = "instructionFn" in t ? t.instructionFn(n, r, We, H) : n) ? " " + n : "") + "?>");
		}
		function Ke(e, t) {
			return t.ignoreComment ? "" : "<!--" + ("commentFn" in t ? t.commentFn(e, We, H) : e) + "-->";
		}
		function qe(e, t) {
			return t.ignoreCdata ? "" : "<![CDATA[" + ("cdataFn" in t ? t.cdataFn(e, We, H) : e.replace("]]>", "]]]]><![CDATA[>")) + "]]>";
		}
		function J(e, t) {
			return t.ignoreDoctype ? "" : "<!DOCTYPE " + ("doctypeFn" in t ? t.doctypeFn(e, We, H) : e) + ">";
		}
		function Je(e, t) {
			return t.ignoreText ? "" : (e = (e = (e = "" + e).replace(/&amp;/g, "&")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "textFn" in t ? t.textFn(e, We, H) : e);
		}
		function Ye(e, t, n) {
			We = (H = e).name;
			var r = [], i = "elementNameFn" in t ? t.elementNameFn(e.name, e) : e.name, a = (r.push("<" + i), e[t.attributesKey] && r.push(K(e[t.attributesKey], t, n)), e[t.elementsKey] && e[t.elementsKey].length || e[t.attributesKey] && e[t.attributesKey]["xml:space"] === "preserve");
			return (a ||= "fullTagEmptyElementFn" in t ? t.fullTagEmptyElementFn(e.name, e) : t.fullTagEmptyElement) ? (r.push(">"), e[t.elementsKey] && e[t.elementsKey].length && (r.push(Xe(e[t.elementsKey], t, n + 1)), We = (H = e).name), r.push(t.spaces && function(e, t) {
				var n;
				if (e.elements && e.elements.length) for (n = 0; n < e.elements.length; ++n) switch (e.elements[n][t.typeKey]) {
					case "text":
						if (t.indentText) return 1;
						break;
					case "cdata":
						if (t.indentCdata) return 1;
						break;
					case "instruction":
						if (t.indentInstruction) return 1;
						break;
					default: return 1;
				}
			}(e, t) ? "\n" + Array(n + 1).join(t.spaces) : ""), r.push("</" + i + ">")) : r.push("/>"), r.join("");
		}
		function Xe(e, t, n, r) {
			return e.reduce(function(e, i) {
				var a = G(t, n, r && !e);
				switch (i.type) {
					case "element": return e + a + Ye(i, t, n);
					case "comment": return e + a + Ke(i[t.commentKey], t);
					case "doctype": return e + a + J(i[t.doctypeKey], t);
					case "cdata": return e + (t.indentCdata ? a : "") + qe(i[t.cdataKey], t);
					case "text": return e + (t.indentText ? a : "") + Je(i[t.textKey], t);
					case "instruction":
						var o = {};
						return o[i[t.nameKey]] = i[t.attributesKey] ? i : i[t.instructionKey], e + (t.indentInstruction ? a : "") + Ge(o, t, n);
				}
			}, "");
		}
		function Ze(e, t, n) {
			for (var r in e) if (e.hasOwnProperty(r)) switch (r) {
				case t.parentKey:
				case t.attributesKey: break;
				case t.textKey:
					if (t.indentText || n) return !0;
					break;
				case t.cdataKey:
					if (t.indentCdata || n) return !0;
					break;
				case t.instructionKey:
					if (t.indentInstruction || n) return !0;
					break;
				case t.doctypeKey:
				case t.commentKey:
				default: return !0;
			}
			return !1;
		}
		function Qe(e, t, n, r) {
			var i, a, o, s = [];
			for (a in e) if (e.hasOwnProperty(a)) for (o = W(e[a]) ? e[a] : [e[a]], i = 0; i < o.length; ++i) {
				switch (a) {
					case t.declarationKey:
						s.push(q(o[i], t, n));
						break;
					case t.instructionKey:
						s.push((t.indentInstruction ? G(t, n, r) : "") + Ge(o[i], t, n));
						break;
					case t.attributesKey:
					case t.parentKey: break;
					case t.textKey:
						s.push((t.indentText ? G(t, n, r) : "") + Je(o[i], t));
						break;
					case t.cdataKey:
						s.push((t.indentCdata ? G(t, n, r) : "") + qe(o[i], t));
						break;
					case t.doctypeKey:
						s.push(G(t, n, r) + J(o[i], t));
						break;
					case t.commentKey:
						s.push(G(t, n, r) + Ke(o[i], t));
						break;
					default: s.push(G(t, n, r) + function(e, t, n, r, i) {
						H = e, We = t;
						var a = "elementNameFn" in n ? n.elementNameFn(t, e) : t;
						if (e == null || e === "") return "fullTagEmptyElementFn" in n && n.fullTagEmptyElementFn(t, e) || n.fullTagEmptyElement ? "<" + a + "></" + a + ">" : "<" + a + "/>";
						var o = [];
						if (t) {
							if (o.push("<" + a), typeof e != "object") return o.push(">" + Je(e, n) + "</" + a + ">"), o.join("");
							e[n.attributesKey] && o.push(K(e[n.attributesKey], n, r));
							var s = Ze(e, n, !0) || e[n.attributesKey] && e[n.attributesKey]["xml:space"] === "preserve";
							if (!(s ||= "fullTagEmptyElementFn" in n ? n.fullTagEmptyElementFn(t, e) : n.fullTagEmptyElement)) return o.push("/>"), o.join("");
							o.push(">");
						}
						return o.push(Qe(e, n, r + 1, !1)), H = e, (We = t) && o.push((i ? G(n, r, !1) : "") + "</" + a + ">"), o.join("");
					}(o[i], a, t, n, Ze(o[i], t)));
				}
				r &&= !s.length;
			}
			return s.join("");
		}
		function $e(e, t) {
			n = t, n = U.copyOptions(n), U.ensureFlagExists("ignoreDeclaration", n), U.ensureFlagExists("ignoreInstruction", n), U.ensureFlagExists("ignoreAttributes", n), U.ensureFlagExists("ignoreText", n), U.ensureFlagExists("ignoreComment", n), U.ensureFlagExists("ignoreCdata", n), U.ensureFlagExists("ignoreDoctype", n), U.ensureFlagExists("compact", n), U.ensureFlagExists("indentText", n), U.ensureFlagExists("indentCdata", n), U.ensureFlagExists("indentAttributes", n), U.ensureFlagExists("indentInstruction", n), U.ensureFlagExists("fullTagEmptyElement", n), U.ensureFlagExists("noQuotesForNativeAttributes", n), U.ensureSpacesExists(n), typeof n.spaces == "number" && (n.spaces = Array(n.spaces + 1).join(" ")), U.ensureKeyExists("declaration", n), U.ensureKeyExists("instruction", n), U.ensureKeyExists("attributes", n), U.ensureKeyExists("text", n), U.ensureKeyExists("comment", n), U.ensureKeyExists("cdata", n), U.ensureKeyExists("doctype", n), U.ensureKeyExists("type", n), U.ensureKeyExists("name", n), U.ensureKeyExists("elements", n), U.checkFnExists("doctype", n), U.checkFnExists("instruction", n), U.checkFnExists("cdata", n), U.checkFnExists("comment", n), U.checkFnExists("text", n), U.checkFnExists("instructionName", n), U.checkFnExists("elementName", n), U.checkFnExists("attributeName", n), U.checkFnExists("attributeValue", n), U.checkFnExists("attributes", n), U.checkFnExists("fullTagEmptyElement", n);
			var n, r = [];
			return H = e, We = "_root_", (t = n).compact ? r.push(Qe(e, t, 0, !0)) : (e[t.declarationKey] && r.push(q(e[t.declarationKey], t, 0)), e[t.elementsKey] && e[t.elementsKey].length && r.push(Xe(e[t.elementsKey], t, 0, !r.length))), r.join("");
		}
		var et, tt = $e, nt = l({
			xml2js: Ve,
			xml2json: function(e, t) {
				var n;
				return t = t, t = He.copyOptions(t), He.ensureSpacesExists(t), t = Ue(e, e = t), n = "compact" in e && e.compact ? "_parent" : "parent", ("addParent" in e && e.addParent ? JSON.stringify(t, function(e, t) {
					return e === n ? "_" : t;
				}, e.spaces) : JSON.stringify(t, null, e.spaces)).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
			},
			js2xml: $e,
			json2xml: function(e, t) {
				var n = null;
				if (typeof (e = e instanceof Buffer ? e.toString() : e) == "string") try {
					n = JSON.parse(e);
				} catch {
					throw Error("The JSON structure is invalid");
				}
				else n = e;
				return tt(n, t);
			}
		}), rt = {
			raster: {},
			vector: {}
		};
		function it(e) {
			return e && (e = nt.xml2js(e), e.elements && 0 < e.elements.length && (e.elements.length !== 1 && console.warn("invalid xml!"), e.elements[0]) && e.elements[0].elements) ? e.elements[0].elements.map(function(e) {
				var t = e.attributes;
				return e.elements && 0 < e.elements.length && (t.options = e.elements.map(function(e) {
					return e.elements[0].text;
				})), t;
			}) : null;
		}
		function at() {
			for (var e, n, r, i = b.GDALGetDriverCount(), a = 0; a < i; a += 1) {
				var o = b.GDALGetDriver(a), s = (o = o, r = n = s = e = void 0, e = b.GDALGetMetadataItem(o, "DMD_EXTENSIONS", null), (s = (s = b.GDALGetMetadataItem(o, "DMD_EXTENSION", null)) === "" && e !== "" ? e.split(" ")[0] : s) !== "" && (s = s.replace(".", "").replace("/", "")), (n = b.GDALGetDescription(o)) === "GeoJSON" && (s = "geojson"), r = b.GDALGetMetadataItem(o, "DMD_LONGNAME", null), {
					extension: s,
					extensions: e,
					shortName: n,
					longName: r,
					isReadable: b.GDALGetMetadataItem(o, "DCAP_OPEN", null) === "YES",
					isWritable: b.GDALGetMetadataItem(o, "DCAP_CREATE", null) === "YES" || b.GDALGetMetadataItem(o, "DCAP_CREATECOPY", null) === "YES",
					isRaster: b.GDALGetMetadataItem(o, "DCAP_RASTER", null) === "YES",
					isVector: b.GDALGetMetadataItem(o, "DCAP_VECTOR", null) === "YES",
					openOptionsList: it(b.GDALGetMetadataItem(o, "DMD_OPENOPTIONLIST", null)),
					creationOptionList: it(b.GDALGetMetadataItem(o, "DMD_CREATIONOPTIONLIST", null)),
					layerCreationOptionList: it(b.GDALGetMetadataItem(o, "DS_LAYER_CREATIONOPTIONLIST", null)),
					helpUrl: b.GDALGetMetadataItem(o, "DMD_HELPTOPIC", null)
				});
				s.isRaster && (rt.raster[s.shortName] = t(t({ index: a }, s), {}, { type: "raster" })), s.isVector && (rt.vector[s.shortName] = t(t({ index: a }, s), {}, { type: "vector" }));
			}
		}
		function ot(e) {
			var t = b.GDALGetFileList(e);
			if (!t) return [];
			for (var n = [], r = 0; r < 100; r += 1) {
				var i = b.Module.HEAP32[t + 4 * r >> 2];
				if (i === 0) break;
				i = b.Module.UTF8ToString(i), n.push(i);
			}
			return n;
		}
		function st(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = ee(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALInfoOptionsNew(o.ptr, null)), c = b.GDALInfo(e.pointer, s);
				b.GDALInfoOptionsFree(s), S(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function ct(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = ee(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALVectorInfoOptionsNew(o.ptr, null)), c = b.GDALVectorInfo(e.pointer, s);
				b.GDALVectorInfoOptionsFree(s), S(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function lt() {
			!p && typeof importScripts != "function" || b.Module.FS.unmount(C);
		}
		var ut = {
			ogr2ogr: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALVectorTranslateOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-f") + 1), u = "unknown", l = (l !== 0 && (l = t[l], d = rt.vector[l]) && (u = l === "MapInfo File" && t.indexOf("FORMAT=MIF") !== -1 ? "mif" : d.extension), n || e.path.split(".", 1)[0]), d = `${w}/${l}.${u}`, c = b.GDALVectorTranslate(d, null, 1, c, s, null), f = ot(c);
					b.GDALVectorTranslateOptionsFree(s), S(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${T}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${w}/`, `${T}/`)
							};
						})
					});
				});
			},
			gdal_translate: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALTranslateOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "unknown", c = (c !== 0 && (c = t[c], c = rt.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${w}/${c}.${l}`, d = b.GDALTranslate(u, e.pointer, s, null), f = ot(d);
					b.GDALTranslateOptionsFree(s), S(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${T}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${w}/`, `${T}/`)
							};
						})
					});
				});
			},
			gdal_rasterize: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALRasterizeOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "tif", c = (c !== 0 && (c = t[c], c = rt.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${w}/${c}.${l}`, d = b.GDALRasterize(u, null, e.pointer, s, null), f = ot(d);
					b.GDALRasterizeOptionsFree(s), S(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${T}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${w}/`, `${T}/`)
							};
						})
					});
				});
			},
			gdalwarp: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALWarpAppOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-of") + 1), u = "unknown", l = (l !== 0 && (l = t[l], l = rt.raster[l]) && (u = l.extension), n || e.path.split(".", 1)[0]), d = `${w}/${l}.${u}`, c = b.GDALWarp(d, null, 1, c, s, null), f = ot(c);
					b.GDALWarpAppOptionsFree(s), S(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${T}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${w}/`, `${T}/`)
							};
						})
					});
				});
			},
			gdaltransform: function(e, t) {
				return new Promise(function(n) {
					for (var r = new Float64Array(e.map(function(e) {
						return e[0];
					})), i = new Float64Array(e.map(function(e) {
						return e[1];
					})), a = new Float64Array(e.map(function(e) {
						return e[2] || 0;
					})), o = b.Module._malloc(r.length * r.BYTES_PER_ELEMENT), s = b.Module._malloc(i.length * i.BYTES_PER_ELEMENT), c = b.Module._malloc(a.length * a.BYTES_PER_ELEMENT), l = (b.Module.HEAPF64.set(r, o / r.BYTES_PER_ELEMENT), b.Module.HEAPF64.set(i, s / i.BYTES_PER_ELEMENT), b.Module.HEAPF64.set(a, c / a.BYTES_PER_ELEMENT), !1), u = !1, d = [], f = 0; f < t.length; f += 1) switch (t[f]) {
						case "-s_srs":
							d.push(`SRC_SRS=${t[f += 1]}`);
							break;
						case "-t_srs":
							d.push(`DST_SRS=${t[f += 1]}`);
							break;
						case "-ct":
							d.push(`COORDINATE_OPERATION=${t[f += 1]}`);
							break;
						case "-order":
							d.push(`MAX_GCP_ORDER=${t[f += 1]}`);
							break;
						case "-tps":
							d.push("METHOD=GCP_TPS");
							break;
						case "-rpc":
							d.push("METHOD=RPC");
							break;
						case "-geoloc":
							d.push("METHOD=GEOLOC_ARRAY");
							break;
						case "-i":
							l = !0;
							break;
						case "-to":
							d.push(`${t[f += 1]}`);
							break;
						case "-output_xy": u = !0;
					}
					for (var p = ee(d), m = b.GDALCreateGenImgProjTransformer2(null, null, p.ptr), h = (b.GDALGenImgProjTransform(m, l, e.length, o, s, c, null), [
						Array.from(b.Module.HEAPF64.subarray(o / r.BYTES_PER_ELEMENT, o / r.BYTES_PER_ELEMENT + r.length)),
						Array.from(b.Module.HEAPF64.subarray(s / i.BYTES_PER_ELEMENT, s / i.BYTES_PER_ELEMENT + i.length)),
						Array.from(b.Module.HEAPF64.subarray(c / a.BYTES_PER_ELEMENT, c / a.BYTES_PER_ELEMENT + a.length))
					]), g = [], _ = 0; _ < h[0].length; _ += 1) g.push(u ? [h[0][_], h[1][_]] : [
						h[0][_],
						h[1][_],
						h[2][_]
					]);
					b.Module._free(o), b.Module._free(s), b.Module._free(c), S(p), b.GDALDestroyGenImgProjTransformer(m), n(g);
				});
			},
			gdal_location_info: function(e, t) {
				return new Promise(function(n, r) {
					var i = b.OSRNewSpatialReference("GEOGCS[\"GCS_WGS_1984\",DATUM[\"D_WGS_1984\",SPHEROID[\"WGS_1984\",6378137,298.257223563]],PRIMEM[\"Greenwich\",0],UNIT[\"Degree\",0.017453292519943295]]"), a = (b.OSRSetAxisMappingStrategy(i, 0), b.GDALGetSpatialRef(e.pointer)), i = b.OCTNewCoordinateTransformation(i, a), a = b.CPLAtof(String(t[0])), o = b.CPLAtof(String(t[1])), s = b.Module._malloc(8), a = (b.Module.setValue(s, a, "double"), b.Module._malloc(8));
					b.Module.setValue(a, o, "double"), b.OCTTransform(i, 1, a, s, null) || r(/* @__PURE__ */ Error("Failed to perform OCTTransform")), o = b.Module.getValue(a, "double"), i = b.Module.getValue(s, "double"), a = b.Module._malloc(6 * Float64Array.BYTES_PER_ELEMENT), b.GDALGetGeoTransform(e.pointer, a), s = b.Module._malloc(6 * Float64Array.BYTES_PER_ELEMENT), b.GDALInvGeoTransform(a, s) || r(/* @__PURE__ */ Error("Failed to invert transform")), a = b.Module.HEAPF64.subarray(s / Float64Array.BYTES_PER_ELEMENT, s / Float64Array.BYTES_PER_ELEMENT + 6), n({
						pixel: Math.floor(a[0] + a[1] * o + a[2] * i),
						line: Math.floor(a[3] + a[4] * o + a[5] * i)
					});
				});
			},
			gdalinfo: st,
			ogrinfo: ct,
			open: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : [], r = e, i = ee(t);
				return Array.isArray(r) || typeof FileList == "function" && r instanceof FileList || (r = [r]), new Promise(function(e, t) {
					var o, s = [], c = [];
					a(r).forEach(function(e) {
						!(typeof e == "string" || e instanceof String) || e.substring(0, C.length + 1) !== `${C}/` && e.substring(0, w.length + 1) !== `${w}/` ? c.push(e) : s.push({
							name: e.substring(e.indexOf("/", 1) + 1),
							internal: !0,
							prefix: e.substring(0, e.indexOf("/", 1))
						});
					}), o = c, new Promise(function(e) {
						var t, n;
						o.length === 0 ? e([]) : p ? (t = [], o.forEach(function(e) {
							var e = e.split("/"), n = e.pop(), e = e.join("/") || ".";
							et !== e && (et && lt(), et = e, b.Module.FS.mount(b.Module.NODEFS, { root: e }, C)), t.push({ name: n });
						}), e(t)) : typeof importScripts == "function" ? (et && lt(), b.Module.FS.mount(b.Module.WORKERFS, { files: o }, C), et = !0, e(o)) : (n = [], o.forEach(function(e) {
							n.push(e.arrayBuffer());
						}), Promise.all(n).then(function(t) {
							t.forEach(function(e, t) {
								e = new Uint8Array(e), b.Module.FS.writeFile(`${C}/${o[t].name}`, e);
							}), e(o);
						}));
					}).then(function(r) {
						for (var o = [].concat(a(r), s), c = [], l = (b.CPLErrorReset(), {}), u = [], d = function() {
							var e = o[f].name, t = e.split(".", 1)[0];
							if (l[t] || (l[t] = {}), l[t].pointer) return 0;
							l[t].path = e;
							var r = n && n.length ? `/${n.join("/")}/` : "", a = `${r}${C}/${e}`, s = (o[f].internal && (a = `${r}${o[f].prefix}/${e}`), b.GDALOpenEx(a, null, null, i.ptr, null));
							if (s === 0) return r = x(), c.push(r), delete l[t], 0;
							l[t].pointer = s;
							function d() {
								var e = b.GDALGetRasterCount(s), n = b.GDALDatasetGetLayerCount(s);
								l[t].type = 0 < e && n === 0 ? "raster" : "vector";
							}
							e = st(l[t]).then(function(e) {
								if (e && e.bands) {
									var n = e.size && 2 <= e.size.length && (0 < e.size[0] || 0 < e.size[1]);
									if (l[t].type = 0 < e.bands.length && n ? "raster" : "vector", l[t].type === "vector") return ct(l[t]).then(function(e) {
										l[t].info = e;
									});
									l[t].info = e;
								} else d();
								return !0;
							}).catch(d), u.push(e);
						}, f = 0; f < o.length; f += 1) d();
						S(i), Promise.allSettled(u).then(function() {
							var n = Object.values(l);
							0 < n.length || c.length === 0 ? e({
								datasets: n,
								errors: c
							}) : t(c);
						});
					});
				});
			},
			close: function(e) {
				return new Promise(function(t) {
					b.GDALClose(e.pointer), t();
				});
			},
			getInfo: function(e) {
				return new Promise(function(t) {
					var n = b.GDALGetRasterCount(e.pointer), r = b.GDALDatasetGetLayerCount(e.pointer);
					if (0 < n && r === 0) {
						var i = b.GDALGetRasterXSize(e.pointer), a = b.GDALGetRasterYSize(e.pointer), o = b.GDALGetProjectionRef(e.pointer), s = b.Module._malloc(6 * Float64Array.BYTES_PER_ELEMENT), c = (b.GDALGetGeoTransform(e.pointer, s), b.Module.HEAPF64.subarray(s / Float64Array.BYTES_PER_ELEMENT, s / Float64Array.BYTES_PER_ELEMENT + 6)), s = [
							[0, 0],
							[i, 0],
							[i, a],
							[0, a]
						].map(function(e) {
							var t = e[0], e = e[1];
							return [c[0] + c[1] * t + c[2] * e, c[3] + c[4] * t + c[5] * e];
						}), l = b.GDALGetDatasetDriver(e.pointer), l = b.GDALGetDriverLongName(l), u = b.OGR_DS_GetName(e.pointer);
						t(JSON.parse(JSON.stringify({
							type: "raster",
							bandCount: n,
							width: i,
							height: a,
							projectionWkt: o,
							coordinateTransform: c,
							corners: s,
							driverName: l,
							dsName: u
						})));
					} else {
						for (var d = [], f = 0; f < r; f += 1) {
							var p = b.OGR_DS_GetLayer(e.pointer, f), m = b.OGR_L_GetName(p), p = b.OGR_L_GetFeatureCount(p, 1);
							d.push({
								name: m,
								featureCount: p
							});
						}
						n = d.reduce(function(e, t) {
							return e + t.featureCount;
						}, 0), i = b.OGR_DS_GetName(e.pointer), a = b.GDALGetDatasetDriver(e.pointer), t({
							type: "vector",
							layerCount: r,
							featureCount: n,
							layers: d,
							dsName: i,
							driverName: b.GDALGetDriverLongName(a)
						});
					}
				});
			},
			getOutputFiles: function() {
				return new Promise(function(e) {
					e(function e(t) {
						var n = 0 < arguments.length && t !== void 0 ? t : w.substr(1), r = n.split("/").reduce(function(e, t) {
							return e.contents[t];
						}, b.Module.FS.root).contents, i = [];
						return Object.keys(r).forEach(function(t) {
							var o = r[t];
							o.usedBytes ? i.push({
								path: `/${n}/${t}`,
								size: o.usedBytes
							}) : o.contents && i.push.apply(i, a(e(`${n}/${t}`)));
						}), i;
					}());
				});
			},
			getFileBytes: function(e) {
				return new Promise(function(t) {
					var n;
					e ? (n = e.local || e, t(b.Module.FS.readFile(n, { encoding: "binary" }))) : t(/* @__PURE__ */ new Uint8Array());
				});
			},
			drivers: rt,
			Module: b.Module
		};
		function dt(e) {
			var n;
			onmessage = function(r) {
				var i;
				return r.data && r.data.func === "constructor" ? (i = { useWorker: !1 }, r.data.params && r.data.params.config && (i = t(t({}, r.data.params.config), i)), (n = e(i)).then(function(e) {
					return e = e.drivers, postMessage({
						success: !0,
						id: "onload",
						data: e
					});
				}).catch(function(e) {
					return postMessage({
						success: !1,
						id: "onload",
						data: e
					});
				}), null) : n.then(function(e) {
					var t = this;
					this.data && this.data.func && e[this.data.func] ? e[this.data.func].apply(e, a(this.data.params)).then(function(e) {
						postMessage({
							success: !0,
							id: t.data.id,
							data: e
						});
					}).catch(function(e) {
						postMessage({
							success: !1,
							id: t.data.id,
							data: { message: e.message }
						});
					}) : console.error("undefined function", this.data);
				}.bind(r)).catch(function(e) {
					postMessage({
						success: !1,
						id: this.id,
						data: {
							no: -1,
							message: e.message
						}
					});
				}.bind(r));
			};
		}
		var ft, pt = {
			gdalWorkerWrapper: null,
			drivers: null
		}, _ = function() {
			function e(t, n, r) {
				var i = this;
				if (!(this instanceof e)) throw TypeError("Cannot call a class as a function");
				this.promises = { onload: {
					resolve: r,
					reject: console.error
				} }, this.gdalWorker = new Worker(t), this.gdalWorker.onmessage = function(e) {
					e.data && e.data.id && i.promises[e.data.id] && (e.data.success ? i.promises[e.data.id].resolve(e.data.data) : i.promises[e.data.id].reject(e.data.data));
				}, this.gdalWorker.postMessage({
					func: "constructor",
					params: { config: n }
				});
			}
			var t = e, n, i;
			return (n = [{
				key: "call",
				value: function(e) {
					var t = this;
					return new Promise(function(n, r) {
						e.id = Math.floor(1e5 * Math.random()), t.promises[e.id] = {
							resolve: n,
							reject: r
						}, t.gdalWorker.postMessage(e);
					});
				}
			}, {
				key: "terminate",
				value: function() {
					this.gdalWorker.terminate(), delete this.gdalWorker, delete this.promises;
				}
			}]) && r(t.prototype, n), i && r(t, i), Object.defineProperty(t, "prototype", { writable: !1 }), e;
		}(), Oe = new Proxy({}, { get: function(e, t) {
			return t === "then" || t === "catch" ? e : t === "drivers" ? pt.drivers : function() {
				var e = [...arguments];
				return new Promise(function(n, r) {
					pt.gdalWorkerWrapper.call({
						func: t,
						params: e
					}).then(function(e) {
						n(e);
					}).catch(function(e) {
						return r(e);
					});
				});
			};
		} }), mt = {
			variables: pt,
			WorkerWrapper: _,
			gdalProxy: Oe
		};
		function ht() {
			var e, t, n = 0 < arguments.length && arguments[0] !== void 0 ? arguments[0] : {};
			return ft ||= p || !1 === n.useWorker ? new Promise(function(e, t) {
				var r = b.Module, a = r.onAbort;
				r.onAbort = function(e) {
					t(Error(e)), a && a(e);
				}, r.print = function(e) {
					n.logHandler ? n.logHandler(e, "stdout") : console.debug(`gdal stdout: ${e}`);
				}, r.printErr = function(e) {
					n.errorHandler ? n.errorHandler(e, "stderr") : console.error(`gdal stderr: ${e}`);
				}, r.preRun = [function(e) {
					var t = e.ENV;
					t.PROJ_LIB = "/usr/share/proj", t.GDAL_DATA = "/usr/share/gdal", t.DXF_FEATURE_LIMIT_PER_BLOCK = "-1", t.GDAL_NUM_THREADS = "0", t.GDAL_ENABLE_DEPRECATED_DRIVER_GTM = "YES", t.CPL_LOG_ERRORS = "ON", n.env && Object.entries(n.env).forEach(function(e) {
						var e = i(e, 2), n = e[0], e = e[1];
						t[n] = e;
					});
				}], r.onRuntimeInitialized = function() {
					var e, t;
					b.GDALOpen || ((t = b.Module).ccall("GDALAllRegister", null, [], []), b.GDALOpen = t.cwrap("GDALOpen", "number", ["string"]), b.GDALOpenEx = t.cwrap("GDALOpenEx", "number", [
						"string",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALClose = t.cwrap("GDALClose", null, ["number"]), b.CPLErrorReset = t.cwrap("CPLErrorReset", null, []), b.CPLSetErrorHandler = t.cwrap("CPLSetErrorHandler", "number", ["number"]), b.CPLQuietErrorHandler = t.cwrap("CPLQuietErrorHandler", null, [
						"number",
						"number",
						"string"
					]), b.CPLGetLastErrorNo = t.cwrap("CPLGetLastErrorNo", "number", []), b.CPLGetLastErrorMsg = t.cwrap("CPLGetLastErrorMsg", "string", []), b.CPLGetLastErrorType = t.cwrap("CPLGetLastErrorType", "number", []), b.CPLSetConfigOption = t.cwrap("CPLSetConfigOption", null, ["string", "string"]), b.CPLSetThreadLocalConfigOption = t.cwrap("CPLSetThreadLocalConfigOption", null, ["string", "string"]), b.GDALGetRasterCount = t.cwrap("GDALGetRasterCount", "number", ["number"]), b.GDALGetRasterXSize = t.cwrap("GDALGetRasterXSize", "number", ["number"]), b.GDALGetRasterYSize = t.cwrap("GDALGetRasterYSize", "number", ["number"]), b.GDALGetProjectionRef = t.cwrap("GDALGetProjectionRef", "string", ["number"]), b.GDALGetGeoTransform = t.cwrap("GDALGetGeoTransform", "number", ["number", "number"]), b.GDALInvGeoTransform = t.cwrap("GDALInvGeoTransform", "number", ["number", "number"]), b.GDALVectorTranslate = t.cwrap("GDALVectorTranslate", "number", [
						"string",
						"number",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALVectorTranslateOptionsNew = t.cwrap("GDALVectorTranslateOptionsNew", "number", ["number", "number"]), b.GDALVectorTranslateOptionsFree = t.cwrap("GDALVectorTranslateOptionsFree", "number", ["number"]), b.GDALDatasetGetLayerCount = t.cwrap("GDALDatasetGetLayerCount", "number", ["number"]), b.GDALDatasetGetLayer = t.cwrap("GDALDatasetGetLayer", "number", ["number", "number"]), b.OGR_DS_GetLayerCount = t.cwrap("OGR_DS_GetLayerCount", "number", ["number"]), b.OGR_DS_GetName = t.cwrap("OGR_DS_GetName", "string", ["number"]), b.OGR_DS_GetLayer = t.cwrap("OGR_DS_GetLayer", "number", ["number", "number"]), b.OGR_L_GetName = t.cwrap("OGR_L_GetName", "string", ["number"]), b.OGR_DS_GetDriver = t.cwrap("OGR_DS_GetDriver", "number", ["number"]), b.OGR_Dr_GetName = t.cwrap("OGR_Dr_GetName", "string", ["number"]), b.GDALGetDatasetDriver = t.cwrap("GDALGetDatasetDriver", "number", ["number"]), b.GDALGetDriverLongName = t.cwrap("GDALGetDriverLongName", "string", ["number"]), b.GDALGetDriverShortName = t.cwrap("GDALGetDriverShortName", "string", ["number"]), b.GDALTranslate = t.cwrap("GDALTranslate", "number", [
						"string",
						"number",
						"number",
						"number"
					]), b.GDALTranslateOptionsNew = t.cwrap("GDALTranslateOptionsNew", "number", ["number", "number"]), b.GDALTranslateOptionsFree = t.cwrap("GDALTranslateOptionsFree", "number", ["number"]), b.GDALRasterize = t.cwrap("GDALRasterize", "number", [
						"string",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALRasterizeOptionsNew = t.cwrap("GDALRasterizeOptionsNew", "number", ["number", "number"]), b.GDALRasterizeOptionsFree = t.cwrap("GDALRasterizeOptionsFree", "number", ["number"]), b.GDALWarp = t.cwrap("GDALWarp", "number", [
						"string",
						"number",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALWarpAppOptionsNew = t.cwrap("GDALWarpAppOptionsNew", "number", ["number", "number"]), b.GDALWarpAppOptionsSetProgress = t.cwrap("GDALWarpAppOptionsSetProgress", "number", [
						"number",
						"number",
						"number"
					]), b.GDALWarpAppOptionsFree = t.cwrap("GDALWarpAppOptionsFree", "number", ["number"]), b.OSRNewSpatialReference = t.cwrap("OSRNewSpatialReference", "number", ["string"]), b.OSRDestroySpatialReference = t.cwrap("OSRDestroySpatialReference", "number", ["number"]), b.OCTNewCoordinateTransformation = t.cwrap("OCTNewCoordinateTransformation", "number", ["number", "number"]), b.OCTDestroyCoordinateTransformation = t.cwrap("OCTDestroyCoordinateTransformation", "number", ["number"]), b.OCTTransform = t.cwrap("OCTTransform", "number", [
						"number",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALGetDriverCount = t.cwrap("GDALGetDriverCount", "number", []), b.OGRGetDriverCount = t.cwrap("OGRGetDriverCount", "number", []), b.GDALGetDriver = t.cwrap("GDALGetDriver", "number", ["number"]), b.OGRGetDriver = t.cwrap("OGRGetDriver", "number", ["number"]), b.GDALGetMetadataItem = t.cwrap("GDALGetMetadataItem", "string", [
						"number",
						"string",
						"string"
					]), b.GDALGetDescription = t.cwrap("GDALGetDescription", "string", ["number"]), b.OGR_L_GetFeatureCount = t.cwrap("OGR_L_GetFeatureCount", "number", ["number", "number"]), b.GDALGenImgProjTransform = t.cwrap("GDALGenImgProjTransform", "number", [
						"number",
						"number",
						"number",
						"number",
						"number",
						"number",
						"number"
					]), b.GDALCreateGenImgProjTransformer2 = t.cwrap("GDALCreateGenImgProjTransformer2", "number", [
						"number",
						"number",
						"number"
					]), b.GDALDestroyGenImgProjTransformer = t.cwrap("GDALDestroyGenImgProjTransformer", null, ["number"]), b.OSRSetFromUserInput = t.cwrap("OSRSetFromUserInput", "number", ["number", "string"]), b.OSRExportToWkt = t.cwrap("OSRExportToWkt", "number", ["number", "number"]), b.GDALGetSpatialRef = t.cwrap("GDALGetSpatialRef", "number", ["number"]), b.CPLAtof = t.cwrap("CPLAtof", "number", ["string"]), b.OSRSetAxisMappingStrategy = t.cwrap("OSRSetAxisMappingStrategy", null, ["number", "number"]), b.GDALInfo = t.cwrap("GDALInfo", "string", ["number", "number"]), b.GDALInfoOptionsNew = t.cwrap("GDALInfoOptionsNew", "number", ["number", "number"]), b.GDALInfoOptionsFree = t.cwrap("GDALInfoOptionsFree", null, ["number"]), b.GDALVectorInfo = t.cwrap("GDALVectorInfo", "string", ["number", "number"]), b.GDALVectorInfoOptionsNew = t.cwrap("GDALVectorInfoOptionsNew", "number", ["number", "number"]), b.GDALVectorInfoOptionsFree = t.cwrap("GDALVectorInfoOptionsFree", null, ["number"]), b.GDALGetFileList = t.cwrap("GDALGetFileList", "number", ["number"])), r.FS.mkdir(C), r.FS.mkdir(w), n.dest && (t = n.dest, T = t, e = n.dest, p) && b.Module.FS.mount(b.Module.NODEFS, { root: e }, w), at();
				}, r.locateFile = function(e) {
					var t = e, e = (n.paths && n.paths.wasm && e.split(".").pop() === "wasm" ? t = n.paths.wasm : n.paths && n.paths.data && e.split(".").pop() === "data" && (t = n.paths.data), ""), e = (n.path ? (e = n.path).slice(-1) !== "/" && (e += "/") : p && (e = "node_modules/gdal3.js/dist/package/"), e + t);
					return e = p || e.substring(0, 4) === "http" || e[0] === "/" ? e : `/${e}`;
				}, p && (r.getPreloadedPackage = function(e) {
					return f.readFileSync(`./${e}`, { flag: "r" }).buffer;
				}), y(b.Module).then(function() {
					e(ut);
				});
			}) : (e = n.paths && n.paths.js || "gdal3.js", t = "", n.path && (t = n.path).slice(-1) !== "/" && (t += "/"), new Promise(function(r) {
				mt.variables.gdalWorkerWrapper = new mt.WorkerWrapper(`${t}${e}`, n, function(e) {
					mt.variables.drivers = e, r(mt.gdalProxy);
				});
			}));
		}
		return p && (global.location = { pathname: "./" }), typeof window < "u" && (window.initGdalJs = ht), typeof importScripts == "function" && dt(ht), ht;
	});
})))();
var ie = [
	"name",
	"title",
	"名称",
	"名字",
	"姓名",
	"标题",
	"heibt",
	"desc",
	"nom",
	"street",
	"road",
	"label",
	"titel",
	"beschreibung",
	"strasse",
	"beschriftung"
], ae = [
	"type",
	"class",
	"cat",
	"typ",
	"klasse",
	"kategorie",
	"类"
];
function oe(e) {
	for (let t of ie) {
		let n = e.find((e) => e.toLowerCase() === t) ?? e.find((e) => e.toLowerCase().includes(t) && !ae.some((t) => e.toLowerCase().includes(t)));
		if (n) return n;
	}
	return null;
}
var se = /^(https?:)?\/\/\S/i, ce = /^(\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?|[0-9a-f]{16,}|\d+)$/i, le = /^[A-Za-z]{1,6}[-_ #]?\d+$/, ue = /^(#[0-9a-f]{3,8}|\S+\.(png|jpe?g|webp|gif|svg|avif|bmp)|\d{4}-\d\d-\d\d[T ].*|(multi)?(point|linestring|polygon)\s*z?\s*\(.*)$/i;
function de(e, t = /* @__PURE__ */ new Map(), n) {
	let r = (e) => (n ?? []).map((n) => pe({
		field: e,
		path: t.get(e)
	}, n && typeof n == "object" ? n : {})[e]).filter((e) => e != null && e !== ""), i = (e) => {
		let t = r(e);
		return t.length > 0 && t.every((e) => typeof e == "string" && se.test(e.trim()));
	}, a = (e) => {
		let t = r(e), n = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = JSON.stringify(e);
			n.set(t, (n.get(t) ?? 0) + 1);
		}
		return t.length > 1 && Math.max(...n.values()) * 10 >= t.length * 9;
	}, o = (e) => {
		let t = r(e);
		return t.length === (n?.length ?? -1) && t.length > 0 && t.every((e) => typeof e == "string" && !ce.test(e.trim()) && !se.test(e.trim())) && new Set(t).size > t.length / 2 && t.filter((e) => le.test(e.trim())).length <= t.length / 2;
	}, s = oe(n ? e.filter((e) => !i(e) && !a(e)) : e) ?? (n ? e.find((e) => e.toLowerCase() === "id" && o(e)) ?? (n.length > 1 ? e.find((e) => o(e) && r(e).every((e) => {
		let t = e.trim();
		return t.length <= 80 && /\p{L}/u.test(t) && !ue.test(t);
	})) : void 0) : void 0);
	if (!s) return {};
	let c = t.get(s);
	return { naming: {
		field: s,
		by: "reader",
		...c ? { path: [...c] } : {}
	} };
}
function fe(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map(), r = (e, i) => {
		for (let [a, o] of Object.entries(e)) {
			let e = [...i, a], s = e.join("_");
			o && typeof o == "object" && !Array.isArray(o) && e.length < 5 ? r(o, e) : (t.add(s), e.length > 1 && !n.has(s) && n.set(s, e));
		}
	};
	for (let t of e) t && typeof t == "object" && r(t, []);
	return {
		fields: [...t],
		nested: n
	};
}
function pe(e, t) {
	let n = e;
	if (typeof n?.field != "string" || !Array.isArray(n.path) || n.field in t) return t;
	let r = t;
	for (let e of n.path) r = r && typeof r == "object" ? r[String(e)] : void 0;
	return r === void 0 ? t : {
		...t,
		[n.field]: r
	};
}
// src/core/map/sources/readers/xy-columns.ts
var me = [
	{
		x: "longitude",
		y: "latitude",
		degrees: !0
	},
	{
		x: "lon",
		y: "lat",
		degrees: !0
	},
	{
		x: "lng",
		y: "lat",
		degrees: !0
	},
	{
		x: "long",
		y: "lat",
		degrees: !0
	},
	{
		x: "east",
		y: "north"
	},
	{
		x: "x",
		y: "y"
	},
	{
		x: "e",
		y: "n"
	}
];
function P(e, t, n = me) {
	let r = (n) => e.find((e) => e.toLowerCase() === n && t(e));
	for (let e of n) {
		let t = r(e.x), n = r(e.y);
		if (t && n) return {
			x: t,
			y: n,
			degrees: !!e.degrees
		};
	}
	return null;
}
// src/core/map/sources/readers/gdal.ts
var he = "gdal3.js", ge = "2.8.1", _e = [
	"dd2vtt",
	"uvtt",
	"df2vtt"
], ve = {
	fileBytes: 157286400,
	wallSegments: 2e4,
	lights: 2e3,
	mapCells: 4096,
	cellPixels: 10,
	distance: 1e6,
	imagePixels: 268435456,
	floors: 32,
	floorsBytes: 419430400
}, ye = /* @__PURE__ */ new Set([
	"FeatureCollection",
	"Feature",
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon",
	"GeometryCollection"
]);
function F(e) {
	return !!e && typeof e == "object" && !Array.isArray(e) && ye.has(e.type);
}
var I = (e) => _e.includes(e.split(".").pop()?.toLowerCase() ?? ""), L = (e) => !!e && typeof e == "object" && !Array.isArray(e), be = (e) => e._id === void 0 && L(e._stats) && (L(e._stats.exportSource) || typeof e._stats.coreVersion == "string") && Array.isArray(e.walls) && Array.isArray(e.lights) && L(e.grid), xe = (e) => L(e) && typeof e.name == "string" && (be(e) || typeof e._id == "string" && !!e._id && (Array.isArray(e.levels) || Array.isArray(e.walls) || L(e.grid) && ("background" in e || "img" in e || "width" in e)));
function Se(e) {
	let t = JSON.stringify(e), n = (e) => {
		let n = e;
		for (let e = 0; e < t.length; e++) n ^= t.charCodeAt(e), n = Math.imul(n, 16777619);
		return (n >>> 0).toString(36).padStart(8, "0").slice(-8);
	};
	return n(2166136261) + n(1540483477);
}
function Ce(e) {
	let t = (e) => {
		if (!xe(e) || typeof e._id == "string") return e;
		let t = e._stats;
		return {
			_id: (typeof t.exportSource?.uuid == "string" ? t.exportSource.uuid.split(".").pop() : "") || Se(e),
			...e
		};
	};
	return Array.isArray(e) ? e.map(t) : t(e);
}
var we = (e) => L(e) && typeof e.name == "string" && typeof e._id == "string" && Array.isArray(e.pages), Te = [
	"scenes",
	"journal",
	"actors",
	"items",
	"tables",
	"macros",
	"cards",
	"playlists",
	"combats",
	"folders"
], Ee = (e) => {
	if (!L(e) || typeof e.name != "string" || xe(e)) return !1;
	let t = e;
	return Array.isArray(t.scenes) || Array.isArray(t.journal);
};
function R(e) {
	let t = Array.isArray(e) ? e : [e];
	return t.length ? t.every(xe) ? "Scene" : t.every(we) ? "JournalEntry" : !Array.isArray(e) && Ee(e) ? "Adventure" : null : null;
}
var z = ["map", "mapPlayer"];
function De(e) {
	if (!L(e)) return !1;
	let t = Object.values(e);
	return t.length ? t.every((e) => L(e) && typeof e.id == "string" && (e.prop === "adventure" || e.prop === "book") && Array.isArray(e.chapters) && e.chapters.length > 0 && e.chapters.every((e) => L(e) && Array.isArray(e.images) && e.images.length > 0 && e.images.every((e) => L(e) && e.type === "image" && z.includes(e.imageType)))) : !1;
}
var Oe = (e) => Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)), ke = (e) => L(e) && e.type === "umap" && Array.isArray(e.layers), B = (e) => L(e) && Array.isArray(e.mapBounds) && e.mapBounds.length === 2 && e.mapBounds.every(Oe) && Array.isArray(e.markers) && Array.isArray(e.categories), Ae = (e) => L(e) && typeof e.tilejson == "string" && Array.isArray(e.tiles) && e.tiles.some((e) => typeof e == "string");
function je(e) {
	if (!L(e) || e.version !== 8 || !L(e.sources) || !Array.isArray(e.layers)) return [];
	let t = e.sources, n = e.layers.filter(L).filter((e) => e.type === "raster" && typeof e.source == "string").map((e) => e.source);
	return [...new Set(n)].flatMap((e) => {
		let n = t[e];
		return L(n) && n.type === "raster" && Array.isArray(n.tiles) ? [{
			id: e,
			source: n
		}] : [];
	});
}
var Me = (e) => /<(?:\w+:)?Capabilities\b[^>]*opengis\.net\/wmts\//.test(e), Ne = (e) => String.fromCharCode(...e.subarray(0, 15)) === "SQLite format 3", V = 85.0511287798066, Pe = (e) => Math.max(-85.0511287798066, Math.min(V, e)), Fe = (e, t) => (e + 180) / 360 * 2 ** t, Ie = (e, t) => {
	let n = Pe(e) * Math.PI / 180;
	return (1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2 * 2 ** t;
}, Le = (e, t) => Math.floor(Fe(e, t)), Re = (e, t) => Math.floor(Ie(e, t)), ze = (e) => {
	let t = Math.round(e);
	return Math.abs(e - t) < 1e-9 ? t - 1 : Math.floor(e);
};
function Be(e) {
	let t = 2 ** e.z, n = (e) => e / t * 360 - 180, r = (e) => Math.atan(Math.sinh(Math.PI * (1 - 2 * e / t))) * 180 / Math.PI;
	return {
		west: n(e.x),
		east: n(e.x + 1),
		north: r(e.y),
		south: r(e.y + 1)
	};
}
function Ve(e, t, n, r = 256) {
	if (!Number.isInteger(n) || n < e.minzoom || n > e.maxzoom) return {
		tiles: [],
		problems: [`缩放 ${n} 不在服务提供的 ${e.minzoom}–${e.maxzoom} 之内`]
	};
	let [i, a, o, s] = e.bounds, c = Math.max(t.west, i), l = Math.min(t.east, o), u = Math.max(t.south, a), d = Math.min(t.north, s);
	if (!(c < l && u < d)) return {
		tiles: [],
		problems: ["要的范围不在服务范围之内"]
	};
	let f = 2 ** n - 1, p = Math.max(0, Le(c, n)), m = Math.min(f, ze(Fe(l, n))), h = Math.max(0, Re(d, n)), g = Math.min(f, ze(Ie(u, n))), _ = (m - p + 1) * (g - h + 1);
	if (_ > r) throw Error(`这个范围在缩放 ${n} 要 ${_} 块瓦片，超过一次 ${r} 块的上限：请缩小范围或降低缩放`);
	let v = [];
	for (let e = h; e <= g; e++) for (let t = p; t <= m; t++) v.push({
		z: n,
		x: t,
		y: e
	});
	return {
		tiles: v,
		problems: []
	};
}
function He(e, t) {
	let n = e.matrix?.[t.z];
	if (n) return e.tiles[(t.x + t.y) % e.tiles.length].replaceAll("{TileMatrix}", encodeURIComponent(n.id)).replaceAll("{TileCol}", String(t.x)).replaceAll("{TileRow}", String(t.y));
	let r = e.tiles[(t.x + t.y) % e.tiles.length], i = 2 ** t.z - 1 - t.y, a = e.scheme === "tms" ? i : t.y;
	return r.replaceAll("{z}", String(t.z)).replaceAll("{x}", String(t.x)).replaceAll("{-y}", String(i)).replaceAll("{y}", String(a));
}
var Ue = (e) => `${e.z}/${e.x}/${e.y}`, H = /^(?:(.*)\/)?(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.(png|jpe?g|webp)$/i;
function We(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = H.exec(n);
		if (!e) continue;
		let [, r = "", i, a, o, s] = e, c = t.get(r) ?? [];
		c.push({
			path: n,
			z: Number(i),
			x: Number(a),
			y: Number(o),
			ext: s.toLowerCase().replace("jpeg", "jpg")
		}), t.set(r, c);
	}
	return [...t].filter(([, e]) => e.length >= 2).map(([e, t]) => ({
		root: e,
		tiles: t
	}));
}
function U(e, t, n) {
	let r = e.split("/").pop().toLowerCase();
	if (r === "tilemapresource.xml" || /\.xml$/i.test(r) && /<TileMap[\s>]/.test(t)) {
		if (!/<TileMap[\s>]/.test(t)) return null;
		let e = /<TileSets[^>]*\bprofile="([^"]*)"/i.exec(t)?.[1]?.toLowerCase(), n = /<SRS>([^<]*)<\/SRS>/i.exec(t)?.[1];
		return e && !["mercator", "global-mercator"].includes(e) ? { problem: `瓦片目录的网格是「${e}」，目前只支持网墨卡托（mercator）` } : n && !/3857|900913|3785/.test(n) ? { problem: `瓦片目录的坐标系是 ${n}，目前只支持网墨卡托（EPSG:3857）` } : { ok: {
			scheme: "tms",
			by: "tilemapresource.xml（TMS 规范：y 从南往北）"
		} };
	}
	if (n && typeof n == "object" && !Array.isArray(n)) {
		let e = n;
		if ((e.scheme === "xyz" || e.scheme === "tms") && !Array.isArray(e.tiles)) return { ok: {
			scheme: e.scheme,
			by: `${r} 的 scheme = ${e.scheme}（TileJSON）`
		} };
	}
	return null;
}
var W = {
	png: 2,
	jpg: 3,
	webp: 4
};
function G(e, t) {
	let n = Infinity, r = -Infinity, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let o of e) {
		n = Math.min(n, o.z), r = Math.max(r, o.z), a.set(o.ext, (a.get(o.ext) ?? 0) + 1);
		let e = t === "tms" ? 2 ** o.z - 1 - o.y : o.y, s = i.get(o.z);
		i.set(o.z, s ? {
			x0: Math.min(s.x0, o.x),
			y0: Math.min(s.y0, e),
			x1: Math.max(s.x1, o.x),
			y1: Math.max(s.y1, e)
		} : {
			x0: o.x,
			y0: e,
			x1: o.x,
			y1: e
		});
	}
	let o = Infinity, s = Infinity, c = -Infinity, l = -Infinity;
	for (let [e, t] of i) {
		let n = e === r ? 0 : 1;
		if (t.x1 - t.x0 < 2 * n || t.y1 - t.y0 < 2 * n) continue;
		let i = Be({
			z: e,
			x: t.x0 + n,
			y: t.y0 + n
		}), a = Be({
			z: e,
			x: t.x1 - n,
			y: t.y1 - n
		});
		o = Math.min(o, i.west), l = Math.max(l, i.north), c = Math.max(c, a.east), s = Math.min(s, a.south);
	}
	let u = [...a].sort((e, t) => t[1] - e[1])[0]?.[0] ?? "png";
	return {
		minZoom: n,
		maxZoom: r,
		tileType: W[u] ?? 0,
		minLon: o,
		minLat: s,
		maxLon: c,
		maxLat: l,
		numAddressedTiles: e.length
	};
}
var K = class {
	scheme;
	load;
	index = /* @__PURE__ */ new Map();
	constructor(e, t, n) {
		this.scheme = t, this.load = n;
		for (let t of e) this.index.set(`${t.z}/${t.x}/${t.y}`, t.path);
	}
	async getZxy(e, t, n) {
		let r = this.index.get(`${e}/${t}/${this.scheme === "tms" ? 2 ** e - 1 - n : n}`);
		if (!r) return;
		let i = await this.load(r);
		if (i) return { data: i.buffer.slice(i.byteOffset, i.byteOffset + i.byteLength) };
	}
}, q = /* @__PURE__ */ e(((e, t, n) => {
	((n, r) => {
		typeof define == "function" && define.amd ? define([], r) : typeof t == "object" && e !== void 0 ? t.exports = r() : n.Papa = r();
	})(n, function e() {
		var t = typeof self < "u" ? self : typeof window < "u" ? window : t === void 0 ? {} : t, n = !t.document && !!t.postMessage, r = t.IS_PAPA_WORKER || !1, i = {}, a = 0, o = {};
		function s(e) {
			return e.charCodeAt(0) === 65279 ? e.slice(1) : e;
		}
		function c(e) {
			this._handle = null, this._finished = !1, this._completed = !1, this._halted = !1, this._input = null, this._baseIndex = 0, this._partialLine = "", this._rowCount = 0, this._start = 0, this._nextChunk = null, this.isFirstChunk = !0, this._completeResults = {
				data: [],
				errors: [],
				meta: {}
			}, function(e) {
				var t = y(e);
				t.chunkSize = parseInt(t.chunkSize), e.step || e.chunk || (t.chunkSize = null), this._handle = new p(t), (this._handle.streamer = this)._config = t;
			}.call(this, e), this.parseChunk = function(e, n) {
				var i = parseInt(this._config.skipFirstNLines) || 0;
				if (this.isFirstChunk && 0 < i) {
					let t = this._config.newline;
					t ||= (a = this._config.quoteChar || "\"", this._handle.guessLineEndings(e, a)), e = [...e.split(t).slice(i)].join(t);
				}
				this.isFirstChunk && x(this._config.beforeFirstChunk) && (a = this._config.beforeFirstChunk(e)) !== void 0 && (e = a), this.isFirstChunk = !1, this._halted = !1;
				var i = this._partialLine + e, a = (this._partialLine = "", this._handle.parse(i, this._baseIndex, !this._finished));
				if (!this._handle.paused() && !this._handle.aborted()) {
					if (e = a.meta.cursor, i = (this._finished || (this._partialLine = i.substring(e - this._baseIndex), this._baseIndex = e), a && a.data && (this._rowCount += a.data.length), this._finished || this._config.preview && this._rowCount >= this._config.preview), r) t.postMessage({
						results: a,
						workerId: o.WORKER_ID,
						finished: i
					});
					else if (x(this._config.chunk) && !n) {
						if (this._config.chunk(a, this._handle), this._handle.paused() || this._handle.aborted()) return void (this._halted = !0);
						this._completeResults = a = void 0;
					}
					return this._config.step || this._config.chunk || (this._completeResults.data = this._completeResults.data.concat(a.data), this._completeResults.errors = this._completeResults.errors.concat(a.errors), this._completeResults.meta = a.meta), this._completed || !i || !x(this._config.complete) || a && a.meta.aborted || (this._config.complete(this._completeResults, this._input), this._completed = !0), i || a && a.meta.paused || this._nextChunk(), a;
				}
				this._halted = !0;
			}, this._sendError = function(e) {
				x(this._config.error) ? this._config.error(e) : r && this._config.error && t.postMessage({
					workerId: o.WORKER_ID,
					error: e,
					finished: !1
				});
			};
		}
		function l(e) {
			var t;
			(e ||= {}).chunkSize || (e.chunkSize = o.RemoteChunkSize), c.call(this, e), this._nextChunk = n ? function() {
				this._readChunk(), this._chunkLoaded();
			} : function() {
				this._readChunk();
			}, this.stream = function(e) {
				this._input = e, this._nextChunk();
			}, this._readChunk = function() {
				if (this._finished) this._chunkLoaded();
				else {
					if (t = new XMLHttpRequest(), this._config.withCredentials && (t.withCredentials = this._config.withCredentials), n || (t.onload = b(this._chunkLoaded, this), t.onerror = b(this._chunkError, this)), t.ontimeout = b(this._chunkTimeout, this), t.open(this._config.downloadRequestBody ? "POST" : "GET", this._input, !n), this._config.downloadTimeout && !n && (t.timeout = this._config.downloadTimeout), this._config.downloadRequestHeaders) {
						var e, r = this._config.downloadRequestHeaders;
						for (e in r) t.setRequestHeader(e, r[e]);
					}
					var i;
					this._config.chunkSize && (i = this._start + this._config.chunkSize - 1, t.setRequestHeader("Range", "bytes=" + this._start + "-" + i));
					try {
						t.send(this._config.downloadRequestBody);
					} catch (e) {
						this._chunkError(e.message);
					}
					n && t.status === 0 && this._chunkError();
				}
			}, this._chunkLoaded = function() {
				t.readyState === 4 && (t.status < 200 || 400 <= t.status ? this._chunkError() : (this._start += this._config.chunkSize || t.responseText.length, this._finished = !this._config.chunkSize || this._start >= ((e) => (e = e.getResponseHeader("Content-Range")) === null ? -1 : parseInt(e.substring(e.lastIndexOf("/") + 1)))(t), this.parseChunk(t.responseText)));
			}, this._chunkError = function(e) {
				e = t.statusText || e, this._sendError(Error(e));
			}, this._chunkTimeout = function() {
				this._chunkError("Request timed out after " + this._config.downloadTimeout + "ms");
			};
		}
		function u(e) {
			(e ||= {}).chunkSize || (e.chunkSize = o.LocalChunkSize), c.call(this, e);
			var t, n, r = typeof FileReader < "u";
			this.stream = function(e) {
				this._input = e, n = e.slice || e.webkitSlice || e.mozSlice, r ? ((t = new FileReader()).onload = b(this._chunkLoaded, this), t.onerror = b(this._chunkError, this)) : t = new FileReaderSync(), this._nextChunk();
			}, this._nextChunk = function() {
				this._finished || this._config.preview && !(this._rowCount < this._config.preview) || this._readChunk();
			}, this._readChunk = function() {
				var e = this._input, i = (this._config.chunkSize && (i = Math.min(this._start + this._config.chunkSize, this._input.size), e = n.call(e, this._start, i)), t.readAsText(e, this._config.encoding));
				r || this._chunkLoaded({ target: { result: i } });
			}, this._chunkLoaded = function(e) {
				this._start += this._config.chunkSize, this._finished = !this._config.chunkSize || this._start >= this._input.size, this.parseChunk(e.target.result);
			}, this._chunkError = function() {
				this._sendError(t.error);
			};
		}
		function d(e) {
			var t;
			c.call(this, e ||= {}), this.stream = function(e) {
				return t = e, this._nextChunk();
			}, this._nextChunk = function() {
				var e, n;
				if (!this._finished) return e = this._config.chunkSize, t = e ? (n = t.substring(0, e), t.substring(e)) : (n = t, ""), this._finished = !t, this.parseChunk(n);
			};
		}
		function f(e) {
			c.call(this, e ||= {});
			var t = [], n = !0, r = !1;
			this.pause = function() {
				c.prototype.pause.apply(this, arguments), this._input.pause();
			}, this.resume = function() {
				c.prototype.resume.apply(this, arguments), this._input.resume();
			}, this.stream = function(e) {
				this._input = e, this._input.on("data", this._streamData), this._input.on("end", this._streamEnd), this._input.on("error", this._streamError);
			}, this._checkIsFinished = function() {
				r && t.length === 1 && (this._finished = !0);
			}, this._nextChunk = function() {
				this._checkIsFinished(), t.length ? this.parseChunk(t.shift()) : n = !0;
			}, this._streamData = b(function(e) {
				try {
					t.push(typeof e == "string" ? e : e.toString(this._config.encoding)), n && (n = !1, this._checkIsFinished(), this.parseChunk(t.shift()));
				} catch (e) {
					this._streamError(e);
				}
			}, this), this._streamError = b(function(e) {
				this._streamCleanUp(), this._sendError(e);
			}, this), this._streamEnd = b(function() {
				this._streamCleanUp(), r = !0, this._streamData("");
			}, this), this._streamCleanUp = b(function() {
				this._input.removeListener("data", this._streamData), this._input.removeListener("end", this._streamEnd), this._input.removeListener("error", this._streamError);
			}, this);
		}
		function p(e) {
			var t, n, r, i, a = 2 ** 53, s = -a, c = /^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/, l = /^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/, u = this, d = 0, f = 0, p = !1, g = !1, _ = [], v = {
				data: [],
				errors: [],
				meta: {}
			};
			function b(t) {
				return e.skipEmptyLines === "greedy" ? t.join("").trim() === "" : t.length === 1 && t[0].length === 0;
			}
			function ee() {
				if (v && r && (C("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + o.DefaultDelimiter + "'"), r = !1), e.skipEmptyLines && (v.data = v.data.filter(function(e) {
					return !b(e);
				})), S()) {
					if (v) {
						if (Array.isArray(v.data[0])) {
							for (var t = 0; S() && t < v.data.length; t++) v.data[t].forEach(e);
							v.data.splice(0, 1);
						} else v.data.forEach(e);
					}
					function e(e) {
						_.push(e);
					}
				}
				function n(t, n) {
					for (var r = e.header ? {} : [], i = 0; i < t.length; i++) {
						var o = i, u = t[i], u = ((t, n) => ((t) => (e.dynamicTypingFunction && e.dynamicTyping[t] === void 0 && (e.dynamicTyping[t] = e.dynamicTypingFunction(t)), !0 === (e.dynamicTyping[t] || e.dynamicTyping)))(t) ? n === "true" || n === "TRUE" || n !== "false" && n !== "FALSE" && (((e) => {
							if (c.test(e) && (e = parseFloat(e), s < e && e < a)) return 1;
						})(n) ? parseFloat(n) : l.test(n) ? new Date(n) : n === "" ? null : n) : n)(o = e.header ? i >= _.length ? "__parsed_extra" : _[i] : o, u = e.transform ? e.transform(u, o) : u);
						o === "__parsed_extra" ? (r[o] = r[o] || [], r[o].push(u)) : r[o] = u;
					}
					return e.header && (i > _.length ? C("FieldMismatch", "TooManyFields", "Too many fields: expected " + _.length + " fields but parsed " + i, f + n) : i < _.length && C("FieldMismatch", "TooFewFields", "Too few fields: expected " + _.length + " fields but parsed " + i, f + n)), r;
				}
				var i;
				v && (e.header || e.dynamicTyping || e.transform) && (i = 1, !v.data.length || Array.isArray(v.data[0]) ? (v.data = v.data.map(n), i = v.data.length) : v.data = n(v.data, 0), e.header && v.meta && (v.meta.fields = _), f += i);
			}
			function S() {
				return e.header && _.length === 0;
			}
			function C(e, t, n, r) {
				e = {
					type: e,
					code: t,
					message: n
				}, r !== void 0 && (e.row = r), v.errors.push(e);
			}
			x(e.step) && (i = e.step, e.step = function(t) {
				v = t, S() ? ee() : (ee(), v.data.length !== 0 && (d += t.data.length, e.preview && d > e.preview ? n.abort() : (v.data = v.data[0], i(v, u))));
			}), this.parse = function(i, a, s) {
				var c = e.quoteChar || "\"", c = (e.newline ||= this.guessLineEndings(i, c), r = !1, e.delimiter ? x(e.delimiter) && (e.delimiter = e.delimiter(i), v.meta.delimiter = e.delimiter) : ((c = ((t, n, r, i, a) => {
					var s, c, l, u;
					a ||= [
						",",
						"	",
						"|",
						";",
						o.RECORD_SEP,
						o.UNIT_SEP
					];
					for (var d = 0; d < a.length; d++) {
						for (var f, p = a[d], m = 0, g = 0, _ = 0, v = (l = void 0, new h({
							comments: i,
							delimiter: p,
							newline: n,
							preview: 10
						}).parse(t)), y = 0; y < v.data.length; y++) r && b(v.data[y]) ? _++ : (f = v.data[y].length, g += f, l === void 0 ? l = f : 0 < f && (m += Math.abs(f - l), l = f));
						0 < v.data.length && (g /= v.data.length - _), 1.99 < g && (c === void 0 || m < c || m === c && u < g) && (c = m, s = p, u = g);
					}
					return {
						successful: !!(e.delimiter = s),
						bestDelimiter: s
					};
				})(i, e.newline, e.skipEmptyLines, e.comments, e.delimitersToGuess)).successful ? e.delimiter = c.bestDelimiter : (r = !0, e.delimiter = o.DefaultDelimiter), v.meta.delimiter = e.delimiter), y(e));
				return c.header = S(), e.preview && e.header && c.preview++, t = i, n = new h(c), v = n.parse(t, a, s), ee(), p ? { meta: { paused: !0 } } : v || { meta: { paused: !1 } };
			}, this.paused = function() {
				return p;
			}, this.pause = function() {
				p = !0, n.abort(), t = x(e.chunk) ? "" : t.substring(n.getCharIndex());
			}, this.resume = function() {
				u.streamer._halted ? (p = !1, u.streamer.parseChunk(t, !0)) : setTimeout(u.resume, 3);
			}, this.aborted = function() {
				return g;
			}, this.abort = function() {
				g = !0, n.abort(), v.meta.aborted = !0, x(e.complete) && e.complete(v), t = "";
			}, this.guessLineEndings = function(e, t) {
				e = e.substring(0, 1048576);
				var t = RegExp(m(t) + "([^]*?)" + m(t), "gm"), n = (e = e.replace(t, "")).split("\r"), t = e.split("\n"), e = 1 < t.length && t[0].length < n[0].length;
				if (n.length === 1 || e) return "\n";
				for (var r = 0, i = 0; i < n.length; i++) n[i][0] === "\n" && r++;
				return r >= n.length / 2 ? "\r\n" : "\r";
			};
		}
		function m(e) {
			return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		}
		function h(e) {
			var t = (e ||= {}).delimiter, n = e.newline, r = e.comments, i = e.step, a = e.preview, c = e.fastMode, l = null, u = !1, d = e.quoteChar == null ? "\"" : e.quoteChar, f = d;
			if (e.escapeChar !== void 0 && (f = e.escapeChar), (typeof t != "string" || -1 < o.BAD_DELIMITERS.indexOf(t)) && (t = ","), r === t) throw Error("Comment character same as delimiter");
			!0 === r ? r = "#" : (typeof r != "string" || -1 < o.BAD_DELIMITERS.indexOf(r)) && (r = !1), n !== "\n" && n !== "\r" && n !== "\r\n" && (n = "\n");
			var p = 0, h = !1;
			this.parse = function(o, g, _) {
				if (typeof o != "string") throw Error("Input must be a string");
				var v = o.length, y = t.length, b = n.length, ee = r.length, S = x(i), C = [], w = [], T = [], te = p = 0;
				if (!o) return ae();
				if (c || !1 !== c && o.indexOf(d) === -1) {
					for (var E = o.split(n), D = 0; D < E.length; D++) {
						if (T = E[D], p += T.length, D !== E.length - 1) p += n.length;
						else if (_) return ae();
						if (!r || T.substring(0, ee) !== r) {
							if (S) {
								if (C = [], M(T.split(t)), oe(), h) return ae();
							} else M(T.split(t));
							if (a && a <= D) return C = C.slice(0, a), ae(!0);
						}
					}
					return ae();
				}
				for (var O = o.indexOf(t, p), k = o.indexOf(n, p), A = new RegExp(m(f) + m(d), "g"), j = o.indexOf(d, p);;) if (o[p] === d) for (j = p, p++;;) {
					if ((j = o.indexOf(d, j + 1)) === -1) return _ || w.push({
						type: "Quotes",
						code: "MissingQuotes",
						message: "Quoted field unterminated",
						row: C.length,
						index: p
					}), re();
					if (j === v - 1) return re(o.substring(p, j).replace(A, d));
					if (d === f && o[j + 1] === f) j++;
					else if (d === f || j === 0 || o[j - 1] !== f) {
						O !== -1 && O < j + 1 && (O = o.indexOf(t, j + 1));
						var ne = N((k = k !== -1 && k < j + 1 ? o.indexOf(n, j + 1) : k) === -1 ? O : Math.min(O, k));
						if (o.substr(j + 1 + ne, y) === t) {
							T.push(o.substring(p, j).replace(A, d)), o[p = j + 1 + ne + y] !== d && (j = o.indexOf(d, p)), O !== -1 && O < p && (O = o.indexOf(t, p)), k !== -1 && k < p && (k = o.indexOf(n, p));
							break;
						}
						if (ne = N(k), o.substring(j + 1 + ne, j + 1 + ne + b) === n) {
							if (T.push(o.substring(p, j).replace(A, d)), ie(j + 1 + ne + b), O !== -1 && O < p && (O = o.indexOf(t, p)), j = o.indexOf(d, p), S && (oe(), h)) return ae();
							if (a && C.length >= a) return ae(!0);
							break;
						}
						w.push({
							type: "Quotes",
							code: "InvalidQuotes",
							message: "Trailing quote on quoted field is malformed",
							row: C.length,
							index: p
						}), j++;
					}
				}
				else if (r && T.length === 0 && o.substring(p, p + ee) === r) {
					if (k === -1) return ae();
					p = k + b, k = o.indexOf(n, p), O !== -1 && O < p && (O = o.indexOf(t, p));
				} else if (O !== -1 && (O < k || k === -1)) T.push(o.substring(p, O)), p = O + y, O = o.indexOf(t, p);
				else {
					if (k === -1) break;
					if (T.push(o.substring(p, k)), ie(k + b), S && (oe(), h)) return ae();
					if (a && C.length >= a) return ae(!0);
				}
				return re();
				function M(e) {
					C.push(e), te = p;
				}
				function N(e) {
					var t = 0;
					return t = e !== -1 && (e = o.substring(j + 1, e)) && e.trim() === "" ? e.length : t;
				}
				function re(e) {
					return _ || (e === void 0 && (e = o.substring(p)), T.push(e), p = v, M(T), S && oe()), ae();
				}
				function ie(e) {
					p = e, M(T), T = [], k = o.indexOf(n, p);
				}
				function ae(r) {
					if (e.header && !g && C.length && !u) {
						var i = C[0], a = Object.create(null), o = new Set(i);
						let t = !1;
						for (let n = 0; n < i.length; n++) {
							let r = s(i[n]);
							if (a[r = x(e.transformHeader) ? e.transformHeader(r, n) : r]) {
								let e, s = a[r];
								for (; e = r + "_" + s, s++, o.has(e););
								o.add(e), i[n] = e, a[r]++, t = !0, (l = l === null ? {} : l)[e] = r;
							} else a[r] = 1, i[n] = r;
							o.add(r);
						}
						t && console.warn("Duplicate headers found and renamed."), u = !0;
					}
					return {
						data: C,
						errors: w,
						meta: {
							delimiter: t,
							linebreak: n,
							aborted: h,
							truncated: !!r,
							cursor: te + (g || 0),
							renamedHeaders: l
						}
					};
				}
				function oe() {
					i(ae()), C = [], w = [];
				}
			}, this.abort = function() {
				h = !0;
			}, this.getCharIndex = function() {
				return p;
			};
		}
		function g(e) {
			var t = e.data, n = i[t.workerId], r = !1;
			if (t.error) n.userError(t.error, t.file);
			else if (t.results && t.results.data) {
				var a = {
					abort: function() {
						r = !0, _(t.workerId, {
							data: [],
							errors: [],
							meta: { aborted: !0 }
						});
					},
					pause: v,
					resume: v
				};
				if (x(n.userStep)) {
					for (var o = 0; o < t.results.data.length && (n.userStep({
						data: t.results.data[o],
						errors: t.results.errors,
						meta: t.results.meta
					}, a), !r); o++);
					delete t.results;
				} else x(n.userChunk) && (n.userChunk(t.results, a, t.file), delete t.results);
			}
			t.finished && !r && _(t.workerId, t.results);
		}
		function _(e, t) {
			var n = i[e];
			x(n.userComplete) && n.userComplete(t), n.terminate(), delete i[e];
		}
		function v() {
			throw Error("Not implemented.");
		}
		function y(e) {
			if (typeof e != "object" || !e) return e;
			var t, n = Array.isArray(e) ? [] : {};
			for (t in e) n[t] = y(e[t]);
			return n;
		}
		function b(e, t) {
			return function() {
				e.apply(t, arguments);
			};
		}
		function x(e) {
			return typeof e == "function";
		}
		return o.parse = function(n, r) {
			var c = (r ||= {}).dynamicTyping || !1;
			if (x(c) && (r.dynamicTypingFunction = c, c = {}), r.dynamicTyping = c, r.transform = !!x(r.transform) && r.transform, r.downloadTimeout !== void 0) {
				var c = parseInt(r.downloadTimeout);
				if (isNaN(c)) throw Error("Config downloadTimeout value (" + r.downloadTimeout + ") not parsable by parseInt(val).");
				r.downloadTimeout = c;
			}
			if (!r.worker || !o.WORKERS_SUPPORTED) return c = null, o.NODE_STREAM_INPUT, typeof n == "string" ? (n = s(n), c = new (r.download ? l : d)(r)) : !0 === n.readable && x(n.read) && x(n.on) ? c = new f(r) : (t.File && n instanceof File || n instanceof Object) && (c = new u(r)), c.stream(n);
			(c = (() => {
				var n;
				return !!o.WORKERS_SUPPORTED && (n = (() => {
					var n = t.URL || t.webkitURL || null, r = e.toString();
					return o.BLOB_URL ||= n.createObjectURL(new Blob([
						"var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ",
						"(",
						r,
						")();"
					], { type: "text/javascript" }));
				})(), (n = new t.Worker(n)).onmessage = g, n.id = a++, i[n.id] = n);
			})()).userStep = r.step, c.userChunk = r.chunk, c.userComplete = r.complete, c.userError = r.error, r.step = x(r.step), r.chunk = x(r.chunk), r.complete = x(r.complete), r.error = x(r.error), delete r.worker, c.postMessage({
				input: n,
				config: r,
				workerId: c.id
			});
		}, o.unparse = function(e, t) {
			var n = !1, r = !0, i = ",", a = "\r\n", s = "\"", c = s + s, l = !1, u = null, d = !1, f = ((() => {
				if (typeof t == "object") {
					if (typeof t.delimiter != "string" || o.BAD_DELIMITERS.filter(function(e) {
						return t.delimiter.indexOf(e) !== -1;
					}).length || (i = t.delimiter), typeof t.quotes != "boolean" && typeof t.quotes != "function" && !Array.isArray(t.quotes) || (n = t.quotes), typeof t.skipEmptyLines != "boolean" && typeof t.skipEmptyLines != "string" || (l = t.skipEmptyLines), typeof t.newline == "string" && (a = t.newline), typeof t.quoteChar == "string" && (s = t.quoteChar, c = s + s), typeof t.header == "boolean" && (r = t.header), Array.isArray(t.columns)) {
						if (t.columns.length === 0) throw Error("Option columns is empty");
						u = t.columns;
					}
					t.escapeChar !== void 0 && (c = t.escapeChar + s), t.escapeFormulae instanceof RegExp ? d = t.escapeFormulae : typeof t.escapeFormulae == "boolean" && t.escapeFormulae && (d = /^[=+\-@\t\r].*$/);
				}
			})(), new RegExp(m(s), "g"));
			if (typeof e == "string" && (e = JSON.parse(e)), Array.isArray(e)) {
				if (!e.length) return p(u, e, l);
				if (Array.isArray(e[0])) return p(null, e, l);
				if (typeof e[0] == "object") return p(u || Object.keys(e[0]), e, l);
			} else if (typeof e == "object") return typeof e.data == "string" && (e.data = JSON.parse(e.data)), Array.isArray(e.data) && (e.fields || (e.fields = e.meta && e.meta.fields || u), e.fields || (e.fields = Array.isArray(e.data[0]) ? e.fields : typeof e.data[0] == "object" ? Object.keys(e.data[0]) : []), Array.isArray(e.data[0]) || typeof e.data[0] == "object" || (e.data = [e.data])), p(e.fields || [], e.data || [], l);
			throw Error("Unable to serialize unrecognized input");
			function p(e, t, n) {
				var o = "", s = (typeof e == "string" && (e = JSON.parse(e)), typeof t == "string" && (t = JSON.parse(t)), Array.isArray(e) && 0 < e.length), c = !Array.isArray(t[0]);
				if (s && r) {
					for (var l = 0; l < e.length; l++) 0 < l && (o += i), o += h(e[l], l);
					0 < t.length && (o += a);
				}
				for (var u = 0; u < t.length; u++) {
					var d = (s ? e : t[u]).length, f = !1, p = s ? Object.keys(t[u]).length === 0 : t[u].length === 0;
					if (n && !s && (f = n === "greedy" ? t[u].join("").trim() === "" : t[u].length === 1 && (t[u][0] == null || t[u][0].length === 0)), n === "greedy" && s) {
						for (var m = [], g = 0; g < d; g++) {
							var _ = c ? e[g] : g;
							m.push(t[u][_]);
						}
						f = m.join("").trim() === "";
					}
					if (!f) {
						for (var v = 0; v < d; v++) {
							0 < v && !p && (o += i);
							var y = s && c ? e[v] : v;
							o += h(t[u][y], v);
						}
						u < t.length - 1 && (!n || 0 < d && !p) && (o += a);
					}
				}
				return o;
			}
			function h(e, t) {
				var r, a, l;
				return e == null ? "" : e.constructor === Date ? isNaN(e.getTime()) ? "" : e.toISOString() : (l = !1, r = e.toString(), d && typeof e != "number" && typeof e != "bigint" && typeof e != "boolean" && d.test(r) && (e = r = "'" + r, l = !0), a = r.replace(f, c), (l = l || !0 === n || typeof n == "function" && n(e, t) || Array.isArray(n) && n[t] || ((e, t) => {
					for (var n = 0; n < t.length; n++) if (-1 < e.indexOf(t[n])) return !0;
					return !1;
				})(a, o.BAD_DELIMITERS) || -1 < a.indexOf(i) || -1 < r.indexOf(s) || a.charAt(0) === " " || a.charAt(a.length - 1) === " ") ? s + a + s : a);
			}
		}, o.RECORD_SEP = "", o.UNIT_SEP = "", o.BYTE_ORDER_MARK = "﻿", o.BAD_DELIMITERS = [
			"\r",
			"\n",
			"\"",
			o.BYTE_ORDER_MARK
		], o.WORKERS_SUPPORTED = !n && !!t.Worker, o.NODE_STREAM_INPUT = 1, o.LocalChunkSize = 10485760, o.RemoteChunkSize = 5242880, o.DefaultDelimiter = ",", o.Parser = h, o.ParserHandle = p, o.NetworkStreamer = l, o.FileStreamer = u, o.StringStreamer = d, o.ReadableStreamStreamer = f, r && (t.onmessage = function(e) {
			e = e.data, o.WORKER_ID === void 0 && e && (o.WORKER_ID = e.workerId), typeof e.input == "string" ? t.postMessage({
				workerId: o.WORKER_ID,
				results: o.parse(e.input, e.config),
				finished: !0
			}) : (t.File && e.input instanceof File || e.input instanceof Object) && (e = o.parse(e.input, e.config)) && t.postMessage({
				workerId: o.WORKER_ID,
				results: e,
				finished: !0
			});
		}), (l.prototype = Object.create(c.prototype)).constructor = l, (u.prototype = Object.create(c.prototype)).constructor = u, (d.prototype = Object.create(d.prototype)).constructor = d, (f.prototype = Object.create(c.prototype)).constructor = f, o;
	});
}));
q();
var Ge = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key|i)$/i;
function Ke(e, t) {
	for (let n of e) {
		if (!Ge.test(n.name.trim())) continue;
		let e = t.map((e) => e[n.key]);
		if (e.every((e) => typeof e == "string" && e !== "" || typeof e == "number") && new Set(e.map(String)).size === e.length) return n.key;
	}
	return null;
}
var qe = /^\s*"?(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON|GEOMETRYCOLLECTION)\s*(Z|M|ZM)?\s*(\(|EMPTY)/i;
function J(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/);
	return /(^|[,;\t|])"?_?wkt"?([,;\t|]|$)/i.test(t[0] ?? "") ? !0 : t.slice(1, 6).some((e) => e.split(/[,;\t|](?=(?:[^"]*"[^"]*")*[^"]*$)/).some((e) => qe.test(e)));
}
// src/core/map/sources/match-records.ts
var Je = (e) => e.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
function Ye(e, t) {
	if (!e.length || !t.length) return {
		ok: !1,
		why: "没有可核对的内容"
	};
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (n.has(e.id)) return {
			ok: !1,
			why: `资料里有两条编号都是「${e.id}」`
		};
		n.set(e.id, e);
	}
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let t of e) {
		if (r.has(t.id)) return {
			ok: !1,
			why: `图上有两个编号都是「${t.id}」`
		};
		r.add(t.id);
		let e = n.get(t.id);
		if (!e) return {
			ok: !1,
			why: `图上编号「${t.id}」的，资料里没有`
		};
		i.push([t, e]);
	}
	let a = ([e, t]) => {
		let n = new Set(t.names.map(Je).filter(Boolean));
		return e.names.map(Je).some((e) => !!e && n.has(e));
	}, o = i.filter(([e]) => e.names.some((e) => Je(e)));
	if (o.length === i.length) {
		let e = i.find((e) => !a(e));
		return e ? {
			ok: !1,
			why: `编号「${e[0].id}」图上叫「${e[0].names[0]}」，资料里叫「${e[1].names[0] ?? ""}」`
		} : {
			ok: !0,
			by: "name",
			pairs: i
		};
	}
	let s = o.find((e) => !a(e));
	if (s) return {
		ok: !1,
		why: `编号「${s[0].id}」图上叫「${s[0].names[0]}」，资料里叫「${s[1].names[0] ?? ""}」`
	};
	if (o.length && i.every(([e, t]) => e.names.some((e) => Je(e)) || !t.names.some((e) => Je(e)))) return {
		ok: !0,
		by: "name",
		pairs: i
	};
	let c = t.filter((e) => !!e.at);
	if (!c.length || i.some(([e, t]) => !e.at || !t.at)) return {
		ok: !1,
		why: "只有编号相同，没有名字或位置能核对"
	};
	for (let [e, t] of i) {
		let n = Math.hypot(e.at[0] - t.at[0], e.at[1] - t.at[1]);
		if (n > (e.reach ?? 0)) return {
			ok: !1,
			why: `编号「${e.id}」的位置对不上`
		};
		if (c.some((r) => r.id !== t.id && Math.hypot(e.at[0] - r.at[0], e.at[1] - r.at[1]) <= n * 2)) return {
			ok: !1,
			why: `编号「${e.id}」旁边不止一条资料，分不清是哪一条`
		};
	}
	return {
		ok: !0,
		by: "place",
		pairs: i
	};
}
function Xe(e, t, n) {
	let r = t && n ? n.width / t.width : 1, i = t && n ? n.height / t.height : 1, a = Math.abs(r - i) <= .002 * Math.max(r, i);
	return e.map((e) => e.at ? {
		...e,
		at: a ? [e.at[0] * r, e.at[1] * i] : void 0
	} : e);
}
function Ze(e, t) {
	let n = e.map((e) => t(e.properties));
	if (n.some((e) => e === null)) return [];
	if (new Set(n).size === n.length) return [{
		label: "",
		ids: e.map((e) => e.id)
	}];
	let r = null;
	for (let t of Object.keys(e[0].properties)) {
		let i = e.map((e) => e.properties[t]);
		if (!i.every((e) => typeof e == "string")) continue;
		let a = new Set(i).size;
		a < e.length && (!r || a < r.n) && new Set(i.map((e, t) => `${e}\n${n[t]}`)).size === e.length && (r = {
			key: t,
			n: a
		});
	}
	if (!r) return [];
	let i = /* @__PURE__ */ new Map();
	return e.forEach((e) => {
		let t = String(e.properties[r.key]);
		i.set(t, [...i.get(t) ?? [], e.id]);
	}), [...i].map(([e, t]) => ({
		label: e,
		ids: t
	}));
}
// src/core/map/wiki-text.ts
var Qe = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]?/g, $e = (e) => e.includes("[[") ? e.replace(Qe, (e, t, n) => n?.trim() || t.trim()) : e;
// src/core/map/content/place-text.ts
function et(e) {
	let t = /* @__PURE__ */ new Set();
	for (let [n, r] of Object.entries(e)) if (typeof r == "string" && !n.startsWith("_") && r.includes("[[")) for (let e of r.matchAll(Qe)) t.add(e[1].trim());
	return [...t];
}
var tt = (e) => typeof e._page == "string" ? [e._page] : Object.entries(e).flatMap(([e, t]) => /^(link|article|page|wiki|wiki_?page|link_?page)$/i.test(e) && typeof t == "string" && t.trim() && !/^https?:/i.test(t.trim()) ? [t.trim()] : []), nt = /\[([^\]\n]*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi, rt = /<a\b[^>]*?\bhref\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, it = /(?<!\[)\[(https?:\/\/[^\s\]]+)\s+([^\]\n]+)\]/gi, at = (e) => {
	let t = [], n = (e, r) => {
		if (typeof e == "string") {
			if (/^https?:\/\/\S+$/i.test(e.trim())) {
				t.push({
					title: "",
					url: e.trim()
				});
				return;
			}
			if (!e.includes("http")) return;
			for (let n of e.matchAll(nt)) t.push({
				title: n[1],
				url: n[2]
			});
			for (let n of e.matchAll(rt)) t.push({
				title: n[2].replace(/<[^>]*>/g, ""),
				url: n[1].replace(/&amp;/g, "&")
			});
			for (let n of e.matchAll(it)) t.push({
				title: n[2],
				url: n[1]
			});
			return;
		}
		if (r > 3) return;
		if (Array.isArray(e)) {
			for (let t of e) n(t, r + 1);
			return;
		}
		if (!d(e)) return;
		let i = [e.url, e.href].find((e) => typeof e == "string" && /^https?:\/\//i.test(e.trim())), a = [
			e.title,
			e.label,
			e.name,
			e.text
		].find((e) => typeof e == "string");
		if (i) t.push({
			title: a ?? "",
			url: i.trim()
		});
		else for (let t of Object.values(e)) n(t, r + 1);
	};
	for (let [t, r] of Object.entries(e)) t.startsWith("_") || n(r, 0);
	return t;
};
function ot(e) {
	let { at: t, forms: n } = st(e);
	return (e) => {
		let r;
		try {
			r = new URL(e);
		} catch {
			return null;
		}
		for (let [e, i] of r.searchParams) {
			let a = n.has(`${r.origin}${r.pathname}\n${e}`) ? t.get(i) : void 0;
			if (a !== void 0) return a;
		}
		return null;
	};
}
function st(e) {
	let t = new Map(e.map((e, t) => [e.id.startsWith("#") && e.value.编号 !== void 0 ? String(e.value.编号) : e.id, t])), n = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		for (let r of at(e.value)) {
			let e;
			try {
				e = new URL(r.url);
			} catch {
				continue;
			}
			for (let [i, a] of e.searchParams) {
				let o = `${e.origin}${e.pathname}\n${i}`, s = n.get(o);
				s ? s.push({
					from: t,
					title: r.title,
					value: a
				}) : n.set(o, [{
					from: t,
					title: r.title,
					value: a
				}]);
			}
		}
	});
	let r = /* @__PURE__ */ new Map();
	for (let [i, a] of n) {
		let n = a.filter((e) => t.has(e.value));
		if (n.length * 10 < a.length * 9) continue;
		let o = a.filter((e) => t.get(e.value) !== e.from);
		o.filter((n) => Je(n.title) && Je(n.title) === Je(e[t.get(n.value)]?.name ?? "")).length * 2 <= o.length || r.set(i, n);
	}
	return {
		at: t,
		forms: r
	};
}
function ct(e) {
	let { at: t, forms: n } = st(e), r = /* @__PURE__ */ new Map();
	for (let e of n.values()) for (let n of e) {
		let e = t.get(n.value);
		e !== n.from && r.set(`${n.from}/${e}`, {
			from: n.from,
			to: e
		});
	}
	return [...r.values()];
}
// src/core/map/html-doc.ts
var lt = /* @__PURE__ */ new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"track",
	"wbr"
]), ut = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/y;
function dt(e) {
	let t = [], n = 0, r = "", i = (e) => {
		e.kind === "text" && !e.html.trim() ? r += e.html : (r &&= (e.html = r + e.html, ""), t.push(e));
	};
	for (; n < e.length;) {
		if (e[n] !== "<") {
			let t = e.indexOf("<", n), r = t < 0 ? e.length : t;
			i({
				html: e.slice(n, r),
				kind: "text"
			}), n = r;
			continue;
		}
		if (e.startsWith("<!--", n)) {
			let t = e.indexOf("-->", n + 4), r = t < 0 ? e.length : t + 3;
			i({
				html: e.slice(n, r),
				kind: "raw"
			}), n = r;
			continue;
		}
		ut.lastIndex = n;
		let t = ut.exec(e);
		if (!t) {
			i({
				html: e.slice(n, n + 1),
				kind: "text"
			}), n++;
			continue;
		}
		let [r, a, o, s] = t, c = o.toLowerCase();
		if (a) {
			i({
				html: r,
				kind: "raw"
			}), n += r.length;
			continue;
		}
		if (lt.has(c) || s.trim().endsWith("/")) {
			i({
				html: r,
				kind: "el",
				name: c,
				attrs: s,
				inner: ""
			}), n += r.length;
			continue;
		}
		let l = 1, u = -1, d = -1, f = n + r.length, p = RegExp(`<(/?)${c}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, "gi");
		p.lastIndex = f;
		for (let t = p.exec(e); t; t = p.exec(e)) if (t[1] ? l-- : t[2].trim().endsWith("/") || l++, l === 0) {
			d = t.index, u = t.index + t[0].length;
			break;
		}
		if (u < 0) {
			i({
				html: e.slice(n),
				kind: "raw"
			});
			break;
		}
		i({
			html: e.slice(n, u),
			kind: "el",
			name: c,
			attrs: s,
			inner: e.slice(f, d)
		}), n = u;
	}
	return r && t.length && (t[t.length - 1].html += r), t;
}
// src/core/map/note-tags.ts
var ft = (e) => !!e && typeof e == "object" && !Array.isArray(e), pt = encodeURIComponent, mt = (e) => e.replace(/\|/g, "｜").replace(/\{/g, "｛").replace(/\}/g, "｝"), ht = (e, t) => e === t || e === mt(t) || e === t.replace(/\|/g, "｜").replace(/\{/g, "（").replace(/\}/g, "）");
function gt(e) {
	switch (e.kind) {
		case "note": return `trpg:note/${pt(e.note)}${e.page ? `/${pt(e.page)}` : ""}`;
		case "item": return `trpg:item/${pt(e.actor)}${e.item ? `/${pt(e.item)}` : ""}`;
		case "person": return `trpg:person/${pt(e.person)}`;
		case "file": return `trpg:file/${e.file}`;
		case "entry": return `trpg:entry/${pt(e.set)}/${pt(e.prop)}/${pt(e.hash)}`;
		case "embedded": return `trpg:embedded/${pt(e.scene)}/${pt(e.field)}/${pt(e.id)}`;
		case "heading": return `trpg:heading/${pt(e.note)}/${pt(e.page)}/${pt(e.heading)}`;
		case "feature": return `trpg:feature/${pt(e.layer)}${e.feature ? `/${pt(e.feature)}` : ""}`;
		case "scene": return `trpg:scene/${pt(e.scene)}`;
	}
}
var _t = (e, t) => `{@link ${mt(e)}|${gt(t)}}`;
function vt(e) {
	let t = /^trpg:file\/([0-9a-f]{64}\.[a-z0-9]+)$/i.exec(e);
	if (t) return {
		kind: "file",
		file: t[1].toLowerCase()
	};
	let n = /^trpg:(note|item|person|entry|embedded|heading|feature|scene)\/(.+)$/.exec(e);
	if (!n) return null;
	let r;
	try {
		r = n[2].split("/").map(decodeURIComponent);
	} catch {
		return null;
	}
	return r.some((e) => !e) ? null : n[1] === "note" && (r.length === 1 || r.length === 2) ? {
		kind: "note",
		note: r[0],
		...r[1] ? { page: r[1] } : {}
	} : n[1] === "item" && r.length === 2 ? {
		kind: "item",
		actor: r[0],
		item: r[1]
	} : n[1] === "item" && r.length === 1 && r[0].startsWith("ext:") ? {
		kind: "item",
		actor: r[0],
		item: ""
	} : n[1] === "person" && r.length === 1 ? {
		kind: "person",
		person: r[0]
	} : n[1] === "entry" && r.length === 3 ? {
		kind: "entry",
		set: r[0],
		prop: r[1],
		hash: r[2]
	} : n[1] === "embedded" && r.length === 3 ? {
		kind: "embedded",
		scene: r[0],
		field: r[1],
		id: r[2]
	} : n[1] === "heading" && r.length === 3 ? {
		kind: "heading",
		note: r[0],
		page: r[1],
		heading: r[2]
	} : n[1] === "feature" && r.length <= 2 ? {
		kind: "feature",
		layer: r[0],
		feature: r[1] ?? ""
	} : n[1] === "scene" && r.length === 1 ? {
		kind: "scene",
		scene: r[0]
	} : null;
}
var yt = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? e.feature ? `${e.layer}/${e.feature}` : e.layer : null;
function bt(e) {
	if (e.startsWith("scene:")) return {
		kind: "scene",
		scene: e.slice(6)
	};
	let t = e.startsWith("ext:") ? -1 : e.indexOf("/");
	return t > 0 ? {
		kind: "feature",
		layer: e.slice(0, t),
		feature: e.slice(t + 1)
	} : {
		kind: "feature",
		layer: e,
		feature: ""
	};
}
var xt = "fvtt:", St = (e) => xt + pt(e);
function Ct(e) {
	if (!e.startsWith("fvtt:")) return null;
	try {
		return decodeURIComponent(e.slice(5));
	} catch {
		return null;
	}
}
var wt = (e) => e.type === "trpgCard" && typeof e.ref == "string" ? "ref" : typeof e.t == "string" && typeof e.to == "string" ? "to" : null, Tt = /\{@link ([^|}]*)\|(trpg:[^}|]*)\}/g;
function Et(e) {
	let t = [];
	for (let n of e.matchAll(Tt)) {
		let e = vt(n[2]);
		e && t.push({
			text: n[1],
			target: e
		});
	}
	return t;
}
function Y(e, t = []) {
	if (typeof e == "string") t.push(...Et(e));
	else if (Array.isArray(e)) for (let n of e) Y(n, t);
	else if (ft(e)) {
		let n = wt(e), r = n ? vt(String(e[n])) : null;
		r && t.push({
			text: String((n === "ref" ? e.name : e.t) ?? ""),
			target: r
		});
		for (let n of Object.values(e)) Y(n, t);
	}
	return t;
}
function Dt(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(Tt, (e, n, r) => {
		let i = vt(r), a = i ? t(i) : void 0;
		return a ? `{@link ${n}|${gt(a)}}` : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (ft(e)) {
			let n = null, i = wt(e), a = i ? vt(String(e[i])) : null, o = a ? t(a) : void 0;
			i && o && (n = {
				...e,
				[i]: gt(o)
			});
			for (let [t, i] of Object.entries(e)) {
				let a = r(i);
				a !== i && ((n ??= { ...e })[t] = a);
			}
			return n ?? e;
		}
		return e;
	};
	return r(e);
}
var Ot = /\{@(link|area) ([^|}]*)\|([^}]*)\}/g, kt = (e, t) => `{@${e} |${t}}`;
function X(e, t = []) {
	if (typeof e == "string") {
		if (e.includes("{@")) for (let n of e.matchAll(Ot)) t.push(kt(n[1], n[3]));
	} else if (Array.isArray(e)) for (let n of e) X(n, t);
	else if (ft(e)) {
		let n = wt(e);
		n && t.push(kt("link", String(e[n])));
		for (let n of Object.values(e)) X(n, t);
	}
	return t;
}
function At(e, t) {
	let n = (e) => {
		if (typeof e == "string") return e.includes("{@") ? e.replace(Ot, (e, n, r, i) => {
			let a = t(kt(n, i), r);
			return a === void 0 ? e : `{@${n} ${mt(a)}|${i}}`;
		}) : e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((r, i) => {
				let a = n(r);
				a !== r && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (!ft(e)) return e;
		let r = null, i = wt(e), a = i === "ref" ? "name" : "t", o = i ? t(kt("link", String(e[i])), String(e[a] ?? "")) : void 0;
		o !== void 0 && (r = {
			...e,
			[a]: o
		});
		for (let [t, o] of Object.entries(e)) {
			if (i && t === a) continue;
			let s = n(o);
			s !== o && ((r ??= { ...e })[t] = s);
		}
		return r ?? e;
	};
	return n(e);
}
function Z(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(Tt, (e, n, r) => {
		let i = vt(r);
		return i && t(i) ? "" : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let n = e.filter((e) => {
				let n = ft(e) ? wt(e) : null, r = n ? vt(String(e[n])) : null;
				return !(r && t(r));
			}), i = n.length === e.length ? null : n;
			return n.forEach((e, t) => {
				let a = r(e);
				a !== e && ((i ??= [...n])[t] = a);
			}), i ?? e;
		}
		if (ft(e)) {
			let t = null;
			for (let [n, i] of Object.entries(e)) {
				let a = r(i);
				a !== i && ((t ??= { ...e })[n] = a);
			}
			return t ?? e;
		}
		return e;
	};
	return r(e);
}
// src/core/map/note-table.ts
var Q = (e) => !!e && typeof e == "object" && !Array.isArray(e), jt = (e) => Array.isArray(e) ? e.filter(Q) : [];
function Mt(e) {
	return Q(e) && e.type === "trpgRow" && typeof e.source == "string" && e.source && typeof e.item == "string" && e.item && typeof e.id == "string" ? {
		type: "trpgRow",
		source: e.source,
		item: e.item,
		id: e.id
	} : null;
}
function Nt(e) {
	if (!Q(e) || e.type !== "trpgTable" || typeof e.source != "string" || !e.source || typeof e.item != "string" || !e.item) return null;
	let t = Array.isArray(e.cols) ? e.cols.filter((e) => typeof e == "string") : [], n = (e) => typeof e == "string", r = jt(e.filter).flatMap((e) => n(e.has) || n(e.is) ? [{
		...n(e.col) ? { col: e.col } : {},
		...n(e.has) ? { has: e.has } : {},
		...n(e.is) ? { is: e.is } : {}
	}] : []), i = jt(e.sort).flatMap((e) => n(e.col) ? [{
		col: e.col,
		...e.desc === !0 ? { desc: !0 } : {}
	}] : []);
	return {
		type: "trpgTable",
		source: e.source,
		item: e.item,
		...t.length ? { cols: t } : {},
		...r.length ? { filter: r } : {},
		...i.length ? { sort: i } : {}
	};
}
function Pt(e, t = []) {
	if (Array.isArray(e)) for (let n of e) Pt(n, t);
	else if (Q(e)) {
		let n = Nt(e) ?? Mt(e);
		if (n) t.push(n);
		else for (let n of Object.values(e)) n && typeof n == "object" && Pt(n, t);
	}
	return t;
}
var Ft = (e) => Q(e.flags) && Q(e.flags["trpg-assistant"]) ? e.flags[m].entries : void 0;
function It(e, t) {
	return jt(e).flatMap((e) => jt(e.pages).flatMap((n) => Pt(Ft(n)).some((e) => e.source === t) ? [{
		note: String(e._id ?? ""),
		name: String(e.name ?? ""),
		page: String(n._id ?? "")
	}] : []));
}
function Lt(e, t) {
	if (Array.isArray(e)) {
		let n = null;
		return e.forEach((r, i) => {
			let a = Lt(r, t);
			a !== r && ((n ??= [...e])[i] = a);
		}), n ?? e;
	}
	if (!Q(e)) return e;
	if ((e.type === "trpgTable" || e.type === "trpgRow") && typeof e.source == "string") {
		let n = t(e.source);
		return n && n !== e.source ? {
			...e,
			source: n
		} : e;
	}
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = Lt(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function Rt(e, t) {
	if (Array.isArray(e)) {
		let n = e.filter((e) => !Q(e) || e.type !== "trpgTable" && e.type !== "trpgRow" || !t.has(String(e.source))).map((e) => Rt(e, t));
		return n.length === e.length && n.every((t, n) => t === e[n]) ? e : n;
	}
	if (!Q(e)) return e;
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = Rt(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function zt(e, t) {
	let n = null;
	for (let [r, i] of Object.entries(e.view ?? {})) Array.isArray(i.refs) && i.refs.some((e) => t(e.to?.source)) && ((n ??= { ...e.view })[r] = {
		...i,
		refs: i.refs.map((e) => t(e.to.source) ? {
			...e,
			to: {
				...e.to,
				source: t(e.to.source)
			}
		} : e)
	});
	return n ? {
		...e,
		view: n
	} : e;
}
function Bt(e, t, n) {
	let r = new Map(e.map((e) => [e.id, e])), i = new Set(t.map((e) => e.id)), a = [], o = (e) => {
		let t = r.get(e);
		t && !i.has(e) && t.uses?.some((e) => e.as === "table") && (i.add(e), a.push(t), s(t));
	}, s = (e) => {
		for (let t of Object.keys(e.view ?? {})) for (let n of uo(e, t)) o(n.to.source);
	};
	t.forEach(s);
	for (let e of Pt(n.map((e) => jt(e.pages).map(Ft)))) o(e.source);
	return a;
}
// src/core/map/note-doc.ts
var $ = (e) => !!e && typeof e == "object" && !Array.isArray(e), Vt = (e, t) => Object.keys(e).every((e) => t.includes(e)), Ht = (e, t) => {
	let n = Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e)));
	return Object.keys(n).length ? n : null;
}, Ut = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], Wt = {
	secret: "trpgSecret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, Gt = {
	trpgSecret: "secret",
	b: "bold",
	bold: "bold",
	i: "italic",
	italic: "italic",
	u: "underline",
	underline: "underline",
	s: "strike",
	strike: "strike"
}, Kt = {
	secret: "secret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, qt = Object.fromEntries(Object.entries(Kt).map(([e, t]) => [t, e])), Jt = "trpgChecklist", Yt = "list-decimal", Xt = (e) => {
	let t = Ut.filter((t) => e.includes(t));
	return t.length ? t.map((e) => ({ type: e })) : void 0;
}, Zt = (e) => Ut.filter((t) => e.marks?.some((e) => e.type === t)), Qt = (e, t) => {
	let n = Xt(t);
	return n ? {
		...e,
		marks: n
	} : e;
}, $t = (e, t) => e.split("\n").flatMap((e, n) => [...n ? [Qt({ type: "hardBreak" }, t)] : [], ...e ? [Qt({
	type: "text",
	text: e
}, t)] : []]), en = /^\{@dc [^{}]*\}$/, tn = /^\{@(?:skill|actSave) [^{}]*\}$/, nn = (e, t) => Zt(e).join() === Zt(t).join();
function rn(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1), r = t.at(-2);
		n.type === "pill" && tn.test(String(n.attrs?.raw)) && e?.type === "text" && e.text === " " && r?.type === "pill" && en.test(String(r.attrs?.raw)) && nn(r, n) && nn(e, n) ? t.splice(-2, 2, {
			...r,
			attrs: {
				...r.attrs,
				raw: `${String(r.attrs.raw)} ${String(n.attrs.raw)}`
			}
		}) : t.push(n);
	}
	return t;
}
function an(e, n) {
	return t(e).flatMap((e) => {
		if (e.kind === "text") return $t(e.text, n);
		let t = Gt[e.tag];
		if (t && e.content) return an(e.content, n.includes(t) ? n : [...n, t]);
		if (e.tag === "trpgHidden") {
			let [t, n] = e.content.split("|");
			return [{
				type: "hiddenText",
				attrs: {
					n: Number(t) || 0,
					len: Number(n) || 0
				}
			}];
		}
		return [Qt({
			type: "pill",
			attrs: {
				raw: `{@${e.tag}${e.content ? ` ${e.content}` : ""}}`,
				text: null
			}
		}, n)];
	});
}
var on = (e) => rn(an(e, []));
function sn(e) {
	let t = "", n = [];
	for (let r of e) {
		let e = Zt(r), i = 0;
		for (; i < n.length && n[i] === e[i];) i++;
		for (; n.length > i;) n.pop(), t += "}";
		for (let r of e.slice(i)) n.push(r), t += `{@${Wt[r]} `;
		t += r.type === "text" ? r.text ?? "" : r.type === "hardBreak" ? "\n" : r.type === "hiddenText" ? `{@trpgHidden ${Number(r.attrs?.n)}|${Number(r.attrs?.len)}}` : String(r.attrs?.raw ?? "");
	}
	return t + "}".repeat(n.length);
}
function cn(e) {
	let t = [];
	for (let n of rn((e ?? []).filter((e) => e.type !== "text" || e.text))) {
		let e = Zt(n).join("+");
		if (n.type === "text" || n.type === "hardBreak") {
			let r = n.type === "text" ? n.text : "\n", i = t.at(-1);
			i?.[0] === "t" && i[1] === e ? i[2] = `${String(i[2])}${r}` : t.push([
				"t",
				e,
				r
			]);
		} else t.push(n.type === "hiddenText" ? ["h", n.attrs?.n] : [
			"p",
			e,
			n.attrs?.raw,
			n.attrs?.text ?? null
		]);
	}
	return t;
}
var ln = (e, t) => JSON.stringify(cn(e)) === JSON.stringify(cn(t));
function un(e) {
	let t = e ?? [];
	if (t.some((e) => e.type === "pill" && e.attrs?.text)) return null;
	let n = sn(t);
	return ln(on(n), t) ? n : null;
}
function dn(e) {
	let t = /^\{@link [^|]*\|([^|}]*)\}$/.exec(e);
	if (t) return t[1];
	let n = /^\{@area [^|]*\|([^|}]*)\}$/.exec(e)?.[1];
	return n ? gt(bt(n)) : null;
}
function fn(e, t) {
	let n = vt(t), r = n && yt(n), i = mt(e);
	return {
		type: "pill",
		attrs: {
			raw: r ? `{@area ${i}|${r}}` : `{@link ${i}|${t}}`,
			text: i === e ? null : e
		}
	};
}
var pn = (e, t) => t.reduceRight((e, t) => `{@${Wt[t]} ${e}}`, e);
function mn(e) {
	let t = [];
	for (let n of rn(e)) {
		let e = Zt(n).map((e) => Kt[e]), r = e.length ? { m: e } : {};
		if (n.type === "text" || n.type === "hardBreak") {
			let i = n.type === "text" ? n.text ?? "" : "\n", a = t.at(-1);
			a && typeof a.t == "string" && a.to === void 0 && JSON.stringify(a.m ?? []) === JSON.stringify(e) ? a.t += i : t.push({
				t: i,
				...r
			});
			continue;
		}
		let i = n.type === "pill" && typeof n.attrs?.text == "string" ? n.attrs.text : null, a = i === null ? null : dn(String(n.attrs?.raw));
		t.push(a === null ? { raw: pn(n.type === "pill" ? String(n.attrs?.raw) : sn([n]), n.type === "pill" ? Zt(n) : []) } : {
			t: i,
			...r,
			to: a
		});
	}
	return t;
}
function hn(e) {
	return rn(e.flatMap((e) => {
		if (!$(e)) return [];
		if (typeof e.raw == "string") return an(e.raw, []);
		if (typeof e.t != "string") return [];
		let t = (Array.isArray(e.m) ? e.m : []).map((e) => qt[String(e)]).filter((e) => !!e);
		return typeof e.to == "string" ? [Qt(fn(e.t, e.to), t)] : $t(e.t, t);
	}));
}
var gn = (e) => $(e) && e.type === "trpgText" && Array.isArray(e.runs), _n = (e) => un(e) ?? {
	type: "trpgText",
	runs: mn(e ?? [])
}, vn = (e) => typeof e == "string" || gn(e), yn = (e) => typeof e == "string" ? on(e) : hn(e.runs), bn = (e, t, n) => ({
	type: e,
	...n ? { attrs: n } : {},
	...t.length ? { content: [...t] } : {}
}), xn = (e) => bn("paragraph", e), Sn = () => ({ type: "paragraph" }), Cn = (e) => e.style === void 0 || e.style === "" ? "bulletList" : e.style === "list-decimal" ? "orderedList" : e.style === "trpgChecklist" ? "taskList" : null, wn = /* @__PURE__ */ new Set([
	"bulletList",
	"orderedList",
	"taskList"
]);
function Tn(e) {
	if (!$(e) || e.type !== "list" || !Array.isArray(e.items) || !e.items.length || !Vt(e, [
		"type",
		"items",
		"style",
		"start"
	])) return null;
	let t = Cn(e), n = t === "taskList";
	if (!t || e.start !== void 0 && t !== "orderedList") return null;
	let r = [];
	for (let t of e.items) if ($(t) && t.type === "list") {
		let e = Tn(t);
		if (!e || !r.length) return null;
		r.at(-1).content.push(e);
	} else if (n) {
		if (!$(t) || t.type !== "item" || !vn(t.entry) || typeof t.checked != "boolean" || !Vt(t, [
			"type",
			"entry",
			"checked"
		])) return null;
		r.push({
			type: "taskItem",
			attrs: { checked: t.checked },
			content: [xn(yn(t.entry))]
		});
	} else {
		if (!vn(t)) return null;
		r.push({
			type: "listItem",
			content: [xn(yn(t))]
		});
	}
	return {
		type: t,
		...typeof e.start == "number" ? { attrs: { start: e.start } } : {},
		content: r
	};
}
function En(e) {
	let t = e.type === "taskList", n = Number(e.attrs?.start ?? 1);
	return {
		type: "list",
		...e.type === "orderedList" ? {
			style: Yt,
			...n === 1 ? {} : { start: n }
		} : t ? { style: Jt } : {},
		items: (e.content ?? []).flatMap((e) => {
			let [n, ...r] = e.content ?? [], i = _n(n?.content);
			return [t ? {
				type: "item",
				entry: i,
				checked: e.attrs?.checked === !0
			} : i, ...r.map(En)];
		})
	};
}
function Dn(e) {
	if (!$(e)) return "";
	let t = (t) => e.pad ? String(t).padStart(2, "0") : String(t);
	return typeof e.exact == "number" ? t(e.exact) : typeof e.min == "number" ? `${t(e.min)}–${t(e.max)}` : "";
}
function On(e) {
	let t = (e, t, n = 1) => ({
		content: [xn(e)],
		span: n,
		cell: t
	});
	if (typeof e == "string") return t(on(e), null);
	if (typeof e == "number") return t($t(String(e), []), { num: e });
	if (!$(e)) return t([], { as: e });
	if (e.type !== "cell" && e.type !== "cellHeader") return {
		content: Un(Wn([Jn(e)])),
		span: 1,
		cell: { block: !0 }
	};
	if (e.type === "cell" && gn(e.entry) && Vt(e, ["type", "entry"])) return t(hn(e.entry.runs), null);
	let n = typeof e.width == "number" && e.width > 1 ? e.width : 1, r = Ht(e, ["entry"]);
	return e.entry === void 0 ? t($t(Dn(e.roll), []), {
		meta: r,
		bare: !0
	}, n) : vn(e.entry) ? t(yn(e.entry), { meta: r }, n) : {
		content: typeof e.entry == "number" ? [xn($t(String(e.entry), []))] : Un(Wn([Jn(e.entry)])),
		span: n,
		cell: {
			meta: r,
			...typeof e.entry == "number" ? { num: e.entry } : {}
		}
	};
}
function kn(e) {
	let t = $(e.attrs?.cell) ? e.attrs.cell : {}, n = e.content ?? [], r = n.length === 1 && n[0].type === "paragraph", i = r ? _n(n[0].content) : tr(n), a = typeof t.num == "number" && i === String(t.num);
	return $(t.meta) ? t.bare && i === Dn(t.meta.roll) ? { ...t.meta } : {
		...t.meta,
		entry: a ? t.num : r ? i : i.length === 1 ? i[0] : {
			type: "entries",
			entries: i
		}
	} : t.block && !r && i.length === 1 ? i[0] : a ? t.num : r ? typeof i == "string" ? i : {
		type: "cell",
		entry: i
	} : {
		type: "cell",
		entry: {
			type: "entries",
			entries: i
		}
	};
}
var An = (e) => e.reduce((e, t) => e + ($(t) && typeof t.width == "number" && t.width > 1 ? t.width : 1), 0);
function jn(e) {
	if (!$(e) || e.type !== "table" || !Array.isArray(e.rows) || e.caption !== void 0 && typeof e.caption != "string" || e.colLabels !== void 0 && !Array.isArray(e.colLabels) || e.colStyles !== void 0 && !Array.isArray(e.colStyles) || e.colLabelRows !== void 0 && !(Array.isArray(e.colLabelRows) && e.colLabelRows.every(Array.isArray))) return null;
	let t = e.colLabelRows, n = t ?? (e.colLabels?.length ? [e.colLabels] : []), r = e.colStyles ?? [], i = [];
	for (let t of e.rows) if (Array.isArray(t)) i.push({
		cells: t,
		row: null
	});
	else if ($(t) && Array.isArray(t.row)) i.push({
		cells: t.row,
		row: Ht(t, ["row"])
	});
	else return null;
	let a = Math.max(0, ...n.map(An), ...i.map((e) => An(e.cells)));
	if (!a || !n.length && !i.length) return null;
	let o = (e, t, n, i) => {
		let o = [], s = 0, c = (t) => {
			o.push({
				type: e,
				attrs: {
					colStyle: typeof r[s] == "string" ? r[s] : null,
					...t.span > 1 ? { colspan: t.span } : {},
					cell: t.cell
				},
				content: t.content
			}), s += t.span;
		};
		for (let e of t) c(On(e));
		for (; s < a;) c({
			content: [Sn()],
			span: 1,
			cell: { pad: !0 }
		});
		return {
			type: "tableRow",
			...n || i !== void 0 ? { attrs: {
				row: n,
				...i === void 0 ? {} : { head: i }
			} } : {},
			content: o
		};
	}, s = [...n.map((e, n) => o("tableHeader", e, null, t ? n : void 0)), ...i.map((e) => o("tableCell", e.cells, e.row))];
	return {
		type: "table",
		attrs: {
			caption: typeof e.caption == "string" ? e.caption : null,
			meta: Ht(e, [
				"type",
				"caption",
				"colLabels",
				"colLabelRows",
				"colStyles",
				"rows"
			])
		},
		content: s
	};
}
var Mn = [
	"intro",
	"outro",
	"footnotes"
], Nn = "trpgTableText";
function Pn(e) {
	let t = Mn.filter((t) => Array.isArray(e[t]) && e[t].length);
	if (!t.length) return null;
	let n = jn(Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e))));
	if (!n) return null;
	let r = (t) => bn("group", e[t].map(zn), {
		data: { type: t },
		key: "entries"
	});
	return bn("group", [
		...t.includes("intro") ? [r("intro")] : [],
		n,
		...t.filter((e) => e !== "intro").map(r)
	], {
		data: {
			type: Nn,
			keys: Object.keys(e).filter((e) => t.includes(e))
		},
		key: "entries"
	});
}
function Fn(e) {
	let t = e.content ?? [], n = t.find((e) => e.type === "table"), r = (e) => String(e.attrs?.data?.type ?? ""), i = new Map(t.filter((e) => Mn.includes(r(e))).map((e) => [r(e), (e.content ?? []).map((e) => Xn(e))])), a = t.filter((e) => e !== n && !i.has(r(e))).map((e) => Xn(e));
	return n ? {
		...In(n),
		...Object.fromEntries(i)
	} : {
		type: "entries",
		entries: [...[...i.values()].flat(), ...a]
	};
}
function In(e) {
	let t = e.content ?? [], n = (e) => !!e.content?.length && e.content.every((e) => e.type === "tableHeader"), r = 0;
	for (; r < t.length && n(t[r]) && (!r || t[r].attrs?.head != null);) r++;
	let i = (e) => (e.content ?? []).filter((e) => !($(e.attrs?.cell) && e.attrs.cell.pad && e.content?.length === 1 && nr(e.content[0]))).map(kn), a = (e) => $(e.attrs?.row) ? {
		...e.attrs.row,
		row: i(e)
	} : i(e), o = [];
	for (let e of t[0]?.content ?? []) {
		o.push(typeof e.attrs?.colStyle == "string" ? e.attrs.colStyle : "");
		for (let t = 1; t < Number(e.attrs?.colspan ?? 1); t++) o.push("");
	}
	let s = r > 1 || t[0]?.attrs?.head != null ? { colLabelRows: t.slice(0, r).map(i) } : r ? { colLabels: i(t[0]) } : {};
	return {
		type: "table",
		...typeof e.attrs?.caption == "string" && e.attrs.caption ? { caption: e.attrs.caption } : {},
		...$(e.attrs?.meta) ? e.attrs.meta : {},
		...s,
		...o.some(Boolean) ? { colStyles: o } : {},
		rows: t.slice(r).map(a)
	};
}
var Ln = {
	list: {
		key: "items",
		list: !0
	},
	gallery: {
		key: "images",
		list: !0
	},
	wrapper: {
		key: "wrappeds",
		list: !0
	},
	tableGroup: {
		key: "tables",
		list: !0
	},
	flowchart: {
		key: "blocks",
		list: !0
	},
	flowBlock: { key: "entries" },
	optfeature: { key: "entries" },
	variant: { key: "entries" },
	variantInner: { key: "entries" },
	variantSub: { key: "entries" },
	homebrew: { key: "entries" },
	inlineBlock: { key: "entries" },
	inline: { key: "entries" },
	entries: { key: "entries" },
	section: { key: "entries" },
	item: { key: "entries" },
	itemSub: { key: "entries" },
	itemSpell: { key: "entries" },
	options: {
		key: "entries",
		list: !0
	},
	abilityGeneric: { key: "text" }
};
function Rn(e) {
	let t = Ln[typeof e.type == "string" ? e.type : e.entries === void 0 ? "" : "entries"];
	if (!t) return null;
	let n = (t.key === "text" || t.key === "entries") && e[t.key] === void 0 && e.entry !== void 0 ? "entry" : t.key, r = e[n], i = n === "entry" || n === "text";
	if (r !== void 0 && !i && !Array.isArray(r) || e.name !== void 0 && typeof e.name != "string") return null;
	let a = r === void 0 ? [] : Array.isArray(r) ? r : [r], o = t.list || i ? a.map(zn) : Yn(a, 0), s = typeof e.name == "string" ? [bn("groupName", on(e.name))] : [], c = typeof e.prerequisite == "string" && e.prerequisite ? [Gn(`先决条件：${e.prerequisite}`)] : [];
	return bn("group", [
		...s,
		...c,
		...o
	], {
		data: Ht(e, ["name", n]) ?? {},
		key: r === void 0 ? null : n
	});
}
function zn(e) {
	return ($(e) && e.type !== "list" ? Rn(e) : null) ?? Jn(e);
}
function Bn(e) {
	let t = $(e.attrs?.data) ? e.attrs.data : {}, n = typeof e.attrs?.key == "string" ? e.attrs.key : null, [r, ...i] = e.content ?? [], a = r?.type === "groupName", o = (a ? i : e.content ?? []).filter((e) => e.type !== "shownText"), s = a ? { name: Qn(r) } : {}, c = Ln[String(t.type ?? "entries")];
	if (n === null && !o.length) return {
		...t,
		...s
	};
	let l = n === "entry" || n === "text", u = c?.list || l ? o.map(Xn) : o.length ? tr(o) : [];
	return l ? {
		...t,
		...s,
		...u.length === 1 && typeof u[0] == "string" ? { [n]: u[0] } : { entries: u }
	} : {
		...t,
		...s,
		[n ?? c?.key ?? "entries"]: u
	};
}
var Vn = /* @__PURE__ */ new Set(["quote", "insetReadaloud"]), Hn = (e) => $(e) && (e.type === "entries" || e.type === "section") && Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string");
function Un(e) {
	let t = (e) => xn((e ?? []).map((e) => Qt(e, [...Zt(e), "bold"])));
	return e.flatMap((e) => e.type === "heading" ? [t(e.content)] : e.type === "callout" || e.type === "quote" ? Un(e.content ?? []) : e.type === "secretBlock" ? [{
		...e,
		type: "secretInner",
		content: Kn(qn(Un(e.content ?? [])))
	}] : e.type === "group" || e.type === "groupInner" ? [{
		...e,
		type: "groupInner",
		content: (e.content ?? []).flatMap((e) => e.type === "groupName" ? [e] : Un([e]))
	}] : [e]);
}
function Wn(e) {
	return e.map((e) => {
		let t = e.content && Wn(e.content);
		if (e.type !== "callout" && e.type !== "quote") return t ? {
			...e,
			content: t
		} : e;
		let { by: n, ...r } = $(e.attrs?.meta) ? e.attrs.meta : {}, i = typeof r.from == "string" && r.from ? [Gn(`—— ${r.from}`)] : [];
		return bn("group", [...t ?? [], ...i], {
			data: {
				type: e.type === "callout" ? "inset" : String(e.attrs?.kind ?? "quote"),
				...r
			},
			key: "entries"
		});
	});
}
var Gn = (e) => ({
	type: "shownText",
	attrs: { text: e }
}), Kn = (e) => e.length ? e : [Sn()], qn = (e) => e.flatMap((e) => e.type === "secretBlock" || e.type === "secretInner" ? qn(e.content ?? []) : [e]);
function Jn(e) {
	let t = {
		type: "raw",
		attrs: { data: e }
	};
	if (vn(e)) return xn(yn(e));
	if (!$(e)) return typeof e == "number" ? xn([{
		type: "text",
		text: String(e)
	}]) : t;
	switch (e.type) {
		case "list": return Tn(e) ?? Rn(e) ?? t;
		case "table": return Pn(e) ?? jn(e) ?? t;
		case "hr": return Vt(e, ["type"]) ? { type: "horizontalRule" } : t;
		case "image": return $(e.href) ? {
			type: "image",
			attrs: { data: e }
		} : t;
		case "statblock":
		case "trpgCard": return {
			type: "card",
			attrs: { data: e }
		};
		case "trpgTable": return Nt(e) ? {
			type: "dataTable",
			attrs: { data: e }
		} : t;
		case "trpgRow": return Mt(e) ? {
			type: "dataTable",
			attrs: { data: e }
		} : t;
		case "trpgSecret": return Array.isArray(e.entries) ? {
			type: "secretBlock",
			content: Kn(qn(Yn(e.entries, 0)))
		} : t;
		case "trpgHidden": return {
			type: "hiddenBlock",
			attrs: { n: Number(e.n) || 0 }
		};
		case "inset": return Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string") ? {
			type: "callout",
			attrs: { meta: Ht(e, [
				"type",
				"name",
				"entries"
			]) },
			content: Kn([...e.name ? [xn(on(e.name).map((e) => Qt(e, [...Zt(e), "bold"])))] : [], ...Un(Wn(e.entries.map(zn)))])
		} : t;
		case "quote":
		case "insetReadaloud": return Array.isArray(e.entries) && (e.by === void 0 || typeof e.by == "string") ? {
			type: "quote",
			attrs: {
				kind: e.type,
				meta: Ht(e, [
					"type",
					"by",
					"entries"
				])
			},
			content: Kn([
				...typeof e.name == "string" && e.name ? [Gn(e.name)] : [],
				...Un(Wn(e.entries.map(zn))),
				...e.by ? [xn(on(`—— ${e.by}`))] : [],
				...typeof e.from == "string" && e.from ? [Gn(`—— ${e.from}`)] : []
			])
		} : t;
		default: return Rn(e) ?? t;
	}
}
function Yn(e, t) {
	return e.flatMap((e) => {
		if (!Hn(e)) return [Jn(e)];
		if (e.name === void 0) return Ht(e, ["type", "entries"]) || !e.entries.some((e) => Hn(e) && e.name !== void 0) ? [Rn(e)] : Yn(e.entries, t + 1);
		let n = t + 1, r = Ht(e, [
			"name",
			"entries",
			...e.type === "entries" ? ["type"] : []
		]);
		return [bn("heading", on(String(e.name)), {
			level: n === 1 ? 1 : 2,
			depth: n > 2 ? n : null,
			meta: r
		}), ...Yn(e.entries, n)];
	});
}
function Xn(e) {
	let t = () => tr(e.content ?? []);
	switch (e.type) {
		case "paragraph": return _n(e.content);
		case "bulletList":
		case "orderedList":
		case "taskList": return En(e);
		case "table": return In(e);
		case "group":
		case "groupInner": return e.attrs?.data?.type === Nn ? Fn(e) : Bn(e);
		case "horizontalRule": return { type: "hr" };
		case "secretBlock":
		case "secretInner": return {
			type: "trpgSecret",
			entries: t()
		};
		case "hiddenBlock": return {
			type: "trpgHidden",
			n: Number(e.attrs?.n)
		};
		case "callout": return {
			type: "inset",
			...$(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "quote": return {
			type: Vn.has(String(e.attrs?.kind)) ? e.attrs.kind : "quote",
			...$(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "image":
		case "card":
		case "raw":
		case "dataTable": return structuredClone(e.attrs?.data);
		default: throw Error(`正文里有不认识的块：${e.type}`);
	}
}
var Zn = (e) => e.type === "heading" ? Number(e.attrs?.depth) || (Number(e.attrs?.level) === 1 ? 1 : 2) : 0;
function Qn(e) {
	return un(e.content) ?? sn($n(e.content));
}
var $n = (e) => (e ?? []).map((e) => e.type === "text" ? {
	...e,
	text: mt(e.text ?? "")
} : e.type === "pill" ? {
	...e,
	attrs: {
		...e.attrs,
		text: null
	}
} : e), er = class {
	runs = /* @__PURE__ */ new Map();
	constructor(e) {
		let t = e.map((e) => Yn([e], 0)), n = t.map((e) => e.map(cr));
		e.forEach((e, r) => {
			if (!n[r].length) return;
			let i = {
				keys: n[r],
				entry: e,
				next: n[r + 1]?.[0] ?? null,
				headed: t[r].some((e) => e.type === "heading"),
				first: Zn(t[r][0])
			}, a = this.runs.get(i.keys[0]);
			a ? a.push(i) : this.runs.set(i.keys[0], [i]);
		});
		for (let e of this.runs.values()) e.sort((e, t) => t.keys.length - e.keys.length);
	}
	find(e, t, n, r) {
		for (let i of this.runs.get(t[n]) ?? []) {
			if (!i.keys.every((e, r) => t[n + r] === e)) continue;
			let a = n + i.keys.length;
			if (!(i.headed && (r && i.first !== 1 || a < e.length && Zn(e[a]) !== 1 && t[a] !== i.next))) return {
				entry: i.entry,
				size: i.keys.length,
				headed: i.headed
			};
		}
		return null;
	}
};
function tr(e, t) {
	let n = [], r = [], i = () => r.at(-1)?.entries ?? n, a = t ? e.map(cr) : [];
	for (let n = 0; n < e.length; n++) {
		let o = t?.find(e, a, n, r.length > 0);
		if (o) {
			o.headed && (r.length = 0), i().push(o.entry), n += o.size - 1;
			continue;
		}
		let s = e[n];
		if (s.type === "shownText") continue;
		if (s.type !== "heading") {
			i().push(Xn(s));
			continue;
		}
		let c = Zn(s);
		for (; r.length && r.at(-1).depth >= c;) r.pop();
		for (let e = (r.at(-1)?.depth ?? 0) + 1; e < c; e++) {
			let t = {
				type: "entries",
				entries: []
			};
			i().push(t), r.push({
				depth: e,
				entries: t.entries
			});
		}
		let l = {
			type: "entries",
			name: Qn(s),
			...$(s.attrs?.meta) ? s.attrs.meta : {},
			entries: []
		};
		i().push(l), r.push({
			depth: c,
			entries: l.entries
		});
	}
	return n.length ? n : [""];
}
var nr = (e) => e?.type === "paragraph" && !e.content?.length, rr = /* @__PURE__ */ new Set(["paragraph", "heading"]);
function ir(e, t) {
	let n = [...e], r = n.length > 1 && nr(n.at(-1)) && !rr.has(n.at(-2).type), i = n.length > 1 && nr(n[0]) && !rr.has(n[1].type);
	if (!r && !i) return n;
	let a = t && (t.length !== 1 || t[0] !== "") ? Yn(t, 0) : [];
	return r && !nr(a.at(-1)) && (n = n.slice(0, -1)), i && !nr(a[0]) && (n = n.slice(1)), n;
}
function ar(e) {
	return {
		type: "doc",
		content: Kn(Yn(e?.length ? e : [""], 0))
	};
}
function or(e, t) {
	return t && !t.length && e.content.length === 1 && nr(e.content[0]) ? [] : tr(ir(e.content, t), t ? new er(t) : void 0);
}
function sr(e) {
	let t = e.attrs ?? {};
	switch (e.type) {
		case "paragraph": return ["p", cn(e.content)];
		case "heading": return [
			"h",
			Zn(e) === 1 ? 1 : 2,
			cn(un(e.content) === null ? $n(e.content) : e.content)
		];
		case "taskItem": return [
			"li",
			t.checked === !0,
			(e.content ?? []).map(sr)
		];
		case "orderedList": return [
			"ol",
			Number(t.start ?? 1),
			(e.content ?? []).map(sr)
		];
		case "tableHeader":
		case "tableCell": return [
			e.type,
			t.colStyle || null,
			(e.content ?? []).map(sr),
			Number(t.colspan ?? 1),
			t.cell ?? null
		];
		case "tableRow": return [
			e.type,
			(e.content ?? []).map(sr),
			t.row ?? null,
			t.head ?? null
		];
		case "group":
		case "groupInner": return [
			"g",
			t.data ?? {},
			t.key ?? null,
			(e.content ?? []).map(sr)
		];
		case "groupName": return ["n", cn(e.content)];
		case "table": return [
			"table",
			t.caption || null,
			(e.content ?? []).map(sr),
			t.meta ?? null
		];
		case "callout": return ["box", (e.content ?? []).map(sr)];
		case "quote": return [
			"quote",
			t.kind ?? "quote",
			(e.content ?? []).map(sr)
		];
		case "image":
		case "card":
		case "raw":
		case "dataTable": return [e.type, t.data];
		case "hiddenBlock": return ["hidden", t.n];
		case "secretBlock":
		case "secretInner": return ["secret", (e.content ?? []).map(sr)];
		default: return [e.type, (e.content ?? []).map(sr)];
	}
}
var cr = (e) => JSON.stringify([
	sr(e),
	Zn(e),
	e.attrs?.meta ?? null
]), lr = (e, t) => JSON.stringify(e.content.map(sr)) === JSON.stringify(t.content.map(sr)), ur = (e, t, n) => lr({
	type: "doc",
	content: Kn(ir(e.content, n))
}, ar(t)), dr = (e) => !!e && typeof e == "object" && !Array.isArray(e), fr = (e) => typeof e == "string" ? e : "", pr = null, mr = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'"
};
function hr(e) {
	return e.includes("&") ? typeof document < "u" ? (pr ??= document.createElement("textarea"), pr.innerHTML = e.replace(/</g, "&lt;"), pr.value) : e.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (e, t, n, r) => r ? mr[r.toLowerCase()] : String.fromCodePoint(t ? parseInt(t, 16) : Number(n))) : e;
}
function gr(e) {
	return typeof DOMParser > "u" ? e : new DOMParser().parseFromString(e, "text/html").body.innerHTML;
}
var _r = null, vr = {}, yr = null;
function br(e) {
	yr !== e && (yr = e, _r = null, zr.clear());
}
function xr(e, t = vr) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let t of Array.isArray(e.journal) ? e.journal : []) if (dr(t) && fr(t._id)) {
		r.set(fr(t._id), fr(t.name));
		for (let e of Array.isArray(t.pages) ? t.pages : []) dr(e) && fr(e._id) && n.set(fr(e._id), {
			note: fr(t._id),
			name: fr(e.name)
		});
	}
	for (let t of Array.isArray(e.scenes) ? e.scenes : []) dr(t) && fr(t._id) && i.set(fr(t._id), fr(t.name));
	let a = JSON.stringify([
		[...n].map(([e, t]) => [
			e,
			t.note,
			t.name
		]),
		[...r],
		[...i]
	]);
	if (_r?.sign === a && _r.more === t) return _r.env;
	let o = {
		decode: hr,
		tidy: gr,
		resolve(e) {
			let a = e.split("#")[0].split(".").filter(Boolean), o = a.at(-1) ?? "", s = n.get(o);
			return s ? {
				kind: "note",
				note: s.note,
				page: o
			} : e.startsWith("Compendium.") ? t.resolve?.(e) ?? null : r.has(o) && (a.length === 1 || a.at(-2) === "JournalEntry") ? {
				kind: "note",
				note: o
			} : i.has(o) && a.at(-2) === "Scene" ? {
				kind: "scene",
				scene: o
			} : t.resolve?.(e) ?? null;
		},
		nameOf: (e) => e.kind === "note" ? (e.page ? n.get(e.page)?.name : r.get(e.note)) ?? null : e.kind === "scene" ? i.get(e.scene) ?? null : t.nameOf?.(e) ?? null,
		...t.system ?? yr ? { system: t.system ?? yr } : {}
	};
	return _r = {
		sign: a,
		more: t,
		env: o
	}, o;
}
var Sr = /^(div|article|aside|header|footer|main|section|figure|details|center|nav|form|fieldset|address|hgroup|search)$/, Cr = /^(p|h[1-6]|ul|ol|menu|table|img|blockquote|hr|pre|dl|iframe|video|audio|object|embed|canvas|svg)$/, wr = /^(iframe|video|audio|object|embed|canvas|svg)$/, Tr = /^(script|style|template|noscript|link|meta|title|head)$/, Er = {
	b: "bold",
	strong: "bold",
	i: "italic",
	em: "italic",
	cite: "italic",
	dfn: "italic",
	u: "underline",
	ins: "underline",
	s: "strike",
	strike: "strike",
	del: "strike"
}, Dr = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], Or = /([a-zA-Z_:][-\w:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g, kr = /([@&])([A-Z][A-Za-z]*)\[([^\]]+)\](?:\{([^}]*)\})?|\[\[(\/[a-zA-Z]+\s)?([\s\S]*?)(\]{2,3})(?:\{([^}]+)\})?/g, Ar = /^\/(r|roll|publicroll|pr|gmr|gmroll|broll|blindroll|br|selfroll|sr)$/, jr = {
	Actor: "角色",
	Item: "物品",
	JournalEntry: "日志条目",
	JournalEntryPage: "日志页",
	Macro: "宏",
	RollTable: "随机表",
	Scene: "场景",
	Playlist: "播放列表",
	Cards: "卡牌"
}, Mr = class {
	env;
	constructor(e) {
		this.env = e;
	}
	attrs(e) {
		let t = {};
		for (let n of (e.attrs ?? "").matchAll(Or)) t[n[1].toLowerCase()] ??= this.env.decode(n[3] ?? n[4] ?? n[5] ?? "");
		return t;
	}
	mark(e, t) {
		let n = Dr.filter((e) => t.includes(e));
		return n.length ? {
			...e,
			marks: n.map((e) => ({ type: e }))
		} : e;
	}
	link(e, t, n) {
		let r = this.env.resolve(e);
		if (r) return fn(t || this.env.nameOf?.(r) || "链接", gt(r));
		let i = e.split("#")[0].split(".").filter(Boolean), a = i.map((e) => !!jr[e]).lastIndexOf(!0), o = i.slice(a >= 0 ? a + 1 : i[0] === "Compendium" ? 3 : -1).join(".").trim();
		return fn(t || (o && !/^[A-Za-z0-9]{16}$/.test(o) ? o : `Foundry 的${a >= 0 ? jr[i[a]] : "内容"}`), St(n));
	}
	code(e) {
		let t = e[0];
		if (e[2]) {
			let n = e[3].trim(), r = e[4]?.trim() || null;
			if (e[1] === "@" && e[2] === "UUID") return this.link(n, r, t);
			if (e[1] === "@" && e[2] === "Embed") return {
				type: "embed",
				attrs: {
					uuid: n.split(/\s+/)[0],
					label: r,
					source: t
				}
			};
			if (e[1] === "@" && jr[e[2]]) return this.link(`${e[2]}.${n}`, r, t);
			if (e[1] === "@" && e[2] === "Compendium") return this.link(`Compendium.${n}`, r, t);
			let i = this.env.system?.(t, r);
			return i ? {
				type: "pill",
				attrs: {
					raw: i,
					text: null
				}
			} : fn(r || n, St(t));
		}
		let n = e[5]?.trim() ?? "", r = e[8]?.trim() || null, i = `${e[6]}${e[7] === "]]]" ? "]" : ""}`.trim();
		if (n ? Ar.test(n) : !/^[a-z]+\s/i.test(i)) {
			let [e, t] = i.split("#").map((e) => e.trim()), n = r || t || null;
			if (e && !/[|{}]/.test(e)) return {
				type: "pill",
				attrs: {
					raw: `{@dice ${e}${n ? `|${n.replace(/[|{}]/g, " ")}` : ""}}`,
					text: null
				}
			};
		}
		let a = this.env.system?.(t, r);
		return a ? {
			type: "pill",
			attrs: {
				raw: a,
				text: null
			}
		} : fn(r || `${n} ${i}`.trim(), St(t));
	}
	words(e, t) {
		let n = [], r = (e) => {
			e && n.push(this.mark({
				type: "text",
				text: e
			}, t));
		}, i = 0;
		for (let a of e.matchAll(kr)) r(e.slice(i, a.index)), n.push(this.mark(this.code(a), t)), i = a.index + a[0].length;
		return r(e.slice(i)), n;
	}
	inline(e, t = []) {
		return dt(e).flatMap((e) => {
			let n = (e) => this.words(this.env.decode(e).replace(/[ \t\r\n\f]+/g, " "), t);
			if (e.kind === "text") return n(e.html);
			if (e.kind === "raw") return /^\s*<(?:!--|\/)/.test(e.html) ? n(/^\s+/.exec(e.html)?.[0] ?? "") : [...n(/^\s+/.exec(e.html)?.[0] ?? ""), ...this.inline(e.html.trimStart().replace(/^<[^>]*>/, ""), t)];
			let r = n(/^\s+/.exec(e.html)?.[0] ?? ""), i = e.name, a = e.inner ?? "";
			if (Tr.test(i)) return r;
			if (i === "br") return [...r, this.mark({ type: "hardBreak" }, t)];
			if (i === "img") return [...r, ...this.image(e, null)];
			if (wr.test(i)) return [...r, this.raw(e.html)];
			if (i === "a") return [...r, ...this.anchor(e, a, t)];
			let o = Er[i];
			return [...r, ...this.inline(a, o && !t.includes(o) ? [...t, o] : t)];
		});
	}
	anchor(e, t, n) {
		let r = this.attrs(e), i = this.inline(t, n), a = i.map((e) => e.text ?? "").join("").trim();
		if (i.some((e) => e.type !== "text" && e.type !== "hardBreak")) return i;
		if (r["data-uuid"]) return [this.mark(this.link(r["data-uuid"], a || null, `@UUID[${r["data-uuid"]}]${a ? `{${a}}` : ""}`), n)];
		if (r["data-formula"] && !/[|{}]/.test(r["data-formula"])) return [this.mark({
			type: "pill",
			attrs: {
				raw: `{@dice ${r["data-formula"]}${a && a !== r["data-formula"] ? `|${a.replace(/[|{}]/g, " ")}` : ""}}`,
				text: null
			}
		}, n)];
		let o = r.href ?? "";
		return /^https?:\/\//i.test(o) ? [this.mark(fn(a || o, o.replace(/[{}|]/g, encodeURIComponent)), n)] : i;
	}
	image(e, t) {
		let n = this.attrs(e), r = n.src || n["data-src"] || "";
		return r ? [{
			type: "image",
			attrs: { data: {
				type: "image",
				href: {
					type: "external",
					url: r
				},
				...t ? { title: t } : {}
			} }
		}] : [];
	}
	raw(e) {
		return {
			type: "raw",
			attrs: { data: {
				type: "trpgHtml",
				html: e.trim(),
				...Pr.test(e) ? { secret: !0 } : {}
			} }
		};
	}
	lines(e) {
		let t = [], n = [], r = () => {
			let e = Lr(n);
			e.length && t.push({
				type: "paragraph",
				content: e
			}), n = [];
		}, i = Lr(e).length === 1;
		for (let a of e) a.type === "embed" ? i ? (r(), t.push(this.embed(a))) : n.push(this.link(String(a.attrs.uuid), a.attrs.label, String(a.attrs.source))) : a.type === "image" || a.type === "raw" ? (r(), t.push(a)) : n.push(a);
		return r(), t;
	}
	embed(e) {
		let t = String(e.attrs.uuid), n = e.attrs.label, r = this.env.resolve(t);
		return !r || r.kind === "entry" ? {
			type: "paragraph",
			content: [this.link(t, n, String(e.attrs.source))]
		} : {
			type: "card",
			attrs: { data: {
				type: "trpgCard",
				ref: gt(r),
				name: n || this.env.nameOf?.(r) || "",
				view: "full"
			} }
		};
	}
	oneLine(e, t = [], n = 0) {
		let r = [], i = [], a = (e) => {
			e.length && (r.length && r.push({ type: "hardBreak" }), r.push(...e));
		};
		for (let r of this.blocks(e, t, n)) r.type === "paragraph" ? a(r.content ?? []) : r.type === "heading" ? a((r.content ?? []).map((e) => this.mark(e, [...Dr.filter((t) => e.marks?.some((e) => e.type === t)), "bold"]))) : i.push(r);
		return {
			line: r,
			blocks: i
		};
	}
	list(e, t) {
		let n = e.name === "ol" ? "orderedList" : "bulletList", r = Number(this.attrs(e).start), i = [], a = [], o = () => {
			a.length && i.push({
				type: n,
				...n === "orderedList" && !i.length && r > 1 ? { attrs: { start: r } } : {},
				content: a
			}), a = [];
		}, s = (e) => {
			for (let n of e) t >= 5 || !a.length ? a.push(...(n.content ?? []).map((e) => ({
				...e,
				type: "listItem"
			}))) : a.at(-1).content.push(n);
		};
		for (let n of dt(e.inner ?? "")) {
			if (n.kind === "el" && (n.name === "ul" || n.name === "ol" || n.name === "menu")) {
				s(this.list(n, t + 1));
				continue;
			}
			if (n.kind === "raw" && !n.html.replace(/<[^>]*>/g, "").trim()) continue;
			let { line: e, blocks: r } = this.oneLine(n.kind === "el" && n.name === "li" ? n.inner ?? "" : n.html, [], t);
			if (e.length || r.length) {
				(e.length || !r.every((e) => wn.has(e.type))) && a.push({
					type: "listItem",
					content: [e.length ? {
						type: "paragraph",
						content: e
					} : Sn()]
				});
				for (let e of r) wn.has(e.type) ? s([e]) : (o(), i.push(e));
			}
		}
		return o(), i;
	}
	table(e) {
		let t = [], n = [], r = "", i = [], a = -1, o = (e, r) => {
			let o = t[++a] ??= [], s = 0;
			for (let r of dt(e.inner ?? "")) {
				if (r.kind !== "el" || r.name !== "td" && r.name !== "th") continue;
				for (; o[s];) s++;
				let e = this.attrs(r), i = this.oneLine(r.inner ?? ""), c = Math.min(100, Math.max(1, Number(e.colspan) || 1)), l = Math.min(1e3, Math.max(1, Number(e.rowspan) || 1));
				for (let e of i.blocks) if (wn.has(e.type)) {
					let t = Ir(e);
					t.length && i.line.push(...i.line.length ? [{ type: "hardBreak" }] : [], ...t);
				} else n.push(e);
				for (let e = 0; e < l; e++) for (let n = 0; n < c; n++) (t[a + e] ??= [])[s + n] = {
					head: r.name === "th",
					line: e || n ? [] : i.line
				};
				s += c;
			}
			i[a] = r || o.length > 0 && o.every((e) => e?.head);
		}, s = (e, t) => {
			for (let n of dt(e)) n.kind === "el" && (n.name === "caption" ? r = Fr(this.oneLine(n.inner ?? "").line) : n.name === "tr" ? o(n, t) : (n.name === "thead" || n.name === "tbody" || n.name === "tfoot") && s(n.inner ?? "", n.name === "thead"));
		};
		s(e.inner ?? "", !1);
		let c = t.filter((e) => e?.length), l = Math.max(0, ...c.map((e) => e.length));
		if (!l) return r ? [{
			type: "paragraph",
			content: [{
				type: "text",
				text: r
			}]
		}] : n;
		let u = c.map((e, t) => ({
			type: "tableRow",
			content: Array.from({ length: l }, (n, r) => ({
				type: t === 0 && i[0] ? "tableHeader" : "tableCell",
				attrs: { colStyle: null },
				content: [e[r]?.line.length ? {
					type: "paragraph",
					content: e[r].line
				} : Sn()]
			}))
		}));
		return [{
			type: "table",
			attrs: {
				caption: r || null,
				meta: null
			},
			content: u
		}, ...n];
	}
	blocks(e, t = [], n = 0) {
		let r = [], i = "", a = () => {
			i && r.push(...this.lines(this.inline(i, t))), i = "";
		};
		for (let o of dt(e)) {
			let e = o.name ?? "";
			if (o.kind === "raw" && !/^\s*<(?:!--|\/)/.test(o.html)) {
				a(), r.push(...this.blocks(o.html.trimStart().replace(/^<[^>]*>/, ""), t, n));
				continue;
			}
			if (o.kind !== "el" || !Cr.test(e) && !Sr.test(e)) {
				o.kind !== "raw" && (i += o.html);
				continue;
			}
			if (e === "img" && i.trim()) {
				i += o.html;
				continue;
			}
			a();
			let s = o.inner ?? "";
			if (/^h[1-6]$/.test(e)) {
				let { line: n, blocks: i } = this.oneLine(s, t);
				n.length && r.push({
					type: "heading",
					attrs: {
						level: e === "h1" ? 1 : 2,
						depth: null,
						meta: null
					},
					content: n
				}), r.push(...i);
			} else if (e === "p") r.push(.../<(p|div|ul|ol|table|blockquote|section|h[1-6])\b/i.test(s) ? this.blocks(s, t, n) : this.lines(this.inline(s, t)));
			else if (e === "hr") r.push({ type: "horizontalRule" });
			else if (e === "img") r.push(...this.image(o, null));
			else if (e === "ul" || e === "ol" || e === "menu") r.push(...this.list(o, n + 1));
			else if (e === "table") r.push(...this.table(o));
			else if (e === "pre") r.push(...this.lines(this.env.decode(s.replace(/<[^>]*>/g, "")).replace(/^\n|\n$/g, "").split("\n").flatMap((e, n) => [...n ? [{ type: "hardBreak" }] : [], ...this.words(e, t)])));
			else if (e === "dl") for (let e of dt(s)) r.push(...e.name === "dt" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : e.name === "dd" ? this.blocks(e.inner ?? "", t) : []);
			else if (wr.test(e)) r.push(this.raw(o.html));
			else if (e === "blockquote") {
				let e = Un(this.blocks(s, t));
				e.length && r.push({
					type: "quote",
					attrs: {
						kind: "quote",
						meta: null
					},
					content: e
				});
			} else if (e === "figure") r.push(...this.figure(s, t));
			else if (e === "details") for (let e of dt(s)) r.push(...e.name === "summary" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : this.blocks(e.html, t));
			else if (Nr.test(this.attrs(o).class ?? "")) {
				let e = this.blocks(s, t).flatMap((e) => e.type === "secretBlock" ? e.content ?? [] : [e]);
				e.length && r.push({
					type: "secretBlock",
					content: e
				});
			} else r.push(...this.blocks(s, t, n));
		}
		return a(), r;
	}
	figure(e, t) {
		let n = dt(e), r = n.find((e) => e.name === "figcaption"), i = this.blocks(n.filter((e) => e !== r).map((e) => e.html).join(""), t), a = r ? this.inline(r.inner ?? "", t) : [], o = Fr(a);
		return o && i.length === 1 && i[0].type === "image" && a.every((e) => e.type === "text") ? [{
			type: "image",
			attrs: { data: {
				...i[0].attrs.data,
				title: o
			} }
		}] : [...i, ...this.lines(a)];
	}
}, Nr = /(?:^|\s)secret(?:\s|$)/, Pr = /<section\b[^>]*\bclass\s*=\s*["'][^"']*\bsecret\b/i, Fr = (e) => e.map((e) => e.type === "hardBreak" ? " " : e.type === "pill" ? n(String(e.attrs?.raw), e.attrs?.text) : e.text ?? "").join("").trim();
function Ir(e) {
	let t = [];
	for (let n of e.content ?? []) for (let e of n.content ?? []) {
		let n = wn.has(e.type) ? Ir(e) : [{
			type: "text",
			text: "• "
		}, ...e.content ?? []];
		t.push(...t.length ? [{ type: "hardBreak" }] : [], ...n);
	}
	return t;
}
function Lr(e) {
	let t = [], n = !0;
	for (let r of e) {
		if (r.type !== "text") {
			if (r.type === "hardBreak") {
				let e = t.at(-1);
				e?.type === "text" && (e.text = e.text.replace(/ +$/, ""), e.text || t.pop());
			}
			t.push(r), n = r.type === "hardBreak";
			continue;
		}
		let e = n ? r.text.replace(/^ +/, "") : r.text;
		e && (t.push({
			...r,
			text: e
		}), n = e.endsWith(" "));
	}
	for (; t.length;) {
		let e = t.at(-1);
		if (e.type === "hardBreak") {
			t.pop();
			continue;
		}
		if (e.type !== "text") break;
		let n = e.text.replace(/ +$/, "");
		if (n) {
			e.text = n;
			break;
		}
		t.pop();
	}
	for (; t[0]?.type === "hardBreak";) t.shift();
	return t;
}
function Rr(e, t) {
	return or({
		type: "doc",
		content: new Mr(t).blocks(t.tidy ? t.tidy(e) : e)
	});
}
var zr = /* @__PURE__ */ new Map(), Br = 2e4, Vr = (e, t) => {
	let n = e.resolve(t);
	return n ? `${gt(n)} ${e.nameOf?.(n) ?? ""}` : "";
};
function Hr(e, t) {
	let n = zr.get(e);
	if (n && [...n.asked].every(([e, n]) => Vr(t, e) === n)) return zr.delete(e), zr.set(e, n), n.entries;
	let r = /* @__PURE__ */ new Map(), i = Rr(e, {
		...t,
		resolve: (e) => (r.set(e, Vr(t, e)), t.resolve(e))
	});
	return zr.delete(e), zr.set(e, {
		entries: i,
		asked: r
	}), zr.size > Br && zr.delete(zr.keys().next().value), i;
}
var Ur = (e) => {
	let t = dr(e.flags) ? e.flags[m] : null;
	return dr(t) ? t : {};
};
function Wr(e, t) {
	let n = Ur(e);
	if (Array.isArray(n.entries)) return n.entries;
	let r = Gr(e);
	return r === null ? null : Hr(r, t);
}
function Gr(e) {
	if (dr(e.text) && typeof e.text.content == "string" && e.text.content) return e.text.content;
	let t = dr(e.system) && dr(e.system.description) ? e.system.description.value : null;
	return typeof t == "string" && t ? t : dr(e.text) && typeof e.text.content == "string" ? "" : null;
}
var Kr = (e) => !Array.isArray(Ur(e).entries) && !!Gr(e), qr = (e) => !!e && typeof e == "object" && !Array.isArray(e), Jr = /^https?:\/\/[^\s<>"]+$/i;
function Yr(e) {
	let t = e.trim();
	if (!t) return null;
	if (!/^https?:\/\//i.test(t)) {
		if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(t)) t = `https://${t}`;
		else return null;
	}
	let n;
	try {
		n = new URL(t);
	} catch {
		return null;
	}
	if (n.protocol !== "http:" && n.protocol !== "https:") return null;
	let r = n.pathname, i = r.toLowerCase(), a = i.indexOf("/wiki/");
	return a >= 0 ? `${n.origin}${r.slice(0, a + 6)}` : i.endsWith("/wiki") ? `${n.origin}${r}/` : r === "/" || r.endsWith("/") ? `${n.origin}${r}` : `${n.origin}${r.slice(0, r.lastIndexOf("/") + 1)}`;
}
function Xr(e) {
	let t = /* @__PURE__ */ new Set(), n = (e, r) => {
		if (r > 2 || !e) return null;
		if (typeof e == "string") {
			let t = /https?:\/\/[^\s<>"'\])]+\/wiki\/[^\s<>"'\])]*/i.exec(e);
			return t ? Yr(t[0]) : null;
		}
		if (typeof e != "object" || t.has(e)) return null;
		if (t.add(e), Array.isArray(e)) {
			for (let t of e.slice(0, 20)) {
				let e = n(t, r + 1);
				if (e) return e;
			}
			return null;
		}
		for (let t of Object.values(e)) {
			let e = n(t, r + 1);
			if (e) return e;
		}
		return null;
	};
	return n(e, 0);
}
function Zr(e, t) {
	let n = t.trim().replace(/^\/+/, ""), r = n.indexOf("#"), i = r >= 0 ? n.slice(0, r) : n, a = r >= 0 ? n.slice(r + 1).trim() : "", o = i.split("/").map((e) => encodeURIComponent(e.trim().replace(/\s+/g, "_"))).join("/"), s = a ? `#${encodeURIComponent(a.replace(/\s+/g, "_"))}` : "";
	return `${e.endsWith("/") ? e : `${e}/`}${o}${s}`;
}
var Qr = /^(link|article|page|wiki|wiki_?page|link_?page)$/i, $r = (e) => {
	let t = e.trim();
	return !!t && !/^https?:/i.test(t) && !/\\|^\/|\/$|^\d+$|\.(?:png|jpe?g|webp|gif|svg)$/i.test(t);
};
function ei(e, t = /* @__PURE__ */ new Set()) {
	let n = /* @__PURE__ */ new Map(), r = (e, t, r) => {
		n.set(`${e}\n${t}\n${r ?? ""}`, {
			title: e,
			url: t,
			...r === void 0 ? {} : { term: r }
		});
	}, i = (e, t, n) => {
		if (t > 4) return;
		if (Array.isArray(e)) {
			for (let r of e) i(r, t + 1, n);
			return;
		}
		if (!qr(e)) return;
		let a = [
			e.url,
			e.href,
			e.link
		].filter((e) => typeof e == "string"), o = a.find((e) => Jr.test(e.trim())), s = [
			e.title,
			e.label,
			e.name,
			e.text
		].find((e) => typeof e == "string" && !!e.trim());
		o && s ? r(s.trim(), o.trim()) : !o && Qr.test(n) && a[0] && $r(a[0]) && r((s ?? a[0].replace(/_/g, " ")).trim(), "", a[0].trim());
		for (let [n, r] of Object.entries(e)) r && typeof r == "object" && i(r, t + 1, n);
	}, a = typeof e._page == "string" && $r(e._page) ? e._page.trim() : null;
	for (let [n, o] of Object.entries(e)) n.startsWith("_") || t.has(n) || (o && typeof o == "object" ? i(o, 0, n) : typeof o == "string" && Qr.test(n) && (Jr.test(o.trim()) ? r(o.trim(), o.trim()) : $r(o) && r(o.trim().replace(/_/g, " "), "", n === "link" && a ? a : o.trim())));
	return [...n.values()];
}
var ti = /<(?:p|br|a|b|i|u|s|em|strong|ul|ol|li|div|span|h[1-6]|table|tr|td|img|hr|blockquote|font|center|sup|sub)\b[^>]*>/i, ni = (e) => e.replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z]+\d*);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function ri(e) {
	let t = e;
	for (let e = 0; e < 4 && t.includes("{{"); e++) t = t.replace(/\{\{([^{}]*)\}\}/g, (e, t) => {
		let [n, ...r] = t.split("|"), i = r.map((e) => e.replace(/^[^=|[\]]*=/, "").trim()).filter(Boolean);
		return i.length ? i.join(" ") : (n ?? "").trim();
	});
	return t;
}
var ii = /\[((?:[^[\]\n]|\[[^[\]\n]*\])+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi;
function ai(e, t) {
	let n = (e) => t.html ? e : ni(e);
	return e.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (e, r, i) => t.anchor(n((i ?? "").trim() || r.trim().replace(/_/g, " ")), null, r.trim())).replace(ii, (e, r, i) => t.anchor(n(r), i, null)).replace(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/gi, (e, r, i) => t.anchor(n(i), r, null));
}
var oi = (e, t) => e.replace(/(<a\b[\s\S]*?<\/a>|<[^>]*>)|(https?:\/\/[^\s<>"（）【】「」《》、，。；：！？]*[^\s<>"'（）【】「」《》、，。；：！？.,;:!?)\]])/gi, (e, n, r) => n ? e : t.anchor(t.html ? r : ni(r), r, null));
function si(e, t) {
	let n = (e) => oi(ai(e, t).split(/(<a\b[\s\S]*?<\/a>)/i).map((e) => /^<a\b/i.test(e) ? e : ni(e).replace(/'''(.+?)'''/g, "<b>$1</b>").replace(/''(.+?)''/g, "<i>$1</i>").replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<b>$1</b>").replace(/(?<![*\w])\*(?=[^\s*])([^*\n]+?)(?<=[^\s*])\*(?![*\w])/g, "<i>$1</i>")).join(""), t), r = [], i = [], a = [], o = () => {
		i.length && r.push(`<p>${i.join("<br>")}</p>`), a.length && r.push(`<ul>${a.map((e) => `<li>${e}</li>`).join("")}</ul>`), i = [], a = [];
	};
	for (let t of e.replace(/\r\n?/g, "\n").split("\n")) {
		let e = /^\s*[-*•]\s+(.*)$/.exec(t), s = /^\s*(?:(#{1,6})\s+(.*)|(={2,6})\s*(.+?)\s*\3\s*)$/.exec(t);
		t.trim() ? e ? (i.length && o(), a.push(n(e[1]))) : s ? (o(), r.push(`<h3>${n(s[2] ?? s[4])}</h3>`)) : (a.length && o(), i.push(n(t.trim()))) : o();
	}
	return o(), r.join("");
}
var ci = {
	resolve: () => null,
	decode: hr
}, li = "https://link.invalid/";
function ui(e, t = [], n = {}) {
	let r = [], i = (e, t) => {
		let i = e ? n.place?.(e) ?? null : t ? n.term?.(t) ?? null : null, a = e && Jr.test(e) ? e : t && n.wikiBase ? Zr(n.wikiBase, t) : null, o = i ? `trpg:feature/${i.split("/").map(encodeURIComponent).join("/")}` : a ? a.replace(/[{}|]/g, encodeURIComponent) : null;
		return o ? (r.push(o), `${li}${r.length - 1}`) : null;
	}, a = (e, t, n) => {
		let r = i(t, n);
		return r ? `<a href="${r}">${e}</a>` : e;
	}, o = ri(e), s = ti.test(o), c = [], l = [], u = (e) => `\uE000${l.push(e) - 1}\uE000`;
	o = o.replace(/<a\b[\s\S]*?<\/a>|<[^>]*>|\[\[[^\]]*\]\]|\[(?:[^[\]\n]|\[[^[\]\n]*\])+\]\([^)]*\)|\[https?:\/\/[^\]]*\]|https?:\/\/[^\s<>"]+/gi, u);
	for (let e of [...t].sort((e, t) => t.title.length - e.title.length)) {
		let t = o.indexOf(e.title);
		if (t < 0) {
			c.push(e);
			continue;
		}
		let n = e.url ? `[${e.title}](${e.url.replace(/\)/g, "%29").replace(/\(/g, "%28")})` : e.term ? `[[${e.term}|${e.title}]]` : e.title;
		o = o.slice(0, t) + u(n) + o.slice(t + e.title.length);
	}
	for (let e = 0; e < 3 && o.includes(""); e++) o = o.replace(/\uE000(\d+)\uE000/g, (e, t) => l[Number(t)]);
	s && (o = o.replace(/(<a\b[^>]*?\bhref\s*=\s*)("([^"]*)"|'([^']*)')/gi, (e, t, n, r, a) => {
		let o = hr(r ?? a ?? "");
		if (o.startsWith(li)) return e;
		let s = Jr.test(o) ? i(o, null) : null;
		return s ? `${t}"${s}"` : e;
	}));
	let d = {
		html: s,
		anchor: a
	}, f = Rr(s ? oi(ai(o, d), d) : si(o, d), ci), p = (e) => typeof e == "string" ? e.replace(/\{@link ([^|}]*)\|https:\/\/link\.invalid\/(\d+)\}/g, (e, t, n) => fn(t, r[Number(n)]).attrs.raw) : Array.isArray(e) ? e.map(p) : qr(e) ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, e === "to" && typeof t == "string" && t.startsWith(li) ? r[Number(t.slice(21))] : p(t)])) : e, m = p(f);
	if (c.length) {
		let e = c.map((e) => {
			let t = e.url ? n.place?.(e.url) ?? null : e.term ? n.term?.(e.term) ?? null : null, r = e.url ? e.url : e.term && n.wikiBase ? Zr(n.wikiBase, e.term) : "", i = t ? `trpg:feature/${t.split("/").map(encodeURIComponent).join("/")}` : r.replace(/[{}|]/g, encodeURIComponent);
			return {
				type: "listItem",
				content: [{
					type: "paragraph",
					content: [i ? fn(e.title, i) : {
						type: "text",
						text: e.title
					}]
				}]
			};
		});
		m.push(...or({
			type: "doc",
			content: [{
				type: "bulletList",
				content: e
			}]
		}));
	}
	return m;
}
function di(e) {
	return hr(ri(e).replace(/<[^>]*>/g, " ").replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (e, t, n) => n || t).replace(ii, "$1").replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/gi, "$1").replace(/\*\*|'''|''/g, ""));
}
// src/core/map/refs.ts
var fi = (e) => !!e && typeof e == "object" && !Array.isArray(e), pi = (e) => typeof e == "string" ? e : "", mi = {
	scene: ["scene"],
	feature: ["layer", "feature"],
	embedded: [
		"scene",
		"field",
		"id"
	],
	actor: ["actor"],
	item: ["actor", "item"],
	entry: [
		"set",
		"prop",
		"hash"
	],
	ext: ["ext"]
}, hi = {
	scene: "level",
	entry: "part"
};
function gi(e) {
	let t = _i(e);
	return t && t.kind !== "ext" ? yi(t) : null;
}
function _i(e) {
	if (!fi(e) || typeof e.kind != "string") return null;
	let t = mi[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = pi(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	let r = hi[e.kind], i = r ? pi(e[r]) : "";
	return i && (n[r] = i), n;
}
var vi = (e) => pi(e[hi[e.kind] ?? ""]) || null;
function yi(e) {
	let t = hi[e.kind];
	if (!t || !(t in e)) return e;
	let { [t]: n, ...r } = e;
	return r;
}
function bi(e) {
	if (e.kind === "ext") return e.ext;
	let t = vi(e);
	return JSON.stringify([
		e.kind,
		...(mi[e.kind] ?? []).map((t) => e[t]),
		...t ? [t] : []
	]);
}
function xi(e, t) {
	let n = (e) => t.scenes?.get(e) ?? e;
	switch (e.kind) {
		case "scene": return {
			...e,
			scene: n(e.scene)
		};
		case "feature": return {
			...e,
			layer: t.layers?.get(e.layer) ?? e.layer
		};
		case "embedded": return {
			...e,
			scene: n(e.scene)
		};
		default: return e;
	}
}
function Si(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function Ci(e) {
	if (e.startsWith("ext:")) return {
		kind: "ext",
		ext: e
	};
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		return null;
	}
	if (!Array.isArray(t) || typeof t[0] != "string") return null;
	let [n, ...r] = t;
	if (n === "note" && typeof r[0] == "string") return {
		kind: "note",
		note: r[0],
		...typeof r[1] == "string" ? { page: r[1] } : {}
	};
	if (n === "page" && typeof r[0] == "string" && typeof r[1] == "string") return {
		kind: "page",
		note: r[0],
		page: r[1]
	};
	let i = mi[n], a = hi[n], o = i && a && r.length === i.length + 1 ? [...i, a] : i;
	return !o || o.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...o.map((e, t) => [e, r[t]])]);
}
// src/core/map/origin-notes.ts
var wi = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ti(e, t) {
	let n = `${e}\n${t}`, r = (e) => {
		let t = 3735928559 ^ e, r = 1103547991 ^ e;
		for (let e = 0; e < n.length; e++) {
			let i = n.charCodeAt(e);
			t = Math.imul(t ^ i, 2654435761), r = Math.imul(r ^ i, 1597334677);
		}
		return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(r ^ r >>> 13, 3266489909), r = Math.imul(r ^ r >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), 4294967296 * (2097151 & r) + (t >>> 0);
	}, i = "";
	for (let e of [1, 2]) {
		let t = r(e);
		for (let e = 0; e < 8; e++) i += "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"[t % 62], t = Math.floor(t / 62);
	}
	return i;
}
var Ei = /^(description|desc|summary|notes|text|说明|描述|简介|介绍|备注|正文)$/i, Di = 80, Oi = (e) => typeof e == "string" ? e : wi(e) && typeof e.value == "string" ? e.value : "", ki = (e, t) => t.reduce((e, t) => wi(e) ? e[t] : void 0, e), Ai = (e) => (e.length > Di || /\n|<(?:p|br|ul|li|b|i|a)\b|\[\[|'''/.test(e)) && !/^https?:\/\/\S+$/.test(e.trim()) && !/^[[{]\s*["[{]/.test(e.trim()) && /\s|\p{Script=Han}/u.test(e);
function ji(e) {
	let t = /* @__PURE__ */ new Map(), n = (e, r) => {
		for (let [i, a] of Object.entries(e)) {
			if (i.startsWith("_")) continue;
			let e = [...r, i];
			Oi(a) ? t.set(e.join("\n"), e) : wi(a) && e.length < 3 && n(a, e);
		}
	};
	for (let t of e.length > 400 ? e.filter((t, n) => n % Math.ceil(e.length / 400) === 0) : e) n(t, []);
	let r = [], i = [];
	for (let n of t.values()) {
		if (Ei.test(n.at(-1).split(/[._]/).at(-1))) {
			r.push(n);
			continue;
		}
		let t = e.map((e) => Oi(ki(e, n))).filter((e) => e.trim());
		t.filter(Ai).length * 2 > t.length && i.push(n);
	}
	return [...r, ...i];
}
function Mi(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) for (let e of n.layers) {
		let r = t.get(e.scene);
		r ? r.push({
			list: n,
			layer: e.layer
		}) : t.set(e.scene, [{
			list: n,
			layer: e.layer
		}]);
	}
	let n = /* @__PURE__ */ new Map();
	for (let [e, r] of t) {
		let t = null, i = null;
		n.set(e, {
			place: (e) => {
				t ??= r.map(({ list: e, layer: t }) => ({
					layer: t,
					ids: e.rows.map((e) => e.id),
					to: ot(e.rows)
				}));
				for (let n of t) {
					let t = n.to(e);
					if (t !== null) return `${n.layer}/${n.ids[t]}`;
				}
				return null;
			},
			term: (e) => {
				if (!i) {
					i = /* @__PURE__ */ new Map();
					for (let { list: e, layer: t } of r) for (let n of e.rows) for (let e of new Set([n.name, ...tt(n.value)].map((e) => Je(e.replace(/_/g, " "))))) if (e) {
						let r = `${t}/${n.id}`, a = i.get(e);
						i.set(e, a === void 0 || a === r ? r : null);
					}
				}
				return i.get(Je(e.replace(/_/g, " "))) ?? null;
			}
		});
	}
	return n;
}
function Ni(e, t = (e) => ji(e.rows.map((e) => e.value))) {
	let n = [], r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = Mi(e), o = (e, t) => {
		for (let n of e) {
			let e = bi(n), i = r.get(e);
			i ? i.some((e) => e.url === t.url) || i.push(t) : r.set(e, [t]);
		}
	};
	for (let r of e) {
		let e = t(r), s = new Set(e.map((e) => e[0])), c = r.layers[0]?.scene, l = {
			...(c ? a.get(c) : void 0) ?? {},
			...r.wikiBase ? { wikiBase: r.wikiBase } : {}
		};
		for (let t of r.rows) {
			let a = e.map((e) => Oi(ki(t.value, e)).trim()).filter((e) => e && Je(di(e)) !== Je(t.name)), c = [...new Set(a)].join("\n\n");
			c.includes("[[") && i.add(r.source);
			let u = r.layers.map((e) => ({
				kind: "feature",
				layer: e.layer,
				feature: t.id
			})), d = new Set(u.map((e) => `${e.layer}/${e.feature}`)), f = ei(t.value, s), p = [];
			for (let e of f) {
				!e.url && e.term && i.add(r.source);
				let n = e.url ? l.place?.(e.url) ?? null : e.term && Je(e.title) !== Je(t.name) ? l.term?.(e.term) ?? null : null, a = !!n && !d.has(n), s = !!c && !!e.title && c.includes(e.title);
				if (a) {
					p.push(e);
					continue;
				}
				let f = e.url ? e.url : e.term && r.wikiBase ? Zr(r.wikiBase, e.term) : null;
				f && (o(u, {
					url: f,
					title: e.title || e.term || f
				}), s && p.push({
					...e,
					url: f
				}));
			}
			if (!a.length && !p.length) continue;
			let m = Ea(r.item, t.id), h = null;
			n.push({
				id: Ti(r.source, m),
				source: r.source,
				key: m,
				kind: "desc",
				name: t.name,
				holders: u,
				text: [
					t.name,
					di(c),
					...p.map((e) => e.title)
				].join("\n"),
				entries: () => h ??= ui(c, p, l)
			});
		}
	}
	return {
		notes: n,
		urls: r,
		relativeSources: i
	};
}
var Pi = (e) => [...new Set(e.map((e) => e[0]))];
function Fi(e) {
	return e.flatMap((e) => {
		if (!e.places.length) return [];
		let t = Ea(e.item, e.id), n = {
			type: "trpgRow",
			source: e.source,
			item: e.item,
			id: e.id
		}, r = Object.entries(e.values).filter(([e, t]) => !e.startsWith("_") && t !== "" && t != null).map(([, e]) => typeof e == "string" ? di(e) : JSON.stringify(e));
		return [{
			id: Ti(e.source, t),
			source: e.source,
			key: t,
			kind: "row",
			name: e.table,
			holders: e.places.map((e) => ({
				kind: "feature",
				layer: e.layer,
				feature: e.feature
			})),
			text: [e.table, ...r].join("\n"),
			entries: () => [n]
		}];
	});
}
// src/core/map/sources/readers/category-column.ts
var Ii = [
	"category",
	"kategorie",
	"class",
	"klasse",
	"type",
	"typ",
	"kind",
	"cat",
	"group"
], Li = 2, Ri = 40, zi = (e) => {
	let t = new Set(e).size;
	return e.length >= 4 && t <= Ri && e.length / t >= Li;
}, Bi = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u);
function Vi(e, t) {
	if (e.length < 4) return null;
	let n = (n) => {
		if (n === t || n.startsWith("_")) return !1;
		let r = /* @__PURE__ */ new Set();
		for (let t of e) {
			let e = t[n];
			if (typeof e != "string" || !e.trim() || /^(https?:)?\/\//i.test(e) || (r.add(e), r.size > Ri)) return !1;
		}
		return r.size >= 2 && e.length / r.size >= Li;
	}, r = Object.keys(e[0]);
	for (let e of Ii) {
		let t = r.find((t) => t.toLowerCase() === e && n(t));
		if (t) return t;
	}
	for (let e of Ii) {
		let t = r.find((t) => Bi(t).includes(e) && n(t));
		if (t) return t;
	}
	return null;
}
// src/core/map/sources/readers/places.ts
var Hi = .9, Ui = (e, t) => t.reduce((e, t) => L(e) ? e[t] : void 0, e), Wi = (e) => typeof e == "number" ? Number.isFinite(e) ? e : null : typeof e == "string" && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(e) ? Number(e) : null, Gi = (e) => {
	if (!Array.isArray(e) || e.length !== 2) return null;
	let t = Wi(e[0]), n = Wi(e[1]);
	return t === null || n === null ? null : [t, n];
}, Ki = (e) => typeof e == "string" ? e.trim() : "", qi = (e) => typeof e == "string" && e !== "" || typeof e == "number", Ji = (e, t) => e.length > 0 && e.filter(t).length >= Hi * e.length, Yi = [
	"title",
	"name",
	"label",
	"名称",
	"名字",
	"姓名",
	"标题"
];
function Xi(e) {
	for (let t of [
		"id",
		"_id",
		"i",
		"key",
		"uuid"
	]) {
		let n = e.map((e) => e[t]);
		if (n.every(qi) && new Set(n.map(String)).size === n.length) return e.map((e, t) => ({
			id: String(n[t]),
			value: e
		}));
	}
	return e.map((e, t) => ({
		id: `#${t}`,
		value: e
	}));
}
var Zi = (e) => {
	let { fields: t, nested: n } = fe(e.slice(0, 200));
	return t.map((e) => n.get(e) ?? [e]);
};
function Qi(e) {
	return Zi(e).filter((t) => Yi.includes(t.at(-1).toLowerCase()) && Ji(e, (e) => !!Ki(Ui(e, t)))).sort((e, t) => e.length - t.length || Yi.indexOf(e.at(-1).toLowerCase()) - Yi.indexOf(t.at(-1).toLowerCase()))[0] ?? null;
}
function $i(e) {
	let t = Zi(e);
	for (let n of me.filter((e) => e.degrees || e.x === "x")) for (let r of t) {
		if (r.at(-1).toLowerCase() !== n.x) continue;
		let i = t.find((e) => e.at(-1).toLowerCase() === n.y && e.length === r.length && e.slice(0, -1).every((e, t) => e === r[t]));
		if (i && Ji(e, (e) => Wi(Ui(e, r)) !== null && Wi(Ui(e, i)) !== null)) return {
			pair: [r, i],
			degrees: !!n.degrees
		};
	}
	let n = t.find((t) => /pos|coord|loc|point/i.test(t.at(-1)) && Ji(e, (e) => !!Gi(Ui(e, t))));
	return n ? { array: n } : null;
}
var ea = /^[a-z0-9]+([-_][a-z0-9]+)+$/, ta = /^(\s*[[{]|\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4})/, na = /^(?=[^a-z]*[a-z])(?=[^A-Z0-9]*[A-Z0-9])[A-Za-z0-9]{16}$/, ra = (e) => e.length <= 80 && /\p{L}/u.test(e) && !ce.test(e) && !se.test(e) && !ue.test(e) && !ta.test(e) && !na.test(e), ia = (e, t) => Ji(e, (e) => !!Ki(Ui(e, t)));
function aa(e) {
	let t = [], n = (e, r) => {
		if (Array.isArray(e)) {
			let n = e.filter(L);
			n.length && t.push({
				rows: n,
				keys: []
			});
			return;
		}
		if (!L(e) || r > 3 || F(e)) return;
		let i = Object.entries(e);
		i.length > 1 && i.every(([, e]) => L(e)) ? t.push({
			rows: i.map(([, e]) => e),
			keys: i.map(([e]) => e)
		}) : i.length > 1 && i.every(([, e]) => Array.isArray(e)) && t.push({
			rows: [],
			keys: i.map(([e]) => e)
		});
		for (let [, e] of i) n(e, r + 1);
	};
	return n(e, 0), t;
}
function oa(e) {
	return e.filter((e) => !$i(e.rows)).map((e) => /* @__PURE__ */ new Set([...e.keys, ...e.rows.flatMap((e) => [
		"id",
		"_id",
		"key",
		...Yi
	].flatMap((t) => qi(e[t]) ? [String(e[t]).trim()] : []))]));
}
function sa(e, t, n) {
	return Zi(e).flatMap((r, i) => {
		if (r.join(".") === n || Ei.test(r.at(-1))) return [];
		let a = e.map((e) => Ki(Ui(e, r))).filter(Boolean);
		if (a.length < Hi * e.length || a.filter(ra).length < Hi * a.length) return [];
		let o = new Set(a);
		return zi(a) || t.some((e) => a.every((t) => e.has(t))) || a.filter((e) => le.test(e)).length * 2 > a.length ? [] : [{
			path: r,
			order: i,
			slug: a.filter((e) => ea.test(e)).length * 2 > a.length,
			share: o.size / a.length
		}];
	}).sort((e, t) => Number(e.slug) - Number(t.slug) || t.share - e.share || e.order - t.order)[0]?.path ?? null;
}
function ca(e) {
	let t = null;
	return (n, r) => {
		let i = Qi(n);
		if (i) return i;
		if (!$i(n)) return null;
		if (!t) {
			let n = aa(e), r = oa(n), i = n.filter((e) => !Qi(e.rows) && $i(e.rows)).flatMap((e) => e.rows);
			t = {
				others: r,
				shared: i.length > 1 ? sa(i, r) : null,
				enough: i.length > 1
			};
		}
		return t.enough ? t.shared && ia(n, t.shared) ? t.shared : sa(n, t.others, r) : null;
	};
}
function la(e) {
	let t = [], n = ca(e), r = (e) => e.length > 0 && !!$i(e) && !!n(e), i = (e, a) => {
		let o = a.at(-1) ?? "rows", s = a.join(".") || "rows";
		if (Array.isArray(e)) {
			let n = e.filter(L);
			n.length && n.length >= Hi * e.filter((e) => e !== 0 && e !== null).length && t.push({
				key: s,
				name: o,
				rows: Xi(n)
			});
			return;
		}
		if (!L(e) || a.length > 3 || F(e)) return;
		let c = Object.entries(e), l = c.filter(([, e]) => !Array.isArray(e) || e.length);
		if (l.length && l.every(([, e]) => Array.isArray(e) && e.every(L) && r(e))) {
			let e = l.flatMap(([, e]) => e).some((e) => "group" in e) ? "_group" : "group";
			t.push({
				key: s,
				name: o,
				group: e,
				rows: Xi(l.flatMap(([t, n]) => n.map((n) => ({
					...n,
					[e]: t
				}))))
			});
		} else if (a.length && c.length > 1 && c.every(([, e]) => L(e)) && n(c.map(([, e]) => e))) t.push({
			key: s,
			name: o,
			rows: c.map(([e, t]) => ({
				id: e,
				value: t
			}))
		});
		else for (let [e, t] of c) i(t, [...a, e]);
	};
	return i(e, []), t;
}
var ua = (e, t) => {
	let n = e.rows.map((e) => e.value), r = t(n, e.group), i = r && $i(n);
	return r && i ? {
		...e,
		title: r,
		at: i
	} : null;
}, da = (e) => {
	let t = ca(e);
	return L(e) && la(e).some((e) => !!ua(e, t));
}, fa = (e) => la(e).filter((e) => e.rows.length > 1 && Zi(e.rows.map((e) => e.value)).filter((t) => t.length === 1 && Ji(e.rows, (e) => qi(e.value[t[0]]))).length >= 2);
function pa(e, t) {
	if (!t.length) return null;
	let n = (e) => t.every(([t, n]) => t >= 0 && n >= 0 && t <= e.width && n <= e.height), r = (e, t) => {
		if (!L(e) || t > 2) return null;
		let i = Wi(e.width), a = Wi(e.height);
		if (i !== null && a !== null && i > 0 && a > 0 && n({
			width: i,
			height: a
		})) return {
			width: i,
			height: a
		};
		for (let n of Object.values(e)) {
			let e = r(n, t + 1);
			if (e) return e;
		}
		return null;
	};
	return r(e, 0);
}
// src/core/map/sources/registry.ts
var ma = (e, t, n) => String.fromCharCode(...e.slice(t, t + n)), ha = (e, ...t) => t.includes(e.split(".").pop()?.toLowerCase() ?? ""), ga = async (e) => {
	let t = await e.json();
	return t && typeof t == "object" && !Array.isArray(t) ? t : null;
}, _a = (e) => !!e && !!e.asset?.version;
function va(e) {
	let t = Object.keys(e).filter((e) => /\.kml$/i.test(e));
	return t.find((e) => !e.includes("/")) ?? t[0] ?? null;
}
var ya = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i, ba = (e) => xa.find((t) => t.id === e)?.baseAs ?? (e === "gdal" ? "raster" : null), xa = [
	{
		id: "qgis",
		lib: "fast-xml-parser（工程结构）+ GDAL（数据与筛选）",
		version: "5.12.1",
		cacheVersion: 6,
		label: "QGIS 工程",
		relate: "project",
		detect: { test: (e) => ha(e.name, "qgs", "qgz") }
	},
	{
		id: "fvtt-pack",
		lib: "Foundry 模组记录原样（库里的键和值）",
		version: "1",
		cacheVersion: 1,
		label: "FVTT 模组其余资料",
		stableIds: !0
	},
	{
		id: "fvtt",
		stableIds: !0,
		lib: "Foundry 文档原样 JSON（场景 / 日志 / 冒险）",
		version: "1",
		cacheVersion: 7,
		label: "FVTT 场景 / 日志 / 冒险",
		relate: "scenes",
		detect: { test: async (e) => !I(e.name) && !!R(await e.json()) }
	},
	{
		id: "5etools-maps",
		lib: "作者 MapsUtil.getImageData 返回（gendata-maps.json 同格式，原样 JSON）",
		version: "1",
		cacheVersion: 4,
		label: "5etools 地图数据",
		system: "dnd5e",
		relate: "entries",
		detect: { test: async (e) => De(await e.json()) }
	},
	{
		id: "uvtt",
		lib: "atlas-vtt（校验）",
		version: "vendored",
		cacheVersion: 2,
		label: "Universal VTT",
		relate: "document",
		detect: { test: (e) => I(e.name) }
	},
	{
		id: "tiledir",
		lib: "XYZ / TMS 瓦片目录约定（TMS 规范 tilemapresource.xml、TileJSON 3.0.0 scheme）",
		version: "1",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		nameFrom: "folder",
		label: "瓦片目录",
		fixedItems: ["tiles"],
		detect: { test: async (e) => /\.xml$/i.test(e.name) ? !!U(e.name, await e.text()) : /\.json$/i.test(e.name) ? !!U(e.name, "", await e.json()) : !1 }
	},
	{
		id: "umap",
		stableIds: !0,
		lib: "uMap 工程（原样 JSON；图层里是标准 GeoJSON）",
		version: "1",
		cacheVersion: 1,
		baseAs: "tiles",
		label: "uMap 工程",
		relate: "map",
		detect: { test: async (e) => ke(await e.json()) }
	},
	{
		id: "fandom",
		lib: "Fandom 互动地图（Help:Interactive Maps，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		label: "Fandom 互动地图",
		relate: "map",
		fixedItems: ["markers"],
		detect: { test: async (e) => B(await e.json()) }
	},
	{
		id: "kml",
		stableIds: !0,
		lib: "@tmcw/togeojson 7.1.4（要素）+ @xmldom/xmldom 0.9.12 + 原 XML 树",
		version: "7.1.4",
		cacheVersion: 4,
		label: "KML / KMZ",
		frame: "earth",
		fixedItems: ["placemarks"],
		detect: { test: async (e) => {
			if (ha(e.name, "kml")) return /<kml[\s>]/.test(await e.text());
			if (!ha(e.name, "kmz")) return !1;
			let t = await e.zip(), n = t ? va(t) : null;
			return !!t && !!n && /<kml[\s>]/.test(new TextDecoder().decode(t[n].slice(0, 2048)));
		} }
	},
	{
		id: "geojson",
		stableIds: !0,
		lib: "GeoJSON（RFC 7946，原样 JSON）",
		version: "1",
		cacheVersion: 6,
		label: "GeoJSON",
		fixedItems: ["features", "geometry"],
		detect: { test: async (e) => F(await e.json()) }
	},
	{
		id: "places",
		lib: "带名字和坐标的记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 2,
		baseAs: "tiles",
		label: "地点数据",
		relate: "places",
		detect: { test: async (e) => {
			let t = await e.json();
			return L(t) && da(t);
		} }
	},
	{
		id: "topojson",
		lib: "TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）",
		version: "1",
		cacheVersion: 2,
		label: "TopoJSON",
		detect: { test: async (e) => (await ga(e))?.type === "Topology" }
	},
	{
		id: "cityjson",
		lib: "CityJSON（cityjson.org 规范，原样 JSON）",
		version: "1",
		cacheVersion: 2,
		label: "CityJSON",
		detect: { test: async (e) => (await ga(e))?.type === "CityJSON" }
	},
	{
		id: "tileset3d",
		lib: "3D Tiles（OGC 规范，tileset.json 原样）",
		version: "1",
		cacheVersion: 2,
		label: "3D Tiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			let t = await ga(e);
			return _a(t) && !!t?.root;
		} }
	},
	{
		id: "gltf",
		lib: "glTF-Transform",
		version: "4.5.1",
		cacheVersion: 2,
		label: "glTF / GLB",
		fixedItems: ["meshes", "nodes"],
		detect: { test: async (e) => ma(e.head, 0, 4) === "glTF" || ha(e.name, "gltf") && _a(await ga(e)) }
	},
	{
		id: "pmtiles",
		lib: "pmtiles",
		version: "4.5.0",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		label: "PMTiles",
		fixedItems: ["tiles"],
		detect: { test: (e) => ma(e.head, 0, 7) === "PMTiles" }
	},
	{
		id: "flatgeobuf",
		lib: "flatgeobuf",
		version: "4.6.1",
		cacheVersion: 2,
		label: "FlatGeobuf",
		fixedItems: ["features"],
		detect: { test: (e) => e.head[0] === 102 && e.head[1] === 103 && e.head[2] === 98 }
	},
	{
		id: "pdf",
		lib: "pdf.js",
		version: "6.5.438",
		cacheVersion: 2,
		label: "PDF",
		fixedItems: ["pages", "layers"],
		detect: { test: (e) => ma(e.head, 0, 4) === "%PDF" }
	},
	{
		id: "video",
		lib: "浏览器视频元素",
		version: "1",
		cacheVersion: 2,
		baseAs: "video",
		label: "视频",
		fixedItems: ["video"],
		detect: { test: (e) => e.head[0] === 26 && e.head[1] === 69 && e.head[2] === 223 && e.head[3] === 163 || ma(e.head, 4, 4) === "ftyp" }
	},
	{
		id: "image",
		lib: "浏览器图片解码 + GDAL（配准、像素原值）",
		version: "1",
		cacheVersion: 3,
		label: "图片",
		fixedItems: ["image"],
		detect: {
			test: (e) => !!M(e.head),
			gdal: "sidecars"
		}
	},
	{
		id: "mesh",
		lib: "three（STL / OBJ / PLY 读取器）",
		version: "0.187.0",
		cacheVersion: 2,
		label: "网格模型",
		fixedItems: ["meshes"],
		detect: { test: (e) => ma(e.head, 0, 4) === "ply\n" || ma(e.head, 0, 5) === "ply\r\n" || ha(e.name, "stl", "obj") }
	},
	{
		id: "svg",
		stableIds: !0,
		lib: "fast-xml-parser（整份 SVG 文档）",
		version: "5.12.1",
		cacheVersion: 3,
		label: "SVG",
		fixedItems: ["svg"],
		detect: { test: async (e) => ya.test(await e.text()) }
	},
	{
		id: "mbtiles",
		lib: "sql.js",
		version: "1.17.0",
		cacheVersion: 1,
		baseAs: "tiles",
		frame: "earth",
		label: "MBTiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			if (!Ne(e.head)) return !1;
			let t = await e.tables();
			return t.has("tiles") && t.has("metadata");
		} }
	},
	{
		id: "wmts",
		lib: "OpenLayers WMTSCapabilities",
		version: "10.11.0",
		cacheVersion: 1,
		baseAs: "tiles",
		frame: "earth",
		label: "WMTS 服务说明",
		detect: { test: async (e) => Me(await e.text()) }
	},
	{
		id: "tiles",
		lib: "XYZ / TMS 瓦片约定 + TileJSON 3.0.0 服务描述",
		version: "1",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		label: "在线瓦片服务",
		fixedItems: ["tiles"],
		serves: [
			"xyz",
			"tms",
			"tilejson"
		],
		detect: { test: async (e) => {
			let t = await e.json();
			return Ae(t) || je(t).length > 0;
		} }
	},
	{
		id: "records",
		lib: "记录表（原样 JSON）",
		version: "2",
		cacheVersion: 2,
		label: "记录表",
		relate: "rows",
		detect: { test: () => !1 }
	},
	{
		id: "rows",
		lib: "一组组记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 2,
		label: "记录表",
		relate: "rows",
		detect: { test: async (e) => fa(await e.json()).length > 0 }
	},
	{
		id: "table",
		lib: "Papa Parse",
		version: "5.7.1",
		cacheVersion: 1,
		label: "表格",
		fixedItems: ["rows"],
		relate: "tables",
		detect: { test: async (e) => ha(e.name, "csv", "tsv", "psv") && !e.inProject && !e.beside.some((e) => ha(e, "prj", "csvt", "vrt")) && !J(await e.text()) }
	},
	{
		id: "none",
		lib: "（没有读取器）",
		version: "0",
		cacheVersion: 0,
		label: "没有读取器"
	},
	{
		id: "gdal",
		lib: he,
		version: ge,
		cacheVersion: 7,
		label: "GDAL",
		detect: { gdal: "open" }
	}
], Sa = (e) => {
	let t = xa.find((t) => t.id === e);
	if (!t) throw Error(`没有登记的读取器：${e}`);
	return t;
};
async function Ca(e, t) {
	let n = Sa(e.reader), r = new Map(t.map((e) => [e.path, e.hash])), i = (e) => [e, r.get(e) ?? ""], a = e.location?.kind === "service" ? [wa({
		protocol: e.location.protocol,
		options: e.location.options ?? {}
	})] : [], o = JSON.stringify([
		n.id,
		n.version,
		n.cacheVersion,
		i(e.entry),
		[...e.deps].sort().map(i),
		wa(e.open),
		...a
	]), s = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o));
	return [...new Uint8Array(s)].map((e) => e.toString(16).padStart(2, "0")).join("");
}
function wa(e) {
	return Array.isArray(e) ? e.map(wa) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, wa(e[t])])) : e;
}
// src/core/map/sources/records.ts
var Ta = "$deleted", Ea = (e, t) => JSON.stringify([e, t]);
function Da(e) {
	try {
		let t = JSON.parse(e);
		return Array.isArray(t) && typeof t[0] == "string" && typeof t[1] == "string" ? {
			item: t[0],
			id: t[1]
		} : null;
	} catch {
		return null;
	}
}
var Oa = f({
	hash: i().min(1),
	name: i(),
	path: i().min(1),
	size: u(),
	mime: i(),
	asset: i()
}), ka = o("kind", [
	f({ kind: s("asset") }),
	f({
		kind: s("url"),
		url: i().min(1),
		auth: f({ ref: i().min(1) }).optional()
	}),
	f({
		kind: s("service"),
		protocol: i().min(1),
		url: i().min(1),
		auth: f({ ref: i().min(1) }).optional(),
		options: c(i(), p()).optional()
	}),
	f({
		kind: s("library"),
		pack: i().min(1),
		ref: i().min(1)
	})
]), Aa = f({
	id: i().min(1),
	location: ka.optional(),
	reader: i().min(1),
	entry: i().min(1),
	deps: l(i()),
	open: c(i(), p()),
	uses: l(f({
		as: a([
			"base",
			"data",
			"notes",
			"table",
			"pack"
		]),
		scene: i().optional(),
		level: i().optional(),
		view: c(i(), f({})).optional()
	})),
	view: c(i(), f({})),
	name: i(),
	batch: i().min(1),
	files: l(Oa),
	parent: i().optional(),
	edits: c(i(), f({})).optional(),
	notes: c(i(), i().min(1)).optional(),
	lost: c(i(), f({ name: i() })).optional()
}), ja = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Ma(e) {
	let t = ja(e) && Array.isArray(e.sources) ? e.sources : [], n = [], r = [];
	return t.forEach((e, t) => {
		let i = Aa.safeParse(e);
		if (!i.success) {
			r.push(`map.sources.${t}`);
			return;
		}
		let a = i.data, o = new Set(a.files.map((e) => e.path)), s = a.location?.kind === "service" ? [] : [a.entry, ...a.deps].filter((e) => !o.has(e));
		s.length ? r.push(`map.sources.${t}：原件表里没有 ${s.join("、")}`) : n.push(a);
	}), {
		sources: n,
		problems: r
	};
}
function Na(e, t) {
	let n = e.filter((e) => e.batch === t), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let t of e.files) r.has(t.path) || r.set(t.path, t);
	return {
		files: [...r.values()],
		sources: n
	};
}
function Pa(e, t, n, r = {}) {
	let i = /* @__PURE__ */ new Set([e.entry, ...e.deps]), a = t.filter((e) => i.has(e.path));
	if (a.length !== i.size) throw Error(`「${e.entry}」用到的原件不全`);
	let o = e.entry.split("/"), s = Sa(e.reader).nameFrom === "folder" && o.length > 1 ? o[o.length - 2] : o.pop();
	return {
		...e,
		name: r.name ?? s ?? e.entry,
		batch: n,
		files: a,
		...r.parent ? { parent: r.parent } : {}
	};
}
var Fa = (e, t, n, r) => e.filter((e) => e.uses.some((e) => e.scene === t && (!e.level || e.level === n) && (!r || e.as === r))), Ia = "table::", La = (e) => e.as === "table" ? Ia : `${e.as}:${e.scene ?? ""}:${e.level ?? ""}`, Ra = (e, t) => e.uses.find((e) => La(e) === t);
function za(e, t) {
	return !e.view || !Object.values(e.view).some((e) => e.backupOf && t(e.backupOf.source)) ? e : {
		...e,
		view: Object.fromEntries(Object.entries(e.view).map(([e, n]) => [e, n.backupOf && t(n.backupOf.source) ? {
			...n,
			backupOf: {
				...n.backupOf,
				source: t(n.backupOf.source)
			}
		} : n]))
	};
}
function Ba(e, t, n) {
	let r = n ? Ra(e, n)?.view?.[t] : void 0, { refs: i, ...a } = e.view[t] ?? {};
	return {
		...a,
		...r ?? {}
	};
}
var Va = (e) => ja(e) && Array.isArray(e.sources) ? e.sources : [], Ha = (e, t) => ({
	...ja(e) ? e : {},
	sources: t
}), Ua = (e) => ja(e) && typeof e.id == "string" ? e.id : null;
function Wa(e, t) {
	let n = t.filter((e) => !e.uses.length);
	if (n.length) throw Error(`来源没挂到任何地图上、也没进笔记库，不能存：${n.map((e) => e.name).join("、")}`);
	let r = [...Va(e)];
	for (let e of t) {
		let t = r.findIndex((t) => Ua(t) === e.id);
		t >= 0 ? r[t] = e : r.push(e);
	}
	return Ha(e, r);
}
function Ga(e, t, n) {
	let r = !1, i = Va(e).map((e) => Ua(e) === t ? (r = !0, n(e)) : e);
	if (!r) throw Error(`找不到来源：${t}`);
	return Ha(e, i);
}
function Ka(e, t) {
	let n = (e) => new Set(e.flatMap((e) => {
		let t = e;
		return t?.package?.id && Array.isArray(t.uses) && t.uses.some((e) => e.scene) ? [t.package.id] : [];
	})), r = n(t), i = new Set([...n(e)].filter((e) => !r.has(e)));
	return t.filter((e) => {
		let t = e;
		return !(t?.package?.id && i.has(t.package.id) && t.uses?.every((e) => e.as === "pack"));
	});
}
function qa(e, t) {
	let n = [], r = (e) => ja(e) && Array.isArray(e.uses) ? e.uses : [], i = (e) => e.some((e) => e.scene === t) ? e.find((e) => e.as !== "table" && e.scene && e.scene !== t)?.scene : void 0, a = /* @__PURE__ */ new Map();
	for (let t of Va(e)) {
		let e = i(r(t));
		e && ja(t) && !a.has(t.batch) && a.set(t.batch, e);
	}
	for (let o of Va(e)) {
		if (!ja(o) || !Array.isArray(o.uses)) {
			n.push(o);
			continue;
		}
		let e = i(r(o)) ?? a.get(o.batch), s = r(o).flatMap((n) => n.scene === t ? n.as === "table" && e ? [{
			...n,
			scene: e
		}] : [] : [n]);
		o.uses.some((e) => e.scene === t) ? s.length && n.push({
			...o,
			uses: s
		}) : n.push(o);
	}
	return Ha(e, Ka(Va(e), n));
}
function Ja(e, t, n, r) {
	let i = [];
	for (let a of Va(e)) {
		if (!ja(a) || !Array.isArray(a.uses) || r.has(Ua(a) ?? "")) {
			i.push(a);
			continue;
		}
		let e = a.uses.filter((e) => e.as !== "base" || e.scene !== t || e.level !== n);
		e.length === a.uses.length ? i.push(a) : e.length && i.push({
			...a,
			uses: e
		});
	}
	return Ha(e, i);
}
function Ya(e, t, n) {
	let r = ja(e) ? e : {}, i = (e, t) => {
		let r = { ...e[t] ?? {} };
		for (let [e, t] of Object.entries(n)) t === void 0 ? delete r[e] : r[e] = t;
		Object.keys(r).length ? e[t] = r : delete e[t];
	}, a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(e.source, [...a.get(e.source) ?? [], e]);
	for (let [e, t] of a) r = Ga(r, e, (e) => {
		let n = { ...e.view }, r = e.uses.map((e) => ({
			...e,
			view: { ...e.view ?? {} }
		}));
		for (let a of t) {
			if (!a.use) {
				i(n, a.item);
				continue;
			}
			let t = r.find((e) => La(e) === a.use);
			if (!t) throw Error(`来源「${e.name}」没有挂在这张图上`);
			if (n[a.item]) {
				let { refs: e, ...t } = n[a.item];
				if (Object.keys(t).length) for (let e of r) e.view[a.item] = {
					...t,
					...e.view[a.item]
				};
				e ? n[a.item] = { refs: e } : delete n[a.item];
			}
			i(t.view, a.item);
		}
		return {
			...e,
			view: n,
			uses: r.map(({ view: e, ...t }) => Object.keys(e).length ? {
				...t,
				view: e
			} : t)
		};
	});
	return r;
}
var Xa = [
	{
		test: /^access_token$/i,
		by: "OAuth 2.0 访问令牌（RFC 6750 §2.3）"
	},
	{
		test: /^x-amz-(signature|credential|security-token)$/i,
		by: "AWS 签名链接（SigV4）"
	},
	{
		test: /^x-goog-(signature|credential)$/i,
		by: "Google Cloud 签名链接"
	},
	{
		test: /^(sig|se|skoid)$/i,
		by: "Azure 共享访问签名（SAS）"
	},
	{
		test: /^(signature|key-pair-id|policy)$/i,
		by: "CloudFront 签名链接"
	},
	{
		test: /^(api[-_]?key|key|token|auth|password|secret)$/i,
		by: "接口密钥 / 令牌参数"
	}
], Za = /\{(-?[a-z]+)\}/gi, Qa = (e) => new URL(e.replace(Za, (e, t) => `tpl${t.replace("-", "neg")}tpl`)), $a = (e) => e.replace(/tpl(neg)?([a-z]+)tpl/gi, (e, t, n) => `{${t ? "-" : ""}${n}}`);
function eo(e) {
	let t;
	try {
		t = Qa(e);
	} catch {
		return [];
	}
	let n = [];
	for (let e of new Set(t.searchParams.keys())) {
		let t = Xa.find((t) => t.test.test(e));
		t && n.push({
			param: e,
			by: t.by
		});
	}
	let r = new URLSearchParams(t.hash.replace(/^#/, ""));
	for (let e of new Set(r.keys())) {
		let t = Xa.find((t) => t.test.test(e));
		t && !n.some((t) => t.param === e) && n.push({
			param: e,
			by: t.by
		});
	}
	return n;
}
function to(e) {
	try {
		let t = Qa(e);
		return $a(`${t.protocol}//${t.host}${decodeURI(t.pathname)}`) + (t.search || t.hash ? "?…" : "");
	} catch {
		return "（不合法的地址）";
	}
}
function no(e) {
	return e.kind === "asset" ? "本机资产库" : e.kind === "library" ? "资料库" : `${e.kind === "service" ? `在线服务（${e.protocol}）` : "在线文件"}「${to(e.url)}」`;
}
function ro(e) {
	if (e.kind !== "url" && e.kind !== "service") return;
	io(e.url);
	let t = eo(e.url);
	if (t.length) throw Error(`地址「${to(e.url)}」里带了临时授权或密钥（${t.map((e) => `${e.param}：${e.by}`).join("；")}），不能写进存档、书架或地图包；请改用本机凭据`);
}
function io(e) {
	let t;
	try {
		t = Qa(e);
	} catch {
		throw Error("地址不是合法网址");
	}
	if (t.protocol !== "https:" && t.protocol !== "http:") throw Error(`地址「${to(e)}」不是 http / https`);
	if (t.username || t.password) throw Error(`地址「${to(e)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`);
}
var ao = /https?:\/\/[^\s"'<>()\\]+/gi;
function oo(e) {
	if (!/https?:/i.test(e)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.matchAll(ao)) eo(n[0].replace(/&amp;/g, "&")).length && t.add(n[0]);
	return [...t];
}
function so(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		if (typeof e == "string") for (let n of oo(e)) t.add(n);
		else if (Array.isArray(e)) for (let t of e) n(t);
		else if (e && typeof e == "object") for (let t of Object.values(e)) n(t);
	};
	return n(e), [...t];
}
function co(e, t) {
	if (!t.size) return e;
	let n = (e) => {
		if (typeof e == "string") {
			let n = e;
			for (let [e, r] of t) n.includes(e) && (n = n.split(e).join(r));
			return n;
		}
		return Array.isArray(e) ? e.map(n) : e && typeof e == "object" ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, n(t)])) : e;
	};
	return n(e);
}
function lo(e) {
	let t = 0;
	for (; t < e.length && t < 64 && (e[t] === 32 || e[t] === 10 || e[t] === 13 || e[t] === 9 || e[t] === 239 || e[t] === 187 || e[t] === 191);) t++;
	let n = e[t];
	return n !== 123 && n !== 91 && n !== 60 && !(e.length && e.subarray(0, 512).every((e) => e === 9 || e === 10 || e === 13 || e >= 32 && e !== 127)) ? [] : oo(new TextDecoder("utf-8", { fatal: !1 }).decode(e));
}
var uo = (e, t) => {
	let n = e.view[t]?.refs;
	return Array.isArray(n) ? n.filter((e) => ja(e) && typeof e.col == "string" && ja(e.to) && typeof e.to.source == "string" && typeof e.to.item == "string") : [];
};
function fo(e, t, n, r) {
	return Ga(e, t, (e) => {
		let { name: t, ...i } = e.view[n] ?? {}, { [n]: a, ...o } = e.view, s = {
			...i,
			...r === null ? {} : { name: r }
		};
		return {
			...e,
			view: Object.keys(s).length ? {
				...o,
				[n]: s
			} : o
		};
	});
}
function po(e, t) {
	let n = new Set(e.map((e) => e.id));
	return e.map((e) => {
		let r = t.filter((t) => t.source === e.id && n.has(t.to.source));
		if (!r.length) return e;
		let i = { ...e.view };
		for (let e of r) i[e.item] = {
			...i[e.item],
			refs: [...(i[e.item]?.refs ?? []).filter((t) => t.col !== e.col), {
				col: e.col,
				to: e.to
			}]
		};
		return {
			...e,
			view: i
		};
	});
}
function mo(e, t) {
	let n = e.notes;
	if (!n || typeof n != "object") return e;
	let r = Object.fromEntries(Object.entries(n).flatMap(([e, n]) => {
		let r = n === "$deleted" ? n : t(n);
		return r ? [[e, r]] : [];
	})), { notes: i, ...a } = e;
	return Object.keys(r).length ? {
		...a,
		notes: r
	} : a;
}
function ho(e, t) {
	let n = e;
	for (let e of new Set(t.map((e) => e.source))) n = Ga(n, e, (n) => {
		let r = { ...n.notes ?? {} };
		for (let n of t.filter((t) => t.source === e)) n.value === null ? delete r[n.key] : r[n.key] = n.value;
		let { notes: i, ...a } = n;
		return Object.keys(r).length ? {
			...a,
			notes: r
		} : a;
	});
	return n;
}
function go(e, t, n, r, i) {
	return Ga(e, t, (e) => {
		let t = [...uo(e, n).filter((e) => e.col !== r), ...i ? [{
			col: r,
			to: i
		}] : []], { refs: a, ...o } = e.view[n] ?? {}, { [n]: s, ...c } = e.view, l = {
			...o,
			...t.length ? { refs: t } : {}
		};
		return {
			...e,
			view: Object.keys(l).length ? {
				...c,
				[n]: l
			} : c
		};
	});
}
// src/core/map/content/drawing.ts
var _o = /* @__PURE__ */ new Set([
	"image/png",
	"image/jpeg",
	"image/gif",
	"image/webp",
	"image/svg+xml"
]), vo = [
	{
		id: "level-image",
		label: "楼层底图图片（浏览器显示）",
		what: "picture",
		levelBackground: !0,
		draws: (e) => _o.has(e.kind)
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
function yo(e, t = null) {
	return vo.find((n) => n.what === e.what && n.draws(e, t)) ?? null;
}
// src/core/map/content/skip-reasons.ts
var bo = [
	{
		test: /\.uvtt2z$/i,
		reason: "UVTT 第 2 版暂不支持（原样不动）"
	},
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
function xo(e) {
	return bo.find((t) => t.test.test(e))?.reason ?? "不认识的格式，不是地图资料";
}
// src/core/map/content/home.ts
var So = /* @__PURE__ */ r({
	declaredGeometry: () => Co,
	georefFromGdal: () => ko,
	homeOf: () => Eo,
	imagesOf: () => Ao,
	locatedOf: () => wo,
	sourceCan: () => Do,
	svgSize: () => Oo
});
function Co(e) {
	return Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields.length > 0 : e.kind !== "attributes" && null;
}
var wo = (e) => e.detail.placed === !0 || Co(e), To = {
	structure: "tree",
	picture: "canvas",
	article: "note",
	foreign: "outside"
};
function Eo(e, t = wo(e)) {
	return e.count === 0 ? null : e.what === "thing" ? t === !1 ? "table" : "feature" : To[e.what];
}
function Do(e, t) {
	let n = Sa(t.reader);
	if (!n.detect && !n.serves) return { none: {
		as: "skipped",
		reason: xo(t.entry)
	} };
	let r = e.states.find((e) => e.id === t.id), i = e.loaded[t.id];
	if (!r?.read.ok || !i) return { none: {
		as: "failed",
		reason: r?.read.ok === !1 ? r.read.reason : "没有读出内容"
	} };
	let a = i.items, o = (e = "和地图无关，或者现在还画不了（现在只支持二维）") => ({ none: {
		as: "outside",
		reason: e
	} });
	if (n.relate === "document") return { scene: !0 };
	if (n.relate === "scenes") {
		let n = !!e.vtt[t.id]?.scenes.length, r = a.some((e) => e.what === "article");
		return n || r ? {
			...n ? { scene: !0 } : {},
			...r ? { article: !0 } : {}
		} : o();
	}
	let s = a.some((e) => e.what === "thing" || e.what === "structure") ? { data: !0 } : {};
	if (n.relate === "tables" || n.relate === "rows") return a.some((e) => e.count) ? {
		...s,
		table: !0,
		records: !0
	} : o("里面没有能用的列表");
	let c = n.relate === "places" ? { table: !0 } : {};
	if (n.baseAs && a.some((e) => e.what === "picture")) return {
		base: n.baseAs,
		...s,
		...c,
		...n.baseAs === "video" ? { media: !0 } : {}
	};
	let l = a.filter((e) => e.what === "picture"), u = l.find((e) => e.kind === "raster" && yo(e));
	if (u) {
		let e = u.detail;
		if (e.size?.[0] && e.size[1]) return {
			base: "raster",
			...s,
			...ko(e.geoTransform, e.coordinateSystem?.wkt) || t.deps.length ? {} : { media: !0 }
		};
	}
	let d = l.find((e) => yo(e)?.levelBackground);
	if (d) {
		let e = d.detail, n = d.kind === "image/svg+xml" ? Oo(e.attrs) : null, r = e.width ?? n?.width ?? e.gdal?.size?.[0], i = e.height ?? n?.height ?? e.gdal?.size?.[1];
		if (!r || !i) return {
			media: !0,
			...o("读不出这张图的尺寸")
		};
		let a = t.files.find((e) => e.path === t.entry), c = ko(e.gdal?.geoTransform, e.gdal?.coordinateSystem?.wkt);
		return {
			...s,
			image: {
				kind: "image",
				name: t.name,
				width: r,
				height: i,
				src: a.asset,
				bytes: a.size,
				type: a.mime,
				...c ? { georef: c } : {}
			},
			...c || t.deps.length ? {} : { media: !0 }
		};
	}
	return s.data ? {
		...s,
		...c
	} : {
		...a.every((e) => e.what === "picture" || e.what === "foreign") ? { media: !0 } : {},
		...o()
	};
}
function Oo(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => {
		let t = typeof e == "string" ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(e) : null, n = t ? Number(t[1]) : typeof e == "number" ? e : NaN;
		return Number.isFinite(n) && n > 0 ? n : void 0;
	}, r = typeof t.viewBox == "string" ? t.viewBox.trim().split(/[\s,]+/).map(Number) : [], i = r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0, a = n(t.width) ?? (i ? r[2] : void 0), o = n(t.height) ?? (i ? r[3] : void 0);
	return a && o ? {
		width: a,
		height: o
	} : null;
}
function ko(e, t) {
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
function Ao(e) {
	return e.docs.filter((e) => !e.parent).flatMap((t) => {
		let n = Do(e, t).image;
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
export { gi as $, Je as $t, Ba as A, g as An, Lt as At, ba as B, Dt as Bt, so as C, re as Cn, dn as Ct, ho as D, x as Dn, Mt as Dt, Ya as E, ee as En, It as Et, co as F, Z as Ft, pa as G, gt as Gt, Sa as H, Ct as Ht, La as I, ht as It, Pi as J, ot as Jt, Vi as K, tt as Kt, Ra as L, X as Lt, to as M, Bt as Mt, Pa as N, yt as Nt, fo as O, _ as On, Nt as Ot, Fa as P, bt as Pt, Ci as Q, Ye as Qt, po as R, _t as Rt, za as S, N as Sn, fn as St, eo as T, j as Tn, Rt as Tt, la as U, At as Ut, Ca as V, vt as Vt, Wi as W, mt as Wt, Ti as X, $e as Xt, ji as Y, et as Yt, Fi as Z, Ze as Zt, Ga as _, ve as _n, wn as _t, Ao as a, G as an, yi as at, uo as b, de as bn, Un as bt, Ta as c, He as cn, Yr as ct, io as d, R as dn, hr as dt, Xe as en, _i as et, ro as f, xe as fn, Rr as ft, Da as g, _e as gn, gr as gt, mo as h, Ce as hn, br as ht, So as i, U as in, vi as it, no as j, Pt as jt, go as k, h as kn, zt as kt, Ia as l, Ve as ln, ui as lt, Ea as m, I as mn, Wr as mt, ko as n, q as nn, xi as nt, Do as o, We as on, Xr as ot, qa as p, L as pn, Kr as pt, Ni as q, ct as qt, Eo as r, K as rn, Si as rt, yo as s, Ue as sn, ei as st, Co as t, Ke as tn, bi as tt, Na as u, Te as un, xr as ut, Wa as v, P as vn, or as vt, lo as w, M as wn, ur as wt, Ja as x, pe as xn, on as xt, Ma as y, fe as yn, ar as yt, xa as z, Y as zt };
