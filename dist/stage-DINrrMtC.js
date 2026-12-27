import { $ as e, At as t, Bt as n, C as r, Ct as i, D as a, Dt as o, Et as s, F as c, Ft as l, Gt as u, H as d, Ht as f, I as p, It as m, J as h, K as g, Kt as _, L as v, Mt as y, N as ee, O as b, Ot as te, Q as x, Rt as ne, St as re, T as ie, Tt as ae, U as oe, Ut as S, V as se, Vt as C, Wt as ce, X as w, Z as le, _t as ue, a as T, at as de, bt as fe, c as pe, d as me, ft as he, g as ge, gt as E, h as _e, ht as ve, it as ye, j as be, jt as xe, kt as Se, l as Ce, lt as we, m as Te, mt as Ee, nt as De, o as Oe, p as ke, pt as Ae, q as je, r as Me, rt as Ne, s as Pe, st as D, t as Fe, tt as Ie, u as Le, ut as Re, v as ze, vt as Be, w as Ve, x as He, xt as Ue, yt as We, z as Ge } from "./Image-BcYup0Pn.js";
import { C as Ke, D as qe, E as Je, F as Ye, H as Xe, I as Ze, M as Qe, N as $e, O as et, V as O, a as tt, c as nt, f as rt, h as it, i as at, m as ot, p as st, s as ct, u as lt } from "./extent-D4JpcwEn.js";
// node_modules/ol/Kinetic.js
var ut = class {
	constructor(e, t, n) {
		this.decay_ = e, this.minVelocity_ = t, this.delay_ = n, this.points_ = [], this.angle_ = 0, this.initialVelocity_ = 0;
	}
	begin() {
		this.points_.length = 0, this.angle_ = 0, this.initialVelocity_ = 0;
	}
	update(e, t) {
		this.points_.push(e, t, Date.now());
	}
	end() {
		if (this.points_.length < 6) return !1;
		let e = Date.now() - this.delay_, t = this.points_.length - 3;
		if (this.points_[t + 2] < e) return !1;
		let n = t - 3;
		for (; n > 0 && this.points_[n + 2] > e;) n -= 3;
		let r = this.points_[t + 2] - this.points_[n + 2];
		if (r < 1e3 / 60) return !1;
		let i = this.points_[t] - this.points_[n], a = this.points_[t + 1] - this.points_[n + 1];
		return this.angle_ = Math.atan2(a, i), this.initialVelocity_ = Math.sqrt(i * i + a * a) / r, this.initialVelocity_ > this.minVelocity_;
	}
	getDistance() {
		return (this.minVelocity_ - this.initialVelocity_) / this.decay_;
	}
	getAngle() {
		return this.angle_;
	}
}, k = {
	ADD: "add",
	REMOVE: "remove"
}, dt = { LENGTH: "length" }, ft = class extends s {
	constructor(e, t, n) {
		super(e), this.element = t, this.index = n;
	}
}, A = class extends i {
	constructor(e, t) {
		if (super(), this.on, this.once, this.un, t ||= {}, this.unique_ = !!t.unique, this.array_ = e ?? [], this.unique_) for (let e = 1, t = this.array_.length; e < t; ++e) this.assertUnique_(this.array_[e], e);
		this.updateLength_();
	}
	clear() {
		for (; this.getLength() > 0;) this.pop();
	}
	extend(e) {
		for (let t = 0, n = e.length; t < n; ++t) this.push(e[t]);
		return this;
	}
	forEach(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) e(t[n], n, t);
	}
	getArray() {
		return this.array_;
	}
	item(e) {
		return this.array_[e];
	}
	getLength() {
		return this.get(dt.LENGTH);
	}
	insertAt(e, t) {
		if (e < 0 || e > this.getLength()) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t), this.array_.splice(e, 0, t), this.updateLength_(), this.dispatchEvent(new ft(k.ADD, t, e));
	}
	pop() {
		return this.removeAt(this.getLength() - 1);
	}
	push(e) {
		let t = this.getLength();
		return this.insertAt(t, e), this.getLength();
	}
	remove(e) {
		let t = this.array_;
		for (let n = 0, r = t.length; n < r; ++n) if (t[n] === e) return this.removeAt(n);
	}
	removeAt(e) {
		if (e < 0 || e >= this.getLength()) return;
		let t = this.array_[e];
		return this.array_.splice(e, 1), this.updateLength_(), this.dispatchEvent(new ft(k.REMOVE, t, e)), t;
	}
	setAt(e, t) {
		if (e >= this.getLength()) {
			this.insertAt(e, t);
			return;
		}
		if (e < 0) throw Error("Index out of bounds: " + e);
		this.unique_ && this.assertUnique_(t, e);
		let n = this.array_[e];
		this.array_[e] = t, this.dispatchEvent(new ft(k.REMOVE, n, e)), this.dispatchEvent(new ft(k.ADD, t, e));
	}
	updateLength_() {
		this.set(dt.LENGTH, this.array_.length);
	}
	assertUnique_(e, t) {
		let n = this.array_;
		for (let r = 0, i = n.length; r < i; ++r) if (n[r] === e && r !== t) throw Error("Duplicate item added to a unique collection");
	}
}, pt = class extends s {
	constructor(e, t, n) {
		super(e), this.map = t, this.frameState = n === void 0 ? null : n;
	}
}, mt = class extends pt {
	constructor(e, t, n, r, i, a) {
		super(e, t, i), this.originalEvent = n, this.pixel_ = null, this.coordinate_ = null, this.dragging = r !== void 0 && r, this.activePointers = a, this.ctrlKey = !1;
	}
	get pixel() {
		return this.pixel_ ||= this.map.getEventPixel(this.originalEvent), this.pixel_;
	}
	set pixel(e) {
		this.pixel_ = e;
	}
	get coordinate() {
		return this.coordinate_ ||= this.map.getCoordinateFromPixel(this.pixel), this.coordinate_;
	}
	set coordinate(e) {
		this.coordinate_ = e;
	}
	preventDefault() {
		super.preventDefault(), "preventDefault" in this.originalEvent && this.originalEvent.preventDefault();
	}
	stopPropagation() {
		super.stopPropagation(), "stopPropagation" in this.originalEvent && this.originalEvent.stopPropagation();
	}
}, j = {
	SINGLECLICK: "singleclick",
	CLICK: C.CLICK,
	DBLCLICK: C.DBLCLICK,
	POINTERDRAG: "pointerdrag",
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, ht = {
	POINTERMOVE: "pointermove",
	POINTERDOWN: "pointerdown",
	POINTERUP: "pointerup",
	POINTEROVER: "pointerover",
	POINTEROUT: "pointerout",
	POINTERENTER: "pointerenter",
	POINTERLEAVE: "pointerleave",
	POINTERCANCEL: "pointercancel"
}, gt = class extends ae {
	constructor(e, t) {
		super(e), this.map_ = e, this.clickTimeoutId_, this.emulateClicks_ = !1, this.dragging_ = !1, this.dragListenerKeys_ = [], this.moveTolerance_ = t === void 0 ? 1 : t, this.down_ = null;
		let n = this.map_.getViewport();
		if (!n) throw Error("Map viewport is required");
		this.activePointers_ = [], this.trackedTouches_ = {}, this.element_ = n, this.pointerdownListenerKey_ = f(n, ht.POINTERDOWN, this.handlePointerDown_, this), this.originalPointerMoveEvent_, this.relayedListenerKey_ = f(n, ht.POINTERMOVE, this.relayMoveEvent_, this), this.boundHandleTouchMove_ = this.handleTouchMove_.bind(this), this.element_.addEventListener(C.TOUCHMOVE, this.boundHandleTouchMove_, fe ? { passive: !1 } : !1);
	}
	emulateClick_(e) {
		let t = new mt(j.CLICK, this.map_, e);
		this.dispatchEvent(t), this.clickTimeoutId_ === void 0 ? this.clickTimeoutId_ = setTimeout(() => {
			this.clickTimeoutId_ = void 0;
			let t = new mt(j.SINGLECLICK, this.map_, e);
			this.dispatchEvent(t);
		}, 250) : (clearTimeout(this.clickTimeoutId_), this.clickTimeoutId_ = void 0, t = new mt(j.DBLCLICK, this.map_, e), this.dispatchEvent(t));
	}
	updateActivePointers_(e) {
		let t = e, n = t.pointerId;
		if (t.type == j.POINTERUP || t.type == j.POINTERCANCEL) {
			delete this.trackedTouches_[n];
			for (let e in this.trackedTouches_) if (this.trackedTouches_[e].target !== t.target) {
				delete this.trackedTouches_[e];
				break;
			}
		} else (t.type == j.POINTERDOWN || t.type == j.POINTERMOVE) && (this.trackedTouches_[n] = t);
		this.activePointers_ = Object.values(this.trackedTouches_);
	}
	handlePointerUp_(e) {
		this.updateActivePointers_(e);
		let t = new mt(j.POINTERUP, this.map_, e, void 0, void 0, this.activePointers_);
		this.dispatchEvent(t), this.emulateClicks_ && !t.defaultPrevented && !this.dragging_ && this.isMouseActionButton_(e) && this.down_ && this.emulateClick_(this.down_), this.activePointers_.length === 0 && (this.dragListenerKeys_.forEach(S), this.dragListenerKeys_.length = 0, this.dragging_ = !1, this.down_ = null);
	}
	isMouseActionButton_(e) {
		return e.button === 0;
	}
	handlePointerDown_(e) {
		this.emulateClicks_ = this.activePointers_.length === 0, this.updateActivePointers_(e);
		let t = new mt(j.POINTERDOWN, this.map_, e, void 0, void 0, this.activePointers_);
		if (this.dispatchEvent(t), this.down_ = new PointerEvent(e.type, e), Object.defineProperty(this.down_, "target", {
			writable: !1,
			value: e.target
		}), this.dragListenerKeys_.length === 0) {
			let e = this.map_.getOwnerDocument(), t = this.element_;
			if (!t) return;
			if (this.dragListenerKeys_.push(f(e, j.POINTERMOVE, this.handlePointerMove_, this), f(e, j.POINTERUP, this.handlePointerUp_, this), f(t, j.POINTERCANCEL, this.handlePointerUp_, this)), t.getRootNode && t.getRootNode() !== e) {
				let e = t.getRootNode();
				this.dragListenerKeys_.push(f(e, j.POINTERUP, this.handlePointerUp_, this));
			}
		}
	}
	handlePointerMove_(e) {
		if (this.isMoving_(e)) {
			this.updateActivePointers_(e), this.dragging_ = !0;
			let t = new mt(j.POINTERDRAG, this.map_, e, this.dragging_, void 0, this.activePointers_);
			this.dispatchEvent(t);
		}
	}
	relayMoveEvent_(e) {
		this.originalPointerMoveEvent_ = e;
		let t = !!(this.down_ && this.isMoving_(e));
		this.dispatchEvent(new mt(j.POINTERMOVE, this.map_, e, t));
	}
	handleTouchMove_(e) {
		let t = this.originalPointerMoveEvent_;
		t && !t.defaultPrevented || typeof e.cancelable == "boolean" && e.cancelable !== !0 || e.preventDefault();
	}
	isMoving_(e) {
		let t = this.down_;
		return this.dragging_ || t !== null && (Math.abs(e.clientX - t.clientX) > this.moveTolerance_ || Math.abs(e.clientY - t.clientY) > this.moveTolerance_);
	}
	disposeInternal() {
		let e = this.element_;
		this.relayedListenerKey_ &&= (S(this.relayedListenerKey_), void 0), e && e.removeEventListener(C.TOUCHMOVE, this.boundHandleTouchMove_), this.pointerdownListenerKey_ &&= (S(this.pointerdownListenerKey_), void 0), this.dragListenerKeys_.forEach(S), this.dragListenerKeys_.length = 0, this.element_ = void 0, super.disposeInternal();
	}
}, _t = {
	POSTRENDER: "postrender",
	MOVESTART: "movestart",
	MOVEEND: "moveend",
	LOADSTART: "loadstart",
	LOADEND: "loadend"
}, M = {
	LAYERGROUP: "layergroup",
	SIZE: "size",
	TARGET: "target",
	VIEW: "view"
}, vt = Infinity, yt = class {
	constructor(e, t) {
		this.priorityFunction_ = e, this.keyFunction_ = t, this.elements_ = [], this.priorities_ = [], this.queuedElements_ = {};
	}
	clear() {
		this.elements_.length = 0, this.priorities_.length = 0, ce(this.queuedElements_);
	}
	dequeue() {
		let e = this.elements_, t = this.priorities_, n = e[0];
		e.length == 1 ? (e.length = 0, t.length = 0) : (e[0] = e.pop(), t[0] = t.pop(), this.siftUp_(0));
		let r = this.keyFunction_(n);
		return delete this.queuedElements_[r], n;
	}
	enqueue(e) {
		E(!(this.keyFunction_(e) in this.queuedElements_), "Tried to enqueue an `element` that was already added to the queue");
		let t = this.priorityFunction_(e);
		return t != Infinity && (this.elements_.push(e), this.priorities_.push(t), this.queuedElements_[this.keyFunction_(e)] = !0, this.siftDown_(0, this.elements_.length - 1), !0);
	}
	getCount() {
		return this.elements_.length;
	}
	getLeftChildIndex_(e) {
		return e * 2 + 1;
	}
	getRightChildIndex_(e) {
		return e * 2 + 2;
	}
	getParentIndex_(e) {
		return e - 1 >> 1;
	}
	heapify_() {
		let e;
		for (e = (this.elements_.length >> 1) - 1; e >= 0; e--) this.siftUp_(e);
	}
	isEmpty() {
		return this.elements_.length === 0;
	}
	isKeyQueued(e) {
		return e in this.queuedElements_;
	}
	isQueued(e) {
		return this.isKeyQueued(this.keyFunction_(e));
	}
	siftUp_(e) {
		let t = this.elements_, n = this.priorities_, r = t.length, i = t[e], a = n[e], o = e;
		for (; e < r >> 1;) {
			let i = this.getLeftChildIndex_(e), a = this.getRightChildIndex_(e), o = a < r && n[a] < n[i] ? a : i;
			t[e] = t[o], n[e] = n[o], e = o;
		}
		t[e] = i, n[e] = a, this.siftDown_(o, e);
	}
	siftDown_(e, t) {
		let n = this.elements_, r = this.priorities_, i = n[t], a = r[t];
		for (; t > e;) {
			let e = this.getParentIndex_(t);
			if (r[e] > a) n[t] = n[e], r[t] = r[e], t = e;
			else break;
		}
		n[t] = i, r[t] = a;
	}
	reprioritize() {
		let e = this.priorityFunction_, t = this.elements_, n = this.priorities_, r = 0, i = t.length, a, o, s;
		for (o = 0; o < i; ++o) a = t[o], s = e(a), s == Infinity ? delete this.queuedElements_[this.keyFunction_(a)] : (n[r] = s, t[r++] = a);
		t.length = r, n.length = r, this.heapify_();
	}
}, bt = class extends yt {
	constructor(e, t) {
		super((t) => e.apply(null, t), (e) => e[0].getKey()), this.boundHandleTileChange_ = this.handleTileChange.bind(this), this.tileChangeCallback_ = t, this.tilesLoading_ = 0, this.tilesLoadingKeys_ = {};
	}
	enqueue(e) {
		let t = super.enqueue(e);
		return t && e[0].addEventListener(C.CHANGE, this.boundHandleTileChange_), t;
	}
	getTilesLoading() {
		return this.tilesLoading_;
	}
	handleTileChange(e) {
		let t = e.target, n = t.getState();
		if (n === ue.LOADED || n === ue.ERROR || n === ue.EMPTY) {
			n !== ue.ERROR && t.removeEventListener(C.CHANGE, this.boundHandleTileChange_);
			let e = t.getKey();
			e in this.tilesLoadingKeys_ && (delete this.tilesLoadingKeys_[e], --this.tilesLoading_), this.tileChangeCallback_();
		}
	}
	loadMoreTiles(e, t) {
		let n = 0;
		for (; this.tilesLoading_ < e && n < t && this.getCount() > 0;) {
			let e = this.dequeue()[0], t = e.getKey();
			e.getState() === ue.IDLE && !(t in this.tilesLoadingKeys_) && (this.tilesLoadingKeys_[t] = !0, ++this.tilesLoading_, ++n, e.load());
		}
	}
};
function xt(e, t, n, r, i) {
	if (!e || !(n in e.wantedTiles) || !e.wantedTiles[n][t.getKey()]) return vt;
	let a = e.viewState.center, o = r[0] - a[0], s = r[1] - a[1];
	return 65536 * Math.log(i) + Math.sqrt(o * o + s * s) / i;
}
// node_modules/ol/ViewHint.js
var N = {
	ANIMATING: 0,
	INTERACTING: 1
}, P = {
	CENTER: "center",
	RESOLUTION: "resolution",
	ROTATION: "rotation"
};
// node_modules/ol/centerconstraint.js
function St(e, t, n) {
	return (function(r, i, a, o, s) {
		if (!r) return;
		if (!i && !t) return r;
		let c = t ? 0 : a[0] * (i ?? 0), l = t ? 0 : a[1] * (i ?? 0), u = s ? s[0] : 0, d = s ? s[1] : 0, f = e[0] + c / 2 + u, p = e[2] - c / 2 + u, m = e[1] + l / 2 + d, h = e[3] - l / 2 + d;
		f > p && (f = (p + f) / 2, p = f), m > h && (m = (h + m) / 2, h = m);
		let g = D(r[0], f, p), _ = D(r[1], m, h);
		if (o && n && i) {
			let e = 30 * i;
			g += -e * Math.log(1 + Math.max(0, f - r[0]) / e) + e * Math.log(1 + Math.max(0, r[0] - p) / e), _ += -e * Math.log(1 + Math.max(0, m - r[1]) / e) + e * Math.log(1 + Math.max(0, r[1] - h) / e);
		}
		return [g, _];
	});
}
function Ct(e) {
	return e;
}
// node_modules/ol/geom/flat/transform.js
function wt(e, t, n, r, i, a, o) {
	a ||= [], o ||= 2;
	let s = 0;
	for (let c = t; c < n; c += r) {
		let t = e[c], n = e[c + 1];
		a[s++] = i[0] * t + i[2] * n + i[4], a[s++] = i[1] * t + i[3] * n + i[5];
		for (let t = 2; t < o; t++) a[s++] = e[c + t];
	}
	return a && a.length != s && (a.length = s), a;
}
function Tt(e, t, n, r, i, a, o) {
	o ||= [];
	let s = Math.cos(i), c = Math.sin(i), l = a[0], u = a[1], d = 0;
	for (let i = t; i < n; i += r) {
		let t = e[i] - l, n = e[i + 1] - u;
		o[d++] = l + t * s - n * c, o[d++] = u + t * c + n * s;
		for (let t = i + 2; t < i + r; ++t) o[d++] = e[t];
	}
	return o && o.length != d && (o.length = d), o;
}
function Et(e, t, n, r, i, a, o, s) {
	s ||= [];
	let c = o[0], l = o[1], u = 0;
	for (let o = t; o < n; o += r) {
		let t = e[o] - c, n = e[o + 1] - l;
		s[u++] = c + i * t, s[u++] = l + a * n;
		for (let t = o + 2; t < o + r; ++t) s[u++] = e[t];
	}
	return s && s.length != u && (s.length = u), s;
}
function Dt(e, t, n, r, i, a, o) {
	o ||= [];
	let s = 0;
	for (let c = t; c < n; c += r) {
		o[s++] = e[c] + i, o[s++] = e[c + 1] + a;
		for (let t = c + 2; t < c + r; ++t) o[s++] = e[t];
	}
	return o && o.length != s && (o.length = s), o;
}
// node_modules/ol/geom/Geometry.js
var Ot = ie(), kt = [NaN, NaN], At = class extends i {
	constructor() {
		super(), this.extent_ = lt(), this.extentRevision_ = -1, this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = 0, this.simplifyTransformedInternal = t((e, t, n) => {
			if (!n) return this.getSimplifiedGeometry(t);
			let r = this.clone();
			return r.applyTransform(n), r.getSimplifiedGeometry(t);
		});
	}
	simplifyTransformed(e, t) {
		return this.simplifyTransformedInternal(this.getRevision(), e, t);
	}
	clone() {
		return O();
	}
	closestPointXY(e, t, n, r) {
		return O();
	}
	containsXY(e, t) {
		return this.closestPointXY(e, t, kt, Number.MIN_VALUE) === 0;
	}
	getClosestPoint(e, t) {
		return t ||= [NaN, NaN], this.closestPointXY(e[0], e[1], t, Infinity), t;
	}
	intersectsCoordinate(e) {
		return this.containsXY(e[0], e[1]);
	}
	computeExtent(e) {
		return O();
	}
	getExtent(e) {
		if (this.extentRevision_ != this.getRevision()) {
			let e = this.computeExtent(this.extent_);
			(isNaN(e[0]) || isNaN(e[1])) && rt(e), this.extentRevision_ = this.getRevision();
		}
		return Ze(this.extent_, e);
	}
	rotate(e, t) {
		O();
	}
	scale(e, t, n) {
		O();
	}
	simplify(e) {
		return this.getSimplifiedGeometry(e * e);
	}
	getSimplifiedGeometry(e) {
		return O();
	}
	getType() {
		return O();
	}
	applyTransform(e) {
		O();
	}
	intersectsExtent(e) {
		return O();
	}
	translate(e, t) {
		O();
	}
	transform(e, t) {
		let n = v(e);
		if (!n) return this;
		let r = n.getUnits() == "tile-pixels" ? function(e, r, i) {
			let a = n.getExtent(), o = n.getWorldExtent(), s = qe(o) / qe(a);
			Ve(Ot, o[0], o[3], s, -s, 0, 0, 0);
			let c = wt(e, 0, e.length, i, Ot, r), l = Ge(n, t);
			return l ? l(c, c, i) : c;
		} : Ge(n, t);
		return r && this.applyTransform(r), this;
	}
}, jt = class extends At {
	constructor() {
		super(), this.layout = "XY", this.stride = 2, this.flatCoordinates;
	}
	computeExtent(e) {
		return ot(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	getCoordinates() {
		return O();
	}
	getFirstCoordinate() {
		return this.flatCoordinates.slice(0, this.stride);
	}
	getFlatCoordinates() {
		return this.flatCoordinates;
	}
	getLastCoordinate() {
		return this.flatCoordinates.slice(this.flatCoordinates.length - this.stride);
	}
	getLayout() {
		return this.layout;
	}
	getSimplifiedGeometry(e) {
		if (this.simplifiedGeometryRevision !== this.getRevision() && (this.simplifiedGeometryMaxMinSquaredTolerance = 0, this.simplifiedGeometryRevision = this.getRevision()), e < 0 || this.simplifiedGeometryMaxMinSquaredTolerance !== 0 && e <= this.simplifiedGeometryMaxMinSquaredTolerance) return this;
		let t = this.getSimplifiedGeometryInternal(e);
		return t.getFlatCoordinates().length < this.flatCoordinates.length ? t : (this.simplifiedGeometryMaxMinSquaredTolerance = e, this);
	}
	getSimplifiedGeometryInternal(e) {
		return this;
	}
	getStride() {
		return this.stride;
	}
	setFlatCoordinates(e, t) {
		this.stride = Nt(e), this.layout = e, this.flatCoordinates = t;
	}
	setCoordinates(e, t) {
		O();
	}
	setLayout(e, t, n) {
		let r;
		if (e) r = Nt(e);
		else {
			for (let e = 0; e < n; ++e) {
				if (t.length === 0) {
					this.layout = "XY", this.stride = 2;
					return;
				}
				t = t[0];
			}
			r = t.length, e = Mt(r);
		}
		this.layout = e, this.stride = r;
	}
	applyTransform(e) {
		this.flatCoordinates && (e(this.flatCoordinates, this.flatCoordinates, this.layout.startsWith("XYZ") ? 3 : 2, this.stride), this.changed());
	}
	rotate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Tt(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
	scale(e, t, n) {
		t === void 0 && (t = e), n ||= Ke(this.getExtent());
		let r = this.getFlatCoordinates();
		if (r) {
			let i = this.getStride();
			Et(r, 0, r.length, i, e, t, n, r), this.changed();
		}
	}
	translate(e, t) {
		let n = this.getFlatCoordinates();
		if (n) {
			let r = this.getStride();
			Dt(n, 0, n.length, r, e, t, n), this.changed();
		}
	}
};
function Mt(e) {
	let t;
	return e == 2 ? t = "XY" : e == 3 ? t = "XYZ" : e == 4 && (t = "XYZM"), t;
}
function Nt(e) {
	let t;
	return e == "XY" ? t = 2 : e == "XYZ" || e == "XYM" ? t = 3 : e == "XYZM" && (t = 4), t;
}
function Pt(e, t, n) {
	let r = e.getFlatCoordinates();
	if (!r) return null;
	let i = e.getStride();
	return wt(r, 0, r.length, i, t, n);
}
// node_modules/ol/geom/flat/area.js
function Ft(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1], s = 0, c = 0;
	for (; t < n; t += r) {
		let n = e[t] - a, r = e[t + 1] - o;
		i += c * n - s * r, s = n, c = r;
	}
	return i / 2;
}
function It(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += Ft(e, t, o, r), t = o;
	}
	return i;
}
function Lt(e, t, n, r) {
	let i = 0;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i += It(e, t, o, r), t = o[o.length - 1];
	}
	return i;
}
// node_modules/ol/geom/flat/closest.js
function Rt(e, t, n, r, i, a, o) {
	let s = e[t], c = e[t + 1], l = e[n] - s, u = e[n + 1] - c, d;
	if (l === 0 && u === 0) d = t;
	else {
		let f = ((i - s) * l + (a - c) * u) / (l * l + u * u);
		if (f > 1) d = n;
		else if (f > 0) {
			for (let i = 0; i < r; ++i) o[i] = we(e[t + i], e[n + i], f);
			o.length = r;
			return;
		} else d = t;
	}
	for (let t = 0; t < r; ++t) o[t] = e[d + t];
	o.length = r;
}
function zt(e, t, n, r, i) {
	let a = e[t], o = e[t + 1];
	for (t += r; t < n; t += r) {
		let n = e[t], r = e[t + 1], s = he(a, o, n, r);
		s > i && (i = s), a = n, o = r;
	}
	return i;
}
function Bt(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = zt(e, t, o, r, i), t = o;
	}
	return i;
}
function Vt(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		i = Bt(e, t, o, r, i), t = o[o.length - 1];
	}
	return i;
}
function Ht(e, t, n, r, i, a, o, s, c, l, u) {
	if (t == n) return l;
	let d, f;
	if (i === 0) {
		if (f = he(o, s, e[t], e[t + 1]), f < l) {
			for (d = 0; d < r; ++d) c[d] = e[t + d];
			return c.length = r, f;
		}
		return l;
	}
	u ||= [NaN, NaN];
	let p = t + r;
	for (; p < n;) if (Rt(e, p - r, p, r, o, s, u), f = he(o, s, u[0], u[1]), f < l) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r, p += r;
	} else p += r * Math.max((Math.sqrt(f) - Math.sqrt(l)) / i | 0, 1);
	if (a && (Rt(e, n - r, t, r, o, s, u), f = he(o, s, u[0], u[1]), f < l)) {
		for (l = f, d = 0; d < r; ++d) c[d] = u[d];
		c.length = r;
	}
	return l;
}
function Ut(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ht(e, t, f, r, i, a, o, s, c, l, u), t = f;
	}
	return l;
}
function Wt(e, t, n, r, i, a, o, s, c, l, u) {
	u ||= [NaN, NaN];
	for (let d = 0, f = n.length; d < f; ++d) {
		let f = n[d];
		l = Ut(e, t, f, r, i, a, o, s, c, l, u), t = f[f.length - 1];
	}
	return l;
}
// node_modules/ol/geom/flat/deflate.js
function Gt(e, t, n, r) {
	for (let i = 0; i < r; ++i) e[t++] = n[i];
	return t;
}
function Kt(e, t, n, r) {
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (let n = 0; n < r; ++n) e[t++] = a[n];
	}
	return t;
}
function qt(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = Kt(e, t, n[o], r);
		i[a++] = s, t = s;
	}
	return i.length = a, i;
}
function Jt(e, t, n, r, i) {
	i ||= [];
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = qt(e, t, n[o], r, i[a]);
		s.length === 0 && (s[0] = t), i[a++] = s, t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/inflate.js
function Yt(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = t; o < n; o += r) i[a++] = e.slice(o, o + r);
	return i.length = a, i;
}
function Xt(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = Yt(e, t, s, r, i[a]), t = s;
	}
	return i.length = a, i;
}
function Zt(e, t, n, r, i) {
	i = i === void 0 ? [] : i;
	let a = 0;
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		i[a++] = s.length === 1 && s[0] === t ? [] : Xt(e, t, s, r, i[a]), t = s[s.length - 1];
	}
	return i.length = a, i;
}
// node_modules/ol/geom/flat/simplify.js
function Qt(e, t, n, r, i, a, o) {
	let s = (n - t) / r;
	if (s < 3) {
		for (; t < n; t += r) a[o++] = e[t], a[o++] = e[t + 1];
		return o;
	}
	let c = Array(s);
	c[0] = 1, c[s - 1] = 1;
	let l = [t, n - r], u = 0;
	for (; l.length > 0;) {
		let n = l.pop(), a = l.pop(), o = 0, s = e[a], d = e[a + 1], f = e[n], p = e[n + 1];
		for (let t = a + r; t < n; t += r) {
			let n = e[t], r = e[t + 1], i = Ae(n, r, s, d, f, p);
			i > o && (u = t, o = i);
		}
		o > i && (c[(u - t) / r] = 1, a + r < u && l.push(a, u), u + r < n && l.push(u, n));
	}
	for (let n = 0; n < s; ++n) c[n] && (a[o++] = e[t + n * r], a[o++] = e[t + n * r + 1]);
	return o;
}
function $t(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = Qt(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function en(e, t) {
	return t * Math.round(e / t);
}
function tn(e, t, n, r, i, a, o) {
	if (t == n) return o;
	let s = en(e[t], i), c = en(e[t + 1], i);
	t += r, a[o++] = s, a[o++] = c;
	let l, u;
	do
		if (l = en(e[t], i), u = en(e[t + 1], i), t += r, t == n) return a[o++] = l, a[o++] = u, o;
	while (l == s && u == c);
	for (; t < n;) {
		let n = en(e[t], i), d = en(e[t + 1], i);
		if (t += r, n == l && d == u) continue;
		let f = l - s, p = u - c, m = n - s, h = d - c;
		f * h == p * m && (f < 0 && m < f || f == m || f > 0 && m > f) && (p < 0 && h < p || p == h || p > 0 && h > p) ? (l = n, u = d) : (a[o++] = l, a[o++] = u, s = l, c = u, l = n, u = d);
	}
	return a[o++] = l, a[o++] = u, o;
}
function nn(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c];
		o = tn(e, t, l, r, i, a, o), s.push(o), t = l;
	}
	return o;
}
function rn(e, t, n, r, i, a, o, s) {
	for (let c = 0, l = n.length; c < l; ++c) {
		let l = n[c], u = [];
		o = nn(e, t, l, r, i, a, o, u), s.push(u), t = l[l.length - 1];
	}
	return o;
}
// node_modules/ol/geom/LinearRing.js
var an = class e extends jt {
	constructor(e, t) {
		super(), this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, t !== void 0 && !Array.isArray(e[0]) ? this.setFlatCoordinates(t, e) : this.setCoordinates(e, t);
	}
	clone() {
		return new e(this.flatCoordinates.slice(), this.layout);
	}
	closestPointXY(e, t, n, r) {
		return r < tt(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(zt(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ht(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	getArea() {
		return Ft(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getCoordinates() {
		return Yt(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride);
	}
	getSimplifiedGeometryInternal(t) {
		let n = [];
		return n.length = Qt(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, t, n, 0), new e(n, "XY");
	}
	getType() {
		return "LinearRing";
	}
	intersectsExtent(e) {
		return ge(this.flatCoordinates, 0, this.flatCoordinates.length, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 1), this.flatCoordinates ||= [], this.flatCoordinates.length = Kt(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
}, on = class e extends jt {
	constructor(e, t) {
		super(), this.setCoordinates(e, t);
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout);
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		let i = this.flatCoordinates, a = he(e, t, i[0], i[1]);
		if (a < r) {
			let e = this.stride;
			for (let t = 0; t < e; ++t) n[t] = i[t];
			return n.length = e, a;
		}
		return r;
	}
	getCoordinates() {
		return this.flatCoordinates.slice();
	}
	computeExtent(e) {
		return st(this.flatCoordinates, e);
	}
	getType() {
		return "Point";
	}
	intersectsExtent(e) {
		return nt(e, this.flatCoordinates[0], this.flatCoordinates[1]);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 0), this.flatCoordinates ||= [], this.flatCoordinates.length = Gt(this.flatCoordinates, 0, e, this.stride), this.changed();
	}
};
// node_modules/ol/geom/flat/interiorpoint.js
function sn(e, t, n, r, i, a, o) {
	let s, c, l, u, d, f, p, m = i[a + 1], h = [];
	for (let i = 0, a = n.length; i < a; ++i) {
		let a = n[i];
		for (u = e[a - r], f = e[a - r + 1], s = t; s < a; s += r) d = e[s], p = e[s + 1], (m <= f && p <= m || f <= m && m <= p) && (l = (m - f) / (p - f) * (d - u) + u, h.push(l)), u = d, f = p;
	}
	let g = NaN, _ = -Infinity;
	for (h.sort(y), u = h[0], s = 1, c = h.length; s < c; ++s) {
		d = h[s];
		let i = Math.abs(d - u);
		i > _ && (l = (u + d) / 2, He(e, t, n, r, l, m) && (g = l, _ = i)), u = d;
	}
	return isNaN(g) && (g = i[a]), o ? (o.push(g, m, _), o) : [
		g,
		m,
		_
	];
}
function cn(e, t, n, r, i) {
	let a = [];
	for (let o = 0, s = n.length; o < s; ++o) {
		let s = n[o];
		a = sn(e, t, s, r, i, 2 * o, a), t = s[s.length - 1];
	}
	return a;
}
// node_modules/ol/geom/flat/reverse.js
function ln(e, t, n, r) {
	for (; t < n - r;) {
		for (let i = 0; i < r; ++i) {
			let a = e[t + i];
			e[t + i] = e[n - r + i], e[n - r + i] = a;
		}
		t += r, n -= r;
	}
}
// node_modules/ol/geom/flat/orient.js
function un(e, t, n, r) {
	let i = 0, a = e[n - r], o = e[n - r + 1];
	for (; t < n; t += r) {
		let n = e[t], r = e[t + 1];
		i += (n - a) * (r + o), a = n, o = r;
	}
	return i === 0 ? void 0 : i > 0;
}
function dn(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = un(e, t, o, r);
		if (a === 0) {
			if (i && s || !i && !s) return !1;
		} else if (i && !s || !i && s) return !1;
		t = o;
	}
	return !0;
}
function fn(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a];
		if (!dn(e, t, o, r, i)) return !1;
		o.length && (t = o[o.length - 1]);
	}
	return !0;
}
function pn(e, t, n, r, i) {
	i = i !== void 0 && i;
	for (let a = 0, o = n.length; a < o; ++a) {
		let o = n[a], s = un(e, t, o, r);
		(a === 0 ? i && s || !i && !s : i && !s || !i && s) && ln(e, t, o, r), t = o;
	}
	return t;
}
function mn(e, t, n, r, i) {
	for (let a = 0, o = n.length; a < o; ++a) t = pn(e, t, n[a], r, i);
	return t;
}
function hn(e, t) {
	let n = [], r = 0, i = 0, a;
	for (let o = 0, s = t.length; o < s; ++o) {
		let s = t[o], c = un(e, r, s, 2);
		if (a === void 0 && (a = c), c === a) n.push(t.slice(i, o + 1));
		else {
			if (n.length === 0) continue;
			n[n.length - 1].push(t[i]);
		}
		i = o + 1, r = s;
	}
	return n;
}
// node_modules/ol/geom/Polygon.js
var gn = class e extends jt {
	constructor(e, t, n) {
		super(), this.ends_ = [], this.flatInteriorPointRevision_ = -1, this.flatInteriorPoint_ = null, this.maxDelta_ = -1, this.maxDeltaRevision_ = -1, this.orientedRevision_ = -1, this.orientedFlatCoordinates_ = null, t !== void 0 && n ? (this.setFlatCoordinates(t, e), this.ends_ = n) : this.setCoordinates(e, t);
	}
	appendLinearRing(e) {
		this.flatCoordinates ? m(this.flatCoordinates, e.getFlatCoordinates()) : this.flatCoordinates = e.getFlatCoordinates().slice(), this.ends_.push(this.flatCoordinates.length), this.changed();
	}
	clone() {
		let t = new e(this.flatCoordinates.slice(), this.layout, this.ends_.slice());
		return t.applyProperties(this), t;
	}
	closestPointXY(e, t, n, r) {
		return r < tt(this.getExtent(), e, t) ? r : (this.maxDeltaRevision_ != this.getRevision() && (this.maxDelta_ = Math.sqrt(Bt(this.flatCoordinates, 0, this.ends_, this.stride, 0)), this.maxDeltaRevision_ = this.getRevision()), Ut(this.flatCoordinates, 0, this.ends_, this.stride, this.maxDelta_, !0, e, t, n, r));
	}
	containsXY(e, t) {
		return He(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, t);
	}
	getArea() {
		return It(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride);
	}
	getCoordinates(e) {
		let t;
		return e === void 0 ? t = this.flatCoordinates : (t = this.getOrientedFlatCoordinates().slice(), pn(t, 0, this.ends_, this.stride, e)), Xt(t, 0, this.ends_, this.stride);
	}
	getEnds() {
		return this.ends_;
	}
	getFlatInteriorPoint() {
		if (this.flatInteriorPointRevision_ != this.getRevision()) {
			let e = Ke(this.getExtent());
			this.flatInteriorPoint_ = sn(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e, 0), this.flatInteriorPointRevision_ = this.getRevision();
		}
		return this.flatInteriorPoint_;
	}
	getInteriorPoint() {
		return new on(this.getFlatInteriorPoint(), "XYM");
	}
	getLinearRingCount() {
		return this.ends_.length;
	}
	getLinearRing(e) {
		return e < 0 || this.ends_.length <= e ? null : new an(this.flatCoordinates.slice(e === 0 ? 0 : this.ends_[e - 1], this.ends_[e]), this.layout);
	}
	getLinearRings() {
		let e = this.layout, t = this.flatCoordinates, n = this.ends_, r = [], i = 0;
		for (let a = 0, o = n.length; a < o; ++a) {
			let o = n[a], s = new an(t.slice(i, o), e);
			r.push(s), i = o;
		}
		return r;
	}
	getOrientedFlatCoordinates() {
		if (this.orientedRevision_ != this.getRevision()) {
			let e = this.flatCoordinates;
			dn(e, 0, this.ends_, this.stride) ? this.orientedFlatCoordinates_ = e : (this.orientedFlatCoordinates_ = e.slice(), this.orientedFlatCoordinates_.length = pn(this.orientedFlatCoordinates_, 0, this.ends_, this.stride)), this.orientedRevision_ = this.getRevision();
		}
		return this.orientedFlatCoordinates_;
	}
	getSimplifiedGeometryInternal(t) {
		let n = [], r = [];
		return n.length = nn(this.flatCoordinates, 0, this.ends_, this.stride, Math.sqrt(t), n, 0, r), new e(n, "XY", r);
	}
	getType() {
		return "Polygon";
	}
	intersectsExtent(e) {
		return ze(this.getOrientedFlatCoordinates(), 0, this.ends_, this.stride, e);
	}
	setCoordinates(e, t) {
		this.setLayout(t, e, 2), this.flatCoordinates ||= [];
		let n = qt(this.flatCoordinates, 0, e, this.stride, this.ends_);
		this.flatCoordinates.length = n.length === 0 ? 0 : n[n.length - 1], this.changed();
	}
};
function _n(e) {
	if (Ye(e)) throw Error("Cannot create polygon from empty extent");
	let t = e[0], n = e[1], r = e[2], i = e[3], a = [
		t,
		n,
		t,
		i,
		r,
		i,
		r,
		n,
		t,
		n
	];
	return new gn(a, "XY", [a.length]);
}
// node_modules/ol/resolutionconstraint.js
function vn(e, t, n, r) {
	let i = Qe(t) / n[0], a = qe(t) / n[1];
	return r ? Math.min(e, Math.max(i, a)) : Math.min(e, Math.min(i, a));
}
function yn(e, t, n) {
	let r = Math.min(e, t);
	return r *= Math.log(1 + 50 * Math.max(0, e / t - 1)) / 50 + 1, n && (r = Math.max(r, n), r /= Math.log(1 + 50 * Math.max(0, n / e - 1)) / 50 + 1), D(r, n / 2, t * 2);
}
function bn(e, t, n, r) {
	return t = t === void 0 || t, (function(i, a, o, s) {
		if (i !== void 0) {
			let c = e[0], l = e[e.length - 1], u = n ? vn(c, n, o, !!r) : c;
			if (s) return t ? yn(i, u, l) : D(i, l, u);
			let d = Math.floor(ne(e, Math.min(u, i), a));
			return e[d] > u && d < e.length - 1 ? e[d + 1] : e[d];
		}
	});
}
function xn(e, t, n, r, i, a) {
	return r = r === void 0 || r, n = n === void 0 ? 0 : n, (function(o, s, c, l) {
		if (o !== void 0) {
			let u = i ? vn(t, i, c, !!a) : t;
			if (l) return r ? yn(o, u, n) : D(o, n, u);
			let d = Math.ceil(Math.log(t / u) / Math.log(e) - 1e-9), f = -s * .499999999 + .5, p = Math.floor(Math.log(t / Math.min(u, o)) / Math.log(e) + f), m = t / e ** +Math.max(d, p);
			return D(m, n, u);
		}
	});
}
function Sn(e, t, n, r, i) {
	return n = n === void 0 || n, (function(a, o, s, c) {
		if (a !== void 0) {
			let o = r ? vn(e, r, s, !!i) : e;
			return !n || !c ? D(a, t, o) : yn(a, o, t);
		}
	});
}
// node_modules/ol/rotationconstraint.js
function Cn(e) {
	if (e !== void 0) return 0;
}
function wn(e) {
	if (e !== void 0) return e;
}
function Tn(e) {
	let t = 2 * Math.PI / e;
	return (function(e, n) {
		if (n) return e;
		if (e !== void 0) return e = Math.floor(e / t + .5) * t, e;
	});
}
function En(e) {
	let t = e === void 0 ? ve(5) : e;
	return (function(e, n) {
		return n || e === void 0 ? e : Math.abs(e) <= t ? 0 : e;
	});
}
// node_modules/ol/View.js
var Dn = 0, F = class extends i {
	constructor(e) {
		super(), this.on, this.once, this.un, e = Object.assign({}, e), this.hints_ = [0, 0], this.animations_ = [], this.updateAnimationKey_, this.projection_ = be(e.projection, "EPSG:3857"), this.viewportSize_ = [100, 100], this.targetCenter_ = null, this.targetResolution_, this.targetRotation_, this.nextCenter_ = null, this.nextResolution_, this.nextRotation_, this.cancelAnchor_ = void 0, e.projection && ee(), e.center && (e.center = c(e.center, this.projection_)), e.extent && (e.extent = p(e.extent, this.projection_)), this.applyOptions_(e);
	}
	applyOptions_(e) {
		let t = Object.assign({}, e);
		for (let e in P) delete t[e];
		this.setProperties(t, !0);
		let n = An(e);
		this.maxResolution_ = n.maxResolution, this.minResolution_ = n.minResolution, this.zoomFactor_ = n.zoomFactor, this.resolutions_ = e.resolutions, this.padding_ = e.padding, this.minZoom_ = n.minZoom;
		let r = kn(e), i = n.constraint, a = jn(e);
		this.constraints_ = {
			center: r,
			resolution: i,
			rotation: a
		}, this.setRotation(e.rotation === void 0 ? 0 : e.rotation), this.setCenterInternal(e.center === void 0 ? null : e.center), e.resolution === void 0 ? e.zoom !== void 0 && this.setZoom(e.zoom) : this.setResolution(e.resolution);
	}
	get padding() {
		return this.padding_;
	}
	set padding(e) {
		let t = this.padding_;
		this.padding_ = e;
		let n = this.getCenterInternal();
		if (n) {
			let r = e || [
				0,
				0,
				0,
				0
			];
			t ||= [
				0,
				0,
				0,
				0
			];
			let i = this.getResolution(), a = i / 2 * (r[3] - t[3] + t[1] - r[1]), o = i / 2 * (r[0] - t[0] + t[2] - r[2]);
			this.setCenterInternal([n[0] + a, n[1] - o]);
		}
	}
	getUpdatedOptions_(e) {
		let t = this.getProperties();
		return t.resolution === void 0 ? t.zoom = this.getZoom() : t.resolution = this.getResolution(), t.center = this.getCenterInternal(), t.rotation = this.getRotation(), Object.assign({}, t, e);
	}
	animate(e) {
		this.isDef() && !this.getAnimating() && this.resolveConstraints(0);
		let t = Array(arguments.length);
		for (let e = 0; e < t.length; ++e) {
			let n = arguments[e];
			n.center && (n = Object.assign({}, n), n.center = c(n.center, this.getProjection())), n.anchor && (n = Object.assign({}, n), n.anchor = c(n.anchor, this.getProjection())), t[e] = n;
		}
		this.animateInternal.apply(this, t);
	}
	animateInternal(e) {
		let t = arguments.length, n;
		t > 1 && typeof arguments[t - 1] == "function" && (n = arguments[t - 1], --t);
		let r = 0;
		for (; r < t && !this.isDef(); ++r) {
			let e = arguments[r];
			e.center && this.setCenterInternal(e.center), e.zoom === void 0 ? e.resolution && this.setResolution(e.resolution) : this.setZoom(e.zoom), e.rotation !== void 0 && this.setRotation(e.rotation);
		}
		if (r === t) {
			n && On(n, !0);
			return;
		}
		let i = Date.now(), a = this.targetCenter_.slice(), o = this.targetResolution_, s = this.targetRotation_, c = [];
		for (; r < t; ++r) {
			let e = arguments[r], t = {
				start: i,
				complete: !1,
				anchor: e.anchor,
				duration: e.duration === void 0 ? 1e3 : e.duration,
				easing: e.easing || le,
				callback: n
			};
			if (e.center && (t.sourceCenter = a, t.targetCenter = e.center.slice(), a = t.targetCenter), e.zoom === void 0 ? e.resolution && (t.sourceResolution = o, t.targetResolution = e.resolution, o = t.targetResolution) : (t.sourceResolution = o, t.targetResolution = this.getResolutionForZoom(e.zoom), o = t.targetResolution), e.rotation !== void 0) {
				t.sourceRotation = s;
				let n = Re(e.rotation - s + Math.PI, 2 * Math.PI) - Math.PI;
				t.targetRotation = s + n, s = t.targetRotation;
			}
			Mn(t) ? t.complete = !0 : i += t.duration, c.push(t);
		}
		this.animations_.push(c), this.setHint(N.ANIMATING, 1), this.updateAnimations_();
	}
	getAnimating() {
		return this.hints_[N.ANIMATING] > 0;
	}
	getInteracting() {
		return this.hints_[N.INTERACTING] > 0;
	}
	cancelAnimations() {
		this.setHint(N.ANIMATING, -this.hints_[N.ANIMATING]);
		let e;
		for (let t = 0, n = this.animations_.length; t < n; ++t) {
			let n = this.animations_[t];
			if (n[0].callback && On(n[0].callback, !1), !e) for (let t = 0, r = n.length; t < r; ++t) {
				let r = n[t];
				if (!r.complete) {
					e = r.anchor;
					break;
				}
			}
		}
		this.animations_.length = 0, this.cancelAnchor_ = e, this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
	}
	updateAnimations_() {
		if (this.updateAnimationKey_ !== void 0 && (cancelAnimationFrame(this.updateAnimationKey_), this.updateAnimationKey_ = void 0), !this.getAnimating()) return;
		let e = Date.now(), t = !1;
		for (let n = this.animations_.length - 1; n >= 0; --n) {
			let r = this.animations_[n], i = !0;
			for (let n = 0, a = r.length; n < a; ++n) {
				let a = r[n];
				if (a.complete) continue;
				let o = e - a.start, s = a.duration > 0 ? o / a.duration : 1;
				s >= 1 ? (a.complete = !0, s = 1) : i = !1;
				let c = a.easing(s);
				if (a.sourceCenter) {
					let e = a.sourceCenter[0], t = a.sourceCenter[1], n = a.targetCenter[0], r = a.targetCenter[1];
					this.nextCenter_ = a.targetCenter;
					let i = e + c * (n - e), o = t + c * (r - t);
					this.targetCenter_ = [i, o];
				}
				if (a.sourceResolution && a.targetResolution) {
					let e = c === 1 ? a.targetResolution : a.sourceResolution + c * (a.targetResolution - a.sourceResolution);
					if (a.anchor) {
						let t = this.getViewportSize_(this.getRotation()), n = this.constraints_.resolution(e, 0, t, !0);
						this.targetCenter_ = this.calculateCenterZoom(n, a.anchor);
					}
					this.nextResolution_ = a.targetResolution, this.targetResolution_ = e, this.applyTargetState_(!0);
				}
				if (a.sourceRotation !== void 0 && a.targetRotation !== void 0) {
					let e = c === 1 ? Re(a.targetRotation + Math.PI, 2 * Math.PI) - Math.PI : a.sourceRotation + c * (a.targetRotation - a.sourceRotation);
					if (a.anchor) {
						let t = this.constraints_.rotation(e, !0);
						this.targetCenter_ = this.calculateCenterRotate(t, a.anchor);
					}
					this.nextRotation_ = a.targetRotation, this.targetRotation_ = e;
				}
				if (this.applyTargetState_(!0), t = !0, !a.complete) break;
			}
			if (i) {
				this.animations_[n] = null, this.setHint(N.ANIMATING, -1), this.nextCenter_ = null, this.nextResolution_ = NaN, this.nextRotation_ = NaN;
				let e = r[0].callback;
				e && On(e, !0);
			}
		}
		this.animations_ = this.animations_.filter(Boolean), t && this.updateAnimationKey_ === void 0 && (this.updateAnimationKey_ = requestAnimationFrame(this.updateAnimations_.bind(this)));
	}
	calculateCenterRotate(t, n) {
		let r, i = this.getCenterInternal();
		return i !== void 0 && (r = [i[0] - n[0], i[1] - n[1]], De(r, t - this.getRotation()), e(r, n)), r;
	}
	calculateCenterZoom(e, t) {
		let n, r = this.getCenterInternal(), i = this.getResolution();
		return r !== void 0 && i !== void 0 && (n = [t[0] - e * (t[0] - r[0]) / i, t[1] - e * (t[1] - r[1]) / i]), n;
	}
	getViewportSize_(e) {
		let t = this.viewportSize_;
		if (e) {
			let n = t[0], r = t[1];
			return [Math.abs(n * Math.cos(e)) + Math.abs(r * Math.sin(e)), Math.abs(n * Math.sin(e)) + Math.abs(r * Math.cos(e))];
		}
		return t;
	}
	setViewportSize(e) {
		this.viewportSize_ = Array.isArray(e) ? e.slice() : [100, 100], this.getAnimating() || this.resolveConstraints(0);
	}
	getCenter() {
		let e = this.getCenterInternal();
		return e && d(e, this.getProjection());
	}
	getCenterInternal() {
		return this.get(P.CENTER);
	}
	getConstraints() {
		return this.constraints_;
	}
	getConstrainResolution() {
		return this.get("constrainResolution");
	}
	getHints(e) {
		return e === void 0 ? this.hints_.slice() : (e[0] = this.hints_[0], e[1] = this.hints_[1], e);
	}
	calculateExtent(e) {
		let t = this.calculateExtentInternal(e);
		return oe(t, this.getProjection());
	}
	calculateExtentInternal(e) {
		e ||= this.getViewportSizeMinusPadding_();
		let t = this.getCenterInternal();
		E(t, "The view center is not defined");
		let n = this.getResolution();
		E(n !== void 0, "The view resolution is not defined");
		let r = this.getRotation();
		return E(r !== void 0, "The view rotation is not defined"), Je(t, n, r, e);
	}
	getMaxResolution() {
		return this.maxResolution_;
	}
	getMinResolution() {
		return this.minResolution_;
	}
	getMaxZoom() {
		return this.getZoomForResolution(this.minResolution_);
	}
	setMaxZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ maxZoom: e }));
	}
	getMinZoom() {
		return this.getZoomForResolution(this.maxResolution_);
	}
	setMinZoom(e) {
		this.applyOptions_(this.getUpdatedOptions_({ minZoom: e }));
	}
	setConstrainResolution(e) {
		this.applyOptions_(this.getUpdatedOptions_({ constrainResolution: e }));
	}
	getProjection() {
		return this.projection_;
	}
	getResolution() {
		return this.get(P.RESOLUTION);
	}
	getResolutions() {
		return this.resolutions_;
	}
	getResolutionForExtent(e, t) {
		return this.getResolutionForExtentInternal(p(e, this.getProjection()), t);
	}
	getResolutionForExtentInternal(e, t) {
		t ||= this.getViewportSizeMinusPadding_();
		let n = Qe(e) / t[0], r = qe(e) / t[1];
		return Math.max(n, r);
	}
	getResolutionForValueFunction(e) {
		e ||= 2;
		let t = this.getConstrainedResolution(this.maxResolution_), n = this.minResolution_, r = Math.log(t / n) / Math.log(e);
		return (function(n) {
			return t / e ** +(n * r);
		});
	}
	getRotation() {
		return this.get(P.ROTATION);
	}
	getValueForResolutionFunction(e) {
		let t = Math.log(e || 2), n = this.getConstrainedResolution(this.maxResolution_), r = this.minResolution_, i = Math.log(n / r) / t;
		return (function(e) {
			return Math.log(n / e) / t / i;
		});
	}
	getViewportSizeMinusPadding_(e) {
		let t = this.getViewportSize_(e), n = this.padding_;
		return n && (t = [t[0] - n[1] - n[3], t[1] - n[0] - n[2]]), t;
	}
	getState() {
		let e = this.getProjection(), t = this.getResolution(), n = this.getRotation(), r = this.getCenterInternal(), i = this.padding_;
		if (i) {
			let e = this.getViewportSizeMinusPadding_();
			r = Nn(r, this.getViewportSize_(), [e[0] / 2 + i[3], e[1] / 2 + i[0]], t, n);
		}
		return {
			center: r.slice(0),
			projection: e === void 0 ? null : e,
			resolution: t,
			nextCenter: this.nextCenter_,
			nextResolution: this.nextResolution_,
			nextRotation: this.nextRotation_,
			rotation: n,
			zoom: this.getZoom()
		};
	}
	getViewStateAndExtent() {
		return {
			viewState: this.getState(),
			extent: this.calculateExtent()
		};
	}
	getZoom() {
		let e, t = this.getResolution();
		return t !== void 0 && (e = this.getZoomForResolution(t)), e;
	}
	getZoomForResolution(e) {
		let t = this.minZoom_ || 0, n, r;
		if (this.resolutions_) {
			let i = ne(this.resolutions_, e, 1);
			t = i, n = this.resolutions_[i], r = i == this.resolutions_.length - 1 ? 2 : n / this.resolutions_[i + 1];
		} else n = this.maxResolution_, r = this.zoomFactor_;
		return t + Math.log(n / e) / Math.log(r);
	}
	getResolutionForZoom(e) {
		if (this.resolutions_?.length) {
			if (this.resolutions_.length === 1) return this.resolutions_[0];
			let t = D(Math.floor(e), 0, this.resolutions_.length - 2), n = this.resolutions_[t] / this.resolutions_[t + 1];
			return this.resolutions_[t] / n ** +D(e - t, 0, 1);
		}
		return this.maxResolution_ / this.zoomFactor_ ** +(e - this.minZoom_);
	}
	fit(e, t) {
		let n;
		if (E(Array.isArray(e) || typeof e.getSimplifiedGeometry == "function", "Invalid extent or geometry provided as `geometry`"), Array.isArray(e)) E(!Ye(e), "Cannot fit empty extent provided as `geometry`"), n = _n(p(e, this.getProjection()));
		else if (e.getType() === "Circle") {
			let t = p(e.getExtent(), this.getProjection());
			n = _n(t), n.rotate(this.getRotation(), Ke(t));
		} else {
			let t = se();
			n = t ? e.clone().transform(t, this.getProjection()) : e;
		}
		this.fitInternal(n, t);
	}
	rotatedExtentForGeometry(e) {
		let t = this.getRotation(), n = Math.cos(t), r = Math.sin(-t), i = e.getFlatCoordinates(), a = e.getStride(), o = Infinity, s = Infinity, c = -Infinity, l = -Infinity;
		for (let e = 0, t = i.length; e < t; e += a) {
			let t = i[e] * n - i[e + 1] * r, a = i[e] * r + i[e + 1] * n;
			o = Math.min(o, t), s = Math.min(s, a), c = Math.max(c, t), l = Math.max(l, a);
		}
		return [
			o,
			s,
			c,
			l
		];
	}
	fitInternal(e, t) {
		t ||= {};
		let n = t.size;
		n ||= this.getViewportSizeMinusPadding_();
		let r = t.padding === void 0 ? [
			0,
			0,
			0,
			0
		] : t.padding, i = t.nearest !== void 0 && t.nearest, a;
		a = t.minResolution === void 0 ? t.maxZoom === void 0 ? 0 : this.getResolutionForZoom(t.maxZoom) : t.minResolution;
		let o = this.rotatedExtentForGeometry(e), s = this.getResolutionForExtentInternal(o, [n[0] - r[1] - r[3], n[1] - r[0] - r[2]]);
		s = isNaN(s) ? a : Math.max(s, a), s = this.getConstrainedResolution(s, +!i);
		let c = this.getRotation(), l = Math.sin(c), u = Math.cos(c), d = Ke(o);
		d[0] += (r[1] - r[3]) / 2 * s, d[1] += (r[0] - r[2]) / 2 * s;
		let f = d[0] * u - d[1] * l, p = d[1] * u + d[0] * l, m = this.getConstrainedCenter([f, p], s), h = t.callback ? t.callback : Se;
		t.duration === void 0 ? (this.targetResolution_ = s, this.targetCenter_ = m, this.applyTargetState_(!1, !0), On(h, !0)) : this.animateInternal({
			resolution: s,
			center: m,
			duration: t.duration,
			easing: t.easing
		}, h);
	}
	centerOn(e, t, n) {
		this.centerOnInternal(c(e, this.getProjection()), t, n);
	}
	centerOnInternal(e, t, n) {
		this.setCenterInternal(Nn(e, t, n, this.getResolution(), this.getRotation()));
	}
	calculateCenterShift(e, t, n, r) {
		let i, a = this.padding_;
		if (a && e) {
			let o = this.getViewportSizeMinusPadding_(-n), s = Nn(e, r, [o[0] / 2 + a[3], o[1] / 2 + a[0]], t, n);
			i = [e[0] - s[0], e[1] - s[1]];
		}
		return i;
	}
	isDef() {
		return !!this.getCenterInternal() && this.getResolution() !== void 0;
	}
	adjustCenter(e) {
		let t = d(this.targetCenter_, this.getProjection());
		this.setCenter([t[0] + e[0], t[1] + e[1]]);
	}
	adjustCenterInternal(e) {
		let t = this.targetCenter_;
		this.setCenterInternal([t[0] + e[0], t[1] + e[1]]);
	}
	adjustResolution(e, t) {
		t &&= c(t, this.getProjection()), this.adjustResolutionInternal(e, t);
	}
	adjustResolutionInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.getViewportSize_(this.getRotation()), i = this.constraints_.resolution(this.targetResolution_ * e, 0, r, n);
		t && (this.targetCenter_ = this.calculateCenterZoom(i, t)), this.targetResolution_ *= e, this.applyTargetState_();
	}
	adjustZoom(e, t) {
		this.adjustResolution(this.zoomFactor_ ** +-e, t);
	}
	adjustRotation(e, t) {
		t &&= c(t, this.getProjection()), this.adjustRotationInternal(e, t);
	}
	adjustRotationInternal(e, t) {
		let n = this.getAnimating() || this.getInteracting(), r = this.constraints_.rotation(this.targetRotation_ + e, n);
		t && (this.targetCenter_ = this.calculateCenterRotate(r, t)), this.targetRotation_ += e, this.applyTargetState_();
	}
	setCenter(e) {
		this.setCenterInternal(e && c(e, this.getProjection()));
	}
	setCenterInternal(e) {
		this.targetCenter_ = e, this.applyTargetState_();
	}
	setHint(e, t) {
		return this.hints_[e] += t, this.changed(), this.hints_[e];
	}
	setResolution(e) {
		this.targetResolution_ = e, this.applyTargetState_();
	}
	setRotation(e) {
		this.targetRotation_ = e, this.applyTargetState_();
	}
	setZoom(e) {
		this.setResolution(this.getResolutionForZoom(e));
	}
	applyTargetState_(e, t) {
		let n = this.getAnimating() || this.getInteracting() || t, r = this.constraints_.rotation(this.targetRotation_, n), i = this.getViewportSize_(r), a = this.constraints_.resolution(this.targetResolution_, 0, i, n), o = this.constraints_.center(this.targetCenter_, a, i, n, this.calculateCenterShift(this.targetCenter_, a, r, i));
		this.get(P.ROTATION) !== r && this.set(P.ROTATION, r), this.get(P.RESOLUTION) !== a && (this.set(P.RESOLUTION, a), this.set("zoom", this.getZoom(), !0)), o && this.get(P.CENTER) && Ie(this.get(P.CENTER), o) || this.set(P.CENTER, o), this.getAnimating() && !e && this.cancelAnimations(), this.cancelAnchor_ = void 0;
	}
	resolveConstraints(e, t, n) {
		e = e === void 0 ? 200 : e;
		let r = t || 0, i = this.constraints_.rotation(this.targetRotation_), a = this.getViewportSize_(i), o = this.constraints_.resolution(this.targetResolution_, r, a), s = this.constraints_.center(this.targetCenter_, o, a, !1, this.calculateCenterShift(this.targetCenter_, o, i, a));
		e === 0 && !this.cancelAnchor_ ? (this.targetResolution_ = o, this.targetRotation_ = i, this.targetCenter_ = s, this.applyTargetState_()) : (n ||= e === 0 ? this.cancelAnchor_ : void 0, this.cancelAnchor_ = void 0, this.getResolution() === o && this.getRotation() === i && this.getCenterInternal() && Ie(this.getCenterInternal(), s) || (this.getAnimating() && this.cancelAnimations(), this.animateInternal({
			rotation: i,
			center: s,
			resolution: o,
			duration: e,
			easing: w,
			anchor: n
		})));
	}
	beginInteraction() {
		this.resolveConstraints(0), this.setHint(N.INTERACTING, 1);
	}
	endInteraction(e, t, n) {
		n &&= c(n, this.getProjection()), this.endInteractionInternal(e, t, n);
	}
	endInteractionInternal(e, t, n) {
		this.getInteracting() && (this.setHint(N.INTERACTING, -1), this.resolveConstraints(e, t, n));
	}
	getConstrainedCenter(e, t) {
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.center(e, t || this.getResolution(), n);
	}
	getConstrainedZoom(e, t) {
		let n = this.getResolutionForZoom(e);
		return this.getZoomForResolution(this.getConstrainedResolution(n, t));
	}
	getConstrainedResolution(e, t) {
		t ||= 0;
		let n = this.getViewportSize_(this.getRotation());
		return this.constraints_.resolution(e, t, n);
	}
};
function On(e, t) {
	setTimeout(function() {
		e(t);
	}, 0);
}
function kn(e) {
	if (e.extent !== void 0) {
		let t = e.smoothExtentConstraint === void 0 || e.smoothExtentConstraint;
		return St(e.extent, e.constrainOnlyCenter, t);
	}
	let t = be(e.projection, "EPSG:3857");
	if (e.multiWorld !== !0 && t.isGlobal()) {
		let e = t.getExtent().slice();
		return e[0] = -Infinity, e[2] = Infinity, St(e, !1, !1);
	}
	return Ct;
}
function An(e) {
	let t, n, r, i = e.minZoom === void 0 ? Dn : e.minZoom, a = e.maxZoom === void 0 ? 28 : e.maxZoom, o = e.zoomFactor === void 0 ? 2 : e.zoomFactor, s = e.multiWorld !== void 0 && e.multiWorld, c = e.smoothResolutionConstraint === void 0 || e.smoothResolutionConstraint, l = e.showFullExtent !== void 0 && e.showFullExtent, u = be(e.projection, "EPSG:3857"), d = u.getExtent(), f = e.constrainOnlyCenter, p = e.extent;
	if (!s && !p && u.isGlobal() && (f = !1, p = d), e.resolutions !== void 0) {
		let o = e.resolutions;
		n = o[i], r = o[a] === void 0 ? o[o.length - 1] : o[a], t = e.constrainResolution ? bn(o, c, !f && p, l) : Sn(n, r, c, !f && p, l);
	} else {
		let s = (d ? Math.max(Qe(d), qe(d)) : 360 * je.degrees / u.getMetersPerUnit()) / 256 / 2 ** Dn, m = s / 2 ** 28;
		n = e.maxResolution, n === void 0 ? n = s / o ** +i : i = 0, r = e.minResolution, r === void 0 && (r = e.maxZoom === void 0 ? m : e.maxResolution === void 0 ? s / o ** +a : n / o ** +a), a = i + Math.floor(Math.log(n / r) / Math.log(o)), r = n / o ** +(a - i), t = e.constrainResolution ? xn(o, n, r, c, !f && p, l) : Sn(n, r, c, !f && p, l);
	}
	return {
		constraint: t,
		maxResolution: n,
		minResolution: r,
		minZoom: i,
		zoomFactor: o
	};
}
function jn(e) {
	if (e.enableRotation === void 0 || e.enableRotation) {
		let t = e.constrainRotation;
		return t === void 0 || t === !0 ? En() : t === !1 ? wn : typeof t == "number" ? Tn(t) : wn;
	}
	return Cn;
}
function Mn(e) {
	return !(e.sourceCenter && e.targetCenter && !Ie(e.sourceCenter, e.targetCenter) || e.sourceResolution !== e.targetResolution || e.sourceRotation !== e.targetRotation);
}
function Nn(e, t, n, r, i) {
	let a = Math.cos(-i), o = Math.sin(-i), s = e[0] * a - e[1] * o, c = e[1] * a + e[0] * o;
	return s += (t[0] / 2 - n[0]) * r, c += (n[1] - t[1] / 2) * r, o = -o, [s * a - c * o, c * a + s * o];
}
// node_modules/ol/css.js
var Pn = "ol-hidden", Fn = "ol-selectable", In = "ol-unselectable", Ln = "ol-control", Rn = "ol-collapsed", zn = /* @__PURE__ */ RegExp("^\\s*(?=(?:(?:[-a-z]+\\s*){0,2}(italic|oblique))?)(?=(?:(?:[-a-z]+\\s*){0,2}(small-caps))?)(?=(?:(?:[-a-z]+\\s*){0,2}(bold(?:er)?|lighter|[1-9]00 ))?)(?:(?:normal|\\1|\\2|\\3)\\s*){0,3}((?:xx?-)?(?:small|large)|medium|smaller|larger|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx]))(?:\\s*\\/\\s*(normal|[\\.\\d]+(?:\\%|in|[cem]m|ex|p[ctx])?))?\\s*([-,\\\"\\'\\sa-z0-9]+?)\\s*$", "i"), Bn = [
	"style",
	"variant",
	"weight",
	"size",
	"lineHeight",
	"family"
], Vn = {
	normal: 400,
	bold: 700
}, Hn = function(e) {
	let t = e.match(zn);
	if (!t) return null;
	let n = {
		lineHeight: "normal",
		size: "1.2em",
		style: "normal",
		weight: "400",
		variant: "normal"
	};
	for (let e = 0, r = Bn.length; e < r; ++e) {
		let r = t[e + 1];
		r !== void 0 && (n[Bn[e]] = typeof r == "string" ? r.trim() : r);
	}
	return isNaN(Number(n.weight)) && n.weight in Vn && (n.weight = Vn[n.weight]), n.families = n.family.split(/,\s?/).map((e) => e.trim().replace(/^['"]|['"]$/g, "")), n;
}, Un = class extends i {
	constructor(e) {
		super();
		let t = e.element;
		t && !e.target && !t.style.pointerEvents && (t.style.pointerEvents = "auto"), this.element = t || null, this.target_ = null, this.map_ = null, this.listenerKeys = [], e.render && (this.render = e.render), e.target && this.setTarget(e.target);
	}
	disposeInternal() {
		this.element?.remove(), super.disposeInternal();
	}
	getMap() {
		return this.map_;
	}
	setMap(e) {
		this.map_ && this.element?.remove();
		for (let e = 0, t = this.listenerKeys.length; e < t; ++e) S(this.listenerKeys[e]);
		if (this.listenerKeys.length = 0, this.map_ = e, e) {
			let t = this.target_ ?? e.getOverlayContainerStopEvent();
			this.element && t && t.appendChild(this.element), this.render !== Se && this.listenerKeys.push(f(e, _t.POSTRENDER, this.render, this)), e.render();
		}
	}
	render(e) {}
	setTarget(e) {
		this.target_ = typeof e == "string" ? document.getElementById(e) : e;
	}
}, Wn = class extends Un {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		}), this.ulElement_ = document.createElement("ul"), this.collapsed_ = e.collapsed === void 0 || e.collapsed, this.userCollapsed_ = this.collapsed_, this.overrideCollapsible_ = e.collapsible !== void 0, this.collapsible_ = e.collapsible === void 0 || e.collapsible, this.collapsible_ || (this.collapsed_ = !1), this.attributions_ = e.attributions;
		let t = e.className === void 0 ? "ol-attribution" : e.className, n = e.tipLabel === void 0 ? "Attributions" : e.tipLabel, r = e.expandClassName === void 0 ? t + "-expand" : e.expandClassName, i = e.collapseLabel === void 0 ? "›" : e.collapseLabel, a = e.collapseClassName === void 0 ? t + "-collapse" : e.collapseClassName;
		typeof i == "string" ? (this.collapseLabel_ = document.createElement("span"), this.collapseLabel_.textContent = i, this.collapseLabel_.className = a) : this.collapseLabel_ = i;
		let o = e.label === void 0 ? "i" : e.label;
		typeof o == "string" ? (this.label_ = document.createElement("span"), this.label_.textContent = o, this.label_.className = r) : this.label_ = o;
		let s = this.collapsible_ && !this.collapsed_ ? this.collapseLabel_ : this.label_;
		this.toggleButton_ = document.createElement("button"), this.toggleButton_.setAttribute("type", "button"), this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)), this.toggleButton_.title = n, this.toggleButton_.appendChild(s), this.toggleButton_.addEventListener(C.CLICK, this.handleClick_.bind(this), !1);
		let c = t + " " + In + " " + Ln + (this.collapsed_ && this.collapsible_ ? " " + Rn : "") + (this.collapsible_ ? "" : " ol-uncollapsible"), l = this.element;
		l.className = c, l.appendChild(this.toggleButton_), l.appendChild(this.ulElement_), this.renderedAttributions_ = [], this.renderedVisible_ = !0;
	}
	collectSourceAttributions_(e) {
		let t = this.getMap();
		if (!t) return [];
		let n = t.getAllLayers(), r = new Set(n.flatMap((t) => t.getAttributions(e)));
		if (this.attributions_ !== void 0 && (Array.isArray(this.attributions_) ? this.attributions_.forEach((e) => r.add(e)) : r.add(this.attributions_)), !this.overrideCollapsible_) {
			let e = !n.some((e) => e.getSource()?.getAttributionsCollapsible() === !1);
			this.setCollapsible(e);
		}
		return Array.from(r);
	}
	async updateElement_(e) {
		let t = this.element;
		if (!t) return;
		if (!e) {
			this.renderedVisible_ &&= (t.style.display = "none", !1);
			return;
		}
		let n = await Promise.all(this.collectSourceAttributions_(e).map((e) => xe(() => e))), r = n.length > 0;
		if (this.renderedVisible_ != r && (t.style.display = r ? "" : "none", this.renderedVisible_ = r), !l(n, this.renderedAttributions_)) {
			ke(this.ulElement_);
			for (let e = 0, t = n.length; e < t; ++e) {
				let t = document.createElement("li");
				t.innerHTML = n[e], this.ulElement_.appendChild(t);
			}
			this.renderedAttributions_ = n;
		}
	}
	handleClick_(e) {
		e.preventDefault(), this.handleToggle_(), this.userCollapsed_ = this.collapsed_;
	}
	handleToggle_() {
		let e = this.element;
		e && (e.classList.toggle(Rn), this.collapsed_ ? _e(this.collapseLabel_, this.label_) : _e(this.label_, this.collapseLabel_), this.collapsed_ = !this.collapsed_, this.toggleButton_.setAttribute("aria-expanded", String(!this.collapsed_)));
	}
	getCollapsible() {
		return this.collapsible_;
	}
	setCollapsible(e) {
		if (this.collapsible_ === e) return;
		this.collapsible_ = e;
		let t = this.element;
		t && (t.classList.toggle("ol-uncollapsible"), this.userCollapsed_ && this.handleToggle_());
	}
	setCollapsed(e) {
		this.userCollapsed_ = e, this.collapsible_ && this.collapsed_ !== e && this.handleToggle_();
	}
	getCollapsed() {
		return this.collapsed_;
	}
	render(e) {
		this.updateElement_(e.frameState);
	}
}, Gn = class extends Un {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			render: e.render,
			target: e.target
		});
		let t = e.className === void 0 ? "ol-rotate" : e.className, n = e.label === void 0 ? "⇧" : e.label, r = e.compassClassName === void 0 ? "ol-compass" : e.compassClassName;
		this.label_, typeof n == "string" ? (this.label_ = document.createElement("span"), this.label_.className = r, this.label_.textContent = n) : (this.label_ = n, this.label_.classList.add(r));
		let i = e.tipLabel ? e.tipLabel : "Reset rotation", a = document.createElement("button");
		a.className = t + "-reset", a.setAttribute("type", "button"), a.title = i, a.appendChild(this.label_), a.addEventListener(C.CLICK, this.handleClick_.bind(this), !1);
		let o = t + " " + In + " " + Ln, s = this.element;
		s.className = o, s.appendChild(a), this.callResetNorth_ = e.resetNorth ? e.resetNorth : void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.autoHide_ = e.autoHide === void 0 || e.autoHide, this.rotation_ = void 0, this.autoHide_ && this.element.classList.add(Pn);
	}
	handleClick_(e) {
		e.preventDefault(), this.callResetNorth_ === void 0 ? this.resetNorth_() : this.callResetNorth_();
	}
	resetNorth_() {
		let e = this.getMap();
		if (!e) return;
		let t = e.getView();
		if (!t) return;
		let n = t.getRotation();
		n !== void 0 && (this.duration_ > 0 && n % (2 * Math.PI) != 0 ? t.animate({
			rotation: 0,
			duration: this.duration_,
			easing: w
		}) : t.setRotation(0));
	}
	render(e) {
		let t = e.frameState;
		if (!t) return;
		let n = t.viewState.rotation;
		if (n != this.rotation_) {
			let e = "rotate(" + n + "rad)", t = this.element;
			if (this.autoHide_ && t) {
				let e = t.classList.contains(Pn);
				!e && n === 0 ? t.classList.add(Pn) : e && n !== 0 && t.classList.remove(Pn);
			}
			this.label_.style.transform = e;
		}
		this.rotation_ = n;
	}
}, Kn = class extends Un {
	constructor(e) {
		e ||= {}, super({
			element: document.createElement("div"),
			target: e.target
		});
		let t = e.className === void 0 ? "ol-zoom" : e.className, n = e.delta === void 0 ? 1 : e.delta, r = e.zoomInClassName === void 0 ? t + "-in" : e.zoomInClassName, i = e.zoomOutClassName === void 0 ? t + "-out" : e.zoomOutClassName, a = e.zoomInLabel === void 0 ? "+" : e.zoomInLabel, o = e.zoomOutLabel === void 0 ? "–" : e.zoomOutLabel, s = e.zoomInTipLabel === void 0 ? "Zoom in" : e.zoomInTipLabel, c = e.zoomOutTipLabel === void 0 ? "Zoom out" : e.zoomOutTipLabel, l = document.createElement("button");
		l.className = r, l.setAttribute("type", "button"), l.title = s, l.appendChild(typeof a == "string" ? document.createTextNode(a) : a), l.addEventListener(C.CLICK, this.handleClick_.bind(this, n), !1);
		let u = document.createElement("button");
		u.className = i, u.setAttribute("type", "button"), u.title = c, u.appendChild(typeof o == "string" ? document.createTextNode(o) : o), u.addEventListener(C.CLICK, this.handleClick_.bind(this, -n), !1);
		let d = t + " " + In + " " + Ln, f = this.element;
		f.className = d, f.appendChild(l), f.appendChild(u), this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleClick_(e, t) {
		t.preventDefault(), this.zoomByDelta_(e);
	}
	zoomByDelta_(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView();
		if (!n) return;
		let r = n.getZoom();
		if (r !== void 0) {
			let t = n.getConstrainedZoom(r + e);
			if (t === void 0) return;
			this.duration_ > 0 ? (n.getAnimating() && n.cancelAnimations(), n.animate({
				zoom: t,
				duration: this.duration_,
				easing: w
			})) : n.setZoom(t);
		}
	}
};
// node_modules/ol/control/defaults.js
function qn(e) {
	e ||= {};
	let t = new A();
	return (e.zoom === void 0 || e.zoom) && t.push(new Kn(e.zoomOptions)), (e.rotate === void 0 || e.rotate) && t.push(new Gn(e.rotateOptions)), (e.attribution === void 0 || e.attribution) && t.push(new Wn(e.attributionOptions)), t;
}
// node_modules/ol/interaction/Property.js
var Jn = { ACTIVE: "active" }, Yn = class extends i {
	constructor(e) {
		super(), this.on, this.once, this.un, e && e.handleEvent && (this.handleEvent = e.handleEvent), this.map_ = null, this.setActive(!0);
	}
	getActive() {
		return this.get(Jn.ACTIVE);
	}
	getMap() {
		return this.map_;
	}
	handleEvent(e) {
		return !0;
	}
	setActive(e) {
		this.set(Jn.ACTIVE, e);
	}
	setMap(e) {
		this.map_ = e;
	}
};
function Xn(e, t, n) {
	let r = e.getCenterInternal();
	if (r) {
		let i = [r[0] + t[0], r[1] + t[1]];
		e.animateInternal({
			duration: n === void 0 ? 250 : n,
			easing: x,
			center: e.getConstrainedCenter(i)
		});
	}
}
function Zn(e, t, n, r) {
	let i = e.getZoom();
	if (i === void 0) return;
	let a = e.getConstrainedZoom(i + t);
	if (a === void 0) return;
	let o = e.getResolutionForZoom(a);
	o !== void 0 && (e.getAnimating() && e.cancelAnimations(), e.animate({
		resolution: o,
		anchor: n,
		duration: r === void 0 ? 250 : r,
		easing: w
	}));
}
// node_modules/ol/interaction/DoubleClickZoom.js
var Qn = class extends Yn {
	constructor(e) {
		super(), e ||= {}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == j.DBLCLICK) {
			let n = e.originalEvent, r = e.map, i = e.coordinate, a = n.shiftKey ? -this.delta_ : this.delta_;
			Zn(r.getView(), a, i, this.duration_), n.preventDefault(), t = !0;
		}
		return !t;
	}
};
// node_modules/ol/events/condition.js
function $n(e) {
	let t = arguments;
	return function(e) {
		let n = !0;
		for (let r = 0, i = t.length; r < i && (n &&= t[r](e), n); ++r);
		return n;
	};
}
var er = function(e) {
	let t = e.originalEvent;
	return t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, tr = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !1;
	let n = t.getRootNode(), r = e.map.getOwnerDocument().activeElement;
	return n instanceof ShadowRoot ? n.host.contains(r) : t.contains(r);
}, nr = function(e) {
	let t = e.map.getTargetElement();
	if (!t) return !0;
	let n = t.getRootNode();
	return !(n instanceof ShadowRoot ? n.host : t).hasAttribute("tabindex") || tr(e);
}, rr = te, ir = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.button == 0 && !(Ue && We && t.ctrlKey);
}, ar = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && !t.shiftKey;
}, or = function(e) {
	let t = e.originalEvent;
	return We ? t.metaKey : t.ctrlKey;
}, sr = function(e) {
	let t = e.originalEvent;
	return !t.altKey && !(t.metaKey || t.ctrlKey) && t.shiftKey;
}, cr = function(e) {
	let t = e.originalEvent, n = t.target.tagName;
	return n !== "INPUT" && n !== "SELECT" && n !== "TEXTAREA" && !t.target.isContentEditable;
}, lr = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.pointerType == "mouse";
}, ur = function(e) {
	let t = e.originalEvent;
	return "pointerId" in t && t.isPrimary && t.button === 0;
}, dr = class extends Yn {
	constructor(e) {
		e ||= {}, super(e), e.handleDownEvent && (this.handleDownEvent = e.handleDownEvent), e.handleDragEvent && (this.handleDragEvent = e.handleDragEvent), e.handleMoveEvent && (this.handleMoveEvent = e.handleMoveEvent), e.handleUpEvent && (this.handleUpEvent = e.handleUpEvent), e.stopDown && (this.stopDown = e.stopDown), this.handlingDownUpSequence = !1, this.targetPointers = [];
	}
	getPointerCount() {
		return this.targetPointers.length;
	}
	handleDownEvent(e) {
		return !1;
	}
	handleDragEvent(e) {}
	handleEvent(e) {
		if (!e.originalEvent) return !0;
		let t = !1;
		if (this.updateTrackedPointers_(e), this.handlingDownUpSequence) {
			if (e.type == j.POINTERDRAG) this.handleDragEvent(e), e.originalEvent.preventDefault();
			else if (e.type == j.POINTERUP) {
				let t = this.handleUpEvent(e);
				this.handlingDownUpSequence = t && this.targetPointers.length > 0;
			}
		} else if (e.type == j.POINTERDOWN) {
			let n = this.handleDownEvent(e);
			this.handlingDownUpSequence = n, t = this.stopDown(n);
		} else e.type == j.POINTERMOVE && this.handleMoveEvent(e);
		return !t;
	}
	handleMoveEvent(e) {}
	handleUpEvent(e) {
		return !1;
	}
	stopDown(e) {
		return e;
	}
	updateTrackedPointers_(e) {
		e.activePointers && (this.targetPointers = e.activePointers);
	}
};
function fr(e) {
	let t = e.length, n = 0, r = 0;
	for (let i = 0; i < t; i++) n += e[i].clientX, r += e[i].clientY;
	return {
		clientX: n / t,
		clientY: r / t
	};
}
// node_modules/ol/interaction/DragPan.js
var pr = class extends dr {
	constructor(e) {
		super({ stopDown: o }), e ||= {}, this.kinetic_ = e.kinetic, this.lastCentroid = null, this.lastPointersCount_, this.panning_ = !1;
		let t = e.condition ? e.condition : $n(ar, ur);
		this.condition_ = e.onFocusOnly ? $n(nr, t) : t, this.noKinetic_ = !1;
	}
	handleDragEvent(e) {
		let t = e.map;
		this.panning_ || (this.panning_ = !0, t.getView().beginInteraction());
		let n = this.targetPointers, r = t.getEventPixel(fr(n));
		if (n.length == this.lastPointersCount_) {
			if (this.kinetic_ && this.kinetic_.update(r[0], r[1]), this.lastCentroid) {
				let t = [this.lastCentroid[0] - r[0], r[1] - this.lastCentroid[1]], n = e.map.getView(), i = n.getResolution();
				i !== void 0 && (Ne(t, i), De(t, n.getRotation()), n.adjustCenterInternal(t));
			}
		} else this.kinetic_ && this.kinetic_.begin();
		this.lastCentroid = r, this.lastPointersCount_ = n.length, e.originalEvent.preventDefault();
	}
	handleUpEvent(e) {
		let t = e.map, n = t.getView();
		if (this.targetPointers.length === 0) {
			if (!this.noKinetic_ && this.kinetic_ && this.kinetic_.end()) {
				let e = this.kinetic_.getDistance(), r = this.kinetic_.getAngle(), i = n.getCenterInternal();
				if (i) {
					let a = t.getPixelFromCoordinateInternal(i), o = t.getCoordinateFromPixelInternal([a[0] - e * Math.cos(r), a[1] - e * Math.sin(r)]);
					n.animateInternal({
						center: n.getConstrainedCenter(o),
						duration: 500,
						easing: w
					});
				}
			}
			return this.panning_ && (this.panning_ = !1, n.endInteraction()), !1;
		}
		return this.kinetic_ && this.kinetic_.begin(), this.lastCentroid = null, !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length > 0 && this.condition_(e)) {
			let t = e.map.getView();
			return this.lastCentroid = null, t.getAnimating() && t.cancelAnimations(), this.kinetic_ && this.kinetic_.begin(), this.noKinetic_ = this.targetPointers.length > 1, !0;
		}
		return !1;
	}
}, mr = class extends dr {
	constructor(e) {
		e ||= {}, super({ stopDown: o }), this.condition_ = e.condition ? e.condition : er, this.lastAngle_ = void 0, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		if (!lr(e)) return;
		let t = e.map, n = t.getView();
		if (n.getConstraints().rotation === Cn) return;
		let r = t.getSize();
		if (!r) return;
		let i = e.pixel, a = Math.atan2(r[1] / 2 - i[1], i[0] - r[0] / 2);
		if (this.lastAngle_ !== void 0) {
			let e = a - this.lastAngle_;
			n.adjustRotationInternal(-e);
		}
		this.lastAngle_ = a;
	}
	handleUpEvent(e) {
		return !lr(e) || (e.map.getView().endInteraction(this.duration_), !1);
	}
	handleDownEvent(e) {
		return lr(e) && ir(e) && this.condition_(e) ? (e.map.getView().beginInteraction(), this.lastAngle_ = void 0, !0) : !1;
	}
}, hr = class extends n {
	constructor(e) {
		super(), this.geometry_ = null, this.element_ = document.createElement("div"), this.element_.style.position = "absolute", this.element_.style.pointerEvents = "auto", this.element_.className = "ol-box " + e, this.map_ = null, this.startPixel_ = null, this.endPixel_ = null;
	}
	disposeInternal() {
		this.setMap(null);
	}
	render_() {
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = this.element_.style;
		n.left = Math.min(e[0], t[0]) + "px", n.top = Math.min(e[1], t[1]) + "px", n.width = Math.abs(t[0] - e[0]) + "px", n.height = Math.abs(t[1] - e[1]) + "px";
	}
	setMap(e) {
		if (this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.removeChild(this.element_);
			let t = this.element_.style;
			t.left = "inherit", t.top = "inherit", t.width = "inherit", t.height = "inherit";
		}
		if (this.map_ = e, this.map_) {
			let e = this.map_.getOverlayContainer();
			e && e.appendChild(this.element_);
		}
	}
	setPixels(e, t) {
		this.startPixel_ = e, this.endPixel_ = t, this.createOrUpdateGeometry(), this.render_();
	}
	createOrUpdateGeometry() {
		if (!this.map_) return;
		let e = this.startPixel_, t = this.endPixel_;
		if (!e || !t) return;
		let n = [
			e,
			[e[0], t[1]],
			t,
			[t[0], e[1]]
		], r = this.map_, i = n.map((e) => r.getCoordinateFromPixelInternal(e)), a = i[0];
		if (!a) return;
		i[4] = a.slice();
		let o = i;
		this.geometry_ ? this.geometry_.setCoordinates([o]) : this.geometry_ = new gn([o]);
	}
	getGeometry() {
		return this.geometry_;
	}
}, gr = {
	BOXSTART: "boxstart",
	BOXDRAG: "boxdrag",
	BOXEND: "boxend",
	BOXCANCEL: "boxcancel"
}, _r = class extends s {
	constructor(e, t, n) {
		super(e), this.coordinate = t, this.mapBrowserEvent = n;
	}
}, vr = class extends dr {
	constructor(e) {
		super(), this.on, this.once, this.un, e ??= {}, this.box_ = new hr(e.className || "ol-dragbox"), this.minArea_ = e.minArea ?? 64, e.onBoxEnd && (this.onBoxEnd = e.onBoxEnd), this.startPixel_ = null, this.condition_ = e.condition ?? ir, this.boxEndCondition_ = e.boxEndCondition ?? this.defaultBoxEndCondition;
	}
	defaultBoxEndCondition(e, t, n) {
		let r = n[0] - t[0], i = n[1] - t[1];
		return r * r + i * i >= this.minArea_;
	}
	getGeometry() {
		return this.box_.getGeometry();
	}
	handleDragEvent(e) {
		this.startPixel_ && (this.box_.setPixels(this.startPixel_, e.pixel), this.dispatchEvent(new _r(gr.BOXDRAG, e.coordinate, e)));
	}
	handleUpEvent(e) {
		if (!this.startPixel_) return !1;
		let t = this.boxEndCondition_(e, this.startPixel_, e.pixel);
		return t && this.onBoxEnd(e), this.dispatchEvent(new _r(t ? gr.BOXEND : gr.BOXCANCEL, e.coordinate, e)), this.box_.setMap(null), this.startPixel_ = null, !1;
	}
	handleDownEvent(e) {
		return this.condition_(e) ? (this.startPixel_ = e.pixel, this.box_.setMap(e.map), this.box_.setPixels(this.startPixel_, this.startPixel_), this.dispatchEvent(new _r(gr.BOXSTART, e.coordinate, e)), !0) : !1;
	}
	onBoxEnd(e) {}
	setActive(e) {
		e || (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new _r(gr.BOXCANCEL, this.startPixel_, null)), null)), super.setActive(e);
	}
	setMap(e) {
		this.getMap() && (this.box_.setMap(null), this.startPixel_ &&= (this.dispatchEvent(new _r(gr.BOXCANCEL, this.startPixel_, null)), null)), super.setMap(e);
	}
}, yr = class extends vr {
	constructor(e) {
		e ||= {};
		let t = e.condition ? e.condition : sr;
		super({
			condition: t,
			className: e.className || "ol-dragzoom",
			minArea: e.minArea
		}), this.duration_ = e.duration === void 0 ? 200 : e.duration, this.out_ = e.out !== void 0 && e.out;
	}
	onBoxEnd(e) {
		let t = this.getMap();
		if (!t) return;
		let n = t.getView(), r = this.getGeometry();
		if (this.out_) {
			let e = n.rotatedExtentForGeometry(r), t = n.getResolutionForExtentInternal(e), i = n.getResolution();
			if (t === void 0 || i === void 0) return;
			let a = i / t;
			r = r.clone(), r.scale(a * a);
		}
		n.fitInternal(r, {
			duration: this.duration_,
			easing: w
		});
	}
}, br = {
	LEFT: "ArrowLeft",
	UP: "ArrowUp",
	RIGHT: "ArrowRight",
	DOWN: "ArrowDown"
}, xr = class extends Yn {
	constructor(e) {
		super(), e ||= {}, this.defaultCondition_ = function(e) {
			return ar(e) && cr(e);
		}, this.condition_ = e.condition === void 0 ? this.defaultCondition_ : e.condition, this.duration_ = e.duration === void 0 ? 100 : e.duration, this.pixelDelta_ = e.pixelDelta === void 0 ? 128 : e.pixelDelta;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == C.KEYDOWN) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r == br.DOWN || r == br.LEFT || r == br.RIGHT || r == br.UP)) {
				let i = e.map.getView(), a = i.getResolution();
				if (a === void 0) return !0;
				let o = a * this.pixelDelta_, s = 0, c = 0;
				r == br.DOWN ? c = -o : r == br.LEFT ? s = -o : r == br.RIGHT ? s = o : c = o;
				let l = [s, c];
				De(l, i.getRotation()), Xn(i, l, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Sr = class extends Yn {
	constructor(e) {
		super(), e ||= {}, this.condition_ = e.condition ? e.condition : function(e) {
			return !or(e) && cr(e);
		}, this.delta_ = e.delta ? e.delta : 1, this.duration_ = e.duration === void 0 ? 100 : e.duration;
	}
	handleEvent(e) {
		let t = !1;
		if (e.type == C.KEYDOWN || e.type == C.KEYPRESS) {
			let n = e.originalEvent, r = n.key;
			if (this.condition_(e) && (r === "+" || r === "-")) {
				let i = e.map, a = r === "+" ? this.delta_ : -this.delta_;
				Zn(i.getView(), a, void 0, this.duration_), n.preventDefault(), t = !0;
			}
		}
		return !t;
	}
}, Cr = 40, wr = 300, Tr = 3, Er = class extends Yn {
	constructor(e) {
		e ||= {}, super(e), this.totalDelta_ = 0, this.lastDelta_ = 0, this.maxDelta_ = e.maxDelta === void 0 ? 1 : e.maxDelta, this.duration_ = e.duration === void 0 ? 250 : e.duration, this.timeout_ = e.timeout === void 0 ? 80 : e.timeout, this.useAnchor_ = e.useAnchor === void 0 || e.useAnchor, this.constrainResolution_ = e.constrainResolution !== void 0 && e.constrainResolution;
		let t = e.condition ? e.condition : rr;
		this.condition_ = e.onFocusOnly ? $n(nr, t) : t, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_, this.mode_ = void 0, this.trackpadEventGap_ = 400, this.trackpadTimeoutId_, this.deltaPerZoom_ = 300;
	}
	endInteraction_() {
		this.trackpadTimeoutId_ = void 0;
		let e = this.getMap();
		if (!e) return;
		let t = e.getView(), n = this.lastDelta_ ? this.lastDelta_ > 0 ? 1 : -1 : 0;
		t.endInteraction(this.constrainResolution_ || t.getConstrainResolution() ? 100 : void 0, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0);
	}
	handleEvent(e) {
		if (!this.condition_(e) || e.type !== C.WHEEL) return !0;
		let t = e.map, n = e.originalEvent;
		n.preventDefault();
		let r = n.ctrlKey && !e.ctrlKey;
		this.useAnchor_ && (this.lastAnchor_ = e.pixel);
		let i = n.deltaY;
		switch (n.deltaMode) {
			case WheelEvent.DOM_DELTA_LINE:
				i *= Cr;
				break;
			case WheelEvent.DOM_DELTA_PAGE: i *= wr;
		}
		if (i === 0) return !1;
		this.lastDelta_ = i;
		let a = Date.now();
		this.startTime_ === void 0 && (this.startTime_ = a), (!this.mode_ || a - this.startTime_ > this.trackpadEventGap_) && (this.mode_ = Math.abs(i) < 4 ? "trackpad" : "wheel");
		let o = t.getView();
		if (this.mode_ === "trackpad") return this.trackpadTimeoutId_ ? clearTimeout(this.trackpadTimeoutId_) : (o.getAnimating() && o.cancelAnimations(), o.beginInteraction()), this.trackpadTimeoutId_ = setTimeout(this.endInteraction_.bind(this), this.timeout_), r && (i *= Tr), o.adjustZoom(-i / this.deltaPerZoom_, this.lastAnchor_ ? t.getCoordinateFromPixel(this.lastAnchor_) : void 0), this.startTime_ = a, !1;
		this.totalDelta_ += i;
		let s = Math.max(this.timeout_ - (a - this.startTime_), 0);
		return clearTimeout(this.timeoutId_), this.timeoutId_ = setTimeout(this.handleWheelZoom_.bind(this, t), s), !1;
	}
	handleWheelZoom_(e) {
		let t = e.getView();
		t.getAnimating() && t.cancelAnimations();
		let n = -D(this.totalDelta_, -this.maxDelta_ * this.deltaPerZoom_, this.maxDelta_ * this.deltaPerZoom_) / this.deltaPerZoom_;
		(t.getConstrainResolution() || this.constrainResolution_) && (n = n ? n > 0 ? 1 : -1 : 0), Zn(t, n, this.lastAnchor_ ? e.getCoordinateFromPixel(this.lastAnchor_) : void 0, this.duration_), this.mode_ = void 0, this.totalDelta_ = 0, this.lastAnchor_ = null, this.startTime_ = void 0, this.timeoutId_ = void 0;
	}
	setMouseAnchor(e) {
		this.useAnchor_ = e, e || (this.lastAnchor_ = null);
	}
}, Dr = class extends dr {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= o, super(t), this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.threshold_ = e.threshold === void 0 ? .3 : e.threshold, this.duration_ = e.duration === void 0 ? 250 : e.duration;
	}
	handleDragEvent(e) {
		let t = 0, n = this.targetPointers[0], r = this.targetPointers[1], i = Math.atan2(r.clientY - n.clientY, r.clientX - n.clientX);
		if (this.lastAngle_ !== void 0) {
			let e = i - this.lastAngle_;
			this.rotationDelta_ += e, !this.rotating_ && Math.abs(this.rotationDelta_) > this.threshold_ && (this.rotating_ = !0), t = e;
		}
		this.lastAngle_ = i;
		let a = e.map, o = a.getView();
		o.getConstraints().rotation !== Cn && (this.anchor_ = a.getCoordinateFromPixelInternal(a.getEventPixel(fr(this.targetPointers))) ?? null, this.rotating_ && (a.render(), o.adjustRotationInternal(t, this.anchor_ ?? void 0)));
	}
	handleUpEvent(e) {
		return this.targetPointers.length < 2 ? (e.map.getView().endInteraction(this.duration_), !1) : !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastAngle_ = void 0, this.rotating_ = !1, this.rotationDelta_ = 0, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
}, Or = class extends dr {
	constructor(e) {
		e ||= {};
		let t = e;
		t.stopDown ||= o, super(t), this.anchor_ = null, this.duration_ = e.duration === void 0 ? 400 : e.duration, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1;
	}
	handleDragEvent(e) {
		let t = 1, n = this.targetPointers[0], r = this.targetPointers[1], i = n.clientX - r.clientX, a = n.clientY - r.clientY, o = Math.sqrt(i * i + a * a);
		this.lastDistance_ !== void 0 && (t = this.lastDistance_ / o), this.lastDistance_ = o;
		let s = e.map, c = s.getView();
		t != 1 && (this.lastScaleDelta_ = t), this.anchor_ = s.getCoordinateFromPixelInternal(s.getEventPixel(fr(this.targetPointers))) ?? null, s.render(), c.adjustResolutionInternal(t, this.anchor_ ?? void 0);
	}
	handleUpEvent(e) {
		if (this.targetPointers.length < 2) {
			let t = e.map.getView(), n = this.lastScaleDelta_ > 1 ? 1 : -1;
			return t.endInteraction(this.duration_, n), !1;
		}
		return !0;
	}
	handleDownEvent(e) {
		if (this.targetPointers.length >= 2) {
			let t = e.map;
			return this.anchor_ = null, this.lastDistance_ = void 0, this.lastScaleDelta_ = 1, this.handlingDownUpSequence || t.getView().beginInteraction(), !0;
		}
		return !1;
	}
};
// node_modules/ol/interaction/defaults.js
function kr(e) {
	e ||= {};
	let t = new A(), n = new ut(-.005, .05, 100);
	return (e.altShiftDragRotate === void 0 || e.altShiftDragRotate) && t.push(new mr()), (e.doubleClickZoom === void 0 || e.doubleClickZoom) && t.push(new Qn({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	})), (e.dragPan === void 0 || e.dragPan) && t.push(new pr({
		onFocusOnly: e.onFocusOnly,
		kinetic: n
	})), (e.pinchRotate === void 0 || e.pinchRotate) && t.push(new Dr()), (e.pinchZoom === void 0 || e.pinchZoom) && t.push(new Or({ duration: e.zoomDuration })), (e.keyboard === void 0 || e.keyboard) && (t.push(new xr()), t.push(new Sr({
		delta: e.zoomDelta,
		duration: e.zoomDuration
	}))), (e.mouseWheelZoom === void 0 || e.mouseWheelZoom) && t.push(new Er({
		onFocusOnly: e.onFocusOnly,
		duration: e.zoomDuration
	})), (e.shiftDragZoom === void 0 || e.shiftDragZoom) && t.push(new yr({ duration: e.zoomDuration })), t;
}
// node_modules/ol/layer/Property.js
var I = {
	OPACITY: "opacity",
	VISIBLE: "visible",
	EXTENT: "extent",
	Z_INDEX: "zIndex",
	MAX_RESOLUTION: "maxResolution",
	MIN_RESOLUTION: "minResolution",
	MAX_ZOOM: "maxZoom",
	MIN_ZOOM: "minZoom",
	SOURCE: "source",
	MAP: "map"
}, Ar = class extends i {
	constructor(e) {
		super(), this.on, this.once, this.un, this.background_ = e.background;
		let t = Object.assign({}, e);
		typeof e.properties == "object" && (delete t.properties, Object.assign(t, e.properties)), t[I.OPACITY] = e.opacity === void 0 ? 1 : e.opacity, E(typeof t[I.OPACITY] == "number", "Layer opacity must be a number"), t[I.VISIBLE] = e.visible === void 0 || e.visible, t[I.Z_INDEX] = e.zIndex, t[I.MAX_RESOLUTION] = e.maxResolution === void 0 ? Infinity : e.maxResolution, t[I.MIN_RESOLUTION] = e.minResolution === void 0 ? 0 : e.minResolution, t[I.MIN_ZOOM] = e.minZoom === void 0 ? -Infinity : e.minZoom, t[I.MAX_ZOOM] = e.maxZoom === void 0 ? Infinity : e.maxZoom, this.className_ = t.className === void 0 ? "ol-layer" : t.className, delete t.className, this.setProperties(t), this.state_ = null;
	}
	getBackground() {
		return this.background_;
	}
	getClassName() {
		return this.className_;
	}
	getLayerState(e) {
		let t = this.state_ || {
			layer: this,
			managed: e === void 0 || e
		}, n = this.getZIndex();
		return t.opacity = D(Math.round(this.getOpacity() * 100) / 100, 0, 1), t.visible = this.getVisible(), t.extent = this.getExtent(), t.zIndex = n === void 0 && !t.managed ? Infinity : n, t.maxResolution = this.getMaxResolution(), t.minResolution = Math.max(this.getMinResolution(), 0), t.minZoom = this.getMinZoom(), t.maxZoom = this.getMaxZoom(), this.state_ = t, t;
	}
	getLayersArray(e) {
		return O();
	}
	getLayerStatesArray(e) {
		return O();
	}
	getExtent() {
		return this.get(I.EXTENT);
	}
	getMaxResolution() {
		return this.get(I.MAX_RESOLUTION);
	}
	getMinResolution() {
		return this.get(I.MIN_RESOLUTION);
	}
	getMinZoom() {
		return this.get(I.MIN_ZOOM);
	}
	getMaxZoom() {
		return this.get(I.MAX_ZOOM);
	}
	getOpacity() {
		return this.get(I.OPACITY);
	}
	getSourceState() {
		return O();
	}
	getVisible() {
		return this.get(I.VISIBLE);
	}
	getZIndex() {
		return this.get(I.Z_INDEX);
	}
	setBackground(e) {
		this.background_ = e, this.changed();
	}
	setExtent(e) {
		this.set(I.EXTENT, e);
	}
	setMaxResolution(e) {
		this.set(I.MAX_RESOLUTION, e);
	}
	setMinResolution(e) {
		this.set(I.MIN_RESOLUTION, e);
	}
	setMaxZoom(e) {
		this.set(I.MAX_ZOOM, e);
	}
	setMinZoom(e) {
		this.set(I.MIN_ZOOM, e);
	}
	setOpacity(e) {
		E(typeof e == "number", "Layer opacity must be a number"), this.set(I.OPACITY, e);
	}
	setVisible(e) {
		this.set(I.VISIBLE, e);
	}
	setZIndex(e) {
		this.set(I.Z_INDEX, e);
	}
	disposeInternal() {
		this.state_ &&= (this.state_.layer = null, null), super.disposeInternal();
	}
}, jr = {
	ADDLAYER: "addlayer",
	REMOVELAYER: "removelayer"
}, Mr = class extends s {
	constructor(e, t) {
		super(e), this.layer = t;
	}
}, Nr = { LAYERS: "layers" }, Pr = class e extends Ar {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.layers;
		let n = e.layers;
		super(t), this.on, this.once, this.un, this.layersListenerKeys_ = [], this.listenerKeys_ = {}, this.addChangeListener(Nr.LAYERS, this.handleLayersChanged_), n ? Array.isArray(n) ? n = new A(n.slice(), { unique: !0 }) : E(typeof n.getArray == "function", "Expected `layers` to be an array or a `Collection`") : n = new A(void 0, { unique: !0 }), this.setLayers(n);
	}
	handleLayerChange_() {
		this.changed();
	}
	handleLayersChanged_() {
		this.layersListenerKeys_.forEach(S), this.layersListenerKeys_.length = 0;
		let e = this.getLayers();
		this.layersListenerKeys_.push(f(e, k.ADD, this.handleLayersAdd_, this), f(e, k.REMOVE, this.handleLayersRemove_, this));
		for (let e in this.listenerKeys_) this.listenerKeys_[e].forEach(S);
		ce(this.listenerKeys_);
		let t = e.getArray();
		for (let e = 0, n = t.length; e < n; e++) {
			let n = t[e];
			this.registerLayerListeners_(n), this.dispatchEvent(new Mr(jr.ADDLAYER, n));
		}
		this.changed();
	}
	registerLayerListeners_(t) {
		let n = [f(t, _.PROPERTYCHANGE, this.handleLayerChange_, this), f(t, C.CHANGE, this.handleLayerChange_, this)];
		t instanceof e && n.push(f(t, jr.ADDLAYER, this.handleLayerGroupAdd_, this), f(t, jr.REMOVELAYER, this.handleLayerGroupRemove_, this)), this.listenerKeys_[Xe(t)] = n;
	}
	handleLayerGroupAdd_(e) {
		this.dispatchEvent(new Mr(jr.ADDLAYER, e.layer));
	}
	handleLayerGroupRemove_(e) {
		this.dispatchEvent(new Mr(jr.REMOVELAYER, e.layer));
	}
	handleLayersAdd_(e) {
		let t = e.element;
		this.registerLayerListeners_(t), this.dispatchEvent(new Mr(jr.ADDLAYER, t)), this.changed();
	}
	handleLayersRemove_(e) {
		let t = e.element, n = Xe(t);
		this.listenerKeys_[n].forEach(S), delete this.listenerKeys_[n], this.dispatchEvent(new Mr(jr.REMOVELAYER, t)), this.changed();
	}
	getLayers() {
		return this.get(Nr.LAYERS);
	}
	setLayers(e) {
		let t = this.getLayers();
		if (t) {
			let e = t.getArray();
			for (let t = 0, n = e.length; t < n; ++t) this.dispatchEvent(new Mr(jr.REMOVELAYER, e[t]));
		}
		this.set(Nr.LAYERS, e);
	}
	getLayersArray(e) {
		return e = e === void 0 ? [] : e, this.getLayers().forEach(function(t) {
			t.getLayersArray(e);
		}), e;
	}
	getLayerStatesArray(e) {
		let t = e === void 0 ? [] : e, n = t.length;
		this.getLayers().forEach(function(e) {
			e.getLayerStatesArray(t);
		});
		let r = this.getLayerState(), i = r.zIndex;
		!e && r.zIndex === void 0 && (i = 0);
		for (let e = n, a = t.length; e < a; e++) {
			let n = t[e];
			n.opacity *= r.opacity, n.visible = n.visible && r.visible, n.maxResolution = Math.min(n.maxResolution, r.maxResolution), n.minResolution = Math.max(n.minResolution, r.minResolution), n.minZoom = Math.max(n.minZoom, r.minZoom), n.maxZoom = Math.min(n.maxZoom, r.maxZoom), r.extent !== void 0 && (n.extent = n.extent === void 0 ? r.extent : et(n.extent, r.extent)), n.zIndex === void 0 && (n.zIndex = i);
		}
		return t;
	}
	getSourceState() {
		return "ready";
	}
}, Fr = {
	PRERENDER: "prerender",
	POSTRENDER: "postrender",
	PRECOMPOSE: "precompose",
	POSTCOMPOSE: "postcompose",
	RENDERCOMPLETE: "rendercomplete"
}, Ir = class extends Ar {
	constructor(e) {
		let t = Object.assign({}, e);
		delete t.source, super(t), this.on, this.once, this.un, this.mapPrecomposeKey_ = null, this.mapRenderKey_ = null, this.sourceChangeKey_ = null, this.renderer_ = null, this.sourceReady_ = !1, this.rendered = !1, e.render && (this.render = e.render), e.map && this.setMap(e.map), this.addChangeListener(I.SOURCE, this.handleSourcePropertyChange_);
		let n = e.source ? e.source : null;
		this.setSource(n);
	}
	getLayersArray(e) {
		return e ||= [], e.push(this), e;
	}
	getLayerStatesArray(e) {
		return e ||= [], e.push(this.getLayerState()), e;
	}
	getSource() {
		return this.get(I.SOURCE) || null;
	}
	getRenderSource() {
		return this.getSource();
	}
	getSourceState() {
		let e = this.getSource();
		return e ? e.getState() : "undefined";
	}
	handleSourceChange_() {
		this.changed();
		let e = this.getSource();
		e && !this.sourceReady_ && e.getState() === "ready" && (this.sourceReady_ = !0, this.dispatchEvent("sourceready"));
	}
	handleSourcePropertyChange_() {
		this.sourceChangeKey_ &&= (S(this.sourceChangeKey_), null), this.sourceReady_ = !1;
		let e = this.getSource();
		e && (this.sourceChangeKey_ = f(e, C.CHANGE, this.handleSourceChange_, this), e.getState() === "ready" && (this.sourceReady_ = !0, setTimeout(() => {
			this.dispatchEvent("sourceready");
		}, 0))), this.changed();
	}
	getFeatures(e) {
		return this.renderer_ ? this.renderer_.getFeatures(e) : Promise.resolve([]);
	}
	getData(e) {
		return !this.renderer_ || !this.rendered ? null : this.renderer_.getData(e);
	}
	isVisible(e) {
		let t, n = this.getMapInternal();
		!e && n && (e = n.getView()), t = e instanceof F ? {
			viewState: e.getState(),
			extent: e.calculateExtent()
		} : e;
		let r = t;
		!r.layerStatesArray && n && (r.layerStatesArray = n.getLayerGroup().getLayerStatesArray());
		let i;
		if (r.layerStatesArray) {
			if (i = r.layerStatesArray.find((e) => e.layer === this), !i) return !1;
		} else i = this.getLayerState();
		let a = this.getExtent();
		return Lr(i, r.viewState) && (!a || $e(a, r.extent));
	}
	getAttributions(e) {
		if (!this.isVisible(e)) return [];
		let t = this.getSource()?.getAttributions();
		if (!t) return [];
		let n = t(e instanceof F ? e.getViewStateAndExtent() : e);
		return Array.isArray(n) || (n = [n]), n;
	}
	render(e, t) {
		let n = this.getRenderer();
		return n.prepareFrame(e) ? (this.rendered = !0, n.renderFrame(e, t)) : null;
	}
	unrender() {
		this.rendered = !1;
	}
	getDeclutter() {}
	renderDeclutter(e, t) {}
	renderDeferred(e) {
		let t = this.getRenderer();
		t && t.renderDeferred(e);
	}
	setMapInternal(e) {
		e || this.unrender(), this.set(I.MAP, e);
	}
	getMapInternal() {
		return this.get(I.MAP);
	}
	setMap(e) {
		this.mapPrecomposeKey_ &&= (S(this.mapPrecomposeKey_), null), e || this.changed(), this.mapRenderKey_ &&= (S(this.mapRenderKey_), null), e && (this.mapPrecomposeKey_ = f(e, Fr.PRECOMPOSE, this.handlePrecompose_, this), this.mapRenderKey_ = f(this, C.CHANGE, e.render, e), this.changed());
	}
	handlePrecompose_(e) {
		let t = e.frameState?.layerStatesArray;
		if (!t) return;
		let n = this.getLayerState(!1);
		E(!t.some((e) => e.layer === n.layer), "A layer can only be added to the map once. Use either `layer.setMap()` or `map.addLayer()`, not both."), t.push(n);
	}
	setSource(e) {
		this.set(I.SOURCE, e);
	}
	getRenderer() {
		return this.renderer_ ||= this.createRenderer(), this.renderer_;
	}
	hasRenderer() {
		return !!this.renderer_;
	}
	createRenderer() {
		return null;
	}
	clearRenderer() {
		this.renderer_ && (this.renderer_.dispose(), delete this.renderer_);
	}
	disposeInternal() {
		this.clearRenderer(), this.setSource(null), super.disposeInternal();
	}
};
function Lr(e, t) {
	if (!e.visible) return !1;
	let n = t.resolution;
	if (n < e.minResolution || n >= e.maxResolution) return !1;
	let r = t.zoom;
	return r > e.minZoom && r <= e.maxZoom;
}
// node_modules/quickselect/index.js
function Rr(e, t, n = 0, r = e.length - 1, i = Br) {
	for (; r > n;) {
		if (r - n > 600) {
			let a = r - n + 1, o = t - n + 1, s = Math.log(a), c = .5 * Math.exp(2 * s / 3), l = .5 * Math.sqrt(s * c * (a - c) / a) * (o - a / 2 < 0 ? -1 : 1);
			Rr(e, t, Math.max(n, Math.floor(t - o * c / a + l)), Math.min(r, Math.floor(t + (a - o) * c / a + l)), i);
		}
		let a = e[t], o = n, s = r;
		for (zr(e, n, t), i(e[r], a) > 0 && zr(e, n, r); o < s;) {
			for (zr(e, o, s), o++, s--; i(e[o], a) < 0;) o++;
			for (; i(e[s], a) > 0;) s--;
		}
		i(e[n], a) === 0 ? zr(e, n, s) : (s++, zr(e, s, r)), s <= t && (n = s + 1), t <= s && (r = s - 1);
	}
}
function zr(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function Br(e, t) {
	return e < t ? -1 : +(e > t);
}
// node_modules/rbush/index.js
var Vr = class {
	constructor(e = 9) {
		this._maxEntries = Math.max(4, e), this._minEntries = Math.max(2, Math.ceil(this._maxEntries * .4)), this.clear();
	}
	all() {
		return this._all(this.data, []);
	}
	search(e) {
		let t = this.data, n = [];
		if (!$r(e, t)) return n;
		let r = this.toBBox, i = [];
		for (; t;) {
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = t.leaf ? r(o) : o;
				$r(e, s) && (t.leaf ? n.push(o) : Qr(e, s) ? this._all(o, n) : i.push(o));
			}
			t = i.pop();
		}
		return n;
	}
	collides(e) {
		let t = this.data;
		if (!$r(e, t)) return !1;
		let n = [];
		for (; t;) {
			for (let r = 0; r < t.children.length; r++) {
				let i = t.children[r], a = t.leaf ? this.toBBox(i) : i;
				if ($r(e, a)) {
					if (t.leaf || Qr(e, a)) return !0;
					n.push(i);
				}
			}
			t = n.pop();
		}
		return !1;
	}
	load(e) {
		if (!(e && e.length)) return this;
		if (e.length < this._minEntries) {
			for (let t = 0; t < e.length; t++) this.insert(e[t]);
			return this;
		}
		let t = this._build(e.slice(), 0, e.length - 1, 0);
		if (!this.data.children.length) this.data = t;
		else if (this.data.height === t.height) this._splitRoot(this.data, t);
		else {
			if (this.data.height < t.height) {
				let e = this.data;
				this.data = t, t = e;
			}
			this._insert(t, this.data.height - t.height - 1, !0);
		}
		return this;
	}
	insert(e) {
		return e && this._insert(e, this.data.height - 1), this;
	}
	clear() {
		return this.data = ei([]), this;
	}
	remove(e, t) {
		if (!e) return this;
		let n = this.data, r = this.toBBox(e), i = [], a = [], o, s, c;
		for (; n || i.length;) {
			if (n || (n = i.pop(), s = i[i.length - 1], o = a.pop(), c = !0), n.leaf) {
				let r = Hr(e, n.children, t);
				if (r !== -1) return n.children.splice(r, 1), i.push(n), this._condense(i), this;
			}
			!c && !n.leaf && Qr(n, r) ? (i.push(n), a.push(o), o = 0, s = n, n = n.children[0]) : s ? (o++, n = s.children[o], c = !1) : n = null;
		}
		return this;
	}
	toBBox(e) {
		return e;
	}
	compareMinX(e, t) {
		return e.minX - t.minX;
	}
	compareMinY(e, t) {
		return e.minY - t.minY;
	}
	toJSON() {
		return this.data;
	}
	fromJSON(e) {
		return this.data = e, this;
	}
	_all(e, t) {
		let n = [];
		for (; e;) e.leaf ? t.push(...e.children) : n.push(...e.children), e = n.pop();
		return t;
	}
	_build(e, t, n, r) {
		let i = n - t + 1, a = this._maxEntries, o;
		if (i <= a) return o = ei(e.slice(t, n + 1)), Ur(o, this.toBBox), o;
		r || (r = Math.ceil(Math.log(i) / Math.log(a)), a = Math.ceil(i / a ** (r - 1))), o = ei([]), o.leaf = !1, o.height = r;
		let s = Math.ceil(i / a), c = s * Math.ceil(Math.sqrt(a));
		ti(e, t, n, c, this.compareMinX);
		for (let i = t; i <= n; i += c) {
			let t = Math.min(i + c - 1, n);
			ti(e, i, t, s, this.compareMinY);
			for (let n = i; n <= t; n += s) {
				let i = Math.min(n + s - 1, t);
				o.children.push(this._build(e, n, i, r - 1));
			}
		}
		return Ur(o, this.toBBox), o;
	}
	_chooseSubtree(e, t, n, r) {
		for (; r.push(t), !(t.leaf || r.length - 1 === n);) {
			let n = Infinity, r = Infinity, i;
			for (let a = 0; a < t.children.length; a++) {
				let o = t.children[a], s = Jr(o), c = Xr(e, o) - s;
				c < r ? (r = c, n = s < n ? s : n, i = o) : c === r && s < n && (n = s, i = o);
			}
			t = i || t.children[0];
		}
		return t;
	}
	_insert(e, t, n) {
		let r = n ? e : this.toBBox(e), i = [], a = this._chooseSubtree(r, this.data, t, i);
		for (a.children.push(e), Gr(a, r); t >= 0 && i[t].children.length > this._maxEntries;) this._split(i, t), t--;
		this._adjustParentBBoxes(r, i, t);
	}
	_split(e, t) {
		let n = e[t], r = n.children.length, i = this._minEntries;
		this._chooseSplitAxis(n, i, r);
		let a = this._chooseSplitIndex(n, i, r), o = ei(n.children.splice(a, n.children.length - a));
		o.height = n.height, o.leaf = n.leaf, Ur(n, this.toBBox), Ur(o, this.toBBox), t ? e[t - 1].children.push(o) : this._splitRoot(n, o);
	}
	_splitRoot(e, t) {
		this.data = ei([e, t]), this.data.height = e.height + 1, this.data.leaf = !1, Ur(this.data, this.toBBox);
	}
	_chooseSplitIndex(e, t, n) {
		let r, i = Infinity, a = Infinity;
		for (let o = t; o <= n - t; o++) {
			let t = Wr(e, 0, o, this.toBBox), s = Wr(e, o, n, this.toBBox), c = Zr(t, s), l = Jr(t) + Jr(s);
			c < i ? (i = c, r = o, a = l < a ? l : a) : c === i && l < a && (a = l, r = o);
		}
		return r || n - t;
	}
	_chooseSplitAxis(e, t, n) {
		let r = e.leaf ? this.compareMinX : Kr, i = e.leaf ? this.compareMinY : qr;
		this._allDistMargin(e, t, n, r) < this._allDistMargin(e, t, n, i) && e.children.sort(r);
	}
	_allDistMargin(e, t, n, r) {
		e.children.sort(r);
		let i = this.toBBox, a = Wr(e, 0, t, i), o = Wr(e, n - t, n, i), s = Yr(a) + Yr(o);
		for (let r = t; r < n - t; r++) {
			let t = e.children[r];
			Gr(a, e.leaf ? i(t) : t), s += Yr(a);
		}
		for (let r = n - t - 1; r >= t; r--) {
			let t = e.children[r];
			Gr(o, e.leaf ? i(t) : t), s += Yr(o);
		}
		return s;
	}
	_adjustParentBBoxes(e, t, n) {
		for (let r = n; r >= 0; r--) Gr(t[r], e);
	}
	_condense(e) {
		for (let t = e.length - 1, n; t >= 0; t--) e[t].children.length === 0 ? t > 0 ? (n = e[t - 1].children, n.splice(n.indexOf(e[t]), 1)) : this.clear() : Ur(e[t], this.toBBox);
	}
};
function Hr(e, t, n) {
	if (!n) return t.indexOf(e);
	for (let r = 0; r < t.length; r++) if (n(e, t[r])) return r;
	return -1;
}
function Ur(e, t) {
	Wr(e, 0, e.children.length, t, e);
}
function Wr(e, t, n, r, i) {
	i ||= ei(null), i.minX = Infinity, i.minY = Infinity, i.maxX = -Infinity, i.maxY = -Infinity;
	for (let a = t; a < n; a++) {
		let t = e.children[a];
		Gr(i, e.leaf ? r(t) : t);
	}
	return i;
}
function Gr(e, t) {
	return e.minX = Math.min(e.minX, t.minX), e.minY = Math.min(e.minY, t.minY), e.maxX = Math.max(e.maxX, t.maxX), e.maxY = Math.max(e.maxY, t.maxY), e;
}
function Kr(e, t) {
	return e.minX - t.minX;
}
function qr(e, t) {
	return e.minY - t.minY;
}
function Jr(e) {
	return (e.maxX - e.minX) * (e.maxY - e.minY);
}
function Yr(e) {
	return e.maxX - e.minX + (e.maxY - e.minY);
}
function Xr(e, t) {
	return (Math.max(t.maxX, e.maxX) - Math.min(t.minX, e.minX)) * (Math.max(t.maxY, e.maxY) - Math.min(t.minY, e.minY));
}
function Zr(e, t) {
	let n = Math.max(e.minX, t.minX), r = Math.max(e.minY, t.minY), i = Math.min(e.maxX, t.maxX), a = Math.min(e.maxY, t.maxY);
	return Math.max(0, i - n) * Math.max(0, a - r);
}
function Qr(e, t) {
	return e.minX <= t.minX && e.minY <= t.minY && t.maxX <= e.maxX && t.maxY <= e.maxY;
}
function $r(e, t) {
	return t.minX <= e.maxX && t.minY <= e.maxY && t.maxX >= e.minX && t.maxY >= e.minY;
}
function ei(e) {
	return {
		children: e,
		height: 1,
		leaf: !0,
		minX: Infinity,
		minY: Infinity,
		maxX: -Infinity,
		maxY: -Infinity
	};
}
function ti(e, t, n, r, i) {
	let a = [t, n];
	for (; a.length;) {
		if (n = a.pop(), t = a.pop(), n - t <= r) continue;
		let o = t + Math.ceil((n - t) / r / 2) * r;
		Rr(e, o, t, n, i), a.push(t, o, o, n);
	}
}
// node_modules/ol/color.js
var ni = [
	NaN,
	NaN,
	NaN,
	0
], ri;
function ii() {
	return ri ||= Oe(1, 1, void 0, {
		willReadFrequently: !0,
		desynchronized: !0
	}), ri;
}
var ai = /^rgba?\(\s*(\d+%?)\s+(\d+%?)\s+(\d+%?)(?:\s*\/\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, oi = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, si = /^rgba?\(\s*(\d+%)\s*,\s*(\d+%)\s*,\s*(\d+%)(?:\s*,\s*(\d+%|\d*\.\d+|[01]))?\s*\)$/i, ci = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
function li(e, t) {
	return e.endsWith("%") ? Number(e.substring(0, e.length - 1)) / t : Number(e);
}
function ui(e) {
	throw Error("failed to parse \"" + e + "\" as color");
}
function di(e) {
	if (e.toLowerCase().startsWith("rgb")) {
		let t = e.match(oi) || e.match(ai) || e.match(si);
		if (t) {
			let e = t[4], n = 100 / 255;
			return [
				D(li(t[1], n) + .5 | 0, 0, 255),
				D(li(t[2], n) + .5 | 0, 0, 255),
				D(li(t[3], n) + .5 | 0, 0, 255),
				e === void 0 ? 1 : D(li(e, 100), 0, 1)
			];
		}
		ui(e);
	}
	if (e.startsWith("#")) {
		if (ci.test(e)) {
			let t = e.substring(1), n = t.length <= 4 ? 1 : 2, r = [
				0,
				0,
				0,
				255
			];
			for (let e = 0, i = t.length; e < i; e += n) {
				let i = parseInt(t.substring(e, e + n), 16);
				n === 1 && (i += i << 4), r[e / n] = i;
			}
			return r[3] /= 255, r;
		}
		ui(e);
	}
	let t = ii();
	t.fillStyle = "#abcdef";
	let n = t.fillStyle;
	t.fillStyle = e, t.fillStyle === n && (t.fillStyle = "#fedcba", n = t.fillStyle, t.fillStyle = e, t.fillStyle === n && ui(e));
	let r = t.fillStyle;
	if (r.startsWith("#") || r.startsWith("rgba")) return di(r);
	t.clearRect(0, 0, 1, 1), t.fillRect(0, 0, 1, 1);
	let i = Array.from(t.getImageData(0, 0, 1, 1).data);
	return i[3] = Ee(i[3] / 255, 3), i;
}
function fi(e) {
	return typeof e == "string" ? e : Ti(e);
}
var pi = 1024, mi = {}, hi = 0;
function gi(e) {
	if (e.length === 4) return e;
	let t = e.slice();
	return t[3] = 1, t;
}
function _i(e) {
	return e > .0031308 ? e ** (1 / 2.4) * 269.025 - 14.025 : e * 3294.6;
}
function vi(e) {
	return e > .2068965 ? e ** 3 : (e - 4 / 29) * (108 / 841);
}
function yi(e) {
	return e > 10.314724 ? ((e + 14.025) / 269.025) ** 2.4 : e / 3294.6;
}
function bi(e) {
	return e > .0088564 ? e ** (1 / 3) : e / (108 / 841) + 4 / 29;
}
function xi(e) {
	let t = yi(e[0]), n = yi(e[1]), r = yi(e[2]), i = bi(t * .222488403 + n * .716873169 + r * .06060791), a = 500 * (bi(t * .452247074 + n * .399439023 + r * .148375274) - i), o = 200 * (i - bi(t * .016863605 + n * .117638439 + r * .865350722)), s = 180 / Math.PI * Math.atan2(o, a);
	return [
		116 * i - 16,
		Math.sqrt(a * a + o * o),
		s < 0 ? s + 360 : s,
		e[3]
	];
}
function Si(e) {
	let t = (e[0] + 16) / 116, n = e[1], r = e[2] * Math.PI / 180, i = vi(t), a = vi(t + n / 500 * Math.cos(r)), o = vi(t - n / 200 * Math.sin(r)), s = _i(a * 3.021973625 - i * 1.617392459 - o * .404875592), c = _i(a * -.943766287 + i * 1.916279586 + o * .027607165), l = _i(a * .069407491 - i * .22898585 + o * 1.159737864);
	return [
		D(s + .5 | 0, 0, 255),
		D(c + .5 | 0, 0, 255),
		D(l + .5 | 0, 0, 255),
		e[3]
	];
}
function Ci(e) {
	if (e === "none") return ni;
	if (mi.hasOwnProperty(e)) return mi[e];
	if (hi >= pi) {
		let e = 0;
		for (let t in mi) e++ & 3 || (delete mi[t], --hi);
	}
	let t = di(e);
	t.length !== 4 && ui(e);
	for (let n of t) isNaN(n) && ui(e);
	return mi[e] = t, ++hi, t;
}
function wi(e) {
	return Array.isArray(e) ? e : Ci(e);
}
function Ti(e) {
	let t = e[0];
	t != (t | 0) && (t = t + .5 | 0);
	let n = e[1];
	n != (n | 0) && (n = n + .5 | 0);
	let r = e[2];
	r != (r | 0) && (r = r + .5 | 0);
	let i = e[3] === void 0 ? 1 : Math.round(e[3] * 1e3) / 1e3;
	return "rgba(" + t + "," + n + "," + r + "," + i + ")";
}
// node_modules/ol/expr/expression.js
var Ei = 0, L = 1 << Ei++, R = 1 << Ei++, z = 1 << Ei++, B = 1 << Ei++, Di = 1 << Ei++, Oi = 1 << Ei++, ki = 2 ** Ei - 1, Ai = {
	[L]: "boolean",
	[R]: "number",
	[z]: "string",
	[B]: "color",
	[Di]: "number[]",
	[Oi]: "size"
}, ji = Object.keys(Ai).map(Number).sort(y);
function Mi(e) {
	return e in Ai;
}
function Ni(e) {
	let t = [];
	for (let n of ji) Pi(e, n) && t.push(Ai[n]);
	return t.length === 0 ? "untyped" : t.length < 3 ? t.join(" or ") : t.slice(0, -1).join(", ") + ", or " + t[t.length - 1];
}
function Pi(e, t) {
	return (e & t) === t;
}
function Fi(e, t) {
	return !!(e & t);
}
function Ii(e, t) {
	return e === t;
}
function V(e) {
	return e instanceof Error ? e.message : String(e);
}
var H = class {
	constructor(e, t) {
		if (!Mi(e)) throw Error(`literal expressions must have a specific type, got ${Ni(e)}`);
		this.type = e, this.value = t;
	}
}, Li = class {
	constructor(e, t, ...n) {
		this.type = e, this.operator = t, this.args = n;
	}
};
function Ri(e) {
	return {
		variables: /* @__PURE__ */ new Map(),
		properties: /* @__PURE__ */ new Map(),
		featureId: !1,
		geometryType: !1,
		mCoordinate: !1,
		mapState: !1,
		inputVariables: e
	};
}
function U(e, t, n) {
	switch (typeof e) {
		case "boolean":
			if (Ii(t, z)) return new H(z, e ? "true" : "false");
			if (!Pi(t, L)) throw Error(`got a boolean, but expected ${Ni(t)}`);
			return new H(L, e);
		case "number":
			if (Ii(t, Oi)) return new H(Oi, T(e));
			if (Ii(t, L)) return new H(L, !!e);
			if (Ii(t, z)) return new H(z, e.toString());
			if (!Pi(t, R)) throw Error(`got a number, but expected ${Ni(t)}`);
			return new H(R, e);
		case "string":
			if (Ii(t, B)) return new H(B, Ci(e));
			if (Ii(t, L)) return new H(L, !!e);
			if (!Pi(t, z)) throw Error(`got a string, but expected ${Ni(t)}`);
			return new H(z, e);
	}
	if (!Array.isArray(e)) throw Error("expression must be an array or a primitive value");
	if (e.length === 0) throw Error("empty expression");
	if (typeof e[0] == "string") return ra(e, t, n);
	for (let t of e) if (typeof t != "number") throw Error("expected an array of numbers");
	if (Ii(t, Oi)) {
		if (e.length !== 2) throw Error(`expected an array of two values for a size, got ${e.length}`);
		return new H(Oi, e);
	}
	if (Ii(t, B)) {
		if (e.length === 3) return new H(B, [...e, 1]);
		if (e.length === 4) return new H(B, e);
		throw Error(`expected an array of 3 or 4 values for a color, got ${e.length}`);
	}
	if (!Pi(t, Di)) throw Error(`got an array of numbers, but expected ${Ni(t)}`);
	return new H(Di, e);
}
var W = {
	Get: "get",
	Var: "var",
	Concat: "concat",
	GeometryType: "geometry-type",
	LineMetric: "line-metric",
	Any: "any",
	All: "all",
	Not: "!",
	Resolution: "resolution",
	Zoom: "zoom",
	Time: "time",
	Equal: "==",
	NotEqual: "!=",
	GreaterThan: ">",
	GreaterThanOrEqualTo: ">=",
	LessThan: "<",
	LessThanOrEqualTo: "<=",
	Multiply: "*",
	Divide: "/",
	Add: "+",
	Subtract: "-",
	Clamp: "clamp",
	Mod: "%",
	Pow: "^",
	Abs: "abs",
	Floor: "floor",
	Ceil: "ceil",
	Round: "round",
	Sin: "sin",
	Cos: "cos",
	Atan: "atan",
	Sqrt: "sqrt",
	Match: "match",
	Between: "between",
	Interpolate: "interpolate",
	InterpolateHcl: "interpolate-hcl",
	Coalesce: "coalesce",
	Case: "case",
	In: "in",
	Number: "number",
	String: "string",
	Array: "array",
	Color: "color",
	Id: "id",
	Band: "band",
	Palette: "palette",
	ToString: "to-string",
	Has: "has"
}, zi = {
	[W.Get]: q(G(1, Infinity), Bi),
	[W.Var]: Vi(),
	[W.Has]: q(G(1, Infinity), Bi),
	[W.Id]: q(Hi, Ki),
	[W.Concat]: q(G(2, Infinity), K(z)),
	[W.GeometryType]: q(Ui, Ki),
	[W.LineMetric]: q(Wi, Ki),
	[W.Resolution]: q(Gi, Ki),
	[W.Zoom]: q(Gi, Ki),
	[W.Time]: q(Gi, Ki),
	[W.Any]: q(G(2, Infinity), K(L)),
	[W.All]: q(G(2, Infinity), K(L)),
	[W.Not]: q(G(1, 1), K(L)),
	[W.Equal]: q(G(2, 2), Ji()),
	[W.NotEqual]: q(G(2, 2), Ji()),
	[W.GreaterThan]: q(G(2, 2), K(R)),
	[W.GreaterThanOrEqualTo]: q(G(2, 2), K(R)),
	[W.LessThan]: q(G(2, 2), K(R)),
	[W.LessThanOrEqualTo]: q(G(2, 2), K(R)),
	[W.Multiply]: q(G(2, Infinity), qi),
	[W.Coalesce]: q(G(2, Infinity), qi),
	[W.Divide]: q(G(2, 2), K(R)),
	[W.Add]: q(G(2, Infinity), K(R)),
	[W.Subtract]: q(G(2, 2), K(R)),
	[W.Clamp]: q(G(3, 3), K(R)),
	[W.Mod]: q(G(2, 2), K(R)),
	[W.Pow]: q(G(2, 2), K(R)),
	[W.Abs]: q(G(1, 1), K(R)),
	[W.Floor]: q(G(1, 1), K(R)),
	[W.Ceil]: q(G(1, 1), K(R)),
	[W.Round]: q(G(1, 1), K(R)),
	[W.Sin]: q(G(1, 1), K(R)),
	[W.Cos]: q(G(1, 1), K(R)),
	[W.Atan]: q(G(1, 2), K(R)),
	[W.Sqrt]: q(G(1, 1), K(R)),
	[W.Match]: q(G(4, Infinity), Xi, Zi),
	[W.Between]: q(G(3, 3), K(R)),
	[W.Interpolate]: q(G(6, Infinity), Xi, $i),
	[W.InterpolateHcl]: q(G(6, Infinity), Xi, Qi, $i),
	[W.Case]: q(G(3, Infinity), Yi, ea),
	[W.In]: q(G(2, 2), ta),
	[W.Number]: q(G(1, Infinity), K(ki)),
	[W.String]: q(G(1, Infinity), K(ki)),
	[W.Array]: q(G(1, Infinity), K(R)),
	[W.Color]: q(G(1, 4), K(R)),
	[W.Band]: q(G(1, 3), K(R)),
	[W.Palette]: q(G(2, 2), na),
	[W.ToString]: q(G(1, 1), K(L | R | z | B))
};
function Bi(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = e[a + 1];
		switch (typeof r) {
			case "number":
				i[a] = new H(R, r);
				break;
			case "string":
				i[a] = new H(z, r);
				break;
			default: throw Error(`expected a string key or numeric array index for a get operation, got ${r}`);
		}
		a === 0 && n.properties.set(String(r), t);
	}
	return i;
}
function Vi() {
	return function(e, t, n) {
		let r = e[1];
		if (typeof r != "string") throw Error("expected a string argument for var operation");
		let i = t, a = n.inputVariables?.[r];
		if (a !== void 0) {
			let e = U(a, ki, n);
			if (!(e instanceof H)) throw Error(`style variables should only be literal values (no expressions!), variable name: ${r}`);
			let o = e.type;
			if (typeof a == "string" && Fi(i, B) && !Fi(i, z) ? o = B : Array.isArray(a) && a.length === 2 && Fi(i, Oi) && !Fi(i, Di) && (o = Oi), i &= o, i === 0) throw Error(`the type expected from the var operator (${Ni(t)}) did not have any overlap with the type of the corresponding style variables (${Ni(o)}), variable name: ${r}`);
		}
		if (n.variables.has(r)) {
			let e = n.variables.get(r);
			if (i &= e, i === 0) throw Error(`a new type expected from the var operator (${Ni(t)}) did not have any overlap with the previous type expected for it (${Ni(e)}), variable name: ${r}`);
		}
		return n.variables.set(r, i), new Li(i, "var", new H(z, r));
	};
}
function Hi(e, t, n) {
	n.featureId = !0;
}
function Ui(e, t, n) {
	n.geometryType = !0;
}
function Wi(e, t, n) {
	n.mCoordinate = !0;
}
function Gi(e, t, n) {
	n.mapState = !0;
}
function Ki(e, t, n) {
	let r = e[0];
	if (e.length !== 1) throw Error(`expected no arguments for ${r} operation`);
	return [];
}
function G(e, t) {
	return function(n, r, i) {
		let a = n[0], o = n.length - 1;
		if (e === t) {
			if (o !== e) throw Error(`expected ${e} argument${e === 1 ? "" : "s"} for ${a}, got ${o}`);
		} else if (o < e || o > t) {
			let n = t === Infinity ? `${e} or more` : `${e} to ${t}`;
			throw Error(`expected ${n} arguments for ${a}, got ${o}`);
		}
	};
}
function qi(e, t, n) {
	let r = e.length - 1, i = Array(r);
	for (let a = 0; a < r; ++a) {
		let r = U(e[a + 1], t, n);
		i[a] = r;
	}
	return i;
}
function K(e) {
	return function(t, n, r) {
		let i = t.length - 1, a = Array(i);
		for (let n = 0; n < i; ++n) {
			let i = U(t[n + 1], e, r);
			a[n] = i;
		}
		return a;
	};
}
function Ji() {
	return function(e, t, n) {
		let r = e[0], i = e.length - 1, a = Array(i), o = ki;
		for (let t = 0; t < i; ++t) {
			let r = U(e[t + 1], o, n);
			o &= r.type;
		}
		if (o === 0) throw Error(`no common type was found among the arguments of ${r}`);
		for (let t = 0; t < i; ++t) {
			let r = U(e[t + 1], o, n);
			a[t] = r;
		}
		return a;
	};
}
function Yi(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 0) throw Error(`expected an odd number of arguments for ${r}, got ${i} instead`);
}
function Xi(e, t, n) {
	let r = e[0], i = e.length - 1;
	if (i % 2 == 1) throw Error(`expected an even number of arguments for operation ${r}, got ${i} instead`);
}
function Zi(e, t, n) {
	let r = e.length - 1, i = U(e[e.length - 1], t, n), a = z | R | L, o = Array(r - 2);
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = U(e[t + 2], a, n);
			a &= r.type;
		} catch (e) {
			let n = V(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		if (a === 0) throw Error("no common type was found among the arguments of match expression");
	}
	for (let t = 0; t < r - 2; t += 2) {
		try {
			let r = U(e[t + 2], a, n);
			o[t] = r;
		} catch (e) {
			let n = V(e);
			throw Error(`failed to parse argument ${t + 1} of match expression: ${n}`);
		}
		try {
			let r = U(e[t + 3], i.type, n);
			o[t + 1] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 2} of match expression: ${V(e)}`);
		}
	}
	return [
		U(e[1], a, n),
		...o,
		i
	];
}
function Qi(e, t, n) {
	if (!Pi(t, B)) throw Error(`the ${e[0]} operator can only return a color, got ${Ni(t)}`);
}
function $i(e, t, n) {
	let r = e[1], i;
	switch (r[0]) {
		case "linear":
			i = 1;
			break;
		case "exponential":
			let e = r[1];
			if (typeof e != "number" || e <= 0) throw Error(`expected a number base for exponential interpolation, got ${JSON.stringify(e)} instead`);
			i = e;
			break;
		default: throw Error(`invalid interpolation type: ${JSON.stringify(r)}`);
	}
	let a = new H(R, i), o;
	try {
		o = U(e[2], R, n);
	} catch (e) {
		throw Error(`failed to parse argument 1 in interpolate expression: ${V(e)}`);
	}
	let s = Array(e.length - 3);
	for (let r = 0; r < s.length; r += 2) {
		try {
			let t = U(e[r + 3], R, n);
			s[r] = t;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 2} for interpolate expression: ${V(e)}`);
		}
		try {
			let i = U(e[r + 4], t, n);
			s[r + 1] = i;
		} catch (e) {
			throw Error(`failed to parse argument ${r + 3} for interpolate expression: ${V(e)}`);
		}
	}
	return [
		a,
		o,
		...s
	];
}
function ea(e, t, n) {
	let r = U(e[e.length - 1], t, n), i = Array(e.length - 1);
	for (let t = 0; t < i.length - 1; t += 2) {
		try {
			let r = U(e[t + 1], L, n);
			i[t] = r;
		} catch (e) {
			throw Error(`failed to parse argument ${t} of case expression: ${V(e)}`);
		}
		try {
			let a = U(e[t + 2], r.type, n);
			i[t + 1] = a;
		} catch (e) {
			throw Error(`failed to parse argument ${t + 1} of case expression: ${V(e)}`);
		}
	}
	return i[i.length - 1] = r, i;
}
function ta(e, t, n) {
	let r = e[2];
	if (!Array.isArray(r)) throw Error("the second argument for the \"in\" operator must be an array");
	let i;
	if (r[0] === "literal") {
		if (r = r[1], !Array.isArray(r)) throw Error("failed to parse \"in\" expression: the literal operator must be followed by an array");
	} else if (typeof r[0] == "string") throw Error("for the \"in\" operator, a string array should be wrapped in a \"literal\" operator to disambiguate from expressions");
	i = typeof r[0] == "string" ? z : R;
	let a = Array(r.length);
	for (let e = 0; e < a.length; e++) try {
		let t = U(r[e], i, n);
		a[e] = t;
	} catch (t) {
		throw Error(`failed to parse haystack item ${e} for "in" expression: ${V(t)}`);
	}
	return [U(e[1], i, n), ...a];
}
function na(e, t, n) {
	let r;
	try {
		r = U(e[1], R, n);
	} catch (e) {
		throw Error(`failed to parse first argument in palette expression: ${V(e)}`);
	}
	let i = e[2];
	if (!Array.isArray(i)) throw Error("the second argument of palette must be an array");
	let a = Array(i.length);
	for (let e = 0; e < a.length; e++) {
		let t;
		try {
			t = U(i[e], B, n);
		} catch (t) {
			throw Error(`failed to parse color at index ${e} in palette expression: ${V(t)}`);
		}
		if (!(t instanceof H)) throw Error(`the palette color at index ${e} must be a literal value`);
		a[e] = t;
	}
	return [r, ...a];
}
function q(...e) {
	return function(t, n, r) {
		let i = t[0], a = [];
		for (let i = 0; i < e.length; i++) {
			let o = e[i](t, n, r);
			if (i == e.length - 1) {
				if (!o) throw Error("expected last argument validator to return the parsed args");
				a = o;
			}
		}
		return new Li(n, i, ...a);
	};
}
function ra(e, t, n) {
	let r = e[0], i = zi[r];
	if (!i) throw Error(`unknown operator: ${r}`);
	return i(e, t, n);
}
function ia(e) {
	if (!e) return "";
	let t = e.getType();
	switch (t) {
		case "Point":
		case "LineString":
		case "Polygon": return t;
		case "MultiPoint":
		case "MultiLineString":
		case "MultiPolygon": return t.substring(5);
		case "Circle": return "Polygon";
		case "GeometryCollection": return ia(e.getGeometries()[0]);
		default: return "";
	}
}
// node_modules/ol/expr/cpu.js
function aa() {
	return {
		variables: {},
		properties: {},
		resolution: NaN,
		featureId: null,
		geometryType: ""
	};
}
function oa(e, t, n) {
	return J(U(e, t, n), n);
}
function J(e, t) {
	if (e instanceof H) {
		if (e.type === B && typeof e.value == "string") {
			let t = Ci(e.value);
			return function() {
				return t;
			};
		}
		return function() {
			return e.value;
		};
	}
	let n = e.operator;
	switch (n) {
		case W.Number:
		case W.String:
		case W.Coalesce: return la(e, t);
		case W.Get:
		case W.Var:
		case W.Has: return ua(e, t);
		case W.Id: return (e) => e.featureId ?? "";
		case W.GeometryType: return (e) => e.geometryType;
		case W.Concat: {
			let n = e.args.map((e) => J(e, t));
			return (e) => "".concat(...n.map((t) => (t(e) ?? "").toString()));
		}
		case W.Resolution: return (e) => e.resolution;
		case W.Any:
		case W.All:
		case W.Between:
		case W.In:
		case W.Not: return fa(e, t);
		case W.Equal:
		case W.NotEqual:
		case W.LessThan:
		case W.LessThanOrEqualTo:
		case W.GreaterThan:
		case W.GreaterThanOrEqualTo: return da(e, t);
		case W.Multiply:
		case W.Divide:
		case W.Add:
		case W.Subtract:
		case W.Clamp:
		case W.Mod:
		case W.Pow:
		case W.Abs:
		case W.Floor:
		case W.Ceil:
		case W.Round:
		case W.Sin:
		case W.Cos:
		case W.Atan:
		case W.Sqrt: return pa(e, t);
		case W.Case: return ma(e, t);
		case W.Match: return ha(e, t);
		case W.Interpolate:
		case W.InterpolateHcl: return ga(e, t);
		case W.ToString: return _a(e, t);
		case W.Array: return sa(e, t);
		case W.Color: return ca(e, t);
		default: throw Error(`Unsupported operator ${n}`);
	}
}
function sa(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = J(e.args[i], t);
	if (e.type === B && (n === 3 || n === 4)) {
		let e = n === 4 ? r[3] : null;
		return (t) => [
			r[0](t) * 255,
			r[1](t) * 255,
			r[2](t) * 255,
			e ? e(t) : 1
		];
	}
	return (e) => {
		let t = Array(n);
		for (let i = 0; i < n; ++i) t[i] = r[i](e);
		return t;
	};
}
function ca(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = J(e.args[i], t);
	if (n < 3) {
		let e = n === 2 ? r[1] : null;
		return (t) => {
			let n = r[0](t);
			return [
				n,
				n,
				n,
				e ? e(t) : 1
			];
		};
	}
	let i = n === 4 ? r[3] : null;
	return (e) => [
		r[0](e),
		r[1](e),
		r[2](e),
		i ? i(e) : 1
	];
}
function la(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = J(e.args[n], t);
	switch (n) {
		case W.Coalesce: return (e) => {
			for (let t = 0; t < r; ++t) {
				let n = i[t](e);
				if (n != null) return n;
			}
			throw Error("Expected one of the values to be non-null");
		};
		case W.Number:
		case W.String: return (e) => {
			for (let t = 0; t < r; ++t) {
				let r = i[t](e);
				if (typeof r === n) return r;
			}
			throw Error(`Expected one of the values to be a ${n}`);
		};
		default: throw Error(`Unsupported assertion operator ${n}`);
	}
}
function ua(e, t) {
	let n = e.args[0].value;
	switch (e.operator) {
		case W.Get: return (t) => {
			let r = e.args, i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				i = i[t];
			}
			return i;
		};
		case W.Var: return (e) => e.variables[n];
		case W.Has: return (t) => {
			let r = e.args;
			if (!(n in t.properties)) return !1;
			let i = t.properties[n];
			for (let e = 1, t = r.length; e < t; ++e) {
				let t = r[e].value;
				if (!i || !Object.hasOwn(i, t)) return !1;
				i = i[t];
			}
			return !0;
		};
		default: throw Error(`Unsupported accessor operator ${e.operator}`);
	}
}
function da(e, t) {
	let n = e.operator, r = J(e.args[0], t), i = J(e.args[1], t);
	switch (n) {
		case W.Equal: return (e) => r(e) === i(e);
		case W.NotEqual: return (e) => r(e) !== i(e);
		case W.LessThan: return (e) => r(e) < i(e);
		case W.LessThanOrEqualTo: return (e) => r(e) <= i(e);
		case W.GreaterThan: return (e) => r(e) > i(e);
		case W.GreaterThanOrEqualTo: return (e) => r(e) >= i(e);
		default: throw Error(`Unsupported comparison operator ${n}`);
	}
}
function fa(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = J(e.args[n], t);
	switch (n) {
		case W.Any: return (e) => {
			for (let t = 0; t < r; ++t) if (i[t](e)) return !0;
			return !1;
		};
		case W.All: return (e) => {
			for (let t = 0; t < r; ++t) if (!i[t](e)) return !1;
			return !0;
		};
		case W.Between: return (e) => {
			let t = i[0](e), n = i[1](e), r = i[2](e);
			return t >= n && t <= r;
		};
		case W.In: return (e) => {
			let t = i[0](e);
			for (let n = 1; n < r; ++n) if (t === i[n](e)) return !0;
			return !1;
		};
		case W.Not: return (e) => !i[0](e);
		default: throw Error(`Unsupported logical operator ${n}`);
	}
}
function pa(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = J(e.args[n], t);
	switch (n) {
		case W.Multiply: return (e) => {
			let t = 1;
			for (let n = 0; n < r; ++n) t *= i[n](e);
			return t;
		};
		case W.Divide: return (e) => i[0](e) / i[1](e);
		case W.Add: return (e) => {
			let t = 0;
			for (let n = 0; n < r; ++n) t += i[n](e);
			return t;
		};
		case W.Subtract: return (e) => i[0](e) - i[1](e);
		case W.Clamp: return (e) => {
			let t = i[0](e), n = i[1](e);
			if (t < n) return n;
			let r = i[2](e);
			return t > r ? r : t;
		};
		case W.Mod: return (e) => i[0](e) % i[1](e);
		case W.Pow: return (e) => i[0](e) ** +i[1](e);
		case W.Abs: return (e) => Math.abs(i[0](e));
		case W.Floor: return (e) => Math.floor(i[0](e));
		case W.Ceil: return (e) => Math.ceil(i[0](e));
		case W.Round: return (e) => Math.round(i[0](e));
		case W.Sin: return (e) => Math.sin(i[0](e));
		case W.Cos: return (e) => Math.cos(i[0](e));
		case W.Atan: return r === 2 ? (e) => Math.atan2(i[0](e), i[1](e)) : (e) => Math.atan(i[0](e));
		case W.Sqrt: return (e) => Math.sqrt(i[0](e));
		default: throw Error(`Unsupported numeric operator ${n}`);
	}
}
function ma(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = J(e.args[i], t);
	return (e) => {
		for (let t = 0; t < n - 1; t += 2) if (r[t](e)) return r[t + 1](e);
		return r[n - 1](e);
	};
}
function ha(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = J(e.args[i], t);
	return (e) => {
		let t = r[0](e);
		for (let i = 1; i < n - 1; i += 2) if (t === r[i](e)) return r[i + 1](e);
		return r[n - 1](e);
	};
}
function ga(e, t) {
	let n = e.args.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = J(e.args[i], t);
	let i = e.operator === W.InterpolateHcl ? ba : ya;
	return (e) => {
		let t = r[0](e), a = r[1](e), o, s;
		for (let c = 2; c < n; c += 2) {
			let n = r[c](e), l = r[c + 1](e), u = Array.isArray(l);
			if (u && (l = gi(l)), n >= a) return c === 2 ? l : u ? i(t, a, o, s, n, l) : va(t, a, o, s, n, l);
			o = n, s = l;
		}
		return s;
	};
}
function _a(e, t) {
	let n = e.operator, r = e.args.length, i = Array(r);
	for (let n = 0; n < r; ++n) i[n] = J(e.args[n], t);
	switch (n) {
		case W.ToString: return (t) => {
			let n = i[0](t);
			return e.args[0].type === B ? Ti(n) : n.toString();
		};
		default: throw Error(`Unsupported convert operator ${n}`);
	}
}
function va(e, t, n, r, i, a) {
	let o = i - n;
	if (o === 0) return r;
	let s = t - n;
	return r + (e === 1 ? s / o : (e ** +s - 1) / (e ** +o - 1)) * (a - r);
}
function ya(e, t, n, r, i, a) {
	return i - n === 0 ? r : [
		va(e, t, n, r[0], i, a[0]),
		va(e, t, n, r[1], i, a[1]),
		va(e, t, n, r[2], i, a[2]),
		va(e, t, n, r[3], i, a[3])
	];
}
function ba(e, t, n, r, i, a) {
	if (i - n === 0) return r;
	let o = xi(r), s = xi(a), c = s[2] - o[2];
	return c > 180 ? c -= 360 : c < -180 && (c += 360), Si([
		va(e, t, n, o[0], i, s[0]),
		va(e, t, n, o[1], i, s[1]),
		o[2] + va(e, t, n, 0, i, c),
		va(e, t, n, r[3], i, a[3])
	]);
}
// node_modules/ol/ImageState.js
var Y = {
	IDLE: 0,
	LOADING: 1,
	LOADED: 2,
	ERROR: 3,
	EMPTY: 4
}, xa = class {
	constructor() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0, this.maxCacheSize_ = 1024;
	}
	clear() {
		this.cache_ = {}, this.patternCache_ = {}, this.cacheSize_ = 0;
	}
	canExpireCache() {
		return this.cacheSize_ > this.maxCacheSize_;
	}
	expire() {
		if (this.canExpireCache()) {
			let e = 0;
			for (let t in this.cache_) {
				let n = this.cache_[t];
				!(e++ & 3) && !n.hasListener() && (delete this.cache_[t], delete this.patternCache_[t], --this.cacheSize_);
			}
		}
	}
	get(e, t) {
		let n = Sa(e, t);
		return n in this.cache_ ? this.cache_[n] : null;
	}
	getPattern(e, t) {
		let n = Sa(e, t);
		return n in this.patternCache_ ? this.patternCache_[n] : null;
	}
	set(e, t, n, r) {
		let i = Sa(e, t), a = i in this.cache_;
		if (n && (this.cache_[i] = n), r && n) {
			if (n.getImageState() === Y.IDLE && n.load(), n.getImageState() === Y.LOADING) n.ready().then(() => {
				let e = pe().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			});
			else {
				let e = pe().createPattern(n.getImage(1), "repeat");
				e && (this.patternCache_[i] = e);
			}
		}
		a || ++this.cacheSize_;
	}
	setSize(e) {
		this.maxCacheSize_ = e, this.expire();
	}
};
function Sa(e, t) {
	let n = t ? wi(t) : "null";
	return e + ":" + n;
}
var X = new xa(), Ca = null, wa = class extends ae {
	constructor(e, t, n, r, i) {
		super(), this.hitDetectionImage_ = null, this.image_ = e, this.crossOrigin_ = n?.crossOrigin ?? null, this.referrerPolicy_ = n?.referrerPolicy, this.canvas_ = {}, this.color_ = i, this.imageState_ = r === void 0 ? Y.IDLE : r, this.size_ = e && e.width && e.height ? [e.width, e.height] : null, this.src_ = t, this.tainted_, this.ready_ = null;
	}
	initializeImage_() {
		this.image_ = new Image(), this.crossOrigin_ !== null && (this.image_.crossOrigin = this.crossOrigin_), this.referrerPolicy_ !== void 0 && (this.image_.referrerPolicy = this.referrerPolicy_);
	}
	isTainted_() {
		if (this.tainted_ === void 0 && this.imageState_ === Y.LOADED) {
			let e = this.image_;
			if (!e) return !1;
			Ca ||= Oe(1, 1, void 0, { willReadFrequently: !0 }), Ca.drawImage(e, 0, 0);
			try {
				Ca.getImageData(0, 0, 1, 1), this.tainted_ = !1;
			} catch {
				Ca = null, this.tainted_ = !0;
			}
		}
		return this.tainted_ === !0;
	}
	dispatchChangeEvent_() {
		this.dispatchEvent(C.CHANGE);
	}
	handleImageError_() {
		this.imageState_ = Y.ERROR, this.dispatchChangeEvent_();
	}
	handleImageLoad_() {
		this.imageState_ = Y.LOADED;
		let e = this.image_;
		e && "width" in e && "height" in e && (this.size_ = [e.width, e.height]), this.dispatchChangeEvent_();
	}
	getImage(e) {
		this.image_ || this.initializeImage_(), this.replaceColor_(e);
		let t = this.image_;
		return this.canvas_[e] ? this.canvas_[e] : t;
	}
	setImage(e) {
		this.image_ = e;
	}
	getPixelRatio(e) {
		return this.replaceColor_(e), this.canvas_[e] ? e : 1;
	}
	getImageState() {
		return this.imageState_;
	}
	getHitDetectionImage() {
		if (this.image_ || this.initializeImage_(), !this.hitDetectionImage_) {
			if (this.isTainted_()) {
				let e = this.size_;
				if (!e) return this.image_;
				let t = e[0], n = e[1], r = Oe(t, n);
				r.fillRect(0, 0, t, n), this.hitDetectionImage_ = r.canvas;
			} else this.hitDetectionImage_ = this.image_;
		}
		return this.hitDetectionImage_;
	}
	getSize() {
		return this.size_;
	}
	getSrc() {
		return this.src_;
	}
	load() {
		if (this.imageState_ === Y.IDLE) {
			this.image_ || this.initializeImage_(), this.imageState_ = Y.LOADING;
			try {
				this.src_ !== void 0 && (this.image_.src = this.src_);
			} catch {
				this.handleImageError_();
			}
			this.image_ instanceof HTMLImageElement && Fe(this.image_, this.src_).then((e) => {
				this.image_ = e, this.handleImageLoad_();
			}).catch(this.handleImageError_.bind(this));
		}
	}
	replaceColor_(e) {
		if (!this.color_ || this.canvas_[e] || this.imageState_ !== Y.LOADED) return;
		let t = this.image_;
		if (!t) return;
		let n = Oe(Math.ceil(t.width * e), Math.ceil(t.height * e)), r = n.canvas;
		n.scale(e, e), n.drawImage(t, 0, 0), n.globalCompositeOperation = "multiply", n.fillStyle = fi(this.color_), n.fillRect(0, 0, r.width / e, r.height / e), n.globalCompositeOperation = "destination-in", n.drawImage(t, 0, 0), this.canvas_[e] = r;
	}
	ready() {
		return this.ready_ ||= new Promise((e) => {
			if (this.imageState_ === Y.LOADED || this.imageState_ === Y.ERROR) e();
			else {
				let t = () => {
					(this.imageState_ === Y.LOADED || this.imageState_ === Y.ERROR) && (this.removeEventListener(C.CHANGE, t), e());
				};
				this.addEventListener(C.CHANGE, t);
			}
		}), this.ready_;
	}
};
function Ta(e, t, n, r, i, a) {
	let o = t === void 0 ? void 0 : X.get(t, i);
	return o || (o = new wa(e, e && "src" in e ? e.src || void 0 : t, n, r, i), t !== void 0 && X.set(t, i, o, a)), a && o && t !== void 0 && !X.getPattern(t, i) && X.set(t, i, o, a), o;
}
// node_modules/ol/colorlike.js
function Ea(e) {
	return e ? Array.isArray(e) ? Ti(e) : typeof e == "object" && "src" in e ? Da(e) : e : null;
}
function Da(e) {
	if (!e.offset || !e.size) return X.getPattern(e.src, e.color ?? null);
	let t = e.src + ":" + e.offset, n = X.getPattern(t, e.color ?? null);
	if (n) return n;
	let r = X.get(e.src, null);
	if (!r || r.getImageState() !== Y.LOADED) return null;
	let i = Oe(e.size[0], e.size[1]);
	return i.drawImage(r.getImage(1), e.offset[0], e.offset[1], e.size[0], e.size[1], 0, 0, e.size[0], e.size[1]), Ta(i.canvas, t, {}, Y.LOADED, e.color ?? null, !0), X.getPattern(t, e.color ?? null);
}
// node_modules/ol/render/canvas.js
var Oa = "10px sans-serif", ka = "#000", Aa = "round", ja = [], Ma = "round", Na = "#000", Pa = "center", Fa = "middle", Ia = [
	0,
	0,
	0,
	0
], La = new i(), Ra = null, za, Ba = {}, Va = /* @__PURE__ */ new Set([
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
	"emoji",
	"math",
	"fangsong"
]);
function Ha(e, t, n) {
	return `${e} ${t} 16px "${n}"`;
}
var Ua = (function() {
	let e, t;
	async function n(e) {
		await t.ready;
		let n = Hn(e);
		if (!n) return !1;
		let r = n.families[0].toLowerCase(), i = n.weight, a = [];
		return t.forEach((e) => {
			let t = e.family.replace(/^['"]|['"]$/g, "").toLowerCase(), o = Vn[e.weight] || e.weight;
			t === r && e.style === n.style && o == i && a.push(e);
		}), a.length !== 0 && (await Promise.all(a.map((e) => e.load().then(() => !0, () => !1)))).some((e) => e);
	}
	async function r() {
		await t.ready;
		let i = !0, a = La.getProperties(), o = Object.keys(a).filter((e) => a[e] < 100);
		for (let e = o.length - 1; e >= 0; --e) {
			let t = o[e], r = a[t];
			r < 100 && (await n(t) ? (ce(Ba), La.set(t, 100)) : (r += 10, La.set(t, r, !0), r < 100 && (i = !1)));
		}
		e = void 0, i || (e = setTimeout(r, 100));
	}
	return async function(n) {
		t ||= re ? self.fonts : document.fonts;
		let i = Hn(n);
		if (!i) return;
		let a = i.families, o = !1;
		for (let e of a) {
			if (Va.has(e)) continue;
			let t = Ha(i.style, i.weight, e);
			La.get(t) === void 0 && (La.set(t, 0, !0), o = !0);
		}
		o && (clearTimeout(e), e = setTimeout(r, 100));
	};
})(), Wa = (function() {
	let e;
	return function(t) {
		let n = Ba[t];
		if (n == null) {
			if (re) {
				let e = Hn(t), r = Ga(t, "Žg");
				n = (!e || isNaN(Number(e.lineHeight)) ? 1.2 : Number(e.lineHeight)) * (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent);
			} else e || (e = document.createElement("div"), e.innerHTML = "M", e.style.minHeight = "0", e.style.maxHeight = "none", e.style.height = "auto", e.style.padding = "0", e.style.border = "none", e.style.position = "absolute", e.style.display = "block", e.style.left = "-99999px"), e.style.font = t, document.body.appendChild(e), n = e.offsetHeight, document.body.removeChild(e);
			Ba[t] = n;
		}
		return n;
	};
})();
function Ga(e, t) {
	return Ra ||= Oe(1, 1), e != za && (Ra.font = e, za = Ra.font), Ra.measureText(t);
}
function Ka(e, t) {
	return Ga(e, t).width;
}
function qa(e, t, n) {
	if (t in n) return n[t];
	let r = t.split("\n").reduce((t, n) => Math.max(t, Ka(e, n)), 0);
	return n[t] = r, r;
}
function Ja(e, t) {
	let n = [], r = [], i = [], a = 0, o = 0, s = 0, c = 0;
	for (let l = 0, u = t.length; l <= u; l += 2) {
		let d = t[l];
		if (d === "\n" || l === u) {
			a = Math.max(a, o), i.push(o), o = 0, s += c, c = 0;
			continue;
		}
		let f = t[l + 1] || e.font, p = Ka(f, d);
		n.push(p), o += p;
		let m = Wa(f);
		r.push(m), c = Math.max(c, m);
	}
	return {
		width: a,
		height: s,
		widths: n,
		heights: r,
		lineWidths: i
	};
}
function Ya(e, t, n, r, i, a, o, s, c, l, u) {
	e.save(), n !== 1 && (e.globalAlpha === void 0 ? e.globalAlpha = function(e) {
		return e.globalAlpha *= n;
	} : e.globalAlpha *= n), t && e.transform.apply(e, t), r.contextInstructions ? (e.translate(c, l), e.scale(u[0], u[1]), Xa(r, e)) : u[0] < 0 || u[1] < 0 ? (e.translate(c, l), e.scale(u[0], u[1]), e.drawImage(r, i, a, o, s, 0, 0, o, s)) : e.drawImage(r, i, a, o, s, c, l, o * u[0], s * u[1]), e.restore();
}
function Xa(e, t) {
	let n = t, r = e.contextInstructions;
	for (let e = 0, t = r.length; e < t; e += 2) if (Array.isArray(r[e + 1])) n[r[e]].apply(n, r[e + 1]);
	else {
		let t = r[e];
		n[t] = r[e + 1];
	}
}
// node_modules/ol/style/Image.js
var Za = class e {
	constructor(e) {
		this.opacity_ = e.opacity, this.rotateWithView_ = e.rotateWithView, this.rotation_ = e.rotation, this.scale_ = e.scale, this.scaleArray_ = T(e.scale), this.displacement_ = e.displacement, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			opacity: this.getOpacity(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getOpacity() {
		return this.opacity_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getDisplacement() {
		return this.displacement_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	getAnchor() {
		return O();
	}
	getImage(e) {
		return O();
	}
	getHitDetectionImage() {
		return O();
	}
	getPixelRatio(e) {
		return 1;
	}
	getImageState() {
		return O();
	}
	getImageSize() {
		return O();
	}
	getOrigin() {
		return O();
	}
	getSize() {
		return O();
	}
	setDisplacement(e) {
		this.displacement_ = e;
	}
	setOpacity(e) {
		this.opacity_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = T(e);
	}
	listenImageChange(e) {
		O();
	}
	load() {
		O();
	}
	unlistenImageChange(e) {
		O();
	}
	ready() {
		return Promise.resolve();
	}
}, Qa = class e extends Za {
	constructor(e) {
		super({
			opacity: 1,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			scale: e.scale === void 0 ? 1 : e.scale,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		}), this.hitDetectionCanvas_ = null, this.fill_ = e.fill === void 0 ? null : e.fill, this.origin_ = [0, 0], this.points_ = e.points, this.radius = e.radius, this.radius2_ = e.radius2, this.angle_ = e.angle === void 0 ? 0 : e.angle, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.size_, this.renderOptions_, this.imageState_ = this.fill_ && this.fill_.loading() ? Y.LOADING : Y.LOADED, this.imageState_ === Y.LOADING && this.ready().then(() => this.imageState_ = Y.LOADED), this.render();
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			points: this.getPoints(),
			radius: this.getRadius(),
			radius2: this.getRadius2(),
			angle: this.getAngle(),
			stroke: this.getStroke()?.clone(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			scale: Array.isArray(t) ? t.slice() : t,
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
	getAnchor() {
		let e = this.size_, t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] / 2 - t[0] / n[0], e[1] / 2 + t[1] / n[1]];
	}
	getAngle() {
		return this.angle_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e, this.render();
	}
	getHitDetectionImage() {
		return this.hitDetectionCanvas_ ||= this.createHitDetectionCanvas_(this.renderOptions_), this.hitDetectionCanvas_;
	}
	getImage(e) {
		let t = this.fill_?.getKey(), n = `${e},${this.angle_},${this.radius},${this.radius2_},${this.points_},${t}` + Object.values(this.renderOptions_).join(","), r = X.get(n, null)?.getImage(1);
		if (!r) {
			let t = this.renderOptions_, i = Math.ceil(t.size * e), a = Oe(i, i);
			this.draw_(t, a, e), r = a.canvas;
			let o = new wa(r, void 0, {}, Y.LOADED, null);
			X.set(n, null, o), createImageBitmap(r).then((e) => {
				o.setImage(e);
			});
		}
		return r;
	}
	getPixelRatio(e) {
		return e;
	}
	getImageSize() {
		return this.size_;
	}
	getImageState() {
		return this.imageState_;
	}
	getOrigin() {
		return this.origin_;
	}
	getPoints() {
		return this.points_;
	}
	getRadius() {
		return this.radius;
	}
	setRadius(e) {
		this.radius !== e && (this.radius = e, this.render());
	}
	getRadius2() {
		return this.radius2_;
	}
	setRadius2(e) {
		this.radius2_ !== e && (this.radius2_ = e, this.render());
	}
	getSize() {
		return this.size_;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e, this.render();
	}
	listenImageChange(e) {}
	load() {}
	unlistenImageChange(e) {}
	calculateLineJoinSize_(e, t, n) {
		if (t === 0 || this.points_ === Infinity || e !== "bevel" && e !== "miter") return t;
		let r = this.radius, i = this.radius2_ === void 0 ? r : this.radius2_;
		if (r < i) {
			let e = r;
			r = i, i = e;
		}
		let a = this.radius2_ === void 0 ? this.points_ : this.points_ * 2, o = 2 * Math.PI / a, s = i * Math.sin(o), c = Math.sqrt(i * i - s * s), l = r - c, u = Math.sqrt(s * s + l * l), d = u / s;
		if (e === "miter" && d <= n) return d * t;
		let f = t / 2 / d, p = t / 2 * (l / u), m = Math.sqrt((r + f) * (r + f) + p * p) - r;
		if (this.radius2_ === void 0 || e === "bevel") return m * 2;
		let h = r * Math.sin(o), g = Math.sqrt(r * r - h * h), _ = i - g, v = Math.sqrt(h * h + _ * _) / h;
		if (v <= n) {
			let e = v * t / 2 - i - r;
			return 2 * Math.max(m, e);
		}
		return m * 2;
	}
	createRenderOptions() {
		let e = Aa, t = Ma, n = 0, r = null, i = 0, a, o = 0;
		this.stroke_ && (a = Ea(this.stroke_.getColor() ?? "#000"), o = this.stroke_.getWidth() ?? 1, r = this.stroke_.getLineDash(), i = this.stroke_.getLineDashOffset() ?? 0, t = this.stroke_.getLineJoin() ?? "round", e = this.stroke_.getLineCap() ?? "round", n = this.stroke_.getMiterLimit() ?? 10);
		let s = this.calculateLineJoinSize_(t, o, n), c = Math.max(this.radius, this.radius2_ || 0), l = Math.ceil(2 * c + s);
		return {
			strokeStyle: a,
			strokeWidth: o,
			size: l,
			lineCap: e,
			lineDash: r,
			lineDashOffset: i,
			lineJoin: t,
			miterLimit: n
		};
	}
	render() {
		this.renderOptions_ = this.createRenderOptions();
		let e = this.renderOptions_.size;
		this.hitDetectionCanvas_ = null, this.size_ = [e, e];
	}
	draw_(e, t, n) {
		if (t.scale(n, n), t.translate(e.size / 2, e.size / 2), this.createPath_(t), this.fill_) {
			let e = this.fill_.getColor();
			e === null && (e = ka), t.fillStyle = Ea(e), t.fill();
		}
		e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineCap = e.lineCap, t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	createHitDetectionCanvas_(e) {
		let t;
		if (this.fill_) {
			let n = this.fill_.getColor(), r = 0;
			typeof n == "string" && (n = wi(n)), n === null ? r = 1 : Array.isArray(n) && (r = n.length === 4 ? n[3] : 1), r === 0 && (t = Oe(e.size, e.size), this.drawHitDetectionCanvas_(e, t));
		}
		return t ? t.canvas : this.getImage(1);
	}
	createPath_(e) {
		let t = this.points_, n = this.radius;
		if (t === Infinity) e.arc(0, 0, n, 0, 2 * Math.PI);
		else {
			let r = this.radius2_ === void 0 ? n : this.radius2_;
			this.radius2_ !== void 0 && (t *= 2);
			let i = this.angle_ - Math.PI / 2, a = 2 * Math.PI / t;
			for (let o = 0; o < t; o++) {
				let t = i + o * a, s = o % 2 == 0 ? n : r;
				e.lineTo(s * Math.cos(t), s * Math.sin(t));
			}
			e.closePath();
		}
	}
	drawHitDetectionCanvas_(e, t) {
		t.translate(e.size / 2, e.size / 2), this.createPath_(t), t.fillStyle = ka, t.fill(), e.strokeStyle && (t.strokeStyle = e.strokeStyle, t.lineWidth = e.strokeWidth, e.lineDash && (t.setLineDash(e.lineDash), t.lineDashOffset = e.lineDashOffset), t.lineJoin = e.lineJoin, t.miterLimit = e.miterLimit, t.stroke());
	}
	ready() {
		return this.fill_ ? this.fill_.ready() : Promise.resolve();
	}
}, $a = class e extends Qa {
	constructor(e) {
		e ||= { radius: 5 }, super({
			points: Infinity,
			fill: e.fill,
			radius: e.radius,
			stroke: e.stroke,
			scale: e.scale === void 0 ? 1 : e.scale,
			rotation: e.rotation === void 0 ? 0 : e.rotation,
			rotateWithView: e.rotateWithView !== void 0 && e.rotateWithView,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			declutterMode: e.declutterMode
		});
	}
	clone() {
		let t = this.getScale(), n = new e({
			fill: this.getFill()?.clone(),
			stroke: this.getStroke()?.clone(),
			radius: this.getRadius(),
			scale: Array.isArray(t) ? t.slice() : t,
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
		return n.setOpacity(this.getOpacity()), n;
	}
}, eo = class e {
	constructor(e) {
		e ||= {}, this.patternImage_ = null, this.color_ = null, e.color !== void 0 && this.setColor(e.color);
	}
	clone() {
		let t = this.getColor();
		return new e({ color: Array.isArray(t) ? t.slice() : t || void 0 });
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		if (typeof e == "object" && e && "src" in e) {
			let t = Ta(null, e.src, { crossOrigin: "anonymous" }, void 0, e.offset ? null : e.color ? e.color : null, !(e.offset && e.size));
			t.ready().then(() => {
				this.patternImage_ = null;
			}), t.getImageState() === Y.IDLE && t.load(), t.getImageState() === Y.LOADING && (this.patternImage_ = t);
		}
		this.color_ = e;
	}
	getKey() {
		let e = this.getColor();
		return e ? e instanceof CanvasPattern || e instanceof CanvasGradient ? Xe(e) : typeof e == "object" && "src" in e ? e.src + ":" + e.offset : wi(e).toString() : "";
	}
	loading() {
		return !!this.patternImage_;
	}
	ready() {
		return this.patternImage_ ? this.patternImage_.ready() : Promise.resolve();
	}
};
// node_modules/ol/style/Icon.js
function to(e, t, n, r) {
	return n !== void 0 && r !== void 0 ? [n / e, r / t] : n === void 0 ? r === void 0 ? 1 : r / t : n / e;
}
var no = class e extends Za {
	constructor(e) {
		e ||= {};
		let t = e.opacity === void 0 ? 1 : e.opacity, n = e.rotation === void 0 ? 0 : e.rotation, r = e.scale === void 0 ? 1 : e.scale, i = e.rotateWithView !== void 0 && e.rotateWithView;
		super({
			opacity: t,
			rotation: n,
			scale: r,
			displacement: e.displacement === void 0 ? [0, 0] : e.displacement,
			rotateWithView: i,
			declutterMode: e.declutterMode
		}), this.anchor_ = e.anchor === void 0 ? [.5, .5] : e.anchor, this.normalizedAnchor_ = null, this.anchorOrigin_ = e.anchorOrigin === void 0 ? "top-left" : e.anchorOrigin, this.anchorXUnits_ = e.anchorXUnits === void 0 ? "fraction" : e.anchorXUnits, this.anchorYUnits_ = e.anchorYUnits === void 0 ? "fraction" : e.anchorYUnits, this.crossOrigin_ = e.crossOrigin === void 0 ? null : e.crossOrigin, this.referrerPolicy_ = e.referrerPolicy;
		let a = e.img === void 0 ? null : e.img, o = e.src;
		E(!(o !== void 0 && a), "`image` and `src` cannot be provided at the same time"), (o === void 0 || o.length === 0) && a && (o = a.src || Xe(a)), E(o !== void 0 && o.length > 0, "A defined and non-empty `src` or `image` must be provided"), E(e.width === void 0 && e.height === void 0 || e.scale === void 0, "`width` or `height` cannot be provided together with `scale`");
		let s;
		if (e.src === void 0 ? a !== void 0 && (s = "complete" in a ? a.complete ? a.src ? Y.LOADED : Y.IDLE : Y.LOADING : Y.LOADED) : s = Y.IDLE, this.color_ = e.color === void 0 ? null : wi(e.color), this.iconImage_ = Ta(a, o, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, s, this.color_), this.offset_ = e.offset === void 0 ? [0, 0] : e.offset, this.offsetOrigin_ = e.offsetOrigin === void 0 ? "top-left" : e.offsetOrigin, this.origin_ = null, this.size_ = e.size === void 0 ? null : e.size, this.initialOptions_, e.width !== void 0 || e.height !== void 0) {
			let t, n;
			if (e.size) [t, n] = e.size;
			else {
				let r = this.getImage(1);
				if (r.width && r.height) t = r.width, n = r.height;
				else if (r instanceof HTMLImageElement) {
					this.initialOptions_ = e;
					let t = () => {
						if (this.unlistenImageChange(t), !this.initialOptions_) return;
						let n = this.iconImage_.getSize();
						n && this.setScale(to(n[0], n[1], e.width, e.height));
					};
					this.listenImageChange(t);
					return;
				}
			}
			t !== void 0 && this.setScale(to(t, n, e.width, e.height));
		}
	}
	clone() {
		let t, n, r;
		return this.initialOptions_ ? (n = this.initialOptions_.width, r = this.initialOptions_.height) : (t = this.getScale(), t = Array.isArray(t) ? t.slice() : t), new e({
			anchor: this.anchor_.slice(),
			anchorOrigin: this.anchorOrigin_,
			anchorXUnits: this.anchorXUnits_,
			anchorYUnits: this.anchorYUnits_,
			color: this.color_ && this.color_.slice ? this.color_.slice() : this.color_ || void 0,
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_,
			offset: this.offset_.slice(),
			offsetOrigin: this.offsetOrigin_,
			opacity: this.getOpacity(),
			rotateWithView: this.getRotateWithView(),
			rotation: this.getRotation(),
			scale: t,
			width: n,
			height: r,
			size: this.size_ === null ? void 0 : this.size_.slice(),
			src: this.getSrc(),
			displacement: this.getDisplacement().slice(),
			declutterMode: this.getDeclutterMode()
		});
	}
	getAnchor() {
		let e = this.normalizedAnchor_;
		if (!e) {
			e = this.anchor_;
			let t = this.getSize();
			if (this.anchorXUnits_ == "fraction" || this.anchorYUnits_ == "fraction") {
				if (!t) return null;
				e = this.anchor_.slice(), this.anchorXUnits_ == "fraction" && (e[0] *= t[0]), this.anchorYUnits_ == "fraction" && (e[1] *= t[1]);
			}
			if (this.anchorOrigin_ != "top-left") {
				if (!t) return null;
				e === this.anchor_ && (e = this.anchor_.slice()), (this.anchorOrigin_ == "top-right" || this.anchorOrigin_ == "bottom-right") && (e[0] = -e[0] + t[0]), (this.anchorOrigin_ == "bottom-left" || this.anchorOrigin_ == "bottom-right") && (e[1] = -e[1] + t[1]);
			}
			this.normalizedAnchor_ = e;
		}
		let t = this.getDisplacement(), n = this.getScaleArray();
		return [e[0] - t[0] / n[0], e[1] + t[1] / n[1]];
	}
	setAnchor(e) {
		this.anchor_ = e, this.normalizedAnchor_ = null;
	}
	getColor() {
		return this.color_;
	}
	setColor(e) {
		let t = e ? wi(e) : null;
		if (this.color_ === t || this.color_ && t && this.color_.length === t.length && this.color_.every((e, n) => e === t[n])) return;
		this.color_ = t;
		let n = this.getSrc(), r = n === void 0 ? this.getHitDetectionImage() : null, i = n === void 0 ? this.iconImage_.getImageState() : Y.IDLE;
		this.iconImage_ = Ta(r, n, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, i, this.color_);
	}
	getImage(e) {
		return this.iconImage_.getImage(e);
	}
	getPixelRatio(e) {
		return this.iconImage_.getPixelRatio(e);
	}
	getImageSize() {
		return this.iconImage_.getSize();
	}
	getImageState() {
		return this.iconImage_.getImageState();
	}
	getHitDetectionImage() {
		return this.iconImage_.getHitDetectionImage();
	}
	getOrigin() {
		if (this.origin_) return this.origin_;
		let e = this.offset_;
		if (this.offsetOrigin_ != "top-left") {
			let t = this.getSize(), n = this.iconImage_.getSize();
			if (!t || !n) return null;
			e = e.slice(), (this.offsetOrigin_ == "top-right" || this.offsetOrigin_ == "bottom-right") && (e[0] = n[0] - t[0] - e[0]), (this.offsetOrigin_ == "bottom-left" || this.offsetOrigin_ == "bottom-right") && (e[1] = n[1] - t[1] - e[1]);
		}
		return this.origin_ = e, this.origin_;
	}
	getSrc() {
		return this.iconImage_.getSrc();
	}
	setSrc(e) {
		this.iconImage_ = Ta(null, e, {
			crossOrigin: this.crossOrigin_,
			referrerPolicy: this.referrerPolicy_
		}, Y.IDLE, this.color_);
	}
	getSize() {
		return this.size_ ? this.size_ : this.iconImage_.getSize();
	}
	getWidth() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[0] * e[0];
		if (this.iconImage_.getImageState() == Y.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[0] * e[0];
		}
	}
	getHeight() {
		let e = this.getScaleArray();
		if (this.size_) return this.size_[1] * e[1];
		if (this.iconImage_.getImageState() == Y.LOADED) {
			let t = this.iconImage_.getSize();
			if (t) return t[1] * e[1];
		}
	}
	setScale(e) {
		delete this.initialOptions_, super.setScale(e);
	}
	listenImageChange(e) {
		this.iconImage_.addEventListener(C.CHANGE, e);
	}
	load() {
		this.iconImage_.load();
	}
	unlistenImageChange(e) {
		this.iconImage_.removeEventListener(C.CHANGE, e);
	}
	ready() {
		return this.iconImage_.ready();
	}
}, ro = class e {
	constructor(e) {
		e ||= {}, this.color_ = e.color === void 0 ? null : e.color, this.lineCap_ = e.lineCap, this.lineDash_ = e.lineDash === void 0 ? null : e.lineDash, this.lineDashOffset_ = e.lineDashOffset, this.lineJoin_ = e.lineJoin, this.miterLimit_ = e.miterLimit, this.offset_ = e.offset, this.width_ = e.width;
	}
	clone() {
		let t = this.getColor();
		return new e({
			color: Array.isArray(t) ? t.slice() : t || void 0,
			lineCap: this.getLineCap(),
			lineDash: this.getLineDash()?.slice(),
			lineDashOffset: this.getLineDashOffset(),
			lineJoin: this.getLineJoin(),
			miterLimit: this.getMiterLimit(),
			offset: this.getOffset(),
			width: this.getWidth()
		});
	}
	getColor() {
		return this.color_;
	}
	getLineCap() {
		return this.lineCap_;
	}
	getLineDash() {
		return this.lineDash_;
	}
	getLineDashOffset() {
		return this.lineDashOffset_;
	}
	getLineJoin() {
		return this.lineJoin_;
	}
	getMiterLimit() {
		return this.miterLimit_;
	}
	getOffset() {
		return this.offset_;
	}
	getWidth() {
		return this.width_;
	}
	setColor(e) {
		this.color_ = e;
	}
	setLineCap(e) {
		this.lineCap_ = e;
	}
	setLineDash(e) {
		this.lineDash_ = e;
	}
	setLineDashOffset(e) {
		this.lineDashOffset_ = e;
	}
	setLineJoin(e) {
		this.lineJoin_ = e;
	}
	setMiterLimit(e) {
		this.miterLimit_ = e;
	}
	setOffset(e) {
		this.offset_ = e;
	}
	setWidth(e) {
		this.width_ = e;
	}
}, io = class e {
	constructor(e) {
		e ||= {}, this.geometry_ = null, this.geometryFunction_ = co, e.geometry !== void 0 && this.setGeometry(e.geometry), this.fill_ = e.fill === void 0 ? null : e.fill, this.image_ = e.image === void 0 ? null : e.image, this.renderer_ = e.renderer === void 0 ? null : e.renderer, this.hitDetectionRenderer_ = e.hitDetectionRenderer === void 0 ? null : e.hitDetectionRenderer, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.text_ = e.text === void 0 ? null : e.text, this.zIndex_ = e.zIndex;
	}
	clone() {
		let t = this.getGeometry();
		return t && typeof t == "object" && (t = t.clone()), new e({
			geometry: t ?? void 0,
			fill: this.getFill()?.clone(),
			image: this.getImage()?.clone(),
			renderer: this.getRenderer() ?? void 0,
			stroke: this.getStroke()?.clone(),
			text: this.getText()?.clone(),
			zIndex: this.getZIndex()
		});
	}
	getRenderer() {
		return this.renderer_;
	}
	setRenderer(e) {
		this.renderer_ = e;
	}
	setHitDetectionRenderer(e) {
		this.hitDetectionRenderer_ = e;
	}
	getHitDetectionRenderer() {
		return this.hitDetectionRenderer_;
	}
	getGeometry() {
		return this.geometry_;
	}
	getGeometryFunction() {
		return this.geometryFunction_;
	}
	getFill() {
		return this.fill_;
	}
	setFill(e) {
		this.fill_ = e;
	}
	getImage() {
		return this.image_;
	}
	setImage(e) {
		this.image_ = e;
	}
	getStroke() {
		return this.stroke_;
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	getText() {
		return this.text_;
	}
	setText(e) {
		this.text_ = e;
	}
	getZIndex() {
		return this.zIndex_;
	}
	setGeometry(e) {
		typeof e == "function" ? this.geometryFunction_ = e : typeof e == "string" ? this.geometryFunction_ = function(t) {
			return t.get(e);
		} : e ? e !== void 0 && (this.geometryFunction_ = function() {
			return e;
		}) : this.geometryFunction_ = co, this.geometry_ = e;
	}
	setZIndex(e) {
		this.zIndex_ = e;
	}
};
function ao(e) {
	let t;
	if (typeof e == "function") t = e;
	else {
		let n;
		Array.isArray(e) ? n = e : (E(typeof e.getZIndex == "function", "Expected an `Style` or an array of `Style`"), n = [e]), t = function() {
			return n;
		};
	}
	return t;
}
var oo = null;
function so(e, t) {
	if (!oo) {
		let e = new eo({ color: "rgba(255,255,255,0.4)" }), t = new ro({
			color: "#3399CC",
			width: 1.25
		});
		oo = [new io({
			image: new $a({
				fill: e,
				stroke: t,
				radius: 5
			}),
			fill: e,
			stroke: t
		})];
	}
	return oo;
}
function co(e) {
	return e.getGeometry();
}
// node_modules/ol/style/Text.js
var lo = "#333", uo = class e {
	constructor(e) {
		e ||= {}, this.font_ = e.font, this.rotation_ = e.rotation, this.rotateWithView_ = e.rotateWithView, this.keepUpright_ = e.keepUpright, this.scale_ = e.scale, this.scaleArray_ = T(e.scale === void 0 ? 1 : e.scale), this.text_ = e.text, this.textAlign_ = e.textAlign, this.justify_ = e.justify, this.repeat_ = e.repeat, this.textBaseline_ = e.textBaseline, this.fill_ = e.fill === void 0 ? new eo({ color: lo }) : e.fill, this.maxAngle_ = e.maxAngle === void 0 ? Math.PI / 4 : e.maxAngle, this.placement_ = e.placement === void 0 ? "point" : e.placement, this.overflow_ = !!e.overflow, this.stroke_ = e.stroke === void 0 ? null : e.stroke, this.offsetX_ = e.offsetX === void 0 ? 0 : e.offsetX, this.offsetY_ = e.offsetY === void 0 ? 0 : e.offsetY, this.backgroundFill_ = e.backgroundFill ? e.backgroundFill : null, this.backgroundStroke_ = e.backgroundStroke ? e.backgroundStroke : null, this.padding_ = e.padding === void 0 ? null : e.padding, this.declutterMode_ = e.declutterMode;
	}
	clone() {
		let t = this.getScale();
		return new e({
			font: this.getFont(),
			placement: this.getPlacement(),
			repeat: this.getRepeat(),
			maxAngle: this.getMaxAngle(),
			overflow: this.getOverflow(),
			rotation: this.getRotation(),
			rotateWithView: this.getRotateWithView(),
			keepUpright: this.getKeepUpright(),
			scale: Array.isArray(t) ? t.slice() : t,
			text: this.getText(),
			textAlign: this.getTextAlign(),
			justify: this.getJustify(),
			textBaseline: this.getTextBaseline(),
			fill: this.getFill() instanceof eo ? this.getFill().clone() : this.getFill(),
			stroke: this.getStroke()?.clone(),
			offsetX: this.getOffsetX(),
			offsetY: this.getOffsetY(),
			backgroundFill: this.getBackgroundFill()?.clone(),
			backgroundStroke: this.getBackgroundStroke()?.clone(),
			padding: this.getPadding() || void 0,
			declutterMode: this.getDeclutterMode()
		});
	}
	getOverflow() {
		return this.overflow_;
	}
	getFont() {
		return this.font_;
	}
	getMaxAngle() {
		return this.maxAngle_;
	}
	getPlacement() {
		return this.placement_;
	}
	getRepeat() {
		return this.repeat_;
	}
	getOffsetX() {
		return this.offsetX_;
	}
	getOffsetY() {
		return this.offsetY_;
	}
	getFill() {
		return this.fill_;
	}
	getRotateWithView() {
		return this.rotateWithView_;
	}
	getKeepUpright() {
		return this.keepUpright_;
	}
	getRotation() {
		return this.rotation_;
	}
	getScale() {
		return this.scale_;
	}
	getScaleArray() {
		return this.scaleArray_;
	}
	getStroke() {
		return this.stroke_;
	}
	getText() {
		return this.text_;
	}
	getTextAlign() {
		return this.textAlign_;
	}
	getJustify() {
		return this.justify_;
	}
	getTextBaseline() {
		return this.textBaseline_;
	}
	getBackgroundFill() {
		return this.backgroundFill_;
	}
	getBackgroundStroke() {
		return this.backgroundStroke_;
	}
	getPadding() {
		return this.padding_;
	}
	getDeclutterMode() {
		return this.declutterMode_;
	}
	setOverflow(e) {
		this.overflow_ = e;
	}
	setFont(e) {
		this.font_ = e;
	}
	setMaxAngle(e) {
		this.maxAngle_ = e;
	}
	setOffsetX(e) {
		this.offsetX_ = e;
	}
	setOffsetY(e) {
		this.offsetY_ = e;
	}
	setPlacement(e) {
		this.placement_ = e;
	}
	setRepeat(e) {
		this.repeat_ = e;
	}
	setRotateWithView(e) {
		this.rotateWithView_ = e;
	}
	setKeepUpright(e) {
		this.keepUpright_ = e;
	}
	setFill(e) {
		this.fill_ = e;
	}
	setRotation(e) {
		this.rotation_ = e;
	}
	setScale(e) {
		this.scale_ = e, this.scaleArray_ = T(e === void 0 ? 1 : e);
	}
	setStroke(e) {
		this.stroke_ = e;
	}
	setText(e) {
		this.text_ = e;
	}
	setTextAlign(e) {
		this.textAlign_ = e;
	}
	setJustify(e) {
		this.justify_ = e;
	}
	setTextBaseline(e) {
		this.textBaseline_ = e;
	}
	setBackgroundFill(e) {
		this.backgroundFill_ = e;
	}
	setBackgroundStroke(e) {
		this.backgroundStroke_ = e;
	}
	setPadding(e) {
		this.padding_ = e;
	}
};
// node_modules/ol/render/canvas/style.js
function fo(e) {
	return !0;
}
function po(e, t) {
	t ??= Ri();
	let n = go(e, t), r = aa();
	return function(e, i) {
		if (r.properties = e.getPropertiesInternal() ?? {}, r.resolution = i, t.featureId) {
			let t = e.getId();
			t === void 0 ? r.featureId = null : r.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (r.geometryType = ia(t));
		}
		return n(r);
	};
}
function mo(e, t) {
	t ??= Ri();
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) r[i] = _o(e[i], t);
	let i = aa(), a = Array(n);
	return function(e, o) {
		if (i.properties = e.getPropertiesInternal() ?? {}, i.resolution = o, t.featureId) {
			let t = e.getId();
			t === void 0 ? i.featureId = null : i.featureId = t;
		}
		if (t.geometryType) {
			let t = e.getGeometry();
			t && (i.geometryType = ia(t));
		}
		let s = 0;
		for (let e = 0; e < n; ++e) {
			let t = r[e](i);
			t && (a[s] = t, s += 1);
		}
		return a.length = s, a;
	};
}
function ho(e, t) {
	if (t ??= Ri(), !Array.isArray(e)) return mo([e], t);
	let n = e.length;
	if ("style" in e[0]) {
		let r = Array(n);
		for (let t = 0; t < n; ++t) {
			let n = e[t];
			if (!("style" in n)) throw Error("Expected a list of rules with a style property");
			r[t] = n;
		}
		return po(r, t);
	}
	return mo(e, t);
}
function go(e, t) {
	let n = e.length, r = Array(n);
	for (let i = 0; i < n; ++i) {
		let n = e[i], a = "filter" in n && n.filter !== void 0 ? oa(n.filter, L, t) : fo, o;
		if (Array.isArray(n.style)) {
			let e = n.style.length;
			o = Array(e);
			for (let r = 0; r < e; ++r) o[r] = _o(n.style[r], t);
		} else o = [_o(n.style, t)];
		r[i] = {
			filter: a,
			styles: o
		};
	}
	return function(t) {
		let i = [], a = !1;
		for (let o = 0; o < n; ++o) {
			let n = r[o].filter;
			if (n(t) && !(e[o].else && a)) {
				a = !0;
				for (let e of r[o].styles) {
					let n = e(t);
					n && i.push(n);
				}
			}
		}
		return i;
	};
}
function _o(e, t) {
	let n = vo(e, "", t), r = yo(e, "", t), i = bo(e, t), a = xo(e, t), o = Q(e, "z-index", t);
	if (!n && !r && !i && !a && !u(e)) throw Error("No fill, stroke, point, or text symbolizer properties in style: " + JSON.stringify(e));
	let s = new io();
	return function(e) {
		let t = !0;
		if (n) {
			let r = n(e);
			r && (t = !1), s.setFill(r);
		}
		if (r) {
			let n = r(e);
			n && (t = !1), s.setStroke(n);
		}
		if (i) {
			let n = i(e);
			n && (t = !1), s.setText(n);
		}
		if (a) {
			let n = a(e);
			n && (t = !1), s.setImage(n);
		}
		return o && s.setZIndex(o(e)), t ? null : s;
	};
}
function vo(e, t, n) {
	let r;
	if (t + "fill-pattern-src" in e) r = Eo(e, t + "fill-", n);
	else {
		if (Z(e, t + "fill-color") === "none") return (e) => null;
		r = Oo(e, t + "fill-color", n);
	}
	if (!r) return null;
	let i = new eo();
	return function(e) {
		let t = r(e);
		return t === ni ? null : (i.setColor(t), i);
	};
}
function yo(e, t, n) {
	let r = Q(e, t + "stroke-width", n), i = Oo(e, t + "stroke-color", n);
	if (!r && !i) return null;
	let a = To(e, t + "stroke-line-cap", n), o = To(e, t + "stroke-line-join", n), s = ko(e, t + "stroke-line-dash", n), c = Q(e, t + "stroke-line-dash-offset", n), l = Q(e, t + "stroke-miter-limit", n), u = Q(e, t + "stroke-offset", n), d = new ro();
	return function(e) {
		if (i) {
			let t = i(e);
			if (t === ni) return null;
			d.setColor(t);
		}
		if (r && d.setWidth(r(e)), a) {
			let t = a(e);
			if (t !== "butt" && t !== "round" && t !== "square") throw Error("Expected butt, round, or square line cap");
			d.setLineCap(t);
		}
		if (o) {
			let t = o(e);
			if (t !== "bevel" && t !== "round" && t !== "miter") throw Error("Expected bevel, round, or miter line join");
			d.setLineJoin(t);
		}
		return s && d.setLineDash(s(e)), c && d.setLineDashOffset(c(e)), l && d.setMiterLimit(l(e)), u && d.setOffset(u(e)), d;
	};
}
function bo(e, t) {
	let n = "text-", r = To(e, "text-value", t);
	if (!r) return null;
	let i = vo(e, n, t), a = vo(e, "text-background-", t), o = yo(e, n, t), s = yo(e, "text-background-", t), c = To(e, "text-font", t), l = Q(e, "text-max-angle", t), u = Q(e, "text-offset-x", t), d = Q(e, "text-offset-y", t), f = Do(e, "text-overflow", t), p = To(e, "text-placement", t), m = Q(e, "text-repeat", t), h = Mo(e, "text-scale", t), g = Do(e, "text-rotate-with-view", t), _ = Q(e, "text-rotation", t), v = To(e, "text-align", t), y = To(e, "text-justify", t), ee = To(e, "text-baseline", t), b = Do(e, "text-keep-upright", t), te = ko(e, "text-padding", t), x = new uo({ declutterMode: zo(e, "text-declutter-mode") });
	return function(e) {
		if (x.setText(r(e)), i && x.setFill(i(e)), a && x.setBackgroundFill(a(e)), o && x.setStroke(o(e)), s && x.setBackgroundStroke(s(e)), c && x.setFont(c(e)), l && x.setMaxAngle(l(e)), u && x.setOffsetX(u(e)), d && x.setOffsetY(d(e)), f && x.setOverflow(f(e)), p) {
			let t = p(e);
			if (t !== "point" && t !== "line") throw Error("Expected point or line for text-placement");
			x.setPlacement(t);
		}
		if (m && x.setRepeat(m(e)), h && x.setScale(h(e)), g && x.setRotateWithView(g(e)), _ && x.setRotation(_(e)), v) {
			let t = v(e);
			if (t !== "left" && t !== "center" && t !== "right" && t !== "end" && t !== "start") throw Error("Expected left, right, center, start, or end for text-align");
			x.setTextAlign(t);
		}
		if (y) {
			let t = y(e);
			if (t !== "left" && t !== "right" && t !== "center") throw Error("Expected left, right, or center for text-justify");
			x.setJustify(t);
		}
		if (ee) {
			let t = ee(e);
			if (t !== "bottom" && t !== "top" && t !== "middle" && t !== "alphabetic" && t !== "hanging") throw Error("Expected bottom, top, middle, alphabetic, or hanging for text-baseline");
			x.setTextBaseline(t);
		}
		return te && x.setPadding(te(e)), b && x.setKeepUpright(b(e)), x;
	};
}
function xo(e, t) {
	return "icon-src" in e ? So(e, t) : "shape-points" in e ? Co(e, t) : "circle-radius" in e ? wo(e, t) : null;
}
function So(e, t) {
	let n = "icon-src", r = Vo(Z(e, n), n), i = Ao(e, "icon-anchor", t), a = Mo(e, "icon-scale", t), o = Q(e, "icon-opacity", t), s = Ao(e, "icon-displacement", t), c = Q(e, "icon-rotation", t), l = Do(e, "icon-rotate-with-view", t), u = Io(e, "icon-anchor-origin"), d = Lo(e, "icon-anchor-x-units"), f = Lo(e, "icon-anchor-y-units"), p = Z(e, "icon-color"), m, h = null;
	p !== void 0 && (Array.isArray(p) && p.length > 0 && typeof p[0] == "string" ? h = Oo(e, "icon-color", t) : m = Uo(p, "icon-color"));
	let g = Fo(e, "icon-cross-origin"), _ = Ro(e, "icon-offset"), v = Io(e, "icon-offset-origin"), y = No(e, "icon-width"), ee = {
		src: r,
		anchorOrigin: u,
		anchorXUnits: d,
		anchorYUnits: f,
		crossOrigin: g,
		offset: _,
		offsetOrigin: v,
		height: No(e, "icon-height"),
		width: y,
		size: Po(e, "icon-size"),
		declutterMode: zo(e, "icon-declutter-mode")
	}, b = null;
	return function(e) {
		if (b) h && b.setColor(h(e));
		else {
			let t = h ? h(e) : m;
			b = new no(t === void 0 ? Object.assign({}, ee) : Object.assign({}, ee, { color: t }));
		}
		return o && b.setOpacity(o(e)), s && b.setDisplacement(s(e)), c && b.setRotation(c(e)), l && b.setRotateWithView(l(e)), a && b.setScale(a(e)), i && b.setAnchor(i(e)), b;
	};
}
function Co(e, t) {
	let n = "shape-", r = "shape-points", i = "shape-radius", a = Ho(Z(e, r), r);
	if (!(i in e)) throw Error(`Expected a number for ${i}`);
	let o = Q(e, i, t), s = Z(e, i), c = typeof s == "number" ? s : 5, l = "shape-radius2", u = Q(e, l, t), d = Z(e, l), f = typeof d == "number" ? d : void 0, p = vo(e, n, t), m = yo(e, n, t), h = Mo(e, "shape-scale", t), g = Ao(e, "shape-displacement", t), _ = Q(e, "shape-rotation", t), v = Do(e, "shape-rotate-with-view", t), y = new Qa({
		points: a,
		radius: c,
		radius2: f,
		angle: No(e, "shape-angle"),
		declutterMode: zo(e, "shape-declutter-mode")
	});
	return function(e) {
		return o && y.setRadius(o(e)), u && y.setRadius2(u(e)), p && y.setFill(p(e)), m && y.setStroke(m(e)), g && y.setDisplacement(g(e)), _ && y.setRotation(_(e)), v && y.setRotateWithView(v(e)), h && y.setScale(h(e)), y;
	};
}
function wo(e, t) {
	let n = "circle-", r = vo(e, n, t), i = yo(e, n, t), a = Q(e, "circle-radius", t), o = Mo(e, "circle-scale", t), s = Ao(e, "circle-displacement", t), c = Q(e, "circle-rotation", t), l = Do(e, "circle-rotate-with-view", t), u = new $a({
		radius: 5,
		declutterMode: zo(e, "circle-declutter-mode")
	});
	return function(e) {
		return a && u.setRadius(a(e)), r && u.setFill(r(e)), i && u.setStroke(i(e)), s && u.setDisplacement(s(e)), c && u.setRotation(c(e)), l && u.setRotateWithView(l(e)), o && u.setScale(o(e)), u;
	};
}
function Z(e, t) {
	if (!(t in e)) return;
	let n = e[t];
	return n === void 0 ? void 0 : n;
}
function Q(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return;
	let i = oa(r, R, n);
	return function(e) {
		return Ho(i(e), t);
	};
}
function To(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, z, n);
	return function(e) {
		return Vo(i(e), t);
	};
}
function Eo(e, t, n) {
	let r = To(e, t + "pattern-src", n), i = jo(e, t + "pattern-offset", n), a = jo(e, t + "pattern-size", n), o = Oo(e, t + "color", n);
	return function(e) {
		return r ? {
			src: r(e),
			offset: i ? i(e) : null,
			size: a ? a(e) : null,
			color: o ? o(e) : null
		} : null;
	};
}
function Do(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, L, n);
	return function(e) {
		let n = i(e);
		if (typeof n != "boolean") throw Error(`Expected a boolean for ${t}`);
		return n;
	};
}
function Oo(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, B, n);
	return function(e) {
		return Uo(i(e), t);
	};
}
function ko(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	if (Array.isArray(r) && (r.length === 0 || typeof r[0] != "string")) {
		let e = r.map((e, r) => {
			if (typeof e == "number") return () => e;
			let i = oa(e, R, n);
			return function(e) {
				return Ho(i(e), `${t}[${r}]`);
			};
		});
		return function(t) {
			let n = Array(e.length);
			for (let r = 0; r < e.length; ++r) n[r] = e[r](t);
			return n;
		};
	}
	let i = oa(r, Di, n);
	return function(e) {
		return Bo(i(e), t);
	};
}
function Ao(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, Di, n);
	return function(e) {
		let n = Bo(i(e), t);
		if (n.length !== 2) throw Error(`Expected two numbers for ${t}`);
		return n;
	};
}
function jo(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, Di, n);
	return function(e) {
		return Wo(i(e), t);
	};
}
function Mo(e, t, n) {
	let r = Z(e, t);
	if (r === void 0) return null;
	let i = oa(r, Di | R, n);
	return function(e) {
		return Go(i(e), t);
	};
}
function No(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (typeof n != "number") throw Error(`Expected a number for ${t}`);
		return n;
	}
}
function Po(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (typeof n == "number") return T(n);
		if (!Array.isArray(n) || n.length !== 2 || typeof n[0] != "number" || typeof n[1] != "number") throw Error(`Expected a number or size array for ${t}`);
		return n;
	}
}
function Fo(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		return n;
	}
}
function Io(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (n !== "bottom-left" && n !== "bottom-right" && n !== "top-left" && n !== "top-right") throw Error(`Expected bottom-left, bottom-right, top-left, or top-right for ${t}`);
		return n;
	}
}
function Lo(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (n !== "pixels" && n !== "fraction") throw Error(`Expected pixels or fraction for ${t}`);
		return n;
	}
}
function Ro(e, t) {
	let n = Z(e, t);
	if (n !== void 0) return Bo(n, t);
}
function zo(e, t) {
	let n = Z(e, t);
	if (n !== void 0) {
		if (typeof n != "string") throw Error(`Expected a string for ${t}`);
		if (n !== "declutter" && n !== "obstacle" && n !== "none") throw Error(`Expected declutter, obstacle, or none for ${t}`);
		return n;
	}
}
function Bo(e, t) {
	if (!Array.isArray(e)) throw Error(`Expected an array for ${t}`);
	let n = e.length;
	for (let r = 0; r < n; ++r) if (typeof e[r] != "number") throw Error(`Expected an array of numbers for ${t}`);
	return e;
}
function Vo(e, t) {
	if (typeof e != "string") throw Error(`Expected a string for ${t}`);
	return e;
}
function Ho(e, t) {
	if (typeof e != "number") throw Error(`Expected a number for ${t}`);
	return e;
}
function Uo(e, t) {
	if (typeof e == "string") return e;
	let n = Bo(e, t), r = n.length;
	if (r < 3 || r > 4) throw Error(`Expected a color with 3 or 4 values for ${t}`);
	return n;
}
function Wo(e, t) {
	let n = Bo(e, t);
	if (n.length !== 2) throw Error(`Expected an array of two numbers for ${t}`);
	return n;
}
function Go(e, t) {
	return typeof e == "number" ? e : Wo(e, t);
}
// node_modules/ol/layer/BaseVector.js
var Ko = { RENDER_ORDER: "renderOrder" }, qo = class extends Ir {
	constructor(e) {
		e ||= {};
		let t = Object.assign({}, e);
		delete t.style, delete t.renderBuffer, delete t.updateWhileAnimating, delete t.updateWhileInteracting, super(t), this.declutter_ = e.declutter ? String(e.declutter) : void 0, this.renderBuffer_ = e.renderBuffer === void 0 ? 100 : e.renderBuffer, this.style_ = null, this.styleFunction_ = void 0, this.setStyle(e.style), this.updateWhileAnimating_ = e.updateWhileAnimating !== void 0 && e.updateWhileAnimating, this.updateWhileInteracting_ = e.updateWhileInteracting !== void 0 && e.updateWhileInteracting;
	}
	getDeclutter() {
		return this.declutter_;
	}
	getFeatures(e) {
		return super.getFeatures(e);
	}
	getRenderBuffer() {
		return this.renderBuffer_;
	}
	getRenderOrder() {
		return this.get(Ko.RENDER_ORDER);
	}
	getStyle() {
		return this.style_;
	}
	getStyleFunction() {
		return this.styleFunction_;
	}
	getUpdateWhileAnimating() {
		return this.updateWhileAnimating_;
	}
	getUpdateWhileInteracting() {
		return this.updateWhileInteracting_;
	}
	renderDeclutter(e, t) {
		let n = this.getDeclutter();
		if (!n) return;
		e.declutter ||= {}, n in e.declutter || (e.declutter[n] = new Vr(9));
		let r = this.getRenderer();
		r && r.renderDeclutter(e, t);
	}
	setRenderOrder(e) {
		this.set(Ko.RENDER_ORDER, e);
	}
	setStyle(e) {
		this.style_ = e === void 0 ? so : e ?? null;
		let t = Jo(e);
		this.styleFunction_ = e === null || t === null ? void 0 : ao(t), this.changed();
	}
	setDeclutter(e) {
		this.declutter_ = e ? String(e) : void 0, this.changed();
	}
};
function Jo(e) {
	if (e === void 0) return so;
	if (!e) return null;
	if (typeof e == "function" || e instanceof io) return e;
	if (Array.isArray(e) && e.length === 0) return [];
	if (Array.isArray(e) && e[0] instanceof io) {
		let t = e.length, n = Array(t);
		for (let r = 0; r < t; ++r) {
			let t = e[r];
			if (!(t instanceof io)) throw Error("Expected a list of style instances");
			n[r] = t;
		}
		return n;
	}
	return ho(e);
}
// node_modules/ol/render/Event.js
var Yo = class extends s {
	constructor(e, t, n, r) {
		super(e), this.inversePixelTransform = t, this.frameState = n, this.context = r ?? void 0;
	}
}, Xo = class extends n {
	constructor(e) {
		super(), this.map_ = e;
	}
	dispatchRenderEvent(e, t) {
		O();
	}
	calculateMatrices2D(e) {
		let t = e.viewState, n = e.coordinateToPixelTransform, r = e.pixelToCoordinateTransform;
		Ve(n, e.size[0] / 2, e.size[1] / 2, 1 / t.resolution, -1 / t.resolution, -t.rotation, -t.center[0], -t.center[1]), b(r, n);
	}
	forEachFeatureAtCoordinate(e, t, n, r, i, a, o, s) {
		let c, l = t.viewState;
		function u(e, t, n, r) {
			return i.call(a, t, e ? n : null, r);
		}
		let d = l.projection, f = ye(e.slice(), d), p = [[0, 0]];
		if (d.canWrapX() && r) {
			let e = d.getExtent(), t = Qe(e);
			p.push([-t, 0], [t, 0]);
		}
		let m = t.layerStatesArray, h = m.length, g = [], _ = [];
		for (let r = 0; r < p.length; r++) for (let i = h - 1; i >= 0; --i) {
			let a = m[i], d = a.layer;
			if (d.hasRenderer() && Lr(a, l) && o.call(s, d)) {
				let i = d.getRenderer(), o = d.getSource();
				if (i && o) {
					let s = o.getWrapX() ? f : e, l = u.bind(null, a.managed);
					_[0] = s[0] + p[r][0], _[1] = s[1] + p[r][1], c = i.forEachFeatureAtCoordinate(_, t, n, l, g);
				}
				if (c) return c;
			}
		}
		if (g.length === 0) return;
		let v = 1 / g.length;
		return g.forEach((e, t) => e.distanceSq += t * v), g.sort((e, t) => e.distanceSq - t.distanceSq), g.some((e) => c = e.callback(e.feature, e.layer, e.geometry)), c;
	}
	hasFeatureAtCoordinate(e, t, n, r, i, a) {
		return this.forEachFeatureAtCoordinate(e, t, n, r, te, this, i, a) !== void 0;
	}
	getMap() {
		return this.map_;
	}
	renderFrame(e) {
		O();
	}
	scheduleExpireIconCache(e) {
		X.canExpireCache() && e.postRenderFunctions.push(Zo);
	}
};
function Zo(e, t) {
	X.expire();
}
// node_modules/ol/renderer/Composite.js
var Qo = class extends Xo {
	constructor(e) {
		super(e), this.fontChangeListenerKey_ = f(La, _.PROPERTYCHANGE, e.redrawText, e), this.element_ = re ? Pe() : document.createElement("div");
		let t = this.element_.style;
		t.position = "absolute", t.width = "100%", t.height = "100%", t.zIndex = "0", this.element_.className = In + " ol-layers";
		let n = e.getViewport();
		n && n.insertBefore(this.element_, n.firstChild || null), this.children_ = [], this.renderedVisible_ = !0;
	}
	dispatchRenderEvent(e, t) {
		let n = this.getMap();
		if (n.hasListener(e)) {
			let r = new Yo(e, void 0, t);
			n.dispatchEvent(r);
		}
	}
	disposeInternal() {
		S(this.fontChangeListenerKey_), this.element_.remove(), super.disposeInternal();
	}
	renderFrame(e) {
		if (!e) {
			this.renderedVisible_ &&= (this.element_.style.display = "none", !1);
			return;
		}
		this.calculateMatrices2D(e), this.dispatchRenderEvent(Fr.PRECOMPOSE, e);
		let t = e.layerStatesArray.sort((e, t) => e.zIndex - t.zIndex);
		t.some((e) => e.layer instanceof qo && e.layer.getDeclutter()) && (e.declutter = {});
		let n = e.viewState;
		this.children_.length = 0;
		let r = this.getMap().getTargetElement(), i;
		Ce(r) && (i = r.getContext("2d"), i.setTransform(1, 0, 0, 1, 0, 0), i.clearRect(0, 0, r.width, r.height));
		let o = [], s = i ? r : null;
		for (let r = 0, i = t.length; r < i; ++r) {
			let i = t[r];
			e.layerIndex = r;
			let a = i.layer, c = a.getSourceState();
			if (!Lr(i, n) || c != "ready" && c != "undefined") {
				a.unrender();
				continue;
			}
			let l = a.render(e, s);
			l && (l !== s && (this.children_.push(l), s = l), o.push(i));
		}
		if (this.declutter(e, o), Te(this.element_, this.children_), i) for (let e of this.children_) {
			let t = e.firstElementChild || e, n = e.style.backgroundColor;
			if (n && (!Ce(t) || t.width > 0) && (i.fillStyle = n, i.fillRect(0, 0, i.canvas.width, i.canvas.height)), !Ce(t) || t.width === 0) continue;
			i.save();
			let r = e.style.opacity || t.style.opacity;
			i.globalAlpha = r === "" ? 1 : Number(r);
			let o = t.style.transform;
			if (o) i.transform(...a(o));
			else {
				let e = parseFloat(t.style.width) / t.width, n = parseFloat(t.style.height) / t.height;
				i.transform(e, 0, 0, n, 0, 0);
			}
			i.drawImage(t, 0, 0), i.restore();
		}
		this.dispatchRenderEvent(Fr.POSTCOMPOSE, e), this.renderedVisible_ ||= (this.element_.style.display = "", !0), this.scheduleExpireIconCache(e);
	}
	declutter(e, t) {
		if (e.declutter) {
			for (let n = t.length - 1; n >= 0; --n) {
				let r = t[n], i = r.layer;
				i.getDeclutter() && i.renderDeclutter(e, r);
			}
			t.forEach((t) => t.layer?.renderDeferred(e));
		}
	}
};
// node_modules/ol/Map.js
function $o(e) {
	e instanceof Ir ? e.setMapInternal(null) : e instanceof Pr && e.getLayers().forEach($o);
}
function es(e, t) {
	if (e instanceof Ir) e.setMapInternal(t);
	else if (e instanceof Pr) {
		let n = e.getLayers().getArray();
		for (let e = 0, r = n.length; e < r; ++e) es(n[e], t);
	}
}
var ts = class extends i {
	constructor(e) {
		super(), e ||= {}, this.on, this.once, this.un;
		let t = ns(e);
		this.renderComplete_ = !1, this.loaded_ = !0, this.boundHandleBrowserEvent_ = this.handleBrowserEvent.bind(this), this.ctrlKey_ = !1, this.boundHandleCtrlKey_ = this.handleCtrlKey_.bind(this), this.maxTilesLoading_ = e.maxTilesLoading === void 0 ? 16 : e.maxTilesLoading, this.pixelRatio_ = e.pixelRatio === void 0 ? Be : e.pixelRatio, this.postRenderTimeoutHandle_, this.animationDelayKey_, this.animationDelay_ = this.animationDelay_.bind(this), this.coordinateToPixelTransform_ = ie(), this.pixelToCoordinateTransform_ = ie(), this.frameIndex_ = 0, this.frameState_ = null, this.previousExtent_ = null, this.viewPropertyListenerKey_ = null, this.viewChangeListenerKey_ = null, this.layerGroupPropertyListenerKeys_ = null, this.viewport_, this.overlayContainer_, this.overlayContainerStopEvent_, re || (this.viewport_ = document.createElement("div"), this.viewport_.className = "ol-viewport" + ("ontouchstart" in window ? " ol-touch" : ""), this.viewport_.style.position = "relative", this.viewport_.style.overflow = "hidden", this.viewport_.style.width = "100%", this.viewport_.style.height = "100%", this.overlayContainer_ = document.createElement("div"), this.overlayContainer_.style.position = "absolute", this.overlayContainer_.style.zIndex = "0", this.overlayContainer_.style.width = "100%", this.overlayContainer_.style.height = "100%", this.overlayContainer_.style.pointerEvents = "none", this.overlayContainer_.className = "ol-overlaycontainer", this.viewport_.appendChild(this.overlayContainer_), this.overlayContainerStopEvent_ = document.createElement("div"), this.overlayContainerStopEvent_.style.position = "absolute", this.overlayContainerStopEvent_.style.zIndex = "0", this.overlayContainerStopEvent_.style.width = "100%", this.overlayContainerStopEvent_.style.height = "100%", this.overlayContainerStopEvent_.style.pointerEvents = "none", this.overlayContainerStopEvent_.className = "ol-overlaycontainer-stopevent", this.viewport_.appendChild(this.overlayContainerStopEvent_)), this.mapBrowserEventHandler_ = null, this.moveTolerance_ = e.moveTolerance, this.keyboardEventTarget_ = t.keyboardEventTarget, this.targetChangeHandlerKeys_ = null, this.targetElement_ = null, re || (this.resizeObserver_ = new ResizeObserver(() => this.updateSize())), this.controls = t.controls || (re ? new A() : qn()), this.interactions = t.interactions || (re ? new A() : kr({ onFocusOnly: !0 })), this.overlays_ = t.overlays, this.overlayIdIndex_ = {}, this.renderer_ = null, this.postRenderFunctions_ = [], this.tileQueue_ = new bt(this.getTilePriority.bind(this), this.handleTileChange_.bind(this)), this.addChangeListener(M.LAYERGROUP, this.handleLayerGroupChanged_), this.addChangeListener(M.VIEW, this.handleViewChanged_), this.addChangeListener(M.SIZE, this.handleSizeChanged_), this.addChangeListener(M.TARGET, this.handleTargetChanged_), this.setProperties(t.values);
		let n = this;
		e.view && !(e.view instanceof F) && e.view.then(function(e) {
			n.setView(new F(e));
		}), this.controls.addEventListener(k.ADD, ((e) => {
			e.element.setMap(this);
		})), this.controls.addEventListener(k.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.interactions.addEventListener(k.ADD, ((e) => {
			e.element.setMap(this);
		})), this.interactions.addEventListener(k.REMOVE, ((e) => {
			e.element.setMap(null);
		})), this.overlays_.addEventListener(k.ADD, ((e) => {
			this.addOverlayInternal_(e.element);
		})), this.overlays_.addEventListener(k.REMOVE, ((e) => {
			let t = e.element.getId();
			t !== void 0 && delete this.overlayIdIndex_[t.toString()], e.element.setMap(null);
		})), this.controls.forEach((e) => {
			e.setMap(this);
		}), this.interactions.forEach((e) => {
			e.setMap(this);
		}), this.overlays_.forEach(this.addOverlayInternal_.bind(this));
	}
	addControl(e) {
		this.getControls().push(e);
	}
	addInteraction(e) {
		this.getInteractions().push(e);
	}
	addLayer(e) {
		this.getLayerGroup().getLayers().push(e);
	}
	handleLayerAdd_(e) {
		es(e.layer, this);
	}
	addOverlay(e) {
		this.getOverlays().push(e);
	}
	addOverlayInternal_(e) {
		let t = e.getId();
		t !== void 0 && (this.overlayIdIndex_[t.toString()] = e), e.setMap(this);
	}
	disposeInternal() {
		this.controls.clear(), this.interactions.clear(), this.overlays_.clear(), this.resizeObserver_?.disconnect(), this.setTarget(null), super.disposeInternal();
	}
	forEachFeatureAtPixel(e, t, n) {
		if (!this.frameState_ || !this.renderer_) return;
		let r = this.getCoordinateFromPixelInternal(e);
		n = n === void 0 ? {} : n;
		let i = n.hitTolerance === void 0 ? 0 : n.hitTolerance, a = n.layerFilter === void 0 ? te : n.layerFilter, o = n.checkWrapped !== !1;
		return this.renderer_.forEachFeatureAtCoordinate(r, this.frameState_, i, o, t, null, a, null);
	}
	getFeaturesAtPixel(e, t) {
		let n = [];
		return this.forEachFeatureAtPixel(e, function(e) {
			n.push(e);
		}, t), n;
	}
	getAllLayers() {
		let e = [];
		function t(n) {
			n.forEach(function(n) {
				n instanceof Pr ? t(n.getLayers()) : e.push(n);
			});
		}
		return t(this.getLayers()), e;
	}
	hasFeatureAtPixel(e, t) {
		if (!this.frameState_ || !this.renderer_) return !1;
		let n = this.getCoordinateFromPixelInternal(e);
		t = t === void 0 ? {} : t;
		let r = t.layerFilter === void 0 ? te : t.layerFilter, i = t.hitTolerance === void 0 ? 0 : t.hitTolerance, a = t.checkWrapped !== !1;
		return this.renderer_.hasFeatureAtCoordinate(n, this.frameState_, i, a, r, null);
	}
	getEventCoordinate(e) {
		return this.getCoordinateFromPixel(this.getEventPixel(e));
	}
	getEventCoordinateInternal(e) {
		return this.getCoordinateFromPixelInternal(this.getEventPixel(e));
	}
	getEventPixel(e) {
		let t = this.viewport_.getBoundingClientRect(), n = this.getSize(), r = t.width / n[0], i = t.height / n[1], a = "changedTouches" in e ? e.changedTouches[0] : e;
		return [(a.clientX - t.left) / r, (a.clientY - t.top) / i];
	}
	getTarget() {
		return this.get(M.TARGET);
	}
	getTargetElement() {
		return this.targetElement_;
	}
	getCoordinateFromPixel(e, t) {
		let n = d(this.getCoordinateFromPixelInternal(e), this.getView().getProjection());
		if (t?.wrapX && n) {
			let e = se() || this.getView().getProjection();
			ye(n, e);
		}
		return n;
	}
	getCoordinateFromPixelInternal(e) {
		let t = this.frameState_;
		return t ? r(t.pixelToCoordinateTransform, e.slice()) : null;
	}
	getControls() {
		return this.controls;
	}
	getOverlays() {
		return this.overlays_;
	}
	getOverlayById(e) {
		let t = this.overlayIdIndex_[e.toString()];
		return t === void 0 ? null : t;
	}
	getInteractions() {
		return this.interactions;
	}
	getLayerGroup() {
		return this.get(M.LAYERGROUP);
	}
	setLayers(e) {
		let t = this.getLayerGroup();
		if (e instanceof A) {
			t.setLayers(e);
			return;
		}
		let n = t.getLayers();
		n.clear(), n.extend(e);
	}
	getLayers() {
		return this.getLayerGroup().getLayers();
	}
	updateRenderComplete_() {
		this.renderComplete_ = (this.hasListener(_t.LOADSTART) || this.hasListener(_t.LOADEND) || this.hasListener(Fr.RENDERCOMPLETE)) && !this.tileQueue_.getTilesLoading() && !this.tileQueue_.getCount() && !this.getLoadingOrNotReady();
	}
	getLoadingOrNotReady() {
		let e = this.getLayerGroup().getLayerStatesArray();
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t];
			if (!n.visible) continue;
			let r = n.layer.getRenderer();
			if (r && !r.ready) return !0;
			let i = n.layer.getSource();
			if (i && i.loading) return !0;
		}
		return !1;
	}
	getPixelFromCoordinate(e, t) {
		let n = this.getView().getProjection(), r = c(e, n);
		return t?.wrapX && this.frameState_ && (r = de(r.slice(), n, this.frameState_.viewState.center[0])), this.getPixelFromCoordinateInternal(r);
	}
	getPixelFromCoordinateInternal(e) {
		let t = this.frameState_;
		return t ? r(t.coordinateToPixelTransform, e.slice(0, 2)) : null;
	}
	getPixelRatio() {
		return this.pixelRatio_;
	}
	setPixelRatio(e) {
		this.pixelRatio_ !== e && (this.pixelRatio_ = e, this.render());
	}
	getRenderer() {
		return this.renderer_;
	}
	getSize() {
		return this.get(M.SIZE);
	}
	getView() {
		return this.get(M.VIEW);
	}
	getViewport() {
		return this.viewport_;
	}
	getOverlayContainer() {
		return this.overlayContainer_;
	}
	getOverlayContainerStopEvent() {
		return this.overlayContainerStopEvent_;
	}
	getOwnerDocument() {
		let e = this.getTargetElement();
		return e ? e.ownerDocument : document;
	}
	getTilePriority(e, t, n, r) {
		return xt(this.frameState_, e, t, n, r);
	}
	handleBrowserEvent(e, t) {
		t ||= e.type;
		let n = new mt(t, this, e);
		this.handleMapBrowserEvent(n);
	}
	handleCtrlKey_(e) {
		let t = e;
		this.ctrlKey_ = t.key === "Control" ? t.type === C.KEYDOWN : t.ctrlKey;
	}
	handleMapBrowserEvent(e) {
		if (e.originalEvent.ctrlKey === !1 && (this.ctrlKey_ = !1), e.ctrlKey = this.ctrlKey_, !this.frameState_) return;
		let t = e.originalEvent, n = t.type;
		if (n === ht.POINTERDOWN || n === C.WHEEL || n === C.KEYDOWN) {
			let e = this.getOwnerDocument(), n = this.viewport_.getRootNode ? this.viewport_.getRootNode() : e, r = t.target, i = n instanceof ShadowRoot ? n.host === r ? n.host.ownerDocument : n : n === e ? e.documentElement : n;
			if (this.overlayContainerStopEvent_.contains(r) || !i.contains(r)) return;
		}
		if (e.frameState = this.frameState_, this.dispatchEvent(e) !== !1) {
			let t = this.getInteractions().getArray().slice();
			for (let n = t.length - 1; n >= 0; n--) {
				let r = t[n];
				if (r.getMap() === this && r.getActive() && this.getTargetElement() && (!r.handleEvent(e) || e.propagationStopped)) break;
			}
		}
	}
	handlePostRender() {
		let e = this.frameState_, t = this.tileQueue_;
		if (!t.isEmpty()) {
			let n = this.maxTilesLoading_, r = n, i = e ? e.viewHints : void 0;
			if (i && (i[N.ANIMATING] || i[N.INTERACTING])) {
				let t = Date.now() - e.time > 8;
				n = t ? 0 : 8, r = t ? 0 : 2;
			}
			if (t.getTilesLoading() < n) {
				let e = t.getCount();
				t.reprioritize(), t.getCount() < e && this.updateRenderComplete_(), t.loadMoreTiles(n, r);
			}
		}
		e && this.renderer_ && !e.animate && (this.renderComplete_ ? (this.hasListener(Fr.RENDERCOMPLETE) && this.renderer_.dispatchRenderEvent(Fr.RENDERCOMPLETE, e), this.loaded_ === !1 && (this.loaded_ = !0, this.dispatchEvent(new pt(_t.LOADEND, this, e)))) : this.loaded_ === !0 && (this.loaded_ = !1, this.dispatchEvent(new pt(_t.LOADSTART, this, e))));
		let n = this.postRenderFunctions_;
		if (e) for (let t = 0, r = n.length; t < r; ++t) n[t](this, e);
		n.length = 0;
	}
	handleSizeChanged_() {
		this.getView() && !this.getView().getAnimating() && this.getView().resolveConstraints(0), this.render();
	}
	handleTargetChanged_() {
		if (this.mapBrowserEventHandler_) {
			let e = this.targetChangeHandlerKeys_;
			for (let t = 0, n = e.length; t < n; ++t) S(e[t]);
			this.targetChangeHandlerKeys_ = null;
			let t = this.getOwnerDocument();
			t.removeEventListener(C.KEYDOWN, this.boundHandleCtrlKey_, !0), t.removeEventListener(C.KEYUP, this.boundHandleCtrlKey_, !0), this.ctrlKey_ = !1, this.viewport_.removeEventListener(C.CONTEXTMENU, this.boundHandleBrowserEvent_), this.viewport_.removeEventListener(C.WHEEL, this.boundHandleBrowserEvent_), this.mapBrowserEventHandler_.dispose(), this.mapBrowserEventHandler_ = null, this.viewport_.remove();
		}
		if (this.targetElement_ && !Ce(this.targetElement_)) {
			this.resizeObserver_?.unobserve(this.targetElement_);
			let e = this.targetElement_.getRootNode();
			e instanceof ShadowRoot && this.resizeObserver_.unobserve(e.host), this.setSize(void 0);
		}
		let e = this.getTarget(), t = typeof e == "string" ? document.getElementById(e) : e;
		if (this.targetElement_ = t, !t) this.renderer_ &&= (clearTimeout(this.postRenderTimeoutHandle_), this.postRenderTimeoutHandle_ = void 0, this.postRenderFunctions_.length = 0, this.renderer_.dispose(), null), this.animationDelayKey_ &&= (cancelAnimationFrame(this.animationDelayKey_), void 0);
		else {
			if (Ce(t) || t.appendChild(this.viewport_), this.renderer_ ||= new Qo(this), !Ce(t)) {
				this.mapBrowserEventHandler_ = new gt(this, this.moveTolerance_);
				for (let e in j) this.mapBrowserEventHandler_.addEventListener(j[e], this.handleMapBrowserEvent.bind(this));
				this.viewport_.addEventListener(C.CONTEXTMENU, this.boundHandleBrowserEvent_, !1), this.viewport_.addEventListener(C.WHEEL, this.boundHandleBrowserEvent_, fe ? { passive: !1 } : !1);
				let e = this.getOwnerDocument();
				e.addEventListener(C.KEYDOWN, this.boundHandleCtrlKey_, !0), e.addEventListener(C.KEYUP, this.boundHandleCtrlKey_, !0);
				let n;
				if (this.keyboardEventTarget_) n = this.keyboardEventTarget_;
				else {
					let e = t.getRootNode();
					n = e instanceof ShadowRoot ? e.host : t;
				}
				if (this.targetChangeHandlerKeys_ = [f(n, C.KEYDOWN, this.handleBrowserEvent, this), f(n, C.KEYPRESS, this.handleBrowserEvent, this)], !Ce(t)) {
					let e = t.getRootNode();
					e instanceof ShadowRoot && this.resizeObserver_.observe(e.host), this.resizeObserver_?.observe(t);
				}
			}
			this.updateSize();
		}
	}
	handleTileChange_() {
		this.render();
	}
	handleViewPropertyChanged_() {
		this.render();
	}
	handleViewChanged_() {
		this.viewPropertyListenerKey_ &&= (S(this.viewPropertyListenerKey_), null), this.viewChangeListenerKey_ &&= (S(this.viewChangeListenerKey_), null);
		let e = this.getView();
		e && (this.updateViewportSize_(this.getSize()), this.viewPropertyListenerKey_ = f(e, _.PROPERTYCHANGE, this.handleViewPropertyChanged_, this), this.viewChangeListenerKey_ = f(e, C.CHANGE, this.handleViewPropertyChanged_, this), e.resolveConstraints(0)), this.render();
	}
	handleLayerGroupChanged_() {
		this.layerGroupPropertyListenerKeys_ &&= (this.layerGroupPropertyListenerKeys_.forEach(S), null);
		let e = this.getLayerGroup();
		e && (this.handleLayerAdd_(new Mr("addlayer", e)), this.layerGroupPropertyListenerKeys_ = [
			f(e, _.PROPERTYCHANGE, this.render, this),
			f(e, C.CHANGE, this.render, this),
			f(e, "addlayer", this.handleLayerAdd_, this),
			f(e, "removelayer", this.handleLayerRemove_, this)
		]), this.render();
	}
	isRendered() {
		return !!this.frameState_;
	}
	animationDelay_() {
		this.animationDelayKey_ = void 0, this.renderFrame_(Date.now());
	}
	renderSync() {
		this.animationDelayKey_ && cancelAnimationFrame(this.animationDelayKey_), this.animationDelay_();
	}
	redrawText() {
		if (!this.frameState_) return;
		let e = this.frameState_.layerStatesArray;
		for (let t = 0, n = e.length; t < n; ++t) {
			let n = e[t].layer;
			n.hasRenderer() && n.getRenderer().handleFontsChanged();
		}
	}
	render() {
		this.renderer_ && this.animationDelayKey_ === void 0 && (this.animationDelayKey_ = requestAnimationFrame(this.animationDelay_));
	}
	removeControl(e) {
		return this.getControls().remove(e);
	}
	removeInteraction(e) {
		return this.getInteractions().remove(e);
	}
	removeLayer(e) {
		return this.getLayerGroup().getLayers().remove(e);
	}
	handleLayerRemove_(e) {
		$o(e.layer);
	}
	removeOverlay(e) {
		return this.getOverlays().remove(e);
	}
	renderFrame_(e) {
		let t = this.getSize(), n = this.getView(), r = this.frameState_, i = null;
		if (t !== void 0 && Me(t) && n && n.isDef()) {
			let r = n.getHints(this.frameState_ ? this.frameState_.viewHints : void 0), a = n.getState();
			if (i = {
				animate: !1,
				coordinateToPixelTransform: this.coordinateToPixelTransform_,
				declutter: null,
				extent: Je(a.center, a.resolution, a.rotation, t),
				index: this.frameIndex_++,
				layerIndex: 0,
				layerStatesArray: this.getLayerGroup().getLayerStatesArray(),
				pixelRatio: this.pixelRatio_,
				pixelToCoordinateTransform: this.pixelToCoordinateTransform_,
				postRenderFunctions: [],
				size: t,
				tileQueue: this.tileQueue_,
				time: e,
				usedTiles: {},
				viewState: a,
				viewHints: r,
				wantedTiles: {},
				mapId: Xe(this),
				renderTargets: {}
			}, a.nextCenter && a.nextResolution) {
				let e = isNaN(a.nextRotation) ? a.rotation : a.nextRotation;
				i.nextExtent = Je(a.nextCenter, a.nextResolution, e, t);
			}
		}
		this.frameState_ = i, this.renderer_.renderFrame(i), i && (i.animate && this.render(), Array.prototype.push.apply(this.postRenderFunctions_, i.postRenderFunctions), r && (this.previousExtent_ && (Ye(this.previousExtent_) || it(i.extent, this.previousExtent_)) || (this.dispatchEvent(new pt(_t.MOVESTART, this, r)), this.previousExtent_ = rt(this.previousExtent_))), this.previousExtent_ && !i.viewHints[N.ANIMATING] && !i.viewHints[N.INTERACTING] && !it(i.extent, this.previousExtent_) && (this.dispatchEvent(new pt(_t.MOVEEND, this, i)), at(i.extent, this.previousExtent_))), this.dispatchEvent(new pt(_t.POSTRENDER, this, i)), this.updateRenderComplete_(), this.postRenderTimeoutHandle_ ||= setTimeout(() => {
			this.postRenderTimeoutHandle_ = void 0, this.handlePostRender();
		}, 0);
	}
	setLayerGroup(e) {
		let t = this.getLayerGroup();
		t && this.handleLayerRemove_(new Mr("removelayer", t)), this.set(M.LAYERGROUP, e);
	}
	setSize(e) {
		this.set(M.SIZE, e);
	}
	setTarget(e) {
		this.set(M.TARGET, e);
	}
	setView(e) {
		if (!e || e instanceof F) {
			this.set(M.VIEW, e);
			return;
		}
		this.set(M.VIEW, new F());
		let t = this;
		e.then(function(e) {
			t.setView(new F(e));
		});
	}
	updateSize() {
		let e = this.getTargetElement(), t;
		if (e) {
			let n, r;
			if (Ce(e)) {
				let t = e.getContext("2d").getTransform();
				n = e.width / t.a, r = e.height / t.d;
			} else {
				let t = getComputedStyle(e);
				n = e.offsetWidth - parseFloat(t.borderLeftWidth) - parseFloat(t.paddingLeft) - parseFloat(t.paddingRight) - parseFloat(t.borderRightWidth), r = e.offsetHeight - parseFloat(t.borderTopWidth) - parseFloat(t.paddingTop) - parseFloat(t.paddingBottom) - parseFloat(t.borderBottomWidth);
			}
			!isNaN(n) && !isNaN(r) && (t = [Math.max(0, n), Math.max(0, r)], !Me(t) && (e.offsetWidth || e.offsetHeight || e.getClientRects().length) && h("No map visible because the map container's width or height are 0."));
		}
		let n = this.getSize();
		!t || n && l(t, n) || (this.updateViewportSize_(t), this.setSize(t));
	}
	updateViewportSize_(e) {
		let t = this.getView();
		t && t.setViewportSize(e);
	}
};
function ns(e) {
	let t = null;
	e.keyboardEventTarget !== void 0 && (t = typeof e.keyboardEventTarget == "string" ? document.getElementById(e.keyboardEventTarget) : e.keyboardEventTarget);
	let n = {}, r = e.layers && typeof e.layers.getLayers == "function" ? e.layers : new Pr({ layers: e.layers });
	n[M.LAYERGROUP] = r, n[M.TARGET] = e.target, n[M.VIEW] = e.view instanceof F ? e.view : new F();
	let i;
	e.controls !== void 0 && (Array.isArray(e.controls) ? i = new A(e.controls.slice()) : (E(typeof e.controls.getArray == "function", "Expected `controls` to be an array or an `ol/Collection.js`"), i = e.controls));
	let a;
	e.interactions !== void 0 && (Array.isArray(e.interactions) ? a = new A(e.interactions.slice()) : (E(typeof e.interactions.getArray == "function", "Expected `interactions` to be an array or an `ol/Collection.js`"), a = e.interactions));
	let o;
	return e.overlays === void 0 ? o = new A() : Array.isArray(e.overlays) ? o = new A(e.overlays.slice()) : (E(typeof e.overlays.getArray == "function", "Expected `overlays` to be an array or an `ol/Collection.js`"), o = e.overlays), {
		controls: i,
		interactions: a,
		keyboardEventTarget: t,
		overlays: o,
		values: n
	};
}
// node_modules/ol/Overlay.js
var $ = {
	ELEMENT: "element",
	MAP: "map",
	OFFSET: "offset",
	POSITION: "position",
	POSITIONING: "positioning"
}, rs = class extends i {
	constructor(e) {
		super(), this.on, this.once, this.un, this.options = e, this.id = e.id, this.insertFirst = e.insertFirst === void 0 || e.insertFirst, this.stopEvent = e.stopEvent === void 0 || e.stopEvent, this.element = document.createElement("div"), this.element.className = e.className === void 0 ? "ol-overlay-container " + Fn : e.className, this.element.style.position = "absolute", this.element.style.pointerEvents = "auto", this.autoPan = e.autoPan === !0 ? {} : e.autoPan || void 0, this.rendered = {
			transform_: "",
			visible: !0
		}, this.mapPostrenderListenerKey = null, this.addChangeListener($.ELEMENT, this.handleElementChanged), this.addChangeListener($.MAP, this.handleMapChanged), this.addChangeListener($.OFFSET, this.handleOffsetChanged), this.addChangeListener($.POSITION, this.handlePositionChanged), this.addChangeListener($.POSITIONING, this.handlePositioningChanged), e.element !== void 0 && this.setElement(e.element), this.setOffset(e.offset === void 0 ? [0, 0] : e.offset), this.setPositioning(e.positioning || "top-left"), e.position !== void 0 && this.setPosition(e.position);
	}
	getElement() {
		return this.get($.ELEMENT);
	}
	getId() {
		return this.id;
	}
	getMap() {
		return this.get($.MAP) || null;
	}
	getOffset() {
		return this.get($.OFFSET);
	}
	getPosition() {
		return this.get($.POSITION);
	}
	getPositioning() {
		return this.get($.POSITIONING);
	}
	handleElementChanged() {
		ke(this.element);
		let e = this.getElement();
		e && this.element.appendChild(e);
	}
	handleMapChanged() {
		this.mapPostrenderListenerKey &&= (this.element?.remove(), S(this.mapPostrenderListenerKey), null);
		let e = this.getMap();
		if (e) {
			this.mapPostrenderListenerKey = f(e, _t.POSTRENDER, this.render, this), this.updatePixelPosition();
			let t = this.stopEvent ? e.getOverlayContainerStopEvent() : e.getOverlayContainer();
			t && (this.insertFirst ? t.insertBefore(this.element, t.childNodes[0] || null) : t.appendChild(this.element)), this.performAutoPan();
		}
	}
	render() {
		this.updatePixelPosition();
	}
	handleOffsetChanged() {
		this.updatePixelPosition();
	}
	handlePositionChanged() {
		this.updatePixelPosition(), this.performAutoPan();
	}
	handlePositioningChanged() {
		this.updatePixelPosition();
	}
	setElement(e) {
		this.set($.ELEMENT, e);
	}
	setMap(e) {
		this.set($.MAP, e);
	}
	setOffset(e) {
		this.set($.OFFSET, e);
	}
	setPosition(e) {
		this.set($.POSITION, e);
	}
	performAutoPan() {
		this.autoPan && this.panIntoView(this.autoPan);
	}
	panIntoView(e) {
		let t = this.getMap();
		if (!t || !t.getTargetElement() || !this.get($.POSITION)) return;
		let n = t.getSize(), r = this.getElement();
		if (!n || !r) return;
		let i = t.getTargetElement();
		if (!i) return;
		let a = this.getRect(i, n), o = this.getRect(r, [me(r), Le(r)]);
		e ||= {};
		let s = e.margin === void 0 ? 20 : e.margin;
		if (!ct(a, o)) {
			let n = o[0] - a[0], r = a[2] - o[2], i = o[1] - a[1], c = a[3] - o[3], l = [0, 0];
			if (n < 0 ? l[0] = n - s : r < 0 && (l[0] = Math.abs(r) + s), i < 0 ? l[1] = i - s : c < 0 && (l[1] = Math.abs(c) + s), l[0] !== 0 || l[1] !== 0) {
				let n = t.getView().getCenterInternal(), r = t.getPixelFromCoordinateInternal(n);
				if (!r) return;
				let i = [r[0] + l[0], r[1] + l[1]], a = e.animation || {};
				t.getView().animateInternal({
					center: t.getCoordinateFromPixelInternal(i),
					duration: a.duration,
					easing: a.easing
				});
			}
		}
	}
	getRect(e, t) {
		let n = e.getBoundingClientRect(), r = n.left + window.pageXOffset, i = n.top + window.pageYOffset;
		return [
			r,
			i,
			r + t[0],
			i + t[1]
		];
	}
	setPositioning(e) {
		this.set($.POSITIONING, e);
	}
	setVisible(e) {
		this.rendered.visible !== e && (this.element.style.display = e ? "" : "none", this.rendered.visible = e);
	}
	updatePixelPosition() {
		let e = this.getMap(), t = this.getPosition();
		if (!e || !e.isRendered() || !t) {
			this.setVisible(!1);
			return;
		}
		let n = e.getPixelFromCoordinate(t, { wrapX: !0 }), r = e.getSize();
		this.updateRenderedPosition(n, r);
	}
	updateRenderedPosition(e, t) {
		let n = this.element.style, r = this.getOffset(), i = this.getPositioning();
		this.setVisible(!0);
		let a = `${e[0] + r[0]}px`, o = `${e[1] + r[1]}px`, s = "0%", c = "0%";
		i == "bottom-right" || i == "center-right" || i == "top-right" ? s = "-100%" : (i == "bottom-center" || i == "center-center" || i == "top-center") && (s = "-50%"), i == "bottom-left" || i == "bottom-center" || i == "bottom-right" ? c = "-100%" : (i == "center-left" || i == "center-center" || i == "center-right") && (c = "-50%");
		let l = `translate(${s}, ${c}) translate(${a}, ${o})`;
		this.rendered.transform_ != l && (this.rendered.transform_ = l, n.transform = l);
	}
	getOptions() {
		return this.options;
	}
}, is = new g({
	code: "trpg-scene",
	units: "pixels"
}), as = (e) => [e.x, -e.y], os = (e) => ({
	x: e[0],
	y: -e[1]
}), ss = (e) => [
	e.minX,
	-e.maxY,
	e.maxX,
	-e.minY
], cs = 250, ls = (e) => new F({
	projection: is,
	center: e.center ?? [0, 0],
	resolution: e.resolution ?? 1,
	enableRotation: !1,
	constrainResolution: !1,
	smoothResolutionConstraint: !1,
	minResolution: 2 ** -(e.max ?? 20),
	maxResolution: 2 ** -(e.min ?? -20),
	...e.within ? {
		extent: ss(e.within),
		constrainOnlyCenter: !0,
		smoothExtentConstraint: !0
	} : {}
});
function us(e, t) {
	e.tabIndex = 0;
	let n = new ts({
		target: e,
		keyboardEventTarget: e,
		controls: [],
		view: ls({}),
		moveTolerance: 3,
		interactions: kr({
			altShiftDragRotate: !1,
			pinchRotate: !1,
			doubleClickZoom: !1,
			mouseWheelZoom: !1,
			shiftDragZoom: !1,
			dragPan: !1,
			keyboard: !1
		})
	}), r = new pr({ kinetic: new ut(-.005, .05, 100) });
	n.addInteraction(r), n.addInteraction(new xr({ condition: (e) => t() && ar(e) })), n.addInteraction(new Sr({ condition: (e) => t() && !e.originalEvent.ctrlKey && !e.originalEvent.metaKey }));
	let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = -20, s = 20, c = -20, l = null, u = {
		min: -20,
		max: 20
	}, d = () => n.getView(), f = () => {
		let t = n.getSize();
		return t ? {
			w: t[0],
			h: t[1]
		} : {
			w: e.clientWidth,
			h: e.clientHeight
		};
	}, p = () => -Math.log2(d().getResolution() ?? 1), m = () => os(d().getCenter() ?? [0, 0]), h = () => {
		let { w: e, h: t } = f(), n = 2 ** p(), r = m();
		return {
			k: n,
			ox: e / 2 - r.x * n,
			oy: t / 2 - r.y * n,
			w: e,
			h: t
		};
	}, g = (e) => Math.min(s, Math.max(o, e)), _ = (e) => {
		let t = h();
		return {
			x: t.ox + e.x * t.k,
			y: t.oy + e.y * t.k
		};
	}, v = (e) => {
		let t = h();
		return {
			x: (e.x - t.ox) / t.k,
			y: (e.y - t.oy) / t.k
		};
	}, y = (t) => {
		let n = e.getBoundingClientRect();
		return {
			x: t.clientX - n.left,
			y: t.clientY - n.top
		};
	}, ee = "", b = "";
	n.on("postrender", () => {
		let e = d().getCenter(), t = n.getSize(), r = `${e}|${d().getResolution()}|${t}`;
		if (r !== ee) {
			ee = r;
			for (let e of i) e();
		}
		if (r !== b && !d().getAnimating() && !d().getInteracting()) {
			b = r;
			for (let e of a) e();
		}
	});
	function te(e, t = !0) {
		let n = d(), r = {
			...e.center ? { center: as(e.center) } : {},
			...e.zoom === void 0 ? {} : { resolution: 2 ** -g(e.zoom) },
			...e.anchor ? { anchor: as(e.anchor) } : {}
		};
		n.cancelAnimations(), t ? n.animate({
			...r,
			duration: cs
		}) : (r.resolution && e.anchor ? n.adjustResolution(r.resolution / n.getResolution(), as(e.anchor)) : r.resolution && n.setResolution(r.resolution), r.center && n.setCenter(r.center));
	}
	let x = (e, t) => {
		let { w: n, h: r } = f();
		return Math.log2(Math.min(Math.max(1, n - t * 2) / Math.max(1e-9, e.maxX - e.minX), Math.max(1, r - t * 2) / Math.max(1e-9, e.maxY - e.minY)));
	}, ne = (e, t, n = !0) => te({
		center: {
			x: (e.minX + e.maxX) / 2,
			y: (e.minY + e.maxY) / 2
		},
		zoom: x(e, t)
	}, n);
	function re(e, t) {
		l = e, u = t, o = t.min, s = Math.max(t.max, c);
		let r = e.maxX - e.minX, i = e.maxY - e.minY;
		n.setView(ls({
			center: d().getCenter() ?? [0, 0],
			resolution: 2 ** -g(p()),
			min: o,
			max: s,
			within: {
				minX: e.minX - r,
				minY: e.minY - i,
				maxX: e.maxX + r,
				maxY: e.maxY + i
			}
		}));
	}
	function ie(e) {
		e !== c && (c = e, l && s !== Math.max(u.max, c) && re(l, u));
	}
	let ae = /* @__PURE__ */ new Set(), oe = /* @__PURE__ */ new Set(), S = null;
	n.on("click", (e) => {
		let t = e, [n, r] = t.pixel, i = Date.now(), a = t.originalEvent.pointerType === "touch" ? 20 : 6, o = !!S && i - S.t < 450 && Math.hypot(S.x - n, S.y - r) < a;
		S = o ? null : {
			x: n,
			y: r,
			t: i
		};
		for (let e of ae) if (e(t, o) === !0) return;
		if (o) for (let e of oe) e(t);
	});
	let se = 0, C = null, ce = 0, w, le = /* @__PURE__ */ new Set(), ue = (e) => {
		e.preventDefault();
		for (let e of le) e();
		se += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1), C = y(e), w ? clearTimeout(w) : d().beginInteraction(), w = setTimeout(() => {
			w = void 0, d().getInteracting() && d().endInteraction(0);
		}, 120), ce ||= requestAnimationFrame(() => {
			ce = 0;
			let e = p() - se * .0015 / Math.LN2;
			se = 0, C && te({
				zoom: e,
				anchor: v(C)
			}, !1);
		});
	};
	e.addEventListener("wheel", ue, { passive: !1 });
	let T = (e) => (t) => (e.add(t), () => {
		e.delete(t);
	});
	return {
		map: n,
		host: e,
		size: f,
		zoom: p,
		center: m,
		screen: h,
		toScreen: _,
		fromScreen: v,
		rel: y,
		clamp: g,
		moveTo: te,
		fit: ne,
		zoomFor: x,
		limit: re,
		reach: ie,
		minZoom: () => o,
		maxZoom: () => s,
		onMove: T(i),
		onRest: T(a),
		onWheel: T(le),
		onClick: T(ae),
		onDouble: T(oe),
		pointOf: (e) => os(e.coordinate),
		panning: (e) => {
			r.setActive(e);
		},
		destroy: () => {
			cancelAnimationFrame(ce), clearTimeout(w), ae.clear(), oe.clear(), e.removeEventListener("wheel", ue), i.clear(), a.clear(), n.setTarget(void 0), n.dispose();
		}
	};
}
function ds(e, t, n) {
	let r = e;
	return e instanceof HTMLCanvasElement && (r = document.createElement("div"), r.className = "mn-paint", r.style.cssText = "inset:0;pointer-events:none", e.style.position = "absolute", r.append(e)), r.style.position = "absolute", new Ir({
		zIndex: t,
		render: (e) => {
			let [t, i] = e.size, a = 1 / e.viewState.resolution, [o, s] = e.viewState.center;
			return n({
				k: a,
				ox: t / 2 - o * a,
				oy: i / 2 + s * a,
				w: t,
				h: i
			}), r;
		}
	});
}
function fs(e, t, n) {
	let r = document.createElement("canvas"), i = r.getContext("2d");
	return r.className = e, r.style.cssText = "left:0;top:0;pointer-events:none", ds(r, t, (e) => {
		let t = window.devicePixelRatio || 1, a = Math.round(e.w * t), o = Math.round(e.h * t);
		(r.width !== a || r.height !== o) && (r.width = a, r.height = o), r.style.width = `${e.w}px`, r.style.height = `${e.h}px`, i.save();
		try {
			i.setTransform(t, 0, 0, t, 0, 0), i.clearRect(0, 0, e.w, e.h), n(i, e);
		} finally {
			i.restore();
		}
	});
}
var ps = {
	base: 0,
	tiles: 100,
	objects: 150,
	light: 160,
	head: 170,
	marks: 180,
	grid: 200,
	features: 300,
	ring: 400,
	select: 410,
	pulse: 420,
	labels: 430,
	tools: 440,
	handles: 450
};
function ms(e, t, n, r) {
	let i = new rs({
		element: t,
		position: as(n),
		offset: r,
		stopEvent: !0
	});
	return e.map.addOverlay(i), {
		move: (e) => i.setPosition(as(e)),
		remove: () => {
			e.map.removeOverlay(i);
		}
	};
}
function hs(e, t, n) {
	t.style.touchAction = "none", t.addEventListener("pointerdown", (t) => {
		if (t.button > 0) return;
		let r = e.rel(t), i = e.toScreen(n.where()), a = n.enabled(), o = !1, s = (t) => {
			let n = e.rel(t);
			return e.fromScreen({
				x: i.x + n.x - r.x,
				y: i.y + n.y - r.y
			});
		}, c = (i) => {
			if (i.pointerId !== t.pointerId) return;
			let c = e.rel(i);
			if (!o) {
				if (!a || Math.hypot(c.x - r.x, c.y - r.y) < 3) return;
				o = !0, n.start?.();
			}
			n.move(s(i), i);
		}, l = (e) => {
			if (e.pointerId === t.pointerId) {
				for (let [e, t] of [
					["pointermove", c],
					["pointerup", l],
					["pointercancel", l]
				]) window.removeEventListener(e, t);
				o ? n.end(s(e), e, e.type === "pointercancel") : e.type === "pointerup" && n.tap();
			}
		};
		for (let [e, t] of [
			["pointermove", c],
			["pointerup", l],
			["pointercancel", l]
		]) window.addEventListener(e, t);
	});
}
export { Jt as $, Ua as A, mn as B, Ia as C, Ya as D, Fa as E, Ir as F, $t as G, cn as H, Fr as I, en as J, nn as K, gn as L, Y as M, wi as N, Ja as O, Vr as P, Kt as Q, hn as R, Ma as S, Pa as T, on as U, sn as V, Qt as W, Xt as X, Yt as Y, Zt as Z, $a as _, hs as a, jt as at, Aa as b, ms as c, wt as ct, qo as d, k as dt, Wt as et, uo as f, eo as g, no as h, ds as i, Lt as it, Ea as j, qa as k, as as l, N as lt, ro as m, ps as n, zt as nt, ss as o, Pt as ot, io as p, rn as q, us as r, Vt as rt, fs as s, Tt as st, is as t, Ht as tt, Yo as u, A as ut, ka as v, Na as w, ja as x, Oa as y, fn as z };
