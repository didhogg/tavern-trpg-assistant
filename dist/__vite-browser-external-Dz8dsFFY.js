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
}) : o, n)), u = {
	codeSets: {
		cn: {
			repo: "tjliqy/5etools-cn",
			commit: "aaadd34f4e61a4701c31aa38d0337a2b3ae856ba",
			version: "2.40.0",
			lang: "zh",
			label: "中文",
			format: "5etools"
		},
		en: {
			repo: "5etools-mirror-3/5etools-src",
			commit: "32ef600fab87a585a61dd1a22e9b02dfc58c728a",
			version: "2.41.0",
			lang: "en",
			label: "English",
			format: "5etools"
		}
	},
	sources: [
		{
			id: "cn-official",
			kind: "official",
			lang: "zh",
			codeSet: "cn",
			pair: "en-official",
			fileList: "https://api.github.com/repos/{repo}/git/trees/{commit}?recursive=1",
			mirrors: [
				"https://cdn.jsdelivr.net/gh/{repo}@{commit}/",
				"https://raw.githubusercontent.com/{repo}/{commit}/",
				"https://5e.kiwee.top/"
			],
			imageRoots: [
				"https://raw.githubusercontent.com/5etools-mirror-3/5etools-img/main/",
				"https://cdn.jsdelivr.net/gh/5etools-mirror-3/5etools-img@main/",
				"https://5e.kiwee.top/img/"
			]
		},
		{
			id: "en-official",
			kind: "official",
			lang: "en",
			codeSet: "en",
			pair: "cn-official",
			fileList: "https://api.github.com/repos/{repo}/git/trees/{commit}?recursive=1",
			mirrors: ["https://cdn.jsdelivr.net/gh/{repo}@{commit}/", "https://raw.githubusercontent.com/{repo}/{commit}/"],
			imageRoots: ["https://raw.githubusercontent.com/5etools-mirror-3/5etools-img/main/", "https://cdn.jsdelivr.net/gh/5etools-mirror-3/5etools-img@main/"]
		},
		{
			id: "cn-brew",
			kind: "brew",
			lang: "zh",
			codeSet: "cn",
			pair: "en-brew",
			repo: "tjliqy/homebrew-deploy",
			mirrors: ["https://homebrew.kiwee.top/", "https://cdn.jsdelivr.net/gh/tjliqy/homebrew-deploy@master/"]
		},
		{
			id: "en-brew",
			kind: "brew",
			lang: "en",
			codeSet: "en",
			pair: "cn-brew",
			repo: "TheGiddyLimit/homebrew",
			mirrors: ["https://raw.githubusercontent.com/TheGiddyLimit/homebrew/master/", "https://cdn.jsdelivr.net/gh/TheGiddyLimit/homebrew@master/"]
		}
	]
}, d = u.codeSets, f = u.sources;
function p(e) {
	let t = f.find((t) => t.id === e);
	if (!t) throw Error(`源登记表里没有：${e}`);
	return t;
}
function m(e) {
	let t = f.find((t) => t.kind === "brew" && t.codeSet === e);
	if (!t) throw Error(`作者程序 ${e} 没有登记对应的自制源`);
	return t;
}
function h(e) {
	let t = f.find((t) => t.kind === "official" && t.codeSet === e);
	if (!t) throw Error(`作者程序 ${e} 没有登记对应的官方数据源`);
	return t;
}
var g = () => h("en"), _ = /* @__PURE__ */ new Map();
function v(e, t, n) {
	return e.replaceAll("{repo}", t).replaceAll("{commit}", n);
}
function y(e, t) {
	return e.mirrors.map((n) => v(n, d[e.codeSet].repo, t));
}
function b(e, t) {
	if (!e.fileList) throw Error(`${e.id} 没有登记文件清单地址`);
	return v(e.fileList, d[e.codeSet].repo, t);
}
function x(e) {
	return _.get(e.codeSet) ?? d[e.codeSet].commit;
}
var S = {
	scopes: [{
		id: "5e2014",
		name: "5e 2014",
		edition: "classic"
	}, {
		id: "5e2024",
		name: "5e 2024",
		edition: "one"
	}],
	rules: {
		dnd5e2014: {
			name: "D&D 5e（2014）",
			nameShort: "D&D 5e",
			description: "龙与地下城第五版（2014 规则），核心规则含玩家手册、地下城主指南与怪物图鉴",
			family: "dnd5e",
			familyName: "D&D 5e",
			versionLabel: "5e",
			defaultBanner: {
				wide: "https://a1.ax1x.com/2026/10/28/wwHs9.png",
				narrow: "https://a1.ax1x.com/2026/10/28/wwHs9.md.png",
				alt: "D&D 5e 默认战役横幅"
			},
			defaultScopes: ["5e2014"],
			showLegacy: !0,
			style: "classic",
			format: "5etools",
			people: "monster",
			items: "item",
			spells: "spell",
			feats: "feat",
			conditions: [
				"condition",
				"disease",
				"status"
			],
			deities: "deity",
			races: "race",
			backgrounds: "background",
			classes: "class",
			subclasses: "subclass",
			senses: "sense",
			kernel: {
				adapter: "foundry",
				settings: {
					"dnd5e.rulesVersion": "legacy",
					"dnd5e.firstRun": !1
				},
				build: [
					"race",
					"background",
					"class",
					"subclass",
					"feat",
					"optionalfeature"
				]
			}
		},
		dnd5e2024: {
			name: "D&D 5e（2024）",
			nameShort: "D&D 5.5e",
			description: "龙与地下城第五版（2024 修订规则），核心规则含 2024 版玩家手册、地下城主指南与怪物图鉴",
			family: "dnd5e",
			familyName: "D&D 5e",
			versionLabel: "5.5e",
			defaultBanner: {
				wide: "https://a1.ax1x.com/2026/10/28/wwHs9.png",
				narrow: "https://a1.ax1x.com/2026/10/28/wwHs9.md.png",
				alt: "D&D 5e 默认战役横幅"
			},
			defaultScopes: ["5e2024"],
			showLegacy: !1,
			style: "one",
			format: "5etools",
			people: "monster",
			items: "item",
			spells: "spell",
			feats: "feat",
			conditions: [
				"condition",
				"disease",
				"status"
			],
			deities: "deity",
			races: "race",
			backgrounds: "background",
			classes: "class",
			subclasses: "subclass",
			senses: "sense"
		}
	}
}, C = S.scopes, w = S.rules;
function T(e) {
	let t = w[e];
	if (!t) throw Error(`范围登记表里没有这套规则：${e}`);
	return t;
}
function E(e) {
	let t = [...e].sort().join(",");
	return t ? Object.entries(w).find(([, e]) => [...e.defaultScopes].sort().join(",") === t)?.[0] ?? null : null;
}
var D = (e) => `src:${e.toLowerCase()}`, O = (e) => `ent:${e.set}:${e.prop}:${e.hash}`, k = (e) => `${e.set}|${e.prop}|${e.hash}`;
function A(e, t) {
	let n = t.toLowerCase(), r = e.filter((e) => (e.body?._meta?.sources ?? []).some((e) => String(e?.json ?? "").toLowerCase() === n));
	return r.length > 0 && r.every((e) => !e.head?.url && !e.body?._meta?.edition);
}
function j(e, t = C) {
	if (!e || e.classic === null) return null;
	let n = e.classic ? "classic" : "one", r = t.filter((e) => e.edition === n).map((e) => e.id);
	return r.length ? {
		scopes: r,
		global: !1
	} : null;
}
function M(e, t, n) {
	return e ? {
		assignment: e,
		basis: "entry"
	} : t ? {
		assignment: t,
		basis: "user"
	} : n ? {
		assignment: n,
		basis: "author"
	} : {
		assignment: null,
		basis: "none"
	};
}
function N(e, t) {
	return {
		rule: e,
		codeSet: t,
		scopes: [...T(e).defaultScopes],
		include: [],
		exclude: [],
		choices: {}
	};
}
function P(e, t, n) {
	return I(e, D(t), n);
}
function F(e, t, n) {
	return I(e, O(t), n);
}
function I(e, t, n) {
	let r = (e) => e.filter((e) => e !== t);
	return n ? {
		include: [...r(e.include), t],
		exclude: r(e.exclude)
	} : {
		include: r(e.include),
		exclude: [...r(e.exclude), t]
	};
}
function L(e) {
	let t = [];
	for (let n of e.exclude) {
		let e = /^ent:([^:]+):([^:]+):(.+)$/.exec(n);
		e && t.push({
			set: e[1],
			prop: e[2],
			hash: e[3]
		});
	}
	return t;
}
function R(e, t) {
	return e.exclude.includes(t.entry) || t.source !== null && e.exclude.includes(t.source);
}
function z(e, t, n) {
	return R(e, t) ? {
		visible: !1,
		reason: "excluded"
	} : e.include.includes(t.entry) || t.source !== null && e.include.includes(t.source) ? {
		visible: !0,
		reason: "included"
	} : n.assignment ? n.assignment.global ? {
		visible: !0,
		reason: "global"
	} : n.assignment.scopes.some((t) => e.scopes.includes(t)) ? {
		visible: !0,
		reason: "scope"
	} : {
		visible: !0,
		reason: "out-of-scope"
	} : {
		visible: !0,
		reason: "unclassified"
	};
}
function B(e, t) {
	return !t.length || t.some((t) => z(e, {
		entry: "",
		source: D(t)
	}, M(void 0, void 0, null)).visible);
}
function V(e, t, n) {
	return e.filter((e) => {
		let r = e.variant.kind === "collision" ? e.variant.docIdLocal : null;
		if (!r) return !0;
		let i = [...n.values()].find((e) => e.has(r))?.get(r);
		return B(t, i?.sources ?? []);
	});
}
var H = (e) => e.reason !== "out-of-scope" && e.reason !== "unclassified";
// src/library/inline-text.ts
function U(e) {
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
var W = /* @__PURE__ */ new Set([
	"filter",
	"book",
	"adventure"
]), G = { quickref: 4 };
function K(e, t = "") {
	let n = e.split("|"), r = G[t];
	return r === void 0 ? ((n.length >= 3 && !W.has(t) ? n[n.length - 1] : "") || n[0]).trim() : (n[r]?.trim() || n[0]).trim();
}
var q = {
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
}, J = /* @__PURE__ */ new Set([
	"dice",
	"autodice",
	"damage",
	"hit",
	"d20",
	"initiative",
	"chance",
	"recharge"
]), Y = (e) => /^\d/.test(e.trim()) ? `+${e.trim()}` : e.trim(), X = {
	hit: (e) => Y(e),
	d20: (e) => Y(e),
	initiative: (e) => Y(e),
	chance: (e) => `${e}% 几率`,
	recharge: (e) => `充能 ${e && e !== "6" ? `${e}-6` : "6"}`
}, Z = (e) => U(e).flatMap((e) => e.kind === "tag" ? [{
	tag: e.tag,
	args: e.content.split("|").map((e) => e.trim())
}] : []);
function Q({ tag: e, args: t }, n) {
	let [r = "", i = "", a = ""] = t;
	if (J.has(e)) return i || X[e]?.(r) || r.replace(/;/g, "/");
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
var $ = {}, ee = (e) => {
	$ = e;
}, te = (e, t = null, n = $) => t ?? (Z(e).map((e) => Q(e, n)).join(" ") || e), ne = /* @__PURE__ */ o(((e, t) => {
	t.exports = {};
}));
export { b as A, D as C, f as D, d as E, o as F, s as I, l as L, g as M, y as N, m as O, h as P, T as S, S as T, A as _, q as a, k as b, C as c, P as d, N as f, H as g, R as h, Z as i, p as j, x as k, j as l, O as m, te as n, U as o, L as p, ee as r, K as s, ne as t, F as u, M as v, z as w, E as x, V as y };
