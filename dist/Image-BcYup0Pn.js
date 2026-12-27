import { H as e, M as t, N as n, P as r, U as i, u as a, v as o, y as s } from "./extent-D4JpcwEn.js";
// node_modules/ol/ObjectEventType.js
var c = { PROPERTYCHANGE: "propertychange" };
// node_modules/ol/obj.js
function l(e) {
	for (let t in e) delete e[t];
}
function u(e) {
	let t;
	for (t in e) return !1;
	return !t;
}
// node_modules/ol/events.js
function d(e, t, n, r, i) {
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
function f(e, t, n, r) {
	return d(e, t, n, r, !0);
}
function p(e) {
	e && e.target && (e.target.removeEventListener(e.type, e.listener), l(e));
}
// node_modules/ol/events/EventType.js
var m = {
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
}, h = class {
	constructor() {
		this.disposed = !1;
	}
	dispose() {
		this.disposed || (this.disposed = !0, this.disposeInternal());
	}
	disposeInternal() {}
};
// node_modules/ol/array.js
function g(e, t, n) {
	let r, i;
	n ||= _;
	let a = 0, o = e.length, s = !1;
	for (; a < o;) r = a + (o - a >> 1), i = +n(e[r], t), i < 0 ? a = r + 1 : (o = r, s = !i);
	return s ? a : ~a;
}
function _(e, t) {
	return e > t ? 1 : e < t ? -1 : 0;
}
function v(e, t) {
	return e < t ? 1 : e > t ? -1 : 0;
}
function y(e, t, n) {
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
function b(e, t, n) {
	for (; t < n;) {
		let r = e[t];
		e[t] = e[n], e[n] = r, ++t, --n;
	}
}
function x(e, t) {
	let n = Array.isArray(t) ? t : [t], r = n.length;
	for (let t = 0; t < r; t++) e[e.length] = n[t];
}
function S(e, t) {
	let n = e.length;
	if (n !== t.length) return !1;
	for (let r = 0; r < n; r++) if (e[r] !== t[r]) return !1;
	return !0;
}
function ee(e, t, n) {
	let r = t || _;
	return e.every(function(t, i) {
		if (i === 0) return !0;
		let a = r(e[i - 1], t);
		return !(a > 0 || n && a === 0);
	});
}
// node_modules/ol/functions.js
function C() {
	return !0;
}
function te() {
	return !1;
}
function w() {}
function ne(e) {
	let t, n, r;
	return function() {
		let i = Array.prototype.slice.call(arguments);
		return n && this === r && S(i, n) || (r = this, n = i, t = e.apply(this, i)), t;
	};
}
function re(e) {
	function t() {
		let t;
		try {
			t = e();
		} catch (e) {
			return Promise.reject(e);
		}
		return i(t) ? t : Promise.resolve(t);
	}
	return t();
}
// node_modules/ol/events/Event.js
var ie = class {
	constructor(e) {
		this.propagationStopped, this.defaultPrevented, this.type = e, this.target = null;
	}
	preventDefault() {
		this.defaultPrevented = !0;
	}
	stopPropagation() {
		this.propagationStopped = !0;
	}
}, ae = class extends h {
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
		let i = t ? new ie(e) : e;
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
			for (delete o[n]; e--;) this.removeEventListener(n, w);
			delete a[n];
		}
		return s;
	}
	disposeInternal() {
		this.listeners_ && l(this.listeners_);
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
		r !== -1 && (this.pendingRemovals_ && e in this.pendingRemovals_ ? (n[r] = w, ++this.pendingRemovals_[e]) : (n.splice(r, 1), n.length === 0 && delete this.listeners_[e]));
	}
}, T = class extends ae {
	constructor() {
		super(), this.on = this.onInternal, this.once = this.onceInternal, this.un = this.unInternal, this.revision_ = 0;
	}
	changed() {
		++this.revision_, this.dispatchEvent(m.CHANGE);
	}
	getRevision() {
		return this.revision_;
	}
	onInternal(e, t) {
		if (Array.isArray(e)) {
			let n = e.length, r = Array(n);
			for (let i = 0; i < n; ++i) r[i] = d(this, e[i], t);
			return r;
		}
		return d(this, e, t);
	}
	onceInternal(e, t) {
		let n;
		if (Array.isArray(e)) {
			let r = e.length;
			n = Array(r);
			for (let i = 0; i < r; ++i) n[i] = f(this, e[i], t);
		} else n = f(this, e, t);
		return t.ol_key = n, n;
	}
	unInternal(e, t) {
		let n = t.ol_key;
		if (n) oe(n);
		else if (Array.isArray(e)) for (let n = 0, r = e.length; n < r; ++n) this.removeEventListener(e[n], t);
		else this.removeEventListener(e, t);
	}
};
T.prototype.on, T.prototype.once, T.prototype.un;
function oe(e) {
	if (Array.isArray(e)) for (let t = 0, n = e.length; t < n; ++t) p(e[t]);
	else p(e);
}
// node_modules/ol/Object.js
var se = class extends ie {
	constructor(e, t, n) {
		super(e), this.key = t, this.oldValue = n;
	}
}, ce = class extends T {
	constructor(t) {
		super(), this.on, this.once, this.un, e(this), this.values_ = null, t !== void 0 && this.setProperties(t);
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
		n = `change:${e}`, this.hasListener(n) && this.dispatchEvent(new se(n, e, t)), n = c.PROPERTYCHANGE, this.hasListener(n) && this.dispatchEvent(new se(n, e, t));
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
			delete this.values_[e], u(this.values_) && (this.values_ = null), t || this.notify(e, n);
		}
	}
}, E = typeof navigator < "u" && navigator.userAgent !== void 0 ? navigator.userAgent.toLowerCase() : "";
E.includes("safari") && !E.includes("chrom") && (E.includes("version/15.4") || /cpu (os|iphone os) 15_4 like mac os x/.test(E));
var le = E.includes("webkit") && !E.includes("edge"), ue = E.includes("macintosh"), de = typeof devicePixelRatio < "u" ? devicePixelRatio : 1, fe = typeof WorkerGlobalScope < "u" && typeof OffscreenCanvas < "u" && self instanceof WorkerGlobalScope, pe = typeof Image < "u" && Image.prototype.decode, me = (function() {
	let e = !1;
	try {
		let t = Object.defineProperty({}, "passive", { get: function() {
			e = !0;
		} });
		window.addEventListener("_", null, t), window.removeEventListener("_", null, t);
	} catch {}
	return e;
})(), he = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
};
// node_modules/ol/asserts.js
function ge(e, t) {
	if (!e) throw Error(t);
}
// node_modules/ol/math.js
function _e(e, t, n) {
	return Math.min(Math.max(e, t), n);
}
function ve(e, t, n, r, i, a) {
	let o = i - n, s = a - r;
	if (o !== 0 || s !== 0) {
		let c = ((e - n) * o + (t - r) * s) / (o * o + s * s);
		c > 1 ? (n = i, r = a) : c > 0 && (n += o * c, r += s * c);
	}
	return ye(e, t, n, r);
}
function ye(e, t, n, r) {
	let i = n - e, a = r - t;
	return i * i + a * a;
}
function be(e) {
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
function xe(e) {
	return e * 180 / Math.PI;
}
function D(e) {
	return e * Math.PI / 180;
}
function Se(e, t) {
	let n = e % t;
	return n * t < 0 ? n + t : n;
}
function Ce(e, t, n) {
	return e + n * (t - e);
}
function O(e, t) {
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function we(e, t) {
	return Math.floor(O(e, t));
}
function Te(e, t) {
	return Math.ceil(O(e, t));
}
function k(e, t, n) {
	if (e >= t && e < n) return e;
	let r = n - t;
	return ((e - t) % r + r) % r + t;
}
// node_modules/ol/coordinate.js
function Ee(e, t) {
	return e[0] += +t[0], e[1] += +t[1], e;
}
function De(e, t) {
	let n = !0;
	for (let r = e.length - 1; r >= 0; --r) if (e[r] != t[r]) {
		n = !1;
		break;
	}
	return n;
}
function Oe(e, t) {
	let n = Math.cos(t), r = Math.sin(t), i = e[0] * n - e[1] * r, a = e[1] * n + e[0] * r;
	return e[0] = i, e[1] = a, e;
}
function ke(e, t) {
	return e[0] *= t, e[1] *= t, e;
}
function Ae(e, n) {
	if (n.canWrapX()) {
		let r = t(n.getExtent()), i = Me(e, n, r);
		i && (e[0] -= i * r);
	}
	return e;
}
function je(e, n, r) {
	if (n.canWrapX()) {
		let i = t(n.getExtent()), a = Math.round((r - e[0]) / i);
		a !== 0 && (e[0] += a * i);
	}
	return e;
}
function Me(e, n, r) {
	let i = n.getExtent(), a = 0;
	return n.canWrapX() && (e[0] < i[0] || e[0] > i[2]) && (r ||= t(i), a = Math.floor((e[0] - i[0]) / r)), a;
}
function Ne(e, t, n) {
	let r = Math.sqrt((t[0] - e[0]) * (t[0] - e[0]) + (t[1] - e[1]) * (t[1] - e[1])), i = [(t[0] - e[0]) / r, (t[1] - e[1]) / r], a = [-i[1], i[0]], o = Math.sqrt((n[0] - e[0]) * (n[0] - e[0]) + (n[1] - e[1]) * (n[1] - e[1])), s = [(n[0] - e[0]) / o, (n[1] - e[1]) / o], c = r === 0 || o === 0 ? 0 : Math.acos(_e(s[0] * i[0] + s[1] * i[1], -1, 1));
	return c = Math.max(c, 1e-5), s[0] * a[0] + s[1] * a[1] > 0 ? c : Math.PI * 2 - c;
}
// node_modules/ol/easing.js
function Pe(e) {
	return e ** 3;
}
function Fe(e) {
	return 1 - Pe(1 - e);
}
function Ie(e) {
	return 3 * e * e - 2 * e * e * e;
}
function Le(e) {
	return e;
}
function Re(e, t, n) {
	n ||= 6371008.8;
	let r = D(e[1]), i = D(t[1]), a = (i - r) / 2, o = D(t[0] - e[0]) / 2, s = Math.sin(a) * Math.sin(a) + Math.sin(o) * Math.sin(o) * Math.cos(r) * Math.cos(i);
	return 2 * n * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
// node_modules/ol/console.js
var ze = {
	info: 1,
	warn: 2,
	error: 3,
	none: 4
}, Be = ze.info;
function Ve(...e) {
	Be > ze.warn || console.warn(...e);
}
// node_modules/ol/proj/Units.js
var A = {
	radians: 6370997 / (2 * Math.PI),
	degrees: 2 * Math.PI * 6370997 / 360,
	ft: .3048,
	m: 1,
	"us-ft": 1200 / 3937
}, j = class {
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
		return this.metersPerUnit_ || A[this.units_];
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
}, M = 6378137, N = Math.PI * M, He = [
	-N,
	-N,
	N,
	N
], Ue = [
	-180,
	-85,
	180,
	85
], P = M * Math.log(Math.tan(Math.PI / 2)), F = class extends j {
	constructor(e) {
		super({
			code: e,
			units: "m",
			extent: He,
			global: !0,
			worldExtent: Ue,
			getPointResolution: function(e, t) {
				return e / Math.cosh(t[1] / M);
			}
		});
	}
}, We = [
	new F("EPSG:3857"),
	new F("EPSG:102100"),
	new F("EPSG:102113"),
	new F("EPSG:900913"),
	new F("http://www.opengis.net/def/crs/EPSG/0/3857"),
	new F("http://www.opengis.net/gml/srs/epsg.xml#3857")
];
function Ge(e, t, n, r) {
	let i = e.length;
	n = n !== void 0 && n > 1 ? n : 2, r ??= n, t === void 0 && (t = n > 2 ? e.slice() : Array(i));
	for (let n = 0; n < i; n += r) {
		t[n] = N * e[n] / 180;
		let r = M * Math.log(Math.tan(Math.PI * (+e[n + 1] + 90) / 360));
		r > P ? r = P : r < -P && (r = -P), t[n + 1] = r;
	}
	return t;
}
function Ke(e, t, n, r) {
	let i = e.length;
	n = n !== void 0 && n > 1 ? n : 2, r ??= n, t === void 0 && (t = n > 2 ? e.slice() : Array(i));
	for (let n = 0; n < i; n += r) t[n] = 180 * e[n] / N, t[n + 1] = 360 * Math.atan(Math.exp(e[n + 1] / M)) / Math.PI - 90;
	return t;
}
// node_modules/ol/proj/epsg4326.js
var qe = 6378137, Je = [
	-180,
	-90,
	180,
	90
], Ye = Math.PI * qe / 180, I = class extends j {
	constructor(e, t) {
		super({
			code: e,
			units: "degrees",
			extent: Je,
			axisOrientation: t,
			global: !0,
			metersPerUnit: Ye,
			worldExtent: Je
		});
	}
}, Xe = [
	new I("CRS:84"),
	new I("EPSG:4326", "neu"),
	new I("urn:ogc:def:crs:OGC:1.3:CRS84"),
	new I("urn:ogc:def:crs:OGC:2:84"),
	new I("http://www.opengis.net/def/crs/OGC/1.3/CRS84"),
	new I("http://www.opengis.net/gml/srs/epsg.xml#4326", "neu"),
	new I("http://www.opengis.net/def/crs/EPSG/0/4326", "neu")
], L = {};
function Ze(e) {
	return L[e] || L[e.replace(/urn:(x-)?ogc:def:crs:EPSG:(.*:)?(\w+)$/, "EPSG:$3")] || null;
}
function Qe(e, t) {
	L[e] = t;
}
// node_modules/ol/proj/transforms.js
var R = {};
function z(e, t, n) {
	let r = e.getCode(), i = t.getCode();
	r in R || (R[r] = {}), R[r][i] = n;
}
function B(e, t) {
	return e in R && t in R[e] ? R[e][t] : null;
}
// node_modules/ol/proj/utm.js
var V = .9996, H = .00669438, $e = H * H, et = $e * H, U = H / .99330562, tt = Math.sqrt(.99330562), W = (1 - tt) / (1 + tt), nt = W * W, G = nt * W, K = G * W, rt = K * W, it = 1 - H / 4 - 3 * $e / 64 - 5 * et / 256, at = .002514607064228144, ot = 26390466021299826e-22, st = 35 * et / 3072, ct = 3 / 2 * W - 27 / 32 * G + 269 / 512 * rt, lt = 21 / 16 * nt - 55 / 32 * K, ut = 151 / 96 * G - 417 / 128 * rt, dt = 1097 / 512 * K, q = 6378137;
function ft(e, t, n) {
	let r = e - 5e5, i = (n.north ? t : t - 1e7) / V / (q * it), a = i + ct * Math.sin(2 * i) + lt * Math.sin(4 * i) + ut * Math.sin(6 * i) + dt * Math.sin(8 * i), o = Math.sin(a), s = o * o, c = Math.cos(a), l = o / c, u = l * l, d = u * u, f = 1 - H * s, p = q / Math.sqrt(1 - H * s), m = .99330562 / f, h = U * c ** 2, g = h * h, _ = r / (p * V), v = _ * _, y = v * _, b = y * _, x = b * _, S = x * _, ee = a - l / m * (v / 2 - b / 24 * (5 + 3 * u + 10 * h - 4 * g - 9 * U)) + S / 720 * (61 + 90 * u + 298 * h + 45 * d - 252 * U - 3 * g), C = (_ - y / 6 * (1 + 2 * u + h) + x / 120 * (5 - 2 * h + 28 * u - 3 * g + 8 * U + 24 * d)) / c;
	return C = k(C + D(vt(n.number)), -Math.PI, Math.PI), [xe(C), xe(ee)];
}
var pt = -80, mt = 84, ht = -180, gt = 180;
function _t(e, t, n) {
	e = k(e, ht, gt), t < pt ? t = pt : t > mt && (t = mt);
	let r = D(t), i = Math.sin(r), a = Math.cos(r), o = i / a, s = o * o, c = s * s, l = D(e), u = D(vt(n.number)), d = q / Math.sqrt(1 - H * i ** 2), f = U * a ** 2, p = a * k(l - u, -Math.PI, Math.PI), m = p * p, h = m * p, g = h * p, _ = g * p, v = _ * p, y = q * (it * r - at * Math.sin(2 * r) + ot * Math.sin(4 * r) - st * Math.sin(6 * r)), b = V * d * (p + h / 6 * (1 - s + f) + _ / 120 * (5 - 18 * s + c + 72 * f - 58 * U)) + 5e5, x = V * (y + d * o * (m / 2 + g / 24 * (5 - s + 9 * f + 4 * f ** 2) + v / 720 * (61 - 58 * s + c + 600 * f - 330 * U)));
	return n.north || (x += 1e7), [b, x];
}
function vt(e) {
	return (e - 1) * 6 - 180 + 3;
}
var yt = [
	/^EPSG:(\d+)$/,
	/^urn:ogc:def:crs:EPSG::(\d+)$/,
	/^http:\/\/www\.opengis\.net\/def\/crs\/EPSG\/0\/(\d+)$/
];
function bt(e) {
	let t = 0;
	for (let n of yt) {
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
function xt(e, t) {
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
function St(e) {
	return bt(e) ? new j({
		code: e,
		units: "m"
	}) : null;
}
function Ct(e) {
	let t = bt(e.getCode());
	return t ? {
		forward: xt(_t, t),
		inverse: xt(ft, t)
	} : null;
}
// node_modules/ol/proj.js
var wt = [Ct], Tt = [St], J = !0;
function Et(e) {
	J = !(e === void 0 || e);
}
function Y(e, t) {
	if (t !== void 0) {
		for (let n = 0, r = e.length; n < r; ++n) t[n] = e[n];
		t = t;
	} else t = e.slice();
	return t;
}
function Dt(e) {
	Qe(e.getCode(), e), z(e, e, Y);
}
function Ot(e) {
	e.forEach(Dt);
}
function X(e) {
	if (typeof e != "string") return e === void 0 ? null : e;
	let t = Ze(e);
	if (t) return t;
	for (let t of Tt) {
		let n = t(e);
		if (n) return n;
	}
	return null;
}
function kt(e, t, n, r) {
	let i = X(e);
	if (!i) return t;
	let a, o = i.getPointResolutionFunc();
	if (o) {
		if (a = o(t, n), r && r !== i.getUnits()) {
			let e = i.getMetersPerUnit();
			e && (a = a * e / A[r]);
		}
	} else {
		let e = i.getUnits();
		if (e == "degrees" && !r || r == "degrees") a = t;
		else {
			let o = Z(i, X("EPSG:4326"));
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
				o && (e = o(e, e, 2)), a = (Re(e.slice(0, 2), e.slice(2, 4)) + Re(e.slice(4, 6), e.slice(6, 8))) / 2;
			}
			let s = r ? A[r] : i.getMetersPerUnit();
			s !== void 0 && (a /= s);
		}
	}
	return a;
}
function At(e) {
	Ot(e), e.forEach(function(t) {
		e.forEach(function(e) {
			t !== e && z(t, e, Y);
		});
	});
}
function jt(e, t, n, r) {
	e.forEach(function(e) {
		t.forEach(function(t) {
			z(e, t, n), z(t, e, r);
		});
	});
}
function Mt(e, t) {
	return e ? typeof e == "string" ? X(e) : e : X(t);
}
function Nt(e) {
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
function Pt(e, t) {
	if (e === t) return !0;
	let n = e.getUnits() === t.getUnits();
	return (e.getCode() === t.getCode() || Z(e, t) === Y) && n;
}
function Z(e, t) {
	if (!e || !t) return null;
	let n = e.getCode(), r = t.getCode(), i = B(n, r);
	if (i) return i;
	let a = null, o = null;
	for (let n of wt) a ||= n(e), o ||= n(t);
	if (!a && !o) return null;
	let s = "EPSG:4326";
	if (!o && a) {
		let e = B(s, r);
		e && (i = Ft(a.inverse, e));
	} else if (!a && o) {
		let e = B(n, s);
		e && (i = Ft(e, o.forward));
	} else a && o && (i = Ft(a.inverse, o.forward));
	return i && (Dt(e), Dt(t), z(e, t, i)), i;
}
function Ft(e, t) {
	return function(n, r, i, a) {
		return r = e(n, r, i, a), t(r, r, i, a);
	};
}
function It(e, t) {
	return Z(X(e), X(t));
}
function Lt(e, t, n) {
	let r = It(t, n);
	if (!r) {
		let e = X(t)?.getCode() ?? String(t), r = X(n)?.getCode() ?? String(n);
		throw Error(`No transform available between ${e} and ${r}`);
	}
	return r(e, void 0, e.length);
}
var Rt = null;
function zt() {
	return Rt;
}
function Bt(e, t) {
	return e;
}
function Vt(e, t) {
	return J && !De(e, [0, 0]) && e[0] >= -180 && e[0] <= 180 && e[1] >= -90 && e[1] <= 90 && (J = !1, Ve("Call useGeographic() from ol/proj once to work with [longitude, latitude] coordinates.")), e;
}
function Ht(e, t) {
	return e;
}
function Ut(e, t) {
	return e;
}
function Wt(e, t) {
	return e;
}
function Gt() {
	At(We), At(Xe), jt(Xe, We, Ge, Ke);
}
Gt();
// node_modules/ol/transform.js
var Kt = [
	1,
	0,
	0,
	1,
	0,
	0
];
function qt() {
	return Kt.slice(0);
}
function Jt(e, t) {
	return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function Yt(e, t) {
	let n = t[0], r = t[1];
	return t[0] = e[0] * n + e[2] * r + e[4], t[1] = e[1] * n + e[3] * r + e[5], t;
}
function Xt(e, t, n, r, i, a, o, s) {
	let c = Math.sin(a), l = Math.cos(a);
	return e[0] = r * l, e[1] = i * c, e[2] = -r * c, e[3] = i * l, e[4] = o * r * l - s * r * c + t, e[5] = o * i * c + s * i * l + n, e;
}
function Zt(e, t) {
	let n = Qt(t);
	ge(n !== 0, "Transformation matrix cannot be inverted");
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5];
	return e[0] = o / n, e[1] = -i / n, e[2] = -a / n, e[3] = r / n, e[4] = (a * c - o * s) / n, e[5] = -(r * c - i * s) / n, e;
}
function Qt(e) {
	return e[0] * e[3] - e[1] * e[2];
}
var $t = [
	1e5,
	1e5,
	1e5,
	1e5,
	2,
	2
];
function en(e) {
	return "matrix(" + e.join(", ") + ")";
}
function tn(e) {
	return e.substring(7, e.length - 1).split(",").map(parseFloat);
}
function nn(e, t) {
	let n = tn(e), r = tn(t);
	for (let e = 0; e < 6; ++e) if (Math.round((n[e] - r[e]) * $t[e]) !== 0) return !1;
	return !0;
}
// node_modules/ol/geom/flat/contains.js
function rn(e, t, n, r, i) {
	return !s(i, function(i) {
		return !Q(e, t, n, r, i[0], i[1]);
	});
}
function Q(e, t, n, r, i, a) {
	let o = 0, s = e[n - r], c = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		c <= a ? r > a && (n - s) * (a - c) - (i - s) * (r - c) > 0 && o++ : r <= a && (n - s) * (a - c) - (i - s) * (r - c) < 0 && o--, s = n, c = r;
	}
	return o !== 0;
}
function an(e, t, n, r, i, a) {
	if (n.length === 0 || !Q(e, t, n[0], r, i, a)) return !1;
	for (let t = 1, o = n.length; t < o; ++t) if (Q(e, n[t - 1], n[t], r, i, a)) return !1;
	return !0;
}
function on(e, t, n, r, i, a) {
	if (n.length === 0) return !1;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		if (an(e, t, s, r, i, a)) return !0;
		t = s[s.length - 1];
	}
	return !1;
}
// node_modules/ol/geom/flat/segments.js
function sn(e, t, n, r, i) {
	let a;
	for (t += r; t < n; t += r) if (a = i(e.slice(t - r, t), e.slice(t, t + r)), a) return a;
	return !1;
}
// node_modules/ol/geom/flat/intersectsextent.js
function $(e, t, i, s, c, l) {
	return l ??= o(a(), e, t, i, s), n(c, l) ? l[0] >= c[0] && l[2] <= c[2] || l[1] >= c[1] && l[3] <= c[3] || sn(e, t, i, s, function(e, t) {
		return r(c, e, t);
	}) : !1;
}
function cn(e, t, n, r, i) {
	return !!($(e, t, n, r, i) || Q(e, t, n, r, i[0], i[1]) || Q(e, t, n, r, i[0], i[3]) || Q(e, t, n, r, i[2], i[1]) || Q(e, t, n, r, i[2], i[3]));
}
function ln(e, t, n, r, i) {
	if (!cn(e, t, n[0], r, i)) return !1;
	if (n.length === 1) return !0;
	for (let t = 1, a = n.length; t < a; ++t) if (rn(e, n[t - 1], n[t], r, i) && !$(e, n[t - 1], n[t], r, i)) return !1;
	return !0;
}
function un(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (ln(e, t, o, r, i)) return !0;
		t = o[o.length - 1];
	}
	return !1;
}
// node_modules/ol/dom.js
function dn(e, t, n, r) {
	let i;
	return i = n && n.length ? n.shift() : fe ? new class extends OffscreenCanvas {
		style = {};
	}(e ?? 300, t ?? 150) : document.createElement("canvas"), e && (i.width = e), t && (i.height = t), i.getContext("2d", r);
}
var fn;
function pn() {
	return fn ||= dn(1, 1), fn;
}
function mn(e) {
	let t = e.canvas;
	t.width = 1, t.height = 1, e.clearRect(0, 0, 1, 1);
}
function hn(e) {
	let t = e.offsetWidth, n = getComputedStyle(e);
	return t += parseInt(n.marginLeft, 10) + parseInt(n.marginRight, 10), t;
}
function gn(e) {
	let t = e.offsetHeight, n = getComputedStyle(e);
	return t += parseInt(n.marginTop, 10) + parseInt(n.marginBottom, 10), t;
}
function _n(e, t) {
	let n = t.parentNode;
	n && n.replaceChild(e, t);
}
function vn(e) {
	for (; e.lastChild;) e.lastChild.remove();
}
function yn(e, t) {
	let n = e.childNodes;
	for (let r = 0;; ++r) {
		let i = n[r], a = t[r];
		if (!i && !a) break;
		i !== a && (i ? a ? e.insertBefore(a, i) : (e.removeChild(i), --r) : e.appendChild(a));
	}
}
function bn() {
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
function xn(e) {
	return typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas;
}
// node_modules/ol/size.js
function Sn(e) {
	return e[0] > 0 && e[1] > 0;
}
function Cn(e, t, n) {
	return n === void 0 && (n = [0, 0]), n[0] = e[0] * t + .5 | 0, n[1] = e[1] * t + .5 | 0, n;
}
function wn(e, t) {
	return Array.isArray(e) ? e : (t === void 0 ? t = [e, e] : (t[0] = e, t[1] = e), t);
}
// node_modules/ol/Image.js
function Tn(e, t, n) {
	let r = e, i = !0, a = !1, o = !1, s = [f(r, m.LOAD, function() {
		o = !0, a || t();
	})];
	return r.src && pe ? (a = !0, r.decode().then(function() {
		i && t();
	}).catch(function(e) {
		i && (o ? t() : n());
	})) : s.push(f(r, m.ERROR, n)), function() {
		i = !1, s.forEach(p);
	};
}
function En(e, t) {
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
function Dn(e, t) {
	return t && (e.src = t), e.src && pe ? new Promise((t, n) => e.decode().then(() => t(e)).catch((r) => e.complete && e.width ? t(e) : n(r))) : En(e);
}
export { Ee as $, en as A, ne as At, Z as B, h as Bt, Yt as C, ce as Ct, tn as D, te as Dt, nn as E, ie as Et, Vt as F, S as Ft, Lt as G, u as Gt, Bt as H, d as Ht, Ut as I, x as It, Ve as J, j as K, c as Kt, X as L, ee as Lt, Nt as M, _ as Mt, Et as N, g as Nt, Zt as O, C as Ot, Pt as P, v as Pt, Le as Q, kt as R, y as Rt, on as S, fe as St, qt as T, ae as Tt, Ht as U, p as Ut, zt as V, m as Vt, Wt as W, l as Wt, Fe as X, Pe as Y, Ie as Z, cn as _, he as _t, wn as a, je as at, sn as b, me as bt, pn as c, we as ct, hn as d, be as dt, Ne as et, mn as f, ye as ft, $ as g, ge as gt, _n as h, D as ht, Cn as i, Ae as it, Mt as j, re as jt, Jt as k, w as kt, xn as l, Ce as lt, yn as m, O as mt, Tn as n, Oe as nt, dn as o, Te as ot, vn as p, ve as pt, A as q, Sn as r, ke as rt, bn as s, _e as st, Dn as t, De as tt, gn as u, Se as ut, ln as v, de as vt, Xt as w, T as wt, an as x, le as xt, un as y, ue as yt, It as z, b as zt };
