// \0rolldown/runtime.js
var e = Object.create, t = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, o = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, n) => {
	let r = {};
	for (var i in e) t(r, i, {
		get: e[i],
		enumerable: !0
	});
	return n || t(r, Symbol.toStringTag, { value: "Module" }), r;
}, c = (e, i, o, s) => {
	if (i && typeof i == "object" || typeof i == "function") for (var c = r(i), l = 0, u = c.length, d; l < u; l++) d = c[l], !a.call(e, d) && d !== o && t(e, d, {
		get: ((e) => i[e]).bind(null, d),
		enumerable: !(s = n(i, d)) || s.enumerable
	});
	return e;
}, l = (n, r, o) => (o = n == null ? {} : e(i(n)), c(r || !n || !n.__esModule || !a.call(n, "default") ? t(o, "default", {
	value: n,
	enumerable: !0
}) : o, n));
// src/library/inline-text.ts
function u(e) {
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
var d = /* @__PURE__ */ new Set([
	"filter",
	"book",
	"adventure"
]), f = { quickref: 4 };
function p(e, t = "") {
	let n = e.split("|"), r = f[t];
	return r === void 0 ? ((n.length >= 3 && !d.has(t) ? n[n.length - 1] : "") || n[0]).trim() : (n[r]?.trim() || n[0]).trim();
}
var m = {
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
}, h = /* @__PURE__ */ new Set([
	"dice",
	"autodice",
	"damage",
	"hit",
	"d20",
	"initiative",
	"chance",
	"recharge"
]), g = (e) => /^\d/.test(e.trim()) ? `+${e.trim()}` : e.trim(), _ = {
	hit: (e) => g(e),
	d20: (e) => g(e),
	initiative: (e) => g(e),
	chance: (e) => `${e}% 几率`,
	recharge: (e) => `${e && e !== "6" ? `${e}–6` : "6"} 恢复`
}, v = (e) => u(e).flatMap((e) => e.kind === "tag" ? [{
	tag: e.tag,
	args: e.content.split("|").map((e) => e.trim())
}] : []), y = /* @__PURE__ */ new Map(), b = ({ tag: e, args: t }) => `{@${e}${t.join("") ? ` ${t.join("|")}` : ""}}`, x = (e) => e === "link" || e === "area" || e.startsWith("trpg"), S = (e) => v(e).filter((e) => !x(e.tag)).map(b).filter((e) => !y.has(e));
function C(e) {
	for (let [t, n] of e) y.set(t, n);
}
function w() {
	y.clear();
}
function T(e, t) {
	let { tag: n, args: r } = e, [i = "", a = "", o = ""] = r, s = x(n) ? void 0 : y.get(b(e));
	if (s) return s;
	if (h.has(n)) return a || _[n]?.(i) || i.replace(/;/g, "/");
	switch (n) {
		case "dc": return `DC ${a || i}`;
		case "skill": return o || t.skill?.(i) || i;
		case "actSave": return `${t.ability?.(i.toLowerCase()) ?? i.toUpperCase()}豁免`;
		case "link":
		case "area":
		case "filter":
		case "footnote":
		case "homebrew":
		case "book":
		case "adventure": return i;
		case "quickref": return r[4] || i;
		default: return o || i || n;
	}
}
var E = {}, D = (e) => {
	E = e;
}, O = (e, t = null, n = E) => t ?? (v(e).map((e) => T(e, n)).join(" ") || e), k = /* @__PURE__ */ o(((e, t) => {
	t.exports = {};
}));
export { C as a, m as c, o as d, s as f, D as i, u as l, w as n, S as o, l as p, O as r, v as s, k as t, p as u };
