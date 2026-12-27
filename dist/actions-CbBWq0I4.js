import { A as e, P as t, h as n, l as r, m as i, r as a, z as o } from "./__vite-browser-external-Djg7L3Lf.js";
import { H as s, L as c, P as l, Q as u, R as d, V as f, X as p, Y as m, Z as h, _t as g, at as _, ct as v, et as y, ft as b, gt as x, ht as S, lt as C, mt as w, nt as T, pt as E, tt as D, ut as ee, vt as te, yt as ne, z as O } from "./tokens-DEIKY9eI.js";
import { $ as re, A as ie, An as ae, Bt as oe, E as se, Ft as ce, Gt as le, I as ue, K as de, Nt as fe, On as pe, Pt as me, S as he, Tt as ge, Vt as _e, Xt as ve, _ as ye, _n as be, at as xe, b as Se, c as Ce, dn as we, et as Te, fn as Ee, g as De, hn as Oe, it as ke, jt as Ae, kn as je, m as Me, mt as Ne, nt as Pe, p as Fe, pn as Ie, pt as Le, r as Re, rt as ze, t as Be, tt as Ve, un as He, ut as Ue, xn as We, xt as Ge, zt as Ke } from "./home-DUBeCvFT.js";
import { a as qe, c as Je, f as Ye } from "./protocol-C5I08McI.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function Xe(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var k = {}, Ze = [], Qe = () => {}, $e = () => !1, et = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), tt = (e) => e.startsWith("onUpdate:"), nt = Object.assign, rt = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, it = Object.prototype.hasOwnProperty, A = (e, t) => it.call(e, t), j = Array.isArray, at = (e) => pt(e) === "[object Map]", ot = (e) => pt(e) === "[object Set]", st = (e) => pt(e) === "[object Date]", ct = (e) => pt(e) === "[object RegExp]", M = (e) => typeof e == "function", lt = (e) => typeof e == "string", ut = (e) => typeof e == "symbol", N = (e) => typeof e == "object" && !!e, dt = (e) => (N(e) || M(e)) && M(e.then) && M(e.catch), ft = Object.prototype.toString, pt = (e) => ft.call(e), mt = (e) => pt(e).slice(8, -1), ht = (e) => pt(e) === "[object Object]", gt = (e) => lt(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, _t = /* @__PURE__ */ Xe(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), vt = (e) => {
	let t = /* @__PURE__ */ Object.create(null);
	return ((n) => t[n] || (t[n] = e(n)));
}, yt = /-\w/g, bt = vt((e) => e.replace(yt, (e) => e.slice(1).toUpperCase())), xt = /\B([A-Z])/g, St = vt((e) => e.replace(xt, "-$1").toLowerCase()), Ct = vt((e) => e.charAt(0).toUpperCase() + e.slice(1)), wt = vt((e) => e ? `on${Ct(e)}` : ""), Tt = (e, t) => !Object.is(e, t), Et = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, Dt = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, Ot = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, kt = (e) => {
	let t = lt(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, At, jt = () => At ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, Mt = /* @__PURE__ */ Xe("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function Nt(e) {
	if (j(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = lt(r) ? Lt(r) : Nt(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (lt(e) || N(e)) return e;
}
var Pt = /;(?![^(]*\))/g, Ft = /:([^]+)/, It = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Lt(e) {
	let t = {};
	return e.replace(It, (e) => e.startsWith("/*") ? "" : e).split(Pt).forEach((e) => {
		if (e) {
			let n = e.split(Ft);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function Rt(e) {
	let t = "";
	if (lt(e)) t = e;
	else if (j(e)) for (let n = 0; n < e.length; n++) {
		let r = Rt(e[n]);
		r && (t += r + " ");
	}
	else if (N(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function zt(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !lt(t) && (e.class = Rt(t)), n && (e.style = Nt(n)), e;
}
var Bt = /* @__PURE__ */ Xe("itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function Vt(e) {
	return !!e || e === "";
}
function Ht(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Kt(e[i], t[i], n);
	return r;
}
function Ut(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Kt(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Wt(e, t, n) {
	let r = at(e), i = at(t);
	if (r || i || (r = ot(e), i = ot(t), r || i)) return r && i ? Ut(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = e.hasOwnProperty(r), a = t.hasOwnProperty(r);
		if (i && !a || !i && a || !Kt(e[r], t[r], n)) return !1;
	}
	return String(e) === String(t);
}
function Gt(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Kt(e, t, n) {
	if (e === t) return !0;
	let r = st(e), i = st(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = ut(e), i = ut(t), r || i ? e === t : (r = j(e), i = j(t), r || i ? r && i ? Gt(e, t, n, Ht) : !1 : (r = N(e), i = N(t), r || i ? !r || !i ? !1 : Gt(e, t, n, Wt) : String(e) === String(t))));
}
function qt(e, t) {
	return e.findIndex((e) => Kt(e, t));
}
var Jt = (e) => !!(e && e.__v_isRef === !0), Yt = (e) => lt(e) ? e : e == null ? "" : j(e) || N(e) && (e.toString === ft || !M(e.toString)) ? Jt(e) ? Yt(e.value) : JSON.stringify(e, Xt, 2) : String(e), Xt = (e, t) => Jt(t) ? Xt(e, t.value) : at(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Zt(t, r) + " =>"] = n, e), {}) } : ot(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Zt(e)) } : ut(t) ? Zt(t) : N(t) && !j(t) && !ht(t) ? String(t) : t, Zt = (e, t = "") => ut(e) ? `Symbol(${e.description ?? t})` : e;
function Qt(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var $t, en = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && $t && ($t.active ? (this.parent = $t, this.index = ($t.scopes || ($t.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = $t;
			try {
				return $t = this, e();
			} finally {
				$t = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = $t, $t = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if ($t === this) $t = this.prevScope;
			else {
				let e = $t;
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
function tn(e) {
	return new en(e);
}
function nn() {
	return $t;
}
function rn(e, t = !1) {
	$t && $t.cleanups.push(e);
}
var an, on = /* @__PURE__ */ new WeakSet(), sn = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, $t && ($t.active ? $t.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, on.has(this) && (on.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || dn(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, En(this), mn(this);
		let e = an, t = Sn;
		an = this, Sn = !0;
		try {
			return this.fn();
		} finally {
			hn(this), an = e, Sn = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) vn(e);
			this.deps = this.depsTail = void 0, En(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? on.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		gn(this) && this.run();
	}
	get dirty() {
		return gn(this);
	}
}, cn = 0, ln, un;
function dn(e, t = !1) {
	e.flags |= 8, t ? (e.next = un, un = e) : (e.next = ln, ln = e);
}
function fn() {
	cn++;
}
function pn() {
	if (--cn > 0) return;
	if (un) {
		let e = un;
		for (un = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; ln;) {
		let t = ln;
		for (ln = void 0; t;) {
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
function mn(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function hn(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), vn(r), yn(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function gn(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (_n(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function _n(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Dn) || (e.globalVersion = Dn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !gn(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = an, r = Sn;
	an = e, Sn = !0;
	try {
		mn(e);
		let n = e.fn(e._value);
		(t.version === 0 || Tt(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		an = n, Sn = r, hn(e), e.flags &= -3;
	}
}
function vn(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) vn(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function yn(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function bn(e, t) {
	e.effect instanceof sn && (e = e.effect.fn);
	let n = new sn(e);
	t && nt(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function xn(e) {
	e.effect.stop();
}
var Sn = !0, Cn = [];
function wn() {
	Cn.push(Sn), Sn = !1;
}
function Tn() {
	let e = Cn.pop();
	Sn = e === void 0 || e;
}
function En(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = an;
		an = void 0;
		try {
			t();
		} finally {
			an = e;
		}
	}
}
var Dn = 0, On = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, kn = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!an || !Sn || an === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== an) t = this.activeLink = new On(an, this), an.deps ? (t.prevDep = an.depsTail, an.depsTail.nextDep = t, an.depsTail = t) : an.deps = an.depsTail = t, An(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = an.depsTail, t.nextDep = void 0, an.depsTail.nextDep = t, an.depsTail = t, an.deps === t && (an.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Dn++, this.notify(e);
	}
	notify(e) {
		fn();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			pn();
		}
	}
};
function An(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) An(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var jn = /* @__PURE__ */ new WeakMap(), Mn = /* @__PURE__ */ Symbol(""), Nn = /* @__PURE__ */ Symbol(""), Pn = /* @__PURE__ */ Symbol("");
function Fn(e, t, n) {
	if (Sn && an) {
		let t = jn.get(e);
		t || jn.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new kn()), r.map = t, r.key = n), r.track();
	}
}
function In(e, t, n, r, i, a) {
	let o = jn.get(e);
	if (!o) {
		Dn++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (fn(), t === "clear") o.forEach(s);
	else {
		let i = j(e), a = i && gt(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Pn || !ut(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Pn)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Mn)), at(e) && s(o.get(Nn)));
				break;
			case "delete":
				i || (s(o.get(Mn)), at(e) && s(o.get(Nn)));
				break;
			case "set": at(e) && s(o.get(Mn));
		}
	}
	pn();
}
function Ln(e, t) {
	let n = jn.get(e);
	return n && n.get(t);
}
function Rn(e) {
	let t = /* @__PURE__ */ P(e);
	return t === e || (Fn(t, "iterate", Pn), /* @__PURE__ */ Dr(e)) ? t : /* @__PURE__ */ Er(e) ? /* @__PURE__ */ Tr(e) ? t.map((e) => jr(Ar(e))) : t.map(jr) : t.map(Ar);
}
function zn(e) {
	return Fn(e = /* @__PURE__ */ P(e), "iterate", Pn), e;
}
function Bn(e, t) {
	return /* @__PURE__ */ Er(e) ? jr(/* @__PURE__ */ Tr(e) ? Ar(t) : t) : Ar(t);
}
var Vn = {
	__proto__: null,
	[Symbol.iterator]() {
		return Hn(this, Symbol.iterator, (e) => Bn(this, e));
	},
	concat(...e) {
		return Rn(this).concat(...e.map((e) => j(e) ? Rn(e) : e));
	},
	entries() {
		return Hn(this, "entries", (e) => (e[1] = Bn(this, e[1]), e));
	},
	every(e, t) {
		return Gn(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return Gn(this, "filter", e, t, (e) => e.map((e) => Bn(this, e)), arguments);
	},
	find(e, t) {
		return Gn(this, "find", e, t, (e) => Bn(this, e), arguments);
	},
	findIndex(e, t) {
		return Gn(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return Gn(this, "findLast", e, t, (e) => Bn(this, e), arguments);
	},
	findLastIndex(e, t) {
		return Gn(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return Gn(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return qn(this, "includes", e);
	},
	indexOf(...e) {
		return qn(this, "indexOf", e);
	},
	join(e) {
		return Rn(this).join(e);
	},
	lastIndexOf(...e) {
		return qn(this, "lastIndexOf", e);
	},
	map(e, t) {
		return Gn(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Jn(this, "pop");
	},
	push(...e) {
		return Jn(this, "push", e);
	},
	reduce(e, ...t) {
		return Kn(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return Kn(this, "reduceRight", e, t);
	},
	shift() {
		return Jn(this, "shift");
	},
	some(e, t) {
		return Gn(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Jn(this, "splice", e);
	},
	toReversed() {
		return Rn(this).toReversed();
	},
	toSorted(e) {
		return Rn(this).toSorted(e);
	},
	toSpliced(...e) {
		return Rn(this).toSpliced(...e);
	},
	unshift(...e) {
		return Jn(this, "unshift", e);
	},
	values() {
		return Hn(this, "values", (e) => Bn(this, e));
	}
};
function Hn(e, t, n) {
	let r = zn(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Dr(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Un(a.next(), n), i !== Wn[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => Un(a._next(), n);
	}
	return a;
}
function Un(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var Wn = Array.prototype;
function Gn(e, t, n, r, i, a) {
	let o = zn(e), s = o !== e && !/* @__PURE__ */ Dr(e), c = o[t];
	if (c !== Wn[t]) {
		let t = c.apply(e, a);
		return s ? Ar(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, Bn(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function Kn(e, t, n, r) {
	let i = zn(e), a = i !== e && !/* @__PURE__ */ Dr(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = Bn(e, t)), n.call(this, t, Bn(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? Bn(e, c) : c;
}
function qn(e, t, n) {
	let r = /* @__PURE__ */ P(e);
	Fn(r, "iterate", Pn);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Or(n[0]) ? (n[0] = /* @__PURE__ */ P(n[0]), r[t](...n)) : i;
}
function Jn(e, t, n = []) {
	wn(), fn();
	let r = (/* @__PURE__ */ P(e))[t].apply(e, n);
	return pn(), Tn(), r;
}
var Yn = /* @__PURE__ */ Xe("__proto__,__v_isRef,__isVue"), Xn = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(ut));
function Zn(e) {
	ut(e) || (e = String(e));
	let t = /* @__PURE__ */ P(this);
	return Fn(t, "has", e), t.hasOwnProperty(e);
}
var Qn = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? vr : _r : i ? gr : hr).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = j(e);
		if (!r) {
			let e;
			if (a && (e = Vn[t])) return e;
			if (t === "hasOwnProperty") return Zn;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Mr(e) ? e : n);
		if ((ut(t) ? Xn.has(t) : Yn(t)) || (r || Fn(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Mr(o)) {
			let e = a && gt(t) ? o : o.value;
			return r && N(e) ? /* @__PURE__ */ Sr(e) : e;
		}
		return N(o) ? r ? /* @__PURE__ */ Sr(o) : /* @__PURE__ */ br(o) : o;
	}
}, $n = class extends Qn {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = j(e) && gt(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Er(i);
			if (!/* @__PURE__ */ Dr(n) && !/* @__PURE__ */ Er(n) && (i = /* @__PURE__ */ P(i), n = /* @__PURE__ */ P(n)), !a && /* @__PURE__ */ Mr(i) && !/* @__PURE__ */ Mr(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : A(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Mr(e) ? e : r);
		return e === /* @__PURE__ */ P(r) && s && (o ? Tt(n, i) && In(e, "set", t, n, i) : In(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = A(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && In(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return ut(t) && Xn.has(t) || Fn(e, "has", t), n;
	}
	ownKeys(e) {
		return Fn(e, "iterate", j(e) ? "length" : Mn), Reflect.ownKeys(e);
	}
}, er = class extends Qn {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, tr = /* @__PURE__ */ new $n(), nr = /* @__PURE__ */ new er(), rr = /* @__PURE__ */ new $n(!0), ir = /* @__PURE__ */ new er(!0), ar = (e) => e, or = (e) => Reflect.getPrototypeOf(e);
function sr(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ P(i), o = at(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? ar : t ? jr : Ar;
		return !t && Fn(a, "iterate", c ? Nn : Mn), nt(Object.create(l), { next() {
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
function cr(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function lr(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ P(r), a = /* @__PURE__ */ P(n);
			e || (Tt(n, a) && Fn(i, "get", n), Fn(i, "get", a));
			let { has: o } = or(i), s = t ? ar : e ? jr : Ar;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && Fn(/* @__PURE__ */ P(t), "iterate", Mn), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ P(n), i = /* @__PURE__ */ P(t);
			return e || (Tt(t, i) && Fn(r, "has", t), Fn(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ P(a), s = t ? ar : e ? jr : Ar;
			return !e && Fn(o, "iterate", Mn), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return nt(n, e ? {
		add: cr("add"),
		set: cr("set"),
		delete: cr("delete"),
		clear: cr("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ P(this), r = or(n), i = /* @__PURE__ */ P(e), a = !t && !/* @__PURE__ */ Dr(e) && !/* @__PURE__ */ Er(e) ? i : e;
			return r.has.call(n, a) || Tt(e, a) && r.has.call(n, e) || Tt(i, a) && r.has.call(n, i) || (n.add(a), In(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Dr(n) || /* @__PURE__ */ Er(n) || (n = /* @__PURE__ */ P(n));
			let r = /* @__PURE__ */ P(this), { has: i, get: a } = or(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ P(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? Tt(n, s) && In(r, "set", e, n, s) : In(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ P(this), { has: n, get: r } = or(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ P(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && In(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ P(this), t = e.size !== 0, n = e.clear();
			return t && In(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = sr(r, e, t);
	}), n;
}
function ur(e, t) {
	let n = lr(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(A(n, i) && i in r ? n : r, i, a);
}
var dr = { get: /* @__PURE__ */ ur(!1, !1) }, fr = { get: /* @__PURE__ */ ur(!1, !0) }, pr = { get: /* @__PURE__ */ ur(!0, !1) }, mr = { get: /* @__PURE__ */ ur(!0, !0) }, hr = /* @__PURE__ */ new WeakMap(), gr = /* @__PURE__ */ new WeakMap(), _r = /* @__PURE__ */ new WeakMap(), vr = /* @__PURE__ */ new WeakMap();
function yr(e) {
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
function br(e) {
	return /* @__PURE__ */ Er(e) ? e : wr(e, !1, tr, dr, hr);
}
// @__NO_SIDE_EFFECTS__
function xr(e) {
	return wr(e, !1, rr, fr, gr);
}
// @__NO_SIDE_EFFECTS__
function Sr(e) {
	return wr(e, !0, nr, pr, _r);
}
// @__NO_SIDE_EFFECTS__
function Cr(e) {
	return wr(e, !0, ir, mr, vr);
}
function wr(e, t, n, r, i) {
	if (!N(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = yr(mt(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Tr(e) {
	return /* @__PURE__ */ Er(e) ? /* @__PURE__ */ Tr(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Er(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Dr(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Or(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ P(t) : e;
}
function kr(e) {
	return !A(e, "__v_skip") && Object.isExtensible(e) && Dt(e, "__v_skip", !0), e;
}
var Ar = (e) => N(e) ? /* @__PURE__ */ br(e) : e, jr = (e) => N(e) ? /* @__PURE__ */ Sr(e) : e;
// @__NO_SIDE_EFFECTS__
function Mr(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return Pr(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Nr(e) {
	return Pr(e, !0);
}
function Pr(e, t) {
	return /* @__PURE__ */ Mr(e) ? e : new Fr(e, t);
}
var Fr = class {
	constructor(e, t) {
		this.dep = new kn(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ P(e), this._value = t ? e : Ar(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Dr(e) || /* @__PURE__ */ Er(e);
		e = n ? e : /* @__PURE__ */ P(e), Tt(e, t) && (this._rawValue = e, this._value = n ? e : Ar(e), this.dep.trigger());
	}
};
function Ir(e) {
	e.dep && e.dep.trigger();
}
function Lr(e) {
	return /* @__PURE__ */ Mr(e) ? e.value : e;
}
function Rr(e) {
	return M(e) ? e() : Lr(e);
}
var zr = {
	get: (e, t, n) => t === "__v_raw" ? e : Lr(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Mr(i) && !/* @__PURE__ */ Mr(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Br(e) {
	return /* @__PURE__ */ Tr(e) ? e : new Proxy(e, zr);
}
var Vr = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new kn(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function Hr(e) {
	return new Vr(e);
}
// @__NO_SIDE_EFFECTS__
function Ur(e) {
	let t = j(e) ? Array(e.length) : {};
	for (let n in e) t[n] = qr(e, n);
	return t;
}
var Wr = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = ut(t) ? t : String(t), this._raw = /* @__PURE__ */ P(e);
		let r = !0, i = e;
		if (!j(e) || ut(this._key) || !gt(this._key)) do
			r = !/* @__PURE__ */ Or(i) || /* @__PURE__ */ Dr(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = Lr(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ Mr(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ Mr(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return Ln(this._raw, this._key);
	}
}, Gr = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function Kr(e, t, n) {
	return /* @__PURE__ */ Mr(e) ? e : M(e) ? new Gr(e) : N(e) && arguments.length > 1 ? qr(e, t, n) : /* @__PURE__ */ F(e);
}
function qr(e, t, n) {
	return new Wr(e, t, n);
}
var Jr = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new kn(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Dn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && an !== this) return dn(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return _n(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Yr(e, t, n = !1) {
	let r, i;
	return M(e) ? r = e : (r = e.get, i = e.set), new Jr(r, i, n);
}
var Xr = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, Zr = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, Qr = {}, $r = /* @__PURE__ */ new WeakMap(), ei = void 0;
function ti() {
	return ei;
}
function ni(e, t = !1, n = ei) {
	if (n) {
		let t = $r.get(n);
		t || $r.set(n, t = []), t.push(e);
	}
}
function ri(e, t, n = k) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ Dr(e) || i === !1 || i === 0 ? ii(e, 1) : ii(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ Mr(e) ? (d = () => e.value, m = /* @__PURE__ */ Dr(e)) : /* @__PURE__ */ Tr(e) ? (d = () => l(e), m = !0) : j(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ Tr(e) || /* @__PURE__ */ Dr(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ Mr(e)) return e.value;
		if (/* @__PURE__ */ Tr(e)) return l(e);
		if (M(e)) return c ? c(e, 2) : e();
	})) : d = M(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			wn();
			try {
				f();
			} finally {
				Tn();
			}
		}
		let t = ei;
		ei = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			ei = t;
		}
	} : Qe, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => ii(e(), t);
	}
	let g = nn(), _ = () => {
		u.stop(), g && g.active && rt(g.effects, u);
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
	let v = h ? Array(e.length).fill(Qr) : Qr, y = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => Tt(e, v[t])) : Tt(n, v))) {
					let e = ei;
					wn();
					try {
						f && f(), ei = u;
						let e = [
							n,
							v === Qr ? void 0 : h && v[0] === Qr ? [] : v,
							p
						];
						v = n, c ? c(t, 3, e) : t(...e);
					} finally {
						ei = e, Tn();
					}
				}
			} else u.run();
		}
	};
	return s && s(y), u = new sn(d), u.scheduler = o ? () => o(y, !1) : y, p = (e) => ni(e, !1, u), f = u.onStop = () => {
		let e = $r.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			$r.delete(u);
		}
	}, t ? r ? y(!0) : v = u.run() : o ? o(y.bind(null, !0), !0) : u.run(), _.pause = u.pause.bind(u), _.resume = u.resume.bind(u), _.stop = _, _;
}
function ii(e, t = Infinity, n) {
	if (t <= 0 || !N(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Mr(e)) ii(e.value, t, n);
	else if (j(e)) for (let r = 0; r < e.length; r++) ii(e[r], t, n);
	else if (ot(e) || at(e)) e.forEach((e) => {
		ii(e, t, n);
	});
	else if (ht(e)) {
		for (let r in e) ii(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && ii(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var ai = [];
function oi(e) {
	ai.push(e);
}
function si() {
	ai.pop();
}
function ci(e, t) {}
var li = {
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
}, ui = {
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
function di(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		pi(e, t, n);
	}
}
function fi(e, t, n, r) {
	if (M(e)) {
		let i = di(e, t, n, r);
		return i && dt(i) && i.catch((e) => {
			pi(e, t, n);
		}), i;
	}
	if (j(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(fi(e[a], t, n, r));
		return i;
	}
}
function pi(e, t, n, r = !0) {
	let i = t ? t.vnode : null, { errorHandler: a, throwUnhandledErrorInProduction: o } = t && t.appContext.config || k;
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
			wn(), di(a, null, 10, [
				e,
				i,
				o
			]), Tn();
			return;
		}
	}
	mi(e, n, i, r, o);
}
function mi(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var hi = [], gi = -1, _i = [], vi = null, yi = 0, bi = /* @__PURE__ */ Promise.resolve(), xi = null;
function Si(e) {
	let t = xi || bi;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ci(e) {
	let t = gi + 1, n = hi.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = hi[r], a = ji(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function wi(e) {
	if (!(e.flags & 1)) {
		let t = ji(e), n = hi[hi.length - 1];
		!n || !(e.flags & 2) && t >= ji(n) ? hi.push(e) : hi.splice(Ci(t), 0, e), e.flags |= 1, Ti();
	}
}
function Ti() {
	xi ||= bi.then(Mi);
}
function Ei(e) {
	if (!j(e)) vi && e.id === -1 ? vi.splice(yi + 1, 0, e) : e.flags & 1 || (_i.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) _i.push(e[t]);
	Ti();
}
function Di(e, t, n, r = gi + 1) {
	for (; r < hi.length; r++) {
		let n = hi[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			hi.splice(r, 1), r = e ? r - 1 : gi, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Oi(e, t, n = 0) {
	if (_i.length) {
		let e = _i, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < _i.length; i++) {
				let a = _i[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? _i[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => ji(e) - ji(t));
		if (_i.length = r, vi) {
			for (let e = 0; e < i.length; e++) vi.push(i[e]);
			return;
		}
		for (vi = i, yi = 0; yi < vi.length; yi++) {
			let e = vi[yi];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		vi = null, yi = 0;
	}
}
var ki = !1;
function Ai(e, t) {
	if (ki) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(_i);
	e(), ki = !0;
	try {
		Di(void 0, t), Oi(void 0, n, t);
	} finally {
		ki = !1;
	}
}
var ji = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function Mi(e) {
	try {
		for (gi = 0; gi < hi.length; gi++) {
			let e = hi[gi];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), di(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; gi < hi.length; gi++) {
			let e = hi[gi];
			e && (e.flags &= -2);
		}
		gi = -1, hi.length = 0, Oi(e), xi = null, (hi.length || _i.length) && Mi(e);
	}
}
var Ni, Pi = [];
function Fi(e, t) {
	Ni = e, Ni ? (Ni.enabled = !0, Pi.forEach(({ event: e, args: t }) => Ni.emit(e, ...t)), Pi = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		Fi(e, t);
	}), setTimeout(() => {
		Ni || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, Pi = []);
	}, 3e3)) : Pi = [];
}
var Ii = null, Li = null;
function Ri(e) {
	let t = Ii;
	return Ii = e, Li = e && e.type.__scopeId || null, t;
}
function zi(e) {
	Li = e;
}
function Bi() {
	Li = null;
}
var Vi = (e) => Hi;
function Hi(e, t = Ii, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Wc(-1);
		let i = Ri(t), a = Bc.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Bc.length; e > a; e--) Hc();
			Ri(i), r._d && Wc(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Ui(e, t) {
	if (Ii === null) return e;
	let n = Nl(Ii), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = k] = t[e];
		i && (M(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && ii(a), r.push({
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
function Wi(e, t, n, r) {
	let i = e.dirs, a = t && t.dirs;
	for (let o = 0; o < i.length; o++) {
		let s = i[o];
		a && (s.oldValue = a[o].value);
		let c = s.dir[r];
		c && (wn(), fi(c, n, 8, [
			e.el,
			s,
			e,
			t
		]), Tn());
	}
}
function Gi(e, t) {
	if (hl) {
		let n = hl.provides, r = hl.parent && hl.parent.provides;
		r === n && (n = hl.provides = Object.create(r)), n[e] = t;
	}
}
function Ki(e, t, n = !1) {
	let r = gl();
	if (r || Ms) {
		let i = Ms ? Ms._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && M(t) ? t.call(r && r.proxy) : t;
	}
}
function qi() {
	return !!(gl() || Ms);
}
var Ji = /* @__PURE__ */ Symbol.for("v-scx"), Yi = () => Ki(Ji);
function Xi(e, t) {
	return ea(e, null, t);
}
function Zi(e, t) {
	return ea(e, null, { flush: "post" });
}
function Qi(e, t) {
	return ea(e, null, { flush: "sync" });
}
function $i(e, t, n) {
	return ea(e, t, n);
}
function ea(e, t, n = k) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = nt({}, n), c = t && r || !t && a !== "post", l;
	if (Sl) {
		if (a === "sync") {
			let e = Yi();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = Qe, e.resume = Qe, e.pause = Qe, e;
		}
	}
	let u = hl;
	s.call = (e, t, n) => fi(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, dc(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : wi(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = ri(e, t, s);
	return Sl && (l ? l.push(f) : c && f()), f;
}
function ta(e, t, n) {
	let r = this.proxy, i = lt(e) ? e.includes(".") ? na(r, e) : () => r[e] : e.bind(r, r), a;
	M(t) ? a = t : (a = t.handler, n = t);
	let o = yl(this), s = ea(i, a.bind(r), n);
	return o(), s;
}
function na(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var ra = /* @__PURE__ */ new WeakMap(), ia = /* @__PURE__ */ Symbol("_vte"), aa = (e) => e.__isTeleport, oa = (e) => e && (e.disabled || e.disabled === ""), sa = (e) => e && (e.defer || e.defer === ""), ca = (e) => typeof SVGElement < "u" && e instanceof SVGElement, la = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, ua = (e, t) => {
	let n = e && e.to;
	return lt(n) ? t ? t(n) : null : n;
}, da = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = oa(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = oa(e.props), r = e.target = ua(e.props, m), a = ga(r, e, h, p);
			r && (o !== "svg" && ca(r) ? o = "svg" : o !== "mathml" && la(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ha(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (ra.get(e) === t) {
					if (ra.delete(e), oa(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), ha(e, !0);
					}
					x(e);
				}
			};
			ra.set(e, t), dc(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), sa(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), ha(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = ra.get(e);
			if (u) {
				u.flags |= 8, ra.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = oa(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || ca(p) ? o = "svg" : (o === "mathml" || la(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), vc(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : fa(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = ua(t.props, m);
				e && (t.target = e, fa(t, e, null, l, 0));
			} else g && fa(t, p, h, l, 1);
			ha(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = oa(f), m = a || !p, h = ra.get(e);
		if (h && (h.flags |= 8, ra.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: fa,
	hydrate: pa
};
function fa(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !ra.has(e) && (!d || oa(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function pa(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
	let m = t.target = ua(t.props, c), h = oa(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (p(e, t), f(m, c), t.targetAnchor || ga(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || ga(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ha(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var ma = da;
function ha(e, t) {
	let n = e.ctx;
	if (n && n.ut) {
		let r, i;
		for (t ? (r = e.el, i = e.anchor) : (r = e.targetStart, i = e.targetAnchor); r && r !== i;) r.nodeType === 1 && r.setAttribute("data-v-owner", n.uid), r = r.nextSibling;
		n.ut();
	}
}
function ga(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[ia] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var _a = /* @__PURE__ */ Symbol("_leaveCb"), va = /* @__PURE__ */ Symbol("_enterCb");
function ya() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Eo(() => {
		e.isMounted = !0;
	}), ko(() => {
		e.isUnmounting = !0;
	}), e;
}
var ba = [Function, Array], xa = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: ba,
	onEnter: ba,
	onAfterEnter: ba,
	onEnterCancelled: ba,
	onBeforeLeave: ba,
	onLeave: ba,
	onAfterLeave: ba,
	onLeaveCancelled: ba,
	onBeforeAppear: ba,
	onAppear: ba,
	onAfterAppear: ba,
	onAppearCancelled: ba
}, Sa = {
	name: "BaseTransition",
	props: xa,
	setup(e, { slots: t }) {
		let n = gl(), r = ya();
		return () => {
			let i = t.default && Aa(t.default(), !0), a = i && i.length ? Ca(i) : n.subTree ? al() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ P(e), { mode: s } = o;
			if (r.isLeaving) return Da(a);
			let c = Oa(a);
			if (!c) return Da(a);
			let l = Ea(c, o, r, n, (e) => l = e);
			c.type !== Rc && ka(c, l);
			let u = n.subTree && Oa(n.subTree);
			if (u && u.type !== Rc && !Yc(u, c) && ja(n.subTree)) {
				let e = Ea(u, o, r, n);
				if (ka(u, e), s === "out-in" && c.type !== Rc) return r.isLeaving = !0, e.afterLeave = () => {
					r.isLeaving = !1, n.job.flags & 8 || n.update(), delete e.afterLeave, u = void 0;
				}, Da(a);
				s === "in-out" && c.type !== Rc ? e.delayLeave = (e, t, n) => {
					let i = Ta(r, u);
					i[String(u.key)] = u, e[_a] = () => {
						t(), e[_a] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function Ca(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Rc) {
			t = n;
			break;
		}
	}
	return t;
}
var wa = Sa;
function Ta(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function Ea(e, t, n, r, i) {
	let { appear: a, mode: o, persisted: s = !1, onBeforeEnter: c, onEnter: l, onAfterEnter: u, onEnterCancelled: d, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = Ta(n, e), S = (e, t) => {
		e && fi(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), j(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: o,
		persisted: s,
		beforeEnter(t) {
			let r = c;
			if (!n.isMounted) {
				if (a) r = g || c;
				else return;
			}
			t[_a] && t[_a](!0);
			let i = x[b];
			if (i && Yc(e, i)) {
				let e = i.el[_a];
				if (!e) {
					let t = ja(i);
					e = t && t.el[_a];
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
			t[va] = (e) => {
				s || (s = !0, S(e ? o : i, [t]), w.delayedLeave && w.delayedLeave(), t[va] = void 0);
			};
			let c = t[va].bind(null, !1);
			r ? C(r, [t, c]) : c();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[va] && t[va](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[_a] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[_a] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[_a].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let a = Ea(e, t, n, r, i);
			return i && i(a), a;
		}
	};
	return w;
}
function Da(e) {
	if (mo(e)) return e = nl(e), e.children = null, e;
}
function Oa(e) {
	if (!mo(e)) return aa(e.type) && e.children ? Ca(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && M(n.default)) return n.default();
	}
}
function ka(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		ka(aa(n.type) && Oa(n) || n, t);
	} else if (e.shapeFlag & 128) e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	else if (e.transition = t, e.type === Ic && j(e.children)) {
		let n = Bs(e.children, !1);
		n && ka(n, t);
	}
}
function Aa(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === Ic ? (o.patchFlag & 128 && i++, r = r.concat(Aa(o.children, t, s))) : (t || o.type !== Rc) && r.push(s == null ? o : nl(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function ja(e) {
	if (e.component) return ja(e.component.subTree);
	if (e.type === Ic) {
		let t = j(e.children) && Bs(e.children, !1);
		return t ? ja(t) : void 0;
	}
	if (e.type !== Rc) return e;
}
// @__NO_SIDE_EFFECTS__
function Ma(e, t) {
	return M(e) ? /* @__PURE__ */ nt({ name: e.name }, t, { setup: e }) : e;
}
function Na() {
	let e = gl();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Pa(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function Fa(e) {
	let t = gl(), n = /* @__PURE__ */ Nr(null);
	if (t) {
		let r = t.refs === k ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function Ia(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var La = /* @__PURE__ */ new WeakMap();
function Ra(e, t, n, r, i = !1) {
	if (j(e)) {
		e.forEach((e, a) => Ra(e, t && (j(t) ? t[a] : t), n, r, i));
		return;
	}
	if (uo(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && Ra(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Nl(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === k ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ P(d), p = d === k ? $e : (e) => !Ia(u, e) && A(f, e), m = (e, t) => !(t && Ia(u, t));
	if (l != null && l !== c) {
		if (za(t), lt(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ Mr(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (M(c)) di(c, s, 12, [o, u]);
	else {
		let t = lt(c), r = /* @__PURE__ */ Mr(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? p(c) ? d[c] : u[c] : m(c) || !e.k ? c.value : u[e.k];
					if (i) j(n) && rt(n, a);
					else if (j(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], p(c) && (d[c] = u[c]);
					else {
						let t = [a];
						m(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, p(c) && (d[c] = o)) : r && (m(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), La.delete(e);
				};
				t.id = -1, La.set(e, t), dc(t, n);
			} else za(e), s();
		}
	}
}
function za(e) {
	let t = La.get(e);
	t && (t.flags |= 8, La.delete(e));
}
var Ba = !1, Va = () => {
	Ba ||= (console.error("Hydration completed but contains mismatches."), !0);
}, Ha = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", Ua = (e) => e.namespaceURI.includes("MathML"), Wa = (e) => {
	if (e.nodeType === 1) {
		if (Ha(e)) return "svg";
		if (Ua(e)) return "mathml";
	}
}, Ga = (e) => e.nodeType === 8;
function Ka(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: c, createComment: l } } = e, u = (e, t) => {
		t.hasChildNodes() ? (d(t.firstChild, e, null, null, null), Oi(), t._vnode = e) : (n(null, e, t), Oi(), t._vnode = e);
	}, d = (n, r, s, l, u, y = !1) => {
		y ||= !!r.dynamicChildren;
		let b = Ga(n) && n.data === "[", x = () => h(n, r, s, l, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: T } = r, E = n.nodeType;
		r.el = n, T === -2 && (y = !1, r.dynamicChildren = null);
		let D = null;
		switch (S) {
			case Lc:
				E === 3 ? (n.data !== r.children && (Va(), n.data = r.children), D = a(n)) : r.children === "" ? (c(r.el = i(""), o(n), n), D = n) : D = x();
				break;
			case Rc:
				v(n) ? (D = a(n), _(r.el = n.content.firstChild, n, s)) : D = E !== 8 || b ? x() : a(n);
				break;
			case zc:
				if (b && (n = a(n), E = n.nodeType), E === 1 || E === 3) {
					D = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += D.nodeType === 1 ? D.outerHTML : D.data), t === r.staticCount - 1 && (r.anchor = D), D = a(D);
					return b ? a(D) : D;
				}
				x();
				break;
			case Ic:
				D = b ? m(n, r, s, l, u, y) : x();
				break;
			default: if (w & 1) D = (E !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !v(n) ? x() : f(n, r, s, l, u, y);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (D = b ? g(n) : Ga(n) && n.data === "teleport start" ? g(n, n.data, "teleport end") : a(n), t(r, e, null, s, l, Wa(e), y), (uo(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = $c(zc), t.anchor = D ? D.previousSibling : e.lastChild) : t = n.nodeType === 3 ? rl("") : $c(n.nodeType === 8 ? Rc : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? D = E === 8 ? r.type.hydrate(n, r, s, l, u, y, e, p) : x() : w & 128 && (D = r.type.hydrate(n, r, s, l, Wa(o(n)), u, y, e, d));
		}
		return C != null && Ra(C, null, l, r), D;
	}, f = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: c, dynamicProps: l, props: u, patchFlag: d, shapeFlag: f, dirs: m, transition: h } = t, g = c === "input" || c === "option", y = !!l;
		if (g || y || d !== -1) {
			m && Wi(t, null, n, "created");
			let c = !1;
			if (v(e)) {
				c = _c(null, h) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (c) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), h.beforeEnter(r);
				}
				_(r, e, n), t.el = e = r;
			}
			if (f & 16 && !(u && (u.innerHTML || u.textContent))) {
				let r = p(e.firstChild, t, e, n, i, a, o);
				for (r && !Za(e, 1) && Va(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (f & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (Za(e, 0) || Va(), e.textContent = t.children);
			}
			if (u) {
				if (g || y || !o || d & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in u) if (g && (a.endsWith("value") || a === "indeterminate") || et(a) && !_t(a) || a[0] === "." || t && !_t(a) || l && l.includes(a)) {
						if (Ja(e, a, u[a])) continue;
						r(e, a, null, u[a], i, n);
					}
				} else if (u.onClick) r(e, "onClick", null, u.onClick, void 0, n);
				else if (d & 4 && /* @__PURE__ */ Tr(u.style)) for (let e in u.style) u.style[e];
			}
			let b;
			(b = u && u.onVnodeBeforeMount) && ul(b, n, t), m && Wi(t, null, n, "beforeMount"), ((b = u && u.onVnodeMounted) || m || c) && Nc(() => {
				b && ul(b, n, t), c && h.enter(e), m && Wi(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, p = (e, t, r, o, s, l, u) => {
		u ||= !!t.dynamicChildren;
		let f = t.children, p = f.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? f[t] : f[t] = ol(f[t]), g = h.type === Lc;
			e ? (g && !u && t + 1 < p && ol(f[t + 1]).type === Lc && (c(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = d(e, h, o, s, l, u)) : g && !h.children ? c(h.el = i(""), r) : (m || (m = !0, Za(r, 1) || Va()), n(null, h, r, null, o, s, Wa(r), l));
		}
		return e;
	}, m = (e, t, n, r, i, s) => {
		let { slotScopeIds: u } = t;
		u && (i = i ? i.concat(u) : u);
		let d = o(e), f = p(a(e), t, d, n, r, i, s);
		return f && Ga(f) && f.data === "]" ? a(t.anchor = f) : (Va(), c(t.anchor = l("]"), d, f), f);
	}, h = (e, t, r, i, c, l) => {
		if ($a(e, t) || Va(), t.el = null, l) {
			let t = g(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, Wa(d), c), r && (r.vnode.el = t.el, Ks(r, t.el)), u;
	}, g = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && Ga(e) && (e.data === t && r++, e.data === n)) {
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
var qa = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function Ja(e, t, n) {
	return qa.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var Ya = "data-allow-mismatch", Xa = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function Za(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(Ya);) e = e.parentElement;
	return Qa(e && e.getAttribute(Ya), t);
}
function Qa(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(Xa[t]);
	}
}
function $a(e, t) {
	return Za(e.parentElement, 1) || eo(e) || to(t);
}
function eo(e) {
	return e.nodeType === 1 && Qa(e.getAttribute(Ya), 1);
}
function to({ props: e }) {
	let t = e && e[Ya];
	return typeof t == "string" && Qa(t, 1);
}
var no = jt().requestIdleCallback || ((e) => setTimeout(e, 1)), ro = jt().cancelIdleCallback || ((e) => clearTimeout(e)), io = (e = 1e4) => (t) => {
	let n = no(t, { timeout: e });
	return () => ro(n);
};
function ao(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var oo = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (ao(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, so = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, co = (e = []) => (t, n) => {
	lt(e) && (e = [e]);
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
function lo(e, t) {
	if (Ga(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Ga(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var uo = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function fo(e) {
	M(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ Ma({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => lo(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = hl;
			if (Pa(e), u) return () => po(u, e);
			let t = (t) => {
				l = null, pi(t, e, 13, !r);
			};
			if (s && e.suspense || Sl) return p().then((t) => () => po(t, e)).catch((e) => (t(e), () => r ? $c(r, { error: e }) : null));
			let a = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(), d = /* @__PURE__ */ F(!!i), f, m;
			return Ao(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && mo(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return po(u, e);
				if (c.value && r) return $c(r, { error: c.value });
				if (n && !d.value) return po(n, e);
			};
		}
	});
}
function po(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = $c(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var mo = (e) => e.type.__isKeepAlive, ho = {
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
		let n = gl(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), dc(() => {
				a.isDeactivated = !1, a.a && Et(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && ul(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = e.component;
			xc(t.m), xc(t.a), l(e, f, null, 1, s), dc(() => {
				t.da && Et(t.da);
				let n = e.props && e.props.onVnodeUnmounted;
				n && ul(n, t.parent, e), t.isDeactivated = !0;
			}, s);
		};
		function p(e) {
			xo(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = Pl(uo(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !Yc(t, o)) ? p(t) : o && (xo(o), t && xo(t)), i.delete(e), a.delete(e);
		}
		$i(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => go(e, t)), t && m((e) => !go(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			g != null && (Cc(n.subTree.type) ? dc(() => {
				let e = So(n.subTree);
				e.component && i.set(g, e);
			}, n.subTree.suspense) : i.set(g, So(n.subTree)));
		};
		return Eo(_), Oo(_), ko(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = So(t);
				if (e.type === i.type && e.key === i.key) {
					xo(i);
					let e = i.component.da;
					e && dc(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!Jc(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = So(r);
			if (s.type === Rc) return o = null, s;
			let c = s.type, l = Pl(uo(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !go(u, l)) || d && l && go(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = nl(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && ka(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, Cc(r.type) ? r : s;
		};
	}
};
function go(e, t) {
	return j(e) ? e.some((e) => go(e, t)) : lt(e) ? e.split(",").includes(t) : ct(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function _o(e, t) {
	yo(e, "a", t);
}
function vo(e, t) {
	yo(e, "da", t);
}
function yo(e, t, n = hl) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (Co(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) mo(e.parent.vnode) && bo(r, t, n, e), e = e.parent;
	}
}
function bo(e, t, n, r) {
	let i = Co(t, e, r, !0);
	Ao(() => {
		rt(r[t], i);
	}, n);
}
function xo(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function So(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function Co(e, t, n = hl, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			wn();
			let i = yl(n), a = fi(t, n, e, r);
			return i(), Tn(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var wo = (e) => (t, n = hl) => {
	Sl && e !== "sp" || Co(e, (...e) => t(...e), n);
}, To = wo("bm"), Eo = wo("m"), Do = wo("bu"), Oo = wo("u"), ko = wo("bum"), Ao = wo("um"), jo = wo("sp"), Mo = wo("rtg"), No = wo("rtc");
function Po(e, t = hl) {
	Co("ec", e, t);
}
var Fo = "components", Io = "directives";
function Lo(e, t) {
	return Vo(Fo, e, !0, t) || e;
}
var Ro = /* @__PURE__ */ Symbol.for("v-ndc");
function zo(e) {
	return lt(e) ? Vo(Fo, e, !1) || e : e || Ro;
}
function Bo(e) {
	return Vo(Io, e);
}
function Vo(e, t, n = !0, r = !1) {
	let i = Ii || hl;
	if (i) {
		let n = i.type;
		if (e === Fo) {
			let e = Pl(n, !1);
			if (e && (e === t || e === bt(t) || e === Ct(bt(t)))) return n;
		}
		let a = Ho(i[e] || n[e], t) || Ho(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Ho(e, t) {
	return e && (e[t] || e[bt(t)] || e[Ct(bt(t))]);
}
function Uo(e, t, n, r) {
	let i, a = n && n[r], o = j(e);
	if (o || lt(e)) {
		let n = o && /* @__PURE__ */ Tr(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Dr(e), s = /* @__PURE__ */ Er(e), e = zn(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? jr(Ar(e[n])) : Ar(e[n]) : e[n], n, void 0, a && a[n]);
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
function Wo(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (j(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function Go(e, t, n, r, i, a) {
	if (n ??= {}, Ii.ce || Ii.parent && uo(Ii.parent) && Ii.parent.ce) {
		let e = a != null && n.key == null ? nt({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), I(), qc(Ic, null, [$c("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Bc.length;
	I();
	let c;
	try {
		let i = o && Ko(o(n)), s = n.key || a || i && i.key;
		c = qc(Ic, { key: (s && !ut(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Bc.length; e > s; e--) Hc();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Ko(e) {
	return e.some((e) => !Jc(e) || !(e.type === Rc || e.type === Ic && !Ko(e.children))) ? e : null;
}
function qo(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : wt(r)] = e[r];
	return n;
}
var Jo = (e) => e ? xl(e) ? Nl(e) : Jo(e.parent) : null, Yo = /* @__PURE__ */ nt(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Jo(e.parent),
	$root: (e) => Jo(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => ys(e),
	$forceUpdate: (e) => e.f ||= () => {
		wi(e.update);
	},
	$nextTick: (e) => e.n ||= Si.bind(e.proxy),
	$watch: (e) => ta.bind(e)
}), Xo = (e, t) => e !== k && !e.__isScriptSetup && A(e, t), Zo = {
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
			else if (Xo(r, t)) return o[t] = 1, r[t];
			else if (i !== k && A(i, t)) return o[t] = 2, i[t];
			else if (A(a, t)) return o[t] = 3, a[t];
			else if (n !== k && A(n, t)) return o[t] = 4, n[t];
			else ms && (o[t] = 0);
		}
		let l = Yo[t], u, d;
		if (l) return t === "$attrs" && Fn(e.attrs, "get", ""), l(e);
		if ((u = s.__cssModules) && (u = u[t])) return u;
		if (n !== k && A(n, t)) return o[t] = 4, n[t];
		if (d = c.config.globalProperties, A(d, t)) return d[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Xo(i, t) ? (i[t] = n, !0) : r !== k && A(r, t) ? (r[t] = n, !0) : A(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || e !== k && s[0] !== "$" && A(e, s) || Xo(t, s) || A(a, s) || A(r, s) || A(Yo, s) || A(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? A(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, Qo = /* @__PURE__ */ nt({}, Zo, {
	get(e, t) {
		if (t !== Symbol.unscopables) return Zo.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !Mt(t);
	}
});
function $o() {
	return null;
}
function es() {
	return null;
}
function ts(e) {}
function ns(e) {}
function rs() {
	return null;
}
function is() {}
function as(e, t) {
	return null;
}
function os() {
	return cs("useSlots").slots;
}
function ss() {
	return cs("useAttrs").attrs;
}
function cs(e) {
	let t = gl();
	return t.setupContext ||= Ml(t);
}
function ls(e) {
	return j(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function us(e, t) {
	let n = ls(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? j(r) || M(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function ds(e, t) {
	return !e || !t ? e || t : j(e) && j(t) ? e.concat(t) : nt({}, ls(e), ls(t));
}
function fs(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function ps(e) {
	let t = gl(), n = Sl, r = e();
	bl(), n && vl(!1);
	let i = () => {
		yl(t), n && vl(!0);
	}, a = () => {
		gl() !== t && t.scope.off(), bl(), n && vl(!1);
	};
	return dt(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var ms = !0;
function hs(e) {
	let t = ys(e), n = e.proxy, r = e.ctx;
	ms = !1, t.beforeCreate && _s(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: v, destroyed: y, unmounted: b, render: x, renderTracked: S, renderTriggered: C, errorCaptured: w, serverPrefetch: T, expose: E, inheritAttrs: D, components: ee, directives: te, filters: ne } = t;
	if (l && gs(l, r, null), o) for (let e in o) {
		let t = o[e];
		M(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		N(t) && (e.data = /* @__PURE__ */ br(t));
	}
	if (ms = !0, a) for (let e in a) {
		let t = a[e], i = R({
			get: M(t) ? t.bind(n, n) : M(t.get) ? t.get.bind(n, n) : Qe,
			set: !M(t) && M(t.set) ? t.set.bind(n) : Qe
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (s) for (let e in s) vs(s[e], r, n, e);
	if (c) {
		let e = M(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Gi(t, e[t]);
		});
	}
	u && _s(u, e, "c");
	function O(e, t) {
		j(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (O(To, d), O(Eo, f), O(Do, p), O(Oo, m), O(_o, h), O(vo, g), O(Po, w), O(No, S), O(Mo, C), O(ko, v), O(Ao, b), O(jo, T), j(E)) {
		if (E.length) {
			let t = e.exposed ||= {};
			E.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	x && e.render === Qe && (e.render = x), D != null && (e.inheritAttrs = D), ee && (e.components = ee), te && (e.directives = te), T && Pa(e);
}
function gs(e, t, n = Qe) {
	j(e) && (e = ws(e));
	for (let n in e) {
		let r = e[n], i;
		i = N(r) ? "default" in r ? Ki(r.from || n, r.default, !0) : Ki(r.from || n) : Ki(r), /* @__PURE__ */ Mr(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function _s(e, t, n) {
	fi(j(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function vs(e, t, n, r) {
	let i = r.includes(".") ? na(n, r) : () => n[r];
	if (lt(e)) {
		let n = t[e];
		M(n) && $i(i, n);
	} else if (M(e)) $i(i, e.bind(n));
	else if (N(e)) {
		if (j(e)) e.forEach((e) => vs(e, t, n, r));
		else {
			let r = M(e.handler) ? e.handler.bind(n) : t[e.handler];
			M(r) && $i(i, r, e);
		}
	}
}
function ys(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => bs(c, e, o, !0)), bs(c, t, o)), N(t) && a.set(t, c), c;
}
function bs(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && bs(e, a, n, !0), i && i.forEach((t) => bs(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = xs[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var xs = {
	data: Ss,
	props: Ds,
	emits: Ds,
	methods: Es,
	computed: Es,
	beforeCreate: Ts,
	created: Ts,
	beforeMount: Ts,
	mounted: Ts,
	beforeUpdate: Ts,
	updated: Ts,
	beforeDestroy: Ts,
	beforeUnmount: Ts,
	destroyed: Ts,
	unmounted: Ts,
	activated: Ts,
	deactivated: Ts,
	errorCaptured: Ts,
	serverPrefetch: Ts,
	components: Es,
	directives: Es,
	watch: Os,
	provide: Ss,
	inject: Cs
};
function Ss(e, t) {
	return t ? e ? function() {
		return nt(M(e) ? e.call(this, this) : e, M(t) ? t.call(this, this) : t);
	} : t : e;
}
function Cs(e, t) {
	return Es(ws(e), ws(t));
}
function ws(e) {
	if (j(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Ts(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Es(e, t) {
	return e ? nt(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ds(e, t) {
	return e ? j(e) && j(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : nt(/* @__PURE__ */ Object.create(null), ls(e), ls(t ?? {})) : t;
}
function Os(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = nt(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Ts(e[r], t[r]);
	return n;
}
function ks() {
	return {
		app: null,
		config: {
			isNativeTag: $e,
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
var As = 0;
function js(e, t) {
	return function(n, r = null) {
		M(n) || (n = nt({}, n)), r != null && !N(r) && (r = null);
		let i = ks(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: As++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Bl,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && M(e.install) ? (a.add(e), e.install(c, ...t)) : M(e) && (a.add(e), e(c, ...t))), c;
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
					let u = c._ceVNode || $c(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Nl(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (fi(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = Ms;
				Ms = c;
				try {
					return e();
				} finally {
					Ms = t;
				}
			}
		};
		return c;
	};
}
var Ms = null;
function Ns(e, t, n = k) {
	let r = gl(), i = bt(t), a = St(t), o = Ps(e, i), s = Hr((o, s) => {
		let c, l = k, u;
		return Qi(() => {
			let t = e[i];
			Tt(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!Tt(o, c) && !(l !== k && Tt(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), Tt(e, l) && (Tt(e, o) && !Tt(o, u) || f && l !== k && !Tt(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || k : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
var Ps = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${bt(t)}Modifiers`] || e[`${St(t)}Modifiers`];
function Fs(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || k, i = n, a = t.startsWith("update:"), o = a && Ps(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => lt(e) ? e.trim() : e)), o.number && (i = i.map(Ot)));
	let s, c = r[s = wt(t)] || r[s = wt(bt(t))];
	!c && a && (c = r[s = wt(St(t))]), c && fi(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, fi(l, e, 6, i);
	}
}
var Is = /* @__PURE__ */ new WeakMap();
function Ls(e, t, n = !1) {
	let r = n ? Is : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!M(e)) {
		let r = (e) => {
			let n = Ls(e, t, !0);
			n && (s = !0, nt(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (N(e) && r.set(e, null), null) : (j(a) ? a.forEach((e) => o[e] = null) : nt(o, a), N(e) && r.set(e, o), o);
}
function Rs(e, t) {
	return !e || !et(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), A(e, t[0].toLowerCase() + t.slice(1)) || A(e, St(t)) || A(e, t));
}
function zs(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = Ri(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = ol(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = ol(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : Vs(s);
		}
	} catch (t) {
		Bc.length = 0, pi(t, e, 1), _ = $c(Rc);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(tt) && (v = Hs(v, a)), y = nl(y, v, !1, !0));
	}
	return n.dirs && (y = nl(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && ka(aa(y.type) && Oa(y) || y, n.transition), _ = y, Ri(g), _;
}
function Bs(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Jc(r)) {
			if (r.type !== Rc || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var Vs = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || et(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Hs = (e, t) => {
	let n = {};
	for (let r in e) tt(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function Us(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? Ws(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (Gs(o, r, n) && !Rs(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || Ws(r, o, l) : !!o;
	return !1;
}
function Ws(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!A(e, a) || Gs(t, e, a) && !Rs(n, a)) return !0;
	}
	return !1;
}
function Gs(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && N(r) && N(i) ? !Kt(r, i) : r !== i;
}
function Ks({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var qs = {}, Js = () => Object.create(qs), Ys = (e) => Object.getPrototypeOf(e) === qs;
function Xs(e, t, n, r = !1) {
	let i = {}, a = Js();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Qs(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ xr(i) : e.type.props ? i : a, e.attrs = a;
}
function Zs(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ P(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (Rs(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (A(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = bt(o);
						i[t] = $s(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		Qs(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (A(t, a) || (r = St(a)) !== a && A(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = $s(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && A(t, e) || (delete a[e], l = !0);
	}
	l && In(e.attrs, "set", "");
}
function Qs(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (_t(c)) continue;
		let l = t[c], u;
		i && A(i, u = bt(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : Rs(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ P(n), r = s || k;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = $s(i, t, s, r[s], e, !A(r, s));
		}
	}
	return o;
}
function $s(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = A(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && M(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = yl(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === St(n)) && (r = !0));
	}
	return r;
}
var ec = /* @__PURE__ */ new WeakMap();
function tc(e, t, n = !1) {
	let r = n ? ec : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!M(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = tc(e, t, !0);
			nt(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return N(e) && r.set(e, Ze), Ze;
	if (j(a)) for (let e = 0; e < a.length; e++) {
		let t = bt(a[e]);
		nc(t) && (o[t] = k);
	}
	else if (a) for (let e in a) {
		let t = bt(e);
		if (nc(t)) {
			let n = a[e], r = o[t] = j(n) || M(n) ? { type: n } : nt({}, n), i = r.type, c = !1, l = !0;
			if (j(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = M(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = M(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || A(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return N(e) && r.set(e, l), l;
}
function nc(e) {
	return e[0] !== "$" && !_t(e);
}
var rc = (e) => e === "_" || e === "_ctx" || e === "$stable", ic = (e) => j(e) ? e.map(ol) : [ol(e)], ac = (e, t, n) => {
	if (t._n) return t;
	let r = Hi((...e) => ic(t(...e)), n);
	return r._c = !1, r;
}, oc = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (rc(n)) continue;
		let i = e[n];
		if (M(i)) t[n] = ac(n, i, r);
		else if (i != null) {
			let e = ic(i);
			t[n] = () => e;
		}
	}
}, sc = (e, t) => {
	let n = ic(t);
	e.slots.default = () => n;
}, cc = (e, t, n) => {
	for (let r in t) (n || !rc(r)) && (e[r] = t[r]);
}, lc = (e, t, n) => {
	let r = e.slots = Js();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (cc(r, t, n), n && Dt(r, "_", e, !0)) : oc(t, r);
	} else t && sc(e, t);
}, uc = (e, t, n) => {
	let { vnode: r, slots: i } = e, a = !0, o = k;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? a = !1 : cc(i, t, n) : (a = !t.$stable, oc(t, i)), o = t;
	} else t && (sc(e, t), o = { default: 1 });
	if (a) for (let e in i) !rc(e) && o[e] == null && delete i[e];
}, dc = Nc;
function fc(e) {
	return mc(e);
}
function pc(e) {
	return mc(e, Ka);
}
function mc(e, t) {
	let n = jt();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = Qe, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Yc(e, t) && (r = me(e), le(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === Ze && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case Lc:
				g(e, t, n, r);
				break;
			case Rc:
				_(e, t, n, r);
				break;
			case zc:
				e ?? v(t, n, r, o);
				break;
			case Ic:
				ee(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? x(e, t, n, r, i, a, o, s, c) : d & 6 ? te(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, ge);
		}
		u != null && i ? Ra(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && Ra(e.ref, null, a, e, !0);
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
				n && n._beginPatch(), T(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, S = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && w(e.children, f, null, i, s, hc(e, c), l, d), _ && Wi(e, null, i, "created"), C(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !_t(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && ul(p, i, e);
		}
		_ && Wi(e, null, i, "beforeMount");
		let v = _c(s, g);
		v && g.beforeEnter(f), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && dc(() => {
			try {
				p && ul(p, i, e), v && g.enter(f), _ && Wi(e, null, i, "mounted");
			} finally {}
		}, s);
	}, C = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Cc(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				C(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, w = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? sl(e[l]) : ol(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, T = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || k, m = t.props || k, h;
		if (n && gc(n, !1), (h = m.onVnodeBeforeUpdate) && ul(h, n, t, e), f && Wi(t, e, n, "beforeUpdate"), n && gc(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? E(e.dynamicChildren, d, c, n, r, hc(t, i), o) : s || ae(e, t, c, null, n, r, hc(t, i), o, !1), l > 0) {
			if (l & 16) D(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && D(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && dc(() => {
			h && ul(h, n, t, e), f && Wi(t, e, n, "updated");
		}, r);
	}, E = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Sc(c), f = u && (c.type === Ic || !Yc(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, D = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== k) for (let o in t) !_t(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (_t(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, ee = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), w(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (E(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && vc(e, t, !0)) : ae(e, t, n, f, a, o, c, l, u);
	}, te = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ne(t, n, r, i, a, o, c) : O(e, t, c);
	}, ne = (e, t, n, r, i, a, o) => {
		let s = e.component = ml(e, r, i);
		if (mo(e) && (s.ctx.renderer = ge), Cl(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, re, o, a), !e.el) {
				let r = s.subTree = $c(Rc);
				_(null, r, t, n), e.placeholder = r.el;
			}
		} else re(s, e, t, n, i, a, o);
	}, O = (e, t, n) => {
		let r = t.component = e.component;
		if (Us(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ie(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, re = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = bc(e);
					if (n) {
						t && (t.el = c.el, ie(e, t, o)), n.asyncDep.then(() => {
							dc(() => {
								e.isUnmounted || l();
							}, i);
						});
						return;
					}
				}
				let u = t, f;
				gc(e, !1), t ? (t.el = c.el, ie(e, t, o)) : t = c, n && Et(n), (f = t.props && t.props.onVnodeBeforeUpdate) && ul(f, s, t, c), gc(e, !0);
				let p = zs(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el), me(m), e, i, a), t.el = p.el, u === null && Ks(e, p.el), r && dc(r, i), (f = t.props && t.props.onVnodeUpdated) && dc(() => ul(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = uo(t);
				if (gc(e, !1), l && Et(l), !m && (o = c && c.onVnodeBeforeMount) && ul(o, d, t), gc(e, !0), s && ve) {
					let t = () => {
						e.subTree = zs(e), ve(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = zs(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && dc(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					dc(() => ul(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && uo(d.vnode) && d.vnode.shapeFlag & 256) && e.a && dc(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new sn(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => wi(u), gc(e, !0), l();
	}, ie = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Zs(e, t.props, r, n), uc(e, t.children, n), wn(), Di(e), Tn();
	}, ae = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				se(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				oe(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && pe(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? se(l, f, n, r, i, a, o, s, c) : pe(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && w(f, n, r, i, a, o, s, c));
	}, oe = (e, t, n, r, i, a, o, s, c) => {
		e ||= Ze, t ||= Ze;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? sl(t[f]) : ol(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? pe(e, i, a, !0, !1, d) : w(t, n, r, i, a, o, s, c, d);
	}, se = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? sl(t[l]) : ol(t[l]);
			if (Yc(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? sl(t[f]) : ol(t[f]);
			if (Yc(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? sl(t[l]) : ol(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) le(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? sl(t[l]) : ol(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let _, v = 0, y = f - m + 1, b = !1, x = 0, S = Array(y);
			for (l = 0; l < y; l++) S[l] = 0;
			for (l = p; l <= d; l++) {
				let r = e[l];
				if (v >= y) {
					le(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (_ = m; _ <= f; _++) if (S[_ - m] === 0 && Yc(r, t[_])) {
					u = _;
					break;
				}
				u === void 0 ? le(r, i, a, !0) : (S[u - m] = l + 1, u >= x ? x = u : b = !0, h(r, t[u], n, null, i, a, o, s, c), v++);
			}
			let C = b ? yc(S) : Ze;
			for (_ = C.length - 1, l = y - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Sc(f) : r;
				S[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : b && (_ < 0 || l !== C[_] ? ce(d, n, p, 2) : _--);
			}
		}
	}, ce = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ce(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, ge);
		else if (c === Ic) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) ce(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === zc) y(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[_a] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), dc(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[_a];
					s._isLeaving && s[_a](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, le = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (wn(), Ra(s, null, n, e, !0), Tn()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256) {
			t.ctx.deactivate(e);
			return;
		}
		let h = u & 1 && f, g = !uo(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ul(_, t, e), u & 6) fe(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Wi(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ge, r) : l && !l.hasOnce && (a !== Ic || d > 0 && d & 64) ? pe(l, t, n, !1, !0) : (a === Ic && d & 384 || !i && u & 16) && pe(c, t, n), r && ue(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && dc(() => {
			_ && ul(_, t, e), h && Wi(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ue = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === Ic;
		if (o && !a) {
			de(n, r);
			return;
		}
		if (t === zc) {
			b(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? ja(e) : e, c = () => {
			o ? d(n) && de(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, de = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, fe = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		xc(c), xc(l), r && Et(r), i.stop(), a ? (a.flags |= 8, le(o, e, t, n)) : e.vnode.el && o && (o.transition = e.vnode.transition, le(o, e, t, n)), s && dc(s, t), dc(() => {
			e.isUnmounted = !0;
		}, t);
	}, pe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) le(e[o], t, n, r, i);
	}, me = (e) => {
		if (e.shapeFlag & 6) return me(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[ia];
		return n ? f(n) : t;
	}, he = (e, t, n) => {
		Ai(() => {
			e == null ? t._vnode && le(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : pl());
	}, ge = {
		p: h,
		um: le,
		m: ce,
		r: ue,
		mt: ne,
		mc: w,
		pc: ae,
		pbc: E,
		n: me,
		o: e
	}, _e, ve;
	return t && ([_e, ve] = t(ge)), {
		render: he,
		hydrate: _e,
		createApp: js(he, _e)
	};
}
function hc({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function gc({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function _c(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function vc(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (j(r) && j(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = sl(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && vc(t, a)), a.type === Lc && (a.patchFlag === -1 && (a = i[e] = sl(a)), a.el = t.el), a.type === Rc && !a.el && (a.el = t.el);
	}
}
function yc(e) {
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
function bc(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : bc(t);
}
function xc(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Sc(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	return t ? Sc(t.subTree) : null;
}
var Cc = (e) => e.__isSuspense, wc = 0, Tc = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) Dc(t, n, r, i, a, o, s, c, l);
		else {
			if (a && a.deps > 0 && !e.suspense.isInFallback && !a.isHydrating) {
				t.suspense = e.suspense, t.suspense.vnode = t, t.el = e.el;
				return;
			}
			Oc(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: Ac,
	normalize: jc
};
function Ec(e, t) {
	let n = e.props && e.props[t];
	M(n) && n();
}
function Dc(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = kc(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (Ec(e, "onPending"), Ec(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), Pc(f, e.ssFallback)) : f.resolve(!1, !0);
}
function Oc(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, Yc(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), Pc(d, p))) : (d.pendingId = wc++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, d.effects.length = 0, d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), Pc(d, p))) : m && Yc(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && Yc(m, f)) c(m, f, n, r, i, d, a, o, s), Pc(d, f);
	else if (Ec(t, "onPending"), d.pendingBranch = f, d.pendingId = f.shapeFlag & 512 ? f.component.suspenseId : wc++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e, pendingId: t } = d;
		e > 0 ? setTimeout(() => {
			d.pendingId === t && d.fallback(p);
		}, e) : e === 0 && d.fallback(p);
	}
}
function kc(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = Fc(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? kt(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: wc++,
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
					s === x.pendingId && (f(o, u, a === b && !e ? m(i) : a, 0), Ei(c), d && r.ssFallback && (r.ssFallback.el = null));
				}), i && !x.isFallbackMountPending && (h(i.el) === u && (a = m(i), e = !0), p(i, l, x, !0), !g && d && r.ssFallback && dc(() => r.ssFallback.el = null, x)), g || f(o, u, a, 0);
			}
			x.isFallbackMountPending = !1, Pc(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let y = x.parent, S = !1;
			for (; y;) {
				if (y.pendingBranch) {
					for (let e = 0; e < c.length; e++) y.effects.push(c[e]);
					S = !0;
					break;
				}
				y = y.parent;
			}
			!S && !g && Ei(c), x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), Ec(r, "onResolve");
		},
		fallback(e) {
			if (!x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			Ec(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), Pc(x, e);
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
				pi(t, e, 0);
			}).then((o) => {
				if (e.isUnmounted || x.isUnmounted || x.pendingId !== e.suspenseId) return;
				if (bl(), !e.scope.active) {
					i && --x.deps === 0 && x.resolve();
					return;
				}
				e.asyncResolved = !0;
				let { vnode: s } = e;
				Tl(e, o, !1), a && (s.el = a);
				let c = !a && e.subTree.el;
				t(e, s, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), c && (s.placeholder = null, g(c)), Ks(e, s.el), i && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			x.isUnmounted = !0, x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && p(x.pendingBranch, n, e, t);
		}
	};
	return x;
}
function Ac(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = kc(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function jc(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = Mc(r ? n.default : n), e.ssFallback = r ? Mc(n.fallback) : $c(Rc);
}
function Mc(e) {
	let t;
	if (M(e)) {
		let n = Uc && e._c;
		n && (e._d = !1, I()), e = e(), n && (e._d = !0, t = Vc, Hc());
	}
	return j(e) && (e = Bs(e)), e = ol(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function Nc(e, t) {
	t && t.pendingBranch ? j(e) ? t.effects.push(...e) : t.effects.push(e) : Ei(e);
}
function Pc(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, Ks(r, i));
}
function Fc(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var Ic = /* @__PURE__ */ Symbol.for("v-fgt"), Lc = /* @__PURE__ */ Symbol.for("v-txt"), Rc = /* @__PURE__ */ Symbol.for("v-cmt"), zc = /* @__PURE__ */ Symbol.for("v-stc"), Bc = [], Vc = null;
function I(e = !1) {
	Bc.push(Vc = e ? null : []);
}
function Hc() {
	Bc.pop(), Vc = Bc[Bc.length - 1] || null;
}
var Uc = 1;
function Wc(e, t = !1) {
	Uc += e, e < 0 && Vc && t && (Vc.hasOnce = !0);
}
function Gc(e) {
	return e.dynamicChildren = Uc > 0 ? Vc || Ze : null, Hc(), Uc > 0 && Vc && Vc.push(e), e;
}
function Kc(e, t, n, r, i, a) {
	return Gc(L(e, t, n, r, i, a, !0));
}
function qc(e, t, n, r, i) {
	return Gc($c(e, t, n, r, i, !0));
}
function Jc(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Yc(e, t) {
	return e.type === t.type && e.key === t.key;
}
function Xc(e) {}
var Zc = ({ key: e }) => e ?? null, Qc = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : lt(e) || /* @__PURE__ */ Mr(e) || M(e) ? {
	i: Ii,
	r: e,
	k: t,
	f: !!n
} : e);
function L(e, t = null, n = null, r = 0, i = null, a = e === Ic ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Zc(t),
		ref: t && Qc(t),
		scopeId: Li,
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
		ctx: Ii
	};
	return s ? (cl(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= lt(n) ? 8 : 16), Uc > 0 && !o && Vc && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Vc.push(c), c;
}
var $c = el;
function el(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Ro || (e = Rc), Jc(e)) {
		let r = nl(e, t, !0);
		return n && cl(r, n), Uc > 0 && !a && Vc && (r.shapeFlag & 6 ? Vc[Vc.indexOf(e)] = r : Vc.push(r)), r.patchFlag = -2, r;
	}
	if (Fl(e) && (e = e.__vccOpts), t) {
		t = tl(t);
		let { class: e, style: n } = t;
		e && !lt(e) && (t.class = Rt(e)), N(n) && (/* @__PURE__ */ Or(n) && !j(n) && (n = nt({}, n)), t.style = Nt(n));
	}
	let o = lt(e) ? 1 : Cc(e) ? 128 : aa(e) ? 64 : N(e) ? 4 : M(e) ? 2 : 0;
	return L(e, t, n, r, i, o, a, !0);
}
function tl(e) {
	return e ? /* @__PURE__ */ Or(e) || Ys(e) ? nt({}, e) : e : null;
}
function nl(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? ll(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Zc(l),
		ref: t && t.ref ? n && a ? j(a) ? a.concat(Qc(t)) : [a, Qc(t)] : Qc(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== Ic ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && nl(e.ssContent),
		ssFallback: e.ssFallback && nl(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && ka(u, c.clone(u)), u;
}
function rl(e = " ", t = 0) {
	return $c(Lc, null, e, t);
}
function il(e, t) {
	let n = $c(zc, null, e);
	return n.staticCount = t, n;
}
function al(e = "", t = !1) {
	return t ? (I(), qc(Rc, null, e)) : $c(Rc, null, e);
}
function ol(e) {
	return e == null || typeof e == "boolean" ? $c(Rc) : j(e) ? $c(Ic, null, e.slice()) : Jc(e) ? sl(e) : $c(Lc, null, String(e));
}
function sl(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : nl(e);
}
function cl(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (j(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), cl(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Ys(t) ? t._ctx = Ii : r === 3 && Ii && (Ii.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (M(t)) {
		if (r & 65) {
			cl(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: Ii
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [rl(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ll(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = Rt([t.class, r.class]));
		else if (e === "style") t.style = Nt([t.style, r.style]);
		else if (et(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(j(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !tt(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function ul(e, t, n, r = null) {
	fi(e, t, 7, [n, r]);
}
var dl = ks(), fl = 0;
function pl() {
	return fl;
}
function ml(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || dl, a = {
		uid: fl++,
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
		scope: new en(!0),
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
		propsOptions: tc(r, i),
		emitsOptions: Ls(r, i),
		emit: null,
		emitted: null,
		propsDefaults: k,
		inheritAttrs: r.inheritAttrs,
		ctx: k,
		data: k,
		props: k,
		attrs: k,
		slots: k,
		refs: k,
		setupState: k,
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = Fs.bind(null, a), e.ce && e.ce(a), a;
}
var hl = null, gl = () => hl || Ii, _l, vl;
{
	let e = jt(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	_l = t("__VUE_INSTANCE_SETTERS__", (e) => hl = e), vl = t("__VUE_SSR_SETTERS__", (e) => Sl = e);
}
var yl = (e) => {
	let t = hl;
	return _l(e), e.scope.on(), () => {
		e.scope.off(), _l(t);
	};
}, bl = () => {
	hl && hl.scope.off(), _l(null);
};
function xl(e) {
	return e.vnode.shapeFlag & 4;
}
var Sl = !1;
function Cl(e, t = !1, n = !1) {
	t && vl(t);
	let { props: r, children: i } = e.vnode, a = xl(e);
	Xs(e, r, a, t), lc(e, i, n || t);
	let o = a ? wl(e, t) : void 0;
	return t && vl(!1), o;
}
function wl(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Zo);
	let { setup: r } = n;
	if (r) {
		wn();
		let n = e.setupContext = r.length > 1 ? Ml(e) : null, i = yl(e), a = di(r, e, 0, [e.props, n]), o = dt(a);
		if (Tn(), i(), (o || e.sp) && !uo(e) && Pa(e), o) {
			if (a.then(bl, bl), t) return a.then((n) => {
				vl(!0);
				try {
					Tl(e, n, t);
				} finally {
					vl(!1);
				}
			}).catch((t) => {
				pi(t, e, 0);
			});
			e.asyncDep = a;
		} else Tl(e, a, t);
	} else Al(e, t);
}
function Tl(e, t, n) {
	M(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : N(t) && (e.setupState = Br(t)), Al(e, n);
}
var El, Dl;
function Ol(e) {
	El = e, Dl = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, Qo));
	};
}
var kl = () => !El;
function Al(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && El && !r.render) {
			let t = r.template || ys(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = nt(nt({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = El(t, s);
			}
		}
		e.render = r.render || Qe, Dl && Dl(e);
	}
	{
		let t = yl(e);
		wn();
		try {
			hs(e);
		} finally {
			Tn(), t();
		}
	}
}
var jl = { get(e, t) {
	return Fn(e, "get", ""), e[t];
} };
function Ml(e) {
	return {
		attrs: new Proxy(e.attrs, jl),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Nl(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Br(kr(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Yo) return Yo[n](e);
		},
		has(e, t) {
			return t in e || t in Yo;
		}
	}) : e.proxy;
}
function Pl(e, t = !0) {
	return M(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Fl(e) {
	return M(e) && "__vccOpts" in e;
}
var R = (e, t) => /* @__PURE__ */ Yr(e, t, Sl);
function Il(e, t, n) {
	try {
		Wc(-1);
		let r = arguments.length;
		return r === 2 ? N(t) && !j(t) ? Jc(t) ? $c(e, null, [t]) : $c(e, t) : $c(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Jc(n) && (n = [n]), $c(e, t, n));
	} finally {
		Wc(1);
	}
}
function Ll() {}
function Rl(e, t, n, r) {
	let i = n[r];
	if (i && zl(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function zl(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (Tt(n[e], t[e])) return !1;
	return Uc > 0 && Vc && Vc.push(e), !0;
}
var Bl = "3.5.44", Vl = Qe, Hl = ui, Ul = Ni, Wl = Fi, Gl = {
	createComponentInstance: ml,
	setupComponent: Cl,
	renderComponentRoot: zs,
	setCurrentRenderingInstance: Ri,
	isVNode: Jc,
	normalizeVNode: ol,
	getComponentPublicInstance: Nl,
	ensureValidVNode: Ko,
	pushWarningContext: oi,
	popWarningContext: si
}, Kl = void 0, ql = typeof window < "u" && window.trustedTypes;
if (ql) try {
	Kl = /* @__PURE__ */ ql.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Jl = Kl ? (e) => Kl.createHTML(e) : (e) => e, Yl = "http://www.w3.org/2000/svg", Xl = "http://www.w3.org/1998/Math/MathML", Zl = typeof document < "u" ? document : null, Ql = Zl && /* @__PURE__ */ Zl.createElement("template"), $l = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Zl.createElementNS(Yl, e) : t === "mathml" ? Zl.createElementNS(Xl, e) : n ? Zl.createElement(e, { is: n }) : Zl.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Zl.createTextNode(e),
	createComment: (e) => Zl.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Zl.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Ql.innerHTML = Jl(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Ql.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, eu = "transition", tu = "animation", nu = /* @__PURE__ */ Symbol("_vtc"), ru = {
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
}, iu = /* @__PURE__ */ nt({}, xa, ru), au = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = iu, e))((e, { slots: t }) => Il(wa, cu(e), t)), ou = (e, t = []) => {
	j(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, su = (e) => e ? j(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function cu(e) {
	let t = {};
	for (let n in e) n in ru || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = lu(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: S = _, onAppear: C = v, onAppearCancelled: w = y } = t, T = (e, t, n, r) => {
		e._enterCancelled = r, fu(e, t ? u : s), fu(e, t ? l : o), n && n();
	}, E = (e, t) => {
		e._isLeaving = !1, fu(e, d), fu(e, p), fu(e, f), t && t();
	}, D = (e) => (t, n) => {
		let i = e ? C : v, o = () => T(t, e, n);
		ou(i, [t, o]), pu(() => {
			fu(t, e ? c : a), du(t, e ? u : s), su(i) || hu(t, r, h, o);
		});
	};
	return nt(t, {
		onBeforeEnter(e) {
			ou(_, [e]), du(e, a), du(e, o);
		},
		onBeforeAppear(e) {
			ou(S, [e]), du(e, c), du(e, l);
		},
		onEnter: D(!1),
		onAppear: D(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => E(e, t);
			du(e, d), e._enterCancelled ? (du(e, f), yu(e)) : (yu(e), du(e, f)), pu(() => {
				e._isLeaving && (fu(e, d), du(e, p), su(b) || hu(e, r, g, n));
			}), ou(b, [e, n]);
		},
		onEnterCancelled(e) {
			T(e, !1, void 0, !0), ou(y, [e]);
		},
		onAppearCancelled(e) {
			T(e, !0, void 0, !0), ou(w, [e]);
		},
		onLeaveCancelled(e) {
			E(e), ou(x, [e]);
		}
	});
}
function lu(e) {
	if (e == null) return null;
	if (N(e)) return [uu(e.enter), uu(e.leave)];
	{
		let t = uu(e);
		return [t, t];
	}
}
function uu(e) {
	return kt(e);
}
function du(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[nu] || (e[nu] = /* @__PURE__ */ new Set())).add(t);
}
function fu(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[nu];
	n && (n.delete(t), n.size || (e[nu] = void 0));
}
function pu(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var mu = 0;
function hu(e, t, n, r) {
	let i = e._endId = ++mu, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = gu(e, t);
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
function gu(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${eu}Delay`), a = r(`${eu}Duration`), o = _u(i, a), s = r(`${tu}Delay`), c = r(`${tu}Duration`), l = _u(s, c), u = null, d = 0, f = 0;
	t === eu ? o > 0 && (u = eu, d = o, f = a.length) : t === tu ? l > 0 && (u = tu, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? eu : tu : null, f = u ? u === eu ? a.length : c.length : 0);
	let p = u === eu && /\b(?:transform|all)(?:,|$)/.test(r(`${eu}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function _u(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => vu(t) + vu(e[n])));
}
function vu(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function yu(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function bu(e, t, n) {
	let r = e[nu];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var xu = /* @__PURE__ */ Symbol("_vod"), Su = /* @__PURE__ */ Symbol("_vsh"), Cu = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[xu] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : wu(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), wu(e, !0), r.enter(e)) : r.leave(e, () => {
			wu(e, !1);
		}) : wu(e, t));
	},
	beforeUnmount(e, { value: t }) {
		wu(e, t);
	}
};
function wu(e, t) {
	e.style.display = t ? e[xu] : "none", e[Su] = !t;
}
function Tu() {
	Cu.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var Eu = /* @__PURE__ */ Symbol("");
function Du(e) {
	let t = gl();
	if (!t) return;
	let n = t.ut = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => ku(e, n));
	}, r = () => {
		let r = e(t.proxy);
		t.ce ? ku(t.ce, r) : Ou(t.subTree, r), n(r);
	};
	Do(() => {
		Ei(r);
	}), Eo(() => {
		$i(r, Qe, { flush: "post" });
		let e = new MutationObserver(r);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), Ao(() => e.disconnect());
	});
}
function Ou(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			Ou(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) ku(e.el, t);
	else if (e.type === Ic) e.children.forEach((e) => Ou(e, t));
	else if (e.type === zc) {
		let { el: n, anchor: r } = e;
		for (; n && (ku(n, t), n !== r);) n = n.nextSibling;
	}
}
function ku(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = Qt(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[Eu] = r;
	}
}
var Au = /(?:^|;)\s*display\s*:/;
function ju(e, t, n) {
	let r = e.style, i = lt(n), a = !1;
	if (n && !i) {
		if (t) {
			if (lt(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Nu(r, t, "");
			}
			else for (let e in t) n[e] ?? Nu(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Nu(r, i, "") : Lu(e, i, !lt(t) && t ? t[i] : void 0, o) || Nu(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Eu];
			e && (n += ";" + e), r.cssText = n, a = Au.test(n);
		}
	} else t && e.removeAttribute("style");
	xu in e && (i && t === n || (e[xu] = a ? r.display : ""), e[Su] && (r.display = "none"));
}
var Mu = /\s*!important$/;
function Nu(e, t, n) {
	if (j(n)) n.forEach((n) => Nu(e, t, n));
	else if (n ??= "", t.startsWith("--")) Mu.test(n) ? e.setProperty(t, n.replace(Mu, ""), "important") : e.setProperty(t, n);
	else {
		let r = Iu(e, t);
		Mu.test(n) ? e.setProperty(St(r), n.replace(Mu, ""), "important") : e[r] = n;
	}
}
var Pu = [
	"Webkit",
	"Moz",
	"ms"
], Fu = {};
function Iu(e, t) {
	let n = Fu[t];
	if (n) return n;
	let r = bt(t);
	if (r !== "filter" && r in e) return Fu[t] = r;
	r = Ct(r);
	for (let n = 0; n < Pu.length; n++) {
		let i = Pu[n] + r;
		if (i in e) return Fu[t] = i;
	}
	return t;
}
function Lu(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && lt(r) && n === r;
}
var Ru = "http://www.w3.org/1999/xlink";
function zu(e, t, n, r, i, a = Bt(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Ru, t.slice(6, t.length)) : e.setAttributeNS(Ru, t, n) : n == null || a && !Vt(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : ut(n) ? String(n) : n);
}
function Bu(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Jl(n) : n);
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
		r === "boolean" ? n = Vt(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Vu(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Hu(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Uu = /* @__PURE__ */ Symbol("_vei");
function Wu(e, t, n, r, i = null) {
	let a = e[Uu] || (e[Uu] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = qu(t);
		r ? Vu(e, n, a[t] = Zu(r, i), s) : o && (Hu(e, n, o, s), a[t] = void 0);
	}
}
var Gu = /(Once|Passive|Capture)$/, Ku = /^on:?(?:Once|Passive|Capture)$/;
function qu(e) {
	let t, n;
	for (; (n = e.match(Gu)) && !Ku.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : St(e.slice(2)), t];
}
var Ju = 0, Yu = /* @__PURE__ */ Promise.resolve(), Xu = () => Ju ||= (Yu.then(() => Ju = 0), Date.now());
function Zu(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (j(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && fi(e, t, 5, a);
			}
		} else fi(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Xu(), n;
}
var Qu = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, $u = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? bu(e, r, o) : t === "style" ? ju(e, n, r) : et(t) ? tt(t) || Wu(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : ed(e, t, r, o)) ? (Bu(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || zu(e, t, r, o, a, t !== "value")) : e._isVueCE && (td(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !lt(r))) ? Bu(e, bt(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), zu(e, t, r, o));
};
function ed(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Qu(t) && M(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Qu(t) && lt(n) ? !1 : t in e;
}
function td(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = bt(t);
	return Array.isArray(n) ? n.some((e) => bt(e) === r) : Object.keys(n).some((e) => bt(e) === r);
}
var nd = {};
// @__NO_SIDE_EFFECTS__
function rd(e, t, n) {
	let r = /* @__PURE__ */ Ma(e, t);
	ht(r) && (r = nt({}, r, t));
	class i extends od {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var id = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ rd(e, t, rf)), ad = typeof HTMLElement < "u" ? HTMLElement : class {}, od = class e extends ad {
	constructor(e, t = {}, n = nf) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== nf ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(nt({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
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
		this._connected = !1, Si(() => {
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
			if (n && !j(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = kt(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[bt(e)] = !0);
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
		if (t) for (let e in t) A(this, e) || Object.defineProperty(this, e, { get: () => Lr(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = j(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(bt)) Object.defineProperty(this, e, {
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
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : nd, r = bt(e);
		t && this._numberProps && this._numberProps[r] && (n = kt(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === nd ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(St(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(St(e), t + "") : t || this.removeAttribute(St(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), ef(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = $c(this._def, nt(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, ht(t[0]) ? nt({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), St(e) !== e && t(St(e), n);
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
function sd(e) {
	let t = gl();
	return t && t.ce || null;
}
function cd() {
	let e = sd();
	return e && e.shadowRoot;
}
function ld(e = "$style") {
	{
		let t = gl();
		if (!t) return k;
		let n = t.type.__cssModules;
		return n && n[e] || k;
	}
}
var ud = /* @__PURE__ */ new WeakMap(), dd = /* @__PURE__ */ new WeakMap(), fd = /* @__PURE__ */ Symbol("_moveCb"), pd = /* @__PURE__ */ Symbol("_enterCb"), md = /* @__PURE__ */ new WeakMap(), hd = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ nt({}, iu, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = gl(), r = ya(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && wd(i[0].el, n.vnode.el, _d(e))), s);
		return Oo(() => {
			if (md.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = _d(e);
			i.forEach(gd);
			let r = o && Cd(o, n.vnode.el);
			o = void 0, i.forEach((e) => vd(e, r));
			let a = i.filter(yd);
			yu(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				du(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[fd] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[fd] = null, fu(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ P(e), u = cu(l), d = l.tag || Ic;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[Su] && (i.push(t), ka(t, Ea(t, u, r, n)), ud.set(t, bd(t.el)));
			}
			a = t.default ? Aa(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && ka(t, Ea(t, u, r, n));
			}
			return i.length && (o = xd(n), md.set(n, c)), $c(d, null, a);
		};
	}
});
function gd(e) {
	let t = e.el;
	t[fd] && t[fd](), t[pd] && t[pd]();
}
function _d(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function vd(e, t) {
	dd.set(e, bd(e.el, t));
}
function yd(e) {
	let t = ud.get(e), n = dd.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function bd(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function xd(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = md.get(n);
		if (r) {
			let i = Sd(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(nt(bd(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function Sd(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function Cd(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && bd(n.item, n);
}
function wd(e, t, n) {
	let r = e.cloneNode(), i = e[nu];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = gu(r);
	return a.removeChild(r), o;
}
var Td = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return j(t) ? (e) => Et(t, e) : t;
};
function Ed(e) {
	e.target.composing = !0;
}
function Dd(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var Od = /* @__PURE__ */ Symbol("_assign"), kd = /* @__PURE__ */ Symbol("_initialValue");
function Ad(e, t, n) {
	return t && (e = e.trim()), n && (e = Ot(e)), e;
}
var jd = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[kd] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[kd] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[Od] = Td(i);
		let a = r || i.props && i.props.type === "number";
		Vu(e, t ? "change" : "input", (t) => {
			t.target.composing || e[Od](Ad(e.value, n, a));
		}), (n || a) && Vu(e, "change", () => {
			e.value = Ad(e.value, n, a);
		}), t || (Vu(e, "compositionstart", Ed), Vu(e, "compositionend", Dd), Vu(e, "change", Dd));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[kd];
		delete e[kd], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Od](Ad(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[Od] = Td(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? Ot(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, Md = {
	deep: !0,
	created(e, t, n) {
		e[Od] = Td(n), Vu(e, "change", () => {
			let t = e._modelValue, n = Rd(e), r = e.checked, i = e[Od];
			if (j(t)) {
				let e = qt(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (ot(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(zd(e, r));
		});
	},
	mounted: Nd,
	beforeUpdate(e, t, n) {
		e[Od] = Td(n), Nd(e, t, n);
	}
};
function Nd(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (j(t)) i = qt(t, r.props.value) > -1;
	else if (ot(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Kt(t, zd(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var Pd = {
	created(e, { value: t }, n) {
		e.checked = Kt(t, n.props.value), e[Od] = Td(n), Vu(e, "change", () => {
			e[Od](Rd(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[Od] = Td(r), t !== n && (e.checked = Kt(t, r.props.value));
	}
}, Fd = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Vu(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? Ot(Rd(e)) : Rd(e)), r = e.multiple, i = r ? ot(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? j(i) ? t.slice() : t : i];
			try {
				e[Od](i);
			} finally {
				Si(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[Od] = Td(r);
	},
	mounted(e, { value: t }) {
		Ld(e, t);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[Od] = Td(n);
	},
	updated(e, { value: t }) {
		let n = e._pendingValue;
		e._pendingValue = void 0, n && n[0] === e.multiple && Id(t, n[1], n[0]) || Ld(e, t);
	}
};
function Id(e, t, n) {
	if (!n || j(e)) return Kt(e, t);
	if (ot(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Ld(e, t) {
	let n = e.multiple, r = j(t);
	if (!n || r || ot(t)) {
		for (let i = 0, a = e.options.length; i < a; i++) {
			let a = e.options[i], o = Rd(a);
			if (n) {
				if (r) {
					let e = typeof o;
					a.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(o)) : qt(t, o) > -1;
				} else a.selected = t.has(o);
			} else if (Kt(Rd(a), t)) {
				e.selectedIndex !== i && (e.selectedIndex = i);
				return;
			}
		}
		!n && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Rd(e) {
	return "_value" in e ? e._value : e.value;
}
function zd(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var Bd = {
	created(e, t, n) {
		Hd(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		Hd(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		Hd(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		Hd(e, t, n, r, "updated");
	}
};
function Vd(e, t) {
	switch (e) {
		case "SELECT": return Fd;
		case "TEXTAREA": return jd;
		default: switch (t) {
			case "checkbox": return Md;
			case "radio": return Pd;
			default: return jd;
		}
	}
}
function Hd(e, t, n, r, i) {
	let a = Vd(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Ud() {
	jd.getSSRProps = ({ value: e }) => ({ value: e }), Pd.getSSRProps = ({ value: e }, t) => {
		if (t.props && Kt(t.props.value, e)) return { checked: !0 };
	}, Md.getSSRProps = ({ value: e }, t) => {
		if (j(e)) {
			if (t.props && qt(e, t.props.value) > -1) return { checked: !0 };
		} else if (ot(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, Bd.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = Vd(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var Wd = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], Gd = {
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
	exact: (e, t) => Wd.some((n) => e[`${n}Key`] && !t.includes(n))
}, Kd = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = Gd[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, qd = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, Jd = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = St(n.key);
		if (t.some((e) => e === r || qd[e] === r)) return e(n);
	}));
}, Yd = /* @__PURE__ */ nt({ patchProp: $u }, $l), Xd, Zd = !1;
function Qd() {
	return Xd ||= fc(Yd);
}
function $d() {
	return Xd = Zd ? Xd : pc(Yd), Zd = !0, Xd;
}
var ef = ((...e) => {
	Qd().render(...e);
}), tf = ((...e) => {
	$d().hydrate(...e);
}), nf = ((...e) => {
	let t = Qd().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = of(e);
		if (!r) return;
		let i = t._component;
		M(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, af(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), rf = ((...e) => {
	let t = $d().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = of(e);
		if (t) return n(t, !0, af(t));
	}, t;
});
function af(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function of(e) {
	return lt(e) ? document.querySelector(e) : e;
}
var sf = !1, cf = () => {
	sf || (sf = !0, Ud(), Tu());
}, lf = {
	workspace: 17,
	save: 17
}, uf = g().regex(/^[a-z0-9][a-z0-9-]*$/, "必须是小写字母、数字与短横线").max(64);
g().regex(/^\d+\.\d+\.\d+$/, "必须是 x.y.z 形式的版本号");
var df = w().int().nonnegative(), ff = E({}), pf = S({
	ownerKey: g().min(1),
	ownerLabel: g(),
	ruleId: uf,
	currentSaveId: g().nullable(),
	campaignId: g().optional(),
	data: ff,
	savedHash: g(),
	schemaVersion: w().int(),
	updatedAt: df
}), mf = S({
	partyNames: C(g()).default([]),
	partyCount: w().int().nonnegative().default(0),
	location: g().optional(),
	round: w().int().optional()
}), hf = v([
	"读档前",
	"新存档前",
	"切换规则前",
	"恢复备份前",
	"改动模组前",
	"迁移前"
]), gf = S({
	id: g().min(1),
	ownerKey: g().min(1),
	ownerLabel: g(),
	ruleId: uf,
	name: g().min(1).max(80),
	note: g().max(400).default(""),
	kind: v(["manual", "auto"]),
	autoReason: hf.optional(),
	branchedFrom: g().optional(),
	campaignId: g().optional(),
	createdAt: df,
	updatedAt: df,
	deletedAt: df.optional(),
	summary: mf,
	snapshot: ff,
	hash: g(),
	schemaVersion: w().int()
}), _f = S({
	groupBy: g().min(1).default("group"),
	collapsed: C(g()).default([]),
	skipImportPreview: ee().default(!1),
	skipRemovePrompt: ee().default(!1),
	skipDependencyPrompt: ee().default(!1),
	lang: g().min(1).default("cn"),
	overrideLevel: v([
		"campaign",
		"rule",
		"global"
	]).default("campaign")
}), vf = S({
	reminderDays: w().int().nonnegative().default(7),
	reminderSaves: w().int().nonnegative().default(10),
	skipAutoSaveOnLoad: ee().default(!1),
	undoLimit: w().int().min(1).max(500).default(50),
	library: _f.default(() => _f.parse({}))
}), yf = S({
	lastExportAt: df.nullable().default(null),
	savesSinceExport: w().int().nonnegative().default(0),
	persistRequested: ee().default(!1),
	persistGranted: ee().default(!1)
}), bf = 864e5;
function xf(e) {
	return e < 1024 ? `${e} B` : e < 1048576 ? `${Math.ceil(e / 1024)} KB` : `${(e / 1024 / 1024).toFixed(1)} MB`;
}
function Sf(e, t, n, r) {
	let i = r === void 0 ? "" : ` · 约 ${xf(r)}`;
	if (e.lastExportAt === null) return {
		kind: "never",
		daysSince: null,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: `还没有导出过备份${i}`
	};
	let a = Math.max(0, Math.floor((n - e.lastExportAt) / bf)), o = t.reminderDays > 0 && a >= t.reminderDays || t.reminderSaves > 0 && e.savesSinceExport >= t.reminderSaves, s = a === 0 ? "今天" : `${a} 天前`, c = (o ? `建议导出备份 · 上次完整备份：${s}，之后保存 ${e.savesSinceExport} 次` : `上次完整备份：${s} · 之后保存 ${e.savesSinceExport} 次`) + i;
	return {
		kind: o ? "due" : "ok",
		daysSince: a,
		savesSince: e.savesSinceExport,
		...r === void 0 ? {} : { estimatedBytes: r },
		text: c
	};
}
async function Cf(e) {
	return yf.parse(await e.getMeta("backup") ?? {});
}
async function wf(e) {
	return vf.parse(await e.getMeta("settings") ?? {});
}
async function Tf(e, t) {
	let n = await Cf(e);
	await e.setMeta("backup", {
		...n,
		lastExportAt: t,
		savesSinceExport: 0
	});
}
async function Ef(e, t = globalThis.navigator?.storage) {
	let n = await Cf(e);
	if (n.persistRequested) return n;
	let r = t?.persist ? await t.persist() : !1, i = {
		...n,
		persistRequested: !0,
		persistGranted: r
	};
	return await e.setMeta("backup", i), i;
}
// src/library/prefetch.ts
var Df = (e) => e instanceof Error ? e.message : String(e), Of = class {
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
				t.errors.push(`${n}：${Df(e)}`);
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
				t.errors.push(`${e}：${Df(n)}`);
			}
		}
		return t;
	}
};
function kf(e = globalThis) {
	return e.__TRPG_PREFETCH__ === void 0 ? !e.navigator?.webdriver && e.navigator?.onLine !== !1 : e.__TRPG_PREFETCH__;
}
function Af(e, { delayMs: t = 3e3, allowed: n = kf() } = {}) {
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
var jf = [t("cn-official").codeSet], Mf = S({
	kind: g().min(1),
	set: g().min(1),
	prop: g().min(1),
	hash: g().min(1),
	label: g().optional(),
	author: g().optional(),
	itemId: g().optional()
}), Nf = S({
	rule: g().min(1),
	codeSet: g().min(1),
	scopes: C(g()).default([]),
	include: C(g()).default([]),
	exclude: C(g()).default([]),
	choices: x(g(), g()).default({})
}), Pf = S({
	actor: x(g(), ne()).default({}),
	items: x(g(), x(g(), ne())).default({}),
	effects: x(g(), x(g(), ne())).default({}),
	itemAdded: C(x(g(), ne())).default([]),
	itemRemoved: C(g()).default([]),
	effectAdded: C(x(g(), ne())).default([]),
	effectRemoved: C(g()).default([])
}), Ff = S({
	ref: g().min(1),
	advancement: g().min(1).optional(),
	level: w().int().optional(),
	part: g().min(1).optional(),
	effect: g().min(1).optional(),
	change: w().int().nonnegative().optional(),
	label: g().optional()
}), If = S({
	id: g().min(1),
	name: g(),
	seed: g().default(""),
	refs: C(Mf).default([]),
	choices: x(g(), ne()).default({}),
	state: Pf.default({
		actor: {},
		items: {},
		effects: {},
		itemAdded: [],
		itemRemoved: [],
		effectAdded: [],
		effectRemoved: []
	}),
	adjustments: x(g(), ne()).default({}),
	off: C(Ff).default([]),
	dice: C(w().int()).default([]),
	doc: x(g(), ne()).optional(),
	legacy: ee().default(!1),
	legacyState: x(g(), ne()).optional()
}), Lf = S({
	official: g().default(""),
	kernelFiles: g().optional(),
	brews: x(g(), g()).default({})
});
S({
	action: v([
		"create",
		"update",
		"delete"
	]),
	type: g().min(1),
	pack: g().nullable().default(null),
	parentUuid: g().nullable().default(null),
	data: ne()
});
var Rf = S({
	at: w().int().nonnegative(),
	revision: w().int().nonnegative(),
	actorIds: C(g()),
	before: x(g(), ne()),
	combatBefore: x(g(), ne()).optional()
}), zf = S({
	target: Mf,
	house: Mf,
	digest: g()
}), Bf = S({
	id: g().min(1),
	actorId: g().min(1),
	name: g().optional(),
	initiative: w().nullable().default(null),
	defeated: ee().default(!1),
	hidden: ee().default(!1)
}), Vf = S({
	id: g().nullable().default(null),
	name: g().default(""),
	round: w().int().nonnegative().default(0),
	turn: w().int().nullable().default(null),
	active: ee().default(!1),
	combatants: C(Bf).default([])
}), Hf = S({
	rule: g().min(1),
	kernelVersion: w().int().nonnegative(),
	library: Nf,
	dataVersion: Lf.default({
		official: "",
		brews: {}
	}),
	overrides: C(zf).default([]),
	actors: C(If).default([]),
	bases: x(g(), x(g(), ne())).default({}),
	combat: Vf.default({
		id: null,
		name: "",
		round: 0,
		turn: null,
		active: !1,
		combatants: []
	}),
	revision: w().int().nonnegative().default(0),
	undo: C(Rf).default([]),
	legacy: ee().default(!1)
});
// src/core/snapshot-hash.ts
function Uf(e) {
	return qe({ d: e });
}
// src/core/files/asset-ref.ts
var Wf = "trpg-asset/", Gf = /^trpg-asset\/([0-9a-f]{64})\.[a-z0-9]+$/, Kf = /^data:(image\/[a-z0-9.+-]+);base64,/i, qf = {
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
function Jf(e) {
	if (!e.includes("trpg-asset") && !e.includes("trpg:file/")) return [];
	let t = [];
	for (let n of e.matchAll(/(?:trpg-asset(?:\/|%2F)|trpg:file\/)([0-9a-f]{64})\.[a-z0-9]+/gi)) t.push(n[1].toLowerCase());
	return t;
}
function Yf(e) {
	return typeof e == "string" ? Gf.exec(e)?.[1] ?? null : null;
}
var Xf = "#pack:", Zf = (e, t) => `${e}${Xf}${t}`;
function Qf(e) {
	if (typeof e != "string") return null;
	let t = e.indexOf(Xf);
	return t > 0 && Gf.test(e.slice(0, t)) ? {
		asset: e.slice(0, t),
		path: e.slice(t + 6)
	} : null;
}
var $f = (e) => typeof e == "string" && e.length > 32 && e.startsWith("data:image/");
function ep(e, t) {
	let n = Kf.exec(e);
	if (!n) return null;
	let r = n[1].toLowerCase();
	if (!qf[r]) return null;
	let i;
	try {
		let t = atob(e.slice(n[0].length));
		i = new Uint8Array(t.length);
		for (let e = 0; e < t.length; e++) i[e] = t.charCodeAt(e);
	} catch {
		return null;
	}
	return tp(i, r, t);
}
function tp(e, t, n) {
	let r = t.toLowerCase(), i = qf[r];
	if (!i) return null;
	let a = Ye(Je(e));
	return {
		path: `${Wf}${a}.${i}`,
		record: {
			hash: a,
			bytes: e,
			mime: r,
			size: e.length,
			createdAt: n
		}
	};
}
function np(e, t) {
	return `${Wf}${e}.${/\.([a-z0-9]+)$/i.exec(t)?.[1]?.toLowerCase() ?? "bin"}`;
}
function rp(e, t) {
	if (t && t !== "application/octet-stream") return t.toLowerCase();
	let n = /\.([a-z0-9]+)$/i.exec(e)?.[1]?.toLowerCase();
	return Object.entries(qf).find(([, e]) => e === n)?.[0] ?? "application/octet-stream";
}
function ip(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e) => {
		let i = n.get(e);
		if (i === void 0) {
			let a = ep(e, t);
			i = a?.path ?? null, a && r.set(a.record.hash, a.record), n.set(e, i);
		}
		return i ?? e;
	}, a = (e) => {
		if ($f(e)) return i(e);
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
// src/core/map/ids.ts
var ap = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function op() {
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e);
	let t = "";
	for (let n = 0; t.length < 16; n++) n >= e.length && (crypto.getRandomValues(e), n = 0), e[n] < 248 && (t += ap[e[n] % 62]);
	return t;
}
// src/core/map/layer-scene.ts
var sp = (e) => !!e && typeof e == "object" && !Array.isArray(e), cp = (e, t) => `src.${e}.${encodeURIComponent(ue(t))}.`;
function lp(e) {
	let t = (t) => Array.isArray(e[t]) ? e[t].filter(sp) : [], n = new Map(t("layers").map((e) => [String(e.id ?? e._id ?? ""), typeof e.scene == "string" ? e.scene : ""])), r = [];
	for (let e of t("sources")) for (let t of Array.isArray(e.uses) ? e.uses : []) sp(t) && typeof t.scene == "string" && r.push([cp(String(e.id ?? ""), t), t.scene]);
	return (e) => n.get(e) || r.find(([t]) => e.startsWith(t))?.[1] || null;
}
var up = "table%3A%3A", dp = (e) => e.startsWith("src.") && e.split(".")[2] === up, fp = (e) => !!e && typeof e == "object" && !Array.isArray(e), pp = (e) => Array.isArray(e) ? e.filter(fp) : [], mp = (e) => typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() && Number.isFinite(Number(e)) ? Number(e) : null, hp = (e) => Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0)), gp = "defaultLevel0000", _p = (e, t = 0) => `lv${t}${e}`.replace(/[^A-Za-z0-9]/g, "").slice(0, 16).padEnd(16, "0"), vp = (e, t) => typeof t._id == "string" ? [[e, t._id]] : [], yp = {
	0: 0,
	1: 20,
	2: 10
};
function bp(e, t) {
	if (!("sense" in e)) return e;
	let n = vp("walls", e), r = yp[Number(e.sense)] ?? 20, i = e.sound === void 0 ? 20 : yp[Number(e.sound)] ?? 20, a = e.move !== void 0 && Number(e.move) === 0 ? 0 : 20;
	for (let [r, o] of [["sound", i], ["move", a]]) e[r] !== void 0 && e[r] !== o && t(n, `walls.${String(e._id)}.${r}`, e[r], "旧版阻挡值换成现在的");
	return {
		...e,
		sight: r,
		light: r,
		sound: i,
		move: a
	};
}
function xp(e, t, n) {
	let r = vp("lights", e);
	if (fp(e.config)) return !t || e.config.angle !== 0 ? e : (n(r, `lights.${String(e._id)}.config.angle`, 0, "原件写的是 0（旧版里 0 = 四周都照）"), {
		...e,
		config: {
			...e.config,
			angle: 360
		}
	});
	let i = mp(e.angle);
	return i === 0 && n(r, `lights.${String(e._id)}.config.angle`, 0, "原件写的是 0（旧版里 0 = 四周都照）"), {
		...e,
		config: hp({
			angle: i === 0 ? 360 : i ?? void 0,
			dim: e.dim,
			bright: e.bright,
			color: e.tintColor,
			alpha: e.tintAlpha,
			animation: e.lightAnimation,
			darkness: e.darkness
		})
	};
}
function Sp(e, t, n = {}) {
	let r = e[t];
	return typeof r != "string" || !r || fp(e.texture) && e.texture.src ? e : {
		...e,
		texture: {
			...fp(e.texture) ? e.texture : {},
			src: r,
			...hp(n)
		}
	};
}
function Cp(e) {
	let t = mp(e.scale);
	return Sp(e, "img", {
		tint: e.tint || void 0,
		scaleX: t !== null || e.mirrorX ? (t ?? 1) * (e.mirrorX ? -1 : 1) : void 0,
		scaleY: t !== null || e.mirrorY ? (t ?? 1) * (e.mirrorY ? -1 : 1) : void 0
	});
}
var wp = (e) => Sp(e, "icon", { tint: e.iconTint || void 0 });
function Tp(e, t) {
	let n = Sp(e, "img", { tint: e.tint || void 0 }), r = fp(n.texture) ? n.texture : {}, i = vp("tiles", e), a = !mp(e.rotation), o = e.sort === void 0 && e.z !== void 0 ? { sort: e.z } : {};
	if (a) return (r.anchorX === .5 || r.anchorY === .5) && t(i, `tiles.${String(e._id)}.texture.anchor`, {
		anchorX: r.anchorX,
		anchorY: r.anchorY
	}, "旧版的 x y 是左上角，锚点改记 0"), {
		...n,
		...o,
		texture: {
			...r,
			anchorX: 0,
			anchorY: 0
		}
	};
	let s = mp(e.x), c = mp(e.y), l = mp(e.width), u = mp(e.height);
	return s === null || c === null || l === null || u === null ? n : (t(i, `tiles.${String(e._id)}.position`, {
		x: e.x,
		y: e.y
	}, "旧版的 x y 是左上角，换成中心点"), {
		...n,
		...o,
		x: Math.round(s + l / 2),
		y: Math.round(c + u / 2),
		texture: {
			...r,
			anchorX: .5,
			anchorY: .5
		}
	});
}
function Ep(e) {
	if (fp(e.shape) || typeof e.type != "string") return e;
	let t = Array.isArray(e.points) ? e.points.flatMap((e) => Array.isArray(e) ? e.slice(0, 2) : [e]) : [];
	return {
		...e,
		shape: hp({
			type: e.type === "f" ? "p" : e.type === "t" ? "r" : e.type,
			width: e.width,
			height: e.height,
			radius: null,
			points: t
		})
	};
}
function Dp(e, t) {
	return fp(e.grid) || e.gridType === void 0 && typeof e.grid != "number" ? e : (e.grid !== void 0 && t([], "grid", e.grid, "旧版网格写法"), {
		...e,
		grid: hp({
			type: e.gridType ?? 1,
			size: e.grid,
			distance: e.gridDistance,
			units: e.gridUnits,
			color: e.gridColor ?? void 0,
			alpha: e.gridAlpha
		})
	});
}
function Op(e) {
	let t = e;
	if (e.environment === void 0 && (e.darkness !== void 0 || e.globalLight !== void 0 || e.globalLightThreshold !== void 0)) {
		let n = mp(e.globalLightThreshold);
		t = {
			...t,
			environment: hp({
				darknessLevel: e.darkness,
				globalLight: e.globalLight === void 0 && n === null ? void 0 : hp({
					enabled: e.globalLight,
					darkness: n === null ? void 0 : {
						min: 0,
						max: n
					}
				})
			})
		};
	}
	return e.fog === void 0 && (e.fogExploration !== void 0 || e.fogReset !== void 0) && (t = {
		...t,
		fog: hp({
			exploration: e.fogExploration,
			reset: e.fogReset ?? void 0
		})
	}), fp(t.fog) && typeof t.fog.exploration == "boolean" && t.fog.mode === void 0 && (t = {
		...t,
		fog: {
			...t.fog,
			mode: +!!t.fog.exploration
		}
	}), t;
}
function kp(e, t, n) {
	if (t === null && n === null) return [];
	let r = t ?? -Infinity, i = n ?? Infinity, a = e.flatMap((e, t) => r === i ? r >= e.bottom && r <= e.top ? [t] : [] : Math.min(i, e.top) - Math.max(r, e.bottom) > 0 ? [t] : []);
	return r === i && a.length > 1 ? [a.reduce((t, n) => e[n].bottom > e[t].bottom ? n : t)] : a;
}
var Ap = (e, t) => {
	let n = fp(e.flags) ? e.flags[t] : void 0;
	return fp(n) ? n : {};
};
function jp(e, t) {
	if (e === "walls") {
		let e = Ap(t, "wall-height");
		return [mp(e.bottom), mp(e.top)];
	}
	let n = Ap(t, "levels"), r = mp(t.elevation), i = mp(n.rangeBottom) ?? r;
	return [i, mp(n.rangeTop) ?? (e === "tokens" || e === "notes" ? i : null)];
}
function Mp(e, t) {
	let n = Ap(e, "levels").sceneLevels;
	if (!Array.isArray(n) || !n.length) return null;
	let r = n.flatMap((e) => {
		if (!Array.isArray(e)) return [];
		let t = mp(e[0]), n = mp(e[1]);
		return t === null || n === null || t === n ? [] : [{
			name: typeof e[2] == "string" ? e[2] : "",
			bottom: Math.min(t, n),
			top: Math.max(t, n)
		}];
	});
	if (r.length) return r;
	let i = [...new Map(pp(e.walls).flatMap((e) => {
		let [t, n] = jp("walls", e);
		return t === null || n === null || t >= n ? [] : [[`${t}|${n}`, {
			name: "",
			bottom: t,
			top: n
		}]];
	})).values()].sort((e, t) => e.bottom - t.bottom);
	return i.length >= 2 && i.every((e, t) => !t || e.bottom >= i[t - 1].top) ? (t.push(`「${String(e.name ?? "")}」楼层表读不出，按墙的高度分`), i) : (t.push(`「${String(e.name ?? "")}」楼层表读不出，没有分层`), null);
}
var Np = [
	"walls",
	"lights",
	"tiles",
	"tokens",
	"notes",
	"drawings",
	"sounds"
];
function Pp(e, t) {
	let n = typeof e._id == "string" ? e._id : "", r = fp(e.background) ? e.background : {}, i = hp({
		src: r.src ?? e.img ?? void 0,
		color: e.backgroundColor ?? void 0,
		tint: r.tint ?? void 0,
		alphaThreshold: r.alphaThreshold
	}), a = hp({
		anchorX: r.anchorX,
		anchorY: r.anchorY,
		fit: r.fit,
		scaleX: r.scaleX,
		scaleY: r.scaleY,
		rotation: r.rotation
	}), o = fp(e.fog) ? e.fog.overlay ?? e.fog.src : void 0, s = hp({
		background: Object.keys(i).length ? i : void 0,
		textures: Object.keys(a).length ? a : void 0,
		foreground: typeof e.foreground == "string" && e.foreground ? { src: e.foreground } : void 0,
		fog: typeof o == "string" && o ? { src: o } : void 0
	}), c = hp({
		shiftX: "shiftX" in e ? void 0 : r.offsetX,
		shiftY: "shiftY" in e ? void 0 : r.offsetY
	}), l = Mp(e, t), u = mp(e.foregroundElevation);
	if (!l) return {
		...e,
		...c,
		levels: [{
			_id: gp,
			name: "一层",
			sort: 0,
			...s,
			...u ? { elevation: { top: u } } : {}
		}]
	};
	let d = mp(Ap(e, "levels").backgroundElevation), f = d ?? 0, p = (e) => Math.max(l[e].bottom - f, f - l[e].top, 0), m = [...l.keys()].sort((e, t) => p(e) - p(t) || l[e].bottom - l[t].bottom)[0], h = kp(l, f, f)[0] ?? (d === null ? 0 : m), g = l.map((e, t) => ({
		_id: _p(n, t),
		name: e.name.trim() || `第 ${t + 1} 层`,
		sort: t,
		elevation: {
			bottom: e.bottom,
			top: e.top
		},
		...t === h ? s : {}
	})), _ = {
		...e,
		...c,
		levels: g
	};
	for (let t of Np) Array.isArray(e[t]) && (_[t] = e[t].map((e) => {
		if (!fp(e) || Array.isArray(e.levels)) return e;
		let n = kp(l, ...jp(t, e));
		return t === "tokens" && (n = n.slice(-1)), t === "tokens" ? n.length ? {
			...e,
			level: g[n[0]]._id
		} : e : n.length ? {
			...e,
			levels: n.map((e) => g[e]._id)
		} : e;
	}));
	return _;
}
function Fp(e) {
	let t = [], n = [], r = (e, n, r, i) => {
		t.push({
			owner: e,
			path: n,
			value: r,
			why: i
		});
	}, i = !("levels" in e), a = e.img !== void 0 || e.gridType !== void 0, o = e, s = (e, t) => {
		if (!Array.isArray(o[e])) return;
		let n = !1, r = o[e].map((e) => {
			if (!fp(e)) return e;
			let r = t(e);
			return n ||= r !== e, r;
		});
		n && (o = {
			...o,
			[e]: r
		});
	};
	return o = Dp(o, r), o = Op(o), s("walls", (e) => bp(e, r)), s("lights", (e) => xp(e, a, r)), s("tokens", Cp), s("notes", wp), s("drawings", Ep), i && (s("tiles", (e) => Tp(e, r)), o = Pp(o, n)), {
		scene: t.length ? l(o, t) : o,
		problems: n
	};
}
// src/core/map/vendor/atlas-uvtt/atlas-shims.ts
function Ip(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Lp(e) {
	return typeof e == "number" && Number.isFinite(e);
}
var Rp = /[\\/:*?"<>|#^[\]]/, zp = {
	"uvttFloors.fileProblem": "{file}：{problem}",
	"uvttFloors.tooMany": "一张图最多 {count} 层楼。",
	"uvttFloors.tooLarge": "这些文件加起来超过 {size} MB。",
	"uvttFloors.tooManyWalls": "这些文件加起来超过 {count} 段墙。",
	"uvttFloors.tooManyLights": "这些文件加起来超过 {count} 个光源。",
	"uvttFloors.otherGrid": "{file} 一格 {size} 像素，{other} 一格 {otherSize} 像素，不是同一套网格。",
	"levels.newName": "第 {n} 层"
};
function Bp(e, t = {}) {
	return (zp[e] ?? e).replace(/\{(\w+)\}/g, (e, n) => String(t[n] ?? `{${n}}`));
}
// src/core/map/vendor/atlas-uvtt/uvttFields.ts
var Vp = class extends Error {};
function Hp(e) {
	throw new Vp(e);
}
function Up(e) {
	return e == null;
}
function Wp(e, t) {
	return Object.hasOwn(e, t) ? e[t] : void 0;
}
function Gp(e, t) {
	return Ip(e) ? e : Hp(`${t}缺了或不是对象。`);
}
function Kp(e, t, n, r) {
	return Up(e) ? [] : Array.isArray(e) ? e.length > n ? Hp(r) : e : Hp(`${t}不是列表。`);
}
function qp(e, t, n, r) {
	return Lp(e) ? e < n || e > r ? Hp(`${t}超出范围。`) : e : Hp(`${t}缺了或不是数字。`);
}
function Jp(e, t) {
	if (!Ip(e)) return Hp(`${t}缺了或不是位置。`);
	let { distance: n } = be;
	return {
		x: qp(Wp(e, "x"), `${t}（x）`, -n, n),
		y: qp(Wp(e, "y"), `${t}（y）`, -n, n)
	};
}
function Yp(e, t) {
	return typeof e == "boolean" ? e : typeof e == "number" ? e !== 0 : typeof e == "string" ? ![
		"",
		"0",
		"false"
	].includes(e.trim().toLowerCase()) : t;
}
var Xp = /^#?(?:[0-9a-f]{2})?([0-9a-f]{6})$/i;
function Zp(e) {
	let t = typeof e == "string" ? Xp.exec(e.trim()) : null;
	return t?.[1] ? `#${t[1].toLowerCase()}` : null;
}
// src/core/map/vendor/atlas-uvtt/uvttImage.ts
var Qp = /^\s*data:[^,]{0,100},/;
function $p(e, t, n = 0) {
	return t.every((t, r) => e[n + r] === t);
}
function em(e) {
	return $p(e, [
		137,
		80,
		78,
		71,
		13,
		10,
		26,
		10
	]) ? "image/png" : $p(e, [
		82,
		73,
		70,
		70
	]) && $p(e, [
		87,
		69,
		66,
		80
	], 8) ? "image/webp" : $p(e, [
		255,
		216,
		255
	]) ? "image/jpeg" : null;
}
function tm(e) {
	return e.length <= 2048 && (/^\s*[a-z][a-z0-9+.-]*:\/\//i.test(e) || /\.(?:png|webp|jpe?g|gif|bmp|avif|svg)(?:\?.*)?\s*$/i.test(e));
}
function nm(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) t[n] = e.charCodeAt(n);
	return t;
}
function rm(e) {
	try {
		return nm(atob(e));
	} catch {
		try {
			return nm(atob(e.replace(/-/g, "+").replace(/_/g, "/")));
		} catch {
			return Hp("文件里的地图图片坏了（不是有效的 base64）。");
		}
	}
}
function im(e) {
	if (typeof e != "string" || e === "") return Hp("文件里没有地图图片。");
	if (tm(e)) return Hp("这个文件只写了图片地址，没带图片本身。");
	let t = rm(e.replace(Qp, "")), n = em(t);
	return n ? {
		bytes: t,
		type: n
	} : Hp("文件里的地图图片不是 PNG / WebP / JPEG。");
}
// src/core/map/vendor/atlas-uvtt/parseUvtt.ts
var am = (e) => e.toLocaleString("en-US"), om = (e) => e.charAt(0).toUpperCase() + e.slice(1), sm = `文件超过 ${be.fileBytes / 1024 / 1024} MB。`, cm = `文件里的墙超过 ${am(be.wallSegments)} 段。`, lm = `文件里的光源超过 ${am(be.lights)} 个。`;
function um(e, t) {
	e.left -= t, e.left < 0 && Hp(cm);
}
function dm(e, t, n) {
	return Kp(e, `${t}列表`, be.wallSegments, cm).map((e, r) => {
		let i = `第 ${r + 1} 条${t}`;
		return Array.isArray(e) ? (um(n, Math.max(0, e.length - 1)), e.map((e, t) => Jp(e, `${i}的第 ${t + 1} 个点`))) : Hp(`${om(i)}不是一串位置。`);
	});
}
function fm(e, t) {
	let n = `第 ${t + 1} 扇门`, r = Gp(e, om(n)), i = Wp(r, "bounds");
	return !Array.isArray(i) || i.length !== 2 ? Hp(`${om(n)}没有两个端点。`) : {
		bounds: [Jp(i[0], `${n}的第一个端点`), Jp(i[1], `${n}的第二个端点`)],
		closed: Yp(Wp(r, "closed"), !0)
	};
}
function pm(e, t) {
	let n = `第 ${t + 1} 个光源`, r = Gp(e, om(n)), i = Wp(r, "intensity");
	return {
		position: Jp(Wp(r, "position"), `${n}的位置`),
		range: qp(Wp(r, "range"), `${n}的范围`, 0, be.distance),
		intensity: Lp(i) && i >= 0 ? i : 1,
		color: Zp(Wp(r, "color")) ?? "#ffffff"
	};
}
function mm(e) {
	let t = Gp(e, "文件内容"), n = Gp(Wp(t, "resolution"), "地图分辨率（resolution）"), r = Gp(Wp(n, "map_size"), "地图大小（map_size）"), i = {
		x: qp(Wp(r, "x"), "地图宽度", 1, be.mapCells),
		y: qp(Wp(r, "y"), "地图高度", 1, be.mapCells)
	}, a = Wp(n, "map_origin"), o = Up(a) ? {
		x: 0,
		y: 0
	} : Jp(a, "地图原点（map_origin）"), s = { left: be.wallSegments }, c = [...dm(Wp(t, "line_of_sight"), "墙线", s), ...dm(Wp(t, "objects_line_of_sight"), "物件轮廓", s)], l = Kp(Wp(t, "portals"), "门列表", be.wallSegments, cm);
	um(s, l.length);
	let u = l.map(fm), d = Kp(Wp(t, "lights"), "光源列表", be.lights, lm).map(pm), f = Wp(t, "environment"), p = Ip(f) ? f : {}, m = Zp(Wp(p, "ambient_light")), h = Yp(Wp(p, "baked_lighting"), !1);
	return {
		origin: o,
		size: i,
		image: im(Wp(t, "image")),
		polylines: c,
		portals: u,
		lights: d,
		ambientLight: m,
		bakedLighting: h
	};
}
function hm(e) {
	if (e.length > be.fileBytes) return {
		ok: !1,
		problem: sm
	};
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		return {
			ok: !1,
			problem: "不是 Universal VTT 地图（不是有效的 JSON）。"
		};
	}
	try {
		return {
			ok: !0,
			map: mm(t)
		};
	} catch (e) {
		return e instanceof Vp ? {
			ok: !1,
			problem: e.message
		} : (console.error("[Atlas] Reading a Universal VTT file failed", e), {
			ok: !1,
			problem: "文件读不出来。"
		});
	}
}
// src/core/map/tile-edit.ts
var gm = [
	"nw",
	"n",
	"ne",
	"e",
	"se",
	"s",
	"sw",
	"w"
], _m = {
	nw: [-1, -1],
	n: [0, -1],
	ne: [1, -1],
	e: [1, 0],
	se: [1, 1],
	s: [0, 1],
	sw: [-1, 1],
	w: [-1, 0]
}, vm = (e) => e * Math.PI / 180, ym = (e) => Math.round(e * 100) / 100, bm = (e) => !!e && typeof e == "object" && !Array.isArray(e), xm = (e, t = 0) => typeof e == "number" && Number.isFinite(e) ? e : t, Sm = (e) => {
	let t = ym((e % 360 + 360) % 360);
	return t >= 360 ? 0 : t;
}, Cm = (e) => [e.width > 0 ? (e.px - e.x) / e.width : .5, e.height > 0 ? (e.py - e.y) / e.height : .5];
function wm(e) {
	let [t, n] = Cm(e), r = vm(e.rotation), i = Math.cos(r), a = Math.sin(r), o = (.5 - t) * e.width, s = (.5 - n) * e.height;
	return [e.px + o * i - s * a, e.py + o * a + s * i];
}
function Tm(e, t, n, r, i, a) {
	let o = vm(a), s = Math.cos(o), c = Math.sin(o), l = (.5 - r) * t, u = (.5 - i) * n, d = e[0] - (l * s - u * c), f = e[1] - (l * c + u * s);
	return {
		x: d - r * t,
		y: f - i * n,
		width: t,
		height: n,
		px: d,
		py: f,
		rotation: a
	};
}
function Em(e, t) {
	let [n, r] = wm(e), i = vm(e.rotation), a = Math.cos(i), o = Math.sin(i), s = (e, t) => [n + e * a - t * o, r + e * o + t * a], c = {};
	for (let t of gm) {
		let [n, r] = _m[t];
		c[t] = s(n * e.width / 2, r * e.height / 2);
	}
	return {
		scale: c,
		rot: s(0, -e.height / 2 - t)
	};
}
var Dm = (e, t, n) => ({
	...e,
	x: e.x + t,
	y: e.y + n,
	px: e.px + t,
	py: e.py + n
});
function Om(e, t, n, r) {
	let [i, a] = _m[t], o = r.min ?? 4, s = vm(e.rotation), c = Math.cos(s), l = Math.sin(s), [u, d] = wm(e), [f, p] = Cm(e), m = u - i * e.width / 2 * c + a * e.height / 2 * l, h = d - i * e.width / 2 * l - a * e.height / 2 * c, g = n[0] - m, _ = n[1] - h, v = g * c + _ * l, y = -g * l + _ * c, b = i ? Math.max(o, i * v) : e.width, x = a ? Math.max(o, a * y) : e.height;
	if (r.lock && i && a && e.width > 0 && e.height > 0) {
		let t = Math.max(b / e.width, x / e.height);
		b = Math.max(o, e.width * t), x = Math.max(o, e.height * t);
	}
	return Tm([m + i * b / 2 * c - a * x / 2 * l, h + i * b / 2 * l + a * x / 2 * c], b, x, f, p, e.rotation);
}
function km(e, t, n = {}) {
	let [r, i] = wm(e), [a, o] = Cm(e), s = Math.atan2(t[1] - i, t[0] - r) * 180 / Math.PI + 90;
	return n.step && n.step > 0 && (s = Math.round(s / n.step) * n.step), Tm([r, i], e.width, e.height, a, o, Sm(s));
}
function Am(e, t) {
	let [n, r] = wm(e), [i, a] = Cm(e);
	return Tm([n, r], e.width, e.height, i, a, Sm(t));
}
function jm(e, t, n) {
	let [r, i] = wm(e), [a, o] = Cm(e);
	return Tm([r, i], Math.max(4, t), Math.max(4, n), a, o, e.rotation);
}
function Mm(e, t, n) {
	let [r, i] = wm(e);
	return Dm(e, t - r, n - i);
}
function Nm(e, t, n) {
	let r = bm(e.texture) ? e.texture : {}, i = typeof r.anchorX == "number" && typeof r.anchorY == "number", a = Math.abs(xm(r.scaleX, 1)) || 1, o = Math.abs(xm(r.scaleY, 1)) || 1, s = Math.max(1, Math.round(n.width / a)), c = Math.max(1, Math.round(n.height / o)), l = i ? n.px + t.x : n.px - s / 2 + t.x, u = i ? n.py + t.y : n.py - c / 2 + t.y;
	return {
		x: Math.round(l),
		y: Math.round(u),
		width: s,
		height: c,
		rotation: Sm(n.rotation)
	};
}
function Pm(e, t, n) {
	let r = e.findIndex((e) => e.id === t);
	if (r < 0) return [];
	let i = n === "top" ? e.length - 1 : n === "bottom" ? 0 : n === "up" ? r + 1 : r - 1;
	if (i < 0 || i >= e.length || i === r) return [];
	let a = e.map((e) => e.id), [o] = a.splice(r, 1);
	a.splice(i, 0, o);
	let s = e.map((e) => e.sort).sort((e, t) => e - t), c = new Map(e.map((e) => [e.id, e.sort])), l = [], u = -Infinity;
	for (let [e, t] of a.entries()) {
		let n = s[e] > u ? s[e] : u + 1;
		u = n, c.get(t) !== n && l.push({
			id: t,
			sort: n
		});
	}
	return l;
}
function Fm(e, t) {
	return {
		_id: e.id,
		texture: {
			src: e.src,
			anchorX: .5,
			anchorY: .5,
			scaleX: 1,
			scaleY: 1,
			tint: "#ffffff",
			fit: "fill",
			alphaThreshold: .75
		},
		x: Math.round(e.cx + t.x),
		y: Math.round(e.cy + t.y),
		width: Math.max(1, Math.round(e.width)),
		height: Math.max(1, Math.round(e.height)),
		rotation: Sm(e.rotation ?? 0),
		alpha: e.alpha ?? 1,
		hidden: !1,
		locked: !1,
		restrictions: {
			light: !1,
			weather: !1
		},
		occlusion: {
			alpha: 0,
			modes: []
		},
		video: {
			loop: !0,
			autoplay: !0,
			volume: 0
		},
		elevation: e.elevation ?? 0,
		sort: e.sort,
		levels: [...e.levels ?? []]
	};
}
function Im(e, t, n, r) {
	let { flags: i, ...a } = e;
	return {
		...structuredClone(a),
		_id: t,
		x: Math.round(xm(e.x) + n),
		y: Math.round(xm(e.y) + n),
		sort: Math.round(r)
	};
}
var Lm = (e, t) => ({ texture: {
	...bm(e.texture) ? e.texture : {},
	src: t
} }), Rm = (e) => /\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i.test(e), zm = (e) => typeof e == "number" && Number.isFinite(e) ? e : null;
function Bm(e, t) {
	let n = (Array.isArray(e.levels) ? e.levels : []).find((e) => !!e && typeof e == "object" && e._id === t), r = n && typeof n.elevation == "object" && n.elevation ? n.elevation : null;
	return r && "top" in r && r.top !== void 0 ? zm(r.top) : zm((n && typeof n.foreground == "object" && n.foreground ? n.foreground : null)?.elevation) ?? zm(e.foregroundElevation);
}
var Vm = (e, t) => t === null ? null : e >= t ? "upper" : "lower", Hm = (e, t) => e === "upper" ? t : Math.min(0, t - 1), Um = (e) => !!e && typeof e == "object" && !Array.isArray(e), z = (e, t = 0) => typeof e == "number" && Number.isFinite(e) ? e : t, Wm = (e) => Array.isArray(e.levels) ? e.levels.filter(Um) : [], Gm = (e) => e && Um(e.textures) ? e.textures : {};
function Km(e) {
	let t = Um(e.background) ? e.background : {};
	return {
		x: z(e.shiftX, z(t.offsetX)),
		y: z(e.shiftY, z(t.offsetY))
	};
}
var qm = (e) => {
	let t = Gm(Wm(e)[0]);
	return {
		x: z(t.offsetX),
		y: z(t.offsetY)
	};
};
function Jm(e) {
	let t = Um(e.grid) ? e.grid : {}, n = z(t.size), r = z(t.type, 1), i = z(e.padding), a = z(e.width), o = z(e.height);
	if (!(n > 0) || !(i > 0)) return {
		x: 0,
		y: 0
	};
	let s = (e, t) => Math.ceil(i * e * (1 / t)) * t;
	if (r < 2) return {
		x: s(a, n),
		y: s(o, n)
	};
	let c = r >= 4, l = 2 * n / Math.sqrt(3), u = c ? .75 * l : n, d = c ? n : .75 * l, f = s(a, u), p = s(o, d);
	return Math.round(c ? f / u : p / d) % 2 == 0 ? {
		x: f,
		y: p
	} : c ? {
		x: f,
		y: p + n / 2
	} : {
		x: f + n / 2,
		y: p
	};
}
function Ym(e) {
	let t = Jm(e), n = Km(e), r = qm(e);
	return {
		x: t.x - n.x + r.x,
		y: t.y - n.y + r.y,
		width: z(e.width),
		height: z(e.height)
	};
}
function Xm(e, t, n) {
	let r = Gm(Wm(e).find((e) => e._id === t)), i = qm(e), a = z(e.width), o = z(e.height), s = n?.width || a, c = n?.height || o, l = a / s, u = o / c, d = String(r.fit ?? "fill"), f = d === "cover" ? Math.max(l, u) : d === "contain" ? Math.min(l, u) : d === "width" ? l : d === "height" ? u : null, p = (f ?? l) * z(r.scaleX, 1), m = (f ?? u) * z(r.scaleY, 1), h = Math.abs(p) * s, g = Math.abs(m) * c, _ = z(r.anchorX, .5), v = z(r.anchorY, .5), y = a / 2 + z(r.offsetX) - i.x, b = o / 2 + z(r.offsetY) - i.y;
	return {
		x: y - (p < 0 ? 1 - _ : _) * h,
		y: b - (m < 0 ? 1 - v : v) * g,
		width: h,
		height: g,
		px: y,
		py: b,
		rotation: z(r.rotation),
		mirrorX: p < 0,
		mirrorY: m < 0
	};
}
var Zm = /* @__PURE__ */ new Set([
	"fill",
	"contain",
	"cover",
	"width",
	"height"
]);
function Qm(e) {
	let t = Ym(e), n = Array.isArray(e.tiles) ? e.tiles : [], r = [];
	for (let [e, i] of n.entries()) {
		if (!Um(i)) continue;
		let n = z(i.width), a = z(i.height);
		if (!(n > 0) || !(a > 0)) continue;
		let o = Um(i.texture) ? i.texture : {}, s = typeof o.anchorX == "number" && typeof o.anchorY == "number", c = s ? Math.min(1, Math.max(0, o.anchorX)) : .5, l = s ? Math.min(1, Math.max(0, o.anchorY)) : .5, u = z(o.scaleX, 1) || 1, d = z(o.scaleY, 1) || 1, f = n * Math.abs(u), p = a * Math.abs(d), m = z(i.x) - t.x, h = z(i.y) - t.y, g = s ? m : m + n / 2, _ = s ? h : h + a / 2;
		r.push({
			id: typeof i._id == "string" ? i._id : `#${e}`,
			x: g - c * f,
			y: _ - l * p,
			width: f,
			height: p,
			px: g,
			py: _,
			rotation: z(i.rotation),
			alpha: Math.min(1, Math.max(0, z(i.alpha, 1))),
			hidden: i.hidden === !0,
			src: typeof o.src == "string" ? o.src : "",
			...typeof i.name == "string" && i.name.trim() ? { name: i.name.trim() } : {},
			fit: Zm.has(String(o.fit)) ? o.fit : "fill",
			mirrorX: u < 0,
			mirrorY: d < 0,
			kind: "tile",
			...typeof o.tint == "string" && o.tint && o.tint.toLowerCase() !== "#ffffff" ? { tint: o.tint } : {},
			order: [z(i.elevation), z(i.sort, e)],
			levels: Array.isArray(i.levels) ? i.levels.filter((e) => typeof e == "string") : []
		});
	}
	let i = (e, n, i) => {
		typeof e != "string" || !e || t.width <= 0 || t.height <= 0 || r.push({
			id: `foreground:${n[0] ?? ""}`,
			x: 0,
			y: 0,
			width: t.width,
			height: t.height,
			px: 0,
			py: 0,
			rotation: 0,
			alpha: 1,
			hidden: !1,
			src: e,
			fit: "fill",
			mirrorX: !1,
			mirrorY: !1,
			kind: "foreground",
			order: [z(i, 1e9), -1],
			levels: n
		});
	};
	for (let t of Array.isArray(e.levels) ? e.levels : []) Um(t) && Um(t.foreground) && typeof t._id == "string" && i(t.foreground.src, [t._id], Bm(e, t._id));
	return typeof e.foreground == "string" && i(e.foreground, [], e.foregroundElevation), r.sort((e, t) => e.order[0] - t.order[0] || e.order[1] - t.order[1]);
}
function $m(e) {
	let t = e.rotation * Math.PI / 180, n = Math.cos(t), r = Math.sin(t);
	return [
		[e.x, e.y],
		[e.x + e.width, e.y],
		[e.x + e.width, e.y + e.height],
		[e.x, e.y + e.height]
	].map(([t, i]) => [e.px + (t - e.px) * n - (i - e.py) * r, e.py + (t - e.px) * r + (i - e.py) * n]);
}
var eh = (e, t) => !e.levels.length || e.levels.includes(t), th = (e, t, n) => Qm({
	...e,
	tiles: [{
		...t,
		...Nm(t, Ym(e), n)
	}]
})[0] ?? n;
// src/core/map/sources/readers/json.ts
function nh(e) {
	let t = Oe(e), n = [], r = (e) => {
		if (!Ee(e)) return e;
		let t = Fp(e);
		return n.push(...t.problems), t.scene;
	};
	return Array.isArray(t) ? {
		raw: t.map(r),
		problems: n
	} : Ie(t) && Array.isArray(t.scenes) ? {
		raw: {
			...t,
			scenes: t.scenes.map(r)
		},
		problems: n
	} : {
		raw: r(t),
		problems: n
	};
}
function rh(e, t) {
	let n = structuredClone(e), r = (e, n, r) => {
		if (!Ie(e)) return;
		let i = e[n];
		if (typeof i != "string" || !i) return;
		let a = t(r, i);
		a !== void 0 && (e[n] = a);
	}, i = (e) => Array.isArray(e) ? e.filter(Ie) : [], a = i(n.levels);
	for (let e of a) r(e.background, "src", "background"), r(e.foreground, "src", "foreground"), r(e.fog, "src", "fog");
	a.length || r(n.background, "src", "background"), r(n, "foreground", "foreground"), r(n.fog, "overlay", "fog"), r(n.fog, "src", "fog");
	for (let [e, t] of [
		["notes", "note"],
		["tiles", "tile"],
		["tokens", "token"]
	]) for (let a of i(n[e])) r(a.texture, "src", t);
	for (let e of i(n.drawings)) r(e, "texture", "drawing");
	for (let e of i(n.walls)) r(e.animation, "texture", "door");
	for (let e of i(n.sounds)) r(e, "path", "sound");
	return n;
}
function ih(e) {
	let t = nh(e).raw, n = Array.isArray(t) ? t : Ie(t) && Array.isArray(t.scenes) ? t.scenes : [t], r = [];
	for (let e of n) {
		if (!Ee(e)) continue;
		let t = typeof e._id == "string" ? e._id : "";
		rh(e, (e, n) => {
			r.push({
				scene: t,
				where: e,
				src: n
			});
		});
	}
	return r.filter((e) => !/^(trpg-asset\/|https?:|data:|icons\/)/.test(e.src));
}
var ah = (e) => Array.isArray(e) && e.every((e) => Ie(e) && typeof e._id == "string"), oh = { notes: {
	fields: ["x", "y"],
	name: "text"
} }, sh = {
	tiles: "scene-tiles",
	walls: "scene-objects",
	lights: "scene-objects",
	sounds: "scene-objects",
	tokens: "scene-objects",
	regions: "scene-objects"
}, ch = {
	drawings: "绘图",
	notes: "图钉"
}, lh = { drawings: {
	from: "fvtt-drawing",
	name: "text"
} }, uh = /* @__PURE__ */ new Set([
	"notes",
	"tiles",
	"walls",
	"lights",
	"drawings",
	"regions",
	"tokens",
	"sounds",
	"templates"
]), dh = (e) => uh.has(e) ? "thing" : e === "levels" ? "structure" : "foreign", fh = {
	scenes: "structure",
	folders: "structure",
	journal: "article"
}, ph = (e) => {
	let { x: t, y: n } = Ym(e);
	return {
		x: t,
		y: n
	};
};
function mh(e, t, n, r) {
	for (let i of e) for (let [e, a] of Object.entries(i)) {
		if (!ah(a) || !a.length) continue;
		let o = `${String(i._id)}/${e}`, s = oh[e], c = lh[e];
		t.push({
			key: o,
			name: `${String(i.name)} · ${e}`,
			kind: e,
			what: r(e),
			count: a.length,
			detail: {
				parent: i._id,
				...r(e) === "thing" ? {
					placed: !0,
					origin: ph(i)
				} : {},
				...s || c ? { group: ["场景物件"] } : {},
				...sh[e] ? { drawnBy: sh[e] } : {},
				...(s || c) && ch[e] ? { display: ch[e] } : {},
				...s ? {
					pointFields: s.fields,
					geometryFields: [{
						name: s.fields.join(","),
						type: "Point"
					}],
					coords: "pixel",
					levelField: "levels",
					naming: {
						field: s.name,
						by: "format"
					},
					iconPath: ["texture", "src"]
				} : c ? {
					geometryFrom: c.from,
					geometryFields: [{
						name: "shape",
						type: "Geometry"
					}],
					coords: "pixel",
					levelField: "levels",
					hiddenField: "hidden",
					naming: {
						field: c.name,
						by: "format"
					}
				} : {}
			}
		}), n.set(o, a.map((e) => ({
			id: e._id,
			value: e
		})));
	}
}
function hh(e) {
	let { raw: t, problems: n } = nh(e), r = we(t), i = [], a = /* @__PURE__ */ new Map(), o = {
		field: "name",
		by: "format"
	}, s = (e, t, n) => {
		i.push({
			key: e,
			name: e,
			kind: t,
			what: fh[e] ?? "foreign",
			count: n.length,
			detail: { naming: o }
		}), a.set(e, n.map((e) => ({
			id: e._id,
			value: e
		})));
	}, c = Array.isArray(t) ? t : [t];
	if (r === "Scene") return s("scenes", "Scene", c), mh(c, i, a, dh), {
		items: i,
		objects: a,
		root: {
			documentName: "Scene",
			...Array.isArray(t) ? { list: !0 } : {}
		},
		problems: n
	};
	if (r === "JournalEntry") return s("journal", "JournalEntry", c), mh(c, i, a, () => "article"), {
		items: i,
		objects: a,
		root: {
			documentName: "JournalEntry",
			...Array.isArray(t) ? { list: !0 } : {}
		},
		problems: []
	};
	if (r === "Adventure") {
		let e = t, r = [...n], o = { documentName: "Adventure" };
		for (let [t, n] of Object.entries(e)) if (He.includes(t) && Array.isArray(n)) {
			if (!ah(n)) {
				r.push(`冒险的「${t}」里有没 _id 的文档，这一项原样留在原件里、没有分项`), o[t] = { count: n.length };
				continue;
			}
			let e = {
				scenes: "Scene",
				journal: "JournalEntry",
				actors: "Actor",
				items: "Item",
				tables: "RollTable",
				macros: "Macro",
				cards: "Cards",
				playlists: "Playlist",
				combats: "Combat",
				folders: "Folder"
			}[t];
			s(t, e, n), (t === "scenes" || t === "journal") && mh(n, i, a, t === "scenes" ? dh : () => "article");
		} else o[t] = n;
		return {
			items: i,
			objects: a,
			root: o,
			problems: r
		};
	}
	return {
		items: i,
		objects: a,
		root: {},
		problems: ["不是认得的 FVTT 文档导出（场景 / 日志 / 冒险）"]
	};
}
// src/core/map/tree.ts
var gh = (e, t) => e.localeCompare(t, "zh-Hans-CN"), _h = (e) => (t, n) => e === "name" ? gh(t.name, n.name) : (t.sort ?? 0) - (n.sort ?? 0) || gh(t.name, n.name);
function vh(e) {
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
function yh(e, t = "name") {
	let n = vh(e), r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n.get(t.id) ?? null;
		r.has(e) || r.set(e, []), r.get(e).push(t);
	}
	let i = _h(t), a = (e) => [...e].sort(i), o = (e, t) => a(r.get(e) ?? []).map((e) => ({
		item: e,
		depth: t,
		children: o(e.id, t + 1)
	}));
	return o(null, 0);
}
var bh = (e) => ({
	id: e._id,
	parent: p(e),
	name: e.name,
	...typeof e.sort == "number" ? { sort: e.sort } : {},
	scene: e
}), xh = (e) => vh(e.map(bh));
function Sh(e, t = "name") {
	let n = (e) => ({
		scene: e.item.scene,
		depth: e.depth,
		children: e.children.map(n)
	});
	return yh(e.map(bh), t).map(n);
}
function Ch(e, t) {
	let n = xh(e), r = /* @__PURE__ */ new Set(), i = !0;
	for (; i;) {
		i = !1;
		for (let [e, a] of n) a && (a === t || r.has(a)) && !r.has(e) && (r.add(e), i = !0);
	}
	return r;
}
function wh(e, t, n = "name") {
	let r = (e) => {
		for (let n of e) {
			if (n.scene._id === t) return n;
			let e = r(n.children);
			if (e) return e;
		}
		return null;
	}, i = r(Sh(e, n));
	return i ? kh(i.children).map((e) => ({
		scene: e.scene,
		depth: e.depth - i.depth
	})) : [];
}
function Th(e, t, n) {
	return n === null ? !0 : n === t || !e.some((e) => e._id === n) ? !1 : !Ch(e, t).has(n);
}
function Eh(e, t) {
	let n = xh(e), r = new Map(e.map((e) => [e._id, e])), i = [], a = r.has(t) ? t : null;
	for (; a;) i.unshift(r.get(a)), a = n.get(a) ?? null;
	return i;
}
function Dh(e, t, n) {
	let r = e.find((e) => e._id === n);
	if (!r) return null;
	let i = xh(e), a = i.get(n) ?? null;
	return {
		scene: r,
		newParent: a ? e.find((e) => e._id === a) ?? null : null,
		movedUp: e.filter((e) => i.get(e._id) === n),
		clearsPositions: t.filter((e) => e.scene === n).map((e) => e.who)
	};
}
function Oh(e, t, n = "name") {
	let r = t.trim().toLowerCase();
	if (!r) return [];
	let i = [], a = (e) => {
		for (let t of e) i.push(t.scene), a(t.children);
	};
	return a(Sh(e, n)), i.filter((e) => e.name.toLowerCase().includes(r));
}
function kh(e) {
	let t = [], n = (e) => {
		for (let r of e) t.push({
			scene: r.scene,
			depth: r.depth
		}), n(r.children);
	};
	return n(e), t;
}
var Ah = "放在集顶层（无上级）";
function jh(e, t, n = "name") {
	let r = e.find((e) => e._id === t), i = r ? p(r) : null, a = i && e.some((e) => e._id === i) ? i : null, o = Ch(e, t);
	return [{
		id: null,
		name: Ah,
		depth: 0,
		why: a === null ? "当前上级" : ""
	}, ...kh(Sh(e, n)).map(({ scene: n, depth: r }) => ({
		id: n._id,
		name: n.name,
		depth: r,
		why: n._id === t ? "当前地图" : o.has(n._id) ? "不能挂到子地图下，会形成循环" : n._id === a ? "当前上级" : Th(e, t, n._id) ? "" : "不能选这张图"
	}))];
}
// src/core/map/scene-flag.ts
var Mh = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Nh(e, t, n) {
	let r = Mh(e.flags) ? e.flags : {}, i = { ...Mh(r["trpg-assistant"]) ? r[O] : {} };
	return n === void 0 ? delete i[t] : i[t] = n, {
		...e,
		flags: {
			...r,
			[O]: i
		}
	};
}
// src/core/map/ops.ts
var Ph = (e) => !!e && typeof e == "object" && !Array.isArray(e), Fh = (e) => Ph(e) && typeof e._id == "string" ? e._id : null;
function Ih(e, t) {
	return {
		...Ph(e) ? e : {},
		...t
	};
}
function Lh(e, t) {
	let { block: n } = m(e);
	if (n.scenes.some((e) => Fh(e) === t._id)) throw Error(`地图编号重复：${t._id}`);
	return Ih(e, { scenes: [...n.scenes, t] });
}
function Rh(e, t) {
	let { block: n } = m(e), r = !1, i = n.scenes.map((e) => Fh(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图：${t._id}`);
	return Ih(e, { scenes: i });
}
function zh(e, t) {
	let { block: n } = m(e);
	if (!n.scenes.find((e) => Fh(e) === t)) throw Error(`找不到地图：${t}`);
	let r = xh(y(e).view.scenes), i = r.get(t) ?? null, a = [], o = n.scenes.filter((e) => Fh(e) !== t).map((e) => {
		let n = Fh(e);
		return !n || r.get(n) !== t ? e : (a.push(n), Nh(e, "parent", i ?? void 0));
	}), s = n.positions.filter((e) => !(Ph(e) && e.scene === t)), c = n.layers.filter((e) => !(Ph(e) && e.scene === t));
	return {
		map: Fe(Ih(e, {
			scenes: o,
			positions: s,
			layers: c
		}), t),
		movedUp: a
	};
}
function Bh(e, t, n = {}) {
	let r = zh(e, t);
	return {
		...r,
		map: IO(e, r.map, n)
	};
}
function Vh(e, t) {
	let n = xh(y(e).view.scenes), r = [], i = (e) => {
		for (let [t, a] of n) a === e && !r.includes(t) && (r.push(t), i(t));
	};
	return i(t), r;
}
function Hh(e, t, n = {}) {
	let r = [...Vh(e, t).reverse(), t], i = Ph(e) ? e : {};
	for (let e of r) i = zh(i, e).map;
	return {
		map: IO(e, i, n),
		removed: r
	};
}
function Uh(e, t, n) {
	let { block: r } = m(e);
	return Ih(e, { positions: [...r.positions.filter((e) => !(Ph(e) && e.who === t)), {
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
function Wh(e, t) {
	let { block: n } = m(e);
	return Ih(e, { positions: n.positions.filter((e) => !(Ph(e) && e.who === t)) });
}
function Gh(e, t, n) {
	let { block: r } = m(e);
	return !t.length && !n.length ? Ih(e, {}) : Ih(e, { groups: [...r.groups.filter((e) => !(Ph(e) && typeof e.id == "string" && t.includes(e.id))), ...n] });
}
// src/core/map/folders.ts
var Kh = "未分类", qh = "直接", Jh = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function Yh(e, t) {
	let n = e.meta?.folders, r = e.fields.category;
	if (n?.skip !== void 0) {
		let e = t.folder ?? [];
		return e.slice(n.skip).map((t, r) => ({
			id: e.slice(0, n.skip + r + 1).join(" / "),
			name: t
		}));
	}
	if (!r) return [];
	let i = Jh(t.properties[r]), a = i !== null && n?.under && Object.hasOwn(n.under, i) ? n.under[i] : void 0, o = {
		id: i ?? "未分类",
		name: i ?? "未分类"
	};
	if (!a) return [o];
	let s = Jh(t.properties[a]);
	return [o, {
		id: JSON.stringify([i, s ?? "未分类"]),
		name: s ?? "未分类"
	}];
}
function Xh(e) {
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
		for (let n of Yh(e, t)) r = s(n.id, n.name, r);
		if (!r) n.push(t);
		else {
			r.own.push(t), i.set(t.id, r);
			for (let e = r; e; e = e.parent) e.count++;
		}
	}
	let c = [], l = (e) => {
		e.sort((e, t) => Number(Zh(e)) - Number(Zh(t)));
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
var Zh = (e) => e.id === "未分类" || e.id.endsWith(`${JSON.stringify("未分类")}]`), Qh = /* @__PURE__ */ new WeakMap();
function $h(e) {
	let t = Qh.get(e);
	return t || (t = Xh(e), Qh.set(e, t)), t;
}
function eg(e, t) {
	let n = $h(e);
	return n.at.get(t.id) || Yh(e, t).reduce((e, t) => n.byId.get(t.id) ?? {
		...t,
		parent: e,
		children: [],
		own: [],
		count: 0,
		...e?.color ? { color: e.color } : {}
	}, null);
}
function tg(e) {
	let t = [];
	for (let n = e; n; n = n.parent) t.unshift(n);
	return t;
}
var ng = (e) => tg(e).filter((e) => !Zh(e)).map((e) => e.name).join(" › "), rg = (e) => [...e.own, ...e.children.flatMap(rg)];
function ig(e) {
	let t = e[0];
	if (!t) return 0;
	let n = 0;
	for (; n < t.length && e.every((e) => e[n] === t[n]);) n++;
	return n;
}
// node_modules/jsts/hasInterface.js
function B(e, t) {
	return e.interfaces_ && e.interfaces_.indexOf(t) > -1;
}
// node_modules/jsts/org/locationtech/jts/util/NumberUtil.js
var ag = class {
	static equalsWithTolerance(e, t, n) {
		return Math.abs(e - t) <= n;
	}
}, og = class e extends Error {
	constructor(t) {
		super(t), this.name = Object.keys({ Exception: e })[0];
	}
	toString() {
		return this.message;
	}
}, V = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalArgumentException: e })[0];
	}
}, sg = class {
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
function H() {}
H.NaN = NaN, H.isNaN = (e) => Number.isNaN(e), H.isInfinite = (e) => !Number.isFinite(e), H.MAX_VALUE = Number.MAX_VALUE, H.POSITIVE_INFINITY = Infinity, H.NEGATIVE_INFINITY = -Infinity, typeof Float64Array == "function" && typeof Int32Array == "function" ? (function() {
	let e = 2146435072, t = /* @__PURE__ */ new Float64Array(1), n = new Int32Array(t.buffer);
	H.doubleToLongBits = function(r) {
		t[0] = r;
		let i = n[0] | 0, a = n[1] | 0;
		return (a & e) == e && a & 1048575 && i !== 0 && (i = 0, a = 2146959360), new sg(a, i);
	}, H.longBitsToDouble = function(e) {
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
	H.doubleToLongBits = function(a) {
		let o, s, c, l, u, d, f, p, m;
		if (a < 0 || 1 / a == -Infinity ? (d = 1 << 31, a = -a) : d = 0, a === 0) return m = 0, p = d, new sg(p, m);
		if (a === Infinity) return m = 0, p = d | 2146435072, new sg(p, m);
		if (a !== a) return m = 0, p = 2146959360, new sg(p, m);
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
		return p |= f << 20, p |= d, new sg(p, m);
	}, H.longBitsToDouble = function(t) {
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
function cg() {}
// node_modules/jsts/java/io/Serializable.js
function lg() {}
// node_modules/jsts/java/lang/RuntimeException.js
var ug = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ RuntimeException: e })[0];
	}
}, dg = class e extends ug {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length === 0) ug.constructor_.call(this);
		else if (arguments.length === 1) {
			let e = arguments[0];
			ug.constructor_.call(this, e);
		}
	}
}, fg = class e {
	static isTrue() {
		if (arguments.length === 1) {
			let t = arguments[0];
			e.isTrue(t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (!e) throw t === null ? new dg() : new dg(t);
		}
	}
	static shouldNeverReachHere() {
		if (arguments.length === 0) e.shouldNeverReachHere(null);
		else if (arguments.length === 1) {
			let e = arguments[0];
			throw new dg("Should never reach here" + (e === null ? "" : ": " + e));
		}
	}
	static equals() {
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.equals(t, n, null);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (!t.equals(e)) throw new dg("Expected " + e + " but encountered " + t + (n === null ? "" : ": " + n));
		}
	}
};
// node_modules/jsts/java/lang/Cloneable.js
function pg() {}
// node_modules/jsts/java/util/Comparator.js
function mg() {}
// node_modules/jsts/org/locationtech/jts/geom/Coordinate.js
var hg = /* @__PURE__ */ new ArrayBuffer(8), gg = new Float64Array(hg), _g = new Int32Array(hg), U = class e {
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
		return gg[0] = e, _g[0] ^ _g[1];
	}
	equals2D() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.x === e.x && this.y === e.y;
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return !(!ag.equalsWithTolerance(this.x, e.x, t) || !ag.equalsWithTolerance(this.y, e.y, t));
		}
	}
	setM(t) {
		throw new V("Invalid ordinate index: " + e.M);
	}
	equals3D(e) {
		return this.x === e.x && this.y === e.y && (this.getZ() === e.getZ() || H.isNaN(this.getZ()) && H.isNaN(e.getZ()));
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
		return H.NaN;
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
			default: throw new V("Invalid ordinate index: " + t);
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
		throw new V("Invalid ordinate index: " + t);
	}
	equals(t) {
		return t instanceof e && this.equals2D(t);
	}
	equalInZ(e, t) {
		return ag.equalsWithTolerance(this.getZ(), e.getZ(), t);
	}
	setZ(e) {
		this.z = e;
	}
	clone() {
		try {
			return null;
		} catch (e) {
			if (e instanceof CloneNotSupportedException) return fg.shouldNeverReachHere("this shouldn't happen because this class is Cloneable"), null;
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
			cg,
			pg,
			lg
		];
	}
};
U.DimensionalComparator = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._dimensionsToTest = 2, arguments.length === 0) e.constructor_.call(this, 2);
		else if (arguments.length === 1) {
			let e = arguments[0];
			if (e !== 2 && e !== 3) throw new V("only 2 or 3 dimensions may be specified");
			this._dimensionsToTest = e;
		}
	}
	static compare(e, t) {
		return e < t ? -1 : e > t ? 1 : H.isNaN(e) ? H.isNaN(t) ? 0 : -1 : +!!H.isNaN(t);
	}
	compare(t, n) {
		let r = e.compare(t.x, n.x);
		if (r !== 0) return r;
		let i = e.compare(t.y, n.y);
		return i === 0 ? this._dimensionsToTest <= 2 ? 0 : e.compare(t.getZ(), n.getZ()) : i;
	}
	get interfaces_() {
		return [mg];
	}
}, U.NULL_ORDINATE = H.NaN, U.X = 0, U.Y = 1, U.Z = 2, U.M = 3;
// node_modules/jsts/org/locationtech/jts/algorithm/Length.js
var vg = class {
	static ofLine(e) {
		let t = e.size();
		if (t <= 1) return 0;
		let n = 0, r = new U();
		e.getCoordinate(0, r);
		let i = r.x, a = r.y;
		for (let o = 1; o < t; o++) {
			e.getCoordinate(o, r);
			let t = r.x, s = r.y, c = t - i, l = s - a;
			n += Math.sqrt(c * c + l * l), i = t, a = s;
		}
		return n;
	}
}, yg = class {
	filter(e) {}
}, bg = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ UnsupportedOperationException: e })[0];
	}
}, xg = class {
	add() {}
	addAll() {}
	isEmpty() {}
	iterator() {}
	size() {}
	toArray() {}
	remove() {}
}, Sg = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ IndexOutOfBoundsException: e })[0];
	}
}, Cg = class extends xg {
	get() {}
	set() {}
	isEmpty() {}
}, wg = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ NoSuchElementException: e })[0];
	}
}, Tg = class extends Cg {
	constructor(e) {
		super(), this.array = [], e instanceof xg && this.addAll(e);
	}
	get interfaces_() {
		return [Cg, xg];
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
		return new Eg(this);
	}
	get(e) {
		if (e < 0 || e >= this.size()) throw new Sg();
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
}, Eg = class {
	constructor(e) {
		this.arrayList = e, this.position = 0;
	}
	next() {
		if (this.position === this.arrayList.size()) throw new wg();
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
}, Dg = class e extends Tg {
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
		if (arguments.length === 2 && typeof arguments[1] == "boolean" && B(arguments[0], xg)) {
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
			if (arguments[0] instanceof U && typeof arguments[1] == "boolean") {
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
			if (typeof arguments[2] == "boolean" && Number.isInteger(arguments[0]) && arguments[1] instanceof U) {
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
Dg.coordArrayType = [].fill(null);
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXY.js
var Og = class e extends U {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (arguments.length === 0) U.constructor_.call(this);
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				U.constructor_.call(this, e.x, e.y);
			} else if (arguments[0] instanceof U) {
				let e = arguments[0];
				U.constructor_.call(this, e.x, e.y);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			U.constructor_.call(this, e, t, U.NULL_ORDINATE);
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
			default: throw new V("Invalid ordinate index: " + t);
		}
	}
	setZ(e) {
		throw new V("CoordinateXY dimension 2 does not support z-ordinate");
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
		return U.NULL_ORDINATE;
	}
	getOrdinate(t) {
		switch (t) {
			case e.X: return this.x;
			case e.Y: return this.y;
		}
		throw new V("Invalid ordinate index: " + t);
	}
};
Og.X = 0, Og.Y = 1, Og.Z = -1, Og.M = -1;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYM.js
var kg = class e extends U {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._m = null, arguments.length === 0) U.constructor_.call(this), this._m = 0;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				U.constructor_.call(this, e.x, e.y), this._m = e._m;
			} else if (arguments[0] instanceof U) {
				let e = arguments[0];
				U.constructor_.call(this, e.x, e.y), this._m = this.getM();
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			U.constructor_.call(this, e, t, U.NULL_ORDINATE), this._m = n;
		}
	}
	setM(e) {
		this._m = e;
	}
	setZ(e) {
		throw new V("CoordinateXY dimension 2 does not support z-ordinate");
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
			default: throw new V("Invalid ordinate index: " + t);
		}
	}
	getZ() {
		return U.NULL_ORDINATE;
	}
	getOrdinate(t) {
		switch (t) {
			case e.X: return this.x;
			case e.Y: return this.y;
			case e.M: return this._m;
		}
		throw new V("Invalid ordinate index: " + t);
	}
};
kg.X = 0, kg.Y = 1, kg.Z = -1, kg.M = 2;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateXYZM.js
var Ag = class e extends U {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._m = null, arguments.length === 0) U.constructor_.call(this), this._m = 0;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof e) {
				let e = arguments[0];
				U.constructor_.call(this, e), this._m = e._m;
			} else if (arguments[0] instanceof U) {
				let e = arguments[0];
				U.constructor_.call(this, e), this._m = this.getM();
			}
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			U.constructor_.call(this, e, t, n), this._m = r;
		}
	}
	setM(e) {
		this._m = e;
	}
	getOrdinate(e) {
		switch (e) {
			case U.X: return this.x;
			case U.Y: return this.y;
			case U.Z: return this.getZ();
			case U.M: return this.getM();
		}
		throw new V("Invalid ordinate index: " + e);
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
			case U.X:
				this.x = t;
				break;
			case U.Y:
				this.y = t;
				break;
			case U.Z:
				this.z = t;
				break;
			case U.M:
				this._m = t;
				break;
			default: throw new V("Invalid ordinate index: " + e);
		}
	}
}, jg = class e {
	static measures(e) {
		return e instanceof Og ? 0 : e instanceof kg || e instanceof Ag ? 1 : (e instanceof U, 0);
	}
	static create() {
		if (arguments.length === 1) {
			let t = arguments[0];
			return e.create(t, 0);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return e === 2 ? new Og() : e === 3 && t === 0 ? new U() : e === 3 && t === 1 ? new kg() : e === 4 && t === 1 ? new Ag() : new U();
		}
	}
	static dimension(e) {
		return e instanceof Og ? 2 : e instanceof kg ? 3 : e instanceof Ag ? 4 : (e instanceof U, 3);
	}
}, Mg = class e {
	static log10(t) {
		let n = Math.log(t);
		return H.isInfinite(n) || H.isNaN(n) ? n : n / e.LOG_10;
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
Mg.LOG_10 = Math.log(10);
// node_modules/jsts/java/lang/System.js
var Ng = class {
	static arraycopy(e, t, n, r, i) {
		let a = 0;
		for (let o = t; o < t + i; o++) n[r + a] = e[o], a++;
	}
	static getProperty(e) {
		return { "line.separator": "\n" }[e];
	}
}, Pg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._minx = null, this._maxx = null, this._miny = null, this._maxy = null, arguments.length === 0) this.init();
		else if (arguments.length === 1) {
			if (arguments[0] instanceof U) {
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
			if (arguments[0] instanceof U) {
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
			if (arguments[0] instanceof U) {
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
		return e = 37 * e + U.hashCode(this._minx), e = 37 * e + U.hashCode(this._maxx), e = 37 * e + U.hashCode(this._miny), e = 37 * e + U.hashCode(this._maxy), e;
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
			if (arguments[0] instanceof U) {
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
			if (arguments[0] instanceof U) {
				let e = arguments[0];
				return this.intersects(e.x, e.y);
			}
		} else if (arguments.length === 2) {
			if (arguments[0] instanceof U && arguments[1] instanceof U) {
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
		return this.isNull() ? null : new U((this.getMinX() + this.getMaxX()) / 2, (this.getMinY() + this.getMaxY()) / 2);
	}
	init() {
		if (arguments.length === 0) this.setToNull();
		else if (arguments.length === 1) {
			if (arguments[0] instanceof U) {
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
		return [cg, lg];
	}
}, Fg = class e {
	static scroll(t, n) {
		let r = e.indexOf(n, t);
		if (r < 0) return null;
		let i = Array(t.length).fill(null);
		Ng.arraycopy(t, r, i, 0, t.length - r), Ng.arraycopy(t, 0, i, t.length - r, r), Ng.arraycopy(i, 0, t, 0, t.length);
	}
	static removeRepeatedPoints(t) {
		return e.hasRepeatedPoints(t) ? new Dg(t, !1).toCoordinateArray() : t;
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
		let t = new Pg();
		for (let n = 0; n < e.length; n++) t.expandToInclude(e[n]);
		return t;
	}
	static extract(e, t, n) {
		t = Mg.clamp(t, 0, e.length), n = Mg.clamp(n, -1, e.length);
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
		let n = new Dg();
		for (let r = 0; r < e.length; r++) t.intersects(e[r]) && n.add(e[r], !0);
		return n.toCoordinateArray();
	}
	static measures(e) {
		if (e === null || e.length === 0) return 0;
		let t = 0;
		for (let n of e) t = Math.max(t, jg.measures(n));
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
		for (let n of e) t = Math.max(t, jg.dimension(n));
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
}, Ig = class {
	compare(e, t) {
		let n = e, r = t;
		return Fg.compare(n, r);
	}
	get interfaces_() {
		return [mg];
	}
}, Lg = class {
	compare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = Fg.compare(n, r);
		return Fg.isEqualReversed(n, r) ? 0 : i;
	}
	OLDcompare(e, t) {
		let n = e, r = t;
		if (n.length < r.length) return -1;
		if (n.length > r.length) return 1;
		if (n.length === 0) return 0;
		let i = Fg.increasingDirection(n), a = Fg.increasingDirection(r), o = i > 0 ? 0 : n.length - 1, s = a > 0 ? 0 : n.length - 1;
		for (let e = 0; e < n.length; e++) {
			let e = n[o].compareTo(r[s]);
			if (e !== 0) return e;
			o += i, s += a;
		}
		return 0;
	}
	get interfaces_() {
		return [mg];
	}
};
Fg.ForwardComparator = Ig, Fg.BidirectionalComparator = Lg, Fg.coordArrayType = [].fill(null);
// node_modules/jsts/java/lang/Character.js
var Rg = class {
	static isWhitespace(e) {
		return e <= 32 && e >= 0 || e === 127;
	}
	static toUpperCase(e) {
		return e.toUpperCase();
	}
}, W = class e {
	static toDimensionSymbol(t) {
		switch (t) {
			case e.FALSE: return e.SYM_FALSE;
			case e.TRUE: return e.SYM_TRUE;
			case e.DONTCARE: return e.SYM_DONTCARE;
			case e.P: return e.SYM_P;
			case e.L: return e.SYM_L;
			case e.A: return e.SYM_A;
		}
		throw new V("Unknown dimension value: " + t);
	}
	static toDimensionValue(t) {
		switch (Rg.toUpperCase(t)) {
			case e.SYM_FALSE: return e.FALSE;
			case e.SYM_TRUE: return e.TRUE;
			case e.SYM_DONTCARE: return e.DONTCARE;
			case e.SYM_P: return e.P;
			case e.SYM_L: return e.L;
			case e.SYM_A: return e.A;
		}
		throw new V("Unknown dimension symbol: " + t);
	}
};
W.P = 0, W.L = 1, W.A = 2, W.FALSE = -1, W.TRUE = -2, W.DONTCARE = -3, W.SYM_FALSE = "F", W.SYM_TRUE = "T", W.SYM_DONTCARE = "*", W.SYM_P = "0", W.SYM_L = "1", W.SYM_A = "2";
// node_modules/jsts/org/locationtech/jts/geom/Geometry.js
var G = class e {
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
		if (t.getTypeCode() === e.TYPECODE_GEOMETRYCOLLECTION) throw new V("This method does not support GeometryCollection arguments");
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
		return this._envelope === null && (this._envelope = this.computeEnvelopeInternal()), new Pg(this._envelope);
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
			pg,
			cg,
			lg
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
G.constructor_ = function(e) {
	e && (this._envelope = null, this._userData = null, this._factory = e, this._SRID = e.getSRID());
}, G.TYPECODE_POINT = 0, G.TYPECODE_MULTIPOINT = 1, G.TYPECODE_LINESTRING = 2, G.TYPECODE_LINEARRING = 3, G.TYPECODE_MULTILINESTRING = 4, G.TYPECODE_POLYGON = 5, G.TYPECODE_MULTIPOLYGON = 6, G.TYPECODE_GEOMETRYCOLLECTION = 7, G.TYPENAME_POINT = "Point", G.TYPENAME_MULTIPOINT = "MultiPoint", G.TYPENAME_LINESTRING = "LineString", G.TYPENAME_LINEARRING = "LinearRing", G.TYPENAME_MULTILINESTRING = "MultiLineString", G.TYPENAME_POLYGON = "Polygon", G.TYPENAME_MULTIPOLYGON = "MultiPolygon", G.TYPENAME_GEOMETRYCOLLECTION = "GeometryCollection", G.geometryChangedFilter = {
	get interfaces_() {
		return [yg];
	},
	filter(e) {
		e.geometryChangedAction();
	}
};
// node_modules/jsts/org/locationtech/jts/geom/CoordinateFilter.js
var zg = class {
	filter(e) {}
}, Bg = class {}, K = class {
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
		return H.NaN;
	}
	setOrdinate(e, t, n) {}
	getZ(e) {
		return this.hasZ() ? this.getOrdinate(e, 2) : H.NaN;
	}
	size() {}
	getOrdinate(e, t) {}
	get interfaces_() {
		return [pg];
	}
};
K.X = 0, K.Y = 1, K.Z = 2, K.M = 3;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequences.js
var Vg = class e {
	static scroll() {
		if (arguments.length === 2) {
			if (B(arguments[0], K) && Number.isInteger(arguments[1])) {
				let t = arguments[0], n = arguments[1];
				e.scroll(t, n, e.isRing(t));
			} else if (B(arguments[0], K) && arguments[1] instanceof U) {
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
			if (e.getOrdinate(i, n) !== t.getOrdinate(i, n) && !(H.isNaN(r) && H.isNaN(a))) return !1;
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
		return r === 0 ? n : r <= 3 ? e.createClosedRing(t, n, 4) : n.getOrdinate(0, K.X) === n.getOrdinate(r - 1, K.X) && n.getOrdinate(0, K.Y) === n.getOrdinate(r - 1, K.Y) ? n : e.createClosedRing(t, n, r + 1);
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
		return t === 0 ? !0 : t <= 3 ? !1 : e.getOrdinate(0, K.X) === e.getOrdinate(t - 1, K.X) && e.getOrdinate(0, K.Y) === e.getOrdinate(t - 1, K.Y);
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
		for (let n = 0; n < t.size(); n++) if (e.x === t.getOrdinate(n, K.X) && e.y === t.getOrdinate(n, K.Y)) return n;
		return -1;
	}
	static createClosedRing(t, n, r) {
		let i = t.create(r, n.getDimension()), a = n.size();
		e.copy(n, 0, i, 0, a);
		for (let t = a; t < r; t++) e.copy(n, 0, i, t, 1);
		return i;
	}
}, Hg = class {
	filter(e) {}
}, Ug = class {
	filter(e, t) {}
	isGeometryChanged() {}
	isDone() {}
}, Wg = class e extends G {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._points = null, arguments.length !== 0 && arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			G.constructor_.call(this, t), this.init(e);
		}
	}
	computeEnvelopeInternal() {
		return this.isEmpty() ? new Pg() : this._points.expandEnvelope(new Pg());
	}
	isRing() {
		return this.isClosed() && Fg.isRing(this.getCoordinates());
	}
	getCoordinates() {
		return this._points.toCoordinateArray();
	}
	copyInternal() {
		return new e(this._points.copy(), this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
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
		return Vg.reverse(e), this.getFactory().createLineString(e);
	}
	getEndPoint() {
		return this.isEmpty() ? null : this.getPointN(this.getNumPoints() - 1);
	}
	getTypeCode() {
		return G.TYPECODE_LINESTRING;
	}
	getDimension() {
		return 1;
	}
	getBoundary() {
		throw new bg();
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
					Vg.reverse(e), this._points = e;
				}
				return null;
			}
		}
	}
	getCoordinate() {
		return this.isEmpty() ? null : this._points.getCoordinate(0);
	}
	getBoundaryDimension() {
		return this.isClosed() ? W.FALSE : 0;
	}
	getLength() {
		return vg.ofLine(this._points);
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
		if (B(arguments[0], zg)) {
			let e = arguments[0];
			for (let t = 0; t < this._points.size(); t++) e.filter(this._points.getCoordinate(t));
		} else if (B(arguments[0], Ug)) {
			let e = arguments[0];
			if (this._points.size() === 0) return null;
			for (let t = 0; t < this._points.size() && (e.filter(this._points, t), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else (B(arguments[0], Hg) || B(arguments[0], yg)) && arguments[0].filter(this);
	}
	getCoordinateN(e) {
		return this._points.getCoordinate(e);
	}
	getGeometryType() {
		return G.TYPENAME_LINESTRING;
	}
	isEmpty() {
		return this._points.size() === 0;
	}
	init(e) {
		if (e === null && (e = this.getFactory().getCoordinateSequenceFactory().create([])), e.size() === 1) throw new V("Invalid number of points in LineString (found " + e.size() + " - must be 0 or >= 2)");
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
		return [Bg];
	}
}, Gg = class e extends Wg {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		Wg.constructor_.call(this, e, t), this.validateConstruction();
	}
	copyInternal() {
		return new e(this._points.copy(), this._factory);
	}
	getBoundaryDimension() {
		return W.FALSE;
	}
	isClosed() {
		return this.isEmpty() ? !0 : super.isClosed.call(this);
	}
	reverseInternal() {
		let e = this._points.copy();
		return Vg.reverse(e), this.getFactory().createLinearRing(e);
	}
	getTypeCode() {
		return G.TYPECODE_LINEARRING;
	}
	validateConstruction() {
		if (!this.isEmpty() && !super.isClosed.call(this)) throw new V("Points of LinearRing do not form a closed linestring");
		if (this.getCoordinateSequence().size() >= 1 && this.getCoordinateSequence().size() < e.MINIMUM_VALID_SIZE) throw new V("Invalid number of points in LinearRing (found " + this.getCoordinateSequence().size() + " - must be 0 or >= 4)");
	}
	getGeometryType() {
		return G.TYPENAME_LINEARRING;
	}
};
Gg.MINIMUM_VALID_SIZE = 4;
// node_modules/jsts/org/locationtech/jts/geom/CoordinateSequenceFactory.js
var Kg = class {
	create() {
		if (arguments.length === 1) (arguments[0] instanceof Array || B(arguments[0], K)) && arguments[0];
		else if (arguments.length === 2) arguments[0], arguments[1];
		else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1];
			return arguments[2], this.create(e, t);
		}
	}
}, qg = class {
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
}, Jg = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._dimension = 3, this._measures = 0, this._coordinates = null, arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let t = arguments[0];
				e.constructor_.call(this, t, Fg.dimension(t), Fg.measures(t));
			} else if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this._coordinates = Array(e).fill(null);
				for (let t = 0; t < e; t++) this._coordinates[t] = new U();
			} else if (B(arguments[0], K)) {
				let e = arguments[0];
				if (e === null) return this._coordinates = [].fill(null), null;
				this._dimension = e.getDimension(), this._measures = e.getMeasures(), this._coordinates = Array(e.size()).fill(null);
				for (let t = 0; t < this._coordinates.length; t++) this._coordinates[t] = e.getCoordinateCopy(t);
			}
		} else if (arguments.length === 2) {
			if (arguments[0] instanceof Array && Number.isInteger(arguments[1])) {
				let t = arguments[0], n = arguments[1];
				e.constructor_.call(this, t, n, Fg.measures(t));
			} else if (Number.isInteger(arguments[0]) && Number.isInteger(arguments[1])) {
				let e = arguments[0], t = arguments[1];
				this._coordinates = Array(e).fill(null), this._dimension = t;
				for (let n = 0; n < e; n++) this._coordinates[n] = jg.create(t);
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
		return jg.create(this.getDimension(), this.getMeasures());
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
			let e = new qg(17 * this._coordinates.length);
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
		return this.hasM() ? this._coordinates[e].getM() : H.NaN;
	}
	setOrdinate(e, t, n) {
		switch (t) {
			case K.X:
				this._coordinates[e].x = n;
				break;
			case K.Y:
				this._coordinates[e].y = n;
				break;
			default: this._coordinates[e].setOrdinate(t, n);
		}
	}
	getZ(e) {
		return this.hasZ() ? this._coordinates[e].getZ() : H.NaN;
	}
	size() {
		return this._coordinates.length;
	}
	getOrdinate(e, t) {
		switch (t) {
			case K.X: return this._coordinates[e].x;
			case K.Y: return this._coordinates[e].y;
			default: return this._coordinates[e].getOrdinate(t);
		}
	}
	get interfaces_() {
		return [K, lg];
	}
}, Yg = class e {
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
				return new Jg(e);
			}
			if (B(arguments[0], K)) {
				let e = arguments[0];
				return new Jg(e);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return t > 3 && (t = 3), t < 2 && (t = 2), new Jg(e, t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = t - n;
			return n > 1 && (n = 1), r > 3 && (r = 3), r < 2 && (r = 2), new Jg(e, r + n, n);
		}
	}
	get interfaces_() {
		return [Kg, lg];
	}
};
Yg.instanceObject = new Yg();
// node_modules/jsts/java/util/Set.js
var Xg = class extends xg {
	contains() {}
}, Zg = class extends Xg {}, Qg = class extends Zg {
	constructor(e) {
		super(), this.array = [], e instanceof xg && this.addAll(e);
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
		throw new bg();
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
		return new $g(this.array);
	}
}, $g = class {
	constructor(e) {
		this.array = e, this.position = 0;
	}
	next() {
		if (this.position === this.array.length) throw new wg();
		return this.array[this.position++];
	}
	hasNext() {
		return this.position < this.array.length;
	}
	remove() {
		throw new bg();
	}
}, e_ = class {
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
		let t = new Tg();
		for (let n of e) t.add(n);
		return t;
	}
	static copyOf(e, t) {
		return e.slice(0, t);
	}
}, t_ = class e extends G {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._geometries = null, arguments.length !== 0 && arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (G.constructor_.call(this, t), e === null && (e = []), G.hasNullElements(e)) throw new V("geometries must not contain null elements");
			this._geometries = e;
		}
	}
	computeEnvelopeInternal() {
		let e = new Pg();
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
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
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
		let e = this._geometries.length, t = new Tg(e);
		for (let n = 0; n < e; n++) t.add(this._geometries[n].reverse());
		return this.getFactory().buildGeometry(t);
	}
	getTypeCode() {
		return G.TYPECODE_GEOMETRYCOLLECTION;
	}
	getDimension() {
		let e = W.FALSE;
		for (let t = 0; t < this._geometries.length; t++) e = Math.max(e, this._geometries[t].getDimension());
		return e;
	}
	getNumGeometries() {
		return this._geometries.length;
	}
	getBoundary() {
		return G.checkNotGeometryCollection(this), fg.shouldNeverReachHere(), null;
	}
	getGeometryType() {
		return G.TYPENAME_GEOMETRYCOLLECTION;
	}
	isEmpty() {
		for (let e = 0; e < this._geometries.length; e++) if (!this._geometries[e].isEmpty()) return !1;
		return !0;
	}
	normalize() {
		for (let e = 0; e < this._geometries.length; e++) this._geometries[e].normalize();
		e_.sort(this._geometries);
	}
	getCoordinate() {
		return this.isEmpty() ? null : this._geometries[0].getCoordinate();
	}
	getBoundaryDimension() {
		let e = W.FALSE;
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
			let e = arguments[0], t = new Qg(e_.asList(this._geometries)), n = new Qg(e_.asList(e._geometries));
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
		if (B(arguments[0], zg)) {
			let e = arguments[0];
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (B(arguments[0], Ug)) {
			let e = arguments[0];
			if (this._geometries.length === 0) return null;
			for (let t = 0; t < this._geometries.length && (this._geometries[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (B(arguments[0], Hg)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		} else if (B(arguments[0], yg)) {
			let e = arguments[0];
			e.filter(this);
			for (let t = 0; t < this._geometries.length; t++) this._geometries[t].apply(e);
		}
	}
}, n_ = class {}, r_ = class e extends t_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		t_.constructor_.call(this, e, t);
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getBoundaryDimension() {
		return 1;
	}
	getTypeCode() {
		return G.TYPECODE_MULTIPOLYGON;
	}
	getDimension() {
		return 2;
	}
	getBoundary() {
		if (this.isEmpty()) return this.getFactory().createMultiLineString();
		let e = new Tg();
		for (let t = 0; t < this._geometries.length; t++) {
			let n = this._geometries[t].getBoundary();
			for (let t = 0; t < n.getNumGeometries(); t++) e.add(n.getGeometryN(t));
		}
		let t = Array(e.size()).fill(null);
		return this.getFactory().createMultiLineString(e.toArray(t));
	}
	getGeometryType() {
		return G.TYPENAME_MULTIPOLYGON;
	}
	get interfaces_() {
		return [n_];
	}
}, i_ = class {
	get() {}
	put() {}
	size() {}
	values() {}
	entrySet() {}
}, a_ = class extends Xg {
	constructor(e) {
		super(), this.map = /* @__PURE__ */ new Map(), e instanceof xg && this.addAll(e);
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
		throw new bg();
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
		return new o_(this.map);
	}
	[Symbol.iterator]() {
		return this.map;
	}
}, o_ = class {
	constructor(e) {
		this.iterator = e.values();
		let { done: t, value: n } = this.iterator.next();
		this.done = t, this.value = n;
	}
	next() {
		if (this.done) throw new wg();
		let e = this.value, { done: t, value: n } = this.iterator.next();
		return this.done = t, this.value = n, e;
	}
	hasNext() {
		return !this.done;
	}
	remove() {
		throw new bg();
	}
}, s_ = class extends i_ {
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
		let e = new Tg(), t = this.map.values(), n = t.next();
		for (; !n.done;) e.add(n.value), n = t.next();
		return e;
	}
	entrySet() {
		let e = new a_();
		return this.map.entries().forEach((t) => e.add(t)), e;
	}
	size() {
		return this.map.size();
	}
}, c_ = class e {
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
}, l_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._modelType = null, this._scale = null, arguments.length === 0) this._modelType = e.FLOATING;
		else if (arguments.length === 1) {
			if (arguments[0] instanceof u_) {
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
		return c_.compare(n, r);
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
			return H.isNaN(t) || this._modelType === e.FLOATING_SINGLE ? t : this._modelType === e.FIXED ? Math.round(t * this._scale) / this._scale : t;
		}
		if (arguments[0] instanceof U) {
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
		return [lg, cg];
	}
}, u_ = class e {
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
		return [lg];
	}
};
u_.nameToTypeMap = new s_(), l_.Type = u_, l_.FIXED = new u_("FIXED"), l_.FLOATING = new u_("FLOATING"), l_.FLOATING_SINGLE = new u_("FLOATING SINGLE"), l_.maximumPreciseValue = 9007199254740992;
// node_modules/jsts/org/locationtech/jts/geom/MultiLineString.js
var d_ = class e extends t_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		t_.constructor_.call(this, e, t);
	}
	copyInternal() {
		let t = Array(this._geometries.length).fill(null);
		for (let e = 0; e < t.length; e++) t[e] = this._geometries[e].copy();
		return new e(t, this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getBoundaryDimension() {
		return this.isClosed() ? W.FALSE : 0;
	}
	isClosed() {
		if (this.isEmpty()) return !1;
		for (let e = 0; e < this._geometries.length; e++) if (!this._geometries[e].isClosed()) return !1;
		return !0;
	}
	getTypeCode() {
		return G.TYPECODE_MULTILINESTRING;
	}
	getDimension() {
		return 1;
	}
	getBoundary() {
		throw new bg();
	}
	getGeometryType() {
		return G.TYPENAME_MULTILINESTRING;
	}
	get interfaces_() {
		return [Bg];
	}
}, f_ = class {}, p_ = class e extends og {
	constructor(t) {
		super(t), this.name = Object.keys({ IllegalStateException: e })[0];
	}
}, m_ = class e extends G {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coordinates = null;
		let e = arguments[0], t = arguments[1];
		G.constructor_.call(this, t), this.init(e);
	}
	computeEnvelopeInternal() {
		if (this.isEmpty()) return new Pg();
		let e = new Pg();
		return e.expandToInclude(this._coordinates.getX(0), this._coordinates.getY(0)), e;
	}
	getCoordinates() {
		return this.isEmpty() ? [] : [this.getCoordinate()];
	}
	copyInternal() {
		return new e(this._coordinates.copy(), this._factory);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? this.isEmpty() && e.isEmpty() ? !0 : this.isEmpty() === e.isEmpty() && this.equal(e.getCoordinate(), this.getCoordinate(), t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	reverseInternal() {
		return this.getFactory().createPoint(this._coordinates.copy());
	}
	getTypeCode() {
		return G.TYPECODE_POINT;
	}
	getDimension() {
		return 0;
	}
	getNumPoints() {
		return +!this.isEmpty();
	}
	getX() {
		if (this.getCoordinate() === null) throw new p_("getX called on empty Point");
		return this.getCoordinate().x;
	}
	getBoundary() {
		return this.getFactory().createGeometryCollection();
	}
	getGeometryType() {
		return G.TYPENAME_POINT;
	}
	getCoordinateSequence() {
		return this._coordinates;
	}
	getY() {
		if (this.getCoordinate() === null) throw new p_("getY called on empty Point");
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
		return W.FALSE;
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
		if (B(arguments[0], zg)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this.getCoordinate());
		} else if (B(arguments[0], Ug)) {
			let e = arguments[0];
			if (this.isEmpty()) return null;
			e.filter(this._coordinates, 0), e.isGeometryChanged() && this.geometryChanged();
		} else (B(arguments[0], Hg) || B(arguments[0], yg)) && arguments[0].filter(this);
	}
	isEmpty() {
		return this._coordinates.size() === 0;
	}
	init(e) {
		e === null && (e = this.getFactory().getCoordinateSequenceFactory().create([])), fg.isTrue(e.size() <= 1), this._coordinates = e;
	}
	get interfaces_() {
		return [f_];
	}
}, h_ = class e {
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
		if (B(arguments[0], K)) {
			let e = arguments[0], t = e.size();
			if (t < 3) return 0;
			let n = new U(), r = new U(), i = new U();
			e.getCoordinate(0, r), e.getCoordinate(1, i);
			let a = r.x;
			i.x -= a;
			let o = 0;
			for (let s = 1; s < t - 1; s++) n.y = r.y, r.x = i.x, r.y = i.y, e.getCoordinate(s + 1, i), i.x -= a, o += r.x * (n.y - i.y);
			return o / 2;
		}
	}
	static ofRing() {
		if (arguments[0] instanceof Array || B(arguments[0], K)) {
			let t = arguments[0];
			return Math.abs(e.ofRingSigned(t));
		}
	}
}, g_ = class {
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
}, q = class e {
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
		for (; Rg.isWhitespace(t.charAt(n));) n++;
		let i = !1;
		if (n < r) {
			let e = t.charAt(n);
			(e === "-" || e === "+") && (n++, e === "-" && (i = !0));
		}
		let a = new e(), o = 0, s = 0, c = 0, l = !1;
		for (; !(n >= r);) {
			let r = t.charAt(n);
			if (n++, Rg.isDigit(r)) {
				let t = r - "0";
				a.selfMultiply(e.TEN), a.selfAdd(t), o++;
			} else if (r === ".") s = o, l = !0;
			else {
				if (r === "e" || r === "E") {
					let e = t.substring(n);
					try {
						c = c_.parseInt(e);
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
		return new e(H.NaN, H.NaN);
	}
	static copy(t) {
		return new e(t);
	}
	static magnitude(e) {
		let t = Math.abs(e), n = Math.log(t) / Math.log(10), r = Math.trunc(Math.floor(n));
		return 10 ** r * 10 <= t && (r += 1), r;
	}
	static stringOfChar(e, t) {
		let n = new g_();
		for (let r = 0; r < t; r++) n.append(e);
		return n.toString();
	}
	le(e) {
		return this._hi < e._hi || this._hi === e._hi && this._lo <= e._lo;
	}
	extractSignificantDigits(t, n) {
		let r = this.abs(), i = e.magnitude(r._hi), a = e.TEN.pow(i);
		r = r.divide(a), r.gt(e.TEN) ? (r = r.divide(e.TEN), i += 1) : r.lt(e.ONE) && (r = r.multiply(e.TEN), --i);
		let o = i + 1, s = new g_(), c = e.MAX_PRINT_DIGITS - 1;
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
			return H.isNaN(t) ? e.createNaN() : e.copy(this).selfMultiply(t, 0);
		}
	}
	isNaN() {
		return H.isNaN(this._hi);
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
			return H.isNaN(t) ? e.createNaN() : e.copy(this).selfDivide(t, 0);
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
		if (r.charAt(0) === "0") throw new p_("Found leading zero: " + r);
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
			lg,
			cg,
			pg
		];
	}
};
q.PI = new q(3.141592653589793, 12246467991473532e-32), q.TWO_PI = new q(6.283185307179586, 24492935982947064e-32), q.PI_2 = new q(1.5707963267948966, 6123233995736766e-32), q.E = new q(2.718281828459045, 14456468917292502e-32), q.NaN = new q(H.NaN, H.NaN), q.EPS = 123259516440783e-46, q.SPLIT = 134217729, q.MAX_PRINT_DIGITS = 32, q.TEN = q.valueOf(10), q.ONE = q.valueOf(1), q.SCI_NOT_EXPONENT_CHAR = "E", q.SCI_NOT_ZERO = "0.0E0";
// node_modules/jsts/org/locationtech/jts/algorithm/CGAlgorithmsDD.js
var __ = class e {
	static orientationIndex(t, n, r) {
		let i = e.orientationIndexFilter(t, n, r);
		if (i <= 1) return i;
		let a = q.valueOf(n.x).selfAdd(-t.x), o = q.valueOf(n.y).selfAdd(-t.y), s = q.valueOf(r.x).selfAdd(-n.x), c = q.valueOf(r.y).selfAdd(-n.y);
		return a.selfMultiply(c).selfSubtract(o.selfMultiply(s)).signum();
	}
	static signOfDet2x2() {
		if (arguments[3] instanceof q && arguments[2] instanceof q && arguments[0] instanceof q && arguments[1] instanceof q) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			return e.multiply(r).selfSubtract(t.multiply(n)).signum();
		}
		if (typeof arguments[3] == "number" && typeof arguments[2] == "number" && typeof arguments[0] == "number" && typeof arguments[1] == "number") {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3], i = q.valueOf(e), a = q.valueOf(t), o = q.valueOf(n), s = q.valueOf(r);
			return i.multiply(s).selfSubtract(a.multiply(o)).signum();
		}
	}
	static intersection(e, t, n, r) {
		let i = new q(e.y).selfSubtract(t.y), a = new q(t.x).selfSubtract(e.x), o = new q(e.x).selfMultiply(t.y).selfSubtract(new q(t.x).selfMultiply(e.y)), s = new q(n.y).selfSubtract(r.y), c = new q(r.x).selfSubtract(n.x), l = new q(n.x).selfMultiply(r.y).selfSubtract(new q(r.x).selfMultiply(n.y)), u = a.multiply(l).selfSubtract(c.multiply(o)), d = s.multiply(o).selfSubtract(i.multiply(l)), f = i.multiply(c).selfSubtract(s.multiply(a)), p = u.selfDivide(f).doubleValue(), m = d.selfDivide(f).doubleValue();
		return H.isNaN(p) || H.isInfinite(p) || H.isNaN(m) || H.isInfinite(m) ? null : new U(p, m);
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
__.DP_SAFE_EPSILON = 1e-15;
// node_modules/jsts/org/locationtech/jts/algorithm/Orientation.js
var v_ = class e {
	static isCCW() {
		if (arguments[0] instanceof Array) {
			let t = arguments[0], n = t.length - 1;
			if (n < 3) throw new V("Ring has fewer than 4 points, so orientation cannot be determined");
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
		if (B(arguments[0], K)) {
			let t = arguments[0], n = t.size() - 1;
			if (n < 3) throw new V("Ring has fewer than 4 points, so orientation cannot be determined");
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
		return __.orientationIndex(e, t, n);
	}
};
v_.CLOCKWISE = -1, v_.RIGHT = v_.CLOCKWISE, v_.COUNTERCLOCKWISE = 1, v_.LEFT = v_.COUNTERCLOCKWISE, v_.COLLINEAR = 0, v_.STRAIGHT = v_.COLLINEAR;
// node_modules/jsts/org/locationtech/jts/geom/Polygon.js
var y_ = class e extends G {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._shell = null, this._holes = null;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		if (G.constructor_.call(this, n), e === null && (e = this.getFactory().createLinearRing()), t === null && (t = []), G.hasNullElements(t)) throw new V("holes must not contain null elements");
		if (e.isEmpty() && G.hasNonEmptyElements(t)) throw new V("shell is empty but holes are not");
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
		e += h_.ofRing(this._shell.getCoordinateSequence());
		for (let t = 0; t < this._holes.length; t++) e -= h_.ofRing(this._holes[t].getCoordinateSequence());
		return e;
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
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
		return G.TYPECODE_POLYGON;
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
		return G.TYPENAME_POLYGON;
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
			e_.sort(this._holes);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (e.isEmpty()) return null;
			let n = e.getCoordinateSequence(), r = Vg.minCoordinateIndex(n, 0, n.size() - 2);
			Vg.scroll(n, r, !0), v_.isCCW(n) === t && Vg.reverse(n);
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
		if (B(arguments[0], zg)) {
			let e = arguments[0];
			this._shell.apply(e);
			for (let t = 0; t < this._holes.length; t++) this._holes[t].apply(e);
		} else if (B(arguments[0], Ug)) {
			let e = arguments[0];
			if (this._shell.apply(e), !e.isDone()) for (let t = 0; t < this._holes.length && (this._holes[t].apply(e), !e.isDone()); t++);
			e.isGeometryChanged() && this.geometryChanged();
		} else if (B(arguments[0], Hg)) arguments[0].filter(this);
		else if (B(arguments[0], yg)) {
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
		return [n_];
	}
}, b_ = class e extends t_ {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		t_.constructor_.call(this, e, t);
	}
	equalsExact() {
		if (arguments.length === 2 && typeof arguments[1] == "number" && arguments[0] instanceof G) {
			let e = arguments[0], t = arguments[1];
			return this.isEquivalentClass(e) ? super.equalsExact.call(this, e, t) : !1;
		}
		return super.equalsExact.apply(this, arguments);
	}
	getTypeCode() {
		return G.TYPECODE_MULTIPOINT;
	}
	getDimension() {
		return 0;
	}
	getBoundary() {
		return this.getFactory().createGeometryCollection();
	}
	getGeometryType() {
		return G.TYPENAME_MULTIPOINT;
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
		return W.FALSE;
	}
	get interfaces_() {
		return [f_];
	}
}, x_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._precisionModel = null, this._coordinateSequenceFactory = null, this._SRID = null, arguments.length === 0) e.constructor_.call(this, new l_(), 0);
		else if (arguments.length === 1) {
			if (B(arguments[0], Kg)) {
				let t = arguments[0];
				e.constructor_.call(this, new l_(), 0, t);
			} else if (arguments[0] instanceof l_) {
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
		return Yg.instance();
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
			default: throw new V("Invalid dimension: " + e);
		}
	}
	toGeometry(e) {
		return e.isNull() ? this.createPoint() : e.getMinX() === e.getMaxX() && e.getMinY() === e.getMaxY() ? this.createPoint(new U(e.getMinX(), e.getMinY())) : e.getMinX() === e.getMaxX() || e.getMinY() === e.getMaxY() ? this.createLineString([new U(e.getMinX(), e.getMinY()), new U(e.getMaxX(), e.getMaxY())]) : this.createPolygon(this.createLinearRing([
			new U(e.getMinX(), e.getMinY()),
			new U(e.getMinX(), e.getMaxY()),
			new U(e.getMaxX(), e.getMaxY()),
			new U(e.getMaxX(), e.getMinY()),
			new U(e.getMinX(), e.getMinY())
		]), null);
	}
	createLineString() {
		if (arguments.length === 0) return this.createLineString(this.getCoordinateSequenceFactory().create([]));
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createLineString(e === null ? null : this.getCoordinateSequenceFactory().create(e));
			}
			if (B(arguments[0], K)) {
				let e = arguments[0];
				return new Wg(e, this);
			}
		}
	}
	createMultiLineString() {
		if (arguments.length === 0) return new d_(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new d_(e, this);
		}
	}
	createPolygon() {
		if (arguments.length === 0) return this.createPolygon(null, null);
		if (arguments.length === 1) {
			if (B(arguments[0], K) || arguments[0] instanceof Array) {
				let e = arguments[0];
				return this.createPolygon(this.createLinearRing(e));
			}
			if (arguments[0] instanceof Gg) {
				let e = arguments[0];
				return this.createPolygon(e, null);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return new y_(e, t, this);
		}
	}
	getSRID() {
		return this._SRID;
	}
	createGeometryCollection() {
		if (arguments.length === 0) return new t_(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new t_(e, this);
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
			if (B(arguments[0], K)) {
				let e = arguments[0];
				return new Gg(e, this);
			}
		}
	}
	createMultiPolygon() {
		if (arguments.length === 0) return new r_(null, this);
		if (arguments.length === 1) {
			let e = arguments[0];
			return new r_(e, this);
		}
	}
	createMultiPoint() {
		if (arguments.length === 0) return new b_(null, this);
		if (arguments.length === 1) {
			if (arguments[0] instanceof Array) {
				let e = arguments[0];
				return new b_(e, this);
			}
			if (B(arguments[0], K)) {
				let e = arguments[0];
				if (e === null) return this.createMultiPoint([].fill(null));
				let t = Array(e.size()).fill(null);
				for (let n = 0; n < e.size(); n++) {
					let r = this.getCoordinateSequenceFactory().create(1, e.getDimension(), e.getMeasures());
					Vg.copy(e, n, r, 0, 1), t[n] = this.createPoint(r);
				}
				return this.createMultiPoint(t);
			}
		}
	}
	buildGeometry(t) {
		let n = null, r = !1, i = !1;
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next(), a = t.getTypeCode();
			n === null && (n = a), a !== n && (r = !0), t instanceof t_ && (i = !0);
		}
		if (n === null) return this.createGeometryCollection();
		if (r || i) return this.createGeometryCollection(e.toGeometryArray(t));
		let a = t.iterator().next();
		if (t.size() > 1) {
			if (a instanceof y_) return this.createMultiPolygon(e.toPolygonArray(t));
			if (a instanceof Wg) return this.createMultiLineString(e.toLineStringArray(t));
			if (a instanceof m_) return this.createMultiPoint(e.toPointArray(t));
			fg.shouldNeverReachHere("Unhandled geometry type: " + a.getGeometryType());
		}
		return a;
	}
	createMultiPointFromCoords(e) {
		return this.createMultiPoint(e === null ? null : this.getCoordinateSequenceFactory().create(e));
	}
	createPoint() {
		if (arguments.length === 0) return this.createPoint(this.getCoordinateSequenceFactory().create([]));
		if (arguments.length === 1) {
			if (arguments[0] instanceof U) {
				let e = arguments[0];
				return this.createPoint(e === null ? null : this.getCoordinateSequenceFactory().create([e]));
			}
			if (B(arguments[0], K)) {
				let e = arguments[0];
				return new m_(e, this);
			}
		}
	}
	getCoordinateSequenceFactory() {
		return this._coordinateSequenceFactory;
	}
	get interfaces_() {
		return [lg];
	}
}, S_ = [
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon"
], C_ = class {
	constructor(e) {
		this.geometryFactory = e || new x_();
	}
	read(e) {
		let t;
		t = typeof e == "string" ? JSON.parse(e) : e;
		let n = t.type;
		if (!w_[n]) throw Error("Unknown GeoJSON type: " + t.type);
		return S_.indexOf(n) === -1 ? n === "GeometryCollection" ? w_[n].call(this, t.geometries) : w_[n].call(this, t) : w_[n].call(this, t.coordinates);
	}
	write(e) {
		let t = e.getGeometryType();
		if (!T_[t]) throw Error("Geometry is not supported");
		return T_[t].call(this, e);
	}
}, w_ = {
	Feature: function(e) {
		let t = {};
		for (let n in e) t[n] = e[n];
		if (e.geometry) {
			if (!w_[e.geometry.type]) throw Error("Unknown GeoJSON type: " + e.type);
			t.geometry = this.read(e.geometry);
		}
		return e.bbox && (t.bbox = w_.bbox.call(this, e.bbox)), t;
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
			t.push(new U(...r));
		}
		return t;
	},
	bbox: function(e) {
		return this.geometryFactory.createLinearRing([
			new U(e[0], e[1]),
			new U(e[2], e[1]),
			new U(e[2], e[3]),
			new U(e[0], e[3]),
			new U(e[0], e[1])
		]);
	},
	Point: function(e) {
		let t = new U(...e);
		return this.geometryFactory.createPoint(t);
	},
	MultiPoint: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) t.push(w_.Point.call(this, e[n]));
		return this.geometryFactory.createMultiPoint(t);
	},
	LineString: function(e) {
		let t = w_.coordinates.call(this, e);
		return this.geometryFactory.createLineString(t);
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) t.push(w_.LineString.call(this, e[n]));
		return this.geometryFactory.createMultiLineString(t);
	},
	Polygon: function(e) {
		let t = w_.coordinates.call(this, e[0]), n = this.geometryFactory.createLinearRing(t), r = [];
		for (let t = 1; t < e.length; ++t) {
			let n = e[t], i = w_.coordinates.call(this, n), a = this.geometryFactory.createLinearRing(i);
			r.push(a);
		}
		return this.geometryFactory.createPolygon(n, r);
	},
	MultiPolygon: function(e) {
		let t = [];
		for (let n = 0; n < e.length; ++n) {
			let r = e[n];
			t.push(w_.Polygon.call(this, r));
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
}, T_ = {
	coordinate: function(e) {
		let t = [e.x, e.y];
		return e.z && t.push(e.z), e.m && t.push(e.m), t;
	},
	Point: function(e) {
		return {
			type: "Point",
			coordinates: T_.coordinate.call(this, e.getCoordinate())
		};
	},
	MultiPoint: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = T_.Point.call(this, r);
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
			t.push(T_.coordinate.call(this, r));
		}
		return {
			type: "LineString",
			coordinates: t
		};
	},
	MultiLineString: function(e) {
		let t = [];
		for (let n = 0; n < e._geometries.length; ++n) {
			let r = e._geometries[n], i = T_.LineString.call(this, r);
			t.push(i.coordinates);
		}
		return {
			type: "MultiLineString",
			coordinates: t
		};
	},
	Polygon: function(e) {
		let t = [], n = T_.LineString.call(this, e._shell);
		t.push(n.coordinates);
		for (let n = 0; n < e._holes.length; ++n) {
			let r = e._holes[n], i = T_.LineString.call(this, r);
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
			let r = e._geometries[n], i = T_.Polygon.call(this, r);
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
			t.push(T_[i].call(this, r));
		}
		return {
			type: "GeometryCollection",
			geometries: t
		};
	}
}, E_ = class {
	constructor(e) {
		this.parser = new C_(e || new x_());
	}
	read(e) {
		return this.parser.read(e);
	}
}, D_ = {
	XY: "XY",
	XYZ: "XYZ",
	XYM: "XYM",
	XYZM: "XYZM"
}, O_ = {
	POINT: "Point",
	LINE_STRING: "LineString",
	LINEAR_RING: "LinearRing",
	POLYGON: "Polygon",
	MULTI_POINT: "MultiPoint",
	MULTI_LINE_STRING: "MultiLineString",
	MULTI_POLYGON: "MultiPolygon",
	GEOMETRY_COLLECTION: "GeometryCollection",
	CIRCLE: "Circle"
}, k_ = "EMPTY", A_ = "Z", j_ = "M", M_ = "ZM", N_ = {
	TEXT: 1,
	LEFT_PAREN: 2,
	RIGHT_PAREN: 3,
	NUMBER: 4,
	COMMA: 5,
	EOF: 6
}, P_ = {};
for (let e in O_) P_[e] = O_[e].toUpperCase();
var F_ = class {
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
		if (e == "(") r = N_.LEFT_PAREN;
		else if (e == ",") r = N_.COMMA;
		else if (e == ")") r = N_.RIGHT_PAREN;
		else if (this.isNumeric_(e) || e == "-") r = N_.NUMBER, n = this.readNumber_();
		else if (this.isAlpha_(e)) r = N_.TEXT, n = this.readText_();
		else if (this.isWhiteSpace_(e)) return this.nextToken();
		else if (e === "") r = N_.EOF;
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
}, I_ = class {
	constructor(e, t) {
		this.lexer_ = e, this.token_, this.layout_ = D_.XY, this.factory = t;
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
		let e = D_.XY, t = this.token_;
		if (this.isTokenType(N_.TEXT)) {
			let n = t.value;
			n === A_ ? e = D_.XYZ : n === j_ ? e = D_.XYM : n === M_ && (e = D_.XYZM), e !== D_.XY && this.consume_();
		}
		return e;
	}
	parseGeometryCollectionText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = [];
			do
				e.push(this.parseGeometry_());
			while (this.match(N_.COMMA));
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePointText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = this.parsePoint_();
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return null;
		throw Error(this.formatErrorMessage_());
	}
	parseLineStringText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = this.parsePointList_();
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePolygonText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPointText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e;
			if (e = this.token_.type == N_.LEFT_PAREN ? this.parsePointTextList_() : this.parsePointList_(), this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiLineStringText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = this.parseLineStringTextList_();
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parseMultiPolygonText_() {
		if (this.match(N_.LEFT_PAREN)) {
			let e = this.parsePolygonTextList_();
			if (this.match(N_.RIGHT_PAREN)) return e;
		} else if (this.isEmptyGeometry_()) return [];
		throw Error(this.formatErrorMessage_());
	}
	parsePoint_() {
		let e = [], t = this.layout_.length;
		for (let n = 0; n < t; ++n) {
			let t = this.token_;
			if (this.match(N_.NUMBER)) e.push(t.value);
			else break;
		}
		if (e.length == t) return e;
		throw Error(this.formatErrorMessage_());
	}
	parsePointList_() {
		let e = [this.parsePoint_()];
		for (; this.match(N_.COMMA);) e.push(this.parsePoint_());
		return e;
	}
	parsePointTextList_() {
		let e = [this.parsePointText_()];
		for (; this.match(N_.COMMA);) e.push(this.parsePointText_());
		return e;
	}
	parseLineStringTextList_() {
		let e = [this.parseLineStringText_()];
		for (; this.match(N_.COMMA);) e.push(this.parseLineStringText_());
		return e;
	}
	parsePolygonTextList_() {
		let e = [this.parsePolygonText_()];
		for (; this.match(N_.COMMA);) e.push(this.parsePolygonText_());
		return e;
	}
	isEmptyGeometry_() {
		let e = this.isTokenType(N_.TEXT) && this.token_.value == k_;
		return e && this.consume_(), e;
	}
	formatErrorMessage_() {
		return "Unexpected `" + this.token_.value + "` at position " + this.token_.position + " in `" + this.lexer_.wkt + "`";
	}
	parseGeometry_() {
		let e = this.factory, t = (e) => e ? new U(...e) : new U(), n = (n) => {
			let r = n.map((n) => e.createLinearRing(n.map(t)));
			return r.length > 1 ? e.createPolygon(r[0], r.slice(1)) : r.length === 1 ? e.createPolygon(r[0]) : e.createPolygon();
		}, r = this.token_;
		if (this.match(N_.TEXT)) {
			let i = r.value;
			if (this.layout_ = this.parseGeometryLayout_(), i == "GEOMETRYCOLLECTION") {
				let t = this.parseGeometryCollectionText_();
				return e.createGeometryCollection(t);
			}
			switch (i) {
				case "POINT": {
					let t = this.parsePointText_();
					return t ? e.createPoint(new U(...t)) : e.createPoint();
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
function L_(e) {
	if (e.isEmpty()) return "";
	let t = e.getCoordinate(), n = [t.x, t.y];
	return t.z !== void 0 && !Number.isNaN(t.z) && n.push(t.z), t.m !== void 0 && !Number.isNaN(t.m) && n.push(t.m), n.join(" ");
}
function R_(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + L_(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function z_(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push(K_(e.getGeometryN(n)));
	return t.join(", ");
}
function B_(e) {
	let t = e.getCoordinates().map((e) => {
		let t = [e.x, e.y];
		return e.z !== void 0 && !Number.isNaN(e.z) && t.push(e.z), e.m !== void 0 && !Number.isNaN(e.m) && t.push(e.m), t;
	}), n = [];
	for (let e = 0, r = t.length; e < r; ++e) n.push(t[e].join(" "));
	return n.join(", ");
}
function V_(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + B_(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function H_(e) {
	let t = [];
	t.push("(" + B_(e.getExteriorRing()) + ")");
	for (let n = 0, r = e.getNumInteriorRing(); n < r; ++n) t.push("(" + B_(e.getInteriorRingN(n)) + ")");
	return t.join(", ");
}
function U_(e) {
	let t = [];
	for (let n = 0, r = e.getNumGeometries(); n < r; ++n) t.push("(" + H_(e.getGeometryN(n)) + ")");
	return t.join(", ");
}
function W_(e) {
	let t = "";
	if (e.isEmpty()) return t;
	let n = e.getCoordinate();
	return n.z !== void 0 && !Number.isNaN(n.z) && (t += A_), n.m !== void 0 && !Number.isNaN(n.m) && (t += j_), t;
}
var G_ = {
	Point: L_,
	LineString: B_,
	LinearRing: B_,
	Polygon: H_,
	MultiPoint: R_,
	MultiLineString: V_,
	MultiPolygon: U_,
	GeometryCollection: z_
};
function K_(e) {
	let t = e.getGeometryType(), n = G_[t];
	t = t.toUpperCase();
	let r = W_(e);
	if (r.length > 0 && (t += " " + r), e.isEmpty()) return t + " EMPTY";
	let i = n(e);
	return t + " (" + i + ")";
}
var q_ = class {
	constructor(e) {
		this.geometryFactory = e || new x_(), this.precisionModel = this.geometryFactory.getPrecisionModel();
	}
	read(e) {
		return new I_(new F_(e), this.geometryFactory).parse();
	}
	write(e) {
		return K_(e);
	}
}, J_ = class {
	constructor(e) {
		this.parser = new q_(e);
	}
	write(e) {
		return this.parser.write(e);
	}
	static toLineString(e, t) {
		if (arguments.length !== 2) throw Error("Not implemented");
		return "LINESTRING ( " + e.x + " " + e.y + ", " + t.x + " " + t.y + " )";
	}
}, Y_ = class e {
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
		return this._component.getGeometryType() + "[" + this._segIndex + "]-" + J_.toPoint(this._pt);
	}
	getGeometryComponent() {
		return this._component;
	}
};
Y_.INSIDE_AREA = -1;
// node_modules/jsts/org/locationtech/jts/geom/util/LinearComponentExtracter.js
var X_ = class e {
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
			if (B(arguments[0], xg) && B(arguments[1], xg)) {
				let t = arguments[0], n = arguments[1];
				for (let r = t.iterator(); r.hasNext();) {
					let t = r.next();
					e.getLines(t, n);
				}
				return n;
			}
			if (arguments[0] instanceof G && typeof arguments[1] == "boolean") {
				let t = arguments[0], n = arguments[1], r = new Tg();
				return t.apply(new e(r, n)), r;
			}
			if (arguments[0] instanceof G && B(arguments[1], xg)) {
				let t = arguments[0], n = arguments[1];
				return t instanceof Wg ? n.add(t) : t.apply(new e(n)), n;
			}
		} else if (arguments.length === 3) {
			if (typeof arguments[2] == "boolean" && B(arguments[0], xg) && B(arguments[1], xg)) {
				let t = arguments[0], n = arguments[1], r = arguments[2];
				for (let i = t.iterator(); i.hasNext();) {
					let t = i.next();
					e.getLines(t, n, r);
				}
				return n;
			}
			if (typeof arguments[2] == "boolean" && arguments[0] instanceof G && B(arguments[1], xg)) {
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
		if (this._isForcedToLineString && e instanceof Gg) {
			let t = e.getFactory().createLineString(e.getCoordinateSequence());
			return this._lines.add(t), null;
		}
		e instanceof Wg && this._lines.add(e);
	}
	setForceToLineString(e) {
		this._isForcedToLineString = e;
	}
	get interfaces_() {
		return [yg];
	}
}, Z_ = class e {
	static pointToSegmentString(t, n) {
		if (n.length === 0) throw new V("Line array must contain at least one vertex");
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
		if (!Pg.intersects(t, n, r, i)) a = !0;
		else {
			let e = (n.x - t.x) * (i.y - r.y) - (n.y - t.y) * (i.x - r.x);
			if (e === 0) a = !0;
			else {
				let o = (t.y - r.y) * (i.x - r.x) - (t.x - r.x) * (i.y - r.y), s = ((t.y - r.y) * (n.x - t.x) - (t.x - r.x) * (n.y - t.y)) / e, c = o / e;
				(c < 0 || c > 1 || s < 0 || s > 1) && (a = !0);
			}
		}
		return a ? Mg.min(e.pointToSegment(t, r, i), e.pointToSegment(n, r, i), e.pointToSegment(r, t, n), e.pointToSegment(i, t, n)) : 0;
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
}, J = class e {
	static toLocationSymbol(t) {
		switch (t) {
			case e.EXTERIOR: return "e";
			case e.BOUNDARY: return "b";
			case e.INTERIOR: return "i";
			case e.NONE: return "-";
		}
		throw new V("Unknown location value: " + t);
	}
};
J.INTERIOR = 0, J.BOUNDARY = 1, J.EXTERIOR = 2, J.NONE = -1;
// node_modules/jsts/org/locationtech/jts/algorithm/Intersection.js
var Q_ = class {
	static intersection(e, t, n, r) {
		let i = e.x < t.x ? e.x : t.x, a = e.y < t.y ? e.y : t.y, o = e.x > t.x ? e.x : t.x, s = e.y > t.y ? e.y : t.y, c = n.x < r.x ? n.x : r.x, l = n.y < r.y ? n.y : r.y, u = n.x > r.x ? n.x : r.x, d = n.y > r.y ? n.y : r.y, f = i > c ? i : c, p = o < u ? o : u, m = a > l ? a : l, h = s < d ? s : d, g = (f + p) / 2, _ = (m + h) / 2, v = e.x - g, y = e.y - _, b = t.x - g, x = t.y - _, S = n.x - g, C = n.y - _, w = r.x - g, T = r.y - _, E = y - x, D = b - v, ee = v * x - b * y, te = C - T, ne = w - S, O = S * T - w * C, re = D * O - ne * ee, ie = te * ee - E * O, ae = E * ne - te * D, oe = re / ae, se = ie / ae;
		return H.isNaN(oe) || H.isInfinite(oe) || H.isNaN(se) || H.isInfinite(se) ? null : new U(oe + g, se + _);
	}
}, $_ = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._result = null, this._inputLines = [, ,].fill().map(() => [, ,]), this._intPt = [, ,].fill(null), this._intLineIndex = null, this._isProper = null, this._pa = null, this._pb = null, this._precisionModel = null, this._intPt[0] = new U(), this._intPt[1] = new U(), this._pa = this._intPt[0], this._pb = this._intPt[1], this._result = 0;
	}
	static nonRobustComputeEdgeDistance(e, t, n) {
		let r = e.x - t.x, i = e.y - t.y, a = Math.sqrt(r * r + i * i);
		return fg.isTrue(!(a === 0 && !e.equals(t)), "Invalid distance calculation"), a;
	}
	static computeEdgeDistance(e, t, n) {
		let r = Math.abs(n.x - t.x), i = Math.abs(n.y - t.y), a = -1;
		if (e.equals(t)) a = 0;
		else if (e.equals(n)) a = r > i ? r : i;
		else {
			let n = Math.abs(e.x - t.x), o = Math.abs(e.y - t.y);
			a = r > i ? n : o, a === 0 && !e.equals(t) && (a = Math.max(n, o));
		}
		return fg.isTrue(!(a === 0 && !e.equals(t)), "Bad distance calculation"), a;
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
		return J_.toLineString(this._inputLines[0][0], this._inputLines[0][1]) + " - " + J_.toLineString(this._inputLines[1][0], this._inputLines[1][1]) + this.getTopologySummary();
	}
	getEndpoint(e, t) {
		return this._inputLines[e][t];
	}
	getIndexAlongSegment(e, t) {
		return this.computeIntLineIndex(), this._intLineIndex[e][t];
	}
	getTopologySummary() {
		let e = new qg();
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
$_.DONT_INTERSECT = 0, $_.DO_INTERSECT = 1, $_.COLLINEAR = 2, $_.NO_INTERSECTION = 0, $_.POINT_INTERSECTION = 1, $_.COLLINEAR_INTERSECTION = 2;
// node_modules/jsts/org/locationtech/jts/algorithm/RobustLineIntersector.js
var ev = class e extends $_ {
	constructor() {
		super();
	}
	static nearestEndpoint(e, t, n, r) {
		let i = e, a = Z_.pointToSegment(e, n, r), o = Z_.pointToSegment(t, n, r);
		return o < a && (a = o, i = t), o = Z_.pointToSegment(n, e, t), o < a && (a = o, i = n), o = Z_.pointToSegment(r, e, t), o < a && (a = o, i = r), i;
	}
	isInSegmentEnvelopes(e) {
		let t = new Pg(this._inputLines[0][0], this._inputLines[0][1]), n = new Pg(this._inputLines[1][0], this._inputLines[1][1]);
		return t.contains(e) && n.contains(e);
	}
	computeIntersection() {
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isProper = !1, Pg.intersects(t, n, e) && v_.index(t, n, e) === 0 && v_.index(n, t, e) === 0) return this._isProper = !0, (e.equals(t) || e.equals(n)) && (this._isProper = !1), this._result = $_.POINT_INTERSECTION, null;
			this._result = $_.NO_INTERSECTION;
		} else return super.computeIntersection.apply(this, arguments);
	}
	intersection(t, n, r, i) {
		let a = this.intersectionSafe(t, n, r, i);
		return this.isInSegmentEnvelopes(a) || (a = new U(e.nearestEndpoint(t, n, r, i))), this._precisionModel !== null && this._precisionModel.makePrecise(a), a;
	}
	checkDD(e, t, n, r, i) {
		let a = __.intersection(e, t, n, r), o = this.isInSegmentEnvelopes(a);
		Ng.out.println("DD in env = " + o + "  --------------------- " + a), i.distance(a) > 1e-4 && Ng.out.println("Distance = " + i.distance(a));
	}
	intersectionSafe(t, n, r, i) {
		let a = Q_.intersection(t, n, r, i);
		return a === null && (a = e.nearestEndpoint(t, n, r, i)), a;
	}
	computeCollinearIntersection(e, t, n, r) {
		let i = Pg.intersects(e, t, n), a = Pg.intersects(e, t, r), o = Pg.intersects(n, r, e), s = Pg.intersects(n, r, t);
		return i && a ? (this._intPt[0] = n, this._intPt[1] = r, $_.COLLINEAR_INTERSECTION) : o && s ? (this._intPt[0] = e, this._intPt[1] = t, $_.COLLINEAR_INTERSECTION) : i && o ? (this._intPt[0] = n, this._intPt[1] = e, n.equals(e) && !a && !s ? $_.POINT_INTERSECTION : $_.COLLINEAR_INTERSECTION) : i && s ? (this._intPt[0] = n, this._intPt[1] = t, n.equals(t) && !a && !o ? $_.POINT_INTERSECTION : $_.COLLINEAR_INTERSECTION) : a && o ? (this._intPt[0] = r, this._intPt[1] = e, r.equals(e) && !i && !s ? $_.POINT_INTERSECTION : $_.COLLINEAR_INTERSECTION) : a && s ? (this._intPt[0] = r, this._intPt[1] = t, r.equals(t) && !i && !o ? $_.POINT_INTERSECTION : $_.COLLINEAR_INTERSECTION) : $_.NO_INTERSECTION;
	}
	computeIntersect(e, t, n, r) {
		if (this._isProper = !1, !Pg.intersects(e, t, n, r)) return $_.NO_INTERSECTION;
		let i = v_.index(e, t, n), a = v_.index(e, t, r);
		if (i > 0 && a > 0 || i < 0 && a < 0) return $_.NO_INTERSECTION;
		let o = v_.index(n, r, e), s = v_.index(n, r, t);
		return o > 0 && s > 0 || o < 0 && s < 0 ? $_.NO_INTERSECTION : i === 0 && a === 0 && o === 0 && s === 0 ? this.computeCollinearIntersection(e, t, n, r) : (i === 0 || a === 0 || o === 0 || s === 0 ? (this._isProper = !1, e.equals2D(n) || e.equals2D(r) ? this._intPt[0] = e : t.equals2D(n) || t.equals2D(r) ? this._intPt[0] = t : i === 0 ? this._intPt[0] = new U(n) : a === 0 ? this._intPt[0] = new U(r) : o === 0 ? this._intPt[0] = new U(e) : s === 0 && (this._intPt[0] = new U(t))) : (this._isProper = !0, this._intPt[0] = this.intersection(e, t, n, r)), $_.POINT_INTERSECTION);
	}
}, tv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._p = null, this._crossingCount = 0, this._isPointOnSegment = !1;
		let e = arguments[0];
		this._p = e;
	}
	static locatePointInRing() {
		if (arguments[0] instanceof U && B(arguments[1], K)) {
			let t = arguments[0], n = arguments[1], r = new e(t), i = new U(), a = new U();
			for (let e = 1; e < n.size(); e++) if (n.getCoordinate(e, i), n.getCoordinate(e - 1, a), r.countSegment(i, a), r.isOnSegment()) return r.getLocation();
			return r.getLocation();
		}
		if (arguments[0] instanceof U && arguments[1] instanceof Array) {
			let t = arguments[0], n = arguments[1], r = new e(t);
			for (let e = 1; e < n.length; e++) {
				let t = n[e], i = n[e - 1];
				if (r.countSegment(t, i), r.isOnSegment()) return r.getLocation();
			}
			return r.getLocation();
		}
	}
	getLocation() {
		return this._isPointOnSegment ? J.BOUNDARY : this._crossingCount % 2 == 1 ? J.INTERIOR : J.EXTERIOR;
	}
	isPointInPolygon() {
		return this.getLocation() !== J.EXTERIOR;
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
			let n = v_.index(e, t, this._p);
			if (n === v_.COLLINEAR) return this._isPointOnSegment = !0, null;
			t.y < e.y && (n = -n), n === v_.LEFT && this._crossingCount++;
		}
	}
}, nv = class e {
	static isInRing(t, n) {
		return e.locateInRing(t, n) !== J.EXTERIOR;
	}
	static locateInRing(e, t) {
		return tv.locatePointInRing(e, t);
	}
	static isOnLine() {
		if (arguments[0] instanceof U && B(arguments[1], K)) {
			let e = arguments[0], t = arguments[1], n = new ev(), r = new U(), i = new U(), a = t.size();
			for (let o = 1; o < a; o++) if (t.getCoordinate(o - 1, r), t.getCoordinate(o, i), n.computeIntersection(e, r, i), n.hasIntersection()) return !0;
			return !1;
		}
		if (arguments[0] instanceof U && arguments[1] instanceof Array) {
			let e = arguments[0], t = arguments[1], n = new ev();
			for (let r = 1; r < t.length; r++) {
				let i = t[r - 1], a = t[r];
				if (n.computeIntersection(e, i, a), n.hasIntersection()) return !0;
			}
			return !1;
		}
	}
}, rv = class {
	isInBoundary(e) {}
}, iv = class {
	isInBoundary(e) {
		return e % 2 == 1;
	}
	get interfaces_() {
		return [rv];
	}
}, av = class {
	isInBoundary(e) {
		return e > 0;
	}
	get interfaces_() {
		return [rv];
	}
}, ov = class {
	isInBoundary(e) {
		return e > 1;
	}
	get interfaces_() {
		return [rv];
	}
}, sv = class {
	isInBoundary(e) {
		return e === 1;
	}
	get interfaces_() {
		return [rv];
	}
};
rv.Mod2BoundaryNodeRule = iv, rv.EndPointBoundaryNodeRule = av, rv.MultiValentEndPointBoundaryNodeRule = ov, rv.MonoValentEndPointBoundaryNodeRule = sv, rv.MOD2_BOUNDARY_RULE = new iv(), rv.ENDPOINT_BOUNDARY_RULE = new av(), rv.MULTIVALENT_ENDPOINT_BOUNDARY_RULE = new ov(), rv.MONOVALENT_ENDPOINT_BOUNDARY_RULE = new sv(), rv.OGC_SFS_BOUNDARY_RULE = rv.MOD2_BOUNDARY_RULE;
// node_modules/jsts/java/util/Iterator.js
var cv = class {
	hasNext() {}
	next() {}
	remove() {}
}, lv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._parent = null, this._atStart = null, this._max = null, this._index = null, this._subcollectionIterator = null;
		let e = arguments[0];
		this._parent = e, this._atStart = !0, this._index = 0, this._max = e.getNumGeometries();
	}
	static isAtomic(e) {
		return !(e instanceof t_);
	}
	next() {
		if (this._atStart) return this._atStart = !1, e.isAtomic(this._parent) && this._index++, this._parent;
		if (this._subcollectionIterator !== null) {
			if (this._subcollectionIterator.hasNext()) return this._subcollectionIterator.next();
			this._subcollectionIterator = null;
		}
		if (this._index >= this._max) throw new wg();
		let t = this._parent.getGeometryN(this._index++);
		return t instanceof t_ ? (this._subcollectionIterator = new e(t), this._subcollectionIterator.next()) : t;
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
		throw new bg(this.getClass().getName());
	}
	get interfaces_() {
		return [cv];
	}
}, uv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._boundaryRule = rv.OGC_SFS_BOUNDARY_RULE, this._isIn = null, this._numBoundaries = null, arguments.length !== 0 && arguments.length === 1) {
			let e = arguments[0];
			if (e === null) throw new V("Rule must be non-null");
			this._boundaryRule = e;
		}
	}
	locateInPolygonRing(e, t) {
		return t.getEnvelopeInternal().intersects(e) ? nv.locateInRing(e, t.getCoordinates()) : J.EXTERIOR;
	}
	intersects(e, t) {
		return this.locate(e, t) !== J.EXTERIOR;
	}
	updateLocationInfo(e) {
		e === J.INTERIOR && (this._isIn = !0), e === J.BOUNDARY && this._numBoundaries++;
	}
	computeLocation(e, t) {
		if (t instanceof m_ && this.updateLocationInfo(this.locateOnPoint(e, t)), t instanceof Wg) this.updateLocationInfo(this.locateOnLineString(e, t));
		else if (t instanceof y_) this.updateLocationInfo(this.locateInPolygon(e, t));
		else if (t instanceof d_) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateOnLineString(e, r));
			}
		} else if (t instanceof r_) {
			let n = t;
			for (let t = 0; t < n.getNumGeometries(); t++) {
				let r = n.getGeometryN(t);
				this.updateLocationInfo(this.locateInPolygon(e, r));
			}
		} else if (t instanceof t_) {
			let n = new lv(t);
			for (; n.hasNext();) {
				let r = n.next();
				r !== t && this.computeLocation(e, r);
			}
		}
	}
	locateOnPoint(e, t) {
		return t.getCoordinate().equals2D(e) ? J.INTERIOR : J.EXTERIOR;
	}
	locateOnLineString(e, t) {
		if (!t.getEnvelopeInternal().intersects(e)) return J.EXTERIOR;
		let n = t.getCoordinateSequence();
		return !t.isClosed() && (e.equals(n.getCoordinate(0)) || e.equals(n.getCoordinate(n.size() - 1))) ? J.BOUNDARY : nv.isOnLine(e, n) ? J.INTERIOR : J.EXTERIOR;
	}
	locateInPolygon(e, t) {
		if (t.isEmpty()) return J.EXTERIOR;
		let n = t.getExteriorRing(), r = this.locateInPolygonRing(e, n);
		if (r === J.EXTERIOR) return J.EXTERIOR;
		if (r === J.BOUNDARY) return J.BOUNDARY;
		for (let n = 0; n < t.getNumInteriorRing(); n++) {
			let r = t.getInteriorRingN(n), i = this.locateInPolygonRing(e, r);
			if (i === J.INTERIOR) return J.EXTERIOR;
			if (i === J.BOUNDARY) return J.BOUNDARY;
		}
		return J.INTERIOR;
	}
	locate(e, t) {
		return t.isEmpty() ? J.EXTERIOR : t instanceof Wg ? this.locateOnLineString(e, t) : t instanceof y_ ? this.locateInPolygon(e, t) : (this._isIn = !1, this._numBoundaries = 0, this.computeLocation(e, t), this._boundaryRule.isInBoundary(this._numBoundaries) ? J.BOUNDARY : this._numBoundaries > 0 || this._isIn ? J.INTERIOR : J.EXTERIOR);
	}
}, dv = class e {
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
			return e.getPolygons(t, new Tg());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof y_ ? n.add(t) : t instanceof t_ && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof y_ && this._comps.add(e);
	}
	get interfaces_() {
		return [Hg];
	}
}, fv = {
	reverseOrder: function() {
		return { compare(e, t) {
			return t.compareTo(e);
		} };
	},
	min: function(e) {
		return fv.sort(e), e.get(0);
	},
	sort: function(e, t) {
		let n = e.toArray();
		t ? e_.sort(n, t) : e_.sort(n);
		let r = e.iterator();
		for (let e = 0, t = n.length; e < t; e++) r.next(), r.set(n[e]);
	},
	singletonList: function(e) {
		let t = new Tg();
		return t.add(e), t;
	}
}, pv = class e {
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
			return t instanceof m_ ? fv.singletonList(t) : e.getPoints(t, new Tg());
		}
		if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			return t instanceof m_ ? n.add(t) : t instanceof t_ && t.apply(new e(n)), n;
		}
	}
	filter(e) {
		e instanceof m_ && this._pts.add(e);
	}
	get interfaces_() {
		return [Hg];
	}
}, mv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._locations = null;
		let e = arguments[0];
		this._locations = e;
	}
	static getLocations(t) {
		let n = new Tg();
		return t.apply(new e(n)), n;
	}
	filter(e) {
		if (e.isEmpty()) return null;
		(e instanceof m_ || e instanceof Wg || e instanceof y_) && this._locations.add(new Y_(e, 0, e.getCoordinate()));
	}
	get interfaces_() {
		return [Hg];
	}
}, hv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.p0 = null, this.p1 = null, arguments.length === 0) e.constructor_.call(this, new U(), new U());
		else if (arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t.p0, t.p1);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.p0 = e, this.p1 = t;
		} else if (arguments.length === 4) {
			let t = arguments[0], n = arguments[1], r = arguments[2], i = arguments[3];
			e.constructor_.call(this, new U(t, n), new U(r, i));
		}
	}
	static midPoint(e, t) {
		return new U((e.x + t.x) / 2, (e.y + t.y) / 2);
	}
	minX() {
		return Math.min(this.p0.x, this.p1.x);
	}
	orientationIndex() {
		if (arguments[0] instanceof e) {
			let e = arguments[0], t = v_.index(this.p0, this.p1, e.p0), n = v_.index(this.p0, this.p1, e.p1);
			return t >= 0 && n >= 0 || t <= 0 && n <= 0 ? Math.max(t, n) : 0;
		}
		if (arguments[0] instanceof U) {
			let e = arguments[0];
			return v_.index(this.p0, this.p1, e);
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
			if (o <= 0) throw new p_("Cannot compute offset from zero-length line segment");
			s = t * i / o, c = t * a / o;
		}
		return new U(n - c, r + s);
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
		return t < 0 ? t = 0 : (t > 1 || H.isNaN(t)) && (t = 1), t;
	}
	toString() {
		return "LINESTRING( " + this.p0.x + " " + this.p0.y + ", " + this.p1.x + " " + this.p1.y + ")";
	}
	distance() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			return Z_.segmentToSegment(this.p0, this.p1, e.p0, e.p1);
		}
		if (arguments[0] instanceof U) {
			let e = arguments[0];
			return Z_.pointToSegment(e, this.p0, this.p1);
		}
	}
	equals(t) {
		if (!(t instanceof e)) return !1;
		let n = t;
		return this.p0.equals(n.p0) && this.p1.equals(n.p1);
	}
	intersection(e) {
		let t = new ev();
		return t.computeIntersection(this.p0, this.p1, e.p0, e.p1), t.hasIntersection() ? t.getIntersection(0) : null;
	}
	project() {
		if (arguments[0] instanceof U) {
			let e = arguments[0];
			if (e.equals(this.p0) || e.equals(this.p1)) return new U(e);
			let t = this.projectionFactor(e), n = new U();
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
		return Z_.pointToLinePerpendicular(e, this.p0, this.p1);
	}
	closestPoint(e) {
		let t = this.projectionFactor(e);
		return t > 0 && t < 1 ? this.project(e) : this.p0.distance(e) < this.p1.distance(e) ? this.p0 : this.p1;
	}
	projectionFactor(e) {
		if (e.equals(this.p0)) return 0;
		if (e.equals(this.p1)) return 1;
		let t = this.p1.x - this.p0.x, n = this.p1.y - this.p0.y, r = t * t + n * n;
		return r <= 0 ? H.NaN : ((e.x - this.p0.x) * t + (e.y - this.p0.y) * n) / r;
	}
	closestPoints(e) {
		let t = this.intersection(e);
		if (t !== null) return [t, t];
		let n = [, ,].fill(null), r = H.MAX_VALUE, i = null, a = this.closestPoint(e.p0);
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
		return Q_.intersection(this.p0, this.p1, e.p0, e.p1);
	}
	isHorizontal() {
		return this.p0.y === this.p1.y;
	}
	reflect(e) {
		let t = this.p1.getY() - this.p0.getY(), n = this.p0.getX() - this.p1.getX(), r = this.p0.getY() * (this.p1.getX() - this.p0.getX()) - this.p0.getX() * (this.p1.getY() - this.p0.getY()), i = t * t + n * n, a = t * t - n * n, o = e.getX(), s = e.getY();
		return new U((-a * o - 2 * t * n * s - 2 * t * r) / i, (a * s - 2 * t * n * o - 2 * n * r) / i);
	}
	pointAlong(e) {
		let t = new U();
		return t.x = this.p0.x + e * (this.p1.x - this.p0.x), t.y = this.p0.y + e * (this.p1.y - this.p0.y), t;
	}
	hashCode() {
		let e = H.doubleToLongBits(this.p0.x);
		e ^= H.doubleToLongBits(this.p0.y) * 31;
		let t = Math.trunc(e) ^ Math.trunc(e >> 32), n = H.doubleToLongBits(this.p1.x);
		return n ^= H.doubleToLongBits(this.p1.y) * 31, t ^ (Math.trunc(n) ^ Math.trunc(n >> 32));
	}
	get interfaces_() {
		return [cg, lg];
	}
}, gv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._geom = null, this._terminateDistance = 0, this._ptLocator = new uv(), this._minDistanceLocation = null, this._minDistance = H.MAX_VALUE, arguments.length === 2) {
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
			let r = 1 - e, i = dv.getPolygons(n);
			if (i.size() > 0) {
				let n = mv.getLocations(this._geom[r]);
				if (this.computeContainmentDistance(n, i, t), this._minDistance <= this._terminateDistance) return this._minDistanceLocation[r] = t[0], this._minDistanceLocation[e] = t[1], null;
			}
		} else if (arguments.length === 3) {
			if (arguments[2] instanceof Array && B(arguments[0], Cg) && B(arguments[1], Cg)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				for (let r = 0; r < e.size(); r++) {
					let i = e.get(r);
					for (let e = 0; e < t.size(); e++) if (this.computeContainmentDistance(i, t.get(e), n), this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof Y_ && arguments[1] instanceof y_) {
				let e = arguments[0], t = arguments[1], n = arguments[2], r = e.getCoordinate();
				if (J.EXTERIOR !== this._ptLocator.locate(r, t)) return this._minDistance = 0, n[0] = e, n[1] = new Y_(t, r), null;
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
		let e = [, ,].fill(null), t = X_.getLines(this._geom[0]), n = X_.getLines(this._geom[1]), r = pv.getPoints(this._geom[0]), i = pv.getPoints(this._geom[1]);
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
			if (arguments[2] instanceof Array && arguments[0] instanceof Wg && arguments[1] instanceof m_) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinate();
				for (let a = 0; a < r.length - 1; a++) {
					let o = Z_.pointToSegment(i, r[a], r[a + 1]);
					if (o < this._minDistance) {
						this._minDistance = o;
						let s = new hv(r[a], r[a + 1]).closestPoint(i);
						n[0] = new Y_(e, a, s), n[1] = new Y_(t, 0, i);
					}
					if (this._minDistance <= this._terminateDistance) return null;
				}
			} else if (arguments[2] instanceof Array && arguments[0] instanceof Wg && arguments[1] instanceof Wg) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				if (e.getEnvelopeInternal().distance(t.getEnvelopeInternal()) > this._minDistance) return null;
				let r = e.getCoordinates(), i = t.getCoordinates();
				for (let a = 0; a < r.length - 1; a++) {
					let o = new Pg(r[a], r[a + 1]);
					if (!(o.distance(t.getEnvelopeInternal()) > this._minDistance)) for (let s = 0; s < i.length - 1; s++) {
						let c = new Pg(i[s], i[s + 1]);
						if (o.distance(c) > this._minDistance) continue;
						let l = Z_.segmentToSegment(r[a], r[a + 1], i[s], i[s + 1]);
						if (l < this._minDistance) {
							this._minDistance = l;
							let o = new hv(r[a], r[a + 1]), c = new hv(i[s], i[s + 1]), u = o.closestPoints(c);
							n[0] = new Y_(e, a, u[0]), n[1] = new Y_(t, s, u[1]);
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
				if (a < this._minDistance && (this._minDistance = a, n[0] = new Y_(i, 0, i.getCoordinate()), n[1] = new Y_(r, 0, r.getCoordinate())), this._minDistance <= this._terminateDistance) return null;
			}
		}
	}
	distance() {
		if (this._geom[0] === null || this._geom[1] === null) throw new V("null geometries are not supported");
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
}, _v = class e {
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
		]), this.setAll(W.FALSE);
		else if (arguments.length === 1) {
			if (typeof arguments[0] == "string") {
				let t = arguments[0];
				e.constructor_.call(this), this.set(t);
			} else if (arguments[0] instanceof e) {
				let t = arguments[0];
				e.constructor_.call(this), this._matrix[J.INTERIOR][J.INTERIOR] = t._matrix[J.INTERIOR][J.INTERIOR], this._matrix[J.INTERIOR][J.BOUNDARY] = t._matrix[J.INTERIOR][J.BOUNDARY], this._matrix[J.INTERIOR][J.EXTERIOR] = t._matrix[J.INTERIOR][J.EXTERIOR], this._matrix[J.BOUNDARY][J.INTERIOR] = t._matrix[J.BOUNDARY][J.INTERIOR], this._matrix[J.BOUNDARY][J.BOUNDARY] = t._matrix[J.BOUNDARY][J.BOUNDARY], this._matrix[J.BOUNDARY][J.EXTERIOR] = t._matrix[J.BOUNDARY][J.EXTERIOR], this._matrix[J.EXTERIOR][J.INTERIOR] = t._matrix[J.EXTERIOR][J.INTERIOR], this._matrix[J.EXTERIOR][J.BOUNDARY] = t._matrix[J.EXTERIOR][J.BOUNDARY], this._matrix[J.EXTERIOR][J.EXTERIOR] = t._matrix[J.EXTERIOR][J.EXTERIOR];
			}
		}
	}
	static isTrue(e) {
		return e >= 0 || e === W.TRUE;
	}
	static matches() {
		if (Number.isInteger(arguments[0]) && typeof arguments[1] == "string") {
			let e = arguments[0], t = arguments[1];
			return t === W.SYM_DONTCARE || t === W.SYM_TRUE && (e >= 0 || e === W.TRUE) || t === W.SYM_FALSE && e === W.FALSE || t === W.SYM_P && e === W.P || t === W.SYM_L && e === W.L || t === W.SYM_A && e === W.A;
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
				this._matrix[n][r] = W.toDimensionValue(e.charAt(t));
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._matrix[e][t] = n;
		}
	}
	isContains() {
		return e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && this._matrix[J.EXTERIOR][J.INTERIOR] === W.FALSE && this._matrix[J.EXTERIOR][J.BOUNDARY] === W.FALSE;
	}
	isWithin() {
		return e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && this._matrix[J.INTERIOR][J.EXTERIOR] === W.FALSE && this._matrix[J.BOUNDARY][J.EXTERIOR] === W.FALSE;
	}
	isTouches(t, n) {
		return t > n ? this.isTouches(n, t) : t === W.A && n === W.A || t === W.L && n === W.L || t === W.L && n === W.A || t === W.P && n === W.A || t === W.P && n === W.L ? this._matrix[J.INTERIOR][J.INTERIOR] === W.FALSE && (e.isTrue(this._matrix[J.INTERIOR][J.BOUNDARY]) || e.isTrue(this._matrix[J.BOUNDARY][J.INTERIOR]) || e.isTrue(this._matrix[J.BOUNDARY][J.BOUNDARY])) : !1;
	}
	isOverlaps(t, n) {
		return t === W.P && n === W.P || t === W.A && n === W.A ? e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && e.isTrue(this._matrix[J.INTERIOR][J.EXTERIOR]) && e.isTrue(this._matrix[J.EXTERIOR][J.INTERIOR]) : t === W.L && n === W.L && this._matrix[J.INTERIOR][J.INTERIOR] === 1 && e.isTrue(this._matrix[J.INTERIOR][J.EXTERIOR]) && e.isTrue(this._matrix[J.EXTERIOR][J.INTERIOR]);
	}
	isEquals(t, n) {
		return t === n && e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && this._matrix[J.INTERIOR][J.EXTERIOR] === W.FALSE && this._matrix[J.BOUNDARY][J.EXTERIOR] === W.FALSE && this._matrix[J.EXTERIOR][J.INTERIOR] === W.FALSE && this._matrix[J.EXTERIOR][J.BOUNDARY] === W.FALSE;
	}
	matches(t) {
		if (t.length !== 9) throw new V("Should be length 9: " + t);
		for (let n = 0; n < 3; n++) for (let r = 0; r < 3; r++) if (!e.matches(this._matrix[n][r], t.charAt(3 * n + r))) return !1;
		return !0;
	}
	add(e) {
		for (let t = 0; t < 3; t++) for (let n = 0; n < 3; n++) this.setAtLeast(t, n, e.get(t, n));
	}
	isDisjoint() {
		return this._matrix[J.INTERIOR][J.INTERIOR] === W.FALSE && this._matrix[J.INTERIOR][J.BOUNDARY] === W.FALSE && this._matrix[J.BOUNDARY][J.INTERIOR] === W.FALSE && this._matrix[J.BOUNDARY][J.BOUNDARY] === W.FALSE;
	}
	isCrosses(t, n) {
		return t === W.P && n === W.L || t === W.P && n === W.A || t === W.L && n === W.A ? e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && e.isTrue(this._matrix[J.INTERIOR][J.EXTERIOR]) : t === W.L && n === W.P || t === W.A && n === W.P || t === W.A && n === W.L ? e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) && e.isTrue(this._matrix[J.EXTERIOR][J.INTERIOR]) : t === W.L && n === W.L && this._matrix[J.INTERIOR][J.INTERIOR] === 0;
	}
	isCovers() {
		return (e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) || e.isTrue(this._matrix[J.INTERIOR][J.BOUNDARY]) || e.isTrue(this._matrix[J.BOUNDARY][J.INTERIOR]) || e.isTrue(this._matrix[J.BOUNDARY][J.BOUNDARY])) && this._matrix[J.EXTERIOR][J.INTERIOR] === W.FALSE && this._matrix[J.EXTERIOR][J.BOUNDARY] === W.FALSE;
	}
	isCoveredBy() {
		return (e.isTrue(this._matrix[J.INTERIOR][J.INTERIOR]) || e.isTrue(this._matrix[J.INTERIOR][J.BOUNDARY]) || e.isTrue(this._matrix[J.BOUNDARY][J.INTERIOR]) || e.isTrue(this._matrix[J.BOUNDARY][J.BOUNDARY])) && this._matrix[J.INTERIOR][J.EXTERIOR] === W.FALSE && this._matrix[J.BOUNDARY][J.EXTERIOR] === W.FALSE;
	}
	setAtLeast() {
		if (arguments.length === 1) {
			let e = arguments[0];
			for (let t = 0; t < e.length; t++) {
				let n = Math.trunc(t / 3), r = t % 3;
				this.setAtLeast(n, r, W.toDimensionValue(e.charAt(t)));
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
		let e = new qg("123456789");
		for (let t = 0; t < 3; t++) for (let n = 0; n < 3; n++) e.setCharAt(3 * t + n, W.toDimensionSymbol(this._matrix[t][n]));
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
		return [pg];
	}
}, vv = class e {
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
			if (t === 0 && n === 0) throw new V("Cannot compute the quadrant for point ( " + t + ", " + n + " )");
			return t >= 0 ? n >= 0 ? e.NE : e.SE : n >= 0 ? e.NW : e.SW;
		}
		if (arguments[0] instanceof U && arguments[1] instanceof U) {
			let t = arguments[0], n = arguments[1];
			if (n.x === t.x && n.y === t.y) throw new V("Cannot compute the quadrant for two identical points " + t);
			return n.x >= t.x ? n.y >= t.y ? e.NE : e.SE : n.y >= t.y ? e.NW : e.SW;
		}
	}
};
vv.NE = 0, vv.NW = 1, vv.SW = 2, vv.SE = 3;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeEnd.js
var yv = class e {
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
		return this._dx === e._dx && this._dy === e._dy ? 0 : this._quadrant > e._quadrant ? 1 : this._quadrant < e._quadrant ? -1 : v_.index(e._p0, e._p1, this._p1);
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
		this._p0 = e, this._p1 = t, this._dx = t.x - e.x, this._dy = t.y - e.y, this._quadrant = vv.quadrant(this._dx, this._dy), fg.isTrue(this._dx !== 0 || this._dy !== 0, "EdgeEnd with identical endpoints found");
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
		return [cg];
	}
}, Y = class e {
	static opposite(t) {
		return t === e.LEFT ? e.RIGHT : t === e.RIGHT ? e.LEFT : t;
	}
};
Y.ON = 0, Y.LEFT = 1, Y.RIGHT = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/TopologyLocation.js
var bv = class e {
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
				this.init(1), this.location[Y.ON] = e;
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				if (this.init(e.location.length), e !== null) for (let t = 0; t < this.location.length; t++) this.location[t] = e.location[t];
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.init(3), this.location[Y.ON] = e, this.location[Y.LEFT] = t, this.location[Y.RIGHT] = n;
		}
	}
	setAllLocations(e) {
		for (let t = 0; t < this.location.length; t++) this.location[t] = e;
	}
	isNull() {
		for (let e = 0; e < this.location.length; e++) if (this.location[e] !== J.NONE) return !1;
		return !0;
	}
	setAllLocationsIfNull(e) {
		for (let t = 0; t < this.location.length; t++) this.location[t] === J.NONE && (this.location[t] = e);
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
			e[Y.ON] = this.location[Y.ON], e[Y.LEFT] = J.NONE, e[Y.RIGHT] = J.NONE, this.location = e;
		}
		for (let t = 0; t < this.location.length; t++) this.location[t] === J.NONE && t < e.location.length && (this.location[t] = e.location[t]);
	}
	getLocations() {
		return this.location;
	}
	flip() {
		if (this.location.length <= 1) return null;
		let e = this.location[Y.LEFT];
		this.location[Y.LEFT] = this.location[Y.RIGHT], this.location[Y.RIGHT] = e;
	}
	get(e) {
		return e < this.location.length ? this.location[e] : J.NONE;
	}
	isEqualOnSide(e, t) {
		return this.location[t] === e.location[t];
	}
	allPositionsEqual(e) {
		for (let t = 0; t < this.location.length; t++) if (this.location[t] !== e) return !1;
		return !0;
	}
	toString() {
		let e = new g_();
		return this.location.length > 1 && e.append(J.toLocationSymbol(this.location[Y.LEFT])), e.append(J.toLocationSymbol(this.location[Y.ON])), this.location.length > 1 && e.append(J.toLocationSymbol(this.location[Y.RIGHT])), e.toString();
	}
	setLocations(e, t, n) {
		this.location[Y.ON] = e, this.location[Y.LEFT] = t, this.location[Y.RIGHT] = n;
	}
	isArea() {
		return this.location.length > 1;
	}
	isAnyNull() {
		for (let e = 0; e < this.location.length; e++) if (this.location[e] === J.NONE) return !0;
		return !1;
	}
	setLocation() {
		if (arguments.length === 1) {
			let e = arguments[0];
			this.setLocation(Y.ON, e);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.location[e] = t;
		}
	}
	init(e) {
		this.location = Array(e).fill(null), this.setAllLocations(J.NONE);
	}
}, xv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.elt = [, ,].fill(null), arguments.length === 1) {
			if (Number.isInteger(arguments[0])) {
				let e = arguments[0];
				this.elt[0] = new bv(e), this.elt[1] = new bv(e);
			} else if (arguments[0] instanceof e) {
				let e = arguments[0];
				this.elt[0] = new bv(e.elt[0]), this.elt[1] = new bv(e.elt[1]);
			}
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[0] = new bv(J.NONE), this.elt[1] = new bv(J.NONE), this.elt[e].setLocation(t);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this.elt[0] = new bv(e, t, n), this.elt[1] = new bv(e, t, n);
		} else if (arguments.length === 4) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = arguments[3];
			this.elt[0] = new bv(J.NONE, J.NONE, J.NONE), this.elt[1] = new bv(J.NONE, J.NONE, J.NONE), this.elt[e].setLocations(t, n, r);
		}
	}
	static toLineLabel(t) {
		let n = new e(J.NONE);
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
		for (let t = 0; t < 2; t++) this.elt[t] === null && e.elt[t] !== null ? this.elt[t] = new bv(e.elt[t]) : this.elt[t].merge(e.elt[t]);
	}
	flip() {
		this.elt[0].flip(), this.elt[1].flip();
	}
	getLocation() {
		if (arguments.length === 1) {
			let e = arguments[0];
			return this.elt[e].get(Y.ON);
		}
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return this.elt[e].get(t);
		}
	}
	toString() {
		let e = new g_();
		return this.elt[0] !== null && (e.append("A:"), e.append(this.elt[0].toString())), this.elt[1] !== null && (e.append(" B:"), e.append(this.elt[1].toString())), e.toString();
	}
	setLocation() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.elt[e].setLocation(Y.ON, t);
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
		this.elt[e].isArea() && (this.elt[e] = new bv(this.elt[e].location[0]));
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
}, Sv = class {
	computeEdgeEnds() {
		if (arguments.length === 1) {
			let e = arguments[0], t = new Tg();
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
		let o = new yv(e, n.coord, a, new xv(e.getLabel()));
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
		let o = new xv(e.getLabel());
		o.flip();
		let s = new yv(e, n.coord, a, o);
		t.add(s);
	}
}, Cv = class e {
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
		fg.isTrue(this._label.getGeometryCount() >= 2, "found partial label"), this.computeIM(e);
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
}, wv = class e extends Cv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._coord = null, this._edges = null;
		let e = arguments[0], t = arguments[1];
		this._coord = e, this._edges = t, this._label = new xv(0, J.NONE);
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
		let n = J.NONE;
		if (n = this._label.getLocation(t), !e.isNull(t)) {
			let r = e.getLocation(t);
			n !== J.BOUNDARY && (n = r);
		}
		return n;
	}
	setLabel() {
		if (arguments.length === 2 && Number.isInteger(arguments[1]) && Number.isInteger(arguments[0])) {
			let e = arguments[0], t = arguments[1];
			this._label === null ? this._label = new xv(e, t) : this._label.setLocation(e, t);
		} else return super.setLabel.apply(this, arguments);
	}
	getEdges() {
		return this._edges;
	}
	mergeLabel() {
		if (arguments[0] instanceof e) {
			let e = arguments[0];
			this.mergeLabel(e._label);
		} else if (arguments[0] instanceof xv) {
			let e = arguments[0];
			for (let t = 0; t < 2; t++) {
				let n = this.computeMergedLocation(e, t);
				this._label.getLocation(t) === J.NONE && this._label.setLocation(t, n);
			}
		}
	}
	add(e) {
		this._edges.insert(e), e.setNode(this);
	}
	setLabelBoundary(e) {
		if (this._label === null) return null;
		let t = J.NONE;
		this._label !== null && (t = this._label.getLocation(e));
		let n = null;
		switch (t) {
			case J.BOUNDARY:
				n = J.INTERIOR;
				break;
			case J.INTERIOR:
				n = J.BOUNDARY;
				break;
			default: n = J.BOUNDARY;
		}
		this._label.setLocation(e, n);
	}
	print(e) {
		e.println("node " + this._coord + " lbl: " + this._label);
	}
	computeIM(e) {}
}, Tv = class extends i_ {}, Ev = 0, Dv = 1;
function Ov(e) {
	return e == null ? Ev : e.color;
}
function kv(e) {
	return e == null ? null : e.parent;
}
function Av(e, t) {
	e !== null && (e.color = t);
}
function jv(e) {
	return e == null ? null : e.left;
}
function Mv(e) {
	return e == null ? null : e.right;
}
var Nv = class e extends Tv {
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
			color: Ev,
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
			color: Ev,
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
		for (e.color = Dv; e != null && e !== this.root_ && e.parent.color === Dv;) kv(e) === jv(kv(kv(e))) ? (t = Mv(kv(kv(e))), Ov(t) === Dv ? (Av(kv(e), Ev), Av(t, Ev), Av(kv(kv(e)), Dv), e = kv(kv(e))) : (e === Mv(kv(e)) && (e = kv(e), this.rotateLeft(e)), Av(kv(e), Ev), Av(kv(kv(e)), Dv), this.rotateRight(kv(kv(e))))) : (t = jv(kv(kv(e))), Ov(t) === Dv ? (Av(kv(e), Ev), Av(t, Ev), Av(kv(kv(e)), Dv), e = kv(kv(e))) : (e === jv(kv(e)) && (e = kv(e), this.rotateRight(e)), Av(kv(e), Ev), Av(kv(kv(e)), Dv), this.rotateLeft(kv(kv(e)))));
		this.root_.color = Ev;
	}
	values() {
		let t = new Tg(), n = this.getFirstEntry();
		if (n !== null) for (t.add(n.value); (n = e.successor(n)) !== null;) t.add(n.value);
		return t;
	}
	entrySet() {
		let t = new a_(), n = this.getFirstEntry();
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
}, Pv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.nodeMap = new Nv(), this.nodeFact = null;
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
		let t = new Tg();
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next();
			r.getLabel().getLocation(e) === J.BOUNDARY && t.add(r);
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
		if (arguments[0] instanceof U) {
			let e = arguments[0], t = this.nodeMap.get(e);
			return t === null && (t = this.nodeFact.createNode(e), this.nodeMap.put(e, t)), t;
		}
		if (arguments[0] instanceof wv) {
			let e = arguments[0], t = this.nodeMap.get(e.getCoordinate());
			return t === null ? (this.nodeMap.put(e.getCoordinate(), e), e) : (t.mergeLabel(e), t);
		}
	}
}, Fv = class e extends ug {
	constructor(t, n) {
		super(n ? t + " [ " + n + " ]" : t), this.pt = n ? new U(n) : void 0, this.name = Object.keys({ TopologyException: e })[0];
	}
	getCoordinate() {
		return this.pt;
	}
}, Iv = class {
	locate(e) {}
}, Lv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._geom = null;
		let e = arguments[0];
		this._geom = e;
	}
	static locatePointInPolygon(t, n) {
		if (n.isEmpty()) return J.EXTERIOR;
		let r = n.getExteriorRing(), i = e.locatePointInRing(t, r);
		if (i !== J.INTERIOR) return i;
		for (let r = 0; r < n.getNumInteriorRing(); r++) {
			let i = n.getInteriorRingN(r), a = e.locatePointInRing(t, i);
			if (a === J.BOUNDARY) return J.BOUNDARY;
			if (a === J.INTERIOR) return J.EXTERIOR;
		}
		return J.INTERIOR;
	}
	static locatePointInRing(e, t) {
		return t.getEnvelopeInternal().intersects(e) ? nv.locateInRing(e, t.getCoordinates()) : J.EXTERIOR;
	}
	static isContained(t, n) {
		return J.EXTERIOR !== e.locate(t, n);
	}
	static locate(t, n) {
		return n.isEmpty() || !n.getEnvelopeInternal().intersects(t) ? J.EXTERIOR : e.locateInGeometry(t, n);
	}
	static containsPointInPolygon(t, n) {
		return J.EXTERIOR !== e.locatePointInPolygon(t, n);
	}
	static locateInGeometry(t, n) {
		if (n instanceof y_) return e.locatePointInPolygon(t, n);
		if (n instanceof t_) {
			let r = new lv(n);
			for (; r.hasNext();) {
				let i = r.next();
				if (i !== n) {
					let n = e.locateInGeometry(t, i);
					if (n !== J.EXTERIOR) return n;
				}
			}
		}
		return J.EXTERIOR;
	}
	locate(t) {
		return e.locate(t, this._geom);
	}
	get interfaces_() {
		return [Iv];
	}
}, Rv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._edgeMap = new Nv(), this._edgeList = null, this._ptInAreaLocation = [J.NONE, J.NONE];
	}
	getNextCW(e) {
		this.getEdges();
		let t = this._edgeList.indexOf(e), n = t - 1;
		return t === 0 && (n = this._edgeList.size() - 1), this._edgeList.get(n);
	}
	propagateSideLabels(e) {
		let t = J.NONE;
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next().getLabel();
			r.isArea(e) && r.getLocation(e, Y.LEFT) !== J.NONE && (t = r.getLocation(e, Y.LEFT));
		}
		if (t === J.NONE) return null;
		let n = t;
		for (let t = this.iterator(); t.hasNext();) {
			let r = t.next(), i = r.getLabel();
			if (i.getLocation(e, Y.ON) === J.NONE && i.setLocation(e, Y.ON, n), i.isArea(e)) {
				let t = i.getLocation(e, Y.LEFT), a = i.getLocation(e, Y.RIGHT);
				if (a !== J.NONE) {
					if (a !== n) throw new Fv("side location conflict", r.getCoordinate());
					t === J.NONE && fg.shouldNeverReachHere("found single null side (at " + r.getCoordinate() + ")"), n = t;
				} else fg.isTrue(i.getLocation(e, Y.LEFT) === J.NONE, "found single null side"), i.setLocation(e, Y.RIGHT, n), i.setLocation(e, Y.LEFT, n);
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
		let n = t.size() - 1, r = t.get(n).getLabel().getLocation(e, Y.LEFT);
		fg.isTrue(r !== J.NONE, "Found unlabelled area edge");
		let i = r;
		for (let t = this.iterator(); t.hasNext();) {
			let n = t.next().getLabel();
			fg.isTrue(n.isArea(e), "Found non-area edge");
			let r = n.getLocation(e, Y.LEFT), a = n.getLocation(e, Y.RIGHT);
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
		return this._edgeList === null && (this._edgeList = new Tg(this._edgeMap.values())), this._edgeList;
	}
	getLocation(e, t, n) {
		return this._ptInAreaLocation[e] === J.NONE && (this._ptInAreaLocation[e] = Lv.locate(t, n[e].getGeometry())), this._ptInAreaLocation[e];
	}
	toString() {
		let e = new g_();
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
			for (let e = 0; e < 2; e++) n.isLine(e) && n.getLocation(e) === J.BOUNDARY && (t[e] = !0);
		}
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next(), i = r.getLabel();
			for (let n = 0; n < 2; n++) if (i.isAnyNull(n)) {
				let a = J.NONE;
				if (t[n]) a = J.EXTERIOR;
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
		Ng.out.println("EdgeEndStar:   " + this.getCoordinate());
		for (let t = this.iterator(); t.hasNext();) t.next().print(e);
	}
	isAreaLabelsConsistent(e) {
		return this.computeEdgeEndLabels(e.getBoundaryNodeRule()), this.checkAreaLabelsConsistent(0);
	}
}, zv = class {}, Bv = class e {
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
}, Vv = class e {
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
}, Hv = class e {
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
		return [cg];
	}
};
Hv.INSERT = 1, Hv.DELETE = 2;
// node_modules/jsts/org/locationtech/jts/geomgraph/index/SimpleMCSweepLineIntersector.js
var Uv = class e extends zv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.events = new Tg(), this.nOverlaps = null;
	}
	prepareEvents() {
		fv.sort(this.events);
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
			if (arguments[2] instanceof Bv && B(arguments[0], Cg) && B(arguments[1], Cg)) {
				let e = arguments[0], t = arguments[1], n = arguments[2];
				this.addEdges(e, e), this.addEdges(t, t), this.computeIntersections(n);
			} else if (typeof arguments[2] == "boolean" && B(arguments[0], Cg) && arguments[1] instanceof Bv) {
				let e = arguments[0], t = arguments[1];
				arguments[2] ? this.addEdges(e, null) : this.addEdges(e), this.computeIntersections(t);
			}
		}
	}
	addEdge(e, t) {
		let n = e.getMonotoneChainEdge(), r = n.getStartIndexes();
		for (let e = 0; e < r.length - 1; e++) {
			let r = new Vv(n, e), i = new Hv(t, n.getMinX(e), r);
			this.events.add(i), this.events.add(new Hv(n.getMaxX(e), i));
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
}, Wv = class {
	createNode(e) {
		return new wv(e, null);
	}
}, Gv = class e extends yv {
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
		if (yv.constructor_.call(this, e), this._isForward = t, t) this.init(e.getCoordinate(0), e.getCoordinate(1));
		else {
			let t = e.getNumPoints() - 1;
			this.init(e.getCoordinate(t), e.getCoordinate(t - 1));
		}
		this.computeDirectedLabel();
	}
	static depthFactor(e, t) {
		return e === J.EXTERIOR && t === J.INTERIOR ? 1 : e === J.INTERIOR && t === J.EXTERIOR ? -1 : 0;
	}
	setVisited(e) {
		this._isVisited = e;
	}
	setDepth(e, t) {
		if (this._depth[e] !== -999 && this._depth[e] !== t) throw new Fv("assigned depths do not match", this.getCoordinate());
		this._depth[e] = t;
	}
	isInteriorAreaEdge() {
		let e = !0;
		for (let t = 0; t < 2; t++) this._label.isArea(t) && this._label.getLocation(t, Y.LEFT) === J.INTERIOR && this._label.getLocation(t, Y.RIGHT) === J.INTERIOR || (e = !1);
		return e;
	}
	setNextMin(e) {
		this._nextMin = e;
	}
	print(e) {
		super.print.call(this, e), e.print(" " + this._depth[Y.LEFT] + "/" + this._depth[Y.RIGHT]), e.print(" (" + this.getDepthDelta() + ")"), this._isInResult && e.print(" inResult");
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
		this._label = new xv(this._edge.getLabel()), this._isForward || this._label.flip();
	}
	getNext() {
		return this._next;
	}
	isLineEdge() {
		let e = this._label.isLine(0) || this._label.isLine(1), t = !this._label.isArea(0) || this._label.allPositionsEqual(0, J.EXTERIOR), n = !this._label.isArea(1) || this._label.allPositionsEqual(1, J.EXTERIOR);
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
		e === Y.LEFT && (r = -1);
		let i = Y.opposite(e), a = t + n * r;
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
}, Kv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edges = new Tg(), this._nodes = null, this._edgeEndList = new Tg(), arguments.length === 0) this._nodes = new Pv(new Wv());
		else if (arguments.length === 1) {
			let e = arguments[0];
			this._nodes = new Pv(e);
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
		Ng.out.println(e);
	}
	isBoundaryNode(e, t) {
		let n = this._nodes.find(t);
		if (n === null) return !1;
		let r = n.getLabel();
		return r !== null && r.getLocation(e) === J.BOUNDARY;
	}
	linkAllDirectedEdges() {
		for (let e = this._nodes.iterator(); e.hasNext();) e.next().getEdges().linkAllDirectedEdges();
	}
	debugPrint(e) {
		Ng.out.print(e);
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
		if (arguments[0] instanceof wv) {
			let e = arguments[0];
			return this._nodes.addNode(e);
		}
		if (arguments[0] instanceof U) {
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
		return e.equals(n) ? v_.index(e, t, r) === v_.COLLINEAR && vv.quadrant(e, t) === vv.quadrant(n, r) : !1;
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
			let n = new Gv(e, !0), r = new Gv(e, !1);
			n.setSym(r), r.setSym(n), this.add(n), this.add(r);
		}
	}
	add(e) {
		this._nodes.add(e), this._edgeEndList.add(e);
	}
}, qv = class {
	visitItem(e) {}
}, Jv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._min = H.POSITIVE_INFINITY, this._max = H.NEGATIVE_INFINITY;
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
		return J_.toLineString(new U(this._min, 0), new U(this._max, 0));
	}
};
Jv.NodeComparator = class {
	compare(e, t) {
		let n = e, r = t, i = (n._min + n._max) / 2, a = (r._min + r._max) / 2;
		return i < a ? -1 : +(i > a);
	}
	get interfaces_() {
		return [mg];
	}
};
// node_modules/jsts/org/locationtech/jts/index/intervalrtree/IntervalRTreeLeafNode.js
var Yv = class e extends Jv {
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
}, Xv = class e extends Jv {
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
}, Zv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._leaves = new Tg(), this._root = null, this._level = 0;
	}
	buildTree() {
		fv.sort(this._leaves, new Jv.NodeComparator());
		let e = this._leaves, t = null, n = new Tg();
		for (;;) {
			if (this.buildLevel(e, n), n.size() === 1) return n.get(0);
			t = e, e = n, n = t;
		}
	}
	insert(e, t, n) {
		if (this._root !== null) throw new p_("Index cannot be added to once it has been queried");
		this._leaves.add(new Yv(e, t, n));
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
		Ng.out.println(J_.toLineString(new U(e._min, this._level), new U(e._max, this._level)));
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
				let r = new Xv(e.get(n), e.get(n + 1));
				t.add(r);
			}
		}
	}
}, Qv = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._items = new Tg();
	}
	getItems() {
		return this._items;
	}
	visitItem(e) {
		this._items.add(e);
	}
	get interfaces_() {
		return [qv];
	}
}, $v = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._geom = null, this._index = null;
		let e = arguments[0];
		if (!(B(e, n_) || e instanceof Gg)) throw new V("Argument must be Polygonal or LinearRing");
		this._geom = e;
	}
	locate(e) {
		this._index === null && (this._index = new ty(this._geom), this._geom = null);
		let t = new tv(e), n = new ey(t);
		return this._index.query(e.y, e.y, n), t.getLocation();
	}
	get interfaces_() {
		return [Iv];
	}
}, ey = class e {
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
		return [qv];
	}
}, ty = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isEmpty = !1, this._index = new Zv();
		let e = arguments[0];
		e.isEmpty() ? this._isEmpty = !0 : this.init(e);
	}
	init(e) {
		let t = X_.getLines(e);
		for (let e = t.iterator(); e.hasNext();) {
			let t = e.next().getCoordinates();
			this.addLine(t);
		}
	}
	addLine(e) {
		for (let t = 1; t < e.length; t++) {
			let n = new hv(e[t - 1], e[t]), r = Math.min(n.p0.y, n.p1.y), i = Math.max(n.p0.y, n.p1.y);
			this._index.insert(r, i, n);
		}
	}
	query() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			if (this._isEmpty) return new Tg();
			let n = new Qv();
			return this._index.query(e, t, n), n.getItems();
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			if (this._isEmpty) return null;
			this._index.query(e, t, n);
		}
	}
};
$v.SegmentVisitor = ey, $v.IntervalIndexedGeometry = ty;
// node_modules/jsts/org/locationtech/jts/geomgraph/EdgeIntersection.js
var ny = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.coord = null, this.segmentIndex = null, this.dist = null;
		let e = arguments[0], t = arguments[1], n = arguments[2];
		this.coord = new U(e), this.segmentIndex = t, this.dist = n;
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
		return [cg];
	}
}, ry = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._nodeMap = new Nv(), this.edge = null;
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
		a[o++] = new U(e.coord);
		for (let n = e.segmentIndex + 1; n <= t.segmentIndex; n++) a[o++] = this.edge.pts[n];
		return i && (a[o] = t.coord), new cy(a, new xv(this.edge._label));
	}
	add(e, t, n) {
		let r = new ny(e, t, n), i = this._nodeMap.get(r);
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
}, iy = class e {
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
		return t === J.EXTERIOR ? 0 : t === J.INTERIOR ? 1 : e.NULL_VALUE;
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
		return this._depth[e][Y.RIGHT] - this._depth[e][Y.LEFT];
	}
	getLocation(e, t) {
		return this._depth[e][t] <= 0 ? J.EXTERIOR : J.INTERIOR;
	}
	toString() {
		return "A: " + this._depth[0][1] + "," + this._depth[0][2] + " B: " + this._depth[1][1] + "," + this._depth[1][2];
	}
	add() {
		if (arguments.length === 1) {
			let t = arguments[0];
			for (let n = 0; n < 2; n++) for (let r = 1; r < 3; r++) {
				let i = t.getLocation(n, r);
				(i === J.EXTERIOR || i === J.INTERIOR) && (this.isNull(n, r) ? this._depth[n][r] = e.depthAtLocation(i) : this._depth[n][r] += e.depthAtLocation(i));
			}
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1];
			arguments[2] === J.INTERIOR && this._depth[e][t]++;
		}
	}
};
iy.NULL_VALUE = -1;
// node_modules/jsts/org/locationtech/jts/util/IntArrayList.js
var ay = class e {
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
		this.ensureCapacity(this._size + e.length), Ng.arraycopy(e, 0, this._data, this._size, e.length), this._size += e.length;
	}
	ensureCapacity(e) {
		if (e <= this._data.length) return null;
		let t = Math.max(e, this._data.length * 2);
		this._data = e_.copyOf(this._data, t);
	}
	toArray() {
		let e = Array(this._size).fill(null);
		return Ng.arraycopy(this._data, 0, e, 0, this._size), e;
	}
	add(e) {
		this.ensureCapacity(this._size + 1), this._data[this._size] = e, ++this._size;
	}
}, oy = class e {
	static toIntArray(e) {
		let t = Array(e.size()).fill(null);
		for (let n = 0; n < t.length; n++) t[n] = e.get(n).intValue();
		return t;
	}
	findChainEnd(e, t) {
		let n = vv.quadrant(e[t], e[t + 1]), r = t + 1;
		for (; r < e.length && vv.quadrant(e[r - 1], e[r]) === n;) r++;
		return r - 1;
	}
	OLDgetChainStartIndices(t) {
		let n = 0, r = new Tg();
		r.add(n);
		do {
			let e = this.findChainEnd(t, n);
			r.add(e), n = e;
		} while (n < t.length - 1);
		return e.toIntArray(r);
	}
	getChainStartIndices(e) {
		let t = 0, n = new ay(Math.trunc(e.length / 2));
		n.add(t);
		do {
			let r = this.findChainEnd(e, t);
			n.add(r), t = r;
		} while (t < e.length - 1);
		return n.toArray();
	}
}, sy = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this.e = null, this.pts = null, this.startIndex = null;
		let e = arguments[0];
		this.e = e, this.pts = e.getCoordinates();
		let t = new oy();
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
		return Pg.intersects(this.pts[e], this.pts[t], n.pts[r], n.pts[i]);
	}
	getStartIndexes() {
		return this.startIndex;
	}
	computeIntersects(e, t) {
		for (let n = 0; n < this.startIndex.length - 1; n++) for (let r = 0; r < e.startIndex.length - 1; r++) this.computeIntersectsForChain(n, e, r, t);
	}
}, cy = class e extends Cv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this.pts = null, this._env = null, this.eiList = new ry(this), this._name = null, this._mce = null, this._isIsolated = !0, this._depth = new iy(), this._depthDelta = 0, arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, t, null);
		} else if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			this.pts = e, this._label = t;
		}
	}
	static updateIM() {
		if (arguments.length === 2 && arguments[1] instanceof _v && arguments[0] instanceof xv) {
			let e = arguments[0], t = arguments[1];
			t.setAtLeastIfValid(e.getLocation(0, Y.ON), e.getLocation(1, Y.ON), 1), e.isArea() && (t.setAtLeastIfValid(e.getLocation(0, Y.LEFT), e.getLocation(1, Y.LEFT), 2), t.setAtLeastIfValid(e.getLocation(0, Y.RIGHT), e.getLocation(1, Y.RIGHT), 2));
		} else return super.updateIM.apply(this, arguments);
	}
	getDepth() {
		return this._depth;
	}
	getCollapsedEdge() {
		let t = [, ,].fill(null);
		return t[0] = this.pts[0], t[1] = this.pts[1], new e(t, xv.toLineLabel(this._label));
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
		return this._mce === null && (this._mce = new sy(this)), this._mce;
	}
	getEnvelope() {
		if (this._env === null) {
			this._env = new Pg();
			for (let e = 0; e < this.pts.length; e++) this._env.expandToInclude(this.pts[e]);
		}
		return this._env;
	}
	addIntersection(e, t, n, r) {
		let i = new U(e.getIntersection(r)), a = t, o = e.getEdgeDistance(n, r), s = a + 1;
		if (s < this.pts.length) {
			let e = this.pts[s];
			i.equals2D(e) && (a = s, o = 0);
		}
		this.eiList.add(i, a, o);
	}
	toString() {
		let e = new qg();
		e.append("edge " + this._name + ": "), e.append("LINESTRING (");
		for (let t = 0; t < this.pts.length; t++) t > 0 && e.append(","), e.append(this.pts[t].x + " " + this.pts[t].y);
		return e.append(")  " + this._label + " " + this._depthDelta), e.toString();
	}
	isPointwiseEqual(e) {
		if (this.pts.length !== e.pts.length) return !1;
		for (let t = 0; t < this.pts.length; t++) if (!this.pts[t].equals2D(e.pts[t])) return !1;
		return !0;
	}
}, ly = class e extends Kv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._parentGeom = null, this._lineEdgeMap = new s_(), this._boundaryNodeRule = null, this._useBoundaryDeterminationRule = !0, this._argIndex = null, this._boundaryNodes = null, this._hasTooFewPoints = !1, this._invalidPoint = null, this._areaPtLocator = null, this._ptLocator = new uv(), arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, rv.OGC_SFS_BOUNDARY_RULE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			this._argIndex = e, this._parentGeom = t, this._boundaryNodeRule = n, t !== null && this.add(t);
		}
	}
	static determineBoundary(e, t) {
		return e.isInBoundary(t) ? J.BOUNDARY : J.INTERIOR;
	}
	insertBoundaryPoint(t, n) {
		let r = this._nodes.addNode(n).getLabel(), i = 1, a = J.NONE;
		a = r.getLocation(t, Y.ON), a === J.BOUNDARY && i++;
		let o = e.determineBoundary(this._boundaryNodeRule, i);
		r.setLocation(t, o);
	}
	computeSelfNodes() {
		if (arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			return this.computeSelfNodes(e, t, !1);
		}
		if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2], r = new Bv(e, !0, !1);
			r.setIsDoneIfProperInt(n);
			let i = this.createEdgeSetIntersector(), a = this._parentGeom instanceof Gg || this._parentGeom instanceof y_ || this._parentGeom instanceof r_, o = t || !a;
			return i.computeIntersections(this._edges, r, o), this.addSelfIntersectionNodes(this._argIndex), r;
		}
	}
	addPolygon(e) {
		this.addPolygonRing(e.getExteriorRing(), J.EXTERIOR, J.INTERIOR);
		for (let t = 0; t < e.getNumInteriorRing(); t++) {
			let n = e.getInteriorRingN(t);
			this.addPolygonRing(n, J.INTERIOR, J.EXTERIOR);
		}
	}
	addEdge(e) {
		this.insertEdge(e);
		let t = e.getCoordinates();
		this.insertPoint(this._argIndex, t[0], J.BOUNDARY), this.insertPoint(this._argIndex, t[t.length - 1], J.BOUNDARY);
	}
	addLineString(e) {
		let t = Fg.removeRepeatedPoints(e.getCoordinates());
		if (t.length < 2) return this._hasTooFewPoints = !0, this._invalidPoint = t[0], null;
		let n = new cy(t, new xv(this._argIndex, J.INTERIOR));
		this._lineEdgeMap.put(e, n), this.insertEdge(n), fg.isTrue(t.length >= 2, "found LineString with single point"), this.insertBoundaryPoint(this._argIndex, t[0]), this.insertBoundaryPoint(this._argIndex, t[t.length - 1]);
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
		if (arguments.length === 1 && arguments[0] instanceof G) {
			let e = arguments[0];
			if (e.isEmpty()) return null;
			if (e instanceof r_ && (this._useBoundaryDeterminationRule = !1), e instanceof y_) this.addPolygon(e);
			else if (e instanceof Wg) this.addLineString(e);
			else if (e instanceof m_) this.addPoint(e);
			else if (e instanceof b_) this.addCollection(e);
			else if (e instanceof d_) this.addCollection(e);
			else if (e instanceof r_) this.addCollection(e);
			else if (e instanceof t_) this.addCollection(e);
			else throw new bg(e.getGeometryType());
		} else return super.add.apply(this, arguments);
	}
	addCollection(e) {
		for (let t = 0; t < e.getNumGeometries(); t++) {
			let n = e.getGeometryN(t);
			this.add(n);
		}
	}
	locate(e) {
		return B(this._parentGeom, n_) && this._parentGeom.getNumGeometries() > 50 ? (this._areaPtLocator === null && (this._areaPtLocator = new $v(this._parentGeom)), this._areaPtLocator.locate(e)) : this._ptLocator.locate(e, this._parentGeom);
	}
	findEdge() {
		if (arguments.length === 1 && arguments[0] instanceof Wg) {
			let e = arguments[0];
			return this._lineEdgeMap.get(e);
		}
		return super.findEdge.apply(this, arguments);
	}
	computeSplitEdges(e) {
		for (let t = this._edges.iterator(); t.hasNext();) t.next().eiList.addSplitEdges(e);
	}
	computeEdgeIntersections(e, t, n) {
		let r = new Bv(t, n, !0);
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
		if (arguments[0] instanceof m_) {
			let e = arguments[0].getCoordinate();
			this.insertPoint(this._argIndex, e, J.INTERIOR);
		} else if (arguments[0] instanceof U) {
			let e = arguments[0];
			this.insertPoint(this._argIndex, e, J.INTERIOR);
		}
	}
	getBoundaryNodes() {
		return this._boundaryNodes === null && (this._boundaryNodes = this._nodes.getBoundaryNodes(this._argIndex)), this._boundaryNodes;
	}
	addSelfIntersectionNode(e, t, n) {
		if (this.isBoundaryNode(e, t)) return null;
		n === J.BOUNDARY && this._useBoundaryDeterminationRule ? this.insertBoundaryPoint(e, t) : this.insertPoint(e, t, n);
	}
	addPolygonRing(e, t, n) {
		if (e.isEmpty()) return null;
		let r = Fg.removeRepeatedPoints(e.getCoordinates());
		if (r.length < 4) return this._hasTooFewPoints = !0, this._invalidPoint = r[0], null;
		let i = t, a = n;
		v_.isCCW(r) && (i = n, a = t);
		let o = new cy(r, new xv(this._argIndex, J.BOUNDARY, i, a));
		this._lineEdgeMap.put(e, o), this.insertEdge(o), this.insertPoint(this._argIndex, r[0], J.BOUNDARY);
	}
	insertPoint(e, t, n) {
		let r = this._nodes.addNode(t), i = r.getLabel();
		i === null ? r._label = new xv(e, n) : i.setLocation(e, n);
	}
	createEdgeSetIntersector() {
		return new Uv();
	}
}, uy = class e extends yv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._edgeEnds = new Tg(), arguments.length === 1) {
			let t = arguments[0];
			e.constructor_.call(this, null, t);
		} else if (arguments.length === 2) {
			arguments[0];
			let e = arguments[1];
			yv.constructor_.call(this, e.getEdge(), e.getCoordinate(), e.getDirectedCoordinate(), new xv(e.getLabel())), this.insert(e);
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
			i === J.BOUNDARY && n++, i === J.INTERIOR && (r = !0);
		}
		let i = J.NONE;
		r && (i = J.INTERIOR), n > 0 && (i = ly.determineBoundary(t, n)), this._label.setLocation(e, i);
	}
	computeLabelSide(e, t) {
		for (let n = this.iterator(); n.hasNext();) {
			let r = n.next();
			if (r.getLabel().isArea()) {
				let n = r.getLabel().getLocation(e, t);
				if (n === J.INTERIOR) return this._label.setLocation(e, t, J.INTERIOR), null;
				n === J.EXTERIOR && this._label.setLocation(e, t, J.EXTERIOR);
			}
		}
	}
	getLabel() {
		return this._label;
	}
	computeLabelSides(e) {
		this.computeLabelSide(e, Y.LEFT), this.computeLabelSide(e, Y.RIGHT);
	}
	updateIM(e) {
		cy.updateIM(this._label, e);
	}
	computeLabel(e) {
		let t = !1;
		for (let e = this.iterator(); e.hasNext();) e.next().getLabel().isArea() && (t = !0);
		this._label = t ? new xv(J.NONE, J.NONE, J.NONE) : new xv(J.NONE);
		for (let n = 0; n < 2; n++) this.computeLabelOn(n, e), t && this.computeLabelSides(n);
	}
}, dy = class extends Rv {
	constructor() {
		super();
	}
	updateIM(e) {
		for (let t = this.iterator(); t.hasNext();) t.next().updateIM(e);
	}
	insert(e) {
		let t = this._edgeMap.get(e);
		t === null ? (t = new uy(e), this.insertEdgeEnd(e, t)) : t.insert(e);
	}
}, fy = class e extends wv {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		let e = arguments[0], t = arguments[1];
		wv.constructor_.call(this, e, t);
	}
	computeIM(e) {
		e.setAtLeastIfValid(this._label.getLocation(0), this._label.getLocation(1), 0);
	}
	updateIMFromEdges(e) {
		this._edges.updateIM(e);
	}
}, py = class extends Wv {
	constructor() {
		super();
	}
	createNode(e) {
		return new fy(e, new dy());
	}
}, my = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new ev(), this._ptLocator = new uv(), this._arg = null, this._nodes = new Pv(new py()), this._im = null, this._isolatedEdges = new Tg(), this._invalidPoint = null;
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
		} else e.getLabel().setAllLocations(t, J.EXTERIOR);
	}
	computeIM() {
		let e = new _v();
		if (e.set(J.EXTERIOR, J.EXTERIOR, 2), !this._arg[0].getGeometry().getEnvelopeInternal().intersects(this._arg[1].getGeometry().getEnvelopeInternal())) return this.computeDisjointIM(e), e;
		this._arg[0].computeSelfNodes(this._li, !1), this._arg[1].computeSelfNodes(this._li, !1);
		let t = this._arg[0].computeEdgeIntersections(this._arg[1], this._li, !1);
		this.computeIntersectionNodes(0), this.computeIntersectionNodes(1), this.copyNodesAndLabels(0), this.copyNodesAndLabels(1), this.labelIsolatedNodes(), this.computeProperIntersectionIM(t, e);
		let n = new Sv(), r = n.computeEdgeEnds(this._arg[0].getEdgeIterator());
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
				i.getLabel().isNull(e) && (r === J.BOUNDARY ? i.setLabelBoundary(e) : i.setLabel(e, J.INTERIOR));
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
				r === J.BOUNDARY ? i.setLabelBoundary(e) : i.getLabel().isNull(e) && i.setLabel(e, J.INTERIOR);
			}
		}
	}
	labelIsolatedNodes() {
		for (let e = this._nodes.iterator(); e.hasNext();) {
			let t = e.next(), n = t.getLabel();
			fg.isTrue(n.getGeometryCount() > 0, "node with empty label found"), t.isIsolated() && (n.isNull(0) ? this.labelIsolatedNode(t, 0) : this.labelIsolatedNode(t, 1));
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
		t.isEmpty() || (e.set(J.INTERIOR, J.EXTERIOR, t.getDimension()), e.set(J.BOUNDARY, J.EXTERIOR, t.getBoundaryDimension()));
		let n = this._arg[1].getGeometry();
		n.isEmpty() || (e.set(J.EXTERIOR, J.INTERIOR, n.getDimension()), e.set(J.EXTERIOR, J.BOUNDARY, n.getBoundaryDimension()));
	}
}, hy = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._li = new ev(), this._resultPrecisionModel = null, this._arg = null, arguments.length === 1) {
			let e = arguments[0];
			this.setComputationPrecision(e.getPrecisionModel()), this._arg = [,].fill(null), this._arg[0] = new ly(0, e);
		} else if (arguments.length === 2) {
			let t = arguments[0], n = arguments[1];
			e.constructor_.call(this, t, n, rv.OGC_SFS_BOUNDARY_RULE);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			e.getPrecisionModel().compareTo(t.getPrecisionModel()) >= 0 ? this.setComputationPrecision(e.getPrecisionModel()) : this.setComputationPrecision(t.getPrecisionModel()), this._arg = [, ,].fill(null), this._arg[0] = new ly(0, e, n), this._arg[1] = new ly(1, t, n);
		}
	}
	setComputationPrecision(e) {
		this._resultPrecisionModel = e, this._li.setPrecisionModel(this._resultPrecisionModel);
	}
	getArgGeometry(e) {
		return this._arg[e].getGeometry();
	}
}, gy = class e {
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
		if (e instanceof y_) return !1;
		if (e instanceof m_) return this.isPointContainedInBoundary(e);
		if (e instanceof Wg) return this.isLineStringContainedInBoundary(e);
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
		let t = e.getCoordinateSequence(), n = new U(), r = new U();
		for (let e = 0; e < t.size() - 1; e++) if (t.getCoordinate(e, n), t.getCoordinate(e + 1, r), !this.isLineSegmentContainedInBoundary(n, r)) return !1;
		return !0;
	}
	isPointContainedInBoundary() {
		if (arguments[0] instanceof m_) {
			let e = arguments[0];
			return this.isPointContainedInBoundary(e.getCoordinate());
		}
		if (arguments[0] instanceof U) {
			let e = arguments[0];
			return e.x === this._rectEnv.getMinX() || e.x === this._rectEnv.getMaxX() || e.y === this._rectEnv.getMinY() || e.y === this._rectEnv.getMaxY();
		}
	}
	contains(e) {
		return !(!this._rectEnv.contains(e.getEnvelopeInternal()) || this.isContainedInBoundary(e));
	}
}, _y = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._li = new ev(), this._rectEnv = null, this._diagUp0 = null, this._diagUp1 = null, this._diagDown0 = null, this._diagDown1 = null;
		let e = arguments[0];
		this._rectEnv = e, this._diagUp0 = new U(e.getMinX(), e.getMinY()), this._diagUp1 = new U(e.getMaxX(), e.getMaxY()), this._diagDown0 = new U(e.getMinX(), e.getMaxY()), this._diagDown1 = new U(e.getMaxX(), e.getMinY());
	}
	intersects(e, t) {
		let n = new Pg(e, t);
		if (!this._rectEnv.intersects(n)) return !1;
		if (this._rectEnv.intersects(e) || this._rectEnv.intersects(t)) return !0;
		if (e.compareTo(t) > 0) {
			let n = e;
			e = t, t = n;
		}
		let r = !1;
		return t.y > e.y && (r = !0), r ? this._li.computeIntersection(e, t, this._diagDown0, this._diagDown1) : this._li.computeIntersection(e, t, this._diagUp0, this._diagUp1), !!this._li.hasIntersection();
	}
}, vy = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._isDone = !1;
	}
	applyTo(e) {
		for (let t = 0; t < e.getNumGeometries() && !this._isDone; t++) {
			let n = e.getGeometryN(t);
			if (n instanceof t_) this.applyTo(n);
			else if (this.visit(n), this.isDone()) return this._isDone = !0, null;
		}
	}
}, yy = class e {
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
		let t = new by(this._rectEnv);
		if (t.applyTo(e), t.intersects()) return !0;
		let n = new xy(this._rectangle);
		if (n.applyTo(e), n.containsPoint()) return !0;
		let r = new Sy(this._rectangle);
		return r.applyTo(e), !!r.intersects();
	}
}, by = class e extends vy {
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
}, xy = class e extends vy {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectSeq = null, this._rectEnv = null, this._containsPoint = !1;
		let e = arguments[0];
		this._rectSeq = e.getExteriorRing().getCoordinateSequence(), this._rectEnv = e.getEnvelopeInternal();
	}
	visit(e) {
		if (!(e instanceof y_)) return null;
		let t = e.getEnvelopeInternal();
		if (!this._rectEnv.intersects(t)) return null;
		let n = new U();
		for (let r = 0; r < 4; r++) if (this._rectSeq.getCoordinate(r, n), t.contains(n) && Lv.containsPointInPolygon(n, e)) return this._containsPoint = !0, null;
	}
	containsPoint() {
		return this._containsPoint;
	}
	isDone() {
		return this._containsPoint === !0;
	}
}, Sy = class e extends vy {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._rectEnv = null, this._rectIntersector = null, this._hasIntersection = !1, this._p0 = new U(), this._p1 = new U();
		let e = arguments[0];
		this._rectEnv = e.getEnvelopeInternal(), this._rectIntersector = new _y(this._rectEnv);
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
		let n = X_.getLines(e);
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
}, Cy = class e extends hy {
	constructor() {
		super(), e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		if (this._relate = null, arguments.length === 2) {
			let e = arguments[0], t = arguments[1];
			hy.constructor_.call(this, e, t), this._relate = new my(this._arg);
		} else if (arguments.length === 3) {
			let e = arguments[0], t = arguments[1], n = arguments[2];
			hy.constructor_.call(this, e, t, n), this._relate = new my(this._arg);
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
		if (t.isRectangle()) return yy.intersects(t, n);
		if (n.isRectangle()) return yy.intersects(n, t);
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
		return n.getDimension() === 2 && t.getDimension() < 2 || n.getDimension() === 1 && t.getDimension() < 1 && n.getLength() > 0 || !t.getEnvelopeInternal().contains(n.getEnvelopeInternal()) ? !1 : t.isRectangle() ? gy.contains(t, n) : new e(t, n).getIntersectionMatrix().isContains();
	}
	getIntersectionMatrix() {
		return this._relate.computeIM();
	}
}, wy = class e {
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
		if (e instanceof y_) this.processPolygon(e);
		else if (e instanceof t_) {
			let t = e;
			for (let e = 0; e < t.getNumGeometries(); e++) this.process(t.getGeometryN(e));
		}
	}
	getInteriorPoint() {
		return this._interiorPoint;
	}
	processPolygon(e) {
		let t = new Ty(e);
		t.process();
		let n = t.getWidth();
		n > this._maxWidth && (this._maxWidth = n, this._interiorPoint = t.getInteriorPoint());
	}
}, Ty = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._polygon = null, this._interiorPointY = null, this._interiorSectionWidth = 0, this._interiorPoint = null;
		let e = arguments[0];
		this._polygon = e, this._interiorPointY = Dy.getScanLineY(e);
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
		fg.isTrue(e.size() % 2 == 0, "Interior Point robustness failure: odd number of scanline crossings"), e.sort(new Ey());
		for (let t = 0; t < e.size(); t += 2) {
			let n = e.get(t), r = e.get(t + 1), i = r - n;
			if (i > this._interiorSectionWidth) {
				this._interiorSectionWidth = i;
				let e = wy.avg(n, r);
				this._interiorPoint = new U(e, this._interiorPointY);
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
		this._interiorPoint = new U(this._polygon.getCoordinate());
		let e = new Tg();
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
}, Ey = class {
	compare(e, t) {
		return e < t ? -1 : +(e > t);
	}
	get interfaces_() {
		return [mg];
	}
};
Ty.DoubleComparator = Ey;
var Dy = class e {
	constructor() {
		e.constructor_.apply(this, arguments);
	}
	static constructor_() {
		this._poly = null, this._centreY = null, this._hiY = H.MAX_VALUE, this._loY = -H.MAX_VALUE;
		let e = arguments[0];
		this._poly = e, this._hiY = e.getEnvelopeInternal().getMaxY(), this._loY = e.getEnvelopeInternal().getMinY(), this._centreY = wy.avg(this._loY, this._hiY);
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
		return wy.avg(this._hiY, this._loY);
	}
	updateInterval(e) {
		e <= this._centreY ? e > this._loY && (this._loY = e) : e > this._centreY && e < this._hiY && (this._hiY = e);
	}
};
wy.InteriorPointPolygon = Ty, wy.ScanLineYOrdinateFinder = Dy;
// src/core/map/spatial.ts
var Oy = new E_(new x_()), ky = (e) => Oy.read(e), Ay = /* @__PURE__ */ new WeakMap(), jy = (e, t) => {
	let n = Ay.get(e);
	return n || (n = ky(t), Ay.set(e, n)), n;
}, My = (e, t) => {
	try {
		return Cy.relate(e, t);
	} catch {
		return null;
	}
}, Ny = (e, t) => My(e, t)?.isCovers() ?? !1, Py = (e, t) => gv.distance(e, t), Fy = (e, t) => ky({
	type: "Point",
	coordinates: [e, t]
});
function Iy(e) {
	return { lines: e.map((e) => {
		if (e.points.length < 2) return null;
		let t = jy(e.points, {
			type: "LineString",
			coordinates: e.points
		});
		return {
			g: t,
			env: t.getEnvelopeInternal()
		};
	}) };
}
function Ly(e, t, n, r) {
	if (!(r > 0)) return [];
	let i = Fy(t, n), a = [];
	return e.lines.forEach((e, o) => {
		if (!e || Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) > r) return;
		let [s] = gv.nearestPoints(e.g, i), c = s ? Math.hypot(s.x - t, s.y - n) : Infinity;
		c <= r && a.push({
			index: o,
			x: s.x,
			y: s.y,
			distance: c
		});
	}), a.sort((e, t) => e.distance - t.distance);
}
function Ry(e) {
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
		let t = e.geometries.map(Ry).filter((e) => !!e).flatMap((e) => e.type === "Polygon" ? [e.coordinates] : e.coordinates);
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
function zy(e, t) {
	return e.type === "Polygon" ? {
		type: "Polygon",
		coordinates: e.coordinates.map((e) => e.map(t))
	} : {
		type: "MultiPolygon",
		coordinates: e.coordinates.map((e) => e.map((e) => e.map(t)))
	};
}
function By(e, t, n) {
	return e.at ??= new $v(e.g), e.at.locate(new U(t, n)) !== J.EXTERIOR;
}
var Vy = /* @__PURE__ */ new WeakMap();
function Hy(e) {
	let t = Vy.get(e);
	if (t) return t;
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let t of e) {
		let e = Ry(t.geometry);
		if (!e || n.has(t.key)) continue;
		let i;
		try {
			if (i = t.geometry ? jy(t.geometry, e) : ky(e), i.isEmpty()) continue;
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
	return Vy.set(e, i), i;
}
function Uy(e, t, n) {
	if (Wy?.ix === e && Wy.x === t && Wy.y === n) return Wy.out;
	let r = [...e.shapes.values()].filter((e) => e.env.covers(t, n) && By(e, t, n)).sort((e, t) => e.area - t.area).map((e) => e.a);
	return Wy = {
		ix: e,
		x: t,
		y: n,
		out: r
	}, r;
}
var Wy = null;
function Gy(e, t, n, r) {
	if (!t) return [];
	let i = Uy(e, n, r), a = [], o = /* @__PURE__ */ new Set(), s = t;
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
var Ky = 40;
function qy(e) {
	let t = e.env.getMinX(), n = e.env.getMinY(), r = e.env.getMaxX() - t, i = e.env.getMaxY() - n, a = [];
	for (let o = 10; o <= 160; o *= 2) {
		a = [];
		for (let s = 0; s < o; s++) for (let c = 0; c < o; c++) {
			let l = t + (s + .5) / o * r, u = n + (c + .5) / o * i;
			By(e, l, u) && a.push([l, u]);
		}
		if (a.length >= Ky) return a;
	}
	if (a.length) return a;
	let o = wy.getInteriorPoint(e.g);
	return o ? [[o.x, o.y]] : [];
}
var Jy = .9;
function Yy(e, t) {
	let n = [];
	for (let r = e.shapes.get(t)?.a.parent; r && e.shapes.has(r) && !n.includes(r); r = e.shapes.get(r)?.a.parent) n.push(r);
	return n.includes(t) ? [] : n;
}
function Xy(e, t) {
	let n = e.above.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = null, a = Yy(e, t);
	if (a.length) i = a[0];
	else if (r) {
		let n = [...e.shapes.values()].filter((n) => n.area > r.area && $y(n, r) && !Yy(e, n.a.key).includes(t)).sort((e, t) => e.area - t.area), a = n.length ? qy(r) : [], o = a.length - Math.ceil(a.length * Jy);
		a.length && (i = n.find((e) => {
			let t = 0;
			for (let [n, r] of a) if (!By(e, n, r) && ++t > o) return !1;
			return !0;
		})?.a.key ?? null);
	}
	return e.above.set(t, i), i;
}
function Zy(e, t) {
	let n = [];
	for (let r = t; r && !n.includes(r); r = Xy(e, r)) n.unshift(r);
	return n;
}
function Qy(e, t, n) {
	let r = [];
	for (let i of Uy(e, t, n)) {
		let t = Zy(e, i.key);
		t.length > r.length && (r = t);
	}
	return r;
}
var $y = (e, t) => e.env.getMinX() <= t.env.getMaxX() && e.env.getMaxX() >= t.env.getMinX() && e.env.getMinY() <= t.env.getMaxY() && e.env.getMaxY() >= t.env.getMinY();
function eb(e, t) {
	let n = e.covering.get(t);
	if (n !== void 0) return n;
	let r = e.shapes.get(t), i = r.a.parent && r.a.parent !== t && e.shapes.has(r.a.parent) ? r.a.parent : [...e.shapes.values()].filter((e) => e.area > r.area && e.env.covers(r.env)).sort((e, t) => e.area - t.area).find((e) => Ny(e.g, r.g))?.a.key ?? null;
	return e.covering.set(t, i), i;
}
var tb = (e, t) => {
	let n = [];
	for (let r = t; r && !n.includes(r); r = eb(e, r)) n.push(r);
	return n;
}, nb = (e, t) => My(e, t)?.matches("F***1****") ?? !1;
function rb(e, t, n, r) {
	let i = e.shapes.get(t);
	if (!i) return null;
	let [a] = gv.nearestPoints(i.g.getBoundary(), Fy(n, r));
	return a ? {
		x: a.x,
		y: a.y,
		distance: Math.hypot(a.x - n, a.y - r)
	} : null;
}
function ib(e, t, n, r, i) {
	let a = Uy(e, t, n)[0] ?? i, o = a ? tb(e, a.key).map((t) => e.shapes.get(t).a) : [], s = new Set(o.map((e) => e.key)), c = o.map((t) => {
		if (!e.borders.has(t.key)) {
			let n = tb(e, t.key).length, r = e.shapes.get(t.key);
			e.borders.set(t.key, [...e.shapes.values()].filter((t) => t !== r && $y(t, r) && nb(r.g, t.g) && tb(e, t.a.key).length === n).map((e) => e.a.key));
		}
		let n = e.borders.get(t.key).filter((e) => !s.has(e)).map((t) => e.shapes.get(t).a);
		for (let e of n) s.add(e.key);
		return {
			area: t,
			neighbors: n
		};
	}), l = Fy(t, n), u = [...e.shapes.values()].filter((e) => !s.has(e.a.key) && Math.hypot(Math.max(e.env.getMinX() - t, 0, t - e.env.getMaxX()), Math.max(e.env.getMinY() - n, 0, n - e.env.getMaxY())) <= r && Py(e.g, l) <= r).map((e) => e.a), d, f = Infinity;
	for (let r of [...c.flatMap((e) => e.neighbors), ...u]) {
		let i = rb(e, r.key, t, n)?.distance ?? Infinity;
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
var ab = {
	sm: 16,
	md: 20,
	lg: 28
}, ob = (e, t) => ab[e?.pointSize ?? (t === "origin" ? "md" : "sm")], sb = (e) => e / 2, cb = {
	min: 1,
	max: 4
}, lb = /^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/, ub = /^https?:\/\/[^\s]+$/i, db = [
	"local",
	"online",
	"library",
	"builtin"
], fb = (e, t = 300) => typeof e == "string" && e.length <= t ? e : void 0, pb = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function mb(e) {
	if (!pb(e)) return;
	let t = fb(e.src, 2e3);
	if (!t || !(lb.test(t) || ub.test(t) && !/^https?:\/\/[^/]*@/i.test(t))) return;
	let n = { src: t };
	if (typeof e.copy == "string" && lb.test(e.copy) && (n.copy = e.copy), pb(e.origin) && db.includes(e.origin.kind)) {
		let t = e.origin;
		n.origin = {
			kind: t.kind,
			...gb(t, [
				"card",
				"label",
				"set",
				"prop",
				"entry",
				"pack",
				"id",
				"role"
			])
		}, typeof t.href == "string" ? n.origin.href = fb(t.href, 600) ?? "" : pb(t.href) && (n.origin.href = gb(t.href, [
			"type",
			"path",
			"url"
		])), Array.isArray(t.candidates) && (n.origin.candidates = t.candidates.filter((e) => typeof e == "string" && ub.test(e) && !/^https?:\/\/[^/]*@/i.test(e)).slice(0, 8));
	}
	if (pb(e.view) && [
		e.view.x,
		e.view.y,
		e.view.scale
	].every((e) => typeof e == "number" && Number.isFinite(e))) {
		let t = e.view;
		n.view = {
			x: hb(t.x, -1, 1),
			y: hb(t.y, -1, 1),
			scale: hb(t.scale, cb.min, cb.max)
		};
	}
	return typeof e.tint == "boolean" && (n.tint = e.tint), n;
}
var hb = (e, t, n) => Math.min(n, Math.max(t, e));
function gb(e, t) {
	let n = {};
	for (let r of t) {
		let t = fb(e[r]);
		t && (n[r] = t);
	}
	return n;
}
// src/core/map/icon-resolve.ts
var _b = (e) => e.geometry?.type === "Point" || e.geometry?.type === "MultiPoint", vb = (e) => yb(e.split(/[\\/]/).pop() ?? e);
function yb(e) {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}
var bb = (e, t) => [...e ? e.split("/") : [], ...t.split("/")].reduce((e, t) => t === ".." ? e.slice(0, -1) : t === "." || t === "" ? e : [...e, t], []).join("/");
function xb(e, t, n) {
	let r = vb(t), i = {
		ok: !1,
		href: t
	};
	if (/^https?:\/\//i.test(t)) {
		let e = mb({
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
	let a = yb(t), o = bb(e.dir, a).toLowerCase(), s = e.files.find((e) => e.path.toLowerCase() === o);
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
		let t = n ?? bb(e.packDir ?? "", a);
		return {
			ok: !0,
			icon: {
				src: Zf(e.pack, t),
				origin: {
					kind: "local",
					label: r
				}
			}
		};
	}
	return i;
}
var Sb = (e, t) => t.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, e);
function Cb(e, t) {
	let n = e.meta?.icons;
	if (!n) return null;
	let r = e.fields.icon;
	if (r === "") return null;
	if (r) {
		let e = t.properties[r];
		return typeof e == "string" && e.trim() ? xb(n, e.trim()) : null;
	}
	let i = n.inline?.[t.id], a = typeof t.properties.styleUrl == "string" ? t.properties.styleUrl.replace(/^#/, "") : "", o = i ?? (a ? n.styles?.[a] : void 0);
	if (o) {
		let e = xb(n, o.href, o.pack);
		return e.ok ? {
			...e,
			...o.scale ? { scale: o.scale } : {}
		} : e;
	}
	if (n.path) {
		let e = Sb(t.properties, n.path);
		return typeof e == "string" && e ? xb(n, e) : null;
	}
	return null;
}
var wb = (e, t) => {
	let n = e.style.categoryIcons, r = [];
	if (n) for (let i = eg(e, t); i; i = i.parent) {
		let e = mb(n[i.id]);
		e && r.push({
			icon: e,
			category: ng(i)
		});
	}
	return r;
};
function Tb(e, t) {
	if (!_b(t)) return null;
	let n = Kb(t.properties[zb]);
	if (n?.noIcon) return null;
	if (n?.icon) return {
		icon: n.icon,
		level: "point"
	};
	let r = wb(e, t)[0];
	if (r) return {
		icon: r.icon,
		level: "category",
		category: r.category
	};
	let i = Cb(e, t);
	if (i?.ok) return {
		icon: i.icon,
		level: "origin"
	};
	let a = mb(e.style.defaultIcon);
	return a ? {
		icon: a,
		level: "layer"
	} : null;
}
function Eb(e, t) {
	if (!_b(t)) return [];
	let n = [], r = Kb(t.properties[zb]);
	r?.icon && n.push(r.icon), n.push(...wb(e, t).map((e) => e.icon));
	let i = Cb(e, t);
	i?.ok && n.push(i.icon);
	let a = mb(e.style.defaultIcon);
	return a && n.push(a), n;
}
function Db(e) {
	let t = [];
	for (let n of Object.values(e.style.categoryIcons ?? {})) {
		let e = mb(n);
		e && t.push(e);
	}
	let n = mb(e.style.defaultIcon);
	return n && t.push(n), t;
}
function Ob(e) {
	let t = [];
	for (let n of e.features) {
		if (!_b(n)) continue;
		let r = Cb(e, n);
		r && !r.ok && t.push({
			id: n.id,
			href: r.href
		});
	}
	return t;
}
var kb = (e, t) => bb(e, yb(t));
function Ab(e, t) {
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
var jb = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i;
function Mb(e) {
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
			let i = yb(r.split("/").pop() ?? r);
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
		for (let t of e.files) jb.test(t.path) && s(t.asset, t.path);
		if (e.pack) for (let t of e.packNames ?? []) s(Zf(e.pack, t), t);
	}
	return t;
}
// src/core/map/layer-draw.ts
var Nb = (e, t) => `${e}/${t}`;
function Pb(e, t) {
	let n = t.indexOf("/");
	if (n < 0) return null;
	let r = e.find((e) => e.id === t.slice(0, n)), i = r?.features.find((e) => e.id === t.slice(n + 1));
	return r && i ? {
		layer: r,
		feature: i
	} : null;
}
var Fb = (e, t) => t ? `${e}|${t}` : e, Ib = (e, t) => Fb(e, `${t?.id ?? ""}${qh}`);
function Lb(e, t, n) {
	if (!e.size) return !1;
	if (e.has(t.id)) return !0;
	let r = eg(t, n);
	if (e.has(Ib(t.id, r))) return !0;
	for (let n = r; n; n = n.parent) if (e.has(Fb(t.id, n.id))) return !0;
	return !1;
}
var Rb = (e, t, n) => e.size > 0 && (e.has(Nb(t.id, n.id)) || Lb(e, t, n)), zb = "_style", Bb = [
	"sm",
	"md",
	"lg"
], Vb = [
	"sm",
	"md",
	"lg"
], Hb = ["solid", "dashed"], Ub = [
	0,
	.15,
	.3,
	.5
], Wb = [
	"solid",
	"dashed",
	"none"
], Gb = (e, t) => e.find((e) => e === t);
function Kb(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return;
	let t = e, n = {};
	typeof t.color == "string" && /^#[0-9a-f]{3,8}$/i.test(t.color) && (n.color = t.color);
	let r = Gb(Bb, t.pointSize);
	r && (n.pointSize = r);
	let i = Gb(Vb, t.strokeWidth);
	i && (n.strokeWidth = i);
	let a = Gb(Hb, t.strokeStyle);
	a && (n.strokeStyle = a);
	let o = Gb(Ub, t.fillOpacity);
	o !== void 0 && (n.fillOpacity = o);
	let s = Gb(Wb, t.borderStyle);
	s && (n.borderStyle = s);
	let c = mb(t.icon);
	return c ? n.icon = c : t.icon && typeof t.icon == "object" && t.icon.none === !0 && (n.noIcon = !0), Object.keys(n).length ? n : void 0;
}
function qb(e, t) {
	let n = {
		...e && typeof e == "object" && !Array.isArray(e) ? e : {},
		...t
	};
	for (let e of Object.keys(n)) n[e] === void 0 && delete n[e];
	return Object.keys(n).length ? n : void 0;
}
function Jb(e, t, n) {
	let r = eg(e, t);
	return {
		color: r?.color ?? n,
		name: r?.color && ng(r) || e.name
	};
}
var Yb = (e, t, n) => Kb(t.properties._style)?.color ?? Jb(e, t, n).color;
function Xb(e) {
	if (!e || typeof e != "object") return null;
	let t = e;
	return typeof t.size == "number" && t.size > 0 ? {
		size: t.size,
		color: typeof t.color == "string" && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : null
	} : null;
}
var Zb = (e) => e.type === "GeometryCollection" ? e.geometries.flatMap(Zb) : [e];
function Qb(e, t) {
	let n = {
		regions: [],
		streets: [],
		markers: []
	};
	for (let { layer: r, toPx: i } of e) {
		if (t.has(r.id)) continue;
		let e = typeof r.style.opacity == "number" ? Math.min(1, Math.max(.05, r.style.opacity)) : 1, a = typeof r.style.color == "string" ? r.style.color : "", o = (e) => i(e[0], e[1]), s = !!r.meta?.paintedByBase;
		for (let c of r.features) {
			if (Rb(t, r, c) || !c.geometry) continue;
			let l = Nb(r.id, c.id), u = mx(r, c), d = Kb(c.properties[zb]), f = eg(r, c), p = !d?.color && f?.color ? {
				...d,
				color: f.color
			} : d, m = {
				...p ? { style: p } : {},
				...s ? {
					ghost: !0,
					...c.properties._drawnName === !0 ? { drawnName: !0 } : {}
				} : {}
			}, h = c.area ? Ry(c.area) : null;
			h && n.regions.push({
				own: !0,
				key: l,
				layerId: r.id,
				id: c.id,
				name: u,
				named: ux(r, c) !== null,
				polygons: (h.type === "Polygon" ? [h.coordinates[0] ?? []] : h.coordinates.map((e) => e[0] ?? [])).map((e) => e.map(o)),
				geometry: zy(h, (e) => o(e)),
				color: a,
				opacity: e,
				...p ? { style: p } : {}
			});
			for (let t of Zb(c.geometry)) {
				let s = Ry(t), d = Xb(c.properties._text), p = d ? { text: d } : {};
				if (s) {
					let t = s.type === "Polygon" ? [s.coordinates[0] ?? []] : s.coordinates.map((e) => e[0] ?? []), d = c.properties.labelX, f = c.properties.labelY, h = typeof d == "number" && typeof f == "number" ? i(d, f) : null, g = hx(r, c);
					n.regions.push({
						key: l,
						layerId: r.id,
						id: c.id,
						name: u,
						named: ux(r, c) !== null,
						...g ? { parentId: g } : {},
						polygons: t.map((e) => e.map(o)),
						geometry: zy(s, (e) => o(e)),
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
					let i = t.type === "LineString" ? [t.coordinates] : t.coordinates, a = gx(r, c) ?? void 0;
					i.forEach((t, s) => n.streets.push({
						key: l,
						layerId: r.id,
						id: i.length > 1 ? `${c.id}#${s}` : c.id,
						name: ux(r, c) ?? "",
						...a ? { type: a } : {},
						points: t.map(o),
						river: r.kind === "river",
						opacity: e,
						...m,
						...p
					}));
				} else if (t.type === "Point" || t.type === "MultiPoint") {
					let i = t.type === "Point" ? [t.coordinates] : t.coordinates, a = Tb(r, c), s = a ? {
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
							named: ux(r, c) !== null,
							categoryId: gx(r, c) ?? "",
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
var $b = [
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
], ex = (e) => $b.find((t) => t.kind === e)?.label ?? e, tx = {
	kind: "feature",
	label: "要素",
	icon: "stack"
}, nx = (e) => e.kind ?? tx.kind, rx = E({
	type: b("Feature"),
	id: te([g(), w()]).optional(),
	geometry: E({ type: g() }).nullable(),
	properties: x(g(), ne()).nullable()
}), ix = E({
	id: g().min(1),
	scene: g().min(1),
	level: g().optional(),
	name: g(),
	kind: v([
		"region",
		"road",
		"river",
		"terrain",
		"place",
		"custom"
	]),
	data: E({
		type: b("FeatureCollection"),
		features: C(ne())
	}),
	space: v(["px", "lnglat"]).optional(),
	fields: E({
		name: g().optional(),
		parent: g().optional(),
		category: g().optional(),
		icon: g().optional()
	}).optional(),
	style: x(g(), ne()).optional(),
	source: E({
		kind: g(),
		key: g(),
		label: g().optional(),
		url: g().optional()
	}).optional()
}), X = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function ax(e) {
	let t = X(e) && Array.isArray(e.layers) ? e.layers : [], n = [], r = [];
	return t.forEach((e, t) => {
		if (X(e) && e.kind === "raster") return;
		let i = ix.safeParse(e);
		if (!i.success) {
			r.push(`map.layers.${t}`);
			return;
		}
		let a = i.data, o = [];
		a.data.features.forEach((e, t) => {
			let n = rx.safeParse(e);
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
var ox = (e, t, n) => e.filter((e) => e.scene === t && (!e.level || e.level === n)).map((e) => n && e.features.some((e) => e.levels?.length) ? {
	...e,
	features: e.features.filter((e) => !e.levels?.length || e.levels.includes(n))
} : e), sx = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null, cx = (e) => !e.fields.name && e.features.some((e) => Object.prototype.hasOwnProperty.call(e.properties, "name")), lx = (e, t) => e.origin?.type === "source" ? e.fields.name ? sx(t.properties[e.fields.name]) : null : sx(t.properties[e.fields.name ?? "name"]) ?? sx(t.properties.name), ux = (e, t) => {
	let n = lx(e, t);
	return n === null ? null : ve(n);
}, dx = {
	Point: "地点",
	MultiPoint: "地点",
	LineString: "线",
	MultiLineString: "线",
	Polygon: "区域",
	MultiPolygon: "区域"
}, fx = (e, t) => e.meta?.noSection?.has(t.id) && typeof t.properties.area == "string" ? `区块 ${t.properties.area}（书里没有这一节）` : `${tg(eg(e, t)).filter((e) => !Zh(e)).at(-1)?.name ?? dx[t.geometry?.type ?? ""] ?? "对象"}（未命名）`, px = (e, t) => ng(eg(e, t)), mx = (e, t) => ux(e, t) ?? fx(e, t), hx = (e, t) => e.fields.parent ? sx(t.properties[e.fields.parent]) : null, gx = (e, t) => e.fields.category ? sx(t.properties[e.fields.category]) : null, _x = (e) => Array.isArray(e.properties.to) ? e.properties.to.filter((e) => typeof e == "string" && !!e) : [];
function vx(e, t) {
	return t ? e.style.categories?.find((e) => e.id === t)?.name ?? t : null;
}
function yx(e, t = []) {
	if (!e.fields.category) return [];
	let n = /* @__PURE__ */ new Map();
	for (let t of [...e.style.categories ?? []].sort((e, t) => (e.order ?? 0) - (t.order ?? 0))) n.set(t.id, 0);
	for (let t of e.features) {
		let r = gx(e, t);
		r && n.set(r, (n.get(r) ?? 0) + 1);
	}
	let r = [...n].map(([t, n]) => ({
		value: t,
		name: vx(e, t) ?? t,
		count: n
	})), i = new Set(r.flatMap((e) => [e.value, e.name]));
	return [...r, ...t.filter((e) => !i.has(e)).map((e) => ({
		value: e,
		name: e,
		count: 0,
		common: !0
	}))];
}
function bx(e, t) {
	let n = e.fields.category, r = e.style.categories ?? [], i = r.some((e) => e.id === t) || n && e.features.some((n) => gx(e, n) === t) ? t : r.find((e) => e.name === t)?.id ?? t;
	return (n ? e.features.find((t) => gx(e, t) === i)?.properties[n] : void 0) ?? i;
}
function xx(e) {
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
	let i = Cx([e]);
	return i ? {
		x: (i.minX + i.maxX) / 2,
		y: (i.minY + i.maxY) / 2
	} : null;
}
function Sx(e, t) {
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
		case "GeometryCollection": e.geometries.forEach((e) => Sx(e, t));
	}
}
function Cx(e) {
	let t = Infinity, n = Infinity, r = -Infinity, i = -Infinity;
	for (let a of e) Sx(a.geometry, (e) => {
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
function wx(e, t) {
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
			geometries: e.geometries.map((e) => wx(e, t))
		};
	}
}
var Tx = /* @__PURE__ */ new WeakMap();
function Ex(e) {
	let t = Tx.get(e);
	return t || (t = e.features.map((t) => {
		let n = hx(e, t);
		return {
			key: `${e.id}/${t.id}`,
			name: mx(e, t),
			...n ? { parent: `${e.id}/${n}` } : {},
			geometry: t.geometry
		};
	}), Tx.set(e, t)), t;
}
var Dx = 10, Ox = (e) => !!e && (e.type === "Polygon" || e.type === "MultiPolygon" || e.type === "GeometryCollection" && e.geometries.some(Ox)), kx = (e) => e.some((e) => Ox(e.geometry)), Ax = /* @__PURE__ */ new WeakMap();
function jx(e) {
	let t = Ax.get(e);
	if (t === void 0) {
		let n = e.features.flatMap((t) => {
			let n = Ox(t.geometry) ? ux(e, t)?.trim() : "";
			return n ? [{
				f: t,
				name: n
			}] : [];
		}), r = /* @__PURE__ */ new Map();
		for (let { name: e } of n) r.set(e, (r.get(e) ?? 0) + 1);
		let i = n.filter((e) => r.get(e.name) <= Dx).map((e) => e.f);
		t = i.length ? i.length === e.features.length ? e : {
			...e,
			features: i
		} : null, Ax.set(e, t);
	}
	return t;
}
var Mx = /* @__PURE__ */ new WeakMap();
function Nx(e) {
	let t = Mx.get(e);
	return t || (t = Hy(e.flatMap(Ex)), Mx.set(e, t)), t;
}
function Px(e, t) {
	let n = Nx(e);
	return Gy(n, Uy(n, t.x, t.y)[0], t.x, t.y).map((e) => e.name);
}
function Fx(e) {
	return X(e) && Array.isArray(e.layers) ? e.layers : [];
}
var Ix = (e, t) => ({
	...X(e) ? e : {},
	layers: t
}), Lx = (e) => X(e) && typeof e.id == "string" ? e.id : null;
function Rx(e, t) {
	let n = [...Fx(e)];
	for (let e of t) {
		let t = {
			...e,
			space: e.space ?? "px",
			fields: e.fields ?? {}
		}, r = n.findIndex((t) => Lx(t) === e.id);
		r >= 0 ? n[r] = t : n.push(t);
	}
	return Ix(e, n);
}
var zx = (e, t) => Ix(e, Fx(e).filter((e) => Lx(e) !== t));
function Bx(e, t, n) {
	return Ix(e, Fx(e).map((e) => {
		if (Lx(e) !== t || !X(e)) return e;
		let r = { ...e };
		return n.name !== void 0 && (r.name = n.name), n.style !== void 0 && (r.style = n.style), n.level !== void 0 && (n.level === null ? delete r.level : r.level = n.level), r;
	}));
}
var Vx = (e, t) => X(e) && (typeof e.id == "string" || typeof e.id == "number") ? String(e.id) : `#${t}`;
function Hx(e, t, n) {
	let r = !1, i = Ix(e, Fx(e).map((e) => Lx(e) !== t || !X(e) || !X(e.data) || !Array.isArray(e.data.features) ? e : (r = !0, {
		...e,
		data: {
			...e.data,
			features: n(e.data.features)
		}
	})));
	if (!r) throw Error(`找不到图层：${t}`);
	return i;
}
function Ux(e, t, n, r) {
	let i = new Set(n);
	return Hx(e, t, (e) => e.map((e, t) => {
		if (!i.has(Vx(e, t)) || !X(e)) return e;
		let n = { ...X(e.properties) ? e.properties : {} };
		for (let [e, t] of Object.entries(r)) t === void 0 ? delete n[e] : n[e] = t;
		return {
			...e,
			properties: n
		};
	}));
}
var Wx = "trpg-assistant";
function Gx(e) {
	let t = e.properties[Wx];
	return X(t) && X(t.origin) && typeof t.origin.type == "string" ? t.origin : null;
}
var Kx = (e, t, n) => Hx(e, t, (e) => [...e, ...n.map((e) => structuredClone(e))]);
function qx(e, t, n, r, i) {
	return Hx(e, t, (e) => e.map((e, t) => {
		if (Vx(e, t) !== n || !X(e)) return e;
		let a = { ...X(e.properties) ? e.properties : {} }, o = X(a["trpg-assistant"]) ? { ...a[Wx] } : {};
		return i && !X(o.origin) && X(e.geometry) && (o.origin = structuredClone(e.geometry), a[Wx] = o), {
			...e,
			geometry: nS(X(e.geometry) ? e.geometry : null, structuredClone(r)),
			properties: a
		};
	}));
}
function Jx(e, t, n) {
	return Hx(e, t, (e) => e.map((e, t) => {
		if (Vx(e, t) !== n || !X(e) || !X(e.properties)) return e;
		let r = e.properties[Wx];
		if (!X(r) || !X(r.origin)) return e;
		let { origin: i, ...a } = r, o = { ...e.properties };
		return Object.keys(a).length ? o[Wx] = a : delete o[Wx], {
			...e,
			geometry: i,
			properties: o
		};
	}));
}
function Yx(e, t, n) {
	let r = Fx(e).find((e) => Lx(e) === t);
	if (!X(r) || !X(r.data) || !Array.isArray(r.data.features)) return null;
	let i = r.data.features.findIndex((e, t) => Vx(e, t) === n);
	return i >= 0 && X(r.data.features[i]) ? structuredClone(r.data.features[i]) : null;
}
var Xx = (e, t, n) => (Fx(e).find((e) => Lx(e) === t)?.data?.features ?? []).findIndex((e, t) => Vx(e, t) === n);
function Zx(e, t, n, r, i) {
	return Hx(e, t, (e) => {
		let t = e.findIndex((e, t) => Vx(e, t) === n), a = [...e];
		return r === null ? t >= 0 && a.splice(t, 1) : t >= 0 ? a[t] = structuredClone(r) : a.splice(i ?? a.length, 0, structuredClone(r)), a;
	});
}
var Qx = (e, t, n) => {
	let r = new Set(n);
	return Hx(e, t, (e) => e.filter((e, t) => !r.has(Vx(e, t))));
};
function $x(e, t, n, r) {
	if (!Number.isFinite(n) || !Number.isFinite(r) || n === 1 && r === 1) return Ix(e, Fx(e));
	let i = (e) => [
		e[0] * n,
		e[1] * r,
		...e.slice(2)
	];
	return Ix(e, Fx(e).map((e) => !X(e) || e.scene !== t || (e.space ?? "px") !== "px" || !X(e.data) || !Array.isArray(e.data.features) ? e : {
		...e,
		data: {
			...e.data,
			features: e.data.features.map((e) => {
				if (!X(e)) return e;
				let t = X(e.properties) ? { ...e.properties } : e.properties;
				return X(t) && typeof t.labelX == "number" && typeof t.labelY == "number" && (t.labelX *= n, t.labelY *= r), {
					...e,
					geometry: wx(e.geometry, i),
					properties: t
				};
			})
		}
	}));
}
function eS(e, t) {
	let n = Fx(e).find((e) => Lx(e) === t);
	return X(n) && X(n.data) ? structuredClone(n.data) : null;
}
function tS(e) {
	if (!e) return "";
	let t = (e) => Array.isArray(e) ? typeof e[0] == "number" ? 0 : e.map(t) : 0, n = (e) => e.type === "GeometryCollection" ? e.geometries.map(n) : [e.type, t(e.coordinates)];
	return JSON.stringify(n(e));
}
function nS(e, t) {
	let n = [];
	if (Sx(e, (e) => n.push(e)), !n.some((e) => e.length > 2)) return t;
	let r = new Map(n.filter((e) => e.length > 2).map((e) => [`${e[0]},${e[1]}`, e.slice(2)])), i = tS(e) === tS(t), a = 0;
	return wx(t, (e) => {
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
function rS(e, t) {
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
			geometry: wx(e.geometry, n),
			properties: r(e.properties)
		}))
	};
}
// src/core/map/relations.ts
var iS = {
	places: "relatedPlaces",
	links: "links",
	lib: "libRefs"
}, aS = (e) => Array.isArray(e) ? [...new Set(e.filter((e) => typeof e == "string" && !!e))] : [];
function oS(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of JSON.stringify(e ?? null).matchAll(/\{@area [^|}]*\|([^|}]+)\}/g)) t.add(n[1]);
	for (let n of Ke(e)) {
		let e = fe(n.target);
		e && t.add(e);
	}
	return [...t];
}
function sS(e, t, n) {
	let r = Nx(e);
	return n && r.shapes.has(n) ? Zy(r, n).slice(0, -1) : Qy(r, t.x, t.y);
}
// src/core/map/versions.ts
var cS = (e) => !!e && typeof e == "object" && !Array.isArray(e), lS = (e) => typeof e == "string" && e.length > 0;
function uS(e) {
	let t = u(e).versions;
	if (!Array.isArray(t) || !t.length || t.length < 2 && !(cS(t[0]) && cS(t[0].environment))) return [];
	let n = [], r = /* @__PURE__ */ new Set();
	for (let [i, a] of t.entries()) {
		if (!cS(a) || !lS(a.id) || typeof a.name != "string" || r.has(a.id)) return [];
		r.add(a.id);
		let t = cS(a.environment) ? { environment: a.environment } : {};
		if (i === 0) n.push({
			id: a.id,
			name: a.name,
			src: s(e),
			player: h(e),
			first: !0,
			...t
		});
		else if (lS(a.src)) n.push({
			id: a.id,
			name: a.name,
			src: a.src,
			player: lS(a.playerImage) ? a.playerImage : null,
			first: !1,
			...t
		});
		else return [];
	}
	return n;
}
function dS(e) {
	let t = uS(e);
	if (!t.length) return null;
	let n = u(e).version;
	return t.find((e) => e.id === n) ?? t[0];
}
var fS = (e) => {
	let t = dS(e);
	return t ? t.src : s(e);
}, pS = (e) => {
	let t = dS(e);
	return t ? t.player : h(e);
};
function mS(e) {
	return cS(u(e).tiles) ? "这一层的底图是瓦片服务，不能加版本" : s(e) ? null : "这一层还没有底图，先放一张底图";
}
function hS(e, t) {
	let n = e.replace(/^.*[\\/]/, "").replace(/\.[A-Za-z0-9]{1,5}$/, "").split(/[\s_\-.]+/).filter(Boolean).at(-1) ?? "";
	return n && !/^\d+$/.test(n) ? n : `版本 ${t}`;
}
function gS(e, t, n) {
	let r = t.trim().toLowerCase();
	return uS(e).some((e) => e.id !== n && e.name.trim().toLowerCase() === r);
}
var _S = (e, t) => {
	let n = cS(e.flags) ? e.flags : {}, r = { ...cS(n["trpg-assistant"]) ? n[O] : {} };
	for (let [e, n] of Object.entries(t)) n === void 0 ? delete r[e] : r[e] = n;
	return {
		...e,
		flags: {
			...n,
			[O]: r
		}
	};
}, vS = (e) => Array.isArray(u(e).versions) ? u(e).versions.filter(cS) : [], yS = (e, t, n) => t.trim() ? gS(e, t, n) ? `${e.name} 已有版本「${t.trim()}」` : null : "名字不能为空";
function bS(e, t) {
	let n = e, r = mS(n);
	if (r) throw Error(r);
	let i = uS(n), a = t.name.trim(), o = yS(n, a) ?? (!i.length && a.toLowerCase() === (t.firstName ?? "版本 1").trim().toLowerCase() ? `${n.name} 已有版本「${a}」` : null);
	if (o) throw Error(o);
	let s = t.id && !i.some((e) => e.id === t.id) ? t.id : op(), c = i.length ? vS(n) : [{
		id: op(),
		name: (t.firstName ?? "版本 1").trim() || "版本 1"
	}], l = {
		id: s,
		name: a,
		src: t.src,
		...t.playerImage ? { playerImage: t.playerImage } : {},
		...t.environment ? { environment: t.environment } : {}
	};
	return {
		level: _S(e, {
			versions: [...c, l],
			version: s
		}),
		id: s
	};
}
function xS(e, t, n) {
	let r = e;
	if (!uS(r).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	let i = yS(r, n, t);
	if (i) throw Error(i);
	return _S(e, { versions: vS(r).map((e) => e.id === t ? {
		...e,
		name: n.trim()
	} : e) });
}
function SS(e, t, n) {
	let r = e, i = uS(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	if (i.first) throw Error("第一个版本的底图请用「换底图」");
	return _S(e, { versions: vS(r).map((e) => e.id === t ? {
		...e,
		src: n
	} : e) });
}
function CS(e, t, n) {
	let r = e, i = uS(r).find((e) => e.id === t);
	if (!i) throw Error("这一层没有这个版本");
	return i.first ? _S(e, { playerImage: n ?? void 0 }) : _S(e, { versions: vS(r).map((e) => {
		if (e.id !== t) return e;
		let { playerImage: r, ...i } = e;
		return n ? {
			...i,
			playerImage: n
		} : i;
	}) });
}
function wS(e, t) {
	if (!uS(e).some((e) => e.id === t)) throw Error("这一层没有这个版本");
	return _S(e, { version: t });
}
function TS(e, t) {
	let n = e, r = uS(n), i = r.findIndex((e) => e.id === t);
	if (r.length < 2) throw Error("只有一个版本，不能删");
	if (i < 0) throw Error("这一层没有这个版本");
	let a = r[i], o = vS(n), s = dS(n), c = o.filter((e) => e.id !== t), l = s.id === t ? (r[i - 1] ?? r[i + 1]).id : s.id, u = e;
	if (a.first) {
		let { src: e, playerImage: t, ...n } = c[0];
		u = {
			...u,
			background: {
				...cS(u.background) ? u.background : {},
				src: e
			}
		}, u = _S(u, { playerImage: lS(t) ? t : void 0 }), c[0] = n;
	}
	return u = c.length >= 2 || cS(c[0]?.environment) ? _S(u, {
		versions: c,
		version: l
	}) : _S(u, {
		versions: void 0,
		version: void 0
	}), {
		level: u,
		removed: a,
		fileRefs: [a.src, a.player].filter(lS)
	};
}
// src/core/map/feature-keys.ts
var ES = (e) => !!e && typeof e == "object" && !Array.isArray(e), DS = (e) => e.map(([e, t]) => [t, e]);
function OS(e, t, n) {
	let r = new Set(t);
	return e.map((e) => {
		let t = e;
		for (; !t || r.has(t);) t = n();
		return r.add(t), t;
	});
}
var kS = /\{@area ([^|}]*)\|([^|}]+)\}/g, AS = /^(Scene\.|\.\.\.)([^.]+)(\.Region\..+)$/, jS = /* @__PURE__ */ new Set(["coordinates", "geometry"]);
function MS(e, t, n = !1) {
	let r = new Map(t.filter(([e, t]) => e !== t));
	return r.size ? HS(e, (e) => r.get(e), n ? () => void 0 : void 0) : e;
}
var NS = (e, t) => HS(e, () => void 0, t);
function PS(e, t) {
	return t.size ? HS(e, (e) => {
		let n = e.indexOf("/"), r = n > 0 ? t.get(e.slice(0, n)) : void 0;
		return r ? `${r}${e.slice(n)}` : void 0;
	}) : e;
}
var FS = /^[A-Za-z0-9]{16}$/;
function IS(e, t) {
	let n = (e) => {
		if (typeof e == "string") return FS.test(e) ? t.get(e) ?? e : e;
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
function LS(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of [...e].sort((e, n) => Number(n.source === t) - Number(e.source === t))) n.has(r.was) || n.set(r.was, r.now);
	return new Map([...n].filter(([e, t]) => e !== t));
}
var RS = /@UUID\[(Scene|JournalEntry)\.([A-Za-z0-9]{16})(?=[.\]#])/g, zS = (e, t) => e.notes.map((e, n) => [`note:${String(e._id)}`, `note:${String(t.notes[n]?._id)}`]);
function BS(e, t) {
	let n = new Map(t.filter(([e, t]) => e !== t)), r = (e) => {
		if (typeof e == "string") return n.get(e) ?? e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (ES(e)) {
			let t = null;
			for (let [n, i] of Object.entries(e)) {
				if (jS.has(n)) continue;
				let a = r(i);
				a !== i && ((t ??= { ...e })[n] = a);
			}
			return t ?? e;
		}
		return e;
	};
	return n.size ? r(e) : e;
}
function VS(e) {
	let t = [], n = (e) => (n) => {
		t.push({
			key: n,
			where: e
		});
	};
	if (!ES(e)) return t;
	let { noteLinks: r, relLinks: i, positions: a, ...o } = e;
	return HS({ noteLinks: r }, n("note")), HS({ relLinks: i }, n("relation")), HS({ positions: a }, n("party")), HS(o, n("text")), t;
}
function HS(e, t, n) {
	let r = (e) => t(e) ?? e, i = (e) => e.includes("{@area ") ? e.replace(kS, (e, n, r) => {
		let i = t(r);
		return i === void 0 ? e : `{@area ${n}|${i}}`;
	}) : e, a = (e) => {
		let n = t(`scene:${e}`);
		return n?.startsWith("scene:") ? n.slice(6) : e;
	}, o = (e) => e.includes("@UUID[") ? i(e).replace(RS, (e, n, r) => `@UUID[${n}.${n === "Scene" ? a(r) : t(`note:${r}`)?.replace(/^note:/, "") ?? r}`) : i(e), s = n ?? ((e, t, n) => {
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
		let n = t(fe(e) ?? "");
		return n === void 0 ? void 0 : me(n);
	}, l = (e) => {
		if (e.includes("|trpg:")) return oe(e, c);
		let t = e.startsWith("trpg:") ? _e(e) : null, n = t ? c(t) : void 0;
		return n ? le(n) : e;
	}, u = (e) => {
		let t = AS.exec(e);
		return t ? `${t[1]}${a(t[2])}${t[3]}` : e;
	}, d = (e, n, i) => {
		if (typeof e == "string") return n === "destination" ? u(e) : l(o(e));
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((o, s) => {
				let c = typeof o == "string" ? n === iS.places ? r(o) : n === "to" && i === "properties" ? a(o) : n === "destinations" ? u(o) : d(o) : d(o);
				c !== o && (t ??= e.slice(), t[s] = c);
			}), t ?? e;
		}
		if (ES(e) && e.kind === "feature" && typeof e.layer == "string" && typeof e.feature == "string") {
			let n = t(`${e.layer}/${e.feature}`), r = n?.indexOf("/") ?? -1;
			return n && r > 0 ? {
				...e,
				layer: n.slice(0, r),
				feature: n.slice(r + 1)
			} : e;
		}
		if (ES(e) && e.kind === "embedded" && typeof e.scene == "string" && typeof e.field == "string" && typeof e.id == "string") {
			let t = s(e.scene, e.field, e.id);
			return t ? {
				...e,
				...t
			} : e;
		}
		if (ES(e) && e.kind === "scene" && typeof e.scene == "string") {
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
		if (ES(e)) {
			let t = null;
			for (let [r, i] of Object.entries(e)) {
				if (jS.has(r)) continue;
				let a = d(i, r, n);
				a !== i && (t ??= { ...e }, t[r] = a);
			}
			return t ?? e;
		}
		return e;
	};
	if (!ES(e)) return e;
	let f = d(e), p = Array.isArray(f.positions) ? f.positions : null;
	return p && p.some((e) => ES(e) && typeof e.at == "string" && t(e.at) !== void 0) ? {
		...f,
		positions: p.map((e) => ES(e) && typeof e.at == "string" && t(e.at) !== void 0 ? {
			...e,
			at: t(e.at)
		} : e)
	} : f;
}
// src/core/map/note-links.ts
var US = (e) => !!e && typeof e == "object" && !Array.isArray(e), WS = (e) => typeof e == "string" ? e : "", GS = (e) => JSON.stringify([
	Ve(e.holder),
	e.note,
	e.page ?? null
]), KS = (e) => JSON.stringify(e.type === "entity" ? [
	Ve(e.holder),
	"entity",
	Ve(e.to)
] : e.type === "asset" ? [
	Ve(e.holder),
	"asset",
	e.use,
	e.src
] : [
	Ve(e.holder),
	"url",
	e.url
]);
function qS(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		if (!US(r)) continue;
		let e = re(r.holder), i = WS(r.note);
		if (!e || !i) continue;
		let a = WS(r.page), o = {
			holder: e,
			note: i,
			...a ? { page: a } : {}
		}, s = GS(o);
		t.has(s) || (t.add(s), n.push(o));
	}
	return n;
}
var JS = (e) => ({
	...WS(e.say) ? { say: WS(e.say) } : {},
	...e.secret === !0 ? { secret: !0 } : {}
}), YS = (e) => ({
	...WS(e.kind) ? { kind: WS(e.kind) } : {},
	...WS(e.text) ? { text: WS(e.text) } : {},
	...typeof e.fetchedAt == "number" ? { fetchedAt: e.fetchedAt } : {},
	...WS(e.status) ? { status: WS(e.status) } : {}
});
function XS(e) {
	if (!US(e)) return null;
	let t = re(e.holder);
	if (!t) {
		let t = e.type === "entity" ? Te(e.holder) : null, n = t?.kind === "ext" ? Te(e.to) : null;
		return t?.kind === "ext" && n && n.kind !== "ext" ? {
			holder: t,
			type: "entity",
			to: n,
			...JS(e)
		} : null;
	}
	let n = null;
	if (e.type === "entity") {
		let r = Te(e.to);
		r && (n = {
			holder: t,
			type: "entity",
			to: r,
			...JS(e)
		});
	} else if (e.type === "url") {
		let r = WS(e.url);
		/^https?:\/\//i.test(r) && (n = {
			holder: t,
			type: "url",
			url: r,
			...WS(e.title) ? { title: WS(e.title) } : {},
			...WS(e.id) ? { id: WS(e.id) } : {},
			...YS(e),
			...JS(e)
		});
	} else if (e.type === "asset") {
		let r = WS(e.src);
		(e.use === "reference" || e.use === "attachment") && (/^trpg-asset\/[0-9a-f]{64}\.[a-z0-9]+$/.test(r) || e.use === "reference" && /^https?:\/\//i.test(r)) && (n = {
			holder: t,
			type: "asset",
			src: r,
			use: e.use,
			...WS(e.name) ? { name: WS(e.name) } : {},
			...WS(e.mime) ? { mime: WS(e.mime) } : {},
			...JS(e)
		});
	}
	return n;
}
function ZS(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of Array.isArray(e) ? e : []) {
		let e = XS(r);
		if (!e) continue;
		let i = KS(e);
		t.has(i) || (t.add(i), n.push(e));
	}
	return n;
}
function QS(e, t, n) {
	let r = Ve(t), i = e.filter((e) => e.note === n && Ve(e.holder) === r);
	return i.length ? i.some((e) => !e.page) ? "whole" : i.map((e) => e.page) : null;
}
function $S(e, t, n, r) {
	let i = Ve(t), a = e.filter((e) => e.note !== n || Ve(e.holder) !== i);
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
function eC(e, t, n) {
	return e.filter((e) => ze(e.holder, n) === t);
}
function tC(e, t, n) {
	return e.flatMap((e) => ze(e.holder, n) === t ? [e] : e.type !== "entity" || e.to.kind === "ext" || ze(e.to, n) !== t ? [] : [e.holder.kind === "entry" || ke(e.to) ? e : {
		...e,
		holder: e.to,
		to: e.holder
	}]);
}
function nC(e, t) {
	return e.map((e) => ({
		...e,
		holder: Pe(e.holder, t),
		note: t.notes?.get(e.note) ?? e.note
	}));
}
function rC(e, t) {
	return e.map((e) => ({
		...e,
		holder: Pe(e.holder, t),
		...e.type === "entity" ? { to: Pe(e.to, t) } : {}
	}));
}
function iC(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Set();
	for (let e of t) {
		let i = JSON.stringify([Ve(e.holder), e.note]);
		if (r.has(i) || (r.add(i), QS(n, e.holder, e.note) !== null)) continue;
		let a = QS(t, e.holder, e.note);
		n = $S(n, e.holder, e.note, a === null ? null : a);
	}
	return n;
}
var aC = (e) => e.type === "entity" ? JSON.stringify([Ve(e.holder), Ve(e.to)].sort()) : KS(e);
function oC(e, t) {
	let n = [...e], r = new Map(e.map((e, t) => [aC(e), t]));
	for (let e of t) {
		let t = aC(e), i = r.get(t);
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
// src/core/map/level-move.ts
var sC = (e) => !!e && typeof e == "object" && !Array.isArray(e), cC = (e) => sC(e) && typeof e._id == "string" ? e._id : null, lC = (e) => Object.keys(e).filter((t) => t !== "levels" && Array.isArray(e[t]) && e[t].length > 0 && e[t].every((e) => sC(e) && typeof e._id == "string"));
function uC(e, t) {
	if (!t.length) return e;
	if (typeof e == "string") {
		let n = e;
		for (let [e, r] of t) n.includes(e) && (n = n.split(e).join(r));
		return n;
	}
	return Array.isArray(e) ? e.map((e) => uC(e, t)) : sC(e) ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, uC(n, t)])) : e;
}
var dC = {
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
}, fC = (e) => dC[e] ?? e;
function pC(e, t, n, r, i, a = !1, o) {
	if (t === r) throw Error("搬到的图就是它自己");
	let { block: s } = m(e), c = s.scenes.find((e) => cC(e) === t), l = s.scenes.find((e) => cC(e) === r);
	if (!c || !l) throw Error("要搬的图或目标图不存在");
	let d = Array.isArray(c.levels) ? c.levels : [], f = d.find((e) => cC(e) === n);
	if (!f) throw Error("这张图上没有这一层");
	if (d.length <= 1 && !a) throw Error("这张图只有这一层：整张并进别的图用「并入…」，挪位置用改上级或移至其他集");
	let p = Array.isArray(l.levels) ? l.levels : [], g = Array.isArray(e?.sources) ? e.sources : [], _ = vT(e, t, n, r, i), v = _.home ? _.from.level : op(), y = _.warn ? [_.warn] : [];
	(c.width !== l.width || c.height !== l.height) && c.width && l.width && y.push(`两张图尺寸不同（${String(c.width)}×${String(c.height)} → ${String(l.width)}×${String(l.height)}）：这一层的墙、灯等坐标原样保留，可能对不齐`);
	let b = new Set(p.map((e) => String(e.name ?? ""))), x = (o ?? String(f.name ?? "")).trim() || String(f.name ?? ""), S = x;
	for (let e = 2; b.has(S); e++) S = `${x}（${e}）`;
	let C = S !== String(f.name ?? "") && b.has(x) ? {
		from: x,
		to: S
	} : null, w = {
		...c,
		levels: d.filter((e) => cC(e) !== n),
		...c.initialLevel === n ? { initialLevel: null } : {}
	}, T = Math.max(0, ...p.map((e) => typeof e.sort == "number" ? e.sort : 0)), E = {
		...l,
		levels: [...p, {
			...f,
			_id: v,
			name: S,
			sort: T + 1
		}]
	}, D = [], ee = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map(), ne = (e, t) => !!ee.get(e)?.has(t), O = 0, re = 0, ie = [];
	for (let i of lC(c)) {
		let a = [], o = [];
		for (let e of c[i]) {
			let t = Array.isArray(e.levels) ? e.levels : [];
			e.level === n ? o.push({
				...e,
				level: v
			}) : t.includes(n) ? t.length === 1 ? o.push({
				...e,
				levels: [v]
			}) : (a.push({
				...e,
				levels: t.filter((e) => e !== n)
			}), o.push({
				...e,
				levels: [v]
			}), re++) : (a.push(e), e.level === void 0 && !t.length && O++);
		}
		if (!o.length) continue;
		te.set(i, new Set(o.map((e) => String(e._id)))), ee.set(i, new Set(o.flatMap((e) => a.some((t) => cC(t) === cC(e)) ? [] : [String(e._id)]))), w[i] = a;
		let s = new Map((l[i] ?? []).map((e) => [cC(e), e])), u = /* @__PURE__ */ new Map();
		for (let a of o) {
			let o = s.get(cC(a));
			o && (_.home && o.levels && a.levels && mC(o) === mC(a) && xT(e, r, {
				scene: t,
				level: n
			}, _, i, String(a._id)) ? u.set(String(a._id), {
				...o,
				levels: [.../* @__PURE__ */ new Set([...o.levels, ...a.levels])]
			}) : ie.push(`${fC(i)} ${String(a._id)}`));
		}
		E[i] = [...(l[i] ?? []).map((e) => u.get(String(e._id)) ?? e), ...o.filter((e) => !s.has(cC(e)))], D.push({
			kind: i,
			label: fC(i),
			n: o.length
		});
	}
	if (ie.length) throw Error(`目标图里已经有同编号${_.home ? "、内容或改动不一样" : ""}的东西，无法搬过去：${ie.slice(0, 8).join("、")}${ie.length > 8 ? ` 等 ${ie.length} 件` : ""}`);
	let ae = s.scenes.map((e) => cC(e) === t ? w : cC(e) === r ? E : e), oe = (e) => sC(e) && e.scene === t && e.level === n, se = s.layers.filter(oe), ce = se.reduce((e, t) => e + (sC(t.data) && Array.isArray(t.data.features) ? t.data.features.length : 0), 0);
	O += s.layers.filter((e) => sC(e) && e.scene === t && !e.level).length;
	let le = s.layers.map((e) => oe(e) ? {
		...e,
		scene: r,
		level: v
	} : e), ue = s.positions.map((e) => oe(e) ? {
		...e,
		scene: r,
		level: v
	} : e), de = ST(g, {
		from: t,
		level: n,
		to: r,
		now: v,
		whole: d.length === 1,
		leaving: _,
		arrived: te,
		went: ee
	});
	O += de.kept;
	let fe = {
		...e,
		scenes: ae,
		layers: le,
		positions: ue,
		sources: de.sources
	}, pe = uS(f), me = {
		versions: Math.max(1, pe.length),
		player: pe.length ? pe.some((e) => !!e.player) : !!h(f),
		georef: u(f).georef != null,
		objects: D,
		layers: se.length,
		features: ce,
		positions: s.positions.filter(oe).length,
		sources: de.count,
		keptShared: O,
		keptSplit: re
	}, he = NS(MS(uC(fe, de.pairs), de.keys), (e, i, a) => e === t ? i === "levels" ? a === n ? {
		scene: r,
		id: v
	} : void 0 : ne(i, a) ? {
		scene: r,
		id: a
	} : void 0 : void 0), ge = bT(e, he, {
		from: t,
		to: r,
		arrived: te
	}, i, String(l.name ?? ""));
	if (ge) throw Error(ge);
	return {
		map: he,
		touched: [t, r],
		warnings: y,
		level: v,
		renamed: C,
		facts: me
	};
}
var mC = (e) => {
	let { levels: t, level: n, ...r } = e;
	return JSON.stringify(r);
};
function hC(e, t, n, r, i, a = !1, o) {
	try {
		return {
			ok: !0,
			move: pC(e, t, n, r, i, a, o)
		};
	} catch (e) {
		return {
			ok: !1,
			why: e instanceof Error ? e.message : String(e)
		};
	}
}
var gC = "__split_preview__";
function _C(e, t, n, r) {
	let { block: i } = m(e), a = i.scenes.find((e) => cC(e) === t);
	if (!a) return {
		ok: !1,
		why: "要拆的图不存在"
	};
	let o = {
		_id: gC,
		name: "",
		levels: [],
		flags: {},
		...a.width ? {
			width: a.width,
			height: a.height
		} : {}
	};
	return hC({
		...e,
		scenes: [...i.scenes, o]
	}, t, n, gC, r);
}
function vC(e, t, n) {
	let { block: r } = m(e), i = r.scenes.find((e) => cC(e) === t);
	if (!i) throw Error("要并入的图不存在");
	let a = Array.isArray(i.levels) ? i.levels : [];
	if (a.length !== 1) throw Error("只有一层的图才能整张并成另一张图的一层");
	let o = cC(a[0]), s = { ...i };
	for (let e of lC(i)) s[e] = i[e].map((e) => e.level === void 0 && !(Array.isArray(e.levels) && e.levels.length) ? {
		...e,
		levels: [o]
	} : e);
	let c = r.scenes.map((e) => cC(e) === t ? s : e), l = (e) => sC(e) && e.scene === t && !e.level, u = r.layers.map((e) => l(e) ? {
		...e,
		level: o
	} : e), d = r.positions.map((e) => l(e) ? {
		...e,
		level: o
	} : e), f = [[`scene:${t}`, `scene:${n}`]], p = (Array.isArray(e?.sources) ? e.sources : []).map((e) => {
		if (!sC(e) || !Array.isArray(e.uses)) return e;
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
			return f.push([cp(r.id, e), cp(r.id, a)]), a;
		});
		return i ? {
			...r,
			uses: a
		} : e;
	});
	return uC({
		...e,
		scenes: c,
		layers: u,
		positions: d,
		sources: p
	}, f);
}
function yC(e, t, n) {
	let { block: r } = m(e), i = r.scenes.find((e) => cC(e) === t);
	if (!i) return "要并入的图不存在";
	if (t === n) return "不能并进自己";
	if (!r.scenes.some((e) => cC(e) === n)) return "目标图不存在";
	if ((Array.isArray(i.levels) ? i.levels.length : 0) !== 1) return "只有一层的图才能并成别的图的一层，可以先把其他层拆出去";
	let a = y(e).view;
	return Ch(a.scenes, t).has(n) ? "不能并进自己的子地图" : null;
}
function bC(e, t, n, r) {
	let i = yC(e, t, n);
	if (i) throw Error(i);
	let a = y(e).view, o = a.scenes.find((e) => e._id === t), s = xh(a.scenes).get(t) ?? null, c = s ? a.scenes.find((e) => e._id === s) ?? null : null, { block: l } = m(e), u = l.scenes.find((e) => cC(e) === t), d = cC(u.levels[0]), f = yT(e, t, d, r);
	if (f) throw Error(`「${o.name}」自己的楼层已经搬走了，剩下的这一层是别的图的；它自己还有每层都有的东西，放到别家的楼层上会认不出来：${f}。可以先把它自己的楼层搬回来，或用「搬到…」只搬这一层`);
	let p = vC(e, t, n), h = Object.fromEntries([
		"relLinks",
		"noteLinks",
		"journal"
	].filter((e) => e in p).map((e) => [e, p[e]])), g = pC({
		...p,
		...MS(h, [[`scene:${t}`, `scene:${n}`]], !0)
	}, t, d, n, r, !0, o.name), _ = (e) => {
		let t = sC(e.flags) ? e.flags : {};
		return sC(t["trpg-assistant"]) ? t[O] : {};
	}, v = _(u), b = _(l.scenes.find((e) => cC(e) === n)), x = g.map.scenes.map((e) => {
		if (e._id !== n) return e;
		let t = e;
		for (let e of [
			iS.places,
			iS.links,
			iS.lib,
			"images"
		]) {
			let r = Array.isArray(v[e]) ? v[e] : [];
			if (!r.length) continue;
			let i = Array.isArray(b[e]) ? b[e] : [], a = new Set(i.map((e) => JSON.stringify(e)));
			t = Nh(t, e, [...i, ...r.filter((e) => !a.has(JSON.stringify(e)) && e !== `scene:${n}`)]);
		}
		let r = u.journal;
		return r && !t.journal ? {
			...t,
			journal: r
		} : t;
	}).map((e) => e._id === t ? Nh(e, iS.places, void 0) : e), S = (e) => {
		let t = XS(e);
		return t?.type === "entity" && Ve(t.holder) === Ve(xe(t.to));
	}, C = Array.isArray(g.map.relLinks) ? { relLinks: g.map.relLinks.filter((e) => !S(e)) } : {}, w = Bh({
		...g.map,
		scenes: x,
		...C
	}, t);
	return {
		map: w.map,
		movedUp: w.movedUp,
		newParent: c ? {
			id: c._id,
			name: c.name
		} : null,
		level: g.level,
		warnings: g.warnings,
		renamed: g.renamed,
		facts: g.facts
	};
}
// src/core/map/content/source-split.ts
var xC = (e) => !!e && typeof e == "object" && !Array.isArray(e), SC = (e) => structuredClone(e);
function CC(e, t) {
	return !e.part || !(typeof t.parent == "string" && t.parent !== e.part || t.parent === void 0 && t.kind === "Scene");
}
function wC(e, t) {
	if (!e.part) return !0;
	let n = t.indexOf("/");
	return CC(e, n > 0 ? { parent: t.slice(0, n) } : {});
}
var TC = (e) => xC(e) && Array.isArray(e.sources) ? e.sources.filter(xC) : [], EC = (e) => TC(e), DC = (e, t) => ({
	...xC(e) ? e : {},
	sources: t
});
function OC(e, t, n) {
	let r = TC(e).find((e) => e.id === t.source);
	return r ? (r.uses ?? []).filter((e) => e.as === "data" && ue(e) !== t.use && CC(e, n)) : [];
}
function kC(e, t, n) {
	let r = TC(e), i = r.find((e) => e.id === t.source);
	if (!i) return null;
	let a = [i, ...r.filter((e) => e.parent === i.id)].filter((e) => (e.uses ?? []).some((e) => ue(e) === t.use));
	if (!a.length || !(i.uses ?? []).some((e) => ue(e) !== t.use)) return null;
	let o = new Map(a.map((e) => [e.id, n()])), s = [], c = [], l = {}, u = {};
	for (let e of a) {
		let n = e.uses.find((e) => ue(e) === t.use), r = o.get(e.id);
		s.push([cp(e.id, n), cp(r, n)]), c.push({
			...SC(e),
			id: r,
			uses: [he(SC(n), (e) => o.get(e))],
			...typeof e.parent == "string" && o.has(e.parent) ? { parent: o.get(e.parent) } : {}
		}), l[e.id] = SC(e.uses), u[e.id] = e.uses.filter((e) => ue(e) !== t.use);
	}
	let d = new Set(a.map((e) => e.id)), f = r.flatMap((e) => {
		let t = typeof e.id == "string" ? e.id : "";
		if (!d.has(t)) return [e];
		let n = u[t];
		return n.length ? [{
			...e,
			uses: n
		}] : [];
	}), p = a.filter((e) => !u[e.id].length).map((e) => SC(e)), m = uC(DC(e, [...f, ...c]), s), h = {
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
function AC(e, t, n) {
	if (t.target.type !== "split") throw Error("不是分离这一步");
	let r = t.before, i = t.after, a = t.target.pairs, o = new Set(i.clones.map((e) => e.id));
	if (n === "before") {
		let t = uC(e, a.map(([e, t]) => [t, e])), n = TC(t).filter((e) => !o.has(String(e.id))), i = new Set(n.map((e) => String(e.id)));
		return DC(t, [...n.map((e) => r.uses[String(e.id)] ? {
			...e,
			uses: SC(r.uses[String(e.id)])
		} : e), ...r.dropped.filter((e) => !i.has(e.id)).map((e) => SC(e))]);
	}
	let s = TC(e), c = new Set(s.map((e) => String(e.id)));
	return uC(DC(e, [...s.flatMap((e) => {
		let t = i.uses[String(e.id)];
		return t ? t.length ? [{
			...e,
			uses: SC(t)
		}] : [] : [e];
	}), ...i.clones.filter((e) => !c.has(e.id)).map((e) => SC(e))]), a);
}
function jC(e, t, n, r, i) {
	if (!OC(e, n, r).length) return {
		map: e,
		layerId: t,
		split: null
	};
	let a = kC(e, n, i);
	if (!a) return {
		map: e,
		layerId: t,
		split: null
	};
	let o = MC(e, n.source)?.uses.find((e) => ue(e) === n.use), s = o ? t.split(cp(n.source, o)).join(cp(a.source, o)) : t;
	return {
		map: a.map,
		layerId: s,
		split: a
	};
}
var MC = (e, t) => TC(e).find((e) => e.id === t);
function NC(e, t, n, r, i, a) {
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
	for (let n of EC(e)) if (!n.parent) for (let e of n.uses.filter((e) => e.as === "data" && e.scene === t)) {
		let t = Object.keys(n.edits ?? {}).map(De).filter((e) => !!e && i.has(c(n.id, e.item)));
		if (!t.some((e) => {
			let t = EC(s).find((e) => e.id === n.id)?.edits?.[JSON.stringify([e.item, e.id])];
			return !!t && !t.$deleted && "geometry" in t;
		})) continue;
		let r = n.id;
		if ([...new Set(t.map((e) => e.item))].some((t) => OC(s, {
			source: n.id,
			use: ue(e)
		}, i.get(c(n.id, t))).length > 0)) {
			let t = kC(s, {
				source: n.id,
				use: ue(e)
			}, a);
			t && (s = t.map, o.push(...t.pairs), r = t.source);
		}
		let u = { ...EC(s).find((e) => e.id === r).edits ?? {} };
		for (let e of t) {
			let t = JSON.stringify([e.item, e.id]), n = u[t];
			n && !n.$deleted && xC(n.geometry) && (u[t] = {
				...n,
				geometry: wx(n.geometry, l)
			});
		}
		s = DC(s, TC(s).map((e) => e.id === r ? {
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
var PC = (e, t) => {
	let n = (e) => e.replace(/[\s_]+/g, " ").trim().toLowerCase();
	return !!n(e) && n(e) === n(t);
}, FC = (e, t) => PC(e, t) || PC(e.replace(/\.[^.]+$/, ""), t), IC = (e) => !!e && typeof e == "object" && !Array.isArray(e), LC = (e, t = 0) => typeof e == "number" && Number.isFinite(e) ? e : t, RC = 64;
function zC(e, t, n, r) {
	if (!t) return e;
	let i = t * Math.PI / 180, a = Math.cos(i), o = Math.sin(i);
	return e.map(([e, t]) => [n + (e - n) * a - (t - r) * o, r + (e - n) * o + (t - r) * a]);
}
function BC(e) {
	if (!IC(e) || !IC(e.shape)) return null;
	let t = e.shape, n = LC(e.x), r = LC(e.y), i = LC(e.rotation), a = LC(e.fillType) !== 0, o = String(t.type), s = LC(t.width), c = LC(t.height);
	if (o === "r" || o === "e" || o === "c") {
		if (o === "c" && (s = c = LC(t.radius) * 2), !(s > 0) || !(c > 0)) return null;
		let e = n + s / 2, a = r + c / 2;
		return {
			type: "Polygon",
			coordinates: [zC(o === "r" ? [
				[n, r],
				[n + s, r],
				[n + s, r + c],
				[n, r + c],
				[n, r]
			] : Array.from({ length: 65 }, (t, n) => {
				let r = n % RC / RC * Math.PI * 2;
				return [e + s / 2 * Math.cos(r), a + c / 2 * Math.sin(r)];
			}), i, e, a)]
		};
	}
	if (o === "p" || o === "f") {
		let e = Array.isArray(t.points) ? t.points.filter((e) => typeof e == "number" && Number.isFinite(e)) : [];
		if (e.length < 4) return null;
		let o = [];
		for (let t = 0; t + 1 < e.length; t += 2) o.push([e[t], e[t + 1]]);
		let l = o.map((e) => e[0]), u = o.map((e) => e[1]), d = s > 0 ? s : Math.max(...l) - Math.min(...l), f = c > 0 ? c : Math.max(...u) - Math.min(...u), p = zC(o.map(([e, t]) => [n + e, r + t]), i, n + d / 2, r + f / 2);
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
var VC = (e, t) => e.reduce((e, n) => Math.abs(n - t) < Math.abs(e - t) ? n : e, e[0]);
function HC(e) {
	if (!IC(e)) return;
	let t = {}, n = LC(e.fillType) !== 0, r = LC(e.strokeAlpha, 1), i = LC(e.strokeWidth, 8), a = typeof e.fillColor == "string" ? e.fillColor : null, o = typeof e.strokeColor == "string" ? e.strokeColor : null, s = n && a ? a : o ?? a;
	return s && /^#[0-9a-f]{6}$/i.test(s) && (t.color = s), t.fillOpacity = n ? VC(Ub, LC(e.fillAlpha, .5)) : 0, t.strokeWidth = i <= 3 ? Vb[0] : i <= 8 ? Vb[1] : Vb[2], (i <= 0 || r <= 0) && (t.borderStyle = "none"), t;
}
function UC(e) {
	return !IC(e) || typeof e.text != "string" || !e.text.trim() ? null : {
		text: e.text,
		size: LC(e.fontSize, 48),
		color: typeof e.textColor == "string" ? e.textColor : null
	};
}
var WC = { "fvtt-drawing": {
	geometry: BC,
	style: HC,
	text: UC
} }, GC = "秘密，限知下看不到", KC = {
	r: "矩形",
	e: "椭圆",
	c: "圆",
	p: "多边形",
	f: "手绘线"
}, qC = {
	0: "无填充",
	1: "纯色填充",
	2: "图案填充"
}, JC = (e) => `${Math.round(e * 100)}%`;
function YC(e) {
	if (!IC(e) || !IC(e.shape) || typeof e.shape.type != "string") return null;
	let t = [], n = UC(e);
	t.push({
		key: "shape",
		label: "形状",
		text: n ? `文字框（${KC[e.shape.type] ?? e.shape.type}）` : KC[e.shape.type] ?? `未知（${e.shape.type}）`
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
	let r = LC(e.strokeWidth, 8), i = typeof e.strokeColor == "string" ? e.strokeColor : null;
	t.push({
		key: "stroke",
		label: "线",
		text: r <= 0 ? "无线" : `${i ?? "默认色"} · ${r} 像素 · 不透明度 ${JC(LC(e.strokeAlpha, 1))}`
	});
	let a = LC(e.fillType);
	return t.push({
		key: "fill",
		label: "填充",
		text: a === 0 ? qC[0] : `${qC[a] ?? `类型 ${a}`} · ${typeof e.fillColor == "string" ? e.fillColor : "默认色"} · 不透明度 ${JC(LC(e.fillAlpha, .5))}`
	}), typeof e.sort == "number" && t.push({
		key: "sort",
		label: "叠放",
		text: `层序值 ${e.sort}（越大越靠上）`
	}), e.hidden === !0 && t.push({
		key: "hidden",
		label: "状态",
		text: GC
	}), t;
}
// src/core/map/content/folder-source.ts
var XC = (e) => typeof e == "string" && e.trim() ? e : typeof e == "number" ? String(e) : null;
function ZC(e) {
	let t = e.groups || e.table ? null : de(e.own, e.name), n = e.groups ? "作者设定：作者自己的分组" : e.table ? "作者设定：作者写的分类" : t ? `自动选的：${t}` : void 0, r = n ? { auto: n } : {};
	if (e.groups && (e.chosen === void 0 || e.chosen === e.table)) {
		let t = ig(e.groups), n = e.groups[0].slice(0, t), i = [...new Set(e.groups.flatMap((e) => e.length > t ? [e[t]] : []))];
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
		let e = XC(t[i]);
		if (e === null) continue;
		let n = a.get(e);
		n ? n.push(t) : a.set(e, [t]);
	}
	let o = {};
	for (let [t, n] of a) {
		let r = de(n, e.name);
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
var QC = (e) => !!e && typeof e == "object" && !Array.isArray(e), $C = (e) => QC(e) && QC(e.properties) ? e.properties : {};
function ew(e) {
	return e.map((e) => {
		let t = $C(e.value);
		return Array.isArray(t._path) ? t._path.map(String) : typeof t.group == "string" && t.group ? t.group.split(" / ") : [];
	});
}
function tw(e, t) {
	let n = QC(e) ? e.folders : null;
	if (!QC(n) || !Array.isArray(n.children)) return null;
	let r = [
		[],
		[],
		[]
	], i = (e, t) => {
		for (let n of e) if (QC(n)) {
			if (n.type === "folder") i(Array.isArray(n.children) ? n.children : [], [...t, String((QC(n.meta) ? n.meta.name : "") || "没名字的文件夹")]);
			else {
				let e = $C(n)["@geometry-type"];
				r[e === "groundoverlay" ? 1 : e === "networklink" ? 2 : 0].push({
					v: n,
					path: t
				});
			}
		}
	};
	i(n.children, []);
	let a = r.flat();
	return a.length !== t.length || a.some((e, n) => (e.v.id ?? null) !== (t[n].value?.id ?? null) || $C(e.v).name !== $C(t[n].value).name) ? null : a.map((e) => e.path);
}
function nw(e, t, n) {
	let r = e.detail.paintedByBase === !0 ? ew(n) : tw(t, n);
	return r && new Set(r.map((e) => e.join("\0"))).size > 1 ? r : null;
}
// src/core/map/content/own-content.ts
var rw = (e) => !!e && typeof e == "object" && !Array.isArray(e), iw = (e) => typeof e == "string" ? !!e.trim() : rw(e) ? Object.keys(e).length > 0 : !1, aw = [
	"description",
	"desc",
	"summary",
	"notes",
	"text"
], ow = [
	"_style",
	"_iconUrl",
	"color",
	"stroke",
	"fill",
	"marker-color",
	"style",
	"styleUrl"
];
function sw(e) {
	let t = e.properties;
	return e.name !== null && e.name !== e.layer || e.extra?.length || iw(e.note) || rw(t.libRef) ? !0 : aw.some((e) => iw(t[e])) || ow.some((e) => iw(t[e]));
}
// src/core/map/content/table-coords.ts
var cw = [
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
function lw(e) {
	let t = e.coordType === "pixel" || e.coordType === "lnglat" || e.coordType === "latlng" ? e.coordType : null;
	return typeof e.xCol == "string" && e.xCol && typeof e.yCol == "string" && e.yCol && t ? {
		x: e.xCol,
		y: e.yCol,
		type: t
	} : null;
}
function uw(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e != "string") return null;
	let t = e.trim();
	if (!t || !/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
	let n = Number(t);
	return Number.isFinite(n) ? n : null;
}
function dw(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e, r = uw(n[t.x]), i = uw(n[t.y]);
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
function fw(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "string") {
		let n = Yf(e);
		if (n) t.add(n);
		else for (let n of Jf(e)) t.add(n);
	} else if (Array.isArray(e)) for (let n of e) fw(n, t);
	else if (e && typeof e == "object") {
		let n = e;
		typeof n.$asset == "string" && t.add(n.$asset);
		for (let e of Object.values(n)) fw(e, t);
	}
	return t;
}
function pw(e, t = /* @__PURE__ */ new Set()) {
	if (Array.isArray(e)) {
		for (let n of e) pw(n, t);
		return t;
	}
	if (!e || typeof e != "object") return t;
	let n = e;
	typeof n.hash == "string" && typeof n.path == "string" && Yf(n.asset) === n.hash && t.add(n.hash);
	for (let n of Object.values(e)) n && typeof n == "object" && pw(n, t);
	return t;
}
// src/core/map/content/views.ts
var mw = "src.", hw = (e, t, n) => `${mw}${e}.${encodeURIComponent(t)}.${encodeURIComponent(n)}`;
function gw(e) {
	if (!e.startsWith(mw)) return null;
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
var _w = "drawn";
function vw(e) {
	let { layers: t, problems: n } = ax(e), r = T(e) && Array.isArray(e.layers) ? e.layers : [], i = new Map(r.filter(T).map((e) => [String(e.id), e])), a = new Map((T(e) && Array.isArray(e.scenes) ? e.scenes : []).filter(T).map((e) => [String(e._id), e])), o = [], s = [];
	for (let e of t) {
		let t = i.get(e.id) ?? {}, n = T(t.spatial) ? t.spatial : {}, r = {
			...typeof n.nearby == "boolean" ? { nearby: n.nearby } : {},
			...typeof n.chain == "boolean" ? { chain: n.chain } : {}
		}, c = {
			nearby: r.nearby ?? !0,
			chain: r.chain ?? e.kind === "region",
			...Object.keys(r).length ? { set: r } : {}
		}, l = e.source?.kind === _w ? { type: "drawn" } : {
			type: "legacy",
			original: yw(e, a.get(e.scene))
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
function yw(e, t) {
	let n = t && T(t.flags) && T(t.flags["trpg-assistant"]) ? t.flags["trpg-assistant"] : {};
	return fw([e.source, e.source?.kind === "qgis" ? n.source : void 0]).size ? "has" : e.source ? "none" : "unknown";
}
function bw(e, t, n) {
	let r = ie(e, t.key, n).name;
	if (r !== void 0) return r || void 0;
	let i = T(t.detail.naming) ? t.detail.naming : null;
	return i && typeof i.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(i.by)) ? i.field : void 0;
}
var xw = (e) => typeof e.detail.visible != "boolean" || e.detail.visible, Sw = (e, t, n) => ie(e, t.key, n).visible ?? xw(t);
function Cw(e) {
	if (typeof e.detail.crs == "string") return e.detail.crs;
	let t = Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields[0] : void 0, n = T(t) && T(t.coordinateSystem) ? t.coordinateSystem : null;
	return n && typeof n.wkt == "string" ? n.wkt : void 0;
}
function ww(e, t, n) {
	let r = t.detail, i = T(r.iconStyles) ? r.iconStyles : void 0, a = T(r.iconInline) ? r.iconInline : void 0, o = Array.isArray(r.iconPath) ? r.iconPath.filter((e) => typeof e == "string") : void 0, s = T(n) && Array.isArray(n.pack) ? n.pack : null, c = s ? s.map((e) => T(e) && typeof e.name == "string" ? e.name : "").filter((e) => Ow.test(e)) : void 0, l = /\.kmz$/i.test(e.entry) ? e.files.find((t) => t.path === e.entry)?.asset : void 0;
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
var Tw = [
	"#5B4B3E",
	"#8A3529",
	"#3E6B48",
	"#3A5A78",
	"#A6752B",
	"#6B4C7A"
];
function Ew(e, t) {
	let n = t.detail.category;
	if (!T(n) || typeof n.field != "string" || !Array.isArray(n.list)) return null;
	let r = n.list.filter(T), i = {};
	for (let t of r) if (typeof t.icon == "string" && t.icon) {
		let n = e.files.find((e) => FC(e.name, t.icon));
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
			color: typeof e.color == "string" && e.color ? e.color : n.spread === !0 ? Tw[t % Tw.length] : "",
			order: typeof e.order == "number" ? e.order : t,
			...typeof e.symbol == "string" && e.symbol ? {
				symbol: e.symbol,
				...typeof e.symbolColor == "string" ? { symbolColor: e.symbolColor } : {}
			} : {}
		}))
	};
}
function Dw(e, t) {
	let n = T(e.detail.naming) ? e.detail.naming : null, r = n && typeof n.field == "string" && [
		"format",
		"author",
		"reader"
	].includes(String(n.by)) ? n.field : void 0, i = T(e.detail.iconStyles) || T(e.detail.iconInline) ? "kml" : Array.isArray(e.detail.iconPath) ? "path" : void 0;
	return r || i || t ? {
		...r ? { name: r } : {},
		...i ? { icon: i } : {},
		...t ? { category: t } : {}
	} : null;
}
var Ow = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i, kw = /* @__PURE__ */ new Set([
	"Point",
	"MultiPoint",
	"LineString",
	"MultiLineString",
	"Polygon",
	"MultiPolygon",
	"GeometryCollection"
]);
function Aw(e, t) {
	if (!T(e) || !Array.isArray(t) || t.length !== 2) return null;
	let n = e[String(t[0])], r = e[String(t[1])];
	return typeof n == "number" && typeof r == "number" ? {
		type: "Point",
		coordinates: [n, r]
	} : null;
}
function jw(e, t, n = !1) {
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
var Mw = (e, t) => {
	let n = t ? T(e) && typeof e.x == "number" && typeof e.y == "number" ? {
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
function Nw(e, t, n = 0, r = 0, i = t) {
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
function Pw(e) {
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
		let t = n(e.geometries, (e) => Pw(e));
		return t === e.geometries ? e : {
			...e,
			geometries: t
		};
	}
	return e;
}
function Fw(e, t, n) {
	let r = e.value;
	if (n && T(r)) {
		let e = r.type === "Feature" && T(r.properties), i = e ? r.properties : r;
		if (!e || !T(r.geometry) || Array.isArray(t?.detail.coordColumns)) return {
			geometry: dw(i, n),
			properties: i
		};
	}
	let i = t ? Aw(r, t.detail.pointFields) : null;
	if (i) return {
		geometry: i,
		properties: r
	};
	let a = t && typeof t.detail.geometryFrom == "string" ? WC[t.detail.geometryFrom] : void 0;
	if (a) {
		let e = a.style?.(r), t = a.text?.(r), n = {
			...e && T(r) && r._style === void 0 ? { _style: e } : {},
			...t && T(r) ? { _text: {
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
	return T(r) && r.type === "Feature" ? {
		geometry: T(r.geometry) && kw.has(String(r.geometry.type)) ? r.geometry : null,
		properties: T(r.properties) ? r.properties : {}
	} : {
		geometry: null,
		properties: T(r) ? r : {}
	};
}
function Iw(e, t, n, r, i = []) {
	let a = ie(e, t.key, r).label, o = n.includes(t.key), s = t.detail.paintedByBase === !0 && i.length ? ew(i) : null;
	return s ? {
		name: a ?? s[0][ig(s) - 1] ?? e.name,
		fixedName: o
	} : {
		name: a ?? (o ? e.name : typeof t.detail.display == "string" ? t.detail.display : t.name),
		fixedName: o
	};
}
function Lw(e, t) {
	let n = gw(t), r = n ? e.find((e) => e.id === n.source) : void 0;
	return r ? (r.uses.find((e) => hw(r.id, ue(e), n.item) === t) ?? r.uses[0])?.scene ?? null : null;
}
var Rw = /* @__PURE__ */ new WeakMap();
function zw(e, t) {
	let n = e.edits;
	if (!n) return [];
	let r = Rw.get(n);
	if (!r) {
		r = /* @__PURE__ */ new Map();
		for (let e of Object.keys(n)) {
			let t = De(e);
			if (!t) continue;
			let n = r.get(t.item);
			n ? n.push(t.id) : r.set(t.item, [t.id]);
		}
		Rw.set(n, r);
	}
	return r.get(t) ?? [];
}
function Bw(e, t) {
	if (e.kind === "mapRegions" && typeof e.detail.corpus == "string") return { regionOf: {
		corpus: e.detail.corpus,
		total: typeof e.detail.regionCount == "number" ? e.detail.regionCount : Math.max(0, ...t.map((e) => Number(String(e.id).slice(1)) + 1))
	} };
	if (e.kind !== "notes") return {};
	let n = new Set(t.flatMap((e) => {
		let t = e.value?.flags?.["trpg-assistant"]?.libRef?.corpus;
		return typeof t == "string" ? [t] : [];
	}));
	return n.size === 1 ? { pinOrder: {
		corpus: [...n][0],
		ids: t.map((e) => String(e.id))
	} } : {};
}
var Vw = /* @__PURE__ */ new WeakMap();
function Hw(e) {
	if (!e) return /* @__PURE__ */ new Map();
	let t = Vw.get(e);
	if (!t) {
		t = /* @__PURE__ */ new Map();
		for (let [n, r] of Object.entries(e)) {
			if (!r.$deleted) continue;
			let e = De(n);
			e && t.set(e.item, (t.get(e.item) ?? 0) + 1);
		}
		Vw.set(e, t);
	}
	return t;
}
function Uw(e, t, n = [], r = () => null, i = () => void 0, a = (e, t) => t) {
	let o = [];
	if (e.parent) return o;
	let s = e.edits ?? {}, c = Hw(e.edits), l = [...t.items].filter((e) => e.what === "thing" && Re(e)).map((e, t) => ({
		it: e,
		i: t
	})).sort((e, t) => (e.it.detail.treeOrder ?? 1e9 + e.i) - (t.it.detail.treeOrder ?? 1e9 + t.i)).map((e) => e.it), u = new Set(l.map((e) => typeof e.detail.parent == "string" ? e.detail.parent : "").filter(Boolean));
	for (let d of e.uses) {
		if (d.as !== "data" || !d.scene) continue;
		let f = ue(d);
		for (let p of l) {
			if (!CC(d, {
				parent: p.detail.parent,
				kind: p.kind
			})) continue;
			let l = !d.part && u.size > 1 && (Array.isArray(p.detail.pointFields) || typeof p.detail.geometryFrom == "string") ? {
				...p,
				detail: Object.fromEntries(Object.entries(p.detail).filter(([e]) => ![
					"pointFields",
					"geometryFrom",
					"geometryFields",
					"coords"
				].includes(e)))
			} : p, m = l.kind === "mapRegions" && T(l.detail.naming) && l.detail.naming.field === "area" ? {
				...l,
				detail: {
					...l.detail,
					naming: {
						...l.detail.naming,
						field: "name"
					}
				}
			} : l, h = ie(e, m.key, f);
			if (h.removed || typeof m.detail.drawnBy == "string") continue;
			let g = T(m.detail.pixelFrame) && typeof m.detail.pixelFrame.width == "number" && typeof m.detail.pixelFrame.height == "number" ? {
				width: m.detail.pixelFrame.width,
				height: m.detail.pixelFrame.height
			} : null, v = r(d.scene), y = m.detail.coords === "pixel" && (Array.isArray(m.detail.pointFields) || typeof m.detail.geometryFrom == "string"), b = g ? jw(g, v, m.detail.frameFill === !0) : y ? Mw(m.detail.origin, v) : { k: 1 }, x = "k" in b ? b.k : 1, S = "dx" in b ? b.dx ?? 0 : 0, C = "dy" in b ? b.dy ?? 0 : 0, w = "ky" in b ? b.ky ?? x : x, E = m.detail.coords === "pixel" && d.place?.source === "user-range" ? d.place : null;
			E && (S -= x * E.c / E.a, x /= E.a, C -= w * E.f / E.e, w /= E.e);
			let ee = "problem" in b ? [b.problem] : [], te = lw(h), ne = 0, O = 0, re = [], ae = t.objects.get(m.key), oe = ae ?? t.pins?.get(m.key) ?? [], se = [], ce = bw(e, m, f), le = typeof m.detail.hiddenField == "string" ? m.detail.hiddenField : null, ue = [], de = Ew(e, m), fe = ae ? nw(m, t.root, oe) : null, pe = !!fe && (h.category === void 0 || h.category === de?.field), me = !1;
			for (let [t, n] of oe.entries()) {
				let r = n.extra?.flatMap((t) => a(e, t) ?? []), o = s[Me(m.key, n.id)], c = Fw(n, m, te);
				if (te && (ne++, c.geometry ? O++ : re.push(n.id)), m.kind === "mapRegions" && !c.properties.name) {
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
					geometry: ee.length ? null : Pw(Nw(c.geometry, x, S, C, w)),
					properties: c.properties
				}, c = {
					...c,
					properties: We(m.detail.naming, c.properties)
				};
				let l = c.properties.note;
				if (l !== void 0) {
					let { note: e, ...t } = c.properties;
					c = {
						...c,
						properties: t
					};
				}
				if (ue.push(c.properties), o?.$deleted) continue;
				let u = ce ? c.properties[ce] : null, d = !sw({
					name: typeof u == "string" && u.trim() || typeof u == "number" ? String(u) : null,
					layer: m.name,
					properties: c.properties,
					note: l,
					extra: n.extra
				});
				if (o) {
					let e = D(c);
					_(e, o), c = e;
				}
				let f = c.properties.note;
				typeof l == "string" && Array.isArray(f) && f.includes(l) && (c = {
					...c,
					properties: {
						...c.properties,
						note: f.filter((e) => e !== l)
					}
				}), c.geometry && (me = !0);
				let p = typeof m.detail.levelField == "string" && T(n.value) && Array.isArray(n.value[m.detail.levelField]) ? n.value[m.detail.levelField].filter((e) => typeof e == "string") : [], h = le !== null && c.properties[le] === !0;
				se.push({
					id: n.id,
					geometry: c.geometry,
					...p.length ? { levels: p } : {},
					...h ? { gm: !0 } : {},
					...d ? { bare: !0 } : {},
					...pe ? { folder: fe[t] } : {},
					properties: c.properties,
					...r?.length ? { extra: r } : {},
					...l === void 0 ? {} : { authorNote: l },
					...o ? { edited: { geometry: "geometry" in o } } : {},
					...o && T(o.properties) ? { was: ue.at(-1) } : {}
				});
			}
			let he = Be(m), ge = he === !0 || me ? "yes" : he === !1 || ae && !me ? "no" : "unknown", _e = ww(e, m, t.root), ve = Cw(m), { name: ye, fixedName: be } = Iw(e, m, n, f, oe), xe = ZC({
				own: ae ? ue : [],
				name: ce,
				chosen: h.category,
				groups: fe,
				table: de?.field
			}), Se = !!h.style?.color || m.detail.paintedByBase === !0, Ce = pe || !de ? xe.kinds.length && (pe || h.category === void 0) ? {
				icons: {},
				list: xe.kinds.map((e, t) => ({
					...e,
					color: Se ? "" : Tw[t % Tw.length],
					order: t
				}))
			} : null : xe.column === de.field ? de : null, we = Dw(m, xe.auto), Te = T(m.detail.target) ? m.detail : null, Ee = {
				...h.nearby === void 0 ? {} : { nearby: h.nearby },
				...h.chain === void 0 ? {} : { chain: h.chain }
			};
			o.push({
				id: hw(e.id, f, m.key),
				scene: d.scene,
				...d.level ? { level: d.level } : {},
				name: ye,
				space: te ? te.type === "pixel" ? "px" : "lnglat" : (h.coords ?? (m.detail.coords === "pixel" ? "pixel" : void 0)) === "pixel" ? "px" : "lnglat",
				fields: {
					...ce ? { name: ce } : {},
					...xe.column ? { category: xe.column } : {},
					...h.icon === void 0 ? {} : { icon: h.icon }
				},
				style: {
					...Ce ? {
						categories: Ce.list,
						...Object.keys(Ce.icons).length ? { categoryIcons: Ce.icons } : {}
					} : {},
					...h.style ?? {}
				},
				source: {
					kind: e.reader,
					key: `${e.id}/${m.key}`,
					label: e.name
				},
				...le ? { secretField: le } : {},
				features: se,
				...ae ? {} : { pending: !0 },
				count: ((e) => e === null ? null : e - (c.get(m.key) ?? 0))(typeof m.count == "number" ? m.count : ae ? ae.length : null),
				loaded: ae ? "all" : oe.length ? "some" : "none",
				visible: Sw(e, m, f),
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
					nearby: h.nearby ?? (xw(m) && ge !== "no"),
					chain: h.chain ?? (xw(m) && (ae ? kx(se) : ge !== "no")),
					...Object.keys(Ee).length ? { set: Ee } : {}
				},
				meta: {
					reader: e.reader,
					readerKind: m.kind,
					originalName: m.name,
					fixedName: be,
					...ae ? Bw(m, oe) : {},
					...Array.isArray(m.detail.group) ? { group: m.detail.group } : {},
					...typeof m.detail.treeOrder == "number" ? { order: m.detail.treeOrder } : {},
					...typeof m.detail.exclusive == "string" ? { exclusive: m.detail.exclusive } : {},
					...m.detail.fields === void 0 ? m.detail.propertyKeys === void 0 ? {} : { fields: m.detail.propertyKeys } : { fields: m.detail.fields },
					deps: Te && typeof Te.file == "string" ? [Te.file] : [e.entry, ...e.deps],
					geometry: ge,
					...m.detail.paintedByBase === !0 ? { paintedByBase: !0 } : {},
					...Array.isArray(m.detail.records) ? { records: m.detail.records } : {},
					problems: [...m.problems ?? [], ...ee],
					..._e ? { icons: _e } : {},
					...h.name !== void 0 || h.category !== void 0 || h.icon !== void 0 ? { fieldSet: {
						...h.name === void 0 ? {} : { name: h.name },
						...h.category === void 0 ? {} : { category: h.category },
						...h.icon === void 0 ? {} : { icon: h.icon }
					} } : {},
					...xe.plan ? { folders: xe.plan } : {},
					...we ? { author: we } : {},
					...h.xCol !== void 0 || h.yCol !== void 0 || h.coordType !== void 0 ? { coordSet: {
						...h.xCol === void 0 ? {} : { x: h.xCol },
						...h.yCol === void 0 ? {} : { y: h.yCol },
						...h.coordType === void 0 ? {} : { type: h.coordType }
					} } : {},
					...Array.isArray(m.detail.coordColumns) ? { coordColumns: m.detail.coordColumns } : {},
					...te ? { coordStat: {
						rows: ne,
						ok: O,
						bad: re
					} } : {}
				},
				...ve ? { crs: ve } : {}
			});
		}
	}
	return o;
}
// src/core/map/content/ownership.ts
var Ww = (e) => !!e && typeof e == "object" && !Array.isArray(e), Gw = (e) => Array.isArray(e) ? e.filter(Ww) : [], Kw = (e) => Gw(e).filter((e) => typeof e.id == "string" && Array.isArray(e.uses)), qw = (e) => e === "fvtt" || e === "uvtt";
function Jw(e, t, n) {
	let r = De(n), i = `${t}/`;
	if (!r || !r.item.startsWith(i)) return null;
	let a = r.item.slice(i.length);
	return a && !a.includes("/") ? {
		record: e,
		part: t,
		collection: a,
		id: r.id
	} : null;
}
var Yw = (e) => e.part ?? e.scene ?? "", Xw = [
	"walls",
	"lights",
	"sounds",
	"tiles",
	"tokens",
	"drawings",
	"regions",
	"notes",
	"templates"
], Zw = {
	walls: "墙",
	lights: "灯",
	sounds: "声音",
	tiles: "瓦片",
	notes: "图钉",
	regions: "区域",
	tokens: "棋子",
	drawings: "绘图",
	templates: "模板"
}, Qw = (e, t) => `${Zw[e] ?? e}「${[
	t.text,
	t.name,
	t._id
].find((e) => typeof e == "string" && e.trim())}」`, $w = (e) => `${e.slice(0, 6).join("、")}${e.length > 6 ? ` 等 ${e.length} 件` : ""}`, eT = (e) => Array.isArray(e.levels) ? e.levels.filter((e) => typeof e == "string") : typeof e.level == "string" ? [e.level] : [], tT = "defaultLevel0000", nT = (e) => e.files.find((t) => t.path === e.entry)?.hash, rT = (e, t) => `${nT(e) ?? e.id}|${Yw(t)}`;
function iT(e) {
	let t = Gw(e.levels), n = [], r = /* @__PURE__ */ new Map();
	for (let t of Xw) {
		let i = Gw(e[t]);
		i.some((e) => typeof e._id != "string") && n.push(t), r.set(t, new Set(i.flatMap((e) => typeof e._id == "string" ? [e._id] : [])));
	}
	let i = (e) => {
		let t = Ww(e.elevation) ? e.elevation.bottom : void 0;
		return t != null && Number.isFinite(Number(t)) ? Number(t) : null;
	};
	return {
		levels: t.length ? t.map((e) => ({
			id: String(e._id),
			name: String(e.name ?? ""),
			bottom: i(e)
		})) : [{
			id: tT,
			name: "",
			bottom: null
		}],
		objects: r,
		missing: n
	};
}
function aT(e, t) {
	let n;
	try {
		n = (hh(JSON.parse(e)).objects.get("scenes") ?? []).map((e) => e.value).filter(Ww);
	} catch (e) {
		return {
			state: "unreadable",
			why: `当初导入的原件读不懂（${e instanceof Error ? e.message : String(e)}）`
		};
	}
	let r = n.find((e) => e._id === t);
	if (!r) return {
		state: "unreadable",
		why: "当初导入的原件里找不到这个场景"
	};
	let i = iT(r);
	return i.missing.length ? {
		state: "unreadable",
		why: `当初导入的原件里有些${i.missing.map((e) => Zw[e] ?? e).join("、")}没有编号`
	} : {
		state: "known",
		levels: new Set(i.levels.map((e) => e.id)),
		objects: i.objects
	};
}
function oT(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of Kw(e)) if (r.reader === "fvtt") for (let e of r.uses) e.as === "data" && e.scene && t.includes(e.scene) && (e.origin === "root" || e.origin === "fragment") && n.set(rT(r, e), {
		key: rT(r, e),
		doc: r,
		part: Yw(e)
	});
	return [...n.values()];
}
var sT = (e) => {
	let t = Ww(e.flags) ? e.flags[O] : void 0;
	return Ww(t) && !!t.kept;
}, cT = {
	state: "unreadable",
	why: "当初导入的原件还没读出来"
};
function lT(e, t, n) {
	let r = Gw(e.scenes).find((e) => e._id === t) ?? {}, i = Kw(e.sources).filter((e) => qw(e.reader)).flatMap((e) => e.uses.flatMap((n) => n.scene === t && (n.as === "data" || n.as === "base") ? [{
		d: e,
		use: n
	}] : [])), a = i.filter((e) => e.use.origin === "root"), o = i.filter((e) => e.use.origin === "fragment"), s = i.filter((e) => !e.use.origin), c = (e) => ({
		record: e.d.id,
		use: e.use
	}), l = () => new Map(["walls", "lights"].map((e) => [e, new Set(Gw(r[e]).filter(sT).map((e) => String(e._id)))])), u = (e, t) => e.d.reader === "uvtt" ? {
		state: "known",
		levels: new Set(t.flatMap((e) => e.use.as === "base" && e.use.level ? [e.use.level] : [])),
		objects: l()
	} : n.get(rT(e.d, e.use)) ?? cT, d = a.find((e) => e.use.as === "data") ?? a[0], f = d ? new Set(a.map((e) => e.use.instance ?? "")).size > 1 ? {
		state: "unreadable",
		why: "这张图上有两份整图记录"
	} : u(d, a) : { state: "unknown" }, p = d ? {
		instance: d.use.instance ?? "",
		claims: a.map(c),
		index: f
	} : null, m = (e) => ({
		by: "unclear",
		why: e.state === "unreadable" ? e.why : "分不清"
	}), h = (e) => o.find((t) => t.use.level === e && t.use.as === "data") ?? o.find((t) => t.use.level === e), g = (e) => {
		let t = h(e);
		return t ? {
			by: "fragment",
			claim: c(t)
		} : d ? f.state === "known" ? f.levels.has(e) ? {
			by: "root",
			claim: c(d)
		} : { by: "user" } : m(f) : { by: s.length ? "legacy" : "user" };
	}, _ = new Map(Xw.map((e) => [e, new Map(Gw(r[e]).map((e) => [String(e._id), e]))])), v = (e, t, n) => e.state === "known" && !!e.objects.get(t)?.has(n);
	return {
		root: p,
		levelOwner: g,
		objectOwner: (e, t) => {
			let n = _.get(e)?.get(t), r = n ? eT(n).map(h) : [], i = r.filter((e) => !!e);
			if (i.length && r.every((e) => e && e.d.id === i[0].d.id)) {
				let n = u(i[0], i);
				return n.state === "known" ? v(n, e, t) ? {
					by: "fragment",
					claim: c(i[0])
				} : { by: "user" } : m(n);
			}
			return i.length ? [...i.map((e) => u(e, [e])), ...d ? [f] : []].some((n) => n.state !== "known" || v(n, e, t)) ? {
				by: "unclear",
				why: "它跨着原图和搬进来的楼层，分不清归哪份来源"
			} : { by: "user" } : d ? f.state === "known" ? v(f, e, t) ? {
				by: "root",
				claim: c(d)
			} : { by: "user" } : m(f) : { by: s.length ? "legacy" : "user" };
		}
	};
}
var uT = (e, t, n) => `${hw(e.record, ue(e.use), `${Yw(e.use)}/${t}`)}/${n}`, dT = (e) => e.origin !== "attachment", fT = (e) => e ? {
	origin: "root",
	instance: e
} : { origin: "attachment" };
function pT(e, t, n, r) {
	let { origin: i, instance: a, from: o, ...s } = n;
	return !t || !qw(e) ? s : r || n.scene !== t.scene ? {
		...s,
		origin: "attachment"
	} : {
		...s,
		...t.origin ? { origin: t.origin } : {},
		...t.instance ? { instance: t.instance } : {},
		...t.from ? { from: t.from } : {}
	};
}
var mT = [
	"edits",
	"notes",
	"lost"
];
function hT(e, t, n) {
	let r = {}, i = {};
	for (let a of mT) {
		let o = Object.entries(e[a] ?? {}), s = (r) => {
			let i = Jw(e.id, t, r);
			return !!i && n(i);
		}, c = o.filter(([e]) => s(e)), l = o.filter(([e]) => !s(e));
		c.length && (r[a] = Object.fromEntries(c)), l.length && (i[a] = Object.fromEntries(l));
	}
	return {
		taken: r,
		rest: i
	};
}
var gT = (e) => {
	let { edits: t, notes: n, lost: r, ...i } = e;
	return i;
}, _T = (e, t, n) => ({
	...gT(e),
	...hT(e, t, n).rest
});
function vT(e, t, n, r, i) {
	let a = lT(e, t, i), o = a.levelOwner(n), s = Gw(e.scenes).find((e) => e._id === t);
	if (o.by === "user") return {
		home: !1,
		branches: Xw.some((e) => Gw(s?.[e]).some((t) => eT(t).includes(n) && a.objectOwner(e, String(t._id)).by === "root"))
	};
	if (o.by === "legacy") return {
		home: !1,
		branches: !0
	};
	if (o.by === "unclear") return {
		home: !1,
		branches: !0,
		warn: `${o.why}：这一层以后不能并回原图，只能当别的图的楼层`
	};
	let c = o.by === "fragment" ? o.claim.use.from : {
		instance: o.claim.use.instance ?? "",
		level: n
	}, l = o.by === "root";
	if (!c?.instance) return {
		home: !1,
		branches: l
	};
	let u = Gw(Gw(e.scenes).find((e) => e._id === r)?.levels).some((e) => e._id === c.level) ? null : lT(e, r, i).root, d = u?.instance === c.instance && u.index.state === "known" && (o.claim.use.origin !== "fragment" || u.claims.some((t) => Kw(e.sources).find((e) => e.id === t.record)?.reader === "uvtt") || Xw.every((e) => Gw(s?.[e]).every((t) => !eT(t).includes(n) || a.objectOwner(e, String(t._id)).by !== "fragment" || u.index.state === "known" && !!u.index.objects.get(e)?.has(String(t._id)))));
	return {
		from: { ...c },
		home: !!d,
		branches: l
	};
}
function yT(e, t, n, r) {
	let i = lT(e, t, r), a = Gw(e.scenes).find((e) => e._id === t);
	return i.levelOwner(n).by === "fragment" ? $w(Xw.flatMap((e) => Gw(a?.[e]).filter((t) => !eT(t).length && i.objectOwner(e, String(t._id)).by !== "user").map((t) => Qw(e, t)))) : "";
}
function bT(e, t, n, r, i) {
	let a = lT(e, n.from, r), o = lT(t, n.to, r), s = Gw(t.scenes).find((e) => e._id === n.to), c = [], l = [];
	for (let [e, t] of n.arrived) for (let n of Gw(s?.[e])) {
		let r = String(n._id);
		if (!t.has(r)) continue;
		let i = a.objectOwner(e, r).by, s = o.objectOwner(e, r).by;
		i !== "fragment" && i !== "root" && (s === "root" ? c.push(`${Qw(e, n)}（编号 ${r}）`) : s === "unclear" && o.root && o.root.index.state !== "known" && l.push(Qw(e, n)));
	}
	return c.length ? `「${i}」的原件里已经有同编号的东西，搬进去会被当成原件的，以后一覆盖就没了，没有搬：${$w(c)}` : l.length ? `「${i}」当初导入的原件现在读不到，没法确认搬进去的东西会不会被当成原件的，没有搬：${$w(l)}` : "";
}
function xT(e, t, n, r, i, a) {
	let o = r.from?.instance, s = (t) => {
		for (let n of Kw(e.sources)) for (let e of n.uses) if (e.as === "data" && t(e)) return JSON.stringify(hT(n, Yw(e), (e) => e.collection === i && e.id === a).taken);
		return "{}";
	};
	return s((e) => e.scene === t && e.origin === "root" && e.instance === o) === s((e) => e.scene === n.scene && e.level === n.level && e.origin === "fragment" && e.from?.instance === o);
}
function ST(e, t) {
	let n = [], r = [], i = [], a = [], o = 0, s = 0, c = (e) => !!t.arrived.get(e.collection)?.has(e.id), l = (e) => !!t.went.get(e.collection)?.has(e.id), u = (e, n, i, a) => {
		for (let [o, s] of t.went) {
			let t = `${Yw(n)}/${o}`, c = hw(e.id, ue(n), t), l = hw(i.id, ue(a), t);
			for (let e of s) r.push([`${c}/${e}`, `${l}/${e}`]);
		}
	}, d = (e, n) => {
		let { level: r, instance: a, from: o, ...s } = n, l = {
			...structuredClone(s),
			scene: t.to,
			level: t.now,
			part: Yw(n),
			origin: "fragment",
			...t.leaving.from ? { from: { ...t.leaving.from } } : {}
		}, d = {
			...structuredClone(gT(e)),
			...structuredClone(hT(e, Yw(n), c).taken),
			id: op(),
			uses: [l]
		};
		i.push(d), u(e, n, d, l);
	}, f = e.flatMap((e) => {
		if (!Ww(e) || !Array.isArray(e.uses)) return [e];
		let r = e, i = qw(r.reader), u = r.reader === "uvtt" && r.uses.some((e) => e.as === "base" && e.scene === t.from && e.level === t.level), f = r, p = (e, n) => {
			r.uses.some((n) => n !== e && n.as === "data" && Yw(n) === Yw(e) && n.scene !== t.from) || (f = _T(f, Yw(e), n));
		}, m = [];
		for (let e of r.uses) {
			if (e.as === "notes") {
				m.push(e);
				continue;
			}
			let f = e.scene === t.from, h = r.reader === "fvtt" && e.as === "data" && e.origin !== "attachment";
			if (!f || !(e.level === t.level || u && !e.level)) {
				f && !e.level && (s++, h && e.origin !== "fragment" && t.leaving.branches && (d(r, e), p(e, l))), m.push(e);
				continue;
			}
			if (o++, h && e.origin === "root" && !t.whole) {
				let { level: t, ...n } = e;
				m.push(n), d(r, e), p(e, l);
				continue;
			}
			if (i && e.origin === "root" && t.whole && !t.leaving.branches) continue;
			if (h && e.origin === "fragment" && t.leaving.home) {
				a.push({
					doc: r,
					use: e
				}), p(e, c);
				continue;
			}
			if (h && r.uses.length > 1) {
				d(r, e), p(e, c);
				continue;
			}
			let g;
			if (i && e.origin === "fragment" && t.leaving.home) {
				let { level: n, from: r, ...i } = e;
				g = {
					...i,
					scene: t.to,
					...e.as === "base" ? { level: t.now } : {},
					origin: "root",
					instance: t.leaving.from.instance
				};
			} else if (i && e.origin !== "attachment") {
				let { instance: n, from: r, ...i } = e;
				g = {
					...i,
					scene: t.to,
					level: t.now,
					origin: "fragment",
					...t.leaving.from ? { from: { ...t.leaving.from } } : {}
				};
			} else g = {
				...e,
				scene: t.to,
				level: t.now
			};
			n.push([cp(r.id, e), cp(r.id, g)]), m.push(g);
		}
		return m.length ? [{
			...f,
			uses: m
		}] : r.uses.length ? [] : [r];
	});
	for (let { doc: e, use: n } of a) f = f.map((r) => {
		let i = r, a = Ww(r) && i.reader === "fvtt" ? i.uses?.find((e) => e.as === "data" && e.scene === t.to && e.origin === "root" && e.instance === t.leaving.from.instance) : void 0;
		if (!a) return r;
		u(e, n, i, a);
		let { rest: o } = hT(i, Yw(a), c), { taken: s } = hT(e, Yw(n), c), l = gT(i);
		for (let e of mT) (o[e] || s[e]) && (l[e] = {
			...o[e],
			...s[e]
		});
		return l;
	});
	return {
		sources: CT([...f, ...i], t.to),
		pairs: n,
		keys: r,
		count: o,
		kept: s
	};
}
function CT(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let i of e) {
		let e = i, a = Ww(i) && e.reader === "fvtt" && e.uses?.length && e.uses.every((e) => e.scene === t && e.origin === "fragment" && e.from) ? e.uses[0] : null, o = a ? JSON.stringify([
			nT(e),
			a.from.instance,
			Yw(a)
		]) : null, s = o ? n.get(o) : void 0;
		if (s === void 0) {
			o && n.set(o, r.length), r.push(i);
			continue;
		}
		let c = r[s], l = {
			...gT(c),
			uses: [...c.uses, ...e.uses]
		};
		for (let t of mT) (c[t] || e[t]) && (l[t] = {
			...c[t],
			...e[t]
		});
		r[s] = l;
	}
	return r;
}
var wT = (e) => {
	let t = e.package;
	return typeof t?.id == "string" && t.id ? t.id : void 0;
}, TT = (e) => [...e].sort(), ET = (e) => JSON.stringify(TT(e.map((e) => JSON.stringify(TT(e))))), DT = "这张图是早先版本导入的，分不清是整张导入的还是后来挂上去的，不能覆盖；可以另存为新";
function OT(e, t, n, r) {
	let i = t.filter((t) => t.location?.kind !== "library" && t.reader === e.kind).flatMap((e) => e.uses.flatMap((t) => t.scene && n.has(t.scene) ? [{
		d: e,
		u: t,
		scene: t.scene
	}] : [])), a = (e) => [...new Set(e.map((e) => e.scene).reverse())], o = (e) => e.map((e) => `「${r(e)}」`).join(""), s = (e, t) => ({
		repeat: !0,
		target: null,
		near: e,
		why: `${t}；可以跳过或另存为新`
	});
	if (e.kind === "fvtt") {
		let t = i.filter((t) => t.u.part === e.scene && (t.u.as === "data" || t.u.as === "base")), n = t.filter((e) => e.u.origin === "root"), r = n.filter((t) => wT(t.d) === e.pack), c = r.length ? r : e.pack ? n.filter((e) => !wT(e.d)) : n;
		if (new Set(c.map((e) => wT(e.d))).size > 1) return s(a(c), `${o(a(c))}来自不同的包，场景编号却一样，分不清要覆盖哪一张`);
		if (c.length) return {
			repeat: !0,
			target: a(c)[0],
			near: a(c)
		};
		let l = t.filter((t) => !t.u.origin && !(e.pack && wT(t.d) && wT(t.d) !== e.pack));
		return l.length ? {
			repeat: !0,
			target: a(l)[0],
			near: a(l),
			why: DT
		} : {
			repeat: !1,
			target: null,
			near: []
		};
	}
	let c = i.filter((e) => e.u.as === "base"), l = new Set(e.groups.flat()), u = (e) => nT(e) ?? e.id, d = /* @__PURE__ */ new Map();
	for (let { d: e, u: t, scene: n } of c) if (t.origin === "root") {
		let r = d.get(n) ?? {
			scene: n,
			instances: /* @__PURE__ */ new Set(),
			levels: /* @__PURE__ */ new Map()
		};
		d.delete(n), d.set(n, r), r.instances.add(t.instance ?? ""), r.levels.set(t.level ?? "", [...r.levels.get(t.level ?? "") ?? [], u(e)]);
	}
	for (let e of d.values()) {
		let t = /* @__PURE__ */ new Map();
		for (let { d: n, u: r, scene: i } of c) if (r.origin === "fragment" && r.from && e.instances.has(r.from.instance) && !e.levels.has(r.from.level)) {
			let e = t.get(r.from.level) ?? {
				scenes: /* @__PURE__ */ new Set(),
				files: []
			};
			e.scenes.add(i), e.files.push(u(n)), t.set(r.from.level, e);
		}
		for (let [n, r] of t) r.scenes.size === 1 && e.levels.set(n, r.files);
	}
	let f = [...d.values()].reverse().map((e) => ({
		...e,
		groups: [...e.levels.values()]
	})), p = ET(e.groups), m = f.filter((e) => ET(e.groups) === p), h = f.filter((e) => e.groups.flat().some((e) => l.has(e))), g = h.map((e) => e.scene), _ = a(c.filter((e) => !e.u.origin && l.has(u(e.d))));
	if (m.length) return {
		repeat: !0,
		target: m[0].scene,
		near: g
	};
	if (!h.length) return _.length ? {
		repeat: !0,
		target: _[0],
		near: _,
		why: DT
	} : {
		repeat: !1,
		target: null,
		near: []
	};
	if (_.length) return s([...g, ..._], `${o([...g, ..._])}都用着其中的文件，有的是早先版本导入的，分不清要覆盖哪一张`);
	if (new Set(h.map((e) => ET(e.groups))).size > 1) return s(g, `${o(g)}都只有一部分文件和这次的相同，分不清要覆盖哪一张`);
	let v = h[0], y = (e, t) => t.filter((t) => t.some((t) => e.includes(t)));
	return v.groups.some((t) => y(t, e.groups).length > 1) || e.groups.some((e) => y(e, v.groups).length > 1) ? s(g, `和${o([v.scene])}只有一部分文件相同，楼层和版本的分法对不上`) : v.groups.filter((t) => !y(t, e.groups).length).length > e.groups.filter((e) => !y(e, v.groups).length).length || v.groups.some((t) => {
		let n = y(t, e.groups)[0];
		return !!n && n.length < t.length;
	}) ? {
		repeat: !0,
		target: v.scene,
		near: g,
		why: `这次只给了${o([v.scene])}原来的一部分文件，缺的不能当成要删掉，不能覆盖；可以跳过或另存为新`
	} : {
		repeat: !0,
		target: v.scene,
		near: g,
		partial: !0
	};
}
function kT(e, t, n) {
	let r = iT(e);
	return {
		levels: r.levels,
		objects: t === "uvtt" ? null : r.objects,
		more: n
	};
}
function AT(e, t) {
	let n = iT(e), r = new Set(n.levels.map((e) => e.id));
	if (n.levels.length !== t.levels.length + t.more || t.levels.some((e) => !r.has(e.id))) return "楼层";
	if (t.objects) {
		for (let [e, r] of n.objects) if ([...r].some((n) => !t.objects.get(e)?.has(n))) return Zw[e] ?? e;
	}
	return null;
}
function jT(e, t, n) {
	let r = (n) => Gw(e[n]).filter((e) => e.scene === t);
	return [
		Gw(e.scenes).filter((e) => e._id === t),
		Kw(e.sources).filter((e) => e.uses.some((e) => e.scene === t || !!n && e.from?.instance === n)),
		r("layers"),
		r("positions")
	];
}
function MT(e, t, n, r) {
	let i = Gw(e.scenes).find((e) => e._id === t), a = lT(e, t, n), o = Gw(i?.levels), s = {
		target: t,
		instance: a.root?.instance ?? "",
		notes: [],
		records: [...new Set((a.root?.claims ?? []).map((e) => e.record))],
		replaced: {
			levels: [],
			objects: []
		},
		kept: {
			levels: [],
			objects: []
		},
		levels: /* @__PURE__ */ new Map(),
		paired: /* @__PURE__ */ new Map(),
		dropped: [],
		clash: [],
		gone: [],
		incoming: r,
		seen: ""
	}, c = (n) => ({
		...s,
		...n ? { blocked: n } : {},
		seen: JSON.stringify([
			jT(e, t, s.instance),
			r.levels.map((e) => [e.name, e.files ?? null]),
			r.more,
			r.objects && [...r.objects].map(([e, t]) => [e, [...t]]),
			n ?? ""
		])
	});
	if (!i) return c("要覆盖的地图不在了");
	if (!a.root) return c(DT);
	if (a.root.index.state !== "known") return c(`${a.root.index.state === "unreadable" ? a.root.index.why : "原件读不到"}，分不清哪些东西是后来加的，不能覆盖；可以另存为新`);
	let l = [];
	for (let e of Xw) for (let n of Gw(i[e])) {
		let i = {
			scene: t,
			collection: e,
			id: String(n._id)
		}, o = a.objectOwner(e, i.id).by, c = !!r.objects?.get(e)?.has(i.id);
		(o === "unclear" || o === "legacy") && l.push(Qw(e, n)), o === "root" ? (s.replaced.objects.push(i), c || s.gone.push(i)) : (s.kept.objects.push(i), c && s.clash.push(i));
	}
	let u = new Set(o.map((e) => String(e._id)).filter((e) => a.levelOwner(e).by === "root"));
	s.replaced.levels = [...u], s.kept.levels = o.map((e) => String(e._id)).filter((e) => !u.has(e));
	let d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = (e) => u.has(String(e._id)) && !f.has(String(e._id)), m = (e, t) => {
		e && (f.set(String(e._id), t), d.set(String(e._id), t));
	}, h = (n) => Kw(e.sources).flatMap((e) => e.uses.some((e) => e.as === "base" && e.scene === t && e.origin === "root" && e.level === n) ? [nT(e) ?? ""] : []), g = new Map(r.levels.flatMap((e) => {
		let t = e.files?.length ? o.filter((t) => p(t) && h(String(t._id)).some((t) => e.files.includes(t))) : [];
		return t.length === 1 ? [[e.id, t[0]]] : [];
	}));
	for (let e of r.levels) {
		let t = g.get(e.id);
		t && p(t) && (e.files.every((e) => h(String(t._id)).includes(e)) || s.notes.push(`会更新：${e.name}`), m(t, e.id));
	}
	let _ = new Set(f.values()), v = r.levels.filter((e) => !_.has(e.id)).filter((e) => {
		let t = o.find((t) => t._id === e.id && p(t));
		return m(t, e.id), !t;
	}), y = o.filter(p), b = (e) => String(e.name ?? ""), x = (e) => y.filter((t) => b(t) === e).length === 1 && v.filter((t) => t.name === e).length === 1;
	for (let e of v) e.name && x(e.name) && (e.files && s.notes.push(`会更新：${e.name}`), m(y.find((t) => b(t) === e.name), e.id));
	let S = (e) => {
		let t = Ww(e.elevation) ? e.elevation.bottom : void 0;
		return t != null && Number.isFinite(Number(t)) ? Number(t) : null;
	}, C = (e, t, n) => `${e || "没有名字的层"}${t !== null && n.filter((t) => t === e).length > 1 ? `（底高 ${t}）` : ""}`, w = o.map(b), T = r.levels.map((e) => e.name), E = new Set(f.values());
	for (let e of v) E.has(e.id) || s.notes.push(`会多出：${C(e.name, e.bottom, T)}`);
	for (let e of s.kept.levels) r.levels.some((t) => t.id === e) && d.set(e, op());
	let D = [];
	for (let n of o) {
		let a = String(n._id);
		if (!u.has(a) || f.has(a)) continue;
		let c = (e) => Math.abs((e.bottom ?? r.levels.indexOf(e)) - (S(n) ?? o.indexOf(n))), l = r.levels.reduce((e, t) => c(t) < c(e) ? t : e), p = S(n) !== null && r.levels.every((e) => e.bottom !== null), m = w.filter((e) => e === b(n)).length > 1 || T.filter((e) => e === b(n)).length > 1, h = r.levels.length > 1 && (p ? r.levels.filter((e) => c(e) === c(l)).length > 1 : m);
		d.set(a, l.id), s.dropped.push({
			id: a,
			name: String(n.name ?? "")
		});
		let g = s.kept.objects.filter((e) => {
			let t = Gw(i[e.collection]).find((t) => t._id === e.id);
			return !!t && eT(t).includes(a);
		}).length + ["layers", "positions"].flatMap((t) => Gw(e[t])).filter((e) => e.scene === t && e.level === a).length;
		g && h && D.push(`「${C(b(n), S(n), w)}」上的 ${g} 件`), s.notes.push(`会去掉：${C(b(n), S(n), w)}${g && !h ? `；你放在上面的 ${g} 件东西挪到「${l.name ? C(l.name, l.bottom, T) : "第一层"}」` : ""}`);
	}
	return s.levels = d, s.paired = f, l.length ? c(`有些东西分不清归哪份来源，不能覆盖：${$w(l)}；可以另存为新`) : D.length ? c(`你放在这几层上的东西，分不清该挪到新文件的哪一层，不能覆盖：${$w(D)}；可以跳过或另存为新`) : s.clash.length ? c(`图上有和新文件同编号的东西，覆盖后会混在一起，不能覆盖：${$w(s.clash.map((e) => Qw(e.collection, Gw(i[e.collection]).find((t) => t._id === e.id))))}；可以另存为新`) : c();
}
function NT(e, t, n) {
	let r = [], i = new Set(t.incoming.levels.map((e) => e.id)), a = new Set(t.paired.values()), o = (e) => {
		let n = t.incoming.levels.filter((t) => !a.has(t.id) && t.files?.includes(e));
		return n.length === 1 ? n[0].id : void 0;
	}, s = (e, n) => {
		if (n.from?.instance !== t.instance) return n;
		let r = t.paired.get(n.from.level) ?? (i.has(n.from.level) ? n.from.level : e.reader === "uvtt" ? o(nT(e) ?? "") : void 0);
		if (r) return {
			...n,
			from: {
				...n.from,
				level: r
			}
		};
		let { from: a, ...s } = n;
		return s;
	};
	return {
		sources: Gw(e).flatMap((e) => {
			let i = e;
			if (!Array.isArray(i.uses)) return [e];
			let a = n.has(i.id), o = (e) => !a && e.scene === t.target && e.origin === "root", c = i.uses.filter((e) => !o(e)), l = i.uses.filter(o);
			if (l.length && !c.length) return [];
			let u = i;
			for (let e of l) e.as === "data" && !c.some((t) => t.as === "data" && Yw(t) === Yw(e)) && (u = _T(u, Yw(e), () => !0));
			let d = c.map((e) => {
				if (a) return e.scene === t.target && e.origin === "root" ? {
					...e,
					instance: t.instance
				} : e;
				let n = s(i, e);
				if (n.as !== "notes" && n.scene === t.target && n.level && t.levels.has(n.level)) {
					let e = {
						...n,
						level: t.levels.get(n.level)
					};
					r.push([cp(i.id, n), cp(i.id, e)]), n = e;
				}
				return n;
			});
			return [{
				...u,
				uses: d
			}];
		}),
		renamed: r
	};
}
function PT(e, t) {
	let n = e.map((e) => {
		let n = /* @__PURE__ */ new Map();
		for (let r of Kw(e.sources)) for (let i of r.uses) i.scene === e.scene && i.origin === "root" && i.instance && !n.has(i.instance) && n.set(i.instance, t());
		return n;
	}), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let [t, n] of e) r.set(t, [...r.get(t) ?? [], n]);
	return e.map((e, t) => e.sources.map((i) => {
		if (!Array.isArray(i.uses)) return i;
		let a = i.uses.map((i) => {
			if (i.scene !== e.scene) return i;
			let a = i.instance ? n[t].get(i.instance) : void 0, o = i.from ? r.get(i.from.instance) : void 0, s = i.from ? n[t].get(i.from.instance) ?? (o?.length === 1 ? o[0] : void 0) : void 0, { from: c, ...l } = i;
			return a || i.from ? {
				...l,
				...a ? { instance: a } : {},
				...s ? { from: {
					...i.from,
					instance: s
				} } : {}
			} : i;
		});
		return {
			...i,
			uses: a
		};
	}));
}
// src/core/map/content/legacy-objects.ts
var FT = (e) => !!e && typeof e == "object" && !Array.isArray(e), IT = /\/(walls|lights|sounds|tiles|tokens|drawings|regions|notes)$/, LT = /* @__PURE__ */ new WeakMap();
function RT(e) {
	if (!Array.isArray(e)) return /* @__PURE__ */ new Map();
	let t = LT.get(e);
	return t || (t = new Map(e.flatMap((e) => FT(e) && typeof e.id == "string" && (e.reader === "fvtt" || e.reader === "uvtt") && Array.isArray(e.uses) ? [[e.id, e.uses.filter((e) => FT(e) && dT(e))]] : [])), LT.set(e, t)), t;
}
function zT(e, t) {
	let n = gw(t), r = n ? RT(e).get(n.source) : void 0, i = n ? IT.exec(n.item)?.[1] : void 0;
	if (!n || !r || !i) return null;
	let a = r.find((e) => hw(n.source, ue(e), n.item) === t)?.scene;
	return a ? {
		scene: a,
		field: i
	} : null;
}
function BT(e, t, n) {
	let r = zT(e, t.id);
	if (!r) return !1;
	let i = (Array.isArray(n) ? n : []).find((e) => FT(e) && e._id === r.scene), a = i && Array.isArray(i[r.field]) ? new Set(i[r.field].map((e) => FT(e) ? e._id : null)) : null, o = t.features.length ? null : JT(e, r.scene);
	return !!a && (t.features.some((e) => a.has(String(e.id))) || !!o && [...a].some((e) => !!o(r.field, String(e))?.removed));
}
function VT(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = zT(e, r.id);
		if (t) for (let e of r.features) {
			let i = HT(t.scene, t.field, String(e.id)), a = {
				key: `${r.id}/${String(e.id)}`,
				layer: r,
				feature: e
			}, o = n.get(i);
			o ? o.push(a) : n.set(i, [a]);
		}
	}
	return n;
}
var HT = (e, t, n) => `${e}|${t}|${n}`;
function UT(e, t) {
	let n = t;
	if (n.kind !== "feature" || !n.layer || !n.feature) return t;
	let r = zT(e, n.layer);
	return r ? {
		kind: "embedded",
		...r,
		id: n.feature
	} : t;
}
function WT(e, t) {
	let n = t;
	return n.kind !== "embedded" || !n.scene || !n.field || !n.id ? [] : [...RT(e)].flatMap(([e, t]) => t.filter((e) => e.as === "data" && e.scene === n.scene).map((t) => ({
		kind: "feature",
		layer: hw(e, ue(t), `${t.part ?? t.scene}/${n.field}`),
		feature: n.id
	})));
}
function GT(e, t) {
	let n = UT(e.sources, t);
	if (n === t) return t;
	let r = n, i = (Array.isArray(e.scenes) ? e.scenes : []).find((e) => FT(e) && e._id === r.scene);
	return JT(e.sources, r.scene)?.(r.field, r.id)?.removed ? t : i && Array.isArray(i[r.field]) && i[r.field].some((e) => FT(e) && e._id === r.id) ? n : t;
}
function KT(e, t) {
	let n = gw(t.layer), r = n && Array.isArray(e) ? e.find((e) => FT(e) && e.id === n.source) : void 0, i = FT(r?.edits) ? r.edits[Me(n.item, t.feature)] : void 0;
	return FT(i) && FT(i.properties) && i.properties.note !== void 0;
}
var qT = /* @__PURE__ */ new Set([
	"note",
	"images",
	"relatedPlaces",
	"links",
	"library"
]);
function JT(e, t) {
	if (!Array.isArray(e)) return null;
	let n = YT.get(e);
	n || YT.set(e, n = /* @__PURE__ */ new Map());
	let r = n.get(t);
	return r === void 0 && n.set(t, r = XT(e, t)), r;
}
var YT = /* @__PURE__ */ new WeakMap();
function XT(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
	for (let [i, a] of RT(e)) {
		let o = e.find((e) => FT(e) && e.id === i);
		for (let e of a) {
			if (e.as !== "data" || e.scene !== t) continue;
			let i = `${e.part ?? e.scene}/`;
			for (let [e, t] of Object.entries(o.edits ?? {})) {
				let r = De(e), a = r?.item.startsWith(i) ? r.item.slice(i.length) : null;
				if (!r || !a) continue;
				let o = FT(t.properties) ? Object.fromEntries(Object.entries(t.properties).filter(([e]) => !qT.has(e.replace(/^-=/, "")))) : void 0;
				n.set(`${a}:${r.id}`, t.$deleted ? { removed: !0 } : {
					...o ? { props: o } : {},
					...FT(t.geometry) ? { geometry: t.geometry } : {}
				});
			}
			if (o.view) for (let t of [
				"walls",
				"lights",
				"sounds",
				"tokens",
				"drawings",
				"regions",
				"notes"
			]) ie(o, `${i}${t}`, ue(e)).removed && r.add(t);
		}
	}
	return n.size || r.size ? (e, t) => r.has(e) ? { removed: !0 } : n.get(`${e}:${t}`) ?? null : null;
}
function ZT(e, t) {
	if (!t?.props) return e;
	let n = D(e);
	return _(n, t.props), n;
}
// src/core/map/note-kids.ts
var QT = (e) => !!e && typeof e == "object" && !Array.isArray(e), $T = (e) => Array.isArray(e) ? e.filter(QT) : [], Z = (e) => typeof e == "string" ? e : "", eE = (e) => QT(e.flags) && QT(e.flags["trpg-assistant"]) ? e.flags[O] : {}, tE = (e, t) => ({
	...e,
	flags: {
		...QT(e.flags) ? e.flags : {},
		[O]: t
	}
}), nE = (e) => e.type === "JournalEntry", rE = (e) => {
	let t = eE(e);
	if (!Z(e.folder)) return tE(e, {
		...t,
		top: !0
	});
	if (t.top === void 0) return e;
	let { top: n, ...r } = t;
	return tE(e, r);
}, iE = (e) => QT(e) && nE(e) ? Z(eE(e).note) : "";
function aE(e) {
	let t = new Map($T(e.journal).map((e) => [Z(e._id), e])), n = /* @__PURE__ */ new Map();
	for (let r of $T(e.folders)) {
		let e = t.get(iE(r));
		e && Z(e.folder) === Z(r._id) && $T(e.pages).length <= 1 && !n.has(Z(e._id)) && n.set(Z(e._id), r);
	}
	return n;
}
function oE(e, t) {
	return tE({
		_id: t,
		name: Z(e.name) || "没有名字的笔记",
		type: "JournalEntry",
		folder: Z(e.folder) || null,
		description: "",
		sorting: "a",
		sort: Number(e.sort) || 0,
		color: null,
		flags: {}
	}, { note: Z(e._id) });
}
function sE(e, t, n) {
	let r = aE(e).get(t);
	if (r) return {
		raw: e,
		folder: Z(r._id)
	};
	let i = $T(e.journal).find((e) => e._id === t);
	if (!i) throw Error("笔记不存在");
	if ($T(i.pages).length > 1) throw Error("好几页的日志不能带下级");
	if (!n) throw Error("没能建出装下级的文件夹");
	let a = Z(n._id);
	return {
		folder: a,
		raw: {
			...e,
			folders: [...$T(e.folders), n],
			journal: $T(e.journal).map((e) => e === i ? rE({
				...e,
				folder: a
			}) : e)
		}
	};
}
function cE(e, t) {
	let n = Z(t._id), r = Z(t.folder) || null, i = iE(t);
	return {
		...e,
		folders: $T(e.folders).filter((e) => e !== t).map((e) => nE(e) && e.folder === n ? {
			...e,
			folder: r
		} : e),
		journal: $T(e.journal).map((e) => e.folder === n ? rE({
			...e,
			folder: r,
			...e._id === i ? { sort: t.sort } : {}
		}) : e)
	};
}
function lE(e, t) {
	let n = aE(e).get(t);
	return n ? cE(e, n) : e;
}
function uE(e) {
	let t = aE(e);
	if (!t.size) return e;
	let n = /* @__PURE__ */ new Set(), r = new Set(t.keys()), i = /* @__PURE__ */ new Map();
	for (let a of $T(e.journal)) {
		let e = Z(a._id);
		r.has(e) && i.set(e, Z(a.name)), Z(a.folder) && t.get(e)?._id !== a.folder && n.add(Z(a.folder));
	}
	for (let t of $T(e.folders)) nE(t) && Z(t.folder) && n.add(Z(t.folder));
	let a = /* @__PURE__ */ new Map(), o = [];
	for (let [e, r] of t) n.has(Z(r._id)) ? i.get(e) && i.get(e) !== r.name && a.set(Z(r._id), i.get(e)) : o.push(Z(r._id));
	let s = a.size ? {
		...e,
		folders: $T(e.folders).map((e) => a.has(Z(e._id)) ? {
			...e,
			name: a.get(Z(e._id))
		} : e)
	} : e;
	for (let e of o) s = cE(s, $T(s.folders).find((t) => t._id === e));
	return s;
}
function dE(e, t, n, r) {
	let i = aE(e).get(t);
	if (!i) throw Error("这一篇没有下级");
	let a = /* @__PURE__ */ new Set([Z(i._id)]);
	for (let t = !0; t;) {
		t = !1;
		for (let n of $T(e.folders)) nE(n) && a.has(Z(n.folder)) && !a.has(Z(n._id)) && (a.add(Z(n._id)), t = !0);
	}
	let o = new Map([...a].map((e) => [e, n()])), s = $T(e.journal).filter((e) => a.has(Z(e.folder))), c = new Map(s.map((e) => [Z(e._id), n()])), l = s.map((e) => ({
		...r(e, c.get(Z(e._id))),
		folder: o.get(Z(e.folder))
	})).map((e) => e._id === c.get(t) ? {
		...e,
		name: `${Z(e.name)}（副本）`
	} : e), u = $T(e.folders).filter((e) => a.has(Z(e._id))).map((e) => {
		let t = eE(e), n = Z(t.note), r = tE({
			...structuredClone(e),
			_id: o.get(Z(e._id))
		}, n && c.has(n) ? {
			...t,
			note: c.get(n)
		} : t);
		return e === i ? {
			...r,
			name: `${Z(e.name)}（副本）`,
			sort: (Number(e.sort) || 0) + 1
		} : {
			...r,
			folder: o.get(Z(e.folder))
		};
	});
	return {
		note: c.get(t),
		raw: {
			...e,
			journal: [...$T(e.journal), ...l],
			folders: [...$T(e.folders), ...u]
		}
	};
}
// src/core/map/ref-images.ts
var fE = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function pE(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) fE(n) && typeof n.src == "string" && n.src && t.push({
		src: n.src,
		...typeof n.title == "string" && n.title ? { title: n.title } : {}
	});
	return t;
}
function mE(e) {
	return {
		type: "image",
		href: {
			type: "external",
			url: e.src
		},
		...e.title ? { title: e.title } : {}
	};
}
function hE(e) {
	if (!fE(e) || e.type !== "image" || !fE(e.href)) return null;
	let t = typeof e.href.url == "string" ? e.href.url : typeof e.href.path == "string" ? e.href.path : "";
	return t ? {
		src: t,
		...typeof e.title == "string" && e.title ? { title: e.title } : {}
	} : null;
}
// src/core/map/note-visibility.ts
var gE = (e) => !!e && typeof e == "object" && !Array.isArray(e), _E = "trpg-assistant", vE = (e) => {
	let t = gE(e.flags) ? e.flags[_E] : null;
	return gE(t) ? t : {};
};
function yE(e, t) {
	if (vE(e).secret === !0) return !0;
	let n = t ?? (Array.isArray(e.pages) && e.pages.length === 1 && gE(e.pages[0]) ? e.pages[0] : null);
	return !!n && vE(n).secret === !0;
}
function bE(e) {
	return e.includes("{@trpgSecret ") ? r(e).map((e) => e.kind === "text" ? e.text : e.tag === "trpgSecret" ? "" : `{@${e.tag}${e.content ? ` ${bE(e.content)}` : ""}}`).join("") : e;
}
var xE = (e) => gE(e) && (e.type === "trpgSecret" || e.type === "trpgHtml" && e.secret === !0 || typeof e.t == "string" && Array.isArray(e.m) && e.m.includes("secret")), SE = (e) => typeof e == "string" ? bE(e) : Array.isArray(e) ? e.filter((e) => !xE(e)).map(SE) : gE(e) ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, SE(t)])) : e, CE = /* @__PURE__ */ new WeakMap();
function wE(e) {
	if (!gE(e) && !Array.isArray(e)) return SE(e);
	let t = CE.get(e);
	return t || (t = SE(e), CE.set(e, t)), t;
}
// src/core/map/journal.ts
var Q = (e) => !!e && typeof e == "object" && !Array.isArray(e), TE = (e) => Array.isArray(e) ? e : [], EE = (e) => typeof e == "string" ? e : "", DE = (e) => {
	let t = Q(e.flags) ? e.flags[O] : null;
	return Q(t) ? t : {};
}, OE = (e, t) => {
	let n = { ...DE(e) };
	for (let [e, r] of Object.entries(t)) r === void 0 ? delete n[e] : n[e] = r;
	return {
		...e,
		flags: {
			...Q(e.flags) ? e.flags : {},
			[O]: n
		}
	};
}, kE = "JournalEntry", AE = /* @__PURE__ */ new Set([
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
]), jE = (e) => e.includes("{@") ? Ge(e).map((e) => e.type === "text" ? e.text : e.type === "hardBreak" ? "\n" : e.type === "pill" ? a(String(e.attrs?.raw)) : "").join("") : e, ME = /* @__PURE__ */ new WeakMap();
function NE() {
	ME = /* @__PURE__ */ new WeakMap();
}
function PE(e) {
	if (typeof e == "string") return jE(e);
	if (!e || typeof e != "object" || e.type === "trpgTable" || e.type === "trpgRow") return "";
	let t = ME.get(e);
	if (t !== void 0) return t;
	let n;
	return n = Array.isArray(e) ? e.map(PE).filter(Boolean).join("\n") : e.type === "trpgText" ? TE(e.runs).map((e) => Q(e) ? typeof e.t == "string" ? e.t : jE(EE(e.raw)) : "").join("") : e.type === "trpgHtml" ? EE(e.html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : Object.entries(e).filter(([e]) => !AE.has(e)).map(([, e]) => PE(e)).filter(Boolean).join("\n"), ME.set(e, n), n;
}
function FE(e, t, n, r) {
	if (!Q(t)) return null;
	let i = Ne(t, r), a = Q(t.text) ? t.text : null, o = i && (Le(t) || Array.isArray(DE(t).entries) || (EE(t.type) || "text") === "text") ? i : null;
	return {
		id: EE(t._id) || `#${n}`,
		name: EE(t.name),
		type: EE(t.type) || "text",
		entries: o,
		imported: Le(t),
		src: EE(t.src) || null,
		exact: !0,
		secret: yE(e, t),
		readable: !!(o || EE(t.src) || a && typeof a.content == "string")
	};
}
function IE(e, t = {}) {
	let n = t.sight === "limited", r = t.env ?? Ue({ journal: e }), i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	if (n) for (let t of TE(e)) {
		if (!Q(t) || typeof t._id != "string" || !t._id) continue;
		let e = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
		TE(t.pages).forEach((r, i) => {
			if (!Q(r)) return;
			let a = EE(r._id) || `#${i}`;
			e.add(a), yE(t, r) || n.add(a);
		}), o.set(t._id, e), yE(t) || a.set(t._id, n);
	}
	let s = (e, t) => {
		let n = o.get(e);
		if (!n) return !1;
		let r = a.get(e);
		return !r || t !== void 0 && n.has(t) && !r.has(t);
	};
	for (let t of TE(e)) {
		if (!Q(t) || typeof t._id != "string" || !t._id || n && yE(t)) continue;
		let e = DE(t), a = TE(t.pages).map((e, t) => ({
			p: e,
			i: t,
			sort: Number(e?.sort) || 0
		})).sort((e, t) => e.sort - t.sort || e.i - t.i).filter((e) => !n || Q(e.p) && !yE(t, e.p)), o = a.map((e) => FE(t, e.p, e.i, r)).filter((e) => !!e).map((e) => {
			if (!n) return e;
			let t = e.entries ? ce(wE(e.entries), (e) => (e.kind === "note" || e.kind === "heading") && s(e.note, e.page)) : null;
			return {
				...e,
				entries: t,
				exact: JSON.stringify(t) === JSON.stringify(e.entries)
			};
		}), c = a[0]?.p, l = /* @__PURE__ */ new Map();
		if (Q(c)) for (let e of TE(DE(c).links)) Q(e) && typeof e.url == "string" && /^https?:\/\//i.test(e.url) && l.set(e.url, {
			title: EE(e.title) || e.url,
			...EE(e.text) ? { text: EE(e.text) } : {}
		});
		let u = EE(t.name), d = [u, ...o.map((e) => e.entries ? PE(e.entries) : "")].filter(Boolean).join("\n");
		i.push({
			id: t._id,
			name: u,
			folder: EE(t.folder) || null,
			sort: Number(t.sort) || 0,
			top: e.top === !0,
			tags: TE(e.tags).filter((e) => typeof e == "string" && !!e.trim()),
			pinned: e.pinned === !0,
			secret: yE(t),
			group: EE(e.group) || null,
			source: EE(e.source),
			origin: EE(e.origin) || null,
			filed: e.filed === !0,
			images: pE(e.images),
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
function LE(e) {
	let t = [];
	for (let n of TE(e)) {
		if (!Q(n) || n.type !== "JournalEntry" || typeof n._id != "string" || !n._id) continue;
		let e = EE(DE(n).note);
		t.push({
			id: n._id,
			name: EE(n.name),
			parent: EE(n.folder) || null,
			sort: Number(n.sort) || 0,
			...e ? { note: e } : {}
		});
	}
	return t;
}
function RE(e, t, n, r = {}) {
	return {
		_id: e,
		name: n,
		folder: r.folder ?? null,
		...r.sort === void 0 ? {} : { sort: r.sort },
		flags: { [O]: {
			manual: !0,
			...r.flags ?? {}
		} },
		pages: [{
			_id: t,
			name: n,
			type: "text",
			sort: 0,
			flags: { [O]: { entries: r.entries ?? [""] } }
		}]
	};
}
function zE(e, t, n, r) {
	return {
		_id: e,
		name: t,
		type: kE,
		folder: n,
		description: "",
		sorting: "a",
		sort: r,
		color: null,
		flags: {}
	};
}
function BE(e, t, n) {
	let r = !1, i = TE(e).map((e) => !Q(e) || e._id !== t ? e : (r = !0, n(e)));
	if (!r) throw Error("笔记不存在");
	return i;
}
var VE = (e) => EE(e.folder) ? DE(e).top === void 0 ? e : OE(e, { top: void 0 }) : OE(e, { top: !0 }), HE = (e) => OE(e, { edited: !0 }), UE = (e, t, n) => BE(e, t, (e) => HE({
	...e,
	name: n
})), WE = (e, t, n) => BE(e, t, (e) => OE(e, {
	...n.images === void 0 ? {} : { images: n.images.length ? n.images : void 0 },
	...n.tags === void 0 ? {} : { tags: n.tags.length ? [...new Set(n.tags.map((e) => e.trim()).filter(Boolean))] : void 0 },
	...n.pinned === void 0 ? {} : { pinned: n.pinned || void 0 },
	...n.group === void 0 ? {} : { group: n.group?.trim() || void 0 }
}));
function GE(e, t, n, r) {
	return BE(e, t, (e) => {
		let t = !1, i = TE(e.pages).map((e, i) => !Q(e) || (EE(e._id) || `#${i}`) !== n ? e : (t = !0, r(e)));
		if (!t) throw Error("这一页不存在");
		return HE({
			...e,
			pages: i
		});
	});
}
var KE = (e, t, n, r) => GE(e, t, n, (e) => OE(e, { entries: r })), qE = (e, t, n, r) => BE(e, t, (e) => {
	let t = TE(r.pages).find((e, t) => Q(e) && (EE(e._id) || `#${t}`) === n), i = {
		...e,
		pages: TE(e.pages).map((e, r) => {
			if (!Q(e) || (EE(e._id) || `#${r}`) !== n) return e;
			let { entries: i, ...a } = DE(e), { [O]: o, ...s } = Q(e.flags) ? e.flags : {}, c = Object.keys(a).length ? {
				...s,
				[O]: a
			} : s, l = {
				...e,
				flags: c
			};
			return !Object.keys(c).length && t && !("flags" in t) && delete l.flags, l;
		})
	}, { edited: a, ...o } = DE(i);
	return JE({
		...i,
		flags: {
			...Q(i.flags) ? i.flags : {},
			[O]: o
		}
	}) === JE(r) ? r : i;
}), JE = (e) => JSON.stringify(e, (e, t) => {
	if (!Q(t)) return t;
	let n = Object.entries(t).filter(([t, n]) => e !== "flags" || t !== "trpg-assistant" || !Q(n) || Object.keys(n).length).sort(([e], [t]) => e < t ? -1 : 1);
	return e === "flags" && !n.length ? void 0 : Object.fromEntries(n);
});
function YE(e, t) {
	return Array.isArray(e) ? e.map((e) => {
		if (!Q(e) || !Q(e.edits)) return e;
		let n = !1, r = Object.fromEntries(Object.entries(e.edits).map(([e, r]) => {
			if (!Q(r) || !Q(r.properties) || !tD(r.properties.note).includes(t)) return [e, r];
			n = !0;
			let i = tD(r.properties.note).filter((e) => e !== t), a = { ...r.properties };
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
function XE(e, t, n) {
	return TE(e).map((e) => {
		if (!Q(e)) return e;
		let r = e;
		return e.journal === t && (n === void 0 || e.journalEntryPage === n) && (r = {
			...r,
			journal: null,
			journalEntryPage: null
		}), Array.isArray(e.notes) && e.notes.some((e) => Q(e) && e.entryId === t && (n === void 0 || e.pageId === n)) && (r = {
			...r,
			notes: e.notes.map((e) => Q(e) && e.entryId === t && (n === void 0 || e.pageId === n) ? {
				...e,
				entryId: null,
				pageId: null
			} : e)
		}), r;
	});
}
function ZE(e, t) {
	let n = lE(e, t), r = TE(n.journal).filter((e) => !Q(e) || e._id !== t), i = TE(n.layers).map((e) => {
		if (!Q(e) || !Q(e.data) || !Array.isArray(e.data.features)) return e;
		let n = !1, r = e.data.features.map((e) => {
			if (!Q(e) || !Q(e.properties)) return e;
			let r = tD(e.properties.note);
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
	}), a = {
		...n,
		journal: r,
		layers: i,
		scenes: XE(n.scenes, t)
	};
	return Array.isArray(n.sources) && (a.sources = YE(n.sources, t)), Array.isArray(n.noteLinks) && (a.noteLinks = n.noteLinks.filter((e) => !(Q(e) && e.note === t))), a;
}
function QE(e, t) {
	let n = /* @__PURE__ */ new Set([t]);
	for (let t = !0; t;) {
		t = !1;
		for (let r of e) r.parent && n.has(r.parent) && !n.has(r.id) && (n.add(r.id), t = !0);
	}
	return n;
}
function $E(e, t, n = !1) {
	let r = TE(e.folders), i = r.find((e) => Q(e) && e._id === t && e.type === "JournalEntry");
	if (!i) throw Error("文件夹不存在");
	if (n) {
		let n = QE(LE(r), t);
		return TE(e.journal).flatMap((e) => Q(e) && n.has(EE(e.folder)) ? [EE(e._id)] : []).reduce(ZE, {
			...e,
			folders: r.filter((e) => !(Q(e) && e.type === "JournalEntry" && n.has(EE(e._id))))
		});
	}
	let a = EE(i.folder) || null;
	return {
		...e,
		folders: r.filter((e) => e !== i).map((e) => Q(e) && e.type === "JournalEntry" && e.folder === t ? {
			...e,
			folder: a
		} : e),
		journal: TE(e.journal).map((e) => Q(e) && e.folder === t ? {
			...e,
			folder: a
		} : e)
	};
}
function eD(e, t, n) {
	for (let r = n; r; r = e.find((e) => e.id === r)?.parent ?? null) if (r === t) return !1;
	return !0;
}
var tD = (e) => (Array.isArray(e) ? e : e ? [e] : []).filter((e) => typeof e == "string" && !!e);
function nD(e, t) {
	let n = /* @__PURE__ */ new Map(), r = (e, t) => {
		let r = n.get(e);
		r ? r.push(t) : n.set(e, [t]);
	};
	for (let t of e) for (let e of t.features) for (let n of tD(e.properties.note)) r(n, {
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
function rD(e, t) {
	let n = t.trim();
	return n ? [...e.matchAll(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"))].map((e) => [e.index, e.index + e[0].length]) : [];
}
function iD(e, t, n = 12) {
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
function aD(e, t, n, r = !1) {
	let i = n.trim().toLowerCase();
	if (!i) return null;
	if ((r ? t?.name ?? "" : e.name).toLowerCase().includes(i)) return { by: "name" };
	if (e.tags.some((e) => e.toLowerCase().includes(i))) return { by: "tag" };
	let a = t?.plain ?? (t?.entries ? PE(t.entries) : null), o = t?.rowWords ? [a, t.rowWords].filter(Boolean).join("\n") : a, s = o === null ? null : iD(o, n);
	return s ? {
		by: "text",
		text: s
	} : null;
}
var oD = (e) => [e.sceneName || e.note.source || "未知地图"];
function sD(e, t, n, r) {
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
		}, u = [...r, oD].map((e) => e(l)).find((e) => e && e.length) ?? [];
		u.length && i.push({
			id: a.id,
			path: u.map((e) => e.trim()).filter(Boolean)
		});
	}
	return i;
}
function cD(e, t) {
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
var lD = (e, t, n) => BE(e, t, (e) => OE({
	...e,
	folder: n
}, { filed: !0 })), uD = (e) => Q(e) ? TE(e.pages).map((e, t) => Q(e) && EE(e._id) || `#${t}`) : [];
function dD(e, t, n, r) {
	let i = TE(e), a = i.find((e) => Q(e) && e._id === t);
	if (!Q(a)) throw Error("笔记不存在");
	let o = uD(a);
	if (o.length !== n.length || o.some((e, t) => e !== n[t])) throw Error("这篇笔记的页已经变了，请重新打开再试");
	let s = o.filter((e) => !e.startsWith("#"));
	if (new Set(s).size !== s.length) throw Error("这篇笔记里有重复的页编号，不能自动补号");
	if (s.length === o.length) return {
		journal: i,
		map: {}
	};
	let c = new Set(s), l = {}, u = TE(a.pages).map((e, t) => {
		if (!Q(e) || EE(e._id)) return e;
		let n = r();
		for (; c.has(n);) n = r();
		return c.add(n), l[`#${t}`] = n, {
			...e,
			_id: n
		};
	}), d = (e) => oe(e, (e) => (e.kind === "note" || e.kind === "heading") && e.note === t && e.page && l[e.page] ? {
		...e,
		page: l[e.page]
	} : void 0);
	return {
		journal: i.map((e) => {
			if (!Q(e)) return e;
			let t = e === a, n = t ? u : TE(e.pages), r = n.map((e) => {
				if (!Q(e)) return e;
				let t = DE(e), n = t.entries === void 0 ? void 0 : d(t.entries);
				return n === t.entries ? e : OE(e, { entries: n });
			});
			return t || r.some((e, t) => e !== n[t]) ? {
				...e,
				pages: r
			} : e;
		}),
		map: l
	};
}
var fD = (e, t, n, r) => GE(e, t, n, (e) => ({
	...e,
	name: r
})), pD = (e, t, n) => BE(e, t, (e) => {
	let t = OE(e, { secret: n || void 0 }), r = TE(t.pages);
	return n || r.length !== 1 || !Q(r[0]) || DE(r[0]).secret !== !0 ? t : {
		...t,
		pages: [OE(r[0], { secret: void 0 })]
	};
}), mD = (e, t, n, r) => GE(e, t, n, (e) => OE(e, { secret: r || void 0 })), hD = "$edit";
function gD(e, t) {
	let n = (T(e) && Array.isArray(e.sources) ? e.sources : []).find((e) => T(e) && e.id === t);
	if (!n) throw Error(`找不到来源：${t}`);
	return n.edits ?? {};
}
function _D(e, t, n, r, i) {
	return ye(e, t, (e) => {
		let t = { ...e.edits ?? {} };
		for (let e of r) {
			let r = Me(n, e), a = i(t[r] ? D(t[r]) : void 0);
			a && Object.keys(a).length ? t[r] = a : delete t[r];
		}
		let { edits: a, ...o } = e;
		return Object.keys(t).length ? {
			...o,
			edits: t
		} : o;
	});
}
function vD(e, t, n, r) {
	let i = gw(t);
	return i ? _D(e, i.source, i.item, n, (e) => {
		let t = e ?? {};
		if (t.$deleted) return t;
		let n = T(t.properties) ? { ...t.properties } : {};
		for (let [e, t] of Object.entries(r)) delete n[e], delete n[`-=${e}`], t === void 0 ? n[`-=${e}`] = null : (T(t) && (n[`-=${e}`] = null), n[e] = D(t));
		return {
			...t,
			properties: n
		};
	}) : Ux(e, t, n, r);
}
function yD(e, t, n) {
	let r = gw(t);
	return r ? _D(e, r.source, r.item, n, (e) => ({
		...e ?? {},
		[Ce]: !0
	})) : Qx(e, t, n);
}
function bD(e, t, n, r, i) {
	let a = gw(t);
	return a ? _D(e, a.source, a.item, [n], (e) => ({
		...e ?? {},
		geometry: D(r)
	})) : qx(e, t, n, r, i);
}
function xD(e, t, n) {
	let r = gw(t);
	return r ? _D(e, r.source, r.item, [n], (e) => {
		if (!e) return null;
		let { geometry: t, ...n } = e;
		return n;
	}) : Jx(e, t, n);
}
var SD = /* @__PURE__ */ new Set([
	"note",
	"images",
	...Object.values(iS)
]);
function CD(e, t, n) {
	let r = gw(t);
	if (!r) throw Error("这是手画或旧版导入的内容，没有原来的样子可以恢复");
	return _D(e, r.source, r.item, [n], (e) => {
		let t = Object.entries(e && T(e.properties) ? e.properties : {}).filter(([e]) => SD.has(e));
		return t.length ? { properties: Object.fromEntries(t) } : null;
	});
}
function wD(e, t, n) {
	let r = gw(t);
	if (!r) return Yx(e, t, n);
	let i = gD(e, r.source)[Me(r.item, n)];
	return { [hD]: i ? D(i) : null };
}
function TD(e, t, n, r, i) {
	let a = gw(t);
	if (!a) return Zx(e, t, n, r, i);
	let o = r && T(r[hD]) ? r[hD] : null;
	return _D(e, a.source, a.item, [n], () => o ? D(o) : null);
}
var ED = (e) => {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		let e = gw(r);
		e ? t.push(e) : n.add(r);
	}
	return {
		sources: t,
		legacy: n
	};
};
function DD(e, t, n) {
	if (!t.size) return e;
	let r = Array.isArray(e.layers) ? e.layers : [], i = 0, a = r.map((e) => !T(e) || !t.has(String(e.id)) ? e : (i++, n({ ...e })));
	if (i !== t.size) throw Error("有图层找不到，没有改");
	return {
		...e,
		layers: a
	};
}
var OD = (e) => ({ ...T(e) ? e : {} });
function kD(e, t) {
	let { sources: n, legacy: r } = ED([t]);
	return DD(n.length ? se(e, n, { removed: !0 }) : OD(e), r, (e) => ({
		...e,
		removed: !0
	}));
}
function AD(e, t) {
	let { sources: n, legacy: r } = ED([t]);
	return DD(n.length ? se(e, n, { removed: void 0 }) : OD(e), r, (e) => {
		let { removed: t, ...n } = e;
		return n;
	});
}
function jD(e, t) {
	let { sources: n, legacy: r } = ED([t]);
	if (n.length) return se(e, n, {
		removed: !0,
		purged: !0
	});
	let i = OD(e), a = Array.isArray(i.layers) ? i.layers : [];
	if (!a.some((e) => T(e) && r.has(String(e.id)))) throw Error("有图层找不到，没有改");
	return {
		...i,
		layers: a.filter((e) => !(T(e) && r.has(String(e.id))))
	};
}
function MD(e, t, n) {
	let r = gw(t);
	if (!r) return Bx(e, t, n);
	if (n.level !== void 0) throw Error("新来源的子层挂在哪一层由来源的用途定，不在图层上改");
	return se(e, [r], {
		...n.name === void 0 ? {} : { label: n.name },
		...n.style === void 0 ? {} : { style: n.style }
	});
}
function ND(e, t, n) {
	let { sources: r, legacy: i } = ED(t);
	if (i.size && ("coords" in n || "xCol" in n || "yCol" in n || "coordType" in n)) throw Error("旧图层的坐标在导入时已经定了，这里只改新来源的");
	return DD(r.length ? se(e, r, n) : OD(e), i, (e) => {
		let t = T(e.spatial) ? { ...e.spatial } : {};
		for (let e of ["nearby", "chain"]) e in n && (n[e] === void 0 ? delete t[e] : t[e] = n[e]);
		let r = T(e.fields) ? { ...e.fields } : {};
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
function PD(e, t, n, r, i) {
	let a = r ?? "name";
	return vD(r ? e : ND(e, [t], { name: a }), t, [n], { [a]: i });
}
function FD(e, t, n) {
	let r = gw(t);
	if (!r) return [];
	let i = gD(e, r.source)[Me(r.item, n)];
	return !i || i.$deleted || !T(i.properties) ? [] : [...new Set(Object.keys(i.properties).map((e) => e.startsWith("-=") ? e.slice(2) : e))];
}
function ID(e, t, n, r) {
	let i = gw(t);
	if (!i) throw Error("这份数据是旧版导入或手画的，没有记原来的值，不能重置");
	return _D(e, i.source, i.item, [n], (e) => {
		if (!e) return null;
		let t = T(e.properties) ? { ...e.properties } : {};
		delete t[r], delete t[`-=${r}`];
		let { properties: n, ...i } = e;
		return Object.keys(t).length ? {
			...i,
			properties: t
		} : i;
	});
}
// src/core/map/rel-edit.ts
var LD = (e) => !!e && typeof e == "object" && !Array.isArray(e), RD = (e) => Array.isArray(e) ? e : [], zD = (e, t) => JSON.stringify(e) === JSON.stringify(t), BD = (e) => e.kind === "url" ? `url:${e.url}` : e.kind === "asset" ? `asset:${e.src}` : e.kind === "ext" ? e.ext : Ve(e), VD = (e, t) => JSON.stringify([Ve(e), BD(t)].sort()), HD = (e) => {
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
}, UD = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? `${e.layer}/${e.feature}` : e.kind === "ext" ? e.ext : "", WD = (e) => e.kind === "feature" || e.kind === "scene";
function GD(e, t, n) {
	if (t === "relatedPlaces") {
		let t = typeof n == "string" ? HD(n) : null;
		return t ? {
			holder: e,
			type: "entity",
			to: t
		} : null;
	}
	if (!LD(n)) return null;
	if (t === "links") {
		let { url: t, title: r, id: i, ...a } = n;
		return XS({
			holder: e,
			type: "url",
			url: t,
			title: r,
			id: i,
			...a
		});
	}
	let { src: r, title: i } = n;
	return XS({
		holder: e,
		type: "asset",
		src: r,
		use: "reference",
		name: i
	});
}
var KD = (e) => e.type === "entity" ? e.to : e.type === "url" ? {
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
function qD(e, t, n) {
	let r = GT(e, n), i = new Set([r, ...WT(e.sources, r)].map(Ve)), a = [], o = (t) => t.kind === "feature" ? GT(e, t) : t, s = (e, t) => {
		let n = o(KD(e)), s = o(e.holder), c = i.has(Ve(e.holder)), l = !c && e.type === "entity" && i.has(Ve(xe(e.to)));
		(c || l) && a.push({
			row: e,
			where: t,
			pair: VD(c ? r : s, n),
			rel: {
				a: s,
				to: n,
				other: c ? n : s,
				here: c || e.type !== "entity" ? null : ke(e.to),
				at: a.length,
				...e.say ? { say: e.say } : {},
				...e.secret ? { secret: !0 } : {}
			}
		});
	}, c = (e, n) => {
		let r = t.props(e);
		if (r) for (let t of n) for (let n of RD(r[t])) {
			let r = GD(e, t, n);
			r && s(r, {
				native: e,
				field: t,
				value: n
			});
		}
	};
	WD(r) && c(r, [
		"relatedPlaces",
		"links",
		"images"
	]);
	for (let t of WT(e.sources, r)) c(t, [
		"relatedPlaces",
		"links",
		"images"
	]);
	for (let e of t.from(r)) i.has(Ve(e)) || c(e, ["relatedPlaces"]);
	return RD(e.relLinks).forEach((e, t) => {
		let n = XS(e);
		n && s(n, { index: t });
	}), a;
}
function JD(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let { rel: i, pair: a } of qD(e, t, n)) {
		let e = r.get(a);
		e ? (!e.say && i.say && (e.say = i.say), i.secret && (e.secret = !0)) : r.set(a, i);
	}
	return [...r.values()];
}
var YD = (e) => RD(e).filter((e) => typeof e == "string" && !!e), XD = [
	"relatedPlaces",
	"links",
	"images",
	"libRefs"
], ZD = (e) => LD(e) && XD.some((t) => RD(e[t]).length > 0);
function QD(e) {
	let t = [];
	for (let n of RD(e.scenes)) LD(n) && LD(n.flags) && ZD(n.flags["trpg-assistant"]) && t.push({
		holder: {
			kind: "scene",
			scene: String(n._id)
		},
		scene: String(n._id),
		props: n.flags[O]
	});
	for (let n of RD(e.layers)) if (LD(n) && LD(n.data)) for (let e of RD(n.data.features)) LD(e) && ZD(e.properties) && t.push({
		holder: {
			kind: "feature",
			layer: String(n.id),
			feature: String(e.id)
		},
		scene: String(n.scene),
		props: e.properties
	});
	for (let n of RD(e.sources)) if (LD(n) && LD(n.edits)) for (let [e, r] of Object.entries(n.edits)) {
		let i = LD(r) && !r.$deleted && ZD(r.properties) ? De(e) : null;
		if (i) for (let e of RD(n.uses)) LD(e) && e.as === "data" && typeof e.scene == "string" && wC(e, i.item) && t.push({
			holder: {
				kind: "feature",
				layer: hw(String(n.id), ue(e), i.item),
				feature: i.id
			},
			scene: e.scene,
			props: r.properties
		});
	}
	let n = new Map(t.map((e) => [Ve(e.holder), e])), r = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of new Set(YD(e.props.relatedPlaces))) {
		let n = r.get(t);
		n ? n.push(e.holder) : r.set(t, [e.holder]);
	}
	return {
		rows: t,
		byKey: n,
		back: r
	};
}
var $D = null;
function eO(e) {
	return $D && $D.scenes === e.scenes && $D.layers === e.layers && $D.sources === e.sources || ($D = {
		scenes: e.scenes,
		layers: e.layers,
		sources: e.sources,
		made: QD(e)
	}), $D.made;
}
function tO(e) {
	let t = () => {
		let t = e();
		return eO(LD(t) ? t : {});
	};
	return {
		props: (e) => t().byKey.get(Ve(e))?.props ?? null,
		from: (e) => t().back.get(UD(e)) ?? []
	};
}
function nO(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let { row: r, pair: i } of qD(e, tO(() => e), t)) {
		let e = n.get(i), t = e?.say || r.say;
		n.set(i, {
			...e ?? r,
			...t ? { say: t } : {},
			...e?.secret || r.secret ? { secret: !0 } : {}
		});
	}
	return [...n.values()];
}
var rO = (e, t) => RD(e.scenes).find((e) => LD(e) && e._id === t) ?? null, iO = (e, t) => t.kind === "feature" ? wD(e, t.layer, t.feature) : t.kind === "scene" ? rO(e, t.scene)?.flags : null, aO = (e, t, n) => ({
	...e,
	scenes: RD(e.scenes).map((e) => LD(e) && e._id === t ? n(e) : e)
}), oO = (e, t, n, r) => t.kind === "feature" ? vD(e, t.layer, [t.feature], { [n]: r }) : t.kind === "scene" ? aO(e, t.scene, (e) => Nh(e, n, r)) : e, sO = (e, t, n) => t.kind === "feature" ? TD(e, t.layer, t.feature, n) : t.kind === "scene" ? aO(e, t.scene, (e) => ({
	...e,
	flags: n
})) : e, cO = (e, t) => {
	if (t !== void 0) return {
		...e,
		relLinks: t
	};
	let { relLinks: n, ...r } = e;
	return r;
};
function lO(e, t, n, r) {
	let i = e, a = [], o = /* @__PURE__ */ new Map();
	for (let { where: e } of n) if ("native" in e) {
		let t = Ve(e.native), n = o.get(t) ?? [];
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
				before: iO(i, n),
				after: null
			},
			fields: {}
		};
		for (let t of new Set(e.map((e) => e.field))) {
			let a = e.filter((e) => e.field === t), s = RD(r[t]).filter((e) => !a.some((t) => t.value === e || zD(t.value, e))), c = s.length ? s : void 0;
			o.fields[t] = {
				before: r[t],
				after: c
			}, i = oO(i, n, t, c);
		}
		o.raw.after = iO(i, n), a.push(o);
	}
	let s = r && r !== e.relLinks ? {
		before: e.relLinks,
		after: r
	} : null;
	return {
		map: s ? cO(i, r) : i,
		rel: s,
		cells: a
	};
}
var uO = (e, t, n, r) => {
	let i = BD(r);
	return qD(e, t, n).filter((e) => BD(e.rel.other) === i);
};
function dO(e, t, n, r) {
	let i = new Set(qD(e, t, n).map((e) => e.pair)), a = [];
	for (let e of r) {
		let t = VD(n, e), r = e.kind === "url" || e.kind === "asset" ? null : xe(e);
		if (i.has(t) || r && Ve(r) === Ve(n)) continue;
		let o = XS(e.kind === "url" ? {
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
	return lO(e, t, [], a.length ? [...RD(e.relLinks), ...a] : null);
}
function fO(e, t, n, r, i) {
	let a = uO(e, t, n, r);
	if (!a.length) throw Error("这一条关联已经不在了");
	let o = [...RD(e.relLinks)], s = /* @__PURE__ */ new Set(), c = [], l = !1;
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
	return lO(e, t, c, l ? o.filter((e, t) => !s.has(t)) : null);
}
function pO(e, t, n, r, i) {
	let a = qD(e, t, n), o = a.filter((e) => BD(e.rel.other) === BD(r));
	if (!o.length) throw Error("这一条关联已经不在了");
	if (BD(r) === BD(i)) return {
		map: e,
		rel: null,
		cells: []
	};
	if (i.kind === "url" || i.kind === "asset" || i.kind === "ext") throw Error("不能换成这个");
	if (Ve(xe(i)) === Ve(n)) throw Error("不能关联自己");
	let s = [...RD(e.relLinks)], c = /* @__PURE__ */ new Set(), l = [], u = (e) => "index" in e.where ? s[e.where.index] : e.row, d = (e) => {
		if (e.row.type !== "entity") throw Error("不能换成这个");
		if (Ve(e.row.holder) === Ve(n)) return {
			...u(e),
			to: i
		};
		if (!ke(i)) return {
			...u(e),
			holder: i
		};
		if (ke(e.row.to)) throw Error("这一条指着这里的某一层楼，对方就只能是整张地图，换一个再试");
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
			pair: VD(t.holder, t.to)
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
	return lO(e, t, l, s.filter((e, t) => !c.has(t)));
}
function mO(e, t, n, r, i = []) {
	let a = uO(e, t, n, r), o = new Set(a.flatMap((e) => "index" in e.where ? [e.where.index] : [])), s = WD(n) ? i.map((e) => ({ where: {
		native: n,
		field: "libRefs",
		value: e
	} })) : [];
	return lO(e, t, [...a, ...s], o.size ? RD(e.relLinks).filter((e, t) => !o.has(t)) : null);
}
function hO(e, t, n) {
	if (zD(e, t)) return n;
	let r = RD(n).map((e) => JSON.stringify(e)), i = RD(t).map((e) => JSON.stringify(e)).filter((e) => !r.includes(e)), a = new Set(RD(t).map((e) => JSON.stringify(e))), o = RD(e).filter((e) => !i.includes(JSON.stringify(e)));
	return RD(n).forEach((e, t) => {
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
function gO(e, t) {
	let n = t.rel ? cO(e, hO(e.relLinks, t.rel.after, t.rel.before)) : e;
	for (let e of t.cells) {
		let t = iO(n, e.holder);
		if (t === void 0 || e.holder.kind === "scene" && !rO(n, e.holder.scene)) continue;
		if (zD(t, e.raw.after)) {
			n = sO(n, e.holder, e.raw.before);
			continue;
		}
		let r = e.holder.kind === "scene" ? t[O] : null;
		for (let [i, a] of Object.entries(e.fields)) {
			let o = e.holder.kind === "scene" ? LD(r) ? r[i] : void 0 : _O(t, i);
			n = oO(n, e.holder, i, hO(o, a.after, a.before));
		}
	}
	return n;
}
function _O(e, t) {
	if (LD(e)) {
		if (LD(e.properties)) return e.properties[t];
		for (let n of Object.values(e)) if (LD(n) && LD(n.properties)) return n.properties[t];
	}
}
function vO(e) {
	let t = lp(e), n = /* @__PURE__ */ new Map();
	for (let t of RD(e.scenes)) LD(t) && typeof t._id == "string" && n.set(t._id, t);
	let r = /* @__PURE__ */ new Map();
	for (let t of RD(e.layers)) if (LD(t) && typeof t.id == "string") {
		let e = t.data, n = /* @__PURE__ */ new Set();
		if (LD(e)) for (let t of RD(e.features)) LD(t) && n.add(String(t.id));
		r.set(t.id, n);
	}
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
	for (let t of RD(e.sources)) LD(t) && typeof t.id == "string" && (i.set(t.id, t), RD(t.uses).some((e) => LD(e) && e.as === "table") && a.add(t.id));
	let o = /* @__PURE__ */ new Map(), s = (e, t, r) => {
		let i = `${e}|${t}`, a = o.get(i);
		if (!a) {
			a = /* @__PURE__ */ new Set();
			for (let r of RD(n.get(e)?.[t])) LD(r) && typeof r._id == "string" && a.add(r._id);
			o.set(i, a);
		}
		return a.has(r);
	};
	return (o) => {
		let c = GT(e, o);
		if (c.kind === "scene") return n.has(c.scene);
		if (c.kind === "embedded") return s(c.scene, c.field, c.id) && !JT(e.sources, c.scene)?.(c.field, c.id)?.removed;
		if (c.kind !== "feature") return c.kind !== "ext";
		let l = gw(c.layer);
		if (dp(c.layer) ? !l || !a.has(l.source) : !t(c.layer)) return !1;
		if (!l) return r.get(c.layer)?.has(c.feature) ?? !1;
		let u = i.get(l.source);
		if (u && LD(u.view) && ie(u, l.item, l.use).purged) return !1;
		let d = LD(u?.edits) ? u.edits[Me(l.item, c.feature)] : void 0;
		return !(LD(d) && d.$deleted);
	};
}
function yO(e, t) {
	let n = tO(() => e), r = (e) => t(xe(e)), i = [];
	for (let { holder: t, props: n } of eO(e).rows) for (let e of new Set(YD(n.relatedPlaces))) {
		let n = HD(e);
		n && r(n) && i.push({ where: {
			native: t,
			field: "relatedPlaces",
			value: e
		} });
	}
	let a = RD(e.relLinks), o = a.filter((e) => {
		let t = XS(e);
		return !t || !(r(t.holder) || t.type === "entity" && r(t.to));
	});
	return lO(e, n, i, o.length < a.length ? o : null);
}
function bO(e, t) {
	let n = (e) => t(xe(e)), r = /* @__PURE__ */ new Set(), i = (e) => {
		e?.type === "entity" && (n(e.holder) || n(e.to)) && r.add(VD(e.holder, e.to));
	};
	for (let { holder: t, props: n } of eO(e).rows) for (let e of YD(n.relatedPlaces)) i(GD(t, "relatedPlaces", e));
	for (let t of RD(e.relLinks)) i(XS(t));
	return r.size;
}
var xO = (e, t) => t === e.relLinks ? e : cO(e, t);
function SO(e, t, n, r) {
	if (!LD(e) || !LD(t)) return [];
	let i = r.filter((e) => {
		let r = wD(t, n, e);
		return !r || JSON.stringify(r).includes("$deleted");
	});
	if (!i.length) return [];
	let a = vO(e), o = vO(t);
	return i.map((e) => ({
		kind: "feature",
		layer: n,
		feature: e
	})).filter((e) => a(e) && !o(e));
}
function CO(e, t, n) {
	let r = (e) => {
		if (e.kind !== "feature") return null;
		let t = n.get(`${e.layer}/${e.feature}`);
		return t ? HD(t) : null;
	}, i = [], a = /* @__PURE__ */ new Set(), o = (e) => {
		let t = VD(e.holder, KD(e));
		a.has(t) || (a.add(t), i.push(e));
	};
	for (let t of RD(e.relLinks)) {
		let e = XS(t);
		if (!e) continue;
		let n = r(e.holder), i = e.type === "entity" ? r(e.to) : null;
		(n || i) && o({
			...e,
			holder: n ?? e.holder,
			...e.type === "entity" ? { to: i ?? e.to } : {}
		});
	}
	for (let [e, i] of n) {
		let n = HD(e), a = HD(i);
		if (n && a) for (let e of t.from(n)) r(e) || o({
			holder: a,
			type: "entity",
			to: e
		});
	}
	return i;
}
// src/core/map/cut.ts
var $ = (e) => !!e && typeof e == "object" && !Array.isArray(e), wO = (e) => Array.isArray(e) ? e : [], TO = (e, t) => JSON.stringify(e) === JSON.stringify(t), EO = (e) => wO(e.sources).flatMap((e) => $(e) && typeof e.id == "string" ? [{
	id: e.id,
	uses: wO(e.uses).filter($),
	edits: Object.fromEntries(Object.entries($(e.edits) ? e.edits : {}).filter((e) => $(e[1])))
}] : []);
function DO(e, t, n = []) {
	let r = vO(e), i = vO(t), a = new Set(n.map(Ve)), o = new Set(n.flatMap((e) => e.kind === "actor" ? [e.actor] : [])), s = /* @__PURE__ */ new Map();
	return (t) => {
		let n = GT(e, t), c = Ve(n), l = s.get(c);
		if (l !== void 0) return l;
		let u = a.has(c) || n.kind === "item" && o.has(n.actor) || (n.kind === "scene" || n.kind === "embedded" || n.kind === "feature") && r(n) && !i(n);
		return s.set(c, u), u;
	};
}
function OO(e) {
	let t = [], n = (e, n, r = null) => {
		for (let i of tD(n)) t.push({
			note: i,
			page: typeof r == "string" && r ? r : null,
			holder: e
		});
	};
	for (let t of wO(e.scenes)) if ($(t)) {
		n({
			kind: "scene",
			scene: String(t._id)
		}, t.journal, t.journalEntryPage);
		for (let e of wO(t.notes)) $(e) && n({
			kind: "embedded",
			scene: String(t._id),
			field: "notes",
			id: String(e._id)
		}, e.entryId, e.pageId);
	}
	for (let t of wO(e.layers)) if ($(t) && $(t.data)) for (let e of wO(t.data.features)) $(e) && $(e.properties) && n({
		kind: "feature",
		layer: String(t.id),
		feature: String(e.id)
	}, e.properties.note);
	for (let t of EO(e)) for (let [e, r] of Object.entries(t.edits)) {
		let i = !r.$deleted && $(r.properties) && tD(r.properties.note).length ? De(e) : null;
		if (i) for (let e of t.uses) (e.as === "data" || e.as === "table") && wC(e, i.item) && n({
			kind: "feature",
			layer: hw(t.id, ue(e), i.item),
			feature: i.id
		}, r.properties.note);
	}
	for (let n of qS(e.noteLinks)) t.push({
		note: n.note,
		page: n.page ?? null,
		holder: n.holder
	});
	return t;
}
function kO(e, t) {
	let n = OO(e), r = vO(e), i = /* @__PURE__ */ new Map(), a = [];
	for (let e of n) {
		let n = i.get(e.note);
		n ? n.push(e) : i.set(e.note, [e]), t(e.holder) && a.push(e);
	}
	let o = new Set(a.filter((e) => !e.page).map((e) => e.note)), s = new Map(wO(e.journal).flatMap((e) => $(e) ? [[String(e._id), e]] : [])), c = /* @__PURE__ */ new Map();
	for (let { note: e, page: n } of a) {
		let a = s.get(e), l = n && !o.has(e) ? n : null, u = `${e}/${l ?? ""}`;
		if (!a || c.has(u)) continue;
		let d = l ? wO(a.pages).find((e) => $(e) && e._id === l) : void 0;
		(!l || d) && c.set(u, {
			note: e,
			page: l,
			name: String(d?.name || a.name || ""),
			elsewhere: (i.get(e) ?? []).some((e) => (!l || !e.page || e.page === l) && !t(e.holder) && r(e.holder))
		});
	}
	return [...c.values()];
}
function AO(e, t) {
	let n = e, r = [];
	for (let i of EO(e)) for (let [e, a] of Object.entries(i.edits)) {
		let o = a.$deleted && $(a.properties) && ("note" in a.properties || "relatedPlaces" in a.properties) ? De(e) : null, s = o && i.uses.filter((e) => wC(e, o.item)).map((e) => ({
			kind: "feature",
			layer: hw(i.id, ue(e), o.item),
			feature: o.id
		})).find(t);
		if (!o || s?.kind !== "feature") continue;
		let { note: c, relatedPlaces: l, ...u } = a.properties, { properties: d, ...f } = a, p = wD(n, s.layer, o.id);
		n = TD(n, s.layer, o.id, {
			...p,
			$edit: {
				...f,
				...Object.keys(u).length ? { properties: u } : {}
			}
		}), r.push({
			holder: s,
			raw: {
				before: p,
				after: wD(n, s.layer, o.id)
			},
			fields: {}
		});
	}
	return {
		map: n,
		cells: r
	};
}
function jO(e, t, n, r = {}) {
	let i = AO(t, n), a = yO(i.map, n), o = wO(a.map.noteLinks), s = o.filter((e) => {
		let t = qS([e])[0];
		return !t || !n(xe(t.holder));
	}), c = s.length < o.length ? {
		...a.map,
		noteLinks: s
	} : a.map, l = [];
	if (r.withNotes) {
		let t = /* @__PURE__ */ new Map();
		for (let r of kO(e, n)) r.elsewhere || t.set(r.note, r.page ? (t.get(r.note) ?? /* @__PURE__ */ new Set()).add(r.page) : null);
		let r = wO(c.journal).flatMap((e, n) => {
			let r = $(e) ? String(e._id) : "";
			if (!t.has(r)) return [e];
			let i = t.get(r), a = i ? wO(e.pages).filter((e) => !($(e) && i.has(String(e._id)))) : [], o = a.length ? {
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
function MO(e, t, n) {
	let r = (e) => n === "before" ? e : {
		...e,
		before: e.after,
		after: e.before
	}, i = gO(e, {
		rel: t.rel && r(t.rel),
		cells: t.cells.map((e) => ({
			...e,
			raw: r(e.raw),
			fields: Object.fromEntries(Object.entries(e.fields).map(([e, t]) => [e, r(t)]))
		}))
	});
	if (t.links && (i = {
		...i,
		noteLinks: hO(i.noteLinks, r(t.links).after, r(t.links).before) ?? []
	}), !t.notes.length) return i;
	let a = [...wO(i.journal)];
	for (let e of t.notes) {
		let { before: t, after: n } = r(e), i = a.findIndex((t) => $(t) && t._id === e.id);
		if (i < 0) t && a.splice(Math.min(e.at, a.length), 0, t);
		else if (!t) a.splice(i, 1);
		else if (TO(a[i], n)) a[i] = t;
		else {
			let e = new Set(wO(n?.pages).map((e) => String(e._id))), r = new Set(wO(t.pages).map((e) => String(e._id))), o = a[i], s = wO(o.pages).filter((t) => !e.has(String(t._id)) || r.has(String(t._id)));
			a[i] = {
				...o,
				pages: [...s, ...wO(t.pages).filter((t) => !e.has(String(t._id)) && !s.some((e) => e._id === t._id))]
			};
		}
	}
	return {
		...i,
		journal: a
	};
}
var NO = (e, t) => {
	let n = new Set(EO(t).map((e) => e.id));
	return new Set(EO(e).map((e) => e.id).filter((e) => !n.has(e)));
}, PO = (e) => $(e.flags) && $(e.flags["trpg-assistant"]) ? e.flags[O].entries : void 0;
function FO(e, t) {
	if (!t.size) return e;
	let n = e;
	wO(e.journal).some((e) => $(e) && wO(e.pages).some((e) => $(e) && Ae(PO(e)).some((e) => t.has(e.source)))) && (n = {
		...n,
		journal: wO(e.journal).map((e) => {
			if (!$(e)) return e;
			let n = wO(e.pages).map((e) => {
				let n = $(e) ? PO(e) : void 0, r = ge(n, t);
				return r === n ? e : {
					...e,
					flags: {
						...e.flags,
						[O]: {
							...e.flags[O],
							entries: r
						}
					}
				};
			});
			return n.some((t, n) => t !== wO(e.pages)[n]) ? {
				...e,
				pages: n
			} : e;
		})
	});
	let r = wO(e.sources).map((e) => {
		if (!$(e) || !$(e.view)) return e;
		let n = null;
		for (let r of Object.keys(e.view)) {
			let i = Se(e, r), a = i.filter((e) => !t.has(e.to.source));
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
	return r.some((t, n) => t !== wO(e.sources)[n]) ? {
		...n,
		sources: r
	} : n;
}
function IO(e, t, n = {}) {
	let r = $(e) ? e : {};
	return FO(jO(r, t, DO(r, t), n).map, NO(r, t));
}
function LO(e, t) {
	let n = DO(e, t), r = jO(e, t, n, { withNotes: !0 }).patch, i = (e) => {
		let t = new Set(wO(e?.after).map((e) => JSON.stringify(e)));
		return wO(e?.before).filter((e) => !t.has(JSON.stringify(e)));
	};
	return [
		i(r?.rel),
		i(r?.links),
		(r?.cells ?? []).map((e) => [e.holder, Object.keys(e.fields).length ? e.fields : e.raw.before]),
		kO(e, n),
		(r?.notes ?? []).map((e) => e.before)
	];
}
function RO(e, t, n = []) {
	let r = $(e) ? e : {}, i = $(t) ? t : {}, a = DO(r, i, n), o = NO(r, i);
	return {
		rels: bO(r, a),
		notes: kO(r, a),
		sources: [...o],
		extras: wO(r.sources).filter((e) => $(e) && o.has(String(e.id)) && wO(e.uses).some((e) => $(e) && e.as === "pack")).length,
		tableNotes: wO(r.journal).flatMap((e) => $(e) ? wO(e.pages).flatMap((t) => $(t) && Ae(PO(t)).some((e) => o.has(e.source)) ? [{
			note: String(e._id),
			name: String(t.name || e.name || ""),
			page: String(t._id)
		}] : []) : [])
	};
}
// src/core/map/atlas.ts
var zO = (e) => !!e && typeof e == "object" && !Array.isArray(e), BO = (e) => zO(e) && typeof e._id == "string" ? e._id : null, VO = (e, t) => ({
	...zO(e) ? e : {},
	...t
}), HO = (e) => e.folders.filter((e) => e.type === "Scene");
function UO(e, t = "manual") {
	let n = HO(e).filter((e) => !e.folder), r = (e, t) => e.name.localeCompare(t.name, "zh-Hans-CN");
	return [...n].sort(t === "name" ? r : (e, t) => (e.sort ?? 0) - (t.sort ?? 0) || r(e, t));
}
function WO(e, t) {
	if (!t) return null;
	let n = new Map(HO(e).map((e) => [e._id, e])), r = /* @__PURE__ */ new Set(), i = n.get(t);
	for (; i;) {
		if (r.has(i._id)) return null;
		if (r.add(i._id), !i.folder) return i._id;
		i = n.get(i.folder);
	}
	return null;
}
var GO = (e, t) => WO(e, t.folder);
function KO(e, t) {
	return e.scenes.filter((n) => GO(e, n) === t);
}
function qO(e, t) {
	return new Set(HO(e).filter((n) => WO(e, n._id) === t).map((e) => e._id));
}
function JO(e, t) {
	let n = new Map(e.filter((e) => e.type === "Scene").map((e) => [BO(e), e])), r = /* @__PURE__ */ new Set();
	for (let e of t) for (let t = e; typeof t == "string" && n.has(t) && !r.has(t); t = n.get(t).folder) r.add(t);
	return e.filter((e) => r.has(BO(e) ?? ""));
}
function YO(e, t) {
	let { block: n } = m(e);
	if (n.folders.some((e) => BO(e) === t._id)) throw Error(`地图集编号重复：${String(t._id)}`);
	return VO(e, { folders: [...n.folders, t] });
}
function XO(e, t) {
	let { block: n } = m(e), r = !1, i = n.folders.map((e) => BO(e) === t._id ? (r = !0, t) : e);
	if (!r) throw Error(`找不到地图集：${String(t._id)}`);
	return VO(e, { folders: i });
}
function ZO(e, t) {
	let { block: n } = m(e), r = [];
	return {
		map: VO(e, { scenes: n.scenes.map((e) => {
			let n = BO(e);
			if (!n || !zO(e)) return e;
			let i = t(e, n);
			return i ? (r.push(n), i) : e;
		}) }),
		changed: r
	};
}
function QO(e, t, n, r) {
	let i = y(e).view, a = i.scenes.find((e) => e._id === t);
	if (!a) throw Error(`找不到地图：${t}`);
	if (!UO(i).some((e) => e._id === n)) throw Error("目标地图集不存在");
	let o = KO(i, GO(i, a)), s = xh(o), c = s.get(t) ?? null, l = r ? Ch(o, t) : /* @__PURE__ */ new Set(), u = KO(i, n), d = xh(u), f = Math.max(0, ...u.filter((e) => (d.get(e._id) ?? null) === null).map((e) => e.sort ?? 0)) + 100;
	return ZO(e, (e, i) => i === t ? Nh({
		...e,
		folder: n,
		sort: f
	}, "parent", void 0) : l.has(i) ? {
		...e,
		folder: n
	} : !r && s.get(i) === t ? Nh(e, "parent", c ?? void 0) : null);
}
function $O(e, t) {
	let n = /* @__PURE__ */ new Set([t]);
	for (let t = !0; t;) {
		t = !1;
		for (let r of HO(e)) r.folder && n.has(r.folder) && !n.has(r._id) && (n.add(r._id), t = !0);
	}
	let r = xh(KO(e, WO(e, t))), i = (t) => {
		let n = t;
		for (let t = r.get(n._id); t; t = r.get(n._id)) n = e.scenes.find((e) => e._id === t);
		return n;
	};
	return {
		folders: n,
		scenes: KO(e, WO(e, t)).filter((e) => n.has(i(e).folder ?? ""))
	};
}
var ek = (e, t) => {
	let n = HO(e).find((e) => e._id === t && e.folder);
	if (!n) throw Error("找不到这个文件夹");
	return n;
}, tk = (e, t) => HO(e).filter((e) => e.folder === t).sort(_h("manual"));
function nk(e, t, n) {
	let r = y(e).view, i = ek(r, t), a = $O(r, t);
	if (a.folders.has(n.folder)) throw Error("不能放进自己里面");
	let o = WO(r, n.folder);
	if (!o) throw Error("目标文件夹不存在");
	let s = tk(r, n.folder).filter((e) => e._id !== t).map((e) => e._id), c = n.before ? s.indexOf(n.before) : -1, l = c < 0 ? [...s, t] : [
		...s.slice(0, c),
		t,
		...s.slice(c)
	], u = i.folder === n.folder && tk(r, n.folder).map((e) => e._id).join() === l.join(), { block: d } = m(e);
	if (u) return {
		map: VO(e, {}),
		changed: []
	};
	let f = VO(e, { folders: d.folders.map((e) => {
		let r = l.indexOf(BO(e) ?? "");
		return r < 0 ? e : {
			...e,
			...BO(e) === t ? { folder: n.folder } : {},
			sort: (r + 1) * 100
		};
	}) });
	if (o === WO(r, t)) return {
		map: f,
		changed: []
	};
	let p = new Set(a.scenes.map((e) => e._id)), h = xh(KO(r, WO(r, t))), g = (e) => {
		let t = e;
		for (; t && !(p.has(t._id) ? a.folders.has(t.folder ?? "") : !a.folders.has(t.folder ?? ""));) {
			let e = h.get(t._id);
			t = e ? r.scenes.find((t) => t._id === e) : void 0;
		}
		return t?.folder ?? void 0;
	}, _ = ZO(f, (e, t) => {
		let n = r.scenes.find((e) => e._id === t);
		if (p.has(t) ? a.folders.has(n.folder ?? "") : !a.folders.has(n.folder ?? "")) return null;
		let i = g(n);
		return i ? {
			...e,
			folder: i
		} : null;
	});
	return f = _.map, {
		map: f,
		changed: _.changed
	};
}
function rk(e, t, n, r = {}) {
	let i = y(e).view, a = ek(i, t).folder;
	if (n === "delete") {
		let n = $O(i, t);
		return ik(e, n.folders, new Set(n.scenes.map((e) => e._id)), r);
	}
	let { block: o } = m(e), s = tk(i, a).flatMap((e) => e._id === t ? tk(i, t).map((e) => e._id) : [e._id]), c = o.folders.flatMap((e) => {
		let n = BO(e);
		if (n === t) return [];
		let r = s.indexOf(n ?? "");
		return r < 0 ? [e] : [{
			...e,
			folder: a,
			sort: (r + 1) * 100
		}];
	}), l = i.scenes.filter((e) => e.folder === t).sort(_h("manual")).map((e) => e._id), u = Math.max(0, ...i.scenes.filter((e) => e.folder === a).map((e) => e.sort ?? 0));
	return ZO(VO(e, { folders: c }), (e, t) => {
		let n = l.indexOf(t);
		return n < 0 ? null : {
			...e,
			folder: a,
			sort: u + (n + 1) * 100
		};
	});
}
function ik(e, t, n, r) {
	let { block: i } = m(e), a = VO(e, {
		folders: i.folders.filter((e) => {
			let n = BO(e);
			return !n || !t.has(n);
		}),
		scenes: i.scenes.filter((e) => {
			let t = BO(e);
			return !t || !n.has(t);
		}),
		positions: i.positions.filter((e) => !(zO(e) && typeof e.scene == "string" && n.has(e.scene))),
		layers: i.layers.filter((e) => !(zO(e) && typeof e.scene == "string" && n.has(e.scene)))
	});
	for (let e of n) a = Fe(a, e);
	return {
		map: IO(e, a, r),
		changed: []
	};
}
function ak(e, t) {
	let n = UO(e).find((e) => e._id === t);
	if (!n) return null;
	let r = KO(e, t), i = new Set(r.map((e) => e._id));
	return {
		atlas: n,
		scenes: r,
		clearsPositions: e.positions.filter((e) => i.has(e.scene)).map((e) => e.who)
	};
}
function ok(e, t, n, r = {}) {
	let i = y(e).view;
	if (!UO(i).some((e) => e._id === t)) throw Error("找不到这个地图集");
	if (n !== null && (n === t || !UO(i).some((e) => e._id === n))) throw Error("要转去的地图集不存在");
	let a = qO(i, t), o = new Set(KO(i, t).map((e) => e._id)), { block: s } = m(e), c = s.folders.filter((e) => {
		let t = BO(e);
		return !t || !a.has(t);
	});
	return n === null ? ik(e, a, o, r) : ZO(VO(e, { folders: c }), (e, t) => o.has(t) ? {
		...e,
		folder: n
	} : null);
}
function sk(e, t) {
	if (!zO(e) || !Array.isArray(e.scenes) || !e.scenes.filter((e) => zO(e) && !e.folder).length) return e;
	let n = Array.isArray(e.folders) ? e.folders : [], r = String(t._id), i = n.some((e) => BO(e) === r);
	return {
		...e,
		folders: i ? n : [...n, t],
		scenes: e.scenes.map((e) => zO(e) && !e.folder ? {
			...e,
			folder: r
		} : e)
	};
}
// src/core/migrate.ts
var ck = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function lk(e, t) {
	let n = ck(e[t]) ? e[t] : null, r = n && ck(n.kernel) ? n.kernel : null;
	if (!n || !r) return e;
	let i = Array.isArray(r.actors) ? r.actors : [], a = r.legacy === !0, o = i.map((e) => {
		if (!ck(e)) return e;
		let t = e.state;
		return !ck(t) || !(Array.isArray(t.items) || Array.isArray(t.effects) || Array.isArray(t.actor)) ? e : (a = !0, {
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
function uk(e, t) {
	let n = ck(e[t]) ? e[t] : null, r = n && ck(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => ck(e) ? {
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
function dk(e, t) {
	let n = ck(e[t]) ? e[t] : null, r = n && ck(n.kernel) ? n.kernel : null;
	if (!n || !r || !Array.isArray(r.actors)) return e;
	let i = r.actors.map((e) => {
		if (!ck(e) || !ck(e.state) || !Array.isArray(e.refs)) return e;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.refs) ck(n) && typeof n.itemId == "string" && typeof n.kind == "string" && typeof n.hash == "string" && t.set(n.itemId, `ref:${n.kind}|${n.hash}`);
		if (!t.size) return e;
		let n = e.state, r = ck(n.items) ? n.items : {}, i = {};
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
function fk(e, t) {
	let n = e[t];
	if (!ck(n) || !ck(n.map)) return e;
	let r = sk(n.map, f(c, d));
	if (r === n.map) return e;
	let i = {
		...n,
		map: r
	}, a = t === "data" && typeof e.savedHash == "string" && e.savedHash === Uf(n);
	return {
		...e,
		[t]: i,
		...a ? { savedHash: Uf(i) } : {}
	};
}
var pk = {
	workspace: {
		4: (e) => e,
		5: (e) => lk(e, "data"),
		6: (e) => uk(e, "data"),
		7: (e) => dk(e, "data"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => fk(e, "data"),
		12: (e) => e,
		13: (e) => e,
		14: (e) => e,
		15: (e) => e,
		16: (e) => e
	},
	save: {
		4: (e) => e,
		5: (e) => lk(e, "snapshot"),
		6: (e) => uk(e, "snapshot"),
		7: (e) => dk(e, "snapshot"),
		8: (e) => e,
		9: (e) => e,
		10: (e) => e,
		11: (e) => fk(e, "snapshot"),
		12: (e) => e,
		13: (e) => e,
		14: (e) => e,
		15: (e) => e,
		16: (e) => e
	}
}, mk = "这个存档由更新版本的扩展创建，请先更新扩展";
function hk(e, t, n = {}) {
	let r = n.current ?? lf[e], i = n.migrations ?? pk[e], a = Number(t.schemaVersion);
	if (!Number.isInteger(a) || a < 0) throw new je("E_BAD_VERSION", "文件内容损坏：缺少有效的版本号");
	if (a > r) throw new je("E_NEWER_DATA", mk, {
		kind: e,
		version: a,
		current: r
	});
	if (!n.migrations && a < 4) throw new je("E_OLD_DATA", "这是旧版扩展的存档（旧扩展包格式），新版不再读取", {
		kind: e,
		version: a
	});
	let o = t;
	for (; a < r;) {
		let t = i[a];
		if (!t) throw new je("E_BAD_VERSION", `无法升级版本 ${a} 的数据`, {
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
function gk(e) {
	return Uf(e);
}
function _k(e) {
	return e.savedHash !== gk(e.data);
}
function vk(e, t) {
	return t.reduce((t, n) => ({
		...t,
		...n(e)
	}), {
		partyNames: [],
		partyCount: 0
	});
}
function yk(e) {
	let t = e.trim();
	if (t.length < 1 || t.length > 40) throw new je("E_BAD_NAME", "存档名需要 1–40 个字");
	return t;
}
function bk(e, t, n = (e) => ` ${e}`) {
	if (!t.has(e)) return e;
	for (let r = 2;; r++) {
		let i = `${e}${n(r)}`;
		if (!t.has(i)) return i;
	}
}
function xk(e) {
	return hk("save", e);
}
function Sk(e) {
	return hk("workspace", e);
}
function Ck(e, t) {
	return t.updatedAt - e.updatedAt || t.createdAt - e.createdAt || e.id.localeCompare(t.id);
}
// src/rules/kernel/people-roster.ts
var wk = [
	"party",
	"npc",
	"enemy"
], Tk = {
	party: "队伍",
	npc: "NPC",
	enemy: "敌人"
}, Ek = (e) => wk.includes(e), Dk = (e, t) => Ek(e.category) ? e.category : t === "character" || t === null ? "party" : "npc";
async function Ok(e, t) {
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
	}])), c = await e.saves.check(t), l = n.actors.map((e) => jk(e, s.get(e.id), c.missing.filter((t) => t.actorId === e.id).map((e) => e.ref.label ?? e.ref.hash)));
	return {
		rows: l,
		difficulty: await Mk(e, t, l, a)
	};
}
function kk(e) {
	return e.map((e) => jk(e, void 0, []));
}
function Ak(e) {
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
function jk(e, t, n) {
	let r = t?.live, i = r?.system ?? {}, a = (t) => t ? e.refs.find((e) => e.itemId === t.id)?.label ?? t.name : null, o = r?.type ?? (typeof e.doc?.type == "string" ? e.doc.type : null), s = r ? Ak(i) : [], c = Number(i.attributes?.hd?.max ?? 0), l = r?.items?.find((e) => typeof e.spellDc == "number" && e.spellDc > 0)?.spellDc ?? null, u = !!i.attributes?.spellcasting || s.length > 0, d = l ?? (u && typeof i.attributes?.spell?.dc == "number" && i.attributes.spell.dc > 0 ? i.attributes.spell.dc : null);
	return {
		id: e.id,
		name: r?.name ?? e.name,
		img: r?.img ?? (typeof e.doc?.img == "string" ? e.doc.img : null),
		type: o,
		loaded: !!r,
		adjustments: e.adjustments,
		category: Dk(e.adjustments, o),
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
async function Mk(e, t, n, r) {
	let i = n.filter((e) => e.loaded && e.adjustments.trashed !== !0), a = i.filter((e) => e.category === "enemy").map((e) => e.id);
	if (!a.length) return null;
	let o = i.filter((e) => e.category === "party").map((e) => e.id), s = await e.call(t, "difficulty", o, a);
	if (s.status !== "complete") throw Error(`算遭遇难度失败：${s.error ?? s.status}`);
	return (await r.show(s.result)).value;
}
var Nk = (e, t) => {
	if (t.doc) return t.off?.length ? {
		...t,
		base: t.doc
	} : {
		...t,
		base: t.doc,
		state: If.shape.state.parse(void 0),
		off: []
	};
	let n = e.bases?.[t.id];
	return n ? {
		...t,
		base: n
	} : t;
};
async function Pk(e, t, n) {
	let r = await e.saves.read(t);
	if (!r) return [];
	let i = n ? new Set(n) : null, a = i ? r.actors.filter((e) => i.has(e.id)) : r.actors;
	if (!a.length) return [];
	let { session: o } = await e.runtime.session(t), s = new Set(await o.call("presentActorIds")), c = a.filter((e) => !s.has(e.id) && !e.legacy), l = c.length ? await e.runtime.rebuildMany(t, c.map((e) => Nk(r, e)), void 0, o) : [], u = new Map(c.map((e, t) => [e.id, l[t]]));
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
var Fk = typeof window < "u", Ik, Lk = (e) => Ik = e, Rk = Symbol();
function zk(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var Bk = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function Vk(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function Hk(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		qk(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function Uk(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function Wk(e) {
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
var Gk = typeof navigator == "object" ? navigator : { userAgent: "" }, Kk = /Macintosh/.test(Gk.userAgent) && /AppleWebKit/.test(Gk.userAgent) && !/Safari/.test(Gk.userAgent), qk = Fk ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !Kk ? Jk : "msSaveOrOpenBlob" in Gk ? Yk : Xk : () => {};
function Jk(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? Wk(r) : Uk(r.href) ? Hk(e, t, n) : (r.target = "_blank", Wk(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		Wk(r);
	}, 0));
}
function Yk(e, t = "download", n) {
	if (typeof e == "string") {
		if (Uk(e)) Hk(e, t, n);
		else {
			let t = document.createElement("a");
			t.href = e, t.target = "_blank", setTimeout(function() {
				Wk(t);
			});
		}
	} else navigator.msSaveOrOpenBlob(Vk(e, n), t);
}
function Xk(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return Hk(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(Bk.HTMLElement)) || "safari" in Bk, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || Kk) && typeof FileReader < "u") {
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
var { assign: Zk } = Object;
function Qk() {
	let e = tn(!0), t = e.run(() => /* @__PURE__ */ F({})), n = [], r = [], i = kr({
		install(e) {
			Lk(i), i._a = e, e.provide(Rk, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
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
var $k = () => {};
function eA(e, t, n, r = $k) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && nn() && rn(i), i;
}
function tA(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var nA = (e) => e(), rA = Symbol(), iA = Symbol();
function aA(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (zk(i) && zk(r) && Object.hasOwn(e, n) && !/* @__PURE__ */ Mr(r) && !/* @__PURE__ */ Tr(r)) {
			e[n] = aA(i, r);
			let t = (/* @__PURE__ */ P(e))[n];
			/* @__PURE__ */ Mr(t) && /* @__PURE__ */ Dr(t) && Ir(t);
		} else e[n] = r;
	}
	return e;
}
var oA = Symbol();
function sA(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, oA);
}
var { assign: cA } = Object;
function lA(e) {
	return !!(/* @__PURE__ */ Mr(e) && e.effect);
}
function uA(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), cA(/* @__PURE__ */ Ur(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = kr(R(() => {
			Lk(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = dA(e, l, t, n, r, !0), c;
}
function dA(e, t, n = {}, r, i, a) {
	let o, s = cA({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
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
		}) : (aA(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		Si().then(() => {
			h === i && (l = !0);
		}), u = !0, tA(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			cA(e, t);
		});
	} : $k;
	function v() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let y = (t, n = "") => {
		if (rA in t) return t[iA] = n, t;
		let i = function() {
			Lk(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			tA(f, {
				args: n,
				name: i[iA],
				store: b,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : b, n);
			} catch (e) {
				throw tA(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (tA(a, e), e)).catch((e) => (tA(o, e), Promise.reject(e))) : (tA(a, l), l);
		};
		return i[rA] = !0, i[iA] = n, i;
	}, b = /* @__PURE__ */ br({
		_p: r,
		$id: e,
		$onAction: eA.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return $k;
			let i = eA(d, t, n.detached, () => a()), a = o.run(() => $i(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, cA({}, c, n)));
			return i;
		},
		$dispose: v
	});
	r._s.set(e, b);
	let x = (r._a && r._a.runWithContext || nA)(() => r._e.run(() => (o = tn()).run(() => t({ action: y }))));
	for (let t in x) {
		let n = x[t];
		/* @__PURE__ */ Mr(n) && !lA(n) || /* @__PURE__ */ Tr(n) ? a || (m && sA(n) && (/* @__PURE__ */ Mr(n) ? n.value = m[t] : ((n instanceof Set || n instanceof Map) && n.clear(), aA(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (x[t] = y(n, t), s.actions[t] = n);
	}
	return cA(b, x), cA(/* @__PURE__ */ P(b), x), Object.defineProperty(b, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				cA(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: b,
			app: r._a,
			pinia: r,
			options: s
		}));
		cA(b, t);
	}), m && a && n.hydrate && n.hydrate(b.$state, m), l = !0, u = !0, b;
}
function fA(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = qi();
		return n ||= o ? Ki(Rk, null) : null, n && Lk(n), n = Ik, n._s.has(e) || (i ? dA(e, t, r, n) : uA(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
function pA(e) {
	let t = /* @__PURE__ */ P(e), n = {};
	for (let r in t) {
		let i = t[r];
		i?.effect ? n[r] = R({
			get: () => e[r],
			set(t) {
				e[r] = t;
			}
		}) : (/* @__PURE__ */ Mr(i) || /* @__PURE__ */ Tr(i)) && (n[r] = /* @__PURE__ */ Kr(e, r));
	}
	return n;
}
// src/stores/app.ts
var mA = fA("app", () => {
	let e = /* @__PURE__ */ Nr(null), t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(null), i = /* @__PURE__ */ F(null);
	function a() {
		if (!e.value) throw Error("助手尚未启动完成");
		return e.value;
	}
	function o(t) {
		e.value = t;
	}
	async function s() {
		let e = await wf(a().db);
		return r.value = e, e;
	}
	async function c(e) {
		let t = vf.parse({
			...await wf(a().db),
			...e
		});
		await a().db.setMeta("settings", t), r.value = t;
	}
	async function l() {
		let e = a(), [t, n] = await Promise.all([Cf(e.db), wf(e.db)]);
		r.value = n, i.value = Sf(t, n, e.now());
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
}), hA = fA("banners", () => {
	let e = /* @__PURE__ */ Nr([]), t = R(() => [...e.value].sort((e, t) => Number(!!t.first) - Number(!!e.first) || t.id - e.id)), n = /* @__PURE__ */ F(0), r = 1;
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
}), gA = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function _A(e) {
	if (typeof e != "object" || !e) return e;
	let t = /* @__PURE__ */ P(e);
	return Array.isArray(t) ? t.map(_A) : gA(t) ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, _A(t)])) : t;
}
function vA(e, t) {
	return yA(e, t);
}
function yA(e, t) {
	if (e === t || typeof e != "object" || !e) return e;
	if (/* @__PURE__ */ Or(e)) return _A(e);
	if (Array.isArray(e)) {
		let n = Array.isArray(t) ? t : [], r = n.length ? new Set(n) : null, i = null;
		for (let t = 0; t < e.length; t++) {
			let a = e[t];
			if (typeof a != "object" || !a || r?.has(a)) continue;
			let o = yA(a, n[t]);
			o !== a && ((i ??= [...e])[t] = o);
		}
		return i ?? e;
	}
	if (!gA(e)) return e;
	let n = typeof t == "object" && t ? t : {}, r = null;
	for (let t of Object.keys(e)) {
		let i = e[t], a = yA(i, n[t]);
		a !== i && ((r ??= { ...e })[t] = a);
	}
	return r ?? e;
}
// src/core/saves/last-words.ts
var bA = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function xA(e, t, n = [], r = []) {
	if (Object.is(e, t)) return r;
	if (Array.isArray(e) && Array.isArray(t)) t.forEach((t, i) => {
		i < e.length ? xA(e[i], t, [...n, i], r) : r.push({
			p: [...n, i],
			v: t
		});
	}), t.length < e.length && r.push({
		p: n,
		n: t.length
	});
	else if (bA(e) && bA(t)) {
		for (let [i, a] of Object.entries(t)) a !== void 0 && (i in e ? xA(e[i], a, [...n, i], r) : r.push({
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
function SA(e, t) {
	let n = (e, t, r) => {
		if (!t.length) return "n" in r ? Array.isArray(e) ? e.slice(0, r.n) : e : "v" in r ? r.v : e;
		let [i, ...a] = t;
		if (Array.isArray(e)) {
			let t = [...e];
			return t[Number(i)] = n(e[Number(i)], a, r), t;
		}
		let o = bA(e) ? e : {};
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
var CA = (e) => `trpg-assistant:last-words:${e}`, wA = () => typeof localStorage > "u" ? null : localStorage;
function TA(e, t, n = wA()) {
	if (!n) return !1;
	try {
		let r = { bases: t.map((t) => ({
			at: t.updatedAt,
			changes: xA({
				...t,
				updatedAt: 0
			}, {
				...e,
				updatedAt: 0
			})
		})) };
		return n.setItem(CA(e.ownerKey), JSON.stringify(r)), !0;
	} catch (e) {
		return console.warn("[trpg-assistant] 关页面前的最后几处改动没记下来（多半是放不下）", e), !1;
	}
}
function EA(e, t = wA()) {
	t?.removeItem(CA(e));
}
function DA(e, t = wA()) {
	let n = t?.getItem(CA(e.ownerKey));
	if (!n) return null;
	try {
		let t = JSON.parse(n).bases.find((t) => t.at === e.updatedAt);
		if (t?.changes.length) return SA(e, t.changes);
	} catch (e) {
		console.warn("[trpg-assistant] 上次关页面前记的改动读不懂，不补", e);
	}
	return EA(e.ownerKey, t), null;
}
// src/stores/campaign.ts
var OA = 500, kA = 1e4, AA = fA("campaign", () => {
	let e = null, t, n, r = null, i = Promise.resolve(), a = /* @__PURE__ */ Nr(null), o = /* @__PURE__ */ Nr(null), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(0), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F("saved"), f = hA(), p = f.add(), m, h = !1, g = R(() => o.value !== null), _ = /* @__PURE__ */ Nr(null), v = 0, y = 0;
	function b() {
		if (!e) throw Error("存档服务尚未初始化");
		return e;
	}
	function x() {
		if (s.value) throw new je("E_READ_ONLY", "插件在另一个窗口里已打开，这个窗口只能查看，不能新建或修改。");
	}
	let S = null;
	function C(t, n) {
		t !== r && (O = t);
		let i = o.value;
		if (o.value = t, S &&= (clearTimeout(S), null), !t || n !== void 0) {
			u.value = n ?? !1;
			return;
		}
		let a = !i || i.ownerKey !== t.ownerKey || i.savedHash !== t.savedHash;
		a && !e?.backgroundSave ? u.value = _k(t) : (i?.data !== t.data || a) && (u.value = !0, S = setTimeout(async () => {
			S = null;
			try {
				if (r === t && e?.backgroundSave && !await le() || o.value !== t) return;
				let n = await e?.backgroundSave?.(t.ownerKey, { kind: "dirty" });
				o.value === t && (u.value = n ?? _k(t));
			} catch (e) {
				console.warn("[trpg-assistant] 未能核对存档摘要", e);
			}
		}, a ? 0 : 400));
	}
	async function w() {
		let t = ++v, n = o.value?.currentSaveId, r = n && e ? await e.campaign.getSave(n) : null;
		t === v && (_.value = r);
	}
	async function T(t, n) {
		e = t, a.value = n, t.lock.onChange((e) => {
			s.value = e;
		}), t.lock.start(), s.value = t.lock.readOnly, ce(n ? await t.campaign.getWorkspace(n.ownerKey) : null), c.value = !0;
	}
	async function E(t) {
		let n = ++y;
		if (a.value?.ownerKey === t?.ownerKey) {
			a.value = t;
			return;
		}
		await D();
		let r = t && e ? await e.campaign.getWorkspace(t.ownerKey) : null;
		n === y && (a.value = t, ce(r), l.value++);
	}
	async function D() {
		for (t !== void 0 && (clearTimeout(t), t = void 0); n;) await n;
		let e = r;
		if (!e || s.value) return;
		let i = se(e).then(() => {
			r === e && (r = null), ue();
		}, (e) => {
			throw de(e), e;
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
		e && !s.value && (O && (oe = TA(e, [O, ...re]) || oe), se(e).then(() => {
			r === e && (r = null), ue();
		}, de));
	}
	let O = null, re = [], ie = 0, oe = !1;
	async function se(e) {
		let t = {
			...e,
			updatedAt: ie = Math.max(Date.now(), ie + 1)
		};
		re = [...re, t];
		try {
			await b().campaign.putWorkspace(t, t.updatedAt), O = t;
		} finally {
			re = re.filter((e) => e !== t);
		}
	}
	function ce(e) {
		let n = e && !s.value ? DA(e) : null;
		C(e), n && (oe = !0, r = n, d.value = "pending", C(n), t = setTimeout(() => void le(), 0));
	}
	let le = () => D().then(() => !0, () => !1);
	function ue() {
		clearTimeout(m), d.value = r ? "pending" : "saved", oe && !r && a.value && (EA(a.value.ownerKey), oe = !1), h = !1, f.remove(p);
	}
	function de(e) {
		if (console.error("[trpg-assistant] 写入工作副本失败", e), d.value = "failed", clearTimeout(m), m = setTimeout(() => {
			le();
		}, kA), h) return;
		let t = ae(e) ? pe : e?.name === "DataCloneError" ? "有一处内容浏览器存不了" : "浏览器没让写";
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
					le();
				}
			}],
			dismiss: () => {
				h = !0, f.remove(p);
			}
		});
	}
	function fe(e) {
		if (x(), !o.value) throw new je("E_NO_WORKSPACE", "还没有当前战役");
		let n = o.value.data;
		r = {
			...o.value,
			data: vA(e(n), n)
		}, d.value === "saved" && (d.value = "pending"), h = !1, C(r), ee ? ne() : (t !== void 0 && clearTimeout(t), t = setTimeout(() => void le(), OA));
	}
	async function me(e) {
		if (x(), !a.value) throw new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await D();
		let t = await b().campaign.startNewCampaign({
			...a.value,
			...e
		});
		return C(t.workspace, !1), l.value++, t.save;
	}
	async function he(e) {
		if (x(), !a.value) throw new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await D();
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
		if (x(), !a.value) throw new je("E_NO_WORKSPACE", "还没有当前战役");
		await D();
		let t = await b().campaign.branch(a.value.ownerKey, e);
		return C(t.workspace), t.save;
	}
	async function ve(e, t = {}) {
		if (x(), !a.value) throw new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		await D(), C(await b().campaign.loadSave(a.value, e, t)), l.value++;
	}
	async function ye(e) {
		if (!a.value) throw new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
		return await D(), e(b(), a.value.ownerKey);
	}
	function be(e) {
		if (!a.value) return Promise.reject(new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天"));
		let t = a.value.ownerKey, n = l.value;
		h = !1;
		let o = i.then(async () => {
			if (await D(), l.value !== n) throw new je("E_REVISION_CONFLICT", "战役已切换，请重试");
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
		if (x(), !a.value) throw new je("E_NO_WORKSPACE", "请先在酒馆中打开一个聊天");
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
		setAway: te,
		backendWrite: be,
		inspect: ye,
		init: T,
		switchOwner: E,
		refreshCurrentSave: w,
		flush: D,
		updateData: fe,
		startNew: me,
		startWith: he,
		save: ge,
		branch: _e,
		load: ve
	};
}), jA = {
	success: 4e3,
	info: 4e3,
	undo: 6e3,
	error: 8e3,
	status: 6e3
}, MA = fA("toast", () => {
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
		return i(s, c ?? jA[t]), s;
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
}), NA = fA("libnotice", () => {
	let e = /* @__PURE__ */ Nr([]);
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
}), PA = fA("updates", () => {
	let e = /* @__PURE__ */ F(!1), t = /* @__PURE__ */ Nr([]), n = /* @__PURE__ */ Nr([]), r = R(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = R(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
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
		let c = NA(), u = c.notices.find((e) => e.key === "update:available");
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
}), FA = [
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
], IA = (e) => {
	let t = FA.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, LA = {
	zh: "中",
	en: "英"
}, RA = (t) => e.find((e) => e.id === t);
function zA(e) {
	let t = RA(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var BA = (e) => e.replace(/（(中文|英文)）$/, "");
function VA(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = zA(r), i = {
			lang: LA[RA(r.set)?.lang ?? ""] ?? "",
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
			label: BA(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var HA = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, UA = (e) => HA[e];
function WA(t, n = []) {
	let r = e.find((e) => e.id === t)?.lang, i = r === "zh" ? "（中文）" : r === "en" ? "（英文）" : "";
	return n.length ? `${n[0]}${n.length > 1 ? `等 ${n.length} 本` : ""}${i}` : `整套官方资料${i}`;
}
function GA(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function KA(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? WA(i.set, GA(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = RA(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = IA(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / FA.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : FA[u].label,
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
var qA = fA("downloads", () => {
	let e = /* @__PURE__ */ Nr([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, s, c = /* @__PURE__ */ Nr(/* @__PURE__ */ new Set());
	async function l(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (c.value = /* @__PURE__ */ new Set([...c.value, o]), n.reported);
		}), v(o, r, a);
		let s = await e.wait(o);
		return x(), s;
	}
	let u = R(() => KA(e.value, t)), d = R(() => VA(u.value.filter((e) => e.status === "running"))), f = R(() => u.value.filter((e) => e.status === "failed" && !c.value.has(e.taskId))), p = R(() => d.value.length), m = R(() => {
		let e = d.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), h = R(() => d.value.length ? d.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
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
			e && (PA().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, MA().success("资料已就绪"), clearTimeout(s), s = setTimeout(() => {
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
}), JA = (e) => !!e && typeof e == "object" && !Array.isArray(e), YA = fA("rel-people", () => {
	let e = AA(), t = () => e.workspace?.data.kernel?.actors ?? [], n = () => JA(e.workspace?.data.map) ? e.workspace.data.map : {}, r = R(() => `${e.owner?.ownerKey ?? ""}|${e.workspace?.currentSaveId ?? ""}`), i = (e, t) => {
		let n = t.kind === "actor" || t.kind === "item" ? e.find((e) => e.id === t.actor) : void 0;
		return !n || t.kind !== "item" ? !!n : n.doc ? (n.doc.items ?? []).some((e) => e._id === t.item) : !(n.state?.itemRemoved ?? []).includes(t.item);
	};
	function a(e) {
		let t = n(), r = [...qS(t.noteLinks).map((e) => e.holder), ...ZS(t.relLinks).flatMap((e) => [e.holder, ...e.type === "entity" ? [e.to] : []])];
		return [...new Map(r.filter((t) => (t.kind === "actor" || t.kind === "item") && e.has(t.actor)).map((e) => [JSON.stringify(e), e])).values()];
	}
	let o = [];
	function s(s, c = {}) {
		let l = r.value, u = t(), d = a(new Set(s)).filter((e) => i(u, e));
		return () => {
			let a = t(), s = d.filter((e) => !i(a, e));
			if (!s.length || r.value !== l) return;
			let u = n(), f = jO(u, u, DO(u, u, s), c);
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
	return $i(() => e.workspace?.data.kernel, () => {
		for (let a = o.length - 1; a >= 0; a--) {
			let s = o[a], c = t();
			s.at === r.value && !e.readOnly && s.refs.every((e) => i(c, e)) && (o.splice(a, 1), e.updateData((e) => ({
				...e,
				map: MO(n(), s.patch, "before")
			})));
		}
	}), { before: s };
}), XA = {
	home: "首页",
	people: "人物",
	map: "地图",
	settings: "设置",
	library: "库"
}, ZA = fA("ui", () => {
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
}), QA = fA("modal", () => {
	let e = /* @__PURE__ */ Nr([{
		id: 0,
		stack: [],
		owner: null
	}]), t = 0, n = () => e.value[e.value.length - 1], r = (t) => {
		e.value = [...e.value.slice(0, -1), {
			...n(),
			...t
		}];
	}, i = R({
		get: () => n().stack,
		set: (e) => r({ stack: e })
	}), a = /* @__PURE__ */ Nr("forward"), o = ZA(), s = R({
		get: () => n().owner,
		set: (e) => r({ owner: e })
	}), c = /* @__PURE__ */ Nr(null);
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
	let d = R(() => i.value.length > 0), f = R(() => i.value[i.value.length - 1]), p = R(() => i.value.length), m = R(() => i.value[0]?.variant ?? "dialog"), h = R(() => i.value.length > 0 && (s.value === null || s.value === o.page));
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
	function ee() {
		i.value.length > 1 ? E() : te();
	}
	function te(e = !1, t = () => void te(e)) {
		return i.value.length ? !e && i.value[0].guard && i.value[0].guard() === !1 || S(e ? i.value.slice(0, -1) : i.value, t) ? !1 : (_(), !0) : !0;
	}
	function ne(e, t = !1) {
		te(t, () => ne(e, t)) && e();
	}
	function O() {
		let e = f.value;
		e && e.key.startsWith("confirm:") && i.value.length > 1 ? E() : e && e.key.startsWith("confirm:") ? te(!0) : te();
	}
	function re() {
		i.value.length > 1 ? E() : O();
	}
	function ie(e, t) {
		i.value = i.value.map((n) => n.key === e ? {
			...n,
			title: t
		} : n);
	}
	function ae(e) {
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
		done: ee,
		close: te,
		closeThen: ne,
		requestClose: O,
		escape: re,
		setTitle: ie,
		setTopHeight: ae
	};
});
// src/ui/kit/choice.ts
function $A(e, t) {
	let n = QA();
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
var ej = {
	class: "trpg-confirm",
	"data-testid": "confirm-page"
}, tj = { class: "trpg-confirm__message" }, nj = {
	key: 0,
	class: "trpg-confirm__scroll",
	"data-testid": "confirm-details",
	tabindex: "0"
}, rj = {
	key: 0,
	class: "trpg-confirm__details"
}, ij = ["data-tone"], aj = { class: "trpg-confirm__h" }, oj = { class: "trpg-confirm__details" }, sj = { class: "trpg-confirm__actions" }, cj = ["data-autofocus"], lj = ["data-autofocus"], uj = /* @__PURE__ */ Ma({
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
		return (e, n) => (I(), Kc("div", ej, [
			L("p", tj, Yt(t.message), 1),
			t.details?.length || t.sections?.length ? (I(), Kc("div", nj, [t.details?.length ? (I(), Kc("ul", rj, [(I(!0), Kc(Ic, null, Uo(t.details, (e) => (I(), Kc("li", { key: e }, Yt(e), 1))), 128))])) : al("", !0), (I(!0), Kc(Ic, null, Uo(t.sections, (e) => (I(), Kc("section", {
				key: e.title,
				class: "trpg-confirm__section",
				"data-tone": e.tone ?? "info"
			}, [L("h4", aj, [rl(Yt(e.title), 1), L("small", null, Yt(e.items.length), 1)]), L("ul", oj, [(I(!0), Kc(Ic, null, Uo(e.items, (e, t) => (I(), Kc("li", { key: t }, Yt(e), 1))), 128))])], 8, ij))), 128))])) : al("", !0),
			L("div", sj, [L("button", {
				class: "trpg-btn",
				type: "button",
				"data-autofocus": t.danger ? "" : void 0,
				onClick: n[0] ||= (e) => t.onAnswer(!1)
			}, Yt(t.cancelLabel ?? "取消"), 9, cj), L("button", {
				class: Rt(["trpg-btn", t.danger ? "trpg-btn--danger" : "trpg-btn--primary"]),
				type: "button",
				"data-autofocus": t.danger ? void 0 : "",
				onClick: n[1] ||= (e) => t.onAnswer(!0)
			}, Yt(t.confirmLabel), 11, lj)])
		]));
	}
}), dj = 0;
function fj(e) {
	return $A({
		key: `confirm:${++dj}`,
		title: e.title,
		component: kr(uj),
		props: (t) => ({
			...e,
			onAnswer: t
		})
	}, !1);
}
// src/stores/libview.ts
var pj = fA("library", () => {
	let t = /* @__PURE__ */ Nr(null), r = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ Nr(null), o = /* @__PURE__ */ Nr([]), s = (t) => e.find((e) => e.kind === "brew" && e.codeSet === t)?.id ?? null, c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ Nr(null), u = /* @__PURE__ */ F(null), d = 0;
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
	async function g(e, i) {
		let s = ++h;
		p.value = !0, m.value = null;
		try {
			let l = e.backend.kernelSave, u = null;
			i && await l.read(i) && (u = await l.libraryOf(i));
			let d = u ?? n(e.rules.list()[0]?.id ?? "dnd5e2014", jf[0]), f = await Oj().prioritize(() => e.backend.library.scoped.shelf(d, void 0, { allDownloads: !0 })), p = !await e.backend.library.service.officialInstalled(d.codeSet);
			if (s !== h) return;
			c.value = p, r.value = !!u, t.value = d, a.value = f, o.value = f.minePacks;
		} catch (e) {
			s === h && (m.value = e instanceof Error ? e.message : String(e)), console.error("[trpg-assistant] 读取书架失败", e);
		} finally {
			s === h && (p.value = !1);
		}
	}
	function _(e) {
		let t = AA();
		return g(e, t.hasCampaign ? t.owner?.ownerKey ?? null : null);
	}
	async function v(e, t, n, r) {
		let a = e.backend.kernelSave, o = await a.libraryOf(t), s = i(o, n, r);
		await a.setLibrary(t, {
			...o,
			...s
		}), await g(e, t);
	}
	async function y(e, t, n) {
		let r = e.backend.kernelSave, a = await r.libraryOf(t);
		for (let [e, t] of Object.entries(n)) a = {
			...a,
			...i(a, e, t)
		};
		await r.setLibrary(t, a), await g(e, t);
	}
	return {
		applySources: y,
		campaignLib: t,
		pairs: l,
		pairsError: u,
		loadPairs: f,
		bound: r,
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
}), mj = 8e3, hj = 15e3, gj = (e) => {
	let t = ZA(e);
	return t.windowOpen && t.page === "library";
};
function _j(e, t) {
	return e() ? new Promise((n) => {
		let r = null, i = t ? setTimeout(() => {
			r?.(), n();
		}, t) : null;
		r = $i(e, (e) => {
			e || (i && clearTimeout(i), r?.(), n());
		});
	}) : Promise.resolve();
}
var vj = () => new Promise((e) => {
	let t = globalThis.requestIdleCallback;
	t ? t(() => e(), { timeout: 500 }) : setTimeout(e, 30);
});
async function yj(e) {
	let t = pj(e), n = () => gj(e) && (t.loading || !t.shelf);
	n() && (await _j(n, mj), await vj());
}
var bj = 0;
async function xj(e) {
	if (!gj(e)) {
		bj = 0;
		return;
	}
	bj ||= Date.now() + hj;
	let t = bj - Date.now();
	t > 0 && await _j(() => gj(e), t), gj(e) || (bj = 0), await vj();
}
// src/stores/roster.ts
var Sj = [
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
], Cj = [{
	id: "manual",
	label: "手动"
}, {
	id: "name",
	label: "名字"
}], wj = (e) => e.category, Tj = (e) => e.adjustments.trashed === !0, Ej = (e) => e.adjustments.pinned === !0, Dj = (e) => Array.isArray(e.adjustments.tags) ? e.adjustments.tags.map(String) : [], Oj = fA("people", () => {
	let e = mA(), t = AA(), n = MA(), r = ZA(), i = /* @__PURE__ */ Nr([]), a = /* @__PURE__ */ Nr(null), o = /* @__PURE__ */ Nr({}), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F("party"), u = /* @__PURE__ */ F("manual"), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F([]), m = 0, h = 0, g, _ = Promise.resolve(), v = _, y = null, b = null, x = null, S = /* @__PURE__ */ new Set(), C = () => t.owner?.ownerKey ?? null, w = () => e.svc().backend.people, T = () => e.svc().backend.views, E = (e) => e instanceof Error ? e.message : String(e);
	function D(e, t, n = e) {
		m++, _ = e, v = n, i.value = [], o.value = {}, a.value = null, c.value = null, s.value = !1, p.value = [], y = null, b = null, x = null, S.clear(), g = void 0, t && r.windowOpen && r.page === "people" && te();
	}
	function ee(e) {
		o.value = {
			...o.value,
			...Object.fromEntries(e.map((e) => [e.id, e]))
		};
	}
	function te() {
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
				let r = new Set(me.value.map((e) => e.id)), s = [...t.filter((e) => r.has(e.id)), ...t.filter((e) => !r.has(e.id))], c = s.filter((e) => r.has(e.id)).length;
				for (let [t, { id: r }] of s.entries()) {
					for (t === c && c > 0 && c < s.length && n === m && await oe(), await new Promise((e) => setTimeout(e, 0)); n === m && (x || S.size);) await Promise.allSettled(x ? [x, ...S] : [...S]);
					if (n !== m || (await xj(), n !== m)) return;
					if (o.value[r]?.status === "complete") continue;
					let i = w().load(e, [r]);
					b = i;
					try {
						let e = await i;
						n === m && ee(e);
					} finally {
						b === i && (b = null);
					}
				}
				n === m && await oe();
			} catch (e) {
				n === m && (c.value = E(e));
			} finally {
				n === m && (s.value = !1, y = null);
			}
		})(), y;
	}
	async function ne() {
		if (y) return y;
		if (!i.value.length) return te();
		await oe();
	}
	async function O(e) {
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
		if (ee(r), r[0]?.status !== "complete") throw Error(r[0]?.error ?? "人物资料尚未就绪");
	}
	async function oe() {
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
	async function se() {
		if (y) return y;
		g !== t.workspace && await oe();
	}
	let ce = R(() => i.value.filter((e) => !Tj(e))), le = R(() => i.value.filter(Tj)), ue = R(() => ({
		all: ce.value.length,
		trash: le.value.length,
		...Object.fromEntries(Sj.map((e) => [e.id, ce.value.filter((t) => wj(t) === e.id).length]))
	})), de = (e, t) => !t || [
		e.name,
		e.race ?? "",
		e.background ?? "",
		...e.classes.map((e) => e.name),
		...Dj(e)
	].some((e) => e.toLowerCase().includes(t)), fe = (e) => {
		let t = u.value === "name" ? [...e].sort((e, t) => e.name.localeCompare(t.name, "zh")) : e;
		return [...t.filter(Ej), ...t.filter((e) => !Ej(e))];
	}, pe = (e) => fe(ce.value.filter((t) => wj(t) === e)), me = R(() => {
		let e = d.value.trim().toLowerCase();
		if (l.value === "trash") return fe(le.value.filter((t) => de(t, e)));
		let t = ce.value.filter((t) => de(t, e));
		return fe(l.value === "all" ? t : t.filter((e) => wj(e) === l.value));
	}), he = R(() => {
		let e = d.value.trim().toLowerCase();
		return !e || l.value === "all" || l.value === "trash" || me.value.length ? null : Sj.map((t) => ({
			...t,
			n: ce.value.filter((n) => wj(n) === t.id && de(n, e)).length
		})).find((e) => e.id !== l.value && e.n > 0) ?? null;
	});
	function ge(e) {
		l.value = e, p.value = [];
	}
	function _e(e = !f.value) {
		f.value = e, p.value = [];
	}
	function ve(e) {
		p.value = p.value.includes(e) ? p.value.filter((t) => t !== e) : [...p.value, e];
	}
	let ye = () => {
		p.value = me.value.map((e) => e.id);
	};
	async function be(e) {
		if (C()) {
			try {
				await xe(async (t) => {
					for (let n = 0; n < e; n++) await w().undo(t);
				});
			} catch (e) {
				n.error(`撤销失败：${e instanceof Error ? e.message : String(e)}`);
			}
			await oe();
		}
	}
	async function xe(e) {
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
	async function Se(e, r, i, a = !0) {
		if (!C()) return !1;
		if (t.readOnly) return n.error("插件在另一个窗口里已打开，这个窗口只能查看"), !1;
		try {
			await xe(i);
		} catch (t) {
			return n.error(`${e}失败：${t instanceof Error ? t.message : String(t)}`), await oe(), !1;
		}
		return a && await oe(), n.undoable(e, () => be(r)), !0;
	}
	let Ce = (e) => e.length === 1 ? `「${i.value.find((t) => t.id === e[0])?.name ?? ""}」` : `${e.length} 个人物`, we = (e, t) => Se(`已把${Ce(e)}移到${Sj.find((e) => e.id === t)?.label}`, 1, async (n) => {
		await w().adjust(n, e, { category: t });
	}), Te = (e, t) => Se(`${t ? "已置顶" : "已取消置顶"}${Ce(e)}`, 1, async (n) => {
		await w().adjust(n, e, { pinned: t ? !0 : null });
	}), Ee = (e, t) => Se(`${t ? "已删除" : "已恢复"}${Ce(e)}${t ? "（可在回收站找回）" : ""}`, 1, async (n) => {
		await w().adjust(n, e, { trashed: t ? !0 : null });
	}), De = (e, t) => Se(e, 1, t);
	async function Oe(e) {
		let t = "", r = 0, i = await Se(`已复制${Ce(e)}`, e.length, async (n) => {
			for (let i of e) {
				let e = await w().copy(n, i);
				e.kernel ? r++ : t = e.result.error ?? "资料不全，建不出这个人物";
			}
			if (!r) throw Error(t);
		});
		return i && t && n.error(`有人物没复制成功：${t}`), i;
	}
	let ke = /* @__PURE__ */ Nr(null);
	async function Ae(e, t, n, r) {
		let i = await Se(`已加入 ${t} ×${n}`, 1, async (t) => {
			let i = await w().fromTemplate(t, e, n, { category: r });
			if (!i.kernel) throw Error(i.made.error ?? "资料不全，建不出这个人物");
		});
		return i && (ke.value = {
			label: t,
			count: n
		}), i;
	}
	async function je() {
		ke.value = null, await be(1);
	}
	async function Me(e, t) {
		let n = null, r = m;
		return await Se(`已新建 ${e}`, 1, async (a) => {
			let o = await w().build(a, {
				name: e,
				items: []
			}, { category: t });
			if (!o.kernel || !o.built.id) throw Error(o.built.error ?? "空白人物没建出来");
			if (r !== m) return;
			n = o.built.id;
			let s = o.kernel.actors.find((e) => e.id === n);
			s && (h++, i.value = [...i.value.filter((e) => e.id !== n), ...kk([s])], ee([{
				id: n,
				name: s.name,
				status: "complete"
			}]));
		}, !1) ? n : null;
	}
	async function Ne(e, t = {}) {
		if (!await fj({
			title: "彻底删除",
			message: `彻底删除${Ce(e)}？删除后不在回收站里，只能用提示条的「撤销」马上找回。`,
			confirmLabel: "彻底删除",
			danger: !0
		})) return !1;
		let n = YA().before(e, t), r = await Se(`已彻底删除${Ce(e)}`, 1, async (t) => {
			await w().purge(t, e), p.value = [];
		});
		return r && n(), r;
	}
	function Pe(e, t) {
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
		patchAdjustments: Pe,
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
		visible: me,
		peersOf: pe,
		counts: ue,
		elsewhere: he,
		trash: le,
		lastAdded: ke,
		addFromTemplate: Ae,
		addBlank: Me,
		undoAdded: je,
		start: D,
		load: te,
		loadActor: ae,
		prioritize: O,
		whenIdle: re,
		waitForContext: ie,
		ensure: ne,
		refresh: oe,
		backToList: se,
		setView: ge,
		toggleSelecting: _e,
		toggle: ve,
		selectAllVisible: ye,
		move: we,
		pin: Te,
		trashed: Ee,
		copy: Oe,
		purge: Ne,
		commitGroup: De
	};
}), kj = {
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
	"hex-rows": "<path d=\"M128,16,225,72V184l-97,56L31,184V72ZM128,35,47,82v92l81,47,81-47V82Z\"/>",
	"hex-cols": "<path d=\"M240,128,184,225H72L16,128,72,31H184ZM221,128,174,47H82L35,128l47,81h92Z\"/>",
	prohibit: "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.56,87.56,0,0,1-20.41,56.28L71.72,60.4A88,88,0,0,1,216,128ZM40,128A87.56,87.56,0,0,1,60.41,71.72L184.28,195.6A88,88,0,0,1,40,128Z\"/>",
	"circle-half": "<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192V40a88,88,0,0,1,0,176Z\"/>",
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
}, Aj = [
	"width",
	"height",
	"innerHTML"
], jj = /* @__PURE__ */ Ma({
	__name: "Icon",
	props: {
		name: {},
		size: {}
	},
	setup(e) {
		let t = e, n = R(() => kj[t.name] ?? ""), r = R(() => `${t.size ?? 18}px`);
		return (e, t) => (I(), Kc("svg", {
			class: "trpg-icon",
			viewBox: "0 0 256 256",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			width: r.value,
			height: r.value,
			innerHTML: n.value
		}, null, 8, Aj));
	}
}), Mj = [
	"data-on",
	"data-mixed",
	"data-dl",
	"data-disabled"
], Nj = [
	"disabled",
	"indeterminate",
	"aria-label"
], Pj = {
	class: "trpg-check__box",
	"aria-hidden": "true"
}, Fj = { class: "trpg-check__text" }, Ij = {
	key: 0,
	class: "trpg-dl"
}, Lj = /* @__PURE__ */ Ma({
	__name: "Checkbox",
	props: /*@__PURE__*/ ds({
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
		let t = Ns(e, "modelValue");
		return (n, r) => (I(), Kc("label", {
			class: "trpg-check",
			"data-on": t.value,
			"data-mixed": e.indeterminate && !t.value ? "true" : void 0,
			"data-dl": e.dl ? "true" : void 0,
			"data-disabled": e.disabled
		}, [
			Ui(L("input", {
				"onUpdate:modelValue": r[0] ||= (e) => t.value = e,
				type: "checkbox",
				disabled: e.disabled,
				indeterminate: e.indeterminate,
				"aria-label": e.label
			}, null, 8, Nj), [[Md, t.value]]),
			L("i", Pj, [t.value ? (I(), qc(jj, {
				key: 0,
				name: "check",
				size: 12
			})) : al("", !0)]),
			L("span", Fj, [Go(n.$slots, "default")]),
			e.dl ? (I(), Kc("span", Ij, [$c(jj, {
				name: "download-simple",
				size: 11
			}), r[1] ||= rl("已下载", -1)])) : al("", !0)
		], 8, Mj));
	}
}), Rj = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, zj = { class: "trpg-confirm__message" }, Bj = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, Vj = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, Hj = { class: "trpg-confirm__h" }, Uj = { class: "trpg-confirm__details" }, Wj = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, Gj = { class: "trpg-confirm__h" }, Kj = {
	key: 1,
	class: "lib-muted"
}, qj = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, Jj = { class: "trpg-confirm__h" }, Yj = { class: "trpg-confirm__details" }, Xj = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, Zj = { class: "trpg-confirm__h" }, Qj = { class: "trpg-confirm__details" }, $j = { class: "trpg-confirm__actions" }, eM = /* @__PURE__ */ Ma({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = R(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), i = R(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), a = R(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), o = R(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), s = R(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), c = /* @__PURE__ */ F(Object.fromEntries(a.value.filter((e) => e.book).map((e) => [e.source, !0]))), l = /* @__PURE__ */ F(!1), u = (e) => e.replace(/\.json$/, "");
		function d(e) {
			t.onAnswer({
				ok: e,
				dontAsk: l.value,
				books: a.value.filter((e) => e.book && c.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (I(), Kc("div", Rj, [
			L("p", zj, "下载《" + Yt(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			L("div", Bj, [
				r.value.length ? (I(), Kc("section", Vj, [
					L("h4", Hj, [n[3] ||= rl("会一起下载的依赖包", -1), L("small", null, Yt(r.value.length), 1)]),
					L("ul", Uj, [(I(!0), Kc(Ic, null, Uo(r.value, (e) => (I(), Kc("li", { key: e.source }, Yt(u(e.file)), 1))), 128))]),
					n[4] ||= L("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : al("", !0),
				a.value.length ? (I(), Kc("section", Wj, [L("h4", Gj, [n[5] ||= rl("还需要这些官方书", -1), L("small", null, Yt(a.value.length), 1)]), (I(!0), Kc(Ic, null, Uo(a.value, (e) => (I(), Kc(Ic, { key: e.source }, [e.book ? (I(), qc(Lj, {
					key: 0,
					modelValue: c.value[e.source],
					"onUpdate:modelValue": (t) => c.value[e.source] = t
				}, {
					default: Hi(() => [rl("一起下载《" + Yt(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (I(), Kc("p", Kj, Yt(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : al("", !0),
				s.value.length ? (I(), Kc("section", qj, [
					L("h4", Jj, [n[6] ||= rl("找不到的依赖", -1), L("small", null, Yt(s.value.length), 1)]),
					L("ul", Yj, [(I(!0), Kc(Ic, null, Uo(s.value, (e) => (I(), Kc("li", { key: e }, Yt(e), 1))), 128))]),
					n[7] ||= L("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : al("", !0),
				i.value.length || o.value.length ? (I(), Kc("section", Xj, [L("h4", Zj, [n[8] ||= rl("已经装好的依赖", -1), L("small", null, Yt(i.value.length + o.value.length), 1)]), L("ul", Qj, [(I(!0), Kc(Ic, null, Uo(i.value, (e) => (I(), Kc("li", { key: e.source }, Yt(u(e.file)), 1))), 128)), (I(!0), Kc(Ic, null, Uo(o.value, (e) => (I(), Kc("li", { key: e.source }, Yt(e.book?.name ?? e.source), 1))), 128))])])) : al("", !0)
			]),
			$c(Lj, {
				modelValue: l.value,
				"onUpdate:modelValue": n[0] ||= (e) => l.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: Hi(() => [...n[9] ||= [rl("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			L("div", $j, [L("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => d(!1)
			}, "取消"), L("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => d(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function tM(e, t) {
	let n = qA(), r = () => void tM(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : WA(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await oM(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function nM(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await qA().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), iM(t) ? (await oM(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void nM(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function rM(e, t, n, r, i) {
	if (r) return [];
	let a = [];
	for (let t of n) a.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!a.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let o = await $A({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: kr(eM),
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
var iM = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, aM = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function oM(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = NA(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!iM(t)) {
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
			s(), nM(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${aM(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => pM).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, aM(n.filename, n.docIdLocal), !1, r)).then((e) => {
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
	let f = l.map((e) => `《${aM(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/format.ts
var sM = (e) => String(e).padStart(2, "0");
function cM(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${sM(t.getHours())}:${sM(t.getMinutes())}`;
}
function lM(e) {
	let t = new Date(e);
	return `${sM(t.getHours())}:${sM(t.getMinutes())}`;
}
function uM(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function dM(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function fM(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/actions.ts
var pM = /* @__PURE__ */ o({
	impactSections: () => gM,
	removeSource: () => bM,
	removeTarget: () => yM,
	removeTargets: () => vM,
	saveToMine: () => xM,
	targetOf: () => hM
}), mM = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function hM(e) {
	return t(e.set).kind === "official" ? e.kind === "adventure" && e.id ? {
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
function gM(e, t) {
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
var _M = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function vM(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", s = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let c = 0; c < 2; c++) try {
		let [l, u] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), d = _M(l, t);
		if ((!r || l.packs.some((e) => e.mustRemove) || c > 0 || n.length > 1) && !await fj({
			title: `${o}${s}？`,
			message: [
				c > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				d ? `另一种语言的同一份（${d} 项）也会一起${o}。` : "",
				u?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${uM(u.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${uM(u.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: gM(l, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let f = await e.backend.removalExecuteMany(l);
		return i.success(`已${o}${s}${f.reclaim ? `，腾出约 ${uM(f.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (c === 0 && /重新预览/.test(a)) continue;
		let l = r.remaining;
		return await pj().refresh(e), await oM(e, r, `${o}${s}`, i, () => void vM(e, l?.length ? l : t, n, !1, i)), !1;
	}
	return !1;
}
function yM(e, t, n, r, i) {
	return vM(e, [t], [n], r, i);
}
function bM(e, t, n, r) {
	return vM(e, [hM(t)], [t.name], n, r);
}
async function xM(e, n, r, i) {
	if (!await fj({
		title: "复制成我的",
		message: `把《${n.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let a = MA(), o = a.push("status", `正在复制《${n.name}》…大书要十几秒`);
	try {
		let s = t(n.set).codeSet, c;
		if (t(n.set).kind === "official") c = await e.backend.library.custom.saveToMine(s, {
			kind: "source",
			source: n.source
		});
		else {
			let t = await mM(e, n);
			if (!t) return a.dismiss(o), r.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(s, {
				kind: "pack",
				docIdLocal: t.docIdLocal
			});
		}
		return a.dismiss(o), a.push("success", `已复制成我的：${c.full ?? n.name}`, i ? { actions: [{
			label: "打开",
			run: () => i(c.id)
		}] } : void 0), await pj().loadPairs(e), !0;
	} catch (e) {
		return a.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), r.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { Ck as $, kh as $a, Ei as $c, Vb as $i, F as $l, nT as $n, Vf as $o, PS as $r, qc as $s, CD as $t, XA as A, rb as Aa, zl as Ac, gx as Ai, Ui as Al, dD as An, Mm as Ao, NC as Ar, Pd as As, vO as At, vA as B, Bh as Ba, Do as Bc, cx as Bi, nn as Bl, aE as Bn, tp as Bo, oC as Br, Hl as Bs, pO as Bt, Oj as C, mb as Ca, qi as Cc, xx as Ci, $i as Cl, UE as Cn, Rm as Co, cw as Cr, ef as Cs, jO as Ct, fj as D, Uy as Da, oo as Dc, vx as Di, ps as Dl, KE as Dn, Pm as Do, PC as Dr, cd as Ds, IO as Dt, pj as E, ib as Ea, so as Ec, nS as Ei, Qi as El, pD as En, Om as Eo, YC as Er, sd as Es, RO as Et, qA as F, tg as Fa, ll as Fc, px as Fi, Xr as Fl, mE as Fn, Bp as Fo, bC as Fr, Kd as Fs, nO as Ft, pA as G, Gh as Ga, Mo as Gc, $x as Gi, Mr as Gl, KT as Gn, $f as Go, rC as Gr, ma as Gs, kD as Gt, mA as H, Vh as Ha, Po as Hc, Px as Hi, Or as Hl, ZT as Hn, Yf as Ho, ZS as Hr, ho as Hs, xO as Ht, PA as I, $h as Ia, Si as Ic, kx as Ii, Zr as Il, hE as In, cp as Io, pC as Ir, wa as Is, BD as It, Dk as J, Sh as Ja, Oo as Jc, Wb as Ji, rn as Jl, HT as Jn, Qf as Jo, AS as Jr, fi as Js, jD as Jt, wk as K, Nh as Ka, jo as Kc, nx as Ki, Dr as Kl, VT as Kn, np as Ko, eC as Kr, Lc as Ks, FD as Kt, NA as L, Zh as La, _o as Lc, ex as Li, Hr as Ll, oE as Ln, lp as Lo, uC as Lr, xa as Ls, JD as Lt, YA as M, rg as Ma, Jc as Mc, mx as Mi, Vi as Ml, VE as Mn, jm as Mo, CC as Mr, jd as Ms, SO as Mt, UA as N, ng as Na, us as Nc, Gx as Ni, en as Nl, yE as Nn, hm as No, hC as Nr, Cu as Ns, hO as Nt, $A as O, Iy as Oa, Ll as Oc, bx as Oi, Hi as Ol, mD as On, Lm as Oo, AC as Or, Md as Os, MO as Ot, WA as P, eg as Pa, ds as Pc, _x as Pi, sn as Pl, wE as Pn, Rp as Po, yC as Pr, Jd as Ps, tO as Pt, Nk as Q, xh as Qa, zi as Qc, Hb as Qi, Sr as Ql, uT as Qn, Hf as Qo, VS as Qr, L as Qs, ID as Qt, MA as R, Lh as Ra, To as Rc, eS as Ri, bn as Rl, sE as Rn, op as Ro, _C as Rr, Rc as Rs, CO as Rt, Tj as S, ob as Sa, pi as Sc, Kx as Si, Vl as Sl, IE as Sn, Em as So, pw as Sr, $u as Ss, tk as St, yj as T, Hy as Ta, co as Tc, Cx as Ti, Zi as Tl, WE as Tn, Fm as To, GC as Tr, Du as Ts, LO as Tt, Qk as U, Rh as Ua, Eo as Uc, rS as Ui, Tr as Ul, BT as Un, Jf as Uo, tC as Ur, zc as Us, SD as Ut, hA as V, Hh as Va, vo as Vc, lx as Vi, ti as Vl, uE as Vn, ep as Vo, qS as Vr, Ic as Vs, gO as Vt, fA as W, Uh as Wa, No as Wc, Rx as Wi, Er as Wl, JT as Wn, ip as Wo, nC as Wr, Tc as Ws, yD as Wt, Ok as X, Dh as Xa, Bi as Xc, Ub as Xi, Br as Xl, Xw as Xn, If as Xo, LS as Xr, nl as Xs, wD as Xt, Pk as Y, Th as Ya, I as Yc, zb as Yi, ni as Yl, GT as Yn, Uf as Yo, DS as Yr, di as Ys, TD as Yt, kk as Z, Ch as Za, Gi as Zc, Bb as Zi, br as Zl, OT as Zn, Pf as Zo, zS as Zr, R as Zs, PD as Zt, kj as _, Ob as _a, Ul as _c, iS as _i, Yi as _l, nD as _n, Vm as _o, gw as _r, rd as _s, nk as _t, hM as a, Rb as aa, Wo as ac, bS as ai, zo as al, kE as an, ih as ao, NT as ar, Tf as as, vk as at, Kr as au, wj as b, cb as ba, tl as bc, aS as bi, ya as bl, uD as bn, Bm as bo, Uw as br, cf as bs, XO as bt, lM as c, qb as ca, $c as cc, xS as ci, Wl as cl, ZE as cn, Xm as co, MT as cr, gf as cs, YO as ct, Ir as cu, rM as d, Tb as da, es as dc, SS as di, Gl as dl, cD as dn, th as do, PT as dr, lf as ds, GO as dt, Ct as du, Qb as ea, al as ec, MS as ei, Ol as el, xD as en, jh as eo, fT as er, Nf as es, yk as et, xr as eu, tM as f, _b as fa, ts as fc, fS as fi, qo as fl, QE as fn, Km as fo, Cw as fr, au as fs, UO as ft, Rt as fu, jj as g, Ab as ga, rs as gc, uS as gi, Ns as gl, RE as gn, Hm as go, bw as gr, rf as gs, ZO as gt, wt as gu, Lj as h, Db as ha, $o as hc, hS as hi, Na as hl, zE as hn, gm as ho, vw as hr, nf as hs, JO as ht, Yt as hu, xM as i, Fb as ia, fc as ic, OS as ii, Bo as il, ND as in, yh as io, oT as ir, wf as is, gk as it, P as iu, ZA as j, Kh as ja, kl as jc, Xx as ji, Rl as jl, qE as jn, Am as jo, wC as jr, Fd as js, mO as jt, QA as k, Ly as ka, Ki as kc, zx as ki, as as kl, sD as kn, km as ko, jC as kr, Bd as ks, dO as kt, cM as l, Kb as la, fo as lc, wS as li, ka as ll, PE as ln, Ym as lo, aT as lr, vf as ls, ak as lt, Lr as lu, oM as m, kb as ma, ns as mc, mS as mi, ss as ml, rD as mn, eh as mo, Iw as mr, od as ms, $O as mt, Nt as mu, yM as n, Pb as na, pc as nc, NS as ni, Go as nl, bD as nn, _h as no, qw as nr, jf as ns, xk as nt, Nr as nu, fM as o, Lb as oa, il as oc, dS as oi, Ea as ol, eD as on, rh as oo, lT as or, Ef as os, bk as ot, Ur as ou, nM as p, Eb as pa, is as pc, pS as pi, Xc as pl, NE as pn, $m as po, zw as pr, hd as ps, ok as pt, zt as pu, Tk as q, Eh as qa, Ao as qc, yx as qi, kr as ql, WT as qn, rp as qo, $S as qr, ci as qs, MD as qt, vM as r, Jb as ra, fs as rc, BS as ri, Lo as rl, vD as rn, wh as ro, AT as rr, Af as rs, Sk as rt, xn as ru, uM as s, Ib as sa, rl as sc, TS as si, Wc as sl, $E as sn, qm as so, wT as sr, yf as ss, hk as st, Rr as su, bM as t, Nb as ta, Kc as tc, IS as ti, Uo as tl, AD as tn, Oh as to, kT as tr, Of as ts, _k as tt, Cr as tu, dM as u, Yb as ua, Ma as uc, CS as ui, Ji as ul, lD as un, Qm as uo, pT as ur, pf as us, WO as ut, bt as uu, Sj as v, Cb as va, gl as vc, oS as vi, os as vl, tD as vn, wm as vo, hw as vr, id as vs, QO as vt, xj as w, Gy as wa, io as wc, jx as wi, Xi as wl, fD as wn, Dm as wo, WC as wr, ld as ws, DO as wt, Ej as x, sb as xa, Il as xc, Wx as xi, Bl as xl, LE as xn, Nm as xo, fw as xr, $l as xs, KO as xt, Cj as y, Mb as ya, Aa as yc, sS as yi, Fa as yl, aD as yn, Im as yo, Lw as yr, tf as ys, rk as yt, AA as z, Wh as za, ko as zc, ox as zi, tn as zl, dE as zn, Wf as zo, iC as zr, li as zs, fO as zt };
