import { L as e, P as t, St as n, Vt as r, _t as i, ut as a } from "./Image-BcYup0Pn.js";
import { H as o, M as s } from "./extent-D4JpcwEn.js";
import { b as c, c as l, f as u, g as d, h as f, l as p, m, n as h, r as g, s as _, t as v, u as y, x as b } from "./TileEventType-D7qpeD6T.js";
// node_modules/ol/tilegrid/WMTS.js
var x = class extends l {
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
function S(t, n, r) {
	let i = [], a = [], o = [], s = [], l = [], u = [];
	r = r === void 0 ? [] : r;
	let d = "TileMatrix", f = "Identifier", p = "ScaleDenominator", m = "TopLeftCorner", h = t.SupportedCRS, g = e(h);
	if (!g) throw Error(`Unsupported projection: ${h}`);
	let _ = g.getMetersPerUnit();
	if (_ === void 0) throw Error(`Projection ${h} has no meters per unit`);
	let v = g.getAxisOrientation().startsWith("ne"), y = t[d];
	return y.sort(function(e, t) {
		return t[p] - e[p];
	}), y.forEach(function(e) {
		let n;
		if (n = r.length > 0 ? r.find(function(n) {
			return e[f] == n[d] || !e[f].includes(":") && t[f] + ":" + e[f] === n[d];
		}) : !0, n) {
			a.push(e[f]);
			let t = e[p] * 28e-5 / _, d = e.TileWidth, h = e.TileHeight;
			if (v ? o.push([e[m][1], e[m][0]]) : o.push(e[m]), i.push(t), s.push(d == h ? d : [d, h]), l.push([e.MatrixWidth, e.MatrixHeight]), r.length > 0 && n !== !0) {
				let e = n;
				u.push(new c(e.MinTileCol, e.MaxTileCol, e.MinTileRow, e.MaxTileRow));
			}
		}
	}), new x({
		extent: n,
		origins: o,
		resolutions: i,
		matrixIds: a,
		tileSizes: s,
		sizes: u.length === 0 ? l : void 0,
		tileRanges: u.length > 0 ? u : void 0
	});
}
// node_modules/ol/tileurlfunction.js
function C(e, t) {
	return (function(n, r, i) {
		if (!n) return;
		let a, o = n[0];
		if (t) {
			let e = t.getFullTileRange(o);
			e && (a = e.getHeight() - 1);
		}
		return u(e, o, n[1], n[2], a);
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
		let i = f(t);
		return e[a(i, e.length)](t, n, r);
	});
}
// node_modules/ol/source/UrlTile.js
var E = class e extends h {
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
		let t = e.target, n = o(t), r = t.getState(), a;
		r == i.LOADING ? (this.tileLoadingKeys_[n] = !0, a = v.TILELOADSTART) : n in this.tileLoadingKeys_ && (delete this.tileLoadingKeys_[n], a = r == i.ERROR ? v.TILELOADERROR : r == i.LOADED ? v.TILELOADEND : void 0), a != null && this.dispatchEvent(new g(a, t));
	}
	setTileLoadFunction(e) {
		this.tileLoadFunction = e, this.changed();
	}
	setTileUrlFunction(e, t) {
		this.tileUrlFunction = e, t === void 0 ? this.changed() : this.setKey(t);
	}
	setUrl(e) {
		let t = y(e);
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
		}), this.crossOrigin = e.crossOrigin === void 0 ? null : e.crossOrigin, this.referrerPolicy = e.referrerPolicy, this.tileClass = e.tileClass === void 0 ? b : e.tileClass, this.tileGridForProjection = {}, this.reprojectionErrorThreshold_ = e.reprojectionErrorThreshold, this.renderReprojectionEdges_ = !1;
	}
	getGutterForProjection(e) {
		let n = this.getProjection();
		return n && e && !t(n, e) ? 0 : this.getGutter();
	}
	getGutter() {
		return 0;
	}
	getKey() {
		let e = super.getKey();
		return this.getInterpolate() || (e += ":disable-interpolation"), e;
	}
	getTileGridForProjection(e) {
		let n = this.getProjection();
		if (this.tileGrid && (!n || t(n, e))) return this.tileGrid;
		let r = o(e);
		return r in this.tileGridForProjection || (this.tileGridForProjection[r] = _(e)), this.tileGridForProjection[r];
	}
	createTile_(e, t, n, a, o, s) {
		let c = [
			e,
			t,
			n
		], l = this.getTileCoordForTileUrlFunction(c, o), u = l ? this.tileUrlFunction(l, a, o) : void 0, d = new this.tileClass(c, u === void 0 ? i.EMPTY : i.IDLE, u === void 0 ? "" : u, {
			crossOrigin: this.crossOrigin,
			referrerPolicy: this.referrerPolicy
		}, this.tileLoadFunction, this.tileOptions);
		return d.key = s, d.addEventListener(r.CHANGE, this.handleTileChange.bind(this)), d;
	}
	getTile(e, n, r, i, a, o) {
		let s = this.getProjection();
		if (!s || !a || t(s, a)) return this.getTileInternal(e, n, r, i, s || a);
		let c = [
			e,
			n,
			r
		], l = this.getKey(), u = this.getTileGridForProjection(s), f = this.getTileGridForProjection(a), p = this.getTileCoordForTileUrlFunction(c, a) || c, m = new d(s, u, a, f, c, p, this.getTilePixelRatio(i), this.getGutter(), (e, t, n, r) => this.getTileInternal(e, t, n, r, s, o), this.reprojectionErrorThreshold_, this.renderReprojectionEdges_, this.tileOptions);
		return m.key = l, m;
	}
	getTileInternal(e, t, n, r, i, a) {
		let o = this.getKey(), s = m(this, o, e, t, n);
		if (a && a.containsKey(s)) return a.get(s);
		let c = this.createTile_(e, t, n, r, i, o);
		return a?.set(s, c), c;
	}
	setRenderReprojectionEdges(e) {
		this.renderReprojectionEdges_ != e && (this.renderReprojectionEdges_ = e, this.changed());
	}
	setTileGridForProjection(t, n) {
		let r = e(t);
		if (r) {
			let e = o(r);
			e in this.tileGridForProjection || (this.tileGridForProjection[e] = n);
		}
	}
};
function O(e, t) {
	if (n) {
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
		r === void 0 && e.url !== void 0 && (r = y(e.url)), super({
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
		}), e = t == "KVP" ? p(e, n) : e.replace(/\{(\w+?)\}/g, function(e, t) {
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
			return c = t == "KVP" ? p(c, s) : c.replace(/\{(\w+?)\}/g, function(e, t) {
				return encodeURIComponent(String(s[t]));
			}), c;
		});
	}
};
function A(n, r) {
	let i = n.Contents, a = i.Layer?.find(function(e) {
		return e.Identifier == r.layer;
	});
	if (!a) return null;
	let o = i.TileMatrixSet, c;
	c = a.TileMatrixSetLink.length > 1 ? "matrixSet" in r ? a.TileMatrixSetLink.findIndex(function(e) {
		return e.TileMatrixSet == r.matrixSet;
	}) : "projection" in r ? a.TileMatrixSetLink.findIndex(function(n) {
		let i = o.find(function(e) {
			return e.Identifier == n.TileMatrixSet;
		});
		if (!i || !("SupportedCRS" in i)) return !1;
		let a = i.SupportedCRS, s = e(a), c = e(r.projection);
		return s && c ? t(s, c) : a == r.projection;
	}) : 0 : 0, c < 0 && (c = 0);
	let l = a.TileMatrixSetLink[c].TileMatrixSet, u = a.TileMatrixSetLink[c].TileMatrixSetLimits, d = a.Format[0];
	"format" in r && (d = r.format), c = a.Style.findIndex(function(e) {
		return "style" in r ? e.Title == r.style : e.isDefault;
	}), c < 0 && (c = 0);
	let f = a.Style[c].Identifier, p = {};
	"Dimension" in a && a.Dimension.forEach(function(e, t, n) {
		let r = e.Identifier, i = e.Default;
		i === void 0 && (i = e.Value[0]), p[r] = i;
	});
	let m = i.TileMatrixSet.find(function(e) {
		return e.Identifier == l;
	});
	if (!m) return null;
	let h, g = m.SupportedCRS;
	if (g && (h = e(g)), "projection" in r) {
		let n = e(r.projection);
		n && (!h || t(n, h)) && (h = n);
	}
	if (!h) return null;
	let _ = !1, v = h.getAxisOrientation().startsWith("ne"), y = m.TileMatrix[0], b = a.BoundingBox?.find((n) => {
		let r = e(n.crs);
		return r && t(r, h);
	})?.extent ?? m.BoundingBox;
	b && v && (b = [
		b[1],
		b[0],
		b[3],
		b[2]
	]);
	let x = h.getExtent();
	if (h.canWrapX() && x) {
		let e = v ? [y.TopLeftCorner[1], y.TopLeftCorner[0]] : y.TopLeftCorner, t = s(x) / (y.MatrixWidth * y.TileWidth);
		_ = Math.abs(e[0] - x[0]) < t;
	}
	let C = S(m, b, u), w = [], T = r.requestEncoding;
	if (T = T === void 0 ? "" : T, "OperationsMetadata" in n && "GetTile" in n.OperationsMetadata) {
		let e = n.OperationsMetadata.GetTile.DCP.HTTP.Get;
		for (let t = 0, n = e.length; t < n; ++t) if (e[t].Constraint) {
			let n = e[t].Constraint.find(function(e) {
				return e.name == "GetEncoding";
			})?.AllowedValues.Value;
			if (T === "" && (T = n[0]), T === "KVP") n.includes("KVP") && w.push(e[t].href);
			else break;
		} else e[t].href && (T = "KVP", w.push(e[t].href));
	}
	return w.length === 0 && (T = "REST", a.ResourceURL.forEach(function(e) {
		e.resourceType === "tile" && (d = e.format, w.push(e.template));
	})), {
		urls: w,
		layer: r.layer,
		matrixSet: l,
		format: d,
		projection: h,
		requestEncoding: T,
		tileGrid: C,
		style: f,
		dimensions: p,
		wrapX: _,
		crossOrigin: r.crossOrigin
	};
}
export { k as default, A as optionsFromCapabilities };
