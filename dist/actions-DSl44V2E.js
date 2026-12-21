import { n as e, t } from "./rolldown-runtime-QGRDbDUS.js";
import { F as n, _ as r, v as i, z as a } from "./corpus-shape-DNAuDIJx.js";
import { a as o } from "./protocol-C5I08McI.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function s(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var c = {}, l = [], u = () => {}, d = () => !1, f = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), p = (e) => e.startsWith("onUpdate:"), m = Object.assign, h = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, g = Object.prototype.hasOwnProperty, _ = (e, t) => g.call(e, t), v = Array.isArray, y = (e) => k(e) === "[object Map]", b = (e) => k(e) === "[object Set]", x = (e) => k(e) === "[object Date]", S = (e) => k(e) === "[object RegExp]", C = (e) => typeof e == "function", w = (e) => typeof e == "string", T = (e) => typeof e == "symbol", E = (e) => typeof e == "object" && !!e, D = (e) => (E(e) || C(e)) && C(e.then) && C(e.catch), O = Object.prototype.toString, k = (e) => O.call(e), ee = (e) => k(e).slice(8, -1), te = (e) => k(e) === "[object Object]", ne = (e) => w(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, re = /* @__PURE__ */ s(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), ie = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, A = /-\w/g, j = ie((e) => e.replace(A, (e) => e.slice(1).toUpperCase())), ae = /\B([A-Z])/g, oe = ie((e) => e.replace(ae, "-$1").toLowerCase()), se = ie((e) => e.charAt(0).toUpperCase() + e.slice(1)), ce = ie((e) => e ? `on${se(e)}` : ""), le = (e, t) => !Object.is(e, t), ue = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, de = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, fe = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, pe = (e) => {
	let t = w(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, me, he = () => me ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, ge = /* @__PURE__ */ s("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function M(e) {
	if (v(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = w(r) ? ye(r) : M(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (w(e) || E(e)) return e;
}
var _e = /;(?![^(]*\))/g, N = /:([^]+)/, ve = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ye(e) {
	let t = {};
	return e.replace(ve, (e) => e.startsWith("/*") ? "" : e).split(_e).forEach((e) => {
		if (e) {
			let n = e.split(N);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function be(e) {
	let t = "";
	if (w(e)) t = e;
	else if (v(e)) for (let n = 0; n < e.length; n++) {
		let r = be(e[n]);
		r && (t += r + " ");
	}
	else if (E(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function P(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !w(t) && (e.class = be(t)), n && (e.style = M(n)), e;
}
var F = /* @__PURE__ */ s("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function xe(e) {
	return !!e || e === "";
}
function Se(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Ee(e[i], t[i], n);
	return r;
}
function Ce(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Ee(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function we(e, t, n) {
	let r = y(e), i = y(t);
	if (r || i || (r = b(e), i = b(t), r || i)) return r && i ? Ce(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !Ee(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function Te(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Ee(e, t, n) {
	if (e === t) return !0;
	let r = x(e), i = x(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = T(e), i = T(t), r || i ? e === t : (r = v(e), i = v(t), r || i ? r && i ? Te(e, t, n, Se) : !1 : (r = E(e), i = E(t), r || i ? !r || !i ? !1 : Te(e, t, n, we) : String(e) === String(t))));
}
function De(e, t) {
	return e.findIndex((e) => Ee(e, t));
}
var Oe = (e) => !!(e && e.__v_isRef === !0), I = (e) => w(e) ? e : e == null ? "" : v(e) || E(e) && (e.toString === O || !C(e.toString)) ? Oe(e) ? I(e.value) : JSON.stringify(e, L, 2) : String(e), L = (e, t) => Oe(t) ? L(e, t.value) : y(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ke(t, r) + " =>"] = n, e), {}) } : b(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ke(e)) } : T(t) ? ke(t) : E(t) && !v(t) && !te(t) ? String(t) : t, ke = (e, t = "") => T(e) ? `Symbol(${e.description ?? t})` : e;
function Ae(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var je, R = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && je && (je.active ? (this.parent = je, this.index = (je.scopes || (je.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = je;
			try {
				return je = this, e();
			} finally {
				je = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = je, je = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (je === this) je = this.prevScope;
			else {
				let e = je;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function Me(e) {
	return new R(e);
}
function Ne() {
	return je;
}
function Pe(e, t = !1) {
	je && je.cleanups.push(e);
}
var Fe, z = /* @__PURE__ */ new WeakSet(), Ie = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, je && (je.active ? je.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, z.has(this) && (z.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Be(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Xe(this), Ue(this);
		let e = Fe, t = U;
		Fe = this, U = !0;
		try {
			return this.fn();
		} finally {
			We(this), Fe = e, U = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Ke(e);
			this.deps = this.depsTail = void 0, Xe(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? z.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Ge(this) && this.run();
	}
	get dirty() {
		return Ge(this);
	}
}, Le = 0, Re, ze;
function Be(e, t = !1) {
	e.flags |= 8, t ? (e.next = ze, ze = e) : (e.next = Re, Re = e);
}
function Ve() {
	Le++;
}
function He() {
	if (--Le > 0) return;
	if (ze) {
		let e = ze;
		for (ze = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Re;) {
		let t = Re;
		for (Re = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Ue(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function We(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Ke(r), V(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Ge(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (B(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function B(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ze) || (e.globalVersion = Ze, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ge(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = Fe, r = U;
	Fe = e, U = !0;
	try {
		Ue(e);
		let n = e.fn(e._value);
		(t.version === 0 || le(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		Fe = n, U = r, We(e), e.flags &= -3;
	}
}
function Ke(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Ke(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function V(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function H(e, t) {
	e.effect instanceof Ie && (e = e.effect.fn);
	let n = new Ie(e);
	t && m(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function qe(e) {
	e.effect.stop();
}
var U = !0, W = [];
function Je() {
	W.push(U), U = !1;
}
function Ye() {
	let e = W.pop();
	U = e === void 0 || e;
}
function Xe(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = Fe;
		Fe = void 0;
		try {
			t();
		} finally {
			Fe = e;
		}
	}
}
var Ze = 0, Qe = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, $e = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!Fe || !U || Fe === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== Fe) t = this.activeLink = new Qe(Fe, this), Fe.deps ? (t.prevDep = Fe.depsTail, Fe.depsTail.nextDep = t, Fe.depsTail = t) : Fe.deps = Fe.depsTail = t, et(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = Fe.depsTail, t.nextDep = void 0, Fe.depsTail.nextDep = t, Fe.depsTail = t, Fe.deps === t && (Fe.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ze++, this.notify(e);
	}
	notify(e) {
		Ve();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			He();
		}
	}
};
function et(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) et(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var tt = /* @__PURE__ */ new WeakMap(), nt = /* @__PURE__ */ Symbol(""), rt = /* @__PURE__ */ Symbol(""), it = /* @__PURE__ */ Symbol("");
function at(e, t, n) {
	if (U && Fe) {
		let t = tt.get(e);
		t || tt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new $e()), r.map = t, r.key = n), r.track();
	}
}
function ot(e, t, n, r, i, a) {
	let o = tt.get(e);
	if (!o) {
		Ze++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ve(), t === "clear") o.forEach(s);
	else {
		let i = v(e), a = i && ne(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === it || !T(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(it)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(nt)), y(e) && s(o.get(rt)));
				break;
			case "delete":
				i || (s(o.get(nt)), y(e) && s(o.get(rt)));
				break;
			case "set": y(e) && s(o.get(nt));
		}
	}
	He();
}
function st(e, t) {
	let n = tt.get(e);
	return n && n.get(t);
}
function ct(e) {
	let t = /* @__PURE__ */ Y(e);
	return t === e || (at(t, "iterate", it), /* @__PURE__ */ qt(e)) ? t : /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e) ? t.map((e) => Zt(Xt(e))) : t.map(Zt) : t.map(Xt);
}
function lt(e) {
	return at(e = /* @__PURE__ */ Y(e), "iterate", it), e;
}
function ut(e, t) {
	return /* @__PURE__ */ Kt(e) ? Zt(/* @__PURE__ */ Gt(e) ? Xt(t) : t) : Xt(t);
}
var dt = {
	__proto__: null,
	[Symbol.iterator]() {
		return ft(this, Symbol.iterator, (e) => ut(this, e));
	},
	concat(...e) {
		return ct(this).concat(...e.map((e) => v(e) ? ct(e) : e));
	},
	entries() {
		return ft(this, "entries", (e) => (e[1] = ut(this, e[1]), e));
	},
	every(e, t) {
		return ht(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return ht(this, "filter", e, t, (e) => e.map((e) => ut(this, e)), arguments);
	},
	find(e, t) {
		return ht(this, "find", e, t, (e) => ut(this, e), arguments);
	},
	findIndex(e, t) {
		return ht(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return ht(this, "findLast", e, t, (e) => ut(this, e), arguments);
	},
	findLastIndex(e, t) {
		return ht(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return ht(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return _t(this, "includes", e);
	},
	indexOf(...e) {
		return _t(this, "indexOf", e);
	},
	join(e) {
		return ct(this).join(e);
	},
	lastIndexOf(...e) {
		return _t(this, "lastIndexOf", e);
	},
	map(e, t) {
		return ht(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return vt(this, "pop");
	},
	push(...e) {
		return vt(this, "push", e);
	},
	reduce(e, ...t) {
		return gt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return gt(this, "reduceRight", e, t);
	},
	shift() {
		return vt(this, "shift");
	},
	some(e, t) {
		return ht(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return vt(this, "splice", e);
	},
	toReversed() {
		return ct(this).toReversed();
	},
	toSorted(e) {
		return ct(this).toSorted(e);
	},
	toSpliced(...e) {
		return ct(this).toSpliced(...e);
	},
	unshift(...e) {
		return vt(this, "unshift", e);
	},
	values() {
		return ft(this, "values", (e) => ut(this, e));
	}
};
function ft(e, t, n) {
	let r = lt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ qt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => pt(a.next(), n), i !== mt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => pt(a._next(), n);
	}
	return a;
}
function pt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var mt = Array.prototype;
function ht(e, t, n, r, i, a) {
	let o = lt(e), s = o !== e && !/* @__PURE__ */ qt(e), c = o[t];
	if (c !== mt[t]) {
		let t = c.apply(e, a);
		return s ? Xt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, ut(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function gt(e, t, n, r) {
	let i = lt(e), a = i !== e && !/* @__PURE__ */ qt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = ut(e, t)), n.call(this, t, ut(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? ut(e, c) : c;
}
function _t(e, t, n) {
	let r = /* @__PURE__ */ Y(e);
	at(r, "iterate", it);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Jt(n[0]) ? (n[0] = /* @__PURE__ */ Y(n[0]), r[t](...n)) : i;
}
function vt(e, t, n = []) {
	Je(), Ve();
	let r = (/* @__PURE__ */ Y(e))[t].apply(e, n);
	return He(), Ye(), r;
}
var yt = /* @__PURE__ */ s("__proto__,__v_isRef,__isVue"), bt = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(T));
function xt(e) {
	T(e) || (e = String(e));
	let t = /* @__PURE__ */ Y(this);
	return at(t, "has", e), t.hasOwnProperty(e);
}
var St = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Rt : Lt : i ? It : Ft).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = v(e);
		if (!r) {
			let e;
			if (a && (e = dt[t])) return e;
			if (t === "hasOwnProperty") return xt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Qt(e) ? e : n);
		if ((T(t) ? bt.has(t) : yt(t)) || (r || at(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Qt(o)) {
			let e = a && ne(t) ? o : o.value;
			return r && E(e) ? /* @__PURE__ */ Ht(e) : e;
		}
		return E(o) ? r ? /* @__PURE__ */ Ht(o) : /* @__PURE__ */ Bt(o) : o;
	}
}, Ct = class extends St {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = v(e) && ne(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Kt(i);
			if (!/* @__PURE__ */ qt(n) && !/* @__PURE__ */ Kt(n) && (i = /* @__PURE__ */ Y(i), n = /* @__PURE__ */ Y(n)), !a && /* @__PURE__ */ Qt(i) && !/* @__PURE__ */ Qt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : _(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Qt(e) ? e : r);
		return e === /* @__PURE__ */ Y(r) && s && (o ? le(n, i) && ot(e, "set", t, n, i) : ot(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = _(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && ot(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return T(t) && bt.has(t) || at(e, "has", t), n;
	}
	ownKeys(e) {
		return at(e, "iterate", v(e) ? "length" : nt), Reflect.ownKeys(e);
	}
}, wt = class extends St {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Tt = /* @__PURE__ */ new Ct(), Et = /* @__PURE__ */ new wt(), Dt = /* @__PURE__ */ new Ct(!0), Ot = /* @__PURE__ */ new wt(!0), kt = (e) => e, At = (e) => Reflect.getPrototypeOf(e);
function G(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ Y(i), o = y(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? kt : t ? Zt : Xt;
		return !t && at(a, "iterate", c ? rt : nt), m(Object.create(l), { next() {
			let { value: e, done: t } = l.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [u(e[0]), u(e[1])] : u(e),
				done: t
			};
		} });
	};
}
function jt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Mt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ Y(r), a = /* @__PURE__ */ Y(n);
			e || (le(n, a) && at(i, "get", n), at(i, "get", a));
			let { has: o } = At(i), s = t ? kt : e ? Zt : Xt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && at(/* @__PURE__ */ Y(t), "iterate", nt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ Y(n), i = /* @__PURE__ */ Y(t);
			return e || (le(t, i) && at(r, "has", t), at(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ Y(a), s = t ? kt : e ? Zt : Xt;
			return !e && at(o, "iterate", nt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return m(n, e ? {
		add: jt("add"),
		set: jt("set"),
		delete: jt("delete"),
		clear: jt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ Y(this), r = At(n), i = /* @__PURE__ */ Y(e), a = !t && !/* @__PURE__ */ qt(e) && !/* @__PURE__ */ Kt(e) ? i : e;
			return r.has.call(n, a) || le(e, a) && r.has.call(n, e) || le(i, a) && r.has.call(n, i) || (n.add(a), ot(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ qt(n) || /* @__PURE__ */ Kt(n) || (n = /* @__PURE__ */ Y(n));
			let r = /* @__PURE__ */ Y(this), { has: i, get: a } = At(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ Y(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? le(n, s) && ot(r, "set", e, n, s) : ot(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ Y(this), { has: n, get: r } = At(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ Y(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && ot(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ Y(this), t = e.size !== 0, n = e.clear();
			return t && ot(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = G(r, e, t);
	}), n;
}
function Nt(e, t) {
	let n = Mt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(_(n, i) && i in r ? n : r, i, a);
}
var K = { get: /* @__PURE__ */ Nt(!1, !1) }, Pt = { get: /* @__PURE__ */ Nt(!1, !0) }, q = { get: /* @__PURE__ */ Nt(!0, !1) }, J = { get: /* @__PURE__ */ Nt(!0, !0) }, Ft = /* @__PURE__ */ new WeakMap(), It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap();
function zt(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
	return /* @__PURE__ */ Kt(e) ? e : Wt(e, !1, Tt, K, Ft);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Wt(e, !1, Dt, Pt, It);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return Wt(e, !0, Et, q, Lt);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return Wt(e, !0, Ot, J, Rt);
}
function Wt(e, t, n, r, i) {
	if (!E(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = zt(ee(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function qt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Y(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ Y(t) : e;
}
function Yt(e) {
	return !_(e, "__v_skip") && Object.isExtensible(e) && de(e, "__v_skip", !0), e;
}
var Xt = (e) => E(e) ? /* @__PURE__ */ Bt(e) : e, Zt = (e) => E(e) ? /* @__PURE__ */ Ht(e) : e;
// @__NO_SIDE_EFFECTS__
function Qt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function X(e) {
	return en(e, !1);
}
// @__NO_SIDE_EFFECTS__
function $t(e) {
	return en(e, !0);
}
function en(e, t) {
	return /* @__PURE__ */ Qt(e) ? e : new tn(e, t);
}
var tn = class {
	constructor(e, t) {
		this.dep = new $e(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ Y(e), this._value = t ? e : Xt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ qt(e) || /* @__PURE__ */ Kt(e);
		e = n ? e : /* @__PURE__ */ Y(e), le(e, t) && (this._rawValue = e, this._value = n ? e : Xt(e), this.dep.trigger());
	}
};
function nn(e) {
	e.dep && e.dep.trigger();
}
function rn(e) {
	return /* @__PURE__ */ Qt(e) ? e.value : e;
}
function an(e) {
	return C(e) ? e() : rn(e);
}
var on = {
	get: (e, t, n) => t === "__v_raw" ? e : rn(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Qt(i) && !/* @__PURE__ */ Qt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function sn(e) {
	return /* @__PURE__ */ Gt(e) ? e : new Proxy(e, on);
}
var cn = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new $e(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function ln(e) {
	return new cn(e);
}
// @__NO_SIDE_EFFECTS__
function un(e) {
	let t = v(e) ? Array(e.length) : {};
	for (let n in e) t[n] = mn(e, n);
	return t;
}
var dn = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = T(t) ? t : String(t), this._raw = /* @__PURE__ */ Y(e);
		let r = !0, i = e;
		if (!v(e) || T(this._key) || !ne(this._key)) do
			r = !/* @__PURE__ */ Jt(i) || /* @__PURE__ */ qt(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = rn(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ Qt(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ Qt(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return st(this._raw, this._key);
	}
}, fn = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function pn(e, t, n) {
	return /* @__PURE__ */ Qt(e) ? e : C(e) ? new fn(e) : E(e) && arguments.length > 1 ? mn(e, t, n) : /* @__PURE__ */ X(e);
}
function mn(e, t, n) {
	return new dn(e, t, n);
}
var hn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new $e(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ze - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && Fe !== this) return Be(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return B(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function gn(e, t, n = !1) {
	let r, i;
	return C(e) ? r = e : (r = e.get, i = e.set), new hn(r, i, n);
}
var _n = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, vn = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, yn = {}, bn = /* @__PURE__ */ new WeakMap(), xn = void 0;
function Sn() {
	return xn;
}
function Cn(e, t = !1, n = xn) {
	if (n) {
		let t = bn.get(n);
		t || bn.set(n, t = []), t.push(e);
	}
}
function wn(e, t, n = c) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: l } = n, d = (e) => i ? e : /* @__PURE__ */ qt(e) || i === !1 || i === 0 ? Tn(e, 1) : Tn(e), f, p, m, g, _ = !1, y = !1;
	if (/* @__PURE__ */ Qt(e) ? (p = () => e.value, _ = /* @__PURE__ */ qt(e)) : /* @__PURE__ */ Gt(e) ? (p = () => d(e), _ = !0) : v(e) ? (y = !0, _ = e.some((e) => /* @__PURE__ */ Gt(e) || /* @__PURE__ */ qt(e)), p = () => e.map((e) => {
		if (/* @__PURE__ */ Qt(e)) return e.value;
		if (/* @__PURE__ */ Gt(e)) return d(e);
		if (C(e)) return l ? l(e, 2) : e();
	})) : p = C(e) ? t ? l ? () => l(e, 2) : e : () => {
		if (m) {
			Je();
			try {
				m();
			} finally {
				Ye();
			}
		}
		let t = xn;
		xn = f;
		try {
			return l ? l(e, 3, [g]) : e(g);
		} finally {
			xn = t;
		}
	} : u, t && i) {
		let e = p, t = i === !0 ? Infinity : i;
		p = () => Tn(e(), t);
	}
	let b = Ne(), x = () => {
		f.stop(), b && b.active && h(b.effects, f);
	};
	if (a && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				x();
			}
		};
	}
	let S = y ? Array(e.length).fill(yn) : yn, w = (e) => {
		if (f.flags & 1 && (f.dirty || e)) {
			if (t) {
				let n = f.run();
				if (e || i || _ || (y ? n.some((e, t) => le(e, S[t])) : le(n, S))) {
					let e = xn;
					Je();
					try {
						m && m(), xn = f;
						let e = [
							n,
							S === yn ? void 0 : y && S[0] === yn ? [] : S,
							g
						];
						S = n, l ? l(t, 3, e) : t(...e);
					} finally {
						xn = e, Ye();
					}
				}
			} else f.run();
		}
	};
	return s && s(w), f = new Ie(p), f.scheduler = o ? () => o(w, !1) : w, g = (e) => Cn(e, !1, f), m = f.onStop = () => {
		let e = bn.get(f);
		if (e) {
			if (l) l(e, 4);
			else for (let t of e) t();
			bn.delete(f);
		}
	}, t ? r ? w(!0) : S = f.run() : o ? o(w.bind(null, !0), !0) : f.run(), x.pause = f.pause.bind(f), x.resume = f.resume.bind(f), x.stop = x, x;
}
function Tn(e, t = Infinity, n) {
	if (t <= 0 || !E(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Qt(e)) Tn(e.value, t, n);
	else if (v(e)) for (let r = 0; r < e.length; r++) Tn(e[r], t, n);
	else if (b(e) || y(e)) e.forEach((e) => {
		Tn(e, t, n);
	});
	else if (te(e)) {
		for (let r in e) Tn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Tn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var En = [];
function Dn(e) {
	En.push(e);
}
function On() {
	En.pop();
}
function kn(e, t) {}
var An = {
	SETUP_FUNCTION: 0,
	0: "SETUP_FUNCTION",
	RENDER_FUNCTION: 1,
	1: "RENDER_FUNCTION",
	NATIVE_EVENT_HANDLER: 5,
	5: "NATIVE_EVENT_HANDLER",
	COMPONENT_EVENT_HANDLER: 6,
	6: "COMPONENT_EVENT_HANDLER",
	VNODE_HOOK: 7,
	7: "VNODE_HOOK",
	DIRECTIVE_HOOK: 8,
	8: "DIRECTIVE_HOOK",
	TRANSITION_HOOK: 9,
	9: "TRANSITION_HOOK",
	APP_ERROR_HANDLER: 10,
	10: "APP_ERROR_HANDLER",
	APP_WARN_HANDLER: 11,
	11: "APP_WARN_HANDLER",
	FUNCTION_REF: 12,
	12: "FUNCTION_REF",
	ASYNC_COMPONENT_LOADER: 13,
	13: "ASYNC_COMPONENT_LOADER",
	SCHEDULER: 14,
	14: "SCHEDULER",
	COMPONENT_UPDATE: 15,
	15: "COMPONENT_UPDATE",
	APP_UNMOUNT_CLEANUP: 16,
	16: "APP_UNMOUNT_CLEANUP"
}, jn = {
	sp: "serverPrefetch hook",
	bc: "beforeCreate hook",
	c: "created hook",
	bm: "beforeMount hook",
	m: "mounted hook",
	bu: "beforeUpdate hook",
	u: "updated",
	bum: "beforeUnmount hook",
	um: "unmounted hook",
	a: "activated hook",
	da: "deactivated hook",
	ec: "errorCaptured hook",
	rtc: "renderTracked hook",
	rtg: "renderTriggered hook",
	0: "setup function",
	1: "render function",
	2: "watcher getter",
	3: "watcher callback",
	4: "watcher cleanup function",
	5: "native event handler",
	6: "component event handler",
	7: "vnode hook",
	8: "directive hook",
	9: "transition hook",
	10: "app errorHandler",
	11: "app warnHandler",
	12: "ref function",
	13: "async component loader",
	14: "scheduler flush",
	15: "component update",
	16: "app unmount cleanup function"
};
function Mn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		Pn(e, t, n);
	}
}
function Nn(e, t, n, r) {
	if (C(e)) {
		let i = Mn(e, t, n, r);
		return i && D(i) && i.catch((e) => {
			Pn(e, t, n);
		}), i;
	}
	if (v(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Nn(e[a], t, n, r));
		return i;
	}
}
function Pn(e, t, n, r = !0) {
	let i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: o } = t && t.appContext.config || c;
	if (t) {
		let r = t.parent, i = t.proxy, o = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t) {
				for (let n = 0; n < t.length; n++) if (t[n](e, i, o) === !1) return;
			}
			r = r.parent;
		}
		if (a) {
			Je(), Mn(a, null, 10, [
				e,
				i,
				o
			]), Ye();
			return;
		}
	}
	Fn(e, n, i, r, o);
}
function Fn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var In = [], Ln = -1, Rn = [], zn = null, Bn = 0, Vn = /* @__PURE__ */ Promise.resolve(), Hn = null;
function Un(e) {
	let t = Hn || Vn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Wn(e) {
	let t = Ln + 1, n = In.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = In[r], a = Qn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Gn(e) {
	if (!(e.flags & 1)) {
		let t = Qn(e), n = In[In.length - 1];
		!n || !(e.flags & 2) && t >= Qn(n) ? In.push(e) : In.splice(Wn(t), 0, e), e.flags |= 1, Kn();
	}
}
function Kn() {
	Hn ||= Vn.then($n);
}
function qn(e) {
	if (!v(e)) zn && e.id === -1 ? zn.splice(Bn + 1, 0, e) : e.flags & 1 || (Rn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) Rn.push(e[t]);
	Kn();
}
function Jn(e, t, n, r = Ln + 1) {
	for (; r < In.length; r++) {
		let n = In[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			In.splice(r, 1), r = e ? r - 1 : Ln, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Yn(e, t, n = 0) {
	if (Rn.length) {
		let e = Rn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < Rn.length; i++) {
				let a = Rn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? Rn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => Qn(e) - Qn(t));
		if (Rn.length = r, zn) {
			for (let e = 0; e < i.length; e++) zn.push(i[e]);
			return;
		}
		for (zn = i, Bn = 0; Bn < zn.length; Bn++) {
			let e = zn[Bn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		zn = null, Bn = 0;
	}
}
var Xn = !1;
function Zn(e, t) {
	if (Xn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(Rn);
	e(), Xn = !0;
	try {
		Jn(void 0, t), Yn(void 0, n, t);
	} finally {
		Xn = !1;
	}
}
var Qn = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function $n(e) {
	try {
		for (Ln = 0; Ln < In.length; Ln++) {
			let e = In[Ln];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Mn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; Ln < In.length; Ln++) {
			let e = In[Ln];
			e && (e.flags &= -2);
		}
		Ln = -1, In.length = 0, Yn(e), Hn = null, (In.length || Rn.length) && $n(e);
	}
}
var er, tr = [];
function nr(e, t) {
	er = e, er ? (er.enabled = !0, tr.forEach(({ event: e, args: t }) => er.emit(e, ...t)), tr = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		nr(e, t);
	}), setTimeout(() => {
		er || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, tr = []);
	}, 3e3)) : tr = [];
}
var rr = null, ir = null;
function ar(e) {
	let t = rr;
	return rr = e, ir = e && e.type.__scopeId || null, t;
}
function or(e) {
	ir = e;
}
function sr() {
	ir = null;
}
var cr = (e) => lr;
function lr(e, t = rr, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && fs(-1);
		let i = ar(t), a = ss.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = ss.length; e > a; e--) us();
			ar(i), r._d && fs(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function ur(e, t) {
	if (rr === null) return e;
	let n = nc(rr), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = c] = t[e];
		i && (C(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Tn(a), r.push({
			dir: i,
			instance: n,
			value: a,
			oldValue: void 0,
			arg: o,
			modifiers: s
		}));
	}
	return e;
}
function dr(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (Je(), Nn(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), Ye());
	}
}
function fr(e, t) {
	if (Rs) {
		let n = Rs.provides, r = Rs.parent && Rs.parent.provides;
		r === n && (n = Rs.provides = Object.create(r)), n[e] = t;
	}
}
function pr(e, t, n = !1) {
	let r = zs();
	if (r || Qa) {
		let i = Qa ? Qa._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && C(t) ? t.call(r && r.proxy) : t;
	}
}
function mr() {
	return !!(zs() || Qa);
}
var hr = /* @__PURE__ */ Symbol.for("v-scx"), gr = () => pr(hr);
function _r(e, t) {
	return xr(e, null, t);
}
function vr(e, t) {
	return xr(e, null, { flush: "post" });
}
function yr(e, t) {
	return xr(e, null, { flush: "sync" });
}
function br(e, t, n) {
	return xr(e, t, n);
}
function xr(e, t, n = c) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = m({}, n), l = t && r || !t && a !== "post", d;
	if (Gs) {
		if (a === "sync") {
			let e = gr();
			d = e.__watcherHandles ||= [];
		} else if (!l) {
			let e = () => {};
			return e.stop = u, e.resume = u, e.pause = u, e;
		}
	}
	let f = Rs;
	s.call = (e, t, n) => Nn(e, f, t, n);
	let p = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = f, Mo(e, f && f.suspense);
	} : a !== "sync" && (p = !0, s.scheduler = (e, t) => {
		t ? e() : Gn(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), p && (e.flags |= 2, f && (e.id = f.uid, e.i = f));
	};
	let h = wn(e, t, s);
	return Gs && (d ? d.push(h) : l && h()), h;
}
function Sr(e, t, n) {
	let r = this.proxy, i = w(e) ? e.includes(".") ? Cr(r, e) : () => r[e] : e.bind(r, r), a;
	C(t) ? a = t : (a = t.handler, n = t);
	let o = Hs(this), s = xr(i, a.bind(r), n);
	return o(), s;
}
function Cr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var wr = /* @__PURE__ */ new WeakMap(), Tr = /* @__PURE__ */ Symbol("_vte"), Er = (e) => e.__isTeleport, Dr = (e) => e && (e.disabled || e.disabled === ""), Or = (e) => e && (e.defer || e.defer === ""), kr = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Ar = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, jr = (e, t) => {
	let n = e && e.to;
	return w(n) ? t ? t(n) : null : n;
}, Mr = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = Dr(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = Dr(e.props), r = e.target = jr(e.props, m), a = Lr(r, e, h, p);
			r && (o !== "svg" && kr(r) ? o = "svg" : o !== "mathml" && Ar(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), Ir(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (wr.get(e) === t) {
					if (wr.delete(e), Dr(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), Ir(e, !0);
					}
					x(e);
				}
			};
			wr.set(e, t), Mo(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), Or(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), Ir(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = wr.get(e);
			if (u) {
				u.flags |= 8, wr.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = Dr(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || kr(p) ? o = "svg" : (o === "mathml" || Ar(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), zo(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : Nr(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = jr(t.props, m);
				e && (t.target = e, Nr(t, e, null, l, 0));
			} else g && Nr(t, p, h, l, 1);
			Ir(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = Dr(f), m = a || !p, h = wr.get(e);
		if (h && (h.flags |= 8, wr.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: Nr,
	hydrate: Pr
};
function Nr(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !wr.has(e) && (!d || Dr(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function Pr(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
	function f(e, n) {
		let r = n;
		for (; r;) {
			if (r && r.nodeType === 8) {
				if (r.data === "teleport start anchor") t.targetStart = r;
				else if (r.data === "teleport anchor") {
					t.targetAnchor = r, e._lpa = t.targetAnchor && o(t.targetAnchor);
					break;
				}
			}
			r = o(r);
		}
	}
	function p(e, t) {
		t.anchor = d(o(e), t, s(e), n, r, i, a);
	}
	let m = t.target = jr(t.props, c), h = Dr(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || Lr(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || Lr(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), Ir(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var Fr = Mr;
function Ir(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function Lr(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Tr] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var Rr = /* @__PURE__ */ Symbol("_leaveCb"), zr = /* @__PURE__ */ Symbol("_enterCb");
function Br() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Ki(() => {
		e.isMounted = !0;
	}), Yi(() => {
		e.isUnmounting = !0;
	}), e;
}
var Vr = [Function, Array], Hr = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: Vr,
	onEnter: Vr,
	onAfterEnter: Vr,
	onEnterCancelled: Vr,
	onBeforeLeave: Vr,
	onLeave: Vr,
	onAfterLeave: Vr,
	onLeaveCancelled: Vr,
	onBeforeAppear: Vr,
	onAppear: Vr,
	onAfterAppear: Vr,
	onAppearCancelled: Vr
}, Ur = {
	name: "BaseTransition",
	props: Hr,
	setup(e, { slots: t }) {
		let n = zs(), r = Br();
		return () => {
			let i = t.default && Zr(t.default(), !0), a = i && i.length ? Wr(i) : n.subTree ? Os() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ Y(e), { mode: s } = o;
			if (r.isLeaving) return Jr(a);
			let c = Yr(a);
			if (!c) return Jr(a);
			let l = qr(c, o, r, n, (e) => l = e);
			c.type !== as && Xr(c, l);
			let u = n.subTree && Yr(n.subTree);
			if (u && u.type !== as && !_s(u, c) && Qr(n.subTree)) {
				let e = qr(u, o, r, n);
				if (Xr(u, e), s === "out-in" && c.type !== as) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, Jr(a);
				s === "in-out" && c.type !== as ? e.delayLeave = (e, t, n) => {
					let i = Kr(r, u);
					i[String(u.key)] = u, e[Rr] = () => {
						t(), e[Rr] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function Wr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== as) {
			t = n;
			break;
		}
	}
	return t;
}
var Gr = Ur;
function Kr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function qr(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: y, onAppearCancelled: b } = t, x = String(e.key), S = Kr(n, e), C = (e, t) => {
		e && Nn(e, r, 9, t);
	}, w = (e, t) => {
		let n = t[1];
		C(e, t), v(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, T = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = g || c;
				else return;
			}
			t[Rr] && t[Rr](!0);
			let i = S[x];
			if (i && _s(e, i)) {
				let e = i.el[Rr];
				if (!e) {
					let t = Qr(i);
					e = t && t.el[Rr];
				}
				e && e();
			}
			C(r, [t]);
		},
		enter(t) {
			if (S[x] === e) return;
			let r = l, i = u, o = d;
			if (!n.isMounted) {
				if (a) r = _ || l, i = y || u, o = b || d;
				else return;
			}
			let s = !1;
			t[zr] = (e) => {
				s || (s = !0, C(e ? o : i, [t]), T.delayedLeave && T.delayedLeave(), t[zr] = void 0);
			};
			let c = t[zr].bind(null, !1);
			r ? w(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[zr] && t[zr](!0), n.isUnmounting) return r();
			C(f, [t]);
			let a = !1;
			t[Rr] = (n) => {
				a || (a = !0, r(), C(n ? h : m, [t]), t[Rr] = void 0, S[i] === e && delete S[i]);
			};
			let o = t[Rr].bind(null, !1);
			S[i] = e, p ? w(p, [t, o]) : o();
		},
		clone(e) {
			let a = qr(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return T;
}
function Jr(e) {
	if (Pi(e)) return e = Ts(e), e.children = null, e;
}
function Yr(e) {
	if (!Pi(e)) return Er(e.type) && e.children ? Wr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && C(n.default)) return n.default();
	}
}
function Xr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Xr(Er(n.type) && Yr(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === rs && v(e.children)) {
		let n = oo(e.children, !1);
		n && Xr(n, t);
	}
}
function Zr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === rs ? (o.patchFlag & 128 && i++, r = r.concat(Zr(o.children, t, s))) : (t || o.type !== as) && r.push(s == null ? o : Ts(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function Qr(e) {
	if (e.component) return Qr(e.component.subTree);
	if (e.type === rs) {
		let t = v(e.children) && oo(e.children, !1);
		return t ? Qr(t) : void 0;
	}
	if (e.type !== as) return e;
}
// @__NO_SIDE_EFFECTS__
function $r(e, t) {
	return C(e) ? /* @__PURE__ */ m({ name: e.name }, t, { setup: e }) : e;
}
function ei() {
	let e = zs();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function ti(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function ni(e) {
	let t = zs(), n = /* @__PURE__ */ $t(null);
	if (t) {
		let r = t.refs === c ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function ri(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var ii = /* @__PURE__ */ new WeakMap();
function ai(e, t, n, r, i = !1) {
	if (v(e)) {
		e.forEach((e, a) => ai(e, t && (v(t) ? t[a] : t), n, r, i));
		return;
	}
	if (ji(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && ai(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? nc(r.component) : r.el, o = i ? null : a, { i: s, r: l } = e, u = t && t.r, f = s.refs === c ? s.refs = {} : s.refs, p = s.setupState, m = /* @__PURE__ */ Y(p), g = p === c ? d : (e) => !ri(f, e) && _(m, e), y = (e, t) => !(t && ri(f, t));
	if (u != null && u !== l) {
		if (oi(t), w(u)) f[u] = null, g(u) && (p[u] = null);
		else if (/* @__PURE__ */ Qt(u)) {
			let e = t;
			y(u, e.k) && (u.value = null), e.k && (f[e.k] = null);
		}
	}
	if (C(l)) Mn(l, s, 12, [o, f]);
	else {
		let t = w(l), r = /* @__PURE__ */ Qt(l);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? g(l) ? p[l] : f[l] : y(l) || !e.k ? l.value : f[e.k];
					if (i) v(n) && h(n, a);
					else if (v(n)) n.includes(a) || n.push(a);
					else if (t) f[l] = [a], g(l) && (p[l] = f[l]);
					else {
						let t = [a];
						y(l, e.k) && (l.value = t), e.k && (f[e.k] = t);
					}
				} else t ? (f[l] = o, g(l) && (p[l] = o)) : r && (y(l, e.k) && (l.value = o), e.k && (f[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), ii.delete(e);
				};
				t.id = -1, ii.set(e, t), Mo(t, n);
			} else oi(e), s();
		}
	}
}
function oi(e) {
	let t = ii.get(e);
	t && (t.flags |= 8, ii.delete(e));
}
var si = !1, ci = () => {
	si ||= (console.error("Hydration completed but contains mismatches."), !0);
}, li = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", ui = (e) => e.namespaceURI.includes("MathML"), di = (e) => {
	if (e.nodeType === 1) {
		if (li(e)) return "svg";
		if (ui(e)) return "mathml";
	}
}, fi = (e) => e.nodeType === 8;
function pi(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: c, createComment: l } } = e, u = (e, t) => {
		t.hasChildNodes() ? (d(t.firstChild, e, null, null, null), Yn(), t._vnode = e) : (n(null, e, t), Yn(), t._vnode = e);
	}, d = (n, r, s, l, u, f = !1) => {
		f ||= !!r.dynamicChildren;
		let b = fi(n) && n.data === "[", x = () => g(n, r, s, l, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: T } = r, E = n.nodeType;
		r.el = n, T === -2 && (f = !1, r.dynamicChildren = null);
		let D = null;
		switch (S) {
			case is:
				E === 3 ? (n.data !== r.children && (ci(), n.data = r.children), D = a(n)) : r.children === "" ? (c(r.el = i(""), o(n), n), D = n) : D = x();
				break;
			case as:
				y(n) ? (D = a(n), v(r.el = n.content.firstChild, n, s)) : D = E !== 8 || b ? x() : a(n);
				break;
			case os:
				if (b && (n = a(n), E = n.nodeType), E === 1 || E === 3) {
					D = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += D.nodeType === 1 ? D.outerHTML : D.data), t === r.staticCount - 1 && (r.anchor = D), D = a(D);
					return b ? a(D) : D;
				}
				x();
				break;
			case rs:
				D = b ? h(n, r, s, l, u, f) : x();
				break;
			default: if (w & 1) D = (E !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !y(n) ? x() : p(n, r, s, l, u, f);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (D = b ? _(n) : fi(n) && n.data === "teleport start" ? _(n, n.data, "teleport end") : a(n), t(r, e, null, s, l, di(e), f), (ji(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = Ss(os), t.anchor = D ? D.previousSibling : e.lastChild) : t = n.nodeType === 3 ? Es("") : Ss(n.nodeType === 8 ? as : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? D = E === 8 ? r.type.hydrate(n, r, s, l, u, f, e, m) : x() : w & 128 && (D = r.type.hydrate(n, r, s, l, di(o(n)), u, f, e, d));
		}
		return C != null && ai(C, null, l, r), D;
	}, p = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: c, dynamicProps: l, props: u, patchFlag: d, shapeFlag: p, dirs: h, transition: g } = t, _ = c === "input" || c === "option", b = !!l;
		if (_ || b || d !== -1) {
			h && dr(t, null, n, "created");
			let c = !1;
			if (y(e)) {
				c = Ro(null, g) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (c) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), g.beforeEnter(r);
				}
				v(r, e, n), t.el = e = r;
			}
			if (p & 16 && !(u && (u.innerHTML || u.textContent))) {
				let r = m(e.firstChild, t, e, n, i, a, o);
				for (r && !vi(e, 1) && ci(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (p & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (vi(e, 0) || ci(), e.textContent = t.children);
			}
			if (u) {
				if (_ || b || !o || d & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in u) if (_ && (a.endsWith("value") || a === "indeterminate") || f(a) && !re(a) || a[0] === "." || t && !re(a) || l && l.includes(a)) {
						if (hi(e, a, u[a])) continue;
						r(e, a, null, u[a], i, n);
					}
				} else if (u.onClick) r(e, "onClick", null, u.onClick, void 0, n);
				else if (d & 4 && /* @__PURE__ */ Gt(u.style)) for (let e in u.style) u.style[e];
			}
			let x;
			(x = u && u.onVnodeBeforeMount) && Ns(x, n, t), h && dr(t, null, n, "beforeMount"), ((x = u && u.onVnodeMounted) || h || c) && es(() => {
				x && Ns(x, n, t), c && g.enter(e), h && dr(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, m = (e, t, r, o, s, l, u) => {
		u ||= !!t.dynamicChildren;
		let f = t.children, p = f.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? f[t] : f[t] = ks(f[t]), g = h.type === is;
			e ? (g && !u && t + 1 < p && ks(f[t + 1]).type === is && (c(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = d(e, h, o, s, l, u)) : g && !h.children ? c(h.el = i(""), r) : (m || (m = !0, vi(r, 1) || ci()), n(null, h, r, null, o, s, di(r), l));
		}
		return e;
	}, h = (e, t, n, r, i, s) => {
		let { slotScopeIds: u } = t;
		u && (i = i ? i.concat(u) : u);
		let d = o(e), f = m(a(e), t, d, n, r, i, s);
		return f && fi(f) && f.data === "]" ? a(t.anchor = f) : (ci(), c(t.anchor = l("]"), d, f), f);
	}, g = (e, t, r, i, c, l) => {
		if (bi(e, t) || ci(), t.el = null, l) {
			let t = _(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, di(d), c), r && (r.vnode.el = t.el, po(r, t.el)), u;
	}, _ = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && fi(e) && (e.data === t && r++, e.data === n)) {
			if (r === 0) return a(e);
			r--;
		}
		return e;
	}, v = (e, t, n) => {
		let r = t.parentNode;
		r && r.replaceChild(e, t);
		let i = n;
		for (; i;) i.vnode.el === t && (i.vnode.el = i.subTree.el = e), i = i.parent;
	}, y = (e) => e.nodeType === 1 && e.tagName === "TEMPLATE";
	return [u, d];
}
var mi = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function hi(e, t, n) {
	return mi.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var gi = "data-allow-mismatch", _i = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function vi(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(gi);) e = e.parentElement;
	return yi(e && e.getAttribute(gi), t);
}
function yi(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(_i[t]);
	}
}
function bi(e, t) {
	return vi(e.parentElement, 1) || xi(e) || Si(t);
}
function xi(e) {
	return e.nodeType === 1 && yi(e.getAttribute(gi), 1);
}
function Si({ props: e }) {
	let t = e && e[gi];
	return typeof t == "string" && yi(t, 1);
}
var Ci = he().requestIdleCallback || ((e) => setTimeout(e, 1)), wi = he().cancelIdleCallback || ((e) => clearTimeout(e)), Ti = (e = 1e4) => (t) => {
	let n = Ci(t, { timeout: e });
	return () => wi(n);
};
function Ei(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var Di = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (Ei(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, Oi = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, ki = (e = []) => (t, n) => {
	w(e) && (e = [e]);
	let r = !1, i = (e) => {
		r || (r = !0, a(), t(), e.target.dispatchEvent(new e.constructor(e.type, e)));
	}, a = () => {
		n((t) => {
			for (let n of e) t.removeEventListener(n, i);
		});
	};
	return n((t) => {
		for (let n of e) t.addEventListener(n, i, { once: !0 });
	}), a;
};
function Ai(e, t) {
	if (fi(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (fi(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var ji = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function Mi(e) {
	C(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ $r({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => Ai(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = Rs;
			if (ti(e), u) return () => Ni(u, e);
			let t = (t) => {
				l = null, Pn(t, e, 13, !r);
			};
			if (s && e.suspense || Gs) return p().then((t) => () => Ni(t, e)).catch((e) => (t(e), () => r ? Ss(r, { error: e }) : null));
			let a = /* @__PURE__ */ X(!1), c = /* @__PURE__ */ X(), d = /* @__PURE__ */ X(!!i), f, m;
			return Xi(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && Pi(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Ni(u, e);
				if (c.value && r) return Ss(r, { error: c.value });
				if (n && !d.value) return Ni(n, e);
			};
		}
	});
}
function Ni(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = Ss(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var Pi = (e) => e.type.__isKeepAlive, Fi = {
	name: "KeepAlive",
	__isKeepAlive: !0,
	props: {
		include: [
			String,
			RegExp,
			Array
		],
		exclude: [
			String,
			RegExp,
			Array
		],
		max: [String, Number]
	},
	setup(e, { slots: t }) {
		let n = zs(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), Mo(() => {
				a.isDeactivated = !1, a.a && ue(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && Ns(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = e.component;
			Ho(t.m), Ho(t.a), l(e, f, null, 1, s), Mo(() => {
				t.da && ue(t.da);
				let n = e.props && e.props.onVnodeUnmounted;
				n && Ns(n, t.parent, e), t.isDeactivated = !0;
			}, s);
		};
		function p(e) {
			Vi(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = rc(ji(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !_s(t, o)) ? p(t) : o && (Vi(o), t && Vi(t)), i.delete(e), a.delete(e);
		}
		br(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => Ii(e, t)), t && m((e) => !Ii(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			g != null && (Wo(n.subTree.type) ? Mo(() => {
				let e = Hi(n.subTree);
				e.component && i.set(g, e);
			}, n.subTree.suspense) : i.set(g, Hi(n.subTree)));
		};
		return Ki(_), Ji(_), Yi(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = Hi(t);
				if (e.type === i.type && e.key === i.key) {
					Vi(i);
					let e = i.component.da;
					e && Mo(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!gs(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = Hi(r);
			if (s.type === as) return o = null, s;
			let c = s.type, l = rc(ji(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !Ii(u, l)) || d && l && Ii(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = Ts(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && Xr(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, Wo(r.type) ? r : s;
		};
	}
};
function Ii(e, t) {
	return v(e) ? e.some((e) => Ii(e, t)) : w(e) ? e.split(",").includes(t) : S(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function Li(e, t) {
	zi(e, "a", t);
}
function Ri(e, t) {
	zi(e, "da", t);
}
function zi(e, t, n = Rs) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (Ui(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Pi(e.parent.vnode) && Bi(r, t, n, e), e = e.parent;
	}
}
function Bi(e, t, n, r) {
	let i = Ui(t, e, r, !0);
	Xi(() => {
		h(r[t], i);
	}, n);
}
function Vi(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function Hi(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function Ui(e, t, n = Rs, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Je();
			let i = Hs(n), a = Nn(t, n, e, r);
			return i(), Ye(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var Wi = (e) => (t, n = Rs) => {
	Gs && e !== "sp" || Ui(e, (...e) => t(...e), n);
}, Gi = Wi("bm"), Ki = Wi("m"), qi = Wi("bu"), Ji = Wi("u"), Yi = Wi("bum"), Xi = Wi("um"), Zi = Wi("sp"), Qi = Wi("rtg"), $i = Wi("rtc");
function ea(e, t = Rs) {
	Ui("ec", e, t);
}
var ta = "components", na = "directives";
function ra(e, t) {
	return sa(ta, e, !0, t) || e;
}
var ia = /* @__PURE__ */ Symbol.for("v-ndc");
function aa(e) {
	return w(e) ? sa(ta, e, !1) || e : e || ia;
}
function oa(e) {
	return sa(na, e);
}
function sa(e, t, n = !0, r = !1) {
	let i = rr || Rs;
	if (i) {
		let n = i.type;
		if (e === ta) {
			let e = rc(n, !1);
			if (e && (e === t || e === j(t) || e === se(j(t)))) return n;
		}
		let a = ca(i[e] || n[e], t) || ca(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function ca(e, t) {
	return e && (e[t] || e[j(t)] || e[se(j(t))]);
}
function la(e, t, n, r) {
	let i, a = n && n[r], o = v(e);
	if (o || w(e)) {
		let n = o && /* @__PURE__ */ Gt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ qt(e), s = /* @__PURE__ */ Kt(e), e = lt(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Zt(Xt(e[n])) : Xt(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (E(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
function ua(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (v(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function da(e, t, n, r, i, a) {
	if (n ??= {}, rr.ce || rr.parent && ji(rr.parent) && rr.parent.ce) {
		let e = a != null && n.key == null ? m({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), ls(), hs(rs, null, [Ss("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = ss.length;
	ls();
	let c;
	try {
		let i = o && fa(o(n)), s = n.key || a || i && i.key;
		c = hs(rs, { key: (s && !T(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = ss.length; e > s; e--) us();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function fa(e) {
	return e.some((e) => !gs(e) || !(e.type === as || e.type === rs && !fa(e.children))) ? e : null;
}
function pa(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : ce(r)] = e[r];
	return n;
}
var ma = (e) => e ? Ws(e) ? nc(e) : ma(e.parent) : null, ha = /* @__PURE__ */ m(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => ma(e.parent),
	$root: (e) => ma(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => za(e),
	$forceUpdate: (e) => e.f ||= () => {
		Gn(e.update);
	},
	$nextTick: (e) => e.n ||= Un.bind(e.proxy),
	$watch: (e) => Sr.bind(e)
}), ga = (e, t) => e !== c && !e.__isScriptSetup && _(e, t), _a = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: r, data: i, props: a, accessCache: o, type: s, appContext: l } = e;
		if (t[0] !== "$") {
			let e = o[t];
			if (e !== void 0) switch (e) {
				case 1: return r[t];
				case 2: return i[t];
				case 4: return n[t];
				case 3: return a[t];
			}
			else if (ga(r, t)) return o[t] = 1, r[t];
			else if (i !== c && _(i, t)) return o[t] = 2, i[t];
			else if (_(a, t)) return o[t] = 3, a[t];
			else if (n !== c && _(n, t)) return o[t] = 4, n[t];
			else Pa && (o[t] = 0);
		}
		let u = ha[t], d, f;
		if (u) return t === "$attrs" && at(e.attrs, "get", ""), u(e);
		if ((d = s.__cssModules) && (d = d[t])) return d;
		if (n !== c && _(n, t)) return o[t] = 4, n[t];
		if (f = l.config.globalProperties, _(f, t)) return f[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return ga(i, t) ? (i[t] = n, !0) : r !== c && _(r, t) ? (r[t] = n, !0) : _(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let l;
		return !!(n[s] || e !== c && s[0] !== "$" && _(e, s) || ga(t, s) || _(a, s) || _(r, s) || _(ha, s) || _(i.config.globalProperties, s) || (l = o.__cssModules) && l[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? _(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, va = /* @__PURE__ */ m({}, _a, {
	get(e, t) {
		if (t !== Symbol.unscopables) return _a.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !ge(t);
	}
});
function ya() {
	return null;
}
function ba() {
	return null;
}
function xa(e) {}
function Sa(e) {}
function Ca() {
	return null;
}
function wa() {}
function Ta(e, t) {
	return null;
}
function Ea() {
	return Oa("useSlots").slots;
}
function Da() {
	return Oa("useAttrs").attrs;
}
function Oa(e) {
	let t = zs();
	return t.setupContext ||= tc(t);
}
function ka(e) {
	return v(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Aa(e, t) {
	let n = ka(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? v(r) || C(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function ja(e, t) {
	return !e || !t ? e || t : v(e) && v(t) ? e.concat(t) : m({}, ka(e), ka(t));
}
function Ma(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function Na(e) {
	let t = zs(), n = Gs, r = e();
	Us(), n && Vs(!1);
	let i = () => {
		Hs(t), n && Vs(!0);
	}, a = () => {
		zs() !== t && t.scope.off(), Us(), n && Vs(!1);
	};
	return D(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var Pa = !0;
function Fa(e) {
	let t = za(e), n = e.proxy, r = e.ctx;
	Pa = !1, t.beforeCreate && La(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: d, beforeMount: f, mounted: p, beforeUpdate: m, updated: h, activated: g, deactivated: _, beforeDestroy: y, beforeUnmount: b, destroyed: x, unmounted: S, render: w, renderTracked: T, renderTriggered: D, errorCaptured: O, serverPrefetch: k, expose: ee, inheritAttrs: te, components: ne, directives: re, filters: ie } = t;
	if (l && Ia(l, r, null), o) for (let e in o) {
		let t = o[e];
		C(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		E(t) && (e.data = /* @__PURE__ */ Bt(t));
	}
	if (Pa = !0, a) for (let e in a) {
		let t = a[e], i = ac({
			get: C(t) ? t.bind(n, n) : C(t.get) ? t.get.bind(n, n) : u,
			set: !C(t) && C(t.set) ? t.set.bind(n) : u
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) Ra(s[e], r, n, e);
	if (c) {
		let e = C(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			fr(t, e[t]);
		});
	}
	d && La(d, e, "c");
	function A(e, t) {
		v(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (A(Gi, f), A(Ki, p), A(qi, m), A(Ji, h), A(Li, g), A(Ri, _), A(ea, O), A($i, T), A(Qi, D), A(Yi, b), A(Xi, S), A(Zi, k), v(ee)) {
		if (ee.length) {
			let t = e.exposed ||= {};
			ee.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	w && e.render === u && (e.render = w), te != null && (e.inheritAttrs = te), ne && (e.components = ne), re && (e.directives = re), k && ti(e);
}
function Ia(e, t, n = u) {
	v(e) && (e = Wa(e));
	for (let n in e) {
		let r = e[n], i;
		i = E(r) ? "default" in r ? pr(r.from || n, r.default, !0) : pr(r.from || n) : pr(r), /* @__PURE__ */ Qt(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function La(e, t, n) {
	Nn(v(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Ra(e, t, n, r) {
	let i = r.includes(".") ? Cr(n, r) : () => n[r];
	if (w(e)) {
		let n = t[e];
		C(n) && br(i, n);
	} else if (C(e)) br(i, e.bind(n));
	else if (E(e)) {
		if (v(e)) e.forEach((e) => Ra(e, t, n, r));
		else {
			let r = C(e.handler) ? e.handler.bind(n) : t[e.handler];
			C(r) && br(i, r, e);
		}
	}
}
function za(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Ba(c, e, o, !0)), Ba(c, t, o)), E(t) && a.set(t, c), c;
}
function Ba(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Ba(e, a, n, !0), i && i.forEach((t) => Ba(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Va[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Va = {
	data: Ha,
	props: qa,
	emits: qa,
	methods: Ka,
	computed: Ka,
	beforeCreate: Ga,
	created: Ga,
	beforeMount: Ga,
	mounted: Ga,
	beforeUpdate: Ga,
	updated: Ga,
	beforeDestroy: Ga,
	beforeUnmount: Ga,
	destroyed: Ga,
	unmounted: Ga,
	activated: Ga,
	deactivated: Ga,
	errorCaptured: Ga,
	serverPrefetch: Ga,
	components: Ka,
	directives: Ka,
	watch: Ja,
	provide: Ha,
	inject: Ua
};
function Ha(e, t) {
	return t ? e ? function() {
		return m(C(e) ? e.call(this, this) : e, C(t) ? t.call(this, this) : t);
	} : t : e;
}
function Ua(e, t) {
	return Ka(Wa(e), Wa(t));
}
function Wa(e) {
	if (v(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Ga(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Ka(e, t) {
	return e ? m(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function qa(e, t) {
	return e ? v(e) && v(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : m(/* @__PURE__ */ Object.create(null), ka(e), ka(t ?? {})) : t;
}
function Ja(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = m(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Ga(e[r], t[r]);
	return n;
}
function Ya() {
	return {
		app: null,
		config: {
			isNativeTag: d,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var Xa = 0;
function Za(e, t) {
	return function(n, r = null) {
		C(n) || (n = m({}, n)), r != null && !E(r) && (r = null);
		let i = Ya(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: Xa++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: uc,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && C(e.install) ? (a.add(e), e.install(c, ...t)) : C(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || Ss(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, nc(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Nn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = Qa;
				Qa = c;
				try {
					return e();
				} finally {
					Qa = t;
				}
			}
		};
		return c;
	};
}
var Qa = null;
function $a(e, t, n = c) {
	let r = zs(), i = j(t), a = oe(t), o = eo(e, i), s = ln((o, s) => {
		let l, u = c, d;
		return yr(() => {
			let t = e[i];
			le(l, t) && (l = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(l) : l;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!le(o, l) && !(u !== c && le(e, u))) return;
				let f = r.vnode.props, p = !!(f && (t in f || i in f || a in f) && (`onUpdate:${t}` in f || `onUpdate:${i}` in f || `onUpdate:${a}` in f));
				p || (l = e, s()), r.emit(`update:${t}`, o), le(e, u) && (le(e, o) && !le(o, d) || p && u !== c && !le(o, l)) && s(), u = e, d = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || c : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var eo = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${j(t)}Modifiers`] || e[`${oe(t)}Modifiers`];
function to(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || c, i = n, a = t.startsWith("update:"), o = a && eo(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => w(e) ? e.trim() : e)), o.number && (i = i.map(fe)));
	let s, l = r[s = ce(t)] || r[s = ce(j(t))];
	!l && a && (l = r[s = ce(oe(t))]), l && Nn(l, e, 6, i);
	let u = r[s + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Nn(u, e, 6, i);
	}
}
var no = /* @__PURE__ */ new WeakMap();
function ro(e, t, n = !1) {
	let r = n ? no : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!C(e)) {
		let r = (e) => {
			let n = ro(e, t, !0);
			n && (s = !0, m(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (E(e) && r.set(e, null), null) : (v(a) ? a.forEach((e) => o[e] = null) : m(o, a), E(e) && r.set(e, o), o);
}
function io(e, t) {
	return !e || !f(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), _(e, t[0].toLowerCase() + t.slice(1)) || _(e, oe(t)) || _(e, t));
}
function ao(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: m, ctx: h, inheritAttrs: g } = e, _ = ar(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = ks(l.call(t, e, u, d, m, f, h)), y = s;
		} else {
			let e = t;
			v = ks(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), y = t.props ? s : so(s);
		}
	} catch (t) {
		ss.length = 0, Pn(t, e, 1), v = Ss(as);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(p) && (y = co(y, a)), b = Ts(b, y, !1, !0));
	}
	return n.dirs && (b = Ts(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Xr(Er(b.type) && Yr(b) || b, n.transition), v = b, ar(_), v;
}
function oo(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (gs(r)) {
			if (r.type !== as || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var so = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || f(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, co = (e, t) => {
	let n = {};
	for (let r in e) p(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function lo(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? uo(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (fo(o, r, n) && !io(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || uo(r, o, l) : !!o;
	return !1;
}
function uo(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!_(e, a) || fo(t, e, a) && !io(n, a)) return !0;
	}
	return !1;
}
function fo(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && E(r) && E(i) ? !Ee(r, i) : r !== i;
}
function po({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var mo = {}, ho = () => Object.create(mo), go = (e) => Object.getPrototypeOf(e) === mo;
function _o(e, t, n, r = !1) {
	let i = {}, a = ho();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), yo(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Vt(i) : e.type.props ? i : a, e.attrs = a;
}
function vo(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ Y(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (io(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (_(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = j(o);
						i[t] = bo(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		yo(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (_(t, a) || (r = oe(a)) !== a && _(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = bo(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && _(t, e) || (delete a[e], l = !0);
	}
	l && ot(e.attrs, "set", "");
}
function yo(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (re(c)) continue;
		let l = t[c], u;
		i && _(i, u = j(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : io(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ Y(n), r = s || c;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = bo(i, t, s, r[s], e, !_(r, s));
		}
	}
	return o;
}
function bo(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = _(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && C(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Hs(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === oe(n)) && (r = !0));
	}
	return r;
}
var xo = /* @__PURE__ */ new WeakMap();
function So(e, t, n = !1) {
	let r = n ? xo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], u = !1;
	if (!C(e)) {
		let r = (e) => {
			u = !0;
			let [n, r] = So(e, t, !0);
			m(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !u) return E(e) && r.set(e, l), l;
	if (v(a)) for (let e = 0; e < a.length; e++) {
		let t = j(a[e]);
		Co(t) && (o[t] = c);
	}
	else if (a) for (let e in a) {
		let t = j(e);
		if (Co(t)) {
			let n = a[e], r = o[t] = v(n) || C(n) ? { type: n } : m({}, n), i = r.type, c = !1, l = !0;
			if (v(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = C(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = C(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || _(r, "default")) && s.push(t);
		}
	}
	let d = [o, s];
	return E(e) && r.set(e, d), d;
}
function Co(e) {
	return e[0] !== "$" && !re(e);
}
var wo = (e) => e === "_" || e === "_ctx" || e === "$stable", To = (e) => v(e) ? e.map(ks) : [ks(e)], Eo = (e, t, n) => {
	if (t._n) return t;
	let r = lr((...e) => To(t(...e)), n);
	return r._c = !1, r;
}, Do = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (wo(n)) continue;
		let i = e[n];
		if (C(i)) t[n] = Eo(n, i, r);
		else if (i != null) {
			let e = To(i);
			t[n] = () => e;
		}
	}
}, Oo = (e, t) => {
	let n = To(t);
	e.slots.default = () => n;
}, ko = (e, t, n) => {
	for (let r in t) (n || !wo(r)) && (e[r] = t[r]);
}, Ao = (e, t, n) => {
	let r = e.slots = ho();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (ko(r, t, n), n && de(r, "_", e, !0)) : Do(t, r);
	} else t && Oo(e, t);
}, jo = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = c;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : ko(i, t, n) : (a = !t.$stable, Do(t, i)), o = t;
	} else t && (Oo(e, t), o = { default: 1 });
	if (a) for (let e in i) !wo(e) && o[e] == null && delete i[e];
}, Mo = es;
function No(e) {
	return Fo(e);
}
function Po(e) {
	return Fo(e, pi);
}
function Fo(e, t) {
	let n = he();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = u, insertStaticContent: _ } = e, v = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !_s(e, t) && (r = M(e), de(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === l && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case is:
				y(e, t, n, r);
				break;
			case as:
				b(e, t, n, r);
				break;
			case os:
				e ?? x(t, n, r, o);
				break;
			case rs:
				te(e, t, n, r, i, a, o, s, c);
				break;
			default: f & 1 ? w(e, t, n, r, i, a, o, s, c) : f & 6 ? ne(e, t, n, r, i, a, o, s, c) : (f & 64 || f & 128) && u.process(e, t, n, r, i, a, o, s, c, N);
		}
		d != null && i ? ai(d, e && e.ref, a, t || e, !t) : d == null && e && e.ref != null && ai(e.ref, null, a, e, !0);
	}, y = (e, t, n, i) => {
		if (e == null) r(t.el = s(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, i) => {
		e == null ? r(t.el = d(t.children || ""), n, i) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = h(e), r(e, n, i), e = a;
		r(t, n, i);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), i(e), e = n;
		i(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) T(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), O(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, i, s, c, l, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = o(e.type, c, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && D(e.children, d, null, i, s, Io(e, c), l, u), _ && dr(e, null, i, "created"), E(d, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !re(e) && a(d, e, null, m[e], c, i);
			"value" in m && a(d, "value", null, m.value, c), (f = m.onVnodeBeforeMount) && Ns(f, i, e);
		}
		_ && dr(e, null, i, "beforeMount");
		let v = Ro(s, g);
		v && g.beforeEnter(d), r(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && Mo(() => {
			try {
				f && Ns(f, i, e), v && g.enter(d), _ && dr(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Wo(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? As(e[l]) : ks(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, t, n, r, i, o, s) => {
		let l = t.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = t;
		u |= e.patchFlag & 16;
		let m = e.props || c, h = t.props || c, g;
		if (n && Lo(n, !1), (g = h.onVnodeBeforeUpdate) && Ns(g, n, t, e), f && dr(t, e, n, "beforeUpdate"), n && Lo(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? k(e.dynamicChildren, d, l, n, r, Io(t, i), o) : s || oe(e, t, l, null, n, r, Io(t, i), o, !1), u > 0) {
			if (u & 16) ee(l, m, h, n, i);
			else if (u & 2 && m.class !== h.class && a(l, "class", null, h.class, i), u & 4 && a(l, "style", m.style, h.style, i), u & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = m[r], s = h[r];
					(s !== o || r === "value") && a(l, r, o, s, i, n);
				}
			}
			u & 1 && e.children !== t.children && p(l, t.children);
		} else !s && d == null && ee(l, m, h, n, i);
		((g = h.onVnodeUpdated) || f) && Mo(() => {
			g && Ns(g, n, t, e), f && dr(t, e, n, "updated");
		}, r);
	}, k = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Uo(c), d = u && (c.type === rs || !_s(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, ee = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== c) for (let o in t) !re(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (re(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, te = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (k(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && zo(e, t, !0)) : oe(e, t, n, f, a, o, c, l, u);
	}, ne = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ie(t, n, r, i, a, o, c) : A(e, t, c);
	}, ie = (e, t, n, r, i, a, o) => {
		let s = e.component = Ls(e, r, i);
		if (Pi(e) && (s.ctx.renderer = N), Ks(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, j, o, a), !e.el) {
				let r = s.subTree = Ss(as);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else j(s, e, t, n, i, a, o);
	}, A = (e, t, n) => {
		let r = t.component = e.component;
		if (lo(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ae(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, j = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Vo(e);
					if (n) {
						t && (t.el = c.el, ae(e, t, o)), n.asyncDep.then(() => {
							Mo(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, d;
				Lo(e, !1), t ? (t.el = c.el, ae(e, t, o)) : t = c, n && ue(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Ns(d, s, t, c), Lo(e, !0);
				let f = ao(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el), M(p), e, i, a), t.el = f.el, u === null && po(e, f.el), r && Mo(r, i), (d = t.props && t.props.onVnodeUpdated) && Mo(() => Ns(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = ji(t);
				if (Lo(e, !1), l && ue(l), !m && (o = c && c.onVnodeBeforeMount) && Ns(o, d, t), Lo(e, !0), s && ye) {
					let t = () => {
						e.subTree = ao(e), ye(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ao(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Mo(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Mo(() => Ns(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && ji(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Mo(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ie(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Gn(u), Lo(e, !0), l();
	}, ae = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, vo(e, t.props, r, n), jo(e, t.children, n), Je(), Jn(e), Ye();
	}, oe = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				ce(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				se(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ge(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? ce(l, d, n, r, i, a, o, s, c) : ge(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && D(d, n, r, i, a, o, s, c));
	}, se = (e, t, n, r, i, a, o, s, c) => {
		e ||= l, t ||= l;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let r = t[p] = c ? As(t[p]) : ks(t[p]);
			v(e[p], r, n, null, i, a, o, s, c);
		}
		u > d ? ge(e, i, a, !0, !1, f) : D(t, n, r, i, a, o, s, c, f);
	}, ce = (e, t, n, r, i, a, o, s, c) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let r = e[u], l = t[u] = c ? As(t[u]) : ks(t[u]);
			if (_s(r, l)) v(r, l, n, null, i, a, o, s, c);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let r = e[f], l = t[p] = c ? As(t[p]) : ks(t[p]);
			if (_s(r, l)) v(r, l, n, null, i, a, o, s, c);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, l = e < d ? t[e].el : r;
				for (; u <= p;) v(null, t[u] = c ? As(t[u]) : ks(t[u]), n, l, i, a, o, s, c), u++;
			}
		} else if (u > p) for (; u <= f;) de(e[u], i, a, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = c ? As(t[u]) : ks(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let r = e[u];
				if (y >= b) {
					de(r, i, a, !0);
					continue;
				}
				let l;
				if (r.key != null) l = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && _s(r, t[_])) {
					l = _;
					break;
				}
				l === void 0 ? de(r, i, a, !0) : (C[l - h] = u + 1, l >= S ? S = l : x = !0, v(r, t[l], n, null, i, a, o, s, c), y++);
			}
			let w = x ? Bo(C) : l;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, l = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Uo(f) : r;
				C[u] === 0 ? v(null, l, n, p, i, a, o, s, c) : x && (_ < 0 || u !== w[_] ? le(l, n, p, 2) : _--);
			}
		}
	}, le = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) le(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, N);
		else if (c === rs) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) le(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === os) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[Rr] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), Mo(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[Rr];
					s._isLeaving && s[Rr](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, de = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Je(), ai(s, null, n, e, !0), Ye()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !ji(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Ns(_, t, e), u & 6) me(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && dr(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, N, r) : l && !l.hasOnce && (a !== rs || d > 0 && d & 64) ? ge(l, t, n, !1, !0) : (a === rs && d & 384 || !i && u & 16) && ge(c, t, n), r && fe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Mo(() => {
			_ && Ns(_, t, e), h && dr(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, fe = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === rs;
		if (o && !a) {
			pe(n, r);
			return;
		}
		if (t === os) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? Qr(e) : e, c = () => {
			o ? m(n) && pe(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, pe = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), i(e), e = n;
		i(t);
	}, me = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ho(c), Ho(l), r && ue(r), i.stop(), a ? (a.flags |= 8, de(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, de(o, e, t, n)), s && Mo(s, t), Mo(() => {
			e.isUnmounted = !0;
		}, t);
	}, ge = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) de(e[o], t, n, r, i);
	}, M = (e) => {
		if (e.shapeFlag & 6) return M(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Tr];
		return n ? h(n) : t;
	}, _e = (e, t, n) => {
		Zn(() => {
			e == null ? t._vnode && de(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Is());
	}, N = {
		p: v,
		um: de,
		m: le,
		r: fe,
		mt: ie,
		mc: D,
		pc: oe,
		pbc: k,
		n: M,
		o: e
	}, ve, ye;
	return t && ([ve, ye] = t(N)), {
		render: _e,
		hydrate: ve,
		createApp: Za(_e, ve)
	};
}
function Io({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Lo({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ro(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function zo(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (v(r) && v(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = As(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && zo(t, a)), a.type === is && (a.patchFlag === -1 && (a = i[e] = As(a)), a.el = t.el), a.type === as && !a.el && (a.el = t.el);
	}
}
function Bo(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Vo(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Vo(t);
}
function Ho(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Uo(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? Uo(t.subTree) : null;
}
var Wo = (e) => e.__isSuspense, Go = 0, Ko = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) Jo(t, n, r, i, a, o, s, c, l);
		else {
			if (a && a.deps > 0 && !e.suspense.isInFallback && !a.isHydrating) {
				t.suspense = e.suspense, t.suspense.vnode = t, t.el = e.el;
				return;
			}
			Yo(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: Zo,
	normalize: Qo
};
function qo(e, t) {
	let n = e.props && e.props[t];
	C(n) && n();
}
function Jo(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = Xo(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (qo(e, "onPending"), qo(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), ts(f, e.ssFallback)) : f.resolve(!1, !0);
}
function Yo(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, _s(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), ts(d, p))) : (d.pendingId = Go++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, d.effects.length = 0, d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), ts(d, p))) : m && _s(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && _s(m, f)) c(m, f, n, r, i, d, a, o, s), ts(d, f);
	else if (qo(t, "onPending"), d.pendingBranch = f, d.pendingId = f.shapeFlag & 512 ? f.component.suspenseId : Go++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e, pendingId: t } = d;
		e > 0 ? setTimeout(() => {
			d.pendingId === t && d.fallback(p);
		}, e) : e === 0 && d.fallback(p);
	}
}
function Xo(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = ns(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? pe(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: Go++,
		timeout: typeof y == "number" ? y : -1,
		activeBranch: null,
		isFallbackMountPending: !1,
		pendingBranch: null,
		isInFallback: !u,
		isHydrating: u,
		isUnmounted: !1,
		effects: [],
		resolve(e = !1, n = !1) {
			let { vnode: r, activeBranch: i, pendingBranch: o, pendingId: s, effects: c, parentComponent: l, container: u, isInFallback: d } = x, g = !1;
			if (x.isHydrating) x.isHydrating = !1;
			else if (!e) {
				g = i && o.transition && o.transition.mode === "out-in";
				let e = !1;
				g && (i.transition.afterLeave = () => {
					s === x.pendingId && (f(o, u, a === b && !e ? m(i) : a, 0), qn(c), d && r.ssFallback && (r.ssFallback.el = null));
				}), i && !x.isFallbackMountPending && (h(i.el) === u && (a = m(i), e = !0), p(i, l, x, !0), !g && d && r.ssFallback && Mo(() => r.ssFallback.el = null, x)), g || f(o, u, a, 0);
			}
			x.isFallbackMountPending = !1, ts(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let y = x.parent, S = !1;
			for (; y;) {
				if (y.pendingBranch) {
					for (let e = 0; e < c.length; e++) y.effects.push(c[e]);
					S = !0;
					break;
				}
				y = y.parent;
			}
			!S && !g && qn(c), x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), qo(r, "onResolve");
		},
		fallback(e) {
			if (!x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			qo(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), ts(x, e);
			}, u = e.transition && e.transition.mode === "out-in";
			u && (x.isFallbackMountPending = !0, n.transition.afterLeave = l), x.isInFallback = !0, p(n, r, null, !0), u || l();
		},
		move(e, t, n) {
			x.activeBranch && f(x.activeBranch, e, t, n), x.container = e;
		},
		next() {
			return x.activeBranch && m(x.activeBranch);
		},
		registerDep(e, t, n, r) {
			let i = !!x.pendingBranch;
			i && x.deps++;
			let a = e.vnode.el;
			e.asyncDep.catch((t) => {
				Pn(t, e, 0);
			}).then((o) => {
				if (e.isUnmounted || x.isUnmounted || x.pendingId !== e.suspenseId) return;
				if (Us(), !e.scope.active) {
					i && --x.deps === 0 && x.resolve();
					return;
				}
				e.asyncResolved = !0;
				let { vnode: s } = e;
				Js(e, o, !1), a && (s.el = a);
				let c = !a && e.subTree.el;
				t(e, s, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), c && (s.placeholder = null, g(c)), po(e, s.el), i && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			x.isUnmounted = !0, x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && p(x.pendingBranch, n, e, t);
		}
	};
	return x;
}
function Zo(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = Xo(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function Qo(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = $o(r ? n.default : n), e.ssFallback = r ? $o(n.fallback) : Ss(as);
}
function $o(e) {
	let t;
	if (C(e)) {
		let n = ds && e._c;
		n && (e._d = !1, ls()), e = e(), n && (e._d = !0, t = cs, us());
	}
	return v(e) && (e = oo(e)), e = ks(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function es(e, t) {
	t && t.pendingBranch ? v(e) ? t.effects.push(...e) : t.effects.push(e) : qn(e);
}
function ts(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, po(r, i));
}
function ns(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var rs = /* @__PURE__ */ Symbol.for("v-fgt"), is = /* @__PURE__ */ Symbol.for("v-txt"), as = /* @__PURE__ */ Symbol.for("v-cmt"), os = /* @__PURE__ */ Symbol.for("v-stc"), ss = [], cs = null;
function ls(e = !1) {
	ss.push(cs = e ? null : []);
}
function us() {
	ss.pop(), cs = ss[ss.length - 1] || null;
}
var ds = 1;
function fs(e, t = !1) {
	ds += e, e < 0 && cs && t && (cs.hasOnce = !0);
}
function ps(e) {
	return e.dynamicChildren = ds > 0 ? cs || l : null, us(), ds > 0 && cs && cs.push(e), e;
}
function ms(e, t, n, r, i, a) {
	return ps(xs(e, t, n, r, i, a, !0));
}
function hs(e, t, n, r, i) {
	return ps(Ss(e, t, n, r, i, !0));
}
function gs(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function _s(e, t) {
	return e.type === t.type && e.key === t.key;
}
function vs(e) {}
var ys = ({ key: e }) => e ?? null, bs = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : w(e) || /* @__PURE__ */ Qt(e) || C(e) ? {
	i: rr,
	r: e,
	k: t,
	f: !!n
} : e);
function xs(e, t = null, n = null, r = 0, i = null, a = e === rs ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ys(t),
		ref: t && bs(t),
		scopeId: ir,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: rr
	};
	return s ? (js(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= w(n) ? 8 : 16), ds > 0 && !o && cs && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && cs.push(c), c;
}
var Ss = Cs;
function Cs(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== ia || (e = as), gs(e)) {
		let r = Ts(e, t, !0);
		return n && js(r, n), ds > 0 && !a && cs && (r.shapeFlag & 6 ? cs[cs.indexOf(e)] = r : cs.push(r)), r.patchFlag = -2, r;
	}
	if (ic(e) && (e = e.__vccOpts), t) {
		t = ws(t);
		let { class: e, style: n } = t;
		e && !w(e) && (t.class = be(e)), E(n) && (/* @__PURE__ */ Jt(n) && !v(n) && (n = m({}, n)), t.style = M(n));
	}
	let o = w(e) ? 1 : Wo(e) ? 128 : Er(e) ? 64 : E(e) ? 4 : C(e) ? 2 : 0;
	return xs(e, t, n, r, i, o, a, !0);
}
function ws(e) {
	return e ? /* @__PURE__ */ Jt(e) || go(e) ? m({}, e) : e : null;
}
function Ts(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Ms(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && ys(l),
		ref: t && t.ref ? n && a ? v(a) ? a.concat(bs(t)) : [a, bs(t)] : bs(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== rs ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Ts(e.ssContent),
		ssFallback: e.ssFallback && Ts(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Xr(u, c.clone(u)), u;
}
function Es(e = " ", t = 0) {
	return Ss(is, null, e, t);
}
function Ds(e, t) {
	let n = Ss(os, null, e);
	return n.staticCount = t, n;
}
function Os(e = "", t = !1) {
	return t ? (ls(), hs(as, null, e)) : Ss(as, null, e);
}
function ks(e) {
	return e == null || typeof e == "boolean" ? Ss(as) : v(e) ? Ss(rs, null, e.slice()) : gs(e) ? As(e) : Ss(is, null, String(e));
}
function As(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ts(e);
}
function js(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (v(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), js(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !go(t) ? t._ctx = rr : r === 3 && rr && (rr.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (C(t)) {
		if (r & 65) {
			js(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: rr
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Es(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Ms(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = be([t.class, r.class]));
		else if (e === "style") t.style = M([t.style, r.style]);
		else if (f(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(v(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !p(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Ns(e, t, n, r = null) {
	Nn(e, t, 7, [n, r]);
}
var Ps = Ya(), Fs = 0;
function Is() {
	return Fs;
}
function Ls(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || Ps, a = {
		uid: Fs++,
		vnode: e,
		type: r,
		parent: t,
		appContext: i,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new R(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: t ? t.provides : Object.create(i.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: So(r, i),
		emitsOptions: ro(r, i),
		emit: null,
		emitted: null,
		propsDefaults: c,
		inheritAttrs: r.inheritAttrs,
		ctx: c,
		data: c,
		props: c,
		attrs: c,
		slots: c,
		refs: c,
		setupState: c,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = to.bind(null, a), e.ce && e.ce(a), a;
}
var Rs = null, zs = () => Rs || rr, Bs, Vs;
{
	let e = he(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	Bs = t("__VUE_INSTANCE_SETTERS__", (e) => Rs = e), Vs = t("__VUE_SSR_SETTERS__", (e) => Gs = e);
}
var Hs = (e) => {
	let t = Rs;
	return Bs(e), e.scope.on(), () => {
		e.scope.off(), Bs(t);
	};
}, Us = () => {
	Rs && Rs.scope.off(), Bs(null);
};
function Ws(e) {
	return e.vnode.shapeFlag & 4;
}
var Gs = !1;
function Ks(e, t = !1, n = !1) {
	t && Vs(t);
	let { props: r, children: i } = e.vnode, a = Ws(e);
	_o(e, r, a, t), Ao(e, i, n || t);
	let o = a ? qs(e, t) : void 0;
	return t && Vs(!1), o;
}
function qs(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, _a);
	let { setup: r } = n;
	if (r) {
		Je();
		let n = e.setupContext = r.length > 1 ? tc(e) : null, i = Hs(e), a = Mn(r, e, 0, [e.props, n]), o = D(a);
		if (Ye(), i(), (o || e.sp) && !ji(e) && ti(e), o) {
			if (a.then(Us, Us), t) return a.then((n) => {
				Vs(!0);
				try {
					Js(e, n, t);
				} finally {
					Vs(!1);
				}
			}).catch((t) => {
				Pn(t, e, 0);
			});
			e.asyncDep = a;
		} else Js(e, a, t);
	} else $s(e, t);
}
function Js(e, t, n) {
	C(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : E(t) && (e.setupState = sn(t)), $s(e, n);
}
var Ys, Xs;
function Zs(e) {
	Ys = e, Xs = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, va));
	};
}
var Qs = () => !Ys;
function $s(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && Ys && !r.render) {
			let t = r.template || za(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = m(m({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = Ys(t, s);
			}
		}
		e.render = r.render || u, Xs && Xs(e);
	}
	{
		let t = Hs(e);
		Je();
		try {
			Fa(e);
		} finally {
			Ye(), t();
		}
	}
}
var ec = { get(e, t) {
	return at(e, "get", ""), e[t];
} };
function tc(e) {
	return {
		attrs: new Proxy(e.attrs, ec),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function nc(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(sn(Yt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in ha) return ha[n](e);
		},
		has(e, t) {
			return t in e || t in ha;
		}
	}) : e.proxy;
}
function rc(e, t = !0) {
	return C(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function ic(e) {
	return C(e) && "__vccOpts" in e;
}
var ac = (e, t) => /* @__PURE__ */ gn(e, t, Gs);
function oc(e, t, n) {
	try {
		fs(-1);
		let r = arguments.length;
		return r === 2 ? E(t) && !v(t) ? gs(t) ? Ss(e, null, [t]) : Ss(e, t) : Ss(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && gs(n) && (n = [n]), Ss(e, t, n));
	} finally {
		fs(1);
	}
}
function sc() {}
function cc(e, t, n, r) {
	let i = n[r];
	if (i && lc(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function lc(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (le(n[e], t[e])) return !1;
	return ds > 0 && cs && cs.push(e), !0;
}
var uc = "3.5.44", dc = u, fc = jn, pc = er, mc = nr, hc = {
	createComponentInstance: Ls,
	setupComponent: Ks,
	renderComponentRoot: ao,
	setCurrentRenderingInstance: ar,
	isVNode: gs,
	normalizeVNode: ks,
	getComponentPublicInstance: nc,
	ensureValidVNode: fa,
	pushWarningContext: Dn,
	popWarningContext: On
}, gc = void 0, _c = typeof window < "u" && window.trustedTypes;
if (_c) try {
	gc = /* @__PURE__ */ _c.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var vc = gc ? (e) => gc.createHTML(e) : (e) => e, yc = "http://www.w3.org/2000/svg", bc = "http://www.w3.org/1998/Math/MathML", xc = typeof document < "u" ? document : null, Sc = xc && /* @__PURE__ */ xc.createElement("template"), Cc = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? xc.createElementNS(yc, e) : t === "mathml" ? xc.createElementNS(bc, e) : n ? xc.createElement(e, { is: n }) : xc.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => xc.createTextNode(e),
	createComment: (e) => xc.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => xc.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Sc.innerHTML = vc(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Sc.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, wc = "transition", Tc = "animation", Ec = /* @__PURE__ */ Symbol("_vtc"), Dc = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, Oc = /* @__PURE__ */ m({}, Hr, Dc), kc = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = Oc, e))((e, { slots: t }) => oc(Gr, Mc(e), t)), Ac = (e, t = []) => {
	v(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, jc = (e) => e ? v(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function Mc(e) {
	let t = {};
	for (let n in e) n in Dc || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, h = Nc(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, E = (e, t, n, r) => {
		e._enterCancelled = r, Ic(e, t ? u : s), Ic(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._isLeaving = !1, Ic(e, d), Ic(e, p), Ic(e, f), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : y, o = () => E(t, e, n);
		Ac(i, [t, o]), Lc(() => {
			Ic(t, e ? c : a), Fc(t, e ? u : s), jc(i) || zc(t, r, g, o);
		});
	};
	return m(t, {
		onBeforeEnter(e) {
			Ac(v, [e]), Fc(e, a), Fc(e, o);
		},
		onBeforeAppear(e) {
			Ac(C, [e]), Fc(e, c), Fc(e, l);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => D(e, t);
			Fc(e, d), e._enterCancelled ? (Fc(e, f), Uc(e)) : (Uc(e), Fc(e, f)), Lc(() => {
				e._isLeaving && (Ic(e, d), Fc(e, p), jc(x) || zc(e, r, _, n));
			}), Ac(x, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Ac(b, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Ac(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Ac(S, [e]);
		}
	});
}
function Nc(e) {
	if (e == null) return null;
	if (E(e)) return [Pc(e.enter), Pc(e.leave)];
	{
		let t = Pc(e);
		return [t, t];
	}
}
function Pc(e) {
	return pe(e);
}
function Fc(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Ec] || (e[Ec] = /* @__PURE__ */ new Set())).add(t);
}
function Ic(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Ec];
	n && (n.delete(t), n.size || (e[Ec] = void 0));
}
function Lc(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var Rc = 0;
function zc(e, t, n, r) {
	let i = e._endId = ++Rc, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Bc(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function Bc(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${wc}Delay`), a = r(`${wc}Duration`), o = Vc(i, a), s = r(`${Tc}Delay`), c = r(`${Tc}Duration`), l = Vc(s, c), u = null, d = 0, f = 0;
	t === wc ? o > 0 && (u = wc, d = o, f = a.length) : t === Tc ? l > 0 && (u = Tc, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? wc : Tc : null, f = u ? u === wc ? a.length : c.length : 0);
	let p = u === wc && /\b(?:transform|all)(?:,|$)/.test(r(`${wc}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function Vc(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => Hc(t) + Hc(e[n])));
}
function Hc(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function Uc(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function Wc(e, t, n) {
	let r = e[Ec];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var Gc = /* @__PURE__ */ Symbol("_vod"), Kc = /* @__PURE__ */ Symbol("_vsh"), qc = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[Gc] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : Jc(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), Jc(e, !0), r.enter(e)) : r.leave(e, () => {
			Jc(e, !1);
		}) : Jc(e, t));
	},
	beforeUnmount(e, { value: t }) {
		Jc(e, t);
	}
};
function Jc(e, t) {
	e.style.display = t ? e[Gc] : "none", e[Kc] = !t;
}
function Yc() {
	qc.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var Xc = /* @__PURE__ */ Symbol("");
function Zc(e) {
	let t = zs();
	if (!t) return;
	let n = t.ut = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => $c(e, n));
	}, r = () => {
		let r = e(t.proxy);
		t.ce ? $c(t.ce, r) : Qc(t.subTree, r), n(r);
	};
	qi(() => {
		qn(r);
	}), Ki(() => {
		br(r, u, { flush: "post" });
		let e = new MutationObserver(r);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), Xi(() => e.disconnect());
	});
}
function Qc(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			Qc(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) $c(e.el, t);
	else if (e.type === rs) e.children.forEach((e) => Qc(e, t));
	else if (e.type === os) {
		let { el: n, anchor: r } = e;
		for (; n && ($c(n, t), n !== r);) n = n.nextSibling;
	}
}
function $c(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = Ae(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[Xc] = r;
	}
}
var el = /(?:^|;)\s*display\s*:/;
function tl(e, t, n) {
	let r = e.style, i = w(n), a = !1;
	if (n && !i) {
		if (t) {
			if (w(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? rl(r, t, "");
			}
			else for (let e in t) n[e] ?? rl(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? rl(r, i, "") : sl(e, i, !w(t) && t ? t[i] : void 0, o) || rl(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Xc];
			e && (n += ";" + e), r.cssText = n, a = el.test(n);
		}
	} else t && e.removeAttribute("style");
	Gc in e && (i && t === n || (e[Gc] = a ? r.display : ""), e[Kc] && (r.display = "none"));
}
var nl = /\s*!important$/;
function rl(e, t, n) {
	if (v(n)) n.forEach((n) => rl(e, t, n));
	else if (n ??= "", t.startsWith("--")) nl.test(n) ? e.setProperty(t, n.replace(nl, ""), "important") : e.setProperty(t, n);
	else {
		let r = ol(e, t);
		nl.test(n) ? e.setProperty(oe(r), n.replace(nl, ""), "important") : e[r] = n;
	}
}
var il = [
	"Webkit",
	"Moz",
	"ms"
], al = {};
function ol(e, t) {
	let n = al[t];
	if (n) return n;
	let r = j(t);
	if (r !== "filter" && r in e) return al[t] = r;
	r = se(r);
	for (let n = 0; n < il.length; n++) {
		let i = il[n] + r;
		if (i in e) return al[t] = i;
	}
	return t;
}
function sl(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && w(r) && n === r;
}
var cl = "http://www.w3.org/1999/xlink";
function ll(e, t, n, r, i, a = F(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(cl, t.slice(6, t.length)) : e.setAttributeNS(cl, t, n) : n == null || a && !xe(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : T(n) ? String(n) : n);
}
function ul(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? vc(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = xe(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function dl(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function fl(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var pl = /* @__PURE__ */ Symbol("_vei");
function ml(e, t, n, r, i = null) {
	let a = e[pl] || (e[pl] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = _l(t);
		r ? dl(e, n, a[t] = xl(r, i), s) : o && (fl(e, n, o, s), a[t] = void 0);
	}
}
var hl = /(Once|Passive|Capture)$/, gl = /^on:?(?:Once|Passive|Capture)$/;
function _l(e) {
	let t, n;
	for (; (n = e.match(hl)) && !gl.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : oe(e.slice(2)), t];
}
var vl = 0, yl = /* @__PURE__ */ Promise.resolve(), bl = () => vl ||= (yl.then(() => vl = 0), Date.now());
function xl(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (v(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && Nn(e, t, 5, a);
			}
		} else Nn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = bl(), n;
}
var Sl = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Cl = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? Wc(e, r, o) : t === "style" ? tl(e, n, r) : f(t) ? p(t) || ml(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : wl(e, t, r, o)) ? (ul(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || ll(e, t, r, o, a, t !== "value")) : e._isVueCE && (Tl(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !w(r))) ? ul(e, j(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), ll(e, t, r, o));
};
function wl(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Sl(t) && C(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Sl(t) && w(n) ? !1 : t in e;
}
function Tl(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = j(t);
	return Array.isArray(n) ? n.some((e) => j(e) === r) : Object.keys(n).some((e) => j(e) === r);
}
var El = {};
// @__NO_SIDE_EFFECTS__
function Dl(e, t, n) {
	let r = /* @__PURE__ */ $r(e, t);
	te(r) && (r = m({}, r, t));
	class i extends Al {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var Ol = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ Dl(e, t, Du)), kl = typeof HTMLElement < "u" ? HTMLElement : class {}, Al = class e extends kl {
	constructor(e, t = {}, n = Eu) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== Eu ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(m({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
	}
	connectedCallback() {
		if (!this.isConnected) return;
		!this.shadowRoot && !this._resolved && this._parseSlots(), this._connected = !0;
		let t = this;
		for (; t &&= t.assignedSlot || t.parentNode || t.host;) if (t instanceof e) {
			this._parent = t;
			break;
		}
		this._instance || (this._resolved ? this._mount(this._def) : t && t._pendingResolve ? this._pendingResolve = t._pendingResolve.then(() => {
			if (this._pendingResolve = void 0, this.isConnected) return this._resolveDef();
		}) : this._resolveDef());
	}
	_setParent(e = this._parent) {
		e && (this._instance.parent = e._instance, this._inheritParentContext(e));
	}
	_inheritParentContext(e = this._parent) {
		e && this._app && Object.setPrototypeOf(this._app._context.provides, e._instance.provides);
	}
	disconnectedCallback() {
		this._connected = !1, Un(() => {
			this._connected || (this._ob &&= (this._ob.disconnect(), null), this._app && this._app.unmount(), this._instance && (this._instance.ce = void 0), this._app = this._instance = null, this._teleportTargets &&= (this._teleportTargets.clear(), void 0));
		});
	}
	_processMutations(e) {
		for (let t of e) this._setAttr(t.attributeName);
	}
	_resolveDef() {
		if (this._pendingResolve) return this._pendingResolve;
		for (let e = 0; e < this.attributes.length; e++) this._setAttr(this.attributes[e].name);
		this._ob = new MutationObserver(this._processMutations.bind(this)), this._ob.observe(this, { attributes: !0 });
		let e = (e, t = !1) => {
			this._resolved = !0, this._pendingResolve = void 0;
			let { props: n, styles: r } = e, i;
			if (n && !v(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = pe(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[j(e)] = !0);
			}
			this._numberProps = i, this._resolveProps(e), this.shadowRoot && this._applyStyles(r), this._connected && this._mount(e);
		}, t = this._def.__asyncLoader;
		if (t) return this._pendingResolve = t().then((t) => {
			t.configureApp = this._def.configureApp, e(this._def = t, !0);
		}), this._pendingResolve;
		e(this._def);
	}
	_mount(e) {
		this._app = this._createApp(e), this._inheritParentContext(), e.configureApp && e.configureApp(this._app), this._app._ceVNode = this._createVNode(), this._app.mount(this._root);
		let t = this._instance && this._instance.exposed;
		if (t) for (let e in t) _(this, e) || Object.defineProperty(this, e, { get: () => rn(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = v(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(j)) Object.defineProperty(this, e, {
			get() {
				return this._getProp(e);
			},
			set(t) {
				this._setProp(e, t, !0, !this._patching);
			}
		});
	}
	_setAttr(e) {
		if (e.startsWith("data-v-")) return;
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : El, r = j(e);
		t && this._numberProps && this._numberProps[r] && (n = pe(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === El ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(oe(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(oe(e), t + "") : t || this.removeAttribute(oe(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), wu(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = Ss(this._def, m(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, te(t[0]) ? m({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), oe(e) !== e && t(oe(e), n);
			}, this._setParent();
		}), t;
	}
	_applyStyles(e, t, n) {
		if (!e) return;
		if (t) {
			if (t === this._def || this._styleChildren.has(t)) return;
			this._styleChildren.add(t);
		}
		let r = this._nonce, i = this.shadowRoot, a = n ? this._getStyleAnchor(n) || this._getStyleAnchor(this._def) : this._getRootStyleInsertionAnchor(i), o = null;
		for (let s = e.length - 1; s >= 0; s--) {
			let c = document.createElement("style");
			r && c.setAttribute("nonce", r), c.textContent = e[s], i.insertBefore(c, o || a), o = c, s === 0 && (n || this._styleAnchors.set(this._def, c), t && this._styleAnchors.set(t, c));
		}
	}
	_getStyleAnchor(e) {
		if (!e) return null;
		let t = this._styleAnchors.get(e);
		return t && t.parentNode === this.shadowRoot ? t : (t && this._styleAnchors.delete(e), null);
	}
	_getRootStyleInsertionAnchor(e) {
		for (let t = 0; t < e.childNodes.length; t++) {
			let n = e.childNodes[t];
			if (!(n instanceof HTMLStyleElement)) return n;
		}
		return null;
	}
	_parseSlots() {
		let e = this._slots = {}, t;
		for (; t = this.firstChild;) {
			let n = t.nodeType === 1 && t.getAttribute("slot") || "default";
			(e[n] || (e[n] = [])).push(t), this.removeChild(t);
		}
	}
	_renderSlots() {
		let e = this._getSlots(), t = this._instance.type.__scopeId;
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = r.getAttribute("name") || "default", a = this._slots[i], o = r.parentNode;
			if (a) for (let e of a) {
				if (t && e.nodeType === 1) {
					let n = t + "-s", r = document.createTreeWalker(e, 1);
					e.setAttribute(n, "");
					let i;
					for (; i = r.nextNode();) i.setAttribute(n, "");
				}
				o.insertBefore(e, r);
			}
			else for (; r.firstChild;) o.insertBefore(r.firstChild, r);
			o.removeChild(r);
		}
	}
	_getSlots() {
		let e = [this];
		this._teleportTargets && e.push(...this._teleportTargets);
		let t = /* @__PURE__ */ new Set();
		for (let n of e) {
			let e = n.querySelectorAll("slot");
			for (let n = 0; n < e.length; n++) t.add(e[n]);
		}
		return Array.from(t);
	}
	_injectChildStyle(e, t) {
		this._applyStyles(e.styles, e, t);
	}
	_beginPatch() {
		this._patching = !0, this._dirty = !1;
	}
	_endPatch() {
		this._patching = !1, this._dirty && this._instance && this._update();
	}
	_hasShadowRoot() {
		return this._def.shadowRoot !== !1;
	}
	_removeChildStyle(e) {}
};
function jl(e) {
	let t = zs();
	return t && t.ce || null;
}
function Ml() {
	let e = jl();
	return e && e.shadowRoot;
}
function Nl(e = "$style") {
	{
		let t = zs();
		if (!t) return c;
		let n = t.type.__cssModules;
		return n && n[e] || c;
	}
}
var Pl = /* @__PURE__ */ new WeakMap(), Fl = /* @__PURE__ */ new WeakMap(), Il = /* @__PURE__ */ Symbol("_moveCb"), Ll = /* @__PURE__ */ Symbol("_enterCb"), Rl = /* @__PURE__ */ new WeakMap(), zl = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ m({}, Oc, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = zs(), r = Br(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && Jl(i[0].el, n.vnode.el, Vl(e))), s);
		return Ji(() => {
			if (Rl.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = Vl(e);
			i.forEach(Bl);
			let r = o && ql(o, n.vnode.el);
			o = void 0, i.forEach((e) => Hl(e, r));
			let a = i.filter(Ul);
			Uc(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				Fc(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[Il] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[Il] = null, Ic(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ Y(e), u = Mc(l), d = l.tag || rs;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[Kc] && (i.push(t), Xr(t, qr(t, u, r, n)), Pl.set(t, Wl(t.el)));
			}
			a = t.default ? Zr(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && Xr(t, qr(t, u, r, n));
			}
			return i.length && (o = Gl(n), Rl.set(n, c)), Ss(d, null, a);
		};
	}
});
function Bl(e) {
	let t = e.el;
	t[Il] && t[Il](), t[Ll] && t[Ll]();
}
function Vl(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function Hl(e, t) {
	Fl.set(e, Wl(e.el, t));
}
function Ul(e) {
	let t = Pl.get(e), n = Fl.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function Wl(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function Gl(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = Rl.get(n);
		if (r) {
			let i = Kl(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(m(Wl(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function Kl(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function ql(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && Wl(n.item, n);
}
function Jl(e, t, n) {
	let r = e.cloneNode(), i = e[Ec];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = Bc(r);
	return a.removeChild(r), o;
}
var Yl = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return v(t) ? (e) => ue(t, e) : t;
};
function Xl(e) {
	e.target.composing = !0;
}
function Zl(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var Ql = /* @__PURE__ */ Symbol("_assign"), $l = /* @__PURE__ */ Symbol("_initialValue");
function eu(e, t, n) {
	return t && (e = e.trim()), n && (e = fe(e)), e;
}
var tu = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[$l] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[$l] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[Ql] = Yl(i);
		let a = r || i.props && i.props.type === "number";
		dl(e, t ? "change" : "input", (t) => {
			t.target.composing || e[Ql](eu(e.value, n, a));
		}), (n || a) && dl(e, "change", () => {
			e.value = eu(e.value, n, a);
		}), t || (dl(e, "compositionstart", Xl), dl(e, "compositionend", Zl), dl(e, "change", Zl));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[$l];
		delete e[$l], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Ql](eu(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[Ql] = Yl(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? fe(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, nu = {
	deep: !0,
	created(e, t, n) {
		e[Ql] = Yl(n), dl(e, "change", () => {
			let t = e._modelValue, n = cu(e), r = e.checked, i = e[Ql];
			if (v(t)) {
				let e = De(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (b(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(lu(e, r));
		});
	},
	mounted: ru,
	beforeUpdate(e, t, n) {
		e[Ql] = Yl(n), ru(e, t, n);
	}
};
function ru(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (v(t)) i = De(t, r.props.value) > -1;
	else if (b(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Ee(t, lu(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var iu = {
	created(e, { value: t }, n) {
		e.checked = Ee(t, n.props.value), e[Ql] = Yl(n), dl(e, "change", () => {
			e[Ql](cu(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[Ql] = Yl(r), t !== n && (e.checked = Ee(t, r.props.value));
	}
}, au = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, dl(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? fe(cu(e)) : cu(e)), r = e.multiple, i = r ? b(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? v(i) ? t.slice() : t : i];
			try {
				e[Ql](i);
			} finally {
				Un(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[Ql] = Yl(r);
	},
	mounted(e, { value: t }) {
		su(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[Ql] = Yl(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && ou(t, n[1], n[0]) || su(e, t);
	}
};
function ou(e, t, n) {
	if (!n || v(e)) return Ee(e, t);
	if (b(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function su(e, t) {
	let n = e.multiple, r = v(t);
	if (!n || r || b(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = cu(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : De(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (Ee(cu(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function cu(e) {
	return "_value" in e ? e._value : e.value;
}
function lu(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var uu = {
	created(e, t, n) {
		fu(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		fu(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		fu(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		fu(e, t, n, r, "updated");
	}
};
function du(e, t) {
	switch (e) {
		case "SELECT": return au;
		case "TEXTAREA": return tu;
		default: switch (t) {
			case "checkbox": return nu;
			case "radio": return iu;
			default: return tu;
		}
	}
}
function fu(e, t, n, r, i) {
	let a = du(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function pu() {
	tu.getSSRProps = ({ value: e }) => ({ value: e }), iu.getSSRProps = ({ value: e }, t) => {
		if (t.props && Ee(t.props.value, e)) return { checked: !0 };
	}, nu.getSSRProps = ({ value: e }, t) => {
		if (v(e)) {
			if (t.props && De(e, t.props.value) > -1) return { checked: !0 };
		} else if (b(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, uu.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = du(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var mu = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], hu = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => mu.some((n) => e[`${n}Key`] && !t.includes(n))
}, gu = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = hu[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, _u = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, vu = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = oe(n.key);
		if (t.some((e) => e === r || _u[e] === r)) return e(n);
	}));
}, yu = /* @__PURE__ */ m({ patchProp: Cl }, Cc), bu, xu = !1;
function Su() {
	return bu ||= No(yu);
}
function Cu() {
	return bu = xu ? bu : Po(yu), xu = !0, bu;
}
var wu = ((...e) => {
	Su().render(...e);
}), Tu = ((...e) => {
	Cu().hydrate(...e);
}), Eu = ((...e) => {
	let t = Su().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = ku(e);
		if (!r) return;
		let i = t._component;
		C(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Ou(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), Du = ((...e) => {
	let t = Cu().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = ku(e);
		if (t) return n(t, !0, Ou(t));
	}, t;
});
function Ou(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ku(e) {
	return w(e) ? document.querySelector(e) : e;
}
var Au = !1, ju = () => {
	Au || (Au = !0, pu(), Yc());
};
// node_modules/zod/v4/core/util.js
function Mu(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function Nu(e, t = "|") {
	return e.map((e) => id(e)).join(t);
}
function Pu(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var Fu = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function Iu(e) {
	return new Fu(e);
}
function Lu(e) {
	return e == null;
}
function Ru(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function zu(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function Bu(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function Vu(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function Hu(e) {
	return Vu(e._zod.def) ?? e._zod.def.shape;
}
function Uu(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return Bu(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function Wu(e, t, n) {
	t in e ? Bu(e, t, n) : e[t] = n;
}
function Gu(e, t, n, r) {
	let i = Hu(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? Uu(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : Wu(e, a, r ? r(n.value, a) : n.value));
	}
}
function Ku(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? Uu(e, n, () => t[n]) : Wu(e, n, r.value));
	}
}
function qu(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function Ju(e) {
	return JSON.stringify(e);
}
function Yu(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var Xu = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function Zu(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Qu = /* @__PURE__*/ Iu(() => {
	if (Jd.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function $u(e) {
	if (Zu(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return Zu(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function ed(e) {
	return $u(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var td = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function nd(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function rd(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function Z(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function id(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function ad(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var od = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, sd = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function cd(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return Gu(i, e, ld(e, t)), rd(e, qu(n, {
		shape: i,
		checks: []
	}));
}
function ld(e, t) {
	let n = Hu(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function ud(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(ld(e, t)), a = {};
	return Gu(a, e, Reflect.ownKeys(Hu(e)).filter((e) => !i.has(e))), rd(e, qu(n, {
		shape: a,
		checks: []
	}));
}
function dd(e, t) {
	if (!$u(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = Hu(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return rd(e, qu(e._zod.def, { shape: fd(e, t) }));
}
function fd(e, t) {
	let n = {};
	return Gu(n, e, Reflect.ownKeys(Hu(e))), Ku(n, t), n;
}
function pd(e, t) {
	if (!$u(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return rd(e, qu(e._zod.def, { shape: fd(e, t) }));
}
function md(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return Gu(n, e, Reflect.ownKeys(Hu(e))), Gu(n, t, Reflect.ownKeys(Hu(t))), rd(e, qu(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function hd(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(ld(t, n)) : void 0, o = {};
	return Gu(o, t, Reflect.ownKeys(Hu(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), rd(t, qu(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function gd(e, t, n) {
	let r = n ? new Set(ld(t, n)) : void 0, i = {};
	return Gu(i, t, Reflect.ownKeys(Hu(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), rd(t, qu(t._zod.def, { shape: i }));
}
function _d(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function vd(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function yd(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function bd(e) {
	return typeof e == "string" ? e : e?.message;
}
function xd(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Sd(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Cd(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : bd(e.inst?._zod.def?.error?.(e)) ?? bd(a?.(e)) ?? bd(t?.error?.(e)) ?? bd(n.customError?.(e)) ?? bd(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var wd = /[\uD800-\uDBFF]/;
function Td(e) {
	let t = e.length;
	if (!wd.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Ed(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Dd(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object": {
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			let t = e;
			if (t && Object.getPrototypeOf(t) !== Object.prototype && "constructor" in t && t.constructor) return t.constructor.name;
		}
	}
	return t;
}
function Od(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function kd(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Nd(e, n, r.value);
	}
}
function Ad(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function jd(e, t, n) {
	return Ad(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Md(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return Ad(this, n, r(this));
			},
			set(e) {
				Ad(this, n, e);
			}
		});
	}
	return t;
}
function Nd(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : Ad(this, t, n.bind(this));
		},
		set(e) {
			Ad(this, t, e);
		}
	});
}
function Pd(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Fd, Id = !1, Ld = {
	configurable: !0,
	get() {
		Id = !0;
	}
};
function Rd(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Fd !== e._zod ? Fd = void 0 : (Fd = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, Ld);
			let e = Id;
			Id = !1;
			try {
				let r = n(this);
				return Id ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), Id ||= e, r;
			} catch (n) {
				throw delete this[t], Id ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
function zd(e, t, n, r) {
	let i = Pd(e, t);
	i && Object.defineProperty(i, t, {
		configurable: !0,
		get() {
			let e = {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: void 0
			};
			return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: e
			});
		}
	});
}
var Bd = "~constantCatch";
function Vd(e) {
	let t = () => e;
	return t[Bd] = !0, t;
}
// node_modules/zod/v4/core/core.js
var Hd, Ud = {
	value: void 0,
	enumerable: !1
}, Wd = "captureStackTrace" in Error ? Error : null;
function Gd(e) {
	let t = Wd;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return Wd = null, new e();
			}
			try {
				return new e();
			} finally {
				t.stackTraceLimit = n;
			}
		}
	}
	return new e();
}
/* @__NO_SIDE_EFFECTS__ */
function Q(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			Ud.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", Ud);
			} finally {
				Ud.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), kd(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? Gd(u) : this;
		c(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(d, "init", { value: c }), Object.defineProperty(d, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(d, "name", { value: e }), d;
}
var Kd = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, qd = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(Hd = globalThis).__zod_globalConfig ?? (Hd.__zod_globalConfig = {});
var Jd = globalThis.__zod_globalConfig;
function Yd(e) {
	return e && Object.assign(Jd, e), Jd;
}
// node_modules/zod/v4/core/errors.js
function Xd() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, Pu, 2), e.message;
}
function Zd(e) {
	this._zod.message = e;
}
var Qd = {
	get: Xd,
	set: Zd,
	enumerable: !0,
	configurable: !0
}, $d = {
	value: void 0,
	enumerable: !1
}, ef = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), tf = /* @__PURE__ */ Q("$ZodError", (e, t) => {
	e.name = "$ZodError", $d.value = t, Object.defineProperty(e, "issues", $d), $d.value = void 0, Object.defineProperty(e, "message", Qd);
	let n = Object.getPrototypeOf(e);
	ef.has(n) || (ef.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
});
function nf(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function rf(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? nf(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function af(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
// node_modules/zod/v4/core/parse.js
function of(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var sf = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new Kd();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Cd(e, o, Yd())));
			throw Xu(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, cf = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Cd(e, o, Yd())));
			throw Xu(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, lf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new Kd();
	return a.issues.length ? uf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function uf(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Cd(e, n, Yd()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var df = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? uf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, ff = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), pf = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), mf = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== ff) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return hf(e, t, n);
});
function hf(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[pf] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new Kd();
	return a.issues.length === 0;
}
var gf = async (e, t, n) => {
	let r = n ? {
		...n,
		async: !0,
		abortEarly: !0
	} : {
		async: !0,
		abortEarly: !0
	}, i = e._zod.run({
		value: t,
		issues: []
	}, r);
	return i instanceof Promise && (i = await i), i.issues.length === 0;
}, _f = (e) => {
	let t = sf(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, of(n, a));
	};
	return n;
}, vf = (e) => {
	let t = sf(e), n = (e, r, i, a) => t(e, r, i, of(n, a));
	return n;
}, yf = (e) => {
	let t = cf(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, of(n, a));
	};
	return n;
}, bf = (e) => {
	let t = cf(e), n = async (e, r, i, a) => await t(e, r, i, of(n, a));
	return n;
}, xf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return lf(e)(t, n, i);
}, Sf = (e) => (t, n, r) => lf(e)(t, n, r), Cf = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return df(e)(t, n, i);
}, wf = (e) => async (t, n, r) => df(e)(t, n, r), Tf = /^[cC][0-9a-z]{6,}$/, Ef = /^[0-9a-z]+$/, Df = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Of = /^[0-9a-vA-V]{20}$/, kf = /^[A-Za-z0-9]{27}$/, Af = /^[a-zA-Z0-9_-]{21}$/;
function jf(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Mf = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Nf = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Pf = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Ff = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, If = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function Lf() {
	return new RegExp(If, "u");
}
var Rf = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, zf = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, Bf = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, Vf = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Hf = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Uf = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, Wf = /^https?$/, Gf = /^\+[1-9]\d{6,14}$/, Kf = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function qf(e) {
	return RegExp(`^${e}$`);
}
var Jf = /*@__PURE__*/ qf(Kf);
function Yf(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Xf(e) {
	return RegExp(`^${Yf(e)}$`);
}
function Zf(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${Yf({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${Yf({ precision: e.precision })}` : n;
	return RegExp(`^${Kf}T(?:${r})$`);
}
var Qf = /^[\s\S]{0,}$/, $f = /^-?\d+$/, ep = /^-?\d+(?:\.\d+)?$/, tp = /^(?:true|false)$/i, np = /^[^A-Z]*$/, rp = /^[^a-z]*$/, ip = /*@__PURE__*/ Q("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), ap = (e) => {
	let t = e.value;
	return !Lu(t) && t.length !== void 0;
}, op = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, sp = /*@__PURE__*/ Q("$ZodCheckLessThan", (e, t) => {
	ip.init(e, t);
	let n = op[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: op[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), cp = /*@__PURE__*/ Q("$ZodCheckGreaterThan", (e, t) => {
	ip.init(e, t);
	let n = op[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: op[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), lp = /*@__PURE__*/ Q("$ZodCheckMultipleOf", (e, t) => {
	ip.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : zu(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), up = /*@__PURE__*/ Q("$ZodCheckNumberFormat", (e, t) => {
	ip.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = od[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), dp = /*@__PURE__*/ Q("$ZodCheckMaxLength", (e, t) => {
	var n;
	ip.init(e, t), (n = e._zod.def).when ?? (n.when = ap), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Td(r) : i) <= t.maximum) return;
		let a = Ed(r);
		n.issues.push({
			origin: a,
			code: "too_big",
			maximum: t.maximum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), fp = /*@__PURE__*/ Q("$ZodCheckMinLength", (e, t) => {
	var n;
	ip.init(e, t), (n = e._zod.def).when ?? (n.when = ap), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Td(r) : i) >= t.minimum) return;
		let a = Ed(r);
		n.issues.push({
			origin: a,
			code: "too_small",
			minimum: t.minimum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), pp = /*@__PURE__*/ Q("$ZodCheckLengthEquals", (e, t) => {
	var n;
	ip.init(e, t), (n = e._zod.def).when ?? (n.when = ap), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Td(r) : i;
		if (a === t.length) return;
		let o = Ed(r), s = a > t.length;
		n.issues.push({
			origin: o,
			...s ? {
				code: "too_big",
				maximum: t.length
			} : {
				code: "too_small",
				minimum: t.length
			},
			inclusive: !0,
			exact: !0,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), mp = /*@__PURE__*/ Q("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	ip.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
		t.pattern.lastIndex = 0, !t.pattern.test(n.value) && n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: t.format,
			input: n.value,
			...t.pattern ? { pattern: t.pattern.toString() } : {},
			inst: e,
			continue: !t.abort
		});
	}) : (r = e._zod).check ?? (r.check = () => {});
}), hp = /*@__PURE__*/ Q("$ZodCheckRegex", (e, t) => {
	mp.init(e, t), e._zod.check = (n) => {
		t.pattern.lastIndex = 0, !t.pattern.test(n.value) && n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: n.value,
			pattern: t.pattern.toString(),
			inst: e,
			continue: !t.abort
		});
	};
}), gp = /*@__PURE__*/ Q("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= np, mp.init(e, t);
}), _p = /*@__PURE__*/ Q("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= rp, mp.init(e, t);
}), vp = /*@__PURE__*/ Q("$ZodCheckIncludes", (e, t) => {
	ip.init(e, t);
	let n = nd(t.includes);
	t.pattern = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n), e._zod.check = (n) => {
		n.value.includes(t.includes, t.position) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: t.includes,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), yp = /*@__PURE__*/ Q("$ZodCheckStartsWith", (e, t) => {
	ip.init(e, t);
	let n = RegExp(`^${nd(t.prefix)}.*`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.startsWith(t.prefix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: t.prefix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), bp = /*@__PURE__*/ Q("$ZodCheckEndsWith", (e, t) => {
	ip.init(e, t);
	let n = RegExp(`.*${nd(t.suffix)}$`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.endsWith(t.suffix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: t.suffix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), xp = /*@__PURE__*/ Q("$ZodCheckOverwrite", (e, t) => {
	ip.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Sp = class {
	constructor(e = [], t = {}) {
		this.content = [], this.indent = 0, this.args = e, this.closed = t;
	}
	indented(e) {
		this.indent += 1;
		try {
			e(this);
		} finally {
			--this.indent;
		}
	}
	write(e) {
		if (typeof e == "function") {
			e(this, { execution: "sync" }), e(this, { execution: "async" });
			return;
		}
		let t = e.split("\n").filter((e) => e), n = Math.min(...t.map((e) => e.length - e.trimStart().length)), r = t.map((e) => e.slice(n)).map((e) => " ".repeat(this.indent * 2) + e);
		for (let e of r) this.content.push(e);
	}
	compile() {
		let e = Function, t = this?.content ?? [""];
		return new e(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${t.join("\n")}\n};`)(...Object.values(this.closed));
	}
}, Cp = {
	major: 4,
	minor: 6,
	patch: 7
}, wp = /*@__PURE__*/ Q("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Cp;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = _d(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (vd(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new Kd();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Sd(t.issues, n, e), i ||= _d(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Sd(t.issues, n, e), i ||= _d(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (_d(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new Kd();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new Kd();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return jd(this, "~standard", Dp(this));
	},
	set "~standard"(e) {
		Ad(this, "~standard", e);
	}
}), Tp = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Cd(e, t, Yd())) } : { value: e.value };
async function Ep(e, t) {
	let n = { async: !0 };
	return Tp(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Dp(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Tp(r, n);
			} catch {}
			return Ep(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Op = /*@__PURE__*/ Q("$ZodString", (e, t) => {
	wp.init(e, t), e._zod.pattern = t.pattern ?? Qf, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), kp = /*@__PURE__*/ Q("$ZodStringFormat", (e, t) => {
	mp.init(e, t), Op.init(e, t);
}), Ap = /*@__PURE__*/ Q("$ZodGUID", (e, t) => {
	t.pattern ??= Nf, kp.init(e, t);
}), jp = /*@__PURE__*/ Q("$ZodUUID", (e, t) => {
	if (t.version) {
		let e = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[t.version];
		if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
		t.pattern ??= Pf(e);
	} else t.pattern ??= Pf();
	kp.init(e, t);
}), Mp = /*@__PURE__*/ Q("$ZodEmail", (e, t) => {
	t.pattern ??= Ff, kp.init(e, t);
});
function Np(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Pp(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Np(e) || 2 : Fp(e, t);
}
function Fp(e, t) {
	if (!t.normalize && t.protocol?.source === Wf.source && !/^https?:\/\//i.test(e)) return 1;
	try {
		if (typeof URL < "u") {
			let t = URL;
			if (typeof t.parse == "function") return t.parse(e) ?? 2;
		}
		return new URL(e);
	} catch {
		return 2;
	}
}
var Ip = /[\t\n\r]/g;
function Lp(e) {
	return e.replace(Ip, "");
}
function Rp(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function zp(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var Bp = /*@__PURE__*/ Q("$ZodURL", (e, t) => {
	kp.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Pp(r, t);
			if (i === 1) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === 2) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === !0) {
				n.value = Lp(r);
				return;
			}
			t.hostname && !Rp(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !zp(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Lp(r);
			return;
		} catch {
			n.issues.push({
				code: "invalid_format",
				format: "url",
				input: n.value,
				inst: e,
				continue: !t.abort
			});
		}
	};
}), Vp = /*@__PURE__*/ Q("$ZodEmoji", (e, t) => {
	t.pattern ??= Lf(), kp.init(e, t);
}), Hp = /*@__PURE__*/ Q("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Af : jf(t.length), kp.init(e, t);
}), Up = /*@__PURE__*/ Q("$ZodCUID", (e, t) => {
	t.pattern ??= Tf, kp.init(e, t);
}), Wp = /*@__PURE__*/ Q("$ZodCUID2", (e, t) => {
	t.pattern ??= Ef, kp.init(e, t);
}), Gp = /*@__PURE__*/ Q("$ZodULID", (e, t) => {
	t.pattern ??= Df, kp.init(e, t);
}), Kp = /*@__PURE__*/ Q("$ZodXID", (e, t) => {
	t.pattern ??= Of, kp.init(e, t);
}), qp = /*@__PURE__*/ Q("$ZodKSUID", (e, t) => {
	t.pattern ??= kf, kp.init(e, t);
}), Jp = /*@__PURE__*/ Q("$ZodISODateTime", (e, t) => {
	t.pattern ??= Zf(t), kp.init(e, t);
}), Yp = /*@__PURE__*/ Q("$ZodISODate", (e, t) => {
	t.pattern ??= Jf, kp.init(e, t);
}), Xp = /*@__PURE__*/ Q("$ZodISOTime", (e, t) => {
	t.pattern ??= Xf(t), kp.init(e, t);
}), Zp = /*@__PURE__*/ Q("$ZodISODuration", (e, t) => {
	t.pattern ??= Mf, kp.init(e, t);
}), Qp = /*@__PURE__*/ Q("$ZodIPv4", (e, t) => {
	t.pattern ??= Rf, kp.init(e, t);
}), $p = /^[0-9a-fA-F:.]+$/;
function em(e) {
	return $p.test(e) ? Np(`http://[${e}]`) : !1;
}
var tm = /*@__PURE__*/ Q("$ZodIPv6", (e, t) => {
	t.pattern ??= zf, kp.init(e, t), e._zod.check = (n) => {
		em(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), nm = /*@__PURE__*/ Q("$ZodCIDRv4", (e, t) => {
	t.pattern ??= Bf, kp.init(e, t);
});
function rm(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : em(n);
}
var im = /*@__PURE__*/ Q("$ZodCIDRv6", (e, t) => {
	t.pattern ??= Vf, kp.init(e, t), e._zod.check = (n) => {
		rm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function am(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var om = /^[0-9a-zA-Z+/]*={0,2}$/, sm = /*@__PURE__*/ Q("$ZodBase64", (e, t) => {
	t.pattern ??= om, kp.init(e, t), e._zod.check = (n) => {
		am(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), cm = /^[A-Za-z0-9_-]*$/;
function lm(e) {
	if (!cm.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return am(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var um = /*@__PURE__*/ Q("$ZodBase64URL", (e, t) => {
	t.pattern ??= cm, kp.init(e, t), e._zod.check = (n) => {
		lm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), dm = /*@__PURE__*/ Q("$ZodE164", (e, t) => {
	t.pattern ??= Gf, kp.init(e, t);
});
function fm(e, t = null) {
	try {
		let n = e.split(".");
		if (n.length !== 3) return !1;
		let [r] = n;
		if (!r) return !1;
		let i = JSON.parse(atob(r));
		return !("typ" in i && i?.typ !== "JWT" || !i.alg || t && (!("alg" in i) || i.alg !== t));
	} catch {
		return !1;
	}
}
var pm = /*@__PURE__*/ Q("$ZodJWT", (e, t) => {
	kp.init(e, t), e._zod.check = (n) => {
		fm(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), mm = /*@__PURE__*/ Q("$ZodNumber", (e, t) => {
	wp.init(e, t), e._zod.pattern = ep, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), hm = /*@__PURE__*/ Q("$ZodNumberFormat", (e, t) => {
	up.init(e, t), mm.init(e, t);
}), gm = /*@__PURE__*/ Q("$ZodBoolean", (e, t) => {
	wp.init(e, t), e._zod.pattern = tp, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), _m = /*@__PURE__*/ Q("$ZodUnknown", (e, t) => {
	wp.init(e, t), e._zod.parse = (e) => e;
}), vm = /*@__PURE__*/ Q("$ZodNever", (e, t) => {
	wp.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function ym(e, t) {
	let n = xd(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of xd(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Sd(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var bm = (e) => Array.isArray(e) ? e.length : -1;
function xm(e, t, n) {
	e.issues.length && t.issues.push(...yd(n, e.issues)), t.value[n] = e.value;
}
var Sm = /*@__PURE__*/ Q("$ZodArray", (e, t) => {
	wp.init(e, t);
	let n = Jd.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => xm(t, r, e)));
			else if (xm(c, r, e), s && c.issues.length !== 0 && _d(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, ym(e, bm);
});
function Cm(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...yd(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var wm = [];
function Tm(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : wm, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = ad(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Em(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (_d(n, p)) break;
			p = n.issues.length;
		}
		if (c.has(i)) continue;
		if (i === "__proto__") {
			u === "never" && s.push(i);
			continue;
		}
		if (u === "never") {
			s.push(i);
			continue;
		}
		let a = l.run({
			value: t[i],
			issues: []
		}, r);
		a instanceof Promise ? e.push(a.then((e) => Cm(e, n, i, t, d, f))) : Cm(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Dm = /*@__PURE__*/ Q("$ZodObject", (e, t) => {
	wp.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = Iu(() => Tm(t));
	Rd(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || Bu(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = Zu, o = t.catchall, s, c = Jd.memoizer;
	c?.attach(e), e._zod.parse = (t, n) => {
		s ??= i.value;
		let r = t.value;
		if (!a(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = c ? c.alloc(e, t, {}, n) : {};
		let l = [], u = s.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of s.allKeys) {
			if (d && t.issues.length !== f) {
				if (_d(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => Cm(n, t, e, r, a, o))) : Cm(s, t, e, r, a, o);
		}
		return o ? Em(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Om = /*@__PURE__*/ Q("$ZodObjectJIT", (e, t) => {
	Dm.init(e, t);
	let n = e._zod.parse, r = Iu(() => Tm(t)), i = Jd.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Sp(["payload", "ctx"], {
			shape: t,
			inst: e,
			memo: i,
			syms: a
		}), s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`, c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		o.write("const input = payload.value;");
		let l = Object.create(null), u = 0;
		for (let e of n.allKeys) l[e] = `key_${u++}`;
		o.write(i ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
		for (let e of n.allKeys) {
			if (e === "__proto__") continue;
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : Ju(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
			if (o.write(`const ${n} = ${s(r)};`), f && p) {
				let e = d === "optional" ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
				o.write(`
        const ${n}_present = ${i};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
			} else f ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `), d === "defaulted" ? o.write(`newResult[${r}] = ${n}.value;`) : o.write(`
        if (${n}.value !== undefined || ${i}) {
          newResult[${r}] = ${n}.value;
        }
      `)) : o.write(`
        const ${n}_present = ${i};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
		}
		return o.write("payload.value = newResult;"), o.write("return payload;"), o.compile();
	}, o, s = Zu, c = !Jd.jitless, l = c && Qu.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Em([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function km(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !_d(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Cd(e, r, Yd())))
	}), t);
}
var Am = /*@__PURE__*/ Q("$ZodUnion", (e, t) => {
	wp.init(e, t), Rd(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), Rd(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), Rd(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), Rd(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => Ru(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => km(t, r, e, i)) : km(o, r, e, i);
	};
});
function jm(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.options) {
		let r = n._zod.propValues?.[e.discriminator];
		if (!r || r.size === 0) throw Error(`Invalid discriminated union option at index "${e.options.indexOf(n)}"`);
		for (let e of r) if (t.has(e)) {
			if (e !== void 0) throw Error(`Duplicate discriminator value "${String(e)}"`);
			t.set(e, null);
		} else t.set(e, n);
	}
	return t;
}
var Mm = /*@__PURE__*/ Q("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Am.init(e, t);
	let n = e._zod.parse;
	Rd(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || Bu(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = Vu(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = Iu(() => jm(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!Zu(o)) return i.issues.push({
			code: "invalid_type",
			expected: "object",
			input: o,
			inst: e
		}), i;
		let s = o?.[t.discriminator], c = r.value.get(s);
		return c && (s !== void 0 || a.direction !== "backward") ? c._zod.run(i, a) : t.unionFallback || a.direction === "backward" ? n(i, a) : (i.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: t.discriminator,
			options: Array.from(r.value.keys()).filter((e) => r.value.get(e) !== null),
			input: o,
			path: [t.discriminator],
			inst: e
		}), i);
	};
}), Nm = /*@__PURE__*/ Q("$ZodIntersection", (e, t) => {
	wp.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => Fm(e, t, n)) : Fm(e, i, a);
	};
});
function Pm(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if ($u(e) && $u(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Pm(e[n], t[n]);
			if (!r.valid) return {
				valid: !1,
				mergeErrorPath: [n, ...r.mergeErrorPath]
			};
			i[n] = r.data;
		}
		return {
			valid: !0,
			data: i
		};
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return {
			valid: !1,
			mergeErrorPath: []
		};
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r], a = t[r], o = Pm(i, a);
			if (!o.valid) return {
				valid: !1,
				mergeErrorPath: [r, ...o.mergeErrorPath]
			};
			n.push(o.data);
		}
		return {
			valid: !0,
			data: n
		};
	}
	return {
		valid: !1,
		mergeErrorPath: []
	};
}
function Fm(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i, a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n;
		if (e.code === "unrecognized_keys" && !e.path?.length) i ??= e, n = e.keys;
		else if (e.code === "invalid_key" && e.origin === "record" && e.path?.length === 1) {
			let t = String(e.path[0]);
			a.has(t) || a.set(t, e), n = [t];
		} else return !1;
		for (let e of n) r.has(e) || r.set(e, {}), r.get(e)[t] = !0;
		return !0;
	};
	for (let n of t.issues) o(n, "l") || e.issues.push(n);
	for (let t of n.issues) o(t, "r") || e.issues.push(t);
	let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
	if (s.length) {
		let t = i ? s.filter((e) => i.keys.includes(e)) : [];
		t.length && e.issues.push({
			...i,
			keys: t
		});
		for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
	}
	let c = Pm(t.value, n.value);
	if (!c.valid) {
		if (_d(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Im = /*@__PURE__*/ Q("$ZodRecord", (e, t) => {
	wp.init(e, t);
	let n = Jd.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!$u(a)) return r.issues.push({
			expected: "record",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		let o = [], s = t.keyType._zod.values;
		if (s && !t.partial) {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c = /* @__PURE__ */ new Set();
			for (let n of s) if (typeof n == "string" || typeof n == "number" || typeof n == "symbol") {
				if (c.add(typeof n == "number" ? n.toString() : n), n === "__proto__") continue;
				let s = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (s instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (s.issues.length) {
					r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: s.issues.map((e) => Cd(e, i, Yd())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let l = s.value;
				if (l === "__proto__") continue;
				let u = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				u instanceof Promise ? o.push(u.then((e) => {
					e.issues.length && r.issues.push(...yd(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...yd(n, u.issues)), r.value[l] = u.value);
			}
			let l;
			for (let e in a) if (!c.has(e)) {
				if (t.mode === "loose") {
					if (e === "__proto__") continue;
					r.value[e] = a[e];
				} else l ??= [], l.push(e);
			}
			l && l.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: l,
				continue: !0
			});
		} else {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c;
			for (let n of Reflect.ownKeys(a)) {
				if (n === "__proto__" || !Object.prototype.propertyIsEnumerable.call(a, n)) continue;
				let l = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (l instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (typeof n == "string" && ep.test(n) && l.issues.length) {
					let e = t.keyType._zod.run({
						value: Number(n),
						issues: []
					}, i);
					if (e instanceof Promise) throw Error("Async schemas not supported in object keys currently");
					e.issues.length === 0 && (l = e);
				}
				if (l.issues.length) {
					t.mode === "loose" ? r.value[n] = a[n] : s ? (c ??= [], c.push(n)) : r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: l.issues.map((e) => Cd(e, i, Yd())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let u = l.value;
				if (u === "__proto__") continue;
				let d = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				d instanceof Promise ? o.push(d.then((e) => {
					e.issues.length && r.issues.push(...yd(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...yd(n, d.issues)), r.value[u] = d.value);
			}
			c && c.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: c,
				continue: !0
			});
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	};
}), Lm = /*@__PURE__*/ Q("$ZodEnum", (e, t) => {
	wp.init(e, t);
	let n = Mu(t.entries), r = new Set(n);
	e._zod.values = r, Rd(e, "pattern", (e) => {
		let t = Mu(e.def.entries).filter((e) => td.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => nd(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), Rm = /*@__PURE__*/ Q("$ZodLiteral", (e, t) => {
	wp.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, Rd(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? nd(e) : e ? nd(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), zm = /*@__PURE__*/ Q("$ZodTransform", (e, t) => {
	wp.init(e, t), e._zod.optin = "optional", Jd.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new qd(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new Kd();
		return n.value = i, n;
	};
});
function Bm(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var Vm = /*@__PURE__*/ Q("$ZodOptional", (e, t) => {
	wp.init(e, t), Rd(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", Rd(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), Rd(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Ru(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => Bm(e, t)) : Bm(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), Hm = /*@__PURE__*/ Q("$ZodExactOptional", (e, t) => {
	Vm.init(e, t), Rd(e, "values", (e) => e.def.innerType._zod.values), Rd(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), Um = /*@__PURE__*/ Q("$ZodNullable", (e, t) => {
	wp.init(e, t), Rd(e, "optin", (e) => e.def.innerType._zod.optin), Rd(e, "optout", (e) => e.def.innerType._zod.optout), Rd(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Ru(t.source)}|null)$`) : void 0;
	}), Rd(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), Wm = /*@__PURE__*/ Q("$ZodDefault", (e, t) => {
	wp.init(e, t), e._zod.optin = "defaulted", Rd(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Gm(e, t)) : Gm(r, t);
	};
});
function Gm(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var Km = /*@__PURE__*/ Q("$ZodPrefault", (e, t) => {
	wp.init(e, t), e._zod.optin = "defaulted", Rd(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), qm = /*@__PURE__*/ Q("$ZodNonOptional", (e, t) => {
	wp.init(e, t), Rd(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => Jm(t, e)) : Jm(i, e);
	};
});
function Jm(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function Ym(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Cd(e, r, Yd())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var Xm = /*@__PURE__*/ Q("$ZodCatch", (e, t) => {
	wp.init(e, t), Rd(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), Rd(e, "optout", (e) => e.def.innerType._zod.optout), Rd(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => Ym(e, r, t, n)) : Ym(e, r, t, n);
	};
}), Zm = /*@__PURE__*/ Q("$ZodPipe", (e, t) => {
	wp.init(e, t), Rd(e, "values", (e) => e.def.in._zod.values), Rd(e, "optin", (e) => e.def.in._zod.optin), Rd(e, "optout", (e) => e.def.out._zod.optout), Rd(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => Qm(e, t.in, n)) : Qm(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Qm(e, t.out, n)) : Qm(r, t.out, n);
	};
});
function Qm(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var $m = /*@__PURE__*/ Q("$ZodReadonly", (e, t) => {
	wp.init(e, t), Rd(e, "propValues", (e) => e.def.innerType._zod.propValues), Rd(e, "values", (e) => e.def.innerType._zod.values), Rd(e, "optin", (e) => e.def.innerType?._zod?.optin), Rd(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(eh) : eh(r);
	};
});
function eh(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var th = /*@__PURE__*/ Q("$ZodCustom", (e, t) => {
	ip.init(e, t), wp.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => nh(t, n, r, e));
		nh(i, n, r, e);
	};
});
function nh(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Od(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var rh = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, ih = "~memo", ah = [];
function oh(e) {
	return typeof e == "object" && !!e;
}
function sh(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var ch = /*@__PURE__*/ new WeakMap(), lh = 0, uh = 1, dh = 2;
function fh(e, t, n) {
	let r = ch.get(e);
	if (r !== void 0) return r ? dh : lh;
	if (t.has(e)) return dh;
	t.add(e);
	let i = lh, a = (e) => {
		if (i !== dh && e?._zod) {
			let r = fh(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = lh;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? uh : o.value?._zod ? fh(o.value, t, n) : lh;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = Vu(c);
			s(e ? o(e, !0) : uh), a(c.catchall);
			break;
		}
		case "array":
			a(c.element);
			break;
		case "tuple":
			for (let e of c.items) a(e);
			a(c.rest);
			break;
		case "record":
		case "map":
			a(c.keyType), a(c.valueType);
			break;
		case "set":
			a(c.valueType);
			break;
		case "union":
			for (let e of c.options) a(e);
			break;
		case "intersection":
			a(c.left), a(c.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			a(c.innerType);
			break;
		case "pipe":
			a(c.in), a(c.out);
			break;
		case "function":
			a(c.input), a(c.output);
			break;
		case "lazy": {
			let r = c._cachedInner ?? (n ? e._zod.innerType : void 0);
			s(r ? fh(r, t, !1) : uh);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (let e in c) {
			let t = Object.getOwnPropertyDescriptor(c, e);
			if (!t || t.get) continue;
			let n = t.value;
			if (n && typeof n == "object") {
				if (n._zod) a(n);
				else if (Array.isArray(n)) for (let e of n) a(e);
			}
		}
	}
	return t.delete(e), ph(e, i);
}
function ph(e, t) {
	return t !== uh && ch.set(e, t === dh), t;
}
function mh(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var hh, gh = [], _h = {
	alloc(e, t, n) {
		let r = hh;
		if (!r) return n;
		hh = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), gh.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && yh(n, e.value)) throw new rh();
				return t(e, n);
			};
			e._zod.parse = n, e._zod.run === t && (e._zod.run = n);
		});
	},
	attach(e) {
		var t;
		let n, r = !1, i, a;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, o = (s, c) => {
				if (n === void 0) {
					let i = fh(e, /* @__PURE__ */ new Set(), !1);
					if (i === lh) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === dh || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!oh(l)) return t(s, c);
				let u = c[ih];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[ih] = u);
				let d;
				i === c ? d = a : (d = mh(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...sh(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				hh = d;
				let p = gh.length, m = t(s, c);
				hh = void 0;
				let h = gh.length > p ? gh.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? sh(e.issues) : ah), e)) : (h && (h.issues = m.issues.length ? sh(m.issues) : ah), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function vh() {
	return _h;
}
function yh(e, t) {
	let n = e[ih]?.backEdges;
	return n !== void 0 && oh(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var bh = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function t(t) {
		return e[t] ?? null;
	}
	let n = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, r = { nan: "NaN" };
	function i(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : r[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(Dd(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${id(e.values[0])}` : `Invalid option: expected one of ${Nu(e.values, "|")}`;
			case "too_big": {
				let n = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = t(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${n}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${n}${e.maximum.toString()}`;
			}
			case "too_small": {
				let n = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = t(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
			}
			case "invalid_format": {
				let t = e;
				return t.format === "starts_with" ? `Invalid string: must start with "${t.prefix}"` : t.format === "ends_with" ? `Invalid string: must end with "${t.suffix}"` : t.format === "includes" ? `Invalid string: must include "${t.includes}"` : t.format === "regex" ? `Invalid string: must match pattern ${t.pattern}` : `Invalid ${n[t.format] ?? e.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${Nu(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function xh() {
	return { localeError: bh() };
}
// node_modules/zod/v4/core/registries.js
var Sh, Ch = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
	}
	add(e, ...t) {
		let n = t[0];
		return this._map.set(e, n), n && typeof n == "object" && "id" in n && this._idmap.set(n.id, e), this;
	}
	clear() {
		return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
	}
	remove(e) {
		let t = this._map.get(e);
		return t && typeof t == "object" && "id" in t && this._idmap.delete(t.id), this._map.delete(e), this;
	}
	get(e) {
		let t = e._zod.parent;
		if (t) {
			let n = { ...this.get(t) ?? {} };
			delete n.id;
			let r = {
				...n,
				...this._map.get(e)
			};
			return Object.keys(r).length ? r : void 0;
		}
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
};
function wh() {
	return new Ch();
}
(Sh = globalThis).__zod_globalRegistry ?? (Sh.__zod_globalRegistry = wh());
var Th = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Eh(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Dh(e, t) {
	return new e(Eh({
		type: "string",
		...Z(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Oh(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function kh(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ah(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function jh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Mh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Nh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ph(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Fh(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ih(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Lh(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Rh(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function zh(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Bh(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Vh(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Hh(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Uh(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Wh(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Gh(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Kh(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qh(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Jh(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yh(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xh(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Zh(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qh(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $h(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function eg(e, t) {
	return new e(Eh({
		type: "number",
		checks: [],
		...Z(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function tg(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ng(e, t) {
	return new e({
		type: "boolean",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function rg(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function ig(e, t) {
	return new e({
		type: "never",
		...Z(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ag(e, t) {
	return new sp({
		check: "less_than",
		...Z(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function og(e, t) {
	return new sp({
		check: "less_than",
		...Z(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function sg(e, t) {
	return new cp({
		check: "greater_than",
		...Z(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function cg(e, t) {
	return new cp({
		check: "greater_than",
		...Z(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function lg(e, t) {
	return new lp({
		check: "multiple_of",
		...Z(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function ug(e, t) {
	return new dp({
		check: "max_length",
		...Z(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function dg(e, t) {
	return new fp({
		check: "min_length",
		...Z(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function fg(e, t) {
	return new pp({
		check: "length_equals",
		...Z(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function pg(e, t) {
	return new hp({
		check: "string_format",
		format: "regex",
		...Z(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function mg(e) {
	return new gp({
		check: "string_format",
		format: "lowercase",
		...Z(e)
	});
}
// @__NO_SIDE_EFFECTS__
function hg(e) {
	return new _p({
		check: "string_format",
		format: "uppercase",
		...Z(e)
	});
}
// @__NO_SIDE_EFFECTS__
function gg(e, t) {
	return new vp({
		check: "string_format",
		format: "includes",
		...Z(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function _g(e, t) {
	return new yp({
		check: "string_format",
		format: "starts_with",
		...Z(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function vg(e, t) {
	return new bp({
		check: "string_format",
		format: "ends_with",
		...Z(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function yg(e) {
	return new xp({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function bg(e) {
	return /* @__PURE__ */ yg((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function xg() {
	return /* @__PURE__ */ yg((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Sg() {
	return /* @__PURE__ */ yg((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function Cg() {
	return /* @__PURE__ */ yg((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function wg() {
	return /* @__PURE__ */ yg((e) => Yu(e));
}
// @__NO_SIDE_EFFECTS__
function Tg(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...Z(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Eg(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...Z(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Dg(e, t) {
	let n = /* @__PURE__ */ Og((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(Od(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Od(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Og(e, t) {
	let n = new ip({
		check: "custom",
		...Z(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function kg(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && Bu(e, t, n[t]);
	return e;
}
function Ag(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Th,
		target: t,
		unrepresentable: e?.unrepresentable ?? "throw",
		override: e?.override ?? (() => {}),
		io: e?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: e?.cycles ?? "ref",
		reused: e?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: e?.external ?? void 0
	};
}
function jg(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function Mg(e, t, n = {
	path: [],
	schemaPath: []
}) {
	var r;
	let i = e._zod.def, a = t.seen.get(e);
	if (a) return a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema;
	let o = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: n.path
	};
	t.seen.set(e, o), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
	let s = e._zod.toJSONSchema?.();
	if (s) o.schema = s;
	else {
		let r = {
			...n,
			schemaPath: [...n.schemaPath, e],
			path: n.path
		};
		if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
		else {
			let n = o.schema, a = t.processors[i.type];
			if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
			a(e, t, n, r);
		}
		let a = e._zod.parent;
		a && (o.ref ||= a, Mg(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && kg(o.schema, c), t.io === "input" && Hg(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Ng(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Pg(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	if (e.external && e.sharedDefsExtractedFor === e.external) return;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.seen.entries()) {
		let n = e.metadataRegistry.get(t[0])?.id;
		if (n) {
			let e = r.get(n);
			if (e && e !== t[0]) throw Error(`Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			r.set(n, t[0]);
		}
	}
	let i = (t) => {
		let r = e.target === "draft-2020-12" ? "$defs" : "definitions";
		if (e.external) {
			let n = e.external.registry.get(t[0])?.id, i = e.external.uri ?? ((e) => e);
			if (n) return { ref: i(n) };
			let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
			return t[1].defId = a, {
				defId: a,
				ref: `${i("__shared")}#/${r}/${Ng(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Ng(a)
		};
	}, a = (e) => {
		if (e[1].schema.$ref) return;
		let t = e[1], { ref: n, defId: r } = i(e);
		t.def = { ...t.schema }, r && (t.defId = r);
		let a = t.schema;
		for (let e in a) delete a[e];
		a.$ref = n;
	};
	if (e.cycles === "throw") for (let t of e.seen.entries()) {
		let e = t[1];
		if (e.cycle) throw Error(`Cycle detected: #/${e.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (let n of e.seen.entries()) {
		let r = n[1];
		if (t === n[0]) a(n);
		else {
			if (e.external) {
				let r = e.external.registry.get(n[0])?.id;
				if (t !== n[0] && r) {
					a(n);
					continue;
				}
			}
			(e.metadataRegistry.get(n[0])?.id || r.cycle || r.count > 1 && e.reused === "ref") && a(n);
		}
	}
	e.external && (e.sharedDefsExtractedFor = e.external);
}
function Fg(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Fg(e);
		let t = Object.keys(e);
		if (t.length !== 1 || t[0] !== "type") return;
		let r = e.type;
		for (let e of Array.isArray(r) ? r : [r]) {
			if (typeof e != "string") return;
			n.includes(e) || n.push(e);
		}
	}
	delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
var Ig = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), Lg = ["oneOf", "anyOf"];
function Rg(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function zg(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!Ig.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? Rg(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			Bu(n, r, e.length === 1 ? e[0] : zg(e) ?? { allOf: e });
		}
		for (let t of e.required ?? []) r.add(t);
	}
	let i = {
		type: "object",
		properties: n
	};
	if (r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)) i.additionalProperties = !1;
	else {
		let e = [];
		for (let n of t) {
			let t = Rg(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function Bg(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of Ig) if (t in e) return;
	let n = t.filter((e) => Lg.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = zg(t);
	else {
		let e = n[0], i = Lg.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => zg([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, kg(e, r));
}
function Vg(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : kg(i, s), kg(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
			if (s.$ref && n.def) for (let e in i) e !== "$ref" && e !== "allOf" && e in n.def && JSON.stringify(i[e]) === JSON.stringify(n.def[e]) && delete i[e];
		}
		let s = t._zod.parent;
		if (s && s !== o) {
			r(s);
			let t = e.seen.get(s);
			if (t?.schema.$ref && (i.$ref = t.schema.$ref, t.def)) for (let e in i) e !== "$ref" && e !== "allOf" && e in t.def && JSON.stringify(i[e]) === JSON.stringify(t.def[e]) && delete i[e];
		}
		e.override({
			zodSchema: t,
			jsonSchema: i,
			path: n.path ?? []
		});
	};
	if (!e.external || e.sharedEmitDoneFor !== e.external) {
		for (let t of [...e.seen.entries()].reverse()) r(t[0]);
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Fg(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) Bg(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	kg(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, Bu(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: Wg(t, "input", e.processors),
					output: Wg(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function Hg(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return Hg(r.element, n);
	if (r.type === "set") return Hg(r.valueType, n);
	if (r.type === "lazy") return Hg(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return Hg(r.innerType, n);
	if (r.type === "intersection") return Hg(r.left, n) || Hg(r.right, n);
	if (r.type === "record" || r.type === "map") return Hg(r.keyType, n) || Hg(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : Hg(r.in, n) || Hg(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (Hg(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (Hg(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (Hg(e, n)) return !0;
		return !!(r.rest && Hg(r.rest, n));
	}
	return !1;
}
var Ug = (e, t = {}) => (n) => {
	let r = Ag({
		...n,
		processors: t
	});
	return Mg(e, r), Pg(r, e), Vg(r, e);
}, Wg = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Ag({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return Mg(e, o), Pg(o, e), Vg(o, e);
}, Gg = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, Kg = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, qg = (e, t) => {
	Gg(e, "minimum", t), Kg(e, "maximum", t);
}, Jg = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, Yg = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, Xg = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, Zg = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, Qg = (e, t) => Gg(e, "minimum", t.minimum), $g = (e, t) => Kg(e, "maximum", t.maximum), e_ = (e) => (t, n) => {
	Zg(t, n.format);
	let [r, i] = e[n.format];
	Gg(t, "minimum", r), Kg(t, "maximum", i);
}, t_ = {
	greater_than: (e, t) => Gg(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => Kg(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => Jg(e, t.value),
	number_format: e_(od),
	bigint_format: e_(sd),
	min_length: Qg,
	max_length: $g,
	length_equals: (e, t) => qg(e, t.length),
	min_size: Qg,
	max_size: $g,
	size_equals: (e, t) => qg(e, t.size),
	string_format: (e, t) => {
		Zg(e, t.format), t.pattern && Yg(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => Xg(e, t.mime)
};
function n_(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) t_[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && Gg(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && Gg(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && Kg(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && Kg(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && Jg(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && Xg(t, i.mime);
	for (let e of i.patterns ?? []) Yg(t, e);
	return t;
}
var r_ = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, i_ = /* @__PURE__ */ new Map([[om, Hf], [cm, Uf]]), a_ = (e) => i_.get(e) ?? e, o_ = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = n_(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = r_[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(a_);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, s_ = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = n_(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -Infinity), f = typeof c == "number" && c <= (o ?? Infinity), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : jg(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, c_ = (e, t, n, r) => {
	n.type = "boolean";
}, l_ = (e, t, n, r) => {
	n.not = {};
}, u_ = (e, t, n, r) => {
	let i = e._zod.def, a = Mu(i.entries);
	a.length === 0 ? n.not = {} : (a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), n.enum = a);
}, d_ = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (jg(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (jg(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, f_ = (e, t, n, r) => {
	jg(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, p_ = (e, t, n, r) => {
	jg(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, m_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = n_(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = Mg(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function h_(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? h_(t.out) : t.type === "catch" ? h_(t.innerType) : e._zod.optin;
}
var g_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && jg(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) Bu(i.properties, e, Mg(o[e], t, {
		...r,
		path: [
			...r.path,
			"properties",
			e
		]
	}));
	let s = [];
	for (let e of Object.keys(o)) {
		let n = a.shape[e];
		(t.io === "input" ? h_(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = Mg(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, __ = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => Mg(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, v_ = (e, t, n, r) => {
	let i = e._zod.def, a = Mg(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = Mg(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
};
function y_(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = y_(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => y_(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? ep : $f).source)), p;
}
var b_ = /* @__PURE__ */ new WeakMap();
function x_(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of b_.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = y_(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var S_ = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = n_(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = Mg(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) Bu(i.patternProperties, a_(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = Mg(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = b_.get(t);
			n || (n = [], b_.set(t, n), t.deferred.push(() => x_(t))), n.push(e);
		}
		i.additionalProperties = Mg(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && h_(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, C_ = (e, t, n, r) => {
	let i = e._zod.def, a = Mg(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, w_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, T_ = Symbol();
function E_(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (jg(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), T_) : JSON.parse(o);
}
var D_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = E_(i.defaultValue, e, t, n, r);
	o !== T_ && (n.default = o);
}, O_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = E_(i.defaultValue, e, t, n, r);
	o !== T_ && (n._prefault = o);
}, k_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		jg(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, A_ = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	Mg(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, j_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, M_ = (e, t, n, r) => {
	let i = e._zod.def;
	Mg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, N_ = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function P_(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
var F_ = /*@__PURE__*/ Q("ZodError", (e, t) => {
	tf.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	N_.has(n) || (N_.add(n), P_(n, "format", (e) => (t) => af(e, t)), P_(n, "flatten", (e) => (t) => rf(e, t)), P_(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, Pu, 2);
	}), P_(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, Pu, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), I_ = /* @__PURE__ */ sf(F_), L_ = /* @__PURE__ */ cf(F_), R_ = /* @__PURE__ */ lf(F_), z_ = /* @__PURE__ */ df(F_), B_ = /* @__PURE__ */ _f(F_), V_ = /* @__PURE__ */ vf(F_), H_ = /* @__PURE__ */ yf(F_), U_ = /* @__PURE__ */ bf(F_), W_ = /* @__PURE__ */ xf(F_), G_ = /* @__PURE__ */ Sf(F_), K_ = /* @__PURE__ */ Cf(F_), q_ = /* @__PURE__ */ wf(F_);
// node_modules/zod/v4/classic/schemas.js
function J_() {
	Jd.localeError || Yd(xh());
}
function Y_() {
	Jd.memoizer || Yd({ memoizer: vh() });
}
var X_ = /*@__PURE__*/ Q("ZodType", (e, t) => (J_(), wp.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(qu(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return rd(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(_y(e, t));
	},
	superRefine(e, t) {
		return this.check(vy(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ yg(e));
	},
	optional() {
		return $v(this);
	},
	exactOptional() {
		return ty(this);
	},
	nullable() {
		return ry(this);
	},
	nullish() {
		return $v(ry(this));
	},
	nonoptional(e) {
		return ly(this, e);
	},
	array() {
		return Pv(this);
	},
	or(e) {
		return zv([this, e]);
	},
	and(e) {
		return Uv(this, e);
	},
	transform(e) {
		return py(this, Zv(e));
	},
	default(e) {
		return ay(this, e);
	},
	prefault(e) {
		return sy(this, e);
	},
	catch(e) {
		return dy(this, e);
	},
	pipe(e) {
		return py(this, e);
	},
	readonly() {
		return hy(this);
	},
	describe(e) {
		let t = this.clone();
		return Th.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Th.get(this);
		let t = this.clone();
		return Th.add(t, e[0]), t;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	},
	get "~standard"() {
		return jd(this, "~standard", {
			...Dp(this),
			jsonSchema: {
				input: Wg(this, "input"),
				output: Wg(this, "output")
			}
		});
	},
	set "~standard"(e) {
		Ad(this, "~standard", e);
	},
	parse: function e(t, n) {
		return I_(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await L_(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return R_(this, e, t);
	},
	async safeParseAsync(e, t) {
		return z_(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		Ad(this, "spa", e);
	},
	validate(e, t) {
		return mf(this, e, t);
	},
	validateAsync(e, t) {
		return gf(this, e, t);
	},
	encode: function e(t, n) {
		return B_(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return V_(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await H_(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await U_(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return W_(this, e, t);
	},
	safeDecode(e, t) {
		return G_(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return K_(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return q_(this, e, t);
	},
	toJSONSchema(e) {
		return Ug(this, {})(e);
	},
	get description() {
		return Th.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), Z_ = /*@__PURE__*/ Q("_ZodString", (e, t) => {
	Op.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => o_(e, t, n, r);
}, /*@__PURE__*/ Md({
	format: (e) => n_(e).format ?? null,
	minLength: (e) => n_(e).minimum ?? null,
	maxLength: (e) => n_(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ pg(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ gg(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ _g(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ vg(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ dg(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ ug(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ fg(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ dg(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ mg(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ hg(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ xg());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ bg(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ Sg());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ Cg());
	},
	slugify() {
		return this.check(/* @__PURE__ */ wg());
	}
})), Q_ = /*@__PURE__*/ Q("ZodString", (e, t) => {
	Op.init(e, t), Z_.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Oh(iv, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Ph(sv, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ Yh(Sv, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ Fh(cv, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ kh(av, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Ah(ov, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ jh(ov, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Mh(ov, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Nh(ov, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ Ih(lv, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ Lh(uv, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ Rh(dv, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ zh(fv, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ Kh(yv, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ qh(bv, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ Bh(pv, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ Vh(mv, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ Hh(hv, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ Uh(gv, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ Wh(_v, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ Gh(vv, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ Jh(xv, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ Xh(ev, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ Zh(tv, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ Qh(nv, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ $h(rv, e));
	}
});
function $(e) {
	return /* @__PURE__ */ Dh(Q_, e);
}
var $_ = /*@__PURE__*/ Q("ZodStringFormat", (e, t) => {
	kp.init(e, t), Z_.init(e, t);
}), ev = /*@__PURE__*/ Q("ZodISODateTime", (e, t) => {
	Jp.init(e, t), $_.init(e, t);
}), tv = /*@__PURE__*/ Q("ZodISODate", (e, t) => {
	Yp.init(e, t), $_.init(e, t);
}), nv = /*@__PURE__*/ Q("ZodISOTime", (e, t) => {
	Xp.init(e, t), $_.init(e, t);
}), rv = /*@__PURE__*/ Q("ZodISODuration", (e, t) => {
	Zp.init(e, t), $_.init(e, t);
}), iv = /*@__PURE__*/ Q("ZodEmail", (e, t) => {
	Mp.init(e, t), $_.init(e, t);
}), av = /*@__PURE__*/ Q("ZodGUID", (e, t) => {
	Ap.init(e, t), $_.init(e, t);
}), ov = /*@__PURE__*/ Q("ZodUUID", (e, t) => {
	jp.init(e, t), $_.init(e, t);
}), sv = /*@__PURE__*/ Q("ZodURL", (e, t) => {
	Bp.init(e, t), $_.init(e, t);
}), cv = /*@__PURE__*/ Q("ZodEmoji", (e, t) => {
	Vp.init(e, t), $_.init(e, t);
}), lv = /*@__PURE__*/ Q("ZodNanoID", (e, t) => {
	Hp.init(e, t), $_.init(e, t);
}), uv = /*@__PURE__*/ Q("ZodCUID", (e, t) => {
	Up.init(e, t), $_.init(e, t);
}), dv = /*@__PURE__*/ Q("ZodCUID2", (e, t) => {
	Wp.init(e, t), $_.init(e, t);
}), fv = /*@__PURE__*/ Q("ZodULID", (e, t) => {
	Gp.init(e, t), $_.init(e, t);
}), pv = /*@__PURE__*/ Q("ZodXID", (e, t) => {
	Kp.init(e, t), $_.init(e, t);
}), mv = /*@__PURE__*/ Q("ZodKSUID", (e, t) => {
	qp.init(e, t), $_.init(e, t);
}), hv = /*@__PURE__*/ Q("ZodIPv4", (e, t) => {
	Qp.init(e, t), $_.init(e, t);
}), gv = /*@__PURE__*/ Q("ZodIPv6", (e, t) => {
	tm.init(e, t), $_.init(e, t);
}), _v = /*@__PURE__*/ Q("ZodCIDRv4", (e, t) => {
	nm.init(e, t), $_.init(e, t);
}), vv = /*@__PURE__*/ Q("ZodCIDRv6", (e, t) => {
	im.init(e, t), $_.init(e, t);
}), yv = /*@__PURE__*/ Q("ZodBase64", (e, t) => {
	sm.init(e, t), $_.init(e, t);
}), bv = /*@__PURE__*/ Q("ZodBase64URL", (e, t) => {
	um.init(e, t), $_.init(e, t);
}), xv = /*@__PURE__*/ Q("ZodE164", (e, t) => {
	dm.init(e, t), $_.init(e, t);
}), Sv = /*@__PURE__*/ Q("ZodJWT", (e, t) => {
	pm.init(e, t), $_.init(e, t);
}), Cv = /*@__PURE__*/ Q("ZodNumber", (e, t) => {
	mm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => s_(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Md({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = n_(e);
		return Math.max(t ?? -Infinity, n ?? -Infinity);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = n_(e);
		return Math.min(t ?? Infinity, n ?? Infinity);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = n_(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => n_(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ sg(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ cg(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ cg(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ ag(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ og(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ og(e, t));
	},
	int(e) {
		return this.check(Ev(e));
	},
	safe(e) {
		return this.check(Ev(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ sg(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ cg(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ ag(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ og(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ lg(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ lg(e, t));
	},
	finite() {
		return this;
	}
}));
function wv(e) {
	return /* @__PURE__ */ eg(Cv, e);
}
var Tv = /*@__PURE__*/ Q("ZodNumberFormat", (e, t) => {
	hm.init(e, t), Cv.init(e, t);
});
function Ev(e) {
	return /* @__PURE__ */ tg(Tv, e);
}
var Dv = /*@__PURE__*/ Q("ZodBoolean", (e, t) => {
	gm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => c_(e, t, n, r);
});
function Ov(e) {
	return /* @__PURE__ */ ng(Dv, e);
}
var kv = /*@__PURE__*/ Q("ZodUnknown", (e, t) => {
	_m.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Av() {
	return /* @__PURE__ */ rg(kv);
}
var jv = /*@__PURE__*/ Q("ZodNever", (e, t) => {
	vm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => l_(e, t, n, r);
});
function Mv(e) {
	return /* @__PURE__ */ ig(jv, e);
}
var Nv = /*@__PURE__*/ Q("ZodArray", (e, t) => {
	Y_(), Sm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => m_(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ dg(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ dg(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ ug(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ fg(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function Pv(e, t) {
	return /* @__PURE__ */ Tg(Nv, e, t);
}
var Fv = /*@__PURE__*/ Q("ZodObject", (e, t) => {
	Y_(), Om.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => g_(e, t, n, r), zd(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return qv(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(qu(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(qu(this._zod.def, { catchall: Av() }));
	},
	loose() {
		return this.clone(qu(this._zod.def, { catchall: Av() }));
	},
	strict() {
		return this.clone(qu(this._zod.def, { catchall: Mv() }));
	},
	strip() {
		return this.clone(qu(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return dd(this, e);
	},
	safeExtend(e) {
		return pd(this, e);
	},
	merge(e) {
		return md(this, e);
	},
	pick(e) {
		return cd(this, e);
	},
	omit(e) {
		return ud(this, e);
	},
	partial(...e) {
		return hd(Qv, this, e[0]);
	},
	exactPartial(...e) {
		return hd(ey, this, e[0], "exactPartial");
	},
	required(...e) {
		return gd(cy, this, e[0]);
	}
});
function Iv(e, t) {
	return new Fv({
		type: "object",
		shape: e ?? {},
		...Z(t)
	});
}
function Lv(e, t) {
	return new Fv({
		type: "object",
		shape: e,
		catchall: Av(),
		...Z(t)
	});
}
var Rv = /*@__PURE__*/ Q("ZodUnion", (e, t) => {
	Am.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => __(e, t, n, r), e.options = t.options;
});
function zv(e, t) {
	return new Rv({
		type: "union",
		options: e,
		...Z(t)
	});
}
var Bv = /*@__PURE__*/ Q("ZodDiscriminatedUnion", (e, t) => {
	Rv.init(e, t), Mm.init(e, t);
});
function Vv(e, t, n) {
	return new Bv({
		type: "union",
		options: t,
		discriminator: e,
		...Z(n)
	});
}
var Hv = /*@__PURE__*/ Q("ZodIntersection", (e, t) => {
	Nm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => v_(e, t, n, r);
});
function Uv(e, t) {
	return new Hv({
		type: "intersection",
		left: e,
		right: t
	});
}
var Wv = /*@__PURE__*/ Q("ZodRecord", (e, t) => {
	Y_(), Im.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => S_(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function Gv(e, t, n) {
	return !t || !t._zod ? new Wv({
		type: "record",
		keyType: $(),
		valueType: e,
		...Z(t)
	}) : new Wv({
		type: "record",
		keyType: e,
		valueType: t,
		...Z(n)
	});
}
var Kv = /*@__PURE__*/ Q("ZodEnum", (e, t) => {
	Lm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => u_(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new Kv({
			...t,
			checks: [],
			...Z(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new Kv({
			...t,
			checks: [],
			...Z(r),
			entries: i
		});
	};
});
function qv(e, t) {
	return new Kv({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...Z(t)
	});
}
var Jv = /*@__PURE__*/ Q("ZodLiteral", (e, t) => {
	Rm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => d_(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function Yv(e, t) {
	return new Jv({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...Z(t)
	});
}
var Xv = /*@__PURE__*/ Q("ZodTransform", (e, t) => {
	Y_(), zm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => p_(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new qd(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Od(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Od(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function Zv(e) {
	return new Xv({
		type: "transform",
		transform: e
	});
}
var Qv = /*@__PURE__*/ Q("ZodOptional", (e, t) => {
	Vm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => M_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function $v(e) {
	return new Qv({
		type: "optional",
		innerType: e
	});
}
var ey = /*@__PURE__*/ Q("ZodExactOptional", (e, t) => {
	Hm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => M_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ty(e) {
	return new ey({
		type: "optional",
		innerType: e
	});
}
var ny = /*@__PURE__*/ Q("ZodNullable", (e, t) => {
	Um.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => C_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ry(e) {
	return new ny({
		type: "nullable",
		innerType: e
	});
}
var iy = /*@__PURE__*/ Q("ZodDefault", (e, t) => {
	Wm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => D_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function ay(e, t) {
	return new iy({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ed(t);
		}
	});
}
var oy = /*@__PURE__*/ Q("ZodPrefault", (e, t) => {
	Km.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => O_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function sy(e, t) {
	return new oy({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ed(t);
		}
	});
}
var cy = /*@__PURE__*/ Q("ZodNonOptional", (e, t) => {
	qm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => w_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ly(e, t) {
	return new cy({
		type: "nonoptional",
		innerType: e,
		...Z(t)
	});
}
var uy = /*@__PURE__*/ Q("ZodCatch", (e, t) => {
	Xm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => k_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function dy(e, t) {
	return new uy({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : Vd(t)
	});
}
var fy = /*@__PURE__*/ Q("ZodPipe", (e, t) => {
	Zm.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => A_(e, t, n, r), e.in = t.in, e.out = t.out;
});
function py(e, t) {
	return new fy({
		type: "pipe",
		in: e,
		out: t
	});
}
var my = /*@__PURE__*/ Q("ZodReadonly", (e, t) => {
	$m.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => j_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function hy(e) {
	return new my({
		type: "readonly",
		innerType: e
	});
}
var gy = /*@__PURE__*/ Q("ZodCustom", (e, t) => {
	th.init(e, t), X_.init(e, t), e._zod.processJSONSchema = (t, n, r) => f_(e, t, n, r);
});
function _y(e, t = {}) {
	return /* @__PURE__ */ Eg(gy, e, t);
}
function vy(e, t) {
	return /* @__PURE__ */ Dg(e, t);
}
// src/schemas/common.ts
var yy = {
	workspace: 14,
	save: 14
}, by = $().regex(/^[a-z0-9][a-z0-9-]*$/, "必须是小写字母、数字与短横线").max(64);
$().regex(/^\d+\.\d+\.\d+$/, "必须是 x.y.z 形式的版本号");
var xy = wv().int().nonnegative(), Sy = Lv({}), Cy = Iv({
	ownerKey: $().min(1),
	ownerLabel: $(),
	ruleId: by,
	currentSaveId: $().nullable(),
	campaignId: $().optional(),
	data: Sy,
	savedHash: $(),
	schemaVersion: wv().int(),
	updatedAt: xy
}), wy = Iv({
	partyNames: Pv($()).default([]),
	partyCount: wv().int().nonnegative().default(0),
	location: $().optional(),
	round: wv().int().optional()
}), Ty = qv([
	"读档前",
	"新存档前",
	"切换规则前",
	"恢复备份前",
	"改动模组前",
	"迁移前"
]), Ey = Iv({
	id: $().min(1),
	ownerKey: $().min(1),
	ownerLabel: $(),
	ruleId: by,
	name: $().min(1).max(80),
	note: $().max(400).default(""),
	kind: qv(["manual", "auto"]),
	autoReason: Ty.optional(),
	branchedFrom: $().optional(),
	campaignId: $().optional(),
	createdAt: xy,
	updatedAt: xy,
	deletedAt: xy.optional(),
	summary: wy,
	snapshot: Sy,
	hash: $(),
	schemaVersion: wv().int()
}), Dy = Iv({
	groupBy: $().min(1).default("group"),
	collapsed: Pv($()).default([]),
	skipImportPreview: Ov().default(!1),
	skipRemovePrompt: Ov().default(!1),
	skipDependencyPrompt: Ov().default(!1),
	lang: $().min(1).default("cn"),
	overrideLevel: qv([
		"campaign",
		"rule",
		"global"
	]).default("campaign")
}), Oy = Iv({
	reminderDays: wv().int().nonnegative().default(7),
	reminderSaves: wv().int().nonnegative().default(10),
	skipAutoSaveOnLoad: Ov().default(!1),
	undoLimit: wv().int().min(1).max(500).default(50),
	library: Dy.default(() => Dy.parse({}))
}), ky = Iv({
	lastExportAt: xy.nullable().default(null),
	savesSinceExport: wv().int().nonnegative().default(0),
	persistRequested: Ov().default(!1),
	persistGranted: Ov().default(!1)
}), Ay = 864e5;
function jy(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.ceil(e / 1024)} KB` : `${(e / 1024 / 1024).toFixed(1)} MB`;
}
function My(e, t, n, r) {
	let i = r === void 0 ? "" : ` · 约 ${jy(r)}`;
	if (e.lastExportAt === null) return {
		kind: "never",
		daysSince: null,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: `还没有导出过备份${i}`
	};
	let a = Math.max(0, Math.floor((n - e.lastExportAt) / Ay)), o = t.reminderDays > 0 && a >= t.reminderDays || t.reminderSaves > 0 && e.savesSinceExport >= t.reminderSaves, s = a === 0 ? "今天" : `${a} 天前`, c = (o ? `建议导出备份 · 上次完整备份：${s}，之后保存 ${e.savesSinceExport} 次` : `上次完整备份：${s} · 之后保存 ${e.savesSinceExport} 次`) + i;
	return {
		kind: o ? "due" : "ok",
		daysSince: a,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: c
	};
}
async function Ny(e) {
	return ky.parse(await e.getMeta("backup") ?? {});
}
async function Py(e) {
	return Oy.parse(await e.getMeta("settings") ?? {});
}
async function Fy(e, t) {
	let n = await Ny(e);
	await e.setMeta("backup", {
		...n,
		lastExportAt: t,
		savesSinceExport: 0
	});
}
async function Iy(e, t = globalThis.navigator?.storage) {
	let n = await Ny(e);
	if (n.persistRequested) return n;
	let r = t?.persist ? await t.persist() : !1, i = {
		...n,
		persistRequested: !0,
		persistGranted: r
	};
	return await e.setMeta("backup", i), i;
}
// src/library/prefetch.ts
var Ly = (e) => e instanceof Error ? e.message : String(e), Ry = class {
	deps;
	running = null;
	constructor(e) {
		this.deps = e;
	}
	run() {
		return this.running ??= this.once().finally(() => {
			this.running = null;
		}), this.running;
	}
	async once() {
		let e = {
			skipped: null,
			fetched: [],
			cached: [],
			errors: []
		};
		for (let t of this.deps.codeSets) {
			let n = `书目（${t}）`;
			try {
				if (await this.deps.directory.peek(t)) {
					e.cached.push(n);
					continue;
				}
				let r = await this.deps.directory.get(t);
				r.errors.books || r.errors.adventures ? e.errors.push(r.errors.books ?? r.errors.adventures) : e.fetched.push(n);
			} catch (t) {
				e.errors.push(`${n}：${Ly(t)}`);
			}
		}
		for (let t of n.filter((e) => e.kind === "official")) {
			let n = `文件清单（${t.id}）`;
			try {
				if (await this.deps.files.cachedFileList(t)) {
					e.cached.push(n);
					continue;
				}
				await this.deps.files.fileList(t), e.fetched.push(n);
			} catch (t) {
				e.errors.push(`${n}：${Ly(t)}`);
			}
		}
		return e;
	}
};
function zy(e = globalThis) {
	return e.__TRPG_PREFETCH__ === void 0 ? !e.navigator?.webdriver && e.navigator?.onLine !== !1 : e.__TRPG_PREFETCH__;
}
function By(e, { delayMs: t = 3e3, allowed: n = zy() } = {}) {
	if (!n) return () => void 0;
	let r = setTimeout(() => {
		e.run().then((e) => {
			(e.fetched.length || e.errors.length) && console.info("[trpg-assistant] 书目预取", {
				取到: e.fetched,
				已有: e.cached.length,
				失败: e.errors
			});
		}, (e) => console.warn("[trpg-assistant] 书目预取出错", e));
	}, t);
	return () => clearTimeout(r);
}
var Vy = [a("cn-official").codeSet], Hy = class extends Error {
	code;
	details;
	constructor(e, t, n) {
		super(t), this.name = "TrpgError", this.code = e, this.details = n;
	}
};
function Uy(e) {
	return e?.name === "QuotaExceededError";
}
// src/schemas/kernel.ts
var Wy = Iv({
	kind: $().min(1),
	set: $().min(1),
	prop: $().min(1),
	hash: $().min(1),
	label: $().optional(),
	author: $().optional(),
	itemId: $().optional()
}), Gy = Iv({
	rule: $().min(1),
	codeSet: $().min(1),
	scopes: Pv($()).default([]),
	include: Pv($()).default([]),
	exclude: Pv($()).default([]),
	choices: Gv($(), $()).default({})
}), Ky = Iv({
	actor: Gv($(), Av()).default({}),
	items: Gv($(), Gv($(), Av())).default({}),
	effects: Gv($(), Gv($(), Av())).default({}),
	itemAdded: Pv(Gv($(), Av())).default([]),
	itemRemoved: Pv($()).default([]),
	effectAdded: Pv(Gv($(), Av())).default([]),
	effectRemoved: Pv($()).default([])
}), qy = Iv({
	ref: $().min(1),
	advancement: $().min(1).optional(),
	level: wv().int().optional(),
	part: $().min(1).optional(),
	effect: $().min(1).optional(),
	change: wv().int().nonnegative().optional(),
	label: $().optional()
}), Jy = Iv({
	id: $().min(1),
	name: $(),
	seed: $().default(""),
	refs: Pv(Wy).default([]),
	choices: Gv($(), Av()).default({}),
	state: Ky.default({
		actor: {},
		items: {},
		effects: {},
		itemAdded: [],
		itemRemoved: [],
		effectAdded: [],
		effectRemoved: []
	}),
	adjustments: Gv($(), Av()).default({}),
	off: Pv(qy).default([]),
	dice: Pv(wv().int()).default([]),
	doc: Gv($(), Av()).optional(),
	legacy: Ov().default(!1),
	legacyState: Gv($(), Av()).optional()
}), Yy = Iv({
	official: $().default(""),
	kernelFiles: $().optional(),
	brews: Gv($(), $()).default({})
});
Iv({
	action: qv([
		"create",
		"update",
		"delete"
	]),
	type: $().min(1),
	pack: $().nullable().default(null),
	parentUuid: $().nullable().default(null),
	data: Av()
});
var Xy = Iv({
	at: wv().int().nonnegative(),
	revision: wv().int().nonnegative(),
	actorIds: Pv($()),
	before: Gv($(), Av()),
	combatBefore: Gv($(), Av()).optional()
}), Zy = Iv({
	target: Wy,
	house: Wy,
	digest: $()
}), Qy = Iv({
	id: $().min(1),
	actorId: $().min(1),
	name: $().optional(),
	initiative: wv().nullable().default(null),
	defeated: Ov().default(!1),
	hidden: Ov().default(!1)
}), $y = Iv({
	id: $().nullable().default(null),
	name: $().default(""),
	round: wv().int().nonnegative().default(0),
	turn: wv().int().nullable().default(null),
	active: Ov().default(!1),
	combatants: Pv(Qy).default([])
}), eb = Iv({
	rule: $().min(1),
	kernelVersion: wv().int().nonnegative(),
	library: Gy,
	dataVersion: Yy.default({
		official: "",
		brews: {}
	}),
	overrides: Pv(Zy).default([]),
	actors: Pv(Jy).default([]),
	bases: Gv($(), Gv($(), Av())).default({}),
	combat: $y.default({
		id: null,
		name: "",
		round: 0,
		turn: null,
		active: !1,
		combatants: []
	}),
	revision: wv().int().nonnegative().default(0),
	undo: Pv(Xy).default([]),
	legacy: Ov().default(!1)
});
// src/core/snapshot-hash.ts
function tb(e) {
	return o({ d: e });
}
// src/core/assets/registry/foundry-file-formats.ts
var nb = {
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
}, rb = 1048576, ib = [
	{
		id: "image",
		label: "图片",
		foundry: ["IMAGE"],
		preview: "image",
		autoPreviewLimit: 12 * rb
	},
	{
		id: "animated",
		label: "动图",
		foundry: [],
		preview: "image",
		autoPreviewLimit: 6 * rb
	},
	{
		id: "video",
		label: "视频",
		foundry: ["VIDEO"],
		preview: "video",
		autoPreviewLimit: 24 * rb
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
		autoPreviewLimit: 1 * rb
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
], ab = (e) => ib.find((t) => t.id === e) ?? ib[ib.length - 1];
function ob(e) {
	let t = e.toLowerCase().replace(/^\./, "");
	for (let e of ib) for (let n of e.foundry) {
		let r = nb[n][t];
		if (r) return {
			format: e.id,
			mime: r
		};
	}
	return null;
}
function sb(e) {
	let t = e.toLowerCase(), n = [];
	for (let e of Object.keys(nb)) for (let [r, i] of Object.entries(nb[e])) i === t && !n.includes(r) && n.push(r);
	return n.length ? n.includes("jpg") ? "jpg" : n.find((e) => e !== "m4v" && e !== "mid") ?? n[0] : null;
}
// src/core/assets/registry/sniff.ts
var cb = (e, t, n) => String.fromCharCode(...e.subarray(t, Math.min(n, e.length))), lb = (e, t) => e[t] ?? -1, ub = [
	{
		mime: "image/png",
		test: (e) => lb(e, 0) === 137 && cb(e, 1, 4) === "PNG",
		format: (e) => fb(e, "acTL") ? "animated" : "image"
	},
	{
		mime: "image/jpeg",
		test: (e) => lb(e, 0) === 255 && lb(e, 1) === 216 && lb(e, 2) === 255
	},
	{
		mime: "image/gif",
		test: (e) => /^GIF8[79]a$/.test(cb(e, 0, 6)),
		format: (e) => pb(e) > 1 ? "animated" : "image"
	},
	{
		mime: "image/webp",
		test: (e) => cb(e, 0, 4) === "RIFF" && cb(e, 8, 12) === "WEBP",
		format: (e) => cb(e, 12, 16) === "VP8X" && lb(e, 20) & 2 ? "animated" : "image"
	},
	{
		mime: "image/avif",
		test: (e) => cb(e, 4, 8) === "ftyp" && /^avi[fs]/.test(cb(e, 8, 12))
	},
	{
		mime: "image/bmp",
		test: (e) => cb(e, 0, 2) === "BM" && e.length > 14
	},
	{
		mime: "image/tiff",
		test: (e) => ["II*\0", "MM\0*"].includes(cb(e, 0, 4))
	},
	{
		mime: "video/mp4",
		test: (e) => cb(e, 4, 8) === "ftyp" && !/^avi[fs]/.test(cb(e, 8, 12))
	},
	{
		mime: "video/webm",
		test: (e) => lb(e, 0) === 26 && lb(e, 1) === 69 && lb(e, 2) === 223 && lb(e, 3) === 163
	},
	{
		mime: "audio/ogg",
		test: (e) => cb(e, 0, 4) === "OggS"
	},
	{
		mime: "audio/flac",
		test: (e) => cb(e, 0, 4) === "fLaC"
	},
	{
		mime: "audio/wav",
		test: (e) => cb(e, 0, 4) === "RIFF" && cb(e, 8, 12) === "WAVE"
	},
	{
		mime: "audio/mpeg",
		test: (e) => cb(e, 0, 3) === "ID3" || lb(e, 0) === 255 && (lb(e, 1) & 224) == 224
	},
	{
		mime: "application/pdf",
		test: (e) => cb(e, 0, 5) === "%PDF-"
	},
	{
		mime: "model/gltf-binary",
		test: (e) => cb(e, 0, 4) === "glTF"
	}
], db = (e) => e.startsWith("image/") ? "image" : e.startsWith("video/") ? "video" : e.startsWith("audio/") ? "audio" : e === "application/pdf" ? "document" : e.startsWith("model/") ? "model3d" : "unknown";
function fb(e, t) {
	for (let n = 8; n + 8 <= e.length;) {
		let r = (lb(e, n) << 24 | lb(e, n + 1) << 16 | lb(e, n + 2) << 8 | lb(e, n + 3)) >>> 0, i = cb(e, n + 4, n + 8);
		if (i === t) return !0;
		if (i === "IDAT" || i === "IEND") return !1;
		n += 12 + r;
	}
	return !1;
}
function pb(e) {
	let t = 0;
	for (let n = 13; n + 1 < e.length; n++) if (e[n] === 33 && e[n + 1] === 249 && (t++, t > 1)) return t;
	return t;
}
var mb = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i, hb = (e) => new TextDecoder("utf-8", { fatal: !1 }).decode(e.subarray(0, Math.min(e.length, 262144)));
function gb(e) {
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
function _b(e, t = {}) {
	let n = /\.([a-z0-9]+)$/i.exec(t.name ?? "")?.[1]?.toLowerCase(), r = n ? ob(n) : null, i = ub.find((t) => t.test(e)), a, o, s = "content";
	if (i) a = i.mime, t.mime?.startsWith("audio/") && (a === "video/webm" || a === "audio/ogg") && (a = t.mime), o = i.format ? i.format(e) : db(a);
	else if (mb.test(hb(e))) a = "image/svg+xml", o = "image";
	else if (r) a = r.mime, o = r.format, s = "extension";
	else return {
		format: "unknown",
		mime: t.mime || "application/octet-stream",
		ext: n ?? "bin",
		trusted: "none",
		mismatch: !1
	};
	let c = sb(a) ?? n ?? "bin", l = r?.mime;
	return {
		format: o,
		mime: a,
		ext: c,
		trusted: s,
		mismatch: s === "content" && !!l && l !== a && (l !== "video/webm" || a !== "audio/webm"),
		...a === "image/svg+xml" ? { monochrome: gb(hb(e)) } : {}
	};
}
var vb = [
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
function yb(e) {
	return vb.find((t) => t.test(e))?.mime;
}
function bb(e, t) {
	let n = yb(t);
	if (n) {
		if (t.length > 10485760) throw new Hy("E_BAD_CONTENT", `文件内容损坏：图片「${e}」过大`);
		return n;
	}
	let r = _b(t);
	if (r.trusted !== "content") throw new Hy("E_BAD_CONTENT", `文件内容损坏：图片「${e}」不合法`);
	if (t.length > 67108864) throw new Hy("E_BAD_CONTENT", `文件内容损坏：素材「${e}」过大`);
	return r.mime;
}
function xb(e) {
	let t = _b(e);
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
			}, (typeof window > "u" ? "undefined" : n(window)) === "object" ? window.encodeURIComponent(window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf("/")) + "/") : typeof process > "u" && typeof location < "u" && encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf("/")) + "/"), C = "gdal3WebAssembly.data", typeof m.locateFilePackage != "function" || m.locateFile || (m.locateFile = m.locateFilePackage, ce("warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)")), C = m.locateFile ? m.locateFile(C, "") : C, k = r.remote_package_size, l = null, (u = m.getPreloadedPackage ? m.getPreloadedPackage(C, k) : null) || (i = C, a = k, o = function(e) {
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
			}, E = (typeof window > "u" ? "undefined" : n(window)) == "object", D = typeof importScripts == "function", O = (typeof process > "u" ? "undefined" : n(process)) == "object" && n(process.versions) == "object" && typeof process.versions.node == "string", k = "";
			O ? (v = f, y = h, k = D ? y.dirname(k) + "/" : __dirname + "/", b = function(e, t) {
				return e = Se(e) ? new URL(e) : y.normalize(e), v.readFileSync(e, t ? void 0 : "utf8");
			}, x = function(e) {
				return e = b(e, !0), e = e.buffer ? e : new Uint8Array(e);
			}, S = function(e, t, n) {
				var r = !(3 < arguments.length && arguments[3] !== void 0) || arguments[3];
				e = Se(e) ? new URL(e) : y.normalize(e), v.readFile(e, r ? void 0 : "utf8", function(e, i) {
					e ? n(e) : t(r ? i.buffer : i);
				});
			}, !m.thisProgram && 1 < process.argv.length && (w = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), T = function(e, t) {
				throw process.exitCode = e, t;
			}, m.inspect = function() {
				return "[Emscripten Module object]";
			}) : (E || D) && (D ? k = self.location.href : typeof document < "u" && document.currentScript && (k = document.currentScript.src), k = (k = d || k).indexOf("blob:") === 0 ? "" : k.substr(0, k.replace(/[?#].*/, "").lastIndexOf("/") + 1), b = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.send(null), t.responseText;
			}, D && (x = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.responseType = "arraybuffer", t.send(null), new Uint8Array(t.response);
			}), S = function(e, t, n) {
				var r = new XMLHttpRequest();
				r.open("GET", e, !0), r.responseType = "arraybuffer", r.onload = function() {
					r.status == 200 || r.status == 0 && r.response ? t(r.response) : n();
				}, r.onerror = n, r.send(null);
			});
			var ee, te, ne, re, ie, A, j, ae, oe, se = m.print || console.log.bind(console), ce = m.printErr || console.error.bind(console), le = (Object.assign(m, C), m.arguments && m.arguments, m.thisProgram && (w = m.thisProgram), m.quit && (T = m.quit), m.wasmBinary && (ee = m.wasmBinary), (typeof WebAssembly > "u" ? "undefined" : n(WebAssembly)) != "object" && ye("no native wasm support detected"), !1);
			function ue(e, t) {
				e || ye(t);
			}
			function de() {
				var e = te.buffer;
				m.HEAP8 = ne = new Int8Array(e), m.HEAP16 = ie = new Int16Array(e), m.HEAPU8 = re = new Uint8Array(e), m.HEAPU16 = new Uint16Array(e), m.HEAP32 = A = new Int32Array(e), m.HEAPU32 = j = new Uint32Array(e), m.HEAPF32 = ae = new Float32Array(e), m.HEAPF64 = oe = new Float64Array(e);
			}
			var fe = [], pe = [], me = [];
			function he() {
				if (m.preRun) for (typeof m.preRun == "function" && (m.preRun = [m.preRun]); m.preRun.length;) e = m.preRun.shift(), fe.unshift(e);
				var e;
				Ee(fe);
			}
			function ge() {
				if (m.postRun) for (typeof m.postRun == "function" && (m.postRun = [m.postRun]); m.postRun.length;) e = m.postRun.shift(), me.unshift(e);
				var e;
				Ee(me);
			}
			var M = 0, _e = null;
			function N(e) {
				var t;
				M++, (t = m.monitorRunDependencies) != null && t.call(m, M);
			}
			function ve(e) {
				var t;
				M--, (t = m.monitorRunDependencies) != null && t.call(m, M), M == 0 && _e && (t = _e, _e = null, t());
			}
			function ye(e) {
				(n = m.onAbort) != null && n.call(m, e), ce(e = "Aborted(" + e + ")"), le = !0, e += ". Build with -sASSERTIONS for more info.";
				var n = new WebAssembly.RuntimeError(e);
				throw t(n), n;
			}
			var be, P, F, xe = function(e) {
				return e.startsWith("data:application/octet-stream;base64,");
			}, Se = function(e) {
				return e.startsWith("file://");
			};
			function Ce(e) {
				if (e == be && ee) return new Uint8Array(ee);
				if (x) return x(e);
				throw "both async and sync fetching of the wasm failed";
			}
			function we(e, t, n) {
				return function(e) {
					if (!ee && (E || D)) {
						if (typeof fetch == "function" && !Se(e)) return fetch(e, { credentials: "same-origin" }).then(function(t) {
							if (t.ok) return t.arrayBuffer();
							throw "failed to load wasm binary file at '" + e + "'";
						}).catch(function() {
							return Ce(e);
						});
						if (S) return new Promise(function(t, n) {
							S(e, function(e) {
								return t(new Uint8Array(e));
							}, n);
						});
					}
					return Promise.resolve().then(function() {
						return Ce(e);
					});
				}(e).then(function(e) {
					return WebAssembly.instantiate(e, t);
				}).then(function(e) {
					return e;
				}).then(n, function(e) {
					ce(`failed to asynchronously prepare wasm: ${e}`), ye(e);
				});
			}
			function Te(e) {
				this.name = "ExitStatus", this.message = `Program terminated with exit(${e})`, this.status = e;
			}
			function Ee(e) {
				for (; 0 < e.length;) e.shift()(m);
			}
			xe(be = "gdal3WebAssembly.wasm") || (ct = be, be = m.locateFile ? m.locateFile(ct, k) : k + ct);
			var De = m.noExitRuntime || !0;
			function Oe(e, t, n) {
				for (var r = t + n, i = t; e[i] && !(r <= i);) ++i;
				if (16 < i - t && e.buffer && Ae) return Ae.decode(e.subarray(t, i));
				for (var a = ""; t < i;) {
					var o, s, c = e[t++];
					128 & c ? (s = 63 & e[t++], (224 & c) == 192 ? a += String.fromCharCode((31 & c) << 6 | s) : (o = 63 & e[t++], (c = (240 & c) == 224 ? (15 & c) << 12 | s << 6 | o : (7 & c) << 18 | s << 12 | o << 6 | 63 & e[t++]) < 65536 ? a += String.fromCharCode(c) : (s = c - 65536, a += String.fromCharCode(55296 | s >> 10, 56320 | 1023 & s)))) : a += String.fromCharCode(c);
				}
				return a;
			}
			function I(e, t) {
				return e ? Oe(re, e, t) : "";
			}
			function L(e) {
				var t = je[e];
				return t || (e >= je.length && (je.length = e + 1), je[e] = t = ke.get(e)), t;
			}
			var ke, Ae = typeof TextDecoder < "u" ? new TextDecoder("utf8") : void 0, je = [], R = [], Me = 0, Ne = 0;
			function Pe(e) {
				this.excPtr = e, this.ptr = e - 24, this.set_type = function(e) {
					j[this.ptr + 4 >> 2] = e;
				}, this.get_type = function() {
					return j[this.ptr + 4 >> 2];
				}, this.set_destructor = function(e) {
					j[this.ptr + 8 >> 2] = e;
				}, this.get_destructor = function() {
					return j[this.ptr + 8 >> 2];
				}, this.set_caught = function(e) {
					ne[this.ptr + 12 | 0] = e = +!!e;
				}, this.get_caught = function() {
					return ne[this.ptr + 12 | 0] != 0;
				}, this.set_rethrown = function(e) {
					ne[this.ptr + 13 | 0] = e = +!!e;
				}, this.get_rethrown = function() {
					return ne[this.ptr + 13 | 0] != 0;
				}, this.init = function(e, t) {
					this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(t);
				}, this.set_adjusted_ptr = function(e) {
					j[this.ptr + 16 >> 2] = e;
				}, this.get_adjusted_ptr = function() {
					return j[this.ptr + 16 >> 2];
				}, this.get_exception_ptr = function() {
					var e;
					return zt(this.get_type()) ? j[this.excPtr >> 2] : (e = this.get_adjusted_ptr()) === 0 ? this.excPtr : e;
				};
			}
			function Fe(e) {
				var t = Ne;
				if (!t) return Pt(0), 0;
				var n = new Pe(t), r = (n.set_adjusted_ptr(t), n.get_type());
				if (r) {
					for (var i in e) {
						if (i = e[i], i === 0 || i === r) break;
						var a = n.ptr + 16;
						if (Rt(i, r, a)) return Pt(i), t;
					}
					Pt(r);
				} else Pt(0);
				return t;
			}
			var z = {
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
					var t = z.isAbs(e), n = e.substr(-1) === "/";
					return (e = (e = z.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || t ? e : ".") && n && (e += "/"), (t ? "/" : "") + e;
				},
				dirname: function(e) {
					var e = z.splitPath(e), t = e[0], e = e[1];
					return t || e ? t + (e &&= e.substr(0, e.length - 1)) : ".";
				},
				basename: function(e) {
					var t;
					return e === "/" ? "/" : (t = (e = (e = z.normalize(e)).replace(/\/$/, "")).lastIndexOf("/")) === -1 ? e : e.substr(t + 1);
				},
				join: function() {
					var e = Array.prototype.slice.call(arguments);
					return z.normalize(e.join("/"));
				},
				join2: function(e, t) {
					return z.normalize(e + "/" + t);
				}
			}, Ie = function() {
				if ((typeof crypto > "u" ? "undefined" : n(crypto)) == "object" && typeof crypto.getRandomValues == "function") return function(e) {
					return crypto.getRandomValues(e);
				};
				if (O) try {
					var e, t = g;
					return t.randomFillSync ? function(e) {
						return t.randomFillSync(e);
					} : (e = t.randomBytes, function(t) {
						return t.set(e(t.byteLength)), t;
					});
				} catch {}
				ye("initRandomDevice");
			}, Le = function(e) {
				return (Le = Ie())(e);
			}, Re = {
				resolve: function() {
					for (var e = "", t = !1, n = arguments.length - 1; -1 <= n && !t; n--) {
						var r = 0 <= n ? arguments[n] : U.cwd();
						if (typeof r != "string") throw TypeError("Arguments to path.resolve must be strings");
						if (!r) return "";
						e = r + "/" + e, t = z.isAbs(r);
					}
					return (t ? "/" : "") + (e = z.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || ".";
				},
				relative: function(e, t) {
					function n(e) {
						for (var t = 0; t < e.length && e[t] === ""; t++);
						for (var n = e.length - 1; 0 <= n && e[n] === ""; n--);
						return n < t ? [] : e.slice(t, n - t + 1);
					}
					e = Re.resolve(e).substr(1), t = Re.resolve(t).substr(1);
					for (var r = n(e.split("/")), i = n(t.split("/")), a = Math.min(r.length, i.length), o = a, s = 0; s < a; s++) if (r[s] !== i[s]) {
						o = s;
						break;
					}
					for (var c = [], s = o; s < r.length; s++) c.push("..");
					return (c = c.concat(i.slice(o))).join("/");
				}
			}, ze = [], Be = function(e) {
				for (var t = 0, n = 0; n < e.length; ++n) {
					var r = e.charCodeAt(n);
					r <= 127 ? t++ : r <= 2047 ? t += 2 : 55296 <= r && r <= 57343 ? (t += 4, ++n) : t += 3;
				}
				return t;
			}, Ve = function(e, t, n, r) {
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
			function He(e, t, n) {
				return n = 0 < n ? n : Be(e) + 1, n = Array(n), e = Ve(e, n, 0, n.length), t && (n.length = e), n;
			}
			function Ue(e) {
				n = e, t = 65536, e = Math.ceil(n / t) * t;
				var t, n = Nt(65536, e);
				return n ? (t = n, n = e, re.fill(0, t, t + n), t) : 0;
			}
			function We(e, t) {
				var n = 0;
				return e && (n |= 365), t && (n |= 146), n;
			}
			var Ge = {
				ttys: [],
				init: function() {},
				shutdown: function() {},
				register: function(e, t) {
					Ge.ttys[e] = {
						input: [],
						output: [],
						ops: t
					}, U.registerDevice(e, Ge.stream_ops);
				},
				stream_ops: {
					open: function(e) {
						var t = Ge.ttys[e.node.rdev];
						if (!t) throw new U.ErrnoError(43);
						e.tty = t, e.seekable = !1;
					},
					close: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					fsync: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					read: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.get_char) throw new U.ErrnoError(60);
						for (var a, o = 0, s = 0; s < r; s++) {
							try {
								a = e.tty.ops.get_char(e.tty);
							} catch {
								throw new U.ErrnoError(29);
							}
							if (a === void 0 && o === 0) throw new U.ErrnoError(6);
							if (a == null) break;
							o++, t[n + s] = a;
						}
						return o && (e.node.timestamp = Date.now()), o;
					},
					write: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.put_char) throw new U.ErrnoError(60);
						try {
							for (var a = 0; a < r; a++) e.tty.ops.put_char(e.tty, t[n + a]);
						} catch {
							throw new U.ErrnoError(29);
						}
						return r && (e.node.timestamp = Date.now()), a;
					}
				},
				default_tty_ops: {
					get_char: function(e) {
						if (!ze.length) {
							var t = null;
							if (O) {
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
							ze = He(t, !0);
						}
						return ze.shift();
					},
					put_char: function(e, t) {
						t === null || t === 10 ? (se(Oe(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (se(Oe(e.output, 0)), e.output = []);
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
						t === null || t === 10 ? (ce(Oe(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (ce(Oe(e.output, 0)), e.output = []);
					}
				}
			}, B = {
				ops_table: null,
				mount: function(e) {
					return B.createNode(null, "/", 16895, 0);
				},
				createNode: function(e, t, n, r) {
					if (U.isBlkdev(n) || U.isFIFO(n)) throw new U.ErrnoError(63);
					return B.ops_table ||= {
						dir: {
							node: {
								getattr: B.node_ops.getattr,
								setattr: B.node_ops.setattr,
								lookup: B.node_ops.lookup,
								mknod: B.node_ops.mknod,
								rename: B.node_ops.rename,
								unlink: B.node_ops.unlink,
								rmdir: B.node_ops.rmdir,
								readdir: B.node_ops.readdir,
								symlink: B.node_ops.symlink
							},
							stream: { llseek: B.stream_ops.llseek }
						},
						file: {
							node: {
								getattr: B.node_ops.getattr,
								setattr: B.node_ops.setattr
							},
							stream: {
								llseek: B.stream_ops.llseek,
								read: B.stream_ops.read,
								write: B.stream_ops.write,
								allocate: B.stream_ops.allocate,
								mmap: B.stream_ops.mmap,
								msync: B.stream_ops.msync
							}
						},
						link: {
							node: {
								getattr: B.node_ops.getattr,
								setattr: B.node_ops.setattr,
								readlink: B.node_ops.readlink
							},
							stream: {}
						},
						chrdev: {
							node: {
								getattr: B.node_ops.getattr,
								setattr: B.node_ops.setattr
							},
							stream: U.chrdev_stream_ops
						}
					}, n = U.createNode(e, t, n, r), U.isDir(n.mode) ? (n.node_ops = B.ops_table.dir.node, n.stream_ops = B.ops_table.dir.stream, n.contents = {}) : U.isFile(n.mode) ? (n.node_ops = B.ops_table.file.node, n.stream_ops = B.ops_table.file.stream, n.usedBytes = 0, n.contents = null) : U.isLink(n.mode) ? (n.node_ops = B.ops_table.link.node, n.stream_ops = B.ops_table.link.stream) : U.isChrdev(n.mode) && (n.node_ops = B.ops_table.chrdev.node, n.stream_ops = B.ops_table.chrdev.stream), n.timestamp = Date.now(), e && (e.contents[t] = n, e.timestamp = n.timestamp), n;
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
						return t.dev = U.isChrdev(e.mode) ? e.id : 1, t.ino = e.id, t.mode = e.mode, t.nlink = 1, t.uid = 0, t.gid = 0, t.rdev = e.rdev, t.size = U.isDir(e.mode) ? 4096 : U.isFile(e.mode) ? e.usedBytes : U.isLink(e.mode) ? e.link.length : 0, t.atime = new Date(e.timestamp), t.mtime = new Date(e.timestamp), t.ctime = new Date(e.timestamp), t.blksize = 4096, t.blocks = Math.ceil(t.size / t.blksize), t;
					},
					setattr: function(e, t) {
						t.mode !== void 0 && (e.mode = t.mode), t.timestamp !== void 0 && (e.timestamp = t.timestamp), t.size !== void 0 && B.resizeFileStorage(e, t.size);
					},
					lookup: function(e, t) {
						throw U.genericErrors[44];
					},
					mknod: function(e, t, n, r) {
						return B.createNode(e, t, n, r);
					},
					rename: function(e, t, n) {
						if (U.isDir(e.mode)) {
							var r;
							try {
								r = U.lookupNode(t, n);
							} catch {}
							if (r) for (var i in r.contents) throw new U.ErrnoError(55);
						}
						delete e.parent.contents[e.name], e.parent.timestamp = Date.now(), e.name = n, t.contents[n] = e, t.timestamp = e.parent.timestamp, e.parent = t;
					},
					unlink: function(e, t) {
						delete e.contents[t], e.timestamp = Date.now();
					},
					rmdir: function(e, t) {
						for (var n in U.lookupNode(e, t).contents) throw new U.ErrnoError(55);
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
						return e = B.createNode(e, t, 41471, 0), e.link = n, e;
					},
					readlink: function(e) {
						if (U.isLink(e.mode)) return e.link;
						throw new U.ErrnoError(28);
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
						if (t.buffer === ne.buffer && (a = !1), !r) return 0;
						var o = e.node;
						if (o.timestamp = Date.now(), t.subarray && (!o.contents || o.contents.subarray)) {
							if (a) return o.contents = t.subarray(n, n + r), o.usedBytes = r;
							if (o.usedBytes === 0 && i === 0) return o.contents = t.slice(n, n + r), o.usedBytes = r;
							if (i + r <= o.usedBytes) return o.contents.set(t.subarray(n, n + r), i), r;
						}
						if (B.expandFileStorage(o, i + r), o.contents.subarray && t.subarray) o.contents.set(t.subarray(n, n + r), i);
						else for (var s = 0; s < r; s++) o.contents[i + s] = t[n + s];
						return o.usedBytes = Math.max(o.usedBytes, i + r), r;
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && U.isFile(e.node.mode) && (t += e.node.usedBytes), t < 0) throw new U.ErrnoError(28);
						return t;
					},
					allocate: function(e, t, n) {
						B.expandFileStorage(e.node, t + n), e.node.usedBytes = Math.max(e.node.usedBytes, t + n);
					},
					mmap: function(e, t, n, r, i) {
						if (!U.isFile(e.node.mode)) throw new U.ErrnoError(43);
						var a, o, e = e.node.contents;
						if (2 & i || e.buffer !== ne.buffer) {
							if ((0 < n || n + t < e.length) && (e = e.subarray ? e.subarray(n, n + t) : Array.prototype.slice.call(e, n, n + t)), o = !0, !(a = Ue(t))) throw new U.ErrnoError(48);
							ne.set(e, a);
						} else o = !1, a = e.byteOffset;
						return {
							ptr: a,
							allocated: o
						};
					},
					msync: function(e, t, n, r, i) {
						return B.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, Ke = m.preloadPlugins || [], V = {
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
			}, H = {
				isWindows: !1,
				staticInit: function() {
					H.isWindows = !!process.platform.match(/^win/);
					var e = process.binding("constants");
					e.fs && (e = e.fs), H.flagsForNodeMap = {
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
					return e = e.code, V[e];
				},
				mount: function(e) {
					return H.createNode(null, "/", H.getMode(e.opts.root), 0);
				},
				createNode: function(e, t, n, r) {
					if (U.isDir(n) || U.isFile(n) || U.isLink(n)) return (e = U.createNode(e, t, n)).node_ops = H.node_ops, e.stream_ops = H.stream_ops, e;
					throw new U.ErrnoError(28);
				},
				getMode: function(e) {
					var t;
					try {
						t = v.lstatSync(e), H.isWindows && (t.mode |= (292 & t.mode) >> 2);
					} catch (e) {
						throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
					}
					return t.mode;
				},
				realPath: function(e) {
					for (var t = []; e.parent !== e;) t.push(e.name), e = e.parent;
					return t.push(e.mount.opts.root), t.reverse(), z.join.apply(null, t);
				},
				flagsForNode: function(e) {
					e &= -2721793;
					var t, n = 0;
					for (t in H.flagsForNodeMap) e & t && (n |= H.flagsForNodeMap[t], e ^= t);
					if (e) throw new U.ErrnoError(28);
					return n;
				},
				node_ops: {
					getattr: function(e) {
						var t, e = H.realPath(e);
						try {
							t = v.lstatSync(e);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
						return H.isWindows && !t.blksize && (t.blksize = 4096), H.isWindows && !t.blocks && (t.blocks = (t.size + t.blksize - 1) / t.blksize | 0), {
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
						var n, r = H.realPath(e);
						try {
							t.mode !== void 0 && (v.chmodSync(r, t.mode), e.mode = t.mode), t.timestamp !== void 0 && (n = new Date(t.timestamp), v.utimesSync(r, n, n)), t.size !== void 0 && v.truncateSync(r, t.size);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					lookup: function(e, t) {
						var n = z.join2(H.realPath(e), t), n = H.getMode(n);
						return H.createNode(e, t, n);
					},
					mknod: function(e, t, n, r) {
						e = H.createNode(e, t, n, r), t = H.realPath(e);
						try {
							U.isDir(e.mode) ? v.mkdirSync(t, e.mode) : v.writeFileSync(t, "", { mode: e.mode });
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
						return e;
					},
					rename: function(e, t, n) {
						var r = H.realPath(e), t = z.join2(H.realPath(t), n);
						try {
							v.renameSync(r, t);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
						e.name = n;
					},
					unlink: function(e, t) {
						e = z.join2(H.realPath(e), t);
						try {
							v.unlinkSync(e);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					rmdir: function(e, t) {
						e = z.join2(H.realPath(e), t);
						try {
							v.rmdirSync(e);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					readdir: function(e) {
						e = H.realPath(e);
						try {
							return v.readdirSync(e);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					symlink: function(e, t, n) {
						e = z.join2(H.realPath(e), t);
						try {
							v.symlinkSync(n, e);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					readlink: function(e) {
						var t = H.realPath(e);
						try {
							return t = v.readlinkSync(t), y.relative(y.resolve(e.mount.opts.root), t);
						} catch (e) {
							throw e.code ? e.code === "UNKNOWN" ? new U.ErrnoError(28) : new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					}
				},
				stream_ops: {
					open: function(e) {
						var t = H.realPath(e.node);
						try {
							U.isFile(e.node.mode) && (e.nfd = v.openSync(t, H.flagsForNode(e.flags)));
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					close: function(e) {
						try {
							U.isFile(e.node.mode) && e.nfd && v.closeSync(e.nfd);
						} catch (e) {
							throw e.code ? new U.ErrnoError(H.convertNodeCode(e)) : e;
						}
					},
					read: function(e, t, n, r, i) {
						if (r === 0) return 0;
						try {
							return v.readSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new U.ErrnoError(H.convertNodeCode(e));
						}
					},
					write: function(e, t, n, r, i) {
						try {
							return v.writeSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new U.ErrnoError(H.convertNodeCode(e));
						}
					},
					llseek: function(e, t, n) {
						if (n === 1) t += e.position;
						else if (n === 2 && U.isFile(e.node.mode)) try {
							t += v.fstatSync(e.nfd).size;
						} catch (e) {
							throw new U.ErrnoError(H.convertNodeCode(e));
						}
						if (t < 0) throw new U.ErrnoError(28);
						return t;
					},
					mmap: function(e, t, n, r, i) {
						var a;
						if (U.isFile(e.node.mode)) return a = Ue(t), H.stream_ops.read(e, ne, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new U.ErrnoError(43);
					},
					msync: function(e, t, n, r, i) {
						return H.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, qe = {
				DIR_MODE: 16895,
				FILE_MODE: 33279,
				reader: null,
				mount: function(e) {
					ue(D), qe.reader ||= new FileReaderSync();
					var t = qe.createNode(null, "/", qe.DIR_MODE, 0), n = {};
					function r(e) {
						for (var r = e.split("/"), i = t, a = 0; a < r.length - 1; a++) {
							var o, s = r.slice(0, a + 1).join("/");
							n[o = s] || (n[o] = qe.createNode(i, r[a], qe.DIR_MODE, 0)), i = n[s];
						}
						return i;
					}
					function i(e) {
						return e = e.split("/"), e[e.length - 1];
					}
					return Array.prototype.forEach.call(e.opts.files || [], function(e) {
						qe.createNode(r(e.name), i(e.name), qe.FILE_MODE, 0, e, e.lastModifiedDate);
					}), (e.opts.blobs || []).forEach(function(e) {
						qe.createNode(r(e.name), i(e.name), qe.FILE_MODE, 0, e.data);
					}), (e.opts.packages || []).forEach(function(e) {
						e.metadata.files.forEach(function(t) {
							var n = t.filename.substr(1);
							qe.createNode(r(n), i(n), qe.FILE_MODE, 0, e.blob.slice(t.start, t.end));
						});
					}), t;
				},
				createNode: function(e, t, n, r, i, a) {
					var o = U.createNode(e, t, n);
					return o.mode = n, o.node_ops = qe.node_ops, o.stream_ops = qe.stream_ops, o.timestamp = (a || /* @__PURE__ */ new Date()).getTime(), ue(qe.FILE_MODE !== qe.DIR_MODE), n === qe.FILE_MODE ? (o.size = i.size, o.contents = i) : (o.size = 4096, o.contents = {}), e && (e.contents[t] = o), o;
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
						throw new U.ErrnoError(44);
					},
					mknod: function(e, t, n, r) {
						throw new U.ErrnoError(63);
					},
					rename: function(e, t, n) {
						throw new U.ErrnoError(63);
					},
					unlink: function(e, t) {
						throw new U.ErrnoError(63);
					},
					rmdir: function(e, t) {
						throw new U.ErrnoError(63);
					},
					readdir: function(e) {
						for (var t = [".", ".."], n = 0, r = Object.keys(e.contents); n < r.length; n++) {
							var i = r[n];
							t.push(i);
						}
						return t;
					},
					symlink: function(e, t, n) {
						throw new U.ErrnoError(63);
					}
				},
				stream_ops: {
					read: function(e, t, n, r, i) {
						return i >= e.node.size ? 0 : (e = e.node.contents.slice(i, i + r), i = qe.reader.readAsArrayBuffer(e), t.set(new Uint8Array(i), n), e.size);
					},
					write: function(e, t, n, r, i) {
						throw new U.ErrnoError(29);
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && U.isFile(e.node.mode) && (t += e.node.size), t < 0) throw new U.ErrnoError(28);
						return t;
					}
				}
			}, U = {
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
					if (!(e = Re.resolve(e))) return {
						path: "",
						node: null
					};
					if (8 < (t = Object.assign({
						follow_mount: !0,
						recurse_count: 0
					}, t)).recurse_count) throw new U.ErrnoError(32);
					for (var n = e.split("/").filter(function(e) {
						return !!e;
					}), r = U.root, i = "/", a = 0; a < n.length; a++) {
						var o = a === n.length - 1;
						if (o && t.parent) break;
						if (r = U.lookupNode(r, n[a]), i = z.join2(i, n[a]), !U.isMountpoint(r) || o && !t.follow_mount || (r = r.mounted.root), !o || t.follow) for (var s = 0; U.isLink(r.mode);) {
							var c = U.readlink(i), i = Re.resolve(z.dirname(i), c), r = U.lookupPath(i, { recurse_count: t.recurse_count + 1 }).node;
							if (40 < s++) throw new U.ErrnoError(32);
						}
					}
					return {
						path: i,
						node: r
					};
				},
				getPath: function(e) {
					for (var t, n;;) {
						if (U.isRoot(e)) return n = e.mount.mountpoint, t ? n[n.length - 1] === "/" ? n + t : `${n}/${t}` : n;
						t = t ? `${e.name}/${t}` : e.name, e = e.parent;
					}
				},
				hashName: function(e, t) {
					for (var n = 0, r = 0; r < t.length; r++) n = (n << 5) - n + t.charCodeAt(r) | 0;
					return (e + n >>> 0) % U.nameTable.length;
				},
				hashAddNode: function(e) {
					var t = U.hashName(e.parent.id, e.name);
					e.name_next = U.nameTable[t], U.nameTable[t] = e;
				},
				hashRemoveNode: function(e) {
					var t = U.hashName(e.parent.id, e.name);
					if (U.nameTable[t] === e) U.nameTable[t] = e.name_next;
					else for (var n = U.nameTable[t]; n;) {
						if (n.name_next === e) {
							n.name_next = e.name_next;
							break;
						}
						n = n.name_next;
					}
				},
				lookupNode: function(e, t) {
					var n = U.mayLookup(e);
					if (n) throw new U.ErrnoError(n, e);
					for (var n = U.hashName(e.id, t), r = U.nameTable[n]; r; r = r.name_next) {
						var i = r.name;
						if (r.parent.id === e.id && i === t) return r;
					}
					return U.lookup(e, t);
				},
				createNode: function(e, t, n, r) {
					return e = new U.FSNode(e, t, n, r), U.hashAddNode(e), e;
				},
				destroyNode: function(e) {
					U.hashRemoveNode(e);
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
					return U.ignorePermissions || (!t.includes("r") || 292 & e.mode) && (!t.includes("w") || 146 & e.mode) && (!t.includes("x") || 73 & e.mode) ? 0 : 2;
				},
				mayLookup: function(e) {
					return U.nodePermissions(e, "x") || (e.node_ops.lookup ? 0 : 2);
				},
				mayCreate: function(e, t) {
					try {
						return U.lookupNode(e, t), 20;
					} catch {}
					return U.nodePermissions(e, "wx");
				},
				mayDelete: function(e, t, n) {
					var r;
					try {
						r = U.lookupNode(e, t);
					} catch (e) {
						return e.errno;
					}
					if (t = U.nodePermissions(e, "wx"), t) return t;
					if (n) {
						if (!U.isDir(r.mode)) return 54;
						if (U.isRoot(r) || U.getPath(r) === U.cwd()) return 10;
					} else if (U.isDir(r.mode)) return 31;
					return 0;
				},
				mayOpen: function(e, t) {
					return e ? U.isLink(e.mode) ? 32 : U.isDir(e.mode) && (U.flagsToPermissionString(t) !== "r" || 512 & t) ? 31 : U.nodePermissions(e, U.flagsToPermissionString(t)) : 44;
				},
				MAX_OPEN_FDS: 4096,
				nextfd: function() {
					for (var e = 0; e <= U.MAX_OPEN_FDS; e++) if (!U.streams[e]) return e;
					throw new U.ErrnoError(33);
				},
				getStreamChecked: function(e) {
					if (e = U.getStream(e), e) return e;
					throw new U.ErrnoError(8);
				},
				getStream: function(e) {
					return U.streams[e];
				},
				createStream: function(e) {
					var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : -1;
					return U.FSStream || (U.FSStream = function() {
						this.shared = {};
					}, U.FSStream.prototype = {}, Object.defineProperties(U.FSStream.prototype, {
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
					})), e = Object.assign(new U.FSStream(), e), t == -1 && (t = U.nextfd()), e.fd = t, U.streams[t] = e;
				},
				closeStream: function(e) {
					U.streams[e] = null;
				},
				chrdev_stream_ops: {
					open: function(e) {
						var t, n = U.getDevice(e.node.rdev);
						e.stream_ops = n.stream_ops, (t = (n = e.stream_ops).open) != null && t.call(n, e);
					},
					llseek: function() {
						throw new U.ErrnoError(70);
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
					U.devices[e] = { stream_ops: t };
				},
				getDevice: function(e) {
					return U.devices[e];
				},
				getMounts: function(e) {
					for (var t = [], n = [e]; n.length;) {
						var r = n.pop();
						t.push(r), n.push.apply(n, r.mounts);
					}
					return t;
				},
				syncfs: function(e, t) {
					typeof e == "function" && (t = e, e = !1), U.syncFSRequests++, 1 < U.syncFSRequests && ce(`warning: ${U.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
					var n = U.getMounts(U.root.mount), r = 0;
					function i(e) {
						return U.syncFSRequests--, t(e);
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
					if (i && U.root) throw new U.ErrnoError(10);
					if (!i && !a) {
						if (a = U.lookupPath(n, { follow_mount: !1 }), n = a.path, r = a.node, U.isMountpoint(r)) throw new U.ErrnoError(10);
						if (!U.isDir(r.mode)) throw new U.ErrnoError(54);
					}
					return a = {
						type: e,
						opts: t,
						mountpoint: n,
						mounts: []
					}, t = e.mount(a), (t.mount = a).root = t, i ? U.root = t : r && (r.mounted = a, r.mount) && r.mount.mounts.push(a), t;
				},
				unmount: function(e) {
					if (e = U.lookupPath(e, { follow_mount: !1 }), !U.isMountpoint(e.node)) throw new U.ErrnoError(28);
					var e = e.node, t = e.mounted, n = U.getMounts(t), t = (Object.keys(U.nameTable).forEach(function(e) {
						for (var t = U.nameTable[e]; t;) {
							var r = t.name_next;
							n.includes(t.mount) && U.destroyNode(t), t = r;
						}
					}), e.mounted = null, e.mount.mounts.indexOf(t));
					e.mount.mounts.splice(t, 1);
				},
				lookup: function(e, t) {
					return e.node_ops.lookup(e, t);
				},
				mknod: function(e, t, n) {
					var r = U.lookupPath(e, { parent: !0 }).node, e = z.basename(e);
					if (!e || e === "." || e === "..") throw new U.ErrnoError(28);
					var i = U.mayCreate(r, e);
					if (i) throw new U.ErrnoError(i);
					if (r.node_ops.mknod) return r.node_ops.mknod(r, e, t, n);
					throw new U.ErrnoError(63);
				},
				create: function(e, t) {
					return U.mknod(e, t = (t = t === void 0 ? 438 : t) & 4095 | 32768, 0);
				},
				mkdir: function(e, t) {
					return U.mknod(e, t = (t = t === void 0 ? 511 : t) & 1023 | 16384, 0);
				},
				mkdirTree: function(e, t) {
					for (var n = e.split("/"), r = "", i = 0; i < n.length; ++i) if (n[i]) {
						r += "/" + n[i];
						try {
							U.mkdir(r, t);
						} catch (e) {
							if (e.errno != 20) throw e;
						}
					}
				},
				mkdev: function(e, t, n) {
					return n === void 0 && (n = t, t = 438), U.mknod(e, t |= 8192, n);
				},
				symlink: function(e, t) {
					if (!Re.resolve(e)) throw new U.ErrnoError(44);
					var n = U.lookupPath(t, { parent: !0 }).node;
					if (!n) throw new U.ErrnoError(44);
					var t = z.basename(t), r = U.mayCreate(n, t);
					if (r) throw new U.ErrnoError(r);
					if (n.node_ops.symlink) return n.node_ops.symlink(n, t, e);
					throw new U.ErrnoError(63);
				},
				rename: function(e, t) {
					var n = z.dirname(e), r = z.dirname(t), i = z.basename(e), a = z.basename(t), o = U.lookupPath(e, { parent: !0 }), o = o.node, s = U.lookupPath(t, { parent: !0 }).node;
					if (!o || !s) throw new U.ErrnoError(44);
					if (o.mount !== s.mount) throw new U.ErrnoError(75);
					var c, l = U.lookupNode(o, i), e = Re.relative(e, r);
					if (e.charAt(0) !== ".") throw new U.ErrnoError(28);
					if ((e = Re.relative(t, n)).charAt(0) !== ".") throw new U.ErrnoError(55);
					try {
						c = U.lookupNode(s, a);
					} catch {}
					if (l !== c) {
						if (r = U.isDir(l.mode), t = U.mayDelete(o, i, r), t ||= c ? U.mayDelete(s, a, r) : U.mayCreate(s, a)) throw new U.ErrnoError(t);
						if (!o.node_ops.rename) throw new U.ErrnoError(63);
						if (U.isMountpoint(l) || c && U.isMountpoint(c)) throw new U.ErrnoError(10);
						if (s !== o && (t = U.nodePermissions(o, "w"))) throw new U.ErrnoError(t);
						U.hashRemoveNode(l);
						try {
							o.node_ops.rename(l, s, a);
						} catch (e) {
							throw e;
						} finally {
							U.hashAddNode(l);
						}
					}
				},
				rmdir: function(e) {
					var t = U.lookupPath(e, { parent: !0 }).node, e = z.basename(e), n = U.lookupNode(t, e), r = U.mayDelete(t, e, !0);
					if (r) throw new U.ErrnoError(r);
					if (!t.node_ops.rmdir) throw new U.ErrnoError(63);
					if (U.isMountpoint(n)) throw new U.ErrnoError(10);
					t.node_ops.rmdir(t, e), U.destroyNode(n);
				},
				readdir: function(e) {
					if (e = U.lookupPath(e, { follow: !0 }).node, e.node_ops.readdir) return e.node_ops.readdir(e);
					throw new U.ErrnoError(54);
				},
				unlink: function(e) {
					var t = U.lookupPath(e, { parent: !0 }).node;
					if (!t) throw new U.ErrnoError(44);
					var e = z.basename(e), n = U.lookupNode(t, e), r = U.mayDelete(t, e, !1);
					if (r) throw new U.ErrnoError(r);
					if (!t.node_ops.unlink) throw new U.ErrnoError(63);
					if (U.isMountpoint(n)) throw new U.ErrnoError(10);
					t.node_ops.unlink(t, e), U.destroyNode(n);
				},
				readlink: function(e) {
					if (e = U.lookupPath(e).node, !e) throw new U.ErrnoError(44);
					if (e.node_ops.readlink) return Re.resolve(U.getPath(e.parent), e.node_ops.readlink(e));
					throw new U.ErrnoError(28);
				},
				stat: function(e, t) {
					if (e = U.lookupPath(e, { follow: !t }).node, !e) throw new U.ErrnoError(44);
					if (e.node_ops.getattr) return e.node_ops.getattr(e);
					throw new U.ErrnoError(63);
				},
				lstat: function(e) {
					return U.stat(e, !0);
				},
				chmod: function(e, t, n) {
					if (!(n = typeof e == "string" ? U.lookupPath(e, { follow: !n }).node : e).node_ops.setattr) throw new U.ErrnoError(63);
					n.node_ops.setattr(n, {
						mode: 4095 & t | -4096 & n.mode,
						timestamp: Date.now()
					});
				},
				lchmod: function(e, t) {
					U.chmod(e, t, !0);
				},
				fchmod: function(e, t) {
					e = U.getStreamChecked(e), U.chmod(e.node, t);
				},
				chown: function(e, t, n, r) {
					if (!(r = typeof e == "string" ? U.lookupPath(e, { follow: !r }).node : e).node_ops.setattr) throw new U.ErrnoError(63);
					r.node_ops.setattr(r, { timestamp: Date.now() });
				},
				lchown: function(e, t, n) {
					U.chown(e, t, n, !0);
				},
				fchown: function(e, t, n) {
					e = U.getStreamChecked(e), U.chown(e.node, t, n);
				},
				truncate: function(e, t) {
					if (t < 0) throw new U.ErrnoError(28);
					if (!(e = typeof e == "string" ? U.lookupPath(e, { follow: !0 }).node : e).node_ops.setattr) throw new U.ErrnoError(63);
					if (U.isDir(e.mode)) throw new U.ErrnoError(31);
					if (!U.isFile(e.mode)) throw new U.ErrnoError(28);
					var n = U.nodePermissions(e, "w");
					if (n) throw new U.ErrnoError(n);
					e.node_ops.setattr(e, {
						size: t,
						timestamp: Date.now()
					});
				},
				ftruncate: function(e, t) {
					if (e = U.getStreamChecked(e), !(2097155 & e.flags)) throw new U.ErrnoError(28);
					U.truncate(e.node, t);
				},
				utime: function(e, t, n) {
					e = U.lookupPath(e, { follow: !0 }).node, e.node_ops.setattr(e, { timestamp: Math.max(t, n) });
				},
				open: function(e, t, r) {
					if (e === "") throw new U.ErrnoError(44);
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
						e = z.normalize(e);
						try {
							var i = U.lookupPath(e, { follow: !(131072 & t) }).node;
						} catch {}
					}
					var a = !1;
					if (64 & t) {
						if (i) {
							if (128 & t) throw new U.ErrnoError(20);
						} else i = U.mknod(e, r, 0), a = !0;
					}
					if (!i) throw new U.ErrnoError(44);
					if (U.isChrdev(i.mode) && (t &= -513), 65536 & t && !U.isDir(i.mode)) throw new U.ErrnoError(54);
					if (!a && (r = U.mayOpen(i, t), r)) throw new U.ErrnoError(r);
					return 512 & t && !a && U.truncate(i, 0), t &= -131713, r = U.createStream({
						node: i,
						path: U.getPath(i),
						flags: t,
						seekable: !0,
						position: 0,
						stream_ops: i.stream_ops,
						ungotten: [],
						error: !1
					}), r.stream_ops.open && r.stream_ops.open(r), !m.logReadFiles || 1 & t || (U.readFiles ||= {}, e in U.readFiles) || (U.readFiles[e] = 1), r;
				},
				close: function(e) {
					if (U.isClosed(e)) throw new U.ErrnoError(8);
					e.getdents &&= null;
					try {
						e.stream_ops.close && e.stream_ops.close(e);
					} catch (e) {
						throw e;
					} finally {
						U.closeStream(e.fd);
					}
					e.fd = null;
				},
				isClosed: function(e) {
					return e.fd === null;
				},
				llseek: function(e, t, n) {
					if (U.isClosed(e)) throw new U.ErrnoError(8);
					if (!e.seekable || !e.stream_ops.llseek) throw new U.ErrnoError(70);
					if (n != 0 && n != 1 && n != 2) throw new U.ErrnoError(28);
					return e.position = e.stream_ops.llseek(e, t, n), e.ungotten = [], e.position;
				},
				read: function(e, t, n, r, i) {
					if (r < 0 || i < 0) throw new U.ErrnoError(28);
					if (U.isClosed(e) || (2097155 & e.flags) == 1) throw new U.ErrnoError(8);
					if (U.isDir(e.node.mode)) throw new U.ErrnoError(31);
					if (!e.stream_ops.read) throw new U.ErrnoError(28);
					var a = i !== void 0;
					if (a) {
						if (!e.seekable) throw new U.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.read(e, t, n, r, i), a || (e.position += t), t;
				},
				write: function(e, t, n, r, i, a) {
					if (r < 0 || i < 0) throw new U.ErrnoError(28);
					if (U.isClosed(e) || !(2097155 & e.flags)) throw new U.ErrnoError(8);
					if (U.isDir(e.node.mode)) throw new U.ErrnoError(31);
					if (!e.stream_ops.write) throw new U.ErrnoError(28);
					e.seekable && 1024 & e.flags && U.llseek(e, 0, 2);
					var o = i !== void 0;
					if (o) {
						if (!e.seekable) throw new U.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.write(e, t, n, r, i, a), o || (e.position += t), t;
				},
				allocate: function(e, t, n) {
					if (U.isClosed(e)) throw new U.ErrnoError(8);
					if (t < 0 || n <= 0) throw new U.ErrnoError(28);
					if (!(2097155 & e.flags)) throw new U.ErrnoError(8);
					if (!U.isFile(e.node.mode) && !U.isDir(e.node.mode)) throw new U.ErrnoError(43);
					if (!e.stream_ops.allocate) throw new U.ErrnoError(138);
					e.stream_ops.allocate(e, t, n);
				},
				mmap: function(e, t, n, r, i) {
					if (2 & r && !(2 & i) && (2097155 & e.flags) != 2 || (2097155 & e.flags) == 1) throw new U.ErrnoError(2);
					if (e.stream_ops.mmap) return e.stream_ops.mmap(e, t, n, r, i);
					throw new U.ErrnoError(43);
				},
				msync: function(e, t, n, r, i) {
					return e.stream_ops.msync ? e.stream_ops.msync(e, t, n, r, i) : 0;
				},
				munmap: function(e) {
					return 0;
				},
				ioctl: function(e, t, n) {
					if (e.stream_ops.ioctl) return e.stream_ops.ioctl(e, t, n);
					throw new U.ErrnoError(59);
				},
				readFile: function(e) {
					var t, n = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : {};
					if (n.flags = n.flags || 0, n.encoding = n.encoding || "binary", n.encoding !== "utf8" && n.encoding !== "binary") throw Error(`Invalid encoding type "${n.encoding}"`);
					var r = U.open(e, n.flags), e = U.stat(e).size, i = new Uint8Array(e);
					return U.read(r, i, 0, e, 0), n.encoding === "utf8" ? t = Oe(i, 0) : n.encoding === "binary" && (t = i), U.close(r), t;
				},
				writeFile: function(e, t) {
					var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : {}, e = (n.flags = n.flags || 577, U.open(e, n.flags, n.mode));
					if (typeof t == "string") {
						var r = new Uint8Array(Be(t) + 1), i = Ve(t, r, 0, r.length);
						U.write(e, r, 0, i, void 0, n.canOwn);
					} else {
						if (!ArrayBuffer.isView(t)) throw Error("Unsupported data type");
						U.write(e, t, 0, t.byteLength, void 0, n.canOwn);
					}
					U.close(e);
				},
				cwd: function() {
					return U.currentPath;
				},
				chdir: function(e) {
					if (e = U.lookupPath(e, { follow: !0 }), e.node === null) throw new U.ErrnoError(44);
					if (!U.isDir(e.node.mode)) throw new U.ErrnoError(54);
					var t = U.nodePermissions(e.node, "x");
					if (t) throw new U.ErrnoError(t);
					U.currentPath = e.path;
				},
				createDefaultDirectories: function() {
					U.mkdir("/tmp"), U.mkdir("/home"), U.mkdir("/home/web_user");
				},
				createDefaultDevices: function() {
					U.mkdir("/dev"), U.registerDevice(U.makedev(1, 3), {
						read: function() {
							return 0;
						},
						write: function(e, t, n, r, i) {
							return r;
						}
					}), U.mkdev("/dev/null", U.makedev(1, 3)), Ge.register(U.makedev(5, 0), Ge.default_tty_ops), Ge.register(U.makedev(6, 0), Ge.default_tty1_ops), U.mkdev("/dev/tty", U.makedev(5, 0)), U.mkdev("/dev/tty1", U.makedev(6, 0));
					function e() {
						return n === 0 && (n = Le(t).byteLength), t[--n];
					}
					var t = /* @__PURE__ */ new Uint8Array(1024), n = 0;
					U.createDevice("/dev", "random", e), U.createDevice("/dev", "urandom", e), U.mkdir("/dev/shm"), U.mkdir("/dev/shm/tmp");
				},
				createSpecialDirectories: function() {
					U.mkdir("/proc");
					var e = U.mkdir("/proc/self");
					U.mkdir("/proc/self/fd"), U.mount({ mount: function() {
						var t = U.createNode(e, "fd", 16895, 73);
						return t.node_ops = { lookup: function(e, t) {
							var n = U.getStreamChecked(+t), t = {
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
					m.stdin ? U.createDevice("/dev", "stdin", m.stdin) : U.symlink("/dev/tty", "/dev/stdin"), m.stdout ? U.createDevice("/dev", "stdout", null, m.stdout) : U.symlink("/dev/tty", "/dev/stdout"), m.stderr ? U.createDevice("/dev", "stderr", null, m.stderr) : U.symlink("/dev/tty1", "/dev/stderr"), U.open("/dev/stdin", 0), U.open("/dev/stdout", 1), U.open("/dev/stderr", 1);
				},
				ensureErrnoError: function() {
					U.ErrnoError || (U.ErrnoError = function(e, t) {
						this.name = "ErrnoError", this.node = t, this.setErrno = function(e) {
							this.errno = e;
						}, this.setErrno(e), this.message = "FS error";
					}, U.ErrnoError.prototype = /* @__PURE__ */ Error(), U.ErrnoError.prototype.constructor = U.ErrnoError, [44].forEach(function(e) {
						U.genericErrors[e] = new U.ErrnoError(e), U.genericErrors[e].stack = "<generic error, no stack>";
					}));
				},
				staticInit: function() {
					U.ensureErrnoError(), U.nameTable = Array(4096), U.mount(B, {}, "/"), U.createDefaultDirectories(), U.createDefaultDevices(), U.createSpecialDirectories(), U.filesystems = {
						MEMFS: B,
						NODEFS: H,
						WORKERFS: qe
					};
				},
				init: function(e, t, n) {
					U.init.initialized = !0, U.ensureErrnoError(), m.stdin = e || m.stdin, m.stdout = t || m.stdout, m.stderr = n || m.stderr, U.createStandardStreams();
				},
				quit: function() {
					U.init.initialized = !1;
					for (var e = 0; e < U.streams.length; e++) {
						var t = U.streams[e];
						t && U.close(t);
					}
				},
				findObject: function(e, t) {
					return e = U.analyzePath(e, t), e.exists ? e.object : null;
				},
				analyzePath: function(e, t) {
					try {
						e = (r = U.lookupPath(e, { follow: !t })).path;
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
						var r = U.lookupPath(e, { parent: !0 });
						n.parentExists = !0, n.parentPath = r.path, n.parentObject = r.node, n.name = z.basename(e), r = U.lookupPath(e, { follow: !t }), n.exists = !0, n.path = r.path, n.object = r.node, n.name = r.node.name, n.isRoot = r.path === "/";
					} catch (e) {
						n.error = e.errno;
					}
					return n;
				},
				createPath: function(e, t, n, r) {
					e = typeof e == "string" ? e : U.getPath(e);
					for (var i = t.split("/").reverse(); i.length;) {
						var a = i.pop();
						if (a) {
							var o = z.join2(e, a);
							try {
								U.mkdir(o);
							} catch {}
							e = o;
						}
					}
					return o;
				},
				createFile: function(e, t, n, r, i) {
					return e = z.join2(typeof e == "string" ? e : U.getPath(e), t), t = We(r, i), U.create(e, t);
				},
				createDataFile: function(e, t, n, r, i, a) {
					var o = t, t = (e && (e = typeof e == "string" ? e : U.getPath(e), o = t ? z.join2(e, t) : e), We(r, i)), e = U.create(o, t);
					if (n) {
						if (typeof n == "string") {
							for (var s = Array(n.length), c = 0, l = n.length; c < l; ++c) s[c] = n.charCodeAt(c);
							n = s;
						}
						U.chmod(e, 146 | t), r = U.open(e, 577), U.write(r, n, 0, n.length, 0, a), U.close(r), U.chmod(e, t);
					}
				},
				createDevice: function(e, t, n, r) {
					var e = z.join2(typeof e == "string" ? e : U.getPath(e), t), t = We(!!n, !!r), i = (U.createDevice.major || (U.createDevice.major = 64), U.makedev(U.createDevice.major++, 0));
					return U.registerDevice(i, {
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
									throw new U.ErrnoError(29);
								}
								if (o === void 0 && s === 0) throw new U.ErrnoError(6);
								if (o == null) break;
								s++, t[r + c] = o;
							}
							return s && (e.node.timestamp = Date.now()), s;
						},
						write: function(e, t, n, i, a) {
							for (var o = 0; o < i; o++) try {
								r(t[n + o]);
							} catch {
								throw new U.ErrnoError(29);
							}
							return i && (e.node.timestamp = Date.now()), o;
						}
					}), U.mkdev(e, t, i);
				},
				forceLoadFile: function(e) {
					if (e.isDevice || e.isFolder || e.link || e.contents) return !0;
					if (typeof XMLHttpRequest < "u") throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
					if (!b) throw Error("Cannot load without read() or XMLHttpRequest.");
					try {
						e.contents = He(b(e.url), !0), e.usedBytes = e.contents.length;
					} catch {
						throw new U.ErrnoError(29);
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
								if (i.open("GET", n, !1), r !== a && i.setRequestHeader("Range", "bytes=" + e + "-" + t), i.responseType = "arraybuffer", i.overrideMimeType && i.overrideMimeType("text/plain; charset=x-user-defined"), i.send(null), 200 <= i.status && i.status < 300 || i.status === 304) return i.response === void 0 ? He(i.responseText || "", !0) : new Uint8Array(i.response || []);
								throw Error("Couldn't load " + n + ". Status: " + i.status);
							}(t, i)), o.chunks[e] === void 0) throw Error("doXHR failed!");
							return o.chunks[e];
						}), !e && r || (a = r = 1, r = this.getter(0).length, a = r, se("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = r, this._chunkSize = a, this.lengthKnown = !0;
					}, typeof XMLHttpRequest < "u") {
						if (!D) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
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
					var s = U.createFile(e, t, o, r, i), c = (o.contents ? s.contents = o.contents : o.url && (s.contents = null, s.url = o.url), Object.defineProperties(s, { usedBytes: { get: function() {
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
							return U.forceLoadFile(s), t.apply(null, arguments);
						};
					}), c.read = function(e, t, n, r, i) {
						return U.forceLoadFile(s), l(e, t, n, r, i);
					}, c.mmap = function(e, t, n, r, i) {
						U.forceLoadFile(s);
						var a = Ue(t);
						if (a) return l(e, ne, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new U.ErrnoError(48);
					}, s.stream_ops = c, s;
				}
			}, W = {
				DEFAULT_POLLMASK: 5,
				calculateAt: function(e, t, n) {
					if (z.isAbs(t)) return t;
					if (e = e === -100 ? U.cwd() : W.getStreamFromFD(e).path, t.length != 0) return z.join2(e, t);
					if (n) return e;
					throw new U.ErrnoError(44);
				},
				doStat: function(e, t, n) {
					try {
						var r = e(t);
					} catch (e) {
						if (e && e.node && z.normalize(t) !== z.normalize(U.getPath(e.node))) return -54;
						throw e;
					}
					A[n >> 2] = r.dev, A[n + 4 >> 2] = r.mode, j[n + 8 >> 2] = r.nlink, A[n + 12 >> 2] = r.uid, A[n + 16 >> 2] = r.gid, A[n + 20 >> 2] = r.rdev, F = [r.size >>> 0, (P = r.size, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[n + 24 >> 2] = F[0], A[n + 28 >> 2] = F[1], A[n + 32 >> 2] = 4096, A[n + 36 >> 2] = r.blocks;
					var e = r.atime.getTime(), t = r.mtime.getTime(), i = r.ctime.getTime();
					return F = [Math.floor(e / 1e3) >>> 0, (P = Math.floor(e / 1e3), 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[n + 40 >> 2] = F[0], A[n + 44 >> 2] = F[1], j[n + 48 >> 2] = e % 1e3 * 1e3, F = [Math.floor(t / 1e3) >>> 0, (P = Math.floor(t / 1e3), 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[n + 56 >> 2] = F[0], A[n + 60 >> 2] = F[1], j[n + 64 >> 2] = t % 1e3 * 1e3, F = [Math.floor(i / 1e3) >>> 0, (P = Math.floor(i / 1e3), 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[n + 72 >> 2] = F[0], A[n + 76 >> 2] = F[1], j[n + 80 >> 2] = i % 1e3 * 1e3, F = [r.ino >>> 0, (P = r.ino, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[n + 88 >> 2] = F[0], A[n + 92 >> 2] = F[1], 0;
				},
				doMsync: function(e, t, n, r, i) {
					if (!U.isFile(t.node.mode)) throw new U.ErrnoError(43);
					if (2 & r) return 0;
					e = re.slice(e, e + n), U.msync(t, e, i, n, r);
				},
				varargs: void 0,
				get: function() {
					var e = A[W.varargs >> 2];
					return W.varargs += 4, e;
				},
				getp: function() {
					return W.get();
				},
				getStr: function(e) {
					return I(e);
				},
				getStreamFromFD: function(e) {
					return U.getStreamChecked(e);
				}
			};
			function Je(e, t) {
				return t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 4294967296 * t : NaN;
			}
			function Ye(e) {
				A[jt() >> 2] = e;
			}
			var Xe = function(e, t, n) {
				return Ve(e, re, t, n);
			}, Ze = {
				BUCKET_BUFFER_SIZE: 8192,
				mount: function(e) {
					return U.createNode(null, "/", 16895, 0);
				},
				createPipe: function() {
					var e = {
						buckets: [],
						refcnt: 2
					}, t = (e.buckets.push({
						buffer: new Uint8Array(Ze.BUCKET_BUFFER_SIZE),
						offset: 0,
						roffset: 0
					}), Ze.nextname()), n = Ze.nextname(), r = U.createNode(Ze.root, t, 4096, 0), i = U.createNode(Ze.root, n, 4096, 0), e = (r.pipe = e, i.pipe = e, U.createStream({
						path: t,
						node: r,
						flags: 0,
						seekable: !1,
						stream_ops: Ze.stream_ops
					})), t = (r.stream = e, U.createStream({
						path: n,
						node: i,
						flags: 1,
						seekable: !1,
						stream_ops: Ze.stream_ops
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
						if (o == 0) throw new U.ErrnoError(6);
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
							buffer: new Uint8Array(Ze.BUCKET_BUFFER_SIZE),
							offset: 0,
							roffset: 0
						}, a.buckets.push(t)) : t = a.buckets[a.buckets.length - 1], ue(t.offset <= Ze.BUCKET_BUFFER_SIZE), n = Ze.BUCKET_BUFFER_SIZE - t.offset, e <= n) t.buffer.set(o, t.offset), t.offset += e;
						else {
							0 < n && (t.buffer.set(o.subarray(0, n), t.offset), t.offset += n, o = o.subarray(n, o.byteLength));
							for (var s = o.byteLength / Ze.BUCKET_BUFFER_SIZE | 0, r = o.byteLength % Ze.BUCKET_BUFFER_SIZE, c = 0; c < s; c++) {
								var l = {
									buffer: new Uint8Array(Ze.BUCKET_BUFFER_SIZE),
									offset: Ze.BUCKET_BUFFER_SIZE,
									roffset: 0
								};
								a.buckets.push(l), l.buffer.set(o.subarray(0, Ze.BUCKET_BUFFER_SIZE)), o = o.subarray(Ze.BUCKET_BUFFER_SIZE, o.byteLength);
							}
							0 < r && (l = {
								buffer: new Uint8Array(Ze.BUCKET_BUFFER_SIZE),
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
					return Ze.nextname.current || (Ze.nextname.current = 0), "pipe[" + Ze.nextname.current++ + "]";
				}
			};
			function Qe(e) {
				return j[e >> 2] + 4294967296 * A[e + 4 >> 2];
			}
			function $e(e) {
				return (et(e.getFullYear()) ? tt : nt)[e.getMonth()] + e.getDate() - 1;
			}
			var et = function(e) {
				return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
			}, tt = [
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
			], nt = [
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
			function rt(e) {
				var t = Be(e) + 1, n = Mt(t);
				return n && Xe(e, n, t), n;
			}
			function it() {
				return 2147483648;
			}
			function at() {
				if (!at.strings) {
					var e = {
						USER: "web_user",
						LOGNAME: "web_user",
						PATH: "/",
						PWD: "/",
						HOME: "/home/web_user",
						LANG: ((typeof navigator > "u" ? "undefined" : n(navigator)) == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
						_: dt()
					};
					for (t in ut) ut[t] === void 0 ? delete e[t] : e[t] = ut[t];
					var t, r = [];
					for (t in e) r.push(`${t}=${e[t]}`);
					at.strings = r;
				}
				return at.strings;
			}
			function ot(e) {
				var t;
				pt() || ((t = m.onExit) != null && t.call(m, e), le = !0), T(e, new Te(e));
			}
			function st(e, t) {
				ot(e);
			}
			var ct = it, lt = function() {
				return performance.now();
			}, ut = {}, dt = function() {
				return w || "./this.program";
			}, ft = 0, pt = function() {
				return De || 0 < ft;
			};
			function mt(e, t, n, r) {
				for (var i = 0, a = 0; a < n; a++) {
					var o = j[t >> 2], s = j[t + 4 >> 2], o = (t += 8, U.read(e, ne, o, s, r));
					if (o < 0) return -1;
					if (i += o, o < s) break;
					r !== void 0 && (r += o);
				}
				return i;
			}
			function ht(e, t) {
				ne.set(e, t);
			}
			function gt(e, t, n, r) {
				var i = j[r + 40 >> 2], a = {
					tm_sec: A[r >> 2],
					tm_min: A[r + 4 >> 2],
					tm_hour: A[r + 8 >> 2],
					tm_mday: A[r + 12 >> 2],
					tm_mon: A[r + 16 >> 2],
					tm_year: A[r + 20 >> 2],
					tm_wday: A[r + 24 >> 2],
					tm_yday: A[r + 28 >> 2],
					tm_isdst: A[r + 32 >> 2],
					tm_gmtoff: A[r + 36 >> 2],
					tm_zone: i ? I(i) : ""
				}, o = I(n), s = {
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
							var r = et(n.getFullYear()), i = n.getMonth(), r = (r ? Ct : wt)[i];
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
						}(et(e.tm_year + 1900) ? Ct : wt, e.tm_mon - 1), 3);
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
						return (e.tm_wday + 371 - e.tm_yday - 2) % 7 <= 2 && n++, n ? n != 53 || (t = (e.tm_wday + 371 - e.tm_yday) % 7) == 4 || t == 3 && et(e.tm_year) || (n = 1) : (n = 52, ((t = (e.tm_wday + 7 - e.tm_yday - 1) % 7) == 4 || t == 5 && et(e.tm_year % 400 - 1)) && n++), d(n, 2);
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
				return (r = He(o = o.replace(/\0\0/g, "%"), !1)).length > t ? 0 : (ht(r, e), r.length - 1);
			}
			function _t(e) {
				return m["_" + e];
			}
			function vt(e, t, n, r, i) {
				var a = {
					string: function(e) {
						var t, n, r = 0;
						return e != null && e !== 0 && (t = Be(e = e) + 1, n = Ft(t), Xe(e, n, t), r = n), r;
					},
					array: function(e) {
						var t = Ft(e.length);
						return ht(e, t), t;
					}
				}, e = _t(e), o = [], s = 0;
				if (r) for (var c = 0; c < r.length; c++) {
					var l = a[n[c]];
					l ? (s === 0 && (s = q()), o[c] = l(r[c])) : o[c] = r[c];
				}
				return e = e = e.apply(null, o), s !== 0 && J(s), e = e, t === "string" ? I(e) : t === "boolean" ? !!e : e;
			}
			function yt(e, t) {
				ke.set(e, t), je[e] = ke.get(e);
			}
			function bt(e, t, n, r) {
				this.parent = e ||= this, this.mount = e.mount, this.mounted = null, this.id = U.nextInode++, this.name = t, this.mode = n, this.node_ops = {}, this.stream_ops = {}, this.rdev = r;
			}
			var xt, St, Ct = [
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
			], wt = [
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
			], Tt = function(e, t) {
				e < 128 ? t.push(e) : t.push(e % 128 | 128, e >> 7);
			}, Et = function(e) {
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
			}, Dt = function(e, t) {
				var n = e.slice(0, 1), r = e.slice(1), i = {
					i: 127,
					p: 127,
					j: 126,
					f: 125,
					d: 124,
					e: 111
				};
				t.push(96), Tt(r.length, t);
				for (var a = 0; a < r.length; ++a) t.push(i[r[a]]);
				n == "v" ? t.push(0) : t.push(1, i[n]);
			}, Ot = function(e, t) {
				if (xt) for (var n = e; n < e + t; n++) {
					var r = L(n);
					r && xt.set(r, n);
				}
			}, kt = [], At = (Object.defineProperties(bt.prototype, {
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
					return U.isDir(this.mode);
				} },
				isDevice: { get: function() {
					return U.isChrdev(this.mode);
				} }
			}), U.FSNode = bt, U.createPreloadedFile = function(e, t, n, r, i, a, o, s, c, l) {
				var u, d, f, p, m, h = t ? Re.resolve(z.join2(e, t)) : e;
				function g(n) {
					function u(n) {
						l?.(), s || U.createDataFile(e, t, n, r, i, c), a?.(), ve();
					}
					var d = n, f = h, p = u, m = function() {
						o?.(), ve();
					}, g;
					typeof Browser < "u" && Browser.init(), g = !1, Ke.forEach(function(e) {
						g || e.canHandle(f) && (e.handle(d, f, p, m), g = !0);
					}), g || u(n);
				}
				N(), typeof n == "string" ? (u = n, d = function(e) {
					g(e);
				}, f = o, m = p ? "" : `al ${u}`, S(u, function(e) {
					ue(e, `Loading data file "${u}" failed (no arrayBuffer).`), d(new Uint8Array(e)), m && ve();
				}, function(e) {
					if (!f) throw `Loading data file "${u}" failed.`;
					f();
				}), m && N()) : g(n);
			}, U.staticInit(), m.FS_createPath = U.createPath, m.FS_createDataFile = U.createDataFile, m.FS_createPreloadedFile = U.createPreloadedFile, m.FS_unlink = U.unlink, m.FS_createLazyFile = U.createLazyFile, m.FS_createDevice = U.createDevice, O && H.staticInit(), {
				y: function(e, t, n, r) {
					ye(`Assertion failed: ${I(e)}, at: ` + [
						t ? I(t) : "unknown filename",
						n,
						r ? I(r) : "unknown function"
					]);
				},
				Ke: function(e, t) {
					return L(e)(t);
				},
				p: function(e) {
					return e = new Pe(e), e.get_caught() || (e.set_caught(!0), Me--), e.set_rethrown(!1), R.push(e), It(e.excPtr), e.get_exception_ptr();
				},
				v: function() {
					K(0, 0);
					var e = R.pop();
					Lt(e.excPtr), Ne = 0;
				},
				a: function() {
					return Fe([]);
				},
				i: function(e) {
					return Fe([e]);
				},
				x: function(e, t) {
					return Fe([e, t]);
				},
				Ab: function() {
					var e = R.pop(), t = (e || ye("no exception to throw"), e.excPtr);
					throw e.get_rethrown() || (R.push(e), e.set_rethrown(!0), e.set_caught(!1), Me++), Ne = t;
				},
				B: function(e, t, n) {
					throw new Pe(e).init(t, n), Me++, Ne = e;
				},
				xc: function() {
					return Me;
				},
				e: function(e) {
					throw Ne ||= e;
				},
				ic: function(e, t) {
					try {
						return e = W.getStr(e), U.chmod(e, t), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				af: function(e, t, n) {
					try {
						var r, i = W.getStreamFromFD(e);
						return i.fd === t ? -28 : ((r = U.getStream(t)) && U.close(r), U.createStream(i, t).fd);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				qc: function(e, t, n, r) {
					try {
						var i, a;
						return t = W.getStr(t), t = W.calculateAt(e, t), -8 & n ? -28 : (i = U.lookupPath(t, { follow: !0 }).node) ? (a = "", 4 & n && (a += "r"), 2 & n && (a += "w"), 1 & n && (a += "x"), a && U.nodePermissions(i, a) ? -2 : 0) : -44;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Rd: function(e, t, n, r, i, a) {
					var o, n = Je(n, r), r = Je(i, a);
					try {
						return isNaN(n) ? 61 : (o = W.getStreamFromFD(e), U.allocate(o, n, r), 0);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				jc: function(e, t) {
					try {
						return U.fchmod(e, t), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				hc: function(e, t, n) {
					try {
						return U.fchown(e, t, n), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ua: function(e, t, n) {
					W.varargs = n;
					try {
						var r = W.getStreamFromFD(e);
						switch (t) {
							case 0:
								if ((i = W.get()) < 0) return -28;
								for (; U.streams[i];) i++;
								return U.createStream(r, i).fd;
							case 1:
							case 2: return 0;
							case 3: return r.flags;
							case 4:
								var i = W.get();
								return r.flags |= i, 0;
							case 5: return i = W.getp(), ie[i + 0 >> 1] = 2, 0;
							case 6:
							case 7: return 0;
							case 16:
							case 8: return -28;
							case 9: return Ye(28), -1;
							default: return -28;
						}
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				lc: function(e) {
					try {
						return W.getStreamFromFD(e), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				je: function(e, t) {
					try {
						var n = W.getStreamFromFD(e);
						return W.doStat(U.stat, n.path, t);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				be: function(e, t, n) {
					t = Je(t, n);
					try {
						return isNaN(t) ? 61 : (U.ftruncate(e, t), 0);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				yc: function(e, t) {
					try {
						var n, r;
						return t === 0 ? -28 : (n = U.cwd(), t < (r = Be(n) + 1) ? -68 : (Xe(n, e, t), r));
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				sc: function(e, t, n) {
					try {
						for (var r = W.getStreamFromFD(e), i = (r.getdents ||= U.readdir(r.path), 0), a = U.llseek(r, 0, 1), o = Math.floor(a / 280); o < r.getdents.length && i + 280 <= n;) {
							var s, c, l, u = r.getdents[o];
							c = u === "." ? (s = r.node.id, 4) : u === ".." ? (s = U.lookupPath(r.path, { parent: !0 }).node.id, 4) : (s = (l = U.lookupNode(r.node, u)).id, U.isChrdev(l.mode) ? 2 : U.isDir(l.mode) ? 4 : U.isLink(l.mode) ? 10 : 8), F = [s >>> 0, (P = s, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[t + i >> 2] = F[0], A[t + i + 4 >> 2] = F[1], F = [280 * (o + 1) >>> 0, (P = 280 * (o + 1), 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[t + i + 8 >> 2] = F[0], A[t + i + 12 >> 2] = F[1], ie[t + i + 16 >> 1] = 280, ne[t + i + 18 | 0] = c, Xe(u, t + i + 19, 256), i += 280, o += 1;
						}
						return U.llseek(r, 280 * o, 0), i;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ue: function(e, t, n) {
					W.varargs = n;
					try {
						var r, i = W.getStreamFromFD(e);
						switch (t) {
							case 21509: return i.tty ? 0 : -59;
							case 21505:
								if (!i.tty) return -59;
								if (i.tty.ops.ioctl_tcgets) {
									var a = i.tty.ops.ioctl_tcgets(i), o = W.getp();
									A[o >> 2] = a.c_iflag || 0, A[o + 4 >> 2] = a.c_oflag || 0, A[o + 8 >> 2] = a.c_cflag || 0, A[o + 12 >> 2] = a.c_lflag || 0;
									for (var s = 0; s < 32; s++) ne[o + s + 17 | 0] = a.c_cc[s] || 0;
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
									for (var o = W.getp(), c = A[o >> 2], l = A[o + 4 >> 2], u = A[o + 8 >> 2], d = A[o + 12 >> 2], f = [], s = 0; s < 32; s++) f.push(ne[o + s + 17 | 0]);
									return i.tty.ops.ioctl_tcsets(i.tty, t, {
										c_iflag: c,
										c_oflag: l,
										c_cflag: u,
										c_lflag: d,
										c_cc: f
									});
								}
								return 0;
							case 21519: return i.tty ? (o = W.getp(), A[o >> 2] = 0) : -59;
							case 21520: return i.tty ? -28 : -59;
							case 21531: return o = W.getp(), U.ioctl(i, t, o);
							case 21523: return i.tty ? (i.tty.ops.ioctl_tiocgwinsz && (r = i.tty.ops.ioctl_tiocgwinsz(i.tty), o = W.getp(), ie[o >> 1] = r[0], ie[o + 2 >> 1] = r[1]), 0) : -59;
							case 21524:
							case 21515: return i.tty ? 0 : -59;
							default: return -28;
						}
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Fd: function(e, t) {
					try {
						return e = W.getStr(e), W.doStat(U.lstat, e, t);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				uc: function(e, t, n) {
					try {
						return t = W.getStr(t), t = W.calculateAt(e, t), (t = z.normalize(t))[t.length - 1] === "/" && (t = t.substr(0, t.length - 1)), U.mkdir(t, n, 0), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Qd: function(e, t, n, r) {
					try {
						t = W.getStr(t);
						var i = 256 & r, a = 4096 & r;
						return r &= -6401, t = W.calculateAt(e, t, a), W.doStat(i ? U.lstat : U.stat, t, n);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Sb: function(e, t, n, r) {
					W.varargs = r;
					try {
						t = W.getStr(t), t = W.calculateAt(e, t);
						var i = r ? W.get() : 0;
						return U.open(t, n, i).fd;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				bf: function(e) {
					try {
						if (e == 0) throw new U.ErrnoError(21);
						var t = Ze.createPipe();
						return A[e >> 2] = t.readable_fd, A[e + 4 >> 2] = t.writable_fd, 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				gc: function(e, t, n, r) {
					try {
						var i, a, o;
						return t = W.getStr(t), t = W.calculateAt(e, t), r <= 0 ? -28 : (i = U.readlink(t), a = Math.min(r, Be(i)), o = ne[n + a], Xe(i, n, r + 1), ne[n + a] = o, a);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				vc: function(e, t, n, r) {
					try {
						return t = W.getStr(t), r = W.getStr(r), t = W.calculateAt(e, t), r = W.calculateAt(n, r), U.rename(t, r), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				tc: function(e) {
					try {
						return e = W.getStr(e), U.rmdir(e), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				$d: function(e, t) {
					try {
						return e = W.getStr(e), W.doStat(U.stat, e, t);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				rc: function(e, t, n) {
					try {
						return e = W.getStr(e), A[n + 4 >> 2] = 4096, A[n + 40 >> 2] = 4096, A[n + 8 >> 2] = 1e6, A[n + 12 >> 2] = 5e5, A[n + 16 >> 2] = 5e5, A[n + 20 >> 2] = U.nextInode, A[n + 24 >> 2] = 1e6, A[n + 28 >> 2] = 42, A[n + 44 >> 2] = 2, A[n + 36 >> 2] = 255, 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				wc: function(e, t, n) {
					try {
						return t = W.getStr(t), t = W.calculateAt(e, t), n === 0 ? U.unlink(t) : n === 512 ? U.rmdir(t) : ye("Invalid flags passed to unlinkat"), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				kc: function(e, t, n, r) {
					try {
						var i, a;
						return t = W.getStr(t), t = W.calculateAt(e, t, !0), a = n ? (i = 1e3 * Qe(n) + A[n + 8 >> 2] / 1e6, 1e3 * Qe(n += 16) + A[n + 8 >> 2] / 1e6) : i = Date.now(), U.utime(t, i, a), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Ie: function() {
					return 1;
				},
				Le: function() {
					De = !1, ft = 0;
				},
				Ue: function() {
					throw 1 / 0;
				},
				ge: function(e, t, n) {
					var e = Je(e, t), t = /* @__PURE__ */ new Date(1e3 * e), e = (A[n >> 2] = t.getSeconds(), A[n + 4 >> 2] = t.getMinutes(), A[n + 8 >> 2] = t.getHours(), A[n + 12 >> 2] = t.getDate(), A[n + 16 >> 2] = t.getMonth(), A[n + 20 >> 2] = t.getFullYear() - 1900, A[n + 24 >> 2] = t.getDay(), 0 | $e(t)), e = (A[n + 28 >> 2] = e, A[n + 36 >> 2] = -60 * t.getTimezoneOffset(), new Date(t.getFullYear(), 0, 1)), r = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), e = e.getTimezoneOffset(), t = 0 | (r != e && t.getTimezoneOffset() == Math.min(e, r));
					A[n + 32 >> 2] = t;
				},
				he: function(e) {
					t = new Date(A[e + 20 >> 2] + 1900, A[e + 16 >> 2], A[e + 12 >> 2], A[e + 8 >> 2], A[e + 4 >> 2], A[e >> 2], 0), n = A[e + 32 >> 2], r = t.getTimezoneOffset(), o = new Date(t.getFullYear(), 0, 1), i = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), o = o.getTimezoneOffset(), a = Math.min(o, i), n < 0 ? A[e + 32 >> 2] = Number(i != o && a == r) : 0 < n != (a == r) && (o = Math.max(o, i), i = 0 < n ? a : o, t.setTime(t.getTime() + 6e4 * (i - r))), A[e + 24 >> 2] = t.getDay(), n = 0 | $e(t), A[e + 28 >> 2] = n, A[e >> 2] = t.getSeconds(), A[e + 4 >> 2] = t.getMinutes(), A[e + 8 >> 2] = t.getHours(), A[e + 12 >> 2] = t.getDate(), A[e + 16 >> 2] = t.getMonth(), A[e + 20 >> 2] = t.getYear(), a = t.getTime();
					var t, n, r, i, a, o = isNaN(a) ? (Ye(61), -1) : a / 1e3;
					return Pt((P = o, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)), o >>> 0;
				},
				Od: function(e, t, n, r, i, a, o, s) {
					var c, l, u, i = Je(i, a);
					try {
						return isNaN(i) ? 61 : (c = W.getStreamFromFD(r), u = (l = U.mmap(c, e, i, t, n)).ptr, A[o >> 2] = l.allocated, j[s >> 2] = u, 0);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Pd: function(e, t, n, r, i, a, o) {
					a = Je(a, o);
					try {
						if (isNaN(a)) return 61;
						var s = W.getStreamFromFD(i);
						2 & n && W.doMsync(e, s, t, r, a), U.munmap(s);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ud: function(e, t, n) {
					var r = (/* @__PURE__ */ new Date()).getFullYear(), i = new Date(r, 0, 1), r = new Date(r, 6, 1), a = i.getTimezoneOffset(), o = r.getTimezoneOffset(), s = Math.max(a, o);
					function c(e) {
						return e = e.toTimeString().match(/\(([A-Za-z ]+)\)$/), e ? e[1] : "GMT";
					}
					j[e >> 2] = 60 * s, A[t >> 2] = Number(a != o), e = c(i), s = c(r), t = rt(e), i = rt(s), o < a ? (j[n >> 2] = t, j[n + 4 >> 2] = i) : (j[n >> 2] = i, j[n + 4 >> 2] = t);
				},
				_: function() {
					ye("");
				},
				$a: function() {
					return Date.now();
				},
				Oe: ct,
				ob: lt,
				De: function(e, t, n) {
					return re.copyWithin(e, t, t + n);
				},
				ff: function(e) {
					var t = re.length, n = (e >>>= 0, it());
					if (!(n < e)) for (var r, i = 1; i <= 4; i *= 2) {
						var a = t * (1 + .2 / i), a = Math.min(a, e + 100663296);
						if (function(e) {
							e = (e - te.buffer.byteLength + 65535) / 65536;
							try {
								return te.grow(e), de(), 1;
							} catch {}
						}(Math.min(n, (a = Math.max(e, a)) + ((r = 65536) - a % r) % r))) return !0;
					}
					return !1;
				},
				nc: function(e, t) {
					var n = 0;
					return at().forEach(function(r, i) {
						for (var a = t + n, o = (j[e + 4 * i >> 2] = a, r), s = a, c = 0; c < o.length; ++c) ne[s++ | 0] = o.charCodeAt(c);
						ne[s | 0] = 0, n += r.length + 1;
					}), 0;
				},
				oc: function(e, t) {
					var n = at(), r = (j[e >> 2] = n.length, 0);
					return n.forEach(function(e) {
						return r += e.length + 1;
					}), j[t >> 2] = r, 0;
				},
				wa: st,
				Sa: function(e) {
					try {
						var t = W.getStreamFromFD(e);
						return U.close(t), 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Yb: function(e, t) {
					try {
						var n = W.getStreamFromFD(e), r = n.tty ? 2 : U.isDir(n.mode) ? 3 : U.isLink(n.mode) ? 7 : 4;
						return ne[t | 0] = r, ie[t + 2 >> 1] = 0, F = [0, (P = 0, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[t + 8 >> 2] = F[0], A[t + 12 >> 2] = F[1], F = [0, (P = 0, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[t + 16 >> 2] = F[0], A[t + 20 >> 2] = F[1], 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ae: function(e, t, n, r, i, a) {
					var o, s, r = Je(r, i);
					try {
						return isNaN(r) ? 61 : (o = W.getStreamFromFD(e), s = mt(o, t, n, r), j[a >> 2] = s, 0);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Gb: function(e, t, n, r) {
					try {
						var i = mt(W.getStreamFromFD(e), t, n);
						return j[r >> 2] = i, 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ie: function(e, t, n, r, i) {
					var a, t = Je(t, n);
					try {
						return isNaN(t) ? 61 : (a = W.getStreamFromFD(e), U.llseek(a, t, r), F = [a.position >>> 0, (P = a.position, 1 <= +Math.abs(P) ? 0 < P ? Math.floor(P / 4294967296) >>> 0 : ~~+Math.ceil((P - (~~P >>> 0)) / 4294967296) >>> 0 : 0)], A[i >> 2] = F[0], A[i + 4 >> 2] = F[1], a.getdents && t === 0 && r === 0 && (a.getdents = null), 0);
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				sb: function(e, t, n, r) {
					try {
						var i = function(e, t, n, r) {
							for (var i = 0, a = 0; a < n; a++) {
								var o = j[t >> 2], s = j[t + 4 >> 2], o = (t += 8, U.write(e, ne, o, s, r));
								if (o < 0) return -1;
								i += o, r !== void 0 && (r += o);
							}
							return i;
						}(W.getStreamFromFD(e), t, n);
						return j[r >> 2] = i, 0;
					} catch (e) {
						if (U === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				df: function(e, t) {
					return Le(re.subarray(e, e + t)), 0;
				},
				ac: function(e, t) {
					var n = q();
					try {
						return L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				cb: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				rb: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				We: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				m: function(e, t) {
					var n = q();
					try {
						return L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				X: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				u: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Aa: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				A: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				D: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ja: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				qa: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Zb: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Hb: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ua: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ma: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				t: function(e) {
					var t = q();
					try {
						return L(e)();
					} catch (e) {
						if (J(t), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ia: function(e, t) {
					var n = q();
					try {
						return L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				xe: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ha: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ma: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ve: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w) {
					var T = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w);
					} catch (e) {
						if (J(T), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ha: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				L: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				T: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				b: function(e, t) {
					var n = q();
					try {
						return L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				z: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Q: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				S: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				O: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Z: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ca: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ra: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ya: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ge: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				tb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Te: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Me: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b) {
					var x = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b);
					} catch (e) {
						if (J(x), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				$b: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				_a: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Da: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ya: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Wb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				w: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ee: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				c: function(e, t, n) {
					var r = q();
					try {
						return L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				E: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Vb: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				fa: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ea: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				La: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				hb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (J(v), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ob: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Rb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ub: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				md: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return Cn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Xe: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Tb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ce: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				pa: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Qa: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				V: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ab: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Pb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				_b: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				d: function(e, t, n, r) {
					var i = q();
					try {
						return L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Y: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				re: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				mb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (J(g), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ia: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Mb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Nb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ne: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Fa: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				pb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				k: function(e, t, n, r, i) {
					var a = q();
					try {
						return L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ba: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Se: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ib: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				pe: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Lb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				aa: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ef: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ub: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				n: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Wa: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Fb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ae: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (J(v), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Be: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (J(g), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				_e: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				se: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ka: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Pa: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				s: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Fe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				le: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Re: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (J(_), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				te: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ve: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				F: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				oe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Cb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (J(_), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				we: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				H: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Pe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Je: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Kb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				M: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ba: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ea: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				la: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ke: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ca: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				gb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Oa: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (J(g), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				pc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (J(y), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = q();
					try {
						return L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (J(b), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				zc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = q();
					try {
						return dr(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (J(v), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				hd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = q();
					try {
						return An(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (J(y), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				yd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = q();
					try {
						return _n(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (J(b), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				zd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = q();
					try {
						return vn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (J(g), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = q();
					try {
						return sr(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (J(_), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Oc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return $n(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Xc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						return Wn(e, t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Yc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						return Un(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Qc: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return Zn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				wd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return En(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Uc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return qn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				sd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return nn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				vd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return wn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Gc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return $t(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Cd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return On(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Sd: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return X(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Kd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return fn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Nc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return er(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Bd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return yn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Rc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return Jn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Vc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return Kn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				qd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return Kt(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ld: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return an(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				gd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return jn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				td: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return cn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Xd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return Zt(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Yd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return Y(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Wd: function(e, t, n, r, i) {
					var a = q();
					try {
						return Yt(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				rd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return qt(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Dc: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return cr(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				pd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return xn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ad: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return Rn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Hd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						return Bn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Jd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return mn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ad: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						return bn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				_c: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return zn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				cd: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						return In(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Wc: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						return Gn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				id: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return kn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Zd: function(e, t, n, r) {
					var i = q();
					try {
						return Wt(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Pc: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return Qn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				_d: function(e, t, n, r, i) {
					var a = q();
					try {
						return Ht(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				nd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return tn(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Vd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return Xt(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Bb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return Mn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ac: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return Gt(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Jc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						return ir(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Dd: function(e, t, n) {
					var r = q();
					try {
						return on(e, t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ud: function(e, t, n, r) {
					var i = q();
					try {
						return Jt(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Td: function(e) {
					var t = q();
					try {
						return Qt(e);
					} catch (e) {
						if (J(t), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				de: function(e, t) {
					var n = q();
					try {
						return Ut(e, t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ce: function(e, t, n) {
					var r = q();
					try {
						return Vt(e, t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Md: function(e, t, n, r) {
					var i = q();
					try {
						return un(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Kc: function(e, t, n, r, i) {
					var a = q();
					try {
						return or(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				fe: function(e, t, n, r, i) {
					var a = q();
					try {
						return Bt(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				od: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T) {
					var E = q();
					try {
						return Sn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T);
					} catch (e) {
						if (J(E), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				bd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return Vn(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				$c: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						return Hn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ic: function(e, t, n, r) {
					var i = q();
					try {
						return hn(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Mc: function(e, t, n, r, i, a) {
					var o = q();
					try {
						return rr(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Cc: function(e, t, n, r) {
					var i = q();
					try {
						return lr(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				l: function(e) {
					var t = q();
					try {
						L(e)();
					} catch (e) {
						if (J(t), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ja: function(e, t) {
					var n = q();
					try {
						L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ne: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Db: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				g: function(e, t) {
					var n = q();
					try {
						L(e)(t);
					} catch (e) {
						if (J(n), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				R: function(e, t, n) {
					var r = q();
					try {
						L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				I: function(e, t, n, r) {
					var i = q();
					try {
						L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				W: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				da: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				vb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ye: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				fb: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				kb: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				sa: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				N: function(e, t, n, r) {
					var i = q();
					try {
						L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				lb: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				$: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Eb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				h: function(e, t, n) {
					var r = q();
					try {
						L(e)(t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				C: function(e, t, n, r) {
					var i = q();
					try {
						L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				J: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ga: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ta: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Xa: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ye: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				nb: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				bc: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				K: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				eb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				f: function(e, t, n, r) {
					var i = q();
					try {
						L(e)(t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ka: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				bb: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				cf: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				j: function(e, t, n, r, i) {
					var a = q();
					try {
						L(e)(t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ra: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				xa: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				db: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ec: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ib: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				wb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ta: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Na: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Qb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				o: function(e, t, n, r, i, a) {
					var o = q();
					try {
						L(e)(t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x) {
					var S = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x);
					} catch (e) {
						if (J(S), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				zb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (J(m), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				yb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				q: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						L(e)(t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				G: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						L(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				me: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				U: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						L(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				He: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				P: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				na: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (J(d), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				qb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (J(f), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				dc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (J(p), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (J(h), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ga: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (J(g), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				cc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = q();
					try {
						L(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (J(v), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				xd: function(e, t, n, r, i, a, o, s, c) {
					var l = q();
					try {
						Tn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (J(l), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ld: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						dn(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Bc: function(e, t, n, r, i, a) {
					var o = q();
					try {
						ur(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Id: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						pn(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				dd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						Ln(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Gd: function(e, t, n, r, i) {
					var a = q();
					try {
						ln(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ec: function(e, t, n, r, i, a) {
					var o = q();
					try {
						sn(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ee: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						Nn(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				jd: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						nr(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Zc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						Fn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Nd: function(e, t, n, r) {
					var i = q();
					try {
						rn(e, t, n, r);
					} catch (e) {
						if (J(i), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Hc: function(e, t, n, r, i) {
					var a = q();
					try {
						tr(e, t, n, r, i);
					} catch (e) {
						if (J(a), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Sc: function(e, t, n, r, i, a) {
					var o = q();
					try {
						Xn(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				fd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						en(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Lc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = q();
					try {
						ar(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (J(u), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Tc: function(e, t, n, r, i, a, o) {
					var s = q();
					try {
						Yn(e, t, n, r, i, a, o);
					} catch (e) {
						if (J(s), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				kd: function(e, t, n, r, i, a) {
					var o = q();
					try {
						Dn(e, t, n, r, i, a);
					} catch (e) {
						if (J(o), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				ed: function(e, t, n, r, i, a, o, s) {
					var c = q();
					try {
						Pn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (J(c), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				Ed: function(e, t, n) {
					var r = q();
					try {
						gn(e, t, n);
					} catch (e) {
						if (J(r), e !== e + 0) throw e;
						K(1, 0);
					}
				},
				r: function(e) {
					return e;
				},
				$e: ot,
				oa: gt,
				mc: function(e, t, n, r, i) {
					return gt(e, t, n, r);
				}
			}), G = function() {
				var e, n, r, i = { a: At };
				function a(e, t) {
					return G = e.exports, te = G.gf, de(), ke = G.hh, e = G.hf, pe.unshift(e), ve(), G;
				}
				if (N(), m.instantiateWasm) try {
					return m.instantiateWasm(i, a);
				} catch (e) {
					ce(`Module.instantiateWasm callback failed with error: ${e}`), t(e);
				}
				return e = be, n = i, r = function(e) {
					a(e.instance);
				}, (ee || typeof WebAssembly.instantiateStreaming != "function" || xe(e) || Se(e) || O || typeof fetch != "function" ? we(e, n, r) : fetch(e, { credentials: "same-origin" }).then(function(t) {
					return WebAssembly.instantiateStreaming(t, n).then(r, function(t) {
						return ce(`wasm streaming compile failed: ${t}`), ce("falling back to ArrayBuffer instantiation"), we(e, n, r);
					});
				})).catch(t), {};
			}(), jt = (m._CPLSetConfigOption = function(e, t) {
				return (m._CPLSetConfigOption = G.jf)(e, t);
			}, m._CPLSetThreadLocalConfigOption = function(e, t) {
				return (m._CPLSetThreadLocalConfigOption = G.kf)(e, t);
			}, m._CPLError = function(e, t, n, r) {
				return (m._CPLError = G.lf)(e, t, n, r);
			}, m._CPLErrorReset = function() {
				return (m._CPLErrorReset = G.mf)();
			}, m._CPLGetLastErrorNo = function() {
				return (m._CPLGetLastErrorNo = G.nf)();
			}, m._CPLGetLastErrorType = function() {
				return (m._CPLGetLastErrorType = G.of)();
			}, m._CPLGetLastErrorMsg = function() {
				return (m._CPLGetLastErrorMsg = G.pf)();
			}, m._CPLQuietErrorHandler = function(e, t, n) {
				return (m._CPLQuietErrorHandler = G.qf)(e, t, n);
			}, m._CPLSetErrorHandler = function(e) {
				return (m._CPLSetErrorHandler = G.rf)(e);
			}, m._CSLCount = function(e) {
				return (m._CSLCount = G.sf)(e);
			}, m._CPLAtof = function(e) {
				return (m._CPLAtof = G.tf)(e);
			}, m._GDALSuggestedWarpOutput = function(e, t, n, r, i, a) {
				return (m._GDALSuggestedWarpOutput = G.uf)(e, t, n, r, i, a);
			}, m._GDALGenImgProjTransform = function(e, t, n, r, i, a, o) {
				return (m._GDALGenImgProjTransform = G.vf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateGenImgProjTransformer = G.wf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer2 = function(e, t, n) {
				return (m._GDALCreateGenImgProjTransformer2 = G.xf)(e, t, n);
			}, m._GDALDestroyGenImgProjTransformer = function(e) {
				return (m._GDALDestroyGenImgProjTransformer = G.yf)(e);
			}, m._GDALInvGeoTransform = function(e, t) {
				return (m._GDALInvGeoTransform = G.zf)(e, t);
			}, m._GDALReprojectImage = function(e, t, n, r, i, a, o, s, c, l) {
				return (m._GDALReprojectImage = G.Af)(e, t, n, r, i, a, o, s, c, l);
			}, m._OSRNewSpatialReference = function(e) {
				return (m._OSRNewSpatialReference = G.Bf)(e);
			}, m._OSRDestroySpatialReference = function(e) {
				return (m._OSRDestroySpatialReference = G.Cf)(e);
			}, m._OSRExportToWkt = function(e, t) {
				return (m._OSRExportToWkt = G.Df)(e, t);
			}, m._OSRSetFromUserInput = function(e, t) {
				return (m._OSRSetFromUserInput = G.Ef)(e, t);
			}, m._OSRImportFromEPSG = function(e, t) {
				return (m._OSRImportFromEPSG = G.Ff)(e, t);
			}, m._OSRSetAxisMappingStrategy = function(e, t) {
				return (m._OSRSetAxisMappingStrategy = G.Gf)(e, t);
			}, m._OCTDestroyCoordinateTransformation = function(e) {
				return (m._OCTDestroyCoordinateTransformation = G.Hf)(e);
			}, m._OCTNewCoordinateTransformation = function(e, t) {
				return (m._OCTNewCoordinateTransformation = G.If)(e, t);
			}, m._OCTTransform = function(e, t, n, r, i) {
				return (m._OCTTransform = G.Jf)(e, t, n, r, i);
			}, m._GDALAllRegister = function() {
				return (m._GDALAllRegister = G.Kf)();
			}, m._OGRGetDriverCount = function() {
				return (m._OGRGetDriverCount = G.Lf)();
			}, m._OGRGetDriver = function(e) {
				return (m._OGRGetDriver = G.Mf)(e);
			}, m._OGR_L_GetFeatureCount = function(e, t) {
				return (m._OGR_L_GetFeatureCount = G.Nf)(e, t);
			}, m._OGR_L_GetName = function(e) {
				return (m._OGR_L_GetName = G.Of)(e);
			}, m._OGR_DS_GetLayerCount = function(e) {
				return (m._OGR_DS_GetLayerCount = G.Pf)(e);
			}, m._OGR_DS_GetLayer = function(e, t) {
				return (m._OGR_DS_GetLayer = G.Qf)(e, t);
			}, m._OGR_DS_GetName = function(e) {
				return (m._OGR_DS_GetName = G.Rf)(e);
			}, m._OGR_DS_GetDriver = function(e) {
				return (m._OGR_DS_GetDriver = G.Sf)(e);
			}, m._OGR_Dr_GetName = function(e) {
				return (m._OGR_Dr_GetName = G.Tf)(e);
			}, m._GDALCreate = function(e, t, n, r, i, a, o) {
				return (m._GDALCreate = G.Uf)(e, t, n, r, i, a, o);
			}, m._GDALCreateCopy = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateCopy = G.Vf)(e, t, n, r, i, a, o);
			}, m._GDALGetDriverShortName = function(e) {
				return (m._GDALGetDriverShortName = G.Wf)(e);
			}, m._GDALGetDriverLongName = function(e) {
				return (m._GDALGetDriverLongName = G.Xf)(e);
			}, m._GDALGetDriverCount = function() {
				return (m._GDALGetDriverCount = G.Yf)();
			}, m._GDALGetDriver = function(e) {
				return (m._GDALGetDriver = G.Zf)(e);
			}, m._GDALGetDriverByName = function(e) {
				return (m._GDALGetDriverByName = G._f)(e);
			}, m._GDALGetRasterXSize = function(e) {
				return (m._GDALGetRasterXSize = G.$f)(e);
			}, m._GDALGetRasterYSize = function(e) {
				return (m._GDALGetRasterYSize = G.ag)(e);
			}, m._GDALGetRasterBand = function(e, t) {
				return (m._GDALGetRasterBand = G.bg)(e, t);
			}, m._GDALGetRasterCount = function(e) {
				return (m._GDALGetRasterCount = G.cg)(e);
			}, m._GDALGetSpatialRef = function(e) {
				return (m._GDALGetSpatialRef = G.dg)(e);
			}, m._GDALGetProjectionRef = function(e) {
				return (m._GDALGetProjectionRef = G.eg)(e);
			}, m._GDALSetProjection = function(e, t) {
				return (m._GDALSetProjection = G.fg)(e, t);
			}, m._GDALGetGeoTransform = function(e, t) {
				return (m._GDALGetGeoTransform = G.gg)(e, t);
			}, m._GDALSetGeoTransform = function(e, t) {
				return (m._GDALSetGeoTransform = G.hg)(e, t);
			}, m._GDALGetDatasetDriver = function(e) {
				return (m._GDALGetDatasetDriver = G.ig)(e);
			}, m._GDALGetFileList = function(e) {
				return (m._GDALGetFileList = G.jg)(e);
			}, m._GDALOpen = function(e, t) {
				return (m._GDALOpen = G.kg)(e, t);
			}, m._GDALOpenEx = function(e, t, n, r, i) {
				return (m._GDALOpenEx = G.lg)(e, t, n, r, i);
			}, m._GDALClose = function(e) {
				return (m._GDALClose = G.mg)(e);
			}, m._GDALDatasetGetLayerCount = function(e) {
				return (m._GDALDatasetGetLayerCount = G.ng)(e);
			}, m._GDALDatasetGetLayer = function(e, t) {
				return (m._GDALDatasetGetLayer = G.og)(e, t);
			}, m._GDALGetRasterDataType = function(e) {
				return (m._GDALGetRasterDataType = G.pg)(e);
			}, m._GDALGetRasterNoDataValue = function(e, t) {
				return (m._GDALGetRasterNoDataValue = G.qg)(e, t);
			}, m._GDALGetRasterMaximum = function(e, t) {
				return (m._GDALGetRasterMaximum = G.rg)(e, t);
			}, m._GDALGetRasterMinimum = function(e, t) {
				return (m._GDALGetRasterMinimum = G.sg)(e, t);
			}, m._GDALGetRasterStatistics = function(e, t, n, r, i, a, o) {
				return (m._GDALGetRasterStatistics = G.tg)(e, t, n, r, i, a, o);
			}, m._GDALSetCacheMax = function(e) {
				return (m._GDALSetCacheMax = G.ug)(e);
			}, m._GDALGetDescription = function(e) {
				return (m._GDALGetDescription = G.vg)(e);
			}, m._GDALGetMetadataItem = function(e, t, n) {
				return (m._GDALGetMetadataItem = G.wg)(e, t, n);
			}, m._GDALInfo = function(e, t) {
				return (m._GDALInfo = G.xg)(e, t);
			}, m._GDALInfoOptionsNew = function(e, t) {
				return (m._GDALInfoOptionsNew = G.yg)(e, t);
			}, m._GDALInfoOptionsFree = function(e) {
				return (m._GDALInfoOptionsFree = G.zg)(e);
			}, m._GDALBuildVRT = function(e, t, n, r, i, a) {
				return (m._GDALBuildVRT = G.Ag)(e, t, n, r, i, a);
			}, m._GDALBuildVRTOptionsFree = function(e) {
				return (m._GDALBuildVRTOptionsFree = G.Bg)(e);
			}, m._GDALBuildVRTOptionsNew = function(e, t) {
				return (m._GDALBuildVRTOptionsNew = G.Cg)(e, t);
			}, m._GDALTranslate = function(e, t, n, r) {
				return (m._GDALTranslate = G.Dg)(e, t, n, r);
			}, m._GDALTranslateOptionsNew = function(e, t) {
				return (m._GDALTranslateOptionsNew = G.Eg)(e, t);
			}, m._GDALTranslateOptionsFree = function(e) {
				return (m._GDALTranslateOptionsFree = G.Fg)(e);
			}, m._GDALRasterize = function(e, t, n, r, i) {
				return (m._GDALRasterize = G.Gg)(e, t, n, r, i);
			}, m._GDALRasterizeOptionsNew = function(e, t) {
				return (m._GDALRasterizeOptionsNew = G.Hg)(e, t);
			}, m._GDALRasterizeOptionsFree = function(e) {
				return (m._GDALRasterizeOptionsFree = G.Ig)(e);
			}, m._GDALWarp = function(e, t, n, r, i, a) {
				return (m._GDALWarp = G.Jg)(e, t, n, r, i, a);
			}, m._GDALWarpAppOptionsNew = function(e, t) {
				return (m._GDALWarpAppOptionsNew = G.Kg)(e, t);
			}, m._GDALWarpAppOptionsFree = function(e) {
				return (m._GDALWarpAppOptionsFree = G.Lg)(e);
			}, m._GDALWarpAppOptionsSetProgress = function(e, t, n) {
				return (m._GDALWarpAppOptionsSetProgress = G.Mg)(e, t, n);
			}, m._GDALVectorInfoOptionsFree = function(e) {
				return (m._GDALVectorInfoOptionsFree = G.Ng)(e);
			}, m._GDALVectorInfo = function(e, t) {
				return (m._GDALVectorInfo = G.Og)(e, t);
			}, m._GDALVectorInfoOptionsNew = function(e, t) {
				return (m._GDALVectorInfoOptionsNew = G.Pg)(e, t);
			}, m._GDALVectorTranslate = function(e, t, n, r, i, a) {
				return (m._GDALVectorTranslate = G.Qg)(e, t, n, r, i, a);
			}, m._GDALVectorTranslateOptionsNew = function(e, t) {
				return (m._GDALVectorTranslateOptionsNew = G.Rg)(e, t);
			}, m._GDALVectorTranslateOptionsFree = function(e) {
				return (m._GDALVectorTranslateOptionsFree = G.Sg)(e);
			}, m._GDALDEMProcessing = function(e, t, n, r, i, a) {
				return (m._GDALDEMProcessing = G.Tg)(e, t, n, r, i, a);
			}, m._GDALDEMProcessingOptionsNew = function(e, t) {
				return (m._GDALDEMProcessingOptionsNew = G.Ug)(e, t);
			}, m._GDALDEMProcessingOptionsFree = function(e) {
				return (m._GDALDEMProcessingOptionsFree = G.Vg)(e);
			}, function() {
				return (jt = G.Wg)();
			}), Mt = m._malloc = function(e) {
				return (Mt = m._malloc = G.Xg)(e);
			}, Nt = (m._free = function(e) {
				return (m._free = G.Yg)(e);
			}, function(e, t) {
				return (Nt = G.Zg)(e, t);
			}), K = function(e, t) {
				return (K = G._g)(e, t);
			}, Pt = function(e) {
				return (Pt = G.$g)(e);
			}, q = function() {
				return (q = G.ah)();
			}, J = function(e) {
				return (J = G.bh)(e);
			}, Ft = function(e) {
				return (Ft = G.ch)(e);
			}, It = function(e) {
				return (It = G.dh)(e);
			}, Lt = function(e) {
				return (Lt = G.eh)(e);
			}, Rt = function(e, t, n) {
				return (Rt = G.fh)(e, t, n);
			}, zt = function(e) {
				return (zt = G.gh)(e);
			}, Bt = m.dynCall_jiiii = function(e, t, n, r, i) {
				return (Bt = m.dynCall_jiiii = G.ih)(e, t, n, r, i);
			}, Vt = m.dynCall_jii = function(e, t, n) {
				return (Vt = m.dynCall_jii = G.jh)(e, t, n);
			}, Ht = m.dynCall_iiji = function(e, t, n, r, i) {
				return (Ht = m.dynCall_iiji = G.kh)(e, t, n, r, i);
			}, Ut = m.dynCall_ji = function(e, t) {
				return (Ut = m.dynCall_ji = G.lh)(e, t);
			}, Wt = m.dynCall_iij = function(e, t, n, r) {
				return (Wt = m.dynCall_iij = G.mh)(e, t, n, r);
			}, Gt = m.dynCall_iijj = function(e, t, n, r, i, a) {
				return (Gt = m.dynCall_iijj = G.nh)(e, t, n, r, i, a);
			}, Kt = m.dynCall_iiiij = function(e, t, n, r, i, a) {
				return (Kt = m.dynCall_iiiij = G.oh)(e, t, n, r, i, a);
			}, qt = m.dynCall_iiiji = function(e, t, n, r, i, a) {
				return (qt = m.dynCall_iiiji = G.ph)(e, t, n, r, i, a);
			}, Jt = m.dynCall_iji = function(e, t, n, r) {
				return (Jt = m.dynCall_iji = G.qh)(e, t, n, r);
			}, Y = m.dynCall_iiiijjjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Y = m.dynCall_iiiijjjii = G.rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Yt = m.dynCall_iiij = function(e, t, n, r, i) {
				return (Yt = m.dynCall_iiij = G.sh)(e, t, n, r, i);
			}, Xt = m.dynCall_iijiiii = function(e, t, n, r, i, a, o, s) {
				return (Xt = m.dynCall_iijiiii = G.th)(e, t, n, r, i, a, o, s);
			}, Zt = m.dynCall_iiiijjji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Zt = m.dynCall_iiiijjji = G.uh)(e, t, n, r, i, a, o, s, c, l, u);
			}, Qt = m.dynCall_j = function(e) {
				return (Qt = m.dynCall_j = G.vh)(e);
			}, X = m.dynCall_iiiiij = function(e, t, n, r, i, a, o) {
				return (X = m.dynCall_iiiiij = G.wh)(e, t, n, r, i, a, o);
			}, $t = m.dynCall_iiiiiijj = function(e, t, n, r, i, a, o, s, c, l) {
				return ($t = m.dynCall_iiiiiijj = G.xh)(e, t, n, r, i, a, o, s, c, l);
			}, en = m.dynCall_vijii = function(e, t, n, r, i, a) {
				return (en = m.dynCall_vijii = G.yh)(e, t, n, r, i, a);
			}, tn = m.dynCall_iijii = function(e, t, n, r, i, a) {
				return (tn = m.dynCall_iijii = G.zh)(e, t, n, r, i, a);
			}, nn = m.dynCall_iiiiiij = function(e, t, n, r, i, a, o, s) {
				return (nn = m.dynCall_iiiiiij = G.Ah)(e, t, n, r, i, a, o, s);
			}, rn = m.dynCall_vij = function(e, t, n, r) {
				return (rn = m.dynCall_vij = G.Bh)(e, t, n, r);
			}, an = m.dynCall_iiiiji = function(e, t, n, r, i, a, o) {
				return (an = m.dynCall_iiiiji = G.Ch)(e, t, n, r, i, a, o);
			}, on = m.dynCall_ij = function(e, t, n) {
				return (on = m.dynCall_ij = G.Dh)(e, t, n);
			}, sn = m.dynCall_viiji = function(e, t, n, r, i, a) {
				return (sn = m.dynCall_viiji = G.Eh)(e, t, n, r, i, a);
			}, cn = m.dynCall_iiiijji = function(e, t, n, r, i, a, o, s, c) {
				return (cn = m.dynCall_iiiijji = G.Fh)(e, t, n, r, i, a, o, s, c);
			}, ln = m.dynCall_viij = function(e, t, n, r, i) {
				return (ln = m.dynCall_viij = G.Gh)(e, t, n, r, i);
			}, un = m.dynCall_jiii = function(e, t, n, r) {
				return (un = m.dynCall_jiii = G.Hh)(e, t, n, r);
			}, dn = m.dynCall_viiiij = function(e, t, n, r, i, a, o) {
				return (dn = m.dynCall_viiiij = G.Ih)(e, t, n, r, i, a, o);
			}, fn = m.dynCall_iiiiiji = function(e, t, n, r, i, a, o, s) {
				return (fn = m.dynCall_iiiiiji = G.Jh)(e, t, n, r, i, a, o, s);
			}, pn = m.dynCall_viiiji = function(e, t, n, r, i, a, o) {
				return (pn = m.dynCall_viiiji = G.Kh)(e, t, n, r, i, a, o);
			}, mn = m.dynCall_iiijiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (mn = m.dynCall_iiijiiiiii = G.Lh)(e, t, n, r, i, a, o, s, c, l, u);
			}, hn = m.dynCall_jij = function(e, t, n, r) {
				return (hn = m.dynCall_jij = G.Mh)(e, t, n, r);
			}, gn = m.dynCall_vj = function(e, t, n) {
				return (gn = m.dynCall_vj = G.Nh)(e, t, n);
			}, _n = m.dynCall_iiiiiiiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b) {
				return (_n = m.dynCall_iiiiiiiiiiiiijjji = G.Oh)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b);
			}, vn = m.dynCall_iiiiiiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g) {
				return (vn = m.dynCall_iiiiiiiiiiijji = G.Ph)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g);
			}, yn = m.dynCall_iiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (yn = m.dynCall_iiiiijiiiii = G.Qh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, bn = m.dynCall_iiijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (bn = m.dynCall_iiijiiiiiii = G.Rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, xn = m.dynCall_iiijiii = function(e, t, n, r, i, a, o, s) {
				return (xn = m.dynCall_iiijiii = G.Sh)(e, t, n, r, i, a, o, s);
			}, Sn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, S, C, w, T, E) {
				return (Sn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = G.Th)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, S, C, w, T, E);
			}, Cn = m.dynCall_iiiddddji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Cn = m.dynCall_iiiddddji = G.Uh)(e, t, n, r, i, a, o, s, c, l);
			}, wn = m.dynCall_iiiiiijii = function(e, t, n, r, i, a, o, s, c, l) {
				return (wn = m.dynCall_iiiiiijii = G.Vh)(e, t, n, r, i, a, o, s, c, l);
			}, Tn = m.dynCall_viiiiiji = function(e, t, n, r, i, a, o, s, c) {
				return (Tn = m.dynCall_viiiiiji = G.Wh)(e, t, n, r, i, a, o, s, c);
			}, En = m.dynCall_iiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (En = m.dynCall_iiiiiiijiii = G.Xh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Dn = m.dynCall_vijj = function(e, t, n, r, i, a) {
				return (Dn = m.dynCall_vijj = G.Yh)(e, t, n, r, i, a);
			}, On = m.dynCall_iiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (On = m.dynCall_iiiiiijjii = G.Zh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, kn = m.dynCall_iiijjiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (kn = m.dynCall_iiijjiji = G._h)(e, t, n, r, i, a, o, s, c, l, u);
			}, An = m.dynCall_iiiiiiiiiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y) {
				return (An = m.dynCall_iiiiiiiiiiiiijjii = G.$h)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y);
			}, jn = m.dynCall_iiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (jn = m.dynCall_iiiijiiiii = G.ai)(e, t, n, r, i, a, o, s, c, l, u);
			}, Mn = m.dynCall_iijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Mn = m.dynCall_iijiiiiiii = G.bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Nn = m.dynCall_viijj = function(e, t, n, r, i, a, o) {
				return (Nn = m.dynCall_viijj = G.ci)(e, t, n, r, i, a, o);
			}, Pn = m.dynCall_vijjj = function(e, t, n, r, i, a, o, s) {
				return (Pn = m.dynCall_vijjj = G.di)(e, t, n, r, i, a, o, s);
			}, Fn = m.dynCall_viijjji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Fn = m.dynCall_viijjji = G.ei)(e, t, n, r, i, a, o, s, c, l);
			}, In = m.dynCall_iiijj = function(e, t, n, r, i, a, o) {
				return (In = m.dynCall_iiijj = G.fi)(e, t, n, r, i, a, o);
			}, Ln = m.dynCall_viiijj = function(e, t, n, r, i, a, o, s) {
				return (Ln = m.dynCall_viiijj = G.gi)(e, t, n, r, i, a, o, s);
			}, Rn = m.dynCall_iiijiiii = function(e, t, n, r, i, a, o, s, c) {
				return (Rn = m.dynCall_iiijiiii = G.hi)(e, t, n, r, i, a, o, s, c);
			}, zn = m.dynCall_iiijiiiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (zn = m.dynCall_iiijiiiji = G.ii)(e, t, n, r, i, a, o, s, c, l, u);
			}, Bn = m.dynCall_iiijiiiii = function(e, t, n, r, i, a, o, s, c, l) {
				return (Bn = m.dynCall_iiijiiiii = G.ji)(e, t, n, r, i, a, o, s, c, l);
			}, Vn = m.dynCall_jiiji = function(e, t, n, r, i, a) {
				return (Vn = m.dynCall_jiiji = G.ki)(e, t, n, r, i, a);
			}, Hn = m.dynCall_jiijji = function(e, t, n, r, i, a, o, s) {
				return (Hn = m.dynCall_jiijji = G.li)(e, t, n, r, i, a, o, s);
			}, Un = m.dynCall_iiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h) {
				return (Un = m.dynCall_iiiiiiiijjji = G.mi)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h);
			}, Wn = m.dynCall_iiiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
				return (Wn = m.dynCall_iiiiiiiijiii = G.ni)(e, t, n, r, i, a, o, s, c, l, u, d, f);
			}, Gn = m.dynCall_iiijjii = function(e, t, n, r, i, a, o, s, c) {
				return (Gn = m.dynCall_iiijjii = G.oi)(e, t, n, r, i, a, o, s, c);
			}, Kn = m.dynCall_iiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Kn = m.dynCall_iiiiijjii = G.pi)(e, t, n, r, i, a, o, s, c, l, u);
			}, qn = m.dynCall_iiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (qn = m.dynCall_iiiiiiijji = G.qi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, Jn = m.dynCall_iiiiijji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Jn = m.dynCall_iiiiijji = G.ri)(e, t, n, r, i, a, o, s, c, l);
			}, Yn = m.dynCall_vijiii = function(e, t, n, r, i, a, o) {
				return (Yn = m.dynCall_vijiii = G.si)(e, t, n, r, i, a, o);
			}, Xn = m.dynCall_vijid = function(e, t, n, r, i, a) {
				return (Xn = m.dynCall_vijid = G.ti)(e, t, n, r, i, a);
			}, Zn = m.dynCall_iiiiiiij = function(e, t, n, r, i, a, o, s, c) {
				return (Zn = m.dynCall_iiiiiiij = G.ui)(e, t, n, r, i, a, o, s, c);
			}, Qn = m.dynCall_iijdddd = function(e, t, n, r, i, a, o, s) {
				return (Qn = m.dynCall_iijdddd = G.vi)(e, t, n, r, i, a, o, s);
			}, $n = m.dynCall_iiiiiiiijii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return ($n = m.dynCall_iiiiiiiijii = G.wi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, er = m.dynCall_iiiiijiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (er = m.dynCall_iiiiijiiii = G.xi)(e, t, n, r, i, a, o, s, c, l, u);
			}, tr = m.dynCall_viji = function(e, t, n, r, i) {
				return (tr = m.dynCall_viji = G.yi)(e, t, n, r, i);
			}, nr = m.dynCall_viijji = function(e, t, n, r, i, a, o, s) {
				return (nr = m.dynCall_viijji = G.zi)(e, t, n, r, i, a, o, s);
			}, rr = m.dynCall_jijj = function(e, t, n, r, i, a) {
				return (rr = m.dynCall_jijj = G.Ai)(e, t, n, r, i, a);
			}, ir = m.dynCall_iijjjddi = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (ir = m.dynCall_iijjjddi = G.Bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, ar = m.dynCall_vijiidddi = function(e, t, n, r, i, a, o, s, c, l) {
				return (ar = m.dynCall_vijiidddi = G.Ci)(e, t, n, r, i, a, o, s, c, l);
			}, or = m.dynCall_jiiid = function(e, t, n, r, i) {
				return (or = m.dynCall_jiiid = G.Di)(e, t, n, r, i);
			}, sr = m.dynCall_iiiiiiiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _) {
				return (sr = m.dynCall_iiiiiiiiiijiiiii = G.Ei)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _);
			}, cr = m.dynCall_iiijii = function(e, t, n, r, i, a, o) {
				return (cr = m.dynCall_iiijii = G.Fi)(e, t, n, r, i, a, o);
			}, lr = m.dynCall_jji = function(e, t, n, r) {
				return (lr = m.dynCall_jji = G.Gi)(e, t, n, r);
			}, ur = m.dynCall_viiij = function(e, t, n, r, i, a) {
				return (ur = m.dynCall_viiij = G.Hi)(e, t, n, r, i, a);
			}, dr = m.dynCall_iiiiiiiiiiiiiijj = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v) {
				return (dr = m.dynCall_iiiiiiiiiiiiiijj = G.Ii)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v);
			};
			function fr() {
				function t() {
					St || (St = !0, m.calledRun = !0, le) || (m.noFSInit || U.init.initialized || U.init(), U.ignorePermissions = !1, Ze.root = U.mount(Ze, {}, null), Ee(pe), e(m), m.onRuntimeInitialized && m.onRuntimeInitialized(), ge());
				}
				0 < M || (he(), 0 < M) || (m.setStatus ? (m.setStatus("Running..."), setTimeout(function() {
					setTimeout(function() {
						m.setStatus("");
					}, 1), t();
				}, 1)) : t());
			}
			if (m.addRunDependency = N, m.removeRunDependency = ve, m.FS_createPath = U.createPath, m.FS_createLazyFile = U.createLazyFile, m.FS_createDevice = U.createDevice, m.ENV = ut, m.ccall = vt, m.cwrap = function(e, t, n, r) {
				var i = !n || n.every(function(e) {
					return e === "number" || e === "boolean";
				});
				return t !== "string" && i && !r ? _t(e) : function() {
					return vt(e, t, n, arguments);
				};
			}, m.addFunction = function(e, t) {
				n = e, xt || (xt = /* @__PURE__ */ new WeakMap(), Ot(0, ke.length));
				var n = xt.get(n) || 0;
				if (n) return n;
				var r, n = function() {
					if (kt.length) return kt.pop();
					try {
						ke.grow(1);
					} catch (e) {
						throw e instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e;
					}
					return ke.length - 1;
				}();
				try {
					yt(n, e);
				} catch (a) {
					if (!(a instanceof TypeError)) throw a;
					r = e, t = t;
					var i = typeof WebAssembly.Function == "function" ? new WebAssembly.Function(Et(t), r) : (Dt(t, t = [1]), Tt(t.length, i = [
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
					yt(n, i);
				}
				return xt.set(e, n), n;
			}, m.setValue = function(e, t) {
				var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : "i8";
				switch (n = n.endsWith("*") ? "*" : n) {
					case "i1":
					case "i8":
						ne[e | 0] = t;
						break;
					case "i16":
						ie[e >> 1] = t;
						break;
					case "i32":
						A[e >> 2] = t;
						break;
					case "i64": ye("to do setValue(i64) use WASM_BIGINT");
					case "float":
						ae[e >> 2] = t;
						break;
					case "double":
						oe[e >> 3] = t;
						break;
					case "*":
						j[e >> 2] = t;
						break;
					default: ye(`invalid type for setValue: ${n}`);
				}
			}, m.getValue = function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : "i8";
				switch (t = t.endsWith("*") ? "*" : t) {
					case "i1":
					case "i8": return ne[e | 0];
					case "i16": return ie[e >> 1];
					case "i32": return A[e >> 2];
					case "i64": ye("to do getValue(i64) use WASM_BIGINT");
					case "float": return ae[e >> 2];
					case "double": return oe[e >> 3];
					case "*": return j[e >> 2];
					default: ye(`invalid type for getValue: ${t}`);
				}
			}, m.UTF8ToString = I, m.stringToUTF8 = Xe, m.lengthBytesUTF8 = Be, m.FS_createPreloadedFile = U.createPreloadedFile, m.FS = U, m.FS_createDataFile = U.createDataFile, m.FS_unlink = U.unlink, m.MEMFS = B, m.WORKERFS = qe, m.NODEFS = H, _e = function e() {
				St || fr(), St || (_e = e);
			}, m.preInit) for (typeof m.preInit == "function" && (m.preInit = [m.preInit]); 0 < m.preInit.length;) m.preInit.pop()();
			return fr(), p.ready;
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
		})), D = u(Object.freeze({
			__proto__: null,
			default: {}
		})), O = _, k = (O.parser = function(e, t) {
			return new ee(e, t);
		}, O.SAXParser = ee, O.SAXStream = re, O.createStream = function(e, t) {
			return new re(e, t);
		}, O.MAX_BUFFER_LENGTH = 65536, [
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
		function ee(e, t) {
			if (!(this instanceof ee)) return new ee(e, t);
			for (var n = this, r = n, i = 0, a = k.length; i < a; i++) r[k[i]] = "";
			n.q = n.c = "", n.bufferCheckPosition = O.MAX_BUFFER_LENGTH, n.opt = t || {}, n.opt.lowercase = n.opt.lowercase || n.opt.lowercasetags, n.looseCase = n.opt.lowercase ? "toLowerCase" : "toUpperCase", n.tags = [], n.closed = n.closedRoot = n.sawRoot = !1, n.tag = n.error = null, n.strict = !!e, n.noscript = !(!e && !n.opt.noscript), n.state = M.BEGIN, n.strictEntities = n.opt.strictEntities, n.ENTITIES = n.strictEntities ? Object.create(O.XML_ENTITIES) : Object.create(O.ENTITIES), n.attribList = [], n.opt.xmlns && (n.ns = Object.create(oe)), n.trackPosition = !1 !== n.opt.position, n.trackPosition && (n.position = n.line = n.column = 0), _e(n, "onready");
		}
		O.EVENTS = [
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
		}), ee.prototype = {
			end: function() {
				P(this);
			},
			write: function(e) {
				var t = this;
				if (this.error) throw this.error;
				if (t.closed) return be(t, "Cannot write after close. Assign an onready handler.");
				if (e === null) return P(t);
				typeof e == "object" && (e = e.toString());
				for (var n, r, i = 0, a = ""; a = De(e, i++), t.c = a;) switch (t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++), t.state) {
					case M.BEGIN:
						if (t.state = M.BEGIN_WHITESPACE, a === "﻿") continue;
						Ee(t, a);
						continue;
					case M.BEGIN_WHITESPACE:
						Ee(t, a);
						continue;
					case M.TEXT:
						if (t.sawRoot && !t.closedRoot) {
							for (var o = i - 1; a && a !== "<" && a !== "&";) (a = De(e, i++)) && t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++);
							t.textNode += e.substring(o, i - 1);
						}
						a !== "<" || t.sawRoot && t.closedRoot && !t.strict ? (de(a) || t.sawRoot && !t.closedRoot || F(t, "Text data outside of root node."), a === "&" ? t.state = M.TEXT_ENTITY : t.textNode += a) : (t.state = M.OPEN_WAKA, t.startTagPosition = t.position);
						continue;
					case M.SCRIPT:
						a === "<" ? t.state = M.SCRIPT_ENDING : t.script += a;
						continue;
					case M.SCRIPT_ENDING:
						a === "/" ? t.state = M.CLOSE_TAG : (t.script += "<" + a, t.state = M.SCRIPT);
						continue;
					case M.OPEN_WAKA:
						a === "!" ? (t.state = M.SGML_DECL, t.sgmlDecl = "") : de(a) || (pe(se, a) ? (t.state = M.OPEN_TAG, t.tagName = a) : a === "/" ? (t.state = M.CLOSE_TAG, t.tagName = "") : a === "?" ? (t.state = M.PROC_INST, t.procInstName = t.procInstBody = "") : (F(t, "Unencoded <"), t.startTagPosition + 1 < t.position && (o = t.position - t.startTagPosition, a = Array(o).join(" ") + a), t.textNode += "<" + a, t.state = M.TEXT));
						continue;
					case M.SGML_DECL:
						(t.sgmlDecl + a).toUpperCase() === ie ? (N(t, "onopencdata"), t.state = M.CDATA, t.sgmlDecl = "", t.cdata = "") : t.sgmlDecl + a === "--" ? (t.state = M.COMMENT, t.comment = "", t.sgmlDecl = "") : (t.sgmlDecl + a).toUpperCase() === A ? (t.state = M.DOCTYPE, (t.doctype || t.sawRoot) && F(t, "Inappropriately located doctype declaration"), t.doctype = "", t.sgmlDecl = "") : a === ">" ? (N(t, "onsgmldeclaration", t.sgmlDecl), t.sgmlDecl = "", t.state = M.TEXT) : (fe(a) && (t.state = M.SGML_DECL_QUOTED), t.sgmlDecl += a);
						continue;
					case M.SGML_DECL_QUOTED:
						a === t.q && (t.state = M.SGML_DECL, t.q = ""), t.sgmlDecl += a;
						continue;
					case M.DOCTYPE:
						a === ">" ? (t.state = M.TEXT, N(t, "ondoctype", t.doctype), t.doctype = !0) : (t.doctype += a, a === "[" ? t.state = M.DOCTYPE_DTD : fe(a) && (t.state = M.DOCTYPE_QUOTED, t.q = a));
						continue;
					case M.DOCTYPE_QUOTED:
						t.doctype += a, a === t.q && (t.q = "", t.state = M.DOCTYPE);
						continue;
					case M.DOCTYPE_DTD:
						t.doctype += a, a === "]" ? t.state = M.DOCTYPE : fe(a) && (t.state = M.DOCTYPE_DTD_QUOTED, t.q = a);
						continue;
					case M.DOCTYPE_DTD_QUOTED:
						t.doctype += a, a === t.q && (t.state = M.DOCTYPE_DTD, t.q = "");
						continue;
					case M.COMMENT:
						a === "-" ? t.state = M.COMMENT_ENDING : t.comment += a;
						continue;
					case M.COMMENT_ENDING:
						a === "-" ? (t.state = M.COMMENT_ENDED, t.comment = ye(t.opt, t.comment), t.comment && N(t, "oncomment", t.comment), t.comment = "") : (t.comment += "-" + a, t.state = M.COMMENT);
						continue;
					case M.COMMENT_ENDED:
						a === ">" ? t.state = M.TEXT : (F(t, "Malformed comment"), t.comment += "--" + a, t.state = M.COMMENT);
						continue;
					case M.CDATA:
						a === "]" ? t.state = M.CDATA_ENDING : t.cdata += a;
						continue;
					case M.CDATA_ENDING:
						a === "]" ? t.state = M.CDATA_ENDING_2 : (t.cdata += "]" + a, t.state = M.CDATA);
						continue;
					case M.CDATA_ENDING_2:
						a === ">" ? (t.cdata && N(t, "oncdata", t.cdata), N(t, "onclosecdata"), t.cdata = "", t.state = M.TEXT) : a === "]" ? t.cdata += "]" : (t.cdata += "]]" + a, t.state = M.CDATA);
						continue;
					case M.PROC_INST:
						a === "?" ? t.state = M.PROC_INST_ENDING : de(a) ? t.state = M.PROC_INST_BODY : t.procInstName += a;
						continue;
					case M.PROC_INST_BODY:
						if (!t.procInstBody && de(a)) continue;
						a === "?" ? t.state = M.PROC_INST_ENDING : t.procInstBody += a;
						continue;
					case M.PROC_INST_ENDING:
						a === ">" ? (N(t, "onprocessinginstruction", {
							name: t.procInstName,
							body: t.procInstBody
						}), t.procInstName = t.procInstBody = "", t.state = M.TEXT) : (t.procInstBody += "?" + a, t.state = M.PROC_INST_BODY);
						continue;
					case M.OPEN_TAG:
						pe(ce, a) ? t.tagName += a : (function(e) {
							e.strict || (e.tagName = e.tagName[e.looseCase]());
							var t = e.tags[e.tags.length - 1] || e, n = e.tag = {
								name: e.tagName,
								attributes: {}
							};
							e.opt.xmlns && (n.ns = t.ns), e.attribList.length = 0, N(e, "onopentagstart", n);
						}(t), a === ">" ? Ce(t) : a === "/" ? t.state = M.OPEN_TAG_SLASH : (de(a) || F(t, "Invalid character in tag name"), t.state = M.ATTRIB));
						continue;
					case M.OPEN_TAG_SLASH:
						a === ">" ? (Ce(t, !0), we(t)) : (F(t, "Forward-slash in opening tag not followed by >"), t.state = M.ATTRIB);
						continue;
					case M.ATTRIB:
						if (de(a)) continue;
						a === ">" ? Ce(t) : a === "/" ? t.state = M.OPEN_TAG_SLASH : pe(se, a) ? (t.attribName = a, t.attribValue = "", t.state = M.ATTRIB_NAME) : F(t, "Invalid attribute name");
						continue;
					case M.ATTRIB_NAME:
						a === "=" ? t.state = M.ATTRIB_VALUE : a === ">" ? (F(t, "Attribute without value"), t.attribValue = t.attribName, Se(t), Ce(t)) : de(a) ? t.state = M.ATTRIB_NAME_SAW_WHITE : pe(ce, a) ? t.attribName += a : F(t, "Invalid attribute name");
						continue;
					case M.ATTRIB_NAME_SAW_WHITE:
						if (a === "=") t.state = M.ATTRIB_VALUE;
						else {
							if (de(a)) continue;
							F(t, "Attribute without value"), t.tag.attributes[t.attribName] = "", t.attribValue = "", N(t, "onattribute", {
								name: t.attribName,
								value: ""
							}), t.attribName = "", a === ">" ? Ce(t) : pe(se, a) ? (t.attribName = a, t.state = M.ATTRIB_NAME) : (F(t, "Invalid attribute name"), t.state = M.ATTRIB);
						}
						continue;
					case M.ATTRIB_VALUE:
						if (de(a)) continue;
						fe(a) ? (t.q = a, t.state = M.ATTRIB_VALUE_QUOTED) : (F(t, "Unquoted attribute value"), t.state = M.ATTRIB_VALUE_UNQUOTED, t.attribValue = a);
						continue;
					case M.ATTRIB_VALUE_QUOTED:
						if (a !== t.q) {
							a === "&" ? t.state = M.ATTRIB_VALUE_ENTITY_Q : t.attribValue += a;
							continue;
						}
						Se(t), t.q = "", t.state = M.ATTRIB_VALUE_CLOSED;
						continue;
					case M.ATTRIB_VALUE_CLOSED:
						de(a) ? t.state = M.ATTRIB : a === ">" ? Ce(t) : a === "/" ? t.state = M.OPEN_TAG_SLASH : pe(se, a) ? (F(t, "No whitespace between attributes"), t.attribName = a, t.attribValue = "", t.state = M.ATTRIB_NAME) : F(t, "Invalid attribute name");
						continue;
					case M.ATTRIB_VALUE_UNQUOTED:
						if (!function(e) {
							return e === ">" || de(e);
						}(a)) {
							a === "&" ? t.state = M.ATTRIB_VALUE_ENTITY_U : t.attribValue += a;
							continue;
						}
						Se(t), a === ">" ? Ce(t) : t.state = M.ATTRIB;
						continue;
					case M.CLOSE_TAG:
						if (t.tagName) a === ">" ? we(t) : pe(ce, a) ? t.tagName += a : t.script ? (t.script += "</" + t.tagName, t.tagName = "", t.state = M.SCRIPT) : (de(a) || F(t, "Invalid tagname in closing tag"), t.state = M.CLOSE_TAG_SAW_WHITE);
						else {
							if (de(a)) continue;
							(function(e, t) {
								return !pe(e, t);
							})(se, a) ? t.script ? (t.script += "</" + a, t.state = M.SCRIPT) : F(t, "Invalid tagname in closing tag.") : t.tagName = a;
						}
						continue;
					case M.CLOSE_TAG_SAW_WHITE:
						if (de(a)) continue;
						a === ">" ? we(t) : F(t, "Invalid characters in closing tag");
						continue;
					case M.TEXT_ENTITY:
					case M.ATTRIB_VALUE_ENTITY_Q:
					case M.ATTRIB_VALUE_ENTITY_U:
						switch (t.state) {
							case M.TEXT_ENTITY:
								n = M.TEXT, r = "textNode";
								break;
							case M.ATTRIB_VALUE_ENTITY_Q:
								n = M.ATTRIB_VALUE_QUOTED, r = "attribValue";
								break;
							case M.ATTRIB_VALUE_ENTITY_U: n = M.ATTRIB_VALUE_UNQUOTED, r = "attribValue";
						}
						var s;
						a === ";" ? t.opt.unparsedEntities ? (s = Te(t), t.entity = "", t.state = n, t.write(s)) : (t[r] += Te(t), t.entity = "", t.state = n) : pe(t.entity.length ? ue : le, a) ? t.entity += a : (F(t, "Invalid character in entity name"), t[r] += "&" + t.entity + a, t.entity = "", t.state = n);
						continue;
					default: throw Error(t, "Unknown state: " + t.state);
				}
				return t.position >= t.bufferCheckPosition && function(e) {
					for (var t = Math.max(O.MAX_BUFFER_LENGTH, 10), n = 0, r = 0, i = k.length; r < i; r++) {
						var a = e[k[r]].length;
						if (t < a) switch (k[r]) {
							case "textNode":
								ve(e);
								break;
							case "cdata":
								N(e, "oncdata", e.cdata), e.cdata = "";
								break;
							case "script":
								N(e, "onscript", e.script), e.script = "";
								break;
							default: be(e, "Max buffer length exceeded: " + k[r]);
						}
						n = Math.max(n, a);
					}
					e.bufferCheckPosition = O.MAX_BUFFER_LENGTH - n + e.position;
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
				ve(e = this), e.cdata !== "" && (N(e, "oncdata", e.cdata), e.cdata = ""), e.script !== "" && (N(e, "onscript", e.script), e.script = "");
			}
		};
		try {
			te = m.Stream;
		} catch {
			te = function() {};
		}
		var te = te || function() {}, ne = O.EVENTS.filter(function(e) {
			return e !== "error" && e !== "end";
		});
		function re(e, t) {
			if (!(this instanceof re)) return new re(e, t);
			te.apply(this), this._parser = new ee(e, t), this.writable = !0, this.readable = !0;
			var n = this;
			this._parser.onend = function() {
				n.emit("end");
			}, this._parser.onerror = function(e) {
				n.emit("error", e), n._parser.error = null;
			}, this._decoder = null, ne.forEach(function(e) {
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
		(re.prototype = Object.create(te.prototype, { constructor: { value: re } })).write = function(e) {
			var t;
			return typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(e) && (this._decoder ||= (t = D.StringDecoder, new t("utf8")), e = this._decoder.write(e)), this._parser.write(e.toString()), this.emit("data", e), !0;
		}, re.prototype.end = function(e) {
			return e && e.length && this.write(e), this._parser.end(), !0;
		}, re.prototype.on = function(e, t) {
			var n = this;
			return n._parser["on" + e] || ne.indexOf(e) === -1 || (n._parser["on" + e] = function() {
				var t = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
				t.splice(0, 0, e), n.emit.apply(n, t);
			}), te.prototype.on.call(n, e, t);
		};
		var ie = "[CDATA[", A = "DOCTYPE", j = "http://www.w3.org/XML/1998/namespace", ae = "http://www.w3.org/2000/xmlns/", oe = {
			xml: j,
			xmlns: ae
		}, se = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, ce = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, le = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, ue = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		function de(e) {
			return e === " " || e === "\n" || e === "\r" || e === "	";
		}
		function fe(e) {
			return e === "\"" || e === "'";
		}
		function pe(e, t) {
			return e.test(t);
		}
		var me, he, ge, M = 0;
		for (me in O.STATE = {
			BEGIN: M++,
			BEGIN_WHITESPACE: M++,
			TEXT: M++,
			TEXT_ENTITY: M++,
			OPEN_WAKA: M++,
			SGML_DECL: M++,
			SGML_DECL_QUOTED: M++,
			DOCTYPE: M++,
			DOCTYPE_QUOTED: M++,
			DOCTYPE_DTD: M++,
			DOCTYPE_DTD_QUOTED: M++,
			COMMENT_STARTING: M++,
			COMMENT: M++,
			COMMENT_ENDING: M++,
			COMMENT_ENDED: M++,
			CDATA: M++,
			CDATA_ENDING: M++,
			CDATA_ENDING_2: M++,
			PROC_INST: M++,
			PROC_INST_BODY: M++,
			PROC_INST_ENDING: M++,
			OPEN_TAG: M++,
			OPEN_TAG_SLASH: M++,
			ATTRIB: M++,
			ATTRIB_NAME: M++,
			ATTRIB_NAME_SAW_WHITE: M++,
			ATTRIB_VALUE: M++,
			ATTRIB_VALUE_QUOTED: M++,
			ATTRIB_VALUE_CLOSED: M++,
			ATTRIB_VALUE_UNQUOTED: M++,
			ATTRIB_VALUE_ENTITY_Q: M++,
			ATTRIB_VALUE_ENTITY_U: M++,
			CLOSE_TAG: M++,
			CLOSE_TAG_SAW_WHITE: M++,
			SCRIPT: M++,
			SCRIPT_ENDING: M++
		}, O.XML_ENTITIES = {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'"
		}, O.ENTITIES = {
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
		}, Object.keys(O.ENTITIES).forEach(function(e) {
			var t = O.ENTITIES[e], t = typeof t == "number" ? String.fromCharCode(t) : t;
			O.ENTITIES[e] = t;
		}), O.STATE) O.STATE[O.STATE[me]] = me;
		function _e(e, t, n) {
			e[t] && e[t](n);
		}
		function N(e, t, n) {
			e.textNode && ve(e), _e(e, t, n);
		}
		function ve(e) {
			e.textNode = ye(e.opt, e.textNode), e.textNode && _e(e, "ontext", e.textNode), e.textNode = "";
		}
		function ye(e, t) {
			return e.trim && (t = t.trim()), t = e.normalize ? t.replace(/\s+/g, " ") : t;
		}
		function be(e, t) {
			return ve(e), e.trackPosition && (t += "\nLine: " + e.line + "\nColumn: " + e.column + "\nChar: " + e.c), t = Error(t), e.error = t, _e(e, "onerror", t), e;
		}
		function P(e) {
			return e.sawRoot && !e.closedRoot && F(e, "Unclosed root tag"), e.state !== M.BEGIN && e.state !== M.BEGIN_WHITESPACE && e.state !== M.TEXT && be(e, "Unexpected end"), ve(e), e.c = "", e.closed = !0, _e(e, "onend"), ee.call(e, e.strict, e.opt), e;
		}
		function F(e, t) {
			if (typeof e != "object" || !(e instanceof ee)) throw Error("bad call to strictFail");
			e.strict && be(e, t);
		}
		function xe(e, t) {
			var n = e.indexOf(":") < 0 ? ["", e] : e.split(":"), r = n[0], n = n[1];
			return t && e === "xmlns" && (r = "xmlns", n = ""), {
				prefix: r,
				local: n
			};
		}
		function Se(e) {
			var t, n, r;
			e.strict || (e.attribName = e.attribName[e.looseCase]()), e.attribList.indexOf(e.attribName) !== -1 || e.tag.attributes.hasOwnProperty(e.attribName) || (e.opt.xmlns ? (n = (t = xe(e.attribName, !0)).prefix, t = t.local, n === "xmlns" && (t === "xml" && e.attribValue !== j ? F(e, "xml: prefix must be bound to " + j + "\nActual: " + e.attribValue) : t === "xmlns" && e.attribValue !== ae ? F(e, "xmlns: prefix must be bound to " + ae + "\nActual: " + e.attribValue) : (n = e.tag, r = e.tags[e.tags.length - 1] || e, n.ns === r.ns && (n.ns = Object.create(r.ns)), n.ns[t] = e.attribValue)), e.attribList.push([e.attribName, e.attribValue])) : (e.tag.attributes[e.attribName] = e.attribValue, N(e, "onattribute", {
				name: e.attribName,
				value: e.attribValue
			}))), e.attribName = e.attribValue = "";
		}
		function Ce(e, t) {
			if (e.opt.xmlns) {
				var n = e.tag, r = xe(e.tagName), r = (n.prefix = r.prefix, n.local = r.local, n.uri = n.ns[r.prefix] || "", n.prefix && !n.uri && (F(e, "Unbound namespace prefix: " + JSON.stringify(e.tagName)), n.uri = r.prefix), e.tags[e.tags.length - 1] || e);
				n.ns && r.ns !== n.ns && Object.keys(n.ns).forEach(function(t) {
					N(e, "onopennamespace", {
						prefix: t,
						uri: n.ns[t]
					});
				});
				for (var i = 0, a = e.attribList.length; i < a; i++) {
					var o = e.attribList[i], s = o[0], o = o[1], c = xe(s, !0), l = c.prefix, c = c.local, u = l !== "" && n.ns[l] || "", o = {
						name: s,
						value: o,
						prefix: l,
						local: c,
						uri: u
					};
					l && l !== "xmlns" && !u && (F(e, "Unbound namespace prefix: " + JSON.stringify(l)), o.uri = l), e.tag.attributes[s] = o, N(e, "onattribute", o);
				}
				e.attribList.length = 0;
			}
			e.tag.isSelfClosing = !!t, e.sawRoot = !0, e.tags.push(e.tag), N(e, "onopentag", e.tag), t || (e.state = e.noscript || e.tagName.toLowerCase() !== "script" ? M.TEXT : M.SCRIPT, e.tag = null, e.tagName = ""), e.attribName = e.attribValue = "", e.attribList.length = 0;
		}
		function we(e) {
			if (e.tagName) {
				if (e.script) {
					if (e.tagName !== "script") return e.script += "</" + e.tagName + ">", e.tagName = "", void (e.state = M.SCRIPT);
					N(e, "onscript", e.script), e.script = "";
				}
				for (var t = e.tags.length, n = e.tagName, r = n = e.strict ? n : n[e.looseCase](); t-- && e.tags[t].name !== r;) F(e, "Unexpected close tag");
				if (t < 0) F(e, "Unmatched closing tag: " + e.tagName), e.textNode += "</" + e.tagName + ">";
				else {
					e.tagName = n;
					for (var i = e.tags.length; i-- > t;) {
						var a, o = e.tag = e.tags.pop();
						for (a in e.tagName = e.tag.name, N(e, "onclosetag", e.tagName), o.ns) o.ns[a];
						var s = e.tags[e.tags.length - 1] || e;
						e.opt.xmlns && o.ns !== s.ns && Object.keys(o.ns).forEach(function(t) {
							var n = o.ns[t];
							N(e, "onclosenamespace", {
								prefix: t,
								uri: n
							});
						});
					}
					t === 0 && (e.closedRoot = !0), e.tagName = e.attribValue = e.attribName = "", e.attribList.length = 0;
				}
			} else F(e, "Weird empty close tag."), e.textNode += "</>";
			e.state = M.TEXT;
		}
		function Te(e) {
			var t, n = e.entity, r = n.toLowerCase(), i = "";
			return e.ENTITIES[n] || e.ENTITIES[r] || ((n = r).charAt(0) === "#" && (i = n.charAt(1) === "x" ? (n = n.slice(2), (t = parseInt(n, 16)).toString(16)) : (n = n.slice(1), (t = parseInt(n, 10)).toString(10))), n = n.replace(/^0+/, ""), isNaN(t) || i.toLowerCase() !== n ? (F(e, "Invalid character entity"), "&" + e.entity + ";") : String.fromCodePoint(t));
		}
		function Ee(e, t) {
			t === "<" ? (e.state = M.OPEN_WAKA, e.startTagPosition = e.position) : de(t) || (F(e, "Non-whitespace before first tag."), e.textNode = t, e.state = M.TEXT);
		}
		function De(e, t) {
			var n = "";
			return n = t < e.length ? e.charAt(t) : n;
		}
		function Oe() {
			var e = [], t = -1, n = arguments.length;
			if (!n) return "";
			for (var r = ""; ++t < n;) {
				var i = Number(arguments[t]);
				if (!isFinite(i) || i < 0 || 1114111 < i || ge(i) !== i) throw RangeError("Invalid code point: " + i);
				i <= 65535 ? e.push(i) : e.push(55296 + ((i -= 65536) >> 10), i % 1024 + 56320), (t + 1 === n || 16384 < e.length) && (r += he.apply(null, e), e.length = 0);
			}
			return r;
		}
		M = O.STATE, String.fromCodePoint || (he = String.fromCharCode, ge = Math.floor, Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
			value: Oe,
			configurable: !0,
			writable: !0
		}) : String.fromCodePoint = Oe);
		var I, L, m = function(e) {
			return Array.isArray ? Array.isArray(e) : Object.prototype.toString.call(e) === "[object Array]";
		}, ke = m, Ae = {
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
				"alwaysArray" in e && (typeof e.alwaysArray == "boolean" || ke(e.alwaysArray)) || (e.alwaysArray = !1);
			},
			ensureKeyExists: function(e, t) {
				e + "Key" in t && typeof t[e + "Key"] == "string" || (t[e + "Key"] = t.compact ? "_" + e : e);
			},
			checkFnExists: function(e, t) {
				return e + "Fn" in t;
			}
		}, je = _, R = Ae, Me = m;
		function Ne(e) {
			var t, n = Number(e);
			return isNaN(n) ? (t = e.toLowerCase()) === "true" || t !== "false" && e : n;
		}
		function Pe(e, t) {
			var n, r;
			if (I.compact) {
				if (!L[I[e + "Key"]] && (Me(I.alwaysArray) ? I.alwaysArray.indexOf(I[e + "Key"]) !== -1 : I.alwaysArray) && (L[I[e + "Key"]] = []), L[I[e + "Key"]] && !Me(L[I[e + "Key"]]) && (L[I[e + "Key"]] = [L[I[e + "Key"]]]), e + "Fn" in I && typeof t == "string" && (t = I[e + "Fn"](t, L)), e === "instruction" && ("instructionFn" in I || "instructionNameFn" in I)) for (n in t) t.hasOwnProperty(n) && ("instructionFn" in I ? t[n] = I.instructionFn(t[n], n, L) : (r = t[n], delete t[n], t[I.instructionNameFn(n, r, L)] = r));
				Me(L[I[e + "Key"]]) ? L[I[e + "Key"]].push(t) : L[I[e + "Key"]] = t;
			} else {
				L[I.elementsKey] || (L[I.elementsKey] = []);
				var i = {};
				if ((i[I.typeKey] = e) === "instruction") {
					for (n in t) if (t.hasOwnProperty(n)) break;
					i[I.nameKey] = "instructionNameFn" in I ? I.instructionNameFn(n, t, L) : n, I.instructionHasAttributes ? (i[I.attributesKey] = t[n][I.attributesKey], "instructionFn" in I && (i[I.attributesKey] = I.instructionFn(i[I.attributesKey], n, L))) : ("instructionFn" in I && (t[n] = I.instructionFn(t[n], n, L)), i[I.instructionKey] = t[n]);
				} else e + "Fn" in I && (t = I[e + "Fn"](t, L)), i[I[e + "Key"]] = t;
				I.addParent && (i[I.parentKey] = L), L[I.elementsKey].push(i);
			}
		}
		function Fe(e) {
			var t, n;
			if ("attributesFn" in I && (e &&= I.attributesFn(e, L)), (I.trim || "attributeValueFn" in I || "attributeNameFn" in I || I.nativeTypeAttributes) && e) for (t in e) e.hasOwnProperty(t) && (I.trim && (e[t] = e[t].trim()), I.nativeTypeAttributes && (e[t] = Ne(e[t])), "attributeValueFn" in I && (e[t] = I.attributeValueFn(e[t], t, L)), "attributeNameFn" in I) && (n = e[t], delete e[t], e[I.attributeNameFn(t, e[t], L)] = n);
			return e;
		}
		function z(e) {
			var t, n = {};
			if (e.body && (e.name.toLowerCase() === "xml" || I.instructionHasAttributes)) {
				for (var r, i = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\w+))\s*/g; (r = i.exec(e.body)) !== null;) n[r[1]] = r[2] || r[3] || r[4];
				n = Fe(n);
			}
			e.name.toLowerCase() === "xml" ? I.ignoreDeclaration || (L[I.declarationKey] = {}, Object.keys(n).length && (L[I.declarationKey][I.attributesKey] = n), I.addParent && (L[I.declarationKey][I.parentKey] = L)) : I.ignoreInstruction || (I.trim && (e.body = e.body.trim()), t = {}, I.instructionHasAttributes && Object.keys(n).length ? (t[e.name] = {}, t[e.name][I.attributesKey] = n) : t[e.name] = e.body, Pe("instruction", t));
		}
		function Ie(e, t) {
			if (typeof e == "object" && (t = e.attributes, e = e.name), t = Fe(t), "elementNameFn" in I && (e = I.elementNameFn(e, L)), I.compact) {
				var n, r = {};
				if (!I.ignoreAttributes && t && Object.keys(t).length) for (n in r[I.attributesKey] = {}, t) t.hasOwnProperty(n) && (r[I.attributesKey][n] = t[n]);
				e in L || (Me(I.alwaysArray) ? I.alwaysArray.indexOf(e) === -1 : !I.alwaysArray) || (L[e] = []), L[e] && !Me(L[e]) && (L[e] = [L[e]]), Me(L[e]) ? L[e].push(r) : L[e] = r;
			} else L[I.elementsKey] || (L[I.elementsKey] = []), (r = {})[I.typeKey] = "element", r[I.nameKey] = e, !I.ignoreAttributes && t && Object.keys(t).length && (r[I.attributesKey] = t), I.alwaysChildren && (r[I.elementsKey] = []), L[I.elementsKey].push(r);
			r[I.parentKey] = L, L = r;
		}
		function Le(e) {
			I.ignoreText || (e.trim() || I.captureSpacesBetweenElements) && (I.trim && (e = e.trim()), I.nativeType && (e = Ne(e)), Pe("text", e = I.sanitize ? e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : e));
		}
		function Re(e) {
			I.ignoreComment || Pe("comment", e = I.trim ? e.trim() : e);
		}
		function ze(e) {
			var t = L[I.parentKey];
			I.addParent || delete L[I.parentKey], L = t;
		}
		function Be(e) {
			I.ignoreCdata || Pe("cdata", e = I.trim ? e.trim() : e);
		}
		function Ve(e) {
			I.ignoreDoctype || (e = e.replace(/^ /, ""), Pe("doctype", e = I.trim ? e.trim() : e));
		}
		function He(e) {
			e.note = e;
		}
		function Ue(e, t) {
			var n = je.parser(!0, {}), r = {};
			return L = r, I = R.copyOptions(t), R.ensureFlagExists("ignoreDeclaration", I), R.ensureFlagExists("ignoreInstruction", I), R.ensureFlagExists("ignoreAttributes", I), R.ensureFlagExists("ignoreText", I), R.ensureFlagExists("ignoreComment", I), R.ensureFlagExists("ignoreCdata", I), R.ensureFlagExists("ignoreDoctype", I), R.ensureFlagExists("compact", I), R.ensureFlagExists("alwaysChildren", I), R.ensureFlagExists("addParent", I), R.ensureFlagExists("trim", I), R.ensureFlagExists("nativeType", I), R.ensureFlagExists("nativeTypeAttributes", I), R.ensureFlagExists("sanitize", I), R.ensureFlagExists("instructionHasAttributes", I), R.ensureFlagExists("captureSpacesBetweenElements", I), R.ensureAlwaysArrayExists(I), R.ensureKeyExists("declaration", I), R.ensureKeyExists("instruction", I), R.ensureKeyExists("attributes", I), R.ensureKeyExists("text", I), R.ensureKeyExists("comment", I), R.ensureKeyExists("cdata", I), R.ensureKeyExists("doctype", I), R.ensureKeyExists("type", I), R.ensureKeyExists("name", I), R.ensureKeyExists("elements", I), R.ensureKeyExists("parent", I), R.checkFnExists("doctype", I), R.checkFnExists("instruction", I), R.checkFnExists("cdata", I), R.checkFnExists("comment", I), R.checkFnExists("text", I), R.checkFnExists("instructionName", I), R.checkFnExists("elementName", I), R.checkFnExists("attributeName", I), R.checkFnExists("attributeValue", I), R.checkFnExists("attributes", I), n.opt = { strictEntities: !0 }, n.onopentag = Ie, n.ontext = Le, n.oncomment = Re, n.onclosetag = ze, n.onerror = He, n.oncdata = Be, n.ondoctype = Ve, n.onprocessinginstruction = z, n.write(e).close(), r[I.elementsKey] && (t = r[I.elementsKey], delete r[I.elementsKey], r[I.elementsKey] = t, delete r.text), r;
		}
		var We = Ae, Ge = Ue, B, Ke, V = Ae, H = m;
		function qe(e, t, n) {
			return (!n && e.spaces ? "\n" : "") + Array(t + 1).join(e.spaces);
		}
		function U(e, t, n) {
			if (t.ignoreAttributes) return "";
			var r, i, a, o, s = [];
			for (r in e = "attributesFn" in t ? t.attributesFn(e, Ke, B) : e) e.hasOwnProperty(r) && e[r] !== null && e[r] !== void 0 && (o = t.noQuotesForNativeAttributes && typeof e[r] != "string" ? "" : "\"", i = (i = "" + e[r]).replace(/"/g, "&quot;"), a = "attributeNameFn" in t ? t.attributeNameFn(r, i, Ke, B) : r, s.push(t.spaces && t.indentAttributes ? qe(t, n + 1, !1) : " "), s.push(a + "=" + o + ("attributeValueFn" in t ? t.attributeValueFn(i, r, Ke, B) : i) + o));
			return e && Object.keys(e).length && t.spaces && t.indentAttributes && s.push(qe(t, n, !1)), s.join("");
		}
		function W(e, t, n) {
			return B = e, Ke = "xml", t.ignoreDeclaration ? "" : "<?xml" + U(e[t.attributesKey], t, n) + "?>";
		}
		function Je(e, t, n) {
			if (t.ignoreInstruction) return "";
			for (var r in e) if (e.hasOwnProperty(r)) break;
			var i = "instructionNameFn" in t ? t.instructionNameFn(r, e[r], Ke, B) : r;
			return typeof e[r] == "object" ? "<?" + (Ke = i) + U((B = e)[r][t.attributesKey], t, n) + "?>" : (n = e[r] || "", "<?" + i + ((n = "instructionFn" in t ? t.instructionFn(n, r, Ke, B) : n) ? " " + n : "") + "?>");
		}
		function Ye(e, t) {
			return t.ignoreComment ? "" : "<!--" + ("commentFn" in t ? t.commentFn(e, Ke, B) : e) + "-->";
		}
		function Xe(e, t) {
			return t.ignoreCdata ? "" : "<![CDATA[" + ("cdataFn" in t ? t.cdataFn(e, Ke, B) : e.replace("]]>", "]]]]><![CDATA[>")) + "]]>";
		}
		function Ze(e, t) {
			return t.ignoreDoctype ? "" : "<!DOCTYPE " + ("doctypeFn" in t ? t.doctypeFn(e, Ke, B) : e) + ">";
		}
		function Qe(e, t) {
			return t.ignoreText ? "" : (e = (e = (e = "" + e).replace(/&amp;/g, "&")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "textFn" in t ? t.textFn(e, Ke, B) : e);
		}
		function $e(e, t, n) {
			Ke = (B = e).name;
			var r = [], i = "elementNameFn" in t ? t.elementNameFn(e.name, e) : e.name, a = (r.push("<" + i), e[t.attributesKey] && r.push(U(e[t.attributesKey], t, n)), e[t.elementsKey] && e[t.elementsKey].length || e[t.attributesKey] && e[t.attributesKey]["xml:space"] === "preserve");
			return (a ||= "fullTagEmptyElementFn" in t ? t.fullTagEmptyElementFn(e.name, e) : t.fullTagEmptyElement) ? (r.push(">"), e[t.elementsKey] && e[t.elementsKey].length && (r.push(et(e[t.elementsKey], t, n + 1)), Ke = (B = e).name), r.push(t.spaces && function(e, t) {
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
		function et(e, t, n, r) {
			return e.reduce(function(e, i) {
				var a = qe(t, n, r && !e);
				switch (i.type) {
					case "element": return e + a + $e(i, t, n);
					case "comment": return e + a + Ye(i[t.commentKey], t);
					case "doctype": return e + a + Ze(i[t.doctypeKey], t);
					case "cdata": return e + (t.indentCdata ? a : "") + Xe(i[t.cdataKey], t);
					case "text": return e + (t.indentText ? a : "") + Qe(i[t.textKey], t);
					case "instruction":
						var o = {};
						return o[i[t.nameKey]] = i[t.attributesKey] ? i : i[t.instructionKey], e + (t.indentInstruction ? a : "") + Je(o, t, n);
				}
			}, "");
		}
		function tt(e, t, n) {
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
		function nt(e, t, n, r) {
			var i, a, o, s = [];
			for (a in e) if (e.hasOwnProperty(a)) for (o = H(e[a]) ? e[a] : [e[a]], i = 0; i < o.length; ++i) {
				switch (a) {
					case t.declarationKey:
						s.push(W(o[i], t, n));
						break;
					case t.instructionKey:
						s.push((t.indentInstruction ? qe(t, n, r) : "") + Je(o[i], t, n));
						break;
					case t.attributesKey:
					case t.parentKey: break;
					case t.textKey:
						s.push((t.indentText ? qe(t, n, r) : "") + Qe(o[i], t));
						break;
					case t.cdataKey:
						s.push((t.indentCdata ? qe(t, n, r) : "") + Xe(o[i], t));
						break;
					case t.doctypeKey:
						s.push(qe(t, n, r) + Ze(o[i], t));
						break;
					case t.commentKey:
						s.push(qe(t, n, r) + Ye(o[i], t));
						break;
					default: s.push(qe(t, n, r) + function(e, t, n, r, i) {
						B = e, Ke = t;
						var a = "elementNameFn" in n ? n.elementNameFn(t, e) : t;
						if (e == null || e === "") return "fullTagEmptyElementFn" in n && n.fullTagEmptyElementFn(t, e) || n.fullTagEmptyElement ? "<" + a + "></" + a + ">" : "<" + a + "/>";
						var o = [];
						if (t) {
							if (o.push("<" + a), typeof e != "object") return o.push(">" + Qe(e, n) + "</" + a + ">"), o.join("");
							e[n.attributesKey] && o.push(U(e[n.attributesKey], n, r));
							var s = tt(e, n, !0) || e[n.attributesKey] && e[n.attributesKey]["xml:space"] === "preserve";
							if (!(s ||= "fullTagEmptyElementFn" in n ? n.fullTagEmptyElementFn(t, e) : n.fullTagEmptyElement)) return o.push("/>"), o.join("");
							o.push(">");
						}
						return o.push(nt(e, n, r + 1, !1)), B = e, (Ke = t) && o.push((i ? qe(n, r, !1) : "") + "</" + a + ">"), o.join("");
					}(o[i], a, t, n, tt(o[i], t)));
				}
				r &&= !s.length;
			}
			return s.join("");
		}
		function rt(e, t) {
			n = t, n = V.copyOptions(n), V.ensureFlagExists("ignoreDeclaration", n), V.ensureFlagExists("ignoreInstruction", n), V.ensureFlagExists("ignoreAttributes", n), V.ensureFlagExists("ignoreText", n), V.ensureFlagExists("ignoreComment", n), V.ensureFlagExists("ignoreCdata", n), V.ensureFlagExists("ignoreDoctype", n), V.ensureFlagExists("compact", n), V.ensureFlagExists("indentText", n), V.ensureFlagExists("indentCdata", n), V.ensureFlagExists("indentAttributes", n), V.ensureFlagExists("indentInstruction", n), V.ensureFlagExists("fullTagEmptyElement", n), V.ensureFlagExists("noQuotesForNativeAttributes", n), V.ensureSpacesExists(n), typeof n.spaces == "number" && (n.spaces = Array(n.spaces + 1).join(" ")), V.ensureKeyExists("declaration", n), V.ensureKeyExists("instruction", n), V.ensureKeyExists("attributes", n), V.ensureKeyExists("text", n), V.ensureKeyExists("comment", n), V.ensureKeyExists("cdata", n), V.ensureKeyExists("doctype", n), V.ensureKeyExists("type", n), V.ensureKeyExists("name", n), V.ensureKeyExists("elements", n), V.checkFnExists("doctype", n), V.checkFnExists("instruction", n), V.checkFnExists("cdata", n), V.checkFnExists("comment", n), V.checkFnExists("text", n), V.checkFnExists("instructionName", n), V.checkFnExists("elementName", n), V.checkFnExists("attributeName", n), V.checkFnExists("attributeValue", n), V.checkFnExists("attributes", n), V.checkFnExists("fullTagEmptyElement", n);
			var n, r = [];
			return B = e, Ke = "_root_", (t = n).compact ? r.push(nt(e, t, 0, !0)) : (e[t.declarationKey] && r.push(W(e[t.declarationKey], t, 0)), e[t.elementsKey] && e[t.elementsKey].length && r.push(et(e[t.elementsKey], t, 0, !r.length))), r.join("");
		}
		var it, at = rt, ot = l({
			xml2js: Ue,
			xml2json: function(e, t) {
				var n;
				return t = t, t = We.copyOptions(t), We.ensureSpacesExists(t), t = Ge(e, e = t), n = "compact" in e && e.compact ? "_parent" : "parent", ("addParent" in e && e.addParent ? JSON.stringify(t, function(e, t) {
					return e === n ? "_" : t;
				}, e.spaces) : JSON.stringify(t, null, e.spaces)).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
			},
			js2xml: rt,
			json2xml: function(e, t) {
				var n = null;
				if (typeof (e = e instanceof Buffer ? e.toString() : e) == "string") try {
					n = JSON.parse(e);
				} catch {
					throw Error("The JSON structure is invalid");
				}
				else n = e;
				return at(n, t);
			}
		}), st = {
			raster: {},
			vector: {}
		};
		function ct(e) {
			return e && (e = ot.xml2js(e), e.elements && 0 < e.elements.length && (e.elements.length !== 1 && console.warn("invalid xml!"), e.elements[0]) && e.elements[0].elements) ? e.elements[0].elements.map(function(e) {
				var t = e.attributes;
				return e.elements && 0 < e.elements.length && (t.options = e.elements.map(function(e) {
					return e.elements[0].text;
				})), t;
			}) : null;
		}
		function lt() {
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
					openOptionsList: ct(b.GDALGetMetadataItem(o, "DMD_OPENOPTIONLIST", null)),
					creationOptionList: ct(b.GDALGetMetadataItem(o, "DMD_CREATIONOPTIONLIST", null)),
					layerCreationOptionList: ct(b.GDALGetMetadataItem(o, "DS_LAYER_CREATIONOPTIONLIST", null)),
					helpUrl: b.GDALGetMetadataItem(o, "DMD_HELPTOPIC", null)
				});
				s.isRaster && (st.raster[s.shortName] = t(t({ index: a }, s), {}, { type: "raster" })), s.isVector && (st.vector[s.shortName] = t(t({ index: a }, s), {}, { type: "vector" }));
			}
		}
		function ut(e) {
			var t = b.GDALGetFileList(e);
			if (!t) return [];
			for (var n = [], r = 0; r < 100; r += 1) {
				var i = b.Module.HEAP32[t + 4 * r >> 2];
				if (i === 0) break;
				i = b.Module.UTF8ToString(i), n.push(i);
			}
			return n;
		}
		function dt(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = S(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALInfoOptionsNew(o.ptr, null)), c = b.GDALInfo(e.pointer, s);
				b.GDALInfoOptionsFree(s), C(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function ft(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = S(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALVectorInfoOptionsNew(o.ptr, null)), c = b.GDALVectorInfo(e.pointer, s);
				b.GDALVectorInfoOptionsFree(s), C(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function pt() {
			!p && typeof importScripts != "function" || b.Module.FS.unmount(w);
		}
		var mt = {
			ogr2ogr: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = S(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALVectorTranslateOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-f") + 1), u = "unknown", l = (l !== 0 && (l = t[l], d = st.vector[l]) && (u = l === "MapInfo File" && t.indexOf("FORMAT=MIF") !== -1 ? "mif" : d.extension), n || e.path.split(".", 1)[0]), d = `${T}/${l}.${u}`, c = b.GDALVectorTranslate(d, null, 1, c, s, null), f = ut(c);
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
					}), b.GDALTranslateOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "unknown", c = (c !== 0 && (c = t[c], c = st.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${T}/${c}.${l}`, d = b.GDALTranslate(u, e.pointer, s, null), f = ut(d);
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
					}), b.GDALRasterizeOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "tif", c = (c !== 0 && (c = t[c], c = st.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${T}/${c}.${l}`, d = b.GDALRasterize(u, null, e.pointer, s, null), f = ut(d);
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
					}), b.GDALWarpAppOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-of") + 1), u = "unknown", l = (l !== 0 && (l = t[l], l = st.raster[l]) && (u = l.extension), n || e.path.split(".", 1)[0]), d = `${T}/${l}.${u}`, c = b.GDALWarp(d, null, 1, c, s, null), f = ut(c);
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
			gdalinfo: dt,
			ogrinfo: ft,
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
							it !== e && (it && pt(), it = e, b.Module.FS.mount(b.Module.NODEFS, { root: e }, w)), t.push({ name: n });
						}), e(t)) : typeof importScripts == "function" ? (it && pt(), b.Module.FS.mount(b.Module.WORKERFS, { files: o }, w), it = !0, e(o)) : (n = [], o.forEach(function(e) {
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
							e = dt(l[t]).then(function(e) {
								if (e && e.bands) {
									var n = e.size && 2 <= e.size.length && (0 < e.size[0] || 0 < e.size[1]);
									if (l[t].type = 0 < e.bands.length && n ? "raster" : "vector", l[t].type === "vector") return ft(l[t]).then(function(e) {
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
			drivers: st,
			Module: b.Module
		};
		function ht(e) {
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
		var gt, _t = {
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
		}(), Ae = new Proxy({}, { get: function(e, t) {
			return t === "then" || t === "catch" ? e : t === "drivers" ? _t.drivers : function() {
				var e = [...arguments];
				return new Promise(function(n, r) {
					_t.gdalWorkerWrapper.call({
						func: t,
						params: e
					}).then(function(e) {
						n(e);
					}).catch(function(e) {
						return r(e);
					});
				});
			};
		} }), vt = {
			variables: _t,
			WorkerWrapper: _,
			gdalProxy: Ae
		};
		function yt() {
			var e, t, n = 0 < arguments.length && arguments[0] !== void 0 ? arguments[0] : {};
			return gt ||= p || !1 === n.useWorker ? new Promise(function(e, t) {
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
					]), b.GDALDestroyGenImgProjTransformer = t.cwrap("GDALDestroyGenImgProjTransformer", null, ["number"]), b.OSRSetFromUserInput = t.cwrap("OSRSetFromUserInput", "number", ["number", "string"]), b.OSRExportToWkt = t.cwrap("OSRExportToWkt", "number", ["number", "number"]), b.GDALGetSpatialRef = t.cwrap("GDALGetSpatialRef", "number", ["number"]), b.CPLAtof = t.cwrap("CPLAtof", "number", ["string"]), b.OSRSetAxisMappingStrategy = t.cwrap("OSRSetAxisMappingStrategy", null, ["number", "number"]), b.GDALInfo = t.cwrap("GDALInfo", "string", ["number", "number"]), b.GDALInfoOptionsNew = t.cwrap("GDALInfoOptionsNew", "number", ["number", "number"]), b.GDALInfoOptionsFree = t.cwrap("GDALInfoOptionsFree", null, ["number"]), b.GDALVectorInfo = t.cwrap("GDALVectorInfo", "string", ["number", "number"]), b.GDALVectorInfoOptionsNew = t.cwrap("GDALVectorInfoOptionsNew", "number", ["number", "number"]), b.GDALVectorInfoOptionsFree = t.cwrap("GDALVectorInfoOptionsFree", null, ["number"]), b.GDALGetFileList = t.cwrap("GDALGetFileList", "number", ["number"])), r.FS.mkdir(w), r.FS.mkdir(T), n.dest && (t = n.dest, E = t, e = n.dest, p) && b.Module.FS.mount(b.Module.NODEFS, { root: e }, T), lt();
				}, r.locateFile = function(e) {
					var t = e, e = (n.paths && n.paths.wasm && e.split(".").pop() === "wasm" ? t = n.paths.wasm : n.paths && n.paths.data && e.split(".").pop() === "data" && (t = n.paths.data), ""), e = (n.path ? (e = n.path).slice(-1) !== "/" && (e += "/") : p && (e = "node_modules/gdal3.js/dist/package/"), e + t);
					return e = p || e.substring(0, 4) === "http" || e[0] === "/" ? e : `/${e}`;
				}, p && (r.getPreloadedPackage = function(e) {
					return f.readFileSync(`./${e}`, { flag: "r" }).buffer;
				}), y(b.Module).then(function() {
					e(mt);
				});
			}) : (e = n.paths && n.paths.js || "gdal3.js", t = "", n.path && (t = n.path).slice(-1) !== "/" && (t += "/"), new Promise(function(r) {
				vt.variables.gdalWorkerWrapper = new vt.WorkerWrapper(`${t}${e}`, n, function(e) {
					vt.variables.drivers = e, r(vt.gdalProxy);
				});
			}));
		}
		return p && (global.location = { pathname: "./" }), typeof window < "u" && (window.initGdalJs = yt), typeof importScripts == "function" && ht(yt), yt;
	});
})))();
var Sb = "gdal3.js", Cb = "2.8.1", wb = [
	"dd2vtt",
	"uvtt",
	"df2vtt"
], Tb = {
	fileBytes: 157286400,
	wallSegments: 2e4,
	lights: 2e3,
	mapCells: 4096,
	cellPixels: 10,
	distance: 1e6,
	imagePixels: 268435456,
	floors: 32,
	floorsBytes: 419430400
}, Eb = /* @__PURE__ */ new Set([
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
function Db(e) {
	return !!e && typeof e == "object" && !Array.isArray(e) && Eb.has(e.type);
}
var Ob = (e) => wb.includes(e.split(".").pop()?.toLowerCase() ?? ""), kb = (e) => !!e && typeof e == "object" && !Array.isArray(e), Ab = (e) => kb(e) && typeof e._id == "string" && !!e._id && typeof e.name == "string" && (Array.isArray(e.levels) || Array.isArray(e.walls) || kb(e.grid) && ("background" in e || "img" in e || "width" in e)), jb = (e) => kb(e) && typeof e.name == "string" && typeof e._id == "string" && Array.isArray(e.pages), Mb = (e) => {
	if (!kb(e) || typeof e.name != "string" || Ab(e)) return !1;
	let t = e;
	return Array.isArray(t.scenes) || Array.isArray(t.journal);
};
function Nb(e) {
	let t = Array.isArray(e) ? e : [e];
	return t.length ? t.every(Ab) ? "Scene" : t.every(jb) ? "JournalEntry" : !Array.isArray(e) && Mb(e) ? "Adventure" : null : null;
}
var Pb = ["map", "mapPlayer"];
function Fb(e) {
	if (!kb(e)) return !1;
	let t = Object.values(e);
	return t.length ? t.every((e) => kb(e) && typeof e.id == "string" && (e.prop === "adventure" || e.prop === "book") && Array.isArray(e.chapters) && e.chapters.length > 0 && e.chapters.every((e) => kb(e) && Array.isArray(e.images) && e.images.length > 0 && e.images.every((e) => kb(e) && e.type === "image" && Pb.includes(e.imageType)))) : !1;
}
var Ib = 85.0511287798066, Lb = (e) => Math.max(-85.0511287798066, Math.min(Ib, e)), Rb = (e, t) => (e + 180) / 360 * 2 ** t, zb = (e, t) => {
	let n = Lb(e) * Math.PI / 180;
	return (1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2 * 2 ** t;
}, Bb = (e, t) => Math.floor(Rb(e, t)), Vb = (e, t) => Math.floor(zb(e, t)), Hb = (e) => {
	let t = Math.round(e);
	return Math.abs(e - t) < 1e-9 ? t - 1 : Math.floor(e);
};
function Ub(e) {
	let t = 2 ** e.z, n = (e) => e / t * 360 - 180, r = (e) => Math.atan(Math.sinh(Math.PI * (1 - 2 * e / t))) * 180 / Math.PI;
	return {
		west: n(e.x),
		east: n(e.x + 1),
		north: r(e.y),
		south: r(e.y + 1)
	};
}
function Wb(e, t, n, r = 256) {
	if (!Number.isInteger(n) || n < e.minzoom || n > e.maxzoom) return {
		tiles: [],
		problems: [`缩放 ${n} 不在服务提供的 ${e.minzoom}–${e.maxzoom} 之内`]
	};
	let [i, a, o, s] = e.bounds, c = Math.max(t.west, i), l = Math.min(t.east, o), u = Math.max(t.south, a), d = Math.min(t.north, s);
	if (!(c < l && u < d)) return {
		tiles: [],
		problems: ["要的范围不在服务范围之内"]
	};
	let f = 2 ** n - 1, p = Math.max(0, Bb(c, n)), m = Math.min(f, Hb(Rb(l, n))), h = Math.max(0, Vb(d, n)), g = Math.min(f, Hb(zb(u, n))), _ = (m - p + 1) * (g - h + 1);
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
function Gb(e, t) {
	let n = e.tiles[(t.x + t.y) % e.tiles.length], r = 2 ** t.z - 1 - t.y, i = e.scheme === "tms" ? r : t.y;
	return n.replaceAll("{z}", String(t.z)).replaceAll("{x}", String(t.x)).replaceAll("{-y}", String(r)).replaceAll("{y}", String(i));
}
var Kb = (e) => `${e.z}/${e.x}/${e.y}`, qb = /^(?:(.*)\/)?(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.(png|jpe?g|webp)$/i;
function Jb(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = qb.exec(n);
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
function Yb(e, t, n) {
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
var Xb = {
	png: 2,
	jpg: 3,
	webp: 4
};
function Zb(e, t) {
	let n = Infinity, r = -Infinity, i = Infinity, a = Infinity, o = -Infinity, s = -Infinity, c = /* @__PURE__ */ new Map();
	for (let l of e) {
		n = Math.min(n, l.z), r = Math.max(r, l.z), c.set(l.ext, (c.get(l.ext) ?? 0) + 1);
		let e = t === "tms" ? 2 ** l.z - 1 - l.y : l.y, u = Ub({
			z: l.z,
			x: l.x,
			y: e
		});
		i = Math.min(i, u.west), o = Math.max(o, u.east), a = Math.min(a, u.south), s = Math.max(s, u.north);
	}
	let l = [...c].sort((e, t) => t[1] - e[1])[0]?.[0] ?? "png";
	return {
		minZoom: n,
		maxZoom: r,
		tileType: Xb[l] ?? 0,
		minLon: i,
		minLat: a,
		maxLon: o,
		maxLat: s,
		numAddressedTiles: e.length
	};
}
var Qb = class {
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
}, $b = (e, t, n) => String.fromCharCode(...e.slice(t, t + n)), ex = (e, ...t) => t.includes(e.split(".").pop()?.toLowerCase() ?? ""), tx = async (e) => {
	let t = await e.json();
	return t && typeof t == "object" && !Array.isArray(t) ? t : null;
}, nx = (e) => !!e && !!e.asset?.version;
function rx(e) {
	let t = Object.keys(e).filter((e) => /\.kml$/i.test(e));
	return t.find((e) => !e.includes("/")) ?? t[0] ?? null;
}
var ix = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i, ax = (e) => ox.find((t) => t.id === e)?.baseAs ?? (e === "gdal" ? "raster" : null), ox = [
	{
		id: "qgis",
		lib: "fast-xml-parser（工程结构）+ GDAL（数据与筛选）",
		version: "5.12.1",
		cacheVersion: 3,
		families: ["base", "data"],
		label: "QGIS 工程",
		detect: { test: (e) => ex(e.name, "qgs", "qgz") }
	},
	{
		id: "fvtt",
		lib: "Foundry 文档原样 JSON（场景 / 日志 / 冒险）",
		version: "1",
		cacheVersion: 4,
		families: ["data"],
		label: "FVTT 场景 / 日志 / 冒险",
		detect: { test: async (e) => !Ob(e.name) && !!Nb(await e.json()) }
	},
	{
		id: "5etools-maps",
		lib: "作者 MapsUtil.getImageData 返回（gendata-maps.json 同格式，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		families: ["data"],
		label: "5etools 地图数据",
		system: "dnd5e",
		detect: { test: async (e) => Fb(await e.json()) }
	},
	{
		id: "uvtt",
		lib: "atlas-vtt（校验）",
		version: "vendored",
		cacheVersion: 1,
		families: ["base", "data"],
		label: "Universal VTT",
		detect: { test: (e) => Ob(e.name) }
	},
	{
		id: "tiledir",
		lib: "XYZ / TMS 瓦片目录约定（TMS 规范 tilemapresource.xml、TileJSON 3.0.0 scheme）",
		version: "1",
		cacheVersion: 1,
		families: ["base"],
		baseAs: "tiles",
		nameFrom: "folder",
		label: "瓦片目录",
		fixedItems: ["tiles"],
		detect: { test: async (e) => /\.xml$/i.test(e.name) ? !!Yb(e.name, await e.text()) : /\.json$/i.test(e.name) ? !!Yb(e.name, "", await e.json()) : !1 }
	},
	{
		id: "kml",
		lib: "@tmcw/togeojson 7.1.4（要素）+ @xmldom/xmldom 0.9.12 + 原 XML 树",
		version: "7.1.4",
		cacheVersion: 3,
		families: ["data"],
		label: "KML / KMZ",
		fixedItems: ["placemarks"],
		detect: { test: async (e) => {
			if (ex(e.name, "kml")) return /<kml[\s>]/.test(await e.text());
			if (!ex(e.name, "kmz")) return !1;
			let t = await e.zip(), n = t ? rx(t) : null;
			return !!t && !!n && /<kml[\s>]/.test(new TextDecoder().decode(t[n].slice(0, 2048)));
		} }
	},
	{
		id: "geojson",
		lib: "GeoJSON（RFC 7946，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		families: ["data"],
		label: "GeoJSON",
		fixedItems: ["features", "geometry"],
		detect: { test: async (e) => Db(await e.json()) }
	},
	{
		id: "topojson",
		lib: "TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）",
		version: "1",
		cacheVersion: 1,
		families: ["data"],
		label: "TopoJSON",
		detect: { test: async (e) => (await tx(e))?.type === "Topology" }
	},
	{
		id: "cityjson",
		lib: "CityJSON（cityjson.org 规范，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		families: ["base"],
		label: "CityJSON",
		detect: { test: async (e) => (await tx(e))?.type === "CityJSON" }
	},
	{
		id: "tileset3d",
		lib: "3D Tiles（OGC 规范，tileset.json 原样）",
		version: "1",
		cacheVersion: 1,
		families: ["base"],
		label: "3D Tiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			let t = await tx(e);
			return nx(t) && !!t?.root;
		} }
	},
	{
		id: "gltf",
		lib: "glTF-Transform",
		version: "4.5.1",
		cacheVersion: 1,
		families: ["base"],
		label: "glTF / GLB",
		fixedItems: ["meshes", "nodes"],
		detect: { test: async (e) => $b(e.head, 0, 4) === "glTF" || ex(e.name, "gltf") && nx(await tx(e)) }
	},
	{
		id: "pmtiles",
		lib: "pmtiles",
		version: "4.5.0",
		cacheVersion: 2,
		families: ["base", "data"],
		baseAs: "tiles",
		label: "PMTiles",
		fixedItems: ["tiles"],
		detect: { test: (e) => $b(e.head, 0, 7) === "PMTiles" }
	},
	{
		id: "flatgeobuf",
		lib: "flatgeobuf",
		version: "4.6.1",
		cacheVersion: 1,
		families: ["data"],
		label: "FlatGeobuf",
		fixedItems: ["features"],
		detect: { test: (e) => e.head[0] === 102 && e.head[1] === 103 && e.head[2] === 98 }
	},
	{
		id: "pdf",
		lib: "pdf.js",
		version: "6.5.438",
		cacheVersion: 1,
		families: ["base"],
		label: "PDF",
		fixedItems: ["pages", "layers"],
		detect: { test: (e) => $b(e.head, 0, 4) === "%PDF" }
	},
	{
		id: "video",
		lib: "浏览器视频元素",
		version: "1",
		cacheVersion: 1,
		families: ["base"],
		baseAs: "video",
		label: "视频",
		fixedItems: ["video"],
		detect: { test: (e) => e.head[0] === 26 && e.head[1] === 69 && e.head[2] === 223 && e.head[3] === 163 || $b(e.head, 4, 4) === "ftyp" }
	},
	{
		id: "image",
		lib: "浏览器图片解码 + GDAL（配准、像素原值）",
		version: "1",
		cacheVersion: 2,
		families: ["base"],
		label: "图片",
		fixedItems: ["image"],
		detect: {
			test: (e) => !!yb(e.head),
			gdal: "sidecars"
		}
	},
	{
		id: "mesh",
		lib: "three（STL / OBJ / PLY 读取器）",
		version: "0.187.0",
		cacheVersion: 1,
		families: ["base"],
		label: "网格模型",
		fixedItems: ["meshes"],
		detect: { test: (e) => $b(e.head, 0, 4) === "ply\n" || $b(e.head, 0, 5) === "ply\r\n" || ex(e.name, "stl", "obj") }
	},
	{
		id: "svg",
		lib: "fast-xml-parser（整份 SVG 文档）",
		version: "5.12.1",
		cacheVersion: 1,
		families: ["base"],
		label: "SVG",
		fixedItems: ["svg"],
		detect: { test: async (e) => ix.test(await e.text()) }
	},
	{
		id: "tiles",
		lib: "XYZ / TMS 瓦片约定 + TileJSON 3.0.0 服务描述",
		version: "1",
		cacheVersion: 1,
		families: ["base"],
		baseAs: "tiles",
		label: "在线瓦片服务",
		fixedItems: ["tiles"],
		serves: [
			"xyz",
			"tms",
			"tilejson"
		]
	},
	{
		id: "none",
		lib: "（没有读取器）",
		version: "0",
		cacheVersion: 0,
		families: [],
		label: "没有读取器"
	},
	{
		id: "gdal",
		lib: Sb,
		version: Cb,
		cacheVersion: 4,
		families: ["base", "data"],
		label: "GDAL",
		detect: { gdal: "open" }
	}
], sx = (e) => {
	let t = ox.find((t) => t.id === e);
	if (!t) throw Error(`没有登记的读取器：${e}`);
	return t;
};
async function cx(e, t) {
	let n = sx(e.reader), r = new Map(t.map((e) => [e.path, e.hash])), i = (e) => [e, r.get(e) ?? ""], a = e.location?.kind === "service" ? [lx({
		protocol: e.location.protocol,
		options: e.location.options ?? {}
	})] : [], o = JSON.stringify([
		n.id,
		n.version,
		n.cacheVersion,
		i(e.entry),
		[...e.deps].sort().map(i),
		lx(e.open),
		...a
	]), s = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o));
	return [...new Uint8Array(s)].map((e) => e.toString(16).padStart(2, "0")).join("");
}
function lx(e) {
	return Array.isArray(e) ? e.map(lx) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, lx(e[t])])) : e;
}
// src/core/map/sources/records.ts
var ux = "$deleted", dx = (e, t) => JSON.stringify([e, t]);
function fx(e) {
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
var px = Lv({
	hash: $().min(1),
	name: $(),
	path: $().min(1),
	size: wv(),
	mime: $(),
	asset: $()
}), mx = Vv("kind", [
	Lv({ kind: Yv("asset") }),
	Lv({
		kind: Yv("url"),
		url: $().min(1),
		auth: Lv({ ref: $().min(1) }).optional()
	}),
	Lv({
		kind: Yv("service"),
		protocol: $().min(1),
		url: $().min(1),
		auth: Lv({ ref: $().min(1) }).optional(),
		options: Gv($(), Av()).optional()
	}),
	Lv({
		kind: Yv("library"),
		pack: $().min(1),
		ref: $().min(1)
	})
]), hx = Lv({
	id: $().min(1),
	location: mx.optional(),
	reader: $().min(1),
	entry: $().min(1),
	deps: Pv($()),
	open: Gv($(), Av()),
	uses: Pv(Lv({
		as: qv([
			"base",
			"data",
			"notes"
		]),
		scene: $().optional(),
		level: $().optional(),
		view: Gv($(), Lv({})).optional()
	})),
	view: Gv($(), Lv({})),
	name: $(),
	batch: $().min(1),
	files: Pv(px),
	parent: $().optional(),
	edits: Gv($(), Lv({})).optional()
}), gx = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function _x(e) {
	let t = gx(e) && Array.isArray(e.sources) ? e.sources : [], n = [], r = [];
	return t.forEach((e, t) => {
		let i = hx.safeParse(e);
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
function vx(e, t) {
	let n = e.filter((e) => e.batch === t), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let t of e.files) r.has(t.path) || r.set(t.path, t);
	return {
		files: [...r.values()],
		sources: n
	};
}
function yx(e, t, n, r = {}) {
	let i = /* @__PURE__ */ new Set([e.entry, ...e.deps]), a = t.filter((e) => i.has(e.path));
	if (a.length !== i.size) throw Error(`「${e.entry}」用到的原件不全`);
	let o = e.entry.split("/"), s = sx(e.reader).nameFrom === "folder" && o.length > 1 ? o[o.length - 2] : o.pop();
	return {
		...e,
		name: r.name ?? s ?? e.entry,
		batch: n,
		files: a,
		...r.parent ? { parent: r.parent } : {}
	};
}
var bx = (e, t, n, r) => e.filter((e) => e.uses.some((e) => e.scene === t && (!e.level || e.level === n) && (!r || e.as === r))), xx = (e) => `${e.as}:${e.scene ?? ""}:${e.level ?? ""}`, Sx = (e, t) => e.uses.find((e) => xx(e) === t);
function Cx(e, t, n) {
	let r = n ? Sx(e, n)?.view?.[t] : void 0;
	return {
		...e.view[t] ?? {},
		...r ?? {}
	};
}
var wx = (e) => gx(e) && Array.isArray(e.sources) ? e.sources : [], Tx = (e, t) => ({
	...gx(e) ? e : {},
	sources: t
}), Ex = (e) => gx(e) && typeof e.id == "string" ? e.id : null;
function Dx(e, t) {
	let n = t.filter((e) => !e.uses.length);
	if (n.length) throw Error(`来源没挂到任何地图上、也没进笔记库，不能存：${n.map((e) => e.name).join("、")}`);
	let r = [...wx(e)];
	for (let e of t) {
		let t = r.findIndex((t) => Ex(t) === e.id);
		t >= 0 ? r[t] = e : r.push(e);
	}
	return Tx(e, r);
}
function Ox(e, t, n) {
	let r = !1, i = wx(e).map((e) => Ex(e) === t ? (r = !0, n(e)) : e);
	if (!r) throw Error(`找不到来源：${t}`);
	return Tx(e, i);
}
function kx(e, t) {
	let n = [];
	for (let r of wx(e)) {
		if (!gx(r) || !Array.isArray(r.uses)) {
			n.push(r);
			continue;
		}
		let e = r.uses.filter((e) => e.scene !== t);
		e.length === r.uses.length ? n.push(r) : e.length && n.push({
			...r,
			uses: e
		});
	}
	return Tx(e, n);
}
function Ax(e, t, n, r) {
	let i = [];
	for (let a of wx(e)) {
		if (!gx(a) || !Array.isArray(a.uses) || r.has(Ex(a) ?? "")) {
			i.push(a);
			continue;
		}
		let e = a.uses.filter((e) => e.as !== "base" || e.scene !== t || e.level !== n);
		e.length === a.uses.length ? i.push(a) : e.length && i.push({
			...a,
			uses: e
		});
	}
	return Tx(e, i);
}
function jx(e, t, n) {
	let r = gx(e) ? e : {}, i = (e, t) => {
		let r = { ...e[t] ?? {} };
		for (let [e, t] of Object.entries(n)) t === void 0 ? delete r[e] : r[e] = t;
		Object.keys(r).length ? e[t] = r : delete e[t];
	}, a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(e.source, [...a.get(e.source) ?? [], e]);
	for (let [e, t] of a) r = Ox(r, e, (e) => {
		let n = { ...e.view }, r = e.uses.map((e) => ({
			...e,
			view: { ...e.view ?? {} }
		}));
		for (let a of t) {
			if (!a.use) {
				i(n, a.item);
				continue;
			}
			let t = r.find((e) => xx(e) === a.use);
			if (!t) throw Error(`来源「${e.name}」没有挂在这张图上`);
			if (n[a.item]) {
				for (let e of r) e.view[a.item] = {
					...n[a.item],
					...e.view[a.item]
				};
				delete n[a.item];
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
var Mx = [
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
], Nx = /\{(-?[a-z]+)\}/gi, Px = (e) => new URL(e.replace(Nx, (e, t) => `tpl${t.replace("-", "neg")}tpl`)), Fx = (e) => e.replace(/tpl(neg)?([a-z]+)tpl/gi, (e, t, n) => `{${t ? "-" : ""}${n}}`);
function Ix(e) {
	let t;
	try {
		t = Px(e);
	} catch {
		return [];
	}
	let n = [];
	for (let e of new Set(t.searchParams.keys())) {
		let t = Mx.find((t) => t.test.test(e));
		t && n.push({
			param: e,
			by: t.by
		});
	}
	let r = new URLSearchParams(t.hash.replace(/^#/, ""));
	for (let e of new Set(r.keys())) {
		let t = Mx.find((t) => t.test.test(e));
		t && !n.some((t) => t.param === e) && n.push({
			param: e,
			by: t.by
		});
	}
	return n;
}
function Lx(e) {
	try {
		let t = Px(e);
		return Fx(`${t.protocol}//${t.host}${decodeURI(t.pathname)}`) + (t.search || t.hash ? "?…" : "");
	} catch {
		return "（不合法的地址）";
	}
}
function Rx(e) {
	return e.kind === "asset" ? "本机资产库" : e.kind === "library" ? `资料库「${e.pack}」的「${e.ref}」` : `${e.kind === "service" ? `在线服务（${e.protocol}）` : "在线文件"}「${Lx(e.url)}」`;
}
function zx(e) {
	if (e.kind !== "url" && e.kind !== "service") return;
	Bx(e.url);
	let t = Ix(e.url);
	if (t.length) throw Error(`地址「${Lx(e.url)}」里带了临时授权或密钥（${t.map((e) => `${e.param}：${e.by}`).join("；")}），不能写进存档、书架或地图包；请改用本机凭据`);
}
function Bx(e) {
	let t;
	try {
		t = Px(e);
	} catch {
		throw Error("地址不是合法网址");
	}
	if (t.protocol !== "https:" && t.protocol !== "http:") throw Error(`地址「${Lx(e)}」不是 http / https`);
	if (t.username || t.password) throw Error(`地址「${Lx(e)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`);
}
var Vx = /https?:\/\/[^\s"'<>()\\]+/gi;
function Hx(e) {
	if (!/https?:/i.test(e)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.matchAll(Vx)) Ix(n[0].replace(/&amp;/g, "&")).length && t.add(n[0]);
	return [...t];
}
function Ux(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		if (typeof e == "string") for (let n of Hx(e)) t.add(n);
		else if (Array.isArray(e)) for (let t of e) n(t);
		else if (e && typeof e == "object") for (let t of Object.values(e)) n(t);
	};
	return n(e), [...t];
}
function Wx(e, t) {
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
function Gx(e) {
	let t = 0;
	for (; t < e.length && t < 64 && (e[t] === 32 || e[t] === 10 || e[t] === 13 || e[t] === 9 || e[t] === 239 || e[t] === 187 || e[t] === 191);) t++;
	let n = e[t];
	return n !== 123 && n !== 91 && n !== 60 && !(e.length && e.subarray(0, 512).every((e) => e === 9 || e === 10 || e === 13 || e >= 32 && e !== 127)) ? [] : Hx(new TextDecoder("utf-8", { fatal: !1 }).decode(e));
}
// src/core/map/data.ts
var Kx = "trpg-assistant", qx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Jx = Lv({
	_id: $().min(1),
	name: $(),
	sort: wv().optional(),
	background: Lv({ src: $().nullable().optional() }).optional(),
	flags: Gv($(), Av()).optional()
}), Yx = Lv({
	_id: $().min(1),
	name: $(),
	width: wv().optional(),
	height: wv().optional(),
	levels: Pv(Av()).optional(),
	initialLevel: $().nullable().optional(),
	folder: $().nullable().optional(),
	sort: wv().optional(),
	flags: Gv($(), Av()).optional()
}), Xx = Lv({
	_id: $().min(1),
	name: $(),
	type: $(),
	folder: $().nullable().optional(),
	description: $().nullable().optional(),
	sorting: $().optional(),
	sort: wv().optional()
}), Zx = Lv({
	id: $().min(1),
	name: $().min(1),
	members: Pv($().min(1)).min(1)
}), Qx = Lv({
	who: $().min(1),
	at: $().optional(),
	radius: wv().min(.001).max(.8).optional(),
	scene: $().min(1),
	level: $().optional(),
	point: Iv({
		x: wv(),
		y: wv()
	}).optional()
}), $x = [
	"scenes",
	"layers",
	"journal",
	"folders",
	"positions",
	"groups"
];
function eS() {
	return {
		scenes: [],
		layers: [],
		journal: [],
		folders: [],
		positions: [],
		groups: []
	};
}
function tS(e) {
	let t = [];
	if (e == null) return {
		block: eS(),
		problems: t
	};
	if (!qx(e)) return {
		block: eS(),
		problems: ["map"]
	};
	let n = {
		...e,
		...eS()
	};
	for (let r of $x) {
		let i = e[r];
		i !== void 0 && (Array.isArray(i) ? n[r] = i : t.push(`map.${r}`));
	}
	return {
		block: n,
		problems: t
	};
}
function nS(e) {
	let { block: t, problems: n } = tS(e), r = [];
	t.scenes.forEach((e, t) => {
		let i = Yx.safeParse(e);
		i.success ? r.push(i.data) : n.push(`map.scenes.${t}`);
	});
	let i = [];
	t.positions.forEach((e, t) => {
		let r = Qx.safeParse(e);
		r.success ? i.push(r.data) : n.push(`map.positions.${t}`);
	});
	let a = [];
	return t.folders.forEach((e, t) => {
		let r = Xx.safeParse(e);
		r.success ? a.push(r.data) : n.push(`map.folders.${t}`);
	}), {
		view: {
			scenes: r,
			positions: i,
			folders: a
		},
		problems: n
	};
}
function rS(e) {
	let t = e?.flags?.[Kx];
	return qx(t) ? t : {};
}
var iS = (e) => {
	let t = rS(e).parent;
	return typeof t == "string" && t ? t : null;
};
function aS(e) {
	let t = [];
	for (let n of e.levels ?? []) {
		let e = Jx.safeParse(n);
		e.success && t.push(e.data);
	}
	return t.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, t) => (e.l.sort ?? 0) - (t.l.sort ?? 0) || e.i - t.i).map((e) => e.l);
}
var oS = (e) => typeof e.background?.src == "string" && e.background.src ? e.background.src : null, sS = (e) => {
	let t = rS(e).playerImage;
	return typeof t == "string" && t ? t : null;
}, cS = (e) => !!oS(e) || qx(rS(e).tiles), lS = (e) => !aS(e).some(cS);
function uS(e) {
	let t = aS(e);
	return t.find((t) => t._id === e.initialLevel) ?? t[0] ?? null;
}
var dS = "party", fS = "trpgDefaultAtlas", pS = "默认地图集";
function mS(e, t, n = 0) {
	return {
		_id: e,
		name: t,
		type: "Scene",
		description: "",
		folder: null,
		sorting: "a",
		sort: n,
		color: null,
		flags: {}
	};
}
// src/core/map/tree.ts
var hS = (e, t) => e.localeCompare(t, "zh-Hans-CN"), gS = (e) => (t, n) => e === "name" ? hS(t.name, n.name) : (t.sort ?? 0) - (n.sort ?? 0) || hS(t.name, n.name);
function _S(e) {
	let t = new Set(e.map((e) => e.id)), n = new Map(e.map((e) => [e.id, e.parent])), r = /* @__PURE__ */ new Map();
	for (let i of e) {
		let e = n.get(i.id) ?? null;
		if (e && (!t.has(e) || e === i.id) && (e = null), e) {
			let r = /* @__PURE__ */ new Set([i.id]), a = e;
			for (; a;) {
				if (r.has(a)) {
					e = null;
					break;
				}
				r.add(a);
				let i = n.get(a) ?? null;
				a = i && t.has(i) ? i : null;
			}
		}
		r.set(i.id, e);
	}
	return r;
}
function vS(e, t = "name") {
	let n = _S(e), r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.id) ?? null;
		r.has(e) || r.set(e, []), r.get(e).push(t);
	}
	let i = gS(t), a = (e) => [...e].sort(i), o = (e, t) => a(r.get(e) ?? []).map((e) => ({
		item: e,
		depth: t,
		children: o(e.id, t + 1)
	}));
	return o(null, 0);
}
var yS = (e) => ({
	id: e._id,
	parent: iS(e),
	name: e.name,
	...typeof e.sort == "number" ? { sort: e.sort } : {},
	scene: e
}), bS = (e) => _S(e.map(yS));
function xS(e, t = "name") {
	let n = (e) => ({
		scene: e.item.scene,
		depth: e.depth,
		children: e.children.map(n)
	});
	return vS(e.map(yS), t).map(n);
}
function SS(e, t) {
	let n = bS(e), r = /* @__PURE__ */ new Set(), i = !0;
	for (; i;) {
		i = !1;
		for (let [e, a] of n) a && (a === t || r.has(a)) && !r.has(e) && (r.add(e), i = !0);
	}
	return r;
}
function CS(e, t, n = "name") {
	let r = (e) => {
		for (let n of e) {
			if (n.scene._id === t) return n;
			let e = r(n.children);
			if (e) return e;
		}
		return null;
	}, i = r(xS(e, n));
	return i ? OS(i.children).map((e) => ({
		scene: e.scene,
		depth: e.depth - i.depth
	})) : [];
}
function wS(e, t, n) {
	return n === null ? !0 : n === t || !e.some((e) => e._id === n) ? !1 : !SS(e, t).has(n);
}
function TS(e, t) {
	let n = bS(e), r = new Map(e.map((e) => [e._id, e])), i = [], a = r.has(t) ? t : null;
	for (; a;) i.unshift(r.get(a)), a = n.get(a) ?? null;
	return i;
}
function ES(e, t, n) {
	let r = e.find((e) => e._id === n);
	if (!r) return null;
	let i = bS(e), a = i.get(n) ?? null;
	return {
		scene: r,
		newParent: a ? e.find((e) => e._id === a) ?? null : null,
		movedUp: e.filter((e) => i.get(e._id) === n),
		clearsPositions: t.filter((e) => e.scene === n).map((e) => e.who)
	};
}
function DS(e, t, n = "name") {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e) => {
		for (let t of e) i.push(t.scene), a(t.children);
	};
	return a(xS(e, n)), i.filter((e) => e.name.toLowerCase().includes(r));
}
function OS(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push({
			scene: r.scene,
			depth: r.depth
		}), n(r.children);
	};
	return n(e), t;
}
var kS = "放在集顶层（无上级）";
function AS(e, t, n = "name") {
	let r = e.find((e) => e._id === t), i = r ? iS(r) : null, a = i && e.some((e) => e._id === i) ? i : null, o = SS(e, t);
	return [{
		id: null,
		name: kS,
		depth: 0,
		why: a === null ? "当前上级" : ""
	}, ...OS(xS(e, n)).map(({ scene: n, depth: r }) => ({
		id: n._id,
		name: n.name,
		depth: r,
		why: n._id === t ? "当前地图" : o.has(n._id) ? "不能挂到子地图下，会形成循环" : n._id === a ? "当前上级" : wS(e, t, n._id) ? "" : "不能选这张图"
	}))];
}
var jS = (e, t) => AS(e, t).every((e) => !!e.why), MS = (e) => !!e && typeof e == "object" && !Array.isArray(e), NS = (e, t) => `src.${e}.${encodeURIComponent(xx(t))}.`;
function PS(e) {
	let t = (t) => Array.isArray(e[t]) ? e[t].filter(MS) : [], n = new Map(t("layers").map((e) => [String(e.id ?? e._id ?? ""), typeof e.scene == "string" ? e.scene : ""])), r = [];
	for (let e of t("sources")) for (let t of Array.isArray(e.uses) ? e.uses : []) MS(t) && typeof t.scene == "string" && r.push([NS(String(e.id ?? ""), t), t.scene]);
	return (e) => n.get(e) || r.find(([t]) => e.startsWith(t))?.[1] || null;
}
// src/core/map/refs.ts
var FS = (e) => !!e && typeof e == "object" && !Array.isArray(e), IS = (e) => typeof e == "string" ? e : "", LS = {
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
};
function RS(e) {
	let t = zS(e);
	return t && t.kind !== "ext" ? t : null;
}
function zS(e) {
	if (!FS(e) || typeof e.kind != "string") return null;
	let t = LS[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = IS(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	return n;
}
function BS(e) {
	return JSON.stringify([e.kind, ...(LS[e.kind] ?? []).map((t) => e[t])]);
}
function VS(e, t) {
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
function HS(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function US(e) {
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
	let i = LS[n];
	return !i || i.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...i.map((e, t) => [e, r[t]])]);
}
// src/core/map/note-links.ts
var WS = (e) => !!e && typeof e == "object" && !Array.isArray(e), GS = (e) => typeof e == "string" ? e : "", KS = (e) => JSON.stringify([
	BS(e.holder),
	e.note,
	e.page ?? null
]), qS = (e) => JSON.stringify(e.type === "entity" ? [
	BS(e.holder),
	"entity",
	BS(e.to)
] : e.type === "asset" ? [
	BS(e.holder),
	"asset",
	e.use,
	e.src
] : [
	BS(e.holder),
	"url",
	e.url
]);
function JS(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!WS(r)) continue;
		let e = RS(r.holder), i = GS(r.note);
		if (!e || !i) continue;
		let a = GS(r.page), o = {
			holder: e,
			note: i,
			...a ? { page: a } : {}
		}, s = KS(o);
		t.has(s) || (t.add(s), n.push(o));
	}
	return n;
}
function YS(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!WS(r)) continue;
		let e = RS(r.holder);
		if (!e) continue;
		let i = null;
		if (r.type === "entity") {
			let t = zS(r.to);
			t && (i = {
				holder: e,
				type: "entity",
				to: t
			});
		} else if (r.type === "url") {
			let t = GS(r.url);
			/^https?:\/\//i.test(t) && (i = {
				holder: e,
				type: "url",
				url: t,
				...GS(r.title) ? { title: GS(r.title) } : {},
				...GS(r.id) ? { id: GS(r.id) } : {}
			});
		} else if (r.type === "asset") {
			let t = GS(r.src);
			/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(t) && (r.use === "reference" || r.use === "attachment") && (i = {
				holder: e,
				type: "asset",
				src: t,
				use: r.use,
				...GS(r.name) ? { name: GS(r.name) } : {},
				...GS(r.mime) ? { mime: GS(r.mime) } : {}
			});
		}
		if (!i) continue;
		let a = qS(i);
		t.has(a) || (t.add(a), n.push(i));
	}
	return n;
}
function XS(e, t, n) {
	let r = BS(t), i = e.filter((e) => e.note === n && BS(e.holder) === r);
	return i.length ? i.some((e) => !e.page) ? "whole" : i.map((e) => e.page) : null;
}
function ZS(e, t, n, r) {
	let i = BS(t), a = e.filter((e) => e.note !== n || BS(e.holder) !== i);
	if (r === null) return a;
	if (r === "whole") return [...a, {
		holder: t,
		note: n
	}];
	let o = [...new Set(r.filter(Boolean))];
	return [...a, ...o.map((e) => ({
		holder: t,
		note: n,
		page: e
	}))];
}
function QS(e, t, n) {
	return e.filter((e) => HS(e.holder, n) === t);
}
function $S(e, t) {
	return e.map((e) => ({
		...e,
		holder: VS(e.holder, t),
		note: t.notes?.get(e.note) ?? e.note
	}));
}
function eC(e, t) {
	return e.map((e) => ({
		...e,
		holder: VS(e.holder, t),
		...e.type === "entity" ? { to: VS(e.to, t) } : {}
	}));
}
function tC(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Set();
	for (let e of t) {
		let i = JSON.stringify([BS(e.holder), e.note]);
		if (r.has(i) || (r.add(i), XS(n, e.holder, e.note) !== null)) continue;
		let a = XS(t, e.holder, e.note);
		n = ZS(n, e.holder, e.note, a === null ? null : a);
	}
	return n;
}
function nC(e, t) {
	let n = new Set(e.map(qS)), r = [...e];
	for (let e of t) {
		let t = qS(e);
		n.has(t) || (n.add(t), r.push(e));
	}
	return r;
}
// src/core/map/ops.ts
var rC = (e) => !!e && typeof e == "object" && !Array.isArray(e), iC = (e) => rC(e) && typeof e._id == "string" ? e._id : null;
function aC(e, t) {
	return {
		...rC(e) ? e : {},
		...t
	};
}
function oC(e, t, n) {
	let r = rC(e.flags) ? e.flags : {}, i = { ...rC(r["trpg-assistant"]) ? r[Kx] : {} };
	return n === void 0 ? delete i[t] : i[t] = n, {
		...e,
		flags: {
			...r,
			[Kx]: i
		}
	};
}
function sC(e, t) {
	let { block: n } = tS(e);
	if (n.scenes.some((e) => iC(e) === t._id)) throw Error(`地图编号重复：${t._id}`);
	return aC(e, { scenes: [...n.scenes, t] });
}
function cC(e, t) {
	let { block: n } = tS(e), r = !1, i = n.scenes.map((e) => iC(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图：${t._id}`);
	return aC(e, { scenes: i });
}
function lC(e, t) {
	let { block: n } = tS(e);
	if (!n.scenes.find((e) => iC(e) === t)) throw Error(`找不到地图：${t}`);
	let r = bS(nS(e).view.scenes), i = r.get(t) ?? null, a = [], o = n.scenes.filter((e) => iC(e) !== t).map((e) => {
		let n = iC(e);
		return !n || r.get(n) !== t ? e : (a.push(n), oC(e, "parent", i ?? void 0));
	}), s = n.positions.filter((e) => !(rC(e) && e.scene === t)), c = n.layers.filter((e) => !(rC(e) && e.scene === t)), l = PS(n), u = (e) => HS(e, l) === t;
	return {
		map: kx(aC(e, {
			scenes: o,
			positions: s,
			layers: c,
			...Array.isArray(n.noteLinks) ? { noteLinks: JS(n.noteLinks).filter((e) => !u(e.holder)) } : {},
			...Array.isArray(n.relLinks) ? { relLinks: YS(n.relLinks).filter((e) => !u(e.holder)) } : {}
		}), t),
		movedUp: a
	};
}
function uC(e, t) {
	let n = bS(nS(e).view.scenes), r = [], i = (e) => {
		for (let [t, a] of n) a === e && !r.includes(t) && (r.push(t), i(t));
	};
	return i(t), r;
}
function dC(e, t) {
	let n = [...uC(e, t).reverse(), t], r = rC(e) ? e : {};
	for (let e of n) r = lC(r, e).map;
	return {
		map: r,
		removed: n
	};
}
function fC(e, t, n) {
	let { block: r } = tS(e);
	return aC(e, { positions: [...r.positions.filter((e) => !(rC(e) && e.who === t)), {
		who: t,
		scene: n.scene,
		...n.at ? { at: n.at } : {},
		...n.radius ? { radius: n.radius } : {},
		...n.level ? { level: n.level } : {},
		...n.point ? { point: {
			x: n.point.x,
			y: n.point.y
		} } : {}
	}] });
}
function pC(e, t) {
	let { block: n } = tS(e);
	return aC(e, { positions: n.positions.filter((e) => !(rC(e) && e.who === t)) });
}
function mC(e, t, n) {
	let { block: r } = tS(e);
	return !t.length && !n.length ? aC(e, {}) : aC(e, { groups: [...r.groups.filter((e) => !(rC(e) && typeof e.id == "string" && t.includes(e.id))), ...n] });
}
// src/core/map/atlas.ts
var hC = (e) => !!e && typeof e == "object" && !Array.isArray(e), gC = (e) => hC(e) && typeof e._id == "string" ? e._id : null, _C = (e, t) => ({
	...hC(e) ? e : {},
	...t
}), vC = (e) => e.folders.filter((e) => e.type === "Scene");
function yC(e, t = "manual") {
	let n = vC(e).filter((e) => !e.folder), r = (e, t) => e.name.localeCompare(t.name, "zh-Hans-CN");
	return [...n].sort(t === "name" ? r : (e, t) => (e.sort ?? 0) - (t.sort ?? 0) || r(e, t));
}
function bC(e, t) {
	if (!t) return null;
	let n = new Map(vC(e).map((e) => [e._id, e])), r = /* @__PURE__ */ new Set(), i = n.get(t);
	for (; i;) {
		if (r.has(i._id)) return null;
		if (r.add(i._id), !i.folder) return i._id;
		i = n.get(i.folder);
	}
	return null;
}
var xC = (e, t) => bC(e, t.folder);
function SC(e, t) {
	return e.scenes.filter((n) => xC(e, n) === t);
}
function CC(e, t) {
	return new Set(vC(e).filter((n) => bC(e, n._id) === t).map((e) => e._id));
}
function wC(e, t) {
	let { block: n } = tS(e);
	if (n.folders.some((e) => gC(e) === t._id)) throw Error(`地图集编号重复：${String(t._id)}`);
	return _C(e, { folders: [...n.folders, t] });
}
function TC(e, t) {
	let { block: n } = tS(e), r = !1, i = n.folders.map((e) => gC(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图集：${String(t._id)}`);
	return _C(e, { folders: i });
}
function EC(e, t) {
	let { block: n } = tS(e), r = [];
	return {
		map: _C(e, { scenes: n.scenes.map((e) => {
			let n = gC(e);
			if (!n || !hC(e)) return e;
			let i = t(e, n);
			return i ? (r.push(n), i) : e;
		}) }),
		changed: r
	};
}
function DC(e, t, n, r) {
	let i = nS(e).view, a = i.scenes.find((e) => e._id === t);
	if (!a) throw Error(`找不到地图：${t}`);
	if (!yC(i).some((e) => e._id === n)) throw Error("目标地图集不存在");
	let o = SC(i, xC(i, a)), s = bS(o), c = s.get(t) ?? null, l = r ? SS(o, t) : /* @__PURE__ */ new Set(), u = SC(i, n), d = bS(u), f = Math.max(0, ...u.filter((e) => (d.get(e._id) ?? null) === null).map((e) => e.sort ?? 0)) + 100;
	return EC(e, (e, i) => i === t ? oC({
		...e,
		folder: n,
		sort: f
	}, "parent", void 0) : l.has(i) ? {
		...e,
		folder: n
	} : !r && s.get(i) === t ? oC(e, "parent", c ?? void 0) : null);
}
function OC(e, t) {
	let n = yC(e).find((e) => e._id === t);
	if (!n) return null;
	let r = SC(e, t), i = new Set(r.map((e) => e._id));
	return {
		atlas: n,
		scenes: r,
		clearsPositions: e.positions.filter((e) => i.has(e.scene)).map((e) => e.who)
	};
}
function kC(e, t, n) {
	let r = nS(e).view;
	if (!yC(r).some((e) => e._id === t)) throw Error("找不到这个地图集");
	if (n !== null && (n === t || !yC(r).some((e) => e._id === n))) throw Error("要转去的地图集不存在");
	let i = CC(r, t), a = new Set(SC(r, t).map((e) => e._id)), { block: o } = tS(e), s = o.folders.filter((e) => {
		let t = gC(e);
		return !t || !i.has(t);
	});
	if (n !== null) return EC(_C(e, { folders: s }), (e, t) => a.has(t) ? {
		...e,
		folder: n
	} : null);
	let c = _C(e, {
		folders: s,
		scenes: o.scenes.filter((e) => {
			let t = gC(e);
			return !t || !a.has(t);
		}),
		positions: o.positions.filter((e) => !(hC(e) && typeof e.scene == "string" && a.has(e.scene))),
		layers: o.layers.filter((e) => !(hC(e) && typeof e.scene == "string" && a.has(e.scene)))
	});
	for (let e of a) c = kx(c, e);
	return {
		map: c,
		changed: []
	};
}
function AC(e, t) {
	if (!hC(e) || !Array.isArray(e.scenes) || !e.scenes.filter((e) => hC(e) && !e.folder).length) return e;
	let n = Array.isArray(e.folders) ? e.folders : [], r = String(t._id), i = n.some((e) => gC(e) === r);
	return {
		...e,
		folders: i ? n : [...n, t],
		scenes: e.scenes.map((e) => hC(e) && !e.folder ? {
			...e,
			folder: r
		} : e)
	};
}
// src/core/migrate.ts
var jC = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function MC(e, t) {
	let n = jC(e[t]) ? e[t] : null, r = n && jC(n.kernel) ? n.kernel : null;
	if (!n || !r) return e;
	let i = Array.isArray(r.actors) ? r.actors : [], a = r.legacy === !0, o = i.map((e) => {
		if (!jC(e)) return e;
		let t = e.state;
		return !jC(t) || !(Array.isArray(t.items) || Array.isArray(t.effects) || Array.isArray(t.actor)) ? e : (a = !0, {
			...e,
			state: {},
			legacy: !0,
			legacyState: t
		});
	});
	return {
		...e,
		[t]: {
			...n,
			kernel: {
				...r,
				actors: o,
				legacy: a
			}
		}
	};
}
function NC(e, t) {
	let n = jC(e[t]) ? e[t] : null, r = n && jC(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => jC(e) ? {
		...e,
		seed: typeof e.seed == "string" && e.seed ? e.seed : String(e.name ?? e.id ?? "")
	} : e);
	return {
		...e,
		[t]: {
			...n,
			kernel: {
				...r,
				actors: i
			}
		}
	};
}
function PC(e, t) {
	let n = jC(e[t]) ? e[t] : null, r = n && jC(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => {
		if (!jC(e) || !jC(e.state) || !Array.isArray(e.refs)) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.refs) jC(n) && typeof n.itemId == "string" && typeof n.kind == "string" && typeof n.hash == "string" && t.set(n.itemId, `ref:${n.kind}|${n.hash}`);
		if (!t.size) return e;
		let n = e.state, r = jC(n.items) ? n.items : {}, i = {};
		for (let [e, n] of Object.entries(r)) i[t.get(e) ?? e] = n;
		let a = Array.isArray(n.itemRemoved) ? n.itemRemoved.map((e) => typeof e == "string" ? t.get(e) ?? e : e) : n.itemRemoved;
		return {
			...e,
			state: {
				...n,
				items: i,
				itemRemoved: a
			}
		};
	});
	return {
		...e,
		[t]: {
			...n,
			kernel: {
				...r,
				actors: i
			}
		}
	};
}
function FC(e, t) {
	let n = e[t];
	if (!jC(n) || !jC(n.map)) return e;
	let r = AC(n.map, mS(fS, pS));
	if (r === n.map) return e;
	let i = {
		...n,
		map: r
	}, a = t === "data" && typeof e.savedHash == "string" && e.savedHash === tb(n);
	return {
		...e,
		[t]: i,
		...a ? { savedHash: tb(i) } : {}
	};
}
var IC = {
	workspace: {
		4: (e) => e,
		5: (e) => MC(e, "data"),
		6: (e) => NC(e, "data"),
		7: (e) => PC(e, "data"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => FC(e, "data"),
		12: (e) => e,
		13: (e) => e
	},
	save: {
		4: (e) => e,
		5: (e) => MC(e, "snapshot"),
		6: (e) => NC(e, "snapshot"),
		7: (e) => PC(e, "snapshot"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => FC(e, "snapshot"),
		12: (e) => e,
		13: (e) => e
	}
}, LC = "这个存档由更新版本的扩展创建，请先更新扩展";
function RC(e, t, n = {}) {
	let r = n.current ?? yy[e], i = n.migrations ?? IC[e], a = Number(t.schemaVersion);
	if (!Number.isInteger(a) || a < 0) throw new Hy("E_BAD_VERSION", "文件内容损坏：缺少有效的版本号");
	if (a > r) throw new Hy("E_NEWER_DATA", LC, {
		kind: e,
		version: a,
		current: r
	});
	if (!n.migrations && a < 4) throw new Hy("E_OLD_DATA", "这是旧版扩展的存档（旧扩展包格式），新版不再读取", {
		kind: e,
		version: a
	});
	let o = t;
	for (; a < r;) {
		let t = i[a];
		if (!t) throw new Hy("E_BAD_VERSION", `无法升级版本 ${a} 的数据`, {
			kind: e,
			version: a
		});
		o = {
			...t(o),
			schemaVersion: a + 1
		}, a += 1;
	}
	return o;
}
// src/core/saves/helpers.ts
function zC(e) {
	return tb(e);
}
function BC(e) {
	return e.savedHash !== zC(e.data);
}
function VC(e, t) {
	return t.reduce((t, n) => ({
		...t,
		...n(e)
	}), {
		partyNames: [],
		partyCount: 0
	});
}
function HC(e) {
	let t = e.trim();
	if (t.length < 1 || t.length > 40) throw new Hy("E_BAD_NAME", "存档名需要 1–40 个字");
	return t;
}
function UC(e, t, n = (e) => ` ${e}`) {
	if (!t.has(e)) return e;
	for (let r = 2;; r++) {
		let i = `${e}${n(r)}`;
		if (!t.has(i)) return i;
	}
}
function WC(e) {
	return RC("save", e);
}
function GC(e) {
	return RC("workspace", e);
}
function KC(e, t) {
	return t.updatedAt - e.updatedAt || t.createdAt - e.createdAt || e.id.localeCompare(t.id);
}
// src/rules/kernel/people-roster.ts
var qC = [
	"party",
	"npc",
	"enemy"
], JC = {
	party: "队伍",
	npc: "NPC",
	enemy: "敌人"
}, YC = (e) => qC.includes(e), XC = (e, t) => YC(e.category) ? e.category : t === "character" || t === null ? "party" : "npc";
async function ZC(e, t) {
	let n = await e.saves.read(t);
	if (!n) return {
		rows: [],
		difficulty: null
	};
	let r = await e.call(t, "roster");
	if (r.status !== "complete") throw Error(`读人物列表失败：${r.error ?? r.status}`);
	let i = r.result, a = await e.runtime.displayFor(t, []), o = (await a.show(i.map((e) => ({
		conditions: e.conditions,
		effects: e.effects,
		kind: e.kind
	})))).value, s = new Map(i.map((e, t) => [e.id, {
		live: e,
		pills: o[t]
	}])), c = await e.saves.check(t), l = n.actors.map((e) => ew(e, s.get(e.id), c.missing.filter((t) => t.actorId === e.id).map((e) => e.ref.label ?? e.ref.hash)));
	return {
		rows: l,
		difficulty: await tw(e, t, l, a)
	};
}
function QC(e) {
	return e.map((e) => ew(e, void 0, []));
}
function $C(e) {
	return Object.entries(e.spells ?? {}).flatMap(([e, t]) => {
		let n = Number(t?.override ?? t?.max ?? 0);
		if (!t?.type || !(n > 0)) return [];
		let r = Number(t.level ?? 0) || 0, i = t.type === "pact";
		return [{
			key: e,
			label: i ? r > 0 ? `契约(${r}环)` : "契约" : `${r}环`,
			level: r,
			pact: i,
			value: Math.min(Number(t?.value ?? 0), n),
			max: n
		}];
	}).sort((e, t) => Number(e.pact) - Number(t.pact) || e.level - t.level);
}
function ew(e, t, n) {
	let r = t?.live, i = r?.system ?? {}, a = (t) => t ? e.refs.find((e) => e.itemId === t.id)?.label ?? t.name : null, o = r?.type ?? (typeof e.doc?.type == "string" ? e.doc.type : null), s = r ? $C(i) : [], c = Number(i.attributes?.hd?.max ?? 0), l = r?.items?.find((e) => typeof e.spellDc == "number" && e.spellDc > 0)?.spellDc ?? null, u = !!i.attributes?.spellcasting || s.length > 0, d = l ?? (u && typeof i.attributes?.spell?.dc == "number" && i.attributes.spell.dc > 0 ? i.attributes.spell.dc : null);
	return {
		id: e.id,
		name: r?.name ?? e.name,
		img: r?.img ?? (typeof e.doc?.img == "string" ? e.doc.img : null),
		type: o,
		loaded: !!r,
		adjustments: e.adjustments,
		category: XC(e.adjustments, o),
		classes: (r?.items ?? []).filter((e) => e.type === "class").map((e) => ({
			name: a(e) ?? e.name,
			levels: e.levels,
			subclass: a(r?.items.find((t) => t.type === "subclass" && !!t.classIdentifier && t.classIdentifier === e.identifier))
		})),
		kind: t?.pills.kind ?? [],
		race: a(r?.items.find((e) => e.type === "race")),
		background: a(r?.items.find((e) => e.type === "background")),
		level: i.details?.level ?? null,
		cr: i.details?.cr ?? null,
		xp: i.details?.xp?.value ?? null,
		hp: i.attributes?.hp ? {
			value: i.attributes.hp.value ?? null,
			max: i.attributes.hp.max ?? null,
			effectiveMax: i.attributes.hp.effectiveMax ?? i.attributes.hp.max ?? null,
			temp: i.attributes.hp.temp ?? null,
			tempmax: i.attributes.hp.tempmax ?? null
		} : null,
		hd: c > 0 ? {
			value: Math.max(0, Number(i.attributes.hd.value ?? 0)),
			max: c
		} : null,
		ac: i.attributes?.ac?.value ?? null,
		init: typeof i.attributes?.init?.total == "number" ? i.attributes.init.total : null,
		inspiration: i.attributes?.inspiration === !0,
		exhaustion: Number(i.attributes?.exhaustion ?? 0) || 0,
		passivePerception: i.skills?.prc?.passive ?? null,
		passiveInsight: i.skills?.ins?.passive ?? null,
		passiveInvestigation: i.skills?.inv?.passive ?? null,
		speed: i.attributes?.movement?.speeds?.walk ?? null,
		spellDc: d,
		spellSlots: s,
		death: o === "character" && i.attributes?.death ? {
			success: Number(i.attributes.death.success ?? 0),
			failure: Number(i.attributes.death.failure ?? 0)
		} : null,
		conditions: t?.pills.conditions ?? [],
		effects: t?.pills.effects ?? [],
		missing: n
	};
}
async function tw(e, t, n, r) {
	let i = n.filter((e) => e.loaded && e.adjustments.trashed !== !0), a = i.filter((e) => e.category === "enemy").map((e) => e.id);
	if (!a.length) return null;
	let o = i.filter((e) => e.category === "party").map((e) => e.id), s = await e.call(t, "difficulty", o, a);
	if (s.status !== "complete") throw Error(`算遭遇难度失败：${s.error ?? s.status}`);
	return (await r.show(s.result)).value;
}
var nw = (e, t) => {
	if (t.doc) return t.off?.length ? {
		...t,
		base: t.doc
	} : {
		...t,
		base: t.doc,
		state: Jy.shape.state.parse(void 0),
		off: []
	};
	let n = e.bases?.[t.id];
	return n ? {
		...t,
		base: n
	} : t;
};
async function rw(e, t, n) {
	let r = await e.saves.read(t);
	if (!r) return [];
	let i = n ? new Set(n) : null, a = i ? r.actors.filter((e) => i.has(e.id)) : r.actors;
	if (!a.length) return [];
	let { session: o } = await e.runtime.session(t), s = new Set(await o.call("presentActorIds")), c = a.filter((e) => !s.has(e.id) && !e.legacy), l = c.length ? await e.runtime.rebuildMany(t, c.map((e) => nw(r, e)), void 0, o) : [], u = new Map(c.map((e, t) => [e.id, l[t]]));
	return a.map((e) => {
		if (s.has(e.id)) return {
			id: e.id,
			name: e.name,
			status: "complete"
		};
		if (e.legacy) return {
			id: e.id,
			name: e.name,
			status: "legacy"
		};
		let t = u.get(e.id);
		return {
			id: e.id,
			name: e.name,
			status: t.status,
			...t.error ? { error: t.error } : {},
			...t.missing?.length ? { missing: t.missing.map((e) => ({
				label: e.ref.label ?? e.ref.hash,
				reason: e.reason
			})) } : {}
		};
	});
}
// node_modules/pinia/dist/pinia.js
var iw = typeof window < "u", aw, ow = (e) => aw = e, sw = Symbol();
function cw(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var lw = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function uw(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function dw(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		gw(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function fw(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function pw(e) {
	try {
		e.dispatchEvent(new MouseEvent("click"));
	} catch {
		let t = new MouseEvent("click", {
			bubbles: !0,
			cancelable: !0,
			view: window,
			detail: 0,
			screenX: 80,
			screenY: 20,
			clientX: 80,
			clientY: 20,
			ctrlKey: !1,
			altKey: !1,
			shiftKey: !1,
			metaKey: !1,
			button: 0,
			relatedTarget: null
		});
		e.dispatchEvent(t);
	}
}
var mw = typeof navigator == "object" ? navigator : { userAgent: "" }, hw = /Macintosh/.test(mw.userAgent) && /AppleWebKit/.test(mw.userAgent) && !/Safari/.test(mw.userAgent), gw = iw ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !hw ? _w : "msSaveOrOpenBlob" in mw ? vw : yw : () => {};
function _w(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? pw(r) : fw(r.href) ? dw(e, t, n) : (r.target = "_blank", pw(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		pw(r);
	}, 0));
}
function vw(e, t = "download", n) {
	if (typeof e == "string") {
		if (fw(e)) dw(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				pw(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(uw(e, n), t);
}
function yw(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return dw(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(lw.HTMLElement)) || "safari" in lw, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || hw) && typeof FileReader < "u") {
		let t = new FileReader();
		t.onloadend = function() {
			let e = t.result;
			if (typeof e != "string") throw r = null, Error("Wrong reader.result type");
			e = o ? e : e.replace(/^data:[^;]*;/, "data:attachment/file;"), r ? r.location.href = e : location.assign(e), r = null;
		}, t.readAsDataURL(e);
	} else {
		let t = URL.createObjectURL(e);
		r ? r.location.assign(t) : location.href = t, r = null, setTimeout(function() {
			URL.revokeObjectURL(t);
		}, 4e4);
	}
}
var { assign: bw } = Object;
function xw() {
	let e = Me(!0), t = e.run(() => /* @__PURE__ */ X({})), n = [], r = [], i = Yt({
		install(e) {
			ow(i), i._a = e, e.provide(sw, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
		},
		use(e) {
			return this._a ? n.push(e) : r.push(e), this;
		},
		_p: n,
		_a: null,
		_e: e,
		_s: /* @__PURE__ */ new Map(),
		state: t
	});
	return i;
}
var Sw = () => {};
function Cw(e, t, n, r = Sw) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && Ne() && Pe(i), i;
}
function ww(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var Tw = (e) => e(), Ew = Symbol(), Dw = Symbol();
function Ow(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (cw(i) && cw(r) && Object.hasOwn(e, n) && !/* @__PURE__ */ Qt(r) && !/* @__PURE__ */ Gt(r)) {
			e[n] = Ow(i, r);
			let t = (/* @__PURE__ */ Y(e))[n];
			/* @__PURE__ */ Qt(t) && /* @__PURE__ */ qt(t) && nn(t);
		} else e[n] = r;
	}
	return e;
}
var kw = Symbol();
function Aw(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, kw);
}
var { assign: jw } = Object;
function Mw(e) {
	return !!(/* @__PURE__ */ Qt(e) && e.effect);
}
function Nw(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), jw(/* @__PURE__ */ un(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = Yt(ac(() => {
			ow(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = Pw(e, l, t, n, r, !0), c;
}
function Pw(e, t, n = {}, r, i, a) {
	let o, s = jw({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
	!a && !m && 
	/* istanbul ignore if */
	(r.state.value[e] = {});
	let h;
	function g(t) {
		let n;
		l = u = !1, typeof t == "function" ? (t(r.state.value[e]), n = {
			type: "patch function",
			storeId: e,
			events: p
		}) : (Ow(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		Un().then(() => {
			h === i && (l = !0);
		}), u = !0, ww(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			jw(e, t);
		});
	} : Sw;
	function v() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let y = (t, n = "") => {
		if (Ew in t) return t[Dw] = n, t;
		let i = function() {
			ow(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			ww(f, {
				args: n,
				name: i[Dw],
				store: b,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : b, n);
			} catch (e) {
				throw ww(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (ww(a, e), e)).catch((e) => (ww(o, e), Promise.reject(e))) : (ww(a, l), l);
		};
		return i[Ew] = !0, i[Dw] = n, i;
	}, b = /* @__PURE__ */ Bt({
		_p: r,
		$id: e,
		$onAction: Cw.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return Sw;
			let i = Cw(d, t, n.detached, () => a()), a = o.run(() => br(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, jw({}, c, n)));
			return i;
		},
		$dispose: v
	});
	r._s.set(e, b);
	let x = (r._a && r._a.runWithContext || Tw)(() => r._e.run(() => (o = Me()).run(() => t({ action: y }))));
	for (let t in x) {
		let n = x[t];
		/* @__PURE__ */ Qt(n) && !Mw(n) || /* @__PURE__ */ Gt(n) ? a || (m && Aw(n) && (/* @__PURE__ */ Qt(n) ? n.value = m[t] : ((n instanceof Set || n instanceof Map) && n.clear(), Ow(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (x[t] = y(n, t), s.actions[t] = n);
	}
	return jw(b, x), jw(/* @__PURE__ */ Y(b), x), Object.defineProperty(b, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				jw(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: b,
			app: r._a,
			pinia: r,
			options: s
		}));
		jw(b, t);
	}), m && a && n.hydrate && n.hydrate(b.$state, m), l = !0, u = !0, b;
}
function Fw(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = mr();
		return n ||= o ? pr(sw, null) : null, n && ow(n), n = aw, n._s.has(e) || (i ? Pw(e, t, r, n) : Nw(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
// src/stores/app.ts
var Iw = Fw("app", () => {
	let e = /* @__PURE__ */ $t(null), t = /* @__PURE__ */ X(!1), n = /* @__PURE__ */ X(""), r = /* @__PURE__ */ X(null), i = /* @__PURE__ */ X(null);
	function a() {
		if (!e.value) throw Error("助手尚未启动完成");
		return e.value;
	}
	function o(t) {
		e.value = t;
	}
	async function s() {
		let e = await Py(a().db);
		return r.value = e, e;
	}
	async function c(e) {
		let t = Oy.parse({
			...await Py(a().db),
			...e
		});
		await a().db.setMeta("settings", t), r.value = t;
	}
	async function l() {
		let e = a(), [t, n] = await Promise.all([Ny(e.db), Py(e.db)]);
		r.value = n, i.value = My(t, n, e.now());
	}
	return {
		services: e,
		booted: t,
		bootError: n,
		settings: r,
		reminder: i,
		svc: a,
		setServices: o,
		refreshSettings: s,
		updateSettings: c,
		refreshBackup: l
	};
}), Lw = 500, Rw = Fw("campaign", () => {
	let e = null, t, n, r = null, i = Promise.resolve(), a = /* @__PURE__ */ $t(null), o = /* @__PURE__ */ $t(null), s = /* @__PURE__ */ X(!1), c = /* @__PURE__ */ X(!1), l = /* @__PURE__ */ X(0), u = /* @__PURE__ */ X(!1), d = ac(() => o.value !== null), f = /* @__PURE__ */ $t(null), p = 0, m = 0;
	function h() {
		if (!e) throw Error("存档服务尚未初始化");
		return e;
	}
	function g() {
		if (s.value) throw new Hy("E_READ_ONLY", "插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。");
	}
	let _ = null;
	function v(t, n) {
		let i = o.value;
		if (o.value = t, _ &&= (clearTimeout(_), null), !t || n !== void 0) {
			u.value = n ?? !1;
			return;
		}
		let a = !i || i.ownerKey !== t.ownerKey || i.savedHash !== t.savedHash;
		a && !e?.backgroundSave ? u.value = BC(t) : (i?.data !== t.data || a) && (u.value = !0, _ = setTimeout(async () => {
			_ = null;
			try {
				if (r === t && e?.backgroundSave && await S(), o.value !== t) return;
				let n = await e?.backgroundSave?.(t.ownerKey, { kind: "dirty" });
				o.value === t && (u.value = n ?? BC(t));
			} catch (e) {
				console.warn("[trpg-assistant] 未能核对存档摘要", e);
			}
		}, a ? 0 : 400));
	}
	async function y() {
		let t = ++p, n = o.value?.currentSaveId, r = n && e ? await e.campaign.getSave(n) : null;
		t === p && (f.value = r);
	}
	async function b(t, n) {
		e = t, a.value = n, t.lock.onChange((e) => {
			s.value = e;
		}), t.lock.start(), s.value = t.lock.readOnly, v(n ? await t.campaign.getWorkspace(n.ownerKey) : null), c.value = !0;
	}
	async function x(t) {
		let n = ++m;
		if (a.value?.ownerKey === t?.ownerKey) {
			a.value = t;
			return;
		}
		await S();
		let r = t && e ? await e.campaign.getWorkspace(t.ownerKey) : null;
		n === m && (a.value = t, v(r), l.value++);
	}
	async function S() {
		for (t !== void 0 && (clearTimeout(t), t = void 0); n;) await n;
		let e = r;
		if (!e || s.value) return;
		let i = h().campaign.putWorkspace(e).then(() => {
			r === e && (r = null);
		});
		n = i;
		try {
			await i;
		} finally {
			n === i && (n = void 0);
		}
	}
	function C(e) {
		if (g(), !o.value) throw new Hy("E_NO_WORKSPACE", "还没有当前战役");
		r = {
			...o.value,
			data: e(o.value.data)
		}, v(r), t !== void 0 && clearTimeout(t), t = setTimeout(() => void S().catch((e) => console.error("[trpg-assistant] 写入工作副本失败", e)), Lw);
	}
	async function w(e) {
		if (g(), !a.value) throw new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await S();
		let t = await h().campaign.startNewCampaign({
			...a.value,
			...e
		});
		return v(t.workspace, !1), l.value++, t.save;
	}
	async function T(e) {
		if (g(), !a.value) throw new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await S();
		let t = await e(h());
		return v(t.workspace, !1), l.value++, {
			save: t.save,
			finished: t.finished
		};
	}
	async function E() {
		return g(), a.value ? ee(async (e) => {
			let t = h();
			return {
				...o.value?.data.kernel ? await t.backend.kernelSave.save(e) : await t.campaign.saveCurrent(e),
				clean: !0
			};
		}).then((e) => e.changed) : Promise.resolve(!1);
	}
	async function D(e) {
		if (g(), !a.value) throw new Hy("E_NO_WORKSPACE", "还没有当前战役");
		await S();
		let t = await h().campaign.branch(a.value.ownerKey, e);
		return v(t.workspace), t.save;
	}
	async function O(e, t = {}) {
		if (g(), !a.value) throw new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await S(), v(await h().campaign.loadSave(a.value, e, t)), l.value++;
	}
	async function k(e) {
		if (!a.value) throw new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return await S(), e(h(), a.value.ownerKey);
	}
	function ee(e) {
		if (!a.value) return Promise.reject(new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天"));
		let t = a.value.ownerKey, n = l.value, o = i.then(async () => {
			if (await S(), l.value !== n) throw new Hy("E_REVISION_CONFLICT", "战役已切换，请重试");
			let i;
			try {
				let n = await e(t);
				return n && typeof n == "object" && "workspace" in n && (i = n), n;
			} finally {
				if (l.value === n && !r) {
					let e = i?.workspace?.ownerKey === t ? i.workspace : await h().campaign.getWorkspace(t);
					l.value === n && !r && v(e, !i?.clean && void 0);
				}
			}
		});
		return i = o.then(() => void 0, () => void 0), o;
	}
	async function te(e) {
		if (g(), !a.value) throw new Hy("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return ee((t) => e(h(), t));
	}
	return {
		owner: a,
		workspace: o,
		contextVersion: l,
		readOnly: s,
		ready: c,
		dirty: u,
		hasCampaign: d,
		currentSave: f,
		mutate: te,
		backendWrite: ee,
		inspect: k,
		init: b,
		switchOwner: x,
		refreshCurrentSave: y,
		flush: S,
		updateData: C,
		startNew: w,
		startWith: T,
		save: E,
		branch: D,
		load: O
	};
}), zw = {
	success: 4e3,
	info: 4e3,
	undo: 6e3,
	error: 8e3,
	status: 6e3
}, Bw = Fw("toast", () => {
	let e = /* @__PURE__ */ X([]), t = /* @__PURE__ */ new Map(), n = 1;
	function r(n) {
		let r = t.get(n);
		r?.handle !== void 0 && clearTimeout(r.handle), t.delete(n), e.value = e.value.filter((e) => e.id !== n);
	}
	function i(e, n) {
		let i = {
			handle: void 0,
			remaining: n,
			startedAt: Date.now()
		};
		i.handle = setTimeout(() => r(e), n), t.set(e, i);
	}
	function a(t, a, o) {
		let s = n++, { ms: c, ...l } = typeof o == "function" ? { undo: o } : o ?? {};
		for (e.value = [...e.value, {
			id: s,
			kind: t,
			message: a,
			...l
		}]; e.value.length > 3;) r(e.value[0].id);
		return i(s, c ?? zw[t]), s;
	}
	function o(e) {
		let n = t.get(e);
		n && n.handle !== void 0 && (clearTimeout(n.handle), n.handle = void 0, n.remaining = Math.max(500, n.remaining - (Date.now() - n.startedAt)));
	}
	function s(e) {
		let n = t.get(e);
		n && n.handle === void 0 && i(e, n.remaining);
	}
	async function c(t) {
		let n = e.value.find((e) => e.id === t);
		r(t), await n?.undo?.();
	}
	let l = (e) => a("success", e), u = (e) => a("info", e), d = (e) => a("status", e), f = (e, t) => a("undo", e, { undo: t });
	async function p(e, t) {
		r(e), await t.run();
	}
	return {
		toasts: e,
		push: a,
		dismiss: r,
		pause: o,
		resume: s,
		runUndo: c,
		runAction: p,
		success: l,
		info: u,
		status: d,
		undoable: f,
		error: (e) => a("error", e)
	};
}), Vw = Fw("libnotice", () => {
	let e = /* @__PURE__ */ $t([]);
	function t(t) {
		e.value = [...e.value.filter((e) => e.key !== t.key), t];
	}
	function n(t) {
		e.value = e.value.filter((e) => e.key !== t);
	}
	return {
		notices: e,
		show: t,
		dismiss: n
	};
}), Hw = Fw("updates", () => {
	let e = /* @__PURE__ */ X(!1), t = /* @__PURE__ */ $t([]), n = /* @__PURE__ */ $t([]), r = ac(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = ac(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
	function o(e, r) {
		t.value = e, n.value = r;
	}
	function s(e, t, n, a) {
		let o = r.value.find((t) => t.setId === e), s = o?.objects?.find((e) => e.kind === t && (n ? e.id === n : e.source === a) && i(e));
		return o && s ? {
			check: o,
			name: s.name || s.id
		} : null;
	}
	function c(e) {
		return e ? n.value.find((t) => t.docIdLocal === e) ?? null : null;
	}
	function l(e, r) {
		r ? n.value = n.value.filter((e) => e.docIdLocal !== r) : t.value = t.value.filter((t) => t.setId !== e);
	}
	function u(e, n, i) {
		let o = r.value.find((t) => t.setId === e && t.latest === n);
		if (!o) return;
		let s = i ? (o.objects ?? []).filter((e) => !(e.kind === "book" ? i.bookIds?.includes(e.id) : i.adventureIds?.includes(e.id))) : [];
		if (s.length) {
			let e = s.reduce((e, t) => ({
				added: e.added + t.added,
				changed: e.changed + t.changed,
				removed: e.removed + t.removed,
				bytes: e.bytes + t.bytes
			}), {
				added: 0,
				changed: 0,
				removed: 0,
				bytes: 0
			});
			t.value = t.value.map((t) => t === o ? {
				...t,
				objects: s,
				changed: e
			} : t);
		} else l(e);
		let c = Vw(), u = c.notices.find((e) => e.key === "update:available");
		a.value ? u && c.show({
			...u,
			text: `有 ${a.value} 项资料可以更新；有更新的书 / 包在书架上标了【有更新】。`
		}) : c.dismiss("update:available");
	}
	return {
		checking: e,
		official: t,
		brew: n,
		available: r,
		count: a,
		set: o,
		officialOf: s,
		brewOf: c,
		done: l,
		published: u
	};
}), Uw = [
	{
		label: "下载文件",
		stages: [
			"start",
			"download",
			"mirror"
		]
	},
	{
		label: "整理资料",
		stages: [
			"open-frame",
			"author-init",
			"loaders",
			"parse",
			"parse-corpus",
			"parse-prop",
			"documents",
			"index",
			"precompute",
			"save"
		]
	},
	{
		label: "配对中英",
		stages: ["pair"]
	}
], Ww = (e) => {
	let t = Uw.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, Gw = {
	zh: "中",
	en: "英"
}, Kw = (e) => n.find((t) => t.id === e);
function qw(e) {
	let t = Kw(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var Jw = (e) => e.replace(/（(中文|英文)）$/, "");
function Yw(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = qw(r), i = {
			lang: Gw[Kw(r.set)?.lang ?? ""] ?? "",
			stage: r.stage,
			pct: r.pct,
			taskId: r.taskId
		}, a = e === null ? void 0 : n.get(e);
		if (e === null || a === void 0) {
			e !== null && n.set(e, t.length), t.push({
				...r,
				sides: e === null ? void 0 : [i]
			});
			continue;
		}
		let o = t[a], s = [...o.sides ?? [], i].sort((e, t) => e.lang === "中" ? -1 : +(t.lang === "中")), c = s.map((e) => e.pct).filter((e) => e !== null);
		t[a] = {
			...o,
			key: e,
			label: Jw(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var Xw = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, Zw = (e) => Xw[e];
function Qw(e, t = []) {
	let r = n.find((t) => t.id === e)?.lang, i = r === "zh" ? "（中文）" : r === "en" ? "（英文）" : "";
	return t.length ? `${t[0]}${t.length > 1 ? `等 ${t.length} 本` : ""}${i}` : `整套官方资料${i}`;
}
function $w(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function eT(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? Qw(i.set, $w(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = Kw(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = Ww(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / Uw.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : Uw[u].label,
			status: i.status === "running" ? "running" : "failed",
			error: i.error,
			pct: f,
			set: i.set,
			item: i.item ?? void 0,
			taskId: i.id
		});
	}
	return r;
}
var tT = Fw("downloads", () => {
	let e = /* @__PURE__ */ $t([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ X(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, s, c = /* @__PURE__ */ $t(/* @__PURE__ */ new Set());
	async function l(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (c.value = /* @__PURE__ */ new Set([...c.value, o]), n.reported);
		}), v(o, r, a);
		let s = await e.wait(o);
		return x(), s;
	}
	let u = ac(() => eT(e.value, t)), d = ac(() => Yw(u.value.filter((e) => e.status === "running"))), f = ac(() => u.value.filter((e) => e.status === "failed" && !c.value.has(e.taskId))), p = ac(() => d.value.length), m = ac(() => {
		let e = d.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), h = ac(() => d.value.length ? d.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
	function g(e) {
		c.value = /* @__PURE__ */ new Set([...c.value, e.taskId]);
	}
	function _(e, n, r) {
		t.set(`${e}/${n.toLowerCase()}`, r);
	}
	function v(e, n, r) {
		t.set(`task:${e}`, n), r && y.set(e, r), x();
	}
	let y = /* @__PURE__ */ new Map();
	function b(e) {
		return y.get(e.taskId);
	}
	function x() {
		if (!a) return;
		e.value = a().filter((e) => e.kind !== "precompute");
		for (let t of e.value) {
			if (t.kind !== "official" || i.has(t.id)) continue;
			let e = t.result?.update;
			e && (Hw().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, Bw().success("资料已就绪"), clearTimeout(s), s = setTimeout(() => {
			n.value = !1;
		}, 2e3)), r = t;
	}
	function S(e, t = 1e3) {
		return a = e, x(), o = setInterval(x, t), () => {
			clearInterval(o), clearTimeout(s), a = null;
		};
	}
	return {
		tasks: e,
		items: u,
		running: d,
		failedAll: f,
		count: p,
		pct: m,
		ring: h,
		justDone: n,
		rememberName: _,
		rememberTask: v,
		retryOf: b,
		refresh: x,
		start: S,
		trackBrew: l,
		dismiss: g
	};
}), nT = {
	home: "首页",
	people: "人物",
	map: "地图",
	settings: "设置",
	library: "库"
}, rT = Fw("ui", () => {
	let e = /* @__PURE__ */ X(!1), t = /* @__PURE__ */ X(!1), n = /* @__PURE__ */ X(!1), r = /* @__PURE__ */ X("home"), i = /* @__PURE__ */ X(null), a = /* @__PURE__ */ X(!1), o = /* @__PURE__ */ X("wide"), s = /* @__PURE__ */ new Set();
	function c(e) {
		if (e !== r.value) {
			for (let t of s) if (!t(e)) return;
		}
		r.value = e;
	}
	return {
		windowOpen: e,
		windowMounted: t,
		rulesStarting: n,
		page: r,
		libraryTabRequest: i,
		diceOpen: a,
		layout: o,
		go: c,
		leaveGuards: s
	};
}), iT = Fw("modal", () => {
	let e = /* @__PURE__ */ $t([]), t = /* @__PURE__ */ $t("forward"), n = rT(), r = /* @__PURE__ */ X(null), i = ac(() => e.value.length > 0), a = ac(() => e.value[e.value.length - 1]), o = ac(() => e.value.length), s = ac(() => e.value[0]?.variant ?? "dialog"), c = ac(() => e.value.length > 0 && (r.value === null || r.value === n.page));
	function l(e) {
		e?.onLeave?.();
	}
	function u() {
		let t = [...e.value].reverse();
		e.value = [], r.value = null;
		for (let e of t) l(e);
	}
	function d(e) {
		c.value ? m(e) : p(e, n.page);
	}
	function f(e) {
		p(e, null);
	}
	function p(n, i) {
		e.value.length && u(), t.value = "forward", r.value = i, e.value = [n];
	}
	function m(r) {
		c.value ? (t.value = "forward", e.value = [...e.value, r]) : p(r, n.page);
	}
	function h(r) {
		if (!c.value) {
			p(r, n.page);
			return;
		}
		let i = e.value[e.value.length - 1];
		t.value = "forward", e.value = [...e.value.slice(0, -1), r], l(i);
	}
	function g() {
		if (e.value[e.value.length - 1]?.canLeave?.() === !1) return;
		if (e.value.length <= 1) {
			u();
			return;
		}
		t.value = "back";
		let n = e.value[e.value.length - 1];
		e.value = e.value.slice(0, -1), l(n);
	}
	function _() {
		for (; e.value.length > 1;) {
			let t = e.value.length;
			if (g(), e.value.length === t) break;
		}
	}
	function v() {
		e.value.length > 1 ? g() : y();
	}
	function y(t = !1) {
		return e.value.length ? !t && e.value[0].guard && e.value[0].guard() === !1 || !t && e.value.some((e) => e.canLeave?.() === !1) ? !1 : (u(), !0) : !0;
	}
	function b() {
		let t = a.value;
		t && t.key.startsWith("confirm:") && e.value.length > 1 ? g() : t && t.key.startsWith("confirm:") ? y(!0) : y();
	}
	function x() {
		e.value.length > 1 ? g() : b();
	}
	function S(t, n) {
		e.value = e.value.map((e) => e.key === t ? {
			...e,
			title: n
		} : e);
	}
	function C(t) {
		let n = e.value[e.value.length - 1];
		n && n.height !== t && (e.value = [...e.value.slice(0, -1), {
			...n,
			height: t
		}]);
	}
	return {
		stack: e,
		direction: t,
		isOpen: i,
		visible: c,
		top: a,
		depth: o,
		variant: s,
		open: d,
		openApp: f,
		push: m,
		replace: h,
		pop: g,
		popToRoot: _,
		done: v,
		close: y,
		requestClose: b,
		escape: x,
		setTitle: S,
		setTopHeight: C
	};
});
// src/ui/kit/choice.ts
function aT(e, t) {
	let n = iT();
	return new Promise((r) => {
		let i = !1, a = {
			key: e.key,
			title: e.title,
			component: e.component,
			props: e.props((e) => {
				i || (i = !0, r(e), n.pop());
			}),
			variant: "confirm",
			onLeave: () => {
				i || (i = !0, r(t));
			}
		};
		n.push(a);
	});
}
// src/ui/kit/ConfirmPage.vue?vue&type=script&setup=true&lang.ts
var oT = {
	class: "trpg-confirm",
	"data-testid": "confirm-page"
}, sT = { class: "trpg-confirm__message" }, cT = {
	key: 0,
	class: "trpg-confirm__scroll",
	"data-testid": "confirm-details",
	tabindex: "0"
}, lT = {
	key: 0,
	class: "trpg-confirm__details"
}, uT = ["data-tone"], dT = { class: "trpg-confirm__h" }, fT = { class: "trpg-confirm__details" }, pT = { class: "trpg-confirm__actions" }, mT = ["data-autofocus"], hT = ["data-autofocus"], gT = /* @__PURE__ */ $r({
	__name: "ConfirmPage",
	props: {
		message: {},
		details: {},
		sections: {},
		confirmLabel: {},
		cancelLabel: {},
		danger: { type: Boolean },
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e;
		return (e, n) => (ls(), ms("div", oT, [
			xs("p", sT, I(t.message), 1),
			t.details?.length || t.sections?.length ? (ls(), ms("div", cT, [t.details?.length ? (ls(), ms("ul", lT, [(ls(!0), ms(rs, null, la(t.details, (e) => (ls(), ms("li", { key: e }, I(e), 1))), 128))])) : Os("", !0), (ls(!0), ms(rs, null, la(t.sections, (e) => (ls(), ms("section", {
				key: e.title,
				class: "trpg-confirm__section",
				"data-tone": e.tone ?? "info"
			}, [xs("h4", dT, [Es(I(e.title), 1), xs("small", null, I(e.items.length), 1)]), xs("ul", fT, [(ls(!0), ms(rs, null, la(e.items, (e, t) => (ls(), ms("li", { key: t }, I(e), 1))), 128))])], 8, uT))), 128))])) : Os("", !0),
			xs("div", pT, [xs("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": t.danger ? "" : void 0,
				onClick: n[0] ||= (e) => t.onAnswer(!1)
			}, I(t.cancelLabel ?? "取消"), 9, mT), xs("button", {
				class: be(["trpg-btn", t.danger ? "trpg-btn--danger" : "trpg-btn--primary"]),
				type: "button",
				"data-autofocus": t.danger ? void 0 : "",
				onClick: n[1] ||= (e) => t.onAnswer(!0)
			}, I(t.confirmLabel), 11, hT)])
		]));
	}
}), _T = 0;
function vT(e) {
	return aT({
		key: `confirm:${++_T}`,
		title: e.title,
		component: Yt(gT),
		props: (t) => ({
			...e,
			onAnswer: t
		})
	}, !1);
}
// src/stores/libview.ts
var yT = Fw("library", () => {
	let e = /* @__PURE__ */ $t(null), t = /* @__PURE__ */ X(!1), a = /* @__PURE__ */ $t(null), o = /* @__PURE__ */ $t([]), s = (e) => n.find((t) => t.kind === "brew" && t.codeSet === e)?.id ?? null, c = /* @__PURE__ */ X(!1), l = /* @__PURE__ */ $t(null), u = /* @__PURE__ */ X(null), d = 0;
	async function f(e) {
		let t = ++d;
		u.value = null;
		try {
			let n = await e.backend.library.bilingual.packs();
			t === d && (l.value = n);
		} catch (e) {
			console.error("[trpg-assistant] 读取我的库失败", e), t === d && (u.value = e instanceof Error ? e.message : String(e));
		}
	}
	let p = /* @__PURE__ */ X(!1), m = /* @__PURE__ */ X(null), h = 0;
	async function g(n, r) {
		let s = ++h;
		p.value = !0, m.value = null;
		try {
			let l = n.backend.kernelSave, u = null;
			r && await l.read(r) && (u = await l.libraryOf(r));
			let d = u ?? i(n.rules.list()[0]?.id ?? "dnd5e2014", Vy[0]), f = await PT().prioritize(() => n.backend.library.scoped.shelf(d, void 0, { allDownloads: !0 })), p = !await n.backend.library.service.officialInstalled(d.codeSet);
			if (s !== h) return;
			c.value = p, t.value = !!u, e.value = d, a.value = f, o.value = f.minePacks;
		} catch (e) {
			s === h && (m.value = e instanceof Error ? e.message : String(e)), console.error("[trpg-assistant] 读取书架失败", e);
		} finally {
			s === h && (p.value = !1);
		}
	}
	function _(e) {
		let t = Rw();
		return g(e, t.hasCampaign ? t.owner?.ownerKey ?? null : null);
	}
	async function v(e, t, n, i) {
		let a = e.backend.kernelSave, o = await a.libraryOf(t), s = r(o, n, i);
		await a.setLibrary(t, {
			...o,
			...s
		}), await g(e, t);
	}
	async function y(e, t, n) {
		let i = e.backend.kernelSave, a = await i.libraryOf(t);
		for (let [e, t] of Object.entries(n)) a = {
			...a,
			...r(a, e, t)
		};
		await i.setLibrary(t, a), await g(e, t);
	}
	return {
		applySources: y,
		campaignLib: e,
		pairs: l,
		pairsError: u,
		loadPairs: f,
		bound: t,
		officialMissing: c,
		shelf: a,
		minePacks: o,
		brewSetId: s,
		loading: p,
		error: m,
		load: g,
		refresh: _,
		toggleSource: v
	};
}), bT = 8e3, xT = 15e3, ST = (e) => {
	let t = rT(e);
	return t.windowOpen && t.page === "library";
};
function CT(e, t) {
	return e() ? new Promise((n) => {
		let r = null, i = t ? setTimeout(() => {
			r?.(), n();
		}, t) : null;
		r = br(e, (e) => {
			e || (i && clearTimeout(i), r?.(), n());
		});
	}) : Promise.resolve();
}
var wT = () => new Promise((e) => {
	let t = globalThis.requestIdleCallback;
	t ? t(() => e(), { timeout: 500 }) : setTimeout(e, 30);
});
async function TT(e) {
	let t = yT(e), n = () => ST(e) && (t.loading || !t.shelf);
	n() && (await CT(n, bT), await wT());
}
var ET = 0;
async function DT(e) {
	if (!ST(e)) {
		ET = 0;
		return;
	}
	ET ||= Date.now() + xT;
	let t = ET - Date.now();
	t > 0 && await CT(() => ST(e), t), ST(e) || (ET = 0), await wT();
}
// src/stores/roster.ts
var OT = [
	{
		id: "party",
		label: "队伍"
	},
	{
		id: "npc",
		label: "NPC"
	},
	{
		id: "enemy",
		label: "敌人"
	}
], kT = [{
	id: "manual",
	label: "手动"
}, {
	id: "name",
	label: "名字"
}], AT = (e) => e.category, jT = (e) => e.adjustments.trashed === !0, MT = (e) => e.adjustments.pinned === !0, NT = (e) => Array.isArray(e.adjustments.tags) ? e.adjustments.tags.map(String) : [], PT = Fw("people", () => {
	let e = Iw(), t = Rw(), n = Bw(), r = rT(), i = /* @__PURE__ */ $t([]), a = /* @__PURE__ */ $t(null), o = /* @__PURE__ */ $t({}), s = /* @__PURE__ */ X(!1), c = /* @__PURE__ */ X(null), l = /* @__PURE__ */ X("party"), u = /* @__PURE__ */ X("manual"), d = /* @__PURE__ */ X(""), f = /* @__PURE__ */ X(!1), p = /* @__PURE__ */ X([]), m = 0, h = 0, g, _ = Promise.resolve(), v = _, y = null, b = null, x = null, S = /* @__PURE__ */ new Set(), C = () => t.owner?.ownerKey ?? null, w = () => e.svc().backend.people, T = () => e.svc().backend.views, E = (e) => e instanceof Error ? e.message : String(e);
	function D(e, t, n = e) {
		m++, _ = e, v = n, i.value = [], o.value = {}, a.value = null, c.value = null, s.value = !1, p.value = [], y = null, b = null, x = null, S.clear(), g = void 0, t && r.windowOpen && r.page === "people" && k();
	}
	function O(e) {
		o.value = {
			...o.value,
			...Object.fromEntries(e.map((e) => [e.id, e]))
		};
	}
	function k() {
		if (y) return y;
		let e = C();
		if (!e || !t.workspace?.data?.kernel) return Promise.resolve();
		let n = m;
		return s.value = !0, y = (async () => {
			try {
				if (!i.value.length) {
					let [t, r] = await Promise.all([w().rosterSnapshot(e), T().cachedRoster(e).catch(() => null)]);
					if (n !== m) return;
					i.value.length || (i.value = t.map((e) => r?.rows.get(e.id) ?? e), r?.difficulty !== void 0 && (a.value = r.difficulty));
				}
				if (await v, n !== m) return;
				let t = await w().rosterSnapshot(e);
				t.length && await new Promise((e) => setTimeout(e, 250));
				let r = new Set(de.value.map((e) => e.id)), s = [...t.filter((e) => r.has(e.id)), ...t.filter((e) => !r.has(e.id))], c = s.filter((e) => r.has(e.id)).length;
				for (let [t, { id: r }] of s.entries()) {
					for (t === c && c > 0 && c < s.length && n === m && await A(), await new Promise((e) => setTimeout(e, 0)); n === m && (x || S.size);) await Promise.allSettled(x ? [x, ...S] : [...S]);
					if (n !== m || (await DT(), n !== m)) return;
					if (o.value[r]?.status === "complete") continue;
					let i = w().load(e, [r]);
					b = i;
					try {
						let e = await i;
						n === m && O(e);
					} finally {
						b === i && (b = null);
					}
				}
				n === m && await A();
			} catch (e) {
				n === m && (c.value = E(e));
			} finally {
				n === m && (s.value = !1, y = null);
			}
		})(), y;
	}
	async function ee() {
		if (y) return y;
		if (!i.value.length) return k();
		await A();
	}
	async function te(e) {
		let t = e();
		S.add(t);
		try {
			return await t;
		} finally {
			S.delete(t);
		}
	}
	async function ne() {
		for (; x || S.size;) await Promise.allSettled(x ? [x, ...S] : [...S]);
	}
	async function re() {
		let e = m;
		if (await _, e !== m) throw Error("战役已切换，请重试");
	}
	async function ie(e) {
		let t = C(), n = m;
		if (await _, !t || n !== m) throw Error("战役已切换，请重新打开人物");
		if (o.value[e]?.status === "complete") return;
		let r = await w().load(t, [e]);
		if (n !== m) throw Error("战役已切换，请重新打开人物");
		if (O(r), r[0]?.status !== "complete") throw Error(r[0]?.error ?? "人物资料尚未就绪");
	}
	async function A() {
		let e = C();
		if (!e) return;
		let n = m, r = ++h, o = t.workspace;
		try {
			if (await _, n !== m) return;
			let t = await T().roster(e);
			n === m && r === h && (i.value = t.rows, a.value = t.difficulty, c.value = null, g = o);
		} catch (e) {
			n === m && r === h && (c.value = E(e));
		}
	}
	async function j() {
		if (y) return y;
		g !== t.workspace && await A();
	}
	let ae = ac(() => i.value.filter((e) => !jT(e))), oe = ac(() => i.value.filter(jT)), se = ac(() => ({
		all: ae.value.length,
		trash: oe.value.length,
		...Object.fromEntries(OT.map((e) => [e.id, ae.value.filter((t) => AT(t) === e.id).length]))
	})), ce = (e, t) => !t || [
		e.name,
		e.race ?? "",
		e.background ?? "",
		...e.classes.map((e) => e.name),
		...NT(e)
	].some((e) => e.toLowerCase().includes(t)), le = (e) => {
		let t = u.value === "name" ? [...e].sort((e, t) => e.name.localeCompare(t.name, "zh")) : e;
		return [...t.filter(MT), ...t.filter((e) => !MT(e))];
	}, ue = (e) => le(ae.value.filter((t) => AT(t) === e)), de = ac(() => {
		let e = d.value.trim().toLowerCase();
		if (l.value === "trash") return le(oe.value.filter((t) => ce(t, e)));
		let t = ae.value.filter((t) => ce(t, e));
		return le(l.value === "all" ? t : t.filter((e) => AT(e) === l.value));
	}), fe = ac(() => {
		let e = d.value.trim().toLowerCase();
		return !e || l.value === "all" || l.value === "trash" || de.value.length ? null : OT.map((t) => ({
			...t,
			n: ae.value.filter((n) => AT(n) === t.id && ce(n, e)).length
		})).find((e) => e.id !== l.value && e.n > 0) ?? null;
	});
	function pe(e) {
		l.value = e, p.value = [];
	}
	function me(e = !f.value) {
		f.value = e, p.value = [];
	}
	function he(e) {
		p.value = p.value.includes(e) ? p.value.filter((t) => t !== e) : [...p.value, e];
	}
	let ge = () => {
		p.value = de.value.map((e) => e.id);
	};
	async function M(e) {
		if (C()) {
			try {
				await _e(async (t) => {
					for (let n = 0; n < e; n++) await w().undo(t);
				});
			} catch (e) {
				n.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`);
			}
			await A();
		}
	}
	async function _e(e) {
		let n = m, r = x, i = (async () => {
			if (await _, r && await r.catch(() => void 0), b && await b, n !== m) throw Error("战役已切换，请重试");
			return t.backendWrite(e);
		})();
		x = i;
		try {
			return await i;
		} finally {
			x === i && (x = null);
		}
	}
	async function N(e, r, i, a = !0) {
		if (!C()) return !1;
		if (t.readOnly) return n.error("插件在另一个窗口里已打开，这个窗口只能查看"), !1;
		try {
			await _e(i);
		} catch (t) {
			return n.error(`${e}失败：${t instanceof Error ? t.message : String(t)}`), await A(), !1;
		}
		return a && await A(), n.undoable(e, () => M(r)), !0;
	}
	let ve = (e) => e.length === 1 ? `「${i.value.find((t) => t.id === e[0])?.name ?? ""}」` : `${e.length} 个人物`, ye = (e, t) => N(`已把${ve(e)}移到${OT.find((e) => e.id === t)?.label}`, 1, async (n) => {
		await w().adjust(n, e, { category: t });
	}), be = (e, t) => N(`${t ? "已置顶" : "已取消置顶"}${ve(e)}`, 1, async (n) => {
		await w().adjust(n, e, { pinned: t ? !0 : null });
	}), P = (e, t) => N(`${t ? "已删除" : "已恢复"}${ve(e)}${t ? "（可在回收站找回）" : ""}`, 1, async (n) => {
		await w().adjust(n, e, { trashed: t ? !0 : null });
	}), F = (e, t) => N(e, 1, t);
	async function xe(e) {
		let t = "", r = 0, i = await N(`已复制${ve(e)}`, e.length, async (n) => {
			for (let i of e) {
				let e = await w().copy(n, i);
				e.kernel ? r++ : t = e.result.error ?? "资料不全，建不出这个人物";
			}
			if (!r) throw Error(t);
		});
		return i && t && n.error(`有人物没复制成功：${t}`), i;
	}
	let Se = /* @__PURE__ */ $t(null);
	async function Ce(e, t, n, r) {
		let i = await N(`已加入 ${t} ×${n}`, 1, async (t) => {
			let i = await w().fromTemplate(t, e, n, { category: r });
			if (!i.kernel) throw Error(i.made.error ?? "资料不全，建不出这个人物");
		});
		return i && (Se.value = {
			label: t,
			count: n
		}), i;
	}
	async function we() {
		Se.value = null, await M(1);
	}
	async function Te(e, t) {
		let n = null, r = m;
		return await N(`已新建 ${e}`, 1, async (a) => {
			let o = await w().build(a, {
				name: e,
				items: []
			}, { category: t });
			if (!o.kernel || !o.built.id) throw Error(o.built.error ?? "空白人物没建出来");
			if (r !== m) return;
			n = o.built.id;
			let s = o.kernel.actors.find((e) => e.id === n);
			s && (h++, i.value = [...i.value.filter((e) => e.id !== n), ...QC([s])], O([{
				id: n,
				name: s.name,
				status: "complete"
			}]));
		}, !1) ? n : null;
	}
	async function Ee(e) {
		return await vT({
			title: "彻底删除",
			message: `彻底删除${ve(e)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`,
			confirmLabel: "彻底删除",
			danger: !0
		}) ? N(`已彻底删除${ve(e)}`, 1, async (t) => {
			await w().purge(t, e), p.value = [];
		}) : !1;
	}
	function De(e, t) {
		i.value = i.value.map((n) => {
			if (!e.includes(n.id)) return n;
			let r = { ...n.adjustments };
			for (let [e, n] of Object.entries(t)) n === null ? delete r[e] : r[e] = n;
			return {
				...n,
				adjustments: r
			};
		});
	}
	return {
		patchAdjustments: De,
		rows: i,
		difficulty: a,
		loaded: o,
		loading: s,
		error: c,
		view: l,
		sort: u,
		query: d,
		selecting: f,
		selected: p,
		visible: de,
		peersOf: ue,
		counts: se,
		elsewhere: fe,
		trash: oe,
		lastAdded: Se,
		addFromTemplate: Ce,
		addBlank: Te,
		undoAdded: we,
		start: D,
		load: k,
		loadActor: ie,
		prioritize: te,
		whenIdle: ne,
		waitForContext: re,
		ensure: ee,
		refresh: A,
		backToList: j,
		setView: pe,
		toggleSelecting: me,
		toggle: he,
		selectAllVisible: ge,
		move: ye,
		pin: be,
		trashed: P,
		copy: xe,
		purge: Ee,
		commitGroup: F
	};
}), FT = {
	crosshair: "<path d=\"M232,120h-8.34A96.14,96.14,0,0,0,136,32.34V24a8,8,0,0,0-16,0v8.34A96.14,96.14,0,0,0,32.34,120H24a8,8,0,0,0,0,16h8.34A96.14,96.14,0,0,0,120,223.66V232a8,8,0,0,0,16,0v-8.34A96.14,96.14,0,0,0,223.66,136H232a8,8,0,0,0,0-16Zm-96,87.6V200a8,8,0,0,0-16,0v7.6A80.15,80.15,0,0,1,48.4,136H56a8,8,0,0,0,0-16H48.4A80.15,80.15,0,0,1,120,48.4V56a8,8,0,0,0,16,0V48.4A80.15,80.15,0,0,1,207.6,120H200a8,8,0,0,0,0,16h7.6A80.15,80.15,0,0,1,136,207.6ZM128,88a40,40,0,1,0,40,40A40,40,0,0,0,128,88Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,152Z\"/>",
	pause: "<path d=\"M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z\"/>",
	repeat: "<path d=\"M24,128A72.08,72.08,0,0,1,96,56H204.69L194.34,45.66a8,8,0,0,1,11.32-11.32l24,24a8,8,0,0,1,0,11.32l-24,24a8,8,0,0,1-11.32-11.32L204.69,72H96a56.06,56.06,0,0,0-56,56,8,8,0,0,1-16,0Zm200-8a8,8,0,0,0-8,8,56.06,56.06,0,0,1-56,56H51.31l10.35-10.34a8,8,0,0,0-11.32-11.32l-24,24a8,8,0,0,0,0,11.32l24,24a8,8,0,0,0,11.32-11.32L51.31,200H160a72.08,72.08,0,0,0,72-72A8,8,0,0,0,224,120Z\"/>",
	"speaker-high": "<path d=\"M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z\"/>",
	"speaker-slash": "<path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L73.55,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V175.09l42.08,46.29a8,8,0,1,0,11.84-10.76ZM32,96H72v64H32ZM144,207.64,88,164.09V95.89l56,61.6Zm42-63.77a24,24,0,0,0,0-31.72,8,8,0,1,1,12-10.57,40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.59Zm-80.16-76a8,8,0,0,1,1.4-11.23l39.85-31A8,8,0,0,1,160,32v74.83a8,8,0,0,1-16,0V48.36l-26.94,21A8,8,0,0,1,105.84,67.91ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z\"/>",
	cursor: "<path d=\"M168,132.69,214.08,115l.33-.13A16,16,0,0,0,213,85.07L52.92,32.8A15.95,15.95,0,0,0,32.8,52.92L85.07,213a15.82,15.82,0,0,0,14.41,11l.78,0a15.84,15.84,0,0,0,14.61-9.59l.13-.33L132.69,168,184,219.31a16,16,0,0,0,22.63,0l12.68-12.68a16,16,0,0,0,0-22.63ZM195.31,208,144,156.69a16,16,0,0,0-26,4.93c0,.11-.09.22-.13.32l-17.65,46L48,48l159.85,52.2-45.95,17.64-.32.13a16,16,0,0,0-4.93,26h0L208,195.31Z\"/>",
	wrench: "<path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/>",
	"arrow-left": "<path d=\"M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z\"/>",
	"sliders-horizontal": "<path d=\"M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z\"/>",
	"map-trifold": "<path d=\"M228.92,49.69a8,8,0,0,0-6.86-1.45L160.93,63.52,99.58,32.84a8,8,0,0,0-5.52-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.94,7.76l61.13-15.28,61.35,30.68A8.15,8.15,0,0,0,160,224a8,8,0,0,0,1.94-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.92,49.69ZM104,52.94l48,24V203.06l-48-24ZM40,62.25l48-12v127.5l-48,12Zm176,131.5-48,12V78.25l48-12Z\"/>",
	"corners-out": "<path d=\"M216,48V88a8,8,0,0,1-16,0V56H168a8,8,0,0,1,0-16h40A8,8,0,0,1,216,48ZM88,200H56V168a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H88a8,8,0,0,0,0-16Zm120-40a8,8,0,0,0-8,8v32H168a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V168A8,8,0,0,0,208,160ZM88,40H48a8,8,0,0,0-8,8V88a8,8,0,0,0,16,0V56H88a8,8,0,0,0,0-16Z\"/>",
	"crosshair-simple": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,191.63V184a8,8,0,0,0-16,0v31.63A88.13,88.13,0,0,1,40.37,136H72a8,8,0,0,0,0-16H40.37A88.13,88.13,0,0,1,120,40.37V72a8,8,0,0,0,16,0V40.37A88.13,88.13,0,0,1,215.63,120H184a8,8,0,0,0,0,16h31.63A88.13,88.13,0,0,1,136,215.63Z\"/>",
	globe: "<path d=\"M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm88,104a87.61,87.61,0,0,1-3.33,24H174.16a157.44,157.44,0,0,0,0-48h38.51A87.61,87.61,0,0,1,216,128ZM102,168H154a115.11,115.11,0,0,1-26,45A115.27,115.27,0,0,1,102,168Zm-3.9-16a140.84,140.84,0,0,1,0-48h59.88a140.84,140.84,0,0,1,0,48ZM40,128a87.61,87.61,0,0,1,3.33-24H81.84a157.44,157.44,0,0,0,0,48H43.33A87.61,87.61,0,0,1,40,128ZM154,88H102a115.11,115.11,0,0,1,26-45A115.27,115.27,0,0,1,154,88Zm52.33,0H170.71a135.28,135.28,0,0,0-22.3-45.6A88.29,88.29,0,0,1,206.37,88ZM107.59,42.4A135.28,135.28,0,0,0,85.29,88H49.63A88.29,88.29,0,0,1,107.59,42.4ZM49.63,168H85.29a135.28,135.28,0,0,0,22.3,45.6A88.29,88.29,0,0,1,49.63,168Zm98.78,45.6a135.28,135.28,0,0,0,22.3-45.6h35.66A88.29,88.29,0,0,1,148.41,213.6Z\"/>",
	"map-pin": "<path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"/>",
	user: "<path d=\"M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.51-31.9,48-50.59,80.57-50.59s62.06,18.69,80.57,50.59a8,8,0,0,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z\"/>",
	users: "<path d=\"M117.25,157.92a60,60,0,1,0-66.5,0A95.83,95.83,0,0,0,3.53,195.63a8,8,0,1,0,13.4,8.74,80,80,0,0,1,134.14,0,8,8,0,0,0,13.4-8.74A95.83,95.83,0,0,0,117.25,157.92ZM40,108a44,44,0,1,1,44,44A44.05,44.05,0,0,1,40,108Zm210.14,98.7a8,8,0,0,1-11.07-2.33A79.83,79.83,0,0,0,172,168a8,8,0,0,1,0-16,44,44,0,1,0-16.34-84.87,8,8,0,1,1-5.94-14.85,60,60,0,0,1,55.53,105.64,95.83,95.83,0,0,1,47.22,37.71A8,8,0,0,1,250.14,206.7Z\"/>",
	tag: "<path d=\"M243.31,136,144,36.69A15.86,15.86,0,0,0,132.69,32H40a8,8,0,0,0-8,8v92.69A15.86,15.86,0,0,0,36.69,144L136,243.31a16,16,0,0,0,22.63,0l84.68-84.68a16,16,0,0,0,0-22.63Zm-96,96L48,132.69V48h84.69L232,147.31ZM96,84A12,12,0,1,1,84,72,12,12,0,0,1,96,84Z\"/>",
	"map-pin-fill": "<path d=\"M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z\"/>",
	"push-pin-fill": "<path d=\"M235.33,104l-53.47,53.65c4.56,12.67,6.45,33.89-13.19,60A15.93,15.93,0,0,1,157,224c-.38,0-.75,0-1.13,0a16,16,0,0,1-11.32-4.69L96.29,171,53.66,213.66a8,8,0,0,1-11.32-11.32L85,159.71l-48.3-48.3A16,16,0,0,1,38,87.63c25.42-20.51,49.75-16.48,60.4-13.14L152,20.7a16,16,0,0,1,22.63,0l60.69,60.68A16,16,0,0,1,235.33,104Z\"/>",
	"sort-ascending": "<path d=\"M128,128a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16h72A8,8,0,0,1,128,128ZM48,72H184a8,8,0,0,0,0-16H48a8,8,0,0,0,0,16Zm56,112H48a8,8,0,0,0,0,16h56a8,8,0,0,0,0-16Zm125.66-21.66a8,8,0,0,0-11.32,0L192,188.69V112a8,8,0,0,0-16,0v76.69l-26.34-26.35a8,8,0,0,0-11.32,11.32l40,40a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,229.66,162.34Z\"/>",
	"sort-descending": "<path d=\"M128,128a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16h72A8,8,0,0,1,128,128ZM48,72H184a8,8,0,0,0,0-16H48a8,8,0,0,0,0,16Zm56,112H48a8,8,0,0,0,0,16h56a8,8,0,0,0,0-16Zm125.66,11.32-40-40a8,8,0,0,0-11.32,0l-40,40a8,8,0,0,0,11.32,11.32L176,168.69V64a8,8,0,0,0-16,0v104.69l-26.34-26.35a8,8,0,0,0-11.32,11.32l40,40A8,8,0,0,0,229.66,195.32Z\"/>",
	archive: "<path d=\"M224,48H32A16,16,0,0,0,16,64V88a16,16,0,0,0,16,16v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48ZM208,192H48V104H208ZM224,88H32V64H224V88ZM96,136a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,136Z\"/>",
	"arrow-clockwise": "<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z\"/>",
	"arrow-counter-clockwise": "<path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z\"/>",
	"arrow-right": "<path d=\"M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z\"/>",
	"book-open": "<path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z\"/>",
	books: "<path d=\"M231.65,194.55,198.46,36.75a16,16,0,0,0-19-12.39L132.65,34.42a16.08,16.08,0,0,0-12.3,19l33.19,157.8A16,16,0,0,0,169.16,224a16.25,16.25,0,0,0,3.38-.36l46.81-10.06A16.09,16.09,0,0,0,231.65,194.55ZM136,50.15c0-.06,0-.09,0-.09l46.8-10,3.33,15.87L139.33,66Zm6.62,31.47,46.82-10.05,3.34,15.9L146,97.53Zm6.64,31.57,46.82-10.06,13.3,63.24-46.82,10.06ZM216,197.94l-46.8,10-3.33-15.87L212.67,182,216,197.85C216,197.91,216,197.94,216,197.94ZM104,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32ZM56,48h48V64H56Zm0,32h48v96H56Zm48,128H56V192h48v16Z\"/>",
	"caret-down": "<path d=\"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z\"/>",
	"caret-left": "<path d=\"M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z\"/>",
	"caret-right": "<path d=\"M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z\"/>",
	check: "<path d=\"M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z\"/>",
	"check-circle": "<path d=\"M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>",
	"circle-notch": "<path d=\"M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a8,8,0,0,1,6.68,14.54C60.15,61.59,40,93.27,40,128a88,88,0,0,0,176,0c0-34.73-20.15-66.41-51.34-80.73a8,8,0,0,1,6.68-14.54C208.19,49.64,232,87,232,128Z\"/>",
	copy: "<path d=\"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z\"/>",
	"dice-five": "<path d=\"M192,32H64A32,32,0,0,0,32,64V192a32,32,0,0,0,32,32H192a32,32,0,0,0,32-32V64A32,32,0,0,0,192,32Zm16,160a16,16,0,0,1-16,16H64a16,16,0,0,1-16-16V64A16,16,0,0,1,64,48H192a16,16,0,0,1,16,16ZM104,92A12,12,0,1,1,92,80,12,12,0,0,1,104,92Zm72,0a12,12,0,1,1-12-12A12,12,0,0,1,176,92Zm-72,72a12,12,0,1,1-12-12A12,12,0,0,1,104,164Zm36-36a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm36,36a12,12,0,1,1-12-12A12,12,0,0,1,176,164Z\"/>",
	"dots-three": "<path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z\"/>",
	"download-simple": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z\"/>",
	"file-arrow-down": "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-42.34-61.66a8,8,0,0,1,0,11.32l-24,24a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L120,164.69V120a8,8,0,0,1,16,0v44.69l10.34-10.35A8,8,0,0,1,157.66,154.34Z\"/>",
	flask: "<path d=\"M221.69,199.77,160,96.92V40h8a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16h8V96.92L34.31,199.77A16,16,0,0,0,48,224H208a16,16,0,0,0,13.72-24.23ZM110.86,103.25A7.93,7.93,0,0,0,112,99.14V40h32V99.14a7.93,7.93,0,0,0,1.14,4.11L183.36,167c-12,2.37-29.07,1.37-51.75-10.11-15.91-8.05-31.05-12.32-45.22-12.81ZM48,208l28.54-47.58c14.25-1.74,30.31,1.85,47.82,10.72,19,9.61,35,12.88,48,12.88a69.89,69.89,0,0,0,19.55-2.7L208,208Z\"/>",
	"floppy-disk": "<path d=\"M219.31,72,184,36.69A15.86,15.86,0,0,0,172.69,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V83.31A15.86,15.86,0,0,0,219.31,72ZM168,208H88V152h80Zm40,0H184V152a16,16,0,0,0-16-16H88a16,16,0,0,0-16,16v56H48V48H172.69L208,83.31ZM160,72a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h56A8,8,0,0,1,160,72Z\"/>",
	gear: "<path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z\"/>",
	house: "<path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>",
	info: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z\"/>",
	lock: "<path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-68-56a12,12,0,1,1-12-12A12,12,0,0,1,140,152Z\"/>",
	"magnifying-glass": "<path d=\"M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"/>",
	"pencil-simple": "<path d=\"M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z\"/>",
	plus: "<path d=\"M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z\"/>",
	stack: "<path d=\"M230.91,172A8,8,0,0,1,228,182.91l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,36,169.09l92,53.65,92-53.65A8,8,0,0,1,230.91,172ZM220,121.09l-92,53.65L36,121.09A8,8,0,0,0,28,134.91l96,56a8,8,0,0,0,8.06,0l96-56A8,8,0,1,0,220,121.09ZM24,80a8,8,0,0,1,4-6.91l96-56a8,8,0,0,1,8.06,0l96,56a8,8,0,0,1,0,13.82l-96,56a8,8,0,0,1-8.06,0l-96-56A8,8,0,0,1,24,80Zm23.88,0L128,126.74,208.12,80,128,33.26Z\"/>",
	trash: "<path d=\"M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z\"/>",
	"upload-simple": "<path d=\"M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0ZM93.66,77.66,120,51.31V144a8,8,0,0,0,16,0V51.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,77.66Z\"/>",
	warning: "<path d=\"M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z\"/>",
	"users-three": "<path d=\"M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z\"/>",
	list: "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"/>",
	skull: "<path d=\"M92,104a28,28,0,1,0,28,28A28,28,0,0,0,92,104Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,92,144Zm72-40a28,28,0,1,0,28,28A28,28,0,0,0,164,104Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,164,144ZM128,16C70.65,16,24,60.86,24,116c0,34.1,18.27,66,48,84.28V216a16,16,0,0,0,16,16h80a16,16,0,0,0,16-16V200.28C213.73,182,232,150.1,232,116,232,60.86,185.35,16,128,16Zm44.12,172.69a8,8,0,0,0-4.12,7V216H152V192a8,8,0,0,0-16,0v24H120V192a8,8,0,0,0-16,0v24H88V195.69a8,8,0,0,0-4.12-7C56.81,173.69,40,145.84,40,116c0-46.32,39.48-84,88-84s88,37.68,88,84C216,145.83,199.19,173.69,172.12,188.69Z\"/>",
	x: "<path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"/>",
	question: "<path d=\"M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"/>",
	star: "<path d=\"M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z\"/>",
	"star-fill": "<path d=\"M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z\"/>",
	moon: "<path d=\"M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z\"/>",
	minus: "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z\"/>",
	"git-branch": "<path d=\"M232,64a32,32,0,1,0-40,31v17a8,8,0,0,1-8,8H96a23.84,23.84,0,0,0-8,1.38V95a32,32,0,1,0-16,0v66a32,32,0,1,0,16,0V144a8,8,0,0,1,8-8h88a24,24,0,0,0,24-24V95A32.06,32.06,0,0,0,232,64ZM64,64A16,16,0,1,1,80,80,16,16,0,0,1,64,64ZM96,192a16,16,0,1,1-16-16A16,16,0,0,1,96,192ZM200,80a16,16,0,1,1,16-16A16,16,0,0,1,200,80Z\"/>",
	image: "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z\"/>",
	"list-bullets": "<path d=\"M80,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H88A8,8,0,0,1,80,64Zm136,56H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,64H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM44,52A12,12,0,1,0,56,64,12,12,0,0,0,44,52Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,116Zm0,64a12,12,0,1,0,12,12A12,12,0,0,0,44,180Z\"/>",
	table: "<path d=\"M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM40,112H80v32H40Zm56,0H216v32H96ZM216,64V96H40V64ZM40,160H80v32H40Zm176,32H96V160H216v32Z\"/>",
	"hand-fist": "<path d=\"M200,80H184V64a32,32,0,0,0-56-21.13A32,32,0,0,0,72.21,60.42,32,32,0,0,0,24,88v40a104,104,0,0,0,208,0V112A32,32,0,0,0,200,80ZM152,48a16,16,0,0,1,16,16V80H136V64A16,16,0,0,1,152,48ZM88,64a16,16,0,0,1,32,0v40a16,16,0,0,1-32,0ZM40,88a16,16,0,0,1,32,0v16a16,16,0,0,1-32,0Zm176,40a88,88,0,0,1-175.92,3.75A31.93,31.93,0,0,0,80,125.13a31.93,31.93,0,0,0,44.58,3.35,32.21,32.21,0,0,0,11.8,11.44A47.88,47.88,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,0-16H152a16,16,0,0,1-16-16V96h64a16,16,0,0,1,16,16Z\"/>",
	hand: "<path d=\"M188,48a27.75,27.75,0,0,0-12,2.71V44a28,28,0,0,0-54.65-8.6A28,28,0,0,0,80,60v64l-3.82-6.13a28,28,0,0,0-48.6,27.82c16,33.77,28.93,57.72,43.72,72.69C86.24,233.54,103.2,240,128,240a88.1,88.1,0,0,0,88-88V76A28,28,0,0,0,188,48Zm12,104a72.08,72.08,0,0,1-72,72c-20.38,0-33.51-4.88-45.33-16.85C69.44,193.74,57.26,171,41.9,138.58a6.36,6.36,0,0,0-.3-.58,12,12,0,0,1,20.79-12,1.76,1.76,0,0,0,.14.23l18.67,30A8,8,0,0,0,96,152V60a12,12,0,0,1,24,0v60a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v76a8,8,0,0,0,16,0V76a12,12,0,0,1,24,0Z\"/>",
	sun: "<path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"/>",
	"sun-dim": "<path d=\"M120,40V32a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-8-8A8,8,0,0,0,50.34,61.66Zm0,116.68-8,8a8,8,0,0,0,11.32,11.32l8-8a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l8-8a8,8,0,0,0-11.32-11.32l-8,8A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l8,8a8,8,0,0,0,11.32-11.32ZM40,120H32a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Zm88,88a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-8A8,8,0,0,0,128,208Zm96-88h-8a8,8,0,0,0,0,16h8a8,8,0,0,0,0-16Z\"/>",
	"book-open-text": "<path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z\"/>",
	lightning: "<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>",
	"folder-simple": "<path d=\"M216,72H130.67L102.93,51.2a16.12,16.12,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V200a16,16,0,0,0,16,16H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72Zm0,128H40V64H93.33L123.2,86.4A8,8,0,0,0,128,88h88Z\"/>",
	"caret-up": "<path d=\"M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z\"/>",
	"arrows-in-line-vertical": "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM122.34,101.66a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32L136,76.69V16a8,8,0,0,0-16,0V76.69L101.66,58.34A8,8,0,0,0,90.34,69.66Zm11.32,52.68a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32L120,179.31V240a8,8,0,0,0,16,0V179.31l18.34,18.35a8,8,0,0,0,11.32-11.32Z\"/>",
	"arrows-out-line-vertical": "<path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM101.66,53.66,120,35.31V96a8,8,0,0,0,16,0V35.31l18.34,18.35a8,8,0,0,0,11.32-11.32l-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32Zm52.68,148.68L136,220.69V160a8,8,0,0,0-16,0v60.69l-18.34-18.35a8,8,0,0,0-11.32,11.32l32,32a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"/>",
	funnel: "<path d=\"M230.6,49.53A15.81,15.81,0,0,0,216,40H40A16,16,0,0,0,28.19,66.76l.08.09L96,139.17V216a16,16,0,0,0,24.87,13.32l32-21.34A16,16,0,0,0,160,194.66V139.17l67.74-72.32.08-.09A15.8,15.8,0,0,0,230.6,49.53ZM40,56h0Zm106.18,74.58A8,8,0,0,0,144,136v58.66L112,216V136a8,8,0,0,0-2.16-5.47L40,56H216Z\"/>",
	scroll: "<path d=\"M96,104a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H104A8,8,0,0,1,96,104Zm8,40h64a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16Zm128,48a32,32,0,0,1-32,32H88a32,32,0,0,1-32-32V64a16,16,0,0,0-32,0c0,5.74,4.83,9.62,4.88,9.66h0A8,8,0,0,1,24,88a7.89,7.89,0,0,1-4.79-1.61h0C18.05,85.54,8,77.61,8,64A32,32,0,0,1,40,32H176a32,32,0,0,1,32,32V168h8a8,8,0,0,1,4.8,1.6C222,170.46,232,178.39,232,192ZM96.26,173.48A8.07,8.07,0,0,1,104,168h88V64a16,16,0,0,0-16-16H67.69A31.71,31.71,0,0,1,72,64V192a16,16,0,0,0,32,0c0-5.74-4.83-9.62-4.88-9.66A7.82,7.82,0,0,1,96.26,173.48ZM216,192a12.58,12.58,0,0,0-3.23-8h-94a26.92,26.92,0,0,1,1.21,8,31.82,31.82,0,0,1-4.29,16H200A16,16,0,0,0,216,192Z\"/>",
	"arrow-elbow-down-right": "<path d=\"M221.66,181.66l-48,48a8,8,0,0,1-11.32-11.32L196.69,184H72a8,8,0,0,1-8-8V32a8,8,0,0,1,16,0V168H196.69l-34.35-34.34a8,8,0,0,1,11.32-11.32l48,48A8,8,0,0,1,221.66,181.66Z\"/>",
	crown: "<path d=\"M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z\"/>",
	eye: "<path d=\"M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"/>",
	"eye-slash": "<path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"/>",
	"arrow-fat-up": "<path d=\"M229.66,114.34l-96-96a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,32,128H72v80a16,16,0,0,0,16,16h80a16,16,0,0,0,16-16V128h40a8,8,0,0,0,5.66-13.66ZM176,112a8,8,0,0,0-8,8v88H88V120a8,8,0,0,0-8-8H51.31L128,35.31,204.69,112Z\"/>",
	coins: "<path d=\"M184,89.57V84c0-25.08-37.83-44-88-44S8,58.92,8,84v40c0,20.89,26.25,37.49,64,42.46V172c0,25.08,37.83,44,88,44s88-18.92,88-44V132C248,111.3,222.58,94.68,184,89.57ZM232,132c0,13.22-30.79,28-72,28-3.73,0-7.43-.13-11.08-.37C170.49,151.77,184,139,184,124V105.74C213.87,110.19,232,122.27,232,132ZM72,150.25V126.46A183.74,183.74,0,0,0,96,128a183.74,183.74,0,0,0,24-1.54v23.79A163,163,0,0,1,96,152,163,163,0,0,1,72,150.25Zm96-40.32V124c0,8.39-12.41,17.4-32,22.87V123.5C148.91,120.37,159.84,115.71,168,109.93ZM96,56c41.21,0,72,14.78,72,28s-30.79,28-72,28S24,97.22,24,84,54.79,56,96,56ZM24,124V109.93c8.16,5.78,19.09,10.44,32,13.57v23.37C36.41,141.4,24,132.39,24,124Zm64,48v-4.17c2.63.1,5.29.17,8,.17,3.88,0,7.67-.13,11.39-.35A121.92,121.92,0,0,0,120,171.41v23.46C100.41,189.4,88,180.39,88,172Zm48,26.25V174.4a179.48,179.48,0,0,0,24,1.6,183.74,183.74,0,0,0,24-1.54v23.79a165.45,165.45,0,0,1-48,0Zm64-3.38V171.5c12.91-3.13,23.84-7.79,32-13.57V172C232,180.39,219.59,189.4,200,194.87Z\"/>",
	backpack: "<path d=\"M168,40.58V32A24,24,0,0,0,144,8H112A24,24,0,0,0,88,32v8.58A56.09,56.09,0,0,0,40,96V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V96A56.09,56.09,0,0,0,168,40.58ZM112,24h32a8,8,0,0,1,8,8v8H104V32A8,8,0,0,1,112,24Zm56,136H88v-8a8,8,0,0,1,8-8h64a8,8,0,0,1,8,8ZM88,176h48v8a8,8,0,0,0,16,0v-8h16v40H88Zm112,40H184V152a24,24,0,0,0-24-24H96a24,24,0,0,0-24,24v64H56V96A40,40,0,0,1,96,56h64a40,40,0,0,1,40,40V216ZM152,88a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,88Z\"/>",
	sparkle: "<path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/>",
	heart: "<path d=\"M178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,70,103.79,126.66,108.21,129a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40ZM128,214.8C109.74,204.16,32,155.69,32,102A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46C224,155.61,146.24,204.15,128,214.8Z\"/>",
	shield: "<path d=\"M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.27,47,25.53a8,8,0,0,0,4.2,0c1-.26,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0Z\"/>",
	"text-aa": "<path d=\"M87.24,52.59a8,8,0,0,0-14.48,0l-64,136a8,8,0,1,0,14.48,6.81L39.9,160h80.2l16.66,35.4a8,8,0,1,0,14.48-6.81ZM47.43,144,80,74.79,112.57,144ZM200,96c-12.76,0-22.73,3.47-29.63,10.32a8,8,0,0,0,11.26,11.36c3.8-3.77,10-5.68,18.37-5.68,13.23,0,24,9,24,20v3.22A42.76,42.76,0,0,0,200,128c-22.06,0-40,16.15-40,36s17.94,36,40,36a42.73,42.73,0,0,0,24-7.25,8,8,0,0,0,16-.75V132C240,112.15,222.06,96,200,96Zm0,88c-13.23,0-24-9-24-20s10.77-20,24-20,24,9,24,20S213.23,184,200,184Z\"/>",
	"dots-six-vertical": "<path d=\"M104,60A12,12,0,1,1,92,48,12,12,0,0,1,104,60Zm60,12a12,12,0,1,0-12-12A12,12,0,0,0,164,72ZM92,116a12,12,0,1,0,12,12A12,12,0,0,0,92,116Zm72,0a12,12,0,1,0,12,12A12,12,0,0,0,164,116ZM92,184a12,12,0,1,0,12,12A12,12,0,0,0,92,184Zm72,0a12,12,0,1,0,12,12A12,12,0,0,0,164,184Z\"/>",
	"pencil-simple-line": "<path d=\"M227.32,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H216a8,8,0,0,0,0-16H115.32l112-112A16,16,0,0,0,227.32,73.37ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.69,147.32,64l24-24L216,84.69Z\"/>",
	package: "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"/>",
	"clipboard-text": "<path d=\"M168,152a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,152Zm-8-40H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm56-64V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V48A16,16,0,0,1,56,32H92.26a47.92,47.92,0,0,1,71.48,0H200A16,16,0,0,1,216,48ZM96,64h64a32,32,0,0,0-64,0ZM200,48H173.25A47.93,47.93,0,0,1,176,64v8a8,8,0,0,1-8,8H88a8,8,0,0,1-8-8V64a47.93,47.93,0,0,1,2.75-16H56V216H200Z\"/>",
	"first-aid": "<path d=\"M216,88H168V40a16,16,0,0,0-16-16H104A16,16,0,0,0,88,40V88H40a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16H88v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V168h48a16,16,0,0,0,16-16V104A16,16,0,0,0,216,88Zm0,64H160a8,8,0,0,0-8,8v56H104V160a8,8,0,0,0-8-8H40V104H96a8,8,0,0,0,8-8V40h48V96a8,8,0,0,0,8,8h56Z\"/>",
	barbell: "<path d=\"M248,120h-8V88a16,16,0,0,0-16-16H208V64a16,16,0,0,0-16-16H168a16,16,0,0,0-16,16v56H104V64A16,16,0,0,0,88,48H64A16,16,0,0,0,48,64v8H32A16,16,0,0,0,16,88v32H8a8,8,0,0,0,0,16h8v32a16,16,0,0,0,16,16H48v8a16,16,0,0,0,16,16H88a16,16,0,0,0,16-16V136h48v56a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16v-8h16a16,16,0,0,0,16-16V136h8a8,8,0,0,0,0-16ZM32,168V88H48v80Zm56,24H64V64H88V192Zm104,0H168V64h24V175.82c0,.06,0,.12,0,.18s0,.12,0,.18V192Zm32-24H208V88h16Z\"/>",
	lightbulb: "<path d=\"M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z\"/>",
	"arrows-down-up": "<path d=\"M117.66,170.34a8,8,0,0,1,0,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L72,188.69V48a8,8,0,0,1,16,0V188.69l18.34-18.35A8,8,0,0,1,117.66,170.34Zm96-96-32-32a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,11.32,11.32L168,67.31V208a8,8,0,0,0,16,0V67.31l18.34,18.35a8,8,0,0,0,11.32-11.32Z\"/>",
	"squares-four": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"/>",
	bookmark: "<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,16V161.57l-51.77-32.35a8,8,0,0,0-8.48,0L72,161.56V48ZM132.23,177.22a8,8,0,0,0-8.48,0L72,209.57V180.43l56-35,56,35v29.14Z\"/>",
	"bookmark-simple": "<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z\"/>",
	fire: "<path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>",
	drop: "<path d=\"M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,216a72.08,72.08,0,0,1-72-72c0-57.23,55.47-105,72-118,16.53,13,72,60.75,72,118A72.08,72.08,0,0,1,128,216Zm55.89-62.66a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z\"/>",
	hourglass: "<path d=\"M200,75.64V40a16,16,0,0,0-16-16H72A16,16,0,0,0,56,40V76a16.07,16.07,0,0,0,6.4,12.8L114.67,128,62.4,167.2A16.07,16.07,0,0,0,56,180v36a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V180.36a16.09,16.09,0,0,0-6.35-12.77L141.27,128l52.38-39.6A16.05,16.05,0,0,0,200,75.64ZM184,216H72V180l56-42,56,42.35Zm0-140.36L128,118,72,76V40H184Z\"/>",
	"push-pin": "<path d=\"M235.32,81.37,174.63,20.69a16,16,0,0,0-22.63,0L98.37,74.49c-10.66-3.34-35-7.37-60.4,13.14a16,16,0,0,0-1.29,23.78L85,159.71,42.34,202.34a8,8,0,0,0,11.32,11.32L96.29,171l48.29,48.29A16,16,0,0,0,155.9,224c.38,0,.75,0,1.13,0a15.93,15.93,0,0,0,11.64-6.33c19.64-26.1,17.75-47.32,13.19-60L235.33,104A16,16,0,0,0,235.32,81.37ZM224,92.69h0l-57.27,57.46a8,8,0,0,0-1.49,9.22c9.46,18.93-1.8,38.59-9.34,48.62L48,100.08c12.08-9.74,23.64-12.31,32.48-12.31A40.13,40.13,0,0,1,96.81,91a8,8,0,0,0,9.25-1.51L163.32,32,224,92.68Z\"/>",
	"push-pin-slash": "<path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L67.37,73.2A69.82,69.82,0,0,0,38,87.63a16,16,0,0,0-1.29,23.78L85,159.71,42.34,202.34a8,8,0,0,0,11.32,11.32L96.29,171l48.29,48.29A16,16,0,0,0,155.9,224c.38,0,.75,0,1.13,0a15.93,15.93,0,0,0,11.64-6.33,89.75,89.75,0,0,0,11.58-20.27l21.84,24a8,8,0,1,0,11.84-10.76ZM155.9,208,48,100.08C58.23,91.83,69.2,87.72,80.66,87.81l87.16,95.88C165.59,193.56,160.24,202.23,155.9,208Zm79.42-104-44.64,44.79a8,8,0,1,1-11.33-11.3L224,92.7,163.32,32,122.1,73.35a8,8,0,0,1-11.33-11.29L152,20.7a16,16,0,0,1,22.63,0l60.69,60.68A16,16,0,0,1,235.32,104Z\"/>",
	scales: "<path d=\"M239.43,133l-32-80h0a8,8,0,0,0-9.16-4.84L136,62V40a8,8,0,0,0-16,0V65.58L54.26,80.19A8,8,0,0,0,48.57,85h0v.06L16.57,165a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a7.92,7.92,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A7.92,7.92,0,0,0,239.43,133ZM56,184c-7.53,0-22.76-3.61-23.93-14.64L56,109.54l23.93,59.82C78.76,180.39,63.53,184,56,184Zm144-32c-7.53,0-22.76-3.61-23.93-14.64L200,77.54l23.93,59.82C222.76,148.39,207.53,152,200,152Z\"/>",
	diamond: "<path d=\"M235.33,116.72,139.28,20.66a16,16,0,0,0-22.56,0l-96,96.06a16,16,0,0,0,0,22.56l96.05,96.06h0a16,16,0,0,0,22.56,0l96.05-96.06a16,16,0,0,0,0-22.56ZM128,224h0L32,128,128,32,224,128Z\"/>",
	book: "<path d=\"M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24Zm-8,160H72a31.82,31.82,0,0,0-16,4.29V56A16,16,0,0,1,72,40H200Z\"/>",
	ruler: "<path d=\"M235.32,73.37,182.63,20.69a16,16,0,0,0-22.63,0L20.68,160a16,16,0,0,0,0,22.63l52.69,52.68a16,16,0,0,0,22.63,0L235.32,96A16,16,0,0,0,235.32,73.37ZM84.68,224,32,171.31l32-32,26.34,26.35a8,8,0,0,0,11.32-11.32L75.31,128,96,107.31l26.34,26.35a8,8,0,0,0,11.32-11.32L107.31,96,128,75.31l26.34,26.35a8,8,0,0,0,11.32-11.32L139.31,64l32-32L224,84.69Z\"/>",
	"grid-four": "<path d=\"M200,40H56A16,16,0,0,0,40,56V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,80H136V56h64ZM120,56v64H56V56ZM56,136h64v64H56Zm144,64H136V136h64v64Z\"/>",
	wall: "<path d=\"M224,48H32a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H224a8,8,0,0,0,8-8V56A8,8,0,0,0,224,48ZM88,144V112h80v32Zm-48,0V112H72v32Zm144-32h32v32H184Zm32-16H136V64h80ZM120,64V96H40V64ZM40,160h80v32H40Zm96,32V160h80v32Z\"/>",
	door: "<path d=\"M232,216H208V40a16,16,0,0,0-16-16H64A16,16,0,0,0,48,40V216H24a8,8,0,0,0,0,16H232a8,8,0,0,0,0-16ZM64,40H192V216H64Zm104,92a12,12,0,1,1-12-12A12,12,0,0,1,168,132Z\"/>",
	circle: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Z\"/>",
	triangle: "<path d=\"M236.8,188.09,149.35,36.22a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.34,24.34,0,0,0,40.55,224h174.9a24.34,24.34,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8Z\"/>",
	square: "<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V48H208V208Z\"/>",
	polygon: "<path d=\"M230.64,49.36a32,32,0,0,0-45.26,0h0a31.9,31.9,0,0,0-5.16,6.76L152,48.42A32,32,0,0,0,97.37,25.36h0a32.06,32.06,0,0,0-5.76,37.41L57.67,93.32a32.05,32.05,0,0,0-40.31,4.05h0a32,32,0,0,0,42.89,47.41l70,51.36a32,32,0,1,0,47.57-14.69l27.39-77.59q1.38.12,2.76.12a32,32,0,0,0,22.63-54.62Zm-122-12.69h0a16,16,0,1,1,0,22.64A16,16,0,0,1,108.68,36.67Zm-80,94.65a16,16,0,0,1,0-22.64h0a16,16,0,1,1,0,22.64Zm142.65,88a16,16,0,0,1-22.63-22.63h0a16,16,0,1,1,22.63,22.63Zm-8.55-43.18a32,32,0,0,0-23,7.08l-70-51.36a32.17,32.17,0,0,0-1.34-26.65l33.95-30.55a32,32,0,0,0,45.47-10.81L176,71.56a32,32,0,0,0,14.12,27Zm56.56-92.84A16,16,0,1,1,196.7,60.68h0a16,16,0,0,1,22.63,22.63Z\"/>",
	"line-segments": "<path d=\"M238.64,33.36a32,32,0,0,0-45.26,0h0a32,32,0,0,0,0,45.26c.29.29.6.57.9.85l-26.63,49.46a32.19,32.19,0,0,0-23.9,3.5l-20.18-20.18a32,32,0,0,0-50.2-38.89h0a32,32,0,0,0,0,45.26c.29.29.59.57.89.85L47.63,168.94a32,32,0,0,0-30.27,8.44h0a32,32,0,1,0,45.26,0c-.29-.29-.6-.57-.9-.85l26.63-49.46A32.4,32.4,0,0,0,96,128a32,32,0,0,0,16.25-4.41l20.18,20.18a32,32,0,1,0,50.2-6.38c-.29-.29-.59-.57-.89-.85l26.63-49.46A32.33,32.33,0,0,0,216,88a32,32,0,0,0,22.63-54.62ZM51.3,211.33a16,16,0,0,1-22.63-22.64h0A16,16,0,1,1,51.3,211.33Zm33.38-104a16,16,0,0,1,0-22.63h0a16,16,0,1,1,0,22.63Zm86.64,64a16,16,0,0,1-22.63-22.63h0a16,16,0,0,1,22.63,22.63Zm56-104A16,16,0,1,1,204.7,44.67h0a16,16,0,0,1,22.63,22.64Z\"/>",
	magnet: "<path d=\"M207,50.25A87.46,87.46,0,0,0,144.6,24h-.33A87.48,87.48,0,0,0,82,49.81L20.61,112a16,16,0,0,0,.06,22.56l28.66,28.66a15.92,15.92,0,0,0,11.32,4.69h.09a16,16,0,0,0,11.36-4.82L133,100.69a16.08,16.08,0,0,1,22.41-.21,15.6,15.6,0,0,1,4.73,11.19,16.89,16.89,0,0,1-4.85,12L93,183.88a16,16,0,0,0-.17,22.79l28.66,28.66a16.06,16.06,0,0,0,22.52.12L205.81,175C240.26,140.5,240.79,84.56,207,50.25ZM60.65,151.89,32,123.24,55.8,99.12l28.52,28.52ZM132.79,224l-28.68-28.65,24.38-23.57L157,200.32Zm61.76-60.44-26.11,25.54L140,160.68l26.44-25.57.1-.09a33,33,0,0,0,9.57-23.5A31.44,31.44,0,0,0,166.47,89a32.2,32.2,0,0,0-44.9.5L95.49,116.18,67,87.74,93.35,61.09A71.51,71.51,0,0,1,144.27,40h.27a71.55,71.55,0,0,1,51.05,21.48C223.25,89.55,222.75,135.38,194.55,163.58Z\"/>",
	scribble: "<path d=\"M205.67,189.66a14.61,14.61,0,0,0,0,20.68,8,8,0,0,1-11.32,11.32,30.64,30.64,0,0,1,0-43.32l9.38-9.37A14.63,14.63,0,0,0,183,148.28L116.28,215A30.63,30.63,0,0,1,73,171.72L171.72,73A14.63,14.63,0,0,0,151,52.28L84.28,119A30.63,30.63,0,0,1,41,75.72L82.34,34.34A8,8,0,0,1,93.65,45.66L52.27,87A14.63,14.63,0,0,0,73,107.72L139.72,41A30.63,30.63,0,0,1,183,84.28L84.28,183A14.63,14.63,0,0,0,105,203.72L171.72,137A30.63,30.63,0,0,1,215,180.28Z\"/>",
	mountains: "<path d=\"M164,80a28,28,0,1,0-28-28A28,28,0,0,0,164,80Zm0-40a12,12,0,1,1-12,12A12,12,0,0,1,164,40Zm90.88,155.92-54.56-92.08A15.87,15.87,0,0,0,186.55,96h0a15.85,15.85,0,0,0-13.76,7.84L146.63,148l-44.84-76.1a16,16,0,0,0-27.58,0L1.11,195.94A8,8,0,0,0,8,208H248a8,8,0,0,0,6.88-12.08ZM88,80l23.57,40H64.43ZM22,192l33-56h66l18.74,31.8,0,0L154,192Zm150.57,0-16.66-28.28L186.55,112,234,192Z\"/>",
	waves: "<path d=\"M222.16,177.25a8,8,0,0,1-1,11.25c-17.36,14.39-32.86,19.5-47,19.5-18.58,0-34.82-8.82-49.93-17-25.35-13.76-47.24-25.64-79.07.74a8,8,0,1,1-10.22-12.31c40.17-33.28,70.32-16.92,96.93-2.48,25.35,13.75,47.24,25.63,79.07-.74A8,8,0,0,1,222.16,177.25Zm-11.27-57c-31.83,26.38-53.72,14.5-79.07.74-26.61-14.43-56.76-30.79-96.93,2.49a8,8,0,0,0,10.22,12.31c31.83-26.38,53.72-14.5,79.07-.74,15.11,8.19,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,1,0-10.22-12.31ZM45.11,79.8c31.83-26.37,53.72-14.49,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.12,47-19.5a8,8,0,1,0-10.22-12.31c-31.83,26.38-53.72,14.5-79.07.74C105.21,50.58,75.06,34.22,34.89,67.5A8,8,0,1,0,45.11,79.8Z\"/>",
	path: "<path d=\"M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72a8,8,0,0,0,0,16h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,200,216Z\"/>",
	"map-pin-plus": "<path d=\"M128,16a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Zm40-118a8,8,0,0,1-8,8H136v24a8,8,0,0,1-16,0V112H96a8,8,0,0,1,0-16h24V72a8,8,0,0,1,16,0V96h24A8,8,0,0,1,168,104Z\"/>",
	"text-b": "<path d=\"M178.48,115.7A44,44,0,0,0,148,40H80a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8h80a48,48,0,0,0,18.48-92.3ZM88,56h60a28,28,0,0,1,0,56H88Zm72,136H88V128h72a32,32,0,0,1,0,64Z\"/>",
	"text-italic": "<path d=\"M200,56a8,8,0,0,1-8,8H157.77L115.1,192H144a8,8,0,0,1,0,16H64a8,8,0,0,1,0-16H98.23L140.9,64H112a8,8,0,0,1,0-16h80A8,8,0,0,1,200,56Z\"/>",
	"text-h-one": "<path d=\"M152,56V176a8,8,0,0,1-16,0V124H48v52a8,8,0,0,1-16,0V56a8,8,0,0,1,16,0v52h88V56a8,8,0,0,1,16,0Zm75.77,49a8,8,0,0,0-8.21.39l-24,16a8,8,0,1,0,8.88,13.32L216,127V208a8,8,0,0,0,16,0V112A8,8,0,0,0,227.77,105Z\"/>",
	"text-h-two": "<path d=\"M152,56V176a8,8,0,0,1-16,0V124H48v52a8,8,0,0,1-16,0V56a8,8,0,0,1,16,0v52h88V56a8,8,0,0,1,16,0Zm88,144H208l33.55-44.74a32,32,0,1,0-55.73-29.93,8,8,0,1,0,15.08,5.34,16.28,16.28,0,0,1,2.32-4.3,16,16,0,1,1,25.54,19.27L185.6,203.2A8,8,0,0,0,192,216h48a8,8,0,0,0,0-16Z\"/>",
	at: "<path d=\"M128,24a104,104,0,0,0,0,208c21.51,0,44.1-6.48,60.43-17.33a8,8,0,0,0-8.86-13.33C166,210.38,146.21,216,128,216a88,88,0,1,1,88-88c0,26.45-10.88,32-20,32s-20-5.55-20-32V88a8,8,0,0,0-16,0v4.26a48,48,0,1,0,5.93,65.1c6,12,16.35,18.64,30.07,18.64,22.54,0,36-17.94,36-48A104.11,104.11,0,0,0,128,24Zm0,136a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z\"/>",
	link: "<path d=\"M240,88.23a54.43,54.43,0,0,1-16,37L189.25,160a54.27,54.27,0,0,1-38.63,16h-.05A54.63,54.63,0,0,1,96,119.84a8,8,0,0,1,16,.45A38.62,38.62,0,0,0,150.58,160h0a38.39,38.39,0,0,0,27.31-11.31l34.75-34.75a38.63,38.63,0,0,0-54.63-54.63l-11,11A8,8,0,0,1,135.7,59l11-11A54.65,54.65,0,0,1,224,48,54.86,54.86,0,0,1,240,88.23ZM109,185.66l-11,11A38.41,38.41,0,0,1,70.6,208h0a38.63,38.63,0,0,1-27.29-65.94L78,107.31A38.63,38.63,0,0,1,144,135.71a8,8,0,0,0,16,.45A54.86,54.86,0,0,0,144,96a54.65,54.65,0,0,0-77.27,0L32,130.75A54.62,54.62,0,0,0,70.56,224h0a54.28,54.28,0,0,0,38.64-16l11-11A8,8,0,0,0,109,185.66Z\"/>",
	play: "<path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"/>",
	"music-note": "<path d=\"M210.3,56.34l-80-24A8,8,0,0,0,120,40V148.26A48,48,0,1,0,136,184V98.75l69.7,20.91A8,8,0,0,0,216,112V64A8,8,0,0,0,210.3,56.34ZM88,216a32,32,0,1,1,32-32A32,32,0,0,1,88,216ZM200,101.25l-64-19.2V50.75L200,70Z\"/>",
	"file-text": "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z\"/>",
	folder: "<path d=\"M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40ZM216,200H40V88H216Z\"/>",
	cube: "<path d=\"M223.68,66.15,135.68,18h0a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32h0l80.34,44L128,120,47.66,76ZM40,90l80,43.78v85.79L40,175.82Zm96,129.57V133.82L216,90v85.78Z\"/>",
	file: "<path d=\"M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Z\"/>",
	"stack-simple": "<path d=\"M12,111l112,64a8,8,0,0,0,7.94,0l112-64a8,8,0,0,0,0-13.9l-112-64a8,8,0,0,0-7.94,0l-112,64A8,8,0,0,0,12,111ZM128,49.21,223.87,104,128,158.79,32.13,104ZM246.94,140A8,8,0,0,1,244,151L132,215a8,8,0,0,1-7.94,0L12,151A8,8,0,0,1,20,137.05l108,61.74,108-61.74A8,8,0,0,1,246.94,140Z\"/>",
	"list-magnifying-glass": "<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64Zm8,72h72a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16Zm88,48H40a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16Zm109.66,13.66a8,8,0,0,1-11.32,0L206,177.36A40,40,0,1,1,217.36,166l20.3,20.3A8,8,0,0,1,237.66,197.66ZM184,168a24,24,0,1,0-24-24A24,24,0,0,0,184,168Z\"/>"
}, IT = [
	"width",
	"height",
	"innerHTML"
], LT = /* @__PURE__ */ $r({
	__name: "Icon",
	props: {
		name: {},
		size: {}
	},
	setup(e) {
		let t = e, n = ac(() => FT[t.name] ?? ""), r = ac(() => `${t.size ?? 18}px`);
		return (e, t) => (ls(), ms("svg", {
			class: "trpg-icon",
			viewBox: "0 0 256 256",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			width: r.value,
			height: r.value,
			innerHTML: n.value
		}, null, 8, IT));
	}
}), RT = [
	"data-on",
	"data-mixed",
	"data-dl",
	"data-disabled"
], zT = [
	"disabled",
	"indeterminate",
	"aria-label"
], BT = {
	class: "trpg-check__box",
	"aria-hidden": "true"
}, VT = { class: "trpg-check__text" }, HT = {
	key: 0,
	class: "trpg-dl"
}, UT = /* @__PURE__ */ $r({
	__name: "Checkbox",
	props: /*@__PURE__*/ ja({
		disabled: { type: Boolean },
		indeterminate: { type: Boolean },
		label: {},
		dl: { type: Boolean }
	}, {
		modelValue: {
			type: Boolean,
			default: !1
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = $a(e, "modelValue");
		return (n, r) => (ls(), ms("label", {
			class: "trpg-check",
			"data-on": t.value,
			"data-mixed": e.indeterminate && !t.value ? "true" : void 0,
			"data-dl": e.dl ? "true" : void 0,
			"data-disabled": e.disabled
		}, [
			ur(xs("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				disabled: e.disabled,
				indeterminate: e.indeterminate,
				"aria-label": e.label
			}, null, 8, zT), [[nu, t.value]]),
			xs("i", BT, [t.value ? (ls(), hs(LT, {
				key: 0,
				name: "check",
				size: 12
			})) : Os("", !0)]),
			xs("span", VT, [da(n.$slots, "default")]),
			e.dl ? (ls(), ms("span", HT, [Ss(LT, {
				name: "download-simple",
				size: 11
			}), r[1] ||= Es("已下载", -1)])) : Os("", !0)
		], 8, RT));
	}
}), WT = (e) => String(e).padStart(2, "0");
function GT(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${WT(t.getHours())}:${WT(t.getMinutes())}`;
}
function KT(e) {
	let t = new Date(e);
	return `${WT(t.getHours())}:${WT(t.getMinutes())}`;
}
function qT(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function JT(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function YT(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/DependencyPreviewPage.vue?vue&type=script&setup=true&lang.ts
var XT = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, ZT = { class: "trpg-confirm__message" }, QT = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, $T = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, eE = { class: "trpg-confirm__h" }, tE = { class: "trpg-confirm__details" }, nE = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, rE = { class: "trpg-confirm__h" }, iE = {
	key: 1,
	class: "lib-muted"
}, aE = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, oE = { class: "trpg-confirm__h" }, sE = { class: "trpg-confirm__details" }, cE = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, lE = { class: "trpg-confirm__h" }, uE = { class: "trpg-confirm__details" }, dE = { class: "trpg-confirm__actions" }, fE = /* @__PURE__ */ $r({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = ac(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), i = ac(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), a = ac(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), o = ac(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), s = ac(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), c = /* @__PURE__ */ X(Object.fromEntries(a.value.filter((e) => e.book).map((e) => [e.source, !0]))), l = /* @__PURE__ */ X(!1), u = (e) => e.replace(/\.json$/, "");
		function d(e) {
			t.onAnswer({
				ok: e,
				dontAsk: l.value,
				books: a.value.filter((e) => e.book && c.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (ls(), ms("div", XT, [
			xs("p", ZT, "下载《" + I(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			xs("div", QT, [
				r.value.length ? (ls(), ms("section", $T, [
					xs("h4", eE, [n[3] ||= Es("会一起下载的依赖包", -1), xs("small", null, I(r.value.length), 1)]),
					xs("ul", tE, [(ls(!0), ms(rs, null, la(r.value, (e) => (ls(), ms("li", { key: e.source }, I(u(e.file)), 1))), 128))]),
					n[4] ||= xs("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : Os("", !0),
				a.value.length ? (ls(), ms("section", nE, [xs("h4", rE, [n[5] ||= Es("还需要这些官方书", -1), xs("small", null, I(a.value.length), 1)]), (ls(!0), ms(rs, null, la(a.value, (e) => (ls(), ms(rs, { key: e.source }, [e.book ? (ls(), hs(UT, {
					key: 0,
					modelValue: c.value[e.source],
					"onUpdate:modelValue": (t) => c.value[e.source] = t
				}, {
					default: lr(() => [Es("一起下载《" + I(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (ls(), ms("p", iE, I(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : Os("", !0),
				s.value.length ? (ls(), ms("section", aE, [
					xs("h4", oE, [n[6] ||= Es("找不到的依赖", -1), xs("small", null, I(s.value.length), 1)]),
					xs("ul", sE, [(ls(!0), ms(rs, null, la(s.value, (e) => (ls(), ms("li", { key: e }, I(e), 1))), 128))]),
					n[7] ||= xs("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : Os("", !0),
				i.value.length || o.value.length ? (ls(), ms("section", cE, [xs("h4", lE, [n[8] ||= Es("已经装好的依赖", -1), xs("small", null, I(i.value.length + o.value.length), 1)]), xs("ul", uE, [(ls(!0), ms(rs, null, la(i.value, (e) => (ls(), ms("li", { key: e.source }, I(u(e.file)), 1))), 128)), (ls(!0), ms(rs, null, la(o.value, (e) => (ls(), ms("li", { key: e.source }, I(e.book?.name ?? e.source), 1))), 128))])])) : Os("", !0)
			]),
			Ss(UT, {
				modelValue: l.value,
				"onUpdate:modelValue": n[0] ||= (e) => l.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: lr(() => [...n[9] ||= [Es("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			xs("div", dE, [xs("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => d(!1)
			}, "取消"), xs("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => d(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function pE(e, t) {
	let n = tT(), r = () => void pE(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : Qw(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await vE(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function mE(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await tT().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), gE(t) ? (await vE(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void mE(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function hE(e, t, n, r, i) {
	if (r) return [];
	let a = [];
	for (let t of n) a.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!a.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let o = await aT({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: Yt(fE),
		props: (e) => ({
			name: t,
			previews: a,
			onAnswer: e
		})
	}, {
		ok: !1,
		dontAsk: !1,
		books: []
	});
	return o.ok ? (o.dontAsk && await i(), o.books) : null;
}
var gE = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, _E = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function vE(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = Vw(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!gE(t)) {
		let e = t instanceof Error ? t.message : String(t);
		a.show({
			key: o,
			text: `${n}没有成功：${e}`,
			actions: i ? [{
				label: "重试",
				run: () => {
					s(), i();
				}
			}] : []
		});
		return;
	}
	let c = t.missing.map((e) => e.source), l = [...new Map(t.missing.flatMap((e) => e.packs).map((e) => [e.docIdLocal, e])).values()], u = new Set((await e.backend.library.brewPacks.list(t.setId).catch(() => [])).map((e) => e.docIdLocal)), d = [];
	c.length && d.push({
		label: "下载依赖包",
		run: () => {
			s(), mE(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${_E(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => yE).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, _E(n.filename, n.docIdLocal), !1, r)).then((e) => {
				e && s();
			});
		}
	});
	i && d.push({
		label: "重试",
		run: () => {
			s(), i();
		}
	});
	let f = l.map((e) => `《${_E(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/libview/actions.ts
var yE = /* @__PURE__ */ e({
	impactSections: () => SE,
	removeSource: () => EE,
	removeTarget: () => TE,
	removeTargets: () => wE,
	saveToMine: () => DE,
	targetOf: () => xE
}), bE = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function xE(e) {
	return a(e.set).kind === "official" ? e.kind === "adventure" && e.id ? {
		kind: "official",
		setId: e.set,
		adventureIds: [e.id]
	} : {
		kind: "official",
		setId: e.set,
		...e.id ? { bookIds: [e.id] } : {},
		bookSources: [e.source]
	} : {
		kind: "brew",
		setId: e.set,
		docIdLocals: e.pack ? [e.pack.docIdLocal] : []
	};
}
function SE(e, t) {
	let n = e.packs.filter((e) => e.mustRemove), r = e.packs.filter((e) => !e.mustRemove), i = [
		...e.houseRules.length ? [`${e.houseRules.length} 条房规用到它`] : [],
		...e.choices.length ? [`${e.choices.length} 处编辑 / 覆盖（按包编号保存，重装后自动套用）`] : [],
		...e.saves.map((e) => `战役「${e.ownerLabel}」${e.saveId ? `的存档「${e.name}」` : "的当前数据"}${e.deleted ? "（已删存档）" : ""}：${e.why.join("、")}`)
	];
	return [
		{
			title: "本次选中",
			items: Array.isArray(t) ? t : [t],
			tone: "info"
		},
		...n.length ? [{
			title: "会一起删除（它们依赖要删的数据，按作者程序缺了会读不出）",
			items: n.map((e) => `${e.filename ?? e.docIdLocal}：${e.why}`),
			tone: "must"
		}] : [],
		...r.length ? [{
			title: "受影响，但保留",
			items: r.map((e) => `${e.filename ?? e.docIdLocal}：${e.why}`),
			tone: "keep"
		}] : [],
		...i.length ? [{
			title: "引用提醒（存档不会被改）",
			items: i,
			tone: "info"
		}] : []
	];
}
var CE = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function wE(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", s = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let c = 0; c < 2; c++) try {
		let [l, u] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), d = CE(l, t);
		if ((!r || l.packs.some((e) => e.mustRemove) || c > 0 || n.length > 1) && !await vT({
			title: `${o}${s}？`,
			message: [
				c > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				d ? `另一种语言的同一份（${d} 项）也会一起${o}。` : "",
				u?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${qT(u.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${qT(u.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: SE(l, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let f = await e.backend.removalExecuteMany(l);
		return i.success(`已${o}${s}${f.reclaim ? `，腾出约 ${qT(f.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (c === 0 && /重新预览/.test(a)) continue;
		let l = r.remaining;
		return await yT().refresh(e), await vE(e, r, `${o}${s}`, i, () => void wE(e, l?.length ? l : t, n, !1, i)), !1;
	}
	return !1;
}
function TE(e, t, n, r, i) {
	return wE(e, [t], [n], r, i);
}
function EE(e, t, n, r) {
	return wE(e, [xE(t)], [t.name], n, r);
}
async function DE(e, t, n, r) {
	if (!await vT({
		title: "复制成我的",
		message: `把《${t.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let i = Bw(), o = i.push("status", `正在复制《${t.name}》…大书要十几秒`);
	try {
		let s = a(t.set).codeSet, c;
		if (a(t.set).kind === "official") c = await e.backend.library.custom.saveToMine(s, {
			kind: "source",
			source: t.source
		});
		else {
			let r = await bE(e, t);
			if (!r) return i.dismiss(o), n.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(s, {
				kind: "pack",
				docIdLocal: r.docIdLocal
			});
		}
		return i.dismiss(o), i.push("success", `已复制成我的：${c.full ?? t.name}`, r ? { actions: [{
			label: "打开",
			run: () => r(c.id)
		}] } : void 0), await yT().loadPairs(e), !0;
	} catch (e) {
		return i.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), n.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { GC as $, _n as $a, Ms as $i, ab as $n, gu as $r, oS as $t, nT as A, pa as Aa, xa as Ai, bx as An, be as Ao, kc as Ar, US as At, xw as B, dc as Ba, Pn as Bi, Ub as Bn, Cl as Br, bS as Bt, PT as C, aa as Ca, ua as Ci, Gx as Cn, pn as Co, Lv as Cr, nC as Ct, vT as D, Xr as Da, Mi as Di, Rx as Dn, rn as Do, $ as Dr, eC as Dt, yT as E, mc as Ea, Ss as Ei, Cx as En, nn as Eo, Gv as Er, $S as Et, Hw as F, gr as Fa, pc as Fi, cx as Fn, Dl as Fr, TS as Ft, rw as G, Na as Ga, Di as Gi, kb as Gn, Ml as Gr, gS as Gt, qC as H, _r as Ha, Ti as Hi, Gb as Hn, Nl as Hr, jS as Ht, Vw as I, Ea as Ia, zs as Ii, Qb as In, Ol as Ir, xS as It, nw as J, ur as Ja, lc as Ji, bb as Jn, iu as Jr, fS as Jt, ZC as K, lr as Ka, sc as Ki, wb as Kn, nu as Kr, CS as Kt, Bw as L, ni as La, Zr as Li, Yb as Ln, Tu as Lr, wS as Lt, Zw as M, Da as Ma, Sa as Mi, xx as Mn, M as Mo, Al as Mr, HS as Mt, Qw as N, ei as Na, ya as Ni, ox as Nn, I as No, Eu as Nr, NS as Nt, aT as O, hr as Oa, $r as Oi, Lx as On, j as Oo, zv as Or, QS as Ot, tT as P, $a as Pa, Ca as Pi, ax as Pn, ce as Po, Du as Pr, PS as Pt, WC as Q, Ie as Qa, ja as Qi, ob as Qn, vu as Qr, mS as Qt, Rw as R, Br as Ra, ws as Ri, Zb as Rn, ju as Rr, ES as Rt, jT as S, oa as Sa, No as Si, Ux as Sn, Y as So, Yv as Sr, tC as St, TT as T, fs as Ta, Es as Ti, jx as Tn, an as To, Iv as Tr, YS as Tt, JC as U, vr as Ua, ki as Ui, Wb as Un, Zc as Ur, AS as Ut, Fw as V, br as Va, mr as Vi, Kb as Vn, wu as Vr, OS as Vt, XC as W, yr as Wa, Oi as Wi, Ab as Wn, jl as Wr, DS as Wt, HC as X, cr as Xa, gs as Xi, yb as Xn, tu as Xr, Kx as Xt, KC as Y, cc as Ya, Qs as Yi, xb as Yn, au as Yr, pS as Yt, BC as Z, R as Za, Aa as Zi, _b as Zn, qc as Zr, dS as Zt, FT as _, qn as _a, hs as _i, fx as _n, X as _o, Cy as _r, uC as _t, xE as a, Ri as aa, rs as ai, aS as an, Sn as ao, Gy as ar, OC as at, AT as b, da as ba, Po as bi, _x as bn, $t as bo, Pv as br, mC as bt, mE as c, $i as ca, Ko as ci, sS as cn, Kt as co, Ry as cr, kC as ct, qT as d, Xi as da, kn as di, nS as dn, Yt as do, Py as dr, TC as dt, Un as ea, Gr as ei, eS as en, vn as eo, tb as er, zC as et, KT as f, Ji as fa, Nn as fi, ux as fn, Pe as fo, Fy as fr, SC as ft, LT as g, or as ga, xs as gi, dx as gn, Ht as go, Oy as gr, dC as gt, UT as h, fr as ha, ac as hi, zx as hn, Bt as ho, Ey as hr, lC as ht, DE as i, qi as ia, fc as ii, cS as in, Ne as io, $y as ir, wC as it, rT as j, vs as ja, wa as ji, Wx as jn, P as jo, zl as jr, BS as jt, iT as k, hc as ka, ba as ki, yx as kn, se as ko, Av as kr, ZS as kt, vE as l, Qi as la, Fr as li, rS as ln, Qt as lo, Vy as lr, EC as lt, JT as m, sr as ma, Ts as mi, Bx as mn, sn as mo, ky as mr, pC as mt, TE as n, Gi as na, as as ni, uS as nn, H as no, Ky as nr, UC as nt, hE as o, ea as oa, Fi as oi, tS as on, Jt as oo, Hy as or, xC as ot, GT as p, ls as pa, Mn as pi, vx as pn, Cn as po, Iy as pr, sC as pt, QC as q, Ta as qa, pr as qi, Tb as qn, uu as qr, vS as qt, wE as r, Yi as ra, An as ri, lS as rn, Me as ro, eb as rr, RC as rt, pE as s, Ki as sa, os as si, iS as sn, Gt as so, Uy as sr, yC as st, EE as t, Li as ta, Hr as ti, Zx as tn, ln as to, Jy as tr, VC as tt, YT as u, Zi as ua, is as ui, Qx as un, qt as uo, By as ur, DC as ut, OT as v, Zs as va, Os as vi, Ox as vn, Vt as vo, yy as vr, cC as vt, DT as w, qr as wa, Ds as wi, Ix as wn, un as wo, wv as wr, JS as wt, MT as x, ra as xa, Ma as xi, Ax as xn, qe as xo, Ov as xr, oC as xt, kT as y, la as ya, ms as yi, Dx as yn, Ut as yo, qv as yr, fC as yt, Iw as z, uc as za, oc as zi, Jb as zn, Cc as zr, SS as zt };
