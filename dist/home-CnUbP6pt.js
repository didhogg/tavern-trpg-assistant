import { R as e, l as t, r as n, z as r } from "./__vite-browser-external-Djg7L3Lf.js";
import { F as i } from "./tokens-XgSJo8Xr.js";
// node_modules/zod/v4/core/util.js
function a(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function o(e, t = "|") {
	return e.map((e) => k(e)).join(t);
}
function s(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var c = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function l(e) {
	return new c(e);
}
function u(e) {
	return e == null;
}
function d(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function f(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function p(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function m(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function h(e) {
	return m(e._zod.def) ?? e._zod.def.shape;
}
function g(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return p(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function _(e, t, n) {
	t in e ? p(e, t, n) : e[t] = n;
}
function v(e, t, n, r) {
	let i = h(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? g(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : _(e, a, r ? r(n.value, a) : n.value));
	}
}
function y(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? g(e, n, () => t[n]) : _(e, n, r.value));
	}
}
function b(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function x(e) {
	return JSON.stringify(e);
}
function ee(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var S = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function C(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var te = /* @__PURE__*/ l(() => {
	if (Fe.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function w(e) {
	if (C(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return C(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function ne(e) {
	return w(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var T = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function E(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function D(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function O(e) {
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
function k(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function A(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var re = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, j = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function M(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return v(i, e, ie(e, t)), D(e, b(n, {
		shape: i,
		checks: []
	}));
}
function ie(e, t) {
	let n = h(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function ae(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(ie(e, t)), a = {};
	return v(a, e, Reflect.ownKeys(h(e)).filter((e) => !i.has(e))), D(e, b(n, {
		shape: a,
		checks: []
	}));
}
function oe(e, t) {
	if (!w(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = h(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return D(e, b(e._zod.def, { shape: se(e, t) }));
}
function se(e, t) {
	let n = {};
	return v(n, e, Reflect.ownKeys(h(e))), y(n, t), n;
}
function ce(e, t) {
	if (!w(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return D(e, b(e._zod.def, { shape: se(e, t) }));
}
function le(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return v(n, e, Reflect.ownKeys(h(e))), v(n, t, Reflect.ownKeys(h(t))), D(e, b(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function ue(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(ie(t, n)) : void 0, o = {};
	return v(o, t, Reflect.ownKeys(h(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), D(t, b(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function de(e, t, n) {
	let r = n ? new Set(ie(t, n)) : void 0, i = {};
	return v(i, t, Reflect.ownKeys(h(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), D(t, b(t._zod.def, { shape: i }));
}
function fe(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function pe(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function me(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function he(e) {
	return typeof e == "string" ? e : e?.message;
}
function N(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function ge(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function P(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : he(e.inst?._zod.def?.error?.(e)) ?? he(a?.(e)) ?? he(t?.error?.(e)) ?? he(n.customError?.(e)) ?? he(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var _e = /[\uD800-\uDBFF]/;
function ve(e) {
	let t = e.length;
	if (!_e.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function ye(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function F(e) {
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
function I(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function be(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : we(e, n, r.value);
	}
}
function xe(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function Se(e, t, n) {
	return xe(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Ce(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return xe(this, n, r(this));
			},
			set(e) {
				xe(this, n, e);
			}
		});
	}
	return t;
}
function we(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : xe(this, t, n.bind(this));
		},
		set(e) {
			xe(this, t, e);
		}
	});
}
function Te(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Ee, De = !1, L = {
	configurable: !0,
	get() {
		De = !0;
	}
};
function R(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Ee !== e._zod ? Ee = void 0 : (Ee = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, L);
			let e = De;
			De = !1;
			try {
				let r = n(this);
				return De ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), De ||= e, r;
			} catch (n) {
				throw delete this[t], De ||= e, n;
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
function Oe(e, t, n, r) {
	let i = Te(e, t);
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
var ke = "~constantCatch";
function Ae(e) {
	let t = () => e;
	return t[ke] = !0, t;
}
// node_modules/zod/v4/core/core.js
var z, je = {
	value: void 0,
	enumerable: !1
}, Me = "captureStackTrace" in Error ? Error : null;
function Ne(e) {
	let t = Me;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return Me = null, new e();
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
function B(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			je.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", je);
			} finally {
				je.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), be(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? Ne(u) : this;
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
var V = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, Pe = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(z = globalThis).__zod_globalConfig ?? (z.__zod_globalConfig = {});
var Fe = globalThis.__zod_globalConfig;
function Ie(e) {
	return e && Object.assign(Fe, e), Fe;
}
// node_modules/zod/v4/core/errors.js
function Le() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, s, 2), e.message;
}
function Re(e) {
	this._zod.message = e;
}
var ze = {
	get: Le,
	set: Re,
	enumerable: !0,
	configurable: !0
}, Be = {
	value: void 0,
	enumerable: !1
}, Ve = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), He = /* @__PURE__ */ B("$ZodError", (e, t) => {
	e.name = "$ZodError", Be.value = t, Object.defineProperty(e, "issues", Be), Be.value = void 0, Object.defineProperty(e, "message", ze);
	let n = Object.getPrototypeOf(e);
	Ve.has(n) || (Ve.add(n), Object.defineProperty(n, "toString", {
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
function Ue(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function H(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? Ue(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function We(e, t = (e) => e.message) {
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
function U(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var W = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new V();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => P(e, o, Ie())));
			throw S(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, G = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => P(e, o, Ie())));
			throw S(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, K = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new V();
	return a.issues.length ? q(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function q(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => P(e, n, Ie()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var Ge = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? q(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, Ke = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), qe = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), Je = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== Ke) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return Ye(e, t, n);
});
function Ye(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[qe] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new V();
	return a.issues.length === 0;
}
var Xe = async (e, t, n) => {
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
}, Ze = (e) => {
	let t = W(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, U(n, a));
	};
	return n;
}, Qe = (e) => {
	let t = W(e), n = (e, r, i, a) => t(e, r, i, U(n, a));
	return n;
}, $e = (e) => {
	let t = G(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, U(n, a));
	};
	return n;
}, et = (e) => {
	let t = G(e), n = async (e, r, i, a) => await t(e, r, i, U(n, a));
	return n;
}, tt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return K(e)(t, n, i);
}, nt = (e) => (t, n, r) => K(e)(t, n, r), rt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return Ge(e)(t, n, i);
}, it = (e) => async (t, n, r) => Ge(e)(t, n, r), at = /^[cC][0-9a-z]{6,}$/, ot = /^[0-9a-z]+$/, st = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, ct = /^[0-9a-vA-V]{20}$/, lt = /^[A-Za-z0-9]{27}$/, ut = /^[a-zA-Z0-9_-]{21}$/;
function dt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var ft = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, pt = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, mt = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, ht = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, gt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function _t() {
	return new RegExp(gt, "u");
}
var vt = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, yt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, bt = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, xt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, St = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Ct = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, wt = /^https?$/, Tt = /^\+[1-9]\d{6,14}$/, Et = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function Dt(e) {
	return RegExp(`^${e}$`);
}
var J = /*@__PURE__*/ Dt(Et);
function Ot(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function kt(e) {
	return RegExp(`^${Ot(e)}$`);
}
function At(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${Ot({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${Ot({ precision: e.precision })}` : n;
	return RegExp(`^${Et}T(?:${r})$`);
}
var Y = /^[\s\S]{0,}$/, jt = /^-?\d+$/, X = /^-?\d+(?:\.\d+)?$/, Z = /^(?:true|false)$/i, Mt = /^[^A-Z]*$/, Nt = /^[^a-z]*$/, Pt = /*@__PURE__*/ B("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), Ft = (e) => {
	let t = e.value;
	return !u(t) && t.length !== void 0;
}, It = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, Lt = /*@__PURE__*/ B("$ZodCheckLessThan", (e, t) => {
	Pt.init(e, t);
	let n = It[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: It[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), Rt = /*@__PURE__*/ B("$ZodCheckGreaterThan", (e, t) => {
	Pt.init(e, t);
	let n = It[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: It[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), zt = /*@__PURE__*/ B("$ZodCheckMultipleOf", (e, t) => {
	Pt.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : f(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Bt = /*@__PURE__*/ B("$ZodCheckNumberFormat", (e, t) => {
	Pt.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = re[t.format];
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
}), Vt = /*@__PURE__*/ B("$ZodCheckMaxLength", (e, t) => {
	var n;
	Pt.init(e, t), (n = e._zod.def).when ?? (n.when = Ft), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? ve(r) : i) <= t.maximum) return;
		let a = ye(r);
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
}), Ht = /*@__PURE__*/ B("$ZodCheckMinLength", (e, t) => {
	var n;
	Pt.init(e, t), (n = e._zod.def).when ?? (n.when = Ft), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? ve(r) : i) >= t.minimum) return;
		let a = ye(r);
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
}), Ut = /*@__PURE__*/ B("$ZodCheckLengthEquals", (e, t) => {
	var n;
	Pt.init(e, t), (n = e._zod.def).when ?? (n.when = Ft), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? ve(r) : i;
		if (a === t.length) return;
		let o = ye(r), s = a > t.length;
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
}), Wt = /*@__PURE__*/ B("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	Pt.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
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
}), Gt = /*@__PURE__*/ B("$ZodCheckRegex", (e, t) => {
	Wt.init(e, t), e._zod.check = (n) => {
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
}), Kt = /*@__PURE__*/ B("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= Mt, Wt.init(e, t);
}), qt = /*@__PURE__*/ B("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= Nt, Wt.init(e, t);
}), Jt = /*@__PURE__*/ B("$ZodCheckIncludes", (e, t) => {
	Pt.init(e, t);
	let n = E(t.includes);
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
}), Yt = /*@__PURE__*/ B("$ZodCheckStartsWith", (e, t) => {
	Pt.init(e, t);
	let n = RegExp(`^${E(t.prefix)}.*`);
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
}), Xt = /*@__PURE__*/ B("$ZodCheckEndsWith", (e, t) => {
	Pt.init(e, t);
	let n = RegExp(`.*${E(t.suffix)}$`);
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
}), Zt = /*@__PURE__*/ B("$ZodCheckOverwrite", (e, t) => {
	Pt.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), Qt = class {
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
}, $t = {
	major: 4,
	minor: 6,
	patch: 7
}, en = /*@__PURE__*/ B("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = $t;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = fe(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (pe(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new V();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (ge(t.issues, n, e), i ||= fe(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					ge(t.issues, n, e), i ||= fe(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (fe(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new V();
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
				if (a.async === !1) throw new V();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return Se(this, "~standard", rn(this));
	},
	set "~standard"(e) {
		xe(this, "~standard", e);
	}
}), tn = (e, t) => e.issues.length ? { issues: e.issues.map((e) => P(e, t, Ie())) } : { value: e.value };
async function nn(e, t) {
	let n = { async: !0 };
	return tn(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function rn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return tn(r, n);
			} catch {}
			return nn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var an = /*@__PURE__*/ B("$ZodString", (e, t) => {
	en.init(e, t), e._zod.pattern = t.pattern ?? Y, e._zod.parse = (n, r) => {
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
}), on = /*@__PURE__*/ B("$ZodStringFormat", (e, t) => {
	Wt.init(e, t), an.init(e, t);
}), sn = /*@__PURE__*/ B("$ZodGUID", (e, t) => {
	t.pattern ??= pt, on.init(e, t);
}), cn = /*@__PURE__*/ B("$ZodUUID", (e, t) => {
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
		t.pattern ??= mt(e);
	} else t.pattern ??= mt();
	on.init(e, t);
}), ln = /*@__PURE__*/ B("$ZodEmail", (e, t) => {
	t.pattern ??= ht, on.init(e, t);
});
function un(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function dn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? un(e) || 2 : fn(e, t);
}
function fn(e, t) {
	if (!t.normalize && t.protocol?.source === wt.source && !/^https?:\/\//i.test(e)) return 1;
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
var pn = /[\t\n\r]/g;
function mn(e) {
	return e.replace(pn, "");
}
function hn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function gn(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var _n = /*@__PURE__*/ B("$ZodURL", (e, t) => {
	on.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = dn(r, t);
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
				n.value = mn(r);
				return;
			}
			t.hostname && !hn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !gn(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : mn(r);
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
}), vn = /*@__PURE__*/ B("$ZodEmoji", (e, t) => {
	t.pattern ??= _t(), on.init(e, t);
}), yn = /*@__PURE__*/ B("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? ut : dt(t.length), on.init(e, t);
}), bn = /*@__PURE__*/ B("$ZodCUID", (e, t) => {
	t.pattern ??= at, on.init(e, t);
}), xn = /*@__PURE__*/ B("$ZodCUID2", (e, t) => {
	t.pattern ??= ot, on.init(e, t);
}), Sn = /*@__PURE__*/ B("$ZodULID", (e, t) => {
	t.pattern ??= st, on.init(e, t);
}), Cn = /*@__PURE__*/ B("$ZodXID", (e, t) => {
	t.pattern ??= ct, on.init(e, t);
}), wn = /*@__PURE__*/ B("$ZodKSUID", (e, t) => {
	t.pattern ??= lt, on.init(e, t);
}), Tn = /*@__PURE__*/ B("$ZodISODateTime", (e, t) => {
	t.pattern ??= At(t), on.init(e, t);
}), En = /*@__PURE__*/ B("$ZodISODate", (e, t) => {
	t.pattern ??= J, on.init(e, t);
}), Dn = /*@__PURE__*/ B("$ZodISOTime", (e, t) => {
	t.pattern ??= kt(t), on.init(e, t);
}), On = /*@__PURE__*/ B("$ZodISODuration", (e, t) => {
	t.pattern ??= ft, on.init(e, t);
}), kn = /*@__PURE__*/ B("$ZodIPv4", (e, t) => {
	t.pattern ??= vt, on.init(e, t);
}), An = /^[0-9a-fA-F:.]+$/;
function jn(e) {
	return An.test(e) ? un(`http://[${e}]`) : !1;
}
var Mn = /*@__PURE__*/ B("$ZodIPv6", (e, t) => {
	t.pattern ??= yt, on.init(e, t), e._zod.check = (n) => {
		jn(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Nn = /*@__PURE__*/ B("$ZodCIDRv4", (e, t) => {
	t.pattern ??= bt, on.init(e, t);
});
function Pn(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : jn(n);
}
var Fn = /*@__PURE__*/ B("$ZodCIDRv6", (e, t) => {
	t.pattern ??= xt, on.init(e, t), e._zod.check = (n) => {
		Pn(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function In(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var Ln = /^[0-9a-zA-Z+/]*={0,2}$/, Rn = /*@__PURE__*/ B("$ZodBase64", (e, t) => {
	t.pattern ??= Ln, on.init(e, t), e._zod.check = (n) => {
		In(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), zn = /^[A-Za-z0-9_-]*$/;
function Bn(e) {
	if (!zn.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return In(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var Vn = /*@__PURE__*/ B("$ZodBase64URL", (e, t) => {
	t.pattern ??= zn, on.init(e, t), e._zod.check = (n) => {
		Bn(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Hn = /*@__PURE__*/ B("$ZodE164", (e, t) => {
	t.pattern ??= Tt, on.init(e, t);
});
function Un(e, t = null) {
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
var Wn = /*@__PURE__*/ B("$ZodJWT", (e, t) => {
	on.init(e, t), e._zod.check = (n) => {
		Un(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), Gn = /*@__PURE__*/ B("$ZodNumber", (e, t) => {
	en.init(e, t), e._zod.pattern = X, e._zod.parse = (n, r) => {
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
}), Kn = /*@__PURE__*/ B("$ZodNumberFormat", (e, t) => {
	Bt.init(e, t), Gn.init(e, t);
}), qn = /*@__PURE__*/ B("$ZodBoolean", (e, t) => {
	en.init(e, t), e._zod.pattern = Z, e._zod.parse = (n, r) => {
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
}), Jn = /*@__PURE__*/ B("$ZodUnknown", (e, t) => {
	en.init(e, t), e._zod.parse = (e) => e;
}), Yn = /*@__PURE__*/ B("$ZodNever", (e, t) => {
	en.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function Xn(e, t) {
	let n = N(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of N(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, ge(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var Zn = (e) => Array.isArray(e) ? e.length : -1;
function Qn(e, t, n) {
	e.issues.length && t.issues.push(...me(n, e.issues)), t.value[n] = e.value;
}
var $n = /*@__PURE__*/ B("$ZodArray", (e, t) => {
	en.init(e, t);
	let n = Fe.memoizer;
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
			if (c instanceof Promise) o.push(c.then((t) => Qn(t, r, e)));
			else if (Qn(c, r, e), s && c.issues.length !== 0 && fe(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, Xn(e, Zn);
});
function er(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...me(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var tr = [];
function nr(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : tr, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = A(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function rr(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (fe(n, p)) break;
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
		a instanceof Promise ? e.push(a.then((e) => er(e, n, i, t, d, f))) : er(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var ir = /*@__PURE__*/ B("$ZodObject", (e, t) => {
	en.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = l(() => nr(t));
	R(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || p(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = C, o = t.catchall, s, c = Fe.memoizer;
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
				if (fe(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => er(n, t, e, r, a, o))) : er(s, t, e, r, a, o);
		}
		return o ? rr(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
}), ar = /*@__PURE__*/ B("$ZodObjectJIT", (e, t) => {
	ir.init(e, t);
	let n = e._zod.parse, r = l(() => nr(t)), i = Fe.memoizer, a = (t) => {
		let n = r.value, a = n.symbolKeys, o = new Qt(["payload", "ctx"], {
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
			let n = l[e], r = typeof e == "symbol" ? `syms[${a.indexOf(e)}]` : x(e), i = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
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
	}, o, s = C, c = !Fe.jitless, u = c && te.value, d = t.catchall, f;
	e._zod.parse = (i, l) => {
		f ??= r.value;
		let p = i.value;
		return s(p) ? c && u && l?.async === !1 && l.jitless !== !0 ? (o ||= a(t.shape), i = o(i, l), d ? rr([], p, i, l, f, e, l?.abortEarly === !0) : i) : n(i, l) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function or(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !fe(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => P(e, r, Ie())))
	}), t);
}
var sr = /*@__PURE__*/ B("$ZodUnion", (e, t) => {
	en.init(e, t), R(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), R(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), R(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), R(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => d(e.source)).join("|")})$`);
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
		return a ? Promise.all(o).then((t) => or(t, r, e, i)) : or(o, r, e, i);
	};
});
function cr(e) {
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
var lr = /*@__PURE__*/ B("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, sr.init(e, t);
	let n = e._zod.parse;
	R(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || p(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = m(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = l(() => cr(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!C(o)) return i.issues.push({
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
}), ur = /*@__PURE__*/ B("$ZodIntersection", (e, t) => {
	en.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => fr(e, t, n)) : fr(e, i, a);
	};
});
function dr(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (w(e) && w(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = dr(e[n], t[n]);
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
			let i = e[r], a = t[r], o = dr(i, a);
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
function fr(e, t, n) {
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
	let c = dr(t.value, n.value);
	if (!c.valid) {
		if (fe(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var pr = /*@__PURE__*/ B("$ZodRecord", (e, t) => {
	en.init(e, t);
	let n = Fe.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!w(a)) return r.issues.push({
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
						issues: s.issues.map((e) => P(e, i, Ie())),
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
					e.issues.length && r.issues.push(...me(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...me(n, u.issues)), r.value[l] = u.value);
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
				if (typeof n == "string" && X.test(n) && l.issues.length) {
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
						issues: l.issues.map((e) => P(e, i, Ie())),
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
					e.issues.length && r.issues.push(...me(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...me(n, d.issues)), r.value[u] = d.value);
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
}), mr = /*@__PURE__*/ B("$ZodEnum", (e, t) => {
	en.init(e, t);
	let n = a(t.entries), r = new Set(n);
	e._zod.values = r, R(e, "pattern", (e) => {
		let t = a(e.def.entries).filter((e) => T.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => E(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), hr = /*@__PURE__*/ B("$ZodLiteral", (e, t) => {
	en.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, R(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? E(e) : e ? E(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), gr = /*@__PURE__*/ B("$ZodTransform", (e, t) => {
	en.init(e, t), e._zod.optin = "optional", Fe.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new Pe(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new V();
		return n.value = i, n;
	};
});
function _r(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var vr = /*@__PURE__*/ B("$ZodOptional", (e, t) => {
	en.init(e, t), R(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", R(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), R(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${d(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => _r(e, t)) : _r(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), yr = /*@__PURE__*/ B("$ZodExactOptional", (e, t) => {
	vr.init(e, t), R(e, "values", (e) => e.def.innerType._zod.values), R(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), br = /*@__PURE__*/ B("$ZodNullable", (e, t) => {
	en.init(e, t), R(e, "optin", (e) => e.def.innerType._zod.optin), R(e, "optout", (e) => e.def.innerType._zod.optout), R(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${d(t.source)}|null)$`) : void 0;
	}), R(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), xr = /*@__PURE__*/ B("$ZodDefault", (e, t) => {
	en.init(e, t), e._zod.optin = "defaulted", R(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Sr(e, t)) : Sr(r, t);
	};
});
function Sr(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var Cr = /*@__PURE__*/ B("$ZodPrefault", (e, t) => {
	en.init(e, t), e._zod.optin = "defaulted", R(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), wr = /*@__PURE__*/ B("$ZodNonOptional", (e, t) => {
	en.init(e, t), R(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => Tr(t, e)) : Tr(i, e);
	};
});
function Tr(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function Er(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => P(e, r, Ie())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var Dr = /*@__PURE__*/ B("$ZodCatch", (e, t) => {
	en.init(e, t), R(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), R(e, "optout", (e) => e.def.innerType._zod.optout), R(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => Er(e, r, t, n)) : Er(e, r, t, n);
	};
}), Or = /*@__PURE__*/ B("$ZodPipe", (e, t) => {
	en.init(e, t), R(e, "values", (e) => e.def.in._zod.values), R(e, "optin", (e) => e.def.in._zod.optin), R(e, "optout", (e) => e.def.out._zod.optout), R(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => kr(e, t.in, n)) : kr(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => kr(e, t.out, n)) : kr(r, t.out, n);
	};
});
function kr(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var Ar = /*@__PURE__*/ B("$ZodReadonly", (e, t) => {
	en.init(e, t), R(e, "propValues", (e) => e.def.innerType._zod.propValues), R(e, "values", (e) => e.def.innerType._zod.values), R(e, "optin", (e) => e.def.innerType?._zod?.optin), R(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(jr) : jr(r);
	};
});
function jr(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var Mr = /*@__PURE__*/ B("$ZodCustom", (e, t) => {
	Pt.init(e, t), en.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => Nr(t, n, r, e));
		Nr(i, n, r, e);
	};
});
function Nr(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(I(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var Pr = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, Fr = "~memo", Ir = [];
function Lr(e) {
	return typeof e == "object" && !!e;
}
function Rr(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var zr = /*@__PURE__*/ new WeakMap(), Br = 0, Vr = 1, Hr = 2;
function Ur(e, t, n) {
	let r = zr.get(e);
	if (r !== void 0) return r ? Hr : Br;
	if (t.has(e)) return Hr;
	t.add(e);
	let i = Br, a = (e) => {
		if (i !== Hr && e?._zod) {
			let r = Ur(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = Br;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? Vr : o.value?._zod ? Ur(o.value, t, n) : Br;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = m(c);
			s(e ? o(e, !0) : Vr), a(c.catchall);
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
			s(r ? Ur(r, t, !1) : Vr);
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
	return t.delete(e), Wr(e, i);
}
function Wr(e, t) {
	return t !== Vr && zr.set(e, t === Hr), t;
}
function Gr(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var Kr, qr = [], Jr = {
	alloc(e, t, n) {
		let r = Kr;
		if (!r) return n;
		Kr = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), qr.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && Xr(n, e.value)) throw new Pr();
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
					let i = Ur(e, /* @__PURE__ */ new Set(), !1);
					if (i === Br) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === Hr || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!Lr(l)) return t(s, c);
				let u = c[Fr];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[Fr] = u);
				let d;
				i === c ? d = a : (d = Gr(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...Rr(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				Kr = d;
				let p = qr.length, m = t(s, c);
				Kr = void 0;
				let h = qr.length > p ? qr.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? Rr(e.issues) : Ir), e)) : (h && (h.issues = m.issues.length ? Rr(m.issues) : Ir), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function Yr() {
	return Jr;
}
function Xr(e, t) {
	let n = e[Fr]?.backEdges;
	return n !== void 0 && Lr(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var Zr = () => {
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
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(F(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${k(e.values[0])}` : `Invalid option: expected one of ${o(e.values, "|")}`;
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
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${o(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function Qr() {
	return { localeError: Zr() };
}
// node_modules/zod/v4/core/registries.js
var $r, ei = class {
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
function ti() {
	return new ei();
}
($r = globalThis).__zod_globalRegistry ?? ($r.__zod_globalRegistry = ti());
var ni = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function ri(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function ii(e, t) {
	return new e(ri({
		type: "string",
		...O(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function ai(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function oi(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function si(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ci(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function li(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ui(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function di(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function fi(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function pi(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function mi(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function hi(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function gi(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function _i(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function vi(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function yi(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function bi(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function xi(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Si(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ci(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function wi(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ti(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ei(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Di(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Oi(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ki(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ai(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ji(e, t) {
	return new e(ri({
		type: "number",
		checks: [],
		...O(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Mi(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ni(e, t) {
	return new e({
		type: "boolean",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Pi(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function Fi(e, t) {
	return new e({
		type: "never",
		...O(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ii(e, t) {
	return new Lt({
		check: "less_than",
		...O(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function Li(e, t) {
	return new Lt({
		check: "less_than",
		...O(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Ri(e, t) {
	return new Rt({
		check: "greater_than",
		...O(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function zi(e, t) {
	return new Rt({
		check: "greater_than",
		...O(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function Bi(e, t) {
	return new zt({
		check: "multiple_of",
		...O(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function Vi(e, t) {
	return new Vt({
		check: "max_length",
		...O(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t) {
	return new Ht({
		check: "min_length",
		...O(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ui(e, t) {
	return new Ut({
		check: "length_equals",
		...O(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function Wi(e, t) {
	return new Gt({
		check: "string_format",
		format: "regex",
		...O(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function Gi(e) {
	return new Kt({
		check: "string_format",
		format: "lowercase",
		...O(e)
	});
}
// @__NO_SIDE_EFFECTS__
function Ki(e) {
	return new qt({
		check: "string_format",
		format: "uppercase",
		...O(e)
	});
}
// @__NO_SIDE_EFFECTS__
function qi(e, t) {
	return new Jt({
		check: "string_format",
		format: "includes",
		...O(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function Ji(e, t) {
	return new Yt({
		check: "string_format",
		format: "starts_with",
		...O(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Yi(e, t) {
	return new Xt({
		check: "string_format",
		format: "ends_with",
		...O(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e) {
	return new Zt({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function Zi(e) {
	return /* @__PURE__ */ Xi((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function Qi() {
	return /* @__PURE__ */ Xi((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function $i() {
	return /* @__PURE__ */ Xi((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function ea() {
	return /* @__PURE__ */ Xi((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function ta() {
	return /* @__PURE__ */ Xi((e) => ee(e));
}
// @__NO_SIDE_EFFECTS__
function na(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...O(n)
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...O(n)
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	let n = /* @__PURE__ */ aa((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(I(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(I(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	let n = new Pt({
		check: "custom",
		...O(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function oa(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && p(e, t, n[t]);
	return e;
}
function sa(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? ni,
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
function ca(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function la(e, t, n = {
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
		a && (o.ref ||= a, la(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && oa(o.schema, c), t.io === "input" && ya(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function ua(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function da(e, t) {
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
				ref: `${i("__shared")}#/${r}/${ua(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + ua(a)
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
function fa(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		fa(e);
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
var pa = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), ma = ["oneOf", "anyOf"];
function ha(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function ga(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!pa.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? ha(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			p(n, r, e.length === 1 ? e[0] : ga(e) ?? { allOf: e });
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
			let t = ha(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function _a(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of pa) if (t in e) return;
	let n = t.filter((e) => ma.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = ga(t);
	else {
		let e = n[0], i = ma.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => ga([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, oa(e, r));
}
function va(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : oa(i, s), oa(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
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
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) fa(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) _a(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	oa(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, p(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: xa(t, "input", e.processors),
					output: xa(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function ya(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return ya(r.element, n);
	if (r.type === "set") return ya(r.valueType, n);
	if (r.type === "lazy") return ya(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return ya(r.innerType, n);
	if (r.type === "intersection") return ya(r.left, n) || ya(r.right, n);
	if (r.type === "record" || r.type === "map") return ya(r.keyType, n) || ya(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : ya(r.in, n) || ya(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (ya(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (ya(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (ya(e, n)) return !0;
		return !!(r.rest && ya(r.rest, n));
	}
	return !1;
}
var ba = (e, t = {}) => (n) => {
	let r = sa({
		...n,
		processors: t
	});
	return la(e, r), da(r, e), va(r, e);
}, xa = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = sa({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return la(e, o), da(o, e), va(o, e);
}, Sa = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, Ca = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, wa = (e, t) => {
	Sa(e, "minimum", t), Ca(e, "maximum", t);
}, Ta = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, Ea = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, Da = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, Oa = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, ka = (e, t) => Sa(e, "minimum", t.minimum), Aa = (e, t) => Ca(e, "maximum", t.maximum), ja = (e) => (t, n) => {
	Oa(t, n.format);
	let [r, i] = e[n.format];
	Sa(t, "minimum", r), Ca(t, "maximum", i);
}, Ma = {
	greater_than: (e, t) => Sa(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => Ca(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => Ta(e, t.value),
	number_format: ja(re),
	bigint_format: ja(j),
	min_length: ka,
	max_length: Aa,
	length_equals: (e, t) => wa(e, t.length),
	min_size: ka,
	max_size: Aa,
	size_equals: (e, t) => wa(e, t.size),
	string_format: (e, t) => {
		Oa(e, t.format), t.pattern && Ea(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => Da(e, t.mime)
};
function Na(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) Ma[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && Sa(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && Sa(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && Ca(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && Ca(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && Ta(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && Da(t, i.mime);
	for (let e of i.patterns ?? []) Ea(t, e);
	return t;
}
var Pa = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, Fa = /* @__PURE__ */ new Map([[Ln, St], [zn, Ct]]), Ia = (e) => Fa.get(e) ?? e, La = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = Na(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = Pa[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map(Ia);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, Ra = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = Na(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -Infinity), f = typeof c == "number" && c <= (o ?? Infinity), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : ca(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, za = (e, t, n, r) => {
	n.type = "boolean";
}, Ba = (e, t, n, r) => {
	n.not = {};
}, Va = (e, t, n, r) => {
	let i = e._zod.def, o = a(i.entries);
	o.length === 0 ? n.not = {} : (o.every((e) => typeof e == "number") && (n.type = "number"), o.every((e) => typeof e == "string") && (n.type = "string"), n.enum = o);
}, Ha = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (ca(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (ca(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, Ua = (e, t, n, r) => {
	ca(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, Wa = (e, t, n, r) => {
	ca(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, Ga = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = Na(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = la(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function Ka(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? Ka(t.out) : t.type === "catch" ? Ka(t.innerType) : e._zod.optin;
}
var qa = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && ca(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) p(i.properties, e, la(o[e], t, {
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
		(t.io === "input" ? Ka(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = la(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, Ja = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => la(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, Ya = (e, t, n, r) => {
	let i = e._zod.def, a = la(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = la(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
};
function Xa(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Xa(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Xa(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? X : jt).source)), p;
}
var Za = /* @__PURE__ */ new WeakMap();
function Qa(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of Za.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Xa(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var $a = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = Na(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = la(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) p(i.patternProperties, Ia(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = la(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = Za.get(t);
			n || (n = [], Za.set(t, n), t.deferred.push(() => Qa(t))), n.push(e);
		}
		i.additionalProperties = la(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let c = o._zod.values, l = t.io === "input" && Ka(a.valueType) !== void 0;
	if (c && !a.partial && !l) {
		let e = [...c].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, eo = (e, t, n, r) => {
	let i = e._zod.def, a = la(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, to = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, no = Symbol();
function ro(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (ca(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), no) : JSON.parse(o);
}
var io = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = ro(i.defaultValue, e, t, n, r);
	o !== no && (n.default = o);
}, ao = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = ro(i.defaultValue, e, t, n, r);
	o !== no && (n._prefault = o);
}, oo = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		ca(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, so = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	la(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, co = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, lo = (e, t, n, r) => {
	let i = e._zod.def;
	la(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, uo = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function fo(e, t, n) {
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
var po = /*@__PURE__*/ B("ZodError", (e, t) => {
	He.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	uo.has(n) || (uo.add(n), fo(n, "format", (e) => (t) => We(e, t)), fo(n, "flatten", (e) => (t) => H(e, t)), fo(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, s, 2);
	}), fo(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, s, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), mo = /* @__PURE__ */ W(po), ho = /* @__PURE__ */ G(po), go = /* @__PURE__ */ K(po), _o = /* @__PURE__ */ Ge(po), vo = /* @__PURE__ */ Ze(po), yo = /* @__PURE__ */ Qe(po), bo = /* @__PURE__ */ $e(po), xo = /* @__PURE__ */ et(po), So = /* @__PURE__ */ tt(po), Co = /* @__PURE__ */ nt(po), wo = /* @__PURE__ */ rt(po), To = /* @__PURE__ */ it(po);
// node_modules/zod/v4/classic/schemas.js
function Eo() {
	Fe.localeError || Ie(Qr());
}
function Do() {
	Fe.memoizer || Ie({ memoizer: Yr() });
}
var Oo = /*@__PURE__*/ B("ZodType", (e, t) => (Eo(), en.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(b(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return D(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(Ys(e, t));
	},
	superRefine(e, t) {
		return this.check(Xs(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ Xi(e));
	},
	optional() {
		return js(this);
	},
	exactOptional() {
		return Ns(this);
	},
	nullable() {
		return Fs(this);
	},
	nullish() {
		return js(Fs(this));
	},
	nonoptional(e) {
		return Vs(this, e);
	},
	array() {
		return fs(this);
	},
	or(e) {
		return _s([this, e]);
	},
	and(e) {
		return xs(this, e);
	},
	transform(e) {
		return Gs(this, ks(e));
	},
	default(e) {
		return Ls(this, e);
	},
	prefault(e) {
		return zs(this, e);
	},
	catch(e) {
		return Us(this, e);
	},
	pipe(e) {
		return Gs(this, e);
	},
	readonly() {
		return qs(this);
	},
	describe(e) {
		let t = this.clone();
		return ni.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return ni.get(this);
		let t = this.clone();
		return ni.add(t, e[0]), t;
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
		return Se(this, "~standard", {
			...rn(this),
			jsonSchema: {
				input: xa(this, "input"),
				output: xa(this, "output")
			}
		});
	},
	set "~standard"(e) {
		xe(this, "~standard", e);
	},
	parse: function e(t, n) {
		return mo(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await ho(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return go(this, e, t);
	},
	async safeParseAsync(e, t) {
		return _o(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		xe(this, "spa", e);
	},
	validate(e, t) {
		return Je(this, e, t);
	},
	validateAsync(e, t) {
		return Xe(this, e, t);
	},
	encode: function e(t, n) {
		return vo(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return yo(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await bo(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await xo(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return So(this, e, t);
	},
	safeDecode(e, t) {
		return Co(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return wo(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return To(this, e, t);
	},
	toJSONSchema(e) {
		return ba(this, {})(e);
	},
	get description() {
		return ni.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), ko = /*@__PURE__*/ B("_ZodString", (e, t) => {
	an.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => La(e, t, n, r);
}, /*@__PURE__*/ Ce({
	format: (e) => Na(e).format ?? null,
	minLength: (e) => Na(e).minimum ?? null,
	maxLength: (e) => Na(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ Wi(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ qi(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ Ji(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ Yi(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ Hi(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ Vi(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ Ui(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ Hi(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ Gi(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ Ki(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ Qi());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ Zi(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ $i());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ ea());
	},
	slugify() {
		return this.check(/* @__PURE__ */ ta());
	}
})), Ao = /*@__PURE__*/ B("ZodString", (e, t) => {
	an.init(e, t), ko.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ ai(Io, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ di(zo, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ Ei(es, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ fi(Bo, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ oi(Lo, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ si(Ro, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ ci(Ro, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ li(Ro, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ ui(Ro, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ pi(Vo, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ mi(Ho, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ hi(Uo, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ gi(Wo, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ Ci(Zo, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ wi(Qo, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ _i(Go, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ vi(Ko, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ yi(qo, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ bi(Jo, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ xi(Yo, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ Si(Xo, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ Ti($o, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ Di(Mo, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ Oi(No, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ ki(Po, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ Ai(Fo, e));
	}
});
function Q(e) {
	return /* @__PURE__ */ ii(Ao, e);
}
var jo = /*@__PURE__*/ B("ZodStringFormat", (e, t) => {
	on.init(e, t), ko.init(e, t);
}), Mo = /*@__PURE__*/ B("ZodISODateTime", (e, t) => {
	Tn.init(e, t), jo.init(e, t);
}), No = /*@__PURE__*/ B("ZodISODate", (e, t) => {
	En.init(e, t), jo.init(e, t);
}), Po = /*@__PURE__*/ B("ZodISOTime", (e, t) => {
	Dn.init(e, t), jo.init(e, t);
}), Fo = /*@__PURE__*/ B("ZodISODuration", (e, t) => {
	On.init(e, t), jo.init(e, t);
}), Io = /*@__PURE__*/ B("ZodEmail", (e, t) => {
	ln.init(e, t), jo.init(e, t);
}), Lo = /*@__PURE__*/ B("ZodGUID", (e, t) => {
	sn.init(e, t), jo.init(e, t);
}), Ro = /*@__PURE__*/ B("ZodUUID", (e, t) => {
	cn.init(e, t), jo.init(e, t);
}), zo = /*@__PURE__*/ B("ZodURL", (e, t) => {
	_n.init(e, t), jo.init(e, t);
}), Bo = /*@__PURE__*/ B("ZodEmoji", (e, t) => {
	vn.init(e, t), jo.init(e, t);
}), Vo = /*@__PURE__*/ B("ZodNanoID", (e, t) => {
	yn.init(e, t), jo.init(e, t);
}), Ho = /*@__PURE__*/ B("ZodCUID", (e, t) => {
	bn.init(e, t), jo.init(e, t);
}), Uo = /*@__PURE__*/ B("ZodCUID2", (e, t) => {
	xn.init(e, t), jo.init(e, t);
}), Wo = /*@__PURE__*/ B("ZodULID", (e, t) => {
	Sn.init(e, t), jo.init(e, t);
}), Go = /*@__PURE__*/ B("ZodXID", (e, t) => {
	Cn.init(e, t), jo.init(e, t);
}), Ko = /*@__PURE__*/ B("ZodKSUID", (e, t) => {
	wn.init(e, t), jo.init(e, t);
}), qo = /*@__PURE__*/ B("ZodIPv4", (e, t) => {
	kn.init(e, t), jo.init(e, t);
}), Jo = /*@__PURE__*/ B("ZodIPv6", (e, t) => {
	Mn.init(e, t), jo.init(e, t);
}), Yo = /*@__PURE__*/ B("ZodCIDRv4", (e, t) => {
	Nn.init(e, t), jo.init(e, t);
}), Xo = /*@__PURE__*/ B("ZodCIDRv6", (e, t) => {
	Fn.init(e, t), jo.init(e, t);
}), Zo = /*@__PURE__*/ B("ZodBase64", (e, t) => {
	Rn.init(e, t), jo.init(e, t);
}), Qo = /*@__PURE__*/ B("ZodBase64URL", (e, t) => {
	Vn.init(e, t), jo.init(e, t);
}), $o = /*@__PURE__*/ B("ZodE164", (e, t) => {
	Hn.init(e, t), jo.init(e, t);
}), es = /*@__PURE__*/ B("ZodJWT", (e, t) => {
	Wn.init(e, t), jo.init(e, t);
}), ts = /*@__PURE__*/ B("ZodNumber", (e, t) => {
	Gn.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ra(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Ce({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = Na(e);
		return Math.max(t ?? -Infinity, n ?? -Infinity);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = Na(e);
		return Math.min(t ?? Infinity, n ?? Infinity);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = Na(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => Na(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ Ri(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ zi(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ zi(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ Ii(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ Li(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Li(e, t));
	},
	int(e) {
		return this.check(is(e));
	},
	safe(e) {
		return this.check(is(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ Ri(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ zi(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ Ii(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ Li(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ Bi(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ Bi(e, t));
	},
	finite() {
		return this;
	}
}));
function ns(e) {
	return /* @__PURE__ */ ji(ts, e);
}
var rs = /*@__PURE__*/ B("ZodNumberFormat", (e, t) => {
	Kn.init(e, t), ts.init(e, t);
});
function is(e) {
	return /* @__PURE__ */ Mi(rs, e);
}
var as = /*@__PURE__*/ B("ZodBoolean", (e, t) => {
	qn.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => za(e, t, n, r);
});
function os(e) {
	return /* @__PURE__ */ Ni(as, e);
}
var ss = /*@__PURE__*/ B("ZodUnknown", (e, t) => {
	Jn.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function cs() {
	return /* @__PURE__ */ Pi(ss);
}
var ls = /*@__PURE__*/ B("ZodNever", (e, t) => {
	Yn.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ba(e, t, n, r);
});
function us(e) {
	return /* @__PURE__ */ Fi(ls, e);
}
var ds = /*@__PURE__*/ B("ZodArray", (e, t) => {
	Do(), $n.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ga(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ Hi(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ Hi(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ Vi(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ Ui(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function fs(e, t) {
	return /* @__PURE__ */ na(ds, e, t);
}
var ps = /*@__PURE__*/ B("ZodObject", (e, t) => {
	Do(), ar.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => qa(e, t, n, r), Oe(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return Ts(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(b(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(b(this._zod.def, { catchall: cs() }));
	},
	loose() {
		return this.clone(b(this._zod.def, { catchall: cs() }));
	},
	strict() {
		return this.clone(b(this._zod.def, { catchall: us() }));
	},
	strip() {
		return this.clone(b(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return oe(this, e);
	},
	safeExtend(e) {
		return ce(this, e);
	},
	merge(e) {
		return le(this, e);
	},
	pick(e) {
		return M(this, e);
	},
	omit(e) {
		return ae(this, e);
	},
	partial(...e) {
		return ue(As, this, e[0]);
	},
	exactPartial(...e) {
		return ue(Ms, this, e[0], "exactPartial");
	},
	required(...e) {
		return de(Bs, this, e[0]);
	}
});
function ms(e, t) {
	return new ps({
		type: "object",
		shape: e ?? {},
		...O(t)
	});
}
function hs(e, t) {
	return new ps({
		type: "object",
		shape: e,
		catchall: cs(),
		...O(t)
	});
}
var gs = /*@__PURE__*/ B("ZodUnion", (e, t) => {
	sr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ja(e, t, n, r), e.options = t.options;
});
function _s(e, t) {
	return new gs({
		type: "union",
		options: e,
		...O(t)
	});
}
var vs = /*@__PURE__*/ B("ZodDiscriminatedUnion", (e, t) => {
	gs.init(e, t), lr.init(e, t);
});
function ys(e, t, n) {
	return new vs({
		type: "union",
		options: t,
		discriminator: e,
		...O(n)
	});
}
var bs = /*@__PURE__*/ B("ZodIntersection", (e, t) => {
	ur.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ya(e, t, n, r);
});
function xs(e, t) {
	return new bs({
		type: "intersection",
		left: e,
		right: t
	});
}
var Ss = /*@__PURE__*/ B("ZodRecord", (e, t) => {
	Do(), pr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => $a(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function Cs(e, t, n) {
	return !t || !t._zod ? new Ss({
		type: "record",
		keyType: Q(),
		valueType: e,
		...O(t)
	}) : new Ss({
		type: "record",
		keyType: e,
		valueType: t,
		...O(n)
	});
}
var ws = /*@__PURE__*/ B("ZodEnum", (e, t) => {
	mr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Va(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new ws({
			...t,
			checks: [],
			...O(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new ws({
			...t,
			checks: [],
			...O(r),
			entries: i
		});
	};
});
function Ts(e, t) {
	return new ws({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...O(t)
	});
}
var Es = /*@__PURE__*/ B("ZodLiteral", (e, t) => {
	hr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ha(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function Ds(e, t) {
	return new Es({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...O(t)
	});
}
var Os = /*@__PURE__*/ B("ZodTransform", (e, t) => {
	Do(), gr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wa(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new Pe(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(I(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(I(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function ks(e) {
	return new Os({
		type: "transform",
		transform: e
	});
}
var As = /*@__PURE__*/ B("ZodOptional", (e, t) => {
	vr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => lo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function js(e) {
	return new As({
		type: "optional",
		innerType: e
	});
}
var Ms = /*@__PURE__*/ B("ZodExactOptional", (e, t) => {
	yr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => lo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Ns(e) {
	return new Ms({
		type: "optional",
		innerType: e
	});
}
var Ps = /*@__PURE__*/ B("ZodNullable", (e, t) => {
	br.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => eo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Fs(e) {
	return new Ps({
		type: "nullable",
		innerType: e
	});
}
var Is = /*@__PURE__*/ B("ZodDefault", (e, t) => {
	xr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => io(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function Ls(e, t) {
	return new Is({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ne(t);
		}
	});
}
var Rs = /*@__PURE__*/ B("ZodPrefault", (e, t) => {
	Cr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => ao(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function zs(e, t) {
	return new Rs({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : ne(t);
		}
	});
}
var Bs = /*@__PURE__*/ B("ZodNonOptional", (e, t) => {
	wr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => to(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function Vs(e, t) {
	return new Bs({
		type: "nonoptional",
		innerType: e,
		...O(t)
	});
}
var Hs = /*@__PURE__*/ B("ZodCatch", (e, t) => {
	Dr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => oo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function Us(e, t) {
	return new Hs({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : Ae(t)
	});
}
var Ws = /*@__PURE__*/ B("ZodPipe", (e, t) => {
	Or.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => so(e, t, n, r), e.in = t.in, e.out = t.out;
});
function Gs(e, t) {
	return new Ws({
		type: "pipe",
		in: e,
		out: t
	});
}
var Ks = /*@__PURE__*/ B("ZodReadonly", (e, t) => {
	Ar.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => co(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function qs(e) {
	return new Ks({
		type: "readonly",
		innerType: e
	});
}
var Js = /*@__PURE__*/ B("ZodCustom", (e, t) => {
	Mr.init(e, t), Oo.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ua(e, t, n, r);
});
function Ys(e, t = {}) {
	return /* @__PURE__ */ ra(Js, e, t);
}
function Xs(e, t) {
	return /* @__PURE__ */ ia(e, t);
}
// src/core/errors.ts
var Zs = class extends Error {
	code;
	details;
	constructor(e, t, n) {
		super(t), this.name = "TrpgError", this.code = e, this.details = n;
	}
};
function Qs(e) {
	return e?.name === "QuotaExceededError";
}
var $s = "存储空间不足：可以清空最近删除的存档", ec = {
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
}, tc = 1048576, nc = [
	{
		id: "image",
		label: "图片",
		foundry: ["IMAGE"],
		preview: "image",
		autoPreviewLimit: 12 * tc
	},
	{
		id: "animated",
		label: "动图",
		foundry: [],
		preview: "image",
		autoPreviewLimit: 6 * tc
	},
	{
		id: "video",
		label: "视频",
		foundry: ["VIDEO"],
		preview: "video",
		autoPreviewLimit: 24 * tc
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
		autoPreviewLimit: 1 * tc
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
], rc = (e) => nc.find((t) => t.id === e) ?? nc[nc.length - 1];
function ic(e) {
	let t = e.toLowerCase().replace(/^\./, "");
	for (let e of nc) for (let n of e.foundry) {
		let r = ec[n][t];
		if (r) return {
			format: e.id,
			mime: r
		};
	}
	return null;
}
function ac(e) {
	let t = e.toLowerCase(), n = [];
	for (let e of Object.keys(ec)) for (let [r, i] of Object.entries(ec[e])) i === t && !n.includes(r) && n.push(r);
	return n.length ? n.includes("jpg") ? "jpg" : n.find((e) => e !== "m4v" && e !== "mid") ?? n[0] : null;
}
// src/core/assets/registry/sniff.ts
var oc = (e, t, n) => String.fromCharCode(...e.subarray(t, Math.min(n, e.length))), sc = (e, t) => e[t] ?? -1, cc = [
	{
		mime: "image/png",
		test: (e) => sc(e, 0) === 137 && oc(e, 1, 4) === "PNG",
		format: (e) => uc(e, "acTL") ? "animated" : "image"
	},
	{
		mime: "image/jpeg",
		test: (e) => sc(e, 0) === 255 && sc(e, 1) === 216 && sc(e, 2) === 255
	},
	{
		mime: "image/gif",
		test: (e) => /^GIF8[79]a$/.test(oc(e, 0, 6)),
		format: (e) => dc(e) > 1 ? "animated" : "image"
	},
	{
		mime: "image/webp",
		test: (e) => oc(e, 0, 4) === "RIFF" && oc(e, 8, 12) === "WEBP",
		format: (e) => oc(e, 12, 16) === "VP8X" && sc(e, 20) & 2 ? "animated" : "image"
	},
	{
		mime: "image/avif",
		test: (e) => oc(e, 4, 8) === "ftyp" && /^avi[fs]/.test(oc(e, 8, 12))
	},
	{
		mime: "image/bmp",
		test: (e) => oc(e, 0, 2) === "BM" && e.length > 14
	},
	{
		mime: "image/tiff",
		test: (e) => ["II*\0", "MM\0*"].includes(oc(e, 0, 4))
	},
	{
		mime: "video/mp4",
		test: (e) => oc(e, 4, 8) === "ftyp" && !/^avi[fs]/.test(oc(e, 8, 12))
	},
	{
		mime: "video/webm",
		test: (e) => sc(e, 0) === 26 && sc(e, 1) === 69 && sc(e, 2) === 223 && sc(e, 3) === 163
	},
	{
		mime: "audio/ogg",
		test: (e) => oc(e, 0, 4) === "OggS"
	},
	{
		mime: "audio/flac",
		test: (e) => oc(e, 0, 4) === "fLaC"
	},
	{
		mime: "audio/wav",
		test: (e) => oc(e, 0, 4) === "RIFF" && oc(e, 8, 12) === "WAVE"
	},
	{
		mime: "audio/mpeg",
		test: (e) => oc(e, 0, 3) === "ID3" || sc(e, 0) === 255 && (sc(e, 1) & 224) == 224
	},
	{
		mime: "application/pdf",
		test: (e) => oc(e, 0, 5) === "%PDF-"
	},
	{
		mime: "model/gltf-binary",
		test: (e) => oc(e, 0, 4) === "glTF"
	}
], lc = (e) => e.startsWith("image/") ? "image" : e.startsWith("video/") ? "video" : e.startsWith("audio/") ? "audio" : e === "application/pdf" ? "document" : e.startsWith("model/") ? "model3d" : "unknown";
function uc(e, t) {
	for (let n = 8; n + 8 <= e.length;) {
		let r = (sc(e, n) << 24 | sc(e, n + 1) << 16 | sc(e, n + 2) << 8 | sc(e, n + 3)) >>> 0, i = oc(e, n + 4, n + 8);
		if (i === t) return !0;
		if (i === "IDAT" || i === "IEND") return !1;
		n += 12 + r;
	}
	return !1;
}
function dc(e) {
	let t = 0;
	for (let n = 13; n + 1 < e.length; n++) if (e[n] === 33 && e[n + 1] === 249 && (t++, t > 1)) return t;
	return t;
}
var fc = /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i, pc = (e) => new TextDecoder("utf-8", { fatal: !1 }).decode(e.subarray(0, Math.min(e.length, 262144)));
function mc(e) {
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
function hc(e, t = {}) {
	let n = /\.([a-z0-9]+)$/i.exec(t.name ?? "")?.[1]?.toLowerCase(), r = n ? ic(n) : null, i = cc.find((t) => t.test(e)), a, o, s = "content";
	if (i) a = i.mime, t.mime?.startsWith("audio/") && (a === "video/webm" || a === "audio/ogg") && (a = t.mime), o = i.format ? i.format(e) : lc(a);
	else if (fc.test(pc(e))) a = "image/svg+xml", o = "image";
	else if (r) a = r.mime, o = r.format, s = "extension";
	else return {
		format: "unknown",
		mime: t.mime || "application/octet-stream",
		ext: n ?? "bin",
		trusted: "none",
		mismatch: !1
	};
	let c = ac(a) ?? n ?? "bin", l = r?.mime;
	return {
		format: o,
		mime: a,
		ext: c,
		trusted: s,
		mismatch: s === "content" && !!l && l !== a && (l !== "video/webm" || a !== "audio/webm"),
		...a === "image/svg+xml" ? { monochrome: mc(pc(e)) } : {}
	};
}
var gc = [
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
function _c(e) {
	return gc.find((t) => t.test(e))?.mime;
}
function vc(e, t) {
	let n = _c(t);
	if (n) {
		if (t.length > 10485760) throw new Zs("E_BAD_CONTENT", `文件内容损坏：图片「${e}」过大`);
		return n;
	}
	let r = hc(t);
	if (r.trusted !== "content") throw new Zs("E_BAD_CONTENT", `文件内容损坏：图片「${e}」不合法`);
	if (t.length > 67108864) throw new Zs("E_BAD_CONTENT", `文件内容损坏：素材「${e}」过大`);
	return r.mime;
}
function yc(e) {
	let t = hc(e);
	return t.trusted === "content" ? t.mime : "application/octet-stream";
}
(/* @__PURE__ */ e(((e, t, n) => {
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
			}, (typeof window > "u" ? "undefined" : n(window)) === "object" ? window.encodeURIComponent(window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf("/")) + "/") : typeof process > "u" && typeof location < "u" && encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf("/")) + "/"), S = "gdal3WebAssembly.data", typeof m.locateFilePackage != "function" || m.locateFile || (m.locateFile = m.locateFilePackage, se("warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)")), S = m.locateFile ? m.locateFile(S, "") : S, E = r.remote_package_size, l = null, (u = m.getPreloadedPackage ? m.getPreloadedPackage(S, E) : null) || (i = S, a = E, o = function(e) {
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
			var v, y, b, x, ee, S = Object.assign({}, m), C = "./this.program", te = function(e, t) {
				throw t;
			}, w = (typeof window > "u" ? "undefined" : n(window)) == "object", ne = typeof importScripts == "function", T = (typeof process > "u" ? "undefined" : n(process)) == "object" && n(process.versions) == "object" && typeof process.versions.node == "string", E = "";
			T ? (v = f, y = h, E = ne ? y.dirname(E) + "/" : __dirname + "/", b = function(e, t) {
				return e = xe(e) ? new URL(e) : y.normalize(e), v.readFileSync(e, t ? void 0 : "utf8");
			}, x = function(e) {
				return e = b(e, !0), e = e.buffer ? e : new Uint8Array(e);
			}, ee = function(e, t, n) {
				var r = !(3 < arguments.length && arguments[3] !== void 0) || arguments[3];
				e = xe(e) ? new URL(e) : y.normalize(e), v.readFile(e, r ? void 0 : "utf8", function(e, i) {
					e ? n(e) : t(r ? i.buffer : i);
				});
			}, !m.thisProgram && 1 < process.argv.length && (C = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), te = function(e, t) {
				throw process.exitCode = e, t;
			}, m.inspect = function() {
				return "[Emscripten Module object]";
			}) : (w || ne) && (ne ? E = self.location.href : typeof document < "u" && document.currentScript && (E = document.currentScript.src), E = (E = d || E).indexOf("blob:") === 0 ? "" : E.substr(0, E.replace(/[?#].*/, "").lastIndexOf("/") + 1), b = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.send(null), t.responseText;
			}, ne && (x = function(e) {
				var t = new XMLHttpRequest();
				return t.open("GET", e, !1), t.responseType = "arraybuffer", t.send(null), new Uint8Array(t.response);
			}), ee = function(e, t, n) {
				var r = new XMLHttpRequest();
				r.open("GET", e, !0), r.responseType = "arraybuffer", r.onload = function() {
					r.status == 200 || r.status == 0 && r.response ? t(r.response) : n();
				}, r.onerror = n, r.send(null);
			});
			var D, O, k, A, re, j, M, ie, ae, oe = m.print || console.log.bind(console), se = m.printErr || console.error.bind(console), ce = (Object.assign(m, S), m.arguments && m.arguments, m.thisProgram && (C = m.thisProgram), m.quit && (te = m.quit), m.wasmBinary && (D = m.wasmBinary), (typeof WebAssembly > "u" ? "undefined" : n(WebAssembly)) != "object" && ve("no native wasm support detected"), !1);
			function le(e, t) {
				e || ve(t);
			}
			function ue() {
				var e = O.buffer;
				m.HEAP8 = k = new Int8Array(e), m.HEAP16 = re = new Int16Array(e), m.HEAPU8 = A = new Uint8Array(e), m.HEAPU16 = new Uint16Array(e), m.HEAP32 = j = new Int32Array(e), m.HEAPU32 = M = new Uint32Array(e), m.HEAPF32 = ie = new Float32Array(e), m.HEAPF64 = ae = new Float64Array(e);
			}
			var de = [], fe = [], pe = [];
			function me() {
				if (m.preRun) for (typeof m.preRun == "function" && (m.preRun = [m.preRun]); m.preRun.length;) e = m.preRun.shift(), de.unshift(e);
				var e;
				Te(de);
			}
			function he() {
				if (m.postRun) for (typeof m.postRun == "function" && (m.postRun = [m.postRun]); m.postRun.length;) e = m.postRun.shift(), pe.unshift(e);
				var e;
				Te(pe);
			}
			var N = 0, ge = null;
			function P(e) {
				var t;
				N++, (t = m.monitorRunDependencies) != null && t.call(m, N);
			}
			function _e(e) {
				var t;
				N--, (t = m.monitorRunDependencies) != null && t.call(m, N), N == 0 && ge && (t = ge, ge = null, t());
			}
			function ve(e) {
				(n = m.onAbort) != null && n.call(m, e), se(e = "Aborted(" + e + ")"), ce = !0, e += ". Build with -sASSERTIONS for more info.";
				var n = new WebAssembly.RuntimeError(e);
				throw t(n), n;
			}
			var ye, F, I, be = function(e) {
				return e.startsWith("data:application/octet-stream;base64,");
			}, xe = function(e) {
				return e.startsWith("file://");
			};
			function Se(e) {
				if (e == ye && D) return new Uint8Array(D);
				if (x) return x(e);
				throw "both async and sync fetching of the wasm failed";
			}
			function Ce(e, t, n) {
				return function(e) {
					if (!D && (w || ne)) {
						if (typeof fetch == "function" && !xe(e)) return fetch(e, { credentials: "same-origin" }).then(function(t) {
							if (t.ok) return t.arrayBuffer();
							throw "failed to load wasm binary file at '" + e + "'";
						}).catch(function() {
							return Se(e);
						});
						if (ee) return new Promise(function(t, n) {
							ee(e, function(e) {
								return t(new Uint8Array(e));
							}, n);
						});
					}
					return Promise.resolve().then(function() {
						return Se(e);
					});
				}(e).then(function(e) {
					return WebAssembly.instantiate(e, t);
				}).then(function(e) {
					return e;
				}).then(n, function(e) {
					se(`failed to asynchronously prepare wasm: ${e}`), ve(e);
				});
			}
			function we(e) {
				this.name = "ExitStatus", this.message = `Program terminated with exit(${e})`, this.status = e;
			}
			function Te(e) {
				for (; 0 < e.length;) e.shift()(m);
			}
			be(ye = "gdal3WebAssembly.wasm") || (at = ye, ye = m.locateFile ? m.locateFile(at, E) : E + at);
			var Ee = m.noExitRuntime || !0;
			function De(e, t, n) {
				for (var r = t + n, i = t; e[i] && !(r <= i);) ++i;
				if (16 < i - t && e.buffer && ke) return ke.decode(e.subarray(t, i));
				for (var a = ""; t < i;) {
					var o, s, c = e[t++];
					128 & c ? (s = 63 & e[t++], (224 & c) == 192 ? a += String.fromCharCode((31 & c) << 6 | s) : (o = 63 & e[t++], (c = (240 & c) == 224 ? (15 & c) << 12 | s << 6 | o : (7 & c) << 18 | s << 12 | o << 6 | 63 & e[t++]) < 65536 ? a += String.fromCharCode(c) : (s = c - 65536, a += String.fromCharCode(55296 | s >> 10, 56320 | 1023 & s)))) : a += String.fromCharCode(c);
				}
				return a;
			}
			function L(e, t) {
				return e ? De(A, e, t) : "";
			}
			function R(e) {
				var t = Ae[e];
				return t || (e >= Ae.length && (Ae.length = e + 1), Ae[e] = t = Oe.get(e)), t;
			}
			var Oe, ke = typeof TextDecoder < "u" ? new TextDecoder("utf8") : void 0, Ae = [], z = [], je = 0, Me = 0;
			function Ne(e) {
				this.excPtr = e, this.ptr = e - 24, this.set_type = function(e) {
					M[this.ptr + 4 >> 2] = e;
				}, this.get_type = function() {
					return M[this.ptr + 4 >> 2];
				}, this.set_destructor = function(e) {
					M[this.ptr + 8 >> 2] = e;
				}, this.get_destructor = function() {
					return M[this.ptr + 8 >> 2];
				}, this.set_caught = function(e) {
					k[this.ptr + 12 | 0] = e = +!!e;
				}, this.get_caught = function() {
					return k[this.ptr + 12 | 0] != 0;
				}, this.set_rethrown = function(e) {
					k[this.ptr + 13 | 0] = e = +!!e;
				}, this.get_rethrown = function() {
					return k[this.ptr + 13 | 0] != 0;
				}, this.init = function(e, t) {
					this.set_adjusted_ptr(0), this.set_type(e), this.set_destructor(t);
				}, this.set_adjusted_ptr = function(e) {
					M[this.ptr + 16 >> 2] = e;
				}, this.get_adjusted_ptr = function() {
					return M[this.ptr + 16 >> 2];
				}, this.get_exception_ptr = function() {
					var e;
					return It(this.get_type()) ? M[this.excPtr >> 2] : (e = this.get_adjusted_ptr()) === 0 ? this.excPtr : e;
				};
			}
			function B(e) {
				var t = Me;
				if (!t) return jt(0), 0;
				var n = new Ne(t), r = (n.set_adjusted_ptr(t), n.get_type());
				if (r) {
					for (var i in e) {
						if (i = e[i], i === 0 || i === r) break;
						var a = n.ptr + 16;
						if (Ft(i, r, a)) return jt(i), t;
					}
					jt(r);
				} else jt(0);
				return t;
			}
			var V = {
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
					var t = V.isAbs(e), n = e.substr(-1) === "/";
					return (e = (e = V.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || t ? e : ".") && n && (e += "/"), (t ? "/" : "") + e;
				},
				dirname: function(e) {
					var e = V.splitPath(e), t = e[0], e = e[1];
					return t || e ? t + (e &&= e.substr(0, e.length - 1)) : ".";
				},
				basename: function(e) {
					var t;
					return e === "/" ? "/" : (t = (e = (e = V.normalize(e)).replace(/\/$/, "")).lastIndexOf("/")) === -1 ? e : e.substr(t + 1);
				},
				join: function() {
					var e = Array.prototype.slice.call(arguments);
					return V.normalize(e.join("/"));
				},
				join2: function(e, t) {
					return V.normalize(e + "/" + t);
				}
			}, Pe = function() {
				if ((typeof crypto > "u" ? "undefined" : n(crypto)) == "object" && typeof crypto.getRandomValues == "function") return function(e) {
					return crypto.getRandomValues(e);
				};
				if (T) try {
					var e, t = g;
					return t.randomFillSync ? function(e) {
						return t.randomFillSync(e);
					} : (e = t.randomBytes, function(t) {
						return t.set(e(t.byteLength)), t;
					});
				} catch {}
				ve("initRandomDevice");
			}, Fe = function(e) {
				return (Fe = Pe())(e);
			}, Ie = {
				resolve: function() {
					for (var e = "", t = !1, n = arguments.length - 1; -1 <= n && !t; n--) {
						var r = 0 <= n ? arguments[n] : K.cwd();
						if (typeof r != "string") throw TypeError("Arguments to path.resolve must be strings");
						if (!r) return "";
						e = r + "/" + e, t = V.isAbs(r);
					}
					return (t ? "/" : "") + (e = V.normalizeArray(e.split("/").filter(function(e) {
						return !!e;
					}), !t).join("/")) || ".";
				},
				relative: function(e, t) {
					function n(e) {
						for (var t = 0; t < e.length && e[t] === ""; t++);
						for (var n = e.length - 1; 0 <= n && e[n] === ""; n--);
						return n < t ? [] : e.slice(t, n - t + 1);
					}
					e = Ie.resolve(e).substr(1), t = Ie.resolve(t).substr(1);
					for (var r = n(e.split("/")), i = n(t.split("/")), a = Math.min(r.length, i.length), o = a, s = 0; s < a; s++) if (r[s] !== i[s]) {
						o = s;
						break;
					}
					for (var c = [], s = o; s < r.length; s++) c.push("..");
					return (c = c.concat(i.slice(o))).join("/");
				}
			}, Le = [], Re = function(e) {
				for (var t = 0, n = 0; n < e.length; ++n) {
					var r = e.charCodeAt(n);
					r <= 127 ? t++ : r <= 2047 ? t += 2 : 55296 <= r && r <= 57343 ? (t += 4, ++n) : t += 3;
				}
				return t;
			}, ze = function(e, t, n, r) {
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
			function Be(e, t, n) {
				return n = 0 < n ? n : Re(e) + 1, n = Array(n), e = ze(e, n, 0, n.length), t && (n.length = e), n;
			}
			function Ve(e) {
				n = e, t = 65536, e = Math.ceil(n / t) * t;
				var t, n = At(65536, e);
				return n ? (t = n, n = e, A.fill(0, t, t + n), t) : 0;
			}
			function He(e, t) {
				var n = 0;
				return e && (n |= 365), t && (n |= 146), n;
			}
			var Ue = {
				ttys: [],
				init: function() {},
				shutdown: function() {},
				register: function(e, t) {
					Ue.ttys[e] = {
						input: [],
						output: [],
						ops: t
					}, K.registerDevice(e, Ue.stream_ops);
				},
				stream_ops: {
					open: function(e) {
						var t = Ue.ttys[e.node.rdev];
						if (!t) throw new K.ErrnoError(43);
						e.tty = t, e.seekable = !1;
					},
					close: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					fsync: function(e) {
						e.tty.ops.fsync(e.tty);
					},
					read: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.get_char) throw new K.ErrnoError(60);
						for (var a, o = 0, s = 0; s < r; s++) {
							try {
								a = e.tty.ops.get_char(e.tty);
							} catch {
								throw new K.ErrnoError(29);
							}
							if (a === void 0 && o === 0) throw new K.ErrnoError(6);
							if (a == null) break;
							o++, t[n + s] = a;
						}
						return o && (e.node.timestamp = Date.now()), o;
					},
					write: function(e, t, n, r, i) {
						if (!e.tty || !e.tty.ops.put_char) throw new K.ErrnoError(60);
						try {
							for (var a = 0; a < r; a++) e.tty.ops.put_char(e.tty, t[n + a]);
						} catch {
							throw new K.ErrnoError(29);
						}
						return r && (e.node.timestamp = Date.now()), a;
					}
				},
				default_tty_ops: {
					get_char: function(e) {
						if (!Le.length) {
							var t = null;
							if (T) {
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
							Le = Be(t, !0);
						}
						return Le.shift();
					},
					put_char: function(e, t) {
						t === null || t === 10 ? (oe(De(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (oe(De(e.output, 0)), e.output = []);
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
						t === null || t === 10 ? (se(De(e.output, 0)), e.output = []) : t != 0 && e.output.push(t);
					},
					fsync: function(e) {
						e.output && 0 < e.output.length && (se(De(e.output, 0)), e.output = []);
					}
				}
			}, H = {
				ops_table: null,
				mount: function(e) {
					return H.createNode(null, "/", 16895, 0);
				},
				createNode: function(e, t, n, r) {
					if (K.isBlkdev(n) || K.isFIFO(n)) throw new K.ErrnoError(63);
					return H.ops_table ||= {
						dir: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr,
								lookup: H.node_ops.lookup,
								mknod: H.node_ops.mknod,
								rename: H.node_ops.rename,
								unlink: H.node_ops.unlink,
								rmdir: H.node_ops.rmdir,
								readdir: H.node_ops.readdir,
								symlink: H.node_ops.symlink
							},
							stream: { llseek: H.stream_ops.llseek }
						},
						file: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr
							},
							stream: {
								llseek: H.stream_ops.llseek,
								read: H.stream_ops.read,
								write: H.stream_ops.write,
								allocate: H.stream_ops.allocate,
								mmap: H.stream_ops.mmap,
								msync: H.stream_ops.msync
							}
						},
						link: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr,
								readlink: H.node_ops.readlink
							},
							stream: {}
						},
						chrdev: {
							node: {
								getattr: H.node_ops.getattr,
								setattr: H.node_ops.setattr
							},
							stream: K.chrdev_stream_ops
						}
					}, n = K.createNode(e, t, n, r), K.isDir(n.mode) ? (n.node_ops = H.ops_table.dir.node, n.stream_ops = H.ops_table.dir.stream, n.contents = {}) : K.isFile(n.mode) ? (n.node_ops = H.ops_table.file.node, n.stream_ops = H.ops_table.file.stream, n.usedBytes = 0, n.contents = null) : K.isLink(n.mode) ? (n.node_ops = H.ops_table.link.node, n.stream_ops = H.ops_table.link.stream) : K.isChrdev(n.mode) && (n.node_ops = H.ops_table.chrdev.node, n.stream_ops = H.ops_table.chrdev.stream), n.timestamp = Date.now(), e && (e.contents[t] = n, e.timestamp = n.timestamp), n;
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
						return t.dev = K.isChrdev(e.mode) ? e.id : 1, t.ino = e.id, t.mode = e.mode, t.nlink = 1, t.uid = 0, t.gid = 0, t.rdev = e.rdev, t.size = K.isDir(e.mode) ? 4096 : K.isFile(e.mode) ? e.usedBytes : K.isLink(e.mode) ? e.link.length : 0, t.atime = new Date(e.timestamp), t.mtime = new Date(e.timestamp), t.ctime = new Date(e.timestamp), t.blksize = 4096, t.blocks = Math.ceil(t.size / t.blksize), t;
					},
					setattr: function(e, t) {
						t.mode !== void 0 && (e.mode = t.mode), t.timestamp !== void 0 && (e.timestamp = t.timestamp), t.size !== void 0 && H.resizeFileStorage(e, t.size);
					},
					lookup: function(e, t) {
						throw K.genericErrors[44];
					},
					mknod: function(e, t, n, r) {
						return H.createNode(e, t, n, r);
					},
					rename: function(e, t, n) {
						if (K.isDir(e.mode)) {
							var r;
							try {
								r = K.lookupNode(t, n);
							} catch {}
							if (r) for (var i in r.contents) throw new K.ErrnoError(55);
						}
						delete e.parent.contents[e.name], e.parent.timestamp = Date.now(), e.name = n, t.contents[n] = e, t.timestamp = e.parent.timestamp, e.parent = t;
					},
					unlink: function(e, t) {
						delete e.contents[t], e.timestamp = Date.now();
					},
					rmdir: function(e, t) {
						for (var n in K.lookupNode(e, t).contents) throw new K.ErrnoError(55);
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
						return e = H.createNode(e, t, 41471, 0), e.link = n, e;
					},
					readlink: function(e) {
						if (K.isLink(e.mode)) return e.link;
						throw new K.ErrnoError(28);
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
						if (t.buffer === k.buffer && (a = !1), !r) return 0;
						var o = e.node;
						if (o.timestamp = Date.now(), t.subarray && (!o.contents || o.contents.subarray)) {
							if (a) return o.contents = t.subarray(n, n + r), o.usedBytes = r;
							if (o.usedBytes === 0 && i === 0) return o.contents = t.slice(n, n + r), o.usedBytes = r;
							if (i + r <= o.usedBytes) return o.contents.set(t.subarray(n, n + r), i), r;
						}
						if (H.expandFileStorage(o, i + r), o.contents.subarray && t.subarray) o.contents.set(t.subarray(n, n + r), i);
						else for (var s = 0; s < r; s++) o.contents[i + s] = t[n + s];
						return o.usedBytes = Math.max(o.usedBytes, i + r), r;
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && K.isFile(e.node.mode) && (t += e.node.usedBytes), t < 0) throw new K.ErrnoError(28);
						return t;
					},
					allocate: function(e, t, n) {
						H.expandFileStorage(e.node, t + n), e.node.usedBytes = Math.max(e.node.usedBytes, t + n);
					},
					mmap: function(e, t, n, r, i) {
						if (!K.isFile(e.node.mode)) throw new K.ErrnoError(43);
						var a, o, e = e.node.contents;
						if (2 & i || e.buffer !== k.buffer) {
							if ((0 < n || n + t < e.length) && (e = e.subarray ? e.subarray(n, n + t) : Array.prototype.slice.call(e, n, n + t)), o = !0, !(a = Ve(t))) throw new K.ErrnoError(48);
							k.set(e, a);
						} else o = !1, a = e.byteOffset;
						return {
							ptr: a,
							allocated: o
						};
					},
					msync: function(e, t, n, r, i) {
						return H.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, We = m.preloadPlugins || [], U = {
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
			}, W = {
				isWindows: !1,
				staticInit: function() {
					W.isWindows = !!process.platform.match(/^win/);
					var e = process.binding("constants");
					e.fs && (e = e.fs), W.flagsForNodeMap = {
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
					return e = e.code, U[e];
				},
				mount: function(e) {
					return W.createNode(null, "/", W.getMode(e.opts.root), 0);
				},
				createNode: function(e, t, n, r) {
					if (K.isDir(n) || K.isFile(n) || K.isLink(n)) return (e = K.createNode(e, t, n)).node_ops = W.node_ops, e.stream_ops = W.stream_ops, e;
					throw new K.ErrnoError(28);
				},
				getMode: function(e) {
					var t;
					try {
						t = v.lstatSync(e), W.isWindows && (t.mode |= (292 & t.mode) >> 2);
					} catch (e) {
						throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
					}
					return t.mode;
				},
				realPath: function(e) {
					for (var t = []; e.parent !== e;) t.push(e.name), e = e.parent;
					return t.push(e.mount.opts.root), t.reverse(), V.join.apply(null, t);
				},
				flagsForNode: function(e) {
					e &= -2721793;
					var t, n = 0;
					for (t in W.flagsForNodeMap) e & t && (n |= W.flagsForNodeMap[t], e ^= t);
					if (e) throw new K.ErrnoError(28);
					return n;
				},
				node_ops: {
					getattr: function(e) {
						var t, e = W.realPath(e);
						try {
							t = v.lstatSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						return W.isWindows && !t.blksize && (t.blksize = 4096), W.isWindows && !t.blocks && (t.blocks = (t.size + t.blksize - 1) / t.blksize | 0), {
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
						var n, r = W.realPath(e);
						try {
							t.mode !== void 0 && (v.chmodSync(r, t.mode), e.mode = t.mode), t.timestamp !== void 0 && (n = new Date(t.timestamp), v.utimesSync(r, n, n)), t.size !== void 0 && v.truncateSync(r, t.size);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					lookup: function(e, t) {
						var n = V.join2(W.realPath(e), t), n = W.getMode(n);
						return W.createNode(e, t, n);
					},
					mknod: function(e, t, n, r) {
						e = W.createNode(e, t, n, r), t = W.realPath(e);
						try {
							K.isDir(e.mode) ? v.mkdirSync(t, e.mode) : v.writeFileSync(t, "", { mode: e.mode });
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						return e;
					},
					rename: function(e, t, n) {
						var r = W.realPath(e), t = V.join2(W.realPath(t), n);
						try {
							v.renameSync(r, t);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
						e.name = n;
					},
					unlink: function(e, t) {
						e = V.join2(W.realPath(e), t);
						try {
							v.unlinkSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					rmdir: function(e, t) {
						e = V.join2(W.realPath(e), t);
						try {
							v.rmdirSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					readdir: function(e) {
						e = W.realPath(e);
						try {
							return v.readdirSync(e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					symlink: function(e, t, n) {
						e = V.join2(W.realPath(e), t);
						try {
							v.symlinkSync(n, e);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					readlink: function(e) {
						var t = W.realPath(e);
						try {
							return t = v.readlinkSync(t), y.relative(y.resolve(e.mount.opts.root), t);
						} catch (e) {
							throw e.code ? e.code === "UNKNOWN" ? new K.ErrnoError(28) : new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					}
				},
				stream_ops: {
					open: function(e) {
						var t = W.realPath(e.node);
						try {
							K.isFile(e.node.mode) && (e.nfd = v.openSync(t, W.flagsForNode(e.flags)));
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					close: function(e) {
						try {
							K.isFile(e.node.mode) && e.nfd && v.closeSync(e.nfd);
						} catch (e) {
							throw e.code ? new K.ErrnoError(W.convertNodeCode(e)) : e;
						}
					},
					read: function(e, t, n, r, i) {
						if (r === 0) return 0;
						try {
							return v.readSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
					},
					write: function(e, t, n, r, i) {
						try {
							return v.writeSync(e.nfd, new Int8Array(t.buffer, n, r), { position: i });
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
					},
					llseek: function(e, t, n) {
						if (n === 1) t += e.position;
						else if (n === 2 && K.isFile(e.node.mode)) try {
							t += v.fstatSync(e.nfd).size;
						} catch (e) {
							throw new K.ErrnoError(W.convertNodeCode(e));
						}
						if (t < 0) throw new K.ErrnoError(28);
						return t;
					},
					mmap: function(e, t, n, r, i) {
						var a;
						if (K.isFile(e.node.mode)) return a = Ve(t), W.stream_ops.read(e, k, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new K.ErrnoError(43);
					},
					msync: function(e, t, n, r, i) {
						return W.stream_ops.write(e, t, 0, r, n, !1), 0;
					}
				}
			}, G = {
				DIR_MODE: 16895,
				FILE_MODE: 33279,
				reader: null,
				mount: function(e) {
					le(ne), G.reader ||= new FileReaderSync();
					var t = G.createNode(null, "/", G.DIR_MODE, 0), n = {};
					function r(e) {
						for (var r = e.split("/"), i = t, a = 0; a < r.length - 1; a++) {
							var o, s = r.slice(0, a + 1).join("/");
							n[o = s] || (n[o] = G.createNode(i, r[a], G.DIR_MODE, 0)), i = n[s];
						}
						return i;
					}
					function i(e) {
						return e = e.split("/"), e[e.length - 1];
					}
					return Array.prototype.forEach.call(e.opts.files || [], function(e) {
						G.createNode(r(e.name), i(e.name), G.FILE_MODE, 0, e, e.lastModifiedDate);
					}), (e.opts.blobs || []).forEach(function(e) {
						G.createNode(r(e.name), i(e.name), G.FILE_MODE, 0, e.data);
					}), (e.opts.packages || []).forEach(function(e) {
						e.metadata.files.forEach(function(t) {
							var n = t.filename.substr(1);
							G.createNode(r(n), i(n), G.FILE_MODE, 0, e.blob.slice(t.start, t.end));
						});
					}), t;
				},
				createNode: function(e, t, n, r, i, a) {
					var o = K.createNode(e, t, n);
					return o.mode = n, o.node_ops = G.node_ops, o.stream_ops = G.stream_ops, o.timestamp = (a || /* @__PURE__ */ new Date()).getTime(), le(G.FILE_MODE !== G.DIR_MODE), n === G.FILE_MODE ? (o.size = i.size, o.contents = i) : (o.size = 4096, o.contents = {}), e && (e.contents[t] = o), o;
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
						throw new K.ErrnoError(44);
					},
					mknod: function(e, t, n, r) {
						throw new K.ErrnoError(63);
					},
					rename: function(e, t, n) {
						throw new K.ErrnoError(63);
					},
					unlink: function(e, t) {
						throw new K.ErrnoError(63);
					},
					rmdir: function(e, t) {
						throw new K.ErrnoError(63);
					},
					readdir: function(e) {
						for (var t = [".", ".."], n = 0, r = Object.keys(e.contents); n < r.length; n++) {
							var i = r[n];
							t.push(i);
						}
						return t;
					},
					symlink: function(e, t, n) {
						throw new K.ErrnoError(63);
					}
				},
				stream_ops: {
					read: function(e, t, n, r, i) {
						return i >= e.node.size ? 0 : (e = e.node.contents.slice(i, i + r), i = G.reader.readAsArrayBuffer(e), t.set(new Uint8Array(i), n), e.size);
					},
					write: function(e, t, n, r, i) {
						throw new K.ErrnoError(29);
					},
					llseek: function(e, t, n) {
						if (n === 1 ? t += e.position : n === 2 && K.isFile(e.node.mode) && (t += e.node.size), t < 0) throw new K.ErrnoError(28);
						return t;
					}
				}
			}, K = {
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
					if (!(e = Ie.resolve(e))) return {
						path: "",
						node: null
					};
					if (8 < (t = Object.assign({
						follow_mount: !0,
						recurse_count: 0
					}, t)).recurse_count) throw new K.ErrnoError(32);
					for (var n = e.split("/").filter(function(e) {
						return !!e;
					}), r = K.root, i = "/", a = 0; a < n.length; a++) {
						var o = a === n.length - 1;
						if (o && t.parent) break;
						if (r = K.lookupNode(r, n[a]), i = V.join2(i, n[a]), !K.isMountpoint(r) || o && !t.follow_mount || (r = r.mounted.root), !o || t.follow) for (var s = 0; K.isLink(r.mode);) {
							var c = K.readlink(i), i = Ie.resolve(V.dirname(i), c), r = K.lookupPath(i, { recurse_count: t.recurse_count + 1 }).node;
							if (40 < s++) throw new K.ErrnoError(32);
						}
					}
					return {
						path: i,
						node: r
					};
				},
				getPath: function(e) {
					for (var t, n;;) {
						if (K.isRoot(e)) return n = e.mount.mountpoint, t ? n[n.length - 1] === "/" ? n + t : `${n}/${t}` : n;
						t = t ? `${e.name}/${t}` : e.name, e = e.parent;
					}
				},
				hashName: function(e, t) {
					for (var n = 0, r = 0; r < t.length; r++) n = (n << 5) - n + t.charCodeAt(r) | 0;
					return (e + n >>> 0) % K.nameTable.length;
				},
				hashAddNode: function(e) {
					var t = K.hashName(e.parent.id, e.name);
					e.name_next = K.nameTable[t], K.nameTable[t] = e;
				},
				hashRemoveNode: function(e) {
					var t = K.hashName(e.parent.id, e.name);
					if (K.nameTable[t] === e) K.nameTable[t] = e.name_next;
					else for (var n = K.nameTable[t]; n;) {
						if (n.name_next === e) {
							n.name_next = e.name_next;
							break;
						}
						n = n.name_next;
					}
				},
				lookupNode: function(e, t) {
					var n = K.mayLookup(e);
					if (n) throw new K.ErrnoError(n, e);
					for (var n = K.hashName(e.id, t), r = K.nameTable[n]; r; r = r.name_next) {
						var i = r.name;
						if (r.parent.id === e.id && i === t) return r;
					}
					return K.lookup(e, t);
				},
				createNode: function(e, t, n, r) {
					return e = new K.FSNode(e, t, n, r), K.hashAddNode(e), e;
				},
				destroyNode: function(e) {
					K.hashRemoveNode(e);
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
					return K.ignorePermissions || (!t.includes("r") || 292 & e.mode) && (!t.includes("w") || 146 & e.mode) && (!t.includes("x") || 73 & e.mode) ? 0 : 2;
				},
				mayLookup: function(e) {
					return K.nodePermissions(e, "x") || (e.node_ops.lookup ? 0 : 2);
				},
				mayCreate: function(e, t) {
					try {
						return K.lookupNode(e, t), 20;
					} catch {}
					return K.nodePermissions(e, "wx");
				},
				mayDelete: function(e, t, n) {
					var r;
					try {
						r = K.lookupNode(e, t);
					} catch (e) {
						return e.errno;
					}
					if (t = K.nodePermissions(e, "wx"), t) return t;
					if (n) {
						if (!K.isDir(r.mode)) return 54;
						if (K.isRoot(r) || K.getPath(r) === K.cwd()) return 10;
					} else if (K.isDir(r.mode)) return 31;
					return 0;
				},
				mayOpen: function(e, t) {
					return e ? K.isLink(e.mode) ? 32 : K.isDir(e.mode) && (K.flagsToPermissionString(t) !== "r" || 512 & t) ? 31 : K.nodePermissions(e, K.flagsToPermissionString(t)) : 44;
				},
				MAX_OPEN_FDS: 4096,
				nextfd: function() {
					for (var e = 0; e <= K.MAX_OPEN_FDS; e++) if (!K.streams[e]) return e;
					throw new K.ErrnoError(33);
				},
				getStreamChecked: function(e) {
					if (e = K.getStream(e), e) return e;
					throw new K.ErrnoError(8);
				},
				getStream: function(e) {
					return K.streams[e];
				},
				createStream: function(e) {
					var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : -1;
					return K.FSStream || (K.FSStream = function() {
						this.shared = {};
					}, K.FSStream.prototype = {}, Object.defineProperties(K.FSStream.prototype, {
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
					})), e = Object.assign(new K.FSStream(), e), t == -1 && (t = K.nextfd()), e.fd = t, K.streams[t] = e;
				},
				closeStream: function(e) {
					K.streams[e] = null;
				},
				chrdev_stream_ops: {
					open: function(e) {
						var t, n = K.getDevice(e.node.rdev);
						e.stream_ops = n.stream_ops, (t = (n = e.stream_ops).open) != null && t.call(n, e);
					},
					llseek: function() {
						throw new K.ErrnoError(70);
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
					K.devices[e] = { stream_ops: t };
				},
				getDevice: function(e) {
					return K.devices[e];
				},
				getMounts: function(e) {
					for (var t = [], n = [e]; n.length;) {
						var r = n.pop();
						t.push(r), n.push.apply(n, r.mounts);
					}
					return t;
				},
				syncfs: function(e, t) {
					typeof e == "function" && (t = e, e = !1), K.syncFSRequests++, 1 < K.syncFSRequests && se(`warning: ${K.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
					var n = K.getMounts(K.root.mount), r = 0;
					function i(e) {
						return K.syncFSRequests--, t(e);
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
					if (i && K.root) throw new K.ErrnoError(10);
					if (!i && !a) {
						if (a = K.lookupPath(n, { follow_mount: !1 }), n = a.path, r = a.node, K.isMountpoint(r)) throw new K.ErrnoError(10);
						if (!K.isDir(r.mode)) throw new K.ErrnoError(54);
					}
					return a = {
						type: e,
						opts: t,
						mountpoint: n,
						mounts: []
					}, t = e.mount(a), (t.mount = a).root = t, i ? K.root = t : r && (r.mounted = a, r.mount) && r.mount.mounts.push(a), t;
				},
				unmount: function(e) {
					if (e = K.lookupPath(e, { follow_mount: !1 }), !K.isMountpoint(e.node)) throw new K.ErrnoError(28);
					var e = e.node, t = e.mounted, n = K.getMounts(t), t = (Object.keys(K.nameTable).forEach(function(e) {
						for (var t = K.nameTable[e]; t;) {
							var r = t.name_next;
							n.includes(t.mount) && K.destroyNode(t), t = r;
						}
					}), e.mounted = null, e.mount.mounts.indexOf(t));
					e.mount.mounts.splice(t, 1);
				},
				lookup: function(e, t) {
					return e.node_ops.lookup(e, t);
				},
				mknod: function(e, t, n) {
					var r = K.lookupPath(e, { parent: !0 }).node, e = V.basename(e);
					if (!e || e === "." || e === "..") throw new K.ErrnoError(28);
					var i = K.mayCreate(r, e);
					if (i) throw new K.ErrnoError(i);
					if (r.node_ops.mknod) return r.node_ops.mknod(r, e, t, n);
					throw new K.ErrnoError(63);
				},
				create: function(e, t) {
					return K.mknod(e, t = (t = t === void 0 ? 438 : t) & 4095 | 32768, 0);
				},
				mkdir: function(e, t) {
					return K.mknod(e, t = (t = t === void 0 ? 511 : t) & 1023 | 16384, 0);
				},
				mkdirTree: function(e, t) {
					for (var n = e.split("/"), r = "", i = 0; i < n.length; ++i) if (n[i]) {
						r += "/" + n[i];
						try {
							K.mkdir(r, t);
						} catch (e) {
							if (e.errno != 20) throw e;
						}
					}
				},
				mkdev: function(e, t, n) {
					return n === void 0 && (n = t, t = 438), K.mknod(e, t |= 8192, n);
				},
				symlink: function(e, t) {
					if (!Ie.resolve(e)) throw new K.ErrnoError(44);
					var n = K.lookupPath(t, { parent: !0 }).node;
					if (!n) throw new K.ErrnoError(44);
					var t = V.basename(t), r = K.mayCreate(n, t);
					if (r) throw new K.ErrnoError(r);
					if (n.node_ops.symlink) return n.node_ops.symlink(n, t, e);
					throw new K.ErrnoError(63);
				},
				rename: function(e, t) {
					var n = V.dirname(e), r = V.dirname(t), i = V.basename(e), a = V.basename(t), o = K.lookupPath(e, { parent: !0 }), o = o.node, s = K.lookupPath(t, { parent: !0 }).node;
					if (!o || !s) throw new K.ErrnoError(44);
					if (o.mount !== s.mount) throw new K.ErrnoError(75);
					var c, l = K.lookupNode(o, i), e = Ie.relative(e, r);
					if (e.charAt(0) !== ".") throw new K.ErrnoError(28);
					if ((e = Ie.relative(t, n)).charAt(0) !== ".") throw new K.ErrnoError(55);
					try {
						c = K.lookupNode(s, a);
					} catch {}
					if (l !== c) {
						if (r = K.isDir(l.mode), t = K.mayDelete(o, i, r), t ||= c ? K.mayDelete(s, a, r) : K.mayCreate(s, a)) throw new K.ErrnoError(t);
						if (!o.node_ops.rename) throw new K.ErrnoError(63);
						if (K.isMountpoint(l) || c && K.isMountpoint(c)) throw new K.ErrnoError(10);
						if (s !== o && (t = K.nodePermissions(o, "w"))) throw new K.ErrnoError(t);
						K.hashRemoveNode(l);
						try {
							o.node_ops.rename(l, s, a);
						} catch (e) {
							throw e;
						} finally {
							K.hashAddNode(l);
						}
					}
				},
				rmdir: function(e) {
					var t = K.lookupPath(e, { parent: !0 }).node, e = V.basename(e), n = K.lookupNode(t, e), r = K.mayDelete(t, e, !0);
					if (r) throw new K.ErrnoError(r);
					if (!t.node_ops.rmdir) throw new K.ErrnoError(63);
					if (K.isMountpoint(n)) throw new K.ErrnoError(10);
					t.node_ops.rmdir(t, e), K.destroyNode(n);
				},
				readdir: function(e) {
					if (e = K.lookupPath(e, { follow: !0 }).node, e.node_ops.readdir) return e.node_ops.readdir(e);
					throw new K.ErrnoError(54);
				},
				unlink: function(e) {
					var t = K.lookupPath(e, { parent: !0 }).node;
					if (!t) throw new K.ErrnoError(44);
					var e = V.basename(e), n = K.lookupNode(t, e), r = K.mayDelete(t, e, !1);
					if (r) throw new K.ErrnoError(r);
					if (!t.node_ops.unlink) throw new K.ErrnoError(63);
					if (K.isMountpoint(n)) throw new K.ErrnoError(10);
					t.node_ops.unlink(t, e), K.destroyNode(n);
				},
				readlink: function(e) {
					if (e = K.lookupPath(e).node, !e) throw new K.ErrnoError(44);
					if (e.node_ops.readlink) return Ie.resolve(K.getPath(e.parent), e.node_ops.readlink(e));
					throw new K.ErrnoError(28);
				},
				stat: function(e, t) {
					if (e = K.lookupPath(e, { follow: !t }).node, !e) throw new K.ErrnoError(44);
					if (e.node_ops.getattr) return e.node_ops.getattr(e);
					throw new K.ErrnoError(63);
				},
				lstat: function(e) {
					return K.stat(e, !0);
				},
				chmod: function(e, t, n) {
					if (!(n = typeof e == "string" ? K.lookupPath(e, { follow: !n }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					n.node_ops.setattr(n, {
						mode: 4095 & t | -4096 & n.mode,
						timestamp: Date.now()
					});
				},
				lchmod: function(e, t) {
					K.chmod(e, t, !0);
				},
				fchmod: function(e, t) {
					e = K.getStreamChecked(e), K.chmod(e.node, t);
				},
				chown: function(e, t, n, r) {
					if (!(r = typeof e == "string" ? K.lookupPath(e, { follow: !r }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					r.node_ops.setattr(r, { timestamp: Date.now() });
				},
				lchown: function(e, t, n) {
					K.chown(e, t, n, !0);
				},
				fchown: function(e, t, n) {
					e = K.getStreamChecked(e), K.chown(e.node, t, n);
				},
				truncate: function(e, t) {
					if (t < 0) throw new K.ErrnoError(28);
					if (!(e = typeof e == "string" ? K.lookupPath(e, { follow: !0 }).node : e).node_ops.setattr) throw new K.ErrnoError(63);
					if (K.isDir(e.mode)) throw new K.ErrnoError(31);
					if (!K.isFile(e.mode)) throw new K.ErrnoError(28);
					var n = K.nodePermissions(e, "w");
					if (n) throw new K.ErrnoError(n);
					e.node_ops.setattr(e, {
						size: t,
						timestamp: Date.now()
					});
				},
				ftruncate: function(e, t) {
					if (e = K.getStreamChecked(e), !(2097155 & e.flags)) throw new K.ErrnoError(28);
					K.truncate(e.node, t);
				},
				utime: function(e, t, n) {
					e = K.lookupPath(e, { follow: !0 }).node, e.node_ops.setattr(e, { timestamp: Math.max(t, n) });
				},
				open: function(e, t, r) {
					if (e === "") throw new K.ErrnoError(44);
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
						e = V.normalize(e);
						try {
							var i = K.lookupPath(e, { follow: !(131072 & t) }).node;
						} catch {}
					}
					var a = !1;
					if (64 & t) {
						if (i) {
							if (128 & t) throw new K.ErrnoError(20);
						} else i = K.mknod(e, r, 0), a = !0;
					}
					if (!i) throw new K.ErrnoError(44);
					if (K.isChrdev(i.mode) && (t &= -513), 65536 & t && !K.isDir(i.mode)) throw new K.ErrnoError(54);
					if (!a && (r = K.mayOpen(i, t), r)) throw new K.ErrnoError(r);
					return 512 & t && !a && K.truncate(i, 0), t &= -131713, r = K.createStream({
						node: i,
						path: K.getPath(i),
						flags: t,
						seekable: !0,
						position: 0,
						stream_ops: i.stream_ops,
						ungotten: [],
						error: !1
					}), r.stream_ops.open && r.stream_ops.open(r), !m.logReadFiles || 1 & t || (K.readFiles ||= {}, e in K.readFiles) || (K.readFiles[e] = 1), r;
				},
				close: function(e) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					e.getdents &&= null;
					try {
						e.stream_ops.close && e.stream_ops.close(e);
					} catch (e) {
						throw e;
					} finally {
						K.closeStream(e.fd);
					}
					e.fd = null;
				},
				isClosed: function(e) {
					return e.fd === null;
				},
				llseek: function(e, t, n) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					if (!e.seekable || !e.stream_ops.llseek) throw new K.ErrnoError(70);
					if (n != 0 && n != 1 && n != 2) throw new K.ErrnoError(28);
					return e.position = e.stream_ops.llseek(e, t, n), e.ungotten = [], e.position;
				},
				read: function(e, t, n, r, i) {
					if (r < 0 || i < 0) throw new K.ErrnoError(28);
					if (K.isClosed(e) || (2097155 & e.flags) == 1) throw new K.ErrnoError(8);
					if (K.isDir(e.node.mode)) throw new K.ErrnoError(31);
					if (!e.stream_ops.read) throw new K.ErrnoError(28);
					var a = i !== void 0;
					if (a) {
						if (!e.seekable) throw new K.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.read(e, t, n, r, i), a || (e.position += t), t;
				},
				write: function(e, t, n, r, i, a) {
					if (r < 0 || i < 0) throw new K.ErrnoError(28);
					if (K.isClosed(e) || !(2097155 & e.flags)) throw new K.ErrnoError(8);
					if (K.isDir(e.node.mode)) throw new K.ErrnoError(31);
					if (!e.stream_ops.write) throw new K.ErrnoError(28);
					e.seekable && 1024 & e.flags && K.llseek(e, 0, 2);
					var o = i !== void 0;
					if (o) {
						if (!e.seekable) throw new K.ErrnoError(70);
					} else i = e.position;
					return t = e.stream_ops.write(e, t, n, r, i, a), o || (e.position += t), t;
				},
				allocate: function(e, t, n) {
					if (K.isClosed(e)) throw new K.ErrnoError(8);
					if (t < 0 || n <= 0) throw new K.ErrnoError(28);
					if (!(2097155 & e.flags)) throw new K.ErrnoError(8);
					if (!K.isFile(e.node.mode) && !K.isDir(e.node.mode)) throw new K.ErrnoError(43);
					if (!e.stream_ops.allocate) throw new K.ErrnoError(138);
					e.stream_ops.allocate(e, t, n);
				},
				mmap: function(e, t, n, r, i) {
					if (2 & r && !(2 & i) && (2097155 & e.flags) != 2 || (2097155 & e.flags) == 1) throw new K.ErrnoError(2);
					if (e.stream_ops.mmap) return e.stream_ops.mmap(e, t, n, r, i);
					throw new K.ErrnoError(43);
				},
				msync: function(e, t, n, r, i) {
					return e.stream_ops.msync ? e.stream_ops.msync(e, t, n, r, i) : 0;
				},
				munmap: function(e) {
					return 0;
				},
				ioctl: function(e, t, n) {
					if (e.stream_ops.ioctl) return e.stream_ops.ioctl(e, t, n);
					throw new K.ErrnoError(59);
				},
				readFile: function(e) {
					var t, n = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : {};
					if (n.flags = n.flags || 0, n.encoding = n.encoding || "binary", n.encoding !== "utf8" && n.encoding !== "binary") throw Error(`Invalid encoding type "${n.encoding}"`);
					var r = K.open(e, n.flags), e = K.stat(e).size, i = new Uint8Array(e);
					return K.read(r, i, 0, e, 0), n.encoding === "utf8" ? t = De(i, 0) : n.encoding === "binary" && (t = i), K.close(r), t;
				},
				writeFile: function(e, t) {
					var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : {}, e = (n.flags = n.flags || 577, K.open(e, n.flags, n.mode));
					if (typeof t == "string") {
						var r = new Uint8Array(Re(t) + 1), i = ze(t, r, 0, r.length);
						K.write(e, r, 0, i, void 0, n.canOwn);
					} else {
						if (!ArrayBuffer.isView(t)) throw Error("Unsupported data type");
						K.write(e, t, 0, t.byteLength, void 0, n.canOwn);
					}
					K.close(e);
				},
				cwd: function() {
					return K.currentPath;
				},
				chdir: function(e) {
					if (e = K.lookupPath(e, { follow: !0 }), e.node === null) throw new K.ErrnoError(44);
					if (!K.isDir(e.node.mode)) throw new K.ErrnoError(54);
					var t = K.nodePermissions(e.node, "x");
					if (t) throw new K.ErrnoError(t);
					K.currentPath = e.path;
				},
				createDefaultDirectories: function() {
					K.mkdir("/tmp"), K.mkdir("/home"), K.mkdir("/home/web_user");
				},
				createDefaultDevices: function() {
					K.mkdir("/dev"), K.registerDevice(K.makedev(1, 3), {
						read: function() {
							return 0;
						},
						write: function(e, t, n, r, i) {
							return r;
						}
					}), K.mkdev("/dev/null", K.makedev(1, 3)), Ue.register(K.makedev(5, 0), Ue.default_tty_ops), Ue.register(K.makedev(6, 0), Ue.default_tty1_ops), K.mkdev("/dev/tty", K.makedev(5, 0)), K.mkdev("/dev/tty1", K.makedev(6, 0));
					function e() {
						return n === 0 && (n = Fe(t).byteLength), t[--n];
					}
					var t = /* @__PURE__ */ new Uint8Array(1024), n = 0;
					K.createDevice("/dev", "random", e), K.createDevice("/dev", "urandom", e), K.mkdir("/dev/shm"), K.mkdir("/dev/shm/tmp");
				},
				createSpecialDirectories: function() {
					K.mkdir("/proc");
					var e = K.mkdir("/proc/self");
					K.mkdir("/proc/self/fd"), K.mount({ mount: function() {
						var t = K.createNode(e, "fd", 16895, 73);
						return t.node_ops = { lookup: function(e, t) {
							var n = K.getStreamChecked(+t), t = {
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
					m.stdin ? K.createDevice("/dev", "stdin", m.stdin) : K.symlink("/dev/tty", "/dev/stdin"), m.stdout ? K.createDevice("/dev", "stdout", null, m.stdout) : K.symlink("/dev/tty", "/dev/stdout"), m.stderr ? K.createDevice("/dev", "stderr", null, m.stderr) : K.symlink("/dev/tty1", "/dev/stderr"), K.open("/dev/stdin", 0), K.open("/dev/stdout", 1), K.open("/dev/stderr", 1);
				},
				ensureErrnoError: function() {
					K.ErrnoError || (K.ErrnoError = function(e, t) {
						this.name = "ErrnoError", this.node = t, this.setErrno = function(e) {
							this.errno = e;
						}, this.setErrno(e), this.message = "FS error";
					}, K.ErrnoError.prototype = /* @__PURE__ */ Error(), K.ErrnoError.prototype.constructor = K.ErrnoError, [44].forEach(function(e) {
						K.genericErrors[e] = new K.ErrnoError(e), K.genericErrors[e].stack = "<generic error, no stack>";
					}));
				},
				staticInit: function() {
					K.ensureErrnoError(), K.nameTable = Array(4096), K.mount(H, {}, "/"), K.createDefaultDirectories(), K.createDefaultDevices(), K.createSpecialDirectories(), K.filesystems = {
						MEMFS: H,
						NODEFS: W,
						WORKERFS: G
					};
				},
				init: function(e, t, n) {
					K.init.initialized = !0, K.ensureErrnoError(), m.stdin = e || m.stdin, m.stdout = t || m.stdout, m.stderr = n || m.stderr, K.createStandardStreams();
				},
				quit: function() {
					K.init.initialized = !1;
					for (var e = 0; e < K.streams.length; e++) {
						var t = K.streams[e];
						t && K.close(t);
					}
				},
				findObject: function(e, t) {
					return e = K.analyzePath(e, t), e.exists ? e.object : null;
				},
				analyzePath: function(e, t) {
					try {
						e = (r = K.lookupPath(e, { follow: !t })).path;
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
						var r = K.lookupPath(e, { parent: !0 });
						n.parentExists = !0, n.parentPath = r.path, n.parentObject = r.node, n.name = V.basename(e), r = K.lookupPath(e, { follow: !t }), n.exists = !0, n.path = r.path, n.object = r.node, n.name = r.node.name, n.isRoot = r.path === "/";
					} catch (e) {
						n.error = e.errno;
					}
					return n;
				},
				createPath: function(e, t, n, r) {
					e = typeof e == "string" ? e : K.getPath(e);
					for (var i = t.split("/").reverse(); i.length;) {
						var a = i.pop();
						if (a) {
							var o = V.join2(e, a);
							try {
								K.mkdir(o);
							} catch {}
							e = o;
						}
					}
					return o;
				},
				createFile: function(e, t, n, r, i) {
					return e = V.join2(typeof e == "string" ? e : K.getPath(e), t), t = He(r, i), K.create(e, t);
				},
				createDataFile: function(e, t, n, r, i, a) {
					var o = t, t = (e && (e = typeof e == "string" ? e : K.getPath(e), o = t ? V.join2(e, t) : e), He(r, i)), e = K.create(o, t);
					if (n) {
						if (typeof n == "string") {
							for (var s = Array(n.length), c = 0, l = n.length; c < l; ++c) s[c] = n.charCodeAt(c);
							n = s;
						}
						K.chmod(e, 146 | t), r = K.open(e, 577), K.write(r, n, 0, n.length, 0, a), K.close(r), K.chmod(e, t);
					}
				},
				createDevice: function(e, t, n, r) {
					var e = V.join2(typeof e == "string" ? e : K.getPath(e), t), t = He(!!n, !!r), i = (K.createDevice.major || (K.createDevice.major = 64), K.makedev(K.createDevice.major++, 0));
					return K.registerDevice(i, {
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
									throw new K.ErrnoError(29);
								}
								if (o === void 0 && s === 0) throw new K.ErrnoError(6);
								if (o == null) break;
								s++, t[r + c] = o;
							}
							return s && (e.node.timestamp = Date.now()), s;
						},
						write: function(e, t, n, i, a) {
							for (var o = 0; o < i; o++) try {
								r(t[n + o]);
							} catch {
								throw new K.ErrnoError(29);
							}
							return i && (e.node.timestamp = Date.now()), o;
						}
					}), K.mkdev(e, t, i);
				},
				forceLoadFile: function(e) {
					if (e.isDevice || e.isFolder || e.link || e.contents) return !0;
					if (typeof XMLHttpRequest < "u") throw Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
					if (!b) throw Error("Cannot load without read() or XMLHttpRequest.");
					try {
						e.contents = Be(b(e.url), !0), e.usedBytes = e.contents.length;
					} catch {
						throw new K.ErrnoError(29);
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
								if (i.open("GET", n, !1), r !== a && i.setRequestHeader("Range", "bytes=" + e + "-" + t), i.responseType = "arraybuffer", i.overrideMimeType && i.overrideMimeType("text/plain; charset=x-user-defined"), i.send(null), 200 <= i.status && i.status < 300 || i.status === 304) return i.response === void 0 ? Be(i.responseText || "", !0) : new Uint8Array(i.response || []);
								throw Error("Couldn't load " + n + ". Status: " + i.status);
							}(t, i)), o.chunks[e] === void 0) throw Error("doXHR failed!");
							return o.chunks[e];
						}), !e && r || (a = r = 1, r = this.getter(0).length, a = r, oe("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = r, this._chunkSize = a, this.lengthKnown = !0;
					}, typeof XMLHttpRequest < "u") {
						if (!ne) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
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
					var s = K.createFile(e, t, o, r, i), c = (o.contents ? s.contents = o.contents : o.url && (s.contents = null, s.url = o.url), Object.defineProperties(s, { usedBytes: { get: function() {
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
							return K.forceLoadFile(s), t.apply(null, arguments);
						};
					}), c.read = function(e, t, n, r, i) {
						return K.forceLoadFile(s), l(e, t, n, r, i);
					}, c.mmap = function(e, t, n, r, i) {
						K.forceLoadFile(s);
						var a = Ve(t);
						if (a) return l(e, k, a, t, n), {
							ptr: a,
							allocated: !0
						};
						throw new K.ErrnoError(48);
					}, s.stream_ops = c, s;
				}
			}, q = {
				DEFAULT_POLLMASK: 5,
				calculateAt: function(e, t, n) {
					if (V.isAbs(t)) return t;
					if (e = e === -100 ? K.cwd() : q.getStreamFromFD(e).path, t.length != 0) return V.join2(e, t);
					if (n) return e;
					throw new K.ErrnoError(44);
				},
				doStat: function(e, t, n) {
					try {
						var r = e(t);
					} catch (e) {
						if (e && e.node && V.normalize(t) !== V.normalize(K.getPath(e.node))) return -54;
						throw e;
					}
					j[n >> 2] = r.dev, j[n + 4 >> 2] = r.mode, M[n + 8 >> 2] = r.nlink, j[n + 12 >> 2] = r.uid, j[n + 16 >> 2] = r.gid, j[n + 20 >> 2] = r.rdev, I = [r.size >>> 0, (F = r.size, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[n + 24 >> 2] = I[0], j[n + 28 >> 2] = I[1], j[n + 32 >> 2] = 4096, j[n + 36 >> 2] = r.blocks;
					var e = r.atime.getTime(), t = r.mtime.getTime(), i = r.ctime.getTime();
					return I = [Math.floor(e / 1e3) >>> 0, (F = Math.floor(e / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[n + 40 >> 2] = I[0], j[n + 44 >> 2] = I[1], M[n + 48 >> 2] = e % 1e3 * 1e3, I = [Math.floor(t / 1e3) >>> 0, (F = Math.floor(t / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[n + 56 >> 2] = I[0], j[n + 60 >> 2] = I[1], M[n + 64 >> 2] = t % 1e3 * 1e3, I = [Math.floor(i / 1e3) >>> 0, (F = Math.floor(i / 1e3), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[n + 72 >> 2] = I[0], j[n + 76 >> 2] = I[1], M[n + 80 >> 2] = i % 1e3 * 1e3, I = [r.ino >>> 0, (F = r.ino, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[n + 88 >> 2] = I[0], j[n + 92 >> 2] = I[1], 0;
				},
				doMsync: function(e, t, n, r, i) {
					if (!K.isFile(t.node.mode)) throw new K.ErrnoError(43);
					if (2 & r) return 0;
					e = A.slice(e, e + n), K.msync(t, e, i, n, r);
				},
				varargs: void 0,
				get: function() {
					var e = j[q.varargs >> 2];
					return q.varargs += 4, e;
				},
				getp: function() {
					return q.get();
				},
				getStr: function(e) {
					return L(e);
				},
				getStreamFromFD: function(e) {
					return K.getStreamChecked(e);
				}
			};
			function Ge(e, t) {
				return t + 2097152 >>> 0 < 4194305 - !!e ? (e >>> 0) + 4294967296 * t : NaN;
			}
			function Ke(e) {
				j[Ot() >> 2] = e;
			}
			var qe = function(e, t, n) {
				return ze(e, A, t, n);
			}, Je = {
				BUCKET_BUFFER_SIZE: 8192,
				mount: function(e) {
					return K.createNode(null, "/", 16895, 0);
				},
				createPipe: function() {
					var e = {
						buckets: [],
						refcnt: 2
					}, t = (e.buckets.push({
						buffer: new Uint8Array(Je.BUCKET_BUFFER_SIZE),
						offset: 0,
						roffset: 0
					}), Je.nextname()), n = Je.nextname(), r = K.createNode(Je.root, t, 4096, 0), i = K.createNode(Je.root, n, 4096, 0), e = (r.pipe = e, i.pipe = e, K.createStream({
						path: t,
						node: r,
						flags: 0,
						seekable: !1,
						stream_ops: Je.stream_ops
					})), t = (r.stream = e, K.createStream({
						path: n,
						node: i,
						flags: 1,
						seekable: !1,
						stream_ops: Je.stream_ops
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
						if (o == 0) throw new K.ErrnoError(6);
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
							buffer: new Uint8Array(Je.BUCKET_BUFFER_SIZE),
							offset: 0,
							roffset: 0
						}, a.buckets.push(t)) : t = a.buckets[a.buckets.length - 1], le(t.offset <= Je.BUCKET_BUFFER_SIZE), n = Je.BUCKET_BUFFER_SIZE - t.offset, e <= n) t.buffer.set(o, t.offset), t.offset += e;
						else {
							0 < n && (t.buffer.set(o.subarray(0, n), t.offset), t.offset += n, o = o.subarray(n, o.byteLength));
							for (var s = o.byteLength / Je.BUCKET_BUFFER_SIZE | 0, r = o.byteLength % Je.BUCKET_BUFFER_SIZE, c = 0; c < s; c++) {
								var l = {
									buffer: new Uint8Array(Je.BUCKET_BUFFER_SIZE),
									offset: Je.BUCKET_BUFFER_SIZE,
									roffset: 0
								};
								a.buckets.push(l), l.buffer.set(o.subarray(0, Je.BUCKET_BUFFER_SIZE)), o = o.subarray(Je.BUCKET_BUFFER_SIZE, o.byteLength);
							}
							0 < r && (l = {
								buffer: new Uint8Array(Je.BUCKET_BUFFER_SIZE),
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
					return Je.nextname.current || (Je.nextname.current = 0), "pipe[" + Je.nextname.current++ + "]";
				}
			};
			function Ye(e) {
				return M[e >> 2] + 4294967296 * j[e + 4 >> 2];
			}
			function Xe(e) {
				return (Ze(e.getFullYear()) ? Qe : $e)[e.getMonth()] + e.getDate() - 1;
			}
			var Ze = function(e) {
				return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
			}, Qe = [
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
			], $e = [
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
			function et(e) {
				var t = Re(e) + 1, n = kt(t);
				return n && qe(e, n, t), n;
			}
			function tt() {
				return 2147483648;
			}
			function nt() {
				if (!nt.strings) {
					var e = {
						USER: "web_user",
						LOGNAME: "web_user",
						PATH: "/",
						PWD: "/",
						HOME: "/home/web_user",
						LANG: ((typeof navigator > "u" ? "undefined" : n(navigator)) == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
						_: ct()
					};
					for (t in st) st[t] === void 0 ? delete e[t] : e[t] = st[t];
					var t, r = [];
					for (t in e) r.push(`${t}=${e[t]}`);
					nt.strings = r;
				}
				return nt.strings;
			}
			function rt(e) {
				var t;
				ut() || ((t = m.onExit) != null && t.call(m, e), ce = !0), te(e, new we(e));
			}
			function it(e, t) {
				rt(e);
			}
			var at = tt, ot = function() {
				return performance.now();
			}, st = {}, ct = function() {
				return C || "./this.program";
			}, lt = 0, ut = function() {
				return Ee || 0 < lt;
			};
			function dt(e, t, n, r) {
				for (var i = 0, a = 0; a < n; a++) {
					var o = M[t >> 2], s = M[t + 4 >> 2], o = (t += 8, K.read(e, k, o, s, r));
					if (o < 0) return -1;
					if (i += o, o < s) break;
					r !== void 0 && (r += o);
				}
				return i;
			}
			function ft(e, t) {
				k.set(e, t);
			}
			function pt(e, t, n, r) {
				var i = M[r + 40 >> 2], a = {
					tm_sec: j[r >> 2],
					tm_min: j[r + 4 >> 2],
					tm_hour: j[r + 8 >> 2],
					tm_mday: j[r + 12 >> 2],
					tm_mon: j[r + 16 >> 2],
					tm_year: j[r + 20 >> 2],
					tm_wday: j[r + 24 >> 2],
					tm_yday: j[r + 28 >> 2],
					tm_isdst: j[r + 32 >> 2],
					tm_gmtoff: j[r + 36 >> 2],
					tm_zone: i ? L(i) : ""
				}, o = L(n), s = {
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
							var r = Ze(n.getFullYear()), i = n.getMonth(), r = (r ? bt : xt)[i];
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
						}(Ze(e.tm_year + 1900) ? bt : xt, e.tm_mon - 1), 3);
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
						return (e.tm_wday + 371 - e.tm_yday - 2) % 7 <= 2 && n++, n ? n != 53 || (t = (e.tm_wday + 371 - e.tm_yday) % 7) == 4 || t == 3 && Ze(e.tm_year) || (n = 1) : (n = 52, ((t = (e.tm_wday + 7 - e.tm_yday - 1) % 7) == 4 || t == 5 && Ze(e.tm_year % 400 - 1)) && n++), d(n, 2);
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
				return (r = Be(o = o.replace(/\0\0/g, "%"), !1)).length > t ? 0 : (ft(r, e), r.length - 1);
			}
			function mt(e) {
				return m["_" + e];
			}
			function ht(e, t, n, r, i) {
				var a = {
					string: function(e) {
						var t, n, r = 0;
						return e != null && e !== 0 && (t = Re(e = e) + 1, n = Mt(t), qe(e, n, t), r = n), r;
					},
					array: function(e) {
						var t = Mt(e.length);
						return ft(e, t), t;
					}
				}, e = mt(e), o = [], s = 0;
				if (r) for (var c = 0; c < r.length; c++) {
					var l = a[n[c]];
					l ? (s === 0 && (s = X()), o[c] = l(r[c])) : o[c] = r[c];
				}
				return e = e = e.apply(null, o), s !== 0 && Z(s), e = e, t === "string" ? L(e) : t === "boolean" ? !!e : e;
			}
			function gt(e, t) {
				Oe.set(e, t), Ae[e] = Oe.get(e);
			}
			function _t(e, t, n, r) {
				this.parent = e ||= this, this.mount = e.mount, this.mounted = null, this.id = K.nextInode++, this.name = t, this.mode = n, this.node_ops = {}, this.stream_ops = {}, this.rdev = r;
			}
			var vt, yt, bt = [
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
			], xt = [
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
			], St = function(e, t) {
				e < 128 ? t.push(e) : t.push(e % 128 | 128, e >> 7);
			}, Ct = function(e) {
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
			}, wt = function(e, t) {
				var n = e.slice(0, 1), r = e.slice(1), i = {
					i: 127,
					p: 127,
					j: 126,
					f: 125,
					d: 124,
					e: 111
				};
				t.push(96), St(r.length, t);
				for (var a = 0; a < r.length; ++a) t.push(i[r[a]]);
				n == "v" ? t.push(0) : t.push(1, i[n]);
			}, Tt = function(e, t) {
				if (vt) for (var n = e; n < e + t; n++) {
					var r = R(n);
					r && vt.set(r, n);
				}
			}, Et = [], Dt = (Object.defineProperties(_t.prototype, {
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
					return K.isDir(this.mode);
				} },
				isDevice: { get: function() {
					return K.isChrdev(this.mode);
				} }
			}), K.FSNode = _t, K.createPreloadedFile = function(e, t, n, r, i, a, o, s, c, l) {
				var u, d, f, p, m, h = t ? Ie.resolve(V.join2(e, t)) : e;
				function g(n) {
					function u(n) {
						l?.(), s || K.createDataFile(e, t, n, r, i, c), a?.(), _e();
					}
					var d = n, f = h, p = u, m = function() {
						o?.(), _e();
					}, g;
					typeof Browser < "u" && Browser.init(), g = !1, We.forEach(function(e) {
						g || e.canHandle(f) && (e.handle(d, f, p, m), g = !0);
					}), g || u(n);
				}
				P(), typeof n == "string" ? (u = n, d = function(e) {
					g(e);
				}, f = o, m = p ? "" : `al ${u}`, ee(u, function(e) {
					le(e, `Loading data file "${u}" failed (no arrayBuffer).`), d(new Uint8Array(e)), m && _e();
				}, function(e) {
					if (!f) throw `Loading data file "${u}" failed.`;
					f();
				}), m && P()) : g(n);
			}, K.staticInit(), m.FS_createPath = K.createPath, m.FS_createDataFile = K.createDataFile, m.FS_createPreloadedFile = K.createPreloadedFile, m.FS_unlink = K.unlink, m.FS_createLazyFile = K.createLazyFile, m.FS_createDevice = K.createDevice, T && W.staticInit(), {
				y: function(e, t, n, r) {
					ve(`Assertion failed: ${L(e)}, at: ` + [
						t ? L(t) : "unknown filename",
						n,
						r ? L(r) : "unknown function"
					]);
				},
				Ke: function(e, t) {
					return R(e)(t);
				},
				p: function(e) {
					return e = new Ne(e), e.get_caught() || (e.set_caught(!0), je--), e.set_rethrown(!1), z.push(e), Nt(e.excPtr), e.get_exception_ptr();
				},
				v: function() {
					Y(0, 0);
					var e = z.pop();
					Pt(e.excPtr), Me = 0;
				},
				a: function() {
					return B([]);
				},
				i: function(e) {
					return B([e]);
				},
				x: function(e, t) {
					return B([e, t]);
				},
				Ab: function() {
					var e = z.pop(), t = (e || ve("no exception to throw"), e.excPtr);
					throw e.get_rethrown() || (z.push(e), e.set_rethrown(!0), e.set_caught(!1), je++), Me = t;
				},
				B: function(e, t, n) {
					throw new Ne(e).init(t, n), je++, Me = e;
				},
				xc: function() {
					return je;
				},
				e: function(e) {
					throw Me ||= e;
				},
				ic: function(e, t) {
					try {
						return e = q.getStr(e), K.chmod(e, t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				af: function(e, t, n) {
					try {
						var r, i = q.getStreamFromFD(e);
						return i.fd === t ? -28 : ((r = K.getStream(t)) && K.close(r), K.createStream(i, t).fd);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				qc: function(e, t, n, r) {
					try {
						var i, a;
						return t = q.getStr(t), t = q.calculateAt(e, t), -8 & n ? -28 : (i = K.lookupPath(t, { follow: !0 }).node) ? (a = "", 4 & n && (a += "r"), 2 & n && (a += "w"), 1 & n && (a += "x"), a && K.nodePermissions(i, a) ? -2 : 0) : -44;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Rd: function(e, t, n, r, i, a) {
					var o, n = Ge(n, r), r = Ge(i, a);
					try {
						return isNaN(n) ? 61 : (o = q.getStreamFromFD(e), K.allocate(o, n, r), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				jc: function(e, t) {
					try {
						return K.fchmod(e, t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				hc: function(e, t, n) {
					try {
						return K.fchown(e, t, n), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ua: function(e, t, n) {
					q.varargs = n;
					try {
						var r = q.getStreamFromFD(e);
						switch (t) {
							case 0:
								if ((i = q.get()) < 0) return -28;
								for (; K.streams[i];) i++;
								return K.createStream(r, i).fd;
							case 1:
							case 2: return 0;
							case 3: return r.flags;
							case 4:
								var i = q.get();
								return r.flags |= i, 0;
							case 5: return i = q.getp(), re[i + 0 >> 1] = 2, 0;
							case 6:
							case 7: return 0;
							case 16:
							case 8: return -28;
							case 9: return Ke(28), -1;
							default: return -28;
						}
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				lc: function(e) {
					try {
						return q.getStreamFromFD(e), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				je: function(e, t) {
					try {
						var n = q.getStreamFromFD(e);
						return q.doStat(K.stat, n.path, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				be: function(e, t, n) {
					t = Ge(t, n);
					try {
						return isNaN(t) ? 61 : (K.ftruncate(e, t), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				yc: function(e, t) {
					try {
						var n, r;
						return t === 0 ? -28 : (n = K.cwd(), t < (r = Re(n) + 1) ? -68 : (qe(n, e, t), r));
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				sc: function(e, t, n) {
					try {
						for (var r = q.getStreamFromFD(e), i = (r.getdents ||= K.readdir(r.path), 0), a = K.llseek(r, 0, 1), o = Math.floor(a / 280); o < r.getdents.length && i + 280 <= n;) {
							var s, c, l, u = r.getdents[o];
							c = u === "." ? (s = r.node.id, 4) : u === ".." ? (s = K.lookupPath(r.path, { parent: !0 }).node.id, 4) : (s = (l = K.lookupNode(r.node, u)).id, K.isChrdev(l.mode) ? 2 : K.isDir(l.mode) ? 4 : K.isLink(l.mode) ? 10 : 8), I = [s >>> 0, (F = s, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[t + i >> 2] = I[0], j[t + i + 4 >> 2] = I[1], I = [280 * (o + 1) >>> 0, (F = 280 * (o + 1), 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[t + i + 8 >> 2] = I[0], j[t + i + 12 >> 2] = I[1], re[t + i + 16 >> 1] = 280, k[t + i + 18 | 0] = c, qe(u, t + i + 19, 256), i += 280, o += 1;
						}
						return K.llseek(r, 280 * o, 0), i;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ue: function(e, t, n) {
					q.varargs = n;
					try {
						var r, i = q.getStreamFromFD(e);
						switch (t) {
							case 21509: return i.tty ? 0 : -59;
							case 21505:
								if (!i.tty) return -59;
								if (i.tty.ops.ioctl_tcgets) {
									var a = i.tty.ops.ioctl_tcgets(i), o = q.getp();
									j[o >> 2] = a.c_iflag || 0, j[o + 4 >> 2] = a.c_oflag || 0, j[o + 8 >> 2] = a.c_cflag || 0, j[o + 12 >> 2] = a.c_lflag || 0;
									for (var s = 0; s < 32; s++) k[o + s + 17 | 0] = a.c_cc[s] || 0;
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
									for (var o = q.getp(), c = j[o >> 2], l = j[o + 4 >> 2], u = j[o + 8 >> 2], d = j[o + 12 >> 2], f = [], s = 0; s < 32; s++) f.push(k[o + s + 17 | 0]);
									return i.tty.ops.ioctl_tcsets(i.tty, t, {
										c_iflag: c,
										c_oflag: l,
										c_cflag: u,
										c_lflag: d,
										c_cc: f
									});
								}
								return 0;
							case 21519: return i.tty ? (o = q.getp(), j[o >> 2] = 0) : -59;
							case 21520: return i.tty ? -28 : -59;
							case 21531: return o = q.getp(), K.ioctl(i, t, o);
							case 21523: return i.tty ? (i.tty.ops.ioctl_tiocgwinsz && (r = i.tty.ops.ioctl_tiocgwinsz(i.tty), o = q.getp(), re[o >> 1] = r[0], re[o + 2 >> 1] = r[1]), 0) : -59;
							case 21524:
							case 21515: return i.tty ? 0 : -59;
							default: return -28;
						}
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Fd: function(e, t) {
					try {
						return e = q.getStr(e), q.doStat(K.lstat, e, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				uc: function(e, t, n) {
					try {
						return t = q.getStr(t), t = q.calculateAt(e, t), (t = V.normalize(t))[t.length - 1] === "/" && (t = t.substr(0, t.length - 1)), K.mkdir(t, n, 0), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Qd: function(e, t, n, r) {
					try {
						t = q.getStr(t);
						var i = 256 & r, a = 4096 & r;
						return r &= -6401, t = q.calculateAt(e, t, a), q.doStat(i ? K.lstat : K.stat, t, n);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Sb: function(e, t, n, r) {
					q.varargs = r;
					try {
						t = q.getStr(t), t = q.calculateAt(e, t);
						var i = r ? q.get() : 0;
						return K.open(t, n, i).fd;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				bf: function(e) {
					try {
						if (e == 0) throw new K.ErrnoError(21);
						var t = Je.createPipe();
						return j[e >> 2] = t.readable_fd, j[e + 4 >> 2] = t.writable_fd, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				gc: function(e, t, n, r) {
					try {
						var i, a, o;
						return t = q.getStr(t), t = q.calculateAt(e, t), r <= 0 ? -28 : (i = K.readlink(t), a = Math.min(r, Re(i)), o = k[n + a], qe(i, n, r + 1), k[n + a] = o, a);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				vc: function(e, t, n, r) {
					try {
						return t = q.getStr(t), r = q.getStr(r), t = q.calculateAt(e, t), r = q.calculateAt(n, r), K.rename(t, r), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				tc: function(e) {
					try {
						return e = q.getStr(e), K.rmdir(e), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				$d: function(e, t) {
					try {
						return e = q.getStr(e), q.doStat(K.stat, e, t);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				rc: function(e, t, n) {
					try {
						return e = q.getStr(e), j[n + 4 >> 2] = 4096, j[n + 40 >> 2] = 4096, j[n + 8 >> 2] = 1e6, j[n + 12 >> 2] = 5e5, j[n + 16 >> 2] = 5e5, j[n + 20 >> 2] = K.nextInode, j[n + 24 >> 2] = 1e6, j[n + 28 >> 2] = 42, j[n + 44 >> 2] = 2, j[n + 36 >> 2] = 255, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				wc: function(e, t, n) {
					try {
						return t = q.getStr(t), t = q.calculateAt(e, t), n === 0 ? K.unlink(t) : n === 512 ? K.rmdir(t) : ve("Invalid flags passed to unlinkat"), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				kc: function(e, t, n, r) {
					try {
						var i, a;
						return t = q.getStr(t), t = q.calculateAt(e, t, !0), a = n ? (i = 1e3 * Ye(n) + j[n + 8 >> 2] / 1e6, 1e3 * Ye(n += 16) + j[n + 8 >> 2] / 1e6) : i = Date.now(), K.utime(t, i, a), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Ie: function() {
					return 1;
				},
				Le: function() {
					Ee = !1, lt = 0;
				},
				Ue: function() {
					throw 1 / 0;
				},
				ge: function(e, t, n) {
					var e = Ge(e, t), t = /* @__PURE__ */ new Date(1e3 * e), e = (j[n >> 2] = t.getSeconds(), j[n + 4 >> 2] = t.getMinutes(), j[n + 8 >> 2] = t.getHours(), j[n + 12 >> 2] = t.getDate(), j[n + 16 >> 2] = t.getMonth(), j[n + 20 >> 2] = t.getFullYear() - 1900, j[n + 24 >> 2] = t.getDay(), 0 | Xe(t)), e = (j[n + 28 >> 2] = e, j[n + 36 >> 2] = -60 * t.getTimezoneOffset(), new Date(t.getFullYear(), 0, 1)), r = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), e = e.getTimezoneOffset(), t = 0 | (r != e && t.getTimezoneOffset() == Math.min(e, r));
					j[n + 32 >> 2] = t;
				},
				he: function(e) {
					t = new Date(j[e + 20 >> 2] + 1900, j[e + 16 >> 2], j[e + 12 >> 2], j[e + 8 >> 2], j[e + 4 >> 2], j[e >> 2], 0), n = j[e + 32 >> 2], r = t.getTimezoneOffset(), o = new Date(t.getFullYear(), 0, 1), i = new Date(t.getFullYear(), 6, 1).getTimezoneOffset(), o = o.getTimezoneOffset(), a = Math.min(o, i), n < 0 ? j[e + 32 >> 2] = Number(i != o && a == r) : 0 < n != (a == r) && (o = Math.max(o, i), i = 0 < n ? a : o, t.setTime(t.getTime() + 6e4 * (i - r))), j[e + 24 >> 2] = t.getDay(), n = 0 | Xe(t), j[e + 28 >> 2] = n, j[e >> 2] = t.getSeconds(), j[e + 4 >> 2] = t.getMinutes(), j[e + 8 >> 2] = t.getHours(), j[e + 12 >> 2] = t.getDate(), j[e + 16 >> 2] = t.getMonth(), j[e + 20 >> 2] = t.getYear(), a = t.getTime();
					var t, n, r, i, a, o = isNaN(a) ? (Ke(61), -1) : a / 1e3;
					return jt((F = o, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)), o >>> 0;
				},
				Od: function(e, t, n, r, i, a, o, s) {
					var c, l, u, i = Ge(i, a);
					try {
						return isNaN(i) ? 61 : (c = q.getStreamFromFD(r), u = (l = K.mmap(c, e, i, t, n)).ptr, j[o >> 2] = l.allocated, M[s >> 2] = u, 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				Pd: function(e, t, n, r, i, a, o) {
					a = Ge(a, o);
					try {
						if (isNaN(a)) return 61;
						var s = q.getStreamFromFD(i);
						2 & n && q.doMsync(e, s, t, r, a), K.munmap(s);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return -e.errno;
					}
				},
				ud: function(e, t, n) {
					var r = (/* @__PURE__ */ new Date()).getFullYear(), i = new Date(r, 0, 1), r = new Date(r, 6, 1), a = i.getTimezoneOffset(), o = r.getTimezoneOffset(), s = Math.max(a, o);
					function c(e) {
						return e = e.toTimeString().match(/\(([A-Za-z ]+)\)$/), e ? e[1] : "GMT";
					}
					M[e >> 2] = 60 * s, j[t >> 2] = Number(a != o), e = c(i), s = c(r), t = et(e), i = et(s), o < a ? (M[n >> 2] = t, M[n + 4 >> 2] = i) : (M[n >> 2] = i, M[n + 4 >> 2] = t);
				},
				_: function() {
					ve("");
				},
				$a: function() {
					return Date.now();
				},
				Oe: at,
				ob: ot,
				De: function(e, t, n) {
					return A.copyWithin(e, t, t + n);
				},
				ff: function(e) {
					var t = A.length, n = (e >>>= 0, tt());
					if (!(n < e)) for (var r, i = 1; i <= 4; i *= 2) {
						var a = t * (1 + .2 / i), a = Math.min(a, e + 100663296);
						if (function(e) {
							e = (e - O.buffer.byteLength + 65535) / 65536;
							try {
								return O.grow(e), ue(), 1;
							} catch {}
						}(Math.min(n, (a = Math.max(e, a)) + ((r = 65536) - a % r) % r))) return !0;
					}
					return !1;
				},
				nc: function(e, t) {
					var n = 0;
					return nt().forEach(function(r, i) {
						for (var a = t + n, o = (M[e + 4 * i >> 2] = a, r), s = a, c = 0; c < o.length; ++c) k[s++ | 0] = o.charCodeAt(c);
						k[s | 0] = 0, n += r.length + 1;
					}), 0;
				},
				oc: function(e, t) {
					var n = nt(), r = (M[e >> 2] = n.length, 0);
					return n.forEach(function(e) {
						return r += e.length + 1;
					}), M[t >> 2] = r, 0;
				},
				wa: it,
				Sa: function(e) {
					try {
						var t = q.getStreamFromFD(e);
						return K.close(t), 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Yb: function(e, t) {
					try {
						var n = q.getStreamFromFD(e), r = n.tty ? 2 : K.isDir(n.mode) ? 3 : K.isLink(n.mode) ? 7 : 4;
						return k[t | 0] = r, re[t + 2 >> 1] = 0, I = [0, (F = 0, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[t + 8 >> 2] = I[0], j[t + 12 >> 2] = I[1], I = [0, (F = 0, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[t + 16 >> 2] = I[0], j[t + 20 >> 2] = I[1], 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ae: function(e, t, n, r, i, a) {
					var o, s, r = Ge(r, i);
					try {
						return isNaN(r) ? 61 : (o = q.getStreamFromFD(e), s = dt(o, t, n, r), M[a >> 2] = s, 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				Gb: function(e, t, n, r) {
					try {
						var i = dt(q.getStreamFromFD(e), t, n);
						return M[r >> 2] = i, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				ie: function(e, t, n, r, i) {
					var a, t = Ge(t, n);
					try {
						return isNaN(t) ? 61 : (a = q.getStreamFromFD(e), K.llseek(a, t, r), I = [a.position >>> 0, (F = a.position, 1 <= +Math.abs(F) ? 0 < F ? Math.floor(F / 4294967296) >>> 0 : ~~+Math.ceil((F - (~~F >>> 0)) / 4294967296) >>> 0 : 0)], j[i >> 2] = I[0], j[i + 4 >> 2] = I[1], a.getdents && t === 0 && r === 0 && (a.getdents = null), 0);
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				sb: function(e, t, n, r) {
					try {
						var i = function(e, t, n, r) {
							for (var i = 0, a = 0; a < n; a++) {
								var o = M[t >> 2], s = M[t + 4 >> 2], o = (t += 8, K.write(e, k, o, s, r));
								if (o < 0) return -1;
								i += o, r !== void 0 && (r += o);
							}
							return i;
						}(q.getStreamFromFD(e), t, n);
						return M[r >> 2] = i, 0;
					} catch (e) {
						if (K === void 0 || e.name !== "ErrnoError") throw e;
						return e.errno;
					}
				},
				df: function(e, t) {
					return Fe(A.subarray(e, e + t)), 0;
				},
				ac: function(e, t) {
					var n = X();
					try {
						return R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				cb: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				rb: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				We: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				m: function(e, t) {
					var n = X();
					try {
						return R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				X: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				u: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Aa: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				A: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				D: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ja: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				qa: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Zb: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Hb: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ua: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ma: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				t: function(e) {
					var t = X();
					try {
						return R(e)();
					} catch (e) {
						if (Z(t), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ia: function(e, t) {
					var n = X();
					try {
						return R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				xe: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ha: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ma: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ve: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C) {
					var te = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C);
					} catch (e) {
						if (Z(te), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ha: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				L: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				T: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				b: function(e, t) {
					var n = X();
					try {
						return R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				z: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Q: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				S: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				O: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Z: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ca: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ra: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ya: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ge: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				tb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Te: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Me: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b) {
					var x = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b);
					} catch (e) {
						if (Z(x), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				$b: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				_a: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Da: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ya: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Wb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				w: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ee: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				c: function(e, t, n) {
					var r = X();
					try {
						return R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				E: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Vb: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				fa: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ea: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				La: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				hb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Z(v), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ob: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Rb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ub: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				md: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return Sn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Xe: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Tb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ce: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				pa: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Qa: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				V: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ab: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Pb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				_b: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				d: function(e, t, n, r) {
					var i = X();
					try {
						return R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Y: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				re: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				mb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Z(g), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ia: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Mb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Nb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ne: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Fa: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				pb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				k: function(e, t, n, r, i) {
					var a = X();
					try {
						return R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ba: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Se: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ib: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				pe: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Lb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				aa: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ef: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ub: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				n: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Wa: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Fb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ae: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Z(v), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Be: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Z(g), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				_e: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				se: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ka: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Pa: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				s: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Fe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ze: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				le: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Re: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Z(_), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				te: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ve: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				F: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				oe: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Cb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Z(_), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				we: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				H: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Pe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Je: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Kb: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				M: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ba: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				za: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ea: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				va: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				la: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ke: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ca: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				gb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Oa: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Z(g), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				pc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (Z(y), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = X();
					try {
						return R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (Z(b), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				zc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = X();
					try {
						return ur(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Z(v), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				hd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v) {
					var y = X();
					try {
						return kn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v);
					} catch (e) {
						if (Z(y), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				yd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
					var b = X();
					try {
						return gn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y);
					} catch (e) {
						if (Z(b), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				zd: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = X();
					try {
						return _n(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Z(g), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g) {
					var _ = X();
					try {
						return or(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g);
					} catch (e) {
						if (Z(_), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Oc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return Qn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Xc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						return Un(e, t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Yc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						return Hn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Qc: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return Xn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				wd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return Tn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Uc: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return Kn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				sd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return tn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				vd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return Cn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Gc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return Qt(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Cd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return Dn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Sd: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return Zt(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Kd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return dn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Nc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return $n(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Bd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return vn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Rc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return qn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Vc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return Gn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				qd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return Ut(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ld: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return rn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				gd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return An(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				td: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return sn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Xd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return Yt(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Yd: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return Kt(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Wd: function(e, t, n, r, i) {
					var a = X();
					try {
						return qt(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				rd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return Wt(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Dc: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return sr(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				pd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return bn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ad: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return Ln(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Hd: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						return zn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Jd: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return pn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ad: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						return yn(e, t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				_c: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return Rn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				cd: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						return Fn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Wc: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						return Wn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				id: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return On(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Zd: function(e, t, n, r) {
					var i = X();
					try {
						return Vt(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Pc: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return Zn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				_d: function(e, t, n, r, i) {
					var a = X();
					try {
						return zt(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				nd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return en(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Vd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return Jt(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Bb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return jn(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ac: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return Ht(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Jc: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						return rr(e, t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Dd: function(e, t, n) {
					var r = X();
					try {
						return an(e, t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ud: function(e, t, n, r) {
					var i = X();
					try {
						return Gt(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Td: function(e) {
					var t = X();
					try {
						return Xt(e);
					} catch (e) {
						if (Z(t), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				de: function(e, t) {
					var n = X();
					try {
						return Bt(e, t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ce: function(e, t, n) {
					var r = X();
					try {
						return Rt(e, t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Md: function(e, t, n, r) {
					var i = X();
					try {
						return ln(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Kc: function(e, t, n, r, i) {
					var a = X();
					try {
						return ar(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				fe: function(e, t, n, r, i) {
					var a = X();
					try {
						return Lt(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				od: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C, te) {
					var w = X();
					try {
						return xn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x, ee, S, C, te);
					} catch (e) {
						if (Z(w), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				bd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return Bn(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				$c: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						return Vn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ic: function(e, t, n, r) {
					var i = X();
					try {
						return mn(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Mc: function(e, t, n, r, i, a) {
					var o = X();
					try {
						return nr(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Cc: function(e, t, n, r) {
					var i = X();
					try {
						return cr(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				l: function(e) {
					var t = X();
					try {
						R(e)();
					} catch (e) {
						if (Z(t), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ja: function(e, t) {
					var n = X();
					try {
						R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ne: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Db: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				g: function(e, t) {
					var n = X();
					try {
						R(e)(t);
					} catch (e) {
						if (Z(n), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				R: function(e, t, n) {
					var r = X();
					try {
						R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				I: function(e, t, n, r) {
					var i = X();
					try {
						R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				W: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				da: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				vb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ye: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				fb: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				kb: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				sa: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				N: function(e, t, n, r) {
					var i = X();
					try {
						R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				lb: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				$: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Eb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				h: function(e, t, n) {
					var r = X();
					try {
						R(e)(t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				C: function(e, t, n, r) {
					var i = X();
					try {
						R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				J: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ga: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ta: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Xa: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ye: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				nb: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				bc: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				K: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				eb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				f: function(e, t, n, r) {
					var i = X();
					try {
						R(e)(t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ka: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				bb: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				cf: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				j: function(e, t, n, r, i) {
					var a = X();
					try {
						R(e)(t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ra: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				xa: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				db: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ec: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ib: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				wb: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ta: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Na: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Qb: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				o: function(e, t, n, r, i, a) {
					var o = X();
					try {
						R(e)(t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				fc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x) {
					var ee = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y, b, x);
					} catch (e) {
						if (Z(ee), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				zb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
					var m = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p);
					} catch (e) {
						if (Z(m), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				yb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Jb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				q: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						R(e)(t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				G: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						R(e)(t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				me: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				U: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						R(e)(t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				He: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Qe: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				P: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				na: function(e, t, n, r, i, a, o, s, c, l, u) {
					var d = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u);
					} catch (e) {
						if (Z(d), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				qb: function(e, t, n, r, i, a, o, s, c, l, u, d) {
					var f = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d);
					} catch (e) {
						if (Z(f), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				dc: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
					var p = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f);
					} catch (e) {
						if (Z(p), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				xb: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m) {
					var h = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m);
					} catch (e) {
						if (Z(h), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ga: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h) {
					var g = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h);
					} catch (e) {
						if (Z(g), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				cc: function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _) {
					var v = X();
					try {
						R(e)(t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _);
					} catch (e) {
						if (Z(v), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				xd: function(e, t, n, r, i, a, o, s, c) {
					var l = X();
					try {
						wn(e, t, n, r, i, a, o, s, c);
					} catch (e) {
						if (Z(l), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ld: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						un(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Bc: function(e, t, n, r, i, a) {
					var o = X();
					try {
						lr(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Id: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						fn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				dd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						In(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Gd: function(e, t, n, r, i) {
					var a = X();
					try {
						cn(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ec: function(e, t, n, r, i, a) {
					var o = X();
					try {
						on(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ee: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						Mn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				jd: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						tr(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Zc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						Pn(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Nd: function(e, t, n, r) {
					var i = X();
					try {
						nn(e, t, n, r);
					} catch (e) {
						if (Z(i), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Hc: function(e, t, n, r, i) {
					var a = X();
					try {
						er(e, t, n, r, i);
					} catch (e) {
						if (Z(a), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Sc: function(e, t, n, r, i, a) {
					var o = X();
					try {
						Yn(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				fd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						$t(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Lc: function(e, t, n, r, i, a, o, s, c, l) {
					var u = X();
					try {
						ir(e, t, n, r, i, a, o, s, c, l);
					} catch (e) {
						if (Z(u), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Tc: function(e, t, n, r, i, a, o) {
					var s = X();
					try {
						Jn(e, t, n, r, i, a, o);
					} catch (e) {
						if (Z(s), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				kd: function(e, t, n, r, i, a) {
					var o = X();
					try {
						En(e, t, n, r, i, a);
					} catch (e) {
						if (Z(o), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				ed: function(e, t, n, r, i, a, o, s) {
					var c = X();
					try {
						Nn(e, t, n, r, i, a, o, s);
					} catch (e) {
						if (Z(c), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				Ed: function(e, t, n) {
					var r = X();
					try {
						hn(e, t, n);
					} catch (e) {
						if (Z(r), e !== e + 0) throw e;
						Y(1, 0);
					}
				},
				r: function(e) {
					return e;
				},
				$e: rt,
				oa: pt,
				mc: function(e, t, n, r, i) {
					return pt(e, t, n, r);
				}
			}), J = function() {
				var e, n, r, i = { a: Dt };
				function a(e, t) {
					return J = e.exports, O = J.gf, ue(), Oe = J.hh, e = J.hf, fe.unshift(e), _e(), J;
				}
				if (P(), m.instantiateWasm) try {
					return m.instantiateWasm(i, a);
				} catch (e) {
					se(`Module.instantiateWasm callback failed with error: ${e}`), t(e);
				}
				return e = ye, n = i, r = function(e) {
					a(e.instance);
				}, (D || typeof WebAssembly.instantiateStreaming != "function" || be(e) || xe(e) || T || typeof fetch != "function" ? Ce(e, n, r) : fetch(e, { credentials: "same-origin" }).then(function(t) {
					return WebAssembly.instantiateStreaming(t, n).then(r, function(t) {
						return se(`wasm streaming compile failed: ${t}`), se("falling back to ArrayBuffer instantiation"), Ce(e, n, r);
					});
				})).catch(t), {};
			}(), Ot = (m._CPLSetConfigOption = function(e, t) {
				return (m._CPLSetConfigOption = J.jf)(e, t);
			}, m._CPLSetThreadLocalConfigOption = function(e, t) {
				return (m._CPLSetThreadLocalConfigOption = J.kf)(e, t);
			}, m._CPLError = function(e, t, n, r) {
				return (m._CPLError = J.lf)(e, t, n, r);
			}, m._CPLErrorReset = function() {
				return (m._CPLErrorReset = J.mf)();
			}, m._CPLGetLastErrorNo = function() {
				return (m._CPLGetLastErrorNo = J.nf)();
			}, m._CPLGetLastErrorType = function() {
				return (m._CPLGetLastErrorType = J.of)();
			}, m._CPLGetLastErrorMsg = function() {
				return (m._CPLGetLastErrorMsg = J.pf)();
			}, m._CPLQuietErrorHandler = function(e, t, n) {
				return (m._CPLQuietErrorHandler = J.qf)(e, t, n);
			}, m._CPLSetErrorHandler = function(e) {
				return (m._CPLSetErrorHandler = J.rf)(e);
			}, m._CSLCount = function(e) {
				return (m._CSLCount = J.sf)(e);
			}, m._CPLAtof = function(e) {
				return (m._CPLAtof = J.tf)(e);
			}, m._GDALSuggestedWarpOutput = function(e, t, n, r, i, a) {
				return (m._GDALSuggestedWarpOutput = J.uf)(e, t, n, r, i, a);
			}, m._GDALGenImgProjTransform = function(e, t, n, r, i, a, o) {
				return (m._GDALGenImgProjTransform = J.vf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateGenImgProjTransformer = J.wf)(e, t, n, r, i, a, o);
			}, m._GDALCreateGenImgProjTransformer2 = function(e, t, n) {
				return (m._GDALCreateGenImgProjTransformer2 = J.xf)(e, t, n);
			}, m._GDALDestroyGenImgProjTransformer = function(e) {
				return (m._GDALDestroyGenImgProjTransformer = J.yf)(e);
			}, m._GDALInvGeoTransform = function(e, t) {
				return (m._GDALInvGeoTransform = J.zf)(e, t);
			}, m._GDALReprojectImage = function(e, t, n, r, i, a, o, s, c, l) {
				return (m._GDALReprojectImage = J.Af)(e, t, n, r, i, a, o, s, c, l);
			}, m._OSRNewSpatialReference = function(e) {
				return (m._OSRNewSpatialReference = J.Bf)(e);
			}, m._OSRDestroySpatialReference = function(e) {
				return (m._OSRDestroySpatialReference = J.Cf)(e);
			}, m._OSRExportToWkt = function(e, t) {
				return (m._OSRExportToWkt = J.Df)(e, t);
			}, m._OSRSetFromUserInput = function(e, t) {
				return (m._OSRSetFromUserInput = J.Ef)(e, t);
			}, m._OSRImportFromEPSG = function(e, t) {
				return (m._OSRImportFromEPSG = J.Ff)(e, t);
			}, m._OSRSetAxisMappingStrategy = function(e, t) {
				return (m._OSRSetAxisMappingStrategy = J.Gf)(e, t);
			}, m._OCTDestroyCoordinateTransformation = function(e) {
				return (m._OCTDestroyCoordinateTransformation = J.Hf)(e);
			}, m._OCTNewCoordinateTransformation = function(e, t) {
				return (m._OCTNewCoordinateTransformation = J.If)(e, t);
			}, m._OCTTransform = function(e, t, n, r, i) {
				return (m._OCTTransform = J.Jf)(e, t, n, r, i);
			}, m._GDALAllRegister = function() {
				return (m._GDALAllRegister = J.Kf)();
			}, m._OGRGetDriverCount = function() {
				return (m._OGRGetDriverCount = J.Lf)();
			}, m._OGRGetDriver = function(e) {
				return (m._OGRGetDriver = J.Mf)(e);
			}, m._OGR_L_GetFeatureCount = function(e, t) {
				return (m._OGR_L_GetFeatureCount = J.Nf)(e, t);
			}, m._OGR_L_GetName = function(e) {
				return (m._OGR_L_GetName = J.Of)(e);
			}, m._OGR_DS_GetLayerCount = function(e) {
				return (m._OGR_DS_GetLayerCount = J.Pf)(e);
			}, m._OGR_DS_GetLayer = function(e, t) {
				return (m._OGR_DS_GetLayer = J.Qf)(e, t);
			}, m._OGR_DS_GetName = function(e) {
				return (m._OGR_DS_GetName = J.Rf)(e);
			}, m._OGR_DS_GetDriver = function(e) {
				return (m._OGR_DS_GetDriver = J.Sf)(e);
			}, m._OGR_Dr_GetName = function(e) {
				return (m._OGR_Dr_GetName = J.Tf)(e);
			}, m._GDALCreate = function(e, t, n, r, i, a, o) {
				return (m._GDALCreate = J.Uf)(e, t, n, r, i, a, o);
			}, m._GDALCreateCopy = function(e, t, n, r, i, a, o) {
				return (m._GDALCreateCopy = J.Vf)(e, t, n, r, i, a, o);
			}, m._GDALGetDriverShortName = function(e) {
				return (m._GDALGetDriverShortName = J.Wf)(e);
			}, m._GDALGetDriverLongName = function(e) {
				return (m._GDALGetDriverLongName = J.Xf)(e);
			}, m._GDALGetDriverCount = function() {
				return (m._GDALGetDriverCount = J.Yf)();
			}, m._GDALGetDriver = function(e) {
				return (m._GDALGetDriver = J.Zf)(e);
			}, m._GDALGetDriverByName = function(e) {
				return (m._GDALGetDriverByName = J._f)(e);
			}, m._GDALGetRasterXSize = function(e) {
				return (m._GDALGetRasterXSize = J.$f)(e);
			}, m._GDALGetRasterYSize = function(e) {
				return (m._GDALGetRasterYSize = J.ag)(e);
			}, m._GDALGetRasterBand = function(e, t) {
				return (m._GDALGetRasterBand = J.bg)(e, t);
			}, m._GDALGetRasterCount = function(e) {
				return (m._GDALGetRasterCount = J.cg)(e);
			}, m._GDALGetSpatialRef = function(e) {
				return (m._GDALGetSpatialRef = J.dg)(e);
			}, m._GDALGetProjectionRef = function(e) {
				return (m._GDALGetProjectionRef = J.eg)(e);
			}, m._GDALSetProjection = function(e, t) {
				return (m._GDALSetProjection = J.fg)(e, t);
			}, m._GDALGetGeoTransform = function(e, t) {
				return (m._GDALGetGeoTransform = J.gg)(e, t);
			}, m._GDALSetGeoTransform = function(e, t) {
				return (m._GDALSetGeoTransform = J.hg)(e, t);
			}, m._GDALGetDatasetDriver = function(e) {
				return (m._GDALGetDatasetDriver = J.ig)(e);
			}, m._GDALGetFileList = function(e) {
				return (m._GDALGetFileList = J.jg)(e);
			}, m._GDALOpen = function(e, t) {
				return (m._GDALOpen = J.kg)(e, t);
			}, m._GDALOpenEx = function(e, t, n, r, i) {
				return (m._GDALOpenEx = J.lg)(e, t, n, r, i);
			}, m._GDALClose = function(e) {
				return (m._GDALClose = J.mg)(e);
			}, m._GDALDatasetGetLayerCount = function(e) {
				return (m._GDALDatasetGetLayerCount = J.ng)(e);
			}, m._GDALDatasetGetLayer = function(e, t) {
				return (m._GDALDatasetGetLayer = J.og)(e, t);
			}, m._GDALGetRasterDataType = function(e) {
				return (m._GDALGetRasterDataType = J.pg)(e);
			}, m._GDALGetRasterNoDataValue = function(e, t) {
				return (m._GDALGetRasterNoDataValue = J.qg)(e, t);
			}, m._GDALGetRasterMaximum = function(e, t) {
				return (m._GDALGetRasterMaximum = J.rg)(e, t);
			}, m._GDALGetRasterMinimum = function(e, t) {
				return (m._GDALGetRasterMinimum = J.sg)(e, t);
			}, m._GDALGetRasterStatistics = function(e, t, n, r, i, a, o) {
				return (m._GDALGetRasterStatistics = J.tg)(e, t, n, r, i, a, o);
			}, m._GDALSetCacheMax = function(e) {
				return (m._GDALSetCacheMax = J.ug)(e);
			}, m._GDALGetDescription = function(e) {
				return (m._GDALGetDescription = J.vg)(e);
			}, m._GDALGetMetadataItem = function(e, t, n) {
				return (m._GDALGetMetadataItem = J.wg)(e, t, n);
			}, m._GDALInfo = function(e, t) {
				return (m._GDALInfo = J.xg)(e, t);
			}, m._GDALInfoOptionsNew = function(e, t) {
				return (m._GDALInfoOptionsNew = J.yg)(e, t);
			}, m._GDALInfoOptionsFree = function(e) {
				return (m._GDALInfoOptionsFree = J.zg)(e);
			}, m._GDALBuildVRT = function(e, t, n, r, i, a) {
				return (m._GDALBuildVRT = J.Ag)(e, t, n, r, i, a);
			}, m._GDALBuildVRTOptionsFree = function(e) {
				return (m._GDALBuildVRTOptionsFree = J.Bg)(e);
			}, m._GDALBuildVRTOptionsNew = function(e, t) {
				return (m._GDALBuildVRTOptionsNew = J.Cg)(e, t);
			}, m._GDALTranslate = function(e, t, n, r) {
				return (m._GDALTranslate = J.Dg)(e, t, n, r);
			}, m._GDALTranslateOptionsNew = function(e, t) {
				return (m._GDALTranslateOptionsNew = J.Eg)(e, t);
			}, m._GDALTranslateOptionsFree = function(e) {
				return (m._GDALTranslateOptionsFree = J.Fg)(e);
			}, m._GDALRasterize = function(e, t, n, r, i) {
				return (m._GDALRasterize = J.Gg)(e, t, n, r, i);
			}, m._GDALRasterizeOptionsNew = function(e, t) {
				return (m._GDALRasterizeOptionsNew = J.Hg)(e, t);
			}, m._GDALRasterizeOptionsFree = function(e) {
				return (m._GDALRasterizeOptionsFree = J.Ig)(e);
			}, m._GDALWarp = function(e, t, n, r, i, a) {
				return (m._GDALWarp = J.Jg)(e, t, n, r, i, a);
			}, m._GDALWarpAppOptionsNew = function(e, t) {
				return (m._GDALWarpAppOptionsNew = J.Kg)(e, t);
			}, m._GDALWarpAppOptionsFree = function(e) {
				return (m._GDALWarpAppOptionsFree = J.Lg)(e);
			}, m._GDALWarpAppOptionsSetProgress = function(e, t, n) {
				return (m._GDALWarpAppOptionsSetProgress = J.Mg)(e, t, n);
			}, m._GDALVectorInfoOptionsFree = function(e) {
				return (m._GDALVectorInfoOptionsFree = J.Ng)(e);
			}, m._GDALVectorInfo = function(e, t) {
				return (m._GDALVectorInfo = J.Og)(e, t);
			}, m._GDALVectorInfoOptionsNew = function(e, t) {
				return (m._GDALVectorInfoOptionsNew = J.Pg)(e, t);
			}, m._GDALVectorTranslate = function(e, t, n, r, i, a) {
				return (m._GDALVectorTranslate = J.Qg)(e, t, n, r, i, a);
			}, m._GDALVectorTranslateOptionsNew = function(e, t) {
				return (m._GDALVectorTranslateOptionsNew = J.Rg)(e, t);
			}, m._GDALVectorTranslateOptionsFree = function(e) {
				return (m._GDALVectorTranslateOptionsFree = J.Sg)(e);
			}, m._GDALDEMProcessing = function(e, t, n, r, i, a) {
				return (m._GDALDEMProcessing = J.Tg)(e, t, n, r, i, a);
			}, m._GDALDEMProcessingOptionsNew = function(e, t) {
				return (m._GDALDEMProcessingOptionsNew = J.Ug)(e, t);
			}, m._GDALDEMProcessingOptionsFree = function(e) {
				return (m._GDALDEMProcessingOptionsFree = J.Vg)(e);
			}, function() {
				return (Ot = J.Wg)();
			}), kt = m._malloc = function(e) {
				return (kt = m._malloc = J.Xg)(e);
			}, At = (m._free = function(e) {
				return (m._free = J.Yg)(e);
			}, function(e, t) {
				return (At = J.Zg)(e, t);
			}), Y = function(e, t) {
				return (Y = J._g)(e, t);
			}, jt = function(e) {
				return (jt = J.$g)(e);
			}, X = function() {
				return (X = J.ah)();
			}, Z = function(e) {
				return (Z = J.bh)(e);
			}, Mt = function(e) {
				return (Mt = J.ch)(e);
			}, Nt = function(e) {
				return (Nt = J.dh)(e);
			}, Pt = function(e) {
				return (Pt = J.eh)(e);
			}, Ft = function(e, t, n) {
				return (Ft = J.fh)(e, t, n);
			}, It = function(e) {
				return (It = J.gh)(e);
			}, Lt = m.dynCall_jiiii = function(e, t, n, r, i) {
				return (Lt = m.dynCall_jiiii = J.ih)(e, t, n, r, i);
			}, Rt = m.dynCall_jii = function(e, t, n) {
				return (Rt = m.dynCall_jii = J.jh)(e, t, n);
			}, zt = m.dynCall_iiji = function(e, t, n, r, i) {
				return (zt = m.dynCall_iiji = J.kh)(e, t, n, r, i);
			}, Bt = m.dynCall_ji = function(e, t) {
				return (Bt = m.dynCall_ji = J.lh)(e, t);
			}, Vt = m.dynCall_iij = function(e, t, n, r) {
				return (Vt = m.dynCall_iij = J.mh)(e, t, n, r);
			}, Ht = m.dynCall_iijj = function(e, t, n, r, i, a) {
				return (Ht = m.dynCall_iijj = J.nh)(e, t, n, r, i, a);
			}, Ut = m.dynCall_iiiij = function(e, t, n, r, i, a) {
				return (Ut = m.dynCall_iiiij = J.oh)(e, t, n, r, i, a);
			}, Wt = m.dynCall_iiiji = function(e, t, n, r, i, a) {
				return (Wt = m.dynCall_iiiji = J.ph)(e, t, n, r, i, a);
			}, Gt = m.dynCall_iji = function(e, t, n, r) {
				return (Gt = m.dynCall_iji = J.qh)(e, t, n, r);
			}, Kt = m.dynCall_iiiijjjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Kt = m.dynCall_iiiijjjii = J.rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, qt = m.dynCall_iiij = function(e, t, n, r, i) {
				return (qt = m.dynCall_iiij = J.sh)(e, t, n, r, i);
			}, Jt = m.dynCall_iijiiii = function(e, t, n, r, i, a, o, s) {
				return (Jt = m.dynCall_iijiiii = J.th)(e, t, n, r, i, a, o, s);
			}, Yt = m.dynCall_iiiijjji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Yt = m.dynCall_iiiijjji = J.uh)(e, t, n, r, i, a, o, s, c, l, u);
			}, Xt = m.dynCall_j = function(e) {
				return (Xt = m.dynCall_j = J.vh)(e);
			}, Zt = m.dynCall_iiiiij = function(e, t, n, r, i, a, o) {
				return (Zt = m.dynCall_iiiiij = J.wh)(e, t, n, r, i, a, o);
			}, Qt = m.dynCall_iiiiiijj = function(e, t, n, r, i, a, o, s, c, l) {
				return (Qt = m.dynCall_iiiiiijj = J.xh)(e, t, n, r, i, a, o, s, c, l);
			}, $t = m.dynCall_vijii = function(e, t, n, r, i, a) {
				return ($t = m.dynCall_vijii = J.yh)(e, t, n, r, i, a);
			}, en = m.dynCall_iijii = function(e, t, n, r, i, a) {
				return (en = m.dynCall_iijii = J.zh)(e, t, n, r, i, a);
			}, tn = m.dynCall_iiiiiij = function(e, t, n, r, i, a, o, s) {
				return (tn = m.dynCall_iiiiiij = J.Ah)(e, t, n, r, i, a, o, s);
			}, nn = m.dynCall_vij = function(e, t, n, r) {
				return (nn = m.dynCall_vij = J.Bh)(e, t, n, r);
			}, rn = m.dynCall_iiiiji = function(e, t, n, r, i, a, o) {
				return (rn = m.dynCall_iiiiji = J.Ch)(e, t, n, r, i, a, o);
			}, an = m.dynCall_ij = function(e, t, n) {
				return (an = m.dynCall_ij = J.Dh)(e, t, n);
			}, on = m.dynCall_viiji = function(e, t, n, r, i, a) {
				return (on = m.dynCall_viiji = J.Eh)(e, t, n, r, i, a);
			}, sn = m.dynCall_iiiijji = function(e, t, n, r, i, a, o, s, c) {
				return (sn = m.dynCall_iiiijji = J.Fh)(e, t, n, r, i, a, o, s, c);
			}, cn = m.dynCall_viij = function(e, t, n, r, i) {
				return (cn = m.dynCall_viij = J.Gh)(e, t, n, r, i);
			}, ln = m.dynCall_jiii = function(e, t, n, r) {
				return (ln = m.dynCall_jiii = J.Hh)(e, t, n, r);
			}, un = m.dynCall_viiiij = function(e, t, n, r, i, a, o) {
				return (un = m.dynCall_viiiij = J.Ih)(e, t, n, r, i, a, o);
			}, dn = m.dynCall_iiiiiji = function(e, t, n, r, i, a, o, s) {
				return (dn = m.dynCall_iiiiiji = J.Jh)(e, t, n, r, i, a, o, s);
			}, fn = m.dynCall_viiiji = function(e, t, n, r, i, a, o) {
				return (fn = m.dynCall_viiiji = J.Kh)(e, t, n, r, i, a, o);
			}, pn = m.dynCall_iiijiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (pn = m.dynCall_iiijiiiiii = J.Lh)(e, t, n, r, i, a, o, s, c, l, u);
			}, mn = m.dynCall_jij = function(e, t, n, r) {
				return (mn = m.dynCall_jij = J.Mh)(e, t, n, r);
			}, hn = m.dynCall_vj = function(e, t, n) {
				return (hn = m.dynCall_vj = J.Nh)(e, t, n);
			}, gn = m.dynCall_iiiiiiiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b) {
				return (gn = m.dynCall_iiiiiiiiiiiiijjji = J.Oh)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b);
			}, _n = m.dynCall_iiiiiiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g) {
				return (_n = m.dynCall_iiiiiiiiiiijji = J.Ph)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g);
			}, vn = m.dynCall_iiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (vn = m.dynCall_iiiiijiiiii = J.Qh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, yn = m.dynCall_iiijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (yn = m.dynCall_iiijiiiiiii = J.Rh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, bn = m.dynCall_iiijiii = function(e, t, n, r, i, a, o, s) {
				return (bn = m.dynCall_iiijiii = J.Sh)(e, t, n, r, i, a, o, s);
			}, xn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, ee, S, C, te, w) {
				return (xn = m.dynCall_jiiiiiiiiiiiiiiiiiiiiiiiii = J.Th)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y, b, x, ee, S, C, te, w);
			}, Sn = m.dynCall_iiiddddji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Sn = m.dynCall_iiiddddji = J.Uh)(e, t, n, r, i, a, o, s, c, l);
			}, Cn = m.dynCall_iiiiiijii = function(e, t, n, r, i, a, o, s, c, l) {
				return (Cn = m.dynCall_iiiiiijii = J.Vh)(e, t, n, r, i, a, o, s, c, l);
			}, wn = m.dynCall_viiiiiji = function(e, t, n, r, i, a, o, s, c) {
				return (wn = m.dynCall_viiiiiji = J.Wh)(e, t, n, r, i, a, o, s, c);
			}, Tn = m.dynCall_iiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Tn = m.dynCall_iiiiiiijiii = J.Xh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, En = m.dynCall_vijj = function(e, t, n, r, i, a) {
				return (En = m.dynCall_vijj = J.Yh)(e, t, n, r, i, a);
			}, Dn = m.dynCall_iiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Dn = m.dynCall_iiiiiijjii = J.Zh)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, On = m.dynCall_iiijjiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (On = m.dynCall_iiijjiji = J._h)(e, t, n, r, i, a, o, s, c, l, u);
			}, kn = m.dynCall_iiiiiiiiiiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y) {
				return (kn = m.dynCall_iiiiiiiiiiiiijjii = J.$h)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v, y);
			}, An = m.dynCall_iiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (An = m.dynCall_iiiijiiiii = J.ai)(e, t, n, r, i, a, o, s, c, l, u);
			}, jn = m.dynCall_iijiiiiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (jn = m.dynCall_iijiiiiiii = J.bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Mn = m.dynCall_viijj = function(e, t, n, r, i, a, o) {
				return (Mn = m.dynCall_viijj = J.ci)(e, t, n, r, i, a, o);
			}, Nn = m.dynCall_vijjj = function(e, t, n, r, i, a, o, s) {
				return (Nn = m.dynCall_vijjj = J.di)(e, t, n, r, i, a, o, s);
			}, Pn = m.dynCall_viijjji = function(e, t, n, r, i, a, o, s, c, l) {
				return (Pn = m.dynCall_viijjji = J.ei)(e, t, n, r, i, a, o, s, c, l);
			}, Fn = m.dynCall_iiijj = function(e, t, n, r, i, a, o) {
				return (Fn = m.dynCall_iiijj = J.fi)(e, t, n, r, i, a, o);
			}, In = m.dynCall_viiijj = function(e, t, n, r, i, a, o, s) {
				return (In = m.dynCall_viiijj = J.gi)(e, t, n, r, i, a, o, s);
			}, Ln = m.dynCall_iiijiiii = function(e, t, n, r, i, a, o, s, c) {
				return (Ln = m.dynCall_iiijiiii = J.hi)(e, t, n, r, i, a, o, s, c);
			}, Rn = m.dynCall_iiijiiiji = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Rn = m.dynCall_iiijiiiji = J.ii)(e, t, n, r, i, a, o, s, c, l, u);
			}, zn = m.dynCall_iiijiiiii = function(e, t, n, r, i, a, o, s, c, l) {
				return (zn = m.dynCall_iiijiiiii = J.ji)(e, t, n, r, i, a, o, s, c, l);
			}, Bn = m.dynCall_jiiji = function(e, t, n, r, i, a) {
				return (Bn = m.dynCall_jiiji = J.ki)(e, t, n, r, i, a);
			}, Vn = m.dynCall_jiijji = function(e, t, n, r, i, a, o, s) {
				return (Vn = m.dynCall_jiijji = J.li)(e, t, n, r, i, a, o, s);
			}, Hn = m.dynCall_iiiiiiiijjji = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h) {
				return (Hn = m.dynCall_iiiiiiiijjji = J.mi)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h);
			}, Un = m.dynCall_iiiiiiiijiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
				return (Un = m.dynCall_iiiiiiiijiii = J.ni)(e, t, n, r, i, a, o, s, c, l, u, d, f);
			}, Wn = m.dynCall_iiijjii = function(e, t, n, r, i, a, o, s, c) {
				return (Wn = m.dynCall_iiijjii = J.oi)(e, t, n, r, i, a, o, s, c);
			}, Gn = m.dynCall_iiiiijjii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (Gn = m.dynCall_iiiiijjii = J.pi)(e, t, n, r, i, a, o, s, c, l, u);
			}, Kn = m.dynCall_iiiiiiijji = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Kn = m.dynCall_iiiiiiijji = J.qi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, qn = m.dynCall_iiiiijji = function(e, t, n, r, i, a, o, s, c, l) {
				return (qn = m.dynCall_iiiiijji = J.ri)(e, t, n, r, i, a, o, s, c, l);
			}, Jn = m.dynCall_vijiii = function(e, t, n, r, i, a, o) {
				return (Jn = m.dynCall_vijiii = J.si)(e, t, n, r, i, a, o);
			}, Yn = m.dynCall_vijid = function(e, t, n, r, i, a) {
				return (Yn = m.dynCall_vijid = J.ti)(e, t, n, r, i, a);
			}, Xn = m.dynCall_iiiiiiij = function(e, t, n, r, i, a, o, s, c) {
				return (Xn = m.dynCall_iiiiiiij = J.ui)(e, t, n, r, i, a, o, s, c);
			}, Zn = m.dynCall_iijdddd = function(e, t, n, r, i, a, o, s) {
				return (Zn = m.dynCall_iijdddd = J.vi)(e, t, n, r, i, a, o, s);
			}, Qn = m.dynCall_iiiiiiiijii = function(e, t, n, r, i, a, o, s, c, l, u, d) {
				return (Qn = m.dynCall_iiiiiiiijii = J.wi)(e, t, n, r, i, a, o, s, c, l, u, d);
			}, $n = m.dynCall_iiiiijiiii = function(e, t, n, r, i, a, o, s, c, l, u) {
				return ($n = m.dynCall_iiiiijiiii = J.xi)(e, t, n, r, i, a, o, s, c, l, u);
			}, er = m.dynCall_viji = function(e, t, n, r, i) {
				return (er = m.dynCall_viji = J.yi)(e, t, n, r, i);
			}, tr = m.dynCall_viijji = function(e, t, n, r, i, a, o, s) {
				return (tr = m.dynCall_viijji = J.zi)(e, t, n, r, i, a, o, s);
			}, nr = m.dynCall_jijj = function(e, t, n, r, i, a) {
				return (nr = m.dynCall_jijj = J.Ai)(e, t, n, r, i, a);
			}, rr = m.dynCall_iijjjddi = function(e, t, n, r, i, a, o, s, c, l, u) {
				return (rr = m.dynCall_iijjjddi = J.Bi)(e, t, n, r, i, a, o, s, c, l, u);
			}, ir = m.dynCall_vijiidddi = function(e, t, n, r, i, a, o, s, c, l) {
				return (ir = m.dynCall_vijiidddi = J.Ci)(e, t, n, r, i, a, o, s, c, l);
			}, ar = m.dynCall_jiiid = function(e, t, n, r, i) {
				return (ar = m.dynCall_jiiid = J.Di)(e, t, n, r, i);
			}, or = m.dynCall_iiiiiiiiiijiiiii = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _) {
				return (or = m.dynCall_iiiiiiiiiijiiiii = J.Ei)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _);
			}, sr = m.dynCall_iiijii = function(e, t, n, r, i, a, o) {
				return (sr = m.dynCall_iiijii = J.Fi)(e, t, n, r, i, a, o);
			}, cr = m.dynCall_jji = function(e, t, n, r) {
				return (cr = m.dynCall_jji = J.Gi)(e, t, n, r);
			}, lr = m.dynCall_viiij = function(e, t, n, r, i, a) {
				return (lr = m.dynCall_viiij = J.Hi)(e, t, n, r, i, a);
			}, ur = m.dynCall_iiiiiiiiiiiiiijj = function(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v) {
				return (ur = m.dynCall_iiiiiiiiiiiiiijj = J.Ii)(e, t, n, r, i, a, o, s, c, l, u, d, f, p, h, g, _, v);
			};
			function dr() {
				function t() {
					yt || (yt = !0, m.calledRun = !0, ce) || (m.noFSInit || K.init.initialized || K.init(), K.ignorePermissions = !1, Je.root = K.mount(Je, {}, null), Te(fe), e(m), m.onRuntimeInitialized && m.onRuntimeInitialized(), he());
				}
				0 < N || (me(), 0 < N) || (m.setStatus ? (m.setStatus("Running..."), setTimeout(function() {
					setTimeout(function() {
						m.setStatus("");
					}, 1), t();
				}, 1)) : t());
			}
			if (m.addRunDependency = P, m.removeRunDependency = _e, m.FS_createPath = K.createPath, m.FS_createLazyFile = K.createLazyFile, m.FS_createDevice = K.createDevice, m.ENV = st, m.ccall = ht, m.cwrap = function(e, t, n, r) {
				var i = !n || n.every(function(e) {
					return e === "number" || e === "boolean";
				});
				return t !== "string" && i && !r ? mt(e) : function() {
					return ht(e, t, n, arguments);
				};
			}, m.addFunction = function(e, t) {
				n = e, vt || (vt = /* @__PURE__ */ new WeakMap(), Tt(0, Oe.length));
				var n = vt.get(n) || 0;
				if (n) return n;
				var r, n = function() {
					if (Et.length) return Et.pop();
					try {
						Oe.grow(1);
					} catch (e) {
						throw e instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e;
					}
					return Oe.length - 1;
				}();
				try {
					gt(n, e);
				} catch (a) {
					if (!(a instanceof TypeError)) throw a;
					r = e, t = t;
					var i = typeof WebAssembly.Function == "function" ? new WebAssembly.Function(Ct(t), r) : (wt(t, t = [1]), St(t.length, i = [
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
					gt(n, i);
				}
				return vt.set(e, n), n;
			}, m.setValue = function(e, t) {
				var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : "i8";
				switch (n = n.endsWith("*") ? "*" : n) {
					case "i1":
					case "i8":
						k[e | 0] = t;
						break;
					case "i16":
						re[e >> 1] = t;
						break;
					case "i32":
						j[e >> 2] = t;
						break;
					case "i64": ve("to do setValue(i64) use WASM_BIGINT");
					case "float":
						ie[e >> 2] = t;
						break;
					case "double":
						ae[e >> 3] = t;
						break;
					case "*":
						M[e >> 2] = t;
						break;
					default: ve(`invalid type for setValue: ${n}`);
				}
			}, m.getValue = function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : "i8";
				switch (t = t.endsWith("*") ? "*" : t) {
					case "i1":
					case "i8": return k[e | 0];
					case "i16": return re[e >> 1];
					case "i32": return j[e >> 2];
					case "i64": ve("to do getValue(i64) use WASM_BIGINT");
					case "float": return ie[e >> 2];
					case "double": return ae[e >> 3];
					case "*": return M[e >> 2];
					default: ve(`invalid type for getValue: ${t}`);
				}
			}, m.UTF8ToString = L, m.stringToUTF8 = qe, m.lengthBytesUTF8 = Re, m.FS_createPreloadedFile = K.createPreloadedFile, m.FS = K, m.FS_createDataFile = K.createDataFile, m.FS_unlink = K.unlink, m.MEMFS = H, m.WORKERFS = G, m.NODEFS = W, ge = function e() {
				yt || dr(), yt || (ge = e);
			}, m.preInit) for (typeof m.preInit == "function" && (m.preInit = [m.preInit]); 0 < m.preInit.length;) m.preInit.pop()();
			return dr(), p.ready;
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
		function ee(e) {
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
		function S(e) {
			b.Module._free(e.ptr), e.ptrArray.forEach(function(e) {
				b.Module._free(e);
			});
		}
		var C = "/input", te = "/output", w = te, _ = {}, m = u(Object.freeze({
			__proto__: null,
			default: {}
		})), ne = u(Object.freeze({
			__proto__: null,
			default: {}
		})), T = _, E = (T.parser = function(e, t) {
			return new D(e, t);
		}, T.SAXParser = D, T.SAXStream = A, T.createStream = function(e, t) {
			return new A(e, t);
		}, T.MAX_BUFFER_LENGTH = 65536, [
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
		function D(e, t) {
			if (!(this instanceof D)) return new D(e, t);
			for (var n = this, r = n, i = 0, a = E.length; i < a; i++) r[E[i]] = "";
			n.q = n.c = "", n.bufferCheckPosition = T.MAX_BUFFER_LENGTH, n.opt = t || {}, n.opt.lowercase = n.opt.lowercase || n.opt.lowercasetags, n.looseCase = n.opt.lowercase ? "toLowerCase" : "toUpperCase", n.tags = [], n.closed = n.closedRoot = n.sawRoot = !1, n.tag = n.error = null, n.strict = !!e, n.noscript = !(!e && !n.opt.noscript), n.state = N.BEGIN, n.strictEntities = n.opt.strictEntities, n.ENTITIES = n.strictEntities ? Object.create(T.XML_ENTITIES) : Object.create(T.ENTITIES), n.attribList = [], n.opt.xmlns && (n.ns = Object.create(ae)), n.trackPosition = !1 !== n.opt.position, n.trackPosition && (n.position = n.line = n.column = 0), ge(n, "onready");
		}
		T.EVENTS = [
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
		}), D.prototype = {
			end: function() {
				F(this);
			},
			write: function(e) {
				var t = this;
				if (this.error) throw this.error;
				if (t.closed) return ye(t, "Cannot write after close. Assign an onready handler.");
				if (e === null) return F(t);
				typeof e == "object" && (e = e.toString());
				for (var n, r, i = 0, a = ""; a = Ee(e, i++), t.c = a;) switch (t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++), t.state) {
					case N.BEGIN:
						if (t.state = N.BEGIN_WHITESPACE, a === "﻿") continue;
						Te(t, a);
						continue;
					case N.BEGIN_WHITESPACE:
						Te(t, a);
						continue;
					case N.TEXT:
						if (t.sawRoot && !t.closedRoot) {
							for (var o = i - 1; a && a !== "<" && a !== "&";) (a = Ee(e, i++)) && t.trackPosition && (t.position++, a === "\n" ? (t.line++, t.column = 0) : t.column++);
							t.textNode += e.substring(o, i - 1);
						}
						a !== "<" || t.sawRoot && t.closedRoot && !t.strict ? (ue(a) || t.sawRoot && !t.closedRoot || I(t, "Text data outside of root node."), a === "&" ? t.state = N.TEXT_ENTITY : t.textNode += a) : (t.state = N.OPEN_WAKA, t.startTagPosition = t.position);
						continue;
					case N.SCRIPT:
						a === "<" ? t.state = N.SCRIPT_ENDING : t.script += a;
						continue;
					case N.SCRIPT_ENDING:
						a === "/" ? t.state = N.CLOSE_TAG : (t.script += "<" + a, t.state = N.SCRIPT);
						continue;
					case N.OPEN_WAKA:
						a === "!" ? (t.state = N.SGML_DECL, t.sgmlDecl = "") : ue(a) || (fe(oe, a) ? (t.state = N.OPEN_TAG, t.tagName = a) : a === "/" ? (t.state = N.CLOSE_TAG, t.tagName = "") : a === "?" ? (t.state = N.PROC_INST, t.procInstName = t.procInstBody = "") : (I(t, "Unencoded <"), t.startTagPosition + 1 < t.position && (o = t.position - t.startTagPosition, a = Array(o).join(" ") + a), t.textNode += "<" + a, t.state = N.TEXT));
						continue;
					case N.SGML_DECL:
						(t.sgmlDecl + a).toUpperCase() === re ? (P(t, "onopencdata"), t.state = N.CDATA, t.sgmlDecl = "", t.cdata = "") : t.sgmlDecl + a === "--" ? (t.state = N.COMMENT, t.comment = "", t.sgmlDecl = "") : (t.sgmlDecl + a).toUpperCase() === j ? (t.state = N.DOCTYPE, (t.doctype || t.sawRoot) && I(t, "Inappropriately located doctype declaration"), t.doctype = "", t.sgmlDecl = "") : a === ">" ? (P(t, "onsgmldeclaration", t.sgmlDecl), t.sgmlDecl = "", t.state = N.TEXT) : (de(a) && (t.state = N.SGML_DECL_QUOTED), t.sgmlDecl += a);
						continue;
					case N.SGML_DECL_QUOTED:
						a === t.q && (t.state = N.SGML_DECL, t.q = ""), t.sgmlDecl += a;
						continue;
					case N.DOCTYPE:
						a === ">" ? (t.state = N.TEXT, P(t, "ondoctype", t.doctype), t.doctype = !0) : (t.doctype += a, a === "[" ? t.state = N.DOCTYPE_DTD : de(a) && (t.state = N.DOCTYPE_QUOTED, t.q = a));
						continue;
					case N.DOCTYPE_QUOTED:
						t.doctype += a, a === t.q && (t.q = "", t.state = N.DOCTYPE);
						continue;
					case N.DOCTYPE_DTD:
						t.doctype += a, a === "]" ? t.state = N.DOCTYPE : de(a) && (t.state = N.DOCTYPE_DTD_QUOTED, t.q = a);
						continue;
					case N.DOCTYPE_DTD_QUOTED:
						t.doctype += a, a === t.q && (t.state = N.DOCTYPE_DTD, t.q = "");
						continue;
					case N.COMMENT:
						a === "-" ? t.state = N.COMMENT_ENDING : t.comment += a;
						continue;
					case N.COMMENT_ENDING:
						a === "-" ? (t.state = N.COMMENT_ENDED, t.comment = ve(t.opt, t.comment), t.comment && P(t, "oncomment", t.comment), t.comment = "") : (t.comment += "-" + a, t.state = N.COMMENT);
						continue;
					case N.COMMENT_ENDED:
						a === ">" ? t.state = N.TEXT : (I(t, "Malformed comment"), t.comment += "--" + a, t.state = N.COMMENT);
						continue;
					case N.CDATA:
						a === "]" ? t.state = N.CDATA_ENDING : t.cdata += a;
						continue;
					case N.CDATA_ENDING:
						a === "]" ? t.state = N.CDATA_ENDING_2 : (t.cdata += "]" + a, t.state = N.CDATA);
						continue;
					case N.CDATA_ENDING_2:
						a === ">" ? (t.cdata && P(t, "oncdata", t.cdata), P(t, "onclosecdata"), t.cdata = "", t.state = N.TEXT) : a === "]" ? t.cdata += "]" : (t.cdata += "]]" + a, t.state = N.CDATA);
						continue;
					case N.PROC_INST:
						a === "?" ? t.state = N.PROC_INST_ENDING : ue(a) ? t.state = N.PROC_INST_BODY : t.procInstName += a;
						continue;
					case N.PROC_INST_BODY:
						if (!t.procInstBody && ue(a)) continue;
						a === "?" ? t.state = N.PROC_INST_ENDING : t.procInstBody += a;
						continue;
					case N.PROC_INST_ENDING:
						a === ">" ? (P(t, "onprocessinginstruction", {
							name: t.procInstName,
							body: t.procInstBody
						}), t.procInstName = t.procInstBody = "", t.state = N.TEXT) : (t.procInstBody += "?" + a, t.state = N.PROC_INST_BODY);
						continue;
					case N.OPEN_TAG:
						fe(se, a) ? t.tagName += a : (function(e) {
							e.strict || (e.tagName = e.tagName[e.looseCase]());
							var t = e.tags[e.tags.length - 1] || e, n = e.tag = {
								name: e.tagName,
								attributes: {}
							};
							e.opt.xmlns && (n.ns = t.ns), e.attribList.length = 0, P(e, "onopentagstart", n);
						}(t), a === ">" ? Se(t) : a === "/" ? t.state = N.OPEN_TAG_SLASH : (ue(a) || I(t, "Invalid character in tag name"), t.state = N.ATTRIB));
						continue;
					case N.OPEN_TAG_SLASH:
						a === ">" ? (Se(t, !0), Ce(t)) : (I(t, "Forward-slash in opening tag not followed by >"), t.state = N.ATTRIB);
						continue;
					case N.ATTRIB:
						if (ue(a)) continue;
						a === ">" ? Se(t) : a === "/" ? t.state = N.OPEN_TAG_SLASH : fe(oe, a) ? (t.attribName = a, t.attribValue = "", t.state = N.ATTRIB_NAME) : I(t, "Invalid attribute name");
						continue;
					case N.ATTRIB_NAME:
						a === "=" ? t.state = N.ATTRIB_VALUE : a === ">" ? (I(t, "Attribute without value"), t.attribValue = t.attribName, xe(t), Se(t)) : ue(a) ? t.state = N.ATTRIB_NAME_SAW_WHITE : fe(se, a) ? t.attribName += a : I(t, "Invalid attribute name");
						continue;
					case N.ATTRIB_NAME_SAW_WHITE:
						if (a === "=") t.state = N.ATTRIB_VALUE;
						else {
							if (ue(a)) continue;
							I(t, "Attribute without value"), t.tag.attributes[t.attribName] = "", t.attribValue = "", P(t, "onattribute", {
								name: t.attribName,
								value: ""
							}), t.attribName = "", a === ">" ? Se(t) : fe(oe, a) ? (t.attribName = a, t.state = N.ATTRIB_NAME) : (I(t, "Invalid attribute name"), t.state = N.ATTRIB);
						}
						continue;
					case N.ATTRIB_VALUE:
						if (ue(a)) continue;
						de(a) ? (t.q = a, t.state = N.ATTRIB_VALUE_QUOTED) : (I(t, "Unquoted attribute value"), t.state = N.ATTRIB_VALUE_UNQUOTED, t.attribValue = a);
						continue;
					case N.ATTRIB_VALUE_QUOTED:
						if (a !== t.q) {
							a === "&" ? t.state = N.ATTRIB_VALUE_ENTITY_Q : t.attribValue += a;
							continue;
						}
						xe(t), t.q = "", t.state = N.ATTRIB_VALUE_CLOSED;
						continue;
					case N.ATTRIB_VALUE_CLOSED:
						ue(a) ? t.state = N.ATTRIB : a === ">" ? Se(t) : a === "/" ? t.state = N.OPEN_TAG_SLASH : fe(oe, a) ? (I(t, "No whitespace between attributes"), t.attribName = a, t.attribValue = "", t.state = N.ATTRIB_NAME) : I(t, "Invalid attribute name");
						continue;
					case N.ATTRIB_VALUE_UNQUOTED:
						if (!function(e) {
							return e === ">" || ue(e);
						}(a)) {
							a === "&" ? t.state = N.ATTRIB_VALUE_ENTITY_U : t.attribValue += a;
							continue;
						}
						xe(t), a === ">" ? Se(t) : t.state = N.ATTRIB;
						continue;
					case N.CLOSE_TAG:
						if (t.tagName) a === ">" ? Ce(t) : fe(se, a) ? t.tagName += a : t.script ? (t.script += "</" + t.tagName, t.tagName = "", t.state = N.SCRIPT) : (ue(a) || I(t, "Invalid tagname in closing tag"), t.state = N.CLOSE_TAG_SAW_WHITE);
						else {
							if (ue(a)) continue;
							(function(e, t) {
								return !fe(e, t);
							})(oe, a) ? t.script ? (t.script += "</" + a, t.state = N.SCRIPT) : I(t, "Invalid tagname in closing tag.") : t.tagName = a;
						}
						continue;
					case N.CLOSE_TAG_SAW_WHITE:
						if (ue(a)) continue;
						a === ">" ? Ce(t) : I(t, "Invalid characters in closing tag");
						continue;
					case N.TEXT_ENTITY:
					case N.ATTRIB_VALUE_ENTITY_Q:
					case N.ATTRIB_VALUE_ENTITY_U:
						switch (t.state) {
							case N.TEXT_ENTITY:
								n = N.TEXT, r = "textNode";
								break;
							case N.ATTRIB_VALUE_ENTITY_Q:
								n = N.ATTRIB_VALUE_QUOTED, r = "attribValue";
								break;
							case N.ATTRIB_VALUE_ENTITY_U: n = N.ATTRIB_VALUE_UNQUOTED, r = "attribValue";
						}
						var s;
						a === ";" ? t.opt.unparsedEntities ? (s = we(t), t.entity = "", t.state = n, t.write(s)) : (t[r] += we(t), t.entity = "", t.state = n) : fe(t.entity.length ? le : ce, a) ? t.entity += a : (I(t, "Invalid character in entity name"), t[r] += "&" + t.entity + a, t.entity = "", t.state = n);
						continue;
					default: throw Error(t, "Unknown state: " + t.state);
				}
				return t.position >= t.bufferCheckPosition && function(e) {
					for (var t = Math.max(T.MAX_BUFFER_LENGTH, 10), n = 0, r = 0, i = E.length; r < i; r++) {
						var a = e[E[r]].length;
						if (t < a) switch (E[r]) {
							case "textNode":
								_e(e);
								break;
							case "cdata":
								P(e, "oncdata", e.cdata), e.cdata = "";
								break;
							case "script":
								P(e, "onscript", e.script), e.script = "";
								break;
							default: ye(e, "Max buffer length exceeded: " + E[r]);
						}
						n = Math.max(n, a);
					}
					e.bufferCheckPosition = T.MAX_BUFFER_LENGTH - n + e.position;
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
				_e(e = this), e.cdata !== "" && (P(e, "oncdata", e.cdata), e.cdata = ""), e.script !== "" && (P(e, "onscript", e.script), e.script = "");
			}
		};
		try {
			O = m.Stream;
		} catch {
			O = function() {};
		}
		var O = O || function() {}, k = T.EVENTS.filter(function(e) {
			return e !== "error" && e !== "end";
		});
		function A(e, t) {
			if (!(this instanceof A)) return new A(e, t);
			O.apply(this), this._parser = new D(e, t), this.writable = !0, this.readable = !0;
			var n = this;
			this._parser.onend = function() {
				n.emit("end");
			}, this._parser.onerror = function(e) {
				n.emit("error", e), n._parser.error = null;
			}, this._decoder = null, k.forEach(function(e) {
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
		(A.prototype = Object.create(O.prototype, { constructor: { value: A } })).write = function(e) {
			var t;
			return typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(e) && (this._decoder ||= (t = ne.StringDecoder, new t("utf8")), e = this._decoder.write(e)), this._parser.write(e.toString()), this.emit("data", e), !0;
		}, A.prototype.end = function(e) {
			return e && e.length && this.write(e), this._parser.end(), !0;
		}, A.prototype.on = function(e, t) {
			var n = this;
			return n._parser["on" + e] || k.indexOf(e) === -1 || (n._parser["on" + e] = function() {
				var t = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
				t.splice(0, 0, e), n.emit.apply(n, t);
			}), O.prototype.on.call(n, e, t);
		};
		var re = "[CDATA[", j = "DOCTYPE", M = "http://www.w3.org/XML/1998/namespace", ie = "http://www.w3.org/2000/xmlns/", ae = {
			xml: M,
			xmlns: ie
		}, oe = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, se = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, ce = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, le = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
		function ue(e) {
			return e === " " || e === "\n" || e === "\r" || e === "	";
		}
		function de(e) {
			return e === "\"" || e === "'";
		}
		function fe(e, t) {
			return e.test(t);
		}
		var pe, me, he, N = 0;
		for (pe in T.STATE = {
			BEGIN: N++,
			BEGIN_WHITESPACE: N++,
			TEXT: N++,
			TEXT_ENTITY: N++,
			OPEN_WAKA: N++,
			SGML_DECL: N++,
			SGML_DECL_QUOTED: N++,
			DOCTYPE: N++,
			DOCTYPE_QUOTED: N++,
			DOCTYPE_DTD: N++,
			DOCTYPE_DTD_QUOTED: N++,
			COMMENT_STARTING: N++,
			COMMENT: N++,
			COMMENT_ENDING: N++,
			COMMENT_ENDED: N++,
			CDATA: N++,
			CDATA_ENDING: N++,
			CDATA_ENDING_2: N++,
			PROC_INST: N++,
			PROC_INST_BODY: N++,
			PROC_INST_ENDING: N++,
			OPEN_TAG: N++,
			OPEN_TAG_SLASH: N++,
			ATTRIB: N++,
			ATTRIB_NAME: N++,
			ATTRIB_NAME_SAW_WHITE: N++,
			ATTRIB_VALUE: N++,
			ATTRIB_VALUE_QUOTED: N++,
			ATTRIB_VALUE_CLOSED: N++,
			ATTRIB_VALUE_UNQUOTED: N++,
			ATTRIB_VALUE_ENTITY_Q: N++,
			ATTRIB_VALUE_ENTITY_U: N++,
			CLOSE_TAG: N++,
			CLOSE_TAG_SAW_WHITE: N++,
			SCRIPT: N++,
			SCRIPT_ENDING: N++
		}, T.XML_ENTITIES = {
			amp: "&",
			gt: ">",
			lt: "<",
			quot: "\"",
			apos: "'"
		}, T.ENTITIES = {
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
		}, Object.keys(T.ENTITIES).forEach(function(e) {
			var t = T.ENTITIES[e], t = typeof t == "number" ? String.fromCharCode(t) : t;
			T.ENTITIES[e] = t;
		}), T.STATE) T.STATE[T.STATE[pe]] = pe;
		function ge(e, t, n) {
			e[t] && e[t](n);
		}
		function P(e, t, n) {
			e.textNode && _e(e), ge(e, t, n);
		}
		function _e(e) {
			e.textNode = ve(e.opt, e.textNode), e.textNode && ge(e, "ontext", e.textNode), e.textNode = "";
		}
		function ve(e, t) {
			return e.trim && (t = t.trim()), t = e.normalize ? t.replace(/\s+/g, " ") : t;
		}
		function ye(e, t) {
			return _e(e), e.trackPosition && (t += "\nLine: " + e.line + "\nColumn: " + e.column + "\nChar: " + e.c), t = Error(t), e.error = t, ge(e, "onerror", t), e;
		}
		function F(e) {
			return e.sawRoot && !e.closedRoot && I(e, "Unclosed root tag"), e.state !== N.BEGIN && e.state !== N.BEGIN_WHITESPACE && e.state !== N.TEXT && ye(e, "Unexpected end"), _e(e), e.c = "", e.closed = !0, ge(e, "onend"), D.call(e, e.strict, e.opt), e;
		}
		function I(e, t) {
			if (typeof e != "object" || !(e instanceof D)) throw Error("bad call to strictFail");
			e.strict && ye(e, t);
		}
		function be(e, t) {
			var n = e.indexOf(":") < 0 ? ["", e] : e.split(":"), r = n[0], n = n[1];
			return t && e === "xmlns" && (r = "xmlns", n = ""), {
				prefix: r,
				local: n
			};
		}
		function xe(e) {
			var t, n, r;
			e.strict || (e.attribName = e.attribName[e.looseCase]()), e.attribList.indexOf(e.attribName) !== -1 || e.tag.attributes.hasOwnProperty(e.attribName) || (e.opt.xmlns ? (n = (t = be(e.attribName, !0)).prefix, t = t.local, n === "xmlns" && (t === "xml" && e.attribValue !== M ? I(e, "xml: prefix must be bound to " + M + "\nActual: " + e.attribValue) : t === "xmlns" && e.attribValue !== ie ? I(e, "xmlns: prefix must be bound to " + ie + "\nActual: " + e.attribValue) : (n = e.tag, r = e.tags[e.tags.length - 1] || e, n.ns === r.ns && (n.ns = Object.create(r.ns)), n.ns[t] = e.attribValue)), e.attribList.push([e.attribName, e.attribValue])) : (e.tag.attributes[e.attribName] = e.attribValue, P(e, "onattribute", {
				name: e.attribName,
				value: e.attribValue
			}))), e.attribName = e.attribValue = "";
		}
		function Se(e, t) {
			if (e.opt.xmlns) {
				var n = e.tag, r = be(e.tagName), r = (n.prefix = r.prefix, n.local = r.local, n.uri = n.ns[r.prefix] || "", n.prefix && !n.uri && (I(e, "Unbound namespace prefix: " + JSON.stringify(e.tagName)), n.uri = r.prefix), e.tags[e.tags.length - 1] || e);
				n.ns && r.ns !== n.ns && Object.keys(n.ns).forEach(function(t) {
					P(e, "onopennamespace", {
						prefix: t,
						uri: n.ns[t]
					});
				});
				for (var i = 0, a = e.attribList.length; i < a; i++) {
					var o = e.attribList[i], s = o[0], o = o[1], c = be(s, !0), l = c.prefix, c = c.local, u = l !== "" && n.ns[l] || "", o = {
						name: s,
						value: o,
						prefix: l,
						local: c,
						uri: u
					};
					l && l !== "xmlns" && !u && (I(e, "Unbound namespace prefix: " + JSON.stringify(l)), o.uri = l), e.tag.attributes[s] = o, P(e, "onattribute", o);
				}
				e.attribList.length = 0;
			}
			e.tag.isSelfClosing = !!t, e.sawRoot = !0, e.tags.push(e.tag), P(e, "onopentag", e.tag), t || (e.state = e.noscript || e.tagName.toLowerCase() !== "script" ? N.TEXT : N.SCRIPT, e.tag = null, e.tagName = ""), e.attribName = e.attribValue = "", e.attribList.length = 0;
		}
		function Ce(e) {
			if (e.tagName) {
				if (e.script) {
					if (e.tagName !== "script") return e.script += "</" + e.tagName + ">", e.tagName = "", void (e.state = N.SCRIPT);
					P(e, "onscript", e.script), e.script = "";
				}
				for (var t = e.tags.length, n = e.tagName, r = n = e.strict ? n : n[e.looseCase](); t-- && e.tags[t].name !== r;) I(e, "Unexpected close tag");
				if (t < 0) I(e, "Unmatched closing tag: " + e.tagName), e.textNode += "</" + e.tagName + ">";
				else {
					e.tagName = n;
					for (var i = e.tags.length; i-- > t;) {
						var a, o = e.tag = e.tags.pop();
						for (a in e.tagName = e.tag.name, P(e, "onclosetag", e.tagName), o.ns) o.ns[a];
						var s = e.tags[e.tags.length - 1] || e;
						e.opt.xmlns && o.ns !== s.ns && Object.keys(o.ns).forEach(function(t) {
							var n = o.ns[t];
							P(e, "onclosenamespace", {
								prefix: t,
								uri: n
							});
						});
					}
					t === 0 && (e.closedRoot = !0), e.tagName = e.attribValue = e.attribName = "", e.attribList.length = 0;
				}
			} else I(e, "Weird empty close tag."), e.textNode += "</>";
			e.state = N.TEXT;
		}
		function we(e) {
			var t, n = e.entity, r = n.toLowerCase(), i = "";
			return e.ENTITIES[n] || e.ENTITIES[r] || ((n = r).charAt(0) === "#" && (i = n.charAt(1) === "x" ? (n = n.slice(2), (t = parseInt(n, 16)).toString(16)) : (n = n.slice(1), (t = parseInt(n, 10)).toString(10))), n = n.replace(/^0+/, ""), isNaN(t) || i.toLowerCase() !== n ? (I(e, "Invalid character entity"), "&" + e.entity + ";") : String.fromCodePoint(t));
		}
		function Te(e, t) {
			t === "<" ? (e.state = N.OPEN_WAKA, e.startTagPosition = e.position) : ue(t) || (I(e, "Non-whitespace before first tag."), e.textNode = t, e.state = N.TEXT);
		}
		function Ee(e, t) {
			var n = "";
			return n = t < e.length ? e.charAt(t) : n;
		}
		function De() {
			var e = [], t = -1, n = arguments.length;
			if (!n) return "";
			for (var r = ""; ++t < n;) {
				var i = Number(arguments[t]);
				if (!isFinite(i) || i < 0 || 1114111 < i || he(i) !== i) throw RangeError("Invalid code point: " + i);
				i <= 65535 ? e.push(i) : e.push(55296 + ((i -= 65536) >> 10), i % 1024 + 56320), (t + 1 === n || 16384 < e.length) && (r += me.apply(null, e), e.length = 0);
			}
			return r;
		}
		N = T.STATE, String.fromCodePoint || (me = String.fromCharCode, he = Math.floor, Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
			value: De,
			configurable: !0,
			writable: !0
		}) : String.fromCodePoint = De);
		var L, R, m = function(e) {
			return Array.isArray ? Array.isArray(e) : Object.prototype.toString.call(e) === "[object Array]";
		}, Oe = m, ke = {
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
				"alwaysArray" in e && (typeof e.alwaysArray == "boolean" || Oe(e.alwaysArray)) || (e.alwaysArray = !1);
			},
			ensureKeyExists: function(e, t) {
				e + "Key" in t && typeof t[e + "Key"] == "string" || (t[e + "Key"] = t.compact ? "_" + e : e);
			},
			checkFnExists: function(e, t) {
				return e + "Fn" in t;
			}
		}, Ae = _, z = ke, je = m;
		function Me(e) {
			var t, n = Number(e);
			return isNaN(n) ? (t = e.toLowerCase()) === "true" || t !== "false" && e : n;
		}
		function Ne(e, t) {
			var n, r;
			if (L.compact) {
				if (!R[L[e + "Key"]] && (je(L.alwaysArray) ? L.alwaysArray.indexOf(L[e + "Key"]) !== -1 : L.alwaysArray) && (R[L[e + "Key"]] = []), R[L[e + "Key"]] && !je(R[L[e + "Key"]]) && (R[L[e + "Key"]] = [R[L[e + "Key"]]]), e + "Fn" in L && typeof t == "string" && (t = L[e + "Fn"](t, R)), e === "instruction" && ("instructionFn" in L || "instructionNameFn" in L)) for (n in t) t.hasOwnProperty(n) && ("instructionFn" in L ? t[n] = L.instructionFn(t[n], n, R) : (r = t[n], delete t[n], t[L.instructionNameFn(n, r, R)] = r));
				je(R[L[e + "Key"]]) ? R[L[e + "Key"]].push(t) : R[L[e + "Key"]] = t;
			} else {
				R[L.elementsKey] || (R[L.elementsKey] = []);
				var i = {};
				if ((i[L.typeKey] = e) === "instruction") {
					for (n in t) if (t.hasOwnProperty(n)) break;
					i[L.nameKey] = "instructionNameFn" in L ? L.instructionNameFn(n, t, R) : n, L.instructionHasAttributes ? (i[L.attributesKey] = t[n][L.attributesKey], "instructionFn" in L && (i[L.attributesKey] = L.instructionFn(i[L.attributesKey], n, R))) : ("instructionFn" in L && (t[n] = L.instructionFn(t[n], n, R)), i[L.instructionKey] = t[n]);
				} else e + "Fn" in L && (t = L[e + "Fn"](t, R)), i[L[e + "Key"]] = t;
				L.addParent && (i[L.parentKey] = R), R[L.elementsKey].push(i);
			}
		}
		function B(e) {
			var t, n;
			if ("attributesFn" in L && (e &&= L.attributesFn(e, R)), (L.trim || "attributeValueFn" in L || "attributeNameFn" in L || L.nativeTypeAttributes) && e) for (t in e) e.hasOwnProperty(t) && (L.trim && (e[t] = e[t].trim()), L.nativeTypeAttributes && (e[t] = Me(e[t])), "attributeValueFn" in L && (e[t] = L.attributeValueFn(e[t], t, R)), "attributeNameFn" in L) && (n = e[t], delete e[t], e[L.attributeNameFn(t, e[t], R)] = n);
			return e;
		}
		function V(e) {
			var t, n = {};
			if (e.body && (e.name.toLowerCase() === "xml" || L.instructionHasAttributes)) {
				for (var r, i = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\w+))\s*/g; (r = i.exec(e.body)) !== null;) n[r[1]] = r[2] || r[3] || r[4];
				n = B(n);
			}
			e.name.toLowerCase() === "xml" ? L.ignoreDeclaration || (R[L.declarationKey] = {}, Object.keys(n).length && (R[L.declarationKey][L.attributesKey] = n), L.addParent && (R[L.declarationKey][L.parentKey] = R)) : L.ignoreInstruction || (L.trim && (e.body = e.body.trim()), t = {}, L.instructionHasAttributes && Object.keys(n).length ? (t[e.name] = {}, t[e.name][L.attributesKey] = n) : t[e.name] = e.body, Ne("instruction", t));
		}
		function Pe(e, t) {
			if (typeof e == "object" && (t = e.attributes, e = e.name), t = B(t), "elementNameFn" in L && (e = L.elementNameFn(e, R)), L.compact) {
				var n, r = {};
				if (!L.ignoreAttributes && t && Object.keys(t).length) for (n in r[L.attributesKey] = {}, t) t.hasOwnProperty(n) && (r[L.attributesKey][n] = t[n]);
				e in R || (je(L.alwaysArray) ? L.alwaysArray.indexOf(e) === -1 : !L.alwaysArray) || (R[e] = []), R[e] && !je(R[e]) && (R[e] = [R[e]]), je(R[e]) ? R[e].push(r) : R[e] = r;
			} else R[L.elementsKey] || (R[L.elementsKey] = []), (r = {})[L.typeKey] = "element", r[L.nameKey] = e, !L.ignoreAttributes && t && Object.keys(t).length && (r[L.attributesKey] = t), L.alwaysChildren && (r[L.elementsKey] = []), R[L.elementsKey].push(r);
			r[L.parentKey] = R, R = r;
		}
		function Fe(e) {
			L.ignoreText || (e.trim() || L.captureSpacesBetweenElements) && (L.trim && (e = e.trim()), L.nativeType && (e = Me(e)), Ne("text", e = L.sanitize ? e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : e));
		}
		function Ie(e) {
			L.ignoreComment || Ne("comment", e = L.trim ? e.trim() : e);
		}
		function Le(e) {
			var t = R[L.parentKey];
			L.addParent || delete R[L.parentKey], R = t;
		}
		function Re(e) {
			L.ignoreCdata || Ne("cdata", e = L.trim ? e.trim() : e);
		}
		function ze(e) {
			L.ignoreDoctype || (e = e.replace(/^ /, ""), Ne("doctype", e = L.trim ? e.trim() : e));
		}
		function Be(e) {
			e.note = e;
		}
		function Ve(e, t) {
			var n = Ae.parser(!0, {}), r = {};
			return R = r, L = z.copyOptions(t), z.ensureFlagExists("ignoreDeclaration", L), z.ensureFlagExists("ignoreInstruction", L), z.ensureFlagExists("ignoreAttributes", L), z.ensureFlagExists("ignoreText", L), z.ensureFlagExists("ignoreComment", L), z.ensureFlagExists("ignoreCdata", L), z.ensureFlagExists("ignoreDoctype", L), z.ensureFlagExists("compact", L), z.ensureFlagExists("alwaysChildren", L), z.ensureFlagExists("addParent", L), z.ensureFlagExists("trim", L), z.ensureFlagExists("nativeType", L), z.ensureFlagExists("nativeTypeAttributes", L), z.ensureFlagExists("sanitize", L), z.ensureFlagExists("instructionHasAttributes", L), z.ensureFlagExists("captureSpacesBetweenElements", L), z.ensureAlwaysArrayExists(L), z.ensureKeyExists("declaration", L), z.ensureKeyExists("instruction", L), z.ensureKeyExists("attributes", L), z.ensureKeyExists("text", L), z.ensureKeyExists("comment", L), z.ensureKeyExists("cdata", L), z.ensureKeyExists("doctype", L), z.ensureKeyExists("type", L), z.ensureKeyExists("name", L), z.ensureKeyExists("elements", L), z.ensureKeyExists("parent", L), z.checkFnExists("doctype", L), z.checkFnExists("instruction", L), z.checkFnExists("cdata", L), z.checkFnExists("comment", L), z.checkFnExists("text", L), z.checkFnExists("instructionName", L), z.checkFnExists("elementName", L), z.checkFnExists("attributeName", L), z.checkFnExists("attributeValue", L), z.checkFnExists("attributes", L), n.opt = { strictEntities: !0 }, n.onopentag = Pe, n.ontext = Fe, n.oncomment = Ie, n.onclosetag = Le, n.onerror = Be, n.oncdata = Re, n.ondoctype = ze, n.onprocessinginstruction = V, n.write(e).close(), r[L.elementsKey] && (t = r[L.elementsKey], delete r[L.elementsKey], r[L.elementsKey] = t, delete r.text), r;
		}
		var He = ke, Ue = Ve, H, We, U = ke, W = m;
		function G(e, t, n) {
			return (!n && e.spaces ? "\n" : "") + Array(t + 1).join(e.spaces);
		}
		function K(e, t, n) {
			if (t.ignoreAttributes) return "";
			var r, i, a, o, s = [];
			for (r in e = "attributesFn" in t ? t.attributesFn(e, We, H) : e) e.hasOwnProperty(r) && e[r] !== null && e[r] !== void 0 && (o = t.noQuotesForNativeAttributes && typeof e[r] != "string" ? "" : "\"", i = (i = "" + e[r]).replace(/"/g, "&quot;"), a = "attributeNameFn" in t ? t.attributeNameFn(r, i, We, H) : r, s.push(t.spaces && t.indentAttributes ? G(t, n + 1, !1) : " "), s.push(a + "=" + o + ("attributeValueFn" in t ? t.attributeValueFn(i, r, We, H) : i) + o));
			return e && Object.keys(e).length && t.spaces && t.indentAttributes && s.push(G(t, n, !1)), s.join("");
		}
		function q(e, t, n) {
			return H = e, We = "xml", t.ignoreDeclaration ? "" : "<?xml" + K(e[t.attributesKey], t, n) + "?>";
		}
		function Ge(e, t, n) {
			if (t.ignoreInstruction) return "";
			for (var r in e) if (e.hasOwnProperty(r)) break;
			var i = "instructionNameFn" in t ? t.instructionNameFn(r, e[r], We, H) : r;
			return typeof e[r] == "object" ? "<?" + (We = i) + K((H = e)[r][t.attributesKey], t, n) + "?>" : (n = e[r] || "", "<?" + i + ((n = "instructionFn" in t ? t.instructionFn(n, r, We, H) : n) ? " " + n : "") + "?>");
		}
		function Ke(e, t) {
			return t.ignoreComment ? "" : "<!--" + ("commentFn" in t ? t.commentFn(e, We, H) : e) + "-->";
		}
		function qe(e, t) {
			return t.ignoreCdata ? "" : "<![CDATA[" + ("cdataFn" in t ? t.cdataFn(e, We, H) : e.replace("]]>", "]]]]><![CDATA[>")) + "]]>";
		}
		function Je(e, t) {
			return t.ignoreDoctype ? "" : "<!DOCTYPE " + ("doctypeFn" in t ? t.doctypeFn(e, We, H) : e) + ">";
		}
		function Ye(e, t) {
			return t.ignoreText ? "" : (e = (e = (e = "" + e).replace(/&amp;/g, "&")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "textFn" in t ? t.textFn(e, We, H) : e);
		}
		function Xe(e, t, n) {
			We = (H = e).name;
			var r = [], i = "elementNameFn" in t ? t.elementNameFn(e.name, e) : e.name, a = (r.push("<" + i), e[t.attributesKey] && r.push(K(e[t.attributesKey], t, n)), e[t.elementsKey] && e[t.elementsKey].length || e[t.attributesKey] && e[t.attributesKey]["xml:space"] === "preserve");
			return (a ||= "fullTagEmptyElementFn" in t ? t.fullTagEmptyElementFn(e.name, e) : t.fullTagEmptyElement) ? (r.push(">"), e[t.elementsKey] && e[t.elementsKey].length && (r.push(Ze(e[t.elementsKey], t, n + 1)), We = (H = e).name), r.push(t.spaces && function(e, t) {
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
		function Ze(e, t, n, r) {
			return e.reduce(function(e, i) {
				var a = G(t, n, r && !e);
				switch (i.type) {
					case "element": return e + a + Xe(i, t, n);
					case "comment": return e + a + Ke(i[t.commentKey], t);
					case "doctype": return e + a + Je(i[t.doctypeKey], t);
					case "cdata": return e + (t.indentCdata ? a : "") + qe(i[t.cdataKey], t);
					case "text": return e + (t.indentText ? a : "") + Ye(i[t.textKey], t);
					case "instruction":
						var o = {};
						return o[i[t.nameKey]] = i[t.attributesKey] ? i : i[t.instructionKey], e + (t.indentInstruction ? a : "") + Ge(o, t, n);
				}
			}, "");
		}
		function Qe(e, t, n) {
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
		function $e(e, t, n, r) {
			var i, a, o, s = [];
			for (a in e) if (e.hasOwnProperty(a)) for (o = W(e[a]) ? e[a] : [e[a]], i = 0; i < o.length; ++i) {
				switch (a) {
					case t.declarationKey:
						s.push(q(o[i], t, n));
						break;
					case t.instructionKey:
						s.push((t.indentInstruction ? G(t, n, r) : "") + Ge(o[i], t, n));
						break;
					case t.attributesKey:
					case t.parentKey: break;
					case t.textKey:
						s.push((t.indentText ? G(t, n, r) : "") + Ye(o[i], t));
						break;
					case t.cdataKey:
						s.push((t.indentCdata ? G(t, n, r) : "") + qe(o[i], t));
						break;
					case t.doctypeKey:
						s.push(G(t, n, r) + Je(o[i], t));
						break;
					case t.commentKey:
						s.push(G(t, n, r) + Ke(o[i], t));
						break;
					default: s.push(G(t, n, r) + function(e, t, n, r, i) {
						H = e, We = t;
						var a = "elementNameFn" in n ? n.elementNameFn(t, e) : t;
						if (e == null || e === "") return "fullTagEmptyElementFn" in n && n.fullTagEmptyElementFn(t, e) || n.fullTagEmptyElement ? "<" + a + "></" + a + ">" : "<" + a + "/>";
						var o = [];
						if (t) {
							if (o.push("<" + a), typeof e != "object") return o.push(">" + Ye(e, n) + "</" + a + ">"), o.join("");
							e[n.attributesKey] && o.push(K(e[n.attributesKey], n, r));
							var s = Qe(e, n, !0) || e[n.attributesKey] && e[n.attributesKey]["xml:space"] === "preserve";
							if (!(s ||= "fullTagEmptyElementFn" in n ? n.fullTagEmptyElementFn(t, e) : n.fullTagEmptyElement)) return o.push("/>"), o.join("");
							o.push(">");
						}
						return o.push($e(e, n, r + 1, !1)), H = e, (We = t) && o.push((i ? G(n, r, !1) : "") + "</" + a + ">"), o.join("");
					}(o[i], a, t, n, Qe(o[i], t)));
				}
				r &&= !s.length;
			}
			return s.join("");
		}
		function et(e, t) {
			n = t, n = U.copyOptions(n), U.ensureFlagExists("ignoreDeclaration", n), U.ensureFlagExists("ignoreInstruction", n), U.ensureFlagExists("ignoreAttributes", n), U.ensureFlagExists("ignoreText", n), U.ensureFlagExists("ignoreComment", n), U.ensureFlagExists("ignoreCdata", n), U.ensureFlagExists("ignoreDoctype", n), U.ensureFlagExists("compact", n), U.ensureFlagExists("indentText", n), U.ensureFlagExists("indentCdata", n), U.ensureFlagExists("indentAttributes", n), U.ensureFlagExists("indentInstruction", n), U.ensureFlagExists("fullTagEmptyElement", n), U.ensureFlagExists("noQuotesForNativeAttributes", n), U.ensureSpacesExists(n), typeof n.spaces == "number" && (n.spaces = Array(n.spaces + 1).join(" ")), U.ensureKeyExists("declaration", n), U.ensureKeyExists("instruction", n), U.ensureKeyExists("attributes", n), U.ensureKeyExists("text", n), U.ensureKeyExists("comment", n), U.ensureKeyExists("cdata", n), U.ensureKeyExists("doctype", n), U.ensureKeyExists("type", n), U.ensureKeyExists("name", n), U.ensureKeyExists("elements", n), U.checkFnExists("doctype", n), U.checkFnExists("instruction", n), U.checkFnExists("cdata", n), U.checkFnExists("comment", n), U.checkFnExists("text", n), U.checkFnExists("instructionName", n), U.checkFnExists("elementName", n), U.checkFnExists("attributeName", n), U.checkFnExists("attributeValue", n), U.checkFnExists("attributes", n), U.checkFnExists("fullTagEmptyElement", n);
			var n, r = [];
			return H = e, We = "_root_", (t = n).compact ? r.push($e(e, t, 0, !0)) : (e[t.declarationKey] && r.push(q(e[t.declarationKey], t, 0)), e[t.elementsKey] && e[t.elementsKey].length && r.push(Ze(e[t.elementsKey], t, 0, !r.length))), r.join("");
		}
		var tt, nt = et, rt = l({
			xml2js: Ve,
			xml2json: function(e, t) {
				var n;
				return t = t, t = He.copyOptions(t), He.ensureSpacesExists(t), t = Ue(e, e = t), n = "compact" in e && e.compact ? "_parent" : "parent", ("addParent" in e && e.addParent ? JSON.stringify(t, function(e, t) {
					return e === n ? "_" : t;
				}, e.spaces) : JSON.stringify(t, null, e.spaces)).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
			},
			js2xml: et,
			json2xml: function(e, t) {
				var n = null;
				if (typeof (e = e instanceof Buffer ? e.toString() : e) == "string") try {
					n = JSON.parse(e);
				} catch {
					throw Error("The JSON structure is invalid");
				}
				else n = e;
				return nt(n, t);
			}
		}), it = {
			raster: {},
			vector: {}
		};
		function at(e) {
			return e && (e = rt.xml2js(e), e.elements && 0 < e.elements.length && (e.elements.length !== 1 && console.warn("invalid xml!"), e.elements[0]) && e.elements[0].elements) ? e.elements[0].elements.map(function(e) {
				var t = e.attributes;
				return e.elements && 0 < e.elements.length && (t.options = e.elements.map(function(e) {
					return e.elements[0].text;
				})), t;
			}) : null;
		}
		function ot() {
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
					openOptionsList: at(b.GDALGetMetadataItem(o, "DMD_OPENOPTIONLIST", null)),
					creationOptionList: at(b.GDALGetMetadataItem(o, "DMD_CREATIONOPTIONLIST", null)),
					layerCreationOptionList: at(b.GDALGetMetadataItem(o, "DS_LAYER_CREATIONOPTIONLIST", null)),
					helpUrl: b.GDALGetMetadataItem(o, "DMD_HELPTOPIC", null)
				});
				s.isRaster && (it.raster[s.shortName] = t(t({ index: a }, s), {}, { type: "raster" })), s.isVector && (it.vector[s.shortName] = t(t({ index: a }, s), {}, { type: "vector" }));
			}
		}
		function st(e) {
			var t = b.GDALGetFileList(e);
			if (!t) return [];
			for (var n = [], r = 0; r < 100; r += 1) {
				var i = b.Module.HEAP32[t + 4 * r >> 2];
				if (i === 0) break;
				i = b.Module.UTF8ToString(i), n.push(i);
			}
			return n;
		}
		function ct(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = ee(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALInfoOptionsNew(o.ptr, null)), c = b.GDALInfo(e.pointer, s);
				b.GDALInfoOptionsFree(s), S(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function lt(e) {
			var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [];
			return new Promise(function(n, r) {
				var o = ee(["-json"].concat(a(t))), s = o.config, s = (Object.entries(s).forEach(function(e) {
					var e = i(e, 2), t = e[0], e = e[1];
					b.CPLSetConfigOption(t, e);
				}), b.GDALVectorInfoOptionsNew(o.ptr, null)), c = b.GDALVectorInfo(e.pointer, s);
				b.GDALVectorInfoOptionsFree(s), S(o), 3 <= b.CPLGetLastErrorNo() ? r(x()) : n(JSON.parse(c));
			});
		}
		function ut() {
			!p && typeof importScripts != "function" || b.Module.FS.unmount(C);
		}
		var dt = {
			ogr2ogr: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALVectorTranslateOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-f") + 1), u = "unknown", l = (l !== 0 && (l = t[l], d = it.vector[l]) && (u = l === "MapInfo File" && t.indexOf("FORMAT=MIF") !== -1 ? "mif" : d.extension), n || e.path.split(".", 1)[0]), d = `${te}/${l}.${u}`, c = b.GDALVectorTranslate(d, null, 1, c, s, null), f = st(c);
					b.GDALVectorTranslateOptionsFree(s), S(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${w}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${te}/`, `${w}/`)
							};
						})
					});
				});
			},
			gdal_translate: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALTranslateOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "unknown", c = (c !== 0 && (c = t[c], c = it.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${te}/${c}.${l}`, d = b.GDALTranslate(u, e.pointer, s, null), f = st(d);
					b.GDALTranslateOptionsFree(s), S(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${w}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${te}/`, `${w}/`)
							};
						})
					});
				});
			},
			gdal_rasterize: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALRasterizeOptionsNew(o.ptr, null)), c = t.indexOf("-of") + 1, l = "tif", c = (c !== 0 && (c = t[c], c = it.raster[c]) && (l = c.extension), n || e.path.split(".", 1)[0]), u = `${te}/${c}.${l}`, d = b.GDALRasterize(u, null, e.pointer, s, null), f = st(d);
					b.GDALRasterizeOptionsFree(s), S(o), b.GDALClose(d), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: u,
						real: `${w}/${c}.${l}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${te}/`, `${w}/`)
							};
						})
					});
				});
			},
			gdalwarp: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
				return new Promise(function(r, a) {
					var o = ee(t), s = o.config, s = (Object.entries(s).forEach(function(e) {
						var e = i(e, 2), t = e[0], e = e[1];
						b.CPLSetConfigOption(t, e);
					}), b.GDALWarpAppOptionsNew(o.ptr, null)), c = b.Module._malloc(4), l = (b.Module.setValue(c, e.pointer, "*"), t.indexOf("-of") + 1), u = "unknown", l = (l !== 0 && (l = t[l], l = it.raster[l]) && (u = l.extension), n || e.path.split(".", 1)[0]), d = `${te}/${l}.${u}`, c = b.GDALWarp(d, null, 1, c, s, null), f = st(c);
					b.GDALWarpAppOptionsFree(s), S(o), b.GDALClose(c), 3 <= b.CPLGetLastErrorNo() ? a(x()) : r({
						local: d,
						real: `${w}/${l}.${u}`,
						all: f.map(function(e) {
							return {
								local: e,
								real: e.replace(`${te}/`, `${w}/`)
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
					for (var p = ee(d), m = b.GDALCreateGenImgProjTransformer2(null, null, p.ptr), h = (b.GDALGenImgProjTransform(m, l, e.length, o, s, c, null), [
						Array.from(b.Module.HEAPF64.subarray(o / r.BYTES_PER_ELEMENT, o / r.BYTES_PER_ELEMENT + r.length)),
						Array.from(b.Module.HEAPF64.subarray(s / i.BYTES_PER_ELEMENT, s / i.BYTES_PER_ELEMENT + i.length)),
						Array.from(b.Module.HEAPF64.subarray(c / a.BYTES_PER_ELEMENT, c / a.BYTES_PER_ELEMENT + a.length))
					]), g = [], _ = 0; _ < h[0].length; _ += 1) g.push(u ? [h[0][_], h[1][_]] : [
						h[0][_],
						h[1][_],
						h[2][_]
					]);
					b.Module._free(o), b.Module._free(s), b.Module._free(c), S(p), b.GDALDestroyGenImgProjTransformer(m), n(g);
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
			gdalinfo: ct,
			ogrinfo: lt,
			open: function(e) {
				var t = 1 < arguments.length && arguments[1] !== void 0 ? arguments[1] : [], n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : [], r = e, i = ee(t);
				return Array.isArray(r) || typeof FileList == "function" && r instanceof FileList || (r = [r]), new Promise(function(e, t) {
					var o, s = [], c = [];
					a(r).forEach(function(e) {
						!(typeof e == "string" || e instanceof String) || e.substring(0, C.length + 1) !== `${C}/` && e.substring(0, te.length + 1) !== `${te}/` ? c.push(e) : s.push({
							name: e.substring(e.indexOf("/", 1) + 1),
							internal: !0,
							prefix: e.substring(0, e.indexOf("/", 1))
						});
					}), o = c, new Promise(function(e) {
						var t, n;
						o.length === 0 ? e([]) : p ? (t = [], o.forEach(function(e) {
							var e = e.split("/"), n = e.pop(), e = e.join("/") || ".";
							tt !== e && (tt && ut(), tt = e, b.Module.FS.mount(b.Module.NODEFS, { root: e }, C)), t.push({ name: n });
						}), e(t)) : typeof importScripts == "function" ? (tt && ut(), b.Module.FS.mount(b.Module.WORKERFS, { files: o }, C), tt = !0, e(o)) : (n = [], o.forEach(function(e) {
							n.push(e.arrayBuffer());
						}), Promise.all(n).then(function(t) {
							t.forEach(function(e, t) {
								e = new Uint8Array(e), b.Module.FS.writeFile(`${C}/${o[t].name}`, e);
							}), e(o);
						}));
					}).then(function(r) {
						for (var o = [].concat(a(r), s), c = [], l = (b.CPLErrorReset(), {}), u = [], d = function() {
							var e = o[f].name, t = e.split(".", 1)[0];
							if (l[t] || (l[t] = {}), l[t].pointer) return 0;
							l[t].path = e;
							var r = n && n.length ? `/${n.join("/")}/` : "", a = `${r}${C}/${e}`, s = (o[f].internal && (a = `${r}${o[f].prefix}/${e}`), b.GDALOpenEx(a, null, null, i.ptr, null));
							if (s === 0) return r = x(), c.push(r), delete l[t], 0;
							l[t].pointer = s;
							function d() {
								var e = b.GDALGetRasterCount(s), n = b.GDALDatasetGetLayerCount(s);
								l[t].type = 0 < e && n === 0 ? "raster" : "vector";
							}
							e = ct(l[t]).then(function(e) {
								if (e && e.bands) {
									var n = e.size && 2 <= e.size.length && (0 < e.size[0] || 0 < e.size[1]);
									if (l[t].type = 0 < e.bands.length && n ? "raster" : "vector", l[t].type === "vector") return lt(l[t]).then(function(e) {
										l[t].info = e;
									});
									l[t].info = e;
								} else d();
								return !0;
							}).catch(d), u.push(e);
						}, f = 0; f < o.length; f += 1) d();
						S(i), Promise.allSettled(u).then(function() {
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
						var n = 0 < arguments.length && t !== void 0 ? t : te.substr(1), r = n.split("/").reduce(function(e, t) {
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
			drivers: it,
			Module: b.Module
		};
		function ft(e) {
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
		var pt, mt = {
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
		}(), ke = new Proxy({}, { get: function(e, t) {
			return t === "then" || t === "catch" ? e : t === "drivers" ? mt.drivers : function() {
				var e = [...arguments];
				return new Promise(function(n, r) {
					mt.gdalWorkerWrapper.call({
						func: t,
						params: e
					}).then(function(e) {
						n(e);
					}).catch(function(e) {
						return r(e);
					});
				});
			};
		} }), ht = {
			variables: mt,
			WorkerWrapper: _,
			gdalProxy: ke
		};
		function gt() {
			var e, t, n = 0 < arguments.length && arguments[0] !== void 0 ? arguments[0] : {};
			return pt ||= p || !1 === n.useWorker ? new Promise(function(e, t) {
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
					]), b.GDALDestroyGenImgProjTransformer = t.cwrap("GDALDestroyGenImgProjTransformer", null, ["number"]), b.OSRSetFromUserInput = t.cwrap("OSRSetFromUserInput", "number", ["number", "string"]), b.OSRExportToWkt = t.cwrap("OSRExportToWkt", "number", ["number", "number"]), b.GDALGetSpatialRef = t.cwrap("GDALGetSpatialRef", "number", ["number"]), b.CPLAtof = t.cwrap("CPLAtof", "number", ["string"]), b.OSRSetAxisMappingStrategy = t.cwrap("OSRSetAxisMappingStrategy", null, ["number", "number"]), b.GDALInfo = t.cwrap("GDALInfo", "string", ["number", "number"]), b.GDALInfoOptionsNew = t.cwrap("GDALInfoOptionsNew", "number", ["number", "number"]), b.GDALInfoOptionsFree = t.cwrap("GDALInfoOptionsFree", null, ["number"]), b.GDALVectorInfo = t.cwrap("GDALVectorInfo", "string", ["number", "number"]), b.GDALVectorInfoOptionsNew = t.cwrap("GDALVectorInfoOptionsNew", "number", ["number", "number"]), b.GDALVectorInfoOptionsFree = t.cwrap("GDALVectorInfoOptionsFree", null, ["number"]), b.GDALGetFileList = t.cwrap("GDALGetFileList", "number", ["number"])), r.FS.mkdir(C), r.FS.mkdir(te), n.dest && (t = n.dest, w = t, e = n.dest, p) && b.Module.FS.mount(b.Module.NODEFS, { root: e }, te), ot();
				}, r.locateFile = function(e) {
					var t = e, e = (n.paths && n.paths.wasm && e.split(".").pop() === "wasm" ? t = n.paths.wasm : n.paths && n.paths.data && e.split(".").pop() === "data" && (t = n.paths.data), ""), e = (n.path ? (e = n.path).slice(-1) !== "/" && (e += "/") : p && (e = "node_modules/gdal3.js/dist/package/"), e + t);
					return e = p || e.substring(0, 4) === "http" || e[0] === "/" ? e : `/${e}`;
				}, p && (r.getPreloadedPackage = function(e) {
					return f.readFileSync(`./${e}`, { flag: "r" }).buffer;
				}), y(b.Module).then(function() {
					e(dt);
				});
			}) : (e = n.paths && n.paths.js || "gdal3.js", t = "", n.path && (t = n.path).slice(-1) !== "/" && (t += "/"), new Promise(function(r) {
				ht.variables.gdalWorkerWrapper = new ht.WorkerWrapper(`${t}${e}`, n, function(e) {
					ht.variables.drivers = e, r(ht.gdalProxy);
				});
			}));
		}
		return p && (global.location = { pathname: "./" }), typeof window < "u" && (window.initGdalJs = gt), typeof importScripts == "function" && ft(gt), gt;
	});
})))();
var bc = [
	"name",
	"title",
	"名称",
	"名字",
	"姓名",
	"标题",
	"heibt",
	"desc",
	"nom",
	"street",
	"road",
	"label",
	"titel",
	"beschreibung",
	"strasse",
	"beschriftung"
], xc = [
	"type",
	"class",
	"cat",
	"typ",
	"klasse",
	"kategorie",
	"类"
];
function Sc(e) {
	for (let t of bc) {
		let n = e.find((e) => e.toLowerCase() === t) ?? e.find((e) => e.toLowerCase().includes(t) && !xc.some((t) => e.toLowerCase().includes(t)));
		if (n) return n;
	}
	return null;
}
var Cc = /^(https?:)?\/\/\S/i, wc = /^(\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?|[0-9a-f]{16,}|\d+)$/i, Tc = /^[A-Za-z]{1,6}[-_ #]?\d+$/, Ec = /^(#[0-9a-f]{3,8}|\S+\.(png|jpe?g|webp|gif|svg|avif|bmp)|\d{4}-\d\d-\d\d[T ].*|(multi)?(point|linestring|polygon)\s*z?\s*\(.*)$/i;
function Dc(e, t = /* @__PURE__ */ new Map(), n) {
	let r = (e) => (n ?? []).map((n) => kc({
		field: e,
		path: t.get(e)
	}, n && typeof n == "object" ? n : {})[e]).filter((e) => e != null && e !== ""), i = (e) => {
		let t = r(e);
		return t.length > 0 && t.every((e) => typeof e == "string" && Cc.test(e.trim()));
	}, a = (e) => {
		let t = r(e), n = /* @__PURE__ */ new Map();
		for (let e of t) {
			let t = JSON.stringify(e);
			n.set(t, (n.get(t) ?? 0) + 1);
		}
		return t.length > 1 && Math.max(...n.values()) * 10 >= t.length * 9;
	}, o = (e) => {
		let t = r(e);
		return t.length === (n?.length ?? -1) && t.length > 0 && t.every((e) => typeof e == "string" && !wc.test(e.trim()) && !Cc.test(e.trim())) && new Set(t).size > t.length / 2 && t.filter((e) => Tc.test(e.trim())).length <= t.length / 2;
	}, s = Sc(n ? e.filter((e) => !i(e) && !a(e)) : e) ?? (n ? e.find((e) => e.toLowerCase() === "id" && o(e)) ?? (n.length > 1 ? e.find((e) => o(e) && r(e).every((e) => {
		let t = e.trim();
		return t.length <= 80 && /\p{L}/u.test(t) && !Ec.test(t);
	})) : void 0) : void 0);
	if (!s) return {};
	let c = t.get(s);
	return { naming: {
		field: s,
		by: "reader",
		...c ? { path: [...c] } : {}
	} };
}
function Oc(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Map(), r = (e, i) => {
		for (let [a, o] of Object.entries(e)) {
			let e = [...i, a], s = e.join("_");
			o && typeof o == "object" && !Array.isArray(o) && e.length < 5 ? r(o, e) : (t.add(s), e.length > 1 && !n.has(s) && n.set(s, e));
		}
	};
	for (let t of e) t && typeof t == "object" && r(t, []);
	return {
		fields: [...t],
		nested: n
	};
}
function kc(e, t) {
	let n = e;
	if (typeof n?.field != "string" || !Array.isArray(n.path) || n.field in t) return t;
	let r = t;
	for (let e of n.path) r = r && typeof r == "object" ? r[String(e)] : void 0;
	return r === void 0 ? t : {
		...t,
		[n.field]: r
	};
}
// src/core/map/sources/readers/xy-columns.ts
var Ac = [
	{
		x: "longitude",
		y: "latitude",
		degrees: !0
	},
	{
		x: "lon",
		y: "lat",
		degrees: !0
	},
	{
		x: "lng",
		y: "lat",
		degrees: !0
	},
	{
		x: "long",
		y: "lat",
		degrees: !0
	},
	{
		x: "east",
		y: "north"
	},
	{
		x: "x",
		y: "y"
	},
	{
		x: "e",
		y: "n"
	}
];
function jc(e, t, n = Ac) {
	let r = (n) => e.find((e) => e.toLowerCase() === n && t(e));
	for (let e of n) {
		let t = r(e.x), n = r(e.y);
		if (t && n) return {
			x: t,
			y: n,
			degrees: !!e.degrees
		};
	}
	return null;
}
// src/core/map/sources/readers/gdal.ts
var Mc = "gdal3.js", Nc = "2.8.1", Pc = [
	"dd2vtt",
	"uvtt",
	"df2vtt"
], Fc = {
	fileBytes: 157286400,
	wallSegments: 2e4,
	lights: 2e3,
	mapCells: 4096,
	cellPixels: 10,
	distance: 1e6,
	imagePixels: 268435456,
	floors: 32,
	floorsBytes: 419430400
}, Ic = /* @__PURE__ */ new Set([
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
function Lc(e) {
	return !!e && typeof e == "object" && !Array.isArray(e) && Ic.has(e.type);
}
var Rc = (e) => Pc.includes(e.split(".").pop()?.toLowerCase() ?? ""), $ = (e) => !!e && typeof e == "object" && !Array.isArray(e), zc = (e) => $(e) && typeof e._id == "string" && !!e._id && typeof e.name == "string" && (Array.isArray(e.levels) || Array.isArray(e.walls) || $(e.grid) && ("background" in e || "img" in e || "width" in e)), Bc = (e) => $(e) && typeof e.name == "string" && typeof e._id == "string" && Array.isArray(e.pages), Vc = (e) => {
	if (!$(e) || typeof e.name != "string" || zc(e)) return !1;
	let t = e;
	return Array.isArray(t.scenes) || Array.isArray(t.journal);
};
function Hc(e) {
	let t = Array.isArray(e) ? e : [e];
	return t.length ? t.every(zc) ? "Scene" : t.every(Bc) ? "JournalEntry" : !Array.isArray(e) && Vc(e) ? "Adventure" : null : null;
}
var Uc = ["map", "mapPlayer"];
function Wc(e) {
	if (!$(e)) return !1;
	let t = Object.values(e);
	return t.length ? t.every((e) => $(e) && typeof e.id == "string" && (e.prop === "adventure" || e.prop === "book") && Array.isArray(e.chapters) && e.chapters.length > 0 && e.chapters.every((e) => $(e) && Array.isArray(e.images) && e.images.length > 0 && e.images.every((e) => $(e) && e.type === "image" && Uc.includes(e.imageType)))) : !1;
}
var Gc = (e) => Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)), Kc = (e) => $(e) && e.type === "umap" && Array.isArray(e.layers), qc = (e) => $(e) && Array.isArray(e.mapBounds) && e.mapBounds.length === 2 && e.mapBounds.every(Gc) && Array.isArray(e.markers) && Array.isArray(e.categories), Jc = (e) => $(e) && typeof e.tilejson == "string" && Array.isArray(e.tiles) && e.tiles.some((e) => typeof e == "string");
function Yc(e) {
	if (!$(e) || e.version !== 8 || !$(e.sources) || !Array.isArray(e.layers)) return [];
	let t = e.sources, n = e.layers.filter($).filter((e) => e.type === "raster" && typeof e.source == "string").map((e) => e.source);
	return [...new Set(n)].flatMap((e) => {
		let n = t[e];
		return $(n) && n.type === "raster" && Array.isArray(n.tiles) ? [{
			id: e,
			source: n
		}] : [];
	});
}
var Xc = (e) => /<(?:\w+:)?Capabilities\b[^>]*opengis\.net\/wmts\//.test(e), Zc = (e) => String.fromCharCode(...e.subarray(0, 15)) === "SQLite format 3", Qc = 85.0511287798066, $c = (e) => Math.max(-85.0511287798066, Math.min(Qc, e)), el = (e, t) => (e + 180) / 360 * 2 ** t, tl = (e, t) => {
	let n = $c(e) * Math.PI / 180;
	return (1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2 * 2 ** t;
}, nl = (e, t) => Math.floor(el(e, t)), rl = (e, t) => Math.floor(tl(e, t)), il = (e) => {
	let t = Math.round(e);
	return Math.abs(e - t) < 1e-9 ? t - 1 : Math.floor(e);
};
function al(e) {
	let t = 2 ** e.z, n = (e) => e / t * 360 - 180, r = (e) => Math.atan(Math.sinh(Math.PI * (1 - 2 * e / t))) * 180 / Math.PI;
	return {
		west: n(e.x),
		east: n(e.x + 1),
		north: r(e.y),
		south: r(e.y + 1)
	};
}
function ol(e, t, n, r = 256) {
	if (!Number.isInteger(n) || n < e.minzoom || n > e.maxzoom) return {
		tiles: [],
		problems: [`缩放 ${n} 不在服务提供的 ${e.minzoom}–${e.maxzoom} 之内`]
	};
	let [i, a, o, s] = e.bounds, c = Math.max(t.west, i), l = Math.min(t.east, o), u = Math.max(t.south, a), d = Math.min(t.north, s);
	if (!(c < l && u < d)) return {
		tiles: [],
		problems: ["要的范围不在服务范围之内"]
	};
	let f = 2 ** n - 1, p = Math.max(0, nl(c, n)), m = Math.min(f, il(el(l, n))), h = Math.max(0, rl(d, n)), g = Math.min(f, il(tl(u, n))), _ = (m - p + 1) * (g - h + 1);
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
function sl(e, t) {
	let n = e.matrix?.[t.z];
	if (n) return e.tiles[(t.x + t.y) % e.tiles.length].replaceAll("{TileMatrix}", encodeURIComponent(n.id)).replaceAll("{TileCol}", String(t.x)).replaceAll("{TileRow}", String(t.y));
	let r = e.tiles[(t.x + t.y) % e.tiles.length], i = 2 ** t.z - 1 - t.y, a = e.scheme === "tms" ? i : t.y;
	return r.replaceAll("{z}", String(t.z)).replaceAll("{x}", String(t.x)).replaceAll("{-y}", String(i)).replaceAll("{y}", String(a));
}
var cl = (e) => `${e.z}/${e.x}/${e.y}`, ll = /^(?:(.*)\/)?(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.(png|jpe?g|webp)$/i;
function ul(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = ll.exec(n);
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
function dl(e, t, n) {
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
var fl = {
	png: 2,
	jpg: 3,
	webp: 4
};
function pl(e, t) {
	let n = Infinity, r = -Infinity, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
	for (let o of e) {
		n = Math.min(n, o.z), r = Math.max(r, o.z), a.set(o.ext, (a.get(o.ext) ?? 0) + 1);
		let e = t === "tms" ? 2 ** o.z - 1 - o.y : o.y, s = i.get(o.z);
		i.set(o.z, s ? {
			x0: Math.min(s.x0, o.x),
			y0: Math.min(s.y0, e),
			x1: Math.max(s.x1, o.x),
			y1: Math.max(s.y1, e)
		} : {
			x0: o.x,
			y0: e,
			x1: o.x,
			y1: e
		});
	}
	let o = Infinity, s = Infinity, c = -Infinity, l = -Infinity;
	for (let [e, t] of i) {
		let n = e === r ? 0 : 1;
		if (t.x1 - t.x0 < 2 * n || t.y1 - t.y0 < 2 * n) continue;
		let i = al({
			z: e,
			x: t.x0 + n,
			y: t.y0 + n
		}), a = al({
			z: e,
			x: t.x1 - n,
			y: t.y1 - n
		});
		o = Math.min(o, i.west), l = Math.max(l, i.north), c = Math.max(c, a.east), s = Math.min(s, a.south);
	}
	let u = [...a].sort((e, t) => t[1] - e[1])[0]?.[0] ?? "png";
	return {
		minZoom: n,
		maxZoom: r,
		tileType: fl[u] ?? 0,
		minLon: o,
		minLat: s,
		maxLon: c,
		maxLat: l,
		numAddressedTiles: e.length
	};
}
var ml = class {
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
}, hl = /* @__PURE__ */ e(((e, t, n) => {
	((n, r) => {
		typeof define == "function" && define.amd ? define([], r) : typeof t == "object" && e !== void 0 ? t.exports = r() : n.Papa = r();
	})(n, function e() {
		var t = typeof self < "u" ? self : typeof window < "u" ? window : t === void 0 ? {} : t, n = !t.document && !!t.postMessage, r = t.IS_PAPA_WORKER || !1, i = {}, a = 0, o = {};
		function s(e) {
			return e.charCodeAt(0) === 65279 ? e.slice(1) : e;
		}
		function c(e) {
			this._handle = null, this._finished = !1, this._completed = !1, this._halted = !1, this._input = null, this._baseIndex = 0, this._partialLine = "", this._rowCount = 0, this._start = 0, this._nextChunk = null, this.isFirstChunk = !0, this._completeResults = {
				data: [],
				errors: [],
				meta: {}
			}, function(e) {
				var t = y(e);
				t.chunkSize = parseInt(t.chunkSize), e.step || e.chunk || (t.chunkSize = null), this._handle = new p(t), (this._handle.streamer = this)._config = t;
			}.call(this, e), this.parseChunk = function(e, n) {
				var i = parseInt(this._config.skipFirstNLines) || 0;
				if (this.isFirstChunk && 0 < i) {
					let t = this._config.newline;
					t ||= (a = this._config.quoteChar || "\"", this._handle.guessLineEndings(e, a)), e = [...e.split(t).slice(i)].join(t);
				}
				this.isFirstChunk && x(this._config.beforeFirstChunk) && (a = this._config.beforeFirstChunk(e)) !== void 0 && (e = a), this.isFirstChunk = !1, this._halted = !1;
				var i = this._partialLine + e, a = (this._partialLine = "", this._handle.parse(i, this._baseIndex, !this._finished));
				if (!this._handle.paused() && !this._handle.aborted()) {
					if (e = a.meta.cursor, i = (this._finished || (this._partialLine = i.substring(e - this._baseIndex), this._baseIndex = e), a && a.data && (this._rowCount += a.data.length), this._finished || this._config.preview && this._rowCount >= this._config.preview), r) t.postMessage({
						results: a,
						workerId: o.WORKER_ID,
						finished: i
					});
					else if (x(this._config.chunk) && !n) {
						if (this._config.chunk(a, this._handle), this._handle.paused() || this._handle.aborted()) return void (this._halted = !0);
						this._completeResults = a = void 0;
					}
					return this._config.step || this._config.chunk || (this._completeResults.data = this._completeResults.data.concat(a.data), this._completeResults.errors = this._completeResults.errors.concat(a.errors), this._completeResults.meta = a.meta), this._completed || !i || !x(this._config.complete) || a && a.meta.aborted || (this._config.complete(this._completeResults, this._input), this._completed = !0), i || a && a.meta.paused || this._nextChunk(), a;
				}
				this._halted = !0;
			}, this._sendError = function(e) {
				x(this._config.error) ? this._config.error(e) : r && this._config.error && t.postMessage({
					workerId: o.WORKER_ID,
					error: e,
					finished: !1
				});
			};
		}
		function l(e) {
			var t;
			(e ||= {}).chunkSize || (e.chunkSize = o.RemoteChunkSize), c.call(this, e), this._nextChunk = n ? function() {
				this._readChunk(), this._chunkLoaded();
			} : function() {
				this._readChunk();
			}, this.stream = function(e) {
				this._input = e, this._nextChunk();
			}, this._readChunk = function() {
				if (this._finished) this._chunkLoaded();
				else {
					if (t = new XMLHttpRequest(), this._config.withCredentials && (t.withCredentials = this._config.withCredentials), n || (t.onload = b(this._chunkLoaded, this), t.onerror = b(this._chunkError, this)), t.ontimeout = b(this._chunkTimeout, this), t.open(this._config.downloadRequestBody ? "POST" : "GET", this._input, !n), this._config.downloadTimeout && !n && (t.timeout = this._config.downloadTimeout), this._config.downloadRequestHeaders) {
						var e, r = this._config.downloadRequestHeaders;
						for (e in r) t.setRequestHeader(e, r[e]);
					}
					var i;
					this._config.chunkSize && (i = this._start + this._config.chunkSize - 1, t.setRequestHeader("Range", "bytes=" + this._start + "-" + i));
					try {
						t.send(this._config.downloadRequestBody);
					} catch (e) {
						this._chunkError(e.message);
					}
					n && t.status === 0 && this._chunkError();
				}
			}, this._chunkLoaded = function() {
				t.readyState === 4 && (t.status < 200 || 400 <= t.status ? this._chunkError() : (this._start += this._config.chunkSize || t.responseText.length, this._finished = !this._config.chunkSize || this._start >= ((e) => (e = e.getResponseHeader("Content-Range")) === null ? -1 : parseInt(e.substring(e.lastIndexOf("/") + 1)))(t), this.parseChunk(t.responseText)));
			}, this._chunkError = function(e) {
				e = t.statusText || e, this._sendError(Error(e));
			}, this._chunkTimeout = function() {
				this._chunkError("Request timed out after " + this._config.downloadTimeout + "ms");
			};
		}
		function u(e) {
			(e ||= {}).chunkSize || (e.chunkSize = o.LocalChunkSize), c.call(this, e);
			var t, n, r = typeof FileReader < "u";
			this.stream = function(e) {
				this._input = e, n = e.slice || e.webkitSlice || e.mozSlice, r ? ((t = new FileReader()).onload = b(this._chunkLoaded, this), t.onerror = b(this._chunkError, this)) : t = new FileReaderSync(), this._nextChunk();
			}, this._nextChunk = function() {
				this._finished || this._config.preview && !(this._rowCount < this._config.preview) || this._readChunk();
			}, this._readChunk = function() {
				var e = this._input, i = (this._config.chunkSize && (i = Math.min(this._start + this._config.chunkSize, this._input.size), e = n.call(e, this._start, i)), t.readAsText(e, this._config.encoding));
				r || this._chunkLoaded({ target: { result: i } });
			}, this._chunkLoaded = function(e) {
				this._start += this._config.chunkSize, this._finished = !this._config.chunkSize || this._start >= this._input.size, this.parseChunk(e.target.result);
			}, this._chunkError = function() {
				this._sendError(t.error);
			};
		}
		function d(e) {
			var t;
			c.call(this, e ||= {}), this.stream = function(e) {
				return t = e, this._nextChunk();
			}, this._nextChunk = function() {
				var e, n;
				if (!this._finished) return e = this._config.chunkSize, t = e ? (n = t.substring(0, e), t.substring(e)) : (n = t, ""), this._finished = !t, this.parseChunk(n);
			};
		}
		function f(e) {
			c.call(this, e ||= {});
			var t = [], n = !0, r = !1;
			this.pause = function() {
				c.prototype.pause.apply(this, arguments), this._input.pause();
			}, this.resume = function() {
				c.prototype.resume.apply(this, arguments), this._input.resume();
			}, this.stream = function(e) {
				this._input = e, this._input.on("data", this._streamData), this._input.on("end", this._streamEnd), this._input.on("error", this._streamError);
			}, this._checkIsFinished = function() {
				r && t.length === 1 && (this._finished = !0);
			}, this._nextChunk = function() {
				this._checkIsFinished(), t.length ? this.parseChunk(t.shift()) : n = !0;
			}, this._streamData = b(function(e) {
				try {
					t.push(typeof e == "string" ? e : e.toString(this._config.encoding)), n && (n = !1, this._checkIsFinished(), this.parseChunk(t.shift()));
				} catch (e) {
					this._streamError(e);
				}
			}, this), this._streamError = b(function(e) {
				this._streamCleanUp(), this._sendError(e);
			}, this), this._streamEnd = b(function() {
				this._streamCleanUp(), r = !0, this._streamData("");
			}, this), this._streamCleanUp = b(function() {
				this._input.removeListener("data", this._streamData), this._input.removeListener("end", this._streamEnd), this._input.removeListener("error", this._streamError);
			}, this);
		}
		function p(e) {
			var t, n, r, i, a = 2 ** 53, s = -a, c = /^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/, l = /^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/, u = this, d = 0, f = 0, p = !1, g = !1, _ = [], v = {
				data: [],
				errors: [],
				meta: {}
			};
			function b(t) {
				return e.skipEmptyLines === "greedy" ? t.join("").trim() === "" : t.length === 1 && t[0].length === 0;
			}
			function ee() {
				if (v && r && (C("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + o.DefaultDelimiter + "'"), r = !1), e.skipEmptyLines && (v.data = v.data.filter(function(e) {
					return !b(e);
				})), S()) {
					if (v) {
						if (Array.isArray(v.data[0])) {
							for (var t = 0; S() && t < v.data.length; t++) v.data[t].forEach(e);
							v.data.splice(0, 1);
						} else v.data.forEach(e);
					}
					function e(e) {
						_.push(e);
					}
				}
				function n(t, n) {
					for (var r = e.header ? {} : [], i = 0; i < t.length; i++) {
						var o = i, u = t[i], u = ((t, n) => ((t) => (e.dynamicTypingFunction && e.dynamicTyping[t] === void 0 && (e.dynamicTyping[t] = e.dynamicTypingFunction(t)), !0 === (e.dynamicTyping[t] || e.dynamicTyping)))(t) ? n === "true" || n === "TRUE" || n !== "false" && n !== "FALSE" && (((e) => {
							if (c.test(e) && (e = parseFloat(e), s < e && e < a)) return 1;
						})(n) ? parseFloat(n) : l.test(n) ? new Date(n) : n === "" ? null : n) : n)(o = e.header ? i >= _.length ? "__parsed_extra" : _[i] : o, u = e.transform ? e.transform(u, o) : u);
						o === "__parsed_extra" ? (r[o] = r[o] || [], r[o].push(u)) : r[o] = u;
					}
					return e.header && (i > _.length ? C("FieldMismatch", "TooManyFields", "Too many fields: expected " + _.length + " fields but parsed " + i, f + n) : i < _.length && C("FieldMismatch", "TooFewFields", "Too few fields: expected " + _.length + " fields but parsed " + i, f + n)), r;
				}
				var i;
				v && (e.header || e.dynamicTyping || e.transform) && (i = 1, !v.data.length || Array.isArray(v.data[0]) ? (v.data = v.data.map(n), i = v.data.length) : v.data = n(v.data, 0), e.header && v.meta && (v.meta.fields = _), f += i);
			}
			function S() {
				return e.header && _.length === 0;
			}
			function C(e, t, n, r) {
				e = {
					type: e,
					code: t,
					message: n
				}, r !== void 0 && (e.row = r), v.errors.push(e);
			}
			x(e.step) && (i = e.step, e.step = function(t) {
				v = t, S() ? ee() : (ee(), v.data.length !== 0 && (d += t.data.length, e.preview && d > e.preview ? n.abort() : (v.data = v.data[0], i(v, u))));
			}), this.parse = function(i, a, s) {
				var c = e.quoteChar || "\"", c = (e.newline ||= this.guessLineEndings(i, c), r = !1, e.delimiter ? x(e.delimiter) && (e.delimiter = e.delimiter(i), v.meta.delimiter = e.delimiter) : ((c = ((t, n, r, i, a) => {
					var s, c, l, u;
					a ||= [
						",",
						"	",
						"|",
						";",
						o.RECORD_SEP,
						o.UNIT_SEP
					];
					for (var d = 0; d < a.length; d++) {
						for (var f, p = a[d], m = 0, g = 0, _ = 0, v = (l = void 0, new h({
							comments: i,
							delimiter: p,
							newline: n,
							preview: 10
						}).parse(t)), y = 0; y < v.data.length; y++) r && b(v.data[y]) ? _++ : (f = v.data[y].length, g += f, l === void 0 ? l = f : 0 < f && (m += Math.abs(f - l), l = f));
						0 < v.data.length && (g /= v.data.length - _), 1.99 < g && (c === void 0 || m < c || m === c && u < g) && (c = m, s = p, u = g);
					}
					return {
						successful: !!(e.delimiter = s),
						bestDelimiter: s
					};
				})(i, e.newline, e.skipEmptyLines, e.comments, e.delimitersToGuess)).successful ? e.delimiter = c.bestDelimiter : (r = !0, e.delimiter = o.DefaultDelimiter), v.meta.delimiter = e.delimiter), y(e));
				return c.header = S(), e.preview && e.header && c.preview++, t = i, n = new h(c), v = n.parse(t, a, s), ee(), p ? { meta: { paused: !0 } } : v || { meta: { paused: !1 } };
			}, this.paused = function() {
				return p;
			}, this.pause = function() {
				p = !0, n.abort(), t = x(e.chunk) ? "" : t.substring(n.getCharIndex());
			}, this.resume = function() {
				u.streamer._halted ? (p = !1, u.streamer.parseChunk(t, !0)) : setTimeout(u.resume, 3);
			}, this.aborted = function() {
				return g;
			}, this.abort = function() {
				g = !0, n.abort(), v.meta.aborted = !0, x(e.complete) && e.complete(v), t = "";
			}, this.guessLineEndings = function(e, t) {
				e = e.substring(0, 1048576);
				var t = RegExp(m(t) + "([^]*?)" + m(t), "gm"), n = (e = e.replace(t, "")).split("\r"), t = e.split("\n"), e = 1 < t.length && t[0].length < n[0].length;
				if (n.length === 1 || e) return "\n";
				for (var r = 0, i = 0; i < n.length; i++) n[i][0] === "\n" && r++;
				return r >= n.length / 2 ? "\r\n" : "\r";
			};
		}
		function m(e) {
			return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		}
		function h(e) {
			var t = (e ||= {}).delimiter, n = e.newline, r = e.comments, i = e.step, a = e.preview, c = e.fastMode, l = null, u = !1, d = e.quoteChar == null ? "\"" : e.quoteChar, f = d;
			if (e.escapeChar !== void 0 && (f = e.escapeChar), (typeof t != "string" || -1 < o.BAD_DELIMITERS.indexOf(t)) && (t = ","), r === t) throw Error("Comment character same as delimiter");
			!0 === r ? r = "#" : (typeof r != "string" || -1 < o.BAD_DELIMITERS.indexOf(r)) && (r = !1), n !== "\n" && n !== "\r" && n !== "\r\n" && (n = "\n");
			var p = 0, h = !1;
			this.parse = function(o, g, _) {
				if (typeof o != "string") throw Error("Input must be a string");
				var v = o.length, y = t.length, b = n.length, ee = r.length, S = x(i), C = [], te = [], w = [], ne = p = 0;
				if (!o) return oe();
				if (c || !1 !== c && o.indexOf(d) === -1) {
					for (var T = o.split(n), E = 0; E < T.length; E++) {
						if (w = T[E], p += w.length, E !== T.length - 1) p += n.length;
						else if (_) return oe();
						if (!r || w.substring(0, ee) !== r) {
							if (S) {
								if (C = [], j(w.split(t)), se(), h) return oe();
							} else j(w.split(t));
							if (a && a <= E) return C = C.slice(0, a), oe(!0);
						}
					}
					return oe();
				}
				for (var D = o.indexOf(t, p), O = o.indexOf(n, p), k = new RegExp(m(f) + m(d), "g"), A = o.indexOf(d, p);;) if (o[p] === d) for (A = p, p++;;) {
					if ((A = o.indexOf(d, A + 1)) === -1) return _ || te.push({
						type: "Quotes",
						code: "MissingQuotes",
						message: "Quoted field unterminated",
						row: C.length,
						index: p
					}), ie();
					if (A === v - 1) return ie(o.substring(p, A).replace(k, d));
					if (d === f && o[A + 1] === f) A++;
					else if (d === f || A === 0 || o[A - 1] !== f) {
						D !== -1 && D < A + 1 && (D = o.indexOf(t, A + 1));
						var re = M((O = O !== -1 && O < A + 1 ? o.indexOf(n, A + 1) : O) === -1 ? D : Math.min(D, O));
						if (o.substr(A + 1 + re, y) === t) {
							w.push(o.substring(p, A).replace(k, d)), o[p = A + 1 + re + y] !== d && (A = o.indexOf(d, p)), D !== -1 && D < p && (D = o.indexOf(t, p)), O !== -1 && O < p && (O = o.indexOf(n, p));
							break;
						}
						if (re = M(O), o.substring(A + 1 + re, A + 1 + re + b) === n) {
							if (w.push(o.substring(p, A).replace(k, d)), ae(A + 1 + re + b), D !== -1 && D < p && (D = o.indexOf(t, p)), A = o.indexOf(d, p), S && (se(), h)) return oe();
							if (a && C.length >= a) return oe(!0);
							break;
						}
						te.push({
							type: "Quotes",
							code: "InvalidQuotes",
							message: "Trailing quote on quoted field is malformed",
							row: C.length,
							index: p
						}), A++;
					}
				}
				else if (r && w.length === 0 && o.substring(p, p + ee) === r) {
					if (O === -1) return oe();
					p = O + b, O = o.indexOf(n, p), D !== -1 && D < p && (D = o.indexOf(t, p));
				} else if (D !== -1 && (D < O || O === -1)) w.push(o.substring(p, D)), p = D + y, D = o.indexOf(t, p);
				else {
					if (O === -1) break;
					if (w.push(o.substring(p, O)), ae(O + b), S && (se(), h)) return oe();
					if (a && C.length >= a) return oe(!0);
				}
				return ie();
				function j(e) {
					C.push(e), ne = p;
				}
				function M(e) {
					var t = 0;
					return t = e !== -1 && (e = o.substring(A + 1, e)) && e.trim() === "" ? e.length : t;
				}
				function ie(e) {
					return _ || (e === void 0 && (e = o.substring(p)), w.push(e), p = v, j(w), S && se()), oe();
				}
				function ae(e) {
					p = e, j(w), w = [], O = o.indexOf(n, p);
				}
				function oe(r) {
					if (e.header && !g && C.length && !u) {
						var i = C[0], a = Object.create(null), o = new Set(i);
						let t = !1;
						for (let n = 0; n < i.length; n++) {
							let r = s(i[n]);
							if (a[r = x(e.transformHeader) ? e.transformHeader(r, n) : r]) {
								let e, s = a[r];
								for (; e = r + "_" + s, s++, o.has(e););
								o.add(e), i[n] = e, a[r]++, t = !0, (l = l === null ? {} : l)[e] = r;
							} else a[r] = 1, i[n] = r;
							o.add(r);
						}
						t && console.warn("Duplicate headers found and renamed."), u = !0;
					}
					return {
						data: C,
						errors: te,
						meta: {
							delimiter: t,
							linebreak: n,
							aborted: h,
							truncated: !!r,
							cursor: ne + (g || 0),
							renamedHeaders: l
						}
					};
				}
				function se() {
					i(oe()), C = [], te = [];
				}
			}, this.abort = function() {
				h = !0;
			}, this.getCharIndex = function() {
				return p;
			};
		}
		function g(e) {
			var t = e.data, n = i[t.workerId], r = !1;
			if (t.error) n.userError(t.error, t.file);
			else if (t.results && t.results.data) {
				var a = {
					abort: function() {
						r = !0, _(t.workerId, {
							data: [],
							errors: [],
							meta: { aborted: !0 }
						});
					},
					pause: v,
					resume: v
				};
				if (x(n.userStep)) {
					for (var o = 0; o < t.results.data.length && (n.userStep({
						data: t.results.data[o],
						errors: t.results.errors,
						meta: t.results.meta
					}, a), !r); o++);
					delete t.results;
				} else x(n.userChunk) && (n.userChunk(t.results, a, t.file), delete t.results);
			}
			t.finished && !r && _(t.workerId, t.results);
		}
		function _(e, t) {
			var n = i[e];
			x(n.userComplete) && n.userComplete(t), n.terminate(), delete i[e];
		}
		function v() {
			throw Error("Not implemented.");
		}
		function y(e) {
			if (typeof e != "object" || !e) return e;
			var t, n = Array.isArray(e) ? [] : {};
			for (t in e) n[t] = y(e[t]);
			return n;
		}
		function b(e, t) {
			return function() {
				e.apply(t, arguments);
			};
		}
		function x(e) {
			return typeof e == "function";
		}
		return o.parse = function(n, r) {
			var c = (r ||= {}).dynamicTyping || !1;
			if (x(c) && (r.dynamicTypingFunction = c, c = {}), r.dynamicTyping = c, r.transform = !!x(r.transform) && r.transform, r.downloadTimeout !== void 0) {
				var c = parseInt(r.downloadTimeout);
				if (isNaN(c)) throw Error("Config downloadTimeout value (" + r.downloadTimeout + ") not parsable by parseInt(val).");
				r.downloadTimeout = c;
			}
			if (!r.worker || !o.WORKERS_SUPPORTED) return c = null, o.NODE_STREAM_INPUT, typeof n == "string" ? (n = s(n), c = new (r.download ? l : d)(r)) : !0 === n.readable && x(n.read) && x(n.on) ? c = new f(r) : (t.File && n instanceof File || n instanceof Object) && (c = new u(r)), c.stream(n);
			(c = (() => {
				var n;
				return !!o.WORKERS_SUPPORTED && (n = (() => {
					var n = t.URL || t.webkitURL || null, r = e.toString();
					return o.BLOB_URL ||= n.createObjectURL(new Blob([
						"var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ",
						"(",
						r,
						")();"
					], { type: "text/javascript" }));
				})(), (n = new t.Worker(n)).onmessage = g, n.id = a++, i[n.id] = n);
			})()).userStep = r.step, c.userChunk = r.chunk, c.userComplete = r.complete, c.userError = r.error, r.step = x(r.step), r.chunk = x(r.chunk), r.complete = x(r.complete), r.error = x(r.error), delete r.worker, c.postMessage({
				input: n,
				config: r,
				workerId: c.id
			});
		}, o.unparse = function(e, t) {
			var n = !1, r = !0, i = ",", a = "\r\n", s = "\"", c = s + s, l = !1, u = null, d = !1, f = ((() => {
				if (typeof t == "object") {
					if (typeof t.delimiter != "string" || o.BAD_DELIMITERS.filter(function(e) {
						return t.delimiter.indexOf(e) !== -1;
					}).length || (i = t.delimiter), typeof t.quotes != "boolean" && typeof t.quotes != "function" && !Array.isArray(t.quotes) || (n = t.quotes), typeof t.skipEmptyLines != "boolean" && typeof t.skipEmptyLines != "string" || (l = t.skipEmptyLines), typeof t.newline == "string" && (a = t.newline), typeof t.quoteChar == "string" && (s = t.quoteChar, c = s + s), typeof t.header == "boolean" && (r = t.header), Array.isArray(t.columns)) {
						if (t.columns.length === 0) throw Error("Option columns is empty");
						u = t.columns;
					}
					t.escapeChar !== void 0 && (c = t.escapeChar + s), t.escapeFormulae instanceof RegExp ? d = t.escapeFormulae : typeof t.escapeFormulae == "boolean" && t.escapeFormulae && (d = /^[=+\-@\t\r].*$/);
				}
			})(), new RegExp(m(s), "g"));
			if (typeof e == "string" && (e = JSON.parse(e)), Array.isArray(e)) {
				if (!e.length) return p(u, e, l);
				if (Array.isArray(e[0])) return p(null, e, l);
				if (typeof e[0] == "object") return p(u || Object.keys(e[0]), e, l);
			} else if (typeof e == "object") return typeof e.data == "string" && (e.data = JSON.parse(e.data)), Array.isArray(e.data) && (e.fields || (e.fields = e.meta && e.meta.fields || u), e.fields || (e.fields = Array.isArray(e.data[0]) ? e.fields : typeof e.data[0] == "object" ? Object.keys(e.data[0]) : []), Array.isArray(e.data[0]) || typeof e.data[0] == "object" || (e.data = [e.data])), p(e.fields || [], e.data || [], l);
			throw Error("Unable to serialize unrecognized input");
			function p(e, t, n) {
				var o = "", s = (typeof e == "string" && (e = JSON.parse(e)), typeof t == "string" && (t = JSON.parse(t)), Array.isArray(e) && 0 < e.length), c = !Array.isArray(t[0]);
				if (s && r) {
					for (var l = 0; l < e.length; l++) 0 < l && (o += i), o += h(e[l], l);
					0 < t.length && (o += a);
				}
				for (var u = 0; u < t.length; u++) {
					var d = (s ? e : t[u]).length, f = !1, p = s ? Object.keys(t[u]).length === 0 : t[u].length === 0;
					if (n && !s && (f = n === "greedy" ? t[u].join("").trim() === "" : t[u].length === 1 && (t[u][0] == null || t[u][0].length === 0)), n === "greedy" && s) {
						for (var m = [], g = 0; g < d; g++) {
							var _ = c ? e[g] : g;
							m.push(t[u][_]);
						}
						f = m.join("").trim() === "";
					}
					if (!f) {
						for (var v = 0; v < d; v++) {
							0 < v && !p && (o += i);
							var y = s && c ? e[v] : v;
							o += h(t[u][y], v);
						}
						u < t.length - 1 && (!n || 0 < d && !p) && (o += a);
					}
				}
				return o;
			}
			function h(e, t) {
				var r, a, l;
				return e == null ? "" : e.constructor === Date ? isNaN(e.getTime()) ? "" : e.toISOString() : (l = !1, r = e.toString(), d && typeof e != "number" && typeof e != "bigint" && typeof e != "boolean" && d.test(r) && (e = r = "'" + r, l = !0), a = r.replace(f, c), (l = l || !0 === n || typeof n == "function" && n(e, t) || Array.isArray(n) && n[t] || ((e, t) => {
					for (var n = 0; n < t.length; n++) if (-1 < e.indexOf(t[n])) return !0;
					return !1;
				})(a, o.BAD_DELIMITERS) || -1 < a.indexOf(i) || -1 < r.indexOf(s) || a.charAt(0) === " " || a.charAt(a.length - 1) === " ") ? s + a + s : a);
			}
		}, o.RECORD_SEP = "", o.UNIT_SEP = "", o.BYTE_ORDER_MARK = "﻿", o.BAD_DELIMITERS = [
			"\r",
			"\n",
			"\"",
			o.BYTE_ORDER_MARK
		], o.WORKERS_SUPPORTED = !n && !!t.Worker, o.NODE_STREAM_INPUT = 1, o.LocalChunkSize = 10485760, o.RemoteChunkSize = 5242880, o.DefaultDelimiter = ",", o.Parser = h, o.ParserHandle = p, o.NetworkStreamer = l, o.FileStreamer = u, o.StringStreamer = d, o.ReadableStreamStreamer = f, r && (t.onmessage = function(e) {
			e = e.data, o.WORKER_ID === void 0 && e && (o.WORKER_ID = e.workerId), typeof e.input == "string" ? t.postMessage({
				workerId: o.WORKER_ID,
				results: o.parse(e.input, e.config),
				finished: !0
			}) : (t.File && e.input instanceof File || e.input instanceof Object) && (e = o.parse(e.input, e.config)) && t.postMessage({
				workerId: o.WORKER_ID,
				results: e,
				finished: !0
			});
		}), (l.prototype = Object.create(c.prototype)).constructor = l, (u.prototype = Object.create(c.prototype)).constructor = u, (d.prototype = Object.create(d.prototype)).constructor = d, (f.prototype = Object.create(c.prototype)).constructor = f, o;
	});
}));
hl();
var gl = /^(id|_id|fid|ogc_fid|objectid|gid|uuid|key|i)$/i;
function _l(e, t) {
	for (let n of e) {
		if (!gl.test(n.name.trim())) continue;
		let e = t.map((e) => e[n.key]);
		if (e.every((e) => typeof e == "string" && e !== "" || typeof e == "number") && new Set(e.map(String)).size === e.length) return n.key;
	}
	return null;
}
var vl = /^\s*"?(POINT|LINESTRING|POLYGON|MULTIPOINT|MULTILINESTRING|MULTIPOLYGON|GEOMETRYCOLLECTION)\s*(Z|M|ZM)?\s*(\(|EMPTY)/i;
function yl(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/);
	return /(^|[,;\t|])"?_?wkt"?([,;\t|]|$)/i.test(t[0] ?? "") ? !0 : t.slice(1, 6).some((e) => e.split(/[,;\t|](?=(?:[^"]*"[^"]*")*[^"]*$)/).some((e) => vl.test(e)));
}
// src/core/map/sources/match-records.ts
var bl = (e) => e.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
function xl(e, t) {
	if (!e.length || !t.length) return {
		ok: !1,
		why: "没有可核对的内容"
	};
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (n.has(e.id)) return {
			ok: !1,
			why: `资料里有两条编号都是「${e.id}」`
		};
		n.set(e.id, e);
	}
	let r = /* @__PURE__ */ new Set(), i = [];
	for (let t of e) {
		if (r.has(t.id)) return {
			ok: !1,
			why: `图上有两个编号都是「${t.id}」`
		};
		r.add(t.id);
		let e = n.get(t.id);
		if (!e) return {
			ok: !1,
			why: `图上编号「${t.id}」的，资料里没有`
		};
		i.push([t, e]);
	}
	let a = ([e, t]) => {
		let n = new Set(t.names.map(bl).filter(Boolean));
		return e.names.map(bl).some((e) => !!e && n.has(e));
	}, o = i.filter(([e]) => e.names.some((e) => bl(e)));
	if (o.length === i.length) {
		let e = i.find((e) => !a(e));
		return e ? {
			ok: !1,
			why: `编号「${e[0].id}」图上叫「${e[0].names[0]}」，资料里叫「${e[1].names[0] ?? ""}」`
		} : {
			ok: !0,
			by: "name",
			pairs: i
		};
	}
	let s = o.find((e) => !a(e));
	if (s) return {
		ok: !1,
		why: `编号「${s[0].id}」图上叫「${s[0].names[0]}」，资料里叫「${s[1].names[0] ?? ""}」`
	};
	if (o.length && i.every(([e, t]) => e.names.some((e) => bl(e)) || !t.names.some((e) => bl(e)))) return {
		ok: !0,
		by: "name",
		pairs: i
	};
	let c = t.filter((e) => !!e.at);
	if (!c.length || i.some(([e, t]) => !e.at || !t.at)) return {
		ok: !1,
		why: "只有编号相同，没有名字或位置能核对"
	};
	for (let [e, t] of i) {
		let n = Math.hypot(e.at[0] - t.at[0], e.at[1] - t.at[1]);
		if (n > (e.reach ?? 0)) return {
			ok: !1,
			why: `编号「${e.id}」的位置对不上`
		};
		if (c.some((r) => r.id !== t.id && Math.hypot(e.at[0] - r.at[0], e.at[1] - r.at[1]) <= n * 2)) return {
			ok: !1,
			why: `编号「${e.id}」旁边不止一条资料，分不清是哪一条`
		};
	}
	return {
		ok: !0,
		by: "place",
		pairs: i
	};
}
function Sl(e, t, n) {
	let r = t && n ? n.width / t.width : 1, i = t && n ? n.height / t.height : 1, a = Math.abs(r - i) <= .002 * Math.max(r, i);
	return e.map((e) => e.at ? {
		...e,
		at: a ? [e.at[0] * r, e.at[1] * i] : void 0
	} : e);
}
function Cl(e, t) {
	let n = e.map((e) => t(e.properties));
	if (n.some((e) => e === null)) return [];
	if (new Set(n).size === n.length) return [{
		label: "",
		ids: e.map((e) => e.id)
	}];
	let r = null;
	for (let t of Object.keys(e[0].properties)) {
		let i = e.map((e) => e.properties[t]);
		if (!i.every((e) => typeof e == "string")) continue;
		let a = new Set(i).size;
		a < e.length && (!r || a < r.n) && new Set(i.map((e, t) => `${e}\n${n[t]}`)).size === e.length && (r = {
			key: t,
			n: a
		});
	}
	if (!r) return [];
	let i = /* @__PURE__ */ new Map();
	return e.forEach((e) => {
		let t = String(e.properties[r.key]);
		i.set(t, [...i.get(t) ?? [], e.id]);
	}), [...i].map(([e, t]) => ({
		label: e,
		ids: t
	}));
}
// src/core/map/wiki-text.ts
var wl = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]?/g, Tl = (e) => e.includes("[[") ? e.replace(wl, (e, t, n) => n?.trim() || t.trim()) : e;
// src/core/map/content/place-text.ts
function El(e) {
	let t = /* @__PURE__ */ new Set();
	for (let [n, r] of Object.entries(e)) if (typeof r == "string" && !n.startsWith("_") && r.includes("[[")) for (let e of r.matchAll(wl)) t.add(e[1].trim());
	return [...t];
}
var Dl = (e) => typeof e._page == "string" ? [e._page] : Object.entries(e).flatMap(([e, t]) => /^(link|article|page|wiki|wiki_?page|link_?page)$/i.test(e) && typeof t == "string" && t.trim() && !/^https?:/i.test(t.trim()) ? [t.trim()] : []), Ol = /\[([^\]\n]*)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi, kl = /<a\b[^>]*?\bhref\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, Al = /(?<!\[)\[(https?:\/\/[^\s\]]+)\s+([^\]\n]+)\]/gi, jl = (e) => {
	let t = [], n = (e, r) => {
		if (typeof e == "string") {
			if (/^https?:\/\/\S+$/i.test(e.trim())) {
				t.push({
					title: "",
					url: e.trim()
				});
				return;
			}
			if (!e.includes("http")) return;
			for (let n of e.matchAll(Ol)) t.push({
				title: n[1],
				url: n[2]
			});
			for (let n of e.matchAll(kl)) t.push({
				title: n[2].replace(/<[^>]*>/g, ""),
				url: n[1].replace(/&amp;/g, "&")
			});
			for (let n of e.matchAll(Al)) t.push({
				title: n[2],
				url: n[1]
			});
			return;
		}
		if (r > 3) return;
		if (Array.isArray(e)) {
			for (let t of e) n(t, r + 1);
			return;
		}
		if (!i(e)) return;
		let a = [e.url, e.href].find((e) => typeof e == "string" && /^https?:\/\//i.test(e.trim())), o = [
			e.title,
			e.label,
			e.name,
			e.text
		].find((e) => typeof e == "string");
		if (a) t.push({
			title: o ?? "",
			url: a.trim()
		});
		else for (let t of Object.values(e)) n(t, r + 1);
	};
	for (let [t, r] of Object.entries(e)) t.startsWith("_") || n(r, 0);
	return t;
};
function Ml(e) {
	let { at: t, forms: n } = Nl(e);
	return (e) => {
		let r;
		try {
			r = new URL(e);
		} catch {
			return null;
		}
		for (let [e, i] of r.searchParams) {
			let a = n.has(`${r.origin}${r.pathname}\n${e}`) ? t.get(i) : void 0;
			if (a !== void 0) return a;
		}
		return null;
	};
}
function Nl(e) {
	let t = new Map(e.map((e, t) => [e.id.startsWith("#") && e.value.编号 !== void 0 ? String(e.value.编号) : e.id, t])), n = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		for (let r of jl(e.value)) {
			let e;
			try {
				e = new URL(r.url);
			} catch {
				continue;
			}
			for (let [i, a] of e.searchParams) {
				let o = `${e.origin}${e.pathname}\n${i}`, s = n.get(o);
				s ? s.push({
					from: t,
					title: r.title,
					value: a
				}) : n.set(o, [{
					from: t,
					title: r.title,
					value: a
				}]);
			}
		}
	});
	let r = /* @__PURE__ */ new Map();
	for (let [i, a] of n) {
		let n = a.filter((e) => t.has(e.value));
		if (n.length * 10 < a.length * 9) continue;
		let o = a.filter((e) => t.get(e.value) !== e.from);
		o.filter((n) => bl(n.title) && bl(n.title) === bl(e[t.get(n.value)]?.name ?? "")).length * 2 <= o.length || r.set(i, n);
	}
	return {
		at: t,
		forms: r
	};
}
function Pl(e) {
	let { at: t, forms: n } = Nl(e), r = /* @__PURE__ */ new Map();
	for (let e of n.values()) for (let n of e) {
		let e = t.get(n.value);
		e !== n.from && r.set(`${n.from}/${e}`, {
			from: n.from,
			to: e
		});
	}
	return [...r.values()];
}
// src/core/map/data.ts
var Fl = "trpg-assistant", Il = (e) => !!e && typeof e == "object" && !Array.isArray(e), Ll = hs({
	_id: Q().min(1),
	name: Q(),
	sort: ns().optional(),
	background: hs({ src: Q().nullable().optional() }).optional(),
	flags: Cs(Q(), cs()).optional()
}), Rl = hs({
	_id: Q().min(1),
	name: Q(),
	width: ns().optional(),
	height: ns().optional(),
	levels: fs(cs()).optional(),
	initialLevel: Q().nullable().optional(),
	folder: Q().nullable().optional(),
	sort: ns().optional(),
	flags: Cs(Q(), cs()).optional()
}), zl = hs({
	_id: Q().min(1),
	name: Q(),
	type: Q(),
	folder: Q().nullable().optional(),
	description: Q().nullable().optional(),
	sorting: Q().optional(),
	sort: ns().optional()
}), Bl = hs({
	id: Q().min(1),
	name: Q().min(1),
	members: fs(Q().min(1)).min(1)
}), Vl = hs({
	who: Q().min(1),
	at: Q().optional(),
	radius: ns().min(.001).max(.8).optional(),
	scene: Q().min(1),
	level: Q().optional(),
	point: ms({
		x: ns(),
		y: ns()
	}).optional()
}), Hl = [
	"scenes",
	"layers",
	"journal",
	"folders",
	"positions",
	"groups"
];
function Ul() {
	return {
		scenes: [],
		layers: [],
		journal: [],
		folders: [],
		positions: [],
		groups: []
	};
}
function Wl(e) {
	let t = [];
	if (e == null) return {
		block: Ul(),
		problems: t
	};
	if (!Il(e)) return {
		block: Ul(),
		problems: ["map"]
	};
	let n = {
		...e,
		...Ul()
	};
	for (let r of Hl) {
		let i = e[r];
		i !== void 0 && (Array.isArray(i) ? n[r] = i : t.push(`map.${r}`));
	}
	return {
		block: n,
		problems: t
	};
}
function Gl(e) {
	let { block: t, problems: n } = Wl(e), r = [];
	t.scenes.forEach((e, t) => {
		let i = Rl.safeParse(e);
		i.success ? r.push(i.data) : n.push(`map.scenes.${t}`);
	});
	let i = [];
	t.positions.forEach((e, t) => {
		let r = Vl.safeParse(e);
		r.success ? i.push(r.data) : n.push(`map.positions.${t}`);
	});
	let a = [];
	return t.folders.forEach((e, t) => {
		let r = zl.safeParse(e);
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
function Kl(e) {
	let t = e?.flags?.[Fl];
	return Il(t) ? t : {};
}
var ql = (e) => {
	let t = Kl(e).parent;
	return typeof t == "string" && t ? t : null;
};
function Jl(e) {
	let t = [];
	for (let n of e.levels ?? []) {
		let e = Ll.safeParse(n);
		e.success && t.push(e.data);
	}
	return t.map((e, t) => ({
		l: e,
		i: t
	})).sort((e, t) => (e.l.sort ?? 0) - (t.l.sort ?? 0) || e.i - t.i).map((e) => e.l);
}
var Yl = (e) => typeof e.background?.src == "string" && e.background.src ? e.background.src : null, Xl = (e) => {
	let t = Kl(e).playerImage;
	return typeof t == "string" && t ? t : null;
}, Zl = (e) => !!Yl(e) || Il(Kl(e).tiles), Ql = (e) => !Jl(e).some(Zl);
function $l(e) {
	let t = Jl(e);
	return t.find((t) => t._id === e.initialLevel) ?? t[0] ?? null;
}
var eu = "party", tu = "trpgDefaultAtlas", nu = "默认地图集";
function ru(e, t, n = 0) {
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
// src/core/map/html-doc.ts
var iu = /* @__PURE__ */ new Set([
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
]), au = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/y;
function ou(e) {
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
		au.lastIndex = n;
		let t = au.exec(e);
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
		if (iu.has(c) || s.trim().endsWith("/")) {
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
// src/core/map/note-tags.ts
var su = (e) => !!e && typeof e == "object" && !Array.isArray(e), cu = encodeURIComponent, lu = (e) => e.replace(/\|/g, "｜").replace(/\{/g, "｛").replace(/\}/g, "｝"), uu = (e, t) => e === t || e === lu(t) || e === t.replace(/\|/g, "｜").replace(/\{/g, "（").replace(/\}/g, "）");
function du(e) {
	switch (e.kind) {
		case "note": return `trpg:note/${cu(e.note)}${e.page ? `/${cu(e.page)}` : ""}`;
		case "item": return `trpg:item/${cu(e.actor)}${e.item ? `/${cu(e.item)}` : ""}`;
		case "person": return `trpg:person/${cu(e.person)}`;
		case "file": return `trpg:file/${e.file}`;
		case "entry": return `trpg:entry/${cu(e.set)}/${cu(e.prop)}/${cu(e.hash)}`;
		case "embedded": return `trpg:embedded/${cu(e.scene)}/${cu(e.field)}/${cu(e.id)}`;
		case "heading": return `trpg:heading/${cu(e.note)}/${cu(e.page)}/${cu(e.heading)}`;
		case "feature": return `trpg:feature/${cu(e.layer)}${e.feature ? `/${cu(e.feature)}` : ""}`;
		case "scene": return `trpg:scene/${cu(e.scene)}`;
	}
}
var fu = (e, t) => `{@link ${lu(e)}|${du(t)}}`;
function pu(e) {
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
var mu = (e) => e.kind === "scene" ? `scene:${e.scene}` : e.kind === "feature" ? e.feature ? `${e.layer}/${e.feature}` : e.layer : null;
function hu(e) {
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
var gu = "fvtt:", _u = (e) => gu + cu(e);
function vu(e) {
	if (!e.startsWith("fvtt:")) return null;
	try {
		return decodeURIComponent(e.slice(5));
	} catch {
		return null;
	}
}
var yu = (e) => e.type === "trpgCard" && typeof e.ref == "string" ? "ref" : typeof e.t == "string" && typeof e.to == "string" ? "to" : null, bu = /\{@link ([^|}]*)\|(trpg:[^}|]*)\}/g;
function xu(e) {
	let t = [];
	for (let n of e.matchAll(bu)) {
		let e = pu(n[2]);
		e && t.push({
			text: n[1],
			target: e
		});
	}
	return t;
}
function Su(e, t = []) {
	if (typeof e == "string") t.push(...xu(e));
	else if (Array.isArray(e)) for (let n of e) Su(n, t);
	else if (su(e)) {
		let n = yu(e), r = n ? pu(String(e[n])) : null;
		r && t.push({
			text: String((n === "ref" ? e.name : e.t) ?? ""),
			target: r
		});
		for (let n of Object.values(e)) Su(n, t);
	}
	return t;
}
function Cu(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(bu, (e, n, r) => {
		let i = pu(r), a = i ? t(i) : void 0;
		return a ? `{@link ${n}|${du(a)}}` : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((n, i) => {
				let a = r(n);
				a !== n && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (su(e)) {
			let n = null, i = yu(e), a = i ? pu(String(e[i])) : null, o = a ? t(a) : void 0;
			i && o && (n = {
				...e,
				[i]: du(o)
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
var wu = /\{@(link|area) ([^|}]*)\|([^}]*)\}/g, Tu = (e, t) => `{@${e} |${t}}`;
function Eu(e, t = []) {
	if (typeof e == "string") {
		if (e.includes("{@")) for (let n of e.matchAll(wu)) t.push(Tu(n[1], n[3]));
	} else if (Array.isArray(e)) for (let n of e) Eu(n, t);
	else if (su(e)) {
		let n = yu(e);
		n && t.push(Tu("link", String(e[n])));
		for (let n of Object.values(e)) Eu(n, t);
	}
	return t;
}
function Du(e, t) {
	let n = (e) => {
		if (typeof e == "string") return e.includes("{@") ? e.replace(wu, (e, n, r, i) => {
			let a = t(Tu(n, i), r);
			return a === void 0 ? e : `{@${n} ${lu(a)}|${i}}`;
		}) : e;
		if (Array.isArray(e)) {
			let t = null;
			return e.forEach((r, i) => {
				let a = n(r);
				a !== r && ((t ??= [...e])[i] = a);
			}), t ?? e;
		}
		if (!su(e)) return e;
		let r = null, i = yu(e), a = i === "ref" ? "name" : "t", o = i ? t(Tu("link", String(e[i])), String(e[a] ?? "")) : void 0;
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
function Ou(e, t) {
	let n = (e) => e.includes("{@link ") ? e.replace(bu, (e, n, r) => {
		let i = pu(r);
		return i && t(i) ? "" : e;
	}) : e, r = (e) => {
		if (typeof e == "string") return n(e);
		if (Array.isArray(e)) {
			let n = e.filter((e) => {
				let n = su(e) ? yu(e) : null, r = n ? pu(String(e[n])) : null;
				return !(r && t(r));
			}), i = n.length === e.length ? null : n;
			return n.forEach((e, t) => {
				let a = r(e);
				a !== e && ((i ??= [...n])[t] = a);
			}), i ?? e;
		}
		if (su(e)) {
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
// src/core/map/note-table.ts
var ku = (e) => !!e && typeof e == "object" && !Array.isArray(e), Au = (e) => Array.isArray(e) ? e.filter(ku) : [];
function ju(e) {
	return ku(e) && e.type === "trpgRow" && typeof e.source == "string" && e.source && typeof e.item == "string" && e.item && typeof e.id == "string" ? {
		type: "trpgRow",
		source: e.source,
		item: e.item,
		id: e.id
	} : null;
}
function Mu(e) {
	if (!ku(e) || e.type !== "trpgTable" || typeof e.source != "string" || !e.source || typeof e.item != "string" || !e.item) return null;
	let t = Array.isArray(e.cols) ? e.cols.filter((e) => typeof e == "string") : [], n = (e) => typeof e == "string", r = Au(e.filter).flatMap((e) => n(e.has) || n(e.is) ? [{
		...n(e.col) ? { col: e.col } : {},
		...n(e.has) ? { has: e.has } : {},
		...n(e.is) ? { is: e.is } : {}
	}] : []), i = Au(e.sort).flatMap((e) => n(e.col) ? [{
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
function Nu(e, t = []) {
	if (Array.isArray(e)) for (let n of e) Nu(n, t);
	else if (ku(e)) {
		let n = Mu(e) ?? ju(e);
		if (n) t.push(n);
		else for (let n of Object.values(e)) n && typeof n == "object" && Nu(n, t);
	}
	return t;
}
var Pu = (e) => ku(e.flags) && ku(e.flags["trpg-assistant"]) ? e.flags[Fl].entries : void 0;
function Fu(e, t) {
	return Au(e).flatMap((e) => Au(e.pages).flatMap((n) => Nu(Pu(n)).some((e) => e.source === t) ? [{
		note: String(e._id ?? ""),
		name: String(e.name ?? ""),
		page: String(n._id ?? "")
	}] : []));
}
function Iu(e, t) {
	if (Array.isArray(e)) {
		let n = null;
		return e.forEach((r, i) => {
			let a = Iu(r, t);
			a !== r && ((n ??= [...e])[i] = a);
		}), n ?? e;
	}
	if (!ku(e)) return e;
	if ((e.type === "trpgTable" || e.type === "trpgRow") && typeof e.source == "string") {
		let n = t(e.source);
		return n && n !== e.source ? {
			...e,
			source: n
		} : e;
	}
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = Iu(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function Lu(e, t) {
	if (Array.isArray(e)) {
		let n = e.filter((e) => !ku(e) || e.type !== "trpgTable" && e.type !== "trpgRow" || !t.has(String(e.source))).map((e) => Lu(e, t));
		return n.length === e.length && n.every((t, n) => t === e[n]) ? e : n;
	}
	if (!ku(e)) return e;
	let n = null;
	for (let [r, i] of Object.entries(e)) {
		if (!i || typeof i != "object") continue;
		let a = Lu(i, t);
		a !== i && ((n ??= { ...e })[r] = a);
	}
	return n ?? e;
}
function Ru(e, t) {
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
function zu(e, t, n) {
	let r = new Map(e.map((e) => [e.id, e])), i = new Set(t.map((e) => e.id)), a = [], o = (e) => {
		let t = r.get(e);
		t && !i.has(e) && t.uses?.some((e) => e.as === "table") && (i.add(e), a.push(t), s(t));
	}, s = (e) => {
		for (let t of Object.keys(e.view ?? {})) for (let n of lh(e, t)) o(n.to.source);
	};
	t.forEach(s);
	for (let e of Nu(n.map((e) => Au(e.pages).map(Pu)))) o(e.source);
	return a;
}
// src/core/map/note-doc.ts
var Bu = (e) => !!e && typeof e == "object" && !Array.isArray(e), Vu = (e, t) => Object.keys(e).every((e) => t.includes(e)), Hu = (e, t) => {
	let n = Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e)));
	return Object.keys(n).length ? n : null;
}, Uu = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], Wu = {
	secret: "trpgSecret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, Gu = {
	trpgSecret: "secret",
	b: "bold",
	bold: "bold",
	i: "italic",
	italic: "italic",
	u: "underline",
	underline: "underline",
	s: "strike",
	strike: "strike"
}, Ku = {
	secret: "secret",
	bold: "b",
	italic: "i",
	underline: "u",
	strike: "s"
}, qu = Object.fromEntries(Object.entries(Ku).map(([e, t]) => [t, e])), Ju = "trpgChecklist", Yu = "list-decimal", Xu = (e) => {
	let t = Uu.filter((t) => e.includes(t));
	return t.length ? t.map((e) => ({ type: e })) : void 0;
}, Zu = (e) => Uu.filter((t) => e.marks?.some((e) => e.type === t)), Qu = (e, t) => {
	let n = Xu(t);
	return n ? {
		...e,
		marks: n
	} : e;
}, $u = (e, t) => e.split("\n").flatMap((e, n) => [...n ? [Qu({ type: "hardBreak" }, t)] : [], ...e ? [Qu({
	type: "text",
	text: e
}, t)] : []]), ed = /^\{@dc [^{}]*\}$/, td = /^\{@(?:skill|actSave) [^{}]*\}$/, nd = (e, t) => Zu(e).join() === Zu(t).join();
function rd(e) {
	let t = [];
	for (let n of e) {
		let e = t.at(-1), r = t.at(-2);
		n.type === "pill" && td.test(String(n.attrs?.raw)) && e?.type === "text" && e.text === " " && r?.type === "pill" && ed.test(String(r.attrs?.raw)) && nd(r, n) && nd(e, n) ? t.splice(-2, 2, {
			...r,
			attrs: {
				...r.attrs,
				raw: `${String(r.attrs.raw)} ${String(n.attrs.raw)}`
			}
		}) : t.push(n);
	}
	return t;
}
function id(e, n) {
	return t(e).flatMap((e) => {
		if (e.kind === "text") return $u(e.text, n);
		let t = Gu[e.tag];
		if (t && e.content) return id(e.content, n.includes(t) ? n : [...n, t]);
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
		return [Qu({
			type: "pill",
			attrs: {
				raw: `{@${e.tag}${e.content ? ` ${e.content}` : ""}}`,
				text: null
			}
		}, n)];
	});
}
var ad = (e) => rd(id(e, []));
function od(e) {
	let t = "", n = [];
	for (let r of e) {
		let e = Zu(r), i = 0;
		for (; i < n.length && n[i] === e[i];) i++;
		for (; n.length > i;) n.pop(), t += "}";
		for (let r of e.slice(i)) n.push(r), t += `{@${Wu[r]} `;
		t += r.type === "text" ? r.text ?? "" : r.type === "hardBreak" ? "\n" : r.type === "hiddenText" ? `{@trpgHidden ${Number(r.attrs?.n)}|${Number(r.attrs?.len)}}` : String(r.attrs?.raw ?? "");
	}
	return t + "}".repeat(n.length);
}
function sd(e) {
	let t = [];
	for (let n of rd((e ?? []).filter((e) => e.type !== "text" || e.text))) {
		let e = Zu(n).join("+");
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
var cd = (e, t) => JSON.stringify(sd(e)) === JSON.stringify(sd(t));
function ld(e) {
	let t = e ?? [];
	if (t.some((e) => e.type === "pill" && e.attrs?.text)) return null;
	let n = od(t);
	return cd(ad(n), t) ? n : null;
}
function ud(e) {
	let t = /^\{@link [^|]*\|([^|}]*)\}$/.exec(e);
	if (t) return t[1];
	let n = /^\{@area [^|]*\|([^|}]*)\}$/.exec(e)?.[1];
	return n ? du(hu(n)) : null;
}
function dd(e, t) {
	let n = pu(t), r = n && mu(n), i = lu(e);
	return {
		type: "pill",
		attrs: {
			raw: r ? `{@area ${i}|${r}}` : `{@link ${i}|${t}}`,
			text: i === e ? null : e
		}
	};
}
var fd = (e, t) => t.reduceRight((e, t) => `{@${Wu[t]} ${e}}`, e);
function pd(e) {
	let t = [];
	for (let n of rd(e)) {
		let e = Zu(n).map((e) => Ku[e]), r = e.length ? { m: e } : {};
		if (n.type === "text" || n.type === "hardBreak") {
			let i = n.type === "text" ? n.text ?? "" : "\n", a = t.at(-1);
			a && typeof a.t == "string" && a.to === void 0 && JSON.stringify(a.m ?? []) === JSON.stringify(e) ? a.t += i : t.push({
				t: i,
				...r
			});
			continue;
		}
		let i = n.type === "pill" && typeof n.attrs?.text == "string" ? n.attrs.text : null, a = i === null ? null : ud(String(n.attrs?.raw));
		t.push(a === null ? { raw: fd(n.type === "pill" ? String(n.attrs?.raw) : od([n]), n.type === "pill" ? Zu(n) : []) } : {
			t: i,
			...r,
			to: a
		});
	}
	return t;
}
function md(e) {
	return rd(e.flatMap((e) => {
		if (!Bu(e)) return [];
		if (typeof e.raw == "string") return id(e.raw, []);
		if (typeof e.t != "string") return [];
		let t = (Array.isArray(e.m) ? e.m : []).map((e) => qu[String(e)]).filter((e) => !!e);
		return typeof e.to == "string" ? [Qu(dd(e.t, e.to), t)] : $u(e.t, t);
	}));
}
var hd = (e) => Bu(e) && e.type === "trpgText" && Array.isArray(e.runs), gd = (e) => ld(e) ?? {
	type: "trpgText",
	runs: pd(e ?? [])
}, _d = (e) => typeof e == "string" || hd(e), vd = (e) => typeof e == "string" ? ad(e) : md(e.runs), yd = (e, t, n) => ({
	type: e,
	...n ? { attrs: n } : {},
	...t.length ? { content: [...t] } : {}
}), bd = (e) => yd("paragraph", e), xd = () => ({ type: "paragraph" }), Sd = (e) => e.style === void 0 || e.style === "" ? "bulletList" : e.style === "list-decimal" ? "orderedList" : e.style === "trpgChecklist" ? "taskList" : null, Cd = /* @__PURE__ */ new Set([
	"bulletList",
	"orderedList",
	"taskList"
]);
function wd(e) {
	if (!Bu(e) || e.type !== "list" || !Array.isArray(e.items) || !e.items.length || !Vu(e, [
		"type",
		"items",
		"style",
		"start"
	])) return null;
	let t = Sd(e), n = t === "taskList";
	if (!t || e.start !== void 0 && t !== "orderedList") return null;
	let r = [];
	for (let t of e.items) if (Bu(t) && t.type === "list") {
		let e = wd(t);
		if (!e || !r.length) return null;
		r.at(-1).content.push(e);
	} else if (n) {
		if (!Bu(t) || t.type !== "item" || !_d(t.entry) || typeof t.checked != "boolean" || !Vu(t, [
			"type",
			"entry",
			"checked"
		])) return null;
		r.push({
			type: "taskItem",
			attrs: { checked: t.checked },
			content: [bd(vd(t.entry))]
		});
	} else {
		if (!_d(t)) return null;
		r.push({
			type: "listItem",
			content: [bd(vd(t))]
		});
	}
	return {
		type: t,
		...typeof e.start == "number" ? { attrs: { start: e.start } } : {},
		content: r
	};
}
function Td(e) {
	let t = e.type === "taskList", n = Number(e.attrs?.start ?? 1);
	return {
		type: "list",
		...e.type === "orderedList" ? {
			style: Yu,
			...n === 1 ? {} : { start: n }
		} : t ? { style: Ju } : {},
		items: (e.content ?? []).flatMap((e) => {
			let [n, ...r] = e.content ?? [], i = gd(n?.content);
			return [t ? {
				type: "item",
				entry: i,
				checked: e.attrs?.checked === !0
			} : i, ...r.map(Td)];
		})
	};
}
function Ed(e) {
	if (!Bu(e)) return "";
	let t = (t) => e.pad ? String(t).padStart(2, "0") : String(t);
	return typeof e.exact == "number" ? t(e.exact) : typeof e.min == "number" ? `${t(e.min)}–${t(e.max)}` : "";
}
function Dd(e) {
	let t = (e, t, n = 1) => ({
		content: [bd(e)],
		span: n,
		cell: t
	});
	if (typeof e == "string") return t(ad(e), null);
	if (typeof e == "number") return t($u(String(e), []), { num: e });
	if (!Bu(e)) return t([], { as: e });
	if (e.type !== "cell" && e.type !== "cellHeader") return {
		content: Hd(Ud([qd(e)])),
		span: 1,
		cell: { block: !0 }
	};
	if (e.type === "cell" && hd(e.entry) && Vu(e, ["type", "entry"])) return t(md(e.entry.runs), null);
	let n = typeof e.width == "number" && e.width > 1 ? e.width : 1, r = Hu(e, ["entry"]);
	return e.entry === void 0 ? t($u(Ed(e.roll), []), {
		meta: r,
		bare: !0
	}, n) : _d(e.entry) ? t(vd(e.entry), { meta: r }, n) : {
		content: typeof e.entry == "number" ? [bd($u(String(e.entry), []))] : Hd(Ud([qd(e.entry)])),
		span: n,
		cell: {
			meta: r,
			...typeof e.entry == "number" ? { num: e.entry } : {}
		}
	};
}
function Od(e) {
	let t = Bu(e.attrs?.cell) ? e.attrs.cell : {}, n = e.content ?? [], r = n.length === 1 && n[0].type === "paragraph", i = r ? gd(n[0].content) : ef(n), a = typeof t.num == "number" && i === String(t.num);
	return Bu(t.meta) ? t.bare && i === Ed(t.meta.roll) ? { ...t.meta } : {
		...t.meta,
		entry: a ? t.num : r ? i : i.length === 1 ? i[0] : {
			type: "entries",
			entries: i
		}
	} : t.block && !r && i.length === 1 ? i[0] : a ? t.num : r ? typeof i == "string" ? i : {
		type: "cell",
		entry: i
	} : {
		type: "cell",
		entry: {
			type: "entries",
			entries: i
		}
	};
}
var kd = (e) => e.reduce((e, t) => e + (Bu(t) && typeof t.width == "number" && t.width > 1 ? t.width : 1), 0);
function Ad(e) {
	if (!Bu(e) || e.type !== "table" || !Array.isArray(e.rows) || e.caption !== void 0 && typeof e.caption != "string" || e.colLabels !== void 0 && !Array.isArray(e.colLabels) || e.colStyles !== void 0 && !Array.isArray(e.colStyles) || e.colLabelRows !== void 0 && !(Array.isArray(e.colLabelRows) && e.colLabelRows.every(Array.isArray))) return null;
	let t = e.colLabelRows, n = t ?? (e.colLabels?.length ? [e.colLabels] : []), r = e.colStyles ?? [], i = [];
	for (let t of e.rows) if (Array.isArray(t)) i.push({
		cells: t,
		row: null
	});
	else if (Bu(t) && Array.isArray(t.row)) i.push({
		cells: t.row,
		row: Hu(t, ["row"])
	});
	else return null;
	let a = Math.max(0, ...n.map(kd), ...i.map((e) => kd(e.cells)));
	if (!a || !n.length && !i.length) return null;
	let o = (e, t, n, i) => {
		let o = [], s = 0, c = (t) => {
			o.push({
				type: e,
				attrs: {
					colStyle: typeof r[s] == "string" ? r[s] : null,
					...t.span > 1 ? { colspan: t.span } : {},
					cell: t.cell
				},
				content: t.content
			}), s += t.span;
		};
		for (let e of t) c(Dd(e));
		for (; s < a;) c({
			content: [xd()],
			span: 1,
			cell: { pad: !0 }
		});
		return {
			type: "tableRow",
			...n || i !== void 0 ? { attrs: {
				row: n,
				...i === void 0 ? {} : { head: i }
			} } : {},
			content: o
		};
	}, s = [...n.map((e, n) => o("tableHeader", e, null, t ? n : void 0)), ...i.map((e) => o("tableCell", e.cells, e.row))];
	return {
		type: "table",
		attrs: {
			caption: typeof e.caption == "string" ? e.caption : null,
			meta: Hu(e, [
				"type",
				"caption",
				"colLabels",
				"colLabelRows",
				"colStyles",
				"rows"
			])
		},
		content: s
	};
}
var jd = [
	"intro",
	"outro",
	"footnotes"
], Md = "trpgTableText";
function Nd(e) {
	let t = jd.filter((t) => Array.isArray(e[t]) && e[t].length);
	if (!t.length) return null;
	let n = Ad(Object.fromEntries(Object.entries(e).filter(([e]) => !t.includes(e))));
	if (!n) return null;
	let r = (t) => yd("group", e[t].map(Rd), {
		data: { type: t },
		key: "entries"
	});
	return yd("group", [
		...t.includes("intro") ? [r("intro")] : [],
		n,
		...t.filter((e) => e !== "intro").map(r)
	], {
		data: {
			type: Md,
			keys: Object.keys(e).filter((e) => t.includes(e))
		},
		key: "entries"
	});
}
function Pd(e) {
	let t = e.content ?? [], n = t.find((e) => e.type === "table"), r = (e) => String(e.attrs?.data?.type ?? ""), i = new Map(t.filter((e) => jd.includes(r(e))).map((e) => [r(e), (e.content ?? []).map((e) => Yd(e))])), a = t.filter((e) => e !== n && !i.has(r(e))).map((e) => Yd(e));
	return n ? {
		...Fd(n),
		...Object.fromEntries(i)
	} : {
		type: "entries",
		entries: [...[...i.values()].flat(), ...a]
	};
}
function Fd(e) {
	let t = e.content ?? [], n = (e) => !!e.content?.length && e.content.every((e) => e.type === "tableHeader"), r = 0;
	for (; r < t.length && n(t[r]) && (!r || t[r].attrs?.head != null);) r++;
	let i = (e) => (e.content ?? []).filter((e) => !(Bu(e.attrs?.cell) && e.attrs.cell.pad && e.content?.length === 1 && tf(e.content[0]))).map(Od), a = (e) => Bu(e.attrs?.row) ? {
		...e.attrs.row,
		row: i(e)
	} : i(e), o = [];
	for (let e of t[0]?.content ?? []) {
		o.push(typeof e.attrs?.colStyle == "string" ? e.attrs.colStyle : "");
		for (let t = 1; t < Number(e.attrs?.colspan ?? 1); t++) o.push("");
	}
	let s = r > 1 || t[0]?.attrs?.head != null ? { colLabelRows: t.slice(0, r).map(i) } : r ? { colLabels: i(t[0]) } : {};
	return {
		type: "table",
		...typeof e.attrs?.caption == "string" && e.attrs.caption ? { caption: e.attrs.caption } : {},
		...Bu(e.attrs?.meta) ? e.attrs.meta : {},
		...s,
		...o.some(Boolean) ? { colStyles: o } : {},
		rows: t.slice(r).map(a)
	};
}
var Id = {
	list: {
		key: "items",
		list: !0
	},
	gallery: {
		key: "images",
		list: !0
	},
	wrapper: {
		key: "wrappeds",
		list: !0
	},
	tableGroup: {
		key: "tables",
		list: !0
	},
	flowchart: {
		key: "blocks",
		list: !0
	},
	flowBlock: { key: "entries" },
	optfeature: { key: "entries" },
	variant: { key: "entries" },
	variantInner: { key: "entries" },
	variantSub: { key: "entries" },
	homebrew: { key: "entries" },
	inlineBlock: { key: "entries" },
	inline: { key: "entries" },
	entries: { key: "entries" },
	section: { key: "entries" },
	item: { key: "entries" },
	itemSub: { key: "entries" },
	itemSpell: { key: "entries" },
	options: {
		key: "entries",
		list: !0
	},
	abilityGeneric: { key: "text" }
};
function Ld(e) {
	let t = Id[typeof e.type == "string" ? e.type : e.entries === void 0 ? "" : "entries"];
	if (!t) return null;
	let n = (t.key === "text" || t.key === "entries") && e[t.key] === void 0 && e.entry !== void 0 ? "entry" : t.key, r = e[n], i = n === "entry" || n === "text";
	if (r !== void 0 && !i && !Array.isArray(r) || e.name !== void 0 && typeof e.name != "string") return null;
	let a = r === void 0 ? [] : Array.isArray(r) ? r : [r], o = t.list || i ? a.map(Rd) : Jd(a, 0), s = typeof e.name == "string" ? [yd("groupName", ad(e.name))] : [], c = typeof e.prerequisite == "string" && e.prerequisite ? [Wd(`先决条件：${e.prerequisite}`)] : [];
	return yd("group", [
		...s,
		...c,
		...o
	], {
		data: Hu(e, ["name", n]) ?? {},
		key: r === void 0 ? null : n
	});
}
function Rd(e) {
	return (Bu(e) && e.type !== "list" ? Ld(e) : null) ?? qd(e);
}
function zd(e) {
	let t = Bu(e.attrs?.data) ? e.attrs.data : {}, n = typeof e.attrs?.key == "string" ? e.attrs.key : null, [r, ...i] = e.content ?? [], a = r?.type === "groupName", o = (a ? i : e.content ?? []).filter((e) => e.type !== "shownText"), s = a ? { name: Zd(r) } : {}, c = Id[String(t.type ?? "entries")];
	if (n === null && !o.length) return {
		...t,
		...s
	};
	let l = n === "entry" || n === "text", u = c?.list || l ? o.map(Yd) : o.length ? ef(o) : [];
	return l ? {
		...t,
		...s,
		...u.length === 1 && typeof u[0] == "string" ? { [n]: u[0] } : { entries: u }
	} : {
		...t,
		...s,
		[n ?? c?.key ?? "entries"]: u
	};
}
var Bd = /* @__PURE__ */ new Set(["quote", "insetReadaloud"]), Vd = (e) => Bu(e) && (e.type === "entries" || e.type === "section") && Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string");
function Hd(e) {
	let t = (e) => bd((e ?? []).map((e) => Qu(e, [...Zu(e), "bold"])));
	return e.flatMap((e) => e.type === "heading" ? [t(e.content)] : e.type === "callout" || e.type === "quote" ? Hd(e.content ?? []) : e.type === "secretBlock" ? [{
		...e,
		type: "secretInner",
		content: Gd(Kd(Hd(e.content ?? [])))
	}] : e.type === "group" || e.type === "groupInner" ? [{
		...e,
		type: "groupInner",
		content: (e.content ?? []).flatMap((e) => e.type === "groupName" ? [e] : Hd([e]))
	}] : [e]);
}
function Ud(e) {
	return e.map((e) => {
		let t = e.content && Ud(e.content);
		if (e.type !== "callout" && e.type !== "quote") return t ? {
			...e,
			content: t
		} : e;
		let { by: n, ...r } = Bu(e.attrs?.meta) ? e.attrs.meta : {}, i = typeof r.from == "string" && r.from ? [Wd(`—— ${r.from}`)] : [];
		return yd("group", [...t ?? [], ...i], {
			data: {
				type: e.type === "callout" ? "inset" : String(e.attrs?.kind ?? "quote"),
				...r
			},
			key: "entries"
		});
	});
}
var Wd = (e) => ({
	type: "shownText",
	attrs: { text: e }
}), Gd = (e) => e.length ? e : [xd()], Kd = (e) => e.flatMap((e) => e.type === "secretBlock" || e.type === "secretInner" ? Kd(e.content ?? []) : [e]);
function qd(e) {
	let t = {
		type: "raw",
		attrs: { data: e }
	};
	if (_d(e)) return bd(vd(e));
	if (!Bu(e)) return typeof e == "number" ? bd([{
		type: "text",
		text: String(e)
	}]) : t;
	switch (e.type) {
		case "list": return wd(e) ?? Ld(e) ?? t;
		case "table": return Nd(e) ?? Ad(e) ?? t;
		case "hr": return Vu(e, ["type"]) ? { type: "horizontalRule" } : t;
		case "image": return Bu(e.href) ? {
			type: "image",
			attrs: { data: e }
		} : t;
		case "statblock":
		case "trpgCard": return {
			type: "card",
			attrs: { data: e }
		};
		case "trpgTable": return Mu(e) ? {
			type: "dataTable",
			attrs: { data: e }
		} : t;
		case "trpgRow": return ju(e) ? {
			type: "dataTable",
			attrs: { data: e }
		} : t;
		case "trpgSecret": return Array.isArray(e.entries) ? {
			type: "secretBlock",
			content: Gd(Kd(Jd(e.entries, 0)))
		} : t;
		case "trpgHidden": return {
			type: "hiddenBlock",
			attrs: { n: Number(e.n) || 0 }
		};
		case "inset": return Array.isArray(e.entries) && (e.name === void 0 || typeof e.name == "string") ? {
			type: "callout",
			attrs: { meta: Hu(e, [
				"type",
				"name",
				"entries"
			]) },
			content: Gd([...e.name ? [bd(ad(e.name).map((e) => Qu(e, [...Zu(e), "bold"])))] : [], ...Hd(Ud(e.entries.map(Rd)))])
		} : t;
		case "quote":
		case "insetReadaloud": return Array.isArray(e.entries) && (e.by === void 0 || typeof e.by == "string") ? {
			type: "quote",
			attrs: {
				kind: e.type,
				meta: Hu(e, [
					"type",
					"by",
					"entries"
				])
			},
			content: Gd([
				...typeof e.name == "string" && e.name ? [Wd(e.name)] : [],
				...Hd(Ud(e.entries.map(Rd))),
				...e.by ? [bd(ad(`—— ${e.by}`))] : [],
				...typeof e.from == "string" && e.from ? [Wd(`—— ${e.from}`)] : []
			])
		} : t;
		default: return Ld(e) ?? t;
	}
}
function Jd(e, t) {
	return e.flatMap((e) => {
		if (!Vd(e)) return [qd(e)];
		if (e.name === void 0) return Hu(e, ["type", "entries"]) || !e.entries.some((e) => Vd(e) && e.name !== void 0) ? [Ld(e)] : Jd(e.entries, t + 1);
		let n = t + 1, r = Hu(e, [
			"name",
			"entries",
			...e.type === "entries" ? ["type"] : []
		]);
		return [yd("heading", ad(String(e.name)), {
			level: n === 1 ? 1 : 2,
			depth: n > 2 ? n : null,
			meta: r
		}), ...Jd(e.entries, n)];
	});
}
function Yd(e) {
	let t = () => ef(e.content ?? []);
	switch (e.type) {
		case "paragraph": return gd(e.content);
		case "bulletList":
		case "orderedList":
		case "taskList": return Td(e);
		case "table": return Fd(e);
		case "group":
		case "groupInner": return e.attrs?.data?.type === Md ? Pd(e) : zd(e);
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
			...Bu(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "quote": return {
			type: Bd.has(String(e.attrs?.kind)) ? e.attrs.kind : "quote",
			...Bu(e.attrs?.meta) ? e.attrs.meta : {},
			entries: t()
		};
		case "image":
		case "card":
		case "raw":
		case "dataTable": return structuredClone(e.attrs?.data);
		default: throw Error(`正文里有不认识的块：${e.type}`);
	}
}
var Xd = (e) => e.type === "heading" ? Number(e.attrs?.depth) || (Number(e.attrs?.level) === 1 ? 1 : 2) : 0;
function Zd(e) {
	return ld(e.content) ?? od(Qd(e.content));
}
var Qd = (e) => (e ?? []).map((e) => e.type === "text" ? {
	...e,
	text: lu(e.text ?? "")
} : e.type === "pill" ? {
	...e,
	attrs: {
		...e.attrs,
		text: null
	}
} : e), $d = class {
	runs = /* @__PURE__ */ new Map();
	constructor(e) {
		let t = e.map((e) => Jd([e], 0)), n = t.map((e) => e.map(cf));
		e.forEach((e, r) => {
			if (!n[r].length) return;
			let i = {
				keys: n[r],
				entry: e,
				next: n[r + 1]?.[0] ?? null,
				headed: t[r].some((e) => e.type === "heading"),
				first: Xd(t[r][0])
			}, a = this.runs.get(i.keys[0]);
			a ? a.push(i) : this.runs.set(i.keys[0], [i]);
		});
		for (let e of this.runs.values()) e.sort((e, t) => t.keys.length - e.keys.length);
	}
	find(e, t, n, r) {
		for (let i of this.runs.get(t[n]) ?? []) {
			if (!i.keys.every((e, r) => t[n + r] === e)) continue;
			let a = n + i.keys.length;
			if (!(i.headed && (r && i.first !== 1 || a < e.length && Xd(e[a]) !== 1 && t[a] !== i.next))) return {
				entry: i.entry,
				size: i.keys.length,
				headed: i.headed
			};
		}
		return null;
	}
};
function ef(e, t) {
	let n = [], r = [], i = () => r.at(-1)?.entries ?? n, a = t ? e.map(cf) : [];
	for (let n = 0; n < e.length; n++) {
		let o = t?.find(e, a, n, r.length > 0);
		if (o) {
			o.headed && (r.length = 0), i().push(o.entry), n += o.size - 1;
			continue;
		}
		let s = e[n];
		if (s.type === "shownText") continue;
		if (s.type !== "heading") {
			i().push(Yd(s));
			continue;
		}
		let c = Xd(s);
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
			name: Zd(s),
			...Bu(s.attrs?.meta) ? s.attrs.meta : {},
			entries: []
		};
		i().push(l), r.push({
			depth: c,
			entries: l.entries
		});
	}
	return n.length ? n : [""];
}
var tf = (e) => e?.type === "paragraph" && !e.content?.length, nf = /* @__PURE__ */ new Set(["paragraph", "heading"]);
function rf(e, t) {
	let n = [...e], r = n.length > 1 && tf(n.at(-1)) && !nf.has(n.at(-2).type), i = n.length > 1 && tf(n[0]) && !nf.has(n[1].type);
	if (!r && !i) return n;
	let a = t && (t.length !== 1 || t[0] !== "") ? Jd(t, 0) : [];
	return r && !tf(a.at(-1)) && (n = n.slice(0, -1)), i && !tf(a[0]) && (n = n.slice(1)), n;
}
function af(e) {
	return {
		type: "doc",
		content: Gd(Jd(e?.length ? e : [""], 0))
	};
}
function of(e, t) {
	return t && !t.length && e.content.length === 1 && tf(e.content[0]) ? [] : ef(rf(e.content, t), t ? new $d(t) : void 0);
}
function sf(e) {
	let t = e.attrs ?? {};
	switch (e.type) {
		case "paragraph": return ["p", sd(e.content)];
		case "heading": return [
			"h",
			Xd(e) === 1 ? 1 : 2,
			sd(ld(e.content) === null ? Qd(e.content) : e.content)
		];
		case "taskItem": return [
			"li",
			t.checked === !0,
			(e.content ?? []).map(sf)
		];
		case "orderedList": return [
			"ol",
			Number(t.start ?? 1),
			(e.content ?? []).map(sf)
		];
		case "tableHeader":
		case "tableCell": return [
			e.type,
			t.colStyle || null,
			(e.content ?? []).map(sf),
			Number(t.colspan ?? 1),
			t.cell ?? null
		];
		case "tableRow": return [
			e.type,
			(e.content ?? []).map(sf),
			t.row ?? null,
			t.head ?? null
		];
		case "group":
		case "groupInner": return [
			"g",
			t.data ?? {},
			t.key ?? null,
			(e.content ?? []).map(sf)
		];
		case "groupName": return ["n", sd(e.content)];
		case "table": return [
			"table",
			t.caption || null,
			(e.content ?? []).map(sf),
			t.meta ?? null
		];
		case "callout": return ["box", (e.content ?? []).map(sf)];
		case "quote": return [
			"quote",
			t.kind ?? "quote",
			(e.content ?? []).map(sf)
		];
		case "image":
		case "card":
		case "raw":
		case "dataTable": return [e.type, t.data];
		case "hiddenBlock": return ["hidden", t.n];
		case "secretBlock":
		case "secretInner": return ["secret", (e.content ?? []).map(sf)];
		default: return [e.type, (e.content ?? []).map(sf)];
	}
}
var cf = (e) => JSON.stringify([
	sf(e),
	Xd(e),
	e.attrs?.meta ?? null
]), lf = (e, t) => JSON.stringify(e.content.map(sf)) === JSON.stringify(t.content.map(sf)), uf = (e, t, n) => lf({
	type: "doc",
	content: Gd(rf(e.content, n))
}, af(t)), df = (e) => !!e && typeof e == "object" && !Array.isArray(e), ff = (e) => typeof e == "string" ? e : "", pf = null, mf = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'"
};
function hf(e) {
	return e.includes("&") ? typeof document < "u" ? (pf ??= document.createElement("textarea"), pf.innerHTML = e.replace(/</g, "&lt;"), pf.value) : e.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (e, t, n, r) => r ? mf[r.toLowerCase()] : String.fromCodePoint(t ? parseInt(t, 16) : Number(n))) : e;
}
function gf(e) {
	return typeof DOMParser > "u" ? e : new DOMParser().parseFromString(e, "text/html").body.innerHTML;
}
var _f = null, vf = {}, yf = null;
function bf(e) {
	yf !== e && (yf = e, _f = null, zf.clear());
}
function xf(e, t = vf) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	for (let t of Array.isArray(e.journal) ? e.journal : []) if (df(t) && ff(t._id)) {
		r.set(ff(t._id), ff(t.name));
		for (let e of Array.isArray(t.pages) ? t.pages : []) df(e) && ff(e._id) && n.set(ff(e._id), {
			note: ff(t._id),
			name: ff(e.name)
		});
	}
	for (let t of Array.isArray(e.scenes) ? e.scenes : []) df(t) && ff(t._id) && i.set(ff(t._id), ff(t.name));
	let a = JSON.stringify([
		[...n].map(([e, t]) => [
			e,
			t.note,
			t.name
		]),
		[...r],
		[...i]
	]);
	if (_f?.sign === a && _f.more === t) return _f.env;
	let o = {
		decode: hf,
		tidy: gf,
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
		...t.system ?? yf ? { system: t.system ?? yf } : {}
	};
	return _f = {
		sign: a,
		more: t,
		env: o
	}, o;
}
var Sf = /^(div|article|aside|header|footer|main|section|figure|details|center|nav|form|fieldset|address|hgroup|search)$/, Cf = /^(p|h[1-6]|ul|ol|menu|table|img|blockquote|hr|pre|dl|iframe|video|audio|object|embed|canvas|svg)$/, wf = /^(iframe|video|audio|object|embed|canvas|svg)$/, Tf = /^(script|style|template|noscript|link|meta|title|head)$/, Ef = {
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
}, Df = [
	"secret",
	"bold",
	"italic",
	"underline",
	"strike"
], Of = /([a-zA-Z_:][-\w:.]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g, kf = /([@&])([A-Z][A-Za-z]*)\[([^\]]+)\](?:\{([^}]*)\})?|\[\[(\/[a-zA-Z]+\s)?([\s\S]*?)(\]{2,3})(?:\{([^}]+)\})?/g, Af = /^\/(r|roll|publicroll|pr|gmr|gmroll|broll|blindroll|br|selfroll|sr)$/, jf = {
	Actor: "角色",
	Item: "物品",
	JournalEntry: "日志条目",
	JournalEntryPage: "日志页",
	Macro: "宏",
	RollTable: "随机表",
	Scene: "场景",
	Playlist: "播放列表",
	Cards: "卡牌"
}, Mf = class {
	env;
	constructor(e) {
		this.env = e;
	}
	attrs(e) {
		let t = {};
		for (let n of (e.attrs ?? "").matchAll(Of)) t[n[1].toLowerCase()] ??= this.env.decode(n[3] ?? n[4] ?? n[5] ?? "");
		return t;
	}
	mark(e, t) {
		let n = Df.filter((e) => t.includes(e));
		return n.length ? {
			...e,
			marks: n.map((e) => ({ type: e }))
		} : e;
	}
	link(e, t, n) {
		let r = this.env.resolve(e);
		if (r) return dd(t || this.env.nameOf?.(r) || "链接", du(r));
		let i = e.split("#")[0].split(".").filter(Boolean), a = i.map((e) => !!jf[e]).lastIndexOf(!0), o = i.slice(a >= 0 ? a + 1 : i[0] === "Compendium" ? 3 : -1).join(".").trim();
		return dd(t || (o && !/^[A-Za-z0-9]{16}$/.test(o) ? o : `Foundry 的${a >= 0 ? jf[i[a]] : "内容"}`), _u(n));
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
			if (e[1] === "@" && jf[e[2]]) return this.link(`${e[2]}.${n}`, r, t);
			if (e[1] === "@" && e[2] === "Compendium") return this.link(`Compendium.${n}`, r, t);
			let i = this.env.system?.(t, r);
			return i ? {
				type: "pill",
				attrs: {
					raw: i,
					text: null
				}
			} : dd(r || n, _u(t));
		}
		let n = e[5]?.trim() ?? "", r = e[8]?.trim() || null, i = `${e[6]}${e[7] === "]]]" ? "]" : ""}`.trim();
		if (n ? Af.test(n) : !/^[a-z]+\s/i.test(i)) {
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
		} : dd(r || `${n} ${i}`.trim(), _u(t));
	}
	words(e, t) {
		let n = [], r = (e) => {
			e && n.push(this.mark({
				type: "text",
				text: e
			}, t));
		}, i = 0;
		for (let a of e.matchAll(kf)) r(e.slice(i, a.index)), n.push(this.mark(this.code(a), t)), i = a.index + a[0].length;
		return r(e.slice(i)), n;
	}
	inline(e, t = []) {
		return ou(e).flatMap((e) => {
			let n = (e) => this.words(this.env.decode(e).replace(/[ \t\r\n\f]+/g, " "), t);
			if (e.kind === "text") return n(e.html);
			if (e.kind === "raw") return /^\s*<(?:!--|\/)/.test(e.html) ? n(/^\s+/.exec(e.html)?.[0] ?? "") : [...n(/^\s+/.exec(e.html)?.[0] ?? ""), ...this.inline(e.html.trimStart().replace(/^<[^>]*>/, ""), t)];
			let r = n(/^\s+/.exec(e.html)?.[0] ?? ""), i = e.name, a = e.inner ?? "";
			if (Tf.test(i)) return r;
			if (i === "br") return [...r, this.mark({ type: "hardBreak" }, t)];
			if (i === "img") return [...r, ...this.image(e, null)];
			if (wf.test(i)) return [...r, this.raw(e.html)];
			if (i === "a") return [...r, ...this.anchor(e, a, t)];
			let o = Ef[i];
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
		return /^https?:\/\//i.test(o) ? [this.mark(dd(a || o, o.replace(/[{}|]/g, encodeURIComponent)), n)] : i;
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
				...Pf.test(e) ? { secret: !0 } : {}
			} }
		};
	}
	lines(e) {
		let t = [], n = [], r = () => {
			let e = Lf(n);
			e.length && t.push({
				type: "paragraph",
				content: e
			}), n = [];
		}, i = Lf(e).length === 1;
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
				ref: du(r),
				name: n || this.env.nameOf?.(r) || "",
				view: "full"
			} }
		};
	}
	oneLine(e, t = [], n = 0) {
		let r = [], i = [], a = (e) => {
			e.length && (r.length && r.push({ type: "hardBreak" }), r.push(...e));
		};
		for (let r of this.blocks(e, t, n)) r.type === "paragraph" ? a(r.content ?? []) : r.type === "heading" ? a((r.content ?? []).map((e) => this.mark(e, [...Df.filter((t) => e.marks?.some((e) => e.type === t)), "bold"]))) : i.push(r);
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
		for (let n of ou(e.inner ?? "")) {
			if (n.kind === "el" && (n.name === "ul" || n.name === "ol" || n.name === "menu")) {
				s(this.list(n, t + 1));
				continue;
			}
			if (n.kind === "raw" && !n.html.replace(/<[^>]*>/g, "").trim()) continue;
			let { line: e, blocks: r } = this.oneLine(n.kind === "el" && n.name === "li" ? n.inner ?? "" : n.html, [], t);
			if (e.length || r.length) {
				(e.length || !r.every((e) => Cd.has(e.type))) && a.push({
					type: "listItem",
					content: [e.length ? {
						type: "paragraph",
						content: e
					} : xd()]
				});
				for (let e of r) Cd.has(e.type) ? s([e]) : (o(), i.push(e));
			}
		}
		return o(), i;
	}
	table(e) {
		let t = [], n = [], r = "", i = [], a = -1, o = (e, r) => {
			let o = t[++a] ??= [], s = 0;
			for (let r of ou(e.inner ?? "")) {
				if (r.kind !== "el" || r.name !== "td" && r.name !== "th") continue;
				for (; o[s];) s++;
				let e = this.attrs(r), i = this.oneLine(r.inner ?? ""), c = Math.min(100, Math.max(1, Number(e.colspan) || 1)), l = Math.min(1e3, Math.max(1, Number(e.rowspan) || 1));
				for (let e of i.blocks) if (Cd.has(e.type)) {
					let t = If(e);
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
			for (let n of ou(e)) n.kind === "el" && (n.name === "caption" ? r = Ff(this.oneLine(n.inner ?? "").line) : n.name === "tr" ? o(n, t) : (n.name === "thead" || n.name === "tbody" || n.name === "tfoot") && s(n.inner ?? "", n.name === "thead"));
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
				} : xd()]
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
		for (let o of ou(e)) {
			let e = o.name ?? "";
			if (o.kind === "raw" && !/^\s*<(?:!--|\/)/.test(o.html)) {
				a(), r.push(...this.blocks(o.html.trimStart().replace(/^<[^>]*>/, ""), t, n));
				continue;
			}
			if (o.kind !== "el" || !Cf.test(e) && !Sf.test(e)) {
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
			else if (e === "dl") for (let e of ou(s)) r.push(...e.name === "dt" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : e.name === "dd" ? this.blocks(e.inner ?? "", t) : []);
			else if (wf.test(e)) r.push(this.raw(o.html));
			else if (e === "blockquote") {
				let e = Hd(this.blocks(s, t));
				e.length && r.push({
					type: "quote",
					attrs: {
						kind: "quote",
						meta: null
					},
					content: e
				});
			} else if (e === "figure") r.push(...this.figure(s, t));
			else if (e === "details") for (let e of ou(s)) r.push(...e.name === "summary" ? this.lines(this.inline(e.inner ?? "", [...t, "bold"])) : this.blocks(e.html, t));
			else if (Nf.test(this.attrs(o).class ?? "")) {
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
		let n = ou(e), r = n.find((e) => e.name === "figcaption"), i = this.blocks(n.filter((e) => e !== r).map((e) => e.html).join(""), t), a = r ? this.inline(r.inner ?? "", t) : [], o = Ff(a);
		return o && i.length === 1 && i[0].type === "image" && a.every((e) => e.type === "text") ? [{
			type: "image",
			attrs: { data: {
				...i[0].attrs.data,
				title: o
			} }
		}] : [...i, ...this.lines(a)];
	}
}, Nf = /(?:^|\s)secret(?:\s|$)/, Pf = /<section\b[^>]*\bclass\s*=\s*["'][^"']*\bsecret\b/i, Ff = (e) => e.map((e) => e.type === "hardBreak" ? " " : e.type === "pill" ? n(String(e.attrs?.raw), e.attrs?.text) : e.text ?? "").join("").trim();
function If(e) {
	let t = [];
	for (let n of e.content ?? []) for (let e of n.content ?? []) {
		let n = Cd.has(e.type) ? If(e) : [{
			type: "text",
			text: "• "
		}, ...e.content ?? []];
		t.push(...t.length ? [{ type: "hardBreak" }] : [], ...n);
	}
	return t;
}
function Lf(e) {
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
function Rf(e, t) {
	return of({
		type: "doc",
		content: new Mf(t).blocks(t.tidy ? t.tidy(e) : e)
	});
}
var zf = /* @__PURE__ */ new Map(), Bf = 2e4, Vf = (e, t) => {
	let n = e.resolve(t);
	return n ? `${du(n)} ${e.nameOf?.(n) ?? ""}` : "";
};
function Hf(e, t) {
	let n = zf.get(e);
	if (n && [...n.asked].every(([e, n]) => Vf(t, e) === n)) return zf.delete(e), zf.set(e, n), n.entries;
	let r = /* @__PURE__ */ new Map(), i = Rf(e, {
		...t,
		resolve: (e) => (r.set(e, Vf(t, e)), t.resolve(e))
	});
	return zf.delete(e), zf.set(e, {
		entries: i,
		asked: r
	}), zf.size > Bf && zf.delete(zf.keys().next().value), i;
}
var Uf = (e) => {
	let t = df(e.flags) ? e.flags[Fl] : null;
	return df(t) ? t : {};
};
function Wf(e, t) {
	let n = Uf(e);
	if (Array.isArray(n.entries)) return n.entries;
	let r = Gf(e);
	return r === null ? null : Hf(r, t);
}
function Gf(e) {
	if (df(e.text) && typeof e.text.content == "string" && e.text.content) return e.text.content;
	let t = df(e.system) && df(e.system.description) ? e.system.description.value : null;
	return typeof t == "string" && t ? t : df(e.text) && typeof e.text.content == "string" ? "" : null;
}
var Kf = (e) => !Array.isArray(Uf(e).entries) && !!Gf(e), qf = (e) => !!e && typeof e == "object" && !Array.isArray(e), Jf = /^https?:\/\/[^\s<>"]+$/i;
function Yf(e) {
	let t = e.trim();
	if (!t) return null;
	if (!/^https?:\/\//i.test(t)) {
		if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(t)) t = `https://${t}`;
		else return null;
	}
	let n;
	try {
		n = new URL(t);
	} catch {
		return null;
	}
	if (n.protocol !== "http:" && n.protocol !== "https:") return null;
	let r = n.pathname, i = r.toLowerCase(), a = i.indexOf("/wiki/");
	return a >= 0 ? `${n.origin}${r.slice(0, a + 6)}` : i.endsWith("/wiki") ? `${n.origin}${r}/` : r === "/" || r.endsWith("/") ? `${n.origin}${r}` : `${n.origin}${r.slice(0, r.lastIndexOf("/") + 1)}`;
}
function Xf(e) {
	let t = /* @__PURE__ */ new Set(), n = (e, r) => {
		if (r > 2 || !e) return null;
		if (typeof e == "string") {
			let t = /https?:\/\/[^\s<>"'\])]+\/wiki\/[^\s<>"'\])]*/i.exec(e);
			return t ? Yf(t[0]) : null;
		}
		if (typeof e != "object" || t.has(e)) return null;
		if (t.add(e), Array.isArray(e)) {
			for (let t of e.slice(0, 20)) {
				let e = n(t, r + 1);
				if (e) return e;
			}
			return null;
		}
		for (let t of Object.values(e)) {
			let e = n(t, r + 1);
			if (e) return e;
		}
		return null;
	};
	return n(e, 0);
}
function Zf(e, t) {
	let n = t.trim().replace(/^\/+/, ""), r = n.indexOf("#"), i = r >= 0 ? n.slice(0, r) : n, a = r >= 0 ? n.slice(r + 1).trim() : "", o = i.split("/").map((e) => encodeURIComponent(e.trim().replace(/\s+/g, "_"))).join("/"), s = a ? `#${encodeURIComponent(a.replace(/\s+/g, "_"))}` : "";
	return `${e.endsWith("/") ? e : `${e}/`}${o}${s}`;
}
var Qf = /^(link|article|page|wiki|wiki_?page|link_?page)$/i, $f = (e) => {
	let t = e.trim();
	return !!t && !/^https?:/i.test(t) && !/\\|^\/|\/$|^\d+$|\.(?:png|jpe?g|webp|gif|svg)$/i.test(t);
};
function ep(e, t = /* @__PURE__ */ new Set()) {
	let n = /* @__PURE__ */ new Map(), r = (e, t, r) => {
		n.set(`${e}\n${t}\n${r ?? ""}`, {
			title: e,
			url: t,
			...r === void 0 ? {} : { term: r }
		});
	}, i = (e, t, n) => {
		if (t > 4) return;
		if (Array.isArray(e)) {
			for (let r of e) i(r, t + 1, n);
			return;
		}
		if (!qf(e)) return;
		let a = [
			e.url,
			e.href,
			e.link
		].filter((e) => typeof e == "string"), o = a.find((e) => Jf.test(e.trim())), s = [
			e.title,
			e.label,
			e.name,
			e.text
		].find((e) => typeof e == "string" && !!e.trim());
		o && s ? r(s.trim(), o.trim()) : !o && Qf.test(n) && a[0] && $f(a[0]) && r((s ?? a[0].replace(/_/g, " ")).trim(), "", a[0].trim());
		for (let [n, r] of Object.entries(e)) r && typeof r == "object" && i(r, t + 1, n);
	}, a = typeof e._page == "string" && $f(e._page) ? e._page.trim() : null;
	for (let [n, o] of Object.entries(e)) n.startsWith("_") || t.has(n) || (o && typeof o == "object" ? i(o, 0, n) : typeof o == "string" && Qf.test(n) && (Jf.test(o.trim()) ? r(o.trim(), o.trim()) : $f(o) && r(o.trim().replace(/_/g, " "), "", n === "link" && a ? a : o.trim())));
	return [...n.values()];
}
var tp = /<(?:p|br|a|b|i|u|s|em|strong|ul|ol|li|div|span|h[1-6]|table|tr|td|img|hr|blockquote|font|center|sup|sub)\b[^>]*>/i, np = (e) => e.replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z]+\d*);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function rp(e) {
	let t = e;
	for (let e = 0; e < 4 && t.includes("{{"); e++) t = t.replace(/\{\{([^{}]*)\}\}/g, (e, t) => {
		let [n, ...r] = t.split("|"), i = r.map((e) => e.replace(/^[^=|[\]]*=/, "").trim()).filter(Boolean);
		return i.length ? i.join(" ") : (n ?? "").trim();
	});
	return t;
}
var ip = /\[((?:[^[\]\n]|\[[^[\]\n]*\])+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/gi;
function ap(e, t) {
	let n = (e) => t.html ? e : np(e);
	return e.replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (e, r, i) => t.anchor(n((i ?? "").trim() || r.trim().replace(/_/g, " ")), null, r.trim())).replace(ip, (e, r, i) => t.anchor(n(r), i, null)).replace(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/gi, (e, r, i) => t.anchor(n(i), r, null));
}
var op = (e, t) => e.replace(/(<a\b[\s\S]*?<\/a>|<[^>]*>)|(https?:\/\/[^\s<>"（）【】「」《》、，。；：！？]*[^\s<>"'（）【】「」《》、，。；：！？.,;:!?)\]])/gi, (e, n, r) => n ? e : t.anchor(t.html ? r : np(r), r, null));
function sp(e, t) {
	let n = (e) => op(ap(e, t).split(/(<a\b[\s\S]*?<\/a>)/i).map((e) => /^<a\b/i.test(e) ? e : np(e).replace(/'''(.+?)'''/g, "<b>$1</b>").replace(/''(.+?)''/g, "<i>$1</i>").replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<b>$1</b>").replace(/(?<![*\w])\*(?=[^\s*])([^*\n]+?)(?<=[^\s*])\*(?![*\w])/g, "<i>$1</i>")).join(""), t), r = [], i = [], a = [], o = () => {
		i.length && r.push(`<p>${i.join("<br>")}</p>`), a.length && r.push(`<ul>${a.map((e) => `<li>${e}</li>`).join("")}</ul>`), i = [], a = [];
	};
	for (let t of e.replace(/\r\n?/g, "\n").split("\n")) {
		let e = /^\s*[-*•]\s+(.*)$/.exec(t), s = /^\s*(?:(#{1,6})\s+(.*)|(={2,6})\s*(.+?)\s*\3\s*)$/.exec(t);
		t.trim() ? e ? (i.length && o(), a.push(n(e[1]))) : s ? (o(), r.push(`<h3>${n(s[2] ?? s[4])}</h3>`)) : (a.length && o(), i.push(n(t.trim()))) : o();
	}
	return o(), r.join("");
}
var cp = {
	resolve: () => null,
	decode: hf
}, lp = "https://link.invalid/";
function up(e, t = [], n = {}) {
	let r = [], i = (e, t) => {
		let i = e ? n.place?.(e) ?? null : t ? n.term?.(t) ?? null : null, a = e && Jf.test(e) ? e : t && n.wikiBase ? Zf(n.wikiBase, t) : null, o = i ? `trpg:feature/${i.split("/").map(encodeURIComponent).join("/")}` : a ? a.replace(/[{}|]/g, encodeURIComponent) : null;
		return o ? (r.push(o), `${lp}${r.length - 1}`) : null;
	}, a = (e, t, n) => {
		let r = i(t, n);
		return r ? `<a href="${r}">${e}</a>` : e;
	}, o = rp(e), s = tp.test(o), c = [], l = [], u = (e) => `\uE000${l.push(e) - 1}\uE000`;
	o = o.replace(/<a\b[\s\S]*?<\/a>|<[^>]*>|\[\[[^\]]*\]\]|\[(?:[^[\]\n]|\[[^[\]\n]*\])+\]\([^)]*\)|\[https?:\/\/[^\]]*\]|https?:\/\/[^\s<>"]+/gi, u);
	for (let e of [...t].sort((e, t) => t.title.length - e.title.length)) {
		let t = o.indexOf(e.title);
		if (t < 0) {
			c.push(e);
			continue;
		}
		let n = e.url ? `[${e.title}](${e.url.replace(/\)/g, "%29").replace(/\(/g, "%28")})` : e.term ? `[[${e.term}|${e.title}]]` : e.title;
		o = o.slice(0, t) + u(n) + o.slice(t + e.title.length);
	}
	for (let e = 0; e < 3 && o.includes(""); e++) o = o.replace(/\uE000(\d+)\uE000/g, (e, t) => l[Number(t)]);
	s && (o = o.replace(/(<a\b[^>]*?\bhref\s*=\s*)("([^"]*)"|'([^']*)')/gi, (e, t, n, r, a) => {
		let o = hf(r ?? a ?? "");
		if (o.startsWith(lp)) return e;
		let s = Jf.test(o) ? i(o, null) : null;
		return s ? `${t}"${s}"` : e;
	}));
	let d = {
		html: s,
		anchor: a
	}, f = Rf(s ? op(ap(o, d), d) : sp(o, d), cp), p = (e) => typeof e == "string" ? e.replace(/\{@link ([^|}]*)\|https:\/\/link\.invalid\/(\d+)\}/g, (e, t, n) => dd(t, r[Number(n)]).attrs.raw) : Array.isArray(e) ? e.map(p) : qf(e) ? Object.fromEntries(Object.entries(e).map(([e, t]) => [e, e === "to" && typeof t == "string" && t.startsWith(lp) ? r[Number(t.slice(21))] : p(t)])) : e, m = p(f);
	if (c.length) {
		let e = c.map((e) => {
			let t = e.url ? n.place?.(e.url) ?? null : e.term ? n.term?.(e.term) ?? null : null, r = e.url ? e.url : e.term && n.wikiBase ? Zf(n.wikiBase, e.term) : "", i = t ? `trpg:feature/${t.split("/").map(encodeURIComponent).join("/")}` : r.replace(/[{}|]/g, encodeURIComponent);
			return {
				type: "listItem",
				content: [{
					type: "paragraph",
					content: [i ? dd(e.title, i) : {
						type: "text",
						text: e.title
					}]
				}]
			};
		});
		m.push(...of({
			type: "doc",
			content: [{
				type: "bulletList",
				content: e
			}]
		}));
	}
	return m;
}
function dp(e) {
	return hf(rp(e).replace(/<[^>]*>/g, " ").replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (e, t, n) => n || t).replace(ip, "$1").replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/gi, "$1").replace(/\*\*|'''|''/g, ""));
}
// src/core/map/refs.ts
var fp = (e) => !!e && typeof e == "object" && !Array.isArray(e), pp = (e) => typeof e == "string" ? e : "", mp = {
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
}, hp = {
	scene: "level",
	entry: "part"
};
function gp(e) {
	let t = _p(e);
	return t && t.kind !== "ext" ? yp(t) : null;
}
function _p(e) {
	if (!fp(e) || typeof e.kind != "string") return null;
	let t = mp[e.kind];
	if (!t) return null;
	let n = { kind: e.kind };
	for (let r of t) {
		let t = pp(e[r]);
		if (!t) return null;
		n[r] = t;
	}
	let r = hp[e.kind], i = r ? pp(e[r]) : "";
	return i && (n[r] = i), n;
}
var vp = (e) => pp(e[hp[e.kind] ?? ""]) || null;
function yp(e) {
	let t = hp[e.kind];
	if (!t || !(t in e)) return e;
	let { [t]: n, ...r } = e;
	return r;
}
function bp(e) {
	if (e.kind === "ext") return e.ext;
	let t = vp(e);
	return JSON.stringify([
		e.kind,
		...(mp[e.kind] ?? []).map((t) => e[t]),
		...t ? [t] : []
	]);
}
function xp(e, t) {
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
function Sp(e, t) {
	switch (e.kind) {
		case "scene": return e.scene;
		case "embedded": return e.scene;
		case "feature": return t(e.layer);
		default: return null;
	}
}
function Cp(e) {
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
	let i = mp[n], a = hp[n], o = i && a && r.length === i.length + 1 ? [...i, a] : i;
	return !o || o.length !== r.length || r.some((e) => typeof e != "string") ? null : Object.fromEntries([["kind", n], ...o.map((e, t) => [e, r[t]])]);
}
// src/core/map/origin-notes.ts
var wp = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Tp(e, t) {
	let n = `${e}\n${t}`, r = (e) => {
		let t = 3735928559 ^ e, r = 1103547991 ^ e;
		for (let e = 0; e < n.length; e++) {
			let i = n.charCodeAt(e);
			t = Math.imul(t ^ i, 2654435761), r = Math.imul(r ^ i, 1597334677);
		}
		return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(r ^ r >>> 13, 3266489909), r = Math.imul(r ^ r >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), 4294967296 * (2097151 & r) + (t >>> 0);
	}, i = "";
	for (let e of [1, 2]) {
		let t = r(e);
		for (let e = 0; e < 8; e++) i += "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"[t % 62], t = Math.floor(t / 62);
	}
	return i;
}
var Ep = /^(description|desc|summary|notes|text|说明|描述|简介|介绍|备注|正文)$/i, Dp = 80, Op = (e) => typeof e == "string" ? e : wp(e) && typeof e.value == "string" ? e.value : "", kp = (e, t) => t.reduce((e, t) => wp(e) ? e[t] : void 0, e), Ap = (e) => (e.length > Dp || /\n|<(?:p|br|ul|li|b|i|a)\b|\[\[|'''/.test(e)) && !/^https?:\/\/\S+$/.test(e.trim()) && !/^[[{]\s*["[{]/.test(e.trim()) && /\s|\p{Script=Han}/u.test(e);
function jp(e) {
	let t = /* @__PURE__ */ new Map(), n = (e, r) => {
		for (let [i, a] of Object.entries(e)) {
			if (i.startsWith("_")) continue;
			let e = [...r, i];
			Op(a) ? t.set(e.join("\n"), e) : wp(a) && e.length < 3 && n(a, e);
		}
	};
	for (let t of e.length > 400 ? e.filter((t, n) => n % Math.ceil(e.length / 400) === 0) : e) n(t, []);
	let r = [], i = [];
	for (let n of t.values()) {
		if (Ep.test(n.at(-1).split(/[._]/).at(-1))) {
			r.push(n);
			continue;
		}
		let t = e.map((e) => Op(kp(e, n))).filter((e) => e.trim());
		t.filter(Ap).length * 2 > t.length && i.push(n);
	}
	return [...r, ...i];
}
function Mp(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) for (let e of n.layers) {
		let r = t.get(e.scene);
		r ? r.push({
			list: n,
			layer: e.layer
		}) : t.set(e.scene, [{
			list: n,
			layer: e.layer
		}]);
	}
	let n = /* @__PURE__ */ new Map();
	for (let [e, r] of t) {
		let t = null, i = null;
		n.set(e, {
			place: (e) => {
				t ??= r.map(({ list: e, layer: t }) => ({
					layer: t,
					ids: e.rows.map((e) => e.id),
					to: Ml(e.rows)
				}));
				for (let n of t) {
					let t = n.to(e);
					if (t !== null) return `${n.layer}/${n.ids[t]}`;
				}
				return null;
			},
			term: (e) => {
				if (!i) {
					i = /* @__PURE__ */ new Map();
					for (let { list: e, layer: t } of r) for (let n of e.rows) for (let e of new Set([n.name, ...Dl(n.value)].map((e) => bl(e.replace(/_/g, " "))))) if (e) {
						let r = `${t}/${n.id}`, a = i.get(e);
						i.set(e, a === void 0 || a === r ? r : null);
					}
				}
				return i.get(bl(e.replace(/_/g, " "))) ?? null;
			}
		});
	}
	return n;
}
function Np(e, t = (e) => jp(e.rows.map((e) => e.value))) {
	let n = [], r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = Mp(e), o = (e, t) => {
		for (let n of e) {
			let e = bp(n), i = r.get(e);
			i ? i.some((e) => e.url === t.url) || i.push(t) : r.set(e, [t]);
		}
	};
	for (let r of e) {
		let e = t(r), s = new Set(e.map((e) => e[0])), c = r.layers[0]?.scene, l = {
			...(c ? a.get(c) : void 0) ?? {},
			...r.wikiBase ? { wikiBase: r.wikiBase } : {}
		};
		for (let t of r.rows) {
			let a = e.map((e) => Op(kp(t.value, e)).trim()).filter((e) => e && bl(dp(e)) !== bl(t.name)), c = [...new Set(a)].join("\n\n");
			c.includes("[[") && i.add(r.source);
			let u = r.layers.map((e) => ({
				kind: "feature",
				layer: e.layer,
				feature: t.id
			})), d = new Set(u.map((e) => `${e.layer}/${e.feature}`)), f = ep(t.value, s), p = [];
			for (let e of f) {
				!e.url && e.term && i.add(r.source);
				let n = e.url ? l.place?.(e.url) ?? null : e.term && bl(e.title) !== bl(t.name) ? l.term?.(e.term) ?? null : null, a = !!n && !d.has(n), s = !!c && !!e.title && c.includes(e.title);
				if (a) {
					p.push(e);
					continue;
				}
				let f = e.url ? e.url : e.term && r.wikiBase ? Zf(r.wikiBase, e.term) : null;
				f && (o(u, {
					url: f,
					title: e.title || e.term || f
				}), s && p.push({
					...e,
					url: f
				}));
			}
			if (!a.length && !p.length) continue;
			let m = Em(r.item, t.id), h = null;
			n.push({
				id: Tp(r.source, m),
				source: r.source,
				key: m,
				kind: "desc",
				name: t.name,
				holders: u,
				text: [
					t.name,
					dp(c),
					...p.map((e) => e.title)
				].join("\n"),
				entries: () => h ??= up(c, p, l)
			});
		}
	}
	return {
		notes: n,
		urls: r,
		relativeSources: i
	};
}
var Pp = (e) => [...new Set(e.map((e) => e[0]))];
function Fp(e) {
	return e.flatMap((e) => {
		if (!e.places.length) return [];
		let t = Em(e.item, e.id), n = {
			type: "trpgRow",
			source: e.source,
			item: e.item,
			id: e.id
		}, r = Object.entries(e.values).filter(([e, t]) => !e.startsWith("_") && t !== "" && t != null).map(([, e]) => typeof e == "string" ? dp(e) : JSON.stringify(e));
		return [{
			id: Tp(e.source, t),
			source: e.source,
			key: t,
			kind: "row",
			name: e.table,
			holders: e.places.map((e) => ({
				kind: "feature",
				layer: e.layer,
				feature: e.feature
			})),
			text: [e.table, ...r].join("\n"),
			entries: () => [n]
		}];
	});
}
// src/core/map/sources/readers/category-column.ts
var Ip = [
	"category",
	"kategorie",
	"class",
	"klasse",
	"type",
	"typ",
	"kind",
	"cat",
	"group"
], Lp = 2, Rp = 40, zp = (e) => {
	let t = new Set(e).size;
	return e.length >= 4 && t <= Rp && e.length / t >= Lp;
}, Bp = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^\p{L}\p{N}]+/u);
function Vp(e, t) {
	if (e.length < 4) return null;
	let n = (n) => {
		if (n === t || n.startsWith("_")) return !1;
		let r = /* @__PURE__ */ new Set();
		for (let t of e) {
			let e = t[n];
			if (typeof e != "string" || !e.trim() || /^(https?:)?\/\//i.test(e) || (r.add(e), r.size > Rp)) return !1;
		}
		return r.size >= 2 && e.length / r.size >= Lp;
	}, r = Object.keys(e[0]);
	for (let e of Ip) {
		let t = r.find((t) => t.toLowerCase() === e && n(t));
		if (t) return t;
	}
	for (let e of Ip) {
		let t = r.find((t) => Bp(t).includes(e) && n(t));
		if (t) return t;
	}
	return null;
}
// src/core/map/sources/readers/places.ts
var Hp = .9, Up = (e, t) => t.reduce((e, t) => $(e) ? e[t] : void 0, e), Wp = (e) => typeof e == "number" ? Number.isFinite(e) ? e : null : typeof e == "string" && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(e) ? Number(e) : null, Gp = (e) => {
	if (!Array.isArray(e) || e.length !== 2) return null;
	let t = Wp(e[0]), n = Wp(e[1]);
	return t === null || n === null ? null : [t, n];
}, Kp = (e) => typeof e == "string" ? e.trim() : "", qp = (e) => typeof e == "string" && e !== "" || typeof e == "number", Jp = (e, t) => e.length > 0 && e.filter(t).length >= Hp * e.length, Yp = [
	"title",
	"name",
	"label",
	"名称",
	"名字",
	"姓名",
	"标题"
];
function Xp(e) {
	for (let t of [
		"id",
		"_id",
		"i",
		"key",
		"uuid"
	]) {
		let n = e.map((e) => e[t]);
		if (n.every(qp) && new Set(n.map(String)).size === n.length) return e.map((e, t) => ({
			id: String(n[t]),
			value: e
		}));
	}
	return e.map((e, t) => ({
		id: `#${t}`,
		value: e
	}));
}
var Zp = (e) => {
	let { fields: t, nested: n } = Oc(e.slice(0, 200));
	return t.map((e) => n.get(e) ?? [e]);
};
function Qp(e) {
	return Zp(e).filter((t) => Yp.includes(t.at(-1).toLowerCase()) && Jp(e, (e) => !!Kp(Up(e, t)))).sort((e, t) => e.length - t.length || Yp.indexOf(e.at(-1).toLowerCase()) - Yp.indexOf(t.at(-1).toLowerCase()))[0] ?? null;
}
function $p(e) {
	let t = Zp(e);
	for (let n of Ac.filter((e) => e.degrees || e.x === "x")) for (let r of t) {
		if (r.at(-1).toLowerCase() !== n.x) continue;
		let i = t.find((e) => e.at(-1).toLowerCase() === n.y && e.length === r.length && e.slice(0, -1).every((e, t) => e === r[t]));
		if (i && Jp(e, (e) => Wp(Up(e, r)) !== null && Wp(Up(e, i)) !== null)) return {
			pair: [r, i],
			degrees: !!n.degrees
		};
	}
	let n = t.find((t) => /pos|coord|loc|point/i.test(t.at(-1)) && Jp(e, (e) => !!Gp(Up(e, t))));
	return n ? { array: n } : null;
}
var em = /^[a-z0-9]+([-_][a-z0-9]+)+$/, tm = /^(\s*[[{]|\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4})/, nm = /^(?=[^a-z]*[a-z])(?=[^A-Z0-9]*[A-Z0-9])[A-Za-z0-9]{16}$/, rm = (e) => e.length <= 80 && /\p{L}/u.test(e) && !wc.test(e) && !Cc.test(e) && !Ec.test(e) && !tm.test(e) && !nm.test(e), im = (e, t) => Jp(e, (e) => !!Kp(Up(e, t)));
function am(e) {
	let t = [], n = (e, r) => {
		if (Array.isArray(e)) {
			let n = e.filter($);
			n.length && t.push({
				rows: n,
				keys: []
			});
			return;
		}
		if (!$(e) || r > 3 || Lc(e)) return;
		let i = Object.entries(e);
		i.length > 1 && i.every(([, e]) => $(e)) ? t.push({
			rows: i.map(([, e]) => e),
			keys: i.map(([e]) => e)
		}) : i.length > 1 && i.every(([, e]) => Array.isArray(e)) && t.push({
			rows: [],
			keys: i.map(([e]) => e)
		});
		for (let [, e] of i) n(e, r + 1);
	};
	return n(e, 0), t;
}
function om(e) {
	return e.filter((e) => !$p(e.rows)).map((e) => /* @__PURE__ */ new Set([...e.keys, ...e.rows.flatMap((e) => [
		"id",
		"_id",
		"key",
		...Yp
	].flatMap((t) => qp(e[t]) ? [String(e[t]).trim()] : []))]));
}
function sm(e, t, n) {
	return Zp(e).flatMap((r, i) => {
		if (r.join(".") === n || Ep.test(r.at(-1))) return [];
		let a = e.map((e) => Kp(Up(e, r))).filter(Boolean);
		if (a.length < Hp * e.length || a.filter(rm).length < Hp * a.length) return [];
		let o = new Set(a);
		return zp(a) || t.some((e) => a.every((t) => e.has(t))) || a.filter((e) => Tc.test(e)).length * 2 > a.length ? [] : [{
			path: r,
			order: i,
			slug: a.filter((e) => em.test(e)).length * 2 > a.length,
			share: o.size / a.length
		}];
	}).sort((e, t) => Number(e.slug) - Number(t.slug) || t.share - e.share || e.order - t.order)[0]?.path ?? null;
}
function cm(e) {
	let t = null;
	return (n, r) => {
		let i = Qp(n);
		if (i) return i;
		if (!$p(n)) return null;
		if (!t) {
			let n = am(e), r = om(n), i = n.filter((e) => !Qp(e.rows) && $p(e.rows)).flatMap((e) => e.rows);
			t = {
				others: r,
				shared: i.length > 1 ? sm(i, r) : null,
				enough: i.length > 1
			};
		}
		return t.enough ? t.shared && im(n, t.shared) ? t.shared : sm(n, t.others, r) : null;
	};
}
function lm(e) {
	let t = [], n = cm(e), r = (e) => e.length > 0 && !!$p(e) && !!n(e), i = (e, a) => {
		let o = a.at(-1) ?? "rows", s = a.join(".") || "rows";
		if (Array.isArray(e)) {
			let n = e.filter($);
			n.length && n.length >= Hp * e.filter((e) => e !== 0 && e !== null).length && t.push({
				key: s,
				name: o,
				rows: Xp(n)
			});
			return;
		}
		if (!$(e) || a.length > 3 || Lc(e)) return;
		let c = Object.entries(e), l = c.filter(([, e]) => !Array.isArray(e) || e.length);
		if (l.length && l.every(([, e]) => Array.isArray(e) && e.every($) && r(e))) {
			let e = l.flatMap(([, e]) => e).some((e) => "group" in e) ? "_group" : "group";
			t.push({
				key: s,
				name: o,
				group: e,
				rows: Xp(l.flatMap(([t, n]) => n.map((n) => ({
					...n,
					[e]: t
				}))))
			});
		} else if (a.length && c.length > 1 && c.every(([, e]) => $(e)) && n(c.map(([, e]) => e))) t.push({
			key: s,
			name: o,
			rows: c.map(([e, t]) => ({
				id: e,
				value: t
			}))
		});
		else for (let [e, t] of c) i(t, [...a, e]);
	};
	return i(e, []), t;
}
var um = (e, t) => {
	let n = e.rows.map((e) => e.value), r = t(n, e.group), i = r && $p(n);
	return r && i ? {
		...e,
		title: r,
		at: i
	} : null;
}, dm = (e) => {
	let t = cm(e);
	return $(e) && lm(e).some((e) => !!um(e, t));
}, fm = (e) => lm(e).filter((e) => e.rows.length > 1 && Zp(e.rows.map((e) => e.value)).filter((t) => t.length === 1 && Jp(e.rows, (e) => qp(e.value[t[0]]))).length >= 2);
function pm(e, t) {
	if (!t.length) return null;
	let n = (e) => t.every(([t, n]) => t >= 0 && n >= 0 && t <= e.width && n <= e.height), r = (e, t) => {
		if (!$(e) || t > 2) return null;
		let i = Wp(e.width), a = Wp(e.height);
		if (i !== null && a !== null && i > 0 && a > 0 && n({
			width: i,
			height: a
		})) return {
			width: i,
			height: a
		};
		for (let n of Object.values(e)) {
			let e = r(n, t + 1);
			if (e) return e;
		}
		return null;
	};
	return r(e, 0);
}
// src/core/map/sources/registry.ts
var mm = (e, t, n) => String.fromCharCode(...e.slice(t, t + n)), hm = (e, ...t) => t.includes(e.split(".").pop()?.toLowerCase() ?? ""), gm = async (e) => {
	let t = await e.json();
	return t && typeof t == "object" && !Array.isArray(t) ? t : null;
}, _m = (e) => !!e && !!e.asset?.version;
function vm(e) {
	let t = Object.keys(e).filter((e) => /\.kml$/i.test(e));
	return t.find((e) => !e.includes("/")) ?? t[0] ?? null;
}
var ym = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*|<!DOCTYPE[^>]*>\s*)*<svg[\s>]/i, bm = (e) => xm.find((t) => t.id === e)?.baseAs ?? (e === "gdal" ? "raster" : null), xm = [
	{
		id: "qgis",
		lib: "fast-xml-parser（工程结构）+ GDAL（数据与筛选）",
		version: "5.12.1",
		cacheVersion: 6,
		label: "QGIS 工程",
		relate: "project",
		detect: { test: (e) => hm(e.name, "qgs", "qgz") }
	},
	{
		id: "fvtt",
		stableIds: !0,
		lib: "Foundry 文档原样 JSON（场景 / 日志 / 冒险）",
		version: "1",
		cacheVersion: 6,
		label: "FVTT 场景 / 日志 / 冒险",
		relate: "scenes",
		detect: { test: async (e) => !Rc(e.name) && !!Hc(await e.json()) }
	},
	{
		id: "5etools-maps",
		lib: "作者 MapsUtil.getImageData 返回（gendata-maps.json 同格式，原样 JSON）",
		version: "1",
		cacheVersion: 4,
		label: "5etools 地图数据",
		system: "dnd5e",
		relate: "entries",
		detect: { test: async (e) => Wc(await e.json()) }
	},
	{
		id: "uvtt",
		lib: "atlas-vtt（校验）",
		version: "vendored",
		cacheVersion: 2,
		label: "Universal VTT",
		relate: "document",
		detect: { test: (e) => Rc(e.name) }
	},
	{
		id: "tiledir",
		lib: "XYZ / TMS 瓦片目录约定（TMS 规范 tilemapresource.xml、TileJSON 3.0.0 scheme）",
		version: "1",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		nameFrom: "folder",
		label: "瓦片目录",
		fixedItems: ["tiles"],
		detect: { test: async (e) => /\.xml$/i.test(e.name) ? !!dl(e.name, await e.text()) : /\.json$/i.test(e.name) ? !!dl(e.name, "", await e.json()) : !1 }
	},
	{
		id: "umap",
		stableIds: !0,
		lib: "uMap 工程（原样 JSON；图层里是标准 GeoJSON）",
		version: "1",
		cacheVersion: 1,
		baseAs: "tiles",
		label: "uMap 工程",
		relate: "map",
		detect: { test: async (e) => Kc(await e.json()) }
	},
	{
		id: "fandom",
		lib: "Fandom 互动地图（Help:Interactive Maps，原样 JSON）",
		version: "1",
		cacheVersion: 1,
		label: "Fandom 互动地图",
		relate: "map",
		fixedItems: ["markers"],
		detect: { test: async (e) => qc(await e.json()) }
	},
	{
		id: "kml",
		stableIds: !0,
		lib: "@tmcw/togeojson 7.1.4（要素）+ @xmldom/xmldom 0.9.12 + 原 XML 树",
		version: "7.1.4",
		cacheVersion: 4,
		label: "KML / KMZ",
		frame: "earth",
		fixedItems: ["placemarks"],
		detect: { test: async (e) => {
			if (hm(e.name, "kml")) return /<kml[\s>]/.test(await e.text());
			if (!hm(e.name, "kmz")) return !1;
			let t = await e.zip(), n = t ? vm(t) : null;
			return !!t && !!n && /<kml[\s>]/.test(new TextDecoder().decode(t[n].slice(0, 2048)));
		} }
	},
	{
		id: "geojson",
		stableIds: !0,
		lib: "GeoJSON（RFC 7946，原样 JSON）",
		version: "1",
		cacheVersion: 6,
		label: "GeoJSON",
		fixedItems: ["features", "geometry"],
		detect: { test: async (e) => Lc(await e.json()) }
	},
	{
		id: "places",
		lib: "带名字和坐标的记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 2,
		baseAs: "tiles",
		label: "地点数据",
		relate: "places",
		detect: { test: async (e) => {
			let t = await e.json();
			return $(t) && dm(t);
		} }
	},
	{
		id: "topojson",
		lib: "TopoJSON（规范 1.0，原样 JSON；topojson-client 供显示时展开）",
		version: "1",
		cacheVersion: 2,
		label: "TopoJSON",
		detect: { test: async (e) => (await gm(e))?.type === "Topology" }
	},
	{
		id: "cityjson",
		lib: "CityJSON（cityjson.org 规范，原样 JSON）",
		version: "1",
		cacheVersion: 2,
		label: "CityJSON",
		detect: { test: async (e) => (await gm(e))?.type === "CityJSON" }
	},
	{
		id: "tileset3d",
		lib: "3D Tiles（OGC 规范，tileset.json 原样）",
		version: "1",
		cacheVersion: 2,
		label: "3D Tiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			let t = await gm(e);
			return _m(t) && !!t?.root;
		} }
	},
	{
		id: "gltf",
		lib: "glTF-Transform",
		version: "4.5.1",
		cacheVersion: 2,
		label: "glTF / GLB",
		fixedItems: ["meshes", "nodes"],
		detect: { test: async (e) => mm(e.head, 0, 4) === "glTF" || hm(e.name, "gltf") && _m(await gm(e)) }
	},
	{
		id: "pmtiles",
		lib: "pmtiles",
		version: "4.5.0",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		label: "PMTiles",
		fixedItems: ["tiles"],
		detect: { test: (e) => mm(e.head, 0, 7) === "PMTiles" }
	},
	{
		id: "flatgeobuf",
		lib: "flatgeobuf",
		version: "4.6.1",
		cacheVersion: 2,
		label: "FlatGeobuf",
		fixedItems: ["features"],
		detect: { test: (e) => e.head[0] === 102 && e.head[1] === 103 && e.head[2] === 98 }
	},
	{
		id: "pdf",
		lib: "pdf.js",
		version: "6.5.438",
		cacheVersion: 2,
		label: "PDF",
		fixedItems: ["pages", "layers"],
		detect: { test: (e) => mm(e.head, 0, 4) === "%PDF" }
	},
	{
		id: "video",
		lib: "浏览器视频元素",
		version: "1",
		cacheVersion: 2,
		baseAs: "video",
		label: "视频",
		fixedItems: ["video"],
		detect: { test: (e) => e.head[0] === 26 && e.head[1] === 69 && e.head[2] === 223 && e.head[3] === 163 || mm(e.head, 4, 4) === "ftyp" }
	},
	{
		id: "image",
		lib: "浏览器图片解码 + GDAL（配准、像素原值）",
		version: "1",
		cacheVersion: 3,
		label: "图片",
		fixedItems: ["image"],
		detect: {
			test: (e) => !!_c(e.head),
			gdal: "sidecars"
		}
	},
	{
		id: "mesh",
		lib: "three（STL / OBJ / PLY 读取器）",
		version: "0.187.0",
		cacheVersion: 2,
		label: "网格模型",
		fixedItems: ["meshes"],
		detect: { test: (e) => mm(e.head, 0, 4) === "ply\n" || mm(e.head, 0, 5) === "ply\r\n" || hm(e.name, "stl", "obj") }
	},
	{
		id: "svg",
		stableIds: !0,
		lib: "fast-xml-parser（整份 SVG 文档）",
		version: "5.12.1",
		cacheVersion: 3,
		label: "SVG",
		fixedItems: ["svg"],
		detect: { test: async (e) => ym.test(await e.text()) }
	},
	{
		id: "mbtiles",
		lib: "sql.js",
		version: "1.17.0",
		cacheVersion: 1,
		baseAs: "tiles",
		frame: "earth",
		label: "MBTiles",
		fixedItems: ["tiles"],
		detect: { test: async (e) => {
			if (!Zc(e.head)) return !1;
			let t = await e.tables();
			return t.has("tiles") && t.has("metadata");
		} }
	},
	{
		id: "wmts",
		lib: "OpenLayers WMTSCapabilities",
		version: "10.11.0",
		cacheVersion: 1,
		baseAs: "tiles",
		frame: "earth",
		label: "WMTS 服务说明",
		detect: { test: async (e) => Xc(await e.text()) }
	},
	{
		id: "tiles",
		lib: "XYZ / TMS 瓦片约定 + TileJSON 3.0.0 服务描述",
		version: "1",
		cacheVersion: 3,
		baseAs: "tiles",
		frame: "earth",
		label: "在线瓦片服务",
		fixedItems: ["tiles"],
		serves: [
			"xyz",
			"tms",
			"tilejson"
		],
		detect: { test: async (e) => {
			let t = await e.json();
			return Jc(t) || Yc(t).length > 0;
		} }
	},
	{
		id: "records",
		lib: "记录表（原样 JSON）",
		version: "2",
		cacheVersion: 2,
		label: "记录表",
		relate: "rows",
		detect: { test: () => !1 }
	},
	{
		id: "rows",
		lib: "一组组记录（原样 JSON，按形状认）",
		version: "1",
		cacheVersion: 2,
		label: "记录表",
		relate: "rows",
		detect: { test: async (e) => fm(await e.json()).length > 0 }
	},
	{
		id: "table",
		lib: "Papa Parse",
		version: "5.7.1",
		cacheVersion: 1,
		label: "表格",
		fixedItems: ["rows"],
		relate: "tables",
		detect: { test: async (e) => hm(e.name, "csv", "tsv", "psv") && !e.inProject && !e.beside.some((e) => hm(e, "prj", "csvt", "vrt")) && !yl(await e.text()) }
	},
	{
		id: "none",
		lib: "（没有读取器）",
		version: "0",
		cacheVersion: 0,
		label: "没有读取器"
	},
	{
		id: "gdal",
		lib: Mc,
		version: Nc,
		cacheVersion: 7,
		label: "GDAL",
		detect: { gdal: "open" }
	}
], Sm = (e) => {
	let t = xm.find((t) => t.id === e);
	if (!t) throw Error(`没有登记的读取器：${e}`);
	return t;
};
async function Cm(e, t) {
	let n = Sm(e.reader), r = new Map(t.map((e) => [e.path, e.hash])), i = (e) => [e, r.get(e) ?? ""], a = e.location?.kind === "service" ? [wm({
		protocol: e.location.protocol,
		options: e.location.options ?? {}
	})] : [], o = JSON.stringify([
		n.id,
		n.version,
		n.cacheVersion,
		i(e.entry),
		[...e.deps].sort().map(i),
		wm(e.open),
		...a
	]), s = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o));
	return [...new Uint8Array(s)].map((e) => e.toString(16).padStart(2, "0")).join("");
}
function wm(e) {
	return Array.isArray(e) ? e.map(wm) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, wm(e[t])])) : e;
}
// src/core/map/sources/records.ts
var Tm = "$deleted", Em = (e, t) => JSON.stringify([e, t]);
function Dm(e) {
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
var Om = hs({
	hash: Q().min(1),
	name: Q(),
	path: Q().min(1),
	size: ns(),
	mime: Q(),
	asset: Q()
}), km = ys("kind", [
	hs({ kind: Ds("asset") }),
	hs({
		kind: Ds("url"),
		url: Q().min(1),
		auth: hs({ ref: Q().min(1) }).optional()
	}),
	hs({
		kind: Ds("service"),
		protocol: Q().min(1),
		url: Q().min(1),
		auth: hs({ ref: Q().min(1) }).optional(),
		options: Cs(Q(), cs()).optional()
	}),
	hs({
		kind: Ds("library"),
		pack: Q().min(1),
		ref: Q().min(1)
	})
]), Am = hs({
	id: Q().min(1),
	location: km.optional(),
	reader: Q().min(1),
	entry: Q().min(1),
	deps: fs(Q()),
	open: Cs(Q(), cs()),
	uses: fs(hs({
		as: Ts([
			"base",
			"data",
			"notes",
			"table"
		]),
		scene: Q().optional(),
		level: Q().optional(),
		view: Cs(Q(), hs({})).optional()
	})),
	view: Cs(Q(), hs({})),
	name: Q(),
	batch: Q().min(1),
	files: fs(Om),
	parent: Q().optional(),
	edits: Cs(Q(), hs({})).optional(),
	notes: Cs(Q(), Q().min(1)).optional(),
	lost: Cs(Q(), hs({ name: Q() })).optional()
}), jm = (e) => !!e && typeof e == "object" && !Array.isArray(e);
function Mm(e) {
	let t = jm(e) && Array.isArray(e.sources) ? e.sources : [], n = [], r = [];
	return t.forEach((e, t) => {
		let i = Am.safeParse(e);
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
function Nm(e, t) {
	let n = e.filter((e) => e.batch === t), r = /* @__PURE__ */ new Map();
	for (let e of n) for (let t of e.files) r.has(t.path) || r.set(t.path, t);
	return {
		files: [...r.values()],
		sources: n
	};
}
function Pm(e, t, n, r = {}) {
	let i = /* @__PURE__ */ new Set([e.entry, ...e.deps]), a = t.filter((e) => i.has(e.path));
	if (a.length !== i.size) throw Error(`「${e.entry}」用到的原件不全`);
	let o = e.entry.split("/"), s = Sm(e.reader).nameFrom === "folder" && o.length > 1 ? o[o.length - 2] : o.pop();
	return {
		...e,
		name: r.name ?? s ?? e.entry,
		batch: n,
		files: a,
		...r.parent ? { parent: r.parent } : {}
	};
}
var Fm = (e, t, n, r) => e.filter((e) => e.uses.some((e) => e.scene === t && (!e.level || e.level === n) && (!r || e.as === r))), Im = "table::", Lm = (e) => e.as === "table" ? Im : `${e.as}:${e.scene ?? ""}:${e.level ?? ""}`, Rm = (e, t) => e.uses.find((e) => Lm(e) === t);
function zm(e, t) {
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
function Bm(e, t, n) {
	let r = n ? Rm(e, n)?.view?.[t] : void 0, { refs: i, ...a } = e.view[t] ?? {};
	return {
		...a,
		...r ?? {}
	};
}
var Vm = (e) => jm(e) && Array.isArray(e.sources) ? e.sources : [], Hm = (e, t) => ({
	...jm(e) ? e : {},
	sources: t
}), Um = (e) => jm(e) && typeof e.id == "string" ? e.id : null;
function Wm(e, t) {
	let n = t.filter((e) => !e.uses.length);
	if (n.length) throw Error(`来源没挂到任何地图上、也没进笔记库，不能存：${n.map((e) => e.name).join("、")}`);
	let r = [...Vm(e)];
	for (let e of t) {
		let t = r.findIndex((t) => Um(t) === e.id);
		t >= 0 ? r[t] = e : r.push(e);
	}
	return Hm(e, r);
}
function Gm(e, t, n) {
	let r = !1, i = Vm(e).map((e) => Um(e) === t ? (r = !0, n(e)) : e);
	if (!r) throw Error(`找不到来源：${t}`);
	return Hm(e, i);
}
function Km(e, t) {
	let n = [], r = (e) => jm(e) && Array.isArray(e.uses) ? e.uses : [], i = (e) => e.some((e) => e.scene === t) ? e.find((e) => e.as !== "table" && e.scene && e.scene !== t)?.scene : void 0, a = /* @__PURE__ */ new Map();
	for (let t of Vm(e)) {
		let e = i(r(t));
		e && jm(t) && !a.has(t.batch) && a.set(t.batch, e);
	}
	for (let o of Vm(e)) {
		if (!jm(o) || !Array.isArray(o.uses)) {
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
	return Hm(e, n);
}
function qm(e, t, n, r) {
	let i = [];
	for (let a of Vm(e)) {
		if (!jm(a) || !Array.isArray(a.uses) || r.has(Um(a) ?? "")) {
			i.push(a);
			continue;
		}
		let e = a.uses.filter((e) => e.as !== "base" || e.scene !== t || e.level !== n);
		e.length === a.uses.length ? i.push(a) : e.length && i.push({
			...a,
			uses: e
		});
	}
	return Hm(e, i);
}
function Jm(e, t, n) {
	let r = jm(e) ? e : {}, i = (e, t) => {
		let r = { ...e[t] ?? {} };
		for (let [e, t] of Object.entries(n)) t === void 0 ? delete r[e] : r[e] = t;
		Object.keys(r).length ? e[t] = r : delete e[t];
	}, a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(e.source, [...a.get(e.source) ?? [], e]);
	for (let [e, t] of a) r = Gm(r, e, (e) => {
		let n = { ...e.view }, r = e.uses.map((e) => ({
			...e,
			view: { ...e.view ?? {} }
		}));
		for (let a of t) {
			if (!a.use) {
				i(n, a.item);
				continue;
			}
			let t = r.find((e) => Lm(e) === a.use);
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
var Ym = [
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
], Xm = /\{(-?[a-z]+)\}/gi, Zm = (e) => new URL(e.replace(Xm, (e, t) => `tpl${t.replace("-", "neg")}tpl`)), Qm = (e) => e.replace(/tpl(neg)?([a-z]+)tpl/gi, (e, t, n) => `{${t ? "-" : ""}${n}}`);
function $m(e) {
	let t;
	try {
		t = Zm(e);
	} catch {
		return [];
	}
	let n = [];
	for (let e of new Set(t.searchParams.keys())) {
		let t = Ym.find((t) => t.test.test(e));
		t && n.push({
			param: e,
			by: t.by
		});
	}
	let r = new URLSearchParams(t.hash.replace(/^#/, ""));
	for (let e of new Set(r.keys())) {
		let t = Ym.find((t) => t.test.test(e));
		t && !n.some((t) => t.param === e) && n.push({
			param: e,
			by: t.by
		});
	}
	return n;
}
function eh(e) {
	try {
		let t = Zm(e);
		return Qm(`${t.protocol}//${t.host}${decodeURI(t.pathname)}`) + (t.search || t.hash ? "?…" : "");
	} catch {
		return "（不合法的地址）";
	}
}
function th(e) {
	return e.kind === "asset" ? "本机资产库" : e.kind === "library" ? "资料库" : `${e.kind === "service" ? `在线服务（${e.protocol}）` : "在线文件"}「${eh(e.url)}」`;
}
function nh(e) {
	if (e.kind !== "url" && e.kind !== "service") return;
	rh(e.url);
	let t = $m(e.url);
	if (t.length) throw Error(`地址「${eh(e.url)}」里带了临时授权或密钥（${t.map((e) => `${e.param}：${e.by}`).join("；")}），不能写进存档、书架或地图包；请改用本机凭据`);
}
function rh(e) {
	let t;
	try {
		t = Zm(e);
	} catch {
		throw Error("地址不是合法网址");
	}
	if (t.protocol !== "https:" && t.protocol !== "http:") throw Error(`地址「${eh(e)}」不是 http / https`);
	if (t.username || t.password) throw Error(`地址「${eh(e)}」里带了用户名或密码，不能写进存档或地图包；请改用本机凭据`);
}
var ih = /https?:\/\/[^\s"'<>()\\]+/gi;
function ah(e) {
	if (!/https?:/i.test(e)) return [];
	let t = /* @__PURE__ */ new Set();
	for (let n of e.matchAll(ih)) $m(n[0].replace(/&amp;/g, "&")).length && t.add(n[0]);
	return [...t];
}
function oh(e) {
	let t = /* @__PURE__ */ new Set(), n = (e) => {
		if (typeof e == "string") for (let n of ah(e)) t.add(n);
		else if (Array.isArray(e)) for (let t of e) n(t);
		else if (e && typeof e == "object") for (let t of Object.values(e)) n(t);
	};
	return n(e), [...t];
}
function sh(e, t) {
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
function ch(e) {
	let t = 0;
	for (; t < e.length && t < 64 && (e[t] === 32 || e[t] === 10 || e[t] === 13 || e[t] === 9 || e[t] === 239 || e[t] === 187 || e[t] === 191);) t++;
	let n = e[t];
	return n !== 123 && n !== 91 && n !== 60 && !(e.length && e.subarray(0, 512).every((e) => e === 9 || e === 10 || e === 13 || e >= 32 && e !== 127)) ? [] : ah(new TextDecoder("utf-8", { fatal: !1 }).decode(e));
}
var lh = (e, t) => {
	let n = e.view[t]?.refs;
	return Array.isArray(n) ? n.filter((e) => jm(e) && typeof e.col == "string" && jm(e.to) && typeof e.to.source == "string" && typeof e.to.item == "string") : [];
};
function uh(e, t, n, r) {
	return Gm(e, t, (e) => {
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
function dh(e, t) {
	let n = new Set(e.map((e) => e.id));
	return e.map((e) => {
		let r = t.filter((t) => t.source === e.id && n.has(t.to.source));
		if (!r.length) return e;
		let i = { ...e.view };
		for (let e of r) i[e.item] = {
			...i[e.item],
			refs: [...(i[e.item]?.refs ?? []).filter((t) => t.col !== e.col), {
				col: e.col,
				to: e.to
			}]
		};
		return {
			...e,
			view: i
		};
	});
}
function fh(e, t) {
	let n = e.notes;
	if (!n || typeof n != "object") return e;
	let r = Object.fromEntries(Object.entries(n).flatMap(([e, n]) => {
		let r = n === "$deleted" ? n : t(n);
		return r ? [[e, r]] : [];
	})), { notes: i, ...a } = e;
	return Object.keys(r).length ? {
		...a,
		notes: r
	} : a;
}
function ph(e, t) {
	let n = e;
	for (let e of new Set(t.map((e) => e.source))) n = Gm(n, e, (n) => {
		let r = { ...n.notes ?? {} };
		for (let n of t.filter((t) => t.source === e)) n.value === null ? delete r[n.key] : r[n.key] = n.value;
		let { notes: i, ...a } = n;
		return Object.keys(r).length ? {
			...a,
			notes: r
		} : a;
	});
	return n;
}
function mh(e, t, n, r, i) {
	return Gm(e, t, (e) => {
		let t = [...lh(e, n).filter((e) => e.col !== r), ...i ? [{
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
// src/core/map/content/drawing.ts
var hh = /* @__PURE__ */ new Set([
	"image/png",
	"image/jpeg",
	"image/gif",
	"image/webp",
	"image/svg+xml"
]), gh = [
	{
		id: "level-image",
		label: "楼层底图图片（浏览器显示）",
		what: "picture",
		levelBackground: !0,
		draws: (e) => hh.has(e.kind)
	},
	{
		id: "raster-gdal",
		label: "地理栅格（GDAL 按视野取块）",
		what: "picture",
		draws: (e) => e.kind === "raster"
	},
	{
		id: "tile-layers",
		label: "栅格瓦片（按级别取块）",
		what: "picture",
		draws: (e) => {
			let t = e.detail.header;
			return typeof t?.tileType == "number" && t.tileType >= 2 && t.tileType <= 5 || !!e.detail.service && typeof e.detail.service == "object";
		}
	},
	{
		id: "video-element",
		label: "视频底图（浏览器视频元素）",
		what: "picture",
		draws: (e) => e.key === "video" && /^video\//.test(e.kind)
	},
	{
		id: "vector",
		label: "点线面要素（Leaflet 矢量）",
		what: "thing",
		draws: (e, t) => t === !0
	}
];
function _h(e, t = null) {
	return gh.find((n) => n.what === e.what && n.draws(e, t)) ?? null;
}
// src/core/map/content/skip-reasons.ts
var vh = [
	{
		test: /(^|\/)(\.ds_store|thumbs\.db|desktop\.ini|\._[^/]*)$|(^|\/)__macosx\//i,
		reason: "系统文件"
	},
	{
		test: /(^|\/)(readme|license|licence|copying|changelog|notice)[^/]*$/i,
		reason: "说明文档"
	},
	{
		test: /\.(md|markdown|txt|rtf|docx?|odt|html?|url|lnk)$/i,
		reason: "说明文档"
	}
];
function yh(e) {
	return vh.find((t) => t.test.test(e))?.reason ?? "不认识的格式，不是地图资料";
}
// src/core/map/content/home.ts
var bh = /* @__PURE__ */ r({
	declaredGeometry: () => xh,
	georefFromGdal: () => Dh,
	homeOf: () => wh,
	imagesOf: () => Oh,
	locatedOf: () => Sh,
	sourceCan: () => Th,
	svgSize: () => Eh
});
function xh(e) {
	return Array.isArray(e.detail.geometryFields) ? e.detail.geometryFields.length > 0 : e.kind !== "attributes" && null;
}
var Sh = (e) => e.detail.placed === !0 || xh(e), Ch = {
	structure: "tree",
	picture: "canvas",
	article: "note",
	foreign: "outside"
};
function wh(e, t = Sh(e)) {
	return e.count === 0 ? null : e.what === "thing" ? t === !1 ? "table" : "feature" : Ch[e.what];
}
function Th(e, t) {
	let n = Sm(t.reader);
	if (!n.detect && !n.serves) return { none: {
		as: "skipped",
		reason: yh(t.entry)
	} };
	let r = e.states.find((e) => e.id === t.id), i = e.loaded[t.id];
	if (!r?.read.ok || !i) return { none: {
		as: "failed",
		reason: r?.read.ok === !1 ? r.read.reason : "没有读出内容"
	} };
	let a = i.items, o = (e = "和地图无关，或者现在还画不了（现在只支持二维）") => ({ none: {
		as: "outside",
		reason: e
	} });
	if (n.relate === "document") return { scene: !0 };
	if (n.relate === "scenes") {
		let n = !!e.vtt[t.id]?.scenes.length, r = a.some((e) => e.what === "article");
		return n || r ? {
			...n ? { scene: !0 } : {},
			...r ? { article: !0 } : {}
		} : o();
	}
	let s = a.some((e) => e.what === "thing" || e.what === "structure") ? { data: !0 } : {};
	if (n.relate === "tables" || n.relate === "rows") return a.some((e) => e.count) ? {
		...s,
		table: !0,
		records: !0
	} : o("里面没有能用的列表");
	let c = n.relate === "places" ? { table: !0 } : {};
	if (n.baseAs && a.some((e) => e.what === "picture")) return {
		base: n.baseAs,
		...s,
		...c,
		...n.baseAs === "video" ? { media: !0 } : {}
	};
	let l = a.filter((e) => e.what === "picture"), u = l.find((e) => e.kind === "raster" && _h(e));
	if (u) {
		let e = u.detail;
		if (e.size?.[0] && e.size[1]) return {
			base: "raster",
			...s,
			...Dh(e.geoTransform, e.coordinateSystem?.wkt) || t.deps.length ? {} : { media: !0 }
		};
	}
	let d = l.find((e) => _h(e)?.levelBackground);
	if (d) {
		let e = d.detail, n = d.kind === "image/svg+xml" ? Eh(e.attrs) : null, r = e.width ?? n?.width ?? e.gdal?.size?.[0], i = e.height ?? n?.height ?? e.gdal?.size?.[1];
		if (!r || !i) return {
			media: !0,
			...o("读不出这张图的尺寸")
		};
		let a = t.files.find((e) => e.path === t.entry), c = Dh(e.gdal?.geoTransform, e.gdal?.coordinateSystem?.wkt);
		return {
			...s,
			image: {
				kind: "image",
				name: t.name,
				width: r,
				height: i,
				src: a.asset,
				bytes: a.size,
				type: a.mime,
				...c ? { georef: c } : {}
			},
			...c || t.deps.length ? {} : { media: !0 }
		};
	}
	return s.data ? {
		...s,
		...c
	} : {
		...a.every((e) => e.what === "picture" || e.what === "foreign") ? { media: !0 } : {},
		...o()
	};
}
function Eh(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => {
		let t = typeof e == "string" ? /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/.exec(e) : null, n = t ? Number(t[1]) : typeof e == "number" ? e : NaN;
		return Number.isFinite(n) && n > 0 ? n : void 0;
	}, r = typeof t.viewBox == "string" ? t.viewBox.trim().split(/[\s,]+/).map(Number) : [], i = r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0, a = n(t.width) ?? (i ? r[2] : void 0), o = n(t.height) ?? (i ? r[3] : void 0);
	return a && o ? {
		width: a,
		height: o
	} : null;
}
function Dh(e, t) {
	if (!Array.isArray(e) || e.length !== 6 || !e.every((e) => typeof e == "number" && Number.isFinite(e))) return;
	let [n, r, i, a, o, s] = e;
	if (r !== 1 || i !== 0 || n !== 0 || o !== 0 || s !== 1 || a !== 0) return {
		kind: "affine",
		a: r,
		b: i,
		c: n,
		d: o,
		e: s,
		f: a,
		source: "gdal",
		...t ? { crs: t } : {}
	};
}
function Oh(e) {
	return e.docs.filter((e) => !e.parent).flatMap((t) => {
		let n = Th(e, t).image;
		return n ? [{
			source: t.id,
			name: t.name.replace(/\.[^.]+$/, ""),
			entry: t.entry,
			image: n
		}] : [];
	}).sort((e, t) => e.entry.localeCompare(t.entry, void 0, {
		numeric: !0,
		sensitivity: "base"
	})).map(({ source: e, name: t, image: n }) => ({
		source: e,
		name: t,
		image: n
	}));
}
export { gp as $, Q as $n, Bl as $t, Bm as A, Pc as An, Iu as At, bm as B, ic as Bn, Cu as Bt, oh as C, pl as Cn, ud as Ct, ph as D, ol as Dn, ju as Dt, Jm as E, sl as En, Fu as Et, sh as F, kc as Fn, Ou as Ft, pm as G, Ts as Gn, du as Gt, Sm as H, $s as Hn, vu as Ht, Lm as I, vc as In, uu as It, Pp as J, Ds as Jn, Fl as Jt, Vp as K, fs as Kn, tu as Kt, Rm as L, yc as Ln, Eu as Lt, eh as M, jc as Mn, zu as Mt, Pm as N, Oc as Nn, mu as Nt, uh as O, zc as On, Mu as Ot, Fm as P, Dc as Pn, hu as Pt, Cp as Q, Cs as Qn, Ul as Qt, dh as R, _c as Rn, fu as Rt, zm as S, dl as Sn, dd as St, $m as T, cl as Tn, Lu as Tt, lm as U, Zs as Un, Du as Ut, Cm as V, rc as Vn, pu as Vt, Wp as W, Qs as Wn, lu as Wt, Tp as X, ns as Xn, ru as Xt, jp as Y, hs as Yn, eu as Yt, Fp as Z, ms as Zn, Yl as Zt, Gm as _, bl as _n, Cd as _t, Oh as a, ql as an, yp as at, lh as b, hl as bn, Hd as bt, Tm as c, Vl as cn, Yf as ct, rh as d, Pl as dn, hf as dt, $l as en, _s as er, _p as et, nh as f, Ml as fn, Rf as ft, Dm as g, xl as gn, gf as gt, fh as h, Cl as hn, bf as ht, bh as i, Wl as in, vp as it, th as j, Fc as jn, Nu as jt, mh as k, $ as kn, Ru as kt, Im as l, Gl as ln, up as lt, Em as m, Tl as mn, Wf as mt, Dh as n, Zl as nn, xp as nt, Th as o, Xl as on, Xf as ot, Km as p, El as pn, Kf as pt, Np as q, os as qn, nu as qt, wh as r, Jl as rn, Sp as rt, _h as s, Kl as sn, ep as st, xh as t, Ql as tn, cs as tr, bp as tt, Nm as u, Dl as un, xf as ut, Wm as v, Sl as vn, of as vt, ch as w, ul as wn, uf as wt, qm as x, ml as xn, ad as xt, Mm as y, _l as yn, af as yt, xm as z, hc as zn, Su as zt };
