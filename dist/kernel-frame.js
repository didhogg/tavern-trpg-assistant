import { C as e, E as t, O as n, S as r, T as i, b as a, c as o, d as s, f as c, g as l, h as u, j as d, l as f, m as p, n as m, p as h, s as g, t as _, u as v, x as y, y as b } from "./tokens-E3Bl4tVC.js";
import { a as ee, o as te, t as ne } from "./protocol-CoIo3UiI.js";
// src/rules/kernel/frame/request.ts
var re = new URLSearchParams(location.search).get("frame") ?? "", x = 1, S = /* @__PURE__ */ new Map();
function ie(e) {
	return new Promise((t, n) => {
		let r = 1e6 + x++;
		S.set(r, {
			resolve: t,
			reject: n
		}), parent.postMessage({
			channel: ne,
			type: "request",
			frame: re,
			id: r,
			...e
		}, location.origin);
	});
}
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "response" || !S.has(t.id)) return;
	let n = S.get(t.id);
	S.delete(t.id), t.ok ? n.resolve(t.value) : n.reject(Error(t.error));
});
// src/rules/kernel/packages.ts
var ae = [
	"esmodules",
	"scripts",
	"styles"
];
function oe(e, t) {
	let n = `${t}s/${e.id}/`, r = (e) => /^(?:[a-z]+:)?\/\//i.test(e) || e.startsWith(n) ? e : n + e.replace(/^\.?\//, ""), i = structuredClone(e);
	for (let e of ae) {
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
function se(e) {
	let { CONST: t, CONFIG: n, foundry: r } = globalThis, i = oe(e.system, "system"), a = e.modules.map((e) => ({
		...oe(e, "module"),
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
function ce(e, t) {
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
var le = 0;
async function C(e = 2e3) {
	let t = Date.now() + e, n = 0;
	for (; n < 2 && Date.now() < t;) await new Promise((e) => setTimeout(e, 0)), n = le === 0 ? n + 1 : 0;
}
function ue(e, t) {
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
			return i.map((e) => ce(e, t.indexFields));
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
			le++, e.then((e) => s(t(e)), (e) => s({ error: { message: e.message } })).finally(() => {
				le--;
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
var de = null, fe = null;
function pe(e, t) {
	return fe ? fe(e, t) : t();
}
function w(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return t >>> 0;
}
function me(e) {
	de = e.crypto.getRandomValues.bind(e.crypto);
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
	}), fe = async (e, n) => {
		let r = t;
		t = w(e);
		try {
			return await n();
		} finally {
			t = r;
		}
	}, (e) => {
		t = w(e);
	};
}
function he() {
	let e = /* @__PURE__ */ new Uint32Array(4);
	return de ? de(e) : crypto.getRandomValues(e), Array.from(e, (e) => e.toString(16).padStart(8, "0")).join("");
}
// src/rules/kernel/frame/seed.ts
var ge = me(globalThis);
function _e() {
	return he();
}
function T(e) {
	ge(e);
}
function ve(e, t) {
	let n = t;
	return `entry:${e}:${String(n?.source ?? "")}:${String(n?.name ?? "")}:${ye(JSON.stringify(t))}`;
}
function ye(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return (t >>> 0).toString(16);
}
// src/rules/kernel/frame/writings.ts
var be = [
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
], xe = {
	rule: "no-target",
	reason: "目标路径既没有数据字段，人物身上也没有这个属性；原代码写进去也没有规则读取"
}, Se = globalThis, E = /* @__PURE__ */ new WeakMap(), Ce = !1, we = (e) => e?.documentName === "Actor";
function Te(e, t, n) {
	let r = String(t.effect?.uuid ?? ""), i = String(t.key ?? ""), a = E.get(e);
	a || E.set(e, a = /* @__PURE__ */ new Map()), a.has(`${r}|${i}`) || a.set(`${r}|${i}`, {
		actor: e.id,
		effect: r,
		key: i,
		value: t.value,
		rule: n.rule,
		reason: n.reason,
		affects: i
	});
}
function Ee() {
	if (Ce) return;
	let e = Se.CONFIG?.ActiveEffect?.documentClass, t = Se.CONFIG?.Actor?.documentClass;
	if (!e || !t) return;
	Ce = !0;
	let n = t.prototype.applyActiveEffects;
	t.prototype.applyActiveEffects = function(e, ...t) {
		return (e === "initial" || e === void 0) && E.set(this, /* @__PURE__ */ new Map()), n.call(this, e, ...t);
	};
	let r = e.applyChange;
	e.applyChange = function(e, t, ...n) {
		let i = we(e) && t?.effect ? be.find((e) => e.test(String(t.key ?? ""))) : void 0;
		return i && Te(e, t, {
			rule: i.id,
			reason: i.reason
		}), r.call(this, e, t, ...n);
	};
	let i = e._applyChangeUnguided;
	e._applyChangeUnguided = function(e, t, ...n) {
		return we(e) && t?.effect && Se.foundry.utils.getProperty(e, t.key) === void 0 && !be.some((e) => e.test(String(t.key ?? ""))) && Te(e, t, xe), i.call(this, e, t, ...n);
	};
}
function De(e) {
	return Ee(), E.has(e) || e.reset(), [...E.get(e)?.values() ?? []];
}
// src/rules/kernel/frame/commands-items.ts
var Oe = globalThis;
function ke(e) {
	return !e || e.max === void 0 || e.max === null || e.max === "" ? null : {
		value: e.value ?? null,
		max: e.max ?? null,
		spent: e.spent ?? null
	};
}
function Ae(e) {
	return {
		id: e.id,
		name: e.name,
		type: e.type,
		equipped: "equipped" in e.system ? e.system.equipped : null,
		attuned: "attuned" in e.system ? e.system.attuned : null,
		attunement: e.system.attunement ?? null,
		uses: ke(e.system.uses),
		activities: e.system.activities ? [...e.system.activities].map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			uses: ke(e.uses)
		})) : []
	};
}
function je(e) {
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
function Me(e) {
	return e.map((e) => ({
		formula: e.formula ?? null,
		total: e.total ?? null,
		dice: e.dice?.map((e) => ({
			faces: e.faces,
			results: e.results?.map((e) => e.result)
		})) ?? []
	}));
}
function Ne(e, t) {
	let n = (e, n) => t(e).items.get(n, { strict: !0 });
	return {
		equip: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.equipped": !!a }), {
				item: Ae(o),
				actor: je(e)
			};
		}, [r]),
		attune: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.attuned": !!a }), {
				item: Ae(o),
				actor: je(e)
			};
		}, [r]),
		useItem: (t, r, i = [], a = null) => {
			let o = [], s = Oe.ui?.notifications, c = s?.error;
			return s && c && (s.error = function(e, ...t) {
				return o.push(String(e)), c.call(this, e, ...t);
			}), e(i, async () => {
				let e = n(t, r), i, s = null;
				if (a) {
					if (s = e.system.activities?.get(a), !s) throw Error(`Item has no activity: ${a}`);
					i = await s.use({}, { configure: !1 }, { create: !1 });
				} else i = await e.use({}, { configure: !1 }, { create: !1 });
				return {
					item: Ae(e),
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
				})) : Oe.foundry.utils.isEmpty(n.updates) || (await t.update(n.updates), i.push({
					id: t.id,
					name: t.name,
					updates: n.updates,
					rolls: Me(n.rolls ?? [])
				})));
			}
			return {
				period: r,
				items: i,
				actor: je(e)
			};
		}, [n]),
		filterItems: (n, r) => e([], async () => {
			let e = t(n).sheet;
			if (!e?._filterChildren) throw Error(`人物 ${n} 没有官方人物表单实例`);
			return { ids: e._filterChildren("items", new Set(r)).map((e) => e.id) };
		}),
		splitStack: (r, i, a) => e([], async () => (await n(r, i).system.split(a), { actor: je(t(r)) }), [r]),
		createScroll: (r, i, a) => e([], async () => {
			let e = t(r), o = await Oe.CONFIG.Item.documentClass.createScrollFromSpell(n(r, i), {}, { dialog: !1 });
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
				actor: je(e)
			};
		}, [r]),
		duplicateItem: (r, i, a) => e([], async () => ({
			created: (await n(r, i).clone({
				name: a,
				"flags.tavern-trpg.named": !0
			}, { save: !0 }))?.id ?? null,
			actor: je(t(r))
		}), [r]),
		convertCurrency: (n) => e([], async () => {
			let e = t(n);
			return await Oe.dnd5e.applications.CurrencyManager.convertCurrency(e), { currency: e.system.currency };
		}, [n])
	};
}
// src/rules/kernel/frame/author-classes.ts
var Pe = [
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
], Fe;
function Ie() {
	return Fe ??= (async () => {
		let e = await (await fetch(new URL("modules/plutonium/js/Bundle.js", document.baseURI))).text(), t = Object.getPrototypeOf(async () => void 0).constructor, n = await new t(`${e}\n;return { ${Pe.join(", ")} };`)();
		return n.Config._CONFIG_TEMP = {
			dataSources: { baseSiteUrl: new URL(".", document.baseURI).href },
			misc: { rulesVersion: "classic" }
		}, n.ConfigConsts.prePreInit({ implRegistryImportList: n.ImplementationRegistryImportList.get() }), n.Config._CONFIG = n.Config.api_getDefaults(), n.Config._CONFIG_PLAYER = n.Config._getDefaultPlayerConfig(), n.Vetools.prePreInit_preConfig(), n.VetoolsLinks.prePreInit_postConfig(), n.Vetools.prePreInit_postConfig(), n.UtilDamageTypes.init(), n.Dnd5eUtil.init(), n.Vetools.init(), n.SideDataInterfaces.init(), n;
	})();
}
var D = globalThis, Le;
function Re() {
	return Le ??= (async () => {
		let e = (await D.game.modules.get("plutonium")?.api?.importer?.pGetImporter?.({ prop: "item" }))?.constructor?._DataConverter;
		if (!e?._getWeaponIdKey) throw Error("作者物品转换类不可用（Plutonium 物品导入器）");
		let t = D.Parser, n = (D.game?.settings?.get?.("dnd5e", "rulesVersion") === "modern" ? [
			t.SRC_XPHB,
			t.SRC_XDMG,
			t.SRC_PHB,
			t.SRC_DMG
		] : [
			t.SRC_PHB,
			t.SRC_DMG,
			t.SRC_XPHB,
			t.SRC_XDMG
		]).map((e) => String(e).toLowerCase()), r = D.Renderer.get().baseUrl, [i, a] = await Promise.all([D.DataUtil.loadJSON(`${r}data/items-base.json`), D.DataUtil.loadJSON(`${r}data/items.json`)]), o = [...i?.baseitem ?? [], ...a?.item ?? []].filter((e) => n.includes(String(e.source).toLowerCase())).sort((e, t) => n.indexOf(String(e.source).toLowerCase()) - n.indexOf(String(t.source).toLowerCase())), s = /* @__PURE__ */ new Map();
		for (let t of o) {
			let n = String(t.name).toLowerCase(), r = {
				propDroppable: "item",
				source: String(t.source),
				hash: D.UrlUtil.URL_TO_HASH_BUILDER[D.UrlUtil.PG_ITEMS](t)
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
var ze = globalThis;
function Be(e) {
	let t = e.system.spells;
	return t ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, {
		value: t.value ?? null,
		max: t.max ?? null,
		level: t.level ?? null,
		type: t.type ?? null
	}])) : null;
}
function Ve(e) {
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
function He(e) {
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
function Ue(e) {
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
function We(e) {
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
function Ge(e, t) {
	let n = null, r = () => n ?? ze.game.combat, i = () => {
		let e = r();
		if (!e) throw Error("No active combat");
		return e;
	};
	return {
		combatStart: (t, r = []) => e(r, async () => {
			let e = await ze.CONFIG.Combat.documentClass.create({
				name: "Kernel encounter",
				combatants: t.map((e) => ({ actorId: e }))
			});
			return await e.rollInitiative(e.combatants.map((e) => e.id), { dialog: !1 }), await e.startCombat(), n = e, Ue(e);
		}, t),
		combatNext: (t = []) => e(t, async () => {
			let e = i();
			return await e.nextTurn(), Ue(e);
		}),
		combatEnd: () => e([], async () => {
			let e = i();
			await e.endCombat();
			let t = Ue(e);
			return n = null, t;
		}),
		cast: (n, r, i, a = [], o = {}) => e(a, async () => {
			let e = t(n), a = e.items.get(r, { strict: !0 }), s = a.system.activities?.get(i);
			if (!s) throw Error(`Item has no activity: ${i}`);
			let c = await s.use(o, { configure: !1 }, { create: !1 });
			return {
				item: Ae(a),
				activity: {
					id: s.id,
					name: s.name,
					type: s.type
				},
				slots: Be(e),
				concentration: Ve(e),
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
			return await e.toggleStatusEffect(r, { active: i }), He(e);
		}, [n]),
		concentrationCheck: (n, r, i = []) => e(i, async () => {
			let e = t(n);
			if (!e.concentration?.effects?.size) return {
				dc: null,
				skipped: "not concentrating",
				concentration: Ve(e)
			};
			let i = e.getConcentrationDC(r), a = await e.rollConcentration({ target: i }, { configure: !1 }, { create: !1 }), o = a?.[0] ?? null, s = o ? o.total >= i : null;
			return s === !1 && await e.endConcentration(), {
				dc: i,
				success: s,
				rolls: (a ?? []).map(We),
				concentration: Ve(e)
			};
		}, [n]),
		concentration: (n) => e([], async () => Ve(t(n)), [n])
	};
}
// src/rules/kernel/frame/plutonium-build.ts
var Ke = "13b1a03b99eab99f4b078e11075c7092c175a365d076d5319914f376c583e245", qe = /* @__PURE__ */ "Charactermancer_FeatureOptionsSelect.Charactermancer_AdditionalFeatsSelect.StatGenUtilAdditionalFeats.DataPrimerFauxFeatureClassSubclassFeat.DataPrimerFauxFeatureClassSubclassOptionalfeature.UtilDataConverter.Config.Charactermancer_AvailableProficiencyManager.CharactermancerFeatureSubCompManagerProficiencyOtherBase.Charactermancer_ItemMasteries_Util.Charactermancer_Class_Util.Charactermancer_OtherProficiencySelect.Charactermancer_ExpertiseSelect.Charactermancer_ImmResVulnSelect.UtilAdvancementsEntry.UtilAdvancements.ComponentUiUtil.veE.EQUIPMENT_TYPE_EXPANDERS.UtilEntityItem.UtilApplications.InputUiUtil.EquipmentApp.ActorAbilityScoreIncrease.UtilEntityBackgroundFeature.UtilsEntityBackground.CompendiumCacheUtil.VET_SIZE_TO_ABV.DataConverterRace.SheetLevelUpButtonManager.DataPrimer.Charactermancer_Class_ProficiencyImportModeSelect.ConfigConsts.UtilDocumentItem".split("."), O = null;
async function Je(e) {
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
	te(n) === Ke ? O = (await Ye(n, e, `\nexport const buildAdapter = { ${qe.join(", ")} };\n`)).buildAdapter : await import(
		/* @vite-ignore */
		r.href
);
}
async function Ye(e, t, n = "") {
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
var Xe = "tavern-trpg-assistant", Ze = "automaticTraitOrigins";
function Qe(e) {
	return e.flags?.[Xe]?.[Ze] ?? {};
}
function $e(e) {
	let t = e.flags?.[Xe];
	t && Ze in t && (delete t[Ze], Object.keys(t).length || delete e.flags[Xe]);
}
var et = (e = []) => [...e].sort(), tt = (e) => ee({
	type: e.type,
	level: e.level ?? 0,
	restriction: e.classRestriction || null,
	name: e.name ?? "",
	hint: e.hint ?? "",
	mode: e.configuration?.mode ?? "default",
	grants: et(e.configuration?.grants),
	allowReplacements: !!e.configuration?.allowReplacements,
	choices: (e.configuration?.choices ?? []).map((e) => [e.count ?? 1, et(e.pool)])
});
async function nt(e) {
	let t = O;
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
						input: ee(t)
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
				signature: tt(n)
			}) : s.delete(e);
		}
		return t;
	};
	try {
		let t = await e(), n = Object.fromEntries(Object.entries(t.system?.advancement ?? {}).flatMap(([e, t]) => {
			let n = s.get(e);
			return n && n.signature === tt(t) ? [[e, n.origin]] : [];
		}));
		return $e(t), Object.keys(n).length && (t.flags ??= {}, t.flags[Xe] ??= {}, t.flags[Xe][Ze] = n), t;
	} finally {
		n.getGenericAdvancements = i, r.getAdvancementsObject = a;
	}
}
// src/rules/kernel/frame/importer.ts
var rt = globalThis, it = {
	skillsChosenFvtt: [],
	languagesChosenFvtt: [],
	armorProficienciesChosenFvtt: [],
	weaponProficienciesChosenFvtt: [],
	toolProficienciesChosenFvtt: []
};
function at() {
	let e = rt.foundry?.documents?.collections?.CompendiumCollection;
	if (e?.prototype && !e.prototype.getDocuments.__seeded) for (let t of ["getDocuments", "getDocument"]) {
		let n = e.prototype[t], r = function(...e) {
			return pe(`pack:${this.collection}:${t}:${JSON.stringify(e)}`, () => n.apply(this, e));
		};
		r.__seeded = !0, e.prototype[t] = r;
	}
}
var ot = Promise.resolve();
function k(e, t) {
	let n = ot.then(() => st(e, t));
	return ot = n.then(() => void 0, () => void 0), n;
}
async function st(e, t) {
	at();
	let n = rt.game.modules.get("plutonium")?.api;
	if (!n?.importer) throw Error("Plutonium importer is not available");
	let r = await n.importer.pGetImporter({ prop: e });
	if (!r) throw Error(`No Plutonium importer for ${e}`);
	let i = async () => {
		let i = structuredClone(t), a = new n.importer.ImportOpts({ isTemp: !0 }), o = (e === "class" && r.pImportEntryClass ? await r.pImportEntryClass(i, a) : await r.pImportEntry(i, a, structuredClone(it)))?.imported?.[0]?.document ?? null;
		if (!o) throw Error(`Plutonium import failed for ${t?.name ?? e}`);
		return o.toObject ? o.toObject() : o;
	};
	return T(ve(e, t)), await i(), T(ve(e, t)), nt(i);
}
async function ct(e) {
	return (await lt(e)).map((e) => e.prop);
}
async function lt(e) {
	let t = rt.game.modules.get("plutonium")?.api;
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
async function ut(e, t, n) {
	let r = await v(e, t);
	if (r.problems.length) return {
		view: null,
		choices: {},
		problems: r.problems
	};
	let i = e.toObject();
	return await dt(e, n), {
		view: i,
		choices: r.choices,
		problems: []
	};
}
async function dt(e, t) {
	if (t) {
		t.actor && Object.keys(t.actor).length && await e.update(t.actor);
		for (let [n, r] of Object.entries(t.items ?? {})) {
			let t = d([...e.items], n);
			if (!t) throw Error(`状态差别指向的物品在重建结果里不存在：${n}`);
			await t.update(r);
		}
		for (let n of t.itemAdded ?? []) e.items.get(n._id) || await e.createEmbeddedDocuments("Item", [n], { keepId: !0 });
		for (let n of t.itemRemoved ?? []) {
			let t = d([...e.items], n);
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
var ft = globalThis;
function pt(e) {
	return Object.fromEntries(Object.entries(e.abilities ?? {}).map(([e, t]) => [e, {
		value: t.value ?? null,
		mod: t.mod ?? null,
		save: t.save?.value ?? t.save ?? null,
		proficient: t.proficient ?? null
	}]));
}
function mt(e) {
	return Object.fromEntries(Object.entries(e.skills ?? {}).map(([e, t]) => [e, {
		total: t.total ?? null,
		passive: t.passive ?? null,
		proficient: t.proficient ?? null
	}]));
}
function ht(e) {
	return e ? Array.isArray(e) ? e : typeof e[Symbol.iterator] == "function" ? [...e] : Object.values(e) : [];
}
function gt(e) {
	return {
		id: e.id ?? e._id ?? null,
		name: e.name,
		type: e.type,
		activities: ht(e.system?.activities).map((e) => ({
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
function _t(e) {
	let t = e.toObject ? e.toObject() : e, n = e.system ?? t.system ?? {}, r = e.items?.contents ?? e.items ?? t.items ?? [];
	return {
		name: e.name ?? t.name,
		type: e.type ?? t.type,
		ac: n.attributes?.ac?.value ?? null,
		hp: n.attributes?.hp ? {
			value: n.attributes.hp.value ?? null,
			max: n.attributes.hp.max ?? null
		} : null,
		abilities: pt(n),
		skills: mt(n),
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
		items: [...r].map(gt),
		validation: e.validationFailures ?? []
	};
}
async function vt(e) {
	let t = await k("monster", e);
	return {
		status: "complete",
		entity: {
			name: e.name,
			source: e.source
		},
		..._t(t)
	};
}
function yt(e) {
	return {
		importMonster: (t) => e([], async () => vt(t)),
		importMonsters: (t) => e([], async () => {
			let e = [];
			for (let n of t) try {
				e.push(await vt(n));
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
			e = t.data ? structuredClone(t.data) : await k("monster", t.entry), delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = ft.CONFIG.Actor.documentClass, r = t.id ? await n.create({
				...e,
				_id: t.id,
				name: t.name
			}, { keepId: !0 }) : await n.create({
				...e,
				name: t.name
			}), i = r.toObject();
			return await dt(r, t.state), {
				status: "complete",
				id: r.id,
				..._t(r),
				data: r.toObject(),
				base: i
			};
		}),
		importMonsterData: (t) => e([], async () => ({
			status: "complete",
			data: await k("monster", t)
		})),
		createActorFromData: (t) => e([], async () => {
			let e = structuredClone(t);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = await ft.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				..._t(n)
			};
		}),
		importMonsterActor: (t) => e([], async () => {
			let e = await k("monster", t);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = await ft.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				..._t(n)
			};
		})
	};
}
// src/rules/kernel/frame/system-text.ts
var bt = globalThis, xt = null, St = /* @__PURE__ */ new Map(), Ct = (e) => e.trim().toLowerCase();
function wt() {
	let e = bt.game.i18n;
	if (xt === e) return;
	xt = e, St.clear();
	let t = (e, n = []) => {
		for (let [r, i] of Object.entries(e ?? {})) {
			let e = [...n, r];
			if (typeof i == "string") {
				let t = Ct(i);
				St.set(t, [...St.get(t) ?? [], e.join(".")]);
			} else i && typeof i == "object" && t(i, e);
		}
	};
	t(e.translations), t(e._fallback);
}
function A(e, t) {
	wt();
	let n = bt.game.i18n, r = (t ? [t] : [...new Set(St.get(Ct(e)) ?? [])]).filter((e) => n.has(e)), i = new Set(r.map((e) => n.localize(e)));
	if (r.length && i.size === 1) return {
		$t: "system",
		key: r[0],
		text: e
	};
	let a = e.split("、");
	return a.length > 1 ? b(a.map((e) => A(e)), "、") : u(e, null);
}
function Tt(e) {
	return {
		$t: "system",
		key: `TRPGAssistant.UpstreamText.${te(Ct(e)).slice(0, 24)}`,
		text: e
	};
}
function Et(e) {
	let t = bt.game.i18n;
	return t.has(e) ? {
		$t: "system",
		key: e,
		text: t.localize(e)
	} : null;
}
function Dt(e, t) {
	return e.reduceRight((e, n) => ({
		$t: "system",
		key: n,
		text: t,
		...e ? { fallback: e } : {}
	}), null);
}
var Ot = "TRPGAssistant.UpstreamSource.", kt = null, At = [];
function jt() {
	let e = bt.game.i18n;
	if (kt === e) return At;
	kt = e;
	let t = bt.foundry?.utils?.flattenObject?.(e.translations ?? {}) ?? {};
	return At = Object.entries(t).filter(([e, t]) => e.startsWith(Ot) && typeof t == "string" && t.includes("{}")).map(([e, t]) => ({
		key: `TRPGAssistant.UpstreamText.${e.slice(29)}`,
		pattern: RegExp(`^${String(t).trim().split("{}").map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "i")
	})), At;
}
function Mt(e) {
	let t = e.trim(), n = Tt(t);
	if (bt.game.i18n.has(n.key)) return n;
	for (let e of jt()) {
		let n = e.pattern.exec(t);
		if (n && bt.game.i18n.has(e.key)) return {
			$t: "system",
			key: e.key,
			text: t,
			args: n.slice(1).map((e) => p(e))
		};
	}
	return A(t);
}
var j = (e) => typeof e == "string" && e.trim() ? Mt(e) : null, Nt = globalThis, Pt = (e) => e ? Nt.game.i18n.localize(e) : null, Ft = (e) => {
	let t = [...new Set(e.filter((e) => !!e))];
	return t.length ? t.join("、") : null;
};
function It(e) {
	let t = Nt.CONFIG?.DND5E?.[e] ?? {}, n = (e) => Pt(typeof e == "string" ? e : e?.label) ?? "";
	return Object.fromEntries(Object.entries(t).map(([e, t]) => [e, n(t) || e]));
}
function Lt(e) {
	return Pt(e ? Nt.CONFIG?.DND5E?.traits?.[e]?.labels?.title : void 0);
}
function Rt(e) {
	return e && e !== "default" ? Pt(Nt.CONFIG?.DND5E?.traitModes?.[e]?.label) : null;
}
function zt(e) {
	let t = Nt.dnd5e?.documents?.Trait;
	if (!e?.length || !t) return null;
	let n = e.join(".");
	return Object.keys(Nt.CONFIG?.DND5E?.traits ?? {}).find((e) => t.actorKeyPath(e) === n) ?? null;
}
function Bt(e) {
	let t = zt(e);
	if (t) return Lt(t);
	let n = e?.at(-1), r = zt(e?.slice(0, -1));
	return r && n && Nt.CONFIG.DND5E.traits[r][n] === !0 ? Rt(n) : null;
}
function Vt(e) {
	return Ft([...new Set([...e].map((e) => String(e).split(":")[0]).filter(Boolean))].map(Lt));
}
function Ht(e, t = [], n = []) {
	let r = e._subComps?.[0]?._getAllPossibleProps?.() ?? [];
	return Bt(e._propPathActorExistingProficiencies) || Rt(e._prop) || Ft(r.map((n) => Bt(t.find((t) => t !== e && t._prop === n)?._propPathActorExistingProficiencies))) || Vt(n);
}
function Ut(e) {
	let t = e.configuration ?? {};
	return Rt(t.mode) || (t.type ? Lt(t.type) : Vt([...t.grants ?? [], ...[...t.choices ?? []].flatMap((e) => [...e?.pool ?? []])]));
}
// src/rules/kernel/frame/asi.ts
var Wt = globalThis;
function Gt(e) {
	let t = e.configuration ?? {}, n = Number(t.points) || 0;
	return {
		points: n,
		cap: Number(t.cap) || n,
		fixed: Object.fromEntries(Object.entries(t.fixed ?? {}).filter(([, e]) => e)),
		locked: /* @__PURE__ */ new Set([...t.locked ?? []])
	};
}
function Kt(e, t) {
	let n = Gt(e), r = {}, i = 0;
	for (let [e, a] of Object.entries(t ?? {})) if (a) {
		if (!Number.isInteger(a) || a < 0 || a > n.cap || n.locked.has(e) || !(e in (Wt.CONFIG?.DND5E?.abilities ?? {}))) return null;
		r[e] = a, i += a;
	}
	return i <= n.points ? r : null;
}
function qt(e, t) {
	let n = Gt(e);
	if (!n.points) return null;
	let r = Kt(e, t?.chosen) ?? {}, i = n.points - Object.values(r).reduce((e, t) => e + t, 0), a = It("abilities");
	return {
		kind: "asi",
		points: n.points,
		cap: n.cap,
		left: i,
		rows: Object.keys(a).map((e) => {
			let t = r[e] ?? 0;
			return {
				key: e,
				label: A(a[e]),
				fixed: n.fixed[e] ?? 0,
				chosen: t,
				canAdd: !n.locked.has(e) && i > 0 && t < n.cap,
				canRemove: t > 0
			};
		})
	};
}
function Jt(e, t) {
	if (t.assignments && !t.chosen) return {
		type: "asi",
		assignments: t.assignments
	};
	let n = Kt(e, t.chosen);
	if (!n) return null;
	let r = { ...Gt(e).fixed };
	for (let [e, t] of Object.entries(n)) r[e] = (r[e] ?? 0) + t;
	return {
		type: "asi",
		assignments: r
	};
}
// src/rules/kernel/frame/actor-types.ts
var Yt = globalThis, Xt = "character";
async function Zt(e, t) {
	let n = Object.keys(Yt.game.system?.documentTypes?.Actor ?? {}), r = (e) => {
		let t = Yt.CONFIG?.Actor?.typeLabels?.[e] ?? `TYPES.Actor.${e}`;
		return Yt.game.i18n?.localize?.(t) ?? e;
	}, i = await lt([e]), a = /* @__PURE__ */ new Set();
	if (i.some((e) => e.folderType === "Actor")) for (let n of t) {
		let t = await k(e, n);
		typeof t?.type == "string" && a.add(t.type);
	}
	return {
		declared: n.map((e) => ({
			type: e,
			label: r(e)
		})),
		fromStore: [...a],
		build: Xt
	};
}
// src/rules/kernel/frame/commands-restore.ts
async function Qt(e, t, n = []) {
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
var $t = globalThis;
async function en(e) {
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
async function tn(e) {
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
		let e = $t.game.packs.get("dnd5e.subclasses");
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
		for (let n of Object.keys(e.actor?.system?.abilities ?? t.actor?.system?.abilities ?? $t.CONFIG?.DND5E?.abilities ?? {})) {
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
var M = globalThis, nn = (e) => M.DataUtil.proxy.getUid("item", e), rn = (e, t, n) => a(e, {
	propDroppable: "item",
	source: t,
	hash: n
}), an = (e) => {
	let [t, n] = e.split("|");
	return M.UrlUtil.URL_TO_HASH_BUILDER[M.UrlUtil.PG_ITEMS]({
		name: t,
		source: n
	});
}, on = (e) => {
	let t = M.UrlUtil.URL_TO_HASH_BUILDER[M.UrlUtil.PG_ITEMS](e);
	return {
		uid: nn(e),
		name: rn(e.name, e.source, t),
		source: e.source,
		hash: t
	};
}, sn = (e) => M.Renderer.stripTags(e).toTitleCase(), cn = [
	"pCacheAndGetAllSite",
	"pCacheAndGetAllPrerelease",
	"pCacheAndGetAllBrew"
], ln = null;
function un() {
	if (ln) return ln;
	let e = Promise.all(cn.map(async (e) => await M.DataLoader[e]("item") ?? [])).then((e) => e.flat());
	return ln = e, e.catch(() => {
		ln === e && (ln = null);
	}), e;
}
var dn = [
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
	let e = await un(), t = O?.CompendiumCacheUtil, n = /* @__PURE__ */ new Map();
	for (let e of dn) for (let r of t?.getAdditionalDataCompendiums?.({ entityType: e }) ?? []) n.set(r.collection, r);
	for (let e of n.values()) await new Promise((e) => setTimeout(e, 0)), await t.pGetCompendiumData(e, { isContent: !0 });
	return e.length;
}, pn = (e) => {
	let t = O?.EQUIPMENT_TYPE_EXPANDERS;
	return t && Object.hasOwn(t, e) ? t[e] : null;
};
function mn(e) {
	let t = `TRPGAssistant.EquipmentType.${e}`, n = M.game.i18n.localize(t);
	return n === t ? u(String(pn(e)?.name ?? e), null) : A(n);
}
async function hn(e) {
	let t = pn(e);
	if (!t) return [];
	let n = (await un()).filter((e) => O.UtilEntityItem.isStartingEquipmentItem(e));
	return t._getAvailableItems({ itemDatas: n }).sort((e, t) => String(e.name).localeCompare(String(t.name))).map(on);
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
		let [t, n] = e.split("|"), r = await M.DataLoader.pCacheAndGetHash(M.UrlUtil.PG_ITEMS, an(e));
		return {
			uid: e,
			name: rn(r?.name ?? t, r?.source ?? n, an(e)),
			source: r?.source ?? n,
			hash: an(e),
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
		...e.displayName ? { displayName: l(sn(e.displayName)) } : {},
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
		text: l(sn(e.special)),
		...e.containsValue ? { cp: e.containsValue } : {}
	} : e.value ? {
		raw: e,
		kind: "value",
		quantity: 1,
		cp: e.value
	} : { unsupported: JSON.stringify(e).slice(0, 120) };
}
async function yn(e) {
	let t = [], n = [], i = gn(e.entry);
	for (let a = 0; a < i.length; a++) {
		let o = [];
		for (let [t, s] of Object.entries(i[a])) {
			let i = await Promise.all(s.map(vn));
			for (let t of i) t && "unsupported" in t && n.push(r("{0}：{1}", l(String(e.entry.name)), p(t.unsupported)));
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
	let a = _n(e.entry);
	return {
		refKey: e.refKey,
		prop: e.prop,
		name: l(String(e.entry.name)),
		source: e.entry.source,
		groups: t,
		unsupported: n,
		goldExpression: a,
		goldCoin: a ? "gp" : null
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
			if (e.item) return e.containsValue && !n.has(e.item) && (i += e.containsValue), a(e.item, void 0, e.quantity || 1, e.displayName ? sn(e.displayName) : void 0);
			if (e.equipmentType || e.equipmentTypes) for (let n = 0; n < (e.quantity || 1); n++) {
				let e = t?.pick?.[`${r}.${s}.${o}.${n}`];
				e && a(e, void 0, 1);
			}
			else {
				if (e.special) return e.containsValue && (i += e.containsValue), a(void 0, sn(e.special), e.quantity || 1);
				e.value && (i += e.value);
			}
		});
	}), {
		granted: r,
		cp: i
	};
}
function xn(e) {
	let t = M.CONFIG.DND5E.currencies, n = t.cp?.conversion ?? 100, r = Object.entries(t).filter(([, e]) => e.conversion != null && e.conversion > 0).map(([e, t]) => ({
		coin: e,
		mult: t.conversion / n
	})).sort((e, t) => t.mult - e.mult), i = M.CurrencyUtil.doSimplifyCoins({ cp: e }, { currencyConversionTable: r });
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
				type: M.Parser.ITM_TYP__OTHER,
				rarity: "unknown"
			};
			else if (e = await M.DataLoader.pCacheAndGetHash(M.UrlUtil.PG_ITEMS, an(t.uid)), !e) {
				a.push(t.uid);
				continue;
			}
			let n = await k("item", e);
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
					name: l(t.special),
					special: !0,
					quantity: t.quantity
				});
				continue;
			}
			let e = await M.DataLoader.pCacheAndGetHash(M.UrlUtil.PG_ITEMS, an(t.uid)), n = e ? M.UrlUtil.URL_TO_HASH_BUILDER[M.UrlUtil.PG_ITEMS](e) : void 0;
			s.push(e ? {
				uid: t.uid,
				name: rn(e.name, e.source, n),
				source: e.source,
				hash: n,
				quantity: t.quantity,
				...t.displayName ? { displayName: l(t.displayName) } : {}
			} : {
				uid: t.uid,
				name: p(t.uid),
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
			coins: [...M.Parser?.COIN_ABVS ?? []]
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
async function On(e) {
	let t = new Set(e);
	if (!t.size) return {};
	let n = O, r = Tn.dnd5e?.documents?.Trait;
	if (!n || !r) return {};
	let i = n.Charactermancer_OtherProficiencySelect, a = await n.Charactermancer_AvailableProficiencyManager.pGetInstance(), o = new Tn.CONFIG.Actor.documentClass({
		name: "Author ids",
		type: Xt
	}), s = {};
	for (let e of t) try {
		let t = e.split(":")[0], n = r.changeKeyPath(e);
		if (!n) continue;
		let c = e.split(":").pop(), l = o.clone(Tn.foundry.utils.expandObject({ [n]: En.has(t) ? 1 : [c] })), u = i.getExisting(i.getExistingFvttFromActor(l), { availableProficiencyManager: a }), d = Object.entries(u ?? {}).flatMap(([e, t]) => Object.entries(t ?? {}).filter(([e, t]) => e !== "other" && t).map(([t]) => ({
			prop: e,
			name: t
		}))).flatMap((e) => {
			let t = i._getRenderedStatic({
				...e,
				availableProficiencyManager: a
			}), n = typeof t == "string" ? Dn(t, Tn.UrlUtil.PAGE_TO_PROPS ?? {}) : null;
			return n ? [n] : [];
		});
		d.length && (s[e] = d);
	} catch (t) {
		console.warn("[trpg-assistant] 作者编号换不出", e, t);
	}
	return s;
}
// src/rules/kernel/frame/proficiency-text.ts
var kn = globalThis;
function An(t, n, r) {
	if (kn.Renderer.generic.getMappedAnyProficiency({
		keyAny: r.name,
		countRaw: 1
	})) return e(r.name, 1);
	let o = t.Charactermancer_OtherProficiencySelect._getRenderedStatic({
		...r,
		availableProficiencyManager: n
	}), s = typeof o == "string" ? Dn(o, kn.UrlUtil.PAGE_TO_PROPS) : null;
	return s ? a(r.name, s, !0) : i(r.name, [r.name], A(r.name));
}
function jn(e, t, n) {
	let r = n.map((n) => An(e, t, n));
	return r.map((e, t) => e.$t === "value" ? {
		...e,
		group: n.filter((e, i) => e.prop === n[t].prop && r[i].$t === "value").map((e) => e.name)
	} : e);
}
// src/rules/kernel/frame/trait-plans.ts
var N = globalThis;
function Mn(e, t, n, r, i) {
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
var Nn = (e) => ({
	propDroppable: "item",
	source: e.source,
	hash: N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS](e)
});
function Pn(e, t, n, r, i) {
	return (n.choose ?? []).map((n, o) => {
		if (n.fromFilter) {
			let { propState: e } = t._getPropsChooseFromFilter({
				ixChoose: o,
				ixCount: 0
			}), r = t._modalFilterItemsFvtt.getEntitiesMatchingFilterExpression({ filterExpression: n.fromFilter });
			return {
				count: n.count,
				options: r.filter((e) => !i || i.has(`${e.name}|${e.source}`.toLowerCase())).map((r) => Mn(t, e, {
					prop: n.prop,
					name: N.DataUtil.generic.getUid(r)
				}, r.name, a(r.name, Nn(r), !0)))
			};
		}
		let { propState: s } = t._getPropsChooseFrom({ ixChoose: o }), c = t._getChooseFromGroupMeta(n), l = e.ComponentUiUtil.getMetaWrpMultipleChoice(t, s, {
			count: n.count,
			...c?.valueGroups ? { valueGroups: c.valueGroups } : { values: n.from },
			fnDisplay: () => ""
		});
		r.push(l.cleanup);
		let u = c?.valueGroupsFlat ?? n.from, d = jn(e, t._availableProficiencyManager, u);
		return {
			count: n.count,
			hints: c?.valueGroups?.map((e) => e.text).filter(Boolean),
			options: l.rowMetas.map((e, n) => Mn(t, e.propIsActive, !0, u[n]?.name ?? String(n + 1), d[n]))
		};
	});
}
function Fn(e, t, n, r) {
	t._stgGroup = e.veE(document.createElement("div"));
	let i = [];
	return t._render_renderPtChooseAnyProficient = ({ profSet: e, propProfSet: n, propIxProps: r, fnGetValues: a }) => {
		let o = t._getProps(n, 0)[r], s = a().map((e) => Mn(t, o, e, e));
		i.push({
			count: Number(e[n] || 1),
			options: s
		});
	}, t._hk_ixSet_renderPts(n), r.push(() => t._lastMeta.cleanup()), i;
}
function In(e, t) {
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
async function Ln(e, t, n, r) {
	let i = {}, a = await n._subComps[0].pGetFormData();
	await e.Charactermancer_FeatureOptionsSelect.pDoApplyProficiencyFormDataToActorUpdate(t, i, { data: { [n._propFormDatas]: [a] } });
	let o = N.dnd5e.documents.Trait, s = Object.keys(N.CONFIG.DND5E.traits).filter((e) => N.foundry.utils.hasProperty(i, o.actorKeyPath(e))), c = t.clone(i), l = /* @__PURE__ */ new Set(), u = [];
	for (let e of s) {
		let n = o.actorKeyPath(e), a = N.foundry.utils.getProperty(i, n)?.custom;
		a && u.push({
			label: String(a),
			text: A(String(a))
		});
		let s = await o.actorValues(t, e), d = await o.actorValues(c, e);
		for (let [e, t] of Object.entries(d)) t === r && s[e] !== r && l.add(e);
	}
	return {
		keys: l,
		notes: u
	};
}
async function Rn(e, t, n, r, o, s, c) {
	let l = c ? 2 : 1, u = await Ln(e, t, n, l), d = [], f = [...u.notes], p = /* @__PURE__ */ new Map();
	for (let o of r) {
		let r = /* @__PURE__ */ new Set();
		for (let s of o.options) {
			let c = s.text ?? i(s.label, o.options.map((e) => e.label), A(s.label));
			s.select();
			try {
				let i = [...(await Ln(e, t, n, l)).keys].filter((e) => !u.keys.has(e));
				if (i.length === 1) {
					let e = i[0];
					r.add(e);
					let t = p.get(e);
					p.set(e, t?.$t === "name" && c.$t === "name" ? a(s.label, [...t.ids, ...c.ids], !0) : c);
				} else s.label && f.push({
					label: s.label,
					text: c
				});
			} finally {
				s.clear();
			}
		}
		r.size >= o.count || c && !o.options.length ? d.push({
			count: o.count,
			pool: [...r].sort()
		}) : o.options.length && f.push(...o.options.filter((e) => e.label).map((e) => ({
			label: e.label,
			text: e.text ?? i(e.label, o.options.map((e) => e.label), A(e.label))
		})));
	}
	return {
		index: o,
		extended: s,
		mode: c ? u.keys.size ? "forcedExpertise" : "expertise" : "default",
		grants: [...u.keys].sort(),
		choices: d,
		names: p,
		hints: [...new Set(r.flatMap((e) => e.hints ?? []))],
		withheld: f
	};
}
async function zn(e, t, n, r, i) {
	let a = n._subComps[0];
	if (a instanceof e.Charactermancer_ImmResVulnSelect) {
		let r = In(e, a);
		return r ? [await Rn(e, t, n, r, 0, !1, !1)] : [];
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
			let d = o ? Fn(e, a, r, l) : Pn(e, a, r, l, i);
			c.push(await Rn(e, s, n, d, t, u, o));
		} finally {
			for (let e of l) e();
		}
	}
	return c;
}
// src/rules/kernel/frame/author-text.ts
var Bn = globalThis, Vn = ["Renderer"], Hn = 8, Un = null;
function Wn() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new WeakSet(), n = (r, i) => {
		if (typeof r == "string") {
			let t = e.get(r) ?? [];
			t.push(i), e.set(r, t);
		} else if (!(!r || typeof r != "object" && typeof r != "function" || t.has(r) || i.length > Hn)) {
			t.add(r);
			for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) "value" in t && e !== "prototype" && n(t.value, [...i, e]);
		}
	};
	for (let e of Vn) n(Bn[e], [e]);
	return e;
}
function Gn(e) {
	if (!e) return null;
	Un ??= Wn();
	let t = Un.get(e);
	return t?.length === 1 ? t[0] : null;
}
// src/rules/kernel/frame/build-traits.ts
var Kn = globalThis, qn = "P6Tr", Jn = (e) => typeof e == "string" && /^P6Tr[0-9a-f]{12}$/.test(e), Yn = (...e) => qn + ee(e).slice(0, 12);
function Xn(e, t) {
	return pe(`build-traits:check:${e?._id}`, () => Zn(e, t));
}
async function Zn(e, t) {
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
var Qn = (e) => e.type === "Trait" && !e.configuration?.grants?.length && !e.configuration?.grants?.size && !e.configuration?.choices?.length;
async function $n(e, t, n) {
	let r = Kn.dnd5e.documents.Trait, i = Object.values(e.system?.advancement ?? {}).filter((e) => e.type === "Trait" && !Qn(e) && (e.level ?? 0) === t && (!e.classRestriction || e.classRestriction === (n ? "secondary" : "primary")));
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
function er(e, t) {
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
async function tr(e, t, n, r, i) {
	let a = e.clone(), o = new Kn.CONFIG.Item.documentClass({
		...t,
		system: {
			...t.system,
			advancement: n
		}
	}, { parent: a });
	for (let e of o.advancement.byType.Trait ?? []) {
		if (e.configuration.mode !== "default" || e.level !== i) continue;
		let t = r.previous?.find((t) => t.id === e.id)?.data, n = r.picks?.find((t) => t.id === e.id)?.value, a = await Zn(e, t ?? n);
		a?.chosen.length && await e.apply(i, a);
	}
	return a;
}
var nr = (e) => u(e, Gn(e)), P = (e, t, n = []) => {
	let r = Ht(e, t, n);
	return r ? A(r) : nr(String(e._title || e._subComps[0]?.modalTitle || e._prop));
}, rr = (e) => [...new Map(e.map((e) => [JSON.stringify(e), e])).values()];
function ir(e, t, n, r, i = {}) {
	return pe(`build-traits:fill:${n}:${r}`, () => ar(e, t, n, r, i));
}
async function ar(e, t, n, i, a) {
	let { replay: o, picks: s, plans: c, actor: l, scope: u, expertise: d } = a;
	if (!t.entry) return [];
	let f = O;
	if (!f) return [r("当前 Plutonium 版本缺少已验证的建卡接线")];
	let p = +(t.prop === "class"), m = t.prop === "class" ? f.Charactermancer_Class_Util.getStandardProficiencies(i ? t.entry.multiclassing?.proficienciesGained ?? {} : {
		proficiency: t.entry.proficiency,
		...t.entry.startingProficiencies
	}) : structuredClone(t.entry), h = new Kn.CONFIG.Actor.documentClass({
		name: "Trait preview",
		type: Xt
	}), g = [{ entity: m }], _ = await f.Charactermancer_AvailableProficiencyManager.pGetInstance(), v = new f.Charactermancer_FeatureOptionsSelect({
		actor: h,
		optionsSet: g,
		level: p,
		modalFilterSpells: {},
		availableProficiencyManager: _
	}), y = v._subCompManagers.filter((e) => e instanceof f.CharactermancerFeatureSubCompManagerProficiencyOtherBase), te = await $n(e, p, i), ne = Qe(t.data ?? e), re = /* @__PURE__ */ new Set(), x = [], S = {};
	try {
		for (let _ of y) try {
			if (await _._pInitSubComp({
				ix: 0,
				selectedLinkedEntityInfos: g
			}), !_._subComps[0]) continue;
			let v = l && _._subComps[0] instanceof f.Charactermancer_ExpertiseSelect, ie = v ? await tr(l, e, {
				...Object.fromEntries(Object.entries(e.system?.advancement ?? {}).filter(([e]) => !re.has(e))),
				...S
			}, a, p) : l, ae = await zn(f, h, _, ie, u);
			if (!ae.length) {
				x.push(P(_, y));
				continue;
			}
			let oe = ae.map(({ index: e }) => Yn(n, _._prop, p, i, "author-plan", e)), se = o ?? s?.map((e) => e.id), ce = oe.findIndex((e) => se?.includes(e)), le = ce < 0 ? 0 : ce, C = ae[le];
			if (C.extended && o && ce < 0) continue;
			let ue = ae.map((e, t) => ({
				id: oe[t],
				label: e.choices.length ? b(e.choices.map((e) => r(`{0} ×${e.count}`, Vt(e.pool) ? A(Vt(e.pool)) : P(_, y))), " + ") : Vt(e.grants) ? A(Vt(e.grants)) : P(_, y)
			})), de = [...new Map(C.withheld.map((e) => [e.label, e])).values()].sort((e, t) => e.label.localeCompare(t.label));
			de.length && x.push(r("{0}（暂时无法加到人物卡：{1}）", P(_, y), b(de.map((e) => e.text ?? nr(e.label)), "、")));
			let fe = ee(m[_._prop] || m.entryData?.[_._prop]), pe = te.filter((e) => e.mode === C.mode), w = pe.filter(({ id: e }) => ne[e]?.field === _._prop && ne[e]?.input === fe), me = new Set(w.flatMap((e) => e.grants)), he = w.flatMap((e) => e.slots), ge = me.size === C.grants.length && C.grants.every((e) => me.has(e)) && he.length === C.choices.length && er(C.choices, he)?.length === 0, _e = Yn(n, _._prop, p, i, "origin"), T = he.length > 0 && !ge && !C.withheld.length && (!o || o.includes(C.extended ? oe[le] : _e)), ve = T ? pe.filter((e) => !w.includes(e)) : pe, ye = new Set(ve.flatMap((e) => e.grants)), be = ve.flatMap((e) => e.slots), xe = C.grants.filter((e) => !ye.has(e)), Se = T ? C.choices : er(C.choices, be);
			if (T && C.choices.some((e) => be.some((t) => e.pool.some((e) => t.pool.has(e))))) {
				x.push(r("{0}（与资料附带的进阶重叠，已保留原进阶）", P(_, y)));
				continue;
			}
			if (!Se) {
				x.push(P(_, y));
				continue;
			}
			if (!xe.length && !Se.length) {
				for (let e of w) c?.set(e.id, {
					choices: [],
					names: C.names
				});
				continue;
			}
			if (T) for (let e of w) re.add(e.id);
			let E = C.extended ? oe[le] : T ? _e : Yn(n, _._prop, p, i);
			if (c?.set(E, {
				choices: ue.length > 1 ? ue : [],
				names: C.names
			}), S[E] = {
				_id: E,
				type: "Trait",
				level: p,
				...t.prop === "class" ? { classRestriction: i ? "secondary" : "primary" } : {},
				...T && C.hints.length ? { hint: C.hints.join("\n") } : {},
				configuration: {
					mode: C.mode,
					grants: xe,
					choices: Se,
					allowReplacements: !1
				},
				value: {}
			}, v && d) {
				let t = new Kn.CONFIG.Item.documentClass({
					...e,
					system: {
						...e.system,
						advancement: { [E]: S[E] }
					}
				}, { parent: ie });
				d.set(E, t.advancement.byId[E]);
			}
		} catch (e) {
			console.warn("[trpg-assistant] 建卡进阶暂无法处理", n, _._prop, e), x.push(P(_, y));
		}
	} finally {
		v.unregisterSourceTracking();
	}
	if (e.system) {
		let t = Object.fromEntries(Object.entries(e.system.advancement ?? {}).filter(([e, t]) => !re.has(e) && !Qn(t)));
		e.system.advancement = {
			...t,
			...S
		};
	}
	return rr(x);
}
// src/rules/kernel/frame/import-grants.ts
var or = "tavern-trpg", sr = (e) => O.UtilDocumentItem.getNameAsIdentifier(e), cr = (e) => e.flags?.[or]?.grants ?? [];
async function lr(e, t, n, r, i) {
	let a = r.filter((t) => {
		let n = e.items.get(t)?.type;
		return n && n !== "class" && n !== "subclass";
	});
	a.length && n.length && await e.update({ [`flags.${or}.grants`]: [...cr(e), {
		cls: t,
		levels: [...n].sort((e, t) => e - t),
		items: a,
		...i ? { sub: i } : {}
	}] });
}
async function F(e, t, n, r = !1, i = Infinity, a) {
	let o = cr(e), s = o.filter((e) => e.cls === t && (a === void 0 || e.sub === a) && Math.min(...e.levels) > n && Math.max(...e.levels) <= i);
	if (!s.length) return [];
	let c = [...new Set(s.flatMap((e) => e.items))].filter((t) => e.items.get(t));
	return r || (c.length && await e.deleteEmbeddedDocuments("Item", c), await e.update({ [`flags.${or}.grants`]: o.filter((e) => !s.includes(e)) })), c;
}
// src/rules/kernel/frame/commands-level.ts
var I = globalThis;
function ur() {
	let e = I.dnd5e?.applications?.advancement?.AdvancementManager;
	if (!e) throw Error("dnd5e AdvancementManager is not available");
	return e;
}
function dr(e, t, n, r = {}) {
	return ur().forLevelChange(e, t, n, r);
}
function L(e) {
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
function fr(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	for (let e of [
		"_id",
		"_key",
		"folder",
		"sort",
		"ownership",
		"_stats"
	]) delete t[e];
	return t.system && "container" in t.system && (t.system.container = null), $e(t), t;
}
function pr(e) {
	let t = e?.toObject ? e.toObject() : structuredClone(e);
	return t.flags ??= {}, t.flags.plutonium ??= {}, t.flags.plutonium.isStandardDragDrop = !0, t;
}
function mr(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
function hr(e) {
	return JSON.parse(JSON.stringify(e, (e, t) => t instanceof Set ? [...t] : t));
}
async function gr(e, t, { strict: n = !1, picks: r, blank: i = !1, expertise: a } = {}) {
	if (!e.steps.length) return { finished: !0 };
	for (let o of e.steps) {
		if (o.automatic || !o.flow) continue;
		let e = o.flow.advancement, s = t?.find((t) => t.id === e.id && t.level === o.flow.level), c = r?.find((t) => t.id === e.id && (t.level ?? null) === (o.flow.level ?? null));
		if (Jn(e.id)) {
			if (s?.error || n && !s) return {
				finished: !1,
				step: {
					..._r(o),
					error: s?.error
				}
			};
			let t = await Xn(a?.get(e.id) ?? e, s?.data ?? c?.value);
			if (!t) return {
				finished: !1,
				step: {
					..._r(o),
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
					..._r(o),
					error: s.error
				}
			};
			o.type = "restore", o.flow.retainedData = s.data, o.automatic = !0;
			continue;
		}
		if (await o.flow.getAutomaticApplicationValue() !== !1) continue;
		if (c) {
			let t = c.value?.type === "asi" ? Jt(e, c.value) : c.value;
			if (!t) return {
				finished: !1,
				step: {
					..._r(o),
					error: "属性提升的选择不合规"
				}
			};
			o.flow.getAutomaticApplicationValue = async () => t;
			continue;
		}
		if (n) return {
			finished: !1,
			step: _r(o)
		};
		let l = (i ? await en(o.flow) : void 0) ?? await tn(o.flow);
		l !== void 0 && (o.flow.getAutomaticApplicationValue = async () => l);
	}
	let o = new Promise((t) => {
		let n = I.Hooks.on("dnd5e.advancementManagerComplete", (r) => {
			r === e && (I.Hooks.off(n), t(!0));
		});
		setTimeout(() => {
			I.Hooks.off(n), t(!1);
		}, 3e3);
	});
	await e.render();
	let s = await o;
	return s && await C(), s ? { finished: !0 } : {
		finished: !1,
		step: _r(e.step)
	};
}
function _r(e) {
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
async function vr(e) {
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
function yr(e) {
	return Object.fromEntries(Object.entries(e.system?.abilities ?? {}).map(([e, t]) => [e, t.value]));
}
async function br(e, t, n, r = {}, { strict: i = !1, seed: a, id: o, picks: s, blank: c = !1, traitScope: l, onManager: u } = {}) {
	a !== void 0 && T(a);
	let d = await I.CONFIG.Actor.documentClass.create({
		...o ? { _id: o } : {},
		name: e,
		type: Xt,
		system: { details: { level: 1 } }
	}, { keepId: !!o }), f = l ? new Set(l) : void 0, p = yr(d), m = [];
	for (let e of t) {
		let t = fr(e?.data ?? e);
		I.CONFIG.Item.dataModels[t.type]?.resetData?.(t.system);
		let n = e?.refKey ?? mr(t), a = n ? r[n] : void 0, o = n && (!i || a?.some((e) => Jn(e.id))), l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = n ? s?.[n] : void 0, _ = o ? await ir(t, e, n, d.items.some((e) => e.type === "class"), {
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
		let v = [...a ?? [], ...n ? s?.[n] ?? [] : []].find((e) => Jn(e.id) && !(e.id in (t.system?.advancement ?? {})));
		if (v) return {
			pending: !0,
			step: {
				error: "存档中的建卡步骤已变更",
				id: v.id,
				refKey: n
			},
			built: L(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		let y = ur().forNewItem(d, t, { automaticApplication: !0 });
		await u?.({
			manager: y,
			key: n,
			unsupported: _,
			picks: g,
			traitPlans: l,
			expertise: h
		});
		let b = await gr(y, a, {
			strict: i,
			blank: c,
			picks: g,
			expertise: h
		});
		if (!b.finished) return {
			pending: !0,
			step: b.step,
			built: L(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		d.items.contents.some((e) => e.type === t.type && e.flags?.plutonium?.hash === t.flags?.plutonium?.hash) || await d.createEmbeddedDocuments("Item", [pr(fr(t))]);
	}
	return n.length && await d.createEmbeddedDocuments("Item", n.map((e) => pr(fr(e?.data ?? e)))), {
		actor: d,
		initial: p,
		missingTraits: m
	};
}
function xr(e, t) {
	return {
		levelUpSteps: (n, r, i = 1) => e([], async () => {
			let e = await vr(dr(t(n), r, i));
			return {
				status: e.length ? "pending" : "complete",
				steps: e
			};
		}, [n]),
		levelUpApply: (n, r, i = 1, a, o) => e([], async () => {
			let e = t(n), s = e.items.get(r);
			if (!s) throw Error(`人物身上没有这件职业（${r}）`);
			let c = String(s.system?.identifier ?? ""), l = Number(s.system?.levels ?? 0) + i, u = dr(e, r, i, { automaticApplication: !0 }), d = await gr(u, a);
			return d.finished ? (i < 0 && c && await F(e, c, l, !1, o ?? Infinity), L(e)) : {
				kernelStatus: "pending",
				reason: u.step ? "awaiting-choice" : "advancement-manager-not-complete",
				step: d.step
			};
		}, [n]),
		captureChoices: (n) => e([], async () => {
			let e = t(n).clone(), r = {};
			for (let t of o(e)) {
				let e = t.item.advancement.byId[t.adv.id];
				try {
					let n = await e.reverse(t.level);
					n != null && (r[t.key] ??= []).push({
						id: t.adv.id,
						type: t.type,
						level: t.level,
						data: hr(n)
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
			}), L(e);
		}, [n]),
		createActorsFromBase: (t) => e([], async () => {
			let e = I.CONFIG.Actor.documentClass, n = await e.createDocuments(t.map((e) => ({
				...structuredClone(e.base),
				...e.id ? { _id: e.id } : {}
			})), { keepId: !0 }), r = [];
			for (let i = 0; i < n.length; i++) {
				let a = await ut(n[i], t[i].off, t[i].state);
				if (a.problems.length) return await e.deleteDocuments(n.map((e) => e.id)), {
					kernelStatus: "error",
					problems: a.problems
				};
				r.push({
					id: n[i].id,
					...L(n[i]),
					data: n[i].toObject(),
					base: t[i].base,
					view: a.view,
					offChoices: a.choices
				});
			}
			return r;
		}),
		buildCharacter: (t) => e([], async () => {
			let e = t.seed ?? _e(), n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await k(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment ?? []) r.push({
				data: e.data ?? await k(e.prop, e.entry),
				refKey: e.refKey
			});
			let i = t.starting ? await Sn(t.items.filter((e) => e.entry?.startingEquipment), t.starting, t.startingExcluded) : null, a = await br(t.name, n, [...r, ...i?.equipment ?? []], t.choices ?? {}, {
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
				...L(a.actor)
			});
		}),
		buildSteps: (t) => e([], async () => {
			let e = I.CONFIG.Actor.documentClass, n = new e({
				name: "Build preview",
				type: Xt,
				system: { details: { level: 1 } }
			}), r = await vr(ur().forNewItem(n, t));
			return {
				status: r.length ? "pending" : "complete",
				steps: r
			};
		}),
		importForBuild: (t, n) => e([], async () => k(t, n)),
		importerProps: ct,
		importerMeta: lt,
		actorTypes: (t, n) => e([], async () => Zt(t, n)),
		rebuildCharacter: (t) => e([], async () => {
			let e = t.seed?.trim() || t.name;
			T(e);
			let n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await k(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment) r.push({
				data: e.data ?? await k(e.prop, e.entry),
				refKey: e.refKey,
				itemId: e.itemId
			});
			let i = await br(t.name, n, r, t.choices, {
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
			[...i.actor.items].filter((e) => e.type === "class").length > 1 && await Qt(i.actor, t.choices, [...t.items, ...t.equipment]);
			let a = i.actor.toObject(), o = await ut(i.actor, t.off, t.state);
			return o.problems.length ? (await i.actor.delete(), {
				kernelStatus: "error",
				problems: o.problems
			}) : {
				id: i.actor.id,
				seed: e,
				...L(i.actor),
				data: i.actor.toObject(),
				base: a,
				view: o.view,
				offChoices: o.choices
			};
		})
	};
}
// src/rules/kernel/frame/commands-add.ts
var Sr = globalThis;
function Cr(e) {
	let t = e?.flags?.plutonium;
	return t?.propDroppable && t.source && t.hash ? `${t.propDroppable}|${t.source}|${t.hash}` : null;
}
async function wr(e, t) {
	let n = e.items.get(t);
	if (!n) throw Error(`人物身上没有这件：${t}`);
	let r = ur().forDeletedItem(e, t, { automaticApplication: !0 });
	if (r.steps.length) {
		let e = await gr(r, void 0);
		return e.finished ? null : e.step;
	}
	return await n.delete(), null;
}
function Tr(e, t) {
	return {
		addToActor: (n, r) => e([], async () => {
			let e = t(n), i = e.sheet;
			if (!i?._onDropSingleItem) throw Error(`人物 ${n} 没有官方人物表单实例`);
			let a = [];
			for (let t of r) {
				let n = pr(fr(t.data ? structuredClone(t.data) : await k(t.prop, t.entry))), r = new Set(e.items.map((e) => e.id)), o = ur().forNewItem(e, n, { automaticApplication: !0 });
				if (o.steps.length) {
					let e = await gr(o, t.choices, { strict: !1 });
					if (!e.finished) return {
						kernelStatus: "pending",
						reason: "add-step-not-complete",
						step: e.step,
						pending: { step: e.step }
					};
				} else {
					let t = await i._onDropSingleItem({ target: Sr.document.createElement("div") }, n);
					if (t === !1 || t === void 0) continue;
					let r = await e.createEmbeddedDocuments("Item", [t], { keepId: !0 });
					a.push(...r.map((e) => e.toObject()));
				}
				for (let t of e.items) !r.has(t.id) && Cr(t) && a.push(t.toObject());
			}
			return {
				...L(e),
				added: a
			};
		}, [n]),
		removeItem: (n, r) => e([], async () => {
			let e = t(n), i = e.items.get(r);
			if (!i) throw Error(`人物身上没有这件：${r}`);
			let a = i.type, o = String(i.system?.identifier ?? ""), s = String(i.system?.classIdentifier ?? ""), c = String(i.system?.identifier ?? ""), l = await wr(e, r);
			return l ? {
				kernelStatus: "pending",
				reason: "remove-step-not-complete",
				step: l,
				pending: { step: l }
			} : (a === "class" && o ? await F(e, o, 0) : a === "subclass" && s && await F(e, s, 0, !1, Infinity, c), {
				...L(e),
				removed: r
			});
		}, [n])
	};
}
// src/rules/kernel/frame/creature-type.ts
var Er = globalThis, Dr = "creatureTypeSource";
function Or(e) {
	return {
		value: String(e?.value ?? ""),
		subtype: String(e?.subtype ?? ""),
		custom: String(e?.custom ?? ""),
		...e && typeof e == "object" && "swarm" in e ? { swarm: String(e.swarm ?? "") } : {}
	};
}
function kr(e, t, n) {
	let r = e.flags?.["tavern-trpg"]?.[Dr];
	if (r && typeof r.value == "string") return Or(r);
	let i = e.flags?.plutonium;
	if (!i?.hash || !i.source) return null;
	let a = n ? Er.UrlUtil.PG_RACES : Er.UrlUtil.PG_BESTIARY, o = Er.UrlUtil.URL_TO_HASH_BUILDER[a], s = t.find((e) => e?.name && e.source === i.source && o?.(e) === i.hash);
	if (!s) return null;
	if (n) {
		let e = O?.DataConverterRace?._getRaceType(s, {});
		return e ? Or(e) : null;
	}
	if (s.type == null) return null;
	let c = Er.Parser.monTypeToFullObj(s.type), l = c.types[0];
	return c.types.length === 1 && l in Er.CONFIG.DND5E.creatureTypes ? Or({
		value: l,
		subtype: c.tags.join(", ").toTitleCase(),
		swarm: O?.VET_SIZE_TO_ABV?.[c.swarmSize]
	}) : Or({
		value: "",
		custom: c.asText,
		swarm: ""
	});
}
// src/rules/kernel/frame/commands-batch.ts
var Ar = globalThis;
function jr(e, t) {
	let n = structuredClone(e);
	delete n._id;
	for (let e of n.items ?? []) delete e._id;
	for (let e of n.effects ?? []) delete e._id;
	let r = n.system?.details?.type;
	if (r && typeof r == "object") {
		let e = n.flags ??= {}, t = e["tavern-trpg"] ??= {};
		t[Dr] = Or(r);
	}
	return t && (n.name = t), n;
}
function Mr(e) {
	return { createActorsBatch: (t) => e([], async () => {
		let e = [];
		for (let n of t) {
			let t = n.data ?? await k(n.prop, n.entry);
			e.push(jr(t, n.name));
		}
		return (await Ar.CONFIG.Actor.documentClass.createDocuments(e)).map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			data: e.toObject()
		}));
	}) };
}
// src/rules/kernel/frame/build-extras.ts
var R = globalThis, Nr = (e) => (t) => R.UrlUtil.URL_TO_HASH_BUILDER[e](t), Pr = (e, t) => new Map(e.map((e) => [t(e.entry), e])), Fr = [{
	field: "featProgression",
	kind: "feat",
	primer: "DataPrimerFauxFeatureClassSubclassFeat"
}, {
	field: "optionalfeatureProgression",
	kind: "optionalfeature",
	primer: "DataPrimerFauxFeatureClassSubclassOptionalfeature"
}];
function Ir(e, t) {
	let n = "dataSources", r = "isGmUseBlocklist", i = e.Config.get(n, r);
	e.Config.setTemp(n, r, !1, { isSkipPermissionCheck: !0 });
	try {
		return t();
	} finally {
		e.Config.setTemp(n, r, i, { isSkipPermissionCheck: !0 });
	}
}
function Lr(e, t) {
	let n = t === "classFeature" ? R.DataUtil.class.unpackUidClassFeature : R.DataUtil.class.unpackUidSubclassFeature;
	return (e[`${t}s`] ?? []).flat(Infinity).map((e) => {
		let r = e?.[t] ?? e;
		return typeof r == "string" ? {
			...n.call(R.DataUtil.class, r),
			...typeof e == "object" ? e : {},
			[t]: r
		} : e;
	});
}
function Rr(e, t, n, r, i, a) {
	let o = structuredClone(t.entry);
	if (o.classFeatures = Lr(o, "classFeature"), o.subclasses = [], e.Charactermancer_Class_Util.getAllFeatures(o).find((e) => e.gainSubclassFeature)?.level === r) {
		let e = new Set([o, a].filter(Boolean).map((e) => R.UrlUtil.URL_TO_HASH_BUILDER.class(e))), s = (n.subclass ?? []).filter((t) => [t.entry, t.local].filter(Boolean).some((t) => e.has(R.UrlUtil.URL_TO_HASH_BUILDER.class({
			name: t.className,
			source: t.classSource
		}))));
		i.extras.push({
			id: `${t.refKey}|subclass|${r}`,
			kind: "subclass",
			title: o.subclassTitle ? l(String(o.subclassTitle)) : A(R.game.i18n.localize("DND5E.ADVANCEMENT.Subclass.Title")),
			count: 1,
			candidates: s.map(({ key: e }) => ({ key: e }))
		});
	}
}
function zr(e, t, n, i, a) {
	let o = t.entry;
	for (let { field: s, kind: c, primer: u } of Fr) {
		if (!o[s]?.length) continue;
		let d = new e[u](), f = Nr(c), p = Pr(n[c] ?? [], f), m = d._addFauxFeatureFeatures_getFauxFeature, h = 0;
		d._addFauxFeatureFeatures_getFauxFeature = function(...e) {
			let n = m.apply(this, e);
			return n.level === i && e[5] > 0 && (e[6].length ? a.blocked.push(r("{0}：这组包含固定选项，暂时无法在这里应用", l(String(n.name)))) : a.extras.push({
				id: `${t.refKey}|${s}|${i}|${h++}`,
				kind: c,
				title: l(String(n.name)),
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
		if (t.prop === "class" && (g.classFeatures = Lr(g, "classFeature")), t.prop === "subclass") {
			g.subclassFeatures = Lr(g, "subclassFeature");
			let t = {
				name: g.className,
				source: g.classSource,
				subclasses: [g]
			};
			Ir(e, () => d.addFauxFeatureFeatures([t], [...p.values()].map(({ entry: e }) => e)));
		} else t.prop === "class" && Ir(e, () => d.addFauxFeatureFeatures([g], [...p.values()].map(({ entry: e }) => e)));
	}
}
async function Br(e, t, n, i, a) {
	let o = t.entry.feats;
	if (e.StatGenUtilAdditionalFeats.isNoChoice(o)) return;
	if (o.length !== 1) {
		a.blocked.push(r("专长有多套备选方案，建卡暂时无法在方案间切换"));
		return;
	}
	let s = await i(), c = Pr(n, Nr("feat")), l = new e.Charactermancer_AdditionalFeatsSelect({
		available: o,
		modalFilterFeats: s,
		modalFilterSpells: {},
		availableProficiencyManager: {}
	});
	l._render_renderPtStatic = () => void 0, l._render_renderPtChooseFromFilter = ({ count: e, filterExpression: n, titleNote: r, featsAdditionType: i }) => {
		let o = s.getEntitiesMatchingFilterExpression({ filterExpression: n }), l = r ? [...new Set(o.map((e) => e.category).filter((e) => !!e))] : [], d = b([u(R.Parser.getPropDisplayName("feat"), [
			"Parser",
			"CAT_ID_TO_FULL",
			String(R.Parser.CAT_ID_FEAT)
		]), ...l.map((e) => u(R.Parser.featCategoryToFull(e), [
			"Parser",
			"FEAT_CATEGORY_TO_FULL",
			e
		]))], " · ");
		a.extras.push({
			id: `${t.refKey}|feats|${i}`,
			kind: "feat",
			title: d,
			count: e,
			candidates: o.flatMap((e) => {
				let t = c.get(Nr("feat")(e));
				return t ? [{ key: t.key }] : [];
			})
		});
	};
	let d = e.veE(document.createElement("div"));
	l._hk_ixSet_renderPts({
		stgGroupLeft: d,
		stgGroupRight: d,
		featSet: o[0]
	});
}
function Vr(e, t, n, r) {
	t.candidates = t.candidates.filter((t) => {
		let i = r.get(t.key)?.entry, a = i?.prerequisite;
		if (!Array.isArray(a) || !a.length) return !0;
		let [o] = a;
		if (a.length === 1 && typeof o?.level == "number" && Object.keys(o).length === 1) {
			let t = e.UtilDataConverter.getPrerequisiteLevelNumber({ prereqs: a });
			return new R.CONFIG.Item.documentClass({
				name: i?.name,
				type: "feat",
				system: { prerequisites: { level: t } }
			}).system.assertPrerequisites(n) === !0;
		}
		return t.needsCheck = !0, !0;
	});
}
async function Hr(e, t, n, r) {
	if (!O) throw Error("此版本 Plutonium 缺少建卡选择入口");
	let i = O, a = t.feat ?? [], o = new Map(Object.values(t).flat().map((e) => [e.key, e])), s, c = () => s ??= i.Charactermancer_AdditionalFeatsSelect._pGetUserInput_pGetModalFilterFeats({ allData: { feat: a.map(({ entry: { prerequisite: e, ...t } }) => t) } }), l = [];
	for (let s of e) {
		let e = {
			refKey: s.refKey,
			extras: [],
			blocked: []
		};
		s.prop === "class" && Rr(i, s, t, 1, e, r[s.refKey]), (s.prop === "class" || s.prop === "subclass") && zr(i, s, t, 1, e), s.entry.feats?.length && await Br(i, s, a, c, e);
		for (let t of e.extras) Vr(i, t, n, o);
		l.push(e);
	}
	return l;
}
// src/rules/kernel/frame/advancement-title.ts
function Ur(e) {
	let t = (e?.constructor?.typeName ?? e?.type) === "Trait" ? Ut(e) : null, n = e?._source?.name || e?._source?.title, r = e?.name ?? e?.title;
	return t ? A(t) : n ? l(String(n), Tt(String(n))) : r ? A(String(r)) : null;
}
// src/rules/kernel/frame/commands-options.ts
var Wr = (e, t = []) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.children ? Wr(n.children, [...t, A(String(n.label ?? e))]) : [{
	value: e,
	label: String(n?.label ?? e),
	path: t
}]), Gr = {
	Trait: async (e, t, n) => {
		let { available: r } = await e.unfulfilledChoices(), i = r.filter((e) => e.type === "grant").flatMap((e) => Wr(e.choices)), o = /* @__PURE__ */ new Map();
		for (let e of r.filter((e) => e.type === "choice")) {
			let t = o.get(e.choiceIdx) ?? {
				count: 0,
				options: Wr(e.choices)
			};
			t.count++, o.set(e.choiceIdx, t);
		}
		let s = i[0]?.value ?? [...o.values()][0]?.options[0]?.value, c = n.get(e.id), l = c?.choices.length ? c.choices : void 0;
		if (!o.size && !l) return null;
		let u = [...o.values()], d = await On([...i, ...u.flatMap((e) => e.options)].map((e) => e.value)), f = (e) => {
			let t = c?.names.get(e.value) ?? (d[e.value] ? a(e.label, d[e.value], !0) : A(e.label)), n = t.$t === "name" ? t.ids : [];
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
	AbilityScoreImprovement: async (e, t) => qt(e, t)
}, Kr = /* @__PURE__ */ new Set([
	"HitPoints",
	"ScaleValue",
	"Size",
	"ItemGrant",
	"Subclass"
]);
async function qr(e, t = [], n, r) {
	let i = [];
	for (let a of e.steps) {
		let e = a.flow?.advancement;
		if (!e) continue;
		let o = e.constructor?.typeName ?? e.type, s = await a.flow.getAutomaticApplicationValue?.() !== !1, c = null, l = !1, d = t.find((t) => t.id === e.id && (t.level ?? null) === (a.flow.level ?? null))?.value;
		Gr[o] ? c = await Gr[o](r.get(e.id) ?? e, d, n) : !s && !Kr.has(o) && (l = !0);
		let f = Ur(e), p = o === "Trait" && e.hint ? b(String(e.hint).split("\n").map((e) => u(e, Gn(e))), "\n") : void 0;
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
function Jr(e) {
	return { buildOptions: (t) => e([], async () => {
		let e = [];
		for (let n of t.items) e.push({
			...n,
			data: n.data ?? await k(n.prop, n.entry)
		});
		let n = [], r = await br("选项预览", e, [], t.choices ?? {}, {
			strict: !1,
			picks: t.picks,
			blank: t.blank,
			traitScope: t.traitScope,
			onManager: async ({ manager: e, key: t, unsupported: r, picks: i, traitPlans: a, expertise: o }) => {
				n.push({
					refKey: t,
					steps: await qr(e, i, a, o),
					unsupported: r
				});
			}
		}), i = r.actor ?? r.created;
		try {
			let e = t.extraPools && Object.keys(t.extraPools).length ? await Hr(t.items, t.extraPools, i, t.local ?? {}) : [], a = new Map(n.map((e) => [e.refKey, e]));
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
					auto: yr(i),
					cap: globalThis.CONFIG?.DND5E?.maxAbilityScore ?? null,
					labels: Object.fromEntries(Object.entries(It("abilities")).map(([e, t]) => [e, A(t)]))
				}
			};
		} finally {
			await (r.actor ?? r.created)?.delete?.();
		}
	}) };
}
// src/rules/kernel/frame/registry-keys.ts
var Yr = globalThis, z = null, Xr = (e) => typeof e?.label == "string" ? e.label : typeof e?.name == "string" ? e.name : typeof e?.labels?.title == "string" ? e.labels.title : null;
function Zr(e, t = []) {
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) t.push([n, r]), r?.children && Zr(r.children, t);
	return t;
}
function Qr() {
	let e = (e) => typeof e == "string" ? e : Xr(e);
	z = {
		tables: Object.fromEntries(Object.entries(Yr.CONFIG.DND5E ?? {}).map(([t, n]) => [t, Object.fromEntries(Zr(n).flatMap(([t, n]) => {
			let r = e(n);
			return r ? [[t, r]] : [];
		}))])),
		statuses: Object.fromEntries((Yr.CONFIG.statusEffects ?? []).filter((e) => typeof e?.name == "string").map((e) => [e.id, e.name]))
	};
}
var $r = () => z !== null, ei = null;
function ti(e) {
	let t = Yr.game.i18n, n = ei;
	if (!n || n.i18n !== t) {
		let e = /* @__PURE__ */ new Map(), r = (t, n) => {
			for (let [i, a] of Object.entries(t ?? {})) typeof a == "string" ? e.set(a, [...e.get(a) ?? [], [...n, i].join(".")]) : a && typeof a == "object" && r(a, [...n, i]);
		};
		r(t.translations, []), r(t._fallback, []), n = ei = {
			i18n: t,
			byText: e
		};
	}
	return (n.byText.get(e) ?? []).filter((e) => t.has(e));
}
function B(e, t) {
	return Dt([.../* @__PURE__ */ new Set([...t && Yr.game.i18n.has(t) ? [t] : [], ...ti(e)])], e);
}
function ni(e, t) {
	let n = {};
	for (let [r, i] of Zr(t)) {
		let t = z?.tables[e]?.[r] ?? null, a = t && Yr.game.i18n.has(t) ? t : null, o = typeof i == "string" ? i : Xr(i);
		if (!o || !a && typeof i == "string") continue;
		let s = B(a ? Yr.game.i18n.localize(a) : o, a);
		s && (n[r] = s);
	}
	return n;
}
function ri() {
	return z ? /* @__PURE__ */ new Set([...Object.values(z.tables).flatMap((e) => Object.keys(e)), ...Object.keys(z.statuses)]) : /* @__PURE__ */ new Set();
}
var ii = (e) => z?.statuses[e] ?? null, ai = globalThis;
function oi(e, t, n) {
	let r = [], i = [], a = [], o = (e) => String(ai.UrlUtil.encodeForHash(e)), s = n.replace(/\s*\.\.\.$/, "").trim().toLowerCase(), c = (e, n, l, u = !1) => {
		if (Array.isArray(e)) e.forEach((e, t) => c(e, n, [...l, t], u));
		else if (typeof e == "string") u && s.length >= 8 && String(ai.Renderer.stripTags(e)).trim().toLowerCase().startsWith(s) && a.push({
			entry: n,
			path: l
		});
		else if (e && typeof e == "object") {
			if (l.length && typeof e.name == "string") {
				let a = String(ai.Renderer.stripTags(e.name)), s = a.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s*[.?!]$/, ""), c = O?.UtilEntityBackgroundFeature?._getEntityAliases_name_noFeature?.({ name: a }) ?? null;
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
function V(e, t) {
	let n = e.flags?.plutonium, r = n && !n.propDroppable && typeof n.page == "string" && n.page.endsWith(".html") ? ai.UrlUtil?.PAGE_TO_PROPS?.[n.page]?.[0] : null, i = r ? {
		...n,
		propDroppable: r
	} : n, o = !!i?.propDroppable && typeof i.page == "string" && i.page.endsWith(".html") && !i.isDirectImport, s = e.flags?.["tavern-trpg"]?.named === !0;
	if (i?.propDroppable && typeof i.hash == "string") {
		let t = {
			propDroppable: i.propDroppable,
			...i.source ? { source: i.source } : {},
			hash: i.hash
		};
		return s ? {
			name: p(String(e.name ?? "")),
			author: t
		} : {
			name: o ? l(e.name, y(e.name, t, B(String(e.name ?? ""), null) ?? Mt(String(e.name ?? "")))) : a(e.name, t),
			author: t
		};
	}
	if (s) return { name: p(String(e.name ?? "")) };
	let c = typeof i?.hash == "string" ? oi(t, i.hash, String(e.name ?? "")) : null;
	return c ? { name: l(e.name, void 0, c) } : { name: B(String(e.name ?? ""), null) ?? l(e.name, Mt(String(e.name ?? ""))) };
}
// src/rules/kernel/frame/action-list.ts
var si = globalThis, ci = [
	"action",
	"bonus",
	"reaction",
	"legendary",
	"mythic",
	"lair",
	"crew",
	"special"
], li = (e) => e.system.activities?.contents?.[0]?.activation?.type, ui = (e) => !!e && ![
	"minute",
	"hour",
	"day",
	"none"
].includes(e), di = (e) => !!(e.system.hasLimitedUses && e.system.uses?.recovery?.length), fi = (e) => String(e.system.method ?? e.system.preparation?.mode ?? ""), pi = () => si.CONFIG.DND5E.spellPreparationStates ?? {};
function mi(e) {
	if (!(e.system.level > 0)) return !1;
	let t = e.system.prepared;
	return e.system.canPrepare && t === pi().prepared?.value || e.system.canPrepare && t === pi().always?.value || fi(e) === "atwill" && !di(e) || fi(e) === "innate" && !di(e) || di(e) && e.system.uses?.value > 0 || !!e.system.linkedActivity?.item;
}
function hi(e) {
	let t = e.system.activities;
	return !!(t?.getByType?.("attack")?.[0] ?? t?.getByType?.("damage")?.[0] ?? t?.getByType?.("save")?.[0])?.damage?.parts?.length;
}
function gi(e) {
	let t = e.flags?.["tavern-trpg"]?.actionList;
	if (t === !0 || t === !1) return t;
	switch (e.type) {
		case "weapon": return !!e.system.equipped;
		case "equipment": return !!e.system.equipped && ui(li(e));
		case "consumable": return ui(li(e));
		case "spell": {
			let t = e.system.linkedActivity?.item, n = !!t && (t.system.attunement !== "required" || t.system.attuned), r = e.system.level === 0;
			if (!r && !(mi(e) || n) || t && r && !n) return !1;
			let i = li(e), a = e.system.duration ?? {};
			return i === "reaction" || i === "bonus" || hi(e) || a.units === "minute" && Number(a.value) === 1 || a.units === "round" && Number(a.value) === 1 || !!e.effects?.size;
		}
		case "feat": return !!li(e);
		default: return !1;
	}
}
function _i(e) {
	let t = new Map(ci.map((e) => [e, []]));
	for (let n of e.items) {
		if (!gi(n)) continue;
		let e = li(n), r = e && ci.includes(e) ? e : "other";
		t.set(r, [...t.get(r) ?? [], n]);
	}
	let n = (e) => {
		let t = si.CONFIG.DND5E.activityActivationTypes?.[e]?.label;
		return A(t ? si.game.i18n.localize(t) : e === "other" ? "Other" : e);
	};
	return [...t.entries()].filter(([, e]) => e.length).map(([e, t]) => ({
		id: e,
		label: n(e),
		items: t
	}));
}
// src/rules/kernel/frame/class-import.ts
var vi = globalThis, yi = (e, t) => Array.from({ length: Math.max(0, t - e + 1) }, (t, n) => e + n);
async function bi(e) {
	let t = vi.UrlUtil, n = await vi.DataLoader.pCacheAndGet("raw_class", e.source, t.URL_TO_HASH_BUILDER[t.PG_CLASSES]({
		name: e.name,
		source: e.source
	}), { isCopy: !0 });
	if (!n) throw Error(`作者资料里找不到职业「${e.name}」（${e.source}）`);
	return n;
}
async function xi(e) {
	let t = await vi.DataLoader.pCacheAndGet("raw_subclass", e.source, vi.UrlUtil.URL_TO_HASH_BUILDER.subclass({
		name: e.name,
		shortName: e.shortName,
		source: e.source,
		className: e.className,
		classSource: e.classSource
	}), { isCopy: !0 });
	if (!t) throw Error(`作者资料里找不到子职业「${e.name}」（${e.source}）`);
	return t;
}
function Si(e) {
	let t = [e?.classFeatures ?? []].flat(2).filter((e) => e?.gainSubclassFeature).map((e) => Number(e.level ?? (e.classFeature ? vi.DataUtil.class.unpackUidClassFeature(String(e.classFeature))?.level : NaN))).filter((e) => Number.isFinite(e));
	return t.length ? Math.min(...t) : null;
}
var Ci = (e, t) => O.Charactermancer_Class_Util.getExistingClassItems(e, t)?.[0] ?? null, wi = (e, t) => e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, Ti = (e) => e.items.filter((e) => e.type === "class").reduce((e, t) => e + Number(t.system?.levels ?? 0), 0);
async function Ei(e, t) {
	if (t.prop === "subclass") {
		let n = await bi({
			name: t.entry.className,
			source: t.entry.classSource
		}), r = Ci(e, n);
		return {
			kind: "subclass",
			classId: r?.id ?? null,
			classLevel: Number(r?.system?.levels ?? 0),
			total: Ti(e),
			className: n.name,
			classSource: n.source
		};
	}
	let n = await bi(t.entry), r = Ci(e, n), i = r ? wi(e, r) : null;
	return {
		kind: "class",
		classId: r?.id ?? null,
		classLevel: Number(r?.system?.levels ?? 0),
		hasSubclass: !!i,
		total: Ti(e),
		subclassLevel: Si(n),
		className: n.name,
		classSource: n.source
	};
}
async function Di(e, t, n, r, i) {
	if (!n.levels?.length && !n.subclass) return null;
	let a = O;
	if (t.prop === "subclass") {
		let o = await xi(t.entry), s = await bi({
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
	let o = await bi(t.entry), s = Ci(e, o), c = null, l;
	if (s) {
		let t = a.Charactermancer_Class_Util.getClassSubclassItemTuples({
			classItems: [s],
			subclassItems: e.items.filter((e) => e.type === "subclass")
		})[0], r = await a.SheetLevelUpButtonManager._pGetAvailableClassSubclass(t);
		if (r.errors?.length) throw Error(r.errors.join("；"));
		if (o = r.cls, c = r.sc ?? null, l = r.filterValues, n.fresh) {
			let t = wi(e, s);
			await F(e, String(s.system?.identifier ?? ""), 0);
			for (let n of [s.id, t?.id].filter(Boolean)) if (e.items.get(n) && await wr(e, n)) throw Error("官方拿掉这个职业的步骤没走完，不能重选第 1 级");
			s = null;
		}
	} else l = await r.constructor.pGetDefaultFilterValues();
	!c && n.subclass && (c = await xi(n.subclass.entry)), o = structuredClone(o), delete o.subclasses;
	let u = (await a.DataPrimer.pGetPrimedJson({
		class: [o],
		subclass: [c].filter(Boolean)
	})).class[0];
	!s && Ti(e) > 0 && (u._foundryStartingProficiencyMode = a.Charactermancer_Class_ProficiencyImportModeSelect.MODE_MULTICLASS);
	let d = n.levels ?? (s ? yi(Number(s.system.levels) + 1, Number(s.system.levels) + 1) : [1]);
	return () => r.pImportEntryClass(u, new i({
		actor: e,
		levels: d,
		filterValues: l
	}));
}
// src/rules/kernel/frame/sheet-view.ts
var H = globalThis, Oi = (e) => !!e && e.constructor === H.foundry.data.fields.StringField;
function ki(e, t, n) {
	if (e == null || !t) return n;
	if (typeof e == "string") return Oi(t) && e.trim() && n.add(e), n;
	if (typeof e != "object") return n;
	let r = t.element ?? (t.model instanceof H.foundry.data.fields.DataField ? t.model : null), i = t.fields;
	for (let [t, a] of Object.entries(e)) {
		let e = i ? i[t] : r;
		e && ki(a, e, n);
	}
	return n;
}
function Ai(e, t, n, r = /* @__PURE__ */ new Set(), i = 0) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (i > 10 || r.has(e) || e === H.CONFIG || e === H.CONFIG?.DND5E || e === H.game || n.has(e)) return;
	let a = H.foundry;
	if (e instanceof a.abstract.Document) {
		if (e.documentName !== "Item") return {
			documentName: e.documentName,
			id: e.id ?? null
		};
		let a = e.labels ? Ai(e.labels, t, n, r, i + 1) : void 0;
		return {
			documentName: "Item",
			id: e.id,
			...V(e, t),
			...a ? { labels: a } : {}
		};
	}
	if (!(e instanceof a.data.fields.DataField || e instanceof a.applications.api.ApplicationV2)) {
		r.add(e);
		try {
			if (e instanceof Set) return [...e].map((e) => Ai(e, t, n, r, i + 1));
			if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, a]) => [e, Ai(a, t, n, r, i + 1)]));
			if (Array.isArray(e)) return e.map((e) => Ai(e, t, n, r, i + 1));
			let a = {};
			for (let o of Object.keys(e)) {
				if (o.startsWith("_")) continue;
				let s = Ai(e[o], t, n, r, i + 1);
				s !== void 0 && (a[o] = s);
			}
			return a;
		} finally {
			r.delete(e);
		}
	}
}
function ji(e, t) {
	let n = /* @__PURE__ */ new Set();
	return [...e.items].map((e) => String(e.name ?? "")).filter((e) => e.length >= 3 && /[A-Za-z]/.test(e) && !n.has(e) && n.add(e)).sort((e, t) => t.length - e.length).map((n) => ({
		re: RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
		text: V([...e.items].find((e) => e.name === n), t).name
	}));
}
async function Mi(e) {
	let t = H.CONFIG.DND5E, n = H.dnd5e.documents.Trait, r = /* @__PURE__ */ new Set([
		...[...e.system.traits?.weaponProf?.value ?? []].filter((e) => t.weaponIds?.[e]),
		...[...e.system.traits?.armorProf?.value ?? []].filter((e) => t.armorIds?.[e] || t.shieldIds?.[e]),
		...Object.keys(e.system.tools ?? {}).filter((e) => t.tools?.[e])
	]);
	if (!r.size) return [];
	let i = await Re(), o = [];
	for (let e of r) {
		let r = String(n.getBaseItem(t.weaponIds?.[e] ?? t.armorIds?.[e] ?? t.shieldIds?.[e] ?? t.tools?.[e]?.id ?? e, { indexOnly: !0 })?.name ?? ""), s = i.get(e);
		r && /[A-Za-z]/.test(r) && s && o.push({
			re: RegExp(`(?<![A-Za-z])${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
			text: a(r, s, !0)
		});
	}
	return o;
}
function Ni(e, t) {
	if (!/[A-Za-z]/.test(e)) return null;
	for (let { re: n, text: r } of t) {
		let i = n.exec(e);
		if (!i) continue;
		let a = e.slice(0, i.index), o = e.slice(i.index + i[0].length), s = (e) => e ? [Ni(e, t) ?? p(e)] : [];
		return b([
			...s(a),
			r,
			...s(o)
		], "");
	}
	return null;
}
function Pi(e, t, n, r) {
	if (typeof e == "string") {
		if (e.includes(".") && !/\s/.test(e) || /^[A-Z][A-Za-z]{2,}$/.test(e)) {
			let t = Et(e);
			if (t) return t;
		}
		return t.has(e) && !n.has(e) && /\p{L}/u.test(e) ? B(e, null) ?? l(e) : Ni(e, r) ?? e;
	}
	return !e || typeof e != "object" || typeof e.$t == "string" ? e : Array.isArray(e) ? e.map((e) => Pi(e, t, n, r)) : Object.fromEntries(Object.entries(e).map(([e, i]) => [e, e === "author" ? i : Pi(i, t, n, r)]));
}
async function Fi(e, t, n, r = !0) {
	let i = e.sheet, a = (e) => JSON.parse(JSON.stringify(e)), o = Object.keys(i.constructor.PARTS ?? {}), s = await i._prepareContext(a({ parts: o })), c = !n || n.includes("actions"), l = c && i instanceof H.dnd5e.applications.actor.NPCActorSheet, u = {};
	for (let e of o) {
		if (n && !n.includes(e) && !(l && e === "features")) continue;
		let t = await i._preparePartContext(e, Object.assign({}, s), a({}));
		u[e] = Object.fromEntries(Object.entries(t).filter(([e]) => !(e in s)));
	}
	let d = ki(e.toObject().system, e.system.schema, /* @__PURE__ */ new Set());
	for (let t of e.items) ki(t.toObject().system, t.system.schema, d);
	let f = ri(), p = new Set([e._source].filter(Boolean));
	c && (u.actions = await Ii(e, i, u)), r && await Li(e, s.itemContext);
	let m = [...ji(e, t), ...await Mi(e)];
	return {
		sheet: i.constructor.name,
		base: r ? Pi(Ai(s, t, p), d, f, m) : null,
		parts: Pi(Ai(u, t, p), d, f, m)
	};
}
async function Ii(e, t, n) {
	return t instanceof H.dnd5e.applications.actor.NPCActorSheet ? { sections: n.features?.sections ?? [] } : { sections: _i(e) };
}
async function Li(e, t) {
	if (!t) return;
	let n = new Set([...e.items].filter((e) => e.type === "subclass").map((e) => e.system?.classIdentifier));
	for (let r of [...e.items].filter((e) => e.type === "class")) {
		let e = t[r.id], i = r.flags?.plutonium;
		if (!e || !i?.source || !i?.hash) continue;
		let a = await H.DataLoader.pCacheAndGet(H.UrlUtil.PG_CLASSES, i.source, i.hash).catch(() => null), o = Si(a);
		e.subclassLevel = o;
		let s = a?.subclassTitle;
		e.subclassTitle = s ? l(String(s), p(String(s))) : null, !e.needsSubclass && !n.has(r.system?.identifier) && o !== null && Number(r.system?.levels ?? 0) >= o && (e.needsSubclass = !0);
	}
}
// src/rules/kernel/frame/sheet-traits.ts
var Ri = (e) => typeof e == "number" && Number.isFinite(e) ? e : Number(e) || 0, zi = (e) => e.constructor?.typeName ?? e.type;
function Bi(e, t = []) {
	let n = e.system, r = e._source?.system ?? {}, i = e.type === "character" && n.details?.race && typeof n.details.race == "object" ? n.details.race : null, a = i ? s(i) : null, o = i ? Object.values(i.advancement?.byId ?? {}).find((e) => zi(e) === "Size") : null, c = (e, t, n, r) => Object.keys(e ?? {}).map((i) => {
		let o = Ri(n?.[i]);
		return {
			key: i,
			value: Ri(e?.[i]),
			own: Ri(t?.[i]),
			species: o,
			off: a && o ? {
				ref: a,
				part: `${r}.${i}`
			} : null
		};
	}).filter((e) => e.value || e.own || e.species), l = Or(i ? i.system?.type : n.details?.type), u = i || e.type !== "character" ? kr(i ?? e, t, !!i) : null;
	return {
		species: i ? {
			id: i.id,
			name: i.name
		} : null,
		size: {
			value: String(n.traits?.size ?? ""),
			species: o?.value?.size ?? null,
			off: a && o ? {
				ref: a,
				advancement: o.id
			} : null,
			codes: { ...O?.VET_SIZE_TO_ABV ?? {} }
		},
		type: {
			...l,
			subtypeLabel: g(l.subtype),
			original: u && {
				...u,
				subtypeLabel: g(u.subtype)
			},
			target: i ? {
				itemId: i.id,
				path: "system.type"
			} : e.type === "character" ? null : { path: "system.details.type" }
		},
		movement: {
			units: String(n.attributes?.movement?.units ?? ""),
			hover: !!n.attributes?.movement?.hover,
			keys: Object.keys(n.attributes?.movement?.speeds ?? {}),
			rows: c(n.attributes?.movement?.speeds, r.attributes?.movement?.speeds, i?.system?.movement?.speeds, "system.movement.speeds")
		},
		senses: {
			units: String(n.attributes?.senses?.units ?? ""),
			special: String(r.attributes?.senses?.special ?? ""),
			keys: Object.keys(n.attributes?.senses?.ranges ?? {}),
			rows: c(n.attributes?.senses?.ranges, r.attributes?.senses?.ranges, i?.system?.senses?.ranges, "system.senses.ranges")
		},
		alignment: String(r.details?.alignment ?? "")
	};
}
// src/rules/kernel/frame/sheet-levels.ts
var Vi = globalThis;
function Hi(e) {
	return typeof e != "string" || !e.trim() ? null : Et(e) ?? B(e, null) ?? u(e, null);
}
function Ui(e) {
	let t = Vi.dnd5e?.documents?.Trait, n = typeof t?.keyLabel == "function" ? t.keyLabel(e) : null;
	return n && n !== e ? n : Vi.CONFIG?.DND5E?.abilities?.[e]?.label ?? e;
}
var Wi = (e) => String(e ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim(), Gi = (e) => e == null ? null : typeof e == "number" ? e : String(e).replace(/&frac18;/g, "⅛").replace(/&frac14;/g, "¼").replace(/&frac12;/g, "½").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>/g, "").trim(), Ki = (e) => e === "avg" ? "average" : e === "max" ? "max" : e === "min" ? "min" : typeof e == "number" ? "roll" : e == null ? "none" : "custom";
async function qi(e, t) {
	let n = e.constructor?.typeName ?? e.type, r = Wi(typeof e.summaryForLevel == "function" ? await e.summaryForLevel(t) : ""), i = r ? l(r, p(r)) : null, a = typeof e.configuredForLevel == "function" ? e.configuredForLevel(t) ? "complete" : "unconfigured" : "complete", o = null;
	if (n === "HitPoints" && typeof e.valueForLevel == "function") {
		let n = e.valueForLevel(t);
		n != null && (o = {
			value: Number(n),
			mode: Ki(e.value?.[t])
		});
	}
	let s = [];
	if (n === "ScaleValue" && typeof e.valueForLevel == "function") {
		let n = Gi(e.valueForLevel(t)?.display);
		if (n != null) {
			let r = Gi(e.valueForLevel(t - 1)?.display);
			s = [{
				label: Ur(e),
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
async function Ji(e, t) {
	let n = Number(e.system?.details?.level ?? 1), r = o(e, !0), i = (t ? r.filter(t) : r).map((e) => ({
		r: e,
		parts: f(e.adv, e.level)
	})), s = await On(i.flatMap((e) => e.parts.keys)), c = (e) => {
		let t = Ui(e), n = s[e] ?? [];
		return n.length ? {
			key: e,
			label: a(t, n, !0),
			...n.length === 1 ? { author: n[0] } : {}
		} : {
			key: e,
			label: Hi(t)
		};
	};
	return Promise.all(i.map(async ({ r: t, parts: { items: r, keys: i, amounts: a } }) => {
		let o = t.level === 0 || t.level <= n;
		return {
			itemId: t.item.id,
			itemType: String(t.item.type ?? ""),
			ref: t.key,
			level: t.level,
			advancement: t.adv.id,
			type: t.type,
			title: Ur(t.adv),
			gained: o,
			...await qi(t.adv, t.level),
			items: r.filter((t) => e.items.has(t.id)),
			keys: [...i.map(c), ...a.map((e) => ({
				key: e.key,
				label: Hi(Ui(e.key)),
				value: e.value
			}))]
		};
	}));
}
// src/rules/kernel/frame/origin-view.ts
var Yi = (e) => String(e?.flags?.plutonium?.source ?? e?.system?.source?.book ?? ""), Xi = (e) => (e?.availableLevels ?? []).map((e) => ({
	delta: Number(e.value ?? 0),
	disabled: !!e.disabled
})), Zi = (e) => {
	let t = e?.system?.multiclassing?.requirements;
	return t && typeof t == "object" ? Object.entries(t).filter(([, e]) => typeof e == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	})) : null;
}, Qi = (e) => {
	let t = e?.system?.hd;
	return t ? {
		spent: Number(t.spent ?? 0),
		max: Number(e?.system?.levels ?? 0),
		denomination: String(t.denomination ?? "")
	} : null;
}, $i = (e) => {
	let t = e?.system?.spellcasting;
	return t?.ability ? {
		ability: String(t.ability),
		dc: Number(t.save ?? t.dc ?? 0)
	} : null;
};
function ea(e, t, n, r) {
	let i = t ?? {}, a = [...e.items].filter((e) => e.type === "class"), o = [...e.items].filter((e) => e.type === "subclass"), s = (e) => a.find((t) => t.system?.identifier === e.system?.classIdentifier) ?? null, c = (e) => [
		...n?.classes ?? [],
		...n?.subclasses ?? [],
		...n?.races ?? [],
		...n?.backgrounds ?? []
	].find((t) => t.id === e)?.ref, l = [];
	for (let t of [...a, ...o]) {
		let n = t.type === "subclass", a = n ? s(t) : null, o = n ? i[a?.id] : i[t.id], u = V(t, r), d = {
			key: `${n ? "sub" : "class"}:${t.id}`,
			kind: n ? "subclass" : "class",
			itemId: String(t.id),
			parentId: a ? String(a.id) : null,
			name: u.name,
			source: Yi(t),
			level: Number(n ? a?.system?.levels ?? 0 : t.system?.levels ?? 0),
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {},
			...n ? { spellcasting: $i(t) } : {
				original: String(e.system?.details?.originalClass ?? "") === String(t.id),
				levelsMenu: Xi(i[t.id]),
				subclassTitle: o?.subclassTitle ? ta(o.subclassTitle) : null,
				subclassLevel: o?.subclassLevel !== void 0 && o?.subclassLevel !== null ? Number(o.subclassLevel) : null,
				needsSubclass: !!o?.needsSubclass,
				spellcasting: $i(t),
				hitDice: Qi(t),
				multiclass: Zi(t)
			}
		};
		l.push(d);
	}
	for (let t of [...e.items].filter((e) => e.type === "race" || e.type === "background")) {
		let e = V(t, r);
		l.push({
			key: String(t.type),
			kind: t.type,
			itemId: String(t.id),
			parentId: null,
			name: e.name,
			source: Yi(t),
			level: 0,
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {}
		});
	}
	return l;
}
function ta(e) {
	return e && typeof e == "object" && "$t" in e ? e : l(String(e ?? ""));
}
function na(e, t, n) {
	let r = {};
	for (let i of t) {
		if (!i.gained || i.level < 0 || !i.items.length && !i.keys.length && !i.hp) continue;
		let t = i.items.flatMap((t) => {
			let r = e.items?.get?.(t.id);
			if (!r) return [];
			let i = V(r, n);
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
var ra = {
	weapon: "equipment",
	equipment: "equipment",
	tool: "equipment",
	consumable: "equipment",
	container: "equipment",
	loot: "equipment",
	feat: "features",
	spell: "spells"
}, ia = {
	skills: "proficiencies",
	languages: "proficiencies"
}, aa = /* @__PURE__ */ new Set(["ItemGrant", "ItemChoice"]), oa = (e) => e === "race" || e === "background", sa = Dt(["DND5E.ADVANCEMENT.Size.Title"], "体型"), ca = Dt(["DND5E.HitPoints"], "生命值"), la = Dt(["DND5E.CreatureType"], "生物类型"), ua = [{
	data: "movement",
	values: "speeds",
	names: "movementTypes",
	units: "movementUnits",
	title: Dt(["DND5E.Speed"], "速度")
}, {
	data: "senses",
	values: "ranges",
	names: "senses",
	units: "movementUnits",
	title: Dt(["DND5E.Senses"], "感官")
}];
function da(e) {
	let t = ra[e.type] ?? "other";
	if (t === "features" && e.system?.type?.value === "race" && e.flags?.plutonium?.page === "raceFeature") {
		let t = e.system.activities;
		if (!(t?.size ?? Object.keys(t ?? {}).length) && !e.effects?.size && !Object.keys(e.advancement?.byId ?? {}).length) return null;
	}
	return t;
}
function fa(e, t, n) {
	typeof e == "string" ? n(e, t) : Array.isArray(e) ? e.forEach((e, r) => fa(e, {
		...t,
		path: [...t.path, r]
	}, n)) : e && typeof e == "object" && "entries" in e && fa(e.entries, {
		...t,
		path: [...t.path, "entries"]
	}, n);
}
var pa = globalThis;
function ma(e, t, n) {
	let r = e.system?.description?.value;
	if (typeof r != "string" || !r.trim()) return;
	let i = document.createElement("template");
	i.innerHTML = r;
	let a = i.content;
	a.querySelectorAll("script, style, .ve-rd__h").forEach((e) => e.remove());
	let o = (e) => String(pa.Renderer?.stripTags(e) ?? e).replace(/\s+/g, " ").trim(), s = a.querySelectorAll(".ve-rd__b p, .ve-rd__b li"), c = (s.length ? [...s] : [...a.querySelectorAll("p, li")]).map((e) => o(e.textContent ?? "")).filter(Boolean), u = c.filter((e) => e.length >= 44), d = u.length ? u : c, f = d[0] ?? o(a.textContent ?? "");
	if (!f) return;
	let m = e.flags?.plutonium, h = pa.UrlUtil?.URL_TO_HASH_BUILDER?.[m?.propDroppable], g = t.$t === "entry" && t.at ? [{
		entry: t.at.entry,
		path: t.at.path.slice(0, -1)
	}] : n.flatMap((e, t) => h && e?.name && (!e.__prop || e.__prop === m.propDroppable) && h(e) === m.hash ? [{
		entry: t,
		path: []
	}] : []), _ = new Map(d.map((e) => [e, []]));
	for (let e of g) fa(e.path.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, n[e.entry]), e, (e, t) => {
		_.get(o(e))?.push(t);
	});
	for (let [e, t] of _) if (t.length === 1) return l(e, p(e), t[0]);
	return l(f, p(f));
}
function ha(e, t, n) {
	let i = {}, a = (e, t) => {
		let n = i[e] ??= [];
		n.some((e) => e.id === t.id) || (t.group === "other" && (t.title ??= r("成长项目")), n.push(t));
	};
	for (let i of t) {
		if (!i.gained || !oa(i.itemType)) continue;
		let { ref: t, advancement: o, level: s, type: c, itemId: l } = i, u = `${o}:${s}`, d = (e) => ({
			ref: t,
			advancement: o,
			level: s,
			...e ? { part: e } : {}
		});
		if (aa.has(c)) for (let { id: t, part: o } of i.items) {
			let u = e.items.get(t);
			if (!u) continue;
			let f = da(u);
			if (!f) continue;
			let p = V(u, n);
			a(l, {
				id: `item:${t}`,
				group: f,
				type: c,
				level: s,
				label: p.name,
				...f === "other" ? { title: i.title ?? r("授予条目") } : {},
				...p.author ? { author: p.author } : {},
				...f === "features" ? { summary: ma(u, p.name, n) } : {},
				...f === "features" && !p.author && p.name.$t === "entry" && p.name.at ? { linkToOrigin: !0 } : {},
				...o ? { target: d(o) } : {}
			});
		}
		else {
			for (let e of i.keys) {
				let t = c === "AbilityScoreImprovement" ? "abilities" : c === "Trait" ? ia[e.key.split(":", 1)[0]] ?? "other" : "other", n = e.label ?? p(e.key);
				a(l, {
					id: `${u}:${e.key}`,
					group: t,
					type: c,
					level: s,
					...t === "other" && i.title ? { title: i.title } : {},
					label: e.value === void 0 ? n : r("{0} {1}", n, p(`${e.value > 0 ? "+" : ""}${e.value}`)),
					...e.author ? { author: e.author } : {},
					target: d(e.key)
				});
			}
			if (i.hp) a(l, {
				id: u,
				group: "other",
				type: c,
				level: s,
				title: i.title ?? ca,
				label: p(`${i.hp.value > 0 ? "+" : ""}${i.hp.value}`)
			});
			else if (i.scale.length) for (let [e, t] of i.scale.entries()) a(l, {
				id: `${u}:${e}`,
				group: "other",
				type: c,
				level: s,
				title: t.label ?? i.title ?? void 0,
				label: p(String(t.to))
			});
			else !i.keys.length && i.complete !== "unconfigured" && i.summary && a(l, {
				id: u,
				group: "other",
				type: c,
				level: s,
				label: i.summary,
				title: c === "Size" ? sa : i.title ?? void 0,
				...c === "Size" ? { target: d() } : {}
			});
		}
	}
	for (let t of e.items) {
		if (t.type !== "race") continue;
		let n = s(t), i = pa.CONFIG.DND5E, o = t.system?.type?.value;
		o && a(t.id, {
			id: "creatureType",
			group: "other",
			type: "CreatureType",
			level: 0,
			title: la,
			label: ni("creatureTypes", i.creatureTypes)[o] ?? p(o)
		});
		for (let o of ua) {
			let s = t.system?.[o.data], c = ni(o.names, i[o.names]), l = s?.units || e.system.attributes?.[o.data]?.units || "", u = ni(o.units, i[o.units])[l] ?? p(l);
			for (let e of Object.keys(i[o.names])) {
				let i = s?.[o.values]?.[e];
				if (typeof i != "number" && typeof i != "string" || !String(i).trim() || Number(i) <= 0) continue;
				let l = `system.${o.data}.${o.values}.${e}`, d = o.data === "movement" && e === "walk" ? Dt(["DND5E.MOVEMENT.Type.Walk"], "步行") : c[e] ?? p(e);
				a(t.id, {
					id: l,
					group: "other",
					type: o.data,
					level: 0,
					title: o.title,
					label: r("{0} {1} {2}", d, p(String(i)), u),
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
async function ga(e, t, n, r = [], i) {
	let a = ha(e, t, n), o = new Set([...e.items].filter((e) => oa(e.type)).map(s)), l = r.filter((e) => o.has(e.ref) && (e.advancement || e.part));
	if (i && l.length) {
		let t = new e.constructor(structuredClone(i)), r = await Ji(t, (e) => oa(e.item.type));
		for (let [e, i] of Object.entries(ha(t, r, n))) {
			let t = new Map((a[e] ?? []).map((e) => [e.id, e]));
			a[e] = [...i.flatMap((e) => {
				let n = t.get(e.id);
				t.delete(e.id);
				let r = e.target;
				return r && l.some((e) => c(e, r)) ? [e] : n ? [n] : [];
			}), ...t.values()];
		}
	}
	for (let e of Object.values(a)) for (let t of e) {
		let e = t.target;
		e && l.some((t) => c(t, e)) && (t.takenDown = !0);
	}
	return a;
}
// src/rules/kernel/frame/commands-sheet.ts
var U = globalThis, _a = { configure: !1 }, va = { create: !1 }, ya = () => [
	0,
	...Array.from({ length: 7 }, (e, t) => (t + 1) / 8).filter((e) => U.dnd5e.utils.formatCR(e, { narrow: !1 }).includes("/")),
	...Object.keys(U.CONFIG.DND5E.CR_EXP_LEVELS).map(Number).filter((e) => e > 0)
], ba = [
	/^_id$/,
	/^_stats(\.|$)/,
	/^type$/,
	/^items(\.|$)/,
	/^effects(\.|$)/,
	/^flags\.plutonium(\.|$)/,
	/^system\.advancement(\.|$)/
];
function xa(e, t) {
	return !t || ba.some((e) => e.test(t)) ? !1 : t.startsWith("flags.") ? t.split(".").length >= 3 : t.startsWith("system.") ? !!e.system?.schema?.getField?.(t.slice(7)) : !!e.schema?.getField?.(t);
}
function Sa(e, t, n, r) {
	if (!xa(e, t)) throw Error(`不能改这个字段：${t}`);
	if (!r) return { [t]: n };
	let i = t.lastIndexOf(".");
	return { [`${t.slice(0, i)}.-=${t.slice(i + 1)}`]: null };
}
var Ca = (e, t) => t ? e.items.get(t, { strict: !0 }) : e, wa = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => e === "document" || e === "anchor" || e === "fields" || e === "field" || e === "parent" ? void 0 : t));
function Ta(e) {
	let t = /* @__PURE__ */ new Set([Object.prototype, U.foundry.abstract.DataModel.prototype]), n = [];
	for (let r = Object.getPrototypeOf(e); r && !t.has(r); r = Object.getPrototypeOf(r)) for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) t.get && !n.some(([t]) => t === e) && n.push([e, t.get]);
	return n;
}
function W(e, t = 0, n = /* @__PURE__ */ new WeakSet()) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (t > 12 || n.has(e) || e instanceof U.foundry.abstract.Document) return;
	if (n.add(e), e instanceof Set) return [...e].map((e) => W(e, t + 1, n));
	if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, r]) => [e, W(r, t + 1, n)]));
	if (Array.isArray(e)) return e.map((e) => W(e, t + 1, n));
	let r = {};
	for (let i of Object.keys(e)) {
		if (i === "parent" || i.startsWith("_")) continue;
		let a = W(e[i], t + 1, n);
		a !== void 0 && (r[i] = a);
	}
	for (let [i, a] of Ta(e)) {
		if (i in r || i === "parent" || i.startsWith("_")) continue;
		let o;
		try {
			o = a.call(e);
		} catch {
			o = void 0;
		}
		let s = W(o, t + 1, n);
		s !== void 0 && (r[i] = s);
	}
	return r;
}
async function Ea(e, t, n) {
	if (!e) return null;
	let r = new e({ document: t }), i = await r._prepareContext({ parts: [] }), a = await r._preparePartContext(Object.keys(e.PARTS ?? {})[0] ?? "config", i, {});
	return Object.fromEntries(n.filter((e) => e in a).map((e) => [e, wa(a[e])]));
}
var Da = {
	ability: (e, t) => e.rollAbilityCheck({ ability: t }, _a, va),
	tool: (e, t) => e.rollToolCheck({ tool: t }, _a, va),
	death: (e) => e.rollDeathSave({}, _a, va),
	hitDie: (e, t) => e.rollHitDie(t ? { denomination: t } : {}, _a, va),
	initiative: async (e) => {
		let t = e.getInitiativeRoll();
		return t ? (await t.evaluate({ allowInteractive: !1 }), [t]) : null;
	}
};
function Oa(e, t, n) {
	return {
		sheet: (n, r = [], i, a) => e([], async () => {
			let e = t(n);
			if (i?.kind === "levels") {
				let t = await Ji(e);
				return {
					levels: t,
					originGrowth: na(e, t, r),
					originGrants: await ga(e, t, r, a?.off, a?.base)
				};
			}
			if (i?.kind === "parts") return { parts: (await Fi(e, r, i.parts, !1)).parts };
			let o = U.dnd5e?.applications?.actor ?? {}, s = h(), c = {
				id: e.id,
				name: e.name,
				img: e.img,
				type: e.type,
				maxLevel: U.CONFIG.DND5E.maxLevel,
				...e.system.isNPC ? { challengeRatings: ya() } : {},
				flags: wa(e.flags ?? {}),
				system: W(e.system),
				statuses: [...e.statuses ?? []],
				items: [...e.items].map((e) => ({
					...Ae(e),
					img: e.img,
					sort: e.sort,
					flags: wa(e.flags ?? {}),
					system: W(e.system),
					labels: wa(e.labels ?? {})
				})),
				effects: [...e.allApplicableEffects()].map((e) => ({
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
					duration: wa(e.duration),
					durationSource: wa(e._source?.duration ?? null),
					changes: wa(e.system?.changes ?? e.changes ?? [])
				}))
			};
			s.lap("data");
			let u = {
				items: [...e.items].map((e) => ({
					id: e.id,
					...V(e, r)
				})),
				effects: [...e.allApplicableEffects()].map((e) => ({
					id: e.id,
					name: B(String(e.name ?? ""), null) ?? l(e.name)
				}))
			};
			s.lap("names");
			let d = await Fi(e, r, i?.parts);
			s.lap("view");
			let f = Bi(e, r);
			s.lap("traits");
			let p = i ? void 0 : await Ji(e);
			s.lap("levels");
			let m = d.base, g = i?.kind === "page" ? ea(e, m?.itemContext, m?.itemCategories, r) : void 0;
			s.lap("origins");
			let _ = {
				hp: await Ea(o.HitPointsConfig, e, [
					"classes",
					"ability",
					"effects",
					"levels"
				]),
				ac: await Ea(o.ArmorClassConfig, e, ["calculations", "formulaLabel"])
			};
			return s.lap("breakdown"), {
				...c,
				shown: u,
				view: d,
				traits: f,
				levels: p,
				origins: g,
				breakdown: _,
				ms: s.done()
			};
		}),
		roster: (t) => e([], async () => {
			let e = ni("actorSizes", U.CONFIG.DND5E.actorSizes), n = ni("creatureTypes", U.CONFIG.DND5E.creatureTypes);
			return [...U.game.actors].filter((e) => !t || t.includes(e.id)).map((t) => {
				let r = [...t.allApplicableEffects()].filter((e) => e.active), i = (e) => B(String(e.name ?? ""), null) ?? l(e.name), a = [e[t.system?.traits?.size], n[t.system?.details?.type?.value]].filter(Boolean);
				return {
					id: t.id,
					name: t.name,
					img: t.img,
					type: t.type,
					system: W(t.system),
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
					conditions: r.filter((e) => e.statuses?.size).map(i),
					effects: r.filter((e) => !e.statuses?.size && e.isTemporary).map(i),
					kind: a
				};
			});
		}),
		difficulty: (t, n) => e([], async () => {
			let e = U.CONFIG.Actor.documentClass, r = (e) => e.map((e) => U.game.actors.get(e)).filter(Boolean), i = new e({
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
			}), o = i.system.level, s = i.system.creatures.length, [c, l, u] = (U.CONFIG.DND5E.ENCOUNTER_DIFFICULTY[o] ?? []).map((e) => e * s), d = await a.system.getDifficulty(i);
			return {
				rating: d,
				label: d ? Et(`DND5E.ENCOUNTER.Difficulty.${d}`) : null,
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
			for (let t of r) if (t.kind === "set") await e.update(Sa(e, t.path, t.value, t.remove));
			else if (t.kind === "item") {
				let n = e.items.get(t.itemId, { strict: !0 });
				await n.update(Sa(n, t.path, t.value, t.remove));
			} else if (t.kind === "itemDelete") await e.deleteEmbeddedDocuments("Item", [t.itemId]);
			else if (t.kind === "effect") {
				let n = Ca(e, t.itemId).effects.get(t.effectId, { strict: !0 });
				await n.update(Sa(n, t.path, t.value, t.remove));
			} else if (t.kind === "effectCreate") await Ca(e, t.itemId).createEmbeddedDocuments("ActiveEffect", [t.data]);
			else if (t.kind === "effectDelete") await Ca(e, t.itemId).deleteEmbeddedDocuments("ActiveEffect", [t.effectId]);
			else if (t.kind === "status") await e.toggleStatusEffect(t.statusId, t.levels === void 0 ? { active: t.active ?? !0 } : { levels: t.levels });
			else throw Error(`不认识的改动：${t.kind}`);
			return { edits: r.length };
		}, [n]),
		previewChallenge: (n, r) => e([], async () => {
			let e = t(n);
			if (!e.system.isNPC || r !== null && !ya().includes(r)) throw Error("挑战等级不在可选范围内");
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
			return await U.dnd5e.applications.Award.awardXP(r, [e]), { value: e.system.details.xp.value };
		}, [n]),
		check: (r, i, a, o = []) => e(o, async () => {
			let e = Da[i];
			if (!e) throw Error(`没有这种检定：${i}`);
			return (await e(t(r), a))?.map(n) ?? null;
		}, [r]),
		glossary: () => e([], async () => {
			if (!$r()) throw Error("开机时没有记下登记表原值（registry-keys.ts）");
			return {
				tables: Object.fromEntries(Object.entries(U.CONFIG.DND5E ?? {}).map(([e, t]) => [e, ni(e, t)]).filter(([, e]) => Object.keys(e).length)),
				statuses: (U.CONFIG.statusEffects ?? []).flatMap((e) => typeof e?.name == "string" ? [{
					id: e.id,
					name: B(e.name, ii(e.id)) ?? u(e.name, null),
					img: e.img ?? null
				}] : [])
			};
		}),
		fieldLabels: (t) => e([], async () => t.map(({ actorId: e, path: t }) => {
			let n = U.game.actors.get(e), r = /^state\.(?:actor|items\.(.+?))\.((?:system|name|img|flags)(?:\..*)?)$/.exec(t);
			if (!n || !r) return null;
			let i = r[1] ? d([...n.items], r[1]) : n;
			if (!i) return null;
			let a = r[2].split(".");
			for (let e = a.length; e > 0; e--) {
				let t = a.slice(0, e).join("."), n = (t.startsWith("system.") ? i.system?.schema?.getField(t.slice(7)) : i.schema?.getField(t))?.label;
				if (typeof n == "string" && n) return {
					field: Et(n) ?? B(n, null) ?? u(n, null),
					...r[1] ? { item: V(i, []).name } : {}
				};
			}
			return null;
		})),
		deleteActors: (t) => e([], async () => {
			let e = t.filter((e) => U.game.actors.get(e));
			return e.length && await U.CONFIG.Actor.documentClass.deleteDocuments(e), { deleted: e };
		})
	};
}
// src/rules/kernel/frame/commands-preview.ts
function ka(e, t) {
	return {
		levelPreview: (n, r, i, a = []) => e([], async () => {
			let e = t(n), o = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: V(e, a).name
			})), s = Number(e.system.attributes?.hp?.max ?? 0), c = Number(e.system.details?.level ?? 0), l = e.items.get(r), u = String(l?.system?.identifier ?? ""), d = Number(l?.system?.levels ?? 0) + i;
			if (!(await gr(ur().forLevelChange(e, r, i, { automaticApplication: !0 }), void 0)).finished) return {
				kernelStatus: "pending",
				reason: "advancement-manager-not-complete"
			};
			i < 0 && u && await F(e, u, d);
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
			let o = V(a, i).name, s = a.type, c = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: V(e, i).name,
				system: e.system
			})), l = Number(e.system.attributes?.hp?.max ?? 0), u = Number(e.system.details?.level ?? 0), d = String(a.system?.identifier ?? ""), f = String(a.system?.classIdentifier ?? ""), p = s === "class" && d ? await F(e, d, 0, !0) : s === "subclass" && f ? await F(e, f, 0, !0, Infinity, String(a.system?.identifier ?? "")) : [], m = await wr(e, r);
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
// src/rules/kernel/frame/commands-fields.ts
var G = globalThis;
function K(e) {
	return typeof e != "string" || !e.trim() ? null : Et(e) || (B(e, null) ?? u(e, null));
}
var Aa = [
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
		options: () => [0, 1].map((e) => [e, G.CONFIG.DND5E.proficiencyLevels[e]])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.value$/,
		options: () => Object.entries(G.CONFIG.DND5E.proficiencyLevels).map(([e, t]) => [Number(e), t])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.ability$|^system\.attributes\.spellcasting$/,
		options: () => Object.entries(G.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(init|concentration)\.ability$/,
		options: () => [["", "DND5E.Default"], ...Object.entries(G.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])]
	},
	{
		path: /^system\.attributes\.ac\.calcs?$/,
		options: () => Object.entries(G.CONFIG.DND5E.armorClasses).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(movement|senses)\.units$/,
		options: () => Object.entries(G.CONFIG.DND5E.movementUnits).map(([e, t]) => [e, t.label])
	}
], ja = (e) => Aa.find((t) => t.path.test(e))?.options().map(([e, t]) => ({
	value: String(e),
	label: (typeof t == "string" ? K(t) : null) ?? p(String(e))
}));
function Ma(e) {
	let t = e?.choices;
	if (typeof t == "function" && (t = t()), t) return (Array.isArray(t) ? t.map((e) => [String(e), e]) : Object.entries(t)).map(([e, t]) => ({
		value: e,
		label: K(typeof t == "string" ? t : t?.label ?? t?.name ?? e) ?? p(e)
	}));
}
function Na(e) {
	let t = G.foundry.data.fields, n = G.dnd5e?.dataModels?.fields ?? {};
	if (e instanceof t.BooleanField) return "boolean";
	if (e instanceof t.NumberField) return "number";
	if (e instanceof t.HTMLField) return "html";
	if (e instanceof t.SetField || e instanceof t.ArrayField) {
		let n = e.element;
		return n instanceof t.StringField ? Ma(n) ? "multi" : "tags" : null;
	}
	return n.FormulaField && e instanceof n.FormulaField ? "formula" : e instanceof t.StringField ? Ma(e) ? "select" : "text" : null;
}
function Pa(e, t, n, r, i) {
	let a = G.foundry.data.fields, o = {
		path: t,
		label: K(e.label),
		hint: K(e.hint)
	};
	if (e instanceof a.SchemaField && !(e instanceof a.EmbeddedDataField && !e.fields)) {
		if (r > 4) return null;
		let a = Object.entries(e.fields ?? {}).map(([e, a]) => Pa(a, `${t}.${e}`, n?.[e], r + 1, i)).filter((e) => !!e);
		return a.length ? {
			...o,
			children: a
		} : null;
	}
	if (e.model instanceof a.DataField && e instanceof a.ObjectField && n && typeof n == "object") {
		if (r > 4) return null;
		let a = Object.keys(n).map((a) => Pa(e.model, `${t}.${a}`, n[a], r + 1, i)).filter((e) => !!e);
		return a.length ? {
			...o,
			children: a
		} : null;
	}
	let s = ja(t), c = s && e instanceof a.SetField ? "multi" : s && (e instanceof a.StringField || e instanceof a.NumberField) ? "select" : Na(e);
	if (!c) return null;
	let l = e.options?.persisted === !1, u = l ? Fa(i, t) : n, d = {
		...o,
		kind: c,
		value: u instanceof Set ? [...u] : u ?? null,
		...l ? { derived: !0 } : {}
	};
	return s ? (d.choices = s, e instanceof a.NumberField && (d.numeric = !0)) : c === "select" && (d.choices = Ma(e)), c === "multi" && (d.choices = Ma(e.element)), c === "number" && Object.assign(d, {
		min: e.min,
		max: e.max,
		step: e.step,
		integer: !!e.integer,
		nullable: !!e.nullable
	}), d;
}
var Fa = (e, t) => t.split(".").reduce((e, t) => e?.[t], e);
function Ia(e, t) {
	let n = t.split(".");
	for (let t = n.length; t > 0; t--) {
		let r = n.slice(0, t).join("."), i = (r.startsWith("system.") ? e.system?.schema?.getField(r.slice(7)) : e.schema?.getField(r))?.label;
		if (typeof i == "string" && i) return i;
	}
	return null;
}
function La(e, t) {
	let n = G.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}, r = (e) => typeof e.type == "string" ? e.type : (Object.entries(G.CONST.ACTIVE_EFFECT_MODES ?? {}).find(([, t]) => t === e.mode)?.[0] ?? "").toLowerCase(), i = (e) => K(String(n[e]?.label ?? e));
	return [...e.allApplicableEffects?.() ?? []].flatMap((n) => [...n.system?.changes ?? n.changes ?? []].map((e, t) => ({
		c: e,
		changeIndex: t
	})).filter(({ c: e }) => e.key === t || e.key.startsWith(`${t}.`) || t.startsWith(`${e.key}.`)).map(({ c: t, changeIndex: a }) => {
		let o = n.parent && n.parent !== e ? V(n.parent, []).name : null, s = r(t);
		return {
			effect: n.id,
			itemId: n.parent && n.parent !== e ? n.parent.id : null,
			name: K(n.name),
			origin: o,
			active: !n.disabled && !n.isSuppressed,
			disabled: !!n.disabled,
			manual: !!n.flags?.["tavern-trpg"]?.manual,
			key: t.key,
			keyLabel: K(Ia(e, t.key)),
			mode: s ? i(s) : null,
			modeCode: s,
			value: t.value,
			changeIndex: a
		};
	}));
}
function Ra(e, t) {
	return {
		fieldInfo: (n, r) => e([], async () => {
			let e = t(n), i = r.itemId ? e.items.get(r.itemId) : e;
			if (!i) throw Error(`没有这件物品：${r.itemId}`);
			let { path: a } = r, o = a === "system" ? i.system?.schema : a.startsWith("system.") ? i.system?.schema?.getField(a.slice(7)) : i.schema?.getField(a);
			if (!o) throw Error(`官方没有这个字段：${a}`);
			let s = Pa(o, a, Fa(i._source, a), 0, i), c = r.itemId ? [] : La(e, a), l = G.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {};
			return {
				tree: s,
				effects: c,
				attribution: null,
				derived: null,
				modes: Object.entries(l).map(([e, t]) => ({
					value: e,
					label: K(String(t.label ?? e)) ?? p(e)
				})),
				durationUnits: [...G.CONST.ACTIVE_EFFECT_DURATION_UNITS ?? []].map((e) => ({
					value: e,
					label: K(`EFFECT.DURATION.UNITS.${e}`) ?? p(e)
				}))
			};
		}),
		specialTraits: (n) => e([], async () => {
			let e = t(n)._source?.flags?.dnd5e ?? {}, r = /* @__PURE__ */ new Map();
			for (let [t, n] of Object.entries(G.CONFIG.DND5E.characterFlags ?? {})) {
				let i = G.foundry.utils.getProperty(e, t);
				if (n.deprecated && !i) continue;
				let a = n.type === Boolean ? "boolean" : n.type === Number ? "number" : "string", o = n.choices ? Object.entries(n.choices).map(([e, t]) => ({
					value: e,
					label: K(String(typeof t == "string" ? t : t?.label ?? e))
				})) : null, s = String(n.section ?? "");
				r.has(s) || r.set(s, {
					label: K(s),
					fields: []
				}), r.get(s).fields.push({
					key: t,
					path: `flags.dnd5e.${t}`,
					name: K(String(n.name ?? t)),
					hint: K(String(n.hint ?? "")),
					type: a,
					choices: o,
					value: i ?? null
				});
			}
			return { sections: [...r.values()] };
		}),
		traitChoices: (t) => e([], async () => {
			let e = G.dnd5e.documents.Trait, n = [
				"weapon",
				"armor",
				"tool"
			].includes(t) ? await Re() : /* @__PURE__ */ new Map(), r = (e) => e.split(":").pop() ?? e, i = [], o = (e, t) => {
				for (let [s, c] of Object.entries(e ?? {})) {
					if (c?.wildcard) continue;
					let e = String(c.label ?? s), l = n.get(r(s));
					i.push({
						key: s,
						label: l && /[A-Za-z]/.test(e) ? a(e, l, !0) : K(e),
						depth: t,
						selectable: c.selectable !== !1
					}), c.children && o(c.children, t + 1);
				}
			};
			o(await e.choices(t), 0);
			let s = [
				"dr",
				"di",
				"dv",
				"dm"
			].includes(t) ? Object.entries(G.CONFIG.DND5E.itemProperties ?? {}).filter(([, e]) => e.isPhysical).map(([e, t]) => ({
				key: e,
				label: K(String(t.label ?? e))
			})) : [], c = t === "languages" ? Object.entries(G.CONFIG.DND5E.communicationTypes ?? {}).map(([e, t]) => ({
				key: e,
				label: K(String(t.label ?? e))
			})) : [];
			return {
				trait: t,
				path: e.actorKeyPath(t),
				label: K(e.traitLabel(t)),
				rows: i,
				bypasses: s,
				communication: c
			};
		})
	};
}
// src/rules/kernel/frame/attribute-panel.ts
var za = globalThis, Ba = [
	"race",
	"background",
	"class",
	"growth",
	"feat",
	"item",
	"other",
	"manual",
	"override"
], Va = /* @__PURE__ */ new Set([
	"equipment",
	"weapon",
	"loot",
	"consumable",
	"container",
	"tool"
]), Ha = (e) => Object.keys(e.system?.abilities ?? {}), Ua = (e) => {
	let t = za.CONFIG?.DND5E?.abilities?.[e]?.label;
	return p(t ? String(t) : e);
}, Wa = (e) => e ? e.type === "race" ? "race" : e.type === "background" ? "background" : e.type === "class" || e.type === "subclass" ? "class" : e.type === "feat" ? "feat" : Va.has(e.type) ? "item" : "other" : "other", Ga = (e, t) => t === "AbilityScoreImprovement" && (e?.type === "class" || e?.type === "subclass") ? "growth" : Wa(e), Ka = (e) => {
	let t = e?.flags?.plutonium?.prop;
	return t === "classFeature" || t === "subclassFeature" ? "class" : Wa(e);
}, qa = (e, t) => !!e && !!t && e.ref === t.ref && (e.advancement ?? "") === (t.advancement ?? "") && (e.level ?? -1) === (t.level ?? -1) && (e.part ?? "") === (t.part ?? "") && (e.effect ?? "") === (t.effect ?? "") && (e.change ?? -1) === (t.change ?? -1), Ja = (e, t) => !!t && e.some((e) => qa(e, t)), Ya = () => Ba.reduce((e, t) => (e[t] = [], e), {}), q = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, Xa = (e, t) => o(e).filter((e) => e.type === "AbilityScoreImprovement").flatMap((e) => f(e.adv, e.level).amounts).filter((e) => e.key === t).reduce((e, t) => e + q(t.value), 0);
function Za(e, t, n = []) {
	let r = Ha(e), i = Object.fromEntries(r.map((e) => [e, Ya()])), a = [], c = (e) => e ? V(e, t).name : null, l = (e, t) => {
		let n = i[e];
		n?.[t.column] && n[t.column].push(t);
	};
	for (let t of o(e)) {
		if (t.type !== "AbilityScoreImprovement") continue;
		let r = t.item, i = Ga(r, t.type);
		for (let a of f(t.adv, t.level).amounts) {
			let o = String(a.key);
			if (!Ha(e).includes(o)) continue;
			let u = s(r) ? {
				ref: s(r),
				advancement: t.adv.id,
				level: t.level,
				part: o
			} : null;
			l(o, {
				id: `adv:${r.id}:${t.adv.id}:${t.level}:${o}`,
				key: o,
				column: i,
				sourceName: c(r),
				effectName: p(String(t.adv.title ?? t.type)),
				sourceItemId: r.id,
				sourceType: String(r.type ?? ""),
				effectId: null,
				changeIndex: null,
				value: String(a.value),
				modeCode: "add",
				modeLabel: null,
				label: null,
				off: u,
				takenDown: Ja(n, u),
				manual: !1
			});
		}
	}
	for (let t of n) {
		if (!t.advancement || !t.part) continue;
		let n = [...e.items].find((e) => s(e) === t.ref);
		if (!n) continue;
		let r = n.advancement?.byId?.[t.advancement];
		if (!r) continue;
		let a = Ga(n, String(r.constructor?.typeName ?? r.type));
		i[t.part] && (i[t.part][a].some((e) => qa(e.off, t)) || l(t.part, {
			id: `off-adv:${t.ref}:${t.advancement}:${t.level ?? 0}:${t.part}`,
			key: t.part,
			column: a,
			sourceName: c(n),
			effectName: p(String(r.title ?? r.type)),
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: null,
			changeIndex: null,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: p(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		}));
	}
	for (let t of Ha(e)) for (let r of La(e, `system.abilities.${t}.value`)) {
		let i = r.itemId ? e.items.get(r.itemId) : null, a = !!r.manual, o = a ? r.modeCode === "override" ? "override" : "manual" : Ka(i), u = [...i?.effects?.get(r.effect)?.system?.changes ?? i?.effects?.get(r.effect)?.changes ?? []], d = i && s(i) ? {
			ref: s(i),
			effect: r.effect,
			...u.length > 1 ? {
				change: r.changeIndex ?? 0,
				part: t
			} : {}
		} : null;
		l(t, {
			id: `fx:${r.effect}:${r.changeIndex ?? 0}:${t}`,
			key: t,
			column: o,
			sourceName: c(i),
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
			takenDown: !!r.disabled || Ja(n, d),
			manual: a
		});
	}
	for (let t of n) {
		if (!t.effect || t.change === void 0) continue;
		let n = [...e.items].find((e) => s(e) === t.ref);
		n && !Object.values(i).some((e) => e[Ka(n)].some((e) => e.effectId === t.effect && e.changeIndex === t.change)) && t.part && l(t.part, {
			id: `off-fx:${t.ref}:${t.effect}:${t.change}`,
			key: t.part,
			column: Ka(n),
			sourceName: c(n),
			effectName: null,
			sourceItemId: n.id,
			sourceType: String(n.type ?? ""),
			effectId: t.effect,
			changeIndex: t.change,
			value: "",
			modeCode: "add",
			modeLabel: null,
			label: p(t.label ?? "已取下"),
			off: t,
			takenDown: !0,
			manual: !1
		});
	}
	return {
		abilities: Ha(e).map((t) => {
			let n = q(e._source?.system?.abilities?.[t]?.value), r = Xa(e, t), a = e.system.abilities[t];
			return {
				key: t,
				label: Ua(t),
				original: n - r,
				storedBase: n,
				advancementTotal: r,
				final: q(a?.value),
				mod: q(a?.mod),
				save: q(a?.save?.value ?? a?.save),
				saveProf: q(a?.proficient),
				cap: q(za.CONFIG?.DND5E?.maxAbilityScore ?? a?.max ?? 20),
				columns: i[t]
			};
		}),
		columns: Ba,
		warnings: a
	};
}
function Qa(e, t) {
	return {
		attributePanel: (n, r = [], i = []) => e([], async () => Za(t(n), r, i)),
		setAbilityOriginal: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!e.system?.abilities?.[r]) throw Error(`没有这个属性：${r}`);
			if (!Number.isInteger(i) || i < 0) throw Error("原始值要是 0 以上的整数");
			let a = Xa(e, r), o = q(za.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[r].max ?? 20), s = i + a;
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
				let r = Xa(e, t), o = q(za.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[t].max ?? 20), s = n + r;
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
var $a = globalThis;
async function eo(e, t) {
	let n = O, r = [];
	if (e instanceof n.Charactermancer_ImmResVulnSelect) return {
		slots: In(n, e) ?? [],
		cleanup: r
	};
	let i = (e._available ?? [])[t];
	return e._state.ixSet = t, e instanceof n.Charactermancer_ExpertiseSelect ? {
		slots: Fn(n, e, i, r),
		cleanup: r
	} : ((i?.all?.length || i?.choose?.some((e) => e.fromFilter)) && await e.pNotRender(), {
		slots: Pn(n, e, i ?? {}, r),
		cleanup: r
	});
}
var to = (e) => ({
	title: e.hints?.length ? j(e.hints.join(" ")) : null,
	count: e.count,
	options: e.options.map((t) => ({ label: t.text ?? i(t.label, e.options.map((e) => e.label), A(t.label)) }))
}), no = {
	async read({ comp: e, opts: t }, n) {
		let i = O.Charactermancer_ImmResVulnSelect && e instanceof O.Charactermancer_ImmResVulnSelect ? 1 : Math.max(1, (e._available ?? []).length), a = [];
		for (let t = 0; t < i; t++) {
			let { slots: n, cleanup: o } = await eo(e, t);
			try {
				a.push({
					label: i > 1 ? r("方案 {0}", p(String(t + 1))) : null,
					groups: n.map(to)
				});
			} finally {
				for (let e of o) e();
			}
		}
		return {
			kind: n,
			title: j(e.modalTitle),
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
		let { slots: n, cleanup: r } = await eo(e, t.set ?? 0);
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
}, ro = {
	read({ comp: e, opts: t }, n) {
		let r = e.constructor, i = r._PROP_METAS.map((t) => {
			let n = e._tables[t.prop];
			return {
				title: j(r._PROP_TO_FULL?.[t.prop]),
				count: t.count || 1,
				custom: !0,
				options: (n?.rows ?? []).map((e) => ({ label: l($a.Renderer.stripTags(String(e?.[1] ?? ""))) }))
			};
		});
		return {
			kind: n,
			title: j(e.modalTitle),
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
function io(e) {
	let t = String(e?.entity?.name ?? e?.name ?? ""), n = $a.UrlUtil?.PAGE_TO_PROPS?.[e?.page]?.[0];
	return n && e?.hash && e?.source ? a(t, {
		propDroppable: n,
		source: e.source,
		hash: e.hash,
		page: e.page
	}) : l(t);
}
var ao = (e) => A(It("abilities")[e] ?? e), oo = {
	read({ comp: e, opts: t }, n) {
		let { count: i, required: a } = e._getOptionsNameAndCount(), o = e._optionsSet.map((e, t) => ({
			label: io(e),
			disabled: a.includes(t)
		})), s = e._optionsSet[0]?.optionsMeta?.name;
		return {
			kind: n,
			title: r(e._level == null ? "{0}" : "{0}（{1} 级）", l(String(s ?? "")), p(String(e._level ?? ""))),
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
		return t.default || await oo.select(e, t), e.pGetFormData();
	},
	async select(e, t) {
		let { count: n, required: r } = e._getOptionsNameAndCount(), i = O.ComponentUiUtil.getMetaWrpMultipleChoice(e, "ixsChosen", {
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
}, so = {
	read({ comp: e, opts: t }, n) {
		let i = e.constructor, a = e._ability.map((t, n) => {
			let a = Object.keys(It("abilities")).filter((e) => t[e]).map((e) => r("{0} {1}", ao(e), p(`${t[e] > 0 ? "+" : ""}${t[e]}`))), o = [];
			if (t.choose?.from) o.push({
				title: r("选 {0} 项，各 +{1}", p(String(t.choose.count || 1)), p(String(t.choose.amount || 1))),
				count: t.choose.count || 1,
				options: t.choose.from.map((e) => ({ label: ao(e) }))
			});
			else if (t.choose?.weighted) {
				let e = i._getSortedWeightedFrom(t);
				for (let n of i._getSortedWeights(t)) o.push({
					title: r("+{0}", p(String(n))),
					count: 1,
					options: e.map((e) => ({ label: ao(e) }))
				});
			}
			return {
				label: a.length ? b(a, "，") : e._ability.length > 1 ? r("方案 {0}", p(String(n + 1))) : null,
				groups: o
			};
		});
		return {
			kind: n,
			title: j(e.modalTitle),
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
		if (e._state.ixSet = n, e.render(O.veE(document.createElement("div"))), r.choose?.from) {
			let n = e._lastMeta?.rowMetas ?? [];
			for (let r of t.picks?.[0] ?? []) {
				if (!n[r]) throw Error("选项不在作者给的范围里");
				e._state[n[r].propIsActive] = !0;
			}
		} else if (r.choose?.weighted) for (let [n, r] of (t.picks ?? []).entries()) for (let t of r) e._state[e._getWeightedProps(t, n).propWeightAbility] = !0;
		return e.pGetFormData();
	}
}, co = {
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
			label: ao(e),
			value: Number(n._state[e] ?? 0)
		}));
		return {
			kind: t,
			title: j("Ability Score Improvement"),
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
}, lo = (e) => a(String(e.name), {
	propDroppable: "spell",
	source: e.source,
	hash: $a.UrlUtil.URL_TO_HASH_BUILDER[$a.UrlUtil.PG_SPELLS](e)
}, !0);
function uo(e) {
	let t = [];
	return e._spellDatas.forEach((n, r) => {
		n.level === 0 && (e.isAvailableClassSpell_(n) || e.isAvailableSubclassSpell_(n) || e.isAvailableExpandedSpell_(n)) && (e.isAlwaysKnownSpell_?.(n) || e.getExistingSpellMeta_?.(n) || t.push(r));
	}), t.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
var fo = {
	read({ comp: e, opts: t }, n) {
		let r = uo(e), i = Number(e._state.maxLearnedCantrips ?? 0) - Number(e._state.cntLearnedCantrips ?? 0);
		return {
			kind: n,
			title: j(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: Math.max(0, i),
						options: r.map((t) => ({ label: lo(e._spellDatas[t]) }))
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		let n = uo(e), r = e._compsLevel[0], i = t.picks?.[0] ?? [];
		for (let e of i) {
			let t = n[e];
			if (t == null) throw Error("戏法不在作者给的候选里");
			r._state[r.constructor._getProps(t).ixLearned] = !0;
		}
		return e.cntLearnedCantrips = Number(e.cntLearnedCantrips ?? 0) + i.length, e.pGetFormData();
	}
};
// src/rules/kernel/frame/author-ask-equipment.ts
async function po(e) {
	let t = await vn(e);
	return t ? "unsupported" in t ? {
		kind: "special",
		quantity: 1,
		text: p(String(t.unsupported))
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
		text: p(JSON.stringify(e).slice(0, 80))
	};
}
var mo = {
	async read({ comp: e }, t) {
		let n = e._compCurrency.startingEquipment?.defaultData ?? [], r = [];
		for (let e of n) {
			let t = [];
			for (let [, n] of Object.entries(e)) t.push({ entries: await Promise.all(n.map(po)) });
			r.push({ choices: t });
		}
		let i = e._compGold?.isAvailable ? e._compCurrency.rollableExpressionGold ?? null : null;
		return {
			kind: t,
			title: j(e._compCurrency.rollableExpressionGold ? "Starting Equipment" : "Equipment"),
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
}, J = globalThis, ho = () => O.veE(document.createElement("div"));
function go(e) {
	return e.type === "choose" ? e.sets.length > 1 || e.sets.some((e) => e.groups.some((e) => e.count > 0 && e.options.length > 0)) : e.type !== "enum" || e.options.length > 1;
}
var _o = (e) => !!e._isChooseOptionsFeatures?.() && !!e._optionsSet?.[0]?.optionsMeta, vo = /* @__PURE__ */ new WeakSet();
async function yo(e, t = !1) {
	(!vo.has(e) || t) && (vo.add(e), await e.pRender(ho()));
}
function bo(e) {
	async function t(t) {
		let n = [];
		for (let r of t._subCompManagers ?? []) for (let t of r._subComps ?? []) {
			if (!t) continue;
			let r = t.constructor?.name ?? "?", i = await (e()[r] ?? e()["*"]).read({
				comp: t,
				opts: {}
			}, r);
			go(i.form) && n.push({
				sub: t,
				kind: r,
				part: i
			});
		}
		return n;
	}
	let n = {
		read: async ({ comp: e }, n) => {
			await yo(e);
			let r = await t(e), i = e._getSelectedLoadeds?.()?.[0] ?? e._optionsSet?.[0];
			return {
				kind: n,
				title: i ? io(i) : j(e.modalTitle),
				note: null,
				form: {
					type: "parts",
					parts: r.map((e) => e.part)
				},
				skippable: !1
			};
		},
		write: async ({ comp: n }, r) => {
			await yo(n);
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
			auto: async ({ comp: e }) => _o(e) ? Io : (await yo(e), (await t(e)).length ? Io : e.pGetFormData()),
			read: async (e, t) => _o(e.comp) ? oo.read(e, t) : {
				...await n.read(e, r),
				kind: t
			},
			write: async (e, i) => {
				let { comp: a } = e;
				return _o(a) ? i.default ? a.pGetFormData() : (await oo.select(a, i), await yo(a, !0), (await t(a)).length ? new Fo(r, {
					comp: a,
					opts: {}
				}) : a.pGetFormData()) : n.write(e, i);
			}
		},
		[r]: n
	};
}
var xo = (e) => J.DataUtil.proxy.unpackUid("spell", e, "spell");
function So(e, t) {
	let n = [], i = e._getFlatSpellsInRange(t).filter((e) => !e.isExpanded), a = /* @__PURE__ */ new Map();
	for (let e of i.filter((e) => e.type !== "all" && e.filterExpression != null && !e.chooseFromGroup)) a.set(e.filterExpression, [...a.get(e.filterExpression) ?? [], e]);
	let o = [...a].map(([t, n]) => ({
		same: n,
		ents: e._modalFilterSpells.getEntitiesMatchingFilterExpression({ filterExpression: t }).slice().sort((e, t) => String(e.name).localeCompare(String(t.name)))
	})).sort((e, t) => Math.min(...e.ents.map((e) => Number(e.level))) - Math.min(...t.ents.map((e) => Number(e.level))));
	for (let { same: e, ents: t } of o) {
		let i = [...new Set(t.map((e) => Number(e.level)))], a = i.length === 1 ? i[0] === 0 ? r("戏法") : r("{0} 环法术", p(String(i[0]))) : r("法术");
		n.push({
			group: {
				title: r("{1}任选 {0} 条", p(String(e.length)), a),
				count: e.length,
				options: t.map((e) => ({ label: lo(e) }))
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
				title: r("选 {0} 条法术", p(String(i))),
				count: i,
				options: t.map((e) => ({ label: lo(xo(e.uid)) }))
			},
			apply: (n, r) => {
				let { propBase: a } = n._getProps_chooseFrom({ groupUid: e }), o = O.ComponentUiUtil.getMetaWrpMultipleChoice(n, a, {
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
			title: j("Spellcasting Ability"),
			count: 1,
			options: c.map((e) => ({ label: ao(e) }))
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
var Co = (e, t, n) => e > 1 ? typeof n == "string" && n ? l(n) : r("方案 {0}", p(String(t + 1))) : null, wo = {
	read: ({ comp: e, opts: t }, n) => {
		let r = e._additionalSpellsFlat.map((t, n) => ({
			label: Co(e._additionalSpellsFlat.length, n, t?.meta?.name),
			groups: So(e, n).map((e) => e.group)
		}));
		return {
			kind: n,
			title: j(e.modalTitle),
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
		return e._state.ixSet = n, So(e, n).forEach((n, r) => n.apply(e, t.picks?.[r] ?? [])), e.pGetFormData();
	}
}, To = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: j(e.modalTitle),
		note: null,
		skippable: !t?.isUnskippable,
		form: {
			type: "enum",
			options: e._sizes.map((e) => {
				let t = J.Parser.sizeAbvToFull(e);
				return { label: j(t) ?? p(t) };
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
}, Eo = (e) => a(String(e.name), {
	propDroppable: "feat",
	source: e.source,
	hash: J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_FEATS](e)
}, !0);
function Do(e, t) {
	let n = e._available[t] ?? {}, i = [], a = (t, n, r, a) => {
		let o = new Set(e._modalFilterFeats.getEntitiesMatchingFilterExpression({ filterExpression: r }).map((e) => J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_FEATS](e))), s = e._featDatas.map((e, t) => o.has(e._hash) ? t : -1).filter((e) => e >= 0).sort((t, n) => String(e._featDatas[t].name).localeCompare(String(e._featDatas[n].name)));
		i.push({
			type: t,
			ixs: s,
			group: {
				title: a,
				count: n,
				options: s.map((t) => ({ label: Eo(e._featDatas[t]) }))
			}
		});
	};
	if (n.any && a("choose", n.any, "Category=", r("任选 {0} 个专长", p(String(n.any)))), n.anyFromCategory) {
		let e = n.anyFromCategory.count || 1;
		a("chooseCategory", e, `Category=${n.anyFromCategory.category.join(";")}`, r("选 {0} 个专长", p(String(e))));
	}
	return i;
}
var Oo = {
	read: ({ comp: e, opts: t }, n) => {
		let i = e._available.map((t, n) => {
			let i = (O.StatGenUtilAdditionalFeats?.getUidsStatic?.(t) ?? []).map((e) => Eo(J.DataUtil.proxy.unpackUid("feat", e, "feat")));
			return {
				label: i.length ? r("固定：{0}", b(i, "、")) : Co(e._available.length, n),
				groups: Do(e, n).map((e) => e.group)
			};
		});
		return {
			kind: n,
			title: j(e.modalTitle),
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
		return e._state.ixSet = n, Do(e, n).forEach(({ type: n, ixs: r, group: i }, a) => {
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
}, ko = "Charactermancer_Background_Features.other", Ao = "Charactermancer_Background_Features.manual", jo = (e) => {
	let t = e.constructor;
	return [
		O.UtilsEntityBackground?.isCustomBackground?.(e._background) ? null : t._MODE_DEFAULT,
		t._MODE_OTHER_BACKGROUND,
		t._MODE_MANUAL
	].filter((e) => e != null);
}, Mo = (e) => a(String(e.name), {
	propDroppable: "background",
	source: e.source,
	hash: J.UrlUtil.URL_TO_HASH_BUILDER[J.UrlUtil.PG_BACKGROUNDS](e)
}, !0), No = (e) => (e._modalFilter?.allData ?? []).map((e, t) => t).filter((t) => e._modalFilter.allData[t] !== e._background && e.constructor.getFeatureEntries(e._modalFilter.allData[t]).length).sort((t, n) => String(e._modalFilter.allData[t].name).localeCompare(String(e._modalFilter.allData[n].name))), Po = {
	Charactermancer_Background_Features: {
		read: ({ comp: e, opts: t }, n) => {
			let r = jo(e), i = r.indexOf(e._state.mode);
			return {
				kind: n,
				title: j(e.modalTitle),
				note: null,
				skippable: !t?.isUnskippable,
				form: {
					type: "enum",
					options: r.map((t) => ({ label: j(e.constructor._MODE_TO_FULL[t]) ?? p(String(t)) })),
					selected: i >= 0 ? i : null
				}
			};
		},
		write: ({ comp: e }, t) => {
			if (t.default) return e.getFormData();
			let n = jo(e)[Number(t.value)];
			if (n == null) throw Error("选项不在作者给的范围里");
			e._state.mode = n;
			let r = e.constructor;
			return n === r._MODE_OTHER_BACKGROUND ? new Fo(ko, {
				comp: e,
				opts: {}
			}) : n === r._MODE_MANUAL ? new Fo(Ao, {
				comp: e,
				opts: {}
			}) : e.getFormData();
		}
	},
	[ko]: {
		read: ({ comp: e }, t) => ({
			kind: t,
			title: j("Choose Background"),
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
						options: No(e).map((t) => ({ label: Mo(e._modalFilter.allData[t]) }))
					}]
				}]
			}
		}),
		write: ({ comp: e }, t) => {
			let n = No(e)[t.picks?.[0]?.[0] ?? -1];
			if (n == null) throw Error("背景不在作者给的候选里");
			return e._state.ixBackgroundOther = n, e.getFormData();
		}
	},
	[Ao]: {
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
}, Fo = class {
	kind;
	subject;
	constructor(e, t) {
		this.kind = e, this.subject = t;
	}
}, Io = Symbol("ask"), Lo = (e) => typeof e == "string" ? e.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "", Ro = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: j(e?.modalTitle ?? t?.title),
		note: j(Lo(t?.htmlDescription)),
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
}, zo = globalThis, Bo = (e, t, n, r, i) => ({
	kind: e,
	title: t,
	note: j(Lo(i ?? r?.htmlDescription)),
	form: n,
	skippable: !!r?.isSkippable || (r && "isUnskippable" in r ? !r.isUnskippable : !1)
});
function Vo(e) {
	let t = document.createElement("div");
	return e.render(O.veE(t)), t;
}
var Ho = (e) => [...e.querySelectorAll("select")], Uo = {
	read: ({ comp: e, opts: t }, n) => {
		let r = Ho(Vo(e))[0];
		return r ? Bo(n, j(e.modalTitle), {
			type: "enum",
			options: [...r.options].map((e) => ({
				label: j(e.text) ?? p(e.text),
				disabled: e.disabled
			})),
			selected: r.selectedIndex
		}, t) : Ro.read({
			comp: e,
			opts: t
		}, n);
	},
	write: async ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = Ho(Vo(e))[0], r = Number(t.value);
		if (!n || !Number.isInteger(r) || r < 0 || r >= n.options.length) throw Error("选项不在作者给的范围里");
		return n.selectedIndex = r, n.dispatchEvent(new Event("change")), e.pGetFormData();
	}
}, Wo = (e) => {
	let t = e.subclassFeature || e.__prop === "subclassFeature" || e.subclassSource ? "subclassFeature" : "classFeature", n = t === "subclassFeature" ? e.subclassFeature : e.classFeature, r = typeof n == "string" ? zo.DataUtil?.class?.[t === "subclassFeature" ? "unpackUidSubclassFeature" : "unpackUidClassFeature"]?.(n) : null, i = {
		...r ?? {},
		...e,
		...r ? {
			className: r.className,
			classSource: r.classSource,
			level: r.level,
			source: e.source ?? r.source
		} : {}
	}, o = zo.UrlUtil?.URL_TO_HASH_BUILDER?.[t]?.(i), s = String(e.tableDisplayName || e.name || "");
	return o && i.source ? a(s, {
		propDroppable: t,
		source: i.source,
		hash: o,
		page: t
	}, !0) : j(s) ?? p(s);
}, Go = {
	"*": Ro,
	"InputUiUtil.pGetUserBoolean": {
		read: ({ opts: e }, t) => Bo(t, j(e.title), {
			type: "boolean",
			yes: j(e.textYes ?? "Yes"),
			no: j(e.textNo ?? "No")
		}, e),
		write: (e, t) => t.default ? !0 : !!t.value
	},
	"InputUiUtil.pGetUserEnum": {
		read: ({ opts: e }, t) => Bo(t, j(e.title), {
			type: "enum",
			options: (e.values ?? []).map((t) => {
				let n = e.fnDisplay ? e.fnDisplay(t) : t;
				return { label: typeof n == "string" ? j(n) ?? p(n) : p(String(n)) };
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
		read: ({ opts: e }, t) => Bo(t, j(e.title), {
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
		read: ({ opts: e }, t) => Bo(t, j(e.title), {
			type: "string",
			value: String(e.default ?? "")
		}, e),
		write: ({ opts: e }, t) => String(t.default ? e.default ?? "" : t.value ?? "")
	},
	Charactermancer_Class_HpIncreaseModeSelect: Uo,
	Charactermancer_OtherProficiencySelect: no,
	Charactermancer_ExpertiseSelect: no,
	Charactermancer_DamageResistanceSelect: no,
	Charactermancer_DamageImmunitySelect: no,
	Charactermancer_DamageVulnerabilitySelect: no,
	Charactermancer_ConditionImmunitySelect: no,
	Charactermancer_Background_Characteristics: ro,
	Charactermancer_AdditionalSpellsSelect: wo,
	Charactermancer_Race_SizeSelect: To,
	Charactermancer_AdditionalFeatsSelect: Oo,
	Charactermancer_AbilityScoreSelect: so,
	EquipmentApp: mo,
	Charactermancer_Spell_Modal: fo,
	ActorAbilityScoreIncrease: co,
	Charactermancer_Class_ProficiencyImportModeSelect: Uo,
	Charactermancer_Class_LevelSelect: {
		read: ({ comp: e, opts: t }, n) => {
			let i = e._maxPreviousLevel || 0, a = e._featureArr.map((t, n) => ({
				label: r("{0} 级", p(String(n + 1))),
				note: t.length ? b(t.map(Wo), "、") : null,
				disabled: !e._isSubclass && n < i
			}));
			return Bo(n, j(e.modalTitle), {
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
Object.assign(Go, bo(() => Go), Po);
// src/rules/kernel/frame/author-ask.ts
var Ko = () => globalThis.VeCt?.SYM_UI_SKIP, qo = [
	"pGetUserBoolean",
	"pGetUserEnum",
	"pGetUserNumber",
	"pGetUserString",
	"pGetUserGenericButton"
], Jo = ["EquipmentApp", "ActorAbilityScoreIncrease"];
function Yo(e, t) {
	let n = O;
	if (!n?.UtilApplications || !n?.InputUiUtil) throw Error("此版本 Plutonium 缺少提问入口（UtilApplications / InputUiUtil）");
	let r = 0, i = !1, a = null, o = [], s = null, c = (e) => {
		if (s) {
			let t = s;
			s = null, t(e);
		} else o.push(e);
	}, l = async (e, t, n) => n.skip ? e.skip ? e.skip() : Ko() : e.write(t, n), u = async (e) => {
		let t = e;
		for (; t instanceof Fo;) t = await d(t.kind, t.subject);
		return t;
	}, d = async (t, n) => {
		if (i) return null;
		let o = Go[t] ?? Go["*"];
		if (o.auto) {
			let e = await o.auto(n);
			if (e !== Io) return e;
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
	}, f = n.UtilApplications, p = n.InputUiUtil, m = f.pGetImportCompApplicationFormData, h = Object.fromEntries(qo.map((e) => [e, p[e]]));
	f.pGetImportCompApplicationFormData = (e) => d(e?.comp?.constructor?.name ?? "?", {
		comp: e.comp,
		opts: e
	});
	for (let e of qo) p[e] = (t = {}) => d(`InputUiUtil.${e}`, { opts: t });
	let g = Jo.map((e) => ({
		name: e,
		proto: n[e]?.prototype
	})).filter((e) => e.proto), _ = g.map(({ proto: e }) => ({
		render: Object.getOwnPropertyDescriptor(e, "render"),
		wait: e.pWaitForUserInput
	}));
	for (let { name: e, proto: t } of g) t.render = async function() {
		return this;
	}, t.pWaitForUserInput = async function() {
		return "_cntModesAvailable" in this && !this._cntModesAvailable ? Ko() : (typeof this.pInit == "function" && await this.pInit(), d(e, {
			comp: this,
			opts: {}
		}));
	};
	let v = n.Config, y = [["isGmForceSelectAllowedSources", !0], ["isGmUseBlocklist", !1]], b = y.map(([e]) => v?.get?.("dataSources", e));
	for (let [e, t] of y) v?.setTemp?.("dataSources", e, t, { isSkipPermissionCheck: !0 });
	let ee = () => {
		y.forEach(([e], t) => v?.setTemp?.("dataSources", e, b[t], { isSkipPermissionCheck: !0 })), f.pGetImportCompApplicationFormData = m;
		for (let e of qo) p[e] = h[e];
		g.forEach(({ proto: e }, t) => {
			_[t].render ? Object.defineProperty(e, "render", _[t].render) : delete e.render, e.pWaitForUserInput = _[t].wait;
		});
	};
	return t().then((e) => {
		ee(), c({
			done: !0,
			value: e
		});
	}, (e) => {
		ee(), c({ error: e });
	}), {
		next: () => o.length ? Promise.resolve(o.shift()) : new Promise((e) => {
			s = e;
		}),
		async answer(e) {
			let t = a;
			if (!t) throw Error("作者现在没有在等回答");
			let n = await l(t.adapter, t.subject, e);
			a = null, t.resolve(n instanceof Fo ? u(n) : n);
		},
		abort() {
			i = !0;
			let e = a;
			a = null, e?.resolve(null);
		}
	};
}
// src/rules/kernel/frame/import-summary.ts
var Xo = globalThis, Zo = (e) => ({
	$t: "data",
	text: String(e)
}), Qo = (e, ...t) => ({
	$t: "plugin",
	text: e,
	args: t
}), $o = (e) => [...e instanceof Set || Array.isArray(e) ? e : []].map(String);
function es(e) {
	let t = e.system ?? {}, n = (t) => {
		let n = Xo.dnd5e?.documents?.Trait?.actorKeyPath?.(t);
		if (!n) return [];
		let r = ts(e, n);
		return t === "skills" || t === "tool" ? Object.entries(r ?? {}).filter(([, e]) => Number(e?.value ?? e?.proficient ?? 0) > 0).map(([e]) => e) : $o(r?.value);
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
var ts = (e, t) => Xo.foundry?.utils?.getProperty?.(e, t) ?? t.split(".").reduce((e, t) => e?.[t], e);
async function ns(e, t) {
	let n = es(t), r = [], i = It("abilities"), o = Object.keys(n.abilities).filter((t) => n.abilities[t] !== e.abilities[t]);
	o.length && r.push({
		title: Qo("属性值"),
		text: b(o.map((t) => Qo("{0} {1} → {2}", A(i[t] ?? t), Zo(e.abilities[t] ?? 0), Zo(n.abilities[t]))), "、")
	}), n.hpMax !== e.hpMax && r.push({
		title: Qo("生命上限"),
		text: Qo("{0} → {1}", Zo(e.hpMax), Zo(n.hpMax))
	});
	let s = Xo.dnd5e?.documents?.Trait;
	for (let t of Object.keys(n.traits)) {
		let i = n.traits[t].filter((n) => !e.traits[t]?.includes(n));
		if (!i.length) continue;
		let o = Xo.CONFIG?.DND5E?.traits?.[t]?.labels?.title, c = [
			"weapon",
			"armor",
			"tool"
		].includes(t) ? await Re() : null;
		r.push({
			title: o ? A(Xo.game.i18n.localize(o), o) : Zo(t),
			text: b(i.map((e) => {
				let n = String(s?.keyLabel?.(e, { trait: t }) ?? e), r = c?.get(e);
				return r ? a(n, r, !0) : Hi(n) ?? Zo(n);
			}), "、")
		});
	}
	let c = It("currencies"), l = Object.keys(n.currency).filter((t) => n.currency[t] !== (e.currency[t] ?? 0));
	return l.length && r.push({
		title: Qo("钱币"),
		text: b(l.map((t) => Qo("{0} {1}", A(c[t] ?? t), Zo(`${n.currency[t] - (e.currency[t] ?? 0) > 0 ? "+" : ""}${n.currency[t] - (e.currency[t] ?? 0)}`))), "、")
	}), r;
}
// src/rules/kernel/frame/commands-import.ts
var rs = globalThis, Y = null;
function is(e, t) {
	async function n(e) {
		if ("question" in e) return {
			kernelStatus: "pending",
			pending: { question: e.question },
			question: e.question
		};
		let { actorId: n, entry: r, before: i, grant: a, snap: o } = Y;
		if (Y = null, "error" in e) throw e.error;
		let s = t(n), c = e.value;
		if (a && typeof c?.status == "symbol" && c.status.description === "taskExitComplete") {
			let e = s.items.filter((e) => !i.has(e.id)), t = a.subclass ? e.find((e) => e.type === "subclass")?.system?.identifier ?? void 0 : void 0;
			await lr(s, a.cls, a.levels, e.map((e) => e.id), t);
		}
		let l = () => s.items.filter((e) => !i.has(e.id)), u = l().flatMap((e) => {
			let t = e.flags?.plutonium, n = t && !t.propDroppable && typeof t.page == "string" && t.page.endsWith(".html") ? rs.UrlUtil?.PAGE_TO_PROPS?.[t.page]?.[0] : null;
			return n ? [{
				_id: e.id,
				"flags.plutonium.propDroppable": n
			}] : [];
		});
		u.length && await s.updateEmbeddedDocuments("Item", u);
		let d = l().map((e) => ({
			_id: e.id,
			name: e.name,
			label: V(e, [r]).name,
			type: e.type,
			typeLabel: Et(String(rs.CONFIG.Item.typeLabels?.[e.type] ?? "")),
			flags: { plutonium: e.flags?.plutonium ?? null }
		}));
		return {
			exit: typeof c?.status == "symbol" ? c.status.description ?? null : null,
			added: d,
			facts: await ns(o, s)
		};
	}
	return {
		importPlan: (n, r) => e([], async () => Ei(t(n), r)),
		importBegin: (r, i, a = [], o, s) => e([], async () => {
			if (Y) throw Error("上一次导入还没结束");
			let e = t(r);
			if (o) {
				let t = e.items.get(o), n = t?.type, r = String(t?.system?.classIdentifier ?? ""), i = String(t?.system?.identifier ?? ""), a = String(t?.system?.identifier ?? ""), s = await wr(e, o);
				if (s) return {
					kernelStatus: "pending",
					reason: "remove-step-not-complete",
					step: s
				};
				n === "subclass" && r ? await F(e, r, 0, !1, Infinity, i) : n === "class" && a && await F(e, a, 0);
			}
			let c = rs.game.modules.get("plutonium")?.api, l = await c?.importer?.pGetImporter({ prop: i.prop });
			if (!l) throw Error(`作者没有「${i.prop}」的导入器`);
			let u = new Set(e.items.map((e) => e.id)), d = es(e), f = s ? await Di(e, i, s, l, c.importer.ImportOpts) : null, p = structuredClone(i.entry);
			p && typeof p == "object" && !Array.isArray(p.entries) && (p.entries = []);
			let m = Yo(a, f ?? (() => l.pImportEntry(p, new c.importer.ImportOpts({ actor: e })))), h = s?.levels, g = i.prop === "class" ? i.entry?.name : i.prop === "subclass" ? i.entry?.className : null;
			return Y = {
				run: m,
				actorId: r,
				entry: i.entry,
				before: u,
				snap: d,
				...h?.length && g ? { grant: {
					cls: sr(String(g)),
					levels: h,
					subclass: i.prop === "subclass"
				} } : {}
			}, n(await m.next());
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
var X = globalThis, as = class extends Error {
	request;
	constructor(e) {
		super("KERNEL_NEEDS_DICE"), this.request = e;
	}
}, os = class extends Error {
	where;
	constructor(e) {
		super("KERNEL_NEEDS_INPUT"), this.where = e;
	}
};
function ss(e, t) {
	let n = X.CONFIG.Dice, r = n.randomUniform, i = X.foundry.dice.terms.Die.prototype, a = Object.hasOwn(i, "roll"), o = i.roll, s = 0, c = 0;
	i.roll = function(...e) {
		return c = this.faces, o.apply(this, e);
	}, n.randomUniform = () => {
		if (s >= e.length) throw new as({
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
		if (l(), e instanceof as) return {
			used: s,
			needs: e.request
		};
		if (e instanceof os) return {
			used: s,
			input: e.where
		};
		throw e;
	});
}
async function cs(e) {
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
function ls(e) {
	let t = X.foundry.applications.api.ApplicationV2.prototype, n = X.foundry.applications.sidebar?.AbstractSidebarTab, r = t.render;
	return t.render = function() {
		if (n && this instanceof n) return Promise.resolve(this);
		throw new os(this.constructor.name);
	}, e().finally(() => {
		t.render = r;
	});
}
function us(e) {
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
function ds(e) {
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
var fs = Promise.resolve();
function Q(e, t, n = [], r = {}) {
	let i = fs.then(() => ps(e, t, n, r));
	return fs = i.then(() => void 0, () => void 0), i;
}
async function ps(e, t, n, { ui: r = !1 }) {
	let i, a = [];
	try {
		({value: i, changes: a} = await cs(() => ss(e, () => r ? t() : ls(t)).then(async (e) => (await C(), e))));
	} catch (e) {
		return {
			status: "error",
			error: e instanceof Error ? e.message : String(e),
			stack: e instanceof Error ? e.stack ?? null : null,
			changes: a
		};
	}
	let o = n.flatMap((e) => De(Z(e))), s = i.value;
	return {
		status: i.needs ? "missing" : i.input ? "pending" : s?.kernelStatus ?? (o.length ? "unsupported" : "complete"),
		result: s ?? null,
		sources: ds(a),
		changes: a,
		diceUsed: i.used,
		missing: i.needs ? { dice: i.needs } : i.missing ?? null,
		pending: i.input ? { input: i.input } : s?.pending ?? null,
		unsupported: o
	};
}
var ms = Ne(Q, Z), hs = Ge(Q, Z), gs = yt(Q), _s = xr(Q, Z), vs = Tr(Q, Z), ys = Mr(Q), bs = Oa(Q, Z, us), xs = ka(Q, Z), Ss = Ra(Q, Z), Cs = Qa(Q, Z), ws = Jr(Q), Ts = wn(Q), Es = is(Q, Z), Ds = { configure: !1 }, Os = 15e3, ks = { create: !1 }, As = {
	warmImport: () => fn(),
	...Es,
	...ms,
	...hs,
	...gs,
	..._s,
	...vs,
	...ys,
	...bs,
	...xs,
	...Ss,
	...Cs,
	...ws,
	...Ts,
	roll: (e, t = {}, n = [], r = {}) => Q(n, async () => {
		let n = {
			basic: X.CONFIG.Dice.BasicRoll,
			d20: X.CONFIG.Dice.D20Roll,
			damage: X.CONFIG.Dice.DamageRoll
		}, i = new (r.kind ? n[r.kind] : X.Roll)(e, t, r.options ? structuredClone(r.options) : void 0);
		return await i.evaluate({ allowInteractive: !1 }), us(i);
	}),
	damage: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = Z(e);
		return await n.applyDamage(t, r), { hp: n.system.attributes.hp.toObject?.() ?? { ...n.system.attributes.hp } };
	}, [e]),
	rest: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = await Z(e)[t === "short" ? "shortRest" : "longRest"]({
			dialog: !1,
			chat: !1,
			...r
		});
		return n ? JSON.parse(JSON.stringify(n, (e, t) => e === "clone" ? void 0 : t)) : null;
	}, [e]),
	save: (e, t, n = []) => Q(n, async () => (await Z(e).rollSavingThrow({ ability: t }, Ds, ks))?.map(us) ?? null, [e]),
	skill: (e, t, n = []) => Q(n, async () => (await Z(e).rollSkill({ skill: t }, Ds, ks))?.map(us) ?? null, [e]),
	attack: (e, t, n = []) => Q(n, async () => {
		let n = Z(e).items.get(t, { strict: !0 }).system.activities.find((e) => e.type === "attack");
		if (!n) return null;
		let r = await n.rollAttack({}, Ds, ks), i = await n.rollDamage({}, Ds, ks);
		return {
			attack: r?.map(us) ?? null,
			damage: i?.map(us) ?? null
		};
	}, [e]),
	attribution: (e, t) => Object.fromEntries(t.map((t) => [t, (Z(e)._prepareActiveEffectAttributions(t) ?? []).map((e) => ({
		label: e.label,
		mode: e.mode,
		value: e.value
	}))])),
	unsupported: () => X.game.actors.contents.flatMap((e) => De(e)),
	convert: async (e, t, n = {}) => {
		let r = await Ie(), i = {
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
				t = setTimeout(() => n(Error(`PROBE_TIMEOUT ${Os}`)), Os);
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
}, js = (e) => e instanceof Error ? e.message : String(e);
async function Ms(e, r, i) {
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
async function Ns(e, t) {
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
	], l = c.map((e) => o[e]), u = new Set(Object.values(r).filter((e) => typeof e?.pMergeCopy == "function")), { accepted: d, errors: f } = await Ms(e, new Set(Object.keys(i.SOURCE_JSON_TO_FULL).map((e) => e.toLowerCase())), async (e) => {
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
			return js(e);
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
var Ps = globalThis;
function Fs(e, t) {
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
function Is(e) {
	if (!e || !Object.keys(e).length) return;
	let t = Ps.fetch.bind(Ps);
	Ps.fetch = async (n, r) => {
		let i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, a = Fs(e, new URL(i, location.href));
		if (!a) return t(n, r);
		let o = await t(n instanceof Request ? new Request(a, n) : a, r);
		return o.status === 404 ? t(n, r) : o;
	};
}
// src/ui/styles/build-frame.css?inline
var Ls = "html,body{color:var(--text);font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-ui);--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;background:var(--bg)!important}@media (prefers-color-scheme:dark){html,body{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark}}body,.application,.window-app{--background:var(--surface);--color-header-background:var(--head-bg);--color-border:var(--line);--color-tabs-border:var(--line);--color-fieldset-border:var(--line);--color-form-hint:var(--text3);--color-form-hint-hover:var(--text2);--color-form-label:var(--text2);--color-form-label-hover:var(--text);--color-text-emphatic:var(--text);--color-text-primary:var(--text);--color-text-secondary:var(--text2);--color-text-subtle:var(--text3);--color-text-selection:var(--text);--color-text-selection-bg:var(--primary-tint);--table-background-color:var(--surface);--table-header-bg-color:var(--bg-sunk);--table-header-border-color:var(--line);--table-header-text-color:var(--text);--table-row-color-even:var(--bg-sunk);--table-row-color-odd:transparent;--table-row-color-highlight:var(--primary-tint);--content-link-background:var(--primary-tint);--content-link-border-color:var(--primary-tint-line);--content-link-text-color:var(--primary-text);--content-link-icon-color:var(--primary-text);--color-text-dark-primary:var(--text);--hotbar-height:0px;--color-scheme:light}@media (prefers-color-scheme:dark){body,.application,.window-app{--color-scheme:dark}}.application,.window-app{overflow:hidden;color-scheme:var(--color-scheme)!important;background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border:var(--border) solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--shadow-3)!important}.application .window-header,.window-app .window-header{min-height:var(--hit);background:var(--head-bg)!important;color:var(--head-ink)!important;border:0!important;border-bottom:var(--border) solid var(--head-line)!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;padding:0 var(--sp-3)!important}.window-title{font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;font-weight:var(--fw-semibold)!important;color:inherit!important}.window-header button,.window-header .header-control,.window-header a{box-shadow:none!important;color:var(--head-ink2)!important;background:0 0!important;border:0!important;min-height:0!important}.window-header button:hover,.window-header .header-control:hover,.window-header a:hover{color:var(--head-ink)!important;background:var(--head-hover)!important}.window-content{background:var(--surface)!important;color:var(--text)!important;-webkit-backdrop-filter:none!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important}.window-resize-handle{opacity:.5;filter:none!important}.ve-app-window,.ve-window,.ve-ui-modal__overlay,.ve-hwin,.ve-ui-tab-side__wrp-tab{background:var(--surface)!important;color:var(--text)!important}.window-content a{color:var(--primary-text)!important}.window-content hr{border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important}.window-content h1,.window-content h2,.window-content h3,.window-content h4,.window-content h5{border:0;color:var(--text)!important;font-family:var(--font-sans)!important;text-shadow:none!important}.window-content table,.window-content th,.window-content td{color:var(--text)!important;border-color:var(--line)!important}.window-content button,.window-content .ve-btn{font:inherit;min-height:30px;padding:0 var(--sp-3);cursor:pointer;font-size:var(--fs-sm)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important}.window-content button:hover,.window-content .ve-btn:hover{background:var(--bg-hover)!important}.window-content .ve-btn-primary,.window-content button.ve-btn-primary{background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-btn-primary:hover{background:var(--primary-hover)!important}.window-content .ve-btn.active,.window-content button.active{background:var(--primary-tint)!important;border-color:var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content button:disabled,.window-content .ve-btn:disabled{opacity:.5;cursor:default}.window-content input[type=text],.window-content input[type=number],.window-content input[type=search],.window-content select,.window-content textarea{font:inherit;min-height:30px;font-size:var(--fs-sm)!important;color:var(--text)!important;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;box-shadow:none!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary)}.window-content button:focus-visible,.window-content input:focus-visible,.window-content select:focus-visible,.window-content textarea:focus-visible{outline-offset:1px;outline:2px solid var(--focus)!important}.window-content .ve-muted,.window-content .ve-text-muted{color:var(--text2)!important}", Rs = ".application.trpg-main{box-shadow:none!important;border:0!important;border-radius:0!important}.application.trpg-main>.window-header{display:none!important}.application.trpg-main>.window-content{padding:0!important}.application:not(.trpg-main)>.window-header{min-height:52px;background:var(--surface)!important;color:var(--text)!important;border-bottom:var(--border) solid var(--line)!important;padding:0 var(--sp-3) 0 var(--sp-5)!important}.application:not(.trpg-main) .window-title{font-size:var(--fs-xl)!important}.window-header [data-action=close]{border-radius:var(--r-sm);width:32px;height:32px;color:var(--text2)!important;font-size:0!important}.window-header [data-action=close]:before{content:\"✕\";font:16px/1 var(--font-sans)}.window-header [data-action=close]:hover{background:var(--bg-hover)!important;color:var(--text)!important}.ve-ui-tab__wrp-tab-heads--border{gap:var(--sp-1);counter-reset:trpg-step;flex-wrap:wrap;padding:var(--sp-3) var(--sp-4)!important;border:0!important;border-bottom:var(--border) solid var(--line)!important;background:var(--surface)!important;display:flex!important}.window-content .ve-ui-tab__btn-tab-head{counter-increment:trpg-step;align-items:center;gap:var(--sp-2);min-height:32px!important;padding:0 var(--sp-3)!important;border-radius:var(--r-pill)!important;color:var(--text2)!important;font-size:var(--fs-sm)!important;background:0 0!important;border:0!important;width:auto!important;transition:none!important;display:inline-flex!important}.window-content .ve-ui-tab__btn-tab-head:before{content:counter(trpg-step);border:var(--border) solid var(--line-ctrl);width:20px;height:20px;font-size:var(--fs-xs);border-radius:50%;place-items:center;display:inline-grid}.window-content .ve-ui-tab__btn-tab-head:hover{background:var(--bg-hover)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active{font-weight:var(--fw-semibold);background:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active:before{border-color:currentColor}.window-content hr.ve-hr-1.ve-w-100:has(+.ve-flex-h-right){display:none}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary){gap:var(--sp-2);border-top:var(--border) solid var(--line-ctrl);padding:var(--sp-3) var(--sp-4)!important;background:var(--bg-side)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn{font-weight:var(--fw-semibold);min-height:var(--hit)!important;padding:0 var(--sp-5)!important;font-size:var(--fs-md)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn-group{gap:var(--sp-2)}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-vr-2{display:none}.window-content .ve-flex-col:has(>hr.ve-hr-2:first-child){padding:var(--sp-3) 0;border:0;border-top:var(--border) solid var(--line);border-radius:0;margin:0;background:0 0!important}.window-content .ve-flex-col>hr.ve-hr-2:first-child{display:none}.window-content .ve-bold{font-weight:var(--fw-semibold)}.window-content .veapp__bg-foundry{background:var(--surface)!important}.window-content .stripe-even,.window-content .stripe-odd,.window-content .stripe-odd-table tr,.window-content .ve-cls-tbl__stripe-odd,.window-content .stripe-odd-table tbody tr:nth-child(odd){background:0 0!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary);margin:0;appearance:auto!important;background:0 0!important;border:0!important;width:16px!important;height:16px!important}.window-content input[type=checkbox]:before,.window-content input[type=checkbox]:after,.window-content input[type=radio]:before,.window-content input[type=radio]:after{content:none!important;display:none!important}:is(.window-content label:not(.p6-choice-option):has(>label>input[type=checkbox]),.window-content label:not(.p6-choice-option):has(>label>input[type=radio])){margin:0 0 var(--sp-1);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);cursor:pointer;padding:var(--sp-1) var(--sp-2)!important;background:var(--surface)!important}.window-content label:not(.p6-choice-option):has(>label>input:checked){border-color:var(--primary);background:var(--primary-tint)!important}.window-content .veapp__list-row,.window-content .manc__list-row{border-bottom:var(--border) solid var(--line);align-items:center;min-height:36px;background:var(--surface)!important}.window-content .veapp__list-row-hoverable:hover,.window-content .manc__list-row:hover{background:var(--bg-hover)!important}.window-content .veapp__list-row:has(input:checked){box-shadow:inset 3px 0 0 var(--primary);font-weight:var(--fw-semibold);background:var(--primary-tint)!important}:is(.window-content .ve-input-group:has(>.ve-btn-5et)>.ve-btn,.window-content .sortlabel .ve-btn,.window-content .ve-btn.sort){font-weight:var(--fw-semibold);background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important;font-size:var(--fs-xs)!important;border-radius:0!important}.window-content .manc-sp__btn-learn-spell,.window-content .manc-sp__btn-prepare,.window-content .ve-fltr__mini-pill{border-radius:var(--r-sm)!important}.window-content .manc-sp__btn-learn-spell.ve-active,.window-content .manc-sp__btn-prepare.ve-active,.window-content .ve-btn.ve-active:not(.ve-ui-tab__btn-tab-head){background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-fltr__mini-pill{background:var(--primary-tint)!important;border:var(--border) solid var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content .ve-ui-sel2__ipt-display,.window-content .ve-ui-sel2__ipt-search{min-height:var(--hit)!important;padding:0 var(--sp-3)!important;background:var(--surface)!important;color:var(--text)!important;font-size:var(--fs-md)!important}.window-content .ve-ui-sel2__wrp-options{border-radius:var(--r-sm);box-shadow:var(--shadow-2);z-index:20;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important}.window-content .ve-ui-sel2__disp-option{border-bottom:var(--border) solid var(--line);min-height:40px;font-weight:var(--fw-semibold);padding:0 var(--sp-4)!important;background:var(--surface)!important;color:var(--text)!important}.window-content .ve-ui-sel2__disp-option:hover,.window-content .ve-ui-sel2__disp-option:focus{box-shadow:inset 3px 0 0 var(--primary);outline:0;background:var(--bg-hover)!important}.window-content .ve-rd__h,.window-content .entry-title-inner,.window-content .ve-rd__h .entry-title-inner{font-family:var(--font-sans)!important;font-variant:normal!important;font-weight:var(--fw-semibold)!important;letter-spacing:0!important;color:var(--text)!important}.window-content table th,.window-content .ve-rd__table thead th,.window-content .ve-cls-tbl th{font-weight:var(--fw-semibold);font-size:var(--fs-xs);background:var(--bg-sunk)!important;color:var(--text2)!important}.window-content table td,.window-content table th{padding:var(--sp-1) var(--sp-2);border:0!important;border-bottom:var(--border) solid var(--line)!important}.window-content table{background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border-color:var(--line)!important}.window-content table tr{background:0 0!important}.window-content .ve-tbl-border{background:var(--line)!important}.window-content .ve-stats__th-name{background:var(--surface)!important;border-bottom:var(--border) solid var(--line)!important}.window-content .ve-stats__h-name{font-family:var(--font-sans)!important;font-variant:normal!important;font-size:var(--fs-lg)!important;font-weight:var(--fw-semibold)!important;color:var(--text)!important}.window-content .ve-stats__wrp-h-source,.window-content .ve-stats__wrp-h-source a{font-family:var(--font-sans)!important;font-size:var(--fs-xs)!important;color:var(--text3)!important}.application.trpg-main .ve-ui-tab__wrp-tab-body{padding:var(--sp-3) var(--sp-4)!important;background:var(--surface)!important;border:0!important}.window-content input[readonly],.window-content input:disabled{background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important}", zs = ".p6-builder{width:100%;height:100%;min-height:0;font-family:var(--font-sans);flex-direction:column;display:flex}.p6-builder [hidden],.p6-builder .p6-builder-inactive{display:none!important}.p6-builder-nav{align-items:center;gap:var(--sp-1);padding:var(--sp-3) var(--sp-4);border-bottom:var(--border) solid var(--line);flex:none;display:flex;overflow-x:auto}.p6-builder button.p6-builder-tab,.p6-builder button.p6-builder-btn,.p6-builder button.p6-picker-row{color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);min-height:var(--hit);padding:0 var(--sp-3);font:inherit;cursor:pointer;transition:none}.p6-builder button.p6-builder-btn:hover,.p6-builder button.p6-builder-tab:hover,.p6-builder button.p6-picker-row:hover{background:var(--bg-hover)}.p6-builder .p6-builder-tab{align-items:center;gap:var(--sp-2);white-space:nowrap;flex:none;display:inline-flex}.p6-builder button.p6-builder-tab{min-height:32px;color:var(--text2);font-size:var(--fs-sm);border-radius:var(--r-pill)!important;background:0 0!important;border-color:#0000!important}.p6-builder button.p6-builder-tab:hover{background:var(--bg-hover)!important}.p6-builder-tab i{border:var(--border) solid var(--line-ctrl);border-radius:50%;place-items:center;width:20px;height:20px;font-style:normal;display:inline-grid}.p6-builder .p6-builder-tab[data-done=true] i{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}.p6-builder .p6-builder-past{padding:0 var(--sp-3);color:var(--text2);font-size:var(--fs-sm)}.p6-builder button.p6-builder-tab[aria-current],.p6-builder button.p6-builder-primary,.p6-builder button.p6-builder-btn[aria-pressed=true]{background:var(--primary)!important;color:var(--on-primary)!important}.p6-builder button.p6-builder-tab[aria-current] i{border-color:currentColor}.p6-builder button:disabled{cursor:not-allowed}.p6-builder button.p6-builder-btn:disabled{opacity:.55}.p6-builder .p6-builder-step{flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden;padding:0!important}.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-columns:minmax(175px,5fr) minmax(0,7fr);display:grid!important}.p6-builder-panel{flex-direction:column;min-width:0;min-height:0;display:flex;overflow:auto}.p6-native-body{padding:var(--sp-3) var(--sp-4);min-width:0}.p6-builder-selection{align-items:center;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);z-index:2;background:var(--surface);border-bottom:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex;position:sticky;top:0}.p6-builder-selection-title{min-width:4em;font-size:var(--fs-lg);font-weight:var(--fw-semibold);flex:1;margin:0}.p6-builder-selection .p6-builder-btn{min-height:32px!important}.p6-builder-split .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-flex-col{width:100%!important;overflow:visible!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-vr-1{display:none!important}.p6-builder-split .p6-native-body>.ve-flex:has(>.ve-vr-1)>.ve-vr-1+.ve-flex-col{display:none!important}.p6-builder-rail{border-right:var(--border) solid var(--line);min-width:0;min-height:0}.p6-picker{flex-direction:column;height:100%;min-height:0;display:flex}.p6-picker-search{min-height:var(--hit);width:auto;margin:var(--sp-3) var(--sp-4) var(--sp-2);color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);flex:none}.p6-picker-list{flex-direction:column;flex:1;min-height:0;display:flex;overflow:auto}.p6-builder button.p6-picker-row{justify-content:space-between;align-items:center;gap:var(--sp-2);text-align:left;flex:none;width:100%;display:flex;border:0!important;border-bottom:var(--border) solid var(--line)!important;border-radius:0!important}.p6-builder button.p6-picker-row[data-preview=true]{background:var(--primary-tint)!important;box-shadow:inset 2px 0 var(--accent)!important}.p6-builder .p6-picker-row[aria-pressed=true] .p6-picker-source:before{content:\"✓\";margin-right:var(--sp-2);color:var(--text)}.p6-picker-source,.p6-picker-status{color:var(--text2);font-size:var(--fs-xs)}.p6-picker-status{padding:var(--sp-2) var(--sp-4);flex:none;margin:0}.p6-builder-footer{justify-content:flex-end;align-items:center;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);background:var(--bg-side);border-top:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex}.p6-builder-hint{color:var(--text2);font-size:var(--fs-xs);margin-right:auto}.p6-builder-feedback{color:var(--danger-text);flex-basis:100%;margin:0}.p6-builder-feedback:empty{display:none}.p6-builder-switch{gap:var(--sp-2);padding:var(--sp-2) var(--sp-4);border-bottom:var(--border) solid var(--line);display:flex}.p6-builder-review{min-height:0;padding:var(--sp-4) var(--sp-5);flex:1;overflow:auto}.p6-builder-review h2{margin:0 0 var(--sp-4);font-size:var(--fs-xl)}.p6-builder-summary{gap:var(--sp-2) var(--sp-3);grid-template-columns:minmax(64px,100px) 1fr;margin:0;display:grid}.p6-builder-summary dt{color:var(--text2)}.p6-builder-summary dd{margin:0}.p6-builder-todo{margin-top:var(--sp-4);padding:var(--sp-3);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--warn-bg)}.p6-builder-todo-row{justify-content:space-between;gap:var(--sp-2);padding-top:var(--sp-2);align-items:center;display:flex}.p6-level{justify-content:space-between;align-items:center;gap:var(--sp-2);padding:var(--sp-1) 0;display:flex}.p6-level select{width:auto;min-height:34px;padding:0 var(--sp-3)}.p6-choice-progress{color:var(--accent-text);width:100%}.p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child):after{content:attr(title)}.window-content button.ve-btn-xxs:has(>.fa-check:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.window-content button.ve-btn-xxs:has(>.fa-check:only-child):after{content:\"选择\"}.p6-builder-spells .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-flex-col{flex:none!important;height:auto!important;overflow:visible!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-vr-1,.p6-builder-spells .manc__list-row>:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(5),:nth-child(6)){display:none!important}.p6-builder-spells .p6-native-body .manc__list:has(.manc__list-row)~.ve-input-group{display:none!important}.p6-builder-spells .manc__list-row{gap:var(--sp-2);min-height:var(--hit);justify-content:space-between}.p6-builder-spells .manc__list-row>:first-child{flex:1;width:auto!important}.p6-builder-spells .manc__list-row>:nth-child(7){flex:0 0 4.5em;text-align:right!important;width:auto!important}.p6-builder-spells .manc__list-row>:last-child{gap:var(--sp-1);flex:none;display:flex;width:auto!important}@media (width<=520px){.p6-builder-rail{border-right:0}.p6-builder-nav,.p6-builder-footer,.p6-builder-review{padding-inline:var(--sp-3)}.p6-builder-attributes .p6-native-body{padding-inline:var(--sp-2);overflow-x:auto}.p6-builder-attributes .ve-statgen-pb__cell{min-width:0!important}.p6-builder-attributes .ve-statgen-shared__ipt:not(.ve-statgen-pb__ipt-budget){width:41px!important;padding-inline:var(--sp-1)!important}.p6-builder-attributes select.ve-statgen-shared__ipt{appearance:none;text-align:center;padding-inline:0!important}}.p6-choice-instruction{display:none!important}.p6-ability-methods{gap:var(--sp-1);flex-wrap:wrap;display:flex}.p6-builder-attributes .ve-statgen-shared__wrp-header{gap:var(--sp-3);flex-wrap:wrap}.p6-builder-attributes:not([data-mode=pointbuy]) .ve-mobile-sm__flex-col.ve-mb-2:has(.ve-statgen-pb__ipt-budget){display:none!important}.p6-builder [onmouseover*=Renderer\\.hover],.p6-builder [onclick*=Renderer\\.hover]{pointer-events:none!important;color:inherit!important;cursor:inherit!important;text-decoration:none!important}.p6-builder .veapp__btn-filter,.p6-builder .ve-fltr__mini-view{display:none!important}.p6-builder button:has(>.glyphicon-filter){display:none!important}.p6-builder button:has(>.glyphicon-resize-small){display:none!important}.p6-builder .ve-btn-group:has(>button>.glyphicon-refresh){display:none!important}:is(.p6-builder .ve-btn-group:has(.ve-ui-sel2__wrp[style*=none]),.p6-builder .ve-bold:has(+.ve-btn-group .ve-ui-sel2__wrp[style*=none])){display:none!important}.p6-builder-spells .manc__list-row>:nth-child(7),.p6-builder-spells .manc__list-row>:nth-child(7) *{font-size:var(--fs-xs);color:var(--text3)!important}.p6-builder-card{padding:var(--sp-3) var(--sp-4) var(--sp-5);border-top:var(--border) solid var(--line);color:var(--text);font-size:var(--fs-sm);line-height:1.65}.p6-builder-card>table{width:100%;border:0!important}.p6-builder-card td,.p6-builder-card th{padding:var(--sp-1) 0!important;border:0!important}.p6-builder-card-note{margin:0 0 var(--sp-2);color:var(--text2)}.p6-builder .p6-choice-group{align-items:center;gap:var(--sp-2);flex-wrap:wrap;background:0 0!important;border:0!important;height:auto!important;min-height:0!important;padding:0!important;display:flex!important;overflow:visible!important}.p6-builder .p6-choice-group>:not(.p6-choice-option){flex-basis:100%;width:100%!important}.p6-builder .p6-choice-group>hr{margin:var(--sp-1) 0}.p6-builder .p6-choice-progress{color:var(--accent-text);font-size:var(--fs-xs)}.p6-builder .p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder .p6-choice-option{white-space:nowrap;align-items:center;gap:var(--sp-1);border-radius:var(--r-sm);min-height:36px;color:var(--text);cursor:pointer;flex:none;position:relative;width:auto!important;padding:0 var(--sp-3)!important;border:var(--border) solid var(--line-ctrl)!important;background:var(--surface)!important;justify-content:flex-start!important;margin:0!important;display:inline-flex!important}.p6-builder .p6-choice-option>label:has(>input){clip-path:inset(50%);margin:0;padding:0;overflow:hidden;width:1px!important;height:1px!important;position:absolute!important}.p6-builder .p6-choice-option>div,.p6-builder .p6-choice-option .ve-w-100{white-space:nowrap;flex:none!important;width:auto!important;max-width:none!important;padding:0!important}.p6-builder .p6-choice-option .ve-help{border-bottom:0!important;text-decoration:none!important}.p6-builder .p6-choice-option:hover{background:var(--bg-hover)!important}.p6-builder .p6-choice-option:has(input:checked){color:var(--on-primary);background:var(--primary)!important;border-color:var(--primary)!important}.p6-builder .p6-choice-option:has(input:checked):before{content:\"✓\";font-size:var(--fs-xs)}.p6-builder .p6-choice-option:has(input:checked) .ve-muted{opacity:.8;color:inherit!important}.p6-builder .p6-choice-option:has(input:disabled):not(:has(input:checked)){color:var(--disabled-text);cursor:not-allowed;background:var(--disabled-bg)!important}.p6-builder .p6-choice-option:has(input:focus-visible){outline:2px solid var(--focus);outline-offset:2px}.p6-builder .p6-choice-option .veapp__msg-warning:empty{display:none}.p6-builder .p6-choice-option .veapp__msg-warning:has(.fa-check){display:none!important}.p6-builder .p6-choice-option:has(.veapp__msg-warning .fa-check):after{content:\"已有\";margin-left:var(--sp-1);color:var(--text3);font-size:var(--fs-xs)}.p6-builder-equipment .imp-cls__wrp-equi-group{gap:var(--sp-2);padding:var(--sp-3) 0!important;border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important;margin:0!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div{min-height:var(--hit);padding:var(--sp-2) var(--sp-3) var(--sp-2) 40px;border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--surface);position:relative;justify-content:flex-start!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.ve-active){border-color:var(--primary);background:var(--primary-tint)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key,.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key.ve-active{z-index:0;inset:0;border-radius:var(--r-sm)!important;color:#0000!important;width:auto!important;height:auto!important;box-shadow:none!important;background:0 0!important;border:0!important;margin:0!important;font-size:0!important;position:absolute!important}.p6-builder-equipment .imp-cls__disp-equi-choice-key:before{content:\"\";left:var(--sp-3);border:2px solid var(--line-ctrl);box-sizing:border-box;border-radius:50%;width:16px;height:16px;margin-top:-8px;position:absolute;top:50%}.p6-builder-equipment .imp-cls__disp-equi-choice-key.ve-active:before{border:5px solid var(--primary)}.p6-builder-equipment .imp-cls__disp-equi-choice-key:focus-visible{outline:2px solid var(--focus)!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100{z-index:1;pointer-events:none;position:relative}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100 :is(button,input,select){pointer-events:auto}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.imp-cls__disp-equi-choice-key:disabled){padding-left:var(--sp-3);border-color:var(--line);background:var(--bg-sunk)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled{visibility:hidden!important;display:none!important}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled:before{content:none!important}.p6-builder-equipment button:has(>.fa-magnifying-glass){align-items:center;gap:var(--sp-1);min-height:32px;width:auto!important;padding:0 var(--sp-2)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;display:inline-flex!important}.p6-builder-equipment button:has(>.fa-magnifying-glass)>.fa-magnifying-glass{display:none}.p6-builder-equipment button:has(>.fa-magnifying-glass):after{content:attr(title) \" ▾\"!important}.p6-equip-picker{z-index:30;pointer-events:auto;background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);width:min(340px,100%);box-shadow:var(--shadow-2);flex-direction:column;display:flex;position:absolute;top:calc(100% + 4px);left:0}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100:has(.p6-equip-picker){z-index:20}.p6-equip-picker .p6-picker-search{margin:var(--sp-2)}.p6-equip-picker-list{border-top:var(--border) solid var(--line);max-height:220px;overflow:auto}.p6-builder button.p6-equip-picker-clear{min-height:32px;margin:var(--sp-1) var(--sp-2);padding:0 var(--sp-2);color:var(--primary-text);font:inherit;font-size:var(--fs-sm);cursor:pointer;background:0 0;border:0;align-self:flex-start}.p6-builder-to-list{display:none}@media (width<=520px){.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-rows:minmax(0,1fr)!important;grid-template-columns:1fr!important}.p6-builder-split[data-view=list]>.p6-builder-panel,.p6-builder-split[data-view=card]>.p6-builder-rail{display:none!important}.p6-builder-split .p6-builder-rail{border-bottom:0}.p6-builder button.p6-builder-to-list{color:var(--primary-text);align-items:center;display:inline-flex;padding:0 var(--sp-1)!important;background:0 0!important;border:0!important}}", Bs = globalThis;
function Vs(e = [
	_,
	m,
	Ls,
	Rs,
	zs
]) {
	return e.join("\n").replace(/:host\b/g, ":root").replace(/^\s*all:\s*initial;\s*$/m, "").replace(/^\s*pointer-events:\s*inherit;.*$/m, "");
}
var Hs = JSON.stringify({ colorScheme: {
	applications: "",
	interface: ""
} });
function Us(e) {
	return new Promise((t) => {
		let n = Object.assign(document.createElement("link"), {
			rel: "stylesheet",
			href: e
		});
		n.onload = n.onerror = () => t(), document.head.append(n);
	});
}
var Ws = [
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
function Gs(e) {
	for (let t of Array.from(e)) {
		let e = t.style;
		if (e) {
			e.backgroundImage?.includes("url(") && (e.backgroundImage = "none");
			for (let t of Ws) e.getPropertyPriority(t) === "important" && e.setProperty(t, e.getPropertyValue(t));
		}
		let n = t.cssRules;
		n && Gs(n);
	}
}
function Ks(e) {
	let t = (e) => Array.from(e).some((e) => e.selectorText === ".ve-hidden"), n = Array.from(e.cssRules).filter((e) => typeof CSSLayerBlockRule < "u" && e instanceof CSSLayerBlockRule), r = new Set(n.filter((e) => t(e.cssRules)).map((e) => e.name));
	for (let e of r) {
		let t = n.filter((t) => t.name === e).at(-1);
		t?.insertRule(".ve-hidden { display: none !important; }", t.cssRules.length);
	}
	t(e.cssRules) && e.insertRule(".ve-hidden { display: none !important; }", e.cssRules.length);
}
var qs = 0, Js = 160, Ys = () => Math.max(Js, document.documentElement.clientHeight - Js), Xs = /* @__PURE__ */ new WeakSet();
function Zs(e) {
	e.setPosition({
		left: qs,
		top: qs,
		width: innerWidth - 0,
		height: innerHeight - 0
	});
}
function Qs() {
	Bs.Hooks.on("renderApplicationV2", (e, t, n, r) => {
		r?.isFirstRender && e?.options?.window?.resizable && (Math.abs(Number(e.position?.height) - Ys()) > 2 || (Xs.add(e), e.element?.classList.add("trpg-main"), Zs(e)));
	});
	let e = 0;
	addEventListener("resize", () => {
		clearTimeout(e), e = setTimeout(() => {
			for (let e of Bs.foundry.applications.instances.values()) e.rendered && Xs.has(e) && Zs(e);
		}, 150);
	});
}
async function $s(e, t) {
	Qs();
	let n = [Bs.game.system, ...Bs.game.modules.filter((e) => e.active)].flatMap((e) => [...e.styles ?? []].map((e) => String(e.src ?? e))), r = [...e.styles, ...n].map((e) => {
		let n = new URL(e, location.href);
		return (Fs(t, n) ?? n).href;
	}), i = new Set(e.styles.map((e) => new URL(e, location.href).href)), a = r.map(async (e) => {
		if (await Us(e), i.has(e)) return;
		let t = [...document.styleSheets].find((t) => t.href === e);
		t && (Gs(t.cssRules), Ks(t));
	}), o = document.createElement("style");
	o.dataset.trpgTheme = "build", o.textContent = Vs(), document.head.append(o), new MutationObserver(() => {
		document.head.lastElementChild !== o && document.head.append(o);
	}).observe(document.head, { childList: !0 }), await Promise.all(a);
}
// src/rules/kernel/frame/main.ts
var $ = globalThis, ec = new URLSearchParams(location.search).get("frame") ?? "", tc = $.__trpgFrameErrors ?? [];
async function nc(e) {
	let t = await fetch(new URL(e, location.href));
	if (!t.ok) throw Error(`${t.status}: ${e}`);
	return t.text();
}
async function rc(e) {
	let t = await ie({
		op: "file",
		path: `packs/${e}.json`
	});
	if (typeof t != "string") throw Error(`Pack is not available: ${e}`);
	return JSON.parse(t);
}
var ic;
async function ac(e) {
	if (ic) throw Error("Kernel is already booted");
	let t = [], { foundry: n, Hooks: r } = $;
	T(e.seed ?? "kernel"), Is(e.moduleRoots), $.release = new n.config.ReleaseData(e.release);
	let i = se(e);
	$.packages = {
		System: new n.utils.Collection([[i.system.id, new n.packages.System(i.system)]]),
		Module: new n.utils.Collection(i.modules.map((e) => [e.id, new n.packages.Module(e)]))
	};
	let a = $.io({
		autoConnect: !1,
		forceNew: !0
	});
	ic = {
		...ue(a, {
			userId: e.userId,
			worldTime: e.worldTime,
			readPack: rc,
			readText: nc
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
	}, $.game.nue && ($.game.nue.initialize = () => void 0), $.game.settings.storage.get("client").setItem("core.noCanvas", "true"), e.display && $.game.settings.storage.get("client").setItem("core.uiConfig", Hs), await lc(`systems/${i.system.id}/dnd5e.js`);
	for (let e of i.modules) for (let t of e.esmodules ?? []) await Je(new URL(t, location.href));
	r.once("init", Qr), r.once("setup", () => {
		$.CONFIG.DND5E?.calendar && ($.CONFIG.DND5E.calendar.application = null), Ee();
	}), await $.game.initialize(), e.display && await $s(e.display, e.moduleRoots);
	let c = Date.now() + 3e4;
	for (; i.modules.some((e) => e.id === "plutonium") && typeof $.game.modules.get("plutonium")?.api != "object";) {
		if (Date.now() > c) throw Error("Plutonium API was not ready within 30 seconds");
		await new Promise((e) => setTimeout(e, 50));
	}
	return oc();
}
function oc() {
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
		errors: [...tc]
	};
}
function sc(e) {
	return (e ? e.map((e) => $.game.actors.get(e)).filter(Boolean) : $.game.actors.contents).map((e) => ({
		source: e.toObject(),
		system: e.system.toObject(!1),
		name: e.name,
		validation: e.validationFailures
	}));
}
var cc = {
	...As,
	boot: ac,
	loadBrews: Ns,
	status: oc,
	preparedActors: sc,
	presentActorIds: () => [...$.game.actors.keys()],
	reserveActorIds: (e) => {
		if (!ic) throw Error("Kernel is not booted");
		ic.reserve(e);
	},
	changes: () => ic?.changes ?? [],
	calls: () => ic?.calls ?? [],
	steps: () => ic?.steps ?? []
};
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: ne,
		type: "result",
		frame: ec,
		id: t.id,
		...e
	}, location.origin), r = cc[t.fn];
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
function lc(e) {
	return new Promise((t, n) => {
		let r = document.createElement("script");
		r.src = e, r.onload = () => t(), r.onerror = () => n(Error(`Failed to load ${e}`)), document.head.append(r);
	});
}
async function uc() {
	$.SIGNED_EULA = !0, $.ROUTE_PREFIX = new URL(".", location.href).pathname.replace(/^\/+|\/+$/g, ""), $.MESSAGES = null, await import(
		/* @vite-ignore */
		new URL("scripts/foundry.mjs", location.href).href
);
	let e = {
		channel: ne,
		type: "ready",
		frame: ec,
		codeSet: "foundry",
		authorVersion: $.foundry?.CONST?.vtt ?? null,
		present: { foundry: !!$.foundry?.Game },
		errors: [...tc]
	};
	parent.postMessage(e, location.origin);
}
document.readyState === "complete" ? uc() : addEventListener("load", () => {
	uc();
}, { once: !0 });
