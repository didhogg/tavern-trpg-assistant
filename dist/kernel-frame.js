import { b as e } from "./data-OTiWca5F.js";
import { a as t, o as n, t as r } from "./protocol-C5I08McI.js";
import { B as i, C as a, D as o, E as s, F as c, G as l, H as u, I as d, J as f, K as p, L as m, N as h, O as g, P as _, R as v, T as y, U as b, V as x, X as S, Y as C, Z as w, a as ee, et as te, i as ne, j as T, k as re, m as ie, n as ae, nt as E, o as oe, t as se, tt as ce, x as le, y as ue, z as D } from "./tokens-DH8ZUMp5.js";
import { t as de } from "./item-property-template-BEwQai-W.js";
// src/rules/kernel/frame/request.ts
var fe = new URLSearchParams(location.search).get("frame") ?? "", pe = 1, me = /* @__PURE__ */ new Map();
function he(e) {
	return new Promise((t, n) => {
		let i = 1e6 + pe++;
		me.set(i, {
			resolve: t,
			reject: n
		}), parent.postMessage({
			channel: r,
			type: "request",
			frame: fe,
			id: i,
			...e
		}, location.origin);
	});
}
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "response" || !me.has(t.id)) return;
	let n = me.get(t.id);
	me.delete(t.id), t.ok ? n.resolve(t.value) : n.reject(Error(t.error));
});
// src/rules/kernel/packages.ts
var ge = [
	"esmodules",
	"scripts",
	"styles"
];
function _e(e, t) {
	let n = `${t}s/${e.id}/`, r = (e) => /^(?:[a-z]+:)?\/\//i.test(e) || e.startsWith(n) ? e : n + e.replace(/^\.?\//, ""), i = structuredClone(e);
	for (let e of ge) {
		let t = i[e];
		Array.isArray(t) && (i[e] = t.map((e) => typeof e == "string" ? r(e) : {
			...e,
			src: r(String(e.src))
		}));
	}
	return Array.isArray(i.languages) && (i.languages = i.languages.map((e) => ({
		...e,
		path: r(e.path)
	}))), i;
}
// src/rules/kernel/frame/world.ts
function ve(e) {
	let { CONST: t, CONFIG: n, foundry: r } = globalThis, i = _e(e.system, "system"), a = e.modules.map((e) => ({
		..._e(e, "module"),
		active: !0
	})), o = `${e.release.generation}.${e.release.build}`, s = {
		coreVersion: o,
		systemId: i.id,
		systemVersion: i.version
	}, c = 0, l = Object.entries({
		...e.settings,
		"core.moduleConfiguration": Object.fromEntries(a.map((e) => [e.id, !0]))
	}).map(([e, t]) => ({
		_id: `kernelSetting${String(++c).padStart(3, "0")}`,
		key: e,
		value: JSON.stringify(t),
		_stats: s
	})), u = Object.fromEntries(t.ALL_DOCUMENT_TYPES.map((e) => {
		let r = /* @__PURE__ */ new Set([
			"base",
			...n[e]?.documentClass?.metadata?.coreTypes ?? [],
			...Object.keys(n[e]?.dataModels ?? {}),
			...Object.keys(n[e]?.typeLabels ?? {}),
			...Object.keys(i.documentTypes?.[e] ?? {}),
			...e === "Folder" ? t.FOLDER_DOCUMENT_TYPES : []
		]);
		return [e, Object.fromEntries([...r].map((e) => [e, {}]))];
	})), d = [...new r.packages.System(i).packs].map((e) => ({
		...e,
		id: `${i.id}.${e.name}`,
		packageType: "system",
		packageName: i.id,
		system: i.id,
		index: [],
		folders: []
	})), f = e.documents;
	return {
		userId: e.userId,
		release: e.release,
		system: i,
		modules: a,
		model: u,
		packs: d,
		settings: l,
		world: {
			id: e.world.id,
			title: e.world.title,
			languages: e.world.languages ?? [],
			system: i.id,
			coreVersion: o,
			systemVersion: i.version,
			flags: { [i.id]: { version: i.version } }
		},
		options: { language: e.language },
		users: [{
			_id: e.userId,
			name: "GM",
			role: t.USER_ROLES.GAMEMASTER
		}],
		actors: f.actors ?? [],
		items: f.items ?? [],
		folders: f.folders ?? [],
		scenes: f.scenes ?? [],
		combats: f.combats ?? [],
		journal: f.journal ?? [],
		macros: f.macros ?? [],
		tables: f.tables ?? [],
		playlists: [],
		cards: [],
		messages: []
	};
}
// src/rules/kernel/frame/server.ts
function ye(e, t) {
	let n = {};
	for (let r of t) {
		let t = r.split(".");
		if (t.some((e) => [
			"__proto__",
			"constructor",
			"prototype"
		].includes(e))) throw Error("Unsafe index path");
		let i = t.reduce((e, t) => e?.[t], e);
		if (i === void 0) continue;
		let a = n, o = t.pop();
		for (let e of t) a = a[e] ??= {};
		a[o] = typeof i == "object" && i ? structuredClone(i) : i;
	}
	return n;
}
var be = 0;
async function xe(e = 2e3) {
	let t = Date.now() + e, n = 0;
	for (; n < 2 && Date.now() < t;) await new Promise((e) => setTimeout(e, 0)), n = be === 0 ? n + 1 : 0;
}
function Se(e, t) {
	let n = globalThis, r = [], i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = 0, l = (e) => {
		c = Math.max(c, e);
	}, u = e.emit.bind(e), d = async (e) => {
		let n = a.get(e);
		if (n) return n;
		let r = o.get(e);
		return r || (r = t.readPack(e), o.set(e, r), r.catch(() => {
			o.delete(e);
		})), r;
	};
	async function f(e) {
		let t = e.operation, n = t.pack ?? null;
		if (e.action === "get") {
			if (!n) return [];
			let e = t.query ?? {};
			if (Object.keys(e).some((e) => e !== "_id")) throw Error(`Unsupported pack query: ${JSON.stringify(e)}`);
			let r = await d(n), i = e._id ? r.filter((t) => t._id === e._id) : r;
			if (!t.index) return structuredClone(i);
			if (!Array.isArray(t.indexFields)) throw Error("Official index request has no fields");
			return i.map((e) => ye(e, t.indexFields));
		}
		if (n && !a.has(n)) throw Error(`Original pack is read-only: ${n}`);
		let i = t.parentUuid ?? null, o = n ? a.get(n) : s.get(e.type) ?? s.set(e.type, []).get(e.type);
		if (l(S(t.data ?? t.updates)), e.action === "create") {
			let a = t.data.map((e) => {
				let n = structuredClone(e);
				return t.keepId && n._id || (n._id = C(++c)), n;
			});
			i || o.push(...a);
			for (let t of a) r.push({
				action: "create",
				type: e.type,
				pack: n,
				parentUuid: i,
				data: t
			});
			return a;
		}
		if (e.action === "update") {
			for (let a of t.updates) r.push({
				action: "update",
				type: e.type,
				pack: n,
				parentUuid: i,
				data: structuredClone(a)
			});
			return t.updates;
		}
		if (e.action === "delete") {
			for (let a of t.ids) r.push({
				action: "delete",
				type: e.type,
				pack: n,
				parentUuid: i,
				data: { _id: a }
			});
			return t.ids;
		}
		throw Error(`Unsupported document operation: ${e.action}`);
	}
	return e.emit = function(e, ...r) {
		let o = JSON.parse(JSON.stringify(r.filter((e) => typeof e != "function")));
		i.push({
			event: e,
			args: o
		});
		let s = typeof r.at(-1) == "function" ? r.at(-1) : null, c = (e, t) => {
			be++, e.then((e) => s(t(e)), (e) => s({ error: { message: e.message } })).finally(() => {
				be--;
			});
		};
		if (e === "template") return c(t.readText(r[0]), (e) => ({ html: e }));
		if (e === "time") return s({
			serverTime: Date.now(),
			worldTime: t.worldTime
		});
		if (e === "modifyDocument") {
			let e = o[0];
			return c(f(e), (n) => ({
				...e,
				userId: t.userId,
				result: n
			}));
		}
		if (e === "modifyDocumentBatch") {
			let e = o[0];
			return c(Promise.all(e.map(async (e) => ({
				...e,
				userId: t.userId,
				result: await f(e)
			}))), (e) => ({ results: e }));
		}
		if (e === "manageCompendium") {
			let e = o[0];
			if (e.action !== "create") return s({ error: { message: `Unsupported compendium operation: ${e.action}` } });
			let t = [...new n.foundry.packages.World({
				...n.game.world.toObject(),
				packs: [e.data]
			}).packs][0], r = `${e.data.package}.${t.name}`;
			return a.set(r, []), s({
				request: e,
				result: {
					...t,
					id: r,
					packageType: "world",
					packageName: n.game.world.id,
					system: n.game.system.id,
					index: [],
					folders: []
				}
			});
		}
		return s ? s({ error: { message: `Unsupported server request: ${e}` } }) : u(e, ...r);
	}, {
		changes: r,
		calls: i,
		reserve: l
	};
}
// src/rules/kernel/frame/random.ts
var Ce = null, we = null, Te = !1;
async function Ee(e) {
	Te = !0;
	try {
		return await e();
	} finally {
		Te = !1;
	}
}
async function De(e) {
	let t = Te;
	try {
		return await e();
	} finally {
		Te = t;
	}
}
function Oe(e, t) {
	return we ? we(e, t) : t();
}
function ke(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return t >>> 0;
}
function Ae(e) {
	Ce = e.crypto.getRandomValues.bind(e.crypto);
	let t = 0, n = () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), (e ^ e >>> 14) >>> 0;
	};
	return Object.defineProperty(e.crypto, "getRandomValues", {
		value: (e) => {
			if (!e) return e;
			if (Te && Ce) return Ce(e);
			let t = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
			for (let e = 0; e < t.length; e += 4) {
				let r = n();
				for (let n = 0; n < 4 && e + n < t.length; n++) t[e + n] = r >>> 8 * n & 255;
			}
			return e;
		},
		configurable: !0,
		writable: !0
	}), we = async (e, n) => {
		let r = t, i = Te;
		t = ke(e), Te = !1;
		try {
			return await n();
		} finally {
			t = r, Te = i;
		}
	}, (e) => {
		t = ke(e), Te = !1;
	};
}
function je() {
	let e = /* @__PURE__ */ new Uint32Array(4);
	return Ce ? Ce(e) : crypto.getRandomValues(e), Array.from(e, (e) => e.toString(16).padStart(8, "0")).join("");
}
// src/rules/kernel/frame/seed.ts
var Me = Ae(globalThis);
function Ne() {
	return je();
}
function Pe(e) {
	Me(e);
}
function Fe(e, t) {
	let n = t;
	return `entry:${e}:${String(n?.source ?? "")}:${String(n?.name ?? "")}:${Ie(JSON.stringify(t))}`;
}
function Ie(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
// src/rules/kernel/frame/writings.ts
var Le = [
	{
		id: "midi-qol",
		test: (e) => e.startsWith("flags.midi-qol."),
		reason: "只有 midi-qol 认识的写法（驾驶员定不用 midi-qol）"
	},
	{
		id: "dae",
		test: (e) => e.startsWith("flags.dae."),
		reason: "只有 DAE 认识的写法（不用 DAE）"
	},
	{
		id: "macro",
		test: (e) => e.startsWith("macro."),
		reason: "宏写法：不执行任何 JS（蓝图决定 6）"
	}
], Re = {
	rule: "no-target",
	reason: "目标路径既没有数据字段，人物身上也没有这个属性；原代码写进去也没有规则读取"
}, ze = globalThis, Be = /* @__PURE__ */ new WeakMap(), Ve = !1, He = (e) => e?.documentName === "Actor";
function Ue(e, t, n) {
	let r = String(t.effect?.uuid ?? ""), i = String(t.key ?? ""), a = Be.get(e);
	a || Be.set(e, a = /* @__PURE__ */ new Map()), a.has(`${r}|${i}`) || a.set(`${r}|${i}`, {
		actor: e.id,
		effect: r,
		key: i,
		value: t.value,
		rule: n.rule,
		reason: n.reason,
		affects: i
	});
}
function We() {
	if (Ve) return;
	let e = ze.CONFIG?.ActiveEffect?.documentClass, t = ze.CONFIG?.Actor?.documentClass;
	if (!e || !t) return;
	Ve = !0;
	let n = t.prototype.applyActiveEffects;
	t.prototype.applyActiveEffects = function(e, ...t) {
		return (e === "initial" || e === void 0) && Be.set(this, /* @__PURE__ */ new Map()), n.call(this, e, ...t);
	};
	let r = e.applyChange;
	e.applyChange = function(e, t, ...n) {
		let i = He(e) && t?.effect ? Le.find((e) => e.test(String(t.key ?? ""))) : void 0;
		return i && Ue(e, t, {
			rule: i.id,
			reason: i.reason
		}), r.call(this, e, t, ...n);
	};
	let i = e._applyChangeUnguided;
	e._applyChangeUnguided = function(e, t, ...n) {
		return He(e) && t?.effect && ze.foundry.utils.getProperty(e, t.key) === void 0 && !Le.some((e) => e.test(String(t.key ?? ""))) && Ue(e, t, Re), i.call(this, e, t, ...n);
	};
}
function Ge(e) {
	return We(), Be.has(e) || e.reset(), [...Be.get(e)?.values() ?? []];
}
// src/rules/kernel/frame/commands-items.ts
var Ke = globalThis;
function qe(e) {
	return !e || e.max === void 0 || e.max === null || e.max === "" ? null : {
		value: e.value ?? null,
		max: e.max ?? null,
		spent: e.spent ?? null
	};
}
function Je(e) {
	return {
		id: e.id,
		name: e.name,
		type: e.type,
		equipped: "equipped" in e.system ? e.system.equipped : null,
		attuned: "attuned" in e.system ? e.system.attuned : null,
		attunement: e.system.attunement ?? null,
		uses: qe(e.system.uses),
		activities: e.system.activities ? [...e.system.activities].map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			uses: qe(e.uses)
		})) : []
	};
}
function Ye(e) {
	let t = e.system.attributes?.ac, n = e.system.attributes?.attunement;
	return {
		ac: t ? {
			value: t.value ?? null,
			calc: t.calc ?? null,
			formula: t.formula ?? null
		} : null,
		attunement: n ? {
			value: n.value ?? null,
			max: n.max ?? null
		} : null
	};
}
function Xe(e) {
	return e.map((e) => ({
		formula: e.formula ?? null,
		total: e.total ?? null,
		dice: e.dice?.map((e) => ({
			faces: e.faces,
			results: e.results?.map((e) => e.result)
		})) ?? []
	}));
}
function Ze(e, t) {
	let n = (e, n) => t(e).items.get(n, { strict: !0 });
	return {
		equip: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.equipped": !!a }), {
				item: Je(o),
				actor: Ye(e)
			};
		}, [r]),
		attune: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.attuned": !!a }), {
				item: Je(o),
				actor: Ye(e)
			};
		}, [r]),
		useItem: (t, r, i = [], a = null) => {
			let o = [], s = Ke.ui?.notifications, c = s?.error;
			return s && c && (s.error = function(e, ...t) {
				return o.push(String(e)), c.call(this, e, ...t);
			}), e(i, async () => {
				let e = n(t, r), i, s = null;
				if (a) {
					if (s = e.system.activities?.get(a), !s) throw Error(`Item has no activity: ${a}`);
					i = await s.use({}, { configure: !1 }, { create: !1 });
				} else i = await e.use({}, { configure: !1 }, { create: !1 });
				return {
					item: Je(e),
					activity: s ? {
						id: s.id,
						name: s.name,
						type: s.type
					} : null,
					effects: (i?.effects ?? []).map((e) => ({
						id: e.id,
						name: e.name,
						uuid: e.uuid
					})),
					message: i?.message ? {
						title: i.message.title ?? null,
						type: i.message.type ?? null
					} : null,
					notifications: o
				};
			}, [t]).then((e) => e.status === "complete" && e.result?.notifications?.length && !e.result.message && !e.result.effects?.length ? {
				...e,
				status: "missing",
				missing: { reason: e.result.notifications }
			} : e).finally(() => {
				s && c && (s.error = c);
			});
		},
		recover: (n, r, i = []) => e(i, async () => {
			let e = t(n), i = [];
			for (let t of e.items) {
				if (t.isHidden || typeof t.system.recoverUses != "function") continue;
				let n = await t.system.recoverUses(/* @__PURE__ */ new Map([[r, 1]]));
				n && (n.destroy ? (await e.deleteEmbeddedDocuments("Item", [t.id]), i.push({
					id: t.id,
					name: t.name,
					destroy: !0
				})) : Ke.foundry.utils.isEmpty(n.updates) || (await t.update(n.updates), i.push({
					id: t.id,
					name: t.name,
					updates: n.updates,
					rolls: Xe(n.rolls ?? [])
				})));
			}
			return {
				period: r,
				items: i,
				actor: Ye(e)
			};
		}, [n]),
		filterItems: (n, r) => e([], async () => {
			let e = t(n).sheet;
			if (!e?._filterChildren) throw Error(`人物 ${n} 没有官方人物表单实例`);
			return { ids: e._filterChildren("items", new Set(r)).map((e) => e.id) };
		}),
		splitStack: (r, i, a) => e([], async () => (await n(r, i).system.split(a), { actor: Ye(t(r)) }), [r]),
		createScroll: (r, i, a) => e([], async () => {
			let e = t(r), o = await Ke.CONFIG.Item.documentClass.createScrollFromSpell(n(r, i), {}, { dialog: !1 });
			if (!o) throw Error("官方没有生成卷轴");
			let s = o.toObject ? o.toObject() : o;
			return a && (s.name = a, s.flags = {
				...s.flags ?? {},
				"tavern-trpg": {
					...s.flags?.["tavern-trpg"] ?? {},
					named: !0
				}
			}), s.flags?.plutonium?.hash && (s.flags.plutonium.isStandardDragDrop = !0), {
				created: (await e.createEmbeddedDocuments("Item", [s])).map((e) => e.id),
				actor: Ye(e)
			};
		}, [r]),
		duplicateItem: (r, i, a) => e([], async () => {
			let e = await n(r, i).clone({
				name: a,
				"flags.tavern-trpg.named": !0,
				"flags.plutonium.isStandardDragDrop": !0
			}, { save: !0 });
			if (!e) throw Error("没能复制这件物品");
			return {
				created: e?.id ?? null,
				actor: Ye(t(r))
			};
		}, [r])
	};
}
// src/rules/kernel/frame/system-text.ts
var Qe = globalThis, $e = null, et = /* @__PURE__ */ new Map(), tt = (e) => e.trim().toLowerCase();
function nt() {
	let e = Qe.game.i18n;
	if ($e === e) return;
	$e = e, et.clear();
	let t = (e, n = []) => {
		for (let [r, i] of Object.entries(e ?? {})) {
			let e = [...n, r];
			if (typeof i == "string") {
				let t = tt(i);
				et.set(t, [...et.get(t) ?? [], e.join(".")]);
			} else i && typeof i == "object" && t(i, e);
		}
	};
	t(e.translations), t(e._fallback);
}
function O(e, t) {
	nt();
	let n = Qe.game.i18n, r = (t ? [t] : [...new Set(et.get(tt(e)) ?? [])]).filter((e) => n.has(e)), i = new Set(r.map((e) => n.localize(e)));
	if (r.length && i.size === 1) return {
		$t: "system",
		key: r[0],
		text: e
	};
	let a = e.split("、");
	return a.length > 1 ? D(a.map((e) => O(e)), "、") : c(e, null);
}
function rt(e) {
	return {
		$t: "system",
		key: `TRPGAssistant.UpstreamText.${n(tt(e)).slice(0, 24)}`,
		text: e
	};
}
function k(e) {
	let t = Qe.game.i18n;
	return t.has(e) ? {
		$t: "system",
		key: e,
		text: t.localize(e)
	} : null;
}
function it(e, t) {
	return e.reduceRight((e, n) => ({
		$t: "system",
		key: n,
		text: t,
		...e ? { fallback: e } : {}
	}), null);
}
var at = "TRPGAssistant.UpstreamSource.", ot = null, st = [];
function ct() {
	let e = Qe.game.i18n;
	if (ot === e) return st;
	ot = e;
	let t = Qe.foundry?.utils?.flattenObject?.(e.translations ?? {}) ?? {};
	return st = Object.entries(t).filter(([e, t]) => e.startsWith(at) && typeof t == "string" && t.includes("{}")).map(([e, t]) => ({
		key: `TRPGAssistant.UpstreamText.${e.slice(29)}`,
		pattern: RegExp(`^${String(t).trim().split("{}").map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "i")
	})), st;
}
function lt(e) {
	let t = e.trim(), n = rt(t);
	if (Qe.game.i18n.has(n.key)) return n;
	for (let e of ct()) {
		let n = e.pattern.exec(t);
		if (n && Qe.game.i18n.has(e.key)) return {
			$t: "system",
			key: e.key,
			text: t,
			args: n.slice(1).map((e) => _(e))
		};
	}
	return O(t);
}
var A = (e) => typeof e == "string" && e.trim() ? lt(e) : null, ut = globalThis, dt = (e) => e ? ut.game.i18n.localize(e) : null, ft = (e) => {
	let t = [...new Set(e.filter((e) => !!e))];
	return t.length ? t.join("、") : null;
};
function pt(e) {
	let t = ut.CONFIG?.DND5E?.[e] ?? {}, n = (e) => dt(typeof e == "string" ? e : e?.label) ?? "";
	return Object.fromEntries(Object.entries(t).map(([e, t]) => [e, n(t) || e]));
}
function mt(e) {
	return dt(e ? ut.CONFIG?.DND5E?.traits?.[e]?.labels?.title : void 0);
}
function ht(e) {
	return e && e !== "default" ? dt(ut.CONFIG?.DND5E?.traitModes?.[e]?.label) : null;
}
function gt(e) {
	let t = ut.dnd5e?.documents?.Trait;
	if (!e?.length || !t) return null;
	let n = e.join(".");
	return Object.keys(ut.CONFIG?.DND5E?.traits ?? {}).find((e) => t.actorKeyPath(e) === n) ?? null;
}
function _t(e) {
	let t = gt(e);
	if (t) return mt(t);
	let n = e?.at(-1), r = gt(e?.slice(0, -1));
	return r && n && ut.CONFIG.DND5E.traits[r][n] === !0 ? ht(n) : null;
}
function vt(e) {
	return ft([...new Set([...e].map((e) => String(e).split(":")[0]).filter(Boolean))].map(mt));
}
function yt(e, t = [], n = []) {
	let r = e._subComps?.[0]?._getAllPossibleProps?.() ?? [];
	return _t(e._propPathActorExistingProficiencies) || ht(e._prop) || ft(r.map((n) => _t(t.find((t) => t !== e && t._prop === n)?._propPathActorExistingProficiencies))) || vt(n);
}
function bt(e) {
	let t = e.configuration ?? {};
	return ht(t.mode) || (t.type ? mt(t.type) : vt([...t.grants ?? [], ...[...t.choices ?? []].flatMap((e) => [...e?.pool ?? []])]));
}
// src/rules/kernel/frame/asi.ts
var xt = globalThis;
function St(e) {
	let t = e.configuration ?? {}, n = Number(t.points) || 0;
	return {
		points: n,
		cap: Number(t.cap) || n,
		fixed: Object.fromEntries(Object.entries(t.fixed ?? {}).filter(([, e]) => e)),
		locked: /* @__PURE__ */ new Set([...t.locked ?? []])
	};
}
function Ct(e, t) {
	let n = St(e), r = {}, i = 0;
	for (let [e, a] of Object.entries(t ?? {})) if (a) {
		if (!Number.isInteger(a) || a < 0 || a > n.cap || n.locked.has(e) || !(e in (xt.CONFIG?.DND5E?.abilities ?? {}))) return null;
		r[e] = a, i += a;
	}
	return i <= n.points ? r : null;
}
function wt(e, t) {
	let n = St(e);
	if (!n.points) return null;
	let r = Ct(e, t?.chosen) ?? {}, i = n.points - Object.values(r).reduce((e, t) => e + t, 0), a = pt("abilities");
	return {
		kind: "asi",
		points: n.points,
		cap: n.cap,
		left: i,
		rows: Object.keys(a).map((e) => {
			let t = r[e] ?? 0;
			return {
				key: e,
				label: O(a[e]),
				fixed: n.fixed[e] ?? 0,
				chosen: t,
				canAdd: !n.locked.has(e) && i > 0 && t < n.cap,
				canRemove: t > 0
			};
		})
	};
}
function Tt(e, t) {
	if (t.assignments && !t.chosen) return {
		type: "asi",
		assignments: t.assignments
	};
	let n = Ct(e, t.chosen);
	if (!n) return null;
	let r = { ...St(e).fixed };
	for (let [e, t] of Object.entries(n)) r[e] = (r[e] ?? 0) + t;
	return {
		type: "asi",
		assignments: r
	};
}
// src/rules/kernel/frame/actor-state.ts
async function Et(e, t, n) {
	let r = await o(e, t);
	if (r.problems.length) return {
		view: null,
		choices: {},
		problems: r.problems
	};
	let i = e.toObject();
	return await Dt(e, n), {
		view: i,
		choices: r.choices,
		problems: []
	};
}
async function Dt(t, n) {
	if (n) {
		n.actor && Object.keys(n.actor).length && await t.update(n.actor);
		for (let [r, i] of Object.entries(n.items ?? {})) {
			let n = e([...t.items], r);
			if (!n) throw Error(`状态差别指向的物品在重建结果里不存在：${r}`);
			await n.update(i);
		}
		for (let e of n.itemAdded ?? []) t.items.get(e._id) || await t.createEmbeddedDocuments("Item", [e], { keepId: !0 });
		for (let r of n.itemRemoved ?? []) {
			let n = e([...t.items], r);
			n?._id && await t.deleteEmbeddedDocuments("Item", [n._id]);
		}
		for (let [e, r] of Object.entries(n.effects ?? {})) {
			let n = t.effects.get(e);
			if (!n) throw Error(`状态差别指向的效果在重建结果里不存在：${e}`);
			await n.update(r);
		}
		for (let e of n.effectAdded ?? []) t.effects.get(e._id) || await t.createEmbeddedDocuments("ActiveEffect", [e], { keepId: !0 });
		for (let e of n.effectRemoved ?? []) await t.deleteEmbeddedDocuments("ActiveEffect", [e]);
	}
}
// src/rules/kernel/frame/plutonium-build.ts
var Ot = "13b1a03b99eab99f4b078e11075c7092c175a365d076d5319914f376c583e245", kt = /* @__PURE__ */ "Charactermancer_FeatureOptionsSelect.Charactermancer_AdditionalFeatsSelect.StatGenUtilAdditionalFeats.DataPrimerFauxFeatureClassSubclassFeat.DataPrimerFauxFeatureClassSubclassOptionalfeature.UtilDataConverter.Config.Charactermancer_AvailableProficiencyManager.CharactermancerFeatureSubCompManagerProficiencyOtherBase.Charactermancer_ItemMasteries_Util.Charactermancer_Class_Util.Charactermancer_OtherProficiencySelect.Charactermancer_ExpertiseSelect.Charactermancer_ImmResVulnSelect.UtilAdvancementsEntry.UtilAdvancements.ComponentUiUtil.veE.EQUIPMENT_TYPE_EXPANDERS.UtilEntityItem.UtilApplications.InputUiUtil.EquipmentApp.ActorAbilityScoreIncrease.UtilEntityBackgroundFeature.UtilsEntityBackground.CompendiumCacheUtil.CompendiumCache.VET_SIZE_TO_ABV.DataConverterRace.SheetLevelUpButtonManager.DataPrimer.Charactermancer_Class_ProficiencyImportModeSelect.ConfigConsts.UtilDocumentItem.Charactermancer_Spell_Modal.Charactermancer_Spell_Util.Charactermancer_AdditionalSpellsUtil.DataConverter.Vetools.UtilsFoundryItem.ImporterMap.ImporterAdventure.ImporterBook.ImportListAdventureBook.CorpusMapImageExtractorFvtt.ImportOpts.NoteImageCreator".split("."), j = null;
async function At(e) {
	if (!e.pathname.endsWith("/modules/plutonium/js/Bundle.js")) {
		await import(
			/* @vite-ignore */
			e.href
);
		return;
	}
	let t = await fetch(e);
	if (!t.ok) throw Error(`读取 Plutonium 失败：${t.status}`);
	let r = await t.text(), i = new URL(t.url || e.href);
	if (n(r) !== Ot) {
		await import(
			/* @vite-ignore */
			i.href
);
		return;
	}
	j = (await jt(r, e, `\nexport const buildAdapter = { ${kt.join(", ")} };\n`)).buildAdapter;
	let a = j?.CompendiumCacheUtil;
	a && (a._CACHE_DURATION_SECS = Infinity);
}
async function jt(e, t, n = "") {
	let r = e.replace("import('../lib/ace.js')", `import(${JSON.stringify(new URL("../lib/ace.js", t).href)})`), i = URL.createObjectURL(new Blob([
		r,
		n,
		`\n//# sourceURL=${t.href}\n`
	], { type: "text/javascript" }));
	try {
		return await import(
			/* @vite-ignore */
			i
);
	} finally {
		URL.revokeObjectURL(i);
	}
}
// src/rules/kernel/frame/trait-origins.ts
var Mt = "tavern-trpg-assistant", Nt = "automaticTraitOrigins";
function Pt(e) {
	return e.flags?.[Mt]?.[Nt] ?? {};
}
function Ft(e) {
	let t = e.flags?.[Mt];
	t && Nt in t && (delete t[Nt], Object.keys(t).length || delete e.flags[Mt]);
}
var It = (e = []) => [...e].sort(), Lt = (e) => t({
	type: e.type,
	level: e.level ?? 0,
	restriction: e.classRestriction || null,
	name: e.name ?? "",
	hint: e.hint ?? "",
	mode: e.configuration?.mode ?? "default",
	grants: It(e.configuration?.grants),
	allowReplacements: !!e.configuration?.allowReplacements,
	choices: (e.configuration?.choices ?? []).map((e) => [e.count ?? 1, It(e.pool)])
});
async function Rt(e) {
	let n = j;
	if (!n) return e();
	let r = n.UtilAdvancementsEntry, i = n.UtilAdvancements, a = r.getGenericAdvancements, o = i.getAdvancementsObject, s = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new Map();
	r.getGenericAdvancements = function(e, ...n) {
		let r = new Proxy(this, { get(e, n, r) {
			let i = Reflect.get(e, n, r);
			return typeof i != "function" || typeof n != "string" || !n.startsWith("_getGenericAdvancements_") ? i : (n, ...r) => {
				let a = /* @__PURE__ */ new Map(), o = i.call(e, new Proxy(n, { get(e, t, n) {
					let r = Reflect.get(e, t, n);
					return typeof t == "string" && Array.isArray(r) && a.set(t, r), r;
				} }), ...r);
				if (a.size === 1 && o.some((e) => e.type === "Trait")) {
					let [[e, n]] = a, r = {
						field: e,
						input: t(n)
					};
					for (let e of o) e.type === "Trait" && s.set(e, r);
				}
				return o;
			};
		} });
		return a.call(r, e, ...n);
	}, i.getAdvancementsObject = function(...e) {
		let t = o.apply(this, e);
		for (let [e, n] of Object.entries(t)) {
			let t = s.get(n);
			t ? c.set(e, {
				origin: t,
				signature: Lt(n)
			}) : c.delete(e);
		}
		return t;
	};
	try {
		let t = await e(), n = Object.fromEntries(Object.entries(t.system?.advancement ?? {}).flatMap(([e, t]) => {
			let n = c.get(e);
			return n && n.signature === Lt(t) ? [[e, n.origin]] : [];
		}));
		return Ft(t), Object.keys(n).length && (t.flags ??= {}, t.flags[Mt] ??= {}, t.flags[Mt][Nt] = n), t;
	} finally {
		r.getGenericAdvancements = a, i.getAdvancementsObject = o;
	}
}
// src/rules/kernel/frame/importer.ts
var zt = globalThis, Bt = {
	skillsChosenFvtt: [],
	languagesChosenFvtt: [],
	armorProficienciesChosenFvtt: [],
	weaponProficienciesChosenFvtt: [],
	toolProficienciesChosenFvtt: []
};
function Vt() {
	let e = zt.foundry?.documents?.collections?.CompendiumCollection;
	if (e?.prototype && !e.prototype.getDocuments.__seeded) for (let t of ["getDocuments", "getDocument"]) {
		let n = e.prototype[t], r = function(...e) {
			return Oe(`pack:${this.collection}:${t}:${JSON.stringify(e)}`, () => n.apply(this, e));
		};
		r.__seeded = !0, e.prototype[t] = r;
	}
}
var Ht = Promise.resolve();
function M(e, t) {
	let n = Ht.then(() => De(() => Ut(e, t)));
	return Ht = n.then(() => void 0, () => void 0), n;
}
async function Ut(e, t) {
	Vt();
	let n = zt.game.modules.get("plutonium")?.api;
	if (!n?.importer) throw Error("Plutonium importer is not available");
	let r = await n.importer.pGetImporter({ prop: e });
	if (!r) throw Error(`No Plutonium importer for ${e}`);
	let i = async () => {
		let i = structuredClone(t), a = new n.importer.ImportOpts({ isTemp: !0 }), o = (e === "class" && r.pImportEntryClass ? await r.pImportEntryClass(i, a) : await r.pImportEntry(i, a, structuredClone(Bt)))?.imported?.[0]?.document ?? null;
		if (!o) throw Error(`Plutonium import failed for ${t?.name ?? e}`);
		return o.toObject ? o.toObject() : o;
	};
	return Pe(Fe(e, t)), await i(), Pe(Fe(e, t)), Rt(i);
}
async function Wt(e) {
	return (await Gt(e)).map((e) => e.prop);
}
async function Gt(e) {
	let t = zt.game.modules.get("plutonium")?.api;
	if (!t?.importer) throw Error("Plutonium importer is not available");
	let n = [];
	for (let r of e) try {
		let e = await t.importer.pGetImporter({ prop: r });
		e && n.push({
			prop: r,
			folderType: e.constructor?.FOLDER_TYPE ?? e.FOLDER_TYPE ?? null
		});
	} catch {}
	return n;
}
// src/rules/kernel/frame/actor-types.ts
var Kt = globalThis, qt = "character";
async function Jt(e, t) {
	let n = Object.keys(Kt.game.system?.documentTypes?.Actor ?? {}), r = (e) => {
		let t = Kt.CONFIG?.Actor?.typeLabels?.[e] ?? `TYPES.Actor.${e}`;
		return Kt.game.i18n?.localize?.(t) ?? e;
	}, i = await Gt([e]), a = /* @__PURE__ */ new Set();
	if (i.some((e) => e.folderType === "Actor")) for (let n of t) {
		let t = await M(e, n);
		typeof t?.type == "string" && a.add(t.type);
	}
	return {
		declared: n.map((e) => ({
			type: e,
			label: r(e)
		})),
		fromStore: [...a],
		build: qt
	};
}
// src/rules/kernel/frame/commands-restore.ts
async function Yt(e, t, n = []) {
	for (let r of e.items) {
		let e = r.flags?.plutonium;
		if (!e?.propDroppable || !e.source || !e.hash) continue;
		let i = n.find((e) => e.entry?.name === r.name), a = (i?.refKey ? t[i.refKey] : void 0) ?? t[`${e.propDroppable}|${e.source}|${e.hash}`] ?? [];
		for (let e of a) {
			let t = r.advancement?.byId?.[e.id];
			if (!t) continue;
			let n = r.toObject().system?.advancement?.[e.id]?.value ?? t.value?.toObject?.() ?? t.value;
			JSON.stringify(n) !== JSON.stringify(e.data) && await r.update({ [`system.advancement.${e.id}.value`]: e.data });
		}
	}
}
// src/rules/kernel/frame/commands-choice.ts
var Xt = globalThis;
async function Zt(e) {
	let t = e.advancement, n = t.constructor?.typeName ?? t.type;
	if (n === "Trait") {
		let n = await t.automaticApplicationValue?.(e.level);
		if (n !== !1) return n;
		let { available: r } = await t.unfulfilledChoices();
		return { chosen: r.filter((e) => e.type === "grant").flatMap((e) => [...e.choices.asSet()]) };
	}
	if (n === "AbilityScoreImprovement") {
		let e = Object.entries(t.configuration?.fixed ?? {}).filter(([, e]) => e);
		return {
			type: "asi",
			assignments: Object.fromEntries(e)
		};
	}
	if (n === "ItemChoice") return { selected: [] };
}
async function Qt(e) {
	let t = e.advancement, n = t.constructor?.typeName ?? t.type;
	if (n === "HitPoints") return { [e.level]: "avg" };
	if (n === "ItemGrant") {
		let n = await t.automaticApplicationValue?.(e.level);
		if (n !== !1) return n;
		let r = (t.configuration?.items ?? []).filter((e) => !e.optional);
		return {
			ability: t.configuration?.spell?.ability?.[0] ?? null,
			selected: (r.length ? r : t.configuration?.items ?? []).map((e) => e.uuid)
		};
	}
	if (n === "ItemChoice") {
		let n = t.configuration?.choices?.[e.level]?.count ?? 1;
		return { selected: (t.configuration?.pool ?? []).map((e) => e.uuid).slice(0, n) };
	}
	if (n === "Subclass") {
		let e = Xt.game.packs.get("dnd5e.subclasses");
		if (!e) return;
		let n = (await e.getIndex({ fields: ["system.classIdentifier", "type"] })).contents?.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.item?.system?.identifier);
		return n ? `Compendium.${e.metadata.id}.Item.${n._id}` : void 0;
	}
	if (n === "Trait") {
		let n = await t.automaticApplicationValue?.(e.level);
		if (n !== !1) return n;
		let { available: r } = await t.unfulfilledChoices(), i = /* @__PURE__ */ new Set();
		for (let e of r) {
			let t = [...e.choices.asSet()].find((e) => !i.has(e));
			t && i.add(t);
		}
		return { chosen: [...i] };
	}
	if (n === "AbilityScoreImprovement") {
		let n = Object.entries(t.configuration?.fixed ?? {}).filter(([, e]) => e);
		if (n.length) return {
			type: "asi",
			assignments: Object.fromEntries(n)
		};
		let r = t.configuration?.points ?? 0, i = t.configuration?.cap || r, a = {}, o = r;
		for (let n of Object.keys(e.actor?.system?.abilities ?? t.actor?.system?.abilities ?? Xt.CONFIG?.DND5E?.abilities ?? {})) {
			if (o <= 0) break;
			if (t.canImprove?.(n) === !1) continue;
			let e = Math.min(i, o);
			a[n] = e, o -= e;
		}
		return Object.keys(a).length ? {
			type: "asi",
			assignments: a
		} : void 0;
	}
	if (n === "Size") return { size: t.configuration?.sizes?.first?.() ?? "med" };
	if (n === "ScaleValue") return {};
}
// src/rules/kernel/frame/commands-equipment.ts
var N = globalThis, $t = (e) => N.DataUtil.proxy.getUid("item", e), en = (e, t, n) => i(e, {
	propDroppable: "item",
	source: t,
	hash: n
}), tn = (e) => {
	let [t, n] = e.split("|");
	return N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS]({
		name: t,
		source: n
	});
}, nn = (e) => {
	let t = N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS](e);
	return {
		uid: $t(e),
		name: en(e.name, e.source, t),
		source: e.source,
		hash: t
	};
}, rn = (e) => N.Renderer.stripTags(e).toTitleCase(), an = [
	"pCacheAndGetAllSite",
	"pCacheAndGetAllPrerelease",
	"pCacheAndGetAllBrew"
], on = null;
function sn() {
	if (on) return on;
	let e = Promise.all(an.map(async (e) => await N.DataLoader[e]("item") ?? [])).then((e) => e.flat());
	return on = e, e.catch(() => {
		on === e && (on = null);
	}), e;
}
var cn = [
	"getAdditionalDataCompendiums",
	"getReplacementDataCompendiums",
	"getActorItemImageCompendiums"
], ln = [
	"pGetAdditionalDataDoc",
	"gGetReplacementDataDocMeta",
	"pGetAdditionalDataImage"
], un = {
	name: "__trpg_assistant_warm__",
	source: "PHB"
}, dn = [
	"class",
	"subclass",
	"classFeature",
	"subclassFeature",
	"race",
	"raceFeature",
	"background",
	"backgroundFeature",
	"feat",
	"optionalfeature",
	"item",
	"spell"
], fn = async () => {
	let e = await sn(), t = j?.CompendiumCacheUtil, n = /* @__PURE__ */ new Map();
	for (let e of dn) for (let r of cn) for (let i of t?.[r]?.({ entityType: e }) ?? []) n.set(i.collection, i);
	for (let e of n.values()) await new Promise((e) => setTimeout(e, 0)), await t.pGetCompendiumData(e, { isContent: !0 });
	let r = j?.CompendiumCache;
	for (let e of dn) for (let t of ln) await new Promise((e) => setTimeout(e, 0)), await r?.[t]?.(e, un);
	return e.length;
}, pn = (e) => {
	let t = j?.EQUIPMENT_TYPE_EXPANDERS;
	return t && Object.hasOwn(t, e) ? t[e] : null;
};
function mn(e) {
	let t = `TRPGAssistant.EquipmentType.${e}`, n = N.game.i18n.localize(t);
	return n === t ? c(String(pn(e)?.name ?? e), null) : O(n);
}
async function hn(e) {
	let t = pn(e);
	if (!t) return [];
	let n = (await sn()).filter((e) => j.UtilEntityItem.isStartingEquipmentItem(e));
	return t._getAvailableItems({ itemDatas: n }).sort((e, t) => String(e.name).localeCompare(String(t.name))).map(nn);
}
var gn = (e) => {
	let t = e?.startingEquipment;
	return Array.isArray(t) ? t : Array.isArray(t?.defaultData) ? t.defaultData : [];
};
function _n(e) {
	let t = e?.startingEquipment?.goldAlternative;
	if (!t) return null;
	let n = /{@dice ([^|]+)/.exec(t);
	return n ? n[1].replace(/×/g, "*") : Number.isNaN(Number(`${t}`.trim())) ? null : `${t}`.trim();
}
async function vn(e) {
	let t = async (e) => {
		let [t, n] = e.split("|"), r = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, tn(e));
		return {
			uid: e,
			name: en(r?.name ?? t, r?.source ?? n, tn(e)),
			source: r?.source ?? n,
			hash: tn(e),
			found: !!r
		};
	};
	if (typeof e == "string") return {
		raw: e,
		kind: "item",
		quantity: 1,
		...await t(e)
	};
	if (e.item) return {
		raw: e,
		kind: "item",
		quantity: e.quantity || 1,
		...await t(e.item),
		...e.displayName ? { displayName: d(rn(e.displayName)) } : {},
		...e.containsValue ? { cp: e.containsValue } : {}
	};
	let n = e.equipmentTypes ?? (e.equipmentType ? [e.equipmentType] : []);
	if (n.length) {
		if (!n.every(pn)) return { unsupported: n.filter((e) => !pn(e)).join("、") };
		let t = /* @__PURE__ */ new Set(), r = (await Promise.all(n.map(hn))).flat().filter((e) => !t.has(e.uid) && !!t.add(e.uid));
		return r.length ? {
			raw: e,
			kind: "category",
			quantity: e.quantity || 1,
			types: n,
			typeNames: n.map(mn),
			candidates: r
		} : null;
	}
	return e.special ? {
		raw: e,
		kind: "special",
		quantity: e.quantity || 1,
		text: d(rn(e.special)),
		...e.containsValue ? { cp: e.containsValue } : {}
	} : e.value ? {
		raw: e,
		kind: "value",
		quantity: 1,
		cp: e.value
	} : { unsupported: JSON.stringify(e).slice(0, 120) };
}
async function yn(e) {
	let t = [], n = [], r = gn(e.entry);
	for (let i = 0; i < r.length; i++) {
		let a = [];
		for (let [t, o] of Object.entries(r[i])) {
			let r = await Promise.all(o.map(vn));
			for (let t of r) t && "unsupported" in t && n.push(u("{0}：{1}", d(String(e.entry.name)), _(t.unsupported)));
			let i = r.flatMap((e, t) => e && !("unsupported" in e) ? [{
				...e,
				index: t
			}] : []);
			i.length && a.push({
				key: t,
				entries: i
			});
		}
		a.length && t.push({
			index: i,
			choices: a
		});
	}
	let i = _n(e.entry);
	return {
		refKey: e.refKey,
		prop: e.prop,
		name: d(String(e.entry.name)),
		source: e.entry.source,
		groups: t,
		unsupported: n,
		goldExpression: i,
		goldCoin: i ? "gp" : null
	};
}
function bn(e, t, n = /* @__PURE__ */ new Set()) {
	let r = [], i = 0;
	if (t?.gold != null) return {
		granted: r,
		cp: Math.round(t.gold * 100)
	};
	let a = (t, i, a, o) => {
		if (t && n.has(t)) return;
		let s = r.find((e) => e.uid === t && e.special === i && e.displayName === o);
		s ? s.quantity += a : r.push({
			...t ? { uid: t } : {},
			...i ? {
				special: i,
				source: e.entry.source,
				page: e.entry.page
			} : {},
			quantity: a,
			...o ? { displayName: o } : {}
		});
	};
	return gn(e.entry).forEach((e, r) => {
		let o = Object.keys(e), s = t?.choice?.[String(r)] ?? (o.length === 1 ? o[0] : void 0);
		s !== void 0 && Array.isArray(e[s]) && e[s].forEach((e, o) => {
			if (typeof e == "string") return a(e, void 0, 1);
			if (e.item) return e.containsValue && !n.has(e.item) && (i += e.containsValue), a(e.item, void 0, e.quantity || 1, e.displayName ? rn(e.displayName) : void 0);
			if (e.equipmentType || e.equipmentTypes) for (let n = 0; n < (e.quantity || 1); n++) {
				let e = t?.pick?.[`${r}.${s}.${o}.${n}`];
				e && a(e, void 0, 1);
			}
			else {
				if (e.special) return e.containsValue && (i += e.containsValue), a(void 0, rn(e.special), e.quantity || 1);
				e.value && (i += e.value);
			}
		});
	}), {
		granted: r,
		cp: i
	};
}
function xn(e) {
	let t = N.CONFIG.DND5E.currencies, n = t.cp?.conversion ?? 100, r = Object.entries(t).filter(([, e]) => e.conversion != null && e.conversion > 0).map(([e, t]) => ({
		coin: e,
		mult: t.conversion / n
	})).sort((e, t) => t.mult - e.mult), i = N.CurrencyUtil.doSimplifyCoins({ cp: e }, { currencyConversionTable: r });
	return Object.fromEntries(Object.keys(t).map((e) => [e, i[e] || 0]));
}
async function Sn(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0;
	for (let s of e) {
		let { granted: e, cp: c } = bn(s, t[s.refKey], new Set(n[s.refKey] ?? []));
		o += c;
		for (let t of e) {
			let e;
			if (t.special) e = {
				name: t.special,
				source: t.source,
				page: t.page,
				type: N.Parser.ITM_TYP__OTHER,
				rarity: "unknown"
			};
			else if (e = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, tn(t.uid)), !e) {
				a.push(t.uid);
				continue;
			}
			let n = await M("item", e);
			n.system = {
				...n.system,
				quantity: t.quantity
			}, t.displayName && (n.name = t.displayName), t.special ? (delete n.flags?.plutonium, i.push(n)) : r.push({ data: n });
		}
	}
	return {
		equipment: r,
		specials: i,
		currency: o > 0 ? xn(o) : null,
		skipped: a
	};
}
async function Cn(e, t, n = {}) {
	let r = [], i = 0;
	for (let a of e) {
		let { granted: e, cp: o } = bn(a, t[a.refKey], new Set(n[a.refKey] ?? []));
		i += o;
		let s = [];
		for (let t of e) {
			if (t.special) {
				s.push({
					name: d(t.special),
					special: !0,
					quantity: t.quantity
				});
				continue;
			}
			let e = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, tn(t.uid)), n = e ? N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS](e) : void 0;
			s.push(e ? {
				uid: t.uid,
				name: en(e.name, e.source, n),
				source: e.source,
				hash: n,
				quantity: t.quantity,
				...t.displayName ? { displayName: d(t.displayName) } : {}
			} : {
				uid: t.uid,
				name: _(t.uid),
				quantity: t.quantity
			});
		}
		r.push({
			refKey: a.refKey,
			granted: s,
			cp: o
		});
	}
	return {
		sections: r,
		currency: i > 0 ? xn(i) : null
	};
}
function wn(e) {
	return {
		startingEquipment: (t) => e([], async () => ({
			sections: await Promise.all(t.map(yn)),
			coins: [...N.Parser?.COIN_ABVS ?? []]
		})),
		startingPreview: (t, n, r) => e([], async () => Cn(t, n, r))
	};
}
// src/rules/kernel/frame/author-ids.ts
var Tn = globalThis, En = /* @__PURE__ */ new Set([
	"skills",
	"tool",
	"saves"
]);
function Dn(e, t) {
	let n = document.createElement("div");
	n.innerHTML = e;
	let r = [...n.querySelectorAll("[data-vet-page][data-vet-hash]")];
	if (r.length !== 1) return null;
	let i = r[0].getAttribute("data-vet-page") ?? "", a = r[0].getAttribute("data-vet-hash") ?? "", o = r[0].getAttribute("data-vet-source") ?? "", s = t[i]?.[0];
	return i && a && s ? {
		page: i,
		source: o,
		hash: a,
		propDroppable: s
	} : null;
}
var On = /* @__PURE__ */ new Map();
async function kn(e) {
	let t = new Set(e);
	if (!t.size) return {};
	let n = j, r = Tn.dnd5e?.documents?.Trait;
	if (!n || !r) return {};
	let i = n.Charactermancer_OtherProficiencySelect, a = n.Config.getRulesVersion(), o = On.get(a);
	if (!o) {
		let e = n.Charactermancer_AvailableProficiencyManager.pGetInstance(), t = {
			manager: e,
			ids: /* @__PURE__ */ new Map()
		};
		On.set(a, t), e.catch(() => {
			On.get(a) === t && On.delete(a);
		}), o = t;
	}
	let s = {}, c = [...t].filter((e) => {
		let t = o.ids.get(e);
		return t?.length && (s[e] = t), !t;
	});
	if (!c.length) return s;
	let l = await o.manager, u = new Tn.CONFIG.Actor.documentClass({
		name: "Author ids",
		type: qt
	});
	for (let e of c) try {
		let t = e.split(":")[0], n = r.changeKeyPath(e);
		if (!n) {
			o.ids.set(e, []);
			continue;
		}
		let a = e.split(":").pop(), c = u.clone(Tn.foundry.utils.expandObject({ [n]: En.has(t) ? 1 : [a] })), d = i.getExisting(i.getExistingFvttFromActor(c), { availableProficiencyManager: l }), f = Object.entries(d ?? {}).flatMap(([e, t]) => Object.entries(t ?? {}).filter(([e, t]) => e !== "other" && t).map(([t]) => ({
			prop: e,
			name: t
		}))).flatMap((e) => {
			let t = i._getRenderedStatic({
				...e,
				availableProficiencyManager: l
			}), n = typeof t == "string" ? Dn(t, Tn.UrlUtil.PAGE_TO_PROPS ?? {}) : null;
			return n ? [n] : [];
		});
		o.ids.set(e, f), f.length && (s[e] = f);
	} catch (t) {
		console.warn("[trpg-assistant] 作者编号换不出", e, t);
	}
	return s;
}
// src/rules/kernel/frame/proficiency-text.ts
var An = globalThis;
function jn(e, t, n) {
	if (An.Renderer.generic.getMappedAnyProficiency({
		keyAny: n.name,
		countRaw: 1
	})) return b(n.name, 1);
	let r = e.Charactermancer_OtherProficiencySelect._getRenderedStatic({
		...n,
		availableProficiencyManager: t
	}), a = typeof r == "string" ? Dn(r, An.UrlUtil.PAGE_TO_PROPS) : null;
	return a ? i(n.name, a, !0) : l(n.name, [n.name], O(n.name));
}
function Mn(e, t, n) {
	let r = n.map((n) => jn(e, t, n));
	return r.map((e, t) => e.$t === "value" ? {
		...e,
		group: n.filter((e, i) => e.prop === n[t].prop && r[i].$t === "value").map((e) => e.name)
	} : e);
}
// src/rules/kernel/frame/trait-plans.ts
var Nn = globalThis;
function Pn(e, t, n, r, i) {
	let a = e._state[t];
	return {
		label: r,
		...i ? { text: i } : {},
		select: () => {
			e._state[t] = n;
		},
		clear: () => {
			e._state[t] = a;
		}
	};
}
var Fn = (e) => ({
	propDroppable: "item",
	source: e.source,
	hash: Nn.UrlUtil.URL_TO_HASH_BUILDER[Nn.UrlUtil.PG_ITEMS](e)
});
function In(e, t, n, r, a) {
	return (n.choose ?? []).map((n, o) => {
		if (n.fromFilter) {
			let { propState: e } = t._getPropsChooseFromFilter({
				ixChoose: o,
				ixCount: 0
			}), r = t._modalFilterItemsFvtt.getEntitiesMatchingFilterExpression({ filterExpression: n.fromFilter });
			return {
				count: n.count,
				options: r.filter((e) => !a || a.has(`${e.name}|${e.source}`.toLowerCase())).map((r) => Pn(t, e, {
					prop: n.prop,
					name: Nn.DataUtil.generic.getUid(r)
				}, r.name, i(r.name, Fn(r), !0)))
			};
		}
		let { propState: s } = t._getPropsChooseFrom({ ixChoose: o }), c = t._getChooseFromGroupMeta(n), l = e.ComponentUiUtil.getMetaWrpMultipleChoice(t, s, {
			count: n.count,
			...c?.valueGroups ? { valueGroups: c.valueGroups } : { values: n.from },
			fnDisplay: () => ""
		});
		r.push(l.cleanup);
		let u = c?.valueGroupsFlat ?? n.from, d = Mn(e, t._availableProficiencyManager, u);
		return {
			count: n.count,
			hints: c?.valueGroups?.map((e) => e.text).filter(Boolean),
			options: l.rowMetas.map((e, n) => Pn(t, e.propIsActive, !0, u[n]?.name ?? String(n + 1), d[n]))
		};
	});
}
function Ln(e, t, n, r) {
	t._stgGroup = e.veE(document.createElement("div"));
	let i = [];
	return t._render_renderPtChooseAnyProficient = ({ profSet: e, propProfSet: n, propIxProps: r, fnGetValues: a }) => {
		let o = t._getProps(n, 0)[r], s = a().map((e) => Pn(t, o, e, e));
		i.push({
			count: Number(e[n] || 1),
			options: s
		});
	}, t._hk_ixSet_renderPts(n), r.push(() => t._lastMeta.cleanup()), i;
}
function Rn(e, t) {
	t.render(e.veE(document.createElement("div")));
	let n = t._lastChoiceMeta.children.filter((e) => e.children);
	if (n.some((e) => !e.children.every((e) => e.isChoosable))) return null;
	let r = () => {
		t._state.readonly_selectedValues = t._getOutputObject();
	};
	return r(), n.map((e) => ({
		count: e.count,
		options: e.children.map((e) => ({
			label: String(e.name ?? ""),
			select: () => {
				e.setActive(!0), r();
			},
			clear: () => {
				e.setActive(!1), r();
			}
		}))
	}));
}
async function zn(e, t, n, r) {
	let i = {}, a = await n._subComps[0].pGetFormData();
	await e.Charactermancer_FeatureOptionsSelect.pDoApplyProficiencyFormDataToActorUpdate(t, i, { data: { [n._propFormDatas]: [a] } });
	let o = Nn.dnd5e.documents.Trait, s = Object.keys(Nn.CONFIG.DND5E.traits).filter((e) => Nn.foundry.utils.hasProperty(i, o.actorKeyPath(e))), c = t.clone(i), l = /* @__PURE__ */ new Set(), u = [];
	for (let e of s) {
		let n = o.actorKeyPath(e), a = Nn.foundry.utils.getProperty(i, n)?.custom;
		a && u.push({
			label: String(a),
			text: O(String(a))
		});
		let s = await o.actorValues(t, e), d = await o.actorValues(c, e);
		for (let [e, t] of Object.entries(d)) t === r && s[e] !== r && l.add(e);
	}
	return {
		keys: l,
		notes: u
	};
}
async function Bn(e, t, n, r, a, o, s) {
	let c = s ? 2 : 1, u = await zn(e, t, n, c), d = [], f = [...u.notes], p = /* @__PURE__ */ new Map();
	for (let a of r) {
		let r = /* @__PURE__ */ new Set();
		for (let o of a.options) {
			let s = o.text ?? l(o.label, a.options.map((e) => e.label), O(o.label));
			o.select();
			try {
				let a = [...(await zn(e, t, n, c)).keys].filter((e) => !u.keys.has(e));
				if (a.length === 1) {
					let e = a[0];
					r.add(e);
					let t = p.get(e);
					p.set(e, t?.$t === "name" && s.$t === "name" ? i(o.label, [...t.ids, ...s.ids], !0) : s);
				} else o.label && f.push({
					label: o.label,
					text: s
				});
			} finally {
				o.clear();
			}
		}
		r.size >= a.count || s && !a.options.length ? d.push({
			count: a.count,
			pool: [...r].sort()
		}) : a.options.length && f.push(...a.options.filter((e) => e.label).map((e) => ({
			label: e.label,
			text: e.text ?? l(e.label, a.options.map((e) => e.label), O(e.label))
		})));
	}
	return {
		index: a,
		extended: o,
		mode: s ? u.keys.size ? "forcedExpertise" : "expertise" : "default",
		grants: [...u.keys].sort(),
		choices: d,
		names: p,
		hints: [...new Set(r.flatMap((e) => e.hints ?? []))],
		withheld: f
	};
}
async function Vn(e, t, n, r, i) {
	let a = n._subComps[0];
	if (a instanceof e.Charactermancer_ImmResVulnSelect) {
		let r = Rn(e, a);
		return r ? [await Bn(e, t, n, r, 0, !1, !1)] : [];
	}
	let o = a instanceof e.Charactermancer_ExpertiseSelect;
	if (!o && !(a instanceof e.Charactermancer_OtherProficiencySelect)) return [];
	let s = o && r ? r : t;
	o && (a._existingFvtt = a.constructor.getExistingFvttFromActor(s));
	let c = [], l = a._available, u = o || l.length > 1 || l.some((e) => e.all?.length || e.choose?.some?.((e) => e.fromFilter));
	for (let [t, r] of l.entries()) {
		a._state.ixSet = t, !o && (r.all?.length || r.choose?.some((e) => e.fromFilter)) && await a.pNotRender();
		let l = [];
		try {
			let d = o ? Ln(e, a, r, l) : In(e, a, r, l, i);
			c.push(await Bn(e, s, n, d, t, u, o));
		} finally {
			for (let e of l) e();
		}
	}
	return c;
}
// src/rules/kernel/frame/author-text.ts
var Hn = globalThis, Un = ["Renderer"], Wn = 8, Gn = null;
function Kn() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new WeakSet(), n = (r, i) => {
		if (typeof r == "string") {
			let t = e.get(r) ?? [];
			t.push(i), e.set(r, t);
		} else if (!(!r || typeof r != "object" && typeof r != "function" || t.has(r) || i.length > Wn)) {
			t.add(r);
			for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) "value" in t && e !== "prototype" && n(t.value, [...i, e]);
		}
	};
	for (let e of Un) n(Hn[e], [e]);
	return e;
}
function qn(e) {
	if (!e) return null;
	Gn ??= Kn();
	let t = Gn.get(e);
	return t?.length === 1 ? t[0] : null;
}
// src/rules/kernel/frame/build-traits.ts
var Jn = globalThis, Yn = "P6Tr", Xn = (e) => typeof e == "string" && /^P6Tr[0-9a-f]{12}$/.test(e), Zn = (...e) => Yn + t(e).slice(0, 12);
function Qn(e, t) {
	return Oe(`build-traits:check:${e?._id}`, () => $n(e, t));
}
async function $n(e, t) {
	let { available: n } = await e.unfulfilledChoices(), r = new Set(n.filter((e) => e.type === "grant").flatMap((e) => [...e.choices.asSet()])), i = /* @__PURE__ */ new Set([...r, ...e.configuration.grants ?? []]), a = n.filter((e) => e.type === "choice").map((e) => e.choices.asSet()), o = t?.chosen ?? [];
	if (!Array.isArray(o)) return null;
	let s = /* @__PURE__ */ new Map(), c = (e, t) => a.some((n, r) => {
		if (!n.has(e) || t.has(r)) return !1;
		t.add(r);
		let i = s.get(r);
		return i && !c(i, t) ? !1 : (s.set(r, e), !0);
	}), l = o.filter((e) => !i.has(e));
	return l.length !== new Set(l).size || !l.every((e) => c(e, /* @__PURE__ */ new Set())) ? null : { chosen: [...r, ...l.sort()] };
}
var er = (e) => e.type === "Trait" && !e.configuration?.grants?.length && !e.configuration?.grants?.size && !e.configuration?.choices?.length;
async function tr(e, t, n) {
	let r = Jn.dnd5e.documents.Trait, i = Object.values(e.system?.advancement ?? {}).filter((e) => e.type === "Trait" && !er(e) && (e.level ?? 0) === t && (!e.classRestriction || e.classRestriction === (n ? "secondary" : "primary")));
	return Promise.all(i.map(async (e) => ({
		id: e._id,
		mode: e.configuration?.mode ?? "default",
		grants: [...e.configuration?.grants ?? []],
		slots: await Promise.all((e.configuration?.choices ?? []).map(async (e) => {
			let t = [...e.pool ?? []], n = t.some((e) => e.includes("*")) ? await r.mixedChoices(new Set(t)) : null;
			return {
				count: e.count ?? 1,
				pool: new Set(n?.asSet?.() ?? t)
			};
		}))
	})));
}
function nr(e, t) {
	let n = [...t], r = [];
	for (let i of e) {
		let e = n.findIndex((e) => e.count === i.count && e.pool.size === i.pool.length && i.pool.every((t) => e.pool.has(t)));
		if (e >= 0) n.splice(e, 1);
		else {
			if (t.some((e) => i.pool.some((t) => e.pool.has(t)))) return null;
			r.push(i);
		}
	}
	return r;
}
async function rr(e, t, n, r, i) {
	let a = e.clone(), o = new Jn.CONFIG.Item.documentClass({
		...t,
		system: {
			...t.system,
			advancement: n
		}
	}, { parent: a });
	for (let e of o.advancement.byType.Trait ?? []) {
		if (e.configuration.mode !== "default" || e.level !== i) continue;
		let t = r.previous?.find((t) => t.id === e.id)?.data, n = r.picks?.find((t) => t.id === e.id)?.value, a = await $n(e, t ?? n);
		a?.chosen.length && await e.apply(i, a);
	}
	return a;
}
var ir = (e) => c(e, qn(e)), ar = (e, t, n = []) => {
	let r = yt(e, t, n);
	return r ? O(r) : ir(String(e._title || e._subComps[0]?.modalTitle || e._prop));
}, or = (e) => [...new Map(e.map((e) => [JSON.stringify(e), e])).values()];
function sr(e, t, n, r, i = {}) {
	return Oe(`build-traits:fill:${n}:${r}`, () => cr(e, t, n, r, i));
}
async function cr(e, n, r, i, a) {
	let { replay: o, picks: s, plans: c, actor: l, scope: d, expertise: f } = a;
	if (!n.entry) return [];
	let p = j;
	if (!p) return [u("当前 Plutonium 版本缺少已验证的建卡接线")];
	let m = +(n.prop === "class"), h = n.prop === "class" ? p.Charactermancer_Class_Util.getStandardProficiencies(i ? n.entry.multiclassing?.proficienciesGained ?? {} : {
		proficiency: n.entry.proficiency,
		...n.entry.startingProficiencies
	}) : structuredClone(n.entry), g = new Jn.CONFIG.Actor.documentClass({
		name: "Trait preview",
		type: qt
	}), _ = [{ entity: h }], v = await p.Charactermancer_AvailableProficiencyManager.pGetInstance(), y = new p.Charactermancer_FeatureOptionsSelect({
		actor: g,
		optionsSet: _,
		level: m,
		modalFilterSpells: {},
		availableProficiencyManager: v
	}), b = y._subCompManagers.filter((e) => e instanceof p.CharactermancerFeatureSubCompManagerProficiencyOtherBase), x = await tr(e, m, i), S = Pt(n.data ?? e), C = /* @__PURE__ */ new Set(), w = [], ee = {};
	try {
		for (let v of b) try {
			if (await v._pInitSubComp({
				ix: 0,
				selectedLinkedEntityInfos: _
			}), !v._subComps[0]) continue;
			let y = l && v._subComps[0] instanceof p.Charactermancer_ExpertiseSelect, te = y ? await rr(l, e, {
				...Object.fromEntries(Object.entries(e.system?.advancement ?? {}).filter(([e]) => !C.has(e))),
				...ee
			}, a, m) : l, ne = await Vn(p, g, v, te, d);
			if (!ne.length) {
				w.push(ar(v, b));
				continue;
			}
			let T = ne.map(({ index: e }) => Zn(r, v._prop, m, i, "author-plan", e)), re = o ?? s?.map((e) => e.id), ie = T.findIndex((e) => re?.includes(e)), ae = ie < 0 ? 0 : ie, E = ne[ae];
			if (E.extended && o && ie < 0) continue;
			let oe = ne.map((e, t) => ({
				id: T[t],
				label: e.choices.length ? D(e.choices.map((e) => u(`{0} ×${e.count}`, vt(e.pool) ? O(vt(e.pool)) : ar(v, b))), " + ") : vt(e.grants) ? O(vt(e.grants)) : ar(v, b)
			})), se = [...new Map(E.withheld.map((e) => [e.label, e])).values()].sort((e, t) => e.label.localeCompare(t.label));
			se.length && w.push(u("{0}（暂时无法加到人物卡：{1}）", ar(v, b), D(se.map((e) => e.text ?? ir(e.label)), "、")));
			let ce = t(h[v._prop] || h.entryData?.[v._prop]), le = x.filter((e) => e.mode === E.mode), ue = le.filter(({ id: e }) => S[e]?.field === v._prop && S[e]?.input === ce), de = new Set(ue.flatMap((e) => e.grants)), fe = ue.flatMap((e) => e.slots), pe = de.size === E.grants.length && E.grants.every((e) => de.has(e)) && fe.length === E.choices.length && nr(E.choices, fe)?.length === 0, me = Zn(r, v._prop, m, i, "origin"), he = fe.length > 0 && !pe && !E.withheld.length && (!o || o.includes(E.extended ? T[ae] : me)), ge = he ? le.filter((e) => !ue.includes(e)) : le, _e = new Set(ge.flatMap((e) => e.grants)), ve = ge.flatMap((e) => e.slots), ye = E.grants.filter((e) => !_e.has(e)), be = he ? E.choices : nr(E.choices, ve);
			if (he && E.choices.some((e) => ve.some((t) => e.pool.some((e) => t.pool.has(e))))) {
				w.push(u("{0}（与资料附带的进阶重叠，已保留原进阶）", ar(v, b)));
				continue;
			}
			if (!be) {
				w.push(ar(v, b));
				continue;
			}
			if (!ye.length && !be.length) {
				for (let e of ue) c?.set(e.id, {
					choices: [],
					names: E.names
				});
				continue;
			}
			if (he) for (let e of ue) C.add(e.id);
			let xe = E.extended ? T[ae] : he ? me : Zn(r, v._prop, m, i);
			if (c?.set(xe, {
				choices: oe.length > 1 ? oe : [],
				names: E.names
			}), ee[xe] = {
				_id: xe,
				type: "Trait",
				level: m,
				...n.prop === "class" ? { classRestriction: i ? "secondary" : "primary" } : {},
				...he && E.hints.length ? { hint: E.hints.join("\n") } : {},
				configuration: {
					mode: E.mode,
					grants: ye,
					choices: be,
					allowReplacements: !1
				},
				value: {}
			}, y && f) {
				let t = new Jn.CONFIG.Item.documentClass({
					...e,
					system: {
						...e.system,
						advancement: { [xe]: ee[xe] }
					}
				}, { parent: te });
				f.set(xe, t.advancement.byId[xe]);
			}
		} catch (e) {
			console.warn("[trpg-assistant] 建卡进阶暂无法处理", r, v._prop, e), w.push(ar(v, b));
		}
	} finally {
		y.unregisterSourceTracking();
	}
	if (e.system) {
		let t = Object.fromEntries(Object.entries(e.system.advancement ?? {}).filter(([e, t]) => !C.has(e) && !er(t)));
		e.system.advancement = {
			...t,
			...ee
		};
	}
	return or(w);
}
// src/rules/kernel/frame/import-grants.ts
var lr = "tavern-trpg", ur = (e) => j.UtilDocumentItem.getNameAsIdentifier(e), dr = (e) => e.flags?.[lr]?.grants ?? [];
async function fr(e, t, n, r, i) {
	let a = r.filter((t) => {
		let n = e.items.get(t)?.type;
		return n && n !== "class" && n !== "subclass";
	});
	a.length && n.length && await e.update({ [`flags.${lr}.grants`]: [...dr(e), {
		cls: t,
		levels: [...n].sort((e, t) => e - t),
		items: a,
		...i ? { sub: i } : {}
	}] });
}
async function pr(e, t, n, r = !1, i = Infinity, a) {
	let o = dr(e), s = o.filter((e) => e.cls === t && (a === void 0 || e.sub === a) && Math.min(...e.levels) > n && Math.max(...e.levels) <= i);
	if (!s.length) return [];
	let c = [...new Set(s.flatMap((e) => e.items))].filter((t) => e.items.get(t));
	return r || (c.length && await e.deleteEmbeddedDocuments("Item", c), await e.update({ [`flags.${lr}.grants`]: o.filter((e) => !s.includes(e)) })), c;
}
// src/rules/kernel/frame/commands-level.ts
var mr = globalThis;
function hr() {
	let e = mr.dnd5e?.applications?.advancement?.AdvancementManager;
	if (!e) throw Error("dnd5e AdvancementManager is not available");
	return e;
}
function gr(e, t, n, r = {}) {
	return hr().forLevelChange(e, t, n, r);
}
function _r(e) {
	return {
		level: e.system.details?.level ?? null,
		hp: e.system.attributes?.hp?.toObject?.() ?? e.system.attributes?.hp ?? null,
		items: e.items?.size ?? null,
		classes: e.items?.contents?.filter((e) => e.type === "class").map((e) => ({
			id: e.id,
			name: e.name,
			levels: e.system.levels ?? null
		})) ?? [],
		weapons: e.items?.contents?.filter((e) => e.type === "weapon").map((e) => ({
			id: e.id,
			name: e.name,
			activities: [...e.system.activities ?? []].map((e) => ({
				id: e.id,
				type: e.type
			})),
			damageType: e.system.damage?.base?.types?.[0] ?? null
		})) ?? []
	};
}
function vr(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	for (let e of [
		"_id",
		"_key",
		"folder",
		"sort",
		"ownership",
		"_stats"
	]) delete t[e];
	return t.system && "container" in t.system && (t.system.container = null), Ft(t), t;
}
function yr(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	return t.flags ??= {}, t.flags.plutonium ??= {}, t.flags.plutonium.isStandardDragDrop = !0, t;
}
function br(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
function xr(e) {
	return JSON.parse(JSON.stringify(e, (e, t) => t instanceof Set ? [...t] : t));
}
async function Sr(e, t, { strict: n = !1, picks: r, blank: i = !1, expertise: a } = {}) {
	if (!e.steps.length) return { finished: !0 };
	for (let o of e.steps) {
		if (o.automatic || !o.flow) continue;
		let e = o.flow.advancement, s = t?.find((t) => t.id === e.id && t.level === o.flow.level), c = r?.find((t) => t.id === e.id && (t.level ?? null) === (o.flow.level ?? null));
		if (Xn(e.id)) {
			if (s?.error || n && !s) return {
				finished: !1,
				step: {
					...Cr(o),
					error: s?.error
				}
			};
			let t = await Qn(a?.get(e.id) ?? e, s?.data ?? c?.value);
			if (!t) return {
				finished: !1,
				step: {
					...Cr(o),
					error: "建卡选择已不在当前候选内"
				}
			};
			s ? (o.type = "restore", o.flow.retainedData = t, o.automatic = !0) : o.flow.getAutomaticApplicationValue = async () => t;
			continue;
		}
		if (s) {
			if (s.error) return {
				finished: !1,
				step: {
					...Cr(o),
					error: s.error
				}
			};
			o.type = "restore", o.flow.retainedData = s.data, o.automatic = !0;
			continue;
		}
		if (await o.flow.getAutomaticApplicationValue() !== !1) continue;
		if (c) {
			let t = c.value?.type === "asi" ? Tt(e, c.value) : c.value;
			if (!t) return {
				finished: !1,
				step: {
					...Cr(o),
					error: "属性提升的选择不合规"
				}
			};
			o.flow.getAutomaticApplicationValue = async () => t;
			continue;
		}
		if (n) return {
			finished: !1,
			step: Cr(o)
		};
		let l = (i ? await Zt(o.flow) : void 0) ?? await Qt(o.flow);
		l !== void 0 && (o.flow.getAutomaticApplicationValue = async () => l);
	}
	let o = new Promise((t) => {
		let n = mr.Hooks.on("dnd5e.advancementManagerComplete", (r) => {
			r === e && (mr.Hooks.off(n), t(!0));
		});
		setTimeout(() => {
			mr.Hooks.off(n), t(!1);
		}, 3e3);
	});
	await e.render();
	let s = await o;
	return s && await xe(), s ? { finished: !0 } : {
		finished: !1,
		step: Cr(e.step)
	};
}
function Cr(e) {
	if (!e) return null;
	let t = e.flow, n = t?.advancement;
	return {
		type: e.type,
		level: e.level ?? null,
		automatic: !!e.automatic,
		error: e.error?.message ?? null,
		advancement: n ? {
			type: n.constructor?.typeName ?? n.type,
			id: n.id ?? null,
			title: n.title ?? null,
			level: t.level ?? null
		} : null
	};
}
async function wr(e) {
	let t = [];
	for (let n of e.steps) {
		let e = n.flow, r = e?.advancement, i = null;
		if (typeof e?.getAutomaticApplicationValue == "function") try {
			let t = await e.getAutomaticApplicationValue();
			t !== !1 && t != null && (i = t);
		} catch {}
		t.push({
			type: n.type,
			level: n.level ?? null,
			automatic: !!n.automatic,
			class: n.class ? {
				itemId: n.class.item?.id ?? null,
				level: n.class.level ?? null
			} : null,
			advancement: r ? {
				type: r.constructor?.typeName ?? r.type,
				id: r.id ?? null,
				title: r.title ?? null,
				level: e.level ?? null
			} : null,
			automaticValue: i
		});
	}
	return t;
}
function Tr(e) {
	return Object.fromEntries(Object.entries(e.system?.abilities ?? {}).map(([e, t]) => [e, t.value]));
}
async function Er(e, t, n, r = {}, { strict: i = !1, seed: a, id: o, picks: s, blank: c = !1, traitScope: l, onManager: u } = {}) {
	a !== void 0 && Pe(a);
	let d = await mr.CONFIG.Actor.documentClass.create({
		...o ? { _id: o } : {},
		name: e,
		type: qt,
		system: { details: { level: 1 } }
	}, { keepId: !!o }), f = l ? new Set(l) : void 0, p = Tr(d), m = [];
	for (let e of t) {
		let t = vr(e?.data ?? e);
		mr.CONFIG.Item.dataModels[t.type]?.resetData?.(t.system);
		let n = e?.refKey ?? br(t), a = n ? r[n] : void 0, o = n && (!i || a?.some((e) => Xn(e.id))), l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = n ? s?.[n] : void 0, _ = o ? await sr(t, e, n, d.items.some((e) => e.type === "class"), {
			actor: d,
			plans: l,
			scope: f,
			picks: g,
			previous: a,
			expertise: h,
			replay: i ? a?.map((e) => e.id) : void 0
		}) : [];
		n && _.length && m.push({
			refKey: n,
			titles: _
		});
		let v = [...a ?? [], ...n ? s?.[n] ?? [] : []].find((e) => Xn(e.id) && !(e.id in (t.system?.advancement ?? {})));
		if (v) return {
			pending: !0,
			step: {
				error: "存档中的建卡步骤已变更",
				id: v.id,
				refKey: n
			},
			built: _r(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		let y = hr().forNewItem(d, t, { automaticApplication: !0 });
		await u?.({
			manager: y,
			key: n,
			unsupported: _,
			picks: g,
			traitPlans: l,
			expertise: h
		});
		let b = await Sr(y, a, {
			strict: i,
			blank: c,
			picks: g,
			expertise: h
		});
		if (!b.finished) return {
			pending: !0,
			step: b.step,
			built: _r(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		d.items.contents.some((e) => e.type === t.type && e.flags?.plutonium?.hash === t.flags?.plutonium?.hash) || await d.createEmbeddedDocuments("Item", [yr(vr(t))]);
	}
	return n.length && await d.createEmbeddedDocuments("Item", n.map((e) => yr(vr(e?.data ?? e)))), {
		actor: d,
		initial: p,
		missingTraits: m
	};
}
function Dr(e, t) {
	return {
		levelUpSteps: (n, r, i = 1) => e([], async () => {
			let e = await wr(gr(t(n), r, i));
			return {
				status: e.length ? "pending" : "complete",
				steps: e
			};
		}, [n]),
		levelUpApply: (n, r, i = 1, a, o) => e([], async () => {
			let e = t(n), s = e.items.get(r);
			if (!s) throw Error(`人物身上没有这件职业（${r}）`);
			let c = String(s.system?.identifier ?? ""), l = Number(s.system?.levels ?? 0) + i, u = gr(e, r, i, { automaticApplication: !0 }), d = await Sr(u, a);
			return d.finished ? (i < 0 && c && await pr(e, c, l, !1, o ?? Infinity), _r(e)) : {
				kernelStatus: "pending",
				reason: u.step ? "awaiting-choice" : "advancement-manager-not-complete",
				step: d.step
			};
		}, [n]),
		captureChoices: (n) => e([], async () => {
			let e = t(n).clone(), r = {};
			for (let t of y(e)) {
				let e = t.item.advancement.byId[t.adv.id];
				try {
					let n = await e.reverse(t.level);
					n != null && (r[t.key] ??= []).push({
						id: t.adv.id,
						type: t.type,
						level: t.level,
						data: xr(n)
					});
				} catch (e) {
					(r[t.key] ??= []).push({
						id: t.adv.id,
						type: t.type,
						level: t.level,
						error: e instanceof Error ? e.message : String(e)
					});
				}
			}
			return r;
		}, [n]),
		renameActor: (n, r) => e([], async () => {
			let e = t(n);
			return await e.update({
				name: r,
				"prototypeToken.name": r
			}), _r(e);
		}, [n]),
		createActorsFromBase: (t) => e([], async () => {
			let e = mr.CONFIG.Actor.documentClass, n = await e.createDocuments(t.map((e) => ({
				...structuredClone(e.base),
				...e.id ? { _id: e.id } : {}
			})), { keepId: !0 }), r = [];
			for (let i = 0; i < n.length; i++) {
				let a = await Et(n[i], t[i].off, t[i].state);
				if (a.problems.length) return await e.deleteDocuments(n.map((e) => e.id)), {
					kernelStatus: "error",
					problems: a.problems
				};
				r.push({
					id: n[i].id,
					..._r(n[i]),
					data: n[i].toObject(),
					base: t[i].base,
					view: a.view,
					offChoices: a.choices
				});
			}
			return r;
		}, [], { steady: !0 }),
		buildCharacter: (t) => e([], async () => {
			let e = t.seed ?? Ne(), n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await M(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment ?? []) r.push({
				data: e.data ?? await M(e.prop, e.entry),
				refKey: e.refKey
			});
			let i = t.starting ? await Sn(t.items.filter((e) => e.entry?.startingEquipment), t.starting, t.startingExcluded) : null, a = await Er(t.name, n, [...r, ...i?.equipment ?? []], t.choices ?? {}, {
				strict: !1,
				seed: e,
				picks: t.picks,
				blank: t.blank,
				traitScope: t.traitScope
			});
			return a.pending ? (await a.actor.delete(), {
				kernelStatus: "pending",
				reason: "build-step-not-complete",
				seed: e,
				step: a.step,
				built: a.built
			}) : (i?.specials.length && await a.actor.createEmbeddedDocuments("Item", i.specials), i?.currency && await a.actor.update({ "system.currency": i.currency }), {
				id: a.actor.id,
				seed: e,
				initial: a.initial,
				skipped: i?.skipped ?? [],
				missingTraits: a.missingTraits,
				..._r(a.actor)
			});
		}),
		buildSteps: (t) => e([], async () => {
			let e = mr.CONFIG.Actor.documentClass, n = new e({
				name: "Build preview",
				type: qt,
				system: { details: { level: 1 } }
			}), r = await wr(hr().forNewItem(n, t));
			return {
				status: r.length ? "pending" : "complete",
				steps: r
			};
		}),
		importForBuild: (t, n) => e([], async () => M(t, n)),
		importerProps: Wt,
		importerMeta: Gt,
		actorTypes: (t, n) => e([], async () => Jt(t, n)),
		rebuildCharacter: (t) => e([], async () => {
			let e = t.seed?.trim() || t.name;
			Pe(e);
			let n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await M(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment) r.push({
				data: e.data ?? await M(e.prop, e.entry),
				refKey: e.refKey,
				itemId: e.itemId
			});
			let i = await Er(t.name, n, r, t.choices, {
				strict: !0,
				seed: e,
				id: t.id
			});
			if (i.pending) return await i.actor.delete(), {
				kernelStatus: "pending",
				reason: "rebuild-step-not-complete",
				step: i.step,
				built: i.built
			};
			[...i.actor.items].filter((e) => e.type === "class").length > 1 && await Yt(i.actor, t.choices, [...t.items, ...t.equipment]);
			let a = i.actor.toObject(), o = await Et(i.actor, t.off, t.state);
			return o.problems.length ? (await i.actor.delete(), {
				kernelStatus: "error",
				problems: o.problems
			}) : {
				id: i.actor.id,
				seed: e,
				..._r(i.actor),
				data: i.actor.toObject(),
				base: a,
				view: o.view,
				offChoices: o.choices
			};
		}, [], { steady: !0 })
	};
}
// src/rules/kernel/frame/commands-give.ts
var Or = globalThis, kr = (e) => [...e?.items ?? []], Ar = (e) => Math.round(e * 100) / 100, P = (e, t = 0) => {
	let n = Number(e);
	return Number.isFinite(n) ? n : t;
}, jr = (e) => e?.type === "container", Mr = (e, t) => kr(e).filter((e) => e?.system?.container === t);
function Nr(e, t, n = /* @__PURE__ */ new Set()) {
	let r = [];
	if (n.has(t)) return r;
	n.add(t);
	for (let i of Mr(e, t)) r.push(i), jr(i) && r.push(...Nr(e, String(i.id), n));
	return r;
}
var Pr = (e) => e?._stats?.compendiumSource ?? e?.flags?.core?.sourceId ?? null, Fr = (e) => e?._stats?.compendiumSource ?? e?.flags?.dnd5e?.sourceId ?? null, Ir = (e) => P(e?.system?.uses?.spent) > 0, Lr = (e) => e?.system?.identified !== !1;
function Rr(e, t) {
	let n = Pr(t);
	if (t?.type !== "consumable" || !n) return null;
	let r = kr(e).find((e) => Fr(e) === n && (e.system?.container ?? null) === null && e.name === t.name) ?? null;
	return !r || r.type !== "consumable" || Ir(r) || Ir(t) || Lr(r) !== Lr(t) ? null : r;
}
function zr(e, t, n, r = /* @__PURE__ */ new Set()) {
	let i = t?.system ?? {};
	if (typeof i.totalWeightIn == "function") {
		let e = P(i.totalWeightIn(n));
		if (Number.isFinite(e)) return e;
	}
	let a = P(i.weight?.value);
	if (!jr(t)) return a * Math.max(1, P(i.quantity, 1));
	let o = i.properties, s = typeof o?.has == "function" ? o.has("weightlessContents") : Array.isArray(o) ? o.includes("weightlessContents") : !1, c = String(t.id);
	if (s || r.has(c)) return a;
	r.add(c);
	let l = a;
	for (let t of Mr(e, c)) l += zr(e, t, n, r);
	let u = Object.values(i.currency ?? {}).reduce((e, t) => e + Math.max(P(t), 0), 0);
	if (u && Or.game?.settings?.get?.("dnd5e", "currencyWeight")) {
		let e = P(Or.CONFIG?.DND5E?.encumbrance?.currencyPerWeight?.imperial, 50);
		e > 0 && (l += u / e);
	}
	return l;
}
function Br(e, t, n) {
	if (!e || !Array.isArray(e.items) || !e.items.length) throw Error("请先选要交出的物品");
	if (!t) throw Error("找不到交出物品的人物");
	if (!n) throw Error("找不到要交给的人物");
	if (t.id === n.id) throw Error("不能把物品交给自己");
	let r = new Map(kr(t).map((e) => [String(e.id), e])), i = /* @__PURE__ */ new Set(), a = [];
	for (let t of e.items) {
		let e = String(t?.itemId ?? "");
		if (!e || i.has(e)) continue;
		i.add(e);
		let n = r.get(e);
		if (!n) throw Error("找不到要交出的物品");
		if (!("container" in (n.system ?? {}))) throw Error(`「${n.name}」不能交给别人`);
		let o = P(n.system?.quantity, 1);
		if (!Number.isInteger(o) || o < 1) throw Error(`「${n.name}」的数量不对`);
		let s = t.quantity == null ? o : t.quantity;
		if (!Number.isInteger(s) || s < 1 || s > o) throw Error(`「${n.name}」的数量要在 1 到 ${o} 之间`);
		if (n.type === "container" && s !== o) throw Error("容器不能拆开交");
		a.push({
			item: n,
			quantity: s
		});
	}
	let o = (e) => {
		let t = /* @__PURE__ */ new Set(), n = e?.system?.container ? String(e.system.container) : "";
		for (; n && !t.has(n);) {
			if (i.has(n)) return !0;
			t.add(n), n = r.get(n)?.system?.container ? String(r.get(n).system.container) : "";
		}
		return !1;
	}, s = a.filter(({ item: e }) => !o(e)), c = /* @__PURE__ */ new Map(), l = s.map(({ item: e, quantity: r }) => {
		let i = P(e.system.quantity, 1), a = r === i, o = jr(e) ? Nr(t, String(e.id)) : [], s = Rr(n, e), l = s ? String(s.id) : "", u = s ? c.get(l) ?? Math.max(1, P(s.system?.quantity, 1)) : 0;
		return s && c.set(l, u + r), {
			item: e,
			itemId: String(e.id),
			name: String(e.name ?? ""),
			type: String(e.type ?? ""),
			quantity: r,
			fromBefore: i,
			fromAfter: i - r,
			whole: a,
			mergeWith: s,
			toBefore: u,
			toAfter: s ? u + r : r,
			descendants: o
		};
	}), u = [], d = [], f = !1, p = !1;
	for (let e of l) {
		let t = e.whole ? [e.item, ...e.descendants] : [];
		for (let e of t) e.system?.equipped && (f = !0), e.system?.attuned && (p = !0);
		if (e.whole) {
			u.push(e.itemId);
			for (let t of e.descendants) u.push(String(t.id));
		} else d.push(e.itemId);
	}
	let m = l.filter((e) => jr(e.item)).map((e) => {
		let t = [e.item, ...e.descendants];
		return {
			itemId: e.itemId,
			name: e.name,
			count: e.descendants.reduce((e, t) => e + Math.max(1, P(t.system?.quantity, 1)), 0),
			hasCoins: t.some((e) => jr(e) && Object.values(e.system?.currency ?? {}).some((e) => P(e) > 0))
		};
	}), h = s[0]?.item?.system?.weight?.units ? String(s[0].item.system.weight.units) : null, g = h ?? "lb", _ = 0;
	for (let e of l) _ += e.whole ? zr(t, e.item, g) : P(e.item.system?.weight?.value) * e.quantity;
	let v = n.system?.attributes?.encumbrance, y = Ar(P(v?.value)), b = P(v?.max, NaN), x = Number.isFinite(b) ? Ar(b) : null, S = Ar(y + _), C = {
		unit: h,
		before: y,
		after: S,
		max: x,
		over: x !== null && S > x
	}, w = {
		from: {
			id: String(t.id),
			name: String(t.name ?? "")
		},
		to: {
			id: String(n.id),
			name: String(n.name ?? "")
		},
		rows: l.map((e) => ({
			itemId: e.itemId,
			name: e.name,
			type: e.type,
			quantity: e.quantity,
			fromBefore: e.fromBefore,
			fromAfter: e.fromAfter,
			toBefore: e.toBefore,
			toAfter: e.toAfter,
			merged: !!e.mergeWith,
			whole: e.whole
		})),
		wholeIds: u,
		partialIds: d,
		willUnequip: f,
		willUnattune: p,
		containers: m,
		weight: C
	};
	return {
		from: t,
		to: n,
		rows: l,
		wholeIds: u,
		partialIds: d,
		containers: m,
		willUnequip: f,
		willUnattune: p,
		weight: C,
		preview: w
	};
}
var Vr = () => typeof Or.foundry?.utils?.randomID == "function" ? String(Or.foundry.utils.randomID()) : Math.random().toString(36).slice(2).padEnd(16, "0").slice(0, 16);
async function Hr(e, t, n = !1) {
	let r = t(e?.from), i = t(e?.to), a = Br(e, r, i);
	if (!n) return a.preview;
	let o = Or.CONFIG?.Item?.documentClass ?? Or.Item5e;
	if (typeof o?.createWithContents != "function") throw Error("官方 Item5e.createWithContents 不可用");
	let s = i.sheet;
	if (typeof s?._onDropResetData != "function") throw Error("收到物品的人物没有官方人物表单实例");
	let c = {};
	for (let e of a.rows) {
		if (e.mergeWith) await e.mergeWith.update({ "system.quantity": e.toAfter }), c[e.itemId] = String(e.mergeWith.id);
		else {
			let t = await o.createWithContents([e.item], {
				keepId: !0,
				transformAll: async (t, n) => {
					let r = typeof t?.toObject == "function" ? t.toObject() : structuredClone(t), i = String(r._id ?? t?.id ?? "");
					r._id = Vr(), delete r.sort, r.flags?.["tavern-trpg"] && delete r.flags["tavern-trpg"].section, r.flags?.dnd5e && (delete r.flags.dnd5e.advancementOrigin, delete r.flags.dnd5e.advancementRoot), s._onDropResetData({}, r), P(n?.depth) === 0 && r.system && (r.system.quantity = e.quantity);
					let a = yr(r);
					return c[i] = a._id, a;
				}
			});
			if (!Array.isArray(t) || !t.length) throw Error(`没能把「${e.name}」交出去`);
			await i.createEmbeddedDocuments("Item", t, { keepId: !0 });
		}
		e.whole ? await e.item.delete({ deleteContents: !0 }) : await e.item.update({ "system.quantity": e.fromAfter });
	}
	let l = /* @__PURE__ */ new Map();
	for (let e of a.rows) {
		if (e.fromAfter > 0) {
			let t = r.items.get(e.itemId);
			if (!t || P(t.system?.quantity) !== e.fromAfter) throw Error("交出后原主人的数量不对");
		} else if (r.items.get(e.itemId)) throw Error("交出后原主人的物品还在");
		let t = c[e.itemId];
		if (!t) throw Error("交出的物品编号不完整");
		l.set(t, e.toAfter);
	}
	for (let [e, t] of l) {
		let n = i.items.get(e);
		if (!n || Math.max(1, P(n.system?.quantity, 1)) !== t) throw Error("交到新主人那里后数量不对");
	}
	if (a.wholeIds.some((e) => !c[e]) || a.partialIds.some((e) => !c[e])) throw Error("交出的物品编号不完整");
	return {
		...a.preview,
		mapping: c
	};
}
function Ur(e, t) {
	let n = (e) => t(e);
	return {
		previewGive: (t) => e([], () => Hr(t, n, !1)),
		giveItems: (t) => e([], () => Hr(t, n, !0), [.../* @__PURE__ */ new Set([t.from, t.to])])
	};
}
// src/rules/kernel/frame/author-classes.ts
var Wr = [
	"Config",
	"ConfigConsts",
	"VetoolsLinks",
	"Vetools",
	"SideDataInterfaces",
	"Dnd5eUtil",
	"UtilDamageTypes",
	"ImplementationRegistryImportList",
	"DataConverterClassSubclassFeature",
	"DataConverterFeat",
	"DataConverterOptionalfeature",
	"DataConverterRaceFeature",
	"DataConverterSpell",
	"DataConverterItem",
	"DataConverterRace",
	"DataConverterBackground",
	"DataConverterCreature",
	"DataConverterCreatureFeature",
	"DataConverterClass",
	"SourceUtil",
	"MiscUtil"
], Gr;
function Kr() {
	return Gr ??= (async () => {
		let e = await (await fetch(new URL("modules/plutonium/js/Bundle.js", document.baseURI))).text(), t = Object.getPrototypeOf(async () => void 0).constructor, n = await new t(`${e}\n;return { ${Wr.join(", ")} };`)();
		return n.Config._CONFIG_TEMP = {
			dataSources: { baseSiteUrl: new URL(".", document.baseURI).href },
			misc: { rulesVersion: "classic" }
		}, n.ConfigConsts.prePreInit({ implRegistryImportList: n.ImplementationRegistryImportList.get() }), n.Config._CONFIG = n.Config.api_getDefaults(), n.Config._CONFIG_PLAYER = n.Config._getDefaultPlayerConfig(), n.Vetools.prePreInit_preConfig(), n.VetoolsLinks.prePreInit_postConfig(), n.Vetools.prePreInit_postConfig(), n.UtilDamageTypes.init(), n.Dnd5eUtil.init(), n.Vetools.init(), n.SideDataInterfaces.init(), n;
	})();
}
var qr = globalThis, Jr;
function Yr() {
	return Jr ??= (async () => {
		let e = (await qr.game.modules.get("plutonium")?.api?.importer?.pGetImporter?.({ prop: "item" }))?.constructor?._DataConverter;
		if (!e?._getWeaponIdKey) throw Error("作者物品转换类不可用（Plutonium 物品导入器）");
		let t = qr.Parser, n = (qr.game?.settings?.get?.("dnd5e", "rulesVersion") === "modern" ? [
			t.SRC_XPHB,
			t.SRC_XDMG,
			t.SRC_PHB,
			t.SRC_DMG
		] : [
			t.SRC_PHB,
			t.SRC_DMG,
			t.SRC_XPHB,
			t.SRC_XDMG
		]).map((e) => String(e).toLowerCase()), r = qr.Renderer.get().baseUrl, [i, a] = await Promise.all([qr.DataUtil.loadJSON(`${r}data/items-base.json`), qr.DataUtil.loadJSON(`${r}data/items.json`)]), o = [...i?.baseitem ?? [], ...a?.item ?? []].filter((e) => n.includes(String(e.source).toLowerCase())).sort((e, t) => n.indexOf(String(e.source).toLowerCase()) - n.indexOf(String(t.source).toLowerCase())), s = /* @__PURE__ */ new Map();
		for (let t of o) {
			let n = String(t.name).toLowerCase(), r = {
				propDroppable: "item",
				source: String(t.source),
				hash: qr.UrlUtil.URL_TO_HASH_BUILDER[qr.UrlUtil.PG_ITEMS](t)
			};
			for (let t of /* @__PURE__ */ new Set([
				e._getWeaponIdKey({ nameLower: n }),
				e._getArmorShieldIdKey({ nameLower: n }),
				e._getToolIdKey({ nameLower: n })
			])) t && !s.has(t) && s.set(t, r);
		}
		return s;
	})();
}
// src/rules/kernel/frame/commands-combat.ts
var Xr = globalThis;
function Zr(e) {
	let t = e.system.spells;
	return t ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, {
		value: t.value ?? null,
		max: t.max ?? null,
		level: t.level ?? null,
		type: t.type ?? null
	}])) : null;
}
function Qr(e) {
	let t = e.concentration?.effects;
	return {
		effects: t ? [...t].map((e) => ({
			id: e.id,
			name: e.name,
			statuses: e.statuses ?? []
		})) : [],
		limit: e.system.attributes?.concentration?.limit ?? null
	};
}
function $r(e) {
	return {
		statuses: e.statuses ? [...e.statuses] : [],
		effects: e.effects.contents.map((e) => ({
			id: e.id,
			name: e.name,
			statuses: e.statuses ?? [],
			disabled: e.disabled
		}))
	};
}
function ei(e) {
	return {
		id: e.id,
		name: e.name,
		round: e.round,
		turn: e.turn,
		started: e.started,
		ended: e.ended,
		current: e.combatant?.actor?.id ?? null,
		combatants: e.combatants.contents.map((e) => ({
			id: e.id,
			actorId: e.actorId,
			name: e.actor?.name ?? e.name,
			initiative: e.initiative ?? null,
			defeated: e.isDefeated ?? !1
		}))
	};
}
function ti(e) {
	return {
		formula: e.formula ?? null,
		total: e.total ?? null,
		isCritical: e.isCritical ?? null,
		isFumble: e.isFumble ?? null,
		dice: e.dice?.map((e) => ({
			faces: e.faces,
			results: e.results?.map((e) => e.result)
		})) ?? []
	};
}
function ni(e, t) {
	let n = null, r = () => n ?? Xr.game.combat, i = () => {
		let e = r();
		if (!e) throw Error("No active combat");
		return e;
	};
	return {
		combatStart: (t, r = []) => e(r, async () => {
			let e = await Xr.CONFIG.Combat.documentClass.create({
				name: "Kernel encounter",
				combatants: t.map((e) => ({ actorId: e }))
			});
			return await e.rollInitiative(e.combatants.map((e) => e.id), { dialog: !1 }), await e.startCombat(), n = e, ei(e);
		}, t),
		combatNext: (t = []) => e(t, async () => {
			let e = i();
			return await e.nextTurn(), ei(e);
		}),
		combatEnd: () => e([], async () => {
			let e = i();
			await e.endCombat();
			let t = ei(e);
			return n = null, t;
		}),
		cast: (n, r, i, a = [], o = {}) => e(a, async () => {
			let e = t(n), a = e.items.get(r, { strict: !0 }), s = a.system.activities?.get(i);
			if (!s) throw Error(`Item has no activity: ${i}`);
			let c = await s.use(o, { configure: !1 }, { create: !1 });
			return {
				item: Je(a),
				activity: {
					id: s.id,
					name: s.name,
					type: s.type
				},
				slots: Zr(e),
				concentration: Qr(e),
				effects: (c?.effects ?? []).map((e) => ({
					id: e.id,
					name: e.name,
					statuses: e.statuses ?? []
				})),
				message: c?.message ? {
					title: c.message.title ?? null,
					type: c.message.type ?? null
				} : null,
				deltas: c?.updates?.actor ?? null
			};
		}, [n]),
		condition: (n, r, i = !0) => e([], async () => {
			let e = t(n);
			return await e.toggleStatusEffect(r, { active: i }), $r(e);
		}, [n]),
		concentrationCheck: (n, r, i = []) => e(i, async () => {
			let e = t(n);
			if (!e.concentration?.effects?.size) return {
				dc: null,
				skipped: "not concentrating",
				concentration: Qr(e)
			};
			let i = e.getConcentrationDC(r), a = await e.rollConcentration({ target: i }, { configure: !1 }, { create: !1 }), o = a?.[0] ?? null, s = o ? o.total >= i : null;
			return s === !1 && await e.endConcentration(), {
				dc: i,
				success: s,
				rolls: (a ?? []).map(ti),
				concentration: Qr(e)
			};
		}, [n]),
		concentration: (n) => e([], async () => Qr(t(n)), [n])
	};
}
// src/rules/kernel/frame/monster-links.ts
var ri = /^Actor\.[^.]+\.Item\.([^.]+)$/;
function ii(e) {
	return (e?.items ?? []).map((e) => ({
		id: e?._id ? String(e._id) : null,
		name: String(e?.name ?? "")
	}));
}
async function ai(e, t) {
	let n = [...e?.items?.contents ?? []];
	if (!n.length || n.length !== t.length) return 0;
	let r = /* @__PURE__ */ new Map();
	if (t.forEach((e, t) => {
		e.id && n[t]?.name === e.name && r.set(e.id, String(n[t].id));
	}), !r.size) return 0;
	let i = [];
	for (let t of n) {
		let n = {};
		for (let i of t.system?.activities ?? []) {
			let t = ri.exec(String(i.spell?.uuid ?? "")), a = t ? r.get(t[1]) : void 0;
			a && (n[`system.activities.${i.id}.spell.uuid`] = `${e.uuid}.Item.${a}`);
		}
		Object.keys(n).length && i.push({
			_id: t.id,
			...n
		});
	}
	return i.length && await e.updateEmbeddedDocuments("Item", i), i.length;
}
// src/rules/kernel/frame/commands-monsters.ts
var oi = globalThis;
function si(e) {
	return Object.fromEntries(Object.entries(e.abilities ?? {}).map(([e, t]) => [e, {
		value: t.value ?? null,
		mod: t.mod ?? null,
		save: t.save?.value ?? t.save ?? null,
		proficient: t.proficient ?? null
	}]));
}
function ci(e) {
	return Object.fromEntries(Object.entries(e.skills ?? {}).map(([e, t]) => [e, {
		total: t.total ?? null,
		passive: t.passive ?? null,
		proficient: t.proficient ?? null
	}]));
}
function li(e) {
	return e ? Array.isArray(e) ? e : typeof e[Symbol.iterator] == "function" ? [...e] : Object.values(e) : [];
}
function ui(e) {
	return {
		id: e.id ?? e._id ?? null,
		name: e.name,
		type: e.type,
		activities: li(e.system?.activities).map((e) => ({
			id: e.id ?? e._id,
			type: e.type,
			name: e.name
		})),
		uses: e.system?.uses?.max ? {
			max: e.system.uses.max,
			spent: e.system.uses.spent ?? null
		} : null
	};
}
function di(e) {
	let t = e.toObject ? e.toObject() : e, n = e.system ?? t.system ?? {}, r = e.items?.contents ?? e.items ?? t.items ?? [];
	return {
		name: e.name ?? t.name,
		type: e.type ?? t.type,
		ac: n.attributes?.ac?.value ?? null,
		hp: n.attributes?.hp ? {
			value: n.attributes.hp.value ?? null,
			max: n.attributes.hp.max ?? null
		} : null,
		abilities: si(n),
		skills: ci(n),
		cr: n.details?.cr ?? null,
		legendary: {
			actions: n.resources?.legact ? {
				value: n.resources.legact.value ?? null,
				max: n.resources.legact.max ?? null
			} : null,
			resistances: n.resources?.legres ? {
				value: n.resources.legres.value ?? null,
				max: n.resources.legres.max ?? null
			} : null
		},
		items: [...r].map(ui),
		validation: e.validationFailures ?? []
	};
}
async function fi(e) {
	let t = await M("monster", e);
	return {
		status: "complete",
		entity: {
			name: e.name,
			source: e.source
		},
		...di(t)
	};
}
function pi(e) {
	return {
		importMonster: (t) => e([], async () => fi(t)),
		importMonsters: (t) => e([], async () => {
			let e = [];
			for (let n of t) try {
				e.push(await fi(n));
			} catch (t) {
				e.push({
					status: "error",
					entity: {
						name: n.name,
						source: n.source
					},
					error: t instanceof Error ? t.message : String(t)
				});
			}
			return e;
		}),
		rebuildMonster: (t) => e([], async () => {
			let e;
			e = t.data ? structuredClone(t.data) : await M("monster", t.entry);
			let n = ii(e);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let r = oi.CONFIG.Actor.documentClass, i = t.id ? await r.create({
				...e,
				_id: t.id,
				name: t.name
			}, { keepId: !0 }) : await r.create({
				...e,
				name: t.name
			});
			await ai(i, n);
			let a = i.toObject();
			return await Dt(i, t.state), {
				status: "complete",
				id: i.id,
				...di(i),
				data: i.toObject(),
				base: a
			};
		}, [], { steady: !0 }),
		importMonsterData: (t) => e([], async () => ({
			status: "complete",
			data: await M("monster", t)
		})),
		createActorFromData: (t) => e([], async () => {
			let e = structuredClone(t), n = ii(e);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let r = await oi.CONFIG.Actor.documentClass.create(e);
			return await ai(r, n), {
				status: "complete",
				id: r.id,
				...di(r)
			};
		}),
		importMonsterActor: (t) => e([], async () => {
			let e = await M("monster", t), n = ii(e);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let r = await oi.CONFIG.Actor.documentClass.create(e);
			return await ai(r, n), {
				status: "complete",
				id: r.id,
				...di(r)
			};
		})
	};
}
// src/rules/kernel/frame/origin-guard.ts
function mi(e) {
	let t = (t) => e.items.filter((e) => e.type === t).length;
	return {
		race: t("race"),
		background: t("background"),
		raceId: String(e.system?.details?.race ?? ""),
		backgroundId: String(e.system?.details?.background ?? "")
	};
}
function hi(e, t, n) {
	let r = mi(e);
	if (t.race > 0 && r.race === 0 || t.background > 0 && r.background === 0 || t.raceId && !r.raceId && t.race > 0 || t.backgroundId && !r.backgroundId && t.background > 0) throw Error(`${n}会让这个人物的种族 / 背景丢失，已取消，人物没有改动`);
}
// src/rules/kernel/spell-source.ts
function gi(e, t, n) {
	let r = String(n ?? "").trim();
	return r ? e.flatMap((e) => {
		let n = String(e?._id ?? e?.id ?? "");
		return !n || t.has(n) || e?.type !== "spell" || String(e.system?.sourceItem ?? "").trim() ? [] : [{
			_id: n,
			"system.sourceItem": r
		}];
	}) : [];
}
function _i(e, t) {
	return e.flatMap((e) => {
		let n = String(e?._id ?? e?.id ?? "");
		return !n || t.has(n) || e?.type !== "spell" || e?.system?.linkedActivity ? [] : [{
			_id: n,
			"flags.tavern-trpg.manual": !0
		}];
	});
}
function vi(e) {
	if (e.type && e.type !== "spell") return;
	let t = e.flags ??= {}, n = t["tavern-trpg"] ??= {};
	n.manual = !0;
}
// src/rules/kernel/frame/commands-add.ts
var yi = globalThis;
function bi(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
async function xi(e, t) {
	let n = e.items.get(t);
	if (!n) throw Error(`人物身上没有这件：${t}`);
	let r = hr().forDeletedItem(e, t, { automaticApplication: !0 });
	if (r.steps.length) {
		let e = await Sr(r, void 0);
		return e.finished ? null : e.step;
	}
	return await n.delete(), null;
}
async function Si(e, t) {
	let n = e.items.get(t);
	if (n?.type === "class") {
		let t = e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === n.system?.identifier);
		if (t) {
			let n = await xi(e, t.id);
			if (n) return n;
		}
	}
	return xi(e, t);
}
function Ci(e, t) {
	return {
		addToActor: (n, r) => e([], async () => {
			let e = t(n), i = e.sheet;
			if (!i?._onDropSingleItem) throw Error(`人物 ${n} 没有官方人物表单实例`);
			let a = [];
			for (let t of r) {
				let n = yr(vr(t.data ? structuredClone(t.data) : await M(t.prop, t.entry)));
				n.system ??= {}, t.prop === "spell" && vi(n);
				let r = new Set(e.items.map((e) => e.id)), o = hr().forNewItem(e, n, { automaticApplication: !0 });
				if (o.steps.length) {
					let e = await Sr(o, t.choices, { strict: !1 });
					if (!e.finished) return {
						kernelStatus: "pending",
						reason: "add-step-not-complete",
						step: e.step,
						pending: { step: e.step }
					};
				} else {
					let t = await i._onDropSingleItem({ target: yi.document.createElement("div") }, n);
					if (t === !1 || t === void 0) continue;
					let r = await e.createEmbeddedDocuments("Item", [t], { keepId: !0 });
					a.push(...r.map((e) => e.toObject()));
				}
				for (let t of e.items) !r.has(t.id) && bi(t) && a.push(t.toObject());
			}
			return {
				..._r(e),
				added: a
			};
		}, [n]),
		removeItem: (n, r) => e([], async () => {
			let e = t(n), i = e.items.get(r);
			if (!i) throw Error(`人物身上没有这件：${r}`);
			let a = i.type, o = String(i.system?.identifier ?? ""), s = String(i.system?.classIdentifier ?? ""), c = String(i.system?.identifier ?? ""), l = mi(e), u = await Si(e, r);
			return u ? {
				kernelStatus: "pending",
				reason: "remove-step-not-complete",
				step: u,
				pending: { step: u }
			} : (a === "class" && o ? await pr(e, o, 0) : a === "subclass" && s && await pr(e, s, 0, !1, Infinity, c), (a === "class" || a === "subclass") && hi(e, l, "删除这个职业"), {
				..._r(e),
				removed: r
			});
		}, [n])
	};
}
// src/rules/kernel/frame/creature-type.ts
var wi = globalThis, Ti = "creatureTypeSource";
function Ei(e) {
	return {
		value: String(e?.value ?? ""),
		subtype: String(e?.subtype ?? ""),
		custom: String(e?.custom ?? ""),
		...e && typeof e == "object" && "swarm" in e ? { swarm: String(e.swarm ?? "") } : {}
	};
}
function Di(e, t, n) {
	let r = e.flags?.["tavern-trpg"]?.[Ti];
	if (r && typeof r.value == "string") return Ei(r);
	let i = e.flags?.plutonium;
	if (!i?.hash || !i.source) return null;
	let a = n ? wi.UrlUtil.PG_RACES : wi.UrlUtil.PG_BESTIARY, o = wi.UrlUtil.URL_TO_HASH_BUILDER[a], s = t.find((e) => e?.name && e.source === i.source && o?.(e) === i.hash);
	if (!s) return null;
	if (n) {
		let e = j?.DataConverterRace?._getRaceType(s, {});
		return e ? Ei(e) : null;
	}
	if (s.type == null) return null;
	let c = wi.Parser.monTypeToFullObj(s.type), l = c.types[0];
	return c.types.length === 1 && l in wi.CONFIG.DND5E.creatureTypes ? Ei({
		value: l,
		subtype: c.tags.join(", ").toTitleCase(),
		swarm: j?.VET_SIZE_TO_ABV?.[c.swarmSize]
	}) : Ei({
		value: "",
		custom: c.asText,
		swarm: ""
	});
}
// src/rules/kernel/frame/commands-batch.ts
var Oi = globalThis;
function ki(e, t) {
	let n = structuredClone(e);
	delete n._id;
	for (let e of n.items ?? []) delete e._id;
	for (let e of n.effects ?? []) delete e._id;
	let r = n.system?.details?.type;
	if (r && typeof r == "object") {
		let e = n.flags ??= {}, t = e["tavern-trpg"] ??= {};
		t[Ti] = Ei(r);
	}
	return t && (n.name = t), n;
}
function Ai(e) {
	return { createActorsBatch: (t) => e([], async () => {
		let e = [], n = [];
		for (let r of t) {
			let t = r.data ?? await M(r.prop, r.entry);
			n.push(ii(t)), e.push(ki(t, r.name));
		}
		let r = await Oi.CONFIG.Actor.documentClass.createDocuments(e);
		for (let e = 0; e < r.length; e++) await ai(r[e], n[e] ?? []);
		return r.map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			data: e.toObject()
		}));
	}) };
}
// src/rules/kernel/frame/build-extras.ts
var ji = globalThis, Mi = (e) => (t) => ji.UrlUtil.URL_TO_HASH_BUILDER[e](t), Ni = (e, t) => new Map(e.map((e) => [t(e.entry), e])), Pi = [{
	field: "featProgression",
	kind: "feat",
	primer: "DataPrimerFauxFeatureClassSubclassFeat"
}, {
	field: "optionalfeatureProgression",
	kind: "optionalfeature",
	primer: "DataPrimerFauxFeatureClassSubclassOptionalfeature"
}];
function Fi(e, t) {
	let n = "dataSources", r = "isGmUseBlocklist", i = e.Config.get(n, r);
	e.Config.setTemp(n, r, !1, { isSkipPermissionCheck: !0 });
	try {
		return t();
	} finally {
		e.Config.setTemp(n, r, i, { isSkipPermissionCheck: !0 });
	}
}
function Ii(e, t) {
	let n = t === "classFeature" ? ji.DataUtil.class.unpackUidClassFeature : ji.DataUtil.class.unpackUidSubclassFeature;
	return (e[`${t}s`] ?? []).flat(Infinity).map((e) => {
		let r = e?.[t] ?? e;
		return typeof r == "string" ? {
			...n.call(ji.DataUtil.class, r),
			...typeof e == "object" ? e : {},
			[t]: r
		} : e;
	});
}
function Li(e, t, n, r, i, a) {
	let o = structuredClone(t.entry);
	if (o.classFeatures = Ii(o, "classFeature"), o.subclasses = [], e.Charactermancer_Class_Util.getAllFeatures(o).find((e) => e.gainSubclassFeature)?.level === r) {
		let e = new Set([o, a].filter(Boolean).map((e) => ji.UrlUtil.URL_TO_HASH_BUILDER.class(e))), s = (n.subclass ?? []).filter((t) => [t.entry, t.local].filter(Boolean).some((t) => e.has(ji.UrlUtil.URL_TO_HASH_BUILDER.class({
			name: t.className,
			source: t.classSource
		}))));
		i.extras.push({
			id: `${t.refKey}|subclass|${r}`,
			kind: "subclass",
			title: o.subclassTitle ? d(String(o.subclassTitle)) : O(ji.game.i18n.localize("DND5E.ADVANCEMENT.Subclass.Title")),
			count: 1,
			candidates: s.map(({ key: e }) => ({ key: e }))
		});
	}
}
function Ri(e, t, n, r, i) {
	let a = t.entry;
	for (let { field: o, kind: s, primer: c } of Pi) {
		if (!a[o]?.length) continue;
		let l = new e[c](), f = Mi(s), p = Ni(n[s] ?? [], f), m = l._addFauxFeatureFeatures_getFauxFeature, h = 0;
		l._addFauxFeatureFeatures_getFauxFeature = function(...e) {
			let n = m.apply(this, e);
			return n.level === r && e[5] > 0 && (e[6].length ? i.blocked.push(u("{0}：这组包含固定选项，暂时无法在这里应用", d(String(n.name)))) : i.extras.push({
				id: `${t.refKey}|${o}|${r}|${h++}`,
				kind: s,
				title: d(String(n.name)),
				count: e[5],
				candidates: n.linkedEntityInfos.flatMap(({ entity: e }) => {
					let t = p.get(f(e));
					return t ? [{ key: t.key }] : [];
				})
			})), n;
		};
		let g = {
			...structuredClone(a),
			subclasses: []
		};
		if (t.prop === "class" && (g.classFeatures = Ii(g, "classFeature")), t.prop === "subclass") {
			g.subclassFeatures = Ii(g, "subclassFeature");
			let t = {
				name: g.className,
				source: g.classSource,
				subclasses: [g]
			};
			Fi(e, () => l.addFauxFeatureFeatures([t], [...p.values()].map(({ entry: e }) => e)));
		} else t.prop === "class" && Fi(e, () => l.addFauxFeatureFeatures([g], [...p.values()].map(({ entry: e }) => e)));
	}
}
async function zi(e, t, n, r, i) {
	let a = t.entry.feats;
	if (e.StatGenUtilAdditionalFeats.isNoChoice(a)) return;
	if (a.length !== 1) {
		i.blocked.push(u("专长有多套备选方案，建卡暂时无法在方案间切换"));
		return;
	}
	let o = await r(), s = Ni(n, Mi("feat")), l = new e.Charactermancer_AdditionalFeatsSelect({
		available: a,
		modalFilterFeats: o,
		modalFilterSpells: {},
		availableProficiencyManager: {}
	});
	l._render_renderPtStatic = () => void 0, l._render_renderPtChooseFromFilter = ({ count: e, filterExpression: n, titleNote: r, featsAdditionType: a }) => {
		let l = o.getEntitiesMatchingFilterExpression({ filterExpression: n }), u = r ? [...new Set(l.map((e) => e.category).filter((e) => !!e))] : [], d = D([c(ji.Parser.getPropDisplayName("feat"), [
			"Parser",
			"CAT_ID_TO_FULL",
			String(ji.Parser.CAT_ID_FEAT)
		]), ...u.map((e) => c(ji.Parser.featCategoryToFull(e), [
			"Parser",
			"FEAT_CATEGORY_TO_FULL",
			e
		]))], " · ");
		i.extras.push({
			id: `${t.refKey}|feats|${a}`,
			kind: "feat",
			title: d,
			count: e,
			candidates: l.flatMap((e) => {
				let t = s.get(Mi("feat")(e));
				return t ? [{ key: t.key }] : [];
			})
		});
	};
	let d = e.veE(document.createElement("div"));
	l._hk_ixSet_renderPts({
		stgGroupLeft: d,
		stgGroupRight: d,
		featSet: a[0]
	});
}
function Bi(e, t, n, r) {
	t.candidates = t.candidates.filter((t) => {
		let i = r.get(t.key)?.entry, a = i?.prerequisite;
		if (!Array.isArray(a) || !a.length) return !0;
		let [o] = a;
		if (a.length === 1 && typeof o?.level == "number" && Object.keys(o).length === 1) {
			let t = e.UtilDataConverter.getPrerequisiteLevelNumber({ prereqs: a });
			return new ji.CONFIG.Item.documentClass({
				name: i?.name,
				type: "feat",
				system: { prerequisites: { level: t } }
			}).system.assertPrerequisites(n) === !0;
		}
		return t.needsCheck = !0, !0;
	});
}
async function Vi(e, t, n, r) {
	if (!j) throw Error("此版本 Plutonium 缺少建卡选择入口");
	let i = j, a = t.feat ?? [], o = new Map(Object.values(t).flat().map((e) => [e.key, e])), s, c = () => s ??= i.Charactermancer_AdditionalFeatsSelect._pGetUserInput_pGetModalFilterFeats({ allData: { feat: a.map(({ entry: { prerequisite: e, ...t } }) => t) } }), l = [];
	for (let s of e) {
		let e = {
			refKey: s.refKey,
			extras: [],
			blocked: []
		};
		s.prop === "class" && Li(i, s, t, 1, e, r[s.refKey]), (s.prop === "class" || s.prop === "subclass") && Ri(i, s, t, 1, e), s.entry.feats?.length && await zi(i, s, a, c, e);
		for (let t of e.extras) Bi(i, t, n, o);
		l.push(e);
	}
	return l;
}
// src/rules/kernel/frame/advancement-title.ts
function Hi(e) {
	let t = (e?.constructor?.typeName ?? e?.type) === "Trait" ? bt(e) : null, n = e?._source?.name || e?._source?.title, r = e?.name ?? e?.title;
	return t ? O(t) : n ? d(String(n), rt(String(n))) : r ? O(String(r)) : null;
}
// src/rules/kernel/frame/commands-options.ts
var Ui = (e, t = []) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.children ? Ui(n.children, [...t, O(String(n.label ?? e))]) : [{
	value: e,
	label: String(n?.label ?? e),
	path: t
}]), Wi = {
	Trait: async (e, t, n) => {
		let { available: r } = await e.unfulfilledChoices(), a = r.filter((e) => e.type === "grant").flatMap((e) => Ui(e.choices)), o = /* @__PURE__ */ new Map();
		for (let e of r.filter((e) => e.type === "choice")) {
			let t = o.get(e.choiceIdx) ?? {
				count: 0,
				options: Ui(e.choices)
			};
			t.count++, o.set(e.choiceIdx, t);
		}
		let s = a[0]?.value ?? [...o.values()][0]?.options[0]?.value, c = n.get(e.id), l = c?.choices.length ? c.choices : void 0;
		if (!o.size && !l) return null;
		let u = [...o.values()], d = await kn([...a, ...u.flatMap((e) => e.options)].map((e) => e.value)), f = (e) => {
			let t = c?.names.get(e.value) ?? (d[e.value] ? i(e.label, d[e.value], !0) : O(e.label)), n = t.$t === "name" ? t.ids : [];
			return {
				...e,
				label: t,
				...n.length === 1 ? { author: n[0] } : {}
			};
		};
		return {
			kind: "trait",
			trait: e.configuration?.type ?? s?.split(":")[0] ?? null,
			grants: a.map(f),
			slots: u.map((e) => ({
				...e,
				options: e.options.map(f)
			})),
			...l ? { plans: l } : {}
		};
	},
	AbilityScoreImprovement: async (e, t) => wt(e, t)
}, Gi = /* @__PURE__ */ new Set([
	"HitPoints",
	"ScaleValue",
	"Size",
	"ItemGrant",
	"Subclass"
]);
async function Ki(e, t = [], n, r) {
	let i = [];
	for (let a of e.steps) {
		let e = a.flow?.advancement;
		if (!e) continue;
		let o = e.constructor?.typeName ?? e.type, s = await a.flow.getAutomaticApplicationValue?.() !== !1, l = null, u = !1, d = t.find((t) => t.id === e.id && (t.level ?? null) === (a.flow.level ?? null))?.value;
		Wi[o] ? l = await Wi[o](r.get(e.id) ?? e, d, n) : !s && !Gi.has(o) && (u = !0);
		let f = Hi(e), p = o === "Trait" && e.hint ? D(String(e.hint).split("\n").map((e) => c(e, qn(e))), "\n") : void 0;
		i.push({
			id: e.id,
			level: a.flow.level ?? null,
			type: o,
			title: f,
			...p ? { hint: p } : {},
			automatic: s,
			options: l,
			...u ? { unsupported: !0 } : {}
		});
	}
	return i;
}
function qi(e) {
	return { buildOptions: (t) => e([], async () => {
		let e = [];
		for (let n of t.items) e.push({
			...n,
			data: n.data ?? await M(n.prop, n.entry)
		});
		let n = [], r = await Er("选项预览", e, [], t.choices ?? {}, {
			strict: !1,
			picks: t.picks,
			blank: t.blank,
			traitScope: t.traitScope,
			onManager: async ({ manager: e, key: t, unsupported: r, picks: i, traitPlans: a, expertise: o }) => {
				n.push({
					refKey: t,
					steps: await Ki(e, i, a, o),
					unsupported: r
				});
			}
		}), i = r.actor ?? r.created;
		try {
			let e = t.extraPools && Object.keys(t.extraPools).length ? await Vi(t.items, t.extraPools, i, t.local ?? {}) : [], a = new Map(n.map((e) => [e.refKey, e]));
			return {
				items: e.length ? e.map((e) => ({
					steps: [],
					unsupported: [],
					...a.get(e.refKey),
					...e
				})) : n,
				complete: !r.pending && !r.missingTraits.length,
				abilities: {
					initial: r.initial,
					auto: Tr(i),
					cap: globalThis.CONFIG?.DND5E?.maxAbilityScore ?? null,
					labels: Object.fromEntries(Object.entries(pt("abilities")).map(([e, t]) => [e, O(t)]))
				}
			};
		} finally {
			await (r.actor ?? r.created)?.delete?.();
		}
	}) };
}
// src/rules/kernel/frame/registry-keys.ts
var Ji = globalThis, Yi = null, Xi = (e) => typeof e?.label == "string" ? e.label : typeof e?.name == "string" ? e.name : typeof e?.labels?.title == "string" ? e.labels.title : null;
function Zi(e, t = []) {
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) t.push([n, r]), r?.children && Zi(r.children, t);
	return t;
}
function Qi() {
	let e = (e) => typeof e == "string" ? e : Xi(e);
	Yi = {
		tables: Object.fromEntries(Object.entries(Ji.CONFIG.DND5E ?? {}).map(([t, n]) => [t, Object.fromEntries(Zi(n).flatMap(([t, n]) => {
			let r = e(n);
			return r ? [[t, r]] : [];
		}))])),
		statuses: Object.fromEntries((Ji.CONFIG.statusEffects ?? []).filter((e) => typeof e?.name == "string").map((e) => [e.id, e.name]))
	};
}
var $i = () => Yi !== null, ea = null;
function ta(e) {
	let t = Ji.game.i18n, n = ea;
	if (!n || n.i18n !== t) {
		let e = /* @__PURE__ */ new Map(), r = (t, n) => {
			for (let [i, a] of Object.entries(t ?? {})) typeof a == "string" ? e.set(a, [...e.get(a) ?? [], [...n, i].join(".")]) : a && typeof a == "object" && r(a, [...n, i]);
		};
		r(t.translations, []), r(t._fallback, []), n = ea = {
			i18n: t,
			byText: e
		};
	}
	return (n.byText.get(e) ?? []).filter((e) => t.has(e));
}
function F(e, t) {
	return it([.../* @__PURE__ */ new Set([...t && Ji.game.i18n.has(t) ? [t] : [], ...ta(e)])], e);
}
function I(e, t) {
	let n = {};
	for (let [r, i] of Zi(t)) {
		let t = Yi?.tables[e]?.[r] ?? null, a = t && Ji.game.i18n.has(t) ? t : null, o = typeof i == "string" ? i : Xi(i);
		if (!o || !a && typeof i == "string") continue;
		let s = F(a ? Ji.game.i18n.localize(a) : o, a);
		s && (n[r] = s);
	}
	return n;
}
function na() {
	return Yi ? /* @__PURE__ */ new Set([...Object.values(Yi.tables).flatMap((e) => Object.keys(e)), ...Object.keys(Yi.statuses)]) : /* @__PURE__ */ new Set();
}
var ra = (e) => Yi?.statuses[e] ?? null, ia = globalThis;
function aa(e, t, n) {
	let r = [], i = [], a = [], o = (e) => String(ia.UrlUtil.encodeForHash(e)), s = n.replace(/\s*\.\.\.$/, "").trim().toLowerCase(), c = (e, n, l, u = !1) => {
		if (Array.isArray(e)) e.forEach((e, t) => c(e, n, [...l, t], u));
		else if (typeof e == "string") u && s.length >= 8 && String(ia.Renderer.stripTags(e)).trim().toLowerCase().startsWith(s) && a.push({
			entry: n,
			path: l
		});
		else if (e && typeof e == "object") {
			if (l.length && typeof e.name == "string") {
				let a = String(ia.Renderer.stripTags(e.name)), s = a.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s*[.?!]$/, ""), c = j?.UtilEntityBackgroundFeature?._getEntityAliases_name_noFeature?.({ name: a }) ?? null;
				t.startsWith(`${o(a)}_`) ? r.push({
					entry: n,
					path: [...l, "name"]
				}) : (s !== a && t.startsWith(`${o(s)}_`) || c && t.startsWith(`${o(c)}_`)) && i.push({
					entry: n,
					path: [...l, "name"]
				});
			}
			for (let [t, r] of Object.entries(e)) r && typeof r == "object" && c(r, n, [...l, t], e.type === "list" && t === "items");
		}
	};
	return e.forEach((e, t) => c(e, t, [])), r.length ? r.length === 1 ? r[0] : null : i.length ? i.length === 1 ? i[0] : null : a.length === 1 ? a[0] : null;
}
function oa(e) {
	if (e?.type !== "spell" || e.flags?.plutonium || !e.flags?.dnd5e?.cachedFor) return null;
	let t = String(e.system?.source?.rules ?? ""), n = ia.Parser, r = ia.UrlUtil, i = t === "2024" ? n?.SRC_XPHB : t === "2014" ? n?.SRC_PHB : null, a = r?.URL_TO_HASH_BUILDER?.[r?.PG_SPELLS];
	return i && e.name && typeof a == "function" ? {
		propDroppable: "spell",
		source: String(i),
		hash: String(a({
			name: String(e.name),
			source: i
		}))
	} : null;
}
function L(e, t) {
	let n = e.flags?.plutonium, r = n && !n.propDroppable && typeof n.page == "string" && n.page.endsWith(".html") ? ia.UrlUtil?.PAGE_TO_PROPS?.[n.page]?.[0] : null, a = n && !n.propDroppable && typeof n.page == "string" && !n.page.endsWith(".html") && typeof ia.UrlUtil?.URL_TO_HASH_BUILDER?.[n.page] == "function" ? n.page : null, o = r ? {
		...n,
		propDroppable: r
	} : a ? {
		...n,
		propDroppable: a
	} : n, s = !!o?.propDroppable && typeof o.page == "string" && o.page.endsWith(".html") && !o.isDirectImport, c = e.flags?.["tavern-trpg"]?.named === !0;
	if (o?.propDroppable && typeof o.hash == "string") {
		let n = {
			propDroppable: o.propDroppable,
			...o.source ? { source: o.source } : {},
			hash: o.hash
		};
		if (c) return {
			name: _(String(e.name ?? "")),
			author: n
		};
		if (a) {
			let r = aa(t, o.hash, String(e.name ?? ""));
			return {
				name: x(e.name, n, r ? d(e.name, void 0, r) : F(String(e.name ?? ""), null) ?? d(e.name, lt(String(e.name ?? "")))),
				author: n
			};
		}
		return {
			name: s ? d(e.name, x(e.name, n, F(String(e.name ?? ""), null) ?? lt(String(e.name ?? "")))) : i(e.name, n),
			author: n
		};
	}
	let l = oa(e);
	if (l) return {
		name: c ? _(String(e.name ?? "")) : x(e.name, l, F(String(e.name ?? ""), null) ?? d(e.name, lt(String(e.name ?? "")))),
		author: l
	};
	if (c) return { name: _(String(e.name ?? "")) };
	let u = typeof o?.hash == "string" ? aa(t, o.hash, String(e.name ?? "")) : null;
	return u ? { name: d(e.name, void 0, u) } : { name: F(String(e.name ?? ""), null) ?? d(e.name, lt(String(e.name ?? ""))) };
}
// src/rules/kernel/frame/feature-source.ts
function sa(e, t) {
	let [n, r] = String(e.flags?.dnd5e?.advancementOrigin ?? e.flags?.dnd5e?.advancementRoot ?? "").split("."), i = n ? [...t.items].find((e) => e.id === n) : null;
	if (!i) return null;
	let a = (e) => L(e, []).name, o = Number(i.advancement?.byId?.[r]?.level);
	if (i.type === "class") return o > 0 ? u("{0} {1}", a(i), _(String(o))) : a(i);
	if (i.type === "subclass") {
		let e = [...t.items].find((e) => e.type === "class" && e.system?.identifier === i.system?.classIdentifier);
		return e && o > 0 ? u("{0} {1}（{2}）", a(e), _(String(o)), a(i)) : o > 0 ? u("{0} {1}", a(i), _(String(o))) : a(i);
	}
	return a(i);
}
function ca(e, t) {
	let n = e.flags?.plutonium?.hash;
	if (typeof n != "string" || e.flags?.["tavern-trpg"]?.described === !0) return null;
	let r = aa(t, n, String(e.name ?? ""));
	if (!r || r.path[r.path.length - 1] !== "name") return null;
	let i = r.path.slice(0, -1), a = i.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, t[r.entry]), o = (Array.isArray(a?.entries) ? a.entries : []).flatMap((e, t) => typeof e == "string" && e.trim() ? [d(e, void 0, {
		entry: r.entry,
		path: [
			...i,
			"entries",
			t
		]
	})] : []);
	return o.length ? D(o, "\n\n") : null;
}
// src/rules/kernel/frame/activity-cost.ts
var la = globalThis, ua = (e) => e ? Array.isArray(e) ? e : typeof e == "object" && typeof e[Symbol.iterator] == "function" ? [...e] : typeof e == "object" ? Object.values(e) : [] : [];
function da(e) {
	let t = e?.max;
	if (t == null || t === "") return null;
	let n = Number(t);
	if (!Number.isFinite(n) || n <= 0) return null;
	let r = e?.value;
	return {
		left: r != null && r !== "" && Number.isFinite(Number(r)) ? Number(r) : Math.max(0, n - Number(e?.spent ?? 0)),
		max: n
	};
}
function fa(e, t) {
	let n = typeof e?.value == "string" ? e.value.trim() : "";
	if (n) return n;
	let r = String(t?.formula ?? "").trim();
	return r.replace(/^0\s*\+\s*/, "") || r;
}
function pa(e, t, n, r) {
	let i = String(e?.type ?? "");
	if (i !== "itemUses" && i !== "activityUses" || e.combatOnly && !n?.inCombat) return null;
	let a = t?.item ?? null, o, s, c = "item", l = null, u;
	if (i === "itemUses") {
		let t = String(e.target ?? "").trim();
		if (o = t ? n?.items?.get?.(t) : a, !o) return null;
		u = o.system?.uses;
	} else {
		if (c = "activity", s = t, o = a, !o || !s) return null;
		l = String(s.id ?? s._id ?? ""), u = s.uses;
	}
	let d = da(u);
	if (!d) return null;
	let f, p = "";
	if (typeof e.resolveCost == "function") {
		let t = e.resolveCost({ evaluate: !1 });
		t?.isDeterministic ? f = Number(t.evaluateSync().total) : (f = null, p = fa(e, t));
	} else {
		let t = String(e.value ?? "").trim();
		/[dD]/.test(t) ? (f = null, p = t) : f = Number(t || 0);
	}
	if (f !== null && (!Number.isFinite(f) || f <= 0)) return null;
	let m = String(o.id ?? ""), h = m === String(r ?? "");
	return {
		kind: c,
		itemId: m,
		activityId: l,
		poolName: L(o, []).name,
		poolType: String(o.type ?? ""),
		amount: f,
		formula: p,
		left: d.left,
		max: d.max,
		own: h,
		enough: f === null ? d.left > 0 : d.left >= f
	};
}
function ma(e) {
	let t = e?.item ?? null, n = e?.actor ?? t?.actor ?? null, r = String(t?.id ?? ""), i = r || "未知物品", a = /* @__PURE__ */ new Map(), o = (e) => {
		let t = ua(e?.consumption?.targets);
		for (let o of t) try {
			let t = pa(o, e, n, r);
			if (!t) continue;
			let i = `${t.kind}:${t.itemId}:${t.activityId ?? ""}`, s = a.get(i);
			if (!s) {
				a.set(i, {
					...t,
					formulas: t.amount === null ? [t.formula] : [],
					dice: t.amount === null
				});
				continue;
			}
			t.amount === null ? (s.dice = !0, s.formulas = [...s.formulas, t.formula], s.amount = null) : s.amount === null ? s.formulas = [...s.formulas, t.formula] : s.amount += t.amount, s.enough = s.amount === null ? s.left > 0 : s.left >= s.amount;
		} catch (e) {
			console.warn(`[trpg-assistant] 算不出动作花费，已跳过（物品 ${i}）`, e);
		}
	};
	try {
		if (t?.type === "spell") {
			let n = t.system?.linkedActivity;
			n && e?.consumption?.spellSlot && o(n);
		}
		o(e);
	} catch (e) {
		console.warn(`[trpg-assistant] 算不出动作花费，已跳过（物品 ${i}）`, e);
	}
	return [...a.values()].map((e) => {
		let { formulas: t, dice: n, ...r } = e;
		return r.formula = r.amount === null && [...new Set(t.filter(Boolean))].join(" + ") || "", r.enough = r.amount === null ? r.left > 0 : r.left >= r.amount, r;
	});
}
function ha(e) {
	let t = la.CONFIG?.DND5E?.limitedUsePeriods?.[e]?.label ?? e, n = String(t);
	try {
		typeof la.game?.i18n?.localize == "function" && (n = String(la.game.i18n.localize(t)));
	} catch {
		n = String(t);
	}
	return e === "day" ? "每天" : n;
}
function ga(e) {
	return ua(e?.recovery).flatMap((e) => {
		if (!e) return [];
		let t = String(e.period ?? "");
		if (t === "recharge") {
			let t = String(e.formula ?? "").trim(), n = Number(t);
			return !t || !Number.isFinite(n) || n <= 0 ? ["掷骰恢复"] : [n >= 6 ? "6 恢复" : `${n}–6 恢复`];
		}
		let n = ha(t), r = String(e.type ?? "");
		if (r === "recoverAll") return [n];
		if (r === "loseAll") return [`${n}清空`];
		let i = String(e.formula ?? "").trim();
		return i ? [`${n} ${/^[+-]/.test(i) ? i : `+${i}`}`] : [n];
	});
}
function _a(e) {
	let t = e?.system?.uses;
	if (Number(t?.max) !== 1 || t?.autoDestroy !== !0) return !1;
	let n = e?.system?.quantity;
	return n != null && n !== "";
}
function va(e, t) {
	if (!e) return !1;
	if (e.type === "spell" && e.system?.linkedActivity) {
		let t = e.system.linkedActivity;
		return va(t.item, t);
	}
	let n = t ?? e.system?.linkedActivity ?? null;
	if (!n) {
		let t = e.system?.activities, r = typeof t?.getByType == "function" ? ua(t.getByType("cast")) : ua(t).filter((e) => e?.type === "cast");
		n = r.find((e) => e?.displayInSpellbook === !0) ?? r[0] ?? null;
	}
	return !(!n || !n.displayInSpellbook || (e.type === "weapon" || e.type === "equipment") && e.system?.equipped !== !0 || e.system?.attunement === "required" && e.system?.attuned !== !0);
}
function ya(e, t) {
	let n = t?.uses ?? e?.uses, r = n?.max;
	if (r == null || r === "") return null;
	let i = Number(r);
	if (!Number.isFinite(i) || i <= 0) return null;
	let a = n?.value;
	return {
		value: a != null && a !== "" && Number.isFinite(Number(a)) ? Number(a) : Math.max(0, i - Number(n?.spent ?? 0)),
		max: i
	};
}
function ba(e) {
	let t = e?.save;
	if (!t) return null;
	let n = t.ability, r = [];
	typeof n == "string" ? r = n.trim() ? [n.trim()] : [] : n && typeof n[Symbol.iterator] == "function" ? r = [...n].map(String).filter(Boolean) : Array.isArray(n) && (r = n.map(String).filter(Boolean));
	let i = t.dc && typeof t.dc == "object" ? t.dc.value : t.dc, a = Number(i ?? 0);
	return !r.length && !(Number.isFinite(a) && a > 0) ? null : {
		ability: r,
		dc: Number.isFinite(a) ? a : 0
	};
}
var xa = (e) => e ? Array.isArray(e) ? e : e.contents ? [...e.contents] : typeof e[Symbol.iterator] == "function" ? [...e] : Object.values(e) : [];
function Sa(e, t) {
	if (String(e?.type ?? "") === "cast") {
		let t = e.cachedSpell;
		if (!t) return null;
		let n = xa(t.system?.activities).filter((e) => !e?.isHidden), r = n.find((e) => e?.type === "attack") ?? null, i = (r?.damage?.parts?.length ? r : null) ?? n.find((e) => e?.damage?.parts?.length) ?? n.find((e) => e?.type === "heal") ?? null;
		return {
			itemId: String(t.id ?? ""),
			attackId: r ? String(r.id ?? r._id ?? "") : null,
			damageId: i ? String(i.id ?? i._id ?? "") : null,
			isHealing: i?.type === "heal"
		};
	}
	let n = String(e?.id ?? e?._id ?? ""), r = String(e?.type ?? ""), i = r === "attack" ? n : null, a = Array.isArray(e?.damage?.parts) && e.damage.parts.length > 0 || r === "heal" ? n : null;
	return {
		itemId: String(t?.id ?? ""),
		attackId: i,
		damageId: a,
		isHealing: r === "heal"
	};
}
function Ca(e, t) {
	let n = typeof e?.prepareSheetContext == "function" ? e.prepareSheetContext() : {};
	return {
		labels: n.labels,
		type: String(e?.type ?? n.type ?? ""),
		uses: ya(e, n),
		save: ba(n),
		roll: Sa(e, t)
	};
}
// src/rules/kernel/frame/action-list.ts
var R = globalThis, wa = [
	"action",
	"bonus",
	"reaction",
	"legendary",
	"mythic",
	"lair",
	"crew",
	"special"
], Ta = /* @__PURE__ */ new Set([
	"potion",
	"scroll",
	"ammo",
	"poison",
	"wand",
	"rod"
]), Ea = /* @__PURE__ */ new Set(["food", "trinket"]), Da = /* @__PURE__ */ new Set([
	"weapon",
	"equipment",
	"consumable",
	"spell",
	"feat",
	"tool",
	"loot"
]), Oa = (e) => e.system.activities?.contents?.[0]?.activation?.type, ka = (e) => !!(e.system.hasLimitedUses && e.system.uses?.recovery?.length), Aa = (e) => String(e.system.method ?? e.system.preparation?.mode ?? ""), ja = () => R.CONFIG.DND5E.spellPreparationStates ?? {};
function Ma(e) {
	if (!(e.system.level > 0)) return !1;
	let t = e.system.prepared;
	return e.system.canPrepare && t === ja().prepared?.value || e.system.canPrepare && t === ja().always?.value || Aa(e) === "atwill" && !ka(e) || Aa(e) === "innate" && !ka(e) || ka(e) && e.system.uses?.value > 0 || !!e.system.linkedActivity?.item;
}
function Na(e) {
	let t = e.system.activities;
	return !!(t?.getByType?.("attack")?.[0] ?? t?.getByType?.("damage")?.[0] ?? t?.getByType?.("save")?.[0])?.damage?.parts?.length;
}
function Pa(e) {
	let t = e && e !== "none" ? e : "";
	if (!t || [
		"minute",
		"hour",
		"day"
	].includes(t)) return {
		key: "passive",
		label: u("被动"),
		passive: !0
	};
	let n = wa.includes(t) ? t : "other", r = R.CONFIG.DND5E.activityActivationTypes?.[n]?.label;
	return {
		key: n,
		label: r ? O(R.game.i18n.localize(r)) : u("其他"),
		passive: !1
	};
}
function Fa(e) {
	if (e.type !== "spell") return "none";
	let t = e.system.linkedActivity?.item, n = !!t && va(e);
	if (t && !n) return "unprepared";
	if (Number(e.system.level ?? 0) === 0) return t && !n ? "unprepared" : "cantrip";
	if (!Ma(e) && !n) return "unprepared";
	let r = Oa(e), i = e.system.duration ?? {};
	return r === "reaction" || r === "bonus" || Na(e) || i.units === "minute" && Number(i.value) === 1 || i.units === "round" && Number(i.value) === 1 || e.effects?.size ? "combat" : "castable";
}
function Ia(e) {
	return e.type === "weapon" ? "weapon" : e.type === "spell" ? "spell" : e.type === "feat" ? "feat" : e.type === "equipment" || e.type === "consumable" || e.type === "tool" || e.type === "loot" ? "gear" : "other";
}
function La(e, t) {
	let n = e.system.linkedActivity?.item;
	if (n) return {
		kind: "item",
		key: `item:${n.id}`,
		label: L(n, []).name
	};
	if (e.type === "spell") {
		let n = [...t.items].filter((e) => e.type === "class"), r = e.system.sourceClass, i = (r ? n.find((e) => e.system?.identifier === r || e.id === r) : null) ?? (n.length === 1 ? n[0] : null);
		return i ? {
			kind: "class",
			key: `class:${i.id}`,
			label: L(i, []).name
		} : {
			kind: "other",
			key: "other:spell",
			label: u("其他法术")
		};
	}
	if (e.type === "feat") {
		let n = sa(e, t), r = String(e.flags?.dnd5e?.advancementOrigin ?? e.flags?.dnd5e?.advancementRoot ?? ""), i = r.split(".")[0] ? t.items.get(r.split(".")[0]) : null;
		if (i) {
			if (i.type === "class" || i.type === "subclass") {
				let e = (i.type === "subclass" ? [...t.items].find((e) => e.type === "class" && e.system?.identifier === i.system?.classIdentifier) : i) ?? i;
				return {
					kind: "class",
					key: `class:${e.id}`,
					label: L(e, []).name
				};
			}
			if (i.type === "race") return {
				kind: "race",
				key: `race:${i.id}`,
				label: L(i, []).name
			};
			if (i.type === "background") return {
				kind: "background",
				key: `bg:${i.id}`,
				label: L(i, []).name
			};
		}
		return n ? {
			kind: "other",
			key: "other:feat",
			label: n
		} : {
			kind: "other",
			key: "other:feat",
			label: u("专长与其他")
		};
	}
	return {
		kind: "gear",
		key: "gear",
		label: u("随身武器与装备")
	};
}
function Ra(e, t, n) {
	let r = e.flags?.["tavern-trpg"]?.actionList, i = r === !0 || r !== !1 && null, a = e.type === "consumable" ? String(e.system.type?.value ?? "") : "", o = [...e.system.activities?.contents ?? []], s = o.some((e) => [
		"attack",
		"damage",
		"heal",
		"save"
	].includes(String(e.type))), c = e.type === "consumable" && !Ea.has(a) && (Ta.has(a) || s), l = Pa(Oa(e)), u = Fa(e), d = La(e, t), f = o.find((e) => e.type === "attack") ?? null, p = (f?.damage?.parts?.length ? f : null) ?? o.find((e) => e.damage?.parts?.length) ?? o.find((e) => e.type === "heal") ?? null, m = o.find((e) => e.type === "save") ?? null, h = m?.save?.ability ? [...m.save.ability][0] : "", g = Number(m?.save?.dc?.value ?? 0);
	return {
		itemType: String(e.type ?? ""),
		category: Ia(e),
		consumableSub: a,
		isCombatConsumable: c,
		equipped: !!e.system.equipped,
		isNpcActor: n,
		inContainer: !!(e.system.container && t.items.has(e.system.container)),
		activationType: e.type === "weapon" && l.passive ? "action" : l.key,
		activationLabel: e.type === "weapon" && l.passive ? O(R.game.i18n.localize(R.CONFIG.DND5E.activityActivationTypes?.action?.label ?? "DND5E.Action")) : l.label,
		isPassive: e.type === "weapon" || u === "combat" ? !1 : l.passive,
		spellBucket: u,
		spellLevel: e.type === "spell" ? Number(e.system.level ?? 0) : null,
		spellMethod: e.type === "spell" ? Aa(e) : "",
		originKind: d.kind,
		originKey: d.key,
		originLabel: d.label,
		override: i,
		primaryAttackId: f ? String(f.id) : null,
		primaryDamageId: p ? String(p.id) : null,
		primarySave: m && h && g > 0 ? {
			activityId: String(m.id),
			ability: String(h),
			dc: g
		} : null,
		isHealing: p?.type === "heal"
	};
}
function za(e) {
	let t = (e, t) => O(R.game.i18n.localize(R.CONFIG.DND5E.activityActivationTypes?.[e]?.label ?? t));
	return e ? [
		{
			key: "action",
			label: t("action", "DND5E.Action")
		},
		{
			key: "bonus",
			label: t("bonus", "DND5E.BonusAction")
		},
		{
			key: "reaction",
			label: t("reaction", "DND5E.Reaction")
		},
		{
			key: "legendary",
			label: t("legendary", "DND5E.LegendaryAction.Label")
		},
		{
			key: "lair",
			label: t("lair", "DND5E.LairAction.Label")
		}
	] : [
		{
			key: "action",
			label: t("action", "DND5E.Action")
		},
		{
			key: "bonus",
			label: t("bonus", "DND5E.BonusAction")
		},
		{
			key: "reaction",
			label: t("reaction", "DND5E.Reaction")
		},
		{
			key: "concentration",
			label: O(R.game.i18n.localize("DND5E.Concentration"))
		},
		{
			key: "ritual",
			label: O(R.game.i18n.localize("DND5E.Ritual"))
		},
		{
			key: "mgc",
			label: O(R.game.i18n.localize("DND5E.ITEM.Property.Magical"))
		},
		{
			key: "sr",
			label: O(R.game.i18n.localize("DND5E.REST.Short.Label"))
		},
		{
			key: "lr",
			label: O(R.game.i18n.localize("DND5E.REST.Long.Label"))
		}
	];
}
function Ba(e, t, n) {
	let r = t instanceof R.dnd5e.applications.actor.NPCActorSheet, i = /* @__PURE__ */ new Map();
	if (r) for (let t of n.features?.sections ?? []) for (let n of t.items ?? []) n?.id && i.set(String(n.id), e.items.get(n.id) ?? n);
	for (let t of e.items) (Da.has(t.type) || t.flags?.["tavern-trpg"]?.actionList === !0) && i.set(String(t.id), t);
	let a = [...i.values()], o = Object.fromEntries(a.map((t) => [String(t.id), Ra(t, e, r)]));
	return {
		sections: [{
			id: "all",
			label: u("行动"),
			items: a
		}],
		meta: o,
		listControls: {
			label: u("搜行动"),
			sorting: [{
				key: "m",
				label: u("手动排序")
			}, {
				key: "a",
				label: u("按名字排序")
			}],
			grouping: [
				{
					key: "category",
					label: u("按类别（含来源）")
				},
				{
					key: "origin",
					label: u("按来源")
				},
				{
					key: "economy",
					label: u("按动作经济")
				}
			],
			filters: za(r)
		}
	};
}
// src/rules/kernel/frame/known-spells.ts
var Va = "__trpgKnownSpells";
function Ha(e, t) {
	let n = (t) => e._spellDatas.filter((n) => n.level === t && e.getExistingSpellMeta_?.(n)?.isLearned).length, r = t.map((e, t) => Math.max(0, Number(e || 0) - n(t + 1)));
	return r.some((e) => e > 0) ? r : null;
}
async function Ua(e, t, n, r) {
	let i = j, a = i.Charactermancer_Spell_Util.getExistingCasterMeta({
		cls: e,
		sc: t,
		actor: n.actor,
		targetLevel: r.targetLevel
	}), o = a?.fixedLearnedProgression ?? null;
	if (!o?.some((e) => e > 0)) return;
	let s = (await i.Vetools.pGetAllSpells({
		isIncludeLoadedBrew: !0,
		isIncludeLoadedPrerelease: !0,
		isApplyBlocklist: !0
	})).spell, c = new i.Charactermancer_Spell_Modal({
		actor: n.actor,
		existingClass: r.classItemUpdate ? e : null,
		existingCasterMeta: a,
		spellDatas: s,
		cls: e,
		sc: t,
		maxLevel: 9
	});
	c.maxLearnedCantrips = 0, c.casterProgression = i.DataConverter.getMaxCasterProgression(e.casterProgression, t?.casterProgression) ?? null, a.maxPreparedSpells != null && (c.maxPrepared = a.maxPreparedSpells), c.fixedLearnedProgression = o, c.fixedLearnedProgressionDefault = o, c._state.spellLevelLow = a.spellLevelLow, c._state.spellLevelHigh = a.spellLevelLowHigh;
	let l = Ha(c, o);
	if (!l) return;
	c.__knownSpellsLeft = l;
	let u = await i.UtilApplications.pGetImportCompApplicationFormData({
		comp: c,
		width: 1200,
		height: 800
	});
	if (!u) n.isCancelled = !0;
	else if (u !== globalThis.VeCt?.SYM_UI_SKIP) {
		if (a.maxPreparedSpells == null) {
			let { unprepared: e, always: t } = globalThis.CONFIG.DND5E.spellPreparationStates;
			for (let n of u?.data?.spells ?? []) n.prepared === e.value && !n.isUpdateOnly && (n.prepared = t.value);
		}
		await i.Charactermancer_Spell_Modal.pApplyFormDataToActor(n.actor, u, {
			cls: e,
			sc: t,
			taskRunner: n.taskRunner,
			actorMultiImportHelper: n.actorMultiImportHelper,
			availableProficiencyManager: n.availableProficiencyManager,
			proficiencyBonus: r.getTargetProficiencyBonus()
		});
	}
}
function Wa(e) {
	if (e[Va]) return;
	e[Va] = !0;
	let t = e._pImportCasterCantrips.bind(e);
	e._pImportCasterCantrips = async (e, n, r, i, a) => {
		await t(e, n, r, i, a), !i.isCancelled && await Ua(e, n, i, a);
	};
}
// src/rules/kernel/frame/class-import.ts
var Ga = globalThis, Ka = (e, t) => Array.from({ length: Math.max(0, t - e + 1) }, (t, n) => e + n);
async function qa(e) {
	let t = Ga.UrlUtil, n = await Ga.DataLoader.pCacheAndGet("raw_class", e.source, t.URL_TO_HASH_BUILDER[t.PG_CLASSES]({
		name: e.name,
		source: e.source
	}), { isCopy: !0 });
	if (!n) throw Error(`作者资料里找不到职业「${e.name}」（${e.source}）`);
	return n;
}
async function Ja(e) {
	let t = e.hash ?? Ga.UrlUtil.URL_TO_HASH_BUILDER.subclass({
		name: e.name,
		shortName: e.shortName,
		source: e.source,
		className: e.className,
		classSource: e.classSource
	}), n = await Ga.DataLoader.pCacheAndGet("raw_subclass", e.source, t, { isCopy: !0 });
	if (!n) throw Error(`作者资料里找不到子职业「${e.name}」（${e.source}）`);
	return n;
}
function Ya(e) {
	let t = [e?.classFeatures ?? []].flat(2).filter((e) => e?.gainSubclassFeature).map((e) => Number(e.level ?? (e.classFeature ? Ga.DataUtil.class.unpackUidClassFeature(String(e.classFeature))?.level : NaN))).filter((e) => Number.isFinite(e));
	return t.length ? Math.min(...t) : null;
}
var Xa = (e, t) => j.Charactermancer_Class_Util.getExistingClassItems(e, t)?.[0] ?? null, Za = (e, t) => e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, Qa = (e) => e.items.filter((e) => e.type === "class").reduce((e, t) => e + Number(t.system?.levels ?? 0), 0);
async function $a(e, t) {
	if (t.prop === "subclass") {
		let n = await qa({
			name: t.entry.className,
			source: t.entry.classSource
		}), r = Xa(e, n);
		return {
			kind: "subclass",
			classId: r?.id ?? null,
			classLevel: Number(r?.system?.levels ?? 0),
			total: Qa(e),
			className: n.name,
			classSource: n.source
		};
	}
	let n = await qa(t.entry), r = Xa(e, n), i = r ? Za(e, r) : null;
	return {
		kind: "class",
		classId: r?.id ?? null,
		classLevel: Number(r?.system?.levels ?? 0),
		hasSubclass: !!i,
		total: Qa(e),
		subclassLevel: Ya(n),
		className: n.name,
		classSource: n.source
	};
}
async function eo(e, t, n, r, i) {
	if (!n.levels?.length && !n.subclass) return null;
	let a = j;
	if (Wa(r), t.prop === "subclass") {
		let o = await Ja(t.entry), s = await qa({
			name: o.className,
			source: o.classSource
		});
		delete s.subclasses;
		let c = (await a.DataPrimer.pGetPrimedJson({
			class: [s],
			subclass: [o]
		})).class[0], l = c.subclasses[0];
		return c.subclasses = [], c._foundryHpIncreaseMode = a.ConfigConsts.C_IMPORT_CLASS_HP_INCREASE_MODE__DO_NOT_INCREASE, () => r._pImportEntrySubclass(c, l, new i({
			actor: e,
			levels: n.levels
		}));
	}
	let o = await qa(t.entry), s = Xa(e, o), c = null, l;
	if (s) {
		let t = a.Charactermancer_Class_Util.getClassSubclassItemTuples({
			classItems: [s],
			subclassItems: e.items.filter((e) => e.type === "subclass")
		})[0], r = await a.SheetLevelUpButtonManager._pGetAvailableClassSubclass(t);
		if (r.errors?.length) throw Error(r.errors.join("；"));
		if (o = r.cls, c = r.sc ?? null, l = r.filterValues, n.fresh) {
			let t = Za(e, s);
			await pr(e, String(s.system?.identifier ?? ""), 0);
			for (let n of [s.id, t?.id].filter(Boolean)) if (e.items.get(n) && await xi(e, n)) throw Error("官方拿掉这个职业的步骤没走完，不能重选第 1 级");
			s = null;
		}
	} else l = await r.constructor.pGetDefaultFilterValues();
	!c && n.subclass && (c = await Ja(n.subclass.entry)), o = structuredClone(o), delete o.subclasses;
	let u = (await a.DataPrimer.pGetPrimedJson({
		class: [o],
		subclass: [c].filter(Boolean)
	})).class[0];
	!s && Qa(e) > 0 && (u._foundryStartingProficiencyMode = a.Charactermancer_Class_ProficiencyImportModeSelect.MODE_MULTICLASS);
	let d = n.levels ?? (s ? Ka(Number(s.system.levels) + 1, Number(s.system.levels) + 1) : [1]);
	return () => r.pImportEntryClass(u, new i({
		actor: e,
		levels: d,
		filterValues: l
	}));
}
// src/rules/kernel/frame/sheet-view.ts
var to = globalThis, no = (e) => !!e && e.constructor === to.foundry.data.fields.StringField;
function ro(e, t, n) {
	if (e == null || !t) return n;
	if (typeof e == "string") return no(t) && e.trim() && n.add(e), n;
	if (typeof e != "object") return n;
	let r = t.element ?? (t.model instanceof to.foundry.data.fields.DataField ? t.model : null), i = t.fields;
	for (let [t, a] of Object.entries(e)) {
		let e = i ? i[t] : r;
		e && ro(a, e, n);
	}
	return n;
}
function io(e, t, n, r = /* @__PURE__ */ new Set(), i = 0) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (i > 10 || r.has(e) || e === to.CONFIG || e === to.CONFIG?.DND5E || e === to.game || n.has(e)) return;
	let a = to.foundry;
	if (e instanceof a.abstract.Document) {
		if (e.documentName !== "Item") return {
			documentName: e.documentName,
			id: e.id ?? null
		};
		let a = e.labels ? io(e.labels, t, n, r, i + 1) : void 0;
		return {
			documentName: "Item",
			id: e.id,
			...L(e, t),
			...a ? { labels: a } : {}
		};
	}
	if (!(e instanceof a.data.fields.DataField || e instanceof a.applications.api.ApplicationV2)) {
		r.add(e);
		try {
			if (e instanceof Set) return [...e].map((e) => io(e, t, n, r, i + 1));
			if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, a]) => [e, io(a, t, n, r, i + 1)]));
			if (Array.isArray(e)) return e.map((e) => io(e, t, n, r, i + 1));
			let a = {};
			for (let o of Object.keys(e)) {
				if (o.startsWith("_")) continue;
				let s = io(e[o], t, n, r, i + 1);
				s !== void 0 && (a[o] = s);
			}
			return a;
		} finally {
			r.delete(e);
		}
	}
}
function ao(e, t) {
	let n = /* @__PURE__ */ new Set();
	return [...e.items].map((e) => String(e.name ?? "")).filter((e) => e.length >= 3 && /[A-Za-z]/.test(e) && !n.has(e) && n.add(e)).sort((e, t) => t.length - e.length).map((n) => ({
		re: RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
		text: L([...e.items].find((e) => e.name === n), t).name
	}));
}
async function oo(e) {
	let t = to.CONFIG.DND5E, n = to.dnd5e.documents.Trait, r = /* @__PURE__ */ new Set([
		...[...e.system.traits?.weaponProf?.value ?? []].filter((e) => t.weaponIds?.[e]),
		...[...e.system.traits?.armorProf?.value ?? []].filter((e) => t.armorIds?.[e] || t.shieldIds?.[e]),
		...Object.keys(e.system.tools ?? {}).filter((e) => t.tools?.[e])
	]);
	if (!r.size) return [];
	let a = await Yr(), o = [];
	for (let e of r) {
		let r = String(n.getBaseItem(t.weaponIds?.[e] ?? t.armorIds?.[e] ?? t.shieldIds?.[e] ?? t.tools?.[e]?.id ?? e, { indexOnly: !0 })?.name ?? ""), s = a.get(e);
		r && /[A-Za-z]/.test(r) && s && o.push({
			re: RegExp(`(?<![A-Za-z])${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
			text: i(r, s, !0)
		});
	}
	return o;
}
function so(e, t) {
	if (!/[A-Za-z]/.test(e)) return null;
	for (let { re: n, text: r } of t) {
		let i = n.exec(e);
		if (!i) continue;
		let a = e.slice(0, i.index), o = e.slice(i.index + i[0].length), s = (e) => e ? [so(e, t) ?? _(e)] : [];
		return D([
			...s(a),
			r,
			...s(o)
		], "");
	}
	return null;
}
function co(e, t, n, r) {
	if (typeof e == "string") {
		if (e.includes(".") && !/\s/.test(e) || /^[A-Z][A-Za-z]{2,}$/.test(e)) {
			let t = k(e);
			if (t) return t;
		}
		return t.has(e) && !n.has(e) && /\p{L}/u.test(e) ? F(e, null) ?? d(e) : so(e, r) ?? e;
	}
	return !e || typeof e != "object" || typeof e.$t == "string" ? e : Array.isArray(e) ? e.map((e) => co(e, t, n, r)) : Object.fromEntries(Object.entries(e).map(([e, i]) => [e, e === "author" ? i : e === "meta" && i && typeof i == "object" && !Array.isArray(i) ? Object.fromEntries(Object.entries(i).map(([e, i]) => [e, i && typeof i == "object" ? {
		...i,
		originLabel: co(i.originLabel, t, n, r),
		activationLabel: co(i.activationLabel, t, n, r)
	} : i])) : (e === "activities" || e === "allActivities") && Array.isArray(i) ? i.map((e) => lo(e, t, n, r)) : co(i, t, n, r)]));
}
function lo(e, t, n, r) {
	let i = {
		...co({
			...e,
			name: void 0,
			id: void 0
		}, t, n, r),
		...e?.id === void 0 ? {} : { id: e.id }
	};
	if (typeof e?.name != "string" || !e.name.trim()) return {
		...i,
		name: e?.name
	};
	let a = lt(e.name), o = a.$t === "system" ? a : co(e.name, t, n, r);
	return {
		...i,
		name: typeof o == "string" && /[A-Za-z]/.test(o) ? d(e.name) : o
	};
}
async function uo(e, t, n) {
	let r = n.itemContext ??= {};
	for (let n of e.items) {
		if (n.type !== "container") continue;
		let e = [...await n.system.contents];
		(r[n.id] ??= {}).contentIds = e.map((e) => e.id);
		for (let n of e) {
			let e = r[n.id] ??= {};
			e.clickAction = "use", await t._prepareItem(n, e), n.system.isPhysical ? await t._prepareItemPhysical(n, e) : await t._prepareItemFeature(n, e), e.isStack = n.system.quantity > 1, n.type === "container" && !e.capacity && (e.capacity = await n.system.computeCapacity(), e.capacity.maxLabel = Number.isFinite(e.capacity.max) ? e.capacity.max : "&infin;");
		}
	}
}
async function fo(e, t, n, r = !0) {
	let i = e.sheet, a = (e) => JSON.parse(JSON.stringify(e)), o = Object.keys(i.constructor.PARTS ?? {}), s = await i._prepareContext(a({ parts: o }));
	await uo(e, i, s);
	let c = !n || n.includes("actions"), l = c && i instanceof to.dnd5e.applications.actor.NPCActorSheet, u = {};
	for (let e of o) {
		if (n && !n.includes(e) && !(l && e === "features")) continue;
		let t = await i._preparePartContext(e, Object.assign({}, s), a({}));
		u[e] = Object.fromEntries(Object.entries(t).filter(([e]) => !(e in s)));
	}
	let d = ro(e.toObject().system, e.system.schema, /* @__PURE__ */ new Set());
	for (let t of e.items) ro(t.toObject().system, t.system.schema, d);
	let f = na(), p = new Set([e._source].filter(Boolean));
	c && (u.actions = await po(e, i, u)), r && await mo(e, s.itemContext);
	let m = new Set(dr(e).flatMap((e) => e.items));
	for (let t of e.items) {
		let e = (s.itemContext ??= {})[t.id] ??= {};
		t.type === "spell" && !t.system?.linkedActivity && m.has(String(t.id)) && (e.learned = !0), Number(t.system?.uses?.max) > 0 && (e.recovery = ga(t.system.uses), e.single = _a(t));
		let n = t.system?.linkedActivity;
		if (n?.item) {
			let t = n.item, r = [...n.consumption?.targets ?? []], i = r.some((e) => e?.type === "itemUses" && (!String(e.target ?? "").trim() || String(e.target) === String(t.id))), a = r.some((e) => e?.type === "activityUses"), o = n.uses ?? null;
			e.linked = {
				itemId: String(t.id),
				activityId: String(n.id ?? n._id ?? ""),
				name: L(t, []).name,
				type: String(t.type ?? ""),
				ready: va(t, n),
				shared: i,
				uses: a && o ? {
					value: Number(o.value ?? 0),
					max: Number(o.max ?? 0)
				} : null,
				recovery: ga(o)
			};
		}
		t.system?.activities?.size && (e.allActivities = [...t.system.activities].map((e) => {
			let n = Ca(e, t);
			return {
				id: e.id,
				name: e.name,
				labels: n.labels,
				hidden: !!e.isHidden,
				canUse: e.canUse !== !1,
				costs: ma(e),
				type: n.type,
				uses: n.uses,
				save: n.save,
				roll: n.roll
			};
		}));
	}
	let h = [...ao(e, t), ...await oo(e)];
	return {
		sheet: i.constructor.name,
		base: r ? co(io(s, t, p), d, f, h) : null,
		parts: co(io(u, t, p), d, f, h),
		...r ? {} : { itemContext: co(io(s.itemContext ?? {}, t, p), d, f, h) }
	};
}
async function po(e, t, n) {
	return Ba(e, t, n);
}
async function mo(e, t) {
	if (!t) return;
	let n = new Set([...e.items].filter((e) => e.type === "subclass").map((e) => e.system?.classIdentifier));
	for (let r of [...e.items].filter((e) => e.type === "class")) {
		let e = t[r.id], i = r.flags?.plutonium;
		if (!e || !i?.source || !i?.hash) continue;
		let a = await to.DataLoader.pCacheAndGet(to.UrlUtil.PG_CLASSES, i.source, i.hash).catch(() => null), o = Ya(a);
		e.subclassLevel = o;
		let s = a?.subclassTitle;
		e.subclassTitle = s ? d(String(s), _(String(s))) : null, !e.needsSubclass && !n.has(r.system?.identifier) && o !== null && Number(r.system?.levels ?? 0) >= o && (e.needsSubclass = !0);
	}
}
// src/rules/kernel/frame/shell-rows.ts
var ho = globalThis;
function go(e) {
	return F(String(e.name ?? ""), null) ?? d(e.name);
}
function _o(e) {
	let { value: t, units: n } = e._source?.duration ?? {};
	return !Number.isFinite(t) || t <= 0 || !n ? null : D([_(String(t)), k(`EFFECT.DURATION.UNITS.${n}`) ?? _(n)], " ");
}
function vo(e) {
	let t = ho.CONFIG.DND5E.conditionTypes?.[e];
	return !!t && !t.pseudo && !ho.dnd5e.dataModels.activeEffect.ConditionData?.hasLevels(e) && e !== "exhaustion";
}
var yo = (e) => e.flags?.["tavern-trpg"] ?? null;
function bo(e) {
	return e.flatMap((e) => !e.active || e.isConcealed ? [] : e.statuses?.has(ho.CONFIG.specialStatusEffects.CONCENTRATING) ? [{
		effect: e,
		kind: "concentration"
	}] : e.statuses?.size ? [{
		effect: e,
		kind: "status"
	}] : e.isTemporary || yo(e)?.kind ? [{
		effect: e,
		kind: "effect"
	}] : []);
}
function xo(e, t) {
	return t.find((t) => {
		let n = ho.CONFIG.statusEffects[t]?._id;
		return n && e.id === n || e.id === ho.dnd5e.utils.staticID(`dnd5e${t}`);
	}) ?? null;
}
var So = (e) => le(e.id, ho.CONFIG.ActiveEffect?.documentClass?.ID ?? {}), Co = (e, t) => e.filter((e) => !t.has(e) && e.active && !e.isConcealed).map((e) => ({
	effect: e,
	kind: "effect",
	passive: !0
}));
function wo(e, t, n) {
	let r = bo(t);
	return [...r.map((e) => ({
		...e,
		passive: !1
	})), ...Co(t, new Set(r.map((e) => e.effect)))].flatMap(({ effect: t, kind: r, passive: i }) => {
		let a = [...t.statuses ?? []];
		if (r === "status" && a.length === 1 && a[0] === "exhaustion") return [];
		let o = t.parent?.documentName === "Item" ? t.parent : null, s = !!yo(t)?.kind, c = So(t), l = r === "status" && !o && !s && !c ? xo(t, a) : null, d = r === "concentration" ? t.getFlag("dnd5e", "item") : null, f = d?.id ? e.items.get(d.id) ?? d.data : null;
		return [{
			id: t.id,
			itemId: o?.id ?? null,
			kind: r,
			statusId: l,
			statuses: a,
			name: f?.name ? L(f, n).name : r === "concentration" && !d ? u("专注") : go(t),
			source: o ? L(o, n).name : null,
			duration: _o(t),
			dismiss: c ? null : r === "concentration" ? "break" : l ? "status" : "disable",
			passive: i,
			auto: c
		}];
	});
}
function To(e) {
	return Object.entries(e.system.spells ?? {}).flatMap(([e, t]) => {
		let n = Number(t?.override ?? t?.max ?? 0), r = Math.min(Number(t?.value ?? 0), n);
		if (!t?.type || !t.label || n <= 0) return [];
		let i = Number(t.level);
		return [{
			key: e,
			label: F(t.label, null) ?? _(t.label),
			level: i > 0 ? i : null,
			pact: t.type === "pact",
			max: n,
			value: r
		}];
	}).sort((e, t) => Number(e.pact) - Number(t.pact) || (e.level ?? 0) - (t.level ?? 0));
}
function Eo(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.items) (n.type === "class" || n.type === "subclass") && t.set(`${n.type}:${n.system?.identifier}`, String(n.system?.spellcasting?.progression ?? "none"));
	return [...e.items].filter((e) => e.type === "spell" && e.system?.method === "spell" && Number(e.system?.level) >= 1 && t.get(String(e.system?.sourceItem ?? "")) === "pact").map((e) => String(e.id));
}
// src/rules/kernel/frame/spell-charges.ts
var Do = (e) => String(e?.id ?? e?._id ?? ""), Oo = (e) => {
	let t = e?.system?.uses, n = Number(t?.max ?? 0);
	if (!Number.isFinite(n) || n <= 0) return null;
	let r = t?.value, i = r != null && r !== "" && Number.isFinite(Number(r)) ? Number(r) : Math.max(0, n - Number(t?.spent ?? 0));
	return {
		value: Math.min(Math.max(0, Math.trunc(i)), Math.trunc(n)),
		max: Math.trunc(n)
	};
}, ko = (e, t) => [...e?.consumption?.targets ?? []].some((e) => e?.type === "itemUses" && (!String(e.target ?? "").trim() || String(e.target) === t));
function Ao(e, t) {
	let n = [...e], r = /* @__PURE__ */ new Map();
	for (let e of n) {
		let t = Do(e);
		t && r.set(t, e);
	}
	let i = /* @__PURE__ */ new Map();
	for (let e of n) {
		if (e?.type !== "spell") continue;
		let n = e.system?.linkedActivity;
		if (!n?.item) continue;
		let a = String(n.item.id ?? n.item._id ?? "");
		if (!a) continue;
		let o = r.get(a) ?? n.item;
		if (!o || !va(o, n) || !ko(n, a)) continue;
		let s = i.get(a) ?? [];
		s.push(t(e)), i.set(a, s);
	}
	let a = [];
	for (let e of n) {
		let n = Do(e);
		if (!n || !i.has(n)) continue;
		let r = Oo(e);
		r && a.push({
			itemId: n,
			name: t(e),
			value: r.value,
			max: r.max,
			spells: i.get(n) ?? []
		});
	}
	return a;
}
// src/rules/kernel/frame/sheet-trait-lines.ts
var jo = globalThis, Mo = () => jo.dnd5e?.documents?.Trait, z = () => jo.CONFIG?.DND5E ?? {}, No = [
	"armor",
	"weapon",
	"tool",
	"languages",
	"dr",
	"di",
	"dv",
	"dm",
	"ci"
], Po = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), Fo = {
	size: "DND5E.Size",
	type: "DND5E.CreatureType",
	movement: "DND5E.Speed",
	senses: "DND5E.Senses"
}, B = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return k(t) ?? F(t, null) ?? c(t, null);
}, Io = (e) => typeof e == "string" ? B(e) : e, Lo = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], Ro = (e, t) => jo.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")), zo = (e) => Number.isFinite(e) ? e >= 0 ? `+${e}` : `−${Math.abs(e)}` : "", Bo = (e, t) => !!t && e.some((e) => T(e, t)), Vo = (e, t) => t.includes(":") ? t : `${e}:${t}`;
function Ho(e, t) {
	let n = Vo(e, t);
	return String(Mo()?.keyLabel?.(n, { trait: e }) ?? t);
}
function Uo(e) {
	return I("traits", z().traits ?? {})[e] ?? B(Mo()?.traitLabel?.(e) ?? e);
}
function Wo(e) {
	return k(Fo[e]) ?? B(e);
}
function Go(e) {
	return k(`TYPES.Item.${e}`) ?? B(e);
}
function Ko(e, t, n) {
	let r = e.items?.get?.(t);
	return r ? u("{0}-{1}", Go(String(r.type ?? "")), L(r, n).name) : null;
}
function qo(e, t, n) {
	return Ko(e, t.itemId, n) ?? (t.itemType ? Go(t.itemType) : null);
}
function Jo(e, t, n) {
	let r = Vo(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
function Yo(e, t) {
	return {
		ref: e.ref,
		advancement: e.advancement,
		level: e.level,
		part: t
	};
}
function Xo(e, t) {
	return e.find((e) => e.gained && e.ref === t.ref && e.advancement === t.advancement && (t.level === void 0 || e.level === t.level)) ?? null;
}
function Zo(e, t, n) {
	let r = n?.get(t);
	return r ? i(Ho(e, t), r, !0) : B(Ho(e, t));
}
function Qo(e) {
	return String(e?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter(Boolean);
}
function $o(e, t, n) {
	if (![
		"dr",
		"di",
		"dv"
	].includes(e)) return;
	let r = Lo(n?.bypasses);
	if (!r.length || !z().damageTypes?.[t]?.isPhysical) return;
	let i = r.map((e) => String(z().itemProperties?.[e]?.label ?? e)), a = jo.game?.i18n?.getListFormatter?.({ type: "unit" })?.format(i) ?? i.join("、"), o = Ho(e, t), s = jo.game?.i18n?.format?.("DND5E.DAMAGE.PhysicalBypass.Description", {
		damageTypes: o,
		bypassTypes: a
	});
	return s ? m(s) : void 0;
}
function es(e) {
	if (!/^[+-]?\d+(?:\.\d+)?$/.test(e.trim())) return u("公式：{0}", _(e));
}
function ts(e, t) {
	let n;
	try {
		n = Number(jo.dnd5e?.utils?.simplifyBonus?.(t, e.getRollData?.({ deterministic: !0 }) ?? {})) || 0;
	} catch {
		n = 0;
	}
	return {
		text: _(zo(n)),
		detail: es(t)
	};
}
function ns(e, t) {
	let n = String(t?.key ?? "");
	if (n === `${e}.value`) return String(t.value ?? "").split(/[;；,]/).map((e) => e.trim()).filter(Boolean);
	let r = n.startsWith(`${e}.`) ? n.slice(e.length + 1) : "", i = /^(?:amount\.([^.]+)|communication\.([^.]+)\.value|([^.]+)\.value)$/.exec(r);
	return i ? [i[1] ?? i[2] ?? i[3]] : [];
}
var rs = (e) => e.system?.changes ?? e.changes ?? [], is = (e) => String(Mo()?.actorKeyPath?.(e) ?? `system.traits.${e}`), as = (e, t) => t ? L(t, []).name : m(String(e.name ?? "效果")), os = (e, t, n) => ({
	id: String(e.id),
	...t ? { itemId: String(t.id) } : {},
	disabled: n
});
function ss(e, t, n) {
	let r = is(t);
	for (let t of e.allApplicableEffects?.() ?? []) if (!(t.disabled || t.isSuppressed)) for (let [e, i] of rs(t).entries()) {
		if (!ns(r, i).includes(n)) continue;
		let a = t.parent?.documentName === "Item" ? t.parent : null, o = a ? g(a) : null;
		return {
			source: as(t, a),
			effect: os(t, a, !1),
			...o ? { off: {
				ref: o,
				effect: t.id,
				change: e
			} } : {}
		};
	}
	return null;
}
function cs(e, t, n, r) {
	let i = is(t), a = [];
	for (let o of e.allApplicableEffects?.() ?? []) {
		if (!o.disabled || o.isSuppressed || o.flags?.trpg?.offController) continue;
		let e = o.parent?.documentName === "Item" ? o.parent : null, s = e ? g(e) : null;
		if (!(s && n.some((e) => e.ref === s && (e.effect === o.id || e.advancement === void 0 && e.part === void 0 && e.effect === void 0)))) for (let n of rs(o)) for (let s of ns(i, n)) {
			let i = t === "dm" || String(n.key).includes(".communication.");
			a.push({
				id: `${t}:${s}:fx:${o.id}`,
				label: t === "languages" && String(n.key).includes(".communication.") ? B(z().communicationTypes?.[s]?.label ?? s) : Zo(t, s, r),
				...i ? { text: _(String(n.value ?? "")) } : {},
				source: as(o, e),
				automatic: !0,
				manual: !1,
				effect: os(o, e, !0),
				takenDown: !1
			});
		}
	}
	return a;
}
function ls(e, t, n, r, i = "手动") {
	return r && t.species ? Ko(e, t.species.id, n) ?? u(i) : u(i);
}
function us(e, t, n, r) {
	let i = t.type !== "character", a = e.size.species ? I("actorSizes", z().actorSizes ?? {})[e.size.species] : null, o = e.size.value ? I("actorSizes", z().actorSizes ?? {})[e.size.value] ?? B(e.size.value) : null, s = !!o, c = s && !Bo(r, e.size.off ?? void 0) && (i || !!e.size.species && e.size.value === e.size.species), l = [];
	if (o && l.push({
		id: "size",
		label: Io(o),
		source: ls(t, e, n, c, c && !e.size.species ? "模板" : "手动"),
		automatic: c,
		manual: !c,
		...e.size.off ? { off: e.size.off } : {},
		takenDown: !1
	}), e.size.off && Bo(r, e.size.off)) {
		let i = a ?? m(String(r.find((t) => T(t, e.size.off))?.label ?? "体型"));
		l.push({
			id: "size:off",
			label: Io(i),
			source: ls(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: e.size.off,
			takenDown: !0
		});
	}
	return {
		key: "size",
		title: Wo("size"),
		group: "body",
		edit: "body",
		values: l,
		empty: !s
	};
}
function ds(e, t, n) {
	let r = t.type !== "character", i = e.type;
	if (!i?.value && !i?.custom) return {
		key: "type",
		title: Wo("type"),
		group: "body",
		edit: "body",
		values: [],
		empty: !0
	};
	let a = i.value && i.value !== "custom" ? B(z().creatureTypes?.[i.value]?.label ?? i.value) : B(i.custom || i.value), o = i.subtypeLabel ? u("{0}（{1}）", a, i.subtypeLabel) : a, s = i.original, c = r || !!s && s.value === i.value && s.subtype === i.subtype && s.custom === i.custom && (s.swarm ?? "") === (i.swarm ?? "");
	return {
		key: "type",
		title: Wo("type"),
		group: "body",
		edit: "body",
		empty: !1,
		values: [{
			id: "type",
			label: o,
			source: ls(t, e, n, c, c ? "模板" : "手动"),
			automatic: c,
			manual: !c,
			takenDown: !1
		}]
	};
}
function fs(e, t, n, r) {
	let i = t.type !== "character", a = k("DND5E.MOVEMENT.Unit") ?? B(z().movementUnits?.[e.movement.units]?.label ?? e.movement.units), o = [];
	for (let r of e.movement.rows) {
		if (!r.value && !r.own || z().movementTypes?.[r.key]?.hidden) continue;
		let s = i || !!r.species && !r.own, c = r.key === "walk" ? k("DND5E.MOVEMENT.Type.Walk") ?? B(z().movementTypes?.walk?.label ?? r.key) : B(z().movementTypes?.[r.key]?.label ?? r.key);
		o.push({
			id: `movement:${r.key}`,
			label: c,
			text: u("{0} {1}", _(String(r.value)), a),
			source: i ? u("模板") : s ? ls(t, e, n, !0) : r.own ? u("手动") : u("物品或效果"),
			automatic: s,
			manual: !i && !!r.own,
			...r.off ? { off: r.off } : {},
			takenDown: !1
		});
	}
	for (let i of r) {
		if (!i.part?.startsWith("system.movement.speeds.")) continue;
		let r = i.part.split(".").pop();
		o.some((e) => e.id === `movement:${r}`) || o.push({
			id: `movement:${r}:off`,
			label: i.label ? m(i.label) : B(z().movementTypes?.[r]?.label ?? r),
			source: ls(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: i,
			takenDown: !0
		});
	}
	return {
		key: "movement",
		title: Wo("movement"),
		group: "body",
		edit: "body",
		values: o,
		empty: !o.some((e) => !e.takenDown)
	};
}
function ps(e, t, n, r) {
	let i = t.type !== "character", a = B(z().movementUnits?.[e.senses.units]?.label ?? e.senses.units), o = [];
	for (let r of e.senses.rows) {
		if (!r.value && !r.own) continue;
		let s = i || !!r.species && !r.own;
		o.push({
			id: `senses:${r.key}`,
			label: B(z().senses?.[r.key]?.label ?? r.key),
			text: u("{0} {1}", _(String(r.value)), a),
			source: i ? u("模板") : s ? ls(t, e, n, !0) : r.own ? u("手动") : u("物品或效果"),
			automatic: s,
			manual: !i && !!r.own,
			...r.off ? { off: r.off } : {},
			takenDown: !1
		});
	}
	for (let t of String(e.senses.special ?? "").split(/[；;]/).map((e) => e.trim()).filter(Boolean)) o.push({
		id: `senses:special:${t}`,
		label: m(t),
		source: u("手动"),
		automatic: !1,
		manual: !0,
		takenDown: !1
	});
	for (let i of r) {
		if (!i.part?.startsWith("system.senses.ranges.")) continue;
		let r = i.part.split(".").pop();
		o.some((e) => e.id === `senses:${r}`) || o.push({
			id: `senses:${r}:off`,
			label: i.label ? m(i.label) : B(z().senses?.[r]?.label ?? r),
			source: ls(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: i,
			takenDown: !0
		});
	}
	return {
		key: "senses",
		title: Wo("senses"),
		group: "body",
		edit: "body",
		values: o,
		empty: !o.some((e) => !e.takenDown)
	};
}
function ms(e, t, n, r, i, a) {
	let o = t.type !== "character", s = Ro(t, String(Mo()?.actorKeyPath?.(e) ?? `system.traits.${e}`)) ?? {}, c = [], l = (l, d) => {
		if (c.some((t) => t.id === `${e}:${l}`)) return;
		let f = Jo(r, e, l), p = f.find((e) => !Bo(i, Yo(e.level, e.key.key))) ?? f[0], m = p ? Yo(p.level, p.key.key) : void 0, h = !!p, g = ss(t, e, l), _ = Zo(e, l, a), v = a?.get(l);
		if (e === "dm" && d) {
			let r = ts(t, d);
			c.push({
				id: `${e}:${l}`,
				label: _,
				...r,
				source: p ? qo(t, p.level, n) ?? u("成长") : g?.source ?? u(o ? "模板" : "手动"),
				automatic: h || !!g || o,
				manual: !h && !g && !o,
				...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
				takenDown: !1
			});
		} else (e !== "languages" || l !== "communication") && c.push({
			id: `${e}:${l}`,
			label: _,
			...e === "dr" || e === "di" || e === "dv" ? { detail: $o(e, l, s) } : {},
			...p?.key.author ? { author: p.key.author } : v ? { author: v } : {},
			source: p ? qo(t, p.level, n) ?? u("成长") : g?.source ?? u(o ? "模板" : "手动"),
			automatic: h || !!g || o,
			manual: !h && !g && !o,
			...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
			takenDown: !1
		});
	};
	if (e === "tool") for (let e of Object.keys(s ?? {})) l(e);
	else if (e === "dm") for (let [e, t] of Object.entries(s?.amount ?? {})) l(e, String(t ?? ""));
	else for (let e of Lo(s?.value)) l(e);
	for (let t of Qo(s)) c.push({
		id: `${e}:custom:${t}`,
		label: m(t),
		source: u("手动"),
		automatic: !1,
		manual: !0,
		takenDown: !1
	});
	if (e === "languages") for (let [n, r] of Object.entries(s?.communication ?? {})) {
		let i = r;
		if (!i?.value) continue;
		let a = ss(t, e, n), o = B(z().communicationTypes?.[n]?.label ?? n), s = B(z().movementUnits?.[i.units]?.label ?? i.units ?? "");
		c.push({
			id: `languages:communication:${n}`,
			label: o,
			text: u("{0} {1}", _(String(i.value)), s),
			source: a?.source ?? u("手动"),
			automatic: !!a,
			manual: !a,
			...a?.off ? { off: a.off } : a ? { effect: a.effect } : {},
			takenDown: !1
		});
	}
	for (let o of i) {
		if (o.effect || !o.part?.startsWith(`${e}:`)) continue;
		let i = o.part.split(":").at(-1) ?? o.part;
		if (c.some((t) => t.id === `${e}:${i}`)) continue;
		let s = Xo(r, o);
		c.push({
			id: `${e}:${o.part}:off`,
			label: o.label ? m(o.label) : Zo(e, i, a),
			source: s ? qo(t, s, n) ?? u("已取下") : u("已取下"),
			automatic: !!s,
			manual: !s,
			off: o,
			takenDown: !0
		});
	}
	c.push(...cs(t, e, i, a));
	let d = !c.some((e) => !e.takenDown && !e.effect?.disabled), f = Po.has(e) || e === "ci" ? "defense" : "proficiency";
	return {
		key: e,
		title: Uo(e),
		group: f,
		edit: "trait",
		values: c,
		empty: d
	};
}
function hs(e, t, n, r, i, a) {
	return [
		us(e, t, n, i),
		ds(e, t, n),
		fs(e, t, n, i),
		ps(e, t, n, i),
		...No.map((e) => ms(e, t, n, r, i, a))
	];
}
// src/rules/kernel/frame/alignment-text.ts
var gs = globalThis, _s = ["Parser", "_ALIGNMENT_ABV_TO_FULL"], vs = (e) => typeof e.toTitleCase == "function" ? e.toTitleCase() : e, ys = null;
function bs() {
	if (ys) return ys;
	ys = /* @__PURE__ */ new Map();
	let e = Object.keys(gs.Parser?._ALIGNMENT_ABV_TO_FULL ?? {});
	for (let t = 1; t < 1 << e.length; t++) {
		let n = e.filter((e, n) => t & 1 << n);
		if (!(n.length > 2)) try {
			let e = vs(String(gs.Parser.alignmentListToFull(n)));
			ys.has(e) || ys.set(e, n);
		} catch {}
	}
	return ys;
}
function xs() {
	let e = gs.CONFIG?.DND5E?.alignments ?? {};
	return new Set(Object.values(e).map((e) => String(gs.game?.i18n?.localize?.(String(e)) ?? e)));
}
function Ss(e) {
	if (!e || xs().has(e)) return m(e);
	let t = bs().get(e);
	if (!t) return m(e);
	let n = t.map((e) => c(vs(String(gs.Parser.alignmentAbvToFull(e))), [..._s, e]));
	return n.length === 1 ? n[0] : D(n, " ");
}
// src/rules/kernel/frame/sheet-traits.ts
var Cs = (e) => typeof e == "number" && Number.isFinite(e) ? e : Number(e) || 0, ws = (e) => e.constructor?.typeName ?? e.type;
function Ts(e, t = [], n = [], r = [], i) {
	let a = e.system, o = e._source?.system ?? {}, s = e.type === "character" && a.details?.race && typeof a.details.race == "object" ? a.details.race : null, c = s ? g(s) : null, l = s ? Object.values(s.advancement?.byId ?? {}).find((e) => ws(e) === "Size") : null, u = (e, t, n, r) => Object.keys(e ?? {}).map((i) => {
		let a = Cs(n?.[i]);
		return {
			key: i,
			value: Cs(e?.[i]),
			own: Cs(t?.[i]),
			species: a,
			off: c && a ? {
				ref: c,
				part: `${r}.${i}`
			} : null
		};
	}).filter((e) => e.value || e.own || e.species), d = Ei(s ? s.system?.type : a.details?.type), f = s || e.type !== "character" ? Di(s ?? e, t, !!s) : null, p = {
		species: s ? {
			id: s.id,
			name: s.name
		} : null,
		size: {
			value: String(a.traits?.size ?? ""),
			species: l?.value?.size ?? null,
			off: c && l ? {
				ref: c,
				advancement: l.id
			} : null,
			codes: { ...j?.VET_SIZE_TO_ABV ?? {} }
		},
		type: {
			...d,
			subtypeLabel: ue(d.subtype),
			original: f && {
				...f,
				subtypeLabel: ue(f.subtype)
			},
			target: s ? {
				itemId: s.id,
				path: "system.type"
			} : e.type === "character" ? null : { path: "system.details.type" }
		},
		movement: {
			units: String(a.attributes?.movement?.units ?? ""),
			hover: !!a.attributes?.movement?.hover,
			keys: Object.keys(a.attributes?.movement?.speeds ?? {}),
			rows: u(a.attributes?.movement?.speeds, o.attributes?.movement?.speeds, s?.system?.movement?.speeds, "system.movement.speeds")
		},
		senses: {
			units: String(a.attributes?.senses?.units ?? ""),
			special: String(o.attributes?.senses?.special ?? ""),
			keys: Object.keys(a.attributes?.senses?.ranges ?? {}),
			rows: u(a.attributes?.senses?.ranges, o.attributes?.senses?.ranges, s?.system?.senses?.ranges, "system.senses.ranges")
		},
		alignment: String(o.details?.alignment ?? ""),
		alignmentLabel: Ss(String(o.details?.alignment ?? ""))
	};
	return {
		...p,
		rows: hs(p, e, t, n, r, i)
	};
}
// src/rules/kernel/frame/sheet-levels.ts
var Es = globalThis;
function Ds(e) {
	return typeof e != "string" || !e.trim() ? null : k(e) ?? F(e, null) ?? c(e, null);
}
function Os(e) {
	let t = Es.dnd5e?.documents?.Trait, n = typeof t?.keyLabel == "function" ? t.keyLabel(e) : null;
	return n && n !== e ? n : Es.CONFIG?.DND5E?.abilities?.[e]?.label ?? e;
}
var ks = (e) => String(e ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim(), As = (e) => e == null ? null : typeof e == "number" ? e : String(e).replace(/&frac18;/g, "⅛").replace(/&frac14;/g, "¼").replace(/&frac12;/g, "½").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>/g, "").trim(), js = (e) => e === "avg" ? "average" : e === "max" ? "max" : e === "min" ? "min" : typeof e == "number" ? "roll" : e == null ? "none" : "custom";
async function Ms(e, t) {
	let n = e.constructor?.typeName ?? e.type, r = ks(typeof e.summaryForLevel == "function" ? await e.summaryForLevel(t) : ""), i = r ? d(r, _(r)) : null, a = typeof e.configuredForLevel == "function" ? e.configuredForLevel(t) ? "complete" : "unconfigured" : "complete", o = null;
	if (n === "HitPoints" && typeof e.valueForLevel == "function") {
		let n = e.valueForLevel(t);
		n != null && (o = {
			value: Number(n),
			mode: js(e.value?.[t])
		});
	}
	let s = [];
	if (n === "ScaleValue" && typeof e.valueForLevel == "function") {
		let n = As(e.valueForLevel(t)?.display);
		if (n != null) {
			let r = As(e.valueForLevel(t - 1)?.display);
			s = [{
				label: Hi(e),
				from: r,
				to: n
			}];
		}
	}
	return {
		summary: i,
		hp: o,
		scale: s,
		complete: a
	};
}
async function Ns(e, t) {
	let n = Number(e.system?.details?.level ?? 1), r = y(e, !0), a = (t ? r.filter(t) : r).map((e) => ({
		r: e,
		parts: s(e.adv, e.level)
	})), o = await kn([...new Set(a.flatMap((e) => e.parts.keys))]), c = (e) => {
		let t = Os(e), n = o[e] ?? [];
		return n.length ? {
			key: e,
			label: i(t, n, !0),
			...n.length === 1 ? { author: n[0] } : {}
		} : {
			key: e,
			label: Ds(t)
		};
	};
	return a.map(({ r: e, parts: t }) => ({
		r: e,
		items: t.items,
		growth: {
			itemId: e.item.id,
			itemType: String(e.item.type ?? ""),
			ref: e.key,
			level: e.level,
			advancement: e.adv.id,
			gained: e.level === 0 || e.level <= n,
			keys: [...t.keys.map(c), ...t.amounts.map((e) => ({
				key: e.key,
				label: Ds(Os(e.key)),
				value: e.value
			}))]
		}
	}));
}
async function Ps(e) {
	let t = Number(e.system?.details?.level ?? 1);
	return (await Ns(e, (e) => e.level === 0 || e.level <= t)).map((e) => e.growth);
}
async function Fs(e, t) {
	let n = await Ns(e, t);
	return Promise.all(n.map(async ({ r: t, items: n, growth: r }) => ({
		...r,
		type: t.type,
		title: Hi(t.adv),
		...await Ms(t.adv, t.level),
		items: n.filter((t) => e.items.has(t.id))
	})));
}
// src/rules/kernel/frame/origin-view.ts
var Is = (e) => String(e?.flags?.plutonium?.source ?? e?.system?.source?.book ?? ""), Ls = (e) => (e?.availableLevels ?? []).map((e) => ({
	delta: Number(e.value ?? 0),
	disabled: !!e.disabled
})), Rs = (e) => {
	let t = e?.system?.multiclassing?.requirements;
	return t && typeof t == "object" ? Object.entries(t).filter(([, e]) => typeof e == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	})) : null;
}, zs = (e) => {
	let t = e?.system?.hd;
	if (!t) return null;
	let n = Number(t.spent ?? 0), r = Number(t.max ?? e?.system?.levels ?? 0);
	return {
		value: Number(t.value ?? Math.max(r - n, 0)),
		spent: n,
		max: r,
		denomination: String(t.denomination ?? "")
	};
}, Bs = (e) => {
	let t = e?.system?.spellcasting;
	return t?.ability ? {
		ability: String(t.ability),
		dc: Number(t.save ?? t.dc ?? 0)
	} : null;
};
function Vs(e, t, n, r) {
	let i = t ?? {}, a = [...e.items].filter((e) => e.type === "class"), o = [...e.items].filter((e) => e.type === "subclass"), s = (e) => a.find((t) => t.system?.identifier === e.system?.classIdentifier) ?? null, c = (e) => [
		...n?.classes ?? [],
		...n?.subclasses ?? [],
		...n?.races ?? [],
		...n?.backgrounds ?? []
	].find((t) => t.id === e)?.ref, l = [];
	for (let t of [...a, ...o]) {
		let n = t.type === "subclass", a = n ? s(t) : null, o = n ? i[a?.id] : i[t.id], u = L(t, r), d = {
			key: `${n ? "sub" : "class"}:${t.id}`,
			kind: n ? "subclass" : "class",
			itemId: String(t.id),
			parentId: a ? String(a.id) : null,
			name: u.name,
			source: Is(t),
			level: Number(n ? a?.system?.levels ?? 0 : t.system?.levels ?? 0),
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {},
			...n ? { spellcasting: Bs(t) } : {
				original: String(e.system?.details?.originalClass ?? "") === String(t.id),
				levelsMenu: Ls(i[t.id]),
				subclassTitle: o?.subclassTitle ? Hs(o.subclassTitle) : null,
				subclassLevel: o?.subclassLevel !== void 0 && o?.subclassLevel !== null ? Number(o.subclassLevel) : null,
				needsSubclass: !!o?.needsSubclass,
				spellcasting: Bs(t),
				hitDice: zs(t),
				multiclass: Rs(t)
			}
		};
		l.push(d);
	}
	for (let t of [...e.items].filter((e) => e.type === "race" || e.type === "background")) {
		let e = L(t, r);
		l.push({
			key: String(t.type),
			kind: t.type,
			itemId: String(t.id),
			parentId: null,
			name: e.name,
			source: Is(t),
			level: 0,
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {}
		});
	}
	return l;
}
function Hs(e) {
	return e && typeof e == "object" && "$t" in e ? e : d(String(e ?? ""));
}
function Us(e, t, n, r = [], i) {
	let a = {}, o = e?.items?.values ? [...e.items.values()] : [...e?.items ?? []], s = (e) => String(e?.id ?? e?._id ?? ""), c = new Map(o.map((e) => [s(e), e])), l = Array.isArray(i?.items) ? i.items : [], u = new Map(l.map((e) => [String(e?._id ?? e?.id ?? ""), e])), d = /* @__PURE__ */ new Set();
	for (let e of t) if (e.gained) for (let t of e.items) d.add(String(t.id));
	let f = (e) => {
		let t = L(e, n);
		return {
			id: s(e),
			label: t.name,
			level: Number(e?.system?.level ?? 0),
			...t.author ? { author: t.author } : {}
		};
	};
	for (let r of t) {
		if (!r.gained || !r.items.length && !r.keys.length && !r.hp) continue;
		let t = r.items.flatMap((t) => {
			let r = e.items?.get?.(t.id);
			if (!r) return [];
			let i = L(r, n);
			return [{
				id: t.id,
				label: i.name,
				part: t.part,
				...i.author ? { author: i.author } : {}
			}];
		}), i = r.keys.map((e) => ({
			key: e.key,
			label: e.label,
			...e.value === void 0 ? {} : { value: e.value },
			...e.author ? { author: e.author } : {}
		}));
		(t.length || i.length || r.hp) && (a[r.itemId] ??= []).push({
			itemId: r.itemId,
			itemType: r.itemType,
			ref: r.ref,
			level: r.level,
			advancement: r.advancement,
			type: r.type,
			title: r.title,
			items: t,
			keys: i,
			hp: r.hp
		});
	}
	let p = e?.flags?.["tavern-trpg"]?.grants, m = Array.isArray(p) ? p : [], h = /* @__PURE__ */ new Set();
	for (let e of r) {
		let t = re(e);
		t && h.add(t);
	}
	let v = o.filter((e) => e?.type === "class" || e?.type === "subclass").map((e) => ({
		item: e,
		itemId: s(e),
		itemType: String(e.type),
		identifier: String(e.system?.identifier ?? ""),
		sourceKey: `${String(e.type)}:${String(e.system?.identifier ?? "")}`
	})), y = (e) => {
		let t = v.find((t) => t.itemType === "class" && t.identifier === e.cls);
		if (e.sub) {
			let t = v.find((t) => t.itemType === "subclass" && t.identifier === e.sub && (String(t.item?.system?.classIdentifier ?? "") === String(e.cls ?? "") || !t.item?.system?.classIdentifier));
			if (t) return t;
		}
		return t;
	}, b = /* @__PURE__ */ new Map(), x = (e, t, n, r, i, a) => {
		let o = `${a}:${e.itemId}:${t}:${n}:${r}`, s = b.get(o);
		if (!s) {
			let n = {
				itemId: e.itemId,
				itemType: e.itemType,
				ref: g(e.item) ?? "",
				level: t,
				advancement: o,
				type: "SpellGrant",
				title: _(i),
				items: [],
				keys: [],
				hp: null,
				spells: [],
				gone: []
			};
			s = {
				row: n,
				spells: n.spells,
				gone: n.gone,
				key: o
			}, b.set(o, s);
		}
		return s;
	}, S = /* @__PURE__ */ new Set();
	for (let e of m) {
		let t = [...new Set((e.levels ?? []).map(Number).filter((e) => Number.isFinite(e)))].sort((e, t) => e - t);
		if (!t.length) continue;
		let n = y(e);
		if (!n) continue;
		let r = Math.max(...t), i = n.itemType === "class" ? n.item : o.find((t) => t?.type === "class" && String(t.system?.identifier ?? "") === String(e.cls ?? "")), a = Number(i?.system?.levels ?? n.item?.system?.levels ?? 0), s = a > 0 ? Math.min(r, a) : r, l = t.join(","), p = t.length > 1 ? `（${t[0]}–${t[t.length - 1]} 级一起选的）` : "";
		for (let t of e.items ?? []) {
			let e = String(t);
			if (d.has(e) || S.has(e)) continue;
			let r = h.has(e), i = r ? u.get(e) : c.get(e);
			if (!i || String(i.type ?? "") !== "spell") continue;
			let a = Number(i.system?.level ?? 0) === 0 ? "戏法" : "法术", o = x(n, s, a, l, `${a}${p}`, "grant");
			(r ? o.gone : o.spells).push(f(i)), S.add(e);
		}
	}
	for (let e of b.values()) (e.spells.length || e.gone.length) && (a[e.row.itemId] ??= []).push(e.row);
	return a;
}
// src/rules/kernel/frame/origin-grants.ts
var Ws = {
	weapon: "equipment",
	equipment: "equipment",
	tool: "equipment",
	consumable: "equipment",
	container: "equipment",
	loot: "equipment",
	feat: "features",
	spell: "spells"
}, Gs = {
	skills: "proficiencies",
	languages: "proficiencies"
}, Ks = /* @__PURE__ */ new Set(["ItemGrant", "ItemChoice"]), qs = (e) => e === "race" || e === "background", Js = it(["DND5E.ADVANCEMENT.Size.Title"], "体型"), Ys = it(["DND5E.HitPoints"], "生命值"), Xs = it(["DND5E.CreatureType"], "生物类型"), Zs = [{
	data: "movement",
	values: "speeds",
	names: "movementTypes",
	units: "movementUnits",
	title: it(["DND5E.Speed"], "速度")
}, {
	data: "senses",
	values: "ranges",
	names: "senses",
	units: "movementUnits",
	title: it(["DND5E.Senses"], "感官")
}];
function Qs(e) {
	let t = Ws[e.type] ?? "other";
	if (t === "features" && e.system?.type?.value === "race" && e.flags?.plutonium?.page === "raceFeature") {
		let t = e.system.activities;
		if (!(t?.size ?? Object.keys(t ?? {}).length) && !e.effects?.size && !Object.keys(e.advancement?.byId ?? {}).length) return null;
	}
	return t;
}
function $s(e, t, n) {
	typeof e == "string" ? n(e, t) : Array.isArray(e) ? e.forEach((e, r) => $s(e, {
		...t,
		path: [...t.path, r]
	}, n)) : e && typeof e == "object" && "entries" in e && $s(e.entries, {
		...t,
		path: [...t.path, "entries"]
	}, n);
}
var ec = globalThis;
function tc(e, t, n) {
	let r = e.system?.description?.value;
	if (typeof r != "string" || !r.trim()) return;
	let i = document.createElement("template");
	i.innerHTML = r;
	let a = i.content;
	a.querySelectorAll("script, style, .ve-rd__h").forEach((e) => e.remove());
	let o = (e) => String(ec.Renderer?.stripTags(e) ?? e).replace(/\s+/g, " ").trim(), s = a.querySelectorAll(".ve-rd__b p, .ve-rd__b li"), c = (s.length ? [...s] : [...a.querySelectorAll("p, li")]).map((e) => o(e.textContent ?? "")).filter(Boolean), l = c.filter((e) => e.length >= 44), u = l.length ? l : c, f = u[0] ?? o(a.textContent ?? "");
	if (!f) return;
	let p = e.flags?.plutonium, m = ec.UrlUtil?.URL_TO_HASH_BUILDER?.[p?.propDroppable], h = t.$t === "entry" && t.at ? [{
		entry: t.at.entry,
		path: t.at.path.slice(0, -1)
	}] : n.flatMap((e, t) => m && e?.name && (!e.__prop || e.__prop === p.propDroppable) && m(e) === p.hash ? [{
		entry: t,
		path: []
	}] : []), g = new Map(u.map((e) => [e, []]));
	for (let e of h) $s(e.path.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, n[e.entry]), e, (e, t) => {
		g.get(o(e))?.push(t);
	});
	for (let [e, t] of g) if (t.length === 1) return d(e, _(e), t[0]);
	return d(f, _(f));
}
function nc(e, t, n) {
	let r = {}, i = (e, t) => {
		let n = r[e] ??= [];
		n.some((e) => e.id === t.id) || (t.group === "other" && (t.title ??= u("成长项目")), n.push(t));
	};
	for (let r of t) {
		if (!r.gained || !qs(r.itemType)) continue;
		let { ref: t, advancement: a, level: o, type: s, itemId: c } = r, l = `${a}:${o}`, d = (e) => ({
			ref: t,
			advancement: a,
			level: o,
			...e ? { part: e } : {}
		});
		if (Ks.has(s)) for (let { id: t, part: a } of r.items) {
			let l = e.items.get(t);
			if (!l) continue;
			let f = Qs(l);
			if (!f) continue;
			let p = L(l, n);
			i(c, {
				id: `item:${t}`,
				group: f,
				type: s,
				level: o,
				label: p.name,
				...f === "other" ? { title: r.title ?? u("授予条目") } : {},
				...p.author ? { author: p.author } : {},
				...f === "features" ? { summary: tc(l, p.name, n) } : {},
				...f === "features" && !p.author && p.name.$t === "entry" && p.name.at ? { linkToOrigin: !0 } : {},
				...a ? { target: d(a) } : {}
			});
		}
		else {
			for (let e of r.keys) {
				let t = s === "AbilityScoreImprovement" ? "abilities" : s === "Trait" ? Gs[e.key.split(":", 1)[0]] ?? "other" : "other", n = e.label ?? _(e.key);
				i(c, {
					id: `${l}:${e.key}`,
					group: t,
					type: s,
					level: o,
					...t === "other" && r.title ? { title: r.title } : {},
					label: e.value === void 0 ? n : u("{0} {1}", n, _(`${e.value > 0 ? "+" : ""}${e.value}`)),
					...e.author ? { author: e.author } : {},
					target: d(e.key)
				});
			}
			if (r.hp) i(c, {
				id: l,
				group: "other",
				type: s,
				level: o,
				title: r.title ?? Ys,
				label: _(`${r.hp.value > 0 ? "+" : ""}${r.hp.value}`)
			});
			else if (r.scale.length) for (let [e, t] of r.scale.entries()) i(c, {
				id: `${l}:${e}`,
				group: "other",
				type: s,
				level: o,
				title: t.label ?? r.title ?? void 0,
				label: _(String(t.to))
			});
			else !r.keys.length && r.complete !== "unconfigured" && r.summary && i(c, {
				id: l,
				group: "other",
				type: s,
				level: o,
				label: r.summary,
				title: s === "Size" ? Js : r.title ?? void 0,
				...s === "Size" ? { target: d() } : {}
			});
		}
	}
	for (let t of e.items) {
		if (t.type !== "race") continue;
		let n = g(t), r = ec.CONFIG.DND5E, a = t.system?.type?.value;
		a && i(t.id, {
			id: "creatureType",
			group: "other",
			type: "CreatureType",
			level: 0,
			title: Xs,
			label: I("creatureTypes", r.creatureTypes)[a] ?? _(a)
		});
		for (let a of Zs) {
			let o = t.system?.[a.data], s = I(a.names, r[a.names]), c = o?.units || e.system.attributes?.[a.data]?.units || "", l = I(a.units, r[a.units])[c] ?? _(c);
			for (let e of Object.keys(r[a.names])) {
				let r = o?.[a.values]?.[e];
				if (typeof r != "number" && typeof r != "string" || !String(r).trim() || Number(r) <= 0) continue;
				let c = `system.${a.data}.${a.values}.${e}`, d = a.data === "movement" && e === "walk" ? it(["DND5E.MOVEMENT.Type.Walk"], "步行") : s[e] ?? _(e);
				i(t.id, {
					id: c,
					group: "other",
					type: a.data,
					level: 0,
					title: a.title,
					label: u("{0} {1} {2}", d, _(String(r)), l),
					...n && t.system.schema?.getField?.(c.slice(7)) ? { target: {
						ref: n,
						part: c
					} } : {}
				});
			}
		}
	}
	return r;
}
async function rc(e, t, n, r = [], i) {
	let a = nc(e, t, n), o = new Set([...e.items].filter((e) => qs(e.type)).map(g)), s = r.filter((e) => o.has(e.ref) && (e.advancement || e.part));
	if (i && s.length) {
		let t = new e.constructor(structuredClone(i)), r = await Fs(t, (e) => qs(e.item.type));
		for (let [e, i] of Object.entries(nc(t, r, n))) {
			let t = new Map((a[e] ?? []).map((e) => [e.id, e]));
			a[e] = [...i.flatMap((e) => {
				let n = t.get(e.id);
				t.delete(e.id);
				let r = e.target;
				return r && s.some((e) => T(e, r)) ? [e] : n ? [n] : [];
			}), ...t.values()];
		}
	}
	for (let e of Object.values(a)) for (let t of e) {
		let e = t.target;
		e && s.some((t) => T(t, e)) && (t.takenDown = !0);
	}
	return a;
}
// src/rules/kernel/frame/official-form.ts
var ic = globalThis, ac = (e) => e?.textContent?.replace(/\s+/g, " ").trim() || null, oc = (e) => /checkbox/i.test(e.tagName + (e.getAttribute("type") ?? ""));
function sc(e) {
	let t = e.getAttribute("id"), n = e.getRootNode(), r = (t ? n.querySelector?.(`label[for="${CSS.escape(t)}"]`) : null) ?? e.closest("label");
	return r && oc(e) ? ac(r) : ac(e.closest(".form-group, fieldset")?.querySelector(":scope > label, :scope > legend")) ?? ac(r);
}
async function cc(e, t, n, r) {
	if (!e) return;
	let i = (e) => Object.setPrototypeOf(e, ic.Object.prototype), a = new e(i({ document: t })), o = Object.keys(e.PARTS ?? {}), s = i({
		parts: o,
		isFirstRender: !0,
		force: !0
	});
	a._configureRenderOptions(s);
	let c = await a._prepareContext(s);
	await a._preRender(c, s);
	let l = /* @__PURE__ */ new Map();
	for (let t of o) {
		let o;
		try {
			o = await a._renderHTML(c, i({
				...s,
				parts: [t]
			}));
		} catch (n) {
			console.warn(`[trpg-assistant] 官方编辑窗「${e.name}」的 ${t} 部分拼不出来，这部分的格子名 / 选项照字段定义`, n);
			continue;
		}
		for (let e of Object.values(o)) for (let t of e?.querySelectorAll?.("[name]") ?? []) {
			let e = t.getAttribute("name");
			if (!e) continue;
			let i = [...t.querySelectorAll("option")].map((e) => [String(e.value), ac(e) ?? ""]), a = `${n}${e}`, o = r.get(a);
			if (r.set(a, {
				label: o?.label ?? sc(t),
				options: o?.options ?? (i.length ? i : null)
			}), oc(t) && a.includes(".")) {
				let e = a.slice(0, a.lastIndexOf(".")), n = l.get(e) ?? {
					label: ac(t.closest(".form-group, fieldset")?.querySelector(":scope > label, :scope > legend")),
					options: []
				};
				n.options.push([a.slice(e.length + 1), sc(t) ?? a.slice(e.length + 1)]), l.set(e, n);
			}
		}
	}
	for (let [e, t] of l) !r.has(e) && t.options.length > 1 && r.set(e, t);
}
async function lc(e, t) {
	let n = /* @__PURE__ */ new Map();
	try {
		if (t) {
			let r = e.system?.activities?.get?.(t);
			r && await cc(r.constructor?.metadata?.sheetClass, r, `system.activities.${t}.`, n);
		} else await cc(e._getSheetClass?.() ?? ic.dnd5e?.applications?.item?.ItemSheet5e, e, "", n);
	} catch (e) {
		console.warn("[trpg-assistant] 官方编辑窗没拼出来，格子名 / 选项照字段定义", e);
	}
	return n;
}
function uc(e, t, n) {
	return e.get(`${t}.0.${n}`) ?? e.get(`_.${n}`) ?? [...e.entries()].find(([e]) => e.endsWith(`._.${n}`))?.[1];
}
// src/rules/kernel/frame/activities.ts
var dc = globalThis, fc = /^system\.activities\.([^.]+)(?:\.(.+))?$/;
function pc(e) {
	let t = fc.exec(e);
	return t ? {
		id: t[1],
		rest: t[2] ?? null
	} : null;
}
var mc = /^(_id|type)$/;
function hc(e, t) {
	let n = pc(t);
	if (!n) return;
	let r = e.system?.activities?.get?.(n.id);
	if (!r) return;
	let i = r.constructor?.schema;
	return n.rest ? i?.getField?.(n.rest) : i;
}
function gc(e, t) {
	let n = pc(t);
	return n ? !n.rest || mc.test(n.rest.split(".")[0]) ? !1 : !!hc(e, t) : null;
}
function _c(e, t) {
	let n = dc.CONFIG?.DND5E?.activityTypes ?? {}, r = Object.values(n)[0]?.documentClass;
	return (typeof r?._createDialogTypes == "function" ? r._createDialogTypes(e) : Object.keys(n)).filter((e) => n[e]?.documentClass).map((e) => ({
		value: e,
		label: t(n[e].documentClass.metadata?.title),
		img: n[e].documentClass.metadata?.img ?? null
	}));
}
function vc(e, t) {
	let n = dc.CONFIG.DND5E.activityTypes[t]?.documentClass;
	if (!e.system?.activities || !n || !_c(e, () => null).some((e) => e.value === t)) throw Error(`这件物品不能添加此动作：${t}`);
	let r = e.toObject(), i = new e.constructor(r, { parent: e.parent }), a = new n({ type: t }, { parent: i });
	return r.system.activities = {
		...r.system.activities,
		[a.id]: a.toObject()
	}, {
		doc: new e.constructor(r, { parent: e.parent }),
		path: `system.activities.${a.id}`
	};
}
async function yc(e, t) {
	let n = e.items.get(t.itemId, { strict: !0 });
	if (!n.system?.activities) throw Error(`这件物品没有动作这一项：${n.name}`);
	if (t.op === "create") {
		await n.createActivity(t.type, t.data ?? {}, { renderSheet: !1 });
		return;
	}
	let r = n.system.activities.get(t.id);
	if (!r) throw Error(`这件物品里没有这条动作：${t.id}`);
	if (t.op === "delete") {
		await n.deleteActivity(t.id);
		return;
	}
	let i = r.toObject();
	delete i._id, typeof i.name == "string" && i.name && (i.name = `${i.name}（副本）`), await n.createActivity(i.type, i, { renderSheet: !1 });
}
// src/rules/kernel/frame/activity-options.ts
var bc = globalThis, xc = (e) => Object.entries(e ?? {}).map(([e, t]) => [e, typeof t == "string" ? t : t?.label ?? t?.name ?? e]), Sc = () => xc(bc.CONFIG.DND5E.abilities), Cc = (e) => RegExp(`^system\\.activities\\.[^.]+\\.${e}$`), wc = { "target\\.template\\.units": () => xc(bc.CONFIG.DND5E.movementUnits) }, Tc = () => [...Object.entries(bc.CONFIG.DND5E.limitedUsePeriods).filter(([, e]) => !e.deprecated).map(([e, t]) => [e, t.label]), ["recharge", "DND5E.USES.Recovery.Recharge.Label"]], Ec = () => [
	["recoverAll", "DND5E.USES.Recovery.Type.RecoverAll"],
	["loseAll", "DND5E.USES.Recovery.Type.LoseAll"],
	["formula", "DND5E.USES.Recovery.Type.Formula"]
], Dc = [
	...Object.entries(wc).map(([e, t]) => ({
		path: Cc(e),
		options: t
	})),
	{
		path: Cc("attack\\.abilities"),
		options: () => Sc()
	},
	{
		path: Cc("(damage\\.parts|healing)\\.scaling\\.mode"),
		options: () => [["", "DND5E.DAMAGE.Scaling.None"], ...Object.entries(bc.CONFIG.DND5E.damageScalingModes).map(([e, t]) => [e, t.label])]
	},
	{
		path: Cc("consumption\\.targets\\.scaling\\.mode"),
		options: () => [["", "DND5E.CONSUMPTION.Scaling.None"], ["amount", "DND5E.CONSUMPTION.Scaling.Amount"]]
	},
	{
		path: Cc("uses\\.recovery\\.period"),
		options: Tc
	},
	{
		path: Cc("uses\\.recovery\\.type"),
		options: Ec
	},
	{
		path: Cc("activity\\.id"),
		options: (e, t) => [...t?.system?.activities ?? []].filter((t) => t.type !== "forward" && t.id !== pc(e)?.id).map((e) => [e.id, e.name || e.constructor?.metadata?.title || e.id])
	}
], V = globalThis;
function H(e) {
	return typeof e != "string" || !e.trim() ? null : k(e) || (F(e, null) ?? c(e, null));
}
var Oc = (e) => Object.entries(e ?? {}).map(([e, t]) => [e, typeof t == "string" ? t : t?.label ?? t?.name ?? e]), kc = /* @__PURE__ */ new Map();
function Ac(e, t) {
	let n = V.CONFIG.DND5E, r = e?.type === "equipment" ? {
		...n.armorIds,
		...n.shieldIds
	} : n[`${e?.type}Ids`];
	if (!r || typeof r != "object") return [];
	let a = Object.keys(r).filter((e) => kc.has(e)).map((e) => [e, i(e, kc.get(e))]);
	if (t?.options?.length) {
		let e = new Set(t.options.map(([e]) => e));
		a = a.filter(([t]) => e.has(String(t)));
	}
	if (!a.length) return [];
	let o = String(e?.system?._source?.type?.baseItem ?? e?.system?.type?.baseItem ?? "");
	return [
		["", "DND5E.None"],
		...o && !(o in r) ? [[o, o]] : [],
		...a
	];
}
var jc = [
	{
		path: /\.roll\.mode$/,
		options: () => [
			[-1, "DND5E.Disadvantage"],
			[0, "DND5E.Normal"],
			[1, "DND5E.Advantage"]
		]
	},
	{
		path: /^system\.abilities\.[^.]+\.proficient$/,
		options: () => [0, 1].map((e) => [e, V.CONFIG.DND5E.proficiencyLevels[e]])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.value$/,
		options: () => Object.entries(V.CONFIG.DND5E.proficiencyLevels).map(([e, t]) => [Number(e), t])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.ability$|^system\.attributes\.spellcasting$/,
		options: () => Object.entries(V.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(init|concentration)\.ability$/,
		options: (e) => [["", Uc(e)], ...Object.entries(V.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])]
	},
	{
		path: /^system\.attributes\.ac\.calcs?$/,
		options: () => Object.entries(V.CONFIG.DND5E.armorClasses).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(movement|senses)\.units$/,
		options: () => Object.entries(V.CONFIG.DND5E.movementUnits).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.type\.value$/,
		options: (e, t) => Oc({
			weapon: V.CONFIG.DND5E.weaponTypes,
			equipment: V.CONFIG.DND5E.equipmentTypes,
			consumable: V.CONFIG.DND5E.consumableTypes,
			tool: V.CONFIG.DND5E.toolTypes,
			loot: V.CONFIG.DND5E.lootTypes,
			feat: V.CONFIG.DND5E.featureTypes
		}[t?.type] ?? {})
	},
	{
		path: /^system\.type\.subtype$/,
		options: (e, t) => Oc({
			consumable: V.CONFIG.DND5E.consumableTypes,
			loot: V.CONFIG.DND5E.lootTypes,
			feat: V.CONFIG.DND5E.featureTypes
		}[t?.type]?.[t?.system?.type?.value]?.subtypes)
	},
	{
		path: /^system\.rarities$/,
		options: () => Oc(V.CONFIG.DND5E.itemRarity)
	},
	{
		path: /^system\.properties$/,
		options: (e, t) => Bc.has(t?.type) ? [...t?.system?.validProperties ?? []].map((e) => [String(e), V.CONFIG.DND5E.itemProperties?.[e]?.label ?? String(e)]) : []
	},
	{
		path: /^system\.uses\.recovery\.period$/,
		options: () => Tc()
	},
	{
		path: /^system\.uses\.recovery\.type$/,
		options: () => Ec()
	},
	{
		path: /^system\.type\.baseItem$/,
		options: (e, t, n) => Ac(t, n)
	},
	{
		path: /^system\.ammunition\.type$/,
		options: () => [["", "DND5E.None"], ...Oc(V.CONFIG.DND5E.consumableTypes?.ammo?.subtypes)]
	},
	{
		path: /^system\.attunement$/,
		options: () => [["", "DND5E.AttunementNone"], ...Oc(V.CONFIG.DND5E.attunementTypes)]
	},
	{
		path: /^system\.prepared$/,
		options: (e, t) => t?.type === "spell" ? Object.values(V.CONFIG.DND5E.spellPreparationStates).map((e) => [Number(e.value), e.label]) : []
	},
	{
		path: /^system\.sourceItem$/,
		options: (e, t) => {
			if (t?.type !== "spell" || !t.actor) return [];
			let n = String(t.system?._source?.sourceItem ?? ""), r = [...t.actor.items].filter((e) => e.type === "class" || e.type === "subclass").map((e) => [`${e.type}:${e.system.identifier}`, L(e, []).name]);
			return [
				["", "DND5E.None"],
				...n && !r.some(([e]) => e === n) ? [[n, n]] : [],
				...r
			];
		}
	},
	{
		path: /^system\.(weight\.units|capacity\.weight\.units)$/,
		options: () => Oc(V.CONFIG.DND5E.weightUnits)
	},
	...Dc
], Mc = { "system.attributes.ac.calcs": (e, t) => {
	let n = e.system?.attributes?.ac ?? {};
	return Object.fromEntries(t.flatMap((e) => {
		let t = V.CONFIG.DND5E.armorClasses?.[e];
		if (!t) return [];
		let r = (typeof t.armored != "boolean" || t.armored === !!n.equippedArmor) && (typeof t.shielded != "boolean" || t.shielded === !!n.equippedShield);
		return [[e, e === n.calc ? "live" : r ? "lower" : "unfit"]];
	}));
} }, Nc = {
	msak: "近战法术攻击",
	mwak: "近战武器攻击",
	rsak: "远程法术攻击",
	rwak: "远程武器攻击"
}, Pc = {
	check: "属性检定",
	save: "属性豁免",
	skill: "技能检定",
	tool: "工具检定"
}, Fc = [
	{
		path: /^system\.skills\.[^.]+\.roll\.bonus$/,
		label: "技能检定调整值"
	},
	{
		path: /^system\.skills\.[^.]+\.bonuses\.passive$/,
		label: "被动调整值"
	},
	{
		path: /^system\.skills\.[^.]+\.value$/,
		label: "技能熟练等级"
	},
	{
		path: /^system\.rolls\.ability\.(check|save|skill|tool)\.bonus$/,
		label: (e) => `全局${Pc[e[1]]}调整值`
	},
	{
		path: /^system\.rolls\.attack\.bonus$/,
		label: "全局攻击调整值"
	},
	{
		path: /^system\.rolls\.attack\.(msak|mwak|rsak|rwak)\.bonus$/,
		label: (e) => `${Nc[e[1]]}调整值`
	},
	{
		path: /^system\.rolls\.damage\.(msak|mwak|rsak|rwak)\.bonus$/,
		label: (e) => `${Nc[e[1]]}伤害调整值`
	},
	{
		path: /^system\.bonuses\.spell\.dc$/,
		label: "全局法术DC调整值"
	},
	{
		path: /^system\.abilities\.[^.]+\.check\.roll\.bonus$/,
		label: "检定调整值"
	},
	{
		path: /^system\.abilities\.[^.]+\.save\.roll\.bonus$/,
		label: "豁免调整值"
	},
	{
		path: /^system\.abilities\.[^.]+\.attack\.roll\.bonus$/,
		label: "攻击调整值"
	},
	{
		path: /^system\.abilities\.[^.]+\.proficient$/,
		label: "豁免熟练等级"
	}
], Ic = String.raw`^system\.(?:damage\.(?:base|versatile)|activities\.[^.]+\.damage\.parts)`, Lc = [
	{
		path: /^system\.prepared$/,
		key: "DND5E.Preparation"
	},
	{
		path: /^system\.uses\.max$/,
		key: "DND5E.USES.FIELDS.uses.max.label"
	},
	{
		path: /^system\.uses\.spent$/,
		key: "DND5E.USES.FIELDS.uses.spent.label"
	},
	{
		path: /^system\.uses\.recovery$/,
		key: "DND5E.USES.FIELDS.uses.recovery.label"
	},
	{
		path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.period$/,
		key: "DND5E.USES.FIELDS.uses.recovery.FIELDS.period.label"
	},
	{
		path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.type$/,
		key: "DND5E.USES.FIELDS.uses.recovery.FIELDS.type.label"
	},
	{
		path: /^system\.(?:activities\.[^.]+\.)?uses\.recovery\.formula$/,
		key: "DND5E.USES.FIELDS.uses.recovery.FIELDS.formula.label"
	},
	{
		path: RegExp(`${Ic}\\.number$`),
		key: "DND5E.Number"
	},
	{
		path: RegExp(`${Ic}\\.denomination$`),
		key: "DND5E.Die"
	},
	{
		path: RegExp(`${Ic}\\.bonus$`),
		key: "DND5E.Bonus"
	},
	{
		path: RegExp(`${Ic}\\.modifiers$`),
		key: "DND5E.RollModifiers"
	},
	{
		path: RegExp(`${Ic}\\.types$`),
		key: "DND5E.Type"
	},
	{
		path: RegExp(`${Ic}\\.custom\\.enabled$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.enabled.label"
	},
	{
		path: RegExp(`${Ic}\\.custom\\.formula$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.formula.label"
	},
	{
		path: RegExp(`${Ic}\\.scaling\\.mode$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.mode.label"
	},
	{
		path: RegExp(`${Ic}\\.scaling\\.number$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.number.label"
	},
	{
		path: RegExp(`${Ic}\\.scaling\\.formula$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.formula.label"
	}
], Rc = (e) => {
	let t = Lc.find((t) => t.path.test(e));
	return t ? k(t.key) : null;
}, zc = [/^system\.attributes\.ac\.formulas$/, /^system\.uses\.recovery$/], Bc = /* @__PURE__ */ new Set([
	"weapon",
	"equipment",
	"consumable",
	"tool",
	"container",
	"loot"
]);
function Vc(e, t) {
	if (Bc.has(t?.type) && e.startsWith("system.") && !pc(e) && Wc.has("system.identifier")) {
		for (let t of Wc.keys()) if (t === e || t.startsWith(`${e}.`)) return !0;
		return !1;
	}
}
function Hc(e, t) {
	let n = `DND5E.ARMORCLASS.FIELDS.${e.replace(/^system\./, "")}.element.${t}`;
	return [
		{
			value: "any",
			label: u("不限")
		},
		{
			value: "true",
			label: k(`${n}.required`) ?? _("true")
		},
		{
			value: "false",
			label: k(`${n}.excluded`) ?? _("false")
		}
	];
}
function Uc(e) {
	let t = e.includes(".concentration.") ? "concentration" : "initiative", n = V.CONFIG.DND5E.defaultAbilities?.[t], r = H(V.CONFIG.DND5E.abilities?.[n]?.label);
	return r ? u("默认（{0}）", r) : "DND5E.Default";
}
var Wc = /* @__PURE__ */ new Map(), Gc = (e) => e?.options?.length ? e.options.map(([e, t]) => ({
	value: e,
	label: t ? O(t) : _(e)
})) : void 0, Kc = (e) => e?.label ? O(e.label) : null, qc = (e, t, n) => {
	let r = jc.find((t) => t.path.test(e))?.options(e, t, n);
	if (r?.length) return r.map(([e, t]) => ({
		value: String(e),
		label: (typeof t == "string" ? H(t) : v(t) ? t : null) ?? _(String(e))
	}));
};
function Jc(e) {
	let t = e?.choices;
	if (typeof t == "function" && (t = t()), t) return (Array.isArray(t) ? t.map((e) => [String(e), e]) : Object.entries(t)).map(([e, t]) => ({
		value: e,
		label: H(typeof t == "string" ? t : t?.label ?? t?.name ?? e) ?? _(e)
	}));
}
function Yc(e) {
	let t = V.foundry.data.fields, n = V.dnd5e?.dataModels?.fields ?? {};
	if (e instanceof t.BooleanField) return "boolean";
	if (e instanceof t.NumberField) return "number";
	if (e instanceof t.HTMLField) return "html";
	if (e instanceof t.SetField || e instanceof t.ArrayField) {
		let n = e.element;
		return n instanceof t.StringField ? Jc(n) ? "multi" : "tags" : null;
	}
	return n.FormulaField && e instanceof n.FormulaField ? "formula" : e instanceof t.StringField ? Jc(e) ? "select" : "text" : null;
}
function Xc(e, t, n, r) {
	let i = V.foundry.data.fields;
	return Object.entries(e).flatMap(([e, a]) => {
		if (e.startsWith("_")) return [];
		let o = t ? `${t}.${e}` : e;
		if (a instanceof i.SchemaField) return Xc(a.fields, o, n, r);
		let s = a instanceof i.BooleanField && !!a.nullable, c = uc(Wc, n, o), l = qc(`${n}.${o}`, r) ?? Gc(c), u = s ? "select" : l && a instanceof i.SetField ? "multi" : l && (a instanceof i.StringField || a instanceof i.NumberField) ? "select" : Yc(a);
		return u ? [{
			path: o,
			label: H(a.label) ?? Rc(`${n}.${o}`) ?? Kc(c),
			hint: H(a.hint),
			kind: u,
			...s ? {
				tri: !0,
				choices: Hc(n, e)
			} : l ? {
				choices: l,
				...a instanceof i.NumberField ? { numeric: !0 } : {}
			} : {}
		}] : [];
	});
}
function Zc(e, t, n, r, i) {
	let a = V.foundry.data.fields, o = Wc.get(t), s = {
		path: t,
		label: H(e.label) ?? Rc(t) ?? Kc(o),
		hint: H(e.hint)
	};
	if (e instanceof a.SchemaField && !(e instanceof a.EmbeddedDataField && !e.fields)) {
		if (r > 4) return null;
		let a = Object.entries(e.fields ?? {}).map(([e, a]) => Zc(a, `${t}.${e}`, n?.[e], r + 1, i)).filter((e) => !!e);
		return a.length ? {
			...s,
			children: a
		} : null;
	}
	if (e.model instanceof a.DataField && e instanceof a.ObjectField && n && typeof n == "object") {
		if (r > 4) return null;
		let a = Object.keys(n).map((a) => Zc(e.model, `${t}.${a}`, n[a], r + 1, i)).filter((e) => !!e);
		return a.length ? {
			...s,
			children: a
		} : null;
	}
	if ((zc.some((e) => e.test(t)) || pc(t)) && e instanceof a.ArrayField && e.element instanceof a.SchemaField) {
		if (pc(t) && "_id" in e.element.fields) return null;
		let r = Xc(e.element.fields, "", t, i);
		if (!r.length) return null;
		let a = Vc(t, i);
		return {
			...s,
			kind: "records",
			fields: r,
			...pc(t) || t === "system.uses.recovery" ? { keepOrder: !0 } : {},
			...a === void 0 ? {} : { onPage: a },
			blank: e.element.getInitialValue?.() ?? {},
			value: (Array.isArray(n) ? n : []).map((e) => JSON.parse(JSON.stringify(e)))
		};
	}
	let c = qc(t, i, o) ?? Gc(o), l = c && e instanceof a.SetField ? "multi" : c && (e instanceof a.StringField || e instanceof a.NumberField) ? "select" : Yc(e);
	if (!l) return null;
	let d = e.options?.persisted === !1, f = d ? Qc(i, t) : n, p = Vc(t, i), m = {
		...s,
		kind: l,
		value: f instanceof Set ? [...f] : f ?? null,
		...d ? { derived: !0 } : {},
		...p === void 0 ? {} : { onPage: p }
	};
	c ? (m.choices = c, e instanceof a.NumberField && (m.numeric = !0)) : l === "select" && (m.choices = Jc(e)), l === "multi" && !c && (m.choices = Jc(e.element)), l === "multi" && Mc[t] && Array.isArray(m.value) && (m.chipStates = Mc[t](i, m.value));
	let h = Fc.find((e) => e.path.test(t));
	return h && (l === "formula" && (m.stepper = !0), h.label && (m.label = u(typeof h.label == "function" ? h.label(t.match(h.path)) : h.label))), l === "number" && Object.assign(m, {
		min: e.min,
		max: e.max,
		step: e.step,
		integer: !!e.integer,
		nullable: !!e.nullable
	}), m;
}
var Qc = (e, t) => t.split(".").reduce((e, t) => e == null ? void 0 : e instanceof Map ? e.get(t) : e[t], e);
function $c(e, t) {
	let n = t.split(".");
	for (let t = n.length; t > 0; t--) {
		let r = n.slice(0, t).join("."), i = (r.startsWith("system.") ? e.system?.schema?.getField(r.slice(7)) : e.schema?.getField(r))?.label;
		if (typeof i == "string" && i) return i;
	}
	return null;
}
function el(e, t) {
	let n = V.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}, r = (e) => typeof e.type == "string" ? e.type : (Object.entries(V.CONST.ACTIVE_EFFECT_MODES ?? {}).find(([, t]) => t === e.mode)?.[0] ?? "").toLowerCase(), i = (e) => H(String(n[e]?.label ?? e));
	return [...e.allApplicableEffects?.() ?? []].flatMap((n) => [...n.system?.changes ?? n.changes ?? []].map((e, t) => ({
		c: e,
		changeIndex: t
	})).filter(({ c: e }) => e.key === t || e.key.startsWith(`${t}.`) || t.startsWith(`${e.key}.`)).map(({ c: t, changeIndex: a }) => {
		let o = n.parent && n.parent !== e ? L(n.parent, []).name : null, s = r(t);
		return {
			effect: n.id,
			itemId: n.parent && n.parent !== e ? n.parent.id : null,
			name: H(n.name),
			origin: o,
			active: !n.disabled && !n.isSuppressed,
			disabled: !!n.disabled,
			manual: !!n.flags?.["tavern-trpg"]?.manual,
			key: t.key,
			keyLabel: H($c(e, t.key)),
			mode: s ? i(s) : null,
			modeCode: s,
			value: t.value,
			changeIndex: a
		};
	}));
}
async function tl(e, t, n, r) {
	return /^(weapon|equipment|tool)$/.test(e.type) && (kc = await Yr().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，基础物品先不给下拉", e), /* @__PURE__ */ new Map()))), Wc = await lc(e, r), Zc(n, t, Qc(e._source, t), 0, e);
}
var nl = (e) => !!e && typeof e == "object" && !Array.isArray(e) && (Object.getPrototypeOf(e) === Object.prototype || Object.getPrototypeOf(e) === null);
function rl(e, t) {
	if (!nl(e) || !nl(t)) return t === void 0 ? e : t;
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) r !== void 0 && (n[e] = nl(n[e]) && nl(r) ? rl(n[e], r) : r);
	return n;
}
function il(e, t) {
	return {
		activityDraftFields: (n, r, i) => e([], async () => {
			let e = t(n).items.get(r);
			if (!e) throw Error(`没有这件物品：${r}`);
			let { doc: a, path: o } = vc(e, i);
			return {
				tree: await tl(a, o, hc(a, o), pc(o)?.id),
				effects: [],
				attribution: null,
				derived: null,
				modes: []
			};
		}),
		itemDraftFields: (n, r, i) => e([], async () => {
			let e = t(n), a;
			if ("itemId" in r) {
				let t = e.items.get(r.itemId);
				if (!t) throw Error(`没有这件物品：${r.itemId}`);
				a = t.toObject();
			} else {
				let t = V.foundry?.utils?.randomID?.() ?? String(crypto.randomUUID()).replace(/-/g, "").slice(0, 16);
				a = new V.CONFIG.Item.documentClass({
					_id: t,
					name: "草稿",
					type: r.type
				}, { parent: e }).toObject();
			}
			a.system = rl(a.system ?? {}, i ?? {});
			let o = new V.CONFIG.Item.documentClass(a, { parent: e });
			return {
				tree: await tl(o, "system", o.system?.schema),
				effects: [],
				attribution: null,
				derived: null,
				modes: []
			};
		}),
		fieldInfo: (n, r) => e([], async () => {
			let e = t(n), i = r.itemId ? e.items.get(r.itemId) : e;
			if (!i) throw Error(`没有这件物品：${r.itemId}`);
			let { path: a } = r, o = hc(i, a) ?? (a === "system" ? i.system?.schema : a.startsWith("system.") ? i.system?.schema?.getField(a.slice(7)) : i.schema?.getField(a));
			if (!o) throw Error(`官方没有这个字段：${a}`);
			let s = r.itemId ? await tl(i, a, o, pc(a)?.id) : (Wc = /* @__PURE__ */ new Map(), Zc(o, a, Qc(i._source, a), 0, i)), c = r.itemId ? [] : el(e, a), l = V.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {};
			return {
				tree: s,
				effects: c,
				attribution: null,
				derived: null,
				modes: Object.entries(l).map(([e, t]) => ({
					value: e,
					label: H(String(t.label ?? e)) ?? _(e)
				})),
				durationUnits: [...V.CONST.ACTIVE_EFFECT_DURATION_UNITS ?? []].map((e) => ({
					value: e,
					label: H(`EFFECT.DURATION.UNITS.${e}`) ?? _(e)
				})),
				...r.itemId && i.system?.activities ? { activityTypes: _c(i, H) } : {}
			};
		}),
		specialTraits: (n) => e([], async () => {
			let e = t(n);
			Wc = /* @__PURE__ */ new Map();
			let r = e._source?.flags?.dnd5e ?? {}, i = e.flags?.dnd5e ?? {}, a = /* @__PURE__ */ new Map(), o = [];
			for (let [t, n] of Object.entries(V.CONFIG.DND5E.characterFlags ?? {})) {
				let s = V.foundry.utils.getProperty(r, t), c = V.foundry.utils.getProperty(i, t);
				if (n.deprecated && !s && !c) continue;
				let l = n.type === Boolean ? "boolean" : n.type === Number ? "number" : "string", u = n.choices ? Object.entries(n.choices).map(([e, t]) => ({
					value: e,
					label: H(String(typeof t == "string" ? t : t?.label ?? e))
				})) : null, d = String(n.section ?? "");
				a.has(d) || a.set(d, {
					group: "flags",
					label: H(d),
					fields: []
				});
				let f = el(e, `flags.dnd5e.${t}`).filter((e) => e.active).map((e) => ({
					name: e.name,
					origin: e.origin
				})), p = H(String(n.name ?? t));
				a.get(d).fields.push({
					key: t,
					path: `flags.dnd5e.${t}`,
					name: p,
					hint: H(String(n.hint ?? "")),
					type: l,
					choices: u,
					value: s ?? null,
					placeholder: n.placeholder ?? null,
					granted: f
				}), c != null && c !== "" && c !== !1 && o.push({
					key: t,
					name: p,
					value: l === "boolean" ? null : c,
					by: f
				});
			}
			let s = V.foundry.data.fields, c = [], l = (t, n, r) => {
				if (t instanceof s.SchemaField) {
					Object.entries(t.fields).forEach(([e, t]) => l(t, `${n}.${e}`, r));
					return;
				}
				if (r && !n.endsWith(".bonus")) return;
				let i = Zc(t, n, Qc(e._source, n), 0, e);
				i?.kind && c.push({
					key: n,
					path: n,
					name: i.label,
					hint: i.hint,
					type: i.kind === "formula" ? "formula" : i.kind === "number" ? "number" : "string",
					choices: null,
					value: i.value ?? null,
					placeholder: null,
					granted: el(e, n).filter((e) => e.active).map((e) => ({
						name: e.name,
						origin: e.origin
					})),
					stepper: !!i.stepper
				});
			}, d = e.system?.schema?.fields ?? {};
			d.bonuses && l(d.bonuses, "system.bonuses", !1), d.rolls && l(d.rolls, "system.rolls", !0);
			let f = [...a.values()];
			return c.length && f.push({
				group: "bonuses",
				label: u("全局调整值"),
				fields: c
			}), {
				sections: f,
				active: o
			};
		})
	};
}
// src/rules/kernel/frame/hp-breakdown.ts
var al = (e, t, n) => (t ?? []).map((t) => {
	let r = t.document?.parent;
	return {
		name: H(String(t.document?.name ?? t.label ?? "")) ?? _(String(t.label ?? "")),
		value: String(t.value ?? ""),
		origin: r && r !== e && r.documentName === "Item" ? L(r, n).name : null
	};
});
function ol(e, t, n) {
	if (!t) return null;
	let r = e.system?._source?.attributes?.hp ?? {}, i = t.data ?? {}, a = globalThis, o = Number(e.system?.abilities?.[a.CONFIG?.DND5E?.defaultAbilities?.hitPoints ?? "con"]?.mod ?? 0);
	return {
		levels: Number(t.levels ?? 0),
		classes: (t.classes ?? []).map((t) => {
			let r = e.items.get(t.id), i = r?.advancement?.byType?.HitPoints?.[0], a = Number(r?.system?.levels ?? 0);
			return {
				id: String(t.id),
				name: r ? L(r, n).name : _(String(t.name ?? "")),
				total: Number(t.total ?? 0),
				levels: a,
				recorded: i ? Object.keys(i.value ?? {}).length : 0,
				adjusted: Number(i ? i.getAdjustedTotal(o) : t.total ?? 0)
			};
		}),
		ability: t.ability ? {
			name: _(String(t.ability.name ?? "")),
			mod: Number(t.ability.mod ?? 0)
		} : null,
		bonuses: {
			level: String(r.bonuses?.level ?? ""),
			overall: String(r.bonuses?.overall ?? "")
		},
		effects: {
			max: al(e, t.effects?.max, n),
			level: al(e, t.effects?.bonuses, n),
			overall: al(e, t.effects?.overall, n)
		},
		base: r.max ?? null,
		tempmax: Number(r.tempmax ?? 0),
		max: Number(i.max ?? 0),
		effectiveMax: Number(i.effectiveMax ?? i.max ?? 0),
		bloodiedPct: Number(i.bloodied ?? 0),
		isNPC: !!e.system?.isNPC,
		overridden: !e.system?.isNPC && r.max !== null && r.max !== void 0 ? Number(r.max) : null,
		mod: o
	};
}
// src/rules/kernel/frame/hit-dice.ts
async function sl(e, t) {
	let { hd: n, hp: r } = e.system.attributes, i = e.system.isNPC === !0, a = i || !t ? null : n?.classes?.find((e) => e.id === t), o = i && t === null ? n : a?.system.hd;
	if (!o || o.value < 1) throw Error("这行没有可用的生命骰");
	if (r.value >= r.effectiveMax) throw Error("生命已满");
	let s = i ? `d${o.denomination}` : o.denomination, c = e.system.abilities.con.mod, l = {
		hp: r.value,
		remaining: o.value,
		max: o.max
	}, u = o.spent + 1, d = await e.rollHitDie({
		denomination: s,
		modifyHitDice: i
	}, { configure: !1 }, { create: !1 });
	if (!d?.length) throw Error("生命骰未掷出");
	a && await a.update({ "system.hd.spent": u });
	let f = a?.system.hd ?? e.system.attributes.hd;
	if (f.spent !== u) throw Error("未能扣除这颗生命骰");
	return {
		denomination: s,
		constitution: c,
		total: d.reduce((e, t) => e + t.total, 0),
		before: l,
		after: {
			hp: e.system.attributes.hp.value,
			remaining: f.value,
			max: f.max
		}
	};
}
// src/rules/kernel/frame/shell-breakdown.ts
var cl = globalThis, U = (e, t) => k(e) ?? _(t), ll = (e) => H(cl.CONFIG?.DND5E?.abilities?.[e]?.label) ?? _(e), ul = (e) => !!cl.CONFIG?.DND5E?.abilities?.[e], W = (e, t, n, r = null, i) => ({
	id: e,
	label: t,
	of: r,
	n,
	value: i ?? String(n)
}), dl = (e) => e.reduce((e, t) => e + t.n, 0), fl = (e, t) => Number(cl.dnd5e?.utils?.simplifyBonus?.(e, t) ?? 0);
function pl(e, t, n) {
	let r = e.match(/^(?:attributes\.ac\.clamped\.([a-z]+)|attributes\.ac\.(dex)|abilities\.([a-z]+)\.mod)$/i), i = r ? (r[1] ?? r[2] ?? r[3]).toLowerCase() : null;
	return i && ul(i) ? W(`term:${e}`, U("DND5E.AbilityModifier", ""), n, ll(i), t) : e === "attributes.ac.flat" ? W("flat", U("DND5E.Flat", ""), n, null, t) : e === "attributes.prof" ? W("prof", U("DND5E.ProficiencyBonus", ""), n, null, t) : W(`term:${e}`, _(`@${e}`), n, null, t);
}
function ml(e, t) {
	let n = e.system?.attributes?.ac;
	if (!n) return null;
	let r = Number(n.value ?? 0), i = (e) => U(`DND5E.ARMORCLASS.FIELDS.attributes.ac.${e}.label`, e);
	if (Number.isFinite(n.override)) return {
		total: r,
		formula: null,
		override: !0,
		rows: [W("override", i("override"), Number(n.override))]
	};
	let a = e.getRollData({ deterministic: !0 }), o = a.attributes?.ac ?? n, s = [], c = Number(o.base ?? 0), l = [];
	for (let [, e] of String(o.formula ?? "").matchAll(/@([a-z.0-9_-]+)/gi)) {
		let t = String(cl.foundry.utils.getProperty(a, e));
		if (e === "attributes.ac.armor" || t === "0") continue;
		let n = Number(t);
		Number.isFinite(n) ? (c -= n, l.push(pl(e, t, n))) : l.push(pl(e, t, 0));
	}
	let d = String(o.formula ?? "").includes("@attributes.ac.armor"), f = n.equippedArmor, p = n.activeFormula?.label ?? n.label, m = d ? f ? L(f, t).name : U("DND5E.ARMORCLASS.Calculation.Unarmored", "Unarmored") : H(String(n.label ?? "")) ?? U("DND5E.PropertyBase", "Base");
	if (c ? s.push(W("base", m, c)) : l[0]?.id === "flat" && (l[0] = {
		...l[0],
		label: m,
		of: null
	}), s.push(...l), Number(n.shield) && s.push(W("shield", n.equippedShield ? L(n.equippedShield, t).name : U("DND5E.EquipmentShield", "Shield"), Number(n.shield))), Number(n.bonus)) {
		let t = (e._prepareActiveEffectAttributions?.("system.attributes.ac.bonus") ?? []).filter((e) => e.type === "add");
		for (let e of t) s.push(W(`effect:${e.document?.id ?? s.length}`, H(String(e.document?.name ?? e.label ?? "")) ?? _(String(e.label ?? "")), Number.isFinite(Number(e.value)) ? Number(e.value) : 0, null, String(e.value)));
		let r = Number(n.bonus) - dl(t.length ? s.filter((e) => e.id.startsWith("effect:")) : []);
		r && s.push(W("bonus", i("bonus"), r));
	}
	Number(n.cover) && s.push(W("cover", i("cover"), Number(n.cover)));
	let h = r - dl(s);
	return h && s.push(W(Number(n.min) === r ? "min" : "other", Number(n.min) === r ? i("min") : u("其他"), h)), {
		total: r,
		formula: p ? H(String(p)) : null,
		override: !1,
		rows: s
	};
}
function hl(e) {
	let t = e.system?.attributes?.init;
	if (!t) return null;
	let n = String(t.ability || cl.CONFIG?.DND5E?.defaultAbilities?.initiative || "dex"), r = [W("mod", U("DND5E.AbilityModifier", ""), Number(t.mod ?? 0), ll(n))];
	Number.isNumeric?.(t.prof?.term) && Number(t.prof?.flat) && r.push(W("prof", U("DND5E.ProficiencyBonus", ""), Number(t.prof.flat)));
	let i = fl(t.roll?.bonus, e.getRollData());
	i && r.push(W("bonus", H(e.system.schema?.getField?.("attributes.init.roll.bonus")?.label) ?? u("先攻加值"), i));
	let a = Number(t.total ?? 0), o = a - dl(r);
	return o && r.push(W("other", u("其他加值"), o)), {
		total: a,
		formula: null,
		override: !1,
		rows: r
	};
}
function gl(e) {
	let t = e.system?.attributes?.concentration;
	if (!t) return null;
	let n = String(t.ability || cl.CONFIG?.DND5E?.defaultAbilities?.concentration || "con"), r = [W("save", U("DND5E.SavingThrow", ""), Number(e.system?.abilities?.[n]?.save?.value ?? 0), ll(n))], i = fl(t.roll?.bonus, e.getRollData());
	i && r.push(W("bonus", H(e.system.schema?.getField?.("attributes.concentration.roll.bonus")?.label) ?? u("专注加值"), i));
	let a = Number(t.save ?? 0), o = a - dl(r);
	return o && r.push(W("other", u("其他加值"), o)), {
		total: a,
		formula: null,
		override: !1,
		rows: r,
		limit: Number(t.limit ?? 1)
	};
}
function _l(e) {
	let t = e.system?.skills;
	if (!t) return null;
	let n = e.getRollData(), r = {};
	for (let [e, i] of Object.entries(t)) {
		let t = [W("mod", U("DND5E.AbilityModifier", ""), Number(i.mod ?? 0), ll(String(i.ability)))];
		Number(i.prof?.flat) && t.push(W("prof", U("DND5E.ProficiencyBonus", ""), Number(i.prof.flat)));
		let a = fl(i.roll?.bonus, n);
		a && t.push(W("bonus", u("调整值"), a));
		let o = Number(i.total ?? 0), s = o - dl(t);
		s && t.push(W("other", u("其他调整值"), s)), r[e] = {
			total: o,
			formula: null,
			override: !1,
			rows: t
		};
	}
	return r;
}
function vl(e) {
	let t = e.system?.details;
	if (e.type === "npc") {
		if (t?.cr === null || t?.cr === void 0) return null;
		let e = Number(t.level ?? 0);
		return Number(t.cr) >= e ? {
			kind: "cr",
			n: Math.max(Number(t.cr), 1)
		} : {
			kind: "level",
			n: e
		};
	}
	return typeof t?.level == "number" ? {
		kind: "level",
		n: t.level
	} : null;
}
// src/rules/kernel/frame/commands-sheet.ts
var G = globalThis, yl = { configure: !1 }, bl = { create: !1 }, xl = () => [
	0,
	...Array.from({ length: 7 }, (e, t) => (t + 1) / 8).filter((e) => G.dnd5e.utils.formatCR(e, { narrow: !1 }).includes("/")),
	...Object.keys(G.CONFIG.DND5E.CR_EXP_LEVELS).map(Number).filter((e) => e > 0)
], Sl = {
	challengeRating: "challengeRating",
	totalLevel: "totalLevel"
}, Cl = (e, t) => {
	let n = e.flags?.["tavern-trpg"]?.[Sl[t]];
	return typeof n == "number" && Number.isFinite(n) ? n : null;
}, wl = (e) => {
	if (e.system.isNPC) return Number.isFinite(e.system.details?.xp?.value) ? e.system.details.xp.value : null;
	let t = Cl(e, "challengeRating");
	return t === null ? null : e.getCRExp(t);
}, Tl = [
	/^_id$/,
	/^_stats(\.|$)/,
	/^type$/,
	/^items(\.|$)/,
	/^effects(\.|$)/,
	/^flags\.plutonium(\.|$)/,
	/^system\.advancement(\.|$)/
];
function El(e, t) {
	if (!t || Tl.some((e) => e.test(t))) return !1;
	if (t.startsWith("flags.")) return t.split(".").length >= 3;
	let n = gc(e, t);
	return n === null ? t.startsWith("system.") ? !!e.system?.schema?.getField?.(t.slice(7)) : !!e.schema?.getField?.(t) : n;
}
function Dl(e, t, n, r) {
	if (!El(e, t)) throw Error(`不能改这个字段：${t}`);
	if (!r) return { [t]: n };
	let i = t.lastIndexOf(".");
	return { [`${t.slice(0, i)}.-=${t.slice(i + 1)}`]: null };
}
var Ol = (e, t) => t ? e.items.get(t, { strict: !0 }) : e, kl = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => e === "document" || e === "anchor" || e === "fields" || e === "field" || e === "parent" ? void 0 : t));
function Al(e) {
	let t = /* @__PURE__ */ new Set([Object.prototype, G.foundry.abstract.DataModel.prototype]), n = [];
	for (let r = Object.getPrototypeOf(e); r && !t.has(r); r = Object.getPrototypeOf(r)) for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) t.get && !n.some(([t]) => t === e) && n.push([e, t.get]);
	return n;
}
function jl(e, t = 0, n = /* @__PURE__ */ new WeakSet()) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (t > 12 || n.has(e) || e instanceof G.foundry.abstract.Document) return;
	if (n.add(e), e instanceof Set) return [...e].map((e) => jl(e, t + 1, n));
	if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, r]) => [e, jl(r, t + 1, n)]));
	if (Array.isArray(e)) return e.map((e) => jl(e, t + 1, n));
	let r = {};
	for (let i of Object.keys(e)) {
		if (i === "parent" || i.startsWith("_")) continue;
		let a = jl(e[i], t + 1, n);
		a !== void 0 && (r[i] = a);
	}
	for (let [i, a] of Al(e)) {
		if (i in r || i === "parent" || i.startsWith("_")) continue;
		let o;
		try {
			o = a.call(e);
		} catch {
			o = void 0;
		}
		let s = jl(o, t + 1, n);
		s !== void 0 && (r[i] = s);
	}
	return r;
}
async function Ml(e, t) {
	if (!e) return null;
	let n = new e({ document: t }), r = await n._prepareContext({ parts: [] });
	return n._preparePartContext(Object.keys(e.PARTS ?? {})[0] ?? "config", r, {});
}
var Nl = {
	ability: (e, t) => e.rollAbilityCheck({ ability: t }, yl, bl),
	tool: (e, t) => e.rollToolCheck({ tool: t }, yl, bl),
	death: (e) => e.rollDeathSave({}, yl, bl),
	hitDie: (e, t) => e.rollHitDie(t ? { denomination: t } : {}, yl, bl),
	initiative: async (e) => {
		let t = e.getInitiativeRoll();
		return t ? (await t.evaluate({ allowInteractive: !1 }), [t]) : null;
	}
};
function Pl(t, n, r) {
	return {
		sheet: (e, r = [], i, a) => t([], async () => {
			let t = n(e);
			if (i?.kind === "levels") {
				let e = await Fs(t);
				return {
					levels: e,
					originGrowth: Us(t, e, r, a?.off, a?.base),
					originGrants: await rc(t, e, r, a?.off, a?.base)
				};
			}
			if (i?.kind === "parts") {
				let e = await fo(t, r, i.parts, !1);
				return {
					parts: e.parts,
					itemContext: e.itemContext
				};
			}
			let o = G.dnd5e?.applications?.actor ?? {}, s = h(), c = [...t.allApplicableEffects()], l = {
				id: t.id,
				name: t.name,
				img: t.img,
				type: t.type,
				maxLevel: G.CONFIG.DND5E.maxLevel,
				challengeRatings: xl(),
				rewardXp: wl(t),
				levelingXp: G.game.settings.get("dnd5e", "levelingMode") !== "noxp",
				flags: kl(t.flags ?? {}),
				system: jl(t.system),
				statuses: [...t.statuses ?? []],
				items: [...t.items].map((e) => ({
					...Je(e),
					img: e.img,
					sort: e.sort,
					flags: kl(e.flags ?? {}),
					system: jl(e.system),
					labels: kl(e.labels ?? {})
				})),
				effects: c.map((e) => ({
					id: e.id,
					name: e.name,
					img: e.img,
					description: e.description ?? "",
					disabled: e.disabled,
					suppressed: e.isSuppressed ?? !1,
					origin: e.origin ?? null,
					from: e.parent?.documentName === "Item" ? {
						itemId: e.parent.id,
						name: e.parent.name
					} : null,
					statuses: [...e.statuses ?? []],
					duration: kl(e.duration),
					durationSource: kl(e._source?.duration ?? null),
					changes: kl(e.system?.changes ?? e.changes ?? []),
					mark: kl(e.flags?.["tavern-trpg"] ?? null)
				}))
			};
			s.lap("data");
			let u = {
				items: [...t.items].map((e) => {
					let n = sa(e, t), i = ca(e, r);
					return {
						id: e.id,
						...L(e, r),
						...n ? { requirements: n } : {},
						...i ? { description: i } : {}
					};
				}),
				effects: c.map((e) => ({
					id: e.id,
					itemId: e.parent?.documentName === "Item" ? e.parent.id : null,
					name: go(e),
					durationNote: _o(e)
				}))
			};
			s.lap("names");
			let d = await fo(t, r, i?.parts);
			s.lap("view");
			let f = await Ps(t);
			s.lap("levels");
			let p = await Yr().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), m = Ts(t, r, f, a?.off ?? [], p);
			s.lap("traits");
			let g = d.base, _ = i?.kind === "page" ? Vs(t, g?.itemContext, g?.itemCategories, r) : void 0;
			s.lap("origins");
			let v = {
				hp: ol(t, await Ml(o.HitPointsConfig, t), r),
				ac: ml(t, r),
				init: hl(t),
				concentration: gl(t),
				skills: _l(t),
				proficiency: vl(t)
			};
			return s.lap("breakdown"), {
				...l,
				shown: u,
				view: d,
				traits: m,
				levels: void 0,
				origins: _,
				breakdown: v,
				shellRows: {
					effects: wo(t, c, r),
					slots: To(t),
					itemCharges: Ao([...t.items], (e) => L(e, []).name),
					misfiled: Eo(t)
				},
				ms: s.done()
			};
		}),
		roster: (e) => t([], async () => {
			let t = I("actorSizes", G.CONFIG.DND5E.actorSizes), n = I("creatureTypes", G.CONFIG.DND5E.creatureTypes);
			return [...G.game.actors].filter((t) => !e || e.includes(t.id)).map((e) => {
				let r = bo([...e.allApplicableEffects()]), i = [t[e.system?.traits?.size], n[e.system?.details?.type?.value]].filter(Boolean);
				return {
					id: e.id,
					name: e.name,
					img: e.img,
					type: e.type,
					system: jl(e.system),
					items: [...e.items].filter((e) => [
						"class",
						"subclass",
						"race",
						"background"
					].includes(e.type)).map((e) => ({
						id: e.id,
						type: e.type,
						name: e.name,
						levels: e.system?.levels ?? null,
						identifier: e.system?.identifier ?? null,
						classIdentifier: e.system?.classIdentifier ?? null,
						spellDc: e.system?.spellcasting?.ability && Number(e.system?.spellcasting?.save ?? e.system?.spellcasting?.dc ?? 0) || null
					})),
					conditions: r.filter(({ kind: e }) => e !== "effect").map(({ effect: e }) => go(e)),
					effects: r.filter(({ kind: e }) => e === "effect").map(({ effect: e }) => go(e)),
					kind: i
				};
			});
		}),
		difficulty: (e, n) => t([], async () => {
			let t = G.CONFIG.Actor.documentClass, r = (e) => e.map((e) => G.game.actors.get(e)).filter(Boolean), i = new t({
				name: "party",
				type: "group",
				system: {
					type: { value: "party" },
					members: r(e).map((e) => ({ actor: e.id }))
				}
			}), a = new t({
				name: "encounter",
				type: "encounter",
				system: { members: r(n).map((e) => ({
					uuid: e.uuid,
					quantity: { value: 1 }
				})) }
			}), o = i.system.level, s = i.system.creatures.length, [c, l, u] = (G.CONFIG.DND5E.ENCOUNTER_DIFFICULTY[o] ?? []).map((e) => e * s), d = await a.system.getDifficulty(i);
			return {
				rating: d,
				label: d ? k(`DND5E.ENCOUNTER.Difficulty.${d}`) : null,
				xp: await a.system.getXPValue(),
				partyLevel: o,
				partySize: s,
				thresholds: c ? {
					low: c,
					moderate: l,
					high: u
				} : null
			};
		}),
		edit: (e, r) => t([], async () => {
			let t = n(e);
			for (let e of r) if (e.kind === "set") await t.update(Dl(t, e.path, e.value, e.remove));
			else if (e.kind === "item") {
				let n = t.items.get(e.itemId, { strict: !0 });
				await n.update(Dl(n, e.path, e.value, e.remove));
			} else if (e.kind === "itemDelete") await t.deleteEmbeddedDocuments("Item", [e.itemId]);
			else if (e.kind === "effect") {
				let n = Ol(t, e.itemId).effects.get(e.effectId, { strict: !0 });
				await n.update(Dl(n, e.path, e.value, e.remove));
			} else if (e.kind === "effectCreate") await Ol(t, e.itemId).createEmbeddedDocuments("ActiveEffect", [e.data]);
			else if (e.kind === "effectDelete") await Ol(t, e.itemId).deleteEmbeddedDocuments("ActiveEffect", [e.effectId]);
			else if (e.kind === "status") await t.toggleStatusEffect(e.statusId, e.levels === void 0 ? { active: e.active ?? !0 } : { levels: e.levels });
			else if (e.kind === "activity") await yc(t, e);
			else throw Error(`不认识的改动：${e.kind}`);
			return { edits: r.length };
		}, [e]),
		previewChallenge: (e, r) => t([], async () => {
			let t = n(e);
			if (r !== null && !xl().includes(r)) throw Error("挑战等级不在可选范围内");
			if (!t.system.isNPC) return {
				xp: r === null ? null : t.getCRExp(r),
				proficiency: t.system.attributes.prof ?? null
			};
			let i = t.toObject();
			i.system.details.cr = r;
			let a = new t.constructor(i);
			return {
				xp: a.system.details.xp.value ?? null,
				proficiency: a.system.attributes.prof ?? null
			};
		}),
		awardExperience: (e, r) => t([], async () => {
			let t = n(e), i = t.system.details?.xp?.value;
			if (!t.system.isCharacter || !Number.isSafeInteger(i) || !Number.isSafeInteger(r) || r <= 0 || !Number.isSafeInteger(i + r)) throw Error("请输入有效的正整数经验值");
			return await G.dnd5e.applications.Award.awardXP(r, [t]), { value: t.system.details.xp.value };
		}, [e]),
		awardExperienceTo: (e, r, i) => t([], async () => {
			let t = [...new Set(e)].map((e) => n(e));
			if (!t.length) throw Error("请至少选一个接收经验的人物");
			let a = t.filter((e) => !e.system.isCharacter).map((e) => e.name);
			if (a.length) throw Error(`只有玩家角色类型能记经验：${a.join("、")}`);
			if (!Number.isSafeInteger(r) || r <= 0) throw Error("请输入有效的正整数经验值");
			if (!i && Math.floor(r / t.length) < 1) throw Error(`${r} XP 平分给 ${t.length} 人，每人不足 1 点`);
			let o = t.map((e) => Number(e.system.details.xp.value ?? 0));
			return await G.dnd5e.applications.Award.awardXP(r, t, { each: i }), t.map((e, t) => ({
				id: e.id,
				name: e.name,
				gained: Number(e.system.details.xp.value) - o[t],
				value: Number(e.system.details.xp.value)
			}));
		}, e),
		hitDieForPool: (e, r, i) => t(i, () => sl(n(e), r), [e]),
		check: (e, i, a, o = []) => t(o, async () => {
			let t = Nl[i];
			if (!t) throw Error(`没有这种检定：${i}`);
			return (await t(n(e), a))?.map(r) ?? null;
		}, [e]),
		glossary: () => t([], async () => {
			if (!$i()) throw Error("开机时没有记下登记表原值（registry-keys.ts）");
			let e = Object.fromEntries(Object.entries(G.CONFIG.DND5E ?? {}).map(([e, t]) => [e, I(e, t)]).filter(([, e]) => Object.keys(e).length)), t = [...G.Parser?.COIN_ABVS ?? []];
			return t.length && (e.currencies = Object.fromEntries(t.map((e) => [e, l(e, t)]))), {
				tables: e,
				statuses: (G.CONFIG.statusEffects ?? []).flatMap((e) => typeof e?.name == "string" ? [{
					id: e.id,
					name: F(e.name, ra(e.id)) ?? c(e.name, null),
					img: e.img ?? null,
					manualCondition: vo(e.id),
					hud: e.hud !== !1,
					condition: !!G.CONFIG.DND5E.conditionTypes?.[e.id] && !G.CONFIG.DND5E.conditionTypes[e.id].pseudo,
					group: e.exclusiveGroup ?? null,
					levels: G.CONFIG.DND5E.conditionTypes?.[e.id]?.levels ?? null,
					coverBonus: e.coverBonus ?? null,
					special: Object.entries(G.CONFIG.specialStatusEffects ?? {}).find(([, t]) => t === e.id)?.[0] ?? null
				}] : [])
			};
		}),
		fieldLabels: (n) => t([], async () => n.map(({ actorId: t, path: n }) => {
			let r = G.game.actors.get(t), i = /^state\.(?:actor|items\.(.+?))\.((?:system|name|img|flags)(?:\..*)?)$/.exec(n);
			if (!r || !i) return null;
			let a = i[1] ? e([...r.items], i[1]) : r;
			if (!a) return null;
			let o = i[2].split(".");
			for (let e = o.length; e > 0; e--) {
				let t = o.slice(0, e).join("."), n = (t.startsWith("system.") ? a.system?.schema?.getField(t.slice(7)) : a.schema?.getField(t))?.label;
				if (typeof n == "string" && n) return {
					field: k(n) ?? F(n, null) ?? c(n, null),
					...i[1] ? { item: L(a, []).name } : {}
				};
			}
			return null;
		})),
		deleteActors: (e) => t([], async () => {
			let t = e.filter((e) => G.game.actors.get(e));
			return t.length && await G.CONFIG.Actor.documentClass.deleteDocuments(t), { deleted: t };
		})
	};
}
// src/rules/kernel/frame/commands-checks.ts
var Fl = globalThis, Il = { configure: !1 }, Ll = { create: !1 };
function Rl(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return t ? t.replace(/^\+\s*/, "").trim() : "";
}
function zl(e, t = !0) {
	let n = {};
	e.mode === "adv" ? n.advantage = !0 : e.mode === "dis" && (n.disadvantage = !0), t && typeof e.target == "number" && Number.isFinite(e.target) && (n.target = e.target);
	let r = Rl(e.bonus);
	return r && (n.rolls = [{ parts: [r] }]), n;
}
function Bl(e, t) {
	let n = t.getFlag?.("dnd5e", "item"), r = n?.id ? e.items?.get?.(n.id) ?? n.data : null;
	return r?.name ? L(r, []).name : n ? go(t) : u("专注");
}
function Vl(e, t, n, r) {
	let i = Fl.dnd5e?.dataModels?.shared?.D20RollModificationField;
	if (!i?.combineFields) return Number(Fl.foundry?.utils?.getProperty?.(e.system, `${t.at(-1)}.mode`) ?? 0);
	let { advantage: a, disadvantage: o } = i.combineFields(e.system, t, { rules: {
		category: n,
		actor: e,
		rollData: r
	} });
	return a && !o ? 1 : !a && o ? -1 : 0;
}
function Hl(e, t) {
	let n = e.system?.attributes?.death;
	if (!n) return null;
	let r = Number(e.system?.attributes?.hp?.value ?? 0), i = Number(n.success ?? 0), a = Number(n.failure ?? 0), o = null;
	r > 0 ? o = u("当前生命大于 0，无需死亡豁免") : i >= 3 ? o = u("死亡豁免已达 3 次成功") : a >= 3 && (o = u("死亡豁免已达 3 次失败"));
	let s = t ? Vl(e, ["attributes.death.roll", "rolls.ability.save"], "save", t) : Number(n.roll?.mode ?? 0);
	return {
		available: !o,
		reason: o,
		success: i,
		failure: a,
		hp: r,
		mode: s
	};
}
var Ul = (e) => ({
	success: Number(e.system?.attributes?.death?.success ?? 0),
	failure: Number(e.system?.attributes?.death?.failure ?? 0),
	hp: Number(e.system?.attributes?.hp?.value ?? 0),
	statuses: [...e.statuses ?? []].map(String)
});
function Wl(e) {
	let t = (e?.dice?.find((e) => e.faces === 20))?.results?.find((e) => e.active)?.result;
	return t === 20 ? 20 : t === 1 ? 1 : null;
}
function Gl(e) {
	return e?.hasAdvantage ? "adv" : e?.hasDisadvantage ? "dis" : "normal";
}
var Kl = {
	ability: async (e, t, n) => {
		let r = String(t.key ?? "");
		if (!e.system?.abilities?.[r]) throw Error(`没有这项属性：${r}`);
		let i = (await e.rollAbilityCheck({
			ability: r,
			...zl(t)
		}, Il, Ll))?.[0];
		if (!i) throw Error("属性检定未掷出");
		return ql("ability", r, r, i, n);
	},
	save: async (e, t, n) => {
		let r = String(t.key ?? "");
		if (!e.system?.abilities?.[r]) throw Error(`没有这项属性豁免：${r}`);
		let i = (await e.rollSavingThrow({
			ability: r,
			...zl(t)
		}, Il, Ll))?.[0];
		if (!i) throw Error("属性豁免未掷出");
		return ql("save", r, r, i, n);
	},
	skill: async (e, t, n) => {
		let r = String(t.key ?? ""), i = e.system?.skills?.[r];
		if (!i) throw Error(`没有这项技能：${r}`);
		let a = t.ability && e.system?.abilities?.[t.ability] ? t.ability : String(i.ability ?? ""), o = (await e.rollSkill({
			skill: r,
			...t.ability ? { ability: a } : {},
			...zl(t)
		}, Il, Ll))?.[0];
		if (!o) throw Error("技能检定未掷出");
		return ql("skill", r, a || null, o, n);
	},
	tool: async (e, t, n) => {
		let r = String(t.key ?? ""), i = e.system?.tools?.[r];
		if (!i) throw Error(`没有这项工具熟练：${r}`);
		let a = t.ability && e.system?.abilities?.[t.ability] ? t.ability : String(i.ability ?? ""), o = (await e.rollToolCheck({
			tool: r,
			...t.ability ? { ability: a } : {},
			...zl(t)
		}, Il, Ll))?.[0];
		if (!o) throw Error("工具检定未掷出");
		return ql("tool", r, a || null, o, n);
	},
	initiative: async (e, t, n) => {
		if (!e.system?.attributes?.init) throw Error("这个人物没有先攻字段");
		let r = e.getInitiativeRollConfig();
		if (!r) throw Error("无法生成先攻掷骰配置");
		t.mode === "adv" ? r.options.advantage = !0 : t.mode === "dis" && (r.options.disadvantage = !0);
		let i = Rl(t.bonus);
		i && r.parts.push(i), typeof t.target == "number" && Number.isFinite(t.target) && (r.options.target = t.target);
		let a = r.options?.fixed !== void 0, o = a ? new Fl.CONFIG.Dice.BasicRoll(String(r.options.fixed), r.data, r.options) : new Fl.CONFIG.Dice.D20Roll(["1d20", ...r.parts].join(" + "), r.data, r.options);
		return await o.evaluate({ allowInteractive: !1 }), {
			...ql("initiative", null, String(r.options?.ability ?? e.system.attributes.init.ability ?? "dex"), o, n),
			fixed: a
		};
	},
	concentration: async (e, t, n) => {
		let r = e.system?.attributes?.concentration;
		if (!r) throw Error("这个人物不支持专注检定");
		let i = t.dcFrom ?? (typeof t.damage == "number" && Number.isFinite(t.damage) ? "damage" : typeof t.target == "number" && Number.isFinite(t.target) ? "manual" : "default"), a = i === "damage" && typeof t.damage == "number" && Number.isFinite(t.damage) && t.damage >= 0 ? t.damage : null, o = i === "damage" && a !== null ? Number(e.getConcentrationDC(a)) : i === "manual" && typeof t.target == "number" && Number.isFinite(t.target) && t.target >= 0 ? t.target : 10, s = [...e.concentration?.effects ?? []].map((e) => String(e.id)), c = (await e.rollConcentration({
			...zl(t, !1),
			target: o
		}, Il, Ll))?.[0];
		if (!c) throw Error("专注检定未掷出");
		let l = c.total >= o;
		!l && s.length > 0 && await e.endConcentration();
		let u = [...e.concentration?.effects ?? []].map((e) => String(e.id));
		return {
			...ql("concentration", null, String(r.ability || Fl.CONFIG?.DND5E?.defaultAbilities?.concentration || "con"), c, n),
			target: o,
			success: l,
			concentration: {
				dc: o,
				dcFrom: i,
				damage: a,
				beforeIds: s,
				afterIds: u
			}
		};
	},
	death: async (e, t, n) => {
		let r = Hl(e);
		if (!r) throw Error("这个人物不支持死亡豁免");
		if (!r.available) throw r.hp > 0 ? Error("当前生命大于 0，无需死亡豁免") : r.success >= 3 ? Error("死亡豁免已达 3 次成功") : Error("死亡豁免已达 3 次失败");
		let i = Ul(e), a = (await e.rollDeathSave({ ...zl(t, !1) }, Il, Ll))?.[0];
		if (!a) throw Error("死亡豁免未掷出");
		let o = Ul(e);
		return {
			...ql("death", null, null, a, n),
			target: 10,
			success: a.total >= 10,
			death: {
				before: i,
				after: o
			}
		};
	}
};
function ql(e, t, n, r, i) {
	let a = i(r), o = typeof r.options?.target == "number" && Number.isFinite(r.options.target) ? r.options.target : null, s = o === null ? null : a.total >= o;
	return {
		kind: e,
		key: t,
		ability: n,
		formula: String(a.formula ?? ""),
		total: Number(a.total ?? 0),
		target: o,
		success: s,
		natural: Wl(a),
		mode: Gl(r),
		isCritical: !!a.isCritical,
		isFumble: !!a.isFumble,
		fixed: !1,
		dice: a.dice ?? []
	};
}
function Jl(e, t, n) {
	return {
		checkOptions: (n) => e([], async () => {
			let e = t(n), r = Fl.CONFIG.DND5E, a = Fl.dnd5e.documents.Trait, o = e.getRollData({ roll: !0 }), s = I("abilities", r.abilities), c = I("skills", r.skills), l = Object.keys(r.abilities ?? {}).filter((t) => e.system?.abilities?.[t]).map((t) => {
				let n = e.system.abilities[t], r = Number(n.mod ?? 0), i = Number(e.system?.attributes?.prof ?? 0);
				return {
					key: t,
					label: s[t] ?? _(t),
					mod: r,
					save: Number(n.save?.value ?? n.save ?? 0),
					dc: Number(n.dc ?? 8 + i + r),
					checkMode: Vl(e, [`abilities.${t}.check.roll`, "rolls.ability.check"], "check", o),
					saveMode: Vl(e, [`abilities.${t}.save.roll`, "rolls.ability.save"], "save", o)
				};
			}), d = Object.keys(r.skills ?? {}).filter((t) => e.system?.skills?.[t]).map((t) => {
				let n = e.system.skills[t], i = String(n.ability ?? r.skills[t]?.ability ?? "");
				return {
					key: t,
					label: c[t] ?? _(t),
					ability: i,
					total: Number(n.total ?? 0),
					passive: Number(n.passive ?? 0),
					proficient: Number(n.proficient ?? 0),
					mode: Vl(e, [
						`abilities.${i}.check.roll`,
						"rolls.ability.check",
						"rolls.ability.skill",
						`skills.${t}.roll`
					], "check", o)
				};
			}), f = Object.keys(e.system?.tools ?? {}), p = f.length ? await Yr().catch((e) => (console.warn("[trpg-assistant] 基础物品编号读取失败", e), /* @__PURE__ */ new Map())) : /* @__PURE__ */ new Map(), m = f.map((t) => {
				let n = e.system.tools[t], s = r.tools?.[t]?.id ?? t, c = String(a.getBaseItem(s, { indexOnly: !0 })?.name ?? a.keyLabel(t, { trait: "tool" }) ?? t), l = p.get(t), u = l ? i(c, l, !0) : F(c, null) ?? _(c), d = String(n.ability ?? r.tools?.[t]?.ability ?? "int");
				return {
					key: t,
					label: u,
					ability: d,
					total: Number(n.total ?? 0),
					proficient: Number(n.proficient ?? 0),
					mode: Vl(e, [
						`abilities.${d}.check.roll`,
						"rolls.ability.check",
						"rolls.ability.tool",
						`tools.${t}.roll`
					], "check", o)
				};
			}), h = e.system?.attributes?.init, g = h ? e.getInitiativeRollConfig() : null, v = String(h?.ability || r.defaultAbilities?.initiative || "dex"), y = h ? {
				total: Number(h.total ?? 0),
				ability: v,
				fixed: typeof g?.options?.fixed == "number" ? g.options.fixed : null,
				mode: Vl(e, [
					`abilities.${v}.check.roll`,
					"attributes.init.roll",
					"rolls.ability.check"
				], "check", o)
			} : null, b = [...e.items ?? []].filter((e) => (e.type === "class" || e.type === "subclass") && e.system?.spellcasting?.ability).flatMap((e) => {
				let t = Number(e.system.spellcasting.save ?? e.system.spellcasting.dc ?? 0);
				return t > 0 ? [{
					id: String(e.id),
					label: L(e, []).name,
					ability: String(e.system.spellcasting.ability),
					dc: t
				}] : [];
			}), x = Number(e.system?.attributes?.spell?.dc ?? 0);
			!b.length && x > 0 && b.push({
				id: "actor-spell",
				label: u("施法豁免"),
				ability: String(e.system?.attributes?.spellcasting || ""),
				dc: x
			});
			let S = e.system?.attributes?.concentration, C = String(S?.ability || r.defaultAbilities?.concentration || "con"), w = S ? {
				save: Number(S.save ?? 0),
				ability: C,
				mode: Vl(e, [
					`abilities.${C}.save.roll`,
					"attributes.concentration.roll",
					"rolls.ability.save"
				], "save", o),
				effects: [...e.concentration?.effects ?? []].map((t) => ({
					id: String(t.id),
					name: Bl(e, t)
				}))
			} : null;
			return {
				id: e.id,
				name: String(e.name ?? ""),
				isNPC: !!e.system?.isNPC,
				abilities: l,
				skills: d,
				tools: m,
				spellDcs: b,
				init: y,
				concentration: w,
				death: Hl(e, o)
			};
		}),
		checkRoll: (r, i, a = []) => e(a, async () => {
			let e = Kl[i.kind];
			if (!e) throw Error(`不支持的检定类型：${String(i.kind)}`);
			return e(t(r), i, n);
		}, [r])
	};
}
// src/rules/kernel/frame/workflow-helpers.ts
var Yl = globalThis;
function Xl(e) {
	return String(e ?? "").replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
}
function Zl(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return t ? t.replace(/^\+\s*/, "").trim() : "";
}
function Ql(e) {
	return e?.hasAdvantage ? "adv" : e?.hasDisadvantage ? "dis" : "normal";
}
function $l(e) {
	let t = ((e?.dice)?.find((e) => e.faces === 20))?.results?.find((e) => e.active)?.result;
	return t === 20 ? 20 : t === 1 ? 1 : null;
}
function eu(e, t) {
	let n = String(e ?? "");
	if (!n) return "";
	try {
		return String(t ? Yl.game.i18n.format(n, t) : Yl.game.i18n.localize(n));
	} catch {
		return n;
	}
}
function tu(e) {
	if (!e) return null;
	let t = Yl.CONFIG?.DND5E, n = t?.damageTypes?.[e]?.label ?? t?.healingTypes?.[e]?.label;
	return n ? eu(n) : null;
}
function nu(e) {
	return e === "adv" ? { advantage: !0 } : e === "dis" ? { disadvantage: !0 } : {};
}
function ru(e, t) {
	let n = Math.max(0, Math.trunc(Number(t) || 0));
	if (!n || typeof e?.scaledClone != "function") return e;
	let r = e.scaledClone(n);
	try {
		r?.actor && (r.actor._embeddedPreparation = !0), r?.prepareFinalAttributes?.();
	} finally {
		r?.actor && delete r.actor._embeddedPreparation;
	}
	return r;
}
function iu(e, t, n, r = 0) {
	let i = e.items.get(t, { strict: !0 }), a = [...i.system.activities?.contents ?? []].filter((e) => !e.isHidden && e.canUse !== !1), o = (n ? i.system.activities?.get(n) : null) ?? a[0];
	if (!o) throw Error("这项物品没有可用的活动");
	let s = i, c = o, l = null;
	if (o.type === "forward") {
		let e = o.activity?.id, t = e ? i.system.activities?.get(e) : null;
		t && (l = o, c = t);
	} else if (o.type === "cast") {
		let e = o.cachedSpell;
		e && (l = o, s = e, c = [...e.system.activities?.contents ?? []].filter((e) => !e.isHidden)[0] ?? o);
	} else i.type === "spell" && i.system.linkedActivity && (l = i.system.linkedActivity);
	let u = ru(s, r);
	return {
		sourceItem: i,
		sourceActivity: o,
		effectiveItem: u,
		effectiveActivity: u.system.activities?.get(c.id) ?? c,
		linkedCauseActivity: l
	};
}
function au(e) {
	let t = e.flags?.["trpg-assistant"]?.category;
	return t === "party" || t === "npc" || t === "enemy" ? t : e.type === "npc" ? "npc" : "party";
}
function ou(e, t) {
	let n = e.system?.traits?.[t]?.value, r = n instanceof Set ? [...n] : Array.isArray(n) ? n : [], i = t === "ci" ? Yl.CONFIG?.DND5E?.conditionTypes : Yl.CONFIG?.DND5E?.damageTypes;
	return r.map((e) => eu(i?.[e]?.label || e));
}
function su(e) {
	let t = e.system?.attributes?.hp ?? {}, n = Number(t.max ?? 0), r = Number(t.effectiveMax ?? n + Number(t.tempmax ?? 0)), i = [...e.concentration?.effects ?? []].map((t) => {
		let n = t.getFlag?.("dnd5e", "item") ?? t.flags?.dnd5e?.item;
		return {
			id: String(t.id),
			label: String(n?.data?.name ?? e.items?.get?.(n?.id)?.name ?? t.name ?? "专注效果")
		};
	});
	return {
		actorId: String(e.id),
		name: String(e.name ?? ""),
		category: au(e),
		ac: Number(e.system?.attributes?.ac?.value ?? 10),
		hp: {
			value: Number(t.value ?? 0),
			max: n,
			temp: Number(t.temp ?? 0),
			effectiveMax: r
		},
		concentrationCount: i.length,
		concentrationEffects: i,
		traits: {
			di: ou(e, "di"),
			dr: ou(e, "dr"),
			dv: ou(e, "dv"),
			ci: ou(e, "ci")
		}
	};
}
function cu(e) {
	let t = e?.damage?.parts ?? [], n = [];
	for (let e of t) {
		let t = String(e?.formula ?? "").trim();
		if (!t) continue;
		let r = tu(String(e?.types?.first?.() ?? ""));
		n.push(r ? `${t} ${r}` : t);
	}
	if (!n.length && e?.healing?.formula) {
		let t = tu(String(e.healing.types?.first?.() ?? "healing"));
		n.push(t ? `${e.healing.formula} ${t}` : String(e.healing.formula));
	}
	return n.join(" + ");
}
function lu(e, t, n) {
	let r = e.system.attributes.hp, i = Number(r.value ?? 0), a = Number(r.temp ?? 0), o = Number(r.effectiveMax ?? Number(r.max ?? 0) + Number(r.tempmax ?? 0)), s = Number.isFinite(Number(r.damage)) ? Number(r.damage) : Math.max(0, o - i), c = e.calculateDamage(Yl.foundry.utils.deepClone(t), { ...n });
	if (!c) return {
		calculated: null,
		hpAfter: i,
		tempAfter: a,
		effectiveMax: o,
		appliedAmount: 0,
		tempApplied: 0,
		lost: 0
	};
	let l = Number(c.amount ?? 0), u = Number(c.temp ?? 0), d = Number(c.tempMax ?? 0), f = l > 0 ? Math.min(a, l) : 0, p = l - f, m = -s + d, h = i - d, g = i - Math.min(Math.max(p, Math.min(m, h)), Math.max(m, h)), _ = Math.max(a - f, u);
	return {
		calculated: c,
		hpAfter: g,
		tempAfter: _,
		effectiveMax: o,
		appliedAmount: l,
		tempApplied: u,
		lost: i + a - (g + _)
	};
}
// src/rules/kernel/frame/action-card.ts
var uu = globalThis, du = {
	rollAttack: "roll",
	rollSave: "roll",
	rollCheck: "roll",
	rollDamage: "damage",
	rollHealing: "damage",
	rollFormula: "damage",
	transformActor: "form",
	placeSummons: "map",
	planTeleport: "map",
	placeTemplate: "map",
	consumeResource: "ignore",
	refundResource: "ignore"
}, fu = {
	half: "豁免通过半伤",
	none: "豁免通过免伤",
	full: "豁免通过仍受全伤"
};
function pu(e) {
	return e?.effect ?? null;
}
function mu(e) {
	return String(pu(e)?.id ?? e?._id ?? "");
}
function hu(e, t, n) {
	let r = {
		activityUuid: t.uuid,
		messageId: n.id,
		activityType: t.type
	};
	if (e === "placeSummons") {
		let e = n.getFlag?.("dnd5e", "summon.profile"), i = t.profiles?.find?.((t) => t._id === e) ?? t.profiles?.[0];
		return {
			...r,
			profile: i?._id ?? null,
			actorUuid: i?.uuid ?? null,
			count: i?.count ?? null,
			name: i?.name ?? null
		};
	}
	return e === "transformActor" ? {
		...r,
		profile: n.getFlag?.("dnd5e", "transform.profile") ?? null,
		actorUuid: n.getFlag?.("dnd5e", "transform.uuid") ?? null,
		mode: t.transform?.mode ?? null
	} : e === "planTeleport" ? {
		...r,
		range: t.range?.value ?? null,
		units: t.range?.units ?? null
	} : e === "placeTemplate" ? {
		...r,
		type: t.target?.template?.type ?? null,
		size: t.target?.template?.size ?? null
	} : r;
}
function gu(e) {
	return (e.type === "heal" ? e.healing ? [e.healing] : [] : [...e.damage?.parts ?? []]).flatMap((e, t) => {
		let n = [...e?.types ?? []].map(String);
		if (n.length < 2) return [];
		let r = n.map((e) => ({
			value: e,
			label: tu(e) ?? e
		}));
		return [{
			index: t,
			label: String(e.formula ?? ""),
			options: r
		}];
	});
}
function _u(e, t) {
	return e.type === "enchant" ? {
		profiles: [...e.availableEnchantments ?? []].map((e) => ({
			value: String(e._id),
			label: String(pu(e)?.name ?? e._id)
		})),
		items: t.flatMap((t) => [...t.items].filter((t) => !(e.canEnchant?.(t) ?? []).length).map((e) => ({
			actorId: String(t.id),
			actorName: String(t.name ?? ""),
			itemId: String(e.id),
			name: String(e.name ?? "")
		})))
	} : null;
}
function vu(e, t) {
	let n = [...e._usageChatButtons?.(t) ?? []].find((e) => e.action === "rollCheck");
	return n ? { ...n.dataset ?? {} } : null;
}
function yu(e, t) {
	let n = vu(e, t);
	if (!n) return null;
	let r = uu.CONFIG?.DND5E, i = n.dc ?? e.check?.dc?.value, a = i === "" || i == null || !Number.isFinite(Number(i)) ? null : Number(i), o = n.ability ? String(n.ability) : null;
	return n.skill ? {
		kind: "skill",
		key: String(n.skill),
		ability: o,
		dc: a,
		label: eu(r?.skills?.[n.skill]?.label || n.skill)
	} : n.tool ? {
		kind: "tool",
		key: String(n.tool),
		ability: o,
		dc: a,
		label: r?.tools?.[n.tool]?.label ? eu(r.tools[n.tool].label) : String(e.item?.name ?? n.tool)
	} : {
		kind: "ability",
		key: o ?? "str",
		ability: o,
		dc: a,
		label: eu(r?.abilities?.[o ?? ""]?.label || o || "属性检定")
	};
}
function bu(e, t, n) {
	let r = [...t._usageChatButtons?.(e) ?? []].filter((n) => !t.shouldHideChatButton?.(n, e)), i = r.map((e) => String(e.action)), a = (e) => i.includes(e), o = a("transformActor") && t.transform?.mode === "form", s = r.filter((e) => du[e.action] === "map" || e.action === "transformActor" && !o).map((n) => ({
		action: String(n.action),
		label: eu(n.label?.value ?? n.label ?? n.action),
		data: hu(String(n.action), t, e)
	})), c = String(t.damage?.onSave ?? "half"), l = c === "none" || c === "full" ? c : "half", u = [...t.save?.ability ?? []].map((e) => ({
		key: e,
		label: eu(uu.CONFIG?.DND5E?.abilities?.[e]?.label || e)
	})), d = String(t.roll?.formula ?? "").trim(), f = t.type === "enchant" || o ? [] : [...t.applicableEffects ?? []].filter(pu).map((e) => {
		let t = pu(e);
		return {
			id: mu(e),
			name: String(t.name ?? "状态效果"),
			img: t.img ? String(t.img) : null,
			durationLabel: String(t.duration?.label ?? "")
		};
	});
	return {
		activityId: String(t.id),
		activityType: String(t.type),
		activityName: String(t.name ?? ""),
		itemName: String(t.item?.name ?? ""),
		buttons: i,
		hasAttack: a("rollAttack"),
		hasSave: a("rollSave"),
		hasCheck: a("rollCheck"),
		hasDamage: a("rollDamage") || a("rollHealing"),
		hasFormula: a("rollFormula"),
		isHeal: a("rollHealing"),
		saveSpec: a("rollSave") ? {
			abilities: u,
			dc: Number(t.save?.dc?.value ?? 10),
			onSave: l,
			onSaveLabel: fu[l]
		} : null,
		checkSpec: a("rollCheck") ? yu(t, e) : null,
		utilitySpec: a("rollFormula") && d ? {
			formula: d,
			label: String(t.roll?.name || t.roll?.label || "公式")
		} : null,
		healSpec: a("rollHealing") ? {
			isTempHp: !!t.healing?.types?.has?.("temphp"),
			formula: String(t.healing?.formula ?? "")
		} : null,
		damageHint: cu(t),
		damageChoices: gu(t),
		effects: f,
		enchant: _u(t, n),
		form: o,
		mapActions: s,
		unsupported: i.filter((e) => !(e in du)),
		scaling: Number(e.system?.scaling ?? 0),
		spellLevel: t.item?.type === "spell" ? Number(t.item.system?.level ?? 0) : null
	};
}
// src/rules/kernel/frame/damage-rows.ts
var xu = globalThis, Su = {
	immunity: "Immunity",
	resistance: "Resistance",
	vulnerability: "Vulnerability",
	modification: "Modification"
}, Cu = (e, t) => String(xu.game.i18n.localize(String(e ?? t)));
function wu(e) {
	let t = [], n = (e, n) => {
		let r = Su[e];
		r && t.push(String(xu.game.i18n.format(`DND5E.DamageApplication.Change.${r}`, { type: n })));
	}, r = Cu(xu.CONFIG.DND5E.damageTypes?.[e.type]?.label, String(e.type ?? ""));
	for (let t of Object.values(e.active ?? {})) if (t && typeof t == "object") {
		for (let [e, i] of Object.entries(t)) if (i === !0) n(e, r);
		else if (i && typeof i == "object") for (let [t, r] of Object.entries(i)) r === !0 && n(t, Cu(xu.CONFIG.DND5E.damageResistanceTypes?.[e]?.label, e));
	}
	return e.active?.threshold && t.push(String(xu.game.i18n.localize("DND5E.DamageApplication.Change.Threshold"))), t;
}
function Tu(e, t, n) {
	let r = e.calculateDamage(xu.foundry.utils.deepClone(t), { ...n });
	return r ? [...r].map((e, n) => ({
		type: String(e.type ?? ""),
		from: Number(t[n]?.value ?? 0),
		to: Number(e.value ?? 0),
		notes: wu(e)
	})) : null;
}
// src/rules/kernel/frame/action-apply.ts
var Eu = globalThis, Du = { configure: !1 }, Ou = { create: !1 };
function ku(e) {
	if (!e.length) return [];
	let t = Eu.dnd5e.dice.aggregateDamageRolls;
	return t(e, { respectProperties: !0 }).map((e) => ({
		properties: new Set(e.options?.properties ?? []),
		type: e.options?.type,
		value: Math.max(0, e.total)
	}));
}
async function Au(e, t, n) {
	let r = [...t.concentration?.effects ?? []];
	if (n <= 0 || !r.length) return {
		check: null,
		roll: null,
		ended: !1
	};
	let i = Number(t.getConcentrationDC(n)), a = {
		dc: i,
		lost: n,
		effectIds: r.map((e) => String(e.id))
	}, o = `conc:${t.id}`, s = e.recipe.conc[t.id], c = null, l = s?.manualPassed ?? null;
	if (o in e.recipe.lanes) {
		let n = Zl(s?.bonus), r = (await e.dice.lane(o, () => t.rollConcentration({
			target: i,
			...nu(s?.mode),
			...n ? { rolls: [{ parts: [n] }] } : {}
		}, Du, Ou)))?.[0];
		if (r) {
			let n = e.summary(r), a = Number(n.total ?? 0);
			c = {
				targetId: String(t.id),
				formula: String(n.formula ?? ""),
				total: a,
				dc: i,
				passed: a >= i,
				natural: $l(n),
				mode: Ql(r),
				dice: n.dice ?? []
			}, l ??= a >= i;
		}
	}
	return l === !1 ? (await t.endConcentration(), {
		check: a,
		roll: c,
		ended: !0
	}) : {
		check: a,
		roll: c,
		ended: !1
	};
}
async function ju(e, t) {
	let n = e.recipe.effects[t.id] ?? [];
	if (!n.length) return [];
	let r = Eu.dnd5e.applications.components.EffectApplicationElement, i = Eu.CONFIG.ActiveEffect.documentClass, a = [];
	for (let o of [...e.act.applicableEffects ?? []]) {
		let s = pu(o);
		if (!s || !n.includes(mu(o))) continue;
		let { action: c, data: l } = await r.prototype._prepareEffectData.call({ chatMessage: e.card }, s, t);
		c === "update" ? await t.effects.get(l._id).update(l) : await i.create(l, { parent: t }), a.push({
			name: String(s.name ?? ""),
			refreshed: c === "update"
		});
	}
	return a;
}
async function Mu(e, t, n, r) {
	let i = t.system?.attributes?.hp ?? {}, a = Number(i.value ?? 0), o = Number(i.temp ?? 0), s = Number(t.system?.attributes?.ac?.value ?? 10), c = ku(n), l = [], u = 0, d = 0, f = 0;
	if (c.length && r > 0) {
		l = Tu(t, c, { multiplier: r }) ?? [];
		let n = lu(t, c, { multiplier: r });
		u = n.appliedAmount, d = n.tempApplied, f = n.lost, await t.applyDamage(c, {
			multiplier: r,
			isDelta: !0,
			origin: e.card
		});
	}
	let p = await Au(e, t, f), m = await ju(e, t), h = t.system?.attributes?.hp ?? {};
	return {
		actorId: String(t.id),
		actorName: String(t.name ?? ""),
		hpBefore: a,
		hpAfter: Number(h.value ?? a),
		max: Number(h.max ?? 0),
		tempBefore: o,
		tempAfter: Number(h.temp ?? o),
		appliedAmount: u,
		tempApplied: d,
		rows: l,
		concentrationCheck: p.check,
		multiplier: r,
		acBefore: s,
		acAfter: Number(t.system?.attributes?.ac?.value ?? s),
		conc: p.roll,
		concentrationEnded: p.ended,
		effectsApplied: m
	};
}
async function Nu(e) {
	let t = e.recipe.enchant;
	if (!t || e.act.type !== "enchant") return null;
	let n = e.actor(t.actorId).items.get(t.itemId);
	if (!n) throw Error("要附魔的物品不在了");
	let r = e.recipe.usage.profile ?? e.act.availableEnchantments?.[0]?._id, i = e.caster.effects.get(e.card.system?.concentration);
	return await e.act.applyEnchantment(r, n, {
		chatMessage: e.card,
		concentration: i
	}) ? String(n.name ?? "") : null;
}
async function Pu(e) {
	let t = new Set(e.caster.effects.map((e) => e.id)), n = {
		dataset: { action: "transformActor" },
		closest: () => null,
		disabled: !1
	};
	return await e.act.onChatAction({
		type: "click",
		currentTarget: n,
		target: n
	}, n, e.card), e.caster.effects.filter((e) => !t.has(e.id)).map((e) => String(e.name ?? ""));
}
// src/rules/kernel/frame/action-rolls.ts
var Fu = globalThis, Iu = { configure: !1 }, Lu = { create: !1 };
async function Ru(e, t, n) {
	let r = Fu.Hooks.on(e, t);
	try {
		return await n();
	} finally {
		Fu.Hooks.off(e, r);
	}
}
function zu(e, t, n) {
	let r = e.map((e) => {
		let n = t(e), r = String(e.options?.type ?? "");
		return {
			formula: String(n.formula ?? ""),
			total: Number(n.total ?? 0),
			type: r,
			typeLabel: tu(r),
			dice: n.dice ?? []
		};
	});
	return {
		isCritical: e.some((e) => !!e.isCritical),
		isHealing: n,
		isTempHp: n && r.some((e) => e.type === "temphp"),
		total: r.reduce((e, t) => e + t.total, 0),
		formula: r.map((e) => e.formula).filter(Boolean).join(" + "),
		parts: r
	};
}
async function Bu(e, t) {
	let n = e.recipe.attacks[t], r = `attack:${t}`;
	if (!n || !(r in e.recipe.lanes)) return null;
	let i = n.targetId ? e.actor(n.targetId) : null, a = n.acOverride ?? (i ? Number(i.system?.attributes?.ac?.value ?? 10) : null), o = Zl(n.bonus), s = {
		...e.recipe.usage.ammunition ? { ammunition: e.recipe.usage.ammunition } : {},
		...e.recipe.usage.attackMode ? { attackMode: e.recipe.usage.attackMode } : {},
		rolls: [{
			options: nu(n.mode),
			...o ? { parts: [o] } : {}
		}],
		...a === null ? {} : { target: a }
	}, c = (await e.dice.lane(r, () => e.act.rollAttack(s, Iu, Lu)))?.[0];
	if (!c) throw Error("未能掷出命中检定");
	let l = e.summary(c), u = Number(l.total ?? 0), d = l.isCritical ? !0 : l.isFumble ? !1 : a === null ? null : u >= a, f = n.manualHit ?? d, p = n.manualCrit ?? !!l.isCritical;
	return {
		roll: c,
		out: {
			index: t,
			targetId: n.targetId,
			formula: String(l.formula ?? ""),
			total: u,
			targetAc: a,
			hit: d,
			natural: $l(l),
			isCritical: !!l.isCritical,
			isFumble: !!l.isFumble,
			mode: Ql(c),
			dice: l.dice ?? [],
			effectiveHit: f,
			critical: p
		}
	};
}
async function Vu(e, t, n) {
	if (!(t in e.recipe.lanes) || typeof e.act.rollDamage != "function") return null;
	let r = Zl(e.recipe.damageBonus), i = e.recipe.damageTypes, a = {
		isCritical: n,
		...e.recipe.usage.ammunition ? { ammunition: e.recipe.usage.ammunition } : {},
		...e.recipe.usage.attackMode ? { attackMode: e.recipe.usage.attackMode } : {}
	}, o = await Ru("dnd5e.preRollDamageV2", (e) => {
		e.rolls?.forEach((e, t) => {
			let n = i[String(t)];
			n && (!e.options?.types || [...e.options.types].includes(n)) && (e.options ??= {}, e.options.type = n);
		}), r && e.rolls?.[0] && (e.rolls[0].parts = [...e.rolls[0].parts ?? [], r]);
	}, () => e.dice.lane(t, () => e.act.rollDamage(a, Iu, Lu)));
	return o?.length ? {
		rolls: o,
		out: zu(o, e.summary, e.act.type === "heal")
	} : null;
}
async function Hu(e) {
	if (!("formula" in e.recipe.lanes) || typeof e.act.rollFormula != "function") return null;
	let t = Zl(e.recipe.formulaBonus), n = t ? { rolls: [{
		parts: [t],
		data: e.act.getRollData?.() ?? {}
	}] } : {}, r = await e.dice.lane("formula", () => e.act.rollFormula(n, Iu, Lu));
	return r?.length ? zu(r, e.summary, !1) : null;
}
async function Uu(e) {
	let t = [], n = e.recipe.saveAbility || e.act.save?.ability?.first?.() || "dex", r = Number(e.act.save?.dc?.value ?? 10), i = [Zl(Fu.CONFIG.Dice.BasicRoll.replaceFormulaData(e.act.save?.bonus ?? "", e.act.getRollData(), { missing: 0 })), Zl(e.recipe.saveBonus)].filter(Boolean);
	for (let a of e.recipe.targets) {
		let o = `save:${a}`;
		if (!(o in e.recipe.lanes)) continue;
		let s = e.recipe.saves[a], c = e.actor(a), l = (await e.dice.lane(o, () => c.rollSavingThrow({
			ability: n,
			target: r,
			...nu(s?.mode),
			...i.length ? { rolls: [{ parts: i }] } : {}
		}, Iu, Lu)))?.[0];
		if (!l) throw Error(`未能为「${c.name}」掷出豁免`);
		let u = e.summary(l), d = Number(u.total ?? 0);
		t.push({
			actorId: String(c.id),
			actorName: String(c.name ?? ""),
			formula: String(u.formula ?? ""),
			total: d,
			dc: r,
			passed: d >= r,
			natural: $l(u),
			mode: Ql(l),
			dice: u.dice ?? [],
			effectivePassed: s?.manualPassed ?? d >= r
		});
	}
	return t;
}
async function Wu(e, t) {
	if (!t) return [];
	let n = [], r = e.act, { ability: i, skill: a, tool: o } = t, s = Number.isFinite(Number(t.dc)) && t.dc !== "" && t.dc !== void 0 ? Number(t.dc) : Number.isFinite(Number(r.check?.dc?.value)) ? Number(r.check.dc.value) : null, c = r.getRollData();
	r.ability === "spellcasting" && (c.mod = r.actor?.system?.abilities?.[r.spellcastingAbility]?.mod ?? 0);
	let l = Fu.CONFIG.Dice.BasicRoll, u = l.replaceFormulaData(r.check?.bonus ?? "", c, { missing: 0 }), d = l.constructParts({ activityBonus: u }), f = e.recipe.targets.length ? e.recipe.targets : [e.recipe.casterId];
	for (let t of f) {
		let c = `check:${t}`;
		if (!(c in e.recipe.lanes)) continue;
		let l = e.actor(t), u = e.recipe.checks[t], f = {
			...s === null ? {} : { target: s },
			...nu(u?.mode)
		};
		i && (i in (Fu.CONFIG.DND5E.abilities ?? {}) || i === "spellcasting") && (f.ability = i), d.parts.length && (f.rolls = [d]);
		let p = (await e.dice.lane(c, () => {
			if (a) return l.rollSkill({
				...f,
				skill: a
			}, Iu, Lu);
			if (o) {
				let e = r.item?.type === "tool" && (!r.item.system?.type?.baseItem || o === r.item.system.type.baseItem);
				return l.rollToolCheck({
					...f,
					tool: o,
					...e ? {
						bonus: r.item.system.bonus,
						prof: r.item.system.prof,
						item: r.item
					} : {}
				}, Iu, Lu);
			}
			return l.rollAbilityCheck(f, Iu, Lu);
		}))?.[0];
		if (!p) throw Error(`未能为「${l.name}」掷出检定`);
		let m = e.summary(p), h = Number(m.total ?? 0);
		n.push({
			actorId: String(l.id),
			actorName: String(l.name ?? ""),
			formula: String(m.formula ?? ""),
			total: h,
			dc: s,
			passed: u?.manualPassed ?? (s === null ? null : h >= s),
			dice: m.dice ?? []
		});
	}
	return n;
}
// src/rules/kernel/frame/action-engine.ts
var Gu = globalThis, Ku = {
	half: .5,
	none: 0,
	full: 1
};
function qu(e, t) {
	let n = { subsequentActions: !1 };
	e.spellSlot && (n.spell = { slot: e.spellSlot }), typeof e.scalingValue == "number" && Number.isFinite(e.scalingValue) && (n.scaling = Math.max(0, Math.trunc(e.scalingValue) - 1));
	let r = {};
	return e.consumeAction !== void 0 && (r.action = e.consumeAction), e.consumeSpellSlot !== void 0 && (r.spellSlot = e.consumeSpellSlot), e.consumeResources !== void 0 && (r.resources = e.consumeResources), Object.keys(r).length && (n.consume = r), e.causeResources !== void 0 && (n.cause = { resources: e.causeResources }), (e.concentrationBegin !== void 0 || e.concentrationEnd) && (n.concentration = {
		...e.concentrationBegin === void 0 ? {} : { begin: e.concentrationBegin },
		...e.concentrationEnd ? { end: e.concentrationEnd } : {}
	}), e.profile && (n.summon = { profile: e.profile }, n.transform = { profile: e.profile }, n.enchantmentProfile = e.profile), t.type === "cast" && (n.event = { shiftKey: !0 }), n;
}
async function Ju(e) {
	let t = Gu.ui?.notifications, n = [], r = t ? {
		warn: t.warn,
		error: t.error
	} : null;
	t && (t.warn = function(e, ...t) {
		return n.push(String(Gu.game.i18n.localize(String(e)))), r.warn.call(this, e, ...t);
	}, t.error = function(e, ...t) {
		return n.push(String(Gu.game.i18n.localize(String(e)))), r.error.call(this, e, ...t);
	});
	try {
		return {
			value: await e(),
			notes: n
		};
	} finally {
		t && r && (t.warn = r.warn, t.error = r.error);
	}
}
function Yu(e, t, n, r) {
	let i = [], a = n.usage.spellSlot;
	if (n.usage.consumeSpellSlot && a) {
		let t = e.system?.spells?.[a];
		t && i.push(`消耗 ${t.label ?? a}（余 ${t.value ?? 0}/${t.max ?? 0}）`);
	}
	let o = e.items?.get?.(t.id), s = o?.system?.uses, c = (e) => u("{0} 次数剩 {1} / {2}", L(e, []).name, _(String(e.system?.uses?.value ?? 0)), _(String(e.system?.uses?.max ?? 0)));
	s?.max && i.push(c(o));
	let l = t.system?.linkedActivity?.item, d = l ? e.items?.get?.(l.id) : null;
	return d && d.id !== o?.id && d.system?.uses?.max && i.push(c(d)), Number.isFinite(o?.system?.quantity) && o.system.quantity !== t._source?.system?.quantity && i.push(`${o.name} 数量余 ${o.system.quantity}`), r.system?.concentration && i.push(`已进入专注（${t.name}）`), i;
}
function Xu(e, t, n, r) {
	return {
		card: null,
		blocked: r,
		attacks: [],
		damages: {},
		saves: [],
		checks: [],
		formula: null,
		targets: [],
		enchanted: null,
		formApplied: [],
		casterSummary: [],
		casterName: String(e.name ?? ""),
		itemName: String(t.name ?? ""),
		activityName: String(n?.name ?? "")
	};
}
async function Zu(e, t, n, r) {
	let i = e(t.casterId), a = i.items.get(t.itemId, { strict: !0 }), o = [...a.system.activities?.contents ?? []].filter((e) => !e.isHidden && e.canUse !== !1), s = a.system.activities?.get(t.activityId) ?? o[0];
	if (!s) throw Error("这项物品没有可用的动作");
	let c = new Set(Gu.game.messages.keys()), l = Object.values(Gu.CONFIG.DND5E.activityTypes ?? {}).map((e) => e?.documentClass?.prototype).filter((e) => e && Object.prototype.hasOwnProperty.call(e, "queryActor") && typeof e.queryActor == "function").map((e) => ({
		proto: e,
		ask: e.queryActor
	}));
	for (let e of l) e.proto.queryActor = async () => null;
	try {
		let o = await Ju(() => n.lane("use", () => s.use(qu(t.usage, s), { configure: !1 }, { create: !0 }))), c = o.value?.message;
		if (!c?.getAssociatedActivity) return Xu(i, a, s, o.notes.length ? o.notes : ["官方没有生成使用结果（资源不足或条件不满足）"]);
		let l = c.getAssociatedActivity({ scaled: !0 }) ?? c.getAssociatedActivity(), u = t.targets.map(e), d = bu(c, l, [i, ...u]), f = {
			recipe: t,
			act: l,
			actor: e,
			dice: n,
			summary: r
		}, p = [], m = [], h = {}, g = [];
		if (d.hasAttack) for (let e = 0; e < t.attacks.length; e++) {
			let n = await Bu(f, e), r = t.attacks[e], i = n ? n.out.effectiveHit : r.manualHit;
			if (n && p.push(n.out), !d.hasDamage || i !== !0) continue;
			let a = await Vu(f, `damage:${e}`, n ? n.out.critical : !!r.manualCrit);
			a && (h[`damage:${e}`] = a.out, m.push({
				targetId: r.targetId,
				rolls: a.rolls
			}));
		}
		else if (d.hasDamage) {
			let e = await Vu(f, "damage", t.damageCritical);
			e && (h.damage = e.out, g = e.rolls);
		}
		let _ = d.hasFormula ? await Hu(f) : null, v = d.hasSave ? await Uu(f) : [], y = d.hasCheck ? await Wu(f, vu(l, c)) : [], b = {
			...f,
			card: c,
			caster: i
		}, x = [];
		if (t.apply) for (let e of u) {
			let t = v.find((t) => t.actorId === e.id)?.effectivePassed && d.saveSpec ? Ku[d.saveSpec.onSave] : 1, n = d.hasAttack ? m.filter((t) => t.targetId === e.id).flatMap((e) => e.rolls) : g;
			x.push(await Mu(b, e, n, t));
		}
		return {
			card: d,
			blocked: [],
			attacks: p,
			damages: h,
			saves: v,
			checks: y,
			formula: _,
			targets: x,
			enchanted: await Nu(b),
			formApplied: d.form && t.apply ? await Pu(b) : [],
			casterSummary: Yu(i, a, t, c),
			casterName: String(i.name ?? ""),
			itemName: String(a.name ?? ""),
			activityName: String(s.name ?? l.name ?? "")
		};
	} finally {
		for (let e of l) e.proto.queryActor = e.ask;
		await xe();
		let e = [...Gu.game.messages.keys()].filter((e) => !c.has(e));
		e.length && await Gu.CONFIG.ChatMessage.documentClass.deleteDocuments(e);
	}
}
// src/rules/kernel/frame/workflow-prepare-parts.ts
var Qu = globalThis, $u = {
	attack: "攻击",
	save: "豁免",
	damage: "伤害",
	heal: "治疗",
	check: "检定",
	utility: "功能",
	cast: "施法",
	forward: "转发",
	summon: "召唤",
	enchant: "附魔",
	transform: "变形",
	teleport: "传送",
	order: "设施指令"
};
function ed(e) {
	let t = String(e.type || "utility"), n = e.labels?.activation ?? (e.activation?.type ? eu(Qu.CONFIG?.DND5E?.activityActivationTypes?.[e.activation.type]?.label) : ""), r = String(e.name || "").trim(), i = $u[t] ?? String(eu(e.metadata?.title) || t), a = !r || r.toLowerCase() === t || r === String(e.metadata?.title) ? i : $u[r.toLowerCase()] ?? r;
	return {
		id: String(e.id),
		name: a,
		type: t,
		resolvedType: t,
		activationLabel: String(n || ""),
		rangeLabel: String(e.labels?.range ?? ""),
		targetLabel: String(e.labels?.target ?? ""),
		isSpell: !!e.isSpell,
		isHeal: t === "heal",
		hasAttack: t === "attack",
		hasSave: t === "save",
		hasDamage: t === "heal" || !!e.damage?.parts?.length,
		hasCheck: t === "check",
		hasFormula: t === "utility" && !!String(e.roll?.formula ?? "").trim(),
		degraded: !1,
		degradedReason: null
	};
}
function td(e) {
	if (!e) return {};
	let t = {};
	e.spellSlot !== void 0 && (t.spell = { slot: e.spellSlot }), typeof e.scalingValue == "number" && Number.isFinite(e.scalingValue) && (t.scaling = Math.max(0, Math.trunc(e.scalingValue) - 1));
	let n = {}, r = !1;
	return e.consumeAction !== void 0 && (n.action = e.consumeAction, r = !0), e.consumeSpellSlot !== void 0 && (n.spellSlot = e.consumeSpellSlot, r = !0), e.consumeResources !== void 0 && (n.resources = e.consumeResources, r = !0), r && (t.consume = n), e.causeResources !== void 0 && (t.cause = { resources: e.causeResources }), (e.concentrationBegin !== void 0 || e.concentrationEnd !== void 0) && (t.concentration = {
		...e.concentrationBegin === void 0 ? {} : { begin: e.concentrationBegin },
		...e.concentrationEnd === void 0 ? {} : { end: e.concentrationEnd }
	}), t;
}
function nd(e, t, n, r, i, a) {
	if (!n.requiresSpellSlot || i.scaling === !1) return [];
	let o = e.system?.spells ?? {};
	if (r) {
		let e = r.consumption?.scaling, n = r.getRollData?.({ deterministic: !0 }) ?? {}, i = e?.max ? Number(Qu.dnd5e?.utils?.simplifyBonus?.(e.max, n) ?? 1) : 9, a = Number(r.spell?.level ?? t.system?.level ?? 1), o = e?.allowed ? e.max ? a + i - 1 : 9 : a;
		return Object.entries(Qu.CONFIG?.DND5E?.spellLevels ?? {}).filter(([e]) => Number(e) >= a && Number(e) <= o).map(([e, t]) => ({
			value: `spell${e}`,
			label: String(t),
			level: Number(e),
			available: 1,
			max: 1,
			disabled: !1,
			type: "linked"
		}));
	}
	let s = Number(t.system?.level ?? 1), c = Object.values(o).reduce((e, t) => t?.max ? Math.max(e, Number(t.level ?? 0)) : e, 0), l = Qu.CONFIG?.DND5E?.spellcasting?.[t.system?.method], u = [];
	for (let [e, n] of Object.entries(o)) {
		if (!n?.max || Number(n.level ?? 0) < s || Number(n.level ?? 0) > c || !n.type || l?.exclusive?.spells && t.system.method !== n.type) continue;
		let r = Qu.CONFIG?.DND5E?.spellcasting?.[n.type];
		if (r?.exclusive?.slots && t.system.method !== n.type) continue;
		let i = r?.isSingleLevel ? n.level : n.label, o = eu(`DND5E.SpellLevel${String(n.type).charAt(0).toUpperCase()}${String(n.type).slice(1)}`, {
			level: i,
			n: n.value
		}) || `${n.label ?? e}（余 ${n.value}/${n.max}）`;
		u.push({
			value: e,
			label: `${o} (${n.value}/${n.max})`,
			level: Number(n.level ?? 0),
			available: Number(n.value ?? 0),
			max: Number(n.max ?? 0),
			disabled: Number(n.value ?? 0) <= 0 && a,
			type: String(n.type)
		});
	}
	return u;
}
function rd(e, t, n, r) {
	let i = [], a = t === "consume.resources" ? n.consume?.resources : n.cause?.resources, o = Array.isArray(a), s = r ? ma(r) : [];
	for (let c = 0; c < e.length; c++) {
		let l = e[c];
		if (l.hasZeroCost?.(n)) continue;
		let d = o ? a.includes(c) : a !== !1 && n.consume !== !1, f = l.getConsumptionLabels?.(n, d) ?? {}, p = Xl(f.label), m = Xl(f.hint), h = p || `消耗项 ${c + 1}`, g = m, v = !!f.warn, y = d && f.warn ? m || "可用次数或数量不足" : null, b = String(l?.type ?? ""), x;
		if (b === "itemUses") {
			let e = String(l.target || r?.item?.id || "");
			x = s.find((t) => t.kind === "item" && t.itemId === e);
		} else if (b === "activityUses") {
			let e = String(r?.id ?? r?._id ?? "");
			x = s.find((t) => t.kind === "activity" && t.activityId === e);
		}
		if (x) {
			let e = x.amount === null ? x.formula || "?" : String(x.amount);
			h = u("用{0}的次数：{1}", x.poolName, _(e)), g = x.enough ? x.amount === null ? u("剩 {0}，这次用 {1}", _(String(x.left)), _(e)) : u("剩 {0}，用后剩 {1}", _(String(x.left)), _(String(Math.max(0, x.left - x.amount)))) : u("剩 {0}，这次用 {1}，不够", _(String(x.left)), _(e)), v = !x.enough, y = d && v ? g : null;
		}
		i.push({
			keyPath: t,
			index: c,
			label: h,
			hint: g,
			checked: d,
			warn: d ? v : !1,
			warnText: y,
			hasCost: !0
		});
	}
	return i;
}
function id(e) {
	let { actionWarn: t, actionLabel: n, consumeSpellSlot: r, finalAct: i, selectedSlot: a, slotOptions: o, resources: s, mustReplace: c, concEnd: l, activeConc: u, concLimit: d, requiresConc: f, concBegin: p } = e, m = [];
	t && n && m.push({
		step: "config",
		field: "consumeAction",
		label: "行动经济次数不足",
		detail: n,
		severity: "blocking"
	});
	let h = a ? o.find((e) => e.value === a) : null;
	r && i.requiresSpellSlot && i.consumption?.spellSlot && (!o.length || o.every((e) => e.disabled) ? m.push({
		step: "config",
		field: "spellSlot",
		label: "缺少可用法术位",
		detail: "当前环阶以上已无剩余法术位；请切换更低消耗，或取消勾选「消耗法术位」再试。",
		severity: "blocking"
	}) : (!h || h.disabled) && m.push({
		step: "config",
		field: "spellSlot",
		label: "请选择有余量的法术位",
		detail: `所选环阶（${h?.label ?? "当前"}）剩余次数不足。`,
		severity: "blocking"
	}));
	for (let e of s) e.warn && m.push({
		step: "config",
		field: `resource:${e.keyPath}:${e.index}`,
		label: `消耗不足：${e.label}`,
		detail: e.warnText ?? "可用数量不足，请先取消该消耗或补充次数。",
		severity: "blocking"
	});
	return c && !l && m.push({
		step: "config",
		field: "concentrationEnd",
		label: "需要选择顶替的旧专注",
		detail: `当前已专注 ${u.length}/${d} 个效果，开启新专注前必须选一项结束。`,
		severity: "blocking"
	}), f && p && d <= 0 && m.push({
		step: "config",
		field: "concentrationBegin",
		label: "专注上限为 0",
		detail: "该角色当前无法维持专注，请取消勾选「需要专注」。",
		severity: "blocking"
	}), m;
}
// src/rules/kernel/frame/workflow-prepare.ts
var ad = globalThis;
function od(e, t) {
	let n = typeof t.overrides?.scalingValue == "number" && Number.isFinite(t.overrides.scalingValue) ? Math.max(0, Math.trunc(t.overrides.scalingValue) - 1) : 0, { sourceItem: r, sourceActivity: i, effectiveItem: a, effectiveActivity: o, linkedCauseActivity: s } = iu(e, t.itemId, t.overrides?.activityId ?? t.activityId, n), c = o._prepareUsageConfig(td(t.overrides)), l = o, u = a, d = r.getFlag?.("dnd5e", "spellLevel"), f = 0;
	if (d) f = Math.max(0, Number(d.value ?? 0) - Number(d.base ?? 0));
	else if (o.isSpell && !s && c.spell?.slot) {
		let t = Number(e.system?.spells?.[c.spell.slot]?.level ?? 0);
		t && (f = Math.max(0, t - Number(a.system?.level ?? 0)));
	} else typeof c.scaling == "number" && (f = Math.max(0, c.scaling));
	if (f !== n) {
		let n = iu(e, t.itemId, i.id, f);
		l = n.effectiveActivity, u = n.effectiveItem;
	}
	let p = !s && !!(l.requiresSpellSlot && l.consumption?.spellSlot) && (c.consume === !0 || c.consume?.spellSlot !== !1), m = nd(e, u, l, s, c, p), h = c.spell?.slot && m.some((e) => e.value === c.spell.slot) ? c.spell.slot : m.find((e) => !e.disabled)?.value ?? m[0]?.value ?? null, g = ad.CONFIG?.DND5E?.activityActivationTypes?.[l.activation?.type], _ = !1, v = null, y = !1, b = !1;
	if (g?.consume) {
		let t = ad.foundry?.utils?.getProperty?.(e.system, g.consume.property);
		if (t) {
			_ = !0;
			let e = Number(l.activation?.value ?? 1);
			b = c.consume !== !1 && c.consume?.action !== !1, v = `${eu(g.label)}（需 ${e}，余 ${t.value}）`, y = b && Number(t.value ?? 0) < e;
		}
	}
	let x = [...rd([...l.consumption?.targets ?? []], "consume.resources", c, l), ...s && (!l.isSpell || l.consumption?.spellSlot) ? rd([...s.consumption?.targets ?? []], "cause.resources", c, s) : []], S = (s ?? l).consumption?.scaling, C = null, w = !1;
	if (!l.requiresSpellSlot && S?.allowed && c.scaling !== !1) {
		let e = (s ?? l).getRollData?.({ deterministic: !0 }) ?? {}, t = S.max ? Number(ad.dnd5e?.utils?.simplifyBonus?.(S.max, e) ?? 1) : 99;
		t > 1 && (w = !0, C = t);
	}
	let ee = !!ad.game?.settings?.get?.("dnd5e", "disableConcentration"), te = !!l.requiresConcentration && !ee, ne = Number(e.system?.attributes?.concentration?.limit ?? 1), T = [...e.concentration?.effects ?? []].map((t) => {
		let n = t.getFlag?.("dnd5e", "item") ?? t.flags?.dnd5e?.item;
		return {
			id: String(t.id),
			label: String(n?.data?.name ?? e.items?.get?.(n?.id)?.name ?? t.name ?? "专注效果")
		};
	}), re = te ? t.overrides?.concentrationBegin ?? c.concentration?.begin ?? !0 : !1, ie = te && re && ne > 0 && T.length >= ne, ae = t.overrides?.concentrationEnd === void 0 ? c.concentration?.end ?? null : t.overrides.concentrationEnd, E = (u.system?.attackModes ?? []).map((e) => ({
		value: String(e.value),
		label: String(e.label)
	})), oe = (u.system?.ammunitionOptions ?? []).map((e) => ({
		value: String(e.value),
		label: String(e.label)
	})), se = t.overrides?.attackMode ?? u.getFlag?.("dnd5e", `last.${l.id}.attackMode`) ?? E[0]?.value ?? "", ce = t.overrides?.ammunition ?? u.getFlag?.("dnd5e", `last.${l.id}.ammunition`) ?? oe[0]?.value ?? "", le = id({
		actionWarn: y,
		actionLabel: v,
		consumeSpellSlot: p,
		finalAct: l,
		selectedSlot: h,
		slotOptions: m,
		resources: x,
		mustReplace: ie,
		concEnd: ae,
		activeConc: T,
		concLimit: ne,
		requiresConc: te,
		concBegin: !!re
	}), ue = [...r.system.activities?.contents ?? []].filter((e) => !e.isHidden && e.canUse !== !1).map(ed), D = {
		...ed(l),
		id: String(i.id)
	};
	return {
		actorId: String(e.id),
		actorName: String(e.name ?? ""),
		itemId: String(r.id),
		itemName: String(r.name ?? ""),
		itemType: String(r.type ?? ""),
		spellLevel: u.type === "spell" ? Number(u.system?.level ?? 0) : null,
		spellLevelFixed: !!d,
		activities: ue,
		selected: D,
		effectiveActivityId: String(l.id),
		linkedActorItemId: s && u.id !== r.id ? String(u.id) : null,
		usage: {
			spellSlot: h,
			scaling: f,
			scalingValue: f + 1,
			scalingMax: C,
			hasScalingNumber: w,
			consumeAction: b,
			hasActionConsume: _,
			actionLabel: v,
			actionWarn: y,
			consumeSpellSlot: p,
			hasSpellSlotConsume: !s && !!(l.requiresSpellSlot && l.consumption?.spellSlot),
			consumeResources: x.filter((e) => e.keyPath === "consume.resources" && e.checked).map((e) => e.index),
			causeResources: x.filter((e) => e.keyPath === "cause.resources" && e.checked).map((e) => e.index),
			concentrationBegin: !!re,
			concentrationEnd: ae ? String(ae) : null,
			attackMode: String(se),
			ammunition: String(ce)
		},
		slotOptions: m,
		resources: x,
		attackModes: E,
		ammunitionOptions: oe,
		concentration: {
			requires: te,
			limit: ne,
			mustReplace: ie,
			activeEffects: T
		},
		targetHint: {
			selfOnly: String(l.target?.affects?.type ?? "") === "self" || String(l.range?.units ?? "") === "self",
			count: Number.isFinite(Number(l.target?.affects?.count)) ? Number(l.target.affects.count) : null,
			typeLabel: String(l.labels?.target ?? "")
		},
		blockers: le
	};
}
function sd(e) {
	return e.filter(Boolean).map(su);
}
// src/rules/kernel/frame/workflow-commands.ts
function cd(e) {
	return [.../* @__PURE__ */ new Set([
		e.casterId,
		...e.targets,
		...e.enchant ? [e.enchant.actorId] : []
	])];
}
function ld(e, t, n) {
	return {
		workflowPrepare: (n, r) => e([], async () => od(t(n), r), []),
		workflowTargetsInfo: (n) => e([], async () => sd(n.map((e) => t(e))), []),
		actionRun: (r) => e([], async () => null, cd(r), { lanes: {
			points: r.lanes,
			run: (e) => Zu(t, r, e, n)
		} })
	};
}
// src/rules/kernel/frame/commands-preview.ts
function ud(e, t) {
	return {
		levelPreview: (n, r, i, a = []) => e([], async () => {
			let e = t(n), o = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: L(e, a).name
			})), s = Number(e.system.attributes?.hp?.max ?? 0), c = Number(e.system.details?.level ?? 0), l = e.items.get(r), u = String(l?.system?.identifier ?? ""), d = Number(l?.system?.levels ?? 0) + i;
			if (!(await Sr(hr().forLevelChange(e, r, i, { automaticApplication: !0 }), void 0)).finished) return {
				kernelStatus: "pending",
				reason: "advancement-manager-not-complete"
			};
			i < 0 && u && await pr(e, u, d);
			let f = new Set([...e.items].map((e) => e.id));
			return {
				removed: o.filter((e) => !f.has(e.id)),
				hp: {
					from: s,
					to: Number(e.system.attributes?.hp?.max ?? 0)
				},
				level: {
					from: c,
					to: Number(e.system.details?.level ?? 0)
				}
			};
		}, [n]),
		removePreview: (n, r, i = []) => e([], async () => {
			let e = t(n), a = e.items.get(r);
			if (!a) throw Error(`人物身上没有这件：${r}`);
			let o = L(a, i).name, s = a.type, c = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: L(e, i).name,
				system: e.system
			})), l = Number(e.system.attributes?.hp?.max ?? 0), u = Number(e.system.details?.level ?? 0), d = String(a.system?.identifier ?? ""), f = String(a.system?.classIdentifier ?? ""), p = s === "class" && d ? await pr(e, d, 0, !0) : s === "subclass" && f ? await pr(e, f, 0, !0, Infinity, String(a.system?.identifier ?? "")) : [], m = await Si(e, r);
			if (m) return {
				kernelStatus: "pending",
				reason: "remove-step-not-complete",
				step: m
			};
			let h = new Set([...e.items].map((e) => e.id)), g = a.type === "class" ? c.find((e) => e.type === "subclass" && e.system?.classIdentifier === d) : void 0, _ = g && !h.has(g.id) ? {
				id: g.id,
				name: g.name
			} : null, v = c.filter((e) => !h.has(e.id) && e.id !== r).map(({ id: e, type: t, name: n }) => ({
				id: e,
				type: t,
				name: n
			})), y = new Set(p), b = c.filter((e) => y.has(e.id) && e.id !== r).map(({ id: e, type: t, name: n }) => ({
				id: e,
				type: t,
				name: n
			}));
			return {
				item: {
					id: r,
					name: o,
					type: s
				},
				removed: v,
				removedGrants: b,
				hp: {
					from: l,
					to: Number(e.system.attributes?.hp?.max ?? 0)
				},
				level: {
					from: u,
					to: Number(e.system.details?.level ?? 0)
				},
				subclassRemoved: _
			};
		}, [n])
	};
}
// src/rules/kernel/frame/commands-prepare.ts
var dd = globalThis, fd = [
	{
		key: "ability-level",
		label: "施法属性调整值 + 职业等级（至少 1 个）",
		formula: (e) => e.ability && e.id ? `max(1, floor(@classes.${e.id}.levels + @abilities.${e.ability}.mod))` : null,
		aliases: (e) => [`@abilities.${e.ability}.mod + @classes.${e.id}.levels`, `@classes.${e.id}.levels + @abilities.${e.ability}.mod`]
	},
	{
		key: "ability-half",
		label: "施法属性调整值 + 职业等级的一半（向下取整，至少 1 个）",
		formula: (e) => e.ability && e.id ? `max(1, floor(@classes.${e.id}.levels / 2 + @abilities.${e.ability}.mod))` : null,
		aliases: (e) => [`@abilities.${e.ability}.mod + floor(@classes.${e.id}.levels / 2)`]
	},
	{
		key: "scale",
		label: "职业成长表里的「最多准备数」",
		formula: (e) => e.scale && e.id ? `@scale.${e.id}.max-prepared` : null
	}
], pd = (e) => String(e ?? "").replace(/\s+/g, ""), md = (e, t) => e && t ? `${String(e).toLowerCase()}|${String(t).toLowerCase()}` : null;
function hd(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Set(), o = [...Array.isArray(t?.additionalSpells) ? t.additionalSpells : [], ...Array.isArray(n?.additionalSpells) ? n.additionalSpells : []];
	if (!o.length || !e?.Charactermancer_AdditionalSpellsUtil?.getFlatData) return a;
	let s = e.Charactermancer_AdditionalSpellsUtil.getFlatData({
		additionalSpells: o,
		casterProgression: t?.casterProgression ?? n?.casterProgression ?? null
	}), c = [];
	for (let e of s) for (let t of Object.values(e.spells ?? {})) if (t && !t.isExpanded) {
		if (t.type === "spell") {
			if (!t.uid) continue;
			let e = t.requiredLevel ?? t.requiredCasterLevel;
			if (e != null && Number(e) > r) continue;
			let n = dd.DataUtil.proxy.unpackUid("spell", String(t.uid).split("#")[0], "spell"), i = md(n.source, dd.UrlUtil.URL_TO_HASH_BUILDER[dd.UrlUtil.PG_SPELLS](n));
			i && a.add(i);
		} else t.type === "choose" && c.push(t);
	}
	if (!c.length || !i?.items?.length) return a;
	let l = new Set(i.sourceKeys ?? []), u = [];
	for (let e of i.items) {
		if (e?.type !== "spell" || e.system?.linkedActivity || !l.has(String(e.system?.sourceItem ?? ""))) continue;
		let t = e.flags?.plutonium, n = md(t?.source, t?.hash);
		n && u.push({
			id: String(e.id ?? e._id ?? ""),
			key: n,
			level: Number(e.system?.level ?? 0),
			source: String(t?.source ?? e.system?.source?.book ?? "")
		});
	}
	let d = ne(c, u, {
		level: r,
		fixed: a,
		classIdentifier: i.classIdentifier,
		subclassIdentifier: i.subclassIdentifier,
		grants: i.grants
	});
	for (let e of d) a.add(e);
	return a;
}
var gd = async (e) => (await e.Vetools.pGetAllSpells({
	isIncludeLoadedBrew: !0,
	isIncludeLoadedPrerelease: !0,
	isApplyBlocklist: !0
}))?.spell ?? [];
async function _d(e) {
	let t = e?.flags?.plutonium;
	if (!t?.source || !t?.hash) return null;
	try {
		return await Ja({
			name: e.name,
			source: t.source,
			hash: t.hash
		});
	} catch (n) {
		return console.warn("[trpg-assistant] 子职业作者资料读不出来", e?.name, t.source, t.hash, n), null;
	}
}
function vd(e, t) {
	return {
		evalFormula: (n, r, i) => e([], async () => {
			let e = t(n), a = r.itemId ? e.items.get(r.itemId, { strict: !0 }) : e, o = dd.dnd5e.utils.simplifyBonus(String(i ?? ""), a.getRollData({ deterministic: !0 }));
			return { value: Number.isFinite(o) ? o : 0 };
		}),
		prepareInfo: (n, r) => e([], async () => {
			let e = t(n).items.get(r, { strict: !0 }), i = e.system.spellcasting ?? {}, a = {
				ability: String(i.ability ?? ""),
				id: String(e.type === "subclass" ? e.system.classIdentifier ?? "" : e.system.identifier ?? ""),
				scale: [...e.advancement?.byType?.ScaleValue ?? []].some((e) => e.identifier === "max-prepared")
			}, o = fd.flatMap((e) => {
				let t = e.formula(a);
				return t ? [{
					...e,
					written: t
				}] : [];
			}), s = o.map((e) => ({
				key: e.key,
				label: e.label,
				formula: e.written
			})), c = String(i.preparation?.formula ?? ""), l = o.find((e) => [e.written, ...e.aliases?.(a) ?? []].some((e) => pd(e) === pd(c)))?.key ?? null;
			return {
				itemId: r,
				formula: c,
				max: Number(i.preparation?.max ?? 0),
				value: Number(i.preparation?.value ?? 0),
				modes: s,
				current: l
			};
		}),
		spellOptions: (n) => e([], async () => {
			let e = t(n), r = j, i = [...e.items], a = i.filter((e) => e.type === "class" && (() => {
				let t = e.spellcasting ?? e.system?.spellcasting;
				return t && t.progression !== "none";
			})());
			a.sort((e, t) => Number(t.system?.levels ?? 0) - Number(e.system?.levels ?? 0));
			let o = await gd(r), s = [];
			for (let t of a) {
				let n = String(t.id), a = `class:${String(t.system?.identifier ?? "")}`, c = Number(t.system?.levels ?? 0), l = String(t.flags?.plutonium?.source ?? t.system?.source?.book ?? ""), u = (e) => {
					console.warn("[trpg-assistant] 法术可学清单算不出来", n, e), s.push({
						itemId: n,
						sourceKey: a,
						maxLevel: null,
						cantrips: !1,
						keys: null
					});
				}, d = await qa({
					name: t.name,
					source: l
				}).catch((e) => (console.warn("[trpg-assistant] 职业作者资料读不出来", t.name, l, e), null));
				if (!d) {
					u("没有职业作者资料");
					continue;
				}
				let f = t.subclass ?? i.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, p = f ? await _d(f) : null;
				if (f && !p) u("没有子职业作者资料");
				else try {
					let t = r.Charactermancer_Spell_Util.getExistingCasterMeta({
						cls: d,
						sc: p,
						actor: e,
						targetLevel: c
					}), i = typeof t?.spellLevelLowHigh == "number" && Number.isFinite(t.spellLevelLowHigh) ? t.spellLevelLowHigh : null, l = t?.maxLearnedCantrips != null && Number.isFinite(Number(t.maxLearnedCantrips)), f = new r.Charactermancer_Spell_Modal({
						actor: e,
						existingClass: d,
						existingCasterMeta: t,
						spellDatas: o,
						cls: d,
						sc: p,
						maxLevel: 9
					}), m = /* @__PURE__ */ new Set();
					for (let e of o) {
						let t = Number(e?.level ?? 0);
						if (t === 0) {
							if (!l) continue;
						} else if (i == null || t > i) continue;
						if (!f.isAvailableClassSpell_(e) && !f.isAvailableSubclassSpell_(e) && !f.isAvailableExpandedSpell_(e)) continue;
						let n = md(e.source, dd.UrlUtil.URL_TO_HASH_BUILDER[dd.UrlUtil.PG_SPELLS](e));
						n && m.add(n);
					}
					if (!m.size && (l || i != null && i > 0)) {
						u("作者清单是空的");
						continue;
					}
					s.push({
						itemId: n,
						sourceKey: a,
						maxLevel: i,
						cantrips: l,
						keys: [...m]
					});
				} catch (e) {
					u(e instanceof Error ? e.message : String(e));
				}
			}
			return { classes: s };
		}),
		spellSetup: (n) => e([], async () => {
			let e = t(n), r = j, i = [...e.items], a = i.filter((e) => e.type === "class" && (() => {
				let t = e.spellcasting ?? e.system?.spellcasting;
				return t && t.progression !== "none";
			})());
			a.sort((e, t) => Number(t.system?.levels ?? 0) - Number(e.system?.levels ?? 0));
			let o = i.filter((e) => e.type === "spell"), s = [];
			for (let t of a) {
				let n = Number(t.system?.levels ?? 0), c = String(t.flags?.plutonium?.source ?? t.system?.source?.book ?? ""), l = await qa({
					name: t.name,
					source: c
				}).catch(() => null), u = t.subclass ?? i.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, d = u ? await _d(u) : null, f = !!d && (d.casterProgression != null || d.cantripProgression != null || d.spellsKnownProgression != null), p = [`class:${String(t.system?.identifier ?? "")}`, ...u && f ? [`subclass:${String(u.system?.identifier ?? "")}`] : []], m = hd(r, l, d, n, {
					items: i,
					sourceKeys: p,
					classIdentifier: String(t.system?.identifier ?? ""),
					subclassIdentifier: u ? String(u.system?.identifier ?? "") : void 0,
					grants: Array.isArray(e.flags?.["tavern-trpg"]?.grants) ? e.flags["tavern-trpg"].grants : []
				}), h = ee(o, p, a.length === 1, m), g = null;
				if (l && r?.Charactermancer_Spell_Util?.getMaxLearnedCantrips) try {
					let e = r.Charactermancer_Spell_Util.getMaxLearnedCantrips({
						cls: l,
						sc: d,
						targetLevel: n
					});
					typeof e == "number" && Number.isFinite(e) && (g = e);
				} catch {
					g = null;
				}
				let _ = l?.spellsKnownProgression ?? d?.spellsKnownProgression, v = Array.isArray(_) ? _[n - 1] : void 0, y = typeof v == "number" && Number.isFinite(v) ? v : null, b = t.flags?.["tavern-trpg"]?.spellLimits ?? {}, x = oe(b.known);
				s.push({
					itemId: String(t.id),
					cantrips: ie(h.cantrips, g, oe(b.cantrips)),
					known: y !== null || x !== null ? ie(h.known, y, x) : null
				});
			}
			let c = /* @__PURE__ */ new Set(), l = a.length ? null : ie(ee(o, [], !0, c).cantrips, null, oe(e.flags?.["tavern-trpg"]?.spellLimits?.cantrips)), u = Object.entries(e.system?.spells ?? {}), d = {};
			for (let [e] of u) d[`system.spells.${e}.override`] = null;
			let f = e.clone(d), p = [], m = (e, t, n, r) => {
				let i = Math.max(0, Math.trunc(Number(f.system?.spells?.[e]?.max ?? 0))), a = t?.override, o = a == null ? null : Math.max(0, Math.trunc(Number(a))), s = o ?? i, c = Math.min(Math.max(0, Math.trunc(Number(t?.value ?? 0))), s);
				p.push({
					key: e,
					label: F(String(t?.label ?? ""), null) ?? _(String(t?.label ?? "")),
					level: n ? Number.isFinite(r) && r > 0 ? r : 1 : r,
					pact: n,
					max: s,
					value: c,
					defaultMax: i,
					override: o
				});
			};
			for (let t = 1; t <= 9; t++) {
				let n = `spell${t}`;
				m(n, u.find(([e]) => e === n)?.[1] ?? e.system?.spells?.[n] ?? { label: `${t} 环` }, !1, t);
			}
			m("pact", e.system?.spells?.pact ?? u.find(([e]) => e === "pact")?.[1] ?? {
				label: "契约魔法",
				level: 1
			}, !0, Number(e.system?.spells?.pact?.level ?? 1) || 1), p.sort((e, t) => Number(e.pact) - Number(t.pact) || (e.level ?? 0) - (t.level ?? 0));
			let h = dd.CONFIG?.DND5E?.spellcasting?.spell?.table ?? dd.CONFIG?.DND5E?.SPELL_SLOT_TABLE;
			return {
				classes: s,
				slots: p,
				actorCantrips: l,
				slotTable: Array.isArray(h) ? h.map((e) => Array.isArray(e) ? e.map((e) => Math.max(0, Math.trunc(Number(e) || 0))) : []) : []
			};
		})
	};
}
// src/rules/kernel/frame/commands-traits.ts
var yd = globalThis, bd = () => yd.dnd5e?.documents?.Trait, K = () => yd.CONFIG?.DND5E ?? {}, xd = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), Sd = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return k(t) ?? F(t, null) ?? c(t, null);
}, Cd = (e) => typeof e == "object" && e && "$t" in e ? e : Sd(e), wd = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], Td = (e, t) => t.includes(":") ? t : `${e}:${t}`, q = (e) => e.includes(":") ? e.split(":").at(-1) : e, Ed = (e) => I("traits", K().traits ?? {})[e] ?? Sd(bd()?.traitLabel?.(e) ?? e), Dd = (e, t) => Sd(String(bd()?.keyLabel?.(Td(e, t), { trait: e }) ?? t));
function Od(e, t) {
	return {
		raw: yd.foundry.utils.getProperty(e._source, t) ?? {},
		now: yd.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")) ?? {}
	};
}
async function kd(e) {
	let t = await bd().choices(e, { prefixed: !0 }), n = [], r = /* @__PURE__ */ new Map(), i = (e, t) => {
		for (let [a, o] of Object.entries(e ?? {})) n.push(a), t && r.set(a, [...r.get(a) ?? [], t]), o?.children && i(o.children, a);
	};
	return i(t, null), {
		tree: t,
		all: n,
		parents: r
	};
}
function Ad(e, t, n) {
	let { raw: r } = Od(e, String(bd().actorKeyPath(t))), i = t === "tool" ? Object.keys(r ?? {}) : t === "dm" ? Object.keys(r?.amount ?? {}) : wd(r?.value), a = /* @__PURE__ */ new Set();
	for (let e of i) {
		let r = Td(t, e);
		if (n.includes(r)) a.add(r);
		else {
			let t = n.find((t) => t.split(":").at(-1) === e);
			t && a.add(t);
		}
	}
	return a;
}
function jd(e, t) {
	let n = [], r = (t) => {
		for (let i of e.get(t) ?? []) n.push(i), r(i);
	};
	return r(t), n;
}
function Md(e, t, n) {
	let r = Td(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
var Nd = (e, t) => ({
	ref: e.ref,
	advancement: e.advancement,
	level: e.level,
	part: t
}), Pd = (e, t) => !!t && e.some((e) => T(e, t));
function Fd(e, t) {
	let n = e.items?.get?.(t.itemId);
	return n ? u("{0}-{1}", k(`TYPES.Item.${n.type}`) ?? Sd(String(n.type ?? "")), L(n, []).name) : u("成长");
}
function Id(e, t, n, r, a, o, s, c, l, d) {
	let f = Md(c, t, q(n)), p = f.find((e) => !Pd(l, Nd(e.level, e.key))) ?? f[0], m = p ? Nd(p.level, n) : void 0, h = l.find((e) => !e.effect && !!e.part && (e.part === n || e.part.startsWith(`${t}:`) && e.part.split(":").at(-1) === q(n))), g = o.has(Td(t, "ALL")) || jd(s, n).some((e) => o.has(e)), _ = !g && !o.has(n) && (Pd(l, m) || !!h), v = !!p || !!h, y = d.get(q(n));
	return {
		key: n,
		label: y ? i(String(r?.label ?? n), y, !0) : Cd(r?.label ?? n),
		depth: a,
		...s.get(n)?.[0] ? { parent: s.get(n)[0] } : {},
		selectable: r?.selectable !== !1,
		chosen: o.has(n),
		covered: g,
		takenDown: _,
		automatic: v,
		...K().damageTypes?.[q(n)]?.isPhysical ? { physical: !0 } : {},
		...p ? {
			source: Fd(e, p.level),
			...p.key.author ? { author: p.key.author } : y ? { author: y } : {},
			...m ? { off: m } : {}
		} : h ? {
			source: u("已取下"),
			off: h
		} : y ? { author: y } : {}
	};
}
function Ld(e, t, n) {
	let { raw: r } = Od(e, String(bd().actorKeyPath(t))), i = {};
	for (let [e, t] of Object.entries(r?.communication ?? {})) {
		let n = Number(t?.value ?? 0);
		n > 0 && (i[e] = {
			value: n,
			units: String(t?.units ?? "")
		});
	}
	let a = Object.fromEntries(Object.entries(r?.amount ?? {}).map(([e, t]) => [e, String(t ?? "")])), o = e.getRollData?.({ deterministic: !0 }) ?? {}, s = Object.entries(a).map(([e, n]) => {
		let r;
		try {
			r = Number(yd.dnd5e?.utils?.simplifyBonus?.(n, o));
		} catch {
			r = null;
		}
		return {
			key: e,
			label: Dd(t, e),
			formula: n,
			total: r
		};
	});
	return {
		raw: r,
		state: {
			chosen: [...n],
			custom: String(r?.custom ?? ""),
			bypasses: wd(r?.bypasses),
			communication: i,
			amounts: a
		},
		amountsView: s
	};
}
function Rd(e, t, n, r) {
	let i = /* @__PURE__ */ new Set();
	for (let r of t.chosen ?? []) {
		let t = Td(e, String(r));
		if (n.includes(t)) i.add(t);
		else {
			let e = n.find((e) => e.split(":").at(-1) === q(String(r)));
			if (!e) throw Error(`没有这个特质选项：${r}`);
			i.add(e);
		}
	}
	for (let e of [...i]) jd(r, e).some((e) => i.has(e)) && i.delete(e);
	return {
		chosen: [...i],
		leaves: [...new Set([...i].map(q))]
	};
}
var zd = (e, t, n) => Object.fromEntries(Object.keys(t ?? {}).filter((e) => !n(e)).map((t) => [`${e}.-=${t}`, null]));
function Bd(e) {
	if (e.trim()) {
		if (typeof yd.Roll?.validate == "function" && !yd.Roll.validate(e)) throw Error(`伤害修正公式不正确：${e}`);
		try {
			new yd.Roll(e);
		} catch {
			throw Error(`伤害修正公式不正确：${e}`);
		}
	}
}
function Vd(e, t) {
	return {
		traitChoices: (n, r, i = []) => e([], async () => {
			let e = t(n);
			if (!K().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = await Fs(e), o = await Yr().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), { tree: s, all: c, parents: l } = await kd(r), u = Ad(e, r, c), d = [], f = (t, n, s) => {
				let c = Id(e, r, t, n, s, u, l, a, i, o);
				return d.push(c), c;
			}, p = [], m = [], h = () => {
				if (!m.length) return;
				let e = xd.has(r) ? Sd("DND5E.DamageTypes") : r === "ci" ? Sd("DND5E.Conditions") : Ed(r);
				p.push({
					key: "__flat__",
					label: e,
					flat: !0,
					selectable: !1,
					chosen: !1,
					covered: !1,
					rows: m
				}), m = [];
			};
			for (let [e, t] of Object.entries(s)) if (e === Td(r, "ALL")) {
				let n = f(e, t, 0);
				p.push({
					key: e,
					label: n.label,
					flat: !0,
					selectable: n.selectable,
					chosen: n.chosen,
					covered: n.covered,
					row: n,
					rows: [n]
				});
			} else if (t?.children) {
				h();
				let n = f(e, t, 0), r = [], i = (e, t) => {
					for (let [n, a] of Object.entries(e ?? {})) r.push(f(n, a, t)), a?.children && i(a.children, t + 1);
				};
				i(t.children, 1), p.push({
					key: e,
					label: n.label,
					flat: !1,
					selectable: n.selectable,
					chosen: n.chosen,
					covered: n.covered,
					row: n,
					rows: r
				});
			} else m.push(f(e, t, 0));
			h();
			let { raw: g, state: _, amountsView: v } = Ld(e, r, u), y = xd.has(r) ? Object.entries(K().itemProperties ?? {}).filter(([, e]) => e?.isPhysical).map(([e, t]) => ({
				key: e,
				label: Sd(t.label ?? e)
			})) : [], b = Object.entries(K().communicationTypes ?? {}).map(([e, t]) => {
				let n = g?.communication?.[e];
				return {
					key: e,
					label: Sd(t?.label ?? e),
					value: Number(n?.value ?? 0) || null,
					units: String(n?.units ?? ""),
					unitsOptions: Object.entries(K().movementUnits ?? {}).map(([e, t]) => ({
						value: e,
						label: Sd(t?.label ?? e)
					}))
				};
			}), x = r === "dm" ? H("DND5E.DamageModification.Hint") ?? void 0 : void 0, S = xd.has(r) ? H(r === "dm" ? "DND5E.DamageModification.BypassHint" : "DND5E.DAMAGE.PhysicalBypass.Hint") ?? void 0 : void 0;
			return {
				trait: r,
				path: String(bd().actorKeyPath(r)),
				label: Ed(r),
				groups: p,
				rows: d,
				bypasses: y,
				communication: b,
				...x ? { hint: x } : {},
				...S ? { bypassHint: S } : {},
				state: {
					..._,
					amountsView: v,
					automatic: d.filter((e) => e.automatic).map((e) => e.key)
				}
			};
		}),
		traitRemove: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!K().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = String(bd().actorKeyPath(r)), { raw: o } = Od(e, a), s = JSON.parse(JSON.stringify(o ?? {})), c = i.startsWith(`${r}:`) ? i.slice(r.length + 1) : i;
			if (c.startsWith("custom:")) {
				let e = c.slice(7);
				s.custom = String(o?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter((t) => t && t !== e).join(";");
			} else if (c.startsWith("communication:")) {
				let e = c.slice(14);
				s.communication && delete s.communication[e];
			} else {
				let e = q(c);
				r === "tool" ? delete s[e] : r === "dm" ? delete s.amount?.[e] : s.value = wd(o?.value).filter((t) => t !== e);
			}
			await e.update({ [a]: s });
			let l = c.startsWith("communication:") ? { [`${a}.communication.-=${c.slice(14)}`]: null } : c.startsWith("custom:") ? {} : r === "tool" ? { [`${a}.-=${q(c)}`]: null } : r === "dm" ? { [`${a}.amount.-=${q(c)}`]: null } : {};
			return Object.keys(l).length && await e.update(l), {
				trait: r,
				id: i
			};
		}),
		traitApply: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!K().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let { all: a, parents: o } = await kd(r), { chosen: s, leaves: c } = Rd(r, i, a, o), { raw: l } = Od(e, String(bd().actorKeyPath(r))), u = JSON.parse(JSON.stringify(l ?? {}));
			if (r === "tool") {
				let t = (e) => a.some((t) => (o.get(t) ?? []).includes(e)), n = [...new Set(s.flatMap((e) => {
					let n = a.filter((n) => !t(n) && jd(o, n).includes(e));
					return n.length ? n.map(q) : [q(e)];
				}))], i = JSON.parse(JSON.stringify(yd.foundry.utils.getProperty(e._source, "system.tools") ?? {})), c = zd("system.tools", i, (e) => n.includes(e));
				for (let e of n) c[`system.tools.${e}`] = {
					...i[e] ?? {},
					value: Number(i[e]?.value) || 1
				};
				return await e.update(c), {
					trait: r,
					count: n.length
				};
			}
			if (r === "dm") {
				let t = {};
				for (let [e, n] of Object.entries(i.amounts ?? {})) {
					if (!String(n).trim()) continue;
					let i = Td(r, e);
					if (!a.includes(i) && !a.some((t) => t.split(":").at(-1) === q(e))) throw Error(`没有这种伤害类型：${e}`);
					Bd(String(n)), t[q(e)] = String(n).trim();
				}
				let n = (i.bypasses ?? []).filter((e) => {
					if (!K().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
					return !0;
				});
				u.amount = t, u.bypasses = n;
				let o = String(bd().actorKeyPath(r));
				return await e.update({
					[o]: u,
					...zd(`${o}.amount`, l?.amount, (e) => e in t)
				}), {
					trait: r,
					count: Object.keys(t).length
				};
			}
			if (u.value = c, ("custom" in (l ?? {}) || r !== "languages") && (u.custom = String(i.custom ?? "")), xd.has(r) && (u.bypasses = (i.bypasses ?? []).filter((e) => {
				if (!K().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
				return !0;
			})), r === "languages") {
				let e = {};
				for (let [t, n] of Object.entries(i.communication ?? {})) {
					if (!K().communicationTypes?.[t]) throw Error(`没有这种交流方式：${t}`);
					let r = Number(n?.value ?? 0);
					if (!Number.isFinite(r) || r <= 0) continue;
					let i = String(n?.units || yd.dnd5e?.utils?.defaultUnits?.("length") || Object.keys(K().movementUnits ?? {})[0] || "");
					if (!K().movementUnits?.[i]) throw Error(`没有这种距离单位：${i}`);
					e[t] = {
						value: Math.round(r),
						units: i
					};
				}
				u.communication = e;
			}
			let d = String(bd().actorKeyPath(r));
			return await e.update({
				[d]: u,
				...r === "languages" ? zd(`${d}.communication`, l?.communication, (e) => e in (u.communication ?? {})) : {}
			}), {
				trait: r,
				count: c.length
			};
		})
	};
}
// src/rules/kernel/frame/attribute-panel.ts
var Hd = globalThis, Ud = [
	"race",
	"background",
	"class",
	"growth",
	"feat",
	"item",
	"other",
	"manual",
	"override"
], Wd = /* @__PURE__ */ new Set([
	"equipment",
	"weapon",
	"loot",
	"consumable",
	"container",
	"tool"
]), Gd = (e) => Object.keys(e.system?.abilities ?? {}), Kd = (e) => {
	let t = Hd.CONFIG?.DND5E?.abilities?.[e]?.label;
	return _(t ? String(t) : e);
}, qd = (e) => e ? e.type === "race" ? "race" : e.type === "background" ? "background" : e.type === "class" || e.type === "subclass" ? "class" : e.type === "feat" ? "feat" : Wd.has(e.type) ? "item" : "other" : "other", Jd = (e, t) => t === "AbilityScoreImprovement" && (e?.type === "class" || e?.type === "subclass") ? "growth" : qd(e), Yd = (e) => {
	let t = e?.flags?.plutonium?.prop;
	return t === "classFeature" || t === "subclassFeature" ? "class" : qd(e);
}, Xd = (e, t) => !!e && !!t && e.ref === t.ref && (e.advancement ?? "") === (t.advancement ?? "") && (e.level ?? -1) === (t.level ?? -1) && (e.part ?? "") === (t.part ?? "") && (e.effect ?? "") === (t.effect ?? "") && (e.change ?? -1) === (t.change ?? -1), Zd = (e, t) => !!t && e.some((e) => Xd(e, t)), Qd = () => Ud.reduce((e, t) => (e[t] = [], e), {}), $d = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, ef = (e, t) => y(e).filter((e) => e.type === "AbilityScoreImprovement").flatMap((e) => s(e.adv, e.level).amounts).filter((e) => e.key === t).reduce((e, t) => e + $d(t.value), 0);
function tf(e, t, n = []) {
	let r = Gd(e), i = Object.fromEntries(r.map((e) => [e, Qd()])), a = [], o = (e) => e ? L(e, t).name : null, c = (e, t) => {
		let n = i[e];
		n?.[t.column] && n[t.column].push(t);
	};
	for (let t of y(e)) {
		if (t.type !== "AbilityScoreImprovement") continue;
		let r = t.item, i = Jd(r, t.type);
		for (let a of s(t.adv, t.level).amounts) {
			let s = String(a.key);
			if (!Gd(e).includes(s)) continue;
			let l = g(r) ? {
				ref: g(r),
				advancement: t.adv.id,
				level: t.level,
				part: s
			} : null;
			c(s, {
				id: `adv:${r.id}:${t.adv.id}:${t.level}:${s}`,
				key: s,
				column: i,
				sourceName: o(r),
				effectName: _(String(t.adv.title ?? t.type)),
				sourceItemId: r.id,
				sourceType: String(r.type ?? ""),
				effectId: null,
				changeIndex: null,
				value: String(a.value),
				modeCode: "add",
				modeLabel: null,
				label: null,
				off: l,
				takenDown: Zd(n, l),
				manual: !1
			});
		}
	}
	for (let t of n) {
		if (!t.advancement || !t.part) continue;
		let n = [...e.items].find((e) => g(e) === t.ref);
		if (!n) continue;
		let r = n.advancement?.byId?.[t.advancement];
		if (!r) continue;
		let a = Jd(n, String(r.constructor?.typeName ?? r.type));
		i[t.part] && (i[t.part][a].some((e) => Xd(e.off, t)) || c(t.part, {
			id: `off-adv:${t.ref}:${t.advancement}:${t.level ?? 0}:${t.part}`,
			key: t.part,
			column: a,
			sourceName: o(n),
			effectName: _(String(r.title ?? r.type)),
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: null,
			changeIndex: null,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: _(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		}));
	}
	for (let t of Gd(e)) for (let r of el(e, `system.abilities.${t}.value`)) {
		let i = r.itemId ? e.items.get(r.itemId) : null, a = !!r.manual, s = a ? r.modeCode === "override" ? "override" : "manual" : Yd(i), l = [...i?.effects?.get(r.effect)?.system?.changes ?? i?.effects?.get(r.effect)?.changes ?? []], u = i && g(i) ? {
			ref: g(i),
			effect: r.effect,
			...l.length > 1 ? {
				change: r.changeIndex ?? 0,
				part: t
			} : {}
		} : null;
		c(t, {
			id: `fx:${r.effect}:${r.changeIndex ?? 0}:${t}`,
			key: t,
			column: s,
			sourceName: o(i),
			effectName: r.name,
			sourceItemId: r.itemId,
			sourceType: i ? String(i.type ?? "") : null,
			effectId: r.effect,
			changeIndex: r.changeIndex ?? 0,
			value: String(r.value ?? ""),
			modeCode: r.modeCode,
			modeLabel: r.mode,
			label: null,
			off: u,
			takenDown: !!r.disabled || Zd(n, u),
			manual: a
		});
	}
	for (let t of n) {
		if (!t.effect || t.change === void 0) continue;
		let n = [...e.items].find((e) => g(e) === t.ref);
		n && !Object.values(i).some((e) => e[Yd(n)].some((e) => e.effectId === t.effect && e.changeIndex === t.change)) && t.part && c(t.part, {
			id: `off-fx:${t.ref}:${t.effect}:${t.change}`,
			key: t.part,
			column: Yd(n),
			sourceName: o(n),
			effectName: null,
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: t.effect,
			changeIndex: t.change,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: _(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		});
	}
	return {
		abilities: Gd(e).map((t) => {
			let n = $d(e._source?.system?.abilities?.[t]?.value), r = ef(e, t), a = e.system.abilities[t];
			return {
				key: t,
				label: Kd(t),
				original: n - r,
				storedBase: n,
				advancementTotal: r,
				final: $d(a?.value),
				mod: $d(a?.mod),
				save: $d(a?.save?.value ?? a?.save),
				saveProf: $d(a?.proficient),
				cap: $d(Hd.CONFIG?.DND5E?.maxAbilityScore ?? a?.max ?? 20),
				columns: i[t]
			};
		}),
		columns: Ud,
		warnings: a
	};
}
function nf(e, t) {
	return {
		attributePanel: (n, r = [], i = []) => e([], async () => tf(t(n), r, i)),
		setAbilityOriginal: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!e.system?.abilities?.[r]) throw Error(`没有这个属性：${r}`);
			if (!Number.isInteger(i) || i < 0) throw Error("原始值要是 0 以上的整数");
			let a = ef(e, r), o = $d(Hd.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[r].max ?? 20), s = i + a;
			if (s > o) throw Error(`原始值 ${i} + 固定进阶 ${a} 超过上限 ${o}`);
			return await e.update({ [`system.abilities.${r}.value`]: s }), {
				key: r,
				original: i,
				base: s,
				total: a
			};
		}, [n]),
		applyAbilityOriginals: (n, r) => e([], async () => {
			let e = t(n), i = {}, a = [];
			for (let [t, n] of Object.entries(r ?? {})) {
				if (!e.system?.abilities?.[t]) throw Error(`没有这个属性：${t}`);
				if (!Number.isInteger(n) || n < 0) throw Error(`${t} 的原始值要是 0 以上的整数`);
				let r = ef(e, t), o = $d(Hd.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[t].max ?? 20), s = n + r;
				if (s > o) throw Error(`${t} 的原始值 ${n} + 固定进阶 ${r} 超过上限 ${o}`);
				i[`system.abilities.${t}.value`] = s, a.push({
					key: t,
					original: n,
					base: s,
					total: r
				});
			}
			return Object.keys(i).length && await e.update(i), { values: a };
		}, [n])
	};
}
// src/rules/kernel/frame/author-ask-forms.ts
var rf = globalThis;
async function af(e, t) {
	let n = j, r = [];
	if (e instanceof n.Charactermancer_ImmResVulnSelect) return {
		slots: Rn(n, e) ?? [],
		cleanup: r
	};
	let i = (e._available ?? [])[t];
	return e._state.ixSet = t, e instanceof n.Charactermancer_ExpertiseSelect ? {
		slots: Ln(n, e, i, r),
		cleanup: r
	} : ((i?.all?.length || i?.choose?.some((e) => e.fromFilter)) && await e.pNotRender(), {
		slots: In(n, e, i ?? {}, r),
		cleanup: r
	});
}
var of = (e) => ({
	title: e.hints?.length ? A(e.hints.join(" ")) : null,
	count: e.count,
	options: e.options.map((t) => ({ label: t.text ?? l(t.label, e.options.map((e) => e.label), O(t.label)) }))
}), sf = {
	async read({ comp: e, opts: t }, n) {
		let r = j.Charactermancer_ImmResVulnSelect && e instanceof j.Charactermancer_ImmResVulnSelect ? 1 : Math.max(1, (e._available ?? []).length), i = [];
		for (let t = 0; t < r; t++) {
			let { slots: n, cleanup: a } = await af(e, t);
			try {
				i.push({
					label: r > 1 ? u("方案 {0}", _(String(t + 1))) : null,
					groups: n.map(of)
				});
			} finally {
				for (let e of a) e();
			}
		}
		return {
			kind: n,
			title: A(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: i,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let { slots: n, cleanup: r } = await af(e, t.set ?? 0);
		try {
			for (let [e, r] of (t.picks ?? []).entries()) {
				let t = n[e];
				if (!t) throw Error("选项组不在作者给的范围里");
				if (r.length > t.count) throw Error(`这组最多选 ${t.count} 项`);
				for (let e of r) {
					let n = t.options[e];
					if (!n) throw Error("选项不在作者给的范围里");
					n.select();
				}
			}
			return await e.pGetFormData();
		} finally {
			for (let e of r) e();
		}
	}
}, cf = {
	read({ comp: e, opts: t }, n) {
		let r = e.constructor, i = r._PROP_METAS.map((t) => {
			let n = e._tables[t.prop];
			return {
				title: A(r._PROP_TO_FULL?.[t.prop]),
				count: t.count || 1,
				custom: !0,
				options: (n?.rows ?? []).map((e) => ({ label: d(rf.Renderer.stripTags(String(e?.[1] ?? ""))) }))
			};
		});
		return {
			kind: n,
			title: A(e.modalTitle),
			note: null,
			form: {
				type: "texts",
				groups: i
			},
			skippable: !t?.isUnskippable
		};
	},
	write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let n = e.constructor;
		return n._PROP_METAS.forEach((r, i) => {
			let a = r.count || 1, o = [...(t.picks?.[i] ?? []).map((t) => n._getCpyTableCell(e._tables[r.prop], t)), ...(t.texts?.[i] ?? []).map((e) => String(e).trim())].filter(Boolean);
			if (o.length > a) throw Error(`这一类最多 ${a} 条`);
			for (let t = 0; t < a; t++) e._state[n._getProps(r.prop, t).propValue] = o[t] ?? null;
		}), e.pGetFormData();
	}
};
function lf(e) {
	let t = String(e?.entity?.name ?? e?.name ?? ""), n = rf.UrlUtil?.PAGE_TO_PROPS?.[e?.page]?.[0];
	return n && e?.hash && e?.source ? i(t, {
		propDroppable: n,
		source: e.source,
		hash: e.hash,
		page: e.page
	}) : d(t);
}
var uf = (e) => O(pt("abilities")[e] ?? e), df = {
	read({ comp: e, opts: t }, n) {
		let { count: r, required: i } = e._getOptionsNameAndCount(), a = e._optionsSet.map((e, t) => ({
			label: lf(e),
			disabled: i.includes(t)
		})), o = e._optionsSet[0]?.optionsMeta?.name;
		return {
			kind: n,
			title: u(e._level == null ? "{0}" : "{0}（{1} 级）", d(String(o ?? "")), _(String(e._level ?? ""))),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: r - i.length,
						options: a
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		return t.default || await df.select(e, t), e.pGetFormData();
	},
	async select(e, t) {
		let { count: n, required: r } = e._getOptionsNameAndCount(), i = j.ComponentUiUtil.getMetaWrpMultipleChoice(e, "ixsChosen", {
			values: e._optionsSet,
			ixsRequired: r,
			count: n,
			fnDisplay: () => ""
		});
		try {
			let a = t.picks?.[0] ?? [];
			if (a.length > n - r.length) throw Error(`最多选 ${n - r.length} 项`);
			for (let t of a) {
				let n = i.rowMetas[t];
				if (!n) throw Error("选项不在作者给的范围里");
				e._state[n.propIsActive] = !0;
			}
		} finally {
			i.cleanup?.();
		}
	}
}, ff = {
	read({ comp: e, opts: t }, n) {
		let r = e.constructor, i = e._ability.map((t, n) => {
			let i = Object.keys(pt("abilities")).filter((e) => t[e]).map((e) => u("{0} {1}", uf(e), _(`${t[e] > 0 ? "+" : ""}${t[e]}`))), a = [];
			if (t.choose?.from) a.push({
				title: u("选 {0} 项，各 +{1}", _(String(t.choose.count || 1)), _(String(t.choose.amount || 1))),
				count: t.choose.count || 1,
				options: t.choose.from.map((e) => ({ label: uf(e) }))
			});
			else if (t.choose?.weighted) {
				let e = r._getSortedWeightedFrom(t);
				for (let n of r._getSortedWeights(t)) a.push({
					title: u("+{0}", _(String(n))),
					count: 1,
					options: e.map((e) => ({ label: uf(e) }))
				});
			}
			return {
				label: i.length ? D(i, "，") : e._ability.length > 1 ? u("方案 {0}", _(String(n + 1))) : null,
				groups: a
			};
		});
		return {
			kind: n,
			title: A(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: i,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let n = t.set ?? 0, r = e._ability[n];
		if (!r) throw Error("方案不在作者给的范围里");
		if (e._state.ixSet = n, e.render(j.veE(document.createElement("div"))), r.choose?.from) {
			let n = e._lastMeta?.rowMetas ?? [];
			for (let r of t.picks?.[0] ?? []) {
				if (!n[r]) throw Error("选项不在作者给的范围里");
				e._state[n[r].propIsActive] = !0;
			}
		} else if (r.choose?.weighted) for (let [n, r] of (t.picks ?? []).entries()) for (let t of r) e._state[e._getWeightedProps(t, n).propWeightAbility] = !0;
		return e.pGetFormData();
	}
}, pf = {
	read({ comp: e }, t) {
		let n = e._comp, r = [
			"str",
			"dex",
			"con",
			"int",
			"wis",
			"cha"
		].map((e) => ({
			key: e,
			label: uf(e),
			value: Number(n._state[e] ?? 0)
		}));
		return {
			kind: t,
			title: A("Ability Score Improvement"),
			note: null,
			form: {
				type: "asi",
				abilities: r,
				points: 2,
				max: 20
			},
			skippable: !0
		};
	},
	skip: () => null,
	async write({ comp: e }, t) {
		let n = e._comp;
		if (t.featEntry) return n._state.mode = "feat", n._state.feat = t.featEntry, n.getFeat();
		let r = t.bonus ?? {};
		if (Object.values(r).reduce((e, t) => e + Number(t || 0), 0) !== 2) throw Error("属性提升要正好加 2 点");
		n._state.mode = "ability";
		for (let e of [
			"str",
			"dex",
			"con",
			"int",
			"wis",
			"cha"
		]) {
			let t = Number(r[e] || 0);
			if (t < 0 || n._state[e] + t > 20) throw Error("单项属性不能超过 20");
			n._state[`${e}Bonus`] = t;
		}
		let i = n._getActorUpdate();
		return i && await n._actor.update(i), n.getFeat();
	}
}, mf = (e) => i(String(e.name), {
	propDroppable: "spell",
	source: e.source,
	hash: rf.UrlUtil.URL_TO_HASH_BUILDER[rf.UrlUtil.PG_SPELLS](e)
}, !0);
function hf(e) {
	let t = [];
	return e._spellDatas.forEach((n, r) => {
		n.level === 0 && (e.isAvailableClassSpell_(n) || e.isAvailableSubclassSpell_(n) || e.isAvailableExpandedSpell_(n)) && (e.isAlwaysKnownSpell_?.(n) || e.getExistingSpellMeta_?.(n) || t.push(r));
	}), t.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
function gf(e, t) {
	let n = [];
	return e._spellDatas.forEach((r, i) => {
		r.level === t && (e.isAvailableClassSpell_(r) || e.isAvailableSubclassSpell_(r) || e.isAvailableExpandedSpell_(r)) && (e.isAlwaysKnownSpell_?.(r) || e.isAlwaysPreparedSpell_?.(r) || e.getExistingSpellMeta_?.(r) || n.push(i));
	}), n.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
var _f = (e) => e.__knownSpellsLeft.map((e, t) => [t + 1, e]).filter(([, e]) => e > 0), vf = {
	read({ comp: e, opts: t }, n) {
		if (e.__knownSpellsLeft) {
			let r = _f(e).map(([t, n]) => ({
				title: u("{0} 环", _(String(t))),
				count: n,
				options: gf(e, t).map((t) => ({ label: mf(e._spellDatas[t]) }))
			}));
			return {
				kind: n,
				title: u("选择已学法术"),
				note: null,
				form: {
					type: "choose",
					sets: [{
						label: null,
						groups: r
					}],
					set: 0
				},
				skippable: !t?.isUnskippable
			};
		}
		let r = hf(e), i = Number(e._state.maxLearnedCantrips ?? 0) - Number(e._state.cntLearnedCantrips ?? 0);
		return {
			kind: n,
			title: A(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: Math.max(0, i),
						options: r.map((t) => ({ label: mf(e._spellDatas[t]) }))
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		if (e.__knownSpellsLeft) return _f(e).forEach(([n], r) => {
			let i = gf(e, n), a = e._compsLevel[n];
			for (let e of t.picks?.[r] ?? []) {
				let t = i[e];
				if (t == null) throw Error("已学法术不在作者给的候选里");
				a._state[a.constructor._getProps(t).ixLearned] = !0;
			}
		}), e.pGetFormData();
		let n = hf(e), r = e._compsLevel[0], i = t.picks?.[0] ?? [];
		for (let e of i) {
			let t = n[e];
			if (t == null) throw Error("戏法不在作者给的候选里");
			r._state[r.constructor._getProps(t).ixLearned] = !0;
		}
		return e.cntLearnedCantrips = Number(e.cntLearnedCantrips ?? 0) + i.length, e.pGetFormData();
	}
};
// src/rules/kernel/frame/author-ask-equipment.ts
async function yf(e) {
	let t = await vn(e);
	return t ? "unsupported" in t ? {
		kind: "special",
		quantity: 1,
		text: _(String(t.unsupported))
	} : {
		kind: t.kind,
		quantity: t.quantity,
		...t.name ? { name: t.displayName ?? t.name } : {},
		...t.text ? { text: t.text } : {},
		...t.cp ? { cp: t.cp } : {},
		...t.candidates ? {
			candidates: t.candidates.map((e) => ({
				uid: e.uid,
				name: e.name
			})),
			typeNames: t.typeNames ?? []
		} : {}
	} : {
		kind: "special",
		quantity: 1,
		text: _(JSON.stringify(e).slice(0, 80))
	};
}
var bf = {
	async read({ comp: e }, t) {
		let n = e._compCurrency.startingEquipment?.defaultData ?? [], r = [];
		for (let e of n) {
			let t = [];
			for (let [, n] of Object.entries(e)) t.push({ entries: await Promise.all(n.map(yf)) });
			r.push({ choices: t });
		}
		let i = e._compGold?.isAvailable ? e._compCurrency.rollableExpressionGold ?? null : null;
		return {
			kind: t,
			title: A(e._compCurrency.rollableExpressionGold ? "Starting Equipment" : "Equipment"),
			note: null,
			form: {
				type: "equipment",
				groups: r,
				gold: i
			},
			skippable: !0
		};
	},
	async write({ comp: e }, t) {
		let n = e._compDefault;
		if (t.gold != null) e._compCurrency.cpRolled = Math.round(Number(t.gold) * 100);
		else if (!t.default) {
			(e._compCurrency.startingEquipment?.defaultData ?? []).forEach((e, r) => {
				let i = Object.keys(e).length, a = t.choice?.[r] ?? (i === 1 ? 0 : null);
				if (a == null || a < 0 || a >= i) throw Error(`第 ${r + 1} 组还没选`);
				n._state[`std__choice__${r}`] = a;
			});
			for (let [e, r] of Object.entries(t.slots ?? {})) {
				let [t, i, a] = e.split(".").map(Number);
				n._state[`std__equi__${t}__${i}__${a}`] = r;
			}
		}
		let r = [e._compDefault, e._compGold].filter((e) => e?.isAvailable), i = await Promise.all(r.map((e) => e.pGetFormData()));
		if (i.find((e) => !e.isFormComplete)) throw Error("起始装备还有没选的");
		let a = await e._compCurrency.pGetFormData();
		return {
			isFormComplete: !0,
			data: {
				equipmentItemEntries: i.flatMap((e) => e.data?.equipmentItemEntries ?? []),
				currency: a?.data?.currency
			}
		};
	}
}, xf = globalThis, Sf = () => j.veE(document.createElement("div"));
function Cf(e) {
	return e.type === "choose" ? e.sets.length > 1 || e.sets.some((e) => e.groups.some((e) => e.count > 0 && e.options.length > 0)) : e.type !== "enum" || e.options.length > 1;
}
var wf = (e) => !!e._isChooseOptionsFeatures?.() && !!e._optionsSet?.[0]?.optionsMeta, Tf = /* @__PURE__ */ new WeakSet();
async function Ef(e, t = !1) {
	(!Tf.has(e) || t) && (Tf.add(e), await e.pRender(Sf()));
}
function Df(e) {
	async function t(t) {
		let n = [];
		for (let r of t._subCompManagers ?? []) for (let t of r._subComps ?? []) {
			if (!t) continue;
			let r = t.constructor?.name ?? "?", i = await (e()[r] ?? e()["*"]).read({
				comp: t,
				opts: {}
			}, r);
			Cf(i.form) && n.push({
				sub: t,
				kind: r,
				part: i
			});
		}
		return n;
	}
	let n = {
		read: async ({ comp: e }, n) => {
			await Ef(e);
			let r = await t(e), i = e._getSelectedLoadeds?.()?.[0] ?? e._optionsSet?.[0];
			return {
				kind: n,
				title: i ? lf(i) : A(e.modalTitle),
				note: null,
				form: {
					type: "parts",
					parts: r.map((e) => e.part)
				},
				skippable: !1
			};
		},
		write: async ({ comp: n }, r) => {
			await Ef(n);
			let i = await t(n);
			for (let [t, { sub: n, kind: a }] of i.entries()) await (e()[a] ?? e()["*"]).write({
				comp: n,
				opts: {}
			}, r.parts?.[t] ?? { default: !0 });
			return n.pGetFormData();
		}
	}, r = "Charactermancer_FeatureOptionsSelect.parts";
	return {
		Charactermancer_FeatureOptionsSelect: {
			auto: async ({ comp: e }) => wf(e) ? Wf : (await Ef(e), (await t(e)).length ? Wf : e.pGetFormData()),
			read: async (e, t) => wf(e.comp) ? df.read(e, t) : {
				...await n.read(e, r),
				kind: t
			},
			write: async (e, i) => {
				let { comp: a } = e;
				return wf(a) ? i.default ? a.pGetFormData() : (await df.select(a, i), await Ef(a, !0), (await t(a)).length ? new Uf(r, {
					comp: a,
					opts: {}
				}) : a.pGetFormData()) : n.write(e, i);
			}
		},
		[r]: n
	};
}
var Of = (e) => xf.DataUtil.proxy.unpackUid("spell", e, "spell");
function kf(e, t) {
	let n = [], r = e._getFlatSpellsInRange(t).filter((e) => !e.isExpanded), i = /* @__PURE__ */ new Map();
	for (let e of r.filter((e) => e.type !== "all" && e.filterExpression != null && !e.chooseFromGroup)) i.set(e.filterExpression, [...i.get(e.filterExpression) ?? [], e]);
	let a = [...i].map(([t, n]) => ({
		same: n,
		ents: e._modalFilterSpells.getEntitiesMatchingFilterExpression({ filterExpression: t }).slice().sort((e, t) => String(e.name).localeCompare(String(t.name)))
	})).sort((e, t) => Math.min(...e.ents.map((e) => Number(e.level))) - Math.min(...t.ents.map((e) => Number(e.level))));
	for (let { same: e, ents: t } of a) {
		let r = [...new Set(t.map((e) => Number(e.level)))], i = r.length === 1 ? r[0] === 0 ? u("戏法") : u("{0} 环法术", _(String(r[0]))) : u("法术");
		n.push({
			group: {
				title: u("{1}任选 {0} 条", _(String(e.length)), i),
				count: e.length,
				options: t.map((e) => ({ label: mf(e) }))
			},
			apply: (n, r) => r.forEach((r, i) => {
				let a = t[r];
				if (!a || !e[i]) throw Error("法术不在作者给的候选里");
				n._state[e[i].key] = xf.DataUtil.proxy.getUid("spell", a);
			})
		});
	}
	let o = /* @__PURE__ */ new Map();
	for (let e of r.filter((e) => e.chooseFromGroup)) o.set(e.chooseFromGroup, [...o.get(e.chooseFromGroup) ?? [], e]);
	for (let [e, t] of o) {
		let r = t[0].chooseFromCount ?? 1;
		n.push({
			group: {
				title: u("选 {0} 条法术", _(String(r))),
				count: r,
				options: t.map((e) => ({ label: mf(Of(e.uid)) }))
			},
			apply: (n, i) => {
				let { propBase: a } = n._getProps_chooseFrom({ groupUid: e }), o = j.ComponentUiUtil.getMetaWrpMultipleChoice(n, a, {
					values: t.map((e) => e.uid),
					count: r,
					fnDisplay: () => ""
				});
				for (let e of i) {
					let t = o.rowMetas[e];
					if (!t) throw Error("法术不在作者给的候选里");
					n._state[t.propIsActive] = !0;
				}
			}
		});
	}
	let s = e._additionalSpellsFlat[t]?.meta?.ability?.choose ?? [];
	return s.length && n.push({
		group: {
			title: A("Spellcasting Ability"),
			count: 1,
			options: s.map((e) => ({ label: uf(e) }))
		},
		apply: (e, t) => {
			if (t.length) {
				let n = s[t[0]];
				if (!n) throw Error("属性不在作者给的范围里");
				e._state.ability = n;
			}
		}
	}), n;
}
var Af = (e, t, n) => e > 1 ? typeof n == "string" && n ? d(n) : u("方案 {0}", _(String(t + 1))) : null, jf = (e) => {
	let t = A("Additional Spells") ?? _("Additional Spells"), n = typeof e?._sourceHintText == "string" ? e._sourceHintText.trim() : "";
	return n ? u("{0}（{1}）", t, d(n, O(n))) : t;
}, Mf = {
	read: ({ comp: e, opts: t }, n) => {
		let r = e._additionalSpellsFlat.map((t, n) => ({
			label: Af(e._additionalSpellsFlat.length, n, t?.meta?.name),
			groups: kf(e, n).map((e) => e.group)
		}));
		return {
			kind: n,
			title: jf(e),
			note: null,
			form: {
				type: "choose",
				sets: r,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	write: ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = t.set ?? 0;
		if (!e._additionalSpellsFlat[n]) throw Error("方案不在作者给的范围里");
		return e._state.ixSet = n, kf(e, n).forEach((n, r) => n.apply(e, t.picks?.[r] ?? [])), e.pGetFormData();
	}
}, Nf = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: A(e.modalTitle),
		note: null,
		skippable: !t?.isUnskippable,
		form: {
			type: "enum",
			options: e._sizes.map((e) => {
				let t = xf.Parser.sizeAbvToFull(e);
				return { label: A(t) ?? _(t) };
			}),
			selected: null
		}
	}),
	write: ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = e._sizes[Number(t.value)];
		if (!n) throw Error("体型不在作者给的范围里");
		return e._state.size = n, e.pGetFormData();
	}
}, Pf = (e) => i(String(e.name), {
	propDroppable: "feat",
	source: e.source,
	hash: xf.UrlUtil.URL_TO_HASH_BUILDER[xf.UrlUtil.PG_FEATS](e)
}, !0);
function Ff(e, t) {
	let n = e._available[t] ?? {}, r = [], i = (t, n, i, a) => {
		let o = new Set(e._modalFilterFeats.getEntitiesMatchingFilterExpression({ filterExpression: i }).map((e) => xf.UrlUtil.URL_TO_HASH_BUILDER[xf.UrlUtil.PG_FEATS](e))), s = e._featDatas.map((e, t) => o.has(e._hash) ? t : -1).filter((e) => e >= 0).sort((t, n) => String(e._featDatas[t].name).localeCompare(String(e._featDatas[n].name)));
		r.push({
			type: t,
			ixs: s,
			group: {
				title: a,
				count: n,
				options: s.map((t) => ({ label: Pf(e._featDatas[t]) }))
			}
		});
	};
	if (n.any && i("choose", n.any, "Category=", u("任选 {0} 个专长", _(String(n.any)))), n.anyFromCategory) {
		let e = n.anyFromCategory.count || 1;
		i("chooseCategory", e, `Category=${n.anyFromCategory.category.join(";")}`, u("选 {0} 个专长", _(String(e))));
	}
	return r;
}
var If = {
	read: ({ comp: e, opts: t }, n) => {
		let r = e._available.map((t, n) => {
			let r = (j.StatGenUtilAdditionalFeats?.getUidsStatic?.(t) ?? []).map((e) => Pf(xf.DataUtil.proxy.unpackUid("feat", e, "feat")));
			return {
				label: r.length ? u("固定：{0}", D(r, "、")) : Af(e._available.length, n),
				groups: Ff(e, n).map((e) => e.group)
			};
		});
		return {
			kind: n,
			title: A(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: r,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	write: ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = t.set ?? 0;
		if (!e._available[n]) throw Error("方案不在作者给的范围里");
		return e._state.ixSet = n, Ff(e, n).forEach(({ type: n, ixs: r, group: i }, a) => {
			let o = t.picks?.[a] ?? [];
			if (o.length > i.count) throw Error(`最多选 ${i.count} 个`);
			o.forEach((t, i) => {
				let a = r[t];
				if (a == null) throw Error("专长不在作者给的候选里");
				e._state[e._getProps({
					ix: i,
					featsAdditionType: n
				}).propIxFeat] = a;
			});
		}), e.pGetFormData();
	}
}, Lf = "Charactermancer_Background_Features.other", Rf = "Charactermancer_Background_Features.manual", zf = (e) => {
	let t = e.constructor;
	return [
		j.UtilsEntityBackground?.isCustomBackground?.(e._background) ? null : t._MODE_DEFAULT,
		t._MODE_OTHER_BACKGROUND,
		t._MODE_MANUAL
	].filter((e) => e != null);
}, Bf = (e) => i(String(e.name), {
	propDroppable: "background",
	source: e.source,
	hash: xf.UrlUtil.URL_TO_HASH_BUILDER[xf.UrlUtil.PG_BACKGROUNDS](e)
}, !0), Vf = (e) => (e._modalFilter?.allData ?? []).map((e, t) => t).filter((t) => e._modalFilter.allData[t] !== e._background && e.constructor.getFeatureEntries(e._modalFilter.allData[t]).length).sort((t, n) => String(e._modalFilter.allData[t].name).localeCompare(String(e._modalFilter.allData[n].name))), Hf = {
	Charactermancer_Background_Features: {
		read: ({ comp: e, opts: t }, n) => {
			let r = zf(e), i = r.indexOf(e._state.mode);
			return {
				kind: n,
				title: A(e.modalTitle),
				note: null,
				skippable: !t?.isUnskippable,
				form: {
					type: "enum",
					options: r.map((t) => ({ label: A(e.constructor._MODE_TO_FULL[t]) ?? _(String(t)) })),
					selected: i >= 0 ? i : null
				}
			};
		},
		write: ({ comp: e }, t) => {
			if (t.default) return e.getFormData();
			let n = zf(e)[Number(t.value)];
			if (n == null) throw Error("选项不在作者给的范围里");
			e._state.mode = n;
			let r = e.constructor;
			return n === r._MODE_OTHER_BACKGROUND ? new Uf(Lf, {
				comp: e,
				opts: {}
			}) : n === r._MODE_MANUAL ? new Uf(Rf, {
				comp: e,
				opts: {}
			}) : e.getFormData();
		}
	},
	[Lf]: {
		read: ({ comp: e }, t) => ({
			kind: t,
			title: A("Choose Background"),
			note: null,
			skippable: !1,
			form: {
				type: "choose",
				set: 0,
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: 1,
						options: Vf(e).map((t) => ({ label: Bf(e._modalFilter.allData[t]) }))
					}]
				}]
			}
		}),
		write: ({ comp: e }, t) => {
			let n = Vf(e)[t.picks?.[0]?.[0] ?? -1];
			if (n == null) throw Error("背景不在作者给的候选里");
			return e._state.ixBackgroundOther = n, e.getFormData();
		}
	},
	[Rf]: {
		read: (e, t) => ({
			kind: t,
			title: u("自定义特性"),
			note: null,
			skippable: !1,
			form: {
				type: "texts",
				groups: [{
					title: u("名称"),
					count: 1,
					custom: !0,
					options: []
				}, {
					title: u("内容"),
					count: 1,
					custom: !0,
					options: []
				}]
			}
		}),
		write: ({ comp: e }, t) => {
			let n = String(t.texts?.[0]?.[0] ?? "").trim(), r = String(t.texts?.[1]?.[0] ?? "").trim();
			if (!r) throw Error("自定义特性要写内容");
			let i = e._getDefaultState_manualEntryMeta();
			return i.data = {
				name: n,
				entries: [r]
			}, e._state.manualEntryMetas = [i], e.getFormData();
		}
	}
}, Uf = class {
	kind;
	subject;
	constructor(e, t) {
		this.kind = e, this.subject = t;
	}
}, Wf = Symbol("ask"), Gf = (e) => typeof e == "string" ? e.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "", Kf = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: A(e?.modalTitle ?? t?.title),
		note: A(Gf(t?.htmlDescription)),
		form: { type: "unknown" },
		skippable: !t?.isUnskippable,
		raw: e ? {
			state: Object.keys(e._state ?? e.__state ?? {}).slice(0, 60),
			props: Object.keys(e).slice(0, 40)
		} : { opts: Object.keys(t ?? {}) }
	}),
	write: ({ comp: e, opts: t }, n) => {
		if (!e && n.value !== void 0) return n.value;
		if (!n.default) throw Error("这种提问还没登记，只能照作者默认或跳过");
		return e ? e.pGetFormData() : t?.default ?? null;
	}
}, qf = globalThis, Jf = (e, t, n, r, i) => ({
	kind: e,
	title: t,
	note: A(Gf(i ?? r?.htmlDescription)),
	form: n,
	skippable: !!r?.isSkippable || (r && "isUnskippable" in r ? !r.isUnskippable : !1)
});
function Yf(e) {
	let t = document.createElement("div");
	return e.render(j.veE(t)), t;
}
var Xf = (e) => [...e.querySelectorAll("select")], Zf = {
	read: ({ comp: e, opts: t }, n) => {
		let r = Xf(Yf(e))[0];
		return r ? Jf(n, A(e.modalTitle), {
			type: "enum",
			options: [...r.options].map((e) => ({
				label: A(e.text) ?? _(e.text),
				disabled: e.disabled
			})),
			selected: r.selectedIndex
		}, t) : Kf.read({
			comp: e,
			opts: t
		}, n);
	},
	write: async ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = Xf(Yf(e))[0], r = Number(t.value);
		if (!n || !Number.isInteger(r) || r < 0 || r >= n.options.length) throw Error("选项不在作者给的范围里");
		return n.selectedIndex = r, n.dispatchEvent(new Event("change")), e.pGetFormData();
	}
}, Qf = (e) => {
	let t = e.subclassFeature || e.__prop === "subclassFeature" || e.subclassSource ? "subclassFeature" : "classFeature", n = t === "subclassFeature" ? e.subclassFeature : e.classFeature, r = typeof n == "string" ? qf.DataUtil?.class?.[t === "subclassFeature" ? "unpackUidSubclassFeature" : "unpackUidClassFeature"]?.(n) : null, a = {
		...r ?? {},
		...e,
		...r ? {
			className: r.className,
			classSource: r.classSource,
			level: r.level,
			source: e.source ?? r.source
		} : {}
	}, o = qf.UrlUtil?.URL_TO_HASH_BUILDER?.[t]?.(a), s = String(e.tableDisplayName || e.name || "");
	return o && a.source ? i(s, {
		propDroppable: t,
		source: a.source,
		hash: o,
		page: t
	}, !0) : A(s) ?? _(s);
}, $f = {
	"*": Kf,
	"InputUiUtil.pGetUserBoolean": {
		read: ({ opts: e }, t) => Jf(t, A(e.title), {
			type: "boolean",
			yes: A(e.textYes ?? "Yes"),
			no: A(e.textNo ?? "No")
		}, e),
		write: (e, t) => t.default ? !0 : !!t.value
	},
	"InputUiUtil.pGetUserEnum": {
		read: ({ opts: e }, t) => Jf(t, A(e.title), {
			type: "enum",
			options: (e.values ?? []).map((t) => {
				let n = e.fnDisplay ? e.fnDisplay(t) : t;
				return { label: typeof n == "string" ? A(n) ?? _(n) : _(String(n)) };
			}),
			selected: Number.isInteger(e.default) ? e.default : null
		}, e),
		write: ({ opts: e }, t) => {
			let n = t.default ? e.default ?? 0 : Number(t.value);
			if (!Number.isInteger(n) || n < 0 || n >= (e.values ?? []).length) throw Error("选项不在作者给的范围里");
			return e.isResolveItem ? e.values[n] : n;
		}
	},
	"InputUiUtil.pGetUserNumber": {
		read: ({ opts: e }, t) => Jf(t, A(e.title), {
			type: "number",
			min: e.min ?? null,
			max: e.max ?? null,
			value: e.default ?? null
		}, e),
		write: ({ opts: e }, t) => {
			let n = Number(t.default ? e.default : t.value);
			if (!Number.isFinite(n) || e.min != null && n < e.min || e.max != null && n > e.max) throw Error("数字不在作者给的范围里");
			return e.int ? Math.round(n) : n;
		}
	},
	"InputUiUtil.pGetUserString": {
		read: ({ opts: e }, t) => Jf(t, A(e.title), {
			type: "string",
			value: String(e.default ?? "")
		}, e),
		write: ({ opts: e }, t) => String(t.default ? e.default ?? "" : t.value ?? "")
	},
	Charactermancer_Class_HpIncreaseModeSelect: Zf,
	Charactermancer_OtherProficiencySelect: sf,
	Charactermancer_ExpertiseSelect: sf,
	Charactermancer_DamageResistanceSelect: sf,
	Charactermancer_DamageImmunitySelect: sf,
	Charactermancer_DamageVulnerabilitySelect: sf,
	Charactermancer_ConditionImmunitySelect: sf,
	Charactermancer_Background_Characteristics: cf,
	Charactermancer_AdditionalSpellsSelect: Mf,
	Charactermancer_Race_SizeSelect: Nf,
	Charactermancer_AdditionalFeatsSelect: If,
	Charactermancer_AbilityScoreSelect: ff,
	EquipmentApp: bf,
	Charactermancer_Spell_Modal: vf,
	ActorAbilityScoreIncrease: pf,
	Charactermancer_Class_ProficiencyImportModeSelect: Zf,
	Charactermancer_Class_LevelSelect: {
		read: ({ comp: e, opts: t }, n) => {
			let r = e._maxPreviousLevel || 0, i = e._featureArr.map((t, n) => ({
				label: u("{0} 级", _(String(n + 1))),
				note: t.length ? D(t.map(Qf), "、") : null,
				disabled: !e._isSubclass && n < r
			}));
			return Jf(n, A(e.modalTitle), {
				type: "levels",
				levels: i,
				radio: e._isRadio,
				from: r,
				subclass: !!e._isSubclass
			}, t);
		},
		write: ({ comp: e }, t) => {
			let n = e._maxPreviousLevel || 0, r = (Array.isArray(t.value) ? t.value : [t.value]).map(Number).filter((t) => Number.isInteger(t) && t >= 0 && t < e._featureArr.length);
			if (!r.length) throw Error("没有选等级");
			if (!e._isRadio) return {
				isFormComplete: !0,
				data: [...new Set(r)].sort((e, t) => e - t)
			};
			let i = Math.max(...r);
			if (i < n) throw Error("不能选已有的等级");
			return {
				isFormComplete: !0,
				data: Array.from({ length: i - n + 1 }, (e, t) => n + t)
			};
		}
	}
};
Object.assign($f, Df(() => $f), Hf);
// src/rules/kernel/frame/author-ask.ts
var ep = () => globalThis.VeCt?.SYM_UI_SKIP, tp = [
	"pGetUserBoolean",
	"pGetUserEnum",
	"pGetUserNumber",
	"pGetUserString",
	"pGetUserGenericButton"
], np = ["EquipmentApp", "ActorAbilityScoreIncrease"];
function rp(e, t) {
	let n = j;
	if (!n?.UtilApplications || !n?.InputUiUtil) throw Error("此版本 Plutonium 缺少提问入口（UtilApplications / InputUiUtil）");
	let r = 0, i = !1, a = null, o = [], s = null, c = (e) => {
		if (s) {
			let t = s;
			s = null, t(e);
		} else o.push(e);
	}, l = async (e, t, n) => n.skip ? e.skip ? e.skip() : ep() : e.write(t, n), u = async (e) => {
		let t = e;
		for (; t instanceof Uf;) t = await d(t.kind, t.subject);
		return t;
	}, d = async (t, n) => {
		if (i) return null;
		let o = $f[t] ?? $f["*"];
		if (o.auto) {
			let e = await o.auto(n);
			if (e !== Wf) return e;
		}
		let s = r++;
		if (e[s] !== void 0) return u(await l(o, n, e[s]));
		let d = {
			index: s,
			...await o.read(n, t)
		};
		return new Promise((e) => {
			a = {
				adapter: o,
				subject: n,
				resolve: e
			}, c({ question: d });
		});
	}, f = n.UtilApplications, p = n.InputUiUtil, m = f.pGetImportCompApplicationFormData, h = Object.fromEntries(tp.map((e) => [e, p[e]]));
	f.pGetImportCompApplicationFormData = (e) => d(e?.comp?.constructor?.name ?? "?", {
		comp: e.comp,
		opts: e
	});
	for (let e of tp) p[e] = (t = {}) => d(`InputUiUtil.${e}`, { opts: t });
	let g = np.map((e) => ({
		name: e,
		proto: n[e]?.prototype
	})).filter((e) => e.proto), _ = g.map(({ proto: e }) => ({
		render: Object.getOwnPropertyDescriptor(e, "render"),
		wait: e.pWaitForUserInput
	}));
	for (let { name: e, proto: t } of g) t.render = async function() {
		return this;
	}, t.pWaitForUserInput = async function() {
		return "_cntModesAvailable" in this && !this._cntModesAvailable ? ep() : (typeof this.pInit == "function" && await this.pInit(), d(e, {
			comp: this,
			opts: {}
		}));
	};
	let v = n.Config, y = [["isGmForceSelectAllowedSources", !0], ["isGmUseBlocklist", !1]], b = y.map(([e]) => v?.get?.("dataSources", e));
	for (let [e, t] of y) v?.setTemp?.("dataSources", e, t, { isSkipPermissionCheck: !0 });
	let x = () => {
		y.forEach(([e], t) => v?.setTemp?.("dataSources", e, b[t], { isSkipPermissionCheck: !0 })), f.pGetImportCompApplicationFormData = m;
		for (let e of tp) p[e] = h[e];
		g.forEach(({ proto: e }, t) => {
			_[t].render ? Object.defineProperty(e, "render", _[t].render) : delete e.render, e.pWaitForUserInput = _[t].wait;
		});
	};
	return t().then((e) => {
		x(), c({
			done: !0,
			value: e
		});
	}, (e) => {
		x(), c({ error: e });
	}), {
		next: () => o.length ? Promise.resolve(o.shift()) : new Promise((e) => {
			s = e;
		}),
		async answer(e) {
			let t = a;
			if (!t) throw Error("作者现在没有在等回答");
			let n = await l(t.adapter, t.subject, e);
			a = null, t.resolve(n instanceof Uf ? u(n) : n);
		},
		abort() {
			i = !0;
			let e = a;
			a = null, e?.resolve(null);
		}
	};
}
// src/rules/kernel/frame/multiclass-gate.ts
var ip = globalThis;
function ap(e, t) {
	let n = (e) => Object.entries(e ?? {}).filter(([e, n]) => t.includes(e) && typeof n == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	}));
	if (!e || typeof e != "object") return [];
	if (Array.isArray(e.or) && e.or.length) return e.or.map(n).filter((e) => e.length);
	let r = n(e);
	return r.length ? [r] : [];
}
function op(e, t) {
	let n = e.map((e) => e.map(({ key: e, min: n }) => ({
		key: e,
		min: n,
		have: t[e] ?? 0
	})));
	return {
		ok: !n.length || n.some((e) => e.every((e) => e.have >= e.min)),
		groups: n
	};
}
async function sp(e, t) {
	try {
		return ap((await qa({
			name: e.name,
			source: e.flags?.plutonium?.source ?? e.system?.source?.book
		}))?.multiclassing?.requirements, t);
	} catch {
		return ap(e.system?.multiclassing?.requirements, t);
	}
}
async function cp(e, t) {
	let n = Object.keys(ip.CONFIG?.DND5E?.abilities ?? {}), r = Object.fromEntries(n.map((t) => [t, Number(e.system?.abilities?.[t]?.value ?? 0)])), i = e.items.filter((e) => e.type === "class"), a = await Promise.all(i.map(async (e) => ({
		item: e,
		groups: await sp(e, n)
	}))), o = [];
	for (let e of t) try {
		let t = await qa(e.entry), i = [], s = op(ap(t?.multiclassing?.requirements, n), r);
		s.ok || i.push({
			who: "new",
			groups: s.groups
		});
		for (let e of a) {
			let t = op(e.groups, r);
			t.ok || i.push({
				who: String(e.item.id),
				groups: t.groups
			});
		}
		o.push({
			ok: i.length === 0,
			lacks: i
		});
	} catch {
		o.push(null);
	}
	return o;
}
// src/rules/kernel/frame/import-summary.ts
var lp = globalThis, up = (e) => ({
	$t: "data",
	text: String(e)
}), dp = (e, ...t) => ({
	$t: "plugin",
	text: e,
	args: t
}), fp = (e) => [...e instanceof Set || Array.isArray(e) ? e : []].map(String);
function pp(e) {
	let t = e.system ?? {}, n = (t) => {
		let n = lp.dnd5e?.documents?.Trait?.actorKeyPath?.(t);
		if (!n) return [];
		let r = mp(e, n);
		return t === "skills" || t === "tool" ? Object.entries(r ?? {}).filter(([, e]) => Number(e?.value ?? e?.proficient ?? 0) > 0).map(([e]) => e) : fp(r?.value);
	};
	return {
		abilities: Object.fromEntries(Object.entries(t.abilities ?? {}).map(([e, t]) => [e, Number(t?.value ?? 0)])),
		hpMax: Number(t.attributes?.hp?.max ?? 0),
		traits: Object.fromEntries([
			"skills",
			"tool",
			"languages",
			"armor",
			"weapon"
		].map((e) => [e, n(e)])),
		currency: Object.fromEntries(Object.entries(t.currency ?? {}).map(([e, t]) => [e, Number(t ?? 0)]))
	};
}
var mp = (e, t) => lp.foundry?.utils?.getProperty?.(e, t) ?? t.split(".").reduce((e, t) => e?.[t], e);
async function hp(e, t) {
	let n = pp(t), r = [], a = pt("abilities"), o = Object.keys(n.abilities).filter((t) => n.abilities[t] !== e.abilities[t]);
	o.length && r.push({
		title: dp("属性值"),
		text: D(o.map((t) => dp("{0} {1} → {2}", O(a[t] ?? t), up(e.abilities[t] ?? 0), up(n.abilities[t]))), "、")
	}), n.hpMax !== e.hpMax && r.push({
		title: dp("生命上限"),
		text: dp("{0} → {1}", up(e.hpMax), up(n.hpMax))
	});
	let s = lp.dnd5e?.documents?.Trait;
	for (let t of Object.keys(n.traits)) {
		let a = n.traits[t].filter((n) => !e.traits[t]?.includes(n));
		if (!a.length) continue;
		let o = lp.CONFIG?.DND5E?.traits?.[t]?.labels?.title, c = [
			"weapon",
			"armor",
			"tool"
		].includes(t) ? await Yr() : null;
		r.push({
			title: o ? O(lp.game.i18n.localize(o), o) : up(t),
			text: D(a.map((e) => {
				let n = String(s?.keyLabel?.(e, { trait: t }) ?? e), r = c?.get(e);
				return r ? i(n, r, !0) : Ds(n) ?? up(n);
			}), "、")
		});
	}
	let c = pt("currencies"), l = Object.keys(n.currency).filter((t) => n.currency[t] !== (e.currency[t] ?? 0));
	return l.length && r.push({
		title: dp("钱币"),
		text: D(l.map((t) => dp("{0} {1}", O(c[t] ?? t), up(`${n.currency[t] - (e.currency[t] ?? 0) > 0 ? "+" : ""}${n.currency[t] - (e.currency[t] ?? 0)}`))), "、")
	}), r;
}
// src/rules/kernel/frame/commands-import.ts
var gp = globalThis, _p = null;
function vp(e, t) {
	async function n(e) {
		if ("question" in e) return {
			kernelStatus: "pending",
			pending: { question: e.question },
			question: e.question
		};
		let { actorId: n, entry: r, before: i, grant: a, snap: o, original: s, origin: c, prop: l, spellSourceItem: u } = _p;
		if (_p = null, "error" in e) throw e.error;
		let d = t(n);
		(l === "class" || l === "subclass") && hi(d, c, "这次职业导入"), s && d.items.get(s) && String(d.system?.details?.originalClass ?? "") !== s && await d.update({ "system.details.originalClass": s });
		let f = e.value;
		if (a && typeof f?.status == "symbol" && f.status.description === "taskExitComplete") {
			let e = d.items.filter((e) => !i.has(e.id)), t = a.subclass ? e.find((e) => e.type === "subclass")?.system?.identifier ?? void 0 : void 0;
			await fr(d, a.cls, a.levels, e.map((e) => e.id), t);
		}
		let p = /* @__PURE__ */ new Map();
		for (let e of gi([...d.items], i, u)) p.set(e._id, { ...e });
		if (l === "spell") for (let e of _i([...d.items], i)) p.set(e._id, {
			...p.get(e._id) ?? { _id: e._id },
			...e
		});
		p.size && await d.updateEmbeddedDocuments("Item", [...p.values()]);
		let m = () => d.items.filter((e) => !i.has(e.id)), h = m().flatMap((e) => {
			let t = e.flags?.plutonium, n = t && !t.propDroppable && typeof t.page == "string" && t.page.endsWith(".html") ? gp.UrlUtil?.PAGE_TO_PROPS?.[t.page]?.[0] : null;
			return n ? [{
				_id: e.id,
				"flags.plutonium.propDroppable": n
			}] : [];
		});
		h.length && await d.updateEmbeddedDocuments("Item", h);
		let g = m().map((e) => ({
			_id: e.id,
			name: e.name,
			label: L(e, [r]).name,
			type: e.type,
			typeLabel: k(String(gp.CONFIG.Item.typeLabels?.[e.type] ?? "")),
			flags: { plutonium: e.flags?.plutonium ?? null }
		}));
		return {
			exit: typeof f?.status == "symbol" ? f.status.description ?? null : null,
			added: g,
			facts: await hp(o, d)
		};
	}
	return {
		importPlan: (n, r) => e([], async () => $a(t(n), r)),
		multiclassGate: (n, r) => e([], async () => cp(t(n), r)),
		pickKinds: (t) => e([], async () => {
			let e = j?.UtilsFoundryItem?.getFoundryItemType;
			return t.map(({ entry: t }) => typeof e == "function" && t && typeof t == "object" && String(e.call(j.UtilsFoundryItem, t) ?? "") || null);
		}),
		importBegin: (r, i, a = [], o, s) => e([], async () => {
			if (_p) throw Error("上一次导入还没结束");
			let e = t(r), c = mi(e);
			if (o) {
				let t = e.items.get(o), n = t?.type, r = String(t?.system?.classIdentifier ?? ""), i = String(t?.system?.identifier ?? ""), a = String(t?.system?.identifier ?? ""), s = await Si(e, o);
				if (s) return {
					kernelStatus: "pending",
					reason: "remove-step-not-complete",
					step: s
				};
				n === "subclass" && r ? await pr(e, r, 0, !1, Infinity, i) : n === "class" && a && await pr(e, a, 0);
			}
			let l = gp.game.modules.get("plutonium")?.api, u = await l?.importer?.pGetImporter({ prop: i.prop });
			if (!u) throw Error(`作者没有「${i.prop}」的导入器`);
			let d = new Set(e.items.map((e) => e.id)), f = pp(e), p = s && (i.prop === "class" || i.prop === "subclass") ? await eo(e, i, s, u, l.importer.ImportOpts) : null, m = structuredClone(i.entry);
			m && typeof m == "object" && !Array.isArray(m.entries) && (m.entries = []);
			let h = rp(a, p ?? (() => u.pImportEntry(m, new l.importer.ImportOpts({ actor: e })))), g = s?.levels, _ = i.prop === "class" ? i.entry?.name : i.prop === "subclass" ? i.entry?.className : null, v = i.prop === "spell" && s?.spellSourceItem ? s.spellSourceItem : void 0;
			return _p = {
				run: h,
				actorId: r,
				prop: i.prop,
				origin: c,
				original: String(e.system?.details?.originalClass ?? ""),
				entry: i.entry,
				before: d,
				snap: f,
				...g?.length && _ ? { grant: {
					cls: ur(String(_)),
					levels: g,
					subclass: i.prop === "subclass"
				} } : {},
				...v ? { spellSourceItem: v } : {}
			}, n(await h.next());
		}, [r]),
		importAnswer: (t) => e([], async () => {
			if (!_p) throw Error("没有进行中的导入");
			return await _p.run.answer(t), n(await _p.run.next());
		}),
		importAbort: () => e([], async () => {
			if (!_p) return { actorId: null };
			let { run: e, actorId: t } = _p;
			e.abort();
			for (let t = await e.next(); "question" in t; t = await e.next()) e.abort();
			return _p = null, { actorId: t };
		})
	};
}
// src/rules/kernel/frame/commands-ai.ts
var yp = globalThis, bp = "modules/gg-sheet-export/scripts/", xp = null;
function Sp() {
	return xp ??= Promise.all([import(
		/* @vite-ignore */
		new URL(`${bp}extract.mjs`, location.href).href
), import(
		/* @vite-ignore */
		new URL(`${bp}markdown.mjs`, location.href).href
)]).then(([e, t]) => ({
		extractActorData: e.extractActorData,
		actorToMarkdown: t.actorToMarkdown
	})), xp;
}
var J = (e) => yp.game.i18n.has(e) ? yp.game.i18n.localize(e) : "", Cp = (e, t) => `- **${e}:** ${t}`;
function wp(e, t) {
	let n = [];
	if (e.type === "character") {
		let r = e.system?.details?.xp;
		r && Number.isFinite(Number(r.value)) && n.push(Cp(J("DND5E.ExperiencePoints.Label"), r.max ? `${r.value}/${r.max}` : r.value)), t.hitDice && n.push(Cp(J("DND5E.HitDice"), t.hitDice)), n.push(Cp(J("DND5E.DeathSave"), `${J("DND5E.DeathSaveSuccesses")} ${t.deathSaves.success} · ${J("DND5E.DeathSaveFailures")} ${t.deathSaves.failure}`)), n.push(Cp(J("DND5E.Inspiration"), t.inspiration ? "●" : "○"));
	}
	return n;
}
var Tp = [
	["appearance", "DND5E.Appearance"],
	["trait", "DND5E.PersonalityTraits"],
	["ideal", "DND5E.Ideals"],
	["bond", "DND5E.Bonds"],
	["flaw", "DND5E.Flaws"]
];
function Ep(e) {
	let t = e.system?.details ?? {};
	return Tp.flatMap(([e, n]) => {
		let r = typeof t[e] == "string" ? t[e].trim() : "";
		return r ? [
			`### ${J(n)}`,
			r,
			""
		] : [];
	});
}
function Dp(e, t) {
	let n = new Map(t.map((e) => [J(e), e]).filter(([e]) => e)), r = e.replace(/\n---\n\*[^\n]*\*\s*$/, "\n").split(/^## /m), i = [], a = [];
	for (let e of r.slice(1)) {
		let r = e.slice(0, e.indexOf("\n") < 0 ? e.length : e.indexOf("\n")).trim(), o = n.get(r), s = `## ${e}`.trim(), c = o ? i.find((e) => e.key === o) : null;
		c ? c.text += `\n\n${s}` : o ? i.push({
			key: o,
			text: s
		}) : (a.push(r), i.length ? i[i.length - 1].text += `\n\n${s}` : i.push({
			key: t[0],
			text: s
		}));
	}
	return {
		head: r[0].trim(),
		sections: i,
		unknown: a
	};
}
function Op(e, t) {
	return {
		aiNames: (n, r = []) => e([], async () => {
			let e = t(n), i = bo([...e.allApplicableEffects()]);
			return {
				items: [...e.items].map((e) => ({
					id: e.id,
					name: L(e, r).name
				})),
				conditions: i.filter(({ kind: e }) => e !== "effect").map(({ effect: e }) => go(e)),
				effects: i.filter(({ kind: e }) => e === "effect").map(({ effect: e }) => go(e))
			};
		}),
		aiSheet: (n, r, i, a) => e([], async () => {
			let { keys: e, head: o, bio: s } = i, c = a, l = t(n), u = [...l.items].map((e) => ({
				...e.toObject(),
				name: r[e.id] ?? e.name
			})), d = l.clone({ items: u }, { keepId: !0 }), { extractActorData: f, actorToMarkdown: p } = await Sp(), m = await f(d), { head: h, sections: g, unknown: _ } = Dp(p(m), e), v = wp(d, m), y = g.find((e) => e.key === o);
			y && v.length && (y.text += `\n${v.join("\n")}`);
			let b = Ep(d);
			if (b.length) {
				let e = g.find((e) => e.key === s);
				e ? e.text += `\n\n${b.join("\n").trim()}` : g.push({
					key: s,
					text: `## ${J(s)}\n${b.join("\n").trim()}`
				});
			}
			let x = [
				...c.conditions.length ? [Cp(J("DND5E.Conditions"), c.conditions.join("、"))] : [],
				...c.effects.length ? [Cp(J("DOCUMENT.ActiveEffects"), c.effects.join("、"))] : [],
				...Number(d.system?.attributes?.exhaustion) > 0 ? [Cp(J("DND5E.Exhaustion"), d.system.attributes.exhaustion)] : []
			];
			return x.length && g.push({
				key: i.status,
				text: x.join("\n")
			}), {
				name: l.name,
				head: h,
				sections: g,
				unknown: _
			};
		})
	};
}
// src/rules/kernel/frame/commands-map.ts
var Y = globalThis, kp = /(^|\/)puck$/;
function Ap() {
	return Y.CONFIG.Scene.documentClass;
}
async function jp(e) {
	let t = Y.foundry.applications.apps.FilePicker.implementation, n = {
		browse: t.browse,
		upload: t.upload,
		createDirectory: t.createDirectory
	}, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = (e) => String(e ?? "").replace(/^\/+|\/+$/g, "");
	t.browse = async (e, t) => {
		let n = a(t);
		if (e !== "data" || !kp.test(n)) throw Error("这个小窗没有文件服务器（只收作者图钉图片）");
		if (!i.has(n)) throw Error(`Directory ${n} does not exist`);
		return {
			target: n,
			dirs: [],
			files: [...r.keys()].filter((e) => e.startsWith(n + "/"))
		};
	}, t.createDirectory = async (e, t) => {
		let n = a(t);
		if (e !== "data") throw Error("只有 data");
		return i.add(n), { path: n };
	}, t.upload = async (e, t, n) => {
		let i = a(t);
		if (e !== "data" || !kp.test(i)) throw Error("这个小窗只收作者图钉图片");
		let o = `${i}/${n.name}`;
		return r.set(o, n), {
			status: "success",
			path: o
		};
	};
	try {
		return await e(r);
	} finally {
		Object.assign(t, n);
	}
}
function Mp() {
	return {
		mapCorpus: async (e) => {
			let t = j;
			if (!t?.ImporterMap) throw Error("这一版 Plutonium 没有对过指纹，接不了作者的地图导入");
			let n = [], r = structuredClone(e.head), i = /* @__PURE__ */ new Map(), a = {
				source: r.source,
				_contentMetadata: r,
				id: r.id,
				data: structuredClone(e.data),
				__prop: `${e.prop}Tuple`
			}, o = (t) => {
				if (Array.isArray(t)) {
					for (let e of t) o(e);
					return;
				}
				if (!t || typeof t != "object") return;
				let n = t, r = n.type === "image" && n.href?.path ? e.englishNames?.[n.href.path] : void 0, a = r ? Y.Renderer.stripTags(r) : void 0;
				a && (typeof n.title == "string" && i.set(a, Y.Renderer.stripTags(n.title)), n.mapName = a);
				for (let e of Object.values(n)) o(e);
			};
			o(a.data);
			let s = [], c = e.maps ? new Set(e.maps) : null, l = (e) => {
				if (Array.isArray(e)) {
					for (let t of e) l(t);
					return;
				}
				if (!e || typeof e != "object") return;
				let t = e;
				t.type !== "image" || t.imageType !== "map" && t.imageType !== "mapPlayer" || t.width > 0 && t.height > 0 || c && !c.has(w(t) ?? "") || s.push(t);
				for (let e of Object.values(t)) l(e);
			};
			l(a.data);
			let u = (e) => new Promise((t) => {
				let n = new Y.Image(), r = setTimeout(() => t(), 2e4);
				n.onload = () => {
					clearTimeout(r), e.width = n.naturalWidth, e.height = n.naturalHeight, t();
				}, n.onerror = () => {
					clearTimeout(r), t();
				};
				try {
					n.src = Y.Renderer.utils.getEntryMediaUrl(e, "href", "img");
				} catch {
					clearTimeout(r), t();
				}
			});
			for (let e = 0; e < s.length; e += 8) await Promise.all(s.slice(e, e + 8).map(u));
			let d = s.filter((e) => !(e.width > 0));
			d.length && n.push(`${d.length} 张图量不到尺寸：${d.slice(0, 3).map((e) => Y.Renderer.stripTags(String(e.title ?? e.href?.path ?? ""))).join("、")}${d.length > 3 ? " 等" : ""}`);
			let { _loading: f = {}, _loaded: p = {} } = Y.DataUtil ?? {};
			for (let e of Object.keys(f)) /plutonium-scenes/.test(e) && !p[e] && delete f[e];
			let m = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new Set(), g = Y.XMLHttpRequest.prototype, _ = g.open;
			g.open = function(e, t, ...n) {
				let r = String(t);
				if (/plutonium-scenes/.test(r)) {
					let e = r.split("?")[0].split("/").pop();
					this.addEventListener("loadend", () => {
						(this.status >= 200 && this.status < 300 ? h : m).add(e);
					}, { once: !0 });
				}
				return _.call(this, e, t, ...n);
			};
			let v = new t.ImportListAdventureBook._RunInfo(), y = {
				addLogLine: () => ({}),
				isCancelled: !1
			}, b = {
				scenes: new Set(Y.game.scenes.keys()),
				journal: new Set(Y.game.journal.keys()),
				folders: new Set(Y.game.folders.keys())
			};
			return jp(async (o) => {
				await t.NoteImageCreator.pBuildCache();
				try {
					let s = new (e.prop === "book" ? t.ImporterBook : t.ImporterAdventure)();
					await s.pInit(), await s.pImportJournalEntryData({
						tuple: a,
						runInfo: v,
						taskRunner: y
					});
					let { availableMaps: c } = new t.CorpusMapImageExtractorFvtt().getMutMapMeta({
						body: a,
						head: r,
						corpusType: e.prop
					}), l = e.maps ? new Set(e.maps) : null, u = Object.values(c).flatMap((e) => Object.values(e)).filter((e) => !l || l.has(w(e) ?? "")), d = [], f = [], p = new t.ImporterMap();
					await p.pInit();
					for (let a of u) {
						let o = new Set(Y.game.scenes.keys());
						try {
							await p.pImportEntry(a, new t.ImportOpts({ vetAreaIdToFoundryJournalMeta: v.vetAreaIdToFoundryJournalMeta }));
						} catch (e) {
							n.push(`作者导入「${a.name ?? a.id}」没成功：${e instanceof Error ? e.message : String(e)}`);
							continue;
						}
						let s = a.mapRegions ?? a._parentEntry?.mapRegions ?? [];
						for (let t of Y.game.scenes.contents.filter((e) => !o.has(e.id))) {
							let o = t.toObject(), c = o.notes ?? [], l = v.vetAreaIdToFoundryJournalMeta, u = c.length === s.length ? s : s.filter((e) => e.area && l[e.area]), p = c.length === s.length || a.imageType === "mapPlayer" ? [] : s.flatMap((e) => e.area && !l[e.area] ? [e.area] : []);
							p.length && f.push(`「${i.get(o.name) ?? o.name}」${p.length} 块（${p.slice(0, 5).join("、")}${p.length > 5 ? " 等" : ""}）`), c.length && c.length !== u.length && n.push(`「${o.name}」图钉 ${c.length} 个、区块 ${s.length} 个，个数对不上，图钉没有记下出处`), o.notes = c.map((t, n) => {
								let i = c.length === u.length ? u[n]?.area : void 0;
								if (!i) return t;
								let a = t.flags?.plutonium?.journalPageHeaderAnchor ?? "", { entryId: o, pageId: s, ...l } = t;
								return {
									...l,
									entryId: null,
									pageId: null,
									flags: {
										...t.flags ?? {},
										"trpg-assistant": {
											...t.flags?.["trpg-assistant"] ?? {},
											libRef: {
												prop: e.prop,
												corpus: r.id,
												source: r.source,
												area: i,
												anchor: a
											}
										}
									}
								};
							});
							let m = i.get(o.name);
							m && (o.name = m), d.push({
								map: {
									key: w(a),
									id: a.id ?? null,
									imageType: String(a.imageType),
									name: a.name ?? null,
									href: a.href ?? null,
									parent: a.mapParent ?? null,
									parentKey: w(a.mapParent)
								},
								scene: o
							});
						}
					}
					f.length && n.push(`有区块对不上正文（书里没有那一节，所以没有笔记）：${f.slice(0, 3).join("、")}${f.length > 3 ? ` 等 ${f.length} 张图` : ""}`);
					let g = await Promise.all([...o].map(async ([e, t]) => ({
						path: e,
						bytes: await t.arrayBuffer(),
						type: t.type
					}))), _ = new Set(u.map((e) => w(e))), b = Object.values(c.map ?? {}).flatMap((e) => {
						let t = w(e);
						return t ? [{
							key: t,
							name: i.get(e.name) ?? String(e.name ?? "")
						}] : [];
					});
					return {
						scenes: d,
						files: g,
						problems: n,
						names: b,
						...[...m].some((e) => !h.has(e)) ? { noWalls: d.filter((e) => !e.scene.walls?.length).map((e) => ({
							key: e.map.key ?? "",
							name: String(e.scene.name ?? "")
						})) } : {},
						missing: l ? [...l].filter((e) => !_.has(e)) : []
					};
				} finally {
					t.NoteImageCreator.flushCache(), g.open = _;
					let e = (e, t) => e.contents.filter((e) => !t.has(e.id)).map((e) => e.id), r = async (e, t) => {
						t.length && await e.deleteDocuments(t).catch((e) => n.push(`清理小窗临时文档没成功：${String(e)}`));
					};
					await r(Y.CONFIG.Scene.documentClass, e(Y.game.scenes, b.scenes)), await r(Y.CONFIG.JournalEntry.documentClass, e(Y.game.journal, b.journal)), await r(Y.CONFIG.Folder.documentClass, e(Y.game.folders, b.folders));
				}
			});
		},
		mapScene: async (e) => {
			let t = Ap(), n = Y.CONFIG.RegionBehavior?.dataModels, r = e.kind === "create" ? ce(structuredClone(e.data), (e) => !n || e in n) : null, i = new t(structuredClone(r?.data ?? e.data)), a = r ? [...r.losses, ...E(r.data, i.toObject())] : [];
			if (e.kind === "create" && (e.floors || e.lightCells)) {
				let n = i.toObject(), r = Number(n.grid?.distance) || 1, a = 4 * r;
				e.floors && (n.levels = n.levels.map((t, n) => e.floors[n] === void 0 ? t : {
					...t,
					elevation: {
						bottom: e.floors[n] * a,
						top: (e.floors[n] + 1) * a
					}
				})), e.lightCells && (n.lights = n.lights.map((t) => {
					let n = e.lightCells[t._id];
					return n === void 0 ? t : {
						...t,
						config: {
							...t.config,
							dim: n * r,
							bright: n * r / 2
						}
					};
				})), i = new t(n);
			}
			if (e.kind === "create") {
				let t = {
					...i.toObject(),
					...e.background ? { background: { src: e.background } } : {}
				};
				return await i._preCreate(t, {}, Y.game.user), te(i.toObject(), a);
			}
			if (e.kind === "addLevel") {
				let n = Y.foundry.documents.Level.defaultName({ parent: i }), r = i.toObject(), a = Math.max(0, ...r.levels.map((e) => Number(e.sort) || 0)), o = {
					_id: e.level._id,
					name: n,
					sort: a + 1,
					...e.level.src ? { background: { src: e.level.src } } : {}
				};
				return new t({
					...r,
					levels: [...r.levels, o]
				}).toObject();
			}
			return i.toObject();
		},
		mapMeasure: async (e) => {
			let { type: t, size: n, distance: r, units: i } = e.grid, a = Y.game.settings.get("core", "gridDiagonals"), o = new (t === 1 ? Y.foundry.grid.SquareGrid : Y.foundry.grid.HexagonalGrid)({
				size: n,
				distance: r,
				units: i,
				diagonals: a,
				...t >= 2 ? {
					columns: t >= 4,
					even: t === 3 || t === 5
				} : {}
			}).measurePath(e.waypoints);
			return {
				distance: o.distance,
				spaces: o.spaces,
				diagonals: o.diagonals
			};
		},
		mapFolder: async (e) => {
			let t = Y.CONFIG.Folder.documentClass;
			return new t({
				...structuredClone(e.data),
				type: e.type ?? "Scene"
			}).toObject();
		},
		mapJournal: async (e) => {
			let t = Y.CONFIG.JournalEntry.documentClass;
			return new t(structuredClone(e.data)).toObject();
		}
	};
}
// src/rules/kernel/frame/derived-sync.ts
var Np = globalThis;
function Pp(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) {
		let e = n.parentUuid ? /^Actor\.([^.]+)/.exec(n.parentUuid)?.[1] : void 0;
		e ? t.add(e) : n.type === "Actor" && n.action !== "delete" && typeof n.data?._id == "string" && t.add(n.data._id);
	}
	return [...t];
}
async function Fp(e) {
	let t = Np.dnd5e?.documents?.ActiveEffect5e?.ID?.BLOODIED;
	if (t) for (let n of Pp(e)) {
		let e = Np.game.actors.get(n), r = e?.system?.attributes?.hp;
		e?.updateBloodied && r?.effectiveMax && e.effects.get(t) && (r.pct === 100 || r.pct > r.bloodied) && await e.updateBloodied();
	}
}
// src/rules/kernel/frame/rest-rows.ts
var Ip = globalThis, Lp = "system.hd.spent", Rp = "system.attributes.hd.spent";
function zp(e) {
	let t = e.system.attributes.hd;
	return t ? e.system.isNPC ? t.max > 0 ? [{
		id: "body",
		die: `d${t.denomination}`,
		max: t.max,
		value: t.value
	}] : [] : Array.from(t.classes ?? [], (e) => ({
		id: e.id,
		die: e.system.hd.denomination,
		max: e.system.hd.max,
		value: e.system.hd.value
	})) : [];
}
function Bp(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e) => t.skip.includes(e), a = (e, t) => Ip.foundry.utils.getProperty(e, t);
	function o(e, o, s) {
		let c = {};
		for (let [l, u] of Object.entries(Ip.foundry.utils.flattenObject(o ?? {}))) {
			if (l === "_id") {
				c[l] = u;
				continue;
			}
			if (!s && l === "system.attributes.hp.value" && t.health !== "full") continue;
			let o = s ? `i:${s}:${l}` : l, d = a(e, l);
			if (typeof u != "number" || !Number.isFinite(u)) {
				i(o) || (c[l] = u);
				continue;
			}
			let f = /^system\.activities\.([^.]+)\.uses\.spent$/.exec(l)?.[1], p = /^system\.spells\.([^.]+)\.value$/.exec(l)?.[1], m = /^system\.resources\.([^.]+)\.(?:value|spent)$/.exec(l)?.[1], h = l === Lp || l === Rp, g = l === "system.uses.spent" || !!f, _ = h ? "dice" : g ? "uses" : p ? "slots" : m ? "resource" : l.startsWith("system.attributes.hp.") ? "health" : "status", v = h || g || l.endsWith(".spent") ? Number(a(e, l.replace(/\.spent$/, ".max"))) : p || m ? Number(a(e, l.replace(/\.value$/, ".max"))) : NaN, y = l.endsWith(".spent") && Number.isFinite(v), b = (e) => y ? v - e : e, x = b(Number(d ?? 0)), S = b(u), C = n.get(o), w = (p || m || g) && Number.isFinite(v), ee = t.targets[o], te = i(o) ? C?.before ?? x : w && Number.isFinite(ee) ? Math.max(0, Math.min(v, Math.trunc(ee))) : S;
			if ((C || x !== S) && n.set(o, {
				key: o,
				kind: _,
				path: l,
				itemId: s,
				activityId: f,
				before: C?.before ?? x,
				suggested: S,
				after: te,
				...w ? {
					min: 0,
					max: v
				} : {},
				...r.has(o) ? { period: r.get(o) } : {},
				...m ? { label: a(e, `system.resources.${m}.label`) || m } : {}
			}), !i(o)) {
				let e = y ? v - te : te;
				e !== d && (c[l] = e);
			}
		}
		return c;
	}
	function s(e, t, r) {
		let a = i(e);
		return n.set(e, {
			key: e,
			path: "",
			kind: "effect",
			effectId: t,
			itemId: r,
			before: 1,
			suggested: 0,
			after: +!!a,
			removed: !a
		}), !a;
	}
	function c(r) {
		let a = r.item ?? [], c = r.actor ?? {}, l = a.flatMap((e) => {
			let t = Ip.foundry.utils.flattenObject(e)[Lp];
			return typeof t == "number" ? [{
				id: e._id,
				spent: t
			}] : [];
		});
		typeof Ip.foundry.utils.flattenObject(c)[Rp] == "number" && l.push({
			id: "body",
			spent: Ip.foundry.utils.flattenObject(c)[Rp]
		});
		let u = new Map(zp(e).map((e) => [e.id, e.max - e.value])), d = l.reduce((e, t) => e + Math.max(0, (u.get(t.id) ?? 0) - t.spent), 0);
		if (t.returns && t.kind === "long") {
			let e = d;
			for (let [n, r] of u) {
				let i = Math.min(e, r, Math.max(0, Math.trunc(t.returns[n] ?? 0)));
				if (e -= i, n === "body") c[Rp] = r - i;
				else {
					let e = a.find((e) => e._id === n);
					e || (e = { _id: n }, a.push(e)), e.system?.hd && delete e.system.hd.spent, e[Lp] = r - i;
				}
			}
		}
		return {
			...r,
			actor: o(e, c),
			item: a.map((t) => o(e.items.get(t._id), t, t._id)).filter((e) => Object.keys(e).length > 1),
			delete: (r.delete ?? []).filter((e) => {
				let t = `delete:${e}`, r = i(t);
				return n.set(t, {
					key: t,
					path: "",
					itemId: e,
					kind: "uses",
					before: 1,
					suggested: 0,
					after: +!!r,
					removed: !r
				}), !r;
			}),
			operations: (r.operations ?? []).flatMap((t) => {
				if (t.documentName !== "ActiveEffect" || t.action !== "delete") return [t];
				let n = t.parent === e ? void 0 : t.parent.id, r = t.ids.filter((e) => s(`effect:${n ?? "actor"}:${e}`, e, n));
				return r.length ? [{
					...t,
					ids: r
				}] : [];
			})
		};
	}
	return {
		rows: n,
		reasons: r,
		select: c,
		skipped: i
	};
}
// src/rules/kernel/frame/commands-rest.ts
var Vp = globalThis, Hp = [
	"dawn",
	"dusk",
	"day"
], Up = (e, t = 0) => Number.isFinite(e) ? Number(e) : t, Wp = (e, t = 0) => Math.max(0, Math.trunc(Up(e, t))), Gp = (e) => e.system.attributes.hp, Kp = (e) => Vp.CONFIG.DND5E.restTypes[e], qp = (e) => Array.from(e.system.activities ?? []), Jp = () => Vp.CONFIG.DND5E.spellPreparationStates, Yp = /* @__PURE__ */ new Map([["arcane-recovery", {
	source: "wizard",
	ceiling: 5
}], ["natural-recovery", {
	source: "druid",
	ceiling: 5
}]]);
function Xp(e, t) {
	let n = Yp.get(t.system.identifier);
	if (!n) return null;
	let r = e.classes?.[n.source];
	if (!r) return null;
	let i = Wp(r.system.levels);
	return i ? {
		budget: Vp.dnd5e.utils.simplifyBonus("ceil(@level/2)", { level: i }),
		ceiling: n.ceiling
	} : null;
}
function Zp(e) {
	let t = [...e.items].filter((e) => ["class", "subclass"].includes(e.type) && Number(e.system.spellcasting?.preparation?.max) > 0), n = Jp();
	return t.flatMap((t) => {
		let r = t.type === "class" ? t.system.identifier : t.system.classIdentifier, i = [...e.items].filter((e) => e.type === "spell" && e.system.level > 0 && e.system.canPrepare && e.system.classIdentifier === r).map((e) => ({
			id: e.id,
			level: e.system.level,
			prepared: e.system.prepared === n.prepared.value,
			always: e.system.prepared === n.always.value
		}));
		if (!i.length) return [];
		let a = t.system.spellcasting.preparation;
		return [{
			id: t.id,
			max: a.max,
			prepared: a.value,
			spells: i
		}];
	});
}
function Qp(e, t) {
	let n = Kp(t).activationPeriods ?? [], r = Object.values(e.system.spells ?? {}).some((e) => e.type === "spell" && e.max > e.value);
	return [...e.items].filter((e) => !e.isHidden && !e.getFlag("dnd5e", "cachedFor")).flatMap((i) => {
		let a = t === "short" && r ? Xp(e, i) : null;
		return a && i.system.uses?.max && i.system.uses.value > 0 ? [{
			id: `${i.id}:slots`,
			itemId: i.id,
			activityId: "",
			manual: !1,
			description: "",
			...a
		}] : qp(i).filter((e) => n.includes(e.activation?.type) && e.canUse).map((e) => ({
			id: `${i.id}:${e.id}`,
			itemId: i.id,
			activityId: e.id,
			manual: !0,
			description: ""
		}));
	});
}
function $p(e, t) {
	for (let n of [e.system.uses, ...qp(e).map((e) => e.uses)]) if (n?.max) for (let e of n.recovery ?? []) Hp.includes(e.period) && (e.type === "loseAll" ? n.spent < n.max : n.spent > 0) && t.add(e.period);
}
function em(e) {
	let t = {}, n = {}, r = {};
	for (let t of e.effects ?? []) r[`actor:${t.id}`] = go(t);
	for (let i of e.items ?? []) {
		t[String(i.id)] = String(i.name ?? "");
		for (let e of qp(i)) n[`${i.id}:${e.id}`] = String(e.name ?? "");
		for (let e of i.effects ?? []) r[`${i.id}:${e.id}`] = go(e);
	}
	return {
		items: t,
		activities: n,
		effects: r,
		slots: To(e)
	};
}
function tm(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let t of e.items) t.isHidden || $p(t, n);
	let r = Kp(t);
	return {
		duration: r.duration[Vp.game.settings.get("dnd5e", "restVariant")] ?? r.duration.normal,
		pools: zp(e),
		periods: [...n],
		actions: Qp(e, t),
		casters: t === "long" ? Zp(e) : [],
		meta: em(e)
	};
}
async function nm(e, t) {
	if (t.kind !== "long" || !Object.keys(t.prepared).length) return;
	let n = Jp(), r = [], i = /* @__PURE__ */ new Set();
	for (let a of Zp(e)) {
		let e = a.spells.filter((e) => !e.always).filter((e) => Object.hasOwn(t.prepared, e.id));
		if (!e.length) continue;
		let o = e.reduce((e, n) => e + Number(t.prepared[n.id]) - Number(n.prepared), 0);
		if (a.prepared + o > a.max && o > 0) throw Error("准备的法术超过职业上限");
		for (let a of e) i.has(a.id) || r.push({
			_id: a.id,
			"system.prepared": (t.prepared[a.id] ? n.prepared : n.unprepared).value
		}), i.add(a.id);
	}
	if (i.size !== Object.keys(t.prepared).length) throw Error("有法术已无法准备，请重新选择");
	r.length && await e.updateEmbeddedDocuments("Item", r);
}
async function rm(e, t, n) {
	for (let [r, i] of Object.entries(t.actions)) {
		let t = n.find((e) => e.id === r && !e.manual);
		if (!t || t.budget === void 0 || t.ceiling === void 0) throw Error("这项休息动作现在无法自动结算");
		let a = e.items.get(t.itemId);
		if (!a?.system.uses.value) throw Error("这项休息动作的次数已用完");
		let o = {}, s = 0;
		for (let [n, r] of Object.entries(i)) {
			let i = e.system.spells[n];
			if (!i || i.type !== "spell" || i.level > t.ceiling || !Number.isInteger(r) || r < 0 || r > i.max - i.value) throw Error("恢复的法术位超出可选范围");
			r && (s += r * i.level, o[`system.spells.${n}.value`] = i.value + r);
		}
		if (s > t.budget) throw Error("恢复的环阶总和超出可用额度");
		s && (await e.update(o), await a.update({ "system.uses.spent": a.system.uses.spent + 1 }));
	}
}
async function im(e, t, n, r) {
	if (t.health === "dice") {
		let i = zp(e), a = [...i].sort((e, n) => (t.order?.indexOf(e.id) ?? 0) - (t.order?.indexOf(n.id) ?? 0)), o = Wp(t.diceLimit, i.reduce((e, t) => e + t.value, 0));
		for (let i of a) {
			let a = Math.min(i.value, Wp(t.spend?.[i.id], i.value));
			for (let s = 0; s < a && o > 0; s++, o--) {
				let a = Gp(e);
				if (a.value >= Math.min(a.effectiveMax, Wp(t.goal, a.effectiveMax))) return;
				let o = `health:${i.id}:${s}`, c = await n.group(o, () => sl(e, i.id === "body" ? null : i.id));
				r.dice.push({
					id: i.id,
					die: i.die,
					face: n.points[o]?.[0]?.value ?? 0,
					constitution: c.constitution,
					total: c.total,
					hp: c.after.hp - c.before.hp
				});
			}
		}
	} else if ([
		"formula",
		"fixed",
		"percent"
	].includes(t.health)) {
		let r = t.formula?.trim() ?? "";
		if (t.health === "formula" && (!r || r.length > 180)) throw Error("请填写有效的回血骰式");
		let i = Gp(e), a = t.health === "formula" ? (await n.group(`health:formula:${r}`, () => new Vp.CONFIG.Dice.BasicRoll(r, e.getRollData()).evaluate())).total : t.health === "percent" ? i.effectiveMax * Math.min(Wp(t.amount), 100) / 100 : t.amount;
		if (!Number.isFinite(a)) throw Error("回血骰式没有得到数值");
		Wp(a) && await e.applyDamage(-Wp(a));
	}
}
function am(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(e, t);
	return Object.defineProperty(e, t, {
		value: n(e[t]),
		configurable: !0,
		writable: !0
	}), () => {
		r ? Object.defineProperty(e, t, r) : delete e[t];
	};
}
async function om(e, t, n) {
	let r = Gp(e).value, i = Bp(e, t), a = {
		hp: {
			before: r,
			after: r,
			max: 0
		},
		dice: [],
		restored: 0,
		rows: [],
		rolls: n.points,
		changed: !1
	}, o = Qp(e, t.kind), s = Hp.filter((e) => t.periods.includes(e)), c = [am(e, "performBulkUpdate", (t) => (n, r) => t.call(e, r?.isRest ? i.select(n) : n, r))], l, u = Vp.Hooks.on("error", (e, t) => {
		e === "UsesField#recoverUses" && (l = t.message);
	});
	try {
		c.push(am(Vp.dnd5e.dataModels.shared.UsesField, "recoverUses", (t) => async function(r, a) {
			let o = this.item ?? this.parent;
			if (o?.actor !== e) return t.call(this, r, a);
			let c = new Map([...s.map((e) => [e, 1]), ...r]), l = [...c.keys()].find((e) => this.uses?.recovery?.some((t) => t.period === e));
			if (!l) return t.call(this, c, a);
			let u = this.item ? String(this.id) : null, d = u ? `system.activities.${u}.uses.spent` : "system.uses.spent";
			return i.reasons.set(`i:${o.id}:${d}`, l), n.group(`recovery:${o.id}:${u ?? "item"}:${l}`, () => t.call(this, c, a));
		}));
		let u = Gp(e).tempmax, d = Gp(e).temp;
		if (t.kind === "long" && t.health !== "full" && !i.skipped("system.attributes.hp.tempmax") && u && await e.update({ "system.attributes.hp.tempmax": 0 }), await im(e, t, n, a), t.kind === "short" && await rm(e, t, o), !await e.initiateRest({
			type: t.kind,
			dialog: !1,
			chat: !1,
			advanceTime: !1,
			advanceBastionTurn: !1,
			newDay: !1,
			autoHD: !1,
			...Number.isFinite(t.duration) ? { duration: t.duration } : {},
			...i.skipped("system.attributes.hp.tempmax") ? { recoverTempMax: !1 } : {},
			...i.skipped("system.attributes.hp.temp") ? { recoverTemp: !1 } : {}
		})) throw Error("规则引擎未能完成休息");
		if (l) throw Error(`无法结算物品恢复公式：${l}`);
		t.kind === "long" && await nm(e, t);
		let f = Gp(e), p = Math.max(0, f.effectiveMax);
		f.value > p && await e.update({ "system.attributes.hp.value": p });
		let m = "system.attributes.hp.tempmax";
		t.kind === "long" && u && !i.rows.has(m) && i.rows.set(m, {
			key: m,
			path: m,
			kind: "health",
			before: u,
			suggested: 0,
			after: f.tempmax
		});
		let h = "system.attributes.hp.temp";
		return t.kind === "long" && d && !i.rows.has(h) && i.rows.set(h, {
			key: h,
			path: h,
			kind: "health",
			before: d,
			suggested: 0,
			after: f.temp
		}), a.rows = [...i.rows.values()].filter((e) => e.path !== "system.attributes.hp.value"), a.restored = a.rows.filter((e) => e.kind === "dice").reduce((e, t) => e + Math.max(0, t.after - t.before), 0), a.hp = {
			before: r,
			after: Gp(e).value,
			max: p
		}, a;
	} finally {
		for (let e of c.reverse()) e();
		Vp.Hooks.off("error", u);
	}
}
function sm(e, t) {
	return {
		restOptions: (n, r) => e([], async () => tm(t(n), r)),
		restPreview: (n, r, i, a) => e([], async () => null, [n], { rest: {
			points: i,
			fresh: a,
			run: (e) => om(t(n), r, e)
		} })
	};
}
// src/rules/kernel/frame/rest-rolls.ts
function cm(e, t, n) {
	let { CONFIG: r, foundry: i } = globalThis, a = r.Dice, o = i.dice.terms.Die.prototype, s = Object.hasOwn(o, "roll"), c = o.roll, l = a.randomUniform, u = Object.create(null), d = "recovery:other", f = 0, p = null;
	return o.roll = function(...e) {
		return f = this.faces, c.apply(this, e);
	}, a.randomUniform = () => {
		let n = u[d] ??= [], r = e[d]?.[n.length];
		if (r?.faces === f) return n.push(r), 1 - (r.value - .5) / f;
		if (!t || f < 1 || n.length >= 1e3) throw p = /* @__PURE__ */ Error("休息预览的骰点已变化，请重新计算"), p;
		let i = l();
		return n.push({
			faces: f,
			value: Math.ceil((1 - i) * f)
		}), i;
	}, n({
		points: u,
		fresh: t,
		async group(e, t) {
			let n = d;
			d = e;
			try {
				return await t();
			} finally {
				d = n;
			}
		}
	}).then((e) => {
		if (p) throw p;
		return e;
	}).finally(() => {
		a.randomUniform = l, s ? o.roll = c : delete o.roll;
	});
}
var lm = class extends Error {
	need;
	constructor(e) {
		super("KERNEL_NEEDS_DICE"), this.need = e;
	}
};
async function um(e, t) {
	let n = globalThis, r = n.CONFIG.Dice, i = n.foundry.dice.terms.Die.prototype, a = Object.hasOwn(i, "roll"), o = i.roll, s = r.randomUniform, c = Object.create(null), l = "use", u = 0, d = 0, f = null;
	i.roll = function(...e) {
		return u = this.faces, o.apply(this, e);
	}, r.randomUniform = () => {
		let t = e[l] ?? [], n = c[l] ?? 0;
		if (n >= t.length) throw f ??= {
			faces: u,
			index: n,
			lane: l
		}, new lm(f);
		let r = t[n];
		if (!Number.isInteger(r) || r < 1 || u && r > u) throw Error(`骰点 ${r} 不是 d${u} 的有效结果`);
		return c[l] = n + 1, d++, 1 - (r - .5) / (u || 1);
	};
	let p = { async lane(e, t) {
		let n = l;
		l = e;
		try {
			return await t();
		} finally {
			l = n;
		}
	} };
	try {
		let e = await t(p);
		return f ? {
			used: d,
			needs: f
		} : {
			value: e,
			used: d
		};
	} catch (e) {
		if (e instanceof lm || f) return {
			used: d,
			needs: f ?? e.need
		};
		throw e;
	} finally {
		r.randomUniform = s, a ? i.roll = o : delete i.roll;
	}
}
// src/rules/kernel/frame/commands.ts
var X = globalThis, dm = class extends Error {
	request;
	constructor(e) {
		super("KERNEL_NEEDS_DICE"), this.request = e;
	}
}, fm = class extends Error {
	where;
	constructor(e) {
		super("KERNEL_NEEDS_INPUT"), this.where = e;
	}
};
function pm(e, t) {
	let n = X.CONFIG.Dice, r = n.randomUniform, i = X.foundry.dice.terms.Die.prototype, a = Object.hasOwn(i, "roll"), o = i.roll, s = 0, c = 0;
	i.roll = function(...e) {
		return c = this.faces, o.apply(this, e);
	}, n.randomUniform = () => {
		if (s >= e.length) throw new dm({
			faces: c,
			index: s
		});
		let t = e[s++];
		if (!Number.isInteger(t) || t < 1 || c && t > c) throw Error(`Invalid die result ${t} for d${c}`);
		return 1 - (t - .5) / (c || 1);
	};
	let l = () => {
		n.randomUniform = r, a ? i.roll = o : delete i.roll;
	};
	return t().then((e) => (l(), {
		value: e,
		used: s
	}), (e) => {
		if (l(), e instanceof dm) return {
			used: s,
			needs: e.request
		};
		if (e instanceof fm) return {
			used: s,
			input: e.where
		};
		throw e;
	});
}
async function mm(e, t) {
	let n = X.game.socket, r = n.emit, i = [];
	n.emit = function(e, ...t) {
		if (e === "modifyDocument" || e === "modifyDocumentBatch") {
			let n = JSON.parse(JSON.stringify(e === "modifyDocument" ? [t[0]] : t[0]));
			for (let e of n) {
				let t = e.operation, n = e.action === "create" ? t.data : e.action === "update" ? t.updates : t.ids;
				for (let r of n ?? []) i.push({
					action: e.action,
					type: e.type,
					pack: t.pack ?? null,
					parentUuid: t.parentUuid ?? null,
					data: r
				});
			}
		}
		return r.call(this, e, ...t);
	};
	try {
		let n = await e();
		return t && (await t(i, n), await xe()), {
			value: n,
			changes: i.filter((e) => e.action !== "get" && e.type !== "ChatMessage")
		};
	} finally {
		n.emit = r;
	}
}
function hm(e) {
	let t = X.foundry.applications.api.ApplicationV2.prototype, n = X.foundry.applications.sidebar?.AbstractSidebarTab, r = t.render;
	return t.render = function() {
		if (n && this instanceof n) return Promise.resolve(this);
		throw new fm(this.constructor.name);
	}, e().finally(() => {
		t.render = r;
	});
}
function gm(e) {
	return e ? {
		formula: e.formula,
		total: e.total,
		isCritical: e.isCritical ?? null,
		isFumble: e.isFumble ?? null,
		dice: e.dice.map((e) => ({
			faces: e.faces,
			results: e.results.map((e) => ({
				result: e.result,
				active: e.active
			}))
		}))
	} : null;
}
var Z = (e) => X.game.actors.get(e, { strict: !0 });
function _m(e) {
	let t = {};
	for (let n of e) {
		if (n.action !== "update" || n.type !== "Actor" || n.parentUuid) continue;
		let e = X.game.actors.get(n.data._id);
		if (e?._prepareActiveEffectAttributions) for (let r of Object.keys(X.foundry.utils.flattenObject(n.data)).filter((e) => e.startsWith("system."))) {
			let n = e._prepareActiveEffectAttributions(r) ?? [];
			n.length && (t[`${e.id}:${r}`] = n.map((e) => ({
				label: e.label,
				mode: e.mode,
				value: e.value
			})));
		}
	}
	return t;
}
var vm = Promise.resolve();
function Q(e, t, n = [], r = {}) {
	let i = () => ym(e, t, n, r), a = vm.then(() => r.steady ? i() : Ee(i));
	return vm = a.then(() => void 0, () => void 0), a;
}
async function ym(e, t, n, { ui: r = !1, rest: i, lanes: a }) {
	let o, s = [];
	try {
		({value: o, changes: s} = await mm(() => (i ? hm(() => cm(i.points, i.fresh, i.run)).then((e) => ({
			value: e,
			used: 0,
			needs: void 0,
			input: void 0
		})) : a ? hm(() => um(a.points, a.run)).then((e) => ({
			...e,
			input: void 0
		})) : pm(e, () => r ? t() : hm(t))).then(async (e) => (await xe(), e)), async (e, t) => {
			!t.needs && !t.input && await Fp(e);
		}));
	} catch (e) {
		return {
			status: "error",
			error: e instanceof Error ? e.message : String(e),
			stack: e instanceof Error ? e.stack ?? null : null,
			changes: s
		};
	}
	let c = n.flatMap((e) => Ge(Z(e))), l = o.value;
	return {
		status: o.needs ? "missing" : o.input ? "pending" : l?.kernelStatus ?? (c.length ? "unsupported" : "complete"),
		result: l ?? null,
		sources: _m(s),
		changes: s,
		diceUsed: o.used,
		missing: o.needs ? { dice: o.needs } : o.missing ?? null,
		pending: o.input ? { input: o.input } : l?.pending ?? null,
		unsupported: c
	};
}
var bm = Ze(Q, Z), xm = ni(Q, Z), Sm = pi(Q), Cm = Dr(Q, Z), wm = Ci(Q, Z), Tm = Ai(Q), Em = Pl(Q, Z, gm), Dm = Jl(Q, Z, gm), Om = ld(Q, Z, gm), km = ud(Q, Z), Am = il(Q, Z), jm = vd(Q, Z), Mm = Vd(Q, Z), Nm = nf(Q, Z), Pm = qi(Q), Fm = wn(Q), Im = vp(Q, Z), Lm = Op(Q, Z), Rm = { configure: !1 }, zm = 15e3, Bm = { create: !1 }, Vm = {
	warmImport: () => fn(),
	...Im,
	...bm,
	...a(Q, (e) => X.game.actors.get(e)),
	...Ur(Q, Z),
	...sm(Q, Z),
	...xm,
	...Sm,
	...Cm,
	...wm,
	...Tm,
	...Em,
	...Dm,
	...Om,
	...km,
	...Am,
	...jm,
	...Mm,
	...Nm,
	...Pm,
	...Fm,
	...Lm,
	...Mp(),
	roll: (e, t = {}, n = [], r = {}) => Q(n, async () => {
		let n = {
			basic: X.CONFIG.Dice.BasicRoll,
			d20: X.CONFIG.Dice.D20Roll,
			damage: X.CONFIG.Dice.DamageRoll
		}, i = new (r.kind ? n[r.kind] : X.Roll)(e, t, r.options ? structuredClone(r.options) : void 0);
		return await i.evaluate({ allowInteractive: !1 }), gm(i);
	}),
	damage: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = Z(e), i = n.system.attributes.hp, a = Number(i.value ?? 0) + Number(i.temp ?? 0), o = Array.isArray(t) ? Tu(n, t, r) : null;
		await n.applyDamage(t, r);
		let s = n.system.attributes.hp, c = a - (Number(s.value ?? 0) + Number(s.temp ?? 0)), l = c > 0 && n.concentration?.effects?.size ? {
			dc: n.getConcentrationDC(c),
			lost: c
		} : null;
		return {
			hp: s.toObject?.() ?? { ...s },
			rows: o,
			concentration: l
		};
	}, [e]),
	rest: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = await Z(e)[t === "short" ? "shortRest" : "longRest"]({
			dialog: !1,
			chat: !1,
			...r
		});
		return n ? JSON.parse(JSON.stringify(n, (e, t) => e === "clone" ? void 0 : t)) : null;
	}, [e]),
	save: (e, t, n = []) => Q(n, async () => (await Z(e).rollSavingThrow({ ability: t }, Rm, Bm))?.map(gm) ?? null, [e]),
	skill: (e, t, n = []) => Q(n, async () => (await Z(e).rollSkill({ skill: t }, Rm, Bm))?.map(gm) ?? null, [e]),
	attack: (e, t, n = []) => Q(n, async () => {
		let n = Z(e).items.get(t, { strict: !0 }).system.activities.find((e) => e.type === "attack");
		if (!n) return null;
		let r = await n.rollAttack({}, Rm, Bm), i = await n.rollDamage({}, Rm, Bm);
		return {
			attack: r?.map(gm) ?? null,
			damage: i?.map(gm) ?? null
		};
	}, [e]),
	attribution: (e, t) => Object.fromEntries(t.map((t) => [t, (Z(e)._prepareActiveEffectAttributions(t) ?? []).map((e) => ({
		label: e.label,
		mode: e.mode,
		value: e.value
	}))])),
	unsupported: () => X.game.actors.contents.flatMap((e) => Ge(e)),
	convert: async (e, t, n = {}) => {
		let r = await Kr(), i = {
			classFeature: r.DataConverterClassSubclassFeature,
			subclassFeature: r.DataConverterClassSubclassFeature,
			feat: r.DataConverterFeat,
			optionalfeature: r.DataConverterOptionalfeature,
			spell: r.DataConverterSpell,
			item: r.DataConverterItem,
			race: r.DataConverterRace,
			raceFeature: r.DataConverterRaceFeature,
			monsterFeature: r.DataConverterCreatureFeature,
			background: r.DataConverterBackground
		}, a = (e) => {
			let t;
			return Promise.race([e, new Promise((e, n) => {
				t = setTimeout(() => n(Error(`PROBE_TIMEOUT ${zm}`)), zm);
			})]).finally(() => clearTimeout(t));
		}, o = (e) => r.MiscUtil.copyFast(e), s = [];
		for (let c of t) {
			let t = {
				kind: e,
				name: c.name,
				source: c.source
			};
			if (t.ownerCompatible = [c.classSource, c.subclassSource].filter(Boolean).every((e) => r.SourceUtil.isClassicSource(e)), !t.ownerCompatible) t.notAttempted = "所属职业/子职业来源不是作者判断的旧版；资料可见不代表兼容 2014 结算", s.push(t);
			else if (c.__prop === "monsterSpellcasting") t.notAttempted = "必须走作者完整 NPC 施法导入流程；不能把原始施法对象当普通特性", s.push(t);
			else {
				try {
					let l;
					if (e === "class") l = await a(r.DataConverterClass.pGetDocumentJsonClass(o(c), { isClsDereferenced: !0 }));
					else if (e === "subclass") {
						let e = (n.class ?? []).find((e) => e.name === c.className && e.source === c.classSource);
						if (!e) throw Error("Parent class outside input scope");
						l = await a(r.DataConverterClass.pGetDocumentJsonSubclass(o(e), o(c), { isScDereferenced: !0 }));
					} else if (e === "monster") {
						t.hpProbe = r.DataConverterCreature.getDataHp(o(c)), t.notAttempted = "完整怪物需 Actor 导入流程；本行只验证作者 HP 处理", s.push(t);
						continue;
					} else if (i[e]) l = await a(i[e].pGetDocumentJson(o(c), {}));
					else {
						t.notAttempted = "No standalone document converter in this probe", s.push(t);
						continue;
					}
					t.effects = l?.effects ?? [], t.system = l?.system ?? null, t.type = l?.type, JSON.parse(JSON.stringify(t));
				} catch (e) {
					t.error = String(e?.stack ?? e).split("\n").slice(0, 4).join(" | ");
				}
				s.push(t);
			}
		}
		return s;
	}
}, Hm = (e) => e instanceof Error ? e.message : String(e);
async function Um(e, t, n) {
	let r = (e) => e.pack.docIdLocal, i = /* @__PURE__ */ new Map();
	if (await n(e) === null) return {
		accepted: e,
		errors: i
	};
	let a = (n, r, i) => {
		let a = new Set(r), o = (n) => {
			if (!a.has(n)) {
				a.add(n);
				for (let r of f(n.pack)) {
					if (p(r, t, [...a].map((e) => e.pack))) continue;
					let n = e.find((e) => !i.has(e) && p(r, t, [e.pack]));
					n && o(n);
				}
			}
		};
		return o(n), e.filter((e) => a.has(e));
	}, o = /* @__PURE__ */ new Set();
	for (let t of e) {
		let e = await n(a(t, /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set()));
		e !== null && (o.add(t), i.set(r(t), e));
	}
	let s = /* @__PURE__ */ new Set(), c = async (e) => {
		if (s.has(e)) return;
		let t = a(e, s, o), c = await n(t);
		if (c !== null) i.set(r(e), c);
		else {
			s = new Set(t);
			for (let e of t) i.delete(r(e));
		}
	};
	for (let t of e) o.has(t) || await c(t);
	for (let t of e) o.has(t) && await c(t);
	return {
		accepted: e.filter((e) => s.has(e)),
		errors: i
	};
}
async function Wm(e, t, n) {
	let { BrewUtil2: r, DataUtil: i, Parser: a, Renderer: o } = globalThis;
	await r.pGetBrew(), i.brew.pLoadSourceIndex = async () => ({}), i.prerelease.pLoadSourceIndex = async () => ({});
	let s = o.item;
	await s.pPopulatePropertyAndTypeReference();
	let c = await s._pGetCacheSiteGenericVariants(), l = [
		"_propertyMap",
		"_typeMap",
		"entryMap",
		"_additionalTypeEntriesMap",
		"_masteryMap"
	], u = l.map((e) => s[e]), d = new Set(Object.values(i).filter((e) => typeof e?.pMergeCopy == "function")), f = async (e) => {
		let n = structuredClone(e.map((e) => e.doc)), a = "trpg-kernel-brew-check", o = [...d].map((e) => [e, e._mergeCache]), f = /* @__PURE__ */ new Set(), p = ["pLoadByMeta", "_pDoMetaMerge_handleCopyProp"].map((e) => [e, i[e]]);
		try {
			for (let [e] of o) e._mergeCache = {};
			for (let [e, t] of p) i[e] = (...e) => {
				let n = t.apply(i, e);
				if (n instanceof Promise) {
					f.add(n);
					let e = () => {
						f.delete(n);
					};
					n.then(e, e);
				}
				return n;
			};
			await r.pSetBrew(n);
			let e = r._pGetBrewProcessed_getMergedOutput({ cpyBrews: n });
			i._mutAddProps(e), await i._pDoMetaMerge(a, e);
			for (let [t, n] of Object.entries(e)) {
				if (!Array.isArray(n)) continue;
				let e = n.find((e) => e?._copy);
				if (e) return `${t}：${e.name ?? ""} 的 _copy 没有展开（${e._copy.source ?? ""}）`;
			}
			l.forEach((e, t) => {
				s[e] = structuredClone(u[t]);
			});
			let d = s._pGettingSiteGenericVariants;
			s._pGettingSiteGenericVariants = Promise.resolve(structuredClone(c)), s.addPrereleaseBrewPropertiesAndTypesFrom({ data: { itemMastery: t } });
			try {
				await s.pGetSiteUnresolvedRefItemsFromPrereleaseBrew({ brew: e });
			} finally {
				s._pGettingSiteGenericVariants = d;
			}
			return null;
		} catch (e) {
			return Hm(e);
		} finally {
			for (; f.size;) await Promise.allSettled(f);
			for (let [e, t] of p) i[e] = t;
			delete i._merged[a], l.forEach((e, t) => {
				s[e] = u[t];
			});
			for (let [e, t] of o) t === void 0 ? delete e._mergeCache : e._mergeCache = t;
		}
	}, p = new Set(Object.keys(a.SOURCE_JSON_TO_FULL).map((e) => e.toLowerCase())), { accepted: m, errors: h } = n ? {
		accepted: e.filter((e) => n.loaded.includes(e.pack.docIdLocal)),
		errors: new Map(n.excluded.map((e) => [e.docIdLocal, e.reason]))
	} : await Um(e, p, f), g = m.map((e) => e.doc);
	await r.pSetBrew(g), g.length && s.addPrereleaseBrewPropertiesAndTypesFrom({ data: { itemMastery: t } });
	let _ = await r._LOCK.pLock();
	try {
		await r._pGetBrewProcessed_({ lockToken: _ });
	} finally {
		r._LOCK.unlock();
	}
	return {
		loaded: g.map((e) => e.head.docIdLocal),
		flattened: m.reduce((e, t) => e + t.flattened, 0),
		excluded: e.flatMap(({ pack: e, failures: t }) => {
			let r = h.get(e.docIdLocal);
			if (r === void 0) return [];
			let i = t.map(({ name: e, reason: t }) => `${e}：${t}`);
			return [{
				docIdLocal: e.docIdLocal,
				filename: e.filename,
				sources: e.sources,
				reason: n ? r : [r, ...i].join("\n")
			}];
		})
	};
}
// src/rules/kernel/frame/module-roots.ts
var Gm = globalThis;
function Km(e, t) {
	if (!e) return null;
	let n = new URL(".", location.href);
	if (t.origin !== n.origin || !t.pathname.startsWith(n.pathname)) return null;
	let r = decodeURIComponent(t.pathname.slice(n.pathname.length));
	for (let [i, a] of Object.entries(e)) {
		let e = `modules/${i}/`;
		if (r.startsWith(e)) return new URL(a + r.slice(e.length) + t.search, n);
	}
	return null;
}
function qm(e) {
	if (!e || !Object.keys(e).length) return;
	let t = Gm.fetch.bind(Gm);
	Gm.fetch = async (n, r) => {
		let i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, a = Km(e, new URL(i, location.href));
		if (!a) return t(n, r);
		let o = await t(n instanceof Request ? new Request(a, n) : a, r);
		return o.status === 404 ? t(n, r) : o;
	};
}
// src/ui/styles/build-frame.css?inline
var Jm = "html,body{color:var(--text);font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-ui);--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;background:var(--bg)!important}@media (prefers-color-scheme:dark){html,body{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark}}body,.application,.window-app{--background:var(--surface);--color-header-background:var(--head-bg);--color-border:var(--line);--color-tabs-border:var(--line);--color-fieldset-border:var(--line);--color-form-hint:var(--text3);--color-form-hint-hover:var(--text2);--color-form-label:var(--text2);--color-form-label-hover:var(--text);--color-text-emphatic:var(--text);--color-text-primary:var(--text);--color-text-secondary:var(--text2);--color-text-subtle:var(--text3);--color-text-selection:var(--text);--color-text-selection-bg:var(--primary-tint);--table-background-color:var(--surface);--table-header-bg-color:var(--bg-sunk);--table-header-border-color:var(--line);--table-header-text-color:var(--text);--table-row-color-even:var(--bg-sunk);--table-row-color-odd:transparent;--table-row-color-highlight:var(--primary-tint);--content-link-background:var(--primary-tint);--content-link-border-color:var(--primary-tint-line);--content-link-text-color:var(--primary-text);--content-link-icon-color:var(--primary-text);--color-text-dark-primary:var(--text);--hotbar-height:0px;--color-scheme:light}@media (prefers-color-scheme:dark){body,.application,.window-app{--color-scheme:dark}}.application,.window-app{overflow:hidden;color-scheme:var(--color-scheme)!important;background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border:var(--border) solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--shadow-3)!important}.application .window-header,.window-app .window-header{min-height:var(--hit);background:var(--head-bg)!important;color:var(--head-ink)!important;border:0!important;border-bottom:var(--border) solid var(--head-line)!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;padding:0 var(--sp-3)!important}.window-title{font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;font-weight:var(--fw-semibold)!important;color:inherit!important}.window-header button,.window-header .header-control,.window-header a{box-shadow:none!important;color:var(--head-ink2)!important;background:0 0!important;border:0!important;min-height:0!important}.window-header button:hover,.window-header .header-control:hover,.window-header a:hover{color:var(--head-ink)!important;background:var(--head-hover)!important}.window-content{background:var(--surface)!important;color:var(--text)!important;-webkit-backdrop-filter:none!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important}.window-resize-handle{opacity:.5;filter:none!important}.ve-app-window,.ve-window,.ve-ui-modal__overlay,.ve-hwin,.ve-ui-tab-side__wrp-tab{background:var(--surface)!important;color:var(--text)!important}.window-content a{color:var(--primary-text)!important}.window-content hr{border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important}.window-content h1,.window-content h2,.window-content h3,.window-content h4,.window-content h5{border:0;color:var(--text)!important;font-family:var(--font-sans)!important;text-shadow:none!important}.window-content table,.window-content th,.window-content td{color:var(--text)!important;border-color:var(--line)!important}.window-content button,.window-content .ve-btn{font:inherit;min-height:30px;padding:0 var(--sp-3);cursor:pointer;font-size:var(--fs-sm)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important}.window-content button:hover,.window-content .ve-btn:hover{background:var(--bg-hover)!important}.window-content .ve-btn-primary,.window-content button.ve-btn-primary{background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-btn-primary:hover{background:var(--primary-hover)!important}.window-content .ve-btn.active,.window-content button.active{background:var(--primary-tint)!important;border-color:var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content button:disabled,.window-content .ve-btn:disabled{opacity:.5;cursor:default}.window-content input[type=text],.window-content input[type=number],.window-content input[type=search],.window-content select,.window-content textarea{font:inherit;min-height:30px;font-size:var(--fs-sm)!important;color:var(--text)!important;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;box-shadow:none!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary)}.window-content button:focus-visible,.window-content input:focus-visible,.window-content select:focus-visible,.window-content textarea:focus-visible{outline-offset:1px;outline:2px solid var(--focus)!important}.window-content .ve-muted,.window-content .ve-text-muted{color:var(--text2)!important}", Ym = ".application.trpg-main{box-shadow:none!important;border:0!important;border-radius:0!important}.application.trpg-main>.window-header{display:none!important}.application.trpg-main>.window-content{padding:0!important}.application:not(.trpg-main)>.window-header{min-height:52px;background:var(--surface)!important;color:var(--text)!important;border-bottom:var(--border) solid var(--line)!important;padding:0 var(--sp-3) 0 var(--sp-5)!important}.application:not(.trpg-main) .window-title{font-size:var(--fs-xl)!important}.window-header [data-action=close]{border-radius:var(--r-sm);width:32px;height:32px;color:var(--text2)!important;font-size:0!important}.window-header [data-action=close]:before{content:\"✕\";font:16px/1 var(--font-sans)}.window-header [data-action=close]:hover{background:var(--bg-hover)!important;color:var(--text)!important}.ve-ui-tab__wrp-tab-heads--border{gap:var(--sp-1);counter-reset:trpg-step;flex-wrap:wrap;padding:var(--sp-3) var(--sp-4)!important;border:0!important;border-bottom:var(--border) solid var(--line)!important;background:var(--surface)!important;display:flex!important}.window-content .ve-ui-tab__btn-tab-head{counter-increment:trpg-step;align-items:center;gap:var(--sp-2);min-height:32px!important;padding:0 var(--sp-3)!important;border-radius:var(--r-pill)!important;color:var(--text2)!important;font-size:var(--fs-sm)!important;background:0 0!important;border:0!important;width:auto!important;transition:none!important;display:inline-flex!important}.window-content .ve-ui-tab__btn-tab-head:before{content:counter(trpg-step);border:var(--border) solid var(--line-ctrl);width:20px;height:20px;font-size:var(--fs-xs);border-radius:50%;place-items:center;display:inline-grid}.window-content .ve-ui-tab__btn-tab-head:hover{background:var(--bg-hover)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active{font-weight:var(--fw-semibold);background:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active:before{border-color:currentColor}.window-content hr.ve-hr-1.ve-w-100:has(+.ve-flex-h-right){display:none}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary){gap:var(--sp-2);border-top:var(--border) solid var(--line-ctrl);padding:var(--sp-3) var(--sp-4)!important;background:var(--bg-side)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn{font-weight:var(--fw-semibold);min-height:var(--hit)!important;padding:0 var(--sp-5)!important;font-size:var(--fs-md)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn-group{gap:var(--sp-2)}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-vr-2{display:none}.window-content .ve-flex-col:has(>hr.ve-hr-2:first-child){padding:var(--sp-3) 0;border:0;border-top:var(--border) solid var(--line);border-radius:0;margin:0;background:0 0!important}.window-content .ve-flex-col>hr.ve-hr-2:first-child{display:none}.window-content .ve-bold{font-weight:var(--fw-semibold)}.window-content .veapp__bg-foundry{background:var(--surface)!important}.window-content .stripe-even,.window-content .stripe-odd,.window-content .stripe-odd-table tr,.window-content .ve-cls-tbl__stripe-odd,.window-content .stripe-odd-table tbody tr:nth-child(odd){background:0 0!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary);margin:0;appearance:auto!important;background:0 0!important;border:0!important;width:16px!important;height:16px!important}.window-content input[type=checkbox]:before,.window-content input[type=checkbox]:after,.window-content input[type=radio]:before,.window-content input[type=radio]:after{content:none!important;display:none!important}:is(.window-content label:not(.p6-choice-option):has(>label>input[type=checkbox]),.window-content label:not(.p6-choice-option):has(>label>input[type=radio])){margin:0 0 var(--sp-1);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);cursor:pointer;padding:var(--sp-1) var(--sp-2)!important;background:var(--surface)!important}.window-content label:not(.p6-choice-option):has(>label>input:checked){border-color:var(--primary);background:var(--primary-tint)!important}.window-content .veapp__list-row,.window-content .manc__list-row{border-bottom:var(--border) solid var(--line);align-items:center;min-height:36px;background:var(--surface)!important}.window-content .veapp__list-row-hoverable:hover,.window-content .manc__list-row:hover{background:var(--bg-hover)!important}.window-content .veapp__list-row:has(input:checked){box-shadow:inset 3px 0 0 var(--primary);font-weight:var(--fw-semibold);background:var(--primary-tint)!important}:is(.window-content .ve-input-group:has(>.ve-btn-5et)>.ve-btn,.window-content .sortlabel .ve-btn,.window-content .ve-btn.sort){font-weight:var(--fw-semibold);background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important;font-size:var(--fs-xs)!important;border-radius:0!important}.window-content .manc-sp__btn-learn-spell,.window-content .manc-sp__btn-prepare,.window-content .ve-fltr__mini-pill{border-radius:var(--r-sm)!important}.window-content .manc-sp__btn-learn-spell.ve-active,.window-content .manc-sp__btn-prepare.ve-active,.window-content .ve-btn.ve-active:not(.ve-ui-tab__btn-tab-head){background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-fltr__mini-pill{background:var(--primary-tint)!important;border:var(--border) solid var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content .ve-ui-sel2__ipt-display,.window-content .ve-ui-sel2__ipt-search{min-height:var(--hit)!important;padding:0 var(--sp-3)!important;background:var(--surface)!important;color:var(--text)!important;font-size:var(--fs-md)!important}.window-content .ve-ui-sel2__wrp-options{border-radius:var(--r-sm);box-shadow:var(--shadow-2);z-index:20;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important}.window-content .ve-ui-sel2__disp-option{border-bottom:var(--border) solid var(--line);min-height:40px;font-weight:var(--fw-semibold);padding:0 var(--sp-4)!important;background:var(--surface)!important;color:var(--text)!important}.window-content .ve-ui-sel2__disp-option:hover,.window-content .ve-ui-sel2__disp-option:focus{box-shadow:inset 3px 0 0 var(--primary);outline:0;background:var(--bg-hover)!important}.window-content .ve-rd__h,.window-content .entry-title-inner,.window-content .ve-rd__h .entry-title-inner{font-family:var(--font-sans)!important;font-variant:normal!important;font-weight:var(--fw-semibold)!important;letter-spacing:0!important;color:var(--text)!important}.window-content table th,.window-content .ve-rd__table thead th,.window-content .ve-cls-tbl th{font-weight:var(--fw-semibold);font-size:var(--fs-xs);background:var(--bg-sunk)!important;color:var(--text2)!important}.window-content table td,.window-content table th{padding:var(--sp-1) var(--sp-2);border:0!important;border-bottom:var(--border) solid var(--line)!important}.window-content table{background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border-color:var(--line)!important}.window-content table tr{background:0 0!important}.window-content .ve-tbl-border{background:var(--line)!important}.window-content .ve-stats__th-name{background:var(--surface)!important;border-bottom:var(--border) solid var(--line)!important}.window-content .ve-stats__h-name{font-family:var(--font-sans)!important;font-variant:normal!important;font-size:var(--fs-lg)!important;font-weight:var(--fw-semibold)!important;color:var(--text)!important}.window-content .ve-stats__wrp-h-source,.window-content .ve-stats__wrp-h-source a{font-family:var(--font-sans)!important;font-size:var(--fs-xs)!important;color:var(--text3)!important}.application.trpg-main .ve-ui-tab__wrp-tab-body{padding:var(--sp-3) var(--sp-4)!important;background:var(--surface)!important;border:0!important}.window-content input[readonly],.window-content input:disabled{background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important}", Xm = ".p6-builder{width:100%;height:100%;min-height:0;font-family:var(--font-sans);flex-direction:column;display:flex}.p6-builder [hidden],.p6-builder .p6-builder-inactive{display:none!important}.p6-builder-nav{align-items:center;gap:var(--sp-1);padding:var(--sp-3) var(--sp-4);border-bottom:var(--border) solid var(--line);flex:none;display:flex;overflow-x:auto}.p6-builder button.p6-builder-tab,.p6-builder button.p6-builder-btn,.p6-builder button.p6-picker-row{color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);min-height:var(--hit);padding:0 var(--sp-3);font:inherit;cursor:pointer;transition:none}.p6-builder button.p6-builder-btn:hover,.p6-builder button.p6-builder-tab:hover,.p6-builder button.p6-picker-row:hover{background:var(--bg-hover)}.p6-builder .p6-builder-tab{align-items:center;gap:var(--sp-2);white-space:nowrap;flex:none;display:inline-flex}.p6-builder button.p6-builder-tab{min-height:32px;color:var(--text2);font-size:var(--fs-sm);border-radius:var(--r-pill)!important;background:0 0!important;border-color:#0000!important}.p6-builder button.p6-builder-tab:hover{background:var(--bg-hover)!important}.p6-builder-tab i{border:var(--border) solid var(--line-ctrl);border-radius:50%;place-items:center;width:20px;height:20px;font-style:normal;display:inline-grid}.p6-builder .p6-builder-tab[data-done=true] i{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}.p6-builder .p6-builder-past{padding:0 var(--sp-3);color:var(--text2);font-size:var(--fs-sm)}.p6-builder button.p6-builder-tab[aria-current],.p6-builder button.p6-builder-primary,.p6-builder button.p6-builder-btn[aria-pressed=true]{background:var(--primary)!important;color:var(--on-primary)!important}.p6-builder button.p6-builder-tab[aria-current] i{border-color:currentColor}.p6-builder button:disabled{cursor:not-allowed}.p6-builder button.p6-builder-btn:disabled{opacity:.55}.p6-builder .p6-builder-step{flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden;padding:0!important}.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-columns:minmax(175px,5fr) minmax(0,7fr);display:grid!important}.p6-builder-panel{flex-direction:column;min-width:0;min-height:0;display:flex;overflow:auto}.p6-native-body{padding:var(--sp-3) var(--sp-4);min-width:0}.p6-builder-selection{align-items:center;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);z-index:2;background:var(--surface);border-bottom:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex;position:sticky;top:0}.p6-builder-selection-title{min-width:4em;font-size:var(--fs-lg);font-weight:var(--fw-semibold);flex:1;margin:0}.p6-builder-selection .p6-builder-btn{min-height:32px!important}.p6-builder-split .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-flex-col{width:100%!important;overflow:visible!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-vr-1{display:none!important}.p6-builder-split .p6-native-body>.ve-flex:has(>.ve-vr-1)>.ve-vr-1+.ve-flex-col{display:none!important}.p6-builder-rail{border-right:var(--border) solid var(--line);min-width:0;min-height:0}.p6-picker{flex-direction:column;height:100%;min-height:0;display:flex}.p6-picker-search{min-height:var(--hit);width:auto;margin:var(--sp-3) var(--sp-4) var(--sp-2);color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);flex:none}.p6-picker-list{flex-direction:column;flex:1;min-height:0;display:flex;overflow:auto}.p6-builder button.p6-picker-row{justify-content:space-between;align-items:center;gap:var(--sp-2);text-align:left;flex:none;width:100%;display:flex;border:0!important;border-bottom:var(--border) solid var(--line)!important;border-radius:0!important}.p6-builder button.p6-picker-row[data-preview=true]{background:var(--primary-tint)!important;box-shadow:inset 2px 0 var(--accent)!important}.p6-builder .p6-picker-row[aria-pressed=true] .p6-picker-source:before{content:\"✓\";margin-right:var(--sp-2);color:var(--text)}.p6-picker-source,.p6-picker-status{color:var(--text2);font-size:var(--fs-xs)}.p6-picker-status{padding:var(--sp-2) var(--sp-4);flex:none;margin:0}.p6-builder-footer{justify-content:flex-end;align-items:center;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);background:var(--bg-side);border-top:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex}.p6-builder-hint{color:var(--text2);font-size:var(--fs-xs);margin-right:auto}.p6-builder-feedback{color:var(--danger-text);flex-basis:100%;margin:0}.p6-builder-feedback:empty{display:none}.p6-builder-switch{gap:var(--sp-2);padding:var(--sp-2) var(--sp-4);border-bottom:var(--border) solid var(--line);display:flex}.p6-builder-review{min-height:0;padding:var(--sp-4) var(--sp-5);flex:1;overflow:auto}.p6-builder-review h2{margin:0 0 var(--sp-4);font-size:var(--fs-xl)}.p6-builder-summary{gap:var(--sp-2) var(--sp-3);grid-template-columns:minmax(64px,100px) 1fr;margin:0;display:grid}.p6-builder-summary dt{color:var(--text2)}.p6-builder-summary dd{margin:0}.p6-builder-todo{margin-top:var(--sp-4);padding:var(--sp-3);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--warn-bg)}.p6-builder-todo-row{justify-content:space-between;gap:var(--sp-2);padding-top:var(--sp-2);align-items:center;display:flex}.p6-level{justify-content:space-between;align-items:center;gap:var(--sp-2);padding:var(--sp-1) 0;display:flex}.p6-level select{width:auto;min-height:34px;padding:0 var(--sp-3)}.p6-choice-progress{color:var(--accent-text);width:100%}.p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child):after{content:attr(title)}.window-content button.ve-btn-xxs:has(>.fa-check:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.window-content button.ve-btn-xxs:has(>.fa-check:only-child):after{content:\"选择\"}.p6-builder-spells .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-flex-col{flex:none!important;height:auto!important;overflow:visible!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-vr-1,.p6-builder-spells .manc__list-row>:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(5),:nth-child(6)){display:none!important}.p6-builder-spells .p6-native-body .manc__list:has(.manc__list-row)~.ve-input-group{display:none!important}.p6-builder-spells .manc__list-row{gap:var(--sp-2);min-height:var(--hit);justify-content:space-between}.p6-builder-spells .manc__list-row>:first-child{flex:1;width:auto!important}.p6-builder-spells .manc__list-row>:nth-child(7){flex:0 0 4.5em;text-align:right!important;width:auto!important}.p6-builder-spells .manc__list-row>:last-child{gap:var(--sp-1);flex:none;display:flex;width:auto!important}@media (width<=520px){.p6-builder-rail{border-right:0}.p6-builder-nav,.p6-builder-footer,.p6-builder-review{padding-inline:var(--sp-3)}.p6-builder-attributes .p6-native-body{padding-inline:var(--sp-2);overflow-x:auto}.p6-builder-attributes .ve-statgen-pb__cell{min-width:0!important}.p6-builder-attributes .ve-statgen-shared__ipt:not(.ve-statgen-pb__ipt-budget){width:41px!important;padding-inline:var(--sp-1)!important}.p6-builder-attributes select.ve-statgen-shared__ipt{appearance:none;text-align:center;padding-inline:0!important}}.p6-choice-instruction{display:none!important}.p6-ability-methods{gap:var(--sp-1);flex-wrap:wrap;display:flex}.p6-builder-attributes .ve-statgen-shared__wrp-header{gap:var(--sp-3);flex-wrap:wrap}.p6-builder-attributes:not([data-mode=pointbuy]) .ve-mobile-sm__flex-col.ve-mb-2:has(.ve-statgen-pb__ipt-budget){display:none!important}.p6-builder [onmouseover*=Renderer\\.hover],.p6-builder [onclick*=Renderer\\.hover]{pointer-events:none!important;color:inherit!important;cursor:inherit!important;text-decoration:none!important}.p6-builder .veapp__btn-filter,.p6-builder .ve-fltr__mini-view{display:none!important}.p6-builder button:has(>.glyphicon-filter){display:none!important}.p6-builder button:has(>.glyphicon-resize-small){display:none!important}.p6-builder .ve-btn-group:has(>button>.glyphicon-refresh){display:none!important}:is(.p6-builder .ve-btn-group:has(.ve-ui-sel2__wrp[style*=none]),.p6-builder .ve-bold:has(+.ve-btn-group .ve-ui-sel2__wrp[style*=none])){display:none!important}.p6-builder-spells .manc__list-row>:nth-child(7),.p6-builder-spells .manc__list-row>:nth-child(7) *{font-size:var(--fs-xs);color:var(--text3)!important}.p6-builder-card{padding:var(--sp-3) var(--sp-4) var(--sp-5);border-top:var(--border) solid var(--line);color:var(--text);font-size:var(--fs-sm);line-height:1.65}.p6-builder-card>table{width:100%;border:0!important}.p6-builder-card td,.p6-builder-card th{padding:var(--sp-1) 0!important;border:0!important}.p6-builder-card-note{margin:0 0 var(--sp-2);color:var(--text2)}.p6-builder .p6-choice-group{align-items:center;gap:var(--sp-2);flex-wrap:wrap;background:0 0!important;border:0!important;height:auto!important;min-height:0!important;padding:0!important;display:flex!important;overflow:visible!important}.p6-builder .p6-choice-group>:not(.p6-choice-option){flex-basis:100%;width:100%!important}.p6-builder .p6-choice-group>hr{margin:var(--sp-1) 0}.p6-builder .p6-choice-progress{color:var(--accent-text);font-size:var(--fs-xs)}.p6-builder .p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder .p6-choice-option{white-space:nowrap;align-items:center;gap:var(--sp-1);border-radius:var(--r-sm);min-height:36px;color:var(--text);cursor:pointer;flex:none;position:relative;width:auto!important;padding:0 var(--sp-3)!important;border:var(--border) solid var(--line-ctrl)!important;background:var(--surface)!important;justify-content:flex-start!important;margin:0!important;display:inline-flex!important}.p6-builder .p6-choice-option>label:has(>input){clip-path:inset(50%);margin:0;padding:0;overflow:hidden;width:1px!important;height:1px!important;position:absolute!important}.p6-builder .p6-choice-option>div,.p6-builder .p6-choice-option .ve-w-100{white-space:nowrap;flex:none!important;width:auto!important;max-width:none!important;padding:0!important}.p6-builder .p6-choice-option .ve-help{border-bottom:0!important;text-decoration:none!important}.p6-builder .p6-choice-option:hover{background:var(--bg-hover)!important}.p6-builder .p6-choice-option:has(input:checked){color:var(--on-primary);background:var(--primary)!important;border-color:var(--primary)!important}.p6-builder .p6-choice-option:has(input:checked):before{content:\"✓\";font-size:var(--fs-xs)}.p6-builder .p6-choice-option:has(input:checked) .ve-muted{opacity:.8;color:inherit!important}.p6-builder .p6-choice-option:has(input:disabled):not(:has(input:checked)){color:var(--disabled-text);cursor:not-allowed;background:var(--disabled-bg)!important}.p6-builder .p6-choice-option:has(input:focus-visible){outline:2px solid var(--focus);outline-offset:2px}.p6-builder .p6-choice-option .veapp__msg-warning:empty{display:none}.p6-builder .p6-choice-option .veapp__msg-warning:has(.fa-check){display:none!important}.p6-builder .p6-choice-option:has(.veapp__msg-warning .fa-check):after{content:\"已有\";margin-left:var(--sp-1);color:var(--text3);font-size:var(--fs-xs)}.p6-builder-equipment .imp-cls__wrp-equi-group{gap:var(--sp-2);padding:var(--sp-3) 0!important;border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important;margin:0!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div{min-height:var(--hit);padding:var(--sp-2) var(--sp-3) var(--sp-2) 40px;border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--surface);position:relative;justify-content:flex-start!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.ve-active){border-color:var(--primary);background:var(--primary-tint)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key,.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key.ve-active{z-index:0;inset:0;border-radius:var(--r-sm)!important;color:#0000!important;width:auto!important;height:auto!important;box-shadow:none!important;background:0 0!important;border:0!important;margin:0!important;font-size:0!important;position:absolute!important}.p6-builder-equipment .imp-cls__disp-equi-choice-key:before{content:\"\";left:var(--sp-3);border:2px solid var(--line-ctrl);box-sizing:border-box;border-radius:50%;width:16px;height:16px;margin-top:-8px;position:absolute;top:50%}.p6-builder-equipment .imp-cls__disp-equi-choice-key.ve-active:before{border:5px solid var(--primary)}.p6-builder-equipment .imp-cls__disp-equi-choice-key:focus-visible{outline:2px solid var(--focus)!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100{z-index:1;pointer-events:none;position:relative}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100 :is(button,input,select){pointer-events:auto}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.imp-cls__disp-equi-choice-key:disabled){padding-left:var(--sp-3);border-color:var(--line);background:var(--bg-sunk)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled{visibility:hidden!important;display:none!important}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled:before{content:none!important}.p6-builder-equipment button:has(>.fa-magnifying-glass){align-items:center;gap:var(--sp-1);min-height:32px;width:auto!important;padding:0 var(--sp-2)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;display:inline-flex!important}.p6-builder-equipment button:has(>.fa-magnifying-glass)>.fa-magnifying-glass{display:none}.p6-builder-equipment button:has(>.fa-magnifying-glass):after{content:attr(title) \" ▾\"!important}.p6-equip-picker{z-index:30;pointer-events:auto;background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);width:min(340px,100%);box-shadow:var(--shadow-2);flex-direction:column;display:flex;position:absolute;top:calc(100% + 4px);left:0}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100:has(.p6-equip-picker){z-index:20}.p6-equip-picker .p6-picker-search{margin:var(--sp-2)}.p6-equip-picker-list{border-top:var(--border) solid var(--line);max-height:220px;overflow:auto}.p6-builder button.p6-equip-picker-clear{min-height:32px;margin:var(--sp-1) var(--sp-2);padding:0 var(--sp-2);color:var(--primary-text);font:inherit;font-size:var(--fs-sm);cursor:pointer;background:0 0;border:0;align-self:flex-start}.p6-builder-to-list{display:none}@media (width<=520px){.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-rows:minmax(0,1fr)!important;grid-template-columns:1fr!important}.p6-builder-split[data-view=list]>.p6-builder-panel,.p6-builder-split[data-view=card]>.p6-builder-rail{display:none!important}.p6-builder-split .p6-builder-rail{border-bottom:0}.p6-builder button.p6-builder-to-list{color:var(--primary-text);align-items:center;display:inline-flex;padding:0 var(--sp-1)!important;background:0 0!important;border:0!important}}", Zm = globalThis;
function Qm(e = [
	se,
	ae,
	Jm,
	Ym,
	Xm
]) {
	return e.join("\n").replace(/:host\b/g, ":root").replace(/^\s*all:\s*initial;\s*$/m, "").replace(/^\s*pointer-events:\s*inherit;.*$/m, "");
}
var $m = JSON.stringify({ colorScheme: {
	applications: "",
	interface: ""
} });
function eh(e) {
	return new Promise((t) => {
		let n = Object.assign(document.createElement("link"), {
			rel: "stylesheet",
			href: e
		});
		n.onload = n.onerror = () => t(), document.head.append(n);
	});
}
var th = [
	"background",
	"background-color",
	"color",
	"border-color",
	"border-top-color",
	"border-right-color",
	"border-bottom-color",
	"border-left-color",
	"box-shadow"
];
function nh(e) {
	for (let t of Array.from(e)) {
		let e = t.style;
		if (e) {
			e.backgroundImage?.includes("url(") && (e.backgroundImage = "none");
			for (let t of th) e.getPropertyPriority(t) === "important" && e.setProperty(t, e.getPropertyValue(t));
		}
		let n = t.cssRules;
		n && nh(n);
	}
}
function rh(e) {
	let t = (e) => Array.from(e).some((e) => e.selectorText === ".ve-hidden"), n = Array.from(e.cssRules).filter((e) => typeof CSSLayerBlockRule < "u" && e instanceof CSSLayerBlockRule), r = new Set(n.filter((e) => t(e.cssRules)).map((e) => e.name));
	for (let e of r) {
		let t = n.filter((t) => t.name === e).at(-1);
		t?.insertRule(".ve-hidden { display: none !important; }", t.cssRules.length);
	}
	t(e.cssRules) && e.insertRule(".ve-hidden { display: none !important; }", e.cssRules.length);
}
var ih = 0, ah = 160, oh = () => Math.max(ah, document.documentElement.clientHeight - ah), sh = /* @__PURE__ */ new WeakSet();
function ch(e) {
	e.setPosition({
		left: ih,
		top: ih,
		width: innerWidth - 0,
		height: innerHeight - 0
	});
}
function lh() {
	Zm.Hooks.on("renderApplicationV2", (e, t, n, r) => {
		r?.isFirstRender && e?.options?.window?.resizable && (Math.abs(Number(e.position?.height) - oh()) > 2 || (sh.add(e), e.element?.classList.add("trpg-main"), ch(e)));
	});
	let e = 0;
	addEventListener("resize", () => {
		clearTimeout(e), e = setTimeout(() => {
			for (let e of Zm.foundry.applications.instances.values()) e.rendered && sh.has(e) && ch(e);
		}, 150);
	});
}
async function uh(e, t) {
	lh();
	let n = [Zm.game.system, ...Zm.game.modules.filter((e) => e.active)].flatMap((e) => [...e.styles ?? []].map((e) => String(e.src ?? e))), r = [...e.styles, ...n].map((e) => {
		let n = new URL(e, location.href);
		return (Km(t, n) ?? n).href;
	}), i = new Set(e.styles.map((e) => new URL(e, location.href).href)), a = r.map(async (e) => {
		if (await eh(e), i.has(e)) return;
		let t = [...document.styleSheets].find((t) => t.href === e);
		t && (nh(t.cssRules), rh(t));
	}), o = document.createElement("style");
	o.dataset.trpgTheme = "build", o.textContent = Qm(), document.head.append(o), new MutationObserver(() => {
		document.head.lastElementChild !== o && document.head.append(o);
	}).observe(document.head, { childList: !0 }), await Promise.all(a);
}
// src/rules/kernel/frame/main.ts
var $ = globalThis, dh = new URLSearchParams(location.search).get("frame") ?? "", fh = $.__trpgFrameErrors ?? [];
async function ph(e) {
	let t = await fetch(new URL(e, location.href));
	if (!t.ok) throw Error(`${t.status}: ${e}`);
	return t.text();
}
async function mh(e) {
	let t = await he({
		op: "file",
		path: `packs/${e}.json`
	});
	if (typeof t != "string") throw Error(`Pack is not available: ${e}`);
	return JSON.parse(t);
}
var hh;
async function gh(e) {
	if (hh) throw Error("Kernel is already booted");
	let t = [], { foundry: n, Hooks: r } = $;
	Pe(e.seed ?? "kernel"), qm(e.moduleRoots), $.release = new n.config.ReleaseData(e.release);
	let i = ve(e);
	$.packages = {
		System: new n.utils.Collection([[i.system.id, new n.packages.System(i.system)]]),
		Module: new n.utils.Collection(i.modules.map((e) => [e.id, new n.packages.Module(e)]))
	};
	let a = $.io({
		autoConnect: !1,
		forceNew: !0
	});
	hh = {
		...Se(a, {
			userId: e.userId,
			worldTime: e.worldTime,
			readPack: mh,
			readText: ph
		}),
		steps: t
	};
	let o = n.Game;
	class s extends o {
		activateListeners() {
			t.push("omit UI event listeners");
		}
		initializeUI() {
			for (let [e, t] of Object.entries($.CONFIG.ui)) $.ui[e] = new t();
			$.ui.windows ??= {};
		}
		initializeMouse() {
			t.push("omit mouse");
		}
		initializeKeyboard() {
			t.push("omit keyboard");
		}
		initializeGamepads() {
			t.push("omit gamepads");
		}
		initializeRTC() {
			t.push("omit AV");
		}
		async initializeCanvas() {
			t.push("omit canvas");
		}
	}
	$.game = new s("game", i, a), $.game.issues._detectUsabilityIssues = () => {
		t.push("omit usability warnings");
	}, $.game.nue && ($.game.nue.initialize = () => void 0), $.game.settings.storage.get("client").setItem("core.noCanvas", "true"), e.display && $.game.settings.storage.get("client").setItem("core.uiConfig", $m), await bh(`systems/${i.system.id}/dnd5e.js`);
	for (let e of i.modules) for (let t of e.esmodules ?? []) await At(new URL(t, location.href));
	i.modules.some((e) => e.id === "plutonium") && de($.Renderer), r.once("init", Qi), r.once("setup", () => {
		$.CONFIG.DND5E?.calendar && ($.CONFIG.DND5E.calendar.application = null), We();
	}), await $.game.initialize(), e.display && await uh(e.display, e.moduleRoots);
	let c = Date.now() + 3e4;
	for (; i.modules.some((e) => e.id === "plutonium") && typeof $.game.modules.get("plutonium")?.api != "object";) {
		if (Date.now() > c) throw Error("Plutonium API was not ready within 30 seconds");
		await new Promise((e) => setTimeout(e, 50));
	}
	return _h();
}
function _h() {
	let e = $.game;
	return {
		release: e.release.version,
		system: e.system.version,
		rules: e.settings.get("dnd5e", "rulesVersion"),
		worldTime: e.time.worldTime,
		actors: e.actors.size,
		invalid: [...e.actors.invalidDocumentIds],
		modules: Object.fromEntries(e.modules.map((e) => [e.id, {
			active: e.active,
			availability: e.availability
		}])),
		plutoniumApi: typeof e.modules.get("plutonium")?.api,
		errors: [...fh]
	};
}
function vh(e) {
	return (e ? e.map((e) => $.game.actors.get(e)).filter(Boolean) : $.game.actors.contents).map((e) => ({
		source: e.toObject(),
		system: e.system.toObject(!1),
		name: e.name,
		validation: e.validationFailures
	}));
}
var yh = {
	...Vm,
	boot: gh,
	loadBrews: Wm,
	status: _h,
	preparedActors: vh,
	presentActorIds: () => [...$.game.actors.keys()],
	reserveIds: (e) => {
		if (!hh) throw Error("Kernel is not booted");
		hh.reserve(e);
	},
	changes: () => hh?.changes ?? [],
	calls: () => hh?.calls ?? [],
	steps: () => hh?.steps ?? []
};
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: r,
		type: "result",
		frame: dh,
		id: t.id,
		...e
	}, location.origin), i = yh[t.fn];
	if (!i) return n({
		ok: !1,
		error: `Unknown kernel command: ${t.fn}`
	});
	Promise.resolve().then(() => i(...t.args)).then((e) => n({
		ok: !0,
		value: e
	}), (e) => n({
		ok: !1,
		error: e instanceof Error ? e.stack ?? e.message : String(e)
	}));
});
function bh(e) {
	return new Promise((t, n) => {
		let r = document.createElement("script");
		r.src = e, r.onload = () => t(), r.onerror = () => n(Error(`Failed to load ${e}`)), document.head.append(r);
	});
}
async function xh() {
	$.SIGNED_EULA = !0, $.ROUTE_PREFIX = new URL(".", location.href).pathname.replace(/^\/+|\/+$/g, ""), $.MESSAGES = null, await import(
		/* @vite-ignore */
		new URL("scripts/foundry.mjs", location.href).href
);
	let e = {
		channel: r,
		type: "ready",
		frame: dh,
		codeSet: "foundry",
		authorVersion: $.foundry?.CONST?.vtt ?? null,
		present: { foundry: !!$.foundry?.Game },
		errors: [...fh]
	};
	parent.postMessage(e, location.origin);
}
document.readyState === "complete" ? xh() : addEventListener("load", () => {
	xh();
}, { once: !0 });
