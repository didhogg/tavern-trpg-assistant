import { n as e } from "./browser-tU2fiENB.js";
// node_modules/pmtiles/dist/esm/index.js
var t = Object.defineProperty, n = Math.pow, r = (e, n) => t(e, "name", {
	value: n,
	configurable: !0
}), i = (e, t, n) => new Promise((r, i) => {
	var a = (e) => {
		try {
			s(n.next(e));
		} catch (e) {
			i(e);
		}
	}, o = (e) => {
		try {
			s(n.throw(e));
		} catch (e) {
			i(e);
		}
	}, s = (e) => e.done ? r(e.value) : Promise.resolve(e.value).then(a, o);
	s((n = n.apply(e, t)).next());
});
r((e, t) => {
	let n = !1, i = "";
	return new (L.GridLayer.extend({
		createTile: r((t, r) => {
			let a = document.createElement("img"), o = new AbortController(), s = o.signal;
			return a.cancel = () => {
				o.abort();
			}, n ||= (e.getHeader().then((e) => {
				e.tileType === 1 || e.tileType === 6 ? console.error("Error: archive contains vector tiles, but leafletRasterLayer is for displaying raster tiles. See https://github.com/protomaps/PMTiles/tree/main/js for details.") : e.tileType === 2 ? i = "image/png" : e.tileType === 3 ? i = "image/jpeg" : e.tileType === 4 ? i = "image/webp" : e.tileType === 5 && (i = "image/avif");
			}), !0), e.getZxy(t.z, t.x, t.y, s).then((e) => {
				if (e) {
					let t = new Blob([e.data], { type: i }), n = window.URL.createObjectURL(t);
					a.src = n;
				} else a.style.display = "none";
				a.cancel = void 0, r(void 0, a);
			}).catch((e) => {
				if (e.name !== "AbortError") throw e;
			}), a;
		}, "createTile"),
		_removeTile: r(function(e) {
			let t = this._tiles[e];
			t && (t.el.cancel && t.el.cancel(), t.el.src && window.URL.revokeObjectURL(t.el.src), t.el.width = 0, t.el.height = 0, t.el.deleted = !0, L.DomUtil.remove(t.el), delete this._tiles[e], this.fire("tileunload", {
				tile: t.el,
				coords: this._keyToTileCoords(e)
			}));
		}, "_removeTile")
	}))(t);
}, "leafletRasterLayer");
var a = r((e) => (t, n) => {
	if (n instanceof AbortController) return e(t, n);
	let i = new AbortController();
	return e(t, i).then((e) => n(void 0, e.data, e.cacheControl || "", e.expires || ""), (e) => n(e)).catch((e) => n(e)), { cancel: r(() => i.abort(), "cancel") };
}, "v3compat");
r(class {
	constructor(e) {
		this.tilev4 = r((e, t) => i(this, null, function* () {
			if (e.type === "json") {
				let n = e.url.substr(10), r = this.tiles.get(n);
				if (r || (r = new N(n), this.tiles.set(n, r)), this.metadata) {
					let n = yield r.getTileJson(e.url);
					return t.signal.throwIfAborted(), { data: n };
				}
				let i = yield r.getHeader();
				return t.signal.throwIfAborted(), (i.minLon >= i.maxLon || i.minLat >= i.maxLat) && console.error(`Bounds of PMTiles archive ${i.minLon},${i.minLat},${i.maxLon},${i.maxLat} are not valid.`), { data: {
					tiles: [`${e.url}/{z}/{x}/{y}`],
					minzoom: i.minZoom,
					maxzoom: i.maxZoom,
					bounds: [
						i.minLon,
						i.minLat,
						i.maxLon,
						i.maxLat
					]
				} };
			}
			let n = /* @__PURE__ */ new RegExp(/pmtiles:\/\/(.+)\/(\d+)\/(\d+)\/(\d+)/), r = e.url.match(n);
			if (!r) throw Error("Invalid PMTiles protocol URL");
			let i = r[1], a = this.tiles.get(i);
			a || (a = new N(i), this.tiles.set(i, a));
			let o = r[2], s = r[3], c = r[4], l = yield a?.getZxy(+o, +s, +c, t.signal);
			if (t.signal.throwIfAborted(), l) return {
				data: new Uint8Array(l.data),
				cacheControl: l.cacheControl,
				expires: l.expires
			};
			let u = yield a.getHeader();
			if (u.tileType === 1 || u.tileType === 6) {
				if (this.errorOnMissingTile) throw Error("Tile not found.");
				return { data: /* @__PURE__ */ new Uint8Array() };
			}
			return { data: null };
		}), "tilev4"), this.tile = a(this.tilev4), this.tiles = /* @__PURE__ */ new Map(), this.metadata = e?.metadata || !1, this.errorOnMissingTile = e?.errorOnMissingTile || !1;
	}
	add(e) {
		this.tiles.set(e.source.getKey(), e);
	}
	get(e) {
		return this.tiles.get(e);
	}
}, "Protocol");
function o(e, t) {
	return (t >>> 0) * 4294967296 + (e >>> 0);
}
r(o, "toNum");
function s(e, t) {
	let n = t.buf, r = n[t.pos++], i = (r & 112) >> 4;
	if (r < 128 || (r = n[t.pos++], i |= (r & 127) << 3, r < 128) || (r = n[t.pos++], i |= (r & 127) << 10, r < 128) || (r = n[t.pos++], i |= (r & 127) << 17, r < 128) || (r = n[t.pos++], i |= (r & 127) << 24, r < 128) || (r = n[t.pos++], i |= (r & 1) << 31, r < 128)) return o(e, i);
	throw Error("Expected varint not more than 10 bytes");
}
r(s, "readVarintRemainder");
function c(e) {
	let t = e.buf, n = t[e.pos++], r = n & 127;
	return n < 128 || (n = t[e.pos++], r |= (n & 127) << 7, n < 128) || (n = t[e.pos++], r |= (n & 127) << 14, n < 128) || (n = t[e.pos++], r |= (n & 127) << 21, n < 128) ? r : (n = t[e.pos], r |= (n & 15) << 28, s(r, e));
}
r(c, "readVarint");
function l(e, t, n, r, i) {
	return i === 0 ? r === 0 ? [n, t] : [e - 1 - n, e - 1 - t] : [t, n];
}
r(l, "rotate");
function u(e, t, n) {
	if (e > 26) throw Error("Tile zoom level exceeds max safe number limit (26)");
	if (t >= 1 << e || n >= 1 << e) throw Error("tile x/y outside zoom level bounds");
	let r = ((1 << e) * (1 << e) - 1) / 3, i = e - 1, [a, o] = [t, n];
	for (let e = 1 << i; e > 0; e >>= 1) {
		let t = a & e, n = o & e;
		r += (3 * t ^ n) * (1 << i), [a, o] = l(e, a, o, t, n), i--;
	}
	return r;
}
r(u, "zxyToTileId");
function d(e) {
	let t = 3 * e + 1;
	return t < 4294967296 ? 31 - Math.clz32(t) : 63 - Math.clz32(t / 4294967296);
}
r(d, "tileIdToZ");
function f(e) {
	let t = d(e) >> 1;
	if (t > 26) throw Error("Tile zoom level exceeds max safe number limit (26)");
	let n = e - ((1 << t) * (1 << t) - 1) / 3, r = 0, i = 0, a = 1 << t;
	for (let e = 1; e < a; e <<= 1) {
		let t = e & n / 2, a = e & (n ^ t);
		[r, i] = l(e, r, i, t, a), n /= 2, r += t, i += a;
	}
	return [
		t,
		r,
		i
	];
}
r(f, "tileIdToZxy");
var p = ((e) => (e[e.Unknown = 0] = "Unknown", e[e.None = 1] = "None", e[e.Gzip = 2] = "Gzip", e[e.Brotli = 3] = "Brotli", e[e.Zstd = 4] = "Zstd", e))(p || {});
function m(t, n) {
	return i(this, null, function* () {
		if (n === 1 || n === 0) return t;
		if (n === 2) {
			if (globalThis.DecompressionStream === void 0) return e(new Uint8Array(t));
			let n = new Response(t).body;
			if (!n) throw Error("Failed to read response stream");
			let r = n.pipeThrough(new globalThis.DecompressionStream("gzip"));
			return new Response(r).arrayBuffer();
		}
		throw Error("Compression method not supported");
	});
}
r(m, "defaultDecompress");
var h = ((e) => (e[e.Unknown = 0] = "Unknown", e[e.Mvt = 1] = "Mvt", e[e.Png = 2] = "Png", e[e.Jpeg = 3] = "Jpeg", e[e.Webp = 4] = "Webp", e[e.Avif = 5] = "Avif", e[e.Mlt = 6] = "Mlt", e))(h || {});
function g(e) {
	return e === 1 ? ".mvt" : e === 2 ? ".png" : e === 3 ? ".jpg" : e === 4 ? ".webp" : e === 5 ? ".avif" : e === 6 ? ".mlt" : "";
}
r(g, "tileTypeExt");
var _ = 127;
function v(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = r + n >> 1, a = t - e[i].tileId;
		if (a > 0) n = i + 1;
		else if (a < 0) r = i - 1;
		else return e[i];
	}
	return r >= 0 && (e[r].runLength === 0 || t - e[r].tileId < e[r].runLength) ? e[r] : null;
}
r(v, "findTile");
var y = class {
	constructor(e) {
		this.file = e;
	}
	getKey() {
		return this.file.name;
	}
	getBytes(e, t) {
		return i(this, null, function* () {
			return { data: yield this.file.slice(e, e + t).arrayBuffer() };
		});
	}
};
r(y, "FileSource");
var b = y, x = class {
	constructor(e, t = new Headers(), n = void 0) {
		this.url = e, this.customHeaders = t, this.credentials = n, this.mustReload = !1;
		let r = "";
		"navigator" in globalThis && (r = globalThis.navigator?.userAgent ?? "");
		let i = r.indexOf("Windows") > -1, a = /Chrome|Chromium|Edg|OPR|Brave/.test(r);
		this.chromeWindowsNoCache = !1, i && a && (this.chromeWindowsNoCache = !0);
	}
	getKey() {
		return this.url;
	}
	setHeaders(e) {
		this.customHeaders = e;
	}
	getBytes(e, t, n, r) {
		return i(this, null, function* () {
			let i, a;
			n ? a = n : (i = new AbortController(), a = i.signal);
			let o = new Headers(this.customHeaders);
			o.set("range", `bytes=${e}-${e + t - 1}`);
			let s;
			this.mustReload ? s = "reload" : this.chromeWindowsNoCache && (s = "no-store");
			let c = yield fetch(this.url, {
				signal: a,
				cache: s,
				headers: o,
				credentials: this.credentials
			});
			if (e === 0 && c.status === 416) {
				let e = c.headers.get("Content-Range");
				if (!e || !e.startsWith("bytes */")) throw Error("Missing content-length on 416 response");
				let t = +e.substr(8);
				o.set("range", `bytes=0-${t - 1}`), c = yield fetch(this.url, {
					signal: a,
					cache: "reload",
					headers: o,
					credentials: this.credentials
				});
			}
			let l = c.headers.get("Etag");
			if (l != null && l.startsWith("W/") && (l = null), c.status === 416 || r && l && l !== r) throw this.mustReload = !0, new D(`Server returned non-matching ETag ${r} after one retry. Check browser extensions and servers for issues that may affect correct ETag headers.`);
			if (c.status >= 300) throw Error(`Bad response code: ${c.status}`);
			let u = c.headers.get("Content-Length");
			if (c.status === 200 && (!u || +u > t)) throw i && i.abort(), /* @__PURE__ */ Error("Server returned no content-length header or content-length exceeding request. Check that your storage backend supports HTTP Byte Serving.");
			return {
				data: yield c.arrayBuffer(),
				etag: l || void 0,
				cacheControl: c.headers.get("Cache-Control") || void 0,
				expires: c.headers.get("Expires") || void 0
			};
		});
	}
};
r(x, "FetchSource");
var S = x;
function C(e, t) {
	let r = e.getUint32(t + 4, !0), i = e.getUint32(t + 0, !0);
	return r * n(2, 32) + i;
}
r(C, "getUint64");
function w(e, t) {
	let n = new DataView(e), r = n.getUint8(7);
	if (r > 3) throw Error(`Archive is spec version ${r} but this library supports up to spec version 3`);
	return {
		specVersion: r,
		rootDirectoryOffset: C(n, 8),
		rootDirectoryLength: C(n, 16),
		jsonMetadataOffset: C(n, 24),
		jsonMetadataLength: C(n, 32),
		leafDirectoryOffset: C(n, 40),
		leafDirectoryLength: C(n, 48),
		tileDataOffset: C(n, 56),
		tileDataLength: C(n, 64),
		numAddressedTiles: C(n, 72),
		numTileEntries: C(n, 80),
		numTileContents: C(n, 88),
		clustered: n.getUint8(96) === 1,
		internalCompression: n.getUint8(97),
		tileCompression: n.getUint8(98),
		tileType: n.getUint8(99),
		minZoom: n.getUint8(100),
		maxZoom: n.getUint8(101),
		minLon: n.getInt32(102, !0) / 1e7,
		minLat: n.getInt32(106, !0) / 1e7,
		maxLon: n.getInt32(110, !0) / 1e7,
		maxLat: n.getInt32(114, !0) / 1e7,
		centerZoom: n.getUint8(118),
		centerLon: n.getInt32(119, !0) / 1e7,
		centerLat: n.getInt32(123, !0) / 1e7,
		etag: t
	};
}
r(w, "bytesToHeader");
function T(e) {
	let t = {
		buf: new Uint8Array(e),
		pos: 0
	}, n = c(t), r = [], i = 0;
	for (let e = 0; e < n; e++) {
		let e = c(t);
		r.push({
			tileId: i + e,
			offset: 0,
			length: 0,
			runLength: 1
		}), i += e;
	}
	for (let e = 0; e < n; e++) r[e].runLength = c(t);
	for (let e = 0; e < n; e++) r[e].length = c(t);
	for (let e = 0; e < n; e++) {
		let n = c(t);
		n === 0 && e > 0 ? r[e].offset = r[e - 1].offset + r[e - 1].length : r[e].offset = n - 1;
	}
	return r;
}
r(T, "deserializeIndex");
var E = class extends Error {};
r(E, "EtagMismatch");
var D = E;
function O(e, t) {
	return i(this, null, function* () {
		let n = yield e.getBytes(0, 16384);
		if (new DataView(n.data).getUint16(0, !0) !== 19792) throw Error("Wrong magic number for PMTiles archive");
		let r = w(n.data.slice(0, _), n.etag), i = n.data.slice(r.rootDirectoryOffset, r.rootDirectoryOffset + r.rootDirectoryLength), a = `${e.getKey()}|${r.etag || ""}|${r.rootDirectoryOffset}|${r.rootDirectoryLength}`, o = T(yield t(i, r.internalCompression));
		return [r, [
			a,
			o.length,
			o
		]];
	});
}
r(O, "getHeaderAndRoot");
function k(e, t, n, r, a, o) {
	return i(this, null, function* () {
		let i = T(yield t((yield e.getBytes(n, r, o, a.etag)).data, a.internalCompression));
		if (i.length === 0) throw Error("Empty directory is invalid");
		return i;
	});
}
r(k, "getDirectory"), r(class {
	constructor(e = 100, t = !0, n = m) {
		this.cache = /* @__PURE__ */ new Map(), this.maxCacheEntries = e, this.counter = 1, this.decompress = n;
	}
	getHeader(e) {
		return i(this, null, function* () {
			let t = e.getKey(), n = this.cache.get(t);
			if (n) return n.lastUsed = this.counter++, n.data;
			let r = yield O(e, this.decompress);
			return r[1] && this.cache.set(r[1][0], {
				lastUsed: this.counter++,
				data: r[1][2]
			}), this.cache.set(t, {
				lastUsed: this.counter++,
				data: r[0]
			}), this.prune(), r[0];
		});
	}
	getDirectory(e, t, n, r, a) {
		return i(this, null, function* () {
			let i = `${e.getKey()}|${r.etag || ""}|${t}|${n}`, o = this.cache.get(i);
			if (o) return o.lastUsed = this.counter++, o.data;
			let s = yield k(e, this.decompress, t, n, r, a);
			return this.cache.set(i, {
				lastUsed: this.counter++,
				data: s
			}), this.prune(), s;
		});
	}
	prune() {
		if (this.cache.size > this.maxCacheEntries) {
			let e = 1 / 0, t;
			this.cache.forEach((n, r) => {
				n.lastUsed < e && (e = n.lastUsed, t = r);
			}), t && this.cache.delete(t);
		}
	}
	invalidate(e) {
		return i(this, null, function* () {
			this.cache.delete(e.getKey());
		});
	}
}, "ResolvedValueCache");
var A = class {
	constructor(e = 100, t = !0, n = m) {
		this.cache = /* @__PURE__ */ new Map(), this.invalidations = /* @__PURE__ */ new Map(), this.pendingFetches = /* @__PURE__ */ new Map(), this.maxCacheEntries = e, this.counter = 1, this.decompress = n;
	}
	getHeader(e) {
		return i(this, null, function* () {
			let t = e.getKey(), n = this.cache.get(t);
			if (n) return n.lastUsed = this.counter++, yield n.data;
			let r = new Promise((t, n) => {
				O(e, this.decompress).then((e) => {
					e[1] && this.cache.set(e[1][0], {
						lastUsed: this.counter++,
						data: Promise.resolve(e[1][2])
					}), t(e[0]), this.prune();
				}).catch((e) => {
					n(e);
				});
			});
			return this.cache.set(t, {
				lastUsed: this.counter++,
				data: r
			}), r;
		});
	}
	trackSignal(e, t, n) {
		t.refs++, n.addEventListener("abort", () => {
			--t.refs <= 0 && this.pendingFetches.get(e) === t && (t.controller.abort(), this.cache.delete(e), this.pendingFetches.delete(e));
		}, { once: !0 });
	}
	getDirectory(e, t, n, r, a) {
		return i(this, null, function* () {
			let i = `${e.getKey()}|${r.etag || ""}|${t}|${n}`, o = this.cache.get(i);
			if (o) {
				o.lastUsed = this.counter++;
				let e = this.pendingFetches.get(i);
				return e && this.trackSignal(i, e, a ?? new AbortController().signal), yield o.data;
			}
			let s = new AbortController(), c = {
				controller: s,
				refs: 0
			};
			this.trackSignal(i, c, a ?? new AbortController().signal), this.pendingFetches.set(i, c);
			let l = new Promise((a, o) => {
				k(e, this.decompress, t, n, r, s.signal).then((e) => {
					this.pendingFetches.delete(i), a(e), this.prune();
				}).catch((e) => {
					o(e);
				});
			});
			return this.cache.set(i, {
				lastUsed: this.counter++,
				data: l
			}), l;
		});
	}
	prune() {
		if (this.cache.size >= this.maxCacheEntries) {
			let e = 1 / 0, t;
			this.cache.forEach((n, r) => {
				n.lastUsed < e && (e = n.lastUsed, t = r);
			}), t && this.cache.delete(t);
		}
	}
	invalidate(e) {
		return i(this, null, function* () {
			let t = e.getKey();
			if (this.invalidations.get(t)) return yield this.invalidations.get(t);
			this.cache.delete(e.getKey());
			let n = new Promise((n, r) => {
				this.getHeader(e).then((e) => {
					n(), this.invalidations.delete(t);
				}).catch((e) => {
					r(e);
				});
			});
			this.invalidations.set(t, n);
		});
	}
};
r(A, "SharedPromiseCache");
var j = A, M = class {
	constructor(e, t, n) {
		this.source = typeof e == "string" ? new S(e) : e, this.decompress = n || m, this.cache = t || new j();
	}
	getHeader() {
		return i(this, null, function* () {
			return yield this.cache.getHeader(this.source);
		});
	}
	getZxyAttempt(e, t, n, r) {
		return i(this, null, function* () {
			let i = u(e, t, n), a = yield this.cache.getHeader(this.source);
			if (r?.throwIfAborted(), e < a.minZoom || e > a.maxZoom) return;
			let o = a.rootDirectoryOffset, s = a.rootDirectoryLength;
			for (let e = 0; e <= 3; e++) {
				let e = yield this.cache.getDirectory(this.source, o, s, a, r);
				r?.throwIfAborted();
				let t = v(e, i);
				if (t) {
					if (t.runLength > 0) {
						let e = yield this.source.getBytes(a.tileDataOffset + t.offset, t.length, r, a.etag);
						return {
							data: yield this.decompress(e.data, a.tileCompression),
							cacheControl: e.cacheControl,
							expires: e.expires
						};
					}
					o = a.leafDirectoryOffset + t.offset, s = t.length;
				} else return;
			}
			throw Error("Maximum directory depth exceeded");
		});
	}
	getZxy(e, t, n, r) {
		return i(this, null, function* () {
			try {
				return yield this.getZxyAttempt(e, t, n, r);
			} catch (i) {
				if (i instanceof D) return this.cache.invalidate(this.source), yield this.getZxyAttempt(e, t, n, r);
				throw i;
			}
		});
	}
	getMetadataAttempt() {
		return i(this, null, function* () {
			let e = yield this.cache.getHeader(this.source), t = yield this.source.getBytes(e.jsonMetadataOffset, e.jsonMetadataLength, void 0, e.etag), n = yield this.decompress(t.data, e.internalCompression), r = new TextDecoder("utf-8");
			return JSON.parse(r.decode(n));
		});
	}
	getMetadata() {
		return i(this, null, function* () {
			try {
				return yield this.getMetadataAttempt();
			} catch (e) {
				if (e instanceof D) return this.cache.invalidate(this.source), yield this.getMetadataAttempt();
				throw e;
			}
		});
	}
	getTileJson(e) {
		return i(this, null, function* () {
			let t = yield this.getHeader(), n = yield this.getMetadata();
			return {
				tilejson: "3.0.0",
				scheme: "xyz",
				tiles: [`${e}/{z}/{x}/{y}${g(t.tileType)}`],
				vector_layers: n.vector_layers,
				attribution: n.attribution,
				description: n.description,
				name: n.name,
				version: n.version,
				bounds: [
					t.minLon,
					t.minLat,
					t.maxLon,
					t.maxLat
				],
				center: [
					t.centerLon,
					t.centerLat,
					t.centerZoom
				],
				minzoom: t.minZoom,
				maxzoom: t.maxZoom
			};
		});
	}
};
r(M, "PMTiles");
var N = M;
export { b as FileSource, N as PMTiles, h as TileType, f as tileIdToZxy };
