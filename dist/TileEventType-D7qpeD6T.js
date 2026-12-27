import { C as e, Ct as t, Et as n, G as r, Ht as i, L as a, Lt as o, M as s, R as c, Rt as l, St as u, Tt as d, Ut as f, Vt as p, Y as m, _ as h, _t as g, a as _, ct as v, dt as y, f as b, gt as x, i as S, n as C, o as w, ot as T, q as E, st as D, ut as O, z as ee } from "./Image-BcYup0Pn.js";
import { A as k, C as A, D as j, H as M, M as N, N as te, O as P, R as ne, S as re, V as ie, _ as F, b as I, d as L, g as ae, j as oe, n as R, o as z, u as B, w as se, x as ce, y as le } from "./extent-D4JpcwEn.js";
// node_modules/ol/source/Source.js
var V = class extends t {
	constructor(e) {
		super(), this.projection = a(e.projection), this.attributions_ = H(e.attributions), this.attributionsCollapsible_ = e.attributionsCollapsible ?? !0, this.loading = !1, this.canRotate = !1, this.state_ = e.state === void 0 ? "ready" : e.state, this.wrapX_ = e.wrapX !== void 0 && e.wrapX, this.interpolate_ = !!e.interpolate, this.viewResolver = null, this.viewRejector = null;
		let t = this;
		this.viewPromise_ = new Promise(function(e, n) {
			t.viewResolver = e, t.viewRejector = n;
		});
	}
	getAttributions() {
		return this.attributions_;
	}
	getAttributionsCollapsible() {
		return this.attributionsCollapsible_;
	}
	getProjection() {
		return this.projection;
	}
	getResolutions(e) {
		return null;
	}
	getView() {
		return this.viewPromise_;
	}
	ready() {
		let e = this.getState();
		return e === "ready" ? Promise.resolve() : e === "error" ? Promise.reject(/* @__PURE__ */ Error("Source failed to load")) : new Promise((e, t) => {
			let n = () => {
				let r = this.getState();
				r === "ready" ? (this.un("change", n), e()) : r === "error" && (this.un("change", n), t(/* @__PURE__ */ Error("Source failed to load")));
			};
			this.on("change", n);
		});
	}
	getState() {
		return this.state_;
	}
	getWrapX() {
		return this.wrapX_;
	}
	getInterpolate() {
		return this.interpolate_;
	}
	refresh() {
		this.changed();
	}
	setAttributions(e) {
		this.attributions_ = H(e), this.changed();
	}
	setState(e) {
		this.state_ = e, this.changed();
	}
};
function H(e) {
	return e ? typeof e == "function" ? e : (Array.isArray(e) || (e = [e]), (t) => e) : null;
}
// node_modules/ol/Tile.js
var U = class extends d {
	constructor(e, t, n) {
		super(), n ||= {}, this.tileCoord = e, this.state = t, this.key = "", this.transition_ = n.transition === void 0 ? 250 : n.transition, this.transitionStarts_ = {}, this.interpolate = !!n.interpolate;
	}
	changed() {
		this.dispatchEvent(p.CHANGE);
	}
	release() {
		this.setState(g.EMPTY);
	}
	getKey() {
		return this.key + "/" + this.tileCoord;
	}
	getTileCoord() {
		return this.tileCoord;
	}
	getState() {
		return this.state;
	}
	setState(e) {
		if (this.state !== g.EMPTY) {
			if (this.state !== g.ERROR && this.state > e) throw Error("Tile load sequence violation");
			this.state = e, this.changed();
		}
	}
	load() {
		ie();
	}
	getAlpha(e, t) {
		if (!this.transition_) return 1;
		let n = this.transitionStarts_[e];
		if (!n) n = t, this.transitionStarts_[e] = n;
		else if (n === -1) return 1;
		let r = t - n + 1e3 / 60;
		return r >= this.transition_ ? 1 : m(r / this.transition_);
	}
	inTransition(e) {
		return this.transition_ ? this.transitionStarts_[e] !== -1 : !1;
	}
	endTransition(e) {
		this.transition_ && (this.transitionStarts_[e] = -1);
	}
	disposeInternal() {
		this.release(), super.disposeInternal();
	}
}, ue = class extends U {
	constructor(e, t, n, r, i, a) {
		super(e, t, a), this.crossOrigin_ = r?.crossOrigin, this.referrerPolicy_ = r?.referrerPolicy, this.src_ = n, this.key = n, this.image_, u ? this.image_ = new OffscreenCanvas(1, 1) : (this.image_ = new Image(), this.crossOrigin_ !== null && this.crossOrigin_ !== void 0 && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_)), this.unlisten_ = null, this.tileLoadFunction_ = i;
	}
	getImage() {
		return this.image_;
	}
	setImage(e) {
		this.image_ = e, this.state = g.LOADED, this.unlistenImage_(), this.changed();
	}
	getCrossOrigin() {
		return this.crossOrigin_ ?? null;
	}
	getReferrerPolicy() {
		return this.referrerPolicy_;
	}
	handleImageError_() {
		this.state = g.ERROR, this.unlistenImage_(), this.image_ = de(), this.changed();
	}
	handleImageLoad_() {
		if (u) this.state = g.LOADED;
		else {
			let e = this.image_;
			this.state = e.naturalWidth && e.naturalHeight ? g.LOADED : g.EMPTY;
		}
		this.unlistenImage_(), this.changed();
	}
	load() {
		if (this.state == g.ERROR && (this.state = g.IDLE, this.image_ = new Image(), this.crossOrigin_ !== null && this.crossOrigin_ !== void 0 && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_)), this.state == g.IDLE) {
			this.state = g.LOADING, this.changed(), this.tileLoadFunction_(this, this.src_);
			let e = this.image_;
			e && (this.unlisten_ = C(e, this.handleImageLoad_.bind(this), this.handleImageError_.bind(this)));
		}
	}
	unlistenImage_() {
		this.unlisten_ &&= (this.unlisten_(), null);
	}
	disposeInternal() {
		this.unlistenImage_(), this.image_ = null, super.disposeInternal();
	}
};
function de() {
	let e = w(1, 1);
	return e.fillStyle = "rgba(0,0,0,0)", e.fillRect(0, 0, 1, 1), e.canvas;
}
// node_modules/ol/TileRange.js
var W = class {
	constructor(e, t, n, r) {
		this.minX = e, this.maxX = t, this.minY = n, this.maxY = r;
	}
	contains(e) {
		return this.containsXY(e[1], e[2]);
	}
	containsTileRange(e) {
		return this.minX <= e.minX && e.maxX <= this.maxX && this.minY <= e.minY && e.maxY <= this.maxY;
	}
	containsXY(e, t) {
		return this.minX <= e && e <= this.maxX && this.minY <= t && t <= this.maxY;
	}
	equals(e) {
		return this.minX == e.minX && this.minY == e.minY && this.maxX == e.maxX && this.maxY == e.maxY;
	}
	extend(e) {
		e.minX < this.minX && (this.minX = e.minX), e.maxX > this.maxX && (this.maxX = e.maxX), e.minY < this.minY && (this.minY = e.minY), e.maxY > this.maxY && (this.maxY = e.maxY);
	}
	getHeight() {
		return this.maxY - this.minY + 1;
	}
	getSize() {
		return [this.getWidth(), this.getHeight()];
	}
	getWidth() {
		return this.maxX - this.minX + 1;
	}
	intersects(e) {
		return this.minX <= e.maxX && this.maxX >= e.minX && this.minY <= e.maxY && this.maxY >= e.minY;
	}
};
function G(e, t, n, r, i) {
	return i === void 0 ? new W(e, t, n, r) : (i.minX = e, i.maxX = t, i.minY = n, i.maxY = r, i);
}
// node_modules/ol/reproj.js
var K, q = [];
function fe(e, t, n, r, i) {
	e.beginPath(), e.moveTo(0, 0), e.lineTo(t, n), e.lineTo(r, i), e.closePath(), e.save(), e.clip(), e.fillRect(0, 0, Math.max(t, r) + 1, Math.max(n, i)), e.restore();
}
function J(e, t) {
	return Math.abs(e[t * 4] - 210) > 2 || Math.abs(e[t * 4 + 3] - 191.25) > 2;
}
function pe() {
	if (K === void 0) {
		let e = w(6, 6, q);
		e.globalCompositeOperation = "lighter", e.fillStyle = "rgba(210, 0, 0, 0.75)", fe(e, 4, 5, 4, 0), fe(e, 4, 5, 0, 5);
		let t = e.getImageData(0, 0, 3, 3).data;
		K = J(t, 0) || J(t, 4) || J(t, 8), b(e), q.push(e.canvas);
	}
	return K;
}
function me(e, t, n, i) {
	let a = r(n, t, e), o = c(t, i, n), s = t.getMetersPerUnit();
	s !== void 0 && (o *= s);
	let l = e.getMetersPerUnit();
	l !== void 0 && (o /= l);
	let u = e.getExtent();
	if (!u || z(u, a)) {
		let t = c(e, o, a) / o;
		isFinite(t) && t > 0 && (o /= t);
	}
	return o;
}
function he(e, t, n, r) {
	let i = me(e, t, A(n), r);
	return (!isFinite(i) || i <= 0) && le(n, function(n) {
		return i = me(e, t, n, r), isFinite(i) && i > 0;
	}), i;
}
function ge(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
	let m = w(Math.round(n * e), Math.round(n * t), q);
	if (d || (m.imageSmoothingEnabled = !1), c.length === 0) return m.canvas;
	m.scale(n, n);
	function h(e) {
		return Math.round(e * n) / n;
	}
	m.globalCompositeOperation = "lighter";
	let g = B();
	c.forEach(function(e, t, n) {
		ae(g, e.extent);
	});
	let _, v = n / r, x = (d ? 1 : 1 + 2 ** -24) / v;
	if (!f || c.length !== 1 || l !== 0) {
		let e = w(Math.round(N(g) * v), Math.round(j(g) * v), q);
		if (_ = e, d || (e.imageSmoothingEnabled = !1), i && p) {
			let t = (i[0] - g[0]) * v, n = -(i[3] - g[3]) * v, r = N(i) * v, a = j(i) * v;
			e.rect(t, n, r, a), e.clip();
		}
		c.forEach(function(t, n, r) {
			if (t.image.width > 0 && t.image.height > 0) {
				if (t.clipExtent) {
					e.save();
					let n = (t.clipExtent[0] - g[0]) * v, r = -(t.clipExtent[3] - g[3]) * v, i = N(t.clipExtent) * v, a = j(t.clipExtent) * v;
					e.rect(d ? n : Math.round(n), d ? r : Math.round(r), d ? i : Math.round(n + i) - Math.round(n), d ? a : Math.round(r + a) - Math.round(r)), e.clip();
				}
				let n = (t.extent[0] - g[0]) * v, r = -(t.extent[3] - g[3]) * v, i = N(t.extent) * v, a = j(t.extent) * v;
				e.drawImage(t.image, l, l, t.image.width - 2 * l, t.image.height - 2 * l, d ? n : Math.round(n), d ? r : Math.round(r), d ? i : Math.round(n + i) - Math.round(n), d ? a : Math.round(r + a) - Math.round(r)), t.clipExtent && e.restore();
			}
		});
	}
	let S = k(o);
	return s.getTriangles().forEach(function(e, t, n) {
		let r = e.source, i = e.target, o = r[0][0], s = r[0][1], l = r[1][0], u = r[1][1], f = r[2][0], p = r[2][1], v = h((i[0][0] - S[0]) / a), b = h(-(i[0][1] - S[1]) / a), C = h((i[1][0] - S[0]) / a), w = h(-(i[1][1] - S[1]) / a), T = h((i[2][0] - S[0]) / a), E = h(-(i[2][1] - S[1]) / a), D = o, O = s;
		o = 0, s = 0, l -= D, u -= O, f -= D, p -= O;
		let ee = [
			[
				l,
				u,
				0,
				0,
				C - v
			],
			[
				f,
				p,
				0,
				0,
				T - v
			],
			[
				0,
				0,
				l,
				u,
				w - b
			],
			[
				0,
				0,
				f,
				p,
				E - b
			]
		], k = y(ee);
		if (!k) return;
		if (m.save(), m.beginPath(), pe() || !d) {
			m.moveTo(C, w);
			let e = v - C, t = b - w;
			for (let n = 0; n < 4; n++) m.lineTo(C + h((n + 1) * e / 4), w + h(n * t / 3)), n != 3 && m.lineTo(C + h((n + 1) * e / 4), w + h((n + 1) * t / 3));
			m.lineTo(T, E);
		} else m.moveTo(C, w), m.lineTo(v, b), m.lineTo(T, E);
		m.clip(), m.transform(k[0], k[2], k[1], k[3], v, b), m.translate(g[0] - D, g[3] - O);
		let A;
		if (_) A = _.canvas, m.scale(x, -x);
		else {
			let e = c[0], t = e.extent;
			A = e.image, m.scale(N(t) / A.width, -j(t) / A.height);
		}
		m.drawImage(A, 0, 0), m.restore();
	}), _ && (b(_), q.push(_.canvas)), u && (m.save(), m.globalCompositeOperation = "source-over", m.strokeStyle = "black", m.lineWidth = 1, s.getTriangles().forEach(function(e, t, n) {
		let r = e.target, i = (r[0][0] - S[0]) / a, o = -(r[0][1] - S[1]) / a, s = (r[1][0] - S[0]) / a, c = -(r[1][1] - S[1]) / a, l = (r[2][0] - S[0]) / a, u = -(r[2][1] - S[1]) / a;
		m.beginPath(), m.moveTo(s, c), m.lineTo(i, o), m.lineTo(l, u), m.closePath(), m.stroke();
	}), m.restore()), m.canvas;
}
// node_modules/ol/reproj/Triangulation.js
var _e = 10, ve = .25, ye = class {
	constructor(t, n, i, a, o, c, l) {
		this.sourceProj_ = t, this.targetProj_ = n;
		let u = {}, d = l ? s((t) => e(l, r(t, this.targetProj_, this.sourceProj_))) : ee(this.targetProj_, this.sourceProj_);
		this.transformInv_ = function(e) {
			let t = e[0] + "/" + e[1];
			return u[t] || (u[t] = d(e)), u[t];
		}, this.maxSourceExtent_ = a, this.errorThresholdSquared_ = o * o, this.triangles_ = [], this.wrapsXInSource_ = !1, this.canWrapXInSource_ = this.sourceProj_.canWrapX() && !!a && !!this.sourceProj_.getExtent() && N(a) >= N(this.sourceProj_.getExtent()), this.sourceWorldWidth_ = this.sourceProj_.getExtent() ? N(this.sourceProj_.getExtent()) : void 0, this.targetWorldWidth_ = this.targetProj_.getExtent() ? N(this.targetProj_.getExtent()) : void 0;
		let f = k(i), p = oe(i), m = re(i), h = ce(i), g = this.transformInv_(f), _ = this.transformInv_(p), v = this.transformInv_(m), y = this.transformInv_(h), b = _e + (c ? Math.max(0, Math.ceil(Math.log2(I(i) / (c * c * 256 * 256)))) : 0);
		if (this.addQuad_(f, p, m, h, g, _, v, y, b), this.wrapsXInSource_) {
			let e = this.sourceWorldWidth_;
			if (!e) return;
			let t = Infinity;
			this.triangles_.forEach(function(e, n, r) {
				t = Math.min(t, e.source[0][0], e.source[1][0], e.source[2][0]);
			}), this.triangles_.forEach((n) => {
				if (Math.max(n.source[0][0], n.source[1][0], n.source[2][0]) - t > e / 2) {
					let r = [
						[n.source[0][0], n.source[0][1]],
						[n.source[1][0], n.source[1][1]],
						[n.source[2][0], n.source[2][1]]
					];
					r[0][0] - t > e / 2 && (r[0][0] -= e), r[1][0] - t > e / 2 && (r[1][0] -= e), r[2][0] - t > e / 2 && (r[2][0] -= e);
					let i = Math.min(r[0][0], r[1][0], r[2][0]);
					Math.max(r[0][0], r[1][0], r[2][0]) - i < e / 2 && (n.source = r);
				}
			});
		}
		u = {};
	}
	addTriangle_(e, t, n, r, i, a) {
		this.triangles_.push({
			source: [
				r,
				i,
				a
			],
			target: [
				e,
				t,
				n
			]
		});
	}
	addQuad_(e, t, n, r, i, a, o, s, c) {
		let l = R([
			i,
			a,
			o,
			s
		]), u = this.sourceWorldWidth_, d = u ? N(l) / u : void 0, f = this.sourceProj_.canWrapX() && d !== void 0 && d > .5 && d < 1, p = !1;
		if (c > 0) {
			if (this.targetProj_.isGlobal() && this.targetWorldWidth_) {
				let i = R([
					e,
					t,
					n,
					r
				]);
				p = N(i) / this.targetWorldWidth_ > ve || p;
			}
			!f && this.sourceProj_.isGlobal() && d && (p = d > ve || p);
		}
		if (!p && this.maxSourceExtent_ && isFinite(l[0]) && isFinite(l[1]) && isFinite(l[2]) && isFinite(l[3]) && !te(l, this.maxSourceExtent_)) return;
		let m = 0;
		if (!p && (!isFinite(i[0]) || !isFinite(i[1]) || !isFinite(a[0]) || !isFinite(a[1]) || !isFinite(o[0]) || !isFinite(o[1]) || !isFinite(s[0]) || !isFinite(s[1]))) {
			if (c > 0) p = !0;
			else if (m = (!isFinite(i[0]) || !isFinite(i[1]) ? 8 : 0) + (!isFinite(a[0]) || !isFinite(a[1]) ? 4 : 0) + (!isFinite(o[0]) || !isFinite(o[1]) ? 2 : 0) + +(!isFinite(s[0]) || !isFinite(s[1])), m != 1 && m != 2 && m != 4 && m != 8) return;
		}
		if (c > 0) {
			if (!p) {
				let t = [(e[0] + n[0]) / 2, (e[1] + n[1]) / 2], r = this.transformInv_(t), a;
				if (f) {
					let e = u;
					a = (O(i[0], e) + O(o[0], e)) / 2 - O(r[0], e);
				} else a = (i[0] + o[0]) / 2 - r[0];
				let s = (i[1] + o[1]) / 2 - r[1];
				p = a * a + s * s > this.errorThresholdSquared_;
			}
			if (p) {
				if (Math.abs(e[0] - n[0]) <= Math.abs(e[1] - n[1])) {
					let l = [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2], u = this.transformInv_(l), d = [(r[0] + e[0]) / 2, (r[1] + e[1]) / 2], f = this.transformInv_(d);
					this.addQuad_(e, t, l, d, i, a, u, f, c - 1), this.addQuad_(d, l, n, r, f, u, o, s, c - 1);
				} else {
					let l = [(e[0] + t[0]) / 2, (e[1] + t[1]) / 2], u = this.transformInv_(l), d = [(n[0] + r[0]) / 2, (n[1] + r[1]) / 2], f = this.transformInv_(d);
					this.addQuad_(e, l, d, r, i, u, f, s, c - 1), this.addQuad_(l, t, n, d, u, a, o, f, c - 1);
				}
				return;
			}
		}
		if (f) {
			if (!this.canWrapXInSource_) return;
			this.wrapsXInSource_ = !0;
		}
		m & 11 || this.addTriangle_(e, n, r, i, o, s), m & 14 || this.addTriangle_(e, n, t, i, o, a), m && (m & 13 || this.addTriangle_(t, r, e, a, s, i), m & 7 || this.addTriangle_(t, r, n, a, s, o));
	}
	calculateSourceExtent() {
		let e = B();
		return this.triangles_.forEach(function(t, n, r) {
			let i = t.source;
			F(e, i[0]), F(e, i[1]), F(e, i[2]);
		}), e;
	}
	getTriangles() {
		return this.triangles_;
	}
}, be = .5, xe = class extends U {
	constructor(e, t, n, r, i, a, o, s, c, l, u, d) {
		super(i, g.IDLE, d), this.renderEdges_ = u !== void 0 && u, this.pixelRatio_ = o, this.gutter_ = s, this.canvas_ = null, this.sourceTileGrid_ = t, this.targetTileGrid_ = r, this.wrappedTileCoord_ = a || i, this.sourceTiles_ = [], this.sourcesListenerKeys_ = null, this.sourceZ_ = 0, this.clipExtent_ = e.canWrapX() && e.getExtent() || void 0;
		let f = r.getTileCoordExtent(this.wrappedTileCoord_), p = this.targetTileGrid_.getExtent(), m = this.sourceTileGrid_.getExtent(), h = p ? P(f, p) : f;
		if (I(h) === 0) {
			this.state = g.EMPTY;
			return;
		}
		let _ = e.getExtent();
		_ && (m = m ? P(m, _) : _);
		let v = r.getResolution(this.wrappedTileCoord_[0]), y = he(e, n, h, v);
		if (!isFinite(y) || y <= 0) {
			this.state = g.EMPTY;
			return;
		}
		let b = l === void 0 ? be : l;
		if (this.triangulation_ = new ye(e, n, h, m || void 0, y * b, v), this.triangulation_.getTriangles().length === 0) {
			this.state = g.EMPTY;
			return;
		}
		this.sourceZ_ = t.getZForResolution(y);
		let x = this.triangulation_.calculateSourceExtent();
		if (m && (e.canWrapX() ? (x[1] = D(x[1], m[1], m[3]), x[3] = D(x[3], m[1], m[3])) : x = P(x, m)), !I(x)) this.state = g.EMPTY;
		else {
			let n = 0, r = 0;
			e.canWrapX() && (n = N(_), r = Math.floor((x[0] - _[0]) / n)), ne(x.slice(), e, !0).forEach((e) => {
				let i = t.getTileRangeForExtentAndZ(e, this.sourceZ_);
				for (let e = i.minX; e <= i.maxX; e++) for (let t = i.minY; t <= i.maxY; t++) {
					let i = r * n;
					this.sourceTiles_.push({
						getTile: () => c(this.sourceZ_, e, t, o),
						offset: i
					});
				}
				++r;
			}), this.sourceTiles_.length === 0 && (this.state = g.EMPTY);
		}
	}
	getImage() {
		return this.canvas_;
	}
	reproject_() {
		let e = [];
		if (this.sourceTiles_.forEach((t) => {
			let n = t.tile;
			if (n && n.getState() == g.LOADED) {
				let r = this.sourceTileGrid_.getTileCoordExtent(n.tileCoord);
				r[0] += t.offset, r[2] += t.offset;
				let i = this.clipExtent_?.slice();
				i && (i[0] += t.offset, i[2] += t.offset);
				let a = n.getImage();
				if (!a) return;
				e.push({
					extent: r,
					clipExtent: i,
					image: a
				});
			}
		}), this.sourceTiles_.length = 0, e.length === 0) this.state = g.ERROR;
		else {
			let t = this.wrappedTileCoord_[0], n = this.targetTileGrid_.getTileSize(t), r = typeof n == "number" ? n : n[0], i = typeof n == "number" ? n : n[1], a = this.targetTileGrid_.getResolution(t), o = this.sourceTileGrid_.getResolution(this.sourceZ_), s = this.targetTileGrid_.getTileCoordExtent(this.wrappedTileCoord_);
			this.canvas_ = ge(r, i, this.pixelRatio_, o, this.sourceTileGrid_.getExtent() ?? s, a, s, this.triangulation_, e, this.gutter_, this.renderEdges_, this.interpolate), this.state = g.LOADED;
		}
		this.changed();
	}
	load() {
		for (let e of this.sourceTiles_) e.tile = e.getTile();
		if (this.state == g.IDLE) {
			this.state = g.LOADING, this.changed();
			let e = 0;
			this.sourcesListenerKeys_ = [], this.sourceTiles_.forEach((t) => {
				let n = t.tile;
				if (!n) return;
				let r = n.getState();
				if (r == g.IDLE || r == g.LOADING) {
					e++;
					let t = i(n, p.CHANGE, () => {
						let r = n.getState();
						(r == g.LOADED || r == g.ERROR || r == g.EMPTY) && (f(t), e--, e === 0 && (this.unlistenSources_(), this.reproject_()));
					});
					this.sourcesListenerKeys_.push(t);
				}
			}), e === 0 ? setTimeout(this.reproject_.bind(this), 0) : this.sourceTiles_.forEach(function(e) {
				let t = e.tile;
				t && t.getState() == g.IDLE && t.load();
			});
		}
	}
	unlistenSources_() {
		this.sourcesListenerKeys_ &&= (this.sourcesListenerKeys_.forEach(f), null);
	}
	release() {
		this.canvas_ &&= (b(this.canvas_.getContext("2d")), q.push(this.canvas_), null), this.sourceTiles_.length = 0, super.release();
	}
};
// node_modules/ol/tilecoord.js
function Y(e, t, n, r) {
	return r === void 0 ? [
		e,
		t,
		n
	] : (r[0] = e, r[1] = t, r[2] = n, r);
}
function Se(e, t, n) {
	return e + "/" + t + "/" + n;
}
function Ce(e, t, n, r, i) {
	return `${M(e)},${t},${Se(n, r, i)}`;
}
function we(e) {
	return Te(e[0], e[1], e[2]);
}
function Te(e, t, n) {
	return (t << e) + n;
}
function Ee(e, t) {
	let n = e[0], r = e[1], i = e[2];
	if (t.getMinZoom() > n || n > t.getMaxZoom()) return !1;
	let a = t.getFullTileRange(n);
	return !a || a.containsXY(r, i);
}
// node_modules/ol/uri.js
function De(e, t) {
	let n = [];
	Object.keys(t).forEach(function(e) {
		t[e] !== null && t[e] !== void 0 && n.push(e + "=" + encodeURIComponent(t[e]));
	});
	let r = n.join("&");
	return e = e.replace(/[?&]$/, ""), e += e.includes("?") ? "&" : "?", e + r;
}
var Oe = /\{z\}/g, ke = /\{x\}/g, Ae = /\{y\}/g, je = /\{-y\}/g;
function Me(e, t, n, r, i) {
	return e.replace(Oe, t.toString()).replace(ke, n.toString()).replace(Ae, r.toString()).replace(je, function() {
		if (i === void 0) throw Error("If the URL template has a {-y} placeholder, the grid extent must be known");
		return (i - r).toString();
	});
}
function Ne(e, t, n, r) {
	let i = Te(t, n, r);
	return e[O(i, e.length)];
}
function Pe(e) {
	let t = [], n = /\{([a-z])-([a-z])\}/.exec(e);
	if (n) {
		let r = n[1].charCodeAt(0), i = n[2].charCodeAt(0), a;
		for (a = r; a <= i; ++a) t.push(e.replace(n[0], String.fromCharCode(a)));
		return t;
	}
	if (n = /\{(\d+)-(\d+)\}/.exec(e), n) {
		let r = parseInt(n[2], 10);
		for (let i = parseInt(n[1], 10); i <= r; i++) t.push(e.replace(n[0], i.toString()));
		return t;
	}
	return t.push(e), t;
}
// node_modules/ol/tilegrid/TileGrid.js
var X = [
	0,
	0,
	0
], Z = 5, Q = class {
	constructor(e) {
		let t = e.minZoom, n = e.resolutions;
		t === void 0 && n && (t = n.findIndex((e) => e !== void 0)), this.minZoom = t === void 0 ? 0 : t, this.resolutions_ = n, x(o(this.resolutions_, (e, t) => t - e, !0), "`resolutions` must be sorted in descending order");
		let r;
		if (!e.origins) {
			for (let e = 0, t = this.resolutions_.length - 1; e < t; ++e) if (!r) r = this.resolutions_[e] / this.resolutions_[e + 1];
			else if (this.resolutions_[e] / this.resolutions_[e + 1] !== r) {
				r = void 0;
				break;
			}
		}
		this.zoomFactor_ = r, this.maxZoom = this.resolutions_.length - 1, this.origin_ = e.origin === void 0 ? null : e.origin, this.origins_ = null, e.origins !== void 0 && (this.origins_ = e.origins, x(this.origins_.length == this.resolutions_.length, "Number of `origins` and `resolutions` must be equal"));
		let i = e.extent;
		i !== void 0 && !this.origin_ && !this.origins_ && (this.origin_ = k(i)), x(!this.origin_ && this.origins_ || this.origin_ && !this.origins_, "Either `origin` or `origins` must be configured, never both"), this.tileSizes_ = null, e.tileSizes !== void 0 && (this.tileSizes_ = e.tileSizes, x(this.tileSizes_.length == this.resolutions_.length, "Number of `tileSizes` and `resolutions` must be equal")), this.tileSize_ = e.tileSize === void 0 ? this.tileSizes_ ? null : 256 : e.tileSize, x(!this.tileSize_ && this.tileSizes_ || this.tileSize_ && !this.tileSizes_, "Either `tileSize` or `tileSizes` must be configured, never both"), this.extent_ = i === void 0 ? null : i, this.fullTileRanges_ = null, this.tmpSize_ = [0, 0], this.tmpExtent_ = [
			0,
			0,
			0,
			0
		], e.tileRanges === void 0 ? e.sizes === void 0 ? i && this.calculateTileRanges_(i) : this.fullTileRanges_ = e.sizes.map((e, t) => {
			let n = new W(Math.min(0, e[0]), Math.max(e[0] - 1, -1), Math.min(0, e[1]), Math.max(e[1] - 1, -1));
			if (i) {
				let e = this.getTileRangeForExtentAndZ(i, t);
				n.minX = Math.max(e.minX, n.minX), n.maxX = Math.min(e.maxX, n.maxX), n.minY = Math.max(e.minY, n.minY), n.maxY = Math.min(e.maxY, n.maxY);
			}
			return n;
		}) : this.fullTileRanges_ = e.tileRanges;
	}
	forEachTileCoord(e, t, n) {
		let r = this.getTileRangeForExtentAndZ(e, t);
		for (let e = r.minX, i = r.maxX; e <= i; ++e) for (let i = r.minY, a = r.maxY; i <= a; ++i) n([
			t,
			e,
			i
		]);
	}
	forEachTileCoordParentTileRange(e, t, n, r) {
		let i, a, o, s = null, c = e[0] - 1;
		for (this.zoomFactor_ === 2 ? (a = e[1], o = e[2]) : s = this.getTileCoordExtent(e, r); c >= this.minZoom;) {
			if (a !== void 0 && o !== void 0 ? (a = Math.floor(a / 2), o = Math.floor(o / 2), i = G(a, a, o, o, n)) : i = this.getTileRangeForExtentAndZ(s, c, n), t(c, i)) return !0;
			--c;
		}
		return !1;
	}
	getExtent() {
		return this.extent_;
	}
	getMaxZoom() {
		return this.maxZoom;
	}
	getMinZoom() {
		return this.minZoom;
	}
	getOrigin(e) {
		return this.origin_ ? this.origin_ : this.origins_ ? this.origins_[e] : [0, 0];
	}
	getOrigins() {
		return this.origins_;
	}
	getResolution(e) {
		return this.resolutions_[e];
	}
	getResolutions() {
		return this.resolutions_;
	}
	getTileCoordChildTileRange(e, t, n) {
		if (e[0] < this.maxZoom) {
			if (this.zoomFactor_ === 2) {
				let n = e[1] * 2, r = e[2] * 2;
				return G(n, n + 1, r, r + 1, t);
			}
			let r = this.getTileCoordExtent(e, n || this.tmpExtent_);
			return this.getTileRangeForExtentAndZ(r, e[0] + 1, t);
		}
		return null;
	}
	getTileRangeForTileCoordAndZ(e, t, n) {
		if (t > this.maxZoom || t < this.minZoom) return null;
		let r = e[0], i = e[1], a = e[2];
		if (t === r) return G(i, i, a, a, n);
		if (this.zoomFactor_) {
			let e = this.zoomFactor_ ** +(t - r), o = Math.floor(i * e), s = Math.floor(a * e);
			return t < r ? G(o, o, s, s, n) : G(o, Math.floor(e * (i + 1)) - 1, s, Math.floor(e * (a + 1)) - 1, n);
		}
		let o = this.getTileCoordExtent(e, this.tmpExtent_);
		return this.getTileRangeForExtentAndZ(o, t, n);
	}
	getTileRangeForExtentAndZ(e, t, n) {
		this.getTileCoordForXYAndZ_(e[0], e[3], t, !1, X);
		let r = X[1], i = X[2];
		this.getTileCoordForXYAndZ_(e[2], e[1], t, !0, X);
		let a = X[1], o = X[2];
		return G(r, a, i, o, n);
	}
	getTileCoordCenter(e) {
		let t = this.getOrigin(e[0]), n = this.getResolution(e[0]), r = _(this.getTileSize(e[0]), this.tmpSize_);
		return [t[0] + (e[1] + .5) * r[0] * n, t[1] - (e[2] + .5) * r[1] * n];
	}
	getTileCoordExtent(e, t) {
		let n = this.getOrigin(e[0]), r = this.getResolution(e[0]), i = _(this.getTileSize(e[0]), this.tmpSize_), a = n[0] + e[1] * i[0] * r, o = n[1] - (e[2] + 1) * i[1] * r, s = a + i[0] * r, c = o + i[1] * r;
		return L(a, o, s, c, t);
	}
	getTileCoordForCoordAndResolution(e, t, n) {
		return this.getTileCoordForXYAndResolution_(e[0], e[1], t, !1, n);
	}
	getTileCoordForXYAndResolution_(e, t, n, r, i) {
		let a = this.getZForResolution(n), o = n / this.getResolution(a), s = this.getOrigin(a), c = _(this.getTileSize(a), this.tmpSize_), l = o * (e - s[0]) / n / c[0], u = o * (s[1] - t) / n / c[1];
		return r ? (l = T(l, Z) - 1, u = T(u, Z) - 1) : (l = v(l, Z), u = v(u, Z)), Y(a, l, u, i);
	}
	getTileCoordForXYAndZ_(e, t, n, r, i) {
		let a = this.getOrigin(n), o = this.getResolution(n), s = _(this.getTileSize(n), this.tmpSize_), c = (e - a[0]) / o / s[0], l = (a[1] - t) / o / s[1];
		return r ? (c = T(c, Z) - 1, l = T(l, Z) - 1) : (c = v(c, Z), l = v(l, Z)), Y(n, c, l, i);
	}
	getTileCoordForCoordAndZ(e, t, n) {
		return this.getTileCoordForXYAndZ_(e[0], e[1], t, !1, n);
	}
	getTileCoordResolution(e) {
		return this.resolutions_[e[0]];
	}
	getTileSize(e) {
		return this.tileSize_ ? this.tileSize_ : this.tileSizes_ ? this.tileSizes_[e] : 256;
	}
	getFullTileRange(e) {
		return this.fullTileRanges_ ? this.fullTileRanges_[e] : this.extent_ ? this.getTileRangeForExtentAndZ(this.extent_, e) : null;
	}
	getZForResolution(e, t) {
		let n = l(this.resolutions_, e, t || 0);
		return D(n, this.minZoom, this.maxZoom);
	}
	tileCoordIntersectsViewport(e, t) {
		return h(t, 0, t.length, 2, this.getTileCoordExtent(e));
	}
	calculateTileRanges_(e) {
		let t = this.resolutions_.length, n = Array(t);
		for (let r = this.minZoom; r < t; ++r) n[r] = this.getTileRangeForExtentAndZ(e, r);
		this.fullTileRanges_ = n;
	}
};
// node_modules/ol/tilegrid.js
function Fe(e) {
	let t = e.getDefaultTileGrid();
	return t || (t = Be(e), e.setDefaultTileGrid(t)), t;
}
function Ie(e, t, n) {
	let r = t[0], i = e.getTileCoordCenter(t), a = $(n);
	if (!z(a, i)) {
		let t = N(a), n = Math.ceil((a[0] - i[0]) / t);
		return i[0] += t * n, e.getTileCoordForCoordAndZ(i, r);
	}
	return t;
}
function Le(e, t, n, r) {
	r = r === void 0 ? "top-left" : r;
	let i = ze(e, t, n);
	return new Q({
		extent: e,
		origin: se(e, r),
		resolutions: i,
		tileSize: n
	});
}
function Re(e) {
	let t = e || {}, n = t.extent || a("EPSG:3857")?.getExtent();
	if (!n) throw Error("Unable to determine extent for XYZ tile grid");
	return new Q({
		extent: n,
		minZoom: t.minZoom,
		tileSize: t.tileSize,
		resolutions: ze(n, t.maxZoom, t.tileSize, t.maxResolution)
	});
}
function ze(e, t, n, r) {
	t = t === void 0 ? 42 : t, n = _(n === void 0 ? 256 : n);
	let i = j(e), a = N(e);
	r = r !== void 0 && r > 0 ? r : Math.max(a / n[0], i / n[1]);
	let o = t + 1, s = Array(o);
	for (let e = 0; e < o; ++e) s[e] = r / 2 ** e;
	return s;
}
function Be(e, t, n, r) {
	return Le($(e), t, n, r);
}
function $(e) {
	let t = a(e);
	if (!t) throw Error("Unable to determine extent from unknown projection");
	let n = t.getExtent();
	if (!n) {
		let e = t.getMetersPerUnit();
		if (e === void 0) throw Error("Unable to determine extent from projection without units");
		let r = 180 * E.degrees / e;
		n = L(-r, -r, r, r);
	}
	return n;
}
// node_modules/ol/source/Tile.js
var Ve = class extends V {
	constructor(e) {
		super({
			attributions: e.attributions,
			attributionsCollapsible: e.attributionsCollapsible,
			projection: e.projection,
			state: e.state,
			wrapX: e.wrapX,
			interpolate: e.interpolate
		}), this.on, this.once, this.un, this.tilePixelRatio_ = e.tilePixelRatio === void 0 ? 1 : e.tilePixelRatio, this.tileGrid = e.tileGrid === void 0 ? null : e.tileGrid, this.tileGrid && _(this.tileGrid.getTileSize(this.tileGrid.getMinZoom()), [256, 256]), this.tmpSize = [0, 0], this.key_ = e.key || M(this), this.tileOptions = {
			transition: e.transition,
			interpolate: e.interpolate
		}, this.zDirection = e.zDirection ? e.zDirection : 0;
	}
	getGutterForProjection(e) {
		return 0;
	}
	getKey() {
		return this.key_;
	}
	setKey(e) {
		this.key_ !== e && (this.key_ = e, this.changed());
	}
	getResolutions(e) {
		let t = e ? this.getTileGridForProjection(e) : this.tileGrid;
		return t ? t.getResolutions() : null;
	}
	getTile(e, t, n, r, i, a) {
		return ie();
	}
	getTileGrid() {
		return this.tileGrid;
	}
	getTileGridForProjection(e) {
		return this.tileGrid ? this.tileGrid : Fe(e);
	}
	getTilePixelRatio(e) {
		return this.tilePixelRatio_;
	}
	getTilePixelSize(e, t, n) {
		let r = this.getTileGridForProjection(n), i = this.getTilePixelRatio(t), a = _(r.getTileSize(e), this.tmpSize);
		return i == 1 ? a : S(a, i, this.tmpSize);
	}
	getTileCoordForTileUrlFunction(e, t) {
		let n = t === void 0 ? this.getProjection() : t, r = t === void 0 && this.tileGrid || this.getTileGridForProjection(n);
		return this.getWrapX() && n.isGlobal() && (e = Ie(r, e, n)), Ee(e, r) ? e : null;
	}
	clear() {}
	refresh() {
		this.clear(), super.refresh();
	}
}, He = class extends n {
	constructor(e, t) {
		super(e), this.tile = t;
	}
}, Ue = {
	TILELOADSTART: "tileloadstart",
	TILELOADEND: "tileloadend",
	TILELOADERROR: "tileloaderror"
};
export { V as C, U as S, be as _, Re as a, W as b, Q as c, Ne as d, Me as f, xe as g, we as h, Be as i, De as l, Ce as m, Ve as n, $ as o, Y as p, He as r, Fe as s, Ue as t, Pe as u, ye as v, ue as x, he as y };
