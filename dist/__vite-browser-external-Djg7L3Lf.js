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
var ee = () => h("en"), g = /* @__PURE__ */ new Map();
function _(e, t, n) {
	return e.replaceAll("{repo}", t).replaceAll("{commit}", n);
}
function v(e, t) {
	return e.mirrors.map((n) => _(n, d[e.codeSet].repo, t));
}
function y(e, t) {
	if (!e.fileList) throw Error(`${e.id} 没有登记文件清单地址`);
	return _(e.fileList, d[e.codeSet].repo, t);
}
function b(e) {
	return g.get(e.codeSet) ?? d[e.codeSet].commit;
}
var x = {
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
}, S = x.scopes, C = x.rules;
function w(e) {
	let t = C[e];
	if (!t) throw Error(`范围登记表里没有这套规则：${e}`);
	return t;
}
function T(e) {
	let t = [...e].sort().join(",");
	return t ? Object.entries(C).find(([, e]) => [...e.defaultScopes].sort().join(",") === t)?.[0] ?? null : null;
}
var E = (e) => `src:${e.toLowerCase()}`, D = (e) => `ent:${e.set}:${e.prop}:${e.hash}`, O = (e) => `${e.set}|${e.prop}|${e.hash}`;
function k(e, t) {
	let n = t.toLowerCase(), r = e.filter((e) => (e.body?._meta?.sources ?? []).some((e) => String(e?.json ?? "").toLowerCase() === n));
	return r.length > 0 && r.every((e) => !e.head?.url && !e.body?._meta?.edition);
}
function A(e, t = S) {
	if (!e || e.classic === null) return null;
	let n = e.classic ? "classic" : "one", r = t.filter((e) => e.edition === n).map((e) => e.id);
	return r.length ? {
		scopes: r,
		global: !1
	} : null;
}
function j(e, t, n) {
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
function te(e, t) {
	return {
		rule: e,
		codeSet: t,
		scopes: [...w(e).defaultScopes],
		include: [],
		exclude: [],
		choices: {}
	};
}
function M(e, t, n) {
	return P(e, E(t), n);
}
function N(e, t, n) {
	return P(e, D(t), n);
}
function P(e, t, n) {
	let r = (e) => e.filter((e) => e !== t);
	return n ? {
		include: [...r(e.include), t],
		exclude: r(e.exclude)
	} : {
		include: r(e.include),
		exclude: [...r(e.exclude), t]
	};
}
function F(e) {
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
function I(e, t) {
	return e.exclude.includes(t.entry) || t.source !== null && e.exclude.includes(t.source);
}
function L(e, t, n) {
	return I(e, t) ? {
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
function R(e, t) {
	return !t.length || t.some((t) => L(e, {
		entry: "",
		source: E(t)
	}, j(void 0, void 0, null)).visible);
}
function z(e, t, n) {
	return e.filter((e) => {
		let r = e.variant.kind === "collision" ? e.variant.docIdLocal : null;
		if (!r) return !0;
		let i = [...n.values()].find((e) => e.has(r))?.get(r);
		return R(t, i?.sources ?? []);
	});
}
var B = (e) => e.reason !== "out-of-scope" && e.reason !== "unclassified";
// src/library/inline-text.ts
function V(e) {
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
var H = /* @__PURE__ */ new Set([
	"filter",
	"book",
	"adventure"
]), U = { quickref: 4 };
function W(e, t = "") {
	let n = e.split("|"), r = U[t];
	return r === void 0 ? ((n.length >= 3 && !H.has(t) ? n[n.length - 1] : "") || n[0]).trim() : (n[r]?.trim() || n[0]).trim();
}
var G = {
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
}, K = /* @__PURE__ */ new Set([
	"dice",
	"autodice",
	"damage",
	"hit",
	"d20",
	"initiative",
	"chance",
	"recharge"
]), q = (e) => /^\d/.test(e.trim()) ? `+${e.trim()}` : e.trim(), J = {
	hit: (e) => q(e),
	d20: (e) => q(e),
	initiative: (e) => q(e),
	chance: (e) => `${e}% 几率`,
	recharge: (e) => `充能 ${e && e !== "6" ? `${e}-6` : "6"}`
}, Y = (e) => V(e).flatMap((e) => e.kind === "tag" ? [{
	tag: e.tag,
	args: e.content.split("|").map((e) => e.trim())
}] : []), X = /* @__PURE__ */ new Map(), Z = ({ tag: e, args: t }) => `{@${e}${t.join("") ? ` ${t.join("|")}` : ""}}`, Q = (e) => e === "link" || e === "area" || e.startsWith("trpg"), ne = (e) => Y(e).filter((e) => !Q(e.tag)).map(Z).filter((e) => !X.has(e));
function re(e) {
	for (let [t, n] of e) X.set(t, n);
}
function ie() {
	X.clear();
}
function ae(e, t) {
	let { tag: n, args: r } = e, [i = "", a = "", o = ""] = r, s = Q(n) ? void 0 : X.get(Z(e));
	if (s) return s;
	if (K.has(n)) return a || J[n]?.(i) || i.replace(/;/g, "/");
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
var $ = {}, oe = (e) => {
	$ = e;
}, se = (e, t = null, n = $) => t ?? (Y(e).map((e) => ae(e, n)).join(" ") || e), ce = /* @__PURE__ */ o(((e, t) => {
	t.exports = {};
}));
export { f as A, l as B, O as C, L as D, E, ee as F, v as I, h as L, b as M, y as N, x as O, p as P, o as R, z as S, w as T, D as _, re as a, k as b, G as c, S as d, A as f, F as g, te as h, oe as i, m as j, d as k, V as l, M as m, ie as n, ne as o, N as p, se as r, Y as s, ce as t, W as u, I as v, T as w, j as x, B as y, s as z };
