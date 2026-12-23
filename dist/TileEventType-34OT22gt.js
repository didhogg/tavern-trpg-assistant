import { A as e, C as t, D as n, H as r, M as i, N as a, O as o, P as s, R as c, S as l, U as u, V as d, _ as f, b as p, d as m, g as h, j as g, n as _, o as v, u as y, v as b, w as x, x as S, y as C } from "./extent-D4JpcwEn.js";
// node_modules/ol/ObjectEventType.js
var w = { PROPERTYCHANGE: "propertychange" };
// node_modules/ol/obj.js
function T(e) {
	for (let t in e) delete e[t];
}
function ee(e) {
	let t;
	for (t in e) return !1;
	return !t;
}
// node_modules/ol/events.js
function E(e, t, n, r, i) {
	if (i) {
		let i = n;
		n = function(a) {
			return e.removeEventListener(t, n), i.call(r ?? this, a);
		};
	} else r && r !== e && (n = n.bind(r));
	let a = {
		target: e,
		type: t,
		listener: n
	};
	return e.addEventListener(t, n), a;
}
function D(e, t, n, r) {
	return E(e, t, n, r, !0);
}
function O(e) {
	e && e.target && (e.target.removeEventListener(e.type, e.listener), T(e));
}
// node_modules/ol/events/EventType.js
var k = {
	CHANGE: "change",
	ERROR: "error",
	BLUR: "blur",
	CLEAR: "clear",
	CONTEXTMENU: "contextmenu",
	CLICK: "click",
	DBLCLICK: "dblclick",
	DRAGENTER: "dragenter",
	DRAGOVER: "dragover",
	DROP: "drop",
	FOCUS: "focus",
	KEYDOWN: "keydown",
	KEYPRESS: "keypress",
	KEYUP: "keyup",
	LOAD: "load",
	RESIZE: "resize",
	TOUCHMOVE: "touchmove",
	WHEEL: "wheel"
}, A = class {
	constructor() {
		this.disposed = !1;
	}
	dispose() {
		this.disposed || (this.disposed = !0, this.disposeInternal());
	}
	disposeInternal() {}
};
// node_modules/ol/array.js
function te(e, t, n) {
	let r, i;
	n ||= ne;
	let a = 0, o = e.length, s = !1;
	for (; a < o;) r = a + (o - a >> 1), i = +n(e[r], t), i < 0 ? a = r + 1 : (o = r, s = !i);
	return s ? a : ~a;
}
function ne(e, t) {
	return e > t ? 1 : e < t ? -1 : 0;
}
function re(e, t) {
	return e < t ? 1 : e > t ? -1 : 0;
}
function ie(e, t, n) {
	if (e[0] <= t) return 0;
	let r = e.length;
	if (t <= e[r - 1]) return r - 1;
	if (typeof n == "function") {
		for (let i = 1; i < r; ++i) {
			let r = e[i];
			if (r === t) return i;
			if (r < t) return n(t, e[i - 1], r) > 0 ? i - 1 : i;
		}
		return r - 1;
	}
	if (n > 0) {
		for (let n = 1; n < r; ++n) if (e[n] < t) return n - 1;
		return r - 1;
	}
	if (n < 0) {
		for (let n = 1; n < r; ++n) if (e[n] <= t) return n;
		return r - 1;
	}
	for (let n = 1; n < r; ++n) {
		if (e[n] == t) return n;
		if (e[n] < t) return e[n - 1] - t < t - e[n] ? n - 1 : n;
	}
	return r - 1;
}
function ae(e, t, n) {
	for (; t < n;) {
		let r = e[t];
		e[t] = e[n], e[n] = r, ++t, --n;
	}
}
function oe(e, t) {
	let n = Array.isArray(t) ? t : [t], r = n.length;
	for (let t = 0; t < r; t++) e[e.length] = n[t];
}
function se(e, t) {
	let n = e.length;
	if (n !== t.length) return !1;
	for (let r = 0; r < n; r++) if (e[r] !== t[r]) return !1;
	return !0;
}
function ce(e, t, n) {
	let r = t || ne;
	return e.every(function(t, i) {
		if (i === 0) return !0;
		let a = r(e[i - 1], t);
		return !(a > 0 || n && a === 0);
	});
}
// node_modules/ol/functions.js
function le() {
	return !0;
}
function ue() {
	return !1;
}
function de() {}
function fe(e) {
	let t, n, r;
	return function() {
		let i = Array.prototype.slice.call(arguments);
		return n && this === r && se(i, n) || (r = this, n = i, t = e.apply(this, i)), t;
	};
}
function pe(e) {
	function t() {
		let t;
		try {
			t = e();
		} catch (e) {
			return Promise.reject(e);
		}
		return u(t) ? t : Promise.resolve(t);
	}
	return t();
}
// node_modules/ol/events/Event.js
var me = class {
	constructor(e) {
		this.propagationStopped, this.defaultPrevented, this.type = e, this.target = null;
	}
	preventDefault() {
		this.defaultPrevented = !0;
	}
	stopPropagation() {
		this.propagationStopped = !0;
	}
}, he = class extends A {
	constructor(e) {
		super(), this.eventTarget_ = e, this.pendingRemovals_ = null, this.dispatching_ = null, this.listeners_ = null;
	}
	addEventListener(e, t) {
		if (!e || !t) return;
		let n = this.listeners_ ||= {}, r = n[e] || (n[e] = []);
		r.includes(t) || r.push(t);
	}
	dispatchEvent(e) {
		let t = typeof e == "string", n = t ? e : e.type, r = this.listeners_ && this.listeners_[n];
		if (!r) return;
		let i = t ? new me(e) : e;
		i.target ||= this.eventTarget_ || this;
		let a = this.dispatching_ ||= {}, o = this.pendingRemovals_ ||= {};
		n in a || (a[n] = 0, o[n] = 0), ++a[n];
		let s;
		for (let e = 0, t = r.length; e < t; ++e) if (s = "handleEvent" in r[e] ? r[e].handleEvent(i) : r[e].call(this, i), s === !1 || i.propagationStopped) {
			s = !1;
			break;
		}
		if (--a[n] === 0) {
			let e = o[n];
			for (delete o[n]; e--;) this.removeEventListener(n, de);
			delete a[n];
		}
		return s;
	}
	disposeInternal() {
		this.listeners_ && T(this.listeners_);
	}
	getListeners(e) {
		return this.listeners_ && this.listeners_[e] || void 0;
	}
	hasListener(e) {
		return this.listeners_ ? e ? e in this.listeners_ : Object.keys(this.listeners_).length > 0 : !1;
	}
	removeEventListener(e, t) {
		if (!this.listeners_) return;
		let n = this.listeners_[e];
		if (!n) return;
		let r = n.indexOf(t);
		r !== -1 && (this.pendingRemovals_ && e in this.pendingRemovals_ ? (n[r] = de, ++this.pendingRemovals_[e]) : (n.splice(r, 1), n.length === 0 && delete this.listeners_[e]));
	}
}, j = class extends he {
	constructor() {
		super(), this.on = this.onInternal, this.once = this.onceInternal, this.un = this.unInternal, this.revision_ = 0;
	}
	changed() {
		++this.revision_, this.dispatchEvent(k.CHANGE);
	}
	getRevision() {
		return this.revision_;
	}
	onInternal(e, t) {
		if (Array.isArray(e)) {
			let n = e.length, r = Array(n);
			for (let i = 0; i < n; ++i) r[i] = E(this, e[i], t);
			return r;
		}
		return E(this, e, t);
	}
	onceInternal(e, t) {
		let n;
		if (Array.isArray(e)) {
			let r = e.length;
			n = Array(r);
			for (let i = 0; i < r; ++i) n[i] = D(this, e[i], t);
		} else n = D(this, e, t);
		return t.ol_key = n, n;
	}
	unInternal(e, t) {
		let n = t.ol_key;
		if (n) ge(n);
		else if (Array.isArray(e)) for (let n = 0, r = e.length; n < r; ++n) this.removeEventListener(e[n], t);
		else this.removeEventListener(e, t);
	}
};
j.prototype.on, j.prototype.once, j.prototype.un;
function ge(e) {
	if (Array.isArray(e)) for (let t = 0, n = e.length; t < n; ++t) O(e[t]);
	else O(e);
}
// node_modules/ol/Object.js
var _e = class extends me {
	constructor(e, t, n) {
		super(e), this.key = t, this.oldValue = n;
	}
}, ve = class extends j {
	constructor(e) {
		super(), this.on, this.once, this.un, r(this), this.values_ = null, e !== void 0 && this.setProperties(e);
	}
	get(e) {
		let t;
		return this.values_ && this.values_.hasOwnProperty(e) && (t = this.values_[e]), t;
	}
	getKeys() {
		return this.values_ && Object.keys(this.values_) || [];
	}
	getProperties() {
		return this.values_ && Object.assign({}, this.values_) || {};
	}
	getPropertiesInternal() {
		return this.values_;
	}
	hasProperties() {
		return !!this.values_;
	}
	notify(e, t) {
		let n;
		n = `change:${e}`, this.hasListener(n) && this.dispatchEvent(new _e(n, e, t)), n = w.PROPERTYCHANGE, this.hasListener(n) && this.dispatchEvent(new _e(n, e, t));
	}
	addChangeListener(e, t) {
		this.addEventListener(`change:${e}`, t);
	}
	removeChangeListener(e, t) {
		this.removeEventListener(`change:${e}`, t);
	}
	set(e, t, n) {
		let r = this.values_ ||= {};
		if (n) r[e] = t;
		else {
			let n = r[e];
			r[e] = t, n !== t && this.notify(e, n);
		}
	}
	setProperties(e, t) {
		for (let n in e) this.set(n, e[n], t);
	}
	applyProperties(e) {
		e.values_ && Object.assign(this.values_ ||= {}, e.values_);
	}
	unset(e, t) {
		if (this.values_ && e in this.values_) {
			let n = this.values_[e];
			delete this.values_[e], ee(this.values_) && (this.values_ = null), t || this.notify(e, n);
		}
	}
}, M = typeof navigator < "u" && navigator.userAgent !== void 0 ? navigator.userAgent.toLowerCase() : "";
M.includes("safari") && !M.includes("chrom") && (M.includes("version/15.4") || /cpu (os|iphone os) 15_4 like mac os x/.test(M));
var ye = M.includes("webkit") && !M.includes("edge"), be = M.includes("macintosh"), xe = typeof devicePixelRatio < "u" ? devicePixelRatio : 1, Se = typeof WorkerGlobalScope < "u" && typeof OffscreenCanvas < "u" && self instanceof WorkerGlobalScope, Ce = typeof Image < "u" && Image.prototype.decode, we = (function() {
	let e = !1;
	try {
		let t = Object.defineProperty({}, "passive", { get: function() {
			e = !0;
		} });
		window.addEventListener("_", null, t), window.removeEventListener("_", null, t);
	} catch {}
	return e;
})(), N = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
};
// node_modules/ol/asserts.js
function P(e, t) {
	if (!e) throw Error(t);
}
// node_modules/ol/math.js
function Te(e, t, n) {
	return Math.min(Math.max(e, t), n);
}
function Ee(e, t, n, r, i, a) {
	let o = i - n, s = a - r;
	if (o !== 0 || s !== 0) {
		let c = ((e - n) * o + (t - r) * s) / (o * o + s * s);
		c > 1 ? (n = i, r = a) : c > 0 && (n += o * c, r += s * c);
	}
	return De(e, t, n, r);
}
function De(e, t, n, r) {
	let i = n - e, a = r - t;
	return i * i + a * a;
}
function Oe(e) {
	let t = e.length;
	for (let n = 0; n < t; n++) {
		let r = n, i = Math.abs(e[n][n]);
		for (let a = n + 1; a < t; a++) {
			let t = Math.abs(e[a][n]);
			t > i && (i = t, r = a);
		}
		if (i === 0) return null;
		let a = e[r];
		e[r] = e[n], e[n] = a;
		for (let r = n + 1; r < t; r++) {
			let i = -e[r][n] / e[n][n];
			for (let a = n; a < t + 1; a++) n == a ? e[r][a] = 0 : e[r][a] += i * e[n][a];
		}
	}
	let n = Array(t);
	for (let r = t - 1; r >= 0; r--) {
		n[r] = e[r][t] / e[r][r];
		for (let i = r - 1; i >= 0; i--) e[i][t] -= e[i][r] * n[r];
	}
	return n;
}
function ke(e) {
	return e * 180 / Math.PI;
}
function F(e) {
	return e * Math.PI / 180;
}
function Ae(e, t) {
	let n = e % t;
	return n * t < 0 ? n + t : n;
}
function je(e, t, n) {
	return e + n * (t - e);
}
function Me(e, t) {
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function Ne(e, t) {
	return Math.floor(Me(e, t));
}
function Pe(e, t) {
	return Math.ceil(Me(e, t));
}
function Fe(e, t, n) {
	if (e >= t && e < n) return e;
	let r = n - t;
	return ((e - t) % r + r) % r + t;
}
// node_modules/ol/coordinate.js
function Ie(e, t) {
	return e[0] += +t[0], e[1] += +t[1], e;
}
function Le(e, t) {
	let n = !0;
	for (let r = e.length - 1; r >= 0; --r) if (e[r] != t[r]) {
		n = !1;
		break;
	}
	return n;
}
function Re(e, t) {
	let n = Math.cos(t), r = Math.sin(t), i = e[0] * n - e[1] * r, a = e[1] * n + e[0] * r;
	return e[0] = i, e[1] = a, e;
}
function ze(e, t) {
	return e[0] *= t, e[1] *= t, e;
}
function Be(e, t) {
	if (t.canWrapX()) {
		let n = i(t.getExtent()), r = He(e, t, n);
		r && (e[0] -= r * n);
	}
	return e;
}
function Ve(e, t, n) {
	if (t.canWrapX()) {
		let r = i(t.getExtent()), a = Math.round((n - e[0]) / r);
		a !== 0 && (e[0] += a * r);
	}
	return e;
}
function He(e, t, n) {
	let r = t.getExtent(), a = 0;
	return t.canWrapX() && (e[0] < r[0] || e[0] > r[2]) && (n ||= i(r), a = Math.floor((e[0] - r[0]) / n)), a;
}
function Ue(e, t, n) {
	let r = Math.sqrt((t[0] - e[0]) * (t[0] - e[0]) + (t[1] - e[1]) * (t[1] - e[1])), i = [(t[0] - e[0]) / r, (t[1] - e[1]) / r], a = [-i[1], i[0]], o = Math.sqrt((n[0] - e[0]) * (n[0] - e[0]) + (n[1] - e[1]) * (n[1] - e[1])), s = [(n[0] - e[0]) / o, (n[1] - e[1]) / o], c = r === 0 || o === 0 ? 0 : Math.acos(Te(s[0] * i[0] + s[1] * i[1], -1, 1));
	return c = Math.max(c, 1e-5), s[0] * a[0] + s[1] * a[1] > 0 ? c : Math.PI * 2 - c;
}
// node_modules/ol/easing.js
function We(e) {
	return e ** 3;
}
function Ge(e) {
	return 1 - We(1 - e);
}
function Ke(e) {
	return 3 * e * e - 2 * e * e * e;
}
function qe(e) {
	return e;
}
function Je(e, t, n) {
	n ||= 6371008.8;
	let r = F(e[1]), i = F(t[1]), a = (i - r) / 2, o = F(t[0] - e[0]) / 2, s = Math.sin(a) * Math.sin(a) + Math.sin(o) * Math.sin(o) * Math.cos(r) * Math.cos(i);
	return 2 * n * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
// node_modules/ol/console.js
var Ye = {
	info: 1,
	warn: 2,
	error: 3,
	none: 4
}, Xe = Ye.info;
function Ze(...e) {
	Xe > Ye.warn || console.warn(...e);
}
// node_modules/ol/proj/Units.js
var I = {
	radians: 6370997 / (2 * Math.PI),
	degrees: 2 * Math.PI * 6370997 / 360,
	ft: .3048,
	m: 1,
	"us-ft": 1200 / 3937
}, Qe = class {
	constructor(e) {
		this.code_ = e.code, this.units_ = e.units, this.extent_ = e.extent === void 0 ? null : e.extent, this.worldExtent_ = e.worldExtent === void 0 ? null : e.worldExtent, this.axisOrientation_ = e.axisOrientation === void 0 ? "enu" : e.axisOrientation, this.global_ = e.global !== void 0 && e.global, this.canWrapX_ = !!(this.global_ && this.extent_), this.getPointResolutionFunc_ = e.getPointResolution, this.defaultTileGrid_ = null, this.metersPerUnit_ = e.metersPerUnit;
	}
	canWrapX() {
		return this.canWrapX_;
	}
	getCode() {
		return this.code_;
	}
	getExtent() {
		return this.extent_;
	}
	getUnits() {
		return this.units_;
	}
	getMetersPerUnit() {
		return this.metersPerUnit_ || I[this.units_];
	}
	getWorldExtent() {
		return this.worldExtent_;
	}
	getAxisOrientation() {
		return this.axisOrientation_;
	}
	isGlobal() {
		return this.global_;
	}
	setGlobal(e) {
		this.global_ = e, this.canWrapX_ = !!(e && this.extent_);
	}
	getDefaultTileGrid() {
		return this.defaultTileGrid_;
	}
	setDefaultTileGrid(e) {
		this.defaultTileGrid_ = e;
	}
	setExtent(e) {
		this.extent_ = e, this.canWrapX_ = !!(this.global_ && e);
	}
	setWorldExtent(e) {
		this.worldExtent_ = e;
	}
	setGetPointResolution(e) {
		this.getPointResolutionFunc_ = e;
	}
	getPointResolutionFunc() {
		return this.getPointResolutionFunc_;
	}
}, L = 6378137, R = Math.PI * L, $e = [
	-R,
	-R,
	R,
	R
], et = [
	-180,
	-85,
	180,
	85
], tt = L * Math.log(Math.tan(Math.PI / 2)), z = class extends Qe {
	constructor(e) {
		super({
			code: e,
			units: "m",
			extent: $e,
			global: !0,
			worldExtent: et,
			getPointResolution: function(e, t) {
				return e / Math.cosh(t[1] / L);
			}
		});
	}
}, nt = [
	new z("EPSG:3857"),
	new z("EPSG:102100"),
	new z("EPSG:102113"),
	new z("EPSG:900913"),
	new z("http://www.opengis.net/def/crs/EPSG/0/3857"),
	new z("http://www.opengis.net/gml/srs/epsg.xml#3857")
];
function rt(e, t, n, r) {
	let i = e.length;
	n = n !== void 0 && n > 1 ? n : 2, r ??= n, t === void 0 && (t = n > 2 ? e.slice() : Array(i));
	for (let n = 0; n < i; n += r) {
		t[n] = R * e[n] / 180;
		let r = L * Math.log(Math.tan(Math.PI * (+e[n + 1] + 90) / 360));
		r > tt ? r = tt : r < -tt && (r = -tt), t[n + 1] = r;
	}
	return t;
}
function it(e, t, n, r) {
	let i = e.length;
	n = n !== void 0 && n > 1 ? n : 2, r ??= n, t === void 0 && (t = n > 2 ? e.slice() : Array(i));
	for (let n = 0; n < i; n += r) t[n] = 180 * e[n] / R, t[n + 1] = 360 * Math.atan(Math.exp(e[n + 1] / L)) / Math.PI - 90;
	return t;
}
// node_modules/ol/proj/epsg4326.js
var at = 6378137, ot = [
	-180,
	-90,
	180,
	90
], st = Math.PI * at / 180, B = class extends Qe {
	constructor(e, t) {
		super({
			code: e,
			units: "degrees",
			extent: ot,
			axisOrientation: t,
			global: !0,
			metersPerUnit: st,
			worldExtent: ot
		});
	}
}, ct = [
	new B("CRS:84"),
	new B("EPSG:4326", "neu"),
	new B("urn:ogc:def:crs:OGC:1.3:CRS84"),
	new B("urn:ogc:def:crs:OGC:2:84"),
	new B("http://www.opengis.net/def/crs/OGC/1.3/CRS84"),
	new B("http://www.opengis.net/gml/srs/epsg.xml#4326", "neu"),
	new B("http://www.opengis.net/def/crs/EPSG/0/4326", "neu")
], lt = {};
function ut(e) {
	return lt[e] || lt[e.replace(/urn:(x-)?ogc:def:crs:EPSG:(.*:)?(\w+)$/, "EPSG:$3")] || null;
}
function dt(e, t) {
	lt[e] = t;
}
// node_modules/ol/proj/transforms.js
var V = {};
function H(e, t, n) {
	let r = e.getCode(), i = t.getCode();
	r in V || (V[r] = {}), V[r][i] = n;
}
function ft(e, t) {
	return e in V && t in V[e] ? V[e][t] : null;
}
// node_modules/ol/proj/utm.js
var pt = .9996, U = .00669438, mt = U * U, ht = mt * U, W = U / .99330562, gt = Math.sqrt(.99330562), G = (1 - gt) / (1 + gt), _t = G * G, vt = _t * G, yt = vt * G, bt = yt * G, xt = 1 - U / 4 - 3 * mt / 64 - 5 * ht / 256, St = .002514607064228144, Ct = 26390466021299826e-22, wt = 35 * ht / 3072, Tt = 3 / 2 * G - 27 / 32 * vt + 269 / 512 * bt, Et = 21 / 16 * _t - 55 / 32 * yt, Dt = 151 / 96 * vt - 417 / 128 * bt, Ot = 1097 / 512 * yt, kt = 6378137;
function At(e, t, n) {
	let r = e - 5e5, i = (n.north ? t : t - 1e7) / pt / (kt * xt), a = i + Tt * Math.sin(2 * i) + Et * Math.sin(4 * i) + Dt * Math.sin(6 * i) + Ot * Math.sin(8 * i), o = Math.sin(a), s = o * o, c = Math.cos(a), l = o / c, u = l * l, d = u * u, f = 1 - U * s, p = kt / Math.sqrt(1 - U * s), m = .99330562 / f, h = W * c ** 2, g = h * h, _ = r / (p * pt), v = _ * _, y = v * _, b = y * _, x = b * _, S = x * _, C = a - l / m * (v / 2 - b / 24 * (5 + 3 * u + 10 * h - 4 * g - 9 * W)) + S / 720 * (61 + 90 * u + 298 * h + 45 * d - 252 * W - 3 * g), w = (_ - y / 6 * (1 + 2 * u + h) + x / 120 * (5 - 2 * h + 28 * u - 3 * g + 8 * W + 24 * d)) / c;
	return w = Fe(w + F(It(n.number)), -Math.PI, Math.PI), [ke(w), ke(C)];
}
var jt = -80, Mt = 84, Nt = -180, Pt = 180;
function Ft(e, t, n) {
	e = Fe(e, Nt, Pt), t < jt ? t = jt : t > Mt && (t = Mt);
	let r = F(t), i = Math.sin(r), a = Math.cos(r), o = i / a, s = o * o, c = s * s, l = F(e), u = F(It(n.number)), d = kt / Math.sqrt(1 - U * i ** 2), f = W * a ** 2, p = a * Fe(l - u, -Math.PI, Math.PI), m = p * p, h = m * p, g = h * p, _ = g * p, v = _ * p, y = kt * (xt * r - St * Math.sin(2 * r) + Ct * Math.sin(4 * r) - wt * Math.sin(6 * r)), b = pt * d * (p + h / 6 * (1 - s + f) + _ / 120 * (5 - 18 * s + c + 72 * f - 58 * W)) + 5e5, x = pt * (y + d * o * (m / 2 + g / 24 * (5 - s + 9 * f + 4 * f ** 2) + v / 720 * (61 - 58 * s + c + 600 * f - 330 * W)));
	return n.north || (x += 1e7), [b, x];
}
function It(e) {
	return (e - 1) * 6 - 180 + 3;
}
var Lt = [
	/^EPSG:(\d+)$/,
	/^urn:ogc:def:crs:EPSG::(\d+)$/,
	/^http:\/\/www\.opengis\.net\/def\/crs\/EPSG\/0\/(\d+)$/
];
function Rt(e) {
	let t = 0;
	for (let n of Lt) {
		let r = e.match(n);
		if (r) {
			t = parseInt(r[1]);
			break;
		}
	}
	if (!t) return null;
	let n = 0, r = !1;
	return t > 32700 && t < 32761 ? n = t - 32700 : t > 32600 && t < 32661 && (r = !0, n = t - 32600), n ? {
		number: n,
		north: r
	} : null;
}
function zt(e, t) {
	return function(n, r, i, a) {
		let o = n.length;
		i = i !== void 0 && i > 1 ? i : 2, a ??= i, r ||= i > 2 ? n.slice() : Array(o);
		for (let i = 0; i < o; i += a) {
			let a = n[i], o = n[i + 1], s = e(a, o, t);
			r[i] = s[0], r[i + 1] = s[1];
		}
		return r;
	};
}
function Bt(e) {
	return Rt(e) ? new Qe({
		code: e,
		units: "m"
	}) : null;
}
function Vt(e) {
	let t = Rt(e.getCode());
	return t ? {
		forward: zt(Ft, t),
		inverse: zt(At, t)
	} : null;
}
// node_modules/ol/proj.js
var Ht = [Vt], Ut = [Bt], Wt = !0;
function Gt(e) {
	Wt = !(e === void 0 || e);
}
function Kt(e, t) {
	if (t !== void 0) {
		for (let n = 0, r = e.length; n < r; ++n) t[n] = e[n];
		t = t;
	} else t = e.slice();
	return t;
}
function qt(e) {
	dt(e.getCode(), e), H(e, e, Kt);
}
function Jt(e) {
	e.forEach(qt);
}
function K(e) {
	if (typeof e != "string") return e === void 0 ? null : e;
	let t = ut(e);
	if (t) return t;
	for (let t of Ut) {
		let n = t(e);
		if (n) return n;
	}
	return null;
}
function Yt(e, t, n, r) {
	let i = K(e);
	if (!i) return t;
	let a, o = i.getPointResolutionFunc();
	if (o) {
		if (a = o(t, n), r && r !== i.getUnits()) {
			let e = i.getMetersPerUnit();
			e && (a = a * e / I[r]);
		}
	} else {
		let e = i.getUnits();
		if (e == "degrees" && !r || r == "degrees") a = t;
		else {
			let o = tn(i, K("EPSG:4326"));
			if (!o && e !== "degrees") a = t * (i.getMetersPerUnit() ?? 1);
			else {
				let e = [
					n[0] - t / 2,
					n[1],
					n[0] + t / 2,
					n[1],
					n[0],
					n[1] - t / 2,
					n[0],
					n[1] + t / 2
				];
				o && (e = o(e, e, 2)), a = (Je(e.slice(0, 2), e.slice(2, 4)) + Je(e.slice(4, 6), e.slice(6, 8))) / 2;
			}
			let s = r ? I[r] : i.getMetersPerUnit();
			s !== void 0 && (a /= s);
		}
	}
	return a;
}
function Xt(e) {
	Jt(e), e.forEach(function(t) {
		e.forEach(function(e) {
			t !== e && H(t, e, Kt);
		});
	});
}
function Zt(e, t, n, r) {
	e.forEach(function(e) {
		t.forEach(function(t) {
			H(e, t, n), H(t, e, r);
		});
	});
}
function Qt(e, t) {
	return e ? typeof e == "string" ? K(e) : e : K(t);
}
function $t(e) {
	return (function(t, n, r, i) {
		let a = t.length;
		r = r === void 0 ? 2 : r, i ??= r, n = n === void 0 ? Array(a) : n;
		for (let o = 0; o < a; o += i) {
			let a = e(t.slice(o, o + r)), s = a.length;
			for (let e = 0, r = i; e < r; ++e) n[o + e] = e >= s ? t[o + e] : a[e];
		}
		return n;
	});
}
function en(e, t) {
	if (e === t) return !0;
	let n = e.getUnits() === t.getUnits();
	return (e.getCode() === t.getCode() || tn(e, t) === Kt) && n;
}
function tn(e, t) {
	if (!e || !t) return null;
	let n = e.getCode(), r = t.getCode(), i = ft(n, r);
	if (i) return i;
	let a = null, o = null;
	for (let n of Ht) a ||= n(e), o ||= n(t);
	if (!a && !o) return null;
	let s = "EPSG:4326";
	if (!o && a) {
		let e = ft(s, r);
		e && (i = nn(a.inverse, e));
	} else if (!a && o) {
		let e = ft(n, s);
		e && (i = nn(e, o.forward));
	} else a && o && (i = nn(a.inverse, o.forward));
	return i && (qt(e), qt(t), H(e, t, i)), i;
}
function nn(e, t) {
	return function(n, r, i, a) {
		return r = e(n, r, i, a), t(r, r, i, a);
	};
}
function rn(e, t) {
	return tn(K(e), K(t));
}
function an(e, t, n) {
	let r = rn(t, n);
	if (!r) {
		let e = K(t)?.getCode() ?? String(t), r = K(n)?.getCode() ?? String(n);
		throw Error(`No transform available between ${e} and ${r}`);
	}
	return r(e, void 0, e.length);
}
var on = null;
function sn() {
	return on;
}
function cn(e, t) {
	return e;
}
function ln(e, t) {
	return Wt && !Le(e, [0, 0]) && e[0] >= -180 && e[0] <= 180 && e[1] >= -90 && e[1] <= 90 && (Wt = !1, Ze("Call useGeographic() from ol/proj once to work with [longitude, latitude] coordinates.")), e;
}
function un(e, t) {
	return e;
}
function dn(e, t) {
	return e;
}
function fn(e, t) {
	return e;
}
function pn() {
	Xt(nt), Xt(ct), Zt(ct, nt, rt, it);
}
pn();
// node_modules/ol/transform.js
var mn = [
	1,
	0,
	0,
	1,
	0,
	0
];
function hn() {
	return mn.slice(0);
}
function gn(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function _n(e, t) {
	let n = t[0], r = t[1];
	return t[0] = e[0] * n + e[2] * r + e[4], t[1] = e[1] * n + e[3] * r + e[5], t;
}
function vn(e, t, n, r, i, a, o, s) {
	let c = Math.sin(a), l = Math.cos(a);
	return e[0] = r * l, e[1] = i * c, e[2] = -r * c, e[3] = i * l, e[4] = o * r * l - s * r * c + t, e[5] = o * i * c + s * i * l + n, e;
}
function yn(e, t) {
	let n = bn(t);
	P(n !== 0, "Transformation matrix cannot be inverted");
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5];
	return e[0] = o / n, e[1] = -i / n, e[2] = -a / n, e[3] = r / n, e[4] = (a * c - o * s) / n, e[5] = -(r * c - i * s) / n, e;
}
function bn(e) {
	return e[0] * e[3] - e[1] * e[2];
}
var xn = [
	1e5,
	1e5,
	1e5,
	1e5,
	2,
	2
];
function Sn(e) {
	return "matrix(" + e.join(", ") + ")";
}
function Cn(e) {
	return e.substring(7, e.length - 1).split(",").map(parseFloat);
}
function wn(e, t) {
	let n = Cn(e), r = Cn(t);
	for (let e = 0; e < 6; ++e) if (Math.round((n[e] - r[e]) * xn[e]) !== 0) return !1;
	return !0;
}
// node_modules/ol/geom/flat/contains.js
function Tn(e, t, n, r, i) {
	return !C(i, function(i) {
		return !q(e, t, n, r, i[0], i[1]);
	});
}
function q(e, t, n, r, i, a) {
	let o = 0, s = e[n - r], c = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		c <= a ? r > a && (n - s) * (a - c) - (i - s) * (r - c) > 0 && o++ : r <= a && (n - s) * (a - c) - (i - s) * (r - c) < 0 && o--, s = n, c = r;
	}
	return o !== 0;
}
function En(e, t, n, r, i, a) {
	if (n.length === 0 || !q(e, t, n[0], r, i, a)) return !1;
	for (let t = 1, o = n.length; t < o; ++t) if (q(e, n[t - 1], n[t], r, i, a)) return !1;
	return !0;
}
function Dn(e, t, n, r, i, a) {
	if (n.length === 0) return !1;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		if (En(e, t, s, r, i, a)) return !0;
		t = s[s.length - 1];
	}
	return !1;
}
// node_modules/ol/geom/flat/segments.js
function On(e, t, n, r, i) {
	let a;
	for (t += r; t < n; t += r) if (a = i(e.slice(t - r, t), e.slice(t, t + r)), a) return a;
	return !1;
}
// node_modules/ol/geom/flat/intersectsextent.js
function kn(e, t, n, r, i, o) {
	return o ??= b(y(), e, t, n, r), a(i, o) ? o[0] >= i[0] && o[2] <= i[2] || o[1] >= i[1] && o[3] <= i[3] || On(e, t, n, r, function(e, t) {
		return s(i, e, t);
	}) : !1;
}
function An(e, t, n, r, i) {
	return !!(kn(e, t, n, r, i) || q(e, t, n, r, i[0], i[1]) || q(e, t, n, r, i[0], i[3]) || q(e, t, n, r, i[2], i[1]) || q(e, t, n, r, i[2], i[3]));
}
function jn(e, t, n, r, i) {
	if (!An(e, t, n[0], r, i)) return !1;
	if (n.length === 1) return !0;
	for (let t = 1, a = n.length; t < a; ++t) if (Tn(e, n[t - 1], n[t], r, i) && !kn(e, n[t - 1], n[t], r, i)) return !1;
	return !0;
}
function Mn(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (jn(e, t, o, r, i)) return !0;
		t = o[o.length - 1];
	}
	return !1;
}
// node_modules/ol/dom.js
function J(e, t, n, r) {
	let i;
	return i = n && n.length ? n.shift() : Se ? new class extends OffscreenCanvas {
		style = {};
	}(e ?? 300, t ?? 150) : document.createElement("canvas"), e && (i.width = e), t && (i.height = t), i.getContext("2d", r);
}
var Nn;
function Pn() {
	return Nn ||= J(1, 1), Nn;
}
function Fn(e) {
	let t = e.canvas;
	t.width = 1, t.height = 1, e.clearRect(0, 0, 1, 1);
}
function In(e) {
	let t = e.offsetWidth, n = getComputedStyle(e);
	return t += parseInt(n.marginLeft, 10) + parseInt(n.marginRight, 10), t;
}
function Ln(e) {
	let t = e.offsetHeight, n = getComputedStyle(e);
	return t += parseInt(n.marginTop, 10) + parseInt(n.marginBottom, 10), t;
}
function Rn(e, t) {
	let n = t.parentNode;
	n && n.replaceChild(e, t);
}
function zn(e) {
	for (; e.lastChild;) e.lastChild.remove();
}
function Bn(e, t) {
	let n = e.childNodes;
	for (let r = 0;; ++r) {
		let i = n[r], a = t[r];
		if (!i && !a) break;
		i !== a && (i ? a ? e.insertBefore(a, i) : (e.removeChild(i), --r) : e.appendChild(a));
	}
}
function Vn() {
	return new Proxy({
		childNodes: [],
		appendChild: function(e) {
			return this.childNodes.push(e), e;
		},
		remove: function() {},
		removeChild: function(e) {
			let t = this.childNodes.indexOf(e);
			if (t === -1) throw Error("Node to remove was not found");
			return this.childNodes.splice(t, 1), e;
		},
		insertBefore: function(e, t) {
			let n = this.childNodes.indexOf(t);
			if (n === -1) throw Error("Reference node not found");
			return this.childNodes.splice(n, 0, e), e;
		},
		style: {}
	}, { get(e, t, n) {
		return t === "firstElementChild" ? e.childNodes.length > 0 ? e.childNodes[0] : null : Reflect.get(e, t, n);
	} });
}
function Hn(e) {
	return typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas;
}
// node_modules/ol/size.js
function Un(e) {
	return e[0] > 0 && e[1] > 0;
}
function Wn(e, t, n) {
	return n === void 0 && (n = [0, 0]), n[0] = e[0] * t + .5 | 0, n[1] = e[1] * t + .5 | 0, n;
}
function Y(e, t) {
	return Array.isArray(e) ? e : (t === void 0 ? t = [e, e] : (t[0] = e, t[1] = e), t);
}
// node_modules/ol/Image.js
function Gn(e, t, n) {
	let r = e, i = !0, a = !1, o = !1, s = [D(r, k.LOAD, function() {
		o = !0, a || t();
	})];
	return r.src && Ce ? (a = !0, r.decode().then(function() {
		i && t();
	}).catch(function(e) {
		i && (o ? t() : n());
	})) : s.push(D(r, k.ERROR, n)), function() {
		i = !1, s.forEach(O);
	};
}
function Kn(e, t) {
	return new Promise((n, r) => {
		function i() {
			o(), n(e);
		}
		function a() {
			o(), r(/* @__PURE__ */ Error("Image load error"));
		}
		function o() {
			e.removeEventListener("load", i), e.removeEventListener("error", a);
		}
		e.addEventListener("load", i), e.addEventListener("error", a), t && (e.src = t);
	});
}
function qn(e, t) {
	return t && (e.src = t), e.src && Ce ? new Promise((t, n) => e.decode().then(() => t(e)).catch((r) => e.complete && e.width ? t(e) : n(r))) : Kn(e);
}
// node_modules/ol/source/Source.js
var Jn = class extends ve {
	constructor(e) {
		super(), this.projection = K(e.projection), this.attributions_ = Yn(e.attributions), this.attributionsCollapsible_ = e.attributionsCollapsible ?? !0, this.loading = !1, this.canRotate = !1, this.state_ = e.state === void 0 ? "ready" : e.state, this.wrapX_ = e.wrapX !== void 0 && e.wrapX, this.interpolate_ = !!e.interpolate, this.viewResolver = null, this.viewRejector = null;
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
		this.attributions_ = Yn(e), this.changed();
	}
	setState(e) {
		this.state_ = e, this.changed();
	}
};
function Yn(e) {
	return e ? typeof e == "function" ? e : (Array.isArray(e) || (e = [e]), (t) => e) : null;
}
// node_modules/ol/Tile.js
var Xn = class extends he {
	constructor(e, t, n) {
		super(), n ||= {}, this.tileCoord = e, this.state = t, this.key = "", this.transition_ = n.transition === void 0 ? 250 : n.transition, this.transitionStarts_ = {}, this.interpolate = !!n.interpolate;
	}
	changed() {
		this.dispatchEvent(k.CHANGE);
	}
	release() {
		this.setState(N.EMPTY);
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
		if (this.state !== N.EMPTY) {
			if (this.state !== N.ERROR && this.state > e) throw Error("Tile load sequence violation");
			this.state = e, this.changed();
		}
	}
	load() {
		d();
	}
	getAlpha(e, t) {
		if (!this.transition_) return 1;
		let n = this.transitionStarts_[e];
		if (!n) n = t, this.transitionStarts_[e] = n;
		else if (n === -1) return 1;
		let r = t - n + 1e3 / 60;
		return r >= this.transition_ ? 1 : We(r / this.transition_);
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
}, Zn = class extends Xn {
	constructor(e, t, n, r, i, a) {
		super(e, t, a), this.crossOrigin_ = r?.crossOrigin, this.referrerPolicy_ = r?.referrerPolicy, this.src_ = n, this.key = n, this.image_, Se ? this.image_ = new OffscreenCanvas(1, 1) : (this.image_ = new Image(), this.crossOrigin_ !== null && this.crossOrigin_ !== void 0 && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_)), this.unlisten_ = null, this.tileLoadFunction_ = i;
	}
	getImage() {
		return this.image_;
	}
	setImage(e) {
		this.image_ = e, this.state = N.LOADED, this.unlistenImage_(), this.changed();
	}
	getCrossOrigin() {
		return this.crossOrigin_ ?? null;
	}
	getReferrerPolicy() {
		return this.referrerPolicy_;
	}
	handleImageError_() {
		this.state = N.ERROR, this.unlistenImage_(), this.image_ = Qn(), this.changed();
	}
	handleImageLoad_() {
		if (Se) this.state = N.LOADED;
		else {
			let e = this.image_;
			this.state = e.naturalWidth && e.naturalHeight ? N.LOADED : N.EMPTY;
		}
		this.unlistenImage_(), this.changed();
	}
	load() {
		if (this.state == N.ERROR && (this.state = N.IDLE, this.image_ = new Image(), this.crossOrigin_ !== null && this.crossOrigin_ !== void 0 && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_)), this.state == N.IDLE) {
			this.state = N.LOADING, this.changed(), this.tileLoadFunction_(this, this.src_);
			let e = this.image_;
			e && (this.unlisten_ = Gn(e, this.handleImageLoad_.bind(this), this.handleImageError_.bind(this)));
		}
	}
	unlistenImage_() {
		this.unlisten_ &&= (this.unlisten_(), null);
	}
	disposeInternal() {
		this.unlistenImage_(), this.image_ = null, super.disposeInternal();
	}
};
function Qn() {
	let e = J(1, 1);
	return e.fillStyle = "rgba(0,0,0,0)", e.fillRect(0, 0, 1, 1), e.canvas;
}
// node_modules/ol/TileRange.js
var $n = class {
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
function X(e, t, n, r, i) {
	return i === void 0 ? new $n(e, t, n, r) : (i.minX = e, i.maxX = t, i.minY = n, i.maxY = r, i);
}
// node_modules/ol/reproj.js
var er, Z = [];
function tr(e, t, n, r, i) {
	e.beginPath(), e.moveTo(0, 0), e.lineTo(t, n), e.lineTo(r, i), e.closePath(), e.save(), e.clip(), e.fillRect(0, 0, Math.max(t, r) + 1, Math.max(n, i)), e.restore();
}
function nr(e, t) {
	return Math.abs(e[t * 4] - 210) > 2 || Math.abs(e[t * 4 + 3] - 191.25) > 2;
}
function rr() {
	if (er === void 0) {
		let e = J(6, 6, Z);
		e.globalCompositeOperation = "lighter", e.fillStyle = "rgba(210, 0, 0, 0.75)", tr(e, 4, 5, 4, 0), tr(e, 4, 5, 0, 5);
		let t = e.getImageData(0, 0, 3, 3).data;
		er = nr(t, 0) || nr(t, 4) || nr(t, 8), Fn(e), Z.push(e.canvas);
	}
	return er;
}
function ir(e, t, n, r) {
	let i = an(n, t, e), a = Yt(t, r, n), o = t.getMetersPerUnit();
	o !== void 0 && (a *= o);
	let s = e.getMetersPerUnit();
	s !== void 0 && (a /= s);
	let c = e.getExtent();
	if (!c || v(c, i)) {
		let t = Yt(e, a, i) / a;
		isFinite(t) && t > 0 && (a /= t);
	}
	return a;
}
function ar(e, n, r, i) {
	let a = ir(e, n, t(r), i);
	return (!isFinite(a) || a <= 0) && C(r, function(t) {
		return a = ir(e, n, t, i), isFinite(a) && a > 0;
	}), a;
}
function or(t, r, a, o, s, c, l, u, d, f, p, m, g, _) {
	let v = J(Math.round(a * t), Math.round(a * r), Z);
	if (m || (v.imageSmoothingEnabled = !1), d.length === 0) return v.canvas;
	v.scale(a, a);
	function b(e) {
		return Math.round(e * a) / a;
	}
	v.globalCompositeOperation = "lighter";
	let x = y();
	d.forEach(function(e, t, n) {
		h(x, e.extent);
	});
	let S, C = a / o, w = (m ? 1 : 1 + 2 ** -24) / C;
	if (!g || d.length !== 1 || f !== 0) {
		let e = J(Math.round(i(x) * C), Math.round(n(x) * C), Z);
		if (S = e, m || (e.imageSmoothingEnabled = !1), s && _) {
			let t = (s[0] - x[0]) * C, r = -(s[3] - x[3]) * C, a = i(s) * C, o = n(s) * C;
			e.rect(t, r, a, o), e.clip();
		}
		d.forEach(function(t, r, a) {
			if (t.image.width > 0 && t.image.height > 0) {
				if (t.clipExtent) {
					e.save();
					let r = (t.clipExtent[0] - x[0]) * C, a = -(t.clipExtent[3] - x[3]) * C, o = i(t.clipExtent) * C, s = n(t.clipExtent) * C;
					e.rect(m ? r : Math.round(r), m ? a : Math.round(a), m ? o : Math.round(r + o) - Math.round(r), m ? s : Math.round(a + s) - Math.round(a)), e.clip();
				}
				let r = (t.extent[0] - x[0]) * C, a = -(t.extent[3] - x[3]) * C, o = i(t.extent) * C, s = n(t.extent) * C;
				e.drawImage(t.image, f, f, t.image.width - 2 * f, t.image.height - 2 * f, m ? r : Math.round(r), m ? a : Math.round(a), m ? o : Math.round(r + o) - Math.round(r), m ? s : Math.round(a + s) - Math.round(a)), t.clipExtent && e.restore();
			}
		});
	}
	let T = e(l);
	return u.getTriangles().forEach(function(e, t, r) {
		let a = e.source, o = e.target, s = a[0][0], l = a[0][1], u = a[1][0], f = a[1][1], p = a[2][0], h = a[2][1], g = b((o[0][0] - T[0]) / c), _ = b(-(o[0][1] - T[1]) / c), y = b((o[1][0] - T[0]) / c), C = b(-(o[1][1] - T[1]) / c), ee = b((o[2][0] - T[0]) / c), E = b(-(o[2][1] - T[1]) / c), D = s, O = l;
		s = 0, l = 0, u -= D, f -= O, p -= D, h -= O;
		let k = Oe([
			[
				u,
				f,
				0,
				0,
				y - g
			],
			[
				p,
				h,
				0,
				0,
				ee - g
			],
			[
				0,
				0,
				u,
				f,
				C - _
			],
			[
				0,
				0,
				p,
				h,
				E - _
			]
		]);
		if (!k) return;
		if (v.save(), v.beginPath(), rr() || !m) {
			v.moveTo(y, C);
			let e = g - y, t = _ - C;
			for (let n = 0; n < 4; n++) v.lineTo(y + b((n + 1) * e / 4), C + b(n * t / 3)), n != 3 && v.lineTo(y + b((n + 1) * e / 4), C + b((n + 1) * t / 3));
			v.lineTo(ee, E);
		} else v.moveTo(y, C), v.lineTo(g, _), v.lineTo(ee, E);
		v.clip(), v.transform(k[0], k[2], k[1], k[3], g, _), v.translate(x[0] - D, x[3] - O);
		let A;
		if (S) A = S.canvas, v.scale(w, -w);
		else {
			let e = d[0], t = e.extent;
			A = e.image, v.scale(i(t) / A.width, -n(t) / A.height);
		}
		v.drawImage(A, 0, 0), v.restore();
	}), S && (Fn(S), Z.push(S.canvas)), p && (v.save(), v.globalCompositeOperation = "source-over", v.strokeStyle = "black", v.lineWidth = 1, u.getTriangles().forEach(function(e, t, n) {
		let r = e.target, i = (r[0][0] - T[0]) / c, a = -(r[0][1] - T[1]) / c, o = (r[1][0] - T[0]) / c, s = -(r[1][1] - T[1]) / c, l = (r[2][0] - T[0]) / c, u = -(r[2][1] - T[1]) / c;
		v.beginPath(), v.moveTo(o, s), v.lineTo(i, a), v.lineTo(l, u), v.closePath(), v.stroke();
	}), v.restore()), v.canvas;
}
// node_modules/ol/reproj/Triangulation.js
var sr = 10, cr = .25, lr = class {
	constructor(t, n, r, a, o, s, c) {
		this.sourceProj_ = t, this.targetProj_ = n;
		let u = {}, d = c ? $t((e) => _n(c, an(e, this.targetProj_, this.sourceProj_))) : rn(this.targetProj_, this.sourceProj_);
		this.transformInv_ = function(e) {
			let t = e[0] + "/" + e[1];
			return u[t] || (u[t] = d(e)), u[t];
		}, this.maxSourceExtent_ = a, this.errorThresholdSquared_ = o * o, this.triangles_ = [], this.wrapsXInSource_ = !1, this.canWrapXInSource_ = this.sourceProj_.canWrapX() && !!a && !!this.sourceProj_.getExtent() && i(a) >= i(this.sourceProj_.getExtent()), this.sourceWorldWidth_ = this.sourceProj_.getExtent() ? i(this.sourceProj_.getExtent()) : void 0, this.targetWorldWidth_ = this.targetProj_.getExtent() ? i(this.targetProj_.getExtent()) : void 0;
		let f = e(r), m = g(r), h = l(r), _ = S(r), v = this.transformInv_(f), y = this.transformInv_(m), b = this.transformInv_(h), x = this.transformInv_(_), C = sr + (s ? Math.max(0, Math.ceil(Math.log2(p(r) / (s * s * 256 * 256)))) : 0);
		if (this.addQuad_(f, m, h, _, v, y, b, x, C), this.wrapsXInSource_) {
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
	addQuad_(e, t, n, r, o, s, c, l, u) {
		let d = _([
			o,
			s,
			c,
			l
		]), f = this.sourceWorldWidth_, p = f ? i(d) / f : void 0, m = this.sourceProj_.canWrapX() && p !== void 0 && p > .5 && p < 1, h = !1;
		if (u > 0) {
			if (this.targetProj_.isGlobal() && this.targetWorldWidth_) {
				let a = _([
					e,
					t,
					n,
					r
				]);
				h = i(a) / this.targetWorldWidth_ > cr || h;
			}
			!m && this.sourceProj_.isGlobal() && p && (h = p > cr || h);
		}
		if (!h && this.maxSourceExtent_ && isFinite(d[0]) && isFinite(d[1]) && isFinite(d[2]) && isFinite(d[3]) && !a(d, this.maxSourceExtent_)) return;
		let g = 0;
		if (!h && (!isFinite(o[0]) || !isFinite(o[1]) || !isFinite(s[0]) || !isFinite(s[1]) || !isFinite(c[0]) || !isFinite(c[1]) || !isFinite(l[0]) || !isFinite(l[1]))) {
			if (u > 0) h = !0;
			else if (g = (!isFinite(o[0]) || !isFinite(o[1]) ? 8 : 0) + (!isFinite(s[0]) || !isFinite(s[1]) ? 4 : 0) + (!isFinite(c[0]) || !isFinite(c[1]) ? 2 : 0) + +(!isFinite(l[0]) || !isFinite(l[1])), g != 1 && g != 2 && g != 4 && g != 8) return;
		}
		if (u > 0) {
			if (!h) {
				let t = [(e[0] + n[0]) / 2, (e[1] + n[1]) / 2], r = this.transformInv_(t), i;
				if (m) {
					let e = f;
					i = (Ae(o[0], e) + Ae(c[0], e)) / 2 - Ae(r[0], e);
				} else i = (o[0] + c[0]) / 2 - r[0];
				let a = (o[1] + c[1]) / 2 - r[1];
				h = i * i + a * a > this.errorThresholdSquared_;
			}
			if (h) {
				if (Math.abs(e[0] - n[0]) <= Math.abs(e[1] - n[1])) {
					let i = [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2], a = this.transformInv_(i), d = [(r[0] + e[0]) / 2, (r[1] + e[1]) / 2], f = this.transformInv_(d);
					this.addQuad_(e, t, i, d, o, s, a, f, u - 1), this.addQuad_(d, i, n, r, f, a, c, l, u - 1);
				} else {
					let i = [(e[0] + t[0]) / 2, (e[1] + t[1]) / 2], a = this.transformInv_(i), d = [(n[0] + r[0]) / 2, (n[1] + r[1]) / 2], f = this.transformInv_(d);
					this.addQuad_(e, i, d, r, o, a, f, l, u - 1), this.addQuad_(i, t, n, d, a, s, c, f, u - 1);
				}
				return;
			}
		}
		if (m) {
			if (!this.canWrapXInSource_) return;
			this.wrapsXInSource_ = !0;
		}
		g & 11 || this.addTriangle_(e, n, r, o, c, l), g & 14 || this.addTriangle_(e, n, t, o, c, s), g && (g & 13 || this.addTriangle_(t, r, e, s, l, o), g & 7 || this.addTriangle_(t, r, n, s, l, c));
	}
	calculateSourceExtent() {
		let e = y();
		return this.triangles_.forEach(function(t, n, r) {
			let i = t.source;
			f(e, i[0]), f(e, i[1]), f(e, i[2]);
		}), e;
	}
	getTriangles() {
		return this.triangles_;
	}
}, ur = .5, dr = class extends Xn {
	constructor(e, t, n, r, a, s, l, u, d, f, m, h) {
		super(a, N.IDLE, h), this.renderEdges_ = m !== void 0 && m, this.pixelRatio_ = l, this.gutter_ = u, this.canvas_ = null, this.sourceTileGrid_ = t, this.targetTileGrid_ = r, this.wrappedTileCoord_ = s || a, this.sourceTiles_ = [], this.sourcesListenerKeys_ = null, this.sourceZ_ = 0, this.clipExtent_ = e.canWrapX() && e.getExtent() || void 0;
		let g = r.getTileCoordExtent(this.wrappedTileCoord_), _ = this.targetTileGrid_.getExtent(), v = this.sourceTileGrid_.getExtent(), y = _ ? o(g, _) : g;
		if (p(y) === 0) {
			this.state = N.EMPTY;
			return;
		}
		let b = e.getExtent();
		b && (v = v ? o(v, b) : b);
		let x = r.getResolution(this.wrappedTileCoord_[0]), S = ar(e, n, y, x);
		if (!isFinite(S) || S <= 0) {
			this.state = N.EMPTY;
			return;
		}
		let C = f === void 0 ? ur : f;
		if (this.triangulation_ = new lr(e, n, y, v || void 0, S * C, x), this.triangulation_.getTriangles().length === 0) {
			this.state = N.EMPTY;
			return;
		}
		this.sourceZ_ = t.getZForResolution(S);
		let w = this.triangulation_.calculateSourceExtent();
		if (v && (e.canWrapX() ? (w[1] = Te(w[1], v[1], v[3]), w[3] = Te(w[3], v[1], v[3])) : w = o(w, v)), !p(w)) this.state = N.EMPTY;
		else {
			let n = 0, r = 0;
			e.canWrapX() && (n = i(b), r = Math.floor((w[0] - b[0]) / n)), c(w.slice(), e, !0).forEach((e) => {
				let i = t.getTileRangeForExtentAndZ(e, this.sourceZ_);
				for (let e = i.minX; e <= i.maxX; e++) for (let t = i.minY; t <= i.maxY; t++) {
					let i = r * n;
					this.sourceTiles_.push({
						getTile: () => d(this.sourceZ_, e, t, l),
						offset: i
					});
				}
				++r;
			}), this.sourceTiles_.length === 0 && (this.state = N.EMPTY);
		}
	}
	getImage() {
		return this.canvas_;
	}
	reproject_() {
		let e = [];
		if (this.sourceTiles_.forEach((t) => {
			let n = t.tile;
			if (n && n.getState() == N.LOADED) {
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
		}), this.sourceTiles_.length = 0, e.length === 0) this.state = N.ERROR;
		else {
			let t = this.wrappedTileCoord_[0], n = this.targetTileGrid_.getTileSize(t), r = typeof n == "number" ? n : n[0], i = typeof n == "number" ? n : n[1], a = this.targetTileGrid_.getResolution(t), o = this.sourceTileGrid_.getResolution(this.sourceZ_), s = this.targetTileGrid_.getTileCoordExtent(this.wrappedTileCoord_);
			this.canvas_ = or(r, i, this.pixelRatio_, o, this.sourceTileGrid_.getExtent() ?? s, a, s, this.triangulation_, e, this.gutter_, this.renderEdges_, this.interpolate), this.state = N.LOADED;
		}
		this.changed();
	}
	load() {
		for (let e of this.sourceTiles_) e.tile = e.getTile();
		if (this.state == N.IDLE) {
			this.state = N.LOADING, this.changed();
			let e = 0;
			this.sourcesListenerKeys_ = [], this.sourceTiles_.forEach((t) => {
				let n = t.tile;
				if (!n) return;
				let r = n.getState();
				if (r == N.IDLE || r == N.LOADING) {
					e++;
					let t = E(n, k.CHANGE, () => {
						let r = n.getState();
						(r == N.LOADED || r == N.ERROR || r == N.EMPTY) && (O(t), e--, e === 0 && (this.unlistenSources_(), this.reproject_()));
					});
					this.sourcesListenerKeys_.push(t);
				}
			}), e === 0 ? setTimeout(this.reproject_.bind(this), 0) : this.sourceTiles_.forEach(function(e) {
				let t = e.tile;
				t && t.getState() == N.IDLE && t.load();
			});
		}
	}
	unlistenSources_() {
		this.sourcesListenerKeys_ &&= (this.sourcesListenerKeys_.forEach(O), null);
	}
	release() {
		this.canvas_ &&= (Fn(this.canvas_.getContext("2d")), Z.push(this.canvas_), null), this.sourceTiles_.length = 0, super.release();
	}
};
// node_modules/ol/tilecoord.js
function fr(e, t, n, r) {
	return r === void 0 ? [
		e,
		t,
		n
	] : (r[0] = e, r[1] = t, r[2] = n, r);
}
function pr(e, t, n) {
	return e + "/" + t + "/" + n;
}
function mr(e, t, n, i, a) {
	return `${r(e)},${t},${pr(n, i, a)}`;
}
function hr(e) {
	return gr(e[0], e[1], e[2]);
}
function gr(e, t, n) {
	return (t << e) + n;
}
function _r(e, t) {
	let n = e[0], r = e[1], i = e[2];
	if (t.getMinZoom() > n || n > t.getMaxZoom()) return !1;
	let a = t.getFullTileRange(n);
	return !a || a.containsXY(r, i);
}
// node_modules/ol/uri.js
function vr(e, t) {
	let n = [];
	Object.keys(t).forEach(function(e) {
		t[e] !== null && t[e] !== void 0 && n.push(e + "=" + encodeURIComponent(t[e]));
	});
	let r = n.join("&");
	return e = e.replace(/[?&]$/, ""), e += e.includes("?") ? "&" : "?", e + r;
}
var yr = /\{z\}/g, br = /\{x\}/g, xr = /\{y\}/g, Sr = /\{-y\}/g;
function Cr(e, t, n, r, i) {
	return e.replace(yr, t.toString()).replace(br, n.toString()).replace(xr, r.toString()).replace(Sr, function() {
		if (i === void 0) throw Error("If the URL template has a {-y} placeholder, the grid extent must be known");
		return (i - r).toString();
	});
}
function wr(e, t, n, r) {
	return e[Ae(gr(t, n, r), e.length)];
}
function Tr(e) {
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
var Q = [
	0,
	0,
	0
], $ = 5, Er = class {
	constructor(t) {
		let n = t.minZoom, r = t.resolutions;
		n === void 0 && r && (n = r.findIndex((e) => e !== void 0)), this.minZoom = n === void 0 ? 0 : n, this.resolutions_ = r, P(ce(this.resolutions_, (e, t) => t - e, !0), "`resolutions` must be sorted in descending order");
		let i;
		if (!t.origins) {
			for (let e = 0, t = this.resolutions_.length - 1; e < t; ++e) if (!i) i = this.resolutions_[e] / this.resolutions_[e + 1];
			else if (this.resolutions_[e] / this.resolutions_[e + 1] !== i) {
				i = void 0;
				break;
			}
		}
		this.zoomFactor_ = i, this.maxZoom = this.resolutions_.length - 1, this.origin_ = t.origin === void 0 ? null : t.origin, this.origins_ = null, t.origins !== void 0 && (this.origins_ = t.origins, P(this.origins_.length == this.resolutions_.length, "Number of `origins` and `resolutions` must be equal"));
		let a = t.extent;
		a !== void 0 && !this.origin_ && !this.origins_ && (this.origin_ = e(a)), P(!this.origin_ && this.origins_ || this.origin_ && !this.origins_, "Either `origin` or `origins` must be configured, never both"), this.tileSizes_ = null, t.tileSizes !== void 0 && (this.tileSizes_ = t.tileSizes, P(this.tileSizes_.length == this.resolutions_.length, "Number of `tileSizes` and `resolutions` must be equal")), this.tileSize_ = t.tileSize === void 0 ? this.tileSizes_ ? null : 256 : t.tileSize, P(!this.tileSize_ && this.tileSizes_ || this.tileSize_ && !this.tileSizes_, "Either `tileSize` or `tileSizes` must be configured, never both"), this.extent_ = a === void 0 ? null : a, this.fullTileRanges_ = null, this.tmpSize_ = [0, 0], this.tmpExtent_ = [
			0,
			0,
			0,
			0
		], t.tileRanges === void 0 ? t.sizes === void 0 ? a && this.calculateTileRanges_(a) : this.fullTileRanges_ = t.sizes.map((e, t) => {
			let n = new $n(Math.min(0, e[0]), Math.max(e[0] - 1, -1), Math.min(0, e[1]), Math.max(e[1] - 1, -1));
			if (a) {
				let e = this.getTileRangeForExtentAndZ(a, t);
				n.minX = Math.max(e.minX, n.minX), n.maxX = Math.min(e.maxX, n.maxX), n.minY = Math.max(e.minY, n.minY), n.maxY = Math.min(e.maxY, n.maxY);
			}
			return n;
		}) : this.fullTileRanges_ = t.tileRanges;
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
			if (a !== void 0 && o !== void 0 ? (a = Math.floor(a / 2), o = Math.floor(o / 2), i = X(a, a, o, o, n)) : i = this.getTileRangeForExtentAndZ(s, c, n), t(c, i)) return !0;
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
				return X(n, n + 1, r, r + 1, t);
			}
			let r = this.getTileCoordExtent(e, n || this.tmpExtent_);
			return this.getTileRangeForExtentAndZ(r, e[0] + 1, t);
		}
		return null;
	}
	getTileRangeForTileCoordAndZ(e, t, n) {
		if (t > this.maxZoom || t < this.minZoom) return null;
		let r = e[0], i = e[1], a = e[2];
		if (t === r) return X(i, i, a, a, n);
		if (this.zoomFactor_) {
			let e = this.zoomFactor_ ** +(t - r), o = Math.floor(i * e), s = Math.floor(a * e);
			return t < r ? X(o, o, s, s, n) : X(o, Math.floor(e * (i + 1)) - 1, s, Math.floor(e * (a + 1)) - 1, n);
		}
		let o = this.getTileCoordExtent(e, this.tmpExtent_);
		return this.getTileRangeForExtentAndZ(o, t, n);
	}
	getTileRangeForExtentAndZ(e, t, n) {
		this.getTileCoordForXYAndZ_(e[0], e[3], t, !1, Q);
		let r = Q[1], i = Q[2];
		this.getTileCoordForXYAndZ_(e[2], e[1], t, !0, Q);
		let a = Q[1], o = Q[2];
		return X(r, a, i, o, n);
	}
	getTileCoordCenter(e) {
		let t = this.getOrigin(e[0]), n = this.getResolution(e[0]), r = Y(this.getTileSize(e[0]), this.tmpSize_);
		return [t[0] + (e[1] + .5) * r[0] * n, t[1] - (e[2] + .5) * r[1] * n];
	}
	getTileCoordExtent(e, t) {
		let n = this.getOrigin(e[0]), r = this.getResolution(e[0]), i = Y(this.getTileSize(e[0]), this.tmpSize_), a = n[0] + e[1] * i[0] * r, o = n[1] - (e[2] + 1) * i[1] * r, s = a + i[0] * r, c = o + i[1] * r;
		return m(a, o, s, c, t);
	}
	getTileCoordForCoordAndResolution(e, t, n) {
		return this.getTileCoordForXYAndResolution_(e[0], e[1], t, !1, n);
	}
	getTileCoordForXYAndResolution_(e, t, n, r, i) {
		let a = this.getZForResolution(n), o = n / this.getResolution(a), s = this.getOrigin(a), c = Y(this.getTileSize(a), this.tmpSize_), l = o * (e - s[0]) / n / c[0], u = o * (s[1] - t) / n / c[1];
		return r ? (l = Pe(l, $) - 1, u = Pe(u, $) - 1) : (l = Ne(l, $), u = Ne(u, $)), fr(a, l, u, i);
	}
	getTileCoordForXYAndZ_(e, t, n, r, i) {
		let a = this.getOrigin(n), o = this.getResolution(n), s = Y(this.getTileSize(n), this.tmpSize_), c = (e - a[0]) / o / s[0], l = (a[1] - t) / o / s[1];
		return r ? (c = Pe(c, $) - 1, l = Pe(l, $) - 1) : (c = Ne(c, $), l = Ne(l, $)), fr(n, c, l, i);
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
		return Te(ie(this.resolutions_, e, t || 0), this.minZoom, this.maxZoom);
	}
	tileCoordIntersectsViewport(e, t) {
		return An(t, 0, t.length, 2, this.getTileCoordExtent(e));
	}
	calculateTileRanges_(e) {
		let t = this.resolutions_.length, n = Array(t);
		for (let r = this.minZoom; r < t; ++r) n[r] = this.getTileRangeForExtentAndZ(e, r);
		this.fullTileRanges_ = n;
	}
};
// node_modules/ol/tilegrid.js
function Dr(e) {
	let t = e.getDefaultTileGrid();
	return t || (t = Mr(e), e.setDefaultTileGrid(t)), t;
}
function Or(e, t, n) {
	let r = t[0], a = e.getTileCoordCenter(t), o = Nr(n);
	if (!v(o, a)) {
		let t = i(o), n = Math.ceil((o[0] - a[0]) / t);
		return a[0] += t * n, e.getTileCoordForCoordAndZ(a, r);
	}
	return t;
}
function kr(e, t, n, r) {
	r = r === void 0 ? "top-left" : r;
	let i = jr(e, t, n);
	return new Er({
		extent: e,
		origin: x(e, r),
		resolutions: i,
		tileSize: n
	});
}
function Ar(e) {
	let t = e || {}, n = t.extent || K("EPSG:3857")?.getExtent();
	if (!n) throw Error("Unable to determine extent for XYZ tile grid");
	return new Er({
		extent: n,
		minZoom: t.minZoom,
		tileSize: t.tileSize,
		resolutions: jr(n, t.maxZoom, t.tileSize, t.maxResolution)
	});
}
function jr(e, t, r, a) {
	t = t === void 0 ? 42 : t, r = Y(r === void 0 ? 256 : r);
	let o = n(e), s = i(e);
	a = a !== void 0 && a > 0 ? a : Math.max(s / r[0], o / r[1]);
	let c = t + 1, l = Array(c);
	for (let e = 0; e < c; ++e) l[e] = a / 2 ** e;
	return l;
}
function Mr(e, t, n, r) {
	return kr(Nr(e), t, n, r);
}
function Nr(e) {
	let t = K(e);
	if (!t) throw Error("Unable to determine extent from unknown projection");
	let n = t.getExtent();
	if (!n) {
		let e = t.getMetersPerUnit();
		if (e === void 0) throw Error("Unable to determine extent from projection without units");
		let r = 180 * I.degrees / e;
		n = m(-r, -r, r, r);
	}
	return n;
}
// node_modules/ol/source/Tile.js
var Pr = class extends Jn {
	constructor(e) {
		super({
			attributions: e.attributions,
			attributionsCollapsible: e.attributionsCollapsible,
			projection: e.projection,
			state: e.state,
			wrapX: e.wrapX,
			interpolate: e.interpolate
		}), this.on, this.once, this.un, this.tilePixelRatio_ = e.tilePixelRatio === void 0 ? 1 : e.tilePixelRatio, this.tileGrid = e.tileGrid === void 0 ? null : e.tileGrid, this.tileGrid && Y(this.tileGrid.getTileSize(this.tileGrid.getMinZoom()), [256, 256]), this.tmpSize = [0, 0], this.key_ = e.key || r(this), this.tileOptions = {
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
		return d();
	}
	getTileGrid() {
		return this.tileGrid;
	}
	getTileGridForProjection(e) {
		return this.tileGrid ? this.tileGrid : Dr(e);
	}
	getTilePixelRatio(e) {
		return this.tilePixelRatio_;
	}
	getTilePixelSize(e, t, n) {
		let r = this.getTileGridForProjection(n), i = this.getTilePixelRatio(t), a = Y(r.getTileSize(e), this.tmpSize);
		return i == 1 ? a : Wn(a, i, this.tmpSize);
	}
	getTileCoordForTileUrlFunction(e, t) {
		let n = t === void 0 ? this.getProjection() : t, r = t === void 0 && this.tileGrid || this.getTileGridForProjection(n);
		return this.getWrapX() && n.isGlobal() && (e = Or(r, e, n)), _r(e, r) ? e : null;
	}
	clear() {}
	refresh() {
		this.clear(), super.refresh();
	}
}, Fr = class extends me {
	constructor(e, t) {
		super(e), this.tile = t;
	}
}, Ir = {
	TILELOADSTART: "tileloadstart",
	TILELOADEND: "tileloadend",
	TILELOADERROR: "tileloaderror"
};
export { en as $, k as $t, Hn as A, N as At, On as B, ue as Bt, Jn as C, je as Ct, J as D, Me as Dt, Y as E, Ee as Et, Bn as F, Se as Ft, hn as G, ne as Gt, Dn as H, de as Ht, Rn as I, ve as It, yn as J, se as Jt, wn as K, te as Kt, kn as L, j as Lt, In as M, be as Mt, Fn as N, we as Nt, Vn as O, F as Ot, zn as P, ye as Pt, Gt as Q, A as Qt, jn as R, he as Rt, Xn as S, Te as St, Un as T, De as Tt, _n as U, fe as Ut, En as V, le as Vt, vn as W, pe as Wt, Sn as X, ie as Xt, gn as Y, oe as Yt, Qt as Z, ae as Zt, ur as _, Le as _t, Ar as a, sn as at, $n as b, Be as bt, Er as c, fn as ct, wr as d, Ze as dt, E as en, ln as et, Cr as f, Ge as ft, dr as g, Ue as gt, hr as h, Ie as ht, Mr as i, w as in, tn as it, Ln as j, xe as jt, Pn as k, P as kt, vr as l, Qe as lt, mr as m, qe as mt, Pr as n, T as nn, K as nt, Nr as o, cn as ot, fr as p, Ke as pt, Cn as q, re as qt, Fr as r, ee as rn, rn as rt, Dr as s, un as st, Ir as t, O as tn, dn as tt, Tr as u, I as ut, lr as v, Re as vt, qn as w, Ae as wt, Zn as x, Ve as xt, ar as y, ze as yt, Mn as z, me as zt };
