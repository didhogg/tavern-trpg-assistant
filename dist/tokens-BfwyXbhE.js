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
var ee = (e, t, n) => n ? {
	...b(e, t),
	fallback: n
} : b(e, t), te = (e) => ({
	$t: "requirement",
	key: e
}), x = (e) => ({
	$t: "data",
	text: e
}), ne = (e, ...t) => ({
	$t: "plugin",
	text: e,
	...t.length ? { args: t } : {}
}), S = (e, t) => ({
	$t: "join",
	parts: e,
	sep: t
}), re = (e, t) => ({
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
function ie() {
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
// src/rules/kernel/frame/coins.ts
var w = globalThis, T = (e) => JSON.stringify([e.actorId, e.containerId ?? null]);
function ae(e) {
	if (e.op !== "transfer") return [e.purse];
	if (!e.to.length) throw Error("请至少选择一个收款钱包");
	if (e.to.some((t) => T(t) === T(e.from))) throw Error("不能转给同一个钱包");
	return [e.from, ...new Map(e.to.map((e) => [T(e), e])).values()];
}
var E = (e) => [...new Set((e.op === "transfer" ? [e.from, ...e.to] : [e.purse]).map((e) => e.actorId))];
function D(e) {
	if (!Number.isSafeInteger(e) || e < 0) throw Error("钱币数量必须是非负的安全整数");
	return e;
}
var O = (e, t) => Object.fromEntries(e.map((e) => [e, t(e)])), k = (e) => Object.fromEntries(Object.entries(e).filter(([, e]) => e > 0)), A = (e, t) => O(t, (t) => D(e.system.currency[t] ?? 0)), j = (e, t) => e.update({ "system.currency": t });
function M(e) {
	return {
		system: { currency: { ...e } },
		async update(e) {
			e["system.currency"] && (this.system.currency = { ...e["system.currency"] });
			for (let [t, n] of Object.entries(e)) t.startsWith("system.currency.") && (this.system.currency[t.slice(16)] = n);
		}
	};
}
function N(e) {
	let t = Math.max(...Object.values(e).map((e) => e.conversion));
	return Object.entries(e).map(([e, n]) => ({
		key: e,
		value: BigInt(Math.round(t / n.conversion))
	})).sort((e, t) => e.value < t.value ? -1 : +(e.value > t.value));
}
var P = (e, t) => t.reduce((t, { key: n, value: r }) => t + BigInt(e[n] ?? 0) * r, 0n), F = (e, t) => w.CurrencyUtil.doSimplifyCoins({ [t[0].key]: D(Number(e)) }, {});
function oe(e, t, n) {
	let r = Object.keys(e), i = P(t, n) - P(e, n);
	if (i > 0n) return { shortfall: F(i, n) };
	let a = O(r, (n) => Math.min(e[n], t[n] ?? 0)), o = O(r, (t) => e[t] - a[t]), s = P(t, n) - P(a, n);
	if (!s) return { after: o };
	let c = r.filter((e) => (t[e] ?? 0) > a[e]);
	for (let { key: e, value: t } of n) {
		let n = Math.min(o[e], Number(s / t));
		o[e] -= n, s -= BigInt(n) * t;
	}
	if (s) {
		let e = n.find(({ key: e, value: t }) => o[e] && t > s);
		if (!e) throw Error("无法完成钱币找零");
		o[e.key]--;
		for (let [t, r] of Object.entries(F(e.value - s, n))) o[t] = D(o[t] + r);
	}
	let l = {}, u = {}, d = {}, f = n.find(({ key: e }) => c.includes(e)).value;
	for (let { key: t, value: r } of n) {
		let n = e[t] - o[t] - a[t];
		n < 0 ? d[t] = -n : n > 0 && ((r > f ? l : u)[t] = n);
	}
	return {
		after: o,
		change: {
			missing: c,
			broken: l,
			used: u,
			returned: d
		}
	};
}
async function I(e, t, n = !1) {
	let r = w.CONFIG.DND5E.currencies, i = Object.keys(r), a = ae(e), o = a.map(t), s = o.map((e) => A(e, i)), c = s.map(M), { Award: l, CurrencyManager: u } = w.dnd5e.applications, d = (e, t = {}) => {
		let n = e.map((e, t) => {
			let n = A(e, i);
			return {
				purse: a[t],
				before: s[t],
				after: n,
				changed: i.filter((e) => n[e] !== s[t][e])
			};
		});
		return {
			rows: n,
			changed: n.some((e) => e.changed.length > 0),
			...t
		};
	}, f = (e) => {
		if (n && e.rows.some(({ after: e }, t) => i.some((n) => e[n] !== o[t].system.currency[n]))) throw Error("实际钱包变化和预览不一致");
		return e;
	};
	if (e.op === "convert") {
		await u.convertCurrency(c[0]);
		let e = d(c), t = N(r);
		if (P(e.rows[0].after, t) !== P(s[0], t)) throw Error("这笔钱超出官方换算的精确范围");
		return n && e.changed && await u.convertCurrency(o[0]), f(e);
	}
	let p = k(Object.fromEntries(Object.entries(e.amounts ?? {}).map(([e, t]) => {
		if (!Object.hasOwn(r, e)) throw Error(`未知币种：${e}`);
		return [e, D(t)];
	})));
	if (!Object.keys(p).length) throw Error("请至少填一种钱币的数量");
	if (e.op === "transfer") {
		let t = o.length - 1, r = Object.fromEntries(Object.entries(p).map(([e, n]) => [e, n * t])), u = Object.values(r).every(Number.isSafeInteger) ? r : null;
		if (e.each && !u) throw Error("每份金额乘以份数超出安全整数范围");
		let m = e.each ? u : p, h = (t) => l.awardCurrency({ ...p }, t.slice(1), {
			each: e.each,
			origin: t[0]
		}), g = Object.entries(m).find(([e, t]) => s[0][e] < t);
		if (n && g) throw Error(`${g[0].toUpperCase()} 不够：要 ${g[1]}，现有 ${s[0][g[0]]}`);
		g || await h(c);
		let _;
		if (!e.each && !g) _ = c.slice(1).map((e, t) => O(i, (n) => D(e.system.currency[n]) - s[t + 1][n]));
		else {
			let e = O(i, () => 0), t = a.slice(1).map(() => M(e));
			await l.awardCurrency({ ...p }, t, { each: !1 }), _ = t.map((e) => e.system.currency);
		}
		let v = k(O(i, (e) => _.reduce((t, n) => Math.min(t, n[e]), Infinity))), y = {
			total: m,
			eachTotal: u,
			perShare: v,
			extra: _.flatMap((e, t) => {
				let n = k(O(i, (t) => e[t] - (v[t] ?? 0)));
				return Object.keys(n).length ? [{
					purse: a[t + 1],
					amounts: n
				}] : [];
			})
		};
		if (g) return d(c, {
			shortage: {
				key: g[0],
				need: g[1],
				have: s[0][g[0]]
			},
			split: y
		});
		let b = d(c, { split: y });
		return n && await h(o), f(b);
	}
	let m = e.op === "spend" ? oe(s[0], p, N(r)) : { after: O(i, (e) => D(s[0][e] + (p[e] ?? 0))) };
	if (m.shortfall) {
		if (n) throw Error("钱包里的钱不够支付");
		return d(c, { shortfall: m.shortfall });
	}
	await j(c[0], m.after);
	let h = d(c, m.change && { change: m.change });
	return n && h.changed && await j(o[0], m.after), f(h);
}
function se(e, t) {
	let n = (e) => {
		let n = t(e.actorId), r = e.containerId ? n?.items.get(e.containerId) : n;
		if (!r?.system?.currency || e.containerId && r.type !== "container") throw Error("找不到这个钱包");
		return r;
	};
	return {
		coinPurses: (n, r) => e([], async () => {
			let e = Object.keys(w.CONFIG.DND5E.currencies), i = [];
			for (let a of new Set(n)) {
				let n = t(a);
				if (!n) continue;
				let o = (t, n, r) => i.push({
					purse: n,
					path: r,
					name: t.name,
					currency: t.system?.currency ? A(t, e) : null
				});
				if (o(n, { actorId: a }, []), a === r) for (let e of n.items.values()) {
					if (e.type !== "container") continue;
					let t = [], r = /* @__PURE__ */ new Set();
					for (let i = e, a = e.id; i?.type === "container" && !r.has(a); a = i.system.container, i = n.items.get(a)) r.add(a), t.unshift(i.name);
					o(e, {
						actorId: a,
						containerId: e.id
					}, t);
				}
			}
			return {
				keys: e,
				wallets: i
			};
		}),
		previewCoins: (t) => e([], () => I(t, n)),
		applyCoins: (t) => e([], () => I(t, n, !0), E(t))
	};
}
// src/rules/kernel/auto-effects.ts
var ce = {
	BLOODIED: "dnd5ebloodied000",
	ENCUMBERED: "dnd5eencumbered0",
	EXHAUSTION: "dnd5eexhaustion0"
};
function le(e, t) {
	let n = Object.keys(t).find((n) => t[n] === e && n !== "EXHAUSTION");
	return n === void 0 ? null : n === "BLOODIED" ? "hp" : n === "ENCUMBERED" ? "load" : "system";
}
// src/rules/kernel/creature-subtype.ts
var L = (e) => e.trim().replace(/^@(?=[a-z])/i, ""), R = (e) => L(e).toLowerCase(), z = (e) => e.split(/[,;，；、]/u).map(L).filter(Boolean), B = (e) => [
	"Parser",
	"MON_TAG_TO_CN",
	R(e)
];
function ue(e) {
	return S(z(e).map((e) => /[a-z]/i.test(e) ? v(e, y(e, B(e))) : x(e)), "、");
}
// src/rules/kernel/frame/off.ts
var V = globalThis;
function H(e, t) {
	return e.ref === t.ref && e.advancement === t.advancement && e.part === t.part && e.effect === t.effect && e.change === t.change && (e.level === t.level || e.level === void 0 || t.level === void 0);
}
var de = "trpgOffHidden000", U = (e) => {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}, fe = (e) => e.constructor?.typeName ?? e.type, W = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => t instanceof Set ? [...t] : t));
function G(e, t = !1) {
	let n = e.system.details?.level ?? 1, r = [];
	for (let i of e.items) {
		let e = U(i);
		if (e) for (let a of Object.values(i.advancement?.byId ?? {})) for (let o of a.levels ?? []) (t || o <= n || o === 0) && r.push({
			item: i,
			key: e,
			adv: a,
			type: fe(a),
			level: o
		});
	}
	return r;
}
var K = () => V.foundry.data.fields, q = (e) => e instanceof K().ArrayField, J = (e) => e instanceof K().TypedObjectField;
function Y(e, t) {
	let n = e?.schema?.fields;
	if (!n || !t || typeof t != "object") return null;
	let r = [];
	for (let [e, i] of Object.entries(n)) {
		let n = t[e];
		if (q(i) && Array.isArray(n)) for (let t of n) typeof t == "string" && r.push([e, t]);
		else if (J(i) && n && typeof n == "object") for (let [t, i] of Object.entries(n)) r.push([e, t]), typeof i == "string" && r.push([e, i]);
	}
	return r;
}
function pe(e, t, n) {
	let r = { ...t };
	for (let [i, a] of Object.entries(e.schema.fields)) {
		let e = t?.[i];
		q(a) && Array.isArray(e) ? r[i] = e.filter((e) => !(typeof e == "string" && n.has(e))) : J(a) && e && typeof e == "object" && (r[i] = Object.fromEntries(Object.entries(e).filter(([e, t]) => !n.has(e) && !(typeof t == "string" && n.has(t)))));
	}
	return r;
}
var X = (e) => ({
	value: e.constructor?.metadata?.dataModels?.value,
	configuration: e.constructor?.metadata?.dataModels?.configuration
}), me = (e, t) => {
	let n = X(e).value;
	return !!n?.schema?.fields && !!t && typeof t == "object" && Object.keys(t).every((e) => e in n.schema.fields);
};
function he(e, t) {
	let n = X(e), r = [...Y(n.value, W(e.value)) ?? [], ...Y(n.configuration, W(e.configuration)) ?? []].map(([, e]) => e), i = typeof e.storagePath == "function" ? e.storagePath(t) : null, a = i ? W(V.foundry.utils.getProperty(e, i)) : null, o = a && typeof a == "object" ? Object.values(a).filter((e) => typeof e == "string") : [];
	return [.../* @__PURE__ */ new Set([...r, ...o])];
}
function Z(e, t) {
	let n = typeof e.storagePath == "function" ? e.storagePath(t) : null, r = n ? W(V.foundry.utils.getProperty(e, n)) : null, i = X(e).value, a = (Y(i, W(e.value)) ?? []).filter(([e]) => q(i.schema.fields[e])).map(([, e]) => e), o = r && typeof r == "object" ? Object.entries(r).filter((e) => typeof e[1] == "string").map(([e, t]) => ({
		id: e,
		part: t
	})) : [], s = [];
	for (let [t, n] of Object.entries(i?.schema?.fields ?? {})) {
		let r = W(e.value)?.[t];
		if (J(n) && r && typeof r == "object") for (let [e, t] of Object.entries(r)) typeof t == "number" && t && s.push({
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
function ge(e, t) {
	let n = [], r = (i, a) => {
		for (let [o, s] of Object.entries(i ?? {})) {
			let i = a ? `${a}.${o}` : o;
			s instanceof K().DocumentIdField && s.model?.documentName === "Item" && V.foundry.utils.getProperty(e._source.system, i) === t ? n.push(`system.${i}`) : s.fields && r(s.fields, i);
		}
	};
	return r(e.system.schema?.fields, ""), n;
}
var Q = (e, t) => t.ref === e.key && t.advancement === e.adv.id && (t.level === void 0 || t.level === e.level), $ = (e) => e.advancement === void 0 && e.effect === void 0 && e.part !== void 0, _e = (e) => e.advancement === void 0 && e.effect === void 0 && e.part === void 0;
function ve(e, t, n) {
	let r = [];
	for (let i of n) {
		let n = [...e.items].find((e) => U(e) === i.ref);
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
		a.length ? i.part !== void 0 && !a.some((e) => he(e.adv, e.level).includes(i.part)) && r.push({
			off: i,
			reason: "这条成长的记录里没有这一项"
		}) : r.push({
			off: i,
			reason: "这件条目没有这一条成长"
		});
	}
	return r;
}
async function ye(e, t) {
	if (!t?.length) return {
		applied: !1,
		choices: {},
		problems: []
	};
	let n = G(e), r = ve(e, n, t);
	if (r.length) return {
		applied: !1,
		choices: {},
		problems: r
	};
	let i = new Set(t.filter(_e).map((e) => e.ref)), a = (e) => i.has(e.key) ? [{ ref: e.key }] : t.filter((t) => Q(e, t)), o = (e) => new Set(a(e).flatMap((e) => e.part === void 0 ? [] : [e.part])), s = (e) => a(e).some((e) => e.part === void 0), c = new Set(n.filter((e) => a(e).length).map((e) => e.adv.constructor)), l = n.filter((e) => c.has(e.adv.constructor)), u = [];
	for (let e of [...l].reverse()) u.unshift({
		...e,
		data: W(await e.adv.reverse(e.level))
	});
	let d = {};
	for (let e of u) {
		if ((d[e.key] ??= []).push({
			id: e.adv.id,
			type: e.type,
			level: e.level,
			data: e.data
		}), s(e)) continue;
		let t = o(e), n = t.size > 0 && me(e.adv, e.data);
		if (await e.adv.restore(e.level, n ? pe(X(e.adv).value, e.data, t) : e.data), !n) for (let n of t) await e.adv.reverse(e.level, {
			key: n,
			uuid: n
		});
	}
	for (let e of u) {
		if (s(e)) continue;
		let t = X(e.adv).value, n = await e.adv.automaticApplicationValue(e.level, { initial: !0 });
		if (!t?.schema?.fields || !n || typeof n != "object") continue;
		let r = new Set((Y(t, W(e.adv.value)) ?? []).map(([, e]) => e)), i = o(e), a = (Y(t, W(n)) ?? []).filter(([, e]) => !r.has(e) && !i.has(e));
		if (!a.length) continue;
		let c = {};
		for (let [e, t] of a) (c[e] ??= []).push(t);
		await e.adv.apply(e.level, c);
	}
	for (let n of t.filter($)) [...e.items].find((e) => U(e) === n.ref)?.updateSource({ [n.part]: null });
	for (let n of t) if (n.effect !== void 0) {
		let t = [...e.items].find((e) => U(e) === n.ref)?.effects.get(n.effect);
		if (!t) continue;
		if (n.change === void 0) {
			await t.updateSource({ disabled: !0 });
			continue;
		}
		let r = t.system?.changes === void 0 ? "changes" : "system.changes", i = W((r === "system.changes" ? t.system.changes : t.changes) ?? []);
		i.splice(n.change, 1), await t.updateSource({ [r]: i });
	}
	let f = [...e.items].filter((e) => i.has(U(e) ?? ""));
	for (let t of f) {
		for (let n of ge(e, t.id)) e.updateSource({ [n]: null });
		for (let e of t.effects) e.updateSource({ disabled: !0 });
	}
	return f.length && await e.createEmbeddedDocuments("ActiveEffect", [{
		_id: de,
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
var be = ":host{--surface:#fff9f0;--bg:#fff9f0;--bg-side:#f4ecdd;--bg-sunk:#faf5ec;--bg-hover:#e9ddcb;--line:#ded3c2;--text:#39291a;--text2:#73634e;--text3:#857c6e;--line-ctrl:#ded3c2;--side:#30342e;--side-ink:#f8f2e7;--side-ink2:#d0c9bb;--side-hover:#4a5045;--side-active:#8a3529;--side-line:#555a4d;--head-bg:#30342e;--head-ink:#f8f2e7;--head-ink2:#d0c9bb;--head-line:#555a4d;--head-hover:#4a5045;--primary:#8a3529;--primary-hover:#a44736;--primary-pressed:#6d291f;--primary-text:#8a3529;--primary-tint:#ede3d3;--primary-tint-line:#ded3c2;--hero-bg:#30342e;--hero-ink:#f8f2e7;--hero-ink2:#d0c9bb;--danger-text:#a33b2b;--danger-bg:#f4ecdd;--danger-line:#a33b2b;--success-text:#4f8050;--success-bg:#f4ecdd;--warn-text:#73634e;--warn-bg:#ede3d3;--accent:#b89a54;--accent-text:#b89a54;--on-accent:#39291a;--focus:#b89a54;--on-primary:#fff;--disabled-bg:#faf5ec;--disabled-text:#857c6e}@media (prefers-color-scheme:dark){:host{--surface:#3b332b;--bg:#302a24;--bg-side:#26221e;--bg-sunk:#26221e;--bg-hover:#493e34;--line:#5b4d40;--text:#f2e1ca;--text2:#dbb594;--line-ctrl:#ad7f58;--side:#26221e;--side-ink:#f2e1ca;--side-ink2:#dbb594;--side-hover:#302a24;--side-active:#3b332b;--side-line:#3b332b;--primary:#d13415;--primary-hover:#d73c1d;--primary-pressed:#b43118;--primary-text:#f67c60;--primary-tint:#302a24;--primary-tint-line:#73614e;--hero-bg:#1c1917;--hero-ink:#f2e1ca;--hero-ink2:#dbb594;--head-bg:#3b332b;--head-ink:#f2e1ca;--head-ink2:#dbb594;--head-line:#5b4d40;--head-hover:#493e34;--danger-text:#ec5d5e;--danger-bg:#26221e;--danger-line:#e5484d;--success-text:#5fbf71;--success-bg:#26221e;--warn-text:#edc055;--warn-bg:#26221e;--text3:#ad7f58;--accent:#e9c162;--accent-text:#dbb594;--on-accent:#4f3422;--on-primary:#fff;--disabled-bg:#26221e;--disabled-text:#ad7f58;--focus:#f67c60}}", xe = ":host{all:initial;pointer-events:inherit;--font-sans:\"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Source Han Sans SC\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", system-ui, sans-serif;--font-serif:\"Noto Serif SC\", \"Source Han Serif SC\", \"Songti SC\", \"STSong\", \"SimSun\", Georgia, serif;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--fs-lg:16px;--fs-xl:18px;--fs-2xl:22px;--fs-3xl:28px;--lh-body:1.6;--lh-tight:1.3;--lh-ui:1.4;--fw-regular:400;--fw-medium:500;--fw-semibold:600;--fw-bold:700;--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:20px;--sp-6:24px;--sp-8:32px;--sp-10:40px;--r-xs:4px;--r-sm:6px;--r-md:8px;--r-lg:12px;--r-pill:999px;--hit:36px;--hit-touch:44px;--icon-sm:16px;--icon-md:18px;--icon-lg:24px;--border:1px;--border-strong:1.5px;--side-w:200px;--head-h:48px;--window-w:960px;--window-h:640px;--shadow-rgb:60 46 28;--shadow-1:0 1px 2px rgb(var(--shadow-rgb) / 10%), 0 0 0 1px rgb(var(--shadow-rgb) / 3%);--shadow-2:0 4px 14px rgb(var(--shadow-rgb) / 16%), 0 1px 3px rgb(var(--shadow-rgb) / 10%);--shadow-3:0 14px 40px rgb(var(--shadow-rgb) / 26%), 0 2px 6px rgb(var(--shadow-rgb) / 12%);--dur-press:80ms;--dur-fast:.14s;--dur-base:.2s;--dur-slow:.28s;--dur-spin:.9s;--dur-ring:.42s;--ease-out:cubic-bezier(.2, .8, .2, 1);--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-std:cubic-bezier(.4, 0, .2, 1);--z-window:10;--z-modal:20;--z-pop:30;--z-toast:60;--secret-bg:#fcefb4;font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-body);color:var(--text);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}@media (prefers-color-scheme:dark){:host{--shadow-rgb:0 0 0;--secret-bg:#4a3f1c}}";
export { C as A, r as B, g as C, ne as D, ee as E, d as F, s as I, o as L, h as M, f as N, re as O, u as P, c as R, _ as S, b as T, i as V, T as _, ye as a, y as b, L as c, B as d, ue as f, se as g, E as h, Z as i, m as j, te as k, z as l, le as m, be as n, U as o, ce as p, G as r, H as s, xe as t, R as u, ie as v, S as w, v as x, x as y, a as z };
