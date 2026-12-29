import { l as e } from "./__vite-browser-external-VjcEsiHP.js";
import { a as t, f as n } from "./corpus-shape-wn17vcpz.js";
var r = "/T", i = [
	"result",
	"full",
	"both"
];
function a(e) {
	let t = new TextEncoder().encode(JSON.stringify(e)), n = "";
	for (let e of t) n += String.fromCharCode(e);
	return btoa(n);
}
function o(e) {
	let t = atob(e), n = Uint8Array.from(t, (e) => e.charCodeAt(0));
	return JSON.parse(new TextDecoder().decode(n));
}
var s = (e, t) => `D${e}:${a(t)}`, c = (e, t) => `T${e}:${a(t)}`, l = /D([a-z]+):([A-Za-z0-9+/=]+)/g, u = /T([a-z]+):([A-Za-z0-9+/=]+)([\s\S]*?)\/T/g;
function d(e) {
	return e.includes("");
}
function f(e, t = {
	dice: /* @__PURE__ */ new Map(),
	tables: /* @__PURE__ */ new Map()
}) {
	let n = (e, t, n) => {
		let r = e.get(t) ?? [];
		r.includes(n) || r.push(n), e.set(t, r);
	};
	for (let r of e) if (d(r)) {
		for (let e of r.matchAll(l)) t.dice.set(e[1], [...t.dice.get(e[1]) ?? [], e[2]]);
		for (let e of r.matchAll(u)) n(t.tables, e[1], e[2]);
	}
	return t;
}
function p(e, t, n) {
	if (!d(e)) return e;
	let i = (e) => e.replace(l, (e, r, i) => {
		let a = n.dice ? t?.dice.get(i)?.shift() : void 0;
		return a ? `（本次骰出 ${a}）` : "";
	});
	return i(e.replace(u, (e, r, a, o) => {
		let s = i(o), c = t?.tables.get(a);
		return !c || n.table === "full" ? s : n.table === "result" ? c : `${s.replace(/\s+$/, "")}\n${c}`;
	})).replaceAll(r, "");
}
var m = (e) => e.includes("T"), h = "#\\$prompt_number:?([^$]*)\\$#", g = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function _(e, t = h) {
	return [...e.matchAll(new RegExp(t, "g"))].map((e) => {
		let t = {};
		for (let n of (e[1] ?? "").split(",").map((e) => e.trim()).filter(Boolean)) {
			let [e, r] = n.split("=").map((e) => e.trim());
			t[e] = r;
		}
		return {
			raw: e[0],
			title: t.title ?? null,
			default: g(t.default, 0),
			min: g(t.min, 0),
			max: t.max === void 0 || g(t.max, Infinity) === Infinity ? null : g(t.max, 0)
		};
	});
}
function v(e, t, n = h) {
	let r = _(e, n);
	if (t.length !== r.length) throw Error(`要填 ${r.length} 个数，给了 ${t.length} 个`);
	r.forEach((e, n) => {
		let r = t[n];
		if (!Number.isFinite(r)) throw Error(`第 ${n + 1} 个数不是数字`);
		if (r < e.min || e.max !== null && r > e.max) throw Error(`${e.title ?? `第 ${n + 1} 个数`}要在 ${e.min}～${e.max ?? "不限"} 之间`);
	});
	let i = 0;
	return e.replace(new RegExp(n, "g"), () => String(t[i++]));
}
function y(e) {
	return e.split(";").map((e) => e.trim()).filter(Boolean);
}
function b(e, t) {
	let n = e.findIndex((e) => {
		if (!e) return !1;
		let n = (t) => e.pad && t === 0 ? 100 : t;
		return e.exact == null ? e.min != null && e.max != null && n(e.min) <= t && t <= n(e.max) : n(e.exact) === t;
	});
	return n >= 0 ? n : null;
}
function x(e, t, n) {
	if (!n || n.max - n.min > 1e5) return t.some((t) => !!e[t]);
	let r = new Set(t);
	for (let t = n.min; t <= n.max; t++) {
		let n = b(e, t);
		if (n !== null && r.has(n)) return !0;
	}
	return !1;
}
var S = 1e4, C = (e) => !!e && typeof e == "object" && !Array.isArray(e), w = (e) => typeof e == "string" ? e.trim().replace(/^\{@trpgSecret ([\s\S]*)\}$/, "$1") : e;
function T(n) {
	let r = w(n);
	if (typeof r != "string") return null;
	let i = r.trim(), a = /^\{@dice ([^}|]+)([^}]+)?\}$/.exec(i), o = (a ? a[1] : i).split(";")[0].trim();
	if (!o || !a && e(i).some((e) => e.kind !== "text")) return null;
	let s = t(o);
	return s.ok && s.diceCount > 0 ? o : null;
}
var E = /^\d+([-\u2012-\u2014\u2212]\d+)?/;
function D(e) {
	let t = w(e);
	return t == null ? !1 : C(t) && t.roll ? !0 : typeof t == "number" ? Number.isInteger(t) : typeof t == "string" && E.test(t);
}
var O = (e) => e === "00" ? 100 : Number(e);
function k(e) {
	let t = w(e);
	if (C(t)) {
		let e = t.roll;
		return t.type === "cell" && e && (e.exact != null || e.min != null && e.max != null) ? e : null;
	}
	let n = String(t ?? "").trim(), r = /^(\d+) or (lower|higher)$/i.exec(n);
	if (r) return r[2].toLowerCase() === "lower" ? {
		min: -Infinity,
		max: Number(r[1])
	} : {
		min: Number(r[1]),
		max: Infinity
	};
	let i = /^(\d+)(?:[-\u2012-\u2014\u2212](\d+))?$/.exec(n);
	if (i) return i[2] === void 0 ? { exact: O(i[1]) } : {
		min: Number(i[1]),
		max: O(i[2])
	};
	let a = /^(\d+)\+$/.exec(n);
	return a ? {
		min: Number(a[1]),
		max: Infinity
	} : null;
}
var A = (e) => {
	let r = t(e);
	return r.ok && r.simple?.dice.length ? n(r.simple) : null;
};
function j(e) {
	let t = Array.isArray(e.colLabels) ? e.colLabels : [], n = Array.isArray(e.rows) ? e.rows : [];
	if (t.length < 2 || !n.length) return null;
	let r = T(t[0]);
	if (!r || !n.every((e) => Array.isArray(e) && D(e[0]))) return null;
	let i = n.map((e) => k(e[0]));
	return {
		formula: r,
		rolls: i,
		gaps: P(r, i)
	};
}
var M = (e, t) => b(e.rolls, t), N = (e) => {
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (; e[n + 1] === e[n] + 1;) n++;
		t.push(e[n] === r ? String(r) : `${r}-${e[n]}`);
	}
	return t.join("、");
};
function P(e, t) {
	let n = A(e);
	if (!n || n.max - n.min > 2e3) return "";
	let r = [];
	for (let e = n.min; e <= n.max; e++) b(t, e) === null && r.push(e);
	return N(r);
}
function F(e, t) {
	let n = A(e);
	if (!n || t < 1) return null;
	let r = n.max - n.min + 1, i = Math.floor(r / t), a = r % t, o = n.min;
	return Array.from({ length: t }, (e, t) => {
		let n = i + +(t < a);
		if (!n) return "";
		let r = o;
		return o += n, n === 1 ? String(r) : `${r}-${o - 1}`;
	});
}
export { s as _, k as a, c as b, v as c, b as d, y as f, f as g, p as h, M as i, _ as l, r as m, A as n, j as o, i as p, T as r, S as s, F as t, x as u, d as v, o as x, m as y };
