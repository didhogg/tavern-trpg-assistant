import { n as e } from "./rolldown-runtime-QGRDbDUS.js";
import { F as t, _ as n, v as r, z as i } from "./corpus-shape-DNAuDIJx.js";
import { D as a, E as o, T as s, i as c } from "./registry-DosWLc5R.js";
import { a as l } from "./protocol-C5I08McI.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function u(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var d = {}, f = [], p = () => {}, m = () => !1, h = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), g = (e) => e.startsWith("onUpdate:"), _ = Object.assign, v = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, y = Object.prototype.hasOwnProperty, b = (e, t) => y.call(e, t), x = Array.isArray, S = (e) => re(e) === "[object Map]", C = (e) => re(e) === "[object Set]", w = (e) => re(e) === "[object Date]", ee = (e) => re(e) === "[object RegExp]", T = (e) => typeof e == "function", E = (e) => typeof e == "string", D = (e) => typeof e == "symbol", O = (e) => typeof e == "object" && !!e, te = (e) => (O(e) || T(e)) && T(e.then) && T(e.catch), ne = Object.prototype.toString, re = (e) => ne.call(e), ie = (e) => re(e).slice(8, -1), ae = (e) => re(e) === "[object Object]", k = (e) => E(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, oe = /* @__PURE__ */ u(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), se = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, ce = /-\w/g, A = se((e) => e.replace(ce, (e) => e.slice(1).toUpperCase())), le = /\B([A-Z])/g, j = se((e) => e.replace(le, "-$1").toLowerCase()), ue = se((e) => e.charAt(0).toUpperCase() + e.slice(1)), de = se((e) => e ? `on${ue(e)}` : ""), fe = (e, t) => !Object.is(e, t), pe = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, me = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, he = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, ge = (e) => {
	let t = E(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, _e, ve = () => _e ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, ye = /* @__PURE__ */ u("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function be(e) {
	if (x(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = E(r) ? we(r) : be(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (E(e) || O(e)) return e;
}
var xe = /;(?![^(]*\))/g, Se = /:([^]+)/, Ce = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function we(e) {
	let t = {};
	return e.replace(Ce, (e) => e.startsWith("/*") ? "" : e).split(xe).forEach((e) => {
		if (e) {
			let n = e.split(Se);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function Te(e) {
	let t = "";
	if (E(e)) t = e;
	else if (x(e)) for (let n = 0; n < e.length; n++) {
		let r = Te(e[n]);
		r && (t += r + " ");
	}
	else if (O(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function Ee(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !E(t) && (e.class = Te(t)), n && (e.style = be(n)), e;
}
var De = /* @__PURE__ */ u("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function Oe(e) {
	return !!e || e === "";
}
function ke(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Ne(e[i], t[i], n);
	return r;
}
function Ae(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Ne(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function je(e, t, n) {
	let r = S(e), i = S(t);
	if (r || i || (r = C(e), i = C(t), r || i)) return r && i ? Ae(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !Ne(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function Me(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Ne(e, t, n) {
	if (e === t) return !0;
	let r = w(e), i = w(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = D(e), i = D(t), r || i ? e === t : (r = x(e), i = x(t), r || i ? r && i ? Me(e, t, n, ke) : !1 : (r = O(e), i = O(t), r || i ? !r || !i ? !1 : Me(e, t, n, je) : String(e) === String(t))));
}
function Pe(e, t) {
	return e.findIndex((e) => Ne(e, t));
}
var Fe = (e) => !!(e && e.__v_isRef === !0), Ie = (e) => E(e) ? e : e == null ? "" : x(e) || O(e) && (e.toString === ne || !T(e.toString)) ? Fe(e) ? Ie(e.value) : JSON.stringify(e, Le, 2) : String(e), Le = (e, t) => Fe(t) ? Le(e, t.value) : S(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Re(t, r) + " =>"] = n, e), {}) } : C(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Re(e)) } : D(t) ? Re(t) : O(t) && !x(t) && !ae(t) ? String(t) : t, Re = (e, t = "") => D(e) ? `Symbol(${e.description ?? t})` : e;
function ze(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var Be, Ve = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Be && (Be.active ? (this.parent = Be, this.index = (Be.scopes || (Be.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Be;
			try {
				return Be = this, e();
			} finally {
				Be = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Be, Be = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Be === this) Be = this.prevScope;
			else {
				let e = Be;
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
function He(e) {
	return new Ve(e);
}
function Ue() {
	return Be;
}
function We(e, t = !1) {
	Be && Be.cleanups.push(e);
}
var M, Ge = /* @__PURE__ */ new WeakSet(), Ke = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Be && (Be.active ? Be.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Ge.has(this) && (Ge.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Xe(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, dt(this), $e(this);
		let e = M, t = st;
		M = this, st = !0;
		try {
			return this.fn();
		} finally {
			et(this), M = e, st = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) rt(e);
			this.deps = this.depsTail = void 0, dt(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Ge.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		tt(this) && this.run();
	}
	get dirty() {
		return tt(this);
	}
}, qe = 0, Je, Ye;
function Xe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ye, Ye = e) : (e.next = Je, Je = e);
}
function Ze() {
	qe++;
}
function Qe() {
	if (--qe > 0) return;
	if (Ye) {
		let e = Ye;
		for (Ye = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Je;) {
		let t = Je;
		for (Je = void 0; t;) {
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
function $e(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function et(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), rt(r), it(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function tt(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (nt(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function nt(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === ft) || (e.globalVersion = ft, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !tt(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = M, r = st;
	M = e, st = !0;
	try {
		$e(e);
		let n = e.fn(e._value);
		(t.version === 0 || fe(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		M = n, st = r, et(e), e.flags &= -3;
	}
}
function rt(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) rt(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function it(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function at(e, t) {
	e.effect instanceof Ke && (e = e.effect.fn);
	let n = new Ke(e);
	t && _(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function ot(e) {
	e.effect.stop();
}
var st = !0, ct = [];
function lt() {
	ct.push(st), st = !1;
}
function ut() {
	let e = ct.pop();
	st = e === void 0 || e;
}
function dt(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = M;
		M = void 0;
		try {
			t();
		} finally {
			M = e;
		}
	}
}
var ft = 0, pt = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, mt = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!M || !st || M === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== M) t = this.activeLink = new pt(M, this), M.deps ? (t.prevDep = M.depsTail, M.depsTail.nextDep = t, M.depsTail = t) : M.deps = M.depsTail = t, ht(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = M.depsTail, t.nextDep = void 0, M.depsTail.nextDep = t, M.depsTail = t, M.deps === t && (M.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, ft++, this.notify(e);
	}
	notify(e) {
		Ze();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Qe();
		}
	}
};
function ht(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) ht(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var gt = /* @__PURE__ */ new WeakMap(), _t = /* @__PURE__ */ Symbol(""), vt = /* @__PURE__ */ Symbol(""), yt = /* @__PURE__ */ Symbol("");
function bt(e, t, n) {
	if (st && M) {
		let t = gt.get(e);
		t || gt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new mt()), r.map = t, r.key = n), r.track();
	}
}
function xt(e, t, n, r, i, a) {
	let o = gt.get(e);
	if (!o) {
		ft++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ze(), t === "clear") o.forEach(s);
	else {
		let i = x(e), a = i && k(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === yt || !D(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(yt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(_t)), S(e) && s(o.get(vt)));
				break;
			case "delete":
				i || (s(o.get(_t)), S(e) && s(o.get(vt)));
				break;
			case "set": S(e) && s(o.get(_t));
		}
	}
	Qe();
}
function St(e, t) {
	let n = gt.get(e);
	return n && n.get(t);
}
function Ct(e) {
	let t = /* @__PURE__ */ N(e);
	return t === e || (bt(t, "iterate", yt), /* @__PURE__ */ pn(e)) ? t : /* @__PURE__ */ fn(e) ? /* @__PURE__ */ dn(e) ? t.map((e) => _n(gn(e))) : t.map(_n) : t.map(gn);
}
function wt(e) {
	return bt(e = /* @__PURE__ */ N(e), "iterate", yt), e;
}
function Tt(e, t) {
	return /* @__PURE__ */ fn(e) ? _n(/* @__PURE__ */ dn(e) ? gn(t) : t) : gn(t);
}
var Et = {
	__proto__: null,
	[Symbol.iterator]() {
		return Dt(this, Symbol.iterator, (e) => Tt(this, e));
	},
	concat(...e) {
		return Ct(this).concat(...e.map((e) => x(e) ? Ct(e) : e));
	},
	entries() {
		return Dt(this, "entries", (e) => (e[1] = Tt(this, e[1]), e));
	},
	every(e, t) {
		return At(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return At(this, "filter", e, t, (e) => e.map((e) => Tt(this, e)), arguments);
	},
	find(e, t) {
		return At(this, "find", e, t, (e) => Tt(this, e), arguments);
	},
	findIndex(e, t) {
		return At(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return At(this, "findLast", e, t, (e) => Tt(this, e), arguments);
	},
	findLastIndex(e, t) {
		return At(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return At(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return Mt(this, "includes", e);
	},
	indexOf(...e) {
		return Mt(this, "indexOf", e);
	},
	join(e) {
		return Ct(this).join(e);
	},
	lastIndexOf(...e) {
		return Mt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return At(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Nt(this, "pop");
	},
	push(...e) {
		return Nt(this, "push", e);
	},
	reduce(e, ...t) {
		return jt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return jt(this, "reduceRight", e, t);
	},
	shift() {
		return Nt(this, "shift");
	},
	some(e, t) {
		return At(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Nt(this, "splice", e);
	},
	toReversed() {
		return Ct(this).toReversed();
	},
	toSorted(e) {
		return Ct(this).toSorted(e);
	},
	toSpliced(...e) {
		return Ct(this).toSpliced(...e);
	},
	unshift(...e) {
		return Nt(this, "unshift", e);
	},
	values() {
		return Dt(this, "values", (e) => Tt(this, e));
	}
};
function Dt(e, t, n) {
	let r = wt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ pn(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Ot(a.next(), n), i !== kt[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => Ot(a._next(), n);
	}
	return a;
}
function Ot(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var kt = Array.prototype;
function At(e, t, n, r, i, a) {
	let o = wt(e), s = o !== e && !/* @__PURE__ */ pn(e), c = o[t];
	if (c !== kt[t]) {
		let t = c.apply(e, a);
		return s ? gn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, Tt(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function jt(e, t, n, r) {
	let i = wt(e), a = i !== e && !/* @__PURE__ */ pn(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = Tt(e, t)), n.call(this, t, Tt(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? Tt(e, c) : c;
}
function Mt(e, t, n) {
	let r = /* @__PURE__ */ N(e);
	bt(r, "iterate", yt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ mn(n[0]) ? (n[0] = /* @__PURE__ */ N(n[0]), r[t](...n)) : i;
}
function Nt(e, t, n = []) {
	lt(), Ze();
	let r = (/* @__PURE__ */ N(e))[t].apply(e, n);
	return Qe(), ut(), r;
}
var Pt = /* @__PURE__ */ u("__proto__,__v_isRef,__isVue"), Ft = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(D));
function It(e) {
	D(e) || (e = String(e));
	let t = /* @__PURE__ */ N(this);
	return bt(t, "has", e), t.hasOwnProperty(e);
}
var Lt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? rn : nn : i ? tn : en).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = x(e);
		if (!r) {
			let e;
			if (a && (e = Et[t])) return e;
			if (t === "hasOwnProperty") return It;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ P(e) ? e : n);
		if ((D(t) ? Ft.has(t) : Pt(t)) || (r || bt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ P(o)) {
			let e = a && k(t) ? o : o.value;
			return r && O(e) ? /* @__PURE__ */ cn(e) : e;
		}
		return O(o) ? r ? /* @__PURE__ */ cn(o) : /* @__PURE__ */ on(o) : o;
	}
}, Rt = class extends Lt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = x(e) && k(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ fn(i);
			if (!/* @__PURE__ */ pn(n) && !/* @__PURE__ */ fn(n) && (i = /* @__PURE__ */ N(i), n = /* @__PURE__ */ N(n)), !a && /* @__PURE__ */ P(i) && !/* @__PURE__ */ P(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : b(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ P(e) ? e : r);
		return e === /* @__PURE__ */ N(r) && s && (o ? fe(n, i) && xt(e, "set", t, n, i) : xt(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = b(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && xt(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return D(t) && Ft.has(t) || bt(e, "has", t), n;
	}
	ownKeys(e) {
		return bt(e, "iterate", x(e) ? "length" : _t), Reflect.ownKeys(e);
	}
}, zt = class extends Lt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Bt = /* @__PURE__ */ new Rt(), Vt = /* @__PURE__ */ new zt(), Ht = /* @__PURE__ */ new Rt(!0), Ut = /* @__PURE__ */ new zt(!0), Wt = (e) => e, Gt = (e) => Reflect.getPrototypeOf(e);
function Kt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ N(i), o = S(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? Wt : t ? _n : gn;
		return !t && bt(a, "iterate", c ? vt : _t), _(Object.create(l), { next() {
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
function qt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Jt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ N(r), a = /* @__PURE__ */ N(n);
			e || (fe(n, a) && bt(i, "get", n), bt(i, "get", a));
			let { has: o } = Gt(i), s = t ? Wt : e ? _n : gn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && bt(/* @__PURE__ */ N(t), "iterate", _t), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ N(n), i = /* @__PURE__ */ N(t);
			return e || (fe(t, i) && bt(r, "has", t), bt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ N(a), s = t ? Wt : e ? _n : gn;
			return !e && bt(o, "iterate", _t), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return _(n, e ? {
		add: qt("add"),
		set: qt("set"),
		delete: qt("delete"),
		clear: qt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ N(this), r = Gt(n), i = /* @__PURE__ */ N(e), a = !t && !/* @__PURE__ */ pn(e) && !/* @__PURE__ */ fn(e) ? i : e;
			return r.has.call(n, a) || fe(e, a) && r.has.call(n, e) || fe(i, a) && r.has.call(n, i) || (n.add(a), xt(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ pn(n) || /* @__PURE__ */ fn(n) || (n = /* @__PURE__ */ N(n));
			let r = /* @__PURE__ */ N(this), { has: i, get: a } = Gt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ N(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? fe(n, s) && xt(r, "set", e, n, s) : xt(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ N(this), { has: n, get: r } = Gt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ N(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && xt(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ N(this), t = e.size !== 0, n = e.clear();
			return t && xt(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Kt(r, e, t);
	}), n;
}
function Yt(e, t) {
	let n = Jt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(b(n, i) && i in r ? n : r, i, a);
}
var Xt = { get: /* @__PURE__ */ Yt(!1, !1) }, Zt = { get: /* @__PURE__ */ Yt(!1, !0) }, Qt = { get: /* @__PURE__ */ Yt(!0, !1) }, $t = { get: /* @__PURE__ */ Yt(!0, !0) }, en = /* @__PURE__ */ new WeakMap(), tn = /* @__PURE__ */ new WeakMap(), nn = /* @__PURE__ */ new WeakMap(), rn = /* @__PURE__ */ new WeakMap();
function an(e) {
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
function on(e) {
	return /* @__PURE__ */ fn(e) ? e : un(e, !1, Bt, Xt, en);
}
// @__NO_SIDE_EFFECTS__
function sn(e) {
	return un(e, !1, Ht, Zt, tn);
}
// @__NO_SIDE_EFFECTS__
function cn(e) {
	return un(e, !0, Vt, Qt, nn);
}
// @__NO_SIDE_EFFECTS__
function ln(e) {
	return un(e, !0, Ut, $t, rn);
}
function un(e, t, n, r, i) {
	if (!O(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = an(ie(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function dn(e) {
	return /* @__PURE__ */ fn(e) ? /* @__PURE__ */ dn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function fn(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function pn(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function mn(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function N(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ N(t) : e;
}
function hn(e) {
	return !b(e, "__v_skip") && Object.isExtensible(e) && me(e, "__v_skip", !0), e;
}
var gn = (e) => O(e) ? /* @__PURE__ */ on(e) : e, _n = (e) => O(e) ? /* @__PURE__ */ cn(e) : e;
// @__NO_SIDE_EFFECTS__
function P(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return yn(e, !1);
}
// @__NO_SIDE_EFFECTS__
function vn(e) {
	return yn(e, !0);
}
function yn(e, t) {
	return /* @__PURE__ */ P(e) ? e : new bn(e, t);
}
var bn = class {
	constructor(e, t) {
		this.dep = new mt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ N(e), this._value = t ? e : gn(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ pn(e) || /* @__PURE__ */ fn(e);
		e = n ? e : /* @__PURE__ */ N(e), fe(e, t) && (this._rawValue = e, this._value = n ? e : gn(e), this.dep.trigger());
	}
};
function xn(e) {
	e.dep && e.dep.trigger();
}
function Sn(e) {
	return /* @__PURE__ */ P(e) ? e.value : e;
}
function Cn(e) {
	return T(e) ? e() : Sn(e);
}
var wn = {
	get: (e, t, n) => t === "__v_raw" ? e : Sn(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ P(i) && !/* @__PURE__ */ P(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Tn(e) {
	return /* @__PURE__ */ dn(e) ? e : new Proxy(e, wn);
}
var En = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new mt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function Dn(e) {
	return new En(e);
}
// @__NO_SIDE_EFFECTS__
function On(e) {
	let t = x(e) ? Array(e.length) : {};
	for (let n in e) t[n] = Mn(e, n);
	return t;
}
var kn = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = D(t) ? t : String(t), this._raw = /* @__PURE__ */ N(e);
		let r = !0, i = e;
		if (!x(e) || D(this._key) || !k(this._key)) do
			r = !/* @__PURE__ */ mn(i) || /* @__PURE__ */ pn(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = Sn(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ P(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ P(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return St(this._raw, this._key);
	}
}, An = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function jn(e, t, n) {
	return /* @__PURE__ */ P(e) ? e : T(e) ? new An(e) : O(e) && arguments.length > 1 ? Mn(e, t, n) : /* @__PURE__ */ F(e);
}
function Mn(e, t, n) {
	return new kn(e, t, n);
}
var Nn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new mt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = ft - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && M !== this) return Xe(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return nt(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Pn(e, t, n = !1) {
	let r, i;
	return T(e) ? r = e : (r = e.get, i = e.set), new Nn(r, i, n);
}
var Fn = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, In = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, Ln = {}, Rn = /* @__PURE__ */ new WeakMap(), zn = void 0;
function Bn() {
	return zn;
}
function Vn(e, t = !1, n = zn) {
	if (n) {
		let t = Rn.get(n);
		t || Rn.set(n, t = []), t.push(e);
	}
}
function Hn(e, t, n = d) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ pn(e) || i === !1 || i === 0 ? Un(e, 1) : Un(e), u, f, m, h, g = !1, _ = !1;
	if (/* @__PURE__ */ P(e) ? (f = () => e.value, g = /* @__PURE__ */ pn(e)) : /* @__PURE__ */ dn(e) ? (f = () => l(e), g = !0) : x(e) ? (_ = !0, g = e.some((e) => /* @__PURE__ */ dn(e) || /* @__PURE__ */ pn(e)), f = () => e.map((e) => {
		if (/* @__PURE__ */ P(e)) return e.value;
		if (/* @__PURE__ */ dn(e)) return l(e);
		if (T(e)) return c ? c(e, 2) : e();
	})) : f = T(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (m) {
			lt();
			try {
				m();
			} finally {
				ut();
			}
		}
		let t = zn;
		zn = u;
		try {
			return c ? c(e, 3, [h]) : e(h);
		} finally {
			zn = t;
		}
	} : p, t && i) {
		let e = f, t = i === !0 ? Infinity : i;
		f = () => Un(e(), t);
	}
	let y = Ue(), b = () => {
		u.stop(), y && y.active && v(y.effects, u);
	};
	if (a && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				b();
			}
		};
	}
	let S = _ ? Array(e.length).fill(Ln) : Ln, C = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || g || (_ ? n.some((e, t) => fe(e, S[t])) : fe(n, S))) {
					let e = zn;
					lt();
					try {
						m && m(), zn = u;
						let e = [
							n,
							S === Ln ? void 0 : _ && S[0] === Ln ? [] : S,
							h
						];
						S = n, c ? c(t, 3, e) : t(...e);
					} finally {
						zn = e, ut();
					}
				}
			} else u.run();
		}
	};
	return s && s(C), u = new Ke(f), u.scheduler = o ? () => o(C, !1) : C, h = (e) => Vn(e, !1, u), m = u.onStop = () => {
		let e = Rn.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			Rn.delete(u);
		}
	}, t ? r ? C(!0) : S = u.run() : o ? o(C.bind(null, !0), !0) : u.run(), b.pause = u.pause.bind(u), b.resume = u.resume.bind(u), b.stop = b, b;
}
function Un(e, t = Infinity, n) {
	if (t <= 0 || !O(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ P(e)) Un(e.value, t, n);
	else if (x(e)) for (let r = 0; r < e.length; r++) Un(e[r], t, n);
	else if (C(e) || S(e)) e.forEach((e) => {
		Un(e, t, n);
	});
	else if (ae(e)) {
		for (let r in e) Un(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Un(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var Wn = [];
function Gn(e) {
	Wn.push(e);
}
function Kn() {
	Wn.pop();
}
function qn(e, t) {}
var Jn = {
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
}, Yn = {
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
function Xn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		Qn(e, t, n);
	}
}
function Zn(e, t, n, r) {
	if (T(e)) {
		let i = Xn(e, t, n, r);
		return i && te(i) && i.catch((e) => {
			Qn(e, t, n);
		}), i;
	}
	if (x(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Zn(e[a], t, n, r));
		return i;
	}
}
function Qn(e, t, n, r = !0) {
	let i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: o } = t && t.appContext.config || d;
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
			lt(), Xn(a, null, 10, [
				e,
				i,
				o
			]), ut();
			return;
		}
	}
	$n(e, n, i, r, o);
}
function $n(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var er = [], tr = -1, nr = [], rr = null, ir = 0, ar = /* @__PURE__ */ Promise.resolve(), or = null;
function sr(e) {
	let t = or || ar;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function cr(e) {
	let t = tr + 1, n = er.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = er[r], a = gr(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function lr(e) {
	if (!(e.flags & 1)) {
		let t = gr(e), n = er[er.length - 1];
		!n || !(e.flags & 2) && t >= gr(n) ? er.push(e) : er.splice(cr(t), 0, e), e.flags |= 1, ur();
	}
}
function ur() {
	or ||= ar.then(_r);
}
function dr(e) {
	if (!x(e)) rr && e.id === -1 ? rr.splice(ir + 1, 0, e) : e.flags & 1 || (nr.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) nr.push(e[t]);
	ur();
}
function fr(e, t, n, r = tr + 1) {
	for (; r < er.length; r++) {
		let n = er[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			er.splice(r, 1), r = e ? r - 1 : tr, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function pr(e, t, n = 0) {
	if (nr.length) {
		let e = nr, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < nr.length; i++) {
				let a = nr[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? nr[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => gr(e) - gr(t));
		if (nr.length = r, rr) {
			for (let e = 0; e < i.length; e++) rr.push(i[e]);
			return;
		}
		for (rr = i, ir = 0; ir < rr.length; ir++) {
			let e = rr[ir];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		rr = null, ir = 0;
	}
}
var mr = !1;
function hr(e, t) {
	if (mr) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(nr);
	e(), mr = !0;
	try {
		fr(void 0, t), pr(void 0, n, t);
	} finally {
		mr = !1;
	}
}
var gr = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function _r(e) {
	try {
		for (tr = 0; tr < er.length; tr++) {
			let e = er[tr];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Xn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; tr < er.length; tr++) {
			let e = er[tr];
			e && (e.flags &= -2);
		}
		tr = -1, er.length = 0, pr(e), or = null, (er.length || nr.length) && _r(e);
	}
}
var vr, yr = [];
function br(e, t) {
	vr = e, vr ? (vr.enabled = !0, yr.forEach(({ event: e, args: t }) => vr.emit(e, ...t)), yr = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		br(e, t);
	}), setTimeout(() => {
		vr || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, yr = []);
	}, 3e3)) : yr = [];
}
var xr = null, Sr = null;
function Cr(e) {
	let t = xr;
	return xr = e, Sr = e && e.type.__scopeId || null, t;
}
function wr(e) {
	Sr = e;
}
function Tr() {
	Sr = null;
}
var Er = (e) => Dr;
function Dr(e, t = xr, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Ds(-1);
		let i = Cr(t), a = Cs.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Cs.length; e > a; e--) Ts();
			Cr(i), r._d && Ds(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Or(e, t) {
	if (xr === null) return e;
	let n = mc(xr), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = d] = t[e];
		i && (T(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Un(a), r.push({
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
function kr(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (lt(), Zn(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), ut());
	}
}
function Ar(e, t) {
	if (Xs) {
		let n = Xs.provides, r = Xs.parent && Xs.parent.provides;
		r === n && (n = Xs.provides = Object.create(r)), n[e] = t;
	}
}
function jr(e, t, n = !1) {
	let r = Zs();
	if (r || _o) {
		let i = _o ? _o._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && T(t) ? t.call(r && r.proxy) : t;
	}
}
function Mr() {
	return !!(Zs() || _o);
}
var Nr = /* @__PURE__ */ Symbol.for("v-scx"), Pr = () => jr(Nr);
function Fr(e, t) {
	return zr(e, null, t);
}
function Ir(e, t) {
	return zr(e, null, { flush: "post" });
}
function Lr(e, t) {
	return zr(e, null, { flush: "sync" });
}
function Rr(e, t, n) {
	return zr(e, t, n);
}
function zr(e, t, n = d) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = _({}, n), c = t && r || !t && a !== "post", l;
	if (rc) {
		if (a === "sync") {
			let e = Pr();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = p, e.resume = p, e.pause = p, e;
		}
	}
	let u = Xs;
	s.call = (e, t, n) => Zn(e, u, t, n);
	let f = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, Xo(e, u && u.suspense);
	} : a !== "sync" && (f = !0, s.scheduler = (e, t) => {
		t ? e() : lr(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), f && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let m = Hn(e, t, s);
	return rc && (l ? l.push(m) : c && m()), m;
}
function Br(e, t, n) {
	let r = this.proxy, i = E(e) ? e.includes(".") ? Vr(r, e) : () => r[e] : e.bind(r, r), a;
	T(t) ? a = t : (a = t.handler, n = t);
	let o = ec(this), s = zr(i, a.bind(r), n);
	return o(), s;
}
function Vr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Hr = /* @__PURE__ */ new WeakMap(), Ur = /* @__PURE__ */ Symbol("_vte"), Wr = (e) => e.__isTeleport, Gr = (e) => e && (e.disabled || e.disabled === ""), Kr = (e) => e && (e.defer || e.defer === ""), qr = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Jr = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Yr = (e, t) => {
	let n = e && e.to;
	return E(n) ? t ? t(n) : null : n;
}, Xr = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = Gr(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = Gr(e.props), r = e.target = Yr(e.props, m), a = ti(r, e, h, p);
			r && (o !== "svg" && qr(r) ? o = "svg" : o !== "mathml" && Jr(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ei(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (Hr.get(e) === t) {
					if (Hr.delete(e), Gr(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), ei(e, !0);
					}
					x(e);
				}
			};
			Hr.set(e, t), Xo(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), Kr(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), ei(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = Hr.get(e);
			if (u) {
				u.flags |= 8, Hr.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = Gr(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || qr(p) ? o = "svg" : (o === "mathml" || Jr(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), rs(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : Zr(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = Yr(t.props, m);
				e && (t.target = e, Zr(t, e, null, l, 0));
			} else g && Zr(t, p, h, l, 1);
			ei(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = Gr(f), m = a || !p, h = Hr.get(e);
		if (h && (h.flags |= 8, Hr.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: Zr,
	hydrate: Qr
};
function Zr(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !Hr.has(e) && (!d || Gr(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function Qr(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
	let m = t.target = Yr(t.props, c), h = Gr(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || ti(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || ti(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ei(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var $r = Xr;
function ei(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function ti(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Ur] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var ni = /* @__PURE__ */ Symbol("_leaveCb"), ri = /* @__PURE__ */ Symbol("_enterCb");
function ii() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return ua(() => {
		e.isMounted = !0;
	}), pa(() => {
		e.isUnmounting = !0;
	}), e;
}
var ai = [Function, Array], oi = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: ai,
	onEnter: ai,
	onAfterEnter: ai,
	onEnterCancelled: ai,
	onBeforeLeave: ai,
	onLeave: ai,
	onAfterLeave: ai,
	onLeaveCancelled: ai,
	onBeforeAppear: ai,
	onAppear: ai,
	onAfterAppear: ai,
	onAppearCancelled: ai
}, si = {
	name: "BaseTransition",
	props: oi,
	setup(e, { slots: t }) {
		let n = Zs(), r = ii();
		return () => {
			let i = t.default && hi(t.default(), !0), a = i && i.length ? ci(i) : n.subTree ? Bs() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ N(e), { mode: s } = o;
			if (r.isLeaving) return fi(a);
			let c = pi(a);
			if (!c) return fi(a);
			let l = di(c, o, r, n, (e) => l = e);
			c.type !== L && mi(c, l);
			let u = n.subTree && pi(n.subTree);
			if (u && u.type !== L && !js(u, c) && gi(n.subTree)) {
				let e = di(u, o, r, n);
				if (mi(u, e), s === "out-in" && c.type !== L) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, fi(a);
				s === "in-out" && c.type !== L ? e.delayLeave = (e, t, n) => {
					let i = ui(r, u);
					i[String(u.key)] = u, e[ni] = () => {
						t(), e[ni] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function ci(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== L) {
			t = n;
			break;
		}
	}
	return t;
}
var li = si;
function ui(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function di(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), S = ui(n, e), C = (e, t) => {
		e && Zn(e, r, 9, t);
	}, w = (e, t) => {
		let n = t[1];
		C(e, t), x(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, ee = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = g || c;
				else return;
			}
			t[ni] && t[ni](!0);
			let i = S[b];
			if (i && js(e, i)) {
				let e = i.el[ni];
				if (!e) {
					let t = gi(i);
					e = t && t.el[ni];
				}
				e && e();
			}
			C(r, [t]);
		},
		enter(t) {
			if (S[b] === e) return;
			let r = l, i = u, o = d;
			if (!n.isMounted) {
				if (a) r = _ || l, i = v || u, o = y || d;
				else return;
			}
			let s = !1;
			t[ri] = (e) => {
				s || (s = !0, C(e ? o : i, [t]), ee.delayedLeave && ee.delayedLeave(), t[ri] = void 0);
			};
			let c = t[ri].bind(null, !1);
			r ? w(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[ri] && t[ri](!0), n.isUnmounting) return r();
			C(f, [t]);
			let a = !1;
			t[ni] = (n) => {
				a || (a = !0, r(), C(n ? h : m, [t]), t[ni] = void 0, S[i] === e && delete S[i]);
			};
			let o = t[ni].bind(null, !1);
			S[i] = e, p ? w(p, [t, o]) : o();
		},
		clone(e) {
			let a = di(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return ee;
}
function fi(e) {
	if (Qi(e)) return e = Ls(e), e.children = null, e;
}
function pi(e) {
	if (!Qi(e)) return Wr(e.type) && e.children ? ci(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && T(n.default)) return n.default();
	}
}
function mi(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		mi(Wr(n.type) && pi(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === I && x(e.children)) {
		let n = To(e.children, !1);
		n && mi(n, t);
	}
}
function hi(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === I ? (o.patchFlag & 128 && i++, r = r.concat(hi(o.children, t, s))) : (t || o.type !== L) && r.push(s == null ? o : Ls(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function gi(e) {
	if (e.component) return gi(e.component.subTree);
	if (e.type === I) {
		let t = x(e.children) && To(e.children, !1);
		return t ? gi(t) : void 0;
	}
	if (e.type !== L) return e;
}
// @__NO_SIDE_EFFECTS__
function _i(e, t) {
	return T(e) ? /* @__PURE__ */ _({ name: e.name }, t, { setup: e }) : e;
}
function vi() {
	let e = Zs();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function yi(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function bi(e) {
	let t = Zs(), n = /* @__PURE__ */ vn(null);
	if (t) {
		let r = t.refs === d ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function xi(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var Si = /* @__PURE__ */ new WeakMap();
function Ci(e, t, n, r, i = !1) {
	if (x(e)) {
		e.forEach((e, a) => Ci(e, t && (x(t) ? t[a] : t), n, r, i));
		return;
	}
	if (Yi(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && Ci(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? mc(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === d ? s.refs = {} : s.refs, f = s.setupState, p = /* @__PURE__ */ N(f), h = f === d ? m : (e) => !xi(u, e) && b(p, e), g = (e, t) => !(t && xi(u, t));
	if (l != null && l !== c) {
		if (wi(t), E(l)) u[l] = null, h(l) && (f[l] = null);
		else if (/* @__PURE__ */ P(l)) {
			let e = t;
			g(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (T(c)) Xn(c, s, 12, [o, u]);
	else {
		let t = E(c), r = /* @__PURE__ */ P(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? h(c) ? f[c] : u[c] : g(c) || !e.k ? c.value : u[e.k];
					if (i) x(n) && v(n, a);
					else if (x(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], h(c) && (f[c] = u[c]);
					else {
						let t = [a];
						g(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, h(c) && (f[c] = o)) : r && (g(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), Si.delete(e);
				};
				t.id = -1, Si.set(e, t), Xo(t, n);
			} else wi(e), s();
		}
	}
}
function wi(e) {
	let t = Si.get(e);
	t && (t.flags |= 8, Si.delete(e));
}
var Ti = !1, Ei = () => {
	Ti ||= (console.error("Hydration completed but contains mismatches."), !0);
}, Di = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", Oi = (e) => e.namespaceURI.includes("MathML"), ki = (e) => {
	if (e.nodeType === 1) {
		if (Di(e)) return "svg";
		if (Oi(e)) return "mathml";
	}
}, Ai = (e) => e.nodeType === 8;
function ji(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: c, createComment: l } } = e, u = (e, t) => {
		t.hasChildNodes() ? (d(t.firstChild, e, null, null, null), pr(), t._vnode = e) : (n(null, e, t), pr(), t._vnode = e);
	}, d = (n, r, s, l, u, h = !1) => {
		h ||= !!r.dynamicChildren;
		let b = Ai(n) && n.data === "[", x = () => g(n, r, s, l, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: ee } = r, T = n.nodeType;
		r.el = n, ee === -2 && (h = !1, r.dynamicChildren = null);
		let E = null;
		switch (S) {
			case xs:
				T === 3 ? (n.data !== r.children && (Ei(), n.data = r.children), E = a(n)) : r.children === "" ? (c(r.el = i(""), o(n), n), E = n) : E = x();
				break;
			case L:
				y(n) ? (E = a(n), v(r.el = n.content.firstChild, n, s)) : E = T !== 8 || b ? x() : a(n);
				break;
			case Ss:
				if (b && (n = a(n), T = n.nodeType), T === 1 || T === 3) {
					E = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += E.nodeType === 1 ? E.outerHTML : E.data), t === r.staticCount - 1 && (r.anchor = E), E = a(E);
					return b ? a(E) : E;
				}
				x();
				break;
			case I:
				E = b ? m(n, r, s, l, u, h) : x();
				break;
			default: if (w & 1) E = (T !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !y(n) ? x() : f(n, r, s, l, u, h);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (E = b ? _(n) : Ai(n) && n.data === "teleport start" ? _(n, n.data, "teleport end") : a(n), t(r, e, null, s, l, ki(e), h), (Yi(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = V(Ss), t.anchor = E ? E.previousSibling : e.lastChild) : t = n.nodeType === 3 ? Rs("") : V(n.nodeType === 8 ? L : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? E = T === 8 ? r.type.hydrate(n, r, s, l, u, h, e, p) : x() : w & 128 && (E = r.type.hydrate(n, r, s, l, ki(o(n)), u, h, e, d));
		}
		return C != null && Ci(C, null, l, r), E;
	}, f = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: c, dynamicProps: l, props: u, patchFlag: d, shapeFlag: f, dirs: m, transition: g } = t, _ = c === "input" || c === "option", b = !!l;
		if (_ || b || d !== -1) {
			m && kr(t, null, n, "created");
			let c = !1;
			if (y(e)) {
				c = ns(null, g) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (c) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), g.beforeEnter(r);
				}
				v(r, e, n), t.el = e = r;
			}
			if (f & 16 && !(u && (u.innerHTML || u.textContent))) {
				let r = p(e.firstChild, t, e, n, i, a, o);
				for (r && !Ii(e, 1) && Ei(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (f & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (Ii(e, 0) || Ei(), e.textContent = t.children);
			}
			if (u) {
				if (_ || b || !o || d & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in u) if (_ && (a.endsWith("value") || a === "indeterminate") || h(a) && !oe(a) || a[0] === "." || t && !oe(a) || l && l.includes(a)) {
						if (Ni(e, a, u[a])) continue;
						r(e, a, null, u[a], i, n);
					}
				} else if (u.onClick) r(e, "onClick", null, u.onClick, void 0, n);
				else if (d & 4 && /* @__PURE__ */ dn(u.style)) for (let e in u.style) u.style[e];
			}
			let x;
			(x = u && u.onVnodeBeforeMount) && Gs(x, n, t), m && kr(t, null, n, "beforeMount"), ((x = u && u.onVnodeMounted) || m || c) && vs(() => {
				x && Gs(x, n, t), c && g.enter(e), m && kr(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, p = (e, t, r, o, s, l, u) => {
		u ||= !!t.dynamicChildren;
		let f = t.children, p = f.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? f[t] : f[t] = Vs(f[t]), g = h.type === xs;
			e ? (g && !u && t + 1 < p && Vs(f[t + 1]).type === xs && (c(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = d(e, h, o, s, l, u)) : g && !h.children ? c(h.el = i(""), r) : (m || (m = !0, Ii(r, 1) || Ei()), n(null, h, r, null, o, s, ki(r), l));
		}
		return e;
	}, m = (e, t, n, r, i, s) => {
		let { slotScopeIds: u } = t;
		u && (i = i ? i.concat(u) : u);
		let d = o(e), f = p(a(e), t, d, n, r, i, s);
		return f && Ai(f) && f.data === "]" ? a(t.anchor = f) : (Ei(), c(t.anchor = l("]"), d, f), f);
	}, g = (e, t, r, i, c, l) => {
		if (Ri(e, t) || Ei(), t.el = null, l) {
			let t = _(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, ki(d), c), r && (r.vnode.el = t.el, jo(r, t.el)), u;
	}, _ = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && Ai(e) && (e.data === t && r++, e.data === n)) {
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
var Mi = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function Ni(e, t, n) {
	return Mi.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var Pi = "data-allow-mismatch", Fi = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function Ii(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(Pi);) e = e.parentElement;
	return Li(e && e.getAttribute(Pi), t);
}
function Li(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(Fi[t]);
	}
}
function Ri(e, t) {
	return Ii(e.parentElement, 1) || zi(e) || Bi(t);
}
function zi(e) {
	return e.nodeType === 1 && Li(e.getAttribute(Pi), 1);
}
function Bi({ props: e }) {
	let t = e && e[Pi];
	return typeof t == "string" && Li(t, 1);
}
var Vi = ve().requestIdleCallback || ((e) => setTimeout(e, 1)), Hi = ve().cancelIdleCallback || ((e) => clearTimeout(e)), Ui = (e = 1e4) => (t) => {
	let n = Vi(t, { timeout: e });
	return () => Hi(n);
};
function Wi(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var Gi = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (Wi(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, Ki = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, qi = (e = []) => (t, n) => {
	E(e) && (e = [e]);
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
function Ji(e, t) {
	if (Ai(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Ai(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var Yi = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function Xi(e) {
	T(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ _i({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => Ji(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = Xs;
			if (yi(e), u) return () => Zi(u, e);
			let t = (t) => {
				l = null, Qn(t, e, 13, !r);
			};
			if (s && e.suspense || rc) return p().then((t) => () => Zi(t, e)).catch((e) => (t(e), () => r ? V(r, { error: e }) : null));
			let a = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(), d = /* @__PURE__ */ F(!!i), f, m;
			return ma(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && Qi(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Zi(u, e);
				if (c.value && r) return V(r, { error: c.value });
				if (n && !d.value) return Zi(n, e);
			};
		}
	});
}
function Zi(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = V(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var Qi = (e) => e.type.__isKeepAlive, $i = {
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
		let n = Zs(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), Xo(() => {
				a.isDeactivated = !1, a.a && pe(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && Gs(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = e.component;
			os(t.m), os(t.a), l(e, f, null, 1, s), Xo(() => {
				t.da && pe(t.da);
				let n = e.props && e.props.onVnodeUnmounted;
				n && Gs(n, t.parent, e), t.isDeactivated = !0;
			}, s);
		};
		function p(e) {
			aa(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = hc(Yi(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !js(t, o)) ? p(t) : o && (aa(o), t && aa(t)), i.delete(e), a.delete(e);
		}
		Rr(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => ea(e, t)), t && m((e) => !ea(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			g != null && (cs(n.subTree.type) ? Xo(() => {
				let e = oa(n.subTree);
				e.component && i.set(g, e);
			}, n.subTree.suspense) : i.set(g, oa(n.subTree)));
		};
		return ua(_), fa(_), pa(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = oa(t);
				if (e.type === i.type && e.key === i.key) {
					aa(i);
					let e = i.component.da;
					e && Xo(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!As(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = oa(r);
			if (s.type === L) return o = null, s;
			let c = s.type, l = hc(Yi(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !ea(u, l)) || d && l && ea(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = Ls(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && mi(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, cs(r.type) ? r : s;
		};
	}
};
function ea(e, t) {
	return x(e) ? e.some((e) => ea(e, t)) : E(e) ? e.split(",").includes(t) : ee(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function ta(e, t) {
	ra(e, "a", t);
}
function na(e, t) {
	ra(e, "da", t);
}
function ra(e, t, n = Xs) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (sa(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Qi(e.parent.vnode) && ia(r, t, n, e), e = e.parent;
	}
}
function ia(e, t, n, r) {
	let i = sa(t, e, r, !0);
	ma(() => {
		v(r[t], i);
	}, n);
}
function aa(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function oa(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function sa(e, t, n = Xs, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			lt();
			let i = ec(n), a = Zn(t, n, e, r);
			return i(), ut(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var ca = (e) => (t, n = Xs) => {
	rc && e !== "sp" || sa(e, (...e) => t(...e), n);
}, la = ca("bm"), ua = ca("m"), da = ca("bu"), fa = ca("u"), pa = ca("bum"), ma = ca("um"), ha = ca("sp"), ga = ca("rtg"), _a = ca("rtc");
function va(e, t = Xs) {
	sa("ec", e, t);
}
var ya = "components", ba = "directives";
function xa(e, t) {
	return Ta(ya, e, !0, t) || e;
}
var Sa = /* @__PURE__ */ Symbol.for("v-ndc");
function Ca(e) {
	return E(e) ? Ta(ya, e, !1) || e : e || Sa;
}
function wa(e) {
	return Ta(ba, e);
}
function Ta(e, t, n = !0, r = !1) {
	let i = xr || Xs;
	if (i) {
		let n = i.type;
		if (e === ya) {
			let e = hc(n, !1);
			if (e && (e === t || e === A(t) || e === ue(A(t)))) return n;
		}
		let a = Ea(i[e] || n[e], t) || Ea(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Ea(e, t) {
	return e && (e[t] || e[A(t)] || e[ue(A(t))]);
}
function Da(e, t, n, r) {
	let i, a = n && n[r], o = x(e);
	if (o || E(e)) {
		let n = o && /* @__PURE__ */ dn(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ pn(e), s = /* @__PURE__ */ fn(e), e = wt(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? _n(gn(e[n])) : gn(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (O(e)) {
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
function Oa(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (x(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function ka(e, t, n, r, i, a) {
	if (n ??= {}, xr.ce || xr.parent && Yi(xr.parent) && xr.parent.ce) {
		let e = a != null && n.key == null ? _({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), R(), ks(I, null, [V("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Cs.length;
	R();
	let c;
	try {
		let i = o && Aa(o(n)), s = n.key || a || i && i.key;
		c = ks(I, { key: (s && !D(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Cs.length; e > s; e--) Ts();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Aa(e) {
	return e.some((e) => !As(e) || !(e.type === L || e.type === I && !Aa(e.children))) ? e : null;
}
function ja(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : de(r)] = e[r];
	return n;
}
var Ma = (e) => e ? nc(e) ? mc(e) : Ma(e.parent) : null, Na = /* @__PURE__ */ _(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Ma(e.parent),
	$root: (e) => Ma(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => ro(e),
	$forceUpdate: (e) => e.f ||= () => {
		lr(e.update);
	},
	$nextTick: (e) => e.n ||= sr.bind(e.proxy),
	$watch: (e) => Br.bind(e)
}), Pa = (e, t) => e !== d && !e.__isScriptSetup && b(e, t), Fa = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: r, data: i, props: a, accessCache: o, type: s, appContext: c } = e;
		if (t[0] !== "$") {
			let e = o[t];
			if (e !== void 0) switch (e) {
				case 1: return r[t];
				case 2: return i[t];
				case 4: return n[t];
				case 3: return a[t];
			}
			else if (Pa(r, t)) return o[t] = 1, r[t];
			else if (i !== d && b(i, t)) return o[t] = 2, i[t];
			else if (b(a, t)) return o[t] = 3, a[t];
			else if (n !== d && b(n, t)) return o[t] = 4, n[t];
			else Qa && (o[t] = 0);
		}
		let l = Na[t], u, f;
		if (l) return t === "$attrs" && bt(e.attrs, "get", ""), l(e);
		if ((u = s.__cssModules) && (u = u[t])) return u;
		if (n !== d && b(n, t)) return o[t] = 4, n[t];
		if (f = c.config.globalProperties, b(f, t)) return f[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Pa(i, t) ? (i[t] = n, !0) : r !== d && b(r, t) ? (r[t] = n, !0) : b(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || e !== d && s[0] !== "$" && b(e, s) || Pa(t, s) || b(a, s) || b(r, s) || b(Na, s) || b(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? b(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, Ia = /* @__PURE__ */ _({}, Fa, {
	get(e, t) {
		if (t !== Symbol.unscopables) return Fa.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !ye(t);
	}
});
function La() {
	return null;
}
function Ra() {
	return null;
}
function za(e) {}
function Ba(e) {}
function Va() {
	return null;
}
function Ha() {}
function Ua(e, t) {
	return null;
}
function Wa() {
	return Ka("useSlots").slots;
}
function Ga() {
	return Ka("useAttrs").attrs;
}
function Ka(e) {
	let t = Zs();
	return t.setupContext ||= pc(t);
}
function qa(e) {
	return x(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Ja(e, t) {
	let n = qa(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? x(r) || T(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function Ya(e, t) {
	return !e || !t ? e || t : x(e) && x(t) ? e.concat(t) : _({}, qa(e), qa(t));
}
function Xa(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function Za(e) {
	let t = Zs(), n = rc, r = e();
	tc(), n && $s(!1);
	let i = () => {
		ec(t), n && $s(!0);
	}, a = () => {
		Zs() !== t && t.scope.off(), tc(), n && $s(!1);
	};
	return te(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var Qa = !0;
function $a(e) {
	let t = ro(e), n = e.proxy, r = e.ctx;
	Qa = !1, t.beforeCreate && to(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: m, updated: h, activated: g, deactivated: _, beforeDestroy: v, beforeUnmount: y, destroyed: b, unmounted: S, render: C, renderTracked: w, renderTriggered: ee, errorCaptured: E, serverPrefetch: D, expose: te, inheritAttrs: ne, components: re, directives: ie, filters: ae } = t;
	if (l && eo(l, r, null), o) for (let e in o) {
		let t = o[e];
		T(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		O(t) && (e.data = /* @__PURE__ */ on(t));
	}
	if (Qa = !0, a) for (let e in a) {
		let t = a[e], i = H({
			get: T(t) ? t.bind(n, n) : T(t.get) ? t.get.bind(n, n) : p,
			set: !T(t) && T(t.set) ? t.set.bind(n) : p
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) no(s[e], r, n, e);
	if (c) {
		let e = T(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Ar(t, e[t]);
		});
	}
	u && to(u, e, "c");
	function k(e, t) {
		x(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (k(la, d), k(ua, f), k(da, m), k(fa, h), k(ta, g), k(na, _), k(va, E), k(_a, w), k(ga, ee), k(pa, y), k(ma, S), k(ha, D), x(te)) {
		if (te.length) {
			let t = e.exposed ||= {};
			te.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	C && e.render === p && (e.render = C), ne != null && (e.inheritAttrs = ne), re && (e.components = re), ie && (e.directives = ie), D && yi(e);
}
function eo(e, t, n = p) {
	x(e) && (e = co(e));
	for (let n in e) {
		let r = e[n], i;
		i = O(r) ? "default" in r ? jr(r.from || n, r.default, !0) : jr(r.from || n) : jr(r), /* @__PURE__ */ P(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function to(e, t, n) {
	Zn(x(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function no(e, t, n, r) {
	let i = r.includes(".") ? Vr(n, r) : () => n[r];
	if (E(e)) {
		let n = t[e];
		T(n) && Rr(i, n);
	} else if (T(e)) Rr(i, e.bind(n));
	else if (O(e)) {
		if (x(e)) e.forEach((e) => no(e, t, n, r));
		else {
			let r = T(e.handler) ? e.handler.bind(n) : t[e.handler];
			T(r) && Rr(i, r, e);
		}
	}
}
function ro(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => io(c, e, o, !0)), io(c, t, o)), O(t) && a.set(t, c), c;
}
function io(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && io(e, a, n, !0), i && i.forEach((t) => io(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = ao[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var ao = {
	data: oo,
	props: fo,
	emits: fo,
	methods: uo,
	computed: uo,
	beforeCreate: lo,
	created: lo,
	beforeMount: lo,
	mounted: lo,
	beforeUpdate: lo,
	updated: lo,
	beforeDestroy: lo,
	beforeUnmount: lo,
	destroyed: lo,
	unmounted: lo,
	activated: lo,
	deactivated: lo,
	errorCaptured: lo,
	serverPrefetch: lo,
	components: uo,
	directives: uo,
	watch: po,
	provide: oo,
	inject: so
};
function oo(e, t) {
	return t ? e ? function() {
		return _(T(e) ? e.call(this, this) : e, T(t) ? t.call(this, this) : t);
	} : t : e;
}
function so(e, t) {
	return uo(co(e), co(t));
}
function co(e) {
	if (x(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function lo(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function uo(e, t) {
	return e ? _(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function fo(e, t) {
	return e ? x(e) && x(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : _(/* @__PURE__ */ Object.create(null), qa(e), qa(t ?? {})) : t;
}
function po(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = _(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = lo(e[r], t[r]);
	return n;
}
function mo() {
	return {
		app: null,
		config: {
			isNativeTag: m,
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
var ho = 0;
function go(e, t) {
	return function(n, r = null) {
		T(n) || (n = _({}, n)), r != null && !O(r) && (r = null);
		let i = mo(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: ho++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: xc,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && T(e.install) ? (a.add(e), e.install(c, ...t)) : T(e) && (a.add(e), e(c, ...t))), c;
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
					let u = c._ceVNode || V(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, mc(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Zn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = _o;
				_o = c;
				try {
					return e();
				} finally {
					_o = t;
				}
			}
		};
		return c;
	};
}
var _o = null;
function vo(e, t, n = d) {
	let r = Zs(), i = A(t), a = j(t), o = yo(e, i), s = Dn((o, s) => {
		let c, l = d, u;
		return Lr(() => {
			let t = e[i];
			fe(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!fe(o, c) && !(l !== d && fe(e, l))) return;
				let f = r.vnode.props, p = !!(f && (t in f || i in f || a in f) && (`onUpdate:${t}` in f || `onUpdate:${i}` in f || `onUpdate:${a}` in f));
				p || (c = e, s()), r.emit(`update:${t}`, o), fe(e, l) && (fe(e, o) && !fe(o, u) || p && l !== d && !fe(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || d : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var yo = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${A(t)}Modifiers`] || e[`${j(t)}Modifiers`];
function bo(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || d, i = n, a = t.startsWith("update:"), o = a && yo(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => E(e) ? e.trim() : e)), o.number && (i = i.map(he)));
	let s, c = r[s = de(t)] || r[s = de(A(t))];
	!c && a && (c = r[s = de(j(t))]), c && Zn(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Zn(l, e, 6, i);
	}
}
var xo = /* @__PURE__ */ new WeakMap();
function So(e, t, n = !1) {
	let r = n ? xo : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!T(e)) {
		let r = (e) => {
			let n = So(e, t, !0);
			n && (s = !0, _(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (O(e) && r.set(e, null), null) : (x(a) ? a.forEach((e) => o[e] = null) : _(o, a), O(e) && r.set(e, o), o);
}
function Co(e, t) {
	return !e || !h(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), b(e, t[0].toLowerCase() + t.slice(1)) || b(e, j(t)) || b(e, t));
}
function wo(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, _ = Cr(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = Vs(l.call(t, e, u, d, p, f, m)), y = s;
		} else {
			let e = t;
			v = Vs(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), y = t.props ? s : Eo(s);
		}
	} catch (t) {
		Cs.length = 0, Qn(t, e, 1), v = V(L);
	}
	let b = v;
	if (y && h !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(g) && (y = Do(y, a)), b = Ls(b, y, !1, !0));
	}
	return n.dirs && (b = Ls(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && mi(Wr(b.type) && pi(b) || b, n.transition), v = b, Cr(_), v;
}
function To(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (As(r)) {
			if (r.type !== L || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var Eo = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || h(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Do = (e, t) => {
	let n = {};
	for (let r in e) g(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function Oo(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? ko(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (Ao(o, r, n) && !Co(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || ko(r, o, l) : !!o;
	return !1;
}
function ko(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!b(e, a) || Ao(t, e, a) && !Co(n, a)) return !0;
	}
	return !1;
}
function Ao(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && O(r) && O(i) ? !Ne(r, i) : r !== i;
}
function jo({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var Mo = {}, No = () => Object.create(Mo), Po = (e) => Object.getPrototypeOf(e) === Mo;
function Fo(e, t, n, r = !1) {
	let i = {}, a = No();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Lo(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ sn(i) : e.type.props ? i : a, e.attrs = a;
}
function Io(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ N(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (Co(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (b(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = A(o);
						i[t] = Ro(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		Lo(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (b(t, a) || (r = j(a)) !== a && b(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ro(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && b(t, e) || (delete a[e], l = !0);
	}
	l && xt(e.attrs, "set", "");
}
function Lo(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (oe(c)) continue;
		let l = t[c], u;
		i && b(i, u = A(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : Co(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ N(n), r = s || d;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = Ro(i, t, s, r[s], e, !b(r, s));
		}
	}
	return o;
}
function Ro(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = b(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && T(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = ec(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === j(n)) && (r = !0));
	}
	return r;
}
var zo = /* @__PURE__ */ new WeakMap();
function Bo(e, t, n = !1) {
	let r = n ? zo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!T(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = Bo(e, t, !0);
			_(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return O(e) && r.set(e, f), f;
	if (x(a)) for (let e = 0; e < a.length; e++) {
		let t = A(a[e]);
		Vo(t) && (o[t] = d);
	}
	else if (a) for (let e in a) {
		let t = A(e);
		if (Vo(t)) {
			let n = a[e], r = o[t] = x(n) || T(n) ? { type: n } : _({}, n), i = r.type, c = !1, l = !0;
			if (x(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = T(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = T(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || b(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return O(e) && r.set(e, l), l;
}
function Vo(e) {
	return e[0] !== "$" && !oe(e);
}
var Ho = (e) => e === "_" || e === "_ctx" || e === "$stable", Uo = (e) => x(e) ? e.map(Vs) : [Vs(e)], Wo = (e, t, n) => {
	if (t._n) return t;
	let r = Dr((...e) => Uo(t(...e)), n);
	return r._c = !1, r;
}, Go = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Ho(n)) continue;
		let i = e[n];
		if (T(i)) t[n] = Wo(n, i, r);
		else if (i != null) {
			let e = Uo(i);
			t[n] = () => e;
		}
	}
}, Ko = (e, t) => {
	let n = Uo(t);
	e.slots.default = () => n;
}, qo = (e, t, n) => {
	for (let r in t) (n || !Ho(r)) && (e[r] = t[r]);
}, Jo = (e, t, n) => {
	let r = e.slots = No();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (qo(r, t, n), n && me(r, "_", e, !0)) : Go(t, r);
	} else t && Ko(e, t);
}, Yo = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = d;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : qo(i, t, n) : (a = !t.$stable, Go(t, i)), o = t;
	} else t && (Ko(e, t), o = { default: 1 });
	if (a) for (let e in i) !Ho(e) && o[e] == null && delete i[e];
}, Xo = vs;
function Zo(e) {
	return $o(e);
}
function Qo(e) {
	return $o(e, ji);
}
function $o(e, t) {
	let n = ve();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: m, nextSibling: h, setScopeId: g = p, insertStaticContent: _ } = e, v = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !js(e, t) && (r = ge(e), ue(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === f && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case xs:
				y(e, t, n, r);
				break;
			case L:
				b(e, t, n, r);
				break;
			case Ss:
				e ?? x(t, n, r, o);
				break;
			case I:
				ne(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? re(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, ye);
		}
		u != null && i ? Ci(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && Ci(e.ref, null, a, e, !0);
	}, y = (e, t, n, i) => {
		if (e == null) r(t.el = s(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && l(n, t.children);
		}
	}, b = (e, t, n, i) => {
		e == null ? r(t.el = c(t.children || ""), n, i) : t.el = e.el;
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) ee(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), D(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, ee = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && E(e.children, f, null, i, s, es(e, c), l, d), _ && kr(e, null, i, "created"), T(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !oe(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Gs(p, i, e);
		}
		_ && kr(e, null, i, "beforeMount");
		let v = ns(s, g);
		v && g.beforeEnter(f), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && Xo(() => {
			try {
				p && Gs(p, i, e), v && g.enter(f), _ && kr(e, null, i, "mounted");
			} finally {}
		}, s);
	}, T = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || cs(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				T(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, E = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Hs(e[l]) : Vs(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, D = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: f, dirs: p } = t;
		l |= e.patchFlag & 16;
		let m = e.props || d, h = t.props || d, g;
		if (n && ts(n, !1), (g = h.onVnodeBeforeUpdate) && Gs(g, n, t, e), p && kr(t, e, n, "beforeUpdate"), n && ts(n, !0), f && (!e.dynamicChildren || e.dynamicChildren.length !== f.length) && (l = 0, s = !1, f = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && u(c, ""), f ? O(e.dynamicChildren, f, c, n, r, es(t, i), o) : s || ce(e, t, c, null, n, r, es(t, i), o, !1), l > 0) {
			if (l & 16) te(c, m, h, n, i);
			else if (l & 2 && m.class !== h.class && a(c, "class", null, h.class, i), l & 4 && a(c, "style", m.style, h.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = m[r], s = h[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && f == null && te(c, m, h, n, i);
		((g = h.onVnodeUpdated) || p) && Xo(() => {
			g && Gs(g, n, t, e), p && kr(t, e, n, "updated");
		}, r);
	}, O = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || ss(c), d = u && (c.type === I || !js(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, te = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== d) for (let o in t) !oe(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (oe(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, ne = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), E(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (O(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && rs(e, t, !0)) : ce(e, t, n, f, a, o, c, l, u);
	}, re = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ie(t, n, r, i, a, o, c) : ae(e, t, c);
	}, ie = (e, t, n, r, i, a, o) => {
		let s = e.component = Ys(e, r, i);
		if (Qi(e) && (s.ctx.renderer = ye), ic(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, k, o, a), !e.el) {
				let r = s.subTree = V(L);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else k(s, e, t, n, i, a, o);
	}, ae = (e, t, n) => {
		let r = t.component = e.component;
		if (Oo(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, se(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, k = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = as(e);
					if (n) {
						t && (t.el = c.el, se(e, t, o)), n.asyncDep.then(() => {
							Xo(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, d;
				ts(e, !1), t ? (t.el = c.el, se(e, t, o)) : t = c, n && pe(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Gs(d, s, t, c), ts(e, !0);
				let f = wo(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el), ge(p), e, i, a), t.el = f.el, u === null && jo(e, f.el), r && Xo(r, i), (d = t.props && t.props.onVnodeUpdated) && Xo(() => Gs(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Yi(t);
				if (ts(e, !1), l && pe(l), !m && (o = c && c.onVnodeBeforeMount) && Gs(o, d, t), ts(e, !0), s && xe) {
					let t = () => {
						e.subTree = wo(e), xe(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = wo(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Xo(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Xo(() => Gs(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Yi(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Xo(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ke(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => lr(u), ts(e, !0), l();
	}, se = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Io(e, t.props, r, n), Yo(e, t.children, n), lt(), fr(e), ut();
	}, ce = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				le(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				A(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && he(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? le(l, f, n, r, i, a, o, s, c) : he(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && E(f, n, r, i, a, o, s, c));
	}, A = (e, t, n, r, i, a, o, s, c) => {
		e ||= f, t ||= f;
		let l = e.length, u = t.length, d = Math.min(l, u), p = 0;
		for (; p < d; p++) {
			let r = t[p] = c ? Hs(t[p]) : Vs(t[p]);
			v(e[p], r, n, null, i, a, o, s, c);
		}
		l > u ? he(e, i, a, !0, !1, d) : E(t, n, r, i, a, o, s, c, d);
	}, le = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, p = u - 1;
		for (; l <= d && l <= p;) {
			let r = e[l], u = t[l] = c ? Hs(t[l]) : Vs(t[l]);
			if (js(r, u)) v(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= p;) {
			let r = e[d], l = t[p] = c ? Hs(t[p]) : Vs(t[p]);
			if (js(r, l)) v(r, l, n, null, i, a, o, s, c);
			else break;
			d--, p--;
		}
		if (l > d) {
			if (l <= p) {
				let e = p + 1, d = e < u ? t[e].el : r;
				for (; l <= p;) v(null, t[l] = c ? Hs(t[l]) : Vs(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > p) for (; l <= d;) ue(e[l], i, a, !0), l++;
		else {
			let m = l, h = l, g = /* @__PURE__ */ new Map();
			for (l = h; l <= p; l++) {
				let e = t[l] = c ? Hs(t[l]) : Vs(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (l = 0; l < b; l++) C[l] = 0;
			for (l = m; l <= d; l++) {
				let r = e[l];
				if (y >= b) {
					ue(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && js(r, t[_])) {
					u = _;
					break;
				}
				u === void 0 ? ue(r, i, a, !0) : (C[u - h] = l + 1, u >= S ? S = u : x = !0, v(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? is(C) : f;
			for (_ = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = h + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || ss(f) : r;
				C[l] === 0 ? v(null, d, n, p, i, a, o, s, c) : x && (_ < 0 || l !== w[_] ? j(d, n, p, 2) : _--);
			}
		}
	}, j = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) j(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, ye);
		else if (c === I) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) j(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === Ss) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[ni] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), Xo(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[ni];
					s._isLeaving && s[ni](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, ue = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (lt(), Ci(s, null, n, e, !0), ut()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !Yi(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Gs(_, t, e), u & 6) me(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && kr(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ye, r) : l && !l.hasOnce && (a !== I || d > 0 && d & 64) ? he(l, t, n, !1, !0) : (a === I && d & 384 || !i && u & 16) && he(c, t, n), r && de(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Xo(() => {
			_ && Gs(_, t, e), h && kr(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, de = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === I;
		if (o && !a) {
			fe(n, r);
			return;
		}
		if (t === Ss) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? gi(e) : e, c = () => {
			o ? m(n) && fe(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, fe = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), i(e), e = n;
		i(t);
	}, me = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		os(c), os(l), r && pe(r), i.stop(), a ? (a.flags |= 8, ue(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, ue(o, e, t, n)), s && Xo(s, t), Xo(() => {
			e.isUnmounted = !0;
		}, t);
	}, he = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ue(e[o], t, n, r, i);
	}, ge = (e) => {
		if (e.shapeFlag & 6) return ge(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Ur];
		return n ? h(n) : t;
	}, _e = (e, t, n) => {
		hr(() => {
			e == null ? t._vnode && ue(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Js());
	}, ye = {
		p: v,
		um: ue,
		m: j,
		r: de,
		mt: ie,
		mc: E,
		pc: ce,
		pbc: O,
		n: ge,
		o: e
	}, be, xe;
	return t && ([be, xe] = t(ye)), {
		render: _e,
		hydrate: be,
		createApp: go(_e, be)
	};
}
function es({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ts({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function ns(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function rs(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (x(r) && x(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Hs(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && rs(t, a)), a.type === xs && (a.patchFlag === -1 && (a = i[e] = Hs(a)), a.el = t.el), a.type === L && !a.el && (a.el = t.el);
	}
}
function is(e) {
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
function as(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : as(t);
}
function os(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function ss(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? ss(t.subTree) : null;
}
var cs = (e) => e.__isSuspense, ls = 0, us = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) fs(t, n, r, i, a, o, s, c, l);
		else {
			if (a && a.deps > 0 && !e.suspense.isInFallback && !a.isHydrating) {
				t.suspense = e.suspense, t.suspense.vnode = t, t.el = e.el;
				return;
			}
			ps(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: hs,
	normalize: gs
};
function ds(e, t) {
	let n = e.props && e.props[t];
	T(n) && n();
}
function fs(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = ms(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (ds(e, "onPending"), ds(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), ys(f, e.ssFallback)) : f.resolve(!1, !0);
}
function ps(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, js(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), ys(d, p))) : (d.pendingId = ls++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, d.effects.length = 0, d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), ys(d, p))) : m && js(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && js(m, f)) c(m, f, n, r, i, d, a, o, s), ys(d, f);
	else if (ds(t, "onPending"), d.pendingBranch = f, d.pendingId = f.shapeFlag & 512 ? f.component.suspenseId : ls++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e, pendingId: t } = d;
		e > 0 ? setTimeout(() => {
			d.pendingId === t && d.fallback(p);
		}, e) : e === 0 && d.fallback(p);
	}
}
function ms(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = bs(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? ge(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: ls++,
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
					s === x.pendingId && (f(o, u, a === b && !e ? m(i) : a, 0), dr(c), d && r.ssFallback && (r.ssFallback.el = null));
				}), i && !x.isFallbackMountPending && (h(i.el) === u && (a = m(i), e = !0), p(i, l, x, !0), !g && d && r.ssFallback && Xo(() => r.ssFallback.el = null, x)), g || f(o, u, a, 0);
			}
			x.isFallbackMountPending = !1, ys(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let y = x.parent, S = !1;
			for (; y;) {
				if (y.pendingBranch) {
					for (let e = 0; e < c.length; e++) y.effects.push(c[e]);
					S = !0;
					break;
				}
				y = y.parent;
			}
			!S && !g && dr(c), x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), ds(r, "onResolve");
		},
		fallback(e) {
			if (!x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			ds(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), ys(x, e);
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
				Qn(t, e, 0);
			}).then((o) => {
				if (e.isUnmounted || x.isUnmounted || x.pendingId !== e.suspenseId) return;
				if (tc(), !e.scope.active) {
					i && --x.deps === 0 && x.resolve();
					return;
				}
				e.asyncResolved = !0;
				let { vnode: s } = e;
				oc(e, o, !1), a && (s.el = a);
				let c = !a && e.subTree.el;
				t(e, s, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), c && (s.placeholder = null, g(c)), jo(e, s.el), i && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			x.isUnmounted = !0, x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && p(x.pendingBranch, n, e, t);
		}
	};
	return x;
}
function hs(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = ms(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function gs(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = _s(r ? n.default : n), e.ssFallback = r ? _s(n.fallback) : V(L);
}
function _s(e) {
	let t;
	if (T(e)) {
		let n = Es && e._c;
		n && (e._d = !1, R()), e = e(), n && (e._d = !0, t = ws, Ts());
	}
	return x(e) && (e = To(e)), e = Vs(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function vs(e, t) {
	t && t.pendingBranch ? x(e) ? t.effects.push(...e) : t.effects.push(e) : dr(e);
}
function ys(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, jo(r, i));
}
function bs(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var I = /* @__PURE__ */ Symbol.for("v-fgt"), xs = /* @__PURE__ */ Symbol.for("v-txt"), L = /* @__PURE__ */ Symbol.for("v-cmt"), Ss = /* @__PURE__ */ Symbol.for("v-stc"), Cs = [], ws = null;
function R(e = !1) {
	Cs.push(ws = e ? null : []);
}
function Ts() {
	Cs.pop(), ws = Cs[Cs.length - 1] || null;
}
var Es = 1;
function Ds(e, t = !1) {
	Es += e, e < 0 && ws && t && (ws.hasOnce = !0);
}
function Os(e) {
	return e.dynamicChildren = Es > 0 ? ws || f : null, Ts(), Es > 0 && ws && ws.push(e), e;
}
function z(e, t, n, r, i, a) {
	return Os(B(e, t, n, r, i, a, !0));
}
function ks(e, t, n, r, i) {
	return Os(V(e, t, n, r, i, !0));
}
function As(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function js(e, t) {
	return e.type === t.type && e.key === t.key;
}
function Ms(e) {}
var Ns = ({ key: e }) => e ?? null, Ps = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : E(e) || /* @__PURE__ */ P(e) || T(e) ? {
	i: xr,
	r: e,
	k: t,
	f: !!n
} : e);
function B(e, t = null, n = null, r = 0, i = null, a = e === I ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Ns(t),
		ref: t && Ps(t),
		scopeId: Sr,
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
		ctx: xr
	};
	return s ? (Us(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= E(n) ? 8 : 16), Es > 0 && !o && ws && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && ws.push(c), c;
}
var V = Fs;
function Fs(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Sa || (e = L), As(e)) {
		let r = Ls(e, t, !0);
		return n && Us(r, n), Es > 0 && !a && ws && (r.shapeFlag & 6 ? ws[ws.indexOf(e)] = r : ws.push(r)), r.patchFlag = -2, r;
	}
	if (gc(e) && (e = e.__vccOpts), t) {
		t = Is(t);
		let { class: e, style: n } = t;
		e && !E(e) && (t.class = Te(e)), O(n) && (/* @__PURE__ */ mn(n) && !x(n) && (n = _({}, n)), t.style = be(n));
	}
	let o = E(e) ? 1 : cs(e) ? 128 : Wr(e) ? 64 : O(e) ? 4 : T(e) ? 2 : 0;
	return B(e, t, n, r, i, o, a, !0);
}
function Is(e) {
	return e ? /* @__PURE__ */ mn(e) || Po(e) ? _({}, e) : e : null;
}
function Ls(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Ws(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Ns(l),
		ref: t && t.ref ? n && a ? x(a) ? a.concat(Ps(t)) : [a, Ps(t)] : Ps(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== I ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Ls(e.ssContent),
		ssFallback: e.ssFallback && Ls(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && mi(u, c.clone(u)), u;
}
function Rs(e = " ", t = 0) {
	return V(xs, null, e, t);
}
function zs(e, t) {
	let n = V(Ss, null, e);
	return n.staticCount = t, n;
}
function Bs(e = "", t = !1) {
	return t ? (R(), ks(L, null, e)) : V(L, null, e);
}
function Vs(e) {
	return e == null || typeof e == "boolean" ? V(L) : x(e) ? V(I, null, e.slice()) : As(e) ? Hs(e) : V(xs, null, String(e));
}
function Hs(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ls(e);
}
function Us(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (x(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Us(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Po(t) ? t._ctx = xr : r === 3 && xr && (xr.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (T(t)) {
		if (r & 65) {
			Us(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: xr
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Rs(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Ws(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = Te([t.class, r.class]));
		else if (e === "style") t.style = be([t.style, r.style]);
		else if (h(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(x(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !g(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Gs(e, t, n, r = null) {
	Zn(e, t, 7, [n, r]);
}
var Ks = mo(), qs = 0;
function Js() {
	return qs;
}
function Ys(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || Ks, a = {
		uid: qs++,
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
		scope: new Ve(!0),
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
		propsOptions: Bo(r, i),
		emitsOptions: So(r, i),
		emit: null,
		emitted: null,
		propsDefaults: d,
		inheritAttrs: r.inheritAttrs,
		ctx: d,
		data: d,
		props: d,
		attrs: d,
		slots: d,
		refs: d,
		setupState: d,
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = bo.bind(null, a), e.ce && e.ce(a), a;
}
var Xs = null, Zs = () => Xs || xr, Qs, $s;
{
	let e = ve(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	Qs = t("__VUE_INSTANCE_SETTERS__", (e) => Xs = e), $s = t("__VUE_SSR_SETTERS__", (e) => rc = e);
}
var ec = (e) => {
	let t = Xs;
	return Qs(e), e.scope.on(), () => {
		e.scope.off(), Qs(t);
	};
}, tc = () => {
	Xs && Xs.scope.off(), Qs(null);
};
function nc(e) {
	return e.vnode.shapeFlag & 4;
}
var rc = !1;
function ic(e, t = !1, n = !1) {
	t && $s(t);
	let { props: r, children: i } = e.vnode, a = nc(e);
	Fo(e, r, a, t), Jo(e, i, n || t);
	let o = a ? ac(e, t) : void 0;
	return t && $s(!1), o;
}
function ac(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Fa);
	let { setup: r } = n;
	if (r) {
		lt();
		let n = e.setupContext = r.length > 1 ? pc(e) : null, i = ec(e), a = Xn(r, e, 0, [e.props, n]), o = te(a);
		if (ut(), i(), (o || e.sp) && !Yi(e) && yi(e), o) {
			if (a.then(tc, tc), t) return a.then((n) => {
				$s(!0);
				try {
					oc(e, n, t);
				} finally {
					$s(!1);
				}
			}).catch((t) => {
				Qn(t, e, 0);
			});
			e.asyncDep = a;
		} else oc(e, a, t);
	} else dc(e, t);
}
function oc(e, t, n) {
	T(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : O(t) && (e.setupState = Tn(t)), dc(e, n);
}
var sc, cc;
function lc(e) {
	sc = e, cc = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, Ia));
	};
}
var uc = () => !sc;
function dc(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && sc && !r.render) {
			let t = r.template || ro(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = _(_({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = sc(t, s);
			}
		}
		e.render = r.render || p, cc && cc(e);
	}
	{
		let t = ec(e);
		lt();
		try {
			$a(e);
		} finally {
			ut(), t();
		}
	}
}
var fc = { get(e, t) {
	return bt(e, "get", ""), e[t];
} };
function pc(e) {
	return {
		attrs: new Proxy(e.attrs, fc),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function mc(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Tn(hn(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Na) return Na[n](e);
		},
		has(e, t) {
			return t in e || t in Na;
		}
	}) : e.proxy;
}
function hc(e, t = !0) {
	return T(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function gc(e) {
	return T(e) && "__vccOpts" in e;
}
var H = (e, t) => /* @__PURE__ */ Pn(e, t, rc);
function _c(e, t, n) {
	try {
		Ds(-1);
		let r = arguments.length;
		return r === 2 ? O(t) && !x(t) ? As(t) ? V(e, null, [t]) : V(e, t) : V(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && As(n) && (n = [n]), V(e, t, n));
	} finally {
		Ds(1);
	}
}
function vc() {}
function yc(e, t, n, r) {
	let i = n[r];
	if (i && bc(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function bc(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (fe(n[e], t[e])) return !1;
	return Es > 0 && ws && ws.push(e), !0;
}
var xc = "3.5.44", Sc = p, Cc = Yn, wc = vr, Tc = br, Ec = {
	createComponentInstance: Ys,
	setupComponent: ic,
	renderComponentRoot: wo,
	setCurrentRenderingInstance: Cr,
	isVNode: As,
	normalizeVNode: Vs,
	getComponentPublicInstance: mc,
	ensureValidVNode: Aa,
	pushWarningContext: Gn,
	popWarningContext: Kn
}, Dc = void 0, Oc = typeof window < "u" && window.trustedTypes;
if (Oc) try {
	Dc = /* @__PURE__ */ Oc.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var kc = Dc ? (e) => Dc.createHTML(e) : (e) => e, Ac = "http://www.w3.org/2000/svg", jc = "http://www.w3.org/1998/Math/MathML", Mc = typeof document < "u" ? document : null, Nc = Mc && /* @__PURE__ */ Mc.createElement("template"), Pc = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Mc.createElementNS(Ac, e) : t === "mathml" ? Mc.createElementNS(jc, e) : n ? Mc.createElement(e, { is: n }) : Mc.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Mc.createTextNode(e),
	createComment: (e) => Mc.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Mc.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Nc.innerHTML = kc(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Nc.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Fc = "transition", Ic = "animation", Lc = /* @__PURE__ */ Symbol("_vtc"), Rc = {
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
}, zc = /* @__PURE__ */ _({}, oi, Rc), Bc = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = zc, e))((e, { slots: t }) => _c(li, Uc(e), t)), Vc = (e, t = []) => {
	x(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, Hc = (e) => e ? x(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function Uc(e) {
	let t = {};
	for (let n in e) n in Rc || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = Wc(i), h = m && m[0], g = m && m[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: ee = b } = t, T = (e, t, n, r) => {
		e._enterCancelled = r, qc(e, t ? u : s), qc(e, t ? l : o), n && n();
	}, E = (e, t) => {
		e._isLeaving = !1, qc(e, d), qc(e, p), qc(e, f), t && t();
	}, D = (e) => (t, n) => {
		let i = e ? w : y, o = () => T(t, e, n);
		Vc(i, [t, o]), Jc(() => {
			qc(t, e ? c : a), Kc(t, e ? u : s), Hc(i) || Xc(t, r, h, o);
		});
	};
	return _(t, {
		onBeforeEnter(e) {
			Vc(v, [e]), Kc(e, a), Kc(e, o);
		},
		onBeforeAppear(e) {
			Vc(C, [e]), Kc(e, c), Kc(e, l);
		},
		onEnter: D(!1),
		onAppear: D(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => E(e, t);
			Kc(e, d), e._enterCancelled ? (Kc(e, f), el(e)) : (el(e), Kc(e, f)), Jc(() => {
				e._isLeaving && (qc(e, d), Kc(e, p), Hc(x) || Xc(e, r, g, n));
			}), Vc(x, [e, n]);
		},
		onEnterCancelled(e) {
			T(e, !1, void 0, !0), Vc(b, [e]);
		},
		onAppearCancelled(e) {
			T(e, !0, void 0, !0), Vc(ee, [e]);
		},
		onLeaveCancelled(e) {
			E(e), Vc(S, [e]);
		}
	});
}
function Wc(e) {
	if (e == null) return null;
	if (O(e)) return [Gc(e.enter), Gc(e.leave)];
	{
		let t = Gc(e);
		return [t, t];
	}
}
function Gc(e) {
	return ge(e);
}
function Kc(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Lc] || (e[Lc] = /* @__PURE__ */ new Set())).add(t);
}
function qc(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Lc];
	n && (n.delete(t), n.size || (e[Lc] = void 0));
}
function Jc(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var Yc = 0;
function Xc(e, t, n, r) {
	let i = e._endId = ++Yc, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Zc(e, t);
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
function Zc(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Fc}Delay`), a = r(`${Fc}Duration`), o = Qc(i, a), s = r(`${Ic}Delay`), c = r(`${Ic}Duration`), l = Qc(s, c), u = null, d = 0, f = 0;
	t === Fc ? o > 0 && (u = Fc, d = o, f = a.length) : t === Ic ? l > 0 && (u = Ic, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Fc : Ic : null, f = u ? u === Fc ? a.length : c.length : 0);
	let p = u === Fc && /\b(?:transform|all)(?:,|$)/.test(r(`${Fc}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function Qc(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => $c(t) + $c(e[n])));
}
function $c(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function el(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function tl(e, t, n) {
	let r = e[Lc];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var nl = /* @__PURE__ */ Symbol("_vod"), rl = /* @__PURE__ */ Symbol("_vsh"), il = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[nl] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : al(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), al(e, !0), r.enter(e)) : r.leave(e, () => {
			al(e, !1);
		}) : al(e, t));
	},
	beforeUnmount(e, { value: t }) {
		al(e, t);
	}
};
function al(e, t) {
	e.style.display = t ? e[nl] : "none", e[rl] = !t;
}
function ol() {
	il.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var sl = /* @__PURE__ */ Symbol("");
function cl(e) {
	let t = Zs();
	if (!t) return;
	let n = t.ut = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => ul(e, n));
	}, r = () => {
		let r = e(t.proxy);
		t.ce ? ul(t.ce, r) : ll(t.subTree, r), n(r);
	};
	da(() => {
		dr(r);
	}), ua(() => {
		Rr(r, p, { flush: "post" });
		let e = new MutationObserver(r);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), ma(() => e.disconnect());
	});
}
function ll(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			ll(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) ul(e.el, t);
	else if (e.type === I) e.children.forEach((e) => ll(e, t));
	else if (e.type === Ss) {
		let { el: n, anchor: r } = e;
		for (; n && (ul(n, t), n !== r);) n = n.nextSibling;
	}
}
function ul(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = ze(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[sl] = r;
	}
}
var dl = /(?:^|;)\s*display\s*:/;
function fl(e, t, n) {
	let r = e.style, i = E(n), a = !1;
	if (n && !i) {
		if (t) {
			if (E(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? ml(r, t, "");
			}
			else for (let e in t) n[e] ?? ml(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? ml(r, i, "") : vl(e, i, !E(t) && t ? t[i] : void 0, o) || ml(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[sl];
			e && (n += ";" + e), r.cssText = n, a = dl.test(n);
		}
	} else t && e.removeAttribute("style");
	nl in e && (i && t === n || (e[nl] = a ? r.display : ""), e[rl] && (r.display = "none"));
}
var pl = /\s*!important$/;
function ml(e, t, n) {
	if (x(n)) n.forEach((n) => ml(e, t, n));
	else if (n ??= "", t.startsWith("--")) pl.test(n) ? e.setProperty(t, n.replace(pl, ""), "important") : e.setProperty(t, n);
	else {
		let r = _l(e, t);
		pl.test(n) ? e.setProperty(j(r), n.replace(pl, ""), "important") : e[r] = n;
	}
}
var hl = [
	"Webkit",
	"Moz",
	"ms"
], gl = {};
function _l(e, t) {
	let n = gl[t];
	if (n) return n;
	let r = A(t);
	if (r !== "filter" && r in e) return gl[t] = r;
	r = ue(r);
	for (let n = 0; n < hl.length; n++) {
		let i = hl[n] + r;
		if (i in e) return gl[t] = i;
	}
	return t;
}
function vl(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && E(r) && n === r;
}
var yl = "http://www.w3.org/1999/xlink";
function bl(e, t, n, r, i, a = De(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(yl, t.slice(6, t.length)) : e.setAttributeNS(yl, t, n) : n == null || a && !Oe(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : D(n) ? String(n) : n);
}
function xl(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? kc(n) : n);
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
		r === "boolean" ? n = Oe(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Sl(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Cl(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var wl = /* @__PURE__ */ Symbol("_vei");
function Tl(e, t, n, r, i = null) {
	let a = e[wl] || (e[wl] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Ol(t);
		r ? Sl(e, n, a[t] = Ml(r, i), s) : o && (Cl(e, n, o, s), a[t] = void 0);
	}
}
var El = /(Once|Passive|Capture)$/, Dl = /^on:?(?:Once|Passive|Capture)$/;
function Ol(e) {
	let t, n;
	for (; (n = e.match(El)) && !Dl.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : j(e.slice(2)), t];
}
var kl = 0, Al = /* @__PURE__ */ Promise.resolve(), jl = () => kl ||= (Al.then(() => kl = 0), Date.now());
function Ml(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (x(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && Zn(e, t, 5, a);
			}
		} else Zn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = jl(), n;
}
var Nl = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Pl = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? tl(e, r, o) : t === "style" ? fl(e, n, r) : h(t) ? g(t) || Tl(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Fl(e, t, r, o)) ? (xl(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || bl(e, t, r, o, a, t !== "value")) : e._isVueCE && (Il(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !E(r))) ? xl(e, A(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), bl(e, t, r, o));
};
function Fl(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Nl(t) && T(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Nl(t) && E(n) ? !1 : t in e;
}
function Il(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = A(t);
	return Array.isArray(n) ? n.some((e) => A(e) === r) : Object.keys(n).some((e) => A(e) === r);
}
var Ll = {};
// @__NO_SIDE_EFFECTS__
function Rl(e, t, n) {
	let r = /* @__PURE__ */ _i(e, t);
	ae(r) && (r = _({}, r, t));
	class i extends Vl {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var zl = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ Rl(e, t, Ru)), Bl = typeof HTMLElement < "u" ? HTMLElement : class {}, Vl = class e extends Bl {
	constructor(e, t = {}, n = Lu) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== Lu ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(_({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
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
		this._connected = !1, sr(() => {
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
			if (n && !x(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = ge(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[A(e)] = !0);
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
		if (t) for (let e in t) b(this, e) || Object.defineProperty(this, e, { get: () => Sn(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = x(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(A)) Object.defineProperty(this, e, {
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
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : Ll, r = A(e);
		t && this._numberProps && this._numberProps[r] && (n = ge(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === Ll ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(j(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(j(e), t + "") : t || this.removeAttribute(j(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), Fu(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = V(this._def, _(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, ae(t[0]) ? _({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), j(e) !== e && t(j(e), n);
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
function Hl(e) {
	let t = Zs();
	return t && t.ce || null;
}
function Ul() {
	let e = Hl();
	return e && e.shadowRoot;
}
function Wl(e = "$style") {
	{
		let t = Zs();
		if (!t) return d;
		let n = t.type.__cssModules;
		return n && n[e] || d;
	}
}
var Gl = /* @__PURE__ */ new WeakMap(), Kl = /* @__PURE__ */ new WeakMap(), ql = /* @__PURE__ */ Symbol("_moveCb"), Jl = /* @__PURE__ */ Symbol("_enterCb"), Yl = /* @__PURE__ */ new WeakMap(), Xl = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ _({}, zc, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = Zs(), r = ii(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && au(i[0].el, n.vnode.el, Ql(e))), s);
		return fa(() => {
			if (Yl.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = Ql(e);
			i.forEach(Zl);
			let r = o && iu(o, n.vnode.el);
			o = void 0, i.forEach((e) => $l(e, r));
			let a = i.filter(eu);
			el(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				Kc(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[ql] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[ql] = null, qc(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ N(e), u = Uc(l), d = l.tag || I;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[rl] && (i.push(t), mi(t, di(t, u, r, n)), Gl.set(t, tu(t.el)));
			}
			a = t.default ? hi(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && mi(t, di(t, u, r, n));
			}
			return i.length && (o = nu(n), Yl.set(n, c)), V(d, null, a);
		};
	}
});
function Zl(e) {
	let t = e.el;
	t[ql] && t[ql](), t[Jl] && t[Jl]();
}
function Ql(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function $l(e, t) {
	Kl.set(e, tu(e.el, t));
}
function eu(e) {
	let t = Gl.get(e), n = Kl.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function tu(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function nu(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = Yl.get(n);
		if (r) {
			let i = ru(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(_(tu(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function ru(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function iu(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && tu(n.item, n);
}
function au(e, t, n) {
	let r = e.cloneNode(), i = e[Lc];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = Zc(r);
	return a.removeChild(r), o;
}
var ou = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return x(t) ? (e) => pe(t, e) : t;
};
function su(e) {
	e.target.composing = !0;
}
function cu(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var lu = /* @__PURE__ */ Symbol("_assign"), uu = /* @__PURE__ */ Symbol("_initialValue");
function du(e, t, n) {
	return t && (e = e.trim()), n && (e = he(e)), e;
}
var fu = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[uu] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[uu] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[lu] = ou(i);
		let a = r || i.props && i.props.type === "number";
		Sl(e, t ? "change" : "input", (t) => {
			t.target.composing || e[lu](du(e.value, n, a));
		}), (n || a) && Sl(e, "change", () => {
			e.value = du(e.value, n, a);
		}), t || (Sl(e, "compositionstart", su), Sl(e, "compositionend", cu), Sl(e, "change", cu));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[uu];
		delete e[uu], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[lu](du(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[lu] = ou(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? he(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, pu = {
	deep: !0,
	created(e, t, n) {
		e[lu] = ou(n), Sl(e, "change", () => {
			let t = e._modelValue, n = yu(e), r = e.checked, i = e[lu];
			if (x(t)) {
				let e = Pe(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (C(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(bu(e, r));
		});
	},
	mounted: mu,
	beforeUpdate(e, t, n) {
		e[lu] = ou(n), mu(e, t, n);
	}
};
function mu(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (x(t)) i = Pe(t, r.props.value) > -1;
	else if (C(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Ne(t, bu(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var hu = {
	created(e, { value: t }, n) {
		e.checked = Ne(t, n.props.value), e[lu] = ou(n), Sl(e, "change", () => {
			e[lu](yu(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[lu] = ou(r), t !== n && (e.checked = Ne(t, r.props.value));
	}
}, gu = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Sl(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? he(yu(e)) : yu(e)), r = e.multiple, i = r ? C(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? x(i) ? t.slice() : t : i];
			try {
				e[lu](i);
			} finally {
				sr(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[lu] = ou(r);
	},
	mounted(e, { value: t }) {
		vu(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[lu] = ou(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && _u(t, n[1], n[0]) || vu(e, t);
	}
};
function _u(e, t, n) {
	if (!n || x(e)) return Ne(e, t);
	if (C(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function vu(e, t) {
	let n = e.multiple, r = x(t);
	if (!n || r || C(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = yu(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : Pe(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (Ne(yu(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function yu(e) {
	return "_value" in e ? e._value : e.value;
}
function bu(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var xu = {
	created(e, t, n) {
		Cu(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		Cu(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		Cu(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		Cu(e, t, n, r, "updated");
	}
};
function Su(e, t) {
	switch (e) {
		case "SELECT": return gu;
		case "TEXTAREA": return fu;
		default: switch (t) {
			case "checkbox": return pu;
			case "radio": return hu;
			default: return fu;
		}
	}
}
function Cu(e, t, n, r, i) {
	let a = Su(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function wu() {
	fu.getSSRProps = ({ value: e }) => ({ value: e }), hu.getSSRProps = ({ value: e }, t) => {
		if (t.props && Ne(t.props.value, e)) return { checked: !0 };
	}, pu.getSSRProps = ({ value: e }, t) => {
		if (x(e)) {
			if (t.props && Pe(e, t.props.value) > -1) return { checked: !0 };
		} else if (C(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, xu.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = Su(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var Tu = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], Eu = {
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
	exact: (e, t) => Tu.some((n) => e[`${n}Key`] && !t.includes(n))
}, Du = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = Eu[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, Ou = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, ku = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = j(n.key);
		if (t.some((e) => e === r || Ou[e] === r)) return e(n);
	}));
}, Au = /* @__PURE__ */ _({ patchProp: Pl }, Pc), ju, Mu = !1;
function Nu() {
	return ju ||= Zo(Au);
}
function Pu() {
	return ju = Mu ? ju : Qo(Au), Mu = !0, ju;
}
var Fu = ((...e) => {
	Nu().render(...e);
}), Iu = ((...e) => {
	Pu().hydrate(...e);
}), Lu = ((...e) => {
	let t = Nu().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = Bu(e);
		if (!r) return;
		let i = t._component;
		T(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, zu(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), Ru = ((...e) => {
	let t = Pu().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = Bu(e);
		if (t) return n(t, !0, zu(t));
	}, t;
});
function zu(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Bu(e) {
	return E(e) ? document.querySelector(e) : e;
}
var Vu = !1, Hu = () => {
	Vu || (Vu = !0, wu(), ol());
};
// node_modules/zod/v4/core/util.js
function Uu(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function Wu(e, t = "|") {
	return e.map((e) => hd(e)).join(t);
}
function Gu(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var Ku = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function qu(e) {
	return new Ku(e);
}
function Ju(e) {
	return e == null;
}
function Yu(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function Xu(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function Zu(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function Qu(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function $u(e) {
	return Qu(e._zod.def) ?? e._zod.def.shape;
}
function ed(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return Zu(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function td(e, t, n) {
	t in e ? Zu(e, t, n) : e[t] = n;
}
function nd(e, t, n, r) {
	let i = $u(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? ed(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : td(e, a, r ? r(n.value, a) : n.value));
	}
}
function rd(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? ed(e, n, () => t[n]) : td(e, n, r.value));
	}
}
function id(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function ad(e) {
	return JSON.stringify(e);
}
function od(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var sd = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function cd(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var ld = /* @__PURE__*/ qu(() => {
	if (af.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function ud(e) {
	if (cd(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return cd(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function dd(e) {
	return ud(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var fd = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function pd(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function md(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function U(e) {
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
function hd(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function gd(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var _d = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, vd = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function yd(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return nd(i, e, bd(e, t)), md(e, id(n, {
		shape: i,
		checks: []
	}));
}
function bd(e, t) {
	let n = $u(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function xd(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(bd(e, t)), a = {};
	return nd(a, e, Reflect.ownKeys($u(e)).filter((e) => !i.has(e))), md(e, id(n, {
		shape: a,
		checks: []
	}));
}
function Sd(e, t) {
	if (!ud(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = $u(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return md(e, id(e._zod.def, { shape: Cd(e, t) }));
}
function Cd(e, t) {
	let n = {};
	return nd(n, e, Reflect.ownKeys($u(e))), rd(n, t), n;
}
function wd(e, t) {
	if (!ud(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return md(e, id(e._zod.def, { shape: Cd(e, t) }));
}
function Td(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return nd(n, e, Reflect.ownKeys($u(e))), nd(n, t, Reflect.ownKeys($u(t))), md(e, id(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function Ed(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(bd(t, n)) : void 0, o = {};
	return nd(o, t, Reflect.ownKeys($u(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), md(t, id(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function Dd(e, t, n) {
	let r = n ? new Set(bd(t, n)) : void 0, i = {};
	return nd(i, t, Reflect.ownKeys($u(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), md(t, id(t._zod.def, { shape: i }));
}
function Od(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function kd(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function Ad(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function jd(e) {
	return typeof e == "string" ? e : e?.message;
}
function Md(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Nd(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Pd(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : jd(e.inst?._zod.def?.error?.(e)) ?? jd(a?.(e)) ?? jd(t?.error?.(e)) ?? jd(n.customError?.(e)) ?? jd(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var Fd = /[\uD800-\uDBFF]/;
function Id(e) {
	let t = e.length;
	if (!Fd.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Ld(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Rd(e) {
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
function zd(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function Bd(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Wd(e, n, r.value);
	}
}
function Vd(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function Hd(e, t, n) {
	return Vd(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Ud(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return Vd(this, n, r(this));
			},
			set(e) {
				Vd(this, n, e);
			}
		});
	}
	return t;
}
function Wd(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : Vd(this, t, n.bind(this));
		},
		set(e) {
			Vd(this, t, e);
		}
	});
}
function Gd(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Kd, qd = !1, Jd = {
	configurable: !0,
	get() {
		qd = !0;
	}
};
function W(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Kd !== e._zod ? Kd = void 0 : (Kd = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, Jd);
			let e = qd;
			qd = !1;
			try {
				let r = n(this);
				return qd ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), qd ||= e, r;
			} catch (n) {
				throw delete this[t], qd ||= e, n;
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
function Yd(e, t, n, r) {
	let i = Gd(e, t);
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
var Xd = "~constantCatch";
function Zd(e) {
	let t = () => e;
	return t[Xd] = !0, t;
}
// node_modules/zod/v4/core/core.js
var Qd, $d = {
	value: void 0,
	enumerable: !1
}, ef = "captureStackTrace" in Error ? Error : null;
function tf(e) {
	let t = ef;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return ef = null, new e();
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
function G(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			$d.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", $d);
			} finally {
				$d.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), Bd(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? tf(u) : this;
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
var nf = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, rf = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(Qd = globalThis).__zod_globalConfig ?? (Qd.__zod_globalConfig = {});
var af = globalThis.__zod_globalConfig;
function of(e) {
	return e && Object.assign(af, e), af;
}
// node_modules/zod/v4/core/errors.js
function sf() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, Gu, 2), e.message;
}
function cf(e) {
	this._zod.message = e;
}
var lf = {
	get: sf,
	set: cf,
	enumerable: !0,
	configurable: !0
}, uf = {
	value: void 0,
	enumerable: !1
}, df = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), ff = /* @__PURE__ */ G("$ZodError", (e, t) => {
	e.name = "$ZodError", uf.value = t, Object.defineProperty(e, "issues", uf), uf.value = void 0, Object.defineProperty(e, "message", lf);
	let n = Object.getPrototypeOf(e);
	df.has(n) || (df.add(n), Object.defineProperty(n, "toString", {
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
function pf(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function mf(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? pf(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function hf(e, t = (e) => e.message) {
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
function gf(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var _f = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new nf();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Pd(e, o, of())));
			throw sd(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, vf = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Pd(e, o, of())));
			throw sd(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, yf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new nf();
	return a.issues.length ? bf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function bf(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Pd(e, n, of()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var xf = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? bf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Sf = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Cf = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), wf = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Sf) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return Tf(e, t, n);
});
function Tf(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[Cf] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new nf();
	return a.issues.length === 0;
}
var Ef = async (e, t, n) => {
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
}, Df = (e) => {
	let t = _f(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, gf(n, a));
	};
	return n;
}, Of = (e) => {
	let t = _f(e), n = (e, r, i, a) => t(e, r, i, gf(n, a));
	return n;
}, kf = (e) => {
	let t = vf(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, gf(n, a));
	};
	return n;
}, Af = (e) => {
	let t = vf(e), n = async (e, r, i, a) => await t(e, r, i, gf(n, a));
	return n;
}, jf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return yf(e)(t, n, i);
}, Mf = (e) => (t, n, r) => yf(e)(t, n, r), Nf = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return xf(e)(t, n, i);
}, Pf = (e) => async (t, n, r) => xf(e)(t, n, r), Ff = /^[cC][0-9a-z]{6,}$/, If = /^[0-9a-z]+$/, Lf = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Rf = /^[0-9a-vA-V]{20}$/, zf = /^[A-Za-z0-9]{27}$/, Bf = /^[a-zA-Z0-9_-]{21}$/;
function Vf(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var Hf = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, Uf = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Wf = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Gf = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Kf = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function qf() {
	return new RegExp(Kf, "u");
}
var Jf = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, Yf = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, Xf = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, Zf = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Qf = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, $f = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, ep = /^https?$/, tp = /^\+[1-9]\d{6,14}$/, np = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function rp(e) {
	return RegExp(`^${e}$`);
}
var ip = /*@__PURE__*/ rp(np);
function ap(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function op(e) {
	return RegExp(`^${ap(e)}$`);
}
function sp(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${ap({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${ap({ precision: e.precision })}` : n;
	return RegExp(`^${np}T(?:${r})$`);
}
var cp = /^[\s\S]{0,}$/, lp = /^-?\d+$/, up = /^-?\d+(?:\.\d+)?$/, dp = /^(?:true|false)$/i, fp = /^[^A-Z]*$/, pp = /^[^a-z]*$/, mp = /*@__PURE__*/ G("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), hp = (e) => {
	let t = e.value;
	return !Ju(t) && t.length !== void 0;
}, gp = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, _p = /*@__PURE__*/ G("$ZodCheckLessThan", (e, t) => {
	mp.init(e, t);
	let n = gp[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: gp[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), vp = /*@__PURE__*/ G("$ZodCheckGreaterThan", (e, t) => {
	mp.init(e, t);
	let n = gp[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: gp[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), yp = /*@__PURE__*/ G("$ZodCheckMultipleOf", (e, t) => {
	mp.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : Xu(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), bp = /*@__PURE__*/ G("$ZodCheckNumberFormat", (e, t) => {
	mp.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = _d[t.format];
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
}), xp = /*@__PURE__*/ G("$ZodCheckMaxLength", (e, t) => {
	var n;
	mp.init(e, t), (n = e._zod.def).when ?? (n.when = hp), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Id(r) : i) <= t.maximum) return;
		let a = Ld(r);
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
}), Sp = /*@__PURE__*/ G("$ZodCheckMinLength", (e, t) => {
	var n;
	mp.init(e, t), (n = e._zod.def).when ?? (n.when = hp), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Id(r) : i) >= t.minimum) return;
		let a = Ld(r);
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
}), Cp = /*@__PURE__*/ G("$ZodCheckLengthEquals", (e, t) => {
	var n;
	mp.init(e, t), (n = e._zod.def).when ?? (n.when = hp), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Id(r) : i;
		if (a === t.length) return;
		let o = Ld(r), s = a > t.length;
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
}), wp = /*@__PURE__*/ G("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	mp.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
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
}), Tp = /*@__PURE__*/ G("$ZodCheckRegex", (e, t) => {
	wp.init(e, t), e._zod.check = (n) => {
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
}), Ep = /*@__PURE__*/ G("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= fp, wp.init(e, t);
}), Dp = /*@__PURE__*/ G("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= pp, wp.init(e, t);
}), Op = /*@__PURE__*/ G("$ZodCheckIncludes", (e, t) => {
	mp.init(e, t);
	let n = pd(t.includes);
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
}), kp = /*@__PURE__*/ G("$ZodCheckStartsWith", (e, t) => {
	mp.init(e, t);
	let n = RegExp(`^${pd(t.prefix)}.*`);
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
}), Ap = /*@__PURE__*/ G("$ZodCheckEndsWith", (e, t) => {
	mp.init(e, t);
	let n = RegExp(`.*${pd(t.suffix)}$`);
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
}), jp = /*@__PURE__*/ G("$ZodCheckOverwrite", (e, t) => {
	mp.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Mp = class {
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
}, Np = {
	major: 4,
	minor: 6,
	patch: 7
}, K = /*@__PURE__*/ G("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Np;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = Od(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (kd(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new nf();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Nd(t.issues, n, e), i ||= Od(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Nd(t.issues, n, e), i ||= Od(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (Od(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new nf();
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
				if (a.async === !1) throw new nf();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return Hd(this, "~standard", Ip(this));
	},
	set "~standard"(e) {
		Vd(this, "~standard", e);
	}
}), Pp = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Pd(e, t, of())) } : { value: e.value };
async function Fp(e, t) {
	let n = { async: !0 };
	return Pp(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Ip(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Pp(r, n);
			} catch {}
			return Fp(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Lp = /*@__PURE__*/ G("$ZodString", (e, t) => {
	K.init(e, t), e._zod.pattern = t.pattern ?? cp, e._zod.parse = (n, r) => {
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
}), q = /*@__PURE__*/ G("$ZodStringFormat", (e, t) => {
	wp.init(e, t), Lp.init(e, t);
}), Rp = /*@__PURE__*/ G("$ZodGUID", (e, t) => {
	t.pattern ??= Uf, q.init(e, t);
}), zp = /*@__PURE__*/ G("$ZodUUID", (e, t) => {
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
		t.pattern ??= Wf(e);
	} else t.pattern ??= Wf();
	q.init(e, t);
}), Bp = /*@__PURE__*/ G("$ZodEmail", (e, t) => {
	t.pattern ??= Gf, q.init(e, t);
});
function Vp(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function Hp(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? Vp(e) || 2 : Up(e, t);
}
function Up(e, t) {
	if (!t.normalize && t.protocol?.source === ep.source && !/^https?:\/\//i.test(e)) return 1;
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
var Wp = /[\t\n\r]/g;
function Gp(e) {
	return e.replace(Wp, "");
}
function Kp(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function qp(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var Jp = /*@__PURE__*/ G("$ZodURL", (e, t) => {
	q.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = Hp(r, t);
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
				n.value = Gp(r);
				return;
			}
			t.hostname && !Kp(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !qp(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Gp(r);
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
}), Yp = /*@__PURE__*/ G("$ZodEmoji", (e, t) => {
	t.pattern ??= qf(), q.init(e, t);
}), Xp = /*@__PURE__*/ G("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Bf : Vf(t.length), q.init(e, t);
}), Zp = /*@__PURE__*/ G("$ZodCUID", (e, t) => {
	t.pattern ??= Ff, q.init(e, t);
}), Qp = /*@__PURE__*/ G("$ZodCUID2", (e, t) => {
	t.pattern ??= If, q.init(e, t);
}), $p = /*@__PURE__*/ G("$ZodULID", (e, t) => {
	t.pattern ??= Lf, q.init(e, t);
}), em = /*@__PURE__*/ G("$ZodXID", (e, t) => {
	t.pattern ??= Rf, q.init(e, t);
}), tm = /*@__PURE__*/ G("$ZodKSUID", (e, t) => {
	t.pattern ??= zf, q.init(e, t);
}), nm = /*@__PURE__*/ G("$ZodISODateTime", (e, t) => {
	t.pattern ??= sp(t), q.init(e, t);
}), rm = /*@__PURE__*/ G("$ZodISODate", (e, t) => {
	t.pattern ??= ip, q.init(e, t);
}), im = /*@__PURE__*/ G("$ZodISOTime", (e, t) => {
	t.pattern ??= op(t), q.init(e, t);
}), am = /*@__PURE__*/ G("$ZodISODuration", (e, t) => {
	t.pattern ??= Hf, q.init(e, t);
}), om = /*@__PURE__*/ G("$ZodIPv4", (e, t) => {
	t.pattern ??= Jf, q.init(e, t);
}), sm = /^[0-9a-fA-F:.]+$/;
function cm(e) {
	return sm.test(e) ? Vp(`http://[${e}]`) : !1;
}
var lm = /*@__PURE__*/ G("$ZodIPv6", (e, t) => {
	t.pattern ??= Yf, q.init(e, t), e._zod.check = (n) => {
		cm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), um = /*@__PURE__*/ G("$ZodCIDRv4", (e, t) => {
	t.pattern ??= Xf, q.init(e, t);
});
function dm(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : cm(n);
}
var fm = /*@__PURE__*/ G("$ZodCIDRv6", (e, t) => {
	t.pattern ??= Zf, q.init(e, t), e._zod.check = (n) => {
		dm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function pm(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var mm = /^[0-9a-zA-Z+/]*={0,2}$/, hm = /*@__PURE__*/ G("$ZodBase64", (e, t) => {
	t.pattern ??= mm, q.init(e, t), e._zod.check = (n) => {
		pm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), gm = /^[A-Za-z0-9_-]*$/;
function _m(e) {
	if (!gm.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return pm(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var vm = /*@__PURE__*/ G("$ZodBase64URL", (e, t) => {
	t.pattern ??= gm, q.init(e, t), e._zod.check = (n) => {
		_m(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ym = /*@__PURE__*/ G("$ZodE164", (e, t) => {
	t.pattern ??= tp, q.init(e, t);
});
function bm(e, t = null) {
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
var xm = /*@__PURE__*/ G("$ZodJWT", (e, t) => {
	q.init(e, t), e._zod.check = (n) => {
		bm(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Sm = /*@__PURE__*/ G("$ZodNumber", (e, t) => {
	K.init(e, t), e._zod.pattern = up, e._zod.parse = (n, r) => {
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
}), Cm = /*@__PURE__*/ G("$ZodNumberFormat", (e, t) => {
	bp.init(e, t), Sm.init(e, t);
}), wm = /*@__PURE__*/ G("$ZodBoolean", (e, t) => {
	K.init(e, t), e._zod.pattern = dp, e._zod.parse = (n, r) => {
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
}), Tm = /*@__PURE__*/ G("$ZodUnknown", (e, t) => {
	K.init(e, t), e._zod.parse = (e) => e;
}), Em = /*@__PURE__*/ G("$ZodNever", (e, t) => {
	K.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Dm(e, t) {
	let n = Md(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of Md(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Nd(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Om = (e) => Array.isArray(e) ? e.length : -1;
function km(e, t, n) {
	e.issues.length && t.issues.push(...Ad(n, e.issues)), t.value[n] = e.value;
}
var Am = /*@__PURE__*/ G("$ZodArray", (e, t) => {
	K.init(e, t);
	let n = af.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => km(t, r, e)));
			else if (km(c, r, e), s && c.issues.length !== 0 && Od(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Dm(e, Om);
});
function jm(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...Ad(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Mm = [];
function Nm(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Mm, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = gd(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Pm(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (Od(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => jm(e, n, i, t, d, f))) : jm(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Fm = /*@__PURE__*/ G("$ZodObject", (e, t) => {
	K.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = qu(() => Nm(t));
	W(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || Zu(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = cd, o = t.catchall, s, c = af.memoizer;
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
				if (Od(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => jm(n, t, e, r, a, o))) : jm(s, t, e, r, a, o);
		}
		return o ? Pm(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Im = /*@__PURE__*/ G("$ZodObjectJIT", (e, t) => {
	Fm.init(e, t);
	let n = e._zod.parse, r = qu(() => Nm(t)), i = af.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Mp(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : ad(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = cd, c = !af.jitless, l = c && ld.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Pm([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Lm(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !Od(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Pd(e, r, of())))
	}), t);
}
var Rm = /*@__PURE__*/ G("$ZodUnion", (e, t) => {
	K.init(e, t), W(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), W(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), W(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), W(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => Yu(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => Lm(t, r, e, i)) : Lm(o, r, e, i);
	};
});
function zm(e) {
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
var Bm = /*@__PURE__*/ G("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, Rm.init(e, t);
	let n = e._zod.parse;
	W(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || Zu(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = Qu(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = qu(() => zm(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!cd(o)) return i.issues.push({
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
}), Vm = /*@__PURE__*/ G("$ZodIntersection", (e, t) => {
	K.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => Um(e, t, n)) : Um(e, i, a);
	};
});
function Hm(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (ud(e) && ud(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Hm(e[n], t[n]);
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
			let i = e[r], a = t[r], o = Hm(i, a);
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
function Um(e, t, n) {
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
	let c = Hm(t.value, n.value);
	if (!c.valid) {
		if (Od(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Wm = /*@__PURE__*/ G("$ZodRecord", (e, t) => {
	K.init(e, t);
	let n = af.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!ud(a)) return r.issues.push({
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
						issues: s.issues.map((e) => Pd(e, i, of())),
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
					e.issues.length && r.issues.push(...Ad(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...Ad(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && up.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => Pd(e, i, of())),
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
					e.issues.length && r.issues.push(...Ad(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...Ad(n, d.issues)), r.value[u] = d.value);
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
}), Gm = /*@__PURE__*/ G("$ZodEnum", (e, t) => {
	K.init(e, t);
	let n = Uu(t.entries), r = new Set(n);
	e._zod.values = r, W(e, "pattern", (e) => {
		let t = Uu(e.def.entries).filter((e) => fd.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => pd(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), Km = /*@__PURE__*/ G("$ZodLiteral", (e, t) => {
	K.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, W(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? pd(e) : e ? pd(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), qm = /*@__PURE__*/ G("$ZodTransform", (e, t) => {
	K.init(e, t), e._zod.optin = "optional", af.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new rf(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new nf();
		return n.value = i, n;
	};
});
function Jm(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var Ym = /*@__PURE__*/ G("$ZodOptional", (e, t) => {
	K.init(e, t), W(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", W(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), W(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Yu(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => Jm(e, t)) : Jm(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), Xm = /*@__PURE__*/ G("$ZodExactOptional", (e, t) => {
	Ym.init(e, t), W(e, "values", (e) => e.def.innerType._zod.values), W(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), Zm = /*@__PURE__*/ G("$ZodNullable", (e, t) => {
	K.init(e, t), W(e, "optin", (e) => e.def.innerType._zod.optin), W(e, "optout", (e) => e.def.innerType._zod.optout), W(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${Yu(t.source)}|null)$`) : void 0;
	}), W(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), Qm = /*@__PURE__*/ G("$ZodDefault", (e, t) => {
	K.init(e, t), e._zod.optin = "defaulted", W(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => $m(e, t)) : $m(r, t);
	};
});
function $m(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var eh = /*@__PURE__*/ G("$ZodPrefault", (e, t) => {
	K.init(e, t), e._zod.optin = "defaulted", W(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), th = /*@__PURE__*/ G("$ZodNonOptional", (e, t) => {
	K.init(e, t), W(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => nh(t, e)) : nh(i, e);
	};
});
function nh(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function rh(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Pd(e, r, of())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var ih = /*@__PURE__*/ G("$ZodCatch", (e, t) => {
	K.init(e, t), W(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), W(e, "optout", (e) => e.def.innerType._zod.optout), W(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => rh(e, r, t, n)) : rh(e, r, t, n);
	};
}), ah = /*@__PURE__*/ G("$ZodPipe", (e, t) => {
	K.init(e, t), W(e, "values", (e) => e.def.in._zod.values), W(e, "optin", (e) => e.def.in._zod.optin), W(e, "optout", (e) => e.def.out._zod.optout), W(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => oh(e, t.in, n)) : oh(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => oh(e, t.out, n)) : oh(r, t.out, n);
	};
});
function oh(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var sh = /*@__PURE__*/ G("$ZodReadonly", (e, t) => {
	K.init(e, t), W(e, "propValues", (e) => e.def.innerType._zod.propValues), W(e, "values", (e) => e.def.innerType._zod.values), W(e, "optin", (e) => e.def.innerType?._zod?.optin), W(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(ch) : ch(r);
	};
});
function ch(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var lh = /*@__PURE__*/ G("$ZodCustom", (e, t) => {
	mp.init(e, t), K.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => uh(t, n, r, e));
		uh(i, n, r, e);
	};
});
function uh(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(zd(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var dh = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, fh = "~memo", ph = [];
function mh(e) {
	return typeof e == "object" && !!e;
}
function hh(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var gh = /*@__PURE__*/ new WeakMap(), _h = 0, vh = 1, yh = 2;
function bh(e, t, n) {
	let r = gh.get(e);
	if (r !== void 0) return r ? yh : _h;
	if (t.has(e)) return yh;
	t.add(e);
	let i = _h, a = (e) => {
		if (i !== yh && e?._zod) {
			let r = bh(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = _h;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? vh : o.value?._zod ? bh(o.value, t, n) : _h;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = Qu(c);
			s(e ? o(e, !0) : vh), a(c.catchall);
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
			s(r ? bh(r, t, !1) : vh);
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
	return t.delete(e), xh(e, i);
}
function xh(e, t) {
	return t !== vh && gh.set(e, t === yh), t;
}
function Sh(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Ch, wh = [], Th = {
	alloc(e, t, n) {
		let r = Ch;
		if (!r) return n;
		Ch = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), wh.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Dh(n, e.value)) throw new dh();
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
					let i = bh(e, /* @__PURE__ */ new Set(), !1);
					if (i === _h) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === yh || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!mh(l)) return t(s, c);
				let u = c[fh];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[fh] = u);
				let d;
				i === c ? d = a : (d = Sh(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...hh(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Ch = d;
				let p = wh.length, m = t(s, c);
				Ch = void 0;
				let h = wh.length > p ? wh.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? hh(e.issues) : ph), e)) : (h && (h.issues = m.issues.length ? hh(m.issues) : ph), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Eh() {
	return Th;
}
function Dh(e, t) {
	let n = e[fh]?.backEdges;
	return n !== void 0 && mh(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Oh = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(Rd(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${hd(e.values[0])}` : `Invalid option: expected one of ${Wu(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${Wu(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function kh() {
	return { localeError: Oh() };
}
// node_modules/zod/v4/core/registries.js
var Ah, jh = class {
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
function Mh() {
	return new jh();
}
(Ah = globalThis).__zod_globalRegistry ?? (Ah.__zod_globalRegistry = Mh());
var Nh = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Ph(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Fh(e, t) {
	return new e(Ph({
		type: "string",
		...U(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Ih(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Lh(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Rh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function zh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Bh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Vh(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Hh(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Uh(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Wh(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Gh(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Kh(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qh(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Jh(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yh(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xh(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Zh(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qh(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $h(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function eg(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function tg(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ng(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function rg(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ig(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ag(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function og(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sg(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function cg(e, t) {
	return new e(Ph({
		type: "number",
		checks: [],
		...U(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function lg(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ug(e, t) {
	return new e({
		type: "boolean",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function dg(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function fg(e, t) {
	return new e({
		type: "never",
		...U(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pg(e, t) {
	return new _p({
		check: "less_than",
		...U(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function mg(e, t) {
	return new _p({
		check: "less_than",
		...U(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function hg(e, t) {
	return new vp({
		check: "greater_than",
		...U(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function gg(e, t) {
	return new vp({
		check: "greater_than",
		...U(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function _g(e, t) {
	return new yp({
		check: "multiple_of",
		...U(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function vg(e, t) {
	return new xp({
		check: "max_length",
		...U(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function yg(e, t) {
	return new Sp({
		check: "min_length",
		...U(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function bg(e, t) {
	return new Cp({
		check: "length_equals",
		...U(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function xg(e, t) {
	return new Tp({
		check: "string_format",
		format: "regex",
		...U(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function Sg(e) {
	return new Ep({
		check: "string_format",
		format: "lowercase",
		...U(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Cg(e) {
	return new Dp({
		check: "string_format",
		format: "uppercase",
		...U(e)
	});
}
// @__NO_SIDE_EFFECTS__
function wg(e, t) {
	return new Op({
		check: "string_format",
		format: "includes",
		...U(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Tg(e, t) {
	return new kp({
		check: "string_format",
		format: "starts_with",
		...U(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Eg(e, t) {
	return new Ap({
		check: "string_format",
		format: "ends_with",
		...U(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Dg(e) {
	return new jp({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Og(e) {
	return /* @__PURE__ */ Dg((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function kg() {
	return /* @__PURE__ */ Dg((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Ag() {
	return /* @__PURE__ */ Dg((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function jg() {
	return /* @__PURE__ */ Dg((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function Mg() {
	return /* @__PURE__ */ Dg((e) => od(e));
}
// @__NO_SIDE_EFFECTS__
function Ng(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...U(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Pg(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...U(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Fg(e, t) {
	let n = /* @__PURE__ */ Ig((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(zd(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(zd(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ig(e, t) {
	let n = new mp({
		check: "custom",
		...U(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function Lg(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && Zu(e, t, n[t]);
	return e;
}
function Rg(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Nh,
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
function zg(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function Bg(e, t, n = {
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
		a && (o.ref ||= a, Bg(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && Lg(o.schema, c), t.io === "input" && Xg(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Vg(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Hg(e, t) {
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
				ref: `${i("__shared")}#/${r}/${Vg(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Vg(a)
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
function Ug(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Ug(e);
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
var Wg = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), Gg = ["oneOf", "anyOf"];
function Kg(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function qg(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!Wg.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? Kg(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			Zu(n, r, e.length === 1 ? e[0] : qg(e) ?? { allOf: e });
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
			let t = Kg(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function Jg(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of Wg) if (t in e) return;
	let n = t.filter((e) => Gg.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = qg(t);
	else {
		let e = n[0], i = Gg.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => qg([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, Lg(e, r));
}
function Yg(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : Lg(i, s), Lg(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Ug(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) Jg(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	Lg(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, Zu(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: Qg(t, "input", e.processors),
					output: Qg(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function Xg(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return Xg(r.element, n);
	if (r.type === "set") return Xg(r.valueType, n);
	if (r.type === "lazy") return Xg(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return Xg(r.innerType, n);
	if (r.type === "intersection") return Xg(r.left, n) || Xg(r.right, n);
	if (r.type === "record" || r.type === "map") return Xg(r.keyType, n) || Xg(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : Xg(r.in, n) || Xg(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (Xg(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (Xg(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (Xg(e, n)) return !0;
		return !!(r.rest && Xg(r.rest, n));
	}
	return !1;
}
var Zg = (e, t = {}) => (n) => {
	let r = Rg({
		...n,
		processors: t
	});
	return Bg(e, r), Hg(r, e), Yg(r, e);
}, Qg = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Rg({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return Bg(e, o), Hg(o, e), Yg(o, e);
}, $g = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, e_ = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, t_ = (e, t) => {
	$g(e, "minimum", t), e_(e, "maximum", t);
}, n_ = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, r_ = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, i_ = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, a_ = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, o_ = (e, t) => $g(e, "minimum", t.minimum), s_ = (e, t) => e_(e, "maximum", t.maximum), c_ = (e) => (t, n) => {
	a_(t, n.format);
	let [r, i] = e[n.format];
	$g(t, "minimum", r), e_(t, "maximum", i);
}, l_ = {
	greater_than: (e, t) => $g(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => e_(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => n_(e, t.value),
	number_format: c_(_d),
	bigint_format: c_(vd),
	min_length: o_,
	max_length: s_,
	length_equals: (e, t) => t_(e, t.length),
	min_size: o_,
	max_size: s_,
	size_equals: (e, t) => t_(e, t.size),
	string_format: (e, t) => {
		a_(e, t.format), t.pattern && r_(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => i_(e, t.mime)
};
function u_(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) l_[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && $g(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && $g(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && e_(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && e_(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && n_(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && i_(t, i.mime);
	for (let e of i.patterns ?? []) r_(t, e);
	return t;
}
var d_ = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, f_ = /* @__PURE__ */ new Map([[mm, Qf], [gm, $f]]), p_ = (e) => f_.get(e) ?? e, m_ = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = u_(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = d_[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(p_);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, h_ = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = u_(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -Infinity), f = typeof c == "number" && c <= (o ?? Infinity), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : zg(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, g_ = (e, t, n, r) => {
	n.type = "boolean";
}, __ = (e, t, n, r) => {
	n.not = {};
}, v_ = (e, t, n, r) => {
	let i = e._zod.def, a = Uu(i.entries);
	a.length === 0 ? n.not = {} : (a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), n.enum = a);
}, y_ = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (zg(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (zg(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, b_ = (e, t, n, r) => {
	zg(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, x_ = (e, t, n, r) => {
	zg(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, S_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = u_(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = Bg(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function C_(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? C_(t.out) : t.type === "catch" ? C_(t.innerType) : e._zod.optin;
}
var w_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && zg(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) Zu(i.properties, e, Bg(o[e], t, {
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
		(t.io === "input" ? C_(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = Bg(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, T_ = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => Bg(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, E_ = (e, t, n, r) => {
	let i = e._zod.def, a = Bg(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = Bg(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
};
function D_(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = D_(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => D_(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? up : lp).source)), p;
}
var O_ = /* @__PURE__ */ new WeakMap();
function k_(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of O_.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = D_(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var A_ = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = u_(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = Bg(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) Zu(i.patternProperties, p_(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = Bg(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = O_.get(t);
			n || (n = [], O_.set(t, n), t.deferred.push(() => k_(t))), n.push(e);
		}
		i.additionalProperties = Bg(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && C_(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, j_ = (e, t, n, r) => {
	let i = e._zod.def, a = Bg(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, M_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, N_ = Symbol();
function P_(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (zg(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), N_) : JSON.parse(o);
}
var F_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = P_(i.defaultValue, e, t, n, r);
	o !== N_ && (n.default = o);
}, I_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = P_(i.defaultValue, e, t, n, r);
	o !== N_ && (n._prefault = o);
}, L_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		zg(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, R_ = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	Bg(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, z_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, B_ = (e, t, n, r) => {
	let i = e._zod.def;
	Bg(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, V_ = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function H_(e, t, n) {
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
var U_ = /*@__PURE__*/ G("ZodError", (e, t) => {
	ff.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	V_.has(n) || (V_.add(n), H_(n, "format", (e) => (t) => hf(e, t)), H_(n, "flatten", (e) => (t) => mf(e, t)), H_(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, Gu, 2);
	}), H_(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, Gu, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), W_ = /* @__PURE__ */ _f(U_), G_ = /* @__PURE__ */ vf(U_), K_ = /* @__PURE__ */ yf(U_), q_ = /* @__PURE__ */ xf(U_), J_ = /* @__PURE__ */ Df(U_), Y_ = /* @__PURE__ */ Of(U_), X_ = /* @__PURE__ */ kf(U_), Z_ = /* @__PURE__ */ Af(U_), Q_ = /* @__PURE__ */ jf(U_), $_ = /* @__PURE__ */ Mf(U_), ev = /* @__PURE__ */ Nf(U_), tv = /* @__PURE__ */ Pf(U_);
// node_modules/zod/v4/classic/schemas.js
function nv() {
	af.localeError || of(kh());
}
function rv() {
	af.memoizer || of({ memoizer: Eh() });
}
var J = /*@__PURE__*/ G("ZodType", (e, t) => (nv(), K.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(id(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return md(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(by(e, t));
	},
	superRefine(e, t) {
		return this.check(xy(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ Dg(e));
	},
	optional() {
		return ny(this);
	},
	exactOptional() {
		return iy(this);
	},
	nullable() {
		return oy(this);
	},
	nullish() {
		return ny(oy(this));
	},
	nonoptional(e) {
		return fy(this, e);
	},
	array() {
		return Q(this);
	},
	or(e) {
		return Uv([this, e]);
	},
	and(e) {
		return qv(this, e);
	},
	transform(e) {
		return gy(this, ey(e));
	},
	default(e) {
		return cy(this, e);
	},
	prefault(e) {
		return uy(this, e);
	},
	catch(e) {
		return my(this, e);
	},
	pipe(e) {
		return gy(this, e);
	},
	readonly() {
		return vy(this);
	},
	describe(e) {
		let t = this.clone();
		return Nh.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Nh.get(this);
		let t = this.clone();
		return Nh.add(t, e[0]), t;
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
		return Hd(this, "~standard", {
			...Ip(this),
			jsonSchema: {
				input: Qg(this, "input"),
				output: Qg(this, "output")
			}
		});
	},
	set "~standard"(e) {
		Vd(this, "~standard", e);
	},
	parse: function e(t, n) {
		return W_(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await G_(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return K_(this, e, t);
	},
	async safeParseAsync(e, t) {
		return q_(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		Vd(this, "spa", e);
	},
	validate(e, t) {
		return wf(this, e, t);
	},
	validateAsync(e, t) {
		return Ef(this, e, t);
	},
	encode: function e(t, n) {
		return J_(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return Y_(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await X_(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await Z_(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return Q_(this, e, t);
	},
	safeDecode(e, t) {
		return $_(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return ev(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return tv(this, e, t);
	},
	toJSONSchema(e) {
		return Zg(this, {})(e);
	},
	get description() {
		return Nh.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), iv = /*@__PURE__*/ G("_ZodString", (e, t) => {
	Lp.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => m_(e, t, n, r);
}, /*@__PURE__*/ Ud({
	format: (e) => u_(e).format ?? null,
	minLength: (e) => u_(e).minimum ?? null,
	maxLength: (e) => u_(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ xg(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ wg(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Tg(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Eg(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ yg(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ vg(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ bg(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ yg(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ Sg(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Cg(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ kg());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Og(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ Ag());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ jg());
	},
	slugify() {
		return this.check(/* @__PURE__ */ Mg());
	}
})), av = /*@__PURE__*/ G("ZodString", (e, t) => {
	Lp.init(e, t), iv.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Ih(uv, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Hh(pv, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ rg(Ov, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ Uh(mv, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ Lh(dv, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Rh(fv, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ zh(fv, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Bh(fv, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ Vh(fv, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ Wh(hv, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ Gh(gv, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ Kh(_v, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ qh(vv, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ eg(Tv, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ tg(Ev, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ Jh(yv, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ Yh(bv, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ Xh(xv, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ Zh(Sv, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ Qh(Cv, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ $h(wv, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ ng(Dv, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ ig(ov, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ ag(sv, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ og(cv, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ sg(lv, e));
	}
});
function Y(e) {
	return /* @__PURE__ */ Fh(av, e);
}
var X = /*@__PURE__*/ G("ZodStringFormat", (e, t) => {
	q.init(e, t), iv.init(e, t);
}), ov = /*@__PURE__*/ G("ZodISODateTime", (e, t) => {
	nm.init(e, t), X.init(e, t);
}), sv = /*@__PURE__*/ G("ZodISODate", (e, t) => {
	rm.init(e, t), X.init(e, t);
}), cv = /*@__PURE__*/ G("ZodISOTime", (e, t) => {
	im.init(e, t), X.init(e, t);
}), lv = /*@__PURE__*/ G("ZodISODuration", (e, t) => {
	am.init(e, t), X.init(e, t);
}), uv = /*@__PURE__*/ G("ZodEmail", (e, t) => {
	Bp.init(e, t), X.init(e, t);
}), dv = /*@__PURE__*/ G("ZodGUID", (e, t) => {
	Rp.init(e, t), X.init(e, t);
}), fv = /*@__PURE__*/ G("ZodUUID", (e, t) => {
	zp.init(e, t), X.init(e, t);
}), pv = /*@__PURE__*/ G("ZodURL", (e, t) => {
	Jp.init(e, t), X.init(e, t);
}), mv = /*@__PURE__*/ G("ZodEmoji", (e, t) => {
	Yp.init(e, t), X.init(e, t);
}), hv = /*@__PURE__*/ G("ZodNanoID", (e, t) => {
	Xp.init(e, t), X.init(e, t);
}), gv = /*@__PURE__*/ G("ZodCUID", (e, t) => {
	Zp.init(e, t), X.init(e, t);
}), _v = /*@__PURE__*/ G("ZodCUID2", (e, t) => {
	Qp.init(e, t), X.init(e, t);
}), vv = /*@__PURE__*/ G("ZodULID", (e, t) => {
	$p.init(e, t), X.init(e, t);
}), yv = /*@__PURE__*/ G("ZodXID", (e, t) => {
	em.init(e, t), X.init(e, t);
}), bv = /*@__PURE__*/ G("ZodKSUID", (e, t) => {
	tm.init(e, t), X.init(e, t);
}), xv = /*@__PURE__*/ G("ZodIPv4", (e, t) => {
	om.init(e, t), X.init(e, t);
}), Sv = /*@__PURE__*/ G("ZodIPv6", (e, t) => {
	lm.init(e, t), X.init(e, t);
}), Cv = /*@__PURE__*/ G("ZodCIDRv4", (e, t) => {
	um.init(e, t), X.init(e, t);
}), wv = /*@__PURE__*/ G("ZodCIDRv6", (e, t) => {
	fm.init(e, t), X.init(e, t);
}), Tv = /*@__PURE__*/ G("ZodBase64", (e, t) => {
	hm.init(e, t), X.init(e, t);
}), Ev = /*@__PURE__*/ G("ZodBase64URL", (e, t) => {
	vm.init(e, t), X.init(e, t);
}), Dv = /*@__PURE__*/ G("ZodE164", (e, t) => {
	ym.init(e, t), X.init(e, t);
}), Ov = /*@__PURE__*/ G("ZodJWT", (e, t) => {
	xm.init(e, t), X.init(e, t);
}), kv = /*@__PURE__*/ G("ZodNumber", (e, t) => {
	Sm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => h_(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Ud({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = u_(e);
		return Math.max(t ?? -Infinity, n ?? -Infinity);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = u_(e);
		return Math.min(t ?? Infinity, n ?? Infinity);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = u_(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => u_(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ hg(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ gg(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ gg(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ pg(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ mg(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ mg(e, t));
	},
	int(e) {
		return this.check(jv(e));
	},
	safe(e) {
		return this.check(jv(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ hg(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ gg(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ pg(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ mg(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ _g(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ _g(e, t));
	},
	finite() {
		return this;
	}
}));
function Z(e) {
	return /* @__PURE__ */ cg(kv, e);
}
var Av = /*@__PURE__*/ G("ZodNumberFormat", (e, t) => {
	Cm.init(e, t), kv.init(e, t);
});
function jv(e) {
	return /* @__PURE__ */ lg(Av, e);
}
var Mv = /*@__PURE__*/ G("ZodBoolean", (e, t) => {
	wm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => g_(e, t, n, r);
});
function Nv(e) {
	return /* @__PURE__ */ ug(Mv, e);
}
var Pv = /*@__PURE__*/ G("ZodUnknown", (e, t) => {
	Tm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Fv() {
	return /* @__PURE__ */ dg(Pv);
}
var Iv = /*@__PURE__*/ G("ZodNever", (e, t) => {
	Em.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => __(e, t, n, r);
});
function Lv(e) {
	return /* @__PURE__ */ fg(Iv, e);
}
var Rv = /*@__PURE__*/ G("ZodArray", (e, t) => {
	rv(), Am.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => S_(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ yg(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ yg(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ vg(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ bg(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function Q(e, t) {
	return /* @__PURE__ */ Ng(Rv, e, t);
}
var zv = /*@__PURE__*/ G("ZodObject", (e, t) => {
	rv(), Im.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => w_(e, t, n, r), Yd(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return Xv(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(id(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(id(this._zod.def, { catchall: Fv() }));
	},
	loose() {
		return this.clone(id(this._zod.def, { catchall: Fv() }));
	},
	strict() {
		return this.clone(id(this._zod.def, { catchall: Lv() }));
	},
	strip() {
		return this.clone(id(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return Sd(this, e);
	},
	safeExtend(e) {
		return wd(this, e);
	},
	merge(e) {
		return Td(this, e);
	},
	pick(e) {
		return yd(this, e);
	},
	omit(e) {
		return xd(this, e);
	},
	partial(...e) {
		return Ed(ty, this, e[0]);
	},
	exactPartial(...e) {
		return Ed(ry, this, e[0], "exactPartial");
	},
	required(...e) {
		return Dd(dy, this, e[0]);
	}
});
function Bv(e, t) {
	return new zv({
		type: "object",
		shape: e ?? {},
		...U(t)
	});
}
function Vv(e, t) {
	return new zv({
		type: "object",
		shape: e,
		catchall: Fv(),
		...U(t)
	});
}
var Hv = /*@__PURE__*/ G("ZodUnion", (e, t) => {
	Rm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => T_(e, t, n, r), e.options = t.options;
});
function Uv(e, t) {
	return new Hv({
		type: "union",
		options: e,
		...U(t)
	});
}
var Wv = /*@__PURE__*/ G("ZodDiscriminatedUnion", (e, t) => {
	Hv.init(e, t), Bm.init(e, t);
});
function Gv(e, t, n) {
	return new Wv({
		type: "union",
		options: t,
		discriminator: e,
		...U(n)
	});
}
var Kv = /*@__PURE__*/ G("ZodIntersection", (e, t) => {
	Vm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => E_(e, t, n, r);
});
function qv(e, t) {
	return new Kv({
		type: "intersection",
		left: e,
		right: t
	});
}
var Jv = /*@__PURE__*/ G("ZodRecord", (e, t) => {
	rv(), Wm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => A_(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function $(e, t, n) {
	return !t || !t._zod ? new Jv({
		type: "record",
		keyType: Y(),
		valueType: e,
		...U(t)
	}) : new Jv({
		type: "record",
		keyType: e,
		valueType: t,
		...U(n)
	});
}
var Yv = /*@__PURE__*/ G("ZodEnum", (e, t) => {
	Gm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => v_(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new Yv({
			...t,
			checks: [],
			...U(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new Yv({
			...t,
			checks: [],
			...U(r),
			entries: i
		});
	};
});
function Xv(e, t) {
	return new Yv({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...U(t)
	});
}
var Zv = /*@__PURE__*/ G("ZodLiteral", (e, t) => {
	Km.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => y_(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function Qv(e, t) {
	return new Zv({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...U(t)
	});
}
var $v = /*@__PURE__*/ G("ZodTransform", (e, t) => {
	rv(), qm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => x_(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new rf(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(zd(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(zd(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function ey(e) {
	return new $v({
		type: "transform",
		transform: e
	});
}
var ty = /*@__PURE__*/ G("ZodOptional", (e, t) => {
	Ym.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => B_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ny(e) {
	return new ty({
		type: "optional",
		innerType: e
	});
}
var ry = /*@__PURE__*/ G("ZodExactOptional", (e, t) => {
	Xm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => B_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function iy(e) {
	return new ry({
		type: "optional",
		innerType: e
	});
}
var ay = /*@__PURE__*/ G("ZodNullable", (e, t) => {
	Zm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => j_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function oy(e) {
	return new ay({
		type: "nullable",
		innerType: e
	});
}
var sy = /*@__PURE__*/ G("ZodDefault", (e, t) => {
	Qm.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => F_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function cy(e, t) {
	return new sy({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : dd(t);
		}
	});
}
var ly = /*@__PURE__*/ G("ZodPrefault", (e, t) => {
	eh.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => I_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function uy(e, t) {
	return new ly({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : dd(t);
		}
	});
}
var dy = /*@__PURE__*/ G("ZodNonOptional", (e, t) => {
	th.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => M_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function fy(e, t) {
	return new dy({
		type: "nonoptional",
		innerType: e,
		...U(t)
	});
}
var py = /*@__PURE__*/ G("ZodCatch", (e, t) => {
	ih.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => L_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function my(e, t) {
	return new py({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : Zd(t)
	});
}
var hy = /*@__PURE__*/ G("ZodPipe", (e, t) => {
	ah.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => R_(e, t, n, r), e.in = t.in, e.out = t.out;
});
function gy(e, t) {
	return new hy({
		type: "pipe",
		in: e,
		out: t
	});
}
var _y = /*@__PURE__*/ G("ZodReadonly", (e, t) => {
	sh.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => z_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function vy(e) {
	return new _y({
		type: "readonly",
		innerType: e
	});
}
var yy = /*@__PURE__*/ G("ZodCustom", (e, t) => {
	lh.init(e, t), J.init(e, t), e._zod.processJSONSchema = (t, n, r) => b_(e, t, n, r);
});
function by(e, t = {}) {
	return /* @__PURE__ */ Pg(yy, e, t);
}
function xy(e, t) {
	return /* @__PURE__ */ Fg(e, t);
}
// src/schemas/common.ts
var Sy = {
	workspace: 14,
	save: 14
}, Cy = Y().regex(/^[a-z0-9][a-z0-9-]*$/, "必须是小写字母、数字与短横线").max(64);
Y().regex(/^\d+\.\d+\.\d+$/, "必须是 x.y.z 形式的版本号");
var wy = Z().int().nonnegative(), Ty = Vv({}), Ey = Bv({
	ownerKey: Y().min(1),
	ownerLabel: Y(),
	ruleId: Cy,
	currentSaveId: Y().nullable(),
	campaignId: Y().optional(),
	data: Ty,
	savedHash: Y(),
	schemaVersion: Z().int(),
	updatedAt: wy
}), Dy = Bv({
	partyNames: Q(Y()).default([]),
	partyCount: Z().int().nonnegative().default(0),
	location: Y().optional(),
	round: Z().int().optional()
}), Oy = Xv([
	"读档前",
	"新存档前",
	"切换规则前",
	"恢复备份前",
	"改动模组前",
	"迁移前"
]), ky = Bv({
	id: Y().min(1),
	ownerKey: Y().min(1),
	ownerLabel: Y(),
	ruleId: Cy,
	name: Y().min(1).max(80),
	note: Y().max(400).default(""),
	kind: Xv(["manual", "auto"]),
	autoReason: Oy.optional(),
	branchedFrom: Y().optional(),
	campaignId: Y().optional(),
	createdAt: wy,
	updatedAt: wy,
	deletedAt: wy.optional(),
	summary: Dy,
	snapshot: Ty,
	hash: Y(),
	schemaVersion: Z().int()
}), Ay = Bv({
	groupBy: Y().min(1).default("group"),
	collapsed: Q(Y()).default([]),
	skipImportPreview: Nv().default(!1),
	skipRemovePrompt: Nv().default(!1),
	skipDependencyPrompt: Nv().default(!1),
	lang: Y().min(1).default("cn"),
	overrideLevel: Xv([
		"campaign",
		"rule",
		"global"
	]).default("campaign")
}), jy = Bv({
	reminderDays: Z().int().nonnegative().default(7),
	reminderSaves: Z().int().nonnegative().default(10),
	skipAutoSaveOnLoad: Nv().default(!1),
	undoLimit: Z().int().min(1).max(500).default(50),
	library: Ay.default(() => Ay.parse({}))
}), My = Bv({
	lastExportAt: wy.nullable().default(null),
	savesSinceExport: Z().int().nonnegative().default(0),
	persistRequested: Nv().default(!1),
	persistGranted: Nv().default(!1)
}), Ny = 864e5;
function Py(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.ceil(e / 1024)} KB` : `${(e / 1024 / 1024).toFixed(1)} MB`;
}
function Fy(e, t, n, r) {
	let i = r === void 0 ? "" : ` · 约 ${Py(r)}`;
	if (e.lastExportAt === null) return {
		kind: "never",
		daysSince: null,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: `还没有导出过备份${i}`
	};
	let a = Math.max(0, Math.floor((n - e.lastExportAt) / Ny)), o = t.reminderDays > 0 && a >= t.reminderDays || t.reminderSaves > 0 && e.savesSinceExport >= t.reminderSaves, s = a === 0 ? "今天" : `${a} 天前`, c = (o ? `建议导出备份 · 上次完整备份：${s}，之后保存 ${e.savesSinceExport} 次` : `上次完整备份：${s} · 之后保存 ${e.savesSinceExport} 次`) + i;
	return {
		kind: o ? "due" : "ok",
		daysSince: a,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: c
	};
}
async function Iy(e) {
	return My.parse(await e.getMeta("backup") ?? {});
}
async function Ly(e) {
	return jy.parse(await e.getMeta("settings") ?? {});
}
async function Ry(e, t) {
	let n = await Iy(e);
	await e.setMeta("backup", {
		...n,
		lastExportAt: t,
		savesSinceExport: 0
	});
}
async function zy(e, t = globalThis.navigator?.storage) {
	let n = await Iy(e);
	if (n.persistRequested) return n;
	let r = t?.persist ? await t.persist() : !1, i = {
		...n,
		persistRequested: !0,
		persistGranted: r
	};
	return await e.setMeta("backup", i), i;
}
// src/library/prefetch.ts
var By = (e) => e instanceof Error ? e.message : String(e), Vy = class {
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
				e.errors.push(`${n}：${By(t)}`);
			}
		}
		for (let n of t.filter((e) => e.kind === "official")) {
			let t = `文件清单（${n.id}）`;
			try {
				if (await this.deps.files.cachedFileList(n)) {
					e.cached.push(t);
					continue;
				}
				await this.deps.files.fileList(n), e.fetched.push(t);
			} catch (n) {
				e.errors.push(`${t}：${By(n)}`);
			}
		}
		return e;
	}
};
function Hy(e = globalThis) {
	return e.__TRPG_PREFETCH__ === void 0 ? !e.navigator?.webdriver && e.navigator?.onLine !== !1 : e.__TRPG_PREFETCH__;
}
function Uy(e, { delayMs: t = 3e3, allowed: n = Hy() } = {}) {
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
var Wy = [i("cn-official").codeSet], Gy = Bv({
	kind: Y().min(1),
	set: Y().min(1),
	prop: Y().min(1),
	hash: Y().min(1),
	label: Y().optional(),
	author: Y().optional(),
	itemId: Y().optional()
}), Ky = Bv({
	rule: Y().min(1),
	codeSet: Y().min(1),
	scopes: Q(Y()).default([]),
	include: Q(Y()).default([]),
	exclude: Q(Y()).default([]),
	choices: $(Y(), Y()).default({})
}), qy = Bv({
	actor: $(Y(), Fv()).default({}),
	items: $(Y(), $(Y(), Fv())).default({}),
	effects: $(Y(), $(Y(), Fv())).default({}),
	itemAdded: Q($(Y(), Fv())).default([]),
	itemRemoved: Q(Y()).default([]),
	effectAdded: Q($(Y(), Fv())).default([]),
	effectRemoved: Q(Y()).default([])
}), Jy = Bv({
	ref: Y().min(1),
	advancement: Y().min(1).optional(),
	level: Z().int().optional(),
	part: Y().min(1).optional(),
	effect: Y().min(1).optional(),
	change: Z().int().nonnegative().optional(),
	label: Y().optional()
}), Yy = Bv({
	id: Y().min(1),
	name: Y(),
	seed: Y().default(""),
	refs: Q(Gy).default([]),
	choices: $(Y(), Fv()).default({}),
	state: qy.default({
		actor: {},
		items: {},
		effects: {},
		itemAdded: [],
		itemRemoved: [],
		effectAdded: [],
		effectRemoved: []
	}),
	adjustments: $(Y(), Fv()).default({}),
	off: Q(Jy).default([]),
	dice: Q(Z().int()).default([]),
	doc: $(Y(), Fv()).optional(),
	legacy: Nv().default(!1),
	legacyState: $(Y(), Fv()).optional()
}), Xy = Bv({
	official: Y().default(""),
	kernelFiles: Y().optional(),
	brews: $(Y(), Y()).default({})
});
Bv({
	action: Xv([
		"create",
		"update",
		"delete"
	]),
	type: Y().min(1),
	pack: Y().nullable().default(null),
	parentUuid: Y().nullable().default(null),
	data: Fv()
});
var Zy = Bv({
	at: Z().int().nonnegative(),
	revision: Z().int().nonnegative(),
	actorIds: Q(Y()),
	before: $(Y(), Fv()),
	combatBefore: $(Y(), Fv()).optional()
}), Qy = Bv({
	target: Gy,
	house: Gy,
	digest: Y()
}), $y = Bv({
	id: Y().min(1),
	actorId: Y().min(1),
	name: Y().optional(),
	initiative: Z().nullable().default(null),
	defeated: Nv().default(!1),
	hidden: Nv().default(!1)
}), eb = Bv({
	id: Y().nullable().default(null),
	name: Y().default(""),
	round: Z().int().nonnegative().default(0),
	turn: Z().int().nullable().default(null),
	active: Nv().default(!1),
	combatants: Q($y).default([])
}), tb = Bv({
	rule: Y().min(1),
	kernelVersion: Z().int().nonnegative(),
	library: Ky,
	dataVersion: Xy.default({
		official: "",
		brews: {}
	}),
	overrides: Q(Qy).default([]),
	actors: Q(Yy).default([]),
	bases: $(Y(), $(Y(), Fv())).default({}),
	combat: eb.default({
		id: null,
		name: "",
		round: 0,
		turn: null,
		active: !1,
		combatants: []
	}),
	revision: Z().int().nonnegative().default(0),
	undo: Q(Zy).default([]),
	legacy: Nv().default(!1)
});
// src/core/snapshot-hash.ts
function nb(e) {
	return l({ d: e });
}
// src/core/map/sources/records.ts
var rb = "$deleted", ib = (e, t) => JSON.stringify([e, t]);
function ab(e) {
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
var ob = Vv({
	hash: Y().min(1),
	name: Y(),
	path: Y().min(1),
	size: Z(),
	mime: Y(),
	asset: Y()
}), sb = Gv("kind", [
	Vv({ kind: Qv("asset") }),
	Vv({
		kind: Qv("url"),
		url: Y().min(1),
		auth: Vv({ ref: Y().min(1) }).optional()
	}),
	Vv({
		kind: Qv("service"),
		protocol: Y().min(1),
		url: Y().min(1),
		auth: Vv({ ref: Y().min(1) }).optional(),
		options: $(Y(), Fv()).optional()
	}),
	Vv({
		kind: Qv("library"),
		pack: Y().min(1),
		ref: Y().min(1)
	})
]), cb = Vv({
	id: Y().min(1),
	location: sb.optional(),
	reader: Y().min(1),
	entry: Y().min(1),
	deps: Q(Y()),
	open: $(Y(), Fv()),
	uses: Q(Vv({
		as: Xv([
			"base",
			"data",
			"notes"
		]),
		scene: Y().optional(),
		level: Y().optional(),
		view: $(Y(), Vv({})).optional()
	})),
	view: $(Y(), Vv({})),
	name: Y(),
	batch: Y().min(1),
	files: Q(ob),
	parent: Y().optional(),
	edits: $(Y(), Vv({})).optional(),
	lost: $(Y(), Vv({ name: Y() })).optional()
}), lb = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function ub(e) {
	let t = lb(e) && Array.isArray(e.sources) ? e.sources : [], n = [], r = [];
	return t.forEach((e, t) => {
		let i = cb.safeParse(e);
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
function db(e, t) {
	let n = e.filter((e) => e.batch === t), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let t of e.files) r.has(t.path) || r.set(t.path, t);
	return {
		files: [...r.values()],
		sources: n
	};
}
function fb(e, t, n, r = {}) {
	let i = /* @__PURE__ */ new Set([e.entry, ...e.deps]), a = t.filter((e) => i.has(e.path));
	if (a.length !== i.size) throw Error(`「${e.entry}」用到的原件不全`);
	let o = e.entry.split("/"), s = c(e.reader).nameFrom === "folder" && o.length > 1 ? o[o.length - 2] : o.pop();
	return {
		...e,
		name: r.name ?? s ?? e.entry,
		batch: n,
		files: a,
		...r.parent ? { parent: r.parent } : {}
	};
}
var pb = (e, t, n, r) => e.filter((e) => e.uses.some((e) => e.scene === t && (!e.level || e.level === n) && (!r || e.as === r))), mb = (e) => `${e.as}:${e.scene ?? ""}:${e.level ?? ""}`, hb = (e, t) => e.uses.find((e) => mb(e) === t);
function gb(e, t) {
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
function _b(e, t, n) {
	let r = n ? hb(e, n)?.view?.[t] : void 0;
	return {
		...e.view[t] ?? {},
		...r ?? {}
	};
}
var vb = (e) => lb(e) && Array.isArray(e.sources) ? e.sources : [], yb = (e, t) => ({
	...lb(e) ? e : {},
	sources: t
}), bb = (e) => lb(e) && typeof e.id == "string" ? e.id : null;
function xb(e, t) {
	let n = t.filter((e) => !e.uses.length);
	if (n.length) throw Error(`来源没挂到任何地图上、也没进笔记库，不能存：${n.map((e) => e.name).join("、")}`);
	let r = [...vb(e)];
	for (let e of t) {
		let t = r.findIndex((t) => bb(t) === e.id);
		t >= 0 ? r[t] = e : r.push(e);
	}
	return yb(e, r);
}
function Sb(e, t, n) {
	let r = !1, i = vb(e).map((e) => bb(e) === t ? (r = !0, n(e)) : e);
	if (!r) throw Error(`找不到来源：${t}`);
	return yb(e, i);
}
function Cb(e, t) {
	let n = [];
	for (let r of vb(e)) {
		if (!lb(r) || !Array.isArray(r.uses)) {
			n.push(r);
			continue;
		}
		let e = r.uses.filter((e) => e.scene !== t);
		e.length === r.uses.length ? n.push(r) : e.length && n.push({
			...r,
			uses: e
		});
	}
	return yb(e, n);
}
function wb(e, t, n, r) {
	let i = [];
	for (let a of vb(e)) {
		if (!lb(a) || !Array.isArray(a.uses) || r.has(bb(a) ?? "")) {
			i.push(a);
			continue;
		}
		let e = a.uses.filter((e) => e.as !== "base" || e.scene !== t || e.level !== n);
		e.length === a.uses.length ? i.push(a) : e.length && i.push({
			...a,
			uses: e
		});
	}
	return yb(e, i);
}
function Tb(e, t, n) {
	let r = lb(e) ? e : {}, i = (e, t) => {
		let r = { ...e[t] ?? {} };
		for (let [e, t] of Object.entries(n)) t === void 0 ? delete r[e] : r[e] = t;
		Object.keys(r).length ? e[t] = r : delete e[t];
	}, a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(e.source, [...a.get(e.source) ?? [], e]);
	for (let [e, t] of a) r = Sb(r, e, (e) => {
		let n = { ...e.view }, r = e.uses.map((e) => ({
			...e,
			view: { ...e.view ?? {} }
		}));
		for (let a of t) {
			if (!a.use) {
				i(n, a.item);
				continue;
			}
			let t = r.find((e) => mb(e) === a.use);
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
var Eb = [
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
], Db = /\{(-?[a-z]+)\}/gi, Ob = (e) => new URL(e.replace(Db, (e, t) => `tpl${t.replace("-", "neg")}tpl`)), kb = (e) => e.replace(/tpl(neg)?([a-z]+)tpl/gi, (e, t, n) => `{${t ? "-" : ""}${n}}`);
function Ab(e) {
	let t;
	try {
		t = Ob(e);
	} catch {
		return [];
	}
	let n = [];
	for (let e of new Set(t.searchParams.keys())) {
		let t = Eb.find((t) => t.test.test(e));
		t && n.push({
			param: e,
			by: t.by
		});
	}
	let r = new URLSearchParams(t.hash.replace(/^#/, ""));
	for (let e of new Set(r.keys())) {
		let t = Eb.find((t) => t.test.test(e));
		t && !n.some((t) => t.param === e) && n.push({
			param: e,
			by: t.by
		});
	}
	return n;
}
function jb(e) {
	try {
		let t = Ob(e);
		return kb(`${t.protocol}//${t.host}${decodeURI(t.pathname)}`) + (t.search || t.hash ? "?…" : "");
	} catch {
		return "（不合法的地址）";
	}
}
function Mb(e) {
	return e.kind === "asset" ? "本机资产库" : e.kind === "library" ? `资料库「${e.pack}」的「${e.ref}」` : `${e.kind === "service" ? `在线服务（${e.protocol}）` : "在线文件"}「${jb(e.url)}」`;
}
function Nb(e) {
	if (e.kind !== "url" && e.kind !== "service") return;
	Pb(e.url);
	let t = Ab(e.url);
	if (t.length) throw Error(`地址「${jb(e.url)}」里带了临时授权或密钥（${t.map((e) => `${e.param}：${e.by}`).join("；")}），不能写进存档、书架或地图包；请改用本机凭据`);
}
function Pb(e) {
	let t;
	try {
		t = Ob(e);
	} catch {
		throw Error("地址不是合法网址");
	}
	if (t.protocol !== "https:" && t.protocol !== "http:") throw Error(`地址「${jb(e)}」不是 http / https`);
	if (t.username || t.password) throw Error(`地址「${jb(e)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`);
}
var Fb = /https?:\/\/[^\s"'<>()\\]+/gi;
function Ib(e) {
	if (!/https?:/i.test(e)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.matchAll(Fb)) Ab(n[0].replace(/&amp;/g, "&")).length && t.add(n[0]);
	return [...t];
}
function Lb(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		if (typeof e == "string") for (let n of Ib(e)) t.add(n);
		else if (Array.isArray(e)) for (let t of e) n(t);
		else if (e && typeof e == "object") for (let t of Object.values(e)) n(t);
	};
	return n(e), [...t];
}
function Rb(e, t) {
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
function zb(e) {
	let t = 0;
	for (; t < e.length && t < 64 && (e[t] === 32 || e[t] === 10 || e[t] === 13 || e[t] === 9 || e[t] === 239 || e[t] === 187 || e[t] === 191);) t++;
	let n = e[t];
	return n !== 123 && n !== 91 && n !== 60 && !(e.length && e.subarray(0, 512).every((e) => e === 9 || e === 10 || e === 13 || e >= 32 && e !== 127)) ? [] : Ib(new TextDecoder("utf-8", { fatal: !1 }).decode(e));
}
// src/core/map/data.ts
var Bb = "trpg-assistant", Vb = (e) => !!e && typeof e == "object" && !Array.isArray(e), Hb = Vv({
	_id: Y().min(1),
	name: Y(),
	sort: Z().optional(),
	background: Vv({ src: Y().nullable().optional() }).optional(),
	flags: $(Y(), Fv()).optional()
}), Ub = Vv({
	_id: Y().min(1),
	name: Y(),
	width: Z().optional(),
	height: Z().optional(),
	levels: Q(Fv()).optional(),
	initialLevel: Y().nullable().optional(),
	folder: Y().nullable().optional(),
	sort: Z().optional(),
	flags: $(Y(), Fv()).optional()
}), Wb = Vv({
	_id: Y().min(1),
	name: Y(),
	type: Y(),
	folder: Y().nullable().optional(),
	description: Y().nullable().optional(),
	sorting: Y().optional(),
	sort: Z().optional()
}), Gb = Vv({
	id: Y().min(1),
	name: Y().min(1),
	members: Q(Y().min(1)).min(1)
}), Kb = Vv({
	who: Y().min(1),
	at: Y().optional(),
	radius: Z().min(.001).max(.8).optional(),
	scene: Y().min(1),
	level: Y().optional(),
	point: Bv({
		x: Z(),
		y: Z()
	}).optional()
}), qb = [
	"scenes",
	"layers",
	"journal",
	"folders",
	"positions",
	"groups"
];
function Jb() {
	return {
		scenes: [],
		layers: [],
		journal: [],
		folders: [],
		positions: [],
		groups: []
	};
}
function Yb(e) {
	let t = [];
	if (e == null) return {
		block: Jb(),
		problems: t
	};
	if (!Vb(e)) return {
		block: Jb(),
		problems: ["map"]
	};
	let n = {
		...e,
		...Jb()
	};
	for (let r of qb) {
		let i = e[r];
		i !== void 0 && (Array.isArray(i) ? n[r] = i : t.push(`map.${r}`));
	}
	return {
		block: n,
		problems: t
	};
}
function Xb(e) {
	let { block: t, problems: n } = Yb(e), r = [];
	t.scenes.forEach((e, t) => {
		let i = Ub.safeParse(e);
		i.success ? r.push(i.data) : n.push(`map.scenes.${t}`);
	});
	let i = [];
	t.positions.forEach((e, t) => {
		let r = Kb.safeParse(e);
		r.success ? i.push(r.data) : n.push(`map.positions.${t}`);
	});
	let a = [];
	return t.folders.forEach((e, t) => {
		let r = Wb.safeParse(e);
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
function Zb(e) {
	let t = e?.flags?.[Bb];
	return Vb(t) ? t : {};
}
var Qb = (e) => {
	let t = Zb(e).parent;
	return typeof t == "string" && t ? t : null;
};
function $b(e) {
	let t = [];
	for (let n of e.levels ?? []) {
		let e = Hb.safeParse(n);
		e.success && t.push(e.data);
	}
	return t.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, t) => (e.l.sort ?? 0) - (t.l.sort ?? 0) || e.i - t.i).map((e) => e.l);
}
var ex = (e) => typeof e.background?.src == "string" && e.background.src ? e.background.src : null, tx = (e) => {
	let t = Zb(e).playerImage;
	return typeof t == "string" && t ? t : null;
}, nx = (e) => !!ex(e) || Vb(Zb(e).tiles), rx = (e) => !$b(e).some(nx);
function ix(e) {
	let t = $b(e);
	return t.find((t) => t._id === e.initialLevel) ?? t[0] ?? null;
}
var ax = "party", ox = "trpgDefaultAtlas", sx = "默认地图集";
function cx(e, t, n = 0) {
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
var lx = (e, t) => e.localeCompare(t, "zh-Hans-CN"), ux = (e) => (t, n) => e === "name" ? lx(t.name, n.name) : (t.sort ?? 0) - (n.sort ?? 0) || lx(t.name, n.name);
function dx(e) {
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
function fx(e, t = "name") {
	let n = dx(e), r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.id) ?? null;
		r.has(e) || r.set(e, []), r.get(e).push(t);
	}
	let i = ux(t), a = (e) => [...e].sort(i), o = (e, t) => a(r.get(e) ?? []).map((e) => ({
		item: e,
		depth: t,
		children: o(e.id, t + 1)
	}));
	return o(null, 0);
}
var px = (e) => ({
	id: e._id,
	parent: Qb(e),
	name: e.name,
	...typeof e.sort == "number" ? { sort: e.sort } : {},
	scene: e
}), mx = (e) => dx(e.map(px));
function hx(e, t = "name") {
	let n = (e) => ({
		scene: e.item.scene,
		depth: e.depth,
		children: e.children.map(n)
	});
	return fx(e.map(px), t).map(n);
}
function gx(e, t) {
	let n = mx(e), r = /* @__PURE__ */ new Set(), i = !0;
	for (; i;) {
		i = !1;
		for (let [e, a] of n) a && (a === t || r.has(a)) && !r.has(e) && (r.add(e), i = !0);
	}
	return r;
}
function _x(e, t, n = "name") {
	let r = (e) => {
		for (let n of e) {
			if (n.scene._id === t) return n;
			let e = r(n.children);
			if (e) return e;
		}
		return null;
	}, i = r(hx(e, n));
	return i ? Sx(i.children).map((e) => ({
		scene: e.scene,
		depth: e.depth - i.depth
	})) : [];
}
function vx(e, t, n) {
	return n === null ? !0 : n === t || !e.some((e) => e._id === n) ? !1 : !gx(e, t).has(n);
}
function yx(e, t) {
	let n = mx(e), r = new Map(e.map((e) => [e._id, e])), i = [], a = r.has(t) ? t : null;
	for (; a;) i.unshift(r.get(a)), a = n.get(a) ?? null;
	return i;
}
function bx(e, t, n) {
	let r = e.find((e) => e._id === n);
	if (!r) return null;
	let i = mx(e), a = i.get(n) ?? null;
	return {
		scene: r,
		newParent: a ? e.find((e) => e._id === a) ?? null : null,
		movedUp: e.filter((e) => i.get(e._id) === n),
		clearsPositions: t.filter((e) => e.scene === n).map((e) => e.who)
	};
}
function xx(e, t, n = "name") {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e) => {
		for (let t of e) i.push(t.scene), a(t.children);
	};
	return a(hx(e, n)), i.filter((e) => e.name.toLowerCase().includes(r));
}
function Sx(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push({
			scene: r.scene,
			depth: r.depth
		}), n(r.children);
	};
	return n(e), t;
}
var Cx = "放在集顶层（无上级）";
function wx(e, t, n = "name") {
	let r = e.find((e) => e._id === t), i = r ? Qb(r) : null, a = i && e.some((e) => e._id === i) ? i : null, o = gx(e, t);
	return [{
		id: null,
		name: Cx,
		depth: 0,
		why: a === null ? "当前上级" : ""
	}, ...Sx(hx(e, n)).map(({ scene: n, depth: r }) => ({
		id: n._id,
		name: n.name,
		depth: r,
		why: n._id === t ? "当前地图" : o.has(n._id) ? "不能挂到子地图下，会形成循环" : n._id === a ? "当前上级" : vx(e, t, n._id) ? "" : "不能选这张图"
	}))];
}
var Tx = (e, t) => wx(e, t).every((e) => !!e.why), Ex = (e) => !!e && typeof e == "object" && !Array.isArray(e), Dx = (e, t) => `src.${e}.${encodeURIComponent(mb(t))}.`;
function Ox(e) {
	let t = (t) => Array.isArray(e[t]) ? e[t].filter(Ex) : [], n = new Map(t("layers").map((e) => [String(e.id ?? e._id ?? ""), typeof e.scene == "string" ? e.scene : ""])), r = [];
	for (let e of t("sources")) for (let t of Array.isArray(e.uses) ? e.uses : []) Ex(t) && typeof t.scene == "string" && r.push([Dx(String(e.id ?? ""), t), t.scene]);
	return (e) => n.get(e) || r.find(([t]) => e.startsWith(t))?.[1] || null;
}
// src/core/map/refs.ts
var kx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Ax = (e) => typeof e == "string" ? e : "", jx = {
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
function Mx(e) {
	let t = Nx(e);
	return t && t.kind !== "ext" ? t : null;
}
function Nx(e) {
	if (!kx(e) || typeof e.kind != "string") return null;
	let t = jx[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = Ax(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	return n;
}
function Px(e) {
	return JSON.stringify([e.kind, ...(jx[e.kind] ?? []).map((t) => e[t])]);
}
function Fx(e, t) {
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
function Ix(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function Lx(e) {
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
	let i = jx[n];
	return !i || i.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...i.map((e, t) => [e, r[t]])]);
}
// src/core/map/note-links.ts
var Rx = (e) => !!e && typeof e == "object" && !Array.isArray(e), zx = (e) => typeof e == "string" ? e : "", Bx = (e) => JSON.stringify([
	Px(e.holder),
	e.note,
	e.page ?? null
]), Vx = (e) => JSON.stringify(e.type === "entity" ? [
	Px(e.holder),
	"entity",
	Px(e.to)
] : e.type === "asset" ? [
	Px(e.holder),
	"asset",
	e.use,
	e.src
] : [
	Px(e.holder),
	"url",
	e.url
]);
function Hx(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!Rx(r)) continue;
		let e = Mx(r.holder), i = zx(r.note);
		if (!e || !i) continue;
		let a = zx(r.page), o = {
			holder: e,
			note: i,
			...a ? { page: a } : {}
		}, s = Bx(o);
		t.has(s) || (t.add(s), n.push(o));
	}
	return n;
}
function Ux(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!Rx(r)) continue;
		let e = Mx(r.holder);
		if (!e) continue;
		let i = null;
		if (r.type === "entity") {
			let t = Nx(r.to);
			t && (i = {
				holder: e,
				type: "entity",
				to: t
			});
		} else if (r.type === "url") {
			let t = zx(r.url);
			/^https?:\/\//i.test(t) && (i = {
				holder: e,
				type: "url",
				url: t,
				...zx(r.title) ? { title: zx(r.title) } : {},
				...zx(r.id) ? { id: zx(r.id) } : {}
			});
		} else if (r.type === "asset") {
			let t = zx(r.src);
			/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(t) && (r.use === "reference" || r.use === "attachment") && (i = {
				holder: e,
				type: "asset",
				src: t,
				use: r.use,
				...zx(r.name) ? { name: zx(r.name) } : {},
				...zx(r.mime) ? { mime: zx(r.mime) } : {}
			});
		}
		if (!i) continue;
		let a = Vx(i);
		t.has(a) || (t.add(a), n.push(i));
	}
	return n;
}
function Wx(e, t, n) {
	let r = Px(t), i = e.filter((e) => e.note === n && Px(e.holder) === r);
	return i.length ? i.some((e) => !e.page) ? "whole" : i.map((e) => e.page) : null;
}
function Gx(e, t, n, r) {
	let i = Px(t), a = e.filter((e) => e.note !== n || Px(e.holder) !== i);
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
function Kx(e, t, n) {
	return e.filter((e) => Ix(e.holder, n) === t);
}
function qx(e, t) {
	return e.map((e) => ({
		...e,
		holder: Fx(e.holder, t),
		note: t.notes?.get(e.note) ?? e.note
	}));
}
function Jx(e, t) {
	return e.map((e) => ({
		...e,
		holder: Fx(e.holder, t),
		...e.type === "entity" ? { to: Fx(e.to, t) } : {}
	}));
}
function Yx(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Set();
	for (let e of t) {
		let i = JSON.stringify([Px(e.holder), e.note]);
		if (r.has(i) || (r.add(i), Wx(n, e.holder, e.note) !== null)) continue;
		let a = Wx(t, e.holder, e.note);
		n = Gx(n, e.holder, e.note, a === null ? null : a);
	}
	return n;
}
function Xx(e, t) {
	let n = new Set(e.map(Vx)), r = [...e];
	for (let e of t) {
		let t = Vx(e);
		n.has(t) || (n.add(t), r.push(e));
	}
	return r;
}
// src/core/map/ops.ts
var Zx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Qx = (e) => Zx(e) && typeof e._id == "string" ? e._id : null;
function $x(e, t) {
	return {
		...Zx(e) ? e : {},
		...t
	};
}
function eS(e, t, n) {
	let r = Zx(e.flags) ? e.flags : {}, i = { ...Zx(r["trpg-assistant"]) ? r[Bb] : {} };
	return n === void 0 ? delete i[t] : i[t] = n, {
		...e,
		flags: {
			...r,
			[Bb]: i
		}
	};
}
function tS(e, t) {
	let { block: n } = Yb(e);
	if (n.scenes.some((e) => Qx(e) === t._id)) throw Error(`地图编号重复：${t._id}`);
	return $x(e, { scenes: [...n.scenes, t] });
}
function nS(e, t) {
	let { block: n } = Yb(e), r = !1, i = n.scenes.map((e) => Qx(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图：${t._id}`);
	return $x(e, { scenes: i });
}
function rS(e, t) {
	let { block: n } = Yb(e);
	if (!n.scenes.find((e) => Qx(e) === t)) throw Error(`找不到地图：${t}`);
	let r = mx(Xb(e).view.scenes), i = r.get(t) ?? null, a = [], o = n.scenes.filter((e) => Qx(e) !== t).map((e) => {
		let n = Qx(e);
		return !n || r.get(n) !== t ? e : (a.push(n), eS(e, "parent", i ?? void 0));
	}), s = n.positions.filter((e) => !(Zx(e) && e.scene === t)), c = n.layers.filter((e) => !(Zx(e) && e.scene === t)), l = Ox(n), u = (e) => Ix(e, l) === t;
	return {
		map: Cb($x(e, {
			scenes: o,
			positions: s,
			layers: c,
			...Array.isArray(n.noteLinks) ? { noteLinks: Hx(n.noteLinks).filter((e) => !u(e.holder)) } : {},
			...Array.isArray(n.relLinks) ? { relLinks: Ux(n.relLinks).filter((e) => !u(e.holder)) } : {}
		}), t),
		movedUp: a
	};
}
function iS(e, t) {
	let n = mx(Xb(e).view.scenes), r = [], i = (e) => {
		for (let [t, a] of n) a === e && !r.includes(t) && (r.push(t), i(t));
	};
	return i(t), r;
}
function aS(e, t) {
	let n = [...iS(e, t).reverse(), t], r = Zx(e) ? e : {};
	for (let e of n) r = rS(r, e).map;
	return {
		map: r,
		removed: n
	};
}
function oS(e, t, n) {
	let { block: r } = Yb(e);
	return $x(e, { positions: [...r.positions.filter((e) => !(Zx(e) && e.who === t)), {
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
function sS(e, t) {
	let { block: n } = Yb(e);
	return $x(e, { positions: n.positions.filter((e) => !(Zx(e) && e.who === t)) });
}
function cS(e, t, n) {
	let { block: r } = Yb(e);
	return !t.length && !n.length ? $x(e, {}) : $x(e, { groups: [...r.groups.filter((e) => !(Zx(e) && typeof e.id == "string" && t.includes(e.id))), ...n] });
}
// src/core/map/atlas.ts
var lS = (e) => !!e && typeof e == "object" && !Array.isArray(e), uS = (e) => lS(e) && typeof e._id == "string" ? e._id : null, dS = (e, t) => ({
	...lS(e) ? e : {},
	...t
}), fS = (e) => e.folders.filter((e) => e.type === "Scene");
function pS(e, t = "manual") {
	let n = fS(e).filter((e) => !e.folder), r = (e, t) => e.name.localeCompare(t.name, "zh-Hans-CN");
	return [...n].sort(t === "name" ? r : (e, t) => (e.sort ?? 0) - (t.sort ?? 0) || r(e, t));
}
function mS(e, t) {
	if (!t) return null;
	let n = new Map(fS(e).map((e) => [e._id, e])), r = /* @__PURE__ */ new Set(), i = n.get(t);
	for (; i;) {
		if (r.has(i._id)) return null;
		if (r.add(i._id), !i.folder) return i._id;
		i = n.get(i.folder);
	}
	return null;
}
var hS = (e, t) => mS(e, t.folder);
function gS(e, t) {
	return e.scenes.filter((n) => hS(e, n) === t);
}
function _S(e, t) {
	return new Set(fS(e).filter((n) => mS(e, n._id) === t).map((e) => e._id));
}
function vS(e, t) {
	let n = new Map(e.filter((e) => e.type === "Scene").map((e) => [uS(e), e])), r = /* @__PURE__ */ new Set();
	for (let e of t) for (let t = e; typeof t == "string" && n.has(t) && !r.has(t); t = n.get(t).folder) r.add(t);
	return e.filter((e) => r.has(uS(e) ?? ""));
}
function yS(e, t) {
	let { block: n } = Yb(e);
	if (n.folders.some((e) => uS(e) === t._id)) throw Error(`地图集编号重复：${String(t._id)}`);
	return dS(e, { folders: [...n.folders, t] });
}
function bS(e, t) {
	let { block: n } = Yb(e), r = !1, i = n.folders.map((e) => uS(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图集：${String(t._id)}`);
	return dS(e, { folders: i });
}
function xS(e, t) {
	let { block: n } = Yb(e), r = [];
	return {
		map: dS(e, { scenes: n.scenes.map((e) => {
			let n = uS(e);
			if (!n || !lS(e)) return e;
			let i = t(e, n);
			return i ? (r.push(n), i) : e;
		}) }),
		changed: r
	};
}
function SS(e, t, n, r) {
	let i = Xb(e).view, a = i.scenes.find((e) => e._id === t);
	if (!a) throw Error(`找不到地图：${t}`);
	if (!pS(i).some((e) => e._id === n)) throw Error("目标地图集不存在");
	let o = gS(i, hS(i, a)), s = mx(o), c = s.get(t) ?? null, l = r ? gx(o, t) : /* @__PURE__ */ new Set(), u = gS(i, n), d = mx(u), f = Math.max(0, ...u.filter((e) => (d.get(e._id) ?? null) === null).map((e) => e.sort ?? 0)) + 100;
	return xS(e, (e, i) => i === t ? eS({
		...e,
		folder: n,
		sort: f
	}, "parent", void 0) : l.has(i) ? {
		...e,
		folder: n
	} : !r && s.get(i) === t ? eS(e, "parent", c ?? void 0) : null);
}
function CS(e, t) {
	let n = pS(e).find((e) => e._id === t);
	if (!n) return null;
	let r = gS(e, t), i = new Set(r.map((e) => e._id));
	return {
		atlas: n,
		scenes: r,
		clearsPositions: e.positions.filter((e) => i.has(e.scene)).map((e) => e.who)
	};
}
function wS(e, t, n) {
	let r = Xb(e).view;
	if (!pS(r).some((e) => e._id === t)) throw Error("找不到这个地图集");
	if (n !== null && (n === t || !pS(r).some((e) => e._id === n))) throw Error("要转去的地图集不存在");
	let i = _S(r, t), a = new Set(gS(r, t).map((e) => e._id)), { block: o } = Yb(e), s = o.folders.filter((e) => {
		let t = uS(e);
		return !t || !i.has(t);
	});
	if (n !== null) return xS(dS(e, { folders: s }), (e, t) => a.has(t) ? {
		...e,
		folder: n
	} : null);
	let c = dS(e, {
		folders: s,
		scenes: o.scenes.filter((e) => {
			let t = uS(e);
			return !t || !a.has(t);
		}),
		positions: o.positions.filter((e) => !(lS(e) && typeof e.scene == "string" && a.has(e.scene))),
		layers: o.layers.filter((e) => !(lS(e) && typeof e.scene == "string" && a.has(e.scene)))
	});
	for (let e of a) c = Cb(c, e);
	return {
		map: c,
		changed: []
	};
}
function TS(e, t) {
	if (!lS(e) || !Array.isArray(e.scenes) || !e.scenes.filter((e) => lS(e) && !e.folder).length) return e;
	let n = Array.isArray(e.folders) ? e.folders : [], r = String(t._id), i = n.some((e) => uS(e) === r);
	return {
		...e,
		folders: i ? n : [...n, t],
		scenes: e.scenes.map((e) => lS(e) && !e.folder ? {
			...e,
			folder: r
		} : e)
	};
}
// src/core/migrate.ts
var ES = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function DS(e, t) {
	let n = ES(e[t]) ? e[t] : null, r = n && ES(n.kernel) ? n.kernel : null;
	if (!n || !r) return e;
	let i = Array.isArray(r.actors) ? r.actors : [], a = r.legacy === !0, o = i.map((e) => {
		if (!ES(e)) return e;
		let t = e.state;
		return !ES(t) || !(Array.isArray(t.items) || Array.isArray(t.effects) || Array.isArray(t.actor)) ? e : (a = !0, {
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
function OS(e, t) {
	let n = ES(e[t]) ? e[t] : null, r = n && ES(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => ES(e) ? {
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
function kS(e, t) {
	let n = ES(e[t]) ? e[t] : null, r = n && ES(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => {
		if (!ES(e) || !ES(e.state) || !Array.isArray(e.refs)) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.refs) ES(n) && typeof n.itemId == "string" && typeof n.kind == "string" && typeof n.hash == "string" && t.set(n.itemId, `ref:${n.kind}|${n.hash}`);
		if (!t.size) return e;
		let n = e.state, r = ES(n.items) ? n.items : {}, i = {};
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
function AS(e, t) {
	let n = e[t];
	if (!ES(n) || !ES(n.map)) return e;
	let r = TS(n.map, cx(ox, sx));
	if (r === n.map) return e;
	let i = {
		...n,
		map: r
	}, a = t === "data" && typeof e.savedHash == "string" && e.savedHash === nb(n);
	return {
		...e,
		[t]: i,
		...a ? { savedHash: nb(i) } : {}
	};
}
var jS = {
	workspace: {
		4: (e) => e,
		5: (e) => DS(e, "data"),
		6: (e) => OS(e, "data"),
		7: (e) => kS(e, "data"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => AS(e, "data"),
		12: (e) => e,
		13: (e) => e
	},
	save: {
		4: (e) => e,
		5: (e) => DS(e, "snapshot"),
		6: (e) => OS(e, "snapshot"),
		7: (e) => kS(e, "snapshot"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => AS(e, "snapshot"),
		12: (e) => e,
		13: (e) => e
	}
}, MS = "这个存档由更新版本的扩展创建，请先更新扩展";
function NS(e, t, n = {}) {
	let r = n.current ?? Sy[e], i = n.migrations ?? jS[e], a = Number(t.schemaVersion);
	if (!Number.isInteger(a) || a < 0) throw new o("E_BAD_VERSION", "文件内容损坏：缺少有效的版本号");
	if (a > r) throw new o("E_NEWER_DATA", MS, {
		kind: e,
		version: a,
		current: r
	});
	if (!n.migrations && a < 4) throw new o("E_OLD_DATA", "这是旧版扩展的存档（旧扩展包格式），新版不再读取", {
		kind: e,
		version: a
	});
	let s = t;
	for (; a < r;) {
		let t = i[a];
		if (!t) throw new o("E_BAD_VERSION", `无法升级版本 ${a} 的数据`, {
			kind: e,
			version: a
		});
		s = {
			...t(s),
			schemaVersion: a + 1
		}, a += 1;
	}
	return s;
}
// src/core/saves/helpers.ts
function PS(e) {
	return nb(e);
}
function FS(e) {
	return e.savedHash !== PS(e.data);
}
function IS(e, t) {
	return t.reduce((t, n) => ({
		...t,
		...n(e)
	}), {
		partyNames: [],
		partyCount: 0
	});
}
function LS(e) {
	let t = e.trim();
	if (t.length < 1 || t.length > 40) throw new o("E_BAD_NAME", "存档名需要 1–40 个字");
	return t;
}
function RS(e, t, n = (e) => ` ${e}`) {
	if (!t.has(e)) return e;
	for (let r = 2;; r++) {
		let i = `${e}${n(r)}`;
		if (!t.has(i)) return i;
	}
}
function zS(e) {
	return NS("save", e);
}
function BS(e) {
	return NS("workspace", e);
}
function VS(e, t) {
	return t.updatedAt - e.updatedAt || t.createdAt - e.createdAt || e.id.localeCompare(t.id);
}
// src/rules/kernel/people-roster.ts
var HS = [
	"party",
	"npc",
	"enemy"
], US = {
	party: "队伍",
	npc: "NPC",
	enemy: "敌人"
}, WS = (e) => HS.includes(e), GS = (e, t) => WS(e.category) ? e.category : t === "character" || t === null ? "party" : "npc";
async function KS(e, t) {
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
	}])), c = await e.saves.check(t), l = n.actors.map((e) => YS(e, s.get(e.id), c.missing.filter((t) => t.actorId === e.id).map((e) => e.ref.label ?? e.ref.hash)));
	return {
		rows: l,
		difficulty: await XS(e, t, l, a)
	};
}
function qS(e) {
	return e.map((e) => YS(e, void 0, []));
}
function JS(e) {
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
function YS(e, t, n) {
	let r = t?.live, i = r?.system ?? {}, a = (t) => t ? e.refs.find((e) => e.itemId === t.id)?.label ?? t.name : null, o = r?.type ?? (typeof e.doc?.type == "string" ? e.doc.type : null), s = r ? JS(i) : [], c = Number(i.attributes?.hd?.max ?? 0), l = r?.items?.find((e) => typeof e.spellDc == "number" && e.spellDc > 0)?.spellDc ?? null, u = !!i.attributes?.spellcasting || s.length > 0, d = l ?? (u && typeof i.attributes?.spell?.dc == "number" && i.attributes.spell.dc > 0 ? i.attributes.spell.dc : null);
	return {
		id: e.id,
		name: r?.name ?? e.name,
		img: r?.img ?? (typeof e.doc?.img == "string" ? e.doc.img : null),
		type: o,
		loaded: !!r,
		adjustments: e.adjustments,
		category: GS(e.adjustments, o),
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
async function XS(e, t, n, r) {
	let i = n.filter((e) => e.loaded && e.adjustments.trashed !== !0), a = i.filter((e) => e.category === "enemy").map((e) => e.id);
	if (!a.length) return null;
	let o = i.filter((e) => e.category === "party").map((e) => e.id), s = await e.call(t, "difficulty", o, a);
	if (s.status !== "complete") throw Error(`算遭遇难度失败：${s.error ?? s.status}`);
	return (await r.show(s.result)).value;
}
var ZS = (e, t) => {
	if (t.doc) return t.off?.length ? {
		...t,
		base: t.doc
	} : {
		...t,
		base: t.doc,
		state: Yy.shape.state.parse(void 0),
		off: []
	};
	let n = e.bases?.[t.id];
	return n ? {
		...t,
		base: n
	} : t;
};
async function QS(e, t, n) {
	let r = await e.saves.read(t);
	if (!r) return [];
	let i = n ? new Set(n) : null, a = i ? r.actors.filter((e) => i.has(e.id)) : r.actors;
	if (!a.length) return [];
	let { session: o } = await e.runtime.session(t), s = new Set(await o.call("presentActorIds")), c = a.filter((e) => !s.has(e.id) && !e.legacy), l = c.length ? await e.runtime.rebuildMany(t, c.map((e) => ZS(r, e)), void 0, o) : [], u = new Map(c.map((e, t) => [e.id, l[t]]));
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
var $S = typeof window < "u", eC, tC = (e) => eC = e, nC = Symbol();
function rC(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var iC = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function aC(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function oC(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		dC(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function sC(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function cC(e) {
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
var lC = typeof navigator == "object" ? navigator : { userAgent: "" }, uC = /Macintosh/.test(lC.userAgent) && /AppleWebKit/.test(lC.userAgent) && !/Safari/.test(lC.userAgent), dC = $S ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !uC ? fC : "msSaveOrOpenBlob" in lC ? pC : mC : () => {};
function fC(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? cC(r) : sC(r.href) ? oC(e, t, n) : (r.target = "_blank", cC(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		cC(r);
	}, 0));
}
function pC(e, t = "download", n) {
	if (typeof e == "string") {
		if (sC(e)) oC(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				cC(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(aC(e, n), t);
}
function mC(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return oC(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(iC.HTMLElement)) || "safari" in iC, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || uC) && typeof FileReader < "u") {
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
var { assign: hC } = Object;
function gC() {
	let e = He(!0), t = e.run(() => /* @__PURE__ */ F({})), n = [], r = [], i = hn({
		install(e) {
			tC(i), i._a = e, e.provide(nC, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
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
var _C = () => {};
function vC(e, t, n, r = _C) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && Ue() && We(i), i;
}
function yC(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var bC = (e) => e(), xC = Symbol(), SC = Symbol();
function CC(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (rC(i) && rC(r) && Object.hasOwn(e, n) && !/* @__PURE__ */ P(r) && !/* @__PURE__ */ dn(r)) {
			e[n] = CC(i, r);
			let t = (/* @__PURE__ */ N(e))[n];
			/* @__PURE__ */ P(t) && /* @__PURE__ */ pn(t) && xn(t);
		} else e[n] = r;
	}
	return e;
}
var wC = Symbol();
function TC(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, wC);
}
var { assign: EC } = Object;
function DC(e) {
	return !!(/* @__PURE__ */ P(e) && e.effect);
}
function OC(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), EC(/* @__PURE__ */ On(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = hn(H(() => {
			tC(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = kC(e, l, t, n, r, !0), c;
}
function kC(e, t, n = {}, r, i, a) {
	let o, s = EC({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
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
		}) : (CC(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		sr().then(() => {
			h === i && (l = !0);
		}), u = !0, yC(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			EC(e, t);
		});
	} : _C;
	function v() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let y = (t, n = "") => {
		if (xC in t) return t[SC] = n, t;
		let i = function() {
			tC(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			yC(f, {
				args: n,
				name: i[SC],
				store: b,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : b, n);
			} catch (e) {
				throw yC(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (yC(a, e), e)).catch((e) => (yC(o, e), Promise.reject(e))) : (yC(a, l), l);
		};
		return i[xC] = !0, i[SC] = n, i;
	}, b = /* @__PURE__ */ on({
		_p: r,
		$id: e,
		$onAction: vC.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return _C;
			let i = vC(d, t, n.detached, () => a()), a = o.run(() => Rr(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, EC({}, c, n)));
			return i;
		},
		$dispose: v
	});
	r._s.set(e, b);
	let x = (r._a && r._a.runWithContext || bC)(() => r._e.run(() => (o = He()).run(() => t({ action: y }))));
	for (let t in x) {
		let n = x[t];
		/* @__PURE__ */ P(n) && !DC(n) || /* @__PURE__ */ dn(n) ? a || (m && TC(n) && (/* @__PURE__ */ P(n) ? n.value = m[t] : ((n instanceof Set || n instanceof Map) && n.clear(), CC(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (x[t] = y(n, t), s.actions[t] = n);
	}
	return EC(b, x), EC(/* @__PURE__ */ N(b), x), Object.defineProperty(b, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				EC(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: b,
			app: r._a,
			pinia: r,
			options: s
		}));
		EC(b, t);
	}), m && a && n.hydrate && n.hydrate(b.$state, m), l = !0, u = !0, b;
}
function AC(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = Mr();
		return n ||= o ? jr(nC, null) : null, n && tC(n), n = eC, n._s.has(e) || (i ? kC(e, t, r, n) : OC(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
// src/stores/app.ts
var jC = AC("app", () => {
	let e = /* @__PURE__ */ vn(null), t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null);
	function a() {
		if (!e.value) throw Error("助手尚未启动完成");
		return e.value;
	}
	function o(t) {
		e.value = t;
	}
	async function s() {
		let e = await Ly(a().db);
		return r.value = e, e;
	}
	async function c(e) {
		let t = jy.parse({
			...await Ly(a().db),
			...e
		});
		await a().db.setMeta("settings", t), r.value = t;
	}
	async function l() {
		let e = a(), [t, n] = await Promise.all([Iy(e.db), Ly(e.db)]);
		r.value = n, i.value = Fy(t, n, e.now());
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
}), MC = AC("banners", () => {
	let e = /* @__PURE__ */ vn([]), t = H(() => [...e.value].sort((e, t) => Number(!!t.first) - Number(!!e.first) || t.id - e.id)), n = /* @__PURE__ */ F(0), r = 1;
	function i() {
		return r++;
	}
	function a(t) {
		let n = e.value.findIndex((e) => e.id === t.id);
		e.value = n < 0 ? [...e.value, t] : e.value.map((e) => e.id === t.id ? t : e);
	}
	function o(t) {
		e.value = e.value.filter((e) => e.id !== t);
	}
	return {
		banners: e,
		ordered: t,
		bottom: n,
		add: i,
		set: a,
		remove: o
	};
}), NC = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function PC(e) {
	if (typeof e != "object" || !e) return e;
	let t = /* @__PURE__ */ N(e);
	return Array.isArray(t) ? t.map(PC) : NC(t) ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, PC(t)])) : t;
}
function FC(e, t) {
	return IC(e, t);
}
function IC(e, t) {
	if (e === t || typeof e != "object" || !e) return e;
	if (/* @__PURE__ */ mn(e)) return PC(e);
	if (Array.isArray(e)) {
		let n = Array.isArray(t) ? t : [], r = n.length ? new Set(n) : null, i = null;
		for (let t = 0; t < e.length; t++) {
			let a = e[t];
			if (typeof a != "object" || !a || r?.has(a)) continue;
			let o = IC(a, n[t]);
			o !== a && ((i ??= [...e])[t] = o);
		}
		return i ?? e;
	}
	if (!NC(e)) return e;
	let n = typeof t == "object" && t ? t : {}, r = null;
	for (let t of Object.keys(e)) {
		let i = e[t], a = IC(i, n[t]);
		a !== i && ((r ??= { ...e })[t] = a);
	}
	return r ?? e;
}
// src/stores/campaign.ts
var LC = 500, RC = 1e4, zC = AC("campaign", () => {
	let e = null, t, n, r = null, i = Promise.resolve(), c = /* @__PURE__ */ vn(null), l = /* @__PURE__ */ vn(null), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(0), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F("saved"), h = MC(), g = h.add(), _, v = !1, y = H(() => l.value !== null), b = /* @__PURE__ */ vn(null), x = 0, S = 0;
	function C() {
		if (!e) throw Error("存档服务尚未初始化");
		return e;
	}
	function w() {
		if (u.value) throw new o("E_READ_ONLY", "插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。");
	}
	let ee = null;
	function T(t, n) {
		let i = l.value;
		if (l.value = t, ee &&= (clearTimeout(ee), null), !t || n !== void 0) {
			p.value = n ?? !1;
			return;
		}
		let a = !i || i.ownerKey !== t.ownerKey || i.savedHash !== t.savedHash;
		a && !e?.backgroundSave ? p.value = FS(t) : (i?.data !== t.data || a) && (p.value = !0, ee = setTimeout(async () => {
			ee = null;
			try {
				if (r === t && e?.backgroundSave && !await ne() || l.value !== t) return;
				let n = await e?.backgroundSave?.(t.ownerKey, { kind: "dirty" });
				l.value === t && (p.value = n ?? FS(t));
			} catch (e) {
				console.warn("[trpg-assistant] 未能核对存档摘要", e);
			}
		}, a ? 0 : 400));
	}
	async function E() {
		let t = ++x, n = l.value?.currentSaveId, r = n && e ? await e.campaign.getSave(n) : null;
		t === x && (b.value = r);
	}
	async function D(t, n) {
		e = t, c.value = n, t.lock.onChange((e) => {
			u.value = e;
		}), t.lock.start(), u.value = t.lock.readOnly, T(n ? await t.campaign.getWorkspace(n.ownerKey) : null), d.value = !0;
	}
	async function O(t) {
		let n = ++S;
		if (c.value?.ownerKey === t?.ownerKey) {
			c.value = t;
			return;
		}
		await te();
		let r = t && e ? await e.campaign.getWorkspace(t.ownerKey) : null;
		n === S && (c.value = t, T(r), f.value++);
	}
	async function te() {
		for (t !== void 0 && (clearTimeout(t), t = void 0); n;) await n;
		let e = r;
		if (!e || u.value) return;
		let i = C().campaign.putWorkspace(e).then(() => {
			r === e && (r = null), re();
		}, (e) => {
			throw ie(e), e;
		});
		n = i;
		try {
			await i;
		} finally {
			n === i && (n = void 0);
		}
	}
	let ne = () => te().then(() => !0, () => !1);
	function re() {
		clearTimeout(_), m.value = r ? "pending" : "saved", v = !1, h.remove(g);
	}
	function ie(e) {
		if (console.error("[trpg-assistant] 写入工作副本失败", e), m.value = "failed", clearTimeout(_), _ = setTimeout(() => {
			ne();
		}, RC), v) return;
		let t = a(e) ? s : e?.name === "DataCloneError" ? "有一处内容浏览器存不了" : "浏览器没让写";
		h.set({
			id: g,
			testid: "disk-error-banner",
			what: "战役没存进磁盘",
			first: !0,
			text: `没存进磁盘，改的还在，先别刷新或关掉页面。${t}：${String(e)}`,
			actions: [{
				label: "再试",
				testid: "disk-error-retry",
				run: () => {
					ne();
				}
			}],
			dismiss: () => {
				v = !0, h.remove(g);
			}
		});
	}
	function ae(e) {
		if (w(), !l.value) throw new o("E_NO_WORKSPACE", "还没有当前战役");
		let n = l.value.data;
		r = {
			...l.value,
			data: FC(e(n), n)
		}, m.value === "saved" && (m.value = "pending"), v = !1, T(r), t !== void 0 && clearTimeout(t), t = setTimeout(() => void ne(), LC);
	}
	async function k(e) {
		if (w(), !c.value) throw new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await te();
		let t = await C().campaign.startNewCampaign({
			...c.value,
			...e
		});
		return T(t.workspace, !1), f.value++, t.save;
	}
	async function oe(e) {
		if (w(), !c.value) throw new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await te();
		let t = await e(C());
		return T(t.workspace, !1), f.value++, {
			save: t.save,
			finished: t.finished
		};
	}
	async function se() {
		return w(), c.value ? j(async (e) => {
			let t = C();
			return {
				...l.value?.data.kernel ? await t.backend.kernelSave.save(e) : await t.campaign.saveCurrent(e),
				clean: !0
			};
		}).then((e) => e.changed) : Promise.resolve(!1);
	}
	async function ce(e) {
		if (w(), !c.value) throw new o("E_NO_WORKSPACE", "还没有当前战役");
		await te();
		let t = await C().campaign.branch(c.value.ownerKey, e);
		return T(t.workspace), t.save;
	}
	async function A(e, t = {}) {
		if (w(), !c.value) throw new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await te(), T(await C().campaign.loadSave(c.value, e, t)), f.value++;
	}
	async function le(e) {
		if (!c.value) throw new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return await te(), e(C(), c.value.ownerKey);
	}
	function j(e) {
		if (!c.value) return Promise.reject(new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天"));
		let t = c.value.ownerKey, n = f.value;
		v = !1;
		let a = i.then(async () => {
			if (await te(), f.value !== n) throw new o("E_REVISION_CONFLICT", "战役已切换，请重试");
			let i;
			try {
				let n = await e(t);
				return n && typeof n == "object" && "workspace" in n && (i = n), n;
			} finally {
				if (f.value === n && !r) {
					let e = i?.workspace?.ownerKey === t ? i.workspace : await C().campaign.getWorkspace(t);
					f.value === n && !r && T(e, !i?.clean && void 0);
				}
			}
		});
		return i = a.then(() => void 0, () => void 0), a;
	}
	async function ue(e) {
		if (w(), !c.value) throw new o("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return j((t) => e(C(), t));
	}
	return {
		owner: c,
		workspace: l,
		contextVersion: f,
		readOnly: u,
		ready: d,
		dirty: p,
		diskState: m,
		hasCampaign: y,
		currentSave: b,
		mutate: ue,
		backendWrite: j,
		inspect: le,
		init: D,
		switchOwner: O,
		refreshCurrentSave: E,
		flush: te,
		updateData: ae,
		startNew: k,
		startWith: oe,
		save: se,
		branch: ce,
		load: A
	};
}), BC = {
	success: 4e3,
	info: 4e3,
	undo: 6e3,
	error: 8e3,
	status: 6e3
}, VC = AC("toast", () => {
	let e = /* @__PURE__ */ F([]), t = /* @__PURE__ */ new Map(), n = 1;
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
		return i(s, c ?? BC[t]), s;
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
}), HC = AC("libnotice", () => {
	let e = /* @__PURE__ */ vn([]);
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
}), UC = AC("updates", () => {
	let e = /* @__PURE__ */ F(!1), t = /* @__PURE__ */ vn([]), n = /* @__PURE__ */ vn([]), r = H(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = H(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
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
		let c = HC(), u = c.notices.find((e) => e.key === "update:available");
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
}), WC = [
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
], GC = (e) => {
	let t = WC.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, KC = {
	zh: "中",
	en: "英"
}, qC = (e) => t.find((t) => t.id === e);
function JC(e) {
	let t = qC(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var YC = (e) => e.replace(/（(中文|英文)）$/, "");
function XC(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = JC(r), i = {
			lang: KC[qC(r.set)?.lang ?? ""] ?? "",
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
			label: YC(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var ZC = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, QC = (e) => ZC[e];
function $C(e, n = []) {
	let r = t.find((t) => t.id === e)?.lang, i = r === "zh" ? "（中文）" : r === "en" ? "（英文）" : "";
	return n.length ? `${n[0]}${n.length > 1 ? `等 ${n.length} 本` : ""}${i}` : `整套官方资料${i}`;
}
function ew(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function tw(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? $C(i.set, ew(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = qC(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = GC(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / WC.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : WC[u].label,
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
var nw = AC("downloads", () => {
	let e = /* @__PURE__ */ vn([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, s, c = /* @__PURE__ */ vn(/* @__PURE__ */ new Set());
	async function l(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (c.value = /* @__PURE__ */ new Set([...c.value, o]), n.reported);
		}), v(o, r, a);
		let s = await e.wait(o);
		return x(), s;
	}
	let u = H(() => tw(e.value, t)), d = H(() => XC(u.value.filter((e) => e.status === "running"))), f = H(() => u.value.filter((e) => e.status === "failed" && !c.value.has(e.taskId))), p = H(() => d.value.length), m = H(() => {
		let e = d.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), h = H(() => d.value.length ? d.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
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
			e && (UC().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, VC().success("资料已就绪"), clearTimeout(s), s = setTimeout(() => {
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
}), rw = {
	home: "首页",
	people: "人物",
	map: "地图",
	settings: "设置",
	library: "库"
}, iw = AC("ui", () => {
	let e = /* @__PURE__ */ F(!1), t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F("home"), i = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F("wide"), s = /* @__PURE__ */ new Set();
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
}), aw = AC("modal", () => {
	let e = /* @__PURE__ */ vn([]), t = /* @__PURE__ */ vn("forward"), n = iw(), r = /* @__PURE__ */ F(null), i = H(() => e.value.length > 0), a = H(() => e.value[e.value.length - 1]), o = H(() => e.value.length), s = H(() => e.value[0]?.variant ?? "dialog"), c = H(() => e.value.length > 0 && (r.value === null || r.value === n.page));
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
function ow(e, t) {
	let n = aw();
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
var sw = {
	class: "trpg-confirm",
	"data-testid": "confirm-page"
}, cw = { class: "trpg-confirm__message" }, lw = {
	key: 0,
	class: "trpg-confirm__scroll",
	"data-testid": "confirm-details",
	tabindex: "0"
}, uw = {
	key: 0,
	class: "trpg-confirm__details"
}, dw = ["data-tone"], fw = { class: "trpg-confirm__h" }, pw = { class: "trpg-confirm__details" }, mw = { class: "trpg-confirm__actions" }, hw = ["data-autofocus"], gw = ["data-autofocus"], _w = /* @__PURE__ */ _i({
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
		return (e, n) => (R(), z("div", sw, [
			B("p", cw, Ie(t.message), 1),
			t.details?.length || t.sections?.length ? (R(), z("div", lw, [t.details?.length ? (R(), z("ul", uw, [(R(!0), z(I, null, Da(t.details, (e) => (R(), z("li", { key: e }, Ie(e), 1))), 128))])) : Bs("", !0), (R(!0), z(I, null, Da(t.sections, (e) => (R(), z("section", {
				key: e.title,
				class: "trpg-confirm__section",
				"data-tone": e.tone ?? "info"
			}, [B("h4", fw, [Rs(Ie(e.title), 1), B("small", null, Ie(e.items.length), 1)]), B("ul", pw, [(R(!0), z(I, null, Da(e.items, (e, t) => (R(), z("li", { key: t }, Ie(e), 1))), 128))])], 8, dw))), 128))])) : Bs("", !0),
			B("div", mw, [B("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": t.danger ? "" : void 0,
				onClick: n[0] ||= (e) => t.onAnswer(!1)
			}, Ie(t.cancelLabel ?? "取消"), 9, hw), B("button", {
				class: Te(["trpg-btn", t.danger ? "trpg-btn--danger" : "trpg-btn--primary"]),
				type: "button",
				"data-autofocus": t.danger ? void 0 : "",
				onClick: n[1] ||= (e) => t.onAnswer(!0)
			}, Ie(t.confirmLabel), 11, gw)])
		]));
	}
}), vw = 0;
function yw(e) {
	return ow({
		key: `confirm:${++vw}`,
		title: e.title,
		component: hn(_w),
		props: (t) => ({
			...e,
			onAnswer: t
		})
	}, !1);
}
// src/stores/libview.ts
var bw = AC("library", () => {
	let e = /* @__PURE__ */ vn(null), i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ vn(null), o = /* @__PURE__ */ vn([]), s = (e) => t.find((t) => t.kind === "brew" && t.codeSet === e)?.id ?? null, c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ vn(null), u = /* @__PURE__ */ F(null), d = 0;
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
	let p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(null), h = 0;
	async function g(t, n) {
		let s = ++h;
		p.value = !0, m.value = null;
		try {
			let l = t.backend.kernelSave, u = null;
			n && await l.read(n) && (u = await l.libraryOf(n));
			let d = u ?? r(t.rules.list()[0]?.id ?? "dnd5e2014", Wy[0]), f = await Fw().prioritize(() => t.backend.library.scoped.shelf(d, void 0, { allDownloads: !0 })), p = !await t.backend.library.service.officialInstalled(d.codeSet);
			if (s !== h) return;
			c.value = p, i.value = !!u, e.value = d, a.value = f, o.value = f.minePacks;
		} catch (e) {
			s === h && (m.value = e instanceof Error ? e.message : String(e)), console.error("[trpg-assistant] 读取书架失败", e);
		} finally {
			s === h && (p.value = !1);
		}
	}
	function _(e) {
		let t = zC();
		return g(e, t.hasCampaign ? t.owner?.ownerKey ?? null : null);
	}
	async function v(e, t, r, i) {
		let a = e.backend.kernelSave, o = await a.libraryOf(t), s = n(o, r, i);
		await a.setLibrary(t, {
			...o,
			...s
		}), await g(e, t);
	}
	async function y(e, t, r) {
		let i = e.backend.kernelSave, a = await i.libraryOf(t);
		for (let [e, t] of Object.entries(r)) a = {
			...a,
			...n(a, e, t)
		};
		await i.setLibrary(t, a), await g(e, t);
	}
	return {
		applySources: y,
		campaignLib: e,
		pairs: l,
		pairsError: u,
		loadPairs: f,
		bound: i,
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
}), xw = 8e3, Sw = 15e3, Cw = (e) => {
	let t = iw(e);
	return t.windowOpen && t.page === "library";
};
function ww(e, t) {
	return e() ? new Promise((n) => {
		let r = null, i = t ? setTimeout(() => {
			r?.(), n();
		}, t) : null;
		r = Rr(e, (e) => {
			e || (i && clearTimeout(i), r?.(), n());
		});
	}) : Promise.resolve();
}
var Tw = () => new Promise((e) => {
	let t = globalThis.requestIdleCallback;
	t ? t(() => e(), { timeout: 500 }) : setTimeout(e, 30);
});
async function Ew(e) {
	let t = bw(e), n = () => Cw(e) && (t.loading || !t.shelf);
	n() && (await ww(n, xw), await Tw());
}
var Dw = 0;
async function Ow(e) {
	if (!Cw(e)) {
		Dw = 0;
		return;
	}
	Dw ||= Date.now() + Sw;
	let t = Dw - Date.now();
	t > 0 && await ww(() => Cw(e), t), Cw(e) || (Dw = 0), await Tw();
}
// src/stores/roster.ts
var kw = [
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
], Aw = [{
	id: "manual",
	label: "手动"
}, {
	id: "name",
	label: "名字"
}], jw = (e) => e.category, Mw = (e) => e.adjustments.trashed === !0, Nw = (e) => e.adjustments.pinned === !0, Pw = (e) => Array.isArray(e.adjustments.tags) ? e.adjustments.tags.map(String) : [], Fw = AC("people", () => {
	let e = jC(), t = zC(), n = VC(), r = iw(), i = /* @__PURE__ */ vn([]), a = /* @__PURE__ */ vn(null), o = /* @__PURE__ */ vn({}), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F("party"), u = /* @__PURE__ */ F("manual"), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F([]), m = 0, h = 0, g, _ = Promise.resolve(), v = _, y = null, b = null, x = null, S = /* @__PURE__ */ new Set(), C = () => t.owner?.ownerKey ?? null, w = () => e.svc().backend.people, ee = () => e.svc().backend.views, T = (e) => e instanceof Error ? e.message : String(e);
	function E(e, t, n = e) {
		m++, _ = e, v = n, i.value = [], o.value = {}, a.value = null, c.value = null, s.value = !1, p.value = [], y = null, b = null, x = null, S.clear(), g = void 0, t && r.windowOpen && r.page === "people" && O();
	}
	function D(e) {
		o.value = {
			...o.value,
			...Object.fromEntries(e.map((e) => [e.id, e]))
		};
	}
	function O() {
		if (y) return y;
		let e = C();
		if (!e || !t.workspace?.data?.kernel) return Promise.resolve();
		let n = m;
		return s.value = !0, y = (async () => {
			try {
				if (!i.value.length) {
					let [t, r] = await Promise.all([w().rosterSnapshot(e), ee().cachedRoster(e).catch(() => null)]);
					if (n !== m) return;
					i.value.length || (i.value = t.map((e) => r?.rows.get(e.id) ?? e), r?.difficulty !== void 0 && (a.value = r.difficulty));
				}
				if (await v, n !== m) return;
				let t = await w().rosterSnapshot(e);
				t.length && await new Promise((e) => setTimeout(e, 250));
				let r = new Set(de.value.map((e) => e.id)), s = [...t.filter((e) => r.has(e.id)), ...t.filter((e) => !r.has(e.id))], c = s.filter((e) => r.has(e.id)).length;
				for (let [t, { id: r }] of s.entries()) {
					for (t === c && c > 0 && c < s.length && n === m && await k(), await new Promise((e) => setTimeout(e, 0)); n === m && (x || S.size);) await Promise.allSettled(x ? [x, ...S] : [...S]);
					if (n !== m || (await Ow(), n !== m)) return;
					if (o.value[r]?.status === "complete") continue;
					let i = w().load(e, [r]);
					b = i;
					try {
						let e = await i;
						n === m && D(e);
					} finally {
						b === i && (b = null);
					}
				}
				n === m && await k();
			} catch (e) {
				n === m && (c.value = T(e));
			} finally {
				n === m && (s.value = !1, y = null);
			}
		})(), y;
	}
	async function te() {
		if (y) return y;
		if (!i.value.length) return O();
		await k();
	}
	async function ne(e) {
		let t = e();
		S.add(t);
		try {
			return await t;
		} finally {
			S.delete(t);
		}
	}
	async function re() {
		for (; x || S.size;) await Promise.allSettled(x ? [x, ...S] : [...S]);
	}
	async function ie() {
		let e = m;
		if (await _, e !== m) throw Error("战役已切换，请重试");
	}
	async function ae(e) {
		let t = C(), n = m;
		if (await _, !t || n !== m) throw Error("战役已切换，请重新打开人物");
		if (o.value[e]?.status === "complete") return;
		let r = await w().load(t, [e]);
		if (n !== m) throw Error("战役已切换，请重新打开人物");
		if (D(r), r[0]?.status !== "complete") throw Error(r[0]?.error ?? "人物资料尚未就绪");
	}
	async function k() {
		let e = C();
		if (!e) return;
		let n = m, r = ++h, o = t.workspace;
		try {
			if (await _, n !== m) return;
			let t = await ee().roster(e);
			n === m && r === h && (i.value = t.rows, a.value = t.difficulty, c.value = null, g = o);
		} catch (e) {
			n === m && r === h && (c.value = T(e));
		}
	}
	async function oe() {
		if (y) return y;
		g !== t.workspace && await k();
	}
	let se = H(() => i.value.filter((e) => !Mw(e))), ce = H(() => i.value.filter(Mw)), A = H(() => ({
		all: se.value.length,
		trash: ce.value.length,
		...Object.fromEntries(kw.map((e) => [e.id, se.value.filter((t) => jw(t) === e.id).length]))
	})), le = (e, t) => !t || [
		e.name,
		e.race ?? "",
		e.background ?? "",
		...e.classes.map((e) => e.name),
		...Pw(e)
	].some((e) => e.toLowerCase().includes(t)), j = (e) => {
		let t = u.value === "name" ? [...e].sort((e, t) => e.name.localeCompare(t.name, "zh")) : e;
		return [...t.filter(Nw), ...t.filter((e) => !Nw(e))];
	}, ue = (e) => j(se.value.filter((t) => jw(t) === e)), de = H(() => {
		let e = d.value.trim().toLowerCase();
		if (l.value === "trash") return j(ce.value.filter((t) => le(t, e)));
		let t = se.value.filter((t) => le(t, e));
		return j(l.value === "all" ? t : t.filter((e) => jw(e) === l.value));
	}), fe = H(() => {
		let e = d.value.trim().toLowerCase();
		return !e || l.value === "all" || l.value === "trash" || de.value.length ? null : kw.map((t) => ({
			...t,
			n: se.value.filter((n) => jw(n) === t.id && le(n, e)).length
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
	async function _e(e) {
		if (C()) {
			try {
				await ve(async (t) => {
					for (let n = 0; n < e; n++) await w().undo(t);
				});
			} catch (e) {
				n.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`);
			}
			await k();
		}
	}
	async function ve(e) {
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
	async function ye(e, r, i, a = !0) {
		if (!C()) return !1;
		if (t.readOnly) return n.error("插件在另一个窗口里已打开，这个窗口只能查看"), !1;
		try {
			await ve(i);
		} catch (t) {
			return n.error(`${e}失败：${t instanceof Error ? t.message : String(t)}`), await k(), !1;
		}
		return a && await k(), n.undoable(e, () => _e(r)), !0;
	}
	let be = (e) => e.length === 1 ? `「${i.value.find((t) => t.id === e[0])?.name ?? ""}」` : `${e.length} 个人物`, xe = (e, t) => ye(`已把${be(e)}移到${kw.find((e) => e.id === t)?.label}`, 1, async (n) => {
		await w().adjust(n, e, { category: t });
	}), Se = (e, t) => ye(`${t ? "已置顶" : "已取消置顶"}${be(e)}`, 1, async (n) => {
		await w().adjust(n, e, { pinned: t ? !0 : null });
	}), Ce = (e, t) => ye(`${t ? "已删除" : "已恢复"}${be(e)}${t ? "（可在回收站找回）" : ""}`, 1, async (n) => {
		await w().adjust(n, e, { trashed: t ? !0 : null });
	}), we = (e, t) => ye(e, 1, t);
	async function Te(e) {
		let t = "", r = 0, i = await ye(`已复制${be(e)}`, e.length, async (n) => {
			for (let i of e) {
				let e = await w().copy(n, i);
				e.kernel ? r++ : t = e.result.error ?? "资料不全，建不出这个人物";
			}
			if (!r) throw Error(t);
		});
		return i && t && n.error(`有人物没复制成功：${t}`), i;
	}
	let Ee = /* @__PURE__ */ vn(null);
	async function De(e, t, n, r) {
		let i = await ye(`已加入 ${t} ×${n}`, 1, async (t) => {
			let i = await w().fromTemplate(t, e, n, { category: r });
			if (!i.kernel) throw Error(i.made.error ?? "资料不全，建不出这个人物");
		});
		return i && (Ee.value = {
			label: t,
			count: n
		}), i;
	}
	async function Oe() {
		Ee.value = null, await _e(1);
	}
	async function ke(e, t) {
		let n = null, r = m;
		return await ye(`已新建 ${e}`, 1, async (a) => {
			let o = await w().build(a, {
				name: e,
				items: []
			}, { category: t });
			if (!o.kernel || !o.built.id) throw Error(o.built.error ?? "空白人物没建出来");
			if (r !== m) return;
			n = o.built.id;
			let s = o.kernel.actors.find((e) => e.id === n);
			s && (h++, i.value = [...i.value.filter((e) => e.id !== n), ...qS([s])], D([{
				id: n,
				name: s.name,
				status: "complete"
			}]));
		}, !1) ? n : null;
	}
	async function Ae(e) {
		return await yw({
			title: "彻底删除",
			message: `彻底删除${be(e)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`,
			confirmLabel: "彻底删除",
			danger: !0
		}) ? ye(`已彻底删除${be(e)}`, 1, async (t) => {
			await w().purge(t, e), p.value = [];
		}) : !1;
	}
	function je(e, t) {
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
		patchAdjustments: je,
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
		counts: A,
		elsewhere: fe,
		trash: ce,
		lastAdded: Ee,
		addFromTemplate: De,
		addBlank: ke,
		undoAdded: Oe,
		start: E,
		load: O,
		loadActor: ae,
		prioritize: ne,
		whenIdle: re,
		waitForContext: ie,
		ensure: te,
		refresh: k,
		backToList: oe,
		setView: pe,
		toggleSelecting: me,
		toggle: he,
		selectAllVisible: ge,
		move: xe,
		pin: Se,
		trashed: Ce,
		copy: Te,
		purge: Ae,
		commitGroup: we
	};
}), Iw = {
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
}, Lw = [
	"width",
	"height",
	"innerHTML"
], Rw = /* @__PURE__ */ _i({
	__name: "Icon",
	props: {
		name: {},
		size: {}
	},
	setup(e) {
		let t = e, n = H(() => Iw[t.name] ?? ""), r = H(() => `${t.size ?? 18}px`);
		return (e, t) => (R(), z("svg", {
			class: "trpg-icon",
			viewBox: "0 0 256 256",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			width: r.value,
			height: r.value,
			innerHTML: n.value
		}, null, 8, Lw));
	}
}), zw = [
	"data-on",
	"data-mixed",
	"data-dl",
	"data-disabled"
], Bw = [
	"disabled",
	"indeterminate",
	"aria-label"
], Vw = {
	class: "trpg-check__box",
	"aria-hidden": "true"
}, Hw = { class: "trpg-check__text" }, Uw = {
	key: 0,
	class: "trpg-dl"
}, Ww = /* @__PURE__ */ _i({
	__name: "Checkbox",
	props: /*@__PURE__*/ Ya({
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
		let t = vo(e, "modelValue");
		return (n, r) => (R(), z("label", {
			class: "trpg-check",
			"data-on": t.value,
			"data-mixed": e.indeterminate && !t.value ? "true" : void 0,
			"data-dl": e.dl ? "true" : void 0,
			"data-disabled": e.disabled
		}, [
			Or(B("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				disabled: e.disabled,
				indeterminate: e.indeterminate,
				"aria-label": e.label
			}, null, 8, Bw), [[pu, t.value]]),
			B("i", Vw, [t.value ? (R(), ks(Rw, {
				key: 0,
				name: "check",
				size: 12
			})) : Bs("", !0)]),
			B("span", Hw, [ka(n.$slots, "default")]),
			e.dl ? (R(), z("span", Uw, [V(Rw, {
				name: "download-simple",
				size: 11
			}), r[1] ||= Rs("已下载", -1)])) : Bs("", !0)
		], 8, zw));
	}
}), Gw = (e) => String(e).padStart(2, "0");
function Kw(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${Gw(t.getHours())}:${Gw(t.getMinutes())}`;
}
function qw(e) {
	let t = new Date(e);
	return `${Gw(t.getHours())}:${Gw(t.getMinutes())}`;
}
function Jw(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function Yw(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function Xw(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/DependencyPreviewPage.vue?vue&type=script&setup=true&lang.ts
var Zw = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, Qw = { class: "trpg-confirm__message" }, $w = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, eT = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, tT = { class: "trpg-confirm__h" }, nT = { class: "trpg-confirm__details" }, rT = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, iT = { class: "trpg-confirm__h" }, aT = {
	key: 1,
	class: "lib-muted"
}, oT = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, sT = { class: "trpg-confirm__h" }, cT = { class: "trpg-confirm__details" }, lT = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, uT = { class: "trpg-confirm__h" }, dT = { class: "trpg-confirm__details" }, fT = { class: "trpg-confirm__actions" }, pT = /* @__PURE__ */ _i({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = H(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), i = H(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), a = H(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), o = H(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), s = H(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), c = /* @__PURE__ */ F(Object.fromEntries(a.value.filter((e) => e.book).map((e) => [e.source, !0]))), l = /* @__PURE__ */ F(!1), u = (e) => e.replace(/\.json$/, "");
		function d(e) {
			t.onAnswer({
				ok: e,
				dontAsk: l.value,
				books: a.value.filter((e) => e.book && c.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (R(), z("div", Zw, [
			B("p", Qw, "下载《" + Ie(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			B("div", $w, [
				r.value.length ? (R(), z("section", eT, [
					B("h4", tT, [n[3] ||= Rs("会一起下载的依赖包", -1), B("small", null, Ie(r.value.length), 1)]),
					B("ul", nT, [(R(!0), z(I, null, Da(r.value, (e) => (R(), z("li", { key: e.source }, Ie(u(e.file)), 1))), 128))]),
					n[4] ||= B("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : Bs("", !0),
				a.value.length ? (R(), z("section", rT, [B("h4", iT, [n[5] ||= Rs("还需要这些官方书", -1), B("small", null, Ie(a.value.length), 1)]), (R(!0), z(I, null, Da(a.value, (e) => (R(), z(I, { key: e.source }, [e.book ? (R(), ks(Ww, {
					key: 0,
					modelValue: c.value[e.source],
					"onUpdate:modelValue": (t) => c.value[e.source] = t
				}, {
					default: Dr(() => [Rs("一起下载《" + Ie(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (R(), z("p", aT, Ie(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : Bs("", !0),
				s.value.length ? (R(), z("section", oT, [
					B("h4", sT, [n[6] ||= Rs("找不到的依赖", -1), B("small", null, Ie(s.value.length), 1)]),
					B("ul", cT, [(R(!0), z(I, null, Da(s.value, (e) => (R(), z("li", { key: e }, Ie(e), 1))), 128))]),
					n[7] ||= B("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : Bs("", !0),
				i.value.length || o.value.length ? (R(), z("section", lT, [B("h4", uT, [n[8] ||= Rs("已经装好的依赖", -1), B("small", null, Ie(i.value.length + o.value.length), 1)]), B("ul", dT, [(R(!0), z(I, null, Da(i.value, (e) => (R(), z("li", { key: e.source }, Ie(u(e.file)), 1))), 128)), (R(!0), z(I, null, Da(o.value, (e) => (R(), z("li", { key: e.source }, Ie(e.book?.name ?? e.source), 1))), 128))])])) : Bs("", !0)
			]),
			V(Ww, {
				modelValue: l.value,
				"onUpdate:modelValue": n[0] ||= (e) => l.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: Dr(() => [...n[9] ||= [Rs("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			B("div", fT, [B("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => d(!1)
			}, "取消"), B("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => d(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function mT(e, t) {
	let n = nw(), r = () => void mT(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : $C(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await yT(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function hT(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await nw().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), _T(t) ? (await yT(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void hT(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function gT(e, t, n, r, i) {
	if (r) return [];
	let a = [];
	for (let t of n) a.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!a.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let o = await ow({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: hn(pT),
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
var _T = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, vT = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function yT(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = HC(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!_T(t)) {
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
			s(), hT(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${vT(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => bT).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, vT(n.filename, n.docIdLocal), !1, r)).then((e) => {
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
	let f = l.map((e) => `《${vT(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/libview/actions.ts
var bT = /* @__PURE__ */ e({
	impactSections: () => CT,
	removeSource: () => DT,
	removeTarget: () => ET,
	removeTargets: () => TT,
	saveToMine: () => OT,
	targetOf: () => ST
}), xT = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function ST(e) {
	return i(e.set).kind === "official" ? e.kind === "adventure" && e.id ? {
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
function CT(e, t) {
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
var wT = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function TT(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", s = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let c = 0; c < 2; c++) try {
		let [l, u] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), d = wT(l, t);
		if ((!r || l.packs.some((e) => e.mustRemove) || c > 0 || n.length > 1) && !await yw({
			title: `${o}${s}？`,
			message: [
				c > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				d ? `另一种语言的同一份（${d} 项）也会一起${o}。` : "",
				u?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${Jw(u.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${Jw(u.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: CT(l, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let f = await e.backend.removalExecuteMany(l);
		return i.success(`已${o}${s}${f.reclaim ? `，腾出约 ${Jw(f.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (c === 0 && /重新预览/.test(a)) continue;
		let l = r.remaining;
		return await bw().refresh(e), await yT(e, r, `${o}${s}`, i, () => void TT(e, l?.length ? l : t, n, !1, i)), !1;
	}
	return !1;
}
function ET(e, t, n, r, i) {
	return TT(e, [t], [n], r, i);
}
function DT(e, t, n, r) {
	return TT(e, [ST(t)], [t.name], n, r);
}
async function OT(e, t, n, r) {
	if (!await yw({
		title: "复制成我的",
		message: `把《${t.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let a = VC(), o = a.push("status", `正在复制《${t.name}》…大书要十几秒`);
	try {
		let s = i(t.set).codeSet, c;
		if (i(t.set).kind === "official") c = await e.backend.library.custom.saveToMine(s, {
			kind: "source",
			source: t.source
		});
		else {
			let r = await xT(e, t);
			if (!r) return a.dismiss(o), n.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(s, {
				kind: "pack",
				docIdLocal: r.docIdLocal
			});
		}
		return a.dismiss(o), a.push("success", `已复制成我的：${c.full ?? t.name}`, r ? { actions: [{
			label: "打开",
			run: () => r(c.id)
		}] } : void 0), await bw().loadPairs(e), !0;
	} catch (e) {
		return a.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), n.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { FS as $, F as $a, dr as $i, Ey as $n, ks as $r, sx as $t, rw as A, Or as Aa, bc as Ai, Tb as An, hu as Ar, qx as At, MC as B, Ue as Ba, da as Bi, qy as Bn, Cc as Br, hx as Bt, Fw as C, Rr as Ca, Mr as Ci, xb as Cn, Fu as Cr, oS as Ct, yw as D, Za as Da, Gi as Di, Lb as Dn, Ul as Dr, Xx as Dt, bw as E, Lr as Ea, Ki as Ei, gb as En, Hl as Er, Yx as Et, UC as F, Fn as Fa, Ws as Fi, pb as Fn, Du as Fr, Px as Ft, US as G, P as Ga, ga as Gi, Wy as Gn, $r as Gr, Sx as Gt, gC as H, mn as Ha, va as Hi, eb as Hn, $i as Hr, bx as Ht, HC as I, In as Ia, sr as Ii, Rb as In, li as Ir, Ix as It, KS as J, We as Ja, fa as Ji, Ry as Jn, Zn as Jr, xx as Jt, GS as K, pn as Ka, ha as Ki, Uy as Kn, xs as Kr, Tx as Kt, VC as L, Dn as La, ta as Li, mb as Ln, oi as Lr, Dx as Lt, QC as M, Er as Ma, As as Mi, Mb as Mn, fu as Mr, Kx as Mt, $C as N, Ve as Na, Ja as Ni, jb as Nn, il as Nr, Gx as Nt, ow as O, Dr as Oa, vc as Oi, zb as On, pu as Or, Hx as Ot, nw as P, Ke as Pa, Ya as Pi, fb as Pn, ku as Pr, Lx as Pt, LS as Q, cn as Qa, wr as Qi, jy as Qn, B as Qr, ox as Qt, zC as R, at as Ra, la as Ri, nb as Rn, L as Rr, Ox as Rt, Mw as S, Sc as Sa, Qn as Si, Sb as Sn, Pl as Sr, nS as St, Ew as T, Ir as Ta, qi as Ti, wb as Tn, cl as Tr, eS as Tt, AC as U, dn as Ua, ua as Ui, Ky as Un, Ss as Ur, gx as Ut, jC as V, Bn as Va, na as Vi, tb as Vn, I as Vr, vx as Vt, HS as W, fn as Wa, _a as Wi, Vy as Wn, us as Wr, mx as Wt, ZS as X, Tn as Xa, Tr as Xi, My as Xn, Ls as Xr, _x as Xt, qS as Y, Vn as Ya, R as Yi, zy as Yn, Xn as Yr, ux as Yt, VS as Z, on as Za, Ar as Zi, ky as Zn, H as Zr, fx as Zt, Iw as _, Pr as _a, wc as _i, db as _n, Rl as _r, tS as _t, ST as a, Ca as aa, Oa as ai, Gb as an, jn as ao, Vv as ar, NS as at, jw as b, ii as ba, Is as bi, ib as bn, Hu as br, aS as bt, hT as c, Tc as ca, V as ci, nx as cn, xn as co, $ as cr, mS as ct, Jw as d, Ec as da, Ra as di, Qb as dn, ue as do, Fv as dr, wS as dt, lc as ea, Bs as ei, Bb as en, sn as eo, Sy as er, zS as et, qw as f, ja as fa, za as fi, tx as fn, Te as fo, Bc as fr, vS as ft, Rw as g, vo as ga, Va as gi, rb as gn, de as go, Ru as gr, gS as gt, Ww as h, vi as ha, La as hi, Xb as hn, Ie as ho, Lu as hr, bS as ht, OT as i, wa as ia, Zo as ii, Jb as in, N as io, Qv as ir, RS as it, iw as j, yc as ja, uc as ji, _b as jn, gu as jr, Jx as jt, aw as k, Ua as ka, jr as ki, Ab as kn, xu as kr, Ux as kt, yT as l, mi as la, Xi as li, $b as ln, Sn as lo, Y as lr, hS as lt, Yw as m, Ga as ma, Ba as mi, Kb as mn, be as mo, Vl as mr, SS as mt, ET as n, ka as na, Qo as ni, cx as nn, vn as no, Q as nr, PS as nt, gT as o, di as oa, zs as oi, ix as on, On as oo, Z as or, yS as ot, Kw as p, Ms as pa, Ha as pi, Zb as pn, Ee as po, Xl as pr, xS as pt, QS as q, hn as qa, ma as qi, Ly as qn, qn as qr, wx as qt, TT as r, xa as ra, Xa as ri, ex as rn, ot as ro, Nv as rr, IS as rt, mT as s, Ds as sa, Rs as si, rx as sn, Cn as so, Bv as sr, CS as st, DT as t, Da as ta, z as ti, ax as tn, ln as to, Xv as tr, BS as tt, Xw as u, Nr as ua, _i as ui, Yb as un, A as uo, Uv as ur, pS as ut, kw as v, Wa as va, Zs as vi, Pb as vn, zl as vr, sS as vt, Ow as w, Fr as wa, Ui as wi, ub as wn, Wl as wr, cS as wt, Nw as x, xc as xa, _c as xi, ab as xn, Pc as xr, iS as xt, Aw as y, bi as ya, hi as yi, Nb as yn, Iu as yr, rS as yt, FC as z, He as za, pa as zi, Yy as zn, Jn as zr, yx as zt };
