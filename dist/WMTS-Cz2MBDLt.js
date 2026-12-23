import { $ as e, $t as t, At as n, Ft as r, b as i, c as a, f as o, g as s, h as c, l, m as u, n as d, nt as f, r as p, s as m, t as h, u as g, wt as _, x as v } from "./TileEventType-34OT22gt.js";
import { H as y, M as b } from "./extent-D4JpcwEn.js";
// node_modules/ol/tilegrid/WMTS.js
var x = class extends a {
	constructor(e) {
		super({
			extent: e.extent,
			origin: e.origin,
			origins: e.origins,
			resolutions: e.resolutions,
			tileSize: e.tileSize,
			tileSizes: e.tileSizes,
			sizes: e.sizes,
			tileRanges: e.tileRanges,
			minZoom: e.minZoom
		}), this.matrixIds_ = e.matrixIds;
	}
	getMatrixId(e) {
		return this.matrixIds_[e];
	}
	getMatrixIds() {
		return this.matrixIds_;
	}
};
function S(e, t, n) {
	let r = [], a = [], o = [], s = [], c = [], l = [];
	n = n === void 0 ? [] : n;
	let u = "TileMatrix", d = "Identifier", p = "ScaleDenominator", m = "TopLeftCorner", h = e.SupportedCRS, g = f(h);
	if (!g) throw Error(`Unsupported projection: ${h}`);
	let _ = g.getMetersPerUnit();
	if (_ === void 0) throw Error(`Projection ${h} has no meters per unit`);
	let v = g.getAxisOrientation().startsWith("ne"), y = e[u];
	return y.sort(function(e, t) {
		return t[p] - e[p];
	}), y.forEach(function(t) {
		let f;
		if (f = n.length > 0 ? n.find(function(n) {
			return t[d] == n[u] || !t[d].includes(":") && e[d] + ":" + t[d] === n[u];
		}) : !0, f) {
			a.push(t[d]);
			let e = t[p] * 28e-5 / _, u = t.TileWidth, h = t.TileHeight;
			if (v ? o.push([t[m][1], t[m][0]]) : o.push(t[m]), r.push(e), s.push(u == h ? u : [u, h]), c.push([t.MatrixWidth, t.MatrixHeight]), n.length > 0 && f !== !0) {
				let e = f;
				l.push(new i(e.MinTileCol, e.MaxTileCol, e.MinTileRow, e.MaxTileRow));
			}
		}
	}), new x({
		extent: t,
		origins: o,
		resolutions: r,
		matrixIds: a,
		tileSizes: s,
		sizes: l.length === 0 ? c : void 0,
		tileRanges: l.length > 0 ? l : void 0
	});
}
// node_modules/ol/tileurlfunction.js
function C(e, t) {
	return (function(n, r, i) {
		if (!n) return;
		let a, s = n[0];
		if (t) {
			let e = t.getFullTileRange(s);
			e && (a = e.getHeight() - 1);
		}
		return o(e, s, n[1], n[2], a);
	});
}
function w(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = C(e[i], t);
	return T(r);
}
function T(e) {
	return e.length === 1 ? e[0] : (function(t, n, r) {
		if (!t) return;
		let i = c(t);
		return e[_(i, e.length)](t, n, r);
	});
}
// node_modules/ol/source/UrlTile.js
var E = class e extends d {
	constructor(t) {
		super({
			attributions: t.attributions,
			cacheSize: t.cacheSize,
			projection: t.projection,
			state: t.state,
			tileGrid: t.tileGrid,
			tilePixelRatio: t.tilePixelRatio,
			wrapX: t.wrapX,
			transition: t.transition,
			interpolate: t.interpolate,
			key: t.key,
			attributionsCollapsible: t.attributionsCollapsible,
			zDirection: t.zDirection
		}), this.generateTileUrlFunction_ = this.tileUrlFunction === e.prototype.tileUrlFunction, this.tileLoadFunction = t.tileLoadFunction, t.tileUrlFunction && (this.tileUrlFunction = t.tileUrlFunction), this.urls = null, t.urls ? this.setUrls(t.urls) : t.url && this.setUrl(t.url), this.tileLoadingKeys_ = {};
	}
	getTileLoadFunction() {
		return this.tileLoadFunction;
	}
	getTileUrlFunction() {
		return Object.getPrototypeOf(this).tileUrlFunction === this.tileUrlFunction ? this.tileUrlFunction.bind(this) : this.tileUrlFunction;
	}
	getUrls() {
		return this.urls;
	}
	handleTileChange(e) {
		let t = e.target, r = y(t), i = t.getState(), a;
		i == n.LOADING ? (this.tileLoadingKeys_[r] = !0, a = h.TILELOADSTART) : r in this.tileLoadingKeys_ && (delete this.tileLoadingKeys_[r], a = i == n.ERROR ? h.TILELOADERROR : i == n.LOADED ? h.TILELOADEND : void 0), a != null && this.dispatchEvent(new p(a, t));
	}
	setTileLoadFunction(e) {
		this.tileLoadFunction = e, this.changed();
	}
	setTileUrlFunction(e, t) {
		this.tileUrlFunction = e, t === void 0 ? this.changed() : this.setKey(t);
	}
	setUrl(e) {
		let t = g(e);
		this.urls = t, this.setUrls(t);
	}
	setUrls(e) {
		this.urls = e;
		let t = e.join("\n");
		this.generateTileUrlFunction_ ? this.setTileUrlFunction(w(e, this.tileGrid), t) : this.setKey(t);
	}
	tileUrlFunction(e, t, n) {}
}, D = class extends E {
	constructor(e) {
		super({
			attributions: e.attributions,
			cacheSize: e.cacheSize,
			projection: e.projection,
			state: e.state,
			tileGrid: e.tileGrid,
			tileLoadFunction: e.tileLoadFunction ? e.tileLoadFunction : O,
			tilePixelRatio: e.tilePixelRatio,
			tileUrlFunction: e.tileUrlFunction,
			url: e.url,
			urls: e.urls,
			wrapX: e.wrapX,
			transition: e.transition,
			interpolate: e.interpolate === void 0 || e.interpolate,
			key: e.key,
			attributionsCollapsible: e.attributionsCollapsible,
			zDirection: e.zDirection
		}), this.crossOrigin = e.crossOrigin === void 0 ? null : e.crossOrigin, this.referrerPolicy = e.referrerPolicy, this.tileClass = e.tileClass === void 0 ? v : e.tileClass, this.tileGridForProjection = {}, this.reprojectionErrorThreshold_ = e.reprojectionErrorThreshold, this.renderReprojectionEdges_ = !1;
	}
	getGutterForProjection(t) {
		let n = this.getProjection();
		return n && t && !e(n, t) ? 0 : this.getGutter();
	}
	getGutter() {
		return 0;
	}
	getKey() {
		let e = super.getKey();
		return this.getInterpolate() || (e += ":disable-interpolation"), e;
	}
	getTileGridForProjection(t) {
		let n = this.getProjection();
		if (this.tileGrid && (!n || e(n, t))) return this.tileGrid;
		let r = y(t);
		return r in this.tileGridForProjection || (this.tileGridForProjection[r] = m(t)), this.tileGridForProjection[r];
	}
	createTile_(e, r, i, a, o, s) {
		let c = [
			e,
			r,
			i
		], l = this.getTileCoordForTileUrlFunction(c, o), u = l ? this.tileUrlFunction(l, a, o) : void 0, d = new this.tileClass(c, u === void 0 ? n.EMPTY : n.IDLE, u === void 0 ? "" : u, {
			crossOrigin: this.crossOrigin,
			referrerPolicy: this.referrerPolicy
		}, this.tileLoadFunction, this.tileOptions);
		return d.key = s, d.addEventListener(t.CHANGE, this.handleTileChange.bind(this)), d;
	}
	getTile(t, n, r, i, a, o) {
		let c = this.getProjection();
		if (!c || !a || e(c, a)) return this.getTileInternal(t, n, r, i, c || a);
		let l = [
			t,
			n,
			r
		], u = this.getKey(), d = this.getTileGridForProjection(c), f = this.getTileGridForProjection(a), p = this.getTileCoordForTileUrlFunction(l, a) || l, m = new s(c, d, a, f, l, p, this.getTilePixelRatio(i), this.getGutter(), (e, t, n, r) => this.getTileInternal(e, t, n, r, c, o), this.reprojectionErrorThreshold_, this.renderReprojectionEdges_, this.tileOptions);
		return m.key = u, m;
	}
	getTileInternal(e, t, n, r, i, a) {
		let o = this.getKey(), s = u(this, o, e, t, n);
		if (a && a.containsKey(s)) return a.get(s);
		let c = this.createTile_(e, t, n, r, i, o);
		return a?.set(s, c), c;
	}
	setRenderReprojectionEdges(e) {
		this.renderReprojectionEdges_ != e && (this.renderReprojectionEdges_ = e, this.changed());
	}
	setTileGridForProjection(e, t) {
		let n = f(e);
		if (n) {
			let e = y(n);
			e in this.tileGridForProjection || (this.tileGridForProjection[e] = t);
		}
	}
};
function O(e, t) {
	if (r) {
		let n = e.getCrossOrigin(), r = "same-origin", i = "same-origin";
		n === "anonymous" || n === "" ? (r = "cors", i = "omit") : n === "use-credentials" && (r = "cors", i = "include");
		let a = {
			mode: r,
			credentials: i,
			referrerPolicy: e.getReferrerPolicy()
		};
		fetch(t, a).then((e) => {
			if (!e.ok) throw Error(`HTTP ${e.status}`);
			return e.blob();
		}).then((e) => createImageBitmap(e)).then((t) => {
			let n = e.getImage();
			if (!n) return;
			n.width = t.width, n.height = t.height;
			let r = n.getContext("2d");
			r && (r.drawImage(t, 0, 0), t.close?.(), n.dispatchEvent(new Event("load")));
		}).catch(() => {
			e.getImage()?.dispatchEvent(new Event("error"));
		});
	} else e.getImage().src = t;
}
// node_modules/ol/source/WMTS.js
var k = class extends D {
	constructor(e) {
		let t = e.requestEncoding === void 0 ? "KVP" : e.requestEncoding, n = e.tileGrid, r = e.urls;
		r === void 0 && e.url !== void 0 && (r = g(e.url)), super({
			attributions: e.attributions,
			attributionsCollapsible: e.attributionsCollapsible,
			cacheSize: e.cacheSize,
			crossOrigin: e.crossOrigin,
			referrerPolicy: e.referrerPolicy,
			interpolate: e.interpolate,
			projection: e.projection,
			reprojectionErrorThreshold: e.reprojectionErrorThreshold,
			tileClass: e.tileClass,
			tileGrid: n,
			tileLoadFunction: e.tileLoadFunction,
			tilePixelRatio: e.tilePixelRatio,
			urls: r,
			wrapX: e.wrapX !== void 0 && e.wrapX,
			transition: e.transition,
			zDirection: e.zDirection
		}), this.version_ = e.version === void 0 ? "1.0.0" : e.version, this.format_ = e.format === void 0 ? "image/jpeg" : e.format, this.dimensions_ = e.dimensions === void 0 ? {} : e.dimensions, this.layer_ = e.layer, this.matrixSet_ = e.matrixSet, this.style_ = e.style, this.requestEncoding_ = t, this.setKey(this.getKeyForDimensions_()), r && r.length > 0 && (this.tileUrlFunction = T(r.map(this.createFromWMTSTemplate.bind(this))));
	}
	setUrls(e) {
		this.urls = e;
		let t = e.join("\n");
		this.setTileUrlFunction(T(e.map(this.createFromWMTSTemplate.bind(this))), t);
	}
	getDimensions() {
		return this.dimensions_;
	}
	getFormat() {
		return this.format_;
	}
	getLayer() {
		return this.layer_;
	}
	getMatrixSet() {
		return this.matrixSet_;
	}
	getRequestEncoding() {
		return this.requestEncoding_;
	}
	getStyle() {
		return this.style_;
	}
	getVersion() {
		return this.version_;
	}
	getKeyForDimensions_() {
		let e = this.urls ? this.urls.slice(0) : [];
		for (let t in this.dimensions_) e.push(t + "-" + this.dimensions_[t]);
		return e.join("/");
	}
	updateDimensions(e) {
		Object.assign(this.dimensions_, e), this.setKey(this.getKeyForDimensions_());
	}
	createFromWMTSTemplate(e) {
		let t = this.requestEncoding_, n = {
			layer: this.layer_,
			style: this.style_,
			tilematrixset: this.matrixSet_
		};
		t == "KVP" && Object.assign(n, {
			Service: "WMTS",
			Request: "GetTile",
			Version: this.version_,
			Format: this.format_
		}), e = t == "KVP" ? l(e, n) : e.replace(/\{(\w+?)\}/g, function(e, t) {
			return t.toLowerCase() in n ? n[t.toLowerCase()] : e;
		});
		let r = this.tileGrid, i = this.dimensions_;
		return (function(n, a, o) {
			if (!n) return;
			let s = {
				TileMatrix: r.getMatrixId(n[0]),
				TileCol: n[1],
				TileRow: n[2]
			};
			Object.assign(s, i);
			let c = e;
			return c = t == "KVP" ? l(c, s) : c.replace(/\{(\w+?)\}/g, function(e, t) {
				return encodeURIComponent(String(s[t]));
			}), c;
		});
	}
};
function A(t, n) {
	let r = t.Contents, i = r.Layer?.find(function(e) {
		return e.Identifier == n.layer;
	});
	if (!i) return null;
	let a = r.TileMatrixSet, o;
	o = i.TileMatrixSetLink.length > 1 ? "matrixSet" in n ? i.TileMatrixSetLink.findIndex(function(e) {
		return e.TileMatrixSet == n.matrixSet;
	}) : "projection" in n ? i.TileMatrixSetLink.findIndex(function(t) {
		let r = a.find(function(e) {
			return e.Identifier == t.TileMatrixSet;
		});
		if (!r || !("SupportedCRS" in r)) return !1;
		let i = r.SupportedCRS, o = f(i), s = f(n.projection);
		return o && s ? e(o, s) : i == n.projection;
	}) : 0 : 0, o < 0 && (o = 0);
	let s = i.TileMatrixSetLink[o].TileMatrixSet, c = i.TileMatrixSetLink[o].TileMatrixSetLimits, l = i.Format[0];
	"format" in n && (l = n.format), o = i.Style.findIndex(function(e) {
		return "style" in n ? e.Title == n.style : e.isDefault;
	}), o < 0 && (o = 0);
	let u = i.Style[o].Identifier, d = {};
	"Dimension" in i && i.Dimension.forEach(function(e, t, n) {
		let r = e.Identifier, i = e.Default;
		i === void 0 && (i = e.Value[0]), d[r] = i;
	});
	let p = r.TileMatrixSet.find(function(e) {
		return e.Identifier == s;
	});
	if (!p) return null;
	let m, h = p.SupportedCRS;
	if (h && (m = f(h)), "projection" in n) {
		let t = f(n.projection);
		t && (!m || e(t, m)) && (m = t);
	}
	if (!m) return null;
	let g = !1, _ = m.getAxisOrientation().startsWith("ne"), v = p.TileMatrix[0], y = i.BoundingBox?.find((t) => {
		let n = f(t.crs);
		return n && e(n, m);
	})?.extent ?? p.BoundingBox;
	y && _ && (y = [
		y[1],
		y[0],
		y[3],
		y[2]
	]);
	let x = m.getExtent();
	if (m.canWrapX() && x) {
		let e = _ ? [v.TopLeftCorner[1], v.TopLeftCorner[0]] : v.TopLeftCorner, t = b(x) / (v.MatrixWidth * v.TileWidth);
		g = Math.abs(e[0] - x[0]) < t;
	}
	let C = S(p, y, c), w = [], T = n.requestEncoding;
	if (T = T === void 0 ? "" : T, "OperationsMetadata" in t && "GetTile" in t.OperationsMetadata) {
		let e = t.OperationsMetadata.GetTile.DCP.HTTP.Get;
		for (let t = 0, n = e.length; t < n; ++t) if (e[t].Constraint) {
			let n = e[t].Constraint.find(function(e) {
				return e.name == "GetEncoding";
			})?.AllowedValues.Value;
			if (T === "" && (T = n[0]), T === "KVP") n.includes("KVP") && w.push(e[t].href);
			else break;
		} else e[t].href && (T = "KVP", w.push(e[t].href));
	}
	return w.length === 0 && (T = "REST", i.ResourceURL.forEach(function(e) {
		e.resourceType === "tile" && (l = e.format, w.push(e.template));
	})), {
		urls: w,
		layer: n.layer,
		matrixSet: s,
		format: l,
		projection: m,
		requestEncoding: T,
		tileGrid: C,
		style: u,
		dimensions: d,
		wrapX: g,
		crossOrigin: n.crossOrigin
	};
}
export { k as default, A as optionsFromCapabilities };
