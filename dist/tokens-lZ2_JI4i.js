import { r as e } from "./data-OTiWca5F.js";
// src/core/map/vtt-kept.ts
var t = (e) => !!e && typeof e == "object" && !Array.isArray(e), n = (e) => Array.isArray(e) && e.length > 0 && e.every((e) => t(e) && typeof e._id == "string");
function r(e, n) {
	let r = [];
	if (!Array.isArray(e.regions)) return {
		data: e,
		losses: r
	};
	let i = e.regions.map((e) => {
		if (!t(e) || !Array.isArray(e.behaviors)) return e;
		let i = e.behaviors.filter((i, a) => !t(i) || n(String(i.type ?? "")) ? !0 : (r.push({
			owner: typeof e._id == "string" ? [["regions", e._id]] : [],
			path: `regions.${String(e._id)}.behaviors.${a}`,
			value: i,
			why: "不认识的区域行为，原样存着，不运行"
		}), !1));
		return {
			...e,
			behaviors: i
		};
	});
	return {
		data: {
			...e,
			regions: i
		},
		losses: r
	};
}
function i(e, r) {
	let i = [], a = (e, r, o, s, c) => {
		if (e !== r && c !== "_stats") {
			if (n(e) && Array.isArray(r)) {
				let n = new Map(r.filter(t).map((e) => [e._id, e]));
				for (let t of e) {
					let e = t._id, r = n.get(e);
					r ? a(t, r, `${o}.${e}`, [...s, [c, e]], "") : i.push({
						owner: s,
						path: `${o}.${e}`,
						value: t,
						why: "官方格式装不下这一件"
					});
				}
			} else if (t(e) && t(r)) for (let [t, n] of Object.entries(e)) {
				let e = o ? `${o}.${t}` : t;
				Object.prototype.propertyIsEnumerable.call(r, t) ? a(n, r[t], e, s, t) : t !== "_stats" && n !== void 0 && i.push({
					owner: s,
					path: e,
					value: n,
					why: "官方格式没有这个字段"
				});
			}
			else Array.isArray(e) && Array.isArray(r) && e.length === r.length ? e.forEach((e, t) => a(e, r[t], `${o}.${t}`, s, c)) : i.push({
				owner: s,
				path: o,
				value: e,
				why: "官方格式改了这个值，这是原值"
			});
		}
	};
	return a(e, r, "", [], ""), i;
}
function a(n, r) {
	if (!r.length) return n;
	let i = structuredClone(n);
	for (let { owner: n, ...a } of r) {
		let r = i;
		for (let [e, i] of n) {
			let n = Array.isArray(r[e]) ? r[e].find((e) => t(e) && e._id === i) : void 0;
			if (!n) break;
			r = n;
		}
		let o = t(r.flags) ? r.flags : {}, s = t(o["trpg-assistant"]) ? o[e] : {};
		r.flags = {
			...o,
			[e]: {
				...s,
				kept: [...Array.isArray(s.kept) ? s.kept : [], a]
			}
		};
	}
	return i;
}
// src/library/map-identity.ts
function o(e) {
	if (typeof e == "string") return e || null;
	if (!e || typeof e != "object") return null;
	let t = e;
	return typeof t.path == "string" && t.path ? t.path : typeof t.url == "string" && t.url ? t.url : null;
}
function s(e) {
	if (!e) return null;
	if (typeof e.id == "string" && e.id) return e.id;
	let t = o(e.href);
	return t ? `href:${t}` : null;
}
function c(e, t, n = {}) {
	if (!e || typeof e != "object") return null;
	let r = e;
	return r.set !== t.set || r.prop !== t.prop || String(r.corpus ?? "").toLowerCase() !== t.corpus.toLowerCase() ? null : r.map === t.map ? "map" : n.players !== !1 && Array.isArray(r.players) && r.players.some((e) => !!e && typeof e == "object" && e.map === t.map) ? "player" : null;
}
// src/core/saves/issued-ids.ts
var l = /kernel(\d{10})(?!\d)/g, u = (e) => `kernel${String(e).padStart(10, "0")}`;
function d(e) {
	let t = 0, n = (e) => {
		if (e.includes("kernel")) for (let n of e.matchAll(l)) t = Math.max(t, Number(n[1]));
	}, r = (e) => {
		if (typeof e == "string") return n(e);
		if (e && typeof e == "object" && !ArrayBuffer.isView(e)) {
			if (Array.isArray(e)) for (let t of e) r(t);
			else for (let [t, i] of Object.entries(e)) n(t), r(i);
		}
	};
	return r(e), t;
}
// src/library/brew-health.ts
function f(e) {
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
var p = (e) => e.sources.map((e) => e.toLowerCase());
function m(e, t, n) {
	let r = e.source.toLowerCase();
	return t.has(r) ? !0 : n.some((t) => p(t).includes(r) ? e.hash ? (t.hashes[e.prop] ?? []).includes(e.hash) : (t.props[e.prop] ?? 0) > 0 || (t.hashes[e.prop]?.length ?? 0) > 0 : !1);
}
function h(e, t, n, r) {
	let i = new Set(p(e)), a = n.filter((t) => t.docIdLocal !== e.docIdLocal), o = /* @__PURE__ */ new Map();
	for (let n of f(e)) {
		let e = n.source.toLowerCase();
		if (i.has(e)) continue;
		let s = m(n, t, a), c = o.get(e) ?? {
			source: n.source,
			props: [],
			kind: r(n.source) || t.has(e) ? "official" : "brew",
			ok: !0
		};
		c.props.includes(n.prop) || c.props.push(n.prop), c.ok = c.ok && s, c.kind === "brew" && c.ok && (c.provider = a.find((t) => p(t).includes(e))?.filename ?? null), o.set(e, c);
	}
	return [...o.values()];
}
// src/rules/kernel/shown.ts
var g = (e) => !!e && typeof e == "object" && typeof e.$t == "string", _ = (e) => ({
	$t: "library",
	text: e
}), v = (e, t, n) => ({
	$t: "entry",
	text: e,
	...t ? { fallback: t } : {},
	...n ? { at: n } : {}
}), y = (e, t) => ({
	$t: "author",
	text: e,
	at: t
});
function b(e, t, n = !1) {
	return {
		$t: "name",
		text: e,
		ids: [...new Map((Array.isArray(t) ? t : [t]).map((e) => [`${e.propDroppable}|${e.source?.toLowerCase()}|${e.hash}`, e])).values()],
		...n ? { strict: !0 } : {}
	};
}
var x = (e, t, n) => n ? {
	...b(e, t),
	fallback: n
} : b(e, t), S = (e) => ({
	$t: "requirement",
	key: e
}), C = (e) => ({
	$t: "data",
	text: e
}), w = (e, ...t) => ({
	$t: "plugin",
	text: e,
	...t.length ? { args: t } : {}
}), T = (e, t) => ({
	$t: "join",
	parts: e,
	sep: t
}), E = (e, t) => ({
	$t: "proficiency",
	text: e,
	key: e,
	count: t
}), D = (e, t, n) => ({
	$t: "value",
	text: e,
	group: [...new Set(t)],
	...n ? { fallback: n } : {}
});
// src/core/stopwatch.ts
function O() {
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
// src/rules/kernel/auto-effects.ts
var k = {
	BLOODIED: "dnd5ebloodied000",
	ENCUMBERED: "dnd5eencumbered0",
	EXHAUSTION: "dnd5eexhaustion0"
};
function A(e, t) {
	let n = Object.keys(t).find((n) => t[n] === e && n !== "EXHAUSTION");
	return n === void 0 ? null : n === "BLOODIED" ? "hp" : n === "ENCUMBERED" ? "load" : "system";
}
// src/rules/kernel/creature-subtype.ts
var j = (e) => e.trim().replace(/^@(?=[a-z])/i, ""), M = (e) => j(e).toLowerCase(), N = (e) => e.split(/[,;，；、]/u).map(j).filter(Boolean), P = (e) => [
	"Parser",
	"MON_TAG_TO_CN",
	M(e)
];
function ee(e) {
	return T(N(e).map((e) => /[a-z]/i.test(e) ? v(e, y(e, P(e))) : C(e)), "、");
}
// src/rules/kernel/frame/off.ts
var F = globalThis;
function I(e, t) {
	return e.ref === t.ref && e.advancement === t.advancement && e.part === t.part && e.effect === t.effect && e.change === t.change && (e.level === t.level || e.level === void 0 || t.level === void 0);
}
var L = "trpgOffHidden000", R = (e) => {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}, z = (e) => e.constructor?.typeName ?? e.type, B = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => t instanceof Set ? [...t] : t));
function V(e, t = !1) {
	let n = e.system.details?.level ?? 1, r = [];
	for (let i of e.items) {
		let e = R(i);
		if (e) for (let a of Object.values(i.advancement?.byId ?? {})) for (let o of a.levels ?? []) (t || o <= n || o === 0) && r.push({
			item: i,
			key: e,
			adv: a,
			type: z(a),
			level: o
		});
	}
	return r;
}
var H = () => F.foundry.data.fields, U = (e) => e instanceof H().ArrayField, W = (e) => e instanceof H().TypedObjectField;
function G(e, t) {
	let n = e?.schema?.fields;
	if (!n || !t || typeof t != "object") return null;
	let r = [];
	for (let [e, i] of Object.entries(n)) {
		let n = t[e];
		if (U(i) && Array.isArray(n)) for (let t of n) typeof t == "string" && r.push([e, t]);
		else if (W(i) && n && typeof n == "object") for (let [t, i] of Object.entries(n)) r.push([e, t]), typeof i == "string" && r.push([e, i]);
	}
	return r;
}
function K(e, t, n) {
	let r = { ...t };
	for (let [i, a] of Object.entries(e.schema.fields)) {
		let e = t?.[i];
		U(a) && Array.isArray(e) ? r[i] = e.filter((e) => !(typeof e == "string" && n.has(e))) : W(a) && e && typeof e == "object" && (r[i] = Object.fromEntries(Object.entries(e).filter(([e, t]) => !n.has(e) && !(typeof t == "string" && n.has(t)))));
	}
	return r;
}
var q = (e) => ({
	value: e.constructor?.metadata?.dataModels?.value,
	configuration: e.constructor?.metadata?.dataModels?.configuration
}), J = (e, t) => {
	let n = q(e).value;
	return !!n?.schema?.fields && !!t && typeof t == "object" && Object.keys(t).every((e) => e in n.schema.fields);
};
function Y(e, t) {
	let n = q(e), r = [...G(n.value, B(e.value)) ?? [], ...G(n.configuration, B(e.configuration)) ?? []].map(([, e]) => e), i = typeof e.storagePath == "function" ? e.storagePath(t) : null, a = i ? B(F.foundry.utils.getProperty(e, i)) : null, o = a && typeof a == "object" ? Object.values(a).filter((e) => typeof e == "string") : [];
	return [.../* @__PURE__ */ new Set([...r, ...o])];
}
function X(e, t) {
	let n = typeof e.storagePath == "function" ? e.storagePath(t) : null, r = n ? B(F.foundry.utils.getProperty(e, n)) : null, i = q(e).value, a = (G(i, B(e.value)) ?? []).filter(([e]) => U(i.schema.fields[e])).map(([, e]) => e), o = r && typeof r == "object" ? Object.entries(r).filter((e) => typeof e[1] == "string").map(([e, t]) => ({
		id: e,
		part: t
	})) : [], s = [];
	for (let [t, n] of Object.entries(i?.schema?.fields ?? {})) {
		let r = B(e.value)?.[t];
		if (W(n) && r && typeof r == "object") for (let [e, t] of Object.entries(r)) typeof t == "number" && t && s.push({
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
function Z(e, t) {
	let n = [], r = (i, a) => {
		for (let [o, s] of Object.entries(i ?? {})) {
			let i = a ? `${a}.${o}` : o;
			s instanceof H().DocumentIdField && s.model?.documentName === "Item" && F.foundry.utils.getProperty(e._source.system, i) === t ? n.push(`system.${i}`) : s.fields && r(s.fields, i);
		}
	};
	return r(e.system.schema?.fields, ""), n;
}
var Q = (e, t) => t.ref === e.key && t.advancement === e.adv.id && (t.level === void 0 || t.level === e.level), $ = (e) => e.advancement === void 0 && e.effect === void 0 && e.part !== void 0, te = (e) => e.advancement === void 0 && e.effect === void 0 && e.part === void 0;
function ne(e, t, n) {
	let r = [];
	for (let i of n) {
		let n = [...e.items].find((e) => R(e) === i.ref);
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
		if ($(i)) {
			i.part.startsWith("system.") && n.system.schema?.getField?.(i.part.slice(7)) || r.push({
				off: i,
				reason: "这件条目的数据里没有这一项"
			});
			continue;
		}
		if (i.advancement === void 0) continue;
		let a = t.filter((e) => Q(e, i));
		a.length ? i.part !== void 0 && !a.some((e) => Y(e.adv, e.level).includes(i.part)) && r.push({
			off: i,
			reason: "这条成长的记录里没有这一项"
		}) : r.push({
			off: i,
			reason: "这件条目没有这一条成长"
		});
	}
	return r;
}
async function re(e, t) {
	if (!t?.length) return {
		applied: !1,
		choices: {},
		problems: []
	};
	let n = V(e), r = ne(e, n, t);
	if (r.length) return {
		applied: !1,
		choices: {},
		problems: r
	};
	let i = new Set(t.filter(te).map((e) => e.ref)), a = (e) => i.has(e.key) ? [{ ref: e.key }] : t.filter((t) => Q(e, t)), o = (e) => new Set(a(e).flatMap((e) => e.part === void 0 ? [] : [e.part])), s = (e) => a(e).some((e) => e.part === void 0), c = new Set(n.filter((e) => a(e).length).map((e) => e.adv.constructor)), l = n.filter((e) => c.has(e.adv.constructor)), u = [];
	for (let e of [...l].reverse()) u.unshift({
		...e,
		data: B(await e.adv.reverse(e.level))
	});
	let d = {};
	for (let e of u) {
		if ((d[e.key] ??= []).push({
			id: e.adv.id,
			type: e.type,
			level: e.level,
			data: e.data
		}), s(e)) continue;
		let t = o(e), n = t.size > 0 && J(e.adv, e.data);
		if (await e.adv.restore(e.level, n ? K(q(e.adv).value, e.data, t) : e.data), !n) for (let n of t) await e.adv.reverse(e.level, {
			key: n,
			uuid: n
		});
	}
	for (let e of u) {
		if (s(e)) continue;
		let t = q(e.adv).value, n = await e.adv.automaticApplicationValue(e.level, { initial: !0 });
		if (!t?.schema?.fields || !n || typeof n != "object") continue;
		let r = new Set((G(t, B(e.adv.value)) ?? []).map(([, e]) => e)), i = o(e), a = (G(t, B(n)) ?? []).filter(([, e]) => !r.has(e) && !i.has(e));
		if (!a.length) continue;
		let c = {};
		for (let [e, t] of a) (c[e] ??= []).push(t);
		await e.adv.apply(e.level, c);
	}
	for (let n of t.filter($)) [...e.items].find((e) => R(e) === n.ref)?.updateSource({ [n.part]: null });
	for (let n of t) if (n.effect !== void 0) {
		let t = [...e.items].find((e) => R(e) === n.ref)?.effects.get(n.effect);
		if (!t) continue;
		if (n.change === void 0) {
			await t.updateSource({ disabled: !0 });
			continue;
		}
		let r = t.system?.changes === void 0 ? "changes" : "system.changes", i = B((r === "system.changes" ? t.system.changes : t.changes) ?? []);
		i.splice(n.change, 1), await t.updateSource({ [r]: i });
	}
	let f = [...e.items].filter((e) => i.has(R(e) ?? ""));
	for (let t of f) {
		for (let n of Z(e, t.id)) e.updateSource({ [n]: null });
		for (let e of t.effects) e.updateSource({ disabled: !0 });
	}
	return f.length && await e.createEmbeddedDocuments("ActiveEffect", [{
		_id: L,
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
var ie = ":host{--surface:#fff9f0;--bg:#fff9f0;--bg-side:#f4ecdd;--bg-sunk:#faf5ec;--bg-hover:#e9ddcb;--line:#ded3c2;--text:#39291a;--text2:#73634e;--text3:#857c6e;--line-ctrl:#ded3c2;--side:#30342e;--side-ink:#f8f2e7;--side-ink2:#d0c9bb;--side-hover:#4a5045;--side-active:#8a3529;--side-line:#555a4d;--head-bg:#30342e;--head-ink:#f8f2e7;--head-ink2:#d0c9bb;--head-line:#555a4d;--head-hover:#4a5045;--primary:#8a3529;--primary-hover:#a44736;--primary-pressed:#6d291f;--primary-text:#8a3529;--primary-tint:#ede3d3;--primary-tint-line:#ded3c2;--hero-bg:#30342e;--hero-ink:#f8f2e7;--hero-ink2:#d0c9bb;--danger-text:#a33b2b;--danger-bg:#f4ecdd;--danger-line:#a33b2b;--success-text:#4f8050;--success-bg:#f4ecdd;--warn-text:#73634e;--warn-bg:#ede3d3;--accent:#b89a54;--accent-text:#b89a54;--on-accent:#39291a;--focus:#b89a54;--on-primary:#fff;--disabled-bg:#faf5ec;--disabled-text:#857c6e}@media (prefers-color-scheme:dark){:host{--surface:#3b332b;--bg:#302a24;--bg-side:#26221e;--bg-sunk:#26221e;--bg-hover:#493e34;--line:#5b4d40;--text:#f2e1ca;--text2:#dbb594;--line-ctrl:#ad7f58;--side:#26221e;--side-ink:#f2e1ca;--side-ink2:#dbb594;--side-hover:#302a24;--side-active:#3b332b;--side-line:#3b332b;--primary:#d13415;--primary-hover:#d73c1d;--primary-pressed:#b43118;--primary-text:#f67c60;--primary-tint:#302a24;--primary-tint-line:#73614e;--hero-bg:#1c1917;--hero-ink:#f2e1ca;--hero-ink2:#dbb594;--head-bg:#3b332b;--head-ink:#f2e1ca;--head-ink2:#dbb594;--head-line:#5b4d40;--head-hover:#493e34;--danger-text:#ec5d5e;--danger-bg:#26221e;--danger-line:#e5484d;--success-text:#5fbf71;--success-bg:#26221e;--warn-text:#edc055;--warn-bg:#26221e;--text3:#ad7f58;--accent:#e9c162;--accent-text:#dbb594;--on-accent:#4f3422;--on-primary:#fff;--disabled-bg:#26221e;--disabled-text:#ad7f58;--focus:#f67c60}}", ae = ":host{all:initial;pointer-events:inherit;--font-sans:\"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Source Han Sans SC\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", system-ui, sans-serif;--font-serif:\"Noto Serif SC\", \"Source Han Serif SC\", \"Songti SC\", \"STSong\", \"SimSun\", Georgia, serif;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--fs-lg:16px;--fs-xl:18px;--fs-2xl:22px;--fs-3xl:28px;--lh-body:1.6;--lh-tight:1.3;--lh-ui:1.4;--fw-regular:400;--fw-medium:500;--fw-semibold:600;--fw-bold:700;--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:20px;--sp-6:24px;--sp-8:32px;--sp-10:40px;--r-xs:4px;--r-sm:6px;--r-md:8px;--r-lg:12px;--r-pill:999px;--hit:36px;--hit-touch:44px;--icon-sm:16px;--icon-md:18px;--icon-lg:24px;--border:1px;--border-strong:1.5px;--side-w:200px;--head-h:48px;--window-w:960px;--window-h:640px;--shadow-rgb:60 46 28;--shadow-1:0 1px 2px rgb(var(--shadow-rgb) / 10%), 0 0 0 1px rgb(var(--shadow-rgb) / 3%);--shadow-2:0 4px 14px rgb(var(--shadow-rgb) / 16%), 0 1px 3px rgb(var(--shadow-rgb) / 10%);--shadow-3:0 14px 40px rgb(var(--shadow-rgb) / 26%), 0 2px 6px rgb(var(--shadow-rgb) / 12%);--dur-press:80ms;--dur-fast:.14s;--dur-base:.2s;--dur-slow:.28s;--dur-spin:.9s;--dur-ring:.42s;--ease-out:cubic-bezier(.2, .8, .2, 1);--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-std:cubic-bezier(.4, 0, .2, 1);--z-window:10;--z-modal:20;--z-pop:30;--z-toast:60;--secret-bg:#fcefb4;font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-body);color:var(--text);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}@media (prefers-color-scheme:dark){:host{--shadow-rgb:0 0 0;--secret-bg:#4a3f1c}}";
export { f as A, x as C, D, S as E, c as F, a as I, r as L, d as M, s as N, m as O, o as P, i as R, b as S, E as T, y as _, re as a, g as b, j as c, P as d, ee as f, C as g, O as h, X as i, u as j, h as k, N as l, A as m, ie as n, R as o, k as p, V as r, I as s, ae as t, M as u, v, w, T as x, _ as y };
