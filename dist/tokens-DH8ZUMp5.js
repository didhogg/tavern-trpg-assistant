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
}), ie = (e, t, n) => ({
	$t: "value",
	text: e,
	group: [...new Set(t)],
	...n ? { fallback: n } : {}
});
// src/core/stopwatch.ts
function ae() {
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
// src/rules/kernel/frame/off.ts
var C = globalThis;
function oe(e, t) {
	return {
		ref: `grant:${e}`,
		label: t
	};
}
function w(e) {
	return !e || typeof e.ref != "string" || !e.ref.startsWith("grant:") || e.advancement !== void 0 || e.part !== void 0 || e.effect !== void 0 || e.change !== void 0 ? null : e.ref.slice(6) || null;
}
function se(e, t, n, r, i) {
	let a = (e) => {
		let t = /* @__PURE__ */ new Set();
		for (let n of e ?? []) for (let e of n?.items ?? []) typeof e == "string" && e && t.add(e);
		return t;
	}, o = a(e), s = a(t), c = new Set(n), l = Array.isArray(r?.items) ? r.items : [], u = /* @__PURE__ */ new Map();
	for (let e of l) {
		let t = e?._id;
		typeof t == "string" && u.set(t, e);
	}
	return i.filter((e) => {
		let t = w(e);
		if (!t || s.has(t)) return !1;
		if (o.has(t)) return !0;
		let n = u.get(t), r = String(n?.system?.sourceItem ?? "");
		if (!r) return !1;
		let i = r.includes(":") ? r.slice(r.indexOf(":") + 1) : r;
		return !c.has(r) && !c.has(i);
	});
}
function ce(e, t) {
	return e.ref === t.ref && e.advancement === t.advancement && e.part === t.part && e.effect === t.effect && e.change === t.change && (e.level === t.level || e.level === void 0 || t.level === void 0);
}
var le = "trpgOffHidden000", T = (e) => {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}, ue = (e) => e.constructor?.typeName ?? e.type, E = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => t instanceof Set ? [...t] : t));
function D(e, t = !1) {
	let n = e.system.details?.level ?? 1, r = [];
	for (let i of e.items) {
		let e = T(i);
		if (e) for (let a of Object.values(i.advancement?.byId ?? {})) for (let o of a.levels ?? []) (t || o <= n || o === 0) && r.push({
			item: i,
			key: e,
			adv: a,
			type: ue(a),
			level: o
		});
	}
	return r;
}
var O = () => C.foundry.data.fields, k = (e) => e instanceof O().ArrayField, A = (e) => e instanceof O().TypedObjectField;
function j(e, t) {
	let n = e?.schema?.fields;
	if (!n || !t || typeof t != "object") return null;
	let r = [];
	for (let [e, i] of Object.entries(n)) {
		let n = t[e];
		if (k(i) && Array.isArray(n)) for (let t of n) typeof t == "string" && r.push([e, t]);
		else if (A(i) && n && typeof n == "object") for (let [t, i] of Object.entries(n)) r.push([e, t]), typeof i == "string" && r.push([e, i]);
	}
	return r;
}
function de(e, t, n) {
	let r = { ...t };
	for (let [i, a] of Object.entries(e.schema.fields)) {
		let e = t?.[i];
		k(a) && Array.isArray(e) ? r[i] = e.filter((e) => !(typeof e == "string" && n.has(e))) : A(a) && e && typeof e == "object" && (r[i] = Object.fromEntries(Object.entries(e).filter(([e, t]) => !n.has(e) && !(typeof t == "string" && n.has(t)))));
	}
	return r;
}
var M = (e) => ({
	value: e.constructor?.metadata?.dataModels?.value,
	configuration: e.constructor?.metadata?.dataModels?.configuration
}), fe = (e, t) => {
	let n = M(e).value;
	return !!n?.schema?.fields && !!t && typeof t == "object" && Object.keys(t).every((e) => e in n.schema.fields);
};
function pe(e, t) {
	let n = M(e), r = [...j(n.value, E(e.value)) ?? [], ...j(n.configuration, E(e.configuration)) ?? []].map(([, e]) => e), i = typeof e.storagePath == "function" ? e.storagePath(t) : null, a = i ? E(C.foundry.utils.getProperty(e, i)) : null, o = a && typeof a == "object" ? Object.values(a).filter((e) => typeof e == "string") : [];
	return [.../* @__PURE__ */ new Set([...r, ...o])];
}
function me(e, t) {
	let n = typeof e.storagePath == "function" ? e.storagePath(t) : null, r = n ? E(C.foundry.utils.getProperty(e, n)) : null, i = M(e).value, a = (j(i, E(e.value)) ?? []).filter(([e]) => k(i.schema.fields[e])).map(([, e]) => e), o = r && typeof r == "object" ? Object.entries(r).filter((e) => typeof e[1] == "string").map(([e, t]) => ({
		id: e,
		part: t
	})) : [], s = [];
	for (let [t, n] of Object.entries(i?.schema?.fields ?? {})) {
		let r = E(e.value)?.[t];
		if (A(n) && r && typeof r == "object") for (let [e, t] of Object.entries(r)) typeof t == "number" && t && s.push({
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
function he(e, t) {
	let n = [], r = (i, a) => {
		for (let [o, s] of Object.entries(i ?? {})) {
			let i = a ? `${a}.${o}` : o;
			s instanceof O().DocumentIdField && s.model?.documentName === "Item" && C.foundry.utils.getProperty(e._source.system, i) === t ? n.push(`system.${i}`) : s.fields && r(s.fields, i);
		}
	};
	return r(e.system.schema?.fields, ""), n;
}
var N = (e, t) => t.ref === e.key && t.advancement === e.adv.id && (t.level === void 0 || t.level === e.level), P = (e) => e.advancement === void 0 && e.effect === void 0 && e.part !== void 0, ge = (e) => w(e) === null && e.advancement === void 0 && e.effect === void 0 && e.part === void 0;
function _e(e, t, n) {
	let r = [];
	for (let i of n) {
		if (w(i) !== null) continue;
		let n = [...e.items].find((e) => T(e) === i.ref);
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
		if (P(i)) {
			i.part.startsWith("system.") && n.system.schema?.getField?.(i.part.slice(7)) || r.push({
				off: i,
				reason: "这件条目的数据里没有这一项"
			});
			continue;
		}
		if (i.advancement === void 0) continue;
		let a = t.filter((e) => N(e, i));
		a.length ? i.part !== void 0 && !a.some((e) => pe(e.adv, e.level).includes(i.part)) && r.push({
			off: i,
			reason: "这条成长的记录里没有这一项"
		}) : r.push({
			off: i,
			reason: "这件条目没有这一条成长"
		});
	}
	return r;
}
async function ve(e, t) {
	if (!t?.length) return {
		applied: !1,
		choices: {},
		problems: []
	};
	let n = D(e), r = _e(e, n, t);
	if (r.length) return {
		applied: !1,
		choices: {},
		problems: r
	};
	let i = new Set(t.filter(ge).map((e) => e.ref)), a = (e) => i.has(e.key) ? [{ ref: e.key }] : t.filter((t) => N(e, t)), o = (e) => new Set(a(e).flatMap((e) => e.part === void 0 ? [] : [e.part])), s = (e) => a(e).some((e) => e.part === void 0), c = new Set(n.filter((e) => a(e).length).map((e) => e.adv.constructor)), l = n.filter((e) => c.has(e.adv.constructor)), u = [];
	for (let e of [...l].reverse()) u.unshift({
		...e,
		data: E(await e.adv.reverse(e.level))
	});
	let d = {};
	for (let e of u) {
		if ((d[e.key] ??= []).push({
			id: e.adv.id,
			type: e.type,
			level: e.level,
			data: e.data
		}), s(e)) continue;
		let t = o(e), n = t.size > 0 && fe(e.adv, e.data);
		if (await e.adv.restore(e.level, n ? de(M(e.adv).value, e.data, t) : e.data), !n) for (let n of t) await e.adv.reverse(e.level, {
			key: n,
			uuid: n
		});
	}
	for (let e of u) {
		if (s(e)) continue;
		let t = M(e.adv).value, n = await e.adv.automaticApplicationValue(e.level, { initial: !0 });
		if (!t?.schema?.fields || !n || typeof n != "object") continue;
		let r = new Set((j(t, E(e.adv.value)) ?? []).map(([, e]) => e)), i = o(e), a = (j(t, E(n)) ?? []).filter(([, e]) => !r.has(e) && !i.has(e));
		if (!a.length) continue;
		let c = {};
		for (let [e, t] of a) (c[e] ??= []).push(t);
		await e.adv.apply(e.level, c);
	}
	for (let n of t.filter(P)) [...e.items].find((e) => T(e) === n.ref)?.updateSource({ [n.part]: null });
	for (let n of t) if (n.effect !== void 0) {
		let t = [...e.items].find((e) => T(e) === n.ref)?.effects.get(n.effect);
		if (!t) continue;
		if (n.change === void 0) {
			await t.updateSource({ disabled: !0 });
			continue;
		}
		let r = t.system?.changes === void 0 ? "changes" : "system.changes", i = E((r === "system.changes" ? t.system.changes : t.changes) ?? []);
		i.splice(n.change, 1), await t.updateSource({ [r]: i });
	}
	let f = [...e.items].filter((e) => i.has(T(e) ?? ""));
	for (let t of f) {
		for (let n of he(e, t.id)) e.updateSource({ [n]: null });
		for (let e of t.effects) e.updateSource({ disabled: !0 });
	}
	f.length && await e.createEmbeddedDocuments("ActiveEffect", [{
		_id: le,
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
	}], { keepId: !0 });
	let p = [...new Set(t.map(w).filter((e) => e !== null))].filter((t) => e.items.has(t));
	return p.length && await e.deleteEmbeddedDocuments("Item", p), e.reset(), {
		applied: !0,
		choices: d,
		problems: []
	};
}
// src/rules/kernel/frame/coins.ts
var F = globalThis, I = (e) => JSON.stringify([e.actorId, e.containerId ?? null]);
function ye(e) {
	if (e.op !== "transfer") return [e.purse];
	if (!e.to.length) throw Error("请至少选择一个收款钱包");
	if (e.to.some((t) => I(t) === I(e.from))) throw Error("不能转给同一个钱包");
	return [e.from, ...new Map(e.to.map((e) => [I(e), e])).values()];
}
var L = (e) => [...new Set((e.op === "transfer" ? [e.from, ...e.to] : [e.purse]).map((e) => e.actorId))];
function R(e) {
	if (!Number.isSafeInteger(e) || e < 0) throw Error("钱币数量必须是非负的安全整数");
	return e;
}
var z = (e, t) => Object.fromEntries(e.map((e) => [e, t(e)])), B = (e) => Object.fromEntries(Object.entries(e).filter(([, e]) => e > 0)), V = (e, t) => z(t, (t) => R(e.system.currency[t] ?? 0)), H = (e, t) => e.update({ "system.currency": t });
function U(e) {
	return {
		system: { currency: { ...e } },
		async update(e) {
			e["system.currency"] && (this.system.currency = { ...e["system.currency"] });
			for (let [t, n] of Object.entries(e)) t.startsWith("system.currency.") && (this.system.currency[t.slice(16)] = n);
		}
	};
}
function W(e) {
	let t = Math.max(...Object.values(e).map((e) => e.conversion));
	return Object.entries(e).map(([e, n]) => ({
		key: e,
		value: BigInt(Math.round(t / n.conversion))
	})).sort((e, t) => e.value < t.value ? -1 : +(e.value > t.value));
}
var G = (e, t) => t.reduce((t, { key: n, value: r }) => t + BigInt(e[n] ?? 0) * r, 0n), K = (e, t) => F.CurrencyUtil.doSimplifyCoins({ [t[0].key]: R(Number(e)) }, {});
function be(e, t, n) {
	let r = Object.keys(e), i = G(t, n) - G(e, n);
	if (i > 0n) return { shortfall: K(i, n) };
	let a = z(r, (n) => Math.min(e[n], t[n] ?? 0)), o = z(r, (t) => e[t] - a[t]), s = G(t, n) - G(a, n);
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
		for (let [t, r] of Object.entries(K(e.value - s, n))) o[t] = R(o[t] + r);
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
async function q(e, t, n = !1) {
	let r = F.CONFIG.DND5E.currencies, i = Object.keys(r), a = ye(e), o = a.map(t), s = o.map((e) => V(e, i)), c = s.map(U), { Award: l, CurrencyManager: u } = F.dnd5e.applications, d = (e, t = {}) => {
		let n = e.map((e, t) => {
			let n = V(e, i);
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
		let e = d(c), t = W(r);
		if (G(e.rows[0].after, t) !== G(s[0], t)) throw Error("这笔钱超出官方换算的精确范围");
		return n && e.changed && await u.convertCurrency(o[0]), f(e);
	}
	let p = B(Object.fromEntries(Object.entries(e.amounts ?? {}).map(([e, t]) => {
		if (!Object.hasOwn(r, e)) throw Error(`未知币种：${e}`);
		return [e, R(t)];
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
		if (!e.each && !g) _ = c.slice(1).map((e, t) => z(i, (n) => R(e.system.currency[n]) - s[t + 1][n]));
		else {
			let e = z(i, () => 0), t = a.slice(1).map(() => U(e));
			await l.awardCurrency({ ...p }, t, { each: !1 }), _ = t.map((e) => e.system.currency);
		}
		let v = B(z(i, (e) => _.reduce((t, n) => Math.min(t, n[e]), Infinity))), y = {
			total: m,
			eachTotal: u,
			perShare: v,
			extra: _.flatMap((e, t) => {
				let n = B(z(i, (t) => e[t] - (v[t] ?? 0)));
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
	let m = e.op === "spend" ? be(s[0], p, W(r)) : { after: z(i, (e) => R(s[0][e] + (p[e] ?? 0))) };
	if (m.shortfall) {
		if (n) throw Error("钱包里的钱不够支付");
		return d(c, { shortfall: m.shortfall });
	}
	await H(c[0], m.after);
	let h = d(c, m.change && { change: m.change });
	return n && h.changed && await H(o[0], m.after), f(h);
}
function xe(e, t) {
	let n = (e) => {
		let n = t(e.actorId), r = e.containerId ? n?.items.get(e.containerId) : n;
		if (!r?.system?.currency || e.containerId && r.type !== "container") throw Error("找不到这个钱包");
		return r;
	};
	return {
		coinPurses: (n, r) => e([], async () => {
			let e = Object.keys(F.CONFIG.DND5E.currencies), i = [];
			for (let a of new Set(n)) {
				let n = t(a);
				if (!n) continue;
				let o = (t, n, r) => i.push({
					purse: n,
					path: r,
					name: t.name,
					currency: t.system?.currency ? V(t, e) : null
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
		previewCoins: (t) => e([], () => q(t, n)),
		applyCoins: (t) => e([], () => q(t, n, !0), L(t))
	};
}
// src/rules/kernel/auto-effects.ts
var Se = {
	BLOODIED: "dnd5ebloodied000",
	ENCUMBERED: "dnd5eencumbered0",
	EXHAUSTION: "dnd5eexhaustion0"
};
function Ce(e, t) {
	let n = Object.keys(t).find((n) => t[n] === e && n !== "EXHAUSTION");
	return n === void 0 ? null : n === "BLOODIED" ? "hp" : n === "ENCUMBERED" ? "load" : "system";
}
// src/rules/kernel/creature-subtype.ts
var J = (e) => e.trim().replace(/^@(?=[a-z])/i, ""), Y = (e) => J(e).toLowerCase(), X = (e) => e.split(/[,;，；、]/u).map(J).filter(Boolean), Z = (e) => [
	"Parser",
	"MON_TAG_TO_CN",
	Y(e)
];
function we(e) {
	return S(X(e).map((e) => /[a-z]/i.test(e) ? v(e, y(e, Z(e))) : x(e)), "、");
}
// src/rules/kernel/frame/spell-limits.ts
var Te = (e) => {
	let t = typeof e == "number" ? e : NaN;
	return Number.isFinite(t) && Number.isInteger(t) && t >= 0 ? t : null;
}, Ee = (e) => Te(e);
function De(e, t) {
	let n = e.trim();
	if (!/^\d+$/.test(n)) return t;
	let r = Number(n);
	return Number.isSafeInteger(r) ? r : t;
}
function Q(e, t, n) {
	let r = Math.max(0, Math.trunc(Number.isFinite(e) ? e : 0));
	return Math.max(0, Math.max(0, Math.trunc(Number.isFinite(n) ? n : 0)) - (r - Math.min(Math.max(0, Math.trunc(Number.isFinite(t) ? t : 0)), r)));
}
function Oe(e, t, n, r) {
	let i = Math.max(0, Math.trunc(e)), a = Math.max(0, Math.trunc(r));
	return {
		override: a === i ? null : a,
		value: Q(t, n, a)
	};
}
function ke(e, t, n, r) {
	let i = Math.max(0, Math.trunc(e));
	return r ? i > 0 ? {
		override: null,
		value: Q(t, n, i)
	} : {
		override: 1,
		value: 1
	} : i > 0 ? {
		override: 0,
		value: 0
	} : {
		override: null,
		value: 0
	};
}
function Ae(e, t, n) {
	return {
		override: null,
		value: Q(t, n, Math.max(0, Math.trunc(e)))
	};
}
var je = (e, t) => Math.min(Math.max(0, Math.trunc(Number.isFinite(t) ? t : 0)), Math.max(0, Math.trunc(e)));
function Me(e, t, n, r) {
	let i = new Set(t), a = new Set(r), o = (e) => String(e?.system?.sourceItem ?? ""), s = [...e ?? []].sort((e, t) => Number(!!o(e)) - Number(!!o(t))), c = 0, l = 0;
	for (let e of s) {
		if (e?.type !== "spell") continue;
		let t = o(e);
		if (!t) {
			if (!n) continue;
		} else if (!i.has(t)) continue;
		if (e.system?.linkedActivity) continue;
		let r = e.flags?.plutonium;
		if (r?.source && r?.hash && a.delete(`${String(r.source).toLowerCase()}|${String(r.hash).toLowerCase()}`)) continue;
		let s = Number(e.system?.level ?? 0);
		s === 0 ? c++ : s > 0 && l++;
	}
	return {
		cantrips: c,
		known: l
	};
}
function Ne(e) {
	return e.split(/[;,]/).map((e) => e.trim()).filter(Boolean);
}
function Pe(e) {
	let t = {};
	for (let n of e.split("|").map((e) => e.trim()).filter(Boolean)) {
		let e = n.indexOf("=");
		if (e < 0) return null;
		let r = n.slice(0, e).trim().toLowerCase(), i = Ne(n.slice(e + 1));
		if (r === "level") {
			let e = /* @__PURE__ */ new Set();
			for (let t of i) {
				if (t.startsWith("!")) return null;
				let n = Number(t);
				if (!Number.isFinite(n) || !Number.isInteger(n) || n < 0 || n > 9) return null;
				e.add(n);
			}
			e.size && (t.levels = e);
		} else if (r === "source") {
			let e = [], n = [];
			for (let t of i) {
				let r = t.startsWith("!"), i = (r ? t.slice(1) : t).trim().toLowerCase();
				if (!i) return null;
				(r ? n : e).push(i);
			}
			e.length && (t.sources = e), n.length && (t.notSources = n);
		} else if (r === "class") {
			let e = [], n = [];
			for (let t of i) {
				let r = t.startsWith("!"), i = (r ? t.slice(1) : t).trim().toLowerCase();
				if (!i) return null;
				(r ? n : e).push(i);
			}
			e.length && (t.classes = e), n.length && (t.notClasses = n);
		} else return null;
	}
	return t;
}
function $(e, t) {
	if (t.levels && !t.levels.has(Number(e.level))) return !1;
	let n = String(e.source ?? "").toLowerCase();
	if (t.sources && !t.sources.includes(n) || t.notSources && t.notSources.includes(n)) return !1;
	if (t.classes || t.notClasses) {
		let n = (e.classes ?? []).map((e) => String(e).toLowerCase());
		if (!n.length || t.classes && !t.classes.some((e) => n.includes(e)) || t.notClasses && t.notClasses.some((e) => n.includes(e))) return !1;
	}
	return !0;
}
function Fe(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = n.grants ?? [], a = (e) => !(!e?.sub || n.classIdentifier && e.cls && e.cls !== n.classIdentifier), o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set();
	for (let e of i) if (a(e)) for (let t of e.items ?? []) {
		let r = String(t);
		s.add(r), n.subclassIdentifier && e.sub && e.sub !== n.subclassIdentifier || o.add(r);
	}
	let c = /* @__PURE__ */ new Set(), l = n.fixed ?? /* @__PURE__ */ new Set(), u = [];
	for (let t of e ?? []) {
		if (!t || t.isExpanded) continue;
		let e = t.requiredLevel ?? t.requiredCasterLevel;
		if (e != null && Number(e) > n.level || t.type !== "choose") continue;
		let r = Pe(String(t.filterExpression ?? ""));
		r && u.push(r);
	}
	if (!u.length) return r;
	let d = (t ?? []).filter((e) => e && e.key && !l.has(e.key)).map((e, t) => ({
		c: e,
		i: t,
		rank: o.has(e.id) ? 0 : s.has(e.id) ? 1 : 2
	})).sort((e, t) => e.rank - t.rank || e.i - t.i);
	for (let e of u) {
		let t = d.find(({ c: t }) => !!t.key && !c.has(t.id) && !r.has(t.key) && $(t, e));
		t && (c.add(t.c.id), r.add(t.c.key));
	}
	return r;
}
function Ie(e, t) {
	let n = Math.trunc(t) - 1;
	if (n < 0 || !Array.isArray(e)) return null;
	for (let t of e) if (Array.isArray(t) && Number(t[n] ?? 0) > 0) return t.map((e) => Math.max(0, Math.trunc(Number(e) || 0)));
	return null;
}
function Le(e, t, n) {
	let r = Math.trunc(t), i = Ie(n, r), a = [];
	for (let t of e) {
		if (t.pact || t.level == null || t.level < 1 || t.level > r || t.max > 0) continue;
		let e = Math.max(0, Math.trunc(t.defaultMax)), n = e > 0 ? e : Math.max(0, Math.trunc(Number(i?.[t.level - 1] ?? 0)));
		n <= 0 || a.push({
			key: t.key,
			change: {
				override: n === e ? null : n,
				value: n
			}
		});
	}
	return a;
}
function Re(e, t, n) {
	let r = Math.min(20, Math.max(1, Math.trunc(t))), i = Array.isArray(n) ? n[r - 1] ?? [] : [], a = [];
	for (let t of e) {
		if (t.pact || t.level == null || t.level < 1 || t.level > 9) continue;
		let e = Math.max(0, Math.trunc(t.defaultMax)), n = Math.max(0, Math.trunc(Number(i[t.level - 1] ?? 0))), r = n === e ? null : n, o = Q(t.max, t.value, n);
		(r !== t.override || o !== t.value) && a.push({
			key: t.key,
			change: {
				override: r,
				value: o
			}
		});
	}
	return a;
}
function ze(e, t, n) {
	let r = e != null && Number.isFinite(Number(e)) && Number(e) > 0;
	return t ? r ? null : n : r ? 0 : null;
}
function Be(e, t, n) {
	let r = n ?? t ?? 0, i = Math.max(0, Math.trunc(Number.isFinite(e) ? e : 0)), a = Math.max(0, Math.trunc(r));
	return {
		count: i,
		max: a,
		default: t == null ? null : Math.max(0, Math.trunc(t)),
		manual: n,
		over: Math.max(0, i - a)
	};
}
// src/ui/styles/palette.css?inline
var Ve = ":host{--surface:#fff9f0;--bg:#fff9f0;--bg-side:#f4ecdd;--bg-sunk:#faf5ec;--bg-hover:#e9ddcb;--line:#ded3c2;--text:#39291a;--text2:#73634e;--text3:#857c6e;--line-ctrl:#ded3c2;--side:#30342e;--side-ink:#f8f2e7;--side-ink2:#d0c9bb;--side-hover:#4a5045;--side-active:#8a3529;--side-line:#555a4d;--head-bg:#30342e;--head-ink:#f8f2e7;--head-ink2:#d0c9bb;--head-line:#555a4d;--head-hover:#4a5045;--primary:#8a3529;--primary-hover:#a44736;--primary-pressed:#6d291f;--primary-text:#8a3529;--primary-tint:#ede3d3;--primary-tint-line:#ded3c2;--hero-bg:#30342e;--hero-ink:#f8f2e7;--hero-ink2:#d0c9bb;--danger-text:#a33b2b;--danger-bg:#f4ecdd;--danger-line:#a33b2b;--success-text:#4f8050;--success-bg:#f4ecdd;--warn-text:#73634e;--warn-bg:#ede3d3;--accent:#b89a54;--accent-text:#b89a54;--on-accent:#39291a;--focus:#b89a54;--on-primary:#fff;--disabled-bg:#faf5ec;--disabled-text:#857c6e}@media (prefers-color-scheme:dark){:host{--surface:#3b332b;--bg:#302a24;--bg-side:#26221e;--bg-sunk:#26221e;--bg-hover:#493e34;--line:#5b4d40;--text:#f2e1ca;--text2:#dbb594;--line-ctrl:#ad7f58;--side:#26221e;--side-ink:#f2e1ca;--side-ink2:#dbb594;--side-hover:#302a24;--side-active:#3b332b;--side-line:#3b332b;--primary:#d13415;--primary-hover:#d73c1d;--primary-pressed:#b43118;--primary-text:#f67c60;--primary-tint:#302a24;--primary-tint-line:#73614e;--hero-bg:#1c1917;--hero-ink:#f2e1ca;--hero-ink2:#dbb594;--head-bg:#3b332b;--head-ink:#f2e1ca;--head-ink2:#dbb594;--head-line:#5b4d40;--head-hover:#493e34;--danger-text:#ec5d5e;--danger-bg:#26221e;--danger-line:#e5484d;--success-text:#5fbf71;--success-bg:#26221e;--warn-text:#edc055;--warn-bg:#26221e;--text3:#ad7f58;--accent:#e9c162;--accent-text:#dbb594;--on-accent:#4f3422;--on-primary:#fff;--disabled-bg:#26221e;--disabled-text:#ad7f58;--focus:#f67c60}}", He = ":host{all:initial;pointer-events:inherit;--font-sans:\"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans SC\", \"Source Han Sans SC\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", system-ui, sans-serif;--font-serif:\"Noto Serif SC\", \"Source Han Serif SC\", \"Songti SC\", \"STSong\", \"SimSun\", Georgia, serif;--fs-xs:12px;--fs-sm:13px;--fs-md:14px;--fs-lg:16px;--fs-xl:18px;--fs-2xl:22px;--fs-3xl:28px;--lh-body:1.6;--lh-tight:1.3;--lh-ui:1.4;--fw-regular:400;--fw-medium:500;--fw-semibold:600;--fw-bold:700;--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-5:20px;--sp-6:24px;--sp-8:32px;--sp-10:40px;--r-xs:4px;--r-sm:6px;--r-md:8px;--r-lg:12px;--r-pill:999px;--hit:36px;--hit-touch:44px;--icon-sm:16px;--icon-md:18px;--icon-lg:24px;--border:1px;--border-strong:1.5px;--side-w:200px;--head-h:48px;--window-w:960px;--window-h:640px;--shadow-rgb:60 46 28;--shadow-1:0 1px 2px rgb(var(--shadow-rgb) / 10%), 0 0 0 1px rgb(var(--shadow-rgb) / 3%);--shadow-2:0 4px 14px rgb(var(--shadow-rgb) / 16%), 0 1px 3px rgb(var(--shadow-rgb) / 10%);--shadow-3:0 14px 40px rgb(var(--shadow-rgb) / 26%), 0 2px 6px rgb(var(--shadow-rgb) / 12%);--dur-press:80ms;--dur-fast:.14s;--dur-base:.2s;--dur-slow:.28s;--dur-spin:.9s;--dur-ring:.42s;--ease-out:cubic-bezier(.2, .8, .2, 1);--ease-in:cubic-bezier(.4, 0, 1, 1);--ease-std:cubic-bezier(.4, 0, .2, 1);--z-window:10;--z-modal:20;--z-pop:30;--z-toast:60;--secret-bg:#fcefb4;font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-body);color:var(--text);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}@media (prefers-color-scheme:dark){:host{--shadow-rgb:0 0 0;--secret-bg:#4a3f1c}}";
export { c as $, oe as A, b as B, xe as C, ve as D, me as E, y as F, ie as G, ne as H, v as I, f as J, m as K, _ as L, se as M, ae as N, T as O, x as P, o as Q, g as R, L as S, D as T, re as U, ee as V, te as W, d as X, u as Y, s as Z, Y as _, Me as a, Se as b, ke as c, Oe as d, a as et, Ae as f, X as g, J as h, Fe as i, ce as j, w as k, Re as l, Be as m, Ve as n, i as nt, Ee as o, je as p, h as q, ze as r, De as s, He as t, r as tt, Le as u, Z as v, I as w, Ce as x, we as y, S as z };
