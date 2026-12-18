// src/core/saves/state.ts
function e(e) {
	return e?.propDroppable && e.hash ? `ref:${String(e.propDroppable)}|${String(e.hash)}` : null;
}
function t(e) {
	return e?.kind && e.hash ? `ref:${String(e.kind)}|${String(e.hash)}` : null;
}
function n(t, n) {
	return t._id === n ? !0 : n.startsWith("ref:") ? e(i(t.flags) && i(t.flags.plutonium) ? t.flags.plutonium : null) === n : !1;
}
function r(e, t) {
	return e.find((e) => n(e, t)) ?? null;
}
var i = (e) => !!e && typeof e == "object" && !Array.isArray(e), a = (e) => structuredClone(e);
function o(e, t) {
	if (i(e) && i(t)) {
		let n = {};
		for (let r of Object.keys(t)) JSON.stringify(e[r]) !== JSON.stringify(t[r]) && (n[r] = i(e[r]) && i(t[r]) ? o(e[r], t[r]) : a(t[r]));
		for (let r of Object.keys(e)) r in t || (n[`-=${r}`] = null);
		return n;
	}
	return JSON.stringify(e) === JSON.stringify(t) ? {} : a(t);
}
function s(e, t) {
	for (let [n, r] of Object.entries(t)) n.startsWith("-=") ? delete e[n.slice(2)] : i(r) && i(e[n]) ? s(e[n], r) : e[n] = a(r);
}
// src/library/brew-health.ts
function c(e) {
	if (e.requires?.length) return e.requires;
	let t = [];
	for (let n of ["dependencies", "includes"]) for (let [r, i] of Object.entries(e[n] ?? {})) for (let e of Array.isArray(i) ? i : []) t.push({
		kind: n === "dependencies" ? "dependency" : "include",
		prop: r,
		source: String(e)
	});
	for (let [n, r] of Object.entries(e.otherSources ?? {})) for (let e of Object.keys(r ?? {})) t.push({
		kind: "otherSource",
		prop: n,
		source: e
	});
	return t;
}
var l = (e) => e.sources.map((e) => e.toLowerCase());
function u(e, t, n) {
	let r = e.source.toLowerCase();
	return t.has(r) ? !0 : n.some((t) => l(t).includes(r) ? e.hash ? (t.hashes[e.prop] ?? []).includes(e.hash) : (t.props[e.prop] ?? 0) > 0 || (t.hashes[e.prop]?.length ?? 0) > 0 : !1);
}
function d(e, t, n, r) {
	let i = new Set(l(e)), a = n.filter((t) => t.docIdLocal !== e.docIdLocal), o = /* @__PURE__ */ new Map();
	for (let n of c(e)) {
		let e = n.source.toLowerCase();
		if (i.has(e)) continue;
		let s = u(n, t, a), c = o.get(e) ?? {
			source: n.source,
			props: [],
			kind: r(n.source) || t.has(e) ? "official" : "brew",
			ok: !0
		};
		c.props.includes(n.prop) || c.props.push(n.prop), c.ok = c.ok && s, c.kind === "brew" && c.ok && (c.provider = a.find((t) => l(t).includes(e))?.filename ?? null), o.set(e, c);
	}
	return [...o.values()];
}
// src/rules/kernel/shown.ts
var f = (e) => !!e && typeof e == "object" && typeof e.$t == "string", p = (e) => ({
	$t: "library",
	text: e
}), m = (e, t, n) => ({
	$t: "entry",
	text: e,
	...t ? { fallback: t } : {},
	...n ? { at: n } : {}
}), h = (e, t) => ({
	$t: "author",
	text: e,
	at: t
});
function g(e, t, n = !1) {
	return {
		$t: "name",
		text: e,
		ids: [...new Map((Array.isArray(t) ? t : [t]).map((e) => [`${e.propDroppable}|${e.source?.toLowerCase()}|${e.hash}`, e])).values()],
		...n ? { strict: !0 } : {}
	};
}
var _ = (e, t, n) => n ? {
	...g(e, t),
	fallback: n
} : g(e, t), v = (e) => ({
	$t: "requirement",
	key: e
}), y = (e) => ({
	$t: "data",
	text: e
}), b = (e, ...t) => ({
	$t: "plugin",
	text: e,
	...t.length ? { args: t } : {}
}), x = (e, t) => ({
	$t: "join",
	parts: e,
	sep: t
}), S = (e, t) => ({
	$t: "proficiency",
	text: e,
	key: e,
	count: t
}), C = (e, t, n) => ({
	$t: "value",
	text: e,
	group: [...new Set(t)],
	...n ? { fallback: n } : {}
});
// src/core/stopwatch.ts
function w() {
	let e = performance.now(), t = e, n = {};
	return {
		lap(e) {
			let r = performance.now();
			n[e] = Math.round(r - t), t = r;
		},
		done(t = {}) {
			return {
				...n,
				...t,
				total: Math.round(performance.now() - e)
			};
		}
	};
}
// src/library/map-identity.ts
function T(e) {
	if (typeof e == "string") return e || null;
	if (!e || typeof e != "object") return null;
	let t = e;
	return typeof t.path == "string" && t.path ? t.path : typeof t.url == "string" && t.url ? t.url : null;
}
function E(e) {
	if (!e) return null;
	if (typeof e.id == "string" && e.id) return e.id;
	let t = T(e.href);
	return t ? `href:${t}` : null;
}
function D(e, t, n = {}) {
	if (!e || typeof e != "object") return null;
	let r = e;
	return r.set !== t.set || r.prop !== t.prop || String(r.corpus ?? "").toLowerCase() !== t.corpus.toLowerCase() ? null : r.map === t.map ? "map" : n.players !== !1 && Array.isArray(r.players) && r.players.some((e) => !!e && typeof e == "object" && e.map === t.map) ? "player" : null;
}
// src/rules/kernel/creature-subtype.ts
var O = (e) => e.trim().replace(/^@(?=[a-z])/i, ""), k = (e) => O(e).toLowerCase(), A = (e) => e.split(/[,;，；、]/u).map(O).filter(Boolean), j = (e) => [
	"Parser",
	"MON_TAG_TO_CN",
	k(e)
];
function M(e) {
	return x(A(e).map((e) => /[a-z]/i.test(e) ? m(e, h(e, j(e))) : y(e)), "、");
}
// src/rules/kernel/frame/off.ts
var N = globalThis;
function P(e, t) {
	return e.ref === t.ref && e.advancement === t.advancement && e.part === t.part && e.effect === t.effect && e.change === t.change && (e.level === t.level || e.level === void 0 || t.level === void 0);
}
var F = "trpgOffHidden000", I = (e) => {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}, L = (e) => e.constructor?.typeName ?? e.type, R = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => t instanceof Set ? [...t] : t));
function z(e, t = !1) {
	let n = e.system.details?.level ?? 1, r = [];
	for (let i of e.items) {
		let e = I(i);
		if (e) for (let a of Object.values(i.advancement?.byId ?? {})) for (let o of a.levels ?? []) (t || o <= n || o === 0) && r.push({
			item: i,
			key: e,
			adv: a,
			type: L(a),
			level: o
		});
	}
	return r;
}
var B = () => N.foundry.data.fields, V = (e) => e instanceof B().ArrayField, H = (e) => e instanceof B().TypedObjectField;
function U(e, t) {
	let n = e?.schema?.fields;
	if (!n || !t || typeof t != "object") return null;
	let r = [];
	for (let [e, i] of Object.entries(n)) {
		let n = t[e];
		if (V(i) && Array.isArray(n)) for (let t of n) typeof t == "string" && r.push([e, t]);
		else if (H(i) && n && typeof n == "object") for (let [t, i] of Object.entries(n)) r.push([e, t]), typeof i == "string" && r.push([e, i]);
	}
	return r;
}
function W(e, t, n) {
	let r = { ...t };
	for (let [i, a] of Object.entries(e.schema.fields)) {
		let e = t?.[i];
		V(a) && Array.isArray(e) ? r[i] = e.filter((e) => !(typeof e == "string" && n.has(e))) : H(a) && e && typeof e == "object" && (r[i] = Object.fromEntries(Object.entries(e).filter(([e, t]) => !n.has(e) && !(typeof t == "string" && n.has(t)))));
	}
	return r;
}
var G = (e) => ({
	value: e.constructor?.metadata?.dataModels?.value,
	configuration: e.constructor?.metadata?.dataModels?.configuration
}), K = (e, t) => {
	let n = G(e).value;
	return !!n?.schema?.fields && !!t && typeof t == "object" && Object.keys(t).every((e) => e in n.schema.fields);
};
function q(e, t) {
	let n = G(e), r = [...U(n.value, R(e.value)) ?? [], ...U(n.configuration, R(e.configuration)) ?? []].map(([, e]) => e), i = typeof e.storagePath == "function" ? e.storagePath(t) : null, a = i ? R(N.foundry.utils.getProperty(e, i)) : null, o = a && typeof a == "object" ? Object.values(a).filter((e) => typeof e == "string") : [];
	return [.../* @__PURE__ */ new Set([...r, ...o])];
}
function J(e, t) {
	let n = typeof e.storagePath == "function" ? e.storagePath(t) : null, r = n ? R(N.foundry.utils.getProperty(e, n)) : null, i = G(e).value, a = (U(i, R(e.value)) ?? []).filter(([e]) => V(i.schema.fields[e])).map(([, e]) => e), o = r && typeof r == "object" ? Object.entries(r).filter((e) => typeof e[1] == "string").map(([e, t]) => ({
		id: e,
		part: t
	})) : [], s = [];
	for (let [t, n] of Object.entries(i?.schema?.fields ?? {})) {
		let r = R(e.value)?.[t];
		if (H(n) && r && typeof r == "object") for (let [e, t] of Object.entries(r)) typeof t == "number" && t && s.push({
			key: e,
			value: t
		});
	}
	return {
		items: o,
		keys: [...new Set(a)],
		amounts: s
	};
}
function Y(e, t) {
	let n = [], r = (i, a) => {
		for (let [o, s] of Object.entries(i ?? {})) {
			let i = a ? `${a}.${o}` : o;
			s instanceof B().DocumentIdField && s.model?.documentName === "Item" && N.foundry.utils.getProperty(e._source.system, i) === t ? n.push(`system.${i}`) : s.fields && r(s.fields, i);
		}
	};
	return r(e.system.schema?.fields, ""), n;
}
var X = (e, t) => t.ref === e.key && t.advancement === e.adv.id && (t.level === void 0 || t.level === e.level), Z = (e) => e.advancement === void 0 && e.effect === void 0 && e.part !== void 0, Q = (e) => e.advancement === void 0 && e.effect === void 0 && e.part === void 0;
function $(e, t, n) {
	let r = [];
	for (let i of n) {
		let n = [...e.items].find((e) => I(e) === i.ref);
		if (!n) {
			r.push({
				off: i,
				reason: "人物身上没有这件作者条目"
			});
			continue;
		}
		if (i.effect !== void 0) {
			let e = n.effects.get(i.effect);
			e ? i.change !== void 0 && !(Array.isArray(e.system?.changes ?? e.changes) && i.change < (e.system?.changes ?? e.changes).length) && r.push({
				off: i,
				reason: "这条效果里没有这个改动"
			}) : r.push({
				off: i,
				reason: "这件条目上没有这个效果"
			});
			continue;
		}
		if (Z(i)) {
			i.part.startsWith("system.") && n.system.schema?.getField?.(i.part.slice(7)) || r.push({
				off: i,
				reason: "这件条目的数据里没有这一项"
			});
			continue;
		}
		if (i.advancement === void 0) continue;
		let a = t.filter((e) => X(e, i));
		a.length ? i.part !== void 0 && !a.some((e) => q(e.adv, e.level).includes(i.part)) && r.push({
			off: i,
			reason: "这条成长的记录里没有这一项"
		}) : r.push({
			off: i,
			reason: "这件条目没有这一条成长"
		});
	}
	return r;
}
async function ee(e, t) {
	if (!t?.length) return {
		applied: !1,
		choices: {},
		problems: []
	};
	let n = z(e), r = $(e, n, t);
	if (r.length) return {
		applied: !1,
		choices: {},
		problems: r
	};
	let i = new Set(t.filter(Q).map((e) => e.ref)), a = (e) => i.has(e.key) ? [{ ref: e.key }] : t.filter((t) => X(e, t)), o = (e) => new Set(a(e).flatMap((e) => e.part === void 0 ? [] : [e.part])), s = (e) => a(e).some((e) => e.part === void 0), c = new Set(n.filter((e) => a(e).length).map((e) => e.adv.constructor)), l = n.filter((e) => c.has(e.adv.constructor)), u = [];
	for (let e of [...l].reverse()) u.unshift({
		...e,
		data: R(await e.adv.reverse(e.level))
	});
	let d = {};
	for (let e of u) {
		if ((d[e.key] ??= []).push({
			id: e.adv.id,
			type: e.type,
			level: e.level,
			data: e.data
		}), s(e)) continue;
		let t = o(e), n = t.size > 0 && K(e.adv, e.data);
		if (await e.adv.restore(e.level, n ? W(G(e.adv).value, e.data, t) : e.data), !n) for (let n of t) await e.adv.reverse(e.level, {
			key: n,
			uuid: n
		});
	}
	for (let e of u) {
		if (s(e)) continue;
		let t = G(e.adv).value, n = await e.adv.automaticApplicationValue(e.level, { initial: !0 });
		if (!t?.schema?.fields || !n || typeof n != "object") continue;
		let r = new Set((U(t, R(e.adv.value)) ?? []).map(([, e]) => e)), i = o(e), a = (U(t, R(n)) ?? []).filter(([, e]) => !r.has(e) && !i.has(e));
		if (!a.length) continue;
		let c = {};
		for (let [e, t] of a) (c[e] ??= []).push(t);
		await e.adv.apply(e.level, c);
	}
	for (let n of t.filter(Z)) [...e.items].find((e) => I(e) === n.ref)?.updateSource({ [n.part]: null });
	for (let n of t) if (n.effect !== void 0) {
		let t = [...e.items].find((e) => I(e) === n.ref)?.effects.get(n.effect);
		if (!t) continue;
		if (n.change === void 0) {
			await t.updateSource({ disabled: !0 });
			continue;
		}
		let r = t.system?.changes === void 0 ? "changes" : "system.changes", i = R((r === "system.changes" ? t.system.changes : t.changes) ?? []);
		i.splice(n.change, 1), await t.updateSource({ [r]: i });
	}
	let f = [...e.items].filter((e) => i.has(I(e) ?? ""));
	for (let t of f) {
		for (let n of Y(e, t.id)) e.updateSource({ [n]: null });
		for (let e of t.effects) e.updateSource({ disabled: !0 });
	}
	return f.length && await e.createEmbeddedDocuments("ActiveEffect", [{
		_id: F,
		name: "TRPG 已取下",
		type: "base",
		transfer: !1,
		flags: { trpg: { offController: !0 } },
		system: { changes: f.map((e) => ({
			key: "items.hidden",
			type: "add",
			value: e.id,
			priority: 0
		})) }
	}], { keepId: !0 }), e.reset(), {
		applied: !0,
		choices: d,
		problems: []
	};
}
// src/ui/styles/palette.css?inline
var te = ":host{--surface:#fff9f0;--bg:#fff9f0;--bg-side:#f4ecdd;--bg-sunk:#faf5ec;--bg-hover:#e9ddcb;--line:#ded3c2;--text:#39291a;--text2:#73634e;--text3:#857c6e;--line-ctrl:#ded3c2;--side:#30342e;--side-ink:#f8f2e7;--side-ink2:#d0c9bb;--side-hover:#4a5045;--side-active:#8a3529;--side-line:#555a4d;--head-bg:#30342e;--head-ink:#f8f2e7;--head-ink2:#d0c9bb;--head-line:#555a4d;--head-hover:#4a5045;--primary:#8a3529;--primary-hover:#a44736;--primary-pressed:#6d291f;--primary-text:#8a3529;--primary-tint:#ede3d3;--primary-tint-line:#ded3c2;--hero-bg:#30342e;--hero-ink:#f8f2e7;--hero-ink2:#d0c9bb;--danger-text:#a33b2b;--danger-bg:#f4ecdd;--danger-line:#a33b2b;--success-text:#4f8050;--success-bg:#f4ecdd;--warn-text:#73634e;--warn-bg:#ede3d3;--accent:#b89a54;--accent-text:#b89a54;--on-accent:#39291a;--focus:#b89a54;--on-primary:#fff;--disabled-bg:#faf5ec;--disabled-text:#857c6e}@media (prefers-color-scheme:dark){:host{--surface:#3b332b;--bg:#302a24;--bg-side:#26221e;--bg-sunk:#26221e;--bg-hover:#493e34;--line:#5b4d40;--text:#f2e1ca;--text2:#dbb594;--line-ctrl:#ad7f58;--side:#26221e;--side-ink:#f2e1ca;--side-ink2:#dbb594;--side-hover:#302a24;--side-active:#3b332b;--side-line:#3b332b;--primary:#d13415;--primary-hover:#d73c1d;--primary-pressed:#b43118;--primary-text:#f67c60;--primary-tint:#302a24;--primary-tint-line:#73614e;--hero-bg:#1c1917;--hero-ink:#f2e1ca;--hero-ink2:#dbb594;--head-bg:#3b332b;--head-ink:#f2e1ca;--head-ink2:#dbb594;--head-line:#5b4d40;--head-hover:#493e34;--danger-text:#ec5d5e;--danger-bg:#26221e;--danger-line:#e5484d;--success-text:#5fbf71;--success-bg:#26221e;--warn-text:#edc055;--warn-bg:#26221e;--text3:#ad7f58;--accent:#e9c162;--accent-text:#dbb594;--on-accent:#4f3422;--on-primary:#fff;--disabled-bg:#26221e;--disabled-text:#ad7f58;--focus:#f67c60}}", ne = ":host{all:initial;pointer-events:inherit;--font-sans:\"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Source Han Sans SC\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", system-ui, sans-serif;--font-serif:\"Noto Serif SC\", \"Source Han Serif SC\", \"Songti SC\", \"STSong\", \"SimSun\", Georgia, serif;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--fs-lg:16px;--fs-xl:18px;--fs-2xl:22px;--fs-3xl:28px;--lh-body:1.6;--lh-tight:1.3;--lh-ui:1.4;--fw-regular:400;--fw-medium:500;--fw-semibold:600;--fw-bold:700;--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:20px;--sp-6:24px;--sp-8:32px;--sp-10:40px;--r-xs:4px;--r-sm:6px;--r-md:8px;--r-lg:12px;--r-pill:999px;--hit:36px;--hit-touch:44px;--icon-sm:16px;--icon-md:18px;--icon-lg:24px;--border:1px;--border-strong:1.5px;--side-w:200px;--head-h:48px;--window-w:960px;--window-h:640px;--shadow-rgb:60 46 28;--shadow-1:0 1px 2px rgb(var(--shadow-rgb) / 10%), 0 0 0 1px rgb(var(--shadow-rgb) / 3%);--shadow-2:0 4px 14px rgb(var(--shadow-rgb) / 16%), 0 1px 3px rgb(var(--shadow-rgb) / 10%);--shadow-3:0 14px 40px rgb(var(--shadow-rgb) / 26%), 0 2px 6px rgb(var(--shadow-rgb) / 12%);--dur-press:80ms;--dur-fast:.14s;--dur-base:.2s;--dur-slow:.28s;--dur-spin:.9s;--dur-ring:.42s;--ease-out:cubic-bezier(.2, .8, .2, 1);--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-std:cubic-bezier(.4, 0, .2, 1);--z-window:10;--z-modal:20;--z-pop:30;--z-toast:60;font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-body);color:var(--text);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}@media (prefers-color-scheme:dark){:host{--shadow-rgb:0 0 0}}";
export { d as A, g as C, v as D, S as E, o as F, s as I, e as L, a as M, i as N, C as O, r as P, t as R, x as S, b as T, y as _, ee as a, p as b, O as c, j as d, M as f, w as g, D as h, J as i, c as j, u as k, A as l, T as m, te as n, I as o, E as p, z as r, P as s, ne as t, k as u, h as v, _ as w, f as x, m as y };
