import { C as e, E as t, O as n, S as r, T as i, _ as a, b as o, c as s, d as c, f as l, g as u, h as d, j as f, l as p, m, n as h, p as g, s as _, t as v, u as y, x as ee, y as b } from "./tokens-E3Bl4tVC.js";
import { a as te, o as ne, t as re } from "./protocol-CoIo3UiI.js";
// src/rules/kernel/frame/request.ts
var ie = new URLSearchParams(location.search).get("frame") ?? "", ae = 1, oe = /* @__PURE__ */ new Map();
function se(e) {
	return new Promise((t, n) => {
		let r = 1e6 + ae++;
		oe.set(r, {
			resolve: t,
			reject: n
		}), parent.postMessage({
			channel: re,
			type: "request",
			frame: ie,
			id: r,
			...e
		}, location.origin);
	});
}
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "response" || !oe.has(t.id)) return;
	let n = oe.get(t.id);
	oe.delete(t.id), t.ok ? n.resolve(t.value) : n.reject(Error(t.error));
});
// src/rules/kernel/packages.ts
var ce = [
	"esmodules",
	"scripts",
	"styles"
];
function le(e, t) {
	let n = `${t}s/${e.id}/`, r = (e) => /^(?:[a-z]+:)?\/\//i.test(e) || e.startsWith(n) ? e : n + e.replace(/^\.?\//, ""), i = structuredClone(e);
	for (let e of ce) {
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
function ue(e) {
	let { CONST: t, CONFIG: n, foundry: r } = globalThis, i = le(e.system, "system"), a = e.modules.map((e) => ({
		...le(e, "module"),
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
function de(e, t) {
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
var x = 0;
async function fe(e = 2e3) {
	let t = Date.now() + e, n = 0;
	for (; n < 2 && Date.now() < t;) await new Promise((e) => setTimeout(e, 0)), n = x === 0 ? n + 1 : 0;
}
function pe(e, t) {
	let n = globalThis, r = [], i = [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = 0, l = (e) => {
		for (let t of e) {
			let e = /^kernel(\d{10})$/.exec(t);
			e && (c = Math.max(c, Number(e[1])));
		}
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
			return i.map((e) => de(e, t.indexFields));
		}
		if (n && !a.has(n)) throw Error(`Original pack is read-only: ${n}`);
		let i = t.parentUuid ?? null, o = n ? a.get(n) : s.get(e.type) ?? s.set(e.type, []).get(e.type);
		if (e.action === "create") {
			let a = t.data.map((e) => {
				let n = structuredClone(e);
				return !t.keepId || !n._id ? n._id = `kernel${String(++c).padStart(10, "0")}` : l([n._id]), n;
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
			x++, e.then((e) => s(t(e)), (e) => s({ error: { message: e.message } })).finally(() => {
				x--;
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
var me = null, he = null;
function ge(e, t) {
	return he ? he(e, t) : t();
}
function _e(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return t >>> 0;
}
function ve(e) {
	me = e.crypto.getRandomValues.bind(e.crypto);
	let t = 0, n = () => {
		t = t + 1831565813 >>> 0;
		let e = t;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), (e ^ e >>> 14) >>> 0;
	};
	return Object.defineProperty(e.crypto, "getRandomValues", {
		value: (e) => {
			if (!e) return e;
			let t = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
			for (let e = 0; e < t.length; e += 4) {
				let r = n();
				for (let n = 0; n < 4 && e + n < t.length; n++) t[e + n] = r >>> 8 * n & 255;
			}
			return e;
		},
		configurable: !0,
		writable: !0
	}), he = async (e, n) => {
		let r = t;
		t = _e(e);
		try {
			return await n();
		} finally {
			t = r;
		}
	}, (e) => {
		t = _e(e);
	};
}
function ye() {
	let e = /* @__PURE__ */ new Uint32Array(4);
	return me ? me(e) : crypto.getRandomValues(e), Array.from(e, (e) => e.toString(16).padStart(8, "0")).join("");
}
// src/rules/kernel/frame/seed.ts
var be = ve(globalThis);
function xe() {
	return ye();
}
function Se(e) {
	be(e);
}
function Ce(e, t) {
	let n = t;
	return `entry:${e}:${String(n?.source ?? "")}:${String(n?.name ?? "")}:${we(JSON.stringify(t))}`;
}
function we(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
// src/rules/kernel/frame/writings.ts
var Te = [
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
], Ee = {
	rule: "no-target",
	reason: "目标路径既没有数据字段，人物身上也没有这个属性；原代码写进去也没有规则读取"
}, S = globalThis, De = /* @__PURE__ */ new WeakMap(), Oe = !1, ke = (e) => e?.documentName === "Actor";
function Ae(e, t, n) {
	let r = String(t.effect?.uuid ?? ""), i = String(t.key ?? ""), a = De.get(e);
	a || De.set(e, a = /* @__PURE__ */ new Map()), a.has(`${r}|${i}`) || a.set(`${r}|${i}`, {
		actor: e.id,
		effect: r,
		key: i,
		value: t.value,
		rule: n.rule,
		reason: n.reason,
		affects: i
	});
}
function je() {
	if (Oe) return;
	let e = S.CONFIG?.ActiveEffect?.documentClass, t = S.CONFIG?.Actor?.documentClass;
	if (!e || !t) return;
	Oe = !0;
	let n = t.prototype.applyActiveEffects;
	t.prototype.applyActiveEffects = function(e, ...t) {
		return (e === "initial" || e === void 0) && De.set(this, /* @__PURE__ */ new Map()), n.call(this, e, ...t);
	};
	let r = e.applyChange;
	e.applyChange = function(e, t, ...n) {
		let i = ke(e) && t?.effect ? Te.find((e) => e.test(String(t.key ?? ""))) : void 0;
		return i && Ae(e, t, {
			rule: i.id,
			reason: i.reason
		}), r.call(this, e, t, ...n);
	};
	let i = e._applyChangeUnguided;
	e._applyChangeUnguided = function(e, t, ...n) {
		return ke(e) && t?.effect && S.foundry.utils.getProperty(e, t.key) === void 0 && !Te.some((e) => e.test(String(t.key ?? ""))) && Ae(e, t, Ee), i.call(this, e, t, ...n);
	};
}
function Me(e) {
	return je(), De.has(e) || e.reset(), [...De.get(e)?.values() ?? []];
}
// src/rules/kernel/frame/commands-items.ts
var Ne = globalThis;
function Pe(e) {
	return !e || e.max === void 0 || e.max === null || e.max === "" ? null : {
		value: e.value ?? null,
		max: e.max ?? null,
		spent: e.spent ?? null
	};
}
function Fe(e) {
	return {
		id: e.id,
		name: e.name,
		type: e.type,
		equipped: "equipped" in e.system ? e.system.equipped : null,
		attuned: "attuned" in e.system ? e.system.attuned : null,
		attunement: e.system.attunement ?? null,
		uses: Pe(e.system.uses),
		activities: e.system.activities ? [...e.system.activities].map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			uses: Pe(e.uses)
		})) : []
	};
}
function Ie(e) {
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
function Le(e) {
	return e.map((e) => ({
		formula: e.formula ?? null,
		total: e.total ?? null,
		dice: e.dice?.map((e) => ({
			faces: e.faces,
			results: e.results?.map((e) => e.result)
		})) ?? []
	}));
}
function Re(e, t) {
	let n = (e, n) => t(e).items.get(n, { strict: !0 });
	return {
		equip: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.equipped": !!a }), {
				item: Fe(o),
				actor: Ie(e)
			};
		}, [r]),
		attune: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.attuned": !!a }), {
				item: Fe(o),
				actor: Ie(e)
			};
		}, [r]),
		useItem: (t, r, i = [], a = null) => {
			let o = [], s = Ne.ui?.notifications, c = s?.error;
			return s && c && (s.error = function(e, ...t) {
				return o.push(String(e)), c.call(this, e, ...t);
			}), e(i, async () => {
				let e = n(t, r), i, s = null;
				if (a) {
					if (s = e.system.activities?.get(a), !s) throw Error(`Item has no activity: ${a}`);
					i = await s.use({}, { configure: !1 }, { create: !1 });
				} else i = await e.use({}, { configure: !1 }, { create: !1 });
				return {
					item: Fe(e),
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
				})) : Ne.foundry.utils.isEmpty(n.updates) || (await t.update(n.updates), i.push({
					id: t.id,
					name: t.name,
					updates: n.updates,
					rolls: Le(n.rolls ?? [])
				})));
			}
			return {
				period: r,
				items: i,
				actor: Ie(e)
			};
		}, [n]),
		filterItems: (n, r) => e([], async () => {
			let e = t(n).sheet;
			if (!e?._filterChildren) throw Error(`人物 ${n} 没有官方人物表单实例`);
			return { ids: e._filterChildren("items", new Set(r)).map((e) => e.id) };
		}),
		splitStack: (r, i, a) => e([], async () => (await n(r, i).system.split(a), { actor: Ie(t(r)) }), [r]),
		createScroll: (r, i, a) => e([], async () => {
			let e = t(r), o = await Ne.CONFIG.Item.documentClass.createScrollFromSpell(n(r, i), {}, { dialog: !1 });
			if (!o) throw Error("官方没有生成卷轴");
			let s = o.toObject ? o.toObject() : o;
			return a && (s.name = a, s.flags = {
				...s.flags ?? {},
				"tavern-trpg": {
					...s.flags?.["tavern-trpg"] ?? {},
					named: !0
				}
			}), {
				created: (await e.createEmbeddedDocuments("Item", [s])).map((e) => e.id),
				actor: Ie(e)
			};
		}, [r]),
		duplicateItem: (r, i, a) => e([], async () => ({
			created: (await n(r, i).clone({
				name: a,
				"flags.tavern-trpg.named": !0
			}, { save: !0 }))?.id ?? null,
			actor: Ie(t(r))
		}), [r]),
		convertCurrency: (n) => e([], async () => {
			let e = t(n);
			return await Ne.dnd5e.applications.CurrencyManager.convertCurrency(e), { currency: e.system.currency };
		}, [n])
	};
}
// src/rules/kernel/frame/author-classes.ts
var ze = [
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
], Be;
function Ve() {
	return Be ??= (async () => {
		let e = await (await fetch(new URL("modules/plutonium/js/Bundle.js", document.baseURI))).text(), t = Object.getPrototypeOf(async () => void 0).constructor, n = await new t(`${e}\n;return { ${ze.join(", ")} };`)();
		return n.Config._CONFIG_TEMP = {
			dataSources: { baseSiteUrl: new URL(".", document.baseURI).href },
			misc: { rulesVersion: "classic" }
		}, n.ConfigConsts.prePreInit({ implRegistryImportList: n.ImplementationRegistryImportList.get() }), n.Config._CONFIG = n.Config.api_getDefaults(), n.Config._CONFIG_PLAYER = n.Config._getDefaultPlayerConfig(), n.Vetools.prePreInit_preConfig(), n.VetoolsLinks.prePreInit_postConfig(), n.Vetools.prePreInit_postConfig(), n.UtilDamageTypes.init(), n.Dnd5eUtil.init(), n.Vetools.init(), n.SideDataInterfaces.init(), n;
	})();
}
var He = globalThis, Ue;
function We() {
	return Ue ??= (async () => {
		let e = (await He.game.modules.get("plutonium")?.api?.importer?.pGetImporter?.({ prop: "item" }))?.constructor?._DataConverter;
		if (!e?._getWeaponIdKey) throw Error("作者物品转换类不可用（Plutonium 物品导入器）");
		let t = He.Parser, n = (He.game?.settings?.get?.("dnd5e", "rulesVersion") === "modern" ? [
			t.SRC_XPHB,
			t.SRC_XDMG,
			t.SRC_PHB,
			t.SRC_DMG
		] : [
			t.SRC_PHB,
			t.SRC_DMG,
			t.SRC_XPHB,
			t.SRC_XDMG
		]).map((e) => String(e).toLowerCase()), r = He.Renderer.get().baseUrl, [i, a] = await Promise.all([He.DataUtil.loadJSON(`${r}data/items-base.json`), He.DataUtil.loadJSON(`${r}data/items.json`)]), o = [...i?.baseitem ?? [], ...a?.item ?? []].filter((e) => n.includes(String(e.source).toLowerCase())).sort((e, t) => n.indexOf(String(e.source).toLowerCase()) - n.indexOf(String(t.source).toLowerCase())), s = /* @__PURE__ */ new Map();
		for (let t of o) {
			let n = String(t.name).toLowerCase(), r = {
				propDroppable: "item",
				source: String(t.source),
				hash: He.UrlUtil.URL_TO_HASH_BUILDER[He.UrlUtil.PG_ITEMS](t)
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
var Ge = globalThis;
function Ke(e) {
	let t = e.system.spells;
	return t ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, {
		value: t.value ?? null,
		max: t.max ?? null,
		level: t.level ?? null,
		type: t.type ?? null
	}])) : null;
}
function qe(e) {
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
function Je(e) {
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
function Ye(e) {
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
function Xe(e) {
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
function Ze(e, t) {
	let n = null, r = () => n ?? Ge.game.combat, i = () => {
		let e = r();
		if (!e) throw Error("No active combat");
		return e;
	};
	return {
		combatStart: (t, r = []) => e(r, async () => {
			let e = await Ge.CONFIG.Combat.documentClass.create({
				name: "Kernel encounter",
				combatants: t.map((e) => ({ actorId: e }))
			});
			return await e.rollInitiative(e.combatants.map((e) => e.id), { dialog: !1 }), await e.startCombat(), n = e, Ye(e);
		}, t),
		combatNext: (t = []) => e(t, async () => {
			let e = i();
			return await e.nextTurn(), Ye(e);
		}),
		combatEnd: () => e([], async () => {
			let e = i();
			await e.endCombat();
			let t = Ye(e);
			return n = null, t;
		}),
		cast: (n, r, i, a = [], o = {}) => e(a, async () => {
			let e = t(n), a = e.items.get(r, { strict: !0 }), s = a.system.activities?.get(i);
			if (!s) throw Error(`Item has no activity: ${i}`);
			let c = await s.use(o, { configure: !1 }, { create: !1 });
			return {
				item: Fe(a),
				activity: {
					id: s.id,
					name: s.name,
					type: s.type
				},
				slots: Ke(e),
				concentration: qe(e),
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
			return await e.toggleStatusEffect(r, { active: i }), Je(e);
		}, [n]),
		concentrationCheck: (n, r, i = []) => e(i, async () => {
			let e = t(n);
			if (!e.concentration?.effects?.size) return {
				dc: null,
				skipped: "not concentrating",
				concentration: qe(e)
			};
			let i = e.getConcentrationDC(r), a = await e.rollConcentration({ target: i }, { configure: !1 }, { create: !1 }), o = a?.[0] ?? null, s = o ? o.total >= i : null;
			return s === !1 && await e.endConcentration(), {
				dc: i,
				success: s,
				rolls: (a ?? []).map(Xe),
				concentration: qe(e)
			};
		}, [n]),
		concentration: (n) => e([], async () => qe(t(n)), [n])
	};
}
// src/rules/kernel/frame/plutonium-build.ts
var Qe = "13b1a03b99eab99f4b078e11075c7092c175a365d076d5319914f376c583e245", $e = /* @__PURE__ */ "Charactermancer_FeatureOptionsSelect.Charactermancer_AdditionalFeatsSelect.StatGenUtilAdditionalFeats.DataPrimerFauxFeatureClassSubclassFeat.DataPrimerFauxFeatureClassSubclassOptionalfeature.UtilDataConverter.Config.Charactermancer_AvailableProficiencyManager.CharactermancerFeatureSubCompManagerProficiencyOtherBase.Charactermancer_ItemMasteries_Util.Charactermancer_Class_Util.Charactermancer_OtherProficiencySelect.Charactermancer_ExpertiseSelect.Charactermancer_ImmResVulnSelect.UtilAdvancementsEntry.UtilAdvancements.ComponentUiUtil.veE.EQUIPMENT_TYPE_EXPANDERS.UtilEntityItem.UtilApplications.InputUiUtil.EquipmentApp.ActorAbilityScoreIncrease.UtilEntityBackgroundFeature.UtilsEntityBackground.CompendiumCacheUtil.VET_SIZE_TO_ABV.DataConverterRace.SheetLevelUpButtonManager.DataPrimer.Charactermancer_Class_ProficiencyImportModeSelect.ConfigConsts.UtilDocumentItem".split("."), C = null;
async function et(e) {
	if (!e.pathname.endsWith("/modules/plutonium/js/Bundle.js")) {
		await import(
			/* @vite-ignore */
			e.href
);
		return;
	}
	let t = await fetch(e);
	if (!t.ok) throw Error(`读取 Plutonium 失败：${t.status}`);
	let n = await t.text(), r = new URL(t.url || e.href);
	ne(n) === Qe ? C = (await tt(n, e, `\nexport const buildAdapter = { ${$e.join(", ")} };\n`)).buildAdapter : await import(
		/* @vite-ignore */
		r.href
);
}
async function tt(e, t, n = "") {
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
var nt = "tavern-trpg-assistant", rt = "automaticTraitOrigins";
function it(e) {
	return e.flags?.[nt]?.[rt] ?? {};
}
function at(e) {
	let t = e.flags?.[nt];
	t && rt in t && (delete t[rt], Object.keys(t).length || delete e.flags[nt]);
}
var ot = (e = []) => [...e].sort(), st = (e) => te({
	type: e.type,
	level: e.level ?? 0,
	restriction: e.classRestriction || null,
	name: e.name ?? "",
	hint: e.hint ?? "",
	mode: e.configuration?.mode ?? "default",
	grants: ot(e.configuration?.grants),
	allowReplacements: !!e.configuration?.allowReplacements,
	choices: (e.configuration?.choices ?? []).map((e) => [e.count ?? 1, ot(e.pool)])
});
async function ct(e) {
	let t = C;
	if (!t) return e();
	let n = t.UtilAdvancementsEntry, r = t.UtilAdvancements, i = n.getGenericAdvancements, a = r.getAdvancementsObject, o = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new Map();
	n.getGenericAdvancements = function(e, ...t) {
		let n = new Proxy(this, { get(e, t, n) {
			let r = Reflect.get(e, t, n);
			return typeof r != "function" || typeof t != "string" || !t.startsWith("_getGenericAdvancements_") ? r : (t, ...n) => {
				let i = /* @__PURE__ */ new Map(), a = r.call(e, new Proxy(t, { get(e, t, n) {
					let r = Reflect.get(e, t, n);
					return typeof t == "string" && Array.isArray(r) && i.set(t, r), r;
				} }), ...n);
				if (i.size === 1 && a.some((e) => e.type === "Trait")) {
					let [[e, t]] = i, n = {
						field: e,
						input: te(t)
					};
					for (let e of a) e.type === "Trait" && o.set(e, n);
				}
				return a;
			};
		} });
		return i.call(n, e, ...t);
	}, r.getAdvancementsObject = function(...e) {
		let t = a.apply(this, e);
		for (let [e, n] of Object.entries(t)) {
			let t = o.get(n);
			t ? s.set(e, {
				origin: t,
				signature: st(n)
			}) : s.delete(e);
		}
		return t;
	};
	try {
		let t = await e(), n = Object.fromEntries(Object.entries(t.system?.advancement ?? {}).flatMap(([e, t]) => {
			let n = s.get(e);
			return n && n.signature === st(t) ? [[e, n.origin]] : [];
		}));
		return at(t), Object.keys(n).length && (t.flags ??= {}, t.flags[nt] ??= {}, t.flags[nt][rt] = n), t;
	} finally {
		n.getGenericAdvancements = i, r.getAdvancementsObject = a;
	}
}
// src/rules/kernel/frame/importer.ts
var lt = globalThis, ut = {
	skillsChosenFvtt: [],
	languagesChosenFvtt: [],
	armorProficienciesChosenFvtt: [],
	weaponProficienciesChosenFvtt: [],
	toolProficienciesChosenFvtt: []
};
function dt() {
	let e = lt.foundry?.documents?.collections?.CompendiumCollection;
	if (e?.prototype && !e.prototype.getDocuments.__seeded) for (let t of ["getDocuments", "getDocument"]) {
		let n = e.prototype[t], r = function(...e) {
			return ge(`pack:${this.collection}:${t}:${JSON.stringify(e)}`, () => n.apply(this, e));
		};
		r.__seeded = !0, e.prototype[t] = r;
	}
}
var ft = Promise.resolve();
function w(e, t) {
	let n = ft.then(() => pt(e, t));
	return ft = n.then(() => void 0, () => void 0), n;
}
async function pt(e, t) {
	dt();
	let n = lt.game.modules.get("plutonium")?.api;
	if (!n?.importer) throw Error("Plutonium importer is not available");
	let r = await n.importer.pGetImporter({ prop: e });
	if (!r) throw Error(`No Plutonium importer for ${e}`);
	let i = async () => {
		let i = structuredClone(t), a = new n.importer.ImportOpts({ isTemp: !0 }), o = (e === "class" && r.pImportEntryClass ? await r.pImportEntryClass(i, a) : await r.pImportEntry(i, a, structuredClone(ut)))?.imported?.[0]?.document ?? null;
		if (!o) throw Error(`Plutonium import failed for ${t?.name ?? e}`);
		return o.toObject ? o.toObject() : o;
	};
	return Se(Ce(e, t)), await i(), Se(Ce(e, t)), ct(i);
}
async function mt(e) {
	return (await ht(e)).map((e) => e.prop);
}
async function ht(e) {
	let t = lt.game.modules.get("plutonium")?.api;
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
// src/rules/kernel/frame/actor-state.ts
async function gt(e, t, n) {
	let r = await y(e, t);
	if (r.problems.length) return {
		view: null,
		choices: {},
		problems: r.problems
	};
	let i = e.toObject();
	return await _t(e, n), {
		view: i,
		choices: r.choices,
		problems: []
	};
}
async function _t(e, t) {
	if (t) {
		t.actor && Object.keys(t.actor).length && await e.update(t.actor);
		for (let [n, r] of Object.entries(t.items ?? {})) {
			let t = f([...e.items], n);
			if (!t) throw Error(`状态差别指向的物品在重建结果里不存在：${n}`);
			await t.update(r);
		}
		for (let n of t.itemAdded ?? []) e.items.get(n._id) || await e.createEmbeddedDocuments("Item", [n], { keepId: !0 });
		for (let n of t.itemRemoved ?? []) {
			let t = f([...e.items], n);
			t?._id && await e.deleteEmbeddedDocuments("Item", [t._id]);
		}
		for (let [n, r] of Object.entries(t.effects ?? {})) {
			let t = e.effects.get(n);
			if (!t) throw Error(`状态差别指向的效果在重建结果里不存在：${n}`);
			await t.update(r);
		}
		for (let n of t.effectAdded ?? []) e.effects.get(n._id) || await e.createEmbeddedDocuments("ActiveEffect", [n], { keepId: !0 });
		for (let n of t.effectRemoved ?? []) await e.deleteEmbeddedDocuments("ActiveEffect", [n]);
	}
}
// src/rules/kernel/frame/commands-monsters.ts
var vt = globalThis;
function yt(e) {
	return Object.fromEntries(Object.entries(e.abilities ?? {}).map(([e, t]) => [e, {
		value: t.value ?? null,
		mod: t.mod ?? null,
		save: t.save?.value ?? t.save ?? null,
		proficient: t.proficient ?? null
	}]));
}
function bt(e) {
	return Object.fromEntries(Object.entries(e.skills ?? {}).map(([e, t]) => [e, {
		total: t.total ?? null,
		passive: t.passive ?? null,
		proficient: t.proficient ?? null
	}]));
}
function xt(e) {
	return e ? Array.isArray(e) ? e : typeof e[Symbol.iterator] == "function" ? [...e] : Object.values(e) : [];
}
function St(e) {
	return {
		id: e.id ?? e._id ?? null,
		name: e.name,
		type: e.type,
		activities: xt(e.system?.activities).map((e) => ({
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
function Ct(e) {
	let t = e.toObject ? e.toObject() : e, n = e.system ?? t.system ?? {}, r = e.items?.contents ?? e.items ?? t.items ?? [];
	return {
		name: e.name ?? t.name,
		type: e.type ?? t.type,
		ac: n.attributes?.ac?.value ?? null,
		hp: n.attributes?.hp ? {
			value: n.attributes.hp.value ?? null,
			max: n.attributes.hp.max ?? null
		} : null,
		abilities: yt(n),
		skills: bt(n),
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
		items: [...r].map(St),
		validation: e.validationFailures ?? []
	};
}
async function wt(e) {
	let t = await w("monster", e);
	return {
		status: "complete",
		entity: {
			name: e.name,
			source: e.source
		},
		...Ct(t)
	};
}
function Tt(e) {
	return {
		importMonster: (t) => e([], async () => wt(t)),
		importMonsters: (t) => e([], async () => {
			let e = [];
			for (let n of t) try {
				e.push(await wt(n));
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
			e = t.data ? structuredClone(t.data) : await w("monster", t.entry), delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = vt.CONFIG.Actor.documentClass, r = t.id ? await n.create({
				...e,
				_id: t.id,
				name: t.name
			}, { keepId: !0 }) : await n.create({
				...e,
				name: t.name
			}), i = r.toObject();
			return await _t(r, t.state), {
				status: "complete",
				id: r.id,
				...Ct(r),
				data: r.toObject(),
				base: i
			};
		}),
		importMonsterData: (t) => e([], async () => ({
			status: "complete",
			data: await w("monster", t)
		})),
		createActorFromData: (t) => e([], async () => {
			let e = structuredClone(t);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = await vt.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				...Ct(n)
			};
		}),
		importMonsterActor: (t) => e([], async () => {
			let e = await w("monster", t);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = await vt.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				...Ct(n)
			};
		})
	};
}
// src/rules/kernel/frame/system-text.ts
var Et = globalThis, Dt = null, Ot = /* @__PURE__ */ new Map(), kt = (e) => e.trim().toLowerCase();
function At() {
	let e = Et.game.i18n;
	if (Dt === e) return;
	Dt = e, Ot.clear();
	let t = (e, n = []) => {
		for (let [r, i] of Object.entries(e ?? {})) {
			let e = [...n, r];
			if (typeof i == "string") {
				let t = kt(i);
				Ot.set(t, [...Ot.get(t) ?? [], e.join(".")]);
			} else i && typeof i == "object" && t(i, e);
		}
	};
	t(e.translations), t(e._fallback);
}
function T(e, t) {
	At();
	let n = Et.game.i18n, r = (t ? [t] : [...new Set(Ot.get(kt(e)) ?? [])]).filter((e) => n.has(e)), i = new Set(r.map((e) => n.localize(e)));
	if (r.length && i.size === 1) return {
		$t: "system",
		key: r[0],
		text: e
	};
	let a = e.split("、");
	return a.length > 1 ? b(a.map((e) => T(e)), "、") : d(e, null);
}
function jt(e) {
	return {
		$t: "system",
		key: `TRPGAssistant.UpstreamText.${ne(kt(e)).slice(0, 24)}`,
		text: e
	};
}
function E(e) {
	let t = Et.game.i18n;
	return t.has(e) ? {
		$t: "system",
		key: e,
		text: t.localize(e)
	} : null;
}
function Mt(e, t) {
	return e.reduceRight((e, n) => ({
		$t: "system",
		key: n,
		text: t,
		...e ? { fallback: e } : {}
	}), null);
}
var Nt = "TRPGAssistant.UpstreamSource.", Pt = null, Ft = [];
function It() {
	let e = Et.game.i18n;
	if (Pt === e) return Ft;
	Pt = e;
	let t = Et.foundry?.utils?.flattenObject?.(e.translations ?? {}) ?? {};
	return Ft = Object.entries(t).filter(([e, t]) => e.startsWith(Nt) && typeof t == "string" && t.includes("{}")).map(([e, t]) => ({
		key: `TRPGAssistant.UpstreamText.${e.slice(29)}`,
		pattern: RegExp(`^${String(t).trim().split("{}").map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "i")
	})), Ft;
}
function Lt(e) {
	let t = e.trim(), n = jt(t);
	if (Et.game.i18n.has(n.key)) return n;
	for (let e of It()) {
		let n = e.pattern.exec(t);
		if (n && Et.game.i18n.has(e.key)) return {
			$t: "system",
			key: e.key,
			text: t,
			args: n.slice(1).map((e) => m(e))
		};
	}
	return T(t);
}
var D = (e) => typeof e == "string" && e.trim() ? Lt(e) : null, Rt = globalThis, zt = (e) => e ? Rt.game.i18n.localize(e) : null, Bt = (e) => {
	let t = [...new Set(e.filter((e) => !!e))];
	return t.length ? t.join("、") : null;
};
function Vt(e) {
	let t = Rt.CONFIG?.DND5E?.[e] ?? {}, n = (e) => zt(typeof e == "string" ? e : e?.label) ?? "";
	return Object.fromEntries(Object.entries(t).map(([e, t]) => [e, n(t) || e]));
}
function Ht(e) {
	return zt(e ? Rt.CONFIG?.DND5E?.traits?.[e]?.labels?.title : void 0);
}
function Ut(e) {
	return e && e !== "default" ? zt(Rt.CONFIG?.DND5E?.traitModes?.[e]?.label) : null;
}
function Wt(e) {
	let t = Rt.dnd5e?.documents?.Trait;
	if (!e?.length || !t) return null;
	let n = e.join(".");
	return Object.keys(Rt.CONFIG?.DND5E?.traits ?? {}).find((e) => t.actorKeyPath(e) === n) ?? null;
}
function Gt(e) {
	let t = Wt(e);
	if (t) return Ht(t);
	let n = e?.at(-1), r = Wt(e?.slice(0, -1));
	return r && n && Rt.CONFIG.DND5E.traits[r][n] === !0 ? Ut(n) : null;
}
function Kt(e) {
	return Bt([...new Set([...e].map((e) => String(e).split(":")[0]).filter(Boolean))].map(Ht));
}
function qt(e, t = [], n = []) {
	let r = e._subComps?.[0]?._getAllPossibleProps?.() ?? [];
	return Gt(e._propPathActorExistingProficiencies) || Ut(e._prop) || Bt(r.map((n) => Gt(t.find((t) => t !== e && t._prop === n)?._propPathActorExistingProficiencies))) || Kt(n);
}
function Jt(e) {
	let t = e.configuration ?? {};
	return Ut(t.mode) || (t.type ? Ht(t.type) : Kt([...t.grants ?? [], ...[...t.choices ?? []].flatMap((e) => [...e?.pool ?? []])]));
}
// src/rules/kernel/frame/asi.ts
var Yt = globalThis;
function Xt(e) {
	let t = e.configuration ?? {}, n = Number(t.points) || 0;
	return {
		points: n,
		cap: Number(t.cap) || n,
		fixed: Object.fromEntries(Object.entries(t.fixed ?? {}).filter(([, e]) => e)),
		locked: /* @__PURE__ */ new Set([...t.locked ?? []])
	};
}
function Zt(e, t) {
	let n = Xt(e), r = {}, i = 0;
	for (let [e, a] of Object.entries(t ?? {})) if (a) {
		if (!Number.isInteger(a) || a < 0 || a > n.cap || n.locked.has(e) || !(e in (Yt.CONFIG?.DND5E?.abilities ?? {}))) return null;
		r[e] = a, i += a;
	}
	return i <= n.points ? r : null;
}
function Qt(e, t) {
	let n = Xt(e);
	if (!n.points) return null;
	let r = Zt(e, t?.chosen) ?? {}, i = n.points - Object.values(r).reduce((e, t) => e + t, 0), a = Vt("abilities");
	return {
		kind: "asi",
		points: n.points,
		cap: n.cap,
		left: i,
		rows: Object.keys(a).map((e) => {
			let t = r[e] ?? 0;
			return {
				key: e,
				label: T(a[e]),
				fixed: n.fixed[e] ?? 0,
				chosen: t,
				canAdd: !n.locked.has(e) && i > 0 && t < n.cap,
				canRemove: t > 0
			};
		})
	};
}
function $t(e, t) {
	if (t.assignments && !t.chosen) return {
		type: "asi",
		assignments: t.assignments
	};
	let n = Zt(e, t.chosen);
	if (!n) return null;
	let r = { ...Xt(e).fixed };
	for (let [e, t] of Object.entries(n)) r[e] = (r[e] ?? 0) + t;
	return {
		type: "asi",
		assignments: r
	};
}
// src/rules/kernel/frame/actor-types.ts
var en = globalThis, tn = "character";
async function nn(e, t) {
	let n = Object.keys(en.game.system?.documentTypes?.Actor ?? {}), r = (e) => {
		let t = en.CONFIG?.Actor?.typeLabels?.[e] ?? `TYPES.Actor.${e}`;
		return en.game.i18n?.localize?.(t) ?? e;
	}, i = await ht([e]), a = /* @__PURE__ */ new Set();
	if (i.some((e) => e.folderType === "Actor")) for (let n of t) {
		let t = await w(e, n);
		typeof t?.type == "string" && a.add(t.type);
	}
	return {
		declared: n.map((e) => ({
			type: e,
			label: r(e)
		})),
		fromStore: [...a],
		build: tn
	};
}
// src/rules/kernel/frame/commands-restore.ts
async function rn(e, t, n = []) {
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
var an = globalThis;
async function on(e) {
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
async function sn(e) {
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
		let e = an.game.packs.get("dnd5e.subclasses");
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
		for (let n of Object.keys(e.actor?.system?.abilities ?? t.actor?.system?.abilities ?? an.CONFIG?.DND5E?.abilities ?? {})) {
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
var O = globalThis, cn = (e) => O.DataUtil.proxy.getUid("item", e), ln = (e, t, n) => o(e, {
	propDroppable: "item",
	source: t,
	hash: n
}), un = (e) => {
	let [t, n] = e.split("|");
	return O.UrlUtil.URL_TO_HASH_BUILDER[O.UrlUtil.PG_ITEMS]({
		name: t,
		source: n
	});
}, dn = (e) => {
	let t = O.UrlUtil.URL_TO_HASH_BUILDER[O.UrlUtil.PG_ITEMS](e);
	return {
		uid: cn(e),
		name: ln(e.name, e.source, t),
		source: e.source,
		hash: t
	};
}, fn = (e) => O.Renderer.stripTags(e).toTitleCase(), pn = [
	"pCacheAndGetAllSite",
	"pCacheAndGetAllPrerelease",
	"pCacheAndGetAllBrew"
], mn = null;
function hn() {
	if (mn) return mn;
	let e = Promise.all(pn.map(async (e) => await O.DataLoader[e]("item") ?? [])).then((e) => e.flat());
	return mn = e, e.catch(() => {
		mn === e && (mn = null);
	}), e;
}
var gn = [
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
], _n = async () => {
	let e = await hn(), t = C?.CompendiumCacheUtil, n = /* @__PURE__ */ new Map();
	for (let e of gn) for (let r of t?.getAdditionalDataCompendiums?.({ entityType: e }) ?? []) n.set(r.collection, r);
	for (let e of n.values()) await new Promise((e) => setTimeout(e, 0)), await t.pGetCompendiumData(e, { isContent: !0 });
	return e.length;
}, vn = (e) => {
	let t = C?.EQUIPMENT_TYPE_EXPANDERS;
	return t && Object.hasOwn(t, e) ? t[e] : null;
};
function yn(e) {
	let t = `TRPGAssistant.EquipmentType.${e}`, n = O.game.i18n.localize(t);
	return n === t ? d(String(vn(e)?.name ?? e), null) : T(n);
}
async function bn(e) {
	let t = vn(e);
	if (!t) return [];
	let n = (await hn()).filter((e) => C.UtilEntityItem.isStartingEquipmentItem(e));
	return t._getAvailableItems({ itemDatas: n }).sort((e, t) => String(e.name).localeCompare(String(t.name))).map(dn);
}
var xn = (e) => {
	let t = e?.startingEquipment;
	return Array.isArray(t) ? t : Array.isArray(t?.defaultData) ? t.defaultData : [];
};
function Sn(e) {
	let t = e?.startingEquipment?.goldAlternative;
	if (!t) return null;
	let n = /{@dice ([^|]+)/.exec(t);
	return n ? n[1].replace(/×/g, "*") : Number.isNaN(Number(`${t}`.trim())) ? null : `${t}`.trim();
}
async function Cn(e) {
	let t = async (e) => {
		let [t, n] = e.split("|"), r = await O.DataLoader.pCacheAndGetHash(O.UrlUtil.PG_ITEMS, un(e));
		return {
			uid: e,
			name: ln(r?.name ?? t, r?.source ?? n, un(e)),
			source: r?.source ?? n,
			hash: un(e),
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
		...e.displayName ? { displayName: u(fn(e.displayName)) } : {},
		...e.containsValue ? { cp: e.containsValue } : {}
	};
	let n = e.equipmentTypes ?? (e.equipmentType ? [e.equipmentType] : []);
	if (n.length) {
		if (!n.every(vn)) return { unsupported: n.filter((e) => !vn(e)).join("、") };
		let t = /* @__PURE__ */ new Set(), r = (await Promise.all(n.map(bn))).flat().filter((e) => !t.has(e.uid) && !!t.add(e.uid));
		return r.length ? {
			raw: e,
			kind: "category",
			quantity: e.quantity || 1,
			types: n,
			typeNames: n.map(yn),
			candidates: r
		} : null;
	}
	return e.special ? {
		raw: e,
		kind: "special",
		quantity: e.quantity || 1,
		text: u(fn(e.special)),
		...e.containsValue ? { cp: e.containsValue } : {}
	} : e.value ? {
		raw: e,
		kind: "value",
		quantity: 1,
		cp: e.value
	} : { unsupported: JSON.stringify(e).slice(0, 120) };
}
async function wn(e) {
	let t = [], n = [], i = xn(e.entry);
	for (let a = 0; a < i.length; a++) {
		let o = [];
		for (let [t, s] of Object.entries(i[a])) {
			let i = await Promise.all(s.map(Cn));
			for (let t of i) t && "unsupported" in t && n.push(r("{0}：{1}", u(String(e.entry.name)), m(t.unsupported)));
			let a = i.flatMap((e, t) => e && !("unsupported" in e) ? [{
				...e,
				index: t
			}] : []);
			a.length && o.push({
				key: t,
				entries: a
			});
		}
		o.length && t.push({
			index: a,
			choices: o
		});
	}
	let a = Sn(e.entry);
	return {
		refKey: e.refKey,
		prop: e.prop,
		name: u(String(e.entry.name)),
		source: e.entry.source,
		groups: t,
		unsupported: n,
		goldExpression: a,
		goldCoin: a ? "gp" : null
	};
}
function Tn(e, t, n = /* @__PURE__ */ new Set()) {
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
	return xn(e.entry).forEach((e, r) => {
		let o = Object.keys(e), s = t?.choice?.[String(r)] ?? (o.length === 1 ? o[0] : void 0);
		s !== void 0 && Array.isArray(e[s]) && e[s].forEach((e, o) => {
			if (typeof e == "string") return a(e, void 0, 1);
			if (e.item) return e.containsValue && !n.has(e.item) && (i += e.containsValue), a(e.item, void 0, e.quantity || 1, e.displayName ? fn(e.displayName) : void 0);
			if (e.equipmentType || e.equipmentTypes) for (let n = 0; n < (e.quantity || 1); n++) {
				let e = t?.pick?.[`${r}.${s}.${o}.${n}`];
				e && a(e, void 0, 1);
			}
			else {
				if (e.special) return e.containsValue && (i += e.containsValue), a(void 0, fn(e.special), e.quantity || 1);
				e.value && (i += e.value);
			}
		});
	}), {
		granted: r,
		cp: i
	};
}
function En(e) {
	let t = O.CONFIG.DND5E.currencies, n = t.cp?.conversion ?? 100, r = Object.entries(t).filter(([, e]) => e.conversion != null && e.conversion > 0).map(([e, t]) => ({
		coin: e,
		mult: t.conversion / n
	})).sort((e, t) => t.mult - e.mult), i = O.CurrencyUtil.doSimplifyCoins({ cp: e }, { currencyConversionTable: r });
	return Object.fromEntries(Object.keys(t).map((e) => [e, i[e] || 0]));
}
async function Dn(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0;
	for (let s of e) {
		let { granted: e, cp: c } = Tn(s, t[s.refKey], new Set(n[s.refKey] ?? []));
		o += c;
		for (let t of e) {
			let e;
			if (t.special) e = {
				name: t.special,
				source: t.source,
				page: t.page,
				type: O.Parser.ITM_TYP__OTHER,
				rarity: "unknown"
			};
			else if (e = await O.DataLoader.pCacheAndGetHash(O.UrlUtil.PG_ITEMS, un(t.uid)), !e) {
				a.push(t.uid);
				continue;
			}
			let n = await w("item", e);
			n.system = {
				...n.system,
				quantity: t.quantity
			}, t.displayName && (n.name = t.displayName), t.special ? (delete n.flags?.plutonium, i.push(n)) : r.push({ data: n });
		}
	}
	return {
		equipment: r,
		specials: i,
		currency: o > 0 ? En(o) : null,
		skipped: a
	};
}
async function On(e, t, n = {}) {
	let r = [], i = 0;
	for (let a of e) {
		let { granted: e, cp: o } = Tn(a, t[a.refKey], new Set(n[a.refKey] ?? []));
		i += o;
		let s = [];
		for (let t of e) {
			if (t.special) {
				s.push({
					name: u(t.special),
					special: !0,
					quantity: t.quantity
				});
				continue;
			}
			let e = await O.DataLoader.pCacheAndGetHash(O.UrlUtil.PG_ITEMS, un(t.uid)), n = e ? O.UrlUtil.URL_TO_HASH_BUILDER[O.UrlUtil.PG_ITEMS](e) : void 0;
			s.push(e ? {
				uid: t.uid,
				name: ln(e.name, e.source, n),
				source: e.source,
				hash: n,
				quantity: t.quantity,
				...t.displayName ? { displayName: u(t.displayName) } : {}
			} : {
				uid: t.uid,
				name: m(t.uid),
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
		currency: i > 0 ? En(i) : null
	};
}
function kn(e) {
	return {
		startingEquipment: (t) => e([], async () => ({
			sections: await Promise.all(t.map(wn)),
			coins: [...O.Parser?.COIN_ABVS ?? []]
		})),
		startingPreview: (t, n, r) => e([], async () => On(t, n, r))
	};
}
// src/rules/kernel/frame/author-ids.ts
var An = globalThis, jn = /* @__PURE__ */ new Set([
	"skills",
	"tool",
	"saves"
]);
function Mn(e, t) {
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
async function Nn(e) {
	let t = new Set(e);
	if (!t.size) return {};
	let n = C, r = An.dnd5e?.documents?.Trait;
	if (!n || !r) return {};
	let i = n.Charactermancer_OtherProficiencySelect, a = await n.Charactermancer_AvailableProficiencyManager.pGetInstance(), o = new An.CONFIG.Actor.documentClass({
		name: "Author ids",
		type: tn
	}), s = {};
	for (let e of t) try {
		let t = e.split(":")[0], n = r.changeKeyPath(e);
		if (!n) continue;
		let c = e.split(":").pop(), l = o.clone(An.foundry.utils.expandObject({ [n]: jn.has(t) ? 1 : [c] })), u = i.getExisting(i.getExistingFvttFromActor(l), { availableProficiencyManager: a }), d = Object.entries(u ?? {}).flatMap(([e, t]) => Object.entries(t ?? {}).filter(([e, t]) => e !== "other" && t).map(([t]) => ({
			prop: e,
			name: t
		}))).flatMap((e) => {
			let t = i._getRenderedStatic({
				...e,
				availableProficiencyManager: a
			}), n = typeof t == "string" ? Mn(t, An.UrlUtil.PAGE_TO_PROPS ?? {}) : null;
			return n ? [n] : [];
		});
		d.length && (s[e] = d);
	} catch (t) {
		console.warn("[trpg-assistant] 作者编号换不出", e, t);
	}
	return s;
}
// src/rules/kernel/frame/proficiency-text.ts
var Pn = globalThis;
function Fn(t, n, r) {
	if (Pn.Renderer.generic.getMappedAnyProficiency({
		keyAny: r.name,
		countRaw: 1
	})) return e(r.name, 1);
	let a = t.Charactermancer_OtherProficiencySelect._getRenderedStatic({
		...r,
		availableProficiencyManager: n
	}), s = typeof a == "string" ? Mn(a, Pn.UrlUtil.PAGE_TO_PROPS) : null;
	return s ? o(r.name, s, !0) : i(r.name, [r.name], T(r.name));
}
function In(e, t, n) {
	let r = n.map((n) => Fn(e, t, n));
	return r.map((e, t) => e.$t === "value" ? {
		...e,
		group: n.filter((e, i) => e.prop === n[t].prop && r[i].$t === "value").map((e) => e.name)
	} : e);
}
// src/rules/kernel/frame/trait-plans.ts
var Ln = globalThis;
function Rn(e, t, n, r, i) {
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
var zn = (e) => ({
	propDroppable: "item",
	source: e.source,
	hash: Ln.UrlUtil.URL_TO_HASH_BUILDER[Ln.UrlUtil.PG_ITEMS](e)
});
function Bn(e, t, n, r, i) {
	return (n.choose ?? []).map((n, a) => {
		if (n.fromFilter) {
			let { propState: e } = t._getPropsChooseFromFilter({
				ixChoose: a,
				ixCount: 0
			}), r = t._modalFilterItemsFvtt.getEntitiesMatchingFilterExpression({ filterExpression: n.fromFilter });
			return {
				count: n.count,
				options: r.filter((e) => !i || i.has(`${e.name}|${e.source}`.toLowerCase())).map((r) => Rn(t, e, {
					prop: n.prop,
					name: Ln.DataUtil.generic.getUid(r)
				}, r.name, o(r.name, zn(r), !0)))
			};
		}
		let { propState: s } = t._getPropsChooseFrom({ ixChoose: a }), c = t._getChooseFromGroupMeta(n), l = e.ComponentUiUtil.getMetaWrpMultipleChoice(t, s, {
			count: n.count,
			...c?.valueGroups ? { valueGroups: c.valueGroups } : { values: n.from },
			fnDisplay: () => ""
		});
		r.push(l.cleanup);
		let u = c?.valueGroupsFlat ?? n.from, d = In(e, t._availableProficiencyManager, u);
		return {
			count: n.count,
			hints: c?.valueGroups?.map((e) => e.text).filter(Boolean),
			options: l.rowMetas.map((e, n) => Rn(t, e.propIsActive, !0, u[n]?.name ?? String(n + 1), d[n]))
		};
	});
}
function Vn(e, t, n, r) {
	t._stgGroup = e.veE(document.createElement("div"));
	let i = [];
	return t._render_renderPtChooseAnyProficient = ({ profSet: e, propProfSet: n, propIxProps: r, fnGetValues: a }) => {
		let o = t._getProps(n, 0)[r], s = a().map((e) => Rn(t, o, e, e));
		i.push({
			count: Number(e[n] || 1),
			options: s
		});
	}, t._hk_ixSet_renderPts(n), r.push(() => t._lastMeta.cleanup()), i;
}
function Hn(e, t) {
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
async function Un(e, t, n, r) {
	let i = {}, a = await n._subComps[0].pGetFormData();
	await e.Charactermancer_FeatureOptionsSelect.pDoApplyProficiencyFormDataToActorUpdate(t, i, { data: { [n._propFormDatas]: [a] } });
	let o = Ln.dnd5e.documents.Trait, s = Object.keys(Ln.CONFIG.DND5E.traits).filter((e) => Ln.foundry.utils.hasProperty(i, o.actorKeyPath(e))), c = t.clone(i), l = /* @__PURE__ */ new Set(), u = [];
	for (let e of s) {
		let n = o.actorKeyPath(e), a = Ln.foundry.utils.getProperty(i, n)?.custom;
		a && u.push({
			label: String(a),
			text: T(String(a))
		});
		let s = await o.actorValues(t, e), d = await o.actorValues(c, e);
		for (let [e, t] of Object.entries(d)) t === r && s[e] !== r && l.add(e);
	}
	return {
		keys: l,
		notes: u
	};
}
async function Wn(e, t, n, r, a, s, c) {
	let l = c ? 2 : 1, u = await Un(e, t, n, l), d = [], f = [...u.notes], p = /* @__PURE__ */ new Map();
	for (let a of r) {
		let r = /* @__PURE__ */ new Set();
		for (let s of a.options) {
			let c = s.text ?? i(s.label, a.options.map((e) => e.label), T(s.label));
			s.select();
			try {
				let i = [...(await Un(e, t, n, l)).keys].filter((e) => !u.keys.has(e));
				if (i.length === 1) {
					let e = i[0];
					r.add(e);
					let t = p.get(e);
					p.set(e, t?.$t === "name" && c.$t === "name" ? o(s.label, [...t.ids, ...c.ids], !0) : c);
				} else s.label && f.push({
					label: s.label,
					text: c
				});
			} finally {
				s.clear();
			}
		}
		r.size >= a.count || c && !a.options.length ? d.push({
			count: a.count,
			pool: [...r].sort()
		}) : a.options.length && f.push(...a.options.filter((e) => e.label).map((e) => ({
			label: e.label,
			text: e.text ?? i(e.label, a.options.map((e) => e.label), T(e.label))
		})));
	}
	return {
		index: a,
		extended: s,
		mode: c ? u.keys.size ? "forcedExpertise" : "expertise" : "default",
		grants: [...u.keys].sort(),
		choices: d,
		names: p,
		hints: [...new Set(r.flatMap((e) => e.hints ?? []))],
		withheld: f
	};
}
async function Gn(e, t, n, r, i) {
	let a = n._subComps[0];
	if (a instanceof e.Charactermancer_ImmResVulnSelect) {
		let r = Hn(e, a);
		return r ? [await Wn(e, t, n, r, 0, !1, !1)] : [];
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
			let d = o ? Vn(e, a, r, l) : Bn(e, a, r, l, i);
			c.push(await Wn(e, s, n, d, t, u, o));
		} finally {
			for (let e of l) e();
		}
	}
	return c;
}
// src/rules/kernel/frame/author-text.ts
var Kn = globalThis, qn = ["Renderer"], Jn = 8, Yn = null;
function Xn() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new WeakSet(), n = (r, i) => {
		if (typeof r == "string") {
			let t = e.get(r) ?? [];
			t.push(i), e.set(r, t);
		} else if (!(!r || typeof r != "object" && typeof r != "function" || t.has(r) || i.length > Jn)) {
			t.add(r);
			for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) "value" in t && e !== "prototype" && n(t.value, [...i, e]);
		}
	};
	for (let e of qn) n(Kn[e], [e]);
	return e;
}
function Zn(e) {
	if (!e) return null;
	Yn ??= Xn();
	let t = Yn.get(e);
	return t?.length === 1 ? t[0] : null;
}
// src/rules/kernel/frame/build-traits.ts
var Qn = globalThis, $n = "P6Tr", er = (e) => typeof e == "string" && /^P6Tr[0-9a-f]{12}$/.test(e), tr = (...e) => $n + te(e).slice(0, 12);
function nr(e, t) {
	return ge(`build-traits:check:${e?._id}`, () => rr(e, t));
}
async function rr(e, t) {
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
var ir = (e) => e.type === "Trait" && !e.configuration?.grants?.length && !e.configuration?.grants?.size && !e.configuration?.choices?.length;
async function ar(e, t, n) {
	let r = Qn.dnd5e.documents.Trait, i = Object.values(e.system?.advancement ?? {}).filter((e) => e.type === "Trait" && !ir(e) && (e.level ?? 0) === t && (!e.classRestriction || e.classRestriction === (n ? "secondary" : "primary")));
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
function or(e, t) {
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
async function sr(e, t, n, r, i) {
	let a = e.clone(), o = new Qn.CONFIG.Item.documentClass({
		...t,
		system: {
			...t.system,
			advancement: n
		}
	}, { parent: a });
	for (let e of o.advancement.byType.Trait ?? []) {
		if (e.configuration.mode !== "default" || e.level !== i) continue;
		let t = r.previous?.find((t) => t.id === e.id)?.data, n = r.picks?.find((t) => t.id === e.id)?.value, a = await rr(e, t ?? n);
		a?.chosen.length && await e.apply(i, a);
	}
	return a;
}
var cr = (e) => d(e, Zn(e)), lr = (e, t, n = []) => {
	let r = qt(e, t, n);
	return r ? T(r) : cr(String(e._title || e._subComps[0]?.modalTitle || e._prop));
}, ur = (e) => [...new Map(e.map((e) => [JSON.stringify(e), e])).values()];
function dr(e, t, n, r, i = {}) {
	return ge(`build-traits:fill:${n}:${r}`, () => fr(e, t, n, r, i));
}
async function fr(e, t, n, i, a) {
	let { replay: o, picks: s, plans: c, actor: l, scope: u, expertise: d } = a;
	if (!t.entry) return [];
	let f = C;
	if (!f) return [r("当前 Plutonium 版本缺少已验证的建卡接线")];
	let p = +(t.prop === "class"), m = t.prop === "class" ? f.Charactermancer_Class_Util.getStandardProficiencies(i ? t.entry.multiclassing?.proficienciesGained ?? {} : {
		proficiency: t.entry.proficiency,
		...t.entry.startingProficiencies
	}) : structuredClone(t.entry), h = new Qn.CONFIG.Actor.documentClass({
		name: "Trait preview",
		type: tn
	}), g = [{ entity: m }], _ = await f.Charactermancer_AvailableProficiencyManager.pGetInstance(), v = new f.Charactermancer_FeatureOptionsSelect({
		actor: h,
		optionsSet: g,
		level: p,
		modalFilterSpells: {},
		availableProficiencyManager: _
	}), y = v._subCompManagers.filter((e) => e instanceof f.CharactermancerFeatureSubCompManagerProficiencyOtherBase), ee = await ar(e, p, i), ne = it(t.data ?? e), re = /* @__PURE__ */ new Set(), ie = [], ae = {};
	try {
		for (let _ of y) try {
			if (await _._pInitSubComp({
				ix: 0,
				selectedLinkedEntityInfos: g
			}), !_._subComps[0]) continue;
			let v = l && _._subComps[0] instanceof f.Charactermancer_ExpertiseSelect, oe = v ? await sr(l, e, {
				...Object.fromEntries(Object.entries(e.system?.advancement ?? {}).filter(([e]) => !re.has(e))),
				...ae
			}, a, p) : l, se = await Gn(f, h, _, oe, u);
			if (!se.length) {
				ie.push(lr(_, y));
				continue;
			}
			let ce = se.map(({ index: e }) => tr(n, _._prop, p, i, "author-plan", e)), le = o ?? s?.map((e) => e.id), ue = ce.findIndex((e) => le?.includes(e)), de = ue < 0 ? 0 : ue, x = se[de];
			if (x.extended && o && ue < 0) continue;
			let fe = se.map((e, t) => ({
				id: ce[t],
				label: e.choices.length ? b(e.choices.map((e) => r(`{0} ×${e.count}`, Kt(e.pool) ? T(Kt(e.pool)) : lr(_, y))), " + ") : Kt(e.grants) ? T(Kt(e.grants)) : lr(_, y)
			})), pe = [...new Map(x.withheld.map((e) => [e.label, e])).values()].sort((e, t) => e.label.localeCompare(t.label));
			pe.length && ie.push(r("{0}（暂时无法加到人物卡：{1}）", lr(_, y), b(pe.map((e) => e.text ?? cr(e.label)), "、")));
			let me = te(m[_._prop] || m.entryData?.[_._prop]), he = ee.filter((e) => e.mode === x.mode), ge = he.filter(({ id: e }) => ne[e]?.field === _._prop && ne[e]?.input === me), _e = new Set(ge.flatMap((e) => e.grants)), ve = ge.flatMap((e) => e.slots), ye = _e.size === x.grants.length && x.grants.every((e) => _e.has(e)) && ve.length === x.choices.length && or(x.choices, ve)?.length === 0, be = tr(n, _._prop, p, i, "origin"), xe = ve.length > 0 && !ye && !x.withheld.length && (!o || o.includes(x.extended ? ce[de] : be)), Se = xe ? he.filter((e) => !ge.includes(e)) : he, Ce = new Set(Se.flatMap((e) => e.grants)), we = Se.flatMap((e) => e.slots), Te = x.grants.filter((e) => !Ce.has(e)), Ee = xe ? x.choices : or(x.choices, we);
			if (xe && x.choices.some((e) => we.some((t) => e.pool.some((e) => t.pool.has(e))))) {
				ie.push(r("{0}（与资料附带的进阶重叠，已保留原进阶）", lr(_, y)));
				continue;
			}
			if (!Ee) {
				ie.push(lr(_, y));
				continue;
			}
			if (!Te.length && !Ee.length) {
				for (let e of ge) c?.set(e.id, {
					choices: [],
					names: x.names
				});
				continue;
			}
			if (xe) for (let e of ge) re.add(e.id);
			let S = x.extended ? ce[de] : xe ? be : tr(n, _._prop, p, i);
			if (c?.set(S, {
				choices: fe.length > 1 ? fe : [],
				names: x.names
			}), ae[S] = {
				_id: S,
				type: "Trait",
				level: p,
				...t.prop === "class" ? { classRestriction: i ? "secondary" : "primary" } : {},
				...xe && x.hints.length ? { hint: x.hints.join("\n") } : {},
				configuration: {
					mode: x.mode,
					grants: Te,
					choices: Ee,
					allowReplacements: !1
				},
				value: {}
			}, v && d) {
				let t = new Qn.CONFIG.Item.documentClass({
					...e,
					system: {
						...e.system,
						advancement: { [S]: ae[S] }
					}
				}, { parent: oe });
				d.set(S, t.advancement.byId[S]);
			}
		} catch (e) {
			console.warn("[trpg-assistant] 建卡进阶暂无法处理", n, _._prop, e), ie.push(lr(_, y));
		}
	} finally {
		v.unregisterSourceTracking();
	}
	if (e.system) {
		let t = Object.fromEntries(Object.entries(e.system.advancement ?? {}).filter(([e, t]) => !re.has(e) && !ir(t)));
		e.system.advancement = {
			...t,
			...ae
		};
	}
	return ur(ie);
}
// src/rules/kernel/frame/import-grants.ts
var pr = "tavern-trpg", mr = (e) => C.UtilDocumentItem.getNameAsIdentifier(e), hr = (e) => e.flags?.[pr]?.grants ?? [];
async function gr(e, t, n, r, i) {
	let a = r.filter((t) => {
		let n = e.items.get(t)?.type;
		return n && n !== "class" && n !== "subclass";
	});
	a.length && n.length && await e.update({ [`flags.${pr}.grants`]: [...hr(e), {
		cls: t,
		levels: [...n].sort((e, t) => e - t),
		items: a,
		...i ? { sub: i } : {}
	}] });
}
async function k(e, t, n, r = !1, i = Infinity, a) {
	let o = hr(e), s = o.filter((e) => e.cls === t && (a === void 0 || e.sub === a) && Math.min(...e.levels) > n && Math.max(...e.levels) <= i);
	if (!s.length) return [];
	let c = [...new Set(s.flatMap((e) => e.items))].filter((t) => e.items.get(t));
	return r || (c.length && await e.deleteEmbeddedDocuments("Item", c), await e.update({ [`flags.${pr}.grants`]: o.filter((e) => !s.includes(e)) })), c;
}
// src/rules/kernel/frame/commands-level.ts
var _r = globalThis;
function vr() {
	let e = _r.dnd5e?.applications?.advancement?.AdvancementManager;
	if (!e) throw Error("dnd5e AdvancementManager is not available");
	return e;
}
function yr(e, t, n, r = {}) {
	return vr().forLevelChange(e, t, n, r);
}
function A(e) {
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
function br(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	for (let e of [
		"_id",
		"_key",
		"folder",
		"sort",
		"ownership",
		"_stats"
	]) delete t[e];
	return t.system && "container" in t.system && (t.system.container = null), at(t), t;
}
function xr(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	return t.flags ??= {}, t.flags.plutonium ??= {}, t.flags.plutonium.isStandardDragDrop = !0, t;
}
function Sr(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
function Cr(e) {
	return JSON.parse(JSON.stringify(e, (e, t) => t instanceof Set ? [...t] : t));
}
async function wr(e, t, { strict: n = !1, picks: r, blank: i = !1, expertise: a } = {}) {
	if (!e.steps.length) return { finished: !0 };
	for (let o of e.steps) {
		if (o.automatic || !o.flow) continue;
		let e = o.flow.advancement, s = t?.find((t) => t.id === e.id && t.level === o.flow.level), c = r?.find((t) => t.id === e.id && (t.level ?? null) === (o.flow.level ?? null));
		if (er(e.id)) {
			if (s?.error || n && !s) return {
				finished: !1,
				step: {
					...Tr(o),
					error: s?.error
				}
			};
			let t = await nr(a?.get(e.id) ?? e, s?.data ?? c?.value);
			if (!t) return {
				finished: !1,
				step: {
					...Tr(o),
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
					...Tr(o),
					error: s.error
				}
			};
			o.type = "restore", o.flow.retainedData = s.data, o.automatic = !0;
			continue;
		}
		if (await o.flow.getAutomaticApplicationValue() !== !1) continue;
		if (c) {
			let t = c.value?.type === "asi" ? $t(e, c.value) : c.value;
			if (!t) return {
				finished: !1,
				step: {
					...Tr(o),
					error: "属性提升的选择不合规"
				}
			};
			o.flow.getAutomaticApplicationValue = async () => t;
			continue;
		}
		if (n) return {
			finished: !1,
			step: Tr(o)
		};
		let l = (i ? await on(o.flow) : void 0) ?? await sn(o.flow);
		l !== void 0 && (o.flow.getAutomaticApplicationValue = async () => l);
	}
	let o = new Promise((t) => {
		let n = _r.Hooks.on("dnd5e.advancementManagerComplete", (r) => {
			r === e && (_r.Hooks.off(n), t(!0));
		});
		setTimeout(() => {
			_r.Hooks.off(n), t(!1);
		}, 3e3);
	});
	await e.render();
	let s = await o;
	return s && await fe(), s ? { finished: !0 } : {
		finished: !1,
		step: Tr(e.step)
	};
}
function Tr(e) {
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
async function Er(e) {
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
function Dr(e) {
	return Object.fromEntries(Object.entries(e.system?.abilities ?? {}).map(([e, t]) => [e, t.value]));
}
async function Or(e, t, n, r = {}, { strict: i = !1, seed: a, id: o, picks: s, blank: c = !1, traitScope: l, onManager: u } = {}) {
	a !== void 0 && Se(a);
	let d = await _r.CONFIG.Actor.documentClass.create({
		...o ? { _id: o } : {},
		name: e,
		type: tn,
		system: { details: { level: 1 } }
	}, { keepId: !!o }), f = l ? new Set(l) : void 0, p = Dr(d), m = [];
	for (let e of t) {
		let t = br(e?.data ?? e);
		_r.CONFIG.Item.dataModels[t.type]?.resetData?.(t.system);
		let n = e?.refKey ?? Sr(t), a = n ? r[n] : void 0, o = n && (!i || a?.some((e) => er(e.id))), l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = n ? s?.[n] : void 0, _ = o ? await dr(t, e, n, d.items.some((e) => e.type === "class"), {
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
		let v = [...a ?? [], ...n ? s?.[n] ?? [] : []].find((e) => er(e.id) && !(e.id in (t.system?.advancement ?? {})));
		if (v) return {
			pending: !0,
			step: {
				error: "存档中的建卡步骤已变更",
				id: v.id,
				refKey: n
			},
			built: A(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		let y = vr().forNewItem(d, t, { automaticApplication: !0 });
		await u?.({
			manager: y,
			key: n,
			unsupported: _,
			picks: g,
			traitPlans: l,
			expertise: h
		});
		let ee = await wr(y, a, {
			strict: i,
			blank: c,
			picks: g,
			expertise: h
		});
		if (!ee.finished) return {
			pending: !0,
			step: ee.step,
			built: A(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		d.items.contents.some((e) => e.type === t.type && e.flags?.plutonium?.hash === t.flags?.plutonium?.hash) || await d.createEmbeddedDocuments("Item", [xr(br(t))]);
	}
	return n.length && await d.createEmbeddedDocuments("Item", n.map((e) => xr(br(e?.data ?? e)))), {
		actor: d,
		initial: p,
		missingTraits: m
	};
}
function kr(e, t) {
	return {
		levelUpSteps: (n, r, i = 1) => e([], async () => {
			let e = await Er(yr(t(n), r, i));
			return {
				status: e.length ? "pending" : "complete",
				steps: e
			};
		}, [n]),
		levelUpApply: (n, r, i = 1, a, o) => e([], async () => {
			let e = t(n), s = e.items.get(r);
			if (!s) throw Error(`人物身上没有这件职业（${r}）`);
			let c = String(s.system?.identifier ?? ""), l = Number(s.system?.levels ?? 0) + i, u = yr(e, r, i, { automaticApplication: !0 }), d = await wr(u, a);
			return d.finished ? (i < 0 && c && await k(e, c, l, !1, o ?? Infinity), A(e)) : {
				kernelStatus: "pending",
				reason: u.step ? "awaiting-choice" : "advancement-manager-not-complete",
				step: d.step
			};
		}, [n]),
		captureChoices: (n) => e([], async () => {
			let e = t(n).clone(), r = {};
			for (let t of s(e)) {
				let e = t.item.advancement.byId[t.adv.id];
				try {
					let n = await e.reverse(t.level);
					n != null && (r[t.key] ??= []).push({
						id: t.adv.id,
						type: t.type,
						level: t.level,
						data: Cr(n)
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
			}), A(e);
		}, [n]),
		createActorsFromBase: (t) => e([], async () => {
			let e = _r.CONFIG.Actor.documentClass, n = await e.createDocuments(t.map((e) => ({
				...structuredClone(e.base),
				...e.id ? { _id: e.id } : {}
			})), { keepId: !0 }), r = [];
			for (let i = 0; i < n.length; i++) {
				let a = await gt(n[i], t[i].off, t[i].state);
				if (a.problems.length) return await e.deleteDocuments(n.map((e) => e.id)), {
					kernelStatus: "error",
					problems: a.problems
				};
				r.push({
					id: n[i].id,
					...A(n[i]),
					data: n[i].toObject(),
					base: t[i].base,
					view: a.view,
					offChoices: a.choices
				});
			}
			return r;
		}),
		buildCharacter: (t) => e([], async () => {
			let e = t.seed ?? xe(), n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await w(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment ?? []) r.push({
				data: e.data ?? await w(e.prop, e.entry),
				refKey: e.refKey
			});
			let i = t.starting ? await Dn(t.items.filter((e) => e.entry?.startingEquipment), t.starting, t.startingExcluded) : null, a = await Or(t.name, n, [...r, ...i?.equipment ?? []], t.choices ?? {}, {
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
				...A(a.actor)
			});
		}),
		buildSteps: (t) => e([], async () => {
			let e = _r.CONFIG.Actor.documentClass, n = new e({
				name: "Build preview",
				type: tn,
				system: { details: { level: 1 } }
			}), r = await Er(vr().forNewItem(n, t));
			return {
				status: r.length ? "pending" : "complete",
				steps: r
			};
		}),
		importForBuild: (t, n) => e([], async () => w(t, n)),
		importerProps: mt,
		importerMeta: ht,
		actorTypes: (t, n) => e([], async () => nn(t, n)),
		rebuildCharacter: (t) => e([], async () => {
			let e = t.seed?.trim() || t.name;
			Se(e);
			let n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await w(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment) r.push({
				data: e.data ?? await w(e.prop, e.entry),
				refKey: e.refKey,
				itemId: e.itemId
			});
			let i = await Or(t.name, n, r, t.choices, {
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
			[...i.actor.items].filter((e) => e.type === "class").length > 1 && await rn(i.actor, t.choices, [...t.items, ...t.equipment]);
			let a = i.actor.toObject(), o = await gt(i.actor, t.off, t.state);
			return o.problems.length ? (await i.actor.delete(), {
				kernelStatus: "error",
				problems: o.problems
			}) : {
				id: i.actor.id,
				seed: e,
				...A(i.actor),
				data: i.actor.toObject(),
				base: a,
				view: o.view,
				offChoices: o.choices
			};
		})
	};
}
// src/rules/kernel/frame/origin-guard.ts
function Ar(e) {
	let t = (t) => e.items.filter((e) => e.type === t).length;
	return {
		race: t("race"),
		background: t("background"),
		raceId: String(e.system?.details?.race ?? ""),
		backgroundId: String(e.system?.details?.background ?? "")
	};
}
function jr(e, t, n) {
	let r = Ar(e);
	if (t.race > 0 && r.race === 0 || t.background > 0 && r.background === 0 || t.raceId && !r.raceId && t.race > 0 || t.backgroundId && !r.backgroundId && t.background > 0) throw Error(`${n}会让这个人物的种族 / 背景丢失，已取消，人物没有改动`);
}
// src/rules/kernel/frame/commands-add.ts
var Mr = globalThis;
function Nr(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
async function Pr(e, t) {
	let n = e.items.get(t);
	if (!n) throw Error(`人物身上没有这件：${t}`);
	let r = vr().forDeletedItem(e, t, { automaticApplication: !0 });
	if (r.steps.length) {
		let e = await wr(r, void 0);
		return e.finished ? null : e.step;
	}
	return await n.delete(), null;
}
async function Fr(e, t) {
	let n = e.items.get(t);
	if (n?.type === "class") {
		let t = e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === n.system?.identifier);
		if (t) {
			let n = await Pr(e, t.id);
			if (n) return n;
		}
	}
	return Pr(e, t);
}
function Ir(e, t) {
	return {
		addToActor: (n, r) => e([], async () => {
			let e = t(n), i = e.sheet;
			if (!i?._onDropSingleItem) throw Error(`人物 ${n} 没有官方人物表单实例`);
			let a = [];
			for (let t of r) {
				let n = xr(br(t.data ? structuredClone(t.data) : await w(t.prop, t.entry))), r = new Set(e.items.map((e) => e.id)), o = vr().forNewItem(e, n, { automaticApplication: !0 });
				if (o.steps.length) {
					let e = await wr(o, t.choices, { strict: !1 });
					if (!e.finished) return {
						kernelStatus: "pending",
						reason: "add-step-not-complete",
						step: e.step,
						pending: { step: e.step }
					};
				} else {
					let t = await i._onDropSingleItem({ target: Mr.document.createElement("div") }, n);
					if (t === !1 || t === void 0) continue;
					let r = await e.createEmbeddedDocuments("Item", [t], { keepId: !0 });
					a.push(...r.map((e) => e.toObject()));
				}
				for (let t of e.items) !r.has(t.id) && Nr(t) && a.push(t.toObject());
			}
			return {
				...A(e),
				added: a
			};
		}, [n]),
		removeItem: (n, r) => e([], async () => {
			let e = t(n), i = e.items.get(r);
			if (!i) throw Error(`人物身上没有这件：${r}`);
			let a = i.type, o = String(i.system?.identifier ?? ""), s = String(i.system?.classIdentifier ?? ""), c = String(i.system?.identifier ?? ""), l = Ar(e), u = await Fr(e, r);
			return u ? {
				kernelStatus: "pending",
				reason: "remove-step-not-complete",
				step: u,
				pending: { step: u }
			} : (a === "class" && o ? await k(e, o, 0) : a === "subclass" && s && await k(e, s, 0, !1, Infinity, c), (a === "class" || a === "subclass") && jr(e, l, "删除这个职业"), {
				...A(e),
				removed: r
			});
		}, [n])
	};
}
// src/rules/kernel/frame/creature-type.ts
var Lr = globalThis, Rr = "creatureTypeSource";
function zr(e) {
	return {
		value: String(e?.value ?? ""),
		subtype: String(e?.subtype ?? ""),
		custom: String(e?.custom ?? ""),
		...e && typeof e == "object" && "swarm" in e ? { swarm: String(e.swarm ?? "") } : {}
	};
}
function Br(e, t, n) {
	let r = e.flags?.["tavern-trpg"]?.[Rr];
	if (r && typeof r.value == "string") return zr(r);
	let i = e.flags?.plutonium;
	if (!i?.hash || !i.source) return null;
	let a = n ? Lr.UrlUtil.PG_RACES : Lr.UrlUtil.PG_BESTIARY, o = Lr.UrlUtil.URL_TO_HASH_BUILDER[a], s = t.find((e) => e?.name && e.source === i.source && o?.(e) === i.hash);
	if (!s) return null;
	if (n) {
		let e = C?.DataConverterRace?._getRaceType(s, {});
		return e ? zr(e) : null;
	}
	if (s.type == null) return null;
	let c = Lr.Parser.monTypeToFullObj(s.type), l = c.types[0];
	return c.types.length === 1 && l in Lr.CONFIG.DND5E.creatureTypes ? zr({
		value: l,
		subtype: c.tags.join(", ").toTitleCase(),
		swarm: C?.VET_SIZE_TO_ABV?.[c.swarmSize]
	}) : zr({
		value: "",
		custom: c.asText,
		swarm: ""
	});
}
// src/rules/kernel/frame/commands-batch.ts
var Vr = globalThis;
function Hr(e, t) {
	let n = structuredClone(e);
	delete n._id;
	for (let e of n.items ?? []) delete e._id;
	for (let e of n.effects ?? []) delete e._id;
	let r = n.system?.details?.type;
	if (r && typeof r == "object") {
		let e = n.flags ??= {}, t = e["tavern-trpg"] ??= {};
		t[Rr] = zr(r);
	}
	return t && (n.name = t), n;
}
function Ur(e) {
	return { createActorsBatch: (t) => e([], async () => {
		let e = [];
		for (let n of t) {
			let t = n.data ?? await w(n.prop, n.entry);
			e.push(Hr(t, n.name));
		}
		return (await Vr.CONFIG.Actor.documentClass.createDocuments(e)).map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			data: e.toObject()
		}));
	}) };
}
// src/rules/kernel/frame/build-extras.ts
var j = globalThis, Wr = (e) => (t) => j.UrlUtil.URL_TO_HASH_BUILDER[e](t), Gr = (e, t) => new Map(e.map((e) => [t(e.entry), e])), Kr = [{
	field: "featProgression",
	kind: "feat",
	primer: "DataPrimerFauxFeatureClassSubclassFeat"
}, {
	field: "optionalfeatureProgression",
	kind: "optionalfeature",
	primer: "DataPrimerFauxFeatureClassSubclassOptionalfeature"
}];
function qr(e, t) {
	let n = "dataSources", r = "isGmUseBlocklist", i = e.Config.get(n, r);
	e.Config.setTemp(n, r, !1, { isSkipPermissionCheck: !0 });
	try {
		return t();
	} finally {
		e.Config.setTemp(n, r, i, { isSkipPermissionCheck: !0 });
	}
}
function Jr(e, t) {
	let n = t === "classFeature" ? j.DataUtil.class.unpackUidClassFeature : j.DataUtil.class.unpackUidSubclassFeature;
	return (e[`${t}s`] ?? []).flat(Infinity).map((e) => {
		let r = e?.[t] ?? e;
		return typeof r == "string" ? {
			...n.call(j.DataUtil.class, r),
			...typeof e == "object" ? e : {},
			[t]: r
		} : e;
	});
}
function Yr(e, t, n, r, i, a) {
	let o = structuredClone(t.entry);
	if (o.classFeatures = Jr(o, "classFeature"), o.subclasses = [], e.Charactermancer_Class_Util.getAllFeatures(o).find((e) => e.gainSubclassFeature)?.level === r) {
		let e = new Set([o, a].filter(Boolean).map((e) => j.UrlUtil.URL_TO_HASH_BUILDER.class(e))), s = (n.subclass ?? []).filter((t) => [t.entry, t.local].filter(Boolean).some((t) => e.has(j.UrlUtil.URL_TO_HASH_BUILDER.class({
			name: t.className,
			source: t.classSource
		}))));
		i.extras.push({
			id: `${t.refKey}|subclass|${r}`,
			kind: "subclass",
			title: o.subclassTitle ? u(String(o.subclassTitle)) : T(j.game.i18n.localize("DND5E.ADVANCEMENT.Subclass.Title")),
			count: 1,
			candidates: s.map(({ key: e }) => ({ key: e }))
		});
	}
}
function Xr(e, t, n, i, a) {
	let o = t.entry;
	for (let { field: s, kind: c, primer: l } of Kr) {
		if (!o[s]?.length) continue;
		let d = new e[l](), f = Wr(c), p = Gr(n[c] ?? [], f), m = d._addFauxFeatureFeatures_getFauxFeature, h = 0;
		d._addFauxFeatureFeatures_getFauxFeature = function(...e) {
			let n = m.apply(this, e);
			return n.level === i && e[5] > 0 && (e[6].length ? a.blocked.push(r("{0}：这组包含固定选项，暂时无法在这里应用", u(String(n.name)))) : a.extras.push({
				id: `${t.refKey}|${s}|${i}|${h++}`,
				kind: c,
				title: u(String(n.name)),
				count: e[5],
				candidates: n.linkedEntityInfos.flatMap(({ entity: e }) => {
					let t = p.get(f(e));
					return t ? [{ key: t.key }] : [];
				})
			})), n;
		};
		let g = {
			...structuredClone(o),
			subclasses: []
		};
		if (t.prop === "class" && (g.classFeatures = Jr(g, "classFeature")), t.prop === "subclass") {
			g.subclassFeatures = Jr(g, "subclassFeature");
			let t = {
				name: g.className,
				source: g.classSource,
				subclasses: [g]
			};
			qr(e, () => d.addFauxFeatureFeatures([t], [...p.values()].map(({ entry: e }) => e)));
		} else t.prop === "class" && qr(e, () => d.addFauxFeatureFeatures([g], [...p.values()].map(({ entry: e }) => e)));
	}
}
async function Zr(e, t, n, i, a) {
	let o = t.entry.feats;
	if (e.StatGenUtilAdditionalFeats.isNoChoice(o)) return;
	if (o.length !== 1) {
		a.blocked.push(r("专长有多套备选方案，建卡暂时无法在方案间切换"));
		return;
	}
	let s = await i(), c = Gr(n, Wr("feat")), l = new e.Charactermancer_AdditionalFeatsSelect({
		available: o,
		modalFilterFeats: s,
		modalFilterSpells: {},
		availableProficiencyManager: {}
	});
	l._render_renderPtStatic = () => void 0, l._render_renderPtChooseFromFilter = ({ count: e, filterExpression: n, titleNote: r, featsAdditionType: i }) => {
		let o = s.getEntitiesMatchingFilterExpression({ filterExpression: n }), l = r ? [...new Set(o.map((e) => e.category).filter((e) => !!e))] : [], u = b([d(j.Parser.getPropDisplayName("feat"), [
			"Parser",
			"CAT_ID_TO_FULL",
			String(j.Parser.CAT_ID_FEAT)
		]), ...l.map((e) => d(j.Parser.featCategoryToFull(e), [
			"Parser",
			"FEAT_CATEGORY_TO_FULL",
			e
		]))], " · ");
		a.extras.push({
			id: `${t.refKey}|feats|${i}`,
			kind: "feat",
			title: u,
			count: e,
			candidates: o.flatMap((e) => {
				let t = c.get(Wr("feat")(e));
				return t ? [{ key: t.key }] : [];
			})
		});
	};
	let u = e.veE(document.createElement("div"));
	l._hk_ixSet_renderPts({
		stgGroupLeft: u,
		stgGroupRight: u,
		featSet: o[0]
	});
}
function Qr(e, t, n, r) {
	t.candidates = t.candidates.filter((t) => {
		let i = r.get(t.key)?.entry, a = i?.prerequisite;
		if (!Array.isArray(a) || !a.length) return !0;
		let [o] = a;
		if (a.length === 1 && typeof o?.level == "number" && Object.keys(o).length === 1) {
			let t = e.UtilDataConverter.getPrerequisiteLevelNumber({ prereqs: a });
			return new j.CONFIG.Item.documentClass({
				name: i?.name,
				type: "feat",
				system: { prerequisites: { level: t } }
			}).system.assertPrerequisites(n) === !0;
		}
		return t.needsCheck = !0, !0;
	});
}
async function $r(e, t, n, r) {
	if (!C) throw Error("此版本 Plutonium 缺少建卡选择入口");
	let i = C, a = t.feat ?? [], o = new Map(Object.values(t).flat().map((e) => [e.key, e])), s, c = () => s ??= i.Charactermancer_AdditionalFeatsSelect._pGetUserInput_pGetModalFilterFeats({ allData: { feat: a.map(({ entry: { prerequisite: e, ...t } }) => t) } }), l = [];
	for (let s of e) {
		let e = {
			refKey: s.refKey,
			extras: [],
			blocked: []
		};
		s.prop === "class" && Yr(i, s, t, 1, e, r[s.refKey]), (s.prop === "class" || s.prop === "subclass") && Xr(i, s, t, 1, e), s.entry.feats?.length && await Zr(i, s, a, c, e);
		for (let t of e.extras) Qr(i, t, n, o);
		l.push(e);
	}
	return l;
}
// src/rules/kernel/frame/advancement-title.ts
function ei(e) {
	let t = (e?.constructor?.typeName ?? e?.type) === "Trait" ? Jt(e) : null, n = e?._source?.name || e?._source?.title, r = e?.name ?? e?.title;
	return t ? T(t) : n ? u(String(n), jt(String(n))) : r ? T(String(r)) : null;
}
// src/rules/kernel/frame/commands-options.ts
var ti = (e, t = []) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.children ? ti(n.children, [...t, T(String(n.label ?? e))]) : [{
	value: e,
	label: String(n?.label ?? e),
	path: t
}]), ni = {
	Trait: async (e, t, n) => {
		let { available: r } = await e.unfulfilledChoices(), i = r.filter((e) => e.type === "grant").flatMap((e) => ti(e.choices)), a = /* @__PURE__ */ new Map();
		for (let e of r.filter((e) => e.type === "choice")) {
			let t = a.get(e.choiceIdx) ?? {
				count: 0,
				options: ti(e.choices)
			};
			t.count++, a.set(e.choiceIdx, t);
		}
		let s = i[0]?.value ?? [...a.values()][0]?.options[0]?.value, c = n.get(e.id), l = c?.choices.length ? c.choices : void 0;
		if (!a.size && !l) return null;
		let u = [...a.values()], d = await Nn([...i, ...u.flatMap((e) => e.options)].map((e) => e.value)), f = (e) => {
			let t = c?.names.get(e.value) ?? (d[e.value] ? o(e.label, d[e.value], !0) : T(e.label)), n = t.$t === "name" ? t.ids : [];
			return {
				...e,
				label: t,
				...n.length === 1 ? { author: n[0] } : {}
			};
		};
		return {
			kind: "trait",
			trait: e.configuration?.type ?? s?.split(":")[0] ?? null,
			grants: i.map(f),
			slots: u.map((e) => ({
				...e,
				options: e.options.map(f)
			})),
			...l ? { plans: l } : {}
		};
	},
	AbilityScoreImprovement: async (e, t) => Qt(e, t)
}, ri = /* @__PURE__ */ new Set([
	"HitPoints",
	"ScaleValue",
	"Size",
	"ItemGrant",
	"Subclass"
]);
async function ii(e, t = [], n, r) {
	let i = [];
	for (let a of e.steps) {
		let e = a.flow?.advancement;
		if (!e) continue;
		let o = e.constructor?.typeName ?? e.type, s = await a.flow.getAutomaticApplicationValue?.() !== !1, c = null, l = !1, u = t.find((t) => t.id === e.id && (t.level ?? null) === (a.flow.level ?? null))?.value;
		ni[o] ? c = await ni[o](r.get(e.id) ?? e, u, n) : !s && !ri.has(o) && (l = !0);
		let f = ei(e), p = o === "Trait" && e.hint ? b(String(e.hint).split("\n").map((e) => d(e, Zn(e))), "\n") : void 0;
		i.push({
			id: e.id,
			level: a.flow.level ?? null,
			type: o,
			title: f,
			...p ? { hint: p } : {},
			automatic: s,
			options: c,
			...l ? { unsupported: !0 } : {}
		});
	}
	return i;
}
function ai(e) {
	return { buildOptions: (t) => e([], async () => {
		let e = [];
		for (let n of t.items) e.push({
			...n,
			data: n.data ?? await w(n.prop, n.entry)
		});
		let n = [], r = await Or("选项预览", e, [], t.choices ?? {}, {
			strict: !1,
			picks: t.picks,
			blank: t.blank,
			traitScope: t.traitScope,
			onManager: async ({ manager: e, key: t, unsupported: r, picks: i, traitPlans: a, expertise: o }) => {
				n.push({
					refKey: t,
					steps: await ii(e, i, a, o),
					unsupported: r
				});
			}
		}), i = r.actor ?? r.created;
		try {
			let e = t.extraPools && Object.keys(t.extraPools).length ? await $r(t.items, t.extraPools, i, t.local ?? {}) : [], a = new Map(n.map((e) => [e.refKey, e]));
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
					auto: Dr(i),
					cap: globalThis.CONFIG?.DND5E?.maxAbilityScore ?? null,
					labels: Object.fromEntries(Object.entries(Vt("abilities")).map(([e, t]) => [e, T(t)]))
				}
			};
		} finally {
			await (r.actor ?? r.created)?.delete?.();
		}
	}) };
}
// src/rules/kernel/frame/registry-keys.ts
var oi = globalThis, si = null, ci = (e) => typeof e?.label == "string" ? e.label : typeof e?.name == "string" ? e.name : typeof e?.labels?.title == "string" ? e.labels.title : null;
function li(e, t = []) {
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) t.push([n, r]), r?.children && li(r.children, t);
	return t;
}
function ui() {
	let e = (e) => typeof e == "string" ? e : ci(e);
	si = {
		tables: Object.fromEntries(Object.entries(oi.CONFIG.DND5E ?? {}).map(([t, n]) => [t, Object.fromEntries(li(n).flatMap(([t, n]) => {
			let r = e(n);
			return r ? [[t, r]] : [];
		}))])),
		statuses: Object.fromEntries((oi.CONFIG.statusEffects ?? []).filter((e) => typeof e?.name == "string").map((e) => [e.id, e.name]))
	};
}
var di = () => si !== null, fi = null;
function pi(e) {
	let t = oi.game.i18n, n = fi;
	if (!n || n.i18n !== t) {
		let e = /* @__PURE__ */ new Map(), r = (t, n) => {
			for (let [i, a] of Object.entries(t ?? {})) typeof a == "string" ? e.set(a, [...e.get(a) ?? [], [...n, i].join(".")]) : a && typeof a == "object" && r(a, [...n, i]);
		};
		r(t.translations, []), r(t._fallback, []), n = fi = {
			i18n: t,
			byText: e
		};
	}
	return (n.byText.get(e) ?? []).filter((e) => t.has(e));
}
function M(e, t) {
	return Mt([.../* @__PURE__ */ new Set([...t && oi.game.i18n.has(t) ? [t] : [], ...pi(e)])], e);
}
function N(e, t) {
	let n = {};
	for (let [r, i] of li(t)) {
		let t = si?.tables[e]?.[r] ?? null, a = t && oi.game.i18n.has(t) ? t : null, o = typeof i == "string" ? i : ci(i);
		if (!o || !a && typeof i == "string") continue;
		let s = M(a ? oi.game.i18n.localize(a) : o, a);
		s && (n[r] = s);
	}
	return n;
}
function mi() {
	return si ? /* @__PURE__ */ new Set([...Object.values(si.tables).flatMap((e) => Object.keys(e)), ...Object.keys(si.statuses)]) : /* @__PURE__ */ new Set();
}
var hi = (e) => si?.statuses[e] ?? null, gi = globalThis;
function _i(e, t, n) {
	let r = [], i = [], a = [], o = (e) => String(gi.UrlUtil.encodeForHash(e)), s = n.replace(/\s*\.\.\.$/, "").trim().toLowerCase(), c = (e, n, l, u = !1) => {
		if (Array.isArray(e)) e.forEach((e, t) => c(e, n, [...l, t], u));
		else if (typeof e == "string") u && s.length >= 8 && String(gi.Renderer.stripTags(e)).trim().toLowerCase().startsWith(s) && a.push({
			entry: n,
			path: l
		});
		else if (e && typeof e == "object") {
			if (l.length && typeof e.name == "string") {
				let a = String(gi.Renderer.stripTags(e.name)), s = a.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s*[.?!]$/, ""), c = C?.UtilEntityBackgroundFeature?._getEntityAliases_name_noFeature?.({ name: a }) ?? null;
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
function P(e, t) {
	let n = e.flags?.plutonium, r = n && !n.propDroppable && typeof n.page == "string" && n.page.endsWith(".html") ? gi.UrlUtil?.PAGE_TO_PROPS?.[n.page]?.[0] : null, i = r ? {
		...n,
		propDroppable: r
	} : n, a = !!i?.propDroppable && typeof i.page == "string" && i.page.endsWith(".html") && !i.isDirectImport, s = e.flags?.["tavern-trpg"]?.named === !0;
	if (i?.propDroppable && typeof i.hash == "string") {
		let t = {
			propDroppable: i.propDroppable,
			...i.source ? { source: i.source } : {},
			hash: i.hash
		};
		return s ? {
			name: m(String(e.name ?? "")),
			author: t
		} : {
			name: a ? u(e.name, ee(e.name, t, M(String(e.name ?? ""), null) ?? Lt(String(e.name ?? "")))) : o(e.name, t),
			author: t
		};
	}
	if (s) return { name: m(String(e.name ?? "")) };
	let c = typeof i?.hash == "string" ? _i(t, i.hash, String(e.name ?? "")) : null;
	return c ? { name: u(e.name, void 0, c) } : { name: M(String(e.name ?? ""), null) ?? u(e.name, Lt(String(e.name ?? ""))) };
}
// src/rules/kernel/frame/action-list.ts
var vi = globalThis, yi = [
	"action",
	"bonus",
	"reaction",
	"legendary",
	"mythic",
	"lair",
	"crew",
	"special"
], bi = (e) => e.system.activities?.contents?.[0]?.activation?.type, xi = (e) => !!e && ![
	"minute",
	"hour",
	"day",
	"none"
].includes(e), Si = (e) => !!(e.system.hasLimitedUses && e.system.uses?.recovery?.length), Ci = (e) => String(e.system.method ?? e.system.preparation?.mode ?? ""), wi = () => vi.CONFIG.DND5E.spellPreparationStates ?? {};
function Ti(e) {
	if (!(e.system.level > 0)) return !1;
	let t = e.system.prepared;
	return e.system.canPrepare && t === wi().prepared?.value || e.system.canPrepare && t === wi().always?.value || Ci(e) === "atwill" && !Si(e) || Ci(e) === "innate" && !Si(e) || Si(e) && e.system.uses?.value > 0 || !!e.system.linkedActivity?.item;
}
function Ei(e) {
	let t = e.system.activities;
	return !!(t?.getByType?.("attack")?.[0] ?? t?.getByType?.("damage")?.[0] ?? t?.getByType?.("save")?.[0])?.damage?.parts?.length;
}
function Di(e) {
	let t = e.flags?.["tavern-trpg"]?.actionList;
	if (t === !0 || t === !1) return t;
	switch (e.type) {
		case "weapon": return !!e.system.equipped;
		case "equipment": return !!e.system.equipped && xi(bi(e));
		case "consumable": return xi(bi(e));
		case "spell": {
			let t = e.system.linkedActivity?.item, n = !!t && (t.system.attunement !== "required" || t.system.attuned), r = e.system.level === 0;
			if (!r && !(Ti(e) || n) || t && r && !n) return !1;
			let i = bi(e), a = e.system.duration ?? {};
			return i === "reaction" || i === "bonus" || Ei(e) || a.units === "minute" && Number(a.value) === 1 || a.units === "round" && Number(a.value) === 1 || !!e.effects?.size;
		}
		case "feat": return !!bi(e);
		default: return !1;
	}
}
function Oi(e) {
	let t = new Map(yi.map((e) => [e, []]));
	for (let n of e.items) {
		if (!Di(n)) continue;
		let e = bi(n), r = e && yi.includes(e) ? e : "other";
		t.set(r, [...t.get(r) ?? [], n]);
	}
	let n = (e) => {
		let t = vi.CONFIG.DND5E.activityActivationTypes?.[e]?.label;
		return T(t ? vi.game.i18n.localize(t) : e === "other" ? "Other" : e);
	};
	return [...t.entries()].filter(([, e]) => e.length).map(([e, t]) => ({
		id: e,
		label: n(e),
		items: t
	}));
}
// src/rules/kernel/frame/class-import.ts
var ki = globalThis, Ai = (e, t) => Array.from({ length: Math.max(0, t - e + 1) }, (t, n) => e + n);
async function ji(e) {
	let t = ki.UrlUtil, n = await ki.DataLoader.pCacheAndGet("raw_class", e.source, t.URL_TO_HASH_BUILDER[t.PG_CLASSES]({
		name: e.name,
		source: e.source
	}), { isCopy: !0 });
	if (!n) throw Error(`作者资料里找不到职业「${e.name}」（${e.source}）`);
	return n;
}
async function Mi(e) {
	let t = await ki.DataLoader.pCacheAndGet("raw_subclass", e.source, ki.UrlUtil.URL_TO_HASH_BUILDER.subclass({
		name: e.name,
		shortName: e.shortName,
		source: e.source,
		className: e.className,
		classSource: e.classSource
	}), { isCopy: !0 });
	if (!t) throw Error(`作者资料里找不到子职业「${e.name}」（${e.source}）`);
	return t;
}
function Ni(e) {
	let t = [e?.classFeatures ?? []].flat(2).filter((e) => e?.gainSubclassFeature).map((e) => Number(e.level ?? (e.classFeature ? ki.DataUtil.class.unpackUidClassFeature(String(e.classFeature))?.level : NaN))).filter((e) => Number.isFinite(e));
	return t.length ? Math.min(...t) : null;
}
var Pi = (e, t) => C.Charactermancer_Class_Util.getExistingClassItems(e, t)?.[0] ?? null, Fi = (e, t) => e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, Ii = (e) => e.items.filter((e) => e.type === "class").reduce((e, t) => e + Number(t.system?.levels ?? 0), 0);
async function Li(e, t) {
	if (t.prop === "subclass") {
		let n = await ji({
			name: t.entry.className,
			source: t.entry.classSource
		}), r = Pi(e, n);
		return {
			kind: "subclass",
			classId: r?.id ?? null,
			classLevel: Number(r?.system?.levels ?? 0),
			total: Ii(e),
			className: n.name,
			classSource: n.source
		};
	}
	let n = await ji(t.entry), r = Pi(e, n), i = r ? Fi(e, r) : null;
	return {
		kind: "class",
		classId: r?.id ?? null,
		classLevel: Number(r?.system?.levels ?? 0),
		hasSubclass: !!i,
		total: Ii(e),
		subclassLevel: Ni(n),
		className: n.name,
		classSource: n.source
	};
}
async function Ri(e, t, n, r, i) {
	if (!n.levels?.length && !n.subclass) return null;
	let a = C;
	if (t.prop === "subclass") {
		let o = await Mi(t.entry), s = await ji({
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
	let o = await ji(t.entry), s = Pi(e, o), c = null, l;
	if (s) {
		let t = a.Charactermancer_Class_Util.getClassSubclassItemTuples({
			classItems: [s],
			subclassItems: e.items.filter((e) => e.type === "subclass")
		})[0], r = await a.SheetLevelUpButtonManager._pGetAvailableClassSubclass(t);
		if (r.errors?.length) throw Error(r.errors.join("；"));
		if (o = r.cls, c = r.sc ?? null, l = r.filterValues, n.fresh) {
			let t = Fi(e, s);
			await k(e, String(s.system?.identifier ?? ""), 0);
			for (let n of [s.id, t?.id].filter(Boolean)) if (e.items.get(n) && await Pr(e, n)) throw Error("官方拿掉这个职业的步骤没走完，不能重选第 1 级");
			s = null;
		}
	} else l = await r.constructor.pGetDefaultFilterValues();
	!c && n.subclass && (c = await Mi(n.subclass.entry)), o = structuredClone(o), delete o.subclasses;
	let u = (await a.DataPrimer.pGetPrimedJson({
		class: [o],
		subclass: [c].filter(Boolean)
	})).class[0];
	!s && Ii(e) > 0 && (u._foundryStartingProficiencyMode = a.Charactermancer_Class_ProficiencyImportModeSelect.MODE_MULTICLASS);
	let d = n.levels ?? (s ? Ai(Number(s.system.levels) + 1, Number(s.system.levels) + 1) : [1]);
	return () => r.pImportEntryClass(u, new i({
		actor: e,
		levels: d,
		filterValues: l
	}));
}
// src/rules/kernel/frame/sheet-view.ts
var F = globalThis, zi = (e) => !!e && e.constructor === F.foundry.data.fields.StringField;
function Bi(e, t, n) {
	if (e == null || !t) return n;
	if (typeof e == "string") return zi(t) && e.trim() && n.add(e), n;
	if (typeof e != "object") return n;
	let r = t.element ?? (t.model instanceof F.foundry.data.fields.DataField ? t.model : null), i = t.fields;
	for (let [t, a] of Object.entries(e)) {
		let e = i ? i[t] : r;
		e && Bi(a, e, n);
	}
	return n;
}
function Vi(e, t, n, r = /* @__PURE__ */ new Set(), i = 0) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (i > 10 || r.has(e) || e === F.CONFIG || e === F.CONFIG?.DND5E || e === F.game || n.has(e)) return;
	let a = F.foundry;
	if (e instanceof a.abstract.Document) {
		if (e.documentName !== "Item") return {
			documentName: e.documentName,
			id: e.id ?? null
		};
		let a = e.labels ? Vi(e.labels, t, n, r, i + 1) : void 0;
		return {
			documentName: "Item",
			id: e.id,
			...P(e, t),
			...a ? { labels: a } : {}
		};
	}
	if (!(e instanceof a.data.fields.DataField || e instanceof a.applications.api.ApplicationV2)) {
		r.add(e);
		try {
			if (e instanceof Set) return [...e].map((e) => Vi(e, t, n, r, i + 1));
			if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, a]) => [e, Vi(a, t, n, r, i + 1)]));
			if (Array.isArray(e)) return e.map((e) => Vi(e, t, n, r, i + 1));
			let a = {};
			for (let o of Object.keys(e)) {
				if (o.startsWith("_")) continue;
				let s = Vi(e[o], t, n, r, i + 1);
				s !== void 0 && (a[o] = s);
			}
			return a;
		} finally {
			r.delete(e);
		}
	}
}
function Hi(e, t) {
	let n = /* @__PURE__ */ new Set();
	return [...e.items].map((e) => String(e.name ?? "")).filter((e) => e.length >= 3 && /[A-Za-z]/.test(e) && !n.has(e) && n.add(e)).sort((e, t) => t.length - e.length).map((n) => ({
		re: RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
		text: P([...e.items].find((e) => e.name === n), t).name
	}));
}
async function Ui(e) {
	let t = F.CONFIG.DND5E, n = F.dnd5e.documents.Trait, r = /* @__PURE__ */ new Set([
		...[...e.system.traits?.weaponProf?.value ?? []].filter((e) => t.weaponIds?.[e]),
		...[...e.system.traits?.armorProf?.value ?? []].filter((e) => t.armorIds?.[e] || t.shieldIds?.[e]),
		...Object.keys(e.system.tools ?? {}).filter((e) => t.tools?.[e])
	]);
	if (!r.size) return [];
	let i = await We(), a = [];
	for (let e of r) {
		let r = String(n.getBaseItem(t.weaponIds?.[e] ?? t.armorIds?.[e] ?? t.shieldIds?.[e] ?? t.tools?.[e]?.id ?? e, { indexOnly: !0 })?.name ?? ""), s = i.get(e);
		r && /[A-Za-z]/.test(r) && s && a.push({
			re: RegExp(`(?<![A-Za-z])${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
			text: o(r, s, !0)
		});
	}
	return a;
}
function Wi(e, t) {
	if (!/[A-Za-z]/.test(e)) return null;
	for (let { re: n, text: r } of t) {
		let i = n.exec(e);
		if (!i) continue;
		let a = e.slice(0, i.index), o = e.slice(i.index + i[0].length), s = (e) => e ? [Wi(e, t) ?? m(e)] : [];
		return b([
			...s(a),
			r,
			...s(o)
		], "");
	}
	return null;
}
function Gi(e, t, n, r) {
	if (typeof e == "string") {
		if (e.includes(".") && !/\s/.test(e) || /^[A-Z][A-Za-z]{2,}$/.test(e)) {
			let t = E(e);
			if (t) return t;
		}
		return t.has(e) && !n.has(e) && /\p{L}/u.test(e) ? M(e, null) ?? u(e) : Wi(e, r) ?? e;
	}
	return !e || typeof e != "object" || typeof e.$t == "string" ? e : Array.isArray(e) ? e.map((e) => Gi(e, t, n, r)) : Object.fromEntries(Object.entries(e).map(([e, i]) => [e, e === "author" ? i : Gi(i, t, n, r)]));
}
async function Ki(e, t, n, r = !0) {
	let i = e.sheet, a = (e) => JSON.parse(JSON.stringify(e)), o = Object.keys(i.constructor.PARTS ?? {}), s = await i._prepareContext(a({ parts: o })), c = !n || n.includes("actions"), l = c && i instanceof F.dnd5e.applications.actor.NPCActorSheet, u = {};
	for (let e of o) {
		if (n && !n.includes(e) && !(l && e === "features")) continue;
		let t = await i._preparePartContext(e, Object.assign({}, s), a({}));
		u[e] = Object.fromEntries(Object.entries(t).filter(([e]) => !(e in s)));
	}
	let d = Bi(e.toObject().system, e.system.schema, /* @__PURE__ */ new Set());
	for (let t of e.items) Bi(t.toObject().system, t.system.schema, d);
	let f = mi(), p = new Set([e._source].filter(Boolean));
	c && (u.actions = await qi(e, i, u)), r && await Ji(e, s.itemContext);
	let m = [...Hi(e, t), ...await Ui(e)];
	return {
		sheet: i.constructor.name,
		base: r ? Gi(Vi(s, t, p), d, f, m) : null,
		parts: Gi(Vi(u, t, p), d, f, m)
	};
}
async function qi(e, t, n) {
	return t instanceof F.dnd5e.applications.actor.NPCActorSheet ? { sections: n.features?.sections ?? [] } : { sections: Oi(e) };
}
async function Ji(e, t) {
	if (!t) return;
	let n = new Set([...e.items].filter((e) => e.type === "subclass").map((e) => e.system?.classIdentifier));
	for (let r of [...e.items].filter((e) => e.type === "class")) {
		let e = t[r.id], i = r.flags?.plutonium;
		if (!e || !i?.source || !i?.hash) continue;
		let a = await F.DataLoader.pCacheAndGet(F.UrlUtil.PG_CLASSES, i.source, i.hash).catch(() => null), o = Ni(a);
		e.subclassLevel = o;
		let s = a?.subclassTitle;
		e.subclassTitle = s ? u(String(s), m(String(s))) : null, !e.needsSubclass && !n.has(r.system?.identifier) && o !== null && Number(r.system?.levels ?? 0) >= o && (e.needsSubclass = !0);
	}
}
// src/rules/kernel/frame/shell-rows.ts
var Yi = globalThis;
function Xi(e) {
	return M(String(e.name ?? ""), null) ?? u(e.name);
}
function Zi(e) {
	let { value: t, units: n } = e._source?.duration ?? {};
	return !Number.isFinite(t) || t <= 0 || !n ? null : b([m(String(t)), E(`EFFECT.DURATION.UNITS.${n}`) ?? m(n)], " ");
}
function Qi(e) {
	let t = Yi.CONFIG.DND5E.conditionTypes?.[e];
	return !!t && !t.pseudo && !Yi.dnd5e.dataModels.activeEffect.ConditionData?.hasLevels(e) && e !== "exhaustion";
}
function $i(e) {
	return e.flatMap((e) => !e.active || e.isConcealed ? [] : e.statuses?.has(Yi.CONFIG.specialStatusEffects.CONCENTRATING) ? [{
		effect: e,
		kind: "concentration"
	}] : e.statuses?.size ? [{
		effect: e,
		kind: "status"
	}] : e.isTemporary ? [{
		effect: e,
		kind: "effect"
	}] : []);
}
function ea(e, t, n) {
	return $i(t).flatMap(({ effect: t, kind: i }) => {
		let a = [...t.statuses ?? []];
		if (i === "status" && a.length === 1 && a[0] === "exhaustion") return [];
		let o = t.parent?.documentName === "Item" ? t.parent : null, s = t.parent === e || o?.parent === e, c = a.length === 1 ? a[0] : void 0, l = c && Yi.CONFIG.statusEffects[c]?._id, u = i === "status" && s && !o && c && Qi(c) && (t.id === l || t.id === Yi.dnd5e.utils.staticID(`dnd5e${c}`)) ? c : null, d = i === "concentration" ? t.getFlag("dnd5e", "item") : null, f = d?.id ? e.items.get(d.id) ?? d.data : null;
		return [{
			id: t.id,
			itemId: o?.id ?? null,
			kind: i,
			statusId: u,
			name: f?.name ? P(f, n).name : i === "concentration" && !d ? r("专注") : Xi(t),
			source: o ? P(o, n).name : null,
			duration: Zi(t),
			removable: i === "status" ? !!u : s
		}];
	});
}
function ta(e) {
	return Object.entries(e.system.spells ?? {}).flatMap(([e, t]) => {
		let n = Number(t?.override ?? t?.max ?? 0), r = Number(t?.value ?? 0);
		if (!t?.type || !t.label || n <= 0 && r <= 0) return [];
		let i = Number(t.level);
		return [{
			key: e,
			label: M(t.label, null) ?? m(t.label),
			level: i > 0 ? i : null,
			pact: t.type === "pact",
			max: n,
			value: r
		}];
	}).sort((e, t) => Number(e.pact) - Number(t.pact) || (e.level ?? 0) - (t.level ?? 0));
}
// src/rules/kernel/frame/alignment-text.ts
var na = globalThis, ra = ["Parser", "_ALIGNMENT_ABV_TO_FULL"], ia = (e) => typeof e.toTitleCase == "function" ? e.toTitleCase() : e, aa = null;
function oa() {
	if (aa) return aa;
	aa = /* @__PURE__ */ new Map();
	let e = Object.keys(na.Parser?._ALIGNMENT_ABV_TO_FULL ?? {});
	for (let t = 1; t < 1 << e.length; t++) {
		let n = e.filter((e, n) => t & 1 << n);
		if (!(n.length > 2)) try {
			let e = ia(String(na.Parser.alignmentListToFull(n)));
			aa.has(e) || aa.set(e, n);
		} catch {}
	}
	return aa;
}
function sa() {
	let e = na.CONFIG?.DND5E?.alignments ?? {};
	return new Set(Object.values(e).map((e) => String(na.game?.i18n?.localize?.(String(e)) ?? e)));
}
function ca(e) {
	if (!e || sa().has(e)) return a(e);
	let t = oa().get(e);
	if (!t) return a(e);
	let n = t.map((e) => d(ia(String(na.Parser.alignmentAbvToFull(e))), [...ra, e]));
	return n.length === 1 ? n[0] : b(n, " ");
}
// src/rules/kernel/frame/sheet-trait-lines.ts
var la = globalThis, ua = () => la.dnd5e?.documents?.Trait, I = () => la.CONFIG?.DND5E ?? {}, da = [
	"armor",
	"weapon",
	"tool",
	"languages",
	"dr",
	"di",
	"dv",
	"dm",
	"ci"
], fa = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), pa = {
	size: "DND5E.Size",
	type: "DND5E.CreatureType",
	movement: "DND5E.Speed",
	senses: "DND5E.Senses",
	alignment: "DND5E.Alignment"
}, L = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return E(t) ?? M(t, null) ?? d(t, null);
}, ma = (e) => typeof e == "string" ? L(e) : e, ha = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], ga = (e, t) => la.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")), _a = (e) => Number.isFinite(e) ? e >= 0 ? `+${e}` : `−${Math.abs(e)}` : "", va = (e, t) => !!t && e.some((e) => l(e, t)), ya = (e, t) => t.includes(":") ? t : `${e}:${t}`;
function ba(e, t) {
	let n = ya(e, t);
	return String(ua()?.keyLabel?.(n, { trait: e }) ?? t);
}
function xa(e) {
	return N("traits", I().traits ?? {})[e] ?? L(ua()?.traitLabel?.(e) ?? e);
}
function Sa(e) {
	return E(pa[e]) ?? L(e);
}
function Ca(e) {
	return E(`TYPES.Item.${e}`) ?? L(e);
}
function wa(e, t, n) {
	let i = e.items?.get?.(t);
	return i ? r("{0}-{1}", Ca(String(i.type ?? "")), P(i, n).name) : null;
}
function Ta(e, t, n) {
	return wa(e, t.itemId, n) ?? (t.itemType ? Ca(t.itemType) : null);
}
function Ea(e, t, n) {
	let r = ya(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
function Da(e, t) {
	return {
		ref: e.ref,
		advancement: e.advancement,
		level: e.level,
		part: t
	};
}
function Oa(e, t) {
	return e.find((e) => e.gained && e.ref === t.ref && e.advancement === t.advancement && (t.level === void 0 || e.level === t.level)) ?? null;
}
function ka(e, t, n) {
	let r = n?.get(t);
	return r ? o(ba(e, t), r, !0) : L(ba(e, t));
}
function Aa(e) {
	return String(e?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter(Boolean);
}
function ja(e, t, n) {
	if (![
		"dr",
		"di",
		"dv"
	].includes(e)) return;
	let r = ha(n?.bypasses);
	if (!r.length || !I().damageTypes?.[t]?.isPhysical) return;
	let i = r.map((e) => String(I().itemProperties?.[e]?.label ?? e)), o = la.game?.i18n?.getListFormatter?.({ type: "unit" })?.format(i) ?? i.join("、"), s = ba(e, t), c = la.game?.i18n?.format?.("DND5E.DAMAGE.PhysicalBypass.Description", {
		damageTypes: s,
		bypassTypes: o
	});
	return c ? a(c) : void 0;
}
function Ma(e) {
	if (!/^[+-]?\d+(?:\.\d+)?$/.test(e.trim())) return r("公式：{0}", m(e));
}
function Na(e, t) {
	let n;
	try {
		n = Number(la.dnd5e?.utils?.simplifyBonus?.(t, e.getRollData?.({ deterministic: !0 }) ?? {})) || 0;
	} catch {
		n = 0;
	}
	return {
		text: m(_a(n)),
		detail: Ma(t)
	};
}
function Pa(e, t) {
	let n = String(t?.key ?? "");
	if (n === `${e}.value`) return String(t.value ?? "").split(/[;；,]/).map((e) => e.trim()).filter(Boolean);
	let r = n.startsWith(`${e}.`) ? n.slice(e.length + 1) : "", i = /^(?:amount\.([^.]+)|communication\.([^.]+)\.value|([^.]+)\.value)$/.exec(r);
	return i ? [i[1] ?? i[2] ?? i[3]] : [];
}
var Fa = (e) => e.system?.changes ?? e.changes ?? [], Ia = (e) => String(ua()?.actorKeyPath?.(e) ?? `system.traits.${e}`), La = (e, t) => t ? P(t, []).name : a(String(e.name ?? "效果")), Ra = (e, t, n) => ({
	id: String(e.id),
	...t ? { itemId: String(t.id) } : {},
	disabled: n
});
function za(e, t, n) {
	let r = Ia(t);
	for (let t of e.allApplicableEffects?.() ?? []) if (!(t.disabled || t.isSuppressed)) for (let [e, i] of Fa(t).entries()) {
		if (!Pa(r, i).includes(n)) continue;
		let a = t.parent?.documentName === "Item" ? t.parent : null, o = a ? c(a) : null;
		return {
			source: La(t, a),
			effect: Ra(t, a, !1),
			...o ? { off: {
				ref: o,
				effect: t.id,
				change: e
			} } : {}
		};
	}
	return null;
}
function Ba(e, t, n, r) {
	let i = Ia(t), a = [];
	for (let o of e.allApplicableEffects?.() ?? []) {
		if (!o.disabled || o.isSuppressed || o.flags?.trpg?.offController) continue;
		let e = o.parent?.documentName === "Item" ? o.parent : null, s = e ? c(e) : null;
		if (!(s && n.some((e) => e.ref === s && (e.effect === o.id || e.advancement === void 0 && e.part === void 0 && e.effect === void 0)))) for (let n of Fa(o)) for (let s of Pa(i, n)) {
			let i = t === "dm" || String(n.key).includes(".communication.");
			a.push({
				id: `${t}:${s}:fx:${o.id}`,
				label: t === "languages" && String(n.key).includes(".communication.") ? L(I().communicationTypes?.[s]?.label ?? s) : ka(t, s, r),
				...i ? { text: m(String(n.value ?? "")) } : {},
				source: La(o, e),
				automatic: !0,
				manual: !1,
				effect: Ra(o, e, !0),
				takenDown: !1
			});
		}
	}
	return a;
}
function Va(e, t, n, i, a = "手动") {
	return i && t.species ? wa(e, t.species.id, n) ?? r(a) : r(a);
}
function Ha(e, t, n, r) {
	let i = t.type !== "character", o = e.size.species ? N("actorSizes", I().actorSizes ?? {})[e.size.species] : null, s = e.size.value ? N("actorSizes", I().actorSizes ?? {})[e.size.value] ?? L(e.size.value) : null, c = !!s, u = c && !va(r, e.size.off ?? void 0) && (i || !!e.size.species && e.size.value === e.size.species), d = [];
	if (s && d.push({
		id: "size",
		label: ma(s),
		source: Va(t, e, n, u, u && !e.size.species ? "模板" : "手动"),
		automatic: u,
		manual: !u,
		...e.size.off ? { off: e.size.off } : {},
		takenDown: !1
	}), e.size.off && va(r, e.size.off)) {
		let i = o ?? a(String(r.find((t) => l(t, e.size.off))?.label ?? "体型"));
		d.push({
			id: "size:off",
			label: ma(i),
			source: Va(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: e.size.off,
			takenDown: !0
		});
	}
	return {
		key: "size",
		title: Sa("size"),
		group: "body",
		edit: "body",
		values: d,
		empty: !c
	};
}
function Ua(e, t, n) {
	let i = t.type !== "character", a = e.type;
	if (!a?.value && !a?.custom) return {
		key: "type",
		title: Sa("type"),
		group: "body",
		edit: "body",
		values: [],
		empty: !0
	};
	let o = a.value && a.value !== "custom" ? L(I().creatureTypes?.[a.value]?.label ?? a.value) : L(a.custom || a.value), s = a.subtypeLabel ? r("{0}（{1}）", o, a.subtypeLabel) : o, c = a.original, l = i || !!c && c.value === a.value && c.subtype === a.subtype && c.custom === a.custom && (c.swarm ?? "") === (a.swarm ?? "");
	return {
		key: "type",
		title: Sa("type"),
		group: "body",
		edit: "body",
		empty: !1,
		values: [{
			id: "type",
			label: s,
			source: Va(t, e, n, l, l ? "模板" : "手动"),
			automatic: l,
			manual: !l,
			takenDown: !1
		}]
	};
}
function Wa(e, t, n, i) {
	let o = t.type !== "character", s = E("DND5E.MOVEMENT.Unit") ?? L(I().movementUnits?.[e.movement.units]?.label ?? e.movement.units), c = [];
	for (let i of e.movement.rows) {
		if (!i.value && !i.own || I().movementTypes?.[i.key]?.hidden) continue;
		let a = o || !!i.species && !i.own, l = i.key === "walk" ? E("DND5E.MOVEMENT.Type.Walk") ?? L(I().movementTypes?.walk?.label ?? i.key) : L(I().movementTypes?.[i.key]?.label ?? i.key);
		c.push({
			id: `movement:${i.key}`,
			label: l,
			text: r("{0} {1}", m(String(i.value)), s),
			source: o ? r("模板") : a ? Va(t, e, n, !0) : i.own ? r("手动") : r("物品或效果"),
			automatic: a,
			manual: !o && !!i.own,
			...i.off ? { off: i.off } : {},
			takenDown: !1
		});
	}
	for (let r of i) {
		if (!r.part?.startsWith("system.movement.speeds.")) continue;
		let i = r.part.split(".").pop();
		c.some((e) => e.id === `movement:${i}`) || c.push({
			id: `movement:${i}:off`,
			label: r.label ? a(r.label) : L(I().movementTypes?.[i]?.label ?? i),
			source: Va(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: r,
			takenDown: !0
		});
	}
	return {
		key: "movement",
		title: Sa("movement"),
		group: "body",
		edit: "body",
		values: c,
		empty: !c.some((e) => !e.takenDown)
	};
}
function Ga(e, t, n, i) {
	let o = t.type !== "character", s = L(I().movementUnits?.[e.senses.units]?.label ?? e.senses.units), c = [];
	for (let i of e.senses.rows) {
		if (!i.value && !i.own) continue;
		let a = o || !!i.species && !i.own;
		c.push({
			id: `senses:${i.key}`,
			label: L(I().senses?.[i.key]?.label ?? i.key),
			text: r("{0} {1}", m(String(i.value)), s),
			source: o ? r("模板") : a ? Va(t, e, n, !0) : i.own ? r("手动") : r("物品或效果"),
			automatic: a,
			manual: !o && !!i.own,
			...i.off ? { off: i.off } : {},
			takenDown: !1
		});
	}
	for (let t of String(e.senses.special ?? "").split(/[；;]/).map((e) => e.trim()).filter(Boolean)) c.push({
		id: `senses:special:${t}`,
		label: a(t),
		source: r("手动"),
		automatic: !1,
		manual: !0,
		takenDown: !1
	});
	for (let r of i) {
		if (!r.part?.startsWith("system.senses.ranges.")) continue;
		let i = r.part.split(".").pop();
		c.some((e) => e.id === `senses:${i}`) || c.push({
			id: `senses:${i}:off`,
			label: r.label ? a(r.label) : L(I().senses?.[i]?.label ?? i),
			source: Va(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: r,
			takenDown: !0
		});
	}
	return {
		key: "senses",
		title: Sa("senses"),
		group: "body",
		edit: "body",
		values: c,
		empty: !c.some((e) => !e.takenDown)
	};
}
function Ka(e) {
	return {
		key: "alignment",
		title: Sa("alignment"),
		group: "body",
		edit: "body",
		empty: !e.alignment,
		values: e.alignment ? [{
			id: "alignment",
			label: ca(e.alignment),
			source: r("手动"),
			automatic: !1,
			manual: !0,
			takenDown: !1
		}] : []
	};
}
function qa(e, t, n, i, o, s) {
	let c = t.type !== "character", l = ga(t, String(ua()?.actorKeyPath?.(e) ?? `system.traits.${e}`)) ?? {}, u = [], d = (a, d) => {
		if (u.some((t) => t.id === `${e}:${a}`)) return;
		let f = Ea(i, e, a), p = f.find((e) => !va(o, Da(e.level, e.key.key))) ?? f[0], m = p ? Da(p.level, p.key.key) : void 0, h = !!p, g = za(t, e, a), _ = ka(e, a, s), v = s?.get(a);
		if (e === "dm" && d) {
			let i = Na(t, d);
			u.push({
				id: `${e}:${a}`,
				label: _,
				...i,
				source: p ? Ta(t, p.level, n) ?? r("成长") : g?.source ?? r(c ? "模板" : "手动"),
				automatic: h || !!g || c,
				manual: !h && !g && !c,
				...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
				takenDown: !1
			});
		} else (e !== "languages" || a !== "communication") && u.push({
			id: `${e}:${a}`,
			label: _,
			...e === "dr" || e === "di" || e === "dv" ? { detail: ja(e, a, l) } : {},
			...p?.key.author ? { author: p.key.author } : v ? { author: v } : {},
			source: p ? Ta(t, p.level, n) ?? r("成长") : g?.source ?? r(c ? "模板" : "手动"),
			automatic: h || !!g || c,
			manual: !h && !g && !c,
			...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
			takenDown: !1
		});
	};
	if (e === "tool") for (let e of Object.keys(l ?? {})) d(e);
	else if (e === "dm") for (let [e, t] of Object.entries(l?.amount ?? {})) d(e, String(t ?? ""));
	else for (let e of ha(l?.value)) d(e);
	for (let t of Aa(l)) u.push({
		id: `${e}:custom:${t}`,
		label: a(t),
		source: r("手动"),
		automatic: !1,
		manual: !0,
		takenDown: !1
	});
	if (e === "languages") for (let [n, i] of Object.entries(l?.communication ?? {})) {
		let a = i;
		if (!a?.value) continue;
		let o = za(t, e, n), s = L(I().communicationTypes?.[n]?.label ?? n), c = L(I().movementUnits?.[a.units]?.label ?? a.units ?? "");
		u.push({
			id: `languages:communication:${n}`,
			label: s,
			text: r("{0} {1}", m(String(a.value)), c),
			source: o?.source ?? r("手动"),
			automatic: !!o,
			manual: !o,
			...o?.off ? { off: o.off } : o ? { effect: o.effect } : {},
			takenDown: !1
		});
	}
	for (let c of o) {
		if (c.effect || !c.part?.startsWith(`${e}:`)) continue;
		let o = c.part.split(":").at(-1) ?? c.part;
		if (u.some((t) => t.id === `${e}:${o}`)) continue;
		let l = Oa(i, c);
		u.push({
			id: `${e}:${c.part}:off`,
			label: c.label ? a(c.label) : ka(e, o, s),
			source: l ? Ta(t, l, n) ?? r("已取下") : r("已取下"),
			automatic: !!l,
			manual: !l,
			off: c,
			takenDown: !0
		});
	}
	u.push(...Ba(t, e, o, s));
	let f = !u.some((e) => !e.takenDown && !e.effect?.disabled), p = fa.has(e) || e === "ci" ? "defense" : "proficiency";
	return {
		key: e,
		title: xa(e),
		group: p,
		edit: "trait",
		values: u,
		empty: f
	};
}
function Ja(e, t, n, r, i, a) {
	return [
		Ha(e, t, n, i),
		Ua(e, t, n),
		Wa(e, t, n, i),
		Ga(e, t, n, i),
		Ka(e),
		...da.map((e) => qa(e, t, n, r, i, a))
	];
}
// src/rules/kernel/frame/sheet-traits.ts
var Ya = (e) => typeof e == "number" && Number.isFinite(e) ? e : Number(e) || 0, Xa = (e) => e.constructor?.typeName ?? e.type;
function Za(e, t = [], n = [], r = [], i) {
	let a = e.system, o = e._source?.system ?? {}, s = e.type === "character" && a.details?.race && typeof a.details.race == "object" ? a.details.race : null, l = s ? c(s) : null, u = s ? Object.values(s.advancement?.byId ?? {}).find((e) => Xa(e) === "Size") : null, d = (e, t, n, r) => Object.keys(e ?? {}).map((i) => {
		let a = Ya(n?.[i]);
		return {
			key: i,
			value: Ya(e?.[i]),
			own: Ya(t?.[i]),
			species: a,
			off: l && a ? {
				ref: l,
				part: `${r}.${i}`
			} : null
		};
	}).filter((e) => e.value || e.own || e.species), f = zr(s ? s.system?.type : a.details?.type), p = s || e.type !== "character" ? Br(s ?? e, t, !!s) : null, m = {
		species: s ? {
			id: s.id,
			name: s.name
		} : null,
		size: {
			value: String(a.traits?.size ?? ""),
			species: u?.value?.size ?? null,
			off: l && u ? {
				ref: l,
				advancement: u.id
			} : null,
			codes: { ...C?.VET_SIZE_TO_ABV ?? {} }
		},
		type: {
			...f,
			subtypeLabel: _(f.subtype),
			original: p && {
				...p,
				subtypeLabel: _(p.subtype)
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
			rows: d(a.attributes?.movement?.speeds, o.attributes?.movement?.speeds, s?.system?.movement?.speeds, "system.movement.speeds")
		},
		senses: {
			units: String(a.attributes?.senses?.units ?? ""),
			special: String(o.attributes?.senses?.special ?? ""),
			keys: Object.keys(a.attributes?.senses?.ranges ?? {}),
			rows: d(a.attributes?.senses?.ranges, o.attributes?.senses?.ranges, s?.system?.senses?.ranges, "system.senses.ranges")
		},
		alignment: String(o.details?.alignment ?? "")
	};
	return {
		...m,
		rows: Ja(m, e, t, n, r, i)
	};
}
// src/rules/kernel/frame/sheet-levels.ts
var Qa = globalThis;
function $a(e) {
	return typeof e != "string" || !e.trim() ? null : E(e) ?? M(e, null) ?? d(e, null);
}
function eo(e) {
	let t = Qa.dnd5e?.documents?.Trait, n = typeof t?.keyLabel == "function" ? t.keyLabel(e) : null;
	return n && n !== e ? n : Qa.CONFIG?.DND5E?.abilities?.[e]?.label ?? e;
}
var to = (e) => String(e ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim(), no = (e) => e == null ? null : typeof e == "number" ? e : String(e).replace(/&frac18;/g, "⅛").replace(/&frac14;/g, "¼").replace(/&frac12;/g, "½").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>/g, "").trim(), ro = (e) => e === "avg" ? "average" : e === "max" ? "max" : e === "min" ? "min" : typeof e == "number" ? "roll" : e == null ? "none" : "custom";
async function io(e, t) {
	let n = e.constructor?.typeName ?? e.type, r = to(typeof e.summaryForLevel == "function" ? await e.summaryForLevel(t) : ""), i = r ? u(r, m(r)) : null, a = typeof e.configuredForLevel == "function" ? e.configuredForLevel(t) ? "complete" : "unconfigured" : "complete", o = null;
	if (n === "HitPoints" && typeof e.valueForLevel == "function") {
		let n = e.valueForLevel(t);
		n != null && (o = {
			value: Number(n),
			mode: ro(e.value?.[t])
		});
	}
	let s = [];
	if (n === "ScaleValue" && typeof e.valueForLevel == "function") {
		let n = no(e.valueForLevel(t)?.display);
		if (n != null) {
			let r = no(e.valueForLevel(t - 1)?.display);
			s = [{
				label: ei(e),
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
async function ao(e, t) {
	let n = Number(e.system?.details?.level ?? 1), r = s(e, !0), i = (t ? r.filter(t) : r).map((e) => ({
		r: e,
		parts: p(e.adv, e.level)
	})), a = await Nn([...new Set(i.flatMap((e) => e.parts.keys))]), c = (e) => {
		let t = eo(e), n = a[e] ?? [];
		return n.length ? {
			key: e,
			label: o(t, n, !0),
			...n.length === 1 ? { author: n[0] } : {}
		} : {
			key: e,
			label: $a(t)
		};
	};
	return i.map(({ r: e, parts: t }) => ({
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
				label: $a(eo(e.key)),
				value: e.value
			}))]
		}
	}));
}
async function oo(e) {
	let t = Number(e.system?.details?.level ?? 1);
	return (await ao(e, (e) => e.level === 0 || e.level <= t)).map((e) => e.growth);
}
async function so(e, t) {
	let n = await ao(e, t);
	return Promise.all(n.map(async ({ r: t, items: n, growth: r }) => ({
		...r,
		type: t.type,
		title: ei(t.adv),
		...await io(t.adv, t.level),
		items: n.filter((t) => e.items.has(t.id))
	})));
}
// src/rules/kernel/frame/origin-view.ts
var co = (e) => String(e?.flags?.plutonium?.source ?? e?.system?.source?.book ?? ""), lo = (e) => (e?.availableLevels ?? []).map((e) => ({
	delta: Number(e.value ?? 0),
	disabled: !!e.disabled
})), uo = (e) => {
	let t = e?.system?.multiclassing?.requirements;
	return t && typeof t == "object" ? Object.entries(t).filter(([, e]) => typeof e == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	})) : null;
}, fo = (e) => {
	let t = e?.system?.hd;
	if (!t) return null;
	let n = Number(t.spent ?? 0), r = Number(t.max ?? e?.system?.levels ?? 0);
	return {
		value: Number(t.value ?? Math.max(r - n, 0)),
		spent: n,
		max: r,
		denomination: String(t.denomination ?? "")
	};
}, po = (e) => {
	let t = e?.system?.spellcasting;
	return t?.ability ? {
		ability: String(t.ability),
		dc: Number(t.save ?? t.dc ?? 0)
	} : null;
};
function mo(e, t, n, r) {
	let i = t ?? {}, a = [...e.items].filter((e) => e.type === "class"), o = [...e.items].filter((e) => e.type === "subclass"), s = (e) => a.find((t) => t.system?.identifier === e.system?.classIdentifier) ?? null, c = (e) => [
		...n?.classes ?? [],
		...n?.subclasses ?? [],
		...n?.races ?? [],
		...n?.backgrounds ?? []
	].find((t) => t.id === e)?.ref, l = [];
	for (let t of [...a, ...o]) {
		let n = t.type === "subclass", a = n ? s(t) : null, o = n ? i[a?.id] : i[t.id], u = P(t, r), d = {
			key: `${n ? "sub" : "class"}:${t.id}`,
			kind: n ? "subclass" : "class",
			itemId: String(t.id),
			parentId: a ? String(a.id) : null,
			name: u.name,
			source: co(t),
			level: Number(n ? a?.system?.levels ?? 0 : t.system?.levels ?? 0),
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {},
			...n ? { spellcasting: po(t) } : {
				original: String(e.system?.details?.originalClass ?? "") === String(t.id),
				levelsMenu: lo(i[t.id]),
				subclassTitle: o?.subclassTitle ? ho(o.subclassTitle) : null,
				subclassLevel: o?.subclassLevel !== void 0 && o?.subclassLevel !== null ? Number(o.subclassLevel) : null,
				needsSubclass: !!o?.needsSubclass,
				spellcasting: po(t),
				hitDice: fo(t),
				multiclass: uo(t)
			}
		};
		l.push(d);
	}
	for (let t of [...e.items].filter((e) => e.type === "race" || e.type === "background")) {
		let e = P(t, r);
		l.push({
			key: String(t.type),
			kind: t.type,
			itemId: String(t.id),
			parentId: null,
			name: e.name,
			source: co(t),
			level: 0,
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {}
		});
	}
	return l;
}
function ho(e) {
	return e && typeof e == "object" && "$t" in e ? e : u(String(e ?? ""));
}
function go(e, t, n) {
	let r = {};
	for (let i of t) {
		if (!i.gained || i.level < 0 || !i.items.length && !i.keys.length && !i.hp) continue;
		let t = i.items.flatMap((t) => {
			let r = e.items?.get?.(t.id);
			if (!r) return [];
			let i = P(r, n);
			return [{
				id: t.id,
				label: i.name,
				part: t.part,
				...i.author ? { author: i.author } : {}
			}];
		}), a = i.keys.map((e) => ({
			key: e.key,
			label: e.label,
			...e.value === void 0 ? {} : { value: e.value },
			...e.author ? { author: e.author } : {}
		}));
		(t.length || a.length || i.hp) && (r[i.itemId] ??= []).push({
			itemId: i.itemId,
			itemType: i.itemType,
			ref: i.ref,
			level: i.level,
			advancement: i.advancement,
			type: i.type,
			title: i.title,
			items: t,
			keys: a,
			hp: i.hp
		});
	}
	return r;
}
// src/rules/kernel/frame/origin-grants.ts
var _o = {
	weapon: "equipment",
	equipment: "equipment",
	tool: "equipment",
	consumable: "equipment",
	container: "equipment",
	loot: "equipment",
	feat: "features",
	spell: "spells"
}, vo = {
	skills: "proficiencies",
	languages: "proficiencies"
}, yo = /* @__PURE__ */ new Set(["ItemGrant", "ItemChoice"]), bo = (e) => e === "race" || e === "background", xo = Mt(["DND5E.ADVANCEMENT.Size.Title"], "体型"), So = Mt(["DND5E.HitPoints"], "生命值"), Co = Mt(["DND5E.CreatureType"], "生物类型"), wo = [{
	data: "movement",
	values: "speeds",
	names: "movementTypes",
	units: "movementUnits",
	title: Mt(["DND5E.Speed"], "速度")
}, {
	data: "senses",
	values: "ranges",
	names: "senses",
	units: "movementUnits",
	title: Mt(["DND5E.Senses"], "感官")
}];
function To(e) {
	let t = _o[e.type] ?? "other";
	if (t === "features" && e.system?.type?.value === "race" && e.flags?.plutonium?.page === "raceFeature") {
		let t = e.system.activities;
		if (!(t?.size ?? Object.keys(t ?? {}).length) && !e.effects?.size && !Object.keys(e.advancement?.byId ?? {}).length) return null;
	}
	return t;
}
function Eo(e, t, n) {
	typeof e == "string" ? n(e, t) : Array.isArray(e) ? e.forEach((e, r) => Eo(e, {
		...t,
		path: [...t.path, r]
	}, n)) : e && typeof e == "object" && "entries" in e && Eo(e.entries, {
		...t,
		path: [...t.path, "entries"]
	}, n);
}
var Do = globalThis;
function Oo(e, t, n) {
	let r = e.system?.description?.value;
	if (typeof r != "string" || !r.trim()) return;
	let i = document.createElement("template");
	i.innerHTML = r;
	let a = i.content;
	a.querySelectorAll("script, style, .ve-rd__h").forEach((e) => e.remove());
	let o = (e) => String(Do.Renderer?.stripTags(e) ?? e).replace(/\s+/g, " ").trim(), s = a.querySelectorAll(".ve-rd__b p, .ve-rd__b li"), c = (s.length ? [...s] : [...a.querySelectorAll("p, li")]).map((e) => o(e.textContent ?? "")).filter(Boolean), l = c.filter((e) => e.length >= 44), d = l.length ? l : c, f = d[0] ?? o(a.textContent ?? "");
	if (!f) return;
	let p = e.flags?.plutonium, h = Do.UrlUtil?.URL_TO_HASH_BUILDER?.[p?.propDroppable], g = t.$t === "entry" && t.at ? [{
		entry: t.at.entry,
		path: t.at.path.slice(0, -1)
	}] : n.flatMap((e, t) => h && e?.name && (!e.__prop || e.__prop === p.propDroppable) && h(e) === p.hash ? [{
		entry: t,
		path: []
	}] : []), _ = new Map(d.map((e) => [e, []]));
	for (let e of g) Eo(e.path.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, n[e.entry]), e, (e, t) => {
		_.get(o(e))?.push(t);
	});
	for (let [e, t] of _) if (t.length === 1) return u(e, m(e), t[0]);
	return u(f, m(f));
}
function ko(e, t, n) {
	let i = {}, a = (e, t) => {
		let n = i[e] ??= [];
		n.some((e) => e.id === t.id) || (t.group === "other" && (t.title ??= r("成长项目")), n.push(t));
	};
	for (let i of t) {
		if (!i.gained || !bo(i.itemType)) continue;
		let { ref: t, advancement: o, level: s, type: c, itemId: l } = i, u = `${o}:${s}`, d = (e) => ({
			ref: t,
			advancement: o,
			level: s,
			...e ? { part: e } : {}
		});
		if (yo.has(c)) for (let { id: t, part: o } of i.items) {
			let u = e.items.get(t);
			if (!u) continue;
			let f = To(u);
			if (!f) continue;
			let p = P(u, n);
			a(l, {
				id: `item:${t}`,
				group: f,
				type: c,
				level: s,
				label: p.name,
				...f === "other" ? { title: i.title ?? r("授予条目") } : {},
				...p.author ? { author: p.author } : {},
				...f === "features" ? { summary: Oo(u, p.name, n) } : {},
				...f === "features" && !p.author && p.name.$t === "entry" && p.name.at ? { linkToOrigin: !0 } : {},
				...o ? { target: d(o) } : {}
			});
		}
		else {
			for (let e of i.keys) {
				let t = c === "AbilityScoreImprovement" ? "abilities" : c === "Trait" ? vo[e.key.split(":", 1)[0]] ?? "other" : "other", n = e.label ?? m(e.key);
				a(l, {
					id: `${u}:${e.key}`,
					group: t,
					type: c,
					level: s,
					...t === "other" && i.title ? { title: i.title } : {},
					label: e.value === void 0 ? n : r("{0} {1}", n, m(`${e.value > 0 ? "+" : ""}${e.value}`)),
					...e.author ? { author: e.author } : {},
					target: d(e.key)
				});
			}
			if (i.hp) a(l, {
				id: u,
				group: "other",
				type: c,
				level: s,
				title: i.title ?? So,
				label: m(`${i.hp.value > 0 ? "+" : ""}${i.hp.value}`)
			});
			else if (i.scale.length) for (let [e, t] of i.scale.entries()) a(l, {
				id: `${u}:${e}`,
				group: "other",
				type: c,
				level: s,
				title: t.label ?? i.title ?? void 0,
				label: m(String(t.to))
			});
			else !i.keys.length && i.complete !== "unconfigured" && i.summary && a(l, {
				id: u,
				group: "other",
				type: c,
				level: s,
				label: i.summary,
				title: c === "Size" ? xo : i.title ?? void 0,
				...c === "Size" ? { target: d() } : {}
			});
		}
	}
	for (let t of e.items) {
		if (t.type !== "race") continue;
		let n = c(t), i = Do.CONFIG.DND5E, o = t.system?.type?.value;
		o && a(t.id, {
			id: "creatureType",
			group: "other",
			type: "CreatureType",
			level: 0,
			title: Co,
			label: N("creatureTypes", i.creatureTypes)[o] ?? m(o)
		});
		for (let o of wo) {
			let s = t.system?.[o.data], c = N(o.names, i[o.names]), l = s?.units || e.system.attributes?.[o.data]?.units || "", u = N(o.units, i[o.units])[l] ?? m(l);
			for (let e of Object.keys(i[o.names])) {
				let i = s?.[o.values]?.[e];
				if (typeof i != "number" && typeof i != "string" || !String(i).trim() || Number(i) <= 0) continue;
				let l = `system.${o.data}.${o.values}.${e}`, d = o.data === "movement" && e === "walk" ? Mt(["DND5E.MOVEMENT.Type.Walk"], "步行") : c[e] ?? m(e);
				a(t.id, {
					id: l,
					group: "other",
					type: o.data,
					level: 0,
					title: o.title,
					label: r("{0} {1} {2}", d, m(String(i)), u),
					...n && t.system.schema?.getField?.(l.slice(7)) ? { target: {
						ref: n,
						part: l
					} } : {}
				});
			}
		}
	}
	return i;
}
async function Ao(e, t, n, r = [], i) {
	let a = ko(e, t, n), o = new Set([...e.items].filter((e) => bo(e.type)).map(c)), s = r.filter((e) => o.has(e.ref) && (e.advancement || e.part));
	if (i && s.length) {
		let t = new e.constructor(structuredClone(i)), r = await so(t, (e) => bo(e.item.type));
		for (let [e, i] of Object.entries(ko(t, r, n))) {
			let t = new Map((a[e] ?? []).map((e) => [e.id, e]));
			a[e] = [...i.flatMap((e) => {
				let n = t.get(e.id);
				t.delete(e.id);
				let r = e.target;
				return r && s.some((e) => l(e, r)) ? [e] : n ? [n] : [];
			}), ...t.values()];
		}
	}
	for (let e of Object.values(a)) for (let t of e) {
		let e = t.target;
		e && s.some((t) => l(t, e)) && (t.takenDown = !0);
	}
	return a;
}
// src/rules/kernel/frame/commands-fields.ts
var R = globalThis;
function z(e) {
	return typeof e != "string" || !e.trim() ? null : E(e) || (M(e, null) ?? d(e, null));
}
var jo = [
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
		options: () => [0, 1].map((e) => [e, R.CONFIG.DND5E.proficiencyLevels[e]])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.value$/,
		options: () => Object.entries(R.CONFIG.DND5E.proficiencyLevels).map(([e, t]) => [Number(e), t])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.ability$|^system\.attributes\.spellcasting$/,
		options: () => Object.entries(R.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(init|concentration)\.ability$/,
		options: () => [["", "DND5E.Default"], ...Object.entries(R.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])]
	},
	{
		path: /^system\.attributes\.ac\.calcs?$/,
		options: () => Object.entries(R.CONFIG.DND5E.armorClasses).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(movement|senses)\.units$/,
		options: () => Object.entries(R.CONFIG.DND5E.movementUnits).map(([e, t]) => [e, t.label])
	}
], Mo = { "system.attributes.ac.calcs": (e, t) => {
	let n = e.system?.attributes?.ac ?? {};
	return Object.fromEntries(t.flatMap((e) => {
		let t = R.CONFIG.DND5E.armorClasses?.[e];
		if (!t) return [];
		let r = (typeof t.armored != "boolean" || t.armored === !!n.equippedArmor) && (typeof t.shielded != "boolean" || t.shielded === !!n.equippedShield);
		return [[e, e === n.calc ? "live" : r ? "lower" : "unfit"]];
	}));
} }, No = [
	{
		path: /^system\.skills\.[^.]+\.roll\.bonus$/,
		label: "技能检定调整值"
	},
	{
		path: /^system\.skills\.[^.]+\.bonuses\.passive$/,
		label: "被动调整值"
	},
	{ path: /^system\.rolls\.ability\.(check|skill)\.bonus$/ }
], Po = [/^system\.attributes\.ac\.formulas$/];
function Fo(e, t) {
	let n = `DND5E.ARMORCLASS.FIELDS.${e.replace(/^system\./, "")}.element.${t}`;
	return [
		{
			value: "any",
			label: r("不限")
		},
		{
			value: "true",
			label: E(`${n}.required`) ?? m("true")
		},
		{
			value: "false",
			label: E(`${n}.excluded`) ?? m("false")
		}
	];
}
var Io = (e) => jo.find((t) => t.path.test(e))?.options().map(([e, t]) => ({
	value: String(e),
	label: (typeof t == "string" ? z(t) : null) ?? m(String(e))
}));
function Lo(e) {
	let t = e?.choices;
	if (typeof t == "function" && (t = t()), t) return (Array.isArray(t) ? t.map((e) => [String(e), e]) : Object.entries(t)).map(([e, t]) => ({
		value: e,
		label: z(typeof t == "string" ? t : t?.label ?? t?.name ?? e) ?? m(e)
	}));
}
function Ro(e) {
	let t = R.foundry.data.fields, n = R.dnd5e?.dataModels?.fields ?? {};
	if (e instanceof t.BooleanField) return "boolean";
	if (e instanceof t.NumberField) return "number";
	if (e instanceof t.HTMLField) return "html";
	if (e instanceof t.SetField || e instanceof t.ArrayField) {
		let n = e.element;
		return n instanceof t.StringField ? Lo(n) ? "multi" : "tags" : null;
	}
	return n.FormulaField && e instanceof n.FormulaField ? "formula" : e instanceof t.StringField ? Lo(e) ? "select" : "text" : null;
}
function zo(e, t, n, i, a) {
	let o = R.foundry.data.fields, s = {
		path: t,
		label: z(e.label),
		hint: z(e.hint)
	};
	if (e instanceof o.SchemaField && !(e instanceof o.EmbeddedDataField && !e.fields)) {
		if (i > 4) return null;
		let r = Object.entries(e.fields ?? {}).map(([e, r]) => zo(r, `${t}.${e}`, n?.[e], i + 1, a)).filter((e) => !!e);
		return r.length ? {
			...s,
			children: r
		} : null;
	}
	if (e.model instanceof o.DataField && e instanceof o.ObjectField && n && typeof n == "object") {
		if (i > 4) return null;
		let r = Object.keys(n).map((r) => zo(e.model, `${t}.${r}`, n[r], i + 1, a)).filter((e) => !!e);
		return r.length ? {
			...s,
			children: r
		} : null;
	}
	if (Po.some((e) => e.test(t)) && e instanceof o.ArrayField && e.element instanceof o.SchemaField) {
		let r = Object.entries(e.element.fields).map(([e, n]) => {
			let r = n instanceof o.BooleanField && !!n.nullable, i = r ? "select" : Ro(n);
			return i ? {
				path: e,
				label: z(n.label),
				hint: z(n.hint),
				kind: i,
				...r ? {
					tri: !0,
					choices: Fo(t, e)
				} : {}
			} : null;
		}).filter((e) => !!e);
		return {
			...s,
			kind: "records",
			fields: r,
			blank: e.element.getInitialValue?.() ?? {},
			value: (Array.isArray(n) ? n : []).map((e) => ({ ...e }))
		};
	}
	let c = Io(t), l = c && e instanceof o.SetField ? "multi" : c && (e instanceof o.StringField || e instanceof o.NumberField) ? "select" : Ro(e);
	if (!l) return null;
	let u = e.options?.persisted === !1, d = u ? Bo(a, t) : n, f = {
		...s,
		kind: l,
		value: d instanceof Set ? [...d] : d ?? null,
		...u ? { derived: !0 } : {}
	};
	c ? (f.choices = c, e instanceof o.NumberField && (f.numeric = !0)) : l === "select" && (f.choices = Lo(e)), l === "multi" && !c && (f.choices = Lo(e.element)), l === "multi" && Mo[t] && Array.isArray(f.value) && (f.chipStates = Mo[t](a, f.value));
	let p = l === "formula" ? No.find((e) => e.path.test(t)) : void 0;
	return p && (f.stepper = !0, p.label && (f.label = r(p.label))), l === "number" && Object.assign(f, {
		min: e.min,
		max: e.max,
		step: e.step,
		integer: !!e.integer,
		nullable: !!e.nullable
	}), f;
}
var Bo = (e, t) => t.split(".").reduce((e, t) => e?.[t], e);
function Vo(e, t) {
	let n = t.split(".");
	for (let t = n.length; t > 0; t--) {
		let r = n.slice(0, t).join("."), i = (r.startsWith("system.") ? e.system?.schema?.getField(r.slice(7)) : e.schema?.getField(r))?.label;
		if (typeof i == "string" && i) return i;
	}
	return null;
}
function Ho(e, t) {
	let n = R.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}, r = (e) => typeof e.type == "string" ? e.type : (Object.entries(R.CONST.ACTIVE_EFFECT_MODES ?? {}).find(([, t]) => t === e.mode)?.[0] ?? "").toLowerCase(), i = (e) => z(String(n[e]?.label ?? e));
	return [...e.allApplicableEffects?.() ?? []].flatMap((n) => [...n.system?.changes ?? n.changes ?? []].map((e, t) => ({
		c: e,
		changeIndex: t
	})).filter(({ c: e }) => e.key === t || e.key.startsWith(`${t}.`) || t.startsWith(`${e.key}.`)).map(({ c: t, changeIndex: a }) => {
		let o = n.parent && n.parent !== e ? P(n.parent, []).name : null, s = r(t);
		return {
			effect: n.id,
			itemId: n.parent && n.parent !== e ? n.parent.id : null,
			name: z(n.name),
			origin: o,
			active: !n.disabled && !n.isSuppressed,
			disabled: !!n.disabled,
			manual: !!n.flags?.["tavern-trpg"]?.manual,
			key: t.key,
			keyLabel: z(Vo(e, t.key)),
			mode: s ? i(s) : null,
			modeCode: s,
			value: t.value,
			changeIndex: a
		};
	}));
}
function Uo(e, t) {
	return {
		fieldInfo: (n, r) => e([], async () => {
			let e = t(n), i = r.itemId ? e.items.get(r.itemId) : e;
			if (!i) throw Error(`没有这件物品：${r.itemId}`);
			let { path: a } = r, o = a === "system" ? i.system?.schema : a.startsWith("system.") ? i.system?.schema?.getField(a.slice(7)) : i.schema?.getField(a);
			if (!o) throw Error(`官方没有这个字段：${a}`);
			let s = zo(o, a, Bo(i._source, a), 0, i), c = r.itemId ? [] : Ho(e, a), l = R.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {};
			return {
				tree: s,
				effects: c,
				attribution: null,
				derived: null,
				modes: Object.entries(l).map(([e, t]) => ({
					value: e,
					label: z(String(t.label ?? e)) ?? m(e)
				})),
				durationUnits: [...R.CONST.ACTIVE_EFFECT_DURATION_UNITS ?? []].map((e) => ({
					value: e,
					label: z(`EFFECT.DURATION.UNITS.${e}`) ?? m(e)
				}))
			};
		}),
		specialTraits: (n) => e([], async () => {
			let e = t(n)._source?.flags?.dnd5e ?? {}, r = /* @__PURE__ */ new Map();
			for (let [t, n] of Object.entries(R.CONFIG.DND5E.characterFlags ?? {})) {
				let i = R.foundry.utils.getProperty(e, t);
				if (n.deprecated && !i) continue;
				let a = n.type === Boolean ? "boolean" : n.type === Number ? "number" : "string", o = n.choices ? Object.entries(n.choices).map(([e, t]) => ({
					value: e,
					label: z(String(typeof t == "string" ? t : t?.label ?? e))
				})) : null, s = String(n.section ?? "");
				r.has(s) || r.set(s, {
					label: z(s),
					fields: []
				}), r.get(s).fields.push({
					key: t,
					path: `flags.dnd5e.${t}`,
					name: z(String(n.name ?? t)),
					hint: z(String(n.hint ?? "")),
					type: a,
					choices: o,
					value: i ?? null
				});
			}
			return { sections: [...r.values()] };
		})
	};
}
// src/rules/kernel/frame/hp-breakdown.ts
var Wo = (e, t, n) => (t ?? []).map((t) => {
	let r = t.document?.parent;
	return {
		name: z(String(t.document?.name ?? t.label ?? "")) ?? m(String(t.label ?? "")),
		value: String(t.value ?? ""),
		origin: r && r !== e && r.documentName === "Item" ? P(r, n).name : null
	};
});
function Go(e, t, n) {
	if (!t) return null;
	let r = e.system?._source?.attributes?.hp ?? {}, i = t.data ?? {}, a = globalThis, o = Number(e.system?.abilities?.[a.CONFIG?.DND5E?.defaultAbilities?.hitPoints ?? "con"]?.mod ?? 0);
	return {
		levels: Number(t.levels ?? 0),
		classes: (t.classes ?? []).map((t) => {
			let r = e.items.get(t.id), i = r?.advancement?.byType?.HitPoints?.[0], a = Number(r?.system?.levels ?? 0);
			return {
				id: String(t.id),
				name: r ? P(r, n).name : m(String(t.name ?? "")),
				total: Number(t.total ?? 0),
				levels: a,
				recorded: i ? Object.keys(i.value ?? {}).length : 0,
				adjusted: Number(i ? i.getAdjustedTotal(o) : t.total ?? 0)
			};
		}),
		ability: t.ability ? {
			name: m(String(t.ability.name ?? "")),
			mod: Number(t.ability.mod ?? 0)
		} : null,
		bonuses: {
			level: String(r.bonuses?.level ?? ""),
			overall: String(r.bonuses?.overall ?? "")
		},
		effects: {
			max: Wo(e, t.effects?.max, n),
			level: Wo(e, t.effects?.bonuses, n),
			overall: Wo(e, t.effects?.overall, n)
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
// src/rules/kernel/frame/shell-breakdown.ts
var Ko = globalThis, B = (e, t) => E(e) ?? m(t), qo = (e) => z(Ko.CONFIG?.DND5E?.abilities?.[e]?.label) ?? m(e), Jo = (e) => !!Ko.CONFIG?.DND5E?.abilities?.[e], V = (e, t, n, r = null, i) => ({
	id: e,
	label: t,
	of: r,
	n,
	value: i ?? String(n)
}), Yo = (e) => e.reduce((e, t) => e + t.n, 0), Xo = (e, t) => Number(Ko.dnd5e?.utils?.simplifyBonus?.(e, t) ?? 0);
function Zo(e, t, n) {
	let r = e.match(/^(?:attributes\.ac\.clamped\.([a-z]+)|attributes\.ac\.(dex)|abilities\.([a-z]+)\.mod)$/i), i = r ? (r[1] ?? r[2] ?? r[3]).toLowerCase() : null;
	return i && Jo(i) ? V(`term:${e}`, B("DND5E.AbilityModifier", ""), n, qo(i), t) : e === "attributes.ac.flat" ? V("flat", B("DND5E.Flat", ""), n, null, t) : e === "attributes.prof" ? V("prof", B("DND5E.ProficiencyBonus", ""), n, null, t) : V(`term:${e}`, m(`@${e}`), n, null, t);
}
function Qo(e, t) {
	let n = e.system?.attributes?.ac;
	if (!n) return null;
	let i = Number(n.value ?? 0), a = (e) => B(`DND5E.ARMORCLASS.FIELDS.attributes.ac.${e}.label`, e);
	if (Number.isFinite(n.override)) return {
		total: i,
		formula: null,
		override: !0,
		rows: [V("override", a("override"), Number(n.override))]
	};
	let o = e.getRollData({ deterministic: !0 }), s = o.attributes?.ac ?? n, c = [], l = Number(s.base ?? 0), u = [];
	for (let [, e] of String(s.formula ?? "").matchAll(/@([a-z.0-9_-]+)/gi)) {
		let t = String(Ko.foundry.utils.getProperty(o, e));
		if (e === "attributes.ac.armor" || t === "0") continue;
		let n = Number(t);
		Number.isFinite(n) ? (l -= n, u.push(Zo(e, t, n))) : u.push(Zo(e, t, 0));
	}
	let d = String(s.formula ?? "").includes("@attributes.ac.armor"), f = n.equippedArmor, p = n.activeFormula?.label ?? n.label, h = d ? f ? P(f, t).name : B("DND5E.ARMORCLASS.Calculation.Unarmored", "Unarmored") : z(String(n.label ?? "")) ?? B("DND5E.PropertyBase", "Base");
	if (l ? c.push(V("base", h, l)) : u[0]?.id === "flat" && (u[0] = {
		...u[0],
		label: h,
		of: null
	}), c.push(...u), Number(n.shield) && c.push(V("shield", n.equippedShield ? P(n.equippedShield, t).name : B("DND5E.EquipmentShield", "Shield"), Number(n.shield))), Number(n.bonus)) {
		let t = (e._prepareActiveEffectAttributions?.("system.attributes.ac.bonus") ?? []).filter((e) => e.type === "add");
		for (let e of t) c.push(V(`effect:${e.document?.id ?? c.length}`, z(String(e.document?.name ?? e.label ?? "")) ?? m(String(e.label ?? "")), Number.isFinite(Number(e.value)) ? Number(e.value) : 0, null, String(e.value)));
		let r = Number(n.bonus) - Yo(t.length ? c.filter((e) => e.id.startsWith("effect:")) : []);
		r && c.push(V("bonus", a("bonus"), r));
	}
	Number(n.cover) && c.push(V("cover", a("cover"), Number(n.cover)));
	let g = i - Yo(c);
	return g && c.push(V(Number(n.min) === i ? "min" : "other", Number(n.min) === i ? a("min") : r("其他"), g)), {
		total: i,
		formula: p ? z(String(p)) : null,
		override: !1,
		rows: c
	};
}
function $o(e) {
	let t = e.system?.attributes?.init;
	if (!t) return null;
	let n = String(t.ability || Ko.CONFIG?.DND5E?.defaultAbilities?.initiative || "dex"), i = [V("mod", B("DND5E.AbilityModifier", ""), Number(t.mod ?? 0), qo(n))];
	Number.isNumeric?.(t.prof?.term) && Number(t.prof?.flat) && i.push(V("prof", B("DND5E.ProficiencyBonus", ""), Number(t.prof.flat)));
	let a = Xo(t.roll?.bonus, e.getRollData());
	a && i.push(V("bonus", z(e.system.schema?.getField?.("attributes.init.roll.bonus")?.label) ?? r("先攻加值"), a));
	let o = Number(t.total ?? 0), s = o - Yo(i);
	return s && i.push(V("other", r("其他加值"), s)), {
		total: o,
		formula: null,
		override: !1,
		rows: i
	};
}
function es(e) {
	let t = e.system?.attributes?.concentration;
	if (!t) return null;
	let n = String(t.ability || Ko.CONFIG?.DND5E?.defaultAbilities?.concentration || "con"), i = [V("save", B("DND5E.SavingThrow", ""), Number(e.system?.abilities?.[n]?.save?.value ?? 0), qo(n))], a = Xo(t.roll?.bonus, e.getRollData());
	a && i.push(V("bonus", z(e.system.schema?.getField?.("attributes.concentration.roll.bonus")?.label) ?? r("专注加值"), a));
	let o = Number(t.save ?? 0), s = o - Yo(i);
	return s && i.push(V("other", r("其他加值"), s)), {
		total: o,
		formula: null,
		override: !1,
		rows: i,
		limit: Number(t.limit ?? 1)
	};
}
function ts(e) {
	let t = e.system?.skills;
	if (!t) return null;
	let n = e.getRollData(), i = {};
	for (let [e, a] of Object.entries(t)) {
		let t = [V("mod", B("DND5E.AbilityModifier", ""), Number(a.mod ?? 0), qo(String(a.ability)))];
		Number(a.prof?.flat) && t.push(V("prof", B("DND5E.ProficiencyBonus", ""), Number(a.prof.flat)));
		let o = Xo(a.roll?.bonus, n);
		o && t.push(V("bonus", r("调整值"), o));
		let s = Number(a.total ?? 0), c = s - Yo(t);
		c && t.push(V("other", r("其他调整值"), c)), i[e] = {
			total: s,
			formula: null,
			override: !1,
			rows: t
		};
	}
	return i;
}
function ns(e) {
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
var H = globalThis, rs = { configure: !1 }, is = { create: !1 }, as = () => [
	0,
	...Array.from({ length: 7 }, (e, t) => (t + 1) / 8).filter((e) => H.dnd5e.utils.formatCR(e, { narrow: !1 }).includes("/")),
	...Object.keys(H.CONFIG.DND5E.CR_EXP_LEVELS).map(Number).filter((e) => e > 0)
], os = {
	challengeRating: "challengeRating",
	totalLevel: "totalLevel"
}, ss = (e, t) => {
	let n = e.flags?.["tavern-trpg"]?.[os[t]];
	return typeof n == "number" && Number.isFinite(n) ? n : null;
}, cs = (e) => {
	if (e.system.isNPC) return Number.isFinite(e.system.details?.xp?.value) ? e.system.details.xp.value : null;
	let t = ss(e, "challengeRating");
	return t === null ? null : e.getCRExp(t);
}, ls = [
	/^_id$/,
	/^_stats(\.|$)/,
	/^type$/,
	/^items(\.|$)/,
	/^effects(\.|$)/,
	/^flags\.plutonium(\.|$)/,
	/^system\.advancement(\.|$)/
];
function us(e, t) {
	return !t || ls.some((e) => e.test(t)) ? !1 : t.startsWith("flags.") ? t.split(".").length >= 3 : t.startsWith("system.") ? !!e.system?.schema?.getField?.(t.slice(7)) : !!e.schema?.getField?.(t);
}
function ds(e, t, n, r) {
	if (!us(e, t)) throw Error(`不能改这个字段：${t}`);
	if (!r) return { [t]: n };
	let i = t.lastIndexOf(".");
	return { [`${t.slice(0, i)}.-=${t.slice(i + 1)}`]: null };
}
var fs = (e, t) => t ? e.items.get(t, { strict: !0 }) : e, ps = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => e === "document" || e === "anchor" || e === "fields" || e === "field" || e === "parent" ? void 0 : t));
function ms(e) {
	let t = /* @__PURE__ */ new Set([Object.prototype, H.foundry.abstract.DataModel.prototype]), n = [];
	for (let r = Object.getPrototypeOf(e); r && !t.has(r); r = Object.getPrototypeOf(r)) for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) t.get && !n.some(([t]) => t === e) && n.push([e, t.get]);
	return n;
}
function hs(e, t = 0, n = /* @__PURE__ */ new WeakSet()) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (t > 12 || n.has(e) || e instanceof H.foundry.abstract.Document) return;
	if (n.add(e), e instanceof Set) return [...e].map((e) => hs(e, t + 1, n));
	if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, r]) => [e, hs(r, t + 1, n)]));
	if (Array.isArray(e)) return e.map((e) => hs(e, t + 1, n));
	let r = {};
	for (let i of Object.keys(e)) {
		if (i === "parent" || i.startsWith("_")) continue;
		let a = hs(e[i], t + 1, n);
		a !== void 0 && (r[i] = a);
	}
	for (let [i, a] of ms(e)) {
		if (i in r || i === "parent" || i.startsWith("_")) continue;
		let o;
		try {
			o = a.call(e);
		} catch {
			o = void 0;
		}
		let s = hs(o, t + 1, n);
		s !== void 0 && (r[i] = s);
	}
	return r;
}
async function gs(e, t) {
	if (!e) return null;
	let n = new e({ document: t }), r = await n._prepareContext({ parts: [] });
	return n._preparePartContext(Object.keys(e.PARTS ?? {})[0] ?? "config", r, {});
}
var _s = {
	ability: (e, t) => e.rollAbilityCheck({ ability: t }, rs, is),
	tool: (e, t) => e.rollToolCheck({ tool: t }, rs, is),
	death: (e) => e.rollDeathSave({}, rs, is),
	hitDie: (e, t) => e.rollHitDie(t ? { denomination: t } : {}, rs, is),
	initiative: async (e) => {
		let t = e.getInitiativeRoll();
		return t ? (await t.evaluate({ allowInteractive: !1 }), [t]) : null;
	}
};
function vs(e, t, n) {
	return {
		sheet: (n, r = [], i, a) => e([], async () => {
			let e = t(n);
			if (i?.kind === "levels") {
				let t = await so(e);
				return {
					levels: t,
					originGrowth: go(e, t, r),
					originGrants: await Ao(e, t, r, a?.off, a?.base)
				};
			}
			if (i?.kind === "parts") return { parts: (await Ki(e, r, i.parts, !1)).parts };
			let o = H.dnd5e?.applications?.actor ?? {}, s = g(), c = [...e.allApplicableEffects()], l = {
				id: e.id,
				name: e.name,
				img: e.img,
				type: e.type,
				maxLevel: H.CONFIG.DND5E.maxLevel,
				challengeRatings: as(),
				rewardXp: cs(e),
				levelingXp: H.game.settings.get("dnd5e", "levelingMode") !== "noxp",
				flags: ps(e.flags ?? {}),
				system: hs(e.system),
				statuses: [...e.statuses ?? []],
				items: [...e.items].map((e) => ({
					...Fe(e),
					img: e.img,
					sort: e.sort,
					flags: ps(e.flags ?? {}),
					system: hs(e.system),
					labels: ps(e.labels ?? {})
				})),
				effects: c.map((e) => ({
					id: e.id,
					name: e.name,
					img: e.img,
					disabled: e.disabled,
					suppressed: e.isSuppressed ?? !1,
					origin: e.origin ?? null,
					from: e.parent?.documentName === "Item" ? {
						itemId: e.parent.id,
						name: e.parent.name
					} : null,
					statuses: [...e.statuses ?? []],
					duration: ps(e.duration),
					durationSource: ps(e._source?.duration ?? null),
					changes: ps(e.system?.changes ?? e.changes ?? [])
				}))
			};
			s.lap("data");
			let u = {
				items: [...e.items].map((e) => ({
					id: e.id,
					...P(e, r)
				})),
				effects: c.map((e) => ({
					id: e.id,
					itemId: e.parent?.documentName === "Item" ? e.parent.id : null,
					name: Xi(e),
					durationNote: Zi(e)
				}))
			};
			s.lap("names");
			let d = await Ki(e, r, i?.parts);
			s.lap("view");
			let f = await oo(e);
			s.lap("levels");
			let p = await We().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), m = Za(e, r, f, a?.off ?? [], p);
			s.lap("traits");
			let h = d.base, _ = i?.kind === "page" ? mo(e, h?.itemContext, h?.itemCategories, r) : void 0;
			s.lap("origins");
			let v = {
				hp: Go(e, await gs(o.HitPointsConfig, e), r),
				ac: Qo(e, r),
				init: $o(e),
				concentration: es(e),
				skills: ts(e),
				proficiency: ns(e)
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
					effects: ea(e, c, r),
					slots: ta(e)
				},
				ms: s.done()
			};
		}),
		roster: (t) => e([], async () => {
			let e = N("actorSizes", H.CONFIG.DND5E.actorSizes), n = N("creatureTypes", H.CONFIG.DND5E.creatureTypes);
			return [...H.game.actors].filter((e) => !t || t.includes(e.id)).map((t) => {
				let r = $i([...t.allApplicableEffects()]), i = [e[t.system?.traits?.size], n[t.system?.details?.type?.value]].filter(Boolean);
				return {
					id: t.id,
					name: t.name,
					img: t.img,
					type: t.type,
					system: hs(t.system),
					items: [...t.items].filter((e) => [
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
						classIdentifier: e.system?.classIdentifier ?? null
					})),
					conditions: r.filter(({ kind: e }) => e !== "effect").map(({ effect: e }) => Xi(e)),
					effects: r.filter(({ kind: e }) => e === "effect").map(({ effect: e }) => Xi(e)),
					kind: i
				};
			});
		}),
		difficulty: (t, n) => e([], async () => {
			let e = H.CONFIG.Actor.documentClass, r = (e) => e.map((e) => H.game.actors.get(e)).filter(Boolean), i = new e({
				name: "party",
				type: "group",
				system: {
					type: { value: "party" },
					members: r(t).map((e) => ({ actor: e.id }))
				}
			}), a = new e({
				name: "encounter",
				type: "encounter",
				system: { members: r(n).map((e) => ({
					uuid: e.uuid,
					quantity: { value: 1 }
				})) }
			}), o = i.system.level, s = i.system.creatures.length, [c, l, u] = (H.CONFIG.DND5E.ENCOUNTER_DIFFICULTY[o] ?? []).map((e) => e * s), d = await a.system.getDifficulty(i);
			return {
				rating: d,
				label: d ? E(`DND5E.ENCOUNTER.Difficulty.${d}`) : null,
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
		edit: (n, r) => e([], async () => {
			let e = t(n);
			for (let t of r) if (t.kind === "set") await e.update(ds(e, t.path, t.value, t.remove));
			else if (t.kind === "item") {
				let n = e.items.get(t.itemId, { strict: !0 });
				await n.update(ds(n, t.path, t.value, t.remove));
			} else if (t.kind === "itemDelete") await e.deleteEmbeddedDocuments("Item", [t.itemId]);
			else if (t.kind === "effect") {
				let n = fs(e, t.itemId).effects.get(t.effectId, { strict: !0 });
				await n.update(ds(n, t.path, t.value, t.remove));
			} else if (t.kind === "effectCreate") await fs(e, t.itemId).createEmbeddedDocuments("ActiveEffect", [t.data]);
			else if (t.kind === "effectDelete") await fs(e, t.itemId).deleteEmbeddedDocuments("ActiveEffect", [t.effectId]);
			else if (t.kind === "status") await e.toggleStatusEffect(t.statusId, t.levels === void 0 ? { active: t.active ?? !0 } : { levels: t.levels });
			else throw Error(`不认识的改动：${t.kind}`);
			return { edits: r.length };
		}, [n]),
		previewChallenge: (n, r) => e([], async () => {
			let e = t(n);
			if (r !== null && !as().includes(r)) throw Error("挑战等级不在可选范围内");
			if (!e.system.isNPC) return {
				xp: r === null ? null : e.getCRExp(r),
				proficiency: e.system.attributes.prof ?? null
			};
			let i = e.toObject();
			i.system.details.cr = r;
			let a = new e.constructor(i);
			return {
				xp: a.system.details.xp.value ?? null,
				proficiency: a.system.attributes.prof ?? null
			};
		}),
		awardExperience: (n, r) => e([], async () => {
			let e = t(n), i = e.system.details?.xp?.value;
			if (!e.system.isCharacter || !Number.isSafeInteger(i) || !Number.isSafeInteger(r) || r <= 0 || !Number.isSafeInteger(i + r)) throw Error("请输入有效的正整数经验值");
			return await H.dnd5e.applications.Award.awardXP(r, [e]), { value: e.system.details.xp.value };
		}, [n]),
		awardExperienceTo: (n, r, i) => e([], async () => {
			let e = [...new Set(n)].map((e) => t(e));
			if (!e.length) throw Error("请至少选一个接收经验的人物");
			let a = e.filter((e) => !e.system.isCharacter).map((e) => e.name);
			if (a.length) throw Error(`只有玩家角色类型能记经验：${a.join("、")}`);
			if (!Number.isSafeInteger(r) || r <= 0) throw Error("请输入有效的正整数经验值");
			if (!i && Math.floor(r / e.length) < 1) throw Error(`${r} XP 平分给 ${e.length} 人，每人不足 1 点`);
			let o = e.map((e) => Number(e.system.details.xp.value ?? 0));
			return await H.dnd5e.applications.Award.awardXP(r, e, { each: i }), e.map((e, t) => ({
				id: e.id,
				name: e.name,
				gained: Number(e.system.details.xp.value) - o[t],
				value: Number(e.system.details.xp.value)
			}));
		}, n),
		check: (r, i, a, o = []) => e(o, async () => {
			let e = _s[i];
			if (!e) throw Error(`没有这种检定：${i}`);
			return (await e(t(r), a))?.map(n) ?? null;
		}, [r]),
		glossary: () => e([], async () => {
			if (!di()) throw Error("开机时没有记下登记表原值（registry-keys.ts）");
			return {
				tables: Object.fromEntries(Object.entries(H.CONFIG.DND5E ?? {}).map(([e, t]) => [e, N(e, t)]).filter(([, e]) => Object.keys(e).length)),
				statuses: (H.CONFIG.statusEffects ?? []).flatMap((e) => typeof e?.name == "string" ? [{
					id: e.id,
					name: M(e.name, hi(e.id)) ?? d(e.name, null),
					img: e.img ?? null,
					manualCondition: Qi(e.id)
				}] : [])
			};
		}),
		fieldLabels: (t) => e([], async () => t.map(({ actorId: e, path: t }) => {
			let n = H.game.actors.get(e), r = /^state\.(?:actor|items\.(.+?))\.((?:system|name|img|flags)(?:\..*)?)$/.exec(t);
			if (!n || !r) return null;
			let i = r[1] ? f([...n.items], r[1]) : n;
			if (!i) return null;
			let a = r[2].split(".");
			for (let e = a.length; e > 0; e--) {
				let t = a.slice(0, e).join("."), n = (t.startsWith("system.") ? i.system?.schema?.getField(t.slice(7)) : i.schema?.getField(t))?.label;
				if (typeof n == "string" && n) return {
					field: E(n) ?? M(n, null) ?? d(n, null),
					...r[1] ? { item: P(i, []).name } : {}
				};
			}
			return null;
		})),
		deleteActors: (t) => e([], async () => {
			let e = t.filter((e) => H.game.actors.get(e));
			return e.length && await H.CONFIG.Actor.documentClass.deleteDocuments(e), { deleted: e };
		})
	};
}
// src/rules/kernel/frame/damage-rows.ts
var ys = globalThis, bs = {
	immunity: "Immunity",
	resistance: "Resistance",
	vulnerability: "Vulnerability",
	modification: "Modification"
}, xs = (e, t) => String(ys.game.i18n.localize(String(e ?? t)));
function Ss(e) {
	let t = [], n = (e, n) => {
		let r = bs[e];
		r && t.push(String(ys.game.i18n.format(`DND5E.DamageApplication.Change.${r}`, { type: n })));
	}, r = xs(ys.CONFIG.DND5E.damageTypes?.[e.type]?.label, String(e.type ?? ""));
	for (let t of Object.values(e.active ?? {})) if (t && typeof t == "object") {
		for (let [e, i] of Object.entries(t)) if (i === !0) n(e, r);
		else if (i && typeof i == "object") for (let [t, r] of Object.entries(i)) r === !0 && n(t, xs(ys.CONFIG.DND5E.damageResistanceTypes?.[e]?.label, e));
	}
	return e.active?.threshold && t.push(String(ys.game.i18n.localize("DND5E.DamageApplication.Change.Threshold"))), t;
}
function Cs(e, t, n) {
	let r = e.calculateDamage(ys.foundry.utils.deepClone(t), { ...n });
	return r ? [...r].map((e, n) => ({
		type: String(e.type ?? ""),
		from: Number(t[n]?.value ?? 0),
		to: Number(e.value ?? 0),
		notes: Ss(e)
	})) : null;
}
// src/rules/kernel/frame/commands-preview.ts
function ws(e, t) {
	return {
		levelPreview: (n, r, i, a = []) => e([], async () => {
			let e = t(n), o = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: P(e, a).name
			})), s = Number(e.system.attributes?.hp?.max ?? 0), c = Number(e.system.details?.level ?? 0), l = e.items.get(r), u = String(l?.system?.identifier ?? ""), d = Number(l?.system?.levels ?? 0) + i;
			if (!(await wr(vr().forLevelChange(e, r, i, { automaticApplication: !0 }), void 0)).finished) return {
				kernelStatus: "pending",
				reason: "advancement-manager-not-complete"
			};
			i < 0 && u && await k(e, u, d);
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
			let o = P(a, i).name, s = a.type, c = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: P(e, i).name,
				system: e.system
			})), l = Number(e.system.attributes?.hp?.max ?? 0), u = Number(e.system.details?.level ?? 0), d = String(a.system?.identifier ?? ""), f = String(a.system?.classIdentifier ?? ""), p = s === "class" && d ? await k(e, d, 0, !0) : s === "subclass" && f ? await k(e, f, 0, !0, Infinity, String(a.system?.identifier ?? "")) : [], m = await Fr(e, r);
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
			})), y = new Set(p), ee = c.filter((e) => y.has(e.id) && e.id !== r).map(({ id: e, type: t, name: n }) => ({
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
				removedGrants: ee,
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
// src/rules/kernel/frame/commands-traits.ts
var U = globalThis, W = () => U.dnd5e?.documents?.Trait, G = () => U.CONFIG?.DND5E ?? {}, Ts = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), K = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return E(t) ?? M(t, null) ?? d(t, null);
}, Es = (e) => typeof e == "object" && e && "$t" in e ? e : K(e), Ds = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], Os = (e, t) => t.includes(":") ? t : `${e}:${t}`, q = (e) => e.includes(":") ? e.split(":").at(-1) : e, ks = (e) => N("traits", G().traits ?? {})[e] ?? K(W()?.traitLabel?.(e) ?? e), As = (e, t) => K(String(W()?.keyLabel?.(Os(e, t), { trait: e }) ?? t));
function js(e, t) {
	return {
		raw: U.foundry.utils.getProperty(e._source, t) ?? {},
		now: U.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")) ?? {}
	};
}
async function Ms(e) {
	let t = await W().choices(e, { prefixed: !0 }), n = [], r = /* @__PURE__ */ new Map(), i = (e, t) => {
		for (let [a, o] of Object.entries(e ?? {})) n.push(a), t && r.set(a, [...r.get(a) ?? [], t]), o?.children && i(o.children, a);
	};
	return i(t, null), {
		tree: t,
		all: n,
		parents: r
	};
}
function Ns(e, t, n) {
	let { raw: r } = js(e, String(W().actorKeyPath(t))), i = t === "tool" ? Object.keys(r ?? {}) : t === "dm" ? Object.keys(r?.amount ?? {}) : Ds(r?.value), a = /* @__PURE__ */ new Set();
	for (let e of i) {
		let r = Os(t, e);
		if (n.includes(r)) a.add(r);
		else {
			let t = n.find((t) => t.split(":").at(-1) === e);
			t && a.add(t);
		}
	}
	return a;
}
function Ps(e, t) {
	let n = [], r = (t) => {
		for (let i of e.get(t) ?? []) n.push(i), r(i);
	};
	return r(t), n;
}
function Fs(e, t, n) {
	let r = Os(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
var Is = (e, t) => ({
	ref: e.ref,
	advancement: e.advancement,
	level: e.level,
	part: t
}), Ls = (e, t) => !!t && e.some((e) => l(e, t));
function Rs(e, t) {
	let n = e.items?.get?.(t.itemId);
	return n ? r("{0}-{1}", E(`TYPES.Item.${n.type}`) ?? K(String(n.type ?? "")), P(n, []).name) : r("成长");
}
function zs(e, t, n, i, a, s, c, l, u, d) {
	let f = Fs(l, t, q(n)), p = f.find((e) => !Ls(u, Is(e.level, e.key))) ?? f[0], m = p ? Is(p.level, n) : void 0, h = u.find((e) => !e.effect && !!e.part && (e.part === n || e.part.startsWith(`${t}:`) && e.part.split(":").at(-1) === q(n))), g = s.has(Os(t, "ALL")) || Ps(c, n).some((e) => s.has(e)), _ = !g && !s.has(n) && (Ls(u, m) || !!h), v = !!p || !!h, y = d.get(q(n));
	return {
		key: n,
		label: y ? o(String(i?.label ?? n), y, !0) : Es(i?.label ?? n),
		depth: a,
		...c.get(n)?.[0] ? { parent: c.get(n)[0] } : {},
		selectable: i?.selectable !== !1,
		chosen: s.has(n),
		covered: g,
		takenDown: _,
		automatic: v,
		...G().damageTypes?.[q(n)]?.isPhysical ? { physical: !0 } : {},
		...p ? {
			source: Rs(e, p.level),
			...p.key.author ? { author: p.key.author } : y ? { author: y } : {},
			...m ? { off: m } : {}
		} : h ? {
			source: r("已取下"),
			off: h
		} : y ? { author: y } : {}
	};
}
function Bs(e, t, n) {
	let { raw: r } = js(e, String(W().actorKeyPath(t))), i = {};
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
			r = Number(U.dnd5e?.utils?.simplifyBonus?.(n, o));
		} catch {
			r = null;
		}
		return {
			key: e,
			label: As(t, e),
			formula: n,
			total: r
		};
	});
	return {
		raw: r,
		state: {
			chosen: [...n],
			custom: String(r?.custom ?? ""),
			bypasses: Ds(r?.bypasses),
			communication: i,
			amounts: a
		},
		amountsView: s
	};
}
function Vs(e, t, n, r) {
	let i = /* @__PURE__ */ new Set();
	for (let r of t.chosen ?? []) {
		let t = Os(e, String(r));
		if (n.includes(t)) i.add(t);
		else {
			let e = n.find((e) => e.split(":").at(-1) === q(String(r)));
			if (!e) throw Error(`没有这个特质选项：${r}`);
			i.add(e);
		}
	}
	for (let e of [...i]) Ps(r, e).some((e) => i.has(e)) && i.delete(e);
	return {
		chosen: [...i],
		leaves: [...new Set([...i].map(q))]
	};
}
var Hs = (e, t, n) => Object.fromEntries(Object.keys(t ?? {}).filter((e) => !n(e)).map((t) => [`${e}.-=${t}`, null]));
function Us(e) {
	if (e.trim()) {
		if (typeof U.Roll?.validate == "function" && !U.Roll.validate(e)) throw Error(`伤害修正公式不正确：${e}`);
		try {
			new U.Roll(e);
		} catch {
			throw Error(`伤害修正公式不正确：${e}`);
		}
	}
}
function Ws(e, t) {
	return {
		traitChoices: (n, r, i = []) => e([], async () => {
			let e = t(n);
			if (!G().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = await so(e), o = await We().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), { tree: s, all: c, parents: l } = await Ms(r), u = Ns(e, r, c), d = [], f = (t, n, s) => {
				let c = zs(e, r, t, n, s, u, l, a, i, o);
				return d.push(c), c;
			}, p = [], m = [], h = () => {
				if (!m.length) return;
				let e = Ts.has(r) ? K("DND5E.DamageTypes") : r === "ci" ? K("DND5E.Conditions") : ks(r);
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
			for (let [e, t] of Object.entries(s)) if (e === Os(r, "ALL")) {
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
			let { raw: g, state: _, amountsView: v } = Bs(e, r, u), y = Ts.has(r) ? Object.entries(G().itemProperties ?? {}).filter(([, e]) => e?.isPhysical).map(([e, t]) => ({
				key: e,
				label: K(t.label ?? e)
			})) : [], ee = Object.entries(G().communicationTypes ?? {}).map(([e, t]) => {
				let n = g?.communication?.[e];
				return {
					key: e,
					label: K(t?.label ?? e),
					value: Number(n?.value ?? 0) || null,
					units: String(n?.units ?? ""),
					unitsOptions: Object.entries(G().movementUnits ?? {}).map(([e, t]) => ({
						value: e,
						label: K(t?.label ?? e)
					}))
				};
			}), b = r === "dm" ? z("DND5E.DamageModification.Hint") ?? void 0 : void 0, te = Ts.has(r) ? z(r === "dm" ? "DND5E.DamageModification.BypassHint" : "DND5E.DAMAGE.PhysicalBypass.Hint") ?? void 0 : void 0;
			return {
				trait: r,
				path: String(W().actorKeyPath(r)),
				label: ks(r),
				groups: p,
				rows: d,
				bypasses: y,
				communication: ee,
				...b ? { hint: b } : {},
				...te ? { bypassHint: te } : {},
				state: {
					..._,
					amountsView: v,
					automatic: d.filter((e) => e.automatic).map((e) => e.key)
				}
			};
		}),
		traitRemove: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!G().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = String(W().actorKeyPath(r)), { raw: o } = js(e, a), s = JSON.parse(JSON.stringify(o ?? {})), c = i.startsWith(`${r}:`) ? i.slice(r.length + 1) : i;
			if (c.startsWith("custom:")) {
				let e = c.slice(7);
				s.custom = String(o?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter((t) => t && t !== e).join(";");
			} else if (c.startsWith("communication:")) {
				let e = c.slice(14);
				s.communication && delete s.communication[e];
			} else {
				let e = q(c);
				r === "tool" ? delete s[e] : r === "dm" ? delete s.amount?.[e] : s.value = Ds(o?.value).filter((t) => t !== e);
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
			if (!G().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let { all: a, parents: o } = await Ms(r), { chosen: s, leaves: c } = Vs(r, i, a, o), { raw: l } = js(e, String(W().actorKeyPath(r))), u = JSON.parse(JSON.stringify(l ?? {}));
			if (r === "tool") {
				let t = (e) => a.some((t) => (o.get(t) ?? []).includes(e)), n = [...new Set(s.flatMap((e) => {
					let n = a.filter((n) => !t(n) && Ps(o, n).includes(e));
					return n.length ? n.map(q) : [q(e)];
				}))], i = JSON.parse(JSON.stringify(U.foundry.utils.getProperty(e._source, "system.tools") ?? {})), c = Hs("system.tools", i, (e) => n.includes(e));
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
					let i = Os(r, e);
					if (!a.includes(i) && !a.some((t) => t.split(":").at(-1) === q(e))) throw Error(`没有这种伤害类型：${e}`);
					Us(String(n)), t[q(e)] = String(n).trim();
				}
				let n = (i.bypasses ?? []).filter((e) => {
					if (!G().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
					return !0;
				});
				u.amount = t, u.bypasses = n;
				let o = String(W().actorKeyPath(r));
				return await e.update({
					[o]: u,
					...Hs(`${o}.amount`, l?.amount, (e) => e in t)
				}), {
					trait: r,
					count: Object.keys(t).length
				};
			}
			if (u.value = c, ("custom" in (l ?? {}) || r !== "languages") && (u.custom = String(i.custom ?? "")), Ts.has(r) && (u.bypasses = (i.bypasses ?? []).filter((e) => {
				if (!G().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
				return !0;
			})), r === "languages") {
				let e = {};
				for (let [t, n] of Object.entries(i.communication ?? {})) {
					if (!G().communicationTypes?.[t]) throw Error(`没有这种交流方式：${t}`);
					let r = Number(n?.value ?? 0);
					if (!Number.isFinite(r) || r <= 0) continue;
					let i = String(n?.units || U.dnd5e?.utils?.defaultUnits?.("length") || Object.keys(G().movementUnits ?? {})[0] || "");
					if (!G().movementUnits?.[i]) throw Error(`没有这种距离单位：${i}`);
					e[t] = {
						value: Math.round(r),
						units: i
					};
				}
				u.communication = e;
			}
			let d = String(W().actorKeyPath(r));
			return await e.update({
				[d]: u,
				...r === "languages" ? Hs(`${d}.communication`, l?.communication, (e) => e in (u.communication ?? {})) : {}
			}), {
				trait: r,
				count: c.length
			};
		})
	};
}
// src/rules/kernel/frame/attribute-panel.ts
var Gs = globalThis, Ks = [
	"race",
	"background",
	"class",
	"growth",
	"feat",
	"item",
	"other",
	"manual",
	"override"
], qs = /* @__PURE__ */ new Set([
	"equipment",
	"weapon",
	"loot",
	"consumable",
	"container",
	"tool"
]), Js = (e) => Object.keys(e.system?.abilities ?? {}), Ys = (e) => {
	let t = Gs.CONFIG?.DND5E?.abilities?.[e]?.label;
	return m(t ? String(t) : e);
}, Xs = (e) => e ? e.type === "race" ? "race" : e.type === "background" ? "background" : e.type === "class" || e.type === "subclass" ? "class" : e.type === "feat" ? "feat" : qs.has(e.type) ? "item" : "other" : "other", Zs = (e, t) => t === "AbilityScoreImprovement" && (e?.type === "class" || e?.type === "subclass") ? "growth" : Xs(e), Qs = (e) => {
	let t = e?.flags?.plutonium?.prop;
	return t === "classFeature" || t === "subclassFeature" ? "class" : Xs(e);
}, $s = (e, t) => !!e && !!t && e.ref === t.ref && (e.advancement ?? "") === (t.advancement ?? "") && (e.level ?? -1) === (t.level ?? -1) && (e.part ?? "") === (t.part ?? "") && (e.effect ?? "") === (t.effect ?? "") && (e.change ?? -1) === (t.change ?? -1), ec = (e, t) => !!t && e.some((e) => $s(e, t)), tc = () => Ks.reduce((e, t) => (e[t] = [], e), {}), nc = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, rc = (e, t) => s(e).filter((e) => e.type === "AbilityScoreImprovement").flatMap((e) => p(e.adv, e.level).amounts).filter((e) => e.key === t).reduce((e, t) => e + nc(t.value), 0);
function ic(e, t, n = []) {
	let r = Js(e), i = Object.fromEntries(r.map((e) => [e, tc()])), a = [], o = (e) => e ? P(e, t).name : null, l = (e, t) => {
		let n = i[e];
		n?.[t.column] && n[t.column].push(t);
	};
	for (let t of s(e)) {
		if (t.type !== "AbilityScoreImprovement") continue;
		let r = t.item, i = Zs(r, t.type);
		for (let a of p(t.adv, t.level).amounts) {
			let s = String(a.key);
			if (!Js(e).includes(s)) continue;
			let u = c(r) ? {
				ref: c(r),
				advancement: t.adv.id,
				level: t.level,
				part: s
			} : null;
			l(s, {
				id: `adv:${r.id}:${t.adv.id}:${t.level}:${s}`,
				key: s,
				column: i,
				sourceName: o(r),
				effectName: m(String(t.adv.title ?? t.type)),
				sourceItemId: r.id,
				sourceType: String(r.type ?? ""),
				effectId: null,
				changeIndex: null,
				value: String(a.value),
				modeCode: "add",
				modeLabel: null,
				label: null,
				off: u,
				takenDown: ec(n, u),
				manual: !1
			});
		}
	}
	for (let t of n) {
		if (!t.advancement || !t.part) continue;
		let n = [...e.items].find((e) => c(e) === t.ref);
		if (!n) continue;
		let r = n.advancement?.byId?.[t.advancement];
		if (!r) continue;
		let a = Zs(n, String(r.constructor?.typeName ?? r.type));
		i[t.part] && (i[t.part][a].some((e) => $s(e.off, t)) || l(t.part, {
			id: `off-adv:${t.ref}:${t.advancement}:${t.level ?? 0}:${t.part}`,
			key: t.part,
			column: a,
			sourceName: o(n),
			effectName: m(String(r.title ?? r.type)),
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: null,
			changeIndex: null,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: m(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		}));
	}
	for (let t of Js(e)) for (let r of Ho(e, `system.abilities.${t}.value`)) {
		let i = r.itemId ? e.items.get(r.itemId) : null, a = !!r.manual, s = a ? r.modeCode === "override" ? "override" : "manual" : Qs(i), u = [...i?.effects?.get(r.effect)?.system?.changes ?? i?.effects?.get(r.effect)?.changes ?? []], d = i && c(i) ? {
			ref: c(i),
			effect: r.effect,
			...u.length > 1 ? {
				change: r.changeIndex ?? 0,
				part: t
			} : {}
		} : null;
		l(t, {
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
			off: d,
			takenDown: !!r.disabled || ec(n, d),
			manual: a
		});
	}
	for (let t of n) {
		if (!t.effect || t.change === void 0) continue;
		let n = [...e.items].find((e) => c(e) === t.ref);
		n && !Object.values(i).some((e) => e[Qs(n)].some((e) => e.effectId === t.effect && e.changeIndex === t.change)) && t.part && l(t.part, {
			id: `off-fx:${t.ref}:${t.effect}:${t.change}`,
			key: t.part,
			column: Qs(n),
			sourceName: o(n),
			effectName: null,
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: t.effect,
			changeIndex: t.change,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: m(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		});
	}
	return {
		abilities: Js(e).map((t) => {
			let n = nc(e._source?.system?.abilities?.[t]?.value), r = rc(e, t), a = e.system.abilities[t];
			return {
				key: t,
				label: Ys(t),
				original: n - r,
				storedBase: n,
				advancementTotal: r,
				final: nc(a?.value),
				mod: nc(a?.mod),
				save: nc(a?.save?.value ?? a?.save),
				saveProf: nc(a?.proficient),
				cap: nc(Gs.CONFIG?.DND5E?.maxAbilityScore ?? a?.max ?? 20),
				columns: i[t]
			};
		}),
		columns: Ks,
		warnings: a
	};
}
function ac(e, t) {
	return {
		attributePanel: (n, r = [], i = []) => e([], async () => ic(t(n), r, i)),
		setAbilityOriginal: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!e.system?.abilities?.[r]) throw Error(`没有这个属性：${r}`);
			if (!Number.isInteger(i) || i < 0) throw Error("原始值要是 0 以上的整数");
			let a = rc(e, r), o = nc(Gs.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[r].max ?? 20), s = i + a;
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
				let r = rc(e, t), o = nc(Gs.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[t].max ?? 20), s = n + r;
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
var oc = globalThis;
async function sc(e, t) {
	let n = C, r = [];
	if (e instanceof n.Charactermancer_ImmResVulnSelect) return {
		slots: Hn(n, e) ?? [],
		cleanup: r
	};
	let i = (e._available ?? [])[t];
	return e._state.ixSet = t, e instanceof n.Charactermancer_ExpertiseSelect ? {
		slots: Vn(n, e, i, r),
		cleanup: r
	} : ((i?.all?.length || i?.choose?.some((e) => e.fromFilter)) && await e.pNotRender(), {
		slots: Bn(n, e, i ?? {}, r),
		cleanup: r
	});
}
var cc = (e) => ({
	title: e.hints?.length ? D(e.hints.join(" ")) : null,
	count: e.count,
	options: e.options.map((t) => ({ label: t.text ?? i(t.label, e.options.map((e) => e.label), T(t.label)) }))
}), lc = {
	async read({ comp: e, opts: t }, n) {
		let i = C.Charactermancer_ImmResVulnSelect && e instanceof C.Charactermancer_ImmResVulnSelect ? 1 : Math.max(1, (e._available ?? []).length), a = [];
		for (let t = 0; t < i; t++) {
			let { slots: n, cleanup: o } = await sc(e, t);
			try {
				a.push({
					label: i > 1 ? r("方案 {0}", m(String(t + 1))) : null,
					groups: n.map(cc)
				});
			} finally {
				for (let e of o) e();
			}
		}
		return {
			kind: n,
			title: D(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: a,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let { slots: n, cleanup: r } = await sc(e, t.set ?? 0);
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
}, uc = {
	read({ comp: e, opts: t }, n) {
		let r = e.constructor, i = r._PROP_METAS.map((t) => {
			let n = e._tables[t.prop];
			return {
				title: D(r._PROP_TO_FULL?.[t.prop]),
				count: t.count || 1,
				custom: !0,
				options: (n?.rows ?? []).map((e) => ({ label: u(oc.Renderer.stripTags(String(e?.[1] ?? ""))) }))
			};
		});
		return {
			kind: n,
			title: D(e.modalTitle),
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
function dc(e) {
	let t = String(e?.entity?.name ?? e?.name ?? ""), n = oc.UrlUtil?.PAGE_TO_PROPS?.[e?.page]?.[0];
	return n && e?.hash && e?.source ? o(t, {
		propDroppable: n,
		source: e.source,
		hash: e.hash,
		page: e.page
	}) : u(t);
}
var fc = (e) => T(Vt("abilities")[e] ?? e), pc = {
	read({ comp: e, opts: t }, n) {
		let { count: i, required: a } = e._getOptionsNameAndCount(), o = e._optionsSet.map((e, t) => ({
			label: dc(e),
			disabled: a.includes(t)
		})), s = e._optionsSet[0]?.optionsMeta?.name;
		return {
			kind: n,
			title: r(e._level == null ? "{0}" : "{0}（{1} 级）", u(String(s ?? "")), m(String(e._level ?? ""))),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: i - a.length,
						options: o
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		return t.default || await pc.select(e, t), e.pGetFormData();
	},
	async select(e, t) {
		let { count: n, required: r } = e._getOptionsNameAndCount(), i = C.ComponentUiUtil.getMetaWrpMultipleChoice(e, "ixsChosen", {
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
}, mc = {
	read({ comp: e, opts: t }, n) {
		let i = e.constructor, a = e._ability.map((t, n) => {
			let a = Object.keys(Vt("abilities")).filter((e) => t[e]).map((e) => r("{0} {1}", fc(e), m(`${t[e] > 0 ? "+" : ""}${t[e]}`))), o = [];
			if (t.choose?.from) o.push({
				title: r("选 {0} 项，各 +{1}", m(String(t.choose.count || 1)), m(String(t.choose.amount || 1))),
				count: t.choose.count || 1,
				options: t.choose.from.map((e) => ({ label: fc(e) }))
			});
			else if (t.choose?.weighted) {
				let e = i._getSortedWeightedFrom(t);
				for (let n of i._getSortedWeights(t)) o.push({
					title: r("+{0}", m(String(n))),
					count: 1,
					options: e.map((e) => ({ label: fc(e) }))
				});
			}
			return {
				label: a.length ? b(a, "，") : e._ability.length > 1 ? r("方案 {0}", m(String(n + 1))) : null,
				groups: o
			};
		});
		return {
			kind: n,
			title: D(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: a,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let n = t.set ?? 0, r = e._ability[n];
		if (!r) throw Error("方案不在作者给的范围里");
		if (e._state.ixSet = n, e.render(C.veE(document.createElement("div"))), r.choose?.from) {
			let n = e._lastMeta?.rowMetas ?? [];
			for (let r of t.picks?.[0] ?? []) {
				if (!n[r]) throw Error("选项不在作者给的范围里");
				e._state[n[r].propIsActive] = !0;
			}
		} else if (r.choose?.weighted) for (let [n, r] of (t.picks ?? []).entries()) for (let t of r) e._state[e._getWeightedProps(t, n).propWeightAbility] = !0;
		return e.pGetFormData();
	}
}, hc = {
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
			label: fc(e),
			value: Number(n._state[e] ?? 0)
		}));
		return {
			kind: t,
			title: D("Ability Score Improvement"),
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
}, gc = (e) => o(String(e.name), {
	propDroppable: "spell",
	source: e.source,
	hash: oc.UrlUtil.URL_TO_HASH_BUILDER[oc.UrlUtil.PG_SPELLS](e)
}, !0);
function _c(e) {
	let t = [];
	return e._spellDatas.forEach((n, r) => {
		n.level === 0 && (e.isAvailableClassSpell_(n) || e.isAvailableSubclassSpell_(n) || e.isAvailableExpandedSpell_(n)) && (e.isAlwaysKnownSpell_?.(n) || e.getExistingSpellMeta_?.(n) || t.push(r));
	}), t.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
var vc = {
	read({ comp: e, opts: t }, n) {
		let r = _c(e), i = Number(e._state.maxLearnedCantrips ?? 0) - Number(e._state.cntLearnedCantrips ?? 0);
		return {
			kind: n,
			title: D(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: Math.max(0, i),
						options: r.map((t) => ({ label: gc(e._spellDatas[t]) }))
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let n = _c(e), r = e._compsLevel[0], i = t.picks?.[0] ?? [];
		for (let e of i) {
			let t = n[e];
			if (t == null) throw Error("戏法不在作者给的候选里");
			r._state[r.constructor._getProps(t).ixLearned] = !0;
		}
		return e.cntLearnedCantrips = Number(e.cntLearnedCantrips ?? 0) + i.length, e.pGetFormData();
	}
};
// src/rules/kernel/frame/author-ask-equipment.ts
async function yc(e) {
	let t = await Cn(e);
	return t ? "unsupported" in t ? {
		kind: "special",
		quantity: 1,
		text: m(String(t.unsupported))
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
		text: m(JSON.stringify(e).slice(0, 80))
	};
}
var bc = {
	async read({ comp: e }, t) {
		let n = e._compCurrency.startingEquipment?.defaultData ?? [], r = [];
		for (let e of n) {
			let t = [];
			for (let [, n] of Object.entries(e)) t.push({ entries: await Promise.all(n.map(yc)) });
			r.push({ choices: t });
		}
		let i = e._compGold?.isAvailable ? e._compCurrency.rollableExpressionGold ?? null : null;
		return {
			kind: t,
			title: D(e._compCurrency.rollableExpressionGold ? "Starting Equipment" : "Equipment"),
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
}, J = globalThis, xc = () => C.veE(document.createElement("div"));
function Sc(e) {
	return e.type === "choose" ? e.sets.length > 1 || e.sets.some((e) => e.groups.some((e) => e.count > 0 && e.options.length > 0)) : e.type !== "enum" || e.options.length > 1;
}
var Cc = (e) => !!e._isChooseOptionsFeatures?.() && !!e._optionsSet?.[0]?.optionsMeta, wc = /* @__PURE__ */ new WeakSet();
async function Tc(e, t = !1) {
	(!wc.has(e) || t) && (wc.add(e), await e.pRender(xc()));
}
function Ec(e) {
	async function t(t) {
		let n = [];
		for (let r of t._subCompManagers ?? []) for (let t of r._subComps ?? []) {
			if (!t) continue;
			let r = t.constructor?.name ?? "?", i = await (e()[r] ?? e()["*"]).read({
				comp: t,
				opts: {}
			}, r);
			Sc(i.form) && n.push({
				sub: t,
				kind: r,
				part: i
			});
		}
		return n;
	}
	let n = {
		read: async ({ comp: e }, n) => {
			await Tc(e);
			let r = await t(e), i = e._getSelectedLoadeds?.()?.[0] ?? e._optionsSet?.[0];
			return {
				kind: n,
				title: i ? dc(i) : D(e.modalTitle),
				note: null,
				form: {
					type: "parts",
					parts: r.map((e) => e.part)
				},
				skippable: !1
			};
		},
		write: async ({ comp: n }, r) => {
			await Tc(n);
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
			auto: async ({ comp: e }) => Cc(e) ? Hc : (await Tc(e), (await t(e)).length ? Hc : e.pGetFormData()),
			read: async (e, t) => Cc(e.comp) ? pc.read(e, t) : {
				...await n.read(e, r),
				kind: t
			},
			write: async (e, i) => {
				let { comp: a } = e;
				return Cc(a) ? i.default ? a.pGetFormData() : (await pc.select(a, i), await Tc(a, !0), (await t(a)).length ? new Vc(r, {
					comp: a,
					opts: {}
				}) : a.pGetFormData()) : n.write(e, i);
			}
		},
		[r]: n
	};
}
var Dc = (e) => J.DataUtil.proxy.unpackUid("spell", e, "spell");
function Oc(e, t) {
	let n = [], i = e._getFlatSpellsInRange(t).filter((e) => !e.isExpanded), a = /* @__PURE__ */ new Map();
	for (let e of i.filter((e) => e.type !== "all" && e.filterExpression != null && !e.chooseFromGroup)) a.set(e.filterExpression, [...a.get(e.filterExpression) ?? [], e]);
	let o = [...a].map(([t, n]) => ({
		same: n,
		ents: e._modalFilterSpells.getEntitiesMatchingFilterExpression({ filterExpression: t }).slice().sort((e, t) => String(e.name).localeCompare(String(t.name)))
	})).sort((e, t) => Math.min(...e.ents.map((e) => Number(e.level))) - Math.min(...t.ents.map((e) => Number(e.level))));
	for (let { same: e, ents: t } of o) {
		let i = [...new Set(t.map((e) => Number(e.level)))], a = i.length === 1 ? i[0] === 0 ? r("戏法") : r("{0} 环法术", m(String(i[0]))) : r("法术");
		n.push({
			group: {
				title: r("{1}任选 {0} 条", m(String(e.length)), a),
				count: e.length,
				options: t.map((e) => ({ label: gc(e) }))
			},
			apply: (n, r) => r.forEach((r, i) => {
				let a = t[r];
				if (!a || !e[i]) throw Error("法术不在作者给的候选里");
				n._state[e[i].key] = J.DataUtil.proxy.getUid("spell", a);
			})
		});
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of i.filter((e) => e.chooseFromGroup)) s.set(e.chooseFromGroup, [...s.get(e.chooseFromGroup) ?? [], e]);
	for (let [e, t] of s) {
		let i = t[0].chooseFromCount ?? 1;
		n.push({
			group: {
				title: r("选 {0} 条法术", m(String(i))),
				count: i,
				options: t.map((e) => ({ label: gc(Dc(e.uid)) }))
			},
			apply: (n, r) => {
				let { propBase: a } = n._getProps_chooseFrom({ groupUid: e }), o = C.ComponentUiUtil.getMetaWrpMultipleChoice(n, a, {
					values: t.map((e) => e.uid),
					count: i,
					fnDisplay: () => ""
				});
				for (let e of r) {
					let t = o.rowMetas[e];
					if (!t) throw Error("法术不在作者给的候选里");
					n._state[t.propIsActive] = !0;
				}
			}
		});
	}
	let c = e._additionalSpellsFlat[t]?.meta?.ability?.choose ?? [];
	return c.length && n.push({
		group: {
			title: D("Spellcasting Ability"),
			count: 1,
			options: c.map((e) => ({ label: fc(e) }))
		},
		apply: (e, t) => {
			if (t.length) {
				let n = c[t[0]];
				if (!n) throw Error("属性不在作者给的范围里");
				e._state.ability = n;
			}
		}
	}), n;
}
var kc = (e, t, n) => e > 1 ? typeof n == "string" && n ? u(n) : r("方案 {0}", m(String(t + 1))) : null, Ac = {
	read: ({ comp: e, opts: t }, n) => {
		let r = e._additionalSpellsFlat.map((t, n) => ({
			label: kc(e._additionalSpellsFlat.length, n, t?.meta?.name),
			groups: Oc(e, n).map((e) => e.group)
		}));
		return {
			kind: n,
			title: D(e.modalTitle),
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
		return e._state.ixSet = n, Oc(e, n).forEach((n, r) => n.apply(e, t.picks?.[r] ?? [])), e.pGetFormData();
	}
}, jc = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: D(e.modalTitle),
		note: null,
		skippable: !t?.isUnskippable,
		form: {
			type: "enum",
			options: e._sizes.map((e) => {
				let t = J.Parser.sizeAbvToFull(e);
				return { label: D(t) ?? m(t) };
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
}, Mc = (e) => o(String(e.name), {
	propDroppable: "feat",
	source: e.source,
	hash: J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_FEATS](e)
}, !0);
function Nc(e, t) {
	let n = e._available[t] ?? {}, i = [], a = (t, n, r, a) => {
		let o = new Set(e._modalFilterFeats.getEntitiesMatchingFilterExpression({ filterExpression: r }).map((e) => J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_FEATS](e))), s = e._featDatas.map((e, t) => o.has(e._hash) ? t : -1).filter((e) => e >= 0).sort((t, n) => String(e._featDatas[t].name).localeCompare(String(e._featDatas[n].name)));
		i.push({
			type: t,
			ixs: s,
			group: {
				title: a,
				count: n,
				options: s.map((t) => ({ label: Mc(e._featDatas[t]) }))
			}
		});
	};
	if (n.any && a("choose", n.any, "Category=", r("任选 {0} 个专长", m(String(n.any)))), n.anyFromCategory) {
		let e = n.anyFromCategory.count || 1;
		a("chooseCategory", e, `Category=${n.anyFromCategory.category.join(";")}`, r("选 {0} 个专长", m(String(e))));
	}
	return i;
}
var Pc = {
	read: ({ comp: e, opts: t }, n) => {
		let i = e._available.map((t, n) => {
			let i = (C.StatGenUtilAdditionalFeats?.getUidsStatic?.(t) ?? []).map((e) => Mc(J.DataUtil.proxy.unpackUid("feat", e, "feat")));
			return {
				label: i.length ? r("固定：{0}", b(i, "、")) : kc(e._available.length, n),
				groups: Nc(e, n).map((e) => e.group)
			};
		});
		return {
			kind: n,
			title: D(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: i,
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	write: ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = t.set ?? 0;
		if (!e._available[n]) throw Error("方案不在作者给的范围里");
		return e._state.ixSet = n, Nc(e, n).forEach(({ type: n, ixs: r, group: i }, a) => {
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
}, Fc = "Charactermancer_Background_Features.other", Ic = "Charactermancer_Background_Features.manual", Lc = (e) => {
	let t = e.constructor;
	return [
		C.UtilsEntityBackground?.isCustomBackground?.(e._background) ? null : t._MODE_DEFAULT,
		t._MODE_OTHER_BACKGROUND,
		t._MODE_MANUAL
	].filter((e) => e != null);
}, Rc = (e) => o(String(e.name), {
	propDroppable: "background",
	source: e.source,
	hash: J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_BACKGROUNDS](e)
}, !0), zc = (e) => (e._modalFilter?.allData ?? []).map((e, t) => t).filter((t) => e._modalFilter.allData[t] !== e._background && e.constructor.getFeatureEntries(e._modalFilter.allData[t]).length).sort((t, n) => String(e._modalFilter.allData[t].name).localeCompare(String(e._modalFilter.allData[n].name))), Bc = {
	Charactermancer_Background_Features: {
		read: ({ comp: e, opts: t }, n) => {
			let r = Lc(e), i = r.indexOf(e._state.mode);
			return {
				kind: n,
				title: D(e.modalTitle),
				note: null,
				skippable: !t?.isUnskippable,
				form: {
					type: "enum",
					options: r.map((t) => ({ label: D(e.constructor._MODE_TO_FULL[t]) ?? m(String(t)) })),
					selected: i >= 0 ? i : null
				}
			};
		},
		write: ({ comp: e }, t) => {
			if (t.default) return e.getFormData();
			let n = Lc(e)[Number(t.value)];
			if (n == null) throw Error("选项不在作者给的范围里");
			e._state.mode = n;
			let r = e.constructor;
			return n === r._MODE_OTHER_BACKGROUND ? new Vc(Fc, {
				comp: e,
				opts: {}
			}) : n === r._MODE_MANUAL ? new Vc(Ic, {
				comp: e,
				opts: {}
			}) : e.getFormData();
		}
	},
	[Fc]: {
		read: ({ comp: e }, t) => ({
			kind: t,
			title: D("Choose Background"),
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
						options: zc(e).map((t) => ({ label: Rc(e._modalFilter.allData[t]) }))
					}]
				}]
			}
		}),
		write: ({ comp: e }, t) => {
			let n = zc(e)[t.picks?.[0]?.[0] ?? -1];
			if (n == null) throw Error("背景不在作者给的候选里");
			return e._state.ixBackgroundOther = n, e.getFormData();
		}
	},
	[Ic]: {
		read: (e, t) => ({
			kind: t,
			title: r("自定义特性"),
			note: null,
			skippable: !1,
			form: {
				type: "texts",
				groups: [{
					title: r("名称"),
					count: 1,
					custom: !0,
					options: []
				}, {
					title: r("内容"),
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
}, Vc = class {
	kind;
	subject;
	constructor(e, t) {
		this.kind = e, this.subject = t;
	}
}, Hc = Symbol("ask"), Uc = (e) => typeof e == "string" ? e.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "", Wc = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: D(e?.modalTitle ?? t?.title),
		note: D(Uc(t?.htmlDescription)),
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
}, Gc = globalThis, Kc = (e, t, n, r, i) => ({
	kind: e,
	title: t,
	note: D(Uc(i ?? r?.htmlDescription)),
	form: n,
	skippable: !!r?.isSkippable || (r && "isUnskippable" in r ? !r.isUnskippable : !1)
});
function qc(e) {
	let t = document.createElement("div");
	return e.render(C.veE(t)), t;
}
var Jc = (e) => [...e.querySelectorAll("select")], Yc = {
	read: ({ comp: e, opts: t }, n) => {
		let r = Jc(qc(e))[0];
		return r ? Kc(n, D(e.modalTitle), {
			type: "enum",
			options: [...r.options].map((e) => ({
				label: D(e.text) ?? m(e.text),
				disabled: e.disabled
			})),
			selected: r.selectedIndex
		}, t) : Wc.read({
			comp: e,
			opts: t
		}, n);
	},
	write: async ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = Jc(qc(e))[0], r = Number(t.value);
		if (!n || !Number.isInteger(r) || r < 0 || r >= n.options.length) throw Error("选项不在作者给的范围里");
		return n.selectedIndex = r, n.dispatchEvent(new Event("change")), e.pGetFormData();
	}
}, Xc = (e) => {
	let t = e.subclassFeature || e.__prop === "subclassFeature" || e.subclassSource ? "subclassFeature" : "classFeature", n = t === "subclassFeature" ? e.subclassFeature : e.classFeature, r = typeof n == "string" ? Gc.DataUtil?.class?.[t === "subclassFeature" ? "unpackUidSubclassFeature" : "unpackUidClassFeature"]?.(n) : null, i = {
		...r ?? {},
		...e,
		...r ? {
			className: r.className,
			classSource: r.classSource,
			level: r.level,
			source: e.source ?? r.source
		} : {}
	}, a = Gc.UrlUtil?.URL_TO_HASH_BUILDER?.[t]?.(i), s = String(e.tableDisplayName || e.name || "");
	return a && i.source ? o(s, {
		propDroppable: t,
		source: i.source,
		hash: a,
		page: t
	}, !0) : D(s) ?? m(s);
}, Zc = {
	"*": Wc,
	"InputUiUtil.pGetUserBoolean": {
		read: ({ opts: e }, t) => Kc(t, D(e.title), {
			type: "boolean",
			yes: D(e.textYes ?? "Yes"),
			no: D(e.textNo ?? "No")
		}, e),
		write: (e, t) => t.default ? !0 : !!t.value
	},
	"InputUiUtil.pGetUserEnum": {
		read: ({ opts: e }, t) => Kc(t, D(e.title), {
			type: "enum",
			options: (e.values ?? []).map((t) => {
				let n = e.fnDisplay ? e.fnDisplay(t) : t;
				return { label: typeof n == "string" ? D(n) ?? m(n) : m(String(n)) };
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
		read: ({ opts: e }, t) => Kc(t, D(e.title), {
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
		read: ({ opts: e }, t) => Kc(t, D(e.title), {
			type: "string",
			value: String(e.default ?? "")
		}, e),
		write: ({ opts: e }, t) => String(t.default ? e.default ?? "" : t.value ?? "")
	},
	Charactermancer_Class_HpIncreaseModeSelect: Yc,
	Charactermancer_OtherProficiencySelect: lc,
	Charactermancer_ExpertiseSelect: lc,
	Charactermancer_DamageResistanceSelect: lc,
	Charactermancer_DamageImmunitySelect: lc,
	Charactermancer_DamageVulnerabilitySelect: lc,
	Charactermancer_ConditionImmunitySelect: lc,
	Charactermancer_Background_Characteristics: uc,
	Charactermancer_AdditionalSpellsSelect: Ac,
	Charactermancer_Race_SizeSelect: jc,
	Charactermancer_AdditionalFeatsSelect: Pc,
	Charactermancer_AbilityScoreSelect: mc,
	EquipmentApp: bc,
	Charactermancer_Spell_Modal: vc,
	ActorAbilityScoreIncrease: hc,
	Charactermancer_Class_ProficiencyImportModeSelect: Yc,
	Charactermancer_Class_LevelSelect: {
		read: ({ comp: e, opts: t }, n) => {
			let i = e._maxPreviousLevel || 0, a = e._featureArr.map((t, n) => ({
				label: r("{0} 级", m(String(n + 1))),
				note: t.length ? b(t.map(Xc), "、") : null,
				disabled: !e._isSubclass && n < i
			}));
			return Kc(n, D(e.modalTitle), {
				type: "levels",
				levels: a,
				radio: e._isRadio,
				from: i,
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
Object.assign(Zc, Ec(() => Zc), Bc);
// src/rules/kernel/frame/author-ask.ts
var Qc = () => globalThis.VeCt?.SYM_UI_SKIP, $c = [
	"pGetUserBoolean",
	"pGetUserEnum",
	"pGetUserNumber",
	"pGetUserString",
	"pGetUserGenericButton"
], el = ["EquipmentApp", "ActorAbilityScoreIncrease"];
function tl(e, t) {
	let n = C;
	if (!n?.UtilApplications || !n?.InputUiUtil) throw Error("此版本 Plutonium 缺少提问入口（UtilApplications / InputUiUtil）");
	let r = 0, i = !1, a = null, o = [], s = null, c = (e) => {
		if (s) {
			let t = s;
			s = null, t(e);
		} else o.push(e);
	}, l = async (e, t, n) => n.skip ? e.skip ? e.skip() : Qc() : e.write(t, n), u = async (e) => {
		let t = e;
		for (; t instanceof Vc;) t = await d(t.kind, t.subject);
		return t;
	}, d = async (t, n) => {
		if (i) return null;
		let o = Zc[t] ?? Zc["*"];
		if (o.auto) {
			let e = await o.auto(n);
			if (e !== Hc) return e;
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
	}, f = n.UtilApplications, p = n.InputUiUtil, m = f.pGetImportCompApplicationFormData, h = Object.fromEntries($c.map((e) => [e, p[e]]));
	f.pGetImportCompApplicationFormData = (e) => d(e?.comp?.constructor?.name ?? "?", {
		comp: e.comp,
		opts: e
	});
	for (let e of $c) p[e] = (t = {}) => d(`InputUiUtil.${e}`, { opts: t });
	let g = el.map((e) => ({
		name: e,
		proto: n[e]?.prototype
	})).filter((e) => e.proto), _ = g.map(({ proto: e }) => ({
		render: Object.getOwnPropertyDescriptor(e, "render"),
		wait: e.pWaitForUserInput
	}));
	for (let { name: e, proto: t } of g) t.render = async function() {
		return this;
	}, t.pWaitForUserInput = async function() {
		return "_cntModesAvailable" in this && !this._cntModesAvailable ? Qc() : (typeof this.pInit == "function" && await this.pInit(), d(e, {
			comp: this,
			opts: {}
		}));
	};
	let v = n.Config, y = [["isGmForceSelectAllowedSources", !0], ["isGmUseBlocklist", !1]], ee = y.map(([e]) => v?.get?.("dataSources", e));
	for (let [e, t] of y) v?.setTemp?.("dataSources", e, t, { isSkipPermissionCheck: !0 });
	let b = () => {
		y.forEach(([e], t) => v?.setTemp?.("dataSources", e, ee[t], { isSkipPermissionCheck: !0 })), f.pGetImportCompApplicationFormData = m;
		for (let e of $c) p[e] = h[e];
		g.forEach(({ proto: e }, t) => {
			_[t].render ? Object.defineProperty(e, "render", _[t].render) : delete e.render, e.pWaitForUserInput = _[t].wait;
		});
	};
	return t().then((e) => {
		b(), c({
			done: !0,
			value: e
		});
	}, (e) => {
		b(), c({ error: e });
	}), {
		next: () => o.length ? Promise.resolve(o.shift()) : new Promise((e) => {
			s = e;
		}),
		async answer(e) {
			let t = a;
			if (!t) throw Error("作者现在没有在等回答");
			let n = await l(t.adapter, t.subject, e);
			a = null, t.resolve(n instanceof Vc ? u(n) : n);
		},
		abort() {
			i = !0;
			let e = a;
			a = null, e?.resolve(null);
		}
	};
}
// src/rules/kernel/frame/multiclass-gate.ts
var nl = globalThis;
function rl(e, t) {
	let n = (e) => Object.entries(e ?? {}).filter(([e, n]) => t.includes(e) && typeof n == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	}));
	if (!e || typeof e != "object") return [];
	if (Array.isArray(e.or) && e.or.length) return e.or.map(n).filter((e) => e.length);
	let r = n(e);
	return r.length ? [r] : [];
}
function il(e, t) {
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
async function al(e, t) {
	try {
		return rl((await ji({
			name: e.name,
			source: e.flags?.plutonium?.source ?? e.system?.source?.book
		}))?.multiclassing?.requirements, t);
	} catch {
		return rl(e.system?.multiclassing?.requirements, t);
	}
}
async function ol(e, t) {
	let n = Object.keys(nl.CONFIG?.DND5E?.abilities ?? {}), r = Object.fromEntries(n.map((t) => [t, Number(e.system?.abilities?.[t]?.value ?? 0)])), i = e.items.filter((e) => e.type === "class"), a = await Promise.all(i.map(async (e) => ({
		item: e,
		groups: await al(e, n)
	}))), o = [];
	for (let e of t) try {
		let t = await ji(e.entry), i = [], s = il(rl(t?.multiclassing?.requirements, n), r);
		s.ok || i.push({
			who: "new",
			groups: s.groups
		});
		for (let e of a) {
			let t = il(e.groups, r);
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
var sl = globalThis, cl = (e) => ({
	$t: "data",
	text: String(e)
}), ll = (e, ...t) => ({
	$t: "plugin",
	text: e,
	args: t
}), ul = (e) => [...e instanceof Set || Array.isArray(e) ? e : []].map(String);
function dl(e) {
	let t = e.system ?? {}, n = (t) => {
		let n = sl.dnd5e?.documents?.Trait?.actorKeyPath?.(t);
		if (!n) return [];
		let r = fl(e, n);
		return t === "skills" || t === "tool" ? Object.entries(r ?? {}).filter(([, e]) => Number(e?.value ?? e?.proficient ?? 0) > 0).map(([e]) => e) : ul(r?.value);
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
var fl = (e, t) => sl.foundry?.utils?.getProperty?.(e, t) ?? t.split(".").reduce((e, t) => e?.[t], e);
async function pl(e, t) {
	let n = dl(t), r = [], i = Vt("abilities"), a = Object.keys(n.abilities).filter((t) => n.abilities[t] !== e.abilities[t]);
	a.length && r.push({
		title: ll("属性值"),
		text: b(a.map((t) => ll("{0} {1} → {2}", T(i[t] ?? t), cl(e.abilities[t] ?? 0), cl(n.abilities[t]))), "、")
	}), n.hpMax !== e.hpMax && r.push({
		title: ll("生命上限"),
		text: ll("{0} → {1}", cl(e.hpMax), cl(n.hpMax))
	});
	let s = sl.dnd5e?.documents?.Trait;
	for (let t of Object.keys(n.traits)) {
		let i = n.traits[t].filter((n) => !e.traits[t]?.includes(n));
		if (!i.length) continue;
		let a = sl.CONFIG?.DND5E?.traits?.[t]?.labels?.title, c = [
			"weapon",
			"armor",
			"tool"
		].includes(t) ? await We() : null;
		r.push({
			title: a ? T(sl.game.i18n.localize(a), a) : cl(t),
			text: b(i.map((e) => {
				let n = String(s?.keyLabel?.(e, { trait: t }) ?? e), r = c?.get(e);
				return r ? o(n, r, !0) : $a(n) ?? cl(n);
			}), "、")
		});
	}
	let c = Vt("currencies"), l = Object.keys(n.currency).filter((t) => n.currency[t] !== (e.currency[t] ?? 0));
	return l.length && r.push({
		title: ll("钱币"),
		text: b(l.map((t) => ll("{0} {1}", T(c[t] ?? t), cl(`${n.currency[t] - (e.currency[t] ?? 0) > 0 ? "+" : ""}${n.currency[t] - (e.currency[t] ?? 0)}`))), "、")
	}), r;
}
// src/rules/kernel/frame/commands-import.ts
var ml = globalThis, Y = null;
function hl(e, t) {
	async function n(e) {
		if ("question" in e) return {
			kernelStatus: "pending",
			pending: { question: e.question },
			question: e.question
		};
		let { actorId: n, entry: r, before: i, grant: a, snap: o, original: s, origin: c, prop: l } = Y;
		if (Y = null, "error" in e) throw e.error;
		let u = t(n);
		(l === "class" || l === "subclass") && jr(u, c, "这次职业导入"), s && u.items.get(s) && String(u.system?.details?.originalClass ?? "") !== s && await u.update({ "system.details.originalClass": s });
		let d = e.value;
		if (a && typeof d?.status == "symbol" && d.status.description === "taskExitComplete") {
			let e = u.items.filter((e) => !i.has(e.id)), t = a.subclass ? e.find((e) => e.type === "subclass")?.system?.identifier ?? void 0 : void 0;
			await gr(u, a.cls, a.levels, e.map((e) => e.id), t);
		}
		let f = () => u.items.filter((e) => !i.has(e.id)), p = f().flatMap((e) => {
			let t = e.flags?.plutonium, n = t && !t.propDroppable && typeof t.page == "string" && t.page.endsWith(".html") ? ml.UrlUtil?.PAGE_TO_PROPS?.[t.page]?.[0] : null;
			return n ? [{
				_id: e.id,
				"flags.plutonium.propDroppable": n
			}] : [];
		});
		p.length && await u.updateEmbeddedDocuments("Item", p);
		let m = f().map((e) => ({
			_id: e.id,
			name: e.name,
			label: P(e, [r]).name,
			type: e.type,
			typeLabel: E(String(ml.CONFIG.Item.typeLabels?.[e.type] ?? "")),
			flags: { plutonium: e.flags?.plutonium ?? null }
		}));
		return {
			exit: typeof d?.status == "symbol" ? d.status.description ?? null : null,
			added: m,
			facts: await pl(o, u)
		};
	}
	return {
		importPlan: (n, r) => e([], async () => Li(t(n), r)),
		multiclassGate: (n, r) => e([], async () => ol(t(n), r)),
		importBegin: (r, i, a = [], o, s) => e([], async () => {
			if (Y) throw Error("上一次导入还没结束");
			let e = t(r), c = Ar(e);
			if (o) {
				let t = e.items.get(o), n = t?.type, r = String(t?.system?.classIdentifier ?? ""), i = String(t?.system?.identifier ?? ""), a = String(t?.system?.identifier ?? ""), s = await Fr(e, o);
				if (s) return {
					kernelStatus: "pending",
					reason: "remove-step-not-complete",
					step: s
				};
				n === "subclass" && r ? await k(e, r, 0, !1, Infinity, i) : n === "class" && a && await k(e, a, 0);
			}
			let l = ml.game.modules.get("plutonium")?.api, u = await l?.importer?.pGetImporter({ prop: i.prop });
			if (!u) throw Error(`作者没有「${i.prop}」的导入器`);
			let d = new Set(e.items.map((e) => e.id)), f = dl(e), p = s ? await Ri(e, i, s, u, l.importer.ImportOpts) : null, m = structuredClone(i.entry);
			m && typeof m == "object" && !Array.isArray(m.entries) && (m.entries = []);
			let h = tl(a, p ?? (() => u.pImportEntry(m, new l.importer.ImportOpts({ actor: e })))), g = s?.levels, _ = i.prop === "class" ? i.entry?.name : i.prop === "subclass" ? i.entry?.className : null;
			return Y = {
				run: h,
				actorId: r,
				prop: i.prop,
				origin: c,
				original: String(e.system?.details?.originalClass ?? ""),
				entry: i.entry,
				before: d,
				snap: f,
				...g?.length && _ ? { grant: {
					cls: mr(String(_)),
					levels: g,
					subclass: i.prop === "subclass"
				} } : {}
			}, n(await h.next());
		}, [r]),
		importAnswer: (t) => e([], async () => {
			if (!Y) throw Error("没有进行中的导入");
			return await Y.run.answer(t), n(await Y.run.next());
		}),
		importAbort: () => e([], async () => {
			if (!Y) return { actorId: null };
			let { run: e, actorId: t } = Y;
			e.abort();
			for (let t = await e.next(); "question" in t; t = await e.next()) e.abort();
			return Y = null, { actorId: t };
		})
	};
}
// src/rules/kernel/frame/commands.ts
var X = globalThis, gl = class extends Error {
	request;
	constructor(e) {
		super("KERNEL_NEEDS_DICE"), this.request = e;
	}
}, _l = class extends Error {
	where;
	constructor(e) {
		super("KERNEL_NEEDS_INPUT"), this.where = e;
	}
};
function vl(e, t) {
	let n = X.CONFIG.Dice, r = n.randomUniform, i = X.foundry.dice.terms.Die.prototype, a = Object.hasOwn(i, "roll"), o = i.roll, s = 0, c = 0;
	i.roll = function(...e) {
		return c = this.faces, o.apply(this, e);
	}, n.randomUniform = () => {
		if (s >= e.length) throw new gl({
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
		if (l(), e instanceof gl) return {
			used: s,
			needs: e.request
		};
		if (e instanceof _l) return {
			used: s,
			input: e.where
		};
		throw e;
	});
}
async function yl(e) {
	let t = X.game.socket, n = t.emit, r = [];
	t.emit = function(e, ...t) {
		if (e === "modifyDocument" || e === "modifyDocumentBatch") {
			let n = JSON.parse(JSON.stringify(e === "modifyDocument" ? [t[0]] : t[0]));
			for (let e of n) {
				let t = e.operation, n = e.action === "create" ? t.data : e.action === "update" ? t.updates : t.ids;
				for (let i of n ?? []) r.push({
					action: e.action,
					type: e.type,
					pack: t.pack ?? null,
					parentUuid: t.parentUuid ?? null,
					data: i
				});
			}
		}
		return n.call(this, e, ...t);
	};
	try {
		return {
			value: await e(),
			changes: r.filter((e) => e.action !== "get" && e.type !== "ChatMessage")
		};
	} finally {
		t.emit = n;
	}
}
function bl(e) {
	let t = X.foundry.applications.api.ApplicationV2.prototype, n = X.foundry.applications.sidebar?.AbstractSidebarTab, r = t.render;
	return t.render = function() {
		if (n && this instanceof n) return Promise.resolve(this);
		throw new _l(this.constructor.name);
	}, e().finally(() => {
		t.render = r;
	});
}
function xl(e) {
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
function Sl(e) {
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
var Cl = Promise.resolve();
function Q(e, t, n = [], r = {}) {
	let i = Cl.then(() => wl(e, t, n, r));
	return Cl = i.then(() => void 0, () => void 0), i;
}
async function wl(e, t, n, { ui: r = !1 }) {
	let i, a = [];
	try {
		({value: i, changes: a} = await yl(() => vl(e, () => r ? t() : bl(t)).then(async (e) => (await fe(), e))));
	} catch (e) {
		return {
			status: "error",
			error: e instanceof Error ? e.message : String(e),
			stack: e instanceof Error ? e.stack ?? null : null,
			changes: a
		};
	}
	let o = n.flatMap((e) => Me(Z(e))), s = i.value;
	return {
		status: i.needs ? "missing" : i.input ? "pending" : s?.kernelStatus ?? (o.length ? "unsupported" : "complete"),
		result: s ?? null,
		sources: Sl(a),
		changes: a,
		diceUsed: i.used,
		missing: i.needs ? { dice: i.needs } : i.missing ?? null,
		pending: i.input ? { input: i.input } : s?.pending ?? null,
		unsupported: o
	};
}
var Tl = Re(Q, Z), El = Ze(Q, Z), Dl = Tt(Q), Ol = kr(Q, Z), kl = Ir(Q, Z), Al = Ur(Q), jl = vs(Q, Z, xl), Ml = ws(Q, Z), Nl = Uo(Q, Z), Pl = Ws(Q, Z), Fl = ac(Q, Z), Il = ai(Q), Ll = kn(Q), Rl = hl(Q, Z), zl = { configure: !1 }, Bl = 15e3, Vl = { create: !1 }, Hl = {
	warmImport: () => _n(),
	...Rl,
	...Tl,
	...El,
	...Dl,
	...Ol,
	...kl,
	...Al,
	...jl,
	...Ml,
	...Nl,
	...Pl,
	...Fl,
	...Il,
	...Ll,
	roll: (e, t = {}, n = [], r = {}) => Q(n, async () => {
		let n = {
			basic: X.CONFIG.Dice.BasicRoll,
			d20: X.CONFIG.Dice.D20Roll,
			damage: X.CONFIG.Dice.DamageRoll
		}, i = new (r.kind ? n[r.kind] : X.Roll)(e, t, r.options ? structuredClone(r.options) : void 0);
		return await i.evaluate({ allowInteractive: !1 }), xl(i);
	}),
	damage: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = Z(e), i = n.system.attributes.hp, a = Number(i.value ?? 0) + Number(i.temp ?? 0), o = Array.isArray(t) ? Cs(n, t, r) : null;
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
	save: (e, t, n = []) => Q(n, async () => (await Z(e).rollSavingThrow({ ability: t }, zl, Vl))?.map(xl) ?? null, [e]),
	skill: (e, t, n = []) => Q(n, async () => (await Z(e).rollSkill({ skill: t }, zl, Vl))?.map(xl) ?? null, [e]),
	attack: (e, t, n = []) => Q(n, async () => {
		let n = Z(e).items.get(t, { strict: !0 }).system.activities.find((e) => e.type === "attack");
		if (!n) return null;
		let r = await n.rollAttack({}, zl, Vl), i = await n.rollDamage({}, zl, Vl);
		return {
			attack: r?.map(xl) ?? null,
			damage: i?.map(xl) ?? null
		};
	}, [e]),
	attribution: (e, t) => Object.fromEntries(t.map((t) => [t, (Z(e)._prepareActiveEffectAttributions(t) ?? []).map((e) => ({
		label: e.label,
		mode: e.mode,
		value: e.value
	}))])),
	unsupported: () => X.game.actors.contents.flatMap((e) => Me(e)),
	convert: async (e, t, n = {}) => {
		let r = await Ve(), i = {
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
				t = setTimeout(() => n(Error(`PROBE_TIMEOUT ${Bl}`)), Bl);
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
}, Ul = (e) => e instanceof Error ? e.message : String(e);
async function Wl(e, r, i) {
	let a = (e) => e.pack.docIdLocal, o = /* @__PURE__ */ new Map();
	if (await i(e) === null) return {
		accepted: e,
		errors: o
	};
	let s = (i, a, o) => {
		let s = new Set(a), c = (i) => {
			if (!s.has(i)) {
				s.add(i);
				for (let a of n(i.pack)) {
					if (t(a, r, [...s].map((e) => e.pack))) continue;
					let n = e.find((e) => !o.has(e) && t(a, r, [e.pack]));
					n && c(n);
				}
			}
		};
		return c(i), e.filter((e) => s.has(e));
	}, c = /* @__PURE__ */ new Set();
	for (let t of e) {
		let e = await i(s(t, /* @__PURE__ */ new Set(), /* @__PURE__ */ new Set()));
		e !== null && (c.add(t), o.set(a(t), e));
	}
	let l = /* @__PURE__ */ new Set(), u = async (e) => {
		if (l.has(e)) return;
		let t = s(e, l, c), n = await i(t);
		if (n !== null) o.set(a(e), n);
		else {
			l = new Set(t);
			for (let e of t) o.delete(a(e));
		}
	};
	for (let t of e) c.has(t) || await u(t);
	for (let t of e) c.has(t) && await u(t);
	return {
		accepted: e.filter((e) => l.has(e)),
		errors: o
	};
}
async function Gl(e, t) {
	let { BrewUtil2: n, DataUtil: r, Parser: i, Renderer: a } = globalThis;
	await n.pGetBrew(), r.brew.pLoadSourceIndex = async () => ({}), r.prerelease.pLoadSourceIndex = async () => ({});
	let o = a.item;
	await o.pPopulatePropertyAndTypeReference();
	let s = await o._pGetCacheSiteGenericVariants(), c = [
		"_propertyMap",
		"_typeMap",
		"entryMap",
		"_additionalTypeEntriesMap",
		"_masteryMap"
	], l = c.map((e) => o[e]), u = new Set(Object.values(r).filter((e) => typeof e?.pMergeCopy == "function")), { accepted: d, errors: f } = await Wl(e, new Set(Object.keys(i.SOURCE_JSON_TO_FULL).map((e) => e.toLowerCase())), async (e) => {
		let i = structuredClone(e.map((e) => e.doc)), a = "trpg-kernel-brew-check", d = [...u].map((e) => [e, e._mergeCache]), f = /* @__PURE__ */ new Set(), p = ["pLoadByMeta", "_pDoMetaMerge_handleCopyProp"].map((e) => [e, r[e]]);
		try {
			for (let [e] of d) e._mergeCache = {};
			for (let [e, t] of p) r[e] = (...e) => {
				let n = t.apply(r, e);
				if (n instanceof Promise) {
					f.add(n);
					let e = () => {
						f.delete(n);
					};
					n.then(e, e);
				}
				return n;
			};
			await n.pSetBrew(i);
			let e = n._pGetBrewProcessed_getMergedOutput({ cpyBrews: i });
			r._mutAddProps(e), await r._pDoMetaMerge(a, e);
			for (let [t, n] of Object.entries(e)) {
				if (!Array.isArray(n)) continue;
				let e = n.find((e) => e?._copy);
				if (e) return `${t}：${e.name ?? ""} 的 _copy 没有展开（${e._copy.source ?? ""}）`;
			}
			c.forEach((e, t) => {
				o[e] = structuredClone(l[t]);
			});
			let u = o._pGettingSiteGenericVariants;
			o._pGettingSiteGenericVariants = Promise.resolve(structuredClone(s)), o.addPrereleaseBrewPropertiesAndTypesFrom({ data: { itemMastery: t } });
			try {
				await o.pGetSiteUnresolvedRefItemsFromPrereleaseBrew({ brew: e });
			} finally {
				o._pGettingSiteGenericVariants = u;
			}
			return null;
		} catch (e) {
			return Ul(e);
		} finally {
			for (; f.size;) await Promise.allSettled(f);
			for (let [e, t] of p) r[e] = t;
			delete r._merged[a], c.forEach((e, t) => {
				o[e] = l[t];
			});
			for (let [e, t] of d) t === void 0 ? delete e._mergeCache : e._mergeCache = t;
		}
	}), p = d.map((e) => e.doc);
	await n.pSetBrew(p), p.length && o.addPrereleaseBrewPropertiesAndTypesFrom({ data: { itemMastery: t } });
	let m = await n._LOCK.pLock();
	try {
		await n._pGetBrewProcessed_({ lockToken: m });
	} finally {
		n._LOCK.unlock();
	}
	return {
		loaded: p.map((e) => e.head.docIdLocal),
		flattened: d.reduce((e, t) => e + t.flattened, 0),
		excluded: e.flatMap(({ pack: e, failures: t }) => {
			let n = f.get(e.docIdLocal);
			if (n === void 0) return [];
			let r = t.map(({ name: e, reason: t }) => `${e}：${t}`);
			return [{
				docIdLocal: e.docIdLocal,
				filename: e.filename,
				sources: e.sources,
				reason: [n, ...r].join("\n")
			}];
		})
	};
}
// src/rules/kernel/frame/module-roots.ts
var Kl = globalThis;
function ql(e, t) {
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
function Jl(e) {
	if (!e || !Object.keys(e).length) return;
	let t = Kl.fetch.bind(Kl);
	Kl.fetch = async (n, r) => {
		let i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, a = ql(e, new URL(i, location.href));
		if (!a) return t(n, r);
		let o = await t(n instanceof Request ? new Request(a, n) : a, r);
		return o.status === 404 ? t(n, r) : o;
	};
}
// src/ui/styles/build-frame.css?inline
var Yl = "html,body{color:var(--text);font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-ui);--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;background:var(--bg)!important}@media (prefers-color-scheme:dark){html,body{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark}}body,.application,.window-app{--background:var(--surface);--color-header-background:var(--head-bg);--color-border:var(--line);--color-tabs-border:var(--line);--color-fieldset-border:var(--line);--color-form-hint:var(--text3);--color-form-hint-hover:var(--text2);--color-form-label:var(--text2);--color-form-label-hover:var(--text);--color-text-emphatic:var(--text);--color-text-primary:var(--text);--color-text-secondary:var(--text2);--color-text-subtle:var(--text3);--color-text-selection:var(--text);--color-text-selection-bg:var(--primary-tint);--table-background-color:var(--surface);--table-header-bg-color:var(--bg-sunk);--table-header-border-color:var(--line);--table-header-text-color:var(--text);--table-row-color-even:var(--bg-sunk);--table-row-color-odd:transparent;--table-row-color-highlight:var(--primary-tint);--content-link-background:var(--primary-tint);--content-link-border-color:var(--primary-tint-line);--content-link-text-color:var(--primary-text);--content-link-icon-color:var(--primary-text);--color-text-dark-primary:var(--text);--hotbar-height:0px;--color-scheme:light}@media (prefers-color-scheme:dark){body,.application,.window-app{--color-scheme:dark}}.application,.window-app{overflow:hidden;color-scheme:var(--color-scheme)!important;background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border:var(--border) solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--shadow-3)!important}.application .window-header,.window-app .window-header{min-height:var(--hit);background:var(--head-bg)!important;color:var(--head-ink)!important;border:0!important;border-bottom:var(--border) solid var(--head-line)!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;padding:0 var(--sp-3)!important}.window-title{font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;font-weight:var(--fw-semibold)!important;color:inherit!important}.window-header button,.window-header .header-control,.window-header a{box-shadow:none!important;color:var(--head-ink2)!important;background:0 0!important;border:0!important;min-height:0!important}.window-header button:hover,.window-header .header-control:hover,.window-header a:hover{color:var(--head-ink)!important;background:var(--head-hover)!important}.window-content{background:var(--surface)!important;color:var(--text)!important;-webkit-backdrop-filter:none!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important}.window-resize-handle{opacity:.5;filter:none!important}.ve-app-window,.ve-window,.ve-ui-modal__overlay,.ve-hwin,.ve-ui-tab-side__wrp-tab{background:var(--surface)!important;color:var(--text)!important}.window-content a{color:var(--primary-text)!important}.window-content hr{border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important}.window-content h1,.window-content h2,.window-content h3,.window-content h4,.window-content h5{border:0;color:var(--text)!important;font-family:var(--font-sans)!important;text-shadow:none!important}.window-content table,.window-content th,.window-content td{color:var(--text)!important;border-color:var(--line)!important}.window-content button,.window-content .ve-btn{font:inherit;min-height:30px;padding:0 var(--sp-3);cursor:pointer;font-size:var(--fs-sm)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important}.window-content button:hover,.window-content .ve-btn:hover{background:var(--bg-hover)!important}.window-content .ve-btn-primary,.window-content button.ve-btn-primary{background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-btn-primary:hover{background:var(--primary-hover)!important}.window-content .ve-btn.active,.window-content button.active{background:var(--primary-tint)!important;border-color:var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content button:disabled,.window-content .ve-btn:disabled{opacity:.5;cursor:default}.window-content input[type=text],.window-content input[type=number],.window-content input[type=search],.window-content select,.window-content textarea{font:inherit;min-height:30px;font-size:var(--fs-sm)!important;color:var(--text)!important;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;box-shadow:none!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary)}.window-content button:focus-visible,.window-content input:focus-visible,.window-content select:focus-visible,.window-content textarea:focus-visible{outline-offset:1px;outline:2px solid var(--focus)!important}.window-content .ve-muted,.window-content .ve-text-muted{color:var(--text2)!important}", Xl = ".application.trpg-main{box-shadow:none!important;border:0!important;border-radius:0!important}.application.trpg-main>.window-header{display:none!important}.application.trpg-main>.window-content{padding:0!important}.application:not(.trpg-main)>.window-header{min-height:52px;background:var(--surface)!important;color:var(--text)!important;border-bottom:var(--border) solid var(--line)!important;padding:0 var(--sp-3) 0 var(--sp-5)!important}.application:not(.trpg-main) .window-title{font-size:var(--fs-xl)!important}.window-header [data-action=close]{border-radius:var(--r-sm);width:32px;height:32px;color:var(--text2)!important;font-size:0!important}.window-header [data-action=close]:before{content:\"✕\";font:16px/1 var(--font-sans)}.window-header [data-action=close]:hover{background:var(--bg-hover)!important;color:var(--text)!important}.ve-ui-tab__wrp-tab-heads--border{gap:var(--sp-1);counter-reset:trpg-step;flex-wrap:wrap;padding:var(--sp-3) var(--sp-4)!important;border:0!important;border-bottom:var(--border) solid var(--line)!important;background:var(--surface)!important;display:flex!important}.window-content .ve-ui-tab__btn-tab-head{counter-increment:trpg-step;align-items:center;gap:var(--sp-2);min-height:32px!important;padding:0 var(--sp-3)!important;border-radius:var(--r-pill)!important;color:var(--text2)!important;font-size:var(--fs-sm)!important;background:0 0!important;border:0!important;width:auto!important;transition:none!important;display:inline-flex!important}.window-content .ve-ui-tab__btn-tab-head:before{content:counter(trpg-step);border:var(--border) solid var(--line-ctrl);width:20px;height:20px;font-size:var(--fs-xs);border-radius:50%;place-items:center;display:inline-grid}.window-content .ve-ui-tab__btn-tab-head:hover{background:var(--bg-hover)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active{font-weight:var(--fw-semibold);background:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active:before{border-color:currentColor}.window-content hr.ve-hr-1.ve-w-100:has(+.ve-flex-h-right){display:none}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary){gap:var(--sp-2);border-top:var(--border) solid var(--line-ctrl);padding:var(--sp-3) var(--sp-4)!important;background:var(--bg-side)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn{font-weight:var(--fw-semibold);min-height:var(--hit)!important;padding:0 var(--sp-5)!important;font-size:var(--fs-md)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn-group{gap:var(--sp-2)}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-vr-2{display:none}.window-content .ve-flex-col:has(>hr.ve-hr-2:first-child){padding:var(--sp-3) 0;border:0;border-top:var(--border) solid var(--line);border-radius:0;margin:0;background:0 0!important}.window-content .ve-flex-col>hr.ve-hr-2:first-child{display:none}.window-content .ve-bold{font-weight:var(--fw-semibold)}.window-content .veapp__bg-foundry{background:var(--surface)!important}.window-content .stripe-even,.window-content .stripe-odd,.window-content .stripe-odd-table tr,.window-content .ve-cls-tbl__stripe-odd,.window-content .stripe-odd-table tbody tr:nth-child(odd){background:0 0!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary);margin:0;appearance:auto!important;background:0 0!important;border:0!important;width:16px!important;height:16px!important}.window-content input[type=checkbox]:before,.window-content input[type=checkbox]:after,.window-content input[type=radio]:before,.window-content input[type=radio]:after{content:none!important;display:none!important}:is(.window-content label:not(.p6-choice-option):has(>label>input[type=checkbox]),.window-content label:not(.p6-choice-option):has(>label>input[type=radio])){margin:0 0 var(--sp-1);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);cursor:pointer;padding:var(--sp-1) var(--sp-2)!important;background:var(--surface)!important}.window-content label:not(.p6-choice-option):has(>label>input:checked){border-color:var(--primary);background:var(--primary-tint)!important}.window-content .veapp__list-row,.window-content .manc__list-row{border-bottom:var(--border) solid var(--line);align-items:center;min-height:36px;background:var(--surface)!important}.window-content .veapp__list-row-hoverable:hover,.window-content .manc__list-row:hover{background:var(--bg-hover)!important}.window-content .veapp__list-row:has(input:checked){box-shadow:inset 3px 0 0 var(--primary);font-weight:var(--fw-semibold);background:var(--primary-tint)!important}:is(.window-content .ve-input-group:has(>.ve-btn-5et)>.ve-btn,.window-content .sortlabel .ve-btn,.window-content .ve-btn.sort){font-weight:var(--fw-semibold);background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important;font-size:var(--fs-xs)!important;border-radius:0!important}.window-content .manc-sp__btn-learn-spell,.window-content .manc-sp__btn-prepare,.window-content .ve-fltr__mini-pill{border-radius:var(--r-sm)!important}.window-content .manc-sp__btn-learn-spell.ve-active,.window-content .manc-sp__btn-prepare.ve-active,.window-content .ve-btn.ve-active:not(.ve-ui-tab__btn-tab-head){background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-fltr__mini-pill{background:var(--primary-tint)!important;border:var(--border) solid var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content .ve-ui-sel2__ipt-display,.window-content .ve-ui-sel2__ipt-search{min-height:var(--hit)!important;padding:0 var(--sp-3)!important;background:var(--surface)!important;color:var(--text)!important;font-size:var(--fs-md)!important}.window-content .ve-ui-sel2__wrp-options{border-radius:var(--r-sm);box-shadow:var(--shadow-2);z-index:20;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important}.window-content .ve-ui-sel2__disp-option{border-bottom:var(--border) solid var(--line);min-height:40px;font-weight:var(--fw-semibold);padding:0 var(--sp-4)!important;background:var(--surface)!important;color:var(--text)!important}.window-content .ve-ui-sel2__disp-option:hover,.window-content .ve-ui-sel2__disp-option:focus{box-shadow:inset 3px 0 0 var(--primary);outline:0;background:var(--bg-hover)!important}.window-content .ve-rd__h,.window-content .entry-title-inner,.window-content .ve-rd__h .entry-title-inner{font-family:var(--font-sans)!important;font-variant:normal!important;font-weight:var(--fw-semibold)!important;letter-spacing:0!important;color:var(--text)!important}.window-content table th,.window-content .ve-rd__table thead th,.window-content .ve-cls-tbl th{font-weight:var(--fw-semibold);font-size:var(--fs-xs);background:var(--bg-sunk)!important;color:var(--text2)!important}.window-content table td,.window-content table th{padding:var(--sp-1) var(--sp-2);border:0!important;border-bottom:var(--border) solid var(--line)!important}.window-content table{background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border-color:var(--line)!important}.window-content table tr{background:0 0!important}.window-content .ve-tbl-border{background:var(--line)!important}.window-content .ve-stats__th-name{background:var(--surface)!important;border-bottom:var(--border) solid var(--line)!important}.window-content .ve-stats__h-name{font-family:var(--font-sans)!important;font-variant:normal!important;font-size:var(--fs-lg)!important;font-weight:var(--fw-semibold)!important;color:var(--text)!important}.window-content .ve-stats__wrp-h-source,.window-content .ve-stats__wrp-h-source a{font-family:var(--font-sans)!important;font-size:var(--fs-xs)!important;color:var(--text3)!important}.application.trpg-main .ve-ui-tab__wrp-tab-body{padding:var(--sp-3) var(--sp-4)!important;background:var(--surface)!important;border:0!important}.window-content input[readonly],.window-content input:disabled{background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important}", Zl = ".p6-builder{width:100%;height:100%;min-height:0;font-family:var(--font-sans);flex-direction:column;display:flex}.p6-builder [hidden],.p6-builder .p6-builder-inactive{display:none!important}.p6-builder-nav{align-items:center;gap:var(--sp-1);padding:var(--sp-3) var(--sp-4);border-bottom:var(--border) solid var(--line);flex:none;display:flex;overflow-x:auto}.p6-builder button.p6-builder-tab,.p6-builder button.p6-builder-btn,.p6-builder button.p6-picker-row{color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);min-height:var(--hit);padding:0 var(--sp-3);font:inherit;cursor:pointer;transition:none}.p6-builder button.p6-builder-btn:hover,.p6-builder button.p6-builder-tab:hover,.p6-builder button.p6-picker-row:hover{background:var(--bg-hover)}.p6-builder .p6-builder-tab{align-items:center;gap:var(--sp-2);white-space:nowrap;flex:none;display:inline-flex}.p6-builder button.p6-builder-tab{min-height:32px;color:var(--text2);font-size:var(--fs-sm);border-radius:var(--r-pill)!important;background:0 0!important;border-color:#0000!important}.p6-builder button.p6-builder-tab:hover{background:var(--bg-hover)!important}.p6-builder-tab i{border:var(--border) solid var(--line-ctrl);border-radius:50%;place-items:center;width:20px;height:20px;font-style:normal;display:inline-grid}.p6-builder .p6-builder-tab[data-done=true] i{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}.p6-builder .p6-builder-past{padding:0 var(--sp-3);color:var(--text2);font-size:var(--fs-sm)}.p6-builder button.p6-builder-tab[aria-current],.p6-builder button.p6-builder-primary,.p6-builder button.p6-builder-btn[aria-pressed=true]{background:var(--primary)!important;color:var(--on-primary)!important}.p6-builder button.p6-builder-tab[aria-current] i{border-color:currentColor}.p6-builder button:disabled{cursor:not-allowed}.p6-builder button.p6-builder-btn:disabled{opacity:.55}.p6-builder .p6-builder-step{flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden;padding:0!important}.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-columns:minmax(175px,5fr) minmax(0,7fr);display:grid!important}.p6-builder-panel{flex-direction:column;min-width:0;min-height:0;display:flex;overflow:auto}.p6-native-body{padding:var(--sp-3) var(--sp-4);min-width:0}.p6-builder-selection{align-items:center;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);z-index:2;background:var(--surface);border-bottom:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex;position:sticky;top:0}.p6-builder-selection-title{min-width:4em;font-size:var(--fs-lg);font-weight:var(--fw-semibold);flex:1;margin:0}.p6-builder-selection .p6-builder-btn{min-height:32px!important}.p6-builder-split .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-flex-col{width:100%!important;overflow:visible!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-vr-1{display:none!important}.p6-builder-split .p6-native-body>.ve-flex:has(>.ve-vr-1)>.ve-vr-1+.ve-flex-col{display:none!important}.p6-builder-rail{border-right:var(--border) solid var(--line);min-width:0;min-height:0}.p6-picker{flex-direction:column;height:100%;min-height:0;display:flex}.p6-picker-search{min-height:var(--hit);width:auto;margin:var(--sp-3) var(--sp-4) var(--sp-2);color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);flex:none}.p6-picker-list{flex-direction:column;flex:1;min-height:0;display:flex;overflow:auto}.p6-builder button.p6-picker-row{justify-content:space-between;align-items:center;gap:var(--sp-2);text-align:left;flex:none;width:100%;display:flex;border:0!important;border-bottom:var(--border) solid var(--line)!important;border-radius:0!important}.p6-builder button.p6-picker-row[data-preview=true]{background:var(--primary-tint)!important;box-shadow:inset 2px 0 var(--accent)!important}.p6-builder .p6-picker-row[aria-pressed=true] .p6-picker-source:before{content:\"✓\";margin-right:var(--sp-2);color:var(--text)}.p6-picker-source,.p6-picker-status{color:var(--text2);font-size:var(--fs-xs)}.p6-picker-status{padding:var(--sp-2) var(--sp-4);flex:none;margin:0}.p6-builder-footer{justify-content:flex-end;align-items:center;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);background:var(--bg-side);border-top:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex}.p6-builder-hint{color:var(--text2);font-size:var(--fs-xs);margin-right:auto}.p6-builder-feedback{color:var(--danger-text);flex-basis:100%;margin:0}.p6-builder-feedback:empty{display:none}.p6-builder-switch{gap:var(--sp-2);padding:var(--sp-2) var(--sp-4);border-bottom:var(--border) solid var(--line);display:flex}.p6-builder-review{min-height:0;padding:var(--sp-4) var(--sp-5);flex:1;overflow:auto}.p6-builder-review h2{margin:0 0 var(--sp-4);font-size:var(--fs-xl)}.p6-builder-summary{gap:var(--sp-2) var(--sp-3);grid-template-columns:minmax(64px,100px) 1fr;margin:0;display:grid}.p6-builder-summary dt{color:var(--text2)}.p6-builder-summary dd{margin:0}.p6-builder-todo{margin-top:var(--sp-4);padding:var(--sp-3);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--warn-bg)}.p6-builder-todo-row{justify-content:space-between;gap:var(--sp-2);padding-top:var(--sp-2);align-items:center;display:flex}.p6-level{justify-content:space-between;align-items:center;gap:var(--sp-2);padding:var(--sp-1) 0;display:flex}.p6-level select{width:auto;min-height:34px;padding:0 var(--sp-3)}.p6-choice-progress{color:var(--accent-text);width:100%}.p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child):after{content:attr(title)}.window-content button.ve-btn-xxs:has(>.fa-check:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.window-content button.ve-btn-xxs:has(>.fa-check:only-child):after{content:\"选择\"}.p6-builder-spells .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-flex-col{flex:none!important;height:auto!important;overflow:visible!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-vr-1,.p6-builder-spells .manc__list-row>:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(5),:nth-child(6)){display:none!important}.p6-builder-spells .p6-native-body .manc__list:has(.manc__list-row)~.ve-input-group{display:none!important}.p6-builder-spells .manc__list-row{gap:var(--sp-2);min-height:var(--hit);justify-content:space-between}.p6-builder-spells .manc__list-row>:first-child{flex:1;width:auto!important}.p6-builder-spells .manc__list-row>:nth-child(7){flex:0 0 4.5em;text-align:right!important;width:auto!important}.p6-builder-spells .manc__list-row>:last-child{gap:var(--sp-1);flex:none;display:flex;width:auto!important}@media (width<=520px){.p6-builder-rail{border-right:0}.p6-builder-nav,.p6-builder-footer,.p6-builder-review{padding-inline:var(--sp-3)}.p6-builder-attributes .p6-native-body{padding-inline:var(--sp-2);overflow-x:auto}.p6-builder-attributes .ve-statgen-pb__cell{min-width:0!important}.p6-builder-attributes .ve-statgen-shared__ipt:not(.ve-statgen-pb__ipt-budget){width:41px!important;padding-inline:var(--sp-1)!important}.p6-builder-attributes select.ve-statgen-shared__ipt{appearance:none;text-align:center;padding-inline:0!important}}.p6-choice-instruction{display:none!important}.p6-ability-methods{gap:var(--sp-1);flex-wrap:wrap;display:flex}.p6-builder-attributes .ve-statgen-shared__wrp-header{gap:var(--sp-3);flex-wrap:wrap}.p6-builder-attributes:not([data-mode=pointbuy]) .ve-mobile-sm__flex-col.ve-mb-2:has(.ve-statgen-pb__ipt-budget){display:none!important}.p6-builder [onmouseover*=Renderer\\.hover],.p6-builder [onclick*=Renderer\\.hover]{pointer-events:none!important;color:inherit!important;cursor:inherit!important;text-decoration:none!important}.p6-builder .veapp__btn-filter,.p6-builder .ve-fltr__mini-view{display:none!important}.p6-builder button:has(>.glyphicon-filter){display:none!important}.p6-builder button:has(>.glyphicon-resize-small){display:none!important}.p6-builder .ve-btn-group:has(>button>.glyphicon-refresh){display:none!important}:is(.p6-builder .ve-btn-group:has(.ve-ui-sel2__wrp[style*=none]),.p6-builder .ve-bold:has(+.ve-btn-group .ve-ui-sel2__wrp[style*=none])){display:none!important}.p6-builder-spells .manc__list-row>:nth-child(7),.p6-builder-spells .manc__list-row>:nth-child(7) *{font-size:var(--fs-xs);color:var(--text3)!important}.p6-builder-card{padding:var(--sp-3) var(--sp-4) var(--sp-5);border-top:var(--border) solid var(--line);color:var(--text);font-size:var(--fs-sm);line-height:1.65}.p6-builder-card>table{width:100%;border:0!important}.p6-builder-card td,.p6-builder-card th{padding:var(--sp-1) 0!important;border:0!important}.p6-builder-card-note{margin:0 0 var(--sp-2);color:var(--text2)}.p6-builder .p6-choice-group{align-items:center;gap:var(--sp-2);flex-wrap:wrap;background:0 0!important;border:0!important;height:auto!important;min-height:0!important;padding:0!important;display:flex!important;overflow:visible!important}.p6-builder .p6-choice-group>:not(.p6-choice-option){flex-basis:100%;width:100%!important}.p6-builder .p6-choice-group>hr{margin:var(--sp-1) 0}.p6-builder .p6-choice-progress{color:var(--accent-text);font-size:var(--fs-xs)}.p6-builder .p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder .p6-choice-option{white-space:nowrap;align-items:center;gap:var(--sp-1);border-radius:var(--r-sm);min-height:36px;color:var(--text);cursor:pointer;flex:none;position:relative;width:auto!important;padding:0 var(--sp-3)!important;border:var(--border) solid var(--line-ctrl)!important;background:var(--surface)!important;justify-content:flex-start!important;margin:0!important;display:inline-flex!important}.p6-builder .p6-choice-option>label:has(>input){clip-path:inset(50%);margin:0;padding:0;overflow:hidden;width:1px!important;height:1px!important;position:absolute!important}.p6-builder .p6-choice-option>div,.p6-builder .p6-choice-option .ve-w-100{white-space:nowrap;flex:none!important;width:auto!important;max-width:none!important;padding:0!important}.p6-builder .p6-choice-option .ve-help{border-bottom:0!important;text-decoration:none!important}.p6-builder .p6-choice-option:hover{background:var(--bg-hover)!important}.p6-builder .p6-choice-option:has(input:checked){color:var(--on-primary);background:var(--primary)!important;border-color:var(--primary)!important}.p6-builder .p6-choice-option:has(input:checked):before{content:\"✓\";font-size:var(--fs-xs)}.p6-builder .p6-choice-option:has(input:checked) .ve-muted{opacity:.8;color:inherit!important}.p6-builder .p6-choice-option:has(input:disabled):not(:has(input:checked)){color:var(--disabled-text);cursor:not-allowed;background:var(--disabled-bg)!important}.p6-builder .p6-choice-option:has(input:focus-visible){outline:2px solid var(--focus);outline-offset:2px}.p6-builder .p6-choice-option .veapp__msg-warning:empty{display:none}.p6-builder .p6-choice-option .veapp__msg-warning:has(.fa-check){display:none!important}.p6-builder .p6-choice-option:has(.veapp__msg-warning .fa-check):after{content:\"已有\";margin-left:var(--sp-1);color:var(--text3);font-size:var(--fs-xs)}.p6-builder-equipment .imp-cls__wrp-equi-group{gap:var(--sp-2);padding:var(--sp-3) 0!important;border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important;margin:0!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div{min-height:var(--hit);padding:var(--sp-2) var(--sp-3) var(--sp-2) 40px;border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--surface);position:relative;justify-content:flex-start!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.ve-active){border-color:var(--primary);background:var(--primary-tint)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key,.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key.ve-active{z-index:0;inset:0;border-radius:var(--r-sm)!important;color:#0000!important;width:auto!important;height:auto!important;box-shadow:none!important;background:0 0!important;border:0!important;margin:0!important;font-size:0!important;position:absolute!important}.p6-builder-equipment .imp-cls__disp-equi-choice-key:before{content:\"\";left:var(--sp-3);border:2px solid var(--line-ctrl);box-sizing:border-box;border-radius:50%;width:16px;height:16px;margin-top:-8px;position:absolute;top:50%}.p6-builder-equipment .imp-cls__disp-equi-choice-key.ve-active:before{border:5px solid var(--primary)}.p6-builder-equipment .imp-cls__disp-equi-choice-key:focus-visible{outline:2px solid var(--focus)!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100{z-index:1;pointer-events:none;position:relative}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100 :is(button,input,select){pointer-events:auto}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.imp-cls__disp-equi-choice-key:disabled){padding-left:var(--sp-3);border-color:var(--line);background:var(--bg-sunk)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled{visibility:hidden!important;display:none!important}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled:before{content:none!important}.p6-builder-equipment button:has(>.fa-magnifying-glass){align-items:center;gap:var(--sp-1);min-height:32px;width:auto!important;padding:0 var(--sp-2)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;display:inline-flex!important}.p6-builder-equipment button:has(>.fa-magnifying-glass)>.fa-magnifying-glass{display:none}.p6-builder-equipment button:has(>.fa-magnifying-glass):after{content:attr(title) \" ▾\"!important}.p6-equip-picker{z-index:30;pointer-events:auto;background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);width:min(340px,100%);box-shadow:var(--shadow-2);flex-direction:column;display:flex;position:absolute;top:calc(100% + 4px);left:0}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100:has(.p6-equip-picker){z-index:20}.p6-equip-picker .p6-picker-search{margin:var(--sp-2)}.p6-equip-picker-list{border-top:var(--border) solid var(--line);max-height:220px;overflow:auto}.p6-builder button.p6-equip-picker-clear{min-height:32px;margin:var(--sp-1) var(--sp-2);padding:0 var(--sp-2);color:var(--primary-text);font:inherit;font-size:var(--fs-sm);cursor:pointer;background:0 0;border:0;align-self:flex-start}.p6-builder-to-list{display:none}@media (width<=520px){.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-rows:minmax(0,1fr)!important;grid-template-columns:1fr!important}.p6-builder-split[data-view=list]>.p6-builder-panel,.p6-builder-split[data-view=card]>.p6-builder-rail{display:none!important}.p6-builder-split .p6-builder-rail{border-bottom:0}.p6-builder button.p6-builder-to-list{color:var(--primary-text);align-items:center;display:inline-flex;padding:0 var(--sp-1)!important;background:0 0!important;border:0!important}}", Ql = globalThis;
function $l(e = [
	v,
	h,
	Yl,
	Xl,
	Zl
]) {
	return e.join("\n").replace(/:host\b/g, ":root").replace(/^\s*all:\s*initial;\s*$/m, "").replace(/^\s*pointer-events:\s*inherit;.*$/m, "");
}
var eu = JSON.stringify({ colorScheme: {
	applications: "",
	interface: ""
} });
function tu(e) {
	return new Promise((t) => {
		let n = Object.assign(document.createElement("link"), {
			rel: "stylesheet",
			href: e
		});
		n.onload = n.onerror = () => t(), document.head.append(n);
	});
}
var nu = [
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
function ru(e) {
	for (let t of Array.from(e)) {
		let e = t.style;
		if (e) {
			e.backgroundImage?.includes("url(") && (e.backgroundImage = "none");
			for (let t of nu) e.getPropertyPriority(t) === "important" && e.setProperty(t, e.getPropertyValue(t));
		}
		let n = t.cssRules;
		n && ru(n);
	}
}
function iu(e) {
	let t = (e) => Array.from(e).some((e) => e.selectorText === ".ve-hidden"), n = Array.from(e.cssRules).filter((e) => typeof CSSLayerBlockRule < "u" && e instanceof CSSLayerBlockRule), r = new Set(n.filter((e) => t(e.cssRules)).map((e) => e.name));
	for (let e of r) {
		let t = n.filter((t) => t.name === e).at(-1);
		t?.insertRule(".ve-hidden { display: none !important; }", t.cssRules.length);
	}
	t(e.cssRules) && e.insertRule(".ve-hidden { display: none !important; }", e.cssRules.length);
}
var au = 0, ou = 160, su = () => Math.max(ou, document.documentElement.clientHeight - ou), cu = /* @__PURE__ */ new WeakSet();
function lu(e) {
	e.setPosition({
		left: au,
		top: au,
		width: innerWidth - 0,
		height: innerHeight - 0
	});
}
function uu() {
	Ql.Hooks.on("renderApplicationV2", (e, t, n, r) => {
		r?.isFirstRender && e?.options?.window?.resizable && (Math.abs(Number(e.position?.height) - su()) > 2 || (cu.add(e), e.element?.classList.add("trpg-main"), lu(e)));
	});
	let e = 0;
	addEventListener("resize", () => {
		clearTimeout(e), e = setTimeout(() => {
			for (let e of Ql.foundry.applications.instances.values()) e.rendered && cu.has(e) && lu(e);
		}, 150);
	});
}
async function du(e, t) {
	uu();
	let n = [Ql.game.system, ...Ql.game.modules.filter((e) => e.active)].flatMap((e) => [...e.styles ?? []].map((e) => String(e.src ?? e))), r = [...e.styles, ...n].map((e) => {
		let n = new URL(e, location.href);
		return (ql(t, n) ?? n).href;
	}), i = new Set(e.styles.map((e) => new URL(e, location.href).href)), a = r.map(async (e) => {
		if (await tu(e), i.has(e)) return;
		let t = [...document.styleSheets].find((t) => t.href === e);
		t && (ru(t.cssRules), iu(t));
	}), o = document.createElement("style");
	o.dataset.trpgTheme = "build", o.textContent = $l(), document.head.append(o), new MutationObserver(() => {
		document.head.lastElementChild !== o && document.head.append(o);
	}).observe(document.head, { childList: !0 }), await Promise.all(a);
}
// src/rules/kernel/frame/main.ts
var $ = globalThis, fu = new URLSearchParams(location.search).get("frame") ?? "", pu = $.__trpgFrameErrors ?? [];
async function mu(e) {
	let t = await fetch(new URL(e, location.href));
	if (!t.ok) throw Error(`${t.status}: ${e}`);
	return t.text();
}
async function hu(e) {
	let t = await se({
		op: "file",
		path: `packs/${e}.json`
	});
	if (typeof t != "string") throw Error(`Pack is not available: ${e}`);
	return JSON.parse(t);
}
var gu;
async function _u(e) {
	if (gu) throw Error("Kernel is already booted");
	let t = [], { foundry: n, Hooks: r } = $;
	Se(e.seed ?? "kernel"), Jl(e.moduleRoots), $.release = new n.config.ReleaseData(e.release);
	let i = ue(e);
	$.packages = {
		System: new n.utils.Collection([[i.system.id, new n.packages.System(i.system)]]),
		Module: new n.utils.Collection(i.modules.map((e) => [e.id, new n.packages.Module(e)]))
	};
	let a = $.io({
		autoConnect: !1,
		forceNew: !0
	});
	gu = {
		...pe(a, {
			userId: e.userId,
			worldTime: e.worldTime,
			readPack: hu,
			readText: mu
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
	}, $.game.nue && ($.game.nue.initialize = () => void 0), $.game.settings.storage.get("client").setItem("core.noCanvas", "true"), e.display && $.game.settings.storage.get("client").setItem("core.uiConfig", eu), await xu(`systems/${i.system.id}/dnd5e.js`);
	for (let e of i.modules) for (let t of e.esmodules ?? []) await et(new URL(t, location.href));
	r.once("init", ui), r.once("setup", () => {
		$.CONFIG.DND5E?.calendar && ($.CONFIG.DND5E.calendar.application = null), je();
	}), await $.game.initialize(), e.display && await du(e.display, e.moduleRoots);
	let c = Date.now() + 3e4;
	for (; i.modules.some((e) => e.id === "plutonium") && typeof $.game.modules.get("plutonium")?.api != "object";) {
		if (Date.now() > c) throw Error("Plutonium API was not ready within 30 seconds");
		await new Promise((e) => setTimeout(e, 50));
	}
	return vu();
}
function vu() {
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
		errors: [...pu]
	};
}
function yu(e) {
	return (e ? e.map((e) => $.game.actors.get(e)).filter(Boolean) : $.game.actors.contents).map((e) => ({
		source: e.toObject(),
		system: e.system.toObject(!1),
		name: e.name,
		validation: e.validationFailures
	}));
}
var bu = {
	...Hl,
	boot: _u,
	loadBrews: Gl,
	status: vu,
	preparedActors: yu,
	presentActorIds: () => [...$.game.actors.keys()],
	reserveActorIds: (e) => {
		if (!gu) throw Error("Kernel is not booted");
		gu.reserve(e);
	},
	changes: () => gu?.changes ?? [],
	calls: () => gu?.calls ?? [],
	steps: () => gu?.steps ?? []
};
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: re,
		type: "result",
		frame: fu,
		id: t.id,
		...e
	}, location.origin), r = bu[t.fn];
	if (!r) return n({
		ok: !1,
		error: `Unknown kernel command: ${t.fn}`
	});
	Promise.resolve().then(() => r(...t.args)).then((e) => n({
		ok: !0,
		value: e
	}), (e) => n({
		ok: !1,
		error: e instanceof Error ? e.stack ?? e.message : String(e)
	}));
});
function xu(e) {
	return new Promise((t, n) => {
		let r = document.createElement("script");
		r.src = e, r.onload = () => t(), r.onerror = () => n(Error(`Failed to load ${e}`)), document.head.append(r);
	});
}
async function Su() {
	$.SIGNED_EULA = !0, $.ROUTE_PREFIX = new URL(".", location.href).pathname.replace(/^\/+|\/+$/g, ""), $.MESSAGES = null, await import(
		/* @vite-ignore */
		new URL("scripts/foundry.mjs", location.href).href
);
	let e = {
		channel: re,
		type: "ready",
		frame: fu,
		codeSet: "foundry",
		authorVersion: $.foundry?.CONST?.vtt ?? null,
		present: { foundry: !!$.foundry?.Game },
		errors: [...pu]
	};
	parent.postMessage(e, location.origin);
}
document.readyState === "complete" ? Su() : addEventListener("load", () => {
	Su();
}, { once: !0 });
