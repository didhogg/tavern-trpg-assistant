var e = {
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
}, t = e.codeSets, n = e.sources;
function r(e) {
	let t = n.find((t) => t.id === e);
	if (!t) throw Error(`源登记表里没有：${e}`);
	return t;
}
function i(e) {
	let t = n.find((t) => t.kind === "brew" && t.codeSet === e);
	if (!t) throw Error(`作者程序 ${e} 没有登记对应的自制源`);
	return t;
}
function a(e) {
	let t = n.find((t) => t.kind === "official" && t.codeSet === e);
	if (!t) throw Error(`作者程序 ${e} 没有登记对应的官方数据源`);
	return t;
}
var o = () => a("en"), s = /* @__PURE__ */ new Map();
function c(e, t, n) {
	return e.replaceAll("{repo}", t).replaceAll("{commit}", n);
}
function l(e, n) {
	return e.mirrors.map((r) => c(r, t[e.codeSet].repo, n));
}
function u(e, n) {
	if (!e.fileList) throw Error(`${e.id} 没有登记文件清单地址`);
	return c(e.fileList, t[e.codeSet].repo, n);
}
function d(e) {
	return s.get(e.codeSet) ?? t[e.codeSet].commit;
}
// src/core/ids.ts
function f() {
	let e = /* @__PURE__ */ new Uint8Array(16);
	crypto.getRandomValues(e), e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
	let t = Array.from(e, (e) => e.toString(16).padStart(2, "0"));
	return `${t.slice(0, 4).join("")}-${t.slice(4, 6).join("")}-${t.slice(6, 8).join("")}-${t.slice(8, 10).join("")}-${t.slice(10).join("")}`;
}
function p(e) {
	if (e.groupId) {
		let t = e.groups?.find((t) => t.id === e.groupId);
		return {
			ownerKey: `group:${e.groupId}`,
			ownerLabel: t?.name ?? "群组"
		};
	}
	if (e.characterId !== void 0 && e.characterId !== null) {
		let t = e.characters?.[Number(e.characterId)];
		if (t?.avatar) return {
			ownerKey: `char:${t.avatar}`,
			ownerLabel: t.name ?? t.avatar
		};
	}
	return null;
}
var m = {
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
}, h = m.scopes, g = m.rules;
function _(e) {
	let t = g[e];
	if (!t) throw Error(`范围登记表里没有这套规则：${e}`);
	return t;
}
function ee(e) {
	let t = [...e].sort().join(",");
	return t ? Object.entries(g).find(([, e]) => [...e.defaultScopes].sort().join(",") === t)?.[0] ?? null : null;
}
var v = (e) => `src:${e.toLowerCase()}`, y = (e) => `ent:${e.set}:${e.prop}:${e.hash}`, b = (e) => `${e.set}|${e.prop}|${e.hash}`;
function x(e, t) {
	let n = t.toLowerCase(), r = e.filter((e) => (e.body?._meta?.sources ?? []).some((e) => String(e?.json ?? "").toLowerCase() === n));
	return r.length > 0 && r.every((e) => !e.head?.url && !e.body?._meta?.edition);
}
function S(e, t = h) {
	if (!e || e.classic === null) return null;
	let n = e.classic ? "classic" : "one", r = t.filter((e) => e.edition === n).map((e) => e.id);
	return r.length ? {
		scopes: r,
		global: !1
	} : null;
}
function C(e, t, n) {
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
function w(e, t) {
	return {
		rule: e,
		codeSet: t,
		scopes: [..._(e).defaultScopes],
		include: [],
		exclude: [],
		choices: {}
	};
}
function T(e, t, n) {
	return E(e, v(t), n);
}
function te(e, t, n) {
	return E(e, y(t), n);
}
function E(e, t, n) {
	let r = (e) => e.filter((e) => e !== t);
	return n ? {
		include: [...r(e.include), t],
		exclude: r(e.exclude)
	} : {
		include: r(e.include),
		exclude: [...r(e.exclude), t]
	};
}
function D(e) {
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
function O(e, t) {
	return e.exclude.includes(t.entry) || t.source !== null && e.exclude.includes(t.source);
}
function k(e, t, n) {
	return O(e, t) ? {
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
function A(e, t) {
	return !t.length || t.some((t) => k(e, {
		entry: "",
		source: v(t)
	}, C(void 0, void 0, null)).visible);
}
function j(e, t, n) {
	return e.filter((e) => {
		let r = e.variant.kind === "collision" ? e.variant.docIdLocal : null;
		if (!r) return !0;
		let i = [...n.values()].find((e) => e.has(r))?.get(r);
		return A(t, i?.sources ?? []);
	});
}
var M = (e) => e.reason !== "out-of-scope" && e.reason !== "unclassified";
// src/library/images.ts
function N(e, t) {
	return t ? typeof t == "string" ? e.map((e) => e + encodeURI(t.replace(/^\/+/, ""))) : t.type === "external" || t.url && !t.path ? t.url ? [t.url] : [] : t.path ? e.map((e) => e + encodeURI(t.path.replace(/^\/+/, ""))) : [] : [];
}
function P(e) {
	let t = r(e);
	return t.imageRoots ?? (t.kind === "brew" ? a(t.codeSet).imageRoots ?? [] : []);
}
function F(e, t) {
	return N(P(e), t);
}
function I(e) {
	return e.replace(/^\/?img\//, "");
}
// src/library/corpus-shape.ts
var L = (e) => {
	if (Array.isArray(e)) return e;
	if (Array.isArray(e?.data)) return e.data;
	for (let t of ["adventureData", "bookData"]) {
		let n = e?.[t], r = Array.isArray(n) ? n[0]?.data : n?.data;
		if (Array.isArray(r)) return r;
	}
	return null;
}, R = (e) => {
	for (let t of ["adventure", "book"]) {
		let n = e?.[t], r = Array.isArray(n) ? n[0] : n;
		if (r && typeof r == "object" && typeof r.id == "string") return r;
	}
	return null;
}, z = "/T", B = [
	"result",
	"full",
	"both"
];
function V(e) {
	let t = new TextEncoder().encode(JSON.stringify(e)), n = "";
	for (let e of t) n += String.fromCharCode(e);
	return btoa(n);
}
function H(e) {
	let t = atob(e), n = Uint8Array.from(t, (e) => e.charCodeAt(0));
	return JSON.parse(new TextDecoder().decode(n));
}
var U = (e, t) => `D${e}:${V(t)}`, W = (e, t) => `T${e}:${V(t)}`, G = /D([a-z]+):([A-Za-z0-9+/=]+)/g, K = /T([a-z]+):([A-Za-z0-9+/=]+)([\s\S]*?)\/T/g;
function q(e) {
	return e.includes("");
}
function J(e, t = {
	dice: /* @__PURE__ */ new Map(),
	tables: /* @__PURE__ */ new Map()
}) {
	let n = (e, t, n) => {
		let r = e.get(t) ?? [];
		r.includes(n) || r.push(n), e.set(t, r);
	};
	for (let r of e) if (q(r)) {
		for (let e of r.matchAll(G)) t.dice.set(e[1], [...t.dice.get(e[1]) ?? [], e[2]]);
		for (let e of r.matchAll(K)) n(t.tables, e[1], e[2]);
	}
	return t;
}
function Y(e, t, n) {
	if (!q(e)) return e;
	let r = (e) => e.replace(G, (e, r, i) => {
		let a = n.dice ? t?.dice.get(i)?.shift() : void 0;
		return a ? `（本次骰出 ${a}）` : "";
	});
	return r(e.replace(K, (e, i, a, o) => {
		let s = r(o), c = t?.tables.get(a);
		return !c || n.table === "full" ? s : n.table === "result" ? c : `${s.replace(/\s+$/, "")}\n${c}`;
	})).replaceAll(z, "");
}
var X = (e) => e.includes("T"), Z = "#\\$prompt_number:?([^$]*)\\$#", Q = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function $(e, t = Z) {
	return [...e.matchAll(new RegExp(t, "g"))].map((e) => {
		let t = {};
		for (let n of (e[1] ?? "").split(",").map((e) => e.trim()).filter(Boolean)) {
			let [e, r] = n.split("=").map((e) => e.trim());
			t[e] = r;
		}
		return {
			raw: e[0],
			title: t.title ?? null,
			default: Q(t.default, 0),
			min: Q(t.min, 0),
			max: t.max === void 0 || Q(t.max, Infinity) === Infinity ? null : Q(t.max, 0)
		};
	});
}
function ne(e, t, n = Z) {
	let r = $(e, n);
	if (t.length !== r.length) throw Error(`要填 ${r.length} 个数，给了 ${t.length} 个`);
	r.forEach((e, n) => {
		let r = t[n];
		if (!Number.isFinite(r)) throw Error(`第 ${n + 1} 个数不是数字`);
		if (r < e.min || e.max !== null && r > e.max) throw Error(`${e.title ?? `第 ${n + 1} 个数`}要在 ${e.min}～${e.max ?? "不限"} 之间`);
	});
	let i = 0;
	return e.replace(new RegExp(n, "g"), () => String(t[i++]));
}
function re(e) {
	return e.split(";").map((e) => e.trim()).filter(Boolean);
}
function ie(e, t) {
	let n = e.findIndex((e) => {
		if (!e) return !1;
		let n = e.pad && t === 100 ? 0 : t;
		return e.exact == null ? e.min != null && e.max != null && e.min <= n && n <= e.max : e.exact === n;
	});
	return n >= 0 ? n : null;
}
export { b as A, i as B, D as C, x as D, M as E, m as F, l as G, u as H, p as I, a as K, f as L, _ as M, v as N, C as O, k as P, t as R, w as S, O as T, r as U, d as V, o as W, I as _, B as a, te as b, J as c, X as d, W as f, F as g, R as h, re as i, ee as j, j as k, U as l, L as m, $ as n, z as o, H as p, ie as r, Y as s, ne as t, q as u, h as v, y as w, T as x, S as y, n as z };
