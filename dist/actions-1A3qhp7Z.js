import { D as e, I as t, d as n, f as r, j as i, n as a, o } from "./__vite-browser-external-Dz8dsFFY.js";
import { $t as s, A as c, At as l, Bn as u, Bt as d, Ct as f, E as p, Fn as m, Ft as h, Gn as g, Hn as _, I as v, In as y, It as b, Jt as x, K as S, Ln as C, Lt as w, Mn as ee, Nn as T, Pn as E, Rn as te, Rt as D, S as ne, Tn as re, Tt as ie, Un as O, Vn as k, Vt as ae, Wn as oe, Xt as se, Yt as ce, Zt as le, _ as ue, b as de, c as fe, dt as pe, et as me, g as he, ht as ge, in as _e, it as ve, jt as ye, kt as be, m as xe, p as Se, r as Ce, rt as we, t as Te, wt as Ee, xt as De, zn as Oe } from "./home-CUv3RF5H.js";
import { F as A, P as ke, R as Ae } from "./tokens-XgSJo8Xr.js";
import { a as je, c as Me, f as Ne } from "./protocol-C5I08McI.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function Pe(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var j = {}, Fe = [], Ie = () => {}, Le = () => !1, Re = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), ze = (e) => e.startsWith("onUpdate:"), M = Object.assign, Be = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, Ve = Object.prototype.hasOwnProperty, N = (e, t) => Ve.call(e, t), P = Array.isArray, He = (e) => Ze(e) === "[object Map]", Ue = (e) => Ze(e) === "[object Set]", We = (e) => Ze(e) === "[object Date]", Ge = (e) => Ze(e) === "[object RegExp]", F = (e) => typeof e == "function", Ke = (e) => typeof e == "string", qe = (e) => typeof e == "symbol", Je = (e) => typeof e == "object" && !!e, Ye = (e) => (Je(e) || F(e)) && F(e.then) && F(e.catch), Xe = Object.prototype.toString, Ze = (e) => Xe.call(e), Qe = (e) => Ze(e).slice(8, -1), $e = (e) => Ze(e) === "[object Object]", et = (e) => Ke(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, tt = /* @__PURE__ */ Pe(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), nt = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, rt = /-\w/g, it = nt((e) => e.replace(rt, (e) => e.slice(1).toUpperCase())), at = /\B([A-Z])/g, ot = nt((e) => e.replace(at, "-$1").toLowerCase()), st = nt((e) => e.charAt(0).toUpperCase() + e.slice(1)), ct = nt((e) => e ? `on${st(e)}` : ""), lt = (e, t) => !Object.is(e, t), ut = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, dt = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ft = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, pt = (e) => {
	let t = Ke(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, mt, ht = () => mt ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, gt = /* @__PURE__ */ Pe("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function _t(e) {
	if (P(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = Ke(r) ? xt(r) : _t(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (Ke(e) || Je(e)) return e;
}
var vt = /;(?![^(]*\))/g, yt = /:([^]+)/, bt = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function xt(e) {
	let t = {};
	return e.replace(bt, (e) => e.startsWith("/*") ? "" : e).split(vt).forEach((e) => {
		if (e) {
			let n = e.split(yt);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function St(e) {
	let t = "";
	if (Ke(e)) t = e;
	else if (P(e)) for (let n = 0; n < e.length; n++) {
		let r = St(e[n]);
		r && (t += r + " ");
	}
	else if (Je(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function Ct(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !Ke(t) && (e.class = St(t)), n && (e.style = _t(n)), e;
}
var wt = /* @__PURE__ */ Pe("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function Tt(e) {
	return !!e || e === "";
}
function Et(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = At(e[i], t[i], n);
	return r;
}
function Dt(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && At(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Ot(e, t, n) {
	let r = He(e), i = He(t);
	if (r || i || (r = Ue(e), i = Ue(t), r || i)) return r && i ? Dt(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !At(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function kt(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function At(e, t, n) {
	if (e === t) return !0;
	let r = We(e), i = We(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = qe(e), i = qe(t), r || i ? e === t : (r = P(e), i = P(t), r || i ? r && i ? kt(e, t, n, Et) : !1 : (r = Je(e), i = Je(t), r || i ? !r || !i ? !1 : kt(e, t, n, Ot) : String(e) === String(t))));
}
function jt(e, t) {
	return e.findIndex((e) => At(e, t));
}
var Mt = (e) => !!(e && e.__v_isRef === !0), Nt = (e) => Ke(e) ? e : e == null ? "" : P(e) || Je(e) && (e.toString === Xe || !F(e.toString)) ? Mt(e) ? Nt(e.value) : JSON.stringify(e, Pt, 2) : String(e), Pt = (e, t) => Mt(t) ? Pt(e, t.value) : He(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Ft(t, r) + " =>"] = n, e), {}) } : Ue(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Ft(e)) } : qe(t) ? Ft(t) : Je(t) && !P(t) && !$e(t) ? String(t) : t, Ft = (e, t = "") => qe(e) ? `Symbol(${e.description ?? t})` : e;
function It(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var Lt, Rt = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Lt && (Lt.active ? (this.parent = Lt, this.index = (Lt.scopes || (Lt.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Lt;
			try {
				return Lt = this, e();
			} finally {
				Lt = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Lt, Lt = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Lt === this) Lt = this.prevScope;
			else {
				let e = Lt;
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
function zt(e) {
	return new Rt(e);
}
function Bt() {
	return Lt;
}
function Vt(e, t = !1) {
	Lt && Lt.cleanups.push(e);
}
var Ht, Ut = /* @__PURE__ */ new WeakSet(), Wt = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Lt && (Lt.active ? Lt.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Ut.has(this) && (Ut.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Jt(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, un(this), Zt(this);
		let e = Ht, t = on;
		Ht = this, on = !0;
		try {
			return this.fn();
		} finally {
			Qt(this), Ht = e, on = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) tn(e);
			this.deps = this.depsTail = void 0, un(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Ut.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		$t(this) && this.run();
	}
	get dirty() {
		return $t(this);
	}
}, Gt = 0, Kt, qt;
function Jt(e, t = !1) {
	e.flags |= 8, t ? (e.next = qt, qt = e) : (e.next = Kt, Kt = e);
}
function Yt() {
	Gt++;
}
function Xt() {
	if (--Gt > 0) return;
	if (qt) {
		let e = qt;
		for (qt = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Kt;) {
		let t = Kt;
		for (Kt = void 0; t;) {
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
function Zt(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Qt(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), tn(r), nn(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function $t(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (en(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function en(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === dn) || (e.globalVersion = dn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !$t(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = Ht, r = on;
	Ht = e, on = !0;
	try {
		Zt(e);
		let n = e.fn(e._value);
		(t.version === 0 || lt(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		Ht = n, on = r, Qt(e), e.flags &= -3;
	}
}
function tn(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) tn(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function nn(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function rn(e, t) {
	e.effect instanceof Wt && (e = e.effect.fn);
	let n = new Wt(e);
	t && M(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function an(e) {
	e.effect.stop();
}
var on = !0, sn = [];
function cn() {
	sn.push(on), on = !1;
}
function ln() {
	let e = sn.pop();
	on = e === void 0 || e;
}
function un(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = Ht;
		Ht = void 0;
		try {
			t();
		} finally {
			Ht = e;
		}
	}
}
var dn = 0, fn = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, pn = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!Ht || !on || Ht === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== Ht) t = this.activeLink = new fn(Ht, this), Ht.deps ? (t.prevDep = Ht.depsTail, Ht.depsTail.nextDep = t, Ht.depsTail = t) : Ht.deps = Ht.depsTail = t, mn(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = Ht.depsTail, t.nextDep = void 0, Ht.depsTail.nextDep = t, Ht.depsTail = t, Ht.deps === t && (Ht.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, dn++, this.notify(e);
	}
	notify(e) {
		Yt();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Xt();
		}
	}
};
function mn(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) mn(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var hn = /* @__PURE__ */ new WeakMap(), gn = /* @__PURE__ */ Symbol(""), _n = /* @__PURE__ */ Symbol(""), vn = /* @__PURE__ */ Symbol("");
function yn(e, t, n) {
	if (on && Ht) {
		let t = hn.get(e);
		t || hn.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new pn()), r.map = t, r.key = n), r.track();
	}
}
function bn(e, t, n, r, i, a) {
	let o = hn.get(e);
	if (!o) {
		dn++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Yt(), t === "clear") o.forEach(s);
	else {
		let i = P(e), a = i && et(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === vn || !qe(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(vn)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(gn)), He(e) && s(o.get(_n)));
				break;
			case "delete":
				i || (s(o.get(gn)), He(e) && s(o.get(_n)));
				break;
			case "set": He(e) && s(o.get(gn));
		}
	}
	Xt();
}
function xn(e, t) {
	let n = hn.get(e);
	return n && n.get(t);
}
function Sn(e) {
	let t = /* @__PURE__ */ I(e);
	return t === e || (yn(t, "iterate", vn), /* @__PURE__ */ dr(e)) ? t : /* @__PURE__ */ ur(e) ? /* @__PURE__ */ lr(e) ? t.map((e) => hr(mr(e))) : t.map(hr) : t.map(mr);
}
function Cn(e) {
	return yn(e = /* @__PURE__ */ I(e), "iterate", vn), e;
}
function wn(e, t) {
	return /* @__PURE__ */ ur(e) ? hr(/* @__PURE__ */ lr(e) ? mr(t) : t) : mr(t);
}
var Tn = {
	__proto__: null,
	[Symbol.iterator]() {
		return En(this, Symbol.iterator, (e) => wn(this, e));
	},
	concat(...e) {
		return Sn(this).concat(...e.map((e) => P(e) ? Sn(e) : e));
	},
	entries() {
		return En(this, "entries", (e) => (e[1] = wn(this, e[1]), e));
	},
	every(e, t) {
		return kn(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return kn(this, "filter", e, t, (e) => e.map((e) => wn(this, e)), arguments);
	},
	find(e, t) {
		return kn(this, "find", e, t, (e) => wn(this, e), arguments);
	},
	findIndex(e, t) {
		return kn(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return kn(this, "findLast", e, t, (e) => wn(this, e), arguments);
	},
	findLastIndex(e, t) {
		return kn(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return kn(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return jn(this, "includes", e);
	},
	indexOf(...e) {
		return jn(this, "indexOf", e);
	},
	join(e) {
		return Sn(this).join(e);
	},
	lastIndexOf(...e) {
		return jn(this, "lastIndexOf", e);
	},
	map(e, t) {
		return kn(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Mn(this, "pop");
	},
	push(...e) {
		return Mn(this, "push", e);
	},
	reduce(e, ...t) {
		return An(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return An(this, "reduceRight", e, t);
	},
	shift() {
		return Mn(this, "shift");
	},
	some(e, t) {
		return kn(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Mn(this, "splice", e);
	},
	toReversed() {
		return Sn(this).toReversed();
	},
	toSorted(e) {
		return Sn(this).toSorted(e);
	},
	toSpliced(...e) {
		return Sn(this).toSpliced(...e);
	},
	unshift(...e) {
		return Mn(this, "unshift", e);
	},
	values() {
		return En(this, "values", (e) => wn(this, e));
	}
};
function En(e, t, n) {
	let r = Cn(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ dr(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Dn(a.next(), n), i !== On[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => Dn(a._next(), n);
	}
	return a;
}
function Dn(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var On = Array.prototype;
function kn(e, t, n, r, i, a) {
	let o = Cn(e), s = o !== e && !/* @__PURE__ */ dr(e), c = o[t];
	if (c !== On[t]) {
		let t = c.apply(e, a);
		return s ? mr(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, wn(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function An(e, t, n, r) {
	let i = Cn(e), a = i !== e && !/* @__PURE__ */ dr(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = wn(e, t)), n.call(this, t, wn(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? wn(e, c) : c;
}
function jn(e, t, n) {
	let r = /* @__PURE__ */ I(e);
	yn(r, "iterate", vn);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ fr(n[0]) ? (n[0] = /* @__PURE__ */ I(n[0]), r[t](...n)) : i;
}
function Mn(e, t, n = []) {
	cn(), Yt();
	let r = (/* @__PURE__ */ I(e))[t].apply(e, n);
	return Xt(), ln(), r;
}
var Nn = /* @__PURE__ */ Pe("__proto__,__v_isRef,__isVue"), Pn = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(qe));
function Fn(e) {
	qe(e) || (e = String(e));
	let t = /* @__PURE__ */ I(this);
	return yn(t, "has", e), t.hasOwnProperty(e);
}
var In = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? nr : tr : i ? er : $n).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = P(e);
		if (!r) {
			let e;
			if (a && (e = Tn[t])) return e;
			if (t === "hasOwnProperty") return Fn;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ gr(e) ? e : n);
		if ((qe(t) ? Pn.has(t) : Nn(t)) || (r || yn(e, "get", t), i)) return o;
		if (/* @__PURE__ */ gr(o)) {
			let e = a && et(t) ? o : o.value;
			return r && Je(e) ? /* @__PURE__ */ or(e) : e;
		}
		return Je(o) ? r ? /* @__PURE__ */ or(o) : /* @__PURE__ */ ir(o) : o;
	}
}, Ln = class extends In {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = P(e) && et(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ ur(i);
			if (!/* @__PURE__ */ dr(n) && !/* @__PURE__ */ ur(n) && (i = /* @__PURE__ */ I(i), n = /* @__PURE__ */ I(n)), !a && /* @__PURE__ */ gr(i) && !/* @__PURE__ */ gr(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : N(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ gr(e) ? e : r);
		return e === /* @__PURE__ */ I(r) && s && (o ? lt(n, i) && bn(e, "set", t, n, i) : bn(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = N(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && bn(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return qe(t) && Pn.has(t) || yn(e, "has", t), n;
	}
	ownKeys(e) {
		return yn(e, "iterate", P(e) ? "length" : gn), Reflect.ownKeys(e);
	}
}, Rn = class extends In {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, zn = /* @__PURE__ */ new Ln(), Bn = /* @__PURE__ */ new Rn(), Vn = /* @__PURE__ */ new Ln(!0), Hn = /* @__PURE__ */ new Rn(!0), Un = (e) => e, Wn = (e) => Reflect.getPrototypeOf(e);
function Gn(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ I(i), o = He(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? Un : t ? hr : mr;
		return !t && yn(a, "iterate", c ? _n : gn), M(Object.create(l), { next() {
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
function Kn(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function qn(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ I(r), a = /* @__PURE__ */ I(n);
			e || (lt(n, a) && yn(i, "get", n), yn(i, "get", a));
			let { has: o } = Wn(i), s = t ? Un : e ? hr : mr;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && yn(/* @__PURE__ */ I(t), "iterate", gn), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ I(n), i = /* @__PURE__ */ I(t);
			return e || (lt(t, i) && yn(r, "has", t), yn(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ I(a), s = t ? Un : e ? hr : mr;
			return !e && yn(o, "iterate", gn), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return M(n, e ? {
		add: Kn("add"),
		set: Kn("set"),
		delete: Kn("delete"),
		clear: Kn("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ I(this), r = Wn(n), i = /* @__PURE__ */ I(e), a = !t && !/* @__PURE__ */ dr(e) && !/* @__PURE__ */ ur(e) ? i : e;
			return r.has.call(n, a) || lt(e, a) && r.has.call(n, e) || lt(i, a) && r.has.call(n, i) || (n.add(a), bn(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ dr(n) || /* @__PURE__ */ ur(n) || (n = /* @__PURE__ */ I(n));
			let r = /* @__PURE__ */ I(this), { has: i, get: a } = Wn(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ I(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? lt(n, s) && bn(r, "set", e, n, s) : bn(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ I(this), { has: n, get: r } = Wn(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ I(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && bn(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ I(this), t = e.size !== 0, n = e.clear();
			return t && bn(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Gn(r, e, t);
	}), n;
}
function Jn(e, t) {
	let n = qn(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(N(n, i) && i in r ? n : r, i, a);
}
var Yn = { get: /* @__PURE__ */ Jn(!1, !1) }, Xn = { get: /* @__PURE__ */ Jn(!1, !0) }, Zn = { get: /* @__PURE__ */ Jn(!0, !1) }, Qn = { get: /* @__PURE__ */ Jn(!0, !0) }, $n = /* @__PURE__ */ new WeakMap(), er = /* @__PURE__ */ new WeakMap(), tr = /* @__PURE__ */ new WeakMap(), nr = /* @__PURE__ */ new WeakMap();
function rr(e) {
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
function ir(e) {
	return /* @__PURE__ */ ur(e) ? e : cr(e, !1, zn, Yn, $n);
}
// @__NO_SIDE_EFFECTS__
function ar(e) {
	return cr(e, !1, Vn, Xn, er);
}
// @__NO_SIDE_EFFECTS__
function or(e) {
	return cr(e, !0, Bn, Zn, tr);
}
// @__NO_SIDE_EFFECTS__
function sr(e) {
	return cr(e, !0, Hn, Qn, nr);
}
function cr(e, t, n, r, i) {
	if (!Je(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = rr(Qe(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function lr(e) {
	return /* @__PURE__ */ ur(e) ? /* @__PURE__ */ lr(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function ur(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function dr(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function fr(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function I(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ I(t) : e;
}
function pr(e) {
	return !N(e, "__v_skip") && Object.isExtensible(e) && dt(e, "__v_skip", !0), e;
}
var mr = (e) => Je(e) ? /* @__PURE__ */ ir(e) : e, hr = (e) => Je(e) ? /* @__PURE__ */ or(e) : e;
// @__NO_SIDE_EFFECTS__
function gr(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	return vr(e, !1);
}
// @__NO_SIDE_EFFECTS__
function _r(e) {
	return vr(e, !0);
}
function vr(e, t) {
	return /* @__PURE__ */ gr(e) ? e : new yr(e, t);
}
var yr = class {
	constructor(e, t) {
		this.dep = new pn(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ I(e), this._value = t ? e : mr(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ dr(e) || /* @__PURE__ */ ur(e);
		e = n ? e : /* @__PURE__ */ I(e), lt(e, t) && (this._rawValue = e, this._value = n ? e : mr(e), this.dep.trigger());
	}
};
function br(e) {
	e.dep && e.dep.trigger();
}
function xr(e) {
	return /* @__PURE__ */ gr(e) ? e.value : e;
}
function Sr(e) {
	return F(e) ? e() : xr(e);
}
var Cr = {
	get: (e, t, n) => t === "__v_raw" ? e : xr(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ gr(i) && !/* @__PURE__ */ gr(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function wr(e) {
	return /* @__PURE__ */ lr(e) ? e : new Proxy(e, Cr);
}
var Tr = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new pn(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function Er(e) {
	return new Tr(e);
}
// @__NO_SIDE_EFFECTS__
function Dr(e) {
	let t = P(e) ? Array(e.length) : {};
	for (let n in e) t[n] = jr(e, n);
	return t;
}
var Or = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = qe(t) ? t : String(t), this._raw = /* @__PURE__ */ I(e);
		let r = !0, i = e;
		if (!P(e) || qe(this._key) || !et(this._key)) do
			r = !/* @__PURE__ */ fr(i) || /* @__PURE__ */ dr(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = xr(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ gr(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ gr(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return xn(this._raw, this._key);
	}
}, kr = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function Ar(e, t, n) {
	return /* @__PURE__ */ gr(e) ? e : F(e) ? new kr(e) : Je(e) && arguments.length > 1 ? jr(e, t, n) : /* @__PURE__ */ L(e);
}
function jr(e, t, n) {
	return new Or(e, t, n);
}
var Mr = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new pn(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = dn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && Ht !== this) return Jt(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return en(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Nr(e, t, n = !1) {
	let r, i;
	return F(e) ? r = e : (r = e.get, i = e.set), new Mr(r, i, n);
}
var Pr = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, Fr = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, Ir = {}, Lr = /* @__PURE__ */ new WeakMap(), Rr = void 0;
function zr() {
	return Rr;
}
function Br(e, t = !1, n = Rr) {
	if (n) {
		let t = Lr.get(n);
		t || Lr.set(n, t = []), t.push(e);
	}
}
function Vr(e, t, n = j) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ dr(e) || i === !1 || i === 0 ? Hr(e, 1) : Hr(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ gr(e) ? (d = () => e.value, m = /* @__PURE__ */ dr(e)) : /* @__PURE__ */ lr(e) ? (d = () => l(e), m = !0) : P(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ lr(e) || /* @__PURE__ */ dr(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ gr(e)) return e.value;
		if (/* @__PURE__ */ lr(e)) return l(e);
		if (F(e)) return c ? c(e, 2) : e();
	})) : d = F(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			cn();
			try {
				f();
			} finally {
				ln();
			}
		}
		let t = Rr;
		Rr = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			Rr = t;
		}
	} : Ie, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => Hr(e(), t);
	}
	let g = Bt(), _ = () => {
		u.stop(), g && g.active && Be(g.effects, u);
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
	let v = h ? Array(e.length).fill(Ir) : Ir, y = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => lt(e, v[t])) : lt(n, v))) {
					let e = Rr;
					cn();
					try {
						f && f(), Rr = u;
						let e = [
							n,
							v === Ir ? void 0 : h && v[0] === Ir ? [] : v,
							p
						];
						v = n, c ? c(t, 3, e) : t(...e);
					} finally {
						Rr = e, ln();
					}
				}
			} else u.run();
		}
	};
	return s && s(y), u = new Wt(d), u.scheduler = o ? () => o(y, !1) : y, p = (e) => Br(e, !1, u), f = u.onStop = () => {
		let e = Lr.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			Lr.delete(u);
		}
	}, t ? r ? y(!0) : v = u.run() : o ? o(y.bind(null, !0), !0) : u.run(), _.pause = u.pause.bind(u), _.resume = u.resume.bind(u), _.stop = _, _;
}
function Hr(e, t = Infinity, n) {
	if (t <= 0 || !Je(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ gr(e)) Hr(e.value, t, n);
	else if (P(e)) for (let r = 0; r < e.length; r++) Hr(e[r], t, n);
	else if (Ue(e) || He(e)) e.forEach((e) => {
		Hr(e, t, n);
	});
	else if ($e(e)) {
		for (let r in e) Hr(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Hr(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var Ur = [];
function Wr(e) {
	Ur.push(e);
}
function Gr() {
	Ur.pop();
}
function Kr(e, t) {}
var qr = {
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
}, Jr = {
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
function Yr(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		Zr(e, t, n);
	}
}
function Xr(e, t, n, r) {
	if (F(e)) {
		let i = Yr(e, t, n, r);
		return i && Ye(i) && i.catch((e) => {
			Zr(e, t, n);
		}), i;
	}
	if (P(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Xr(e[a], t, n, r));
		return i;
	}
}
function Zr(e, t, n, r = !0) {
	let i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: o } = t && t.appContext.config || j;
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
			cn(), Yr(a, null, 10, [
				e,
				i,
				o
			]), ln();
			return;
		}
	}
	Qr(e, n, i, r, o);
}
function Qr(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var $r = [], ei = -1, ti = [], ni = null, ri = 0, ii = /* @__PURE__ */ Promise.resolve(), ai = null;
function oi(e) {
	let t = ai || ii;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function si(e) {
	let t = ei + 1, n = $r.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = $r[r], a = hi(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function ci(e) {
	if (!(e.flags & 1)) {
		let t = hi(e), n = $r[$r.length - 1];
		!n || !(e.flags & 2) && t >= hi(n) ? $r.push(e) : $r.splice(si(t), 0, e), e.flags |= 1, li();
	}
}
function li() {
	ai ||= ii.then(gi);
}
function ui(e) {
	if (!P(e)) ni && e.id === -1 ? ni.splice(ri + 1, 0, e) : e.flags & 1 || (ti.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) ti.push(e[t]);
	li();
}
function di(e, t, n, r = ei + 1) {
	for (; r < $r.length; r++) {
		let n = $r[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			$r.splice(r, 1), r = e ? r - 1 : ei, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function fi(e, t, n = 0) {
	if (ti.length) {
		let e = ti, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < ti.length; i++) {
				let a = ti[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? ti[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => hi(e) - hi(t));
		if (ti.length = r, ni) {
			for (let e = 0; e < i.length; e++) ni.push(i[e]);
			return;
		}
		for (ni = i, ri = 0; ri < ni.length; ri++) {
			let e = ni[ri];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		ni = null, ri = 0;
	}
}
var pi = !1;
function mi(e, t) {
	if (pi) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(ti);
	e(), pi = !0;
	try {
		di(void 0, t), fi(void 0, n, t);
	} finally {
		pi = !1;
	}
}
var hi = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function gi(e) {
	try {
		for (ei = 0; ei < $r.length; ei++) {
			let e = $r[ei];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Yr(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; ei < $r.length; ei++) {
			let e = $r[ei];
			e && (e.flags &= -2);
		}
		ei = -1, $r.length = 0, fi(e), ai = null, ($r.length || ti.length) && gi(e);
	}
}
var _i, vi = [];
function yi(e, t) {
	_i = e, _i ? (_i.enabled = !0, vi.forEach(({ event: e, args: t }) => _i.emit(e, ...t)), vi = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		yi(e, t);
	}), setTimeout(() => {
		_i || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, vi = []);
	}, 3e3)) : vi = [];
}
var bi = null, xi = null;
function Si(e) {
	let t = bi;
	return bi = e, xi = e && e.type.__scopeId || null, t;
}
function Ci(e) {
	xi = e;
}
function wi() {
	xi = null;
}
var Ti = (e) => Ei;
function Ei(e, t = bi, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Oc(-1);
		let i = Si(t), a = wc.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = wc.length; e > a; e--) Ec();
			Si(i), r._d && Oc(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Di(e, t) {
	if (bi === null) return e;
	let n = _l(bi), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = j] = t[e];
		i && (F(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Hr(a), r.push({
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
function Oi(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (cn(), Xr(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), ln());
	}
}
function ki(e, t) {
	if ($c) {
		let n = $c.provides, r = $c.parent && $c.parent.provides;
		r === n && (n = $c.provides = Object.create(r)), n[e] = t;
	}
}
function Ai(e, t, n = !1) {
	let r = el();
	if (r || gs) {
		let i = gs ? gs._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && F(t) ? t.call(r && r.proxy) : t;
	}
}
function ji() {
	return !!(el() || gs);
}
var Mi = /* @__PURE__ */ Symbol.for("v-scx"), Ni = () => Ai(Mi);
function Pi(e, t) {
	return Ri(e, null, t);
}
function Fi(e, t) {
	return Ri(e, null, { flush: "post" });
}
function Ii(e, t) {
	return Ri(e, null, { flush: "sync" });
}
function Li(e, t, n) {
	return Ri(e, t, n);
}
function Ri(e, t, n = j) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = M({}, n), c = t && r || !t && a !== "post", l;
	if (ol) {
		if (a === "sync") {
			let e = Ni();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = Ie, e.resume = Ie, e.pause = Ie, e;
		}
	}
	let u = $c;
	s.call = (e, t, n) => Xr(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, Ys(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : ci(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Vr(e, t, s);
	return ol && (l ? l.push(f) : c && f()), f;
}
function zi(e, t, n) {
	let r = this.proxy, i = Ke(e) ? e.includes(".") ? Bi(r, e) : () => r[e] : e.bind(r, r), a;
	F(t) ? a = t : (a = t.handler, n = t);
	let o = rl(this), s = Ri(i, a.bind(r), n);
	return o(), s;
}
function Bi(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Vi = /* @__PURE__ */ new WeakMap(), Hi = /* @__PURE__ */ Symbol("_vte"), Ui = (e) => e.__isTeleport, Wi = (e) => e && (e.disabled || e.disabled === ""), Gi = (e) => e && (e.defer || e.defer === ""), Ki = (e) => typeof SVGElement < "u" && e instanceof SVGElement, qi = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Ji = (e, t) => {
	let n = e && e.to;
	return Ke(n) ? t ? t(n) : null : n;
}, Yi = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = Wi(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = Wi(e.props), r = e.target = Ji(e.props, m), a = ea(r, e, h, p);
			r && (o !== "svg" && Ki(r) ? o = "svg" : o !== "mathml" && qi(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), $i(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (Vi.get(e) === t) {
					if (Vi.delete(e), Wi(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), $i(e, !0);
					}
					x(e);
				}
			};
			Vi.set(e, t), Ys(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), Gi(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), $i(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = Vi.get(e);
			if (u) {
				u.flags |= 8, Vi.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = Wi(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || Ki(p) ? o = "svg" : (o === "mathml" || qi(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), nc(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : Xi(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = Ji(t.props, m);
				e && (t.target = e, Xi(t, e, null, l, 0));
			} else g && Xi(t, p, h, l, 1);
			$i(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = Wi(f), m = a || !p, h = Vi.get(e);
		if (h && (h.flags |= 8, Vi.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: Xi,
	hydrate: Zi
};
function Xi(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !Vi.has(e) && (!d || Wi(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function Zi(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
	let m = t.target = Ji(t.props, c), h = Wi(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || ea(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || ea(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), $i(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var Qi = Yi;
function $i(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function ea(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Hi] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var ta = /* @__PURE__ */ Symbol("_leaveCb"), na = /* @__PURE__ */ Symbol("_enterCb");
function ra() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return lo(() => {
		e.isMounted = !0;
	}), po(() => {
		e.isUnmounting = !0;
	}), e;
}
var ia = [Function, Array], aa = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: ia,
	onEnter: ia,
	onAfterEnter: ia,
	onEnterCancelled: ia,
	onBeforeLeave: ia,
	onLeave: ia,
	onAfterLeave: ia,
	onLeaveCancelled: ia,
	onBeforeAppear: ia,
	onAppear: ia,
	onAfterAppear: ia,
	onAppearCancelled: ia
}, oa = {
	name: "BaseTransition",
	props: aa,
	setup(e, { slots: t }) {
		let n = el(), r = ra();
		return () => {
			let i = t.default && ma(t.default(), !0), a = i && i.length ? sa(i) : n.subTree ? Uc() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ I(e), { mode: s } = o;
			if (r.isLeaving) return da(a);
			let c = fa(a);
			if (!c) return da(a);
			let l = ua(c, o, r, n, (e) => l = e);
			c.type !== Sc && pa(c, l);
			let u = n.subTree && fa(n.subTree);
			if (u && u.type !== Sc && !Nc(u, c) && ha(n.subTree)) {
				let e = ua(u, o, r, n);
				if (pa(u, e), s === "out-in" && c.type !== Sc) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, da(a);
				s === "in-out" && c.type !== Sc ? e.delayLeave = (e, t, n) => {
					let i = la(r, u);
					i[String(u.key)] = u, e[ta] = () => {
						t(), e[ta] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function sa(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Sc) {
			t = n;
			break;
		}
	}
	return t;
}
var ca = oa;
function la(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function ua(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = la(n, e), S = (e, t) => {
		e && Xr(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), P(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = g || c;
				else return;
			}
			t[ta] && t[ta](!0);
			let i = x[b];
			if (i && Nc(e, i)) {
				let e = i.el[ta];
				if (!e) {
					let t = ha(i);
					e = t && t.el[ta];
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
			t[na] = (e) => {
				s || (s = !0, S(e ? o : i, [t]), w.delayedLeave && w.delayedLeave(), t[na] = void 0);
			};
			let c = t[na].bind(null, !1);
			r ? C(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[na] && t[na](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[ta] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[ta] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[ta].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let a = ua(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return w;
}
function da(e) {
	if (Za(e)) return e = Bc(e), e.children = null, e;
}
function fa(e) {
	if (!Za(e)) return Ui(e.type) && e.children ? sa(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && F(n.default)) return n.default();
	}
}
function pa(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		pa(Ui(n.type) && fa(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === bc && P(e.children)) {
		let n = ws(e.children, !1);
		n && pa(n, t);
	}
}
function ma(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === bc ? (o.patchFlag & 128 && i++, r = r.concat(ma(o.children, t, s))) : (t || o.type !== Sc) && r.push(s == null ? o : Bc(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function ha(e) {
	if (e.component) return ha(e.component.subTree);
	if (e.type === bc) {
		let t = P(e.children) && ws(e.children, !1);
		return t ? ha(t) : void 0;
	}
	if (e.type !== Sc) return e;
}
// @__NO_SIDE_EFFECTS__
function ga(e, t) {
	return F(e) ? /* @__PURE__ */ M({ name: e.name }, t, { setup: e }) : e;
}
function _a() {
	let e = el();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function va(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function ya(e) {
	let t = el(), n = /* @__PURE__ */ _r(null);
	if (t) {
		let r = t.refs === j ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function ba(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var xa = /* @__PURE__ */ new WeakMap();
function Sa(e, t, n, r, i = !1) {
	if (P(e)) {
		e.forEach((e, a) => Sa(e, t && (P(t) ? t[a] : t), n, r, i));
		return;
	}
	if (Ja(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && Sa(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? _l(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === j ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ I(d), p = d === j ? Le : (e) => !ba(u, e) && N(f, e), m = (e, t) => !(t && ba(u, t));
	if (l != null && l !== c) {
		if (Ca(t), Ke(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ gr(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (F(c)) Yr(c, s, 12, [o, u]);
	else {
		let t = Ke(c), r = /* @__PURE__ */ gr(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? p(c) ? d[c] : u[c] : m(c) || !e.k ? c.value : u[e.k];
					if (i) P(n) && Be(n, a);
					else if (P(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], p(c) && (d[c] = u[c]);
					else {
						let t = [a];
						m(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, p(c) && (d[c] = o)) : r && (m(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), xa.delete(e);
				};
				t.id = -1, xa.set(e, t), Ys(t, n);
			} else Ca(e), s();
		}
	}
}
function Ca(e) {
	let t = xa.get(e);
	t && (t.flags |= 8, xa.delete(e));
}
var wa = !1, Ta = () => {
	wa ||= (console.error("Hydration completed but contains mismatches."), !0);
}, Ea = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", Da = (e) => e.namespaceURI.includes("MathML"), Oa = (e) => {
	if (e.nodeType === 1) {
		if (Ea(e)) return "svg";
		if (Da(e)) return "mathml";
	}
}, ka = (e) => e.nodeType === 8;
function Aa(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: c, createComment: l } } = e, u = (e, t) => {
		t.hasChildNodes() ? (d(t.firstChild, e, null, null, null), fi(), t._vnode = e) : (n(null, e, t), fi(), t._vnode = e);
	}, d = (n, r, s, l, u, y = !1) => {
		y ||= !!r.dynamicChildren;
		let b = ka(n) && n.data === "[", x = () => h(n, r, s, l, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: ee } = r, T = n.nodeType;
		r.el = n, ee === -2 && (y = !1, r.dynamicChildren = null);
		let E = null;
		switch (S) {
			case xc:
				T === 3 ? (n.data !== r.children && (Ta(), n.data = r.children), E = a(n)) : r.children === "" ? (c(r.el = i(""), o(n), n), E = n) : E = x();
				break;
			case Sc:
				v(n) ? (E = a(n), _(r.el = n.content.firstChild, n, s)) : E = T !== 8 || b ? x() : a(n);
				break;
			case Cc:
				if (b && (n = a(n), T = n.nodeType), T === 1 || T === 3) {
					E = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += E.nodeType === 1 ? E.outerHTML : E.data), t === r.staticCount - 1 && (r.anchor = E), E = a(E);
					return b ? a(E) : E;
				}
				x();
				break;
			case bc:
				E = b ? m(n, r, s, l, u, y) : x();
				break;
			default: if (w & 1) E = (T !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !v(n) ? x() : f(n, r, s, l, u, y);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (E = b ? g(n) : ka(n) && n.data === "teleport start" ? g(n, n.data, "teleport end") : a(n), t(r, e, null, s, l, Oa(e), y), (Ja(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = Lc(Cc), t.anchor = E ? E.previousSibling : e.lastChild) : t = n.nodeType === 3 ? Vc("") : Lc(n.nodeType === 8 ? Sc : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? E = T === 8 ? r.type.hydrate(n, r, s, l, u, y, e, p) : x() : w & 128 && (E = r.type.hydrate(n, r, s, l, Oa(o(n)), u, y, e, d));
		}
		return C != null && Sa(C, null, l, r), E;
	}, f = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: c, dynamicProps: l, props: u, patchFlag: d, shapeFlag: f, dirs: m, transition: h } = t, g = c === "input" || c === "option", y = !!l;
		if (g || y || d !== -1) {
			m && Oi(t, null, n, "created");
			let c = !1;
			if (v(e)) {
				c = tc(null, h) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (c) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), h.beforeEnter(r);
				}
				_(r, e, n), t.el = e = r;
			}
			if (f & 16 && !(u && (u.innerHTML || u.textContent))) {
				let r = p(e.firstChild, t, e, n, i, a, o);
				for (r && !Fa(e, 1) && Ta(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (f & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (Fa(e, 0) || Ta(), e.textContent = t.children);
			}
			if (u) {
				if (g || y || !o || d & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in u) if (g && (a.endsWith("value") || a === "indeterminate") || Re(a) && !tt(a) || a[0] === "." || t && !tt(a) || l && l.includes(a)) {
						if (Ma(e, a, u[a])) continue;
						r(e, a, null, u[a], i, n);
					}
				} else if (u.onClick) r(e, "onClick", null, u.onClick, void 0, n);
				else if (d & 4 && /* @__PURE__ */ lr(u.style)) for (let e in u.style) u.style[e];
			}
			let b;
			(b = u && u.onVnodeBeforeMount) && Jc(b, n, t), m && Oi(t, null, n, "beforeMount"), ((b = u && u.onVnodeMounted) || m || c) && _c(() => {
				b && Jc(b, n, t), c && h.enter(e), m && Oi(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, p = (e, t, r, o, s, l, u) => {
		u ||= !!t.dynamicChildren;
		let f = t.children, p = f.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? f[t] : f[t] = Wc(f[t]), g = h.type === xc;
			e ? (g && !u && t + 1 < p && Wc(f[t + 1]).type === xc && (c(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = d(e, h, o, s, l, u)) : g && !h.children ? c(h.el = i(""), r) : (m || (m = !0, Fa(r, 1) || Ta()), n(null, h, r, null, o, s, Oa(r), l));
		}
		return e;
	}, m = (e, t, n, r, i, s) => {
		let { slotScopeIds: u } = t;
		u && (i = i ? i.concat(u) : u);
		let d = o(e), f = p(a(e), t, d, n, r, i, s);
		return f && ka(f) && f.data === "]" ? a(t.anchor = f) : (Ta(), c(t.anchor = l("]"), d, f), f);
	}, h = (e, t, r, i, c, l) => {
		if (La(e, t) || Ta(), t.el = null, l) {
			let t = g(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, Oa(d), c), r && (r.vnode.el = t.el, As(r, t.el)), u;
	}, g = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && ka(e) && (e.data === t && r++, e.data === n)) {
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
var ja = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function Ma(e, t, n) {
	return ja.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var Na = "data-allow-mismatch", Pa = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function Fa(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(Na);) e = e.parentElement;
	return Ia(e && e.getAttribute(Na), t);
}
function Ia(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(Pa[t]);
	}
}
function La(e, t) {
	return Fa(e.parentElement, 1) || Ra(e) || za(t);
}
function Ra(e) {
	return e.nodeType === 1 && Ia(e.getAttribute(Na), 1);
}
function za({ props: e }) {
	let t = e && e[Na];
	return typeof t == "string" && Ia(t, 1);
}
var Ba = ht().requestIdleCallback || ((e) => setTimeout(e, 1)), Va = ht().cancelIdleCallback || ((e) => clearTimeout(e)), Ha = (e = 1e4) => (t) => {
	let n = Ba(t, { timeout: e });
	return () => Va(n);
};
function Ua(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var Wa = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (Ua(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, Ga = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, Ka = (e = []) => (t, n) => {
	Ke(e) && (e = [e]);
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
function qa(e, t) {
	if (ka(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (ka(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var Ja = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function Ya(e) {
	F(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ ga({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => qa(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = $c;
			if (va(e), u) return () => Xa(u, e);
			let t = (t) => {
				l = null, Zr(t, e, 13, !r);
			};
			if (s && e.suspense || ol) return p().then((t) => () => Xa(t, e)).catch((e) => (t(e), () => r ? Lc(r, { error: e }) : null));
			let a = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L(), d = /* @__PURE__ */ L(!!i), f, m;
			return mo(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && Za(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Xa(u, e);
				if (c.value && r) return Lc(r, { error: c.value });
				if (n && !d.value) return Xa(n, e);
			};
		}
	});
}
function Xa(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = Lc(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var Za = (e) => e.type.__isKeepAlive, Qa = {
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
		let n = el(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), Ys(() => {
				a.isDeactivated = !1, a.a && ut(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && Jc(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = e.component;
			ac(t.m), ac(t.a), l(e, f, null, 1, s), Ys(() => {
				t.da && ut(t.da);
				let n = e.props && e.props.onVnodeUnmounted;
				n && Jc(n, t.parent, e), t.isDeactivated = !0;
			}, s);
		};
		function p(e) {
			io(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = vl(Ja(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !Nc(t, o)) ? p(t) : o && (io(o), t && io(t)), i.delete(e), a.delete(e);
		}
		Li(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => $a(e, t)), t && m((e) => !$a(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			g != null && (sc(n.subTree.type) ? Ys(() => {
				let e = ao(n.subTree);
				e.component && i.set(g, e);
			}, n.subTree.suspense) : i.set(g, ao(n.subTree)));
		};
		return lo(_), fo(_), po(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = ao(t);
				if (e.type === i.type && e.key === i.key) {
					io(i);
					let e = i.component.da;
					e && Ys(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!Mc(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = ao(r);
			if (s.type === Sc) return o = null, s;
			let c = s.type, l = vl(Ja(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !$a(u, l)) || d && l && $a(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = Bc(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && pa(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, sc(r.type) ? r : s;
		};
	}
};
function $a(e, t) {
	return P(e) ? e.some((e) => $a(e, t)) : Ke(e) ? e.split(",").includes(t) : Ge(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function eo(e, t) {
	no(e, "a", t);
}
function to(e, t) {
	no(e, "da", t);
}
function no(e, t, n = $c) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (oo(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Za(e.parent.vnode) && ro(r, t, n, e), e = e.parent;
	}
}
function ro(e, t, n, r) {
	let i = oo(t, e, r, !0);
	mo(() => {
		Be(r[t], i);
	}, n);
}
function io(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function ao(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function oo(e, t, n = $c, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			cn();
			let i = rl(n), a = Xr(t, n, e, r);
			return i(), ln(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var so = (e) => (t, n = $c) => {
	ol && e !== "sp" || oo(e, (...e) => t(...e), n);
}, co = so("bm"), lo = so("m"), uo = so("bu"), fo = so("u"), po = so("bum"), mo = so("um"), ho = so("sp"), go = so("rtg"), _o = so("rtc");
function vo(e, t = $c) {
	oo("ec", e, t);
}
var yo = "components", bo = "directives";
function xo(e, t) {
	return To(yo, e, !0, t) || e;
}
var So = /* @__PURE__ */ Symbol.for("v-ndc");
function Co(e) {
	return Ke(e) ? To(yo, e, !1) || e : e || So;
}
function wo(e) {
	return To(bo, e);
}
function To(e, t, n = !0, r = !1) {
	let i = bi || $c;
	if (i) {
		let n = i.type;
		if (e === yo) {
			let e = vl(n, !1);
			if (e && (e === t || e === it(t) || e === st(it(t)))) return n;
		}
		let a = Eo(i[e] || n[e], t) || Eo(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Eo(e, t) {
	return e && (e[t] || e[it(t)] || e[st(it(t))]);
}
function Do(e, t, n, r) {
	let i, a = n && n[r], o = P(e);
	if (o || Ke(e)) {
		let n = o && /* @__PURE__ */ lr(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ dr(e), s = /* @__PURE__ */ ur(e), e = Cn(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? hr(mr(e[n])) : mr(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (Je(e)) {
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
function Oo(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (P(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function ko(e, t, n, r, i, a) {
	if (n ??= {}, bi.ce || bi.parent && Ja(bi.parent) && bi.parent.ce) {
		let e = a != null && n.key == null ? M({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), R(), jc(bc, null, [Lc("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = wc.length;
	R();
	let c;
	try {
		let i = o && Ao(o(n)), s = n.key || a || i && i.key;
		c = jc(bc, { key: (s && !qe(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = wc.length; e > s; e--) Ec();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Ao(e) {
	return e.some((e) => !Mc(e) || !(e.type === Sc || e.type === bc && !Ao(e.children))) ? e : null;
}
function jo(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : ct(r)] = e[r];
	return n;
}
var Mo = (e) => e ? al(e) ? _l(e) : Mo(e.parent) : null, No = /* @__PURE__ */ M(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Mo(e.parent),
	$root: (e) => Mo(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => rs(e),
	$forceUpdate: (e) => e.f ||= () => {
		ci(e.update);
	},
	$nextTick: (e) => e.n ||= oi.bind(e.proxy),
	$watch: (e) => zi.bind(e)
}), Po = (e, t) => e !== j && !e.__isScriptSetup && N(e, t), Fo = {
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
			else if (Po(r, t)) return o[t] = 1, r[t];
			else if (i !== j && N(i, t)) return o[t] = 2, i[t];
			else if (N(a, t)) return o[t] = 3, a[t];
			else if (n !== j && N(n, t)) return o[t] = 4, n[t];
			else Qo && (o[t] = 0);
		}
		let l = No[t], u, d;
		if (l) return t === "$attrs" && yn(e.attrs, "get", ""), l(e);
		if ((u = s.__cssModules) && (u = u[t])) return u;
		if (n !== j && N(n, t)) return o[t] = 4, n[t];
		if (d = c.config.globalProperties, N(d, t)) return d[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Po(i, t) ? (i[t] = n, !0) : r !== j && N(r, t) ? (r[t] = n, !0) : N(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || e !== j && s[0] !== "$" && N(e, s) || Po(t, s) || N(a, s) || N(r, s) || N(No, s) || N(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? N(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, Io = /* @__PURE__ */ M({}, Fo, {
	get(e, t) {
		if (t !== Symbol.unscopables) return Fo.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !gt(t);
	}
});
function Lo() {
	return null;
}
function Ro() {
	return null;
}
function zo(e) {}
function Bo(e) {}
function Vo() {
	return null;
}
function Ho() {}
function Uo(e, t) {
	return null;
}
function Wo() {
	return Ko("useSlots").slots;
}
function Go() {
	return Ko("useAttrs").attrs;
}
function Ko(e) {
	let t = el();
	return t.setupContext ||= gl(t);
}
function qo(e) {
	return P(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Jo(e, t) {
	let n = qo(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? P(r) || F(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function Yo(e, t) {
	return !e || !t ? e || t : P(e) && P(t) ? e.concat(t) : M({}, qo(e), qo(t));
}
function Xo(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function Zo(e) {
	let t = el(), n = ol, r = e();
	il(), n && nl(!1);
	let i = () => {
		rl(t), n && nl(!0);
	}, a = () => {
		el() !== t && t.scope.off(), il(), n && nl(!1);
	};
	return Ye(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var Qo = !0;
function $o(e) {
	let t = rs(e), n = e.proxy, r = e.ctx;
	Qo = !1, t.beforeCreate && ts(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: v, destroyed: y, unmounted: b, render: x, renderTracked: S, renderTriggered: C, errorCaptured: w, serverPrefetch: ee, expose: T, inheritAttrs: E, components: te, directives: D, filters: ne } = t;
	if (l && es(l, r, null), o) for (let e in o) {
		let t = o[e];
		F(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		Je(t) && (e.data = /* @__PURE__ */ ir(t));
	}
	if (Qo = !0, a) for (let e in a) {
		let t = a[e], i = B({
			get: F(t) ? t.bind(n, n) : F(t.get) ? t.get.bind(n, n) : Ie,
			set: !F(t) && F(t.set) ? t.set.bind(n) : Ie
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) ns(s[e], r, n, e);
	if (c) {
		let e = F(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			ki(t, e[t]);
		});
	}
	u && ts(u, e, "c");
	function re(e, t) {
		P(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (re(co, d), re(lo, f), re(uo, p), re(fo, m), re(eo, h), re(to, g), re(vo, w), re(_o, S), re(go, C), re(po, v), re(mo, b), re(ho, ee), P(T)) {
		if (T.length) {
			let t = e.exposed ||= {};
			T.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	x && e.render === Ie && (e.render = x), E != null && (e.inheritAttrs = E), te && (e.components = te), D && (e.directives = D), ee && va(e);
}
function es(e, t, n = Ie) {
	P(e) && (e = cs(e));
	for (let n in e) {
		let r = e[n], i;
		i = Je(r) ? "default" in r ? Ai(r.from || n, r.default, !0) : Ai(r.from || n) : Ai(r), /* @__PURE__ */ gr(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function ts(e, t, n) {
	Xr(P(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function ns(e, t, n, r) {
	let i = r.includes(".") ? Bi(n, r) : () => n[r];
	if (Ke(e)) {
		let n = t[e];
		F(n) && Li(i, n);
	} else if (F(e)) Li(i, e.bind(n));
	else if (Je(e)) {
		if (P(e)) e.forEach((e) => ns(e, t, n, r));
		else {
			let r = F(e.handler) ? e.handler.bind(n) : t[e.handler];
			F(r) && Li(i, r, e);
		}
	}
}
function rs(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => is(c, e, o, !0)), is(c, t, o)), Je(t) && a.set(t, c), c;
}
function is(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && is(e, a, n, !0), i && i.forEach((t) => is(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = as[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var as = {
	data: os,
	props: ds,
	emits: ds,
	methods: us,
	computed: us,
	beforeCreate: ls,
	created: ls,
	beforeMount: ls,
	mounted: ls,
	beforeUpdate: ls,
	updated: ls,
	beforeDestroy: ls,
	beforeUnmount: ls,
	destroyed: ls,
	unmounted: ls,
	activated: ls,
	deactivated: ls,
	errorCaptured: ls,
	serverPrefetch: ls,
	components: us,
	directives: us,
	watch: fs,
	provide: os,
	inject: ss
};
function os(e, t) {
	return t ? e ? function() {
		return M(F(e) ? e.call(this, this) : e, F(t) ? t.call(this, this) : t);
	} : t : e;
}
function ss(e, t) {
	return us(cs(e), cs(t));
}
function cs(e) {
	if (P(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function ls(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function us(e, t) {
	return e ? M(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ds(e, t) {
	return e ? P(e) && P(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : M(/* @__PURE__ */ Object.create(null), qo(e), qo(t ?? {})) : t;
}
function fs(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = M(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = ls(e[r], t[r]);
	return n;
}
function ps() {
	return {
		app: null,
		config: {
			isNativeTag: Le,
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
var ms = 0;
function hs(e, t) {
	return function(n, r = null) {
		F(n) || (n = M({}, n)), r != null && !Je(r) && (r = null);
		let i = ps(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: ms++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: wl,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && F(e.install) ? (a.add(e), e.install(c, ...t)) : F(e) && (a.add(e), e(c, ...t))), c;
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
					let u = c._ceVNode || Lc(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, _l(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Xr(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = gs;
				gs = c;
				try {
					return e();
				} finally {
					gs = t;
				}
			}
		};
		return c;
	};
}
var gs = null;
function _s(e, t, n = j) {
	let r = el(), i = it(t), a = ot(t), o = vs(e, i), s = Er((o, s) => {
		let c, l = j, u;
		return Ii(() => {
			let t = e[i];
			lt(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!lt(o, c) && !(l !== j && lt(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), lt(e, l) && (lt(e, o) && !lt(o, u) || f && l !== j && !lt(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || j : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var vs = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${it(t)}Modifiers`] || e[`${ot(t)}Modifiers`];
function ys(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || j, i = n, a = t.startsWith("update:"), o = a && vs(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => Ke(e) ? e.trim() : e)), o.number && (i = i.map(ft)));
	let s, c = r[s = ct(t)] || r[s = ct(it(t))];
	!c && a && (c = r[s = ct(ot(t))]), c && Xr(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Xr(l, e, 6, i);
	}
}
var bs = /* @__PURE__ */ new WeakMap();
function xs(e, t, n = !1) {
	let r = n ? bs : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!F(e)) {
		let r = (e) => {
			let n = xs(e, t, !0);
			n && (s = !0, M(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (Je(e) && r.set(e, null), null) : (P(a) ? a.forEach((e) => o[e] = null) : M(o, a), Je(e) && r.set(e, o), o);
}
function Ss(e, t) {
	return !e || !Re(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), N(e, t[0].toLowerCase() + t.slice(1)) || N(e, ot(t)) || N(e, t));
}
function Cs(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = Si(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = Wc(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = Wc(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : Ts(s);
		}
	} catch (t) {
		wc.length = 0, Zr(t, e, 1), _ = Lc(Sc);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(ze) && (v = Es(v, a)), y = Bc(y, v, !1, !0));
	}
	return n.dirs && (y = Bc(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && pa(Ui(y.type) && fa(y) || y, n.transition), _ = y, Si(g), _;
}
function ws(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Mc(r)) {
			if (r.type !== Sc || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var Ts = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || Re(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Es = (e, t) => {
	let n = {};
	for (let r in e) ze(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function Ds(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? Os(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (ks(o, r, n) && !Ss(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || Os(r, o, l) : !!o;
	return !1;
}
function Os(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!N(e, a) || ks(t, e, a) && !Ss(n, a)) return !0;
	}
	return !1;
}
function ks(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && Je(r) && Je(i) ? !At(r, i) : r !== i;
}
function As({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var js = {}, Ms = () => Object.create(js), Ns = (e) => Object.getPrototypeOf(e) === js;
function Ps(e, t, n, r = !1) {
	let i = {}, a = Ms();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Is(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ ar(i) : e.type.props ? i : a, e.attrs = a;
}
function Fs(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ I(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (Ss(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (N(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = it(o);
						i[t] = Ls(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		Is(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (N(t, a) || (r = ot(a)) !== a && N(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ls(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && N(t, e) || (delete a[e], l = !0);
	}
	l && bn(e.attrs, "set", "");
}
function Is(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (tt(c)) continue;
		let l = t[c], u;
		i && N(i, u = it(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : Ss(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ I(n), r = s || j;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = Ls(i, t, s, r[s], e, !N(r, s));
		}
	}
	return o;
}
function Ls(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = N(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && F(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = rl(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ot(n)) && (r = !0));
	}
	return r;
}
var Rs = /* @__PURE__ */ new WeakMap();
function zs(e, t, n = !1) {
	let r = n ? Rs : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!F(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = zs(e, t, !0);
			M(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return Je(e) && r.set(e, Fe), Fe;
	if (P(a)) for (let e = 0; e < a.length; e++) {
		let t = it(a[e]);
		Bs(t) && (o[t] = j);
	}
	else if (a) for (let e in a) {
		let t = it(e);
		if (Bs(t)) {
			let n = a[e], r = o[t] = P(n) || F(n) ? { type: n } : M({}, n), i = r.type, c = !1, l = !0;
			if (P(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = F(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = F(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || N(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return Je(e) && r.set(e, l), l;
}
function Bs(e) {
	return e[0] !== "$" && !tt(e);
}
var Vs = (e) => e === "_" || e === "_ctx" || e === "$stable", Hs = (e) => P(e) ? e.map(Wc) : [Wc(e)], Us = (e, t, n) => {
	if (t._n) return t;
	let r = Ei((...e) => Hs(t(...e)), n);
	return r._c = !1, r;
}, Ws = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Vs(n)) continue;
		let i = e[n];
		if (F(i)) t[n] = Us(n, i, r);
		else if (i != null) {
			let e = Hs(i);
			t[n] = () => e;
		}
	}
}, Gs = (e, t) => {
	let n = Hs(t);
	e.slots.default = () => n;
}, Ks = (e, t, n) => {
	for (let r in t) (n || !Vs(r)) && (e[r] = t[r]);
}, qs = (e, t, n) => {
	let r = e.slots = Ms();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Ks(r, t, n), n && dt(r, "_", e, !0)) : Ws(t, r);
	} else t && Gs(e, t);
}, Js = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = j;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : Ks(i, t, n) : (a = !t.$stable, Ws(t, i)), o = t;
	} else t && (Gs(e, t), o = { default: 1 });
	if (a) for (let e in i) !Vs(e) && o[e] == null && delete i[e];
}, Ys = _c;
function Xs(e) {
	return Qs(e);
}
function Zs(e) {
	return Qs(e, Aa);
}
function Qs(e, t) {
	let n = ht();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = Ie, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Nc(e, t) && (r = pe(e), ce(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === Fe && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case xc:
				g(e, t, n, r);
				break;
			case Sc:
				_(e, t, n, r);
				break;
			case Cc:
				e ?? v(t, n, r, o);
				break;
			case bc:
				te(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? x(e, t, n, r, i, a, o, s, c) : d & 6 ? D(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, he);
		}
		u != null && i ? Sa(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && Sa(e.ref, null, a, e, !0);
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
	}, y = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = f(e), r(e, n, i), e = a;
		r(t, n, i);
	}, b = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, x = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) S(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), ee(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, S = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && w(e.children, f, null, i, s, $s(e, c), l, d), _ && Oi(e, null, i, "created"), C(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !tt(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Jc(p, i, e);
		}
		_ && Oi(e, null, i, "beforeMount");
		let v = tc(s, g);
		v && g.beforeEnter(f), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && Ys(() => {
			try {
				p && Jc(p, i, e), v && g.enter(f), _ && Oi(e, null, i, "mounted");
			} finally {}
		}, s);
	}, C = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || sc(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				C(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, w = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Gc(e[l]) : Wc(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, ee = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || j, m = t.props || j, h;
		if (n && ec(n, !1), (h = m.onVnodeBeforeUpdate) && Jc(h, n, t, e), f && Oi(t, e, n, "beforeUpdate"), n && ec(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? T(e.dynamicChildren, d, c, n, r, $s(t, i), o) : s || k(e, t, c, null, n, r, $s(t, i), o, !1), l > 0) {
			if (l & 16) E(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && E(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && Ys(() => {
			h && Jc(h, n, t, e), f && Oi(t, e, n, "updated");
		}, r);
	}, T = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || oc(c), f = u && (c.type === bc || !Nc(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, E = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== j) for (let o in t) !tt(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (tt(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, te = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), w(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (T(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && nc(e, t, !0)) : k(e, t, n, f, a, o, c, l, u);
	}, D = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ne(t, n, r, i, a, o, c) : re(e, t, c);
	}, ne = (e, t, n, r, i, a, o) => {
		let s = e.component = Qc(e, r, i);
		if (Za(e) && (s.ctx.renderer = he), sl(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ie, o, a), !e.el) {
				let r = s.subTree = Lc(Sc);
				_(null, r, t, n), e.placeholder = r.el;
			}
		} else ie(s, e, t, n, i, a, o);
	}, re = (e, t, n) => {
		let r = t.component = e.component;
		if (Ds(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, O(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ie = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = ic(e);
					if (n) {
						t && (t.el = c.el, O(e, t, o)), n.asyncDep.then(() => {
							Ys(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, f;
				ec(e, !1), t ? (t.el = c.el, O(e, t, o)) : t = c, n && ut(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Jc(f, s, t, c), ec(e, !0);
				let p = Cs(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el), pe(m), e, i, a), t.el = p.el, u === null && As(e, p.el), r && Ys(r, i), (f = t.props && t.props.onVnodeUpdated) && Ys(() => Jc(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Ja(t);
				if (ec(e, !1), l && ut(l), !m && (o = c && c.onVnodeBeforeMount) && Jc(o, d, t), ec(e, !0), s && _e) {
					let t = () => {
						e.subTree = Cs(e), _e(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = Cs(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Ys(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Ys(() => Jc(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Ja(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Ys(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Wt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => ci(u), ec(e, !0), l();
	}, O = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Fs(e, t.props, r, n), Js(e, t.children, n), cn(), di(e), ln();
	}, k = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				oe(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				ae(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && fe(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? oe(l, f, n, r, i, a, o, s, c) : fe(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && w(f, n, r, i, a, o, s, c));
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		e ||= Fe, t ||= Fe;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? Gc(t[f]) : Wc(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? fe(e, i, a, !0, !1, d) : w(t, n, r, i, a, o, s, c, d);
	}, oe = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? Gc(t[l]) : Wc(t[l]);
			if (Nc(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? Gc(t[f]) : Wc(t[f]);
			if (Nc(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? Gc(t[l]) : Wc(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) ce(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? Gc(t[l]) : Wc(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let _, v = 0, y = f - m + 1, b = !1, x = 0, S = Array(y);
			for (l = 0; l < y; l++) S[l] = 0;
			for (l = p; l <= d; l++) {
				let r = e[l];
				if (v >= y) {
					ce(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (_ = m; _ <= f; _++) if (S[_ - m] === 0 && Nc(r, t[_])) {
					u = _;
					break;
				}
				u === void 0 ? ce(r, i, a, !0) : (S[u - m] = l + 1, u >= x ? x = u : b = !0, h(r, t[u], n, null, i, a, o, s, c), v++);
			}
			let C = b ? rc(S) : Fe;
			for (_ = C.length - 1, l = y - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || oc(f) : r;
				S[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : b && (_ < 0 || l !== C[_] ? se(d, n, p, 2) : _--);
			}
		}
	}, se = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) se(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, he);
		else if (c === bc) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) se(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === Cc) y(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[ta] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), Ys(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[ta];
					s._isLeaving && s[ta](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, ce = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (cn(), Sa(s, null, n, e, !0), ln()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !Ja(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Jc(_, t, e), u & 6) de(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Oi(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, he, r) : l && !l.hasOnce && (a !== bc || d > 0 && d & 64) ? fe(l, t, n, !1, !0) : (a === bc && d & 384 || !i && u & 16) && fe(c, t, n), r && le(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Ys(() => {
			_ && Jc(_, t, e), h && Oi(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, le = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === bc;
		if (o && !a) {
			ue(n, r);
			return;
		}
		if (t === Cc) {
			b(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? ha(e) : e, c = () => {
			o ? d(n) && ue(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, ue = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, de = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		ac(c), ac(l), r && ut(r), i.stop(), a ? (a.flags |= 8, ce(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, ce(o, e, t, n)), s && Ys(s, t), Ys(() => {
			e.isUnmounted = !0;
		}, t);
	}, fe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ce(e[o], t, n, r, i);
	}, pe = (e) => {
		if (e.shapeFlag & 6) return pe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[Hi];
		return n ? f(n) : t;
	}, me = (e, t, n) => {
		mi(() => {
			e == null ? t._vnode && ce(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Zc());
	}, he = {
		p: h,
		um: ce,
		m: se,
		r: le,
		mt: ne,
		mc: w,
		pc: k,
		pbc: T,
		n: pe,
		o: e
	}, ge, _e;
	return t && ([ge, _e] = t(he)), {
		render: me,
		hydrate: ge,
		createApp: hs(me, ge)
	};
}
function $s({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function ec({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function tc(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function nc(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (P(r) && P(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Gc(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && nc(t, a)), a.type === xc && (a.patchFlag === -1 && (a = i[e] = Gc(a)), a.el = t.el), a.type === Sc && !a.el && (a.el = t.el);
	}
}
function rc(e) {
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
function ic(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : ic(t);
}
function ac(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function oc(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? oc(t.subTree) : null;
}
var sc = (e) => e.__isSuspense, cc = 0, lc = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) dc(t, n, r, i, a, o, s, c, l);
		else {
			if (a && a.deps > 0 && !e.suspense.isInFallback && !a.isHydrating) {
				t.suspense = e.suspense, t.suspense.vnode = t, t.el = e.el;
				return;
			}
			fc(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: mc,
	normalize: hc
};
function uc(e, t) {
	let n = e.props && e.props[t];
	F(n) && n();
}
function dc(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = pc(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (uc(e, "onPending"), uc(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), vc(f, e.ssFallback)) : f.resolve(!1, !0);
}
function fc(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, Nc(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), vc(d, p))) : (d.pendingId = cc++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, d.effects.length = 0, d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), vc(d, p))) : m && Nc(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && Nc(m, f)) c(m, f, n, r, i, d, a, o, s), vc(d, f);
	else if (uc(t, "onPending"), d.pendingBranch = f, d.pendingId = f.shapeFlag & 512 ? f.component.suspenseId : cc++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e, pendingId: t } = d;
		e > 0 ? setTimeout(() => {
			d.pendingId === t && d.fallback(p);
		}, e) : e === 0 && d.fallback(p);
	}
}
function pc(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = yc(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? pt(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: cc++,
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
					s === x.pendingId && (f(o, u, a === b && !e ? m(i) : a, 0), ui(c), d && r.ssFallback && (r.ssFallback.el = null));
				}), i && !x.isFallbackMountPending && (h(i.el) === u && (a = m(i), e = !0), p(i, l, x, !0), !g && d && r.ssFallback && Ys(() => r.ssFallback.el = null, x)), g || f(o, u, a, 0);
			}
			x.isFallbackMountPending = !1, vc(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let y = x.parent, S = !1;
			for (; y;) {
				if (y.pendingBranch) {
					for (let e = 0; e < c.length; e++) y.effects.push(c[e]);
					S = !0;
					break;
				}
				y = y.parent;
			}
			!S && !g && ui(c), x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), uc(r, "onResolve");
		},
		fallback(e) {
			if (!x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			uc(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), vc(x, e);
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
				Zr(t, e, 0);
			}).then((o) => {
				if (e.isUnmounted || x.isUnmounted || x.pendingId !== e.suspenseId) return;
				if (il(), !e.scope.active) {
					i && --x.deps === 0 && x.resolve();
					return;
				}
				e.asyncResolved = !0;
				let { vnode: s } = e;
				ll(e, o, !1), a && (s.el = a);
				let c = !a && e.subTree.el;
				t(e, s, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), c && (s.placeholder = null, g(c)), As(e, s.el), i && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			x.isUnmounted = !0, x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && p(x.pendingBranch, n, e, t);
		}
	};
	return x;
}
function mc(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = pc(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function hc(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = gc(r ? n.default : n), e.ssFallback = r ? gc(n.fallback) : Lc(Sc);
}
function gc(e) {
	let t;
	if (F(e)) {
		let n = Dc && e._c;
		n && (e._d = !1, R()), e = e(), n && (e._d = !0, t = Tc, Ec());
	}
	return P(e) && (e = ws(e)), e = Wc(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function _c(e, t) {
	t && t.pendingBranch ? P(e) ? t.effects.push(...e) : t.effects.push(e) : ui(e);
}
function vc(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, As(r, i));
}
function yc(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var bc = /* @__PURE__ */ Symbol.for("v-fgt"), xc = /* @__PURE__ */ Symbol.for("v-txt"), Sc = /* @__PURE__ */ Symbol.for("v-cmt"), Cc = /* @__PURE__ */ Symbol.for("v-stc"), wc = [], Tc = null;
function R(e = !1) {
	wc.push(Tc = e ? null : []);
}
function Ec() {
	wc.pop(), Tc = wc[wc.length - 1] || null;
}
var Dc = 1;
function Oc(e, t = !1) {
	Dc += e, e < 0 && Tc && t && (Tc.hasOnce = !0);
}
function kc(e) {
	return e.dynamicChildren = Dc > 0 ? Tc || Fe : null, Ec(), Dc > 0 && Tc && Tc.push(e), e;
}
function Ac(e, t, n, r, i, a) {
	return kc(z(e, t, n, r, i, a, !0));
}
function jc(e, t, n, r, i) {
	return kc(Lc(e, t, n, r, i, !0));
}
function Mc(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Nc(e, t) {
	return e.type === t.type && e.key === t.key;
}
function Pc(e) {}
var Fc = ({ key: e }) => e ?? null, Ic = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : Ke(e) || /* @__PURE__ */ gr(e) || F(e) ? {
	i: bi,
	r: e,
	k: t,
	f: !!n
} : e);
function z(e, t = null, n = null, r = 0, i = null, a = e === bc ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Fc(t),
		ref: t && Ic(t),
		scopeId: xi,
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
		ctx: bi
	};
	return s ? (Kc(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= Ke(n) ? 8 : 16), Dc > 0 && !o && Tc && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Tc.push(c), c;
}
var Lc = Rc;
function Rc(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== So || (e = Sc), Mc(e)) {
		let r = Bc(e, t, !0);
		return n && Kc(r, n), Dc > 0 && !a && Tc && (r.shapeFlag & 6 ? Tc[Tc.indexOf(e)] = r : Tc.push(r)), r.patchFlag = -2, r;
	}
	if (yl(e) && (e = e.__vccOpts), t) {
		t = zc(t);
		let { class: e, style: n } = t;
		e && !Ke(e) && (t.class = St(e)), Je(n) && (/* @__PURE__ */ fr(n) && !P(n) && (n = M({}, n)), t.style = _t(n));
	}
	let o = Ke(e) ? 1 : sc(e) ? 128 : Ui(e) ? 64 : Je(e) ? 4 : F(e) ? 2 : 0;
	return z(e, t, n, r, i, o, a, !0);
}
function zc(e) {
	return e ? /* @__PURE__ */ fr(e) || Ns(e) ? M({}, e) : e : null;
}
function Bc(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? qc(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Fc(l),
		ref: t && t.ref ? n && a ? P(a) ? a.concat(Ic(t)) : [a, Ic(t)] : Ic(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== bc ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Bc(e.ssContent),
		ssFallback: e.ssFallback && Bc(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && pa(u, c.clone(u)), u;
}
function Vc(e = " ", t = 0) {
	return Lc(xc, null, e, t);
}
function Hc(e, t) {
	let n = Lc(Cc, null, e);
	return n.staticCount = t, n;
}
function Uc(e = "", t = !1) {
	return t ? (R(), jc(Sc, null, e)) : Lc(Sc, null, e);
}
function Wc(e) {
	return e == null || typeof e == "boolean" ? Lc(Sc) : P(e) ? Lc(bc, null, e.slice()) : Mc(e) ? Gc(e) : Lc(xc, null, String(e));
}
function Gc(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Bc(e);
}
function Kc(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (P(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Kc(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Ns(t) ? t._ctx = bi : r === 3 && bi && (bi.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (F(t)) {
		if (r & 65) {
			Kc(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: bi
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [Vc(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function qc(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = St([t.class, r.class]));
		else if (e === "style") t.style = _t([t.style, r.style]);
		else if (Re(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(P(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !ze(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Jc(e, t, n, r = null) {
	Xr(e, t, 7, [n, r]);
}
var Yc = ps(), Xc = 0;
function Zc() {
	return Xc;
}
function Qc(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || Yc, a = {
		uid: Xc++,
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
		scope: new Rt(!0),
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
		propsOptions: zs(r, i),
		emitsOptions: xs(r, i),
		emit: null,
		emitted: null,
		propsDefaults: j,
		inheritAttrs: r.inheritAttrs,
		ctx: j,
		data: j,
		props: j,
		attrs: j,
		slots: j,
		refs: j,
		setupState: j,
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = ys.bind(null, a), e.ce && e.ce(a), a;
}
var $c = null, el = () => $c || bi, tl, nl;
{
	let e = ht(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	tl = t("__VUE_INSTANCE_SETTERS__", (e) => $c = e), nl = t("__VUE_SSR_SETTERS__", (e) => ol = e);
}
var rl = (e) => {
	let t = $c;
	return tl(e), e.scope.on(), () => {
		e.scope.off(), tl(t);
	};
}, il = () => {
	$c && $c.scope.off(), tl(null);
};
function al(e) {
	return e.vnode.shapeFlag & 4;
}
var ol = !1;
function sl(e, t = !1, n = !1) {
	t && nl(t);
	let { props: r, children: i } = e.vnode, a = al(e);
	Ps(e, r, a, t), qs(e, i, n || t);
	let o = a ? cl(e, t) : void 0;
	return t && nl(!1), o;
}
function cl(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Fo);
	let { setup: r } = n;
	if (r) {
		cn();
		let n = e.setupContext = r.length > 1 ? gl(e) : null, i = rl(e), a = Yr(r, e, 0, [e.props, n]), o = Ye(a);
		if (ln(), i(), (o || e.sp) && !Ja(e) && va(e), o) {
			if (a.then(il, il), t) return a.then((n) => {
				nl(!0);
				try {
					ll(e, n, t);
				} finally {
					nl(!1);
				}
			}).catch((t) => {
				Zr(t, e, 0);
			});
			e.asyncDep = a;
		} else ll(e, a, t);
	} else ml(e, t);
}
function ll(e, t, n) {
	F(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : Je(t) && (e.setupState = wr(t)), ml(e, n);
}
var ul, dl;
function fl(e) {
	ul = e, dl = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, Io));
	};
}
var pl = () => !ul;
function ml(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && ul && !r.render) {
			let t = r.template || rs(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = M(M({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = ul(t, s);
			}
		}
		e.render = r.render || Ie, dl && dl(e);
	}
	{
		let t = rl(e);
		cn();
		try {
			$o(e);
		} finally {
			ln(), t();
		}
	}
}
var hl = { get(e, t) {
	return yn(e, "get", ""), e[t];
} };
function gl(e) {
	return {
		attrs: new Proxy(e.attrs, hl),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function _l(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(wr(pr(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in No) return No[n](e);
		},
		has(e, t) {
			return t in e || t in No;
		}
	}) : e.proxy;
}
function vl(e, t = !0) {
	return F(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function yl(e) {
	return F(e) && "__vccOpts" in e;
}
var B = (e, t) => /* @__PURE__ */ Nr(e, t, ol);
function bl(e, t, n) {
	try {
		Oc(-1);
		let r = arguments.length;
		return r === 2 ? Je(t) && !P(t) ? Mc(t) ? Lc(e, null, [t]) : Lc(e, t) : Lc(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Mc(n) && (n = [n]), Lc(e, t, n));
	} finally {
		Oc(1);
	}
}
function xl() {}
function Sl(e, t, n, r) {
	let i = n[r];
	if (i && Cl(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function Cl(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (lt(n[e], t[e])) return !1;
	return Dc > 0 && Tc && Tc.push(e), !0;
}
var wl = "3.5.44", Tl = Ie, El = Jr, Dl = _i, Ol = yi, kl = {
	createComponentInstance: Qc,
	setupComponent: sl,
	renderComponentRoot: Cs,
	setCurrentRenderingInstance: Si,
	isVNode: Mc,
	normalizeVNode: Wc,
	getComponentPublicInstance: _l,
	ensureValidVNode: Ao,
	pushWarningContext: Wr,
	popWarningContext: Gr
}, Al = void 0, jl = typeof window < "u" && window.trustedTypes;
if (jl) try {
	Al = /* @__PURE__ */ jl.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ml = Al ? (e) => Al.createHTML(e) : (e) => e, Nl = "http://www.w3.org/2000/svg", Pl = "http://www.w3.org/1998/Math/MathML", Fl = typeof document < "u" ? document : null, Il = Fl && /* @__PURE__ */ Fl.createElement("template"), Ll = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Fl.createElementNS(Nl, e) : t === "mathml" ? Fl.createElementNS(Pl, e) : n ? Fl.createElement(e, { is: n }) : Fl.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Fl.createTextNode(e),
	createComment: (e) => Fl.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Fl.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Il.innerHTML = Ml(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Il.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Rl = "transition", zl = "animation", Bl = /* @__PURE__ */ Symbol("_vtc"), Vl = {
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
}, Hl = /* @__PURE__ */ M({}, aa, Vl), Ul = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = Hl, e))((e, { slots: t }) => bl(ca, Kl(e), t)), Wl = (e, t = []) => {
	P(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, Gl = (e) => e ? P(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function Kl(e) {
	let t = {};
	for (let n in e) n in Vl || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = ql(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: S = _, onAppear: C = v, onAppearCancelled: w = y } = t, ee = (e, t, n, r) => {
		e._enterCancelled = r, Xl(e, t ? u : s), Xl(e, t ? l : o), n && n();
	}, T = (e, t) => {
		e._isLeaving = !1, Xl(e, d), Xl(e, p), Xl(e, f), t && t();
	}, E = (e) => (t, n) => {
		let i = e ? C : v, o = () => ee(t, e, n);
		Wl(i, [t, o]), Zl(() => {
			Xl(t, e ? c : a), Yl(t, e ? u : s), Gl(i) || $l(t, r, h, o);
		});
	};
	return M(t, {
		onBeforeEnter(e) {
			Wl(_, [e]), Yl(e, a), Yl(e, o);
		},
		onBeforeAppear(e) {
			Wl(S, [e]), Yl(e, c), Yl(e, l);
		},
		onEnter: E(!1),
		onAppear: E(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => T(e, t);
			Yl(e, d), e._enterCancelled ? (Yl(e, f), ru(e)) : (ru(e), Yl(e, f)), Zl(() => {
				e._isLeaving && (Xl(e, d), Yl(e, p), Gl(b) || $l(e, r, g, n));
			}), Wl(b, [e, n]);
		},
		onEnterCancelled(e) {
			ee(e, !1, void 0, !0), Wl(y, [e]);
		},
		onAppearCancelled(e) {
			ee(e, !0, void 0, !0), Wl(w, [e]);
		},
		onLeaveCancelled(e) {
			T(e), Wl(x, [e]);
		}
	});
}
function ql(e) {
	if (e == null) return null;
	if (Je(e)) return [Jl(e.enter), Jl(e.leave)];
	{
		let t = Jl(e);
		return [t, t];
	}
}
function Jl(e) {
	return pt(e);
}
function Yl(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Bl] || (e[Bl] = /* @__PURE__ */ new Set())).add(t);
}
function Xl(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Bl];
	n && (n.delete(t), n.size || (e[Bl] = void 0));
}
function Zl(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var Ql = 0;
function $l(e, t, n, r) {
	let i = e._endId = ++Ql, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = eu(e, t);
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
function eu(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Rl}Delay`), a = r(`${Rl}Duration`), o = tu(i, a), s = r(`${zl}Delay`), c = r(`${zl}Duration`), l = tu(s, c), u = null, d = 0, f = 0;
	t === Rl ? o > 0 && (u = Rl, d = o, f = a.length) : t === zl ? l > 0 && (u = zl, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Rl : zl : null, f = u ? u === Rl ? a.length : c.length : 0);
	let p = u === Rl && /\b(?:transform|all)(?:,|$)/.test(r(`${Rl}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function tu(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => nu(t) + nu(e[n])));
}
function nu(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ru(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function iu(e, t, n) {
	let r = e[Bl];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var au = /* @__PURE__ */ Symbol("_vod"), ou = /* @__PURE__ */ Symbol("_vsh"), su = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[au] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : cu(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), cu(e, !0), r.enter(e)) : r.leave(e, () => {
			cu(e, !1);
		}) : cu(e, t));
	},
	beforeUnmount(e, { value: t }) {
		cu(e, t);
	}
};
function cu(e, t) {
	e.style.display = t ? e[au] : "none", e[ou] = !t;
}
function lu() {
	su.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var uu = /* @__PURE__ */ Symbol("");
function du(e) {
	let t = el();
	if (!t) return;
	let n = t.ut = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => pu(e, n));
	}, r = () => {
		let r = e(t.proxy);
		t.ce ? pu(t.ce, r) : fu(t.subTree, r), n(r);
	};
	uo(() => {
		ui(r);
	}), lo(() => {
		Li(r, Ie, { flush: "post" });
		let e = new MutationObserver(r);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), mo(() => e.disconnect());
	});
}
function fu(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			fu(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) pu(e.el, t);
	else if (e.type === bc) e.children.forEach((e) => fu(e, t));
	else if (e.type === Cc) {
		let { el: n, anchor: r } = e;
		for (; n && (pu(n, t), n !== r);) n = n.nextSibling;
	}
}
function pu(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = It(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[uu] = r;
	}
}
var mu = /(?:^|;)\s*display\s*:/;
function hu(e, t, n) {
	let r = e.style, i = Ke(n), a = !1;
	if (n && !i) {
		if (t) {
			if (Ke(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? _u(r, t, "");
			}
			else for (let e in t) n[e] ?? _u(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? _u(r, i, "") : xu(e, i, !Ke(t) && t ? t[i] : void 0, o) || _u(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[uu];
			e && (n += ";" + e), r.cssText = n, a = mu.test(n);
		}
	} else t && e.removeAttribute("style");
	au in e && (i && t === n || (e[au] = a ? r.display : ""), e[ou] && (r.display = "none"));
}
var gu = /\s*!important$/;
function _u(e, t, n) {
	if (P(n)) n.forEach((n) => _u(e, t, n));
	else if (n ??= "", t.startsWith("--")) gu.test(n) ? e.setProperty(t, n.replace(gu, ""), "important") : e.setProperty(t, n);
	else {
		let r = bu(e, t);
		gu.test(n) ? e.setProperty(ot(r), n.replace(gu, ""), "important") : e[r] = n;
	}
}
var vu = [
	"Webkit",
	"Moz",
	"ms"
], yu = {};
function bu(e, t) {
	let n = yu[t];
	if (n) return n;
	let r = it(t);
	if (r !== "filter" && r in e) return yu[t] = r;
	r = st(r);
	for (let n = 0; n < vu.length; n++) {
		let i = vu[n] + r;
		if (i in e) return yu[t] = i;
	}
	return t;
}
function xu(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && Ke(r) && n === r;
}
var Su = "http://www.w3.org/1999/xlink";
function Cu(e, t, n, r, i, a = wt(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Su, t.slice(6, t.length)) : e.setAttributeNS(Su, t, n) : n == null || a && !Tt(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : qe(n) ? String(n) : n);
}
function wu(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ml(n) : n);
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
		r === "boolean" ? n = Tt(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Tu(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Eu(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Du = /* @__PURE__ */ Symbol("_vei");
function Ou(e, t, n, r, i = null) {
	let a = e[Du] || (e[Du] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = ju(t);
		r ? Tu(e, n, a[t] = Fu(r, i), s) : o && (Eu(e, n, o, s), a[t] = void 0);
	}
}
var ku = /(Once|Passive|Capture)$/, Au = /^on:?(?:Once|Passive|Capture)$/;
function ju(e) {
	let t, n;
	for (; (n = e.match(ku)) && !Au.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : ot(e.slice(2)), t];
}
var Mu = 0, Nu = /* @__PURE__ */ Promise.resolve(), Pu = () => Mu ||= (Nu.then(() => Mu = 0), Date.now());
function Fu(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (P(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && Xr(e, t, 5, a);
			}
		} else Xr(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Pu(), n;
}
var Iu = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Lu = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? iu(e, r, o) : t === "style" ? hu(e, n, r) : Re(t) ? ze(t) || Ou(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Ru(e, t, r, o)) ? (wu(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Cu(e, t, r, o, a, t !== "value")) : e._isVueCE && (zu(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !Ke(r))) ? wu(e, it(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Cu(e, t, r, o));
};
function Ru(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Iu(t) && F(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Iu(t) && Ke(n) ? !1 : t in e;
}
function zu(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = it(t);
	return Array.isArray(n) ? n.some((e) => it(e) === r) : Object.keys(n).some((e) => it(e) === r);
}
var Bu = {};
// @__NO_SIDE_EFFECTS__
function Vu(e, t, n) {
	let r = /* @__PURE__ */ ga(e, t);
	$e(r) && (r = M({}, r, t));
	class i extends Wu {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var Hu = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ Vu(e, t, Vd)), Uu = typeof HTMLElement < "u" ? HTMLElement : class {}, Wu = class e extends Uu {
	constructor(e, t = {}, n = Bd) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== Bd ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(M({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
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
		this._connected = !1, oi(() => {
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
			if (n && !P(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = pt(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[it(e)] = !0);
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
		if (t) for (let e in t) N(this, e) || Object.defineProperty(this, e, { get: () => xr(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = P(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(it)) Object.defineProperty(this, e, {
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
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : Bu, r = it(e);
		t && this._numberProps && this._numberProps[r] && (n = pt(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === Bu ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(ot(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(ot(e), t + "") : t || this.removeAttribute(ot(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), Rd(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = Lc(this._def, M(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, $e(t[0]) ? M({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), ot(e) !== e && t(ot(e), n);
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
function Gu(e) {
	let t = el();
	return t && t.ce || null;
}
function Ku() {
	let e = Gu();
	return e && e.shadowRoot;
}
function qu(e = "$style") {
	{
		let t = el();
		if (!t) return j;
		let n = t.type.__cssModules;
		return n && n[e] || j;
	}
}
var Ju = /* @__PURE__ */ new WeakMap(), Yu = /* @__PURE__ */ new WeakMap(), Xu = /* @__PURE__ */ Symbol("_moveCb"), Zu = /* @__PURE__ */ Symbol("_enterCb"), Qu = /* @__PURE__ */ new WeakMap(), $u = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ M({}, Hl, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = el(), r = ra(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && cd(i[0].el, n.vnode.el, td(e))), s);
		return fo(() => {
			if (Qu.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = td(e);
			i.forEach(ed);
			let r = o && sd(o, n.vnode.el);
			o = void 0, i.forEach((e) => nd(e, r));
			let a = i.filter(rd);
			ru(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				Yl(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[Xu] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[Xu] = null, Xl(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ I(e), u = Kl(l), d = l.tag || bc;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[ou] && (i.push(t), pa(t, ua(t, u, r, n)), Ju.set(t, id(t.el)));
			}
			a = t.default ? ma(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && pa(t, ua(t, u, r, n));
			}
			return i.length && (o = ad(n), Qu.set(n, c)), Lc(d, null, a);
		};
	}
});
function ed(e) {
	let t = e.el;
	t[Xu] && t[Xu](), t[Zu] && t[Zu]();
}
function td(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function nd(e, t) {
	Yu.set(e, id(e.el, t));
}
function rd(e) {
	let t = Ju.get(e), n = Yu.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function id(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function ad(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = Qu.get(n);
		if (r) {
			let i = od(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(M(id(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function od(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function sd(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && id(n.item, n);
}
function cd(e, t, n) {
	let r = e.cloneNode(), i = e[Bl];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = eu(r);
	return a.removeChild(r), o;
}
var ld = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return P(t) ? (e) => ut(t, e) : t;
};
function ud(e) {
	e.target.composing = !0;
}
function dd(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var fd = /* @__PURE__ */ Symbol("_assign"), pd = /* @__PURE__ */ Symbol("_initialValue");
function md(e, t, n) {
	return t && (e = e.trim()), n && (e = ft(e)), e;
}
var hd = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[pd] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[pd] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[fd] = ld(i);
		let a = r || i.props && i.props.type === "number";
		Tu(e, t ? "change" : "input", (t) => {
			t.target.composing || e[fd](md(e.value, n, a));
		}), (n || a) && Tu(e, "change", () => {
			e.value = md(e.value, n, a);
		}), t || (Tu(e, "compositionstart", ud), Tu(e, "compositionend", dd), Tu(e, "change", dd));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[pd];
		delete e[pd], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[fd](md(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[fd] = ld(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ft(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, gd = {
	deep: !0,
	created(e, t, n) {
		e[fd] = ld(n), Tu(e, "change", () => {
			let t = e._modelValue, n = Sd(e), r = e.checked, i = e[fd];
			if (P(t)) {
				let e = jt(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (Ue(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(Cd(e, r));
		});
	},
	mounted: _d,
	beforeUpdate(e, t, n) {
		e[fd] = ld(n), _d(e, t, n);
	}
};
function _d(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (P(t)) i = jt(t, r.props.value) > -1;
	else if (Ue(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = At(t, Cd(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var vd = {
	created(e, { value: t }, n) {
		e.checked = At(t, n.props.value), e[fd] = ld(n), Tu(e, "change", () => {
			e[fd](Sd(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[fd] = ld(r), t !== n && (e.checked = At(t, r.props.value));
	}
}, yd = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Tu(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ft(Sd(e)) : Sd(e)), r = e.multiple, i = r ? Ue(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? P(i) ? t.slice() : t : i];
			try {
				e[fd](i);
			} finally {
				oi(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[fd] = ld(r);
	},
	mounted(e, { value: t }) {
		xd(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[fd] = ld(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && bd(t, n[1], n[0]) || xd(e, t);
	}
};
function bd(e, t, n) {
	if (!n || P(e)) return At(e, t);
	if (Ue(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function xd(e, t) {
	let n = e.multiple, r = P(t);
	if (!n || r || Ue(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = Sd(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : jt(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (At(Sd(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Sd(e) {
	return "_value" in e ? e._value : e.value;
}
function Cd(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var wd = {
	created(e, t, n) {
		Ed(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		Ed(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		Ed(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		Ed(e, t, n, r, "updated");
	}
};
function Td(e, t) {
	switch (e) {
		case "SELECT": return yd;
		case "TEXTAREA": return hd;
		default: switch (t) {
			case "checkbox": return gd;
			case "radio": return vd;
			default: return hd;
		}
	}
}
function Ed(e, t, n, r, i) {
	let a = Td(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Dd() {
	hd.getSSRProps = ({ value: e }) => ({ value: e }), vd.getSSRProps = ({ value: e }, t) => {
		if (t.props && At(t.props.value, e)) return { checked: !0 };
	}, gd.getSSRProps = ({ value: e }, t) => {
		if (P(e)) {
			if (t.props && jt(e, t.props.value) > -1) return { checked: !0 };
		} else if (Ue(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, wd.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = Td(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var Od = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], kd = {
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
	exact: (e, t) => Od.some((n) => e[`${n}Key`] && !t.includes(n))
}, Ad = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = kd[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, jd = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, Md = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = ot(n.key);
		if (t.some((e) => e === r || jd[e] === r)) return e(n);
	}));
}, Nd = /* @__PURE__ */ M({ patchProp: Lu }, Ll), Pd, Fd = !1;
function Id() {
	return Pd ||= Xs(Nd);
}
function Ld() {
	return Pd = Fd ? Pd : Zs(Nd), Fd = !0, Pd;
}
var Rd = ((...e) => {
	Id().render(...e);
}), zd = ((...e) => {
	Ld().hydrate(...e);
}), Bd = ((...e) => {
	let t = Id().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = Ud(e);
		if (!r) return;
		let i = t._component;
		F(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Hd(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), Vd = ((...e) => {
	let t = Ld().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = Ud(e);
		if (t) return n(t, !0, Hd(t));
	}, t;
});
function Hd(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Ud(e) {
	return Ke(e) ? document.querySelector(e) : e;
}
var Wd = !1, Gd = () => {
	Wd || (Wd = !0, Dd(), lu());
}, Kd = {
	workspace: 16,
	save: 16
}, qd = O().regex(/^[a-z0-9][a-z0-9-]*$/, "必须是小写字母、数字与短横线").max(64);
O().regex(/^\d+\.\d+\.\d+$/, "必须是 x.y.z 形式的版本号");
var Jd = u().int().nonnegative(), Yd = Oe({}), Xd = k({
	ownerKey: O().min(1),
	ownerLabel: O(),
	ruleId: qd,
	currentSaveId: O().nullable(),
	campaignId: O().optional(),
	data: Yd,
	savedHash: O(),
	schemaVersion: u().int(),
	updatedAt: Jd
}), Zd = k({
	partyNames: y(O()).default([]),
	partyCount: u().int().nonnegative().default(0),
	location: O().optional(),
	round: u().int().optional()
}), Qd = m([
	"读档前",
	"新存档前",
	"切换规则前",
	"恢复备份前",
	"改动模组前",
	"迁移前"
]), $d = k({
	id: O().min(1),
	ownerKey: O().min(1),
	ownerLabel: O(),
	ruleId: qd,
	name: O().min(1).max(80),
	note: O().max(400).default(""),
	kind: m(["manual", "auto"]),
	autoReason: Qd.optional(),
	branchedFrom: O().optional(),
	campaignId: O().optional(),
	createdAt: Jd,
	updatedAt: Jd,
	deletedAt: Jd.optional(),
	summary: Zd,
	snapshot: Yd,
	hash: O(),
	schemaVersion: u().int()
}), ef = k({
	groupBy: O().min(1).default("group"),
	collapsed: y(O()).default([]),
	skipImportPreview: C().default(!1),
	skipRemovePrompt: C().default(!1),
	skipDependencyPrompt: C().default(!1),
	lang: O().min(1).default("cn"),
	overrideLevel: m([
		"campaign",
		"rule",
		"global"
	]).default("campaign")
}), tf = k({
	reminderDays: u().int().nonnegative().default(7),
	reminderSaves: u().int().nonnegative().default(10),
	skipAutoSaveOnLoad: C().default(!1),
	undoLimit: u().int().min(1).max(500).default(50),
	library: ef.default(() => ef.parse({}))
}), nf = k({
	lastExportAt: Jd.nullable().default(null),
	savesSinceExport: u().int().nonnegative().default(0),
	persistRequested: C().default(!1),
	persistGranted: C().default(!1)
}), rf = 864e5;
function af(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.ceil(e / 1024)} KB` : `${(e / 1024 / 1024).toFixed(1)} MB`;
}
function of(e, t, n, r) {
	let i = r === void 0 ? "" : ` · 约 ${af(r)}`;
	if (e.lastExportAt === null) return {
		kind: "never",
		daysSince: null,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: `还没有导出过备份${i}`
	};
	let a = Math.max(0, Math.floor((n - e.lastExportAt) / rf)), o = t.reminderDays > 0 && a >= t.reminderDays || t.reminderSaves > 0 && e.savesSinceExport >= t.reminderSaves, s = a === 0 ? "今天" : `${a} 天前`, c = (o ? `建议导出备份 · 上次完整备份：${s}，之后保存 ${e.savesSinceExport} 次` : `上次完整备份：${s} · 之后保存 ${e.savesSinceExport} 次`) + i;
	return {
		kind: o ? "due" : "ok",
		daysSince: a,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: c
	};
}
async function sf(e) {
	return nf.parse(await e.getMeta("backup") ?? {});
}
async function cf(e) {
	return tf.parse(await e.getMeta("settings") ?? {});
}
async function lf(e, t) {
	let n = await sf(e);
	await e.setMeta("backup", {
		...n,
		lastExportAt: t,
		savesSinceExport: 0
	});
}
async function uf(e, t = globalThis.navigator?.storage) {
	let n = await sf(e);
	if (n.persistRequested) return n;
	let r = t?.persist ? await t.persist() : !1, i = {
		...n,
		persistRequested: !0,
		persistGranted: r
	};
	return await e.setMeta("backup", i), i;
}
// src/library/prefetch.ts
var df = (e) => e instanceof Error ? e.message : String(e), ff = class {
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
		let t = {
			skipped: null,
			fetched: [],
			cached: [],
			errors: []
		};
		for (let e of this.deps.codeSets) {
			let n = `书目（${e}）`;
			try {
				if (await this.deps.directory.peek(e)) {
					t.cached.push(n);
					continue;
				}
				let r = await this.deps.directory.get(e);
				r.errors.books || r.errors.adventures ? t.errors.push(r.errors.books ?? r.errors.adventures) : t.fetched.push(n);
			} catch (e) {
				t.errors.push(`${n}：${df(e)}`);
			}
		}
		for (let n of e.filter((e) => e.kind === "official")) {
			let e = `文件清单（${n.id}）`;
			try {
				if (await this.deps.files.cachedFileList(n)) {
					t.cached.push(e);
					continue;
				}
				await this.deps.files.fileList(n), t.fetched.push(e);
			} catch (n) {
				t.errors.push(`${e}：${df(n)}`);
			}
		}
		return t;
	}
};
function pf(e = globalThis) {
	return e.__TRPG_PREFETCH__ === void 0 ? !e.navigator?.webdriver && e.navigator?.onLine !== !1 : e.__TRPG_PREFETCH__;
}
function mf(e, { delayMs: t = 3e3, allowed: n = pf() } = {}) {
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
var hf = [i("cn-official").codeSet], gf = k({
	kind: O().min(1),
	set: O().min(1),
	prop: O().min(1),
	hash: O().min(1),
	label: O().optional(),
	author: O().optional(),
	itemId: O().optional()
}), _f = k({
	rule: O().min(1),
	codeSet: O().min(1),
	scopes: y(O()).default([]),
	include: y(O()).default([]),
	exclude: y(O()).default([]),
	choices: _(O(), O()).default({})
}), vf = k({
	actor: _(O(), g()).default({}),
	items: _(O(), _(O(), g())).default({}),
	effects: _(O(), _(O(), g())).default({}),
	itemAdded: y(_(O(), g())).default([]),
	itemRemoved: y(O()).default([]),
	effectAdded: y(_(O(), g())).default([]),
	effectRemoved: y(O()).default([])
}), yf = k({
	ref: O().min(1),
	advancement: O().min(1).optional(),
	level: u().int().optional(),
	part: O().min(1).optional(),
	effect: O().min(1).optional(),
	change: u().int().nonnegative().optional(),
	label: O().optional()
}), bf = k({
	id: O().min(1),
	name: O(),
	seed: O().default(""),
	refs: y(gf).default([]),
	choices: _(O(), g()).default({}),
	state: vf.default({
		actor: {},
		items: {},
		effects: {},
		itemAdded: [],
		itemRemoved: [],
		effectAdded: [],
		effectRemoved: []
	}),
	adjustments: _(O(), g()).default({}),
	off: y(yf).default([]),
	dice: y(u().int()).default([]),
	doc: _(O(), g()).optional(),
	legacy: C().default(!1),
	legacyState: _(O(), g()).optional()
}), xf = k({
	official: O().default(""),
	kernelFiles: O().optional(),
	brews: _(O(), O()).default({})
});
k({
	action: m([
		"create",
		"update",
		"delete"
	]),
	type: O().min(1),
	pack: O().nullable().default(null),
	parentUuid: O().nullable().default(null),
	data: g()
});
var Sf = k({
	at: u().int().nonnegative(),
	revision: u().int().nonnegative(),
	actorIds: y(O()),
	before: _(O(), g()),
	combatBefore: _(O(), g()).optional()
}), Cf = k({
	target: gf,
	house: gf,
	digest: O()
}), wf = k({
	id: O().min(1),
	actorId: O().min(1),
	name: O().optional(),
	initiative: u().nullable().default(null),
	defeated: C().default(!1),
	hidden: C().default(!1)
}), Tf = k({
	id: O().nullable().default(null),
	name: O().default(""),
	round: u().int().nonnegative().default(0),
	turn: u().int().nullable().default(null),
	active: C().default(!1),
	combatants: y(wf).default([])
}), Ef = k({
	rule: O().min(1),
	kernelVersion: u().int().nonnegative(),
	library: _f,
	dataVersion: xf.default({
		official: "",
		brews: {}
	}),
	overrides: y(Cf).default([]),
	actors: y(bf).default([]),
	bases: _(O(), _(O(), g())).default({}),
	combat: Tf.default({
		id: null,
		name: "",
		round: 0,
		turn: null,
		active: !1,
		combatants: []
	}),
	revision: u().int().nonnegative().default(0),
	undo: y(Sf).default([]),
	legacy: C().default(!1)
});
// src/core/snapshot-hash.ts
function Df(e) {
	return je({ d: e });
}
// src/core/files/asset-ref.ts
var Of = "trpg-asset/", kf = /^trpg-asset\/([0-9a-f]{64})\.[a-z0-9]+$/, Af = /^data:(image\/[a-z0-9.+-]+);base64,/i, jf = {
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
function Mf(e) {
	if (!e.includes("trpg-asset") && !e.includes("trpg:file/")) return [];
	let t = [];
	for (let n of e.matchAll(/(?:trpg-asset(?:\/|%2F)|trpg:file\/)([0-9a-f]{64})\.[a-z0-9]+/gi)) t.push(n[1].toLowerCase());
	return t;
}
function Nf(e) {
	return typeof e == "string" ? kf.exec(e)?.[1] ?? null : null;
}
var Pf = "#pack:", Ff = (e, t) => `${e}${Pf}${t}`;
function If(e) {
	if (typeof e != "string") return null;
	let t = e.indexOf(Pf);
	return t > 0 && kf.test(e.slice(0, t)) ? {
		asset: e.slice(0, t),
		path: e.slice(t + 6)
	} : null;
}
var Lf = (e) => typeof e == "string" && e.length > 32 && e.startsWith("data:image/");
function Rf(e, t) {
	let n = Af.exec(e);
	if (!n) return null;
	let r = n[1].toLowerCase();
	if (!jf[r]) return null;
	let i;
	try {
		let t = atob(e.slice(n[0].length));
		i = new Uint8Array(t.length);
		for (let e = 0; e < t.length; e++) i[e] = t.charCodeAt(e);
	} catch {
		return null;
	}
	return zf(i, r, t);
}
function zf(e, t, n) {
	let r = t.toLowerCase(), i = jf[r];
	if (!i) return null;
	let a = Ne(Me(e));
	return {
		path: `${Of}${a}.${i}`,
		record: {
			hash: a,
			bytes: e,
			mime: r,
			size: e.length,
			createdAt: n
		}
	};
}
function Bf(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e) => {
		let i = n.get(e);
		if (i === void 0) {
			let a = Rf(e, t);
			i = a?.path ?? null, a && r.set(a.record.hash, a.record), n.set(e, i);
		}
		return i ?? e;
	}, a = (e) => {
		if (Lf(e)) return i(e);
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
// src/core/map/ref-images.ts
var Vf = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Hf(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) Vf(n) && typeof n.src == "string" && n.src && t.push({
		src: n.src,
		...typeof n.title == "string" && n.title ? { title: n.title } : {}
	});
	return t;
}
function Uf(e) {
	return {
		type: "image",
		href: {
			type: "external",
			url: e.src
		},
		...e.title ? { title: e.title } : {}
	};
}
function Wf(e) {
	if (!Vf(e) || e.type !== "image" || !Vf(e.href)) return null;
	let t = typeof e.href.url == "string" ? e.href.url : typeof e.href.path == "string" ? e.href.path : "";
	return t ? {
		src: t,
		...typeof e.title == "string" && e.title ? { title: e.title } : {}
	} : null;
}
// src/core/map/note-visibility.ts
var Gf = (e) => !!e && typeof e == "object" && !Array.isArray(e), Kf = "trpg-assistant", qf = (e) => {
	let t = Gf(e.flags) ? e.flags[Kf] : null;
	return Gf(t) ? t : {};
};
function Jf(e, t) {
	if (qf(e).secret === !0) return !0;
	let n = t ?? (Array.isArray(e.pages) && e.pages.length === 1 && Gf(e.pages[0]) ? e.pages[0] : null);
	return !!n && qf(n).secret === !0;
}
function Yf(e) {
	return e.includes("{@trpgSecret ") ? o(e).map((e) => e.kind === "text" ? e.text : e.tag === "trpgSecret" ? "" : `{@${e.tag}${e.content ? ` ${Yf(e.content)}` : ""}}`).join("") : e;
}
var Xf = (e) => Gf(e) && (e.type === "trpgSecret" || e.type === "trpgHtml" && e.secret === !0 || typeof e.t == "string" && Array.isArray(e.m) && e.m.includes("secret")), Zf = (e) => typeof e == "string" ? Yf(e) : Array.isArray(e) ? e.filter((e) => !Xf(e)).map(Zf) : Gf(e) ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, Zf(t)])) : e, Qf = /* @__PURE__ */ new WeakMap();
function $f(e) {
	if (!Gf(e) && !Array.isArray(e)) return Zf(e);
	let t = Qf.get(e);
	return t || (t = Zf(e), Qf.set(e, t)), t;
}
// src/core/map/journal.ts
var V = (e) => !!e && typeof e == "object" && !Array.isArray(e), ep = (e) => Array.isArray(e) ? e : [], tp = (e) => typeof e == "string" ? e : "", np = (e) => {
	let t = V(e.flags) ? e.flags[D] : null;
	return V(t) ? t : {};
}, rp = (e, t) => {
	let n = { ...np(e) };
	for (let [e, r] of Object.entries(t)) r === void 0 ? delete n[e] : n[e] = r;
	return {
		...e,
		flags: {
			...V(e.flags) ? e.flags : {},
			[D]: n
		}
	};
}, ip = "JournalEntry", ap = /* @__PURE__ */ new Set([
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
]), op = (e) => e.includes("{@") ? pe(e).map((e) => e.type === "text" ? e.text : e.type === "hardBreak" ? "\n" : e.type === "pill" ? a(String(e.attrs?.raw)) : "").join("") : e, sp = /* @__PURE__ */ new WeakMap();
function cp(e) {
	if (typeof e == "string") return op(e);
	if (!e || typeof e != "object" || e.type === "trpgTable" || e.type === "trpgRow") return "";
	let t = sp.get(e);
	if (t !== void 0) return t;
	let n;
	return n = Array.isArray(e) ? e.map(cp).filter(Boolean).join("\n") : e.type === "trpgText" ? ep(e.runs).map((e) => V(e) ? typeof e.t == "string" ? e.t : op(tp(e.raw)) : "").join("") : e.type === "trpgHtml" ? tp(e.html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : Object.entries(e).filter(([e]) => !ap.has(e)).map(([, e]) => cp(e)).filter(Boolean).join("\n"), sp.set(e, n), n;
}
function lp(e, t, n, r) {
	if (!V(t)) return null;
	let i = ve(t, r), a = V(t.text) ? t.text : null, o = i && (we(t) || Array.isArray(np(t).entries) || (tp(t.type) || "text") === "text") ? i : null;
	return {
		id: tp(t._id) || `#${n}`,
		name: tp(t.name),
		type: tp(t.type) || "text",
		entries: o,
		imported: we(t),
		src: tp(t.src) || null,
		exact: !0,
		secret: Jf(e, t),
		readable: !!(o || tp(t.src) || a && typeof a.content == "string")
	};
}
function up(e, t = {}) {
	let n = t.sight === "limited", r = t.env ?? me({ journal: e }), i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	if (n) for (let t of ep(e)) {
		if (!V(t) || typeof t._id != "string" || !t._id) continue;
		let e = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		ep(t.pages).forEach((r, i) => {
			if (!V(r)) return;
			let a = tp(r._id) || `#${i}`;
			e.add(a), Jf(t, r) || n.add(a);
		}), o.set(t._id, e), Jf(t) || a.set(t._id, n);
	}
	let s = (e, t) => {
		let n = o.get(e);
		if (!n) return !1;
		let r = a.get(e);
		return !r || t !== void 0 && n.has(t) && !r.has(t);
	};
	for (let t of ep(e)) {
		if (!V(t) || typeof t._id != "string" || !t._id || n && Jf(t)) continue;
		let e = np(t), a = ep(t.pages).map((e, t) => ({
			p: e,
			i: t,
			sort: Number(e?.sort) || 0
		})).sort((e, t) => e.sort - t.sort || e.i - t.i).filter((e) => !n || V(e.p) && !Jf(t, e.p)), o = a.map((e) => lp(t, e.p, e.i, r)).filter((e) => !!e).map((e) => {
			if (!n) return e;
			let t = e.entries ? ie($f(e.entries), (e) => (e.kind === "note" || e.kind === "heading") && s(e.note, e.page)) : null;
			return {
				...e,
				entries: t,
				exact: JSON.stringify(t) === JSON.stringify(e.entries)
			};
		}), c = a[0]?.p, l = /* @__PURE__ */ new Map();
		if (V(c)) for (let e of ep(np(c).links)) V(e) && typeof e.url == "string" && /^https?:\/\//i.test(e.url) && l.set(e.url, {
			title: tp(e.title) || e.url,
			...tp(e.text) ? { text: tp(e.text) } : {}
		});
		let u = tp(t.name), d = [u, ...o.map((e) => e.entries ? cp(e.entries) : "")].filter(Boolean).join("\n");
		i.push({
			id: t._id,
			name: u,
			folder: tp(t.folder) || null,
			sort: Number(t.sort) || 0,
			top: e.top === !0,
			tags: ep(e.tags).filter((e) => typeof e == "string" && !!e.trim()),
			pinned: e.pinned === !0,
			secret: Jf(t),
			group: tp(e.group) || null,
			source: tp(e.source),
			origin: tp(e.origin) || null,
			filed: e.filed === !0,
			images: Hf(e.images),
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
function dp(e) {
	let t = [];
	for (let n of ep(e)) V(n) && n.type === "JournalEntry" && typeof n._id == "string" && n._id && t.push({
		id: n._id,
		name: tp(n.name),
		parent: tp(n.folder) || null,
		sort: Number(n.sort) || 0
	});
	return t;
}
function fp(e, t, n, r = {}) {
	return {
		_id: e,
		name: n,
		folder: r.folder ?? null,
		...r.sort === void 0 ? {} : { sort: r.sort },
		flags: { [D]: {
			manual: !0,
			...r.flags ?? {}
		} },
		pages: [{
			_id: t,
			name: n,
			type: "text",
			sort: 0,
			flags: { [D]: { entries: r.entries ?? [""] } }
		}]
	};
}
function pp(e, t, n, r) {
	return {
		_id: e,
		name: t,
		type: ip,
		folder: n,
		description: "",
		sorting: "a",
		sort: r,
		color: null,
		flags: {}
	};
}
function mp(e, t, n) {
	let r = !1, i = ep(e).map((e) => !V(e) || e._id !== t ? e : (r = !0, n(e)));
	if (!r) throw Error("笔记不存在");
	return i;
}
var hp = (e) => tp(e.folder) ? np(e).top === void 0 ? e : rp(e, { top: void 0 }) : rp(e, { top: !0 }), gp = (e) => rp(e, { edited: !0 }), _p = (e, t, n) => mp(e, t, (e) => gp({
	...e,
	name: n
})), vp = (e, t, n) => mp(e, t, (e) => rp(e, {
	...n.images === void 0 ? {} : { images: n.images.length ? n.images : void 0 },
	...n.tags === void 0 ? {} : { tags: n.tags.length ? [...new Set(n.tags.map((e) => e.trim()).filter(Boolean))] : void 0 },
	...n.pinned === void 0 ? {} : { pinned: n.pinned || void 0 },
	...n.group === void 0 ? {} : { group: n.group?.trim() || void 0 }
}));
function yp(e, t, n, r) {
	return mp(e, t, (e) => {
		let t = !1, i = ep(e.pages).map((e, i) => !V(e) || (tp(e._id) || `#${i}`) !== n ? e : (t = !0, r(e)));
		if (!t) throw Error("这一页不存在");
		return gp({
			...e,
			pages: i
		});
	});
}
var bp = (e, t, n, r) => yp(e, t, n, (e) => rp(e, { entries: r })), xp = (e, t, n, r) => mp(e, t, (e) => {
	let t = ep(r.pages).find((e, t) => V(e) && (tp(e._id) || `#${t}`) === n), i = {
		...e,
		pages: ep(e.pages).map((e, r) => {
			if (!V(e) || (tp(e._id) || `#${r}`) !== n) return e;
			let { entries: i, ...a } = np(e), { [D]: o, ...s } = V(e.flags) ? e.flags : {}, c = Object.keys(a).length ? {
				...s,
				[D]: a
			} : s, l = {
				...e,
				flags: c
			};
			return !Object.keys(c).length && t && !("flags" in t) && delete l.flags, l;
		})
	}, { edited: a, ...o } = np(i);
	return Sp({
		...i,
		flags: {
			...V(i.flags) ? i.flags : {},
			[D]: o
		}
	}) === Sp(r) ? r : i;
}), Sp = (e) => JSON.stringify(e, (e, t) => {
	if (!V(t)) return t;
	let n = Object.entries(t).filter(([t, n]) => e !== "flags" || t !== "trpg-assistant" || !V(n) || Object.keys(n).length).sort(([e], [t]) => e < t ? -1 : 1);
	return e === "flags" && !n.length ? void 0 : Object.fromEntries(n);
});
function Cp(e, t) {
	return Array.isArray(e) ? e.map((e) => {
		if (!V(e) || !V(e.edits)) return e;
		let n = !1, r = Object.fromEntries(Object.entries(e.edits).map(([e, r]) => {
			if (!V(r) || !V(r.properties) || !kp(r.properties.note).includes(t)) return [e, r];
			n = !0;
			let i = kp(r.properties.note).filter((e) => e !== t), a = { ...r.properties };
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
function wp(e, t, n) {
	return ep(e).map((e) => {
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
function Tp(e, t) {
	let n = ep(e.journal).filter((e) => !V(e) || e._id !== t), r = ep(e.layers).map((e) => {
		if (!V(e) || !V(e.data) || !Array.isArray(e.data.features)) return e;
		let n = !1, r = e.data.features.map((e) => {
			if (!V(e) || !V(e.properties)) return e;
			let r = kp(e.properties.note);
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
		scenes: wp(e.scenes, t)
	};
	return Array.isArray(e.sources) && (i.sources = Cp(e.sources, t)), Array.isArray(e.noteLinks) && (i.noteLinks = e.noteLinks.filter((e) => !(V(e) && e.note === t))), i;
}
function Ep(e, t) {
	let n = /* @__PURE__ */ new Set([t]);
	for (let t = !0; t;) {
		t = !1;
		for (let r of e) r.parent && n.has(r.parent) && !n.has(r.id) && (n.add(r.id), t = !0);
	}
	return n;
}
function Dp(e, t, n = !1) {
	let r = ep(e.folders), i = r.find((e) => V(e) && e._id === t && e.type === "JournalEntry");
	if (!i) throw Error("文件夹不存在");
	if (n) {
		let n = Ep(dp(r), t);
		return ep(e.journal).flatMap((e) => V(e) && n.has(tp(e.folder)) ? [tp(e._id)] : []).reduce(Tp, {
			...e,
			folders: r.filter((e) => !(V(e) && e.type === "JournalEntry" && n.has(tp(e._id))))
		});
	}
	let a = tp(i.folder) || null;
	return {
		...e,
		folders: r.filter((e) => e !== i).map((e) => V(e) && e.type === "JournalEntry" && e.folder === t ? {
			...e,
			folder: a
		} : e),
		journal: ep(e.journal).map((e) => V(e) && e.folder === t ? {
			...e,
			folder: a
		} : e)
	};
}
function Op(e, t, n) {
	for (let r = n; r; r = e.find((e) => e.id === r)?.parent ?? null) if (r === t) return !1;
	return !0;
}
var kp = (e) => (Array.isArray(e) ? e : e ? [e] : []).filter((e) => typeof e == "string" && !!e);
function Ap(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e, t) => {
		let r = n.get(e);
		r ? r.push(t) : n.set(e, [t]);
	};
	for (let t of e) for (let e of t.features) for (let n of kp(e.properties.note)) r(n, {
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
function jp(e, t) {
	let n = t.trim();
	return n ? [...e.matchAll(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"))].map((e) => [e.index, e.index + e[0].length]) : [];
}
function Mp(e, t, n = 12) {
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
function Np(e, t, n, r = !1) {
	let i = n.trim().toLowerCase();
	if (!i) return null;
	if ((r ? t?.name ?? "" : e.name).toLowerCase().includes(i)) return { by: "name" };
	if (e.tags.some((e) => e.toLowerCase().includes(i))) return { by: "tag" };
	let a = t?.plain ?? (t?.entries ? cp(t.entries) : null), o = t?.rowWords ? [a, t.rowWords].filter(Boolean).join("\n") : a, s = o === null ? null : Mp(o, n);
	return s ? {
		by: "text",
		text: s
	} : null;
}
var Pp = (e) => [e.sceneName || e.note.source || "未知地图"];
function Fp(e, t, n, r) {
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
		}, u = [...r, Pp].map((e) => e(l)).find((e) => e && e.length) ?? [];
		u.length && i.push({
			id: a.id,
			path: u.map((e) => e.trim()).filter(Boolean)
		});
	}
	return i;
}
function Ip(e, t) {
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
var Lp = (e, t, n) => mp(e, t, (e) => rp({
	...e,
	folder: n
}, { filed: !0 })), Rp = (e) => V(e) ? ep(e.pages).map((e, t) => V(e) && tp(e._id) || `#${t}`) : [];
function zp(e, t, n, r) {
	let i = ep(e), a = i.find((e) => V(e) && e._id === t);
	if (!V(a)) throw Error("笔记不存在");
	let o = Rp(a);
	if (o.length !== n.length || o.some((e, t) => e !== n[t])) throw Error("这篇笔记的页已经变了，请重新打开再试");
	let s = o.filter((e) => !e.startsWith("#"));
	if (new Set(s).size !== s.length) throw Error("这篇笔记里有重复的页编号，不能自动补号");
	if (s.length === o.length) return {
		journal: i,
		map: {}
	};
	let c = new Set(s), u = {}, d = ep(a.pages).map((e, t) => {
		if (!V(e) || tp(e._id)) return e;
		let n = r();
		for (; c.has(n);) n = r();
		return c.add(n), u[`#${t}`] = n, {
			...e,
			_id: n
		};
	}), f = (e) => l(e, (e) => (e.kind === "note" || e.kind === "heading") && e.note === t && e.page && u[e.page] ? {
		...e,
		page: u[e.page]
	} : void 0);
	return {
		journal: i.map((e) => {
			if (!V(e)) return e;
			let t = e === a, n = t ? d : ep(e.pages), r = n.map((e) => {
				if (!V(e)) return e;
				let t = np(e), n = t.entries === void 0 ? void 0 : f(t.entries);
				return n === t.entries ? e : rp(e, { entries: n });
			});
			return t || r.some((e, t) => e !== n[t]) ? {
				...e,
				pages: r
			} : e;
		}),
		map: u
	};
}
var Bp = (e, t, n, r) => yp(e, t, n, (e) => ({
	...e,
	name: r
})), Vp = (e, t, n) => mp(e, t, (e) => {
	let t = rp(e, { secret: n || void 0 }), r = ep(t.pages);
	return n || r.length !== 1 || !V(r[0]) || np(r[0]).secret !== !0 ? t : {
		...t,
		pages: [rp(r[0], { secret: void 0 })]
	};
}), Hp = (e, t, n, r) => yp(e, t, n, (e) => rp(e, { secret: r || void 0 })), Up = (e) => !!e && typeof e == "object" && !Array.isArray(e), Wp = (e) => typeof e == "string" ? e : "", Gp = {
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
}, Kp = {
	scene: "level",
	entry: "part"
};
function qp(e) {
	let t = Jp(e);
	return t && t.kind !== "ext" ? Xp(t) : null;
}
function Jp(e) {
	if (!Up(e) || typeof e.kind != "string") return null;
	let t = Gp[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = Wp(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	let r = Kp[e.kind], i = r ? Wp(e[r]) : "";
	return i && (n[r] = i), n;
}
var Yp = (e) => Wp(e[Kp[e.kind] ?? ""]) || null;
function Xp(e) {
	let t = Kp[e.kind];
	if (!t || !(t in e)) return e;
	let { [t]: n, ...r } = e;
	return r;
}
function H(e) {
	if (e.kind === "ext") return e.ext;
	let t = Yp(e);
	return JSON.stringify([
		e.kind,
		...(Gp[e.kind] ?? []).map((t) => e[t]),
		...t ? [t] : []
	]);
}
function Zp(e, t) {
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
function Qp(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function $p(e) {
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
	let i = Gp[n], a = Kp[n], o = i && a && r.length === i.length + 1 ? [...i, a] : i;
	return !o || o.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...o.map((e, t) => [e, r[t]])]);
}
// src/core/map/note-links.ts
var em = (e) => !!e && typeof e == "object" && !Array.isArray(e), tm = (e) => typeof e == "string" ? e : "", nm = (e) => JSON.stringify([
	H(e.holder),
	e.note,
	e.page ?? null
]), rm = (e) => JSON.stringify(e.type === "entity" ? [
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
function im(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!em(r)) continue;
		let e = qp(r.holder), i = tm(r.note);
		if (!e || !i) continue;
		let a = tm(r.page), o = {
			holder: e,
			note: i,
			...a ? { page: a } : {}
		}, s = nm(o);
		t.has(s) || (t.add(s), n.push(o));
	}
	return n;
}
var am = (e) => ({
	...tm(e.say) ? { say: tm(e.say) } : {},
	...e.secret === !0 ? { secret: !0 } : {}
}), om = (e) => ({
	...tm(e.kind) ? { kind: tm(e.kind) } : {},
	...tm(e.text) ? { text: tm(e.text) } : {},
	...typeof e.fetchedAt == "number" ? { fetchedAt: e.fetchedAt } : {},
	...tm(e.status) ? { status: tm(e.status) } : {}
});
function sm(e) {
	if (!em(e)) return null;
	let t = qp(e.holder);
	if (!t) {
		let t = e.type === "entity" ? Jp(e.holder) : null, n = t?.kind === "ext" ? Jp(e.to) : null;
		return t?.kind === "ext" && n && n.kind !== "ext" ? {
			holder: t,
			type: "entity",
			to: n,
			...am(e)
		} : null;
	}
	let n = null;
	if (e.type === "entity") {
		let r = Jp(e.to);
		r && (n = {
			holder: t,
			type: "entity",
			to: r,
			...am(e)
		});
	} else if (e.type === "url") {
		let r = tm(e.url);
		/^https?:\/\//i.test(r) && (n = {
			holder: t,
			type: "url",
			url: r,
			...tm(e.title) ? { title: tm(e.title) } : {},
			...tm(e.id) ? { id: tm(e.id) } : {},
			...om(e),
			...am(e)
		});
	} else if (e.type === "asset") {
		let r = tm(e.src);
		(e.use === "reference" || e.use === "attachment") && (/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(r) || e.use === "reference" && /^https?:\/\//i.test(r)) && (n = {
			holder: t,
			type: "asset",
			src: r,
			use: e.use,
			...tm(e.name) ? { name: tm(e.name) } : {},
			...tm(e.mime) ? { mime: tm(e.mime) } : {},
			...am(e)
		});
	}
	return n;
}
function cm(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		let e = sm(r);
		if (!e) continue;
		let i = rm(e);
		t.has(i) || (t.add(i), n.push(e));
	}
	return n;
}
function lm(e, t, n) {
	let r = H(t), i = e.filter((e) => e.note === n && H(e.holder) === r);
	return i.length ? i.some((e) => !e.page) ? "whole" : i.map((e) => e.page) : null;
}
function um(e, t, n, r) {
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
function dm(e, t, n) {
	return e.filter((e) => Qp(e.holder, n) === t);
}
function fm(e, t, n) {
	return e.flatMap((e) => Qp(e.holder, n) === t ? [e] : e.type !== "entity" || e.to.kind === "ext" || Qp(e.to, n) !== t ? [] : [e.holder.kind === "entry" || Yp(e.to) ? e : {
		...e,
		holder: e.to,
		to: e.holder
	}]);
}
function pm(e, t) {
	return e.map((e) => ({
		...e,
		holder: Zp(e.holder, t),
		note: t.notes?.get(e.note) ?? e.note
	}));
}
function mm(e, t) {
	return e.map((e) => ({
		...e,
		holder: Zp(e.holder, t),
		...e.type === "entity" ? { to: Zp(e.to, t) } : {}
	}));
}
function hm(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Set();
	for (let e of t) {
		let i = JSON.stringify([H(e.holder), e.note]);
		if (r.has(i) || (r.add(i), lm(n, e.holder, e.note) !== null)) continue;
		let a = lm(t, e.holder, e.note);
		n = um(n, e.holder, e.note, a === null ? null : a);
	}
	return n;
}
var gm = (e) => e.type === "entity" ? JSON.stringify([H(e.holder), H(e.to)].sort()) : rm(e);
function _m(e, t) {
	let n = [...e], r = new Map(e.map((e, t) => [gm(e), t]));
	for (let e of t) {
		let t = gm(e), i = r.get(t);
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
var vm = (e) => !!e && typeof e == "object" && !Array.isArray(e), ym = (e, t) => `src.${e}.${encodeURIComponent(v(t))}.`;
function bm(e) {
	let t = (t) => Array.isArray(e[t]) ? e[t].filter(vm) : [], n = new Map(t("layers").map((e) => [String(e.id ?? e._id ?? ""), typeof e.scene == "string" ? e.scene : ""])), r = [];
	for (let e of t("sources")) for (let t of Array.isArray(e.uses) ? e.uses : []) vm(t) && typeof t.scene == "string" && r.push([ym(String(e.id ?? ""), t), t.scene]);
	return (e) => n.get(e) || r.find(([t]) => e.startsWith(t))?.[1] || null;
}
var xm = "table%3A%3A", Sm = (e) => e.startsWith("src.") && e.split(".")[2] === xm, Cm = "未分类", wm = "直接", Tm = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function Em(e, t) {
	let n = e.meta?.folders, r = e.fields.category;
	if (n?.skip !== void 0) {
		let e = t.folder ?? [];
		return e.slice(n.skip).map((t, r) => ({
			id: e.slice(0, n.skip + r + 1).join(" / "),
			name: t
		}));
	}
	if (!r) return [];
	let i = Tm(t.properties[r]), a = i !== null && n?.under && Object.hasOwn(n.under, i) ? n.under[i] : void 0, o = {
		id: i ?? "未分类",
		name: i ?? "未分类"
	};
	if (!a) return [o];
	let s = Tm(t.properties[a]);
	return [o, {
		id: JSON.stringify([i, s ?? "未分类"]),
		name: s ?? "未分类"
	}];
}
function Dm(e) {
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
		for (let n of Em(e, t)) r = s(n.id, n.name, r);
		if (!r) n.push(t);
		else {
			r.own.push(t), i.set(t.id, r);
			for (let e = r; e; e = e.parent) e.count++;
		}
	}
	let c = [], l = (e) => {
		e.sort((e, t) => Number(Om(e)) - Number(Om(t)));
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
var Om = (e) => e.id === "未分类" || e.id.endsWith(`${JSON.stringify("未分类")}]`), km = /* @__PURE__ */ new WeakMap();
function Am(e) {
	let t = km.get(e);
	return t || (t = Dm(e), km.set(e, t)), t;
}
function jm(e, t) {
	let n = Am(e);
	return n.at.get(t.id) || Em(e, t).reduce((e, t) => n.byId.get(t.id) ?? {
		...t,
		parent: e,
		children: [],
		own: [],
		count: 0,
		...e?.color ? { color: e.color } : {}
	}, null);
}
function Mm(e) {
	let t = [];
	for (let n = e; n; n = n.parent) t.unshift(n);
	return t;
}
var Nm = (e) => Mm(e).filter((e) => !Om(e)).map((e) => e.name).join(" › "), Pm = (e) => [...e.own, ...e.children.flatMap(Pm)];
function Fm(e) {
	let t = e[0];
	if (!t) return 0;
	let n = 0;
	for (; n < t.length && e.every((e) => e[n] === t[n]);) n++;
	return n;
}
// node_modules/jsts/hasInterface.js
function U(e, t) {
	return e.interfaces_ && e.interfaces_.indexOf(t) > -1;
}
// node_modules/jsts/org/locationtech/jts/util/NumberUtil.js
var Im = class {
	static equalsWithTolerance(e, t, n) {
		return Math.abs(e - t) <= n;
	}
}, Lm = class e extends Error {
	constructor(t) {
		super(t), this.name = Object.keys({ Exception: e })[0];
	}
	toString() {
		return this.message;
	}
}, W = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalArgumentException: e })[0];
	}
}, Rm = class {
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
		return (a & e) == e && a & 1048575 && i !== 0 && (i = 0, a = 2146959360), new Rm(a, i);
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
		if (a < 0 || 1 / a == -Infinity ? (d = 1 << 31, a = -a) : d = 0, a === 0) return m = 0, p = d, new Rm(p, m);
		if (a === Infinity) return m = 0, p = d | 2146435072, new Rm(p, m);
		if (a !== a) return m = 0, p = 2146959360, new Rm(p, m);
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
		return p |= f << 20, p |= d, new Rm(p, m);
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
function zm() {}
// node_modules/jsts/java/io/Serializable.js
function Bm() {}
// node_modules/jsts/java/lang/RuntimeException.js
var Vm = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ RuntimeException: e })[0];
	}
}, Hm = class e extends Vm {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length === 0) Vm.constructor_.call(this);
		else if (arguments.length === 1) {
			let e = arguments[0];
			Vm.constructor_.call(this, e);
		}
	}
}, Um = class e {
	static isTrue() {
		if (arguments.length === 1) {
			let t = arguments[0];
			e.isTrue(t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (!e) throw t === null ? new Hm() : new Hm(t);
		}
	}
	static shouldNeverReachHere() {
		if (arguments.length === 0) e.shouldNeverReachHere(null);
		else if (arguments.length === 1) {
			let e = arguments[0];
			throw new Hm("Should never reach here" + (e === null ? "" : ": " + e));
		}
	}
	static equals() {
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.equals(t, n, null);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (!t.equals(e)) throw new Hm("Expected " + e + " but encountered " + t + (n === null ? "" : ": " + n));
		}
	}
};
// node_modules/jsts/java/lang/Cloneable.js
function Wm() {}
// node_modules/jsts/java/util/Comparator.js
function Gm() {}
// node_modules/jsts/org/locationtech/jts/geom/Coordinate.js
var Km = /* @__PURE__ */ new ArrayBuffer(8), qm = new Float64Array(Km), Jm = new Int32Array(Km), K = class e {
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
		return qm[0] = e, Jm[0] ^ Jm[1];
	}
	equals2D() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.x === e.x && this.y === e.y;
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return !(!Im.equalsWithTolerance(this.x, e.x, t) || !Im.equalsWithTolerance(this.y, e.y, t));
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
		return Im.equalsWithTolerance(this.getZ(), e.getZ(), t);
	}
	setZ(e) {
		this.z = e;
	}
	clone() {
		try {
			return null;
		} catch (e) {
			if (e instanceof CloneNotSupportedException) return Um.shouldNeverReachHere("this shouldn't happen because this class is Cloneable"), null;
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
			zm,
			Wm,
			Bm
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
		return [Gm];
	}
}, K.NULL_ORDINATE = G.NaN, K.X = 0, K.Y = 1, K.Z = 2, K.M = 3;
// node_modules/jsts/org/locationtech/jts/algorithm/Length.js
var Ym = class {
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
}, Xm = class {
	filter(e) {}
}, Zm = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ UnsupportedOperationException: e })[0];
	}
}, Qm = class {
	add() {}
	addAll() {}
	isEmpty() {}
	iterator() {}
	size() {}
	toArray() {}
	remove() {}
}, $m = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ IndexOutOfBoundsException: e })[0];
	}
}, eh = class extends Qm {
	get() {}
	set() {}
	isEmpty() {}
}, th = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ NoSuchElementException: e })[0];
	}
}, nh = class extends eh {
	constructor(e) {
		super(), this.array = [], e instanceof Qm && this.addAll(e);
	}
	get interfaces_() {
		return [eh, Qm];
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
		return new rh(this);
	}
	get(e) {
		if (e < 0 || e >= this.size()) throw new $m();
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
}, rh = class {
	constructor(e) {
		this.arrayList = e, this.position = 0;
	}
	next() {
		if (this.position === this.arrayList.size()) throw new th();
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
}, ih = class e extends nh {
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
		if (arguments.length === 2 && typeof arguments[1] == "boolean" && U(arguments[0], Qm)) {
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
ih.coordArrayType = [].fill(null);
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXY.js
var ah = class e extends K {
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
ah.X = 0, ah.Y = 1, ah.Z = -1, ah.M = -1;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYM.js
var oh = class e extends K {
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
oh.X = 0, oh.Y = 1, oh.Z = -1, oh.M = 2;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYZM.js
var sh = class e extends K {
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
}, ch = class e {
	static measures(e) {
		return e instanceof ah ? 0 : e instanceof oh || e instanceof sh ? 1 : (e instanceof K, 0);
	}
	static create() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.create(t, 0);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return e === 2 ? new ah() : e === 3 && t === 0 ? new K() : e === 3 && t === 1 ? new oh() : e === 4 && t === 1 ? new sh() : new K();
		}
	}
	static dimension(e) {
		return e instanceof ah ? 2 : e instanceof oh ? 3 : e instanceof sh ? 4 : (e instanceof K, 3);
	}
}, lh = class e {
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
lh.LOG_10 = Math.log(10);
// node_modules/jsts/java/lang/System.js
var uh = class {
	static arraycopy(e, t, n, r, i) {
		let a = 0;
		for (let o = t; o < t + i; o++) n[r + a] = e[o], a++;
	}
	static getProperty(e) {
		return { "line.separator": "\n" }[e];
	}
}, dh = class e {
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
		return [zm, Bm];
	}
}, fh = class e {
	static scroll(t, n) {
		let r = e.indexOf(n, t);
		if (r < 0) return null;
		let i = Array(t.length).fill(null);
		uh.arraycopy(t, r, i, 0, t.length - r), uh.arraycopy(t, 0, i, t.length - r, r), uh.arraycopy(i, 0, t, 0, t.length);
	}
	static removeRepeatedPoints(t) {
		return e.hasRepeatedPoints(t) ? new ih(t, !1).toCoordinateArray() : t;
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
		let t = new dh();
		for (let n = 0; n < e.length; n++) t.expandToInclude(e[n]);
		return t;
	}
	static extract(e, t, n) {
		t = lh.clamp(t, 0, e.length), n = lh.clamp(n, -1, e.length);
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
		let n = new ih();
		for (let r = 0; r < e.length; r++) t.intersects(e[r]) && n.add(e[r], !0);
		return n.toCoordinateArray();
	}
	static measures(e) {
		if (e === null || e.length === 0) return 0;
		let t = 0;
		for (let n of e) t = Math.max(t, ch.measures(n));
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
		for (let n of e) t = Math.max(t, ch.dimension(n));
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
}, ph = class {
	compare(e, t) {
		let n = e, r = t;
		return fh.compare(n, r);
	}
	get interfaces_() {
		return [Gm];
	}
}, mh = class {
	compare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = fh.compare(n, r);
		return fh.isEqualReversed(n, r) ? 0 : i;
	}
	OLDcompare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = fh.increasingDirection(n), a = fh.increasingDirection(r), o = i > 0 ? 0 : n.length - 1, s = a > 0 ? 0 : n.length - 1;
		for (let e = 0; e < n.length; e++) {
			let e = n[o].compareTo(r[s]);
			if (e !== 0) return e;
			o += i, s += a;
		}
		return 0;
	}
	get interfaces_() {
		return [Gm];
	}
};
fh.ForwardComparator = ph, fh.BidirectionalComparator = mh, fh.coordArrayType = [].fill(null);
// node_modules/jsts/java/lang/Character.js
var hh = class {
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
		switch (hh.toUpperCase(t)) {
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
		return this._envelope === null && (this._envelope = this.computeEnvelopeInternal()), new dh(this._envelope);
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
			Wm,
			zm,
			Bm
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
		return [Xm];
	},
	filter(e) {
		e.geometryChangedAction();
	}
};
// node_modules/jsts/org/locationtech/jts/geom/CoordinateFilter.js
var gh = class {
	filter(e) {}
}, _h = class {}, Y = class {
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
		return [Wm];
	}
};
Y.X = 0, Y.Y = 1, Y.Z = 2, Y.M = 3;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequences.js
var vh = class e {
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
}, yh = class {
	filter(e) {}
}, bh = class {
	filter(e, t) {}
	isGeometryChanged() {}
	isDone() {}
}, xh = class e extends J {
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
		return this.isEmpty() ? new dh() : this._points.expandEnvelope(new dh());
	}
	isRing() {
		return this.isClosed() && fh.isRing(this.getCoordinates());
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
		return vh.reverse(e), this.getFactory().createLineString(e);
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
		throw new Zm();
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
					vh.reverse(e), this._points = e;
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
		return Ym.ofLine(this._points);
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
		if (U(arguments[0], gh)) {
			let e = arguments[0];
			for (let t = 0; t < this._points.size(); t++) e.filter(this._points.getCoordinate(t));
		} else if (U(arguments[0], bh)) {
			let e = arguments[0];
			if (this._points.size() === 0) return null;
			for (let t = 0; t < this._points.size() && (e.filter(this._points, t), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else (U(arguments[0], yh) || U(arguments[0], Xm)) && arguments[0].filter(this);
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
		return [_h];
	}
}, Sh = class e extends xh {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		xh.constructor_.call(this, e, t), this.validateConstruction();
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
		return vh.reverse(e), this.getFactory().createLinearRing(e);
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
Sh.MINIMUM_VALID_SIZE = 4;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequenceFactory.js
var Ch = class {
	create() {
		if (arguments.length === 1) (arguments[0] instanceof Array || U(arguments[0], Y)) && arguments[0];
		else if (arguments.length === 2) arguments[0], arguments[1];
		else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1];
			return arguments[2], this.create(e, t);
		}
	}
}, wh = class {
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
}, Th = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._dimension = 3, this._measures = 0, this._coordinates = null, arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let t = arguments[0];
				e.constructor_.call(this, t, fh.dimension(t), fh.measures(t));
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
				e.constructor_.call(this, t, n, fh.measures(t));
			} else if (Number.isInteger(arguments[0]) && Number.isInteger(arguments[1])) {
				let e = arguments[0], t = arguments[1];
				this._coordinates = Array(e).fill(null), this._dimension = t;
				for (let n = 0; n < e; n++) this._coordinates[n] = ch.create(t);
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
		return ch.create(this.getDimension(), this.getMeasures());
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
			let e = new wh(17 * this._coordinates.length);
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
		return [Y, Bm];
	}
}, Eh = class e {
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
				return new Th(e);
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				return new Th(e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return t > 3 && (t = 3), t < 2 && (t = 2), new Th(e, t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = t - n;
			return n > 1 && (n = 1), r > 3 && (r = 3), r < 2 && (r = 2), new Th(e, r + n, n);
		}
	}
	get interfaces_() {
		return [Ch, Bm];
	}
};
Eh.instanceObject = new Eh();
// node_modules/jsts/java/util/Set.js
var Dh = class extends Qm {
	contains() {}
}, Oh = class extends Dh {}, kh = class extends Oh {
	constructor(e) {
		super(), this.array = [], e instanceof Qm && this.addAll(e);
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
		throw new Zm();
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
		return new Ah(this.array);
	}
}, Ah = class {
	constructor(e) {
		this.array = e, this.position = 0;
	}
	next() {
		if (this.position === this.array.length) throw new th();
		return this.array[this.position++];
	}
	hasNext() {
		return this.position < this.array.length;
	}
	remove() {
		throw new Zm();
	}
}, jh = class {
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
		let t = new nh();
		for (let n of e) t.add(n);
		return t;
	}
	static copyOf(e, t) {
		return e.slice(0, t);
	}
}, Mh = class e extends J {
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
		let e = new dh();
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
		let e = this._geometries.length, t = new nh(e);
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
		return J.checkNotGeometryCollection(this), Um.shouldNeverReachHere(), null;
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
		jh.sort(this._geometries);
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
			let e = arguments[0], t = new kh(jh.asList(this._geometries)), n = new kh(jh.asList(e._geometries));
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
		if (U(arguments[0], gh)) {
			let e = arguments[0];
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (U(arguments[0], bh)) {
			let e = arguments[0];
			if (this._geometries.length === 0) return null;
			for (let t = 0; t < this._geometries.length && (this._geometries[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (U(arguments[0], yh)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (U(arguments[0], Xm)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		}
	}
}, Nh = class {}, Ph = class e extends Mh {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		Mh.constructor_.call(this, e, t);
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
		let e = new nh();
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
		return [Nh];
	}
}, Fh = class {
	get() {}
	put() {}
	size() {}
	values() {}
	entrySet() {}
}, Ih = class extends Dh {
	constructor(e) {
		super(), this.map = /* @__PURE__ */ new Map(), e instanceof Qm && this.addAll(e);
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
		throw new Zm();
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
		return new Lh(this.map);
	}
	[Symbol.iterator]() {
		return this.map;
	}
}, Lh = class {
	constructor(e) {
		this.iterator = e.values();
		let { done: t, value: n } = this.iterator.next();
		this.done = t, this.value = n;
	}
	next() {
		if (this.done) throw new th();
		let e = this.value, { done: t, value: n } = this.iterator.next();
		return this.done = t, this.value = n, e;
	}
	hasNext() {
		return !this.done;
	}
	remove() {
		throw new Zm();
	}
}, Rh = class extends Fh {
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
		let e = new nh(), t = this.map.values(), n = t.next();
		for (; !n.done;) e.add(n.value), n = t.next();
		return e;
	}
	entrySet() {
		let e = new Ih();
		return this.map.entries().forEach((t) => e.add(t)), e;
	}
	size() {
		return this.map.size();
	}
}, zh = class e {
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
}, Bh = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._modelType = null, this._scale = null, arguments.length === 0) this._modelType = e.FLOATING;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof Vh) {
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
		return zh.compare(n, r);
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
		return [Bm, zm];
	}
}, Vh = class e {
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
		return [Bm];
	}
};
Vh.nameToTypeMap = new Rh(), Bh.Type = Vh, Bh.FIXED = new Vh("FIXED"), Bh.FLOATING = new Vh("FLOATING"), Bh.FLOATING_SINGLE = new Vh("FLOATING SINGLE"), Bh.maximumPreciseValue = 9007199254740992;
// node_modules/jsts/org/locationtech/jts/geom/MultiLineString.js
var Hh = class e extends Mh {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		Mh.constructor_.call(this, e, t);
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
		throw new Zm();
	}
	getGeometryType() {
		return J.TYPENAME_MULTILINESTRING;
	}
	get interfaces_() {
		return [_h];
	}
}, Uh = class {}, Wh = class e extends Lm {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalStateException: e })[0];
	}
}, Gh = class e extends J {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coordinates = null;
		let e = arguments[0], t = arguments[1];
		J.constructor_.call(this, t), this.init(e);
	}
	computeEnvelopeInternal() {
		if (this.isEmpty()) return new dh();
		let e = new dh();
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
		if (this.getCoordinate() === null) throw new Wh("getX called on empty Point");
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
		if (this.getCoordinate() === null) throw new Wh("getY called on empty Point");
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
		if (U(arguments[0], gh)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this.getCoordinate());
		} else if (U(arguments[0], bh)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this._coordinates, 0), e.isGeometryChanged() && this.geometryChanged();
		} else (U(arguments[0], yh) || U(arguments[0], Xm)) && arguments[0].filter(this);
	}
	isEmpty() {
		return this._coordinates.size() === 0;
	}
	init(e) {
		e === null && (e = this.getFactory().getCoordinateSequenceFactory().create([])), Um.isTrue(e.size() <= 1), this._coordinates = e;
	}
	get interfaces_() {
		return [Uh];
	}
}, Kh = class e {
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
}, qh = class {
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
		for (; hh.isWhitespace(t.charAt(n));) n++;
		let i = !1;
		if (n < r) {
			let e = t.charAt(n);
			(e === "-" || e === "+") && (n++, e === "-" && (i = !0));
		}
		let a = new e(), o = 0, s = 0, c = 0, l = !1;
		for (; !(n >= r);) {
			let r = t.charAt(n);
			if (n++, hh.isDigit(r)) {
				let t = r - "0";
				a.selfMultiply(e.TEN), a.selfAdd(t), o++;
			} else if (r === ".") s = o, l = !0;
			else {
				if (r === "e" || r === "E") {
					let e = t.substring(n);
					try {
						c = zh.parseInt(e);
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
		let n = new qh();
		for (let r = 0; r < t; r++) n.append(e);
		return n.toString();
	}
	le(e) {
		return this._hi < e._hi || this._hi === e._hi && this._lo <= e._lo;
	}
	extractSignificantDigits(t, n) {
		let r = this.abs(), i = e.magnitude(r._hi), a = e.TEN.pow(i);
		r = r.divide(a), r.gt(e.TEN) ? (r = r.divide(e.TEN), i += 1) : r.lt(e.ONE) && (r = r.multiply(e.TEN), --i);
		let o = i + 1, s = new qh(), c = e.MAX_PRINT_DIGITS - 1;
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
		if (r.charAt(0) === "0") throw new Wh("Found leading zero: " + r);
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
			Bm,
			zm,
			Wm
		];
	}
};
X.PI = new X(3.141592653589793, 12246467991473532e-32), X.TWO_PI = new X(6.283185307179586, 24492935982947064e-32), X.PI_2 = new X(1.5707963267948966, 6123233995736766e-32), X.E = new X(2.718281828459045, 14456468917292502e-32), X.NaN = new X(G.NaN, G.NaN), X.EPS = 123259516440783e-46, X.SPLIT = 134217729, X.MAX_PRINT_DIGITS = 32, X.TEN = X.valueOf(10), X.ONE = X.valueOf(1), X.SCI_NOT_EXPONENT_CHAR = "E", X.SCI_NOT_ZERO = "0.0E0";
// node_modules/jsts/org/locationtech/jts/algorithm/CGAlgorithmsDD.js
var Jh = class e {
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
Jh.DP_SAFE_EPSILON = 1e-15;
// node_modules/jsts/org/locationtech/jts/algorithm/Orientation.js
var Yh = class e {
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
		return Jh.orientationIndex(e, t, n);
	}
};
Yh.CLOCKWISE = -1, Yh.RIGHT = Yh.CLOCKWISE, Yh.COUNTERCLOCKWISE = 1, Yh.LEFT = Yh.COUNTERCLOCKWISE, Yh.COLLINEAR = 0, Yh.STRAIGHT = Yh.COLLINEAR;
// node_modules/jsts/org/locationtech/jts/geom/Polygon.js
var Xh = class e extends J {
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
		e += Kh.ofRing(this._shell.getCoordinateSequence());
		for (let t = 0; t < this._holes.length; t++) e -= Kh.ofRing(this._holes[t].getCoordinateSequence());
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
			jh.sort(this._holes);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (e.isEmpty()) return null;
			let n = e.getCoordinateSequence(), r = vh.minCoordinateIndex(n, 0, n.size() - 2);
			vh.scroll(n, r, !0), Yh.isCCW(n) === t && vh.reverse(n);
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
		if (U(arguments[0], gh)) {
			let e = arguments[0];
			this._shell.apply(e);
			for (let t = 0; t < this._holes.length; t++) this._holes[t].apply(e);
		} else if (U(arguments[0], bh)) {
			let e = arguments[0];
			if (this._shell.apply(e), !e.isDone()) for (let t = 0; t < this._holes.length && (this._holes[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (U(arguments[0], yh)) arguments[0].filter(this);
		else if (U(arguments[0], Xm)) {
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
		return [Nh];
	}
}, Zh = class e extends Mh {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		Mh.constructor_.call(this, e, t);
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
		return [Uh];
	}
}, Qh = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._precisionModel = null, this._coordinateSequenceFactory = null, this._SRID = null, arguments.length === 0) e.constructor_.call(this, new Bh(), 0);
		else if (arguments.length === 1) {
			if (U(arguments[0], Ch)) {
				let t = arguments[0];
				e.constructor_.call(this, new Bh(), 0, t);
			} else if (arguments[0] instanceof Bh) {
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
		return Eh.instance();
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
				return new xh(e, this);
			}
		}
	}
	createMultiLineString() {
		if (arguments.length === 0) return new Hh(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new Hh(e, this);
		}
	}
	createPolygon() {
		if (arguments.length === 0) return this.createPolygon(null, null);
		if (arguments.length === 1) {
			if (U(arguments[0], Y) || arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createPolygon(this.createLinearRing(e));
			}
			if (arguments[0] instanceof Sh) {
				let e = arguments[0];
				return this.createPolygon(e, null);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return new Xh(e, t, this);
		}
	}
	getSRID() {
		return this._SRID;
	}
	createGeometryCollection() {
		if (arguments.length === 0) return new Mh(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new Mh(e, this);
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
				return new Sh(e, this);
			}
		}
	}
	createMultiPolygon() {
		if (arguments.length === 0) return new Ph(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new Ph(e, this);
		}
	}
	createMultiPoint() {
		if (arguments.length === 0) return new Zh(null, this);
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return new Zh(e, this);
			}
			if (U(arguments[0], Y)) {
				let e = arguments[0];
				if (e === null) return this.createMultiPoint([].fill(null));
				let t = Array(e.size()).fill(null);
				for (let n = 0; n < e.size(); n++) {
					let r = this.getCoordinateSequenceFactory().create(1, e.getDimension(), e.getMeasures());
					vh.copy(e, n, r, 0, 1), t[n] = this.createPoint(r);
				}
				return this.createMultiPoint(t);
			}
		}
	}
	buildGeometry(t) {
		let n = null, r = !1, i = !1;
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next(), a = t.getTypeCode();
			n === null && (n = a), a !== n && (r = !0), t instanceof Mh && (i = !0);
		}
		if (n === null) return this.createGeometryCollection();
		if (r || i) return this.createGeometryCollection(e.toGeometryArray(t));
		let a = t.iterator().next();
		if (t.size() > 1) {
			if (a instanceof Xh) return this.createMultiPolygon(e.toPolygonArray(t));
			if (a instanceof xh) return this.createMultiLineString(e.toLineStringArray(t));
			if (a instanceof Gh) return this.createMultiPoint(e.toPointArray(t));
			Um.shouldNeverReachHere("Unhandled geometry type: " + a.getGeometryType());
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
				return new Gh(e, this);
			}
		}
	}
	getCoordinateSequenceFactory() {
		return this._coordinateSequenceFactory;
	}
	get interfaces_() {
		return [Bm];
	}
}, $h = [
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon"
], eg = class {
	constructor(e) {
		this.geometryFactory = e || new Qh();
	}
	read(e) {
		let t;
		t = typeof e == "string" ? JSON.parse(e) : e;
		let n = t.type;
		if (!tg[n]) throw Error("Unknown GeoJSON type: " + t.type);
		return $h.indexOf(n) === -1 ? n === "GeometryCollection" ? tg[n].call(this, t.geometries) : tg[n].call(this, t) : tg[n].call(this, t.coordinates);
	}
	write(e) {
		let t = e.getGeometryType();
		if (!ng[t]) throw Error("Geometry is not supported");
		return ng[t].call(this, e);
	}
}, tg = {
	Feature: function(e) {
		let t = {};
		for (let n in e) t[n] = e[n];
		if (e.geometry) {
			if (!tg[e.geometry.type]) throw Error("Unknown GeoJSON type: " + e.type);
			t.geometry = this.read(e.geometry);
		}
		return e.bbox && (t.bbox = tg.bbox.call(this, e.bbox)), t;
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
		for (let n = 0; n < e.length; ++n) t.push(tg.Point.call(this, e[n]));
		return this.geometryFactory.createMultiPoint(t);
	},
	LineString: function(e) {
		let t = tg.coordinates.call(this, e);
		return this.geometryFactory.createLineString(t);
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) t.push(tg.LineString.call(this, e[n]));
		return this.geometryFactory.createMultiLineString(t);
	},
	Polygon: function(e) {
		let t = tg.coordinates.call(this, e[0]), n = this.geometryFactory.createLinearRing(t), r = [];
		for (let t = 1; t < e.length; ++t) {
			let n = e[t], i = tg.coordinates.call(this, n), a = this.geometryFactory.createLinearRing(i);
			r.push(a);
		}
		return this.geometryFactory.createPolygon(n, r);
	},
	MultiPolygon: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) {
			let r = e[n];
			t.push(tg.Polygon.call(this, r));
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
}, ng = {
	coordinate: function(e) {
		let t = [e.x, e.y];
		return e.z && t.push(e.z), e.m && t.push(e.m), t;
	},
	Point: function(e) {
		return {
			type: "Point",
			coordinates: ng.coordinate.call(this, e.getCoordinate())
		};
	},
	MultiPoint: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = ng.Point.call(this, r);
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
			t.push(ng.coordinate.call(this, r));
		}
		return {
			type: "LineString",
			coordinates: t
		};
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = ng.LineString.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "MultiLineString",
			coordinates: t
		};
	},
	Polygon: function(e) {
		let t = [], n = ng.LineString.call(this, e._shell);
		t.push(n.coordinates);
		for (let n = 0; n < e._holes.length; ++n) {
			let r = e._holes[n], i = ng.LineString.call(this, r);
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
			let r = e._geometries[n], i = ng.Polygon.call(this, r);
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
			t.push(ng[i].call(this, r));
		}
		return {
			type: "GeometryCollection",
			geometries: t
		};
	}
}, rg = class {
	constructor(e) {
		this.parser = new eg(e || new Qh());
	}
	read(e) {
		return this.parser.read(e);
	}
}, ig = {
	XY: "XY",
	XYZ: "XYZ",
	XYM: "XYM",
	XYZM: "XYZM"
}, ag = {
	POINT: "Point",
	LINE_STRING: "LineString",
	LINEAR_RING: "LinearRing",
	POLYGON: "Polygon",
	MULTI_POINT: "MultiPoint",
	MULTI_LINE_STRING: "MultiLineString",
	MULTI_POLYGON: "MultiPolygon",
	GEOMETRY_COLLECTION: "GeometryCollection",
	CIRCLE: "Circle"
}, og = "EMPTY", sg = "Z", cg = "M", lg = "ZM", ug = {
	TEXT: 1,
	LEFT_PAREN: 2,
	RIGHT_PAREN: 3,
	NUMBER: 4,
	COMMA: 5,
	EOF: 6
}, dg = {};
for (let e in ag) dg[e] = ag[e].toUpperCase();
var fg = class {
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
		if (e == "(") r = ug.LEFT_PAREN;
		else if (e == ",") r = ug.COMMA;
		else if (e == ")") r = ug.RIGHT_PAREN;
		else if (this.isNumeric_(e) || e == "-") r = ug.NUMBER, n = this.readNumber_();
		else if (this.isAlpha_(e)) r = ug.TEXT, n = this.readText_();
		else if (this.isWhiteSpace_(e)) return this.nextToken();
		else if (e === "") r = ug.EOF;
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
}, pg = class {
	constructor(e, t) {
		this.lexer_ = e, this.token_, this.layout_ = ig.XY, this.factory = t;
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
		let e = ig.XY, t = this.token_;
		if (this.isTokenType(ug.TEXT)) {
			let n = t.value;
			n === sg ? e = ig.XYZ : n === cg ? e = ig.XYM : n === lg && (e = ig.XYZM), e !== ig.XY && this.consume_();
		}
		return e;
	}
	parseGeometryCollectionText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = [];
			do
				e.push(this.parseGeometry_());
			while (this.match(ug.COMMA));
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePointText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = this.parsePoint_();
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return null;
		throw Error(this.formatErrorMessage_());
	}
	parseLineStringText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = this.parsePointList_();
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePolygonText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPointText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e;
			if (e = this.token_.type == ug.LEFT_PAREN ? this.parsePointTextList_() : this.parsePointList_(), this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiLineStringText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPolygonText_() {
		if (this.match(ug.LEFT_PAREN)) {
			let e = this.parsePolygonTextList_();
			if (this.match(ug.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePoint_() {
		let e = [], t = this.layout_.length;
		for (let n = 0; n < t; ++n) {
			let t = this.token_;
			if (this.match(ug.NUMBER)) e.push(t.value);
			else break;
		}
		if (e.length == t) return e;
		throw Error(this.formatErrorMessage_());
	}
	parsePointList_() {
		let e = [this.parsePoint_()];
		for (; this.match(ug.COMMA);) e.push(this.parsePoint_());
		return e;
	}
	parsePointTextList_() {
		let e = [this.parsePointText_()];
		for (; this.match(ug.COMMA);) e.push(this.parsePointText_());
		return e;
	}
	parseLineStringTextList_() {
		let e = [this.parseLineStringText_()];
		for (; this.match(ug.COMMA);) e.push(this.parseLineStringText_());
		return e;
	}
	parsePolygonTextList_() {
		let e = [this.parsePolygonText_()];
		for (; this.match(ug.COMMA);) e.push(this.parsePolygonText_());
		return e;
	}
	isEmptyGeometry_() {
		let e = this.isTokenType(ug.TEXT) && this.token_.value == og;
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
		if (this.match(ug.TEXT)) {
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
function mg(e) {
	if (e.isEmpty()) return "";
	let t = e.getCoordinate(), n = [t.x, t.y];
	return t.z !== void 0 && !Number.isNaN(t.z) && n.push(t.z), t.m !== void 0 && !Number.isNaN(t.m) && n.push(t.m), n.join(" ");
}
function hg(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + mg(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function gg(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push(Cg(e.getGeometryN(n)));
	return t.join(", ");
}
function _g(e) {
	let t = e.getCoordinates().map((e) => {
		let t = [e.x, e.y];
		return e.z !== void 0 && !Number.isNaN(e.z) && t.push(e.z), e.m !== void 0 && !Number.isNaN(e.m) && t.push(e.m), t;
	}), n = [];
	for (let e = 0, r = t.length; e < r; ++e) n.push(t[e].join(" "));
	return n.join(", ");
}
function vg(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + _g(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function yg(e) {
	let t = [];
	t.push("(" + _g(e.getExteriorRing()) + ")");
	for (let n = 0, r = e.getNumInteriorRing(); n < r; ++n) t.push("(" + _g(e.getInteriorRingN(n)) + ")");
	return t.join(", ");
}
function bg(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + yg(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function xg(e) {
	let t = "";
	if (e.isEmpty()) return t;
	let n = e.getCoordinate();
	return n.z !== void 0 && !Number.isNaN(n.z) && (t += sg), n.m !== void 0 && !Number.isNaN(n.m) && (t += cg), t;
}
var Sg = {
	Point: mg,
	LineString: _g,
	LinearRing: _g,
	Polygon: yg,
	MultiPoint: hg,
	MultiLineString: vg,
	MultiPolygon: bg,
	GeometryCollection: gg
};
function Cg(e) {
	let t = e.getGeometryType(), n = Sg[t];
	t = t.toUpperCase();
	let r = xg(e);
	if (r.length > 0 && (t += " " + r), e.isEmpty()) return t + " EMPTY";
	let i = n(e);
	return t + " (" + i + ")";
}
var wg = class {
	constructor(e) {
		this.geometryFactory = e || new Qh(), this.precisionModel = this.geometryFactory.getPrecisionModel();
	}
	read(e) {
		return new pg(new fg(e), this.geometryFactory).parse();
	}
	write(e) {
		return Cg(e);
	}
}, Tg = class {
	constructor(e) {
		this.parser = new wg(e);
	}
	write(e) {
		return this.parser.write(e);
	}
	static toLineString(e, t) {
		if (arguments.length !== 2) throw Error("Not implemented");
		return "LINESTRING ( " + e.x + " " + e.y + ", " + t.x + " " + t.y + " )";
	}
}, Eg = class e {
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
		return this._component.getGeometryType() + "[" + this._segIndex + "]-" + Tg.toPoint(this._pt);
	}
	getGeometryComponent() {
		return this._component;
	}
};
Eg.INSIDE_AREA = -1;
// node_modules/jsts/org/locationtech/jts/geom/util/LinearComponentExtracter.js
var Dg = class e {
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
			if (U(arguments[0], Qm) && U(arguments[1], Qm)) {
				let t = arguments[0], n = arguments[1];
				for (let r = t.iterator(); r.hasNext();) {
					let t = r.next();
					e.getLines(t, n);
				}
				return n;
			}
			if (arguments[0] instanceof J && typeof arguments[1] == "boolean") {
				let t = arguments[0], n = arguments[1], r = new nh();
				return t.apply(new e(r, n)), r;
			}
			if (arguments[0] instanceof J && U(arguments[1], Qm)) {
				let t = arguments[0], n = arguments[1];
				return t instanceof xh ? n.add(t) : t.apply(new e(n)), n;
			}
		} else if (arguments.length === 3) {
			if (typeof arguments[2] == "boolean" && U(arguments[0], Qm) && U(arguments[1], Qm)) {
				let t = arguments[0], n = arguments[1], r = arguments[2];
				for (let i = t.iterator(); i.hasNext();) {
					let t = i.next();
					e.getLines(t, n, r);
				}
				return n;
			}
			if (typeof arguments[2] == "boolean" && arguments[0] instanceof J && U(arguments[1], Qm)) {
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
		if (this._isForcedToLineString && e instanceof Sh) {
			let t = e.getFactory().createLineString(e.getCoordinateSequence());
			return this._lines.add(t), null;
		}
		e instanceof xh && this._lines.add(e);
	}
	setForceToLineString(e) {
		this._isForcedToLineString = e;
	}
	get interfaces_() {
		return [Xm];
	}
}, Og = class e {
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
		if (!dh.intersects(t, n, r, i)) a = !0;
		else {
			let e = (n.x - t.x) * (i.y - r.y) - (n.y - t.y) * (i.x - r.x);
			if (e === 0) a = !0;
			else {
				let o = (t.y - r.y) * (i.x - r.x) - (t.x - r.x) * (i.y - r.y), s = ((t.y - r.y) * (n.x - t.x) - (t.x - r.x) * (n.y - t.y)) / e, c = o / e;
				(c < 0 || c > 1 || s < 0 || s > 1) && (a = !0);
			}
		}
		return a ? lh.min(e.pointToSegment(t, r, i), e.pointToSegment(n, r, i), e.pointToSegment(r, t, n), e.pointToSegment(i, t, n)) : 0;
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
var kg = class {
	static intersection(e, t, n, r) {
		let i = e.x < t.x ? e.x : t.x, a = e.y < t.y ? e.y : t.y, o = e.x > t.x ? e.x : t.x, s = e.y > t.y ? e.y : t.y, c = n.x < r.x ? n.x : r.x, l = n.y < r.y ? n.y : r.y, u = n.x > r.x ? n.x : r.x, d = n.y > r.y ? n.y : r.y, f = i > c ? i : c, p = o < u ? o : u, m = a > l ? a : l, h = s < d ? s : d, g = (f + p) / 2, _ = (m + h) / 2, v = e.x - g, y = e.y - _, b = t.x - g, x = t.y - _, S = n.x - g, C = n.y - _, w = r.x - g, ee = r.y - _, T = y - x, E = b - v, te = v * x - b * y, D = C - ee, ne = w - S, re = S * ee - w * C, ie = E * re - ne * te, O = D * te - T * re, k = T * ne - D * E, ae = ie / k, oe = O / k;
		return G.isNaN(ae) || G.isInfinite(ae) || G.isNaN(oe) || G.isInfinite(oe) ? null : new K(ae + g, oe + _);
	}
}, Ag = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._result = null, this._inputLines = [, ,].fill().map(() => [, ,]), this._intPt = [, ,].fill(null), this._intLineIndex = null, this._isProper = null, this._pa = null, this._pb = null, this._precisionModel = null, this._intPt[0] = new K(), this._intPt[1] = new K(), this._pa = this._intPt[0], this._pb = this._intPt[1], this._result = 0;
	}
	static nonRobustComputeEdgeDistance(e, t, n) {
		let r = e.x - t.x, i = e.y - t.y, a = Math.sqrt(r * r + i * i);
		return Um.isTrue(!(a === 0 && !e.equals(t)), "Invalid distance calculation"), a;
	}
	static computeEdgeDistance(e, t, n) {
		let r = Math.abs(n.x - t.x), i = Math.abs(n.y - t.y), a = -1;
		if (e.equals(t)) a = 0;
		else if (e.equals(n)) a = r > i ? r : i;
		else {
			let n = Math.abs(e.x - t.x), o = Math.abs(e.y - t.y);
			a = r > i ? n : o, a === 0 && !e.equals(t) && (a = Math.max(n, o));
		}
		return Um.isTrue(!(a === 0 && !e.equals(t)), "Bad distance calculation"), a;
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
		return Tg.toLineString(this._inputLines[0][0], this._inputLines[0][1]) + " - " + Tg.toLineString(this._inputLines[1][0], this._inputLines[1][1]) + this.getTopologySummary();
	}
	getEndpoint(e, t) {
		return this._inputLines[e][t];
	}
	getIndexAlongSegment(e, t) {
		return this.computeIntLineIndex(), this._intLineIndex[e][t];
	}
	getTopologySummary() {
		let e = new wh();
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
Ag.DONT_INTERSECT = 0, Ag.DO_INTERSECT = 1, Ag.COLLINEAR = 2, Ag.NO_INTERSECTION = 0, Ag.POINT_INTERSECTION = 1, Ag.COLLINEAR_INTERSECTION = 2;
// node_modules/jsts/org/locationtech/jts/algorithm/RobustLineIntersector.js
var jg = class e extends Ag {
	constructor() {
		super();
	}
	static nearestEndpoint(e, t, n, r) {
		let i = e, a = Og.pointToSegment(e, n, r), o = Og.pointToSegment(t, n, r);
		return o < a && (a = o, i = t), o = Og.pointToSegment(n, e, t), o < a && (a = o, i = n), o = Og.pointToSegment(r, e, t), o < a && (a = o, i = r), i;
	}
	isInSegmentEnvelopes(e) {
		let t = new dh(this._inputLines[0][0], this._inputLines[0][1]), n = new dh(this._inputLines[1][0], this._inputLines[1][1]);
		return t.contains(e) && n.contains(e);
	}
	computeIntersection() {
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isProper = !1, dh.intersects(t, n, e) && Yh.index(t, n, e) === 0 && Yh.index(n, t, e) === 0) return this._isProper = !0, (e.equals(t) || e.equals(n)) && (this._isProper = !1), this._result = Ag.POINT_INTERSECTION, null;
			this._result = Ag.NO_INTERSECTION;
		} else return super.computeIntersection.apply(this, arguments);
	}
	intersection(t, n, r, i) {
		let a = this.intersectionSafe(t, n, r, i);
		return this.isInSegmentEnvelopes(a) || (a = new K(e.nearestEndpoint(t, n, r, i))), this._precisionModel !== null && this._precisionModel.makePrecise(a), a;
	}
	checkDD(e, t, n, r, i) {
		let a = Jh.intersection(e, t, n, r), o = this.isInSegmentEnvelopes(a);
		uh.out.println("DD in env = " + o + "  --------------------- " + a), i.distance(a) > 1e-4 && uh.out.println("Distance = " + i.distance(a));
	}
	intersectionSafe(t, n, r, i) {
		let a = kg.intersection(t, n, r, i);
		return a === null && (a = e.nearestEndpoint(t, n, r, i)), a;
	}
	computeCollinearIntersection(e, t, n, r) {
		let i = dh.intersects(e, t, n), a = dh.intersects(e, t, r), o = dh.intersects(n, r, e), s = dh.intersects(n, r, t);
		return i && a ? (this._intPt[0] = n, this._intPt[1] = r, Ag.COLLINEAR_INTERSECTION) : o && s ? (this._intPt[0] = e, this._intPt[1] = t, Ag.COLLINEAR_INTERSECTION) : i && o ? (this._intPt[0] = n, this._intPt[1] = e, n.equals(e) && !a && !s ? Ag.POINT_INTERSECTION : Ag.COLLINEAR_INTERSECTION) : i && s ? (this._intPt[0] = n, this._intPt[1] = t, n.equals(t) && !a && !o ? Ag.POINT_INTERSECTION : Ag.COLLINEAR_INTERSECTION) : a && o ? (this._intPt[0] = r, this._intPt[1] = e, r.equals(e) && !i && !s ? Ag.POINT_INTERSECTION : Ag.COLLINEAR_INTERSECTION) : a && s ? (this._intPt[0] = r, this._intPt[1] = t, r.equals(t) && !i && !o ? Ag.POINT_INTERSECTION : Ag.COLLINEAR_INTERSECTION) : Ag.NO_INTERSECTION;
	}
	computeIntersect(e, t, n, r) {
		if (this._isProper = !1, !dh.intersects(e, t, n, r)) return Ag.NO_INTERSECTION;
		let i = Yh.index(e, t, n), a = Yh.index(e, t, r);
		if (i > 0 && a > 0 || i < 0 && a < 0) return Ag.NO_INTERSECTION;
		let o = Yh.index(n, r, e), s = Yh.index(n, r, t);
		return o > 0 && s > 0 || o < 0 && s < 0 ? Ag.NO_INTERSECTION : i === 0 && a === 0 && o === 0 && s === 0 ? this.computeCollinearIntersection(e, t, n, r) : (i === 0 || a === 0 || o === 0 || s === 0 ? (this._isProper = !1, e.equals2D(n) || e.equals2D(r) ? this._intPt[0] = e : t.equals2D(n) || t.equals2D(r) ? this._intPt[0] = t : i === 0 ? this._intPt[0] = new K(n) : a === 0 ? this._intPt[0] = new K(r) : o === 0 ? this._intPt[0] = new K(e) : s === 0 && (this._intPt[0] = new K(t))) : (this._isProper = !0, this._intPt[0] = this.intersection(e, t, n, r)), Ag.POINT_INTERSECTION);
	}
}, Mg = class e {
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
			let n = Yh.index(e, t, this._p);
			if (n === Yh.COLLINEAR) return this._isPointOnSegment = !0, null;
			t.y < e.y && (n = -n), n === Yh.LEFT && this._crossingCount++;
		}
	}
}, Ng = class e {
	static isInRing(t, n) {
		return e.locateInRing(t, n) !== Z.EXTERIOR;
	}
	static locateInRing(e, t) {
		return Mg.locatePointInRing(e, t);
	}
	static isOnLine() {
		if (arguments[0] instanceof K && U(arguments[1], Y)) {
			let e = arguments[0], t = arguments[1], n = new jg(), r = new K(), i = new K(), a = t.size();
			for (let o = 1; o < a; o++) if (t.getCoordinate(o - 1, r), t.getCoordinate(o, i), n.computeIntersection(e, r, i), n.hasIntersection()) return !0;
			return !1;
		}
		if (arguments[0] instanceof K && arguments[1] instanceof Array) {
			let e = arguments[0], t = arguments[1], n = new jg();
			for (let r = 1; r < t.length; r++) {
				let i = t[r - 1], a = t[r];
				if (n.computeIntersection(e, i, a), n.hasIntersection()) return !0;
			}
			return !1;
		}
	}
}, Pg = class {
	isInBoundary(e) {}
}, Fg = class {
	isInBoundary(e) {
		return e % 2 == 1;
	}
	get interfaces_() {
		return [Pg];
	}
}, Ig = class {
	isInBoundary(e) {
		return e > 0;
	}
	get interfaces_() {
		return [Pg];
	}
}, Lg = class {
	isInBoundary(e) {
		return e > 1;
	}
	get interfaces_() {
		return [Pg];
	}
}, Rg = class {
	isInBoundary(e) {
		return e === 1;
	}
	get interfaces_() {
		return [Pg];
	}
};
Pg.Mod2BoundaryNodeRule = Fg, Pg.EndPointBoundaryNodeRule = Ig, Pg.MultiValentEndPointBoundaryNodeRule = Lg, Pg.MonoValentEndPointBoundaryNodeRule = Rg, Pg.MOD2_BOUNDARY_RULE = new Fg(), Pg.ENDPOINT_BOUNDARY_RULE = new Ig(), Pg.MULTIVALENT_ENDPOINT_BOUNDARY_RULE = new Lg(), Pg.MONOVALENT_ENDPOINT_BOUNDARY_RULE = new Rg(), Pg.OGC_SFS_BOUNDARY_RULE = Pg.MOD2_BOUNDARY_RULE;
// node_modules/jsts/java/util/Iterator.js
var zg = class {
	hasNext() {}
	next() {}
	remove() {}
}, Bg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._parent = null, this._atStart = null, this._max = null, this._index = null, this._subcollectionIterator = null;
		let e = arguments[0];
		this._parent = e, this._atStart = !0, this._index = 0, this._max = e.getNumGeometries();
	}
	static isAtomic(e) {
		return !(e instanceof Mh);
	}
	next() {
		if (this._atStart) return this._atStart = !1, e.isAtomic(this._parent) && this._index++, this._parent;
		if (this._subcollectionIterator !== null) {
			if (this._subcollectionIterator.hasNext()) return this._subcollectionIterator.next();
			this._subcollectionIterator = null;
		}
		if (this._index >= this._max) throw new th();
		let t = this._parent.getGeometryN(this._index++);
		return t instanceof Mh ? (this._subcollectionIterator = new e(t), this._subcollectionIterator.next()) : t;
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
		throw new Zm(this.getClass().getName());
	}
	get interfaces_() {
		return [zg];
	}
}, Vg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._boundaryRule = Pg.OGC_SFS_BOUNDARY_RULE, this._isIn = null, this._numBoundaries = null, arguments.length !== 0 && arguments.length === 1) {
			let e = arguments[0];
			if (e === null) throw new W("Rule must be non-null");
			this._boundaryRule = e;
		}
	}
	locateInPolygonRing(e, t) {
		return t.getEnvelopeInternal().intersects(e) ? Ng.locateInRing(e, t.getCoordinates()) : Z.EXTERIOR;
	}
	intersects(e, t) {
		return this.locate(e, t) !== Z.EXTERIOR;
	}
	updateLocationInfo(e) {
		e === Z.INTERIOR && (this._isIn = !0), e === Z.BOUNDARY && this._numBoundaries++;
	}
	computeLocation(e, t) {
		if (t instanceof Gh && this.updateLocationInfo(this.locateOnPoint(e, t)), t instanceof xh) this.updateLocationInfo(this.locateOnLineString(e, t));
		else if (t instanceof Xh) this.updateLocationInfo(this.locateInPolygon(e, t));
		else if (t instanceof Hh) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateOnLineString(e, r));
			}
		} else if (t instanceof Ph) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateInPolygon(e, r));
			}
		} else if (t instanceof Mh) {
			let n = new Bg(t);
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
		return !t.isClosed() && (e.equals(n.getCoordinate(0)) || e.equals(n.getCoordinate(n.size() - 1))) ? Z.BOUNDARY : Ng.isOnLine(e, n) ? Z.INTERIOR : Z.EXTERIOR;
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
		return t.isEmpty() ? Z.EXTERIOR : t instanceof xh ? this.locateOnLineString(e, t) : t instanceof Xh ? this.locateInPolygon(e, t) : (this._isIn = !1, this._numBoundaries = 0, this.computeLocation(e, t), this._boundaryRule.isInBoundary(this._numBoundaries) ? Z.BOUNDARY : this._numBoundaries > 0 || this._isIn ? Z.INTERIOR : Z.EXTERIOR);
	}
}, Hg = class e {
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
			return e.getPolygons(t, new nh());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof Xh ? n.add(t) : t instanceof Mh && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof Xh && this._comps.add(e);
	}
	get interfaces_() {
		return [yh];
	}
}, Ug = {
	reverseOrder: function() {
		return { compare(e, t) {
			return t.compareTo(e);
		} };
	},
	min: function(e) {
		return Ug.sort(e), e.get(0);
	},
	sort: function(e, t) {
		let n = e.toArray();
		t ? jh.sort(n, t) : jh.sort(n);
		let r = e.iterator();
		for (let e = 0, t = n.length; e < t; e++) r.next(), r.set(n[e]);
	},
	singletonList: function(e) {
		let t = new nh();
		return t.add(e), t;
	}
}, Wg = class e {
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
			return t instanceof Gh ? Ug.singletonList(t) : e.getPoints(t, new nh());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof Gh ? n.add(t) : t instanceof Mh && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof Gh && this._pts.add(e);
	}
	get interfaces_() {
		return [yh];
	}
}, Gg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._locations = null;
		let e = arguments[0];
		this._locations = e;
	}
	static getLocations(t) {
		let n = new nh();
		return t.apply(new e(n)), n;
	}
	filter(e) {
		if (e.isEmpty()) return null;
		(e instanceof Gh || e instanceof xh || e instanceof Xh) && this._locations.add(new Eg(e, 0, e.getCoordinate()));
	}
	get interfaces_() {
		return [yh];
	}
}, Kg = class e {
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
			let e = arguments[0], t = Yh.index(this.p0, this.p1, e.p0), n = Yh.index(this.p0, this.p1, e.p1);
			return t >= 0 && n >= 0 || t <= 0 && n <= 0 ? Math.max(t, n) : 0;
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return Yh.index(this.p0, this.p1, e);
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
			if (o <= 0) throw new Wh("Cannot compute offset from zero-length line segment");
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
			return Og.segmentToSegment(this.p0, this.p1, e.p0, e.p1);
		}
		if (arguments[0] instanceof K) {
			let e = arguments[0];
			return Og.pointToSegment(e, this.p0, this.p1);
		}
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		return this.p0.equals(n.p0) && this.p1.equals(n.p1);
	}
	intersection(e) {
		let t = new jg();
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
		return Og.pointToLinePerpendicular(e, this.p0, this.p1);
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
		return kg.intersection(this.p0, this.p1, e.p0, e.p1);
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
		return [zm, Bm];
	}
}, qg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._geom = null, this._terminateDistance = 0, this._ptLocator = new Vg(), this._minDistanceLocation = null, this._minDistance = G.MAX_VALUE, arguments.length === 2) {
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
			let r = 1 - e, i = Hg.getPolygons(n);
			if (i.size() > 0) {
				let n = Gg.getLocations(this._geom[r]);
				if (this.computeContainmentDistance(n, i, t), this._minDistance <= this._terminateDistance) return this._minDistanceLocation[r] = t[0], this._minDistanceLocation[e] = t[1], null;
			}
		} else if (arguments.length === 3) {
			if (arguments[2] instanceof Array && U(arguments[0], eh) && U(arguments[1], eh)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				for (let r = 0; r < e.size(); r++) {
					let i = e.get(r);
					for (let e = 0; e < t.size(); e++) if (this.computeContainmentDistance(i, t.get(e), n), this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof Eg && arguments[1] instanceof Xh) {
				let e = arguments[0], t = arguments[1], n = arguments[2], r = e.getCoordinate();
				if (Z.EXTERIOR !== this._ptLocator.locate(r, t)) return this._minDistance = 0, n[0] = e, n[1] = new Eg(t, r), null;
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
		let e = [, ,].fill(null), t = Dg.getLines(this._geom[0]), n = Dg.getLines(this._geom[1]), r = Wg.getPoints(this._geom[0]), i = Wg.getPoints(this._geom[1]);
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
			if (arguments[2] instanceof Array && arguments[0] instanceof xh && arguments[1] instanceof Gh) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinate();
				for (let a = 0; a < r.length - 1; a++) {
					let o = Og.pointToSegment(i, r[a], r[a + 1]);
					if (o < this._minDistance) {
						this._minDistance = o;
						let s = new Kg(r[a], r[a + 1]).closestPoint(i);
						n[0] = new Eg(e, a, s), n[1] = new Eg(t, 0, i);
					}
					if (this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof xh && arguments[1] instanceof xh) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinates();
				for (let a = 0; a < r.length - 1; a++) {
					let o = new dh(r[a], r[a + 1]);
					if (!(o.distance(t.getEnvelopeInternal()) > this._minDistance)) for (let s = 0; s < i.length - 1; s++) {
						let c = new dh(i[s], i[s + 1]);
						if (o.distance(c) > this._minDistance) continue;
						let l = Og.segmentToSegment(r[a], r[a + 1], i[s], i[s + 1]);
						if (l < this._minDistance) {
							this._minDistance = l;
							let o = new Kg(r[a], r[a + 1]), c = new Kg(i[s], i[s + 1]), u = o.closestPoints(c);
							n[0] = new Eg(e, a, u[0]), n[1] = new Eg(t, s, u[1]);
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
				if (a < this._minDistance && (this._minDistance = a, n[0] = new Eg(i, 0, i.getCoordinate()), n[1] = new Eg(r, 0, r.getCoordinate())), this._minDistance <= this._terminateDistance) return null;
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
}, Jg = class e {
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
		let e = new wh("123456789");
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
		return [Wm];
	}
}, Yg = class e {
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
Yg.NE = 0, Yg.NW = 1, Yg.SW = 2, Yg.SE = 3;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeEnd.js
var Xg = class e {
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
		return this._dx === e._dx && this._dy === e._dy ? 0 : this._quadrant > e._quadrant ? 1 : this._quadrant < e._quadrant ? -1 : Yh.index(e._p0, e._p1, this._p1);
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
		this._p0 = e, this._p1 = t, this._dx = t.x - e.x, this._dy = t.y - e.y, this._quadrant = Yg.quadrant(this._dx, this._dy), Um.isTrue(this._dx !== 0 || this._dy !== 0, "EdgeEnd with identical endpoints found");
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
		return [zm];
	}
}, Q = class e {
	static opposite(t) {
		return t === e.LEFT ? e.RIGHT : t === e.RIGHT ? e.LEFT : t;
	}
};
Q.ON = 0, Q.LEFT = 1, Q.RIGHT = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/TopologyLocation.js
var Zg = class e {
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
		let e = new qh();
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
}, Qg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.elt = [, ,].fill(null), arguments.length === 1) {
			if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this.elt[0] = new Zg(e), this.elt[1] = new Zg(e);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this.elt[0] = new Zg(e.elt[0]), this.elt[1] = new Zg(e.elt[1]);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[0] = new Zg(Z.NONE), this.elt[1] = new Zg(Z.NONE), this.elt[e].setLocation(t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.elt[0] = new Zg(e, t, n), this.elt[1] = new Zg(e, t, n);
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			this.elt[0] = new Zg(Z.NONE, Z.NONE, Z.NONE), this.elt[1] = new Zg(Z.NONE, Z.NONE, Z.NONE), this.elt[e].setLocations(t, n, r);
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
		for (let t = 0; t < 2; t++) this.elt[t] === null && e.elt[t] !== null ? this.elt[t] = new Zg(e.elt[t]) : this.elt[t].merge(e.elt[t]);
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
		let e = new qh();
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
		this.elt[e].isArea() && (this.elt[e] = new Zg(this.elt[e].location[0]));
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
}, $g = class {
	computeEdgeEnds() {
		if (arguments.length === 1) {
			let e = arguments[0], t = new nh();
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
		let o = new Xg(e, n.coord, a, new Qg(e.getLabel()));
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
		let o = new Qg(e.getLabel());
		o.flip();
		let s = new Xg(e, n.coord, a, o);
		t.add(s);
	}
}, e_ = class e {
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
		Um.isTrue(this._label.getGeometryCount() >= 2, "found partial label"), this.computeIM(e);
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
}, t_ = class e extends e_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coord = null, this._edges = null;
		let e = arguments[0], t = arguments[1];
		this._coord = e, this._edges = t, this._label = new Qg(0, Z.NONE);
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
			this._label === null ? this._label = new Qg(e, t) : this._label.setLocation(e, t);
		} else return super.setLabel.apply(this, arguments);
	}
	getEdges() {
		return this._edges;
	}
	mergeLabel() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			this.mergeLabel(e._label);
		} else if (arguments[0] instanceof Qg) {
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
}, n_ = class extends Fh {}, r_ = 0, i_ = 1;
function a_(e) {
	return e == null ? r_ : e.color;
}
function o_(e) {
	return e == null ? null : e.parent;
}
function s_(e, t) {
	e !== null && (e.color = t);
}
function c_(e) {
	return e == null ? null : e.left;
}
function l_(e) {
	return e == null ? null : e.right;
}
var u_ = class e extends n_ {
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
			color: r_,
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
			color: r_,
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
		for (e.color = i_; e != null && e !== this.root_ && e.parent.color === i_;) o_(e) === c_(o_(o_(e))) ? (t = l_(o_(o_(e))), a_(t) === i_ ? (s_(o_(e), r_), s_(t, r_), s_(o_(o_(e)), i_), e = o_(o_(e))) : (e === l_(o_(e)) && (e = o_(e), this.rotateLeft(e)), s_(o_(e), r_), s_(o_(o_(e)), i_), this.rotateRight(o_(o_(e))))) : (t = c_(o_(o_(e))), a_(t) === i_ ? (s_(o_(e), r_), s_(t, r_), s_(o_(o_(e)), i_), e = o_(o_(e))) : (e === c_(o_(e)) && (e = o_(e), this.rotateRight(e)), s_(o_(e), r_), s_(o_(o_(e)), i_), this.rotateLeft(o_(o_(e)))));
		this.root_.color = r_;
	}
	values() {
		let t = new nh(), n = this.getFirstEntry();
		if (n !== null) for (t.add(n.value); (n = e.successor(n)) !== null;) t.add(n.value);
		return t;
	}
	entrySet() {
		let t = new Ih(), n = this.getFirstEntry();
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
}, d_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.nodeMap = new u_(), this.nodeFact = null;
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
		let t = new nh();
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
		if (arguments[0] instanceof t_) {
			let e = arguments[0], t = this.nodeMap.get(e.getCoordinate());
			return t === null ? (this.nodeMap.put(e.getCoordinate(), e), e) : (t.mergeLabel(e), t);
		}
	}
}, f_ = class e extends Vm {
	constructor(t, n) {
		super(n ? t + " [ " + n + " ]" : t), this.pt = n ? new K(n) : void 0, this.name = Object.keys({ TopologyException: e })[0];
	}
	getCoordinate() {
		return this.pt;
	}
}, p_ = class {
	locate(e) {}
}, m_ = class e {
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
		return t.getEnvelopeInternal().intersects(e) ? Ng.locateInRing(e, t.getCoordinates()) : Z.EXTERIOR;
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
		if (n instanceof Xh) return e.locatePointInPolygon(t, n);
		if (n instanceof Mh) {
			let r = new Bg(n);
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
		return [p_];
	}
}, h_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._edgeMap = new u_(), this._edgeList = null, this._ptInAreaLocation = [Z.NONE, Z.NONE];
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
					if (a !== n) throw new f_("side location conflict", r.getCoordinate());
					t === Z.NONE && Um.shouldNeverReachHere("found single null side (at " + r.getCoordinate() + ")"), n = t;
				} else Um.isTrue(i.getLocation(e, Q.LEFT) === Z.NONE, "found single null side"), i.setLocation(e, Q.RIGHT, n), i.setLocation(e, Q.LEFT, n);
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
		Um.isTrue(r !== Z.NONE, "Found unlabelled area edge");
		let i = r;
		for (let t = this.iterator(); t.hasNext();) {
			let n = t.next().getLabel();
			Um.isTrue(n.isArea(e), "Found non-area edge");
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
		return this._edgeList === null && (this._edgeList = new nh(this._edgeMap.values())), this._edgeList;
	}
	getLocation(e, t, n) {
		return this._ptInAreaLocation[e] === Z.NONE && (this._ptInAreaLocation[e] = m_.locate(t, n[e].getGeometry())), this._ptInAreaLocation[e];
	}
	toString() {
		let e = new qh();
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
		uh.out.println("EdgeEndStar:   " + this.getCoordinate());
		for (let t = this.iterator(); t.hasNext();) t.next().print(e);
	}
	isAreaLabelsConsistent(e) {
		return this.computeEdgeEndLabels(e.getBoundaryNodeRule()), this.checkAreaLabelsConsistent(0);
	}
}, g_ = class {}, __ = class e {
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
}, v_ = class e {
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
}, y_ = class e {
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
		return [zm];
	}
};
y_.INSERT = 1, y_.DELETE = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/index/SimpleMCSweepLineIntersector.js
var b_ = class e extends g_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.events = new nh(), this.nOverlaps = null;
	}
	prepareEvents() {
		Ug.sort(this.events);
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
			if (arguments[2] instanceof __ && U(arguments[0], eh) && U(arguments[1], eh)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				this.addEdges(e, e), this.addEdges(t, t), this.computeIntersections(n);
			} else if (typeof arguments[2] == "boolean" && U(arguments[0], eh) && arguments[1] instanceof __) {
				let e = arguments[0], t = arguments[1];
				arguments[2] ? this.addEdges(e, null) : this.addEdges(e), this.computeIntersections(t);
			}
		}
	}
	addEdge(e, t) {
		let n = e.getMonotoneChainEdge(), r = n.getStartIndexes();
		for (let e = 0; e < r.length - 1; e++) {
			let r = new v_(n, e), i = new y_(t, n.getMinX(e), r);
			this.events.add(i), this.events.add(new y_(n.getMaxX(e), i));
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
}, x_ = class {
	createNode(e) {
		return new t_(e, null);
	}
}, S_ = class e extends Xg {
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
		if (Xg.constructor_.call(this, e), this._isForward = t, t) this.init(e.getCoordinate(0), e.getCoordinate(1));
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
		if (this._depth[e] !== -999 && this._depth[e] !== t) throw new f_("assigned depths do not match", this.getCoordinate());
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
		this._label = new Qg(this._edge.getLabel()), this._isForward || this._label.flip();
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
}, C_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edges = new nh(), this._nodes = null, this._edgeEndList = new nh(), arguments.length === 0) this._nodes = new d_(new x_());
		else if (arguments.length === 1) {
			let e = arguments[0];
			this._nodes = new d_(e);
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
		uh.out.println(e);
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
		uh.out.print(e);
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
		if (arguments[0] instanceof t_) {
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
		return e.equals(n) ? Yh.index(e, t, r) === Yh.COLLINEAR && Yg.quadrant(e, t) === Yg.quadrant(n, r) : !1;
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
			let n = new S_(e, !0), r = new S_(e, !1);
			n.setSym(r), r.setSym(n), this.add(n), this.add(r);
		}
	}
	add(e) {
		this._nodes.add(e), this._edgeEndList.add(e);
	}
}, w_ = class {
	visitItem(e) {}
}, T_ = class e {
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
		return Tg.toLineString(new K(this._min, 0), new K(this._max, 0));
	}
};
T_.NodeComparator = class {
	compare(e, t) {
		let n = e, r = t, i = (n._min + n._max) / 2, a = (r._min + r._max) / 2;
		return i < a ? -1 : +(i > a);
	}
	get interfaces_() {
		return [Gm];
	}
};
// node_modules/jsts/org/locationtech/jts/index/intervalrtree/IntervalRTreeLeafNode.js
var E_ = class e extends T_ {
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
}, D_ = class e extends T_ {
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
}, O_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._leaves = new nh(), this._root = null, this._level = 0;
	}
	buildTree() {
		Ug.sort(this._leaves, new T_.NodeComparator());
		let e = this._leaves, t = null, n = new nh();
		for (;;) {
			if (this.buildLevel(e, n), n.size() === 1) return n.get(0);
			t = e, e = n, n = t;
		}
	}
	insert(e, t, n) {
		if (this._root !== null) throw new Wh("Index cannot be added to once it has been queried");
		this._leaves.add(new E_(e, t, n));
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
		uh.out.println(Tg.toLineString(new K(e._min, this._level), new K(e._max, this._level)));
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
				let r = new D_(e.get(n), e.get(n + 1));
				t.add(r);
			}
		}
	}
}, k_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._items = new nh();
	}
	getItems() {
		return this._items;
	}
	visitItem(e) {
		this._items.add(e);
	}
	get interfaces_() {
		return [w_];
	}
}, A_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._geom = null, this._index = null;
		let e = arguments[0];
		if (!(U(e, Nh) || e instanceof Sh)) throw new W("Argument must be Polygonal or LinearRing");
		this._geom = e;
	}
	locate(e) {
		this._index === null && (this._index = new M_(this._geom), this._geom = null);
		let t = new Mg(e), n = new j_(t);
		return this._index.query(e.y, e.y, n), t.getLocation();
	}
	get interfaces_() {
		return [p_];
	}
}, j_ = class e {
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
		return [w_];
	}
}, M_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isEmpty = !1, this._index = new O_();
		let e = arguments[0];
		e.isEmpty() ? this._isEmpty = !0 : this.init(e);
	}
	init(e) {
		let t = Dg.getLines(e);
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next().getCoordinates();
			this.addLine(t);
		}
	}
	addLine(e) {
		for (let t = 1; t < e.length; t++) {
			let n = new Kg(e[t - 1], e[t]), r = Math.min(n.p0.y, n.p1.y), i = Math.max(n.p0.y, n.p1.y);
			this._index.insert(r, i, n);
		}
	}
	query() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (this._isEmpty) return new nh();
			let n = new k_();
			return this._index.query(e, t, n), n.getItems();
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isEmpty) return null;
			this._index.query(e, t, n);
		}
	}
};
A_.SegmentVisitor = j_, A_.IntervalIndexedGeometry = M_;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeIntersection.js
var N_ = class e {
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
		return [zm];
	}
}, P_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._nodeMap = new u_(), this.edge = null;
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
		return i && (a[o] = t.coord), new z_(a, new Qg(this.edge._label));
	}
	add(e, t, n) {
		let r = new N_(e, t, n), i = this._nodeMap.get(r);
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
}, F_ = class e {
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
F_.NULL_VALUE = -1;
// node_modules/jsts/org/locationtech/jts/util/IntArrayList.js
var I_ = class e {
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
		this.ensureCapacity(this._size + e.length), uh.arraycopy(e, 0, this._data, this._size, e.length), this._size += e.length;
	}
	ensureCapacity(e) {
		if (e <= this._data.length) return null;
		let t = Math.max(e, this._data.length * 2);
		this._data = jh.copyOf(this._data, t);
	}
	toArray() {
		let e = Array(this._size).fill(null);
		return uh.arraycopy(this._data, 0, e, 0, this._size), e;
	}
	add(e) {
		this.ensureCapacity(this._size + 1), this._data[this._size] = e, ++this._size;
	}
}, L_ = class e {
	static toIntArray(e) {
		let t = Array(e.size()).fill(null);
		for (let n = 0; n < t.length; n++) t[n] = e.get(n).intValue();
		return t;
	}
	findChainEnd(e, t) {
		let n = Yg.quadrant(e[t], e[t + 1]), r = t + 1;
		for (; r < e.length && Yg.quadrant(e[r - 1], e[r]) === n;) r++;
		return r - 1;
	}
	OLDgetChainStartIndices(t) {
		let n = 0, r = new nh();
		r.add(n);
		do {
			let e = this.findChainEnd(t, n);
			r.add(e), n = e;
		} while (n < t.length - 1);
		return e.toIntArray(r);
	}
	getChainStartIndices(e) {
		let t = 0, n = new I_(Math.trunc(e.length / 2));
		n.add(t);
		do {
			let r = this.findChainEnd(e, t);
			n.add(r), t = r;
		} while (t < e.length - 1);
		return n.toArray();
	}
}, R_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.e = null, this.pts = null, this.startIndex = null;
		let e = arguments[0];
		this.e = e, this.pts = e.getCoordinates();
		let t = new L_();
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
		return dh.intersects(this.pts[e], this.pts[t], n.pts[r], n.pts[i]);
	}
	getStartIndexes() {
		return this.startIndex;
	}
	computeIntersects(e, t) {
		for (let n = 0; n < this.startIndex.length - 1; n++) for (let r = 0; r < e.startIndex.length - 1; r++) this.computeIntersectsForChain(n, e, r, t);
	}
}, z_ = class e extends e_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.pts = null, this._env = null, this.eiList = new P_(this), this._name = null, this._mce = null, this._isIsolated = !0, this._depth = new F_(), this._depthDelta = 0, arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.pts = e, this._label = t;
		}
	}
	static updateIM() {
		if (arguments.length === 2 && arguments[1] instanceof Jg && arguments[0] instanceof Qg) {
			let e = arguments[0], t = arguments[1];
			t.setAtLeastIfValid(e.getLocation(0, Q.ON), e.getLocation(1, Q.ON), 1), e.isArea() && (t.setAtLeastIfValid(e.getLocation(0, Q.LEFT), e.getLocation(1, Q.LEFT), 2), t.setAtLeastIfValid(e.getLocation(0, Q.RIGHT), e.getLocation(1, Q.RIGHT), 2));
		} else return super.updateIM.apply(this, arguments);
	}
	getDepth() {
		return this._depth;
	}
	getCollapsedEdge() {
		let t = [, ,].fill(null);
		return t[0] = this.pts[0], t[1] = this.pts[1], new e(t, Qg.toLineLabel(this._label));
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
		return this._mce === null && (this._mce = new R_(this)), this._mce;
	}
	getEnvelope() {
		if (this._env === null) {
			this._env = new dh();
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
		let e = new wh();
		e.append("edge " + this._name + ": "), e.append("LINESTRING (");
		for (let t = 0; t < this.pts.length; t++) t > 0 && e.append(","), e.append(this.pts[t].x + " " + this.pts[t].y);
		return e.append(")  " + this._label + " " + this._depthDelta), e.toString();
	}
	isPointwiseEqual(e) {
		if (this.pts.length !== e.pts.length) return !1;
		for (let t = 0; t < this.pts.length; t++) if (!this.pts[t].equals2D(e.pts[t])) return !1;
		return !0;
	}
}, B_ = class e extends C_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._parentGeom = null, this._lineEdgeMap = new Rh(), this._boundaryNodeRule = null, this._useBoundaryDeterminationRule = !0, this._argIndex = null, this._boundaryNodes = null, this._hasTooFewPoints = !1, this._invalidPoint = null, this._areaPtLocator = null, this._ptLocator = new Vg(), arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, Pg.OGC_SFS_BOUNDARY_RULE);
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
			let e = arguments[0], t = arguments[1], n = arguments[2], r = new __(e, !0, !1);
			r.setIsDoneIfProperInt(n);
			let i = this.createEdgeSetIntersector(), a = this._parentGeom instanceof Sh || this._parentGeom instanceof Xh || this._parentGeom instanceof Ph, o = t || !a;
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
		let t = fh.removeRepeatedPoints(e.getCoordinates());
		if (t.length < 2) return this._hasTooFewPoints = !0, this._invalidPoint = t[0], null;
		let n = new z_(t, new Qg(this._argIndex, Z.INTERIOR));
		this._lineEdgeMap.put(e, n), this.insertEdge(n), Um.isTrue(t.length >= 2, "found LineString with single point"), this.insertBoundaryPoint(this._argIndex, t[0]), this.insertBoundaryPoint(this._argIndex, t[t.length - 1]);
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
			if (e instanceof Ph && (this._useBoundaryDeterminationRule = !1), e instanceof Xh) this.addPolygon(e);
			else if (e instanceof xh) this.addLineString(e);
			else if (e instanceof Gh) this.addPoint(e);
			else if (e instanceof Zh) this.addCollection(e);
			else if (e instanceof Hh) this.addCollection(e);
			else if (e instanceof Ph) this.addCollection(e);
			else if (e instanceof Mh) this.addCollection(e);
			else throw new Zm(e.getGeometryType());
		} else return super.add.apply(this, arguments);
	}
	addCollection(e) {
		for (let t = 0; t < e.getNumGeometries(); t++) {
			let n = e.getGeometryN(t);
			this.add(n);
		}
	}
	locate(e) {
		return U(this._parentGeom, Nh) && this._parentGeom.getNumGeometries() > 50 ? (this._areaPtLocator === null && (this._areaPtLocator = new A_(this._parentGeom)), this._areaPtLocator.locate(e)) : this._ptLocator.locate(e, this._parentGeom);
	}
	findEdge() {
		if (arguments.length === 1 && arguments[0] instanceof xh) {
			let e = arguments[0];
			return this._lineEdgeMap.get(e);
		}
		return super.findEdge.apply(this, arguments);
	}
	computeSplitEdges(e) {
		for (let t = this._edges.iterator(); t.hasNext();) t.next().eiList.addSplitEdges(e);
	}
	computeEdgeIntersections(e, t, n) {
		let r = new __(t, n, !0);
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
		if (arguments[0] instanceof Gh) {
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
		let r = fh.removeRepeatedPoints(e.getCoordinates());
		if (r.length < 4) return this._hasTooFewPoints = !0, this._invalidPoint = r[0], null;
		let i = t, a = n;
		Yh.isCCW(r) && (i = n, a = t);
		let o = new z_(r, new Qg(this._argIndex, Z.BOUNDARY, i, a));
		this._lineEdgeMap.put(e, o), this.insertEdge(o), this.insertPoint(this._argIndex, r[0], Z.BOUNDARY);
	}
	insertPoint(e, t, n) {
		let r = this._nodes.addNode(t), i = r.getLabel();
		i === null ? r._label = new Qg(e, n) : i.setLocation(e, n);
	}
	createEdgeSetIntersector() {
		return new b_();
	}
}, V_ = class e extends Xg {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edgeEnds = new nh(), arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, null, t);
		} else if (arguments.length === 2) {
			arguments[0];
			let e = arguments[1];
			Xg.constructor_.call(this, e.getEdge(), e.getCoordinate(), e.getDirectedCoordinate(), new Qg(e.getLabel())), this.insert(e);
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
		r && (i = Z.INTERIOR), n > 0 && (i = B_.determineBoundary(t, n)), this._label.setLocation(e, i);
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
		z_.updateIM(this._label, e);
	}
	computeLabel(e) {
		let t = !1;
		for (let e = this.iterator(); e.hasNext();) e.next().getLabel().isArea() && (t = !0);
		this._label = t ? new Qg(Z.NONE, Z.NONE, Z.NONE) : new Qg(Z.NONE);
		for (let n = 0; n < 2; n++) this.computeLabelOn(n, e), t && this.computeLabelSides(n);
	}
}, H_ = class extends h_ {
	constructor() {
		super();
	}
	updateIM(e) {
		for (let t = this.iterator(); t.hasNext();) t.next().updateIM(e);
	}
	insert(e) {
		let t = this._edgeMap.get(e);
		t === null ? (t = new V_(e), this.insertEdgeEnd(e, t)) : t.insert(e);
	}
}, U_ = class e extends t_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		t_.constructor_.call(this, e, t);
	}
	computeIM(e) {
		e.setAtLeastIfValid(this._label.getLocation(0), this._label.getLocation(1), 0);
	}
	updateIMFromEdges(e) {
		this._edges.updateIM(e);
	}
}, W_ = class extends x_ {
	constructor() {
		super();
	}
	createNode(e) {
		return new U_(e, new H_());
	}
}, G_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new jg(), this._ptLocator = new Vg(), this._arg = null, this._nodes = new d_(new W_()), this._im = null, this._isolatedEdges = new nh(), this._invalidPoint = null;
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
		let e = new Jg();
		if (e.set(Z.EXTERIOR, Z.EXTERIOR, 2), !this._arg[0].getGeometry().getEnvelopeInternal().intersects(this._arg[1].getGeometry().getEnvelopeInternal())) return this.computeDisjointIM(e), e;
		this._arg[0].computeSelfNodes(this._li, !1), this._arg[1].computeSelfNodes(this._li, !1);
		let t = this._arg[0].computeEdgeIntersections(this._arg[1], this._li, !1);
		this.computeIntersectionNodes(0), this.computeIntersectionNodes(1), this.copyNodesAndLabels(0), this.copyNodesAndLabels(1), this.labelIsolatedNodes(), this.computeProperIntersectionIM(t, e);
		let n = new $g(), r = n.computeEdgeEnds(this._arg[0].getEdgeIterator());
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
			Um.isTrue(n.getGeometryCount() > 0, "node with empty label found"), t.isIsolated() && (n.isNull(0) ? this.labelIsolatedNode(t, 0) : this.labelIsolatedNode(t, 1));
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
}, K_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._li = new jg(), this._resultPrecisionModel = null, this._arg = null, arguments.length === 1) {
			let e = arguments[0];
			this.setComputationPrecision(e.getPrecisionModel()), this._arg = [,].fill(null), this._arg[0] = new B_(0, e);
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, Pg.OGC_SFS_BOUNDARY_RULE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			e.getPrecisionModel().compareTo(t.getPrecisionModel()) >= 0 ? this.setComputationPrecision(e.getPrecisionModel()) : this.setComputationPrecision(t.getPrecisionModel()), this._arg = [, ,].fill(null), this._arg[0] = new B_(0, e, n), this._arg[1] = new B_(1, t, n);
		}
	}
	setComputationPrecision(e) {
		this._resultPrecisionModel = e, this._li.setPrecisionModel(this._resultPrecisionModel);
	}
	getArgGeometry(e) {
		return this._arg[e].getGeometry();
	}
}, q_ = class e {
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
		if (e instanceof Xh) return !1;
		if (e instanceof Gh) return this.isPointContainedInBoundary(e);
		if (e instanceof xh) return this.isLineStringContainedInBoundary(e);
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
		if (arguments[0] instanceof Gh) {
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
}, J_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new jg(), this._rectEnv = null, this._diagUp0 = null, this._diagUp1 = null, this._diagDown0 = null, this._diagDown1 = null;
		let e = arguments[0];
		this._rectEnv = e, this._diagUp0 = new K(e.getMinX(), e.getMinY()), this._diagUp1 = new K(e.getMaxX(), e.getMaxY()), this._diagDown0 = new K(e.getMinX(), e.getMaxY()), this._diagDown1 = new K(e.getMaxX(), e.getMinY());
	}
	intersects(e, t) {
		let n = new dh(e, t);
		if (!this._rectEnv.intersects(n)) return !1;
		if (this._rectEnv.intersects(e) || this._rectEnv.intersects(t)) return !0;
		if (e.compareTo(t) > 0) {
			let n = e;
			e = t, t = n;
		}
		let r = !1;
		return t.y > e.y && (r = !0), r ? this._li.computeIntersection(e, t, this._diagDown0, this._diagDown1) : this._li.computeIntersection(e, t, this._diagUp0, this._diagUp1), !!this._li.hasIntersection();
	}
}, Y_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isDone = !1;
	}
	applyTo(e) {
		for (let t = 0; t < e.getNumGeometries() && !this._isDone; t++) {
			let n = e.getGeometryN(t);
			if (n instanceof Mh) this.applyTo(n);
			else if (this.visit(n), this.isDone()) return this._isDone = !0, null;
		}
	}
}, X_ = class e {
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
		let t = new Z_(this._rectEnv);
		if (t.applyTo(e), t.intersects()) return !0;
		let n = new Q_(this._rectangle);
		if (n.applyTo(e), n.containsPoint()) return !0;
		let r = new $_(this._rectangle);
		return r.applyTo(e), !!r.intersects();
	}
}, Z_ = class e extends Y_ {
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
}, Q_ = class e extends Y_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectSeq = null, this._rectEnv = null, this._containsPoint = !1;
		let e = arguments[0];
		this._rectSeq = e.getExteriorRing().getCoordinateSequence(), this._rectEnv = e.getEnvelopeInternal();
	}
	visit(e) {
		if (!(e instanceof Xh)) return null;
		let t = e.getEnvelopeInternal();
		if (!this._rectEnv.intersects(t)) return null;
		let n = new K();
		for (let r = 0; r < 4; r++) if (this._rectSeq.getCoordinate(r, n), t.contains(n) && m_.containsPointInPolygon(n, e)) return this._containsPoint = !0, null;
	}
	containsPoint() {
		return this._containsPoint;
	}
	isDone() {
		return this._containsPoint === !0;
	}
}, $_ = class e extends Y_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectEnv = null, this._rectIntersector = null, this._hasIntersection = !1, this._p0 = new K(), this._p1 = new K();
		let e = arguments[0];
		this._rectEnv = e.getEnvelopeInternal(), this._rectIntersector = new J_(this._rectEnv);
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
		let n = Dg.getLines(e);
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
}, ev = class e extends K_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._relate = null, arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			K_.constructor_.call(this, e, t), this._relate = new G_(this._arg);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			K_.constructor_.call(this, e, t, n), this._relate = new G_(this._arg);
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
		if (t.isRectangle()) return X_.intersects(t, n);
		if (n.isRectangle()) return X_.intersects(n, t);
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
		return n.getDimension() === 2 && t.getDimension() < 2 || n.getDimension() === 1 && t.getDimension() < 1 && n.getLength() > 0 || !t.getEnvelopeInternal().contains(n.getEnvelopeInternal()) ? !1 : t.isRectangle() ? q_.contains(t, n) : new e(t, n).getIntersectionMatrix().isContains();
	}
	getIntersectionMatrix() {
		return this._relate.computeIM();
	}
}, tv = class e {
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
		if (e instanceof Xh) this.processPolygon(e);
		else if (e instanceof Mh) {
			let t = e;
			for (let e = 0; e < t.getNumGeometries(); e++) this.process(t.getGeometryN(e));
		}
	}
	getInteriorPoint() {
		return this._interiorPoint;
	}
	processPolygon(e) {
		let t = new nv(e);
		t.process();
		let n = t.getWidth();
		n > this._maxWidth && (this._maxWidth = n, this._interiorPoint = t.getInteriorPoint());
	}
}, nv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._polygon = null, this._interiorPointY = null, this._interiorSectionWidth = 0, this._interiorPoint = null;
		let e = arguments[0];
		this._polygon = e, this._interiorPointY = iv.getScanLineY(e);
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
		Um.isTrue(e.size() % 2 == 0, "Interior Point robustness failure: odd number of scanline crossings"), e.sort(new rv());
		for (let t = 0; t < e.size(); t += 2) {
			let n = e.get(t), r = e.get(t + 1), i = r - n;
			if (i > this._interiorSectionWidth) {
				this._interiorSectionWidth = i;
				let e = tv.avg(n, r);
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
		let e = new nh();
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
}, rv = class {
	compare(e, t) {
		return e < t ? -1 : +(e > t);
	}
	get interfaces_() {
		return [Gm];
	}
};
nv.DoubleComparator = rv;
var iv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._poly = null, this._centreY = null, this._hiY = G.MAX_VALUE, this._loY = -G.MAX_VALUE;
		let e = arguments[0];
		this._poly = e, this._hiY = e.getEnvelopeInternal().getMaxY(), this._loY = e.getEnvelopeInternal().getMinY(), this._centreY = tv.avg(this._loY, this._hiY);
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
		return tv.avg(this._hiY, this._loY);
	}
	updateInterval(e) {
		e <= this._centreY ? e > this._loY && (this._loY = e) : e > this._centreY && e < this._hiY && (this._hiY = e);
	}
};
tv.InteriorPointPolygon = nv, tv.ScanLineYOrdinateFinder = iv;
// src/core/map/spatial.ts
var av = new rg(new Qh()), ov = (e) => av.read(e), sv = /* @__PURE__ */ new WeakMap(), cv = (e, t) => {
	let n = sv.get(e);
	return n || (n = ov(t), sv.set(e, n)), n;
}, lv = (e, t) => {
	try {
		return ev.relate(e, t);
	} catch {
		return null;
	}
}, uv = (e, t) => lv(e, t)?.isCovers() ?? !1, dv = (e, t) => qg.distance(e, t), fv = (e, t) => ov({
	type: "Point",
	coordinates: [e, t]
});
function pv(e) {
	return { lines: e.map((e) => {
		if (e.points.length < 2) return null;
		let t = cv(e.points, {
			type: "LineString",
			coordinates: e.points
		});
		return {
			g: t,
			env: t.getEnvelopeInternal()
		};
	}) };
}
function mv(e, t, n, r) {
	if (!(r > 0)) return [];
	let i = fv(t, n), a = [];
	return e.lines.forEach((e, o) => {
		if (!e || Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) > r) return;
		let [s] = qg.nearestPoints(e.g, i), c = s ? Math.hypot(s.x - t, s.y - n) : Infinity;
		c <= r && a.push({
			index: o,
			x: s.x,
			y: s.y,
			distance: c
		});
	}), a.sort((e, t) => e.distance - t.distance);
}
function hv(e) {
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
		let t = e.geometries.map(hv).filter((e) => !!e).flatMap((e) => e.type === "Polygon" ? [e.coordinates] : e.coordinates);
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
function gv(e, t) {
	return e.type === "Polygon" ? {
		type: "Polygon",
		coordinates: e.coordinates.map((e) => e.map(t))
	} : {
		type: "MultiPolygon",
		coordinates: e.coordinates.map((e) => e.map((e) => e.map(t)))
	};
}
function _v(e, t, n) {
	return e.at ??= new A_(e.g), e.at.locate(new K(t, n)) !== Z.EXTERIOR;
}
var vv = /* @__PURE__ */ new WeakMap();
function yv(e) {
	let t = vv.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let t of e) {
		let e = hv(t.geometry);
		if (!e || n.has(t.key)) continue;
		let i;
		try {
			if (i = t.geometry ? cv(t.geometry, e) : ov(e), i.isEmpty()) continue;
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
	return vv.set(e, i), i;
}
function bv(e, t, n) {
	if (xv?.ix === e && xv.x === t && xv.y === n) return xv.out;
	let r = [...e.shapes.values()].filter((e) => e.env.covers(t, n) && _v(e, t, n)).sort((e, t) => e.area - t.area).map((e) => e.a);
	return xv = {
		ix: e,
		x: t,
		y: n,
		out: r
	}, r;
}
var xv = null;
function Sv(e, t, n, r) {
	if (!t) return [];
	let i = bv(e, n, r), a = [], o = /* @__PURE__ */ new Set(), s = t;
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
var Cv = 40;
function wv(e) {
	let t = e.env.getMinX(), n = e.env.getMinY(), r = e.env.getMaxX() - t, i = e.env.getMaxY() - n, a = [];
	for (let o = 10; o <= 160; o *= 2) {
		a = [];
		for (let s = 0; s < o; s++) for (let c = 0; c < o; c++) {
			let l = t + (s + .5) / o * r, u = n + (c + .5) / o * i;
			_v(e, l, u) && a.push([l, u]);
		}
		if (a.length >= Cv) return a;
	}
	if (a.length) return a;
	let o = tv.getInteriorPoint(e.g);
	return o ? [[o.x, o.y]] : [];
}
var Tv = .9;
function Ev(e, t) {
	let n = [];
	for (let r = e.shapes.get(t)?.a.parent; r && e.shapes.has(r) && !n.includes(r); r = e.shapes.get(r)?.a.parent) n.push(r);
	return n.includes(t) ? [] : n;
}
function Dv(e, t) {
	let n = e.above.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = null, a = Ev(e, t);
	if (a.length) i = a[0];
	else if (r) {
		let n = [...e.shapes.values()].filter((n) => n.area > r.area && Av(n, r) && !Ev(e, n.a.key).includes(t)).sort((e, t) => e.area - t.area), a = n.length ? wv(r) : [], o = a.length - Math.ceil(a.length * Tv);
		a.length && (i = n.find((e) => {
			let t = 0;
			for (let [n, r] of a) if (!_v(e, n, r) && ++t > o) return !1;
			return !0;
		})?.a.key ?? null);
	}
	return e.above.set(t, i), i;
}
function Ov(e, t) {
	let n = [];
	for (let r = t; r && !n.includes(r); r = Dv(e, r)) n.unshift(r);
	return n;
}
function kv(e, t, n) {
	let r = [];
	for (let i of bv(e, t, n)) {
		let t = Ov(e, i.key);
		t.length > r.length && (r = t);
	}
	return r;
}
var Av = (e, t) => e.env.getMinX() <= t.env.getMaxX() && e.env.getMaxX() >= t.env.getMinX() && e.env.getMinY() <= t.env.getMaxY() && e.env.getMaxY() >= t.env.getMinY();
function jv(e, t) {
	let n = e.covering.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = r.a.parent && r.a.parent !== t && e.shapes.has(r.a.parent) ? r.a.parent : [...e.shapes.values()].filter((e) => e.area > r.area && e.env.covers(r.env)).sort((e, t) => e.area - t.area).find((e) => uv(e.g, r.g))?.a.key ?? null;
	return e.covering.set(t, i), i;
}
var Mv = (e, t) => {
	let n = [];
	for (let r = t; r && !n.includes(r); r = jv(e, r)) n.push(r);
	return n;
}, Nv = (e, t) => lv(e, t)?.matches("F***1****") ?? !1;
function Pv(e, t, n, r) {
	let i = e.shapes.get(t);
	if (!i) return null;
	let [a] = qg.nearestPoints(i.g.getBoundary(), fv(n, r));
	return a ? {
		x: a.x,
		y: a.y,
		distance: Math.hypot(a.x - n, a.y - r)
	} : null;
}
function Fv(e, t, n, r, i) {
	let a = bv(e, t, n)[0] ?? i, o = a ? Mv(e, a.key).map((t) => e.shapes.get(t).a) : [], s = new Set(o.map((e) => e.key)), c = o.map((t) => {
		if (!e.borders.has(t.key)) {
			let n = Mv(e, t.key).length, r = e.shapes.get(t.key);
			e.borders.set(t.key, [...e.shapes.values()].filter((t) => t !== r && Av(t, r) && Nv(r.g, t.g) && Mv(e, t.a.key).length === n).map((e) => e.a.key));
		}
		let n = e.borders.get(t.key).filter((e) => !s.has(e)).map((t) => e.shapes.get(t).a);
		for (let e of n) s.add(e.key);
		return {
			area: t,
			neighbors: n
		};
	}), l = fv(t, n), u = [...e.shapes.values()].filter((e) => !s.has(e.a.key) && Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) <= r && dv(e.g, l) <= r).map((e) => e.a), d, f = Infinity;
	for (let r of [...c.flatMap((e) => e.neighbors), ...u]) {
		let i = Pv(e, r.key, t, n)?.distance ?? Infinity;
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
var Iv = {
	sm: 16,
	md: 20,
	lg: 28
}, Lv = (e, t) => Iv[e?.pointSize ?? (t === "origin" ? "md" : "sm")], Rv = (e) => e / 2, zv = {
	min: 1,
	max: 4
}, Bv = /^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/, Vv = /^https?:\/\/[^\s]+$/i, Hv = [
	"local",
	"online",
	"library",
	"builtin"
], Uv = (e, t = 300) => typeof e == "string" && e.length <= t ? e : void 0, Wv = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Gv(e) {
	if (!Wv(e)) return;
	let t = Uv(e.src, 2e3);
	if (!t || !(Bv.test(t) || Vv.test(t) && !/^https?:\/\/[^/]*@/i.test(t))) return;
	let n = { src: t };
	if (typeof e.copy == "string" && Bv.test(e.copy) && (n.copy = e.copy), Wv(e.origin) && Hv.includes(e.origin.kind)) {
		let t = e.origin;
		n.origin = {
			kind: t.kind,
			...qv(t, [
				"card",
				"label",
				"set",
				"prop",
				"entry",
				"pack",
				"id",
				"role"
			])
		}, typeof t.href == "string" ? n.origin.href = Uv(t.href, 600) ?? "" : Wv(t.href) && (n.origin.href = qv(t.href, [
			"type",
			"path",
			"url"
		])), Array.isArray(t.candidates) && (n.origin.candidates = t.candidates.filter((e) => typeof e == "string" && Vv.test(e) && !/^https?:\/\/[^/]*@/i.test(e)).slice(0, 8));
	}
	if (Wv(e.view) && [
		e.view.x,
		e.view.y,
		e.view.scale
	].every((e) => typeof e == "number" && Number.isFinite(e))) {
		let t = e.view;
		n.view = {
			x: Kv(t.x, -1, 1),
			y: Kv(t.y, -1, 1),
			scale: Kv(t.scale, zv.min, zv.max)
		};
	}
	return typeof e.tint == "boolean" && (n.tint = e.tint), n;
}
var Kv = (e, t, n) => Math.min(n, Math.max(t, e));
function qv(e, t) {
	let n = {};
	for (let r of t) {
		let t = Uv(e[r]);
		t && (n[r] = t);
	}
	return n;
}
// src/core/map/icon-resolve.ts
var Jv = (e) => e.geometry?.type === "Point" || e.geometry?.type === "MultiPoint", Yv = (e) => Xv(e.split(/[\\/]/).pop() ?? e);
function Xv(e) {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}
var Zv = (e, t) => [...e ? e.split("/") : [], ...t.split("/")].reduce((e, t) => t === ".." ? e.slice(0, -1) : t === "." || t === "" ? e : [...e, t], []).join("/");
function Qv(e, t, n) {
	let r = Yv(t), i = {
		ok: !1,
		href: t
	};
	if (/^https?:\/\//i.test(t)) {
		let e = Gv({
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
	let a = Xv(t), o = Zv(e.dir, a).toLowerCase(), s = e.files.find((e) => e.path.toLowerCase() === o);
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
		let t = n ?? Zv(e.packDir ?? "", a);
		return {
			ok: !0,
			icon: {
				src: Ff(e.pack, t),
				origin: {
					kind: "local",
					label: r
				}
			}
		};
	}
	return i;
}
var $v = (e, t) => t.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, e);
function ey(e, t) {
	let n = e.meta?.icons;
	if (!n) return null;
	let r = e.fields.icon;
	if (r === "") return null;
	if (r) {
		let e = t.properties[r];
		return typeof e == "string" && e.trim() ? Qv(n, e.trim()) : null;
	}
	let i = n.inline?.[t.id], a = typeof t.properties.styleUrl == "string" ? t.properties.styleUrl.replace(/^#/, "") : "", o = i ?? (a ? n.styles?.[a] : void 0);
	if (o) {
		let e = Qv(n, o.href, o.pack);
		return e.ok ? {
			...e,
			...o.scale ? { scale: o.scale } : {}
		} : e;
	}
	if (n.path) {
		let e = $v(t.properties, n.path);
		return typeof e == "string" && e ? Qv(n, e) : null;
	}
	return null;
}
var ty = (e, t) => {
	let n = e.style.categoryIcons, r = [];
	if (n) for (let i = jm(e, t); i; i = i.parent) {
		let e = Gv(n[i.id]);
		e && r.push({
			icon: e,
			category: Nm(i)
		});
	}
	return r;
};
function ny(e, t) {
	if (!Jv(t)) return null;
	let n = Cy(t.properties[gy]);
	if (n?.noIcon) return null;
	if (n?.icon) return {
		icon: n.icon,
		level: "point"
	};
	let r = ty(e, t)[0];
	if (r) return {
		icon: r.icon,
		level: "category",
		category: r.category
	};
	let i = ey(e, t);
	if (i?.ok) return {
		icon: i.icon,
		level: "origin"
	};
	let a = Gv(e.style.defaultIcon);
	return a ? {
		icon: a,
		level: "layer"
	} : null;
}
function ry(e, t) {
	if (!Jv(t)) return [];
	let n = [], r = Cy(t.properties[gy]);
	r?.icon && n.push(r.icon), n.push(...ty(e, t).map((e) => e.icon));
	let i = ey(e, t);
	i?.ok && n.push(i.icon);
	let a = Gv(e.style.defaultIcon);
	return a && n.push(a), n;
}
function iy(e) {
	let t = [];
	for (let n of Object.values(e.style.categoryIcons ?? {})) {
		let e = Gv(n);
		e && t.push(e);
	}
	let n = Gv(e.style.defaultIcon);
	return n && t.push(n), t;
}
function ay(e) {
	let t = [];
	for (let n of e.features) {
		if (!Jv(n)) continue;
		let r = ey(e, n);
		r && !r.ok && t.push({
			id: n.id,
			href: r.href
		});
	}
	return t;
}
var oy = (e, t) => Zv(e, Xv(t));
function sy(e, t) {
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
var cy = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i;
function ly(e) {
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
			let i = Xv(r.split("/").pop() ?? r);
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
		for (let t of e.files) cy.test(t.path) && s(t.asset, t.path);
		if (e.pack) for (let t of e.packNames ?? []) s(Ff(e.pack, t), t);
	}
	return t;
}
// src/core/map/layer-draw.ts
var uy = (e, t) => `${e}/${t}`;
function dy(e, t) {
	let n = t.indexOf("/");
	if (n < 0) return null;
	let r = e.find((e) => e.id === t.slice(0, n)), i = r?.features.find((e) => e.id === t.slice(n + 1));
	return r && i ? {
		layer: r,
		feature: i
	} : null;
}
var fy = (e, t) => t ? `${e}|${t}` : e, py = (e, t) => fy(e, `${t?.id ?? ""}${wm}`);
function my(e, t, n) {
	if (!e.size) return !1;
	if (e.has(t.id)) return !0;
	let r = jm(t, n);
	if (e.has(py(t.id, r))) return !0;
	for (let n = r; n; n = n.parent) if (e.has(fy(t.id, n.id))) return !0;
	return !1;
}
var hy = (e, t, n) => e.size > 0 && (e.has(uy(t.id, n.id)) || my(e, t, n)), gy = "_style", _y = [
	"sm",
	"md",
	"lg"
], vy = [
	"sm",
	"md",
	"lg"
], yy = ["solid", "dashed"], by = [
	0,
	.15,
	.3,
	.5
], xy = [
	"solid",
	"dashed",
	"none"
], Sy = (e, t) => e.find((e) => e === t);
function Cy(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return;
	let t = e, n = {};
	typeof t.color == "string" && /^#[0-9a-f]{3,8}$/i.test(t.color) && (n.color = t.color);
	let r = Sy(_y, t.pointSize);
	r && (n.pointSize = r);
	let i = Sy(vy, t.strokeWidth);
	i && (n.strokeWidth = i);
	let a = Sy(yy, t.strokeStyle);
	a && (n.strokeStyle = a);
	let o = Sy(by, t.fillOpacity);
	o !== void 0 && (n.fillOpacity = o);
	let s = Sy(xy, t.borderStyle);
	s && (n.borderStyle = s);
	let c = Gv(t.icon);
	return c ? n.icon = c : t.icon && typeof t.icon == "object" && t.icon.none === !0 && (n.noIcon = !0), Object.keys(n).length ? n : void 0;
}
function wy(e, t) {
	let n = {
		...e && typeof e == "object" && !Array.isArray(e) ? e : {},
		...t
	};
	for (let e of Object.keys(n)) n[e] === void 0 && delete n[e];
	return Object.keys(n).length ? n : void 0;
}
function Ty(e, t, n) {
	let r = jm(e, t);
	return {
		color: r?.color ?? n,
		name: r?.color && Nm(r) || e.name
	};
}
var Ey = (e, t, n) => Cy(t.properties._style)?.color ?? Ty(e, t, n).color;
function Dy(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	return typeof t.size == "number" && t.size > 0 ? {
		size: t.size,
		color: typeof t.color == "string" && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : null
	} : null;
}
var Oy = (e) => e.type === "GeometryCollection" ? e.geometries.flatMap(Oy) : [e];
function ky(e, t) {
	let n = {
		regions: [],
		streets: [],
		markers: []
	};
	for (let { layer: r, toPx: i } of e) {
		if (t.has(r.id)) continue;
		let e = typeof r.style.opacity == "number" ? Math.min(1, Math.max(.05, r.style.opacity)) : 1, a = typeof r.style.color == "string" ? r.style.color : "", o = (e) => i(e[0], e[1]), s = !!r.meta?.paintedByBase;
		for (let c of r.features) {
			if (hy(t, r, c) || !c.geometry) continue;
			let l = uy(r.id, c.id), u = Gy(r, c), d = Cy(c.properties[gy]), f = jm(r, c), p = !d?.color && f?.color ? {
				...d,
				color: f.color
			} : d, m = {
				...p ? { style: p } : {},
				...s ? {
					ghost: !0,
					...c.properties._drawnName === !0 ? { drawnName: !0 } : {}
				} : {}
			};
			for (let t of Oy(c.geometry)) {
				let s = hv(t), d = Dy(c.properties._text), p = d ? { text: d } : {};
				if (s) {
					let t = s.type === "Polygon" ? [s.coordinates[0] ?? []] : s.coordinates.map((e) => e[0] ?? []), d = c.properties.labelX, f = c.properties.labelY, h = typeof d == "number" && typeof f == "number" ? i(d, f) : null, g = Ky(r, c);
					n.regions.push({
						key: l,
						layerId: r.id,
						id: c.id,
						name: u,
						named: Vy(r, c) !== null,
						...g ? { parentId: g } : {},
						polygons: t.map((e) => e.map(o)),
						geometry: gv(s, (e) => o(e)),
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
					let i = t.type === "LineString" ? [t.coordinates] : t.coordinates, a = qy(r, c) ?? void 0;
					i.forEach((t, s) => n.streets.push({
						key: l,
						layerId: r.id,
						id: i.length > 1 ? `${c.id}#${s}` : c.id,
						name: Vy(r, c) ?? "",
						...a ? { type: a } : {},
						points: t.map(o),
						river: r.kind === "river",
						opacity: e,
						...m,
						...p
					}));
				} else if (t.type === "Point" || t.type === "MultiPoint") {
					let i = t.type === "Point" ? [t.coordinates] : t.coordinates, a = ny(r, c), s = a ? {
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
							named: Vy(r, c) !== null,
							categoryId: qy(r, c) ?? "",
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
var Ay = [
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
], jy = (e) => Ay.find((t) => t.kind === e)?.label ?? e, My = {
	kind: "feature",
	label: "要素",
	icon: "stack"
}, Ny = (e) => e.kind ?? My.kind, Py = Oe({
	type: te("Feature"),
	id: oe([O(), u()]).optional(),
	geometry: Oe({ type: O() }).nullable(),
	properties: _(O(), g()).nullable()
}), Fy = Oe({
	id: O().min(1),
	scene: O().min(1),
	level: O().optional(),
	name: O(),
	kind: m([
		"region",
		"road",
		"river",
		"terrain",
		"place",
		"custom"
	]),
	data: Oe({
		type: te("FeatureCollection"),
		features: y(g())
	}),
	space: m(["px", "lnglat"]).optional(),
	fields: Oe({
		name: O().optional(),
		parent: O().optional(),
		category: O().optional(),
		icon: O().optional()
	}).optional(),
	style: _(O(), g()).optional(),
	source: Oe({
		kind: O(),
		key: O(),
		label: O().optional(),
		url: O().optional()
	}).optional()
}), $ = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Iy(e) {
	let t = $(e) && Array.isArray(e.layers) ? e.layers : [], n = [], r = [];
	return t.forEach((e, t) => {
		if ($(e) && e.kind === "raster") return;
		let i = Fy.safeParse(e);
		if (!i.success) {
			r.push(`map.layers.${t}`);
			return;
		}
		let a = i.data, o = [];
		a.data.features.forEach((e, t) => {
			let n = Py.safeParse(e);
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
var Ly = (e, t, n) => e.filter((e) => e.scene === t && (!e.level || e.level === n)).map((e) => n && e.features.some((e) => e.levels?.length) ? {
	...e,
	features: e.features.filter((e) => !e.levels?.length || e.levels.includes(n))
} : e), Ry = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null, zy = (e) => !e.fields.name && e.features.some((e) => Object.prototype.hasOwnProperty.call(e.properties, "name")), By = (e, t) => e.origin?.type === "source" ? e.fields.name ? Ry(t.properties[e.fields.name]) : null : Ry(t.properties[e.fields.name ?? "name"]) ?? Ry(t.properties.name), Vy = (e, t) => {
	let n = By(e, t);
	return n === null ? null : _e(n);
}, Hy = {
	Point: "地点",
	MultiPoint: "地点",
	LineString: "线",
	MultiLineString: "线",
	Polygon: "区域",
	MultiPolygon: "区域"
}, Uy = (e, t) => `${Mm(jm(e, t)).filter((e) => !Om(e)).at(-1)?.name ?? Hy[t.geometry?.type ?? ""] ?? "对象"}（未命名）`, Wy = (e, t) => Nm(jm(e, t)), Gy = (e, t) => Vy(e, t) ?? Uy(e, t), Ky = (e, t) => e.fields.parent ? Ry(t.properties[e.fields.parent]) : null, qy = (e, t) => e.fields.category ? Ry(t.properties[e.fields.category]) : null, Jy = (e) => Array.isArray(e.properties.to) ? e.properties.to.filter((e) => typeof e == "string" && !!e) : [];
function Yy(e, t) {
	return t ? e.style.categories?.find((e) => e.id === t)?.name ?? t : null;
}
function Xy(e, t = []) {
	if (!e.fields.category) return [];
	let n = /* @__PURE__ */ new Map();
	for (let t of [...e.style.categories ?? []].sort((e, t) => (e.order ?? 0) - (t.order ?? 0))) n.set(t.id, 0);
	for (let t of e.features) {
		let r = qy(e, t);
		r && n.set(r, (n.get(r) ?? 0) + 1);
	}
	let r = [...n].map(([t, n]) => ({
		value: t,
		name: Yy(e, t) ?? t,
		count: n
	})), i = new Set(r.flatMap((e) => [e.value, e.name]));
	return [...r, ...t.filter((e) => !i.has(e)).map((e) => ({
		value: e,
		name: e,
		count: 0,
		common: !0
	}))];
}
function Zy(e, t) {
	let n = e.fields.category, r = e.style.categories ?? [], i = r.some((e) => e.id === t) || n && e.features.some((n) => qy(e, n) === t) ? t : r.find((e) => e.name === t)?.id ?? t;
	return (n ? e.features.find((t) => qy(e, t) === i)?.properties[n] : void 0) ?? i;
}
function Qy(e) {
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
	let i = eb([e]);
	return i ? {
		x: (i.minX + i.maxX) / 2,
		y: (i.minY + i.maxY) / 2
	} : null;
}
function $y(e, t) {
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
		case "GeometryCollection": e.geometries.forEach((e) => $y(e, t));
	}
}
function eb(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) $y(a.geometry, (e) => {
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
function tb(e, t) {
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
			geometries: e.geometries.map((e) => tb(e, t))
		};
	}
}
var nb = /* @__PURE__ */ new WeakMap();
function rb(e) {
	let t = nb.get(e);
	return t || (t = e.features.map((t) => {
		let n = Ky(e, t);
		return {
			key: `${e.id}/${t.id}`,
			name: Gy(e, t),
			...n ? { parent: `${e.id}/${n}` } : {},
			geometry: t.geometry
		};
	}), nb.set(e, t)), t;
}
var ib = 10, ab = (e) => !!e && (e.type === "Polygon" || e.type === "MultiPolygon" || e.type === "GeometryCollection" && e.geometries.some(ab)), ob = (e) => e.some((e) => ab(e.geometry)), sb = /* @__PURE__ */ new WeakMap();
function cb(e) {
	let t = sb.get(e);
	if (t === void 0) {
		let n = e.features.flatMap((t) => {
			let n = ab(t.geometry) ? Vy(e, t)?.trim() : "";
			return n ? [{
				f: t,
				name: n
			}] : [];
		}), r = /* @__PURE__ */ new Map();
		for (let { name: e } of n) r.set(e, (r.get(e) ?? 0) + 1);
		let i = n.filter((e) => r.get(e.name) <= ib).map((e) => e.f);
		t = i.length ? i.length === e.features.length ? e : {
			...e,
			features: i
		} : null, sb.set(e, t);
	}
	return t;
}
var lb = /* @__PURE__ */ new WeakMap();
function ub(e) {
	let t = lb.get(e);
	return t || (t = yv(e.flatMap(rb)), lb.set(e, t)), t;
}
function db(e, t) {
	let n = ub(e);
	return Sv(n, bv(n, t.x, t.y)[0], t.x, t.y).map((e) => e.name);
}
function fb(e) {
	return $(e) && Array.isArray(e.layers) ? e.layers : [];
}
var pb = (e, t) => ({
	...$(e) ? e : {},
	layers: t
}), mb = (e) => $(e) && typeof e.id == "string" ? e.id : null;
function hb(e, t) {
	let n = [...fb(e)];
	for (let e of t) {
		let t = {
			...e,
			space: e.space ?? "px",
			fields: e.fields ?? {}
		}, r = n.findIndex((t) => mb(t) === e.id);
		r >= 0 ? n[r] = t : n.push(t);
	}
	return pb(e, n);
}
var gb = (e, t) => pb(e, fb(e).filter((e) => mb(e) !== t));
function _b(e, t, n) {
	return pb(e, fb(e).map((e) => {
		if (mb(e) !== t || !$(e)) return e;
		let r = { ...e };
		return n.name !== void 0 && (r.name = n.name), n.style !== void 0 && (r.style = n.style), n.level !== void 0 && (n.level === null ? delete r.level : r.level = n.level), r;
	}));
}
var vb = (e, t) => $(e) && (typeof e.id == "string" || typeof e.id == "number") ? String(e.id) : `#${t}`;
function yb(e, t, n) {
	let r = !1, i = pb(e, fb(e).map((e) => mb(e) !== t || !$(e) || !$(e.data) || !Array.isArray(e.data.features) ? e : (r = !0, {
		...e,
		data: {
			...e.data,
			features: n(e.data.features)
		}
	})));
	if (!r) throw Error(`找不到图层：${t}`);
	return i;
}
function bb(e, t, n, r) {
	let i = new Set(n);
	return yb(e, t, (e) => e.map((e, t) => {
		if (!i.has(vb(e, t)) || !$(e)) return e;
		let n = { ...$(e.properties) ? e.properties : {} };
		for (let [e, t] of Object.entries(r)) t === void 0 ? delete n[e] : n[e] = t;
		return {
			...e,
			properties: n
		};
	}));
}
var xb = "trpg-assistant";
function Sb(e) {
	let t = e.properties[xb];
	return $(t) && $(t.origin) && typeof t.origin.type == "string" ? t.origin : null;
}
var Cb = (e, t, n) => yb(e, t, (e) => [...e, ...n.map((e) => structuredClone(e))]);
function wb(e, t, n, r, i) {
	return yb(e, t, (e) => e.map((e, t) => {
		if (vb(e, t) !== n || !$(e)) return e;
		let a = { ...$(e.properties) ? e.properties : {} }, o = $(a["trpg-assistant"]) ? { ...a[xb] } : {};
		return i && !$(o.origin) && $(e.geometry) && (o.origin = structuredClone(e.geometry), a[xb] = o), {
			...e,
			geometry: Nb($(e.geometry) ? e.geometry : null, structuredClone(r)),
			properties: a
		};
	}));
}
function Tb(e, t, n) {
	return yb(e, t, (e) => e.map((e, t) => {
		if (vb(e, t) !== n || !$(e) || !$(e.properties)) return e;
		let r = e.properties[xb];
		if (!$(r) || !$(r.origin)) return e;
		let { origin: i, ...a } = r, o = { ...e.properties };
		return Object.keys(a).length ? o[xb] = a : delete o[xb], {
			...e,
			geometry: i,
			properties: o
		};
	}));
}
function Eb(e, t, n) {
	let r = fb(e).find((e) => mb(e) === t);
	if (!$(r) || !$(r.data) || !Array.isArray(r.data.features)) return null;
	let i = r.data.features.findIndex((e, t) => vb(e, t) === n);
	return i >= 0 && $(r.data.features[i]) ? structuredClone(r.data.features[i]) : null;
}
var Db = (e, t, n) => (fb(e).find((e) => mb(e) === t)?.data?.features ?? []).findIndex((e, t) => vb(e, t) === n);
function Ob(e, t, n, r, i) {
	return yb(e, t, (e) => {
		let t = e.findIndex((e, t) => vb(e, t) === n), a = [...e];
		return r === null ? t >= 0 && a.splice(t, 1) : t >= 0 ? a[t] = structuredClone(r) : a.splice(i ?? a.length, 0, structuredClone(r)), a;
	});
}
var kb = (e, t, n) => {
	let r = new Set(n);
	return yb(e, t, (e) => e.filter((e, t) => !r.has(vb(e, t))));
};
function Ab(e, t, n, r) {
	if (!Number.isFinite(n) || !Number.isFinite(r) || n === 1 && r === 1) return pb(e, fb(e));
	let i = (e) => [
		e[0] * n,
		e[1] * r,
		...e.slice(2)
	];
	return pb(e, fb(e).map((e) => !$(e) || e.scene !== t || (e.space ?? "px") !== "px" || !$(e.data) || !Array.isArray(e.data.features) ? e : {
		...e,
		data: {
			...e.data,
			features: e.data.features.map((e) => {
				if (!$(e)) return e;
				let t = $(e.properties) ? { ...e.properties } : e.properties;
				return $(t) && typeof t.labelX == "number" && typeof t.labelY == "number" && (t.labelX *= n, t.labelY *= r), {
					...e,
					geometry: tb(e.geometry, i),
					properties: t
				};
			})
		}
	}));
}
function jb(e, t) {
	let n = fb(e).find((e) => mb(e) === t);
	return $(n) && $(n.data) ? structuredClone(n.data) : null;
}
function Mb(e) {
	if (!e) return "";
	let t = (e) => Array.isArray(e) ? typeof e[0] == "number" ? 0 : e.map(t) : 0, n = (e) => e.type === "GeometryCollection" ? e.geometries.map(n) : [e.type, t(e.coordinates)];
	return JSON.stringify(n(e));
}
function Nb(e, t) {
	let n = [];
	if ($y(e, (e) => n.push(e)), !n.some((e) => e.length > 2)) return t;
	let r = new Map(n.filter((e) => e.length > 2).map((e) => [`${e[0]},${e[1]}`, e.slice(2)])), i = Mb(e) === Mb(t), a = 0;
	return tb(t, (e) => {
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
function Pb(e, t) {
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
			geometry: tb(e.geometry, n),
			properties: r(e.properties)
		}))
	};
}
// src/core/map/relations.ts
var Fb = {
	places: "relatedPlaces",
	links: "links",
	lib: "libRefs"
}, Ib = (e) => Array.isArray(e) ? [...new Set(e.filter((e) => typeof e == "string" && !!e))] : [];
function Lb(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of JSON.stringify(e ?? null).matchAll(/\{@area [^|}]*\|([^|}]+)\}/g)) t.add(n[1]);
	for (let n of be(e)) {
		let e = f(n.target);
		e && t.add(e);
	}
	return [...t];
}
function Rb(e, t, n) {
	let r = ub(e);
	return n && r.shapes.has(n) ? Ov(r, n).slice(0, -1) : kv(r, t.x, t.y);
}
// src/core/map/tree.ts
var zb = (e, t) => e.localeCompare(t, "zh-Hans-CN"), Bb = (e) => (t, n) => e === "name" ? zb(t.name, n.name) : (t.sort ?? 0) - (n.sort ?? 0) || zb(t.name, n.name);
function Vb(e) {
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
function Hb(e, t = "name") {
	let n = Vb(e), r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.id) ?? null;
		r.has(e) || r.set(e, []), r.get(e).push(t);
	}
	let i = Bb(t), a = (e) => [...e].sort(i), o = (e, t) => a(r.get(e) ?? []).map((e) => ({
		item: e,
		depth: t,
		children: o(e.id, t + 1)
	}));
	return o(null, 0);
}
var Ub = (e) => ({
	id: e._id,
	parent: ce(e),
	name: e.name,
	...typeof e.sort == "number" ? { sort: e.sort } : {},
	scene: e
}), Wb = (e) => Vb(e.map(Ub));
function Gb(e, t = "name") {
	let n = (e) => ({
		scene: e.item.scene,
		depth: e.depth,
		children: e.children.map(n)
	});
	return Hb(e.map(Ub), t).map(n);
}
function Kb(e, t) {
	let n = Wb(e), r = /* @__PURE__ */ new Set(), i = !0;
	for (; i;) {
		i = !1;
		for (let [e, a] of n) a && (a === t || r.has(a)) && !r.has(e) && (r.add(e), i = !0);
	}
	return r;
}
function qb(e, t, n = "name") {
	let r = (e) => {
		for (let n of e) {
			if (n.scene._id === t) return n;
			let e = r(n.children);
			if (e) return e;
		}
		return null;
	}, i = r(Gb(e, n));
	return i ? Qb(i.children).map((e) => ({
		scene: e.scene,
		depth: e.depth - i.depth
	})) : [];
}
function Jb(e, t, n) {
	return n === null ? !0 : n === t || !e.some((e) => e._id === n) ? !1 : !Kb(e, t).has(n);
}
function Yb(e, t) {
	let n = Wb(e), r = new Map(e.map((e) => [e._id, e])), i = [], a = r.has(t) ? t : null;
	for (; a;) i.unshift(r.get(a)), a = n.get(a) ?? null;
	return i;
}
function Xb(e, t, n) {
	let r = e.find((e) => e._id === n);
	if (!r) return null;
	let i = Wb(e), a = i.get(n) ?? null;
	return {
		scene: r,
		newParent: a ? e.find((e) => e._id === a) ?? null : null,
		movedUp: e.filter((e) => i.get(e._id) === n),
		clearsPositions: t.filter((e) => e.scene === n).map((e) => e.who)
	};
}
function Zb(e, t, n = "name") {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e) => {
		for (let t of e) i.push(t.scene), a(t.children);
	};
	return a(Gb(e, n)), i.filter((e) => e.name.toLowerCase().includes(r));
}
function Qb(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push({
			scene: r.scene,
			depth: r.depth
		}), n(r.children);
	};
	return n(e), t;
}
var $b = "放在集顶层（无上级）";
function ex(e, t, n = "name") {
	let r = e.find((e) => e._id === t), i = r ? ce(r) : null, a = i && e.some((e) => e._id === i) ? i : null, o = Kb(e, t);
	return [{
		id: null,
		name: $b,
		depth: 0,
		why: a === null ? "当前上级" : ""
	}, ...Qb(Gb(e, n)).map(({ scene: n, depth: r }) => ({
		id: n._id,
		name: n.name,
		depth: r,
		why: n._id === t ? "当前地图" : o.has(n._id) ? "不能挂到子地图下，会形成循环" : n._id === a ? "当前上级" : Jb(e, t, n._id) ? "" : "不能选这张图"
	}))];
}
// src/core/map/scene-flag.ts
var tx = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function nx(e, t, n) {
	let r = tx(e.flags) ? e.flags : {}, i = { ...tx(r["trpg-assistant"]) ? r[D] : {} };
	return n === void 0 ? delete i[t] : i[t] = n, {
		...e,
		flags: {
			...r,
			[D]: i
		}
	};
}
// src/core/map/ops.ts
var rx = (e) => !!e && typeof e == "object" && !Array.isArray(e), ix = (e) => rx(e) && typeof e._id == "string" ? e._id : null;
function ax(e, t) {
	return {
		...rx(e) ? e : {},
		...t
	};
}
function ox(e, t) {
	let { block: n } = x(e);
	if (n.scenes.some((e) => ix(e) === t._id)) throw Error(`地图编号重复：${t._id}`);
	return ax(e, { scenes: [...n.scenes, t] });
}
function sx(e, t) {
	let { block: n } = x(e), r = !1, i = n.scenes.map((e) => ix(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图：${t._id}`);
	return ax(e, { scenes: i });
}
function cx(e, t) {
	let { block: n } = x(e);
	if (!n.scenes.find((e) => ix(e) === t)) throw Error(`找不到地图：${t}`);
	let r = Wb(s(e).view.scenes), i = r.get(t) ?? null, a = [], o = n.scenes.filter((e) => ix(e) !== t).map((e) => {
		let n = ix(e);
		return !n || r.get(n) !== t ? e : (a.push(n), nx(e, "parent", i ?? void 0));
	}), c = n.positions.filter((e) => !(rx(e) && e.scene === t)), l = n.layers.filter((e) => !(rx(e) && e.scene === t));
	return {
		map: Se(ax(e, {
			scenes: o,
			positions: c,
			layers: l
		}), t),
		movedUp: a
	};
}
function lx(e, t, n = {}) {
	let r = cx(e, t);
	return {
		...r,
		map: Zw(e, r.map, n)
	};
}
function ux(e, t) {
	let n = Wb(s(e).view.scenes), r = [], i = (e) => {
		for (let [t, a] of n) a === e && !r.includes(t) && (r.push(t), i(t));
	};
	return i(t), r;
}
function dx(e, t, n = {}) {
	let r = [...ux(e, t).reverse(), t], i = rx(e) ? e : {};
	for (let e of r) i = cx(i, e).map;
	return {
		map: Zw(e, i, n),
		removed: r
	};
}
function fx(e, t, n) {
	let { block: r } = x(e);
	return ax(e, { positions: [...r.positions.filter((e) => !(rx(e) && e.who === t)), {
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
function px(e, t) {
	let { block: n } = x(e);
	return ax(e, { positions: n.positions.filter((e) => !(rx(e) && e.who === t)) });
}
function mx(e, t, n) {
	let { block: r } = x(e);
	return !t.length && !n.length ? ax(e, {}) : ax(e, { groups: [...r.groups.filter((e) => !(rx(e) && typeof e.id == "string" && t.includes(e.id))), ...n] });
}
// src/core/map/ids.ts
var hx = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function gx() {
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e);
	let t = "";
	for (let n = 0; t.length < 16; n++) n >= e.length && (crypto.getRandomValues(e), n = 0), e[n] < 248 && (t += hx[e[n] % 62]);
	return t;
}
// src/core/map/versions.ts
var _x = (e) => !!e && typeof e == "object" && !Array.isArray(e), vx = (e) => typeof e == "string" && e.length > 0;
function yx(e) {
	let t = le(e).versions;
	if (!Array.isArray(t) || t.length < 2) return [];
	let n = [], r = /* @__PURE__ */ new Set();
	for (let [i, a] of t.entries()) {
		if (!_x(a) || !vx(a.id) || typeof a.name != "string" || r.has(a.id)) return [];
		if (r.add(a.id), i === 0) n.push({
			id: a.id,
			name: a.name,
			src: ae(e),
			player: se(e),
			first: !0
		});
		else if (vx(a.src)) n.push({
			id: a.id,
			name: a.name,
			src: a.src,
			player: vx(a.playerImage) ? a.playerImage : null,
			first: !1
		});
		else return [];
	}
	return n;
}
function bx(e) {
	let t = yx(e);
	if (!t.length) return null;
	let n = le(e).version;
	return t.find((e) => e.id === n) ?? t[0];
}
var xx = (e) => {
	let t = bx(e);
	return t ? t.src : ae(e);
}, Sx = (e) => {
	let t = bx(e);
	return t ? t.player : se(e);
};
function Cx(e) {
	return _x(le(e).tiles) ? "这一层的底图是瓦片服务，不能加版本" : ae(e) ? null : "这一层还没有底图，先放一张底图";
}
function wx(e, t) {
	let n = e.replace(/^.*[\\/]/, "").replace(/\.[A-Za-z0-9]{1,5}$/, "").split(/[\s_\-.]+/).filter(Boolean).at(-1) ?? "";
	return n && !/^\d+$/.test(n) ? n : `版本 ${t}`;
}
function Tx(e, t, n) {
	let r = t.trim().toLowerCase();
	return yx(e).some((e) => e.id !== n && e.name.trim().toLowerCase() === r);
}
var Ex = (e, t) => {
	let n = _x(e.flags) ? e.flags : {}, r = { ..._x(n["trpg-assistant"]) ? n[D] : {} };
	for (let [e, n] of Object.entries(t)) n === void 0 ? delete r[e] : r[e] = n;
	return {
		...e,
		flags: {
			...n,
			[D]: r
		}
	};
}, Dx = (e) => Array.isArray(le(e).versions) ? le(e).versions.filter(_x) : [], Ox = (e, t, n) => t.trim() ? Tx(e, t, n) ? `${e.name} 已有版本「${t.trim()}」` : null : "名字不能为空";
function kx(e, t) {
	let n = e, r = Cx(n);
	if (r) throw Error(r);
	let i = yx(n), a = t.name.trim(), o = Ox(n, a) ?? (!i.length && a.toLowerCase() === (t.firstName ?? "版本 1").trim().toLowerCase() ? `${n.name} 已有版本「${a}」` : null);
	if (o) throw Error(o);
	let s = gx(), c = i.length ? Dx(n) : [{
		id: gx(),
		name: (t.firstName ?? "版本 1").trim() || "版本 1"
	}], l = {
		id: s,
		name: a,
		src: t.src,
		...t.playerImage ? { playerImage: t.playerImage } : {}
	};
	return {
		level: Ex(e, {
			versions: [...c, l],
			version: s
		}),
		id: s
	};
}
function Ax(e, t, n) {
	let r = e;
	if (!yx(r).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	let i = Ox(r, n, t);
	if (i) throw Error(i);
	return Ex(e, { versions: Dx(r).map((e) => e.id === t ? {
		...e,
		name: n.trim()
	} : e) });
}
function jx(e, t, n) {
	let r = e, i = yx(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	if (i.first) throw Error("第一个版本的底图请用「换底图」");
	return Ex(e, { versions: Dx(r).map((e) => e.id === t ? {
		...e,
		src: n
	} : e) });
}
function Mx(e, t, n) {
	let r = e, i = yx(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	return i.first ? Ex(e, { playerImage: n ?? void 0 }) : Ex(e, { versions: Dx(r).map((e) => {
		if (e.id !== t) return e;
		let { playerImage: r, ...i } = e;
		return n ? {
			...i,
			playerImage: n
		} : i;
	}) });
}
function Nx(e, t) {
	if (!yx(e).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	return Ex(e, { version: t });
}
function Px(e, t) {
	let n = e, r = yx(n), i = r.findIndex((e) => e.id === t);
	if (r.length < 2) throw Error("只有一个版本，不能删");
	if (i < 0) throw Error("这一层没有这个版本");
	let a = r[i], o = Dx(n), s = bx(n), c = o.filter((e) => e.id !== t), l = s.id === t ? (r[i - 1] ?? r[i + 1]).id : s.id, u = e;
	if (a.first) {
		let { src: e, playerImage: t, ...n } = c[0];
		u = {
			...u,
			background: {
				..._x(u.background) ? u.background : {},
				src: e
			}
		}, u = Ex(u, { playerImage: vx(t) ? t : void 0 }), c[0] = n;
	}
	return u = c.length >= 2 ? Ex(u, {
		versions: c,
		version: l
	}) : Ex(u, {
		versions: void 0,
		version: void 0
	}), {
		level: u,
		removed: a,
		fileRefs: [a.src, a.player].filter(vx)
	};
}
// src/core/map/feature-keys.ts
var Fx = (e) => !!e && typeof e == "object" && !Array.isArray(e), Ix = (e) => e.map(([e, t]) => [t, e]);
function Lx(e, t, n) {
	let r = new Set(t);
	return e.map((e) => {
		let t = e;
		for (; !t || r.has(t);) t = n();
		return r.add(t), t;
	});
}
var Rx = /\{@area ([^|}]*)\|([^|}]+)\}/g, zx = /^(Scene\.|\.\.\.)([^.]+)(\.Region\..+)$/, Bx = /* @__PURE__ */ new Set(["coordinates", "geometry"]);
function Vx(e, t, n = !1) {
	let r = new Map(t.filter(([e, t]) => e !== t));
	return r.size ? Zx(e, (e) => r.get(e), n ? () => void 0 : void 0) : e;
}
var Hx = (e, t) => Zx(e, () => void 0, t);
function Ux(e, t) {
	return t.size ? Zx(e, (e) => {
		let n = e.indexOf("/"), r = n > 0 ? t.get(e.slice(0, n)) : void 0;
		return r ? `${r}${e.slice(n)}` : void 0;
	}) : e;
}
var Wx = /^[A-Za-z0-9]{16}$/;
function Gx(e, t) {
	let n = (e) => {
		if (typeof e == "string") return Wx.test(e) ? t.get(e) ?? e : e;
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
function Kx(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of [...e].sort((e, n) => Number(n.source === t) - Number(e.source === t))) n.has(r.was) || n.set(r.was, r.now);
	return new Map([...n].filter(([e, t]) => e !== t));
}
var qx = /@UUID\[(Scene|JournalEntry)\.([A-Za-z0-9]{16})(?=[.\]#])/g, Jx = (e, t) => e.notes.map((e, n) => [`note:${String(e._id)}`, `note:${String(t.notes[n]?._id)}`]);
function Yx(e, t) {
	let n = new Map(t.filter(([e, t]) => e !== t)), r = (e) => {
		if (typeof e == "string") return n.get(e) ?? e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (Fx(e)) {
			let t = null;
			for (let [n, i] of Object.entries(e)) {
				if (Bx.has(n)) continue;
				let a = r(i);
				a !== i && ((t ??= { ...e })[n] = a);
			}
			return t ?? e;
		}
		return e;
	};
	return n.size ? r(e) : e;
}
function Xx(e) {
	let t = [], n = (e) => (n) => {
		t.push({
			key: n,
			where: e
		});
	};
	if (!Fx(e)) return t;
	let { noteLinks: r, relLinks: i, positions: a, ...o } = e;
	return Zx({ noteLinks: r }, n("note")), Zx({ relLinks: i }, n("relation")), Zx({ positions: a }, n("party")), Zx(o, n("text")), t;
}
function Zx(e, t, n) {
	let r = (e) => t(e) ?? e, i = (e) => e.includes("{@area ") ? e.replace(Rx, (e, n, r) => {
		let i = t(r);
		return i === void 0 ? e : `{@area ${n}|${i}}`;
	}) : e, a = (e) => {
		let n = t(`scene:${e}`);
		return n?.startsWith("scene:") ? n.slice(6) : e;
	}, o = (e) => e.includes("@UUID[") ? i(e).replace(qx, (e, n, r) => `@UUID[${n}.${n === "Scene" ? a(r) : t(`note:${r}`)?.replace(/^note:/, "") ?? r}`) : i(e), s = n ?? ((e, t, n) => {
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
		let n = t(f(e) ?? "");
		return n === void 0 ? void 0 : Ee(n);
	}, u = (e) => {
		if (e.includes("|trpg:")) return l(e, c);
		let t = e.startsWith("trpg:") ? ye(e) : null, n = t ? c(t) : void 0;
		return n ? h(n) : e;
	}, d = (e) => {
		let t = zx.exec(e);
		return t ? `${t[1]}${a(t[2])}${t[3]}` : e;
	}, p = (e, n, i) => {
		if (typeof e == "string") return n === "destination" ? d(e) : u(o(e));
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((o, s) => {
				let c = typeof o == "string" ? n === Fb.places ? r(o) : n === "to" && i === "properties" ? a(o) : n === "destinations" ? d(o) : p(o) : p(o);
				c !== o && (t ??= e.slice(), t[s] = c);
			}), t ?? e;
		}
		if (Fx(e) && e.kind === "feature" && typeof e.layer == "string" && typeof e.feature == "string") {
			let n = t(`${e.layer}/${e.feature}`), r = n?.indexOf("/") ?? -1;
			return n && r > 0 ? {
				...e,
				layer: n.slice(0, r),
				feature: n.slice(r + 1)
			} : e;
		}
		if (Fx(e) && e.kind === "embedded" && typeof e.scene == "string" && typeof e.field == "string" && typeof e.id == "string") {
			let t = s(e.scene, e.field, e.id);
			return t ? {
				...e,
				...t
			} : e;
		}
		if (Fx(e) && e.kind === "scene" && typeof e.scene == "string") {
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
		if (Fx(e)) {
			let t = null;
			for (let [r, i] of Object.entries(e)) {
				if (Bx.has(r)) continue;
				let a = p(i, r, n);
				a !== i && (t ??= { ...e }, t[r] = a);
			}
			return t ?? e;
		}
		return e;
	};
	if (!Fx(e)) return e;
	let m = p(e), g = Array.isArray(m.positions) ? m.positions : null;
	return g && g.some((e) => Fx(e) && typeof e.at == "string" && t(e.at) !== void 0) ? {
		...m,
		positions: g.map((e) => Fx(e) && typeof e.at == "string" && t(e.at) !== void 0 ? {
			...e,
			at: t(e.at)
		} : e)
	} : m;
}
// src/core/map/level-move.ts
var Qx = (e) => !!e && typeof e == "object" && !Array.isArray(e), $x = (e) => Qx(e) && typeof e._id == "string" ? e._id : null, eS = (e) => Object.keys(e).filter((t) => t !== "levels" && Array.isArray(e[t]) && e[t].length > 0 && e[t].every((e) => Qx(e) && typeof e._id == "string"));
function tS(e, t) {
	if (!t.length) return e;
	if (typeof e == "string") {
		let n = e;
		for (let [e, r] of t) n.includes(e) && (n = n.split(e).join(r));
		return n;
	}
	return Array.isArray(e) ? e.map((e) => tS(e, t)) : Qx(e) ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, tS(n, t)])) : e;
}
var nS = {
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
}, rS = (e) => nS[e] ?? e;
function iS(e, t, n, r, i = !1, a) {
	if (t === r) throw Error("搬到的图就是它自己");
	let { block: o } = x(e), s = o.scenes.find((e) => $x(e) === t), c = o.scenes.find((e) => $x(e) === r);
	if (!s || !c) throw Error("要搬的图或目标图不存在");
	let l = Array.isArray(s.levels) ? s.levels : [], u = l.find((e) => $x(e) === n);
	if (!u) throw Error("这张图上没有这一层");
	if (l.length <= 1 && !i) throw Error("这张图只有这一层：整张并进别的图用「并入…」，挪位置用改上级或移至其他集");
	let d = Array.isArray(c.levels) ? c.levels : [], f = d.some((e) => $x(e) === n) ? gx() : n, p = [];
	(s.width !== c.width || s.height !== c.height) && s.width && c.width && p.push(`两张图尺寸不同（${String(s.width)}×${String(s.height)} → ${String(c.width)}×${String(c.height)}）：这一层的墙、灯等坐标原样保留，可能对不齐`);
	let m = new Set(d.map((e) => String(e.name ?? ""))), h = (a ?? String(u.name ?? "")).trim() || String(u.name ?? ""), g = h;
	for (let e = 2; m.has(g); e++) g = `${h}（${e}）`;
	let _ = g !== String(u.name ?? "") && m.has(h) ? {
		from: h,
		to: g
	} : null, v = {
		...s,
		levels: l.filter((e) => $x(e) !== n),
		...s.initialLevel === n ? { initialLevel: null } : {}
	}, y = Math.max(0, ...d.map((e) => typeof e.sort == "number" ? e.sort : 0)), b = {
		...c,
		levels: [...d, {
			...u,
			_id: f,
			name: g,
			sort: y + 1
		}]
	}, S = [], C = /* @__PURE__ */ new Set(), w = 0, ee = 0;
	for (let e of eS(s)) {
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
			}), ee++) : (t.push(i), i.level === void 0 && !e.length && w++);
		}
		if (!r.length) continue;
		let i = new Set((c[e] ?? []).map($x));
		if (r.some((e) => i.has($x(e)))) throw Error(`目标图里已经有同编号的${rS(e)}，无法搬过去`);
		for (let n of r) t.some((e) => $x(e) === $x(n)) || C.add(JSON.stringify([e, $x(n)]));
		v[e] = t, b[e] = [...c[e] ?? [], ...r], S.push({
			kind: e,
			label: rS(e),
			n: r.length
		});
	}
	let T = o.scenes.map((e) => $x(e) === t ? v : $x(e) === r ? b : e), E = (e) => Qx(e) && e.scene === t && e.level === n, te = o.layers.filter(E), D = te.reduce((e, t) => e + (Qx(t.data) && Array.isArray(t.data.features) ? t.data.features.length : 0), 0);
	w += o.layers.filter((e) => Qx(e) && e.scene === t && !e.level).length;
	let ne = o.layers.map((e) => E(e) ? {
		...e,
		scene: r,
		level: f
	} : e), re = o.positions.map((e) => E(e) ? {
		...e,
		scene: r,
		level: f
	} : e), ie = [], O = Array.isArray(e?.sources) ? e.sources : [], k = 0, ae = O.map((e) => {
		if (!Qx(e) || !Array.isArray(e.uses)) return e;
		let i = e, a = !1, o = i.uses.map((e) => {
			if (e.as === "notes") return e;
			if (e.scene === t && !e.level) return w++, e;
			if (e.scene !== t || e.level !== n) return e;
			a = !0, k++;
			let o = {
				...e,
				scene: r,
				level: f
			};
			return ie.push([ym(i.id, e), ym(i.id, o)]), o;
		});
		return a ? {
			...i,
			uses: o
		} : e;
	}), oe = {
		...e,
		scenes: T,
		layers: ne,
		positions: re,
		sources: ae
	}, ce = yx(u), ue = {
		versions: Math.max(1, ce.length),
		player: ce.length ? ce.some((e) => !!e.player) : !!se(u),
		georef: le(u).georef != null,
		objects: S,
		layers: te.length,
		features: D,
		positions: o.positions.filter(E).length,
		sources: k,
		keptShared: w,
		keptSplit: ee
	};
	return {
		map: Hx(tS(oe, ie), (e, i, a) => e === t ? i === "levels" ? a === n ? {
			scene: r,
			id: f
		} : void 0 : C.has(JSON.stringify([i, a])) ? {
			scene: r,
			id: a
		} : void 0 : void 0),
		touched: [t, r],
		warnings: p,
		level: f,
		renamed: _,
		facts: ue
	};
}
function aS(e, t, n, r, i = !1, a) {
	try {
		return {
			ok: !0,
			move: iS(e, t, n, r, i, a)
		};
	} catch (e) {
		return {
			ok: !1,
			why: e instanceof Error ? e.message : String(e)
		};
	}
}
var oS = "__split_preview__";
function sS(e, t, n) {
	let { block: r } = x(e), i = r.scenes.find((e) => $x(e) === t);
	if (!i) return {
		ok: !1,
		why: "要拆的图不存在"
	};
	let a = {
		_id: oS,
		name: "",
		levels: [],
		flags: {},
		...i.width ? {
			width: i.width,
			height: i.height
		} : {}
	};
	return aS({
		...e,
		scenes: [...r.scenes, a]
	}, t, n, oS);
}
function cS(e, t, n) {
	let { block: r } = x(e), i = r.scenes.find((e) => $x(e) === t);
	if (!i) throw Error("要并入的图不存在");
	let a = Array.isArray(i.levels) ? i.levels : [];
	if (a.length !== 1) throw Error("只有一层的图才能整张并成另一张图的一层");
	let o = $x(a[0]), s = { ...i };
	for (let e of eS(i)) s[e] = i[e].map((e) => e.level === void 0 && !(Array.isArray(e.levels) && e.levels.length) ? {
		...e,
		levels: [o]
	} : e);
	let c = r.scenes.map((e) => $x(e) === t ? s : e), l = (e) => Qx(e) && e.scene === t && !e.level, u = r.layers.map((e) => l(e) ? {
		...e,
		level: o
	} : e), d = r.positions.map((e) => l(e) ? {
		...e,
		level: o
	} : e), f = [[`scene:${t}`, `scene:${n}`]], p = (Array.isArray(e?.sources) ? e.sources : []).map((e) => {
		if (!Qx(e) || !Array.isArray(e.uses)) return e;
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
			return f.push([ym(r.id, e), ym(r.id, a)]), a;
		});
		return i ? {
			...r,
			uses: a
		} : e;
	});
	return tS({
		...e,
		scenes: c,
		layers: u,
		positions: d,
		sources: p
	}, f);
}
function lS(e, t, n) {
	let { block: r } = x(e), i = r.scenes.find((e) => $x(e) === t);
	if (!i) return "要并入的图不存在";
	if (t === n) return "不能并进自己";
	if (!r.scenes.some((e) => $x(e) === n)) return "目标图不存在";
	if ((Array.isArray(i.levels) ? i.levels.length : 0) !== 1) return "只有一层的图才能并成别的图的一层，可以先把其他层拆出去";
	let a = s(e).view;
	return Kb(a.scenes, t).has(n) ? "不能并进自己的子地图" : null;
}
function uS(e, t, n) {
	let r = lS(e, t, n);
	if (r) throw Error(r);
	let i = s(e).view, a = i.scenes.find((e) => e._id === t), o = Wb(i.scenes).get(t) ?? null, c = o ? i.scenes.find((e) => e._id === o) ?? null : null, { block: l } = x(e), u = l.scenes.find((e) => $x(e) === t), d = $x(u.levels[0]), f = cS(e, t, n), p = Object.fromEntries([
		"relLinks",
		"noteLinks",
		"journal"
	].filter((e) => e in f).map((e) => [e, f[e]])), m = iS({
		...f,
		...Vx(p, [[`scene:${t}`, `scene:${n}`]], !0)
	}, t, d, n, !0, a.name), h = (e) => {
		let t = Qx(e.flags) ? e.flags : {};
		return Qx(t["trpg-assistant"]) ? t[D] : {};
	}, g = h(u), _ = h(l.scenes.find((e) => $x(e) === n)), v = m.map.scenes.map((e) => {
		if (e._id !== n) return e;
		let t = e;
		for (let e of [
			Fb.places,
			Fb.links,
			Fb.lib,
			"images"
		]) {
			let r = Array.isArray(g[e]) ? g[e] : [];
			if (!r.length) continue;
			let i = Array.isArray(_[e]) ? _[e] : [], a = new Set(i.map((e) => JSON.stringify(e)));
			t = nx(t, e, [...i, ...r.filter((e) => !a.has(JSON.stringify(e)) && e !== `scene:${n}`)]);
		}
		let r = u.journal;
		return r && !t.journal ? {
			...t,
			journal: r
		} : t;
	}).map((e) => e._id === t ? nx(e, Fb.places, void 0) : e), y = (e) => {
		let t = sm(e);
		return t?.type === "entity" && H(t.holder) === H(Xp(t.to));
	}, b = Array.isArray(m.map.relLinks) ? { relLinks: m.map.relLinks.filter((e) => !y(e)) } : {}, S = lx({
		...m.map,
		scenes: v,
		...b
	}, t);
	return {
		map: S.map,
		movedUp: S.movedUp,
		newParent: c ? {
			id: c._id,
			name: c.name
		} : null,
		level: m.level,
		warnings: m.warnings,
		renamed: m.renamed,
		facts: m.facts
	};
}
// src/core/map/content/source-split.ts
var dS = (e) => !!e && typeof e == "object" && !Array.isArray(e), fS = (e) => structuredClone(e);
function pS(e, t) {
	return !e.part || !(typeof t.parent == "string" && t.parent !== e.part || t.parent === void 0 && t.kind === "Scene");
}
var mS = (e) => dS(e) && Array.isArray(e.sources) ? e.sources.filter(dS) : [], hS = (e) => mS(e), gS = (e, t) => ({
	...dS(e) ? e : {},
	sources: t
});
function _S(e, t, n) {
	let r = mS(e).find((e) => e.id === t.source);
	return r ? (r.uses ?? []).filter((e) => e.as === "data" && v(e) !== t.use && pS(e, n)) : [];
}
function vS(e, t, n) {
	let r = mS(e), i = r.find((e) => e.id === t.source);
	if (!i) return null;
	let a = [i, ...r.filter((e) => e.parent === i.id)].filter((e) => (e.uses ?? []).some((e) => v(e) === t.use));
	if (!a.length || !(i.uses ?? []).some((e) => v(e) !== t.use)) return null;
	let o = new Map(a.map((e) => [e.id, n()])), s = [], c = [], l = {}, u = {};
	for (let e of a) {
		let n = e.uses.find((e) => v(e) === t.use), r = o.get(e.id);
		s.push([ym(e.id, n), ym(r, n)]), c.push({
			...fS(e),
			id: r,
			uses: [ne(fS(n), (e) => o.get(e))],
			...typeof e.parent == "string" && o.has(e.parent) ? { parent: o.get(e.parent) } : {}
		}), l[e.id] = fS(e.uses), u[e.id] = e.uses.filter((e) => v(e) !== t.use);
	}
	let d = new Set(a.map((e) => e.id)), f = r.flatMap((e) => {
		let t = typeof e.id == "string" ? e.id : "";
		if (!d.has(t)) return [e];
		let n = u[t];
		return n.length ? [{
			...e,
			uses: n
		}] : [];
	}), p = a.filter((e) => !u[e.id].length).map((e) => fS(e)), m = tS(gS(e, [...f, ...c]), s), h = {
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
function yS(e, t, n) {
	if (t.target.type !== "split") throw Error("不是分离这一步");
	let r = t.before, i = t.after, a = t.target.pairs, o = new Set(i.clones.map((e) => e.id));
	if (n === "before") {
		let t = tS(e, a.map(([e, t]) => [t, e])), n = mS(t).filter((e) => !o.has(String(e.id))), i = new Set(n.map((e) => String(e.id)));
		return gS(t, [...n.map((e) => r.uses[String(e.id)] ? {
			...e,
			uses: fS(r.uses[String(e.id)])
		} : e), ...r.dropped.filter((e) => !i.has(e.id)).map((e) => fS(e))]);
	}
	let s = mS(e), c = new Set(s.map((e) => String(e.id)));
	return tS(gS(e, [...s.flatMap((e) => {
		let t = i.uses[String(e.id)];
		return t ? t.length ? [{
			...e,
			uses: fS(t)
		}] : [] : [e];
	}), ...i.clones.filter((e) => !c.has(e.id)).map((e) => fS(e))]), a);
}
function bS(e, t, n, r, i) {
	if (!_S(e, n, r).length) return {
		map: e,
		layerId: t,
		split: null
	};
	let a = vS(e, n, i);
	if (!a) return {
		map: e,
		layerId: t,
		split: null
	};
	let o = xS(e, n.source)?.uses.find((e) => v(e) === n.use), s = o ? t.split(ym(n.source, o)).join(ym(a.source, o)) : t;
	return {
		map: a.map,
		layerId: s,
		split: a
	};
}
var xS = (e, t) => mS(e).find((e) => e.id === t);
function SS(e, t, n, r, i, a) {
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
	for (let n of hS(e)) if (!n.parent) for (let e of n.uses.filter((e) => e.as === "data" && e.scene === t)) {
		let t = Object.keys(n.edits ?? {}).map(he).filter((e) => !!e && i.has(c(n.id, e.item)));
		if (!t.some((e) => {
			let t = hS(s).find((e) => e.id === n.id)?.edits?.[JSON.stringify([e.item, e.id])];
			return !!t && !t.$deleted && "geometry" in t;
		})) continue;
		let r = n.id;
		if ([...new Set(t.map((e) => e.item))].some((t) => _S(s, {
			source: n.id,
			use: v(e)
		}, i.get(c(n.id, t))).length > 0)) {
			let t = vS(s, {
				source: n.id,
				use: v(e)
			}, a);
			t && (s = t.map, o.push(...t.pairs), r = t.source);
		}
		let u = { ...hS(s).find((e) => e.id === r).edits ?? {} };
		for (let e of t) {
			let t = JSON.stringify([e.item, e.id]), n = u[t];
			n && !n.$deleted && dS(n.geometry) && (u[t] = {
				...n,
				geometry: tb(n.geometry, l)
			});
		}
		s = gS(s, mS(s).map((e) => e.id === r ? {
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
var CS = (e, t) => {
	let n = (e) => e.replace(/[\s_]+/g, " ").trim().toLowerCase();
	return !!n(e) && n(e) === n(t);
}, wS = (e, t) => CS(e, t) || CS(e.replace(/\.[^.]+$/, ""), t), TS = (e) => !!e && typeof e == "object" && !Array.isArray(e), ES = (e, t = 0) => typeof e == "number" && Number.isFinite(e) ? e : t, DS = 64;
function OS(e, t, n, r) {
	if (!t) return e;
	let i = t * Math.PI / 180, a = Math.cos(i), o = Math.sin(i);
	return e.map(([e, t]) => [n + (e - n) * a - (t - r) * o, r + (e - n) * o + (t - r) * a]);
}
function kS(e) {
	if (!TS(e) || !TS(e.shape)) return null;
	let t = e.shape, n = ES(e.x), r = ES(e.y), i = ES(e.rotation), a = ES(e.fillType) !== 0, o = String(t.type), s = ES(t.width), c = ES(t.height);
	if (o === "r" || o === "e" || o === "c") {
		if (o === "c" && (s = c = ES(t.radius) * 2), !(s > 0) || !(c > 0)) return null;
		let e = n + s / 2, a = r + c / 2;
		return {
			type: "Polygon",
			coordinates: [OS(o === "r" ? [
				[n, r],
				[n + s, r],
				[n + s, r + c],
				[n, r + c],
				[n, r]
			] : Array.from({ length: 65 }, (t, n) => {
				let r = n % DS / DS * Math.PI * 2;
				return [e + s / 2 * Math.cos(r), a + c / 2 * Math.sin(r)];
			}), i, e, a)]
		};
	}
	if (o === "p" || o === "f") {
		let e = Array.isArray(t.points) ? t.points.filter((e) => typeof e == "number" && Number.isFinite(e)) : [];
		if (e.length < 4) return null;
		let o = [];
		for (let t = 0; t + 1 < e.length; t += 2) o.push([e[t], e[t + 1]]);
		let l = o.map((e) => e[0]), u = o.map((e) => e[1]), d = s > 0 ? s : Math.max(...l) - Math.min(...l), f = c > 0 ? c : Math.max(...u) - Math.min(...u), p = OS(o.map(([e, t]) => [n + e, r + t]), i, n + d / 2, r + f / 2);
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
var AS = (e, t) => e.reduce((e, n) => Math.abs(n - t) < Math.abs(e - t) ? n : e, e[0]);
function jS(e) {
	if (!TS(e)) return;
	let t = {}, n = ES(e.fillType) !== 0, r = ES(e.strokeAlpha, 1), i = ES(e.strokeWidth, 8), a = typeof e.fillColor == "string" ? e.fillColor : null, o = typeof e.strokeColor == "string" ? e.strokeColor : null, s = n && a ? a : o ?? a;
	return s && /^#[0-9a-f]{6}$/i.test(s) && (t.color = s), t.fillOpacity = n ? AS(by, ES(e.fillAlpha, .5)) : 0, t.strokeWidth = i <= 3 ? vy[0] : i <= 8 ? vy[1] : vy[2], (i <= 0 || r <= 0) && (t.borderStyle = "none"), t;
}
function MS(e) {
	return !TS(e) || typeof e.text != "string" || !e.text.trim() ? null : {
		text: e.text,
		size: ES(e.fontSize, 48),
		color: typeof e.textColor == "string" ? e.textColor : null
	};
}
var NS = { "fvtt-drawing": {
	geometry: kS,
	style: jS,
	text: MS
} }, PS = "秘密，限知下看不到", FS = {
	r: "矩形",
	e: "椭圆",
	c: "圆",
	p: "多边形",
	f: "手绘线"
}, IS = {
	0: "无填充",
	1: "纯色填充",
	2: "图案填充"
}, LS = (e) => `${Math.round(e * 100)}%`;
function RS(e) {
	if (!TS(e) || !TS(e.shape) || typeof e.shape.type != "string") return null;
	let t = [], n = MS(e);
	t.push({
		key: "shape",
		label: "形状",
		text: n ? `文字框（${FS[e.shape.type] ?? e.shape.type}）` : FS[e.shape.type] ?? `未知（${e.shape.type}）`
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
	let r = ES(e.strokeWidth, 8), i = typeof e.strokeColor == "string" ? e.strokeColor : null;
	t.push({
		key: "stroke",
		label: "线",
		text: r <= 0 ? "无线" : `${i ?? "默认色"} · ${r} 像素 · 不透明度 ${LS(ES(e.strokeAlpha, 1))}`
	});
	let a = ES(e.fillType);
	return t.push({
		key: "fill",
		label: "填充",
		text: a === 0 ? IS[0] : `${IS[a] ?? `类型 ${a}`} · ${typeof e.fillColor == "string" ? e.fillColor : "默认色"} · 不透明度 ${LS(ES(e.fillAlpha, .5))}`
	}), typeof e.sort == "number" && t.push({
		key: "sort",
		label: "叠放",
		text: `层序值 ${e.sort}（越大越靠上）`
	}), e.hidden === !0 && t.push({
		key: "hidden",
		label: "状态",
		text: PS
	}), t;
}
// src/core/map/content/folder-source.ts
var zS = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function BS(e) {
	let t = e.groups || e.table ? null : S(e.own, e.name), n = e.groups ? "作者设定：作者自己的分组" : e.table ? "作者设定：作者写的分类" : t ? `自动选的：${t}` : void 0, r = n ? { auto: n } : {};
	if (e.groups && (e.chosen === void 0 || e.chosen === e.table)) {
		let t = Fm(e.groups), n = e.groups[0].slice(0, t), i = [...new Set(e.groups.flatMap((e) => e.length > t ? [e[t]] : []))];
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
		let e = zS(t[i]);
		if (e === null) continue;
		let n = a.get(e);
		n ? n.push(t) : a.set(e, [t]);
	}
	let o = {};
	for (let [t, n] of a) {
		let r = S(n, e.name);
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
var VS = (e) => !!e && typeof e == "object" && !Array.isArray(e), HS = (e) => VS(e) && VS(e.properties) ? e.properties : {};
function US(e) {
	return e.map((e) => {
		let t = HS(e.value);
		return Array.isArray(t._path) ? t._path.map(String) : typeof t.group == "string" && t.group ? t.group.split(" / ") : [];
	});
}
function WS(e, t) {
	let n = VS(e) ? e.folders : null;
	if (!VS(n) || !Array.isArray(n.children)) return null;
	let r = [
		[],
		[],
		[]
	], i = (e, t) => {
		for (let n of e) if (VS(n)) {
			if (n.type === "folder") i(Array.isArray(n.children) ? n.children : [], [...t, String((VS(n.meta) ? n.meta.name : "") || "没名字的文件夹")]);
			else {
				let e = HS(n)["@geometry-type"];
				r[e === "groundoverlay" ? 1 : e === "networklink" ? 2 : 0].push({
					v: n,
					path: t
				});
			}
		}
	};
	i(n.children, []);
	let a = r.flat();
	return a.length !== t.length || a.some((e, n) => (e.v.id ?? null) !== (t[n].value?.id ?? null) || HS(e.v).name !== HS(t[n].value).name) ? null : a.map((e) => e.path);
}
function GS(e, t, n) {
	let r = e.detail.paintedByBase === !0 ? US(n) : WS(t, n);
	return r && new Set(r.map((e) => e.join("\0"))).size > 1 ? r : null;
}
// src/core/map/content/own-content.ts
var KS = (e) => !!e && typeof e == "object" && !Array.isArray(e), qS = (e) => typeof e == "string" ? !!e.trim() : KS(e) ? Object.keys(e).length > 0 : !1, JS = [
	"description",
	"desc",
	"summary",
	"notes",
	"text"
], YS = [
	"_style",
	"_iconUrl",
	"color",
	"stroke",
	"fill",
	"marker-color",
	"style",
	"styleUrl"
];
function XS(e) {
	let t = e.properties;
	return e.name !== null && e.name !== e.layer || e.extra?.length || qS(e.note) || KS(t.libRef) ? !0 : JS.some((e) => qS(t[e])) || YS.some((e) => qS(t[e]));
}
// src/core/map/content/table-coords.ts
var ZS = [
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
function QS(e) {
	let t = e.coordType === "pixel" || e.coordType === "lnglat" || e.coordType === "latlng" ? e.coordType : null;
	return typeof e.xCol == "string" && e.xCol && typeof e.yCol == "string" && e.yCol && t ? {
		x: e.xCol,
		y: e.yCol,
		type: t
	} : null;
}
function $S(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e != "string") return null;
	let t = e.trim();
	if (!t || !/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
	let n = Number(t);
	return Number.isFinite(n) ? n : null;
}
function eC(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e, r = $S(n[t.x]), i = $S(n[t.y]);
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
function tC(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "string") {
		let n = Nf(e);
		if (n) t.add(n);
		else for (let n of Mf(e)) t.add(n);
	} else if (Array.isArray(e)) for (let n of e) tC(n, t);
	else if (e && typeof e == "object") {
		let n = e;
		typeof n.$asset == "string" && t.add(n.$asset);
		for (let e of Object.values(n)) tC(e, t);
	}
	return t;
}
function nC(e, t = /* @__PURE__ */ new Set()) {
	if (Array.isArray(e)) {
		for (let n of e) nC(n, t);
		return t;
	}
	if (!e || typeof e != "object") return t;
	let n = e;
	typeof n.hash == "string" && typeof n.path == "string" && Nf(n.asset) === n.hash && t.add(n.hash);
	for (let n of Object.values(e)) n && typeof n == "object" && nC(n, t);
	return t;
}
// src/core/map/content/views.ts
var rC = "src.", iC = (e, t, n) => `${rC}${e}.${encodeURIComponent(t)}.${encodeURIComponent(n)}`;
function aC(e) {
	if (!e.startsWith(rC)) return null;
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
var oC = "drawn";
function sC(e) {
	let { layers: t, problems: n } = Iy(e), r = A(e) && Array.isArray(e.layers) ? e.layers : [], i = new Map(r.filter(A).map((e) => [String(e.id), e])), a = new Map((A(e) && Array.isArray(e.scenes) ? e.scenes : []).filter(A).map((e) => [String(e._id), e])), o = [], s = [];
	for (let e of t) {
		let t = i.get(e.id) ?? {}, n = A(t.spatial) ? t.spatial : {}, r = {
			...typeof n.nearby == "boolean" ? { nearby: n.nearby } : {},
			...typeof n.chain == "boolean" ? { chain: n.chain } : {}
		}, c = {
			nearby: r.nearby ?? !0,
			chain: r.chain ?? e.kind === "region",
			...Object.keys(r).length ? { set: r } : {}
		}, l = e.source?.kind === oC ? { type: "drawn" } : {
			type: "legacy",
			original: cC(e, a.get(e.scene))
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
function cC(e, t) {
	let n = t && A(t.flags) && A(t.flags["trpg-assistant"]) ? t.flags["trpg-assistant"] : {};
	return tC([e.source, e.source?.kind === "qgis" ? n.source : void 0]).size ? "has" : e.source ? "none" : "unknown";
}
function lC(e, t, n) {
	let r = c(e, t.key, n).name;
	if (r !== void 0) return r || void 0;
	let i = A(t.detail.naming) ? t.detail.naming : null;
	return i && typeof i.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(i.by)) ? i.field : void 0;
}
var uC = (e) => typeof e.detail.visible != "boolean" || e.detail.visible, dC = (e, t, n) => c(e, t.key, n).visible ?? uC(t);
function fC(e) {
	if (typeof e.detail.crs == "string") return e.detail.crs;
	let t = Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields[0] : void 0, n = A(t) && A(t.coordinateSystem) ? t.coordinateSystem : null;
	return n && typeof n.wkt == "string" ? n.wkt : void 0;
}
function pC(e, t, n) {
	let r = t.detail, i = A(r.iconStyles) ? r.iconStyles : void 0, a = A(r.iconInline) ? r.iconInline : void 0, o = Array.isArray(r.iconPath) ? r.iconPath.filter((e) => typeof e == "string") : void 0, s = A(n) && Array.isArray(n.pack) ? n.pack : null, c = s ? s.map((e) => A(e) && typeof e.name == "string" ? e.name : "").filter((e) => _C.test(e)) : void 0, l = /\.kmz$/i.test(e.entry) ? e.files.find((t) => t.path === e.entry)?.asset : void 0;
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
var mC = [
	"#5B4B3E",
	"#8A3529",
	"#3E6B48",
	"#3A5A78",
	"#A6752B",
	"#6B4C7A"
];
function hC(e, t) {
	let n = t.detail.category;
	if (!A(n) || typeof n.field != "string" || !Array.isArray(n.list)) return null;
	let r = n.list.filter(A), i = {};
	for (let t of r) if (typeof t.icon == "string" && t.icon) {
		let n = e.files.find((e) => wS(e.name, t.icon));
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
			color: typeof e.color == "string" && e.color ? e.color : n.spread === !0 ? mC[t % mC.length] : "",
			order: typeof e.order == "number" ? e.order : t,
			...typeof e.symbol == "string" && e.symbol ? {
				symbol: e.symbol,
				...typeof e.symbolColor == "string" ? { symbolColor: e.symbolColor } : {}
			} : {}
		}))
	};
}
function gC(e, t) {
	let n = A(e.detail.naming) ? e.detail.naming : null, r = n && typeof n.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(n.by)) ? n.field : void 0, i = A(e.detail.iconStyles) || A(e.detail.iconInline) ? "kml" : Array.isArray(e.detail.iconPath) ? "path" : void 0;
	return r || i || t ? {
		...r ? { name: r } : {},
		...i ? { icon: i } : {},
		...t ? { category: t } : {}
	} : null;
}
var _C = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i, vC = /* @__PURE__ */ new Set([
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon",
	"GeometryCollection"
]);
function yC(e, t) {
	if (!A(e) || !Array.isArray(t) || t.length !== 2) return null;
	let n = e[String(t[0])], r = e[String(t[1])];
	return typeof n == "number" && typeof r == "number" ? {
		type: "Point",
		coordinates: [n, r]
	} : null;
}
function bC(e, t, n = !1) {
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
var xC = (e, t) => {
	let n = t ? A(e) && typeof e.x == "number" && typeof e.y == "number" ? {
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
function SC(e, t, n = 0, r = 0, i = t) {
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
function CC(e) {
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
		let t = n(e.geometries, (e) => CC(e));
		return t === e.geometries ? e : {
			...e,
			geometries: t
		};
	}
	return e;
}
function wC(e, t, n) {
	let r = e.value;
	if (n && A(r)) {
		let e = r.type === "Feature" && A(r.properties), i = e ? r.properties : r;
		if (!e || !A(r.geometry) || Array.isArray(t?.detail.coordColumns)) return {
			geometry: eC(i, n),
			properties: i
		};
	}
	let i = t ? yC(r, t.detail.pointFields) : null;
	if (i) return {
		geometry: i,
		properties: r
	};
	let a = t && typeof t.detail.geometryFrom == "string" ? NS[t.detail.geometryFrom] : void 0;
	if (a) {
		let e = a.style?.(r), t = a.text?.(r), n = {
			...e && A(r) && r._style === void 0 ? { _style: e } : {},
			...t && A(r) ? { _text: {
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
	return A(r) && r.type === "Feature" ? {
		geometry: A(r.geometry) && vC.has(String(r.geometry.type)) ? r.geometry : null,
		properties: A(r.properties) ? r.properties : {}
	} : {
		geometry: null,
		properties: A(r) ? r : {}
	};
}
function TC(e, t, n, r, i = []) {
	let a = c(e, t.key, r).label, o = n.includes(t.key), s = t.detail.paintedByBase === !0 && i.length ? US(i) : null;
	return s ? {
		name: a ?? s[0][Fm(s) - 1] ?? e.name,
		fixedName: o
	} : {
		name: a ?? (o ? e.name : typeof t.detail.display == "string" ? t.detail.display : t.name),
		fixedName: o
	};
}
function EC(e, t) {
	let n = aC(t), r = n ? e.find((e) => e.id === n.source) : void 0;
	return r ? (r.uses.find((e) => iC(r.id, v(e), n.item) === t) ?? r.uses[0])?.scene ?? null : null;
}
var DC = (e, t) => Object.keys(e.edits ?? {}).map(he).filter((e) => !!e && e.item === t).map((e) => e.id);
function OC(e, t, n = [], r = () => null, i = () => void 0, a = (e, t) => t) {
	let o = [];
	if (e.parent) return o;
	let s = e.edits ?? {}, l = [...t.items].filter((e) => e.what === "thing" && Ce(e)).map((e, t) => ({
		it: e,
		i: t
	})).sort((e, t) => (e.it.detail.treeOrder ?? 1e9 + e.i) - (t.it.detail.treeOrder ?? 1e9 + t.i)).map((e) => e.it);
	for (let u of e.uses) {
		if (u.as !== "data" || !u.scene) continue;
		let d = v(u), f = new Set(l.map((e) => typeof e.detail.parent == "string" ? e.detail.parent : "").filter(Boolean));
		for (let p of l) {
			if (!pS(u, {
				parent: p.detail.parent,
				kind: p.kind
			})) continue;
			let l = !u.part && f.size > 1 && (Array.isArray(p.detail.pointFields) || typeof p.detail.geometryFrom == "string") ? {
				...p,
				detail: Object.fromEntries(Object.entries(p.detail).filter(([e]) => ![
					"pointFields",
					"geometryFrom",
					"geometryFields",
					"coords"
				].includes(e)))
			} : p, m = l.kind === "mapRegions" && A(l.detail.naming) && l.detail.naming.field === "area" ? {
				...l,
				detail: {
					...l.detail,
					naming: {
						...l.detail.naming,
						field: "name"
					}
				}
			} : l, h = c(e, m.key, d);
			if (h.removed || typeof m.detail.drawnBy == "string") continue;
			let g = A(m.detail.pixelFrame) && typeof m.detail.pixelFrame.width == "number" && typeof m.detail.pixelFrame.height == "number" ? {
				width: m.detail.pixelFrame.width,
				height: m.detail.pixelFrame.height
			} : null, _ = r(u.scene), v = m.detail.coords === "pixel" && (Array.isArray(m.detail.pointFields) || typeof m.detail.geometryFrom == "string"), y = g ? bC(g, _, m.detail.frameFill === !0) : v ? xC(m.detail.origin, _) : { k: 1 }, b = "k" in y ? y.k : 1, x = "dx" in y ? y.dx ?? 0 : 0, S = "dy" in y ? y.dy ?? 0 : 0, C = "ky" in y ? y.ky ?? b : b, w = m.detail.coords === "pixel" && u.place?.source === "user-range" ? u.place : null;
			w && (x -= b * w.c / w.a, b /= w.a, S -= C * w.f / w.e, C /= w.e);
			let ee = "problem" in y ? [y.problem] : [], T = QS(h), E = 0, te = 0, D = [], ne = t.objects.get(m.key), ie = ne ?? t.pins?.get(m.key) ?? [], O = [], k = lC(e, m, d), ae = typeof m.detail.hiddenField == "string" ? m.detail.hiddenField : null, oe = [], se = hC(e, m), ce = ne ? GS(m, t.root, ie) : null, le = !!ce && (h.category === void 0 || h.category === se?.field), ue = !1;
			for (let [t, n] of ie.entries()) {
				let r = n.extra?.flatMap((t) => a(e, t) ?? []), o = s[xe(m.key, n.id)], c = wC(n, m, T);
				if (T && (E++, c.geometry ? te++ : D.push(n.id)), m.kind === "mapRegions" && !c.properties.name) {
					let t = i(e, c.properties.libRef);
					t && (c = {
						...c,
						properties: {
							...c.properties,
							name: t
						}
					});
				}
				c = {
					geometry: ee.length ? null : CC(SC(c.geometry, b, x, S, C)),
					properties: c.properties
				}, c = {
					...c,
					properties: re(m.detail.naming, c.properties)
				};
				let l = c.properties.note;
				if (l !== void 0) {
					let { note: e, ...t } = c.properties;
					c = {
						...c,
						properties: t
					};
				}
				if (oe.push(c.properties), o?.$deleted) continue;
				let u = k ? c.properties[k] : null, d = !XS({
					name: typeof u == "string" && u.trim() || typeof u == "number" ? String(u) : null,
					layer: m.name,
					properties: c.properties,
					note: l,
					extra: n.extra
				});
				if (o) {
					let e = ke(c);
					Ae(e, o), c = e;
				}
				let f = c.properties.note;
				typeof l == "string" && Array.isArray(f) && f.includes(l) && (c = {
					...c,
					properties: {
						...c.properties,
						note: f.filter((e) => e !== l)
					}
				}), c.geometry && (ue = !0);
				let p = typeof m.detail.levelField == "string" && A(n.value) && Array.isArray(n.value[m.detail.levelField]) ? n.value[m.detail.levelField].filter((e) => typeof e == "string") : [], h = ae !== null && c.properties[ae] === !0;
				O.push({
					id: n.id,
					geometry: c.geometry,
					...p.length ? { levels: p } : {},
					...h ? { gm: !0 } : {},
					...d ? { bare: !0 } : {},
					...le ? { folder: ce[t] } : {},
					properties: c.properties,
					...r?.length ? { extra: r } : {},
					...l === void 0 ? {} : { authorNote: l },
					...o ? { edited: { geometry: "geometry" in o } } : {},
					...o && A(o.properties) ? { was: oe.at(-1) } : {}
				});
			}
			let de = Te(m), fe = de === !0 || ue ? "yes" : de === !1 || ne && !ue ? "no" : "unknown", pe = pC(e, m, t.root), me = fC(m), { name: he, fixedName: ge } = TC(e, m, n, d, ie), _e = BS({
				own: ne ? oe : [],
				name: k,
				chosen: h.category,
				groups: ce,
				table: se?.field
			}), ve = !!h.style?.color || m.detail.paintedByBase === !0, ye = le || !se ? _e.kinds.length && (le || h.category === void 0) ? {
				icons: {},
				list: _e.kinds.map((e, t) => ({
					...e,
					color: ve ? "" : mC[t % mC.length],
					order: t
				}))
			} : null : _e.column === se.field ? se : null, be = gC(m, _e.auto), Se = A(m.detail.target) ? m.detail : null, Ce = {
				...h.nearby === void 0 ? {} : { nearby: h.nearby },
				...h.chain === void 0 ? {} : { chain: h.chain }
			};
			o.push({
				id: iC(e.id, d, m.key),
				scene: u.scene,
				...u.level ? { level: u.level } : {},
				name: he,
				space: T ? T.type === "pixel" ? "px" : "lnglat" : (h.coords ?? (m.detail.coords === "pixel" ? "pixel" : void 0)) === "pixel" ? "px" : "lnglat",
				fields: {
					...k ? { name: k } : {},
					..._e.column ? { category: _e.column } : {},
					...h.icon === void 0 ? {} : { icon: h.icon }
				},
				style: {
					...ye ? {
						categories: ye.list,
						...Object.keys(ye.icons).length ? { categoryIcons: ye.icons } : {}
					} : {},
					...h.style ?? {}
				},
				source: {
					kind: e.reader,
					key: `${e.id}/${m.key}`,
					label: e.name
				},
				...ae ? { secretField: ae } : {},
				features: O,
				...ne ? {} : { pending: !0 },
				count: typeof m.count == "number" ? m.count : ne ? ne.length : null,
				loaded: ne ? "all" : ie.length ? "some" : "none",
				visible: dC(e, m, d),
				origin: {
					type: "source",
					source: e.id,
					item: m.key
				},
				caps: {
					coords: !0,
					geojson: !1,
					original: e.files.length ? "has" : "none"
				},
				spatial: {
					nearby: h.nearby ?? (uC(m) && fe !== "no"),
					chain: h.chain ?? (uC(m) && (ne ? ob(O) : fe !== "no")),
					...Object.keys(Ce).length ? { set: Ce } : {}
				},
				meta: {
					reader: e.reader,
					readerKind: m.kind,
					originalName: m.name,
					fixedName: ge,
					...Array.isArray(m.detail.group) ? { group: m.detail.group } : {},
					...typeof m.detail.treeOrder == "number" ? { order: m.detail.treeOrder } : {},
					...typeof m.detail.exclusive == "string" ? { exclusive: m.detail.exclusive } : {},
					...m.detail.fields === void 0 ? m.detail.propertyKeys === void 0 ? {} : { fields: m.detail.propertyKeys } : { fields: m.detail.fields },
					deps: Se && typeof Se.file == "string" ? [Se.file] : [e.entry, ...e.deps],
					geometry: fe,
					...m.detail.paintedByBase === !0 ? { paintedByBase: !0 } : {},
					...Array.isArray(m.detail.records) ? { records: m.detail.records } : {},
					problems: [...m.problems ?? [], ...ee],
					...pe ? { icons: pe } : {},
					...h.name !== void 0 || h.category !== void 0 || h.icon !== void 0 ? { fieldSet: {
						...h.name === void 0 ? {} : { name: h.name },
						...h.category === void 0 ? {} : { category: h.category },
						...h.icon === void 0 ? {} : { icon: h.icon }
					} } : {},
					..._e.plan ? { folders: _e.plan } : {},
					...be ? { author: be } : {},
					...h.xCol !== void 0 || h.yCol !== void 0 || h.coordType !== void 0 ? { coordSet: {
						...h.xCol === void 0 ? {} : { x: h.xCol },
						...h.yCol === void 0 ? {} : { y: h.yCol },
						...h.coordType === void 0 ? {} : { type: h.coordType }
					} } : {},
					...Array.isArray(m.detail.coordColumns) ? { coordColumns: m.detail.coordColumns } : {},
					...T ? { coordStat: {
						rows: E,
						ok: te,
						bad: D
					} } : {}
				},
				...me ? { crs: me } : {}
			});
		}
	}
	return o;
}
// src/core/map/content/write.ts
var kC = "$edit";
function AC(e, t) {
	let n = (A(e) && Array.isArray(e.sources) ? e.sources : []).find((e) => A(e) && e.id === t);
	if (!n) throw Error(`找不到来源：${t}`);
	return n.edits ?? {};
}
function jC(e, t, n, r, i) {
	return ue(e, t, (e) => {
		let t = { ...e.edits ?? {} };
		for (let e of r) {
			let r = xe(n, e), a = i(t[r] ? ke(t[r]) : void 0);
			a && Object.keys(a).length ? t[r] = a : delete t[r];
		}
		let { edits: a, ...o } = e;
		return Object.keys(t).length ? {
			...o,
			edits: t
		} : o;
	});
}
function MC(e, t, n, r) {
	let i = aC(t);
	return i ? jC(e, i.source, i.item, n, (e) => {
		let t = e ?? {};
		if (t.$deleted) return t;
		let n = A(t.properties) ? { ...t.properties } : {};
		for (let [e, t] of Object.entries(r)) delete n[e], delete n[`-=${e}`], t === void 0 ? n[`-=${e}`] = null : (A(t) && (n[`-=${e}`] = null), n[e] = ke(t));
		return {
			...t,
			properties: n
		};
	}) : bb(e, t, n, r);
}
function NC(e, t, n) {
	let r = aC(t);
	return r ? jC(e, r.source, r.item, n, (e) => ({
		...e ?? {},
		[fe]: !0
	})) : kb(e, t, n);
}
function PC(e, t, n, r, i) {
	let a = aC(t);
	return a ? jC(e, a.source, a.item, [n], (e) => ({
		...e ?? {},
		geometry: ke(r)
	})) : wb(e, t, n, r, i);
}
function FC(e, t, n) {
	let r = aC(t);
	return r ? jC(e, r.source, r.item, [n], (e) => {
		if (!e) return null;
		let { geometry: t, ...n } = e;
		return n;
	}) : Tb(e, t, n);
}
var IC = /* @__PURE__ */ new Set([
	"note",
	"images",
	...Object.values(Fb)
]);
function LC(e, t, n) {
	let r = aC(t);
	if (!r) throw Error("这是手画或旧版导入的内容，没有原来的样子可以恢复");
	return jC(e, r.source, r.item, [n], (e) => {
		let t = Object.entries(e && A(e.properties) ? e.properties : {}).filter(([e]) => IC.has(e));
		return t.length ? { properties: Object.fromEntries(t) } : null;
	});
}
function RC(e, t, n) {
	let r = aC(t);
	if (!r) return Eb(e, t, n);
	let i = AC(e, r.source)[xe(r.item, n)];
	return { [kC]: i ? ke(i) : null };
}
function zC(e, t, n, r, i) {
	let a = aC(t);
	if (!a) return Ob(e, t, n, r, i);
	let o = r && A(r[kC]) ? r[kC] : null;
	return jC(e, a.source, a.item, [n], () => o ? ke(o) : null);
}
var BC = (e) => {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = aC(r);
		e ? t.push(e) : n.add(r);
	}
	return {
		sources: t,
		legacy: n
	};
};
function VC(e, t, n) {
	if (!t.size) return e;
	let r = Array.isArray(e.layers) ? e.layers : [], i = 0, a = r.map((e) => !A(e) || !t.has(String(e.id)) ? e : (i++, n({ ...e })));
	if (i !== t.size) throw Error("有图层找不到，没有改");
	return {
		...e,
		layers: a
	};
}
var HC = (e) => ({ ...A(e) ? e : {} });
function UC(e, t) {
	let { sources: n, legacy: r } = BC([t]);
	return VC(n.length ? p(e, n, { removed: !0 }) : HC(e), r, (e) => ({
		...e,
		removed: !0
	}));
}
function WC(e, t) {
	let { sources: n, legacy: r } = BC([t]);
	return VC(n.length ? p(e, n, { removed: void 0 }) : HC(e), r, (e) => {
		let { removed: t, ...n } = e;
		return n;
	});
}
function GC(e, t) {
	let { sources: n, legacy: r } = BC([t]);
	if (n.length) return p(e, n, {
		removed: !0,
		purged: !0
	});
	let i = HC(e), a = Array.isArray(i.layers) ? i.layers : [];
	if (!a.some((e) => A(e) && r.has(String(e.id)))) throw Error("有图层找不到，没有改");
	return {
		...i,
		layers: a.filter((e) => !(A(e) && r.has(String(e.id))))
	};
}
function KC(e, t, n) {
	let r = aC(t);
	if (!r) return _b(e, t, n);
	if (n.level !== void 0) throw Error("新来源的子层挂在哪一层由来源的用途定，不在图层上改");
	return p(e, [r], {
		...n.name === void 0 ? {} : { label: n.name },
		...n.style === void 0 ? {} : { style: n.style }
	});
}
function qC(e, t, n) {
	let { sources: r, legacy: i } = BC(t);
	if (i.size && ("coords" in n || "xCol" in n || "yCol" in n || "coordType" in n)) throw Error("旧图层的坐标在导入时已经定了，这里只改新来源的");
	return VC(r.length ? p(e, r, n) : HC(e), i, (e) => {
		let t = A(e.spatial) ? { ...e.spatial } : {};
		for (let e of ["nearby", "chain"]) e in n && (n[e] === void 0 ? delete t[e] : t[e] = n[e]);
		let r = A(e.fields) ? { ...e.fields } : {};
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
function JC(e, t, n, r, i) {
	let a = r ?? "name";
	return MC(r ? e : qC(e, [t], { name: a }), t, [n], { [a]: i });
}
function YC(e, t, n) {
	let r = aC(t);
	if (!r) return [];
	let i = AC(e, r.source)[xe(r.item, n)];
	return !i || i.$deleted || !A(i.properties) ? [] : [...new Set(Object.keys(i.properties).map((e) => e.startsWith("-=") ? e.slice(2) : e))];
}
function XC(e, t, n, r) {
	let i = aC(t);
	if (!i) throw Error("这份数据是旧版导入或手画的，没有记原来的值，不能重置");
	return jC(e, i.source, i.item, [n], (e) => {
		if (!e) return null;
		let t = A(e.properties) ? { ...e.properties } : {};
		delete t[r], delete t[`-=${r}`];
		let { properties: n, ...i } = e;
		return Object.keys(t).length ? {
			...i,
			properties: t
		} : i;
	});
}
// src/core/map/rel-edit.ts
var ZC = (e) => !!e && typeof e == "object" && !Array.isArray(e), QC = (e) => Array.isArray(e) ? e : [], $C = (e, t) => JSON.stringify(e) === JSON.stringify(t), ew = (e) => e.kind === "url" ? `url:${e.url}` : e.kind === "asset" ? `asset:${e.src}` : e.kind === "ext" ? e.ext : H(e), tw = (e, t) => JSON.stringify([H(e), ew(t)].sort()), nw = (e) => {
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
}, rw = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? `${e.layer}/${e.feature}` : e.kind === "ext" ? e.ext : "", iw = (e) => e.kind === "feature" || e.kind === "scene";
function aw(e, t, n) {
	if (t === "relatedPlaces") {
		let t = typeof n == "string" ? nw(n) : null;
		return t ? {
			holder: e,
			type: "entity",
			to: t
		} : null;
	}
	if (!ZC(n)) return null;
	if (t === "links") {
		let { url: t, title: r, id: i, ...a } = n;
		return sm({
			holder: e,
			type: "url",
			url: t,
			title: r,
			id: i,
			...a
		});
	}
	let { src: r, title: i } = n;
	return sm({
		holder: e,
		type: "asset",
		src: r,
		use: "reference",
		name: i
	});
}
var ow = (e) => e.type === "entity" ? e.to : e.type === "url" ? {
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
function sw(e, t, n) {
	let r = H(n), i = [], a = (e, t) => {
		let n = ow(e), a = H(e.holder) === r, o = !a && e.type === "entity" && H(Xp(e.to)) === r;
		(a || o) && i.push({
			row: e,
			where: t,
			pair: tw(e.holder, n),
			rel: {
				a: e.holder,
				to: n,
				other: a ? n : e.holder,
				here: a || e.type !== "entity" ? null : Yp(e.to),
				at: i.length,
				...e.say ? { say: e.say } : {},
				...e.secret ? { secret: !0 } : {}
			}
		});
	}, o = (e, n) => {
		let r = t.props(e);
		if (r) for (let t of n) for (let n of QC(r[t])) {
			let r = aw(e, t, n);
			r && a(r, {
				native: e,
				field: t,
				value: n
			});
		}
	};
	iw(n) && o(n, [
		"relatedPlaces",
		"links",
		"images"
	]);
	for (let e of t.from(n)) H(e) !== r && o(e, ["relatedPlaces"]);
	return QC(e.relLinks).forEach((e, t) => {
		let n = sm(e);
		n && a(n, { index: t });
	}), i;
}
function cw(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { rel: i, pair: a } of sw(e, t, n)) {
		let e = r.get(a);
		e ? (!e.say && i.say && (e.say = i.say), i.secret && (e.secret = !0)) : r.set(a, i);
	}
	return [...r.values()];
}
var lw = (e) => QC(e).filter((e) => typeof e == "string" && !!e), uw = [
	"relatedPlaces",
	"links",
	"images",
	"libRefs"
], dw = (e) => ZC(e) && uw.some((t) => QC(e[t]).length > 0);
function fw(e) {
	let t = [];
	for (let n of QC(e.scenes)) ZC(n) && ZC(n.flags) && dw(n.flags["trpg-assistant"]) && t.push({
		holder: {
			kind: "scene",
			scene: String(n._id)
		},
		scene: String(n._id),
		props: n.flags[D]
	});
	for (let n of QC(e.layers)) if (ZC(n) && ZC(n.data)) for (let e of QC(n.data.features)) ZC(e) && dw(e.properties) && t.push({
		holder: {
			kind: "feature",
			layer: String(n.id),
			feature: String(e.id)
		},
		scene: String(n.scene),
		props: e.properties
	});
	for (let n of QC(e.sources)) if (ZC(n) && ZC(n.edits)) for (let [e, r] of Object.entries(n.edits)) {
		let i = ZC(r) && !r.$deleted && dw(r.properties) ? he(e) : null;
		if (i) for (let e of QC(n.uses)) ZC(e) && e.as === "data" && typeof e.scene == "string" && t.push({
			holder: {
				kind: "feature",
				layer: iC(String(n.id), v(e), i.item),
				feature: i.id
			},
			scene: e.scene,
			props: r.properties
		});
	}
	let n = new Map(t.map((e) => [H(e.holder), e])), r = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of new Set(lw(e.props.relatedPlaces))) {
		let n = r.get(t);
		n ? n.push(e.holder) : r.set(t, [e.holder]);
	}
	return {
		rows: t,
		byKey: n,
		back: r
	};
}
var pw = null;
function mw(e) {
	return pw && pw.scenes === e.scenes && pw.layers === e.layers && pw.sources === e.sources || (pw = {
		scenes: e.scenes,
		layers: e.layers,
		sources: e.sources,
		made: fw(e)
	}), pw.made;
}
function hw(e) {
	let t = () => {
		let t = e();
		return mw(ZC(t) ? t : {});
	};
	return {
		props: (e) => t().byKey.get(H(e))?.props ?? null,
		from: (e) => t().back.get(rw(e)) ?? []
	};
}
function gw(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let { row: r, pair: i } of sw(e, hw(() => e), t)) {
		let e = n.get(i), t = e?.say || r.say;
		n.set(i, {
			...e ?? r,
			...t ? { say: t } : {},
			...e?.secret || r.secret ? { secret: !0 } : {}
		});
	}
	return [...n.values()];
}
var _w = (e, t) => QC(e.scenes).find((e) => ZC(e) && e._id === t) ?? null, vw = (e, t) => t.kind === "feature" ? RC(e, t.layer, t.feature) : t.kind === "scene" ? _w(e, t.scene)?.flags : null, yw = (e, t, n) => ({
	...e,
	scenes: QC(e.scenes).map((e) => ZC(e) && e._id === t ? n(e) : e)
}), bw = (e, t, n, r) => t.kind === "feature" ? MC(e, t.layer, [t.feature], { [n]: r }) : t.kind === "scene" ? yw(e, t.scene, (e) => nx(e, n, r)) : e, xw = (e, t, n) => t.kind === "feature" ? zC(e, t.layer, t.feature, n) : t.kind === "scene" ? yw(e, t.scene, (e) => ({
	...e,
	flags: n
})) : e, Sw = (e, t) => {
	if (t !== void 0) return {
		...e,
		relLinks: t
	};
	let { relLinks: n, ...r } = e;
	return r;
};
function Cw(e, t, n, r) {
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
				before: vw(i, n),
				after: null
			},
			fields: {}
		};
		for (let t of new Set(e.map((e) => e.field))) {
			let a = e.filter((e) => e.field === t), s = QC(r[t]).filter((e) => !a.some((t) => t.value === e || $C(t.value, e))), c = s.length ? s : void 0;
			o.fields[t] = {
				before: r[t],
				after: c
			}, i = bw(i, n, t, c);
		}
		o.raw.after = vw(i, n), a.push(o);
	}
	let s = r && r !== e.relLinks ? {
		before: e.relLinks,
		after: r
	} : null;
	return {
		map: s ? Sw(i, r) : i,
		rel: s,
		cells: a
	};
}
var ww = (e, t, n, r) => {
	let i = ew(r);
	return sw(e, t, n).filter((e) => ew(e.rel.other) === i);
};
function Tw(e, t, n, r) {
	let i = new Set(sw(e, t, n).map((e) => e.pair)), a = [];
	for (let e of r) {
		let t = tw(n, e), r = e.kind === "url" || e.kind === "asset" ? null : Xp(e);
		if (i.has(t) || r && H(r) === H(n)) continue;
		let o = sm(e.kind === "url" ? {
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
	return Cw(e, t, [], a.length ? [...QC(e.relLinks), ...a] : null);
}
function Ew(e, t, n, r, i) {
	let a = ww(e, t, n, r);
	if (!a.length) throw Error("这一条关联已经不在了");
	let o = [...QC(e.relLinks)], s = /* @__PURE__ */ new Set(), c = [], l = !1;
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
	return Cw(e, t, c, l ? o.filter((e, t) => !s.has(t)) : null);
}
function Dw(e, t, n, r, i) {
	let a = sw(e, t, n), o = a.filter((e) => ew(e.rel.other) === ew(r));
	if (!o.length) throw Error("这一条关联已经不在了");
	if (ew(r) === ew(i)) return {
		map: e,
		rel: null,
		cells: []
	};
	if (i.kind === "url" || i.kind === "asset" || i.kind === "ext") throw Error("不能换成这个");
	if (H(Xp(i)) === H(n)) throw Error("不能关联自己");
	let s = [...QC(e.relLinks)], c = /* @__PURE__ */ new Set(), l = [], u = (e) => "index" in e.where ? s[e.where.index] : e.row, d = (e) => {
		if (e.row.type !== "entity") throw Error("不能换成这个");
		if (H(e.row.holder) === H(n)) return {
			...u(e),
			to: i
		};
		if (!Yp(i)) return {
			...u(e),
			holder: i
		};
		if (Yp(e.row.to)) throw Error("这一条指着这里的某一层楼，对方就只能是整张地图，换一个再试");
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
			pair: tw(t.holder, t.to)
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
	return Cw(e, t, l, s.filter((e, t) => !c.has(t)));
}
function Ow(e, t, n, r, i = []) {
	let a = ww(e, t, n, r), o = new Set(a.flatMap((e) => "index" in e.where ? [e.where.index] : [])), s = iw(n) ? i.map((e) => ({ where: {
		native: n,
		field: "libRefs",
		value: e
	} })) : [];
	return Cw(e, t, [...a, ...s], o.size ? QC(e.relLinks).filter((e, t) => !o.has(t)) : null);
}
function kw(e, t, n) {
	if ($C(e, t)) return n;
	let r = QC(n).map((e) => JSON.stringify(e)), i = QC(t).map((e) => JSON.stringify(e)).filter((e) => !r.includes(e)), a = new Set(QC(t).map((e) => JSON.stringify(e))), o = QC(e).filter((e) => !i.includes(JSON.stringify(e)));
	return QC(n).forEach((e, t) => {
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
function Aw(e, t) {
	let n = t.rel ? Sw(e, kw(e.relLinks, t.rel.after, t.rel.before)) : e;
	for (let e of t.cells) {
		let t = vw(n, e.holder);
		if (t === void 0 || e.holder.kind === "scene" && !_w(n, e.holder.scene)) continue;
		if ($C(t, e.raw.after)) {
			n = xw(n, e.holder, e.raw.before);
			continue;
		}
		let r = e.holder.kind === "scene" ? t[D] : null;
		for (let [i, a] of Object.entries(e.fields)) {
			let o = e.holder.kind === "scene" ? ZC(r) ? r[i] : void 0 : jw(t, i);
			n = bw(n, e.holder, i, kw(o, a.after, a.before));
		}
	}
	return n;
}
function jw(e, t) {
	if (ZC(e)) {
		if (ZC(e.properties)) return e.properties[t];
		for (let n of Object.values(e)) if (ZC(n) && ZC(n.properties)) return n.properties[t];
	}
}
function Mw(e) {
	let t = bm(e);
	return (n) => {
		if (n.kind === "scene") return !!_w(e, n.scene);
		if (n.kind === "embedded") return QC(_w(e, n.scene)?.[n.field]).some((e) => ZC(e) && e._id === n.id);
		if (n.kind !== "feature") return n.kind !== "ext";
		let r = aC(n.layer);
		if (Sm(n.layer) ? !QC(e.sources).some((e) => ZC(e) && e.id === r?.source && QC(e.uses).some((e) => ZC(e) && e.as === "table")) : !t(n.layer)) return !1;
		if (!r) {
			let t = QC(e.layers).find((e) => ZC(e) && e.id === n.layer)?.data;
			return ZC(t) && QC(t.features).some((e) => ZC(e) && String(e.id) === n.feature);
		}
		let i = QC(e.sources).find((e) => ZC(e) && e.id === r.source);
		return i && ZC(i.view) && c(i, r.item, r.use).purged ? !1 : !Object.entries(ZC(i?.edits) ? i.edits : {}).some(([e, t]) => {
			let i = he(e);
			return !!i && i.item === r.item && i.id === n.feature && ZC(t) && !!t.$deleted;
		});
	};
}
function Nw(e, t) {
	let n = hw(() => e), r = (e) => t(Xp(e)), i = [];
	for (let { holder: t, props: n } of mw(e).rows) for (let e of new Set(lw(n.relatedPlaces))) {
		let n = nw(e);
		n && r(n) && i.push({ where: {
			native: t,
			field: "relatedPlaces",
			value: e
		} });
	}
	let a = QC(e.relLinks), o = a.filter((e) => {
		let t = sm(e);
		return !t || !(r(t.holder) || t.type === "entity" && r(t.to));
	});
	return Cw(e, n, i, o.length < a.length ? o : null);
}
function Pw(e, t) {
	let n = (e) => t(Xp(e)), r = /* @__PURE__ */ new Set(), i = (e) => {
		e?.type === "entity" && (n(e.holder) || n(e.to)) && r.add(tw(e.holder, e.to));
	};
	for (let { holder: t, props: n } of mw(e).rows) for (let e of lw(n.relatedPlaces)) i(aw(t, "relatedPlaces", e));
	for (let t of QC(e.relLinks)) i(sm(t));
	return r.size;
}
var Fw = (e, t) => t === e.relLinks ? e : Sw(e, t);
function Iw(e, t, n, r) {
	if (!ZC(e) || !ZC(t)) return [];
	let i = r.filter((e) => {
		let r = RC(t, n, e);
		return !r || JSON.stringify(r).includes("$deleted");
	});
	if (!i.length) return [];
	let a = Mw(e), o = Mw(t);
	return i.map((e) => ({
		kind: "feature",
		layer: n,
		feature: e
	})).filter((e) => a(e) && !o(e));
}
function Lw(e, t, n) {
	let r = (e) => {
		if (e.kind !== "feature") return null;
		let t = n.get(`${e.layer}/${e.feature}`);
		return t ? nw(t) : null;
	}, i = [], a = /* @__PURE__ */ new Set(), o = (e) => {
		let t = tw(e.holder, ow(e));
		a.has(t) || (a.add(t), i.push(e));
	};
	for (let t of QC(e.relLinks)) {
		let e = sm(t);
		if (!e) continue;
		let n = r(e.holder), i = e.type === "entity" ? r(e.to) : null;
		(n || i) && o({
			...e,
			holder: n ?? e.holder,
			...e.type === "entity" ? { to: i ?? e.to } : {}
		});
	}
	for (let [e, i] of n) {
		let n = nw(e), a = nw(i);
		if (n && a) for (let e of t.from(n)) r(e) || o({
			holder: a,
			type: "entity",
			to: e
		});
	}
	return i;
}
// src/core/map/cut.ts
var Rw = (e) => !!e && typeof e == "object" && !Array.isArray(e), zw = (e) => Array.isArray(e) ? e : [], Bw = (e, t) => JSON.stringify(e) === JSON.stringify(t), Vw = (e) => zw(e.sources).flatMap((e) => Rw(e) && typeof e.id == "string" ? [{
	id: e.id,
	uses: zw(e.uses).filter(Rw),
	edits: Object.fromEntries(Object.entries(Rw(e.edits) ? e.edits : {}).filter((e) => Rw(e[1])))
}] : []);
function Hw(e, t, n = []) {
	let r = Mw(e), i = Mw(t), a = new Set(n.map(H)), o = new Set(n.flatMap((e) => e.kind === "actor" ? [e.actor] : [])), s = /* @__PURE__ */ new Map();
	return (e) => {
		let t = H(e), n = s.get(t);
		if (n !== void 0) return n;
		let c = a.has(t) || e.kind === "item" && o.has(e.actor) || (e.kind === "scene" || e.kind === "embedded" || e.kind === "feature") && r(e) && !i(e);
		return s.set(t, c), c;
	};
}
function Uw(e) {
	let t = [], n = (e, n, r = null) => {
		for (let i of kp(n)) t.push({
			note: i,
			page: typeof r == "string" && r ? r : null,
			holder: e
		});
	};
	for (let t of zw(e.scenes)) if (Rw(t)) {
		n({
			kind: "scene",
			scene: String(t._id)
		}, t.journal, t.journalEntryPage);
		for (let e of zw(t.notes)) Rw(e) && n({
			kind: "embedded",
			scene: String(t._id),
			field: "notes",
			id: String(e._id)
		}, e.entryId, e.pageId);
	}
	for (let t of zw(e.layers)) if (Rw(t) && Rw(t.data)) for (let e of zw(t.data.features)) Rw(e) && Rw(e.properties) && n({
		kind: "feature",
		layer: String(t.id),
		feature: String(e.id)
	}, e.properties.note);
	for (let t of Vw(e)) for (let [e, r] of Object.entries(t.edits)) {
		let i = !r.$deleted && Rw(r.properties) && kp(r.properties.note).length ? he(e) : null;
		if (i) for (let e of t.uses) (e.as === "data" || e.as === "table") && n({
			kind: "feature",
			layer: iC(t.id, v(e), i.item),
			feature: i.id
		}, r.properties.note);
	}
	for (let n of im(e.noteLinks)) t.push({
		note: n.note,
		page: n.page ?? null,
		holder: n.holder
	});
	return t;
}
function Ww(e, t) {
	let n = Uw(e), r = Mw(e), i = n.filter((e) => t(e.holder)), a = new Set(i.filter((e) => !e.page).map((e) => e.note)), o = new Map(zw(e.journal).flatMap((e) => Rw(e) ? [[String(e._id), e]] : [])), s = /* @__PURE__ */ new Map();
	for (let { note: e, page: c } of i) {
		let i = o.get(e), l = c && !a.has(e) ? c : null, u = `${e}/${l ?? ""}`;
		if (!i || s.has(u)) continue;
		let d = l ? zw(i.pages).find((e) => Rw(e) && e._id === l) : void 0;
		(!l || d) && s.set(u, {
			note: e,
			page: l,
			name: String(d?.name || i.name || ""),
			elsewhere: n.some((n) => n.note === e && (!l || !n.page || n.page === l) && !t(n.holder) && r(n.holder))
		});
	}
	return [...s.values()];
}
function Gw(e, t) {
	let n = e, r = [];
	for (let i of Vw(e)) for (let [e, a] of Object.entries(i.edits)) {
		let o = a.$deleted && Rw(a.properties) && ("note" in a.properties || "relatedPlaces" in a.properties) ? he(e) : null, s = o && i.uses.map((e) => ({
			kind: "feature",
			layer: iC(i.id, v(e), o.item),
			feature: o.id
		})).find(t);
		if (!o || s?.kind !== "feature") continue;
		let { note: c, relatedPlaces: l, ...u } = a.properties, { properties: d, ...f } = a, p = RC(n, s.layer, o.id);
		n = zC(n, s.layer, o.id, {
			...p,
			$edit: {
				...f,
				...Object.keys(u).length ? { properties: u } : {}
			}
		}), r.push({
			holder: s,
			raw: {
				before: p,
				after: RC(n, s.layer, o.id)
			},
			fields: {}
		});
	}
	return {
		map: n,
		cells: r
	};
}
function Kw(e, t, n, r = {}) {
	let i = Gw(t, n), a = Nw(i.map, n), o = zw(a.map.noteLinks), s = o.filter((e) => {
		let t = im([e])[0];
		return !t || !n(Xp(t.holder));
	}), c = s.length < o.length ? {
		...a.map,
		noteLinks: s
	} : a.map, l = [];
	if (r.withNotes) {
		let t = /* @__PURE__ */ new Map();
		for (let r of Ww(e, n)) r.elsewhere || t.set(r.note, r.page ? (t.get(r.note) ?? /* @__PURE__ */ new Set()).add(r.page) : null);
		let r = zw(c.journal).flatMap((e, n) => {
			let r = Rw(e) ? String(e._id) : "";
			if (!t.has(r)) return [e];
			let i = t.get(r), a = i ? zw(e.pages).filter((e) => !(Rw(e) && i.has(String(e._id)))) : [], o = a.length ? {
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
function qw(e, t, n) {
	let r = (e) => n === "before" ? e : {
		...e,
		before: e.after,
		after: e.before
	}, i = Aw(e, {
		rel: t.rel && r(t.rel),
		cells: t.cells.map((e) => ({
			...e,
			raw: r(e.raw),
			fields: Object.fromEntries(Object.entries(e.fields).map(([e, t]) => [e, r(t)]))
		}))
	});
	if (t.links && (i = {
		...i,
		noteLinks: kw(i.noteLinks, r(t.links).after, r(t.links).before) ?? []
	}), !t.notes.length) return i;
	let a = [...zw(i.journal)];
	for (let e of t.notes) {
		let { before: t, after: n } = r(e), i = a.findIndex((t) => Rw(t) && t._id === e.id);
		if (i < 0) t && a.splice(Math.min(e.at, a.length), 0, t);
		else if (!t) a.splice(i, 1);
		else if (Bw(a[i], n)) a[i] = t;
		else {
			let e = new Set(zw(n?.pages).map((e) => String(e._id))), r = new Set(zw(t.pages).map((e) => String(e._id))), o = a[i], s = zw(o.pages).filter((t) => !e.has(String(t._id)) || r.has(String(t._id)));
			a[i] = {
				...o,
				pages: [...s, ...zw(t.pages).filter((t) => !e.has(String(t._id)) && !s.some((e) => e._id === t._id))]
			};
		}
	}
	return {
		...i,
		journal: a
	};
}
var Jw = (e, t) => {
	let n = new Set(Vw(t).map((e) => e.id));
	return new Set(Vw(e).map((e) => e.id).filter((e) => !n.has(e)));
}, Yw = (e) => Rw(e.flags) && Rw(e.flags["trpg-assistant"]) ? e.flags[D].entries : void 0;
function Xw(e, t) {
	if (!t.size) return e;
	let n = e;
	zw(e.journal).some((e) => Rw(e) && zw(e.pages).some((e) => Rw(e) && De(Yw(e)).some((e) => t.has(e.source)))) && (n = {
		...n,
		journal: zw(e.journal).map((e) => {
			if (!Rw(e)) return e;
			let n = zw(e.pages).map((e) => {
				let n = Rw(e) ? Yw(e) : void 0, r = ge(n, t);
				return r === n ? e : {
					...e,
					flags: {
						...e.flags,
						[D]: {
							...e.flags[D],
							entries: r
						}
					}
				};
			});
			return n.some((t, n) => t !== zw(e.pages)[n]) ? {
				...e,
				pages: n
			} : e;
		})
	});
	let r = zw(e.sources).map((e) => {
		if (!Rw(e) || !Rw(e.view)) return e;
		let n = null;
		for (let r of Object.keys(e.view)) {
			let i = de(e, r), a = i.filter((e) => !t.has(e.to.source));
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
	return r.some((t, n) => t !== zw(e.sources)[n]) ? {
		...n,
		sources: r
	} : n;
}
function Zw(e, t, n = {}) {
	let r = Rw(e) ? e : {};
	return Xw(Kw(r, t, Hw(r, t), n).map, Jw(r, t));
}
function Qw(e, t, n = []) {
	let r = Rw(e) ? e : {}, i = Rw(t) ? t : {}, a = Hw(r, i, n), o = Jw(r, i);
	return {
		rels: Pw(r, a),
		notes: Ww(r, a),
		sources: [...o],
		tableNotes: zw(r.journal).flatMap((e) => Rw(e) ? zw(e.pages).flatMap((t) => Rw(t) && De(Yw(t)).some((e) => o.has(e.source)) ? [{
			note: String(e._id),
			name: String(t.name || e.name || ""),
			page: String(t._id)
		}] : []) : [])
	};
}
// src/core/map/atlas.ts
var $w = (e) => !!e && typeof e == "object" && !Array.isArray(e), eT = (e) => $w(e) && typeof e._id == "string" ? e._id : null, tT = (e, t) => ({
	...$w(e) ? e : {},
	...t
}), nT = (e) => e.folders.filter((e) => e.type === "Scene");
function rT(e, t = "manual") {
	let n = nT(e).filter((e) => !e.folder), r = (e, t) => e.name.localeCompare(t.name, "zh-Hans-CN");
	return [...n].sort(t === "name" ? r : (e, t) => (e.sort ?? 0) - (t.sort ?? 0) || r(e, t));
}
function iT(e, t) {
	if (!t) return null;
	let n = new Map(nT(e).map((e) => [e._id, e])), r = /* @__PURE__ */ new Set(), i = n.get(t);
	for (; i;) {
		if (r.has(i._id)) return null;
		if (r.add(i._id), !i.folder) return i._id;
		i = n.get(i.folder);
	}
	return null;
}
var aT = (e, t) => iT(e, t.folder);
function oT(e, t) {
	return e.scenes.filter((n) => aT(e, n) === t);
}
function sT(e, t) {
	return new Set(nT(e).filter((n) => iT(e, n._id) === t).map((e) => e._id));
}
function cT(e, t) {
	let n = new Map(e.filter((e) => e.type === "Scene").map((e) => [eT(e), e])), r = /* @__PURE__ */ new Set();
	for (let e of t) for (let t = e; typeof t == "string" && n.has(t) && !r.has(t); t = n.get(t).folder) r.add(t);
	return e.filter((e) => r.has(eT(e) ?? ""));
}
function lT(e, t) {
	let { block: n } = x(e);
	if (n.folders.some((e) => eT(e) === t._id)) throw Error(`地图集编号重复：${String(t._id)}`);
	return tT(e, { folders: [...n.folders, t] });
}
function uT(e, t) {
	let { block: n } = x(e), r = !1, i = n.folders.map((e) => eT(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图集：${String(t._id)}`);
	return tT(e, { folders: i });
}
function dT(e, t) {
	let { block: n } = x(e), r = [];
	return {
		map: tT(e, { scenes: n.scenes.map((e) => {
			let n = eT(e);
			if (!n || !$w(e)) return e;
			let i = t(e, n);
			return i ? (r.push(n), i) : e;
		}) }),
		changed: r
	};
}
function fT(e, t, n, r) {
	let i = s(e).view, a = i.scenes.find((e) => e._id === t);
	if (!a) throw Error(`找不到地图：${t}`);
	if (!rT(i).some((e) => e._id === n)) throw Error("目标地图集不存在");
	let o = oT(i, aT(i, a)), c = Wb(o), l = c.get(t) ?? null, u = r ? Kb(o, t) : /* @__PURE__ */ new Set(), d = oT(i, n), f = Wb(d), p = Math.max(0, ...d.filter((e) => (f.get(e._id) ?? null) === null).map((e) => e.sort ?? 0)) + 100;
	return dT(e, (e, i) => i === t ? nx({
		...e,
		folder: n,
		sort: p
	}, "parent", void 0) : u.has(i) ? {
		...e,
		folder: n
	} : !r && c.get(i) === t ? nx(e, "parent", l ?? void 0) : null);
}
function pT(e, t) {
	let n = rT(e).find((e) => e._id === t);
	if (!n) return null;
	let r = oT(e, t), i = new Set(r.map((e) => e._id));
	return {
		atlas: n,
		scenes: r,
		clearsPositions: e.positions.filter((e) => i.has(e.scene)).map((e) => e.who)
	};
}
function mT(e, t, n, r = {}) {
	let i = s(e).view;
	if (!rT(i).some((e) => e._id === t)) throw Error("找不到这个地图集");
	if (n !== null && (n === t || !rT(i).some((e) => e._id === n))) throw Error("要转去的地图集不存在");
	let a = sT(i, t), o = new Set(oT(i, t).map((e) => e._id)), { block: c } = x(e), l = c.folders.filter((e) => {
		let t = eT(e);
		return !t || !a.has(t);
	});
	if (n !== null) return dT(tT(e, { folders: l }), (e, t) => o.has(t) ? {
		...e,
		folder: n
	} : null);
	let u = tT(e, {
		folders: l,
		scenes: c.scenes.filter((e) => {
			let t = eT(e);
			return !t || !o.has(t);
		}),
		positions: c.positions.filter((e) => !($w(e) && typeof e.scene == "string" && o.has(e.scene))),
		layers: c.layers.filter((e) => !($w(e) && typeof e.scene == "string" && o.has(e.scene)))
	});
	for (let e of o) u = Se(u, e);
	return {
		map: Zw(e, u, r),
		changed: []
	};
}
function hT(e, t) {
	if (!$w(e) || !Array.isArray(e.scenes) || !e.scenes.filter((e) => $w(e) && !e.folder).length) return e;
	let n = Array.isArray(e.folders) ? e.folders : [], r = String(t._id), i = n.some((e) => eT(e) === r);
	return {
		...e,
		folders: i ? n : [...n, t],
		scenes: e.scenes.map((e) => $w(e) && !e.folder ? {
			...e,
			folder: r
		} : e)
	};
}
// src/core/migrate.ts
var gT = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function _T(e, t) {
	let n = gT(e[t]) ? e[t] : null, r = n && gT(n.kernel) ? n.kernel : null;
	if (!n || !r) return e;
	let i = Array.isArray(r.actors) ? r.actors : [], a = r.legacy === !0, o = i.map((e) => {
		if (!gT(e)) return e;
		let t = e.state;
		return !gT(t) || !(Array.isArray(t.items) || Array.isArray(t.effects) || Array.isArray(t.actor)) ? e : (a = !0, {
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
function vT(e, t) {
	let n = gT(e[t]) ? e[t] : null, r = n && gT(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => gT(e) ? {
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
function yT(e, t) {
	let n = gT(e[t]) ? e[t] : null, r = n && gT(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => {
		if (!gT(e) || !gT(e.state) || !Array.isArray(e.refs)) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.refs) gT(n) && typeof n.itemId == "string" && typeof n.kind == "string" && typeof n.hash == "string" && t.set(n.itemId, `ref:${n.kind}|${n.hash}`);
		if (!t.size) return e;
		let n = e.state, r = gT(n.items) ? n.items : {}, i = {};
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
function bT(e, t) {
	let n = e[t];
	if (!gT(n) || !gT(n.map)) return e;
	let r = hT(n.map, d(b, w));
	if (r === n.map) return e;
	let i = {
		...n,
		map: r
	}, a = t === "data" && typeof e.savedHash == "string" && e.savedHash === Df(n);
	return {
		...e,
		[t]: i,
		...a ? { savedHash: Df(i) } : {}
	};
}
var xT = {
	workspace: {
		4: (e) => e,
		5: (e) => _T(e, "data"),
		6: (e) => vT(e, "data"),
		7: (e) => yT(e, "data"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => bT(e, "data"),
		12: (e) => e,
		13: (e) => e,
		14: (e) => e,
		15: (e) => e
	},
	save: {
		4: (e) => e,
		5: (e) => _T(e, "snapshot"),
		6: (e) => vT(e, "snapshot"),
		7: (e) => yT(e, "snapshot"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => bT(e, "snapshot"),
		12: (e) => e,
		13: (e) => e,
		14: (e) => e,
		15: (e) => e
	}
}, ST = "这个存档由更新版本的扩展创建，请先更新扩展";
function CT(e, t, n = {}) {
	let r = n.current ?? Kd[e], i = n.migrations ?? xT[e], a = Number(t.schemaVersion);
	if (!Number.isInteger(a) || a < 0) throw new T("E_BAD_VERSION", "文件内容损坏：缺少有效的版本号");
	if (a > r) throw new T("E_NEWER_DATA", ST, {
		kind: e,
		version: a,
		current: r
	});
	if (!n.migrations && a < 4) throw new T("E_OLD_DATA", "这是旧版扩展的存档（旧扩展包格式），新版不再读取", {
		kind: e,
		version: a
	});
	let o = t;
	for (; a < r;) {
		let t = i[a];
		if (!t) throw new T("E_BAD_VERSION", `无法升级版本 ${a} 的数据`, {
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
function wT(e) {
	return Df(e);
}
function TT(e) {
	return e.savedHash !== wT(e.data);
}
function ET(e, t) {
	return t.reduce((t, n) => ({
		...t,
		...n(e)
	}), {
		partyNames: [],
		partyCount: 0
	});
}
function DT(e) {
	let t = e.trim();
	if (t.length < 1 || t.length > 40) throw new T("E_BAD_NAME", "存档名需要 1–40 个字");
	return t;
}
function OT(e, t, n = (e) => ` ${e}`) {
	if (!t.has(e)) return e;
	for (let r = 2;; r++) {
		let i = `${e}${n(r)}`;
		if (!t.has(i)) return i;
	}
}
function kT(e) {
	return CT("save", e);
}
function AT(e) {
	return CT("workspace", e);
}
function jT(e, t) {
	return t.updatedAt - e.updatedAt || t.createdAt - e.createdAt || e.id.localeCompare(t.id);
}
// src/rules/kernel/people-roster.ts
var MT = [
	"party",
	"npc",
	"enemy"
], NT = {
	party: "队伍",
	npc: "NPC",
	enemy: "敌人"
}, PT = (e) => MT.includes(e), FT = (e, t) => PT(e.category) ? e.category : t === "character" || t === null ? "party" : "npc";
async function IT(e, t) {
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
	}])), c = await e.saves.check(t), l = n.actors.map((e) => zT(e, s.get(e.id), c.missing.filter((t) => t.actorId === e.id).map((e) => e.ref.label ?? e.ref.hash)));
	return {
		rows: l,
		difficulty: await BT(e, t, l, a)
	};
}
function LT(e) {
	return e.map((e) => zT(e, void 0, []));
}
function RT(e) {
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
function zT(e, t, n) {
	let r = t?.live, i = r?.system ?? {}, a = (t) => t ? e.refs.find((e) => e.itemId === t.id)?.label ?? t.name : null, o = r?.type ?? (typeof e.doc?.type == "string" ? e.doc.type : null), s = r ? RT(i) : [], c = Number(i.attributes?.hd?.max ?? 0), l = r?.items?.find((e) => typeof e.spellDc == "number" && e.spellDc > 0)?.spellDc ?? null, u = !!i.attributes?.spellcasting || s.length > 0, d = l ?? (u && typeof i.attributes?.spell?.dc == "number" && i.attributes.spell.dc > 0 ? i.attributes.spell.dc : null);
	return {
		id: e.id,
		name: r?.name ?? e.name,
		img: r?.img ?? (typeof e.doc?.img == "string" ? e.doc.img : null),
		type: o,
		loaded: !!r,
		adjustments: e.adjustments,
		category: FT(e.adjustments, o),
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
async function BT(e, t, n, r) {
	let i = n.filter((e) => e.loaded && e.adjustments.trashed !== !0), a = i.filter((e) => e.category === "enemy").map((e) => e.id);
	if (!a.length) return null;
	let o = i.filter((e) => e.category === "party").map((e) => e.id), s = await e.call(t, "difficulty", o, a);
	if (s.status !== "complete") throw Error(`算遭遇难度失败：${s.error ?? s.status}`);
	return (await r.show(s.result)).value;
}
var VT = (e, t) => {
	if (t.doc) return t.off?.length ? {
		...t,
		base: t.doc
	} : {
		...t,
		base: t.doc,
		state: bf.shape.state.parse(void 0),
		off: []
	};
	let n = e.bases?.[t.id];
	return n ? {
		...t,
		base: n
	} : t;
};
async function HT(e, t, n) {
	let r = await e.saves.read(t);
	if (!r) return [];
	let i = n ? new Set(n) : null, a = i ? r.actors.filter((e) => i.has(e.id)) : r.actors;
	if (!a.length) return [];
	let { session: o } = await e.runtime.session(t), s = new Set(await o.call("presentActorIds")), c = a.filter((e) => !s.has(e.id) && !e.legacy), l = c.length ? await e.runtime.rebuildMany(t, c.map((e) => VT(r, e)), void 0, o) : [], u = new Map(c.map((e, t) => [e.id, l[t]]));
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
var UT = typeof window < "u", WT, GT = (e) => WT = e, KT = Symbol();
function qT(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var JT = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function YT(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function XT(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		tE(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function ZT(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function QT(e) {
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
var $T = typeof navigator == "object" ? navigator : { userAgent: "" }, eE = /Macintosh/.test($T.userAgent) && /AppleWebKit/.test($T.userAgent) && !/Safari/.test($T.userAgent), tE = UT ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !eE ? nE : "msSaveOrOpenBlob" in $T ? rE : iE : () => {};
function nE(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? QT(r) : ZT(r.href) ? XT(e, t, n) : (r.target = "_blank", QT(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		QT(r);
	}, 0));
}
function rE(e, t = "download", n) {
	if (typeof e == "string") {
		if (ZT(e)) XT(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				QT(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(YT(e, n), t);
}
function iE(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return XT(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(JT.HTMLElement)) || "safari" in JT, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || eE) && typeof FileReader < "u") {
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
var { assign: aE } = Object;
function oE() {
	let e = zt(!0), t = e.run(() => /* @__PURE__ */ L({})), n = [], r = [], i = pr({
		install(e) {
			GT(i), i._a = e, e.provide(KT, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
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
var sE = () => {};
function cE(e, t, n, r = sE) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && Bt() && Vt(i), i;
}
function lE(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var uE = (e) => e(), dE = Symbol(), fE = Symbol();
function pE(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (qT(i) && qT(r) && Object.hasOwn(e, n) && !/* @__PURE__ */ gr(r) && !/* @__PURE__ */ lr(r)) {
			e[n] = pE(i, r);
			let t = (/* @__PURE__ */ I(e))[n];
			/* @__PURE__ */ gr(t) && /* @__PURE__ */ dr(t) && br(t);
		} else e[n] = r;
	}
	return e;
}
var mE = Symbol();
function hE(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, mE);
}
var { assign: gE } = Object;
function _E(e) {
	return !!(/* @__PURE__ */ gr(e) && e.effect);
}
function vE(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), gE(/* @__PURE__ */ Dr(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = pr(B(() => {
			GT(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = yE(e, l, t, n, r, !0), c;
}
function yE(e, t, n = {}, r, i, a) {
	let o, s = gE({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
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
		}) : (pE(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		oi().then(() => {
			h === i && (l = !0);
		}), u = !0, lE(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			gE(e, t);
		});
	} : sE;
	function v() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let y = (t, n = "") => {
		if (dE in t) return t[fE] = n, t;
		let i = function() {
			GT(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			lE(f, {
				args: n,
				name: i[fE],
				store: b,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : b, n);
			} catch (e) {
				throw lE(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (lE(a, e), e)).catch((e) => (lE(o, e), Promise.reject(e))) : (lE(a, l), l);
		};
		return i[dE] = !0, i[fE] = n, i;
	}, b = /* @__PURE__ */ ir({
		_p: r,
		$id: e,
		$onAction: cE.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return sE;
			let i = cE(d, t, n.detached, () => a()), a = o.run(() => Li(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, gE({}, c, n)));
			return i;
		},
		$dispose: v
	});
	r._s.set(e, b);
	let x = (r._a && r._a.runWithContext || uE)(() => r._e.run(() => (o = zt()).run(() => t({ action: y }))));
	for (let t in x) {
		let n = x[t];
		/* @__PURE__ */ gr(n) && !_E(n) || /* @__PURE__ */ lr(n) ? a || (m && hE(n) && (/* @__PURE__ */ gr(n) ? n.value = m[t] : ((n instanceof Set || n instanceof Map) && n.clear(), pE(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (x[t] = y(n, t), s.actions[t] = n);
	}
	return gE(b, x), gE(/* @__PURE__ */ I(b), x), Object.defineProperty(b, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				gE(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: b,
			app: r._a,
			pinia: r,
			options: s
		}));
		gE(b, t);
	}), m && a && n.hydrate && n.hydrate(b.$state, m), l = !0, u = !0, b;
}
function bE(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = ji();
		return n ||= o ? Ai(KT, null) : null, n && GT(n), n = WT, n._s.has(e) || (i ? yE(e, t, r, n) : vE(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
function xE(e) {
	let t = /* @__PURE__ */ I(e), n = {};
	for (let r in t) {
		let i = t[r];
		i?.effect ? n[r] = B({
			get: () => e[r],
			set(t) {
				e[r] = t;
			}
		}) : (/* @__PURE__ */ gr(i) || /* @__PURE__ */ lr(i)) && (n[r] = /* @__PURE__ */ Ar(e, r));
	}
	return n;
}
// src/stores/app.ts
var SE = bE("app", () => {
	let e = /* @__PURE__ */ _r(null), t = /* @__PURE__ */ L(!1), n = /* @__PURE__ */ L(""), r = /* @__PURE__ */ L(null), i = /* @__PURE__ */ L(null);
	function a() {
		if (!e.value) throw Error("助手尚未启动完成");
		return e.value;
	}
	function o(t) {
		e.value = t;
	}
	async function s() {
		let e = await cf(a().db);
		return r.value = e, e;
	}
	async function c(e) {
		let t = tf.parse({
			...await cf(a().db),
			...e
		});
		await a().db.setMeta("settings", t), r.value = t;
	}
	async function l() {
		let e = a(), [t, n] = await Promise.all([sf(e.db), cf(e.db)]);
		r.value = n, i.value = of(t, n, e.now());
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
}), CE = bE("banners", () => {
	let e = /* @__PURE__ */ _r([]), t = B(() => [...e.value].sort((e, t) => Number(!!t.first) - Number(!!e.first) || t.id - e.id)), n = /* @__PURE__ */ L(0), r = 1;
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
}), wE = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function TE(e) {
	if (typeof e != "object" || !e) return e;
	let t = /* @__PURE__ */ I(e);
	return Array.isArray(t) ? t.map(TE) : wE(t) ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, TE(t)])) : t;
}
function EE(e, t) {
	return DE(e, t);
}
function DE(e, t) {
	if (e === t || typeof e != "object" || !e) return e;
	if (/* @__PURE__ */ fr(e)) return TE(e);
	if (Array.isArray(e)) {
		let n = Array.isArray(t) ? t : [], r = n.length ? new Set(n) : null, i = null;
		for (let t = 0; t < e.length; t++) {
			let a = e[t];
			if (typeof a != "object" || !a || r?.has(a)) continue;
			let o = DE(a, n[t]);
			o !== a && ((i ??= [...e])[t] = o);
		}
		return i ?? e;
	}
	if (!wE(e)) return e;
	let n = typeof t == "object" && t ? t : {}, r = null;
	for (let t of Object.keys(e)) {
		let i = e[t], a = DE(i, n[t]);
		a !== i && ((r ??= { ...e })[t] = a);
	}
	return r ?? e;
}
// src/core/saves/last-words.ts
var OE = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function kE(e, t, n = [], r = []) {
	if (Object.is(e, t)) return r;
	if (Array.isArray(e) && Array.isArray(t)) t.forEach((t, i) => {
		i < e.length ? kE(e[i], t, [...n, i], r) : r.push({
			p: [...n, i],
			v: t
		});
	}), t.length < e.length && r.push({
		p: n,
		n: t.length
	});
	else if (OE(e) && OE(t)) {
		for (let [i, a] of Object.entries(t)) a !== void 0 && (i in e ? kE(e[i], a, [...n, i], r) : r.push({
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
function AE(e, t) {
	let n = (e, t, r) => {
		if (!t.length) return "n" in r ? Array.isArray(e) ? e.slice(0, r.n) : e : "v" in r ? r.v : e;
		let [i, ...a] = t;
		if (Array.isArray(e)) {
			let t = [...e];
			return t[Number(i)] = n(e[Number(i)], a, r), t;
		}
		let o = OE(e) ? e : {};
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
var jE = (e) => `trpg-assistant:last-words:${e}`, ME = () => typeof localStorage > "u" ? null : localStorage;
function NE(e, t, n = ME()) {
	if (!n) return !1;
	try {
		let r = { bases: t.map((t) => ({
			at: t.updatedAt,
			changes: kE({
				...t,
				updatedAt: 0
			}, {
				...e,
				updatedAt: 0
			})
		})) };
		return n.setItem(jE(e.ownerKey), JSON.stringify(r)), !0;
	} catch (e) {
		return console.warn("[trpg-assistant] 关页面前的最后几处改动没记下来（多半是放不下）", e), !1;
	}
}
function PE(e, t = ME()) {
	t?.removeItem(jE(e));
}
function FE(e, t = ME()) {
	let n = t?.getItem(jE(e.ownerKey));
	if (!n) return null;
	try {
		let t = JSON.parse(n).bases.find((t) => t.at === e.updatedAt);
		if (t?.changes.length) return AE(e, t.changes);
	} catch (e) {
		console.warn("[trpg-assistant] 上次关页面前记的改动读不懂，不补", e);
	}
	return PE(e.ownerKey, t), null;
}
// src/stores/campaign.ts
var IE = 500, LE = 1e4, RE = bE("campaign", () => {
	let e = null, t, n, r = null, i = Promise.resolve(), a = /* @__PURE__ */ _r(null), o = /* @__PURE__ */ _r(null), s = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L(!1), l = /* @__PURE__ */ L(0), u = /* @__PURE__ */ L(!1), d = /* @__PURE__ */ L("saved"), f = CE(), p = f.add(), m, h = !1, g = B(() => o.value !== null), _ = /* @__PURE__ */ _r(null), v = 0, y = 0;
	function b() {
		if (!e) throw Error("存档服务尚未初始化");
		return e;
	}
	function x() {
		if (s.value) throw new T("E_READ_ONLY", "插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。");
	}
	let S = null;
	function C(t, n) {
		t !== r && (k = t);
		let i = o.value;
		if (o.value = t, S &&= (clearTimeout(S), null), !t || n !== void 0) {
			u.value = n ?? !1;
			return;
		}
		let a = !i || i.ownerKey !== t.ownerKey || i.savedHash !== t.savedHash;
		a && !e?.backgroundSave ? u.value = TT(t) : (i?.data !== t.data || a) && (u.value = !0, S = setTimeout(async () => {
			S = null;
			try {
				if (r === t && e?.backgroundSave && !await ue() || o.value !== t) return;
				let n = await e?.backgroundSave?.(t.ownerKey, { kind: "dirty" });
				o.value === t && (u.value = n ?? TT(t));
			} catch (e) {
				console.warn("[trpg-assistant] 未能核对存档摘要", e);
			}
		}, a ? 0 : 400));
	}
	async function w() {
		let t = ++v, n = o.value?.currentSaveId, r = n && e ? await e.campaign.getSave(n) : null;
		t === v && (_.value = r);
	}
	async function te(t, n) {
		e = t, a.value = n, t.lock.onChange((e) => {
			s.value = e;
		}), t.lock.start(), s.value = t.lock.readOnly, le(n ? await t.campaign.getWorkspace(n.ownerKey) : null), c.value = !0;
	}
	async function D(t) {
		let n = ++y;
		if (a.value?.ownerKey === t?.ownerKey) {
			a.value = t;
			return;
		}
		await ne();
		let r = t && e ? await e.campaign.getWorkspace(t.ownerKey) : null;
		n === y && (a.value = t, le(r), l.value++);
	}
	async function ne() {
		for (t !== void 0 && (clearTimeout(t), t = void 0); n;) await n;
		let e = r;
		if (!e || s.value) return;
		let i = ce(e).then(() => {
			r === e && (r = null), de();
		}, (e) => {
			throw fe(e), e;
		});
		n = i;
		try {
			await i;
		} finally {
			n === i && (n = void 0);
		}
	}
	let re = !1;
	function ie(e) {
		re = e, e && O();
	}
	function O() {
		t !== void 0 && (clearTimeout(t), t = void 0);
		let e = r;
		e && !s.value && (k && (se = NE(e, [k, ...ae]) || se), ce(e).then(() => {
			r === e && (r = null), de();
		}, fe));
	}
	let k = null, ae = [], oe = 0, se = !1;
	async function ce(e) {
		let t = {
			...e,
			updatedAt: oe = Math.max(Date.now(), oe + 1)
		};
		ae = [...ae, t];
		try {
			await b().campaign.putWorkspace(t, t.updatedAt), k = t;
		} finally {
			ae = ae.filter((e) => e !== t);
		}
	}
	function le(e) {
		let n = e && !s.value ? FE(e) : null;
		C(e), n && (se = !0, r = n, d.value = "pending", C(n), t = setTimeout(() => void ue(), 0));
	}
	let ue = () => ne().then(() => !0, () => !1);
	function de() {
		clearTimeout(m), d.value = r ? "pending" : "saved", se && !r && a.value && (PE(a.value.ownerKey), se = !1), h = !1, f.remove(p);
	}
	function fe(e) {
		if (console.error("[trpg-assistant] 写入工作副本失败", e), d.value = "failed", clearTimeout(m), m = setTimeout(() => {
			ue();
		}, LE), h) return;
		let t = E(e) ? ee : e?.name === "DataCloneError" ? "有一处内容浏览器存不了" : "浏览器没让写";
		f.set({
			id: p,
			testid: "disk-error-banner",
			what: "战役没存进磁盘",
			first: !0,
			text: `没存进磁盘，改的还在，先别刷新或关掉页面。${t}：${String(e)}`,
			actions: [{
				label: "再试",
				testid: "disk-error-retry",
				run: () => {
					ue();
				}
			}],
			dismiss: () => {
				h = !0, f.remove(p);
			}
		});
	}
	function pe(e) {
		if (x(), !o.value) throw new T("E_NO_WORKSPACE", "还没有当前战役");
		let n = o.value.data;
		r = {
			...o.value,
			data: EE(e(n), n)
		}, d.value === "saved" && (d.value = "pending"), h = !1, C(r), re ? O() : (t !== void 0 && clearTimeout(t), t = setTimeout(() => void ue(), IE));
	}
	async function me(e) {
		if (x(), !a.value) throw new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await ne();
		let t = await b().campaign.startNewCampaign({
			...a.value,
			...e
		});
		return C(t.workspace, !1), l.value++, t.save;
	}
	async function he(e) {
		if (x(), !a.value) throw new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await ne();
		let t = await e(b());
		return C(t.workspace, !1), l.value++, {
			save: t.save,
			finished: t.finished
		};
	}
	async function ge() {
		return x(), a.value ? be(async (e) => {
			let t = b();
			return {
				...o.value?.data.kernel ? await t.backend.kernelSave.save(e) : await t.campaign.saveCurrent(e),
				clean: !0
			};
		}).then((e) => e.changed) : Promise.resolve(!1);
	}
	async function _e(e) {
		if (x(), !a.value) throw new T("E_NO_WORKSPACE", "还没有当前战役");
		await ne();
		let t = await b().campaign.branch(a.value.ownerKey, e);
		return C(t.workspace), t.save;
	}
	async function ve(e, t = {}) {
		if (x(), !a.value) throw new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await ne(), C(await b().campaign.loadSave(a.value, e, t)), l.value++;
	}
	async function ye(e) {
		if (!a.value) throw new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return await ne(), e(b(), a.value.ownerKey);
	}
	function be(e) {
		if (!a.value) return Promise.reject(new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天"));
		let t = a.value.ownerKey, n = l.value;
		h = !1;
		let o = i.then(async () => {
			if (await ne(), l.value !== n) throw new T("E_REVISION_CONFLICT", "战役已切换，请重试");
			let i;
			try {
				let n = await e(t);
				return n && typeof n == "object" && "workspace" in n && (i = n), n;
			} finally {
				if (l.value === n && !r) {
					let e = i?.workspace?.ownerKey === t ? i.workspace : await b().campaign.getWorkspace(t);
					l.value === n && !r && C(e, !i?.clean && void 0);
				}
			}
		});
		return i = o.then(() => void 0, () => void 0), o;
	}
	async function xe(e) {
		if (x(), !a.value) throw new T("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return be((t) => e(b(), t));
	}
	return {
		owner: a,
		workspace: o,
		contextVersion: l,
		readOnly: s,
		ready: c,
		dirty: u,
		diskState: d,
		hasCampaign: g,
		currentSave: _,
		mutate: xe,
		setAway: ie,
		backendWrite: be,
		inspect: ye,
		init: te,
		switchOwner: D,
		refreshCurrentSave: w,
		flush: ne,
		updateData: pe,
		startNew: me,
		startWith: he,
		save: ge,
		branch: _e,
		load: ve
	};
}), zE = {
	success: 4e3,
	info: 4e3,
	undo: 6e3,
	error: 8e3,
	status: 6e3
}, BE = bE("toast", () => {
	let e = /* @__PURE__ */ L([]), t = /* @__PURE__ */ new Map(), n = 1;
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
		return i(s, c ?? zE[t]), s;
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
}), VE = bE("libnotice", () => {
	let e = /* @__PURE__ */ _r([]);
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
}), HE = bE("updates", () => {
	let e = /* @__PURE__ */ L(!1), t = /* @__PURE__ */ _r([]), n = /* @__PURE__ */ _r([]), r = B(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = B(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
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
		let c = VE(), u = c.notices.find((e) => e.key === "update:available");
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
}), UE = [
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
], WE = (e) => {
	let t = UE.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, GE = {
	zh: "中",
	en: "英"
}, KE = (t) => e.find((e) => e.id === t);
function qE(e) {
	let t = KE(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var JE = (e) => e.replace(/（(中文|英文)）$/, "");
function YE(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = qE(r), i = {
			lang: GE[KE(r.set)?.lang ?? ""] ?? "",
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
			label: JE(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var XE = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, ZE = (e) => XE[e];
function QE(t, n = []) {
	let r = e.find((e) => e.id === t)?.lang, i = r === "zh" ? "（中文）" : r === "en" ? "（英文）" : "";
	return n.length ? `${n[0]}${n.length > 1 ? `等 ${n.length} 本` : ""}${i}` : `整套官方资料${i}`;
}
function $E(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function eD(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? QE(i.set, $E(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = KE(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = WE(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / UE.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : UE[u].label,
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
var tD = bE("downloads", () => {
	let e = /* @__PURE__ */ _r([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ L(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, s, c = /* @__PURE__ */ _r(/* @__PURE__ */ new Set());
	async function l(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (c.value = /* @__PURE__ */ new Set([...c.value, o]), n.reported);
		}), v(o, r, a);
		let s = await e.wait(o);
		return x(), s;
	}
	let u = B(() => eD(e.value, t)), d = B(() => YE(u.value.filter((e) => e.status === "running"))), f = B(() => u.value.filter((e) => e.status === "failed" && !c.value.has(e.taskId))), p = B(() => d.value.length), m = B(() => {
		let e = d.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), h = B(() => d.value.length ? d.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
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
			e && (HE().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, BE().success("资料已就绪"), clearTimeout(s), s = setTimeout(() => {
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
}), nD = (e) => !!e && typeof e == "object" && !Array.isArray(e), rD = bE("rel-people", () => {
	let e = RE(), t = () => e.workspace?.data.kernel?.actors ?? [], n = () => nD(e.workspace?.data.map) ? e.workspace.data.map : {}, r = B(() => `${e.owner?.ownerKey ?? ""}|${e.workspace?.currentSaveId ?? ""}`), i = (e, t) => {
		let n = t.kind === "actor" || t.kind === "item" ? e.find((e) => e.id === t.actor) : void 0;
		return !n || t.kind !== "item" ? !!n : n.doc ? (n.doc.items ?? []).some((e) => e._id === t.item) : !(n.state?.itemRemoved ?? []).includes(t.item);
	};
	function a(e) {
		let t = n(), r = [...im(t.noteLinks).map((e) => e.holder), ...cm(t.relLinks).flatMap((e) => [e.holder, ...e.type === "entity" ? [e.to] : []])];
		return [...new Map(r.filter((t) => (t.kind === "actor" || t.kind === "item") && e.has(t.actor)).map((e) => [JSON.stringify(e), e])).values()];
	}
	let o = [];
	function s(s, c = {}) {
		let l = r.value, u = t(), d = a(new Set(s)).filter((e) => i(u, e));
		return () => {
			let a = t(), s = d.filter((e) => !i(a, e));
			if (!s.length || r.value !== l) return;
			let u = n(), f = Kw(u, u, Hw(u, u, s), c);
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
	return Li(() => e.workspace?.data.kernel, () => {
		for (let a = o.length - 1; a >= 0; a--) {
			let s = o[a], c = t();
			s.at === r.value && !e.readOnly && s.refs.every((e) => i(c, e)) && (o.splice(a, 1), e.updateData((e) => ({
				...e,
				map: qw(n(), s.patch, "before")
			})));
		}
	}), { before: s };
}), iD = {
	home: "首页",
	people: "人物",
	map: "地图",
	settings: "设置",
	library: "库"
}, aD = bE("ui", () => {
	let e = /* @__PURE__ */ L(!1), t = /* @__PURE__ */ L(!1), n = /* @__PURE__ */ L(!1), r = /* @__PURE__ */ L("home"), i = /* @__PURE__ */ L(null), a = /* @__PURE__ */ L(!1), o = /* @__PURE__ */ L("wide"), s = /* @__PURE__ */ new Set();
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
}), oD = bE("modal", () => {
	let e = /* @__PURE__ */ _r([{
		id: 0,
		stack: [],
		owner: null
	}]), t = 0, n = () => e.value[e.value.length - 1], r = (t) => {
		e.value = [...e.value.slice(0, -1), {
			...n(),
			...t
		}];
	}, i = B({
		get: () => n().stack,
		set: (e) => r({ stack: e })
	}), a = /* @__PURE__ */ _r("forward"), o = aD(), s = B({
		get: () => n().owner,
		set: (e) => r({ owner: e })
	}), c = /* @__PURE__ */ _r(null);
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
	let d = B(() => i.value.length > 0), f = B(() => i.value[i.value.length - 1]), p = B(() => i.value.length), m = B(() => i.value[0]?.variant ?? "dialog"), h = B(() => i.value.length > 0 && (s.value === null || s.value === o.page));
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
	function ee(e) {
		if (!h.value) {
			C(e, o.page);
			return;
		}
		let t = i.value[i.value.length - 1];
		a.value = "forward", i.value = [...i.value.slice(0, -1), e], g(t);
	}
	function T() {
		if (y(i.value.slice(-1), T)) return;
		if (i.value.length <= 1) {
			_();
			return;
		}
		a.value = "back";
		let e = i.value[i.value.length - 1];
		i.value = i.value.slice(0, -1), g(e);
	}
	function E() {
		for (; i.value.length > 1;) {
			let e = i.value.length;
			if (T(), i.value.length === e) break;
		}
	}
	function te() {
		i.value.length > 1 ? T() : D();
	}
	function D(e = !1, t = () => void D(e)) {
		return i.value.length ? !e && i.value[0].guard && i.value[0].guard() === !1 || S(e ? i.value.slice(0, -1) : i.value, t) ? !1 : (_(), !0) : !0;
	}
	function ne(e, t = !1) {
		D(t, () => ne(e, t)) && e();
	}
	function re() {
		let e = f.value;
		e && e.key.startsWith("confirm:") && i.value.length > 1 ? T() : e && e.key.startsWith("confirm:") ? D(!0) : D();
	}
	function ie() {
		i.value.length > 1 ? T() : re();
	}
	function O(e, t) {
		i.value = i.value.map((n) => n.key === e ? {
			...n,
			title: t
		} : n);
	}
	function k(e) {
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
		replace: ee,
		pop: T,
		popToRoot: E,
		done: te,
		close: D,
		closeThen: ne,
		requestClose: re,
		escape: ie,
		setTitle: O,
		setTopHeight: k
	};
});
// src/ui/kit/choice.ts
function sD(e, t) {
	let n = oD();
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
var cD = {
	class: "trpg-confirm",
	"data-testid": "confirm-page"
}, lD = { class: "trpg-confirm__message" }, uD = {
	key: 0,
	class: "trpg-confirm__scroll",
	"data-testid": "confirm-details",
	tabindex: "0"
}, dD = {
	key: 0,
	class: "trpg-confirm__details"
}, fD = ["data-tone"], pD = { class: "trpg-confirm__h" }, mD = { class: "trpg-confirm__details" }, hD = { class: "trpg-confirm__actions" }, gD = ["data-autofocus"], _D = ["data-autofocus"], vD = /* @__PURE__ */ ga({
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
		return (e, n) => (R(), Ac("div", cD, [
			z("p", lD, Nt(t.message), 1),
			t.details?.length || t.sections?.length ? (R(), Ac("div", uD, [t.details?.length ? (R(), Ac("ul", dD, [(R(!0), Ac(bc, null, Do(t.details, (e) => (R(), Ac("li", { key: e }, Nt(e), 1))), 128))])) : Uc("", !0), (R(!0), Ac(bc, null, Do(t.sections, (e) => (R(), Ac("section", {
				key: e.title,
				class: "trpg-confirm__section",
				"data-tone": e.tone ?? "info"
			}, [z("h4", pD, [Vc(Nt(e.title), 1), z("small", null, Nt(e.items.length), 1)]), z("ul", mD, [(R(!0), Ac(bc, null, Do(e.items, (e, t) => (R(), Ac("li", { key: t }, Nt(e), 1))), 128))])], 8, fD))), 128))])) : Uc("", !0),
			z("div", hD, [z("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": t.danger ? "" : void 0,
				onClick: n[0] ||= (e) => t.onAnswer(!1)
			}, Nt(t.cancelLabel ?? "取消"), 9, gD), z("button", {
				class: St(["trpg-btn", t.danger ? "trpg-btn--danger" : "trpg-btn--primary"]),
				type: "button",
				"data-autofocus": t.danger ? void 0 : "",
				onClick: n[1] ||= (e) => t.onAnswer(!0)
			}, Nt(t.confirmLabel), 11, _D)])
		]));
	}
}), yD = 0;
function bD(e) {
	return sD({
		key: `confirm:${++yD}`,
		title: e.title,
		component: pr(vD),
		props: (t) => ({
			...e,
			onAnswer: t
		})
	}, !1);
}
// src/stores/libview.ts
var xD = bE("library", () => {
	let t = /* @__PURE__ */ _r(null), i = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ _r(null), o = /* @__PURE__ */ _r([]), s = (t) => e.find((e) => e.kind === "brew" && e.codeSet === t)?.id ?? null, c = /* @__PURE__ */ L(!1), l = /* @__PURE__ */ _r(null), u = /* @__PURE__ */ L(null), d = 0;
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
	let p = /* @__PURE__ */ L(!1), m = /* @__PURE__ */ L(null), h = 0;
	async function g(e, n) {
		let s = ++h;
		p.value = !0, m.value = null;
		try {
			let l = e.backend.kernelSave, u = null;
			n && await l.read(n) && (u = await l.libraryOf(n));
			let d = u ?? r(e.rules.list()[0]?.id ?? "dnd5e2014", hf[0]), f = await ID().prioritize(() => e.backend.library.scoped.shelf(d, void 0, { allDownloads: !0 })), p = !await e.backend.library.service.officialInstalled(d.codeSet);
			if (s !== h) return;
			c.value = p, i.value = !!u, t.value = d, a.value = f, o.value = f.minePacks;
		} catch (e) {
			s === h && (m.value = e instanceof Error ? e.message : String(e)), console.error("[trpg-assistant] 读取书架失败", e);
		} finally {
			s === h && (p.value = !1);
		}
	}
	function _(e) {
		let t = RE();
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
		campaignLib: t,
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
}), SD = 8e3, CD = 15e3, wD = (e) => {
	let t = aD(e);
	return t.windowOpen && t.page === "library";
};
function TD(e, t) {
	return e() ? new Promise((n) => {
		let r = null, i = t ? setTimeout(() => {
			r?.(), n();
		}, t) : null;
		r = Li(e, (e) => {
			e || (i && clearTimeout(i), r?.(), n());
		});
	}) : Promise.resolve();
}
var ED = () => new Promise((e) => {
	let t = globalThis.requestIdleCallback;
	t ? t(() => e(), { timeout: 500 }) : setTimeout(e, 30);
});
async function DD(e) {
	let t = xD(e), n = () => wD(e) && (t.loading || !t.shelf);
	n() && (await TD(n, SD), await ED());
}
var OD = 0;
async function kD(e) {
	if (!wD(e)) {
		OD = 0;
		return;
	}
	OD ||= Date.now() + CD;
	let t = OD - Date.now();
	t > 0 && await TD(() => wD(e), t), wD(e) || (OD = 0), await ED();
}
// src/stores/roster.ts
var AD = [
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
], jD = [{
	id: "manual",
	label: "手动"
}, {
	id: "name",
	label: "名字"
}], MD = (e) => e.category, ND = (e) => e.adjustments.trashed === !0, PD = (e) => e.adjustments.pinned === !0, FD = (e) => Array.isArray(e.adjustments.tags) ? e.adjustments.tags.map(String) : [], ID = bE("people", () => {
	let e = SE(), t = RE(), n = BE(), r = aD(), i = /* @__PURE__ */ _r([]), a = /* @__PURE__ */ _r(null), o = /* @__PURE__ */ _r({}), s = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L(null), l = /* @__PURE__ */ L("party"), u = /* @__PURE__ */ L("manual"), d = /* @__PURE__ */ L(""), f = /* @__PURE__ */ L(!1), p = /* @__PURE__ */ L([]), m = 0, h = 0, g, _ = Promise.resolve(), v = _, y = null, b = null, x = null, S = /* @__PURE__ */ new Set(), C = () => t.owner?.ownerKey ?? null, w = () => e.svc().backend.people, ee = () => e.svc().backend.views, T = (e) => e instanceof Error ? e.message : String(e);
	function E(e, t, n = e) {
		m++, _ = e, v = n, i.value = [], o.value = {}, a.value = null, c.value = null, s.value = !1, p.value = [], y = null, b = null, x = null, S.clear(), g = void 0, t && r.windowOpen && r.page === "people" && D();
	}
	function te(e) {
		o.value = {
			...o.value,
			...Object.fromEntries(e.map((e) => [e.id, e]))
		};
	}
	function D() {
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
				let r = new Set(pe.value.map((e) => e.id)), s = [...t.filter((e) => r.has(e.id)), ...t.filter((e) => !r.has(e.id))], c = s.filter((e) => r.has(e.id)).length;
				for (let [t, { id: r }] of s.entries()) {
					for (t === c && c > 0 && c < s.length && n === m && await ae(), await new Promise((e) => setTimeout(e, 0)); n === m && (x || S.size);) await Promise.allSettled(x ? [x, ...S] : [...S]);
					if (n !== m || (await kD(), n !== m)) return;
					if (o.value[r]?.status === "complete") continue;
					let i = w().load(e, [r]);
					b = i;
					try {
						let e = await i;
						n === m && te(e);
					} finally {
						b === i && (b = null);
					}
				}
				n === m && await ae();
			} catch (e) {
				n === m && (c.value = T(e));
			} finally {
				n === m && (s.value = !1, y = null);
			}
		})(), y;
	}
	async function ne() {
		if (y) return y;
		if (!i.value.length) return D();
		await ae();
	}
	async function re(e) {
		let t = e();
		S.add(t);
		try {
			return await t;
		} finally {
			S.delete(t);
		}
	}
	async function ie() {
		for (; x || S.size;) await Promise.allSettled(x ? [x, ...S] : [...S]);
	}
	async function O() {
		let e = m;
		if (await _, e !== m) throw Error("战役已切换，请重试");
	}
	async function k(e) {
		let t = C(), n = m;
		if (await _, !t || n !== m) throw Error("战役已切换，请重新打开人物");
		if (o.value[e]?.status === "complete") return;
		let r = await w().load(t, [e]);
		if (n !== m) throw Error("战役已切换，请重新打开人物");
		if (te(r), r[0]?.status !== "complete") throw Error(r[0]?.error ?? "人物资料尚未就绪");
	}
	async function ae() {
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
		g !== t.workspace && await ae();
	}
	let se = B(() => i.value.filter((e) => !ND(e))), ce = B(() => i.value.filter(ND)), le = B(() => ({
		all: se.value.length,
		trash: ce.value.length,
		...Object.fromEntries(AD.map((e) => [e.id, se.value.filter((t) => MD(t) === e.id).length]))
	})), ue = (e, t) => !t || [
		e.name,
		e.race ?? "",
		e.background ?? "",
		...e.classes.map((e) => e.name),
		...FD(e)
	].some((e) => e.toLowerCase().includes(t)), de = (e) => {
		let t = u.value === "name" ? [...e].sort((e, t) => e.name.localeCompare(t.name, "zh")) : e;
		return [...t.filter(PD), ...t.filter((e) => !PD(e))];
	}, fe = (e) => de(se.value.filter((t) => MD(t) === e)), pe = B(() => {
		let e = d.value.trim().toLowerCase();
		if (l.value === "trash") return de(ce.value.filter((t) => ue(t, e)));
		let t = se.value.filter((t) => ue(t, e));
		return de(l.value === "all" ? t : t.filter((e) => MD(e) === l.value));
	}), me = B(() => {
		let e = d.value.trim().toLowerCase();
		return !e || l.value === "all" || l.value === "trash" || pe.value.length ? null : AD.map((t) => ({
			...t,
			n: se.value.filter((n) => MD(n) === t.id && ue(n, e)).length
		})).find((e) => e.id !== l.value && e.n > 0) ?? null;
	});
	function he(e) {
		l.value = e, p.value = [];
	}
	function ge(e = !f.value) {
		f.value = e, p.value = [];
	}
	function _e(e) {
		p.value = p.value.includes(e) ? p.value.filter((t) => t !== e) : [...p.value, e];
	}
	let ve = () => {
		p.value = pe.value.map((e) => e.id);
	};
	async function ye(e) {
		if (C()) {
			try {
				await be(async (t) => {
					for (let n = 0; n < e; n++) await w().undo(t);
				});
			} catch (e) {
				n.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`);
			}
			await ae();
		}
	}
	async function be(e) {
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
	async function xe(e, r, i, a = !0) {
		if (!C()) return !1;
		if (t.readOnly) return n.error("插件在另一个窗口里已打开，这个窗口只能查看"), !1;
		try {
			await be(i);
		} catch (t) {
			return n.error(`${e}失败：${t instanceof Error ? t.message : String(t)}`), await ae(), !1;
		}
		return a && await ae(), n.undoable(e, () => ye(r)), !0;
	}
	let Se = (e) => e.length === 1 ? `「${i.value.find((t) => t.id === e[0])?.name ?? ""}」` : `${e.length} 个人物`, Ce = (e, t) => xe(`已把${Se(e)}移到${AD.find((e) => e.id === t)?.label}`, 1, async (n) => {
		await w().adjust(n, e, { category: t });
	}), we = (e, t) => xe(`${t ? "已置顶" : "已取消置顶"}${Se(e)}`, 1, async (n) => {
		await w().adjust(n, e, { pinned: t ? !0 : null });
	}), Te = (e, t) => xe(`${t ? "已删除" : "已恢复"}${Se(e)}${t ? "（可在回收站找回）" : ""}`, 1, async (n) => {
		await w().adjust(n, e, { trashed: t ? !0 : null });
	}), Ee = (e, t) => xe(e, 1, t);
	async function De(e) {
		let t = "", r = 0, i = await xe(`已复制${Se(e)}`, e.length, async (n) => {
			for (let i of e) {
				let e = await w().copy(n, i);
				e.kernel ? r++ : t = e.result.error ?? "资料不全，建不出这个人物";
			}
			if (!r) throw Error(t);
		});
		return i && t && n.error(`有人物没复制成功：${t}`), i;
	}
	let Oe = /* @__PURE__ */ _r(null);
	async function A(e, t, n, r) {
		let i = await xe(`已加入 ${t} ×${n}`, 1, async (t) => {
			let i = await w().fromTemplate(t, e, n, { category: r });
			if (!i.kernel) throw Error(i.made.error ?? "资料不全，建不出这个人物");
		});
		return i && (Oe.value = {
			label: t,
			count: n
		}), i;
	}
	async function ke() {
		Oe.value = null, await ye(1);
	}
	async function Ae(e, t) {
		let n = null, r = m;
		return await xe(`已新建 ${e}`, 1, async (a) => {
			let o = await w().build(a, {
				name: e,
				items: []
			}, { category: t });
			if (!o.kernel || !o.built.id) throw Error(o.built.error ?? "空白人物没建出来");
			if (r !== m) return;
			n = o.built.id;
			let s = o.kernel.actors.find((e) => e.id === n);
			s && (h++, i.value = [...i.value.filter((e) => e.id !== n), ...LT([s])], te([{
				id: n,
				name: s.name,
				status: "complete"
			}]));
		}, !1) ? n : null;
	}
	async function je(e, t = {}) {
		if (!await bD({
			title: "彻底删除",
			message: `彻底删除${Se(e)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`,
			confirmLabel: "彻底删除",
			danger: !0
		})) return !1;
		let n = rD().before(e, t), r = await xe(`已彻底删除${Se(e)}`, 1, async (t) => {
			await w().purge(t, e), p.value = [];
		});
		return r && n(), r;
	}
	function Me(e, t) {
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
		patchAdjustments: Me,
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
		visible: pe,
		peersOf: fe,
		counts: le,
		elsewhere: me,
		trash: ce,
		lastAdded: Oe,
		addFromTemplate: A,
		addBlank: Ae,
		undoAdded: ke,
		start: E,
		load: D,
		loadActor: k,
		prioritize: re,
		whenIdle: ie,
		waitForContext: O,
		ensure: ne,
		refresh: ae,
		backToList: oe,
		setView: he,
		toggleSelecting: ge,
		toggle: _e,
		selectAllVisible: ve,
		move: Ce,
		pin: we,
		trashed: Te,
		copy: De,
		purge: je,
		commitGroup: Ee
	};
}), LD = {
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
}, RD = [
	"width",
	"height",
	"innerHTML"
], zD = /* @__PURE__ */ ga({
	__name: "Icon",
	props: {
		name: {},
		size: {}
	},
	setup(e) {
		let t = e, n = B(() => LD[t.name] ?? ""), r = B(() => `${t.size ?? 18}px`);
		return (e, t) => (R(), Ac("svg", {
			class: "trpg-icon",
			viewBox: "0 0 256 256",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			width: r.value,
			height: r.value,
			innerHTML: n.value
		}, null, 8, RD));
	}
}), BD = [
	"data-on",
	"data-mixed",
	"data-dl",
	"data-disabled"
], VD = [
	"disabled",
	"indeterminate",
	"aria-label"
], HD = {
	class: "trpg-check__box",
	"aria-hidden": "true"
}, UD = { class: "trpg-check__text" }, WD = {
	key: 0,
	class: "trpg-dl"
}, GD = /* @__PURE__ */ ga({
	__name: "Checkbox",
	props: /*@__PURE__*/ Yo({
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
		let t = _s(e, "modelValue");
		return (n, r) => (R(), Ac("label", {
			class: "trpg-check",
			"data-on": t.value,
			"data-mixed": e.indeterminate && !t.value ? "true" : void 0,
			"data-dl": e.dl ? "true" : void 0,
			"data-disabled": e.disabled
		}, [
			Di(z("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				disabled: e.disabled,
				indeterminate: e.indeterminate,
				"aria-label": e.label
			}, null, 8, VD), [[gd, t.value]]),
			z("i", HD, [t.value ? (R(), jc(zD, {
				key: 0,
				name: "check",
				size: 12
			})) : Uc("", !0)]),
			z("span", UD, [ko(n.$slots, "default")]),
			e.dl ? (R(), Ac("span", WD, [Lc(zD, {
				name: "download-simple",
				size: 11
			}), r[1] ||= Vc("已下载", -1)])) : Uc("", !0)
		], 8, BD));
	}
}), KD = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, qD = { class: "trpg-confirm__message" }, JD = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, YD = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, XD = { class: "trpg-confirm__h" }, ZD = { class: "trpg-confirm__details" }, QD = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, $D = { class: "trpg-confirm__h" }, eO = {
	key: 1,
	class: "lib-muted"
}, tO = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, nO = { class: "trpg-confirm__h" }, rO = { class: "trpg-confirm__details" }, iO = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, aO = { class: "trpg-confirm__h" }, oO = { class: "trpg-confirm__details" }, sO = { class: "trpg-confirm__actions" }, cO = /* @__PURE__ */ ga({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = B(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), i = B(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), a = B(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), o = B(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), s = B(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), c = /* @__PURE__ */ L(Object.fromEntries(a.value.filter((e) => e.book).map((e) => [e.source, !0]))), l = /* @__PURE__ */ L(!1), u = (e) => e.replace(/\.json$/, "");
		function d(e) {
			t.onAnswer({
				ok: e,
				dontAsk: l.value,
				books: a.value.filter((e) => e.book && c.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (R(), Ac("div", KD, [
			z("p", qD, "下载《" + Nt(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			z("div", JD, [
				r.value.length ? (R(), Ac("section", YD, [
					z("h4", XD, [n[3] ||= Vc("会一起下载的依赖包", -1), z("small", null, Nt(r.value.length), 1)]),
					z("ul", ZD, [(R(!0), Ac(bc, null, Do(r.value, (e) => (R(), Ac("li", { key: e.source }, Nt(u(e.file)), 1))), 128))]),
					n[4] ||= z("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : Uc("", !0),
				a.value.length ? (R(), Ac("section", QD, [z("h4", $D, [n[5] ||= Vc("还需要这些官方书", -1), z("small", null, Nt(a.value.length), 1)]), (R(!0), Ac(bc, null, Do(a.value, (e) => (R(), Ac(bc, { key: e.source }, [e.book ? (R(), jc(GD, {
					key: 0,
					modelValue: c.value[e.source],
					"onUpdate:modelValue": (t) => c.value[e.source] = t
				}, {
					default: Ei(() => [Vc("一起下载《" + Nt(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (R(), Ac("p", eO, Nt(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : Uc("", !0),
				s.value.length ? (R(), Ac("section", tO, [
					z("h4", nO, [n[6] ||= Vc("找不到的依赖", -1), z("small", null, Nt(s.value.length), 1)]),
					z("ul", rO, [(R(!0), Ac(bc, null, Do(s.value, (e) => (R(), Ac("li", { key: e }, Nt(e), 1))), 128))]),
					n[7] ||= z("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : Uc("", !0),
				i.value.length || o.value.length ? (R(), Ac("section", iO, [z("h4", aO, [n[8] ||= Vc("已经装好的依赖", -1), z("small", null, Nt(i.value.length + o.value.length), 1)]), z("ul", oO, [(R(!0), Ac(bc, null, Do(i.value, (e) => (R(), Ac("li", { key: e.source }, Nt(u(e.file)), 1))), 128)), (R(!0), Ac(bc, null, Do(o.value, (e) => (R(), Ac("li", { key: e.source }, Nt(e.book?.name ?? e.source), 1))), 128))])])) : Uc("", !0)
			]),
			Lc(GD, {
				modelValue: l.value,
				"onUpdate:modelValue": n[0] ||= (e) => l.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: Ei(() => [...n[9] ||= [Vc("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			z("div", sO, [z("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => d(!1)
			}, "取消"), z("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => d(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function lO(e, t) {
	let n = tD(), r = () => void lO(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : QE(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await mO(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function uO(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await tD().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), fO(t) ? (await mO(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void uO(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function dO(e, t, n, r, i) {
	if (r) return [];
	let a = [];
	for (let t of n) a.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!a.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let o = await sD({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: pr(cO),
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
var fO = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, pO = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function mO(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = VE(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!fO(t)) {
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
			s(), uO(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${pO(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => xO).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, pO(n.filename, n.docIdLocal), !1, r)).then((e) => {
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
	let f = l.map((e) => `《${pO(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/format.ts
var hO = (e) => String(e).padStart(2, "0");
function gO(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${hO(t.getHours())}:${hO(t.getMinutes())}`;
}
function _O(e) {
	let t = new Date(e);
	return `${hO(t.getHours())}:${hO(t.getMinutes())}`;
}
function vO(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function yO(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function bO(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/actions.ts
var xO = /* @__PURE__ */ t({
	impactSections: () => wO,
	removeSource: () => OO,
	removeTarget: () => DO,
	removeTargets: () => EO,
	saveToMine: () => kO,
	targetOf: () => CO
}), SO = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function CO(e) {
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
function wO(e, t) {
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
var TO = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function EO(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", s = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let c = 0; c < 2; c++) try {
		let [l, u] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), d = TO(l, t);
		if ((!r || l.packs.some((e) => e.mustRemove) || c > 0 || n.length > 1) && !await bD({
			title: `${o}${s}？`,
			message: [
				c > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				d ? `另一种语言的同一份（${d} 项）也会一起${o}。` : "",
				u?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${vO(u.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${vO(u.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: wO(l, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let f = await e.backend.removalExecuteMany(l);
		return i.success(`已${o}${s}${f.reclaim ? `，腾出约 ${vO(f.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (c === 0 && /重新预览/.test(a)) continue;
		let l = r.remaining;
		return await xD().refresh(e), await mO(e, r, `${o}${s}`, i, () => void EO(e, l?.length ? l : t, n, !1, i)), !1;
	}
	return !1;
}
function DO(e, t, n, r, i) {
	return EO(e, [t], [n], r, i);
}
function OO(e, t, n, r) {
	return EO(e, [CO(t)], [t.name], n, r);
}
async function kO(e, t, n, r) {
	if (!await bD({
		title: "复制成我的",
		message: `把《${t.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let a = BE(), o = a.push("status", `正在复制《${t.name}》…大书要十几秒`);
	try {
		let s = i(t.set).codeSet, c;
		if (i(t.set).kind === "official") c = await e.backend.library.custom.saveToMine(s, {
			kind: "source",
			source: t.source
		});
		else {
			let r = await SO(e, t);
			if (!r) return a.dismiss(o), n.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(s, {
				kind: "pack",
				docIdLocal: r.docIdLocal
			});
		}
		return a.dismiss(o), a.push("success", `已复制成我的：${c.full ?? t.name}`, r ? { actions: [{
			label: "打开",
			run: () => r(c.id)
		}] } : void 0), await xD().loadPairs(e), !0;
	} catch (e) {
		return a.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), n.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { jT as $, Ul as $a, St as $c, Dp as $i, fx as $n, zo as $o, dy as $r, jo as $s, qC as $t, iD as A, Rf as Aa, lr as Ac, Nm as Ai, Vx as An, Cc as Ao, Sb as Ar, lo as As, gw as At, EE as B, Tf as Ba, L as Bc, cm as Bi, jx as Bn, jc as Bo, Pb as Br, ui as Bs, UC as Bt, ID as C, hp as Ca, Fr as Cc, Fv as Ci, sS as Cn, ca as Co, Nb as Cr, oi as Cs, qw as Ct, bD as D, Wf as Da, Bt as Dc, Pv as Di, Jx as Dn, El as Do, qy as Dr, uo as Ds, Iw as Dt, xD as E, Uf as Ea, zt as Ec, mv as Ei, Kx as En, qr as Eo, gb as Er, po as Es, Ow as Et, tD as F, If as Fa, Vt as Fc, ym as Fi, bx as Fn, Xr as Fo, jb as Fr, fo as Fs, Dw as Ft, xE as G, cf as Ga, I as Gc, um as Gi, yx as Gn, Xs as Go, xy as Gr, wo as Gs, RC as Gt, SE as H, ff as Ha, sr as Hc, pm as Hi, Sx as Hn, Ac as Ho, Ab as Hr, Do as Hs, KC as Ht, HE as I, Df as Ia, Br as Ic, bm as Ii, Px as In, Yr as Io, Ly as Ir, R as Is, Aw as It, FT as J, nf as Ja, Sr as Jc, H as Ji, px as Jn, Vc as Jo, _y as Jr, Oc as Js, LC as Jt, MT as K, lf as Ka, Ar as Kc, $p as Ki, gx as Kn, Oo as Ko, gy as Kr, Co as Ks, JC as Kt, VE as L, bf as La, wr as Lc, hm as Li, Ax as Ln, Bc as Lo, zy as Lr, wi as Ls, Fw as Lt, rD as M, Mf as Ma, gr as Mc, Mm as Mi, Yx as Mn, Qi as Mo, Wy as Mr, go as Ms, cw as Mt, ZE as N, Bf as Na, dr as Nc, Am as Ni, Lx as Nn, xc as No, ob as Nr, ho as Ns, Lw as Nt, sD as O, Of as Oa, zr as Oc, Cm as Oi, Xx as On, bc as Oo, Db as Or, to as Os, kw as Ot, QE as P, Lf as Pa, pr as Pc, Om as Pi, kx as Pn, Kr as Po, jy as Pr, mo as Ps, Ew as Pt, VT as Q, Kd as Qa, st as Qc, Op as Qi, sx as Qn, Ro as Qo, uy as Qr, kl as Qs, MC as Qt, BE as R, vf as Ra, ir as Rc, _m as Ri, Nx as Rn, B as Ro, By as Rr, ki as Rs, IC as Rt, ND as S, xp as Sa, Pr as Sc, yv as Si, tS as Sn, Ad as So, eb as Sr, qc as Ss, Zw as St, DD as T, $f as Ta, rn as Tc, pv as Ti, Ix as Tn, Sc as To, Zy as Tr, co as Ts, Mw as Tt, oE as U, hf as Ua, _r as Uc, mm as Ui, Cx as Un, Zs as Uo, Ny as Ur, ko as Us, GC as Ut, CE as V, _f as Va, ar as Vc, fm as Vi, xx as Vn, Uc as Vo, hb as Vr, fl as Vs, YC as Vt, bE as W, mf as Wa, an as Wc, dm as Wi, wx as Wn, Xo as Wo, Xy as Wr, xo as Ws, zC as Wt, IT as X, tf as Xa, xr as Xc, Xp as Xi, dx as Xn, Ya as Xo, vy as Xr, pa as Xs, WC as Xt, HT as Y, $d as Ya, br as Yc, Yp as Yi, lx as Yn, Lc as Yo, yy as Yr, Ol as Ys, FC as Yt, LT as Z, Xd as Za, it as Zc, ip as Zi, ux as Zn, ga as Zo, ky as Zr, Mi as Zs, PC as Zt, LD as _, Vp as _a, Di as _c, zv as _i, SS as _n, vd as _o, Ib as _r, Cl as _s, uT as _t, CO as a, jp as aa, Wo as ac, wy as ai, aC as an, Hu as ao, Xb as ar, el as as, ET as at, MD as b, Fp as ba, Rt as bc, Gv as bi, uS as bn, su as bo, Qy as br, Jo as bs, Hw as bt, _O as c, Ap as ca, wl as cc, ny as ci, OC as cn, Ll as co, Qb as cr, bl as cs, lT as ct, dO as d, Rp as da, Pi as dc, oy as di, ZS as dn, qu as do, Bb as dr, Ha as ds, aT as dt, Tp as ea, Pc as ec, Ty as ei, Ct as el, fC as en, $u as eo, mx as er, Ho as es, DT as et, lO as f, dp as fa, Fi as fc, iy as fi, PS as fn, du as fo, qb as fr, Ka as fs, rT as ft, zD as g, vp as ga, Uo as gc, ly as gi, bS as gn, wd as go, Rb as gr, Ai as gs, fT as gt, GD as h, Bp as ha, Ei as hc, ey as hi, yS as hn, gd as ho, Lb as hr, xl as hs, dT as ht, kO as i, Ep as ia, Ni as ic, py as ii, lC as in, Vu as io, Jb as ir, Dl as is, wT as it, aD as j, Nf as ja, ur as jc, jm as ji, Gx as jn, lc as jo, Jy as jr, _o as js, ew as jt, oD as k, zf as ka, fr as kc, Pm as ki, Ux as kn, Qa as ko, Gy as kr, vo as ks, hw as kt, gO as l, kp as la, Tl as lc, Jv as li, tC as ln, Lu as lo, ex as lr, Zr as ls, pT as lt, mO as m, _p as ma, Zo as mc, ay as mi, CS as mn, Ku as mo, Fb as mr, Wa as ms, cT as mt, DO as n, Lp as na, _a as nc, hy as ni, Nt as nl, TC as nn, Bd as no, Yb as nr, Lo as ns, kT as nt, bO as o, pp as oa, ya as oc, Cy as oi, iC as on, zd as oo, Kb as or, ma as os, OT as ot, uO as p, up as pa, Ii as pc, sy as pi, RS as pn, Gu as po, Hb as pr, Ga as ps, mT as pt, NT as q, uf as qa, Dr as qc, qp as qi, ox as qn, Hc as qo, by as qr, ua as qs, XC as qt, EO as r, Ip as ra, _s as rc, my as ri, ct as rl, sC as rn, Vd as ro, Gb as rr, Vo as rs, AT as rt, vO as s, fp as sa, ra as sc, Ey as si, EC as sn, Gd as so, Wb as sr, zc as ss, CT as st, OO as t, cp as ta, Go as tc, fy as ti, _t as tl, DC as tn, Wu as to, nx as tr, Bo as ts, TT as tt, yO as u, Np as ua, Li as uc, ry as ui, nC as un, Rd as uo, Zb as ur, ji as us, iT as ut, AD as v, bp as va, Sl as vc, Rv as vi, aS as vn, yd as vo, xb as vr, pl as vs, oT as vt, kD as w, Jf as wa, Er as wc, bv as wi, zx as wn, aa as wo, Yy as wr, eo as ws, Tw as wt, PD as x, zp as xa, Wt as xc, Sv as xi, iS as xn, Md as xo, cb as xr, Yo as xs, Qw as xt, jD as y, Hp as ya, Ti as yc, Lv as yi, lS as yn, hd as yo, Cb as yr, Mc as ys, Kw as yt, RE as z, Ef as za, or as zc, im as zi, Mx as zn, z as zo, db as zr, Ci as zs, NC as zt };
