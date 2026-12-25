import { n as e } from "./rolldown-runtime-QGRDbDUS.js";
import { S as t, U as n, x as r, z as i } from "./table-roll-7cL0Be-T.js";
import { B as a, R as o, d as s, j as c, r as l, t as u, z as d } from "./home-Cjt6ZODm.js";
import { F as f, P as p, R as m } from "./tokens-XgSJo8Xr.js";
import { a as h, c as g, f as _ } from "./protocol-C5I08McI.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function v(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var y = {}, b = [], x = () => {}, S = () => !1, C = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), w = (e) => e.startsWith("onUpdate:"), T = Object.assign, E = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, D = Object.prototype.hasOwnProperty, O = (e, t) => D.call(e, t), k = Array.isArray, A = (e) => oe(e) === "[object Map]", ee = (e) => oe(e) === "[object Set]", te = (e) => oe(e) === "[object Date]", ne = (e) => oe(e) === "[object RegExp]", j = (e) => typeof e == "function", M = (e) => typeof e == "string", re = (e) => typeof e == "symbol", N = (e) => typeof e == "object" && !!e, ie = (e) => (N(e) || j(e)) && j(e.then) && j(e.catch), ae = Object.prototype.toString, oe = (e) => ae.call(e), se = (e) => oe(e).slice(8, -1), ce = (e) => oe(e) === "[object Object]", le = (e) => M(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ue = /* @__PURE__ */ v(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), de = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, fe = /-\w/g, pe = de((e) => e.replace(fe, (e) => e.slice(1).toUpperCase())), me = /\B([A-Z])/g, he = de((e) => e.replace(me, "-$1").toLowerCase()), ge = de((e) => e.charAt(0).toUpperCase() + e.slice(1)), _e = de((e) => e ? `on${ge(e)}` : ""), ve = (e, t) => !Object.is(e, t), ye = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, be = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, xe = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, Se = (e) => {
	let t = M(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, Ce, we = () => Ce ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, Te = /* @__PURE__ */ v("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function Ee(e) {
	if (k(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = M(r) ? Ae(r) : Ee(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (M(e) || N(e)) return e;
}
var De = /;(?![^(]*\))/g, Oe = /:([^]+)/, ke = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Ae(e) {
	let t = {};
	return e.replace(ke, (e) => e.startsWith("/*") ? "" : e).split(De).forEach((e) => {
		if (e) {
			let n = e.split(Oe);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function je(e) {
	let t = "";
	if (M(e)) t = e;
	else if (k(e)) for (let n = 0; n < e.length; n++) {
		let r = je(e[n]);
		r && (t += r + " ");
	}
	else if (N(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function Me(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !M(t) && (e.class = je(t)), n && (e.style = Ee(n)), e;
}
var Ne = /* @__PURE__ */ v("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function Pe(e) {
	return !!e || e === "";
}
function Fe(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = ze(e[i], t[i], n);
	return r;
}
function Ie(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && ze(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Le(e, t, n) {
	let r = A(e), i = A(t);
	if (r || i || (r = ee(e), i = ee(t), r || i)) return r && i ? Ie(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !ze(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function Re(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function ze(e, t, n) {
	if (e === t) return !0;
	let r = te(e), i = te(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = re(e), i = re(t), r || i ? e === t : (r = k(e), i = k(t), r || i ? r && i ? Re(e, t, n, Fe) : !1 : (r = N(e), i = N(t), r || i ? !r || !i ? !1 : Re(e, t, n, Le) : String(e) === String(t))));
}
function Be(e, t) {
	return e.findIndex((e) => ze(e, t));
}
var Ve = (e) => !!(e && e.__v_isRef === !0), He = (e) => M(e) ? e : e == null ? "" : k(e) || N(e) && (e.toString === ae || !j(e.toString)) ? Ve(e) ? He(e.value) : JSON.stringify(e, Ue, 2) : String(e), Ue = (e, t) => Ve(t) ? Ue(e, t.value) : A(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[We(t, r) + " =>"] = n, e), {}) } : ee(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => We(e)) } : re(t) ? We(t) : N(t) && !k(t) && !ce(t) ? String(t) : t, We = (e, t = "") => re(e) ? `Symbol(${e.description ?? t})` : e;
function Ge(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var Ke, qe = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Ke && (Ke.active ? (this.parent = Ke, this.index = (Ke.scopes || (Ke.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Ke;
			try {
				return Ke = this, e();
			} finally {
				Ke = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Ke, Ke = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Ke === this) Ke = this.prevScope;
			else {
				let e = Ke;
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
function Je(e) {
	return new qe(e);
}
function Ye() {
	return Ke;
}
function Xe(e, t = !1) {
	Ke && Ke.cleanups.push(e);
}
var Ze, Qe = /* @__PURE__ */ new WeakSet(), $e = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ke && (Ke.active ? Ke.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Qe.has(this) && (Qe.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || rt(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, vt(this), ot(this);
		let e = Ze, t = mt;
		Ze = this, mt = !0;
		try {
			return this.fn();
		} finally {
			st(this), Ze = e, mt = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) ut(e);
			this.deps = this.depsTail = void 0, vt(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Qe.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		ct(this) && this.run();
	}
	get dirty() {
		return ct(this);
	}
}, et = 0, tt, nt;
function rt(e, t = !1) {
	e.flags |= 8, t ? (e.next = nt, nt = e) : (e.next = tt, tt = e);
}
function it() {
	et++;
}
function at() {
	if (--et > 0) return;
	if (nt) {
		let e = nt;
		for (nt = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; tt;) {
		let t = tt;
		for (tt = void 0; t;) {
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
function ot(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function st(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), ut(r), dt(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function ct(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (lt(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function lt(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === yt) || (e.globalVersion = yt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ct(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = Ze, r = mt;
	Ze = e, mt = !0;
	try {
		ot(e);
		let n = e.fn(e._value);
		(t.version === 0 || ve(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		Ze = n, mt = r, st(e), e.flags &= -3;
	}
}
function ut(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) ut(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function dt(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function ft(e, t) {
	e.effect instanceof $e && (e = e.effect.fn);
	let n = new $e(e);
	t && T(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function pt(e) {
	e.effect.stop();
}
var mt = !0, ht = [];
function gt() {
	ht.push(mt), mt = !1;
}
function _t() {
	let e = ht.pop();
	mt = e === void 0 || e;
}
function vt(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = Ze;
		Ze = void 0;
		try {
			t();
		} finally {
			Ze = e;
		}
	}
}
var yt = 0, bt = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, xt = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!Ze || !mt || Ze === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== Ze) t = this.activeLink = new bt(Ze, this), Ze.deps ? (t.prevDep = Ze.depsTail, Ze.depsTail.nextDep = t, Ze.depsTail = t) : Ze.deps = Ze.depsTail = t, St(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = Ze.depsTail, t.nextDep = void 0, Ze.depsTail.nextDep = t, Ze.depsTail = t, Ze.deps === t && (Ze.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, yt++, this.notify(e);
	}
	notify(e) {
		it();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			at();
		}
	}
};
function St(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) St(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Ct = /* @__PURE__ */ new WeakMap(), wt = /* @__PURE__ */ Symbol(""), Tt = /* @__PURE__ */ Symbol(""), Et = /* @__PURE__ */ Symbol("");
function Dt(e, t, n) {
	if (mt && Ze) {
		let t = Ct.get(e);
		t || Ct.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new xt()), r.map = t, r.key = n), r.track();
	}
}
function Ot(e, t, n, r, i, a) {
	let o = Ct.get(e);
	if (!o) {
		yt++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (it(), t === "clear") o.forEach(s);
	else {
		let i = k(e), a = i && le(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Et || !re(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Et)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(wt)), A(e) && s(o.get(Tt)));
				break;
			case "delete":
				i || (s(o.get(wt)), A(e) && s(o.get(Tt)));
				break;
			case "set": A(e) && s(o.get(wt));
		}
	}
	at();
}
function kt(e, t) {
	let n = Ct.get(e);
	return n && n.get(t);
}
function At(e) {
	let t = /* @__PURE__ */ P(e);
	return t === e || (Dt(t, "iterate", Et), /* @__PURE__ */ bn(e)) ? t : /* @__PURE__ */ yn(e) ? /* @__PURE__ */ vn(e) ? t.map((e) => wn(Cn(e))) : t.map(wn) : t.map(Cn);
}
function jt(e) {
	return Dt(e = /* @__PURE__ */ P(e), "iterate", Et), e;
}
function Mt(e, t) {
	return /* @__PURE__ */ yn(e) ? wn(/* @__PURE__ */ vn(e) ? Cn(t) : t) : Cn(t);
}
var Nt = {
	__proto__: null,
	[Symbol.iterator]() {
		return Pt(this, Symbol.iterator, (e) => Mt(this, e));
	},
	concat(...e) {
		return At(this).concat(...e.map((e) => k(e) ? At(e) : e));
	},
	entries() {
		return Pt(this, "entries", (e) => (e[1] = Mt(this, e[1]), e));
	},
	every(e, t) {
		return Lt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return Lt(this, "filter", e, t, (e) => e.map((e) => Mt(this, e)), arguments);
	},
	find(e, t) {
		return Lt(this, "find", e, t, (e) => Mt(this, e), arguments);
	},
	findIndex(e, t) {
		return Lt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return Lt(this, "findLast", e, t, (e) => Mt(this, e), arguments);
	},
	findLastIndex(e, t) {
		return Lt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return Lt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return zt(this, "includes", e);
	},
	indexOf(...e) {
		return zt(this, "indexOf", e);
	},
	join(e) {
		return At(this).join(e);
	},
	lastIndexOf(...e) {
		return zt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return Lt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Bt(this, "pop");
	},
	push(...e) {
		return Bt(this, "push", e);
	},
	reduce(e, ...t) {
		return Rt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return Rt(this, "reduceRight", e, t);
	},
	shift() {
		return Bt(this, "shift");
	},
	some(e, t) {
		return Lt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Bt(this, "splice", e);
	},
	toReversed() {
		return At(this).toReversed();
	},
	toSorted(e) {
		return At(this).toSorted(e);
	},
	toSpliced(...e) {
		return At(this).toSpliced(...e);
	},
	unshift(...e) {
		return Bt(this, "unshift", e);
	},
	values() {
		return Pt(this, "values", (e) => Mt(this, e));
	}
};
function Pt(e, t, n) {
	let r = jt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ bn(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Ft(a.next(), n), i !== It[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => Ft(a._next(), n);
	}
	return a;
}
function Ft(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var It = Array.prototype;
function Lt(e, t, n, r, i, a) {
	let o = jt(e), s = o !== e && !/* @__PURE__ */ bn(e), c = o[t];
	if (c !== It[t]) {
		let t = c.apply(e, a);
		return s ? Cn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, Mt(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function Rt(e, t, n, r) {
	let i = jt(e), a = i !== e && !/* @__PURE__ */ bn(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = Mt(e, t)), n.call(this, t, Mt(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? Mt(e, c) : c;
}
function zt(e, t, n) {
	let r = /* @__PURE__ */ P(e);
	Dt(r, "iterate", Et);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ xn(n[0]) ? (n[0] = /* @__PURE__ */ P(n[0]), r[t](...n)) : i;
}
function Bt(e, t, n = []) {
	gt(), it();
	let r = (/* @__PURE__ */ P(e))[t].apply(e, n);
	return at(), _t(), r;
}
var Vt = /* @__PURE__ */ v("__proto__,__v_isRef,__isVue"), Ht = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(re));
function Ut(e) {
	re(e) || (e = String(e));
	let t = /* @__PURE__ */ P(this);
	return Dt(t, "has", e), t.hasOwnProperty(e);
}
var Wt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? dn : un : i ? ln : cn).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = k(e);
		if (!r) {
			let e;
			if (a && (e = Nt[t])) return e;
			if (t === "hasOwnProperty") return Ut;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Tn(e) ? e : n);
		if ((re(t) ? Ht.has(t) : Vt(t)) || (r || Dt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Tn(o)) {
			let e = a && le(t) ? o : o.value;
			return r && N(e) ? /* @__PURE__ */ hn(e) : e;
		}
		return N(o) ? r ? /* @__PURE__ */ hn(o) : /* @__PURE__ */ pn(o) : o;
	}
}, Gt = class extends Wt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = k(e) && le(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ yn(i);
			if (!/* @__PURE__ */ bn(n) && !/* @__PURE__ */ yn(n) && (i = /* @__PURE__ */ P(i), n = /* @__PURE__ */ P(n)), !a && /* @__PURE__ */ Tn(i) && !/* @__PURE__ */ Tn(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : O(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Tn(e) ? e : r);
		return e === /* @__PURE__ */ P(r) && s && (o ? ve(n, i) && Ot(e, "set", t, n, i) : Ot(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = O(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && Ot(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return re(t) && Ht.has(t) || Dt(e, "has", t), n;
	}
	ownKeys(e) {
		return Dt(e, "iterate", k(e) ? "length" : wt), Reflect.ownKeys(e);
	}
}, Kt = class extends Wt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, qt = /* @__PURE__ */ new Gt(), Jt = /* @__PURE__ */ new Kt(), Yt = /* @__PURE__ */ new Gt(!0), Xt = /* @__PURE__ */ new Kt(!0), Zt = (e) => e, Qt = (e) => Reflect.getPrototypeOf(e);
function $t(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ P(i), o = A(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? Zt : t ? wn : Cn;
		return !t && Dt(a, "iterate", c ? Tt : wt), T(Object.create(l), { next() {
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
function en(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function tn(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ P(r), a = /* @__PURE__ */ P(n);
			e || (ve(n, a) && Dt(i, "get", n), Dt(i, "get", a));
			let { has: o } = Qt(i), s = t ? Zt : e ? wn : Cn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && Dt(/* @__PURE__ */ P(t), "iterate", wt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ P(n), i = /* @__PURE__ */ P(t);
			return e || (ve(t, i) && Dt(r, "has", t), Dt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ P(a), s = t ? Zt : e ? wn : Cn;
			return !e && Dt(o, "iterate", wt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return T(n, e ? {
		add: en("add"),
		set: en("set"),
		delete: en("delete"),
		clear: en("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ P(this), r = Qt(n), i = /* @__PURE__ */ P(e), a = !t && !/* @__PURE__ */ bn(e) && !/* @__PURE__ */ yn(e) ? i : e;
			return r.has.call(n, a) || ve(e, a) && r.has.call(n, e) || ve(i, a) && r.has.call(n, i) || (n.add(a), Ot(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ bn(n) || /* @__PURE__ */ yn(n) || (n = /* @__PURE__ */ P(n));
			let r = /* @__PURE__ */ P(this), { has: i, get: a } = Qt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ P(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? ve(n, s) && Ot(r, "set", e, n, s) : Ot(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ P(this), { has: n, get: r } = Qt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ P(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Ot(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ P(this), t = e.size !== 0, n = e.clear();
			return t && Ot(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = $t(r, e, t);
	}), n;
}
function nn(e, t) {
	let n = tn(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(O(n, i) && i in r ? n : r, i, a);
}
var rn = { get: /* @__PURE__ */ nn(!1, !1) }, an = { get: /* @__PURE__ */ nn(!1, !0) }, on = { get: /* @__PURE__ */ nn(!0, !1) }, sn = { get: /* @__PURE__ */ nn(!0, !0) }, cn = /* @__PURE__ */ new WeakMap(), ln = /* @__PURE__ */ new WeakMap(), un = /* @__PURE__ */ new WeakMap(), dn = /* @__PURE__ */ new WeakMap();
function fn(e) {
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
function pn(e) {
	return /* @__PURE__ */ yn(e) ? e : _n(e, !1, qt, rn, cn);
}
// @__NO_SIDE_EFFECTS__
function mn(e) {
	return _n(e, !1, Yt, an, ln);
}
// @__NO_SIDE_EFFECTS__
function hn(e) {
	return _n(e, !0, Jt, on, un);
}
// @__NO_SIDE_EFFECTS__
function gn(e) {
	return _n(e, !0, Xt, sn, dn);
}
function _n(e, t, n, r, i) {
	if (!N(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = fn(se(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function vn(e) {
	return /* @__PURE__ */ yn(e) ? /* @__PURE__ */ vn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function yn(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function bn(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function xn(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ P(t) : e;
}
function Sn(e) {
	return !O(e, "__v_skip") && Object.isExtensible(e) && be(e, "__v_skip", !0), e;
}
var Cn = (e) => N(e) ? /* @__PURE__ */ pn(e) : e, wn = (e) => N(e) ? /* @__PURE__ */ hn(e) : e;
// @__NO_SIDE_EFFECTS__
function Tn(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return Dn(e, !1);
}
// @__NO_SIDE_EFFECTS__
function En(e) {
	return Dn(e, !0);
}
function Dn(e, t) {
	return /* @__PURE__ */ Tn(e) ? e : new On(e, t);
}
var On = class {
	constructor(e, t) {
		this.dep = new xt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ P(e), this._value = t ? e : Cn(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ bn(e) || /* @__PURE__ */ yn(e);
		e = n ? e : /* @__PURE__ */ P(e), ve(e, t) && (this._rawValue = e, this._value = n ? e : Cn(e), this.dep.trigger());
	}
};
function kn(e) {
	e.dep && e.dep.trigger();
}
function An(e) {
	return /* @__PURE__ */ Tn(e) ? e.value : e;
}
function jn(e) {
	return j(e) ? e() : An(e);
}
var Mn = {
	get: (e, t, n) => t === "__v_raw" ? e : An(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Tn(i) && !/* @__PURE__ */ Tn(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Nn(e) {
	return /* @__PURE__ */ vn(e) ? e : new Proxy(e, Mn);
}
var Pn = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new xt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function Fn(e) {
	return new Pn(e);
}
// @__NO_SIDE_EFFECTS__
function In(e) {
	let t = k(e) ? Array(e.length) : {};
	for (let n in e) t[n] = Bn(e, n);
	return t;
}
var Ln = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = re(t) ? t : String(t), this._raw = /* @__PURE__ */ P(e);
		let r = !0, i = e;
		if (!k(e) || re(this._key) || !le(this._key)) do
			r = !/* @__PURE__ */ xn(i) || /* @__PURE__ */ bn(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = An(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ Tn(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ Tn(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return kt(this._raw, this._key);
	}
}, Rn = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function zn(e, t, n) {
	return /* @__PURE__ */ Tn(e) ? e : j(e) ? new Rn(e) : N(e) && arguments.length > 1 ? Bn(e, t, n) : /* @__PURE__ */ F(e);
}
function Bn(e, t, n) {
	return new Ln(e, t, n);
}
var Vn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new xt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = yt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && Ze !== this) return rt(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return lt(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Hn(e, t, n = !1) {
	let r, i;
	return j(e) ? r = e : (r = e.get, i = e.set), new Vn(r, i, n);
}
var Un = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, Wn = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, Gn = {}, Kn = /* @__PURE__ */ new WeakMap(), qn = void 0;
function Jn() {
	return qn;
}
function Yn(e, t = !1, n = qn) {
	if (n) {
		let t = Kn.get(n);
		t || Kn.set(n, t = []), t.push(e);
	}
}
function Xn(e, t, n = y) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ bn(e) || i === !1 || i === 0 ? Zn(e, 1) : Zn(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ Tn(e) ? (d = () => e.value, m = /* @__PURE__ */ bn(e)) : /* @__PURE__ */ vn(e) ? (d = () => l(e), m = !0) : k(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ vn(e) || /* @__PURE__ */ bn(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ Tn(e)) return e.value;
		if (/* @__PURE__ */ vn(e)) return l(e);
		if (j(e)) return c ? c(e, 2) : e();
	})) : d = j(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			gt();
			try {
				f();
			} finally {
				_t();
			}
		}
		let t = qn;
		qn = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			qn = t;
		}
	} : x, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => Zn(e(), t);
	}
	let g = Ye(), _ = () => {
		u.stop(), g && g.active && E(g.effects, u);
	};
	if (a && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				_();
			}
		};
	}
	let v = h ? Array(e.length).fill(Gn) : Gn, b = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => ve(e, v[t])) : ve(n, v))) {
					let e = qn;
					gt();
					try {
						f && f(), qn = u;
						let e = [
							n,
							v === Gn ? void 0 : h && v[0] === Gn ? [] : v,
							p
						];
						v = n, c ? c(t, 3, e) : t(...e);
					} finally {
						qn = e, _t();
					}
				}
			} else u.run();
		}
	};
	return s && s(b), u = new $e(d), u.scheduler = o ? () => o(b, !1) : b, p = (e) => Yn(e, !1, u), f = u.onStop = () => {
		let e = Kn.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			Kn.delete(u);
		}
	}, t ? r ? b(!0) : v = u.run() : o ? o(b.bind(null, !0), !0) : u.run(), _.pause = u.pause.bind(u), _.resume = u.resume.bind(u), _.stop = _, _;
}
function Zn(e, t = Infinity, n) {
	if (t <= 0 || !N(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Tn(e)) Zn(e.value, t, n);
	else if (k(e)) for (let r = 0; r < e.length; r++) Zn(e[r], t, n);
	else if (ee(e) || A(e)) e.forEach((e) => {
		Zn(e, t, n);
	});
	else if (ce(e)) {
		for (let r in e) Zn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Zn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var Qn = [];
function $n(e) {
	Qn.push(e);
}
function er() {
	Qn.pop();
}
function tr(e, t) {}
var nr = {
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
}, rr = {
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
function ir(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		or(e, t, n);
	}
}
function ar(e, t, n, r) {
	if (j(e)) {
		let i = ir(e, t, n, r);
		return i && ie(i) && i.catch((e) => {
			or(e, t, n);
		}), i;
	}
	if (k(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(ar(e[a], t, n, r));
		return i;
	}
}
function or(e, t, n, r = !0) {
	let i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: o } = t && t.appContext.config || y;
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
			gt(), ir(a, null, 10, [
				e,
				i,
				o
			]), _t();
			return;
		}
	}
	sr(e, n, i, r, o);
}
function sr(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var cr = [], lr = -1, ur = [], dr = null, fr = 0, pr = /* @__PURE__ */ Promise.resolve(), mr = null;
function hr(e) {
	let t = mr || pr;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function gr(e) {
	let t = lr + 1, n = cr.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = cr[r], a = wr(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function _r(e) {
	if (!(e.flags & 1)) {
		let t = wr(e), n = cr[cr.length - 1];
		!n || !(e.flags & 2) && t >= wr(n) ? cr.push(e) : cr.splice(gr(t), 0, e), e.flags |= 1, vr();
	}
}
function vr() {
	mr ||= pr.then(Tr);
}
function yr(e) {
	if (!k(e)) dr && e.id === -1 ? dr.splice(fr + 1, 0, e) : e.flags & 1 || (ur.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) ur.push(e[t]);
	vr();
}
function br(e, t, n, r = lr + 1) {
	for (; r < cr.length; r++) {
		let n = cr[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			cr.splice(r, 1), r = e ? r - 1 : lr, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function xr(e, t, n = 0) {
	if (ur.length) {
		let e = ur, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < ur.length; i++) {
				let a = ur[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? ur[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => wr(e) - wr(t));
		if (ur.length = r, dr) {
			for (let e = 0; e < i.length; e++) dr.push(i[e]);
			return;
		}
		for (dr = i, fr = 0; fr < dr.length; fr++) {
			let e = dr[fr];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		dr = null, fr = 0;
	}
}
var Sr = !1;
function Cr(e, t) {
	if (Sr) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(ur);
	e(), Sr = !0;
	try {
		br(void 0, t), xr(void 0, n, t);
	} finally {
		Sr = !1;
	}
}
var wr = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function Tr(e) {
	try {
		for (lr = 0; lr < cr.length; lr++) {
			let e = cr[lr];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), ir(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; lr < cr.length; lr++) {
			let e = cr[lr];
			e && (e.flags &= -2);
		}
		lr = -1, cr.length = 0, xr(e), mr = null, (cr.length || ur.length) && Tr(e);
	}
}
var Er, Dr = [];
function Or(e, t) {
	Er = e, Er ? (Er.enabled = !0, Dr.forEach(({ event: e, args: t }) => Er.emit(e, ...t)), Dr = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		Or(e, t);
	}), setTimeout(() => {
		Er || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, Dr = []);
	}, 3e3)) : Dr = [];
}
var kr = null, Ar = null;
function jr(e) {
	let t = kr;
	return kr = e, Ar = e && e.type.__scopeId || null, t;
}
function Mr(e) {
	Ar = e;
}
function Nr() {
	Ar = null;
}
var Pr = (e) => Fr;
function Fr(e, t = kr, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Ls(-1);
		let i = jr(t), a = Ns.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Ns.length; e > a; e--) Fs();
			jr(i), r._d && Ls(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Ir(e, t) {
	if (kr === null) return e;
	let n = Dc(kr), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = y] = t[e];
		i && (j(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Zn(a), r.push({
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
function Lr(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (gt(), ar(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), _t());
	}
}
function Rr(e, t) {
	if (lc) {
		let n = lc.provides, r = lc.parent && lc.parent.provides;
		r === n && (n = lc.provides = Object.create(r)), n[e] = t;
	}
}
function zr(e, t, n = !1) {
	let r = uc();
	if (r || To) {
		let i = To ? To._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && j(t) ? t.call(r && r.proxy) : t;
	}
}
function Br() {
	return !!(uc() || To);
}
var Vr = /* @__PURE__ */ Symbol.for("v-scx"), Hr = () => zr(Vr);
function Ur(e, t) {
	return qr(e, null, t);
}
function Wr(e, t) {
	return qr(e, null, { flush: "post" });
}
function Gr(e, t) {
	return qr(e, null, { flush: "sync" });
}
function Kr(e, t, n) {
	return qr(e, t, n);
}
function qr(e, t, n = y) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = T({}, n), c = t && r || !t && a !== "post", l;
	if (gc) {
		if (a === "sync") {
			let e = Hr();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = x, e.resume = x, e.pause = x, e;
		}
	}
	let u = lc;
	s.call = (e, t, n) => ar(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, is(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : _r(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Xn(e, t, s);
	return gc && (l ? l.push(f) : c && f()), f;
}
function Jr(e, t, n) {
	let r = this.proxy, i = M(e) ? e.includes(".") ? Yr(r, e) : () => r[e] : e.bind(r, r), a;
	j(t) ? a = t : (a = t.handler, n = t);
	let o = pc(this), s = qr(i, a.bind(r), n);
	return o(), s;
}
function Yr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Xr = /* @__PURE__ */ new WeakMap(), Zr = /* @__PURE__ */ Symbol("_vte"), Qr = (e) => e.__isTeleport, $r = (e) => e && (e.disabled || e.disabled === ""), ei = (e) => e && (e.defer || e.defer === ""), ti = (e) => typeof SVGElement < "u" && e instanceof SVGElement, ni = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, ri = (e, t) => {
	let n = e && e.to;
	return M(n) ? t ? t(n) : null : n;
}, ii = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = $r(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = $r(e.props), r = e.target = ri(e.props, m), a = li(r, e, h, p);
			r && (o !== "svg" && ti(r) ? o = "svg" : o !== "mathml" && ni(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ci(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (Xr.get(e) === t) {
					if (Xr.delete(e), $r(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), ci(e, !0);
					}
					x(e);
				}
			};
			Xr.set(e, t), is(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), ei(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), ci(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = Xr.get(e);
			if (u) {
				u.flags |= 8, Xr.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = $r(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || ti(p) ? o = "svg" : (o === "mathml" || ni(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), ds(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : ai(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = ri(t.props, m);
				e && (t.target = e, ai(t, e, null, l, 0));
			} else g && ai(t, p, h, l, 1);
			ci(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = $r(f), m = a || !p, h = Xr.get(e);
		if (h && (h.flags |= 8, Xr.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: ai,
	hydrate: oi
};
function ai(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !Xr.has(e) && (!d || $r(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function oi(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
	let m = t.target = ri(t.props, c), h = $r(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || li(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || li(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ci(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var si = ii;
function ci(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function li(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Zr] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var ui = /* @__PURE__ */ Symbol("_leaveCb"), di = /* @__PURE__ */ Symbol("_enterCb");
function fi() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return va(() => {
		e.isMounted = !0;
	}), xa(() => {
		e.isUnmounting = !0;
	}), e;
}
var pi = [Function, Array], mi = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: pi,
	onEnter: pi,
	onAfterEnter: pi,
	onEnterCancelled: pi,
	onBeforeLeave: pi,
	onLeave: pi,
	onAfterLeave: pi,
	onLeaveCancelled: pi,
	onBeforeAppear: pi,
	onAppear: pi,
	onAfterAppear: pi,
	onAppearCancelled: pi
}, hi = {
	name: "BaseTransition",
	props: mi,
	setup(e, { slots: t }) {
		let n = uc(), r = fi();
		return () => {
			let i = t.default && Ci(t.default(), !0), a = i && i.length ? gi(i) : n.subTree ? $s() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ P(e), { mode: s } = o;
			if (r.isLeaving) return bi(a);
			let c = xi(a);
			if (!c) return bi(a);
			let l = yi(c, o, r, n, (e) => l = e);
			c.type !== js && Si(c, l);
			let u = n.subTree && xi(n.subTree);
			if (u && u.type !== js && !Hs(u, c) && wi(n.subTree)) {
				let e = yi(u, o, r, n);
				if (Si(u, e), s === "out-in" && c.type !== js) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, bi(a);
				s === "in-out" && c.type !== js ? e.delayLeave = (e, t, n) => {
					let i = vi(r, u);
					i[String(u.key)] = u, e[ui] = () => {
						t(), e[ui] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function gi(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== js) {
			t = n;
			break;
		}
	}
	return t;
}
var _i = hi;
function vi(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function yi(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = vi(n, e), S = (e, t) => {
		e && ar(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), k(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = g || c;
				else return;
			}
			t[ui] && t[ui](!0);
			let i = x[b];
			if (i && Hs(e, i)) {
				let e = i.el[ui];
				if (!e) {
					let t = wi(i);
					e = t && t.el[ui];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(t) {
			if (x[b] === e) return;
			let r = l, i = u, o = d;
			if (!n.isMounted) {
				if (a) r = _ || l, i = v || u, o = y || d;
				else return;
			}
			let s = !1;
			t[di] = (e) => {
				s || (s = !0, S(e ? o : i, [t]), w.delayedLeave && w.delayedLeave(), t[di] = void 0);
			};
			let c = t[di].bind(null, !1);
			r ? C(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[di] && t[di](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[ui] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[ui] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[ui].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let a = yi(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return w;
}
function bi(e) {
	if (oa(e)) return e = Xs(e), e.children = null, e;
}
function xi(e) {
	if (!oa(e)) return Qr(e.type) && e.children ? gi(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && j(n.default)) return n.default();
	}
}
function Si(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Si(Qr(n.type) && xi(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === ks && k(e.children)) {
		let n = No(e.children, !1);
		n && Si(n, t);
	}
}
function Ci(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === ks ? (o.patchFlag & 128 && i++, r = r.concat(Ci(o.children, t, s))) : (t || o.type !== js) && r.push(s == null ? o : Xs(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function wi(e) {
	if (e.component) return wi(e.component.subTree);
	if (e.type === ks) {
		let t = k(e.children) && No(e.children, !1);
		return t ? wi(t) : void 0;
	}
	if (e.type !== js) return e;
}
// @__NO_SIDE_EFFECTS__
function Ti(e, t) {
	return j(e) ? /* @__PURE__ */ T({ name: e.name }, t, { setup: e }) : e;
}
function Ei() {
	let e = uc();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Di(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function Oi(e) {
	let t = uc(), n = /* @__PURE__ */ En(null);
	if (t) {
		let r = t.refs === y ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function ki(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var Ai = /* @__PURE__ */ new WeakMap();
function ji(e, t, n, r, i = !1) {
	if (k(e)) {
		e.forEach((e, a) => ji(e, t && (k(t) ? t[a] : t), n, r, i));
		return;
	}
	if (ra(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && ji(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Dc(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === y ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ P(d), p = d === y ? S : (e) => !ki(u, e) && O(f, e), m = (e, t) => !(t && ki(u, t));
	if (l != null && l !== c) {
		if (Mi(t), M(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ Tn(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (j(c)) ir(c, s, 12, [o, u]);
	else {
		let t = M(c), r = /* @__PURE__ */ Tn(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? p(c) ? d[c] : u[c] : m(c) || !e.k ? c.value : u[e.k];
					if (i) k(n) && E(n, a);
					else if (k(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], p(c) && (d[c] = u[c]);
					else {
						let t = [a];
						m(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, p(c) && (d[c] = o)) : r && (m(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), Ai.delete(e);
				};
				t.id = -1, Ai.set(e, t), is(t, n);
			} else Mi(e), s();
		}
	}
}
function Mi(e) {
	let t = Ai.get(e);
	t && (t.flags |= 8, Ai.delete(e));
}
var Ni = !1, Pi = () => {
	Ni ||= (console.error("Hydration completed but contains mismatches."), !0);
}, Fi = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", Ii = (e) => e.namespaceURI.includes("MathML"), Li = (e) => {
	if (e.nodeType === 1) {
		if (Fi(e)) return "svg";
		if (Ii(e)) return "mathml";
	}
}, Ri = (e) => e.nodeType === 8;
function zi(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: c, createComment: l } } = e, u = (e, t) => {
		t.hasChildNodes() ? (d(t.firstChild, e, null, null, null), xr(), t._vnode = e) : (n(null, e, t), xr(), t._vnode = e);
	}, d = (n, r, s, l, u, y = !1) => {
		y ||= !!r.dynamicChildren;
		let b = Ri(n) && n.data === "[", x = () => h(n, r, s, l, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: T } = r, E = n.nodeType;
		r.el = n, T === -2 && (y = !1, r.dynamicChildren = null);
		let D = null;
		switch (S) {
			case As:
				E === 3 ? (n.data !== r.children && (Pi(), n.data = r.children), D = a(n)) : r.children === "" ? (c(r.el = i(""), o(n), n), D = n) : D = x();
				break;
			case js:
				v(n) ? (D = a(n), _(r.el = n.content.firstChild, n, s)) : D = E !== 8 || b ? x() : a(n);
				break;
			case Ms:
				if (b && (n = a(n), E = n.nodeType), E === 1 || E === 3) {
					D = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += D.nodeType === 1 ? D.outerHTML : D.data), t === r.staticCount - 1 && (r.anchor = D), D = a(D);
					return b ? a(D) : D;
				}
				x();
				break;
			case ks:
				D = b ? m(n, r, s, l, u, y) : x();
				break;
			default: if (w & 1) D = (E !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !v(n) ? x() : f(n, r, s, l, u, y);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (D = b ? g(n) : Ri(n) && n.data === "teleport start" ? g(n, n.data, "teleport end") : a(n), t(r, e, null, s, l, Li(e), y), (ra(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = qs(Ms), t.anchor = D ? D.previousSibling : e.lastChild) : t = n.nodeType === 3 ? Zs("") : qs(n.nodeType === 8 ? js : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? D = E === 8 ? r.type.hydrate(n, r, s, l, u, y, e, p) : x() : w & 128 && (D = r.type.hydrate(n, r, s, l, Li(o(n)), u, y, e, d));
		}
		return C != null && ji(C, null, l, r), D;
	}, f = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: c, dynamicProps: l, props: u, patchFlag: d, shapeFlag: f, dirs: m, transition: h } = t, g = c === "input" || c === "option", y = !!l;
		if (g || y || d !== -1) {
			m && Lr(t, null, n, "created");
			let c = !1;
			if (v(e)) {
				c = us(null, h) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (c) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), h.beforeEnter(r);
				}
				_(r, e, n), t.el = e = r;
			}
			if (f & 16 && !(u && (u.innerHTML || u.textContent))) {
				let r = p(e.firstChild, t, e, n, i, a, o);
				for (r && !Wi(e, 1) && Pi(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (f & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (Wi(e, 0) || Pi(), e.textContent = t.children);
			}
			if (u) {
				if (g || y || !o || d & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in u) if (g && (a.endsWith("value") || a === "indeterminate") || C(a) && !ue(a) || a[0] === "." || t && !ue(a) || l && l.includes(a)) {
						if (Vi(e, a, u[a])) continue;
						r(e, a, null, u[a], i, n);
					}
				} else if (u.onClick) r(e, "onClick", null, u.onClick, void 0, n);
				else if (d & 4 && /* @__PURE__ */ vn(u.style)) for (let e in u.style) u.style[e];
			}
			let b;
			(b = u && u.onVnodeBeforeMount) && ic(b, n, t), m && Lr(t, null, n, "beforeMount"), ((b = u && u.onVnodeMounted) || m || c) && Es(() => {
				b && ic(b, n, t), c && h.enter(e), m && Lr(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, p = (e, t, r, o, s, l, u) => {
		u ||= !!t.dynamicChildren;
		let f = t.children, p = f.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? f[t] : f[t] = ec(f[t]), g = h.type === As;
			e ? (g && !u && t + 1 < p && ec(f[t + 1]).type === As && (c(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = d(e, h, o, s, l, u)) : g && !h.children ? c(h.el = i(""), r) : (m || (m = !0, Wi(r, 1) || Pi()), n(null, h, r, null, o, s, Li(r), l));
		}
		return e;
	}, m = (e, t, n, r, i, s) => {
		let { slotScopeIds: u } = t;
		u && (i = i ? i.concat(u) : u);
		let d = o(e), f = p(a(e), t, d, n, r, i, s);
		return f && Ri(f) && f.data === "]" ? a(t.anchor = f) : (Pi(), c(t.anchor = l("]"), d, f), f);
	}, h = (e, t, r, i, c, l) => {
		if (Ki(e, t) || Pi(), t.el = null, l) {
			let t = g(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, Li(d), c), r && (r.vnode.el = t.el, zo(r, t.el)), u;
	}, g = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && Ri(e) && (e.data === t && r++, e.data === n)) {
			if (r === 0) return a(e);
			r--;
		}
		return e;
	}, _ = (e, t, n) => {
		let r = t.parentNode;
		r && r.replaceChild(e, t);
		let i = n;
		for (; i;) i.vnode.el === t && (i.vnode.el = i.subTree.el = e), i = i.parent;
	}, v = (e) => e.nodeType === 1 && e.tagName === "TEMPLATE";
	return [u, d];
}
var Bi = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function Vi(e, t, n) {
	return Bi.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var Hi = "data-allow-mismatch", Ui = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function Wi(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(Hi);) e = e.parentElement;
	return Gi(e && e.getAttribute(Hi), t);
}
function Gi(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(Ui[t]);
	}
}
function Ki(e, t) {
	return Wi(e.parentElement, 1) || qi(e) || Ji(t);
}
function qi(e) {
	return e.nodeType === 1 && Gi(e.getAttribute(Hi), 1);
}
function Ji({ props: e }) {
	let t = e && e[Hi];
	return typeof t == "string" && Gi(t, 1);
}
var Yi = we().requestIdleCallback || ((e) => setTimeout(e, 1)), Xi = we().cancelIdleCallback || ((e) => clearTimeout(e)), Zi = (e = 1e4) => (t) => {
	let n = Yi(t, { timeout: e });
	return () => Xi(n);
};
function Qi(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var $i = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (Qi(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, ea = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, ta = (e = []) => (t, n) => {
	M(e) && (e = [e]);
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
function na(e, t) {
	if (Ri(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Ri(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var ra = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function ia(e) {
	j(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ Ti({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => na(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = lc;
			if (Di(e), u) return () => aa(u, e);
			let t = (t) => {
				l = null, or(t, e, 13, !r);
			};
			if (s && e.suspense || gc) return p().then((t) => () => aa(t, e)).catch((e) => (t(e), () => r ? qs(r, { error: e }) : null));
			let a = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(), d = /* @__PURE__ */ F(!!i), f, m;
			return Sa(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && oa(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return aa(u, e);
				if (c.value && r) return qs(r, { error: c.value });
				if (n && !d.value) return aa(n, e);
			};
		}
	});
}
function aa(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = qs(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var oa = (e) => e.type.__isKeepAlive, sa = {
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
		let n = uc(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), is(() => {
				a.isDeactivated = !1, a.a && ye(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && ic(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = e.component;
			ms(t.m), ms(t.a), l(e, f, null, 1, s), is(() => {
				t.da && ye(t.da);
				let n = e.props && e.props.onVnodeUnmounted;
				n && ic(n, t.parent, e), t.isDeactivated = !0;
			}, s);
		};
		function p(e) {
			pa(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = Oc(ra(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !Hs(t, o)) ? p(t) : o && (pa(o), t && pa(t)), i.delete(e), a.delete(e);
		}
		Kr(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => ca(e, t)), t && m((e) => !ca(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			g != null && (gs(n.subTree.type) ? is(() => {
				let e = ma(n.subTree);
				e.component && i.set(g, e);
			}, n.subTree.suspense) : i.set(g, ma(n.subTree)));
		};
		return va(_), ba(_), xa(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = ma(t);
				if (e.type === i.type && e.key === i.key) {
					pa(i);
					let e = i.component.da;
					e && is(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!Vs(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = ma(r);
			if (s.type === js) return o = null, s;
			let c = s.type, l = Oc(ra(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !ca(u, l)) || d && l && ca(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = Xs(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && Si(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, gs(r.type) ? r : s;
		};
	}
};
function ca(e, t) {
	return k(e) ? e.some((e) => ca(e, t)) : M(e) ? e.split(",").includes(t) : ne(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function la(e, t) {
	da(e, "a", t);
}
function ua(e, t) {
	da(e, "da", t);
}
function da(e, t, n = lc) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (ha(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) oa(e.parent.vnode) && fa(r, t, n, e), e = e.parent;
	}
}
function fa(e, t, n, r) {
	let i = ha(t, e, r, !0);
	Sa(() => {
		E(r[t], i);
	}, n);
}
function pa(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function ma(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function ha(e, t, n = lc, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			gt();
			let i = pc(n), a = ar(t, n, e, r);
			return i(), _t(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var ga = (e) => (t, n = lc) => {
	gc && e !== "sp" || ha(e, (...e) => t(...e), n);
}, _a = ga("bm"), va = ga("m"), ya = ga("bu"), ba = ga("u"), xa = ga("bum"), Sa = ga("um"), Ca = ga("sp"), wa = ga("rtg"), Ta = ga("rtc");
function Ea(e, t = lc) {
	ha("ec", e, t);
}
var Da = "components", Oa = "directives";
function ka(e, t) {
	return Na(Da, e, !0, t) || e;
}
var Aa = /* @__PURE__ */ Symbol.for("v-ndc");
function ja(e) {
	return M(e) ? Na(Da, e, !1) || e : e || Aa;
}
function Ma(e) {
	return Na(Oa, e);
}
function Na(e, t, n = !0, r = !1) {
	let i = kr || lc;
	if (i) {
		let n = i.type;
		if (e === Da) {
			let e = Oc(n, !1);
			if (e && (e === t || e === pe(t) || e === ge(pe(t)))) return n;
		}
		let a = Pa(i[e] || n[e], t) || Pa(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Pa(e, t) {
	return e && (e[t] || e[pe(t)] || e[ge(pe(t))]);
}
function Fa(e, t, n, r) {
	let i, a = n && n[r], o = k(e);
	if (o || M(e)) {
		let n = o && /* @__PURE__ */ vn(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ bn(e), s = /* @__PURE__ */ yn(e), e = jt(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? wn(Cn(e[n])) : Cn(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (N(e)) {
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
function Ia(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (k(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function La(e, t, n, r, i, a) {
	if (n ??= {}, kr.ce || kr.parent && ra(kr.parent) && kr.parent.ce) {
		let e = a != null && n.key == null ? T({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), I(), Bs(ks, null, [qs("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Ns.length;
	I();
	let c;
	try {
		let i = o && Ra(o(n)), s = n.key || a || i && i.key;
		c = Bs(ks, { key: (s && !re(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Ns.length; e > s; e--) Fs();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Ra(e) {
	return e.some((e) => !Vs(e) || !(e.type === js || e.type === ks && !Ra(e.children))) ? e : null;
}
function za(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : _e(r)] = e[r];
	return n;
}
var Ba = (e) => e ? hc(e) ? Dc(e) : Ba(e.parent) : null, Va = /* @__PURE__ */ T(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Ba(e.parent),
	$root: (e) => Ba(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => fo(e),
	$forceUpdate: (e) => e.f ||= () => {
		_r(e.update);
	},
	$nextTick: (e) => e.n ||= hr.bind(e.proxy),
	$watch: (e) => Jr.bind(e)
}), Ha = (e, t) => e !== y && !e.__isScriptSetup && O(e, t), Ua = {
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
			else if (Ha(r, t)) return o[t] = 1, r[t];
			else if (i !== y && O(i, t)) return o[t] = 2, i[t];
			else if (O(a, t)) return o[t] = 3, a[t];
			else if (n !== y && O(n, t)) return o[t] = 4, n[t];
			else oo && (o[t] = 0);
		}
		let l = Va[t], u, d;
		if (l) return t === "$attrs" && Dt(e.attrs, "get", ""), l(e);
		if ((u = s.__cssModules) && (u = u[t])) return u;
		if (n !== y && O(n, t)) return o[t] = 4, n[t];
		if (d = c.config.globalProperties, O(d, t)) return d[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Ha(i, t) ? (i[t] = n, !0) : r !== y && O(r, t) ? (r[t] = n, !0) : O(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || e !== y && s[0] !== "$" && O(e, s) || Ha(t, s) || O(a, s) || O(r, s) || O(Va, s) || O(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? O(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, Wa = /* @__PURE__ */ T({}, Ua, {
	get(e, t) {
		if (t !== Symbol.unscopables) return Ua.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !Te(t);
	}
});
function Ga() {
	return null;
}
function Ka() {
	return null;
}
function qa(e) {}
function Ja(e) {}
function Ya() {
	return null;
}
function Xa() {}
function Za(e, t) {
	return null;
}
function Qa() {
	return eo("useSlots").slots;
}
function $a() {
	return eo("useAttrs").attrs;
}
function eo(e) {
	let t = uc();
	return t.setupContext ||= Ec(t);
}
function to(e) {
	return k(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function no(e, t) {
	let n = to(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? k(r) || j(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function ro(e, t) {
	return !e || !t ? e || t : k(e) && k(t) ? e.concat(t) : T({}, to(e), to(t));
}
function io(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function ao(e) {
	let t = uc(), n = gc, r = e();
	mc(), n && fc(!1);
	let i = () => {
		pc(t), n && fc(!0);
	}, a = () => {
		uc() !== t && t.scope.off(), mc(), n && fc(!1);
	};
	return ie(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var oo = !0;
function so(e) {
	let t = fo(e), n = e.proxy, r = e.ctx;
	oo = !1, t.beforeCreate && lo(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: v, destroyed: y, unmounted: b, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: E, expose: D, inheritAttrs: O, components: A, directives: ee, filters: te } = t;
	if (l && co(l, r, null), o) for (let e in o) {
		let t = o[e];
		j(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		N(t) && (e.data = /* @__PURE__ */ pn(t));
	}
	if (oo = !0, a) for (let e in a) {
		let t = a[e], i = L({
			get: j(t) ? t.bind(n, n) : j(t.get) ? t.get.bind(n, n) : x,
			set: !j(t) && j(t.set) ? t.set.bind(n) : x
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) uo(s[e], r, n, e);
	if (c) {
		let e = j(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Rr(t, e[t]);
		});
	}
	u && lo(u, e, "c");
	function ne(e, t) {
		k(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (ne(_a, d), ne(va, f), ne(ya, p), ne(ba, m), ne(la, h), ne(ua, g), ne(Ea, T), ne(Ta, C), ne(wa, w), ne(xa, v), ne(Sa, b), ne(Ca, E), k(D)) {
		if (D.length) {
			let t = e.exposed ||= {};
			D.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	S && e.render === x && (e.render = S), O != null && (e.inheritAttrs = O), A && (e.components = A), ee && (e.directives = ee), E && Di(e);
}
function co(e, t, n = x) {
	k(e) && (e = _o(e));
	for (let n in e) {
		let r = e[n], i;
		i = N(r) ? "default" in r ? zr(r.from || n, r.default, !0) : zr(r.from || n) : zr(r), /* @__PURE__ */ Tn(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function lo(e, t, n) {
	ar(k(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function uo(e, t, n, r) {
	let i = r.includes(".") ? Yr(n, r) : () => n[r];
	if (M(e)) {
		let n = t[e];
		j(n) && Kr(i, n);
	} else if (j(e)) Kr(i, e.bind(n));
	else if (N(e)) {
		if (k(e)) e.forEach((e) => uo(e, t, n, r));
		else {
			let r = j(e.handler) ? e.handler.bind(n) : t[e.handler];
			j(r) && Kr(i, r, e);
		}
	}
}
function fo(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => po(c, e, o, !0)), po(c, t, o)), N(t) && a.set(t, c), c;
}
function po(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && po(e, a, n, !0), i && i.forEach((t) => po(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = mo[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var mo = {
	data: ho,
	props: bo,
	emits: bo,
	methods: yo,
	computed: yo,
	beforeCreate: vo,
	created: vo,
	beforeMount: vo,
	mounted: vo,
	beforeUpdate: vo,
	updated: vo,
	beforeDestroy: vo,
	beforeUnmount: vo,
	destroyed: vo,
	unmounted: vo,
	activated: vo,
	deactivated: vo,
	errorCaptured: vo,
	serverPrefetch: vo,
	components: yo,
	directives: yo,
	watch: xo,
	provide: ho,
	inject: go
};
function ho(e, t) {
	return t ? e ? function() {
		return T(j(e) ? e.call(this, this) : e, j(t) ? t.call(this, this) : t);
	} : t : e;
}
function go(e, t) {
	return yo(_o(e), _o(t));
}
function _o(e) {
	if (k(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function vo(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function yo(e, t) {
	return e ? T(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function bo(e, t) {
	return e ? k(e) && k(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : T(/* @__PURE__ */ Object.create(null), to(e), to(t ?? {})) : t;
}
function xo(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = T(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = vo(e[r], t[r]);
	return n;
}
function So() {
	return {
		app: null,
		config: {
			isNativeTag: S,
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
var Co = 0;
function wo(e, t) {
	return function(n, r = null) {
		j(n) || (n = T({}, n)), r != null && !N(r) && (r = null);
		let i = So(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: Co++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Pc,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && j(e.install) ? (a.add(e), e.install(c, ...t)) : j(e) && (a.add(e), e(c, ...t))), c;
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
					let u = c._ceVNode || qs(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Dc(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (ar(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = To;
				To = c;
				try {
					return e();
				} finally {
					To = t;
				}
			}
		};
		return c;
	};
}
var To = null;
function Eo(e, t, n = y) {
	let r = uc(), i = pe(t), a = he(t), o = Do(e, i), s = Fn((o, s) => {
		let c, l = y, u;
		return Gr(() => {
			let t = e[i];
			ve(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!ve(o, c) && !(l !== y && ve(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), ve(e, l) && (ve(e, o) && !ve(o, u) || f && l !== y && !ve(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || y : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var Do = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${pe(t)}Modifiers`] || e[`${he(t)}Modifiers`];
function Oo(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || y, i = n, a = t.startsWith("update:"), o = a && Do(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => M(e) ? e.trim() : e)), o.number && (i = i.map(xe)));
	let s, c = r[s = _e(t)] || r[s = _e(pe(t))];
	!c && a && (c = r[s = _e(he(t))]), c && ar(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, ar(l, e, 6, i);
	}
}
var ko = /* @__PURE__ */ new WeakMap();
function Ao(e, t, n = !1) {
	let r = n ? ko : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!j(e)) {
		let r = (e) => {
			let n = Ao(e, t, !0);
			n && (s = !0, T(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (N(e) && r.set(e, null), null) : (k(a) ? a.forEach((e) => o[e] = null) : T(o, a), N(e) && r.set(e, o), o);
}
function jo(e, t) {
	return !e || !C(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), O(e, t[0].toLowerCase() + t.slice(1)) || O(e, he(t)) || O(e, t));
}
function Mo(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = jr(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = ec(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = ec(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : Po(s);
		}
	} catch (t) {
		Ns.length = 0, or(t, e, 1), _ = qs(js);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(w) && (v = Fo(v, a)), y = Xs(y, v, !1, !0));
	}
	return n.dirs && (y = Xs(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && Si(Qr(y.type) && xi(y) || y, n.transition), _ = y, jr(g), _;
}
function No(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Vs(r)) {
			if (r.type !== js || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var Po = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || C(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Fo = (e, t) => {
	let n = {};
	for (let r in e) w(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function Io(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? Lo(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (Ro(o, r, n) && !jo(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || Lo(r, o, l) : !!o;
	return !1;
}
function Lo(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!O(e, a) || Ro(t, e, a) && !jo(n, a)) return !0;
	}
	return !1;
}
function Ro(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && N(r) && N(i) ? !ze(r, i) : r !== i;
}
function zo({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var Bo = {}, Vo = () => Object.create(Bo), Ho = (e) => Object.getPrototypeOf(e) === Bo;
function Uo(e, t, n, r = !1) {
	let i = {}, a = Vo();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Go(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ mn(i) : e.type.props ? i : a, e.attrs = a;
}
function Wo(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ P(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (jo(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (O(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = pe(o);
						i[t] = Ko(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		Go(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (O(t, a) || (r = he(a)) !== a && O(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ko(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && O(t, e) || (delete a[e], l = !0);
	}
	l && Ot(e.attrs, "set", "");
}
function Go(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (ue(c)) continue;
		let l = t[c], u;
		i && O(i, u = pe(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : jo(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ P(n), r = s || y;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = Ko(i, t, s, r[s], e, !O(r, s));
		}
	}
	return o;
}
function Ko(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = O(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && j(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = pc(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === he(n)) && (r = !0));
	}
	return r;
}
var qo = /* @__PURE__ */ new WeakMap();
function Jo(e, t, n = !1) {
	let r = n ? qo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!j(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = Jo(e, t, !0);
			T(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return N(e) && r.set(e, b), b;
	if (k(a)) for (let e = 0; e < a.length; e++) {
		let t = pe(a[e]);
		Yo(t) && (o[t] = y);
	}
	else if (a) for (let e in a) {
		let t = pe(e);
		if (Yo(t)) {
			let n = a[e], r = o[t] = k(n) || j(n) ? { type: n } : T({}, n), i = r.type, c = !1, l = !0;
			if (k(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = j(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = j(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || O(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return N(e) && r.set(e, l), l;
}
function Yo(e) {
	return e[0] !== "$" && !ue(e);
}
var Xo = (e) => e === "_" || e === "_ctx" || e === "$stable", Zo = (e) => k(e) ? e.map(ec) : [ec(e)], Qo = (e, t, n) => {
	if (t._n) return t;
	let r = Fr((...e) => Zo(t(...e)), n);
	return r._c = !1, r;
}, $o = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Xo(n)) continue;
		let i = e[n];
		if (j(i)) t[n] = Qo(n, i, r);
		else if (i != null) {
			let e = Zo(i);
			t[n] = () => e;
		}
	}
}, es = (e, t) => {
	let n = Zo(t);
	e.slots.default = () => n;
}, ts = (e, t, n) => {
	for (let r in t) (n || !Xo(r)) && (e[r] = t[r]);
}, ns = (e, t, n) => {
	let r = e.slots = Vo();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (ts(r, t, n), n && be(r, "_", e, !0)) : $o(t, r);
	} else t && es(e, t);
}, rs = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = y;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : ts(i, t, n) : (a = !t.$stable, $o(t, i)), o = t;
	} else t && (es(e, t), o = { default: 1 });
	if (a) for (let e in i) !Xo(e) && o[e] == null && delete i[e];
}, is = Es;
function as(e) {
	return ss(e);
}
function os(e) {
	return ss(e, zi);
}
function ss(e, t) {
	let n = we();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = x, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Hs(e, t) && (r = pe(e), se(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === b && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case As:
				g(e, t, n, r);
				break;
			case js:
				_(e, t, n, r);
				break;
			case Ms:
				e ?? v(t, n, r, o);
				break;
			case ks:
				ee(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? te(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, he);
		}
		u != null && i ? ji(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && ji(e.ref, null, a, e, !0);
	}, g = (e, t, n, i) => {
		if (e == null) r(t.el = s(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && l(n, t.children);
		}
	}, _ = (e, t, n, i) => {
		e == null ? r(t.el = c(t.children || ""), n, i) : t.el = e.el;
	}, v = (e, t, n, r) => {
		[e.el, e.anchor] = m(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = f(e), r(e, n, i), e = a;
		r(t, n, i);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = f(e), i(e), e = n;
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
	}, T = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, cs(e, c), l, d), _ && Lr(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !ue(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && ic(p, i, e);
		}
		_ && Lr(e, null, i, "beforeMount");
		let v = us(s, g);
		v && g.beforeEnter(f), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && is(() => {
			try {
				p && ic(p, i, e), v && g.enter(f), _ && Lr(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || gs(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? tc(e[l]) : ec(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || y, m = t.props || y, h;
		if (n && ls(n, !1), (h = m.onVnodeBeforeUpdate) && ic(h, n, t, e), f && Lr(t, e, n, "beforeUpdate"), n && ls(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? k(e.dynamicChildren, d, c, n, r, cs(t, i), o) : s || N(e, t, c, null, n, r, cs(t, i), o, !1), l > 0) {
			if (l & 16) A(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && A(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && is(() => {
			h && ic(h, n, t, e), f && Lr(t, e, n, "updated");
		}, r);
	}, k = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || hs(c), f = u && (c.type === ks || !Hs(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, A = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== y) for (let o in t) !ue(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (ue(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, ee = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (k(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && ds(e, t, !0)) : N(e, t, n, f, a, o, c, l, u);
	}, te = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ne(t, n, r, i, a, o, c) : j(e, t, c);
	}, ne = (e, t, n, r, i, a, o) => {
		let s = e.component = cc(e, r, i);
		if (oa(e) && (s.ctx.renderer = he), _c(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, M, o, a), !e.el) {
				let r = s.subTree = qs(js);
				_(null, r, t, n), e.placeholder = r.el;
			}
		} else M(s, e, t, n, i, a, o);
	}, j = (e, t, n) => {
		let r = t.component = e.component;
		if (Io(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, re(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, M = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = ps(e);
					if (n) {
						t && (t.el = c.el, re(e, t, o)), n.asyncDep.then(() => {
							is(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, f;
				ls(e, !1), t ? (t.el = c.el, re(e, t, o)) : t = c, n && ye(n), (f = t.props && t.props.onVnodeBeforeUpdate) && ic(f, s, t, c), ls(e, !0);
				let p = Mo(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el), pe(m), e, i, a), t.el = p.el, u === null && zo(e, p.el), r && is(r, i), (f = t.props && t.props.onVnodeUpdated) && is(() => ic(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = ra(t);
				if (ls(e, !1), l && ye(l), !m && (o = c && c.onVnodeBeforeMount) && ic(o, d, t), ls(e, !0), s && _e) {
					let t = () => {
						e.subTree = Mo(e), _e(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = Mo(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && is(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					is(() => ic(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && ra(d.vnode) && d.vnode.shapeFlag & 256) && e.a && is(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new $e(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => _r(u), ls(e, !0), l();
	}, re = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Wo(e, t.props, r, n), rs(e, t.children, n), gt(), br(e), _t();
	}, N = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				ae(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				ie(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && fe(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? ae(l, f, n, r, i, a, o, s, c) : fe(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && D(f, n, r, i, a, o, s, c));
	}, ie = (e, t, n, r, i, a, o, s, c) => {
		e ||= b, t ||= b;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? tc(t[f]) : ec(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? fe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? tc(t[l]) : ec(t[l]);
			if (Hs(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? tc(t[f]) : ec(t[f]);
			if (Hs(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? tc(t[l]) : ec(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) se(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? tc(t[l]) : ec(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let _, v = 0, y = f - m + 1, x = !1, S = 0, C = Array(y);
			for (l = 0; l < y; l++) C[l] = 0;
			for (l = p; l <= d; l++) {
				let r = e[l];
				if (v >= y) {
					se(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (_ = m; _ <= f; _++) if (C[_ - m] === 0 && Hs(r, t[_])) {
					u = _;
					break;
				}
				u === void 0 ? se(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), v++);
			}
			let w = x ? fs(C) : b;
			for (_ = w.length - 1, l = y - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || hs(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (_ < 0 || l !== w[_] ? oe(d, n, p, 2) : _--);
			}
		}
	}, oe = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) oe(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, he);
		else if (c === ks) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) oe(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === Ms) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[ui] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), is(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[ui];
					s._isLeaving && s[ui](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, se = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (gt(), ji(s, null, n, e, !0), _t()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !ra(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ic(_, t, e), u & 6) de(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Lr(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, he, r) : l && !l.hasOnce && (a !== ks || d > 0 && d & 64) ? fe(l, t, n, !1, !0) : (a === ks && d & 384 || !i && u & 16) && fe(c, t, n), r && ce(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && is(() => {
			_ && ic(_, t, e), h && Lr(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ce = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === ks;
		if (o && !a) {
			le(n, r);
			return;
		}
		if (t === Ms) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? wi(e) : e, c = () => {
			o ? d(n) && le(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, le = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, de = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		ms(c), ms(l), r && ye(r), i.stop(), a ? (a.flags |= 8, se(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, se(o, e, t, n)), s && is(s, t), is(() => {
			e.isUnmounted = !0;
		}, t);
	}, fe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) se(e[o], t, n, r, i);
	}, pe = (e) => {
		if (e.shapeFlag & 6) return pe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[Zr];
		return n ? f(n) : t;
	}, me = (e, t, n) => {
		Cr(() => {
			e == null ? t._vnode && se(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : sc());
	}, he = {
		p: h,
		um: se,
		m: oe,
		r: ce,
		mt: ne,
		mc: D,
		pc: N,
		pbc: k,
		n: pe,
		o: e
	}, ge, _e;
	return t && ([ge, _e] = t(he)), {
		render: me,
		hydrate: ge,
		createApp: wo(me, ge)
	};
}
function cs({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ls({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function us(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function ds(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (k(r) && k(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = tc(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && ds(t, a)), a.type === As && (a.patchFlag === -1 && (a = i[e] = tc(a)), a.el = t.el), a.type === js && !a.el && (a.el = t.el);
	}
}
function fs(e) {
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
function ps(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : ps(t);
}
function ms(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function hs(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? hs(t.subTree) : null;
}
var gs = (e) => e.__isSuspense, _s = 0, vs = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) bs(t, n, r, i, a, o, s, c, l);
		else {
			if (a && a.deps > 0 && !e.suspense.isInFallback && !a.isHydrating) {
				t.suspense = e.suspense, t.suspense.vnode = t, t.el = e.el;
				return;
			}
			xs(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: Cs,
	normalize: ws
};
function ys(e, t) {
	let n = e.props && e.props[t];
	j(n) && n();
}
function bs(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = Ss(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (ys(e, "onPending"), ys(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), Ds(f, e.ssFallback)) : f.resolve(!1, !0);
}
function xs(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, Hs(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), Ds(d, p))) : (d.pendingId = _s++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, d.effects.length = 0, d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), Ds(d, p))) : m && Hs(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && Hs(m, f)) c(m, f, n, r, i, d, a, o, s), Ds(d, f);
	else if (ys(t, "onPending"), d.pendingBranch = f, d.pendingId = f.shapeFlag & 512 ? f.component.suspenseId : _s++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e, pendingId: t } = d;
		e > 0 ? setTimeout(() => {
			d.pendingId === t && d.fallback(p);
		}, e) : e === 0 && d.fallback(p);
	}
}
function Ss(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = Os(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? Se(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: _s++,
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
					s === x.pendingId && (f(o, u, a === b && !e ? m(i) : a, 0), yr(c), d && r.ssFallback && (r.ssFallback.el = null));
				}), i && !x.isFallbackMountPending && (h(i.el) === u && (a = m(i), e = !0), p(i, l, x, !0), !g && d && r.ssFallback && is(() => r.ssFallback.el = null, x)), g || f(o, u, a, 0);
			}
			x.isFallbackMountPending = !1, Ds(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let y = x.parent, S = !1;
			for (; y;) {
				if (y.pendingBranch) {
					for (let e = 0; e < c.length; e++) y.effects.push(c[e]);
					S = !0;
					break;
				}
				y = y.parent;
			}
			!S && !g && yr(c), x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), ys(r, "onResolve");
		},
		fallback(e) {
			if (!x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			ys(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), Ds(x, e);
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
				or(t, e, 0);
			}).then((o) => {
				if (e.isUnmounted || x.isUnmounted || x.pendingId !== e.suspenseId) return;
				if (mc(), !e.scope.active) {
					i && --x.deps === 0 && x.resolve();
					return;
				}
				e.asyncResolved = !0;
				let { vnode: s } = e;
				yc(e, o, !1), a && (s.el = a);
				let c = !a && e.subTree.el;
				t(e, s, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), c && (s.placeholder = null, g(c)), zo(e, s.el), i && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			x.isUnmounted = !0, x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && p(x.pendingBranch, n, e, t);
		}
	};
	return x;
}
function Cs(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = Ss(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function ws(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = Ts(r ? n.default : n), e.ssFallback = r ? Ts(n.fallback) : qs(js);
}
function Ts(e) {
	let t;
	if (j(e)) {
		let n = Is && e._c;
		n && (e._d = !1, I()), e = e(), n && (e._d = !0, t = Ps, Fs());
	}
	return k(e) && (e = No(e)), e = ec(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function Es(e, t) {
	t && t.pendingBranch ? k(e) ? t.effects.push(...e) : t.effects.push(e) : yr(e);
}
function Ds(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, zo(r, i));
}
function Os(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var ks = /* @__PURE__ */ Symbol.for("v-fgt"), As = /* @__PURE__ */ Symbol.for("v-txt"), js = /* @__PURE__ */ Symbol.for("v-cmt"), Ms = /* @__PURE__ */ Symbol.for("v-stc"), Ns = [], Ps = null;
function I(e = !1) {
	Ns.push(Ps = e ? null : []);
}
function Fs() {
	Ns.pop(), Ps = Ns[Ns.length - 1] || null;
}
var Is = 1;
function Ls(e, t = !1) {
	Is += e, e < 0 && Ps && t && (Ps.hasOnce = !0);
}
function Rs(e) {
	return e.dynamicChildren = Is > 0 ? Ps || b : null, Fs(), Is > 0 && Ps && Ps.push(e), e;
}
function zs(e, t, n, r, i, a) {
	return Rs(Ks(e, t, n, r, i, a, !0));
}
function Bs(e, t, n, r, i) {
	return Rs(qs(e, t, n, r, i, !0));
}
function Vs(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Hs(e, t) {
	return e.type === t.type && e.key === t.key;
}
function Us(e) {}
var Ws = ({ key: e }) => e ?? null, Gs = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : M(e) || /* @__PURE__ */ Tn(e) || j(e) ? {
	i: kr,
	r: e,
	k: t,
	f: !!n
} : e);
function Ks(e, t = null, n = null, r = 0, i = null, a = e === ks ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Ws(t),
		ref: t && Gs(t),
		scopeId: Ar,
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
		ctx: kr
	};
	return s ? (nc(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= M(n) ? 8 : 16), Is > 0 && !o && Ps && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Ps.push(c), c;
}
var qs = Js;
function Js(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Aa || (e = js), Vs(e)) {
		let r = Xs(e, t, !0);
		return n && nc(r, n), Is > 0 && !a && Ps && (r.shapeFlag & 6 ? Ps[Ps.indexOf(e)] = r : Ps.push(r)), r.patchFlag = -2, r;
	}
	if (kc(e) && (e = e.__vccOpts), t) {
		t = Ys(t);
		let { class: e, style: n } = t;
		e && !M(e) && (t.class = je(e)), N(n) && (/* @__PURE__ */ xn(n) && !k(n) && (n = T({}, n)), t.style = Ee(n));
	}
	let o = M(e) ? 1 : gs(e) ? 128 : Qr(e) ? 64 : N(e) ? 4 : j(e) ? 2 : 0;
	return Ks(e, t, n, r, i, o, a, !0);
}
function Ys(e) {
	return e ? /* @__PURE__ */ xn(e) || Ho(e) ? T({}, e) : e : null;
}
function Xs(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? rc(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Ws(l),
		ref: t && t.ref ? n && a ? k(a) ? a.concat(Gs(t)) : [a, Gs(t)] : Gs(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== ks ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Xs(e.ssContent),
		ssFallback: e.ssFallback && Xs(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Si(u, c.clone(u)), u;
}
function Zs(e = " ", t = 0) {
	return qs(As, null, e, t);
}
function Qs(e, t) {
	let n = qs(Ms, null, e);
	return n.staticCount = t, n;
}
function $s(e = "", t = !1) {
	return t ? (I(), Bs(js, null, e)) : qs(js, null, e);
}
function ec(e) {
	return e == null || typeof e == "boolean" ? qs(js) : k(e) ? qs(ks, null, e.slice()) : Vs(e) ? tc(e) : qs(As, null, String(e));
}
function tc(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Xs(e);
}
function nc(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (k(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), nc(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Ho(t) ? t._ctx = kr : r === 3 && kr && (kr.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (j(t)) {
		if (r & 65) {
			nc(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: kr
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Zs(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function rc(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = je([t.class, r.class]));
		else if (e === "style") t.style = Ee([t.style, r.style]);
		else if (C(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(k(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !w(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function ic(e, t, n, r = null) {
	ar(e, t, 7, [n, r]);
}
var ac = So(), oc = 0;
function sc() {
	return oc;
}
function cc(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || ac, a = {
		uid: oc++,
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
		scope: new qe(!0),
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
		propsOptions: Jo(r, i),
		emitsOptions: Ao(r, i),
		emit: null,
		emitted: null,
		propsDefaults: y,
		inheritAttrs: r.inheritAttrs,
		ctx: y,
		data: y,
		props: y,
		attrs: y,
		slots: y,
		refs: y,
		setupState: y,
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = Oo.bind(null, a), e.ce && e.ce(a), a;
}
var lc = null, uc = () => lc || kr, dc, fc;
{
	let e = we(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	dc = t("__VUE_INSTANCE_SETTERS__", (e) => lc = e), fc = t("__VUE_SSR_SETTERS__", (e) => gc = e);
}
var pc = (e) => {
	let t = lc;
	return dc(e), e.scope.on(), () => {
		e.scope.off(), dc(t);
	};
}, mc = () => {
	lc && lc.scope.off(), dc(null);
};
function hc(e) {
	return e.vnode.shapeFlag & 4;
}
var gc = !1;
function _c(e, t = !1, n = !1) {
	t && fc(t);
	let { props: r, children: i } = e.vnode, a = hc(e);
	Uo(e, r, a, t), ns(e, i, n || t);
	let o = a ? vc(e, t) : void 0;
	return t && fc(!1), o;
}
function vc(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ua);
	let { setup: r } = n;
	if (r) {
		gt();
		let n = e.setupContext = r.length > 1 ? Ec(e) : null, i = pc(e), a = ir(r, e, 0, [e.props, n]), o = ie(a);
		if (_t(), i(), (o || e.sp) && !ra(e) && Di(e), o) {
			if (a.then(mc, mc), t) return a.then((n) => {
				fc(!0);
				try {
					yc(e, n, t);
				} finally {
					fc(!1);
				}
			}).catch((t) => {
				or(t, e, 0);
			});
			e.asyncDep = a;
		} else yc(e, a, t);
	} else wc(e, t);
}
function yc(e, t, n) {
	j(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : N(t) && (e.setupState = Nn(t)), wc(e, n);
}
var bc, xc;
function Sc(e) {
	bc = e, xc = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, Wa));
	};
}
var Cc = () => !bc;
function wc(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && bc && !r.render) {
			let t = r.template || fo(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = T(T({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = bc(t, s);
			}
		}
		e.render = r.render || x, xc && xc(e);
	}
	{
		let t = pc(e);
		gt();
		try {
			so(e);
		} finally {
			_t(), t();
		}
	}
}
var Tc = { get(e, t) {
	return Dt(e, "get", ""), e[t];
} };
function Ec(e) {
	return {
		attrs: new Proxy(e.attrs, Tc),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Dc(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Nn(Sn(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Va) return Va[n](e);
		},
		has(e, t) {
			return t in e || t in Va;
		}
	}) : e.proxy;
}
function Oc(e, t = !0) {
	return j(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function kc(e) {
	return j(e) && "__vccOpts" in e;
}
var L = (e, t) => /* @__PURE__ */ Hn(e, t, gc);
function Ac(e, t, n) {
	try {
		Ls(-1);
		let r = arguments.length;
		return r === 2 ? N(t) && !k(t) ? Vs(t) ? qs(e, null, [t]) : qs(e, t) : qs(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Vs(n) && (n = [n]), qs(e, t, n));
	} finally {
		Ls(1);
	}
}
function jc() {}
function Mc(e, t, n, r) {
	let i = n[r];
	if (i && Nc(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function Nc(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (ve(n[e], t[e])) return !1;
	return Is > 0 && Ps && Ps.push(e), !0;
}
var Pc = "3.5.44", Fc = x, Ic = rr, Lc = Er, Rc = Or, zc = {
	createComponentInstance: cc,
	setupComponent: _c,
	renderComponentRoot: Mo,
	setCurrentRenderingInstance: jr,
	isVNode: Vs,
	normalizeVNode: ec,
	getComponentPublicInstance: Dc,
	ensureValidVNode: Ra,
	pushWarningContext: $n,
	popWarningContext: er
}, Bc = void 0, Vc = typeof window < "u" && window.trustedTypes;
if (Vc) try {
	Bc = /* @__PURE__ */ Vc.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Hc = Bc ? (e) => Bc.createHTML(e) : (e) => e, Uc = "http://www.w3.org/2000/svg", Wc = "http://www.w3.org/1998/Math/MathML", Gc = typeof document < "u" ? document : null, Kc = Gc && /* @__PURE__ */ Gc.createElement("template"), qc = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Gc.createElementNS(Uc, e) : t === "mathml" ? Gc.createElementNS(Wc, e) : n ? Gc.createElement(e, { is: n }) : Gc.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Gc.createTextNode(e),
	createComment: (e) => Gc.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Gc.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Kc.innerHTML = Hc(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Kc.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Jc = "transition", Yc = "animation", Xc = /* @__PURE__ */ Symbol("_vtc"), Zc = {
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
}, Qc = /* @__PURE__ */ T({}, mi, Zc), $c = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = Qc, e))((e, { slots: t }) => Ac(_i, nl(e), t)), el = (e, t = []) => {
	k(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, tl = (e) => e ? k(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function nl(e) {
	let t = {};
	for (let n in e) n in Zc || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = rl(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: S = _, onAppear: C = v, onAppearCancelled: w = y } = t, E = (e, t, n, r) => {
		e._enterCancelled = r, ol(e, t ? u : s), ol(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._isLeaving = !1, ol(e, d), ol(e, p), ol(e, f), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? C : v, o = () => E(t, e, n);
		el(i, [t, o]), sl(() => {
			ol(t, e ? c : a), al(t, e ? u : s), tl(i) || ll(t, r, h, o);
		});
	};
	return T(t, {
		onBeforeEnter(e) {
			el(_, [e]), al(e, a), al(e, o);
		},
		onBeforeAppear(e) {
			el(S, [e]), al(e, c), al(e, l);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => D(e, t);
			al(e, d), e._enterCancelled ? (al(e, f), pl(e)) : (pl(e), al(e, f)), sl(() => {
				e._isLeaving && (ol(e, d), al(e, p), tl(b) || ll(e, r, g, n));
			}), el(b, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), el(y, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), el(w, [e]);
		},
		onLeaveCancelled(e) {
			D(e), el(x, [e]);
		}
	});
}
function rl(e) {
	if (e == null) return null;
	if (N(e)) return [il(e.enter), il(e.leave)];
	{
		let t = il(e);
		return [t, t];
	}
}
function il(e) {
	return Se(e);
}
function al(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Xc] || (e[Xc] = /* @__PURE__ */ new Set())).add(t);
}
function ol(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Xc];
	n && (n.delete(t), n.size || (e[Xc] = void 0));
}
function sl(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var cl = 0;
function ll(e, t, n, r) {
	let i = e._endId = ++cl, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = ul(e, t);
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
function ul(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Jc}Delay`), a = r(`${Jc}Duration`), o = dl(i, a), s = r(`${Yc}Delay`), c = r(`${Yc}Duration`), l = dl(s, c), u = null, d = 0, f = 0;
	t === Jc ? o > 0 && (u = Jc, d = o, f = a.length) : t === Yc ? l > 0 && (u = Yc, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Jc : Yc : null, f = u ? u === Jc ? a.length : c.length : 0);
	let p = u === Jc && /\b(?:transform|all)(?:,|$)/.test(r(`${Jc}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function dl(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => fl(t) + fl(e[n])));
}
function fl(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function pl(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function ml(e, t, n) {
	let r = e[Xc];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var hl = /* @__PURE__ */ Symbol("_vod"), gl = /* @__PURE__ */ Symbol("_vsh"), _l = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[hl] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : vl(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), vl(e, !0), r.enter(e)) : r.leave(e, () => {
			vl(e, !1);
		}) : vl(e, t));
	},
	beforeUnmount(e, { value: t }) {
		vl(e, t);
	}
};
function vl(e, t) {
	e.style.display = t ? e[hl] : "none", e[gl] = !t;
}
function yl() {
	_l.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var bl = /* @__PURE__ */ Symbol("");
function xl(e) {
	let t = uc();
	if (!t) return;
	let n = t.ut = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => Cl(e, n));
	}, r = () => {
		let r = e(t.proxy);
		t.ce ? Cl(t.ce, r) : Sl(t.subTree, r), n(r);
	};
	ya(() => {
		yr(r);
	}), va(() => {
		Kr(r, x, { flush: "post" });
		let e = new MutationObserver(r);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), Sa(() => e.disconnect());
	});
}
function Sl(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			Sl(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) Cl(e.el, t);
	else if (e.type === ks) e.children.forEach((e) => Sl(e, t));
	else if (e.type === Ms) {
		let { el: n, anchor: r } = e;
		for (; n && (Cl(n, t), n !== r);) n = n.nextSibling;
	}
}
function Cl(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = Ge(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[bl] = r;
	}
}
var wl = /(?:^|;)\s*display\s*:/;
function Tl(e, t, n) {
	let r = e.style, i = M(n), a = !1;
	if (n && !i) {
		if (t) {
			if (M(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Dl(r, t, "");
			}
			else for (let e in t) n[e] ?? Dl(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Dl(r, i, "") : jl(e, i, !M(t) && t ? t[i] : void 0, o) || Dl(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[bl];
			e && (n += ";" + e), r.cssText = n, a = wl.test(n);
		}
	} else t && e.removeAttribute("style");
	hl in e && (i && t === n || (e[hl] = a ? r.display : ""), e[gl] && (r.display = "none"));
}
var El = /\s*!important$/;
function Dl(e, t, n) {
	if (k(n)) n.forEach((n) => Dl(e, t, n));
	else if (n ??= "", t.startsWith("--")) El.test(n) ? e.setProperty(t, n.replace(El, ""), "important") : e.setProperty(t, n);
	else {
		let r = Al(e, t);
		El.test(n) ? e.setProperty(he(r), n.replace(El, ""), "important") : e[r] = n;
	}
}
var Ol = [
	"Webkit",
	"Moz",
	"ms"
], kl = {};
function Al(e, t) {
	let n = kl[t];
	if (n) return n;
	let r = pe(t);
	if (r !== "filter" && r in e) return kl[t] = r;
	r = ge(r);
	for (let n = 0; n < Ol.length; n++) {
		let i = Ol[n] + r;
		if (i in e) return kl[t] = i;
	}
	return t;
}
function jl(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && M(r) && n === r;
}
var Ml = "http://www.w3.org/1999/xlink";
function Nl(e, t, n, r, i, a = Ne(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Ml, t.slice(6, t.length)) : e.setAttributeNS(Ml, t, n) : n == null || a && !Pe(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : re(n) ? String(n) : n);
}
function Pl(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Hc(n) : n);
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
		r === "boolean" ? n = Pe(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Fl(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Il(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Ll = /* @__PURE__ */ Symbol("_vei");
function Rl(e, t, n, r, i = null) {
	let a = e[Ll] || (e[Ll] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Vl(t);
		r ? Fl(e, n, a[t] = Gl(r, i), s) : o && (Il(e, n, o, s), a[t] = void 0);
	}
}
var zl = /(Once|Passive|Capture)$/, Bl = /^on:?(?:Once|Passive|Capture)$/;
function Vl(e) {
	let t, n;
	for (; (n = e.match(zl)) && !Bl.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : he(e.slice(2)), t];
}
var Hl = 0, Ul = /* @__PURE__ */ Promise.resolve(), Wl = () => Hl ||= (Ul.then(() => Hl = 0), Date.now());
function Gl(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (k(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && ar(e, t, 5, a);
			}
		} else ar(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Wl(), n;
}
var Kl = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ql = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? ml(e, r, o) : t === "style" ? Tl(e, n, r) : C(t) ? w(t) || Rl(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Jl(e, t, r, o)) ? (Pl(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Nl(e, t, r, o, a, t !== "value")) : e._isVueCE && (Yl(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !M(r))) ? Pl(e, pe(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Nl(e, t, r, o));
};
function Jl(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Kl(t) && j(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Kl(t) && M(n) ? !1 : t in e;
}
function Yl(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = pe(t);
	return Array.isArray(n) ? n.some((e) => pe(e) === r) : Object.keys(n).some((e) => pe(e) === r);
}
var Xl = {};
// @__NO_SIDE_EFFECTS__
function Zl(e, t, n) {
	let r = /* @__PURE__ */ Ti(e, t);
	ce(r) && (r = T({}, r, t));
	class i extends eu {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var Ql = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ Zl(e, t, Zu)), $l = typeof HTMLElement < "u" ? HTMLElement : class {}, eu = class e extends $l {
	constructor(e, t = {}, n = Xu) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== Xu ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(T({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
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
		this._connected = !1, hr(() => {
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
			if (n && !k(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = Se(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[pe(e)] = !0);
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
		if (t) for (let e in t) O(this, e) || Object.defineProperty(this, e, { get: () => An(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = k(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(pe)) Object.defineProperty(this, e, {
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
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : Xl, r = pe(e);
		t && this._numberProps && this._numberProps[r] && (n = Se(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === Xl ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(he(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(he(e), t + "") : t || this.removeAttribute(he(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), Ju(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = qs(this._def, T(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, ce(t[0]) ? T({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), he(e) !== e && t(he(e), n);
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
function tu(e) {
	let t = uc();
	return t && t.ce || null;
}
function nu() {
	let e = tu();
	return e && e.shadowRoot;
}
function ru(e = "$style") {
	{
		let t = uc();
		if (!t) return y;
		let n = t.type.__cssModules;
		return n && n[e] || y;
	}
}
var iu = /* @__PURE__ */ new WeakMap(), au = /* @__PURE__ */ new WeakMap(), ou = /* @__PURE__ */ Symbol("_moveCb"), su = /* @__PURE__ */ Symbol("_enterCb"), cu = /* @__PURE__ */ new WeakMap(), lu = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ T({}, Qc, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = uc(), r = fi(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && vu(i[0].el, n.vnode.el, du(e))), s);
		return ba(() => {
			if (cu.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = du(e);
			i.forEach(uu);
			let r = o && _u(o, n.vnode.el);
			o = void 0, i.forEach((e) => fu(e, r));
			let a = i.filter(pu);
			pl(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				al(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[ou] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[ou] = null, ol(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ P(e), u = nl(l), d = l.tag || ks;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[gl] && (i.push(t), Si(t, yi(t, u, r, n)), iu.set(t, mu(t.el)));
			}
			a = t.default ? Ci(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && Si(t, yi(t, u, r, n));
			}
			return i.length && (o = hu(n), cu.set(n, c)), qs(d, null, a);
		};
	}
});
function uu(e) {
	let t = e.el;
	t[ou] && t[ou](), t[su] && t[su]();
}
function du(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function fu(e, t) {
	au.set(e, mu(e.el, t));
}
function pu(e) {
	let t = iu.get(e), n = au.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function mu(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function hu(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = cu.get(n);
		if (r) {
			let i = gu(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(T(mu(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function gu(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function _u(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && mu(n.item, n);
}
function vu(e, t, n) {
	let r = e.cloneNode(), i = e[Xc];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = ul(r);
	return a.removeChild(r), o;
}
var yu = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return k(t) ? (e) => ye(t, e) : t;
};
function bu(e) {
	e.target.composing = !0;
}
function xu(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var Su = /* @__PURE__ */ Symbol("_assign"), Cu = /* @__PURE__ */ Symbol("_initialValue");
function wu(e, t, n) {
	return t && (e = e.trim()), n && (e = xe(e)), e;
}
var Tu = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[Cu] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Cu] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[Su] = yu(i);
		let a = r || i.props && i.props.type === "number";
		Fl(e, t ? "change" : "input", (t) => {
			t.target.composing || e[Su](wu(e.value, n, a));
		}), (n || a) && Fl(e, "change", () => {
			e.value = wu(e.value, n, a);
		}), t || (Fl(e, "compositionstart", bu), Fl(e, "compositionend", xu), Fl(e, "change", xu));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[Cu];
		delete e[Cu], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Su](wu(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[Su] = yu(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? xe(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, Eu = {
	deep: !0,
	created(e, t, n) {
		e[Su] = yu(n), Fl(e, "change", () => {
			let t = e._modelValue, n = Mu(e), r = e.checked, i = e[Su];
			if (k(t)) {
				let e = Be(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (ee(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(Nu(e, r));
		});
	},
	mounted: Du,
	beforeUpdate(e, t, n) {
		e[Su] = yu(n), Du(e, t, n);
	}
};
function Du(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (k(t)) i = Be(t, r.props.value) > -1;
	else if (ee(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = ze(t, Nu(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var Ou = {
	created(e, { value: t }, n) {
		e.checked = ze(t, n.props.value), e[Su] = yu(n), Fl(e, "change", () => {
			e[Su](Mu(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[Su] = yu(r), t !== n && (e.checked = ze(t, r.props.value));
	}
}, ku = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Fl(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? xe(Mu(e)) : Mu(e)), r = e.multiple, i = r ? ee(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? k(i) ? t.slice() : t : i];
			try {
				e[Su](i);
			} finally {
				hr(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[Su] = yu(r);
	},
	mounted(e, { value: t }) {
		ju(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[Su] = yu(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && Au(t, n[1], n[0]) || ju(e, t);
	}
};
function Au(e, t, n) {
	if (!n || k(e)) return ze(e, t);
	if (ee(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function ju(e, t) {
	let n = e.multiple, r = k(t);
	if (!n || r || ee(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = Mu(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : Be(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (ze(Mu(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Mu(e) {
	return "_value" in e ? e._value : e.value;
}
function Nu(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var Pu = {
	created(e, t, n) {
		Iu(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		Iu(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		Iu(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		Iu(e, t, n, r, "updated");
	}
};
function Fu(e, t) {
	switch (e) {
		case "SELECT": return ku;
		case "TEXTAREA": return Tu;
		default: switch (t) {
			case "checkbox": return Eu;
			case "radio": return Ou;
			default: return Tu;
		}
	}
}
function Iu(e, t, n, r, i) {
	let a = Fu(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Lu() {
	Tu.getSSRProps = ({ value: e }) => ({ value: e }), Ou.getSSRProps = ({ value: e }, t) => {
		if (t.props && ze(t.props.value, e)) return { checked: !0 };
	}, Eu.getSSRProps = ({ value: e }, t) => {
		if (k(e)) {
			if (t.props && Be(e, t.props.value) > -1) return { checked: !0 };
		} else if (ee(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, Pu.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = Fu(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var Ru = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], zu = {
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
	exact: (e, t) => Ru.some((n) => e[`${n}Key`] && !t.includes(n))
}, Bu = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = zu[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, Vu = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, Hu = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = he(n.key);
		if (t.some((e) => e === r || Vu[e] === r)) return e(n);
	}));
}, Uu = /* @__PURE__ */ T({ patchProp: ql }, qc), Wu, Gu = !1;
function Ku() {
	return Wu ||= as(Uu);
}
function qu() {
	return Wu = Gu ? Wu : os(Uu), Gu = !0, Wu;
}
var Ju = ((...e) => {
	Ku().render(...e);
}), Yu = ((...e) => {
	qu().hydrate(...e);
}), Xu = ((...e) => {
	let t = Ku().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = $u(e);
		if (!r) return;
		let i = t._component;
		j(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Qu(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), Zu = ((...e) => {
	let t = qu().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = $u(e);
		if (t) return n(t, !0, Qu(t));
	}, t;
});
function Qu(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function $u(e) {
	return M(e) ? document.querySelector(e) : e;
}
var ed = !1, td = () => {
	ed || (ed = !0, Lu(), yl());
};
// node_modules/zod/v4/core/util.js
function nd(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function rd(e, t = "|") {
	return e.map((e) => Od(e)).join(t);
}
function id(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var ad = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function od(e) {
	return new ad(e);
}
function sd(e) {
	return e == null;
}
function cd(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function ld(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function ud(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function dd(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function fd(e) {
	return dd(e._zod.def) ?? e._zod.def.shape;
}
function pd(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return ud(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function md(e, t, n) {
	t in e ? ud(e, t, n) : e[t] = n;
}
function hd(e, t, n, r) {
	let i = fd(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? pd(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : md(e, a, r ? r(n.value, a) : n.value));
	}
}
function gd(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? pd(e, n, () => t[n]) : md(e, n, r.value));
	}
}
function _d(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function vd(e) {
	return JSON.stringify(e);
}
function yd(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var bd = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function xd(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var Sd = /* @__PURE__*/ od(() => {
	if (yf.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function Cd(e) {
	if (xd(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return xd(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function wd(e) {
	return Cd(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var Td = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function Ed(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Dd(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function R(e) {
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
function Od(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function kd(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var Ad = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, jd = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function Md(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return hd(i, e, Nd(e, t)), Dd(e, _d(n, {
		shape: i,
		checks: []
	}));
}
function Nd(e, t) {
	let n = fd(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function Pd(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(Nd(e, t)), a = {};
	return hd(a, e, Reflect.ownKeys(fd(e)).filter((e) => !i.has(e))), Dd(e, _d(n, {
		shape: a,
		checks: []
	}));
}
function Fd(e, t) {
	if (!Cd(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = fd(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return Dd(e, _d(e._zod.def, { shape: Id(e, t) }));
}
function Id(e, t) {
	let n = {};
	return hd(n, e, Reflect.ownKeys(fd(e))), gd(n, t), n;
}
function Ld(e, t) {
	if (!Cd(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return Dd(e, _d(e._zod.def, { shape: Id(e, t) }));
}
function Rd(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return hd(n, e, Reflect.ownKeys(fd(e))), hd(n, t, Reflect.ownKeys(fd(t))), Dd(e, _d(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function zd(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(Nd(t, n)) : void 0, o = {};
	return hd(o, t, Reflect.ownKeys(fd(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), Dd(t, _d(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function Bd(e, t, n) {
	let r = n ? new Set(Nd(t, n)) : void 0, i = {};
	return hd(i, t, Reflect.ownKeys(fd(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), Dd(t, _d(t._zod.def, { shape: i }));
}
function Vd(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function Hd(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function Ud(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function Wd(e) {
	return typeof e == "string" ? e : e?.message;
}
function Gd(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Kd(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function qd(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : Wd(e.inst?._zod.def?.error?.(e)) ?? Wd(a?.(e)) ?? Wd(t?.error?.(e)) ?? Wd(n.customError?.(e)) ?? Wd(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var Jd = /[\uD800-\uDBFF]/;
function Yd(e) {
	let t = e.length;
	if (!Jd.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Xd(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function Zd(e) {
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
function Qd(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function $d(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : rf(e, n, r.value);
	}
}
function ef(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function tf(e, t, n) {
	return ef(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function nf(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return ef(this, n, r(this));
			},
			set(e) {
				ef(this, n, e);
			}
		});
	}
	return t;
}
function rf(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : ef(this, t, n.bind(this));
		},
		set(e) {
			ef(this, t, e);
		}
	});
}
function af(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var of, sf = !1, cf = {
	configurable: !0,
	get() {
		sf = !0;
	}
};
function lf(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && of !== e._zod ? of = void 0 : (of = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, cf);
			let e = sf;
			sf = !1;
			try {
				let r = n(this);
				return sf ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), sf ||= e, r;
			} catch (n) {
				throw delete this[t], sf ||= e, n;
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
function uf(e, t, n, r) {
	let i = af(e, t);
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
var df = "~constantCatch";
function ff(e) {
	let t = () => e;
	return t[df] = !0, t;
}
// node_modules/zod/v4/core/core.js
var pf, mf = {
	value: void 0,
	enumerable: !1
}, hf = "captureStackTrace" in Error ? Error : null;
function gf(e) {
	let t = hf;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return hf = null, new e();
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
function z(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			mf.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", mf);
			} finally {
				mf.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), $d(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? gf(u) : this;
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
var _f = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, vf = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(pf = globalThis).__zod_globalConfig ?? (pf.__zod_globalConfig = {});
var yf = globalThis.__zod_globalConfig;
function bf(e) {
	return e && Object.assign(yf, e), yf;
}
// node_modules/zod/v4/core/errors.js
function xf() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, id, 2), e.message;
}
function Sf(e) {
	this._zod.message = e;
}
var Cf = {
	get: xf,
	set: Sf,
	enumerable: !0,
	configurable: !0
}, wf = {
	value: void 0,
	enumerable: !1
}, Tf = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), Ef = /* @__PURE__ */ z("$ZodError", (e, t) => {
	e.name = "$ZodError", wf.value = t, Object.defineProperty(e, "issues", wf), wf.value = void 0, Object.defineProperty(e, "message", Cf);
	let n = Object.getPrototypeOf(e);
	Tf.has(n) || (Tf.add(n), Object.defineProperty(n, "toString", {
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
function Df(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function Of(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? Df(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function kf(e, t = (e) => e.message) {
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
function Af(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var jf = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new _f();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => qd(e, o, bf())));
			throw bd(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Mf = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => qd(e, o, bf())));
			throw bd(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, Nf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new _f();
	return a.issues.length ? Pf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function Pf(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => qd(e, n, bf()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var Ff = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? Pf(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, If = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), Lf = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Rf = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== If) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return zf(e, t, n);
});
function zf(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[Lf] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new _f();
	return a.issues.length === 0;
}
var Bf = async (e, t, n) => {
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
}, Vf = (e) => {
	let t = jf(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, Af(n, a));
	};
	return n;
}, Hf = (e) => {
	let t = jf(e), n = (e, r, i, a) => t(e, r, i, Af(n, a));
	return n;
}, Uf = (e) => {
	let t = Mf(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, Af(n, a));
	};
	return n;
}, Wf = (e) => {
	let t = Mf(e), n = async (e, r, i, a) => await t(e, r, i, Af(n, a));
	return n;
}, Gf = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Nf(e)(t, n, i);
}, Kf = (e) => (t, n, r) => Nf(e)(t, n, r), qf = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Ff(e)(t, n, i);
}, Jf = (e) => async (t, n, r) => Ff(e)(t, n, r), Yf = /^[cC][0-9a-z]{6,}$/, Xf = /^[0-9a-z]+$/, Zf = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Qf = /^[0-9a-vA-V]{20}$/, $f = /^[A-Za-z0-9]{27}$/, ep = /^[a-zA-Z0-9_-]{21}$/;
function tp(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var np = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, rp = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, ip = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, ap = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, op = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function sp() {
	return new RegExp(op, "u");
}
var cp = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, lp = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, up = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, dp = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, fp = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, pp = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, mp = /^https?$/, hp = /^\+[1-9]\d{6,14}$/, gp = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function _p(e) {
	return RegExp(`^${e}$`);
}
var vp = /*@__PURE__*/ _p(gp);
function yp(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function bp(e) {
	return RegExp(`^${yp(e)}$`);
}
function xp(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${yp({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${yp({ precision: e.precision })}` : n;
	return RegExp(`^${gp}T(?:${r})$`);
}
var Sp = /^[\s\S]{0,}$/, Cp = /^-?\d+$/, wp = /^-?\d+(?:\.\d+)?$/, Tp = /^(?:true|false)$/i, Ep = /^[^A-Z]*$/, Dp = /^[^a-z]*$/, Op = /*@__PURE__*/ z("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), kp = (e) => {
	let t = e.value;
	return !sd(t) && t.length !== void 0;
}, Ap = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, jp = /*@__PURE__*/ z("$ZodCheckLessThan", (e, t) => {
	Op.init(e, t);
	let n = Ap[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: Ap[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Mp = /*@__PURE__*/ z("$ZodCheckGreaterThan", (e, t) => {
	Op.init(e, t);
	let n = Ap[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: Ap[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Np = /*@__PURE__*/ z("$ZodCheckMultipleOf", (e, t) => {
	Op.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : ld(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Pp = /*@__PURE__*/ z("$ZodCheckNumberFormat", (e, t) => {
	Op.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = Ad[t.format];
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
}), Fp = /*@__PURE__*/ z("$ZodCheckMaxLength", (e, t) => {
	var n;
	Op.init(e, t), (n = e._zod.def).when ?? (n.when = kp), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Yd(r) : i) <= t.maximum) return;
		let a = Xd(r);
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
}), Ip = /*@__PURE__*/ z("$ZodCheckMinLength", (e, t) => {
	var n;
	Op.init(e, t), (n = e._zod.def).when ?? (n.when = kp), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Yd(r) : i) >= t.minimum) return;
		let a = Xd(r);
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
}), Lp = /*@__PURE__*/ z("$ZodCheckLengthEquals", (e, t) => {
	var n;
	Op.init(e, t), (n = e._zod.def).when ?? (n.when = kp), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Yd(r) : i;
		if (a === t.length) return;
		let o = Xd(r), s = a > t.length;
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
}), Rp = /*@__PURE__*/ z("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	Op.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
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
}), zp = /*@__PURE__*/ z("$ZodCheckRegex", (e, t) => {
	Rp.init(e, t), e._zod.check = (n) => {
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
}), Bp = /*@__PURE__*/ z("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= Ep, Rp.init(e, t);
}), Vp = /*@__PURE__*/ z("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= Dp, Rp.init(e, t);
}), Hp = /*@__PURE__*/ z("$ZodCheckIncludes", (e, t) => {
	Op.init(e, t);
	let n = Ed(t.includes);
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
}), Up = /*@__PURE__*/ z("$ZodCheckStartsWith", (e, t) => {
	Op.init(e, t);
	let n = RegExp(`^${Ed(t.prefix)}.*`);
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
}), Wp = /*@__PURE__*/ z("$ZodCheckEndsWith", (e, t) => {
	Op.init(e, t);
	let n = RegExp(`.*${Ed(t.suffix)}$`);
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
}), Gp = /*@__PURE__*/ z("$ZodCheckOverwrite", (e, t) => {
	Op.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Kp = class {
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
}, qp = {
	major: 4,
	minor: 6,
	patch: 7
}, Jp = /*@__PURE__*/ z("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = qp;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = Vd(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (Hd(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new _f();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Kd(t.issues, n, e), i ||= Vd(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Kd(t.issues, n, e), i ||= Vd(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (Vd(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new _f();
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
				if (a.async === !1) throw new _f();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return tf(this, "~standard", Zp(this));
	},
	set "~standard"(e) {
		ef(this, "~standard", e);
	}
}), Yp = (e, t) => e.issues.length ? { issues: e.issues.map((e) => qd(e, t, bf())) } : { value: e.value };
async function Xp(e, t) {
	let n = { async: !0 };
	return Yp(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Zp(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Yp(r, n);
			} catch {}
			return Xp(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var Qp = /*@__PURE__*/ z("$ZodString", (e, t) => {
	Jp.init(e, t), e._zod.pattern = t.pattern ?? Sp, e._zod.parse = (n, r) => {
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
}), $p = /*@__PURE__*/ z("$ZodStringFormat", (e, t) => {
	Rp.init(e, t), Qp.init(e, t);
}), em = /*@__PURE__*/ z("$ZodGUID", (e, t) => {
	t.pattern ??= rp, $p.init(e, t);
}), tm = /*@__PURE__*/ z("$ZodUUID", (e, t) => {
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
		t.pattern ??= ip(e);
	} else t.pattern ??= ip();
	$p.init(e, t);
}), nm = /*@__PURE__*/ z("$ZodEmail", (e, t) => {
	t.pattern ??= ap, $p.init(e, t);
});
function rm(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function im(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? rm(e) || 2 : am(e, t);
}
function am(e, t) {
	if (!t.normalize && t.protocol?.source === mp.source && !/^https?:\/\//i.test(e)) return 1;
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
var om = /[\t\n\r]/g;
function sm(e) {
	return e.replace(om, "");
}
function cm(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function lm(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var um = /*@__PURE__*/ z("$ZodURL", (e, t) => {
	$p.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = im(r, t);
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
				n.value = sm(r);
				return;
			}
			t.hostname && !cm(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !lm(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : sm(r);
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
}), dm = /*@__PURE__*/ z("$ZodEmoji", (e, t) => {
	t.pattern ??= sp(), $p.init(e, t);
}), fm = /*@__PURE__*/ z("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? ep : tp(t.length), $p.init(e, t);
}), pm = /*@__PURE__*/ z("$ZodCUID", (e, t) => {
	t.pattern ??= Yf, $p.init(e, t);
}), mm = /*@__PURE__*/ z("$ZodCUID2", (e, t) => {
	t.pattern ??= Xf, $p.init(e, t);
}), hm = /*@__PURE__*/ z("$ZodULID", (e, t) => {
	t.pattern ??= Zf, $p.init(e, t);
}), gm = /*@__PURE__*/ z("$ZodXID", (e, t) => {
	t.pattern ??= Qf, $p.init(e, t);
}), _m = /*@__PURE__*/ z("$ZodKSUID", (e, t) => {
	t.pattern ??= $f, $p.init(e, t);
}), vm = /*@__PURE__*/ z("$ZodISODateTime", (e, t) => {
	t.pattern ??= xp(t), $p.init(e, t);
}), ym = /*@__PURE__*/ z("$ZodISODate", (e, t) => {
	t.pattern ??= vp, $p.init(e, t);
}), bm = /*@__PURE__*/ z("$ZodISOTime", (e, t) => {
	t.pattern ??= bp(t), $p.init(e, t);
}), xm = /*@__PURE__*/ z("$ZodISODuration", (e, t) => {
	t.pattern ??= np, $p.init(e, t);
}), Sm = /*@__PURE__*/ z("$ZodIPv4", (e, t) => {
	t.pattern ??= cp, $p.init(e, t);
}), Cm = /^[0-9a-fA-F:.]+$/;
function wm(e) {
	return Cm.test(e) ? rm(`http://[${e}]`) : !1;
}
var Tm = /*@__PURE__*/ z("$ZodIPv6", (e, t) => {
	t.pattern ??= lp, $p.init(e, t), e._zod.check = (n) => {
		wm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Em = /*@__PURE__*/ z("$ZodCIDRv4", (e, t) => {
	t.pattern ??= up, $p.init(e, t);
});
function Dm(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : wm(n);
}
var Om = /*@__PURE__*/ z("$ZodCIDRv6", (e, t) => {
	t.pattern ??= dp, $p.init(e, t), e._zod.check = (n) => {
		Dm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function km(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var Am = /^[0-9a-zA-Z+/]*={0,2}$/, jm = /*@__PURE__*/ z("$ZodBase64", (e, t) => {
	t.pattern ??= Am, $p.init(e, t), e._zod.check = (n) => {
		km(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Mm = /^[A-Za-z0-9_-]*$/;
function Nm(e) {
	if (!Mm.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return km(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var Pm = /*@__PURE__*/ z("$ZodBase64URL", (e, t) => {
	t.pattern ??= Mm, $p.init(e, t), e._zod.check = (n) => {
		Nm(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Fm = /*@__PURE__*/ z("$ZodE164", (e, t) => {
	t.pattern ??= hp, $p.init(e, t);
});
function Im(e, t = null) {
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
var Lm = /*@__PURE__*/ z("$ZodJWT", (e, t) => {
	$p.init(e, t), e._zod.check = (n) => {
		Im(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Rm = /*@__PURE__*/ z("$ZodNumber", (e, t) => {
	Jp.init(e, t), e._zod.pattern = wp, e._zod.parse = (n, r) => {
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
}), zm = /*@__PURE__*/ z("$ZodNumberFormat", (e, t) => {
	Pp.init(e, t), Rm.init(e, t);
}), Bm = /*@__PURE__*/ z("$ZodBoolean", (e, t) => {
	Jp.init(e, t), e._zod.pattern = Tp, e._zod.parse = (n, r) => {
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
}), Vm = /*@__PURE__*/ z("$ZodUnknown", (e, t) => {
	Jp.init(e, t), e._zod.parse = (e) => e;
}), Hm = /*@__PURE__*/ z("$ZodNever", (e, t) => {
	Jp.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Um(e, t) {
	let n = Gd(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of Gd(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Kd(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Wm = (e) => Array.isArray(e) ? e.length : -1;
function Gm(e, t, n) {
	e.issues.length && t.issues.push(...Ud(n, e.issues)), t.value[n] = e.value;
}
var Km = /*@__PURE__*/ z("$ZodArray", (e, t) => {
	Jp.init(e, t);
	let n = yf.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => Gm(t, r, e)));
			else if (Gm(c, r, e), s && c.issues.length !== 0 && Vd(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Um(e, Wm);
});
function qm(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...Ud(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Jm = [];
function Ym(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Jm, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = kd(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function Xm(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (Vd(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => qm(e, n, i, t, d, f))) : qm(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Zm = /*@__PURE__*/ z("$ZodObject", (e, t) => {
	Jp.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = od(() => Ym(t));
	lf(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || ud(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = xd, o = t.catchall, s, c = yf.memoizer;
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
				if (Vd(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => qm(n, t, e, r, a, o))) : qm(s, t, e, r, a, o);
		}
		return o ? Xm(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), Qm = /*@__PURE__*/ z("$ZodObjectJIT", (e, t) => {
	Zm.init(e, t);
	let n = e._zod.parse, r = od(() => Ym(t)), i = yf.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Kp(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : vd(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = xd, c = !yf.jitless, l = c && Sd.value, u = t.catchall, d;
	e._zod.parse = (i, f) => {
		d ??= r.value;
		let p = i.value;
		return s(p) ? c && l && f?.async === !1 && f.jitless !== !0 ? (o ||= a(t.shape), i = o(i, f), u ? Xm([], p, i, f, d, e, f?.abortEarly === !0) : i) : n(i, f) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function $m(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !Vd(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => qd(e, r, bf())))
	}), t);
}
var eh = /*@__PURE__*/ z("$ZodUnion", (e, t) => {
	Jp.init(e, t), lf(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), lf(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), lf(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), lf(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => cd(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => $m(t, r, e, i)) : $m(o, r, e, i);
	};
});
function th(e) {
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
var nh = /*@__PURE__*/ z("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, eh.init(e, t);
	let n = e._zod.parse;
	lf(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || ud(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = dd(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = od(() => th(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!xd(o)) return i.issues.push({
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
}), rh = /*@__PURE__*/ z("$ZodIntersection", (e, t) => {
	Jp.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => ah(e, t, n)) : ah(e, i, a);
	};
});
function ih(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (Cd(e) && Cd(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = ih(e[n], t[n]);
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
			let i = e[r], a = t[r], o = ih(i, a);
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
function ah(e, t, n) {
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
	let c = ih(t.value, n.value);
	if (!c.valid) {
		if (Vd(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var oh = /*@__PURE__*/ z("$ZodRecord", (e, t) => {
	Jp.init(e, t);
	let n = yf.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Cd(a)) return r.issues.push({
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
						issues: s.issues.map((e) => qd(e, i, bf())),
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
					e.issues.length && r.issues.push(...Ud(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...Ud(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && wp.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => qd(e, i, bf())),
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
					e.issues.length && r.issues.push(...Ud(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...Ud(n, d.issues)), r.value[u] = d.value);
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
}), sh = /*@__PURE__*/ z("$ZodEnum", (e, t) => {
	Jp.init(e, t);
	let n = nd(t.entries), r = new Set(n);
	e._zod.values = r, lf(e, "pattern", (e) => {
		let t = nd(e.def.entries).filter((e) => Td.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => Ed(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), ch = /*@__PURE__*/ z("$ZodLiteral", (e, t) => {
	Jp.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, lf(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? Ed(e) : e ? Ed(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), lh = /*@__PURE__*/ z("$ZodTransform", (e, t) => {
	Jp.init(e, t), e._zod.optin = "optional", yf.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new vf(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new _f();
		return n.value = i, n;
	};
});
function uh(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var dh = /*@__PURE__*/ z("$ZodOptional", (e, t) => {
	Jp.init(e, t), lf(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", lf(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), lf(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${cd(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => uh(e, t)) : uh(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), fh = /*@__PURE__*/ z("$ZodExactOptional", (e, t) => {
	dh.init(e, t), lf(e, "values", (e) => e.def.innerType._zod.values), lf(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), ph = /*@__PURE__*/ z("$ZodNullable", (e, t) => {
	Jp.init(e, t), lf(e, "optin", (e) => e.def.innerType._zod.optin), lf(e, "optout", (e) => e.def.innerType._zod.optout), lf(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${cd(t.source)}|null)$`) : void 0;
	}), lf(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), mh = /*@__PURE__*/ z("$ZodDefault", (e, t) => {
	Jp.init(e, t), e._zod.optin = "defaulted", lf(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => hh(e, t)) : hh(r, t);
	};
});
function hh(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var gh = /*@__PURE__*/ z("$ZodPrefault", (e, t) => {
	Jp.init(e, t), e._zod.optin = "defaulted", lf(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), _h = /*@__PURE__*/ z("$ZodNonOptional", (e, t) => {
	Jp.init(e, t), lf(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => vh(t, e)) : vh(i, e);
	};
});
function vh(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function yh(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => qd(e, r, bf())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var bh = /*@__PURE__*/ z("$ZodCatch", (e, t) => {
	Jp.init(e, t), lf(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), lf(e, "optout", (e) => e.def.innerType._zod.optout), lf(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => yh(e, r, t, n)) : yh(e, r, t, n);
	};
}), xh = /*@__PURE__*/ z("$ZodPipe", (e, t) => {
	Jp.init(e, t), lf(e, "values", (e) => e.def.in._zod.values), lf(e, "optin", (e) => e.def.in._zod.optin), lf(e, "optout", (e) => e.def.out._zod.optout), lf(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => Sh(e, t.in, n)) : Sh(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Sh(e, t.out, n)) : Sh(r, t.out, n);
	};
});
function Sh(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var Ch = /*@__PURE__*/ z("$ZodReadonly", (e, t) => {
	Jp.init(e, t), lf(e, "propValues", (e) => e.def.innerType._zod.propValues), lf(e, "values", (e) => e.def.innerType._zod.values), lf(e, "optin", (e) => e.def.innerType?._zod?.optin), lf(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(wh) : wh(r);
	};
});
function wh(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var Th = /*@__PURE__*/ z("$ZodCustom", (e, t) => {
	Op.init(e, t), Jp.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => Eh(t, n, r, e));
		Eh(i, n, r, e);
	};
});
function Eh(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Qd(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var Dh = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, Oh = "~memo", kh = [];
function Ah(e) {
	return typeof e == "object" && !!e;
}
function jh(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var Mh = /*@__PURE__*/ new WeakMap(), Nh = 0, Ph = 1, Fh = 2;
function Ih(e, t, n) {
	let r = Mh.get(e);
	if (r !== void 0) return r ? Fh : Nh;
	if (t.has(e)) return Fh;
	t.add(e);
	let i = Nh, a = (e) => {
		if (i !== Fh && e?._zod) {
			let r = Ih(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = Nh;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Ph : o.value?._zod ? Ih(o.value, t, n) : Nh;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = dd(c);
			s(e ? o(e, !0) : Ph), a(c.catchall);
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
			s(r ? Ih(r, t, !1) : Ph);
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
	return t.delete(e), Lh(e, i);
}
function Lh(e, t) {
	return t !== Ph && Mh.set(e, t === Fh), t;
}
function Rh(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var zh, Bh = [], Vh = {
	alloc(e, t, n) {
		let r = zh;
		if (!r) return n;
		zh = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), Bh.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Uh(n, e.value)) throw new Dh();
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
					let i = Ih(e, /* @__PURE__ */ new Set(), !1);
					if (i === Nh) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Fh || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!Ah(l)) return t(s, c);
				let u = c[Oh];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[Oh] = u);
				let d;
				i === c ? d = a : (d = Rh(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...jh(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				zh = d;
				let p = Bh.length, m = t(s, c);
				zh = void 0;
				let h = Bh.length > p ? Bh.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? jh(e.issues) : kh), e)) : (h && (h.issues = m.issues.length ? jh(m.issues) : kh), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Hh() {
	return Vh;
}
function Uh(e, t) {
	let n = e[Oh]?.backEdges;
	return n !== void 0 && Ah(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Wh = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(Zd(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${Od(e.values[0])}` : `Invalid option: expected one of ${rd(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${rd(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function Gh() {
	return { localeError: Wh() };
}
// node_modules/zod/v4/core/registries.js
var Kh, qh = class {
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
function Jh() {
	return new qh();
}
(Kh = globalThis).__zod_globalRegistry ?? (Kh.__zod_globalRegistry = Jh());
var Yh = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Xh(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Zh(e, t) {
	return new e(Xh({
		type: "string",
		...R(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Qh(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $h(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function eg(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function tg(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ng(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function rg(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ig(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ag(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function og(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function sg(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function cg(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function lg(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ug(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function dg(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fg(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pg(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function mg(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function hg(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function gg(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function _g(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function vg(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function yg(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function bg(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function xg(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Sg(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Cg(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function wg(e, t) {
	return new e(Xh({
		type: "number",
		checks: [],
		...R(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Tg(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Eg(e, t) {
	return new e({
		type: "boolean",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Dg(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function Og(e, t) {
	return new e({
		type: "never",
		...R(t)
	});
}
// @__NO_SIDE_EFFECTS__
function kg(e, t) {
	return new jp({
		check: "less_than",
		...R(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Ag(e, t) {
	return new jp({
		check: "less_than",
		...R(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function jg(e, t) {
	return new Mp({
		check: "greater_than",
		...R(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Mg(e, t) {
	return new Mp({
		check: "greater_than",
		...R(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Ng(e, t) {
	return new Np({
		check: "multiple_of",
		...R(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Pg(e, t) {
	return new Fp({
		check: "max_length",
		...R(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Fg(e, t) {
	return new Ip({
		check: "min_length",
		...R(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ig(e, t) {
	return new Lp({
		check: "length_equals",
		...R(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Lg(e, t) {
	return new zp({
		check: "string_format",
		format: "regex",
		...R(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function Rg(e) {
	return new Bp({
		check: "string_format",
		format: "lowercase",
		...R(e)
	});
}
// @__NO_SIDE_EFFECTS__
function zg(e) {
	return new Vp({
		check: "string_format",
		format: "uppercase",
		...R(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Bg(e, t) {
	return new Hp({
		check: "string_format",
		format: "includes",
		...R(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Vg(e, t) {
	return new Up({
		check: "string_format",
		format: "starts_with",
		...R(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Hg(e, t) {
	return new Wp({
		check: "string_format",
		format: "ends_with",
		...R(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ug(e) {
	return new Gp({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Wg(e) {
	return /* @__PURE__ */ Ug((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function Gg() {
	return /* @__PURE__ */ Ug((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function Kg() {
	return /* @__PURE__ */ Ug((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function qg() {
	return /* @__PURE__ */ Ug((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function Jg() {
	return /* @__PURE__ */ Ug((e) => yd(e));
}
// @__NO_SIDE_EFFECTS__
function Yg(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...R(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Xg(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...R(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Zg(e, t) {
	let n = /* @__PURE__ */ Qg((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(Qd(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Qd(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Qg(e, t) {
	let n = new Op({
		check: "custom",
		...R(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function $g(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && ud(e, t, n[t]);
	return e;
}
function e_(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? Yh,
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
function t_(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function n_(e, t, n = {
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
		a && (o.ref ||= a, n_(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && $g(o.schema, c), t.io === "input" && f_(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function r_(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function i_(e, t) {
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
				ref: `${i("__shared")}#/${r}/${r_(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + r_(a)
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
function a_(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		a_(e);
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
var o_ = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), s_ = ["oneOf", "anyOf"];
function c_(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function l_(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!o_.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? c_(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			ud(n, r, e.length === 1 ? e[0] : l_(e) ?? { allOf: e });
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
			let t = c_(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function u_(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of o_) if (t in e) return;
	let n = t.filter((e) => s_.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = l_(t);
	else {
		let e = n[0], i = s_.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => l_([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, $g(e, r));
}
function d_(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : $g(i, s), $g(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) a_(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) u_(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	$g(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, ud(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: m_(t, "input", e.processors),
					output: m_(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function f_(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return f_(r.element, n);
	if (r.type === "set") return f_(r.valueType, n);
	if (r.type === "lazy") return f_(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return f_(r.innerType, n);
	if (r.type === "intersection") return f_(r.left, n) || f_(r.right, n);
	if (r.type === "record" || r.type === "map") return f_(r.keyType, n) || f_(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : f_(r.in, n) || f_(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (f_(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (f_(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (f_(e, n)) return !0;
		return !!(r.rest && f_(r.rest, n));
	}
	return !1;
}
var p_ = (e, t = {}) => (n) => {
	let r = e_({
		...n,
		processors: t
	});
	return n_(e, r), i_(r, e), d_(r, e);
}, m_ = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = e_({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return n_(e, o), i_(o, e), d_(o, e);
}, h_ = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, g_ = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, __ = (e, t) => {
	h_(e, "minimum", t), g_(e, "maximum", t);
}, v_ = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, y_ = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, b_ = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, x_ = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, S_ = (e, t) => h_(e, "minimum", t.minimum), C_ = (e, t) => g_(e, "maximum", t.maximum), w_ = (e) => (t, n) => {
	x_(t, n.format);
	let [r, i] = e[n.format];
	h_(t, "minimum", r), g_(t, "maximum", i);
}, T_ = {
	greater_than: (e, t) => h_(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => g_(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => v_(e, t.value),
	number_format: w_(Ad),
	bigint_format: w_(jd),
	min_length: S_,
	max_length: C_,
	length_equals: (e, t) => __(e, t.length),
	min_size: S_,
	max_size: C_,
	size_equals: (e, t) => __(e, t.size),
	string_format: (e, t) => {
		x_(e, t.format), t.pattern && y_(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => b_(e, t.mime)
};
function E_(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) T_[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && h_(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && h_(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && g_(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && g_(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && v_(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && b_(t, i.mime);
	for (let e of i.patterns ?? []) y_(t, e);
	return t;
}
var D_ = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, O_ = /* @__PURE__ */ new Map([[Am, fp], [Mm, pp]]), k_ = (e) => O_.get(e) ?? e, A_ = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = E_(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = D_[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(k_);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, j_ = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = E_(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -Infinity), f = typeof c == "number" && c <= (o ?? Infinity), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : t_(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, M_ = (e, t, n, r) => {
	n.type = "boolean";
}, N_ = (e, t, n, r) => {
	n.not = {};
}, P_ = (e, t, n, r) => {
	let i = e._zod.def, a = nd(i.entries);
	a.length === 0 ? n.not = {} : (a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), n.enum = a);
}, F_ = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (t_(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (t_(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, I_ = (e, t, n, r) => {
	t_(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, L_ = (e, t, n, r) => {
	t_(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, R_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = E_(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = n_(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function z_(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? z_(t.out) : t.type === "catch" ? z_(t.innerType) : e._zod.optin;
}
var B_ = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && t_(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) ud(i.properties, e, n_(o[e], t, {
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
		(t.io === "input" ? z_(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = n_(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, V_ = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => n_(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, H_ = (e, t, n, r) => {
	let i = e._zod.def, a = n_(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = n_(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
};
function U_(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = U_(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => U_(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? wp : Cp).source)), p;
}
var W_ = /* @__PURE__ */ new WeakMap();
function G_(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of W_.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = U_(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var K_ = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = E_(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = n_(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) ud(i.patternProperties, k_(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = n_(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = W_.get(t);
			n || (n = [], W_.set(t, n), t.deferred.push(() => G_(t))), n.push(e);
		}
		i.additionalProperties = n_(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && z_(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, q_ = (e, t, n, r) => {
	let i = e._zod.def, a = n_(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, J_ = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Y_ = Symbol();
function X_(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (t_(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), Y_) : JSON.parse(o);
}
var Z_ = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = X_(i.defaultValue, e, t, n, r);
	o !== Y_ && (n.default = o);
}, Q_ = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = X_(i.defaultValue, e, t, n, r);
	o !== Y_ && (n._prefault = o);
}, $_ = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		t_(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, ev = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	n_(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, tv = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, nv = (e, t, n, r) => {
	let i = e._zod.def;
	n_(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, rv = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function iv(e, t, n) {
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
var av = /*@__PURE__*/ z("ZodError", (e, t) => {
	Ef.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	rv.has(n) || (rv.add(n), iv(n, "format", (e) => (t) => kf(e, t)), iv(n, "flatten", (e) => (t) => Of(e, t)), iv(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, id, 2);
	}), iv(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, id, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), ov = /* @__PURE__ */ jf(av), sv = /* @__PURE__ */ Mf(av), cv = /* @__PURE__ */ Nf(av), lv = /* @__PURE__ */ Ff(av), uv = /* @__PURE__ */ Vf(av), dv = /* @__PURE__ */ Hf(av), fv = /* @__PURE__ */ Uf(av), pv = /* @__PURE__ */ Wf(av), mv = /* @__PURE__ */ Gf(av), hv = /* @__PURE__ */ Kf(av), gv = /* @__PURE__ */ qf(av), _v = /* @__PURE__ */ Jf(av);
// node_modules/zod/v4/classic/schemas.js
function vv() {
	yf.localeError || bf(Gh());
}
function yv() {
	yf.memoizer || bf({ memoizer: Hh() });
}
var bv = /*@__PURE__*/ z("ZodType", (e, t) => (vv(), Jp.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(_d(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return Dd(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(Vy(e, t));
	},
	superRefine(e, t) {
		return this.check(Hy(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ Ug(e));
	},
	optional() {
		return Cy(this);
	},
	exactOptional() {
		return Ty(this);
	},
	nullable() {
		return Dy(this);
	},
	nullish() {
		return Cy(Dy(this));
	},
	nonoptional(e) {
		return Ny(this, e);
	},
	array() {
		return iy(this);
	},
	or(e) {
		return ly([this, e]);
	},
	and(e) {
		return py(this, e);
	},
	transform(e) {
		return Ly(this, xy(e));
	},
	default(e) {
		return ky(this, e);
	},
	prefault(e) {
		return jy(this, e);
	},
	catch(e) {
		return Fy(this, e);
	},
	pipe(e) {
		return Ly(this, e);
	},
	readonly() {
		return zy(this);
	},
	describe(e) {
		let t = this.clone();
		return Yh.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return Yh.get(this);
		let t = this.clone();
		return Yh.add(t, e[0]), t;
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
		return tf(this, "~standard", {
			...Zp(this),
			jsonSchema: {
				input: m_(this, "input"),
				output: m_(this, "output")
			}
		});
	},
	set "~standard"(e) {
		ef(this, "~standard", e);
	},
	parse: function e(t, n) {
		return ov(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await sv(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return cv(this, e, t);
	},
	async safeParseAsync(e, t) {
		return lv(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		ef(this, "spa", e);
	},
	validate(e, t) {
		return Rf(this, e, t);
	},
	validateAsync(e, t) {
		return Bf(this, e, t);
	},
	encode: function e(t, n) {
		return uv(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return dv(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await fv(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await pv(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return mv(this, e, t);
	},
	safeDecode(e, t) {
		return hv(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return gv(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return _v(this, e, t);
	},
	toJSONSchema(e) {
		return p_(this, {})(e);
	},
	get description() {
		return Yh.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), xv = /*@__PURE__*/ z("_ZodString", (e, t) => {
	Qp.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => A_(e, t, n, r);
}, /*@__PURE__*/ nf({
	format: (e) => E_(e).format ?? null,
	minLength: (e) => E_(e).minimum ?? null,
	maxLength: (e) => E_(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ Lg(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ Bg(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Vg(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Hg(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ Fg(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ Pg(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ Ig(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ Fg(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ Rg(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ zg(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ Gg());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Wg(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ Kg());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ qg());
	},
	slugify() {
		return this.check(/* @__PURE__ */ Jg());
	}
})), Sv = /*@__PURE__*/ z("ZodString", (e, t) => {
	Qp.init(e, t), xv.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ Qh(Ov, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ ig(jv, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ yg(Kv, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ ag(Mv, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ $h(kv, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ eg(Av, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ tg(Av, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ ng(Av, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ rg(Av, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ og(Nv, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ sg(Pv, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ cg(Fv, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ lg(Iv, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ gg(Uv, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ _g(Wv, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ ug(Lv, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ dg(Rv, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ fg(zv, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ pg(Bv, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ mg(Vv, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ hg(Hv, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ vg(Gv, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ bg(wv, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ xg(Tv, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ Sg(Ev, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ Cg(Dv, e));
	}
});
function B(e) {
	return /* @__PURE__ */ Zh(Sv, e);
}
var Cv = /*@__PURE__*/ z("ZodStringFormat", (e, t) => {
	$p.init(e, t), xv.init(e, t);
}), wv = /*@__PURE__*/ z("ZodISODateTime", (e, t) => {
	vm.init(e, t), Cv.init(e, t);
}), Tv = /*@__PURE__*/ z("ZodISODate", (e, t) => {
	ym.init(e, t), Cv.init(e, t);
}), Ev = /*@__PURE__*/ z("ZodISOTime", (e, t) => {
	bm.init(e, t), Cv.init(e, t);
}), Dv = /*@__PURE__*/ z("ZodISODuration", (e, t) => {
	xm.init(e, t), Cv.init(e, t);
}), Ov = /*@__PURE__*/ z("ZodEmail", (e, t) => {
	nm.init(e, t), Cv.init(e, t);
}), kv = /*@__PURE__*/ z("ZodGUID", (e, t) => {
	em.init(e, t), Cv.init(e, t);
}), Av = /*@__PURE__*/ z("ZodUUID", (e, t) => {
	tm.init(e, t), Cv.init(e, t);
}), jv = /*@__PURE__*/ z("ZodURL", (e, t) => {
	um.init(e, t), Cv.init(e, t);
}), Mv = /*@__PURE__*/ z("ZodEmoji", (e, t) => {
	dm.init(e, t), Cv.init(e, t);
}), Nv = /*@__PURE__*/ z("ZodNanoID", (e, t) => {
	fm.init(e, t), Cv.init(e, t);
}), Pv = /*@__PURE__*/ z("ZodCUID", (e, t) => {
	pm.init(e, t), Cv.init(e, t);
}), Fv = /*@__PURE__*/ z("ZodCUID2", (e, t) => {
	mm.init(e, t), Cv.init(e, t);
}), Iv = /*@__PURE__*/ z("ZodULID", (e, t) => {
	hm.init(e, t), Cv.init(e, t);
}), Lv = /*@__PURE__*/ z("ZodXID", (e, t) => {
	gm.init(e, t), Cv.init(e, t);
}), Rv = /*@__PURE__*/ z("ZodKSUID", (e, t) => {
	_m.init(e, t), Cv.init(e, t);
}), zv = /*@__PURE__*/ z("ZodIPv4", (e, t) => {
	Sm.init(e, t), Cv.init(e, t);
}), Bv = /*@__PURE__*/ z("ZodIPv6", (e, t) => {
	Tm.init(e, t), Cv.init(e, t);
}), Vv = /*@__PURE__*/ z("ZodCIDRv4", (e, t) => {
	Em.init(e, t), Cv.init(e, t);
}), Hv = /*@__PURE__*/ z("ZodCIDRv6", (e, t) => {
	Om.init(e, t), Cv.init(e, t);
}), Uv = /*@__PURE__*/ z("ZodBase64", (e, t) => {
	jm.init(e, t), Cv.init(e, t);
}), Wv = /*@__PURE__*/ z("ZodBase64URL", (e, t) => {
	Pm.init(e, t), Cv.init(e, t);
}), Gv = /*@__PURE__*/ z("ZodE164", (e, t) => {
	Fm.init(e, t), Cv.init(e, t);
}), Kv = /*@__PURE__*/ z("ZodJWT", (e, t) => {
	Lm.init(e, t), Cv.init(e, t);
}), qv = /*@__PURE__*/ z("ZodNumber", (e, t) => {
	Rm.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => j_(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ nf({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = E_(e);
		return Math.max(t ?? -Infinity, n ?? -Infinity);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = E_(e);
		return Math.min(t ?? Infinity, n ?? Infinity);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = E_(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => E_(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ jg(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ Mg(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ Mg(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ kg(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ Ag(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Ag(e, t));
	},
	int(e) {
		return this.check(Xv(e));
	},
	safe(e) {
		return this.check(Xv(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ jg(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ Mg(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ kg(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ Ag(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ Ng(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ Ng(e, t));
	},
	finite() {
		return this;
	}
}));
function Jv(e) {
	return /* @__PURE__ */ wg(qv, e);
}
var Yv = /*@__PURE__*/ z("ZodNumberFormat", (e, t) => {
	zm.init(e, t), qv.init(e, t);
});
function Xv(e) {
	return /* @__PURE__ */ Tg(Yv, e);
}
var Zv = /*@__PURE__*/ z("ZodBoolean", (e, t) => {
	Bm.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => M_(e, t, n, r);
});
function Qv(e) {
	return /* @__PURE__ */ Eg(Zv, e);
}
var $v = /*@__PURE__*/ z("ZodUnknown", (e, t) => {
	Vm.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function ey() {
	return /* @__PURE__ */ Dg($v);
}
var ty = /*@__PURE__*/ z("ZodNever", (e, t) => {
	Hm.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => N_(e, t, n, r);
});
function ny(e) {
	return /* @__PURE__ */ Og(ty, e);
}
var ry = /*@__PURE__*/ z("ZodArray", (e, t) => {
	yv(), Km.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => R_(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ Fg(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ Fg(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Pg(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ Ig(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function iy(e, t) {
	return /* @__PURE__ */ Yg(ry, e, t);
}
var ay = /*@__PURE__*/ z("ZodObject", (e, t) => {
	yv(), Qm.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => B_(e, t, n, r), uf(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return _y(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(_d(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(_d(this._zod.def, { catchall: ey() }));
	},
	loose() {
		return this.clone(_d(this._zod.def, { catchall: ey() }));
	},
	strict() {
		return this.clone(_d(this._zod.def, { catchall: ny() }));
	},
	strip() {
		return this.clone(_d(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return Fd(this, e);
	},
	safeExtend(e) {
		return Ld(this, e);
	},
	merge(e) {
		return Rd(this, e);
	},
	pick(e) {
		return Md(this, e);
	},
	omit(e) {
		return Pd(this, e);
	},
	partial(...e) {
		return zd(Sy, this, e[0]);
	},
	exactPartial(...e) {
		return zd(wy, this, e[0], "exactPartial");
	},
	required(...e) {
		return Bd(My, this, e[0]);
	}
});
function oy(e, t) {
	return new ay({
		type: "object",
		shape: e ?? {},
		...R(t)
	});
}
function sy(e, t) {
	return new ay({
		type: "object",
		shape: e,
		catchall: ey(),
		...R(t)
	});
}
var cy = /*@__PURE__*/ z("ZodUnion", (e, t) => {
	eh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => V_(e, t, n, r), e.options = t.options;
});
function ly(e, t) {
	return new cy({
		type: "union",
		options: e,
		...R(t)
	});
}
var uy = /*@__PURE__*/ z("ZodDiscriminatedUnion", (e, t) => {
	cy.init(e, t), nh.init(e, t);
});
function dy(e, t, n) {
	return new uy({
		type: "union",
		options: t,
		discriminator: e,
		...R(n)
	});
}
var fy = /*@__PURE__*/ z("ZodIntersection", (e, t) => {
	rh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => H_(e, t, n, r);
});
function py(e, t) {
	return new fy({
		type: "intersection",
		left: e,
		right: t
	});
}
var my = /*@__PURE__*/ z("ZodRecord", (e, t) => {
	yv(), oh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => K_(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function hy(e, t, n) {
	return !t || !t._zod ? new my({
		type: "record",
		keyType: B(),
		valueType: e,
		...R(t)
	}) : new my({
		type: "record",
		keyType: e,
		valueType: t,
		...R(n)
	});
}
var gy = /*@__PURE__*/ z("ZodEnum", (e, t) => {
	sh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => P_(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new gy({
			...t,
			checks: [],
			...R(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new gy({
			...t,
			checks: [],
			...R(r),
			entries: i
		});
	};
});
function _y(e, t) {
	return new gy({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...R(t)
	});
}
var vy = /*@__PURE__*/ z("ZodLiteral", (e, t) => {
	ch.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => F_(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function yy(e, t) {
	return new vy({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...R(t)
	});
}
var by = /*@__PURE__*/ z("ZodTransform", (e, t) => {
	yv(), lh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => L_(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new vf(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Qd(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Qd(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function xy(e) {
	return new by({
		type: "transform",
		transform: e
	});
}
var Sy = /*@__PURE__*/ z("ZodOptional", (e, t) => {
	dh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => nv(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Cy(e) {
	return new Sy({
		type: "optional",
		innerType: e
	});
}
var wy = /*@__PURE__*/ z("ZodExactOptional", (e, t) => {
	fh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => nv(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Ty(e) {
	return new wy({
		type: "optional",
		innerType: e
	});
}
var Ey = /*@__PURE__*/ z("ZodNullable", (e, t) => {
	ph.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => q_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Dy(e) {
	return new Ey({
		type: "nullable",
		innerType: e
	});
}
var Oy = /*@__PURE__*/ z("ZodDefault", (e, t) => {
	mh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => Z_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function ky(e, t) {
	return new Oy({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : wd(t);
		}
	});
}
var Ay = /*@__PURE__*/ z("ZodPrefault", (e, t) => {
	gh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => Q_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function jy(e, t) {
	return new Ay({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : wd(t);
		}
	});
}
var My = /*@__PURE__*/ z("ZodNonOptional", (e, t) => {
	_h.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => J_(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Ny(e, t) {
	return new My({
		type: "nonoptional",
		innerType: e,
		...R(t)
	});
}
var Py = /*@__PURE__*/ z("ZodCatch", (e, t) => {
	bh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => $_(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function Fy(e, t) {
	return new Py({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : ff(t)
	});
}
var Iy = /*@__PURE__*/ z("ZodPipe", (e, t) => {
	xh.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => ev(e, t, n, r), e.in = t.in, e.out = t.out;
});
function Ly(e, t) {
	return new Iy({
		type: "pipe",
		in: e,
		out: t
	});
}
var Ry = /*@__PURE__*/ z("ZodReadonly", (e, t) => {
	Ch.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => tv(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function zy(e) {
	return new Ry({
		type: "readonly",
		innerType: e
	});
}
var By = /*@__PURE__*/ z("ZodCustom", (e, t) => {
	Th.init(e, t), bv.init(e, t), e._zod.processJSONSchema = (t, n, r) => I_(e, t, n, r);
});
function Vy(e, t = {}) {
	return /* @__PURE__ */ Xg(By, e, t);
}
function Hy(e, t) {
	return /* @__PURE__ */ Zg(e, t);
}
// src/schemas/common.ts
var Uy = {
	workspace: 14,
	save: 14
}, Wy = B().regex(/^[a-z0-9][a-z0-9-]*$/, "必须是小写字母、数字与短横线").max(64);
B().regex(/^\d+\.\d+\.\d+$/, "必须是 x.y.z 形式的版本号");
var Gy = Jv().int().nonnegative(), Ky = sy({}), qy = oy({
	ownerKey: B().min(1),
	ownerLabel: B(),
	ruleId: Wy,
	currentSaveId: B().nullable(),
	campaignId: B().optional(),
	data: Ky,
	savedHash: B(),
	schemaVersion: Jv().int(),
	updatedAt: Gy
}), Jy = oy({
	partyNames: iy(B()).default([]),
	partyCount: Jv().int().nonnegative().default(0),
	location: B().optional(),
	round: Jv().int().optional()
}), Yy = _y([
	"读档前",
	"新存档前",
	"切换规则前",
	"恢复备份前",
	"改动模组前",
	"迁移前"
]), Xy = oy({
	id: B().min(1),
	ownerKey: B().min(1),
	ownerLabel: B(),
	ruleId: Wy,
	name: B().min(1).max(80),
	note: B().max(400).default(""),
	kind: _y(["manual", "auto"]),
	autoReason: Yy.optional(),
	branchedFrom: B().optional(),
	campaignId: B().optional(),
	createdAt: Gy,
	updatedAt: Gy,
	deletedAt: Gy.optional(),
	summary: Jy,
	snapshot: Ky,
	hash: B(),
	schemaVersion: Jv().int()
}), Zy = oy({
	groupBy: B().min(1).default("group"),
	collapsed: iy(B()).default([]),
	skipImportPreview: Qv().default(!1),
	skipRemovePrompt: Qv().default(!1),
	skipDependencyPrompt: Qv().default(!1),
	lang: B().min(1).default("cn"),
	overrideLevel: _y([
		"campaign",
		"rule",
		"global"
	]).default("campaign")
}), Qy = oy({
	reminderDays: Jv().int().nonnegative().default(7),
	reminderSaves: Jv().int().nonnegative().default(10),
	skipAutoSaveOnLoad: Qv().default(!1),
	undoLimit: Jv().int().min(1).max(500).default(50),
	library: Zy.default(() => Zy.parse({}))
}), $y = oy({
	lastExportAt: Gy.nullable().default(null),
	savesSinceExport: Jv().int().nonnegative().default(0),
	persistRequested: Qv().default(!1),
	persistGranted: Qv().default(!1)
}), eb = 864e5;
function tb(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.ceil(e / 1024)} KB` : `${(e / 1024 / 1024).toFixed(1)} MB`;
}
function nb(e, t, n, r) {
	let i = r === void 0 ? "" : ` · 约 ${tb(r)}`;
	if (e.lastExportAt === null) return {
		kind: "never",
		daysSince: null,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: `还没有导出过备份${i}`
	};
	let a = Math.max(0, Math.floor((n - e.lastExportAt) / eb)), o = t.reminderDays > 0 && a >= t.reminderDays || t.reminderSaves > 0 && e.savesSinceExport >= t.reminderSaves, s = a === 0 ? "今天" : `${a} 天前`, c = (o ? `建议导出备份 · 上次完整备份：${s}，之后保存 ${e.savesSinceExport} 次` : `上次完整备份：${s} · 之后保存 ${e.savesSinceExport} 次`) + i;
	return {
		kind: o ? "due" : "ok",
		daysSince: a,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: c
	};
}
async function rb(e) {
	return $y.parse(await e.getMeta("backup") ?? {});
}
async function ib(e) {
	return Qy.parse(await e.getMeta("settings") ?? {});
}
async function ab(e, t) {
	let n = await rb(e);
	await e.setMeta("backup", {
		...n,
		lastExportAt: t,
		savesSinceExport: 0
	});
}
async function ob(e, t = globalThis.navigator?.storage) {
	let n = await rb(e);
	if (n.persistRequested) return n;
	let r = t?.persist ? await t.persist() : !1, i = {
		...n,
		persistRequested: !0,
		persistGranted: r
	};
	return await e.setMeta("backup", i), i;
}
// src/library/prefetch.ts
var sb = (e) => e instanceof Error ? e.message : String(e), cb = class {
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
				e.errors.push(`${n}：${sb(t)}`);
			}
		}
		for (let t of i.filter((e) => e.kind === "official")) {
			let n = `文件清单（${t.id}）`;
			try {
				if (await this.deps.files.cachedFileList(t)) {
					e.cached.push(n);
					continue;
				}
				await this.deps.files.fileList(t), e.fetched.push(n);
			} catch (t) {
				e.errors.push(`${n}：${sb(t)}`);
			}
		}
		return e;
	}
};
function lb(e = globalThis) {
	return e.__TRPG_PREFETCH__ === void 0 ? !e.navigator?.webdriver && e.navigator?.onLine !== !1 : e.__TRPG_PREFETCH__;
}
function ub(e, { delayMs: t = 3e3, allowed: n = lb() } = {}) {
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
var db = [n("cn-official").codeSet], fb = oy({
	kind: B().min(1),
	set: B().min(1),
	prop: B().min(1),
	hash: B().min(1),
	label: B().optional(),
	author: B().optional(),
	itemId: B().optional()
}), pb = oy({
	rule: B().min(1),
	codeSet: B().min(1),
	scopes: iy(B()).default([]),
	include: iy(B()).default([]),
	exclude: iy(B()).default([]),
	choices: hy(B(), B()).default({})
}), mb = oy({
	actor: hy(B(), ey()).default({}),
	items: hy(B(), hy(B(), ey())).default({}),
	effects: hy(B(), hy(B(), ey())).default({}),
	itemAdded: iy(hy(B(), ey())).default([]),
	itemRemoved: iy(B()).default([]),
	effectAdded: iy(hy(B(), ey())).default([]),
	effectRemoved: iy(B()).default([])
}), hb = oy({
	ref: B().min(1),
	advancement: B().min(1).optional(),
	level: Jv().int().optional(),
	part: B().min(1).optional(),
	effect: B().min(1).optional(),
	change: Jv().int().nonnegative().optional(),
	label: B().optional()
}), gb = oy({
	id: B().min(1),
	name: B(),
	seed: B().default(""),
	refs: iy(fb).default([]),
	choices: hy(B(), ey()).default({}),
	state: mb.default({
		actor: {},
		items: {},
		effects: {},
		itemAdded: [],
		itemRemoved: [],
		effectAdded: [],
		effectRemoved: []
	}),
	adjustments: hy(B(), ey()).default({}),
	off: iy(hb).default([]),
	dice: iy(Jv().int()).default([]),
	doc: hy(B(), ey()).optional(),
	legacy: Qv().default(!1),
	legacyState: hy(B(), ey()).optional()
}), _b = oy({
	official: B().default(""),
	kernelFiles: B().optional(),
	brews: hy(B(), B()).default({})
});
oy({
	action: _y([
		"create",
		"update",
		"delete"
	]),
	type: B().min(1),
	pack: B().nullable().default(null),
	parentUuid: B().nullable().default(null),
	data: ey()
});
var vb = oy({
	at: Jv().int().nonnegative(),
	revision: Jv().int().nonnegative(),
	actorIds: iy(B()),
	before: hy(B(), ey()),
	combatBefore: hy(B(), ey()).optional()
}), yb = oy({
	target: fb,
	house: fb,
	digest: B()
}), bb = oy({
	id: B().min(1),
	actorId: B().min(1),
	name: B().optional(),
	initiative: Jv().nullable().default(null),
	defeated: Qv().default(!1),
	hidden: Qv().default(!1)
}), xb = oy({
	id: B().nullable().default(null),
	name: B().default(""),
	round: Jv().int().nonnegative().default(0),
	turn: Jv().int().nullable().default(null),
	active: Qv().default(!1),
	combatants: iy(bb).default([])
}), Sb = oy({
	rule: B().min(1),
	kernelVersion: Jv().int().nonnegative(),
	library: pb,
	dataVersion: _b.default({
		official: "",
		brews: {}
	}),
	overrides: iy(yb).default([]),
	actors: iy(gb).default([]),
	bases: hy(B(), hy(B(), ey())).default({}),
	combat: xb.default({
		id: null,
		name: "",
		round: 0,
		turn: null,
		active: !1,
		combatants: []
	}),
	revision: Jv().int().nonnegative().default(0),
	undo: iy(vb).default([]),
	legacy: Qv().default(!1)
});
// src/core/snapshot-hash.ts
function Cb(e) {
	return h({ d: e });
}
// src/core/files/asset-ref.ts
var wb = "trpg-asset/", Tb = /^trpg-asset\/([0-9a-f]{64})\.[a-z0-9]+$/, Eb = /^data:(image\/[a-z0-9.+-]+);base64,/i, Db = {
	"image/webp": "webp",
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/gif": "gif",
	"image/avif": "avif",
	"image/bmp": "bmp",
	"image/svg+xml": "svg",
	"video/webm": "webm",
	"video/mp4": "mp4",
	"application/x-qgis-project": "qgs",
	"application/x-qgis-project-zip": "qgz"
};
function Ob(e) {
	if (!e.includes("trpg-asset") && !e.includes("trpg:file/")) return [];
	let t = [];
	for (let n of e.matchAll(/(?:trpg-asset(?:\/|%2F)|trpg:file\/)([0-9a-f]{64})\.[a-z0-9]+/gi)) t.push(n[1].toLowerCase());
	return t;
}
function kb(e) {
	return typeof e == "string" ? Tb.exec(e)?.[1] ?? null : null;
}
var Ab = "#pack:", jb = (e, t) => `${e}${Ab}${t}`;
function Mb(e) {
	if (typeof e != "string") return null;
	let t = e.indexOf(Ab);
	return t > 0 && Tb.test(e.slice(0, t)) ? {
		asset: e.slice(0, t),
		path: e.slice(t + 6)
	} : null;
}
var Nb = (e) => typeof e == "string" && e.length > 32 && e.startsWith("data:image/");
function Pb(e, t) {
	let n = Eb.exec(e);
	if (!n) return null;
	let r = n[1].toLowerCase();
	if (!Db[r]) return null;
	let i;
	try {
		let t = atob(e.slice(n[0].length));
		i = new Uint8Array(t.length);
		for (let e = 0; e < t.length; e++) i[e] = t.charCodeAt(e);
	} catch {
		return null;
	}
	return Fb(i, r, t);
}
function Fb(e, t, n) {
	let r = t.toLowerCase(), i = Db[r];
	if (!i) return null;
	let a = _(g(e));
	return {
		path: `${wb}${a}.${i}`,
		record: {
			hash: a,
			bytes: e,
			mime: r,
			size: e.length,
			createdAt: n
		}
	};
}
function Ib(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e) => {
		let i = n.get(e);
		if (i === void 0) {
			let a = Pb(e, t);
			i = a?.path ?? null, a && r.set(a.record.hash, a.record), n.set(e, i);
		}
		return i ?? e;
	}, a = (e) => {
		if (Nb(e)) return i(e);
		if (Array.isArray(e)) {
			let t = null;
			for (let n = 0; n < e.length; n++) {
				let r = a(e[n]);
				r !== e[n] && (t ??= e.slice(), t[n] = r);
			}
			return t ?? e;
		}
		if (e && typeof e == "object") {
			let t = null;
			for (let [n, r] of Object.entries(e)) {
				let i = a(r);
				i !== r && (t ??= { ...e }, t[n] = i);
			}
			return t ?? e;
		}
		return e;
	}, o = a(e);
	return {
		value: o,
		changed: o !== e,
		records: [...r.values()]
	};
}
// src/core/map/sources/records.ts
var Lb = "$deleted", Rb = (e, t) => JSON.stringify([e, t]);
function zb(e) {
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
var Bb = sy({
	hash: B().min(1),
	name: B(),
	path: B().min(1),
	size: Jv(),
	mime: B(),
	asset: B()
}), Vb = dy("kind", [
	sy({ kind: yy("asset") }),
	sy({
		kind: yy("url"),
		url: B().min(1),
		auth: sy({ ref: B().min(1) }).optional()
	}),
	sy({
		kind: yy("service"),
		protocol: B().min(1),
		url: B().min(1),
		auth: sy({ ref: B().min(1) }).optional(),
		options: hy(B(), ey()).optional()
	}),
	sy({
		kind: yy("library"),
		pack: B().min(1),
		ref: B().min(1)
	})
]), Hb = sy({
	id: B().min(1),
	location: Vb.optional(),
	reader: B().min(1),
	entry: B().min(1),
	deps: iy(B()),
	open: hy(B(), ey()),
	uses: iy(sy({
		as: _y([
			"base",
			"data",
			"notes",
			"table"
		]),
		scene: B().optional(),
		level: B().optional(),
		view: hy(B(), sy({})).optional()
	})),
	view: hy(B(), sy({})),
	name: B(),
	batch: B().min(1),
	files: iy(Bb),
	parent: B().optional(),
	edits: hy(B(), sy({})).optional(),
	lost: hy(B(), sy({ name: B() })).optional()
}), Ub = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Wb(e) {
	let t = Ub(e) && Array.isArray(e.sources) ? e.sources : [], n = [], r = [];
	return t.forEach((e, t) => {
		let i = Hb.safeParse(e);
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
function Gb(e, t) {
	let n = e.filter((e) => e.batch === t), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let t of e.files) r.has(t.path) || r.set(t.path, t);
	return {
		files: [...r.values()],
		sources: n
	};
}
function Kb(e, t, n, r = {}) {
	let i = /* @__PURE__ */ new Set([e.entry, ...e.deps]), a = t.filter((e) => i.has(e.path));
	if (a.length !== i.size) throw Error(`「${e.entry}」用到的原件不全`);
	let o = e.entry.split("/"), c = s(e.reader).nameFrom === "folder" && o.length > 1 ? o[o.length - 2] : o.pop();
	return {
		...e,
		name: r.name ?? c ?? e.entry,
		batch: n,
		files: a,
		...r.parent ? { parent: r.parent } : {}
	};
}
var qb = (e, t, n, r) => e.filter((e) => e.uses.some((e) => e.scene === t && (!e.level || e.level === n) && (!r || e.as === r))), Jb = "table::", Yb = (e) => e.as === "table" ? Jb : `${e.as}:${e.scene ?? ""}:${e.level ?? ""}`, Xb = (e, t) => e.uses.find((e) => Yb(e) === t);
function Zb(e, t) {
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
function Qb(e, t, n) {
	let r = n ? Xb(e, n)?.view?.[t] : void 0, { refs: i, ...a } = e.view[t] ?? {};
	return {
		...a,
		...r ?? {}
	};
}
var $b = (e) => Ub(e) && Array.isArray(e.sources) ? e.sources : [], ex = (e, t) => ({
	...Ub(e) ? e : {},
	sources: t
}), tx = (e) => Ub(e) && typeof e.id == "string" ? e.id : null;
function nx(e, t) {
	let n = t.filter((e) => !e.uses.length);
	if (n.length) throw Error(`来源没挂到任何地图上、也没进笔记库，不能存：${n.map((e) => e.name).join("、")}`);
	let r = [...$b(e)];
	for (let e of t) {
		let t = r.findIndex((t) => tx(t) === e.id);
		t >= 0 ? r[t] = e : r.push(e);
	}
	return ex(e, r);
}
function rx(e, t, n) {
	let r = !1, i = $b(e).map((e) => tx(e) === t ? (r = !0, n(e)) : e);
	if (!r) throw Error(`找不到来源：${t}`);
	return ex(e, i);
}
function ix(e, t) {
	let n = [], r = (e) => Ub(e) && Array.isArray(e.uses) ? e.uses : [], i = (e) => e.some((e) => e.scene === t) ? e.find((e) => e.as !== "table" && e.scene && e.scene !== t)?.scene : void 0, a = /* @__PURE__ */ new Map();
	for (let t of $b(e)) {
		let e = i(r(t));
		e && Ub(t) && !a.has(t.batch) && a.set(t.batch, e);
	}
	for (let o of $b(e)) {
		if (!Ub(o) || !Array.isArray(o.uses)) {
			n.push(o);
			continue;
		}
		let e = i(r(o)) ?? a.get(o.batch), s = r(o).flatMap((n) => n.scene === t ? n.as === "table" && e ? [{
			...n,
			scene: e
		}] : [] : [n]);
		o.uses.some((e) => e.scene === t) ? s.length && n.push({
			...o,
			uses: s
		}) : n.push(o);
	}
	return ex(e, n);
}
function ax(e, t, n, r) {
	let i = [];
	for (let a of $b(e)) {
		if (!Ub(a) || !Array.isArray(a.uses) || r.has(tx(a) ?? "")) {
			i.push(a);
			continue;
		}
		let e = a.uses.filter((e) => e.as !== "base" || e.scene !== t || e.level !== n);
		e.length === a.uses.length ? i.push(a) : e.length && i.push({
			...a,
			uses: e
		});
	}
	return ex(e, i);
}
function ox(e, t, n) {
	let r = Ub(e) ? e : {}, i = (e, t) => {
		let r = { ...e[t] ?? {} };
		for (let [e, t] of Object.entries(n)) t === void 0 ? delete r[e] : r[e] = t;
		Object.keys(r).length ? e[t] = r : delete e[t];
	}, a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(e.source, [...a.get(e.source) ?? [], e]);
	for (let [e, t] of a) r = rx(r, e, (e) => {
		let n = { ...e.view }, r = e.uses.map((e) => ({
			...e,
			view: { ...e.view ?? {} }
		}));
		for (let a of t) {
			if (!a.use) {
				i(n, a.item);
				continue;
			}
			let t = r.find((e) => Yb(e) === a.use);
			if (!t) throw Error(`来源「${e.name}」没有挂在这张图上`);
			if (n[a.item]) {
				let { refs: e, ...t } = n[a.item];
				if (Object.keys(t).length) for (let e of r) e.view[a.item] = {
					...t,
					...e.view[a.item]
				};
				e ? n[a.item] = { refs: e } : delete n[a.item];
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
var sx = [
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
], cx = /\{(-?[a-z]+)\}/gi, lx = (e) => new URL(e.replace(cx, (e, t) => `tpl${t.replace("-", "neg")}tpl`)), ux = (e) => e.replace(/tpl(neg)?([a-z]+)tpl/gi, (e, t, n) => `{${t ? "-" : ""}${n}}`);
function dx(e) {
	let t;
	try {
		t = lx(e);
	} catch {
		return [];
	}
	let n = [];
	for (let e of new Set(t.searchParams.keys())) {
		let t = sx.find((t) => t.test.test(e));
		t && n.push({
			param: e,
			by: t.by
		});
	}
	let r = new URLSearchParams(t.hash.replace(/^#/, ""));
	for (let e of new Set(r.keys())) {
		let t = sx.find((t) => t.test.test(e));
		t && !n.some((t) => t.param === e) && n.push({
			param: e,
			by: t.by
		});
	}
	return n;
}
function fx(e) {
	try {
		let t = lx(e);
		return ux(`${t.protocol}//${t.host}${decodeURI(t.pathname)}`) + (t.search || t.hash ? "?…" : "");
	} catch {
		return "（不合法的地址）";
	}
}
function px(e) {
	return e.kind === "asset" ? "本机资产库" : e.kind === "library" ? `资料库「${e.pack}」的「${e.ref}」` : `${e.kind === "service" ? `在线服务（${e.protocol}）` : "在线文件"}「${fx(e.url)}」`;
}
function mx(e) {
	if (e.kind !== "url" && e.kind !== "service") return;
	hx(e.url);
	let t = dx(e.url);
	if (t.length) throw Error(`地址「${fx(e.url)}」里带了临时授权或密钥（${t.map((e) => `${e.param}：${e.by}`).join("；")}），不能写进存档、书架或地图包；请改用本机凭据`);
}
function hx(e) {
	let t;
	try {
		t = lx(e);
	} catch {
		throw Error("地址不是合法网址");
	}
	if (t.protocol !== "https:" && t.protocol !== "http:") throw Error(`地址「${fx(e)}」不是 http / https`);
	if (t.username || t.password) throw Error(`地址「${fx(e)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`);
}
var gx = /https?:\/\/[^\s"'<>()\\]+/gi;
function _x(e) {
	if (!/https?:/i.test(e)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.matchAll(gx)) dx(n[0].replace(/&amp;/g, "&")).length && t.add(n[0]);
	return [...t];
}
function vx(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		if (typeof e == "string") for (let n of _x(e)) t.add(n);
		else if (Array.isArray(e)) for (let t of e) n(t);
		else if (e && typeof e == "object") for (let t of Object.values(e)) n(t);
	};
	return n(e), [...t];
}
function yx(e, t) {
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
function bx(e) {
	let t = 0;
	for (; t < e.length && t < 64 && (e[t] === 32 || e[t] === 10 || e[t] === 13 || e[t] === 9 || e[t] === 239 || e[t] === 187 || e[t] === 191);) t++;
	let n = e[t];
	return n !== 123 && n !== 91 && n !== 60 && !(e.length && e.subarray(0, 512).every((e) => e === 9 || e === 10 || e === 13 || e >= 32 && e !== 127)) ? [] : _x(new TextDecoder("utf-8", { fatal: !1 }).decode(e));
}
var xx = (e, t) => {
	let n = e.view[t]?.refs;
	return Array.isArray(n) ? n.filter((e) => Ub(e) && typeof e.col == "string" && Ub(e.to) && typeof e.to.source == "string" && typeof e.to.item == "string") : [];
};
function Sx(e, t, n, r) {
	return rx(e, t, (e) => {
		let { name: t, ...i } = e.view[n] ?? {}, { [n]: a, ...o } = e.view, s = {
			...i,
			...r === null ? {} : { name: r }
		};
		return {
			...e,
			view: Object.keys(s).length ? {
				...o,
				[n]: s
			} : o
		};
	});
}
function Cx(e, t, n, r, i) {
	return rx(e, t, (e) => {
		let t = [...xx(e, n).filter((e) => e.col !== r), ...i ? [{
			col: r,
			to: i
		}] : []], { refs: a, ...o } = e.view[n] ?? {}, { [n]: s, ...c } = e.view, l = {
			...o,
			...t.length ? { refs: t } : {}
		};
		return {
			...e,
			view: Object.keys(l).length ? {
				...c,
				[n]: l
			} : c
		};
	});
}
// src/core/map/data.ts
var wx = "trpg-assistant", Tx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Ex = sy({
	_id: B().min(1),
	name: B(),
	sort: Jv().optional(),
	background: sy({ src: B().nullable().optional() }).optional(),
	flags: hy(B(), ey()).optional()
}), Dx = sy({
	_id: B().min(1),
	name: B(),
	width: Jv().optional(),
	height: Jv().optional(),
	levels: iy(ey()).optional(),
	initialLevel: B().nullable().optional(),
	folder: B().nullable().optional(),
	sort: Jv().optional(),
	flags: hy(B(), ey()).optional()
}), Ox = sy({
	_id: B().min(1),
	name: B(),
	type: B(),
	folder: B().nullable().optional(),
	description: B().nullable().optional(),
	sorting: B().optional(),
	sort: Jv().optional()
}), kx = sy({
	id: B().min(1),
	name: B().min(1),
	members: iy(B().min(1)).min(1)
}), Ax = sy({
	who: B().min(1),
	at: B().optional(),
	radius: Jv().min(.001).max(.8).optional(),
	scene: B().min(1),
	level: B().optional(),
	point: oy({
		x: Jv(),
		y: Jv()
	}).optional()
}), jx = [
	"scenes",
	"layers",
	"journal",
	"folders",
	"positions",
	"groups"
];
function Mx() {
	return {
		scenes: [],
		layers: [],
		journal: [],
		folders: [],
		positions: [],
		groups: []
	};
}
function Nx(e) {
	let t = [];
	if (e == null) return {
		block: Mx(),
		problems: t
	};
	if (!Tx(e)) return {
		block: Mx(),
		problems: ["map"]
	};
	let n = {
		...e,
		...Mx()
	};
	for (let r of jx) {
		let i = e[r];
		i !== void 0 && (Array.isArray(i) ? n[r] = i : t.push(`map.${r}`));
	}
	return {
		block: n,
		problems: t
	};
}
function Px(e) {
	let { block: t, problems: n } = Nx(e), r = [];
	t.scenes.forEach((e, t) => {
		let i = Dx.safeParse(e);
		i.success ? r.push(i.data) : n.push(`map.scenes.${t}`);
	});
	let i = [];
	t.positions.forEach((e, t) => {
		let r = Ax.safeParse(e);
		r.success ? i.push(r.data) : n.push(`map.positions.${t}`);
	});
	let a = [];
	return t.folders.forEach((e, t) => {
		let r = Ox.safeParse(e);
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
function Fx(e) {
	let t = e?.flags?.[wx];
	return Tx(t) ? t : {};
}
var Ix = (e) => {
	let t = Fx(e).parent;
	return typeof t == "string" && t ? t : null;
};
function Lx(e) {
	let t = [];
	for (let n of e.levels ?? []) {
		let e = Ex.safeParse(n);
		e.success && t.push(e.data);
	}
	return t.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, t) => (e.l.sort ?? 0) - (t.l.sort ?? 0) || e.i - t.i).map((e) => e.l);
}
var Rx = (e) => typeof e.background?.src == "string" && e.background.src ? e.background.src : null, zx = (e) => {
	let t = Fx(e).playerImage;
	return typeof t == "string" && t ? t : null;
}, Bx = (e) => !!Rx(e) || Tx(Fx(e).tiles), Vx = (e) => !Lx(e).some(Bx);
function Hx(e) {
	let t = Lx(e);
	return t.find((t) => t._id === e.initialLevel) ?? t[0] ?? null;
}
var Ux = "party", Wx = "trpgDefaultAtlas", Gx = "默认地图集";
function Kx(e, t, n = 0) {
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
// src/core/map/ref-images.ts
var qx = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Jx(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) qx(n) && typeof n.src == "string" && n.src && t.push({
		src: n.src,
		...typeof n.title == "string" && n.title ? { title: n.title } : {}
	});
	return t;
}
function Yx(e) {
	return {
		type: "image",
		href: {
			type: "external",
			url: e.src
		},
		...e.title ? { title: e.title } : {}
	};
}
function Xx(e) {
	if (!qx(e) || e.type !== "image" || !qx(e.href)) return null;
	let t = typeof e.href.url == "string" ? e.href.url : typeof e.href.path == "string" ? e.href.path : "";
	return t ? {
		src: t,
		...typeof e.title == "string" && e.title ? { title: e.title } : {}
	} : null;
}
// src/core/map/note-tags.ts
var Zx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Qx = encodeURIComponent, $x = (e) => e.replace(/\|/g, "｜").replace(/\{/g, "｛").replace(/\}/g, "｝"), eS = (e, t) => e === t || e === $x(t) || e === t.replace(/\|/g, "｜").replace(/\{/g, "（").replace(/\}/g, "）");
function tS(e) {
	switch (e.kind) {
		case "note": return `trpg:note/${Qx(e.note)}${e.page ? `/${Qx(e.page)}` : ""}`;
		case "item": return `trpg:item/${Qx(e.actor)}${e.item ? `/${Qx(e.item)}` : ""}`;
		case "person": return `trpg:person/${Qx(e.person)}`;
		case "file": return `trpg:file/${e.file}`;
		case "entry": return `trpg:entry/${Qx(e.set)}/${Qx(e.prop)}/${Qx(e.hash)}`;
		case "embedded": return `trpg:embedded/${Qx(e.scene)}/${Qx(e.field)}/${Qx(e.id)}`;
		case "heading": return `trpg:heading/${Qx(e.note)}/${Qx(e.page)}/${Qx(e.heading)}`;
		case "feature": return `trpg:feature/${Qx(e.layer)}${e.feature ? `/${Qx(e.feature)}` : ""}`;
		case "scene": return `trpg:scene/${Qx(e.scene)}`;
	}
}
var nS = (e, t) => `{@link ${$x(e)}|${tS(t)}}`;
function rS(e) {
	let t = /^trpg:file\/([0-9a-f]{64}\.[a-z0-9]+)$/i.exec(e);
	if (t) return {
		kind: "file",
		file: t[1].toLowerCase()
	};
	let n = /^trpg:(note|item|person|entry|embedded|heading|feature|scene)\/(.+)$/.exec(e);
	if (!n) return null;
	let r;
	try {
		r = n[2].split("/").map(decodeURIComponent);
	} catch {
		return null;
	}
	return r.some((e) => !e) ? null : n[1] === "note" && (r.length === 1 || r.length === 2) ? {
		kind: "note",
		note: r[0],
		...r[1] ? { page: r[1] } : {}
	} : n[1] === "item" && r.length === 2 ? {
		kind: "item",
		actor: r[0],
		item: r[1]
	} : n[1] === "item" && r.length === 1 && r[0].startsWith("ext:") ? {
		kind: "item",
		actor: r[0],
		item: ""
	} : n[1] === "person" && r.length === 1 ? {
		kind: "person",
		person: r[0]
	} : n[1] === "entry" && r.length === 3 ? {
		kind: "entry",
		set: r[0],
		prop: r[1],
		hash: r[2]
	} : n[1] === "embedded" && r.length === 3 ? {
		kind: "embedded",
		scene: r[0],
		field: r[1],
		id: r[2]
	} : n[1] === "heading" && r.length === 3 ? {
		kind: "heading",
		note: r[0],
		page: r[1],
		heading: r[2]
	} : n[1] === "feature" && r.length <= 2 ? {
		kind: "feature",
		layer: r[0],
		feature: r[1] ?? ""
	} : n[1] === "scene" && r.length === 1 ? {
		kind: "scene",
		scene: r[0]
	} : null;
}
var iS = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? e.feature ? `${e.layer}/${e.feature}` : e.layer : null;
function aS(e) {
	if (e.startsWith("scene:")) return {
		kind: "scene",
		scene: e.slice(6)
	};
	let t = e.startsWith("ext:") ? -1 : e.indexOf("/");
	return t > 0 ? {
		kind: "feature",
		layer: e.slice(0, t),
		feature: e.slice(t + 1)
	} : {
		kind: "feature",
		layer: e,
		feature: ""
	};
}
var oS = "fvtt:", sS = (e) => oS + Qx(e);
function cS(e) {
	if (!e.startsWith("fvtt:")) return null;
	try {
		return decodeURIComponent(e.slice(5));
	} catch {
		return null;
	}
}
var lS = (e) => e.type === "trpgCard" && typeof e.ref == "string" ? "ref" : typeof e.t == "string" && typeof e.to == "string" ? "to" : null, uS = /\{@link ([^|}]*)\|(trpg:[^}|]*)\}/g;
function dS(e) {
	let t = [];
	for (let n of e.matchAll(uS)) {
		let e = rS(n[2]);
		e && t.push({
			text: n[1],
			target: e
		});
	}
	return t;
}
function fS(e, t = []) {
	if (typeof e == "string") t.push(...dS(e));
	else if (Array.isArray(e)) for (let n of e) fS(n, t);
	else if (Zx(e)) {
		let n = lS(e), r = n ? rS(String(e[n])) : null;
		r && t.push({
			text: String((n === "ref" ? e.name : e.t) ?? ""),
			target: r
		});
		for (let n of Object.values(e)) fS(n, t);
	}
	return t;
}
function pS(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(uS, (e, n, r) => {
		let i = rS(r), a = i ? t(i) : void 0;
		return a ? `{@link ${n}|${tS(a)}}` : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (Zx(e)) {
			let n = null, i = lS(e), a = i ? rS(String(e[i])) : null, o = a ? t(a) : void 0;
			i && o && (n = {
				...e,
				[i]: tS(o)
			});
			for (let [t, i] of Object.entries(e)) {
				let a = r(i);
				a !== i && ((n ??= { ...e })[t] = a);
			}
			return n ?? e;
		}
		return e;
	};
	return r(e);
}
var mS = /\{@(link|area) ([^|}]*)\|([^}]*)\}/g, hS = (e, t) => `{@${e} |${t}}`;
function gS(e, t = []) {
	if (typeof e == "string") {
		if (e.includes("{@")) for (let n of e.matchAll(mS)) t.push(hS(n[1], n[3]));
	} else if (Array.isArray(e)) for (let n of e) gS(n, t);
	else if (Zx(e)) {
		let n = lS(e);
		n && t.push(hS("link", String(e[n])));
		for (let n of Object.values(e)) gS(n, t);
	}
	return t;
}
function _S(e, t) {
	let n = (e) => {
		if (typeof e == "string") return e.includes("{@") ? e.replace(mS, (e, n, r, i) => {
			let a = t(hS(n, i), r);
			return a === void 0 ? e : `{@${n} ${$x(a)}|${i}}`;
		}) : e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((r, i) => {
				let a = n(r);
				a !== r && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (!Zx(e)) return e;
		let r = null, i = lS(e), a = i === "ref" ? "name" : "t", o = i ? t(hS("link", String(e[i])), String(e[a] ?? "")) : void 0;
		o !== void 0 && (r = {
			...e,
			[a]: o
		});
		for (let [t, o] of Object.entries(e)) {
			if (i && t === a) continue;
			let s = n(o);
			s !== o && ((r ??= { ...e })[t] = s);
		}
		return r ?? e;
	};
	return n(e);
}
function vS(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(uS, (e, n, r) => {
		let i = rS(r);
		return i && t(i) ? "" : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let n = e.filter((e) => {
				let n = Zx(e) ? lS(e) : null, r = n ? rS(String(e[n])) : null;
				return !(r && t(r));
			}), i = n.length === e.length ? null : n;
			return n.forEach((e, t) => {
				let a = r(e);
				a !== e && ((i ??= [...n])[t] = a);
			}), i ?? e;
		}
		if (Zx(e)) {
			let t = null;
			for (let [n, i] of Object.entries(e)) {
				let a = r(i);
				a !== i && ((t ??= { ...e })[n] = a);
			}
			return t ?? e;
		}
		return e;
	};
	return r(e);
}
// src/core/map/html-doc.ts
var yS = /* @__PURE__ */ new Set([
	"area",
	"base",
	"br",
	"col",
	"embed",
	"hr",
	"img",
	"input",
	"link",
	"meta",
	"source",
	"track",
	"wbr"
]), bS = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/y;
function xS(e) {
	let t = [], n = 0, r = "", i = (e) => {
		e.kind === "text" && !e.html.trim() ? r += e.html : (r &&= (e.html = r + e.html, ""), t.push(e));
	};
	for (; n < e.length;) {
		if (e[n] !== "<") {
			let t = e.indexOf("<", n), r = t < 0 ? e.length : t;
			i({
				html: e.slice(n, r),
				kind: "text"
			}), n = r;
			continue;
		}
		if (e.startsWith("<!--", n)) {
			let t = e.indexOf("-->", n + 4), r = t < 0 ? e.length : t + 3;
			i({
				html: e.slice(n, r),
				kind: "raw"
			}), n = r;
			continue;
		}
		bS.lastIndex = n;
		let t = bS.exec(e);
		if (!t) {
			i({
				html: e.slice(n, n + 1),
				kind: "text"
			}), n++;
			continue;
		}
		let [r, a, o, s] = t, c = o.toLowerCase();
		if (a) {
			i({
				html: r,
				kind: "raw"
			}), n += r.length;
			continue;
		}
		if (yS.has(c) || s.trim().endsWith("/")) {
			i({
				html: r,
				kind: "el",
				name: c,
				attrs: s,
				inner: ""
			}), n += r.length;
			continue;
		}
		let l = 1, u = -1, d = -1, f = n + r.length, p = RegExp(`<(/?)${c}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^>"'])*)>`, "gi");
		p.lastIndex = f;
		for (let t = p.exec(e); t; t = p.exec(e)) if (t[1] ? l-- : t[2].trim().endsWith("/") || l++, l === 0) {
			d = t.index, u = t.index + t[0].length;
			break;
		}
		if (u < 0) {
			i({
				html: e.slice(n),
				kind: "raw"
			});
			break;
		}
		i({
			html: e.slice(n, u),
			kind: "el",
			name: c,
			attrs: s,
			inner: e.slice(f, d)
		}), n = u;
	}
	return r && t.length && (t[t.length - 1].html += r), t;
}
// src/library/inline-text.ts
function SS(e) {
	let t = [], n = "", r = () => {
		n &&= (t.push({
			kind: "text",
			text: n
		}), "");
	}, i = 0;
	for (; i < e.length;) {
		if (e[i] === "{" && e[i + 1] === "@") {
			let n = 0, a = i;
			for (; a < e.length; a++) if (e[a] === "{") n++;
			else if (e[a] === "}" && --n === 0) break;
			if (a < e.length) {
				let n = e.slice(i + 2, a), o = n.search(/\s/);
				r(), t.push({
					kind: "tag",
					tag: o < 0 ? n : n.slice(0, o),
					content: o < 0 ? "" : n.slice(o + 1)
				}), i = a + 1;
				continue;
			}
		}
		n += e[i++];
	}
	return r(), t;
}
var CS = /* @__PURE__ */ new Set([
	"filter",
	"book",
	"adventure"
]), wS = { quickref: 4 };
function TS(e, t = "") {
	let n = e.split("|"), r = wS[t];
	return r === void 0 ? ((n.length >= 3 && !CS.has(t) ? n[n.length - 1] : "") || n[0]).trim() : (n[r]?.trim() || n[0]).trim();
}
var ES = {
	b: "strong",
	bold: "strong",
	i: "em",
	italic: "em",
	u: "u",
	underline: "u",
	s: "s",
	strike: "s",
	sup: "sup",
	sub: "sub",
	note: "em"
}, DS = (e) => !!e && typeof e == "object" && !Array.isArray(e), OS = (e) => Array.isArray(e) ? e.filter(DS) : [];
function kS(e) {
	if (!DS(e) || e.type !== "trpgTable" || typeof e.source != "string" || !e.source || typeof e.item != "string" || !e.item) return null;
	let t = Array.isArray(e.cols) ? e.cols.filter((e) => typeof e == "string") : [], n = (e) => typeof e == "string", r = OS(e.filter).flatMap((e) => n(e.has) || n(e.is) ? [{
		...n(e.col) ? { col: e.col } : {},
		...n(e.has) ? { has: e.has } : {},
		...n(e.is) ? { is: e.is } : {}
	}] : []), i = OS(e.sort).flatMap((e) => n(e.col) ? [{
		col: e.col,
		...e.desc === !0 ? { desc: !0 } : {}
	}] : []);
	return {
		type: "trpgTable",
		source: e.source,
		item: e.item,
		...t.length ? { cols: t } : {},
		...r.length ? { filter: r } : {},
		...i.length ? { sort: i } : {}
	};
}
function AS(e, t = []) {
	if (Array.isArray(e)) for (let n of e) AS(n, t);
	else if (DS(e)) {
		let n = kS(e);
		if (n) t.push(n);
		else for (let n of Object.values(e)) n && typeof n == "object" && AS(n, t);
	}
	return t;
}
var jS = (e) => DS(e.flags) && DS(e.flags["trpg-assistant"]) ? e.flags[wx].entries : void 0;
function MS(e, t) {
	return OS(e).flatMap((e) => OS(e.pages).flatMap((n) => AS(jS(n)).some((e) => e.source === t) ? [{
		note: String(e._id ?? ""),
		name: String(e.name ?? ""),
		page: String(n._id ?? "")
	}] : []));
}
function NS(e, t) {
	if (Array.isArray(e)) {
		let n = null;
		return e.forEach((r, i) => {
			let a = NS(r, t);
			a !== r && ((n ??= [...e])[i] = a);
		}), n ?? e;
	}
	if (!DS(e)) return e;
	if (e.type === "trpgTable" && typeof e.source == "string") {
		let n = t(e.source);
		return n && n !== e.source ? {
			...e,
			source: n
		} : e;
	}
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = NS(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function PS(e, t) {
	if (Array.isArray(e)) {
		let n = e.filter((e) => !(DS(e) && e.type === "trpgTable" && t.has(String(e.source)))).map((e) => PS(e, t));
		return n.length === e.length && n.every((t, n) => t === e[n]) ? e : n;
	}
	if (!DS(e)) return e;
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = PS(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function FS(e, t) {
	let n = null;
	for (let [r, i] of Object.entries(e.view ?? {})) Array.isArray(i.refs) && i.refs.some((e) => t(e.to?.source)) && ((n ??= { ...e.view })[r] = {
		...i,
		refs: i.refs.map((e) => t(e.to.source) ? {
			...e,
			to: {
				...e.to,
				source: t(e.to.source)
			}
		} : e)
	});
	return n ? {
		...e,
		view: n
	} : e;
}
function IS(e, t, n) {
	let r = new Map(e.map((e) => [e.id, e])), i = new Set(t.map((e) => e.id)), a = [], o = (e) => {
		let t = r.get(e);
		t && !i.has(e) && t.uses?.some((e) => e.as === "table") && (i.add(e), a.push(t), s(t));
	}, s = (e) => {
		for (let t of Object.keys(e.view ?? {})) for (let n of xx(e, t)) o(n.to.source);
	};
	t.forEach(s);
	for (let e of AS(n.map((e) => OS(e.pages).map(jS)))) o(e.source);
	return a;
}
// src/core/map/note-doc.ts
var LS = (e) => !!e && typeof e == "object" && !Array.isArray(e), RS = (e, t) => Object.keys(e).every((e) => t.includes(e)), zS = (e, t) => {
	let n = Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e)));
	return Object.keys(n).length ? n : null;
}, BS = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], VS = {
	secret: "trpgSecret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, HS = {
	trpgSecret: "secret",
	b: "bold",
	bold: "bold",
	i: "italic",
	italic: "italic",
	u: "underline",
	underline: "underline",
	s: "strike",
	strike: "strike"
}, US = {
	secret: "secret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, WS = Object.fromEntries(Object.entries(US).map(([e, t]) => [t, e])), GS = "trpgChecklist", KS = "list-decimal", qS = (e) => {
	let t = BS.filter((t) => e.includes(t));
	return t.length ? t.map((e) => ({ type: e })) : void 0;
}, JS = (e) => BS.filter((t) => e.marks?.some((e) => e.type === t)), YS = (e, t) => {
	let n = qS(t);
	return n ? {
		...e,
		marks: n
	} : e;
}, XS = (e, t) => e.split("\n").flatMap((e, n) => [...n ? [YS({ type: "hardBreak" }, t)] : [], ...e ? [YS({
	type: "text",
	text: e
}, t)] : []]), ZS = /^\{@dc [^{}]*\}$/, QS = /^\{@(?:skill|actSave) [^{}]*\}$/, $S = (e, t) => JS(e).join() === JS(t).join();
function eC(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1), r = t.at(-2);
		n.type === "pill" && QS.test(String(n.attrs?.raw)) && e?.type === "text" && e.text === " " && r?.type === "pill" && ZS.test(String(r.attrs?.raw)) && $S(r, n) && $S(e, n) ? t.splice(-2, 2, {
			...r,
			attrs: {
				...r.attrs,
				raw: `${String(r.attrs.raw)} ${String(n.attrs.raw)}`
			}
		}) : t.push(n);
	}
	return t;
}
function tC(e, t) {
	return SS(e).flatMap((e) => {
		if (e.kind === "text") return XS(e.text, t);
		let n = HS[e.tag];
		if (n && e.content) return tC(e.content, t.includes(n) ? t : [...t, n]);
		if (e.tag === "trpgHidden") {
			let [t, n] = e.content.split("|");
			return [{
				type: "hiddenText",
				attrs: {
					n: Number(t) || 0,
					len: Number(n) || 0
				}
			}];
		}
		return [YS({
			type: "pill",
			attrs: {
				raw: `{@${e.tag}${e.content ? ` ${e.content}` : ""}}`,
				text: null
			}
		}, t)];
	});
}
var nC = (e) => eC(tC(e, []));
function rC(e) {
	let t = "", n = [];
	for (let r of e) {
		let e = JS(r), i = 0;
		for (; i < n.length && n[i] === e[i];) i++;
		for (; n.length > i;) n.pop(), t += "}";
		for (let r of e.slice(i)) n.push(r), t += `{@${VS[r]} `;
		t += r.type === "text" ? r.text ?? "" : r.type === "hardBreak" ? "\n" : r.type === "hiddenText" ? `{@trpgHidden ${Number(r.attrs?.n)}|${Number(r.attrs?.len)}}` : String(r.attrs?.raw ?? "");
	}
	return t + "}".repeat(n.length);
}
function iC(e) {
	let t = [];
	for (let n of eC((e ?? []).filter((e) => e.type !== "text" || e.text))) {
		let e = JS(n).join("+");
		if (n.type === "text" || n.type === "hardBreak") {
			let r = n.type === "text" ? n.text : "\n", i = t.at(-1);
			i?.[0] === "t" && i[1] === e ? i[2] = `${String(i[2])}${r}` : t.push([
				"t",
				e,
				r
			]);
		} else t.push(n.type === "hiddenText" ? ["h", n.attrs?.n] : [
			"p",
			e,
			n.attrs?.raw,
			n.attrs?.text ?? null
		]);
	}
	return t;
}
var aC = (e, t) => JSON.stringify(iC(e)) === JSON.stringify(iC(t));
function oC(e) {
	let t = e ?? [];
	if (t.some((e) => e.type === "pill" && e.attrs?.text)) return null;
	let n = rC(t);
	return aC(nC(n), t) ? n : null;
}
function sC(e) {
	let t = /^\{@link [^|]*\|([^|}]*)\}$/.exec(e);
	if (t) return t[1];
	let n = /^\{@area [^|]*\|([^|}]*)\}$/.exec(e)?.[1];
	return n ? tS(aS(n)) : null;
}
function cC(e, t) {
	let n = rS(t), r = n && iS(n), i = $x(e);
	return {
		type: "pill",
		attrs: {
			raw: r ? `{@area ${i}|${r}}` : `{@link ${i}|${t}}`,
			text: i === e ? null : e
		}
	};
}
var lC = (e, t) => t.reduceRight((e, t) => `{@${VS[t]} ${e}}`, e);
function uC(e) {
	let t = [];
	for (let n of eC(e)) {
		let e = JS(n).map((e) => US[e]), r = e.length ? { m: e } : {};
		if (n.type === "text" || n.type === "hardBreak") {
			let i = n.type === "text" ? n.text ?? "" : "\n", a = t.at(-1);
			a && typeof a.t == "string" && a.to === void 0 && JSON.stringify(a.m ?? []) === JSON.stringify(e) ? a.t += i : t.push({
				t: i,
				...r
			});
			continue;
		}
		let i = n.type === "pill" && typeof n.attrs?.text == "string" ? n.attrs.text : null, a = i === null ? null : sC(String(n.attrs?.raw));
		t.push(a === null ? { raw: lC(n.type === "pill" ? String(n.attrs?.raw) : rC([n]), n.type === "pill" ? JS(n) : []) } : {
			t: i,
			...r,
			to: a
		});
	}
	return t;
}
function dC(e) {
	return eC(e.flatMap((e) => {
		if (!LS(e)) return [];
		if (typeof e.raw == "string") return tC(e.raw, []);
		if (typeof e.t != "string") return [];
		let t = (Array.isArray(e.m) ? e.m : []).map((e) => WS[String(e)]).filter((e) => !!e);
		return typeof e.to == "string" ? [YS(cC(e.t, e.to), t)] : XS(e.t, t);
	}));
}
var fC = (e) => LS(e) && e.type === "trpgText" && Array.isArray(e.runs), pC = (e) => oC(e) ?? {
	type: "trpgText",
	runs: uC(e ?? [])
}, mC = (e) => typeof e == "string" || fC(e), hC = (e) => typeof e == "string" ? nC(e) : dC(e.runs), gC = (e, t, n) => ({
	type: e,
	...n ? { attrs: n } : {},
	...t.length ? { content: [...t] } : {}
}), _C = (e) => gC("paragraph", e), vC = () => ({ type: "paragraph" }), yC = (e) => e.style === void 0 || e.style === "" ? "bulletList" : e.style === "list-decimal" ? "orderedList" : e.style === "trpgChecklist" ? "taskList" : null, bC = /* @__PURE__ */ new Set([
	"bulletList",
	"orderedList",
	"taskList"
]);
function xC(e) {
	if (!LS(e) || e.type !== "list" || !Array.isArray(e.items) || !e.items.length || !RS(e, [
		"type",
		"items",
		"style",
		"start"
	])) return null;
	let t = yC(e), n = t === "taskList";
	if (!t || e.start !== void 0 && t !== "orderedList") return null;
	let r = [];
	for (let t of e.items) if (LS(t) && t.type === "list") {
		let e = xC(t);
		if (!e || !r.length) return null;
		r.at(-1).content.push(e);
	} else if (n) {
		if (!LS(t) || t.type !== "item" || !mC(t.entry) || typeof t.checked != "boolean" || !RS(t, [
			"type",
			"entry",
			"checked"
		])) return null;
		r.push({
			type: "taskItem",
			attrs: { checked: t.checked },
			content: [_C(hC(t.entry))]
		});
	} else {
		if (!mC(t)) return null;
		r.push({
			type: "listItem",
			content: [_C(hC(t))]
		});
	}
	return {
		type: t,
		...typeof e.start == "number" ? { attrs: { start: e.start } } : {},
		content: r
	};
}
function SC(e) {
	let t = e.type === "taskList", n = Number(e.attrs?.start ?? 1);
	return {
		type: "list",
		...e.type === "orderedList" ? {
			style: KS,
			...n === 1 ? {} : { start: n }
		} : t ? { style: GS } : {},
		items: (e.content ?? []).flatMap((e) => {
			let [n, ...r] = e.content ?? [], i = pC(n?.content);
			return [t ? {
				type: "item",
				entry: i,
				checked: e.attrs?.checked === !0
			} : i, ...r.map(SC)];
		})
	};
}
var CC = (e) => typeof e == "string" ? nC(e) : LS(e) && e.type === "cell" && fC(e.entry) && RS(e, ["type", "entry"]) ? dC(e.entry.runs) : null;
function wC(e) {
	if (!LS(e) || e.type !== "table" || !Array.isArray(e.rows) || !RS(e, [
		"type",
		"caption",
		"colLabels",
		"colStyles",
		"rows",
		"source",
		"page",
		"id",
		"isStriped"
	]) || e.caption !== void 0 && typeof e.caption != "string" || e.colLabels !== void 0 && !Array.isArray(e.colLabels) || e.colStyles !== void 0 && !Array.isArray(e.colStyles)) return null;
	let t = e.colLabels ?? [], n = e.colStyles ?? [];
	if (!e.rows.every(Array.isArray)) return null;
	let r = e.rows, i = Math.max(t.length, ...r.map((e) => e.length));
	if (!i || !t.length && !r.length) return null;
	let a = !0, o = (e, t) => ({
		type: "tableRow",
		content: Array.from({ length: i }, (r, i) => {
			let o = i < t.length ? CC(t[i]) : [];
			return o || (a = !1), {
				type: e,
				attrs: { colStyle: typeof n[i] == "string" ? n[i] : null },
				content: [_C(o ?? [])]
			};
		})
	}), s = [...t.length ? [o("tableHeader", t)] : [], ...r.map((e) => o("tableCell", e))];
	return a ? {
		type: "table",
		attrs: {
			caption: typeof e.caption == "string" ? e.caption : null,
			meta: zS(e, [
				"type",
				"caption",
				"colLabels",
				"colStyles",
				"rows"
			])
		},
		content: s
	} : null;
}
function TC(e) {
	let t = e.content ?? [], n = !!t[0]?.content?.length && t[0].content.every((e) => e.type === "tableHeader"), r = (e) => {
		let t = pC(e.content?.[0]?.content);
		return typeof t == "string" ? t : {
			type: "cell",
			entry: t
		};
	}, i = t.map((e) => (e.content ?? []).map(r)), a = (t[0]?.content ?? []).map((e) => typeof e.attrs?.colStyle == "string" ? e.attrs.colStyle : "");
	return {
		type: "table",
		...typeof e.attrs?.caption == "string" && e.attrs.caption ? { caption: e.attrs.caption } : {},
		...LS(e.attrs?.meta) ? e.attrs.meta : {},
		...n ? { colLabels: i[0] } : {},
		...a.some(Boolean) ? { colStyles: a } : {},
		rows: n ? i.slice(1) : i
	};
}
var EC = /* @__PURE__ */ new Set(["quote", "insetReadaloud"]), DC = (e) => LS(e) && (e.type === "entries" || e.type === "section") && Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string");
function OC(e) {
	let t = (e) => _C((e ?? []).map((e) => YS(e, [...JS(e), "bold"])));
	return e.flatMap((e) => e.type === "heading" ? [t(e.content)] : e.type === "callout" || e.type === "quote" ? OC(e.content ?? []) : e.type === "card" ? [_C([kC(e)])] : e.type === "secretBlock" ? [{
		...e,
		type: "secretInner",
		content: AC(jC(OC(e.content ?? [])))
	}] : [e]);
}
function kC(e) {
	let t = e.attrs?.data ?? {}, n = String(t.displayName ?? t.name ?? "");
	return typeof t.ref == "string" ? cC(n, t.ref) : {
		type: "pill",
		attrs: {
			raw: `{@${String(t.tag ?? t.prop ?? "link")} ${$x(String(t.name ?? n))}|${String(t.source ?? "")}}`,
			text: null
		}
	};
}
var AC = (e) => e.length ? e : [vC()], jC = (e) => e.flatMap((e) => e.type === "secretBlock" || e.type === "secretInner" ? jC(e.content ?? []) : [e]);
function MC(e) {
	let t = {
		type: "raw",
		attrs: { data: e }
	};
	if (mC(e)) return _C(hC(e));
	if (!LS(e)) return typeof e == "number" ? _C([{
		type: "text",
		text: String(e)
	}]) : t;
	switch (e.type) {
		case "list": return xC(e) ?? t;
		case "table": return wC(e) ?? t;
		case "hr": return RS(e, ["type"]) ? { type: "horizontalRule" } : t;
		case "image": return LS(e.href) ? {
			type: "image",
			attrs: { data: e }
		} : t;
		case "statblock":
		case "trpgCard": return {
			type: "card",
			attrs: { data: e }
		};
		case "trpgTable": return kS(e) ? {
			type: "dataTable",
			attrs: { data: e }
		} : t;
		case "trpgSecret": return Array.isArray(e.entries) ? {
			type: "secretBlock",
			content: AC(jC(NC(e.entries, 0)))
		} : t;
		case "trpgHidden": return {
			type: "hiddenBlock",
			attrs: { n: Number(e.n) || 0 }
		};
		case "inset": return Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string") ? {
			type: "callout",
			attrs: { meta: zS(e, [
				"type",
				"name",
				"entries"
			]) },
			content: AC([...e.name ? [_C(nC(e.name).map((e) => YS(e, [...JS(e), "bold"])))] : [], ...OC(NC(e.entries, 0))])
		} : t;
		case "quote":
		case "insetReadaloud": return Array.isArray(e.entries) && (e.by === void 0 || typeof e.by == "string") ? {
			type: "quote",
			attrs: {
				kind: e.type,
				meta: zS(e, [
					"type",
					"by",
					"entries"
				])
			},
			content: AC([...OC(NC(e.entries, 0)), ...e.by ? [_C(nC(`—— ${e.by}`))] : []])
		} : t;
		default: return t;
	}
}
function NC(e, t) {
	return e.flatMap((e) => {
		if (!DC(e)) return [MC(e)];
		if (e.name === void 0) return zS(e, ["type", "entries"]) ? [{
			type: "raw",
			attrs: { data: e }
		}] : NC(e.entries, t + 1);
		let n = t + 1, r = zS(e, [
			"name",
			"entries",
			...e.type === "entries" ? ["type"] : []
		]);
		return [gC("heading", nC(String(e.name)), {
			level: n === 1 ? 1 : 2,
			depth: n > 2 ? n : null,
			meta: r
		}), ...NC(e.entries, n)];
	});
}
function PC(e) {
	let t = () => zC(e.content ?? []);
	switch (e.type) {
		case "paragraph": return pC(e.content);
		case "bulletList":
		case "orderedList":
		case "taskList": return SC(e);
		case "table": return TC(e);
		case "horizontalRule": return { type: "hr" };
		case "secretBlock":
		case "secretInner": return {
			type: "trpgSecret",
			entries: t()
		};
		case "hiddenBlock": return {
			type: "trpgHidden",
			n: Number(e.attrs?.n)
		};
		case "callout": return {
			type: "inset",
			...LS(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "quote": return {
			type: EC.has(String(e.attrs?.kind)) ? e.attrs.kind : "quote",
			...LS(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "image":
		case "card":
		case "raw":
		case "dataTable": return structuredClone(e.attrs?.data);
		default: throw Error(`正文里有不认识的块：${e.type}`);
	}
}
var FC = (e) => e.type === "heading" ? Number(e.attrs?.depth) || (Number(e.attrs?.level) === 1 ? 1 : 2) : 0;
function IC(e) {
	return oC(e.content) ?? rC(LC(e.content));
}
var LC = (e) => (e ?? []).map((e) => e.type === "text" ? {
	...e,
	text: $x(e.text ?? "")
} : e.type === "pill" ? {
	...e,
	attrs: {
		...e.attrs,
		text: null
	}
} : e), RC = class {
	runs = /* @__PURE__ */ new Map();
	constructor(e) {
		let t = e.map((e) => NC([e], 0)), n = t.map((e) => e.map(KC));
		e.forEach((e, r) => {
			if (!n[r].length) return;
			let i = {
				keys: n[r],
				entry: e,
				next: n[r + 1]?.[0] ?? null,
				headed: t[r].some((e) => e.type === "heading"),
				first: FC(t[r][0])
			}, a = this.runs.get(i.keys[0]);
			a ? a.push(i) : this.runs.set(i.keys[0], [i]);
		});
		for (let e of this.runs.values()) e.sort((e, t) => t.keys.length - e.keys.length);
	}
	find(e, t, n, r) {
		for (let i of this.runs.get(t[n]) ?? []) {
			if (!i.keys.every((e, r) => t[n + r] === e)) continue;
			let a = n + i.keys.length;
			if (!(i.headed && (r && i.first !== 1 || a < e.length && FC(e[a]) !== 1 && t[a] !== i.next))) return {
				entry: i.entry,
				size: i.keys.length,
				headed: i.headed
			};
		}
		return null;
	}
};
function zC(e, t) {
	let n = [], r = [], i = () => r.at(-1)?.entries ?? n, a = t ? e.map(KC) : [];
	for (let n = 0; n < e.length; n++) {
		let o = t?.find(e, a, n, r.length > 0);
		if (o) {
			o.headed && (r.length = 0), i().push(o.entry), n += o.size - 1;
			continue;
		}
		let s = e[n];
		if (s.type !== "heading") {
			i().push(PC(s));
			continue;
		}
		let c = FC(s);
		for (; r.length && r.at(-1).depth >= c;) r.pop();
		for (let e = (r.at(-1)?.depth ?? 0) + 1; e < c; e++) {
			let t = {
				type: "entries",
				entries: []
			};
			i().push(t), r.push({
				depth: e,
				entries: t.entries
			});
		}
		let l = {
			type: "entries",
			name: IC(s),
			...LS(s.attrs?.meta) ? s.attrs.meta : {},
			entries: []
		};
		i().push(l), r.push({
			depth: c,
			entries: l.entries
		});
	}
	return n.length ? n : [""];
}
var BC = (e) => e?.type === "paragraph" && !e.content?.length, VC = /* @__PURE__ */ new Set(["paragraph", "heading"]);
function HC(e, t) {
	let n = [...e], r = n.length > 1 && BC(n.at(-1)) && !VC.has(n.at(-2).type), i = n.length > 1 && BC(n[0]) && !VC.has(n[1].type);
	if (!r && !i) return n;
	let a = t && (t.length !== 1 || t[0] !== "") ? NC(t, 0) : [];
	return r && !BC(a.at(-1)) && (n = n.slice(0, -1)), i && !BC(a[0]) && (n = n.slice(1)), n;
}
function UC(e) {
	return {
		type: "doc",
		content: AC(NC(e?.length ? e : [""], 0))
	};
}
function WC(e, t) {
	return zC(HC(e.content, t), t ? new RC(t) : void 0);
}
function GC(e) {
	let t = e.attrs ?? {};
	switch (e.type) {
		case "paragraph": return ["p", iC(e.content)];
		case "heading": return [
			"h",
			FC(e) === 1 ? 1 : 2,
			iC(oC(e.content) === null ? LC(e.content) : e.content)
		];
		case "taskItem": return [
			"li",
			t.checked === !0,
			(e.content ?? []).map(GC)
		];
		case "orderedList": return [
			"ol",
			Number(t.start ?? 1),
			(e.content ?? []).map(GC)
		];
		case "tableHeader":
		case "tableCell": return [
			e.type,
			t.colStyle || null,
			(e.content ?? []).map(GC)
		];
		case "table": return [
			"table",
			t.caption || null,
			(e.content ?? []).map(GC)
		];
		case "callout": return ["box", (e.content ?? []).map(GC)];
		case "quote": return [
			"quote",
			t.kind ?? "quote",
			(e.content ?? []).map(GC)
		];
		case "image":
		case "card":
		case "raw":
		case "dataTable": return [e.type, t.data];
		case "hiddenBlock": return ["hidden", t.n];
		case "secretBlock":
		case "secretInner": return ["secret", (e.content ?? []).map(GC)];
		default: return [e.type, (e.content ?? []).map(GC)];
	}
}
var KC = (e) => JSON.stringify([
	GC(e),
	FC(e),
	e.attrs?.meta ?? null
]), qC = (e, t) => JSON.stringify(e.content.map(GC)) === JSON.stringify(t.content.map(GC)), JC = (e, t, n) => qC({
	type: "doc",
	content: AC(HC(e.content, n))
}, UC(t)), YC = /* @__PURE__ */ new Set([
	"dice",
	"autodice",
	"damage",
	"hit",
	"d20",
	"initiative",
	"chance",
	"recharge"
]), XC = (e) => /^\d/.test(e.trim()) ? `+${e.trim()}` : e.trim(), ZC = {
	hit: (e) => XC(e),
	d20: (e) => XC(e),
	initiative: (e) => XC(e),
	chance: (e) => `${e}% 几率`,
	recharge: (e) => `充能 ${e && e !== "6" ? `${e}-6` : "6"}`
}, QC = (e) => SS(e).flatMap((e) => e.kind === "tag" ? [{
	tag: e.tag,
	args: e.content.split("|").map((e) => e.trim())
}] : []);
function $C({ tag: e, args: t }, n) {
	let [r = "", i = "", a = ""] = t;
	if (YC.has(e)) return i || ZC[e]?.(r) || r.replace(/;/g, "/");
	switch (e) {
		case "dc": return `DC ${i || r}`;
		case "skill": return a || n.skill?.(r) || r;
		case "actSave": return `${n.ability?.(r.toLowerCase()) ?? r.toUpperCase()}豁免`;
		case "link":
		case "area":
		case "filter":
		case "footnote":
		case "homebrew":
		case "book":
		case "adventure": return r;
		case "quickref": return t[4] || r;
		default: return a || r || e;
	}
}
var ew = {}, tw = (e) => {
	ew = e;
}, nw = (e, t = null, n = ew) => t ?? (QC(e).map((e) => $C(e, n)).join(" ") || e), rw = (e) => !!e && typeof e == "object" && !Array.isArray(e), iw = (e) => typeof e == "string" ? e : "", aw = null, ow = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'"
};
function sw(e) {
	return e.includes("&") ? typeof document < "u" ? (aw ??= document.createElement("textarea"), aw.innerHTML = e.replace(/</g, "&lt;"), aw.value) : e.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (e, t, n, r) => r ? ow[r.toLowerCase()] : String.fromCodePoint(t ? parseInt(t, 16) : Number(n))) : e;
}
function cw(e) {
	return typeof DOMParser > "u" ? e : new DOMParser().parseFromString(e, "text/html").body.innerHTML;
}
var lw = null, uw = {}, dw = null;
function fw(e) {
	dw !== e && (dw = e, lw = null, jw.clear());
}
function pw(e, t = uw) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let t of Array.isArray(e.journal) ? e.journal : []) if (rw(t) && iw(t._id)) {
		r.set(iw(t._id), iw(t.name));
		for (let e of Array.isArray(t.pages) ? t.pages : []) rw(e) && iw(e._id) && n.set(iw(e._id), {
			note: iw(t._id),
			name: iw(e.name)
		});
	}
	for (let t of Array.isArray(e.scenes) ? e.scenes : []) rw(t) && iw(t._id) && i.set(iw(t._id), iw(t.name));
	let a = JSON.stringify([
		[...n].map(([e, t]) => [
			e,
			t.note,
			t.name
		]),
		[...r],
		[...i]
	]);
	if (lw?.sign === a && lw.more === t) return lw.env;
	let o = {
		decode: sw,
		tidy: cw,
		resolve(e) {
			let a = e.split("#")[0].split(".").filter(Boolean), o = a.at(-1) ?? "", s = n.get(o);
			return s ? {
				kind: "note",
				note: s.note,
				page: o
			} : e.startsWith("Compendium.") ? t.resolve?.(e) ?? null : r.has(o) && (a.length === 1 || a.at(-2) === "JournalEntry") ? {
				kind: "note",
				note: o
			} : i.has(o) && a.at(-2) === "Scene" ? {
				kind: "scene",
				scene: o
			} : t.resolve?.(e) ?? null;
		},
		nameOf: (e) => e.kind === "note" ? (e.page ? n.get(e.page)?.name : r.get(e.note)) ?? null : e.kind === "scene" ? i.get(e.scene) ?? null : t.nameOf?.(e) ?? null,
		...t.system ?? dw ? { system: t.system ?? dw } : {}
	};
	return lw = {
		sign: a,
		more: t,
		env: o
	}, o;
}
var mw = /^(div|article|aside|header|footer|main|section|figure|details|center|nav|form|fieldset|address|hgroup|search)$/, hw = /^(p|h[1-6]|ul|ol|menu|table|img|blockquote|hr|pre|dl|iframe|video|audio|object|embed|canvas|svg)$/, gw = /^(iframe|video|audio|object|embed|canvas|svg)$/, _w = /^(script|style|template|noscript|link|meta|title|head)$/, vw = {
	b: "bold",
	strong: "bold",
	i: "italic",
	em: "italic",
	cite: "italic",
	dfn: "italic",
	u: "underline",
	ins: "underline",
	s: "strike",
	strike: "strike",
	del: "strike"
}, yw = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], bw = /([a-zA-Z_:][-\w:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g, xw = /([@&])([A-Z][A-Za-z]*)\[([^\]]+)\](?:\{([^}]*)\})?|\[\[(\/[a-zA-Z]+\s)?([\s\S]*?)(\]{2,3})(?:\{([^}]+)\})?/g, Sw = /^\/(r|roll|publicroll|pr|gmr|gmroll|broll|blindroll|br|selfroll|sr)$/, Cw = {
	Actor: "角色",
	Item: "物品",
	JournalEntry: "日志条目",
	JournalEntryPage: "日志页",
	Macro: "宏",
	RollTable: "随机表",
	Scene: "场景",
	Playlist: "播放列表",
	Cards: "卡牌"
}, ww = class {
	env;
	constructor(e) {
		this.env = e;
	}
	attrs(e) {
		let t = {};
		for (let n of (e.attrs ?? "").matchAll(bw)) t[n[1].toLowerCase()] ??= this.env.decode(n[3] ?? n[4] ?? n[5] ?? "");
		return t;
	}
	mark(e, t) {
		let n = yw.filter((e) => t.includes(e));
		return n.length ? {
			...e,
			marks: n.map((e) => ({ type: e }))
		} : e;
	}
	link(e, t, n) {
		let r = this.env.resolve(e);
		if (r) return cC(t || this.env.nameOf?.(r) || "链接", tS(r));
		let i = e.split("#")[0].split(".").filter(Boolean), a = i.map((e) => !!Cw[e]).lastIndexOf(!0), o = i.slice(a >= 0 ? a + 1 : i[0] === "Compendium" ? 3 : -1).join(".").trim();
		return cC(t || (o && !/^[A-Za-z0-9]{16}$/.test(o) ? o : `Foundry 的${a >= 0 ? Cw[i[a]] : "内容"}`), sS(n));
	}
	code(e) {
		let t = e[0];
		if (e[2]) {
			let n = e[3].trim(), r = e[4]?.trim() || null;
			if (e[1] === "@" && e[2] === "UUID") return this.link(n, r, t);
			if (e[1] === "@" && e[2] === "Embed") return {
				type: "embed",
				attrs: {
					uuid: n.split(/\s+/)[0],
					label: r,
					source: t
				}
			};
			if (e[1] === "@" && Cw[e[2]]) return this.link(`${e[2]}.${n}`, r, t);
			if (e[1] === "@" && e[2] === "Compendium") return this.link(`Compendium.${n}`, r, t);
			let i = this.env.system?.(t, r);
			return i ? {
				type: "pill",
				attrs: {
					raw: i,
					text: null
				}
			} : cC(r || n, sS(t));
		}
		let n = e[5]?.trim() ?? "", r = e[8]?.trim() || null, i = `${e[6]}${e[7] === "]]]" ? "]" : ""}`.trim();
		if (n ? Sw.test(n) : !/^[a-z]+\s/i.test(i)) {
			let [e, t] = i.split("#").map((e) => e.trim()), n = r || t || null;
			if (e && !/[|{}]/.test(e)) return {
				type: "pill",
				attrs: {
					raw: `{@dice ${e}${n ? `|${n.replace(/[|{}]/g, " ")}` : ""}}`,
					text: null
				}
			};
		}
		let a = this.env.system?.(t, r);
		return a ? {
			type: "pill",
			attrs: {
				raw: a,
				text: null
			}
		} : cC(r || `${n} ${i}`.trim(), sS(t));
	}
	words(e, t) {
		let n = [], r = (e) => {
			e && n.push(this.mark({
				type: "text",
				text: e
			}, t));
		}, i = 0;
		for (let a of e.matchAll(xw)) r(e.slice(i, a.index)), n.push(this.mark(this.code(a), t)), i = a.index + a[0].length;
		return r(e.slice(i)), n;
	}
	inline(e, t = []) {
		return xS(e).flatMap((e) => {
			let n = (e) => this.words(this.env.decode(e).replace(/[ \t\r\n\f]+/g, " "), t);
			if (e.kind === "text") return n(e.html);
			if (e.kind === "raw") return /^\s*<(?:!--|\/)/.test(e.html) ? n(/^\s+/.exec(e.html)?.[0] ?? "") : [...n(/^\s+/.exec(e.html)?.[0] ?? ""), ...this.inline(e.html.trimStart().replace(/^<[^>]*>/, ""), t)];
			let r = n(/^\s+/.exec(e.html)?.[0] ?? ""), i = e.name, a = e.inner ?? "";
			if (_w.test(i)) return r;
			if (i === "br") return [...r, this.mark({ type: "hardBreak" }, t)];
			if (i === "img") return [...r, ...this.image(e, null)];
			if (gw.test(i)) return [...r, this.raw(e.html)];
			if (i === "a") return [...r, ...this.anchor(e, a, t)];
			let o = vw[i];
			return [...r, ...this.inline(a, o && !t.includes(o) ? [...t, o] : t)];
		});
	}
	anchor(e, t, n) {
		let r = this.attrs(e), i = this.inline(t, n), a = i.map((e) => e.text ?? "").join("").trim();
		if (i.some((e) => e.type !== "text" && e.type !== "hardBreak")) return i;
		if (r["data-uuid"]) return [this.mark(this.link(r["data-uuid"], a || null, `@UUID[${r["data-uuid"]}]${a ? `{${a}}` : ""}`), n)];
		if (r["data-formula"] && !/[|{}]/.test(r["data-formula"])) return [this.mark({
			type: "pill",
			attrs: {
				raw: `{@dice ${r["data-formula"]}${a && a !== r["data-formula"] ? `|${a.replace(/[|{}]/g, " ")}` : ""}}`,
				text: null
			}
		}, n)];
		let o = r.href ?? "";
		return /^https?:\/\//i.test(o) ? [this.mark(cC(a || o, o.replace(/[{}|]/g, encodeURIComponent)), n)] : i;
	}
	image(e, t) {
		let n = this.attrs(e), r = n.src || n["data-src"] || "";
		return r ? [{
			type: "image",
			attrs: { data: {
				type: "image",
				href: {
					type: "external",
					url: r
				},
				...t ? { title: t } : {}
			} }
		}] : [];
	}
	raw(e) {
		return {
			type: "raw",
			attrs: { data: {
				type: "trpgHtml",
				html: e.trim(),
				...Ew.test(e) ? { secret: !0 } : {}
			} }
		};
	}
	lines(e) {
		let t = [], n = [], r = () => {
			let e = kw(n);
			e.length && t.push({
				type: "paragraph",
				content: e
			}), n = [];
		}, i = kw(e).length === 1;
		for (let a of e) a.type === "embed" ? i ? (r(), t.push(this.embed(a))) : n.push(this.link(String(a.attrs.uuid), a.attrs.label, String(a.attrs.source))) : a.type === "image" || a.type === "raw" ? (r(), t.push(a)) : n.push(a);
		return r(), t;
	}
	embed(e) {
		let t = String(e.attrs.uuid), n = e.attrs.label, r = this.env.resolve(t);
		return !r || r.kind === "entry" ? {
			type: "paragraph",
			content: [this.link(t, n, String(e.attrs.source))]
		} : {
			type: "card",
			attrs: { data: {
				type: "trpgCard",
				ref: tS(r),
				name: n || this.env.nameOf?.(r) || "",
				view: "full"
			} }
		};
	}
	oneLine(e, t = [], n = 0) {
		let r = [], i = [], a = (e) => {
			e.length && (r.length && r.push({ type: "hardBreak" }), r.push(...e));
		};
		for (let r of this.blocks(e, t, n)) r.type === "paragraph" ? a(r.content ?? []) : r.type === "heading" ? a((r.content ?? []).map((e) => this.mark(e, [...yw.filter((t) => e.marks?.some((e) => e.type === t)), "bold"]))) : i.push(r);
		return {
			line: r,
			blocks: i
		};
	}
	list(e, t) {
		let n = e.name === "ol" ? "orderedList" : "bulletList", r = Number(this.attrs(e).start), i = [], a = [], o = () => {
			a.length && i.push({
				type: n,
				...n === "orderedList" && !i.length && r > 1 ? { attrs: { start: r } } : {},
				content: a
			}), a = [];
		}, s = (e) => {
			for (let n of e) t >= 5 || !a.length ? a.push(...(n.content ?? []).map((e) => ({
				...e,
				type: "listItem"
			}))) : a.at(-1).content.push(n);
		};
		for (let n of xS(e.inner ?? "")) {
			if (n.kind === "el" && (n.name === "ul" || n.name === "ol" || n.name === "menu")) {
				s(this.list(n, t + 1));
				continue;
			}
			if (n.kind === "raw" && !n.html.replace(/<[^>]*>/g, "").trim()) continue;
			let { line: e, blocks: r } = this.oneLine(n.kind === "el" && n.name === "li" ? n.inner ?? "" : n.html, [], t);
			if (e.length || r.length) {
				(e.length || !r.every((e) => bC.has(e.type))) && a.push({
					type: "listItem",
					content: [e.length ? {
						type: "paragraph",
						content: e
					} : vC()]
				});
				for (let e of r) bC.has(e.type) ? s([e]) : (o(), i.push(e));
			}
		}
		return o(), i;
	}
	table(e) {
		let t = [], n = [], r = "", i = [], a = -1, o = (e, r) => {
			let o = t[++a] ??= [], s = 0;
			for (let r of xS(e.inner ?? "")) {
				if (r.kind !== "el" || r.name !== "td" && r.name !== "th") continue;
				for (; o[s];) s++;
				let e = this.attrs(r), i = this.oneLine(r.inner ?? ""), c = Math.min(100, Math.max(1, Number(e.colspan) || 1)), l = Math.min(1e3, Math.max(1, Number(e.rowspan) || 1));
				for (let e of i.blocks) if (bC.has(e.type)) {
					let t = Ow(e);
					t.length && i.line.push(...i.line.length ? [{ type: "hardBreak" }] : [], ...t);
				} else n.push(e);
				for (let e = 0; e < l; e++) for (let n = 0; n < c; n++) (t[a + e] ??= [])[s + n] = {
					head: r.name === "th",
					line: e || n ? [] : i.line
				};
				s += c;
			}
			i[a] = r || o.length > 0 && o.every((e) => e?.head);
		}, s = (e, t) => {
			for (let n of xS(e)) n.kind === "el" && (n.name === "caption" ? r = Dw(this.oneLine(n.inner ?? "").line) : n.name === "tr" ? o(n, t) : (n.name === "thead" || n.name === "tbody" || n.name === "tfoot") && s(n.inner ?? "", n.name === "thead"));
		};
		s(e.inner ?? "", !1);
		let c = t.filter((e) => e?.length), l = Math.max(0, ...c.map((e) => e.length));
		if (!l) return r ? [{
			type: "paragraph",
			content: [{
				type: "text",
				text: r
			}]
		}] : n;
		let u = c.map((e, t) => ({
			type: "tableRow",
			content: Array.from({ length: l }, (n, r) => ({
				type: t === 0 && i[0] ? "tableHeader" : "tableCell",
				attrs: { colStyle: null },
				content: [e[r]?.line.length ? {
					type: "paragraph",
					content: e[r].line
				} : vC()]
			}))
		}));
		return [{
			type: "table",
			attrs: {
				caption: r || null,
				meta: null
			},
			content: u
		}, ...n];
	}
	blocks(e, t = [], n = 0) {
		let r = [], i = "", a = () => {
			i && r.push(...this.lines(this.inline(i, t))), i = "";
		};
		for (let o of xS(e)) {
			let e = o.name ?? "";
			if (o.kind === "raw" && !/^\s*<(?:!--|\/)/.test(o.html)) {
				a(), r.push(...this.blocks(o.html.trimStart().replace(/^<[^>]*>/, ""), t, n));
				continue;
			}
			if (o.kind !== "el" || !hw.test(e) && !mw.test(e)) {
				o.kind !== "raw" && (i += o.html);
				continue;
			}
			if (e === "img" && i.trim()) {
				i += o.html;
				continue;
			}
			a();
			let s = o.inner ?? "";
			if (/^h[1-6]$/.test(e)) {
				let { line: n, blocks: i } = this.oneLine(s, t);
				n.length && r.push({
					type: "heading",
					attrs: {
						level: e === "h1" ? 1 : 2,
						depth: null,
						meta: null
					},
					content: n
				}), r.push(...i);
			} else if (e === "p") r.push(.../<(p|div|ul|ol|table|blockquote|section|h[1-6])\b/i.test(s) ? this.blocks(s, t, n) : this.lines(this.inline(s, t)));
			else if (e === "hr") r.push({ type: "horizontalRule" });
			else if (e === "img") r.push(...this.image(o, null));
			else if (e === "ul" || e === "ol" || e === "menu") r.push(...this.list(o, n + 1));
			else if (e === "table") r.push(...this.table(o));
			else if (e === "pre") r.push(...this.lines(this.env.decode(s.replace(/<[^>]*>/g, "")).replace(/^\n|\n$/g, "").split("\n").flatMap((e, n) => [...n ? [{ type: "hardBreak" }] : [], ...this.words(e, t)])));
			else if (e === "dl") for (let e of xS(s)) r.push(...e.name === "dt" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : e.name === "dd" ? this.blocks(e.inner ?? "", t) : []);
			else if (gw.test(e)) r.push(this.raw(o.html));
			else if (e === "blockquote") {
				let e = OC(this.blocks(s, t));
				e.length && r.push({
					type: "quote",
					attrs: {
						kind: "quote",
						meta: null
					},
					content: e
				});
			} else if (e === "figure") r.push(...this.figure(s, t));
			else if (e === "details") for (let e of xS(s)) r.push(...e.name === "summary" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : this.blocks(e.html, t));
			else if (Tw.test(this.attrs(o).class ?? "")) {
				let e = this.blocks(s, t).flatMap((e) => e.type === "secretBlock" ? e.content ?? [] : [e]);
				e.length && r.push({
					type: "secretBlock",
					content: e
				});
			} else r.push(...this.blocks(s, t, n));
		}
		return a(), r;
	}
	figure(e, t) {
		let n = xS(e), r = n.find((e) => e.name === "figcaption"), i = this.blocks(n.filter((e) => e !== r).map((e) => e.html).join(""), t), a = r ? this.inline(r.inner ?? "", t) : [], o = Dw(a);
		return o && i.length === 1 && i[0].type === "image" && a.every((e) => e.type === "text") ? [{
			type: "image",
			attrs: { data: {
				...i[0].attrs.data,
				title: o
			} }
		}] : [...i, ...this.lines(a)];
	}
}, Tw = /(?:^|\s)secret(?:\s|$)/, Ew = /<section\b[^>]*\bclass\s*=\s*["'][^"']*\bsecret\b/i, Dw = (e) => e.map((e) => e.type === "hardBreak" ? " " : e.type === "pill" ? nw(String(e.attrs?.raw), e.attrs?.text) : e.text ?? "").join("").trim();
function Ow(e) {
	let t = [];
	for (let n of e.content ?? []) for (let e of n.content ?? []) {
		let n = bC.has(e.type) ? Ow(e) : [{
			type: "text",
			text: "• "
		}, ...e.content ?? []];
		t.push(...t.length ? [{ type: "hardBreak" }] : [], ...n);
	}
	return t;
}
function kw(e) {
	let t = [], n = !0;
	for (let r of e) {
		if (r.type !== "text") {
			if (r.type === "hardBreak") {
				let e = t.at(-1);
				e?.type === "text" && (e.text = e.text.replace(/ +$/, ""), e.text || t.pop());
			}
			t.push(r), n = r.type === "hardBreak";
			continue;
		}
		let e = n ? r.text.replace(/^ +/, "") : r.text;
		e && (t.push({
			...r,
			text: e
		}), n = e.endsWith(" "));
	}
	for (; t.length;) {
		let e = t.at(-1);
		if (e.type === "hardBreak") {
			t.pop();
			continue;
		}
		if (e.type !== "text") break;
		let n = e.text.replace(/ +$/, "");
		if (n) {
			e.text = n;
			break;
		}
		t.pop();
	}
	for (; t[0]?.type === "hardBreak";) t.shift();
	return t;
}
function Aw(e, t) {
	return WC({
		type: "doc",
		content: new ww(t).blocks(t.tidy ? t.tidy(e) : e)
	});
}
var jw = /* @__PURE__ */ new Map(), Mw = 2e4, Nw = (e, t) => {
	let n = e.resolve(t);
	return n ? `${tS(n)} ${e.nameOf?.(n) ?? ""}` : "";
};
function Pw(e, t) {
	let n = jw.get(e);
	if (n && [...n.asked].every(([e, n]) => Nw(t, e) === n)) return jw.delete(e), jw.set(e, n), n.entries;
	let r = /* @__PURE__ */ new Map(), i = Aw(e, {
		...t,
		resolve: (e) => (r.set(e, Nw(t, e)), t.resolve(e))
	});
	return jw.delete(e), jw.set(e, {
		entries: i,
		asked: r
	}), jw.size > Mw && jw.delete(jw.keys().next().value), i;
}
var Fw = (e) => {
	let t = rw(e.flags) ? e.flags[wx] : null;
	return rw(t) ? t : {};
};
function Iw(e, t) {
	let n = Fw(e);
	if (Array.isArray(n.entries)) return n.entries;
	let r = Lw(e);
	return r === null ? null : Pw(r, t);
}
function Lw(e) {
	if (rw(e.text) && typeof e.text.content == "string" && e.text.content) return e.text.content;
	let t = rw(e.system) && rw(e.system.description) ? e.system.description.value : null;
	return typeof t == "string" && t ? t : rw(e.text) && typeof e.text.content == "string" ? "" : null;
}
var Rw = (e) => !Array.isArray(Fw(e).entries) && !!Lw(e), zw = (e) => !!e && typeof e == "object" && !Array.isArray(e), Bw = "trpg-assistant", Vw = (e) => {
	let t = zw(e.flags) ? e.flags[Bw] : null;
	return zw(t) ? t : {};
};
function Hw(e, t) {
	if (Vw(e).secret === !0) return !0;
	let n = t ?? (Array.isArray(e.pages) && e.pages.length === 1 && zw(e.pages[0]) ? e.pages[0] : null);
	return !!n && Vw(n).secret === !0;
}
function Uw(e) {
	return e.includes("{@trpgSecret ") ? SS(e).map((e) => e.kind === "text" ? e.text : e.tag === "trpgSecret" ? "" : `{@${e.tag}${e.content ? ` ${Uw(e.content)}` : ""}}`).join("") : e;
}
var Ww = (e) => zw(e) && (e.type === "trpgSecret" || e.type === "trpgHtml" && e.secret === !0 || typeof e.t == "string" && Array.isArray(e.m) && e.m.includes("secret")), Gw = (e) => typeof e == "string" ? Uw(e) : Array.isArray(e) ? e.filter((e) => !Ww(e)).map(Gw) : zw(e) ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, Gw(t)])) : e, Kw = /* @__PURE__ */ new WeakMap();
function qw(e) {
	if (!zw(e) && !Array.isArray(e)) return Gw(e);
	let t = Kw.get(e);
	return t || (t = Gw(e), Kw.set(e, t)), t;
}
// src/core/map/journal.ts
var V = (e) => !!e && typeof e == "object" && !Array.isArray(e), Jw = (e) => Array.isArray(e) ? e : [], Yw = (e) => typeof e == "string" ? e : "", Xw = (e) => {
	let t = V(e.flags) ? e.flags[wx] : null;
	return V(t) ? t : {};
}, Zw = (e, t) => {
	let n = { ...Xw(e) };
	for (let [e, r] of Object.entries(t)) r === void 0 ? delete n[e] : n[e] = r;
	return {
		...e,
		flags: {
			...V(e.flags) ? e.flags : {},
			[wx]: n
		}
	};
}, Qw = "JournalEntry", $w = /* @__PURE__ */ new Set([
	"type",
	"style",
	"id",
	"source",
	"page",
	"href",
	"tag",
	"prop",
	"hash",
	"ref",
	"view",
	"m",
	"to",
	"raw",
	"colStyles",
	"start",
	"n"
]), eT = (e) => e.includes("{@") ? nC(e).map((e) => e.type === "text" ? e.text : e.type === "hardBreak" ? "\n" : e.type === "pill" ? nw(String(e.attrs?.raw)) : "").join("") : e, tT = /* @__PURE__ */ new WeakMap();
function nT(e) {
	if (typeof e == "string") return eT(e);
	if (!e || typeof e != "object" || e.type === "trpgTable") return "";
	let t = tT.get(e);
	if (t !== void 0) return t;
	let n;
	return n = Array.isArray(e) ? e.map(nT).filter(Boolean).join("\n") : e.type === "trpgText" ? Jw(e.runs).map((e) => V(e) ? typeof e.t == "string" ? e.t : eT(Yw(e.raw)) : "").join("") : e.type === "trpgHtml" ? Yw(e.html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : Object.entries(e).filter(([e]) => !$w.has(e)).map(([, e]) => nT(e)).filter(Boolean).join("\n"), tT.set(e, n), n;
}
function rT(e, t, n, r) {
	if (!V(t)) return null;
	let i = Iw(t, r), a = V(t.text) ? t.text : null, o = i && (Rw(t) || Array.isArray(Xw(t).entries) || (Yw(t.type) || "text") === "text") ? i : null;
	return {
		id: Yw(t._id) || `#${n}`,
		name: Yw(t.name),
		type: Yw(t.type) || "text",
		entries: o,
		imported: Rw(t),
		src: Yw(t.src) || null,
		exact: !0,
		secret: Hw(e, t),
		readable: !!(o || Yw(t.src) || a && typeof a.content == "string")
	};
}
function iT(e, t = {}) {
	let n = t.sight === "limited", r = t.env ?? pw({ journal: e }), i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	if (n) for (let t of Jw(e)) {
		if (!V(t) || typeof t._id != "string" || !t._id) continue;
		let e = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		Jw(t.pages).forEach((r, i) => {
			if (!V(r)) return;
			let a = Yw(r._id) || `#${i}`;
			e.add(a), Hw(t, r) || n.add(a);
		}), o.set(t._id, e), Hw(t) || a.set(t._id, n);
	}
	let s = (e, t) => {
		let n = o.get(e);
		if (!n) return !1;
		let r = a.get(e);
		return !r || t !== void 0 && n.has(t) && !r.has(t);
	};
	for (let t of Jw(e)) {
		if (!V(t) || typeof t._id != "string" || !t._id || n && Hw(t)) continue;
		let e = Xw(t), a = Jw(t.pages).map((e, t) => ({
			p: e,
			i: t,
			sort: Number(e?.sort) || 0
		})).sort((e, t) => e.sort - t.sort || e.i - t.i).filter((e) => !n || V(e.p) && !Hw(t, e.p)), o = a.map((e) => rT(t, e.p, e.i, r)).filter((e) => !!e).map((e) => {
			if (!n) return e;
			let t = e.entries ? vS(qw(e.entries), (e) => (e.kind === "note" || e.kind === "heading") && s(e.note, e.page)) : null;
			return {
				...e,
				entries: t,
				exact: JSON.stringify(t) === JSON.stringify(e.entries)
			};
		}), c = a[0]?.p, l = /* @__PURE__ */ new Map();
		if (V(c)) for (let e of Jw(Xw(c).links)) V(e) && typeof e.url == "string" && /^https?:\/\//i.test(e.url) && l.set(e.url, {
			title: Yw(e.title) || e.url,
			...Yw(e.text) ? { text: Yw(e.text) } : {}
		});
		let u = Yw(t.name), d = [u, ...o.map((e) => e.entries ? nT(e.entries) : "")].filter(Boolean).join("\n");
		i.push({
			id: t._id,
			name: u,
			folder: Yw(t.folder) || null,
			sort: Number(t.sort) || 0,
			top: e.top === !0,
			tags: Jw(e.tags).filter((e) => typeof e == "string" && !!e.trim()),
			pinned: e.pinned === !0,
			secret: Hw(t),
			group: Yw(e.group) || null,
			source: Yw(e.source),
			origin: Yw(e.origin) || null,
			filed: e.filed === !0,
			images: Jx(e.images),
			pages: o,
			links: [...l].map(([e, t]) => ({
				url: e,
				...t
			})),
			text: d
		});
	}
	return i;
}
function aT(e) {
	let t = [];
	for (let n of Jw(e)) V(n) && n.type === "JournalEntry" && typeof n._id == "string" && n._id && t.push({
		id: n._id,
		name: Yw(n.name),
		parent: Yw(n.folder) || null,
		sort: Number(n.sort) || 0
	});
	return t;
}
function oT(e, t, n, r = {}) {
	return {
		_id: e,
		name: n,
		folder: r.folder ?? null,
		...r.sort === void 0 ? {} : { sort: r.sort },
		flags: { [wx]: {
			manual: !0,
			...r.flags ?? {}
		} },
		pages: [{
			_id: t,
			name: n,
			type: "text",
			sort: 0,
			flags: { [wx]: { entries: r.entries ?? [""] } }
		}]
	};
}
function sT(e, t, n, r) {
	return {
		_id: e,
		name: t,
		type: Qw,
		folder: n,
		description: "",
		sorting: "a",
		sort: r,
		color: null,
		flags: {}
	};
}
function cT(e, t, n) {
	let r = !1, i = Jw(e).map((e) => !V(e) || e._id !== t ? e : (r = !0, n(e)));
	if (!r) throw Error("笔记不存在");
	return i;
}
var lT = (e) => Yw(e.folder) ? Xw(e).top === void 0 ? e : Zw(e, { top: void 0 }) : Zw(e, { top: !0 }), uT = (e) => Zw(e, { edited: !0 }), dT = (e, t, n) => cT(e, t, (e) => uT({
	...e,
	name: n
})), fT = (e, t, n) => cT(e, t, (e) => Zw(e, {
	...n.images === void 0 ? {} : { images: n.images.length ? n.images : void 0 },
	...n.tags === void 0 ? {} : { tags: n.tags.length ? [...new Set(n.tags.map((e) => e.trim()).filter(Boolean))] : void 0 },
	...n.pinned === void 0 ? {} : { pinned: n.pinned || void 0 },
	...n.group === void 0 ? {} : { group: n.group?.trim() || void 0 }
}));
function pT(e, t, n, r) {
	return cT(e, t, (e) => {
		let t = !1, i = Jw(e.pages).map((e, i) => !V(e) || (Yw(e._id) || `#${i}`) !== n ? e : (t = !0, r(e)));
		if (!t) throw Error("这一页不存在");
		return uT({
			...e,
			pages: i
		});
	});
}
var mT = (e, t, n, r) => pT(e, t, n, (e) => Zw(e, { entries: r })), hT = (e, t, n, r) => cT(e, t, (e) => {
	let t = Jw(r.pages).find((e, t) => V(e) && (Yw(e._id) || `#${t}`) === n), i = {
		...e,
		pages: Jw(e.pages).map((e, r) => {
			if (!V(e) || (Yw(e._id) || `#${r}`) !== n) return e;
			let { entries: i, ...a } = Xw(e), { [wx]: o, ...s } = V(e.flags) ? e.flags : {}, c = Object.keys(a).length ? {
				...s,
				[wx]: a
			} : s, l = {
				...e,
				flags: c
			};
			return !Object.keys(c).length && t && !("flags" in t) && delete l.flags, l;
		})
	}, { edited: a, ...o } = Xw(i);
	return gT({
		...i,
		flags: {
			...V(i.flags) ? i.flags : {},
			[wx]: o
		}
	}) === gT(r) ? r : i;
}), gT = (e) => JSON.stringify(e, (e, t) => {
	if (!V(t)) return t;
	let n = Object.entries(t).filter(([t, n]) => e !== "flags" || t !== "trpg-assistant" || !V(n) || Object.keys(n).length).sort(([e], [t]) => e < t ? -1 : 1);
	return e === "flags" && !n.length ? void 0 : Object.fromEntries(n);
});
function _T(e, t) {
	return Array.isArray(e) ? e.map((e) => {
		if (!V(e) || !V(e.edits)) return e;
		let n = !1, r = Object.fromEntries(Object.entries(e.edits).map(([e, r]) => {
			if (!V(r) || !V(r.properties) || !CT(r.properties.note).includes(t)) return [e, r];
			n = !0;
			let i = CT(r.properties.note).filter((e) => e !== t), a = { ...r.properties };
			return i.length ? a.note = i : delete a.note, [e, {
				...r,
				properties: a
			}];
		}));
		return n ? {
			...e,
			edits: r
		} : e;
	}) : e;
}
function vT(e, t, n) {
	return Jw(e).map((e) => {
		if (!V(e)) return e;
		let r = e;
		return e.journal === t && (n === void 0 || e.journalEntryPage === n) && (r = {
			...r,
			journal: null,
			journalEntryPage: null
		}), Array.isArray(e.notes) && e.notes.some((e) => V(e) && e.entryId === t && (n === void 0 || e.pageId === n)) && (r = {
			...r,
			notes: e.notes.map((e) => V(e) && e.entryId === t && (n === void 0 || e.pageId === n) ? {
				...e,
				entryId: null,
				pageId: null
			} : e)
		}), r;
	});
}
function yT(e, t) {
	let n = Jw(e.journal).filter((e) => !V(e) || e._id !== t), r = Jw(e.layers).map((e) => {
		if (!V(e) || !V(e.data) || !Array.isArray(e.data.features)) return e;
		let n = !1, r = e.data.features.map((e) => {
			if (!V(e) || !V(e.properties)) return e;
			let r = CT(e.properties.note);
			if (!r.includes(t)) return e;
			n = !0;
			let i = r.filter((e) => e !== t), a = { ...e.properties };
			return i.length ? a.note = i : delete a.note, {
				...e,
				properties: a
			};
		});
		return n ? {
			...e,
			data: {
				...e.data,
				features: r
			}
		} : e;
	}), i = {
		...e,
		journal: n,
		layers: r,
		scenes: vT(e.scenes, t)
	};
	return Array.isArray(e.sources) && (i.sources = _T(e.sources, t)), Array.isArray(e.noteLinks) && (i.noteLinks = e.noteLinks.filter((e) => !(V(e) && e.note === t))), i;
}
function bT(e, t) {
	let n = /* @__PURE__ */ new Set([t]);
	for (let t = !0; t;) {
		t = !1;
		for (let r of e) r.parent && n.has(r.parent) && !n.has(r.id) && (n.add(r.id), t = !0);
	}
	return n;
}
function xT(e, t, n = !1) {
	let r = Jw(e.folders), i = r.find((e) => V(e) && e._id === t && e.type === "JournalEntry");
	if (!i) throw Error("文件夹不存在");
	if (n) {
		let n = bT(aT(r), t);
		return Jw(e.journal).flatMap((e) => V(e) && n.has(Yw(e.folder)) ? [Yw(e._id)] : []).reduce(yT, {
			...e,
			folders: r.filter((e) => !(V(e) && e.type === "JournalEntry" && n.has(Yw(e._id))))
		});
	}
	let a = Yw(i.folder) || null;
	return {
		...e,
		folders: r.filter((e) => e !== i).map((e) => V(e) && e.type === "JournalEntry" && e.folder === t ? {
			...e,
			folder: a
		} : e),
		journal: Jw(e.journal).map((e) => V(e) && e.folder === t ? {
			...e,
			folder: a
		} : e)
	};
}
function ST(e, t, n) {
	for (let r = n; r; r = e.find((e) => e.id === r)?.parent ?? null) if (r === t) return !1;
	return !0;
}
var CT = (e) => (Array.isArray(e) ? e : e ? [e] : []).filter((e) => typeof e == "string" && !!e);
function wT(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e, t) => {
		let r = n.get(e);
		r ? r.push(t) : n.set(e, [t]);
	};
	for (let t of e) for (let e of t.features) for (let n of CT(e.properties.note)) r(n, {
		kind: "feature",
		key: `${t.id}/${e.id}`,
		layer: t,
		featureId: e.id,
		scene: t.scene
	});
	for (let e of t) typeof e.journal == "string" && e.journal && r(e.journal, {
		kind: "scene",
		scene: e._id
	});
	return n;
}
function TT(e, t) {
	let n = t.trim();
	return n ? [...e.matchAll(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"))].map((e) => [e.index, e.index + e[0].length]) : [];
}
function ET(e, t, n = 12) {
	let r = t.trim(), i = r ? new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "iu").exec(e) : null;
	if (!i) return null;
	let a = i.index, o = i[0], s = (e) => e.replace(/\s+/g, " "), c = [...s(e.slice(0, a)).trimStart()], l = [...s(e.slice(a + o.length)).trimEnd()];
	return {
		before: `${c.length > n ? "…" : ""}${c.slice(-n).join("")}`,
		hit: o,
		after: `${l.slice(0, n).join("")}${l.length > n ? "…" : ""}`,
		index: a
	};
}
function DT(e, t, n, r = !1) {
	let i = n.trim().toLowerCase();
	if (!i) return null;
	if ((r ? t?.name ?? "" : e.name).toLowerCase().includes(i)) return { by: "name" };
	if (e.tags.some((e) => e.toLowerCase().includes(i))) return { by: "tag" };
	let a = t?.entries ? ET(nT(t.entries), n) : null;
	return a ? {
		by: "text",
		text: a
	} : null;
}
var OT = (e) => [e.sceneName || e.note.source || "未知地图"];
function kT(e, t, n, r) {
	let i = [];
	for (let a of e) {
		if (!a.origin || a.filed || a.folder) continue;
		let e = null, o = null, s = /^\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)"\]$/.exec(a.origin);
		s && (e = JSON.parse(`"${s[1]}"`), o = JSON.parse(`"${s[2]}"`));
		let c = t.find((t) => t.id === e) ?? null, l = {
			note: a,
			layer: c,
			featureId: o,
			sceneName: c ? n(c.scene) : ""
		}, u = [...r, OT].map((e) => e(l)).find((e) => e && e.length) ?? [];
		u.length && i.push({
			id: a.id,
			path: u.map((e) => e.trim()).filter(Boolean)
		});
	}
	return i;
}
function AT(e, t) {
	let n = null;
	for (let r = 0; r < t.length; r++) {
		let i = e.find((e) => e.parent === n && e.name === t[r]);
		if (!i) return {
			parent: n,
			missing: t.slice(r)
		};
		n = i.id;
	}
	return {
		parent: n,
		missing: []
	};
}
var jT = (e, t, n) => cT(e, t, (e) => Zw({
	...e,
	folder: n
}, { filed: !0 })), MT = (e) => V(e) ? Jw(e.pages).map((e, t) => V(e) && Yw(e._id) || `#${t}`) : [];
function NT(e, t, n, r) {
	let i = Jw(e), a = i.find((e) => V(e) && e._id === t);
	if (!V(a)) throw Error("笔记不存在");
	let o = MT(a);
	if (o.length !== n.length || o.some((e, t) => e !== n[t])) throw Error("这篇笔记的页已经变了，请重新打开再试");
	let s = o.filter((e) => !e.startsWith("#"));
	if (new Set(s).size !== s.length) throw Error("这篇笔记里有重复的页编号，不能自动补号");
	if (s.length === o.length) return {
		journal: i,
		map: {}
	};
	let c = new Set(s), l = {}, u = Jw(a.pages).map((e, t) => {
		if (!V(e) || Yw(e._id)) return e;
		let n = r();
		for (; c.has(n);) n = r();
		return c.add(n), l[`#${t}`] = n, {
			...e,
			_id: n
		};
	}), d = (e) => pS(e, (e) => (e.kind === "note" || e.kind === "heading") && e.note === t && e.page && l[e.page] ? {
		...e,
		page: l[e.page]
	} : void 0);
	return {
		journal: i.map((e) => {
			if (!V(e)) return e;
			let t = e === a, n = t ? u : Jw(e.pages), r = n.map((e) => {
				if (!V(e)) return e;
				let t = Xw(e), n = t.entries === void 0 ? void 0 : d(t.entries);
				return n === t.entries ? e : Zw(e, { entries: n });
			});
			return t || r.some((e, t) => e !== n[t]) ? {
				...e,
				pages: r
			} : e;
		}),
		map: l
	};
}
var PT = (e, t, n, r) => pT(e, t, n, (e) => ({
	...e,
	name: r
})), FT = (e, t, n) => cT(e, t, (e) => {
	let t = Zw(e, { secret: n || void 0 }), r = Jw(t.pages);
	return n || r.length !== 1 || !V(r[0]) || Xw(r[0]).secret !== !0 ? t : {
		...t,
		pages: [Zw(r[0], { secret: void 0 })]
	};
}), IT = (e, t, n, r) => pT(e, t, n, (e) => Zw(e, { secret: r || void 0 })), LT = (e) => !!e && typeof e == "object" && !Array.isArray(e), RT = (e) => typeof e == "string" ? e : "", zT = {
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
}, BT = {
	scene: "level",
	entry: "part"
};
function VT(e) {
	let t = HT(e);
	return t && t.kind !== "ext" ? WT(t) : null;
}
function HT(e) {
	if (!LT(e) || typeof e.kind != "string") return null;
	let t = zT[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = RT(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	let r = BT[e.kind], i = r ? RT(e[r]) : "";
	return i && (n[r] = i), n;
}
var UT = (e) => RT(e[BT[e.kind] ?? ""]) || null;
function WT(e) {
	let t = BT[e.kind];
	if (!t || !(t in e)) return e;
	let { [t]: n, ...r } = e;
	return r;
}
function H(e) {
	if (e.kind === "ext") return e.ext;
	let t = UT(e);
	return JSON.stringify([
		e.kind,
		...(zT[e.kind] ?? []).map((t) => e[t]),
		...t ? [t] : []
	]);
}
function GT(e, t) {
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
function KT(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function qT(e) {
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
	let i = zT[n], a = BT[n], o = i && a && r.length === i.length + 1 ? [...i, a] : i;
	return !o || o.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...o.map((e, t) => [e, r[t]])]);
}
// src/core/map/note-links.ts
var JT = (e) => !!e && typeof e == "object" && !Array.isArray(e), YT = (e) => typeof e == "string" ? e : "", XT = (e) => JSON.stringify([
	H(e.holder),
	e.note,
	e.page ?? null
]), ZT = (e) => JSON.stringify(e.type === "entity" ? [
	H(e.holder),
	"entity",
	H(e.to)
] : e.type === "asset" ? [
	H(e.holder),
	"asset",
	e.use,
	e.src
] : [
	H(e.holder),
	"url",
	e.url
]);
function QT(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!JT(r)) continue;
		let e = VT(r.holder), i = YT(r.note);
		if (!e || !i) continue;
		let a = YT(r.page), o = {
			holder: e,
			note: i,
			...a ? { page: a } : {}
		}, s = XT(o);
		t.has(s) || (t.add(s), n.push(o));
	}
	return n;
}
var $T = (e) => ({
	...YT(e.say) ? { say: YT(e.say) } : {},
	...e.secret === !0 ? { secret: !0 } : {}
}), eE = (e) => ({
	...YT(e.kind) ? { kind: YT(e.kind) } : {},
	...YT(e.text) ? { text: YT(e.text) } : {},
	...typeof e.fetchedAt == "number" ? { fetchedAt: e.fetchedAt } : {},
	...YT(e.status) ? { status: YT(e.status) } : {}
});
function tE(e) {
	if (!JT(e)) return null;
	let t = VT(e.holder);
	if (!t) {
		let t = e.type === "entity" ? HT(e.holder) : null, n = t?.kind === "ext" ? HT(e.to) : null;
		return t?.kind === "ext" && n && n.kind !== "ext" ? {
			holder: t,
			type: "entity",
			to: n,
			...$T(e)
		} : null;
	}
	let n = null;
	if (e.type === "entity") {
		let r = HT(e.to);
		r && (n = {
			holder: t,
			type: "entity",
			to: r,
			...$T(e)
		});
	} else if (e.type === "url") {
		let r = YT(e.url);
		/^https?:\/\//i.test(r) && (n = {
			holder: t,
			type: "url",
			url: r,
			...YT(e.title) ? { title: YT(e.title) } : {},
			...YT(e.id) ? { id: YT(e.id) } : {},
			...eE(e),
			...$T(e)
		});
	} else if (e.type === "asset") {
		let r = YT(e.src);
		(e.use === "reference" || e.use === "attachment") && (/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(r) || e.use === "reference" && /^https?:\/\//i.test(r)) && (n = {
			holder: t,
			type: "asset",
			src: r,
			use: e.use,
			...YT(e.name) ? { name: YT(e.name) } : {},
			...YT(e.mime) ? { mime: YT(e.mime) } : {},
			...$T(e)
		});
	}
	return n;
}
function nE(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		let e = tE(r);
		if (!e) continue;
		let i = ZT(e);
		t.has(i) || (t.add(i), n.push(e));
	}
	return n;
}
function rE(e, t, n) {
	let r = H(t), i = e.filter((e) => e.note === n && H(e.holder) === r);
	return i.length ? i.some((e) => !e.page) ? "whole" : i.map((e) => e.page) : null;
}
function iE(e, t, n, r) {
	let i = H(t), a = e.filter((e) => e.note !== n || H(e.holder) !== i);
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
function aE(e, t, n) {
	return e.filter((e) => KT(e.holder, n) === t);
}
function oE(e, t, n) {
	return e.flatMap((e) => KT(e.holder, n) === t ? [e] : e.type !== "entity" || e.to.kind === "ext" || KT(e.to, n) !== t ? [] : [e.holder.kind === "entry" || UT(e.to) ? e : {
		...e,
		holder: e.to,
		to: e.holder
	}]);
}
function sE(e, t) {
	return e.map((e) => ({
		...e,
		holder: GT(e.holder, t),
		note: t.notes?.get(e.note) ?? e.note
	}));
}
function cE(e, t) {
	return e.map((e) => ({
		...e,
		holder: GT(e.holder, t),
		...e.type === "entity" ? { to: GT(e.to, t) } : {}
	}));
}
function lE(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Set();
	for (let e of t) {
		let i = JSON.stringify([H(e.holder), e.note]);
		if (r.has(i) || (r.add(i), rE(n, e.holder, e.note) !== null)) continue;
		let a = rE(t, e.holder, e.note);
		n = iE(n, e.holder, e.note, a === null ? null : a);
	}
	return n;
}
var uE = (e) => e.type === "entity" ? JSON.stringify([H(e.holder), H(e.to)].sort()) : ZT(e);
function dE(e, t) {
	let n = [...e], r = new Map(e.map((e, t) => [uE(e), t]));
	for (let e of t) {
		let t = uE(e), i = r.get(t);
		if (i === void 0) {
			r.set(t, n.length), n.push(e);
			continue;
		}
		let a = n[i];
		(!a.say && e.say || !a.secret && e.secret) && (n[i] = {
			...a,
			...a.say ? {} : e.say ? { say: e.say } : {},
			...e.secret ? { secret: !0 } : {}
		});
	}
	return n;
}
// src/core/map/layer-scene.ts
var fE = (e) => !!e && typeof e == "object" && !Array.isArray(e), pE = (e, t) => `src.${e}.${encodeURIComponent(Yb(t))}.`;
function mE(e) {
	let t = (t) => Array.isArray(e[t]) ? e[t].filter(fE) : [], n = new Map(t("layers").map((e) => [String(e.id ?? e._id ?? ""), typeof e.scene == "string" ? e.scene : ""])), r = [];
	for (let e of t("sources")) for (let t of Array.isArray(e.uses) ? e.uses : []) fE(t) && typeof t.scene == "string" && r.push([pE(String(e.id ?? ""), t), t.scene]);
	return (e) => n.get(e) || r.find(([t]) => e.startsWith(t))?.[1] || null;
}
var hE = "table%3A%3A", gE = (e) => e.startsWith("src.") && e.split(".")[2] === hE, _E = "未分类", vE = "直接", yE = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function bE(e, t) {
	let n = e.meta?.folders, r = e.fields.category;
	if (n?.skip !== void 0) {
		let e = t.folder ?? [];
		return e.slice(n.skip).map((t, r) => ({
			id: e.slice(0, n.skip + r + 1).join(" / "),
			name: t
		}));
	}
	if (!r) return [];
	let i = yE(t.properties[r]), a = i !== null && n?.under && Object.hasOwn(n.under, i) ? n.under[i] : void 0, o = {
		id: i ?? "未分类",
		name: i ?? "未分类"
	};
	if (!a) return [o];
	let s = yE(t.properties[a]);
	return [o, {
		id: JSON.stringify([i, s ?? "未分类"]),
		name: s ?? "未分类"
	}];
}
function xE(e) {
	let t = [], n = [], r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = [...e.style?.categories ?? []].sort((e, t) => (e.order ?? 0) - (t.order ?? 0)), o = new Map(a.map((e) => [e.id, e])), s = (e, n, i) => {
		let a = r.get(e);
		if (a) return a;
		let s = i ? void 0 : o.get(e), c = s ?? i, l = {
			id: e,
			name: s?.name ?? n,
			parent: i,
			children: [],
			own: [],
			count: 0,
			...c?.color ? { color: c.color } : {},
			...c?.symbol ? { symbol: c.symbol } : {},
			...c?.symbolColor ? { symbolColor: c.symbolColor } : {}
		};
		return r.set(e, l), (i ? i.children : t).push(l), l;
	};
	if (e.fields.category && e.meta?.folders?.skip === void 0) for (let e of a) s(e.id, e.name, null);
	for (let t of e.features) {
		let r = null;
		for (let n of bE(e, t)) r = s(n.id, n.name, r);
		if (!r) n.push(t);
		else {
			r.own.push(t), i.set(t.id, r);
			for (let e = r; e; e = e.parent) e.count++;
		}
	}
	let c = [], l = (e) => {
		e.sort((e, t) => Number(SE(e)) - Number(SE(t)));
		for (let t of e) c.push(t), l(t.children);
	};
	return l(t), {
		top: t,
		loose: n,
		all: c,
		byId: r,
		at: i
	};
}
var SE = (e) => e.id === "未分类" || e.id.endsWith(`${JSON.stringify("未分类")}]`), CE = /* @__PURE__ */ new WeakMap();
function wE(e) {
	let t = CE.get(e);
	return t || (t = xE(e), CE.set(e, t)), t;
}
function TE(e, t) {
	let n = wE(e);
	return n.at.get(t.id) || bE(e, t).reduce((e, t) => n.byId.get(t.id) ?? {
		...t,
		parent: e,
		children: [],
		own: [],
		count: 0,
		...e?.color ? { color: e.color } : {}
	}, null);
}
function EE(e) {
	let t = [];
	for (let n = e; n; n = n.parent) t.unshift(n);
	return t;
}
var DE = (e) => EE(e).filter((e) => !SE(e)).map((e) => e.name).join(" › "), OE = (e) => [...e.own, ...e.children.flatMap(OE)];
function kE(e) {
	let t = e[0];
	if (!t) return 0;
	let n = 0;
	for (; n < t.length && e.every((e) => e[n] === t[n]);) n++;
	return n;
}
// src/core/map/wiki-text.ts
var AE = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]?/g, jE = (e) => e.includes("[[") ? e.replace(AE, (e, t, n) => n?.trim() || t.trim()) : e;
// node_modules/jsts/hasInterface.js
function U(e, t) {
	return e.interfaces_ && e.interfaces_.indexOf(t) > -1;
}
// node_modules/jsts/org/locationtech/jts/util/NumberUtil.js
var ME = class {
	static equalsWithTolerance(e, t, n) {
		return Math.abs(e - t) <= n;
	}
}, NE = class e extends Error {
	constructor(t) {
		super(t), this.name = Object.keys({ Exception: e })[0];
	}
	toString() {
		return this.message;
	}
}, W = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalArgumentException: e })[0];
	}
}, PE = class {
	constructor(e, t) {
		this.low = t || 0, this.high = e || 0;
	}
	static toBinaryString(e) {
		let t, n = "";
		for (t = 2147483648; t > 0; t >>>= 1) n += (e.high & t) === t ? "1" : "0";
		for (t = 2147483648; t > 0; t >>>= 1) n += (e.low & t) === t ? "1" : "0";
		return n;
	}
};
// node_modules/jsts/java/lang/Double.js
function G() {}
G.NaN = NaN, G.isNaN = (e) => Number.isNaN(e), G.isInfinite = (e) => !Number.isFinite(e), G.MAX_VALUE = Number.MAX_VALUE, G.POSITIVE_INFINITY = Infinity, G.NEGATIVE_INFINITY = -Infinity, typeof Float64Array == "function" && typeof Int32Array == "function" ? (function() {
	let e = 2146435072, t = /* @__PURE__ */ new Float64Array(1), n = new Int32Array(t.buffer);
	G.doubleToLongBits = function(r) {
		t[0] = r;
		let i = n[0] | 0, a = n[1] | 0;
		return (a & e) == e && a & 1048575 && i !== 0 && (i = 0, a = 2146959360), new PE(a, i);
	}, G.longBitsToDouble = function(e) {
		return n[0] = e.low, n[1] = e.high, t[0];
	};
})() : (function() {
	let e = 1023, t = Math.log2, n = Math.floor, r = Math.pow, i = (function() {
		for (let e = 53; e > 0; e--) {
			let i = r(2, e) - 1;
			if (n(t(i)) + 1 === e) return i;
		}
		return 0;
	})();
	G.doubleToLongBits = function(a) {
		let o, s, c, l, u, d, f, p, m;
		if (a < 0 || 1 / a == -Infinity ? (d = 1 << 31, a = -a) : d = 0, a === 0) return m = 0, p = d, new PE(p, m);
		if (a === Infinity) return m = 0, p = d | 2146435072, new PE(p, m);
		if (a !== a) return m = 0, p = 2146959360, new PE(p, m);
		if (l = 0, m = 0, o = n(a), o > 1) {
			if (o <= i) l = n(t(o)), l <= 20 ? (m = 0, p = o << 20 - l & 1048575) : (c = l - 20, s = r(2, c), m = o % s << 32 - c, p = o / s & 1048575);
			else for (c = o, m = 0; s = c / 2, c = n(s), c !== 0;) l++, m >>>= 1, m |= (p & 1) << 31, p >>>= 1, s !== c && (p |= 524288);
		}
		if (f = l + e, u = o === 0, o = a - o, l < 52 && o !== 0) for (c = 0;;) {
			if (s = o * 2, s >= 1 ? (o = s - 1, u ? (f--, u = !1) : (c <<= 1, c |= 1, l++)) : (o = s, u ? --f === 0 && (l++, u = !1) : (c <<= 1, l++)), l === 20) p |= c, c = 0;
			else if (l === 52) {
				m |= c;
				break;
			}
			if (s === 1) {
				l < 20 ? p |= c << 20 - l : l < 52 && (m |= c << 52 - l);
				break;
			}
		}
		return p |= f << 20, p |= d, new PE(p, m);
	}, G.longBitsToDouble = function(t) {
		let n, i, a, o, s = t.high, c = t.low, l = s & 1 << 31 ? -1 : 1;
		for (a = ((s & 2146435072) >> 20) - e, o = 0, i = 1 << 19, n = 1; n <= 20; n++) s & i && (o += r(2, -n)), i >>>= 1;
		for (i = 1 << 31, n = 21; n <= 52; n++) c & i && (o += r(2, -n)), i >>>= 1;
		if (a === -1023) {
			if (o === 0) return l * 0;
			a = -1022;
		} else if (a === 1024) return o === 0 ? l / 0 : NaN;
		else o += 1;
		return l * o * r(2, a);
	};
})();
// node_modules/jsts/java/lang/Comparable.js
function FE() {}
// node_modules/jsts/java/io/Serializable.js
function IE() {}
// node_modules/jsts/java/lang/RuntimeException.js
var LE = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ RuntimeException: e })[0];
	}
}, RE = class e extends LE {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length === 0) LE.constructor_.call(this);
		else if (arguments.length === 1) {
			let e = arguments[0];
			LE.constructor_.call(this, e);
		}
	}
}, zE = class e {
	static isTrue() {
		if (arguments.length === 1) {
			let t = arguments[0];
			e.isTrue(t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (!e) throw t === null ? new RE() : new RE(t);
		}
	}
	static shouldNeverReachHere() {
		if (arguments.length === 0) e.shouldNeverReachHere(null);
		else if (arguments.length === 1) {
			let e = arguments[0];
			throw new RE("Should never reach here" + (e === null ? "" : ": " + e));
		}
	}
	static equals() {
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.equals(t, n, null);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (!t.equals(e)) throw new RE("Expected " + e + " but encountered " + t + (n === null ? "" : ": " + n));
		}
	}
};
// node_modules/jsts/java/lang/Cloneable.js
function BE() {}
// node_modules/jsts/java/util/Comparator.js
function VE() {}
// node_modules/jsts/org/locationtech/jts/geom/Coordinate.js
var HE = /* @__PURE__ */ new ArrayBuffer(8), UE = new Float64Array(HE), WE = new Int32Array(HE), K = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.x = null, this.y = null, this.z = null, arguments.length === 0) e.constructor_.call(this, 0, 0);
		else if (arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t.x, t.y, t.getZ());
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, e.NULL_ORDINATE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.x = e, this.y = t, this.z = n;
		}
	}
	static hashCode(e) {
		return UE[0] = e, WE[0] ^ WE[1];
	}
	equals2D() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.x === e.x && this.y === e.y;
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return !(!ME.equalsWithTolerance(this.x, e.x, t) || !ME.equalsWithTolerance(this.y, e.y, t));
		}
	}
	setM(t) {
		throw new W("Invalid ordinate index: " + e.M);
	}
	equals3D(e) {
		return this.x === e.x && this.y === e.y && (this.getZ() === e.getZ() || G.isNaN(this.getZ()) && G.isNaN(e.getZ()));
	}
	setX(e) {
		this.x = e;
	}
	compareTo(e) {
		let t = e;
		return this.x < t.x ? -1 : this.x > t.x ? 1 : this.y < t.y ? -1 : +(this.y > t.y);
	}
	getX() {
		return this.x;
	}
	copy() {
		return new e(this);
	}
	toString() {
		return "(" + this.x + ", " + this.y + ", " + this.getZ() + ")";
	}
	distance3D(e) {
		let t = this.x - e.x, n = this.y - e.y, r = this.getZ() - e.getZ();
		return Math.sqrt(t * t + n * n + r * r);
	}
	getY() {
		return this.y;
	}
	getM() {
		return G.NaN;
	}
	setOrdinate(t, n) {
		switch (t) {
			case e.X:
				this.x = n;
				break;
			case e.Y:
				this.y = n;
				break;
			case e.Z:
				this.setZ(n);
				break;
			default: throw new W("Invalid ordinate index: " + t);
		}
	}
	getZ() {
		return this.z;
	}
	getOrdinate(t) {
		switch (t) {
			case e.X: return this.x;
			case e.Y: return this.y;
			case e.Z: return this.getZ();
		}
		throw new W("Invalid ordinate index: " + t);
	}
	equals(t) {
		return t instanceof e && this.equals2D(t);
	}
	equalInZ(e, t) {
		return ME.equalsWithTolerance(this.getZ(), e.getZ(), t);
	}
	setZ(e) {
		this.z = e;
	}
	clone() {
		try {
			return null;
		} catch (e) {
			if (e instanceof CloneNotSupportedException) return zE.shouldNeverReachHere("this shouldn't happen because this class is Cloneable"), null;
			throw e;
		}
	}
	setY(e) {
		this.y = e;
	}
	distance(e) {
		let t = this.x - e.x, n = this.y - e.y;
		return Math.sqrt(t * t + n * n);
	}
	hashCode() {
		let t = 17;
		return t = 37 * t + e.hashCode(this.x), t = 37 * t + e.hashCode(this.y), t;
	}
	setCoordinate(e) {
		this.x = e.x, this.y = e.y, this.z = e.getZ();
	}
	get interfaces_() {
		return [
			FE,
			BE,
			IE
		];
	}
};
K.DimensionalComparator = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._dimensionsToTest = 2, arguments.length === 0) e.constructor_.call(this, 2);
		else if (arguments.length === 1) {
			let e = arguments[0];
			if (e !== 2 && e !== 3) throw new W("only 2 or 3 dimensions may be specified");
			this._dimensionsToTest = e;
		}
	}
	static compare(e, t) {
		return e < t ? -1 : e > t ? 1 : G.isNaN(e) ? G.isNaN(t) ? 0 : -1 : +!!G.isNaN(t);
	}
	compare(t, n) {
		let r = e.compare(t.x, n.x);
		if (r !== 0) return r;
		let i = e.compare(t.y, n.y);
		return i === 0 ? this._dimensionsToTest <= 2 ? 0 : e.compare(t.getZ(), n.getZ()) : i;
	}
	get interfaces_() {
		return [VE];
	}
}, K.NULL_ORDINATE = G.NaN, K.X = 0, K.Y = 1, K.Z = 2, K.M = 3;
// node_modules/jsts/org/locationtech/jts/algorithm/Length.js
var GE = class {
	static ofLine(e) {
		let t = e.size();
		if (t <= 1) return 0;
		let n = 0, r = new K();
		e.getCoordinate(0, r);
		let i = r.x, a = r.y;
		for (let o = 1; o < t; o++) {
			e.getCoordinate(o, r);
			let t = r.x, s = r.y, c = t - i, l = s - a;
			n += Math.sqrt(c * c + l * l), i = t, a = s;
		}
		return n;
	}
}, KE = class {
	filter(e) {}
}, qE = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ UnsupportedOperationException: e })[0];
	}
}, JE = class {
	add() {}
	addAll() {}
	isEmpty() {}
	iterator() {}
	size() {}
	toArray() {}
	remove() {}
}, YE = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ IndexOutOfBoundsException: e })[0];
	}
}, XE = class extends JE {
	get() {}
	set() {}
	isEmpty() {}
}, ZE = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ NoSuchElementException: e })[0];
	}
}, QE = class extends XE {
	constructor(e) {
		super(), this.array = [], e instanceof JE && this.addAll(e);
	}
	get interfaces_() {
		return [XE, JE];
	}
	ensureCapacity() {}
	add(e) {
		return arguments.length === 1 ? this.array.push(e) : this.array.splice(arguments[0], 0, arguments[1]), !0;
	}
	clear() {
		this.array = [];
	}
	addAll(e) {
		for (let t of e) this.array.push(t);
	}
	set(e, t) {
		let n = this.array[e];
		return this.array[e] = t, n;
	}
	iterator() {
		return new $E(this);
	}
	get(e) {
		if (e < 0 || e >= this.size()) throw new YE();
		return this.array[e];
	}
	isEmpty() {
		return this.array.length === 0;
	}
	sort(e) {
		e ? this.array.sort((t, n) => e.compare(t, n)) : this.array.sort();
	}
	size() {
		return this.array.length;
	}
	toArray() {
		return this.array.slice();
	}
	remove(e) {
		for (let t = 0, n = this.array.length; t < n; t++) if (this.array[t] === e) return !!this.array.splice(t, 1);
		return !1;
	}
	[Symbol.iterator]() {
		return this.array.values();
	}
}, $E = class {
	constructor(e) {
		this.arrayList = e, this.position = 0;
	}
	next() {
		if (this.position === this.arrayList.size()) throw new ZE();
		return this.arrayList.get(this.position++);
	}
	hasNext() {
		return this.position < this.arrayList.size();
	}
	set(e) {
		return this.arrayList.set(this.position - 1, e);
	}
	remove() {
		this.arrayList.remove(this.arrayList.get(this.position));
	}
}, eD = class e extends QE {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length !== 0) {
			if (arguments.length === 1) {
				let e = arguments[0];
				this.ensureCapacity(e.length), this.add(e, !0);
			} else if (arguments.length === 2) {
				let e = arguments[0], t = arguments[1];
				this.ensureCapacity(e.length), this.add(e, t);
			}
		}
	}
	getCoordinate(e) {
		return this.get(e);
	}
	addAll() {
		if (arguments.length === 2 && typeof arguments[1] == "boolean" && U(arguments[0], JE)) {
			let e = arguments[0], t = arguments[1], n = !1;
			for (let r = e.iterator(); r.hasNext();) this.add(r.next(), t), n = !0;
			return n;
		}
		return super.addAll.apply(this, arguments);
	}
	clone() {
		let e = super.clone.call(this);
		for (let t = 0; t < this.size(); t++) e.add(t, this.get(t).clone());
		return e;
	}
	closeRing() {
		if (this.size() > 0) {
			let e = this.get(0).copy();
			this.add(e, !1);
		}
	}
	toCoordinateArray() {
		if (arguments.length === 0) return this.toArray(e.coordArrayType);
		if (arguments.length === 1) {
			if (arguments[0]) return this.toArray(e.coordArrayType);
			let t = this.size(), n = Array(t).fill(null);
			for (let e = 0; e < t; e++) n[e] = this.get(t - e - 1);
			return n;
		}
	}
	add() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return super.add.call(this, e);
		}
		if (arguments.length === 2) {
			if (arguments[0] instanceof Array && typeof arguments[1] == "boolean") {
				let e = arguments[0], t = arguments[1];
				return this.add(e, t, !0), !0;
			}
			if (arguments[0] instanceof K && typeof arguments[1] == "boolean") {
				let e = arguments[0];
				if (!arguments[1] && this.size() >= 1 && this.get(this.size() - 1).equals2D(e)) return null;
				super.add.call(this, e);
			} else if (arguments[0] instanceof Object && typeof arguments[1] == "boolean") {
				let e = arguments[0], t = arguments[1];
				return this.add(e, t), !0;
			}
		} else if (arguments.length === 3) {
			if (typeof arguments[2] == "boolean" && arguments[0] instanceof Array && typeof arguments[1] == "boolean") {
				let e = arguments[0], t = arguments[1];
				if (arguments[2]) for (let n = 0; n < e.length; n++) this.add(e[n], t);
				else for (let n = e.length - 1; n >= 0; n--) this.add(e[n], t);
				return !0;
			}
			if (typeof arguments[2] == "boolean" && Number.isInteger(arguments[0]) && arguments[1] instanceof K) {
				let e = arguments[0], t = arguments[1];
				if (!arguments[2]) {
					let n = this.size();
					if (n > 0 && (e > 0 && this.get(e - 1).equals2D(t) || e < n && this.get(e).equals2D(t))) return null;
				}
				super.add.call(this, e, t);
			}
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = 1;
			n > r && (i = -1);
			for (let a = n; a !== r; a += i) this.add(e[a], t);
			return !0;
		}
	}
};
eD.coordArrayType = [].fill(null);
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXY.js
var tD = class e extends K {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length === 0) K.constructor_.call(this);
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				K.constructor_.call(this, e.x, e.y);
			} else if (arguments[0] instanceof K) {
				let e = arguments[0];
				K.constructor_.call(this, e.x, e.y);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			K.constructor_.call(this, e, t, K.NULL_ORDINATE);
		}
	}
	setOrdinate(t, n) {
		switch (t) {
			case e.X:
				this.x = n;
				break;
			case e.Y:
				this.y = n;
				break;
			default: throw new W("Invalid ordinate index: " + t);
		}
	}
	setZ(e) {
		throw new W("CoordinateXY dimension 2 does not support z-ordinate");
	}
	copy() {
		return new e(this);
	}
	toString() {
		return "(" + this.x + ", " + this.y + ")";
	}
	setCoordinate(e) {
		this.x = e.x, this.y = e.y, this.z = e.getZ();
	}
	getZ() {
		return K.NULL_ORDINATE;
	}
	getOrdinate(t) {
		switch (t) {
			case e.X: return this.x;
			case e.Y: return this.y;
		}
		throw new W("Invalid ordinate index: " + t);
	}
};
tD.X = 0, tD.Y = 1, tD.Z = -1, tD.M = -1;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYM.js
var nD = class e extends K {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._m = null, arguments.length === 0) K.constructor_.call(this), this._m = 0;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				K.constructor_.call(this, e.x, e.y), this._m = e._m;
			} else if (arguments[0] instanceof K) {
				let e = arguments[0];
				K.constructor_.call(this, e.x, e.y), this._m = this.getM();
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			K.constructor_.call(this, e, t, K.NULL_ORDINATE), this._m = n;
		}
	}
	setM(e) {
		this._m = e;
	}
	setZ(e) {
		throw new W("CoordinateXY dimension 2 does not support z-ordinate");
	}
	copy() {
		return new e(this);
	}
	toString() {
		return "(" + this.x + ", " + this.y + " m=" + this.getM() + ")";
	}
	setCoordinate(e) {
		this.x = e.x, this.y = e.y, this.z = e.getZ(), this._m = e.getM();
	}
	getM() {
		return this._m;
	}
	setOrdinate(t, n) {
		switch (t) {
			case e.X:
				this.x = n;
				break;
			case e.Y:
				this.y = n;
				break;
			case e.M:
				this._m = n;
				break;
			default: throw new W("Invalid ordinate index: " + t);
		}
	}
	getZ() {
		return K.NULL_ORDINATE;
	}
	getOrdinate(t) {
		switch (t) {
			case e.X: return this.x;
			case e.Y: return this.y;
			case e.M: return this._m;
		}
		throw new W("Invalid ordinate index: " + t);
	}
};
nD.X = 0, nD.Y = 1, nD.Z = -1, nD.M = 2;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYZM.js
var rD = class e extends K {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._m = null, arguments.length === 0) K.constructor_.call(this), this._m = 0;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				K.constructor_.call(this, e), this._m = e._m;
			} else if (arguments[0] instanceof K) {
				let e = arguments[0];
				K.constructor_.call(this, e), this._m = this.getM();
			}
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			K.constructor_.call(this, e, t, n), this._m = r;
		}
	}
	setM(e) {
		this._m = e;
	}
	getOrdinate(e) {
		switch (e) {
			case K.X: return this.x;
			case K.Y: return this.y;
			case K.Z: return this.getZ();
			case K.M: return this.getM();
		}
		throw new W("Invalid ordinate index: " + e);
	}
	copy() {
		return new e(this);
	}
	toString() {
		return "(" + this.x + ", " + this.y + ", " + this.getZ() + " m=" + this.getM() + ")";
	}
	setCoordinate(e) {
		this.x = e.x, this.y = e.y, this.z = e.getZ(), this._m = e.getM();
	}
	getM() {
		return this._m;
	}
	setOrdinate(e, t) {
		switch (e) {
			case K.X:
				this.x = t;
				break;
			case K.Y:
				this.y = t;
				break;
			case K.Z:
				this.z = t;
				break;
			case K.M:
				this._m = t;
				break;
			default: throw new W("Invalid ordinate index: " + e);
		}
	}
}, iD = class e {
	static measures(e) {
		return e instanceof tD ? 0 : e instanceof nD || e instanceof rD ? 1 : (e instanceof K, 0);
	}
	static create() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.create(t, 0);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return e === 2 ? new tD() : e === 3 && t === 0 ? new K() : e === 3 && t === 1 ? new nD() : e === 4 && t === 1 ? new rD() : new K();
		}
	}
	static dimension(e) {
		return e instanceof tD ? 2 : e instanceof nD ? 3 : e instanceof rD ? 4 : (e instanceof K, 3);
	}
}, aD = class e {
	static log10(t) {
		let n = Math.log(t);
		return G.isInfinite(n) || G.isNaN(n) ? n : n / e.LOG_10;
	}
	static min(e, t, n, r) {
		let i = e;
		return t < i && (i = t), n < i && (i = n), r < i && (i = r), i;
	}
	static clamp() {
		if (typeof arguments[2] == "number" && typeof arguments[0] == "number" && typeof arguments[1] == "number" || Number.isInteger(arguments[2]) && Number.isInteger(arguments[0]) && Number.isInteger(arguments[1])) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			return e < t ? t : e > n ? n : e;
		}
	}
	static average(e, t) {
		return (e + t) / 2;
	}
	static wrap(e, t) {
		return e < 0 ? t - -e % t : e % t;
	}
	static max() {
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = e;
			return t > r && (r = t), n > r && (r = n), r;
		}
		if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = e;
			return t > i && (i = t), n > i && (i = n), r > i && (i = r), i;
		}
	}
};
aD.LOG_10 = Math.log(10);
// node_modules/jsts/java/lang/System.js
var oD = class {
	static arraycopy(e, t, n, r, i) {
		let a = 0;
		for (let o = t; o < t + i; o++) n[r + a] = e[o], a++;
	}
	static getProperty(e) {
		return { "line.separator": "\n" }[e];
	}
}, sD = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._minx = null, this._maxx = null, this._miny = null, this._maxy = null, arguments.length === 0) this.init();
		else if (arguments.length === 1) {
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				this.init(e.x, e.x, e.y, e.y);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this.init(e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.init(e.x, t.x, e.y, t.y);
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			this.init(e, t, n, r);
		}
	}
	static intersects() {
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			return n.x >= (e.x < t.x ? e.x : t.x) && n.x <= (e.x > t.x ? e.x : t.x) && n.y >= (e.y < t.y ? e.y : t.y) && n.y <= (e.y > t.y ? e.y : t.y);
		}
		if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = Math.min(n.x, r.x), a = Math.max(n.x, r.x), o = Math.min(e.x, t.x), s = Math.max(e.x, t.x);
			return !(o > a || s < i || (i = Math.min(n.y, r.y), a = Math.max(n.y, r.y), o = Math.min(e.y, t.y), s = Math.max(e.y, t.y), o > a) || s < i);
		}
	}
	getArea() {
		return this.getWidth() * this.getHeight();
	}
	getMinX() {
		return this._minx;
	}
	expandToInclude() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				this.expandToInclude(e.x, e.y);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				if (e.isNull()) return null;
				this.isNull() ? (this._minx = e.getMinX(), this._maxx = e.getMaxX(), this._miny = e.getMinY(), this._maxy = e.getMaxY()) : (e._minx < this._minx && (this._minx = e._minx), e._maxx > this._maxx && (this._maxx = e._maxx), e._miny < this._miny && (this._miny = e._miny), e._maxy > this._maxy && (this._maxy = e._maxy));
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.isNull() ? (this._minx = e, this._maxx = e, this._miny = t, this._maxy = t) : (e < this._minx && (this._minx = e), e > this._maxx && (this._maxx = e), t < this._miny && (this._miny = t), t > this._maxy && (this._maxy = t));
		}
	}
	compareTo(e) {
		let t = e;
		return this.isNull() ? t.isNull() ? 0 : -1 : t.isNull() ? 1 : this._minx < t._minx ? -1 : this._minx > t._minx ? 1 : this._miny < t._miny ? -1 : this._miny > t._miny ? 1 : this._maxx < t._maxx ? -1 : this._maxx > t._maxx ? 1 : this._maxy < t._maxy ? -1 : +(this._maxy > t._maxy);
	}
	translate(e, t) {
		if (this.isNull()) return null;
		this.init(this.getMinX() + e, this.getMaxX() + e, this.getMinY() + t, this.getMaxY() + t);
	}
	copy() {
		return new e(this);
	}
	expandBy() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.expandBy(e, e);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (this.isNull()) return null;
			this._minx -= e, this._maxx += e, this._miny -= t, this._maxy += t, (this._minx > this._maxx || this._miny > this._maxy) && this.setToNull();
		}
	}
	contains() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.covers(e);
			}
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				return this.covers(e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return this.covers(e, t);
		}
	}
	hashCode() {
		let e = 17;
		return e = 37 * e + K.hashCode(this._minx), e = 37 * e + K.hashCode(this._maxx), e = 37 * e + K.hashCode(this._miny), e = 37 * e + K.hashCode(this._maxy), e;
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		return this.isNull() ? n.isNull() : this._maxx === n.getMaxX() && this._maxy === n.getMaxY() && this._minx === n.getMinX() && this._miny === n.getMinY();
	}
	intersection(t) {
		if (this.isNull() || t.isNull() || !this.intersects(t)) return new e();
		let n = this._minx > t._minx ? this._minx : t._minx, r = this._miny > t._miny ? this._miny : t._miny, i = this._maxx < t._maxx ? this._maxx : t._maxx, a = this._maxy < t._maxy ? this._maxy : t._maxy;
		return new e(n, i, r, a);
	}
	isNull() {
		return this._maxx < this._minx;
	}
	getMaxX() {
		return this._maxx;
	}
	covers() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				return this.covers(e.x, e.y);
			}
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.isNull() || e.isNull() ? !1 : e.getMinX() >= this._minx && e.getMaxX() <= this._maxx && e.getMinY() >= this._miny && e.getMaxY() <= this._maxy;
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return !this.isNull() && e >= this._minx && e <= this._maxx && t >= this._miny && t <= this._maxy;
		}
	}
	intersects() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.isNull() || e.isNull() ? !1 : !(e._minx > this._maxx || e._maxx < this._minx || e._miny > this._maxy || e._maxy < this._miny);
			}
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				return this.intersects(e.x, e.y);
			}
		} else if (arguments.length === 2) {
			if (arguments[0] instanceof K && arguments[1] instanceof K) {
				let e = arguments[0], t = arguments[1];
				return !(this.isNull() || (e.x < t.x ? e.x : t.x) > this._maxx || (e.x > t.x ? e.x : t.x) < this._minx || (e.y < t.y ? e.y : t.y) > this._maxy || (e.y > t.y ? e.y : t.y) < this._miny);
			}
			if (typeof arguments[0] == "number" && typeof arguments[1] == "number") {
				let e = arguments[0], t = arguments[1];
				return !this.isNull() && !(e > this._maxx || e < this._minx || t > this._maxy || t < this._miny);
			}
		}
	}
	getMinY() {
		return this._miny;
	}
	getDiameter() {
		if (this.isNull()) return 0;
		let e = this.getWidth(), t = this.getHeight();
		return Math.sqrt(e * e + t * t);
	}
	minExtent() {
		if (this.isNull()) return 0;
		let e = this.getWidth(), t = this.getHeight();
		return e < t ? e : t;
	}
	getWidth() {
		return this.isNull() ? 0 : this._maxx - this._minx;
	}
	toString() {
		return "Env[" + this._minx + " : " + this._maxx + ", " + this._miny + " : " + this._maxy + "]";
	}
	setToNull() {
		this._minx = 0, this._maxx = -1, this._miny = 0, this._maxy = -1;
	}
	disjoint(e) {
		return this.isNull() || e.isNull() ? !0 : e._minx > this._maxx || e._maxx < this._minx || e._miny > this._maxy || e._maxy < this._miny;
	}
	getHeight() {
		return this.isNull() ? 0 : this._maxy - this._miny;
	}
	maxExtent() {
		if (this.isNull()) return 0;
		let e = this.getWidth(), t = this.getHeight();
		return e > t ? e : t;
	}
	centre() {
		return this.isNull() ? null : new K((this.getMinX() + this.getMaxX()) / 2, (this.getMinY() + this.getMaxY()) / 2);
	}
	init() {
		if (arguments.length === 0) this.setToNull();
		else if (arguments.length === 1) {
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				this.init(e.x, e.x, e.y, e.y);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this._minx = e._minx, this._maxx = e._maxx, this._miny = e._miny, this._maxy = e._maxy;
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.init(e.x, t.x, e.y, t.y);
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			e < t ? (this._minx = e, this._maxx = t) : (this._minx = t, this._maxx = e), n < r ? (this._miny = n, this._maxy = r) : (this._miny = r, this._maxy = n);
		}
	}
	getMaxY() {
		return this._maxy;
	}
	distance(e) {
		if (this.intersects(e)) return 0;
		let t = 0;
		this._maxx < e._minx ? t = e._minx - this._maxx : this._minx > e._maxx && (t = this._minx - e._maxx);
		let n = 0;
		return this._maxy < e._miny ? n = e._miny - this._maxy : this._miny > e._maxy && (n = this._miny - e._maxy), t === 0 ? n : n === 0 ? t : Math.sqrt(t * t + n * n);
	}
	get interfaces_() {
		return [FE, IE];
	}
}, cD = class e {
	static scroll(t, n) {
		let r = e.indexOf(n, t);
		if (r < 0) return null;
		let i = Array(t.length).fill(null);
		oD.arraycopy(t, r, i, 0, t.length - r), oD.arraycopy(t, 0, i, t.length - r, r), oD.arraycopy(i, 0, t, 0, t.length);
	}
	static removeRepeatedPoints(t) {
		return e.hasRepeatedPoints(t) ? new eD(t, !1).toCoordinateArray() : t;
	}
	static reverse(e) {
		let t = e.length - 1, n = Math.trunc(t / 2);
		for (let r = 0; r <= n; r++) {
			let n = e[r];
			e[r] = e[t - r], e[t - r] = n;
		}
	}
	static removeNull(e) {
		let t = 0;
		for (let n = 0; n < e.length; n++) e[n] !== null && t++;
		let n = Array(t).fill(null);
		if (t === 0) return n;
		let r = 0;
		for (let t = 0; t < e.length; t++) e[t] !== null && (n[r++] = e[t]);
		return n;
	}
	static copyDeep() {
		if (arguments.length === 1) {
			let e = arguments[0], t = Array(e.length).fill(null);
			for (let n = 0; n < e.length; n++) t[n] = e[n].copy();
			return t;
		}
		if (arguments.length === 5) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = arguments[4];
			for (let a = 0; a < i; a++) n[r + a] = e[t + a].copy();
		}
	}
	static isEqualReversed(e, t) {
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = t[e.length - n - 1];
			if (r.compareTo(i) !== 0) return !1;
		}
		return !0;
	}
	static envelope(e) {
		let t = new sD();
		for (let n = 0; n < e.length; n++) t.expandToInclude(e[n]);
		return t;
	}
	static extract(e, t, n) {
		t = aD.clamp(t, 0, e.length), n = aD.clamp(n, -1, e.length);
		let r = n - t + 1;
		n < 0 && (r = 0), t >= e.length && (r = 0), n < t && (r = 0);
		let i = Array(r).fill(null);
		if (r === 0) return i;
		let a = 0;
		for (let r = t; r <= n; r++) i[a++] = e[r];
		return i;
	}
	static isRing(e) {
		return !(e.length < 4 || !e[0].equals2D(e[e.length - 1]));
	}
	static ptNotInList(t, n) {
		for (let r = 0; r < t.length; r++) {
			let i = t[r];
			if (e.indexOf(i, n) < 0) return i;
		}
		return null;
	}
	static equals() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (e === t) return !0;
			if (e === null || t === null || e.length !== t.length) return !1;
			for (let n = 0; n < e.length; n++) if (!e[n].equals(t[n])) return !1;
			return !0;
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (e === t) return !0;
			if (e === null || t === null || e.length !== t.length) return !1;
			for (let r = 0; r < e.length; r++) if (n.compare(e[r], t[r]) !== 0) return !1;
			return !0;
		}
	}
	static intersection(e, t) {
		let n = new eD();
		for (let r = 0; r < e.length; r++) t.intersects(e[r]) && n.add(e[r], !0);
		return n.toCoordinateArray();
	}
	static measures(e) {
		if (e === null || e.length === 0) return 0;
		let t = 0;
		for (let n of e) t = Math.max(t, iD.measures(n));
		return t;
	}
	static hasRepeatedPoints(e) {
		for (let t = 1; t < e.length; t++) if (e[t - 1].equals(e[t])) return !0;
		return !1;
	}
	static toCoordinateArray(t) {
		return t.toArray(e.coordArrayType);
	}
	static dimension(e) {
		if (e === null || e.length === 0) return 3;
		let t = 0;
		for (let n of e) t = Math.max(t, iD.dimension(n));
		return t;
	}
	static atLeastNCoordinatesOrNothing(e, t) {
		return t.length >= e ? t : [];
	}
	static indexOf(e, t) {
		for (let n = 0; n < t.length; n++) if (e.equals(t[n])) return n;
		return -1;
	}
	static increasingDirection(e) {
		for (let t = 0; t < Math.trunc(e.length / 2); t++) {
			let n = e.length - 1 - t, r = e[t].compareTo(e[n]);
			if (r !== 0) return r;
		}
		return 1;
	}
	static compare(e, t) {
		let n = 0;
		for (; n < e.length && n < t.length;) {
			let r = e[n].compareTo(t[n]);
			if (r !== 0) return r;
			n++;
		}
		return n < t.length ? -1 : +(n < e.length);
	}
	static minCoordinate(e) {
		let t = null;
		for (let n = 0; n < e.length; n++) (t === null || t.compareTo(e[n]) > 0) && (t = e[n]);
		return t;
	}
}, lD = class {
	compare(e, t) {
		let n = e, r = t;
		return cD.compare(n, r);
	}
	get interfaces_() {
		return [VE];
	}
}, uD = class {
	compare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = cD.compare(n, r);
		return cD.isEqualReversed(n, r) ? 0 : i;
	}
	OLDcompare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = cD.increasingDirection(n), a = cD.increasingDirection(r), o = i > 0 ? 0 : n.length - 1, s = a > 0 ? 0 : n.length - 1;
		for (let e = 0; e < n.length; e++) {
			let e = n[o].compareTo(r[s]);
			if (e !== 0) return e;
			o += i, s += a;
		}
		return 0;
	}
	get interfaces_() {
		return [VE];
	}
};
cD.ForwardComparator = lD, cD.BidirectionalComparator = uD, cD.coordArrayType = [].fill(null);
// node_modules/jsts/java/lang/Character.js
var dD = class {
	static isWhitespace(e) {
		return e <= 32 && e >= 0 || e === 127;
	}
	static toUpperCase(e) {
		return e.toUpperCase();
	}
}, q = class e {
	static toDimensionSymbol(t) {
		switch (t) {
			case e.FALSE: return e.SYM_FALSE;
			case e.TRUE: return e.SYM_TRUE;
			case e.DONTCARE: return e.SYM_DONTCARE;
			case e.P: return e.SYM_P;
			case e.L: return e.SYM_L;
			case e.A: return e.SYM_A;
		}
		throw new W("Unknown dimension value: " + t);
	}
	static toDimensionValue(t) {
		switch (dD.toUpperCase(t)) {
			case e.SYM_FALSE: return e.FALSE;
			case e.SYM_TRUE: return e.TRUE;
			case e.SYM_DONTCARE: return e.DONTCARE;
			case e.SYM_P: return e.P;
			case e.SYM_L: return e.L;
			case e.SYM_A: return e.A;
		}
		throw new W("Unknown dimension symbol: " + t);
	}
};
q.P = 0, q.L = 1, q.A = 2, q.FALSE = -1, q.TRUE = -2, q.DONTCARE = -3, q.SYM_FALSE = "F", q.SYM_TRUE = "T", q.SYM_DONTCARE = "*", q.SYM_P = "0", q.SYM_L = "1", q.SYM_A = "2";
// node_modules/jsts/org/locationtech/jts/geom/Geometry.js
var J = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	isGeometryCollection() {
		return this.getTypeCode() === e.TYPECODE_GEOMETRYCOLLECTION;
	}
	getFactory() {
		return this._factory;
	}
	getGeometryN(e) {
		return this;
	}
	getArea() {
		return 0;
	}
	isRectangle() {
		return !1;
	}
	equalsExact(e) {
		return this === e || this.equalsExact(e, 0);
	}
	geometryChanged() {
		this.apply(e.geometryChangedFilter);
	}
	geometryChangedAction() {
		this._envelope = null;
	}
	equalsNorm(e) {
		return e !== null && this.norm().equalsExact(e.norm());
	}
	getLength() {
		return 0;
	}
	getNumGeometries() {
		return 1;
	}
	compareTo() {
		let e;
		if (arguments.length === 1) {
			let t = arguments[0];
			return e = t, this.getTypeCode() === e.getTypeCode() ? this.isEmpty() && e.isEmpty() ? 0 : this.isEmpty() ? -1 : e.isEmpty() ? 1 : this.compareToSameClass(t) : this.getTypeCode() - e.getTypeCode();
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return e = t, this.getTypeCode() === e.getTypeCode() ? this.isEmpty() && e.isEmpty() ? 0 : this.isEmpty() ? -1 : e.isEmpty() ? 1 : this.compareToSameClass(t, n) : this.getTypeCode() - e.getTypeCode();
		}
	}
	getUserData() {
		return this._userData;
	}
	getSRID() {
		return this._SRID;
	}
	getEnvelope() {
		return this.getFactory().toGeometry(this.getEnvelopeInternal());
	}
	static checkNotGeometryCollection(t) {
		if (t.getTypeCode() === e.TYPECODE_GEOMETRYCOLLECTION) throw new W("This method does not support GeometryCollection arguments");
	}
	equal(e, t, n) {
		return n === 0 ? e.equals(t) : e.distance(t) <= n;
	}
	norm() {
		let e = this.copy();
		return e.normalize(), e;
	}
	reverse() {
		let e = this.reverseInternal();
		return this.envelope != null && (e.envelope = this.envelope.copy()), e.setSRID(this.getSRID()), e;
	}
	copy() {
		let e = this.copyInternal();
		return e.envelope = this._envelope == null ? null : this._envelope.copy(), e._SRID = this._SRID, e._userData = this._userData, e;
	}
	getPrecisionModel() {
		return this._factory.getPrecisionModel();
	}
	getEnvelopeInternal() {
		return this._envelope === null && (this._envelope = this.computeEnvelopeInternal()), new sD(this._envelope);
	}
	setSRID(e) {
		this._SRID = e;
	}
	setUserData(e) {
		this._userData = e;
	}
	compare(e, t) {
		let n = e.iterator(), r = t.iterator();
		for (; n.hasNext() && r.hasNext();) {
			let e = n.next(), t = r.next(), i = e.compareTo(t);
			if (i !== 0) return i;
		}
		return n.hasNext() ? 1 : r.hasNext() ? -1 : 0;
	}
	hashCode() {
		return this.getEnvelopeInternal().hashCode();
	}
	isEquivalentClass(e) {
		return this.getTypeCode() == e.getTypeCode();
	}
	get interfaces_() {
		return [
			BE,
			FE,
			IE
		];
	}
	getClass() {
		return e;
	}
	static hasNonEmptyElements(e) {
		for (let t = 0; t < e.length; t++) if (!e[t].isEmpty()) return !0;
		return !1;
	}
	static hasNullElements(e) {
		for (let t = 0; t < e.length; t++) if (e[t] === null) return !0;
		return !1;
	}
};
J.constructor_ = function(e) {
	e && (this._envelope = null, this._userData = null, this._factory = e, this._SRID = e.getSRID());
}, J.TYPECODE_POINT = 0, J.TYPECODE_MULTIPOINT = 1, J.TYPECODE_LINESTRING = 2, J.TYPECODE_LINEARRING = 3, J.TYPECODE_MULTILINESTRING = 4, J.TYPECODE_POLYGON = 5, J.TYPECODE_MULTIPOLYGON = 6, J.TYPECODE_GEOMETRYCOLLECTION = 7, J.TYPENAME_POINT = "Point", J.TYPENAME_MULTIPOINT = "MultiPoint", J.TYPENAME_LINESTRING = "LineString", J.TYPENAME_LINEARRING = "LinearRing", J.TYPENAME_MULTILINESTRING = "MultiLineString", J.TYPENAME_POLYGON = "Polygon", J.TYPENAME_MULTIPOLYGON = "MultiPolygon", J.TYPENAME_GEOMETRYCOLLECTION = "GeometryCollection", J.geometryChangedFilter = {
	get interfaces_() {
		return [KE];
	},
	filter(e) {
		e.geometryChangedAction();
	}
};
// node_modules/jsts/org/locationtech/jts/geom/CoordinateFilter.js
var fD = class {
	filter(e) {}
}, pD = class {}, Y = class {
	getCoordinate() {
		arguments.length === 1 ? arguments[0] : arguments.length === 2 && (arguments[0], arguments[1]);
	}
	getCoordinateCopy(e) {}
	createCoordinate() {}
	getDimension() {}
	hasM() {
		return this.getMeasures() > 0;
	}
	getX(e) {}
	hasZ() {
		return this.getDimension() - this.getMeasures() > 2;
	}
	getMeasures() {
		return 0;
	}
	expandEnvelope(e) {}
	copy() {}
	getY(e) {}
	toCoordinateArray() {}
	getM(e) {
		if (this.hasM()) {
			let t = this.getDimension() - this.getMeasures();
			return this.getOrdinate(e, t);
		}
		return G.NaN;
	}
	setOrdinate(e, t, n) {}
	getZ(e) {
		return this.hasZ() ? this.getOrdinate(e, 2) : G.NaN;
	}
	size() {}
	getOrdinate(e, t) {}
	get interfaces_() {
		return [BE];
	}
};
Y.X = 0, Y.Y = 1, Y.Z = 2, Y.M = 3;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequences.js
var mD = class e {
	static scroll() {
		if (arguments.length === 2) {
			if (U(arguments[0], Y) && Number.isInteger(arguments[1])) {
				let t = arguments[0], n = arguments[1];
				e.scroll(t, n, e.isRing(t));
			} else if (U(arguments[0], Y) && arguments[1] instanceof K) {
				let t = arguments[0], n = arguments[1], r = e.indexOf(n, t);
				if (r <= 0) return null;
				e.scroll(t, r);
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (t <= 0) return null;
			let r = e.copy(), i = n ? e.size() - 1 : e.size();
			for (let n = 0; n < i; n++) for (let a = 0; a < e.getDimension(); a++) e.setOrdinate(n, a, r.getOrdinate((t + n) % i, a));
			if (n) for (let t = 0; t < e.getDimension(); t++) e.setOrdinate(i, t, e.getOrdinate(0, t));
		}
	}
	static isEqual(e, t) {
		let n = e.size();
		if (n !== t.size()) return !1;
		let r = Math.min(e.getDimension(), t.getDimension());
		for (let i = 0; i < n; i++) for (let n = 0; n < r; n++) {
			let r = e.getOrdinate(i, n), a = t.getOrdinate(i, n);
			if (e.getOrdinate(i, n) !== t.getOrdinate(i, n) && !(G.isNaN(r) && G.isNaN(a))) return !1;
		}
		return !0;
	}
	static minCoordinateIndex() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.minCoordinateIndex(t, 0, t.size() - 1);
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = -1, i = null;
			for (let a = t; a <= n; a++) {
				let t = e.getCoordinate(a);
				(i === null || i.compareTo(t) > 0) && (i = t, r = a);
			}
			return r;
		}
	}
	static extend(t, n, r) {
		let i = t.create(r, n.getDimension()), a = n.size();
		if (e.copy(n, 0, i, 0, a), a > 0) for (let t = a; t < r; t++) e.copy(n, a - 1, i, t, 1);
		return i;
	}
	static reverse(t) {
		let n = t.size() - 1, r = Math.trunc(n / 2);
		for (let i = 0; i <= r; i++) e.swap(t, i, n - i);
	}
	static ensureValidRing(t, n) {
		let r = n.size();
		return r === 0 ? n : r <= 3 ? e.createClosedRing(t, n, 4) : n.getOrdinate(0, Y.X) === n.getOrdinate(r - 1, Y.X) && n.getOrdinate(0, Y.Y) === n.getOrdinate(r - 1, Y.Y) ? n : e.createClosedRing(t, n, r + 1);
	}
	static minCoordinate(e) {
		let t = null;
		for (let n = 0; n < e.size(); n++) {
			let r = e.getCoordinate(n);
			(t === null || t.compareTo(r) > 0) && (t = r);
		}
		return t;
	}
	static copyCoord(e, t, n, r) {
		let i = Math.min(e.getDimension(), n.getDimension());
		for (let a = 0; a < i; a++) n.setOrdinate(r, a, e.getOrdinate(t, a));
	}
	static isRing(e) {
		let t = e.size();
		return t === 0 ? !0 : t <= 3 ? !1 : e.getOrdinate(0, Y.X) === e.getOrdinate(t - 1, Y.X) && e.getOrdinate(0, Y.Y) === e.getOrdinate(t - 1, Y.Y);
	}
	static swap(e, t, n) {
		if (t === n) return null;
		for (let r = 0; r < e.getDimension(); r++) {
			let i = e.getOrdinate(t, r);
			e.setOrdinate(t, r, e.getOrdinate(n, r)), e.setOrdinate(n, r, i);
		}
	}
	static copy(t, n, r, i, a) {
		for (let o = 0; o < a; o++) e.copyCoord(t, n + o, r, i + o);
	}
	static indexOf(e, t) {
		for (let n = 0; n < t.size(); n++) if (e.x === t.getOrdinate(n, Y.X) && e.y === t.getOrdinate(n, Y.Y)) return n;
		return -1;
	}
	static createClosedRing(t, n, r) {
		let i = t.create(r, n.getDimension()), a = n.size();
		e.copy(n, 0, i, 0, a);
		for (let t = a; t < r; t++) e.copy(n, 0, i, t, 1);
		return i;
	}
}, hD = class {
	filter(e) {}
}, gD = class {
	filter(e, t) {}
	isGeometryChanged() {}
	isDone() {}
}, _D = class e extends J {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._points = null, arguments.length !== 0 && arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			J.constructor_.call(this, t), this.init(e);
		}
	}
	computeEnvelopeInternal() {
		return this.isEmpty() ? new sD() : this._points.expandEnvelope(new sD());
	}
	isRing() {
		return this.isClosed() && cD.isRing(this.getCoordinates());
	}
	getCoordinates() {
		return this._points.toCoordinateArray();
	}
	copyInternal() {
		return new e(this._points.copy(), this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			if (!this.isEquivalentClass(e)) return !1;
			let n = e;
			if (this._points.size() !== n._points.size()) return !1;
			for (let e = 0; e < this._points.size(); e++) if (!this.equal(this._points.getCoordinate(e), n._points.getCoordinate(e), t)) return !1;
			return !0;
		}
		return super.equalsExact.apply(this, arguments);
	}
	isClosed() {
		return !this.isEmpty() && this.getCoordinateN(0).equals2D(this.getCoordinateN(this.getNumPoints() - 1));
	}
	reverseInternal() {
		let e = this._points.copy();
		return mD.reverse(e), this.getFactory().createLineString(e);
	}
	getEndPoint() {
		return this.isEmpty() ? null : this.getPointN(this.getNumPoints() - 1);
	}
	getTypeCode() {
		return J.TYPECODE_LINESTRING;
	}
	getDimension() {
		return 1;
	}
	getBoundary() {
		throw new qE();
	}
	isEquivalentClass(t) {
		return t instanceof e;
	}
	getCoordinateSequence() {
		return this._points;
	}
	getPointN(e) {
		return this.getFactory().createPoint(this._points.getCoordinate(e));
	}
	normalize() {
		for (let e = 0; e < Math.trunc(this._points.size() / 2); e++) {
			let t = this._points.size() - 1 - e;
			if (!this._points.getCoordinate(e).equals(this._points.getCoordinate(t))) {
				if (this._points.getCoordinate(e).compareTo(this._points.getCoordinate(t)) > 0) {
					let e = this._points.copy();
					mD.reverse(e), this._points = e;
				}
				return null;
			}
		}
	}
	getCoordinate() {
		return this.isEmpty() ? null : this._points.getCoordinate(0);
	}
	getBoundaryDimension() {
		return this.isClosed() ? q.FALSE : 0;
	}
	getLength() {
		return GE.ofLine(this._points);
	}
	getNumPoints() {
		return this._points.size();
	}
	compareToSameClass() {
		if (arguments.length === 1) {
			let e = arguments[0], t = 0, n = 0;
			for (; t < this._points.size() && n < e._points.size();) {
				let r = this._points.getCoordinate(t).compareTo(e._points.getCoordinate(n));
				if (r !== 0) return r;
				t++, n++;
			}
			return t < this._points.size() ? 1 : n < e._points.size() ? -1 : 0;
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = e;
			return t.compare(this._points, n._points);
		}
	}
	apply() {
		if (U(arguments[0], fD)) {
			let e = arguments[0];
			for (let t = 0; t < this._points.size(); t++) e.filter(this._points.getCoordinate(t));
		} else if (U(arguments[0], gD)) {
			let e = arguments[0];
			if (this._points.size() === 0) return null;
			for (let t = 0; t < this._points.size() && (e.filter(this._points, t), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else (U(arguments[0], hD) || U(arguments[0], KE)) && arguments[0].filter(this);
	}
	getCoordinateN(e) {
		return this._points.getCoordinate(e);
	}
	getGeometryType() {
		return J.TYPENAME_LINESTRING;
	}
	isEmpty() {
		return this._points.size() === 0;
	}
	init(e) {
		if (e === null && (e = this.getFactory().getCoordinateSequenceFactory().create([])), e.size() === 1) throw new W("Invalid number of points in LineString (found " + e.size() + " - must be 0 or >= 2)");
		this._points = e;
	}
	isCoordinate(e) {
		for (let t = 0; t < this._points.size(); t++) if (this._points.getCoordinate(t).equals(e)) return !0;
		return !1;
	}
	getStartPoint() {
		return this.isEmpty() ? null : this.getPointN(0);
	}
	get interfaces_() {
		return [pD];
	}
}, vD = class e extends _D {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		_D.constructor_.call(this, e, t), this.validateConstruction();
	}
	copyInternal() {
		return new e(this._points.copy(), this._factory);
	}
	getBoundaryDimension() {
		return q.FALSE;
	}
	isClosed() {
		return this.isEmpty() ? !0 : super.isClosed.call(this);
	}
	reverseInternal() {
		let e = this._points.copy();
		return mD.reverse(e), this.getFactory().createLinearRing(e);
	}
	getTypeCode() {
		return J.TYPECODE_LINEARRING;
	}
	validateConstruction() {
		if (!this.isEmpty() && !super.isClosed.call(this)) throw new W("Points of LinearRing do not form a closed linestring");
		if (this.getCoordinateSequence().size() >= 1 && this.getCoordinateSequence().size() < e.MINIMUM_VALID_SIZE) throw new W("Invalid number of points in LinearRing (found " + this.getCoordinateSequence().size() + " - must be 0 or >= 4)");
	}
	getGeometryType() {
		return J.TYPENAME_LINEARRING;
	}
};
vD.MINIMUM_VALID_SIZE = 4;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequenceFactory.js
var yD = class {
	create() {
		if (arguments.length === 1) (arguments[0] instanceof Array || U(arguments[0], Y)) && arguments[0];
		else if (arguments.length === 2) arguments[0], arguments[1];
		else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1];
			return arguments[2], this.create(e, t);
		}
	}
}, bD = class {
	constructor(e) {
		this.str = e;
	}
	append(e) {
		this.str += e;
	}
	setCharAt(e, t) {
		this.str = this.str.substr(0, e) + t + this.str.substr(e + 1);
	}
	toString() {
		return this.str;
	}
}, xD = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._dimension = 3, this._measures = 0, this._coordinates = null, arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let t = arguments[0];
				e.constructor_.call(this, t, cD.dimension(t), cD.measures(t));
			} else if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this._coordinates = Array(e).fill(null);
				for (let t = 0; t < e; t++) this._coordinates[t] = new K();
			} else if (U(arguments[0], Y)) {
				let e = arguments[0];
				if (e === null) return this._coordinates = [].fill(null), null;
				this._dimension = e.getDimension(), this._measures = e.getMeasures(), this._coordinates = Array(e.size()).fill(null);
				for (let t = 0; t < this._coordinates.length; t++) this._coordinates[t] = e.getCoordinateCopy(t);
			}
		} else if (arguments.length === 2) {
			if (arguments[0] instanceof Array && Number.isInteger(arguments[1])) {
				let t = arguments[0], n = arguments[1];
				e.constructor_.call(this, t, n, cD.measures(t));
			} else if (Number.isInteger(arguments[0]) && Number.isInteger(arguments[1])) {
				let e = arguments[0], t = arguments[1];
				this._coordinates = Array(e).fill(null), this._dimension = t;
				for (let n = 0; n < e; n++) this._coordinates[n] = iD.create(t);
			}
		} else if (arguments.length === 3) {
			if (Number.isInteger(arguments[2]) && arguments[0] instanceof Array && Number.isInteger(arguments[1])) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				this._dimension = t, this._measures = n, this._coordinates = e === null ? [].fill(null) : e;
			} else if (Number.isInteger(arguments[2]) && Number.isInteger(arguments[0]) && Number.isInteger(arguments[1])) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				this._coordinates = Array(e).fill(null), this._dimension = t, this._measures = n;
				for (let t = 0; t < e; t++) this._coordinates[t] = this.createCoordinate();
			}
		}
	}
	getCoordinate() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this._coordinates[e];
		}
		if (arguments.length === 2) {
			let e = arguments[0];
			arguments[1].setCoordinate(this._coordinates[e]);
		}
	}
	getCoordinateCopy(e) {
		let t = this.createCoordinate();
		return t.setCoordinate(this._coordinates[e]), t;
	}
	createCoordinate() {
		return iD.create(this.getDimension(), this.getMeasures());
	}
	getDimension() {
		return this._dimension;
	}
	getX(e) {
		return this._coordinates[e].x;
	}
	getMeasures() {
		return this._measures;
	}
	expandEnvelope(e) {
		for (let t = 0; t < this._coordinates.length; t++) e.expandToInclude(this._coordinates[t]);
		return e;
	}
	copy() {
		let t = Array(this.size()).fill(null);
		for (let e = 0; e < this._coordinates.length; e++) {
			let n = this.createCoordinate();
			n.setCoordinate(this._coordinates[e]), t[e] = n;
		}
		return new e(t, this._dimension, this._measures);
	}
	toString() {
		if (this._coordinates.length > 0) {
			let e = new bD(17 * this._coordinates.length);
			e.append("("), e.append(this._coordinates[0]);
			for (let t = 1; t < this._coordinates.length; t++) e.append(", "), e.append(this._coordinates[t]);
			return e.append(")"), e.toString();
		}
		return "()";
	}
	getY(e) {
		return this._coordinates[e].y;
	}
	toCoordinateArray() {
		return this._coordinates;
	}
	getM(e) {
		return this.hasM() ? this._coordinates[e].getM() : G.NaN;
	}
	setOrdinate(e, t, n) {
		switch (t) {
			case Y.X:
				this._coordinates[e].x = n;
				break;
			case Y.Y:
				this._coordinates[e].y = n;
				break;
			default: this._coordinates[e].setOrdinate(t, n);
		}
	}
	getZ(e) {
		return this.hasZ() ? this._coordinates[e].getZ() : G.NaN;
	}
	size() {
		return this._coordinates.length;
	}
	getOrdinate(e, t) {
		switch (t) {
			case Y.X: return this._coordinates[e].x;
			case Y.Y: return this._coordinates[e].y;
			default: return this._coordinates[e].getOrdinate(t);
		}
	}
	get interfaces_() {
		return [Y, IE];
	}
}, SD = class e {
	static instance() {
		return e.instanceObject;
	}
	readResolve() {
		return e.instance();
	}
	create() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return new xD(e);
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				return new xD(e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return t > 3 && (t = 3), t < 2 && (t = 2), new xD(e, t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = t - n;
			return n > 1 && (n = 1), r > 3 && (r = 3), r < 2 && (r = 2), new xD(e, r + n, n);
		}
	}
	get interfaces_() {
		return [yD, IE];
	}
};
SD.instanceObject = new SD();
// node_modules/jsts/java/util/Set.js
var CD = class extends JE {
	contains() {}
}, wD = class extends CD {}, TD = class extends wD {
	constructor(e) {
		super(), this.array = [], e instanceof JE && this.addAll(e);
	}
	contains(e) {
		for (let t of this.array) if (t.compareTo(e) === 0) return !0;
		return !1;
	}
	add(e) {
		if (this.contains(e)) return !1;
		for (let t = 0, n = this.array.length; t < n; t++) if (this.array[t].compareTo(e) === 1) return !!this.array.splice(t, 0, e);
		return this.array.push(e), !0;
	}
	addAll(e) {
		for (let t of e) this.add(t);
		return !0;
	}
	remove() {
		throw new qE();
	}
	size() {
		return this.array.length;
	}
	isEmpty() {
		return this.array.length === 0;
	}
	toArray() {
		return this.array.slice();
	}
	iterator() {
		return new ED(this.array);
	}
}, ED = class {
	constructor(e) {
		this.array = e, this.position = 0;
	}
	next() {
		if (this.position === this.array.length) throw new ZE();
		return this.array[this.position++];
	}
	hasNext() {
		return this.position < this.array.length;
	}
	remove() {
		throw new qE();
	}
}, DD = class {
	static sort() {
		let e = arguments[0];
		if (arguments.length === 1) e.sort((e, t) => e.compareTo(t));
		else if (arguments.length === 2) e.sort((e, t) => arguments[1].compare(e, t));
		else if (arguments.length === 3) {
			let t = e.slice(arguments[1], arguments[2]);
			t.sort();
			let n = e.slice(0, arguments[1]).concat(t, e.slice(arguments[2], e.length));
			e.splice(0, e.length);
			for (let t of n) e.push(t);
		} else if (arguments.length === 4) {
			let t = e.slice(arguments[1], arguments[2]);
			t.sort((e, t) => arguments[3].compare(e, t));
			let n = e.slice(0, arguments[1]).concat(t, e.slice(arguments[2], e.length));
			e.splice(0, e.length);
			for (let t of n) e.push(t);
		}
	}
	static asList(e) {
		let t = new QE();
		for (let n of e) t.add(n);
		return t;
	}
	static copyOf(e, t) {
		return e.slice(0, t);
	}
}, OD = class e extends J {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._geometries = null, arguments.length !== 0 && arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (J.constructor_.call(this, t), e === null && (e = []), J.hasNullElements(e)) throw new W("geometries must not contain null elements");
			this._geometries = e;
		}
	}
	computeEnvelopeInternal() {
		let e = new sD();
		for (let t = 0; t < this._geometries.length; t++) e.expandToInclude(this._geometries[t].getEnvelopeInternal());
		return e;
	}
	getGeometryN(e) {
		return this._geometries[e];
	}
	getCoordinates() {
		let e = Array(this.getNumPoints()).fill(null), t = -1;
		for (let n = 0; n < this._geometries.length; n++) {
			let r = this._geometries[n].getCoordinates();
			for (let n = 0; n < r.length; n++) t++, e[t] = r[n];
		}
		return e;
	}
	getArea() {
		let e = 0;
		for (let t = 0; t < this._geometries.length; t++) e += this._geometries[t].getArea();
		return e;
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			if (!this.isEquivalentClass(e)) return !1;
			let n = e;
			if (this._geometries.length !== n._geometries.length) return !1;
			for (let e = 0; e < this._geometries.length; e++) if (!this._geometries[e].equalsExact(n._geometries[e], t)) return !1;
			return !0;
		}
		return super.equalsExact.apply(this, arguments);
	}
	reverseInternal() {
		let e = this._geometries.length, t = new QE(e);
		for (let n = 0; n < e; n++) t.add(this._geometries[n].reverse());
		return this.getFactory().buildGeometry(t);
	}
	getTypeCode() {
		return J.TYPECODE_GEOMETRYCOLLECTION;
	}
	getDimension() {
		let e = q.FALSE;
		for (let t = 0; t < this._geometries.length; t++) e = Math.max(e, this._geometries[t].getDimension());
		return e;
	}
	getNumGeometries() {
		return this._geometries.length;
	}
	getBoundary() {
		return J.checkNotGeometryCollection(this), zE.shouldNeverReachHere(), null;
	}
	getGeometryType() {
		return J.TYPENAME_GEOMETRYCOLLECTION;
	}
	isEmpty() {
		for (let e = 0; e < this._geometries.length; e++) if (!this._geometries[e].isEmpty()) return !1;
		return !0;
	}
	normalize() {
		for (let e = 0; e < this._geometries.length; e++) this._geometries[e].normalize();
		DD.sort(this._geometries);
	}
	getCoordinate() {
		return this.isEmpty() ? null : this._geometries[0].getCoordinate();
	}
	getBoundaryDimension() {
		let e = q.FALSE;
		for (let t = 0; t < this._geometries.length; t++) e = Math.max(e, this._geometries[t].getBoundaryDimension());
		return e;
	}
	getLength() {
		let e = 0;
		for (let t = 0; t < this._geometries.length; t++) e += this._geometries[t].getLength();
		return e;
	}
	getNumPoints() {
		let e = 0;
		for (let t = 0; t < this._geometries.length; t++) e += this._geometries[t].getNumPoints();
		return e;
	}
	compareToSameClass() {
		if (arguments.length === 1) {
			let e = arguments[0], t = new TD(DD.asList(this._geometries)), n = new TD(DD.asList(e._geometries));
			return this.compare(t, n);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = e, r = this.getNumGeometries(), i = n.getNumGeometries(), a = 0;
			for (; a < r && a < i;) {
				let e = this.getGeometryN(a), r = n.getGeometryN(a), i = e.compareToSameClass(r, t);
				if (i !== 0) return i;
				a++;
			}
			return a < r ? 1 : a < i ? -1 : 0;
		}
	}
	apply() {
		if (U(arguments[0], fD)) {
			let e = arguments[0];
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (U(arguments[0], gD)) {
			let e = arguments[0];
			if (this._geometries.length === 0) return null;
			for (let t = 0; t < this._geometries.length && (this._geometries[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (U(arguments[0], hD)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (U(arguments[0], KE)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		}
	}
}, kD = class {}, AD = class e extends OD {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		OD.constructor_.call(this, e, t);
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getBoundaryDimension() {
		return 1;
	}
	getTypeCode() {
		return J.TYPECODE_MULTIPOLYGON;
	}
	getDimension() {
		return 2;
	}
	getBoundary() {
		if (this.isEmpty()) return this.getFactory().createMultiLineString();
		let e = new QE();
		for (let t = 0; t < this._geometries.length; t++) {
			let n = this._geometries[t].getBoundary();
			for (let t = 0; t < n.getNumGeometries(); t++) e.add(n.getGeometryN(t));
		}
		let t = Array(e.size()).fill(null);
		return this.getFactory().createMultiLineString(e.toArray(t));
	}
	getGeometryType() {
		return J.TYPENAME_MULTIPOLYGON;
	}
	get interfaces_() {
		return [kD];
	}
}, jD = class {
	get() {}
	put() {}
	size() {}
	values() {}
	entrySet() {}
}, MD = class extends CD {
	constructor(e) {
		super(), this.map = /* @__PURE__ */ new Map(), e instanceof JE && this.addAll(e);
	}
	contains(e) {
		let t = e.hashCode ? e.hashCode() : e;
		return !!this.map.has(t);
	}
	add(e) {
		let t = e.hashCode ? e.hashCode() : e;
		return !this.map.has(t) && !!this.map.set(t, e);
	}
	addAll(e) {
		for (let t of e) this.add(t);
		return !0;
	}
	remove() {
		throw new qE();
	}
	size() {
		return this.map.size;
	}
	isEmpty() {
		return this.map.size === 0;
	}
	toArray() {
		return Array.from(this.map.values());
	}
	iterator() {
		return new ND(this.map);
	}
	[Symbol.iterator]() {
		return this.map;
	}
}, ND = class {
	constructor(e) {
		this.iterator = e.values();
		let { done: t, value: n } = this.iterator.next();
		this.done = t, this.value = n;
	}
	next() {
		if (this.done) throw new ZE();
		let e = this.value, { done: t, value: n } = this.iterator.next();
		return this.done = t, this.value = n, e;
	}
	hasNext() {
		return !this.done;
	}
	remove() {
		throw new qE();
	}
}, PD = class extends jD {
	constructor() {
		super(), this.map = /* @__PURE__ */ new Map();
	}
	get(e) {
		return this.map.get(e) || null;
	}
	put(e, t) {
		return this.map.set(e, t), t;
	}
	values() {
		let e = new QE(), t = this.map.values(), n = t.next();
		for (; !n.done;) e.add(n.value), n = t.next();
		return e;
	}
	entrySet() {
		let e = new MD();
		return this.map.entries().forEach((t) => e.add(t)), e;
	}
	size() {
		return this.map.size();
	}
}, FD = class e {
	constructor(e) {
		this.value = e;
	}
	intValue() {
		return this.value;
	}
	compareTo(e) {
		return this.value < e ? -1 : +(this.value > e);
	}
	static compare(e, t) {
		return e < t ? -1 : +(e > t);
	}
	static isNan(e) {
		return Number.isNaN(e);
	}
	static valueOf(t) {
		return new e(t);
	}
}, ID = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._modelType = null, this._scale = null, arguments.length === 0) this._modelType = e.FLOATING;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof LD) {
				let t = arguments[0];
				this._modelType = t, t === e.FIXED && this.setScale(1);
			} else if (typeof arguments[0] == "number") {
				let t = arguments[0];
				this._modelType = e.FIXED, this.setScale(t);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this._modelType = e._modelType, this._scale = e._scale;
			}
		}
	}
	static mostPrecise(e, t) {
		return e.compareTo(t) >= 0 ? e : t;
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		return this._modelType === n._modelType && this._scale === n._scale;
	}
	compareTo(e) {
		let t = e, n = this.getMaximumSignificantDigits(), r = t.getMaximumSignificantDigits();
		return FD.compare(n, r);
	}
	getType() {
		return this._modelType;
	}
	toString() {
		let t = "UNKNOWN";
		return this._modelType === e.FLOATING ? t = "Floating" : this._modelType === e.FLOATING_SINGLE ? t = "Floating-Single" : this._modelType === e.FIXED && (t = "Fixed (Scale=" + this.getScale() + ")"), t;
	}
	makePrecise() {
		if (typeof arguments[0] == "number") {
			let t = arguments[0];
			return G.isNaN(t) || this._modelType === e.FLOATING_SINGLE ? t : this._modelType === e.FIXED ? Math.round(t * this._scale) / this._scale : t;
		}
		if (arguments[0] instanceof K) {
			let t = arguments[0];
			if (this._modelType === e.FLOATING) return null;
			t.x = this.makePrecise(t.x), t.y = this.makePrecise(t.y);
		}
	}
	getMaximumSignificantDigits() {
		let t = 16;
		return this._modelType === e.FLOATING ? t = 16 : this._modelType === e.FLOATING_SINGLE ? t = 6 : this._modelType === e.FIXED && (t = 1 + Math.trunc(Math.ceil(Math.log(this.getScale()) / Math.log(10)))), t;
	}
	setScale(e) {
		this._scale = Math.abs(e);
	}
	getScale() {
		return this._scale;
	}
	isFloating() {
		return this._modelType === e.FLOATING || this._modelType === e.FLOATING_SINGLE;
	}
	get interfaces_() {
		return [IE, FE];
	}
}, LD = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._name = null;
		let t = arguments[0];
		this._name = t, e.nameToTypeMap.put(t, this);
	}
	readResolve() {
		return e.nameToTypeMap.get(this._name);
	}
	toString() {
		return this._name;
	}
	get interfaces_() {
		return [IE];
	}
};
LD.nameToTypeMap = new PD(), ID.Type = LD, ID.FIXED = new LD("FIXED"), ID.FLOATING = new LD("FLOATING"), ID.FLOATING_SINGLE = new LD("FLOATING SINGLE"), ID.maximumPreciseValue = 9007199254740992;
// node_modules/jsts/org/locationtech/jts/geom/MultiLineString.js
var RD = class e extends OD {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		OD.constructor_.call(this, e, t);
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getBoundaryDimension() {
		return this.isClosed() ? q.FALSE : 0;
	}
	isClosed() {
		if (this.isEmpty()) return !1;
		for (let e = 0; e < this._geometries.length; e++) if (!this._geometries[e].isClosed()) return !1;
		return !0;
	}
	getTypeCode() {
		return J.TYPECODE_MULTILINESTRING;
	}
	getDimension() {
		return 1;
	}
	getBoundary() {
		throw new qE();
	}
	getGeometryType() {
		return J.TYPENAME_MULTILINESTRING;
	}
	get interfaces_() {
		return [pD];
	}
}, zD = class {}, BD = class e extends NE {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalStateException: e })[0];
	}
}, VD = class e extends J {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coordinates = null;
		let e = arguments[0], t = arguments[1];
		J.constructor_.call(this, t), this.init(e);
	}
	computeEnvelopeInternal() {
		if (this.isEmpty()) return new sD();
		let e = new sD();
		return e.expandToInclude(this._coordinates.getX(0), this._coordinates.getY(0)), e;
	}
	getCoordinates() {
		return this.isEmpty() ? [] : [this.getCoordinate()];
	}
	copyInternal() {
		return new e(this._coordinates.copy(), this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? this.isEmpty() && e.isEmpty() ? !0 : this.isEmpty() === e.isEmpty() && this.equal(e.getCoordinate(), this.getCoordinate(), t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	reverseInternal() {
		return this.getFactory().createPoint(this._coordinates.copy());
	}
	getTypeCode() {
		return J.TYPECODE_POINT;
	}
	getDimension() {
		return 0;
	}
	getNumPoints() {
		return +!this.isEmpty();
	}
	getX() {
		if (this.getCoordinate() === null) throw new BD("getX called on empty Point");
		return this.getCoordinate().x;
	}
	getBoundary() {
		return this.getFactory().createGeometryCollection();
	}
	getGeometryType() {
		return J.TYPENAME_POINT;
	}
	getCoordinateSequence() {
		return this._coordinates;
	}
	getY() {
		if (this.getCoordinate() === null) throw new BD("getY called on empty Point");
		return this.getCoordinate().y;
	}
	isSimple() {
		return !0;
	}
	normalize() {}
	getCoordinate() {
		return this._coordinates.size() === 0 ? null : this._coordinates.getCoordinate(0);
	}
	getBoundaryDimension() {
		return q.FALSE;
	}
	compareToSameClass() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.getCoordinate().compareTo(e.getCoordinate());
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = e;
			return t.compare(this._coordinates, n._coordinates);
		}
	}
	apply() {
		if (U(arguments[0], fD)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this.getCoordinate());
		} else if (U(arguments[0], gD)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this._coordinates, 0), e.isGeometryChanged() && this.geometryChanged();
		} else (U(arguments[0], hD) || U(arguments[0], KE)) && arguments[0].filter(this);
	}
	isEmpty() {
		return this._coordinates.size() === 0;
	}
	init(e) {
		e === null && (e = this.getFactory().getCoordinateSequenceFactory().create([])), zE.isTrue(e.size() <= 1), this._coordinates = e;
	}
	get interfaces_() {
		return [zD];
	}
}, HD = class e {
	static ofRingSigned() {
		if (arguments[0] instanceof Array) {
			let e = arguments[0];
			if (e.length < 3) return 0;
			let t = 0, n = e[0].x;
			for (let r = 1; r < e.length - 1; r++) {
				let i = e[r].x - n, a = e[r + 1].y, o = e[r - 1].y;
				t += i * (o - a);
			}
			return t / 2;
		}
		if (U(arguments[0], Y)) {
			let e = arguments[0], t = e.size();
			if (t < 3) return 0;
			let n = new K(), r = new K(), i = new K();
			e.getCoordinate(0, r), e.getCoordinate(1, i);
			let a = r.x;
			i.x -= a;
			let o = 0;
			for (let s = 1; s < t - 1; s++) n.y = r.y, r.x = i.x, r.y = i.y, e.getCoordinate(s + 1, i), i.x -= a, o += r.x * (n.y - i.y);
			return o / 2;
		}
	}
	static ofRing() {
		if (arguments[0] instanceof Array || U(arguments[0], Y)) {
			let t = arguments[0];
			return Math.abs(e.ofRingSigned(t));
		}
	}
}, UD = class {
	constructor(e) {
		this.str = e;
	}
	append(e) {
		this.str += e;
	}
	setCharAt(e, t) {
		this.str = this.str.substr(0, e) + t + this.str.substr(e + 1);
	}
	toString() {
		return this.str;
	}
}, X = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._hi = 0, this._lo = 0, arguments.length === 0) this.init(0);
		else if (arguments.length === 1) {
			if (typeof arguments[0] == "number") {
				let e = arguments[0];
				this.init(e);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this.init(e);
			} else if (typeof arguments[0] == "string") {
				let t = arguments[0];
				e.constructor_.call(this, e.parse(t));
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.init(e, t);
		}
	}
	static determinant() {
		if (typeof arguments[3] == "number" && typeof arguments[2] == "number" && typeof arguments[0] == "number" && typeof arguments[1] == "number") {
			let t = arguments[0], n = arguments[1], r = arguments[2], i = arguments[3];
			return e.determinant(e.valueOf(t), e.valueOf(n), e.valueOf(r), e.valueOf(i));
		}
		if (arguments[3] instanceof e && arguments[2] instanceof e && arguments[0] instanceof e && arguments[1] instanceof e) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			return e.multiply(r).selfSubtract(t.multiply(n));
		}
	}
	static sqr(t) {
		return e.valueOf(t).selfMultiply(t);
	}
	static valueOf() {
		if (typeof arguments[0] == "string") {
			let t = arguments[0];
			return e.parse(t);
		}
		if (typeof arguments[0] == "number") {
			let t = arguments[0];
			return new e(t);
		}
	}
	static sqrt(t) {
		return e.valueOf(t).sqrt();
	}
	static parse(t) {
		let n = 0, r = t.length;
		for (; dD.isWhitespace(t.charAt(n));) n++;
		let i = !1;
		if (n < r) {
			let e = t.charAt(n);
			(e === "-" || e === "+") && (n++, e === "-" && (i = !0));
		}
		let a = new e(), o = 0, s = 0, c = 0, l = !1;
		for (; !(n >= r);) {
			let r = t.charAt(n);
			if (n++, dD.isDigit(r)) {
				let t = r - "0";
				a.selfMultiply(e.TEN), a.selfAdd(t), o++;
			} else if (r === ".") s = o, l = !0;
			else {
				if (r === "e" || r === "E") {
					let e = t.substring(n);
					try {
						c = FD.parseInt(e);
					} catch (n) {
						throw n instanceof NumberFormatException ? new NumberFormatException("Invalid exponent " + e + " in string " + t) : n;
					}
					break;
				}
				throw new NumberFormatException("Unexpected character '" + r + "' at position " + n + " in string " + t);
			}
		}
		let u = a;
		l || (s = o);
		let d = o - s - c;
		if (d === 0) u = a;
		else if (d > 0) {
			let t = e.TEN.pow(d);
			u = a.divide(t);
		} else if (d < 0) {
			let t = e.TEN.pow(-d);
			u = a.multiply(t);
		}
		return i ? u.negate() : u;
	}
	static createNaN() {
		return new e(G.NaN, G.NaN);
	}
	static copy(t) {
		return new e(t);
	}
	static magnitude(e) {
		let t = Math.abs(e), n = Math.log(t) / Math.log(10), r = Math.trunc(Math.floor(n));
		return 10 ** r * 10 <= t && (r += 1), r;
	}
	static stringOfChar(e, t) {
		let n = new UD();
		for (let r = 0; r < t; r++) n.append(e);
		return n.toString();
	}
	le(e) {
		return this._hi < e._hi || this._hi === e._hi && this._lo <= e._lo;
	}
	extractSignificantDigits(t, n) {
		let r = this.abs(), i = e.magnitude(r._hi), a = e.TEN.pow(i);
		r = r.divide(a), r.gt(e.TEN) ? (r = r.divide(e.TEN), i += 1) : r.lt(e.ONE) && (r = r.multiply(e.TEN), --i);
		let o = i + 1, s = new UD(), c = e.MAX_PRINT_DIGITS - 1;
		for (let n = 0; n <= c; n++) {
			t && n === o && s.append(".");
			let i = Math.trunc(r._hi);
			if (i < 0) break;
			let a = !1, l = 0;
			i > 9 ? (a = !0, l = "9") : l = "0" + i, s.append(l), r = r.subtract(e.valueOf(i)).multiply(e.TEN), a && r.selfAdd(e.TEN);
			let u = !0, d = e.magnitude(r._hi);
			if (d < 0 && Math.abs(d) >= c - n && (u = !1), !u) break;
		}
		return n[0] = i, s.toString();
	}
	sqr() {
		return this.multiply(this);
	}
	getSpecialNumberString() {
		return this.isZero() ? "0.0" : this.isNaN() ? "NaN " : null;
	}
	setValue() {
		if (arguments[0] instanceof e || typeof arguments[0] == "number") {
			let e = arguments[0];
			return this.init(e), this;
		}
	}
	multiply() {
		if (arguments[0] instanceof e) {
			let t = arguments[0];
			return t.isNaN() ? e.createNaN() : e.copy(this).selfMultiply(t);
		}
		if (typeof arguments[0] == "number") {
			let t = arguments[0];
			return G.isNaN(t) ? e.createNaN() : e.copy(this).selfMultiply(t, 0);
		}
	}
	isNaN() {
		return G.isNaN(this._hi);
	}
	reciprocal() {
		let t = null, n = null, r = null, i = null, a = null, o = null, s = null, c = null;
		a = 1 / this._hi, o = e.SPLIT * a, t = o - a, c = e.SPLIT * this._hi, t = o - t, n = a - t, r = c - this._hi, s = a * this._hi, r = c - r, i = this._hi - r, c = t * r - s + t * i + n * r + n * i, o = (1 - s - c - a * this._lo) / this._hi;
		let l = a + o, u = a - l + o;
		return new e(l, u);
	}
	doubleValue() {
		return this._hi + this._lo;
	}
	subtract() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			return this.add(e.negate());
		}
		if (typeof arguments[0] == "number") {
			let e = arguments[0];
			return this.add(-e);
		}
	}
	equals() {
		if (arguments.length === 1 && arguments[0] instanceof e) {
			let e = arguments[0];
			return this._hi === e._hi && this._lo === e._lo;
		}
	}
	isZero() {
		return this._hi === 0 && this._lo === 0;
	}
	selfSubtract() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			return this.isNaN() ? this : this.selfAdd(-e._hi, -e._lo);
		}
		if (typeof arguments[0] == "number") {
			let e = arguments[0];
			return this.isNaN() ? this : this.selfAdd(-e, 0);
		}
	}
	min(e) {
		return this.le(e) ? this : e;
	}
	selfDivide() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.selfDivide(e._hi, e._lo);
			}
			if (typeof arguments[0] == "number") {
				let e = arguments[0];
				return this.selfDivide(e, 0);
			}
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1], r = null, i = null, a = null, o = null, s = null, c = null, l = null, u = null;
			return s = this._hi / t, c = e.SPLIT * s, r = c - s, u = e.SPLIT * t, r = c - r, i = s - r, a = u - t, l = s * t, a = u - a, o = t - a, u = r * a - l + r * o + i * a + i * o, c = (this._hi - l - u + this._lo - s * n) / t, u = s + c, this._hi = u, this._lo = s - u + c, this;
		}
	}
	dump() {
		return "DD<" + this._hi + ", " + this._lo + ">";
	}
	divide() {
		if (arguments[0] instanceof e) {
			let t = arguments[0], n = null, r = null, i = null, a = null, o = null, s = null, c = null, l = null;
			o = this._hi / t._hi, s = e.SPLIT * o, n = s - o, l = e.SPLIT * t._hi, n = s - n, r = o - n, i = l - t._hi, c = o * t._hi, i = l - i, a = t._hi - i, l = n * i - c + n * a + r * i + r * a, s = (this._hi - c - l + this._lo - o * t._lo) / t._hi, l = o + s;
			let u = l, d = o - l + s;
			return new e(u, d);
		}
		if (typeof arguments[0] == "number") {
			let t = arguments[0];
			return G.isNaN(t) ? e.createNaN() : e.copy(this).selfDivide(t, 0);
		}
	}
	ge(e) {
		return this._hi > e._hi || this._hi === e._hi && this._lo >= e._lo;
	}
	pow(t) {
		if (t === 0) return e.valueOf(1);
		let n = new e(this), r = e.valueOf(1), i = Math.abs(t);
		if (i > 1) for (; i > 0;) i % 2 == 1 && r.selfMultiply(n), i /= 2, i > 0 && (n = n.sqr());
		else r = n;
		return t < 0 ? r.reciprocal() : r;
	}
	ceil() {
		if (this.isNaN()) return e.NaN;
		let t = Math.ceil(this._hi), n = 0;
		return t === this._hi && (n = Math.ceil(this._lo)), new e(t, n);
	}
	compareTo(e) {
		let t = e;
		return this._hi < t._hi ? -1 : this._hi > t._hi ? 1 : this._lo < t._lo ? -1 : +(this._lo > t._lo);
	}
	rint() {
		return this.isNaN() ? this : this.add(.5).floor();
	}
	max(e) {
		return this.ge(e) ? this : e;
	}
	sqrt() {
		if (this.isZero()) return e.valueOf(0);
		if (this.isNegative()) return e.NaN;
		let t = 1 / Math.sqrt(this._hi), n = this._hi * t, r = e.valueOf(n), i = this.subtract(r.sqr())._hi * (t * .5);
		return r.add(i);
	}
	selfAdd() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.selfAdd(e._hi, e._lo);
			}
			if (typeof arguments[0] == "number") {
				let e = arguments[0], t = null, n = null, r = null, i = null, a = null, o = null;
				return r = this._hi + e, a = r - this._hi, i = r - a, i = e - a + (this._hi - i), o = i + this._lo, t = r + o, n = o + (r - t), this._hi = t + n, this._lo = n + (t - this._hi), this;
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = null, r = null, i = null, a = null, o = null, s = null, c = null, l = null;
			o = this._hi + e, i = this._lo + t, c = o - this._hi, l = i - this._lo, s = o - c, a = i - l, s = e - c + (this._hi - s), a = t - l + (this._lo - a), c = s + i, n = o + c, r = c + (o - n), c = a + r;
			let u = n + c, d = c + (n - u);
			return this._hi = u, this._lo = d, this;
		}
	}
	selfMultiply() {
		if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				return this.selfMultiply(e._hi, e._lo);
			}
			if (typeof arguments[0] == "number") {
				let e = arguments[0];
				return this.selfMultiply(e, 0);
			}
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1], r = null, i = null, a = null, o = null, s = null, c = null;
			s = e.SPLIT * this._hi, r = s - this._hi, c = e.SPLIT * t, r = s - r, i = this._hi - r, a = c - t, s = this._hi * t, a = c - a, o = t - a, c = r * a - s + r * o + i * a + i * o + (this._hi * n + this._lo * t);
			let l = s + c;
			r = s - l;
			let u = c + r;
			return this._hi = l, this._lo = u, this;
		}
	}
	selfSqr() {
		return this.selfMultiply(this);
	}
	floor() {
		if (this.isNaN()) return e.NaN;
		let t = Math.floor(this._hi), n = 0;
		return t === this._hi && (n = Math.floor(this._lo)), new e(t, n);
	}
	negate() {
		return this.isNaN() ? this : new e(-this._hi, -this._lo);
	}
	clone() {
		try {
			return null;
		} catch (e) {
			if (e instanceof CloneNotSupportedException) return null;
			throw e;
		}
	}
	intValue() {
		return Math.trunc(this._hi);
	}
	toString() {
		let t = e.magnitude(this._hi);
		return t >= -3 && t <= 20 ? this.toStandardNotation() : this.toSciNotation();
	}
	toStandardNotation() {
		let t = this.getSpecialNumberString();
		if (t !== null) return t;
		let n = [,].fill(null), r = this.extractSignificantDigits(!0, n), i = n[0] + 1, a = r;
		if (r.charAt(0) === ".") a = "0" + r;
		else if (i < 0) a = "0." + e.stringOfChar("0", -i) + r;
		else if (r.indexOf(".") === -1) {
			let t = i - r.length;
			a = r + e.stringOfChar("0", t) + ".0";
		}
		return this.isNegative() ? "-" + a : a;
	}
	toSciNotation() {
		if (this.isZero()) return e.SCI_NOT_ZERO;
		let t = this.getSpecialNumberString();
		if (t !== null) return t;
		let n = [,].fill(null), r = this.extractSignificantDigits(!1, n), i = e.SCI_NOT_EXPONENT_CHAR + n[0];
		if (r.charAt(0) === "0") throw new BD("Found leading zero: " + r);
		let a = "";
		r.length > 1 && (a = r.substring(1));
		let o = r.charAt(0) + "." + a;
		return this.isNegative() ? "-" + o + i : o + i;
	}
	abs() {
		return this.isNaN() ? e.NaN : this.isNegative() ? this.negate() : new e(this);
	}
	isPositive() {
		return this._hi > 0 || this._hi === 0 && this._lo > 0;
	}
	lt(e) {
		return this._hi < e._hi || this._hi === e._hi && this._lo < e._lo;
	}
	add() {
		if (arguments[0] instanceof e || typeof arguments[0] == "number") {
			let t = arguments[0];
			return e.copy(this).selfAdd(t);
		}
	}
	init() {
		if (arguments.length === 1) {
			if (typeof arguments[0] == "number") {
				let e = arguments[0];
				this._hi = e, this._lo = 0;
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this._hi = e._hi, this._lo = e._lo;
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this._hi = e, this._lo = t;
		}
	}
	gt(e) {
		return this._hi > e._hi || this._hi === e._hi && this._lo > e._lo;
	}
	isNegative() {
		return this._hi < 0 || this._hi === 0 && this._lo < 0;
	}
	trunc() {
		return this.isNaN() ? e.NaN : this.isPositive() ? this.floor() : this.ceil();
	}
	signum() {
		return this._hi > 0 ? 1 : this._hi < 0 ? -1 : this._lo > 0 ? 1 : this._lo < 0 ? -1 : 0;
	}
	get interfaces_() {
		return [
			IE,
			FE,
			BE
		];
	}
};
X.PI = new X(3.141592653589793, 12246467991473532e-32), X.TWO_PI = new X(6.283185307179586, 24492935982947064e-32), X.PI_2 = new X(1.5707963267948966, 6123233995736766e-32), X.E = new X(2.718281828459045, 14456468917292502e-32), X.NaN = new X(G.NaN, G.NaN), X.EPS = 123259516440783e-46, X.SPLIT = 134217729, X.MAX_PRINT_DIGITS = 32, X.TEN = X.valueOf(10), X.ONE = X.valueOf(1), X.SCI_NOT_EXPONENT_CHAR = "E", X.SCI_NOT_ZERO = "0.0E0";
// node_modules/jsts/org/locationtech/jts/algorithm/CGAlgorithmsDD.js
var WD = class e {
	static orientationIndex(t, n, r) {
		let i = e.orientationIndexFilter(t, n, r);
		if (i <= 1) return i;
		let a = X.valueOf(n.x).selfAdd(-t.x), o = X.valueOf(n.y).selfAdd(-t.y), s = X.valueOf(r.x).selfAdd(-n.x), c = X.valueOf(r.y).selfAdd(-n.y);
		return a.selfMultiply(c).selfSubtract(o.selfMultiply(s)).signum();
	}
	static signOfDet2x2() {
		if (arguments[3] instanceof X && arguments[2] instanceof X && arguments[0] instanceof X && arguments[1] instanceof X) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			return e.multiply(r).selfSubtract(t.multiply(n)).signum();
		}
		if (typeof arguments[3] == "number" && typeof arguments[2] == "number" && typeof arguments[0] == "number" && typeof arguments[1] == "number") {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = X.valueOf(e), a = X.valueOf(t), o = X.valueOf(n), s = X.valueOf(r);
			return i.multiply(s).selfSubtract(a.multiply(o)).signum();
		}
	}
	static intersection(e, t, n, r) {
		let i = new X(e.y).selfSubtract(t.y), a = new X(t.x).selfSubtract(e.x), o = new X(e.x).selfMultiply(t.y).selfSubtract(new X(t.x).selfMultiply(e.y)), s = new X(n.y).selfSubtract(r.y), c = new X(r.x).selfSubtract(n.x), l = new X(n.x).selfMultiply(r.y).selfSubtract(new X(r.x).selfMultiply(n.y)), u = a.multiply(l).selfSubtract(c.multiply(o)), d = s.multiply(o).selfSubtract(i.multiply(l)), f = i.multiply(c).selfSubtract(s.multiply(a)), p = u.selfDivide(f).doubleValue(), m = d.selfDivide(f).doubleValue();
		return G.isNaN(p) || G.isInfinite(p) || G.isNaN(m) || G.isInfinite(m) ? null : new K(p, m);
	}
	static orientationIndexFilter(t, n, r) {
		let i = null, a = (t.x - r.x) * (n.y - r.y), o = (t.y - r.y) * (n.x - r.x), s = a - o;
		if (a > 0) {
			if (o <= 0) return e.signum(s);
			i = a + o;
		} else if (a < 0) {
			if (o >= 0) return e.signum(s);
			i = -a - o;
		} else return e.signum(s);
		let c = e.DP_SAFE_EPSILON * i;
		return s >= c || -s >= c ? e.signum(s) : 2;
	}
	static signum(e) {
		return e > 0 ? 1 : e < 0 ? -1 : 0;
	}
};
WD.DP_SAFE_EPSILON = 1e-15;
// node_modules/jsts/org/locationtech/jts/algorithm/Orientation.js
var GD = class e {
	static isCCW() {
		if (arguments[0] instanceof Array) {
			let t = arguments[0], n = t.length - 1;
			if (n < 3) throw new W("Ring has fewer than 4 points, so orientation cannot be determined");
			let r = t[0], i = 0;
			for (let e = 1; e <= n; e++) {
				let n = t[e];
				n.y > r.y && (r = n, i = e);
			}
			let a = i;
			do
				--a, a < 0 && (a = n);
			while (t[a].equals2D(r) && a !== i);
			let o = i;
			do
				o = (o + 1) % n;
			while (t[o].equals2D(r) && o !== i);
			let s = t[a], c = t[o];
			if (s.equals2D(r) || c.equals2D(r) || s.equals2D(c)) return !1;
			let l = e.index(s, r, c), u = null;
			return u = l === 0 ? s.x > c.x : l > 0, u;
		}
		if (U(arguments[0], Y)) {
			let t = arguments[0], n = t.size() - 1;
			if (n < 3) throw new W("Ring has fewer than 4 points, so orientation cannot be determined");
			let r = t.getCoordinate(0), i = 0;
			for (let e = 1; e <= n; e++) {
				let n = t.getCoordinate(e);
				n.y > r.y && (r = n, i = e);
			}
			let a = null, o = i;
			do
				--o, o < 0 && (o = n), a = t.getCoordinate(o);
			while (a.equals2D(r) && o !== i);
			let s = null, c = i;
			do
				c = (c + 1) % n, s = t.getCoordinate(c);
			while (s.equals2D(r) && c !== i);
			if (a.equals2D(r) || s.equals2D(r) || a.equals2D(s)) return !1;
			let l = e.index(a, r, s), u = null;
			return u = l === 0 ? a.x > s.x : l > 0, u;
		}
	}
	static index(e, t, n) {
		return WD.orientationIndex(e, t, n);
	}
};
GD.CLOCKWISE = -1, GD.RIGHT = GD.CLOCKWISE, GD.COUNTERCLOCKWISE = 1, GD.LEFT = GD.COUNTERCLOCKWISE, GD.COLLINEAR = 0, GD.STRAIGHT = GD.COLLINEAR;
// node_modules/jsts/org/locationtech/jts/geom/Polygon.js
var KD = class e extends J {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._shell = null, this._holes = null;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		if (J.constructor_.call(this, n), e === null && (e = this.getFactory().createLinearRing()), t === null && (t = []), J.hasNullElements(t)) throw new W("holes must not contain null elements");
		if (e.isEmpty() && J.hasNonEmptyElements(t)) throw new W("shell is empty but holes are not");
		this._shell = e, this._holes = t;
	}
	computeEnvelopeInternal() {
		return this._shell.getEnvelopeInternal();
	}
	getCoordinates() {
		if (this.isEmpty()) return [];
		let e = Array(this.getNumPoints()).fill(null), t = -1, n = this._shell.getCoordinates();
		for (let r = 0; r < n.length; r++) t++, e[t] = n[r];
		for (let n = 0; n < this._holes.length; n++) {
			let r = this._holes[n].getCoordinates();
			for (let n = 0; n < r.length; n++) t++, e[t] = r[n];
		}
		return e;
	}
	getArea() {
		let e = 0;
		e += HD.ofRing(this._shell.getCoordinateSequence());
		for (let t = 0; t < this._holes.length; t++) e -= HD.ofRing(this._holes[t].getCoordinateSequence());
		return e;
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			if (!this.isEquivalentClass(e)) return !1;
			let n = e, r = this._shell, i = n._shell;
			if (!r.equalsExact(i, t) || this._holes.length !== n._holes.length) return !1;
			for (let e = 0; e < this._holes.length; e++) if (!this._holes[e].equalsExact(n._holes[e], t)) return !1;
			return !0;
		}
		return super.equalsExact.apply(this, arguments);
	}
	reverseInternal() {
		let e = this.getExteriorRing().reverse(), t = Array(this.getNumInteriorRing()).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this.getInteriorRingN(e).reverse();
		return this.getFactory().createPolygon(e, t);
	}
	getTypeCode() {
		return J.TYPECODE_POLYGON;
	}
	getDimension() {
		return 2;
	}
	getBoundary() {
		if (this.isEmpty()) return this.getFactory().createMultiLineString();
		let e = Array(this._holes.length + 1).fill(null);
		e[0] = this._shell;
		for (let t = 0; t < this._holes.length; t++) e[t + 1] = this._holes[t];
		return e.length <= 1 ? this.getFactory().createLinearRing(e[0].getCoordinateSequence()) : this.getFactory().createMultiLineString(e);
	}
	getGeometryType() {
		return J.TYPENAME_POLYGON;
	}
	getExteriorRing() {
		return this._shell;
	}
	copyInternal() {
		let t = this._shell.copy(), n = Array(this._holes.length).fill(null);
		for (let e = 0; e < this._holes.length; e++) n[e] = this._holes[e].copy();
		return new e(t, n, this._factory);
	}
	isRectangle() {
		if (this.getNumInteriorRing() !== 0 || this._shell === null || this._shell.getNumPoints() !== 5) return !1;
		let e = this._shell.getCoordinateSequence(), t = this.getEnvelopeInternal();
		for (let n = 0; n < 5; n++) {
			let r = e.getX(n);
			if (r !== t.getMinX() && r !== t.getMaxX()) return !1;
			let i = e.getY(n);
			if (i !== t.getMinY() && i !== t.getMaxY()) return !1;
		}
		let n = e.getX(0), r = e.getY(0);
		for (let t = 1; t <= 4; t++) {
			let i = e.getX(t), a = e.getY(t);
			if (i !== n == (a !== r)) return !1;
			n = i, r = a;
		}
		return !0;
	}
	normalize() {
		if (arguments.length === 0) {
			this._shell = this.normalized(this._shell, !0);
			for (let e = 0; e < this._holes.length; e++) this._holes[e] = this.normalized(this._holes[e], !1);
			DD.sort(this._holes);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (e.isEmpty()) return null;
			let n = e.getCoordinateSequence(), r = mD.minCoordinateIndex(n, 0, n.size() - 2);
			mD.scroll(n, r, !0), GD.isCCW(n) === t && mD.reverse(n);
		}
	}
	getCoordinate() {
		return this._shell.getCoordinate();
	}
	getNumInteriorRing() {
		return this._holes.length;
	}
	getBoundaryDimension() {
		return 1;
	}
	getLength() {
		let e = 0;
		e += this._shell.getLength();
		for (let t = 0; t < this._holes.length; t++) e += this._holes[t].getLength();
		return e;
	}
	getNumPoints() {
		let e = this._shell.getNumPoints();
		for (let t = 0; t < this._holes.length; t++) e += this._holes[t].getNumPoints();
		return e;
	}
	convexHull() {
		return this.getExteriorRing().convexHull();
	}
	normalized(e, t) {
		let n = e.copy();
		return this.normalize(n, t), n;
	}
	compareToSameClass() {
		if (arguments.length === 1) {
			let e = arguments[0], t = this._shell, n = e._shell;
			return t.compareToSameClass(n);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = e, r = this._shell, i = n._shell, a = r.compareToSameClass(i, t);
			if (a !== 0) return a;
			let o = this.getNumInteriorRing(), s = n.getNumInteriorRing(), c = 0;
			for (; c < o && c < s;) {
				let e = this.getInteriorRingN(c), r = n.getInteriorRingN(c), i = e.compareToSameClass(r, t);
				if (i !== 0) return i;
				c++;
			}
			return c < o ? 1 : c < s ? -1 : 0;
		}
	}
	apply() {
		if (U(arguments[0], fD)) {
			let e = arguments[0];
			this._shell.apply(e);
			for (let t = 0; t < this._holes.length; t++) this._holes[t].apply(e);
		} else if (U(arguments[0], gD)) {
			let e = arguments[0];
			if (this._shell.apply(e), !e.isDone()) for (let t = 0; t < this._holes.length && (this._holes[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (U(arguments[0], hD)) arguments[0].filter(this);
		else if (U(arguments[0], KE)) {
			let e = arguments[0];
			e.filter(this), this._shell.apply(e);
			for (let t = 0; t < this._holes.length; t++) this._holes[t].apply(e);
		}
	}
	isEmpty() {
		return this._shell.isEmpty();
	}
	getInteriorRingN(e) {
		return this._holes[e];
	}
	get interfaces_() {
		return [kD];
	}
}, qD = class e extends OD {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		OD.constructor_.call(this, e, t);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof J) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getTypeCode() {
		return J.TYPECODE_MULTIPOINT;
	}
	getDimension() {
		return 0;
	}
	getBoundary() {
		return this.getFactory().createGeometryCollection();
	}
	getGeometryType() {
		return J.TYPENAME_MULTIPOINT;
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	isValid() {
		return !0;
	}
	getCoordinate() {
		if (arguments.length === 1 && Number.isInteger(arguments[0])) {
			let e = arguments[0];
			return this._geometries[e].getCoordinate();
		}
		return super.getCoordinate.apply(this, arguments);
	}
	getBoundaryDimension() {
		return q.FALSE;
	}
	get interfaces_() {
		return [zD];
	}
}, JD = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._precisionModel = null, this._coordinateSequenceFactory = null, this._SRID = null, arguments.length === 0) e.constructor_.call(this, new ID(), 0);
		else if (arguments.length === 1) {
			if (U(arguments[0], yD)) {
				let t = arguments[0];
				e.constructor_.call(this, new ID(), 0, t);
			} else if (arguments[0] instanceof ID) {
				let t = arguments[0];
				e.constructor_.call(this, t, 0, e.getDefaultCoordinateSequenceFactory());
			}
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, e.getDefaultCoordinateSequenceFactory());
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._precisionModel = e, this._coordinateSequenceFactory = n, this._SRID = t;
		}
	}
	static toMultiPolygonArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toGeometryArray(e) {
		if (e === null) return null;
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static getDefaultCoordinateSequenceFactory() {
		return SD.instance();
	}
	static toMultiLineStringArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toLineStringArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toMultiPointArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toLinearRingArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toPointArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static toPolygonArray(e) {
		let t = Array(e.size()).fill(null);
		return e.toArray(t);
	}
	static createPointFromInternalCoord(e, t) {
		return t.getPrecisionModel().makePrecise(e), t.getFactory().createPoint(e);
	}
	createEmpty(e) {
		switch (e) {
			case -1: return this.createGeometryCollection();
			case 0: return this.createPoint();
			case 1: return this.createLineString();
			case 2: return this.createPolygon();
			default: throw new W("Invalid dimension: " + e);
		}
	}
	toGeometry(e) {
		return e.isNull() ? this.createPoint() : e.getMinX() === e.getMaxX() && e.getMinY() === e.getMaxY() ? this.createPoint(new K(e.getMinX(), e.getMinY())) : e.getMinX() === e.getMaxX() || e.getMinY() === e.getMaxY() ? this.createLineString([new K(e.getMinX(), e.getMinY()), new K(e.getMaxX(), e.getMaxY())]) : this.createPolygon(this.createLinearRing([
			new K(e.getMinX(), e.getMinY()),
			new K(e.getMinX(), e.getMaxY()),
			new K(e.getMaxX(), e.getMaxY()),
			new K(e.getMaxX(), e.getMinY()),
			new K(e.getMinX(), e.getMinY())
		]), null);
	}
	createLineString() {
		if (arguments.length === 0) return this.createLineString(this.getCoordinateSequenceFactory().create([]));
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createLineString(e === null ? null : this.getCoordinateSequenceFactory().create(e));
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				return new _D(e, this);
			}
		}
	}
	createMultiLineString() {
		if (arguments.length === 0) return new RD(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new RD(e, this);
		}
	}
	createPolygon() {
		if (arguments.length === 0) return this.createPolygon(null, null);
		if (arguments.length === 1) {
			if (U(arguments[0], Y) || arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createPolygon(this.createLinearRing(e));
			}
			if (arguments[0] instanceof vD) {
				let e = arguments[0];
				return this.createPolygon(e, null);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return new KD(e, t, this);
		}
	}
	getSRID() {
		return this._SRID;
	}
	createGeometryCollection() {
		if (arguments.length === 0) return new OD(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new OD(e, this);
		}
	}
	getPrecisionModel() {
		return this._precisionModel;
	}
	createLinearRing() {
		if (arguments.length === 0) return this.createLinearRing(this.getCoordinateSequenceFactory().create([]));
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createLinearRing(e === null ? null : this.getCoordinateSequenceFactory().create(e));
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				return new vD(e, this);
			}
		}
	}
	createMultiPolygon() {
		if (arguments.length === 0) return new AD(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new AD(e, this);
		}
	}
	createMultiPoint() {
		if (arguments.length === 0) return new qD(null, this);
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return new qD(e, this);
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				if (e === null) return this.createMultiPoint([].fill(null));
				let t = Array(e.size()).fill(null);
				for (let n = 0; n < e.size(); n++) {
					let r = this.getCoordinateSequenceFactory().create(1, e.getDimension(), e.getMeasures());
					mD.copy(e, n, r, 0, 1), t[n] = this.createPoint(r);
				}
				return this.createMultiPoint(t);
			}
		}
	}
	buildGeometry(t) {
		let n = null, r = !1, i = !1;
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next(), a = t.getTypeCode();
			n === null && (n = a), a !== n && (r = !0), t instanceof OD && (i = !0);
		}
		if (n === null) return this.createGeometryCollection();
		if (r || i) return this.createGeometryCollection(e.toGeometryArray(t));
		let a = t.iterator().next();
		if (t.size() > 1) {
			if (a instanceof KD) return this.createMultiPolygon(e.toPolygonArray(t));
			if (a instanceof _D) return this.createMultiLineString(e.toLineStringArray(t));
			if (a instanceof VD) return this.createMultiPoint(e.toPointArray(t));
			zE.shouldNeverReachHere("Unhandled geometry type: " + a.getGeometryType());
		}
		return a;
	}
	createMultiPointFromCoords(e) {
		return this.createMultiPoint(e === null ? null : this.getCoordinateSequenceFactory().create(e));
	}
	createPoint() {
		if (arguments.length === 0) return this.createPoint(this.getCoordinateSequenceFactory().create([]));
		if (arguments.length === 1) {
			if (arguments[0] instanceof K) {
				let e = arguments[0];
				return this.createPoint(e === null ? null : this.getCoordinateSequenceFactory().create([e]));
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				return new VD(e, this);
			}
		}
	}
	getCoordinateSequenceFactory() {
		return this._coordinateSequenceFactory;
	}
	get interfaces_() {
		return [IE];
	}
}, YD = [
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon"
], XD = class {
	constructor(e) {
		this.geometryFactory = e || new JD();
	}
	read(e) {
		let t;
		t = typeof e == "string" ? JSON.parse(e) : e;
		let n = t.type;
		if (!ZD[n]) throw Error("Unknown GeoJSON type: " + t.type);
		return YD.indexOf(n) === -1 ? n === "GeometryCollection" ? ZD[n].call(this, t.geometries) : ZD[n].call(this, t) : ZD[n].call(this, t.coordinates);
	}
	write(e) {
		let t = e.getGeometryType();
		if (!QD[t]) throw Error("Geometry is not supported");
		return QD[t].call(this, e);
	}
}, ZD = {
	Feature: function(e) {
		let t = {};
		for (let n in e) t[n] = e[n];
		if (e.geometry) {
			if (!ZD[e.geometry.type]) throw Error("Unknown GeoJSON type: " + e.type);
			t.geometry = this.read(e.geometry);
		}
		return e.bbox && (t.bbox = ZD.bbox.call(this, e.bbox)), t;
	},
	FeatureCollection: function(e) {
		let t = {};
		if (e.features) {
			t.features = [];
			for (let n = 0; n < e.features.length; ++n) t.features.push(this.read(e.features[n]));
		}
		return e.bbox && (t.bbox = this.parse.bbox.call(this, e.bbox)), t;
	},
	coordinates: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) {
			let r = e[n];
			t.push(new K(...r));
		}
		return t;
	},
	bbox: function(e) {
		return this.geometryFactory.createLinearRing([
			new K(e[0], e[1]),
			new K(e[2], e[1]),
			new K(e[2], e[3]),
			new K(e[0], e[3]),
			new K(e[0], e[1])
		]);
	},
	Point: function(e) {
		let t = new K(...e);
		return this.geometryFactory.createPoint(t);
	},
	MultiPoint: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) t.push(ZD.Point.call(this, e[n]));
		return this.geometryFactory.createMultiPoint(t);
	},
	LineString: function(e) {
		let t = ZD.coordinates.call(this, e);
		return this.geometryFactory.createLineString(t);
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) t.push(ZD.LineString.call(this, e[n]));
		return this.geometryFactory.createMultiLineString(t);
	},
	Polygon: function(e) {
		let t = ZD.coordinates.call(this, e[0]), n = this.geometryFactory.createLinearRing(t), r = [];
		for (let t = 1; t < e.length; ++t) {
			let n = e[t], i = ZD.coordinates.call(this, n), a = this.geometryFactory.createLinearRing(i);
			r.push(a);
		}
		return this.geometryFactory.createPolygon(n, r);
	},
	MultiPolygon: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) {
			let r = e[n];
			t.push(ZD.Polygon.call(this, r));
		}
		return this.geometryFactory.createMultiPolygon(t);
	},
	GeometryCollection: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) {
			let r = e[n];
			t.push(this.read(r));
		}
		return this.geometryFactory.createGeometryCollection(t);
	}
}, QD = {
	coordinate: function(e) {
		let t = [e.x, e.y];
		return e.z && t.push(e.z), e.m && t.push(e.m), t;
	},
	Point: function(e) {
		return {
			type: "Point",
			coordinates: QD.coordinate.call(this, e.getCoordinate())
		};
	},
	MultiPoint: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = QD.Point.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "MultiPoint",
			coordinates: t
		};
	},
	LineString: function(e) {
		let t = [], n = e.getCoordinates();
		for (let e = 0; e < n.length; ++e) {
			let r = n[e];
			t.push(QD.coordinate.call(this, r));
		}
		return {
			type: "LineString",
			coordinates: t
		};
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = QD.LineString.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "MultiLineString",
			coordinates: t
		};
	},
	Polygon: function(e) {
		let t = [], n = QD.LineString.call(this, e._shell);
		t.push(n.coordinates);
		for (let n = 0; n < e._holes.length; ++n) {
			let r = e._holes[n], i = QD.LineString.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "Polygon",
			coordinates: t
		};
	},
	MultiPolygon: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = QD.Polygon.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "MultiPolygon",
			coordinates: t
		};
	},
	GeometryCollection: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = r.getGeometryType();
			t.push(QD[i].call(this, r));
		}
		return {
			type: "GeometryCollection",
			geometries: t
		};
	}
}, $D = class {
	constructor(e) {
		this.parser = new XD(e || new JD());
	}
	read(e) {
		return this.parser.read(e);
	}
}, eO = {
	XY: "XY",
	XYZ: "XYZ",
	XYM: "XYM",
	XYZM: "XYZM"
}, tO = {
	POINT: "Point",
	LINE_STRING: "LineString",
	LINEAR_RING: "LinearRing",
	POLYGON: "Polygon",
	MULTI_POINT: "MultiPoint",
	MULTI_LINE_STRING: "MultiLineString",
	MULTI_POLYGON: "MultiPolygon",
	GEOMETRY_COLLECTION: "GeometryCollection",
	CIRCLE: "Circle"
}, nO = "EMPTY", rO = "Z", iO = "M", aO = "ZM", oO = {
	TEXT: 1,
	LEFT_PAREN: 2,
	RIGHT_PAREN: 3,
	NUMBER: 4,
	COMMA: 5,
	EOF: 6
}, sO = {};
for (let e in tO) sO[e] = tO[e].toUpperCase();
var cO = class {
	constructor(e) {
		this.wkt = e, this.index_ = -1;
	}
	isAlpha_(e) {
		return e >= "a" && e <= "z" || e >= "A" && e <= "Z";
	}
	isNumeric_(e, t) {
		return e >= "0" && e <= "9" || e == "." && !(t !== void 0 && t);
	}
	isWhiteSpace_(e) {
		return e == " " || e == "	" || e == "\r" || e == "\n";
	}
	nextChar_() {
		return this.wkt.charAt(++this.index_);
	}
	nextToken() {
		let e = this.nextChar_(), t = this.index_, n = e, r;
		if (e == "(") r = oO.LEFT_PAREN;
		else if (e == ",") r = oO.COMMA;
		else if (e == ")") r = oO.RIGHT_PAREN;
		else if (this.isNumeric_(e) || e == "-") r = oO.NUMBER, n = this.readNumber_();
		else if (this.isAlpha_(e)) r = oO.TEXT, n = this.readText_();
		else if (this.isWhiteSpace_(e)) return this.nextToken();
		else if (e === "") r = oO.EOF;
		else throw Error("Unexpected character: " + e);
		return {
			position: t,
			value: n,
			type: r
		};
	}
	readNumber_() {
		let e, t = this.index_, n = !1, r = !1;
		do
			e == "." ? n = !0 : (e == "e" || e == "E") && (r = !0), e = this.nextChar_();
		while (this.isNumeric_(e, n) || !r && (e == "e" || e == "E") || r && (e == "-" || e == "+"));
		return parseFloat(this.wkt.substring(t, this.index_--));
	}
	readText_() {
		let e, t = this.index_;
		do
			e = this.nextChar_();
		while (this.isAlpha_(e));
		return this.wkt.substring(t, this.index_--).toUpperCase();
	}
}, lO = class {
	constructor(e, t) {
		this.lexer_ = e, this.token_, this.layout_ = eO.XY, this.factory = t;
	}
	consume_() {
		this.token_ = this.lexer_.nextToken();
	}
	isTokenType(e) {
		return this.token_.type == e;
	}
	match(e) {
		let t = this.isTokenType(e);
		return t && this.consume_(), t;
	}
	parse() {
		return this.consume_(), this.parseGeometry_();
	}
	parseGeometryLayout_() {
		let e = eO.XY, t = this.token_;
		if (this.isTokenType(oO.TEXT)) {
			let n = t.value;
			n === rO ? e = eO.XYZ : n === iO ? e = eO.XYM : n === aO && (e = eO.XYZM), e !== eO.XY && this.consume_();
		}
		return e;
	}
	parseGeometryCollectionText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = [];
			do
				e.push(this.parseGeometry_());
			while (this.match(oO.COMMA));
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePointText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = this.parsePoint_();
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return null;
		throw Error(this.formatErrorMessage_());
	}
	parseLineStringText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = this.parsePointList_();
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePolygonText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPointText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e;
			if (e = this.token_.type == oO.LEFT_PAREN ? this.parsePointTextList_() : this.parsePointList_(), this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiLineStringText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPolygonText_() {
		if (this.match(oO.LEFT_PAREN)) {
			let e = this.parsePolygonTextList_();
			if (this.match(oO.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePoint_() {
		let e = [], t = this.layout_.length;
		for (let n = 0; n < t; ++n) {
			let t = this.token_;
			if (this.match(oO.NUMBER)) e.push(t.value);
			else break;
		}
		if (e.length == t) return e;
		throw Error(this.formatErrorMessage_());
	}
	parsePointList_() {
		let e = [this.parsePoint_()];
		for (; this.match(oO.COMMA);) e.push(this.parsePoint_());
		return e;
	}
	parsePointTextList_() {
		let e = [this.parsePointText_()];
		for (; this.match(oO.COMMA);) e.push(this.parsePointText_());
		return e;
	}
	parseLineStringTextList_() {
		let e = [this.parseLineStringText_()];
		for (; this.match(oO.COMMA);) e.push(this.parseLineStringText_());
		return e;
	}
	parsePolygonTextList_() {
		let e = [this.parsePolygonText_()];
		for (; this.match(oO.COMMA);) e.push(this.parsePolygonText_());
		return e;
	}
	isEmptyGeometry_() {
		let e = this.isTokenType(oO.TEXT) && this.token_.value == nO;
		return e && this.consume_(), e;
	}
	formatErrorMessage_() {
		return "Unexpected `" + this.token_.value + "` at position " + this.token_.position + " in `" + this.lexer_.wkt + "`";
	}
	parseGeometry_() {
		let e = this.factory, t = (e) => e ? new K(...e) : new K(), n = (n) => {
			let r = n.map((n) => e.createLinearRing(n.map(t)));
			return r.length > 1 ? e.createPolygon(r[0], r.slice(1)) : r.length === 1 ? e.createPolygon(r[0]) : e.createPolygon();
		}, r = this.token_;
		if (this.match(oO.TEXT)) {
			let i = r.value;
			if (this.layout_ = this.parseGeometryLayout_(), i == "GEOMETRYCOLLECTION") {
				let t = this.parseGeometryCollectionText_();
				return e.createGeometryCollection(t);
			}
			switch (i) {
				case "POINT": {
					let t = this.parsePointText_();
					return t ? e.createPoint(new K(...t)) : e.createPoint();
				}
				case "LINESTRING": {
					let n = this.parseLineStringText_().map(t);
					return e.createLineString(n);
				}
				case "LINEARRING": {
					let n = this.parseLineStringText_().map(t);
					return e.createLinearRing(n);
				}
				case "POLYGON": {
					let t = this.parsePolygonText_();
					return !t || t.length === 0 ? e.createPolygon() : n(t);
				}
				case "MULTIPOINT": {
					let n = this.parseMultiPointText_();
					if (!n || n.length === 0) return e.createMultiPoint();
					let r = n.map(t).map((t) => e.createPoint(t));
					return e.createMultiPoint(r);
				}
				case "MULTILINESTRING": {
					let n = this.parseMultiLineStringText_().map((n) => e.createLineString(n.map(t)));
					return e.createMultiLineString(n);
				}
				case "MULTIPOLYGON": {
					let t = this.parseMultiPolygonText_();
					if (!t || t.length === 0) return e.createMultiPolygon();
					let r = t.map(n);
					return e.createMultiPolygon(r);
				}
				default: throw Error("Invalid geometry type: " + i);
			}
		}
		throw Error(this.formatErrorMessage_());
	}
};
function uO(e) {
	if (e.isEmpty()) return "";
	let t = e.getCoordinate(), n = [t.x, t.y];
	return t.z !== void 0 && !Number.isNaN(t.z) && n.push(t.z), t.m !== void 0 && !Number.isNaN(t.m) && n.push(t.m), n.join(" ");
}
function dO(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + uO(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function fO(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push(yO(e.getGeometryN(n)));
	return t.join(", ");
}
function pO(e) {
	let t = e.getCoordinates().map((e) => {
		let t = [e.x, e.y];
		return e.z !== void 0 && !Number.isNaN(e.z) && t.push(e.z), e.m !== void 0 && !Number.isNaN(e.m) && t.push(e.m), t;
	}), n = [];
	for (let e = 0, r = t.length; e < r; ++e) n.push(t[e].join(" "));
	return n.join(", ");
}
function mO(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + pO(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function hO(e) {
	let t = [];
	t.push("(" + pO(e.getExteriorRing()) + ")");
	for (let n = 0, r = e.getNumInteriorRing(); n < r; ++n) t.push("(" + pO(e.getInteriorRingN(n)) + ")");
	return t.join(", ");
}
function gO(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + hO(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function _O(e) {
	let t = "";
	if (e.isEmpty()) return t;
	let n = e.getCoordinate();
	return n.z !== void 0 && !Number.isNaN(n.z) && (t += rO), n.m !== void 0 && !Number.isNaN(n.m) && (t += iO), t;
}
var vO = {
	Point: uO,
	LineString: pO,
	LinearRing: pO,
	Polygon: hO,
	MultiPoint: dO,
	MultiLineString: mO,
	MultiPolygon: gO,
	GeometryCollection: fO
};
function yO(e) {
	let t = e.getGeometryType(), n = vO[t];
	t = t.toUpperCase();
	let r = _O(e);
	if (r.length > 0 && (t += " " + r), e.isEmpty()) return t + " EMPTY";
	let i = n(e);
	return t + " (" + i + ")";
}
var bO = class {
	constructor(e) {
		this.geometryFactory = e || new JD(), this.precisionModel = this.geometryFactory.getPrecisionModel();
	}
	read(e) {
		return new lO(new cO(e), this.geometryFactory).parse();
	}
	write(e) {
		return yO(e);
	}
}, xO = class {
	constructor(e) {
		this.parser = new bO(e);
	}
	write(e) {
		return this.parser.write(e);
	}
	static toLineString(e, t) {
		if (arguments.length !== 2) throw Error("Not implemented");
		return "LINESTRING ( " + e.x + " " + e.y + ", " + t.x + " " + t.y + " )";
	}
}, SO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._component = null, this._segIndex = null, this._pt = null, arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, e.INSIDE_AREA, n);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._component = e, this._segIndex = t, this._pt = n;
		}
	}
	getSegmentIndex() {
		return this._segIndex;
	}
	getCoordinate() {
		return this._pt;
	}
	isInsideArea() {
		return this._segIndex === e.INSIDE_AREA;
	}
	toString() {
		return this._component.getGeometryType() + "[" + this._segIndex + "]-" + xO.toPoint(this._pt);
	}
	getGeometryComponent() {
		return this._component;
	}
};
SO.INSIDE_AREA = -1;
// node_modules/jsts/org/locationtech/jts/geom/util/LinearComponentExtracter.js
var CO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._lines = null, this._isForcedToLineString = !1, arguments.length === 1) {
			let e = arguments[0];
			this._lines = e;
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this._lines = e, this._isForcedToLineString = t;
		}
	}
	static getLines() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.getLines(t, !1);
		}
		if (arguments.length === 2) {
			if (U(arguments[0], JE) && U(arguments[1], JE)) {
				let t = arguments[0], n = arguments[1];
				for (let r = t.iterator(); r.hasNext();) {
					let t = r.next();
					e.getLines(t, n);
				}
				return n;
			}
			if (arguments[0] instanceof J && typeof arguments[1] == "boolean") {
				let t = arguments[0], n = arguments[1], r = new QE();
				return t.apply(new e(r, n)), r;
			}
			if (arguments[0] instanceof J && U(arguments[1], JE)) {
				let t = arguments[0], n = arguments[1];
				return t instanceof _D ? n.add(t) : t.apply(new e(n)), n;
			}
		} else if (arguments.length === 3) {
			if (typeof arguments[2] == "boolean" && U(arguments[0], JE) && U(arguments[1], JE)) {
				let t = arguments[0], n = arguments[1], r = arguments[2];
				for (let i = t.iterator(); i.hasNext();) {
					let t = i.next();
					e.getLines(t, n, r);
				}
				return n;
			}
			if (typeof arguments[2] == "boolean" && arguments[0] instanceof J && U(arguments[1], JE)) {
				let t = arguments[0], n = arguments[1], r = arguments[2];
				return t.apply(new e(n, r)), n;
			}
		}
	}
	static getGeometry() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return t.getFactory().buildGeometry(e.getLines(t));
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t.getFactory().buildGeometry(e.getLines(t, n));
		}
	}
	filter(e) {
		if (this._isForcedToLineString && e instanceof vD) {
			let t = e.getFactory().createLineString(e.getCoordinateSequence());
			return this._lines.add(t), null;
		}
		e instanceof _D && this._lines.add(e);
	}
	setForceToLineString(e) {
		this._isForcedToLineString = e;
	}
	get interfaces_() {
		return [KE];
	}
}, wO = class e {
	static pointToSegmentString(t, n) {
		if (n.length === 0) throw new W("Line array must contain at least one vertex");
		let r = t.distance(n[0]);
		for (let i = 0; i < n.length - 1; i++) {
			let a = e.pointToSegment(t, n[i], n[i + 1]);
			a < r && (r = a);
		}
		return r;
	}
	static segmentToSegment(t, n, r, i) {
		if (t.equals(n)) return e.pointToSegment(t, r, i);
		if (r.equals(i)) return e.pointToSegment(i, t, n);
		let a = !1;
		if (!sD.intersects(t, n, r, i)) a = !0;
		else {
			let e = (n.x - t.x) * (i.y - r.y) - (n.y - t.y) * (i.x - r.x);
			if (e === 0) a = !0;
			else {
				let o = (t.y - r.y) * (i.x - r.x) - (t.x - r.x) * (i.y - r.y), s = ((t.y - r.y) * (n.x - t.x) - (t.x - r.x) * (n.y - t.y)) / e, c = o / e;
				(c < 0 || c > 1 || s < 0 || s > 1) && (a = !0);
			}
		}
		return a ? aD.min(e.pointToSegment(t, r, i), e.pointToSegment(n, r, i), e.pointToSegment(r, t, n), e.pointToSegment(i, t, n)) : 0;
	}
	static pointToLinePerpendicular(e, t, n) {
		let r = (n.x - t.x) * (n.x - t.x) + (n.y - t.y) * (n.y - t.y), i = ((t.y - e.y) * (n.x - t.x) - (t.x - e.x) * (n.y - t.y)) / r;
		return Math.abs(i) * Math.sqrt(r);
	}
	static pointToSegment(e, t, n) {
		if (t.x === n.x && t.y === n.y) return e.distance(t);
		let r = (n.x - t.x) * (n.x - t.x) + (n.y - t.y) * (n.y - t.y), i = ((e.x - t.x) * (n.x - t.x) + (e.y - t.y) * (n.y - t.y)) / r;
		if (i <= 0) return e.distance(t);
		if (i >= 1) return e.distance(n);
		let a = ((t.y - e.y) * (n.x - t.x) - (t.x - e.x) * (n.y - t.y)) / r;
		return Math.abs(a) * Math.sqrt(r);
	}
}, Z = class e {
	static toLocationSymbol(t) {
		switch (t) {
			case e.EXTERIOR: return "e";
			case e.BOUNDARY: return "b";
			case e.INTERIOR: return "i";
			case e.NONE: return "-";
		}
		throw new W("Unknown location value: " + t);
	}
};
Z.INTERIOR = 0, Z.BOUNDARY = 1, Z.EXTERIOR = 2, Z.NONE = -1;
// node_modules/jsts/org/locationtech/jts/algorithm/Intersection.js
var TO = class {
	static intersection(e, t, n, r) {
		let i = e.x < t.x ? e.x : t.x, a = e.y < t.y ? e.y : t.y, o = e.x > t.x ? e.x : t.x, s = e.y > t.y ? e.y : t.y, c = n.x < r.x ? n.x : r.x, l = n.y < r.y ? n.y : r.y, u = n.x > r.x ? n.x : r.x, d = n.y > r.y ? n.y : r.y, f = i > c ? i : c, p = o < u ? o : u, m = a > l ? a : l, h = s < d ? s : d, g = (f + p) / 2, _ = (m + h) / 2, v = e.x - g, y = e.y - _, b = t.x - g, x = t.y - _, S = n.x - g, C = n.y - _, w = r.x - g, T = r.y - _, E = y - x, D = b - v, O = v * x - b * y, k = C - T, A = w - S, ee = S * T - w * C, te = D * ee - A * O, ne = k * O - E * ee, j = E * A - k * D, M = te / j, re = ne / j;
		return G.isNaN(M) || G.isInfinite(M) || G.isNaN(re) || G.isInfinite(re) ? null : new K(M + g, re + _);
	}
}, EO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._result = null, this._inputLines = [, ,].fill().map(() => [, ,]), this._intPt = [, ,].fill(null), this._intLineIndex = null, this._isProper = null, this._pa = null, this._pb = null, this._precisionModel = null, this._intPt[0] = new K(), this._intPt[1] = new K(), this._pa = this._intPt[0], this._pb = this._intPt[1], this._result = 0;
	}
	static nonRobustComputeEdgeDistance(e, t, n) {
		let r = e.x - t.x, i = e.y - t.y, a = Math.sqrt(r * r + i * i);
		return zE.isTrue(!(a === 0 && !e.equals(t)), "Invalid distance calculation"), a;
	}
	static computeEdgeDistance(e, t, n) {
		let r = Math.abs(n.x - t.x), i = Math.abs(n.y - t.y), a = -1;
		if (e.equals(t)) a = 0;
		else if (e.equals(n)) a = r > i ? r : i;
		else {
			let n = Math.abs(e.x - t.x), o = Math.abs(e.y - t.y);
			a = r > i ? n : o, a === 0 && !e.equals(t) && (a = Math.max(n, o));
		}
		return zE.isTrue(!(a === 0 && !e.equals(t)), "Bad distance calculation"), a;
	}
	computeIntersection(e, t, n, r) {
		this._inputLines[0][0] = e, this._inputLines[0][1] = t, this._inputLines[1][0] = n, this._inputLines[1][1] = r, this._result = this.computeIntersect(e, t, n, r);
	}
	getIntersectionNum() {
		return this._result;
	}
	computeIntLineIndex() {
		if (arguments.length === 0) this._intLineIndex === null && (this._intLineIndex = [, ,].fill().map(() => [, ,]), this.computeIntLineIndex(0), this.computeIntLineIndex(1));
		else if (arguments.length === 1) {
			let e = arguments[0];
			this.getEdgeDistance(e, 0) > this.getEdgeDistance(e, 1) ? (this._intLineIndex[e][0] = 0, this._intLineIndex[e][1] = 1) : (this._intLineIndex[e][0] = 1, this._intLineIndex[e][1] = 0);
		}
	}
	isInteriorIntersection() {
		if (arguments.length === 0) return !!(this.isInteriorIntersection(0) || this.isInteriorIntersection(1));
		if (arguments.length === 1) {
			let e = arguments[0];
			for (let t = 0; t < this._result; t++) if (!(this._intPt[t].equals2D(this._inputLines[e][0]) || this._intPt[t].equals2D(this._inputLines[e][1]))) return !0;
			return !1;
		}
	}
	getIntersection(e) {
		return this._intPt[e];
	}
	getEdgeDistance(t, n) {
		return e.computeEdgeDistance(this._intPt[n], this._inputLines[t][0], this._inputLines[t][1]);
	}
	isCollinear() {
		return this._result === e.COLLINEAR_INTERSECTION;
	}
	toString() {
		return xO.toLineString(this._inputLines[0][0], this._inputLines[0][1]) + " - " + xO.toLineString(this._inputLines[1][0], this._inputLines[1][1]) + this.getTopologySummary();
	}
	getEndpoint(e, t) {
		return this._inputLines[e][t];
	}
	getIndexAlongSegment(e, t) {
		return this.computeIntLineIndex(), this._intLineIndex[e][t];
	}
	getTopologySummary() {
		let e = new bD();
		return this.isEndPoint() && e.append(" endpoint"), this._isProper && e.append(" proper"), this.isCollinear() && e.append(" collinear"), e.toString();
	}
	isProper() {
		return this.hasIntersection() && this._isProper;
	}
	setPrecisionModel(e) {
		this._precisionModel = e;
	}
	isEndPoint() {
		return this.hasIntersection() && !this._isProper;
	}
	hasIntersection() {
		return this._result !== e.NO_INTERSECTION;
	}
	isIntersection(e) {
		for (let t = 0; t < this._result; t++) if (this._intPt[t].equals2D(e)) return !0;
		return !1;
	}
	getIntersectionAlongSegment(e, t) {
		return this.computeIntLineIndex(), this._intPt[this._intLineIndex[e][t]];
	}
};
EO.DONT_INTERSECT = 0, EO.DO_INTERSECT = 1, EO.COLLINEAR = 2, EO.NO_INTERSECTION = 0, EO.POINT_INTERSECTION = 1, EO.COLLINEAR_INTERSECTION = 2;
// node_modules/jsts/org/locationtech/jts/algorithm/RobustLineIntersector.js
var DO = class e extends EO {
	constructor() {
		super();
	}
	static nearestEndpoint(e, t, n, r) {
		let i = e, a = wO.pointToSegment(e, n, r), o = wO.pointToSegment(t, n, r);
		return o < a && (a = o, i = t), o = wO.pointToSegment(n, e, t), o < a && (a = o, i = n), o = wO.pointToSegment(r, e, t), o < a && (a = o, i = r), i;
	}
	isInSegmentEnvelopes(e) {
		let t = new sD(this._inputLines[0][0], this._inputLines[0][1]), n = new sD(this._inputLines[1][0], this._inputLines[1][1]);
		return t.contains(e) && n.contains(e);
	}
	computeIntersection() {
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isProper = !1, sD.intersects(t, n, e) && GD.index(t, n, e) === 0 && GD.index(n, t, e) === 0) return this._isProper = !0, (e.equals(t) || e.equals(n)) && (this._isProper = !1), this._result = EO.POINT_INTERSECTION, null;
			this._result = EO.NO_INTERSECTION;
		} else return super.computeIntersection.apply(this, arguments);
	}
	intersection(t, n, r, i) {
		let a = this.intersectionSafe(t, n, r, i);
		return this.isInSegmentEnvelopes(a) || (a = new K(e.nearestEndpoint(t, n, r, i))), this._precisionModel !== null && this._precisionModel.makePrecise(a), a;
	}
	checkDD(e, t, n, r, i) {
		let a = WD.intersection(e, t, n, r), o = this.isInSegmentEnvelopes(a);
		oD.out.println("DD in env = " + o + "  --------------------- " + a), i.distance(a) > 1e-4 && oD.out.println("Distance = " + i.distance(a));
	}
	intersectionSafe(t, n, r, i) {
		let a = TO.intersection(t, n, r, i);
		return a === null && (a = e.nearestEndpoint(t, n, r, i)), a;
	}
	computeCollinearIntersection(e, t, n, r) {
		let i = sD.intersects(e, t, n), a = sD.intersects(e, t, r), o = sD.intersects(n, r, e), s = sD.intersects(n, r, t);
		return i && a ? (this._intPt[0] = n, this._intPt[1] = r, EO.COLLINEAR_INTERSECTION) : o && s ? (this._intPt[0] = e, this._intPt[1] = t, EO.COLLINEAR_INTERSECTION) : i && o ? (this._intPt[0] = n, this._intPt[1] = e, n.equals(e) && !a && !s ? EO.POINT_INTERSECTION : EO.COLLINEAR_INTERSECTION) : i && s ? (this._intPt[0] = n, this._intPt[1] = t, n.equals(t) && !a && !o ? EO.POINT_INTERSECTION : EO.COLLINEAR_INTERSECTION) : a && o ? (this._intPt[0] = r, this._intPt[1] = e, r.equals(e) && !i && !s ? EO.POINT_INTERSECTION : EO.COLLINEAR_INTERSECTION) : a && s ? (this._intPt[0] = r, this._intPt[1] = t, r.equals(t) && !i && !o ? EO.POINT_INTERSECTION : EO.COLLINEAR_INTERSECTION) : EO.NO_INTERSECTION;
	}
	computeIntersect(e, t, n, r) {
		if (this._isProper = !1, !sD.intersects(e, t, n, r)) return EO.NO_INTERSECTION;
		let i = GD.index(e, t, n), a = GD.index(e, t, r);
		if (i > 0 && a > 0 || i < 0 && a < 0) return EO.NO_INTERSECTION;
		let o = GD.index(n, r, e), s = GD.index(n, r, t);
		return o > 0 && s > 0 || o < 0 && s < 0 ? EO.NO_INTERSECTION : i === 0 && a === 0 && o === 0 && s === 0 ? this.computeCollinearIntersection(e, t, n, r) : (i === 0 || a === 0 || o === 0 || s === 0 ? (this._isProper = !1, e.equals2D(n) || e.equals2D(r) ? this._intPt[0] = e : t.equals2D(n) || t.equals2D(r) ? this._intPt[0] = t : i === 0 ? this._intPt[0] = new K(n) : a === 0 ? this._intPt[0] = new K(r) : o === 0 ? this._intPt[0] = new K(e) : s === 0 && (this._intPt[0] = new K(t))) : (this._isProper = !0, this._intPt[0] = this.intersection(e, t, n, r)), EO.POINT_INTERSECTION);
	}
}, OO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._p = null, this._crossingCount = 0, this._isPointOnSegment = !1;
		let e = arguments[0];
		this._p = e;
	}
	static locatePointInRing() {
		if (arguments[0] instanceof K && U(arguments[1], Y)) {
			let t = arguments[0], n = arguments[1], r = new e(t), i = new K(), a = new K();
			for (let e = 1; e < n.size(); e++) if (n.getCoordinate(e, i), n.getCoordinate(e - 1, a), r.countSegment(i, a), r.isOnSegment()) return r.getLocation();
			return r.getLocation();
		}
		if (arguments[0] instanceof K && arguments[1] instanceof Array) {
			let t = arguments[0], n = arguments[1], r = new e(t);
			for (let e = 1; e < n.length; e++) {
				let t = n[e], i = n[e - 1];
				if (r.countSegment(t, i), r.isOnSegment()) return r.getLocation();
			}
			return r.getLocation();
		}
	}
	getLocation() {
		return this._isPointOnSegment ? Z.BOUNDARY : this._crossingCount % 2 == 1 ? Z.INTERIOR : Z.EXTERIOR;
	}
	isPointInPolygon() {
		return this.getLocation() !== Z.EXTERIOR;
	}
	isOnSegment() {
		return this._isPointOnSegment;
	}
	countSegment(e, t) {
		if (e.x < this._p.x && t.x < this._p.x) return null;
		if (this._p.x === t.x && this._p.y === t.y) return this._isPointOnSegment = !0, null;
		if (e.y === this._p.y && t.y === this._p.y) {
			let n = e.x, r = t.x;
			return n > r && (n = t.x, r = e.x), this._p.x >= n && this._p.x <= r && (this._isPointOnSegment = !0), null;
		}
		if (e.y > this._p.y && t.y <= this._p.y || t.y > this._p.y && e.y <= this._p.y) {
			let n = GD.index(e, t, this._p);
			if (n === GD.COLLINEAR) return this._isPointOnSegment = !0, null;
			t.y < e.y && (n = -n), n === GD.LEFT && this._crossingCount++;
		}
	}
}, kO = class e {
	static isInRing(t, n) {
		return e.locateInRing(t, n) !== Z.EXTERIOR;
	}
	static locateInRing(e, t) {
		return OO.locatePointInRing(e, t);
	}
	static isOnLine() {
		if (arguments[0] instanceof K && U(arguments[1], Y)) {
			let e = arguments[0], t = arguments[1], n = new DO(), r = new K(), i = new K(), a = t.size();
			for (let o = 1; o < a; o++) if (t.getCoordinate(o - 1, r), t.getCoordinate(o, i), n.computeIntersection(e, r, i), n.hasIntersection()) return !0;
			return !1;
		}
		if (arguments[0] instanceof K && arguments[1] instanceof Array) {
			let e = arguments[0], t = arguments[1], n = new DO();
			for (let r = 1; r < t.length; r++) {
				let i = t[r - 1], a = t[r];
				if (n.computeIntersection(e, i, a), n.hasIntersection()) return !0;
			}
			return !1;
		}
	}
}, AO = class {
	isInBoundary(e) {}
}, jO = class {
	isInBoundary(e) {
		return e % 2 == 1;
	}
	get interfaces_() {
		return [AO];
	}
}, MO = class {
	isInBoundary(e) {
		return e > 0;
	}
	get interfaces_() {
		return [AO];
	}
}, NO = class {
	isInBoundary(e) {
		return e > 1;
	}
	get interfaces_() {
		return [AO];
	}
}, PO = class {
	isInBoundary(e) {
		return e === 1;
	}
	get interfaces_() {
		return [AO];
	}
};
AO.Mod2BoundaryNodeRule = jO, AO.EndPointBoundaryNodeRule = MO, AO.MultiValentEndPointBoundaryNodeRule = NO, AO.MonoValentEndPointBoundaryNodeRule = PO, AO.MOD2_BOUNDARY_RULE = new jO(), AO.ENDPOINT_BOUNDARY_RULE = new MO(), AO.MULTIVALENT_ENDPOINT_BOUNDARY_RULE = new NO(), AO.MONOVALENT_ENDPOINT_BOUNDARY_RULE = new PO(), AO.OGC_SFS_BOUNDARY_RULE = AO.MOD2_BOUNDARY_RULE;
// node_modules/jsts/java/util/Iterator.js
var FO = class {
	hasNext() {}
	next() {}
	remove() {}
}, IO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._parent = null, this._atStart = null, this._max = null, this._index = null, this._subcollectionIterator = null;
		let e = arguments[0];
		this._parent = e, this._atStart = !0, this._index = 0, this._max = e.getNumGeometries();
	}
	static isAtomic(e) {
		return !(e instanceof OD);
	}
	next() {
		if (this._atStart) return this._atStart = !1, e.isAtomic(this._parent) && this._index++, this._parent;
		if (this._subcollectionIterator !== null) {
			if (this._subcollectionIterator.hasNext()) return this._subcollectionIterator.next();
			this._subcollectionIterator = null;
		}
		if (this._index >= this._max) throw new ZE();
		let t = this._parent.getGeometryN(this._index++);
		return t instanceof OD ? (this._subcollectionIterator = new e(t), this._subcollectionIterator.next()) : t;
	}
	hasNext() {
		if (this._atStart) return !0;
		if (this._subcollectionIterator !== null) {
			if (this._subcollectionIterator.hasNext()) return !0;
			this._subcollectionIterator = null;
		}
		return !(this._index >= this._max);
	}
	remove() {
		throw new qE(this.getClass().getName());
	}
	get interfaces_() {
		return [FO];
	}
}, LO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._boundaryRule = AO.OGC_SFS_BOUNDARY_RULE, this._isIn = null, this._numBoundaries = null, arguments.length !== 0 && arguments.length === 1) {
			let e = arguments[0];
			if (e === null) throw new W("Rule must be non-null");
			this._boundaryRule = e;
		}
	}
	locateInPolygonRing(e, t) {
		return t.getEnvelopeInternal().intersects(e) ? kO.locateInRing(e, t.getCoordinates()) : Z.EXTERIOR;
	}
	intersects(e, t) {
		return this.locate(e, t) !== Z.EXTERIOR;
	}
	updateLocationInfo(e) {
		e === Z.INTERIOR && (this._isIn = !0), e === Z.BOUNDARY && this._numBoundaries++;
	}
	computeLocation(e, t) {
		if (t instanceof VD && this.updateLocationInfo(this.locateOnPoint(e, t)), t instanceof _D) this.updateLocationInfo(this.locateOnLineString(e, t));
		else if (t instanceof KD) this.updateLocationInfo(this.locateInPolygon(e, t));
		else if (t instanceof RD) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateOnLineString(e, r));
			}
		} else if (t instanceof AD) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateInPolygon(e, r));
			}
		} else if (t instanceof OD) {
			let n = new IO(t);
			for (; n.hasNext();) {
				let r = n.next();
				r !== t && this.computeLocation(e, r);
			}
		}
	}
	locateOnPoint(e, t) {
		return t.getCoordinate().equals2D(e) ? Z.INTERIOR : Z.EXTERIOR;
	}
	locateOnLineString(e, t) {
		if (!t.getEnvelopeInternal().intersects(e)) return Z.EXTERIOR;
		let n = t.getCoordinateSequence();
		return !t.isClosed() && (e.equals(n.getCoordinate(0)) || e.equals(n.getCoordinate(n.size() - 1))) ? Z.BOUNDARY : kO.isOnLine(e, n) ? Z.INTERIOR : Z.EXTERIOR;
	}
	locateInPolygon(e, t) {
		if (t.isEmpty()) return Z.EXTERIOR;
		let n = t.getExteriorRing(), r = this.locateInPolygonRing(e, n);
		if (r === Z.EXTERIOR) return Z.EXTERIOR;
		if (r === Z.BOUNDARY) return Z.BOUNDARY;
		for (let n = 0; n < t.getNumInteriorRing(); n++) {
			let r = t.getInteriorRingN(n), i = this.locateInPolygonRing(e, r);
			if (i === Z.INTERIOR) return Z.EXTERIOR;
			if (i === Z.BOUNDARY) return Z.BOUNDARY;
		}
		return Z.INTERIOR;
	}
	locate(e, t) {
		return t.isEmpty() ? Z.EXTERIOR : t instanceof _D ? this.locateOnLineString(e, t) : t instanceof KD ? this.locateInPolygon(e, t) : (this._isIn = !1, this._numBoundaries = 0, this.computeLocation(e, t), this._boundaryRule.isInBoundary(this._numBoundaries) ? Z.BOUNDARY : this._numBoundaries > 0 || this._isIn ? Z.INTERIOR : Z.EXTERIOR);
	}
}, RO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._comps = null;
		let e = arguments[0];
		this._comps = e;
	}
	static getPolygons() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.getPolygons(t, new QE());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof KD ? n.add(t) : t instanceof OD && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof KD && this._comps.add(e);
	}
	get interfaces_() {
		return [hD];
	}
}, zO = {
	reverseOrder: function() {
		return { compare(e, t) {
			return t.compareTo(e);
		} };
	},
	min: function(e) {
		return zO.sort(e), e.get(0);
	},
	sort: function(e, t) {
		let n = e.toArray();
		t ? DD.sort(n, t) : DD.sort(n);
		let r = e.iterator();
		for (let e = 0, t = n.length; e < t; e++) r.next(), r.set(n[e]);
	},
	singletonList: function(e) {
		let t = new QE();
		return t.add(e), t;
	}
}, BO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._pts = null;
		let e = arguments[0];
		this._pts = e;
	}
	static getPoints() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return t instanceof VD ? zO.singletonList(t) : e.getPoints(t, new QE());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof VD ? n.add(t) : t instanceof OD && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof VD && this._pts.add(e);
	}
	get interfaces_() {
		return [hD];
	}
}, VO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._locations = null;
		let e = arguments[0];
		this._locations = e;
	}
	static getLocations(t) {
		let n = new QE();
		return t.apply(new e(n)), n;
	}
	filter(e) {
		if (e.isEmpty()) return null;
		(e instanceof VD || e instanceof _D || e instanceof KD) && this._locations.add(new SO(e, 0, e.getCoordinate()));
	}
	get interfaces_() {
		return [hD];
	}
}, HO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.p0 = null, this.p1 = null, arguments.length === 0) e.constructor_.call(this, new K(), new K());
		else if (arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t.p0, t.p1);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.p0 = e, this.p1 = t;
		} else if (arguments.length === 4) {
			let t = arguments[0], n = arguments[1], r = arguments[2], i = arguments[3];
			e.constructor_.call(this, new K(t, n), new K(r, i));
		}
	}
	static midPoint(e, t) {
		return new K((e.x + t.x) / 2, (e.y + t.y) / 2);
	}
	minX() {
		return Math.min(this.p0.x, this.p1.x);
	}
	orientationIndex() {
		if (arguments[0] instanceof e) {
			let e = arguments[0], t = GD.index(this.p0, this.p1, e.p0), n = GD.index(this.p0, this.p1, e.p1);
			return t >= 0 && n >= 0 || t <= 0 && n <= 0 ? Math.max(t, n) : 0;
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return GD.index(this.p0, this.p1, e);
		}
	}
	toGeometry(e) {
		return e.createLineString([this.p0, this.p1]);
	}
	isVertical() {
		return this.p0.x === this.p1.x;
	}
	minY() {
		return Math.min(this.p0.y, this.p1.y);
	}
	midPoint() {
		return e.midPoint(this.p0, this.p1);
	}
	maxY() {
		return Math.max(this.p0.y, this.p1.y);
	}
	pointAlongOffset(e, t) {
		let n = this.p0.x + e * (this.p1.x - this.p0.x), r = this.p0.y + e * (this.p1.y - this.p0.y), i = this.p1.x - this.p0.x, a = this.p1.y - this.p0.y, o = Math.sqrt(i * i + a * a), s = 0, c = 0;
		if (t !== 0) {
			if (o <= 0) throw new BD("Cannot compute offset from zero-length line segment");
			s = t * i / o, c = t * a / o;
		}
		return new K(n - c, r + s);
	}
	setCoordinates() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.setCoordinates(e.p0, e.p1);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.p0.x = e.x, this.p0.y = e.y, this.p1.x = t.x, this.p1.y = t.y;
		}
	}
	segmentFraction(e) {
		let t = this.projectionFactor(e);
		return t < 0 ? t = 0 : (t > 1 || G.isNaN(t)) && (t = 1), t;
	}
	toString() {
		return "LINESTRING( " + this.p0.x + " " + this.p0.y + ", " + this.p1.x + " " + this.p1.y + ")";
	}
	distance() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			return wO.segmentToSegment(this.p0, this.p1, e.p0, e.p1);
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return wO.pointToSegment(e, this.p0, this.p1);
		}
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		return this.p0.equals(n.p0) && this.p1.equals(n.p1);
	}
	intersection(e) {
		let t = new DO();
		return t.computeIntersection(this.p0, this.p1, e.p0, e.p1), t.hasIntersection() ? t.getIntersection(0) : null;
	}
	project() {
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			if (e.equals(this.p0) || e.equals(this.p1)) return new K(e);
			let t = this.projectionFactor(e), n = new K();
			return n.x = this.p0.x + t * (this.p1.x - this.p0.x), n.y = this.p0.y + t * (this.p1.y - this.p0.y), n;
		}
		if (arguments[0] instanceof e) {
			let t = arguments[0], n = this.projectionFactor(t.p0), r = this.projectionFactor(t.p1);
			if (n >= 1 && r >= 1 || n <= 0 && r <= 0) return null;
			let i = this.project(t.p0);
			n < 0 && (i = this.p0), n > 1 && (i = this.p1);
			let a = this.project(t.p1);
			return r < 0 && (a = this.p0), r > 1 && (a = this.p1), new e(i, a);
		}
	}
	normalize() {
		this.p1.compareTo(this.p0) < 0 && this.reverse();
	}
	angle() {
		return Math.atan2(this.p1.y - this.p0.y, this.p1.x - this.p0.x);
	}
	getCoordinate(e) {
		return e === 0 ? this.p0 : this.p1;
	}
	distancePerpendicular(e) {
		return wO.pointToLinePerpendicular(e, this.p0, this.p1);
	}
	closestPoint(e) {
		let t = this.projectionFactor(e);
		return t > 0 && t < 1 ? this.project(e) : this.p0.distance(e) < this.p1.distance(e) ? this.p0 : this.p1;
	}
	projectionFactor(e) {
		if (e.equals(this.p0)) return 0;
		if (e.equals(this.p1)) return 1;
		let t = this.p1.x - this.p0.x, n = this.p1.y - this.p0.y, r = t * t + n * n;
		return r <= 0 ? G.NaN : ((e.x - this.p0.x) * t + (e.y - this.p0.y) * n) / r;
	}
	closestPoints(e) {
		let t = this.intersection(e);
		if (t !== null) return [t, t];
		let n = [, ,].fill(null), r = G.MAX_VALUE, i = null, a = this.closestPoint(e.p0);
		r = a.distance(e.p0), n[0] = a, n[1] = e.p0;
		let o = this.closestPoint(e.p1);
		i = o.distance(e.p1), i < r && (r = i, n[0] = o, n[1] = e.p1);
		let s = e.closestPoint(this.p0);
		i = s.distance(this.p0), i < r && (r = i, n[0] = this.p0, n[1] = s);
		let c = e.closestPoint(this.p1);
		return i = c.distance(this.p1), i < r && (r = i, n[0] = this.p1, n[1] = c), n;
	}
	maxX() {
		return Math.max(this.p0.x, this.p1.x);
	}
	getLength() {
		return this.p0.distance(this.p1);
	}
	compareTo(e) {
		let t = e, n = this.p0.compareTo(t.p0);
		return n === 0 ? this.p1.compareTo(t.p1) : n;
	}
	reverse() {
		let e = this.p0;
		this.p0 = this.p1, this.p1 = e;
	}
	equalsTopo(e) {
		return this.p0.equals(e.p0) && this.p1.equals(e.p1) || this.p0.equals(e.p1) && this.p1.equals(e.p0);
	}
	lineIntersection(e) {
		return TO.intersection(this.p0, this.p1, e.p0, e.p1);
	}
	isHorizontal() {
		return this.p0.y === this.p1.y;
	}
	reflect(e) {
		let t = this.p1.getY() - this.p0.getY(), n = this.p0.getX() - this.p1.getX(), r = this.p0.getY() * (this.p1.getX() - this.p0.getX()) - this.p0.getX() * (this.p1.getY() - this.p0.getY()), i = t * t + n * n, a = t * t - n * n, o = e.getX(), s = e.getY();
		return new K((-a * o - 2 * t * n * s - 2 * t * r) / i, (a * s - 2 * t * n * o - 2 * n * r) / i);
	}
	pointAlong(e) {
		let t = new K();
		return t.x = this.p0.x + e * (this.p1.x - this.p0.x), t.y = this.p0.y + e * (this.p1.y - this.p0.y), t;
	}
	hashCode() {
		let e = G.doubleToLongBits(this.p0.x);
		e ^= G.doubleToLongBits(this.p0.y) * 31;
		let t = Math.trunc(e) ^ Math.trunc(e >> 32), n = G.doubleToLongBits(this.p1.x);
		return n ^= G.doubleToLongBits(this.p1.y) * 31, t ^ (Math.trunc(n) ^ Math.trunc(n >> 32));
	}
	get interfaces_() {
		return [FE, IE];
	}
}, UO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._geom = null, this._terminateDistance = 0, this._ptLocator = new LO(), this._minDistanceLocation = null, this._minDistance = G.MAX_VALUE, arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, 0);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._geom = [, ,].fill(null), this._geom[0] = e, this._geom[1] = t, this._terminateDistance = n;
		}
	}
	static distance(t, n) {
		return new e(t, n).distance();
	}
	static isWithinDistance(t, n, r) {
		return t.getEnvelopeInternal().distance(n.getEnvelopeInternal()) > r ? !1 : new e(t, n, r).distance() <= r;
	}
	static nearestPoints(t, n) {
		return new e(t, n).nearestPoints();
	}
	computeContainmentDistance() {
		if (arguments.length === 0) {
			let e = [, ,].fill(null);
			if (this.computeContainmentDistance(0, e), this._minDistance <= this._terminateDistance) return null;
			this.computeContainmentDistance(1, e);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = this._geom[e];
			if (n.getDimension() < 2) return null;
			let r = 1 - e, i = RO.getPolygons(n);
			if (i.size() > 0) {
				let n = VO.getLocations(this._geom[r]);
				if (this.computeContainmentDistance(n, i, t), this._minDistance <= this._terminateDistance) return this._minDistanceLocation[r] = t[0], this._minDistanceLocation[e] = t[1], null;
			}
		} else if (arguments.length === 3) {
			if (arguments[2] instanceof Array && U(arguments[0], XE) && U(arguments[1], XE)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				for (let r = 0; r < e.size(); r++) {
					let i = e.get(r);
					for (let e = 0; e < t.size(); e++) if (this.computeContainmentDistance(i, t.get(e), n), this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof SO && arguments[1] instanceof KD) {
				let e = arguments[0], t = arguments[1], n = arguments[2], r = e.getCoordinate();
				if (Z.EXTERIOR !== this._ptLocator.locate(r, t)) return this._minDistance = 0, n[0] = e, n[1] = new SO(t, r), null;
			}
		}
	}
	computeMinDistanceLinesPoints(e, t, n) {
		for (let r = 0; r < e.size(); r++) {
			let i = e.get(r);
			for (let e = 0; e < t.size(); e++) {
				let r = t.get(e);
				if (this.computeMinDistance(i, r, n), this._minDistance <= this._terminateDistance) return null;
			}
		}
	}
	computeFacetDistance() {
		let e = [, ,].fill(null), t = CO.getLines(this._geom[0]), n = CO.getLines(this._geom[1]), r = BO.getPoints(this._geom[0]), i = BO.getPoints(this._geom[1]);
		if (this.computeMinDistanceLines(t, n, e), this.updateMinDistance(e, !1), this._minDistance <= this._terminateDistance || (e[0] = null, e[1] = null, this.computeMinDistanceLinesPoints(t, i, e), this.updateMinDistance(e, !1), this._minDistance <= this._terminateDistance) || (e[0] = null, e[1] = null, this.computeMinDistanceLinesPoints(n, r, e), this.updateMinDistance(e, !0), this._minDistance <= this._terminateDistance)) return null;
		e[0] = null, e[1] = null, this.computeMinDistancePoints(r, i, e), this.updateMinDistance(e, !1);
	}
	nearestLocations() {
		return this.computeMinDistance(), this._minDistanceLocation;
	}
	updateMinDistance(e, t) {
		if (e[0] === null) return null;
		t ? (this._minDistanceLocation[0] = e[1], this._minDistanceLocation[1] = e[0]) : (this._minDistanceLocation[0] = e[0], this._minDistanceLocation[1] = e[1]);
	}
	nearestPoints() {
		return this.computeMinDistance(), [this._minDistanceLocation[0].getCoordinate(), this._minDistanceLocation[1].getCoordinate()];
	}
	computeMinDistance() {
		if (arguments.length === 0) {
			if (this._minDistanceLocation !== null || (this._minDistanceLocation = [, ,].fill(null), this.computeContainmentDistance(), this._minDistance <= this._terminateDistance)) return null;
			this.computeFacetDistance();
		} else if (arguments.length === 3) {
			if (arguments[2] instanceof Array && arguments[0] instanceof _D && arguments[1] instanceof VD) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinate();
				for (let a = 0; a < r.length - 1; a++) {
					let o = wO.pointToSegment(i, r[a], r[a + 1]);
					if (o < this._minDistance) {
						this._minDistance = o;
						let s = new HO(r[a], r[a + 1]).closestPoint(i);
						n[0] = new SO(e, a, s), n[1] = new SO(t, 0, i);
					}
					if (this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof _D && arguments[1] instanceof _D) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinates();
				for (let a = 0; a < r.length - 1; a++) {
					let o = new sD(r[a], r[a + 1]);
					if (!(o.distance(t.getEnvelopeInternal()) > this._minDistance)) for (let s = 0; s < i.length - 1; s++) {
						let c = new sD(i[s], i[s + 1]);
						if (o.distance(c) > this._minDistance) continue;
						let l = wO.segmentToSegment(r[a], r[a + 1], i[s], i[s + 1]);
						if (l < this._minDistance) {
							this._minDistance = l;
							let o = new HO(r[a], r[a + 1]), c = new HO(i[s], i[s + 1]), u = o.closestPoints(c);
							n[0] = new SO(e, a, u[0]), n[1] = new SO(t, s, u[1]);
						}
						if (this._minDistance <= this._terminateDistance) return null;
					}
				}
			}
		}
	}
	computeMinDistancePoints(e, t, n) {
		for (let r = 0; r < e.size(); r++) {
			let i = e.get(r);
			for (let e = 0; e < t.size(); e++) {
				let r = t.get(e), a = i.getCoordinate().distance(r.getCoordinate());
				if (a < this._minDistance && (this._minDistance = a, n[0] = new SO(i, 0, i.getCoordinate()), n[1] = new SO(r, 0, r.getCoordinate())), this._minDistance <= this._terminateDistance) return null;
			}
		}
	}
	distance() {
		if (this._geom[0] === null || this._geom[1] === null) throw new W("null geometries are not supported");
		return this._geom[0].isEmpty() || this._geom[1].isEmpty() ? 0 : (this.computeMinDistance(), this._minDistance);
	}
	computeMinDistanceLines(e, t, n) {
		for (let r = 0; r < e.size(); r++) {
			let i = e.get(r);
			for (let e = 0; e < t.size(); e++) {
				let r = t.get(e);
				if (this.computeMinDistance(i, r, n), this._minDistance <= this._terminateDistance) return null;
			}
		}
	}
}, WO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._matrix = null, arguments.length === 0) this._matrix = [
			,
			,
			,
		].fill().map(() => [
			,
			,
			,
		]), this.setAll(q.FALSE);
		else if (arguments.length === 1) {
			if (typeof arguments[0] == "string") {
				let t = arguments[0];
				e.constructor_.call(this), this.set(t);
			} else if (arguments[0] instanceof e) {
				let t = arguments[0];
				e.constructor_.call(this), this._matrix[Z.INTERIOR][Z.INTERIOR] = t._matrix[Z.INTERIOR][Z.INTERIOR], this._matrix[Z.INTERIOR][Z.BOUNDARY] = t._matrix[Z.INTERIOR][Z.BOUNDARY], this._matrix[Z.INTERIOR][Z.EXTERIOR] = t._matrix[Z.INTERIOR][Z.EXTERIOR], this._matrix[Z.BOUNDARY][Z.INTERIOR] = t._matrix[Z.BOUNDARY][Z.INTERIOR], this._matrix[Z.BOUNDARY][Z.BOUNDARY] = t._matrix[Z.BOUNDARY][Z.BOUNDARY], this._matrix[Z.BOUNDARY][Z.EXTERIOR] = t._matrix[Z.BOUNDARY][Z.EXTERIOR], this._matrix[Z.EXTERIOR][Z.INTERIOR] = t._matrix[Z.EXTERIOR][Z.INTERIOR], this._matrix[Z.EXTERIOR][Z.BOUNDARY] = t._matrix[Z.EXTERIOR][Z.BOUNDARY], this._matrix[Z.EXTERIOR][Z.EXTERIOR] = t._matrix[Z.EXTERIOR][Z.EXTERIOR];
			}
		}
	}
	static isTrue(e) {
		return e >= 0 || e === q.TRUE;
	}
	static matches() {
		if (Number.isInteger(arguments[0]) && typeof arguments[1] == "string") {
			let e = arguments[0], t = arguments[1];
			return t === q.SYM_DONTCARE || t === q.SYM_TRUE && (e >= 0 || e === q.TRUE) || t === q.SYM_FALSE && e === q.FALSE || t === q.SYM_P && e === q.P || t === q.SYM_L && e === q.L || t === q.SYM_A && e === q.A;
		}
		if (typeof arguments[0] == "string" && typeof arguments[1] == "string") {
			let t = arguments[0], n = arguments[1];
			return new e(t).matches(n);
		}
	}
	isIntersects() {
		return !this.isDisjoint();
	}
	set() {
		if (arguments.length === 1) {
			let e = arguments[0];
			for (let t = 0; t < e.length; t++) {
				let n = Math.trunc(t / 3), r = t % 3;
				this._matrix[n][r] = q.toDimensionValue(e.charAt(t));
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._matrix[e][t] = n;
		}
	}
	isContains() {
		return e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && this._matrix[Z.EXTERIOR][Z.INTERIOR] === q.FALSE && this._matrix[Z.EXTERIOR][Z.BOUNDARY] === q.FALSE;
	}
	isWithin() {
		return e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && this._matrix[Z.INTERIOR][Z.EXTERIOR] === q.FALSE && this._matrix[Z.BOUNDARY][Z.EXTERIOR] === q.FALSE;
	}
	isTouches(t, n) {
		return t > n ? this.isTouches(n, t) : t === q.A && n === q.A || t === q.L && n === q.L || t === q.L && n === q.A || t === q.P && n === q.A || t === q.P && n === q.L ? this._matrix[Z.INTERIOR][Z.INTERIOR] === q.FALSE && (e.isTrue(this._matrix[Z.INTERIOR][Z.BOUNDARY]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.INTERIOR]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.BOUNDARY])) : !1;
	}
	isOverlaps(t, n) {
		return t === q.P && n === q.P || t === q.A && n === q.A ? e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && e.isTrue(this._matrix[Z.INTERIOR][Z.EXTERIOR]) && e.isTrue(this._matrix[Z.EXTERIOR][Z.INTERIOR]) : t === q.L && n === q.L && this._matrix[Z.INTERIOR][Z.INTERIOR] === 1 && e.isTrue(this._matrix[Z.INTERIOR][Z.EXTERIOR]) && e.isTrue(this._matrix[Z.EXTERIOR][Z.INTERIOR]);
	}
	isEquals(t, n) {
		return t === n && e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && this._matrix[Z.INTERIOR][Z.EXTERIOR] === q.FALSE && this._matrix[Z.BOUNDARY][Z.EXTERIOR] === q.FALSE && this._matrix[Z.EXTERIOR][Z.INTERIOR] === q.FALSE && this._matrix[Z.EXTERIOR][Z.BOUNDARY] === q.FALSE;
	}
	matches(t) {
		if (t.length !== 9) throw new W("Should be length 9: " + t);
		for (let n = 0; n < 3; n++) for (let r = 0; r < 3; r++) if (!e.matches(this._matrix[n][r], t.charAt(3 * n + r))) return !1;
		return !0;
	}
	add(e) {
		for (let t = 0; t < 3; t++) for (let n = 0; n < 3; n++) this.setAtLeast(t, n, e.get(t, n));
	}
	isDisjoint() {
		return this._matrix[Z.INTERIOR][Z.INTERIOR] === q.FALSE && this._matrix[Z.INTERIOR][Z.BOUNDARY] === q.FALSE && this._matrix[Z.BOUNDARY][Z.INTERIOR] === q.FALSE && this._matrix[Z.BOUNDARY][Z.BOUNDARY] === q.FALSE;
	}
	isCrosses(t, n) {
		return t === q.P && n === q.L || t === q.P && n === q.A || t === q.L && n === q.A ? e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && e.isTrue(this._matrix[Z.INTERIOR][Z.EXTERIOR]) : t === q.L && n === q.P || t === q.A && n === q.P || t === q.A && n === q.L ? e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) && e.isTrue(this._matrix[Z.EXTERIOR][Z.INTERIOR]) : t === q.L && n === q.L && this._matrix[Z.INTERIOR][Z.INTERIOR] === 0;
	}
	isCovers() {
		return (e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) || e.isTrue(this._matrix[Z.INTERIOR][Z.BOUNDARY]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.INTERIOR]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.BOUNDARY])) && this._matrix[Z.EXTERIOR][Z.INTERIOR] === q.FALSE && this._matrix[Z.EXTERIOR][Z.BOUNDARY] === q.FALSE;
	}
	isCoveredBy() {
		return (e.isTrue(this._matrix[Z.INTERIOR][Z.INTERIOR]) || e.isTrue(this._matrix[Z.INTERIOR][Z.BOUNDARY]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.INTERIOR]) || e.isTrue(this._matrix[Z.BOUNDARY][Z.BOUNDARY])) && this._matrix[Z.INTERIOR][Z.EXTERIOR] === q.FALSE && this._matrix[Z.BOUNDARY][Z.EXTERIOR] === q.FALSE;
	}
	setAtLeast() {
		if (arguments.length === 1) {
			let e = arguments[0];
			for (let t = 0; t < e.length; t++) {
				let n = Math.trunc(t / 3), r = t % 3;
				this.setAtLeast(n, r, q.toDimensionValue(e.charAt(t)));
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._matrix[e][t] < n && (this._matrix[e][t] = n);
		}
	}
	setAtLeastIfValid(e, t, n) {
		e >= 0 && t >= 0 && this.setAtLeast(e, t, n);
	}
	toString() {
		let e = new bD("123456789");
		for (let t = 0; t < 3; t++) for (let n = 0; n < 3; n++) e.setCharAt(3 * t + n, q.toDimensionSymbol(this._matrix[t][n]));
		return e.toString();
	}
	setAll(e) {
		for (let t = 0; t < 3; t++) for (let n = 0; n < 3; n++) this._matrix[t][n] = e;
	}
	get(e, t) {
		return this._matrix[e][t];
	}
	transpose() {
		let e = this._matrix[1][0];
		return this._matrix[1][0] = this._matrix[0][1], this._matrix[0][1] = e, e = this._matrix[2][0], this._matrix[2][0] = this._matrix[0][2], this._matrix[0][2] = e, e = this._matrix[2][1], this._matrix[2][1] = this._matrix[1][2], this._matrix[1][2] = e, this;
	}
	get interfaces_() {
		return [BE];
	}
}, GO = class e {
	static isNorthern(t) {
		return t === e.NE || t === e.NW;
	}
	static isOpposite(e, t) {
		return e !== t && (e - t + 4) % 4 == 2;
	}
	static commonHalfPlane(e, t) {
		if (e === t) return e;
		if ((e - t + 4) % 4 == 2) return -1;
		let n = e < t ? e : t;
		return n === 0 && (e > t ? e : t) === 3 ? 3 : n;
	}
	static isInHalfPlane(t, n) {
		return n === e.SE ? t === e.SE || t === e.SW : t === n || t === n + 1;
	}
	static quadrant() {
		if (typeof arguments[0] == "number" && typeof arguments[1] == "number") {
			let t = arguments[0], n = arguments[1];
			if (t === 0 && n === 0) throw new W("Cannot compute the quadrant for point ( " + t + ", " + n + " )");
			return t >= 0 ? n >= 0 ? e.NE : e.SE : n >= 0 ? e.NW : e.SW;
		}
		if (arguments[0] instanceof K && arguments[1] instanceof K) {
			let t = arguments[0], n = arguments[1];
			if (n.x === t.x && n.y === t.y) throw new W("Cannot compute the quadrant for two identical points " + t);
			return n.x >= t.x ? n.y >= t.y ? e.NE : e.SE : n.y >= t.y ? e.NW : e.SW;
		}
	}
};
GO.NE = 0, GO.NW = 1, GO.SW = 2, GO.SE = 3;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeEnd.js
var KO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edge = null, this._label = null, this._node = null, this._p0 = null, this._p1 = null, this._dx = null, this._dy = null, this._quadrant = null, arguments.length === 1) {
			let e = arguments[0];
			this._edge = e;
		} else if (arguments.length === 3) {
			let t = arguments[0], n = arguments[1], r = arguments[2];
			e.constructor_.call(this, t, n, r, null);
		} else if (arguments.length === 4) {
			let t = arguments[0], n = arguments[1], r = arguments[2], i = arguments[3];
			e.constructor_.call(this, t), this.init(n, r), this._label = i;
		}
	}
	compareDirection(e) {
		return this._dx === e._dx && this._dy === e._dy ? 0 : this._quadrant > e._quadrant ? 1 : this._quadrant < e._quadrant ? -1 : GD.index(e._p0, e._p1, this._p1);
	}
	getDy() {
		return this._dy;
	}
	print(e) {
		let t = Math.atan2(this._dy, this._dx), n = this.getClass().getName(), r = n.lastIndexOf("."), i = n.substring(r + 1);
		e.print("  " + i + ": " + this._p0 + " - " + this._p1 + " " + this._quadrant + ":" + t + "   " + this._label);
	}
	getLabel() {
		return this._label;
	}
	getEdge() {
		return this._edge;
	}
	toString() {
		let e = Math.atan2(this._dy, this._dx), t = this.getClass().getName(), n = t.lastIndexOf(".");
		return "  " + t.substring(n + 1) + ": " + this._p0 + " - " + this._p1 + " " + this._quadrant + ":" + e + "   " + this._label;
	}
	computeLabel(e) {}
	init(e, t) {
		this._p0 = e, this._p1 = t, this._dx = t.x - e.x, this._dy = t.y - e.y, this._quadrant = GO.quadrant(this._dx, this._dy), zE.isTrue(this._dx !== 0 || this._dy !== 0, "EdgeEnd with identical endpoints found");
	}
	getCoordinate() {
		return this._p0;
	}
	setNode(e) {
		this._node = e;
	}
	compareTo(e) {
		let t = e;
		return this.compareDirection(t);
	}
	getDirectedCoordinate() {
		return this._p1;
	}
	getDx() {
		return this._dx;
	}
	getQuadrant() {
		return this._quadrant;
	}
	getNode() {
		return this._node;
	}
	get interfaces_() {
		return [FE];
	}
}, Q = class e {
	static opposite(t) {
		return t === e.LEFT ? e.RIGHT : t === e.RIGHT ? e.LEFT : t;
	}
};
Q.ON = 0, Q.LEFT = 1, Q.RIGHT = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/TopologyLocation.js
var qO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.location = null, arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				this.init(e.length);
			} else if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this.init(1), this.location[Q.ON] = e;
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				if (this.init(e.location.length), e !== null) for (let t = 0; t < this.location.length; t++) this.location[t] = e.location[t];
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.init(3), this.location[Q.ON] = e, this.location[Q.LEFT] = t, this.location[Q.RIGHT] = n;
		}
	}
	setAllLocations(e) {
		for (let t = 0; t < this.location.length; t++) this.location[t] = e;
	}
	isNull() {
		for (let e = 0; e < this.location.length; e++) if (this.location[e] !== Z.NONE) return !1;
		return !0;
	}
	setAllLocationsIfNull(e) {
		for (let t = 0; t < this.location.length; t++) this.location[t] === Z.NONE && (this.location[t] = e);
	}
	isLine() {
		return this.location.length === 1;
	}
	merge(e) {
		if (e.location.length > this.location.length) {
			let e = [
				,
				,
				,
			].fill(null);
			e[Q.ON] = this.location[Q.ON], e[Q.LEFT] = Z.NONE, e[Q.RIGHT] = Z.NONE, this.location = e;
		}
		for (let t = 0; t < this.location.length; t++) this.location[t] === Z.NONE && t < e.location.length && (this.location[t] = e.location[t]);
	}
	getLocations() {
		return this.location;
	}
	flip() {
		if (this.location.length <= 1) return null;
		let e = this.location[Q.LEFT];
		this.location[Q.LEFT] = this.location[Q.RIGHT], this.location[Q.RIGHT] = e;
	}
	get(e) {
		return e < this.location.length ? this.location[e] : Z.NONE;
	}
	isEqualOnSide(e, t) {
		return this.location[t] === e.location[t];
	}
	allPositionsEqual(e) {
		for (let t = 0; t < this.location.length; t++) if (this.location[t] !== e) return !1;
		return !0;
	}
	toString() {
		let e = new UD();
		return this.location.length > 1 && e.append(Z.toLocationSymbol(this.location[Q.LEFT])), e.append(Z.toLocationSymbol(this.location[Q.ON])), this.location.length > 1 && e.append(Z.toLocationSymbol(this.location[Q.RIGHT])), e.toString();
	}
	setLocations(e, t, n) {
		this.location[Q.ON] = e, this.location[Q.LEFT] = t, this.location[Q.RIGHT] = n;
	}
	isArea() {
		return this.location.length > 1;
	}
	isAnyNull() {
		for (let e = 0; e < this.location.length; e++) if (this.location[e] === Z.NONE) return !0;
		return !1;
	}
	setLocation() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.setLocation(Q.ON, e);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.location[e] = t;
		}
	}
	init(e) {
		this.location = Array(e).fill(null), this.setAllLocations(Z.NONE);
	}
}, JO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.elt = [, ,].fill(null), arguments.length === 1) {
			if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this.elt[0] = new qO(e), this.elt[1] = new qO(e);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this.elt[0] = new qO(e.elt[0]), this.elt[1] = new qO(e.elt[1]);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[0] = new qO(Z.NONE), this.elt[1] = new qO(Z.NONE), this.elt[e].setLocation(t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.elt[0] = new qO(e, t, n), this.elt[1] = new qO(e, t, n);
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			this.elt[0] = new qO(Z.NONE, Z.NONE, Z.NONE), this.elt[1] = new qO(Z.NONE, Z.NONE, Z.NONE), this.elt[e].setLocations(t, n, r);
		}
	}
	static toLineLabel(t) {
		let n = new e(Z.NONE);
		for (let e = 0; e < 2; e++) n.setLocation(e, t.getLocation(e));
		return n;
	}
	getGeometryCount() {
		let e = 0;
		return this.elt[0].isNull() || e++, this.elt[1].isNull() || e++, e;
	}
	setAllLocations(e, t) {
		this.elt[e].setAllLocations(t);
	}
	isNull(e) {
		return this.elt[e].isNull();
	}
	setAllLocationsIfNull() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.setAllLocationsIfNull(0, e), this.setAllLocationsIfNull(1, e);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[e].setAllLocationsIfNull(t);
		}
	}
	isLine(e) {
		return this.elt[e].isLine();
	}
	merge(e) {
		for (let t = 0; t < 2; t++) this.elt[t] === null && e.elt[t] !== null ? this.elt[t] = new qO(e.elt[t]) : this.elt[t].merge(e.elt[t]);
	}
	flip() {
		this.elt[0].flip(), this.elt[1].flip();
	}
	getLocation() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.elt[e].get(Q.ON);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return this.elt[e].get(t);
		}
	}
	toString() {
		let e = new UD();
		return this.elt[0] !== null && (e.append("A:"), e.append(this.elt[0].toString())), this.elt[1] !== null && (e.append(" B:"), e.append(this.elt[1].toString())), e.toString();
	}
	setLocation() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[e].setLocation(Q.ON, t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.elt[e].setLocation(t, n);
		}
	}
	isEqualOnSide(e, t) {
		return this.elt[0].isEqualOnSide(e.elt[0], t) && this.elt[1].isEqualOnSide(e.elt[1], t);
	}
	allPositionsEqual(e, t) {
		return this.elt[e].allPositionsEqual(t);
	}
	toLine(e) {
		this.elt[e].isArea() && (this.elt[e] = new qO(this.elt[e].location[0]));
	}
	isArea() {
		if (arguments.length === 0) return this.elt[0].isArea() || this.elt[1].isArea();
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.elt[e].isArea();
		}
	}
	isAnyNull(e) {
		return this.elt[e].isAnyNull();
	}
}, YO = class {
	computeEdgeEnds() {
		if (arguments.length === 1) {
			let e = arguments[0], t = new QE();
			for (let n = e; n.hasNext();) {
				let e = n.next();
				this.computeEdgeEnds(e, t);
			}
			return t;
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1], n = e.getEdgeIntersectionList();
			n.addEndpoints();
			let r = n.iterator(), i = null, a = null;
			if (!r.hasNext()) return null;
			let o = r.next();
			do
				i = a, a = o, o = null, r.hasNext() && (o = r.next()), a !== null && (this.createEdgeEndForPrev(e, t, a, i), this.createEdgeEndForNext(e, t, a, o));
			while (a !== null);
		}
	}
	createEdgeEndForNext(e, t, n, r) {
		let i = n.segmentIndex + 1;
		if (i >= e.getNumPoints() && r === null) return null;
		let a = e.getCoordinate(i);
		r !== null && r.segmentIndex === n.segmentIndex && (a = r.coord);
		let o = new KO(e, n.coord, a, new JO(e.getLabel()));
		t.add(o);
	}
	createEdgeEndForPrev(e, t, n, r) {
		let i = n.segmentIndex;
		if (n.dist === 0) {
			if (i === 0) return null;
			i--;
		}
		let a = e.getCoordinate(i);
		r !== null && r.segmentIndex >= i && (a = r.coord);
		let o = new JO(e.getLabel());
		o.flip();
		let s = new KO(e, n.coord, a, o);
		t.add(s);
	}
}, XO = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._label = null, this._isInResult = !1, this._isCovered = !1, this._isCoveredSet = !1, this._isVisited = !1, arguments.length !== 0 && arguments.length === 1) {
			let e = arguments[0];
			this._label = e;
		}
	}
	setVisited(e) {
		this._isVisited = e;
	}
	setInResult(e) {
		this._isInResult = e;
	}
	setLabel(e) {
		this._label = e;
	}
	getLabel() {
		return this._label;
	}
	setCovered(e) {
		this._isCovered = e, this._isCoveredSet = !0;
	}
	updateIM(e) {
		zE.isTrue(this._label.getGeometryCount() >= 2, "found partial label"), this.computeIM(e);
	}
	isCovered() {
		return this._isCovered;
	}
	isCoveredSet() {
		return this._isCoveredSet;
	}
	isInResult() {
		return this._isInResult;
	}
	isVisited() {
		return this._isVisited;
	}
}, ZO = class e extends XO {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coord = null, this._edges = null;
		let e = arguments[0], t = arguments[1];
		this._coord = e, this._edges = t, this._label = new JO(0, Z.NONE);
	}
	isIncidentEdgeInResult() {
		for (let e = this.getEdges().getEdges().iterator(); e.hasNext();) if (e.next().getEdge().isInResult()) return !0;
		return !1;
	}
	isIsolated() {
		return this._label.getGeometryCount() === 1;
	}
	getCoordinate() {
		return this._coord;
	}
	computeMergedLocation(e, t) {
		let n = Z.NONE;
		if (n = this._label.getLocation(t), !e.isNull(t)) {
			let r = e.getLocation(t);
			n !== Z.BOUNDARY && (n = r);
		}
		return n;
	}
	setLabel() {
		if (arguments.length === 2 && Number.isInteger(arguments[1]) && Number.isInteger(arguments[0])) {
			let e = arguments[0], t = arguments[1];
			this._label === null ? this._label = new JO(e, t) : this._label.setLocation(e, t);
		} else return super.setLabel.apply(this, arguments);
	}
	getEdges() {
		return this._edges;
	}
	mergeLabel() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			this.mergeLabel(e._label);
		} else if (arguments[0] instanceof JO) {
			let e = arguments[0];
			for (let t = 0; t < 2; t++) {
				let n = this.computeMergedLocation(e, t);
				this._label.getLocation(t) === Z.NONE && this._label.setLocation(t, n);
			}
		}
	}
	add(e) {
		this._edges.insert(e), e.setNode(this);
	}
	setLabelBoundary(e) {
		if (this._label === null) return null;
		let t = Z.NONE;
		this._label !== null && (t = this._label.getLocation(e));
		let n = null;
		switch (t) {
			case Z.BOUNDARY:
				n = Z.INTERIOR;
				break;
			case Z.INTERIOR:
				n = Z.BOUNDARY;
				break;
			default: n = Z.BOUNDARY;
		}
		this._label.setLocation(e, n);
	}
	print(e) {
		e.println("node " + this._coord + " lbl: " + this._label);
	}
	computeIM(e) {}
}, QO = class extends jD {}, $O = 0, ek = 1;
function tk(e) {
	return e == null ? $O : e.color;
}
function nk(e) {
	return e == null ? null : e.parent;
}
function rk(e, t) {
	e !== null && (e.color = t);
}
function ik(e) {
	return e == null ? null : e.left;
}
function ak(e) {
	return e == null ? null : e.right;
}
var ok = class e extends QO {
	constructor() {
		super(), this.root_ = null, this.size_ = 0;
	}
	get(e) {
		let t = this.root_;
		for (; t !== null;) {
			let n = e.compareTo(t.key);
			if (n < 0) t = t.left;
			else if (n > 0) t = t.right;
			else return t.value;
		}
		return null;
	}
	put(e, t) {
		if (this.root_ === null) return this.root_ = {
			key: e,
			value: t,
			left: null,
			right: null,
			parent: null,
			color: $O,
			getValue() {
				return this.value;
			},
			getKey() {
				return this.key;
			}
		}, this.size_ = 1, null;
		let n = this.root_, r, i;
		do
			if (r = n, i = e.compareTo(n.key), i < 0) n = n.left;
			else if (i > 0) n = n.right;
			else {
				let e = n.value;
				return n.value = t, e;
			}
		while (n !== null);
		let a = {
			key: e,
			left: null,
			right: null,
			value: t,
			parent: r,
			color: $O,
			getValue() {
				return this.value;
			},
			getKey() {
				return this.key;
			}
		};
		return i < 0 ? r.left = a : r.right = a, this.fixAfterInsertion(a), this.size_++, null;
	}
	fixAfterInsertion(e) {
		let t;
		for (e.color = ek; e != null && e !== this.root_ && e.parent.color === ek;) nk(e) === ik(nk(nk(e))) ? (t = ak(nk(nk(e))), tk(t) === ek ? (rk(nk(e), $O), rk(t, $O), rk(nk(nk(e)), ek), e = nk(nk(e))) : (e === ak(nk(e)) && (e = nk(e), this.rotateLeft(e)), rk(nk(e), $O), rk(nk(nk(e)), ek), this.rotateRight(nk(nk(e))))) : (t = ik(nk(nk(e))), tk(t) === ek ? (rk(nk(e), $O), rk(t, $O), rk(nk(nk(e)), ek), e = nk(nk(e))) : (e === ik(nk(e)) && (e = nk(e), this.rotateRight(e)), rk(nk(e), $O), rk(nk(nk(e)), ek), this.rotateLeft(nk(nk(e)))));
		this.root_.color = $O;
	}
	values() {
		let t = new QE(), n = this.getFirstEntry();
		if (n !== null) for (t.add(n.value); (n = e.successor(n)) !== null;) t.add(n.value);
		return t;
	}
	entrySet() {
		let t = new MD(), n = this.getFirstEntry();
		if (n !== null) for (t.add(n); (n = e.successor(n)) !== null;) t.add(n);
		return t;
	}
	rotateLeft(e) {
		if (e != null) {
			let t = e.right;
			e.right = t.left, t.left != null && (t.left.parent = e), t.parent = e.parent, e.parent == null ? this.root_ = t : e.parent.left === e ? e.parent.left = t : e.parent.right = t, t.left = e, e.parent = t;
		}
	}
	rotateRight(e) {
		if (e != null) {
			let t = e.left;
			e.left = t.right, t.right != null && (t.right.parent = e), t.parent = e.parent, e.parent == null ? this.root_ = t : e.parent.right === e ? e.parent.right = t : e.parent.left = t, t.right = e, e.parent = t;
		}
	}
	getFirstEntry() {
		let e = this.root_;
		if (e != null) for (; e.left != null;) e = e.left;
		return e;
	}
	static successor(e) {
		let t;
		if (e === null) return null;
		if (e.right !== null) {
			for (t = e.right; t.left !== null;) t = t.left;
			return t;
		}
		{
			t = e.parent;
			let n = e;
			for (; t !== null && n === t.right;) n = t, t = t.parent;
			return t;
		}
	}
	size() {
		return this.size_;
	}
	containsKey(e) {
		let t = this.root_;
		for (; t !== null;) {
			let n = e.compareTo(t.key);
			if (n < 0) t = t.left;
			else if (n > 0) t = t.right;
			else return !0;
		}
		return !1;
	}
}, sk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.nodeMap = new ok(), this.nodeFact = null;
		let e = arguments[0];
		this.nodeFact = e;
	}
	print(e) {
		for (let t = this.iterator(); t.hasNext();) t.next().print(e);
	}
	iterator() {
		return this.nodeMap.values().iterator();
	}
	values() {
		return this.nodeMap.values();
	}
	getBoundaryNodes(e) {
		let t = new QE();
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next();
			r.getLabel().getLocation(e) === Z.BOUNDARY && t.add(r);
		}
		return t;
	}
	add(e) {
		let t = e.getCoordinate();
		this.addNode(t).add(e);
	}
	find(e) {
		return this.nodeMap.get(e);
	}
	addNode() {
		if (arguments[0] instanceof K) {
			let e = arguments[0], t = this.nodeMap.get(e);
			return t === null && (t = this.nodeFact.createNode(e), this.nodeMap.put(e, t)), t;
		}
		if (arguments[0] instanceof ZO) {
			let e = arguments[0], t = this.nodeMap.get(e.getCoordinate());
			return t === null ? (this.nodeMap.put(e.getCoordinate(), e), e) : (t.mergeLabel(e), t);
		}
	}
}, ck = class e extends LE {
	constructor(t, n) {
		super(n ? t + " [ " + n + " ]" : t), this.pt = n ? new K(n) : void 0, this.name = Object.keys({ TopologyException: e })[0];
	}
	getCoordinate() {
		return this.pt;
	}
}, lk = class {
	locate(e) {}
}, uk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._geom = null;
		let e = arguments[0];
		this._geom = e;
	}
	static locatePointInPolygon(t, n) {
		if (n.isEmpty()) return Z.EXTERIOR;
		let r = n.getExteriorRing(), i = e.locatePointInRing(t, r);
		if (i !== Z.INTERIOR) return i;
		for (let r = 0; r < n.getNumInteriorRing(); r++) {
			let i = n.getInteriorRingN(r), a = e.locatePointInRing(t, i);
			if (a === Z.BOUNDARY) return Z.BOUNDARY;
			if (a === Z.INTERIOR) return Z.EXTERIOR;
		}
		return Z.INTERIOR;
	}
	static locatePointInRing(e, t) {
		return t.getEnvelopeInternal().intersects(e) ? kO.locateInRing(e, t.getCoordinates()) : Z.EXTERIOR;
	}
	static isContained(t, n) {
		return Z.EXTERIOR !== e.locate(t, n);
	}
	static locate(t, n) {
		return n.isEmpty() || !n.getEnvelopeInternal().intersects(t) ? Z.EXTERIOR : e.locateInGeometry(t, n);
	}
	static containsPointInPolygon(t, n) {
		return Z.EXTERIOR !== e.locatePointInPolygon(t, n);
	}
	static locateInGeometry(t, n) {
		if (n instanceof KD) return e.locatePointInPolygon(t, n);
		if (n instanceof OD) {
			let r = new IO(n);
			for (; r.hasNext();) {
				let i = r.next();
				if (i !== n) {
					let n = e.locateInGeometry(t, i);
					if (n !== Z.EXTERIOR) return n;
				}
			}
		}
		return Z.EXTERIOR;
	}
	locate(t) {
		return e.locate(t, this._geom);
	}
	get interfaces_() {
		return [lk];
	}
}, dk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._edgeMap = new ok(), this._edgeList = null, this._ptInAreaLocation = [Z.NONE, Z.NONE];
	}
	getNextCW(e) {
		this.getEdges();
		let t = this._edgeList.indexOf(e), n = t - 1;
		return t === 0 && (n = this._edgeList.size() - 1), this._edgeList.get(n);
	}
	propagateSideLabels(e) {
		let t = Z.NONE;
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next().getLabel();
			r.isArea(e) && r.getLocation(e, Q.LEFT) !== Z.NONE && (t = r.getLocation(e, Q.LEFT));
		}
		if (t === Z.NONE) return null;
		let n = t;
		for (let t = this.iterator(); t.hasNext();) {
			let r = t.next(), i = r.getLabel();
			if (i.getLocation(e, Q.ON) === Z.NONE && i.setLocation(e, Q.ON, n), i.isArea(e)) {
				let t = i.getLocation(e, Q.LEFT), a = i.getLocation(e, Q.RIGHT);
				if (a !== Z.NONE) {
					if (a !== n) throw new ck("side location conflict", r.getCoordinate());
					t === Z.NONE && zE.shouldNeverReachHere("found single null side (at " + r.getCoordinate() + ")"), n = t;
				} else zE.isTrue(i.getLocation(e, Q.LEFT) === Z.NONE, "found single null side"), i.setLocation(e, Q.RIGHT, n), i.setLocation(e, Q.LEFT, n);
			}
		}
	}
	getCoordinate() {
		let e = this.iterator();
		return e.hasNext() ? e.next().getCoordinate() : null;
	}
	checkAreaLabelsConsistent(e) {
		let t = this.getEdges();
		if (t.size() <= 0) return !0;
		let n = t.size() - 1, r = t.get(n).getLabel().getLocation(e, Q.LEFT);
		zE.isTrue(r !== Z.NONE, "Found unlabelled area edge");
		let i = r;
		for (let t = this.iterator(); t.hasNext();) {
			let n = t.next().getLabel();
			zE.isTrue(n.isArea(e), "Found non-area edge");
			let r = n.getLocation(e, Q.LEFT), a = n.getLocation(e, Q.RIGHT);
			if (r === a || a !== i) return !1;
			i = r;
		}
		return !0;
	}
	findIndex(e) {
		this.iterator();
		for (let t = 0; t < this._edgeList.size(); t++) if (this._edgeList.get(t) === e) return t;
		return -1;
	}
	iterator() {
		return this.getEdges().iterator();
	}
	getEdges() {
		return this._edgeList === null && (this._edgeList = new QE(this._edgeMap.values())), this._edgeList;
	}
	getLocation(e, t, n) {
		return this._ptInAreaLocation[e] === Z.NONE && (this._ptInAreaLocation[e] = uk.locate(t, n[e].getGeometry())), this._ptInAreaLocation[e];
	}
	toString() {
		let e = new UD();
		e.append("EdgeEndStar:   " + this.getCoordinate()), e.append("\n");
		for (let t = this.iterator(); t.hasNext();) {
			let n = t.next();
			e.append(n), e.append("\n");
		}
		return e.toString();
	}
	computeEdgeEndLabels(e) {
		for (let t = this.iterator(); t.hasNext();) t.next().computeLabel(e);
	}
	computeLabelling(e) {
		this.computeEdgeEndLabels(e[0].getBoundaryNodeRule()), this.propagateSideLabels(0), this.propagateSideLabels(1);
		let t = [!1, !1];
		for (let e = this.iterator(); e.hasNext();) {
			let n = e.next().getLabel();
			for (let e = 0; e < 2; e++) n.isLine(e) && n.getLocation(e) === Z.BOUNDARY && (t[e] = !0);
		}
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next(), i = r.getLabel();
			for (let n = 0; n < 2; n++) if (i.isAnyNull(n)) {
				let a = Z.NONE;
				if (t[n]) a = Z.EXTERIOR;
				else {
					let t = r.getCoordinate();
					a = this.getLocation(n, t, e);
				}
				i.setAllLocationsIfNull(n, a);
			}
		}
	}
	getDegree() {
		return this._edgeMap.size();
	}
	insertEdgeEnd(e, t) {
		this._edgeMap.put(e, t), this._edgeList = null;
	}
	print(e) {
		oD.out.println("EdgeEndStar:   " + this.getCoordinate());
		for (let t = this.iterator(); t.hasNext();) t.next().print(e);
	}
	isAreaLabelsConsistent(e) {
		return this.computeEdgeEndLabels(e.getBoundaryNodeRule()), this.checkAreaLabelsConsistent(0);
	}
}, fk = class {}, pk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._hasIntersection = !1, this._hasProper = !1, this._hasProperInterior = !1, this._properIntersectionPoint = null, this._li = null, this._includeProper = null, this._recordIsolated = null, this._isSelfIntersection = null, this._numIntersections = 0, this.numTests = 0, this._bdyNodes = null, this._isDone = !1, this._isDoneWhenProperInt = !1;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		this._li = e, this._includeProper = t, this._recordIsolated = n;
	}
	static isAdjacentSegments(e, t) {
		return Math.abs(e - t) === 1;
	}
	isTrivialIntersection(t, n, r, i) {
		if (t === r && this._li.getIntersectionNum() === 1) {
			if (e.isAdjacentSegments(n, i)) return !0;
			if (t.isClosed()) {
				let e = t.getNumPoints() - 1;
				if (n === 0 && i === e || i === 0 && n === e) return !0;
			}
		}
		return !1;
	}
	hasProperInteriorIntersection() {
		return this._hasProperInterior;
	}
	isBoundaryPointInternal(e, t) {
		for (let n = t.iterator(); n.hasNext();) {
			let t = n.next().getCoordinate();
			if (e.isIntersection(t)) return !0;
		}
		return !1;
	}
	hasProperIntersection() {
		return this._hasProper;
	}
	hasIntersection() {
		return this._hasIntersection;
	}
	isDone() {
		return this._isDone;
	}
	isBoundaryPoint(e, t) {
		return t !== null && !!(this.isBoundaryPointInternal(e, t[0]) || this.isBoundaryPointInternal(e, t[1]));
	}
	setBoundaryNodes(e, t) {
		this._bdyNodes = [, ,].fill(null), this._bdyNodes[0] = e, this._bdyNodes[1] = t;
	}
	addIntersections(e, t, n, r) {
		if (e === n && t === r) return null;
		this.numTests++;
		let i = e.getCoordinates()[t], a = e.getCoordinates()[t + 1], o = n.getCoordinates()[r], s = n.getCoordinates()[r + 1];
		this._li.computeIntersection(i, a, o, s), this._li.hasIntersection() && (this._recordIsolated && (e.setIsolated(!1), n.setIsolated(!1)), this._numIntersections++, this.isTrivialIntersection(e, t, n, r) || (this._hasIntersection = !0, (this._includeProper || !this._li.isProper()) && (e.addIntersections(this._li, t, 0), n.addIntersections(this._li, r, 1)), this._li.isProper() && (this._properIntersectionPoint = this._li.getIntersection(0).copy(), this._hasProper = !0, this._isDoneWhenProperInt && (this._isDone = !0), this.isBoundaryPoint(this._li, this._bdyNodes) || (this._hasProperInterior = !0))));
	}
	getProperIntersectionPoint() {
		return this._properIntersectionPoint;
	}
	setIsDoneIfProperInt(e) {
		this._isDoneWhenProperInt = e;
	}
}, mk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.mce = null, this.chainIndex = null;
		let e = arguments[0], t = arguments[1];
		this.mce = e, this.chainIndex = t;
	}
	computeIntersections(e, t) {
		this.mce.computeIntersectsForChain(this.chainIndex, e.mce, e.chainIndex, t);
	}
}, hk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._label = null, this._xValue = null, this._eventType = null, this._insertEvent = null, this._deleteEventIndex = null, this._obj = null, arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			this._eventType = e.DELETE, this._xValue = t, this._insertEvent = n;
		} else if (arguments.length === 3) {
			let t = arguments[0], n = arguments[1], r = arguments[2];
			this._eventType = e.INSERT, this._label = t, this._xValue = n, this._obj = r;
		}
	}
	getObject() {
		return this._obj;
	}
	getDeleteEventIndex() {
		return this._deleteEventIndex;
	}
	isDelete() {
		return this._eventType === e.DELETE;
	}
	setDeleteEventIndex(e) {
		this._deleteEventIndex = e;
	}
	compareTo(e) {
		let t = e;
		return this._xValue < t._xValue ? -1 : this._xValue > t._xValue ? 1 : this._eventType < t._eventType ? -1 : +(this._eventType > t._eventType);
	}
	getInsertEvent() {
		return this._insertEvent;
	}
	isInsert() {
		return this._eventType === e.INSERT;
	}
	isSameLabel(e) {
		return this._label !== null && this._label === e._label;
	}
	get interfaces_() {
		return [FE];
	}
};
hk.INSERT = 1, hk.DELETE = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/index/SimpleMCSweepLineIntersector.js
var gk = class e extends fk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.events = new QE(), this.nOverlaps = null;
	}
	prepareEvents() {
		zO.sort(this.events);
		for (let e = 0; e < this.events.size(); e++) {
			let t = this.events.get(e);
			t.isDelete() && t.getInsertEvent().setDeleteEventIndex(e);
		}
	}
	computeIntersections() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.nOverlaps = 0, this.prepareEvents();
			for (let t = 0; t < this.events.size(); t++) {
				let n = this.events.get(t);
				if (n.isInsert() && this.processOverlaps(t, n.getDeleteEventIndex(), n, e), e.isDone()) break;
			}
		} else if (arguments.length === 3) {
			if (arguments[2] instanceof pk && U(arguments[0], XE) && U(arguments[1], XE)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				this.addEdges(e, e), this.addEdges(t, t), this.computeIntersections(n);
			} else if (typeof arguments[2] == "boolean" && U(arguments[0], XE) && arguments[1] instanceof pk) {
				let e = arguments[0], t = arguments[1];
				arguments[2] ? this.addEdges(e, null) : this.addEdges(e), this.computeIntersections(t);
			}
		}
	}
	addEdge(e, t) {
		let n = e.getMonotoneChainEdge(), r = n.getStartIndexes();
		for (let e = 0; e < r.length - 1; e++) {
			let r = new mk(n, e), i = new hk(t, n.getMinX(e), r);
			this.events.add(i), this.events.add(new hk(n.getMaxX(e), i));
		}
	}
	processOverlaps(e, t, n, r) {
		let i = n.getObject();
		for (let a = e; a < t; a++) {
			let e = this.events.get(a);
			if (e.isInsert()) {
				let t = e.getObject();
				n.isSameLabel(e) || (i.computeIntersections(t, r), this.nOverlaps++);
			}
		}
	}
	addEdges() {
		if (arguments.length === 1) {
			let e = arguments[0];
			for (let t = e.iterator(); t.hasNext();) {
				let e = t.next();
				this.addEdge(e, e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			for (let n = e.iterator(); n.hasNext();) {
				let e = n.next();
				this.addEdge(e, t);
			}
		}
	}
}, _k = class {
	createNode(e) {
		return new ZO(e, null);
	}
}, vk = class e extends KO {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isForward = null, this._isInResult = !1, this._isVisited = !1, this._sym = null, this._next = null, this._nextMin = null, this._edgeRing = null, this._minEdgeRing = null, this._depth = [
			0,
			-999,
			-999
		];
		let e = arguments[0], t = arguments[1];
		if (KO.constructor_.call(this, e), this._isForward = t, t) this.init(e.getCoordinate(0), e.getCoordinate(1));
		else {
			let t = e.getNumPoints() - 1;
			this.init(e.getCoordinate(t), e.getCoordinate(t - 1));
		}
		this.computeDirectedLabel();
	}
	static depthFactor(e, t) {
		return e === Z.EXTERIOR && t === Z.INTERIOR ? 1 : e === Z.INTERIOR && t === Z.EXTERIOR ? -1 : 0;
	}
	setVisited(e) {
		this._isVisited = e;
	}
	setDepth(e, t) {
		if (this._depth[e] !== -999 && this._depth[e] !== t) throw new ck("assigned depths do not match", this.getCoordinate());
		this._depth[e] = t;
	}
	isInteriorAreaEdge() {
		let e = !0;
		for (let t = 0; t < 2; t++) this._label.isArea(t) && this._label.getLocation(t, Q.LEFT) === Z.INTERIOR && this._label.getLocation(t, Q.RIGHT) === Z.INTERIOR || (e = !1);
		return e;
	}
	setNextMin(e) {
		this._nextMin = e;
	}
	print(e) {
		super.print.call(this, e), e.print(" " + this._depth[Q.LEFT] + "/" + this._depth[Q.RIGHT]), e.print(" (" + this.getDepthDelta() + ")"), this._isInResult && e.print(" inResult");
	}
	setMinEdgeRing(e) {
		this._minEdgeRing = e;
	}
	getSym() {
		return this._sym;
	}
	isForward() {
		return this._isForward;
	}
	setSym(e) {
		this._sym = e;
	}
	setVisitedEdge(e) {
		this.setVisited(e), this._sym.setVisited(e);
	}
	getNextMin() {
		return this._nextMin;
	}
	getDepth(e) {
		return this._depth[e];
	}
	computeDirectedLabel() {
		this._label = new JO(this._edge.getLabel()), this._isForward || this._label.flip();
	}
	getNext() {
		return this._next;
	}
	isLineEdge() {
		let e = this._label.isLine(0) || this._label.isLine(1), t = !this._label.isArea(0) || this._label.allPositionsEqual(0, Z.EXTERIOR), n = !this._label.isArea(1) || this._label.allPositionsEqual(1, Z.EXTERIOR);
		return e && t && n;
	}
	setEdgeRing(e) {
		this._edgeRing = e;
	}
	getMinEdgeRing() {
		return this._minEdgeRing;
	}
	getDepthDelta() {
		let e = this._edge.getDepthDelta();
		return this._isForward || (e = -e), e;
	}
	setInResult(e) {
		this._isInResult = e;
	}
	getEdge() {
		return this._edge;
	}
	printEdge(e) {
		this.print(e), e.print(" "), this._isForward ? this._edge.print(e) : this._edge.printReverse(e);
	}
	setEdgeDepths(e, t) {
		let n = this.getEdge().getDepthDelta();
		this._isForward || (n = -n);
		let r = 1;
		e === Q.LEFT && (r = -1);
		let i = Q.opposite(e), a = t + n * r;
		this.setDepth(e, t), this.setDepth(i, a);
	}
	getEdgeRing() {
		return this._edgeRing;
	}
	isInResult() {
		return this._isInResult;
	}
	setNext(e) {
		this._next = e;
	}
	isVisited() {
		return this._isVisited;
	}
}, yk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edges = new QE(), this._nodes = null, this._edgeEndList = new QE(), arguments.length === 0) this._nodes = new sk(new _k());
		else if (arguments.length === 1) {
			let e = arguments[0];
			this._nodes = new sk(e);
		}
	}
	static linkResultDirectedEdges(e) {
		for (let t = e.iterator(); t.hasNext();) t.next().getEdges().linkResultDirectedEdges();
	}
	printEdges(e) {
		e.println("Edges:");
		for (let t = 0; t < this._edges.size(); t++) {
			e.println("edge " + t + ":");
			let n = this._edges.get(t);
			n.print(e), n.eiList.print(e);
		}
	}
	debugPrintln(e) {
		oD.out.println(e);
	}
	isBoundaryNode(e, t) {
		let n = this._nodes.find(t);
		if (n === null) return !1;
		let r = n.getLabel();
		return r !== null && r.getLocation(e) === Z.BOUNDARY;
	}
	linkAllDirectedEdges() {
		for (let e = this._nodes.iterator(); e.hasNext();) e.next().getEdges().linkAllDirectedEdges();
	}
	debugPrint(e) {
		oD.out.print(e);
	}
	findEdgeEnd(e) {
		for (let t = this.getEdgeEnds().iterator(); t.hasNext();) {
			let n = t.next();
			if (n.getEdge() === e) return n;
		}
		return null;
	}
	getNodes() {
		return this._nodes.values();
	}
	findEdge(e, t) {
		for (let n = 0; n < this._edges.size(); n++) {
			let r = this._edges.get(n), i = r.getCoordinates();
			if (e.equals(i[0]) && t.equals(i[1])) return r;
		}
		return null;
	}
	find(e) {
		return this._nodes.find(e);
	}
	addNode() {
		if (arguments[0] instanceof ZO) {
			let e = arguments[0];
			return this._nodes.addNode(e);
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return this._nodes.addNode(e);
		}
	}
	getNodeIterator() {
		return this._nodes.iterator();
	}
	linkResultDirectedEdges() {
		for (let e = this._nodes.iterator(); e.hasNext();) e.next().getEdges().linkResultDirectedEdges();
	}
	matchInSameDirection(e, t, n, r) {
		return e.equals(n) ? GD.index(e, t, r) === GD.COLLINEAR && GO.quadrant(e, t) === GO.quadrant(n, r) : !1;
	}
	getEdgeEnds() {
		return this._edgeEndList;
	}
	getEdgeIterator() {
		return this._edges.iterator();
	}
	findEdgeInSameDirection(e, t) {
		for (let n = 0; n < this._edges.size(); n++) {
			let r = this._edges.get(n), i = r.getCoordinates();
			if (this.matchInSameDirection(e, t, i[0], i[1]) || this.matchInSameDirection(e, t, i[i.length - 1], i[i.length - 2])) return r;
		}
		return null;
	}
	insertEdge(e) {
		this._edges.add(e);
	}
	addEdges(e) {
		for (let t = e.iterator(); t.hasNext();) {
			let e = t.next();
			this._edges.add(e);
			let n = new vk(e, !0), r = new vk(e, !1);
			n.setSym(r), r.setSym(n), this.add(n), this.add(r);
		}
	}
	add(e) {
		this._nodes.add(e), this._edgeEndList.add(e);
	}
}, bk = class {
	visitItem(e) {}
}, xk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._min = G.POSITIVE_INFINITY, this._max = G.NEGATIVE_INFINITY;
	}
	getMin() {
		return this._min;
	}
	intersects(e, t) {
		return !(this._min > t || this._max < e);
	}
	getMax() {
		return this._max;
	}
	toString() {
		return xO.toLineString(new K(this._min, 0), new K(this._max, 0));
	}
};
xk.NodeComparator = class {
	compare(e, t) {
		let n = e, r = t, i = (n._min + n._max) / 2, a = (r._min + r._max) / 2;
		return i < a ? -1 : +(i > a);
	}
	get interfaces_() {
		return [VE];
	}
};
// node_modules/jsts/org/locationtech/jts/index/intervalrtree/IntervalRTreeLeafNode.js
var Sk = class e extends xk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._item = null;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		this._min = e, this._max = t, this._item = n;
	}
	query(e, t, n) {
		if (!this.intersects(e, t)) return null;
		n.visitItem(this._item);
	}
}, Ck = class e extends xk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._node1 = null, this._node2 = null;
		let e = arguments[0], t = arguments[1];
		this._node1 = e, this._node2 = t, this.buildExtent(this._node1, this._node2);
	}
	buildExtent(e, t) {
		this._min = Math.min(e._min, t._min), this._max = Math.max(e._max, t._max);
	}
	query(e, t, n) {
		if (!this.intersects(e, t)) return null;
		this._node1 !== null && this._node1.query(e, t, n), this._node2 !== null && this._node2.query(e, t, n);
	}
}, wk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._leaves = new QE(), this._root = null, this._level = 0;
	}
	buildTree() {
		zO.sort(this._leaves, new xk.NodeComparator());
		let e = this._leaves, t = null, n = new QE();
		for (;;) {
			if (this.buildLevel(e, n), n.size() === 1) return n.get(0);
			t = e, e = n, n = t;
		}
	}
	insert(e, t, n) {
		if (this._root !== null) throw new BD("Index cannot be added to once it has been queried");
		this._leaves.add(new Sk(e, t, n));
	}
	query(e, t, n) {
		if (this.init(), this._root === null) return null;
		this._root.query(e, t, n);
	}
	buildRoot() {
		if (this._root !== null) return null;
		this._root = this.buildTree();
	}
	printNode(e) {
		oD.out.println(xO.toLineString(new K(e._min, this._level), new K(e._max, this._level)));
	}
	init() {
		if (this._root !== null || this._leaves.size() === 0) return null;
		this.buildRoot();
	}
	buildLevel(e, t) {
		this._level++, t.clear();
		for (let n = 0; n < e.size(); n += 2) {
			let r = e.get(n);
			if ((n + 1 < e.size() ? e.get(n) : null) === null) t.add(r);
			else {
				let r = new Ck(e.get(n), e.get(n + 1));
				t.add(r);
			}
		}
	}
}, Tk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._items = new QE();
	}
	getItems() {
		return this._items;
	}
	visitItem(e) {
		this._items.add(e);
	}
	get interfaces_() {
		return [bk];
	}
}, Ek = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._geom = null, this._index = null;
		let e = arguments[0];
		if (!(U(e, kD) || e instanceof vD)) throw new W("Argument must be Polygonal or LinearRing");
		this._geom = e;
	}
	locate(e) {
		this._index === null && (this._index = new Ok(this._geom), this._geom = null);
		let t = new OO(e), n = new Dk(t);
		return this._index.query(e.y, e.y, n), t.getLocation();
	}
	get interfaces_() {
		return [lk];
	}
}, Dk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._counter = null;
		let e = arguments[0];
		this._counter = e;
	}
	visitItem(e) {
		let t = e;
		this._counter.countSegment(t.getCoordinate(0), t.getCoordinate(1));
	}
	get interfaces_() {
		return [bk];
	}
}, Ok = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isEmpty = !1, this._index = new wk();
		let e = arguments[0];
		e.isEmpty() ? this._isEmpty = !0 : this.init(e);
	}
	init(e) {
		let t = CO.getLines(e);
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next().getCoordinates();
			this.addLine(t);
		}
	}
	addLine(e) {
		for (let t = 1; t < e.length; t++) {
			let n = new HO(e[t - 1], e[t]), r = Math.min(n.p0.y, n.p1.y), i = Math.max(n.p0.y, n.p1.y);
			this._index.insert(r, i, n);
		}
	}
	query() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (this._isEmpty) return new QE();
			let n = new Tk();
			return this._index.query(e, t, n), n.getItems();
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isEmpty) return null;
			this._index.query(e, t, n);
		}
	}
};
Ek.SegmentVisitor = Dk, Ek.IntervalIndexedGeometry = Ok;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeIntersection.js
var kk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.coord = null, this.segmentIndex = null, this.dist = null;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		this.coord = new K(e), this.segmentIndex = t, this.dist = n;
	}
	getSegmentIndex() {
		return this.segmentIndex;
	}
	getCoordinate() {
		return this.coord;
	}
	print(e) {
		e.print(this.coord), e.print(" seg # = " + this.segmentIndex), e.println(" dist = " + this.dist);
	}
	compareTo(e) {
		let t = e;
		return this.compare(t.segmentIndex, t.dist);
	}
	isEndPoint(e) {
		return this.segmentIndex === 0 && this.dist === 0 || this.segmentIndex === e;
	}
	toString() {
		return this.coord + " seg # = " + this.segmentIndex + " dist = " + this.dist;
	}
	getDistance() {
		return this.dist;
	}
	compare(e, t) {
		return this.segmentIndex < e ? -1 : this.segmentIndex > e ? 1 : this.dist < t ? -1 : +(this.dist > t);
	}
	get interfaces_() {
		return [FE];
	}
}, Ak = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._nodeMap = new ok(), this.edge = null;
		let e = arguments[0];
		this.edge = e;
	}
	print(e) {
		e.println("Intersections:");
		for (let t = this.iterator(); t.hasNext();) t.next().print(e);
	}
	addEndpoints() {
		let e = this.edge.pts.length - 1;
		this.add(this.edge.pts[0], 0, 0), this.add(this.edge.pts[e], e, 0);
	}
	createSplitEdge(e, t) {
		let n = t.segmentIndex - e.segmentIndex + 2, r = this.edge.pts[t.segmentIndex], i = t.dist > 0 || !t.coord.equals2D(r);
		i || n--;
		let a = Array(n).fill(null), o = 0;
		a[o++] = new K(e.coord);
		for (let n = e.segmentIndex + 1; n <= t.segmentIndex; n++) a[o++] = this.edge.pts[n];
		return i && (a[o] = t.coord), new Fk(a, new JO(this.edge._label));
	}
	add(e, t, n) {
		let r = new kk(e, t, n), i = this._nodeMap.get(r);
		return i === null ? (this._nodeMap.put(r, r), r) : i;
	}
	isIntersection(e) {
		for (let t = this.iterator(); t.hasNext();) if (t.next().coord.equals(e)) return !0;
		return !1;
	}
	iterator() {
		return this._nodeMap.values().iterator();
	}
	addSplitEdges(e) {
		this.addEndpoints();
		let t = this.iterator(), n = t.next();
		for (; t.hasNext();) {
			let r = t.next(), i = this.createSplitEdge(n, r);
			e.add(i), n = r;
		}
	}
}, jk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._depth = [, ,].fill().map(() => [
			,
			,
			,
		]);
		for (let t = 0; t < 2; t++) for (let n = 0; n < 3; n++) this._depth[t][n] = e.NULL_VALUE;
	}
	static depthAtLocation(t) {
		return t === Z.EXTERIOR ? 0 : t === Z.INTERIOR ? 1 : e.NULL_VALUE;
	}
	getDepth(e, t) {
		return this._depth[e][t];
	}
	setDepth(e, t, n) {
		this._depth[e][t] = n;
	}
	isNull() {
		if (arguments.length === 0) {
			for (let t = 0; t < 2; t++) for (let n = 0; n < 3; n++) if (this._depth[t][n] !== e.NULL_VALUE) return !1;
			return !0;
		}
		if (arguments.length === 1) {
			let t = arguments[0];
			return this._depth[t][1] === e.NULL_VALUE;
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return this._depth[t][n] === e.NULL_VALUE;
		}
	}
	normalize() {
		for (let e = 0; e < 2; e++) if (!this.isNull(e)) {
			let t = this._depth[e][1];
			this._depth[e][2] < t && (t = this._depth[e][2]), t < 0 && (t = 0);
			for (let n = 1; n < 3; n++) {
				let r = 0;
				this._depth[e][n] > t && (r = 1), this._depth[e][n] = r;
			}
		}
	}
	getDelta(e) {
		return this._depth[e][Q.RIGHT] - this._depth[e][Q.LEFT];
	}
	getLocation(e, t) {
		return this._depth[e][t] <= 0 ? Z.EXTERIOR : Z.INTERIOR;
	}
	toString() {
		return "A: " + this._depth[0][1] + "," + this._depth[0][2] + " B: " + this._depth[1][1] + "," + this._depth[1][2];
	}
	add() {
		if (arguments.length === 1) {
			let t = arguments[0];
			for (let n = 0; n < 2; n++) for (let r = 1; r < 3; r++) {
				let i = t.getLocation(n, r);
				(i === Z.EXTERIOR || i === Z.INTERIOR) && (this.isNull(n, r) ? this._depth[n][r] = e.depthAtLocation(i) : this._depth[n][r] += e.depthAtLocation(i));
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1];
			arguments[2] === Z.INTERIOR && this._depth[e][t]++;
		}
	}
};
jk.NULL_VALUE = -1;
// node_modules/jsts/org/locationtech/jts/util/IntArrayList.js
var Mk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._data = null, this._size = 0, arguments.length === 0) e.constructor_.call(this, 10);
		else if (arguments.length === 1) {
			let e = arguments[0];
			this._data = Array(e).fill(null);
		}
	}
	size() {
		return this._size;
	}
	addAll(e) {
		if (e === null || e.length === 0) return null;
		this.ensureCapacity(this._size + e.length), oD.arraycopy(e, 0, this._data, this._size, e.length), this._size += e.length;
	}
	ensureCapacity(e) {
		if (e <= this._data.length) return null;
		let t = Math.max(e, this._data.length * 2);
		this._data = DD.copyOf(this._data, t);
	}
	toArray() {
		let e = Array(this._size).fill(null);
		return oD.arraycopy(this._data, 0, e, 0, this._size), e;
	}
	add(e) {
		this.ensureCapacity(this._size + 1), this._data[this._size] = e, ++this._size;
	}
}, Nk = class e {
	static toIntArray(e) {
		let t = Array(e.size()).fill(null);
		for (let n = 0; n < t.length; n++) t[n] = e.get(n).intValue();
		return t;
	}
	findChainEnd(e, t) {
		let n = GO.quadrant(e[t], e[t + 1]), r = t + 1;
		for (; r < e.length && GO.quadrant(e[r - 1], e[r]) === n;) r++;
		return r - 1;
	}
	OLDgetChainStartIndices(t) {
		let n = 0, r = new QE();
		r.add(n);
		do {
			let e = this.findChainEnd(t, n);
			r.add(e), n = e;
		} while (n < t.length - 1);
		return e.toIntArray(r);
	}
	getChainStartIndices(e) {
		let t = 0, n = new Mk(Math.trunc(e.length / 2));
		n.add(t);
		do {
			let r = this.findChainEnd(e, t);
			n.add(r), t = r;
		} while (t < e.length - 1);
		return n.toArray();
	}
}, Pk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.e = null, this.pts = null, this.startIndex = null;
		let e = arguments[0];
		this.e = e, this.pts = e.getCoordinates();
		let t = new Nk();
		this.startIndex = t.getChainStartIndices(this.pts);
	}
	getCoordinates() {
		return this.pts;
	}
	getMaxX(e) {
		let t = this.pts[this.startIndex[e]].x, n = this.pts[this.startIndex[e + 1]].x;
		return t > n ? t : n;
	}
	getMinX(e) {
		let t = this.pts[this.startIndex[e]].x, n = this.pts[this.startIndex[e + 1]].x;
		return t < n ? t : n;
	}
	computeIntersectsForChain() {
		if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			this.computeIntersectsForChain(this.startIndex[e], this.startIndex[e + 1], t, t.startIndex[n], t.startIndex[n + 1], r);
		} else if (arguments.length === 6) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = arguments[4], a = arguments[5];
			if (t - e === 1 && i - r === 1) return a.addIntersections(this.e, e, n.e, r), null;
			if (!this.overlaps(e, t, n, r, i)) return null;
			let o = Math.trunc((e + t) / 2), s = Math.trunc((r + i) / 2);
			e < o && (r < s && this.computeIntersectsForChain(e, o, n, r, s, a), s < i && this.computeIntersectsForChain(e, o, n, s, i, a)), o < t && (r < s && this.computeIntersectsForChain(o, t, n, r, s, a), s < i && this.computeIntersectsForChain(o, t, n, s, i, a));
		}
	}
	overlaps(e, t, n, r, i) {
		return sD.intersects(this.pts[e], this.pts[t], n.pts[r], n.pts[i]);
	}
	getStartIndexes() {
		return this.startIndex;
	}
	computeIntersects(e, t) {
		for (let n = 0; n < this.startIndex.length - 1; n++) for (let r = 0; r < e.startIndex.length - 1; r++) this.computeIntersectsForChain(n, e, r, t);
	}
}, Fk = class e extends XO {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.pts = null, this._env = null, this.eiList = new Ak(this), this._name = null, this._mce = null, this._isIsolated = !0, this._depth = new jk(), this._depthDelta = 0, arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.pts = e, this._label = t;
		}
	}
	static updateIM() {
		if (arguments.length === 2 && arguments[1] instanceof WO && arguments[0] instanceof JO) {
			let e = arguments[0], t = arguments[1];
			t.setAtLeastIfValid(e.getLocation(0, Q.ON), e.getLocation(1, Q.ON), 1), e.isArea() && (t.setAtLeastIfValid(e.getLocation(0, Q.LEFT), e.getLocation(1, Q.LEFT), 2), t.setAtLeastIfValid(e.getLocation(0, Q.RIGHT), e.getLocation(1, Q.RIGHT), 2));
		} else return super.updateIM.apply(this, arguments);
	}
	getDepth() {
		return this._depth;
	}
	getCollapsedEdge() {
		let t = [, ,].fill(null);
		return t[0] = this.pts[0], t[1] = this.pts[1], new e(t, JO.toLineLabel(this._label));
	}
	setIsolated(e) {
		this._isIsolated = e;
	}
	setName(e) {
		this._name = e;
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		if (this.pts.length !== n.pts.length) return !1;
		let r = !0, i = !0, a = this.pts.length;
		for (let e = 0; e < this.pts.length; e++) if (this.pts[e].equals2D(n.pts[e]) || (r = !1), this.pts[e].equals2D(n.pts[--a]) || (i = !1), !r && !i) return !1;
		return !0;
	}
	getCoordinate() {
		if (arguments.length === 0) return this.pts.length > 0 ? this.pts[0] : null;
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.pts[e];
		}
	}
	isClosed() {
		return this.pts[0].equals(this.pts[this.pts.length - 1]);
	}
	getMaximumSegmentIndex() {
		return this.pts.length - 1;
	}
	setDepthDelta(e) {
		this._depthDelta = e;
	}
	getEdgeIntersectionList() {
		return this.eiList;
	}
	addIntersections(e, t, n) {
		for (let r = 0; r < e.getIntersectionNum(); r++) this.addIntersection(e, t, n, r);
	}
	isIsolated() {
		return this._isIsolated;
	}
	getCoordinates() {
		return this.pts;
	}
	print(e) {
		e.print("edge " + this._name + ": "), e.print("LINESTRING (");
		for (let t = 0; t < this.pts.length; t++) t > 0 && e.print(","), e.print(this.pts[t].x + " " + this.pts[t].y);
		e.print(")  " + this._label + " " + this._depthDelta);
	}
	computeIM(t) {
		e.updateIM(this._label, t);
	}
	isCollapsed() {
		return !this._label.isArea() || this.pts.length !== 3 ? !1 : !!this.pts[0].equals(this.pts[2]);
	}
	getDepthDelta() {
		return this._depthDelta;
	}
	getNumPoints() {
		return this.pts.length;
	}
	printReverse(e) {
		e.print("edge " + this._name + ": ");
		for (let t = this.pts.length - 1; t >= 0; t--) e.print(this.pts[t] + " ");
		e.println("");
	}
	getMonotoneChainEdge() {
		return this._mce === null && (this._mce = new Pk(this)), this._mce;
	}
	getEnvelope() {
		if (this._env === null) {
			this._env = new sD();
			for (let e = 0; e < this.pts.length; e++) this._env.expandToInclude(this.pts[e]);
		}
		return this._env;
	}
	addIntersection(e, t, n, r) {
		let i = new K(e.getIntersection(r)), a = t, o = e.getEdgeDistance(n, r), s = a + 1;
		if (s < this.pts.length) {
			let e = this.pts[s];
			i.equals2D(e) && (a = s, o = 0);
		}
		this.eiList.add(i, a, o);
	}
	toString() {
		let e = new bD();
		e.append("edge " + this._name + ": "), e.append("LINESTRING (");
		for (let t = 0; t < this.pts.length; t++) t > 0 && e.append(","), e.append(this.pts[t].x + " " + this.pts[t].y);
		return e.append(")  " + this._label + " " + this._depthDelta), e.toString();
	}
	isPointwiseEqual(e) {
		if (this.pts.length !== e.pts.length) return !1;
		for (let t = 0; t < this.pts.length; t++) if (!this.pts[t].equals2D(e.pts[t])) return !1;
		return !0;
	}
}, Ik = class e extends yk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._parentGeom = null, this._lineEdgeMap = new PD(), this._boundaryNodeRule = null, this._useBoundaryDeterminationRule = !0, this._argIndex = null, this._boundaryNodes = null, this._hasTooFewPoints = !1, this._invalidPoint = null, this._areaPtLocator = null, this._ptLocator = new LO(), arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, AO.OGC_SFS_BOUNDARY_RULE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._argIndex = e, this._parentGeom = t, this._boundaryNodeRule = n, t !== null && this.add(t);
		}
	}
	static determineBoundary(e, t) {
		return e.isInBoundary(t) ? Z.BOUNDARY : Z.INTERIOR;
	}
	insertBoundaryPoint(t, n) {
		let r = this._nodes.addNode(n).getLabel(), i = 1, a = Z.NONE;
		a = r.getLocation(t, Q.ON), a === Z.BOUNDARY && i++;
		let o = e.determineBoundary(this._boundaryNodeRule, i);
		r.setLocation(t, o);
	}
	computeSelfNodes() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return this.computeSelfNodes(e, t, !1);
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = new pk(e, !0, !1);
			r.setIsDoneIfProperInt(n);
			let i = this.createEdgeSetIntersector(), a = this._parentGeom instanceof vD || this._parentGeom instanceof KD || this._parentGeom instanceof AD, o = t || !a;
			return i.computeIntersections(this._edges, r, o), this.addSelfIntersectionNodes(this._argIndex), r;
		}
	}
	addPolygon(e) {
		this.addPolygonRing(e.getExteriorRing(), Z.EXTERIOR, Z.INTERIOR);
		for (let t = 0; t < e.getNumInteriorRing(); t++) {
			let n = e.getInteriorRingN(t);
			this.addPolygonRing(n, Z.INTERIOR, Z.EXTERIOR);
		}
	}
	addEdge(e) {
		this.insertEdge(e);
		let t = e.getCoordinates();
		this.insertPoint(this._argIndex, t[0], Z.BOUNDARY), this.insertPoint(this._argIndex, t[t.length - 1], Z.BOUNDARY);
	}
	addLineString(e) {
		let t = cD.removeRepeatedPoints(e.getCoordinates());
		if (t.length < 2) return this._hasTooFewPoints = !0, this._invalidPoint = t[0], null;
		let n = new Fk(t, new JO(this._argIndex, Z.INTERIOR));
		this._lineEdgeMap.put(e, n), this.insertEdge(n), zE.isTrue(t.length >= 2, "found LineString with single point"), this.insertBoundaryPoint(this._argIndex, t[0]), this.insertBoundaryPoint(this._argIndex, t[t.length - 1]);
	}
	getInvalidPoint() {
		return this._invalidPoint;
	}
	getBoundaryPoints() {
		let e = this.getBoundaryNodes(), t = Array(e.size()).fill(null), n = 0;
		for (let r = e.iterator(); r.hasNext();) {
			let e = r.next();
			t[n++] = e.getCoordinate().copy();
		}
		return t;
	}
	addSelfIntersectionNodes(e) {
		for (let t = this._edges.iterator(); t.hasNext();) {
			let n = t.next(), r = n.getLabel().getLocation(e);
			for (let t = n.eiList.iterator(); t.hasNext();) {
				let n = t.next();
				this.addSelfIntersectionNode(e, n.coord, r);
			}
		}
	}
	add() {
		if (arguments.length === 1 && arguments[0] instanceof J) {
			let e = arguments[0];
			if (e.isEmpty()) return null;
			if (e instanceof AD && (this._useBoundaryDeterminationRule = !1), e instanceof KD) this.addPolygon(e);
			else if (e instanceof _D) this.addLineString(e);
			else if (e instanceof VD) this.addPoint(e);
			else if (e instanceof qD) this.addCollection(e);
			else if (e instanceof RD) this.addCollection(e);
			else if (e instanceof AD) this.addCollection(e);
			else if (e instanceof OD) this.addCollection(e);
			else throw new qE(e.getGeometryType());
		} else return super.add.apply(this, arguments);
	}
	addCollection(e) {
		for (let t = 0; t < e.getNumGeometries(); t++) {
			let n = e.getGeometryN(t);
			this.add(n);
		}
	}
	locate(e) {
		return U(this._parentGeom, kD) && this._parentGeom.getNumGeometries() > 50 ? (this._areaPtLocator === null && (this._areaPtLocator = new Ek(this._parentGeom)), this._areaPtLocator.locate(e)) : this._ptLocator.locate(e, this._parentGeom);
	}
	findEdge() {
		if (arguments.length === 1 && arguments[0] instanceof _D) {
			let e = arguments[0];
			return this._lineEdgeMap.get(e);
		}
		return super.findEdge.apply(this, arguments);
	}
	computeSplitEdges(e) {
		for (let t = this._edges.iterator(); t.hasNext();) t.next().eiList.addSplitEdges(e);
	}
	computeEdgeIntersections(e, t, n) {
		let r = new pk(t, n, !0);
		return r.setBoundaryNodes(this.getBoundaryNodes(), e.getBoundaryNodes()), this.createEdgeSetIntersector().computeIntersections(this._edges, e._edges, r), r;
	}
	getGeometry() {
		return this._parentGeom;
	}
	getBoundaryNodeRule() {
		return this._boundaryNodeRule;
	}
	hasTooFewPoints() {
		return this._hasTooFewPoints;
	}
	addPoint() {
		if (arguments[0] instanceof VD) {
			let e = arguments[0].getCoordinate();
			this.insertPoint(this._argIndex, e, Z.INTERIOR);
		} else if (arguments[0] instanceof K) {
			let e = arguments[0];
			this.insertPoint(this._argIndex, e, Z.INTERIOR);
		}
	}
	getBoundaryNodes() {
		return this._boundaryNodes === null && (this._boundaryNodes = this._nodes.getBoundaryNodes(this._argIndex)), this._boundaryNodes;
	}
	addSelfIntersectionNode(e, t, n) {
		if (this.isBoundaryNode(e, t)) return null;
		n === Z.BOUNDARY && this._useBoundaryDeterminationRule ? this.insertBoundaryPoint(e, t) : this.insertPoint(e, t, n);
	}
	addPolygonRing(e, t, n) {
		if (e.isEmpty()) return null;
		let r = cD.removeRepeatedPoints(e.getCoordinates());
		if (r.length < 4) return this._hasTooFewPoints = !0, this._invalidPoint = r[0], null;
		let i = t, a = n;
		GD.isCCW(r) && (i = n, a = t);
		let o = new Fk(r, new JO(this._argIndex, Z.BOUNDARY, i, a));
		this._lineEdgeMap.put(e, o), this.insertEdge(o), this.insertPoint(this._argIndex, r[0], Z.BOUNDARY);
	}
	insertPoint(e, t, n) {
		let r = this._nodes.addNode(t), i = r.getLabel();
		i === null ? r._label = new JO(e, n) : i.setLocation(e, n);
	}
	createEdgeSetIntersector() {
		return new gk();
	}
}, Lk = class e extends KO {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edgeEnds = new QE(), arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, null, t);
		} else if (arguments.length === 2) {
			arguments[0];
			let e = arguments[1];
			KO.constructor_.call(this, e.getEdge(), e.getCoordinate(), e.getDirectedCoordinate(), new JO(e.getLabel())), this.insert(e);
		}
	}
	insert(e) {
		this._edgeEnds.add(e);
	}
	print(e) {
		e.println("EdgeEndBundle--> Label: " + this._label);
		for (let t = this.iterator(); t.hasNext();) t.next().print(e), e.println();
	}
	iterator() {
		return this._edgeEnds.iterator();
	}
	getEdgeEnds() {
		return this._edgeEnds;
	}
	computeLabelOn(e, t) {
		let n = 0, r = !1;
		for (let t = this.iterator(); t.hasNext();) {
			let i = t.next().getLabel().getLocation(e);
			i === Z.BOUNDARY && n++, i === Z.INTERIOR && (r = !0);
		}
		let i = Z.NONE;
		r && (i = Z.INTERIOR), n > 0 && (i = Ik.determineBoundary(t, n)), this._label.setLocation(e, i);
	}
	computeLabelSide(e, t) {
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next();
			if (r.getLabel().isArea()) {
				let n = r.getLabel().getLocation(e, t);
				if (n === Z.INTERIOR) return this._label.setLocation(e, t, Z.INTERIOR), null;
				n === Z.EXTERIOR && this._label.setLocation(e, t, Z.EXTERIOR);
			}
		}
	}
	getLabel() {
		return this._label;
	}
	computeLabelSides(e) {
		this.computeLabelSide(e, Q.LEFT), this.computeLabelSide(e, Q.RIGHT);
	}
	updateIM(e) {
		Fk.updateIM(this._label, e);
	}
	computeLabel(e) {
		let t = !1;
		for (let e = this.iterator(); e.hasNext();) e.next().getLabel().isArea() && (t = !0);
		this._label = t ? new JO(Z.NONE, Z.NONE, Z.NONE) : new JO(Z.NONE);
		for (let n = 0; n < 2; n++) this.computeLabelOn(n, e), t && this.computeLabelSides(n);
	}
}, Rk = class extends dk {
	constructor() {
		super();
	}
	updateIM(e) {
		for (let t = this.iterator(); t.hasNext();) t.next().updateIM(e);
	}
	insert(e) {
		let t = this._edgeMap.get(e);
		t === null ? (t = new Lk(e), this.insertEdgeEnd(e, t)) : t.insert(e);
	}
}, zk = class e extends ZO {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		ZO.constructor_.call(this, e, t);
	}
	computeIM(e) {
		e.setAtLeastIfValid(this._label.getLocation(0), this._label.getLocation(1), 0);
	}
	updateIMFromEdges(e) {
		this._edges.updateIM(e);
	}
}, Bk = class extends _k {
	constructor() {
		super();
	}
	createNode(e) {
		return new zk(e, new Rk());
	}
}, Vk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new DO(), this._ptLocator = new LO(), this._arg = null, this._nodes = new sk(new Bk()), this._im = null, this._isolatedEdges = new QE(), this._invalidPoint = null;
		let e = arguments[0];
		this._arg = e;
	}
	insertEdgeEnds(e) {
		for (let t = e.iterator(); t.hasNext();) {
			let e = t.next();
			this._nodes.add(e);
		}
	}
	computeProperIntersectionIM(e, t) {
		let n = this._arg[0].getGeometry().getDimension(), r = this._arg[1].getGeometry().getDimension(), i = e.hasProperIntersection(), a = e.hasProperInteriorIntersection();
		n === 2 && r === 2 ? i && t.setAtLeast("212101212") : n === 2 && r === 1 ? (i && t.setAtLeast("FFF0FFFF2"), a && t.setAtLeast("1FFFFF1FF")) : n === 1 && r === 2 ? (i && t.setAtLeast("F0FFFFFF2"), a && t.setAtLeast("1F1FFFFFF")) : n === 1 && r === 1 && a && t.setAtLeast("0FFFFFFFF");
	}
	labelIsolatedEdges(e, t) {
		for (let n = this._arg[e].getEdgeIterator(); n.hasNext();) {
			let e = n.next();
			e.isIsolated() && (this.labelIsolatedEdge(e, t, this._arg[t].getGeometry()), this._isolatedEdges.add(e));
		}
	}
	labelIsolatedEdge(e, t, n) {
		if (n.getDimension() > 0) {
			let r = this._ptLocator.locate(e.getCoordinate(), n);
			e.getLabel().setAllLocations(t, r);
		} else e.getLabel().setAllLocations(t, Z.EXTERIOR);
	}
	computeIM() {
		let e = new WO();
		if (e.set(Z.EXTERIOR, Z.EXTERIOR, 2), !this._arg[0].getGeometry().getEnvelopeInternal().intersects(this._arg[1].getGeometry().getEnvelopeInternal())) return this.computeDisjointIM(e), e;
		this._arg[0].computeSelfNodes(this._li, !1), this._arg[1].computeSelfNodes(this._li, !1);
		let t = this._arg[0].computeEdgeIntersections(this._arg[1], this._li, !1);
		this.computeIntersectionNodes(0), this.computeIntersectionNodes(1), this.copyNodesAndLabels(0), this.copyNodesAndLabels(1), this.labelIsolatedNodes(), this.computeProperIntersectionIM(t, e);
		let n = new YO(), r = n.computeEdgeEnds(this._arg[0].getEdgeIterator());
		this.insertEdgeEnds(r);
		let i = n.computeEdgeEnds(this._arg[1].getEdgeIterator());
		return this.insertEdgeEnds(i), this.labelNodeEdges(), this.labelIsolatedEdges(0, 1), this.labelIsolatedEdges(1, 0), this.updateIM(e), e;
	}
	labelNodeEdges() {
		for (let e = this._nodes.iterator(); e.hasNext();) e.next().getEdges().computeLabelling(this._arg);
	}
	copyNodesAndLabels(e) {
		for (let t = this._arg[e].getNodeIterator(); t.hasNext();) {
			let n = t.next();
			this._nodes.addNode(n.getCoordinate()).setLabel(e, n.getLabel().getLocation(e));
		}
	}
	labelIntersectionNodes(e) {
		for (let t = this._arg[e].getEdgeIterator(); t.hasNext();) {
			let n = t.next(), r = n.getLabel().getLocation(e);
			for (let t = n.getEdgeIntersectionList().iterator(); t.hasNext();) {
				let n = t.next(), i = this._nodes.find(n.coord);
				i.getLabel().isNull(e) && (r === Z.BOUNDARY ? i.setLabelBoundary(e) : i.setLabel(e, Z.INTERIOR));
			}
		}
	}
	labelIsolatedNode(e, t) {
		let n = this._ptLocator.locate(e.getCoordinate(), this._arg[t].getGeometry());
		e.getLabel().setAllLocations(t, n);
	}
	computeIntersectionNodes(e) {
		for (let t = this._arg[e].getEdgeIterator(); t.hasNext();) {
			let n = t.next(), r = n.getLabel().getLocation(e);
			for (let t = n.getEdgeIntersectionList().iterator(); t.hasNext();) {
				let n = t.next(), i = this._nodes.addNode(n.coord);
				r === Z.BOUNDARY ? i.setLabelBoundary(e) : i.getLabel().isNull(e) && i.setLabel(e, Z.INTERIOR);
			}
		}
	}
	labelIsolatedNodes() {
		for (let e = this._nodes.iterator(); e.hasNext();) {
			let t = e.next(), n = t.getLabel();
			zE.isTrue(n.getGeometryCount() > 0, "node with empty label found"), t.isIsolated() && (n.isNull(0) ? this.labelIsolatedNode(t, 0) : this.labelIsolatedNode(t, 1));
		}
	}
	updateIM(e) {
		for (let t = this._isolatedEdges.iterator(); t.hasNext();) t.next().updateIM(e);
		for (let t = this._nodes.iterator(); t.hasNext();) {
			let n = t.next();
			n.updateIM(e), n.updateIMFromEdges(e);
		}
	}
	computeDisjointIM(e) {
		let t = this._arg[0].getGeometry();
		t.isEmpty() || (e.set(Z.INTERIOR, Z.EXTERIOR, t.getDimension()), e.set(Z.BOUNDARY, Z.EXTERIOR, t.getBoundaryDimension()));
		let n = this._arg[1].getGeometry();
		n.isEmpty() || (e.set(Z.EXTERIOR, Z.INTERIOR, n.getDimension()), e.set(Z.EXTERIOR, Z.BOUNDARY, n.getBoundaryDimension()));
	}
}, Hk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._li = new DO(), this._resultPrecisionModel = null, this._arg = null, arguments.length === 1) {
			let e = arguments[0];
			this.setComputationPrecision(e.getPrecisionModel()), this._arg = [,].fill(null), this._arg[0] = new Ik(0, e);
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, AO.OGC_SFS_BOUNDARY_RULE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			e.getPrecisionModel().compareTo(t.getPrecisionModel()) >= 0 ? this.setComputationPrecision(e.getPrecisionModel()) : this.setComputationPrecision(t.getPrecisionModel()), this._arg = [, ,].fill(null), this._arg[0] = new Ik(0, e, n), this._arg[1] = new Ik(1, t, n);
		}
	}
	setComputationPrecision(e) {
		this._resultPrecisionModel = e, this._li.setPrecisionModel(this._resultPrecisionModel);
	}
	getArgGeometry(e) {
		return this._arg[e].getGeometry();
	}
}, Uk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectEnv = null;
		let e = arguments[0];
		this._rectEnv = e.getEnvelopeInternal();
	}
	static contains(t, n) {
		return new e(t).contains(n);
	}
	isContainedInBoundary(e) {
		if (e instanceof KD) return !1;
		if (e instanceof VD) return this.isPointContainedInBoundary(e);
		if (e instanceof _D) return this.isLineStringContainedInBoundary(e);
		for (let t = 0; t < e.getNumGeometries(); t++) {
			let n = e.getGeometryN(t);
			if (!this.isContainedInBoundary(n)) return !1;
		}
		return !0;
	}
	isLineSegmentContainedInBoundary(e, t) {
		if (e.equals(t)) return this.isPointContainedInBoundary(e);
		if (e.x === t.x) {
			if (e.x === this._rectEnv.getMinX() || e.x === this._rectEnv.getMaxX()) return !0;
		} else if (e.y === t.y && (e.y === this._rectEnv.getMinY() || e.y === this._rectEnv.getMaxY())) return !0;
		return !1;
	}
	isLineStringContainedInBoundary(e) {
		let t = e.getCoordinateSequence(), n = new K(), r = new K();
		for (let e = 0; e < t.size() - 1; e++) if (t.getCoordinate(e, n), t.getCoordinate(e + 1, r), !this.isLineSegmentContainedInBoundary(n, r)) return !1;
		return !0;
	}
	isPointContainedInBoundary() {
		if (arguments[0] instanceof VD) {
			let e = arguments[0];
			return this.isPointContainedInBoundary(e.getCoordinate());
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return e.x === this._rectEnv.getMinX() || e.x === this._rectEnv.getMaxX() || e.y === this._rectEnv.getMinY() || e.y === this._rectEnv.getMaxY();
		}
	}
	contains(e) {
		return !(!this._rectEnv.contains(e.getEnvelopeInternal()) || this.isContainedInBoundary(e));
	}
}, Wk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new DO(), this._rectEnv = null, this._diagUp0 = null, this._diagUp1 = null, this._diagDown0 = null, this._diagDown1 = null;
		let e = arguments[0];
		this._rectEnv = e, this._diagUp0 = new K(e.getMinX(), e.getMinY()), this._diagUp1 = new K(e.getMaxX(), e.getMaxY()), this._diagDown0 = new K(e.getMinX(), e.getMaxY()), this._diagDown1 = new K(e.getMaxX(), e.getMinY());
	}
	intersects(e, t) {
		let n = new sD(e, t);
		if (!this._rectEnv.intersects(n)) return !1;
		if (this._rectEnv.intersects(e) || this._rectEnv.intersects(t)) return !0;
		if (e.compareTo(t) > 0) {
			let n = e;
			e = t, t = n;
		}
		let r = !1;
		return t.y > e.y && (r = !0), r ? this._li.computeIntersection(e, t, this._diagDown0, this._diagDown1) : this._li.computeIntersection(e, t, this._diagUp0, this._diagUp1), !!this._li.hasIntersection();
	}
}, Gk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isDone = !1;
	}
	applyTo(e) {
		for (let t = 0; t < e.getNumGeometries() && !this._isDone; t++) {
			let n = e.getGeometryN(t);
			if (n instanceof OD) this.applyTo(n);
			else if (this.visit(n), this.isDone()) return this._isDone = !0, null;
		}
	}
}, Kk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectangle = null, this._rectEnv = null;
		let e = arguments[0];
		this._rectangle = e, this._rectEnv = e.getEnvelopeInternal();
	}
	static intersects(t, n) {
		return new e(t).intersects(n);
	}
	intersects(e) {
		if (!this._rectEnv.intersects(e.getEnvelopeInternal())) return !1;
		let t = new qk(this._rectEnv);
		if (t.applyTo(e), t.intersects()) return !0;
		let n = new Jk(this._rectangle);
		if (n.applyTo(e), n.containsPoint()) return !0;
		let r = new Yk(this._rectangle);
		return r.applyTo(e), !!r.intersects();
	}
}, qk = class e extends Gk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectEnv = null, this._intersects = !1;
		let e = arguments[0];
		this._rectEnv = e;
	}
	intersects() {
		return this._intersects;
	}
	visit(e) {
		let t = e.getEnvelopeInternal();
		if (!this._rectEnv.intersects(t)) return null;
		if (this._rectEnv.contains(t) || t.getMinX() >= this._rectEnv.getMinX() && t.getMaxX() <= this._rectEnv.getMaxX() || t.getMinY() >= this._rectEnv.getMinY() && t.getMaxY() <= this._rectEnv.getMaxY()) return this._intersects = !0, null;
	}
	isDone() {
		return this._intersects === !0;
	}
}, Jk = class e extends Gk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectSeq = null, this._rectEnv = null, this._containsPoint = !1;
		let e = arguments[0];
		this._rectSeq = e.getExteriorRing().getCoordinateSequence(), this._rectEnv = e.getEnvelopeInternal();
	}
	visit(e) {
		if (!(e instanceof KD)) return null;
		let t = e.getEnvelopeInternal();
		if (!this._rectEnv.intersects(t)) return null;
		let n = new K();
		for (let r = 0; r < 4; r++) if (this._rectSeq.getCoordinate(r, n), t.contains(n) && uk.containsPointInPolygon(n, e)) return this._containsPoint = !0, null;
	}
	containsPoint() {
		return this._containsPoint;
	}
	isDone() {
		return this._containsPoint === !0;
	}
}, Yk = class e extends Gk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectEnv = null, this._rectIntersector = null, this._hasIntersection = !1, this._p0 = new K(), this._p1 = new K();
		let e = arguments[0];
		this._rectEnv = e.getEnvelopeInternal(), this._rectIntersector = new Wk(this._rectEnv);
	}
	intersects() {
		return this._hasIntersection;
	}
	isDone() {
		return this._hasIntersection === !0;
	}
	visit(e) {
		let t = e.getEnvelopeInternal();
		if (!this._rectEnv.intersects(t)) return null;
		let n = CO.getLines(e);
		this.checkIntersectionWithLineStrings(n);
	}
	checkIntersectionWithLineStrings(e) {
		for (let t = e.iterator(); t.hasNext();) {
			let e = t.next();
			if (this.checkIntersectionWithSegments(e), this._hasIntersection) return null;
		}
	}
	checkIntersectionWithSegments(e) {
		let t = e.getCoordinateSequence();
		for (let e = 1; e < t.size(); e++) if (t.getCoordinate(e - 1, this._p0), t.getCoordinate(e, this._p1), this._rectIntersector.intersects(this._p0, this._p1)) return this._hasIntersection = !0, null;
	}
}, Xk = class e extends Hk {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._relate = null, arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			Hk.constructor_.call(this, e, t), this._relate = new Vk(this._arg);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			Hk.constructor_.call(this, e, t, n), this._relate = new Vk(this._arg);
		}
	}
	static equalsTopo(t, n) {
		return t.getEnvelopeInternal().equals(n.getEnvelopeInternal()) ? e.relate(t, n).isEquals(t.getDimension(), n.getDimension()) : !1;
	}
	static relate() {
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return new e(t, n).getIntersectionMatrix();
		}
		if (arguments.length === 3) {
			let t = arguments[0], n = arguments[1], r = arguments[2];
			return new e(t, n, r).getIntersectionMatrix();
		}
	}
	static overlaps(t, n) {
		return t.getEnvelopeInternal().intersects(n.getEnvelopeInternal()) ? new e(t, n).getIntersectionMatrix().isOverlaps(t.getDimension(), n.getDimension()) : !1;
	}
	static disjoint(t, n) {
		return !e.intersects(t, n);
	}
	static covers(t, n) {
		return n.getDimension() === 2 && t.getDimension() < 2 || n.getDimension() === 1 && t.getDimension() < 1 && n.getLength() > 0 || !t.getEnvelopeInternal().covers(n.getEnvelopeInternal()) ? !1 : t.isRectangle() ? !0 : new e(t, n).getIntersectionMatrix().isCovers();
	}
	static intersects(t, n) {
		if (!t.getEnvelopeInternal().intersects(n.getEnvelopeInternal())) return !1;
		if (t.isRectangle()) return Kk.intersects(t, n);
		if (n.isRectangle()) return Kk.intersects(n, t);
		if (t.isGeometryCollection() || n.isGeometryCollection()) {
			for (let r = 0; r < t.getNumGeometries(); r++) for (let i = 0; i < n.getNumGeometries(); i++) if (e.intersects(t.getGeometryN(r), n.getGeometryN(i))) return !0;
			return !1;
		}
		return new e(t, n).getIntersectionMatrix().isIntersects();
	}
	static touches(t, n) {
		return t.getEnvelopeInternal().intersects(n.getEnvelopeInternal()) ? new e(t, n).getIntersectionMatrix().isTouches(t.getDimension(), n.getDimension()) : !1;
	}
	static crosses(t, n) {
		return t.getEnvelopeInternal().intersects(n.getEnvelopeInternal()) ? new e(t, n).getIntersectionMatrix().isCrosses(t.getDimension(), n.getDimension()) : !1;
	}
	static contains(t, n) {
		return n.getDimension() === 2 && t.getDimension() < 2 || n.getDimension() === 1 && t.getDimension() < 1 && n.getLength() > 0 || !t.getEnvelopeInternal().contains(n.getEnvelopeInternal()) ? !1 : t.isRectangle() ? Uk.contains(t, n) : new e(t, n).getIntersectionMatrix().isContains();
	}
	getIntersectionMatrix() {
		return this._relate.computeIM();
	}
}, Zk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._interiorPoint = null, this._maxWidth = -1;
		let e = arguments[0];
		this.process(e);
	}
	static avg(e, t) {
		return (e + t) / 2;
	}
	static getInteriorPoint(t) {
		return new e(t).getInteriorPoint();
	}
	process(e) {
		if (e.isEmpty()) return null;
		if (e instanceof KD) this.processPolygon(e);
		else if (e instanceof OD) {
			let t = e;
			for (let e = 0; e < t.getNumGeometries(); e++) this.process(t.getGeometryN(e));
		}
	}
	getInteriorPoint() {
		return this._interiorPoint;
	}
	processPolygon(e) {
		let t = new Qk(e);
		t.process();
		let n = t.getWidth();
		n > this._maxWidth && (this._maxWidth = n, this._interiorPoint = t.getInteriorPoint());
	}
}, Qk = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._polygon = null, this._interiorPointY = null, this._interiorSectionWidth = 0, this._interiorPoint = null;
		let e = arguments[0];
		this._polygon = e, this._interiorPointY = eA.getScanLineY(e);
	}
	static isEdgeCrossingCounted(e, t, n) {
		let r = e.getY(), i = t.getY();
		return !(r === i || r === n && i < n || i === n && r < n);
	}
	static intersectsHorizontalLine() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return !(t < e.getMinY() || t > e.getMaxY());
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			return !(e.getY() > n && t.getY() > n || e.getY() < n && t.getY() < n);
		}
	}
	static intersection(e, t, n) {
		let r = e.getX(), i = t.getX();
		if (r === i) return r;
		let a = i - r, o = (t.getY() - e.getY()) / a;
		return r + (n - e.getY()) / o;
	}
	findBestMidpoint(e) {
		if (e.size() === 0) return null;
		zE.isTrue(e.size() % 2 == 0, "Interior Point robustness failure: odd number of scanline crossings"), e.sort(new $k());
		for (let t = 0; t < e.size(); t += 2) {
			let n = e.get(t), r = e.get(t + 1), i = r - n;
			if (i > this._interiorSectionWidth) {
				this._interiorSectionWidth = i;
				let e = Zk.avg(n, r);
				this._interiorPoint = new K(e, this._interiorPointY);
			}
		}
	}
	getWidth() {
		return this._interiorSectionWidth;
	}
	getInteriorPoint() {
		return this._interiorPoint;
	}
	addEdgeCrossing(t, n, r, i) {
		if (!e.intersectsHorizontalLine(t, n, r) || !e.isEdgeCrossingCounted(t, n, r)) return null;
		let a = e.intersection(t, n, r);
		i.add(a);
	}
	process() {
		if (this._polygon.isEmpty()) return null;
		this._interiorPoint = new K(this._polygon.getCoordinate());
		let e = new QE();
		this.scanRing(this._polygon.getExteriorRing(), e);
		for (let t = 0; t < this._polygon.getNumInteriorRing(); t++) this.scanRing(this._polygon.getInteriorRingN(t), e);
		this.findBestMidpoint(e);
	}
	scanRing(t, n) {
		if (!e.intersectsHorizontalLine(t.getEnvelopeInternal(), this._interiorPointY)) return null;
		let r = t.getCoordinateSequence();
		for (let e = 1; e < r.size(); e++) {
			let t = r.getCoordinate(e - 1), i = r.getCoordinate(e);
			this.addEdgeCrossing(t, i, this._interiorPointY, n);
		}
	}
}, $k = class {
	compare(e, t) {
		return e < t ? -1 : +(e > t);
	}
	get interfaces_() {
		return [VE];
	}
};
Qk.DoubleComparator = $k;
var eA = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._poly = null, this._centreY = null, this._hiY = G.MAX_VALUE, this._loY = -G.MAX_VALUE;
		let e = arguments[0];
		this._poly = e, this._hiY = e.getEnvelopeInternal().getMaxY(), this._loY = e.getEnvelopeInternal().getMinY(), this._centreY = Zk.avg(this._loY, this._hiY);
	}
	static getScanLineY(t) {
		return new e(t).getScanLineY();
	}
	process(e) {
		let t = e.getCoordinateSequence();
		for (let e = 0; e < t.size(); e++) {
			let n = t.getY(e);
			this.updateInterval(n);
		}
	}
	getScanLineY() {
		this.process(this._poly.getExteriorRing());
		for (let e = 0; e < this._poly.getNumInteriorRing(); e++) this.process(this._poly.getInteriorRingN(e));
		return Zk.avg(this._hiY, this._loY);
	}
	updateInterval(e) {
		e <= this._centreY ? e > this._loY && (this._loY = e) : e > this._centreY && e < this._hiY && (this._hiY = e);
	}
};
Zk.InteriorPointPolygon = Qk, Zk.ScanLineYOrdinateFinder = eA;
// src/core/map/spatial.ts
var tA = new $D(new JD()), nA = (e) => tA.read(e), rA = /* @__PURE__ */ new WeakMap(), iA = (e, t) => {
	let n = rA.get(e);
	return n || (n = nA(t), rA.set(e, n)), n;
}, aA = (e, t) => {
	try {
		return Xk.relate(e, t);
	} catch {
		return null;
	}
}, oA = (e, t) => aA(e, t)?.isCovers() ?? !1, sA = (e, t) => UO.distance(e, t), cA = (e, t) => nA({
	type: "Point",
	coordinates: [e, t]
});
function lA(e) {
	return { lines: e.map((e) => {
		if (e.points.length < 2) return null;
		let t = iA(e.points, {
			type: "LineString",
			coordinates: e.points
		});
		return {
			g: t,
			env: t.getEnvelopeInternal()
		};
	}) };
}
function uA(e, t, n, r) {
	if (!(r > 0)) return [];
	let i = cA(t, n), a = [];
	return e.lines.forEach((e, o) => {
		if (!e || Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) > r) return;
		let [s] = UO.nearestPoints(e.g, i), c = s ? Math.hypot(s.x - t, s.y - n) : Infinity;
		c <= r && a.push({
			index: o,
			x: s.x,
			y: s.y,
			distance: c
		});
	}), a.sort((e, t) => e.distance - t.distance);
}
function dA(e) {
	if (!e) return null;
	if (e.type === "Polygon") return e.coordinates.length && e.coordinates[0].length >= 4 ? e : null;
	if (e.type === "MultiPolygon") {
		let t = e.coordinates.filter((e) => e.length && e[0].length >= 4);
		return t.length ? {
			type: "MultiPolygon",
			coordinates: t
		} : null;
	}
	if (e.type === "GeometryCollection") {
		let t = e.geometries.map(dA).filter((e) => !!e).flatMap((e) => e.type === "Polygon" ? [e.coordinates] : e.coordinates);
		return t.length ? t.length === 1 ? {
			type: "Polygon",
			coordinates: t[0]
		} : {
			type: "MultiPolygon",
			coordinates: t
		} : null;
	}
	return null;
}
function fA(e, t) {
	return e.type === "Polygon" ? {
		type: "Polygon",
		coordinates: e.coordinates.map((e) => e.map(t))
	} : {
		type: "MultiPolygon",
		coordinates: e.coordinates.map((e) => e.map((e) => e.map(t)))
	};
}
function pA(e, t, n) {
	return e.at ??= new Ek(e.g), e.at.locate(new K(t, n)) !== Z.EXTERIOR;
}
var mA = /* @__PURE__ */ new WeakMap();
function hA(e) {
	let t = mA.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let t of e) {
		let e = dA(t.geometry);
		if (!e || n.has(t.key)) continue;
		let i;
		try {
			if (i = t.geometry ? iA(t.geometry, e) : nA(e), i.isEmpty()) continue;
		} catch {
			continue;
		}
		let a = {
			key: t.key,
			name: t.name,
			...t.parent ? { parent: t.parent } : {},
			geometry: e
		};
		r.push(a), n.set(a.key, {
			a,
			g: i,
			area: i.getArea(),
			env: i.getEnvelopeInternal()
		});
	}
	let i = {
		areas: r,
		shapes: n,
		covering: /* @__PURE__ */ new Map(),
		borders: /* @__PURE__ */ new Map(),
		above: /* @__PURE__ */ new Map()
	};
	return mA.set(e, i), i;
}
function gA(e, t, n) {
	if (_A?.ix === e && _A.x === t && _A.y === n) return _A.out;
	let r = [...e.shapes.values()].filter((e) => e.env.covers(t, n) && pA(e, t, n)).sort((e, t) => e.area - t.area).map((e) => e.a);
	return _A = {
		ix: e,
		x: t,
		y: n,
		out: r
	}, r;
}
var _A = null;
function vA(e, t, n, r) {
	if (!t) return [];
	let i = gA(e, n, r), a = [], o = /* @__PURE__ */ new Set(), s = t;
	for (; s && !o.has(s.key);) {
		a.push(s), o.add(s.key);
		let t = s.parent && s.parent !== s.key ? e.shapes.get(s.parent)?.a : void 0;
		if (t) {
			s = t;
			continue;
		}
		let n = e.shapes.get(s.key).area;
		s = i.find((t) => !o.has(t.key) && e.shapes.get(t.key).area > n);
	}
	return a;
}
var yA = 40;
function bA(e) {
	let t = e.env.getMinX(), n = e.env.getMinY(), r = e.env.getMaxX() - t, i = e.env.getMaxY() - n, a = [];
	for (let o = 10; o <= 160; o *= 2) {
		a = [];
		for (let s = 0; s < o; s++) for (let c = 0; c < o; c++) {
			let l = t + (s + .5) / o * r, u = n + (c + .5) / o * i;
			pA(e, l, u) && a.push([l, u]);
		}
		if (a.length >= yA) return a;
	}
	if (a.length) return a;
	let o = Zk.getInteriorPoint(e.g);
	return o ? [[o.x, o.y]] : [];
}
var xA = .9;
function SA(e, t) {
	let n = [];
	for (let r = e.shapes.get(t)?.a.parent; r && e.shapes.has(r) && !n.includes(r); r = e.shapes.get(r)?.a.parent) n.push(r);
	return n.includes(t) ? [] : n;
}
function CA(e, t) {
	let n = e.above.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = null, a = SA(e, t);
	if (a.length) i = a[0];
	else if (r) {
		let n = [...e.shapes.values()].filter((n) => n.area > r.area && EA(n, r) && !SA(e, n.a.key).includes(t)).sort((e, t) => e.area - t.area), a = n.length ? bA(r) : [], o = a.length - Math.ceil(a.length * xA);
		a.length && (i = n.find((e) => {
			let t = 0;
			for (let [n, r] of a) if (!pA(e, n, r) && ++t > o) return !1;
			return !0;
		})?.a.key ?? null);
	}
	return e.above.set(t, i), i;
}
function wA(e, t) {
	let n = [];
	for (let r = t; r && !n.includes(r); r = CA(e, r)) n.unshift(r);
	return n;
}
function TA(e, t, n) {
	let r = [];
	for (let i of gA(e, t, n)) {
		let t = wA(e, i.key);
		t.length > r.length && (r = t);
	}
	return r;
}
var EA = (e, t) => e.env.getMinX() <= t.env.getMaxX() && e.env.getMaxX() >= t.env.getMinX() && e.env.getMinY() <= t.env.getMaxY() && e.env.getMaxY() >= t.env.getMinY();
function DA(e, t) {
	let n = e.covering.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = r.a.parent && r.a.parent !== t && e.shapes.has(r.a.parent) ? r.a.parent : [...e.shapes.values()].filter((e) => e.area > r.area && e.env.covers(r.env)).sort((e, t) => e.area - t.area).find((e) => oA(e.g, r.g))?.a.key ?? null;
	return e.covering.set(t, i), i;
}
var OA = (e, t) => {
	let n = [];
	for (let r = t; r && !n.includes(r); r = DA(e, r)) n.push(r);
	return n;
}, kA = (e, t) => aA(e, t)?.matches("F***1****") ?? !1;
function AA(e, t, n, r) {
	let i = e.shapes.get(t);
	if (!i) return null;
	let [a] = UO.nearestPoints(i.g.getBoundary(), cA(n, r));
	return a ? {
		x: a.x,
		y: a.y,
		distance: Math.hypot(a.x - n, a.y - r)
	} : null;
}
function jA(e, t, n, r, i) {
	let a = gA(e, t, n)[0] ?? i, o = a ? OA(e, a.key).map((t) => e.shapes.get(t).a) : [], s = new Set(o.map((e) => e.key)), c = o.map((t) => {
		if (!e.borders.has(t.key)) {
			let n = OA(e, t.key).length, r = e.shapes.get(t.key);
			e.borders.set(t.key, [...e.shapes.values()].filter((t) => t !== r && EA(t, r) && kA(r.g, t.g) && OA(e, t.a.key).length === n).map((e) => e.a.key));
		}
		let n = e.borders.get(t.key).filter((e) => !s.has(e)).map((t) => e.shapes.get(t).a);
		for (let e of n) s.add(e.key);
		return {
			area: t,
			neighbors: n
		};
	}), l = cA(t, n), u = [...e.shapes.values()].filter((e) => !s.has(e.a.key) && Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) <= r && sA(e.g, l) <= r).map((e) => e.a), d, f = Infinity;
	for (let r of [...c.flatMap((e) => e.neighbors), ...u]) {
		let i = AA(e, r.key, t, n)?.distance ?? Infinity;
		i < f && (f = i, d = r);
	}
	return {
		chain: o,
		adjacent: c,
		nearby: u,
		nearest: d
	};
}
// src/core/map/point-icon.ts
var MA = {
	sm: 16,
	md: 20,
	lg: 28
}, NA = (e, t) => MA[e?.pointSize ?? (t === "origin" ? "md" : "sm")], PA = (e) => e / 2, FA = {
	min: 1,
	max: 4
}, IA = /^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/, LA = /^https?:\/\/[^\s]+$/i, RA = [
	"local",
	"online",
	"library",
	"builtin"
], zA = (e, t = 300) => typeof e == "string" && e.length <= t ? e : void 0, BA = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function VA(e) {
	if (!BA(e)) return;
	let t = zA(e.src, 2e3);
	if (!t || !(IA.test(t) || LA.test(t) && !/^https?:\/\/[^/]*@/i.test(t))) return;
	let n = { src: t };
	if (typeof e.copy == "string" && IA.test(e.copy) && (n.copy = e.copy), BA(e.origin) && RA.includes(e.origin.kind)) {
		let t = e.origin;
		n.origin = {
			kind: t.kind,
			...UA(t, [
				"card",
				"label",
				"set",
				"prop",
				"entry",
				"pack",
				"id",
				"role"
			])
		}, typeof t.href == "string" ? n.origin.href = zA(t.href, 600) ?? "" : BA(t.href) && (n.origin.href = UA(t.href, [
			"type",
			"path",
			"url"
		])), Array.isArray(t.candidates) && (n.origin.candidates = t.candidates.filter((e) => typeof e == "string" && LA.test(e) && !/^https?:\/\/[^/]*@/i.test(e)).slice(0, 8));
	}
	if (BA(e.view) && [
		e.view.x,
		e.view.y,
		e.view.scale
	].every((e) => typeof e == "number" && Number.isFinite(e))) {
		let t = e.view;
		n.view = {
			x: HA(t.x, -1, 1),
			y: HA(t.y, -1, 1),
			scale: HA(t.scale, FA.min, FA.max)
		};
	}
	return typeof e.tint == "boolean" && (n.tint = e.tint), n;
}
var HA = (e, t, n) => Math.min(n, Math.max(t, e));
function UA(e, t) {
	let n = {};
	for (let r of t) {
		let t = zA(e[r]);
		t && (n[r] = t);
	}
	return n;
}
// src/core/map/icon-resolve.ts
var WA = (e) => e.geometry?.type === "Point" || e.geometry?.type === "MultiPoint", GA = (e) => KA(e.split(/[\\/]/).pop() ?? e);
function KA(e) {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}
var qA = (e, t) => [...e ? e.split("/") : [], ...t.split("/")].reduce((e, t) => t === ".." ? e.slice(0, -1) : t === "." || t === "" ? e : [...e, t], []).join("/");
function JA(e, t, n) {
	let r = GA(t), i = {
		ok: !1,
		href: t
	};
	if (/^https?:\/\//i.test(t)) {
		let e = VA({
			src: t,
			origin: {
				kind: "online",
				label: r
			}
		});
		return e ? {
			ok: !0,
			icon: e
		} : i;
	}
	if (/^[a-z][a-z0-9+.-]*:/i.test(t) || t.startsWith("/")) return i;
	let a = KA(t), o = qA(e.dir, a).toLowerCase(), s = e.files.find((e) => e.path.toLowerCase() === o);
	if (s) return {
		ok: !0,
		icon: {
			src: s.asset,
			origin: {
				kind: "local",
				label: r
			}
		}
	};
	if (e.pack) {
		let t = n ?? qA(e.packDir ?? "", a);
		return {
			ok: !0,
			icon: {
				src: jb(e.pack, t),
				origin: {
					kind: "local",
					label: r
				}
			}
		};
	}
	return i;
}
var YA = (e, t) => t.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, e);
function XA(e, t) {
	let n = e.meta?.icons;
	if (!n) return null;
	let r = e.fields.icon;
	if (r === "") return null;
	if (r) {
		let e = t.properties[r];
		return typeof e == "string" && e.trim() ? JA(n, e.trim()) : null;
	}
	let i = n.inline?.[t.id], a = typeof t.properties.styleUrl == "string" ? t.properties.styleUrl.replace(/^#/, "") : "", o = i ?? (a ? n.styles?.[a] : void 0);
	if (o) {
		let e = JA(n, o.href, o.pack);
		return e.ok ? {
			...e,
			...o.scale ? { scale: o.scale } : {}
		} : e;
	}
	if (n.path) {
		let e = YA(t.properties, n.path);
		return typeof e == "string" && e ? JA(n, e) : null;
	}
	return null;
}
var ZA = (e, t) => {
	let n = e.style.categoryIcons, r = [];
	if (n) for (let i = TE(e, t); i; i = i.parent) {
		let e = VA(n[i.id]);
		e && r.push({
			icon: e,
			category: DE(i)
		});
	}
	return r;
};
function QA(e, t) {
	if (!WA(t)) return null;
	let n = yj(t.properties[fj]);
	if (n?.noIcon) return null;
	if (n?.icon) return {
		icon: n.icon,
		level: "point"
	};
	let r = ZA(e, t)[0];
	if (r) return {
		icon: r.icon,
		level: "category",
		category: r.category
	};
	let i = XA(e, t);
	if (i?.ok) return {
		icon: i.icon,
		level: "origin"
	};
	let a = VA(e.style.defaultIcon);
	return a ? {
		icon: a,
		level: "layer"
	} : null;
}
function $A(e, t) {
	if (!WA(t)) return [];
	let n = [], r = yj(t.properties[fj]);
	r?.icon && n.push(r.icon), n.push(...ZA(e, t).map((e) => e.icon));
	let i = XA(e, t);
	i?.ok && n.push(i.icon);
	let a = VA(e.style.defaultIcon);
	return a && n.push(a), n;
}
function ej(e) {
	let t = [];
	for (let n of Object.values(e.style.categoryIcons ?? {})) {
		let e = VA(n);
		e && t.push(e);
	}
	let n = VA(e.style.defaultIcon);
	return n && t.push(n), t;
}
function tj(e) {
	let t = [];
	for (let n of e.features) {
		if (!WA(n)) continue;
		let r = XA(e, n);
		r && !r.ok && t.push({
			id: n.id,
			href: r.href
		});
	}
	return t;
}
var nj = (e, t) => qA(e, KA(t));
function rj(e, t) {
	let n = (e) => e.replace(/\\/g, "/").toLowerCase(), r = (e) => e.split("/").pop(), i = e.map(n), a = t.map(n), o = [
		(e, t) => e === t,
		(e, t) => e.endsWith(`/${t}`) || t.endsWith(`/${e}`),
		(e, t) => r(e) === r(t)
	], s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set();
	for (let e of o) {
		let t = [];
		a.forEach((n, r) => {
			l.has(r) || i.forEach((i, a) => {
				!c.has(a) && e(i, n) && t.push([r, a]);
			});
		});
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
		for (let [e, i] of t) n.set(e, (n.get(e) ?? 0) + 1), r.set(i, (r.get(i) ?? 0) + 1);
		for (let [e, i] of t) n.get(e) === 1 && r.get(i) === 1 && s.set(e, i);
		for (let e of n.keys()) l.add(e);
		for (let e of r.keys()) c.add(e);
	}
	return s;
}
var ij = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i;
function aj(e) {
	let t = [], n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let i of e) {
		let e = i.meta?.icons;
		if (!e) continue;
		let a = i.origin?.source ?? i.id;
		if (r.has(a)) continue;
		r.add(a);
		let o = i.source?.label ?? i.name, s = (e, r) => {
			if (n.has(e)) return;
			n.add(e);
			let i = KA(r.split("/").pop() ?? r);
			t.push({
				key: e,
				name: i.replace(/\.[^.]+$/, ""),
				source: o,
				icon: {
					src: e,
					origin: {
						kind: "local",
						label: i
					}
				}
			});
		};
		for (let t of e.files) ij.test(t.path) && s(t.asset, t.path);
		if (e.pack) for (let t of e.packNames ?? []) s(jb(e.pack, t), t);
	}
	return t;
}
// src/core/map/layer-draw.ts
var oj = (e, t) => `${e}/${t}`;
function sj(e, t) {
	let n = t.indexOf("/");
	if (n < 0) return null;
	let r = e.find((e) => e.id === t.slice(0, n)), i = r?.features.find((e) => e.id === t.slice(n + 1));
	return r && i ? {
		layer: r,
		feature: i
	} : null;
}
var cj = (e, t) => t ? `${e}|${t}` : e, lj = (e, t) => cj(e, `${t?.id ?? ""}${vE}`);
function uj(e, t, n) {
	if (!e.size) return !1;
	if (e.has(t.id)) return !0;
	let r = TE(t, n);
	if (e.has(lj(t.id, r))) return !0;
	for (let n = r; n; n = n.parent) if (e.has(cj(t.id, n.id))) return !0;
	return !1;
}
var dj = (e, t, n) => e.size > 0 && (e.has(oj(t.id, n.id)) || uj(e, t, n)), fj = "_style", pj = [
	"sm",
	"md",
	"lg"
], mj = [
	"sm",
	"md",
	"lg"
], hj = ["solid", "dashed"], gj = [
	0,
	.15,
	.3,
	.5
], _j = [
	"solid",
	"dashed",
	"none"
], vj = (e, t) => e.find((e) => e === t);
function yj(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return;
	let t = e, n = {};
	typeof t.color == "string" && /^#[0-9a-f]{3,8}$/i.test(t.color) && (n.color = t.color);
	let r = vj(pj, t.pointSize);
	r && (n.pointSize = r);
	let i = vj(mj, t.strokeWidth);
	i && (n.strokeWidth = i);
	let a = vj(hj, t.strokeStyle);
	a && (n.strokeStyle = a);
	let o = vj(gj, t.fillOpacity);
	o !== void 0 && (n.fillOpacity = o);
	let s = vj(_j, t.borderStyle);
	s && (n.borderStyle = s);
	let c = VA(t.icon);
	return c ? n.icon = c : t.icon && typeof t.icon == "object" && t.icon.none === !0 && (n.noIcon = !0), Object.keys(n).length ? n : void 0;
}
function bj(e, t) {
	let n = {
		...e && typeof e == "object" && !Array.isArray(e) ? e : {},
		...t
	};
	for (let e of Object.keys(n)) n[e] === void 0 && delete n[e];
	return Object.keys(n).length ? n : void 0;
}
function xj(e, t, n) {
	let r = TE(e, t);
	return {
		color: r?.color ?? n,
		name: r?.color && DE(r) || e.name
	};
}
var Sj = (e, t, n) => yj(t.properties._style)?.color ?? xj(e, t, n).color;
function Cj(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	return typeof t.size == "number" && t.size > 0 ? {
		size: t.size,
		color: typeof t.color == "string" && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : null
	} : null;
}
var wj = (e) => e.type === "GeometryCollection" ? e.geometries.flatMap(wj) : [e];
function Tj(e, t) {
	let n = {
		regions: [],
		streets: [],
		markers: []
	};
	for (let { layer: r, toPx: i } of e) {
		if (t.has(r.id)) continue;
		let e = typeof r.style.opacity == "number" ? Math.min(1, Math.max(.05, r.style.opacity)) : 1, a = typeof r.style.color == "string" ? r.style.color : "", o = (e) => i(e[0], e[1]), s = !!r.meta?.paintedByBase;
		for (let c of r.features) {
			if (dj(t, r, c) || !c.geometry) continue;
			let l = oj(r.id, c.id), u = Vj(r, c), d = yj(c.properties[fj]), f = TE(r, c), p = !d?.color && f?.color ? {
				...d,
				color: f.color
			} : d, m = {
				...p ? { style: p } : {},
				...s ? {
					ghost: !0,
					...c.properties._drawnName === !0 ? { drawnName: !0 } : {}
				} : {}
			};
			for (let t of wj(c.geometry)) {
				let s = dA(t), d = Cj(c.properties._text), p = d ? { text: d } : {};
				if (s) {
					let t = s.type === "Polygon" ? [s.coordinates[0] ?? []] : s.coordinates.map((e) => e[0] ?? []), d = c.properties.labelX, f = c.properties.labelY, h = typeof d == "number" && typeof f == "number" ? i(d, f) : null, g = Hj(r, c);
					n.regions.push({
						key: l,
						layerId: r.id,
						id: c.id,
						name: u,
						named: Lj(r, c) !== null,
						...g ? { parentId: g } : {},
						polygons: t.map((e) => e.map(o)),
						geometry: fA(s, (e) => o(e)),
						...h ? {
							labelX: h[0],
							labelY: h[1]
						} : {},
						color: a,
						opacity: e,
						...m,
						...p
					});
				} else if (t.type === "LineString" || t.type === "MultiLineString") {
					let i = t.type === "LineString" ? [t.coordinates] : t.coordinates, a = Uj(r, c) ?? void 0;
					i.forEach((t, s) => n.streets.push({
						key: l,
						layerId: r.id,
						id: i.length > 1 ? `${c.id}#${s}` : c.id,
						name: Lj(r, c) ?? "",
						...a ? { type: a } : {},
						points: t.map(o),
						river: r.kind === "river",
						opacity: e,
						...m,
						...p
					}));
				} else if (t.type === "Point" || t.type === "MultiPoint") {
					let i = t.type === "Point" ? [t.coordinates] : t.coordinates, a = QA(r, c), s = a ? {
						icon: a.icon,
						iconLevel: a.level,
						...a.level === "origin" && r.meta?.icons?.plate ? { plate: !0 } : {}
					} : {};
					for (let t of i) {
						let [i, d] = o(t);
						n.markers.push({
							key: l,
							layerId: r.id,
							id: c.id,
							name: u,
							named: Lj(r, c) !== null,
							categoryId: Uj(r, c) ?? "",
							x: i,
							y: d,
							...c.properties.custom === !0 ? { custom: !0 } : {},
							opacity: e,
							...m,
							...p,
							...s,
							...!a && f?.symbol ? { symbol: {
								text: f.symbol,
								color: f.symbolColor ?? ""
							} } : {}
						});
					}
				}
			}
		}
	}
	return n;
}
var Ej = [
	{
		kind: "region",
		label: "区块",
		icon: "squares-four"
	},
	{
		kind: "road",
		label: "道路",
		icon: "git-branch"
	},
	{
		kind: "river",
		label: "河流",
		icon: "drop"
	},
	{
		kind: "terrain",
		label: "地势",
		icon: "diamond"
	},
	{
		kind: "place",
		label: "地点",
		icon: "map-pin"
	},
	{
		kind: "custom",
		label: "自定义",
		icon: "stack"
	}
], Dj = (e) => Ej.find((t) => t.kind === e)?.label ?? e, Oj = {
	kind: "feature",
	label: "要素",
	icon: "stack"
}, kj = (e) => e.kind ?? Oj.kind, Aj = sy({
	type: yy("Feature"),
	id: ly([B(), Jv()]).optional(),
	geometry: sy({ type: B() }).nullable(),
	properties: hy(B(), ey()).nullable()
}), jj = sy({
	id: B().min(1),
	scene: B().min(1),
	level: B().optional(),
	name: B(),
	kind: _y([
		"region",
		"road",
		"river",
		"terrain",
		"place",
		"custom"
	]),
	data: sy({
		type: yy("FeatureCollection"),
		features: iy(ey())
	}),
	space: _y(["px", "lnglat"]).optional(),
	fields: sy({
		name: B().optional(),
		parent: B().optional(),
		category: B().optional(),
		icon: B().optional()
	}).optional(),
	style: hy(B(), ey()).optional(),
	source: sy({
		kind: B(),
		key: B(),
		label: B().optional(),
		url: B().optional()
	}).optional()
}), $ = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Mj(e) {
	let t = $(e) && Array.isArray(e.layers) ? e.layers : [], n = [], r = [];
	return t.forEach((e, t) => {
		if ($(e) && e.kind === "raster") return;
		let i = jj.safeParse(e);
		if (!i.success) {
			r.push(`map.layers.${t}`);
			return;
		}
		let a = i.data, o = [];
		a.data.features.forEach((e, t) => {
			let n = Aj.safeParse(e);
			n.success && o.push({
				id: n.data.id === void 0 ? `#${t}` : String(n.data.id),
				geometry: n.data.geometry ?? null,
				properties: n.data.properties ?? {}
			});
		}), n.push({
			id: a.id,
			scene: a.scene,
			...a.level ? { level: a.level } : {},
			name: a.name,
			kind: a.kind,
			space: a.space ?? "px",
			fields: a.fields ?? {},
			style: a.style ?? {},
			...a.source ? { source: a.source } : {},
			features: o
		});
	}), {
		layers: n,
		problems: r
	};
}
var Nj = (e, t, n) => e.filter((e) => e.scene === t && (!e.level || e.level === n)).map((e) => n && e.features.some((e) => e.levels?.length) ? {
	...e,
	features: e.features.filter((e) => !e.levels?.length || e.levels.includes(n))
} : e), Pj = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null, Fj = (e) => !e.fields.name && e.features.some((e) => Object.prototype.hasOwnProperty.call(e.properties, "name")), Ij = (e, t) => e.origin?.type === "source" ? e.fields.name ? Pj(t.properties[e.fields.name]) : null : Pj(t.properties[e.fields.name ?? "name"]) ?? Pj(t.properties.name), Lj = (e, t) => {
	let n = Ij(e, t);
	return n === null ? null : jE(n);
}, Rj = {
	Point: "地点",
	MultiPoint: "地点",
	LineString: "线",
	MultiLineString: "线",
	Polygon: "区域",
	MultiPolygon: "区域"
}, zj = (e, t) => `${EE(TE(e, t)).filter((e) => !SE(e)).at(-1)?.name ?? Rj[t.geometry?.type ?? ""] ?? "对象"}（未命名）`, Bj = (e, t) => DE(TE(e, t)), Vj = (e, t) => Lj(e, t) ?? zj(e, t), Hj = (e, t) => e.fields.parent ? Pj(t.properties[e.fields.parent]) : null, Uj = (e, t) => e.fields.category ? Pj(t.properties[e.fields.category]) : null, Wj = (e) => Array.isArray(e.properties.to) ? e.properties.to.filter((e) => typeof e == "string" && !!e) : [];
function Gj(e, t) {
	return t ? e.style.categories?.find((e) => e.id === t)?.name ?? t : null;
}
function Kj(e, t = []) {
	if (!e.fields.category) return [];
	let n = /* @__PURE__ */ new Map();
	for (let t of [...e.style.categories ?? []].sort((e, t) => (e.order ?? 0) - (t.order ?? 0))) n.set(t.id, 0);
	for (let t of e.features) {
		let r = Uj(e, t);
		r && n.set(r, (n.get(r) ?? 0) + 1);
	}
	let r = [...n].map(([t, n]) => ({
		value: t,
		name: Gj(e, t) ?? t,
		count: n
	})), i = new Set(r.flatMap((e) => [e.value, e.name]));
	return [...r, ...t.filter((e) => !i.has(e)).map((e) => ({
		value: e,
		name: e,
		count: 0,
		common: !0
	}))];
}
function qj(e, t) {
	let n = e.fields.category, r = e.style.categories ?? [], i = r.some((e) => e.id === t) || n && e.features.some((n) => Uj(e, n) === t) ? t : r.find((e) => e.name === t)?.id ?? t;
	return (n ? e.features.find((t) => Uj(e, t) === i)?.properties[n] : void 0) ?? i;
}
function Jj(e) {
	let t = e.properties.labelX, n = e.properties.labelY;
	if (typeof t == "number" && typeof n == "number") return {
		x: t,
		y: n
	};
	let r = e.geometry;
	if (!r) return null;
	if (r.type === "Point") return {
		x: r.coordinates[0],
		y: r.coordinates[1]
	};
	if (r.type === "LineString" && r.coordinates.length) {
		let e = r.coordinates[Math.floor(r.coordinates.length / 2)];
		return {
			x: e[0],
			y: e[1]
		};
	}
	let i = Xj([e]);
	return i ? {
		x: (i.minX + i.maxX) / 2,
		y: (i.minY + i.maxY) / 2
	} : null;
}
function Yj(e, t) {
	if (e) switch (e.type) {
		case "Point":
			t(e.coordinates);
			break;
		case "MultiPoint":
		case "LineString":
			e.coordinates.forEach(t);
			break;
		case "MultiLineString":
		case "Polygon":
			e.coordinates.forEach((e) => e.forEach(t));
			break;
		case "MultiPolygon":
			e.coordinates.forEach((e) => e.forEach((e) => e.forEach(t)));
			break;
		case "GeometryCollection": e.geometries.forEach((e) => Yj(e, t));
	}
}
function Xj(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) Yj(a.geometry, (e) => {
		let a = e[0], o = e[1];
		Number.isFinite(a) && Number.isFinite(o) && (t = Math.min(t, a), r = Math.max(r, a), n = Math.min(n, o), i = Math.max(i, o));
	});
	return t <= r ? {
		minX: t,
		minY: n,
		maxX: r,
		maxY: i
	} : null;
}
function Zj(e, t) {
	if (!e) return null;
	switch (e.type) {
		case "Point": return {
			...e,
			coordinates: t(e.coordinates)
		};
		case "MultiPoint":
		case "LineString": return {
			...e,
			coordinates: e.coordinates.map(t)
		};
		case "MultiLineString":
		case "Polygon": return {
			...e,
			coordinates: e.coordinates.map((e) => e.map(t))
		};
		case "MultiPolygon": return {
			...e,
			coordinates: e.coordinates.map((e) => e.map((e) => e.map(t)))
		};
		case "GeometryCollection": return {
			...e,
			geometries: e.geometries.map((e) => Zj(e, t))
		};
	}
}
var Qj = /* @__PURE__ */ new WeakMap();
function $j(e) {
	let t = Qj.get(e);
	return t || (t = e.features.map((t) => {
		let n = Hj(e, t);
		return {
			key: `${e.id}/${t.id}`,
			name: Vj(e, t),
			...n ? { parent: `${e.id}/${n}` } : {},
			geometry: t.geometry
		};
	}), Qj.set(e, t)), t;
}
var eM = 10, tM = (e) => !!e && (e.type === "Polygon" || e.type === "MultiPolygon" || e.type === "GeometryCollection" && e.geometries.some(tM)), nM = (e) => e.some((e) => tM(e.geometry)), rM = /* @__PURE__ */ new WeakMap();
function iM(e) {
	let t = rM.get(e);
	if (t === void 0) {
		let n = e.features.flatMap((t) => {
			let n = tM(t.geometry) ? Lj(e, t)?.trim() : "";
			return n ? [{
				f: t,
				name: n
			}] : [];
		}), r = /* @__PURE__ */ new Map();
		for (let { name: e } of n) r.set(e, (r.get(e) ?? 0) + 1);
		let i = n.filter((e) => r.get(e.name) <= eM).map((e) => e.f);
		t = i.length ? i.length === e.features.length ? e : {
			...e,
			features: i
		} : null, rM.set(e, t);
	}
	return t;
}
var aM = /* @__PURE__ */ new WeakMap();
function oM(e) {
	let t = aM.get(e);
	return t || (t = hA(e.flatMap($j)), aM.set(e, t)), t;
}
function sM(e, t) {
	let n = oM(e);
	return vA(n, gA(n, t.x, t.y)[0], t.x, t.y).map((e) => e.name);
}
function cM(e) {
	return $(e) && Array.isArray(e.layers) ? e.layers : [];
}
var lM = (e, t) => ({
	...$(e) ? e : {},
	layers: t
}), uM = (e) => $(e) && typeof e.id == "string" ? e.id : null;
function dM(e, t) {
	let n = [...cM(e)];
	for (let e of t) {
		let t = {
			...e,
			space: e.space ?? "px",
			fields: e.fields ?? {}
		}, r = n.findIndex((t) => uM(t) === e.id);
		r >= 0 ? n[r] = t : n.push(t);
	}
	return lM(e, n);
}
var fM = (e, t) => lM(e, cM(e).filter((e) => uM(e) !== t));
function pM(e, t, n) {
	return lM(e, cM(e).map((e) => {
		if (uM(e) !== t || !$(e)) return e;
		let r = { ...e };
		return n.name !== void 0 && (r.name = n.name), n.style !== void 0 && (r.style = n.style), n.level !== void 0 && (n.level === null ? delete r.level : r.level = n.level), r;
	}));
}
var mM = (e, t) => $(e) && (typeof e.id == "string" || typeof e.id == "number") ? String(e.id) : `#${t}`;
function hM(e, t, n) {
	let r = !1, i = lM(e, cM(e).map((e) => uM(e) !== t || !$(e) || !$(e.data) || !Array.isArray(e.data.features) ? e : (r = !0, {
		...e,
		data: {
			...e.data,
			features: n(e.data.features)
		}
	})));
	if (!r) throw Error(`找不到图层：${t}`);
	return i;
}
function gM(e, t, n, r) {
	let i = new Set(n);
	return hM(e, t, (e) => e.map((e, t) => {
		if (!i.has(mM(e, t)) || !$(e)) return e;
		let n = { ...$(e.properties) ? e.properties : {} };
		for (let [e, t] of Object.entries(r)) t === void 0 ? delete n[e] : n[e] = t;
		return {
			...e,
			properties: n
		};
	}));
}
var _M = "trpg-assistant";
function vM(e) {
	let t = e.properties[_M];
	return $(t) && $(t.origin) && typeof t.origin.type == "string" ? t.origin : null;
}
var yM = (e, t, n) => hM(e, t, (e) => [...e, ...n.map((e) => structuredClone(e))]);
function bM(e, t, n, r, i) {
	return hM(e, t, (e) => e.map((e, t) => {
		if (mM(e, t) !== n || !$(e)) return e;
		let a = { ...$(e.properties) ? e.properties : {} }, o = $(a["trpg-assistant"]) ? { ...a[_M] } : {};
		return i && !$(o.origin) && $(e.geometry) && (o.origin = structuredClone(e.geometry), a[_M] = o), {
			...e,
			geometry: kM($(e.geometry) ? e.geometry : null, structuredClone(r)),
			properties: a
		};
	}));
}
function xM(e, t, n) {
	return hM(e, t, (e) => e.map((e, t) => {
		if (mM(e, t) !== n || !$(e) || !$(e.properties)) return e;
		let r = e.properties[_M];
		if (!$(r) || !$(r.origin)) return e;
		let { origin: i, ...a } = r, o = { ...e.properties };
		return Object.keys(a).length ? o[_M] = a : delete o[_M], {
			...e,
			geometry: i,
			properties: o
		};
	}));
}
function SM(e, t, n) {
	let r = cM(e).find((e) => uM(e) === t);
	if (!$(r) || !$(r.data) || !Array.isArray(r.data.features)) return null;
	let i = r.data.features.findIndex((e, t) => mM(e, t) === n);
	return i >= 0 && $(r.data.features[i]) ? structuredClone(r.data.features[i]) : null;
}
var CM = (e, t, n) => (cM(e).find((e) => uM(e) === t)?.data?.features ?? []).findIndex((e, t) => mM(e, t) === n);
function wM(e, t, n, r, i) {
	return hM(e, t, (e) => {
		let t = e.findIndex((e, t) => mM(e, t) === n), a = [...e];
		return r === null ? t >= 0 && a.splice(t, 1) : t >= 0 ? a[t] = structuredClone(r) : a.splice(i ?? a.length, 0, structuredClone(r)), a;
	});
}
var TM = (e, t, n) => {
	let r = new Set(n);
	return hM(e, t, (e) => e.filter((e, t) => !r.has(mM(e, t))));
};
function EM(e, t, n, r) {
	if (!Number.isFinite(n) || !Number.isFinite(r) || n === 1 && r === 1) return lM(e, cM(e));
	let i = (e) => [
		e[0] * n,
		e[1] * r,
		...e.slice(2)
	];
	return lM(e, cM(e).map((e) => !$(e) || e.scene !== t || (e.space ?? "px") !== "px" || !$(e.data) || !Array.isArray(e.data.features) ? e : {
		...e,
		data: {
			...e.data,
			features: e.data.features.map((e) => {
				if (!$(e)) return e;
				let t = $(e.properties) ? { ...e.properties } : e.properties;
				return $(t) && typeof t.labelX == "number" && typeof t.labelY == "number" && (t.labelX *= n, t.labelY *= r), {
					...e,
					geometry: Zj(e.geometry, i),
					properties: t
				};
			})
		}
	}));
}
function DM(e, t) {
	let n = cM(e).find((e) => uM(e) === t);
	return $(n) && $(n.data) ? structuredClone(n.data) : null;
}
function OM(e) {
	if (!e) return "";
	let t = (e) => Array.isArray(e) ? typeof e[0] == "number" ? 0 : e.map(t) : 0, n = (e) => e.type === "GeometryCollection" ? e.geometries.map(n) : [e.type, t(e.coordinates)];
	return JSON.stringify(n(e));
}
function kM(e, t) {
	let n = [];
	if (Yj(e, (e) => n.push(e)), !n.some((e) => e.length > 2)) return t;
	let r = new Map(n.filter((e) => e.length > 2).map((e) => [`${e[0]},${e[1]}`, e.slice(2)])), i = OM(e) === OM(t), a = 0;
	return Zj(t, (e) => {
		let t = r.get(`${e[0]},${e[1]}`), o = i ? n[a]?.slice(2) : void 0;
		a++;
		let s = t ?? o;
		return s?.length ? [
			e[0],
			e[1],
			...s
		] : [e[0], e[1]];
	});
}
function AM(e, t) {
	if (e.space === "px") return e;
	let n = (e) => [...t(e[0], e[1]), ...e.slice(2)], r = (e) => {
		let { labelX: n, labelY: r } = e;
		if (typeof n != "number" || typeof r != "number") return e;
		let [i, a] = t(n, r);
		return {
			...e,
			labelX: i,
			labelY: a
		};
	};
	return {
		...e,
		space: "px",
		features: e.features.map((e) => ({
			...e,
			geometry: Zj(e.geometry, n),
			properties: r(e.properties)
		}))
	};
}
// src/core/map/relations.ts
var jM = {
	places: "relatedPlaces",
	links: "links",
	lib: "libRefs"
}, MM = (e) => Array.isArray(e) ? [...new Set(e.filter((e) => typeof e == "string" && !!e))] : [];
function NM(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of JSON.stringify(e ?? null).matchAll(/\{@area [^|}]*\|([^|}]+)\}/g)) t.add(n[1]);
	for (let n of fS(e)) {
		let e = iS(n.target);
		e && t.add(e);
	}
	return [...t];
}
function PM(e, t, n) {
	let r = oM(e);
	return n && r.shapes.has(n) ? wA(r, n).slice(0, -1) : TA(r, t.x, t.y);
}
// src/core/map/tree.ts
var FM = (e, t) => e.localeCompare(t, "zh-Hans-CN"), IM = (e) => (t, n) => e === "name" ? FM(t.name, n.name) : (t.sort ?? 0) - (n.sort ?? 0) || FM(t.name, n.name);
function LM(e) {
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
function RM(e, t = "name") {
	let n = LM(e), r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.id) ?? null;
		r.has(e) || r.set(e, []), r.get(e).push(t);
	}
	let i = IM(t), a = (e) => [...e].sort(i), o = (e, t) => a(r.get(e) ?? []).map((e) => ({
		item: e,
		depth: t,
		children: o(e.id, t + 1)
	}));
	return o(null, 0);
}
var zM = (e) => ({
	id: e._id,
	parent: Ix(e),
	name: e.name,
	...typeof e.sort == "number" ? { sort: e.sort } : {},
	scene: e
}), BM = (e) => LM(e.map(zM));
function VM(e, t = "name") {
	let n = (e) => ({
		scene: e.item.scene,
		depth: e.depth,
		children: e.children.map(n)
	});
	return RM(e.map(zM), t).map(n);
}
function HM(e, t) {
	let n = BM(e), r = /* @__PURE__ */ new Set(), i = !0;
	for (; i;) {
		i = !1;
		for (let [e, a] of n) a && (a === t || r.has(a)) && !r.has(e) && (r.add(e), i = !0);
	}
	return r;
}
function UM(e, t, n = "name") {
	let r = (e) => {
		for (let n of e) {
			if (n.scene._id === t) return n;
			let e = r(n.children);
			if (e) return e;
		}
		return null;
	}, i = r(VM(e, n));
	return i ? JM(i.children).map((e) => ({
		scene: e.scene,
		depth: e.depth - i.depth
	})) : [];
}
function WM(e, t, n) {
	return n === null ? !0 : n === t || !e.some((e) => e._id === n) ? !1 : !HM(e, t).has(n);
}
function GM(e, t) {
	let n = BM(e), r = new Map(e.map((e) => [e._id, e])), i = [], a = r.has(t) ? t : null;
	for (; a;) i.unshift(r.get(a)), a = n.get(a) ?? null;
	return i;
}
function KM(e, t, n) {
	let r = e.find((e) => e._id === n);
	if (!r) return null;
	let i = BM(e), a = i.get(n) ?? null;
	return {
		scene: r,
		newParent: a ? e.find((e) => e._id === a) ?? null : null,
		movedUp: e.filter((e) => i.get(e._id) === n),
		clearsPositions: t.filter((e) => e.scene === n).map((e) => e.who)
	};
}
function qM(e, t, n = "name") {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e) => {
		for (let t of e) i.push(t.scene), a(t.children);
	};
	return a(VM(e, n)), i.filter((e) => e.name.toLowerCase().includes(r));
}
function JM(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push({
			scene: r.scene,
			depth: r.depth
		}), n(r.children);
	};
	return n(e), t;
}
var YM = "放在集顶层（无上级）";
function XM(e, t, n = "name") {
	let r = e.find((e) => e._id === t), i = r ? Ix(r) : null, a = i && e.some((e) => e._id === i) ? i : null, o = HM(e, t);
	return [{
		id: null,
		name: YM,
		depth: 0,
		why: a === null ? "当前上级" : ""
	}, ...JM(VM(e, n)).map(({ scene: n, depth: r }) => ({
		id: n._id,
		name: n.name,
		depth: r,
		why: n._id === t ? "当前地图" : o.has(n._id) ? "不能挂到子地图下，会形成循环" : n._id === a ? "当前上级" : WM(e, t, n._id) ? "" : "不能选这张图"
	}))];
}
// src/core/map/scene-flag.ts
var ZM = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function QM(e, t, n) {
	let r = ZM(e.flags) ? e.flags : {}, i = { ...ZM(r["trpg-assistant"]) ? r[wx] : {} };
	return n === void 0 ? delete i[t] : i[t] = n, {
		...e,
		flags: {
			...r,
			[wx]: i
		}
	};
}
// src/core/map/ops.ts
var $M = (e) => !!e && typeof e == "object" && !Array.isArray(e), eN = (e) => $M(e) && typeof e._id == "string" ? e._id : null;
function tN(e, t) {
	return {
		...$M(e) ? e : {},
		...t
	};
}
function nN(e, t) {
	let { block: n } = Nx(e);
	if (n.scenes.some((e) => eN(e) === t._id)) throw Error(`地图编号重复：${t._id}`);
	return tN(e, { scenes: [...n.scenes, t] });
}
function rN(e, t) {
	let { block: n } = Nx(e), r = !1, i = n.scenes.map((e) => eN(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图：${t._id}`);
	return tN(e, { scenes: i });
}
function iN(e, t) {
	let { block: n } = Nx(e);
	if (!n.scenes.find((e) => eN(e) === t)) throw Error(`找不到地图：${t}`);
	let r = BM(Px(e).view.scenes), i = r.get(t) ?? null, a = [];
	return {
		map: ix(tN(e, {
			scenes: n.scenes.filter((e) => eN(e) !== t).map((e) => {
				let n = eN(e);
				return !n || r.get(n) !== t ? e : (a.push(n), QM(e, "parent", i ?? void 0));
			}),
			positions: n.positions.filter((e) => !($M(e) && e.scene === t)),
			layers: n.layers.filter((e) => !($M(e) && e.scene === t))
		}), t),
		movedUp: a
	};
}
function aN(e, t, n = {}) {
	let r = iN(e, t);
	return {
		...r,
		map: QI(e, r.map, n)
	};
}
function oN(e, t) {
	let n = BM(Px(e).view.scenes), r = [], i = (e) => {
		for (let [t, a] of n) a === e && !r.includes(t) && (r.push(t), i(t));
	};
	return i(t), r;
}
function sN(e, t, n = {}) {
	let r = [...oN(e, t).reverse(), t], i = $M(e) ? e : {};
	for (let e of r) i = iN(i, e).map;
	return {
		map: QI(e, i, n),
		removed: r
	};
}
function cN(e, t, n) {
	let { block: r } = Nx(e);
	return tN(e, { positions: [...r.positions.filter((e) => !($M(e) && e.who === t)), {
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
function lN(e, t) {
	let { block: n } = Nx(e);
	return tN(e, { positions: n.positions.filter((e) => !($M(e) && e.who === t)) });
}
function uN(e, t, n) {
	let { block: r } = Nx(e);
	return !t.length && !n.length ? tN(e, {}) : tN(e, { groups: [...r.groups.filter((e) => !($M(e) && typeof e.id == "string" && t.includes(e.id))), ...n] });
}
// src/core/map/ids.ts
var dN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function fN() {
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e);
	let t = "";
	for (let n = 0; t.length < 16; n++) n >= e.length && (crypto.getRandomValues(e), n = 0), e[n] < 248 && (t += dN[e[n] % 62]);
	return t;
}
// src/core/map/versions.ts
var pN = (e) => !!e && typeof e == "object" && !Array.isArray(e), mN = (e) => typeof e == "string" && e.length > 0;
function hN(e) {
	let t = Fx(e).versions;
	if (!Array.isArray(t) || t.length < 2) return [];
	let n = [], r = /* @__PURE__ */ new Set();
	for (let [i, a] of t.entries()) {
		if (!pN(a) || !mN(a.id) || typeof a.name != "string" || r.has(a.id)) return [];
		if (r.add(a.id), i === 0) n.push({
			id: a.id,
			name: a.name,
			src: Rx(e),
			player: zx(e),
			first: !0
		});
		else if (mN(a.src)) n.push({
			id: a.id,
			name: a.name,
			src: a.src,
			player: mN(a.playerImage) ? a.playerImage : null,
			first: !1
		});
		else return [];
	}
	return n;
}
function gN(e) {
	let t = hN(e);
	if (!t.length) return null;
	let n = Fx(e).version;
	return t.find((e) => e.id === n) ?? t[0];
}
var _N = (e) => {
	let t = gN(e);
	return t ? t.src : Rx(e);
}, vN = (e) => {
	let t = gN(e);
	return t ? t.player : zx(e);
};
function yN(e) {
	return pN(Fx(e).tiles) ? "这一层的底图是瓦片服务，不能加版本" : Rx(e) ? null : "这一层还没有底图，先放一张底图";
}
function bN(e, t) {
	let n = e.replace(/^.*[\\/]/, "").replace(/\.[A-Za-z0-9]{1,5}$/, "").split(/[\s_\-.]+/).filter(Boolean).at(-1) ?? "";
	return n && !/^\d+$/.test(n) ? n : `版本 ${t}`;
}
function xN(e, t, n) {
	let r = t.trim().toLowerCase();
	return hN(e).some((e) => e.id !== n && e.name.trim().toLowerCase() === r);
}
var SN = (e, t) => {
	let n = pN(e.flags) ? e.flags : {}, r = { ...pN(n["trpg-assistant"]) ? n[wx] : {} };
	for (let [e, n] of Object.entries(t)) n === void 0 ? delete r[e] : r[e] = n;
	return {
		...e,
		flags: {
			...n,
			[wx]: r
		}
	};
}, CN = (e) => Array.isArray(Fx(e).versions) ? Fx(e).versions.filter(pN) : [], wN = (e, t, n) => t.trim() ? xN(e, t, n) ? `${e.name} 已有版本「${t.trim()}」` : null : "名字不能为空";
function TN(e, t) {
	let n = e, r = yN(n);
	if (r) throw Error(r);
	let i = hN(n), a = t.name.trim(), o = wN(n, a) ?? (!i.length && a.toLowerCase() === (t.firstName ?? "版本 1").trim().toLowerCase() ? `${n.name} 已有版本「${a}」` : null);
	if (o) throw Error(o);
	let s = fN(), c = i.length ? CN(n) : [{
		id: fN(),
		name: (t.firstName ?? "版本 1").trim() || "版本 1"
	}], l = {
		id: s,
		name: a,
		src: t.src,
		...t.playerImage ? { playerImage: t.playerImage } : {}
	};
	return {
		level: SN(e, {
			versions: [...c, l],
			version: s
		}),
		id: s
	};
}
function EN(e, t, n) {
	let r = e;
	if (!hN(r).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	let i = wN(r, n, t);
	if (i) throw Error(i);
	return SN(e, { versions: CN(r).map((e) => e.id === t ? {
		...e,
		name: n.trim()
	} : e) });
}
function DN(e, t, n) {
	let r = e, i = hN(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	if (i.first) throw Error("第一个版本的底图请用「换底图」");
	return SN(e, { versions: CN(r).map((e) => e.id === t ? {
		...e,
		src: n
	} : e) });
}
function ON(e, t, n) {
	let r = e, i = hN(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	return i.first ? SN(e, { playerImage: n ?? void 0 }) : SN(e, { versions: CN(r).map((e) => {
		if (e.id !== t) return e;
		let { playerImage: r, ...i } = e;
		return n ? {
			...i,
			playerImage: n
		} : i;
	}) });
}
function kN(e, t) {
	if (!hN(e).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	return SN(e, { version: t });
}
function AN(e, t) {
	let n = e, r = hN(n), i = r.findIndex((e) => e.id === t);
	if (r.length < 2) throw Error("只有一个版本，不能删");
	if (i < 0) throw Error("这一层没有这个版本");
	let a = r[i], o = CN(n), s = gN(n), c = o.filter((e) => e.id !== t), l = s.id === t ? (r[i - 1] ?? r[i + 1]).id : s.id, u = e;
	if (a.first) {
		let { src: e, playerImage: t, ...n } = c[0];
		u = {
			...u,
			background: {
				...pN(u.background) ? u.background : {},
				src: e
			}
		}, u = SN(u, { playerImage: mN(t) ? t : void 0 }), c[0] = n;
	}
	return u = c.length >= 2 ? SN(u, {
		versions: c,
		version: l
	}) : SN(u, {
		versions: void 0,
		version: void 0
	}), {
		level: u,
		removed: a,
		fileRefs: [a.src, a.player].filter(mN)
	};
}
// src/core/map/feature-keys.ts
var jN = (e) => !!e && typeof e == "object" && !Array.isArray(e), MN = (e) => e.map(([e, t]) => [t, e]);
function NN(e, t, n) {
	let r = new Set(t);
	return e.map((e) => {
		let t = e;
		for (; !t || r.has(t);) t = n();
		return r.add(t), t;
	});
}
var PN = /\{@area ([^|}]*)\|([^|}]+)\}/g, FN = /^(Scene\.|\.\.\.)([^.]+)(\.Region\..+)$/, IN = /* @__PURE__ */ new Set(["coordinates", "geometry"]);
function LN(e, t, n = !1) {
	let r = new Map(t.filter(([e, t]) => e !== t));
	return r.size ? qN(e, (e) => r.get(e), n ? () => void 0 : void 0) : e;
}
var RN = (e, t) => qN(e, () => void 0, t);
function zN(e, t) {
	return t.size ? qN(e, (e) => {
		let n = e.indexOf("/"), r = n > 0 ? t.get(e.slice(0, n)) : void 0;
		return r ? `${r}${e.slice(n)}` : void 0;
	}) : e;
}
var BN = /^[A-Za-z0-9]{16}$/;
function VN(e, t) {
	let n = (e) => {
		if (typeof e == "string") return BN.test(e) ? t.get(e) ?? e : e;
		if (!e || typeof e != "object") return e;
		let r = Object.entries(e).map(([e, t]) => [
			e,
			e === "trpg-assistant" ? t : n(t),
			t
		]);
		return r.every(([, e, t]) => e === t) ? e : Array.isArray(e) ? r.map(([, e]) => e) : Object.fromEntries(r.map(([e, t]) => [e, t]));
	};
	return t.size ? n(e) : e;
}
function HN(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of [...e].sort((e, n) => Number(n.source === t) - Number(e.source === t))) n.has(r.was) || n.set(r.was, r.now);
	return new Map([...n].filter(([e, t]) => e !== t));
}
var UN = /@UUID\[(Scene|JournalEntry)\.([A-Za-z0-9]{16})(?=[.\]#])/g, WN = (e, t) => e.notes.map((e, n) => [`note:${String(e._id)}`, `note:${String(t.notes[n]?._id)}`]);
function GN(e, t) {
	let n = new Map(t.filter(([e, t]) => e !== t)), r = (e) => {
		if (typeof e == "string") return n.get(e) ?? e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (jN(e)) {
			let t = null;
			for (let [n, i] of Object.entries(e)) {
				if (IN.has(n)) continue;
				let a = r(i);
				a !== i && ((t ??= { ...e })[n] = a);
			}
			return t ?? e;
		}
		return e;
	};
	return n.size ? r(e) : e;
}
function KN(e) {
	let t = [], n = (e) => (n) => {
		t.push({
			key: n,
			where: e
		});
	};
	if (!jN(e)) return t;
	let { noteLinks: r, relLinks: i, positions: a, ...o } = e;
	return qN({ noteLinks: r }, n("note")), qN({ relLinks: i }, n("relation")), qN({ positions: a }, n("party")), qN(o, n("text")), t;
}
function qN(e, t, n) {
	let r = (e) => t(e) ?? e, i = (e) => e.includes("{@area ") ? e.replace(PN, (e, n, r) => {
		let i = t(r);
		return i === void 0 ? e : `{@area ${n}|${i}}`;
	}) : e, a = (e) => {
		let n = t(`scene:${e}`);
		return n?.startsWith("scene:") ? n.slice(6) : e;
	}, o = (e) => e.includes("@UUID[") ? i(e).replace(UN, (e, n, r) => `@UUID[${n}.${n === "Scene" ? a(r) : t(`note:${r}`)?.replace(/^note:/, "") ?? r}`) : i(e), s = n ?? ((e, t, n) => {
		let r = a(e);
		return r === e ? void 0 : {
			scene: r,
			id: n
		};
	}), c = (e) => {
		if (e.kind === "embedded") {
			let t = s(e.scene, e.field, e.id);
			return t ? {
				...e,
				...t
			} : void 0;
		}
		let n = t(iS(e) ?? "");
		return n === void 0 ? void 0 : aS(n);
	}, l = (e) => {
		if (e.includes("|trpg:")) return pS(e, c);
		let t = e.startsWith("trpg:") ? rS(e) : null, n = t ? c(t) : void 0;
		return n ? tS(n) : e;
	}, u = (e) => {
		let t = FN.exec(e);
		return t ? `${t[1]}${a(t[2])}${t[3]}` : e;
	}, d = (e, n, i) => {
		if (typeof e == "string") return n === "destination" ? u(e) : l(o(e));
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((o, s) => {
				let c = typeof o == "string" ? n === jM.places ? r(o) : n === "to" && i === "properties" ? a(o) : n === "destinations" ? u(o) : d(o) : d(o);
				c !== o && (t ??= e.slice(), t[s] = c);
			}), t ?? e;
		}
		if (jN(e) && e.kind === "feature" && typeof e.layer == "string" && typeof e.feature == "string") {
			let n = t(`${e.layer}/${e.feature}`), r = n?.indexOf("/") ?? -1;
			return n && r > 0 ? {
				...e,
				layer: n.slice(0, r),
				feature: n.slice(r + 1)
			} : e;
		}
		if (jN(e) && e.kind === "embedded" && typeof e.scene == "string" && typeof e.field == "string" && typeof e.id == "string") {
			let t = s(e.scene, e.field, e.id);
			return t ? {
				...e,
				...t
			} : e;
		}
		if (jN(e) && e.kind === "scene" && typeof e.scene == "string") {
			if (typeof e.level == "string") {
				let t = s(e.scene, "levels", e.level);
				return t ? {
					...e,
					scene: t.scene,
					level: t.id
				} : e;
			}
			let t = a(e.scene);
			return t === e.scene ? e : {
				...e,
				scene: t
			};
		}
		if (jN(e)) {
			let t = null;
			for (let [r, i] of Object.entries(e)) {
				if (IN.has(r)) continue;
				let a = d(i, r, n);
				a !== i && (t ??= { ...e }, t[r] = a);
			}
			return t ?? e;
		}
		return e;
	};
	if (!jN(e)) return e;
	let f = d(e), p = Array.isArray(f.positions) ? f.positions : null;
	return p && p.some((e) => jN(e) && typeof e.at == "string" && t(e.at) !== void 0) ? {
		...f,
		positions: p.map((e) => jN(e) && typeof e.at == "string" && t(e.at) !== void 0 ? {
			...e,
			at: t(e.at)
		} : e)
	} : f;
}
// src/core/map/level-move.ts
var JN = (e) => !!e && typeof e == "object" && !Array.isArray(e), YN = (e) => JN(e) && typeof e._id == "string" ? e._id : null, XN = (e) => Object.keys(e).filter((t) => t !== "levels" && Array.isArray(e[t]) && e[t].length > 0 && e[t].every((e) => JN(e) && typeof e._id == "string"));
function ZN(e, t) {
	if (!t.length) return e;
	if (typeof e == "string") {
		let n = e;
		for (let [e, r] of t) n.includes(e) && (n = n.split(e).join(r));
		return n;
	}
	return Array.isArray(e) ? e.map((e) => ZN(e, t)) : JN(e) ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, ZN(n, t)])) : e;
}
var QN = {
	walls: "墙",
	lights: "灯",
	sounds: "声音",
	tiles: "瓦片",
	notes: "笔记标记",
	regions: "区域",
	tokens: "棋子",
	drawings: "手画",
	templates: "模板",
	doors: "门",
	weather: "天气"
}, $N = (e) => QN[e] ?? e;
function eP(e, t, n, r, i = !1, a) {
	if (t === r) throw Error("搬到的图就是它自己");
	let { block: o } = Nx(e), s = o.scenes.find((e) => YN(e) === t), c = o.scenes.find((e) => YN(e) === r);
	if (!s || !c) throw Error("要搬的图或目标图不存在");
	let l = Array.isArray(s.levels) ? s.levels : [], u = l.find((e) => YN(e) === n);
	if (!u) throw Error("这张图上没有这一层");
	if (l.length <= 1 && !i) throw Error("这张图只有这一层：整张并进别的图用「并入…」，挪位置用改上级或移至其他集");
	let d = Array.isArray(c.levels) ? c.levels : [], f = d.some((e) => YN(e) === n) ? fN() : n, p = [];
	(s.width !== c.width || s.height !== c.height) && s.width && c.width && p.push(`两张图尺寸不同（${String(s.width)}×${String(s.height)} → ${String(c.width)}×${String(c.height)}）：这一层的墙、灯等坐标原样保留，可能对不齐`);
	let m = new Set(d.map((e) => String(e.name ?? ""))), h = (a ?? String(u.name ?? "")).trim() || String(u.name ?? ""), g = h;
	for (let e = 2; m.has(g); e++) g = `${h}（${e}）`;
	let _ = g !== String(u.name ?? "") && m.has(h) ? {
		from: h,
		to: g
	} : null, v = {
		...s,
		levels: l.filter((e) => YN(e) !== n),
		...s.initialLevel === n ? { initialLevel: null } : {}
	}, y = Math.max(0, ...d.map((e) => typeof e.sort == "number" ? e.sort : 0)), b = {
		...c,
		levels: [...d, {
			...u,
			_id: f,
			name: g,
			sort: y + 1
		}]
	}, x = [], S = /* @__PURE__ */ new Set(), C = 0, w = 0;
	for (let e of XN(s)) {
		let t = [], r = [];
		for (let i of s[e]) {
			let e = Array.isArray(i.levels) ? i.levels : [];
			i.level === n ? r.push({
				...i,
				level: f
			}) : e.includes(n) ? e.length === 1 ? r.push({
				...i,
				levels: [f]
			}) : (t.push({
				...i,
				levels: e.filter((e) => e !== n)
			}), r.push({
				...i,
				levels: [f]
			}), w++) : (t.push(i), i.level === void 0 && !e.length && C++);
		}
		if (!r.length) continue;
		let i = new Set((c[e] ?? []).map(YN));
		if (r.some((e) => i.has(YN(e)))) throw Error(`目标图里已经有同编号的${$N(e)}，无法搬过去`);
		for (let n of r) t.some((e) => YN(e) === YN(n)) || S.add(JSON.stringify([e, YN(n)]));
		v[e] = t, b[e] = [...c[e] ?? [], ...r], x.push({
			kind: e,
			label: $N(e),
			n: r.length
		});
	}
	let T = o.scenes.map((e) => YN(e) === t ? v : YN(e) === r ? b : e), E = (e) => JN(e) && e.scene === t && e.level === n, D = o.layers.filter(E), O = D.reduce((e, t) => e + (JN(t.data) && Array.isArray(t.data.features) ? t.data.features.length : 0), 0);
	C += o.layers.filter((e) => JN(e) && e.scene === t && !e.level).length;
	let k = o.layers.map((e) => E(e) ? {
		...e,
		scene: r,
		level: f
	} : e), A = o.positions.map((e) => E(e) ? {
		...e,
		scene: r,
		level: f
	} : e), ee = [], te = Array.isArray(e?.sources) ? e.sources : [], ne = 0, j = te.map((e) => {
		if (!JN(e) || !Array.isArray(e.uses)) return e;
		let i = e, a = !1, o = i.uses.map((e) => {
			if (e.as === "notes") return e;
			if (e.scene === t && !e.level) return C++, e;
			if (e.scene !== t || e.level !== n) return e;
			a = !0, ne++;
			let o = {
				...e,
				scene: r,
				level: f
			};
			return ee.push([pE(i.id, e), pE(i.id, o)]), o;
		});
		return a ? {
			...i,
			uses: o
		} : e;
	}), M = {
		...e,
		scenes: T,
		layers: k,
		positions: A,
		sources: j
	}, re = hN(u), N = {
		versions: Math.max(1, re.length),
		player: re.length ? re.some((e) => !!e.player) : !!zx(u),
		georef: Fx(u).georef != null,
		objects: x,
		layers: D.length,
		features: O,
		positions: o.positions.filter(E).length,
		sources: ne,
		keptShared: C,
		keptSplit: w
	};
	return {
		map: RN(ZN(M, ee), (e, i, a) => e === t ? i === "levels" ? a === n ? {
			scene: r,
			id: f
		} : void 0 : S.has(JSON.stringify([i, a])) ? {
			scene: r,
			id: a
		} : void 0 : void 0),
		touched: [t, r],
		warnings: p,
		level: f,
		renamed: _,
		facts: N
	};
}
function tP(e, t, n, r, i = !1, a) {
	try {
		return {
			ok: !0,
			move: eP(e, t, n, r, i, a)
		};
	} catch (e) {
		return {
			ok: !1,
			why: e instanceof Error ? e.message : String(e)
		};
	}
}
var nP = "__split_preview__";
function rP(e, t, n) {
	let { block: r } = Nx(e), i = r.scenes.find((e) => YN(e) === t);
	if (!i) return {
		ok: !1,
		why: "要拆的图不存在"
	};
	let a = {
		_id: nP,
		name: "",
		levels: [],
		flags: {},
		...i.width ? {
			width: i.width,
			height: i.height
		} : {}
	};
	return tP({
		...e,
		scenes: [...r.scenes, a]
	}, t, n, nP);
}
function iP(e, t, n) {
	let { block: r } = Nx(e), i = r.scenes.find((e) => YN(e) === t);
	if (!i) throw Error("要并入的图不存在");
	let a = Array.isArray(i.levels) ? i.levels : [];
	if (a.length !== 1) throw Error("只有一层的图才能整张并成另一张图的一层");
	let o = YN(a[0]), s = { ...i };
	for (let e of XN(i)) s[e] = i[e].map((e) => e.level === void 0 && !(Array.isArray(e.levels) && e.levels.length) ? {
		...e,
		levels: [o]
	} : e);
	let c = r.scenes.map((e) => YN(e) === t ? s : e), l = (e) => JN(e) && e.scene === t && !e.level, u = r.layers.map((e) => l(e) ? {
		...e,
		level: o
	} : e), d = r.positions.map((e) => l(e) ? {
		...e,
		level: o
	} : e), f = [[`scene:${t}`, `scene:${n}`]], p = (Array.isArray(e?.sources) ? e.sources : []).map((e) => {
		if (!JN(e) || !Array.isArray(e.uses)) return e;
		let r = e, i = !1, a = r.uses.map((e) => {
			if (e.as === "table" && e.scene === t) return i = !0, {
				...e,
				scene: n
			};
			if (e.as === "notes" || e.scene !== t || e.level) return e;
			i = !0;
			let a = {
				...e,
				level: o
			};
			return f.push([pE(r.id, e), pE(r.id, a)]), a;
		});
		return i ? {
			...r,
			uses: a
		} : e;
	});
	return ZN({
		...e,
		scenes: c,
		layers: u,
		positions: d,
		sources: p
	}, f);
}
function aP(e, t, n) {
	let { block: r } = Nx(e), i = r.scenes.find((e) => YN(e) === t);
	if (!i) return "要并入的图不存在";
	if (t === n) return "不能并进自己";
	if (!r.scenes.some((e) => YN(e) === n)) return "目标图不存在";
	if ((Array.isArray(i.levels) ? i.levels.length : 0) !== 1) return "只有一层的图才能并成别的图的一层，可以先把其他层拆出去";
	let a = Px(e).view;
	return HM(a.scenes, t).has(n) ? "不能并进自己的子地图" : null;
}
function oP(e, t, n) {
	let r = aP(e, t, n);
	if (r) throw Error(r);
	let i = Px(e).view, a = i.scenes.find((e) => e._id === t), o = BM(i.scenes).get(t) ?? null, s = o ? i.scenes.find((e) => e._id === o) ?? null : null, { block: c } = Nx(e), l = c.scenes.find((e) => YN(e) === t), u = YN(l.levels[0]), d = iP(e, t, n), f = Object.fromEntries([
		"relLinks",
		"noteLinks",
		"journal"
	].filter((e) => e in d).map((e) => [e, d[e]])), p = eP({
		...d,
		...LN(f, [[`scene:${t}`, `scene:${n}`]], !0)
	}, t, u, n, !0, a.name), m = (e) => {
		let t = JN(e.flags) ? e.flags : {};
		return JN(t["trpg-assistant"]) ? t[wx] : {};
	}, h = m(l), g = m(c.scenes.find((e) => YN(e) === n)), _ = p.map.scenes.map((e) => {
		if (e._id !== n) return e;
		let t = e;
		for (let e of [
			jM.places,
			jM.links,
			jM.lib,
			"images"
		]) {
			let r = Array.isArray(h[e]) ? h[e] : [];
			if (!r.length) continue;
			let i = Array.isArray(g[e]) ? g[e] : [], a = new Set(i.map((e) => JSON.stringify(e)));
			t = QM(t, e, [...i, ...r.filter((e) => !a.has(JSON.stringify(e)) && e !== `scene:${n}`)]);
		}
		let r = l.journal;
		return r && !t.journal ? {
			...t,
			journal: r
		} : t;
	}).map((e) => e._id === t ? QM(e, jM.places, void 0) : e), v = (e) => {
		let t = tE(e);
		return t?.type === "entity" && H(t.holder) === H(WT(t.to));
	}, y = Array.isArray(p.map.relLinks) ? { relLinks: p.map.relLinks.filter((e) => !v(e)) } : {}, b = aN({
		...p.map,
		scenes: _,
		...y
	}, t);
	return {
		map: b.map,
		movedUp: b.movedUp,
		newParent: s ? {
			id: s._id,
			name: s.name
		} : null,
		level: p.level,
		warnings: p.warnings,
		renamed: p.renamed,
		facts: p.facts
	};
}
// src/core/map/content/source-split.ts
var sP = (e) => !!e && typeof e == "object" && !Array.isArray(e), cP = (e) => structuredClone(e);
function lP(e, t) {
	return !e.part || !(typeof t.parent == "string" && t.parent !== e.part || t.parent === void 0 && t.kind === "Scene");
}
var uP = (e) => sP(e) && Array.isArray(e.sources) ? e.sources.filter(sP) : [], dP = (e) => uP(e), fP = (e, t) => ({
	...sP(e) ? e : {},
	sources: t
});
function pP(e, t, n) {
	let r = uP(e).find((e) => e.id === t.source);
	return r ? (r.uses ?? []).filter((e) => e.as === "data" && Yb(e) !== t.use && lP(e, n)) : [];
}
function mP(e, t, n) {
	let r = uP(e), i = r.find((e) => e.id === t.source);
	if (!i) return null;
	let a = [i, ...r.filter((e) => e.parent === i.id)].filter((e) => (e.uses ?? []).some((e) => Yb(e) === t.use));
	if (!a.length || !(i.uses ?? []).some((e) => Yb(e) !== t.use)) return null;
	let o = new Map(a.map((e) => [e.id, n()])), s = [], c = [], l = {}, u = {};
	for (let e of a) {
		let n = e.uses.find((e) => Yb(e) === t.use), r = o.get(e.id);
		s.push([pE(e.id, n), pE(r, n)]), c.push({
			...cP(e),
			id: r,
			uses: [Zb(cP(n), (e) => o.get(e))],
			...typeof e.parent == "string" && o.has(e.parent) ? { parent: o.get(e.parent) } : {}
		}), l[e.id] = cP(e.uses), u[e.id] = e.uses.filter((e) => Yb(e) !== t.use);
	}
	let d = new Set(a.map((e) => e.id)), f = r.flatMap((e) => {
		let t = typeof e.id == "string" ? e.id : "";
		if (!d.has(t)) return [e];
		let n = u[t];
		return n.length ? [{
			...e,
			uses: n
		}] : [];
	}), p = a.filter((e) => !u[e.id].length).map((e) => cP(e)), m = ZN(fP(e, [...f, ...c]), s), h = {
		target: {
			type: "split",
			pairs: s
		},
		before: {
			uses: l,
			dropped: p
		},
		after: {
			uses: u,
			clones: c
		}
	};
	return {
		map: m,
		pairs: s,
		source: o.get(i.id),
		step: h
	};
}
function hP(e, t, n) {
	if (t.target.type !== "split") throw Error("不是分离这一步");
	let r = t.before, i = t.after, a = t.target.pairs, o = new Set(i.clones.map((e) => e.id));
	if (n === "before") {
		let t = ZN(e, a.map(([e, t]) => [t, e])), n = uP(t).filter((e) => !o.has(String(e.id))), i = new Set(n.map((e) => String(e.id)));
		return fP(t, [...n.map((e) => r.uses[String(e.id)] ? {
			...e,
			uses: cP(r.uses[String(e.id)])
		} : e), ...r.dropped.filter((e) => !i.has(e.id)).map((e) => cP(e))]);
	}
	let s = uP(e), c = new Set(s.map((e) => String(e.id)));
	return ZN(fP(e, [...s.flatMap((e) => {
		let t = i.uses[String(e.id)];
		return t ? t.length ? [{
			...e,
			uses: cP(t)
		}] : [] : [e];
	}), ...i.clones.filter((e) => !c.has(e.id)).map((e) => cP(e))]), a);
}
function gP(e, t, n, r, i) {
	if (!pP(e, n, r).length) return {
		map: e,
		layerId: t,
		split: null
	};
	let a = mP(e, n, i);
	if (!a) return {
		map: e,
		layerId: t,
		split: null
	};
	let o = _P(e, n.source)?.uses.find((e) => Yb(e) === n.use), s = o ? t.split(pE(n.source, o)).join(pE(a.source, o)) : t;
	return {
		map: a.map,
		layerId: s,
		split: a
	};
}
var _P = (e, t) => uP(e).find((e) => e.id === t);
function vP(e, t, n, r, i, a) {
	let o = [];
	if (!Number.isFinite(n) || !Number.isFinite(r) || n === 1 && r === 1) return {
		map: e,
		pairs: o
	};
	let s = e, c = (e, t) => `${e}\u0000${t}`, l = (e) => [
		e[0] * n,
		e[1] * r,
		...e.slice(2)
	];
	for (let n of dP(e)) if (!n.parent) for (let e of n.uses.filter((e) => e.as === "data" && e.scene === t)) {
		let t = Object.keys(n.edits ?? {}).map(zb).filter((e) => !!e && i.has(c(n.id, e.item)));
		if (!t.some((e) => {
			let t = dP(s).find((e) => e.id === n.id)?.edits?.[JSON.stringify([e.item, e.id])];
			return !!t && !t.$deleted && "geometry" in t;
		})) continue;
		let r = n.id;
		if ([...new Set(t.map((e) => e.item))].some((t) => pP(s, {
			source: n.id,
			use: Yb(e)
		}, i.get(c(n.id, t))).length > 0)) {
			let t = mP(s, {
				source: n.id,
				use: Yb(e)
			}, a);
			t && (s = t.map, o.push(...t.pairs), r = t.source);
		}
		let u = { ...dP(s).find((e) => e.id === r).edits ?? {} };
		for (let e of t) {
			let t = JSON.stringify([e.item, e.id]), n = u[t];
			n && !n.$deleted && sP(n.geometry) && (u[t] = {
				...n,
				geometry: Zj(n.geometry, l)
			});
		}
		s = fP(s, uP(s).map((e) => e.id === r ? {
			...e,
			edits: u
		} : e));
	}
	return {
		map: s,
		pairs: o
	};
}
// src/core/map/sources/readers/fandom.ts
var yP = (e, t) => {
	let n = (e) => e.replace(/[\s_]+/g, " ").trim().toLowerCase();
	return !!n(e) && n(e) === n(t);
}, bP = (e, t) => yP(e, t) || yP(e.replace(/\.[^.]+$/, ""), t), xP = (e) => !!e && typeof e == "object" && !Array.isArray(e), SP = (e, t = 0) => typeof e == "number" && Number.isFinite(e) ? e : t, CP = 64;
function wP(e, t, n, r) {
	if (!t) return e;
	let i = t * Math.PI / 180, a = Math.cos(i), o = Math.sin(i);
	return e.map(([e, t]) => [n + (e - n) * a - (t - r) * o, r + (e - n) * o + (t - r) * a]);
}
function TP(e) {
	if (!xP(e) || !xP(e.shape)) return null;
	let t = e.shape, n = SP(e.x), r = SP(e.y), i = SP(e.rotation), a = SP(e.fillType) !== 0, o = String(t.type), s = SP(t.width), c = SP(t.height);
	if (o === "r" || o === "e" || o === "c") {
		if (o === "c" && (s = c = SP(t.radius) * 2), !(s > 0) || !(c > 0)) return null;
		let e = n + s / 2, a = r + c / 2;
		return {
			type: "Polygon",
			coordinates: [wP(o === "r" ? [
				[n, r],
				[n + s, r],
				[n + s, r + c],
				[n, r + c],
				[n, r]
			] : Array.from({ length: 65 }, (t, n) => {
				let r = n % CP / CP * Math.PI * 2;
				return [e + s / 2 * Math.cos(r), a + c / 2 * Math.sin(r)];
			}), i, e, a)]
		};
	}
	if (o === "p" || o === "f") {
		let e = Array.isArray(t.points) ? t.points.filter((e) => typeof e == "number" && Number.isFinite(e)) : [];
		if (e.length < 4) return null;
		let o = [];
		for (let t = 0; t + 1 < e.length; t += 2) o.push([e[t], e[t + 1]]);
		let l = o.map((e) => e[0]), u = o.map((e) => e[1]), d = s > 0 ? s : Math.max(...l) - Math.min(...l), f = c > 0 ? c : Math.max(...u) - Math.min(...u), p = wP(o.map(([e, t]) => [n + e, r + t]), i, n + d / 2, r + f / 2);
		if (a && p.length >= 3) {
			let e = p[0], t = p[p.length - 1];
			return {
				type: "Polygon",
				coordinates: [e[0] === t[0] && e[1] === t[1] ? p : [...p, e]]
			};
		}
		return {
			type: "LineString",
			coordinates: p
		};
	}
	return null;
}
var EP = (e, t) => e.reduce((e, n) => Math.abs(n - t) < Math.abs(e - t) ? n : e, e[0]);
function DP(e) {
	if (!xP(e)) return;
	let t = {}, n = SP(e.fillType) !== 0, r = SP(e.strokeAlpha, 1), i = SP(e.strokeWidth, 8), a = typeof e.fillColor == "string" ? e.fillColor : null, o = typeof e.strokeColor == "string" ? e.strokeColor : null, s = n && a ? a : o ?? a;
	return s && /^#[0-9a-f]{6}$/i.test(s) && (t.color = s), t.fillOpacity = n ? EP(gj, SP(e.fillAlpha, .5)) : 0, t.strokeWidth = i <= 3 ? mj[0] : i <= 8 ? mj[1] : mj[2], (i <= 0 || r <= 0) && (t.borderStyle = "none"), t;
}
function OP(e) {
	return !xP(e) || typeof e.text != "string" || !e.text.trim() ? null : {
		text: e.text,
		size: SP(e.fontSize, 48),
		color: typeof e.textColor == "string" ? e.textColor : null
	};
}
var kP = { "fvtt-drawing": {
	geometry: TP,
	style: DP,
	text: OP
} }, AP = "秘密，限知下看不到", jP = {
	r: "矩形",
	e: "椭圆",
	c: "圆",
	p: "多边形",
	f: "手绘线"
}, MP = {
	0: "无填充",
	1: "纯色填充",
	2: "图案填充"
}, NP = (e) => `${Math.round(e * 100)}%`;
function PP(e) {
	if (!xP(e) || !xP(e.shape) || typeof e.shape.type != "string") return null;
	let t = [], n = OP(e);
	t.push({
		key: "shape",
		label: "形状",
		text: n ? `文字框（${jP[e.shape.type] ?? e.shape.type}）` : jP[e.shape.type] ?? `未知（${e.shape.type}）`
	}), n && (t.push({
		key: "text",
		label: "文字",
		text: n.text
	}), t.push({
		key: "font",
		label: "字号",
		text: `${n.size} 像素`
	}), n.color && t.push({
		key: "color",
		label: "颜色",
		text: n.color
	}));
	let r = SP(e.strokeWidth, 8), i = typeof e.strokeColor == "string" ? e.strokeColor : null;
	t.push({
		key: "stroke",
		label: "线",
		text: r <= 0 ? "无线" : `${i ?? "默认色"} · ${r} 像素 · 不透明度 ${NP(SP(e.strokeAlpha, 1))}`
	});
	let a = SP(e.fillType);
	return t.push({
		key: "fill",
		label: "填充",
		text: a === 0 ? MP[0] : `${MP[a] ?? `类型 ${a}`} · ${typeof e.fillColor == "string" ? e.fillColor : "默认色"} · 不透明度 ${NP(SP(e.fillAlpha, .5))}`
	}), typeof e.sort == "number" && t.push({
		key: "sort",
		label: "叠放",
		text: `层序值 ${e.sort}（越大越靠上）`
	}), e.hidden === !0 && t.push({
		key: "hidden",
		label: "状态",
		text: AP
	}), t;
}
// src/core/map/sources/readers/category-column.ts
var FP = [
	"category",
	"kategorie",
	"class",
	"klasse",
	"type",
	"typ",
	"kind",
	"cat",
	"group"
], IP = 2, LP = 40, RP = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u);
function zP(e, t) {
	if (e.length < 4) return null;
	let n = (n) => {
		if (n === t || n.startsWith("_")) return !1;
		let r = /* @__PURE__ */ new Set();
		for (let t of e) {
			let e = t[n];
			if (typeof e != "string" || !e.trim() || /^(https?:)?\/\//i.test(e) || (r.add(e), r.size > LP)) return !1;
		}
		return r.size >= 2 && e.length / r.size >= IP;
	}, r = Object.keys(e[0]);
	for (let e of FP) {
		let t = r.find((t) => t.toLowerCase() === e && n(t));
		if (t) return t;
	}
	for (let e of FP) {
		let t = r.find((t) => RP(t).includes(e) && n(t));
		if (t) return t;
	}
	return null;
}
// src/core/map/content/folder-source.ts
var BP = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function VP(e) {
	let t = e.groups || e.table ? null : zP(e.own, e.name), n = e.groups ? "作者设定：作者自己的分组" : e.table ? "作者设定：作者写的分类" : t ? `自动选的：${t}` : void 0, r = n ? { auto: n } : {};
	if (e.groups && (e.chosen === void 0 || e.chosen === e.table)) {
		let t = kE(e.groups), n = e.groups[0].slice(0, t), i = [...new Set(e.groups.flatMap((e) => e.length > t ? [e[t]] : []))];
		return {
			...r,
			...e.table ? { column: e.table } : {},
			plan: { skip: t },
			kinds: i.map((e) => ({
				id: [...n, e].join(" / "),
				name: e
			}))
		};
	}
	let i = e.chosen ?? e.table ?? t ?? void 0;
	if (!i || i === e.table) return {
		...r,
		...i ? { column: i } : {},
		plan: null,
		kinds: []
	};
	let a = /* @__PURE__ */ new Map();
	for (let t of e.own) {
		let e = BP(t[i]);
		if (e === null) continue;
		let n = a.get(e);
		n ? n.push(t) : a.set(e, [t]);
	}
	let o = {};
	for (let [t, n] of a) {
		let r = zP(n, e.name);
		r && r !== i && (o[t] = r);
	}
	return {
		...r,
		column: i,
		plan: Object.keys(o).length ? { under: o } : null,
		kinds: [...a.keys()].map((e) => ({
			id: e,
			name: e
		}))
	};
}
// src/core/map/content/author-groups.ts
var HP = (e) => !!e && typeof e == "object" && !Array.isArray(e), UP = (e) => HP(e) && HP(e.properties) ? e.properties : {};
function WP(e) {
	return e.map((e) => {
		let t = UP(e.value);
		return Array.isArray(t._path) ? t._path.map(String) : typeof t.group == "string" && t.group ? t.group.split(" / ") : [];
	});
}
function GP(e, t) {
	let n = HP(e) ? e.folders : null;
	if (!HP(n) || !Array.isArray(n.children)) return null;
	let r = [
		[],
		[],
		[]
	], i = (e, t) => {
		for (let n of e) if (HP(n)) {
			if (n.type === "folder") i(Array.isArray(n.children) ? n.children : [], [...t, String((HP(n.meta) ? n.meta.name : "") || "没名字的文件夹")]);
			else {
				let e = UP(n)["@geometry-type"];
				r[e === "groundoverlay" ? 1 : e === "networklink" ? 2 : 0].push({
					v: n,
					path: t
				});
			}
		}
	};
	i(n.children, []);
	let a = r.flat();
	return a.length !== t.length || a.some((e, n) => (e.v.id ?? null) !== (t[n].value?.id ?? null) || UP(e.v).name !== UP(t[n].value).name) ? null : a.map((e) => e.path);
}
function KP(e, t, n) {
	let r = e.detail.paintedByBase === !0 ? WP(n) : GP(t, n);
	return r && new Set(r.map((e) => e.join("\0"))).size > 1 ? r : null;
}
// src/core/map/content/own-content.ts
var qP = (e) => !!e && typeof e == "object" && !Array.isArray(e), JP = (e) => typeof e == "string" ? !!e.trim() : qP(e) ? Object.keys(e).length > 0 : !1, YP = [
	"description",
	"desc",
	"summary",
	"notes",
	"text"
], XP = [
	"_style",
	"_iconUrl",
	"color",
	"stroke",
	"fill",
	"marker-color",
	"style",
	"styleUrl"
];
function ZP(e) {
	let t = e.properties;
	return e.name !== null && e.name !== e.layer || e.extra?.length || JP(e.note) || qP(t.libRef) ? !0 : YP.some((e) => JP(t[e])) || XP.some((e) => JP(t[e]));
}
// src/core/map/content/table-coords.ts
var QP = [
	{
		value: "pixel",
		label: "地图像素"
	},
	{
		value: "lnglat",
		label: "经纬度（先经度后纬度）"
	},
	{
		value: "latlng",
		label: "经纬度（先纬度后经度）"
	}
];
function $P(e) {
	let t = e.coordType === "pixel" || e.coordType === "lnglat" || e.coordType === "latlng" ? e.coordType : null;
	return typeof e.xCol == "string" && e.xCol && typeof e.yCol == "string" && e.yCol && t ? {
		x: e.xCol,
		y: e.yCol,
		type: t
	} : null;
}
function eF(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e != "string") return null;
	let t = e.trim();
	if (!t || !/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
	let n = Number(t);
	return Number.isFinite(n) ? n : null;
}
function tF(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e, r = eF(n[t.x]), i = eF(n[t.y]);
	if (r === null || i === null) return null;
	if (t.type === "pixel") return {
		type: "Point",
		coordinates: [r, i]
	};
	let a = t.type === "lnglat" ? r : i, o = t.type === "lnglat" ? i : r;
	return Math.abs(a) > 180 || Math.abs(o) > 90 ? null : {
		type: "Point",
		coordinates: [a, o]
	};
}
// src/core/files/assets.ts
function nF(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "string") {
		let n = kb(e);
		if (n) t.add(n);
		else for (let n of Ob(e)) t.add(n);
	} else if (Array.isArray(e)) for (let n of e) nF(n, t);
	else if (e && typeof e == "object") {
		let n = e;
		typeof n.$asset == "string" && t.add(n.$asset);
		for (let e of Object.values(n)) nF(e, t);
	}
	return t;
}
function rF(e, t = /* @__PURE__ */ new Set()) {
	if (Array.isArray(e)) {
		for (let n of e) rF(n, t);
		return t;
	}
	if (!e || typeof e != "object") return t;
	let n = e;
	typeof n.hash == "string" && typeof n.path == "string" && kb(n.asset) === n.hash && t.add(n.hash);
	for (let n of Object.values(e)) n && typeof n == "object" && rF(n, t);
	return t;
}
// src/core/map/content/views.ts
var iF = "src.", aF = (e, t, n) => `${iF}${e}.${encodeURIComponent(t)}.${encodeURIComponent(n)}`;
function oF(e) {
	if (!e.startsWith(iF)) return null;
	let t = e.slice(4), n = t.indexOf("."), r = n > 0 ? t.indexOf(".", n + 1) : -1;
	if (r <= n + 1) return null;
	try {
		return {
			source: t.slice(0, n),
			use: decodeURIComponent(t.slice(n + 1, r)),
			item: decodeURIComponent(t.slice(r + 1))
		};
	} catch {
		return null;
	}
}
var sF = "drawn";
function cF(e) {
	let { layers: t, problems: n } = Mj(e), r = f(e) && Array.isArray(e.layers) ? e.layers : [], i = new Map(r.filter(f).map((e) => [String(e.id), e])), a = new Map((f(e) && Array.isArray(e.scenes) ? e.scenes : []).filter(f).map((e) => [String(e._id), e])), o = [], s = [];
	for (let e of t) {
		let t = i.get(e.id) ?? {}, n = f(t.spatial) ? t.spatial : {}, r = {
			...typeof n.nearby == "boolean" ? { nearby: n.nearby } : {},
			...typeof n.chain == "boolean" ? { chain: n.chain } : {}
		}, c = {
			nearby: r.nearby ?? !0,
			chain: r.chain ?? e.kind === "region",
			...Object.keys(r).length ? { set: r } : {}
		}, l = e.source?.kind === sF ? { type: "drawn" } : {
			type: "legacy",
			original: lF(e, a.get(e.scene))
		}, u = {
			...e,
			origin: l,
			spatial: c,
			count: e.features.length,
			loaded: "all",
			caps: {
				coords: !1,
				geojson: !0,
				original: l.type === "legacy" ? l.original : "none"
			},
			...typeof t.visible == "boolean" ? { visible: t.visible } : {}
		};
		t.removed === !0 ? s.push(u) : o.push(u);
	}
	return {
		problems: n,
		layers: o,
		removed: s
	};
}
function lF(e, t) {
	let n = t && f(t.flags) && f(t.flags["trpg-assistant"]) ? t.flags["trpg-assistant"] : {};
	return nF([e.source, e.source?.kind === "qgis" ? n.source : void 0]).size ? "has" : e.source ? "none" : "unknown";
}
function uF(e, t, n) {
	let r = Qb(e, t.key, n).name;
	if (r !== void 0) return r || void 0;
	let i = f(t.detail.naming) ? t.detail.naming : null;
	return i && typeof i.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(i.by)) ? i.field : void 0;
}
var dF = (e) => typeof e.detail.visible != "boolean" || e.detail.visible, fF = (e, t, n) => Qb(e, t.key, n).visible ?? dF(t);
function pF(e) {
	if (typeof e.detail.crs == "string") return e.detail.crs;
	let t = Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields[0] : void 0, n = f(t) && f(t.coordinateSystem) ? t.coordinateSystem : null;
	return n && typeof n.wkt == "string" ? n.wkt : void 0;
}
function mF(e, t, n) {
	let r = t.detail, i = f(r.iconStyles) ? r.iconStyles : void 0, a = f(r.iconInline) ? r.iconInline : void 0, o = Array.isArray(r.iconPath) ? r.iconPath.filter((e) => typeof e == "string") : void 0, s = f(n) && Array.isArray(n.pack) ? n.pack : null, c = s ? s.map((e) => f(e) && typeof e.name == "string" ? e.name : "").filter((e) => vF.test(e)) : void 0, l = /\.kmz$/i.test(e.entry) ? e.files.find((t) => t.path === e.entry)?.asset : void 0;
	return {
		dir: e.entry.split("/").slice(0, -1).join("/"),
		files: e.files.map((e) => ({
			path: e.path,
			asset: e.asset
		})),
		...l ? {
			pack: l,
			...typeof r.iconPackDir == "string" ? { packDir: r.iconPackDir } : {},
			...c ? { packNames: c } : {}
		} : {},
		...i ? { styles: i } : {},
		...a ? { inline: a } : {},
		...o?.length ? { path: o } : {},
		...r.iconPlate === !0 ? { plate: !0 } : {}
	};
}
var hF = [
	"#5B4B3E",
	"#8A3529",
	"#3E6B48",
	"#3A5A78",
	"#A6752B",
	"#6B4C7A"
];
function gF(e, t) {
	let n = t.detail.category;
	if (!f(n) || typeof n.field != "string" || !Array.isArray(n.list)) return null;
	let r = n.list.filter(f), i = {};
	for (let t of r) if (typeof t.icon == "string" && t.icon) {
		let n = e.files.find((e) => bP(e.name, t.icon));
		n && (i[String(t.id)] = {
			src: n.asset,
			name: String(t.name ?? "")
		});
	}
	return {
		field: n.field,
		icons: i,
		list: r.map((e, t) => ({
			id: String(e.id),
			name: String(e.name ?? e.id),
			color: typeof e.color == "string" && e.color ? e.color : n.spread === !0 ? hF[t % hF.length] : "",
			order: typeof e.order == "number" ? e.order : t,
			...typeof e.symbol == "string" && e.symbol ? {
				symbol: e.symbol,
				...typeof e.symbolColor == "string" ? { symbolColor: e.symbolColor } : {}
			} : {}
		}))
	};
}
function _F(e, t) {
	let n = f(e.detail.naming) ? e.detail.naming : null, r = n && typeof n.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(n.by)) ? n.field : void 0, i = f(e.detail.iconStyles) || f(e.detail.iconInline) ? "kml" : Array.isArray(e.detail.iconPath) ? "path" : void 0;
	return r || i || t ? {
		...r ? { name: r } : {},
		...i ? { icon: i } : {},
		...t ? { category: t } : {}
	} : null;
}
var vF = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i, yF = /* @__PURE__ */ new Set([
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon",
	"GeometryCollection"
]);
function bF(e, t) {
	if (!f(e) || !Array.isArray(t) || t.length !== 2) return null;
	let n = e[String(t[0])], r = e[String(t[1])];
	return typeof n == "number" && typeof r == "number" ? {
		type: "Point",
		coordinates: [n, r]
	} : null;
}
function xF(e, t, n = !1) {
	if (!t) return { problem: "找不到这张图的场景尺寸，没法把作者原图像素换算到场景上，区块没画（原件还在）" };
	let r = t.picture ?? {
		x: 0,
		y: 0,
		width: t.width,
		height: t.height,
		rotation: 0,
		mirrorX: !1,
		mirrorY: !1
	}, i = r.width / e.width, a = r.height / e.height;
	return !Number.isFinite(i) || !Number.isFinite(a) || i <= 0 || a <= 0 ? { problem: "场景或原图的尺寸不对，区块没画（原件还在）" } : Math.abs(i - a) / i > .002 && !n ? { problem: `场景（${r.width}×${r.height}）和作者原图（${e.width}×${e.height}）不是等比例，区块没画（原件还在）` } : r.rotation || r.mirrorX || r.mirrorY ? { problem: "底图在层级上转过或镜像过，作者坐标对不上，没画（原件还在）" } : {
		k: i,
		...n && a !== i ? { ky: a } : {},
		dx: r.x,
		dy: r.y
	};
}
var SF = (e, t) => {
	let n = t ? f(e) && typeof e.x == "number" && typeof e.y == "number" ? {
		x: e.x,
		y: e.y
	} : t.origin ?? {
		x: 0,
		y: 0
	} : null;
	return n ? {
		k: 1,
		dx: -n.x,
		dy: -n.y
	} : { problem: "找不到这张图的场景，没法确认图钉坐标的原点，没画（原件还在）" };
};
function CF(e, t, n = 0, r = 0, i = t) {
	if (!e || t === 1 && i === 1 && !n && !r) return e;
	let a = (e) => Array.isArray(e) ? typeof e[0] == "number" ? [
		e[0] * t + n,
		e[1] * i + r,
		...e.slice(2)
	] : e.map(a) : e;
	return "coordinates" in e ? {
		...e,
		coordinates: a(e.coordinates)
	} : e;
}
function wF(e) {
	if (!e) return e;
	let t = (e) => {
		let t = e[0], n = e[e.length - 1];
		return e.length >= 3 && t && n && (t[0] !== n[0] || t[1] !== n[1]) ? [...e, t] : e;
	}, n = (e, t) => {
		let n = e.map(t);
		return n.some((t, n) => t !== e[n]) ? n : e;
	};
	if (e.type === "Polygon") {
		let r = n(e.coordinates, t);
		return r === e.coordinates ? e : {
			...e,
			coordinates: r
		};
	}
	if (e.type === "MultiPolygon") {
		let r = n(e.coordinates, (e) => n(e, t));
		return r === e.coordinates ? e : {
			...e,
			coordinates: r
		};
	}
	if (e.type === "GeometryCollection") {
		let t = n(e.geometries, (e) => wF(e));
		return t === e.geometries ? e : {
			...e,
			geometries: t
		};
	}
	return e;
}
function TF(e, t, n) {
	let r = e.value;
	if (n && f(r)) {
		let e = r.type === "Feature" && f(r.properties), i = e ? r.properties : r;
		if (!e || !f(r.geometry) || Array.isArray(t?.detail.coordColumns)) return {
			geometry: tF(i, n),
			properties: i
		};
	}
	let i = t ? bF(r, t.detail.pointFields) : null;
	if (i) return {
		geometry: i,
		properties: r
	};
	let a = t && typeof t.detail.geometryFrom == "string" ? kP[t.detail.geometryFrom] : void 0;
	if (a) {
		let e = a.style?.(r), t = a.text?.(r), n = {
			...e && f(r) && r._style === void 0 ? { _style: e } : {},
			...t && f(r) ? { _text: {
				size: t.size,
				color: t.color
			} } : {}
		};
		return {
			geometry: a.geometry(r),
			properties: Object.keys(n).length ? {
				...r,
				...n
			} : r
		};
	}
	return f(r) && r.type === "Feature" ? {
		geometry: f(r.geometry) && yF.has(String(r.geometry.type)) ? r.geometry : null,
		properties: f(r.properties) ? r.properties : {}
	} : {
		geometry: null,
		properties: f(r) ? r : {}
	};
}
function EF(e, t, n, r, i = []) {
	let a = Qb(e, t.key, r).label, o = n.includes(t.key), s = t.detail.paintedByBase === !0 && i.length ? WP(i) : null;
	return s ? {
		name: a ?? s[0][kE(s) - 1] ?? e.name,
		fixedName: o
	} : {
		name: a ?? (o ? e.name : typeof t.detail.display == "string" ? t.detail.display : t.name),
		fixedName: o
	};
}
function DF(e, t) {
	let n = oF(t), r = n ? e.find((e) => e.id === n.source) : void 0;
	return r ? (r.uses.find((e) => aF(r.id, Yb(e), n.item) === t) ?? r.uses[0])?.scene ?? null : null;
}
var OF = (e, t) => Object.keys(e.edits ?? {}).map(zb).filter((e) => !!e && e.item === t).map((e) => e.id);
function kF(e, t, n = [], r = () => null, i = () => void 0, a = (e, t) => t) {
	let o = [];
	if (e.parent) return o;
	let s = e.edits ?? {}, d = [...t.items].filter((e) => e.what === "thing" && l(e)).map((e, t) => ({
		it: e,
		i: t
	})).sort((e, t) => (e.it.detail.treeOrder ?? 1e9 + e.i) - (t.it.detail.treeOrder ?? 1e9 + t.i)).map((e) => e.it);
	for (let l of e.uses) {
		if (l.as !== "data" || !l.scene) continue;
		let h = Yb(l), g = new Set(d.map((e) => typeof e.detail.parent == "string" ? e.detail.parent : "").filter(Boolean));
		for (let _ of d) {
			if (!lP(l, {
				parent: _.detail.parent,
				kind: _.kind
			})) continue;
			let d = !l.part && g.size > 1 && (Array.isArray(_.detail.pointFields) || typeof _.detail.geometryFrom == "string") ? {
				..._,
				detail: Object.fromEntries(Object.entries(_.detail).filter(([e]) => ![
					"pointFields",
					"geometryFrom",
					"geometryFields",
					"coords"
				].includes(e)))
			} : _, v = d.kind === "mapRegions" && f(d.detail.naming) && d.detail.naming.field === "area" ? {
				...d,
				detail: {
					...d.detail,
					naming: {
						...d.detail.naming,
						field: "name"
					}
				}
			} : d, y = Qb(e, v.key, h);
			if (y.removed || typeof v.detail.drawnBy == "string") continue;
			let b = f(v.detail.pixelFrame) && typeof v.detail.pixelFrame.width == "number" && typeof v.detail.pixelFrame.height == "number" ? {
				width: v.detail.pixelFrame.width,
				height: v.detail.pixelFrame.height
			} : null, x = r(l.scene), S = v.detail.coords === "pixel" && (Array.isArray(v.detail.pointFields) || typeof v.detail.geometryFrom == "string"), C = b ? xF(b, x, v.detail.frameFill === !0) : S ? SF(v.detail.origin, x) : { k: 1 }, w = "k" in C ? C.k : 1, T = "dx" in C ? C.dx ?? 0 : 0, E = "dy" in C ? C.dy ?? 0 : 0, D = "ky" in C ? C.ky ?? w : w, O = v.detail.coords === "pixel" && l.place?.source === "user-range" ? l.place : null;
			O && (T -= w * O.c / O.a, w /= O.a, E -= D * O.f / O.e, D /= O.e);
			let k = "problem" in C ? [C.problem] : [], A = $P(y), ee = 0, te = 0, ne = [], j = t.objects.get(v.key), M = j ?? t.pins?.get(v.key) ?? [], re = [], N = uF(e, v, h), ie = typeof v.detail.hiddenField == "string" ? v.detail.hiddenField : null, ae = [], oe = gF(e, v), se = j ? KP(v, t.root, M) : null, ce = !!se && (y.category === void 0 || y.category === oe?.field), le = !1;
			for (let [t, n] of M.entries()) {
				let r = n.extra?.flatMap((t) => a(e, t) ?? []), o = s[Rb(v.key, n.id)], l = TF(n, v, A);
				if (A && (ee++, l.geometry ? te++ : ne.push(n.id)), v.kind === "mapRegions" && !l.properties.name) {
					let t = i(e, l.properties.libRef);
					t && (l = {
						...l,
						properties: {
							...l.properties,
							name: t
						}
					});
				}
				l = {
					geometry: k.length ? null : wF(CF(l.geometry, w, T, E, D)),
					properties: l.properties
				}, l = {
					...l,
					properties: c(v.detail.naming, l.properties)
				};
				let u = l.properties.note;
				if (u !== void 0) {
					let { note: e, ...t } = l.properties;
					l = {
						...l,
						properties: t
					};
				}
				if (ae.push(l.properties), o?.$deleted) continue;
				let d = N ? l.properties[N] : null, h = !ZP({
					name: typeof d == "string" && d.trim() || typeof d == "number" ? String(d) : null,
					layer: v.name,
					properties: l.properties,
					note: u,
					extra: n.extra
				});
				if (o) {
					let e = p(l);
					m(e, o), l = e;
				}
				let g = l.properties.note;
				typeof u == "string" && Array.isArray(g) && g.includes(u) && (l = {
					...l,
					properties: {
						...l.properties,
						note: g.filter((e) => e !== u)
					}
				}), l.geometry && (le = !0);
				let _ = typeof v.detail.levelField == "string" && f(n.value) && Array.isArray(n.value[v.detail.levelField]) ? n.value[v.detail.levelField].filter((e) => typeof e == "string") : [], y = ie !== null && l.properties[ie] === !0;
				re.push({
					id: n.id,
					geometry: l.geometry,
					..._.length ? { levels: _ } : {},
					...y ? { gm: !0 } : {},
					...h ? { bare: !0 } : {},
					...ce ? { folder: se[t] } : {},
					properties: l.properties,
					...r?.length ? { extra: r } : {},
					...u === void 0 ? {} : { authorNote: u },
					...o ? { edited: { geometry: "geometry" in o } } : {},
					...o && f(o.properties) ? { was: ae.at(-1) } : {}
				});
			}
			let ue = u(v), de = ue === !0 || le ? "yes" : ue === !1 || j && !le ? "no" : "unknown", fe = mF(e, v, t.root), pe = pF(v), { name: me, fixedName: he } = EF(e, v, n, h, M), ge = VP({
				own: j ? ae : [],
				name: N,
				chosen: y.category,
				groups: se,
				table: oe?.field
			}), _e = !!y.style?.color || v.detail.paintedByBase === !0, ve = ce || !oe ? ge.kinds.length && (ce || y.category === void 0) ? {
				icons: {},
				list: ge.kinds.map((e, t) => ({
					...e,
					color: _e ? "" : hF[t % hF.length],
					order: t
				}))
			} : null : ge.column === oe.field ? oe : null, ye = _F(v, ge.auto), be = f(v.detail.target) ? v.detail : null, xe = {
				...y.nearby === void 0 ? {} : { nearby: y.nearby },
				...y.chain === void 0 ? {} : { chain: y.chain }
			};
			o.push({
				id: aF(e.id, h, v.key),
				scene: l.scene,
				...l.level ? { level: l.level } : {},
				name: me,
				space: A ? A.type === "pixel" ? "px" : "lnglat" : (y.coords ?? (v.detail.coords === "pixel" ? "pixel" : void 0)) === "pixel" ? "px" : "lnglat",
				fields: {
					...N ? { name: N } : {},
					...ge.column ? { category: ge.column } : {},
					...y.icon === void 0 ? {} : { icon: y.icon }
				},
				style: {
					...ve ? {
						categories: ve.list,
						...Object.keys(ve.icons).length ? { categoryIcons: ve.icons } : {}
					} : {},
					...y.style ?? {}
				},
				source: {
					kind: e.reader,
					key: `${e.id}/${v.key}`,
					label: e.name
				},
				...ie ? { secretField: ie } : {},
				features: re,
				...j ? {} : { pending: !0 },
				count: typeof v.count == "number" ? v.count : j ? j.length : null,
				loaded: j ? "all" : M.length ? "some" : "none",
				visible: fF(e, v, h),
				origin: {
					type: "source",
					source: e.id,
					item: v.key
				},
				caps: {
					coords: !0,
					geojson: !1,
					original: e.files.length ? "has" : "none"
				},
				spatial: {
					nearby: y.nearby ?? (dF(v) && de !== "no"),
					chain: y.chain ?? (dF(v) && (j ? nM(re) : de !== "no")),
					...Object.keys(xe).length ? { set: xe } : {}
				},
				meta: {
					reader: e.reader,
					readerKind: v.kind,
					originalName: v.name,
					fixedName: he,
					...Array.isArray(v.detail.group) ? { group: v.detail.group } : {},
					...typeof v.detail.treeOrder == "number" ? { order: v.detail.treeOrder } : {},
					...typeof v.detail.exclusive == "string" ? { exclusive: v.detail.exclusive } : {},
					...v.detail.fields === void 0 ? v.detail.propertyKeys === void 0 ? {} : { fields: v.detail.propertyKeys } : { fields: v.detail.fields },
					deps: be && typeof be.file == "string" ? [be.file] : [e.entry, ...e.deps],
					geometry: de,
					...v.detail.paintedByBase === !0 ? { paintedByBase: !0 } : {},
					...Array.isArray(v.detail.records) ? { records: v.detail.records } : {},
					problems: [...v.problems ?? [], ...k],
					...fe ? { icons: fe } : {},
					...y.name !== void 0 || y.category !== void 0 || y.icon !== void 0 ? { fieldSet: {
						...y.name === void 0 ? {} : { name: y.name },
						...y.category === void 0 ? {} : { category: y.category },
						...y.icon === void 0 ? {} : { icon: y.icon }
					} } : {},
					...ge.plan ? { folders: ge.plan } : {},
					...ye ? { author: ye } : {},
					...y.xCol !== void 0 || y.yCol !== void 0 || y.coordType !== void 0 ? { coordSet: {
						...y.xCol === void 0 ? {} : { x: y.xCol },
						...y.yCol === void 0 ? {} : { y: y.yCol },
						...y.coordType === void 0 ? {} : { type: y.coordType }
					} } : {},
					...Array.isArray(v.detail.coordColumns) ? { coordColumns: v.detail.coordColumns } : {},
					...A ? { coordStat: {
						rows: ee,
						ok: te,
						bad: ne
					} } : {}
				},
				...pe ? { crs: pe } : {}
			});
		}
	}
	return o;
}
// src/core/map/content/write.ts
var AF = "$edit";
function jF(e, t) {
	let n = (f(e) && Array.isArray(e.sources) ? e.sources : []).find((e) => f(e) && e.id === t);
	if (!n) throw Error(`找不到来源：${t}`);
	return n.edits ?? {};
}
function MF(e, t, n, r, i) {
	return rx(e, t, (e) => {
		let t = { ...e.edits ?? {} };
		for (let e of r) {
			let r = Rb(n, e), a = i(t[r] ? p(t[r]) : void 0);
			a && Object.keys(a).length ? t[r] = a : delete t[r];
		}
		let { edits: a, ...o } = e;
		return Object.keys(t).length ? {
			...o,
			edits: t
		} : o;
	});
}
function NF(e, t, n, r) {
	let i = oF(t);
	return i ? MF(e, i.source, i.item, n, (e) => {
		let t = e ?? {};
		if (t.$deleted) return t;
		let n = f(t.properties) ? { ...t.properties } : {};
		for (let [e, t] of Object.entries(r)) delete n[e], delete n[`-=${e}`], t === void 0 ? n[`-=${e}`] = null : (f(t) && (n[`-=${e}`] = null), n[e] = p(t));
		return {
			...t,
			properties: n
		};
	}) : gM(e, t, n, r);
}
function PF(e, t, n) {
	let r = oF(t);
	return r ? MF(e, r.source, r.item, n, (e) => ({
		...e ?? {},
		[Lb]: !0
	})) : TM(e, t, n);
}
function FF(e, t, n, r, i) {
	let a = oF(t);
	return a ? MF(e, a.source, a.item, [n], (e) => ({
		...e ?? {},
		geometry: p(r)
	})) : bM(e, t, n, r, i);
}
function IF(e, t, n) {
	let r = oF(t);
	return r ? MF(e, r.source, r.item, [n], (e) => {
		if (!e) return null;
		let { geometry: t, ...n } = e;
		return n;
	}) : xM(e, t, n);
}
var LF = /* @__PURE__ */ new Set([
	"note",
	"images",
	...Object.values(jM)
]);
function RF(e, t, n) {
	let r = oF(t);
	if (!r) throw Error("这是手画或旧版导入的内容，没有原来的样子可以恢复");
	return MF(e, r.source, r.item, [n], (e) => {
		let t = Object.entries(e && f(e.properties) ? e.properties : {}).filter(([e]) => LF.has(e));
		return t.length ? { properties: Object.fromEntries(t) } : null;
	});
}
function zF(e, t, n) {
	let r = oF(t);
	if (!r) return SM(e, t, n);
	let i = jF(e, r.source)[Rb(r.item, n)];
	return { [AF]: i ? p(i) : null };
}
function BF(e, t, n, r, i) {
	let a = oF(t);
	if (!a) return wM(e, t, n, r, i);
	let o = r && f(r[AF]) ? r[AF] : null;
	return MF(e, a.source, a.item, [n], () => o ? p(o) : null);
}
var VF = (e) => {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = oF(r);
		e ? t.push(e) : n.add(r);
	}
	return {
		sources: t,
		legacy: n
	};
};
function HF(e, t, n) {
	if (!t.size) return e;
	let r = Array.isArray(e.layers) ? e.layers : [], i = 0, a = r.map((e) => !f(e) || !t.has(String(e.id)) ? e : (i++, n({ ...e })));
	if (i !== t.size) throw Error("有图层找不到，没有改");
	return {
		...e,
		layers: a
	};
}
var UF = (e) => ({ ...f(e) ? e : {} });
function WF(e, t) {
	let { sources: n, legacy: r } = VF([t]);
	return HF(n.length ? ox(e, n, { removed: !0 }) : UF(e), r, (e) => ({
		...e,
		removed: !0
	}));
}
function GF(e, t) {
	let { sources: n, legacy: r } = VF([t]);
	return HF(n.length ? ox(e, n, { removed: void 0 }) : UF(e), r, (e) => {
		let { removed: t, ...n } = e;
		return n;
	});
}
function KF(e, t) {
	let { sources: n, legacy: r } = VF([t]);
	if (n.length) return ox(e, n, {
		removed: !0,
		purged: !0
	});
	let i = UF(e), a = Array.isArray(i.layers) ? i.layers : [];
	if (!a.some((e) => f(e) && r.has(String(e.id)))) throw Error("有图层找不到，没有改");
	return {
		...i,
		layers: a.filter((e) => !(f(e) && r.has(String(e.id))))
	};
}
function qF(e, t, n) {
	let r = oF(t);
	if (!r) return pM(e, t, n);
	if (n.level !== void 0) throw Error("新来源的子层挂在哪一层由来源的用途定，不在图层上改");
	return ox(e, [r], {
		...n.name === void 0 ? {} : { label: n.name },
		...n.style === void 0 ? {} : { style: n.style }
	});
}
function JF(e, t, n) {
	let { sources: r, legacy: i } = VF(t);
	if (i.size && ("coords" in n || "xCol" in n || "yCol" in n || "coordType" in n)) throw Error("旧图层的坐标在导入时已经定了，这里只改新来源的");
	return HF(r.length ? ox(e, r, n) : UF(e), i, (e) => {
		let t = f(e.spatial) ? { ...e.spatial } : {};
		for (let e of ["nearby", "chain"]) e in n && (n[e] === void 0 ? delete t[e] : t[e] = n[e]);
		let r = f(e.fields) ? { ...e.fields } : {};
		for (let e of [
			"name",
			"category",
			"icon"
		]) e in n && (n[e] === void 0 ? delete r[e] : r[e] = n[e]);
		let i = {
			...e,
			fields: r
		};
		return Object.keys(t).length ? i.spatial = t : delete i.spatial, i;
	});
}
function YF(e, t, n, r, i) {
	let a = r ?? "name";
	return NF(r ? e : JF(e, [t], { name: a }), t, [n], { [a]: i });
}
function XF(e, t, n) {
	let r = oF(t);
	if (!r) return [];
	let i = jF(e, r.source)[Rb(r.item, n)];
	return !i || i.$deleted || !f(i.properties) ? [] : [...new Set(Object.keys(i.properties).map((e) => e.startsWith("-=") ? e.slice(2) : e))];
}
function ZF(e, t, n, r) {
	let i = oF(t);
	if (!i) throw Error("这份数据是旧版导入或手画的，没有记原来的值，不能重置");
	return MF(e, i.source, i.item, [n], (e) => {
		if (!e) return null;
		let t = f(e.properties) ? { ...e.properties } : {};
		delete t[r], delete t[`-=${r}`];
		let { properties: n, ...i } = e;
		return Object.keys(t).length ? {
			...i,
			properties: t
		} : i;
	});
}
// src/core/map/rel-edit.ts
var QF = (e) => !!e && typeof e == "object" && !Array.isArray(e), $F = (e) => Array.isArray(e) ? e : [], eI = (e, t) => JSON.stringify(e) === JSON.stringify(t), tI = (e) => e.kind === "url" ? `url:${e.url}` : e.kind === "asset" ? `asset:${e.src}` : e.kind === "ext" ? e.ext : H(e), nI = (e, t) => JSON.stringify([H(e), tI(t)].sort()), rI = (e) => {
	let t = e.indexOf("/");
	return e.startsWith("scene:") ? {
		kind: "scene",
		scene: e.slice(6)
	} : e.startsWith("ext:") ? {
		kind: "ext",
		ext: e
	} : t > 0 ? {
		kind: "feature",
		layer: e.slice(0, t),
		feature: e.slice(t + 1)
	} : null;
}, iI = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? `${e.layer}/${e.feature}` : e.kind === "ext" ? e.ext : "", aI = (e) => e.kind === "feature" || e.kind === "scene";
function oI(e, t, n) {
	if (t === "relatedPlaces") {
		let t = typeof n == "string" ? rI(n) : null;
		return t ? {
			holder: e,
			type: "entity",
			to: t
		} : null;
	}
	if (!QF(n)) return null;
	if (t === "links") {
		let { url: t, title: r, id: i, ...a } = n;
		return tE({
			holder: e,
			type: "url",
			url: t,
			title: r,
			id: i,
			...a
		});
	}
	let { src: r, title: i } = n;
	return tE({
		holder: e,
		type: "asset",
		src: r,
		use: "reference",
		name: i
	});
}
var sI = (e) => e.type === "entity" ? e.to : e.type === "url" ? {
	kind: "url",
	url: e.url,
	...e.title ? { title: e.title } : {}
} : {
	kind: "asset",
	src: e.src,
	use: e.use,
	...e.name ? { name: e.name } : {},
	...e.mime ? { mime: e.mime } : {}
};
function cI(e, t, n) {
	let r = H(n), i = [], a = (e, t) => {
		let n = sI(e), a = H(e.holder) === r, o = !a && e.type === "entity" && H(WT(e.to)) === r;
		(a || o) && i.push({
			row: e,
			where: t,
			pair: nI(e.holder, n),
			rel: {
				a: e.holder,
				to: n,
				other: a ? n : e.holder,
				here: a || e.type !== "entity" ? null : UT(e.to),
				at: i.length,
				...e.say ? { say: e.say } : {},
				...e.secret ? { secret: !0 } : {}
			}
		});
	}, o = (e, n) => {
		let r = t.props(e);
		if (r) for (let t of n) for (let n of $F(r[t])) {
			let r = oI(e, t, n);
			r && a(r, {
				native: e,
				field: t,
				value: n
			});
		}
	};
	aI(n) && o(n, [
		"relatedPlaces",
		"links",
		"images"
	]);
	for (let e of t.from(n)) H(e) !== r && o(e, ["relatedPlaces"]);
	return $F(e.relLinks).forEach((e, t) => {
		let n = tE(e);
		n && a(n, { index: t });
	}), i;
}
function lI(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { rel: i, pair: a } of cI(e, t, n)) {
		let e = r.get(a);
		e ? (!e.say && i.say && (e.say = i.say), i.secret && (e.secret = !0)) : r.set(a, i);
	}
	return [...r.values()];
}
var uI = (e) => $F(e).filter((e) => typeof e == "string" && !!e), dI = [
	"relatedPlaces",
	"links",
	"images",
	"libRefs"
], fI = (e) => QF(e) && dI.some((t) => $F(e[t]).length > 0);
function pI(e) {
	let t = [];
	for (let n of $F(e.scenes)) QF(n) && QF(n.flags) && fI(n.flags["trpg-assistant"]) && t.push({
		holder: {
			kind: "scene",
			scene: String(n._id)
		},
		scene: String(n._id),
		props: n.flags[wx]
	});
	for (let n of $F(e.layers)) if (QF(n) && QF(n.data)) for (let e of $F(n.data.features)) QF(e) && fI(e.properties) && t.push({
		holder: {
			kind: "feature",
			layer: String(n.id),
			feature: String(e.id)
		},
		scene: String(n.scene),
		props: e.properties
	});
	for (let n of $F(e.sources)) if (QF(n) && QF(n.edits)) for (let [e, r] of Object.entries(n.edits)) {
		let i = QF(r) && !r.$deleted && fI(r.properties) ? zb(e) : null;
		if (i) for (let e of $F(n.uses)) QF(e) && e.as === "data" && typeof e.scene == "string" && t.push({
			holder: {
				kind: "feature",
				layer: aF(String(n.id), Yb(e), i.item),
				feature: i.id
			},
			scene: e.scene,
			props: r.properties
		});
	}
	let n = new Map(t.map((e) => [H(e.holder), e])), r = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of new Set(uI(e.props.relatedPlaces))) {
		let n = r.get(t);
		n ? n.push(e.holder) : r.set(t, [e.holder]);
	}
	return {
		rows: t,
		byKey: n,
		back: r
	};
}
var mI = null;
function hI(e) {
	return mI && mI.scenes === e.scenes && mI.layers === e.layers && mI.sources === e.sources || (mI = {
		scenes: e.scenes,
		layers: e.layers,
		sources: e.sources,
		made: pI(e)
	}), mI.made;
}
function gI(e) {
	let t = () => {
		let t = e();
		return hI(QF(t) ? t : {});
	};
	return {
		props: (e) => t().byKey.get(H(e))?.props ?? null,
		from: (e) => t().back.get(iI(e)) ?? []
	};
}
function _I(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let { row: r, pair: i } of cI(e, gI(() => e), t)) {
		let e = n.get(i), t = e?.say || r.say;
		n.set(i, {
			...e ?? r,
			...t ? { say: t } : {},
			...e?.secret || r.secret ? { secret: !0 } : {}
		});
	}
	return [...n.values()];
}
var vI = (e, t) => $F(e.scenes).find((e) => QF(e) && e._id === t) ?? null, yI = (e, t) => t.kind === "feature" ? zF(e, t.layer, t.feature) : t.kind === "scene" ? vI(e, t.scene)?.flags : null, bI = (e, t, n) => ({
	...e,
	scenes: $F(e.scenes).map((e) => QF(e) && e._id === t ? n(e) : e)
}), xI = (e, t, n, r) => t.kind === "feature" ? NF(e, t.layer, [t.feature], { [n]: r }) : t.kind === "scene" ? bI(e, t.scene, (e) => QM(e, n, r)) : e, SI = (e, t, n) => t.kind === "feature" ? BF(e, t.layer, t.feature, n) : t.kind === "scene" ? bI(e, t.scene, (e) => ({
	...e,
	flags: n
})) : e, CI = (e, t) => {
	if (t !== void 0) return {
		...e,
		relLinks: t
	};
	let { relLinks: n, ...r } = e;
	return r;
};
function wI(e, t, n, r) {
	let i = e, a = [], o = /* @__PURE__ */ new Map();
	for (let { where: e } of n) if ("native" in e) {
		let t = H(e.native), n = o.get(t) ?? [];
		n.push({
			holder: e.native,
			field: e.field,
			value: e.value
		}), o.set(t, n);
	}
	for (let e of o.values()) {
		let n = e[0].holder, r = t.props(n) ?? {}, o = {
			holder: n,
			raw: {
				before: yI(i, n),
				after: null
			},
			fields: {}
		};
		for (let t of new Set(e.map((e) => e.field))) {
			let a = e.filter((e) => e.field === t), s = $F(r[t]).filter((e) => !a.some((t) => t.value === e || eI(t.value, e))), c = s.length ? s : void 0;
			o.fields[t] = {
				before: r[t],
				after: c
			}, i = xI(i, n, t, c);
		}
		o.raw.after = yI(i, n), a.push(o);
	}
	let s = r && r !== e.relLinks ? {
		before: e.relLinks,
		after: r
	} : null;
	return {
		map: s ? CI(i, r) : i,
		rel: s,
		cells: a
	};
}
var TI = (e, t, n, r) => {
	let i = tI(r);
	return cI(e, t, n).filter((e) => tI(e.rel.other) === i);
};
function EI(e, t, n, r) {
	let i = new Set(cI(e, t, n).map((e) => e.pair)), a = [];
	for (let e of r) {
		let t = nI(n, e), r = e.kind === "url" || e.kind === "asset" ? null : WT(e);
		if (i.has(t) || r && H(r) === H(n)) continue;
		let o = tE(e.kind === "url" ? {
			holder: n,
			type: "url",
			url: e.url,
			title: e.title
		} : e.kind === "asset" ? {
			holder: n,
			type: "asset",
			src: e.src,
			use: e.use ?? "attachment",
			name: e.name,
			mime: e.mime
		} : {
			holder: n,
			type: "entity",
			to: e
		});
		if (!o) throw Error(e.kind === "url" ? "网址要以 http:// 或 https:// 开头" : "这个东西不能关联");
		i.add(t), a.push(o);
	}
	return wI(e, t, [], a.length ? [...$F(e.relLinks), ...a] : null);
}
function DI(e, t, n, r, i) {
	let a = TI(e, t, n, r);
	if (!a.length) throw Error("这一条关联已经不在了");
	let o = [...$F(e.relLinks)], s = /* @__PURE__ */ new Set(), c = [], l = !1;
	for (let e of new Set(a.map((e) => e.pair))) {
		let t = a.filter((t) => t.pair === e), n = t.find((e) => e.row.say)?.row.say ?? "", r = t.some((e) => e.row.secret), u = i.say === void 0 ? n : i.say.trim(), d = i.secret === void 0 ? r : i.secret;
		if (u === n && d === r) continue;
		l = !0;
		let f = t.find((e) => "index" in e.where), p = f ?? t[0], { say: m, secret: h, ...g } = { ...f ? o[f.where.index] : p.row };
		for (let e of t) for (let [t, n] of Object.entries(e.row)) !(t in g) && t !== "say" && t !== "secret" && (g[t] = n);
		let _ = {
			...g,
			...u ? { say: u } : {},
			...d ? { secret: !0 } : {}
		};
		f ? o[f.where.index] = _ : o.push(_);
		for (let e of t) e !== f && ("index" in e.where ? s.add(e.where.index) : c.push(e));
	}
	return wI(e, t, c, l ? o.filter((e, t) => !s.has(t)) : null);
}
function OI(e, t, n, r, i) {
	let a = cI(e, t, n), o = a.filter((e) => tI(e.rel.other) === tI(r));
	if (!o.length) throw Error("这一条关联已经不在了");
	if (tI(r) === tI(i)) return {
		map: e,
		rel: null,
		cells: []
	};
	if (i.kind === "url" || i.kind === "asset" || i.kind === "ext") throw Error("不能换成这个");
	if (H(WT(i)) === H(n)) throw Error("不能关联自己");
	let s = [...$F(e.relLinks)], c = /* @__PURE__ */ new Set(), l = [], u = (e) => "index" in e.where ? s[e.where.index] : e.row, d = (e) => {
		if (e.row.type !== "entity") throw Error("不能换成这个");
		if (H(e.row.holder) === H(n)) return {
			...u(e),
			to: i
		};
		if (!UT(i)) return {
			...u(e),
			holder: i
		};
		if (UT(e.row.to)) throw Error("这一条指着这里的某一层楼，对方就只能是整张地图，换一个再试");
		return {
			...u(e),
			holder: n,
			to: i
		};
	}, f = o.map((e) => {
		let t = d(e);
		return {
			x: e,
			row: t,
			pair: nI(t.holder, t.to)
		};
	});
	for (let e of new Set(f.map((e) => e.pair))) {
		let t = [...a.filter((t) => t.pair === e && !o.includes(t)).map((e) => ({
			x: e,
			row: u(e)
		})), ...f.filter((t) => t.pair === e)], n = t.find((e) => "index" in e.x.where) ?? t[0], r = [...new Set(t.map((e) => e.x.row.say ?? "").filter(Boolean))].join("；"), i = {
			...n.row,
			...r ? { say: r } : {},
			...t.some((e) => e.x.row.secret) ? { secret: !0 } : {}
		};
		for (let e of t) for (let [t, n] of Object.entries(e.row)) t in i || (i[t] = n);
		"index" in n.x.where ? s[n.x.where.index] = i : s.push(i);
		for (let e of t) e === n && "index" in e.x.where || ("index" in e.x.where ? c.add(e.x.where.index) : l.push(e.x));
	}
	return wI(e, t, l, s.filter((e, t) => !c.has(t)));
}
function kI(e, t, n, r, i = []) {
	let a = TI(e, t, n, r), o = new Set(a.flatMap((e) => "index" in e.where ? [e.where.index] : [])), s = aI(n) ? i.map((e) => ({ where: {
		native: n,
		field: "libRefs",
		value: e
	} })) : [];
	return wI(e, t, [...a, ...s], o.size ? $F(e.relLinks).filter((e, t) => !o.has(t)) : null);
}
function AI(e, t, n) {
	if (eI(e, t)) return n;
	let r = $F(n).map((e) => JSON.stringify(e)), i = $F(t).map((e) => JSON.stringify(e)).filter((e) => !r.includes(e)), a = new Set($F(t).map((e) => JSON.stringify(e))), o = $F(e).filter((e) => !i.includes(JSON.stringify(e)));
	return $F(n).forEach((e, t) => {
		let n = r[t];
		if (a.has(n) || o.some((e) => JSON.stringify(e) === n)) return;
		let i = 0;
		for (let e = t - 1; e >= 0; e--) {
			let t = o.findIndex((t) => JSON.stringify(t) === r[e]);
			if (t >= 0) {
				i = t + 1;
				break;
			}
		}
		o.splice(i, 0, e);
	}), o.length ? o : void 0;
}
function jI(e, t) {
	let n = t.rel ? CI(e, AI(e.relLinks, t.rel.after, t.rel.before)) : e;
	for (let e of t.cells) {
		let t = yI(n, e.holder);
		if (t === void 0 || e.holder.kind === "scene" && !vI(n, e.holder.scene)) continue;
		if (eI(t, e.raw.after)) {
			n = SI(n, e.holder, e.raw.before);
			continue;
		}
		let r = e.holder.kind === "scene" ? t[wx] : null;
		for (let [i, a] of Object.entries(e.fields)) {
			let o = e.holder.kind === "scene" ? QF(r) ? r[i] : void 0 : MI(t, i);
			n = xI(n, e.holder, i, AI(o, a.after, a.before));
		}
	}
	return n;
}
function MI(e, t) {
	if (QF(e)) {
		if (QF(e.properties)) return e.properties[t];
		for (let n of Object.values(e)) if (QF(n) && QF(n.properties)) return n.properties[t];
	}
}
function NI(e) {
	let t = mE(e);
	return (n) => {
		if (n.kind === "scene") return !!vI(e, n.scene);
		if (n.kind === "embedded") return $F(vI(e, n.scene)?.[n.field]).some((e) => QF(e) && e._id === n.id);
		if (n.kind !== "feature") return n.kind !== "ext";
		let r = oF(n.layer);
		if (gE(n.layer) ? !$F(e.sources).some((e) => QF(e) && e.id === r?.source && $F(e.uses).some((e) => QF(e) && e.as === "table")) : !t(n.layer)) return !1;
		if (!r) {
			let t = $F(e.layers).find((e) => QF(e) && e.id === n.layer)?.data;
			return QF(t) && $F(t.features).some((e) => QF(e) && String(e.id) === n.feature);
		}
		let i = $F(e.sources).find((e) => QF(e) && e.id === r.source);
		return i && QF(i.view) && Qb(i, r.item, r.use).purged ? !1 : !Object.entries(QF(i?.edits) ? i.edits : {}).some(([e, t]) => {
			let i = zb(e);
			return !!i && i.item === r.item && i.id === n.feature && QF(t) && !!t.$deleted;
		});
	};
}
function PI(e, t) {
	let n = gI(() => e), r = (e) => t(WT(e)), i = [];
	for (let { holder: t, props: n } of hI(e).rows) for (let e of new Set(uI(n.relatedPlaces))) {
		let n = rI(e);
		n && r(n) && i.push({ where: {
			native: t,
			field: "relatedPlaces",
			value: e
		} });
	}
	let a = $F(e.relLinks), o = a.filter((e) => {
		let t = tE(e);
		return !t || !(r(t.holder) || t.type === "entity" && r(t.to));
	});
	return wI(e, n, i, o.length < a.length ? o : null);
}
function FI(e, t) {
	let n = (e) => t(WT(e)), r = /* @__PURE__ */ new Set(), i = (e) => {
		e?.type === "entity" && (n(e.holder) || n(e.to)) && r.add(nI(e.holder, e.to));
	};
	for (let { holder: t, props: n } of hI(e).rows) for (let e of uI(n.relatedPlaces)) i(oI(t, "relatedPlaces", e));
	for (let t of $F(e.relLinks)) i(tE(t));
	return r.size;
}
var II = (e, t) => t === e.relLinks ? e : CI(e, t);
function LI(e, t, n, r) {
	if (!QF(e) || !QF(t)) return [];
	let i = r.filter((e) => {
		let r = zF(t, n, e);
		return !r || JSON.stringify(r).includes("$deleted");
	});
	if (!i.length) return [];
	let a = NI(e), o = NI(t);
	return i.map((e) => ({
		kind: "feature",
		layer: n,
		feature: e
	})).filter((e) => a(e) && !o(e));
}
function RI(e, t, n) {
	let r = (e) => {
		if (e.kind !== "feature") return null;
		let t = n.get(`${e.layer}/${e.feature}`);
		return t ? rI(t) : null;
	}, i = [], a = /* @__PURE__ */ new Set(), o = (e) => {
		let t = nI(e.holder, sI(e));
		a.has(t) || (a.add(t), i.push(e));
	};
	for (let t of $F(e.relLinks)) {
		let e = tE(t);
		if (!e) continue;
		let n = r(e.holder), i = e.type === "entity" ? r(e.to) : null;
		(n || i) && o({
			...e,
			holder: n ?? e.holder,
			...e.type === "entity" ? { to: i ?? e.to } : {}
		});
	}
	for (let [e, i] of n) {
		let n = rI(e), a = rI(i);
		if (n && a) for (let e of t.from(n)) r(e) || o({
			holder: a,
			type: "entity",
			to: e
		});
	}
	return i;
}
// src/core/map/cut.ts
var zI = (e) => !!e && typeof e == "object" && !Array.isArray(e), BI = (e) => Array.isArray(e) ? e : [], VI = (e, t) => JSON.stringify(e) === JSON.stringify(t), HI = (e) => BI(e.sources).flatMap((e) => zI(e) && typeof e.id == "string" ? [{
	id: e.id,
	uses: BI(e.uses).filter(zI),
	edits: Object.fromEntries(Object.entries(zI(e.edits) ? e.edits : {}).filter((e) => zI(e[1])))
}] : []);
function UI(e, t, n = []) {
	let r = NI(e), i = NI(t), a = new Set(n.map(H)), o = new Set(n.flatMap((e) => e.kind === "actor" ? [e.actor] : [])), s = /* @__PURE__ */ new Map();
	return (e) => {
		let t = H(e), n = s.get(t);
		if (n !== void 0) return n;
		let c = a.has(t) || e.kind === "item" && o.has(e.actor) || (e.kind === "scene" || e.kind === "embedded" || e.kind === "feature") && r(e) && !i(e);
		return s.set(t, c), c;
	};
}
function WI(e) {
	let t = [], n = (e, n, r = null) => {
		for (let i of CT(n)) t.push({
			note: i,
			page: typeof r == "string" && r ? r : null,
			holder: e
		});
	};
	for (let t of BI(e.scenes)) if (zI(t)) {
		n({
			kind: "scene",
			scene: String(t._id)
		}, t.journal, t.journalEntryPage);
		for (let e of BI(t.notes)) zI(e) && n({
			kind: "embedded",
			scene: String(t._id),
			field: "notes",
			id: String(e._id)
		}, e.entryId, e.pageId);
	}
	for (let t of BI(e.layers)) if (zI(t) && zI(t.data)) for (let e of BI(t.data.features)) zI(e) && zI(e.properties) && n({
		kind: "feature",
		layer: String(t.id),
		feature: String(e.id)
	}, e.properties.note);
	for (let t of HI(e)) for (let [e, r] of Object.entries(t.edits)) {
		let i = !r.$deleted && zI(r.properties) && CT(r.properties.note).length ? zb(e) : null;
		if (i) for (let e of t.uses) (e.as === "data" || e.as === "table") && n({
			kind: "feature",
			layer: aF(t.id, Yb(e), i.item),
			feature: i.id
		}, r.properties.note);
	}
	for (let n of QT(e.noteLinks)) t.push({
		note: n.note,
		page: n.page ?? null,
		holder: n.holder
	});
	return t;
}
function GI(e, t) {
	let n = WI(e), r = NI(e), i = n.filter((e) => t(e.holder)), a = new Set(i.filter((e) => !e.page).map((e) => e.note)), o = new Map(BI(e.journal).flatMap((e) => zI(e) ? [[String(e._id), e]] : [])), s = /* @__PURE__ */ new Map();
	for (let { note: e, page: c } of i) {
		let i = o.get(e), l = c && !a.has(e) ? c : null, u = `${e}/${l ?? ""}`;
		if (!i || s.has(u)) continue;
		let d = l ? BI(i.pages).find((e) => zI(e) && e._id === l) : void 0;
		(!l || d) && s.set(u, {
			note: e,
			page: l,
			name: String(d?.name || i.name || ""),
			elsewhere: n.some((n) => n.note === e && (!l || !n.page || n.page === l) && !t(n.holder) && r(n.holder))
		});
	}
	return [...s.values()];
}
function KI(e, t) {
	let n = e, r = [];
	for (let i of HI(e)) for (let [e, a] of Object.entries(i.edits)) {
		let o = a.$deleted && zI(a.properties) && ("note" in a.properties || "relatedPlaces" in a.properties) ? zb(e) : null, s = o && i.uses.map((e) => ({
			kind: "feature",
			layer: aF(i.id, Yb(e), o.item),
			feature: o.id
		})).find(t);
		if (!o || s?.kind !== "feature") continue;
		let { note: c, relatedPlaces: l, ...u } = a.properties, { properties: d, ...f } = a, p = zF(n, s.layer, o.id);
		n = BF(n, s.layer, o.id, {
			...p,
			$edit: {
				...f,
				...Object.keys(u).length ? { properties: u } : {}
			}
		}), r.push({
			holder: s,
			raw: {
				before: p,
				after: zF(n, s.layer, o.id)
			},
			fields: {}
		});
	}
	return {
		map: n,
		cells: r
	};
}
function qI(e, t, n, r = {}) {
	let i = KI(t, n), a = PI(i.map, n), o = BI(a.map.noteLinks), s = o.filter((e) => {
		let t = QT([e])[0];
		return !t || !n(WT(t.holder));
	}), c = s.length < o.length ? {
		...a.map,
		noteLinks: s
	} : a.map, l = [];
	if (r.withNotes) {
		let t = /* @__PURE__ */ new Map();
		for (let r of GI(e, n)) r.elsewhere || t.set(r.note, r.page ? (t.get(r.note) ?? /* @__PURE__ */ new Set()).add(r.page) : null);
		let r = BI(c.journal).flatMap((e, n) => {
			let r = zI(e) ? String(e._id) : "";
			if (!t.has(r)) return [e];
			let i = t.get(r), a = i ? BI(e.pages).filter((e) => !(zI(e) && i.has(String(e._id)))) : [], o = a.length ? {
				...e,
				pages: a
			} : null;
			return l.push({
				id: r,
				at: n,
				before: e,
				after: o
			}), o ? [o] : [];
		});
		l.length && (c = {
			...c,
			journal: r
		});
	}
	let u = {
		rel: a.rel,
		cells: [...i.cells, ...a.cells],
		links: s.length < o.length ? {
			before: t.noteLinks,
			after: s
		} : null,
		notes: l
	};
	return {
		map: c,
		patch: u.rel || u.cells.length || u.links || u.notes.length ? u : null
	};
}
function JI(e, t, n) {
	let r = (e) => n === "before" ? e : {
		...e,
		before: e.after,
		after: e.before
	}, i = jI(e, {
		rel: t.rel && r(t.rel),
		cells: t.cells.map((e) => ({
			...e,
			raw: r(e.raw),
			fields: Object.fromEntries(Object.entries(e.fields).map(([e, t]) => [e, r(t)]))
		}))
	});
	if (t.links && (i = {
		...i,
		noteLinks: AI(i.noteLinks, r(t.links).after, r(t.links).before) ?? []
	}), !t.notes.length) return i;
	let a = [...BI(i.journal)];
	for (let e of t.notes) {
		let { before: t, after: n } = r(e), i = a.findIndex((t) => zI(t) && t._id === e.id);
		if (i < 0) t && a.splice(Math.min(e.at, a.length), 0, t);
		else if (!t) a.splice(i, 1);
		else if (VI(a[i], n)) a[i] = t;
		else {
			let e = new Set(BI(n?.pages).map((e) => String(e._id))), r = new Set(BI(t.pages).map((e) => String(e._id))), o = a[i], s = BI(o.pages).filter((t) => !e.has(String(t._id)) || r.has(String(t._id)));
			a[i] = {
				...o,
				pages: [...s, ...BI(t.pages).filter((t) => !e.has(String(t._id)) && !s.some((e) => e._id === t._id))]
			};
		}
	}
	return {
		...i,
		journal: a
	};
}
var YI = (e, t) => {
	let n = new Set(HI(t).map((e) => e.id));
	return new Set(HI(e).map((e) => e.id).filter((e) => !n.has(e)));
}, XI = (e) => zI(e.flags) && zI(e.flags["trpg-assistant"]) ? e.flags[wx].entries : void 0;
function ZI(e, t) {
	if (!t.size) return e;
	let n = e;
	BI(e.journal).some((e) => zI(e) && BI(e.pages).some((e) => zI(e) && AS(XI(e)).some((e) => t.has(e.source)))) && (n = {
		...n,
		journal: BI(e.journal).map((e) => {
			if (!zI(e)) return e;
			let n = BI(e.pages).map((e) => {
				let n = zI(e) ? XI(e) : void 0, r = PS(n, t);
				return r === n ? e : {
					...e,
					flags: {
						...e.flags,
						[wx]: {
							...e.flags[wx],
							entries: r
						}
					}
				};
			});
			return n.some((t, n) => t !== BI(e.pages)[n]) ? {
				...e,
				pages: n
			} : e;
		})
	});
	let r = BI(e.sources).map((e) => {
		if (!zI(e) || !zI(e.view)) return e;
		let n = null;
		for (let r of Object.keys(e.view)) {
			let i = xx(e, r), a = i.filter((e) => !t.has(e.to.source));
			if (a.length === i.length) continue;
			let { refs: o, ...s } = e.view[r];
			n ??= { ...e.view }, a.length || Object.keys(s).length ? n[r] = {
				...s,
				...a.length ? { refs: a } : {}
			} : delete n[r];
		}
		return n ? {
			...e,
			view: n
		} : e;
	});
	return r.some((t, n) => t !== BI(e.sources)[n]) ? {
		...n,
		sources: r
	} : n;
}
function QI(e, t, n = {}) {
	let r = zI(e) ? e : {};
	return ZI(qI(r, t, UI(r, t), n).map, YI(r, t));
}
function $I(e, t, n = []) {
	let r = zI(e) ? e : {}, i = zI(t) ? t : {}, a = UI(r, i, n), o = YI(r, i);
	return {
		rels: FI(r, a),
		notes: GI(r, a),
		sources: [...o],
		tableNotes: BI(r.journal).flatMap((e) => zI(e) ? BI(e.pages).flatMap((t) => zI(t) && AS(XI(t)).some((e) => o.has(e.source)) ? [{
			note: String(e._id),
			name: String(t.name || e.name || ""),
			page: String(t._id)
		}] : []) : [])
	};
}
// src/core/map/atlas.ts
var eL = (e) => !!e && typeof e == "object" && !Array.isArray(e), tL = (e) => eL(e) && typeof e._id == "string" ? e._id : null, nL = (e, t) => ({
	...eL(e) ? e : {},
	...t
}), rL = (e) => e.folders.filter((e) => e.type === "Scene");
function iL(e, t = "manual") {
	let n = rL(e).filter((e) => !e.folder), r = (e, t) => e.name.localeCompare(t.name, "zh-Hans-CN");
	return [...n].sort(t === "name" ? r : (e, t) => (e.sort ?? 0) - (t.sort ?? 0) || r(e, t));
}
function aL(e, t) {
	if (!t) return null;
	let n = new Map(rL(e).map((e) => [e._id, e])), r = /* @__PURE__ */ new Set(), i = n.get(t);
	for (; i;) {
		if (r.has(i._id)) return null;
		if (r.add(i._id), !i.folder) return i._id;
		i = n.get(i.folder);
	}
	return null;
}
var oL = (e, t) => aL(e, t.folder);
function sL(e, t) {
	return e.scenes.filter((n) => oL(e, n) === t);
}
function cL(e, t) {
	return new Set(rL(e).filter((n) => aL(e, n._id) === t).map((e) => e._id));
}
function lL(e, t) {
	let n = new Map(e.filter((e) => e.type === "Scene").map((e) => [tL(e), e])), r = /* @__PURE__ */ new Set();
	for (let e of t) for (let t = e; typeof t == "string" && n.has(t) && !r.has(t); t = n.get(t).folder) r.add(t);
	return e.filter((e) => r.has(tL(e) ?? ""));
}
function uL(e, t) {
	let { block: n } = Nx(e);
	if (n.folders.some((e) => tL(e) === t._id)) throw Error(`地图集编号重复：${String(t._id)}`);
	return nL(e, { folders: [...n.folders, t] });
}
function dL(e, t) {
	let { block: n } = Nx(e), r = !1, i = n.folders.map((e) => tL(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图集：${String(t._id)}`);
	return nL(e, { folders: i });
}
function fL(e, t) {
	let { block: n } = Nx(e), r = [];
	return {
		map: nL(e, { scenes: n.scenes.map((e) => {
			let n = tL(e);
			if (!n || !eL(e)) return e;
			let i = t(e, n);
			return i ? (r.push(n), i) : e;
		}) }),
		changed: r
	};
}
function pL(e, t, n, r) {
	let i = Px(e).view, a = i.scenes.find((e) => e._id === t);
	if (!a) throw Error(`找不到地图：${t}`);
	if (!iL(i).some((e) => e._id === n)) throw Error("目标地图集不存在");
	let o = sL(i, oL(i, a)), s = BM(o), c = s.get(t) ?? null, l = r ? HM(o, t) : /* @__PURE__ */ new Set(), u = sL(i, n), d = BM(u), f = Math.max(0, ...u.filter((e) => (d.get(e._id) ?? null) === null).map((e) => e.sort ?? 0)) + 100;
	return fL(e, (e, i) => i === t ? QM({
		...e,
		folder: n,
		sort: f
	}, "parent", void 0) : l.has(i) ? {
		...e,
		folder: n
	} : !r && s.get(i) === t ? QM(e, "parent", c ?? void 0) : null);
}
function mL(e, t) {
	let n = iL(e).find((e) => e._id === t);
	if (!n) return null;
	let r = sL(e, t), i = new Set(r.map((e) => e._id));
	return {
		atlas: n,
		scenes: r,
		clearsPositions: e.positions.filter((e) => i.has(e.scene)).map((e) => e.who)
	};
}
function hL(e, t, n, r = {}) {
	let i = Px(e).view;
	if (!iL(i).some((e) => e._id === t)) throw Error("找不到这个地图集");
	if (n !== null && (n === t || !iL(i).some((e) => e._id === n))) throw Error("要转去的地图集不存在");
	let a = cL(i, t), o = new Set(sL(i, t).map((e) => e._id)), { block: s } = Nx(e), c = s.folders.filter((e) => {
		let t = tL(e);
		return !t || !a.has(t);
	});
	if (n !== null) return fL(nL(e, { folders: c }), (e, t) => o.has(t) ? {
		...e,
		folder: n
	} : null);
	let l = nL(e, {
		folders: c,
		scenes: s.scenes.filter((e) => {
			let t = tL(e);
			return !t || !o.has(t);
		}),
		positions: s.positions.filter((e) => !(eL(e) && typeof e.scene == "string" && o.has(e.scene))),
		layers: s.layers.filter((e) => !(eL(e) && typeof e.scene == "string" && o.has(e.scene)))
	});
	for (let e of o) l = ix(l, e);
	return {
		map: QI(e, l, r),
		changed: []
	};
}
function gL(e, t) {
	if (!eL(e) || !Array.isArray(e.scenes) || !e.scenes.filter((e) => eL(e) && !e.folder).length) return e;
	let n = Array.isArray(e.folders) ? e.folders : [], r = String(t._id), i = n.some((e) => tL(e) === r);
	return {
		...e,
		folders: i ? n : [...n, t],
		scenes: e.scenes.map((e) => eL(e) && !e.folder ? {
			...e,
			folder: r
		} : e)
	};
}
// src/core/migrate.ts
var _L = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function vL(e, t) {
	let n = _L(e[t]) ? e[t] : null, r = n && _L(n.kernel) ? n.kernel : null;
	if (!n || !r) return e;
	let i = Array.isArray(r.actors) ? r.actors : [], a = r.legacy === !0, o = i.map((e) => {
		if (!_L(e)) return e;
		let t = e.state;
		return !_L(t) || !(Array.isArray(t.items) || Array.isArray(t.effects) || Array.isArray(t.actor)) ? e : (a = !0, {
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
function yL(e, t) {
	let n = _L(e[t]) ? e[t] : null, r = n && _L(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => _L(e) ? {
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
function bL(e, t) {
	let n = _L(e[t]) ? e[t] : null, r = n && _L(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => {
		if (!_L(e) || !_L(e.state) || !Array.isArray(e.refs)) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.refs) _L(n) && typeof n.itemId == "string" && typeof n.kind == "string" && typeof n.hash == "string" && t.set(n.itemId, `ref:${n.kind}|${n.hash}`);
		if (!t.size) return e;
		let n = e.state, r = _L(n.items) ? n.items : {}, i = {};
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
function xL(e, t) {
	let n = e[t];
	if (!_L(n) || !_L(n.map)) return e;
	let r = gL(n.map, Kx(Wx, Gx));
	if (r === n.map) return e;
	let i = {
		...n,
		map: r
	}, a = t === "data" && typeof e.savedHash == "string" && e.savedHash === Cb(n);
	return {
		...e,
		[t]: i,
		...a ? { savedHash: Cb(i) } : {}
	};
}
var SL = {
	workspace: {
		4: (e) => e,
		5: (e) => vL(e, "data"),
		6: (e) => yL(e, "data"),
		7: (e) => bL(e, "data"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => xL(e, "data"),
		12: (e) => e,
		13: (e) => e
	},
	save: {
		4: (e) => e,
		5: (e) => vL(e, "snapshot"),
		6: (e) => yL(e, "snapshot"),
		7: (e) => bL(e, "snapshot"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => xL(e, "snapshot"),
		12: (e) => e,
		13: (e) => e
	}
}, CL = "这个存档由更新版本的扩展创建，请先更新扩展";
function wL(e, t, n = {}) {
	let r = n.current ?? Uy[e], i = n.migrations ?? SL[e], a = Number(t.schemaVersion);
	if (!Number.isInteger(a) || a < 0) throw new d("E_BAD_VERSION", "文件内容损坏：缺少有效的版本号");
	if (a > r) throw new d("E_NEWER_DATA", CL, {
		kind: e,
		version: a,
		current: r
	});
	if (!n.migrations && a < 4) throw new d("E_OLD_DATA", "这是旧版扩展的存档（旧扩展包格式），新版不再读取", {
		kind: e,
		version: a
	});
	let o = t;
	for (; a < r;) {
		let t = i[a];
		if (!t) throw new d("E_BAD_VERSION", `无法升级版本 ${a} 的数据`, {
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
function TL(e) {
	return Cb(e);
}
function EL(e) {
	return e.savedHash !== TL(e.data);
}
function DL(e, t) {
	return t.reduce((t, n) => ({
		...t,
		...n(e)
	}), {
		partyNames: [],
		partyCount: 0
	});
}
function OL(e) {
	let t = e.trim();
	if (t.length < 1 || t.length > 40) throw new d("E_BAD_NAME", "存档名需要 1–40 个字");
	return t;
}
function kL(e, t, n = (e) => ` ${e}`) {
	if (!t.has(e)) return e;
	for (let r = 2;; r++) {
		let i = `${e}${n(r)}`;
		if (!t.has(i)) return i;
	}
}
function AL(e) {
	return wL("save", e);
}
function jL(e) {
	return wL("workspace", e);
}
function ML(e, t) {
	return t.updatedAt - e.updatedAt || t.createdAt - e.createdAt || e.id.localeCompare(t.id);
}
// src/rules/kernel/people-roster.ts
var NL = [
	"party",
	"npc",
	"enemy"
], PL = {
	party: "队伍",
	npc: "NPC",
	enemy: "敌人"
}, FL = (e) => NL.includes(e), IL = (e, t) => FL(e.category) ? e.category : t === "character" || t === null ? "party" : "npc";
async function LL(e, t) {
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
	}])), c = await e.saves.check(t), l = n.actors.map((e) => BL(e, s.get(e.id), c.missing.filter((t) => t.actorId === e.id).map((e) => e.ref.label ?? e.ref.hash)));
	return {
		rows: l,
		difficulty: await VL(e, t, l, a)
	};
}
function RL(e) {
	return e.map((e) => BL(e, void 0, []));
}
function zL(e) {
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
function BL(e, t, n) {
	let r = t?.live, i = r?.system ?? {}, a = (t) => t ? e.refs.find((e) => e.itemId === t.id)?.label ?? t.name : null, o = r?.type ?? (typeof e.doc?.type == "string" ? e.doc.type : null), s = r ? zL(i) : [], c = Number(i.attributes?.hd?.max ?? 0), l = r?.items?.find((e) => typeof e.spellDc == "number" && e.spellDc > 0)?.spellDc ?? null, u = !!i.attributes?.spellcasting || s.length > 0, d = l ?? (u && typeof i.attributes?.spell?.dc == "number" && i.attributes.spell.dc > 0 ? i.attributes.spell.dc : null);
	return {
		id: e.id,
		name: r?.name ?? e.name,
		img: r?.img ?? (typeof e.doc?.img == "string" ? e.doc.img : null),
		type: o,
		loaded: !!r,
		adjustments: e.adjustments,
		category: IL(e.adjustments, o),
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
async function VL(e, t, n, r) {
	let i = n.filter((e) => e.loaded && e.adjustments.trashed !== !0), a = i.filter((e) => e.category === "enemy").map((e) => e.id);
	if (!a.length) return null;
	let o = i.filter((e) => e.category === "party").map((e) => e.id), s = await e.call(t, "difficulty", o, a);
	if (s.status !== "complete") throw Error(`算遭遇难度失败：${s.error ?? s.status}`);
	return (await r.show(s.result)).value;
}
var HL = (e, t) => {
	if (t.doc) return t.off?.length ? {
		...t,
		base: t.doc
	} : {
		...t,
		base: t.doc,
		state: gb.shape.state.parse(void 0),
		off: []
	};
	let n = e.bases?.[t.id];
	return n ? {
		...t,
		base: n
	} : t;
};
async function UL(e, t, n) {
	let r = await e.saves.read(t);
	if (!r) return [];
	let i = n ? new Set(n) : null, a = i ? r.actors.filter((e) => i.has(e.id)) : r.actors;
	if (!a.length) return [];
	let { session: o } = await e.runtime.session(t), s = new Set(await o.call("presentActorIds")), c = a.filter((e) => !s.has(e.id) && !e.legacy), l = c.length ? await e.runtime.rebuildMany(t, c.map((e) => HL(r, e)), void 0, o) : [], u = new Map(c.map((e, t) => [e.id, l[t]]));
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
var WL = typeof window < "u", GL, KL = (e) => GL = e, qL = Symbol();
function JL(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var YL = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function XL(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function ZL(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		nR(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function QL(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function $L(e) {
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
var eR = typeof navigator == "object" ? navigator : { userAgent: "" }, tR = /Macintosh/.test(eR.userAgent) && /AppleWebKit/.test(eR.userAgent) && !/Safari/.test(eR.userAgent), nR = WL ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !tR ? rR : "msSaveOrOpenBlob" in eR ? iR : aR : () => {};
function rR(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? $L(r) : QL(r.href) ? ZL(e, t, n) : (r.target = "_blank", $L(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		$L(r);
	}, 0));
}
function iR(e, t = "download", n) {
	if (typeof e == "string") {
		if (QL(e)) ZL(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				$L(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(XL(e, n), t);
}
function aR(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return ZL(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(YL.HTMLElement)) || "safari" in YL, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || tR) && typeof FileReader < "u") {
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
var { assign: oR } = Object;
function sR() {
	let e = Je(!0), t = e.run(() => /* @__PURE__ */ F({})), n = [], r = [], i = Sn({
		install(e) {
			KL(i), i._a = e, e.provide(qL, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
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
var cR = () => {};
function lR(e, t, n, r = cR) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && Ye() && Xe(i), i;
}
function uR(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var dR = (e) => e(), fR = Symbol(), pR = Symbol();
function mR(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (JL(i) && JL(r) && Object.hasOwn(e, n) && !/* @__PURE__ */ Tn(r) && !/* @__PURE__ */ vn(r)) {
			e[n] = mR(i, r);
			let t = (/* @__PURE__ */ P(e))[n];
			/* @__PURE__ */ Tn(t) && /* @__PURE__ */ bn(t) && kn(t);
		} else e[n] = r;
	}
	return e;
}
var hR = Symbol();
function gR(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, hR);
}
var { assign: _R } = Object;
function vR(e) {
	return !!(/* @__PURE__ */ Tn(e) && e.effect);
}
function yR(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), _R(/* @__PURE__ */ In(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = Sn(L(() => {
			KL(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = bR(e, l, t, n, r, !0), c;
}
function bR(e, t, n = {}, r, i, a) {
	let o, s = _R({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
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
		}) : (mR(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		hr().then(() => {
			h === i && (l = !0);
		}), u = !0, uR(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			_R(e, t);
		});
	} : cR;
	function v() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let y = (t, n = "") => {
		if (fR in t) return t[pR] = n, t;
		let i = function() {
			KL(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			uR(f, {
				args: n,
				name: i[pR],
				store: b,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : b, n);
			} catch (e) {
				throw uR(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (uR(a, e), e)).catch((e) => (uR(o, e), Promise.reject(e))) : (uR(a, l), l);
		};
		return i[fR] = !0, i[pR] = n, i;
	}, b = /* @__PURE__ */ pn({
		_p: r,
		$id: e,
		$onAction: lR.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return cR;
			let i = lR(d, t, n.detached, () => a()), a = o.run(() => Kr(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, _R({}, c, n)));
			return i;
		},
		$dispose: v
	});
	r._s.set(e, b);
	let x = (r._a && r._a.runWithContext || dR)(() => r._e.run(() => (o = Je()).run(() => t({ action: y }))));
	for (let t in x) {
		let n = x[t];
		/* @__PURE__ */ Tn(n) && !vR(n) || /* @__PURE__ */ vn(n) ? a || (m && gR(n) && (/* @__PURE__ */ Tn(n) ? n.value = m[t] : ((n instanceof Set || n instanceof Map) && n.clear(), mR(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (x[t] = y(n, t), s.actions[t] = n);
	}
	return _R(b, x), _R(/* @__PURE__ */ P(b), x), Object.defineProperty(b, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				_R(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: b,
			app: r._a,
			pinia: r,
			options: s
		}));
		_R(b, t);
	}), m && a && n.hydrate && n.hydrate(b.$state, m), l = !0, u = !0, b;
}
function xR(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = Br();
		return n ||= o ? zr(qL, null) : null, n && KL(n), n = GL, n._s.has(e) || (i ? bR(e, t, r, n) : yR(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
function SR(e) {
	let t = /* @__PURE__ */ P(e), n = {};
	for (let r in t) {
		let i = t[r];
		i?.effect ? n[r] = L({
			get: () => e[r],
			set(t) {
				e[r] = t;
			}
		}) : (/* @__PURE__ */ Tn(i) || /* @__PURE__ */ vn(i)) && (n[r] = /* @__PURE__ */ zn(e, r));
	}
	return n;
}
// src/stores/app.ts
var CR = xR("app", () => {
	let e = /* @__PURE__ */ En(null), t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null);
	function a() {
		if (!e.value) throw Error("助手尚未启动完成");
		return e.value;
	}
	function o(t) {
		e.value = t;
	}
	async function s() {
		let e = await ib(a().db);
		return r.value = e, e;
	}
	async function c(e) {
		let t = Qy.parse({
			...await ib(a().db),
			...e
		});
		await a().db.setMeta("settings", t), r.value = t;
	}
	async function l() {
		let e = a(), [t, n] = await Promise.all([rb(e.db), ib(e.db)]);
		r.value = n, i.value = nb(t, n, e.now());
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
}), wR = xR("banners", () => {
	let e = /* @__PURE__ */ En([]), t = L(() => [...e.value].sort((e, t) => Number(!!t.first) - Number(!!e.first) || t.id - e.id)), n = /* @__PURE__ */ F(0), r = 1;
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
}), TR = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function ER(e) {
	if (typeof e != "object" || !e) return e;
	let t = /* @__PURE__ */ P(e);
	return Array.isArray(t) ? t.map(ER) : TR(t) ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, ER(t)])) : t;
}
function DR(e, t) {
	return OR(e, t);
}
function OR(e, t) {
	if (e === t || typeof e != "object" || !e) return e;
	if (/* @__PURE__ */ xn(e)) return ER(e);
	if (Array.isArray(e)) {
		let n = Array.isArray(t) ? t : [], r = n.length ? new Set(n) : null, i = null;
		for (let t = 0; t < e.length; t++) {
			let a = e[t];
			if (typeof a != "object" || !a || r?.has(a)) continue;
			let o = OR(a, n[t]);
			o !== a && ((i ??= [...e])[t] = o);
		}
		return i ?? e;
	}
	if (!TR(e)) return e;
	let n = typeof t == "object" && t ? t : {}, r = null;
	for (let t of Object.keys(e)) {
		let i = e[t], a = OR(i, n[t]);
		a !== i && ((r ??= { ...e })[t] = a);
	}
	return r ?? e;
}
// src/core/saves/last-words.ts
var kR = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function AR(e, t, n = [], r = []) {
	if (Object.is(e, t)) return r;
	if (Array.isArray(e) && Array.isArray(t)) t.forEach((t, i) => {
		i < e.length ? AR(e[i], t, [...n, i], r) : r.push({
			p: [...n, i],
			v: t
		});
	}), t.length < e.length && r.push({
		p: n,
		n: t.length
	});
	else if (kR(e) && kR(t)) {
		for (let [i, a] of Object.entries(t)) a !== void 0 && (i in e ? AR(e[i], a, [...n, i], r) : r.push({
			p: [...n, i],
			v: a
		}));
		for (let i of Object.keys(e)) t[i] === void 0 && e[i] !== void 0 && r.push({
			p: [...n, i],
			d: 1
		});
	} else r.push({
		p: n,
		v: t
	});
	return r;
}
function jR(e, t) {
	let n = (e, t, r) => {
		if (!t.length) return "n" in r ? Array.isArray(e) ? e.slice(0, r.n) : e : "v" in r ? r.v : e;
		let [i, ...a] = t;
		if (Array.isArray(e)) {
			let t = [...e];
			return t[Number(i)] = n(e[Number(i)], a, r), t;
		}
		let o = kR(e) ? e : {};
		if (!a.length && "d" in r) {
			let { [String(i)]: e, ...t } = o;
			return t;
		}
		return {
			...o,
			[i]: n(o[i], a, r)
		};
	};
	return t.reduce((e, t) => n(e, t.p, t), e);
}
var MR = (e) => `trpg-assistant:last-words:${e}`, NR = () => typeof localStorage > "u" ? null : localStorage;
function PR(e, t, n = NR()) {
	if (!n) return !1;
	try {
		let r = { bases: t.map((t) => ({
			at: t.updatedAt,
			changes: AR({
				...t,
				updatedAt: 0
			}, {
				...e,
				updatedAt: 0
			})
		})) };
		return n.setItem(MR(e.ownerKey), JSON.stringify(r)), !0;
	} catch (e) {
		return console.warn("[trpg-assistant] 关页面前的最后几处改动没记下来（多半是放不下）", e), !1;
	}
}
function FR(e, t = NR()) {
	t?.removeItem(MR(e));
}
function IR(e, t = NR()) {
	let n = t?.getItem(MR(e.ownerKey));
	if (!n) return null;
	try {
		let t = JSON.parse(n).bases.find((t) => t.at === e.updatedAt);
		if (t?.changes.length) return jR(e, t.changes);
	} catch (e) {
		console.warn("[trpg-assistant] 上次关页面前记的改动读不懂，不补", e);
	}
	return FR(e.ownerKey, t), null;
}
// src/stores/campaign.ts
var LR = 500, RR = 1e4, zR = xR("campaign", () => {
	let e = null, t, n, r = null, i = Promise.resolve(), s = /* @__PURE__ */ En(null), c = /* @__PURE__ */ En(null), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(0), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F("saved"), h = wR(), g = h.add(), _, v = !1, y = L(() => c.value !== null), b = /* @__PURE__ */ En(null), x = 0, S = 0;
	function C() {
		if (!e) throw Error("存档服务尚未初始化");
		return e;
	}
	function w() {
		if (l.value) throw new d("E_READ_ONLY", "插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。");
	}
	let T = null;
	function E(t, n) {
		t !== r && (j = t);
		let i = c.value;
		if (c.value = t, T &&= (clearTimeout(T), null), !t || n !== void 0) {
			p.value = n ?? !1;
			return;
		}
		let a = !i || i.ownerKey !== t.ownerKey || i.savedHash !== t.savedHash;
		a && !e?.backgroundSave ? p.value = EL(t) : (i?.data !== t.data || a) && (p.value = !0, T = setTimeout(async () => {
			T = null;
			try {
				if (r === t && e?.backgroundSave && !await oe() || c.value !== t) return;
				let n = await e?.backgroundSave?.(t.ownerKey, { kind: "dirty" });
				c.value === t && (p.value = n ?? EL(t));
			} catch (e) {
				console.warn("[trpg-assistant] 未能核对存档摘要", e);
			}
		}, a ? 0 : 400));
	}
	async function D() {
		let t = ++x, n = c.value?.currentSaveId, r = n && e ? await e.campaign.getSave(n) : null;
		t === x && (b.value = r);
	}
	async function O(t, n) {
		e = t, s.value = n, t.lock.onChange((e) => {
			l.value = e;
		}), t.lock.start(), l.value = t.lock.readOnly, ae(n ? await t.campaign.getWorkspace(n.ownerKey) : null), u.value = !0;
	}
	async function k(t) {
		let n = ++S;
		if (s.value?.ownerKey === t?.ownerKey) {
			s.value = t;
			return;
		}
		await A();
		let r = t && e ? await e.campaign.getWorkspace(t.ownerKey) : null;
		n === S && (s.value = t, ae(r), f.value++);
	}
	async function A() {
		for (t !== void 0 && (clearTimeout(t), t = void 0); n;) await n;
		let e = r;
		if (!e || l.value) return;
		let i = ie(e).then(() => {
			r === e && (r = null), se();
		}, (e) => {
			throw ce(e), e;
		});
		n = i;
		try {
			await i;
		} finally {
			n === i && (n = void 0);
		}
	}
	let ee = !1;
	function te(e) {
		ee = e, e && ne();
	}
	function ne() {
		t !== void 0 && (clearTimeout(t), t = void 0);
		let e = r;
		e && !l.value && (j && (N = PR(e, [j, ...M]) || N), ie(e).then(() => {
			r === e && (r = null), se();
		}, ce));
	}
	let j = null, M = [], re = 0, N = !1;
	async function ie(e) {
		let t = {
			...e,
			updatedAt: re = Math.max(Date.now(), re + 1)
		};
		M = [...M, t];
		try {
			await C().campaign.putWorkspace(t, t.updatedAt), j = t;
		} finally {
			M = M.filter((e) => e !== t);
		}
	}
	function ae(e) {
		let n = e && !l.value ? IR(e) : null;
		E(e), n && (N = !0, r = n, m.value = "pending", E(n), t = setTimeout(() => void oe(), 0));
	}
	let oe = () => A().then(() => !0, () => !1);
	function se() {
		clearTimeout(_), m.value = r ? "pending" : "saved", N && !r && s.value && (FR(s.value.ownerKey), N = !1), v = !1, h.remove(g);
	}
	function ce(e) {
		if (console.error("[trpg-assistant] 写入工作副本失败", e), m.value = "failed", clearTimeout(_), _ = setTimeout(() => {
			oe();
		}, RR), v) return;
		let t = a(e) ? o : e?.name === "DataCloneError" ? "有一处内容浏览器存不了" : "浏览器没让写";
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
					oe();
				}
			}],
			dismiss: () => {
				v = !0, h.remove(g);
			}
		});
	}
	function le(e) {
		if (w(), !c.value) throw new d("E_NO_WORKSPACE", "还没有当前战役");
		let n = c.value.data;
		r = {
			...c.value,
			data: DR(e(n), n)
		}, m.value === "saved" && (m.value = "pending"), v = !1, E(r), ee ? ne() : (t !== void 0 && clearTimeout(t), t = setTimeout(() => void oe(), LR));
	}
	async function ue(e) {
		if (w(), !s.value) throw new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await A();
		let t = await C().campaign.startNewCampaign({
			...s.value,
			...e
		});
		return E(t.workspace, !1), f.value++, t.save;
	}
	async function de(e) {
		if (w(), !s.value) throw new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await A();
		let t = await e(C());
		return E(t.workspace, !1), f.value++, {
			save: t.save,
			finished: t.finished
		};
	}
	async function fe() {
		return w(), s.value ? ge(async (e) => {
			let t = C();
			return {
				...c.value?.data.kernel ? await t.backend.kernelSave.save(e) : await t.campaign.saveCurrent(e),
				clean: !0
			};
		}).then((e) => e.changed) : Promise.resolve(!1);
	}
	async function pe(e) {
		if (w(), !s.value) throw new d("E_NO_WORKSPACE", "还没有当前战役");
		await A();
		let t = await C().campaign.branch(s.value.ownerKey, e);
		return E(t.workspace), t.save;
	}
	async function me(e, t = {}) {
		if (w(), !s.value) throw new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await A(), E(await C().campaign.loadSave(s.value, e, t)), f.value++;
	}
	async function he(e) {
		if (!s.value) throw new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return await A(), e(C(), s.value.ownerKey);
	}
	function ge(e) {
		if (!s.value) return Promise.reject(new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天"));
		let t = s.value.ownerKey, n = f.value;
		v = !1;
		let a = i.then(async () => {
			if (await A(), f.value !== n) throw new d("E_REVISION_CONFLICT", "战役已切换，请重试");
			let i;
			try {
				let n = await e(t);
				return n && typeof n == "object" && "workspace" in n && (i = n), n;
			} finally {
				if (f.value === n && !r) {
					let e = i?.workspace?.ownerKey === t ? i.workspace : await C().campaign.getWorkspace(t);
					f.value === n && !r && E(e, !i?.clean && void 0);
				}
			}
		});
		return i = a.then(() => void 0, () => void 0), a;
	}
	async function _e(e) {
		if (w(), !s.value) throw new d("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return ge((t) => e(C(), t));
	}
	return {
		owner: s,
		workspace: c,
		contextVersion: f,
		readOnly: l,
		ready: u,
		dirty: p,
		diskState: m,
		hasCampaign: y,
		currentSave: b,
		mutate: _e,
		setAway: te,
		backendWrite: ge,
		inspect: he,
		init: O,
		switchOwner: k,
		refreshCurrentSave: D,
		flush: A,
		updateData: le,
		startNew: ue,
		startWith: de,
		save: fe,
		branch: pe,
		load: me
	};
}), BR = {
	success: 4e3,
	info: 4e3,
	undo: 6e3,
	error: 8e3,
	status: 6e3
}, VR = xR("toast", () => {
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
		return i(s, c ?? BR[t]), s;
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
}), HR = xR("libnotice", () => {
	let e = /* @__PURE__ */ En([]);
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
}), UR = xR("updates", () => {
	let e = /* @__PURE__ */ F(!1), t = /* @__PURE__ */ En([]), n = /* @__PURE__ */ En([]), r = L(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = L(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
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
		let c = HR(), u = c.notices.find((e) => e.key === "update:available");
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
}), WR = [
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
], GR = (e) => {
	let t = WR.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, KR = {
	zh: "中",
	en: "英"
}, qR = (e) => i.find((t) => t.id === e);
function JR(e) {
	let t = qR(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var YR = (e) => e.replace(/（(中文|英文)）$/, "");
function XR(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = JR(r), i = {
			lang: KR[qR(r.set)?.lang ?? ""] ?? "",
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
			label: YR(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var ZR = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, QR = (e) => ZR[e];
function $R(e, t = []) {
	let n = i.find((t) => t.id === e)?.lang, r = n === "zh" ? "（中文）" : n === "en" ? "（英文）" : "";
	return t.length ? `${t[0]}${t.length > 1 ? `等 ${t.length} 本` : ""}${r}` : `整套官方资料${r}`;
}
function ez(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function tz(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? $R(i.set, ez(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = qR(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = GR(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / WR.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : WR[u].label,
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
var nz = xR("downloads", () => {
	let e = /* @__PURE__ */ En([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, s, c = /* @__PURE__ */ En(/* @__PURE__ */ new Set());
	async function l(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (c.value = /* @__PURE__ */ new Set([...c.value, o]), n.reported);
		}), v(o, r, a);
		let s = await e.wait(o);
		return x(), s;
	}
	let u = L(() => tz(e.value, t)), d = L(() => XR(u.value.filter((e) => e.status === "running"))), f = L(() => u.value.filter((e) => e.status === "failed" && !c.value.has(e.taskId))), p = L(() => d.value.length), m = L(() => {
		let e = d.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), h = L(() => d.value.length ? d.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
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
			e && (UR().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, VR().success("资料已就绪"), clearTimeout(s), s = setTimeout(() => {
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
}), rz = (e) => !!e && typeof e == "object" && !Array.isArray(e), iz = xR("rel-people", () => {
	let e = zR(), t = () => e.workspace?.data.kernel?.actors ?? [], n = () => rz(e.workspace?.data.map) ? e.workspace.data.map : {}, r = L(() => `${e.owner?.ownerKey ?? ""}|${e.workspace?.currentSaveId ?? ""}`), i = (e, t) => {
		let n = t.kind === "actor" || t.kind === "item" ? e.find((e) => e.id === t.actor) : void 0;
		return !n || t.kind !== "item" ? !!n : n.doc ? (n.doc.items ?? []).some((e) => e._id === t.item) : !(n.state?.itemRemoved ?? []).includes(t.item);
	};
	function a(e) {
		let t = n(), r = [...QT(t.noteLinks).map((e) => e.holder), ...nE(t.relLinks).flatMap((e) => [e.holder, ...e.type === "entity" ? [e.to] : []])];
		return [...new Map(r.filter((t) => (t.kind === "actor" || t.kind === "item") && e.has(t.actor)).map((e) => [JSON.stringify(e), e])).values()];
	}
	let o = [];
	function s(s, c = {}) {
		let l = r.value, u = t(), d = a(new Set(s)).filter((e) => i(u, e));
		return () => {
			let a = t(), s = d.filter((e) => !i(a, e));
			if (!s.length || r.value !== l) return;
			let u = n(), f = qI(u, u, UI(u, u, s), c);
			f.patch && (e.updateData((e) => ({
				...e,
				map: f.map
			})), o.push({
				at: l,
				refs: s,
				patch: f.patch
			}));
		};
	}
	return Kr(() => e.workspace?.data.kernel, () => {
		for (let a = o.length - 1; a >= 0; a--) {
			let s = o[a], c = t();
			s.at === r.value && !e.readOnly && s.refs.every((e) => i(c, e)) && (o.splice(a, 1), e.updateData((e) => ({
				...e,
				map: JI(n(), s.patch, "before")
			})));
		}
	}), { before: s };
}), az = {
	home: "首页",
	people: "人物",
	map: "地图",
	settings: "设置",
	library: "库"
}, oz = xR("ui", () => {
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
}), sz = xR("modal", () => {
	let e = /* @__PURE__ */ En([{
		id: 0,
		stack: [],
		owner: null
	}]), t = 0, n = () => e.value[e.value.length - 1], r = (t) => {
		e.value = [...e.value.slice(0, -1), {
			...n(),
			...t
		}];
	}, i = L({
		get: () => n().stack,
		set: (e) => r({ stack: e })
	}), a = /* @__PURE__ */ En("forward"), o = oz(), s = L({
		get: () => n().owner,
		set: (e) => r({ owner: e })
	}), c = /* @__PURE__ */ En(null);
	function l() {
		c.value = o.page, e.value = [...e.value, {
			id: ++t,
			stack: [],
			owner: null
		}];
	}
	function u(t = !0) {
		if (e.value.length < 2) return;
		_(), e.value = e.value.slice(0, -1);
		let n = c.value;
		t && n && o.go(n), c.value = null;
	}
	let d = L(() => i.value.length > 0), f = L(() => i.value[i.value.length - 1]), p = L(() => i.value.length), m = L(() => i.value[0]?.variant ?? "dialog"), h = L(() => i.value.length > 0 && (s.value === null || s.value === o.page));
	function g(e) {
		e?.onLeave?.();
	}
	function _() {
		let e = [...i.value].reverse();
		i.value = [], s.value = null;
		for (let t of e) g(t);
	}
	function v(e) {
		h.value ? w(e) : C(e, o.page);
	}
	let y = (e, t) => [...e].reverse().some((e) => e.canLeave?.(t) === !1);
	function b(e) {
		C(e, null);
	}
	let x = null;
	function S(e, t) {
		if (h.value) return y(e, t);
		let n = o.page, r = s.value, i = x = [], a;
		try {
			a = y(e, () => {
				o.page !== n && o.go(n), t();
			});
		} finally {
			x = null;
		}
		if (!a) return !1;
		r && o.page !== r && o.go(r);
		for (let e of i) h.value ? w(e) : g(e);
		return !0;
	}
	function C(e, t) {
		if (x) x.push(e);
		else {
			if (i.value.length) {
				if (S(i.value, () => C(e, t))) return;
				_();
			}
			a.value = "forward", s.value = t, i.value = [e];
		}
	}
	function w(e) {
		x ? x.push(e) : h.value ? (a.value = "forward", i.value = [...i.value, e]) : C(e, o.page);
	}
	function T(e) {
		if (!h.value) {
			C(e, o.page);
			return;
		}
		let t = i.value[i.value.length - 1];
		a.value = "forward", i.value = [...i.value.slice(0, -1), e], g(t);
	}
	function E() {
		if (y(i.value.slice(-1), E)) return;
		if (i.value.length <= 1) {
			_();
			return;
		}
		a.value = "back";
		let e = i.value[i.value.length - 1];
		i.value = i.value.slice(0, -1), g(e);
	}
	function D() {
		for (; i.value.length > 1;) {
			let e = i.value.length;
			if (E(), i.value.length === e) break;
		}
	}
	function O() {
		i.value.length > 1 ? E() : k();
	}
	function k(e = !1, t = () => void k(e)) {
		return i.value.length ? !e && i.value[0].guard && i.value[0].guard() === !1 || S(e ? i.value.slice(0, -1) : i.value, t) ? !1 : (_(), !0) : !0;
	}
	function A(e, t = !1) {
		k(t, () => A(e, t)) && e();
	}
	function ee() {
		let e = f.value;
		e && e.key.startsWith("confirm:") && i.value.length > 1 ? E() : e && e.key.startsWith("confirm:") ? k(!0) : k();
	}
	function te() {
		i.value.length > 1 ? E() : ee();
	}
	function ne(e, t) {
		i.value = i.value.map((n) => n.key === e ? {
			...n,
			title: t
		} : n);
	}
	function j(e) {
		let t = i.value[i.value.length - 1];
		t && t.height !== e && (i.value = [...i.value.slice(0, -1), {
			...t,
			height: e
		}]);
	}
	return {
		layers: e,
		kept: c,
		shelve: l,
		unshelve: u,
		stack: i,
		direction: a,
		isOpen: d,
		visible: h,
		top: f,
		depth: p,
		variant: m,
		open: v,
		openApp: b,
		push: w,
		replace: T,
		pop: E,
		popToRoot: D,
		done: O,
		close: k,
		closeThen: A,
		requestClose: ee,
		escape: te,
		setTitle: ne,
		setTopHeight: j
	};
});
// src/ui/kit/choice.ts
function cz(e, t) {
	let n = sz();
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
var lz = {
	class: "trpg-confirm",
	"data-testid": "confirm-page"
}, uz = { class: "trpg-confirm__message" }, dz = {
	key: 0,
	class: "trpg-confirm__scroll",
	"data-testid": "confirm-details",
	tabindex: "0"
}, fz = {
	key: 0,
	class: "trpg-confirm__details"
}, pz = ["data-tone"], mz = { class: "trpg-confirm__h" }, hz = { class: "trpg-confirm__details" }, gz = { class: "trpg-confirm__actions" }, _z = ["data-autofocus"], vz = ["data-autofocus"], yz = /* @__PURE__ */ Ti({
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
		return (e, n) => (I(), zs("div", lz, [
			Ks("p", uz, He(t.message), 1),
			t.details?.length || t.sections?.length ? (I(), zs("div", dz, [t.details?.length ? (I(), zs("ul", fz, [(I(!0), zs(ks, null, Fa(t.details, (e) => (I(), zs("li", { key: e }, He(e), 1))), 128))])) : $s("", !0), (I(!0), zs(ks, null, Fa(t.sections, (e) => (I(), zs("section", {
				key: e.title,
				class: "trpg-confirm__section",
				"data-tone": e.tone ?? "info"
			}, [Ks("h4", mz, [Zs(He(e.title), 1), Ks("small", null, He(e.items.length), 1)]), Ks("ul", hz, [(I(!0), zs(ks, null, Fa(e.items, (e, t) => (I(), zs("li", { key: t }, He(e), 1))), 128))])], 8, pz))), 128))])) : $s("", !0),
			Ks("div", gz, [Ks("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": t.danger ? "" : void 0,
				onClick: n[0] ||= (e) => t.onAnswer(!1)
			}, He(t.cancelLabel ?? "取消"), 9, _z), Ks("button", {
				class: je(["trpg-btn", t.danger ? "trpg-btn--danger" : "trpg-btn--primary"]),
				type: "button",
				"data-autofocus": t.danger ? void 0 : "",
				onClick: n[1] ||= (e) => t.onAnswer(!0)
			}, He(t.confirmLabel), 11, vz)])
		]));
	}
}), bz = 0;
function xz(e) {
	return cz({
		key: `confirm:${++bz}`,
		title: e.title,
		component: Sn(yz),
		props: (t) => ({
			...e,
			onAnswer: t
		})
	}, !1);
}
// src/stores/libview.ts
var Sz = xR("library", () => {
	let e = /* @__PURE__ */ En(null), n = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ En(null), o = /* @__PURE__ */ En([]), s = (e) => i.find((t) => t.kind === "brew" && t.codeSet === e)?.id ?? null, c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ En(null), u = /* @__PURE__ */ F(null), d = 0;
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
	async function g(r, i) {
		let s = ++h;
		p.value = !0, m.value = null;
		try {
			let l = r.backend.kernelSave, u = null;
			i && await l.read(i) && (u = await l.libraryOf(i));
			let d = u ?? t(r.rules.list()[0]?.id ?? "dnd5e2014", db[0]), f = await Lz().prioritize(() => r.backend.library.scoped.shelf(d, void 0, { allDownloads: !0 })), p = !await r.backend.library.service.officialInstalled(d.codeSet);
			if (s !== h) return;
			c.value = p, n.value = !!u, e.value = d, a.value = f, o.value = f.minePacks;
		} catch (e) {
			s === h && (m.value = e instanceof Error ? e.message : String(e)), console.error("[trpg-assistant] 读取书架失败", e);
		} finally {
			s === h && (p.value = !1);
		}
	}
	function _(e) {
		let t = zR();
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
		bound: n,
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
}), Cz = 8e3, wz = 15e3, Tz = (e) => {
	let t = oz(e);
	return t.windowOpen && t.page === "library";
};
function Ez(e, t) {
	return e() ? new Promise((n) => {
		let r = null, i = t ? setTimeout(() => {
			r?.(), n();
		}, t) : null;
		r = Kr(e, (e) => {
			e || (i && clearTimeout(i), r?.(), n());
		});
	}) : Promise.resolve();
}
var Dz = () => new Promise((e) => {
	let t = globalThis.requestIdleCallback;
	t ? t(() => e(), { timeout: 500 }) : setTimeout(e, 30);
});
async function Oz(e) {
	let t = Sz(e), n = () => Tz(e) && (t.loading || !t.shelf);
	n() && (await Ez(n, Cz), await Dz());
}
var kz = 0;
async function Az(e) {
	if (!Tz(e)) {
		kz = 0;
		return;
	}
	kz ||= Date.now() + wz;
	let t = kz - Date.now();
	t > 0 && await Ez(() => Tz(e), t), Tz(e) || (kz = 0), await Dz();
}
// src/stores/roster.ts
var jz = [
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
], Mz = [{
	id: "manual",
	label: "手动"
}, {
	id: "name",
	label: "名字"
}], Nz = (e) => e.category, Pz = (e) => e.adjustments.trashed === !0, Fz = (e) => e.adjustments.pinned === !0, Iz = (e) => Array.isArray(e.adjustments.tags) ? e.adjustments.tags.map(String) : [], Lz = xR("people", () => {
	let e = CR(), t = zR(), n = VR(), r = oz(), i = /* @__PURE__ */ En([]), a = /* @__PURE__ */ En(null), o = /* @__PURE__ */ En({}), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F("party"), u = /* @__PURE__ */ F("manual"), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F([]), m = 0, h = 0, g, _ = Promise.resolve(), v = _, y = null, b = null, x = null, S = /* @__PURE__ */ new Set(), C = () => t.owner?.ownerKey ?? null, w = () => e.svc().backend.people, T = () => e.svc().backend.views, E = (e) => e instanceof Error ? e.message : String(e);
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
				let r = new Set(le.value.map((e) => e.id)), s = [...t.filter((e) => r.has(e.id)), ...t.filter((e) => !r.has(e.id))], c = s.filter((e) => r.has(e.id)).length;
				for (let [t, { id: r }] of s.entries()) {
					for (t === c && c > 0 && c < s.length && n === m && await M(), await new Promise((e) => setTimeout(e, 0)); n === m && (x || S.size);) await Promise.allSettled(x ? [x, ...S] : [...S]);
					if (n !== m || (await Az(), n !== m)) return;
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
				n === m && await M();
			} catch (e) {
				n === m && (c.value = E(e));
			} finally {
				n === m && (s.value = !1, y = null);
			}
		})(), y;
	}
	async function A() {
		if (y) return y;
		if (!i.value.length) return k();
		await M();
	}
	async function ee(e) {
		let t = e();
		S.add(t);
		try {
			return await t;
		} finally {
			S.delete(t);
		}
	}
	async function te() {
		for (; x || S.size;) await Promise.allSettled(x ? [x, ...S] : [...S]);
	}
	async function ne() {
		let e = m;
		if (await _, e !== m) throw Error("战役已切换，请重试");
	}
	async function j(e) {
		let t = C(), n = m;
		if (await _, !t || n !== m) throw Error("战役已切换，请重新打开人物");
		if (o.value[e]?.status === "complete") return;
		let r = await w().load(t, [e]);
		if (n !== m) throw Error("战役已切换，请重新打开人物");
		if (O(r), r[0]?.status !== "complete") throw Error(r[0]?.error ?? "人物资料尚未就绪");
	}
	async function M() {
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
	async function re() {
		if (y) return y;
		g !== t.workspace && await M();
	}
	let N = L(() => i.value.filter((e) => !Pz(e))), ie = L(() => i.value.filter(Pz)), ae = L(() => ({
		all: N.value.length,
		trash: ie.value.length,
		...Object.fromEntries(jz.map((e) => [e.id, N.value.filter((t) => Nz(t) === e.id).length]))
	})), oe = (e, t) => !t || [
		e.name,
		e.race ?? "",
		e.background ?? "",
		...e.classes.map((e) => e.name),
		...Iz(e)
	].some((e) => e.toLowerCase().includes(t)), se = (e) => {
		let t = u.value === "name" ? [...e].sort((e, t) => e.name.localeCompare(t.name, "zh")) : e;
		return [...t.filter(Fz), ...t.filter((e) => !Fz(e))];
	}, ce = (e) => se(N.value.filter((t) => Nz(t) === e)), le = L(() => {
		let e = d.value.trim().toLowerCase();
		if (l.value === "trash") return se(ie.value.filter((t) => oe(t, e)));
		let t = N.value.filter((t) => oe(t, e));
		return se(l.value === "all" ? t : t.filter((e) => Nz(e) === l.value));
	}), ue = L(() => {
		let e = d.value.trim().toLowerCase();
		return !e || l.value === "all" || l.value === "trash" || le.value.length ? null : jz.map((t) => ({
			...t,
			n: N.value.filter((n) => Nz(n) === t.id && oe(n, e)).length
		})).find((e) => e.id !== l.value && e.n > 0) ?? null;
	});
	function de(e) {
		l.value = e, p.value = [];
	}
	function fe(e = !f.value) {
		f.value = e, p.value = [];
	}
	function pe(e) {
		p.value = p.value.includes(e) ? p.value.filter((t) => t !== e) : [...p.value, e];
	}
	let me = () => {
		p.value = le.value.map((e) => e.id);
	};
	async function he(e) {
		if (C()) {
			try {
				await ge(async (t) => {
					for (let n = 0; n < e; n++) await w().undo(t);
				});
			} catch (e) {
				n.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`);
			}
			await M();
		}
	}
	async function ge(e) {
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
	async function _e(e, r, i, a = !0) {
		if (!C()) return !1;
		if (t.readOnly) return n.error("插件在另一个窗口里已打开，这个窗口只能查看"), !1;
		try {
			await ge(i);
		} catch (t) {
			return n.error(`${e}失败：${t instanceof Error ? t.message : String(t)}`), await M(), !1;
		}
		return a && await M(), n.undoable(e, () => he(r)), !0;
	}
	let ve = (e) => e.length === 1 ? `「${i.value.find((t) => t.id === e[0])?.name ?? ""}」` : `${e.length} 个人物`, ye = (e, t) => _e(`已把${ve(e)}移到${jz.find((e) => e.id === t)?.label}`, 1, async (n) => {
		await w().adjust(n, e, { category: t });
	}), be = (e, t) => _e(`${t ? "已置顶" : "已取消置顶"}${ve(e)}`, 1, async (n) => {
		await w().adjust(n, e, { pinned: t ? !0 : null });
	}), xe = (e, t) => _e(`${t ? "已删除" : "已恢复"}${ve(e)}${t ? "（可在回收站找回）" : ""}`, 1, async (n) => {
		await w().adjust(n, e, { trashed: t ? !0 : null });
	}), Se = (e, t) => _e(e, 1, t);
	async function Ce(e) {
		let t = "", r = 0, i = await _e(`已复制${ve(e)}`, e.length, async (n) => {
			for (let i of e) {
				let e = await w().copy(n, i);
				e.kernel ? r++ : t = e.result.error ?? "资料不全，建不出这个人物";
			}
			if (!r) throw Error(t);
		});
		return i && t && n.error(`有人物没复制成功：${t}`), i;
	}
	let we = /* @__PURE__ */ En(null);
	async function Te(e, t, n, r) {
		let i = await _e(`已加入 ${t} ×${n}`, 1, async (t) => {
			let i = await w().fromTemplate(t, e, n, { category: r });
			if (!i.kernel) throw Error(i.made.error ?? "资料不全，建不出这个人物");
		});
		return i && (we.value = {
			label: t,
			count: n
		}), i;
	}
	async function Ee() {
		we.value = null, await he(1);
	}
	async function De(e, t) {
		let n = null, r = m;
		return await _e(`已新建 ${e}`, 1, async (a) => {
			let o = await w().build(a, {
				name: e,
				items: []
			}, { category: t });
			if (!o.kernel || !o.built.id) throw Error(o.built.error ?? "空白人物没建出来");
			if (r !== m) return;
			n = o.built.id;
			let s = o.kernel.actors.find((e) => e.id === n);
			s && (h++, i.value = [...i.value.filter((e) => e.id !== n), ...RL([s])], O([{
				id: n,
				name: s.name,
				status: "complete"
			}]));
		}, !1) ? n : null;
	}
	async function Oe(e, t = {}) {
		if (!await xz({
			title: "彻底删除",
			message: `彻底删除${ve(e)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`,
			confirmLabel: "彻底删除",
			danger: !0
		})) return !1;
		let n = iz().before(e, t), r = await _e(`已彻底删除${ve(e)}`, 1, async (t) => {
			await w().purge(t, e), p.value = [];
		});
		return r && n(), r;
	}
	function ke(e, t) {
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
		patchAdjustments: ke,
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
		visible: le,
		peersOf: ce,
		counts: ae,
		elsewhere: ue,
		trash: ie,
		lastAdded: we,
		addFromTemplate: Te,
		addBlank: De,
		undoAdded: Ee,
		start: D,
		load: k,
		loadActor: j,
		prioritize: ee,
		whenIdle: te,
		waitForContext: ne,
		ensure: A,
		refresh: M,
		backToList: re,
		setView: de,
		toggleSelecting: fe,
		toggle: pe,
		selectAllVisible: me,
		move: ye,
		pin: be,
		trashed: xe,
		copy: Ce,
		purge: Oe,
		commitGroup: Se
	};
}), Rz = {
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
	"dots-six": "<path d=\"M72,92A12,12,0,1,1,60,80,12,12,0,0,1,72,92Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,128,80Zm68,24a12,12,0,1,0-12-12A12,12,0,0,0,196,104ZM60,152a12,12,0,1,0,12,12A12,12,0,0,0,60,152Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,128,152Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,196,152Z\"/>",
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
	"list-magnifying-glass": "<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64Zm8,72h72a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16Zm88,48H40a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16Zm109.66,13.66a8,8,0,0,1-11.32,0L206,177.36A40,40,0,1,1,217.36,166l20.3,20.3A8,8,0,0,1,237.66,197.66ZM184,168a24,24,0,1,0-24-24A24,24,0,0,0,184,168Z\"/>",
	"text-underline": "<path d=\"M200,224a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H192A8,8,0,0,1,200,224Zm-72-24a64.07,64.07,0,0,0,64-64V56a8,8,0,0,0-16,0v80a48,48,0,0,1-96,0V56a8,8,0,0,0-16,0v80A64.07,64.07,0,0,0,128,200Z\"/>",
	"text-strikethrough": "<path d=\"M224,128a8,8,0,0,1-8,8H175.93c9.19,7.11,16.07,17.2,16.07,32,0,13.34-7,25.7-19.75,34.79C160.33,211.31,144.61,216,128,216s-32.33-4.69-44.25-13.21C71,193.7,64,181.34,64,168a8,8,0,0,1,16,0c0,17.35,22,32,48,32s48-14.65,48-32c0-14.85-10.54-23.58-38.77-32H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM76.33,104a8,8,0,0,0,7.61-10.49A17.3,17.3,0,0,1,83.11,88c0-18.24,19.3-32,44.89-32,18.84,0,34.16,7.42,41,19.85a8,8,0,0,0,14-7.7C173.33,50.52,152.77,40,128,40,93.29,40,67.11,60.63,67.11,88a33.73,33.73,0,0,0,1.62,10.49A8,8,0,0,0,76.33,104Z\"/>",
	"arrow-u-up-left": "<path d=\"M232,144a64.07,64.07,0,0,1-64,64H80a8,8,0,0,1,0-16h88a48,48,0,0,0,0-96H51.31l34.35,34.34a8,8,0,0,1-11.32,11.32l-48-48a8,8,0,0,1,0-11.32l48-48A8,8,0,0,1,85.66,45.66L51.31,80H168A64.07,64.07,0,0,1,232,144Z\"/>",
	"arrow-u-up-right": "<path d=\"M170.34,130.34,204.69,96H88a48,48,0,0,0,0,96h88a8,8,0,0,1,0,16H88A64,64,0,0,1,88,80H204.69L170.34,45.66a8,8,0,0,1,11.32-11.32l48,48a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32-11.32Z\"/>",
	quotes: "<path d=\"M100,56H40A16,16,0,0,0,24,72v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,100,56Zm0,80H40V72h60ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Zm0,80H156V72h60Z\"/>",
	"list-numbers": "<path d=\"M224,128a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM104,72H216a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16ZM216,184H104a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM43.58,55.16,48,52.94V104a8,8,0,0,0,16,0V40a8,8,0,0,0-11.58-7.16l-16,8a8,8,0,0,0,7.16,14.32ZM79.77,156.72a23.73,23.73,0,0,0-9.6-15.95,24.86,24.86,0,0,0-34.11,4.7,23.63,23.63,0,0,0-3.57,6.46,8,8,0,1,0,15,5.47,7.84,7.84,0,0,1,1.18-2.13,8.76,8.76,0,0,1,12-1.59A7.91,7.91,0,0,1,63.93,159a7.64,7.64,0,0,1-1.57,5.78,1,1,0,0,0-.08.11L33.59,203.21A8,8,0,0,0,40,216H72a8,8,0,0,0,0-16H56l19.08-25.53A23.47,23.47,0,0,0,79.77,156.72Z\"/>",
	"list-checks": "<path d=\"M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"/>",
	sword: "<path d=\"M216,32H152a8,8,0,0,0-6.34,3.12l-64,83.21L72,108.69a16,16,0,0,0-22.64,0l-12.69,12.7a16,16,0,0,0,0,22.63l20,20-28,28a16,16,0,0,0,0,22.63l12.69,12.68a16,16,0,0,0,22.62,0l28-28,20,20a16,16,0,0,0,22.64,0l12.69-12.7a16,16,0,0,0,0-22.63l-9.64-9.64,83.21-64A8,8,0,0,0,224,104V40A8,8,0,0,0,216,32ZM52.69,216,40,203.32l28-28L80.68,188Zm70.61-8L48,132.71,60.7,120,136,195.31ZM208,100.06l-81.74,62.88L115.32,152l50.34-50.34a8,8,0,0,0-11.32-11.31L104,140.68,93.07,129.74,155.94,48H208Z\"/>",
	target: "<path d=\"M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z\"/>",
	timer: "<path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"/>",
	percent: "<path d=\"M205.66,61.64l-144,144a8,8,0,0,1-11.32-11.32l144-144a8,8,0,0,1,11.32,11.31ZM50.54,101.44a36,36,0,0,1,50.92-50.91h0a36,36,0,0,1-50.92,50.91ZM56,76A20,20,0,1,0,90.14,61.84h0A20,20,0,0,0,56,76ZM216,180a36,36,0,1,1-10.54-25.46h0A35.76,35.76,0,0,1,216,180Zm-16,0a20,20,0,1,0-5.86,14.14A19.87,19.87,0,0,0,200,180Z\"/>",
	note: "<path d=\"M88,96a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H96A8,8,0,0,1,88,96Zm8,40h64a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16Zm32,16H96a8,8,0,0,0,0,16h32a8,8,0,0,0,0-16ZM224,48V156.69A15.86,15.86,0,0,1,219.31,168L168,219.31A15.86,15.86,0,0,1,156.69,224H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM48,208H152V160a8,8,0,0,1,8-8h48V48H48Zm120-40v28.7L196.69,168Z\"/>",
	rows: "<path d=\"M208,136H48a16,16,0,0,0-16,16v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,56H48V152H208v40Zm0-144H48A16,16,0,0,0,32,64v40a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V64A16,16,0,0,0,208,48Zm0,56H48V64H208v40Z\"/>",
	columns: "<path d=\"M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z\"/>",
	"text-align-left": "<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64Zm8,48H168a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16Zm176,24H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm-48,40H40a8,8,0,0,0,0,16H168a8,8,0,0,0,0-16Z\"/>",
	"text-align-center": "<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64ZM64,96a8,8,0,0,0,0,16H192a8,8,0,0,0,0-16Zm152,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm-24,40H64a8,8,0,0,0,0,16H192a8,8,0,0,0,0-16Z\"/>",
	"text-align-right": "<path d=\"M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64ZM216,96H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm0,40H88a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"/>",
	"text-t": "<path d=\"M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\"/>",
	keyboard: "<path d=\"M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48Zm0,144H32V64H224V192Zm-16-64a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H200A8,8,0,0,1,208,128Zm0-32a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H200A8,8,0,0,1,208,96ZM72,160a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16h8A8,8,0,0,1,72,160Zm96,0a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,160Zm40,0a8,8,0,0,1-8,8h-8a8,8,0,0,1,0-16h8A8,8,0,0,1,208,160Z\"/>",
	eraser: "<path d=\"M225,80.4,183.6,39a24,24,0,0,0-33.94,0L31,157.66a24,24,0,0,0,0,33.94l30.06,30.06A8,8,0,0,0,66.74,224H216a8,8,0,0,0,0-16h-84.7L225,114.34A24,24,0,0,0,225,80.4ZM108.68,208H70.05L42.33,180.28a8,8,0,0,1,0-11.31L96,115.31,148.69,168Zm105-105L160,156.69,107.31,104,161,50.34a8,8,0,0,1,11.32,0l41.38,41.38a8,8,0,0,1,0,11.31Z\"/>",
	"seal-check": "<path d=\"M225.86,102.82c-3.77-3.94-7.67-8-9.14-11.57-1.36-3.27-1.44-8.69-1.52-13.94-.15-9.76-.31-20.82-8-28.51s-18.75-7.85-28.51-8c-5.25-.08-10.67-.16-13.94-1.52-3.56-1.47-7.63-5.37-11.57-9.14C146.28,23.51,138.44,16,128,16s-18.27,7.51-25.18,14.14c-3.94,3.77-8,7.67-11.57,9.14C88,40.64,82.56,40.72,77.31,40.8c-9.76.15-20.82.31-28.51,8S41,67.55,40.8,77.31c-.08,5.25-.16,10.67-1.52,13.94-1.47,3.56-5.37,7.63-9.14,11.57C23.51,109.72,16,117.56,16,128s7.51,18.27,14.14,25.18c3.77,3.94,7.67,8,9.14,11.57,1.36,3.27,1.44,8.69,1.52,13.94.15,9.76.31,20.82,8,28.51s18.75,7.85,28.51,8c5.25.08,10.67.16,13.94,1.52,3.56,1.47,7.63,5.37,11.57,9.14C109.72,232.49,117.56,240,128,240s18.27-7.51,25.18-14.14c3.94-3.77,8-7.67,11.57-9.14,3.27-1.36,8.69-1.44,13.94-1.52,9.76-.15,20.82-.31,28.51-8s7.85-18.75,8-28.51c.08-5.25.16-10.67,1.52-13.94,1.47-3.56,5.37-7.63,9.14-11.57C232.49,146.28,240,138.44,240,128S232.49,109.73,225.86,102.82Zm-11.55,39.29c-4.79,5-9.75,10.17-12.38,16.52-2.52,6.1-2.63,13.07-2.73,19.82-.1,7-.21,14.33-3.32,17.43s-10.39,3.22-17.43,3.32c-6.75.1-13.72.21-19.82,2.73-6.35,2.63-11.52,7.59-16.52,12.38S132,224,128,224s-9.15-4.92-14.11-9.69-10.17-9.75-16.52-12.38c-6.1-2.52-13.07-2.63-19.82-2.73-7-.1-14.33-.21-17.43-3.32s-3.22-10.39-3.32-17.43c-.1-6.75-.21-13.72-2.73-19.82-2.63-6.35-7.59-11.52-12.38-16.52S32,132,32,128s4.92-9.15,9.69-14.11,9.75-10.17,12.38-16.52c2.52-6.1,2.63-13.07,2.73-19.82.1-7,.21-14.33,3.32-17.43S70.51,56.9,77.55,56.8c6.75-.1,13.72-.21,19.82-2.73,6.35-2.63,11.52-7.59,16.52-12.38S124,32,128,32s9.15,4.92,14.11,9.69,10.17,9.75,16.52,12.38c6.1,2.52,13.07,2.63,19.82,2.73,7,.1,14.33.21,17.43,3.32s3.22,10.39,3.32,17.43c.1,6.75.21,13.72,2.73,19.82,2.63,6.35,7.59,11.52,12.38,16.52S224,124,224,128,219.08,137.15,214.31,142.11ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z\"/>",
	"link-break": "<path d=\"M198.63,57.37a32,32,0,0,0-45.19-.06L141.79,69.52a8,8,0,0,1-11.58-11l11.72-12.29a1.59,1.59,0,0,1,.13-.13,48,48,0,0,1,67.88,67.88,1.59,1.59,0,0,1-.13.13l-12.29,11.72a8,8,0,0,1-11-11.58l12.21-11.65A32,32,0,0,0,198.63,57.37ZM114.21,186.48l-11.65,12.21a32,32,0,0,1-45.25-45.25l12.21-11.65a8,8,0,0,0-11-11.58L46.19,141.93a1.59,1.59,0,0,0-.13.13,48,48,0,0,0,67.88,67.88,1.59,1.59,0,0,0,.13-.13l11.72-12.29a8,8,0,1,0-11.58-11ZM216,152H192a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16ZM40,104H64a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16Zm120,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V192A8,8,0,0,0,160,184ZM96,72a8,8,0,0,0,8-8V40a8,8,0,0,0-16,0V64A8,8,0,0,0,96,72Z\"/>"
}, zz = [
	"width",
	"height",
	"innerHTML"
], Bz = /* @__PURE__ */ Ti({
	__name: "Icon",
	props: {
		name: {},
		size: {}
	},
	setup(e) {
		let t = e, n = L(() => Rz[t.name] ?? ""), r = L(() => `${t.size ?? 18}px`);
		return (e, t) => (I(), zs("svg", {
			class: "trpg-icon",
			viewBox: "0 0 256 256",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			width: r.value,
			height: r.value,
			innerHTML: n.value
		}, null, 8, zz));
	}
}), Vz = [
	"data-on",
	"data-mixed",
	"data-dl",
	"data-disabled"
], Hz = [
	"disabled",
	"indeterminate",
	"aria-label"
], Uz = {
	class: "trpg-check__box",
	"aria-hidden": "true"
}, Wz = { class: "trpg-check__text" }, Gz = {
	key: 0,
	class: "trpg-dl"
}, Kz = /* @__PURE__ */ Ti({
	__name: "Checkbox",
	props: /*@__PURE__*/ ro({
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
		let t = Eo(e, "modelValue");
		return (n, r) => (I(), zs("label", {
			class: "trpg-check",
			"data-on": t.value,
			"data-mixed": e.indeterminate && !t.value ? "true" : void 0,
			"data-dl": e.dl ? "true" : void 0,
			"data-disabled": e.disabled
		}, [
			Ir(Ks("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				disabled: e.disabled,
				indeterminate: e.indeterminate,
				"aria-label": e.label
			}, null, 8, Hz), [[Eu, t.value]]),
			Ks("i", Uz, [t.value ? (I(), Bs(Bz, {
				key: 0,
				name: "check",
				size: 12
			})) : $s("", !0)]),
			Ks("span", Wz, [La(n.$slots, "default")]),
			e.dl ? (I(), zs("span", Gz, [qs(Bz, {
				name: "download-simple",
				size: 11
			}), r[1] ||= Zs("已下载", -1)])) : $s("", !0)
		], 8, Vz));
	}
}), qz = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, Jz = { class: "trpg-confirm__message" }, Yz = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, Xz = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, Zz = { class: "trpg-confirm__h" }, Qz = { class: "trpg-confirm__details" }, $z = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, eB = { class: "trpg-confirm__h" }, tB = {
	key: 1,
	class: "lib-muted"
}, nB = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, rB = { class: "trpg-confirm__h" }, iB = { class: "trpg-confirm__details" }, aB = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, oB = { class: "trpg-confirm__h" }, sB = { class: "trpg-confirm__details" }, cB = { class: "trpg-confirm__actions" }, lB = /* @__PURE__ */ Ti({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = L(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), i = L(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), a = L(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), o = L(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), s = L(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), c = /* @__PURE__ */ F(Object.fromEntries(a.value.filter((e) => e.book).map((e) => [e.source, !0]))), l = /* @__PURE__ */ F(!1), u = (e) => e.replace(/\.json$/, "");
		function d(e) {
			t.onAnswer({
				ok: e,
				dontAsk: l.value,
				books: a.value.filter((e) => e.book && c.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (I(), zs("div", qz, [
			Ks("p", Jz, "下载《" + He(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			Ks("div", Yz, [
				r.value.length ? (I(), zs("section", Xz, [
					Ks("h4", Zz, [n[3] ||= Zs("会一起下载的依赖包", -1), Ks("small", null, He(r.value.length), 1)]),
					Ks("ul", Qz, [(I(!0), zs(ks, null, Fa(r.value, (e) => (I(), zs("li", { key: e.source }, He(u(e.file)), 1))), 128))]),
					n[4] ||= Ks("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : $s("", !0),
				a.value.length ? (I(), zs("section", $z, [Ks("h4", eB, [n[5] ||= Zs("还需要这些官方书", -1), Ks("small", null, He(a.value.length), 1)]), (I(!0), zs(ks, null, Fa(a.value, (e) => (I(), zs(ks, { key: e.source }, [e.book ? (I(), Bs(Kz, {
					key: 0,
					modelValue: c.value[e.source],
					"onUpdate:modelValue": (t) => c.value[e.source] = t
				}, {
					default: Fr(() => [Zs("一起下载《" + He(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (I(), zs("p", tB, He(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : $s("", !0),
				s.value.length ? (I(), zs("section", nB, [
					Ks("h4", rB, [n[6] ||= Zs("找不到的依赖", -1), Ks("small", null, He(s.value.length), 1)]),
					Ks("ul", iB, [(I(!0), zs(ks, null, Fa(s.value, (e) => (I(), zs("li", { key: e }, He(e), 1))), 128))]),
					n[7] ||= Ks("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : $s("", !0),
				i.value.length || o.value.length ? (I(), zs("section", aB, [Ks("h4", oB, [n[8] ||= Zs("已经装好的依赖", -1), Ks("small", null, He(i.value.length + o.value.length), 1)]), Ks("ul", sB, [(I(!0), zs(ks, null, Fa(i.value, (e) => (I(), zs("li", { key: e.source }, He(u(e.file)), 1))), 128)), (I(!0), zs(ks, null, Fa(o.value, (e) => (I(), zs("li", { key: e.source }, He(e.book?.name ?? e.source), 1))), 128))])])) : $s("", !0)
			]),
			qs(Kz, {
				modelValue: l.value,
				"onUpdate:modelValue": n[0] ||= (e) => l.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: Fr(() => [...n[9] ||= [Zs("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			Ks("div", cB, [Ks("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => d(!1)
			}, "取消"), Ks("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => d(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function uB(e, t) {
	let n = nz(), r = () => void uB(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : $R(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await hB(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function dB(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await nz().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), pB(t) ? (await hB(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void dB(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function fB(e, t, n, r, i) {
	if (r) return [];
	let a = [];
	for (let t of n) a.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!a.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let o = await cz({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: Sn(lB),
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
var pB = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, mB = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function hB(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = HR(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!pB(t)) {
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
			s(), dB(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${mB(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => SB).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, mB(n.filename, n.docIdLocal), !1, r)).then((e) => {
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
	let f = l.map((e) => `《${mB(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/format.ts
var gB = (e) => String(e).padStart(2, "0");
function _B(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${gB(t.getHours())}:${gB(t.getMinutes())}`;
}
function vB(e) {
	let t = new Date(e);
	return `${gB(t.getHours())}:${gB(t.getMinutes())}`;
}
function yB(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function bB(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function xB(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/actions.ts
var SB = /* @__PURE__ */ e({
	impactSections: () => TB,
	removeSource: () => kB,
	removeTarget: () => OB,
	removeTargets: () => DB,
	saveToMine: () => AB,
	targetOf: () => wB
}), CB = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function wB(e) {
	return n(e.set).kind === "official" ? e.kind === "adventure" && e.id ? {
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
function TB(e, t) {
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
var EB = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function DB(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", s = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let c = 0; c < 2; c++) try {
		let [l, u] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), d = EB(l, t);
		if ((!r || l.packs.some((e) => e.mustRemove) || c > 0 || n.length > 1) && !await xz({
			title: `${o}${s}？`,
			message: [
				c > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				d ? `另一种语言的同一份（${d} 项）也会一起${o}。` : "",
				u?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${yB(u.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${yB(u.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: TB(l, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let f = await e.backend.removalExecuteMany(l);
		return i.success(`已${o}${s}${f.reclaim ? `，腾出约 ${yB(f.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (c === 0 && /重新预览/.test(a)) continue;
		let l = r.remaining;
		return await Sz().refresh(e), await hB(e, r, `${o}${s}`, i, () => void DB(e, l?.length ? l : t, n, !1, i)), !1;
	}
	return !1;
}
function OB(e, t, n, r, i) {
	return DB(e, [t], [n], r, i);
}
function kB(e, t, n, r) {
	return DB(e, [wB(t)], [t.name], n, r);
}
async function AB(e, t, r, i) {
	if (!await xz({
		title: "复制成我的",
		message: `把《${t.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let a = VR(), o = a.push("status", `正在复制《${t.name}》…大书要十几秒`);
	try {
		let s = n(t.set).codeSet, c;
		if (n(t.set).kind === "official") c = await e.backend.library.custom.saveToMine(s, {
			kind: "source",
			source: t.source
		});
		else {
			let n = await CB(e, t);
			if (!n) return a.dismiss(o), r.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(s, {
				kind: "pack",
				docIdLocal: n.docIdLocal
			});
		}
		return a.dismiss(o), a.push("success", `已复制成我的：${c.full ?? t.name}`, i ? { actions: [{
			label: "打开",
			run: () => i(c.id)
		}] } : void 0), await Sz().loadPairs(e), !0;
	} catch (e) {
		return a.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), r.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { ML as $, iS as $a, jc as $c, WT as $i, Fr as $l, rN as $n, qb as $o, oj as $r, Eu as $s, JF as $t, az as A, sw as Aa, Ia as Ac, jE as Ai, ja as Al, zN as An, Px as Ao, Vj as Ar, yy as As, _I as At, zn as Au, DR as B, UC as Ba, Ga as Bc, lE as Bi, Ei as Bl, ON as Bn, Wb as Bo, sM as Br, Xu as Bs, WF as Bt, He as Bu, Lz as C, kT as Ca, Ks as Cc, hA as Ci, Mr as Cl, ZN as Cn, Bx as Co, Xj as Cr, Xy as Cs, JI as Ct, hn as Cu, xz as D, Hw as Da, os as Dc, uA as Di, La as Dl, HN as Dn, zx as Do, fM as Dr, _y as Ds, LI as Dt, En as Du, Sz as E, lT as Ea, zs as Ec, lA as Ei, Fa as El, MN as En, Ix as Eo, qj as Er, Uy as Es, kI as Et, gn as Eu, nz as F, nw as Fa, Ti as Fc, EE as Fi, Vr as Fl, TN as Fn, mx as Fo, Dj as Fr, B as Fs, OI as Ft, pe as Fu, SR as G, MS as Ga, Ys as Gc, sE as Gi, fi as Gl, bN as Gn, bx as Go, Kj as Gr, td as Gs, zF as Gt, CR as H, cC as Ha, Lc as Hc, QT as Hi, Hr as Hl, _N as Hn, ax as Ho, dM as Hr, Zl as Hs, qF as Ht, UR as I, tw as Ia, Ka as Ic, wE as Ii, zc as Il, gN as In, Rb as Io, DM as Ir, ly as Is, jI as It, ge as Iu, IL as J, NS as Ja, Br as Jc, iE as Ji, Kr as Jl, nN as Jn, Cx as Jo, gj as Jr, Ju as Js, RF as Jt, NL as K, kS as Ka, Ac as Kc, cE as Ki, Pc as Kl, hN as Kn, dx as Ko, _j as Kr, qc as Ks, YF as Kt, HR as L, QC as La, qa as Lc, SE as Li, za as Ll, AN as Ln, zb as Lo, Nj as Lr, $c as Ls, II as Lt, je as Lu, iz as M, Iw as Ma, Zs as Mc, OE as Mi, Ls as Ml, VN as Mn, Jb as Mo, Wj as Mr, Jv as Ms, lI as Mt, jn as Mu, QR as N, fw as Na, qs as Nc, DE as Ni, Rc as Nl, GN as Nn, Gb as No, Bj as Nr, oy as Ns, RI as Nt, kn as Nu, cz as O, qw as Oa, io as Oc, AA as Oi, ka as Ol, WN as On, Fx as Oo, Uj as Or, iy as Os, AI as Ot, pt as Ou, $R as P, cw as Pa, ia as Pc, TE as Pi, Si as Pl, NN as Pn, hx as Po, nM as Pr, hy as Ps, DI as Pt, An as Pu, HL as Q, TS as Qa, $i as Qc, UT as Qi, ao as Ql, oN as Qn, Kb as Qo, Tj as Qr, nu as Qs, NF as Qt, VR as R, bC as Ra, Xa as Rc, pE as Ri, Us as Rl, EN as Rn, rx as Ro, Fj as Rr, lu as Rs, LF as Rt, Me as Ru, Pz as S, IT as Sa, L as Sc, vA as Si, Rr as Sl, eP as Sn, Vx as So, iM as Sr, $y as Ss, QI as St, pn as Su, Oz as T, hT as Ta, $s as Tc, gA as Ti, Sc as Tl, FN as Tn, Nx as To, Gj as Tr, qy as Ts, NI as Tt, mn as Tu, sR as U, sC as Ua, uc as Uc, nE as Ui, Qa as Ul, vN as Un, Zb as Uo, EM as Ur, Ql as Us, KF as Ut, wR as V, OC as Va, Ya as Vc, dE as Vi, Eo as Vl, DN as Vn, xx as Vo, AM as Vr, Zu as Vs, XF as Vt, _e as Vu, xR as W, JC as Wa, Ci as Wc, oE as Wi, Oi as Wl, yN as Wn, vx as Wo, kj as Wr, Yu as Ws, BF as Wt, LL as X, ES as Xa, ta as Xc, VT as Xi, Wr as Xl, aN as Xn, px as Xo, hj as Xr, xl as Xs, GF as Xt, UL as Y, IS as Ya, Zi as Yc, qT as Yi, Ur as Yl, lN as Yn, Qb as Yo, pj as Yr, ru as Ys, IF as Yt, RL as Z, SS as Za, ea as Zc, H as Zi, Gr as Zl, sN as Zn, fx as Zo, mj as Zr, tu as Zs, FF as Zt, Rz as _, dT as _a, As as _c, aj as _i, Ca as _l, gP as _n, Kx as _o, PM as _r, db as _s, dL as _t, bn as _u, wB as a, jT as aa, Hu as ac, lj as ai, ro as al, oF as an, pS as ao, WM as ar, kb as as, DL as at, $e as au, Nz as b, FT as ba, ir as bc, NA as bi, I as bl, aP as bn, kx as bo, yM as br, ab as bs, UI as bt, Yn as bu, vB as c, TT as ca, mi as cc, Sj as ci, la as cl, kF as cn, _S as co, BM as cr, Nb as cs, uL as ct, Fn as cu, fB as d, wT as da, Ic as dc, $A as di, ya as dl, QP as dn, Yx as do, qM as dr, gb as ds, oL as dt, Ye as du, Qw as ea, Pu as ec, sj as ei, zr as el, pF as en, aS as eo, cN as er, yx as es, OL as et, Za as eu, uB as f, CT as fa, ks as fc, nj as fi, ua as fl, zP as fn, Xx as fo, IM as fr, mb as fs, iL as ft, Jn as fu, Bz as g, iT as ga, si as gc, XA as gi, wa as gl, hP as gn, Ux as go, NM as gr, cb as gs, pL as gt, Tn as gu, Kz as h, aT as ha, vs as hc, tj as hi, Ta as hl, yP as hn, wx as ho, jM as hr, pb as hs, fL as ht, yn as hu, AB as i, nT as ia, _l as ic, uj as ii, no as il, uF as in, fS as io, VM as ir, Pb as is, TL as it, qe as iu, oz as j, Aw as ja, Qs as jc, _E as ji, yi as jl, LN as jn, Lb as jo, vM as jr, sy as js, tI as jt, In as ju, sz as k, pw as ka, as as kc, AE as ki, Ma as kl, KN as kn, Ax as ko, CM as kr, Qv as ks, gI as kt, P as ku, _B as l, sT as la, js as lc, QA as li, _a as ll, nF as ln, $x as lo, JM as lr, Mb as ls, mL as lt, ft as lu, hB as m, MT as ma, Ms as mc, rj as mi, va as ml, PP as mn, Gx as mo, RM as mr, xb as ms, lL as mt, vn as mu, OB as n, xT as na, ku as nc, cj as ni, Cc as nl, EF as nn, gS as no, QM as nr, wb as ns, AL as nt, Mc as nu, xB as o, AT as oa, Bu as oc, bj as oi, rc as ol, aF as on, rS as oo, KM as or, Ob as os, kL as ot, Un as ou, dB as p, DT as pa, sa as pc, ej as pi, Ea as pl, AP as pn, Wx as po, UM as pr, Sb as ps, hL as pt, xn as pu, PL as q, FS as qa, or as qc, aE as qi, Fc as ql, fN as qn, Sx as qo, fj as qr, ql as qs, ZF as qt, DB as r, yT as ra, Tu as rc, dj as ri, Vs as rl, cF as rn, nS as ro, GM as rr, Fb as rs, jL as rt, Pr as ru, yB as s, bT as sa, _i as sc, yj as si, hr as sl, DF as sn, cS as so, HM as sr, Ib as ss, wL as st, Wn as su, kB as t, ST as ta, Ou as tc, xj as ti, Nc as tl, OF as tn, eS as to, uN as tr, Yb as ts, EL as tt, Ir as tu, bB as u, oT as ua, nr as uc, WA as ui, xa as ul, rF as un, tS as uo, XM as ur, Cb as us, aL as ut, Je as uu, jz as v, PT as va, tr as vc, FA as vi, Sa as vl, vP as vn, Rx as vo, MM as vr, ub as vs, sL as vt, Sn as vu, Az as w, NT as wa, Bs as wc, jA as wi, yr as wl, rP as wn, Lx as wo, kM as wr, Qy as ws, EI as wt, F as wu, Fz as x, mT as xa, Xs as xc, VA as xi, Nr as xl, oP as xn, Hx as xo, Jj as xr, ob as xs, $I as xt, Nn as xu, Mz as y, fT as ya, ar as yc, PA as yi, ba as yl, tP as yn, Mx as yo, _M as yr, ib as ys, qI as yt, Xe as yu, zR as z, WC as za, Ja as zc, mE as zi, $a as zl, kN as zn, nx as zo, Ij as zr, eu as zs, PF as zt, Ee as zu };
