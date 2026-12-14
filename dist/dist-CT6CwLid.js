// node_modules/@loaders.gl/loader-utils/dist/lib/env-utils/assert.js
function e(e, t) {
	if (!e) throw Error(t || "loader assertion failed.");
}
// node_modules/@probe.gl/env/dist/lib/globals.js
var t = globalThis;
globalThis.document;
var n = globalThis.process || {};
globalThis.console, globalThis.navigator;
// node_modules/@probe.gl/env/dist/lib/is-electron.js
function r(e) {
	if (typeof window < "u" && window.process?.type === "renderer" || typeof process < "u" && process.versions?.electron) return !0;
	let t = typeof navigator < "u" && navigator.userAgent, n = e || t;
	return !!(n && n.indexOf("Electron") >= 0);
}
// node_modules/@probe.gl/env/dist/lib/is-browser.js
function i() {
	return !(typeof process == "object" && String(process) === "[object process]" && !process?.browser) || r();
}
// node_modules/@probe.gl/env/dist/index.js
var a = "4.1.2";
// node_modules/@probe.gl/log/dist/utils/assert.js
function o(e, t) {
	if (!e) throw Error(t || "Assertion failed");
}
// node_modules/@probe.gl/log/dist/loggers/log-utils.js
function s(e) {
	if (!e) return 0;
	let t;
	switch (typeof e) {
		case "number":
			t = e;
			break;
		case "object":
			t = e.logLevel || e.priority || 0;
			break;
		default: return 0;
	}
	return o(Number.isFinite(t) && t >= 0), t;
}
function c(e) {
	let { logLevel: t, message: n } = e;
	e.logLevel = s(t);
	let r = e.args ? Array.from(e.args) : [];
	for (; r.length && r.shift() !== n;);
	switch (typeof t) {
		case "string":
		case "function":
			n !== void 0 && r.unshift(n), e.message = t;
			break;
		case "object": Object.assign(e, t);
	}
	typeof e.message == "function" && (e.message = e.message());
	let i = typeof e.message;
	return o(i === "string" || i === "object"), Object.assign(e, { args: r }, e.opts);
}
// node_modules/@probe.gl/log/dist/loggers/base-log.js
var l = () => {}, u = class {
	constructor({ level: e = 0 } = {}) {
		this.userData = {}, this._onceCache = /* @__PURE__ */ new Set(), this._level = e;
	}
	set level(e) {
		this.setLevel(e);
	}
	get level() {
		return this.getLevel();
	}
	setLevel(e) {
		return this._level = e, this;
	}
	getLevel() {
		return this._level;
	}
	warn(e, ...t) {
		return this._log("warn", 0, e, t, { once: !0 });
	}
	error(e, ...t) {
		return this._log("error", 0, e, t);
	}
	log(e, t, ...n) {
		return this._log("log", e, t, n);
	}
	info(e, t, ...n) {
		return this._log("info", e, t, n);
	}
	once(e, t, ...n) {
		return this._log("once", e, t, n, { once: !0 });
	}
	_log(e, t, n, r, i = {}) {
		let a = c({
			logLevel: t,
			message: n,
			args: this._buildArgs(t, n, r),
			opts: i
		});
		return this._createLogFunction(e, a, i);
	}
	_buildArgs(e, t, n) {
		return [
			e,
			t,
			...n
		];
	}
	_createLogFunction(e, t, n) {
		if (!this._shouldLog(t.logLevel)) return l;
		let r = this._getOnceTag(n.tag ?? t.tag ?? t.message);
		if ((n.once || t.once) && r !== void 0) {
			if (this._onceCache.has(r)) return l;
			this._onceCache.add(r);
		}
		return this._emit(e, t);
	}
	_shouldLog(e) {
		return this.getLevel() >= s(e);
	}
	_getOnceTag(e) {
		if (e !== void 0) try {
			return typeof e == "string" ? e : String(e);
		} catch {
			return;
		}
	}
};
// node_modules/@probe.gl/log/dist/utils/local-storage.js
function ee(e) {
	try {
		let t = window[e], n = "__storage_test__";
		return t.setItem(n, n), t.removeItem(n), t;
	} catch {
		return null;
	}
}
var te = class {
	constructor(e, t, n = "sessionStorage") {
		this.storage = ee(n), this.id = e, this.config = t, this._loadConfiguration();
	}
	getConfiguration() {
		return this.config;
	}
	setConfiguration(e) {
		if (Object.assign(this.config, e), this.storage) {
			let e = JSON.stringify(this.config);
			this.storage.setItem(this.id, e);
		}
	}
	_loadConfiguration() {
		let e = {};
		if (this.storage) {
			let t = this.storage.getItem(this.id);
			e = t ? JSON.parse(t) : {};
		}
		return Object.assign(this.config, e), this;
	}
};
// node_modules/@probe.gl/log/dist/utils/formatters.js
function ne(e) {
	let t;
	return t = e < 10 ? `${e.toFixed(2)}ms` : e < 100 ? `${e.toFixed(1)}ms` : e < 1e3 ? `${e.toFixed(0)}ms` : `${(e / 1e3).toFixed(2)}s`, t;
}
function d(e, t = 8) {
	let n = Math.max(t - e.length, 0);
	return `${" ".repeat(n)}${e}`;
}
// node_modules/@probe.gl/log/dist/utils/color.js
var f;
(function(e) {
	e[e.BLACK = 30] = "BLACK", e[e.RED = 31] = "RED", e[e.GREEN = 32] = "GREEN", e[e.YELLOW = 33] = "YELLOW", e[e.BLUE = 34] = "BLUE", e[e.MAGENTA = 35] = "MAGENTA", e[e.CYAN = 36] = "CYAN", e[e.WHITE = 37] = "WHITE", e[e.BRIGHT_BLACK = 90] = "BRIGHT_BLACK", e[e.BRIGHT_RED = 91] = "BRIGHT_RED", e[e.BRIGHT_GREEN = 92] = "BRIGHT_GREEN", e[e.BRIGHT_YELLOW = 93] = "BRIGHT_YELLOW", e[e.BRIGHT_BLUE = 94] = "BRIGHT_BLUE", e[e.BRIGHT_MAGENTA = 95] = "BRIGHT_MAGENTA", e[e.BRIGHT_CYAN = 96] = "BRIGHT_CYAN", e[e.BRIGHT_WHITE = 97] = "BRIGHT_WHITE";
})(f ||= {});
var p = 10;
function m(e) {
	return typeof e == "string" ? (e = e.toUpperCase(), f[e] || f.WHITE) : e;
}
function re(e, t, n) {
	return !i && typeof e == "string" && (t && (e = `\u001b[${m(t)}m${e}\u001b[39m`), n && (e = `\u001b[${m(n) + p}m${e}\u001b[49m`)), e;
}
// node_modules/@probe.gl/log/dist/utils/autobind.js
function ie(e, t = ["constructor"]) {
	let n = Object.getPrototypeOf(e), r = Object.getOwnPropertyNames(n), i = e;
	for (let n of r) {
		let r = i[n];
		typeof r == "function" && (t.find((e) => n === e) || (i[n] = r.bind(e)));
	}
}
// node_modules/@probe.gl/log/dist/probe.js
var h = class {
	getHighResolutionTimer() {
		let e;
		if (i() && t.performance) e = t?.performance?.now?.();
		else if ("hrtime" in n) {
			let t = n?.hrtime?.();
			e = t[0] * 1e3 + t[1] / 1e6;
		} else e = Date.now();
		return e;
	}
	getMemoryUsageMB() {
		let e = (t?.performance)?.memory?.usedJSHeapSize;
		return e == null ? null : Math.trunc(e / 1024 / 1024);
	}
}, g = new h();
globalThis.Probe = h, globalThis.probe = g;
// node_modules/@probe.gl/log/dist/loggers/probe-log.js
var _ = {
	debug: i() && console.debug || console.log,
	log: console.log,
	info: console.info,
	warn: console.warn,
	error: console.error
}, v = {
	enabled: !0,
	level: 0
}, y = class extends u {
	constructor({ id: e } = { id: "" }) {
		super({ level: 0 }), this.VERSION = a, this._startTs = g.getHighResolutionTimer(), this._deltaTs = g.getHighResolutionTimer(), this.userData = {}, this.LOG_THROTTLE_TIMEOUT = 0, this.id = e, this.userData = {}, this._storage = new te(`__probe-${this.id}__`, { [this.id]: v }), this.timeStamp(`${this.id} started`), ie(this), Object.seal(this);
	}
	isEnabled() {
		return this._getConfiguration().enabled;
	}
	getLevel() {
		return this._getConfiguration().level;
	}
	getTotal() {
		return Number((g.getHighResolutionTimer() - this._startTs).toPrecision(10));
	}
	getDelta() {
		return Number((g.getHighResolutionTimer() - this._deltaTs).toPrecision(10));
	}
	set priority(e) {
		this.level = e;
	}
	get priority() {
		return this.level;
	}
	getPriority() {
		return this.level;
	}
	enable(e = !0) {
		return this._updateConfiguration({ enabled: e }), this;
	}
	setLevel(e) {
		return this._updateConfiguration({ level: e }), this;
	}
	get(e) {
		return this._getConfiguration()[e];
	}
	set(e, t) {
		this._updateConfiguration({ [e]: t });
	}
	settings() {
		console.table ? console.table(this._storage.config) : console.log(this._storage.config);
	}
	assert(e, t) {
		if (!e) throw Error(t || "Assertion failed");
	}
	warn(e, ...t) {
		return this._log("warn", 0, e, t, {
			method: _.warn,
			once: !0
		});
	}
	error(e, ...t) {
		return this._log("error", 0, e, t, { method: _.error });
	}
	deprecated(e, t) {
		return this.warn(`\`${e}\` is deprecated and will be removed \
in a later version. Use \`${t}\` instead`);
	}
	removed(e, t) {
		return this.error(`\`${e}\` has been removed. Use \`${t}\` instead`);
	}
	probe(e, t, ...n) {
		let r = g.getMemoryUsageMB();
		if (r !== null) {
			let e = `${r}MB `;
			typeof t == "function" ? t = () => `${e}${t()}` : typeof t == "string" && (t = `${e}${t}`);
		}
		return this._log("log", e, t, n, {
			method: _.log,
			time: !0,
			once: !0
		});
	}
	log(e, t, ...n) {
		return this._log("log", e, t, n, { method: _.debug });
	}
	info(e, t, ...n) {
		return this._log("info", e, t, n, { method: console.info });
	}
	once(e, t, ...n) {
		return this._log("once", e, t, n, {
			method: _.debug || _.info,
			once: !0
		});
	}
	table(e, t, n) {
		return t ? this._log("table", e, t, n && [n] || [], {
			method: console.table || l,
			tag: x(t)
		}) : l;
	}
	time(e, t) {
		return this._log("time", e, t, [], { method: console.time ? console.time : console.info });
	}
	timeEnd(e, t) {
		return this._log("time", e, t, [], { method: console.timeEnd ? console.timeEnd : console.info });
	}
	timeStamp(e, t) {
		return this._log("time", e, t, [], { method: console.timeStamp || l });
	}
	group(e, t, n = { collapsed: !1 }) {
		let r = (n.collapsed ? console.groupCollapsed : console.group) || console.info;
		return this._log("group", e, t, [], { method: r });
	}
	groupCollapsed(e, t, n = {}) {
		return this.group(e, t, Object.assign({}, n, { collapsed: !0 }));
	}
	groupEnd(e) {
		return this._log("groupEnd", e, "", [], { method: console.groupEnd || l });
	}
	withGroup(e, t, n) {
		this.group(e, t)();
		try {
			n();
		} finally {
			this.groupEnd(e)();
		}
	}
	trace() {
		console.trace && console.trace();
	}
	_shouldLog(e) {
		return this.isEnabled() && super._shouldLog(e);
	}
	_emit(e, t) {
		let n = t.method;
		o(n), t.total = this.getTotal(), t.delta = this.getDelta(), this._deltaTs = g.getHighResolutionTimer();
		let r = b(this.id, t.message, t);
		return n.bind(console, r, ...t.args);
	}
	_getConfiguration() {
		return this._storage.config[this.id] || this._updateConfiguration(v), this._storage.config[this.id];
	}
	_updateConfiguration(e) {
		let t = this._storage.config[this.id] || { ...v };
		this._storage.setConfiguration({ [this.id]: {
			...t,
			...e
		} });
	}
};
y.VERSION = a;
function b(e, t, n) {
	if (typeof t == "string") {
		let r = n.time ? d(ne(n.total)) : "";
		t = n.time ? `${e}: ${r}  ${t}` : `${e}: ${t}`, t = re(t, n.color, n.background);
	}
	return t;
}
function x(e) {
	for (let t in e) for (let n in e[t]) return n || "untitled";
	return "empty";
}
var S = "v4.5.5";
function C() {
	let e = new y({ id: "loaders.gl" });
	return globalThis.loaders ||= {}, globalThis.loaders.log = e, globalThis.loaders.version = S, globalThis.probe ||= {}, globalThis.probe.loaders = e, e;
}
var ae = C(), w = (e) => typeof e == "function", T = (e) => typeof e == "object" && !!e, oe = (e) => typeof SharedArrayBuffer < "u" && e instanceof SharedArrayBuffer, se = (e) => T(e) && typeof e.byteLength == "number" && typeof e.slice == "function", E = (e) => typeof Response < "u" && e instanceof Response || T(e) && w(e.arrayBuffer) && w(e.text) && w(e.json), D = (e) => typeof Blob < "u" && e instanceof Blob;
// node_modules/@loaders.gl/loader-utils/dist/lib/binary-utils/array-buffer-utils.js
function ce(e, t, n) {
	if (n ||= e.byteLength, e.byteLength < n || t.byteLength < n) return !1;
	let r = new Uint8Array(e), i = new Uint8Array(t);
	for (let e = 0; e < r.length; ++e) if (r[e] !== i[e]) return !1;
	return !0;
}
// node_modules/@loaders.gl/loader-utils/dist/lib/binary-utils/memory-conversion-utils.js
function le(e) {
	if (e instanceof ArrayBuffer) return e;
	if (oe(e)) return O(e);
	let { buffer: t, byteOffset: n, byteLength: r } = e;
	return t instanceof ArrayBuffer && n === 0 && r === t.byteLength ? t : O(t, n, r);
}
function O(e, t = 0, n = e.byteLength - t) {
	let r = new Uint8Array(e, t, n), i = new Uint8Array(r.length);
	return i.set(r), i.buffer;
}
// node_modules/@loaders.gl/loader-utils/dist/lib/path-utils/path.js
function ue(e) {
	let t = e ? e.lastIndexOf("/") : -1;
	return t >= 0 ? e.substr(t + 1) : e;
}
// node_modules/@loaders.gl/core/dist/lib/utils/mime-type-utils.js
var k = /^data:([-\w.]+\/[-\w.+]+)(;|,)/, A = /^([-\w.]+\/[-\w.+]+)/;
function j(e, t) {
	return e.toLowerCase() === t.toLowerCase();
}
function M(e) {
	let t = A.exec(e);
	return t ? t[1] : e;
}
function N(e) {
	let t = k.exec(e);
	return t ? t[1] : "";
}
// node_modules/@loaders.gl/core/dist/lib/utils/url-utils.js
var P = /\?.*/;
function F(e) {
	return e.replace(P, "");
}
// node_modules/@loaders.gl/core/dist/lib/utils/resource-utils.js
function I(e) {
	return E(e) ? e.url : D(e) ? ("name" in e ? e.name : "") || "" : typeof e == "string" ? e : "";
}
function L(e) {
	if (E(e)) {
		let t = e.headers.get("content-type") || "", n = F(e.url);
		return M(t) || N(n);
	}
	return D(e) ? e.type || "" : typeof e == "string" ? N(e) : "";
}
// node_modules/@loaders.gl/core/dist/lib/loader-utils/option-utils.js
var R = [
	"baseUrl",
	"fetch",
	"mimeType",
	"fallbackMimeType",
	"ignoreRegisteredLoaders",
	"nothrow",
	"log",
	"useLocalLibraries",
	"CDN",
	"worker",
	"maxConcurrency",
	"maxMobileConcurrency",
	"reuseWorkers",
	"_nodeWorkers",
	"_workerType",
	"limit",
	"_limitMB",
	"batchSize",
	"batchDebounceMs",
	"metadata",
	"transforms"
];
function z() {
	globalThis.loaders = globalThis.loaders || {};
	let { loaders: e } = globalThis;
	return e._state ||= {}, e._state;
}
function B(e) {
	let t = V(e);
	H(t);
	for (let e of R) t.core && t.core[e] !== void 0 && delete t[e];
	return t.core && t.core._workerType !== void 0 && delete t._worker, t;
}
function V(e) {
	let t = { ...e };
	return e.core && (t.core = { ...e.core }), t;
}
function H(e) {
	e.baseUri !== void 0 && (e.core ||= {}, e.core.baseUrl === void 0 && (e.core.baseUrl = e.baseUri));
	for (let t of R) if (e[t] !== void 0) {
		let n = e.core = e.core || {};
		n[t] === void 0 && (n[t] = e[t]);
	}
	let t = e._worker;
	t !== void 0 && (e.core ||= {}, e.core._workerType === void 0 && (e.core._workerType = t));
}
// node_modules/@loaders.gl/core/dist/lib/loader-utils/normalize-loader.js
function U(e) {
	return e ? (Array.isArray(e) && (e = e[0]), Array.isArray(e?.extensions)) : !1;
}
function W(t) {
	e(t, "null loader"), e(U(t), "invalid loader");
	let n;
	return Array.isArray(t) && (n = t[1], t = t[0], t = {
		...t,
		options: {
			...t.options,
			...n
		}
	}), (t?.parseTextSync || t?.parseText) && (t.text = !0), t.text || (t.binary = !0), t;
}
// node_modules/@loaders.gl/core/dist/lib/api/register-loaders.js
var de = () => {
	let e = z();
	return e.loaderRegistry = e.loaderRegistry || [], e.loaderRegistry;
};
function fe() {
	return de();
}
// node_modules/@loaders.gl/core/dist/lib/api/select-loader.js
var pe = /\.([^.]+)$/;
async function me(e, t = [], n, r) {
	if (!q(e)) return null;
	let i = B(n || {});
	if (i.core ||= {}, e instanceof Response && G(e)) {
		let n = K(await e.clone().text(), t, {
			...i,
			core: {
				...i.core,
				nothrow: !0
			}
		}, r);
		if (n) return n;
	}
	let a = K(e, t, {
		...i,
		core: {
			...i.core,
			nothrow: !0
		}
	}, r);
	if (a) return a;
	if (D(e) && (e = await e.slice(0, 10).arrayBuffer(), a = K(e, t, i, r)), !a && e instanceof Response && G(e) && (a = K(await e.clone().text(), t, i, r)), !a && !i.core.nothrow) throw Error(J(e));
	return a;
}
function G(e) {
	let t = L(e);
	return !!(t && (t.startsWith("text/") || t === "application/json" || t.endsWith("+json")));
}
function K(e, t = [], n, r) {
	if (!q(e)) return null;
	let i = B(n || {});
	if (i.core ||= {}, t && !Array.isArray(t)) return W(t);
	let a = [];
	t && (a = a.concat(t)), i.core.ignoreRegisteredLoaders || a.push(...fe()), ge(a);
	let o = he(e, a, i, r);
	if (!o && !i.core.nothrow) throw Error(J(e));
	return o;
}
function he(e, t, n, r) {
	let i = I(e), a = L(e), o = F(i) || r?.url, s = null, c = "";
	return n?.core?.mimeType && (s = Y(t, n?.core?.mimeType), c = `match forced by supplied MIME type ${n?.core?.mimeType}`), s ||= _e(t, o), c ||= s ? `matched url ${o}` : "", s ||= Y(t, a), c ||= s ? `matched MIME type ${a}` : "", s ||= ye(t, e), c ||= s ? `matched initial data ${Q(e)}` : "", n?.core?.fallbackMimeType && (s ||= Y(t, n?.core?.fallbackMimeType), c ||= s ? `matched fallback MIME type ${a}` : ""), c && ae.log(1, `selectLoader selected ${s?.name}: ${c}.`), s;
}
function q(e) {
	return !(e instanceof Response && e.status === 204);
}
function J(e) {
	let t = I(e), n = L(e), r = "No valid loader found (";
	r += t ? `${ue(t)}, ` : "no url provided, ", r += `MIME type: ${n ? `"${n}"` : "not provided"}, `;
	let i = e ? Q(e) : "";
	return r += i ? ` first bytes: "${i}"` : "first bytes: not available", r += ")", r;
}
function ge(e) {
	for (let t of e) W(t);
}
function _e(e, t) {
	let n = t && pe.exec(t), r = n && n[1];
	return r ? ve(e, r) : null;
}
function ve(e, t) {
	t = t.toLowerCase();
	for (let n of e) for (let e of n.extensions) if (e.toLowerCase() === t) return n;
	return null;
}
function Y(e, t) {
	for (let n of e) if (n.mimeTypes?.some((e) => j(t, e)) || j(t, `application/x.${n.id}`)) return n;
	return null;
}
function ye(e, t) {
	if (!t) return null;
	for (let n of e) if (typeof t == "string") {
		if (X(t, n)) return n;
	} else if (ArrayBuffer.isView(t)) {
		if (Z(t.buffer, t.byteOffset, n)) return n;
	} else if (t instanceof ArrayBuffer && Z(t, 0, n)) return n;
	return null;
}
function X(e, t) {
	return t.testText ? t.testText(e) : (Array.isArray(t.tests) ? t.tests : [t.tests]).some((t) => e.startsWith(t));
}
function Z(e, t, n) {
	return (Array.isArray(n.tests) ? n.tests : [n.tests]).some((r) => be(e, t, n, r));
}
function be(e, t, n, r) {
	if (se(r)) return ce(r, e, r.byteLength);
	switch (typeof r) {
		case "function": return r(le(e));
		case "string": return r === $(e, t, r.length);
		default: return !1;
	}
}
function Q(e, t = 5) {
	return typeof e == "string" ? e.slice(0, t) : ArrayBuffer.isView(e) ? $(e.buffer, e.byteOffset, t) : e instanceof ArrayBuffer ? $(e, 0, t) : "";
}
function $(e, t, n) {
	if (e.byteLength < t + n) return "";
	let r = new DataView(e), i = "";
	for (let e = 0; e < n; e++) i += String.fromCharCode(r.getUint8(t + e));
	return i;
}
export { me as selectLoader };
