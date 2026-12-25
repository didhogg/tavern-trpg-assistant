import { n as e, t } from "./rolldown-runtime-QGRDbDUS.js";
// src/core/errors.ts
var n = class extends Error {
	code;
	details;
	constructor(e, t, n) {
		super(t), this.name = "TrpgError", this.code = e, this.details = n;
	}
};
function r(e) {
	return e?.name === "QuotaExceededError";
}
var i = "存储空间不足：可以清空最近删除的存档", a = {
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
}, o = 1048576, s = [
	{
		id: "image",
		label: "图片",
		foundry: ["IMAGE"],
		preview: "image",
		autoPreviewLimit: 12 * o
	},
	{
		id: "animated",
		label: "动图",
		foundry: [],
		preview: "image",
		autoPreviewLimit: 6 * o
	},
	{
		id: "video",
		label: "视频",
		foundry: ["VIDEO"],
		preview: "video",
		autoPreviewLimit: 24 * o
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
		autoPreviewLimit: 1 * o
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
], c = (e) => s.find((t) => t.id === e) ?? s[s.length - 1];
function l(e) {
	let t = e.toLowerCase().replace(/^\./, "");
	for (let e of s) for (let n of e.foundry) {
		let r = a[n][t];
		if (r) return {
			format: e.id,
			mime: r
		};
	}
	return null;
}
function u(e) {
	let t = e.toLowerCase(), n = [];
	for (let e of Object.keys(a)) for (let [r, i] of Object.entries(a[e])) i === t && !n.includes(r) && n.push(r);
	return n.length ? n.includes("jpg") ? "jpg" : n.find((e) => e !== "m4v" && e !== "mid") ?? n[0] : null;
}
// src/core/assets/registry/sniff.ts
var d = (e, t, n) => String.fromCharCode(...e.subarray(t, Math.min(n, e.length))), f = (e, t) => e[t] ?? -1, p = [
	{
		mime: "image/png",
		test: (e) => f(e, 0) === 137 && d(e, 1, 4) === "PNG",
		format: (e) => h(e, "acTL") ? "animated" : "image"
	},
	{
		mime: "image/jpeg",
		test: (e) => f(e, 0) === 255 && f(e, 1) === 216 && f(e, 2) === 255
	},
	{
		mime: "image/gif",
		test: (e) => /^GIF8[79]a$/.test(d(e, 0, 6)),
		format: (e) => g(e) > 1 ? "animated" : "image"
	},
	{
		mime: "image/webp",
		test: (e) => d(e, 0, 4) === "RIFF" && d(e, 8, 12) === "WEBP",
		format: (e) => d(e, 12, 16) === "VP8X" && f(e, 20) & 2 ? "animated" : "image"
	},
	{
		mime: "image/avif",
		test: (e) => d(e, 4, 8) === "ftyp" && /^avi[fs]/.test(d(e, 8, 12))
	},
	{
		mime: "image/bmp",
		test: (e) => d(e, 0, 2) === "BM" && e.length > 14
	},
	{
		mime: "image/tiff",
		test: (e) => ["II*\0", "MM\0*"].includes(d(e, 0, 4))
	},
	{
		mime: "video/mp4",
		test: (e) => d(e, 4, 8) === "ftyp" && !/^avi[fs]/.test(d(e, 8, 12))
	},
	{
		mime: "video/webm",
		test: (e) => f(e, 0) === 26 && f(e, 1) === 69 && f(e, 2) === 223 && f(e, 3) === 163
	},
	{
		mime: "audio/ogg",
		test: (e) => d(e, 0, 4) === "OggS"
	},
	{
		mime: "audio/flac",
		test: (e) => d(e, 0, 4) === "fLaC"
	},
	{
		mime: "audio/wav",
		test: (e) => d(e, 0, 4) === "RIFF" && d(e, 8, 12) === "WAVE"
	},
	{
		mime: "audio/mpeg",
		test: (e) => d(e, 0, 3) === "ID3" || f(e, 0) === 255 && (f(e, 1) & 224) == 224
	},
	{
		mime: "application/pdf",
		test: (e) => d(e, 0, 5) === "%PDF-"
	},
	{
		mime: "model/gltf-binary",
		test: (e) => d(e, 0, 4) === "glTF"
	}
], m = (e) => e.startsWith("image/") ? "image" : e.startsWith("video/") ? "video" : e.startsWith("audio/") ? "audio" : e === "application/pdf" ? "document" : e.startsWith("model/") ? "model3d" : "unknown";
function h(e, t) {
	for (let n = 8; n + 8 <= e.length;) {
		let r = (f(e, n) << 24 | f(e, n + 1) << 16 | f(e, n + 2) << 8 | f(e, n + 3)) >>> 0, i = d(e, n + 4, n + 8);
		if (i === t) return !0;
		if (i === "IDAT" || i === "IEND") return !1;
		n += 12 + r;
	}
	return !1;
}
function g(e) {
	let t = 0;
	for (let n = 13; n + 1 < e.length; n++) if (e[n] === 33 && e[n + 1] === 249 && (t++, t > 1)) return t;
	return t;
}
var _ = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i, v = (e) => new TextDecoder("utf-8", { fatal: !1 }).decode(e.subarray(0, Math.min(e.length, 262144)));
function y(e) {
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
function b(e, t = {}) {
	let n = /\.([a-z0-9]+)$/i.exec(t.name ?? "")?.[1]?.toLowerCase(), r = n ? l(n) : null, i = p.find((t) => t.test(e)), a, o, s = "content";
	if (i) a = i.mime, t.mime?.startsWith("audio/") && (a === "video/webm" || a === "audio/ogg") && (a = t.mime), o = i.format ? i.format(e) : m(a);
	else if (_.test(v(e))) a = "image/svg+xml", o = "image";
	else if (r) a = r.mime, o = r.format, s = "extension";
	else return {
		format: "unknown",
		mime: t.mime || "application/octet-stream",
		ext: n ?? "bin",
		trusted: "none",
		mismatch: !1
	};
	let c = u(a) ?? n ?? "bin", d = r?.mime;
	return {
		format: o,
		mime: a,
		ext: c,
		trusted: s,
		mismatch: s === "content" && !!d && d !== a && (d !== "video/webm" || a !== "audio/webm"),
		...a === "image/svg+xml" ? { monochrome: y(v(e)) } : {}
	};
}
var x = [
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
function S(e) {
	return x.find((t) => t.test(e))?.mime;
}
function C(e, t) {
	let r = S(t);
	if (r) {
		if (t.length > 10485760) throw new n("E_BAD_CONTENT", `文件内容损坏：图片「${e}」过大`);
		return r;
	}
	let i = b(t);
	if (i.trusted !== "content") throw new n("E_BAD_CONTENT", `文件内容损坏：图片「${e}」不合法`);
	if (t.length > 67108864) throw new n("E_BAD_CONTENT", `文件内容损坏：素材「${e}」过大`);
	return i.mime;
}
function w(e) {
	let t = b(e);
	return t.trusted === "content" ? t.mime : "application/octet-stream";
}
(/* @__PURE__ */ t(((e, t, n) => {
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
			}, (typeof window > "u" ? "undefined" : n(window)) === "object" ? window.encodeURIComponent(window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf("/")) + "/") : typeof process > "u" && typeof location < "u" && encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf("/")) + "/"), C = "gdal3WebAssembly.data", typeof m.locateFilePackage != "function" || m.locateFile || (m.locateFile = m.locateFilePackage, ae("warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)")), C = m.locateFile ? m.locateFile(C, "") : C, O = r.remote_package_size, l = null, (u = m.getPreloadedPackage ? m.getPreloadedPackage(C, O) : null) || (i = C, a = O, o = function(e) {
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
			var v, y, b, x, S, C = Object.assign({}, m), w = "./this.program", T = function(e, t) {
				throw t;
			}, E = (typeof window > "u" ? "undefined" : n(window)) == "object", ee = typeof importScripts == "function", D = (typeof process > "u" ? "undefined" : n(process)) == "object" && n(process.versions) == "object" && typeof process.versions.node == "string", O = "";
			D ? (v = f, y = h, O = ee ? y.dirname(O) + "/" : __dirname + "/", b = function(e, t) {
				return e = ye(e) ? new URL(e) : y.normalize(e), v.readFileSync(e, t ? void 0 : "utf8");
			}, x = function(e) {
				return e = b(e, !0), e = e.buffer ? e : new Uint8Array(e);
			}, S = function(e, t, n) {
				var r = !(3 < arguments.length && arguments[3] !== void 0) || arguments[3];
				e = ye(e) ? new URL(e) : y.normalize(e), v.readFile(e, r ? void 0 : "utf8", function(e, i) {
					e ? n(e) : t(r ? i.buffer : i);
				});
			}, !m.thisProgram && 1 < process.argv.length && (w = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), T = function(e, t) {
				throw process.exitCode = e, t;
			}, m.inspect = function() {
				return "[Emscripten Module object]";
			}) : (E || ee) && (ee ? O = self.location.href : typeof document < "u" && document.currentScript && (O = document.currentScript.src), O = (O = d || O).indexOf("blob:") === 0 ? "" : O.substr(0, O.replace(/[?#].*/, "").lastIndexOf("/") + 1), b = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.send(null), t.responseText;
			}, ee && (x = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.responseType = "arraybuffer", t.send(null), new Uint8Array(t.response);
			}), S = function(e, t, n) {
				var r = new XMLHttpRequest();
				r.open("GET", e, !0), r.responseType = "arraybuffer", r.onload = function() {
					r.status == 200 || r.status == 0 && r.response ? t(r.response) : n();
				}, r.onerror = n, r.send(null);
			});
			var k, A, j, M, te, N, P, ne, re, ie = m.print || console.log.bind(console), ae = m.printErr || console.error.bind(console), oe = (Object.assign(m, C), m.arguments && m.arguments, m.thisProgram && (w = m.thisProgram), m.quit && (T = m.quit), m.wasmBinary && (k = m.wasmBinary), (typeof WebAssembly > "u" ? "undefined" : n(WebAssembly)) != "object" && ge("no native wasm support detected"), !1);
			function se(e, t) {
				e || ge(t);
			}
			function ce() {
				var e = A.buffer;
				m.HEAP8 = j = new Int8Array(e), m.HEAP16 = te = new Int16Array(e), m.HEAPU8 = M = new Uint8Array(e), m.HEAPU16 = new Uint16Array(e), m.HEAP32 = N = new Int32Array(e), m.HEAPU32 = P = new Uint32Array(e), m.HEAPF32 = ne = new Float32Array(e), m.HEAPF64 = re = new Float64Array(e);
			}
			var le = [], ue = [], de = [];
			function fe() {
				if (m.preRun) for (typeof m.preRun == "function" && (m.preRun = [m.preRun]); m.preRun.length;) e = m.preRun.shift(), le.unshift(e);
				var e;
				Ce(le);
			}
			function pe() {
				if (m.postRun) for (typeof m.postRun == "function" && (m.postRun = [m.postRun]); m.postRun.length;) e = m.postRun.shift(), de.unshift(e);
				var e;
				Ce(de);
			}
			var F = 0, me = null;
			function I(e) {
				var t;
				F++, (t = m.monitorRunDependencies) != null && t.call(m, F);
			}
			function he(e) {
				var t;
				F--, (t = m.monitorRunDependencies) != null && t.call(m, F), F == 0 && me && (t = me, me = null, t());
			}
			function ge(e) {
				(n = m.onAbort) != null && n.call(m, e), ae(e = "Aborted(" + e + ")"), oe = !0, e += ". Build with -sASSERTIONS for more info.";
				var n = new WebAssembly.RuntimeError(e);
				throw t(n), n;
			}
			var _e, L, R, ve = function(e) {
				return e.startsWith("data:application/octet-stream;base64,");
			}, ye = function(e) {
				return e.startsWith("file://");
			};
			function be(e) {
				if (e == _e && k) return new Uint8Array(k);
				if (x) return x(e);
				throw "both async and sync fetching of the wasm failed";
			}
			function xe(e, t, n) {
				return function(e) {
					if (!k && (E || ee)) {
						if (typeof fetch == "function" && !ye(e)) return fetch(e, { credentials: "same-origin" }).then(function(t) {
							if (t.ok) return t.arrayBuffer();
							throw "failed to load wasm binary file at '" + e + "'";
						}).catch(function() {
							return be(e);
						});
						if (S) return new Promise(function(t, n) {
							S(e, function(e) {
								return t(new Uint8Array(e));
							}, n);
						});
					}
					return Promise.resolve().then(function() {
						return be(e);
					});
				}(e).then(function(e) {
					return WebAssembly.instantiate(e, t);
				}).then(function(e) {
					return e;
				}).then(n, function(e) {
					ae(`failed to asynchronously prepare wasm: ${e}`), ge(e);
				});
			}
			function Se(e) {
				this.name = "ExitStatus", this.message = `Program terminated with exit(${e})`, this.status = e;
			}
			function Ce(e) {
				for (; 0 < e.length;) e.shift()(m);
			}
			ve(_e = "gdal3WebAssembly.wasm") || (rt = _e, _e = m.locateFile ? m.locateFile(rt, O) : O + rt);
			var we = m.noExitRuntime || !0;
			function Te(e, t, n) {
				for (var r = t + n, i = t; e[i] && !(r <= i);) ++i;
				if (16 < i - t && e.buffer && De) return De.decode(e.subarray(t, i));
				for (var a = ""; t < i;) {
					var o, s, c = e[t++];
					128 & c ? (s = 63 & e[t++], (224 & c) == 192 ? a += String.fromCharCode((31 & c) << 6 | s) : (o = 63 & e[t++], (c = (240 & c) == 224 ? (15 & c) << 12 | s << 6 | o : (7 & c) << 18 | s << 12 | o << 6 | 63 & e[t++]) < 65536 ? a += String.fromCharCode(c) : (s = c - 65536, a += String.fromCharCode(55296 | s >> 10, 56320 | 1023 & s)))) : a += String.fromCharCode(c);
				}
				return a;
			}
			function z(e, t) {
				return e ? Te(M, e, t) : "";
			}
			function B(e) {
				var t = Oe[e];
				return t || (e >= Oe.length && (Oe.length = e + 1), Oe[e] = t = Ee.get(e)), t;
			}
			var Ee, De = typeof TextDecoder < "u" ? new TextDecoder("utf8") : void 0, Oe = [], V = [], ke = 0, Ae = 0;
			function je(e) {
				this.excPtr = e, this.ptr = e - 24, this.set_type = function(e) {
					P[this.ptr + 4 >> 2] = e;
				}, this.get_type = function() {
					return P[this.ptr + 4 >> 2];
				}, this.set_destructor = function(e) {
					P[this.ptr + 8 >> 2] = e;
				}, this.get_destructor = function() {
					return P[this.ptr + 8 >> 2];
				}, this.set_caught = function(e) {
					j[this.ptr + 12 | 0] = e = +!!e;
				}, this.get_caught = function() {
					return j[this.ptr + 12 | 0] != 0;
				}, this.set_rethrown = function(e) {
					j[this.ptr + 13 | 0] = e = +!!e;
				}, this.get_rethrown = function() {
					return j[this.ptr + 13 | 0] != 0;
				}, this.init = function(e, t) {
					this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(t);
				}, this.set_adjusted_ptr = function(e) {
					P[this.ptr + 16 >> 2] = e;
				}, this.get_adjusted_ptr = function() {
					return P[this.ptr + 16 >> 2];
				}, this.get_exception_ptr = function() {
					var e;
					return Pt(this.get_type()) ? P[this.excPtr >> 2] : (e = this.get_adjusted_ptr()) === 0 ? this.excPtr : e;
				};
			}
			function Me(e) {
				var t = Ae;
				if (!t) return kt(0), 0;
				var n = new je(t), r = (n.set_adjusted_ptr(t), n.get_type());
				if (r) {
					for (var i in e) {
						if (i = e[i], i === 0 || i === r) break;
						var a = n.ptr + 16;
						if (Nt(i, r, a)) return kt(i), t;
					}
					kt(r);
				} else kt(0);
				return t;
			}
			var H = {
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
					var t = H.isAbs(e), n = e.substr(-1) === "/";
					return (e = (e = H.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || t ? e : ".") && n && (e += "/"), (t ? "/" : "") + e;
				},
				dirname: function(e) {
					var e = H.splitPath(e), t = e[0], e = e[1];
					return t || e ? t + (e &&= e.substr(0, e.length - 1)) : ".";
				},
				basename: function(e) {
					var t;
					return e === "/" ? "/" : (t = (e = (e = H.normalize(e)).replace(/\/$/, "")).lastIndexOf("/")) === -1 ? e : e.substr(t + 1);
				},
				join: function() {
					var e = Array.prototype.slice.call(arguments);
					return H.normalize(e.join("/"));
				},
				join2: function(e, t) {
					return H.normalize(e + "/" + t);
				}
			}, Ne = function() {
				if ((typeof crypto > "u" ? "undefined" : n(crypto)) == "object" && typeof crypto.getRandomValues == "function") return function(e) {
					return crypto.getRandomValues(e);
				};
				if (D) try {
					var e, t = g;
					return t.randomFillSync ? function(e) {
						return t.randomFillSync(e);
					} : (e = t.randomBytes, function(t) {
						return t.set(e(t.byteLength)), t;
					});
				} catch {}
				ge("initRandomDevice");
			}, Pe = function(e) {
				return (Pe = Ne())(e);
			}, Fe = {
				resolve: function() {
					for (var e = "", t = !1, n = arguments.length - 1; -1 <= n && !t; n--) {
						var r = 0 <= n ? arguments[n] : q.cwd();
						if (typeof r != "string") throw TypeError("Arguments to path.resolve must be strings");
						if (!r) return "";
						e = r + "/" + e, t = H.isAbs(r);
					}
					return (t ? "/" : "") + (e = H.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || ".";
				},
				relative: function(e, t) {
					function n(e) {
						for (var t = 0; t < e.length && e[t] === ""; t++);
						for (var n = e.length - 1; 0 <= n && e[n] === ""; n--);
						return n < t ? [] : e.slice(t, n - t + 1);
					}
					e = Fe.resolve(e).substr(1), t = Fe.resolve(t).substr(1);
					for (var r = n(e.split("/")), i = n(t.split("/")), a = Math.min(r.length, i.length), o = a, s = 0; s < a; s++) if (r[s] !== i[s]) {
						o = s;
						break;
					}
					for (var c = [], s = o; s < r.length; s++) c.push("..");
					return (c = c.concat(i.slice(o))).join("/");
				}
			}, Ie = [], Le = function(e) {
				for (var t = 0, n = 0; n < e.length; ++n) {
					var r = e.charCodeAt(n);
					r <= 127 ? t++ : r <= 2047 ? t += 2 : 55296 <= r && r <= 57343 ? (t += 4, ++n) : t += 3;
				}
				return t;
			}, Re = function(e, t, n, r) {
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
			function ze(e, t, n) {
				return n = 0 < n ? n : Le(e) + 1, n = Array(n), e = Re(e, n, 0, n.length), t && (n.length = e), n;
			}
			function Be(e) {
				n = e, t = 65536, e = Math.ceil(n / t) * t;
				var t, n = Ot(65536, e);
				return n ? (t = n, n = e, M.fill(0, t, t + n), t) : 0;
			}
			function Ve(e, t) {
				var n = 0;
				return e && (n |= 365), t && (n |= 146), n;
			}
			var He = {
				ttys: [],
				init: function() {},
				shutdown: function() {},
				register: function(e, t) {
					He.ttys[e] = {
						input: [],
						output: [],
						ops: t
					}, q.registerDevice(e, He.stream_ops);
				},
				stream_ops: {
					open: function(e) {
						var t = He.ttys[e.node.rdev];
						if (!t) throw new q.ErrnoError(43);
						e.tty = t, e.seekable = !1;
					},
					close: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					fsync: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					read: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.get_char) throw new q.ErrnoError(60);
						for (var a, o = 0, s = 0; s < r; s++) {
							try {
								a = e.tty.ops.get_char(e.tty);
							} catch {
								throw new q.ErrnoError(29);
							}
							if (a === void 0 && o === 0) throw new q.ErrnoError(6);
							if (a == null) break;
							o++, t[n + s] = a;
						}
						return o && (e.node.timestamp = Date.now()), o;
					},
					write: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.put_char) throw new q.ErrnoError(60);
						try {
							for (var a = 0; a < r; a++) e.tty.ops.put_char(e.tty, t[n + a]);
						} catch {
							throw new q.ErrnoError(29);
						}
						return r && (e.node.timestamp = Date.now()), a;
					}
				},
				default_tty_ops: {
					get_char: function(e) {
						if (!Ie.length) {
							var t = null;
							if (D) {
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
							Ie = ze(t, !0);
						}
						return Ie.shift();
					},
					put_char: function(e, t) {
						t === null || t === 10 ? (ie(Te(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (ie(Te(e.output, 0)), e.output = []);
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
						t === null || t === 10 ? (ae(Te(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (ae(Te(e.output, 0)), e.output = []);
					}
				}
			}, U = {
				ops_table: null,
				mount: function(e) {
					return U.createNode(null, "/", 16895, 0);
				},
				createNode: function(e, t, n, r) {
					if (q.isBlkdev(n) || q.isFIFO(n)) throw new q.ErrnoError(63);
					return U.ops_table ||= {
						dir: {
							node: {
								getattr: U.node_ops.getattr,
								setattr: U.node_ops.setattr,
								lookup: U.node_ops.lookup,
								mknod: U.node_ops.mknod,
								rename: U.node_ops.rename,
								unlink: U.node_ops.unlink,
								rmdir: U.node_ops.rmdir,
								readdir: U.node_ops.readdir,
								symlink: U.node_ops.symlink
							},
							stream: { llseek: U.stream_ops.llseek }
						},
						file: {
							node: {
								getattr: U.node_ops.getattr,
								setattr: U.node_ops.setattr
							},
							stream: {
								llseek: U.stream_ops.llseek,
								read: U.stream_ops.read,
								write: U.stream_ops.write,
								allocate: U.stream_ops.allocate,
								mmap: U.stream_ops.mmap,
								msync: U.stream_ops.msync
							}
						},
						link: {
							node: {
								getattr: U.node_ops.getattr,
								setattr: U.node_ops.setattr,
								readlink: U.node_ops.readlink
							},
							stream: {}
						},
						chrdev: {
							node: {
								getattr: U.node_ops.getattr,
								setattr: U.node_ops.setattr
							},
							stream: q.chrdev_stream_ops
						}
					}, n = q.createNode(e, t, n, r), q.isDir(n.mode) ? (n.node_ops = U.ops_table.dir.node, n.stream_ops = U.ops_table.dir.stream, n.contents = {}) : q.isFile(n.mode) ? (n.node_ops = U.ops_table.file.node, n.stream_ops = U.ops_table.file.stream, n.usedBytes = 0, n.contents = null) : q.isLink(n.mode) ? (n.node_ops = U.ops_table.link.node, n.stream_ops = U.ops_table.link.stream) : q.isChrdev(n.mode) && (n.node_ops = U.ops_table.chrdev.node, n.stream_ops = U.ops_table.chrdev.stream), n.timestamp = Date.now(), e && (e.contents[t] = n, e.timestamp = n.timestamp), n;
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
						return t.dev = q.isChrdev(e.mode) ? e.id : 1, t.ino = e.id, t.mode = e.mode, t.nlink = 1, t.uid = 0, t.gid = 0, t.rdev = e.rdev, t.size = q.isDir(e.mode) ? 4096 : q.isFile(e.mode) ? e.usedBytes : q.isLink(e.mode) ? e.link.length : 0, t.atime = new Date(e.timestamp), t.mtime = new Date(e.timestamp), t.ctime = new Date(e.timestamp), t.blksize = 4096, t.blocks = Math.ceil(t.size / t.blksize), t;
					},
					setattr: function(e, t) {
						t.mode !== void 0 && (e.mode = t.mode), t.timestamp !== void 0 && (e.timestamp = t.timestamp), t.size !== void 0 && U.resizeFileStorage(e, t.size);
					},
					lookup: function(e, t) {
						throw q.genericErrors[44];
					},
					mknod: function(e, t, n, r) {
						return U.createNode(e, t, n, r);
					},
					rename: function(e, t, n) {
						if (q.isDir(e.mode)) {
							var r;
							try {
								r = q.lookupNode(t, n);
							} catch {}
							if (r) for (var i in r.contents) throw new q.ErrnoError(55);
						}
						delete e.parent.contents[e.name], e.parent.timestamp = Date.now(), e.name = n, t.contents[n] = e, t.timestamp = e.parent.timestamp, e.parent = t;
					},
					unlink: function(e, t) {
						delete e.contents[t], e.timestamp = Date.now();
					},
					rmdir: function(e, t) {
						for (var n in q.lookupNode(e, t).contents) throw new q.ErrnoError(55);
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
						return e = U.createNode(e, t, 41471, 0), e.link = n, e;
					},
					readlink: function(e) {
						if (q.isLink(e.mode)) return e.link;
						throw new q.ErrnoError(28);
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
						if (t.buffer === j.buffer && (a = !1), !r) return 0;
						var o = e.node;
						if (o.timestamp = Date.now(), t.subarray && (!o.contents || o.contents.subarray)) {
							if (a) return o.contents = t.subarray(n, n + r), o.usedBytes = r;
							if (o.usedBytes === 0 && i === 0) return o.contents = t.slice(n, n + r), o.usedBytes = r;
							if (i + r <= o.usedBytes) return o.contents.set(t.subarray(n, n + r), i), r;
						}
						if (U.expandFileStorage(o, i + r), o.contents.subarray && t.subarray) o.contents.set(t.subarray(n, n + r), i);
						else for (var s = 0; s < r; s++) o.contents[i + s] = t[n + s];
						return o.usedBytes = Math.max(o.usedBytes, i + r), r;
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && q.isFile(e.node.mode) && (t += e.node.usedBytes), t < 0) throw new q.ErrnoError(28);
						return t;
					},
					allocate: function(e, t, n) {
						U.expandFileStorage(e.node, t + n), e.node.usedBytes = Math.max(e.node.usedBytes, t + n);
					},
					mmap: function(e, t, n, r, i) {
						if (!q.isFile(e.node.mode)) throw new q.ErrnoError(43);
						var a, o, e = e.node.contents;
						if (2 & i || e.buffer !== j.buffer) {
							if ((0 < n || n + t < e.length) && (e = e.subarray ? e.subarray(n, n + t) : Array.prototype.slice.call(e, n, n + t)), o = !0, !(a = Be(t))) throw new q.ErrnoError(48);
							j.set(e, a);
						} else o = !1, a = e.byteOffset;
						return {
							ptr: a,
							allocated: o
						};
					},
					msync: function(e, t, n, r, i) {
						return U.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, Ue = m.preloadPlugins || [], W = {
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
			}, G = {
				isWindows: !1,
				staticInit: function() {
					G.isWindows = !!process.platform.match(/^win/);
					var e = process.binding("constants");
					e.fs && (e = e.fs), G.flagsForNodeMap = {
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
					return e = e.code, W[e];
				},
				mount: function(e) {
					return G.createNode(null, "/", G.getMode(e.opts.root), 0);
				},
				createNode: function(e, t, n, r) {
					if (q.isDir(n) || q.isFile(n) || q.isLink(n)) return (e = q.createNode(e, t, n)).node_ops = G.node_ops, e.stream_ops = G.stream_ops, e;
					throw new q.ErrnoError(28);
				},
				getMode: function(e) {
					var t;
					try {
						t = v.lstatSync(e), G.isWindows && (t.mode |= (292 & t.mode) >> 2);
					} catch (e) {
						throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
					}
					return t.mode;
				},
				realPath: function(e) {
					for (var t = []; e.parent !== e;) t.push(e.name), e = e.parent;
					return t.push(e.mount.opts.root), t.reverse(), H.join.apply(null, t);
				},
				flagsForNode: function(e) {
					e &= -2721793;
					var t, n = 0;
					for (t in G.flagsForNodeMap) e & t && (n |= G.flagsForNodeMap[t], e ^= t);
					if (e) throw new q.ErrnoError(28);
					return n;
				},
				node_ops: {
					getattr: function(e) {
						var t, e = G.realPath(e);
						try {
							t = v.lstatSync(e);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
						return G.isWindows && !t.blksize && (t.blksize = 4096), G.isWindows && !t.blocks && (t.blocks = (t.size + t.blksize - 1) / t.blksize | 0), {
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
						var n, r = G.realPath(e);
						try {
							t.mode !== void 0 && (v.chmodSync(r, t.mode), e.mode = t.mode), t.timestamp !== void 0 && (n = new Date(t.timestamp), v.utimesSync(r, n, n)), t.size !== void 0 && v.truncateSync(r, t.size);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					lookup: function(e, t) {
						var n = H.join2(G.realPath(e), t), n = G.getMode(n);
						return G.createNode(e, t, n);
					},
					mknod: function(e, t, n, r) {
						e = G.createNode(e, t, n, r), t = G.realPath(e);
						try {
							q.isDir(e.mode) ? v.mkdirSync(t, e.mode) : v.writeFileSync(t, "", { mode: e.mode });
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
						return e;
					},
					rename: function(e, t, n) {
						var r = G.realPath(e), t = H.join2(G.realPath(t), n);
						try {
							v.renameSync(r, t);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
						e.name = n;
					},
					unlink: function(e, t) {
						e = H.join2(G.realPath(e), t);
						try {
							v.unlinkSync(e);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					rmdir: function(e, t) {
						e = H.join2(G.realPath(e), t);
						try {
							v.rmdirSync(e);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					readdir: function(e) {
						e = G.realPath(e);
						try {
							return v.readdirSync(e);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					symlink: function(e, t, n) {
						e = H.join2(G.realPath(e), t);
						try {
							v.symlinkSync(n, e);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					readlink: function(e) {
						var t = G.realPath(e);
						try {
							return t = v.readlinkSync(t), y.relative(y.resolve(e.mount.opts.root), t);
						} catch (e) {
							throw e.code ? e.code === "UNKNOWN" ? new q.ErrnoError(28) : new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					}
				},
				stream_ops: {
					open: function(e) {
						var t = G.realPath(e.node);
						try {
							q.isFile(e.node.mode) && (e.nfd = v.openSync(t, G.flagsForNode(e.flags)));
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					close: function(e) {
						try {
							q.isFile(e.node.mode) && e.nfd && v.closeSync(e.nfd);
						} catch (e) {
							throw e.code ? new q.ErrnoError(G.convertNodeCode(e)) : e;
						}
					},
					read: function(e, t, n, r, i) {
						if (r === 0) return 0;
						try {
							return v.readSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new q.ErrnoError(G.convertNodeCode(e));
						}
					},
					write: function(e, t, n, r, i) {
						try {
							return v.writeSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new q.ErrnoError(G.convertNodeCode(e));
						}
					},
					llseek: function(e, t, n) {
						if (n === 1) t += e.position;
						else if (n === 2 && q.isFile(e.node.mode)) try {
							t += v.fstatSync(e.nfd).size;
						} catch (e) {
							throw new q.ErrnoError(G.convertNodeCode(e));
						}
						if (t < 0) throw new q.ErrnoError(28);
						return t;
					},
					mmap: function(e, t, n, r, i) {
						var a;
						if (q.isFile(e.node.mode)) return a = Be(t), G.stream_ops.read(e, j, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new q.ErrnoError(43);
					},
					msync: function(e, t, n, r, i) {
						return G.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, K = {
				DIR_MODE: 16895,
				FILE_MODE: 33279,
				reader: null,
				mount: function(e) {
					se(ee), K.reader ||= new FileReaderSync();
					var t = K.createNode(null, "/", K.DIR_MODE, 0), n = {};
					function r(e) {
						for (var r = e.split("/"), i = t, a = 0; a < r.length - 1; a++) {
							var o, s = r.slice(0, a + 1).join("/");
							n[o = s] || (n[o] = K.createNode(i, r[a], K.DIR_MODE, 0)), i = n[s];
						}
						return i;
					}
					function i(e) {
						return e = e.split("/"), e[e.length - 1];
					}
					return Array.prototype.forEach.call(e.opts.files || [], function(e) {
						K.createNode(r(e.name), i(e.name), K.FILE_MODE, 0, e, e.lastModifiedDate);
					}), (e.opts.blobs || []).forEach(function(e) {
						K.createNode(r(e.name), i(e.name), K.FILE_MODE, 0, e.data);
					}), (e.opts.packages || []).forEach(function(e) {
						e.metadata.files.forEach(function(t) {
							var n = t.filename.substr(1);
							K.createNode(r(n), i(n), K.FILE_MODE, 0, e.blob.slice(t.start, t.end));
						});
					}), t;
				},
				createNode: function(e, t, n, r, i, a) {
					var o = q.createNode(e, t, n);
					return o.mode = n, o.node_ops = K.node_ops, o.stream_ops = K.stream_ops, o.timestamp = (a || /* @__PURE__ */ new Date()).getTime(), se(K.FILE_MODE !== K.DIR_MODE), n === K.FILE_MODE ? (o.size = i.size, o.contents = i) : (o.size = 4096, o.contents = {}), e && (e.contents[t] = o), o;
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
						throw new q.ErrnoError(44);
					},
					mknod: function(e, t, n, r) {
						throw new q.ErrnoError(63);
					},
					rename: function(e, t, n) {
						throw new q.ErrnoError(63);
					},
					unlink: function(e, t) {
						throw new q.ErrnoError(63);
					},
					rmdir: function(e, t) {
						throw new q.ErrnoError(63);
					},
					readdir: function(e) {
						for (var t = [".", ".."], n = 0, r = Object.keys(e.contents); n < r.length; n++) {
							var i = r[n];
							t.push(i);
						}
						return t;
					},
					symlink: function(e, t, n) {
						throw new q.ErrnoError(63);
					}
				},
				stream_ops: {
					read: function(e, t, n, r, i) {
						return i >= e.node.size ? 0 : (e = e.node.contents.slice(i, i + r), i = K.reader.readAsArrayBuffer(e), t.set(new Uint8Array(i), n), e.size);
					},
					write: function(e, t, n, r, i) {
						throw new q.ErrnoError(29);
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && q.isFile(e.node.mode) && (t += e.node.size), t < 0) throw new q.ErrnoError(28);
						return t;
					}
				}
			}, q = {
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
					if (!(e = Fe.resolve(e))) return {
						path: "",
						node: null
					};
					if (8 < (t = Object.assign({
						follow_mount: !0,
						recurse_count: 0
					}, t)).recurse_count) throw new q.ErrnoError(32);
					for (var n = e.split("/").filter(function(e) {
						return !!e;
					}), r = q.root, i = "/", a = 0; a < n.length; a++) {
						var o = a === n.length - 1;
						if (o && t.parent) break;
						if (r = q.lookupNode(r, n[a]), i = H.join2(i, n[a]), !q.isMountpoint(r) || o && !t.follow_mount || (r = r.mounted.root), !o || t.follow) for (var s = 0; q.isLink(r.mode);) {
							var c = q.readlink(i), i = Fe.resolve(H.dirname(i), c), r = q.lookupPath(i, { recurse_count: t.recurse_count + 1 }).node;
							if (40 < s++) throw new q.ErrnoError(32);
						}
					}
					return {
						path: i,
						node: r
					};
				},
				getPath: function(e) {
					for (var t, n;;) {
						if (q.isRoot(e)) return n = e.mount.mountpoint, t ? n[n.length - 1] === "/" ? n + t : `${n}/${t}` : n;
						t = t ? `${e.name}/${t}` : e.name, e = e.parent;
					}
				},
				hashName: function(e, t) {
					for (var n = 0, r = 0; r < t.length; r++) n = (n << 5) - n + t.charCodeAt(r) | 0;
					return (e + n >>> 0) % q.nameTable.length;
				},
				hashAddNode: function(e) {
					var t = q.hashName(e.parent.id, e.name);
					e.name_next = q.nameTable[t], q.nameTable[t] = e;
				},
				hashRemoveNode: function(e) {
					var t = q.hashName(e.parent.id, e.name);
					if (q.nameTable[t] === e) q.nameTable[t] = e.name_next;
					else for (var n = q.nameTable[t]; n;) {
						if (n.name_next === e) {
							n.name_next = e.name_next;
							break;
						}
						n = n.name_next;
					}
				},
				lookupNode: function(e, t) {
					var n = q.mayLookup(e);
					if (n) throw new q.ErrnoError(n, e);
					for (var n = q.hashName(e.id, t), r = q.nameTable[n]; r; r = r.name_next) {
						var i = r.name;
						if (r.parent.id === e.id && i === t) return r;
					}
					return q.lookup(e, t);
				},
				createNode: function(e, t, n, r) {
					return e = new q.FSNode(e, t, n, r), q.hashAddNode(e), e;
				},
				destroyNode: function(e) {
					q.hashRemoveNode(e);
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
					return q.ignorePermissions || (!t.includes("r") || 292 & e.mode) && (!t.includes("w") || 146 & e.mode) && (!t.includes("x") || 73 & e.mode) ? 0 : 2;
				},
				mayLookup: function(e) {
					return q.nodePermissions(e, "x") || (e.node_ops.lookup ? 0 : 2);
				},
				mayCreate: function(e, t) {
					try {
						return q.lookupNode(e, t), 20;
					} catch {}
					return q.nodePermissions(e, "wx");
				},
				mayDelete: function(e, t, n) {
					var r;
					try {
						r = q.lookupNode(e, t);
					} catch (e) {
						return e.errno;
					}
					if (t = q.nodePermissions(e, "wx"), t) return t;
					if (n) {
						if (!q.isDir(r.mode)) return 54;
						if (q.isRoot(r) || q.getPath(r) === q.cwd()) return 10;
					} else if (q.isDir(r.mode)) return 31;
					return 0;
				},
				mayOpen: function(e, t) {
					return e ? q.isLink(e.mode) ? 32 : q.isDir(e.mode) && (q.flagsToPermissionString(t) !== "r" || 512 & t) ? 31 : q.nodePermissions(e, q.flagsToPermissionString(t)) : 44;
				},
				MAX_OPEN_FDS: 4096,
				nextfd: function() {
					for (var e = 0; e <= q.MAX_OPEN_FDS; e++) if (!q.streams[e]) return e;
					throw new q.ErrnoError(33);
				},
				getStreamChecked: function(e) {
					if (e = q.getStream(e), e) return e;
					throw new q.ErrnoError(8);
				},
				getStream: function(e) {
					return q.streams[e];
				},
				createStream: function(e) {
					var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : -1;
					return q.FSStream || (q.FSStream = function() {
						this.shared = {};
					}, q.FSStream.prototype = {}, Object.defineProperties(q.FSStream.prototype, {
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
					})), e = Object.assign(new q.FSStream(), e), t == -1 && (t = q.nextfd()), e.fd = t, q.streams[t] = e;
				},
				closeStream: function(e) {
					q.streams[e] = null;
				},
				chrdev_stream_ops: {
					open: function(e) {
						var t, n = q.getDevice(e.node.rdev);
						e.stream_ops = n.stream_ops, (t = (n = e.stream_ops).open) != null && t.call(n, e);
					},
					llseek: function() {
						throw new q.ErrnoError(70);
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
					q.devices[e] = { stream_ops: t };
				},
				getDevice: function(e) {
					return q.devices[e];
				},
				getMounts: function(e) {
					for (var t = [], n = [e]; n.length;) {
						var r = n.pop();
						t.push(r), n.push.apply(n, r.mounts);
					}
					return t;
				},
				syncfs: function(e, t) {
					typeof e == "function" && (t = e, e = !1), q.syncFSRequests++, 1 < q.syncFSRequests && ae(`warning: ${q.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
					var n = q.getMounts(q.root.mount), r = 0;
					function i(e) {
						return q.syncFSRequests--, t(e);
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
					if (i && q.root) throw new q.ErrnoError(10);
					if (!i && !a) {
						if (a = q.lookupPath(n, { follow_mount: !1 }), n = a.path, r = a.node, q.isMountpoint(r)) throw new q.ErrnoError(10);
						if (!q.isDir(r.mode)) throw new q.ErrnoError(54);
					}
					return a = {
						type: e,
						opts: t,
						mountpoint: n,
						mounts: []
					}, t = e.mount(a), (t.mount = a).root = t, i ? q.root = t : r && (r.mounted = a, r.mount) && r.mount.mounts.push(a), t;
				},
				unmount: function(e) {
					if (e = q.lookupPath(e, { follow_mount: !1 }), !q.isMountpoint(e.node)) throw new q.ErrnoError(28);
					var e = e.node, t = e.mounted, n = q.getMounts(t), t = (Object.keys(q.nameTable).forEach(function(e) {
						for (var t = q.nameTable[e]; t;) {
							var r = t.name_next;
							n.includes(t.mount) && q.destroyNode(t), t = r;
						}
					}), e.mounted = null, e.mount.mounts.indexOf(t));
					e.mount.mounts.splice(t, 1);
				},
				lookup: function(e, t) {
					return e.node_ops.lookup(e, t);
				},
				mknod: function(e, t, n) {
					var r = q.lookupPath(e, { parent: !0 }).node, e = H.basename(e);
					if (!e || e === "." || e === "..") throw new q.ErrnoError(28);
					var i = q.mayCreate(r, e);
					if (i) throw new q.ErrnoError(i);
					if (r.node_ops.mknod) return r.node_ops.mknod(r, e, t, n);
					throw new q.ErrnoError(63);
				},
				create: function(e, t) {
					return q.mknod(e, t = (t = t === void 0 ? 438 : t) & 4095 | 32768, 0);
				},
				mkdir: function(e, t) {
					return q.mknod(e, t = (t = t === void 0 ? 511 : t) & 1023 | 16384, 0);
				},
				mkdirTree: function(e, t) {
					for (var n = e.split("/"), r = "", i = 0; i < n.length; ++i) if (n[i]) {
						r += "/" + n[i];
						try {
							q.mkdir(r, t);
						} catch (e) {
							if (e.errno != 20) throw e;
						}
					}
				},
				mkdev: function(e, t, n) {
					return n === void 0 && (n = t, t = 438), q.mknod(e, t |= 8192, n);
				},
				symlink: function(e, t) {
					if (!Fe.resolve(e)) throw new q.ErrnoError(44);
					var n = q.lookupPath(t, { parent: !0 }).node;
					if (!n) throw new q.ErrnoError(44);
					var t = H.basename(t), r = q.mayCreate(n, t);
					if (r) throw new q.ErrnoError(r);
					if (n.node_ops.symlink) return n.node_ops.symlink(n, t, e);
					throw new q.ErrnoError(63);
				},
				rename: function(e, t) {
					var n = H.dirname(e), r = H.dirname(t), i = H.basename(e), a = H.basename(t), o = q.lookupPath(e, { parent: !0 }), o = o.node, s = q.lookupPath(t, { parent: !0 }).node;
					if (!o || !s) throw new q.ErrnoError(44);
					if (o.mount !== s.mount) throw new q.ErrnoError(75);
					var c, l = q.lookupNode(o, i), e = Fe.relative(e, r);
					if (e.charAt(0) !== ".") throw new q.ErrnoError(28);
					if ((e = Fe.relative(t, n)).charAt(0) !== ".") throw new q.ErrnoError(55);
					try {
						c = q.lookupNode(s, a);
					} catch {}
					if (l !== c) {
						if (r = q.isDir(l.mode), t = q.mayDelete(o, i, r), t ||= c ? q.mayDelete(s, a, r) : q.mayCreate(s, a)) throw new q.ErrnoError(t);
						if (!o.node_ops.rename) throw new q.ErrnoError(63);
						if (q.isMountpoint(l) || c && q.isMountpoint(c)) throw new q.ErrnoError(10);
						if (s !== o && (t = q.nodePermissions(o, "w"))) throw new q.ErrnoError(t);
						q.hashRemoveNode(l);
						try {
							o.node_ops.rename(l, s, a);
						} catch (e) {
							throw e;
						} finally {
							q.hashAddNode(l);
						}
					}
				},
				rmdir: function(e) {
					var t = q.lookupPath(e, { parent: !0 }).node, e = H.basename(e), n = q.lookupNode(t, e), r = q.mayDelete(t, e, !0);
					if (r) throw new q.ErrnoError(r);
					if (!t.node_ops.rmdir) throw new q.ErrnoError(63);
					if (q.isMountpoint(n)) throw new q.ErrnoError(10);
					t.node_ops.rmdir(t, e), q.destroyNode(n);
				},
				readdir: function(e) {
					if (e = q.lookupPath(e, { follow: !0 }).node, e.node_ops.readdir) return e.node_ops.readdir(e);
					throw new q.ErrnoError(54);
				},
				unlink: function(e) {
					var t = q.lookupPath(e, { parent: !0 }).node;
					if (!t) throw new q.ErrnoError(44);
					var e = H.basename(e), n = q.lookupNode(t, e), r = q.mayDelete(t, e, !1);
					if (r) throw new q.ErrnoError(r);
					if (!t.node_ops.unlink) throw new q.ErrnoError(63);
					if (q.isMountpoint(n)) throw new q.ErrnoError(10);
					t.node_ops.unlink(t, e), q.destroyNode(n);
				},
				readlink: function(e) {
					if (e = q.lookupPath(e).node, !e) throw new q.ErrnoError(44);
					if (e.node_ops.readlink) return Fe.resolve(q.getPath(e.parent), e.node_ops.readlink(e));
					throw new q.ErrnoError(28);
				},
				stat: function(e, t) {
					if (e = q.lookupPath(e, { follow: !t }).node, !e) throw new q.ErrnoError(44);
					if (e.node_ops.getattr) return e.node_ops.getattr(e);
					throw new q.ErrnoError(63);
				},
				lstat: function(e) {
					return q.stat(e, !0);
				},
				chmod: function(e, t, n) {
					if (!(n = typeof e == "string" ? q.lookupPath(e, { follow: !n }).node : e).node_ops.setattr) throw new q.ErrnoError(63);
					n.node_ops.setattr(n, {
						mode: 4095 & t | -4096 & n.mode,
						timestamp: Date.now()
					});
				},
				lchmod: function(e, t) {
					q.chmod(e, t, !0);
				},
				fchmod: function(e, t) {
					e = q.getStreamChecked(e), q.chmod(e.node, t);
				},
				chown: function(e, t, n, r) {
					if (!(r = typeof e == "string" ? q.lookupPath(e, { follow: !r }).node : e).node_ops.setattr) throw new q.ErrnoError(63);
					r.node_ops.setattr(r, { timestamp: Date.now() });
				},
				lchown: function(e, t, n) {
					q.chown(e, t, n, !0);
				},
				fchown: function(e, t, n) {
					e = q.getStreamChecked(e), q.chown(e.node, t, n);
				},
				truncate: function(e, t) {
					if (t < 0) throw new q.ErrnoError(28);
					if (!(e = typeof e == "string" ? q.lookupPath(e, { follow: !0 }).node : e).node_ops.setattr) throw new q.ErrnoError(63);
					if (q.isDir(e.mode)) throw new q.ErrnoError(31);
					if (!q.isFile(e.mode)) throw new q.ErrnoError(28);
					var n = q.nodePermissions(e, "w");
					if (n) throw new q.ErrnoError(n);
					e.node_ops.setattr(e, {
						size: t,
						timestamp: Date.now()
					});
				},
				ftruncate: function(e, t) {
					if (e = q.getStreamChecked(e), !(2097155 & e.flags)) throw new q.ErrnoError(28);
					q.truncate(e.node, t);
				},
				utime: function(e, t, n) {
					e = q.lookupPath(e, { follow: !0 }).node, e.node_ops.setattr(e, { timestamp: Math.max(t, n) });
				},
				open: function(e, t, r) {
					if (e === "") throw new q.ErrnoError(44);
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
						e = H.normalize(e);
						try {
							var i = q.lookupPath(e, { follow: !(131072 & t) }).node;
						} catch {}
					}
					var a = !1;
					if (64 & t) {
						if (i) {
							if (128 & t) throw new q.ErrnoError(20);
						} else i = q.mknod(e, r, 0), a = !0;
					}
					if (!i) throw new q.ErrnoError(44);
					if (q.isChrdev(i.mode) && (t &= -513), 65536 & t && !q.isDir(i.mode)) throw new q.ErrnoError(54);
					if (!a && (r = q.mayOpen(i, t), r)) throw new q.ErrnoError(r);
					return 512 & t && !a && q.truncate(i, 0), t &= -131713, r = q.createStream({
						node: i,
						path: q.getPath(i),
						flags: t,
						seekable: !0,
						position: 0,
						stream_ops: i.stream_ops,
						ungotten: [],
						error: !1
					}), r.stream_ops.open && r.stream_ops.open(r), !m.logReadFiles || 1 & t || (q.readFiles ||= {}, e in q.readFiles) || (q.readFiles[e] = 1), r;
				},
				close: function(e) {
					if (q.isClosed(e)) throw new q.ErrnoError(8);
					e.getdents &&= null;
					try {
						e.stream_ops.close && e.stream_ops.close(e);
					} catch (e) {
						throw e;
					} finally {
						q.closeStream(e.fd);
					}
					e.fd = null;
				},
				isClosed: function(e) {
					return e.fd === null;
				},
				llseek: function(e, t, n) {
					if (q.isClosed(e)) throw new q.ErrnoError(8);
					if (!e.seekable || !e.stream_ops.llseek) throw new q.ErrnoError(70);
					if (n != 0 && n != 1 && n != 2) throw new q.ErrnoError(28);
					return e.position = e.stream_ops.llseek(e, t, n), e.ungotten = [], e.position;
				},
				read: function(e, t, n, r, i) {
					if (r < 0 || i < 0) throw new q.ErrnoError(28);
					if (q.isClosed(e) || (2097155 & e.flags) == 1) throw new q.ErrnoError(8);
					if (q.isDir(e.node.mode)) throw new q.ErrnoError(31);
					if (!e.stream_ops.read) throw new q.ErrnoError(28);
					var a = i !== void 0;
					if (a) {
						if (!e.seekable) throw new q.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.read(e, t, n, r, i), a || (e.position += t), t;
				},
				write: function(e, t, n, r, i, a) {
					if (r < 0 || i < 0) throw new q.ErrnoError(28);
					if (q.isClosed(e) || !(2097155 & e.flags)) throw new q.ErrnoError(8);
					if (q.isDir(e.node.mode)) throw new q.ErrnoError(31);
					if (!e.stream_ops.write) throw new q.ErrnoError(28);
					e.seekable && 1024 & e.flags && q.llseek(e, 0, 2);
					var o = i !== void 0;
					if (o) {
						if (!e.seekable) throw new q.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.write(e, t, n, r, i, a), o || (e.position += t), t;
				},
				allocate: function(e, t, n) {
					if (q.isClosed(e)) throw new q.ErrnoError(8);
					if (t < 0 || n <= 0) throw new q.ErrnoError(28);
					if (!(2097155 & e.flags)) throw new q.ErrnoError(8);
					if (!q.isFile(e.node.mode) && !q.isDir(e.node.mode)) throw new q.ErrnoError(43);
					if (!e.stream_ops.allocate) throw new q.ErrnoError(138);
					e.stream_ops.allocate(e, t, n);
				},
				mmap: function(e, t, n, r, i) {
					if (2 & r && !(2 & i) && (2097155 & e.flags) != 2 || (2097155 & e.flags) == 1) throw new q.ErrnoError(2);
					if (e.stream_ops.mmap) return e.stream_ops.mmap(e, t, n, r, i);
					throw new q.ErrnoError(43);
				},
				msync: function(e, t, n, r, i) {
					return e.stream_ops.msync ? e.stream_ops.msync(e, t, n, r, i) : 0;
				},
				munmap: function(e) {
					return 0;
				},
				ioctl: function(e, t, n) {
					if (e.stream_ops.ioctl) return e.stream_ops.ioctl(e, t, n);
					throw new q.ErrnoError(59);
				},
				readFile: function(e) {
					var t, n = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : {};
					if (n.flags = n.flags || 0, n.encoding = n.encoding || "binary", n.encoding !== "utf8" && n.encoding !== "binary") throw Error(`Invalid encoding type "${n.encoding}"`);
					var r = q.open(e, n.flags), e = q.stat(e).size, i = new Uint8Array(e);
					return q.read(r, i, 0, e, 0), n.encoding === "utf8" ? t = Te(i, 0) : n.encoding === "binary" && (t = i), q.close(r), t;
				},
				writeFile: function(e, t) {
					var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : {}, e = (n.flags = n.flags || 577, q.open(e, n.flags, n.mode));
					if (typeof t == "string") {
						var r = new Uint8Array(Le(t) + 1), i = Re(t, r, 0, r.length);
						q.write(e, r, 0, i, void 0, n.canOwn);
					} else {
						if (!ArrayBuffer.isView(t)) throw Error("Unsupported data type");
						q.write(e, t, 0, t.byteLength, void 0, n.canOwn);
					}
					q.close(e);
				},
				cwd: function() {
					return q.currentPath;
				},
				chdir: function(e) {
					if (e = q.lookupPath(e, { follow: !0 }), e.node === null) throw new q.ErrnoError(44);
					if (!q.isDir(e.node.mode)) throw new q.ErrnoError(54);
					var t = q.nodePermissions(e.node, "x");
					if (t) throw new q.ErrnoError(t);
					q.currentPath = e.path;
				},
				createDefaultDirectories: function() {
					q.mkdir("/tmp"), q.mkdir("/home"), q.mkdir("/home/web_user");
				},
				createDefaultDevices: function() {
					q.mkdir("/dev"), q.registerDevice(q.makedev(1, 3), {
						read: function() {
							return 0;
						},
						write: function(e, t, n, r, i) {
							return r;
						}
					}), q.mkdev("/dev/null", q.makedev(1, 3)), He.register(q.makedev(5, 0), He.default_tty_ops), He.register(q.makedev(6, 0), He.default_tty1_ops), q.mkdev("/dev/tty", q.makedev(5, 0)), q.mkdev("/dev/tty1", q.makedev(6, 0));
					function e() {
						return n === 0 && (n = Pe(t).byteLength), t[--n];
					}
					var t = /* @__PURE__ */ new Uint8Array(1024), n = 0;
					q.createDevice("/dev", "random", e), q.createDevice("/dev", "urandom", e), q.mkdir("/dev/shm"), q.mkdir("/dev/shm/tmp");
				},
				createSpecialDirectories: function() {
					q.mkdir("/proc");
					var e = q.mkdir("/proc/self");
					q.mkdir("/proc/self/fd"), q.mount({ mount: function() {
						var t = q.createNode(e, "fd", 16895, 73);
						return t.node_ops = { lookup: function(e, t) {
							var n = q.getStreamChecked(+t), t = {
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
					m.stdin ? q.createDevice("/dev", "stdin", m.stdin) : q.symlink("/dev/tty", "/dev/stdin"), m.stdout ? q.createDevice("/dev", "stdout", null, m.stdout) : q.symlink("/dev/tty", "/dev/stdout"), m.stderr ? q.createDevice("/dev", "stderr", null, m.stderr) : q.symlink("/dev/tty1", "/dev/stderr"), q.open("/dev/stdin", 0), q.open("/dev/stdout", 1), q.open("/dev/stderr", 1);
				},
				ensureErrnoError: function() {
					q.ErrnoError || (q.ErrnoError = function(e, t) {
						this.name = "ErrnoError", this.node = t, this.setErrno = function(e) {
							this.errno = e;
						}, this.setErrno(e), this.message = "FS error";
					}, q.ErrnoError.prototype = /* @__PURE__ */ Error(), q.ErrnoError.prototype.constructor = q.ErrnoError, [44].forEach(function(e) {
						q.genericErrors[e] = new q.ErrnoError(e), q.genericErrors[e].stack = "<generic error, no stack>";
					}));
				},
				staticInit: function() {
					q.ensureErrnoError(), q.nameTable = Array(4096), q.mount(U, {}, "/"), q.createDefaultDirectories(), q.createDefaultDevices(), q.createSpecialDirectories(), q.filesystems = {
						MEMFS: U,
						NODEFS: G,
						WORKERFS: K
					};
				},
				init: function(e, t, n) {
					q.init.initialized = !0, q.ensureErrnoError(), m.stdin = e || m.stdin, m.stdout = t || m.stdout, m.stderr = n || m.stderr, q.createStandardStreams();
				},
				quit: function() {
					q.init.initialized = !1;
					for (var e = 0; e < q.streams.length; e++) {
						var t = q.streams[e];
						t && q.close(t);
					}
				},
				findObject: function(e, t) {
					return e = q.analyzePath(e, t), e.exists ? e.object : null;
				},
				analyzePath: function(e, t) {
					try {
						e = (r = q.lookupPath(e, { follow: !t })).path;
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
						var r = q.lookupPath(e, { parent: !0 });
						n.parentExists = !0, n.parentPath = r.path, n.parentObject = r.node, n.name = H.basename(e), r = q.lookupPath(e, { follow: !t }), n.exists = !0, n.path = r.path, n.object = r.node, n.name = r.node.name, n.isRoot = r.path === "/";
					} catch (e) {
						n.error = e.errno;
					}
					return n;
				},
				createPath: function(e, t, n, r) {
					e = typeof e == "string" ? e : q.getPath(e);
					for (var i = t.split("/").reverse(); i.length;) {
						var a = i.pop();
						if (a) {
							var o = H.join2(e, a);
							try {
								q.mkdir(o);
							} catch {}
							e = o;
						}
					}
					return o;
				},
				createFile: function(e, t, n, r, i) {
					return e = H.join2(typeof e == "string" ? e : q.getPath(e), t), t = Ve(r, i), q.create(e, t);
				},
				createDataFile: function(e, t, n, r, i, a) {
					var o = t, t = (e && (e = typeof e == "string" ? e : q.getPath(e), o = t ? H.join2(e, t) : e), Ve(r, i)), e = q.create(o, t);
					if (n) {
						if (typeof n == "string") {
							for (var s = Array(n.length), c = 0, l = n.length; c < l; ++c) s[c] = n.charCodeAt(c);
							n = s;
						}
						q.chmod(e, 146 | t), r = q.open(e, 577), q.write(r, n, 0, n.length, 0, a), q.close(r), q.chmod(e, t);
					}
				},
				createDevice: function(e, t, n, r) {
					var e = H.join2(typeof e == "string" ? e : q.getPath(e), t), t = Ve(!!n, !!r), i = (q.createDevice.major || (q.createDevice.major = 64), q.makedev(q.createDevice.major++, 0));
					return q.registerDevice(i, {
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
									throw new q.ErrnoError(29);
								}
								if (o === void 0 && s === 0) throw new q.ErrnoError(6);
								if (o == null) break;
								s++, t[r + c] = o;
							}
							return s && (e.node.timestamp = Date.now()), s;
						},
						write: function(e, t, n, i, a) {
							for (var o = 0; o < i; o++) try {
								r(t[n + o]);
							} catch {
								throw new q.ErrnoError(29);
							}
							return i && (e.node.timestamp = Date.now()), o;
						}
					}), q.mkdev(e, t, i);
				},
				forceLoadFile: function(e) {
					if (e.isDevice || e.isFolder || e.link || e.contents) return !0;
					if (typeof XMLHttpRequest < "u") throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
					if (!b) throw Error("Cannot load without read() or XMLHttpRequest.");
					try {
						e.contents = ze(b(e.url), !0), e.usedBytes = e.contents.length;
					} catch {
						throw new q.ErrnoError(29);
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
								if (i.open("GET", n, !1), r !== a && i.setRequestHeader("Range", "bytes=" + e + "-" + t), i.responseType = "arraybuffer", i.overrideMimeType && i.overrideMimeType("text/plain; charset=x-user-defined"), i.send(null), 200 <= i.status && i.status < 300 || i.status === 304) return i.response === void 0 ? ze(i.responseText || "", !0) : new Uint8Array(i.response || []);
								throw Error("Couldn't load " + n + ". Status: " + i.status);
							}(t, i)), o.chunks[e] === void 0) throw Error("doXHR failed!");
							return o.chunks[e];
						}), !e && r || (a = r = 1, r = this.getter(0).length, a = r, ie("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = r, this._chunkSize = a, this.lengthKnown = !0;
					}, typeof XMLHttpRequest < "u") {
						if (!ee) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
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
					var s = q.createFile(e, t, o, r, i), c = (o.contents ? s.contents = o.contents : o.url && (s.contents = null, s.url = o.url), Object.defineProperties(s, { usedBytes: { get: function() {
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
							return q.forceLoadFile(s), t.apply(null, arguments);
						};
					}), c.read = function(e, t, n, r, i) {
						return q.forceLoadFile(s), l(e, t, n, r, i);
					}, c.mmap = function(e, t, n, r, i) {
						q.forceLoadFile(s);
						var a = Be(t);
						if (a) return l(e, j, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new q.ErrnoError(48);
					}, s.stream_ops = c, s;
				}
			}, J = {
				DEFAULT_POLLMASK: 5,
				calculateAt: function(e, t, n) {
					if (H.isAbs(t)) return t;
					if (e = e === -100 ? q.cwd() : J.getStreamFromFD(e).path, t.length != 0) return H.join2(e, t);
					if (n) return e;
					throw new q.ErrnoError(44);
				},
				doStat: function(e, t, n) {
					try {
						var r = e(t);
					} catch (e) {
						if (e && e.node && H.normalize(t) !== H.normalize(q.getPath(e.node))) return -54;
						throw e;
					}
					N[n >> 2] = r.dev, N[n + 4 >> 2] = r.mode, P[n + 8 >> 2] = r.nlink, N[n + 12 >> 2] = r.uid, N[n + 16 >> 2] = r.gid, N[n + 20 >> 2] = r.rdev, R = [r.size >>> 0, (L = r.size, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[n + 24 >> 2] = R[0], N[n + 28 >> 2] = R[1], N[n + 32 >> 2] = 4096, N[n + 36 >> 2] = r.blocks;
					var e = r.atime.getTime(), t = r.mtime.getTime(), i = r.ctime.getTime();
					return R = [Math.floor(e / 1e3) >>> 0, (L = Math.floor(e / 1e3), 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[n + 40 >> 2] = R[0], N[n + 44 >> 2] = R[1], P[n + 48 >> 2] = e % 1e3 * 1e3, R = [Math.floor(t / 1e3) >>> 0, (L = Math.floor(t / 1e3), 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[n + 56 >> 2] = R[0], N[n + 60 >> 2] = R[1], P[n + 64 >> 2] = t % 1e3 * 1e3, R = [Math.floor(i / 1e3) >>> 0, (L = Math.floor(i / 1e3), 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[n + 72 >> 2] = R[0], N[n + 76 >> 2] = R[1], P[n + 80 >> 2] = i % 1e3 * 1e3, R = [r.ino >>> 0, (L = r.ino, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[n + 88 >> 2] = R[0], N[n + 92 >> 2] = R[1], 0;
				},
				doMsync: function(e, t, n, r, i) {
					if (!q.isFile(t.node.mode)) throw new q.ErrnoError(43);
					if (2 & r) return 0;
					e = M.slice(e, e + n), q.msync(t, e, i, n, r);
				},
				varargs: void 0,
				get: function() {
					var e = N[J.varargs >> 2];
					return J.varargs += 4, e;
				},
				getp: function() {
					return J.get();
				},
				getStr: function(e) {
					return z(e);
				},
				getStreamFromFD: function(e) {
					return q.getStreamChecked(e);
				}
			};
			function We(e, t) {
				return t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 4294967296 * t : NaN;
			}
			function Ge(e) {
				N[Et() >> 2] = e;
			}
			var Ke = function(e, t, n) {
				return Re(e, M, t, n);
			}, Y = {
				BUCKET_BUFFER_SIZE: 8192,
				mount: function(e) {
					return q.createNode(null, "/", 16895, 0);
				},
				createPipe: function() {
					var e = {
						buckets: [],
						refcnt: 2
					}, t = (e.buckets.push({
						buffer: new Uint8Array(Y.BUCKET_BUFFER_SIZE),
						offset: 0,
						roffset: 0
					}), Y.nextname()), n = Y.nextname(), r = q.createNode(Y.root, t, 4096, 0), i = q.createNode(Y.root, n, 4096, 0), e = (r.pipe = e, i.pipe = e, q.createStream({
						path: t,
						node: r,
						flags: 0,
						seekable: !1,
						stream_ops: Y.stream_ops
					})), t = (r.stream = e, q.createStream({
						path: n,
						node: i,
						flags: 1,
						seekable: !1,
						stream_ops: Y.stream_ops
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
						if (o == 0) throw new q.ErrnoError(6);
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
							buffer: new Uint8Array(Y.BUCKET_BUFFER_SIZE),
							offset: 0,
							roffset: 0
						}, a.buckets.push(t)) : t = a.buckets[a.buckets.length - 1], se(t.offset <= Y.BUCKET_BUFFER_SIZE), n = Y.BUCKET_BUFFER_SIZE - t.offset, e <= n) t.buffer.set(o, t.offset), t.offset += e;
						else {
							0 < n && (t.buffer.set(o.subarray(0, n), t.offset), t.offset += n, o = o.subarray(n, o.byteLength));
							for (var s = o.byteLength / Y.BUCKET_BUFFER_SIZE | 0, r = o.byteLength % Y.BUCKET_BUFFER_SIZE, c = 0; c < s; c++) {
								var l = {
									buffer: new Uint8Array(Y.BUCKET_BUFFER_SIZE),
									offset: Y.BUCKET_BUFFER_SIZE,
									roffset: 0
								};
								a.buckets.push(l), l.buffer.set(o.subarray(0, Y.BUCKET_BUFFER_SIZE)), o = o.subarray(Y.BUCKET_BUFFER_SIZE, o.byteLength);
							}
							0 < r && (l = {
								buffer: new Uint8Array(Y.BUCKET_BUFFER_SIZE),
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
					return Y.nextname.current || (Y.nextname.current = 0), "pipe[" + Y.nextname.current++ + "]";
				}
			};
			function qe(e) {
				return P[e >> 2] + 4294967296 * N[e + 4 >> 2];
			}
			function Je(e) {
				return (Ye(e.getFullYear()) ? Xe : Ze)[e.getMonth()] + e.getDate() - 1;
			}
			var Ye = function(e) {
				return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
			}, Xe = [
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
			], Ze = [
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
			function Qe(e) {
				var t = Le(e) + 1, n = Dt(t);
				return n && Ke(e, n, t), n;
			}
			function $e() {
				return 2147483648;
			}
			function et() {
				if (!et.strings) {
					var e = {
						USER: "web_user",
						LOGNAME: "web_user",
						PATH: "/",
						PWD: "/",
						HOME: "/home/web_user",
						LANG: ((typeof navigator > "u" ? "undefined" : n(navigator)) == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
						_: ot()
					};
					for (t in at) at[t] === void 0 ? delete e[t] : e[t] = at[t];
					var t, r = [];
					for (t in e) r.push(`${t}=${e[t]}`);
					et.strings = r;
				}
				return et.strings;
			}
			function tt(e) {
				var t;
				ct() || ((t = m.onExit) != null && t.call(m, e), oe = !0), T(e, new Se(e));
			}
			function nt(e, t) {
				tt(e);
			}
			var rt = $e, it = function() {
				return performance.now();
			}, at = {}, ot = function() {
				return w || "./this.program";
			}, st = 0, ct = function() {
				return we || 0 < st;
			};
			function lt(e, t, n, r) {
				for (var i = 0, a = 0; a < n; a++) {
					var o = P[t >> 2], s = P[t + 4 >> 2], o = (t += 8, q.read(e, j, o, s, r));
					if (o < 0) return -1;
					if (i += o, o < s) break;
					r !== void 0 && (r += o);
				}
				return i;
			}
			function ut(e, t) {
				j.set(e, t);
			}
			function dt(e, t, n, r) {
				var i = P[r + 40 >> 2], a = {
					tm_sec: N[r >> 2],
					tm_min: N[r + 4 >> 2],
					tm_hour: N[r + 8 >> 2],
					tm_mday: N[r + 12 >> 2],
					tm_mon: N[r + 16 >> 2],
					tm_year: N[r + 20 >> 2],
					tm_wday: N[r + 24 >> 2],
					tm_yday: N[r + 28 >> 2],
					tm_isdst: N[r + 32 >> 2],
					tm_gmtoff: N[r + 36 >> 2],
					tm_zone: i ? z(i) : ""
				}, o = z(n), s = {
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
							var r = Ye(n.getFullYear()), i = n.getMonth(), r = (r ? vt : yt)[i];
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
						}(Ye(e.tm_year + 1900) ? vt : yt, e.tm_mon - 1), 3);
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
						return (e.tm_wday + 371 - e.tm_yday - 2) % 7 <= 2 && n++, n ? n != 53 || (t = (e.tm_wday + 371 - e.tm_yday) % 7) == 4 || t == 3 && Ye(e.tm_year) || (n = 1) : (n = 52, ((t = (e.tm_wday + 7 - e.tm_yday - 1) % 7) == 4 || t == 5 && Ye(e.tm_year % 400 - 1)) && n++), d(n, 2);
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
				return (r = ze(o = o.replace(/\0\0/g, "%"), !1)).length > t ? 0 : (ut(r, e), r.length - 1);
			}
			function ft(e) {
				return m["_" + e];
			}
			function pt(e, t, n, r, i) {
				var a = {
					string: function(e) {
						var t, n, r = 0;
						return e != null && e !== 0 && (t = Le(e = e) + 1, n = At(t), Ke(e, n, t), r = n), r;
					},
					array: function(e) {
						var t = At(e.length);
						return ut(e, t), t;
					}
				}, e = ft(e), o = [], s = 0;
				if (r) for (var c = 0; c < r.length; c++) {
					var l = a[n[c]];
					l ? (s === 0 && (s = Q()), o[c] = l(r[c])) : o[c] = r[c];
				}
				return e = e = e.apply(null, o), s !== 0 && $(s), e = e, t === "string" ? z(e) : t === "boolean" ? !!e : e;
			}
			function mt(e, t) {
				Ee.set(e, t), Oe[e] = Ee.get(e);
			}
			function ht(e, t, n, r) {
				this.parent = e ||= this, this.mount = e.mount, this.mounted = null, this.id = q.nextInode++, this.name = t, this.mode = n, this.node_ops = {}, this.stream_ops = {}, this.rdev = r;
			}
			var gt, _t, vt = [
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
			], yt = [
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
			], bt = function(e, t) {
				e < 128 ? t.push(e) : t.push(e % 128 | 128, e >> 7);
			}, xt = function(e) {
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
			}, St = function(e, t) {
				var n = e.slice(0, 1), r = e.slice(1), i = {
					i: 127,
					p: 127,
					j: 126,
					f: 125,
					d: 124,
					e: 111
				};
				t.push(96), bt(r.length, t);
				for (var a = 0; a < r.length; ++a) t.push(i[r[a]]);
				n == "v" ? t.push(0) : t.push(1, i[n]);
			}, Ct = function(e, t) {
				if (gt) for (var n = e; n < e + t; n++) {
					var r = B(n);
					r && gt.set(r, n);
				}
			}, wt = [], Tt = (Object.defineProperties(ht.prototype, {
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
					return q.isDir(this.mode);
				} },
				isDevice: { get: function() {
					return q.isChrdev(this.mode);
				} }
			}), q.FSNode = ht, q.createPreloadedFile = function(e, t, n, r, i, a, o, s, c, l) {
				var u, d, f, p, m, h = t ? Fe.resolve(H.join2(e, t)) : e;
				function g(n) {
					function u(n) {
						l?.(), s || q.createDataFile(e, t, n, r, i, c), a?.(), he();
					}
					var d = n, f = h, p = u, m = function() {
						o?.(), he();
					}, g;
					typeof Browser < "u" && Browser.init(), g = !1, Ue.forEach(function(e) {
						g || e.canHandle(f) && (e.handle(d, f, p, m), g = !0);
					}), g || u(n);
				}
				I(), typeof n == "string" ? (u = n, d = function(e) {
					g(e);
				}, f = o, m = p ? "" : `al ${u}`, S(u, function(e) {
					se(e, `Loading data file "${u}" failed (no arrayBuffer).`), d(new Uint8Array(e)), m && he();
				}, function(e) {
					if (!f) throw `Loading data file "${u}" failed.`;
					f();
				}), m && I()) : g(n);
			}, q.staticInit(), m.FS_createPath = q.createPath, m.FS_createDataFile = q.createDataFile, m.FS_createPreloadedFile = q.createPreloadedFile, m.FS_unlink = q.unlink, m.FS_createLazyFile = q.createLazyFile, m.FS_createDevice = q.createDevice, D && G.staticInit(), {
				y: function(e, t, n, r) {
					ge(`Assertion failed: ${z(e)}, at: ` + [
						t ? z(t) : "unknown filename",
						n,
						r ? z(r) : "unknown function"
					]);
				},
				Ke: function(e, t) {
					return B(e)(t);
				},
				p: function(e) {
					return e = new je(e), e.get_caught() || (e.set_caught(!0), ke--), e.set_rethrown(!1), V.push(e), jt(e.excPtr), e.get_exception_ptr();
				},
				v: function() {
					Z(0, 0);
					var e = V.pop();
					Mt(e.excPtr), Ae = 0;
				},
				a: function() {
					return Me([]);
				},
				i: function(e) {
					return Me([e]);
				},
				x: function(e, t) {
					return Me([e, t]);
				},
				Ab: function() {
					var e = V.pop(), t = (e || ge("no exception to throw"), e.excPtr);
					throw e.get_rethrown() || (V.push(e), e.set_rethrown(!0), e.set_caught(!1), ke++), Ae = t;
				},
				B: function(e, t, n) {
					throw new je(e).init(t, n), ke++, Ae = e;
				},
				xc: function() {
					return ke;
				},
				e: function(e) {
					throw Ae ||= e;
				},
				ic: function(e, t) {
					try {
						return e = J.getStr(e), q.chmod(e, t), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				af: function(e, t, n) {
					try {
						var r, i = J.getStreamFromFD(e);
						return i.fd === t ? -28 : ((r = q.getStream(t)) && q.close(r), q.createStream(i, t).fd);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				qc: function(e, t, n, r) {
					try {
						var i, a;
						return t = J.getStr(t), t = J.calculateAt(e, t), -8 & n ? -28 : (i = q.lookupPath(t, { follow: !0 }).node) ? (a = "", 4 & n && (a += "r"), 2 & n && (a += "w"), 1 & n && (a += "x"), a && q.nodePermissions(i, a) ? -2 : 0) : -44;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Rd: function(e, t, n, r, i, a) {
					var o, n = We(n, r), r = We(i, a);
					try {
						return isNaN(n) ? 61 : (o = J.getStreamFromFD(e), q.allocate(o, n, r), 0);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				jc: function(e, t) {
					try {
						return q.fchmod(e, t), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				hc: function(e, t, n) {
					try {
						return q.fchown(e, t, n), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ua: function(e, t, n) {
					J.varargs = n;
					try {
						var r = J.getStreamFromFD(e);
						switch (t) {
							case 0:
								if ((i = J.get()) < 0) return -28;
								for (; q.streams[i];) i++;
								return q.createStream(r, i).fd;
							case 1:
							case 2: return 0;
							case 3: return r.flags;
							case 4:
								var i = J.get();
								return r.flags |= i, 0;
							case 5: return i = J.getp(), te[i + 0 >> 1] = 2, 0;
							case 6:
							case 7: return 0;
							case 16:
							case 8: return -28;
							case 9: return Ge(28), -1;
							default: return -28;
						}
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				lc: function(e) {
					try {
						return J.getStreamFromFD(e), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				je: function(e, t) {
					try {
						var n = J.getStreamFromFD(e);
						return J.doStat(q.stat, n.path, t);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				be: function(e, t, n) {
					t = We(t, n);
					try {
						return isNaN(t) ? 61 : (q.ftruncate(e, t), 0);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				yc: function(e, t) {
					try {
						var n, r;
						return t === 0 ? -28 : (n = q.cwd(), t < (r = Le(n) + 1) ? -68 : (Ke(n, e, t), r));
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				sc: function(e, t, n) {
					try {
						for (var r = J.getStreamFromFD(e), i = (r.getdents ||= q.readdir(r.path), 0), a = q.llseek(r, 0, 1), o = Math.floor(a / 280); o < r.getdents.length && i + 280 <= n;) {
							var s, c, l, u = r.getdents[o];
							c = u === "." ? (s = r.node.id, 4) : u === ".." ? (s = q.lookupPath(r.path, { parent: !0 }).node.id, 4) : (s = (l = q.lookupNode(r.node, u)).id, q.isChrdev(l.mode) ? 2 : q.isDir(l.mode) ? 4 : q.isLink(l.mode) ? 10 : 8), R = [s >>> 0, (L = s, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[t + i >> 2] = R[0], N[t + i + 4 >> 2] = R[1], R = [280 * (o + 1) >>> 0, (L = 280 * (o + 1), 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[t + i + 8 >> 2] = R[0], N[t + i + 12 >> 2] = R[1], te[t + i + 16 >> 1] = 280, j[t + i + 18 | 0] = c, Ke(u, t + i + 19, 256), i += 280, o += 1;
						}
						return q.llseek(r, 280 * o, 0), i;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ue: function(e, t, n) {
					J.varargs = n;
					try {
						var r, i = J.getStreamFromFD(e);
						switch (t) {
							case 21509: return i.tty ? 0 : -59;
							case 21505:
								if (!i.tty) return -59;
								if (i.tty.ops.ioctl_tcgets) {
									var a = i.tty.ops.ioctl_tcgets(i), o = J.getp();
									N[o >> 2] = a.c_iflag || 0, N[o + 4 >> 2] = a.c_oflag || 0, N[o + 8 >> 2] = a.c_cflag || 0, N[o + 12 >> 2] = a.c_lflag || 0;
									for (var s = 0; s < 32; s++) j[o + s + 17 | 0] = a.c_cc[s] || 0;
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
									for (var o = J.getp(), c = N[o >> 2], l = N[o + 4 >> 2], u = N[o + 8 >> 2], d = N[o + 12 >> 2], f = [], s = 0; s < 32; s++) f.push(j[o + s + 17 | 0]);
									return i.tty.ops.ioctl_tcsets(i.tty, t, {
										c_iflag: c,
										c_oflag: l,
										c_cflag: u,
										c_lflag: d,
										c_cc: f
									});
								}
								return 0;
							case 21519: return i.tty ? (o = J.getp(), N[o >> 2] = 0) : -59;
							case 21520: return i.tty ? -28 : -59;
							case 21531: return o = J.getp(), q.ioctl(i, t, o);
							case 21523: return i.tty ? (i.tty.ops.ioctl_tiocgwinsz && (r = i.tty.ops.ioctl_tiocgwinsz(i.tty), o = J.getp(), te[o >> 1] = r[0], te[o + 2 >> 1] = r[1]), 0) : -59;
							case 21524:
							case 21515: return i.tty ? 0 : -59;
							default: return -28;
						}
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Fd: function(e, t) {
					try {
						return e = J.getStr(e), J.doStat(q.lstat, e, t);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				uc: function(e, t, n) {
					try {
						return t = J.getStr(t), t = J.calculateAt(e, t), (t = H.normalize(t))[t.length - 1] === "/" && (t = t.substr(0, t.length - 1)), q.mkdir(t, n, 0), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Qd: function(e, t, n, r) {
					try {
						t = J.getStr(t);
						var i = 256 & r, a = 4096 & r;
						return r &= -6401, t = J.calculateAt(e, t, a), J.doStat(i ? q.lstat : q.stat, t, n);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Sb: function(e, t, n, r) {
					J.varargs = r;
					try {
						t = J.getStr(t), t = J.calculateAt(e, t);
						var i = r ? J.get() : 0;
						return q.open(t, n, i).fd;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				bf: function(e) {
					try {
						if (e == 0) throw new q.ErrnoError(21);
						var t = Y.createPipe();
						return N[e >> 2] = t.readable_fd, N[e + 4 >> 2] = t.writable_fd, 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				gc: function(e, t, n, r) {
					try {
						var i, a, o;
						return t = J.getStr(t), t = J.calculateAt(e, t), r <= 0 ? -28 : (i = q.readlink(t), a = Math.min(r, Le(i)), o = j[n + a], Ke(i, n, r + 1), j[n + a] = o, a);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				vc: function(e, t, n, r) {
					try {
						return t = J.getStr(t), r = J.getStr(r), t = J.calculateAt(e, t), r = J.calculateAt(n, r), q.rename(t, r), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				tc: function(e) {
					try {
						return e = J.getStr(e), q.rmdir(e), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				$d: function(e, t) {
					try {
						return e = J.getStr(e), J.doStat(q.stat, e, t);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				rc: function(e, t, n) {
					try {
						return e = J.getStr(e), N[n + 4 >> 2] = 4096, N[n + 40 >> 2] = 4096, N[n + 8 >> 2] = 1e6, N[n + 12 >> 2] = 5e5, N[n + 16 >> 2] = 5e5, N[n + 20 >> 2] = q.nextInode, N[n + 24 >> 2] = 1e6, N[n + 28 >> 2] = 42, N[n + 44 >> 2] = 2, N[n + 36 >> 2] = 255, 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				wc: function(e, t, n) {
					try {
						return t = J.getStr(t), t = J.calculateAt(e, t), n === 0 ? q.unlink(t) : n === 512 ? q.rmdir(t) : ge("Invalid flags passed to unlinkat"), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				kc: function(e, t, n, r) {
					try {
						var i, a;
						return t = J.getStr(t), t = J.calculateAt(e, t, !0), a = n ? (i = 1e3 * qe(n) + N[n + 8 >> 2] / 1e6, 1e3 * qe(n += 16) + N[n + 8 >> 2] / 1e6) : i = Date.now(), q.utime(t, i, a), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Ie: function() {
					return 1;
				},
				Le: function() {
					we = !1, st = 0;
				},
				Ue: function() {
					throw 1 / 0;
				},
				ge: function(e, t, n) {
					var e = We(e, t), t = /* @__PURE__ */ new Date(1e3 * e), e = (N[n >> 2] = t.getSeconds(), N[n + 4 >> 2] = t.getMinutes(), N[n + 8 >> 2] = t.getHours(), N[n + 12 >> 2] = t.getDate(), N[n + 16 >> 2] = t.getMonth(), N[n + 20 >> 2] = t.getFullYear() - 1900, N[n + 24 >> 2] = t.getDay(), 0 | Je(t)), e = (N[n + 28 >> 2] = e, N[n + 36 >> 2] = -60 * t.getTimezoneOffset(), new Date(t.getFullYear(), 0, 1)), r = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), e = e.getTimezoneOffset(), t = 0 | (r != e && t.getTimezoneOffset() == Math.min(e, r));
					N[n + 32 >> 2] = t;
				},
				he: function(e) {
					t = new Date(N[e + 20 >> 2] + 1900, N[e + 16 >> 2], N[e + 12 >> 2], N[e + 8 >> 2], N[e + 4 >> 2], N[e >> 2], 0), n = N[e + 32 >> 2], r = t.getTimezoneOffset(), o = new Date(t.getFullYear(), 0, 1), i = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), o = o.getTimezoneOffset(), a = Math.min(o, i), n < 0 ? N[e + 32 >> 2] = Number(i != o && a == r) : 0 < n != (a == r) && (o = Math.max(o, i), i = 0 < n ? a : o, t.setTime(t.getTime() + 6e4 * (i - r))), N[e + 24 >> 2] = t.getDay(), n = 0 | Je(t), N[e + 28 >> 2] = n, N[e >> 2] = t.getSeconds(), N[e + 4 >> 2] = t.getMinutes(), N[e + 8 >> 2] = t.getHours(), N[e + 12 >> 2] = t.getDate(), N[e + 16 >> 2] = t.getMonth(), N[e + 20 >> 2] = t.getYear(), a = t.getTime();
					var t, n, r, i, a, o = isNaN(a) ? (Ge(61), -1) : a / 1e3;
					return kt((L = o, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)), o >>> 0;
				},
				Od: function(e, t, n, r, i, a, o, s) {
					var c, l, u, i = We(i, a);
					try {
						return isNaN(i) ? 61 : (c = J.getStreamFromFD(r), u = (l = q.mmap(c, e, i, t, n)).ptr, N[o >> 2] = l.allocated, P[s >> 2] = u, 0);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Pd: function(e, t, n, r, i, a, o) {
					a = We(a, o);
					try {
						if (isNaN(a)) return 61;
						var s = J.getStreamFromFD(i);
						2 & n && J.doMsync(e, s, t, r, a), q.munmap(s);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ud: function(e, t, n) {
					var r = (/* @__PURE__ */ new Date()).getFullYear(), i = new Date(r, 0, 1), r = new Date(r, 6, 1), a = i.getTimezoneOffset(), o = r.getTimezoneOffset(), s = Math.max(a, o);
					function c(e) {
						return e = e.toTimeString().match(/\(([A-Za-z ]+)\)$/), e ? e[1] : "GMT";
					}
					P[e >> 2] = 60 * s, N[t >> 2] = Number(a != o), e = c(i), s = c(r), t = Qe(e), i = Qe(s), o < a ? (P[n >> 2] = t, P[n + 4 >> 2] = i) : (P[n >> 2] = i, P[n + 4 >> 2] = t);
				},
				_: function() {
					ge("");
				},
				$a: function() {
					return Date.now();
				},
				Oe: rt,
				ob: it,
				De: function(e, t, n) {
					return M.copyWithin(e, t, t + n);
				},
				ff: function(e) {
					var t = M.length, n = (e >>>= 0, $e());
					if (!(n < e)) for (var r, i = 1; i <= 4; i *= 2) {
						var a = t * (1 + .2 / i), a = Math.min(a, e + 100663296);
						if (function(e) {
							e = (e - A.buffer.byteLength + 65535) / 65536;
							try {
								return A.grow(e), ce(), 1;
							} catch {}
						}(Math.min(n, (a = Math.max(e, a)) + ((r = 65536) - a % r) % r))) return !0;
					}
					return !1;
				},
				nc: function(e, t) {
					var n = 0;
					return et().forEach(function(r, i) {
						for (var a = t + n, o = (P[e + 4 * i >> 2] = a, r), s = a, c = 0; c < o.length; ++c) j[s++ | 0] = o.charCodeAt(c);
						j[s | 0] = 0, n += r.length + 1;
					}), 0;
				},
				oc: function(e, t) {
					var n = et(), r = (P[e >> 2] = n.length, 0);
					return n.forEach(function(e) {
						return r += e.length + 1;
					}), P[t >> 2] = r, 0;
				},
				wa: nt,
				Sa: function(e) {
					try {
						var t = J.getStreamFromFD(e);
						return q.close(t), 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Yb: function(e, t) {
					try {
						var n = J.getStreamFromFD(e), r = n.tty ? 2 : q.isDir(n.mode) ? 3 : q.isLink(n.mode) ? 7 : 4;
						return j[t | 0] = r, te[t + 2 >> 1] = 0, R = [0, (L = 0, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[t + 8 >> 2] = R[0], N[t + 12 >> 2] = R[1], R = [0, (L = 0, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[t + 16 >> 2] = R[0], N[t + 20 >> 2] = R[1], 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ae: function(e, t, n, r, i, a) {
					var o, s, r = We(r, i);
					try {
						return isNaN(r) ? 61 : (o = J.getStreamFromFD(e), s = lt(o, t, n, r), P[a >> 2] = s, 0);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Gb: function(e, t, n, r) {
					try {
						var i = lt(J.getStreamFromFD(e), t, n);
						return P[r >> 2] = i, 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ie: function(e, t, n, r, i) {
					var a, t = We(t, n);
					try {
						return isNaN(t) ? 61 : (a = J.getStreamFromFD(e), q.llseek(a, t, r), R = [a.position >>> 0, (L = a.position, 1 <= +Math.abs(L) ? 0 < L ? Math.floor(L / 4294967296) >>> 0 : ~~+Math.ceil((L - (~~L >>> 0)) / 4294967296) >>> 0 : 0)], N[i >> 2] = R[0], N[i + 4 >> 2] = R[1], a.getdents && t === 0 && r === 0 && (a.getdents = null), 0);
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				sb: function(e, t, n, r) {
					try {
						var i = function(e, t, n, r) {
							for (var i = 0, a = 0; a < n; a++) {
								var o = P[t >> 2], s = P[t + 4 >> 2], o = (t += 8, q.write(e, j, o, s, r));
								if (o < 0) return -1;
								i += o, r !== void 0 && (r += o);
							}
							return i;
						}(J.getStreamFromFD(e), t, n);
						return P[r >> 2] = i, 0;
					} catch (e) {
						if (q === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				df: function(e, t) {
					return Pe(M.subarray(e, e + t)), 0;
				},
				ac: function(e, t) {
					var n = Q();
					try {
						return B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				cb: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				rb: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				We: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				m: function(e, t) {
					var n = Q();
					try {
						return B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				X: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				u: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Aa: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				A: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				D: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ja: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				qa: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Zb: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Hb: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ua: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ma: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				t: function(e) {
					var t = Q();
					try {
						return B(e)();
					} catch (e) {
						if ($(t), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ia: function(e, t) {
					var n = Q();
					try {
						return B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				xe: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ha: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ma: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ve: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w) {
					var T = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w);
					} catch (e) {
						if ($(T), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ha: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				L: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				T: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				b: function(e, t) {
					var n = Q();
					try {
						return B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				z: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Q: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				S: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				O: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Z: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ca: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ra: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ya: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ge: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				tb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Te: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Me: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b) {
					var x = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b);
					} catch (e) {
						if ($(x), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				$b: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				_a: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Da: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ya: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Wb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				w: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ee: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				c: function(e, t, n) {
					var r = Q();
					try {
						return B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				E: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Vb: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				fa: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ea: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				La: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				hb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if ($(v), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ob: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Rb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ub: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				md: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return bn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Xe: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Tb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ce: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				pa: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Qa: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				V: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ab: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Pb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				_b: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				d: function(e, t, n, r) {
					var i = Q();
					try {
						return B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Y: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				re: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				mb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if ($(g), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ia: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Mb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Nb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ne: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Fa: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				pb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				k: function(e, t, n, r, i) {
					var a = Q();
					try {
						return B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ba: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Se: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ib: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				pe: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Lb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				aa: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ef: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ub: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				n: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Wa: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Fb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ae: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if ($(v), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Be: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if ($(g), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				_e: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				se: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ka: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Pa: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				s: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Fe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				le: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Re: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if ($(_), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				te: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ve: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				F: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				oe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Cb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if ($(_), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				we: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				H: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Pe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Je: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Kb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				M: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ba: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ea: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				la: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ke: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ca: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				gb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Oa: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if ($(g), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				pc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if ($(y), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = Q();
					try {
						return B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if ($(b), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				zc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Q();
					try {
						return cr(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if ($(v), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				hd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = Q();
					try {
						return Dn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if ($(y), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				yd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = Q();
					try {
						return mn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if ($(b), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				zd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Q();
					try {
						return hn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if ($(g), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = Q();
					try {
						return ir(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if ($(_), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Oc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return Xn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Xc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						return Vn(e, t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Yc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						return Bn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Qc: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return Jn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				wd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return Cn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Uc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return Wn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				sd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return $t(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				vd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return xn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Gc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return Xt(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Cd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return Tn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Sd: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return Yt(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Kd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return ln(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Nc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return Zn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Bd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return gn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Rc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return Gn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Vc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return Un(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				qd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return Vt(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ld: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return tn(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				gd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return On(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				td: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return an(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Xd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return qt(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Yd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return Wt(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Wd: function(e, t, n, r, i) {
					var a = Q();
					try {
						return Gt(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				rd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return Ht(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Dc: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return ar(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				pd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return vn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ad: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return Fn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Hd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						return Ln(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Jd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return dn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ad: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						return _n(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				_c: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return In(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				cd: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						return Nn(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Wc: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						return Hn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				id: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return En(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Zd: function(e, t, n, r) {
					var i = Q();
					try {
						return zt(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Pc: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return Yn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				_d: function(e, t, n, r, i) {
					var a = Q();
					try {
						return Lt(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				nd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return Qt(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Vd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return Kt(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Bb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return kn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ac: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return Bt(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Jc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						return tr(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Dd: function(e, t, n) {
					var r = Q();
					try {
						return nn(e, t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ud: function(e, t, n, r) {
					var i = Q();
					try {
						return Ut(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Td: function(e) {
					var t = Q();
					try {
						return Jt(e);
					} catch (e) {
						if ($(t), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				de: function(e, t) {
					var n = Q();
					try {
						return Rt(e, t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ce: function(e, t, n) {
					var r = Q();
					try {
						return It(e, t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Md: function(e, t, n, r) {
					var i = Q();
					try {
						return sn(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Kc: function(e, t, n, r, i) {
					var a = Q();
					try {
						return rr(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				fe: function(e, t, n, r, i) {
					var a = Q();
					try {
						return Ft(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				od: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T) {
					var E = Q();
					try {
						return yn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T);
					} catch (e) {
						if ($(E), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				bd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return Rn(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				$c: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						return zn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ic: function(e, t, n, r) {
					var i = Q();
					try {
						return fn(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Mc: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						return er(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Cc: function(e, t, n, r) {
					var i = Q();
					try {
						return or(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				l: function(e) {
					var t = Q();
					try {
						B(e)();
					} catch (e) {
						if ($(t), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ja: function(e, t) {
					var n = Q();
					try {
						B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ne: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Db: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				g: function(e, t) {
					var n = Q();
					try {
						B(e)(t);
					} catch (e) {
						if ($(n), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				R: function(e, t, n) {
					var r = Q();
					try {
						B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				I: function(e, t, n, r) {
					var i = Q();
					try {
						B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				W: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				da: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				vb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ye: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				fb: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				kb: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				sa: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				N: function(e, t, n, r) {
					var i = Q();
					try {
						B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				lb: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				$: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Eb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				h: function(e, t, n) {
					var r = Q();
					try {
						B(e)(t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				C: function(e, t, n, r) {
					var i = Q();
					try {
						B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				J: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ga: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ta: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Xa: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ye: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				nb: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				bc: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				K: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				eb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				f: function(e, t, n, r) {
					var i = Q();
					try {
						B(e)(t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ka: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				bb: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				cf: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				j: function(e, t, n, r, i) {
					var a = Q();
					try {
						B(e)(t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ra: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				xa: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				db: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ec: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ib: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				wb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ta: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Na: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Qb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				o: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						B(e)(t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x) {
					var S = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x);
					} catch (e) {
						if ($(S), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				zb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if ($(m), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				yb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				q: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						B(e)(t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				G: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						B(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				me: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				U: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				He: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				P: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				na: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if ($(d), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				qb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if ($(f), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				dc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if ($(p), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if ($(h), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ga: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if ($(g), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				cc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = Q();
					try {
						B(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if ($(v), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				xd: function(e, t, n, r, i, a, o, s, c) {
					var l = Q();
					try {
						Sn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if ($(l), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ld: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						cn(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Bc: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						sr(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Id: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						un(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				dd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						Pn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Gd: function(e, t, n, r, i) {
					var a = Q();
					try {
						on(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ec: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						rn(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ee: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						An(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				jd: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						$n(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Zc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						Mn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Nd: function(e, t, n, r) {
					var i = Q();
					try {
						en(e, t, n, r);
					} catch (e) {
						if ($(i), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Hc: function(e, t, n, r, i) {
					var a = Q();
					try {
						Qn(e, t, n, r, i);
					} catch (e) {
						if ($(a), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Sc: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						qn(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				fd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						Zt(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Lc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = Q();
					try {
						nr(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if ($(u), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Tc: function(e, t, n, r, i, a, o) {
					var s = Q();
					try {
						Kn(e, t, n, r, i, a, o);
					} catch (e) {
						if ($(s), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				kd: function(e, t, n, r, i, a) {
					var o = Q();
					try {
						wn(e, t, n, r, i, a);
					} catch (e) {
						if ($(o), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				ed: function(e, t, n, r, i, a, o, s) {
					var c = Q();
					try {
						jn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if ($(c), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				Ed: function(e, t, n) {
					var r = Q();
					try {
						pn(e, t, n);
					} catch (e) {
						if ($(r), e !== e + 0) throw e;
						Z(1, 0);
					}
				},
				r: function(e) {
					return e;
				},
				$e: tt,
				oa: dt,
				mc: function(e, t, n, r, i) {
					return dt(e, t, n, r);
				}
			}), X = function() {
				var e, n, r, i = { a: Tt };
				function a(e, t) {
					return X = e.exports, A = X.gf, ce(), Ee = X.hh, e = X.hf, ue.unshift(e), he(), X;
				}
				if (I(), m.instantiateWasm) try {
					return m.instantiateWasm(i, a);
				} catch (e) {
					ae(`Module.instantiateWasm callback failed with error: ${e}`), t(e);
				}
				return e = _e, n = i, r = function(e) {
					a(e.instance);
				}, (k || typeof WebAssembly.instantiateStreaming != "function" || ve(e) || ye(e) || D || typeof fetch != "function" ? xe(e, n, r) : fetch(e, { credentials: "same-origin" }).then(function(t) {
					return WebAssembly.instantiateStreaming(t, n).then(r, function(t) {
						return ae(`wasm streaming compile failed: ${t}`), ae("falling back to ArrayBuffer instantiation"), xe(e, n, r);
					});
				})).catch(t), {};
			}(), Et = (m._CPLSetConfigOption = function(e, t) {
				return (m._CPLSetConfigOption = X.jf)(e, t);
			}, m._CPLSetThreadLocalConfigOption = function(e, t) {
				return (m._CPLSetThreadLocalConfigOption = X.kf)(e, t);
			}, m._CPLError = function(e, t, n, r) {
				return (m._CPLError = X.lf)(e, t, n, r);
			}, m._CPLErrorReset = function() {
				return (m._CPLErrorReset = X.mf)();
			}, m._CPLGetLastErrorNo = function() {
				return (m._CPLGetLastErrorNo = X.nf)();
			}, m._CPLGetLastErrorType = function() {
				return (m._CPLGetLastErrorType = X.of)();
			}, m._CPLGetLastErrorMsg = function() {
				return (m._CPLGetLastErrorMsg = X.pf)();
			}, m._CPLQuietErrorHandler = function(e, t, n) {
				return (m._CPLQuietErrorHandler = X.qf)(e, t, n);
			}, m._CPLSetErrorHandler = function(e) {
				return (m._CPLSetErrorHandler = X.rf)(e);
			}, m._CSLCount = function(e) {
				return (m._CSLCount = X.sf)(e);
			}, m._CPLAtof = function(e) {
				return (m._CPLAtof = X.tf)(e);
			}, m._GDALSuggestedWarpOutput = function(e, t, n, r, i, a) {
				return (m._GDALSuggestedWarpOutput = X.uf)(e, t, n, r, i, a);
			}, m._GDALGenImgProjTransform = function(e, t, n, r, i, a, o) {
				return (m._GDALGenImgProjTransform = X.vf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateGenImgProjTransformer = X.wf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer2 = function(e, t, n) {
				return (m._GDALCreateGenImgProjTransformer2 = X.xf)(e, t, n);
			}, m._GDALDestroyGenImgProjTransformer = function(e) {
				return (m._GDALDestroyGenImgProjTransformer = X.yf)(e);
			}, m._GDALInvGeoTransform = function(e, t) {
				return (m._GDALInvGeoTransform = X.zf)(e, t);
			}, m._GDALReprojectImage = function(e, t, n, r, i, a, o, s, c, l) {
				return (m._GDALReprojectImage = X.Af)(e, t, n, r, i, a, o, s, c, l);
			}, m._OSRNewSpatialReference = function(e) {
				return (m._OSRNewSpatialReference = X.Bf)(e);
			}, m._OSRDestroySpatialReference = function(e) {
				return (m._OSRDestroySpatialReference = X.Cf)(e);
			}, m._OSRExportToWkt = function(e, t) {
				return (m._OSRExportToWkt = X.Df)(e, t);
			}, m._OSRSetFromUserInput = function(e, t) {
				return (m._OSRSetFromUserInput = X.Ef)(e, t);
			}, m._OSRImportFromEPSG = function(e, t) {
				return (m._OSRImportFromEPSG = X.Ff)(e, t);
			}, m._OSRSetAxisMappingStrategy = function(e, t) {
				return (m._OSRSetAxisMappingStrategy = X.Gf)(e, t);
			}, m._OCTDestroyCoordinateTransformation = function(e) {
				return (m._OCTDestroyCoordinateTransformation = X.Hf)(e);
			}, m._OCTNewCoordinateTransformation = function(e, t) {
				return (m._OCTNewCoordinateTransformation = X.If)(e, t);
			}, m._OCTTransform = function(e, t, n, r, i) {
				return (m._OCTTransform = X.Jf)(e, t, n, r, i);
			}, m._GDALAllRegister = function() {
				return (m._GDALAllRegister = X.Kf)();
			}, m._OGRGetDriverCount = function() {
				return (m._OGRGetDriverCount = X.Lf)();
			}, m._OGRGetDriver = function(e) {
				return (m._OGRGetDriver = X.Mf)(e);
			}, m._OGR_L_GetFeatureCount = function(e, t) {
				return (m._OGR_L_GetFeatureCount = X.Nf)(e, t);
			}, m._OGR_L_GetName = function(e) {
				return (m._OGR_L_GetName = X.Of)(e);
			}, m._OGR_DS_GetLayerCount = function(e) {
				return (m._OGR_DS_GetLayerCount = X.Pf)(e);
			}, m._OGR_DS_GetLayer = function(e, t) {
				return (m._OGR_DS_GetLayer = X.Qf)(e, t);
			}, m._OGR_DS_GetName = function(e) {
				return (m._OGR_DS_GetName = X.Rf)(e);
			}, m._OGR_DS_GetDriver = function(e) {
				return (m._OGR_DS_GetDriver = X.Sf)(e);
			}, m._OGR_Dr_GetName = function(e) {
				return (m._OGR_Dr_GetName = X.Tf)(e);
			}, m._GDALCreate = function(e, t, n, r, i, a, o) {
				return (m._GDALCreate = X.Uf)(e, t, n, r, i, a, o);
			}, m._GDALCreateCopy = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateCopy = X.Vf)(e, t, n, r, i, a, o);
			}, m._GDALGetDriverShortName = function(e) {
				return (m._GDALGetDriverShortName = X.Wf)(e);
			}, m._GDALGetDriverLongName = function(e) {
				return (m._GDALGetDriverLongName = X.Xf)(e);
			}, m._GDALGetDriverCount = function() {
				return (m._GDALGetDriverCount = X.Yf)();
			}, m._GDALGetDriver = function(e) {
				return (m._GDALGetDriver = X.Zf)(e);
			}, m._GDALGetDriverByName = function(e) {
				return (m._GDALGetDriverByName = X._f)(e);
			}, m._GDALGetRasterXSize = function(e) {
				return (m._GDALGetRasterXSize = X.$f)(e);
			}, m._GDALGetRasterYSize = function(e) {
				return (m._GDALGetRasterYSize = X.ag)(e);
			}, m._GDALGetRasterBand = function(e, t) {
				return (m._GDALGetRasterBand = X.bg)(e, t);
			}, m._GDALGetRasterCount = function(e) {
				return (m._GDALGetRasterCount = X.cg)(e);
			}, m._GDALGetSpatialRef = function(e) {
				return (m._GDALGetSpatialRef = X.dg)(e);
			}, m._GDALGetProjectionRef = function(e) {
				return (m._GDALGetProjectionRef = X.eg)(e);
			}, m._GDALSetProjection = function(e, t) {
				return (m._GDALSetProjection = X.fg)(e, t);
			}, m._GDALGetGeoTransform = function(e, t) {
				return (m._GDALGetGeoTransform = X.gg)(e, t);
			}, m._GDALSetGeoTransform = function(e, t) {
				return (m._GDALSetGeoTransform = X.hg)(e, t);
			}, m._GDALGetDatasetDriver = function(e) {
				return (m._GDALGetDatasetDriver = X.ig)(e);
			}, m._GDALGetFileList = function(e) {
				return (m._GDALGetFileList = X.jg)(e);
			}, m._GDALOpen = function(e, t) {
				return (m._GDALOpen = X.kg)(e, t);
			}, m._GDALOpenEx = function(e, t, n, r, i) {
				return (m._GDALOpenEx = X.lg)(e, t, n, r, i);
			}, m._GDALClose = function(e) {
				return (m._GDALClose = X.mg)(e);
			}, m._GDALDatasetGetLayerCount = function(e) {
				return (m._GDALDatasetGetLayerCount = X.ng)(e);
			}, m._GDALDatasetGetLayer = function(e, t) {
				return (m._GDALDatasetGetLayer = X.og)(e, t);
			}, m._GDALGetRasterDataType = function(e) {
				return (m._GDALGetRasterDataType = X.pg)(e);
			}, m._GDALGetRasterNoDataValue = function(e, t) {
				return (m._GDALGetRasterNoDataValue = X.qg)(e, t);
			}, m._GDALGetRasterMaximum = function(e, t) {
				return (m._GDALGetRasterMaximum = X.rg)(e, t);
			}, m._GDALGetRasterMinimum = function(e, t) {
				return (m._GDALGetRasterMinimum = X.sg)(e, t);
			}, m._GDALGetRasterStatistics = function(e, t, n, r, i, a, o) {
				return (m._GDALGetRasterStatistics = X.tg)(e, t, n, r, i, a, o);
			}, m._GDALSetCacheMax = function(e) {
				return (m._GDALSetCacheMax = X.ug)(e);
			}, m._GDALGetDescription = function(e) {
				return (m._GDALGetDescription = X.vg)(e);
			}, m._GDALGetMetadataItem = function(e, t, n) {
				return (m._GDALGetMetadataItem = X.wg)(e, t, n);
			}, m._GDALInfo = function(e, t) {
				return (m._GDALInfo = X.xg)(e, t);
			}, m._GDALInfoOptionsNew = function(e, t) {
				return (m._GDALInfoOptionsNew = X.yg)(e, t);
			}, m._GDALInfoOptionsFree = function(e) {
				return (m._GDALInfoOptionsFree = X.zg)(e);
			}, m._GDALBuildVRT = function(e, t, n, r, i, a) {
				return (m._GDALBuildVRT = X.Ag)(e, t, n, r, i, a);
			}, m._GDALBuildVRTOptionsFree = function(e) {
				return (m._GDALBuildVRTOptionsFree = X.Bg)(e);
			}, m._GDALBuildVRTOptionsNew = function(e, t) {
				return (m._GDALBuildVRTOptionsNew = X.Cg)(e, t);
			}, m._GDALTranslate = function(e, t, n, r) {
				return (m._GDALTranslate = X.Dg)(e, t, n, r);
			}, m._GDALTranslateOptionsNew = function(e, t) {
				return (m._GDALTranslateOptionsNew = X.Eg)(e, t);
			}, m._GDALTranslateOptionsFree = function(e) {
				return (m._GDALTranslateOptionsFree = X.Fg)(e);
			}, m._GDALRasterize = function(e, t, n, r, i) {
				return (m._GDALRasterize = X.Gg)(e, t, n, r, i);
			}, m._GDALRasterizeOptionsNew = function(e, t) {
				return (m._GDALRasterizeOptionsNew = X.Hg)(e, t);
			}, m._GDALRasterizeOptionsFree = function(e) {
				return (m._GDALRasterizeOptionsFree = X.Ig)(e);
			}, m._GDALWarp = function(e, t, n, r, i, a) {
				return (m._GDALWarp = X.Jg)(e, t, n, r, i, a);
			}, m._GDALWarpAppOptionsNew = function(e, t) {
				return (m._GDALWarpAppOptionsNew = X.Kg)(e, t);
			}, m._GDALWarpAppOptionsFree = function(e) {
				return (m._GDALWarpAppOptionsFree = X.Lg)(e);
			}, m._GDALWarpAppOptionsSetProgress = function(e, t, n) {
				return (m._GDALWarpAppOptionsSetProgress = X.Mg)(e, t, n);
			}, m._GDALVectorInfoOptionsFree = function(e) {
				return (m._GDALVectorInfoOptionsFree = X.Ng)(e);
			}, m._GDALVectorInfo = function(e, t) {
				return (m._GDALVectorInfo = X.Og)(e, t);
			}, m._GDALVectorInfoOptionsNew = function(e, t) {
				return (m._GDALVectorInfoOptionsNew = X.Pg)(e, t);
			}, m._GDALVectorTranslate = function(e, t, n, r, i, a) {
				return (m._GDALVectorTranslate = X.Qg)(e, t, n, r, i, a);
			}, m._GDALVectorTranslateOptionsNew = function(e, t) {
				return (m._GDALVectorTranslateOptionsNew = X.Rg)(e, t);
			}, m._GDALVectorTranslateOptionsFree = function(e) {
				return (m._GDALVectorTranslateOptionsFree = X.Sg)(e);
			}, m._GDALDEMProcessing = function(e, t, n, r, i, a) {
				return (m._GDALDEMProcessing = X.Tg)(e, t, n, r, i, a);
			}, m._GDALDEMProcessingOptionsNew = function(e, t) {
				return (m._GDALDEMProcessingOptionsNew = X.Ug)(e, t);
			}, m._GDALDEMProcessingOptionsFree = function(e) {
				return (m._GDALDEMProcessingOptionsFree = X.Vg)(e);
			}, function() {
				return (Et = X.Wg)();
			}), Dt = m._malloc = function(e) {
				return (Dt = m._malloc = X.Xg)(e);
			}, Ot = (m._free = function(e) {
				return (m._free = X.Yg)(e);
			}, function(e, t) {
				return (Ot = X.Zg)(e, t);
			}), Z = function(e, t) {
				return (Z = X._g)(e, t);
			}, kt = function(e) {
				return (kt = X.$g)(e);
			}, Q = function() {
				return (Q = X.ah)();
			}, $ = function(e) {
				return ($ = X.bh)(e);
			}, At = function(e) {
				return (At = X.ch)(e);
			}, jt = function(e) {
				return (jt = X.dh)(e);
			}, Mt = function(e) {
				return (Mt = X.eh)(e);
			}, Nt = function(e, t, n) {
				return (Nt = X.fh)(e, t, n);
			}, Pt = function(e) {
				return (Pt = X.gh)(e);
			}, Ft = m.dynCall_jiiii = function(e, t, n, r, i) {
				return (Ft = m.dynCall_jiiii = X.ih)(e, t, n, r, i);
			}, It = m.dynCall_jii = function(e, t, n) {
				return (It = m.dynCall_jii = X.jh)(e, t, n);
			}, Lt = m.dynCall_iiji = function(e, t, n, r, i) {
				return (Lt = m.dynCall_iiji = X.kh)(e, t, n, r, i);
			}, Rt = m.dynCall_ji = function(e, t) {
				return (Rt = m.dynCall_ji = X.lh)(e, t);
			}, zt = m.dynCall_iij = function(e, t, n, r) {
				return (zt = m.dynCall_iij = X.mh)(e, t, n, r);
			}, Bt = m.dynCall_iijj = function(e, t, n, r, i, a) {
				return (Bt = m.dynCall_iijj = X.nh)(e, t, n, r, i, a);
			}, Vt = m.dynCall_iiiij = function(e, t, n, r, i, a) {
				return (Vt = m.dynCall_iiiij = X.oh)(e, t, n, r, i, a);
			}, Ht = m.dynCall_iiiji = function(e, t, n, r, i, a) {
				return (Ht = m.dynCall_iiiji = X.ph)(e, t, n, r, i, a);
			}, Ut = m.dynCall_iji = function(e, t, n, r) {
				return (Ut = m.dynCall_iji = X.qh)(e, t, n, r);
			}, Wt = m.dynCall_iiiijjjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Wt = m.dynCall_iiiijjjii = X.rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Gt = m.dynCall_iiij = function(e, t, n, r, i) {
				return (Gt = m.dynCall_iiij = X.sh)(e, t, n, r, i);
			}, Kt = m.dynCall_iijiiii = function(e, t, n, r, i, a, o, s) {
				return (Kt = m.dynCall_iijiiii = X.th)(e, t, n, r, i, a, o, s);
			}, qt = m.dynCall_iiiijjji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (qt = m.dynCall_iiiijjji = X.uh)(e, t, n, r, i, a, o, s, c, l, u);
			}, Jt = m.dynCall_j = function(e) {
				return (Jt = m.dynCall_j = X.vh)(e);
			}, Yt = m.dynCall_iiiiij = function(e, t, n, r, i, a, o) {
				return (Yt = m.dynCall_iiiiij = X.wh)(e, t, n, r, i, a, o);
			}, Xt = m.dynCall_iiiiiijj = function(e, t, n, r, i, a, o, s, c, l) {
				return (Xt = m.dynCall_iiiiiijj = X.xh)(e, t, n, r, i, a, o, s, c, l);
			}, Zt = m.dynCall_vijii = function(e, t, n, r, i, a) {
				return (Zt = m.dynCall_vijii = X.yh)(e, t, n, r, i, a);
			}, Qt = m.dynCall_iijii = function(e, t, n, r, i, a) {
				return (Qt = m.dynCall_iijii = X.zh)(e, t, n, r, i, a);
			}, $t = m.dynCall_iiiiiij = function(e, t, n, r, i, a, o, s) {
				return ($t = m.dynCall_iiiiiij = X.Ah)(e, t, n, r, i, a, o, s);
			}, en = m.dynCall_vij = function(e, t, n, r) {
				return (en = m.dynCall_vij = X.Bh)(e, t, n, r);
			}, tn = m.dynCall_iiiiji = function(e, t, n, r, i, a, o) {
				return (tn = m.dynCall_iiiiji = X.Ch)(e, t, n, r, i, a, o);
			}, nn = m.dynCall_ij = function(e, t, n) {
				return (nn = m.dynCall_ij = X.Dh)(e, t, n);
			}, rn = m.dynCall_viiji = function(e, t, n, r, i, a) {
				return (rn = m.dynCall_viiji = X.Eh)(e, t, n, r, i, a);
			}, an = m.dynCall_iiiijji = function(e, t, n, r, i, a, o, s, c) {
				return (an = m.dynCall_iiiijji = X.Fh)(e, t, n, r, i, a, o, s, c);
			}, on = m.dynCall_viij = function(e, t, n, r, i) {
				return (on = m.dynCall_viij = X.Gh)(e, t, n, r, i);
			}, sn = m.dynCall_jiii = function(e, t, n, r) {
				return (sn = m.dynCall_jiii = X.Hh)(e, t, n, r);
			}, cn = m.dynCall_viiiij = function(e, t, n, r, i, a, o) {
				return (cn = m.dynCall_viiiij = X.Ih)(e, t, n, r, i, a, o);
			}, ln = m.dynCall_iiiiiji = function(e, t, n, r, i, a, o, s) {
				return (ln = m.dynCall_iiiiiji = X.Jh)(e, t, n, r, i, a, o, s);
			}, un = m.dynCall_viiiji = function(e, t, n, r, i, a, o) {
				return (un = m.dynCall_viiiji = X.Kh)(e, t, n, r, i, a, o);
			}, dn = m.dynCall_iiijiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (dn = m.dynCall_iiijiiiiii = X.Lh)(e, t, n, r, i, a, o, s, c, l, u);
			}, fn = m.dynCall_jij = function(e, t, n, r) {
				return (fn = m.dynCall_jij = X.Mh)(e, t, n, r);
			}, pn = m.dynCall_vj = function(e, t, n) {
				return (pn = m.dynCall_vj = X.Nh)(e, t, n);
			}, mn = m.dynCall_iiiiiiiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b) {
				return (mn = m.dynCall_iiiiiiiiiiiiijjji = X.Oh)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b);
			}, hn = m.dynCall_iiiiiiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g) {
				return (hn = m.dynCall_iiiiiiiiiiijji = X.Ph)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g);
			}, gn = m.dynCall_iiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (gn = m.dynCall_iiiiijiiiii = X.Qh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, _n = m.dynCall_iiijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (_n = m.dynCall_iiijiiiiiii = X.Rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, vn = m.dynCall_iiijiii = function(e, t, n, r, i, a, o, s) {
				return (vn = m.dynCall_iiijiii = X.Sh)(e, t, n, r, i, a, o, s);
			}, yn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, S, C, w, T, E) {
				return (yn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = X.Th)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, S, C, w, T, E);
			}, bn = m.dynCall_iiiddddji = function(e, t, n, r, i, a, o, s, c, l) {
				return (bn = m.dynCall_iiiddddji = X.Uh)(e, t, n, r, i, a, o, s, c, l);
			}, xn = m.dynCall_iiiiiijii = function(e, t, n, r, i, a, o, s, c, l) {
				return (xn = m.dynCall_iiiiiijii = X.Vh)(e, t, n, r, i, a, o, s, c, l);
			}, Sn = m.dynCall_viiiiiji = function(e, t, n, r, i, a, o, s, c) {
				return (Sn = m.dynCall_viiiiiji = X.Wh)(e, t, n, r, i, a, o, s, c);
			}, Cn = m.dynCall_iiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Cn = m.dynCall_iiiiiiijiii = X.Xh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, wn = m.dynCall_vijj = function(e, t, n, r, i, a) {
				return (wn = m.dynCall_vijj = X.Yh)(e, t, n, r, i, a);
			}, Tn = m.dynCall_iiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Tn = m.dynCall_iiiiiijjii = X.Zh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, En = m.dynCall_iiijjiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (En = m.dynCall_iiijjiji = X._h)(e, t, n, r, i, a, o, s, c, l, u);
			}, Dn = m.dynCall_iiiiiiiiiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y) {
				return (Dn = m.dynCall_iiiiiiiiiiiiijjii = X.$h)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y);
			}, On = m.dynCall_iiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (On = m.dynCall_iiiijiiiii = X.ai)(e, t, n, r, i, a, o, s, c, l, u);
			}, kn = m.dynCall_iijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (kn = m.dynCall_iijiiiiiii = X.bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, An = m.dynCall_viijj = function(e, t, n, r, i, a, o) {
				return (An = m.dynCall_viijj = X.ci)(e, t, n, r, i, a, o);
			}, jn = m.dynCall_vijjj = function(e, t, n, r, i, a, o, s) {
				return (jn = m.dynCall_vijjj = X.di)(e, t, n, r, i, a, o, s);
			}, Mn = m.dynCall_viijjji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Mn = m.dynCall_viijjji = X.ei)(e, t, n, r, i, a, o, s, c, l);
			}, Nn = m.dynCall_iiijj = function(e, t, n, r, i, a, o) {
				return (Nn = m.dynCall_iiijj = X.fi)(e, t, n, r, i, a, o);
			}, Pn = m.dynCall_viiijj = function(e, t, n, r, i, a, o, s) {
				return (Pn = m.dynCall_viiijj = X.gi)(e, t, n, r, i, a, o, s);
			}, Fn = m.dynCall_iiijiiii = function(e, t, n, r, i, a, o, s, c) {
				return (Fn = m.dynCall_iiijiiii = X.hi)(e, t, n, r, i, a, o, s, c);
			}, In = m.dynCall_iiijiiiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (In = m.dynCall_iiijiiiji = X.ii)(e, t, n, r, i, a, o, s, c, l, u);
			}, Ln = m.dynCall_iiijiiiii = function(e, t, n, r, i, a, o, s, c, l) {
				return (Ln = m.dynCall_iiijiiiii = X.ji)(e, t, n, r, i, a, o, s, c, l);
			}, Rn = m.dynCall_jiiji = function(e, t, n, r, i, a) {
				return (Rn = m.dynCall_jiiji = X.ki)(e, t, n, r, i, a);
			}, zn = m.dynCall_jiijji = function(e, t, n, r, i, a, o, s) {
				return (zn = m.dynCall_jiijji = X.li)(e, t, n, r, i, a, o, s);
			}, Bn = m.dynCall_iiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h) {
				return (Bn = m.dynCall_iiiiiiiijjji = X.mi)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h);
			}, Vn = m.dynCall_iiiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
				return (Vn = m.dynCall_iiiiiiiijiii = X.ni)(e, t, n, r, i, a, o, s, c, l, u, d, f);
			}, Hn = m.dynCall_iiijjii = function(e, t, n, r, i, a, o, s, c) {
				return (Hn = m.dynCall_iiijjii = X.oi)(e, t, n, r, i, a, o, s, c);
			}, Un = m.dynCall_iiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Un = m.dynCall_iiiiijjii = X.pi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Wn = m.dynCall_iiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Wn = m.dynCall_iiiiiiijji = X.qi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Gn = m.dynCall_iiiiijji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Gn = m.dynCall_iiiiijji = X.ri)(e, t, n, r, i, a, o, s, c, l);
			}, Kn = m.dynCall_vijiii = function(e, t, n, r, i, a, o) {
				return (Kn = m.dynCall_vijiii = X.si)(e, t, n, r, i, a, o);
			}, qn = m.dynCall_vijid = function(e, t, n, r, i, a) {
				return (qn = m.dynCall_vijid = X.ti)(e, t, n, r, i, a);
			}, Jn = m.dynCall_iiiiiiij = function(e, t, n, r, i, a, o, s, c) {
				return (Jn = m.dynCall_iiiiiiij = X.ui)(e, t, n, r, i, a, o, s, c);
			}, Yn = m.dynCall_iijdddd = function(e, t, n, r, i, a, o, s) {
				return (Yn = m.dynCall_iijdddd = X.vi)(e, t, n, r, i, a, o, s);
			}, Xn = m.dynCall_iiiiiiiijii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Xn = m.dynCall_iiiiiiiijii = X.wi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Zn = m.dynCall_iiiiijiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Zn = m.dynCall_iiiiijiiii = X.xi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Qn = m.dynCall_viji = function(e, t, n, r, i) {
				return (Qn = m.dynCall_viji = X.yi)(e, t, n, r, i);
			}, $n = m.dynCall_viijji = function(e, t, n, r, i, a, o, s) {
				return ($n = m.dynCall_viijji = X.zi)(e, t, n, r, i, a, o, s);
			}, er = m.dynCall_jijj = function(e, t, n, r, i, a) {
				return (er = m.dynCall_jijj = X.Ai)(e, t, n, r, i, a);
			}, tr = m.dynCall_iijjjddi = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (tr = m.dynCall_iijjjddi = X.Bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, nr = m.dynCall_vijiidddi = function(e, t, n, r, i, a, o, s, c, l) {
				return (nr = m.dynCall_vijiidddi = X.Ci)(e, t, n, r, i, a, o, s, c, l);
			}, rr = m.dynCall_jiiid = function(e, t, n, r, i) {
				return (rr = m.dynCall_jiiid = X.Di)(e, t, n, r, i);
			}, ir = m.dynCall_iiiiiiiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _) {
				return (ir = m.dynCall_iiiiiiiiiijiiiii = X.Ei)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _);
			}, ar = m.dynCall_iiijii = function(e, t, n, r, i, a, o) {
				return (ar = m.dynCall_iiijii = X.Fi)(e, t, n, r, i, a, o);
			}, or = m.dynCall_jji = function(e, t, n, r) {
				return (or = m.dynCall_jji = X.Gi)(e, t, n, r);
			}, sr = m.dynCall_viiij = function(e, t, n, r, i, a) {
				return (sr = m.dynCall_viiij = X.Hi)(e, t, n, r, i, a);
			}, cr = m.dynCall_iiiiiiiiiiiiiijj = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v) {
				return (cr = m.dynCall_iiiiiiiiiiiiiijj = X.Ii)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v);
			};
			function lr() {
				function t() {
					_t || (_t = !0, m.calledRun = !0, oe) || (m.noFSInit || q.init.initialized || q.init(), q.ignorePermissions = !1, Y.root = q.mount(Y, {}, null), Ce(ue), e(m), m.onRuntimeInitialized && m.onRuntimeInitialized(), pe());
				}
				0 < F || (fe(), 0 < F) || (m.setStatus ? (m.setStatus("Running..."), setTimeout(function() {
					setTimeout(function() {
						m.setStatus("");
					}, 1), t();
				}, 1)) : t());
			}
			if (m.addRunDependency = I, m.removeRunDependency = he, m.FS_createPath = q.createPath, m.FS_createLazyFile = q.createLazyFile, m.FS_createDevice = q.createDevice, m.ENV = at, m.ccall = pt, m.cwrap = function(e, t, n, r) {
				var i = !n || n.every(function(e) {
					return e === "number" || e === "boolean";
				});
				return t !== "string" && i && !r ? ft(e) : function() {
					return pt(e, t, n, arguments);
				};
			}, m.addFunction = function(e, t) {
				n = e, gt || (gt = /* @__PURE__ */ new WeakMap(), Ct(0, Ee.length));
				var n = gt.get(n) || 0;
				if (n) return n;
				var r, n = function() {
					if (wt.length) return wt.pop();
					try {
						Ee.grow(1);
					} catch (e) {
						throw e instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e;
					}
					return Ee.length - 1;
				}();
				try {
					mt(n, e);
				} catch (a) {
					if (!(a instanceof TypeError)) throw a;
					r = e, t = t;
					var i = typeof WebAssembly.Function == "function" ? new WebAssembly.Function(xt(t), r) : (St(t, t = [1]), bt(t.length, i = [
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
					mt(n, i);
				}
				return gt.set(e, n), n;
			}, m.setValue = function(e, t) {
				var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : "i8";
				switch (n = n.endsWith("*") ? "*" : n) {
					case "i1":
					case "i8":
						j[e | 0] = t;
						break;
					case "i16":
						te[e >> 1] = t;
						break;
					case "i32":
						N[e >> 2] = t;
						break;
					case "i64": ge("to do setValue(i64) use WASM_BIGINT");
					case "float":
						ne[e >> 2] = t;
						break;
					case "double":
						re[e >> 3] = t;
						break;
					case "*":
						P[e >> 2] = t;
						break;
					default: ge(`invalid type for setValue: ${n}`);
				}
			}, m.getValue = function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : "i8";
				switch (t = t.endsWith("*") ? "*" : t) {
					case "i1":
					case "i8": return j[e | 0];
					case "i16": return te[e >> 1];
					case "i32": return N[e >> 2];
					case "i64": ge("to do getValue(i64) use WASM_BIGINT");
					case "float": return ne[e >> 2];
					case "double": return re[e >> 3];
					case "*": return P[e >> 2];
					default: ge(`invalid type for getValue: ${t}`);
				}
			}, m.UTF8ToString = z, m.stringToUTF8 = Ke, m.lengthBytesUTF8 = Le, m.FS_createPreloadedFile = q.createPreloadedFile, m.FS = q, m.FS_createDataFile = q.createDataFile, m.FS_unlink = q.unlink, m.MEMFS = U, m.WORKERFS = K, m.NODEFS = G, me = function e() {
				_t || lr(), _t || (me = e);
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
		function S(e) {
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
		function C(e) {
			b.Module._free(e.ptr), e.ptrArray.forEach(function(e) {
				b.Module._free(e);
			});
		}
		var w = "/input", T = "/output", E = T, _ = {}, m = u(Object.freeze({
			__proto__: null,
			default: {}
		})), ee = u(Object.freeze({
			__proto__: null,
			default: {}
		})), D = _, O = (D.parser = function(e, t) {
			return new k(e, t);
		}, D.SAXParser = k, D.SAXStream = M, D.createStream = function(e, t) {
			return new M(e, t);
		}, D.MAX_BUFFER_LENGTH = 65536, [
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
		function k(e, t) {
			if (!(this instanceof k)) return new k(e, t);
			for (var n = this, r = n, i = 0, a = O.length; i < a; i++) r[O[i]] = "";
			n.q = n.c = "", n.bufferCheckPosition = D.MAX_BUFFER_LENGTH, n.opt = t || {}, n.opt.lowercase = n.opt.lowercase || n.opt.lowercasetags, n.looseCase = n.opt.lowercase ? "toLowerCase" : "toUpperCase", n.tags = [], n.closed = n.closedRoot = n.sawRoot = !1, n.tag = n.error = null, n.strict = !!e, n.noscript = !(!e && !n.opt.noscript), n.state = F.BEGIN, n.strictEntities = n.opt.strictEntities, n.ENTITIES = n.strictEntities ? Object.create(D.XML_ENTITIES) : Object.create(D.ENTITIES), n.attribList = [], n.opt.xmlns && (n.ns = Object.create(re)), n.trackPosition = !1 !== n.opt.position, n.trackPosition && (n.position = n.line = n.column = 0), me(n, "onready");
		}
		D.EVENTS = [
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
		}), k.prototype = {
			end: function() {
				L(this);
			},
			write: function(e) {
				var t = this;
				if (this.error) throw this.error;
				if (t.closed) return _e(t, "Cannot write after close. Assign an onready handler.");
				if (e === null) return L(t);
				typeof e == "object" && (e = e.toString());
				for (var n, r, i = 0, a = ""; a = we(e, i++), t.c = a;) switch (t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++), t.state) {
					case F.BEGIN:
						if (t.state = F.BEGIN_WHITESPACE, a === "﻿") continue;
						Ce(t, a);
						continue;
					case F.BEGIN_WHITESPACE:
						Ce(t, a);
						continue;
					case F.TEXT:
						if (t.sawRoot && !t.closedRoot) {
							for (var o = i - 1; a && a !== "<" && a !== "&";) (a = we(e, i++)) && t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++);
							t.textNode += e.substring(o, i - 1);
						}
						a !== "<" || t.sawRoot && t.closedRoot && !t.strict ? (ce(a) || t.sawRoot && !t.closedRoot || R(t, "Text data outside of root node."), a === "&" ? t.state = F.TEXT_ENTITY : t.textNode += a) : (t.state = F.OPEN_WAKA, t.startTagPosition = t.position);
						continue;
					case F.SCRIPT:
						a === "<" ? t.state = F.SCRIPT_ENDING : t.script += a;
						continue;
					case F.SCRIPT_ENDING:
						a === "/" ? t.state = F.CLOSE_TAG : (t.script += "<" + a, t.state = F.SCRIPT);
						continue;
					case F.OPEN_WAKA:
						a === "!" ? (t.state = F.SGML_DECL, t.sgmlDecl = "") : ce(a) || (ue(ie, a) ? (t.state = F.OPEN_TAG, t.tagName = a) : a === "/" ? (t.state = F.CLOSE_TAG, t.tagName = "") : a === "?" ? (t.state = F.PROC_INST, t.procInstName = t.procInstBody = "") : (R(t, "Unencoded <"), t.startTagPosition + 1 < t.position && (o = t.position - t.startTagPosition, a = Array(o).join(" ") + a), t.textNode += "<" + a, t.state = F.TEXT));
						continue;
					case F.SGML_DECL:
						(t.sgmlDecl + a).toUpperCase() === te ? (I(t, "onopencdata"), t.state = F.CDATA, t.sgmlDecl = "", t.cdata = "") : t.sgmlDecl + a === "--" ? (t.state = F.COMMENT, t.comment = "", t.sgmlDecl = "") : (t.sgmlDecl + a).toUpperCase() === N ? (t.state = F.DOCTYPE, (t.doctype || t.sawRoot) && R(t, "Inappropriately located doctype declaration"), t.doctype = "", t.sgmlDecl = "") : a === ">" ? (I(t, "onsgmldeclaration", t.sgmlDecl), t.sgmlDecl = "", t.state = F.TEXT) : (le(a) && (t.state = F.SGML_DECL_QUOTED), t.sgmlDecl += a);
						continue;
					case F.SGML_DECL_QUOTED:
						a === t.q && (t.state = F.SGML_DECL, t.q = ""), t.sgmlDecl += a;
						continue;
					case F.DOCTYPE:
						a === ">" ? (t.state = F.TEXT, I(t, "ondoctype", t.doctype), t.doctype = !0) : (t.doctype += a, a === "[" ? t.state = F.DOCTYPE_DTD : le(a) && (t.state = F.DOCTYPE_QUOTED, t.q = a));
						continue;
					case F.DOCTYPE_QUOTED:
						t.doctype += a, a === t.q && (t.q = "", t.state = F.DOCTYPE);
						continue;
					case F.DOCTYPE_DTD:
						t.doctype += a, a === "]" ? t.state = F.DOCTYPE : le(a) && (t.state = F.DOCTYPE_DTD_QUOTED, t.q = a);
						continue;
					case F.DOCTYPE_DTD_QUOTED:
						t.doctype += a, a === t.q && (t.state = F.DOCTYPE_DTD, t.q = "");
						continue;
					case F.COMMENT:
						a === "-" ? t.state = F.COMMENT_ENDING : t.comment += a;
						continue;
					case F.COMMENT_ENDING:
						a === "-" ? (t.state = F.COMMENT_ENDED, t.comment = ge(t.opt, t.comment), t.comment && I(t, "oncomment", t.comment), t.comment = "") : (t.comment += "-" + a, t.state = F.COMMENT);
						continue;
					case F.COMMENT_ENDED:
						a === ">" ? t.state = F.TEXT : (R(t, "Malformed comment"), t.comment += "--" + a, t.state = F.COMMENT);
						continue;
					case F.CDATA:
						a === "]" ? t.state = F.CDATA_ENDING : t.cdata += a;
						continue;
					case F.CDATA_ENDING:
						a === "]" ? t.state = F.CDATA_ENDING_2 : (t.cdata += "]" + a, t.state = F.CDATA);
						continue;
					case F.CDATA_ENDING_2:
						a === ">" ? (t.cdata && I(t, "oncdata", t.cdata), I(t, "onclosecdata"), t.cdata = "", t.state = F.TEXT) : a === "]" ? t.cdata += "]" : (t.cdata += "]]" + a, t.state = F.CDATA);
						continue;
					case F.PROC_INST:
						a === "?" ? t.state = F.PROC_INST_ENDING : ce(a) ? t.state = F.PROC_INST_BODY : t.procInstName += a;
						continue;
					case F.PROC_INST_BODY:
						if (!t.procInstBody && ce(a)) continue;
						a === "?" ? t.state = F.PROC_INST_ENDING : t.procInstBody += a;
						continue;
					case F.PROC_INST_ENDING:
						a === ">" ? (I(t, "onprocessinginstruction", {
							name: t.procInstName,
							body: t.procInstBody
						}), t.procInstName = t.procInstBody = "", t.state = F.TEXT) : (t.procInstBody += "?" + a, t.state = F.PROC_INST_BODY);
						continue;
					case F.OPEN_TAG:
						ue(ae, a) ? t.tagName += a : (function(e) {
							e.strict || (e.tagName = e.tagName[e.looseCase]());
							var t = e.tags[e.tags.length - 1] || e, n = e.tag = {
								name: e.tagName,
								attributes: {}
							};
							e.opt.xmlns && (n.ns = t.ns), e.attribList.length = 0, I(e, "onopentagstart", n);
						}(t), a === ">" ? be(t) : a === "/" ? t.state = F.OPEN_TAG_SLASH : (ce(a) || R(t, "Invalid character in tag name"), t.state = F.ATTRIB));
						continue;
					case F.OPEN_TAG_SLASH:
						a === ">" ? (be(t, !0), xe(t)) : (R(t, "Forward-slash in opening tag not followed by >"), t.state = F.ATTRIB);
						continue;
					case F.ATTRIB:
						if (ce(a)) continue;
						a === ">" ? be(t) : a === "/" ? t.state = F.OPEN_TAG_SLASH : ue(ie, a) ? (t.attribName = a, t.attribValue = "", t.state = F.ATTRIB_NAME) : R(t, "Invalid attribute name");
						continue;
					case F.ATTRIB_NAME:
						a === "=" ? t.state = F.ATTRIB_VALUE : a === ">" ? (R(t, "Attribute without value"), t.attribValue = t.attribName, ye(t), be(t)) : ce(a) ? t.state = F.ATTRIB_NAME_SAW_WHITE : ue(ae, a) ? t.attribName += a : R(t, "Invalid attribute name");
						continue;
					case F.ATTRIB_NAME_SAW_WHITE:
						if (a === "=") t.state = F.ATTRIB_VALUE;
						else {
							if (ce(a)) continue;
							R(t, "Attribute without value"), t.tag.attributes[t.attribName] = "", t.attribValue = "", I(t, "onattribute", {
								name: t.attribName,
								value: ""
							}), t.attribName = "", a === ">" ? be(t) : ue(ie, a) ? (t.attribName = a, t.state = F.ATTRIB_NAME) : (R(t, "Invalid attribute name"), t.state = F.ATTRIB);
						}
						continue;
					case F.ATTRIB_VALUE:
						if (ce(a)) continue;
						le(a) ? (t.q = a, t.state = F.ATTRIB_VALUE_QUOTED) : (R(t, "Unquoted attribute value"), t.state = F.ATTRIB_VALUE_UNQUOTED, t.attribValue = a);
						continue;
					case F.ATTRIB_VALUE_QUOTED:
						if (a !== t.q) {
							a === "&" ? t.state = F.ATTRIB_VALUE_ENTITY_Q : t.attribValue += a;
							continue;
						}
						ye(t), t.q = "", t.state = F.ATTRIB_VALUE_CLOSED;
						continue;
					case F.ATTRIB_VALUE_CLOSED:
						ce(a) ? t.state = F.ATTRIB : a === ">" ? be(t) : a === "/" ? t.state = F.OPEN_TAG_SLASH : ue(ie, a) ? (R(t, "No whitespace between attributes"), t.attribName = a, t.attribValue = "", t.state = F.ATTRIB_NAME) : R(t, "Invalid attribute name");
						continue;
					case F.ATTRIB_VALUE_UNQUOTED:
						if (!function(e) {
							return e === ">" || ce(e);
						}(a)) {
							a === "&" ? t.state = F.ATTRIB_VALUE_ENTITY_U : t.attribValue += a;
							continue;
						}
						ye(t), a === ">" ? be(t) : t.state = F.ATTRIB;
						continue;
					case F.CLOSE_TAG:
						if (t.tagName) a === ">" ? xe(t) : ue(ae, a) ? t.tagName += a : t.script ? (t.script += "</" + t.tagName, t.tagName = "", t.state = F.SCRIPT) : (ce(a) || R(t, "Invalid tagname in closing tag"), t.state = F.CLOSE_TAG_SAW_WHITE);
						else {
							if (ce(a)) continue;
							(function(e, t) {
								return !ue(e, t);
							})(ie, a) ? t.script ? (t.script += "</" + a, t.state = F.SCRIPT) : R(t, "Invalid tagname in closing tag.") : t.tagName = a;
						}
						continue;
					case F.CLOSE_TAG_SAW_WHITE:
						if (ce(a)) continue;
						a === ">" ? xe(t) : R(t, "Invalid characters in closing tag");
						continue;
					case F.TEXT_ENTITY:
					case F.ATTRIB_VALUE_ENTITY_Q:
					case F.ATTRIB_VALUE_ENTITY_U:
						switch (t.state) {
							case F.TEXT_ENTITY:
								n = F.TEXT, r = "textNode";
								break;
							case F.ATTRIB_VALUE_ENTITY_Q:
								n = F.ATTRIB_VALUE_QUOTED, r = "attribValue";
								break;
							case F.ATTRIB_VALUE_ENTITY_U: n = F.ATTRIB_VALUE_UNQUOTED, r = "attribValue";
						}
						var s;
						a === ";" ? t.opt.unparsedEntities ? (s = Se(t), t.entity = "", t.state = n, t.write(s)) : (t[r] += Se(t), t.entity = "", t.state = n) : ue(t.entity.length ? se : oe, a) ? t.entity += a : (R(t, "Invalid character in entity name"), t[r] += "&" + t.entity + a, t.entity = "", t.state = n);
						continue;
					default: throw Error(t, "Unknown state: " + t.state);
				}
				return t.position >= t.bufferCheckPosition && function(e) {
					for (var t = Math.max(D.MAX_BUFFER_LENGTH, 10), n = 0, r = 0, i = O.length; r < i; r++) {
						var a = e[O[r]].length;
						if (t < a) switch (O[r]) {
							case "textNode":
								he(e);
								break;
							case "cdata":
								I(e, "oncdata", e.cdata), e.cdata = "";
								break;
							case "script":
								I(e, "onscript", e.script), e.script = "";
								break;
							default: _e(e, "Max buffer length exceeded: " + O[r]);
						}
						n = Math.max(n, a);
					}
					e.bufferCheckPosition = D.MAX_BUFFER_LENGTH - n + e.position;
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
				he(e = this), e.cdata !== "" && (I(e, "oncdata", e.cdata), e.cdata = ""), e.script !== "" && (I(e, "onscript", e.script), e.script = "");
			}
		};
		try {
			A = m.Stream;
		} catch {
			A = function() {};
		}
		var A = A || function() {}, j = D.EVENTS.filter(function(e) {
			return e !== "error" && e !== "end";
		});
		function M(e, t) {
			if (!(this instanceof M)) return new M(e, t);
			A.apply(this), this._parser = new k(e, t), this.writable = !0, this.readable = !0;
			var n = this;
			this._parser.onend = function() {
				n.emit("end");
			}, this._parser.onerror = function(e) {
				n.emit("error", e), n._parser.error = null;
			}, this._decoder = null, j.forEach(function(e) {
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
		(M.prototype = Object.create(A.prototype, { constructor: { value: M } })).write = function(e) {
			var t;
			return typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(e) && (this._decoder ||= (t = ee.StringDecoder, new t("utf8")), e = this._decoder.write(e)), this._parser.write(e.toString()), this.emit("data", e), !0;
		}, M.prototype.end = function(e) {
			return e && e.length && this.write(e), this._parser.end(), !0;
		}, M.prototype.on = function(e, t) {
			var n = this;
			return n._parser["on" + e] || j.indexOf(e) === -1 || (n._parser["on" + e] = function() {
				var t = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
				t.splice(0, 0, e), n.emit.apply(n, t);
			}), A.prototype.on.call(n, e, t);
		};
		var te = "[CDATA[", N = "DOCTYPE", P = "http://www.w3.org/XML/1998/namespace", ne = "http://www.w3.org/2000/xmlns/", re = {
			xml: P,
			xmlns: ne
		}, ie = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, ae = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, oe = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, se = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		function ce(e) {
			return e === " " || e === "\n" || e === "\r" || e === "	";
		}
		function le(e) {
			return e === "\"" || e === "'";
		}
		function ue(e, t) {
			return e.test(t);
		}
		var de, fe, pe, F = 0;
		for (de in D.STATE = {
			BEGIN: F++,
			BEGIN_WHITESPACE: F++,
			TEXT: F++,
			TEXT_ENTITY: F++,
			OPEN_WAKA: F++,
			SGML_DECL: F++,
			SGML_DECL_QUOTED: F++,
			DOCTYPE: F++,
			DOCTYPE_QUOTED: F++,
			DOCTYPE_DTD: F++,
			DOCTYPE_DTD_QUOTED: F++,
			COMMENT_STARTING: F++,
			COMMENT: F++,
			COMMENT_ENDING: F++,
			COMMENT_ENDED: F++,
			CDATA: F++,
			CDATA_ENDING: F++,
			CDATA_ENDING_2: F++,
			PROC_INST: F++,
			PROC_INST_BODY: F++,
			PROC_INST_ENDING: F++,
			OPEN_TAG: F++,
			OPEN_TAG_SLASH: F++,
			ATTRIB: F++,
			ATTRIB_NAME: F++,
			ATTRIB_NAME_SAW_WHITE: F++,
			ATTRIB_VALUE: F++,
			ATTRIB_VALUE_QUOTED: F++,
			ATTRIB_VALUE_CLOSED: F++,
			ATTRIB_VALUE_UNQUOTED: F++,
			ATTRIB_VALUE_ENTITY_Q: F++,
			ATTRIB_VALUE_ENTITY_U: F++,
			CLOSE_TAG: F++,
			CLOSE_TAG_SAW_WHITE: F++,
			SCRIPT: F++,
			SCRIPT_ENDING: F++
		}, D.XML_ENTITIES = {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'"
		}, D.ENTITIES = {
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
		}, Object.keys(D.ENTITIES).forEach(function(e) {
			var t = D.ENTITIES[e], t = typeof t == "number" ? String.fromCharCode(t) : t;
			D.ENTITIES[e] = t;
		}), D.STATE) D.STATE[D.STATE[de]] = de;
		function me(e, t, n) {
			e[t] && e[t](n);
		}
		function I(e, t, n) {
			e.textNode && he(e), me(e, t, n);
		}
		function he(e) {
			e.textNode = ge(e.opt, e.textNode), e.textNode && me(e, "ontext", e.textNode), e.textNode = "";
		}
		function ge(e, t) {
			return e.trim && (t = t.trim()), t = e.normalize ? t.replace(/\s+/g, " ") : t;
		}
		function _e(e, t) {
			return he(e), e.trackPosition && (t += "\nLine: " + e.line + "\nColumn: " + e.column + "\nChar: " + e.c), t = Error(t), e.error = t, me(e, "onerror", t), e;
		}
		function L(e) {
			return e.sawRoot && !e.closedRoot && R(e, "Unclosed root tag"), e.state !== F.BEGIN && e.state !== F.BEGIN_WHITESPACE && e.state !== F.TEXT && _e(e, "Unexpected end"), he(e), e.c = "", e.closed = !0, me(e, "onend"), k.call(e, e.strict, e.opt), e;
		}
		function R(e, t) {
			if (typeof e != "object" || !(e instanceof k)) throw Error("bad call to strictFail");
			e.strict && _e(e, t);
		}
		function ve(e, t) {
			var n = e.indexOf(":") < 0 ? ["", e] : e.split(":"), r = n[0], n = n[1];
			return t && e === "xmlns" && (r = "xmlns", n = ""), {
				prefix: r,
				local: n
			};
		}
		function ye(e) {
			var t, n, r;
			e.strict || (e.attribName = e.attribName[e.looseCase]()), e.attribList.indexOf(e.attribName) !== -1 || e.tag.attributes.hasOwnProperty(e.attribName) || (e.opt.xmlns ? (n = (t = ve(e.attribName, !0)).prefix, t = t.local, n === "xmlns" && (t === "xml" && e.attribValue !== P ? R(e, "xml: prefix must be bound to " + P + "\nActual: " + e.attribValue) : t === "xmlns" && e.attribValue !== ne ? R(e, "xmlns: prefix must be bound to " + ne + "\nActual: " + e.attribValue) : (n = e.tag, r = e.tags[e.tags.length - 1] || e, n.ns === r.ns && (n.ns = Object.create(r.ns)), n.ns[t] = e.attribValue)), e.attribList.push([e.attribName, e.attribValue])) : (e.tag.attributes[e.attribName] = e.attribValue, I(e, "onattribute", {
				name: e.attribName,
				value: e.attribValue
			}))), e.attribName = e.attribValue = "";
		}
		function be(e, t) {
			if (e.opt.xmlns) {
				var n = e.tag, r = ve(e.tagName), r = (n.prefix = r.prefix, n.local = r.local, n.uri = n.ns[r.prefix] || "", n.prefix && !n.uri && (R(e, "Unbound namespace prefix: " + JSON.stringify(e.tagName)), n.uri = r.prefix), e.tags[e.tags.length - 1] || e);
				n.ns && r.ns !== n.ns && Object.keys(n.ns).forEach(function(t) {
					I(e, "onopennamespace", {
						prefix: t,
						uri: n.ns[t]
					});
				});
				for (var i = 0, a = e.attribList.length; i < a; i++) {
					var o = e.attribList[i], s = o[0], o = o[1], c = ve(s, !0), l = c.prefix, c = c.local, u = l !== "" && n.ns[l] || "", o = {
						name: s,
						value: o,
						prefix: l,
						local: c,
						uri: u
					};
					l && l !== "xmlns" && !u && (R(e, "Unbound namespace prefix: " + JSON.stringify(l)), o.uri = l), e.tag.attributes[s] = o, I(e, "onattribute", o);
				}
				e.attribList.length = 0;
			}
			e.tag.isSelfClosing = !!t, e.sawRoot = !0, e.tags.push(e.tag), I(e, "onopentag", e.tag), t || (e.state = e.noscript || e.tagName.toLowerCase() !== "script" ? F.TEXT : F.SCRIPT, e.tag = null, e.tagName = ""), e.attribName = e.attribValue = "", e.attribList.length = 0;
		}
		function xe(e) {
			if (e.tagName) {
				if (e.script) {
					if (e.tagName !== "script") return e.script += "</" + e.tagName + ">", e.tagName = "", void (e.state = F.SCRIPT);
					I(e, "onscript", e.script), e.script = "";
				}
				for (var t = e.tags.length, n = e.tagName, r = n = e.strict ? n : n[e.looseCase](); t-- && e.tags[t].name !== r;) R(e, "Unexpected close tag");
				if (t < 0) R(e, "Unmatched closing tag: " + e.tagName), e.textNode += "</" + e.tagName + ">";
				else {
					e.tagName = n;
					for (var i = e.tags.length; i-- > t;) {
						var a, o = e.tag = e.tags.pop();
						for (a in e.tagName = e.tag.name, I(e, "onclosetag", e.tagName), o.ns) o.ns[a];
						var s = e.tags[e.tags.length - 1] || e;
						e.opt.xmlns && o.ns !== s.ns && Object.keys(o.ns).forEach(function(t) {
							var n = o.ns[t];
							I(e, "onclosenamespace", {
								prefix: t,
								uri: n
							});
						});
					}
					t === 0 && (e.closedRoot = !0), e.tagName = e.attribValue = e.attribName = "", e.attribList.length = 0;
				}
			} else R(e, "Weird empty close tag."), e.textNode += "</>";
			e.state = F.TEXT;
		}
		function Se(e) {
			var t, n = e.entity, r = n.toLowerCase(), i = "";
			return e.ENTITIES[n] || e.ENTITIES[r] || ((n = r).charAt(0) === "#" && (i = n.charAt(1) === "x" ? (n = n.slice(2), (t = parseInt(n, 16)).toString(16)) : (n = n.slice(1), (t = parseInt(n, 10)).toString(10))), n = n.replace(/^0+/, ""), isNaN(t) || i.toLowerCase() !== n ? (R(e, "Invalid character entity"), "&" + e.entity + ";") : String.fromCodePoint(t));
		}
		function Ce(e, t) {
			t === "<" ? (e.state = F.OPEN_WAKA, e.startTagPosition = e.position) : ce(t) || (R(e, "Non-whitespace before first tag."), e.textNode = t, e.state = F.TEXT);
		}
		function we(e, t) {
			var n = "";
			return n = t < e.length ? e.charAt(t) : n;
		}
		function Te() {
			var e = [], t = -1, n = arguments.length;
			if (!n) return "";
			for (var r = ""; ++t < n;) {
				var i = Number(arguments[t]);
				if (!isFinite(i) || i < 0 || 1114111 < i || pe(i) !== i) throw RangeError("Invalid code point: " + i);
				i <= 65535 ? e.push(i) : e.push(55296 + ((i -= 65536) >> 10), i % 1024 + 56320), (t + 1 === n || 16384 < e.length) && (r += fe.apply(null, e), e.length = 0);
			}
			return r;
		}
		F = D.STATE, String.fromCodePoint || (fe = String.fromCharCode, pe = Math.floor, Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
			value: Te,
			configurable: !0,
			writable: !0
		}) : String.fromCodePoint = Te);
		var z, B, m = function(e) {
			return Array.isArray ? Array.isArray(e) : Object.prototype.toString.call(e) === "[object Array]";
		}, Ee = m, De = {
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
				"alwaysArray" in e && (typeof e.alwaysArray == "boolean" || Ee(e.alwaysArray)) || (e.alwaysArray = !1);
			},
			ensureKeyExists: function(e, t) {
				e + "Key" in t && typeof t[e + "Key"] == "string" || (t[e + "Key"] = t.compact ? "_" + e : e);
			},
			checkFnExists: function(e, t) {
				return e + "Fn" in t;
			}
		}, Oe = _, V = De, ke = m;
		function Ae(e) {
			var t, n = Number(e);
			return isNaN(n) ? (t = e.toLowerCase()) === "true" || t !== "false" && e : n;
		}
		function je(e, t) {
			var n, r;
			if (z.compact) {
				if (!B[z[e + "Key"]] && (ke(z.alwaysArray) ? z.alwaysArray.indexOf(z[e + "Key"]) !== -1 : z.alwaysArray) && (B[z[e + "Key"]] = []), B[z[e + "Key"]] && !ke(B[z[e + "Key"]]) && (B[z[e + "Key"]] = [B[z[e + "Key"]]]), e + "Fn" in z && typeof t == "string" && (t = z[e + "Fn"](t, B)), e === "instruction" && ("instructionFn" in z || "instructionNameFn" in z)) for (n in t) t.hasOwnProperty(n) && ("instructionFn" in z ? t[n] = z.instructionFn(t[n], n, B) : (r = t[n], delete t[n], t[z.instructionNameFn(n, r, B)] = r));
				ke(B[z[e + "Key"]]) ? B[z[e + "Key"]].push(t) : B[z[e + "Key"]] = t;
			} else {
				B[z.elementsKey] || (B[z.elementsKey] = []);
				var i = {};
				if ((i[z.typeKey] = e) === "instruction") {
					for (n in t) if (t.hasOwnProperty(n)) break;
					i[z.nameKey] = "instructionNameFn" in z ? z.instructionNameFn(n, t, B) : n, z.instructionHasAttributes ? (i[z.attributesKey] = t[n][z.attributesKey], "instructionFn" in z && (i[z.attributesKey] = z.instructionFn(i[z.attributesKey], n, B))) : ("instructionFn" in z && (t[n] = z.instructionFn(t[n], n, B)), i[z.instructionKey] = t[n]);
				} else e + "Fn" in z && (t = z[e + "Fn"](t, B)), i[z[e + "Key"]] = t;
				z.addParent && (i[z.parentKey] = B), B[z.elementsKey].push(i);
			}
		}
		function Me(e) {
			var t, n;
			if ("attributesFn" in z && (e &&= z.attributesFn(e, B)), (z.trim || "attributeValueFn" in z || "attributeNameFn" in z || z.nativeTypeAttributes) && e) for (t in e) e.hasOwnProperty(t) && (z.trim && (e[t] = e[t].trim()), z.nativeTypeAttributes && (e[t] = Ae(e[t])), "attributeValueFn" in z && (e[t] = z.attributeValueFn(e[t], t, B)), "attributeNameFn" in z) && (n = e[t], delete e[t], e[z.attributeNameFn(t, e[t], B)] = n);
			return e;
		}
		function H(e) {
			var t, n = {};
			if (e.body && (e.name.toLowerCase() === "xml" || z.instructionHasAttributes)) {
				for (var r, i = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\w+))\s*/g; (r = i.exec(e.body)) !== null;) n[r[1]] = r[2] || r[3] || r[4];
				n = Me(n);
			}
			e.name.toLowerCase() === "xml" ? z.ignoreDeclaration || (B[z.declarationKey] = {}, Object.keys(n).length && (B[z.declarationKey][z.attributesKey] = n), z.addParent && (B[z.declarationKey][z.parentKey] = B)) : z.ignoreInstruction || (z.trim && (e.body = e.body.trim()), t = {}, z.instructionHasAttributes && Object.keys(n).length ? (t[e.name] = {}, t[e.name][z.attributesKey] = n) : t[e.name] = e.body, je("instruction", t));
		}
		function Ne(e, t) {
			if (typeof e == "object" && (t = e.attributes, e = e.name), t = Me(t), "elementNameFn" in z && (e = z.elementNameFn(e, B)), z.compact) {
				var n, r = {};
				if (!z.ignoreAttributes && t && Object.keys(t).length) for (n in r[z.attributesKey] = {}, t) t.hasOwnProperty(n) && (r[z.attributesKey][n] = t[n]);
				e in B || (ke(z.alwaysArray) ? z.alwaysArray.indexOf(e) === -1 : !z.alwaysArray) || (B[e] = []), B[e] && !ke(B[e]) && (B[e] = [B[e]]), ke(B[e]) ? B[e].push(r) : B[e] = r;
			} else B[z.elementsKey] || (B[z.elementsKey] = []), (r = {})[z.typeKey] = "element", r[z.nameKey] = e, !z.ignoreAttributes && t && Object.keys(t).length && (r[z.attributesKey] = t), z.alwaysChildren && (r[z.elementsKey] = []), B[z.elementsKey].push(r);
			r[z.parentKey] = B, B = r;
		}
		function Pe(e) {
			z.ignoreText || (e.trim() || z.captureSpacesBetweenElements) && (z.trim && (e = e.trim()), z.nativeType && (e = Ae(e)), je("text", e = z.sanitize ? e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : e));
		}
		function Fe(e) {
			z.ignoreComment || je("comment", e = z.trim ? e.trim() : e);
		}
		function Ie(e) {
			var t = B[z.parentKey];
			z.addParent || delete B[z.parentKey], B = t;
		}
		function Le(e) {
			z.ignoreCdata || je("cdata", e = z.trim ? e.trim() : e);
		}
		function Re(e) {
			z.ignoreDoctype || (e = e.replace(/^ /, ""), je("doctype", e = z.trim ? e.trim() : e));
		}
		function ze(e) {
			e.note = e;
		}
		function Be(e, t) {
			var n = Oe.parser(!0, {}), r = {};
			return B = r, z = V.copyOptions(t), V.ensureFlagExists("ignoreDeclaration", z), V.ensureFlagExists("ignoreInstruction", z), V.ensureFlagExists("ignoreAttributes", z), V.ensureFlagExists("ignoreText", z), V.ensureFlagExists("ignoreComment", z), V.ensureFlagExists("ignoreCdata", z), V.ensureFlagExists("ignoreDoctype", z), V.ensureFlagExists("compact", z), V.ensureFlagExists("alwaysChildren", z), V.ensureFlagExists("addParent", z), V.ensureFlagExists("trim", z), V.ensureFlagExists("nativeType", z), V.ensureFlagExists("nativeTypeAttributes", z), V.ensureFlagExists("sanitize", z), V.ensureFlagExists("instructionHasAttributes", z), V.ensureFlagExists("captureSpacesBetweenElements", z), V.ensureAlwaysArrayExists(z), V.ensureKeyExists("declaration", z), V.ensureKeyExists("instruction", z), V.ensureKeyExists("attributes", z), V.ensureKeyExists("text", z), V.ensureKeyExists("comment", z), V.ensureKeyExists("cdata", z), V.ensureKeyExists("doctype", z), V.ensureKeyExists("type", z), V.ensureKeyExists("name", z), V.ensureKeyExists("elements", z), V.ensureKeyExists("parent", z), V.checkFnExists("doctype", z), V.checkFnExists("instruction", z), V.checkFnExists("cdata", z), V.checkFnExists("comment", z), V.checkFnExists("text", z), V.checkFnExists("instructionName", z), V.checkFnExists("elementName", z), V.checkFnExists("attributeName", z), V.checkFnExists("attributeValue", z), V.checkFnExists("attributes", z), n.opt = { strictEntities: !0 }, n.onopentag = Ne, n.ontext = Pe, n.oncomment = Fe, n.onclosetag = Ie, n.onerror = ze, n.oncdata = Le, n.ondoctype = Re, n.onprocessinginstruction = H, n.write(e).close(), r[z.elementsKey] && (t = r[z.elementsKey], delete r[z.elementsKey], r[z.elementsKey] = t, delete r.text), r;
		}
		var Ve = De, He = Be, U, Ue, W = De, G = m;
		function K(e, t, n) {
			return (!n && e.spaces ? "\n" : "") + Array(t + 1).join(e.spaces);
		}
		function q(e, t, n) {
			if (t.ignoreAttributes) return "";
			var r, i, a, o, s = [];
			for (r in e = "attributesFn" in t ? t.attributesFn(e, Ue, U) : e) e.hasOwnProperty(r) && e[r] !== null && e[r] !== void 0 && (o = t.noQuotesForNativeAttributes && typeof e[r] != "string" ? "" : "\"", i = (i = "" + e[r]).replace(/"/g, "&quot;"), a = "attributeNameFn" in t ? t.attributeNameFn(r, i, Ue, U) : r, s.push(t.spaces && t.indentAttributes ? K(t, n + 1, !1) : " "), s.push(a + "=" + o + ("attributeValueFn" in t ? t.attributeValueFn(i, r, Ue, U) : i) + o));
			return e && Object.keys(e).length && t.spaces && t.indentAttributes && s.push(K(t, n, !1)), s.join("");
		}
		function J(e, t, n) {
			return U = e, Ue = "xml", t.ignoreDeclaration ? "" : "<?xml" + q(e[t.attributesKey], t, n) + "?>";
		}
		function We(e, t, n) {
			if (t.ignoreInstruction) return "";
			for (var r in e) if (e.hasOwnProperty(r)) break;
			var i = "instructionNameFn" in t ? t.instructionNameFn(r, e[r], Ue, U) : r;
			return typeof e[r] == "object" ? "<?" + (Ue = i) + q((U = e)[r][t.attributesKey], t, n) + "?>" : (n = e[r] || "", "<?" + i + ((n = "instructionFn" in t ? t.instructionFn(n, r, Ue, U) : n) ? " " + n : "") + "?>");
		}
		function Ge(e, t) {
			return t.ignoreComment ? "" : "<!--" + ("commentFn" in t ? t.commentFn(e, Ue, U) : e) + "-->";
		}
		function Ke(e, t) {
			return t.ignoreCdata ? "" : "<![CDATA[" + ("cdataFn" in t ? t.cdataFn(e, Ue, U) : e.replace("]]>", "]]]]><![CDATA[>")) + "]]>";
		}
		function Y(e, t) {
			return t.ignoreDoctype ? "" : "<!DOCTYPE " + ("doctypeFn" in t ? t.doctypeFn(e, Ue, U) : e) + ">";
		}
		function qe(e, t) {
			return t.ignoreText ? "" : (e = (e = (e = "" + e).replace(/&amp;/g, "&")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "textFn" in t ? t.textFn(e, Ue, U) : e);
		}
		function Je(e, t, n) {
			Ue = (U = e).name;
			var r = [], i = "elementNameFn" in t ? t.elementNameFn(e.name, e) : e.name, a = (r.push("<" + i), e[t.attributesKey] && r.push(q(e[t.attributesKey], t, n)), e[t.elementsKey] && e[t.elementsKey].length || e[t.attributesKey] && e[t.attributesKey]["xml:space"] === "preserve");
			return (a ||= "fullTagEmptyElementFn" in t ? t.fullTagEmptyElementFn(e.name, e) : t.fullTagEmptyElement) ? (r.push(">"), e[t.elementsKey] && e[t.elementsKey].length && (r.push(Ye(e[t.elementsKey], t, n + 1)), Ue = (U = e).name), r.push(t.spaces && function(e, t) {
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
		function Ye(e, t, n, r) {
			return e.reduce(function(e, i) {
				var a = K(t, n, r && !e);
				switch (i.type) {
					case "element": return e + a + Je(i, t, n);
					case "comment": return e + a + Ge(i[t.commentKey], t);
					case "doctype": return e + a + Y(i[t.doctypeKey], t);
					case "cdata": return e + (t.indentCdata ? a : "") + Ke(i[t.cdataKey], t);
					case "text": return e + (t.indentText ? a : "") + qe(i[t.textKey], t);
					case "instruction":
						var o = {};
						return o[i[t.nameKey]] = i[t.attributesKey] ? i : i[t.instructionKey], e + (t.indentInstruction ? a : "") + We(o, t, n);
				}
			}, "");
		}
		function Xe(e, t, n) {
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
		function Ze(e, t, n, r) {
			var i, a, o, s = [];
			for (a in e) if (e.hasOwnProperty(a)) for (o = G(e[a]) ? e[a] : [e[a]], i = 0; i < o.length; ++i) {
				switch (a) {
					case t.declarationKey:
						s.push(J(o[i], t, n));
						break;
					case t.instructionKey:
						s.push((t.indentInstruction ? K(t, n, r) : "") + We(o[i], t, n));
						break;
					case t.attributesKey:
					case t.parentKey: break;
					case t.textKey:
						s.push((t.indentText ? K(t, n, r) : "") + qe(o[i], t));
						break;
					case t.cdataKey:
						s.push((t.indentCdata ? K(t, n, r) : "") + Ke(o[i], t));
						break;
					case t.doctypeKey:
						s.push(K(t, n, r) + Y(o[i], t));
						break;
					case t.commentKey:
						s.push(K(t, n, r) + Ge(o[i], t));
						break;
					default: s.push(K(t, n, r) + function(e, t, n, r, i) {
						U = e, Ue = t;
						var a = "elementNameFn" in n ? n.elementNameFn(t, e) : t;
						if (e == null || e === "") return "fullTagEmptyElementFn" in n && n.fullTagEmptyElementFn(t, e) || n.fullTagEmptyElement ? "<" + a + "></" + a + ">" : "<" + a + "/>";
						var o = [];
						if (t) {
							if (o.push("<" + a), typeof e != "object") return o.push(">" + qe(e, n) + "</" + a + ">"), o.join("");
							e[n.attributesKey] && o.push(q(e[n.attributesKey], n, r));
							var s = Xe(e, n, !0) || e[n.attributesKey] && e[n.attributesKey]["xml:space"] === "preserve";
							if (!(s ||= "fullTagEmptyElementFn" in n ? n.fullTagEmptyElementFn(t, e) : n.fullTagEmptyElement)) return o.push("/>"), o.join("");
							o.push(">");
						}
						return o.push(Ze(e, n, r + 1, !1)), U = e, (Ue = t) && o.push((i ? K(n, r, !1) : "") + "</" + a + ">"), o.join("");
					}(o[i], a, t, n, Xe(o[i], t)));
				}
				r &&= !s.length;
			}
			return s.join("");
		}
		function Qe(e, t) {
			n = t, n = W.copyOptions(n), W.ensureFlagExists("ignoreDeclaration", n), W.ensureFlagExists("ignoreInstruction", n), W.ensureFlagExists("ignoreAttributes", n), W.ensureFlagExists("ignoreText", n), W.ensureFlagExists("ignoreComment", n), W.ensureFlagExists("ignoreCdata", n), W.ensureFlagExists("ignoreDoctype", n), W.ensureFlagExists("compact", n), W.ensureFlagExists("indentText", n), W.ensureFlagExists("indentCdata", n), W.ensureFlagExists("indentAttributes", n), W.ensureFlagExists("indentInstruction", n), W.ensureFlagExists("fullTagEmptyElement", n), W.ensureFlagExists("noQuotesForNativeAttributes", n), W.ensureSpacesExists(n), typeof n.spaces == "number" && (n.spaces = Array(n.spaces + 1).join(" ")), W.ensureKeyExists("declaration", n), W.ensureKeyExists("instruction", n), W.ensureKeyExists("attributes", n), W.ensureKeyExists("text", n), W.ensureKeyExists("comment", n), W.ensureKeyExists("cdata", n), W.ensureKeyExists("doctype", n), W.ensureKeyExists("type", n), W.ensureKeyExists("name", n), W.ensureKeyExists("elements", n), W.checkFnExists("doctype", n), W.checkFnExists("instruction", n), W.checkFnExists("cdata", n), W.checkFnExists("comment", n), W.checkFnExists("text", n), W.checkFnExists("instructionName", n), W.checkFnExists("elementName", n), W.checkFnExists("attributeName", n), W.checkFnExists("attributeValue", n), W.checkFnExists("attributes", n), W.checkFnExists("fullTagEmptyElement", n);
			var n, r = [];
			return U = e, Ue = "_root_", (t = n).compact ? r.push(Ze(e, t, 0, !0)) : (e[t.declarationKey] && r.push(J(e[t.declarationKey], t, 0)), e[t.elementsKey] && e[t.elementsKey].length && r.push(Ye(e[t.elementsKey], t, 0, !r.length))), r.join("");
		}
		var $e, et = Qe, tt = l({
			xml2js: Be,
			xml2json: function(e, t) {
				var n;
				return t = t, t = Ve.copyOptions(t), Ve.ensureSpacesExists(t), t = He(e, e = t), n = "compact" in e && e.compact ? "_parent" : "parent", ("addParent" in e && e.addParent ? JSON.stringify(t, function(e, t) {
					return e === n ? "_" : t;
				}, e.spaces) : JSON.stringify(t, null, e.spaces)).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
			},
			js2xml: Qe,
			json2xml: function(e, t) {
				var n = null;
				if (typeof (e = e instanceof Buffer ? e.toString() : e) == "string") try {
					n = JSON.parse(e);
				} catch {
					throw Error("The JSON structure is invalid");
				}
				else n = e;
				return et(n, t);
			}
		}), nt = {
			raster: {},
			vector: {}
		};
		function rt(e) {
			return e && (e = tt.xml2js(e), e.elements && 0 < e.elements.length && (e.elements.length !== 1 && console.warn("invalid xml!"), e.elements[0]) && e.elements[0].elements) ? e.elements[0].elements.map(function(e) {
				var t = e.attributes;
				return e.elements && 0 < e.elements.length && (t.options = e.elements.map(function(e) {
					return e.elements[0].text;
				})), t;
			}) : null;
		}
		function it() {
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
					openOptionsList: rt(b.GDALGetMetadataItem(o, "DMD_OPENOPTIONLIST", null)),
					creationOptionList: rt(b.GDALGetMetadataItem(o, "DMD_CREATIONOPTIONLIST", null)),
					layerCreationOptionList: rt(b.GDALGetMetadataItem(o, "DS_LAYER_CREATIONOPTIONLIST", null)),
					helpUrl: b.GDALGetMetadataItem(o, "DMD_HELPTOPIC", null)
				});
				s.isRaster && (nt.raster[s.shortName] = t(t({ index: a }, s), {}, { type: "raster" })), s.isVector && (nt.vector[s.shortName] = t(t({ index: a }, s), {}, { type: "vector" }));
			}
		}
		function at(e) {
			var t = b.GDALGetFileList(e);
			if (!t) return [];
			for (var n = [], r = 0; r < 100; r += 1) {
				var i = b.Module.HEAP32[t + 4 * r >> 2];
				if (i === 0) break;
				i = b.Module.UTF8ToString(i), n.push(i);
			}
			return n;
		}
		function ot(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = S(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALInfoOptionsNew(o.ptr, null)), c = b.GDALInfo(e.pointer, s);
				b.GDALInfoOptionsFree(s), C(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function st(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = S(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALVectorInfoOptionsNew(o.ptr, null)), c = b.GDALVectorInfo(e.pointer, s);
				b.GDALVectorInfoOptionsFree(s), C(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function ct() {
			!p && typeof importScripts != "function" || b.Module.FS.unmount(w);
		}
		var lt = {
			ogr2ogr: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = S(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALVectorTranslateOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-f") + 1), u = "unknown", l = (l !== 0 && (l = t[l], d = nt.vector[l]) && (u = l === "MapInfo File" && t.indexOf("FORMAT=MIF") !== -1 ? "mif" : d.extension), n || e.path.split(".", 1)[0]), d = `${T}/${l}.${u}`, c = b.GDALVectorTranslate(d, null, 1, c, s, null), f = at(c);
					b.GDALVectorTranslateOptionsFree(s), C(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${E}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${T}/`, `${E}/`)
							};
						})
					});
				});
			},
			gdal_translate: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = S(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALTranslateOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "unknown", c = (c !== 0 && (c = t[c], c = nt.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${T}/${c}.${l}`, d = b.GDALTranslate(u, e.pointer, s, null), f = at(d);
					b.GDALTranslateOptionsFree(s), C(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${E}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${T}/`, `${E}/`)
							};
						})
					});
				});
			},
			gdal_rasterize: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = S(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALRasterizeOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "tif", c = (c !== 0 && (c = t[c], c = nt.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${T}/${c}.${l}`, d = b.GDALRasterize(u, null, e.pointer, s, null), f = at(d);
					b.GDALRasterizeOptionsFree(s), C(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${E}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${T}/`, `${E}/`)
							};
						})
					});
				});
			},
			gdalwarp: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = S(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALWarpAppOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-of") + 1), u = "unknown", l = (l !== 0 && (l = t[l], l = nt.raster[l]) && (u = l.extension), n || e.path.split(".", 1)[0]), d = `${T}/${l}.${u}`, c = b.GDALWarp(d, null, 1, c, s, null), f = at(c);
					b.GDALWarpAppOptionsFree(s), C(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${E}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${T}/`, `${E}/`)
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
					for (var p = S(d), m = b.GDALCreateGenImgProjTransformer2(null, null, p.ptr), h = (b.GDALGenImgProjTransform(m, l, e.length, o, s, c, null), [
						Array.from(b.Module.HEAPF64.subarray(o / r.BYTES_PER_ELEMENT, o / r.BYTES_PER_ELEMENT + r.length)),
						Array.from(b.Module.HEAPF64.subarray(s / i.BYTES_PER_ELEMENT, s / i.BYTES_PER_ELEMENT + i.length)),
						Array.from(b.Module.HEAPF64.subarray(c / a.BYTES_PER_ELEMENT, c / a.BYTES_PER_ELEMENT + a.length))
					]), g = [], _ = 0; _ < h[0].length; _ += 1) g.push(u ? [h[0][_], h[1][_]] : [
						h[0][_],
						h[1][_],
						h[2][_]
					]);
					b.Module._free(o), b.Module._free(s), b.Module._free(c), C(p), b.GDALDestroyGenImgProjTransformer(m), n(g);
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
			gdalinfo: ot,
			ogrinfo: st,
			open: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : [], r = e, i = S(t);
				return Array.isArray(r) || typeof FileList == "function" && r instanceof FileList || (r = [r]), new Promise(function(e, t) {
					var o, s = [], c = [];
					a(r).forEach(function(e) {
						!(typeof e == "string" || e instanceof String) || e.substring(0, w.length + 1) !== `${w}/` && e.substring(0, T.length + 1) !== `${T}/` ? c.push(e) : s.push({
							name: e.substring(e.indexOf("/", 1) + 1),
							internal: !0,
							prefix: e.substring(0, e.indexOf("/", 1))
						});
					}), o = c, new Promise(function(e) {
						var t, n;
						o.length === 0 ? e([]) : p ? (t = [], o.forEach(function(e) {
							var e = e.split("/"), n = e.pop(), e = e.join("/") || ".";
							$e !== e && ($e && ct(), $e = e, b.Module.FS.mount(b.Module.NODEFS, { root: e }, w)), t.push({ name: n });
						}), e(t)) : typeof importScripts == "function" ? ($e && ct(), b.Module.FS.mount(b.Module.WORKERFS, { files: o }, w), $e = !0, e(o)) : (n = [], o.forEach(function(e) {
							n.push(e.arrayBuffer());
						}), Promise.all(n).then(function(t) {
							t.forEach(function(e, t) {
								e = new Uint8Array(e), b.Module.FS.writeFile(`${w}/${o[t].name}`, e);
							}), e(o);
						}));
					}).then(function(r) {
						for (var o = [].concat(a(r), s), c = [], l = (b.CPLErrorReset(), {}), u = [], d = function() {
							var e = o[f].name, t = e.split(".", 1)[0];
							if (l[t] || (l[t] = {}), l[t].pointer) return 0;
							l[t].path = e;
							var r = n && n.length ? `/${n.join("/")}/` : "", a = `${r}${w}/${e}`, s = (o[f].internal && (a = `${r}${o[f].prefix}/${e}`), b.GDALOpenEx(a, null, null, i.ptr, null));
							if (s === 0) return r = x(), c.push(r), delete l[t], 0;
							l[t].pointer = s;
							function d() {
								var e = b.GDALGetRasterCount(s), n = b.GDALDatasetGetLayerCount(s);
								l[t].type = 0 < e && n === 0 ? "raster" : "vector";
							}
							e = ot(l[t]).then(function(e) {
								if (e && e.bands) {
									var n = e.size && 2 <= e.size.length && (0 < e.size[0] || 0 < e.size[1]);
									if (l[t].type = 0 < e.bands.length && n ? "raster" : "vector", l[t].type === "vector") return st(l[t]).then(function(e) {
										l[t].info = e;
									});
									l[t].info = e;
								} else d();
								return !0;
							}).catch(d), u.push(e);
						}, f = 0; f < o.length; f += 1) d();
						C(i), Promise.allSettled(u).then(function() {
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
						var n = 0 < arguments.length && t !== void 0 ? t : T.substr(1), r = n.split("/").reduce(function(e, t) {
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
			drivers: nt,
			Module: b.Module
		};
		function ut(e) {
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
		var dt, ft = {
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
		}(), De = new Proxy({}, { get: function(e, t) {
			return t === "then" || t === "catch" ? e : t === "drivers" ? ft.drivers : function() {
				var e = [...arguments];
				return new Promise(function(n, r) {
					ft.gdalWorkerWrapper.call({
						func: t,
						params: e
					}).then(function(e) {
						n(e);
					}).catch(function(e) {
						return r(e);
					});
				});
			};
		} }), pt = {
			variables: ft,
			WorkerWrapper: _,
			gdalProxy: De
		};
		function mt() {
			var e, t, n = 0 < arguments.length && arguments[0] !== void 0 ? arguments[0] : {};
			return dt ||= p || !1 === n.useWorker ? new Promise(function(e, t) {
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
					]), b.GDALDestroyGenImgProjTransformer = t.cwrap("GDALDestroyGenImgProjTransformer", null, ["number"]), b.OSRSetFromUserInput = t.cwrap("OSRSetFromUserInput", "number", ["number", "string"]), b.OSRExportToWkt = t.cwrap("OSRExportToWkt", "number", ["number", "number"]), b.GDALGetSpatialRef = t.cwrap("GDALGetSpatialRef", "number", ["number"]), b.CPLAtof = t.cwrap("CPLAtof", "number", ["string"]), b.OSRSetAxisMappingStrategy = t.cwrap("OSRSetAxisMappingStrategy", null, ["number", "number"]), b.GDALInfo = t.cwrap("GDALInfo", "string", ["number", "number"]), b.GDALInfoOptionsNew = t.cwrap("GDALInfoOptionsNew", "number", ["number", "number"]), b.GDALInfoOptionsFree = t.cwrap("GDALInfoOptionsFree", null, ["number"]), b.GDALVectorInfo = t.cwrap("GDALVectorInfo", "string", ["number", "number"]), b.GDALVectorInfoOptionsNew = t.cwrap("GDALVectorInfoOptionsNew", "number", ["number", "number"]), b.GDALVectorInfoOptionsFree = t.cwrap("GDALVectorInfoOptionsFree", null, ["number"]), b.GDALGetFileList = t.cwrap("GDALGetFileList", "number", ["number"])), r.FS.mkdir(w), r.FS.mkdir(T), n.dest && (t = n.dest, E = t, e = n.dest, p) && b.Module.FS.mount(b.Module.NODEFS, { root: e }, T), it();
				}, r.locateFile = function(e) {
					var t = e, e = (n.paths && n.paths.wasm && e.split(".").pop() === "wasm" ? t = n.paths.wasm : n.paths && n.paths.data && e.split(".").pop() === "data" && (t = n.paths.data), ""), e = (n.path ? (e = n.path).slice(-1) !== "/" && (e += "/") : p && (e = "node_modules/gdal3.js/dist/package/"), e + t);
					return e = p || e.substring(0, 4) === "http" || e[0] === "/" ? e : `/${e}`;
				}, p && (r.getPreloadedPackage = function(e) {
					return f.readFileSync(`./${e}`, { flag: "r" }).buffer;
				}), y(b.Module).then(function() {
					e(lt);
				});
			}) : (e = n.paths && n.paths.js || "gdal3.js", t = "", n.path && (t = n.path).slice(-1) !== "/" && (t += "/"), new Promise(function(r) {
				pt.variables.gdalWorkerWrapper = new pt.WorkerWrapper(`${t}${e}`, n, function(e) {
					pt.variables.drivers = e, r(pt.gdalProxy);
				});
			}));
		}
		return p && (global.location = { pathname: "./" }), typeof window < "u" && (window.initGdalJs = mt), typeof importScripts == "function" && ut(mt), mt;
	});
})))();
function T(e) {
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
function E(e, t) {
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
var ee = [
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
], D = "gdal3.js", O = "2.8.1", k = [
	"dd2vtt",
	"uvtt",
	"df2vtt"
], A = {
	fileBytes: 157286400,
	wallSegments: 2e4,
	lights: 2e3,
	mapCells: 4096,
	cellPixels: 10,
	distance: 1e6,
	imagePixels: 268435456,
	floors: 32,
	floorsBytes: 419430400
}, j = /* @__PURE__ */ new Set([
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
function M(e) {
	return !!e && typeof e == "object" && !Array.isArray(e) && j.has(e.type);
}
var te = (e) => k.includes(e.split(".").pop()?.toLowerCase() ?? ""), N = (e) => !!e && typeof e == "object" && !Array.isArray(e), P = (e) => N(e) && typeof e._id == "string" && !!e._id && typeof e.name == "string" && (Array.isArray(e.levels) || Array.isArray(e.walls) || N(e.grid) && ("background" in e || "img" in e || "width" in e)), ne = (e) => N(e) && typeof e.name == "string" && typeof e._id == "string" && Array.isArray(e.pages), re = (e) => {
	if (!N(e) || typeof e.name != "string" || P(e)) return !1;
	let t = e;
	return Array.isArray(t.scenes) || Array.isArray(t.journal);
};
function ie(e) {
	let t = Array.isArray(e) ? e : [e];
	return t.length ? t.every(P) ? "Scene" : t.every(ne) ? "JournalEntry" : !Array.isArray(e) && re(e) ? "Adventure" : null : null;
}
var ae = ["map", "mapPlayer"];
function oe(e) {
	if (!N(e)) return !1;
	let t = Object.values(e);
	return t.length ? t.every((e) => N(e) && typeof e.id == "string" && (e.prop === "adventure" || e.prop === "book") && Array.isArray(e.chapters) && e.chapters.length > 0 && e.chapters.every((e) => N(e) && Array.isArray(e.images) && e.images.length > 0 && e.images.every((e) => N(e) && e.type === "image" && ae.includes(e.imageType)))) : !1;
}
var se = (e) => Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)), ce = (e) => N(e) && e.type === "umap" && Array.isArray(e.layers), le = (e) => N(e) && Array.isArray(e.mapBounds) && e.mapBounds.length === 2 && e.mapBounds.every(se) && Array.isArray(e.markers) && Array.isArray(e.categories), ue = (e) => N(e) && typeof e.tilejson == "string" && Array.isArray(e.tiles) && e.tiles.some((e) => typeof e == "string");
function de(e) {
	if (!N(e) || e.version !== 8 || !N(e.sources) || !Array.isArray(e.layers)) return [];
	let t = e.sources, n = e.layers.filter(N).filter((e) => e.type === "raster" && typeof e.source == "string").map((e) => e.source);
	return [...new Set(n)].flatMap((e) => {
		let n = t[e];
		return N(n) && n.type === "raster" && Array.isArray(n.tiles) ? [{
			id: e,
			source: n
		}] : [];
	});
}
var fe = (e) => /<(?:\w+:)?Capabilities\b[^>]*opengis\.net\/wmts\//.test(e), pe = (e) => String.fromCharCode(...e.subarray(0, 15)) === "SQLite format 3", F = [...["pack", "cells"].map((e) => {
	let t = (t, n, r, i) => ({
		col: n,
		to: `${e}.${t}`,
		role: r,
		back: i
	});
	return {
		id: `world-${e}`,
		frame: ["info.width", "info.height"],
		title: "info.mapName",
		lists: [
			{
				path: `${e}.burgs`,
				id: "i",
				name: ["name"],
				x: "x",
				y: "y",
				label: "城镇",
				refs: [t("states", "state", "所属国家", "城镇"), t("cultures", "culture", "文化", "城镇")]
			},
			{
				path: `${e}.markers`,
				id: "i",
				name: ["name"],
				x: "x",
				y: "y",
				label: "标记"
			},
			{
				path: `${e}.states`,
				id: "i",
				name: ["fullName", "name"],
				label: "国家",
				refs: [
					t("burgs", "capital", "首都", "是它的首都"),
					t("cultures", "culture", "文化", "国家"),
					t("provinces", "provinces", "省份", "归哪个国家管"),
					t("states", "neighbors", "邻国", "把它当邻国")
				]
			},
			{
				path: `${e}.provinces`,
				id: "i",
				name: ["fullName", "name"],
				label: "省份",
				refs: [t("states", "state", "所属国家", "下辖省份"), t("burgs", "burg", "首府", "是它的首府")]
			},
			{
				path: `${e}.cultures`,
				id: "i",
				name: ["name"],
				label: "文化"
			},
			{
				path: `${e}.religions`,
				id: "i",
				name: ["name"],
				label: "宗教",
				refs: [t("cultures", "culture", "文化", "宗教")]
			},
			{
				path: `${e}.rivers`,
				id: "i",
				name: ["name"],
				label: "河流",
				refs: [{
					...t("rivers", "parent", "上级河", "支流"),
					selfNone: !0
				}]
			},
			{
				path: `${e}.routes`,
				id: "i",
				name: ["name"],
				label: "道路"
			},
			{
				path: `${e}.zones`,
				id: "i",
				name: ["name"],
				label: "区域"
			},
			{
				path: `${e}.events`,
				id: "i",
				name: ["name"],
				label: "事件",
				tablesOnly: !0,
				refs: [t("states", "attackers", "进攻方", "进攻过"), t("states", "defenders", "防守方", "防守过")]
			},
			{
				path: `${e}.markets`,
				id: "i",
				name: ["name"],
				label: "市场",
				tablesOnly: !0,
				refs: [t("burgs", "centerBurgId", "中心城镇", "是它的中心")]
			},
			{
				path: `${e}.goods`,
				id: "i",
				name: ["name"],
				label: "商品",
				tablesOnly: !0
			},
			{
				path: `${e}.features`,
				id: "i",
				name: ["name"],
				label: "陆地和水域",
				tablesOnly: !0
			},
			{
				path: `${e}.biomes`,
				id: "i",
				name: ["name"],
				label: "生态",
				tablesOnly: !0
			}
		]
	};
}), {
	id: "town",
	lists: [{
		path: "buildings",
		id: "id",
		name: ["name"],
		label: "建筑"
	}, {
		path: "people",
		id: "id",
		name: ["firstName lastName"],
		label: "人物",
		family: {
			child: "childInFamilies",
			parent: "parentInFamilies"
		},
		refs: [
			{
				col: "placeOfResidence",
				to: "buildings",
				role: "住在",
				back: "住在这里"
			},
			{
				col: "placeOfWork",
				to: "buildings",
				role: "工作在",
				back: "在这里工作"
			},
			{
				col: "placeOfStudy",
				to: "buildings",
				role: "上学在",
				back: "在这里上学"
			}
		]
	}]
}], me = (e, t) => t.map((t) => t.split(" ").map((t) => typeof e[t] == "string" ? e[t] : "").filter(Boolean).join(" ")).filter(Boolean);
function I(e) {
	let t = new Set(e);
	for (let e of F) for (let n of e.lists) {
		let r = [...(n.refs ?? []).map((e) => e.col), ...n.family ? [n.family.child, n.family.parent] : []];
		if (r.length >= 2 && [
			n.id,
			...n.name.flatMap((e) => e.split(" ")),
			...r
		].every((e) => t.has(e))) return {
			form: e,
			list: n
		};
	}
	return null;
}
var he = (e, t) => t.split(".").reduce((e, t) => N(e) ? e[t] : void 0, e);
function ge(e) {
	return N(e) ? F.find((t) => {
		if (t.frame && !t.frame.every((t) => Number(he(e, t)) > 0)) return !1;
		let n = t.lists[0], r = he(e, n.path);
		return Array.isArray(r) && r.filter(N).some((e) => e[n.id] !== void 0 && n.name.some((t) => t.split(" ").every((t) => typeof e[t] == "string")));
	}) ?? null : null;
}
var _e = 85.0511287798066, L = (e) => Math.max(-85.0511287798066, Math.min(_e, e)), R = (e, t) => (e + 180) / 360 * 2 ** t, ve = (e, t) => {
	let n = L(e) * Math.PI / 180;
	return (1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2 * 2 ** t;
}, ye = (e, t) => Math.floor(R(e, t)), be = (e, t) => Math.floor(ve(e, t)), xe = (e) => {
	let t = Math.round(e);
	return Math.abs(e - t) < 1e-9 ? t - 1 : Math.floor(e);
};
function Se(e) {
	let t = 2 ** e.z, n = (e) => e / t * 360 - 180, r = (e) => Math.atan(Math.sinh(Math.PI * (1 - 2 * e / t))) * 180 / Math.PI;
	return {
		west: n(e.x),
		east: n(e.x + 1),
		north: r(e.y),
		south: r(e.y + 1)
	};
}
function Ce(e, t, n, r = 256) {
	if (!Number.isInteger(n) || n < e.minzoom || n > e.maxzoom) return {
		tiles: [],
		problems: [`缩放 ${n} 不在服务提供的 ${e.minzoom}–${e.maxzoom} 之内`]
	};
	let [i, a, o, s] = e.bounds, c = Math.max(t.west, i), l = Math.min(t.east, o), u = Math.max(t.south, a), d = Math.min(t.north, s);
	if (!(c < l && u < d)) return {
		tiles: [],
		problems: ["要的范围不在服务范围之内"]
	};
	let f = 2 ** n - 1, p = Math.max(0, ye(c, n)), m = Math.min(f, xe(R(l, n))), h = Math.max(0, be(d, n)), g = Math.min(f, xe(ve(u, n))), _ = (m - p + 1) * (g - h + 1);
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
function we(e, t) {
	let n = e.matrix?.[t.z];
	if (n) return e.tiles[(t.x + t.y) % e.tiles.length].replaceAll("{TileMatrix}", encodeURIComponent(n.id)).replaceAll("{TileCol}", String(t.x)).replaceAll("{TileRow}", String(t.y));
	let r = e.tiles[(t.x + t.y) % e.tiles.length], i = 2 ** t.z - 1 - t.y, a = e.scheme === "tms" ? i : t.y;
	return r.replaceAll("{z}", String(t.z)).replaceAll("{x}", String(t.x)).replaceAll("{-y}", String(i)).replaceAll("{y}", String(a));
}
var Te = (e) => `${e.z}/${e.x}/${e.y}`, z = /^(?:(.*)\/)?(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.(png|jpe?g|webp)$/i;
function B(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = z.exec(n);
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
function Ee(e, t, n) {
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
var De = {
	png: 2,
	jpg: 3,
	webp: 4
};
function Oe(e, t) {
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
		let i = Se({
			z: e,
			x: t.x0 + n,
			y: t.y0 + n
		}), a = Se({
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
		tileType: De[u] ?? 0,
		minLon: o,
		minLat: s,
		maxLon: c,
		maxLat: l,
		numAddressedTiles: e.length
	};
}
var V = class {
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
}, ke = /* @__PURE__ */ t(((e, t, n) => {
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
			function S() {
				if (v && r && (w("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + o.DefaultDelimiter + "'"), r = !1), e.skipEmptyLines && (v.data = v.data.filter(function(e) {
					return !b(e);
				})), C()) {
					if (v) {
						if (Array.isArray(v.data[0])) {
							for (var t = 0; C() && t < v.data.length; t++) v.data[t].forEach(e);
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
					return e.header && (i > _.length ? w("FieldMismatch", "TooManyFields", "Too many fields: expected " + _.length + " fields but parsed " + i, f + n) : i < _.length && w("FieldMismatch", "TooFewFields", "Too few fields: expected " + _.length + " fields but parsed " + i, f + n)), r;
				}
				var i;
				v && (e.header || e.dynamicTyping || e.transform) && (i = 1, !v.data.length || Array.isArray(v.data[0]) ? (v.data = v.data.map(n), i = v.data.length) : v.data = n(v.data, 0), e.header && v.meta && (v.meta.fields = _), f += i);
			}
			function C() {
				return e.header && _.length === 0;
			}
			function w(e, t, n, r) {
				e = {
					type: e,
					code: t,
					message: n
				}, r !== void 0 && (e.row = r), v.errors.push(e);
			}
			x(e.step) && (i = e.step, e.step = function(t) {
				v = t, C() ? S() : (S(), v.data.length !== 0 && (d += t.data.length, e.preview && d > e.preview ? n.abort() : (v.data = v.data[0], i(v, u))));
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
				return c.header = C(), e.preview && e.header && c.preview++, t = i, n = new h(c), v = n.parse(t, a, s), S(), p ? { meta: { paused: !0 } } : v || { meta: { paused: !1 } };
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
				var v = o.length, y = t.length, b = n.length, S = r.length, C = x(i), w = [], T = [], E = [], ee = p = 0;
				if (!o) return ie();
				if (c || !1 !== c && o.indexOf(d) === -1) {
					for (var D = o.split(n), O = 0; O < D.length; O++) {
						if (E = D[O], p += E.length, O !== D.length - 1) p += n.length;
						else if (_) return ie();
						if (!r || E.substring(0, S) !== r) {
							if (C) {
								if (w = [], N(E.split(t)), ae(), h) return ie();
							} else N(E.split(t));
							if (a && a <= O) return w = w.slice(0, a), ie(!0);
						}
					}
					return ie();
				}
				for (var k = o.indexOf(t, p), A = o.indexOf(n, p), j = new RegExp(m(f) + m(d), "g"), M = o.indexOf(d, p);;) if (o[p] === d) for (M = p, p++;;) {
					if ((M = o.indexOf(d, M + 1)) === -1) return _ || T.push({
						type: "Quotes",
						code: "MissingQuotes",
						message: "Quoted field unterminated",
						row: w.length,
						index: p
					}), ne();
					if (M === v - 1) return ne(o.substring(p, M).replace(j, d));
					if (d === f && o[M + 1] === f) M++;
					else if (d === f || M === 0 || o[M - 1] !== f) {
						k !== -1 && k < M + 1 && (k = o.indexOf(t, M + 1));
						var te = P((A = A !== -1 && A < M + 1 ? o.indexOf(n, M + 1) : A) === -1 ? k : Math.min(k, A));
						if (o.substr(M + 1 + te, y) === t) {
							E.push(o.substring(p, M).replace(j, d)), o[p = M + 1 + te + y] !== d && (M = o.indexOf(d, p)), k !== -1 && k < p && (k = o.indexOf(t, p)), A !== -1 && A < p && (A = o.indexOf(n, p));
							break;
						}
						if (te = P(A), o.substring(M + 1 + te, M + 1 + te + b) === n) {
							if (E.push(o.substring(p, M).replace(j, d)), re(M + 1 + te + b), k !== -1 && k < p && (k = o.indexOf(t, p)), M = o.indexOf(d, p), C && (ae(), h)) return ie();
							if (a && w.length >= a) return ie(!0);
							break;
						}
						T.push({
							type: "Quotes",
							code: "InvalidQuotes",
							message: "Trailing quote on quoted field is malformed",
							row: w.length,
							index: p
						}), M++;
					}
				}
				else if (r && E.length === 0 && o.substring(p, p + S) === r) {
					if (A === -1) return ie();
					p = A + b, A = o.indexOf(n, p), k !== -1 && k < p && (k = o.indexOf(t, p));
				} else if (k !== -1 && (k < A || A === -1)) E.push(o.substring(p, k)), p = k + y, k = o.indexOf(t, p);
				else {
					if (A === -1) break;
					if (E.push(o.substring(p, A)), re(A + b), C && (ae(), h)) return ie();
					if (a && w.length >= a) return ie(!0);
				}
				return ne();
				function N(e) {
					w.push(e), ee = p;
				}
				function P(e) {
					var t = 0;
					return t = e !== -1 && (e = o.substring(M + 1, e)) && e.trim() === "" ? e.length : t;
				}
				function ne(e) {
					return _ || (e === void 0 && (e = o.substring(p)), E.push(e), p = v, N(E), C && ae()), ie();
				}
				function re(e) {
					p = e, N(E), E = [], A = o.indexOf(n, p);
				}
				function ie(r) {
					if (e.header && !g && w.length && !u) {
						var i = w[0], a = Object.create(null), o = new Set(i);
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
						data: w,
						errors: T,
						meta: {
							delimiter: t,
							linebreak: n,
							aborted: h,
							truncated: !!r,
							cursor: ee + (g || 0),
							renamedHeaders: l
						}
					};
				}
				function ae() {
					i(ie()), w = [], T = [];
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
ke();
var Ae = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key|i)$/i;
function je(e, t) {
	for (let n of e) {
		if (!Ae.test(n.name.trim())) continue;
		let e = t.map((e) => e[n.key]);
		if (e.every((e) => typeof e == "string" && e !== "" || typeof e == "number") && new Set(e.map(String)).size === e.length) return n.key;
	}
	return null;
}
var Me = /^\s*"?(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON|GEOMETRYCOLLECTION)\s*(Z|M|ZM)?\s*(\(|EMPTY)/i;
function H(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/);
	return /(^|[,;\t|])"?_?wkt"?([,;\t|]|$)/i.test(t[0] ?? "") ? !0 : t.slice(1, 6).some((e) => e.split(/[,;\t|](?=(?:[^"]*"[^"]*")*[^"]*$)/).some((e) => Me.test(e)));
}
// src/core/map/sources/readers/places.ts
var Ne = .9, Pe = (e, t) => t.reduce((e, t) => N(e) ? e[t] : void 0, e), Fe = (e) => typeof e == "number" ? Number.isFinite(e) ? e : null : typeof e == "string" && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(e) ? Number(e) : null, Ie = (e) => {
	if (!Array.isArray(e) || e.length !== 2) return null;
	let t = Fe(e[0]), n = Fe(e[1]);
	return t === null || n === null ? null : [t, n];
}, Le = (e) => typeof e == "string" ? e.trim() : "", Re = (e) => typeof e == "string" && e !== "" || typeof e == "number", ze = (e, t) => e.length > 0 && e.filter(t).length >= Ne * e.length, Be = [
	"title",
	"name",
	"label"
];
function Ve(e) {
	for (let t of [
		"id",
		"_id",
		"i",
		"key",
		"uuid"
	]) {
		let n = e.map((e) => e[t]);
		if (n.every(Re) && new Set(n.map(String)).size === n.length) return e.map((e, t) => ({
			id: String(n[t]),
			value: e
		}));
	}
	return e.map((e, t) => ({
		id: `#${t}`,
		value: e
	}));
}
var He = (e) => {
	let { fields: t, nested: n } = T(e.slice(0, 200));
	return t.map((e) => n.get(e) ?? [e]);
};
function U(e) {
	return He(e).filter((t) => Be.includes(t.at(-1).toLowerCase()) && ze(e, (e) => !!Le(Pe(e, t)))).sort((e, t) => e.length - t.length || Be.indexOf(e.at(-1).toLowerCase()) - Be.indexOf(t.at(-1).toLowerCase()))[0] ?? null;
}
function Ue(e) {
	let t = He(e);
	for (let n of ee.filter((e) => e.degrees || e.x === "x")) for (let r of t) {
		if (r.at(-1).toLowerCase() !== n.x) continue;
		let i = t.find((e) => e.at(-1).toLowerCase() === n.y && e.length === r.length && e.slice(0, -1).every((e, t) => e === r[t]));
		if (i && ze(e, (e) => Fe(Pe(e, r)) !== null && Fe(Pe(e, i)) !== null)) return {
			pair: [r, i],
			degrees: !!n.degrees
		};
	}
	let n = t.find((t) => /pos|coord|loc|point/i.test(t.at(-1)) && ze(e, (e) => !!Ie(Pe(e, t))));
	return n ? { array: n } : null;
}
var W = (e) => e.length > 0 && !!U(e) && !!Ue(e);
function G(e) {
	let t = [], n = (e, r) => {
		let i = r.at(-1) ?? "rows", a = r.join(".") || "rows";
		if (Array.isArray(e)) {
			let n = e.filter(N);
			n.length && n.length >= Ne * e.length && t.push({
				key: a,
				name: i,
				rows: Ve(n)
			});
			return;
		}
		if (!N(e) || r.length > 3 || M(e)) return;
		let o = Object.entries(e), s = o.filter(([, e]) => !Array.isArray(e) || e.length);
		if (s.length && s.every(([, e]) => Array.isArray(e) && e.every(N) && W(e))) {
			let e = s.flatMap(([, e]) => e).some((e) => "group" in e) ? "_group" : "group";
			t.push({
				key: a,
				name: i,
				group: e,
				rows: Ve(s.flatMap(([t, n]) => n.map((n) => ({
					...n,
					[e]: t
				}))))
			});
		} else if (r.length && o.length > 1 && o.every(([, e]) => N(e)) && U(o.map(([, e]) => e))) t.push({
			key: a,
			name: i,
			rows: o.map(([e, t]) => ({
				id: e,
				value: t
			}))
		});
		else for (let [e, t] of o) n(t, [...r, e]);
	};
	return n(e, []), t;
}
var K = (e) => N(e) && G(e).some((e) => W(e.rows.map((e) => e.value))), q = (e) => G(e).filter((e) => e.rows.length > 1 && He(e.rows.map((e) => e.value)).filter((t) => t.length === 1 && ze(e.rows, (e) => Re(e.value[t[0]]))).length >= 2), J = (e, t, n) => String.fromCharCode(...e.slice(t, t + n)), We = (e, ...t) => t.includes(e.split(".").pop()?.toLowerCase() ?? ""), Ge = async (e) => {
	let t = await e.json();
	return t && typeof t == "object" && !Array.isArray(t) ? t : null;
}, Ke = (e) => !!e && !!e.asset?.version;
function Y(e) {
	let t = Object.keys(e).filter((e) => /\.kml$/i.test(e));
	return t.find((e) => !e.includes("/")) ?? t[0] ?? null;
}
var qe = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i, Je = (e) => Ye.find((t) => t.id === e)?.baseAs ?? (e === "gdal" ? "raster" : null), Ye = [
	{
		id: "qgis",
		lib: "fast-xml-parser（工程结构）+ GDAL（数据与筛选）",
		version: "5.12.1",
		cacheVersion: 6,
		label: "QGIS 工程",
		relate: "project",
		detect: { test: (e) => We(e.name, "qgs", "qgz") }
	},
	{
		id: "fvtt",
		stableIds: !0,
		lib: "Foundry 文档原样 JSON（场景 / 日志 / 冒险）",
		version: "1",
		cacheVersion: 6,
		label: "FVTT 场景 / 日志 / 冒险",
		relate: "scenes",
		detect: { test: async (e) => !te(e.name) && !!ie(await e.json()) }
	},
	{
		id: "5etools-maps",
		lib: "作者 MapsUtil.getImageData 返回（gendata-maps.json 同格式，原样 JSON）",
		version: "1",
		cacheVersion: 4,
		label: "5etools 地图数据",
		system: "dnd5e",
		relate: "entries",
		detect: { test: async (e) => oe(await e.json()) }
	},
	{
		id: "uvtt",
		lib: "atlas-vtt（校验）",
		version: "vendored",
		cacheVersion: 2,
		label: "Universal VTT",
		relate: "document",
		detect: { test: (e) => te(e.name) }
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
		detect: { test: async (e) => /\.xml$/i.test(e.name) ? !!Ee(e.name, await e.text()) : /\.json$/i.test(e.name) ? !!Ee(e.name, "", await e.json()) : !1 }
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
		detect: { test: async (e) => ce(await e.json()) }
	},
	{
		id: "fandom",
		lib: "Fandom 互动地图（Help:Interactive Maps，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		label: "Fandom 互动地图",
		relate: "map",
		fixedItems: ["markers"],
		detect: { test: async (e) => le(await e.json()) }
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
			if (We(e.name, "kml")) return /<kml[\s>]/.test(await e.text());
			if (!We(e.name, "kmz")) return !1;
			let t = await e.zip(), n = t ? Y(t) : null;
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
		detect: { test: async (e) => M(await e.json()) }
	},
	{
		id: "places",
		lib: "带名字和坐标的记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 1,
		baseAs: "tiles",
		label: "地点数据",
		relate: "places",
		detect: { test: async (e) => {
			let t = await e.json();
			return N(t) && !ge(t) && K(t);
		} }
	},
	{
		id: "topojson",
		lib: "TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）",
		version: "1",
		cacheVersion: 2,
		label: "TopoJSON",
		detect: { test: async (e) => (await Ge(e))?.type === "Topology" }
	},
	{
		id: "cityjson",
		lib: "CityJSON（cityjson.org 规范，原样 JSON）",
		version: "1",
		cacheVersion: 2,
		label: "CityJSON",
		detect: { test: async (e) => (await Ge(e))?.type === "CityJSON" }
	},
	{
		id: "tileset3d",
		lib: "3D Tiles（OGC 规范，tileset.json 原样）",
		version: "1",
		cacheVersion: 2,
		label: "3D Tiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			let t = await Ge(e);
			return Ke(t) && !!t?.root;
		} }
	},
	{
		id: "gltf",
		lib: "glTF-Transform",
		version: "4.5.1",
		cacheVersion: 2,
		label: "glTF / GLB",
		fixedItems: ["meshes", "nodes"],
		detect: { test: async (e) => J(e.head, 0, 4) === "glTF" || We(e.name, "gltf") && Ke(await Ge(e)) }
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
		detect: { test: (e) => J(e.head, 0, 7) === "PMTiles" }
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
		detect: { test: (e) => J(e.head, 0, 4) === "%PDF" }
	},
	{
		id: "video",
		lib: "浏览器视频元素",
		version: "1",
		cacheVersion: 2,
		baseAs: "video",
		label: "视频",
		fixedItems: ["video"],
		detect: { test: (e) => e.head[0] === 26 && e.head[1] === 69 && e.head[2] === 223 && e.head[3] === 163 || J(e.head, 4, 4) === "ftyp" }
	},
	{
		id: "image",
		lib: "浏览器图片解码 + GDAL（配准、像素原值）",
		version: "1",
		cacheVersion: 3,
		label: "图片",
		fixedItems: ["image"],
		detect: {
			test: (e) => !!S(e.head),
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
		detect: { test: (e) => J(e.head, 0, 4) === "ply\n" || J(e.head, 0, 5) === "ply\r\n" || We(e.name, "stl", "obj") }
	},
	{
		id: "svg",
		stableIds: !0,
		lib: "fast-xml-parser（整份 SVG 文档）",
		version: "5.12.1",
		cacheVersion: 3,
		label: "SVG",
		fixedItems: ["svg"],
		detect: { test: async (e) => qe.test(await e.text()) }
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
			if (!pe(e.head)) return !1;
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
		detect: { test: async (e) => fe(await e.text()) }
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
			return ue(t) || de(t).length > 0;
		} }
	},
	{
		id: "records",
		lib: "附属资料（原样 JSON）",
		version: "1",
		cacheVersion: 1,
		label: "附属资料",
		relate: "records",
		detect: { test: async (e) => !!ge(await e.json()) }
	},
	{
		id: "rows",
		lib: "一组组记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 1,
		label: "记录表",
		relate: "rows",
		detect: { test: async (e) => q(await e.json()).length > 0 }
	},
	{
		id: "table",
		lib: "Papa Parse",
		version: "5.7.1",
		cacheVersion: 1,
		label: "表格",
		fixedItems: ["rows"],
		relate: "tables",
		detect: { test: async (e) => We(e.name, "csv", "tsv", "psv") && !e.inProject && !e.beside.some((e) => We(e, "prj", "csvt", "vrt")) && !H(await e.text()) }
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
		lib: D,
		version: O,
		cacheVersion: 7,
		label: "GDAL",
		detect: { gdal: "open" }
	}
], Xe = (e) => {
	let t = Ye.find((t) => t.id === e);
	if (!t) throw Error(`没有登记的读取器：${e}`);
	return t;
};
async function Ze(e, t) {
	let n = Xe(e.reader), r = new Map(t.map((e) => [e.path, e.hash])), i = (e) => [e, r.get(e) ?? ""], a = e.location?.kind === "service" ? [Qe({
		protocol: e.location.protocol,
		options: e.location.options ?? {}
	})] : [], o = JSON.stringify([
		n.id,
		n.version,
		n.cacheVersion,
		i(e.entry),
		[...e.deps].sort().map(i),
		Qe(e.open),
		...a
	]), s = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o));
	return [...new Uint8Array(s)].map((e) => e.toString(16).padStart(2, "0")).join("");
}
function Qe(e) {
	return Array.isArray(e) ? e.map(Qe) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, Qe(e[t])])) : e;
}
// src/core/map/content/drawing.ts
var $e = /* @__PURE__ */ new Set([
	"image/png",
	"image/jpeg",
	"image/gif",
	"image/webp",
	"image/svg+xml"
]), et = [
	{
		id: "level-image",
		label: "楼层底图图片（浏览器显示）",
		what: "picture",
		levelBackground: !0,
		draws: (e) => $e.has(e.kind)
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
function tt(e, t = null) {
	return et.find((n) => n.what === e.what && n.draws(e, t)) ?? null;
}
// src/core/map/content/skip-reasons.ts
var nt = [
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
function rt(e) {
	return nt.find((t) => t.test.test(e))?.reason ?? "不认识的格式，不是地图资料";
}
// src/core/map/content/home.ts
var it = /* @__PURE__ */ e({
	declaredGeometry: () => at,
	georefFromGdal: () => dt,
	homeOf: () => ct,
	imagesOf: () => ft,
	locatedOf: () => ot,
	sourceCan: () => lt,
	svgSize: () => ut
});
function at(e) {
	return Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields.length > 0 : e.kind !== "attributes" && null;
}
var ot = (e) => e.detail.placed === !0 || at(e), st = {
	structure: "tree",
	picture: "canvas",
	article: "note",
	foreign: "outside"
};
function ct(e, t = ot(e)) {
	return e.count === 0 ? null : e.what === "thing" ? t === !1 ? "table" : "feature" : st[e.what];
}
function lt(e, t) {
	let n = Xe(t.reader);
	if (!n.detect && !n.serves) return { none: {
		as: "skipped",
		reason: rt(t.entry)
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
	if (n.relate === "records" || n.relate === "tables" || n.relate === "rows") return a.some((e) => e.count) ? {
		...s,
		table: !0,
		...n.relate === "rows" ? {} : { records: !0 }
	} : o("里面没有能用的列表");
	let c = n.relate === "places" ? { table: !0 } : {};
	if (n.baseAs && a.some((e) => e.what === "picture")) return {
		base: n.baseAs,
		...s,
		...c,
		...n.baseAs === "video" ? { media: !0 } : {}
	};
	let l = a.filter((e) => e.what === "picture"), u = l.find((e) => e.kind === "raster" && tt(e));
	if (u) {
		let e = u.detail;
		if (e.size?.[0] && e.size[1]) return {
			base: "raster",
			...s,
			...dt(e.geoTransform, e.coordinateSystem?.wkt) || t.deps.length ? {} : { media: !0 }
		};
	}
	let d = l.find((e) => tt(e)?.levelBackground);
	if (d) {
		let e = d.detail, n = d.kind === "image/svg+xml" ? ut(e.attrs) : null, r = e.width ?? n?.width ?? e.gdal?.size?.[0], i = e.height ?? n?.height ?? e.gdal?.size?.[1];
		if (!r || !i) return {
			media: !0,
			...o("读不出这张图的尺寸")
		};
		let a = t.files.find((e) => e.path === t.entry), c = dt(e.gdal?.geoTransform, e.gdal?.coordinateSystem?.wkt);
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
function ut(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => {
		let t = typeof e == "string" ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(e) : null, n = t ? Number(t[1]) : typeof e == "number" ? e : NaN;
		return Number.isFinite(n) && n > 0 ? n : void 0;
	}, r = typeof t.viewBox == "string" ? t.viewBox.trim().split(/[\s,]+/).map(Number) : [], i = r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0, a = n(t.width) ?? (i ? r[2] : void 0), o = n(t.height) ?? (i ? r[3] : void 0);
	return a && o ? {
		width: a,
		height: o
	} : null;
}
function dt(e, t) {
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
function ft(e) {
	return e.docs.filter((e) => !e.parent).flatMap((t) => {
		let n = lt(e, t).image;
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
export { T as A, r as B, P as C, ge as D, me as E, b as F, l as I, c as L, C as M, w as N, k as O, S as P, i as R, he as S, I as T, B as _, ft as a, Ce as b, Ye as c, Xe as d, je as f, Oe as g, Ee as h, it as i, E as j, A as k, Je as l, V as m, dt as n, lt as o, ke as p, ct as r, tt as s, at as t, Ze as u, Te as v, N as w, F as x, we as y, n as z };
