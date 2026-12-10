import { C as e, E as t, O as n, S as r, T as i, _ as a, a as o, b as s, f as c, g as l, h as u, i as d, j as f, m as p, n as m, o as h, p as g, r as _, s as v, t as y, v as b, x, y as S } from "./tokens-B3x70zu3.js";
import { a as C, o as w, t as T } from "./protocol-C5I08McI.js";
// src/rules/kernel/frame/request.ts
var ee = new URLSearchParams(location.search).get("frame") ?? "", te = 1, E = /* @__PURE__ */ new Map();
function ne(e) {
	return new Promise((t, n) => {
		let r = 1e6 + te++;
		E.set(r, {
			resolve: t,
			reject: n
		}), parent.postMessage({
			channel: T,
			type: "request",
			frame: ee,
			id: r,
			...e
		}, location.origin);
	});
}
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "response" || !E.has(t.id)) return;
	let n = E.get(t.id);
	E.delete(t.id), t.ok ? n.resolve(t.value) : n.reject(Error(t.error));
});
// src/rules/kernel/packages.ts
var re = [
	"esmodules",
	"scripts",
	"styles"
];
function ie(e, t) {
	let n = `${t}s/${e.id}/`, r = (e) => /^(?:[a-z]+:)?\/\//i.test(e) || e.startsWith(n) ? e : n + e.replace(/^\.?\//, ""), i = structuredClone(e);
	for (let e of re) {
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
function ae(e) {
	let { CONST: t, CONFIG: n, foundry: r } = globalThis, i = ie(e.system, "system"), a = e.modules.map((e) => ({
		...ie(e, "module"),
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
function D(e, t) {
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
var oe = 0;
async function se(e = 2e3) {
	let t = Date.now() + e, n = 0;
	for (; n < 2 && Date.now() < t;) await new Promise((e) => setTimeout(e, 0)), n = oe === 0 ? n + 1 : 0;
}
function ce(e, t) {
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
			return i.map((e) => D(e, t.indexFields));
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
			oe++, e.then((e) => s(t(e)), (e) => s({ error: { message: e.message } })).finally(() => {
				oe--;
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
var le = null, ue = null;
function de(e, t) {
	return ue ? ue(e, t) : t();
}
function fe(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return t >>> 0;
}
function pe(e) {
	le = e.crypto.getRandomValues.bind(e.crypto);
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
	}), ue = async (e, n) => {
		let r = t;
		t = fe(e);
		try {
			return await n();
		} finally {
			t = r;
		}
	}, (e) => {
		t = fe(e);
	};
}
function me() {
	let e = /* @__PURE__ */ new Uint32Array(4);
	return le ? le(e) : crypto.getRandomValues(e), Array.from(e, (e) => e.toString(16).padStart(8, "0")).join("");
}
// src/rules/kernel/frame/seed.ts
var he = pe(globalThis);
function ge() {
	return me();
}
function _e(e) {
	he(e);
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
}, Se = globalThis, Ce = /* @__PURE__ */ new WeakMap(), we = !1, Te = (e) => e?.documentName === "Actor";
function Ee(e, t, n) {
	let r = String(t.effect?.uuid ?? ""), i = String(t.key ?? ""), a = Ce.get(e);
	a || Ce.set(e, a = /* @__PURE__ */ new Map()), a.has(`${r}|${i}`) || a.set(`${r}|${i}`, {
		actor: e.id,
		effect: r,
		key: i,
		value: t.value,
		rule: n.rule,
		reason: n.reason,
		affects: i
	});
}
function De() {
	if (we) return;
	let e = Se.CONFIG?.ActiveEffect?.documentClass, t = Se.CONFIG?.Actor?.documentClass;
	if (!e || !t) return;
	we = !0;
	let n = t.prototype.applyActiveEffects;
	t.prototype.applyActiveEffects = function(e, ...t) {
		return (e === "initial" || e === void 0) && Ce.set(this, /* @__PURE__ */ new Map()), n.call(this, e, ...t);
	};
	let r = e.applyChange;
	e.applyChange = function(e, t, ...n) {
		let i = Te(e) && t?.effect ? be.find((e) => e.test(String(t.key ?? ""))) : void 0;
		return i && Ee(e, t, {
			rule: i.id,
			reason: i.reason
		}), r.call(this, e, t, ...n);
	};
	let i = e._applyChangeUnguided;
	e._applyChangeUnguided = function(e, t, ...n) {
		return Te(e) && t?.effect && Se.foundry.utils.getProperty(e, t.key) === void 0 && !be.some((e) => e.test(String(t.key ?? ""))) && Ee(e, t, xe), i.call(this, e, t, ...n);
	};
}
function Oe(e) {
	return De(), Ce.has(e) || e.reset(), [...Ce.get(e)?.values() ?? []];
}
// src/rules/kernel/frame/commands-items.ts
var ke = globalThis;
function Ae(e) {
	return !e || e.max === void 0 || e.max === null || e.max === "" ? null : {
		value: e.value ?? null,
		max: e.max ?? null,
		spent: e.spent ?? null
	};
}
function je(e) {
	return {
		id: e.id,
		name: e.name,
		type: e.type,
		equipped: "equipped" in e.system ? e.system.equipped : null,
		attuned: "attuned" in e.system ? e.system.attuned : null,
		attunement: e.system.attunement ?? null,
		uses: Ae(e.system.uses),
		activities: e.system.activities ? [...e.system.activities].map((e) => ({
			id: e.id,
			name: e.name,
			type: e.type,
			uses: Ae(e.uses)
		})) : []
	};
}
function Me(e) {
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
function Ne(e) {
	return e.map((e) => ({
		formula: e.formula ?? null,
		total: e.total ?? null,
		dice: e.dice?.map((e) => ({
			faces: e.faces,
			results: e.results?.map((e) => e.result)
		})) ?? []
	}));
}
function Pe(e, t) {
	let n = (e, n) => t(e).items.get(n, { strict: !0 });
	return {
		equip: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.equipped": !!a }), {
				item: je(o),
				actor: Me(e)
			};
		}, [r]),
		attune: (r, i, a) => e([], async () => {
			let e = t(r), o = n(r, i);
			return await o.update({ "system.attuned": !!a }), {
				item: je(o),
				actor: Me(e)
			};
		}, [r]),
		useItem: (t, r, i = [], a = null) => {
			let o = [], s = ke.ui?.notifications, c = s?.error;
			return s && c && (s.error = function(e, ...t) {
				return o.push(String(e)), c.call(this, e, ...t);
			}), e(i, async () => {
				let e = n(t, r), i, s = null;
				if (a) {
					if (s = e.system.activities?.get(a), !s) throw Error(`Item has no activity: ${a}`);
					i = await s.use({}, { configure: !1 }, { create: !1 });
				} else i = await e.use({}, { configure: !1 }, { create: !1 });
				return {
					item: je(e),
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
				})) : ke.foundry.utils.isEmpty(n.updates) || (await t.update(n.updates), i.push({
					id: t.id,
					name: t.name,
					updates: n.updates,
					rolls: Ne(n.rolls ?? [])
				})));
			}
			return {
				period: r,
				items: i,
				actor: Me(e)
			};
		}, [n]),
		filterItems: (n, r) => e([], async () => {
			let e = t(n).sheet;
			if (!e?._filterChildren) throw Error(`人物 ${n} 没有官方人物表单实例`);
			return { ids: e._filterChildren("items", new Set(r)).map((e) => e.id) };
		}),
		splitStack: (r, i, a) => e([], async () => (await n(r, i).system.split(a), { actor: Me(t(r)) }), [r]),
		createScroll: (r, i, a) => e([], async () => {
			let e = t(r), o = await ke.CONFIG.Item.documentClass.createScrollFromSpell(n(r, i), {}, { dialog: !1 });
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
				actor: Me(e)
			};
		}, [r]),
		duplicateItem: (r, i, a) => e([], async () => ({
			created: (await n(r, i).clone({
				name: a,
				"flags.tavern-trpg.named": !0
			}, { save: !0 }))?.id ?? null,
			actor: Me(t(r))
		}), [r]),
		convertCurrency: (n) => e([], async () => {
			let e = t(n);
			return await ke.dnd5e.applications.CurrencyManager.convertCurrency(e), { currency: e.system.currency };
		}, [n])
	};
}
// src/rules/kernel/frame/author-classes.ts
var Fe = [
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
], Ie;
function Le() {
	return Ie ??= (async () => {
		let e = await (await fetch(new URL("modules/plutonium/js/Bundle.js", document.baseURI))).text(), t = Object.getPrototypeOf(async () => void 0).constructor, n = await new t(`${e}\n;return { ${Fe.join(", ")} };`)();
		return n.Config._CONFIG_TEMP = {
			dataSources: { baseSiteUrl: new URL(".", document.baseURI).href },
			misc: { rulesVersion: "classic" }
		}, n.ConfigConsts.prePreInit({ implRegistryImportList: n.ImplementationRegistryImportList.get() }), n.Config._CONFIG = n.Config.api_getDefaults(), n.Config._CONFIG_PLAYER = n.Config._getDefaultPlayerConfig(), n.Vetools.prePreInit_preConfig(), n.VetoolsLinks.prePreInit_postConfig(), n.Vetools.prePreInit_postConfig(), n.UtilDamageTypes.init(), n.Dnd5eUtil.init(), n.Vetools.init(), n.SideDataInterfaces.init(), n;
	})();
}
var Re = globalThis, ze;
function Be() {
	return ze ??= (async () => {
		let e = (await Re.game.modules.get("plutonium")?.api?.importer?.pGetImporter?.({ prop: "item" }))?.constructor?._DataConverter;
		if (!e?._getWeaponIdKey) throw Error("作者物品转换类不可用（Plutonium 物品导入器）");
		let t = Re.Parser, n = (Re.game?.settings?.get?.("dnd5e", "rulesVersion") === "modern" ? [
			t.SRC_XPHB,
			t.SRC_XDMG,
			t.SRC_PHB,
			t.SRC_DMG
		] : [
			t.SRC_PHB,
			t.SRC_DMG,
			t.SRC_XPHB,
			t.SRC_XDMG
		]).map((e) => String(e).toLowerCase()), r = Re.Renderer.get().baseUrl, [i, a] = await Promise.all([Re.DataUtil.loadJSON(`${r}data/items-base.json`), Re.DataUtil.loadJSON(`${r}data/items.json`)]), o = [...i?.baseitem ?? [], ...a?.item ?? []].filter((e) => n.includes(String(e.source).toLowerCase())).sort((e, t) => n.indexOf(String(e.source).toLowerCase()) - n.indexOf(String(t.source).toLowerCase())), s = /* @__PURE__ */ new Map();
		for (let t of o) {
			let n = String(t.name).toLowerCase(), r = {
				propDroppable: "item",
				source: String(t.source),
				hash: Re.UrlUtil.URL_TO_HASH_BUILDER[Re.UrlUtil.PG_ITEMS](t)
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
var Ve = globalThis;
function He(e) {
	let t = e.system.spells;
	return t ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, {
		value: t.value ?? null,
		max: t.max ?? null,
		level: t.level ?? null,
		type: t.type ?? null
	}])) : null;
}
function Ue(e) {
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
function We(e) {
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
function Ge(e) {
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
function Ke(e) {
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
function qe(e, t) {
	let n = null, r = () => n ?? Ve.game.combat, i = () => {
		let e = r();
		if (!e) throw Error("No active combat");
		return e;
	};
	return {
		combatStart: (t, r = []) => e(r, async () => {
			let e = await Ve.CONFIG.Combat.documentClass.create({
				name: "Kernel encounter",
				combatants: t.map((e) => ({ actorId: e }))
			});
			return await e.rollInitiative(e.combatants.map((e) => e.id), { dialog: !1 }), await e.startCombat(), n = e, Ge(e);
		}, t),
		combatNext: (t = []) => e(t, async () => {
			let e = i();
			return await e.nextTurn(), Ge(e);
		}),
		combatEnd: () => e([], async () => {
			let e = i();
			await e.endCombat();
			let t = Ge(e);
			return n = null, t;
		}),
		cast: (n, r, i, a = [], o = {}) => e(a, async () => {
			let e = t(n), a = e.items.get(r, { strict: !0 }), s = a.system.activities?.get(i);
			if (!s) throw Error(`Item has no activity: ${i}`);
			let c = await s.use(o, { configure: !1 }, { create: !1 });
			return {
				item: je(a),
				activity: {
					id: s.id,
					name: s.name,
					type: s.type
				},
				slots: He(e),
				concentration: Ue(e),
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
			return await e.toggleStatusEffect(r, { active: i }), We(e);
		}, [n]),
		concentrationCheck: (n, r, i = []) => e(i, async () => {
			let e = t(n);
			if (!e.concentration?.effects?.size) return {
				dc: null,
				skipped: "not concentrating",
				concentration: Ue(e)
			};
			let i = e.getConcentrationDC(r), a = await e.rollConcentration({ target: i }, { configure: !1 }, { create: !1 }), o = a?.[0] ?? null, s = o ? o.total >= i : null;
			return s === !1 && await e.endConcentration(), {
				dc: i,
				success: s,
				rolls: (a ?? []).map(Ke),
				concentration: Ue(e)
			};
		}, [n]),
		concentration: (n) => e([], async () => Ue(t(n)), [n])
	};
}
// src/rules/kernel/frame/plutonium-build.ts
var Je = "13b1a03b99eab99f4b078e11075c7092c175a365d076d5319914f376c583e245", Ye = /* @__PURE__ */ "Charactermancer_FeatureOptionsSelect.Charactermancer_AdditionalFeatsSelect.StatGenUtilAdditionalFeats.DataPrimerFauxFeatureClassSubclassFeat.DataPrimerFauxFeatureClassSubclassOptionalfeature.UtilDataConverter.Config.Charactermancer_AvailableProficiencyManager.CharactermancerFeatureSubCompManagerProficiencyOtherBase.Charactermancer_ItemMasteries_Util.Charactermancer_Class_Util.Charactermancer_OtherProficiencySelect.Charactermancer_ExpertiseSelect.Charactermancer_ImmResVulnSelect.UtilAdvancementsEntry.UtilAdvancements.ComponentUiUtil.veE.EQUIPMENT_TYPE_EXPANDERS.UtilEntityItem.UtilApplications.InputUiUtil.EquipmentApp.ActorAbilityScoreIncrease.UtilEntityBackgroundFeature.UtilsEntityBackground.CompendiumCacheUtil.VET_SIZE_TO_ABV.DataConverterRace.SheetLevelUpButtonManager.DataPrimer.Charactermancer_Class_ProficiencyImportModeSelect.ConfigConsts.UtilDocumentItem.Charactermancer_Spell_Modal.Charactermancer_Spell_Util.DataConverter.Vetools.UtilsFoundryItem".split("."), O = null;
async function Xe(e) {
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
	w(n) === Je ? O = (await Ze(n, e, `\nexport const buildAdapter = { ${Ye.join(", ")} };\n`)).buildAdapter : await import(
		/* @vite-ignore */
		r.href
);
}
async function Ze(e, t, n = "") {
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
var Qe = "tavern-trpg-assistant", $e = "automaticTraitOrigins";
function et(e) {
	return e.flags?.[Qe]?.[$e] ?? {};
}
function tt(e) {
	let t = e.flags?.[Qe];
	t && $e in t && (delete t[$e], Object.keys(t).length || delete e.flags[Qe]);
}
var nt = (e = []) => [...e].sort(), rt = (e) => C({
	type: e.type,
	level: e.level ?? 0,
	restriction: e.classRestriction || null,
	name: e.name ?? "",
	hint: e.hint ?? "",
	mode: e.configuration?.mode ?? "default",
	grants: nt(e.configuration?.grants),
	allowReplacements: !!e.configuration?.allowReplacements,
	choices: (e.configuration?.choices ?? []).map((e) => [e.count ?? 1, nt(e.pool)])
});
async function it(e) {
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
						input: C(t)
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
				signature: rt(n)
			}) : s.delete(e);
		}
		return t;
	};
	try {
		let t = await e(), n = Object.fromEntries(Object.entries(t.system?.advancement ?? {}).flatMap(([e, t]) => {
			let n = s.get(e);
			return n && n.signature === rt(t) ? [[e, n.origin]] : [];
		}));
		return tt(t), Object.keys(n).length && (t.flags ??= {}, t.flags[Qe] ??= {}, t.flags[Qe][$e] = n), t;
	} finally {
		n.getGenericAdvancements = i, r.getAdvancementsObject = a;
	}
}
// src/rules/kernel/frame/importer.ts
var at = globalThis, ot = {
	skillsChosenFvtt: [],
	languagesChosenFvtt: [],
	armorProficienciesChosenFvtt: [],
	weaponProficienciesChosenFvtt: [],
	toolProficienciesChosenFvtt: []
};
function st() {
	let e = at.foundry?.documents?.collections?.CompendiumCollection;
	if (e?.prototype && !e.prototype.getDocuments.__seeded) for (let t of ["getDocuments", "getDocument"]) {
		let n = e.prototype[t], r = function(...e) {
			return de(`pack:${this.collection}:${t}:${JSON.stringify(e)}`, () => n.apply(this, e));
		};
		r.__seeded = !0, e.prototype[t] = r;
	}
}
var ct = Promise.resolve();
function k(e, t) {
	let n = ct.then(() => lt(e, t));
	return ct = n.then(() => void 0, () => void 0), n;
}
async function lt(e, t) {
	st();
	let n = at.game.modules.get("plutonium")?.api;
	if (!n?.importer) throw Error("Plutonium importer is not available");
	let r = await n.importer.pGetImporter({ prop: e });
	if (!r) throw Error(`No Plutonium importer for ${e}`);
	let i = async () => {
		let i = structuredClone(t), a = new n.importer.ImportOpts({ isTemp: !0 }), o = (e === "class" && r.pImportEntryClass ? await r.pImportEntryClass(i, a) : await r.pImportEntry(i, a, structuredClone(ot)))?.imported?.[0]?.document ?? null;
		if (!o) throw Error(`Plutonium import failed for ${t?.name ?? e}`);
		return o.toObject ? o.toObject() : o;
	};
	return _e(ve(e, t)), await i(), _e(ve(e, t)), it(i);
}
async function ut(e) {
	return (await dt(e)).map((e) => e.prop);
}
async function dt(e) {
	let t = at.game.modules.get("plutonium")?.api;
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
async function ft(e, t, n) {
	let r = await o(e, t);
	if (r.problems.length) return {
		view: null,
		choices: {},
		problems: r.problems
	};
	let i = e.toObject();
	return await pt(e, n), {
		view: i,
		choices: r.choices,
		problems: []
	};
}
async function pt(e, t) {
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
var mt = globalThis;
function ht(e) {
	return Object.fromEntries(Object.entries(e.abilities ?? {}).map(([e, t]) => [e, {
		value: t.value ?? null,
		mod: t.mod ?? null,
		save: t.save?.value ?? t.save ?? null,
		proficient: t.proficient ?? null
	}]));
}
function gt(e) {
	return Object.fromEntries(Object.entries(e.skills ?? {}).map(([e, t]) => [e, {
		total: t.total ?? null,
		passive: t.passive ?? null,
		proficient: t.proficient ?? null
	}]));
}
function _t(e) {
	return e ? Array.isArray(e) ? e : typeof e[Symbol.iterator] == "function" ? [...e] : Object.values(e) : [];
}
function vt(e) {
	return {
		id: e.id ?? e._id ?? null,
		name: e.name,
		type: e.type,
		activities: _t(e.system?.activities).map((e) => ({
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
function yt(e) {
	let t = e.toObject ? e.toObject() : e, n = e.system ?? t.system ?? {}, r = e.items?.contents ?? e.items ?? t.items ?? [];
	return {
		name: e.name ?? t.name,
		type: e.type ?? t.type,
		ac: n.attributes?.ac?.value ?? null,
		hp: n.attributes?.hp ? {
			value: n.attributes.hp.value ?? null,
			max: n.attributes.hp.max ?? null
		} : null,
		abilities: ht(n),
		skills: gt(n),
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
		items: [...r].map(vt),
		validation: e.validationFailures ?? []
	};
}
async function bt(e) {
	let t = await k("monster", e);
	return {
		status: "complete",
		entity: {
			name: e.name,
			source: e.source
		},
		...yt(t)
	};
}
function xt(e) {
	return {
		importMonster: (t) => e([], async () => bt(t)),
		importMonsters: (t) => e([], async () => {
			let e = [];
			for (let n of t) try {
				e.push(await bt(n));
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
			let n = mt.CONFIG.Actor.documentClass, r = t.id ? await n.create({
				...e,
				_id: t.id,
				name: t.name
			}, { keepId: !0 }) : await n.create({
				...e,
				name: t.name
			}), i = r.toObject();
			return await pt(r, t.state), {
				status: "complete",
				id: r.id,
				...yt(r),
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
			let n = await mt.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				...yt(n)
			};
		}),
		importMonsterActor: (t) => e([], async () => {
			let e = await k("monster", t);
			delete e._id;
			for (let t of e.items ?? []) delete t._id;
			for (let t of e.effects ?? []) delete t._id;
			let n = await mt.CONFIG.Actor.documentClass.create(e);
			return {
				status: "complete",
				id: n.id,
				...yt(n)
			};
		})
	};
}
// src/rules/kernel/frame/system-text.ts
var St = globalThis, Ct = null, wt = /* @__PURE__ */ new Map(), Tt = (e) => e.trim().toLowerCase();
function Et() {
	let e = St.game.i18n;
	if (Ct === e) return;
	Ct = e, wt.clear();
	let t = (e, n = []) => {
		for (let [r, i] of Object.entries(e ?? {})) {
			let e = [...n, r];
			if (typeof i == "string") {
				let t = Tt(i);
				wt.set(t, [...wt.get(t) ?? [], e.join(".")]);
			} else i && typeof i == "object" && t(i, e);
		}
	};
	t(e.translations), t(e._fallback);
}
function A(e, t) {
	Et();
	let n = St.game.i18n, r = (t ? [t] : [...new Set(wt.get(Tt(e)) ?? [])]).filter((e) => n.has(e)), i = new Set(r.map((e) => n.localize(e)));
	if (r.length && i.size === 1) return {
		$t: "system",
		key: r[0],
		text: e
	};
	let a = e.split("、");
	return a.length > 1 ? S(a.map((e) => A(e)), "、") : u(e, null);
}
function Dt(e) {
	return {
		$t: "system",
		key: `TRPGAssistant.UpstreamText.${w(Tt(e)).slice(0, 24)}`,
		text: e
	};
}
function j(e) {
	let t = St.game.i18n;
	return t.has(e) ? {
		$t: "system",
		key: e,
		text: t.localize(e)
	} : null;
}
function Ot(e, t) {
	return e.reduceRight((e, n) => ({
		$t: "system",
		key: n,
		text: t,
		...e ? { fallback: e } : {}
	}), null);
}
var kt = "TRPGAssistant.UpstreamSource.", At = null, jt = [];
function Mt() {
	let e = St.game.i18n;
	if (At === e) return jt;
	At = e;
	let t = St.foundry?.utils?.flattenObject?.(e.translations ?? {}) ?? {};
	return jt = Object.entries(t).filter(([e, t]) => e.startsWith(kt) && typeof t == "string" && t.includes("{}")).map(([e, t]) => ({
		key: `TRPGAssistant.UpstreamText.${e.slice(29)}`,
		pattern: RegExp(`^${String(t).trim().split("{}").map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "i")
	})), jt;
}
function Nt(e) {
	let t = e.trim(), n = Dt(t);
	if (St.game.i18n.has(n.key)) return n;
	for (let e of Mt()) {
		let n = e.pattern.exec(t);
		if (n && St.game.i18n.has(e.key)) return {
			$t: "system",
			key: e.key,
			text: t,
			args: n.slice(1).map((e) => p(e))
		};
	}
	return A(t);
}
var M = (e) => typeof e == "string" && e.trim() ? Nt(e) : null, Pt = globalThis, Ft = (e) => e ? Pt.game.i18n.localize(e) : null, It = (e) => {
	let t = [...new Set(e.filter((e) => !!e))];
	return t.length ? t.join("、") : null;
};
function Lt(e) {
	let t = Pt.CONFIG?.DND5E?.[e] ?? {}, n = (e) => Ft(typeof e == "string" ? e : e?.label) ?? "";
	return Object.fromEntries(Object.entries(t).map(([e, t]) => [e, n(t) || e]));
}
function Rt(e) {
	return Ft(e ? Pt.CONFIG?.DND5E?.traits?.[e]?.labels?.title : void 0);
}
function zt(e) {
	return e && e !== "default" ? Ft(Pt.CONFIG?.DND5E?.traitModes?.[e]?.label) : null;
}
function Bt(e) {
	let t = Pt.dnd5e?.documents?.Trait;
	if (!e?.length || !t) return null;
	let n = e.join(".");
	return Object.keys(Pt.CONFIG?.DND5E?.traits ?? {}).find((e) => t.actorKeyPath(e) === n) ?? null;
}
function Vt(e) {
	let t = Bt(e);
	if (t) return Rt(t);
	let n = e?.at(-1), r = Bt(e?.slice(0, -1));
	return r && n && Pt.CONFIG.DND5E.traits[r][n] === !0 ? zt(n) : null;
}
function Ht(e) {
	return It([...new Set([...e].map((e) => String(e).split(":")[0]).filter(Boolean))].map(Rt));
}
function Ut(e, t = [], n = []) {
	let r = e._subComps?.[0]?._getAllPossibleProps?.() ?? [];
	return Vt(e._propPathActorExistingProficiencies) || zt(e._prop) || It(r.map((n) => Vt(t.find((t) => t !== e && t._prop === n)?._propPathActorExistingProficiencies))) || Ht(n);
}
function Wt(e) {
	let t = e.configuration ?? {};
	return zt(t.mode) || (t.type ? Rt(t.type) : Ht([...t.grants ?? [], ...[...t.choices ?? []].flatMap((e) => [...e?.pool ?? []])]));
}
// src/rules/kernel/frame/asi.ts
var Gt = globalThis;
function Kt(e) {
	let t = e.configuration ?? {}, n = Number(t.points) || 0;
	return {
		points: n,
		cap: Number(t.cap) || n,
		fixed: Object.fromEntries(Object.entries(t.fixed ?? {}).filter(([, e]) => e)),
		locked: /* @__PURE__ */ new Set([...t.locked ?? []])
	};
}
function qt(e, t) {
	let n = Kt(e), r = {}, i = 0;
	for (let [e, a] of Object.entries(t ?? {})) if (a) {
		if (!Number.isInteger(a) || a < 0 || a > n.cap || n.locked.has(e) || !(e in (Gt.CONFIG?.DND5E?.abilities ?? {}))) return null;
		r[e] = a, i += a;
	}
	return i <= n.points ? r : null;
}
function Jt(e, t) {
	let n = Kt(e);
	if (!n.points) return null;
	let r = qt(e, t?.chosen) ?? {}, i = n.points - Object.values(r).reduce((e, t) => e + t, 0), a = Lt("abilities");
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
function Yt(e, t) {
	if (t.assignments && !t.chosen) return {
		type: "asi",
		assignments: t.assignments
	};
	let n = qt(e, t.chosen);
	if (!n) return null;
	let r = { ...Kt(e).fixed };
	for (let [e, t] of Object.entries(n)) r[e] = (r[e] ?? 0) + t;
	return {
		type: "asi",
		assignments: r
	};
}
// src/rules/kernel/frame/actor-types.ts
var Xt = globalThis, Zt = "character";
async function Qt(e, t) {
	let n = Object.keys(Xt.game.system?.documentTypes?.Actor ?? {}), r = (e) => {
		let t = Xt.CONFIG?.Actor?.typeLabels?.[e] ?? `TYPES.Actor.${e}`;
		return Xt.game.i18n?.localize?.(t) ?? e;
	}, i = await dt([e]), a = /* @__PURE__ */ new Set();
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
		build: Zt
	};
}
// src/rules/kernel/frame/commands-restore.ts
async function $t(e, t, n = []) {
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
var en = globalThis;
async function tn(e) {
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
async function nn(e) {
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
		let e = en.game.packs.get("dnd5e.subclasses");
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
		for (let n of Object.keys(e.actor?.system?.abilities ?? t.actor?.system?.abilities ?? en.CONFIG?.DND5E?.abilities ?? {})) {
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
var N = globalThis, rn = (e) => N.DataUtil.proxy.getUid("item", e), an = (e, t, n) => s(e, {
	propDroppable: "item",
	source: t,
	hash: n
}), on = (e) => {
	let [t, n] = e.split("|");
	return N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS]({
		name: t,
		source: n
	});
}, sn = (e) => {
	let t = N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS](e);
	return {
		uid: rn(e),
		name: an(e.name, e.source, t),
		source: e.source,
		hash: t
	};
}, cn = (e) => N.Renderer.stripTags(e).toTitleCase(), ln = [
	"pCacheAndGetAllSite",
	"pCacheAndGetAllPrerelease",
	"pCacheAndGetAllBrew"
], un = null;
function dn() {
	if (un) return un;
	let e = Promise.all(ln.map(async (e) => await N.DataLoader[e]("item") ?? [])).then((e) => e.flat());
	return un = e, e.catch(() => {
		un === e && (un = null);
	}), e;
}
var fn = [
	"getAdditionalDataCompendiums",
	"getReplacementDataCompendiums",
	"getActorItemImageCompendiums"
], pn = [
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
], mn = async () => {
	let e = await dn(), t = O?.CompendiumCacheUtil, n = /* @__PURE__ */ new Map();
	for (let e of pn) for (let r of fn) for (let i of t?.[r]?.({ entityType: e }) ?? []) n.set(i.collection, i);
	for (let e of n.values()) await new Promise((e) => setTimeout(e, 0)), await t.pGetCompendiumData(e, { isContent: !0 });
	return e.length;
}, hn = (e) => {
	let t = O?.EQUIPMENT_TYPE_EXPANDERS;
	return t && Object.hasOwn(t, e) ? t[e] : null;
};
function gn(e) {
	let t = `TRPGAssistant.EquipmentType.${e}`, n = N.game.i18n.localize(t);
	return n === t ? u(String(hn(e)?.name ?? e), null) : A(n);
}
async function _n(e) {
	let t = hn(e);
	if (!t) return [];
	let n = (await dn()).filter((e) => O.UtilEntityItem.isStartingEquipmentItem(e));
	return t._getAvailableItems({ itemDatas: n }).sort((e, t) => String(e.name).localeCompare(String(t.name))).map(sn);
}
var vn = (e) => {
	let t = e?.startingEquipment;
	return Array.isArray(t) ? t : Array.isArray(t?.defaultData) ? t.defaultData : [];
};
function yn(e) {
	let t = e?.startingEquipment?.goldAlternative;
	if (!t) return null;
	let n = /{@dice ([^|]+)/.exec(t);
	return n ? n[1].replace(/×/g, "*") : Number.isNaN(Number(`${t}`.trim())) ? null : `${t}`.trim();
}
async function bn(e) {
	let t = async (e) => {
		let [t, n] = e.split("|"), r = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, on(e));
		return {
			uid: e,
			name: an(r?.name ?? t, r?.source ?? n, on(e)),
			source: r?.source ?? n,
			hash: on(e),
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
		...e.displayName ? { displayName: l(cn(e.displayName)) } : {},
		...e.containsValue ? { cp: e.containsValue } : {}
	};
	let n = e.equipmentTypes ?? (e.equipmentType ? [e.equipmentType] : []);
	if (n.length) {
		if (!n.every(hn)) return { unsupported: n.filter((e) => !hn(e)).join("、") };
		let t = /* @__PURE__ */ new Set(), r = (await Promise.all(n.map(_n))).flat().filter((e) => !t.has(e.uid) && !!t.add(e.uid));
		return r.length ? {
			raw: e,
			kind: "category",
			quantity: e.quantity || 1,
			types: n,
			typeNames: n.map(gn),
			candidates: r
		} : null;
	}
	return e.special ? {
		raw: e,
		kind: "special",
		quantity: e.quantity || 1,
		text: l(cn(e.special)),
		...e.containsValue ? { cp: e.containsValue } : {}
	} : e.value ? {
		raw: e,
		kind: "value",
		quantity: 1,
		cp: e.value
	} : { unsupported: JSON.stringify(e).slice(0, 120) };
}
async function xn(e) {
	let t = [], n = [], i = vn(e.entry);
	for (let a = 0; a < i.length; a++) {
		let o = [];
		for (let [t, s] of Object.entries(i[a])) {
			let i = await Promise.all(s.map(bn));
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
	let a = yn(e.entry);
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
function Sn(e, t, n = /* @__PURE__ */ new Set()) {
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
	return vn(e.entry).forEach((e, r) => {
		let o = Object.keys(e), s = t?.choice?.[String(r)] ?? (o.length === 1 ? o[0] : void 0);
		s !== void 0 && Array.isArray(e[s]) && e[s].forEach((e, o) => {
			if (typeof e == "string") return a(e, void 0, 1);
			if (e.item) return e.containsValue && !n.has(e.item) && (i += e.containsValue), a(e.item, void 0, e.quantity || 1, e.displayName ? cn(e.displayName) : void 0);
			if (e.equipmentType || e.equipmentTypes) for (let n = 0; n < (e.quantity || 1); n++) {
				let e = t?.pick?.[`${r}.${s}.${o}.${n}`];
				e && a(e, void 0, 1);
			}
			else {
				if (e.special) return e.containsValue && (i += e.containsValue), a(void 0, cn(e.special), e.quantity || 1);
				e.value && (i += e.value);
			}
		});
	}), {
		granted: r,
		cp: i
	};
}
function Cn(e) {
	let t = N.CONFIG.DND5E.currencies, n = t.cp?.conversion ?? 100, r = Object.entries(t).filter(([, e]) => e.conversion != null && e.conversion > 0).map(([e, t]) => ({
		coin: e,
		mult: t.conversion / n
	})).sort((e, t) => t.mult - e.mult), i = N.CurrencyUtil.doSimplifyCoins({ cp: e }, { currencyConversionTable: r });
	return Object.fromEntries(Object.keys(t).map((e) => [e, i[e] || 0]));
}
async function wn(e, t, n = {}) {
	let r = [], i = [], a = [], o = 0;
	for (let s of e) {
		let { granted: e, cp: c } = Sn(s, t[s.refKey], new Set(n[s.refKey] ?? []));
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
			else if (e = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, on(t.uid)), !e) {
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
		currency: o > 0 ? Cn(o) : null,
		skipped: a
	};
}
async function Tn(e, t, n = {}) {
	let r = [], i = 0;
	for (let a of e) {
		let { granted: e, cp: o } = Sn(a, t[a.refKey], new Set(n[a.refKey] ?? []));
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
			let e = await N.DataLoader.pCacheAndGetHash(N.UrlUtil.PG_ITEMS, on(t.uid)), n = e ? N.UrlUtil.URL_TO_HASH_BUILDER[N.UrlUtil.PG_ITEMS](e) : void 0;
			s.push(e ? {
				uid: t.uid,
				name: an(e.name, e.source, n),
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
		currency: i > 0 ? Cn(i) : null
	};
}
function En(e) {
	return {
		startingEquipment: (t) => e([], async () => ({
			sections: await Promise.all(t.map(xn)),
			coins: [...N.Parser?.COIN_ABVS ?? []]
		})),
		startingPreview: (t, n, r) => e([], async () => Tn(t, n, r))
	};
}
// src/rules/kernel/frame/author-ids.ts
var Dn = globalThis, On = /* @__PURE__ */ new Set([
	"skills",
	"tool",
	"saves"
]);
function kn(e, t) {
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
var An = /* @__PURE__ */ new Map();
async function jn(e) {
	let t = new Set(e);
	if (!t.size) return {};
	let n = O, r = Dn.dnd5e?.documents?.Trait;
	if (!n || !r) return {};
	let i = n.Charactermancer_OtherProficiencySelect, a = n.Config.getRulesVersion(), o = An.get(a);
	if (!o) {
		let e = n.Charactermancer_AvailableProficiencyManager.pGetInstance(), t = {
			manager: e,
			ids: /* @__PURE__ */ new Map()
		};
		An.set(a, t), e.catch(() => {
			An.get(a) === t && An.delete(a);
		}), o = t;
	}
	let s = {}, c = [...t].filter((e) => {
		let t = o.ids.get(e);
		return t?.length && (s[e] = t), !t;
	});
	if (!c.length) return s;
	let l = await o.manager, u = new Dn.CONFIG.Actor.documentClass({
		name: "Author ids",
		type: Zt
	});
	for (let e of c) try {
		let t = e.split(":")[0], n = r.changeKeyPath(e);
		if (!n) {
			o.ids.set(e, []);
			continue;
		}
		let a = e.split(":").pop(), c = u.clone(Dn.foundry.utils.expandObject({ [n]: On.has(t) ? 1 : [a] })), d = i.getExisting(i.getExistingFvttFromActor(c), { availableProficiencyManager: l }), f = Object.entries(d ?? {}).flatMap(([e, t]) => Object.entries(t ?? {}).filter(([e, t]) => e !== "other" && t).map(([t]) => ({
			prop: e,
			name: t
		}))).flatMap((e) => {
			let t = i._getRenderedStatic({
				...e,
				availableProficiencyManager: l
			}), n = typeof t == "string" ? kn(t, Dn.UrlUtil.PAGE_TO_PROPS ?? {}) : null;
			return n ? [n] : [];
		});
		o.ids.set(e, f), f.length && (s[e] = f);
	} catch (t) {
		console.warn("[trpg-assistant] 作者编号换不出", e, t);
	}
	return s;
}
// src/rules/kernel/frame/proficiency-text.ts
var Mn = globalThis;
function Nn(t, n, r) {
	if (Mn.Renderer.generic.getMappedAnyProficiency({
		keyAny: r.name,
		countRaw: 1
	})) return e(r.name, 1);
	let a = t.Charactermancer_OtherProficiencySelect._getRenderedStatic({
		...r,
		availableProficiencyManager: n
	}), o = typeof a == "string" ? kn(a, Mn.UrlUtil.PAGE_TO_PROPS) : null;
	return o ? s(r.name, o, !0) : i(r.name, [r.name], A(r.name));
}
function Pn(e, t, n) {
	let r = n.map((n) => Nn(e, t, n));
	return r.map((e, t) => e.$t === "value" ? {
		...e,
		group: n.filter((e, i) => e.prop === n[t].prop && r[i].$t === "value").map((e) => e.name)
	} : e);
}
// src/rules/kernel/frame/trait-plans.ts
var Fn = globalThis;
function In(e, t, n, r, i) {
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
var Ln = (e) => ({
	propDroppable: "item",
	source: e.source,
	hash: Fn.UrlUtil.URL_TO_HASH_BUILDER[Fn.UrlUtil.PG_ITEMS](e)
});
function Rn(e, t, n, r, i) {
	return (n.choose ?? []).map((n, a) => {
		if (n.fromFilter) {
			let { propState: e } = t._getPropsChooseFromFilter({
				ixChoose: a,
				ixCount: 0
			}), r = t._modalFilterItemsFvtt.getEntitiesMatchingFilterExpression({ filterExpression: n.fromFilter });
			return {
				count: n.count,
				options: r.filter((e) => !i || i.has(`${e.name}|${e.source}`.toLowerCase())).map((r) => In(t, e, {
					prop: n.prop,
					name: Fn.DataUtil.generic.getUid(r)
				}, r.name, s(r.name, Ln(r), !0)))
			};
		}
		let { propState: o } = t._getPropsChooseFrom({ ixChoose: a }), c = t._getChooseFromGroupMeta(n), l = e.ComponentUiUtil.getMetaWrpMultipleChoice(t, o, {
			count: n.count,
			...c?.valueGroups ? { valueGroups: c.valueGroups } : { values: n.from },
			fnDisplay: () => ""
		});
		r.push(l.cleanup);
		let u = c?.valueGroupsFlat ?? n.from, d = Pn(e, t._availableProficiencyManager, u);
		return {
			count: n.count,
			hints: c?.valueGroups?.map((e) => e.text).filter(Boolean),
			options: l.rowMetas.map((e, n) => In(t, e.propIsActive, !0, u[n]?.name ?? String(n + 1), d[n]))
		};
	});
}
function zn(e, t, n, r) {
	t._stgGroup = e.veE(document.createElement("div"));
	let i = [];
	return t._render_renderPtChooseAnyProficient = ({ profSet: e, propProfSet: n, propIxProps: r, fnGetValues: a }) => {
		let o = t._getProps(n, 0)[r], s = a().map((e) => In(t, o, e, e));
		i.push({
			count: Number(e[n] || 1),
			options: s
		});
	}, t._hk_ixSet_renderPts(n), r.push(() => t._lastMeta.cleanup()), i;
}
function Bn(e, t) {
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
async function Vn(e, t, n, r) {
	let i = {}, a = await n._subComps[0].pGetFormData();
	await e.Charactermancer_FeatureOptionsSelect.pDoApplyProficiencyFormDataToActorUpdate(t, i, { data: { [n._propFormDatas]: [a] } });
	let o = Fn.dnd5e.documents.Trait, s = Object.keys(Fn.CONFIG.DND5E.traits).filter((e) => Fn.foundry.utils.hasProperty(i, o.actorKeyPath(e))), c = t.clone(i), l = /* @__PURE__ */ new Set(), u = [];
	for (let e of s) {
		let n = o.actorKeyPath(e), a = Fn.foundry.utils.getProperty(i, n)?.custom;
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
async function Hn(e, t, n, r, a, o, c) {
	let l = c ? 2 : 1, u = await Vn(e, t, n, l), d = [], f = [...u.notes], p = /* @__PURE__ */ new Map();
	for (let a of r) {
		let r = /* @__PURE__ */ new Set();
		for (let o of a.options) {
			let c = o.text ?? i(o.label, a.options.map((e) => e.label), A(o.label));
			o.select();
			try {
				let i = [...(await Vn(e, t, n, l)).keys].filter((e) => !u.keys.has(e));
				if (i.length === 1) {
					let e = i[0];
					r.add(e);
					let t = p.get(e);
					p.set(e, t?.$t === "name" && c.$t === "name" ? s(o.label, [...t.ids, ...c.ids], !0) : c);
				} else o.label && f.push({
					label: o.label,
					text: c
				});
			} finally {
				o.clear();
			}
		}
		r.size >= a.count || c && !a.options.length ? d.push({
			count: a.count,
			pool: [...r].sort()
		}) : a.options.length && f.push(...a.options.filter((e) => e.label).map((e) => ({
			label: e.label,
			text: e.text ?? i(e.label, a.options.map((e) => e.label), A(e.label))
		})));
	}
	return {
		index: a,
		extended: o,
		mode: c ? u.keys.size ? "forcedExpertise" : "expertise" : "default",
		grants: [...u.keys].sort(),
		choices: d,
		names: p,
		hints: [...new Set(r.flatMap((e) => e.hints ?? []))],
		withheld: f
	};
}
async function Un(e, t, n, r, i) {
	let a = n._subComps[0];
	if (a instanceof e.Charactermancer_ImmResVulnSelect) {
		let r = Bn(e, a);
		return r ? [await Hn(e, t, n, r, 0, !1, !1)] : [];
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
			let d = o ? zn(e, a, r, l) : Rn(e, a, r, l, i);
			c.push(await Hn(e, s, n, d, t, u, o));
		} finally {
			for (let e of l) e();
		}
	}
	return c;
}
// src/rules/kernel/frame/author-text.ts
var Wn = globalThis, Gn = ["Renderer"], Kn = 8, qn = null;
function Jn() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new WeakSet(), n = (r, i) => {
		if (typeof r == "string") {
			let t = e.get(r) ?? [];
			t.push(i), e.set(r, t);
		} else if (!(!r || typeof r != "object" && typeof r != "function" || t.has(r) || i.length > Kn)) {
			t.add(r);
			for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) "value" in t && e !== "prototype" && n(t.value, [...i, e]);
		}
	};
	for (let e of Gn) n(Wn[e], [e]);
	return e;
}
function Yn(e) {
	if (!e) return null;
	qn ??= Jn();
	let t = qn.get(e);
	return t?.length === 1 ? t[0] : null;
}
// src/rules/kernel/frame/build-traits.ts
var Xn = globalThis, Zn = "P6Tr", Qn = (e) => typeof e == "string" && /^P6Tr[0-9a-f]{12}$/.test(e), $n = (...e) => Zn + C(e).slice(0, 12);
function er(e, t) {
	return de(`build-traits:check:${e?._id}`, () => tr(e, t));
}
async function tr(e, t) {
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
var nr = (e) => e.type === "Trait" && !e.configuration?.grants?.length && !e.configuration?.grants?.size && !e.configuration?.choices?.length;
async function rr(e, t, n) {
	let r = Xn.dnd5e.documents.Trait, i = Object.values(e.system?.advancement ?? {}).filter((e) => e.type === "Trait" && !nr(e) && (e.level ?? 0) === t && (!e.classRestriction || e.classRestriction === (n ? "secondary" : "primary")));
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
function ir(e, t) {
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
async function ar(e, t, n, r, i) {
	let a = e.clone(), o = new Xn.CONFIG.Item.documentClass({
		...t,
		system: {
			...t.system,
			advancement: n
		}
	}, { parent: a });
	for (let e of o.advancement.byType.Trait ?? []) {
		if (e.configuration.mode !== "default" || e.level !== i) continue;
		let t = r.previous?.find((t) => t.id === e.id)?.data, n = r.picks?.find((t) => t.id === e.id)?.value, a = await tr(e, t ?? n);
		a?.chosen.length && await e.apply(i, a);
	}
	return a;
}
var or = (e) => u(e, Yn(e)), sr = (e, t, n = []) => {
	let r = Ut(e, t, n);
	return r ? A(r) : or(String(e._title || e._subComps[0]?.modalTitle || e._prop));
}, cr = (e) => [...new Map(e.map((e) => [JSON.stringify(e), e])).values()];
function lr(e, t, n, r, i = {}) {
	return de(`build-traits:fill:${n}:${r}`, () => ur(e, t, n, r, i));
}
async function ur(e, t, n, i, a) {
	let { replay: o, picks: s, plans: c, actor: l, scope: u, expertise: d } = a;
	if (!t.entry) return [];
	let f = O;
	if (!f) return [r("当前 Plutonium 版本缺少已验证的建卡接线")];
	let p = +(t.prop === "class"), m = t.prop === "class" ? f.Charactermancer_Class_Util.getStandardProficiencies(i ? t.entry.multiclassing?.proficienciesGained ?? {} : {
		proficiency: t.entry.proficiency,
		...t.entry.startingProficiencies
	}) : structuredClone(t.entry), h = new Xn.CONFIG.Actor.documentClass({
		name: "Trait preview",
		type: Zt
	}), g = [{ entity: m }], _ = await f.Charactermancer_AvailableProficiencyManager.pGetInstance(), v = new f.Charactermancer_FeatureOptionsSelect({
		actor: h,
		optionsSet: g,
		level: p,
		modalFilterSpells: {},
		availableProficiencyManager: _
	}), y = v._subCompManagers.filter((e) => e instanceof f.CharactermancerFeatureSubCompManagerProficiencyOtherBase), b = await rr(e, p, i), x = et(t.data ?? e), w = /* @__PURE__ */ new Set(), T = [], ee = {};
	try {
		for (let _ of y) try {
			if (await _._pInitSubComp({
				ix: 0,
				selectedLinkedEntityInfos: g
			}), !_._subComps[0]) continue;
			let v = l && _._subComps[0] instanceof f.Charactermancer_ExpertiseSelect, te = v ? await ar(l, e, {
				...Object.fromEntries(Object.entries(e.system?.advancement ?? {}).filter(([e]) => !w.has(e))),
				...ee
			}, a, p) : l, E = await Un(f, h, _, te, u);
			if (!E.length) {
				T.push(sr(_, y));
				continue;
			}
			let ne = E.map(({ index: e }) => $n(n, _._prop, p, i, "author-plan", e)), re = o ?? s?.map((e) => e.id), ie = ne.findIndex((e) => re?.includes(e)), ae = ie < 0 ? 0 : ie, D = E[ae];
			if (D.extended && o && ie < 0) continue;
			let oe = E.map((e, t) => ({
				id: ne[t],
				label: e.choices.length ? S(e.choices.map((e) => r(`{0} ×${e.count}`, Ht(e.pool) ? A(Ht(e.pool)) : sr(_, y))), " + ") : Ht(e.grants) ? A(Ht(e.grants)) : sr(_, y)
			})), se = [...new Map(D.withheld.map((e) => [e.label, e])).values()].sort((e, t) => e.label.localeCompare(t.label));
			se.length && T.push(r("{0}（暂时无法加到人物卡：{1}）", sr(_, y), S(se.map((e) => e.text ?? or(e.label)), "、")));
			let ce = C(m[_._prop] || m.entryData?.[_._prop]), le = b.filter((e) => e.mode === D.mode), ue = le.filter(({ id: e }) => x[e]?.field === _._prop && x[e]?.input === ce), de = new Set(ue.flatMap((e) => e.grants)), fe = ue.flatMap((e) => e.slots), pe = de.size === D.grants.length && D.grants.every((e) => de.has(e)) && fe.length === D.choices.length && ir(D.choices, fe)?.length === 0, me = $n(n, _._prop, p, i, "origin"), he = fe.length > 0 && !pe && !D.withheld.length && (!o || o.includes(D.extended ? ne[ae] : me)), ge = he ? le.filter((e) => !ue.includes(e)) : le, _e = new Set(ge.flatMap((e) => e.grants)), ve = ge.flatMap((e) => e.slots), ye = D.grants.filter((e) => !_e.has(e)), be = he ? D.choices : ir(D.choices, ve);
			if (he && D.choices.some((e) => ve.some((t) => e.pool.some((e) => t.pool.has(e))))) {
				T.push(r("{0}（与资料附带的进阶重叠，已保留原进阶）", sr(_, y)));
				continue;
			}
			if (!be) {
				T.push(sr(_, y));
				continue;
			}
			if (!ye.length && !be.length) {
				for (let e of ue) c?.set(e.id, {
					choices: [],
					names: D.names
				});
				continue;
			}
			if (he) for (let e of ue) w.add(e.id);
			let xe = D.extended ? ne[ae] : he ? me : $n(n, _._prop, p, i);
			if (c?.set(xe, {
				choices: oe.length > 1 ? oe : [],
				names: D.names
			}), ee[xe] = {
				_id: xe,
				type: "Trait",
				level: p,
				...t.prop === "class" ? { classRestriction: i ? "secondary" : "primary" } : {},
				...he && D.hints.length ? { hint: D.hints.join("\n") } : {},
				configuration: {
					mode: D.mode,
					grants: ye,
					choices: be,
					allowReplacements: !1
				},
				value: {}
			}, v && d) {
				let t = new Xn.CONFIG.Item.documentClass({
					...e,
					system: {
						...e.system,
						advancement: { [xe]: ee[xe] }
					}
				}, { parent: te });
				d.set(xe, t.advancement.byId[xe]);
			}
		} catch (e) {
			console.warn("[trpg-assistant] 建卡进阶暂无法处理", n, _._prop, e), T.push(sr(_, y));
		}
	} finally {
		v.unregisterSourceTracking();
	}
	if (e.system) {
		let t = Object.fromEntries(Object.entries(e.system.advancement ?? {}).filter(([e, t]) => !w.has(e) && !nr(t)));
		e.system.advancement = {
			...t,
			...ee
		};
	}
	return cr(T);
}
// src/rules/kernel/frame/import-grants.ts
var dr = "tavern-trpg", fr = (e) => O.UtilDocumentItem.getNameAsIdentifier(e), pr = (e) => e.flags?.[dr]?.grants ?? [];
async function mr(e, t, n, r, i) {
	let a = r.filter((t) => {
		let n = e.items.get(t)?.type;
		return n && n !== "class" && n !== "subclass";
	});
	a.length && n.length && await e.update({ [`flags.${dr}.grants`]: [...pr(e), {
		cls: t,
		levels: [...n].sort((e, t) => e - t),
		items: a,
		...i ? { sub: i } : {}
	}] });
}
async function hr(e, t, n, r = !1, i = Infinity, a) {
	let o = pr(e), s = o.filter((e) => e.cls === t && (a === void 0 || e.sub === a) && Math.min(...e.levels) > n && Math.max(...e.levels) <= i);
	if (!s.length) return [];
	let c = [...new Set(s.flatMap((e) => e.items))].filter((t) => e.items.get(t));
	return r || (c.length && await e.deleteEmbeddedDocuments("Item", c), await e.update({ [`flags.${dr}.grants`]: o.filter((e) => !s.includes(e)) })), c;
}
// src/rules/kernel/frame/commands-level.ts
var gr = globalThis;
function _r() {
	let e = gr.dnd5e?.applications?.advancement?.AdvancementManager;
	if (!e) throw Error("dnd5e AdvancementManager is not available");
	return e;
}
function vr(e, t, n, r = {}) {
	return _r().forLevelChange(e, t, n, r);
}
function yr(e) {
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
	return t.system && "container" in t.system && (t.system.container = null), tt(t), t;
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
		if (Qn(e.id)) {
			if (s?.error || n && !s) return {
				finished: !1,
				step: {
					...Tr(o),
					error: s?.error
				}
			};
			let t = await er(a?.get(e.id) ?? e, s?.data ?? c?.value);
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
			let t = c.value?.type === "asi" ? Yt(e, c.value) : c.value;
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
		let l = (i ? await tn(o.flow) : void 0) ?? await nn(o.flow);
		l !== void 0 && (o.flow.getAutomaticApplicationValue = async () => l);
	}
	let o = new Promise((t) => {
		let n = gr.Hooks.on("dnd5e.advancementManagerComplete", (r) => {
			r === e && (gr.Hooks.off(n), t(!0));
		});
		setTimeout(() => {
			gr.Hooks.off(n), t(!1);
		}, 3e3);
	});
	await e.render();
	let s = await o;
	return s && await se(), s ? { finished: !0 } : {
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
	a !== void 0 && _e(a);
	let d = await gr.CONFIG.Actor.documentClass.create({
		...o ? { _id: o } : {},
		name: e,
		type: Zt,
		system: { details: { level: 1 } }
	}, { keepId: !!o }), f = l ? new Set(l) : void 0, p = Dr(d), m = [];
	for (let e of t) {
		let t = br(e?.data ?? e);
		gr.CONFIG.Item.dataModels[t.type]?.resetData?.(t.system);
		let n = e?.refKey ?? Sr(t), a = n ? r[n] : void 0, o = n && (!i || a?.some((e) => Qn(e.id))), l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = n ? s?.[n] : void 0, _ = o ? await lr(t, e, n, d.items.some((e) => e.type === "class"), {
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
		let v = [...a ?? [], ...n ? s?.[n] ?? [] : []].find((e) => Qn(e.id) && !(e.id in (t.system?.advancement ?? {})));
		if (v) return {
			pending: !0,
			step: {
				error: "存档中的建卡步骤已变更",
				id: v.id,
				refKey: n
			},
			built: yr(d),
			actor: d,
			initial: p,
			missingTraits: m
		};
		let y = _r().forNewItem(d, t, { automaticApplication: !0 });
		await u?.({
			manager: y,
			key: n,
			unsupported: _,
			picks: g,
			traitPlans: l,
			expertise: h
		});
		let b = await wr(y, a, {
			strict: i,
			blank: c,
			picks: g,
			expertise: h
		});
		if (!b.finished) return {
			pending: !0,
			step: b.step,
			built: yr(d),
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
			let e = await Er(vr(t(n), r, i));
			return {
				status: e.length ? "pending" : "complete",
				steps: e
			};
		}, [n]),
		levelUpApply: (n, r, i = 1, a, o) => e([], async () => {
			let e = t(n), s = e.items.get(r);
			if (!s) throw Error(`人物身上没有这件职业（${r}）`);
			let c = String(s.system?.identifier ?? ""), l = Number(s.system?.levels ?? 0) + i, u = vr(e, r, i, { automaticApplication: !0 }), d = await wr(u, a);
			return d.finished ? (i < 0 && c && await hr(e, c, l, !1, o ?? Infinity), yr(e)) : {
				kernelStatus: "pending",
				reason: u.step ? "awaiting-choice" : "advancement-manager-not-complete",
				step: d.step
			};
		}, [n]),
		captureChoices: (n) => e([], async () => {
			let e = t(n).clone(), r = {};
			for (let t of _(e)) {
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
			}), yr(e);
		}, [n]),
		createActorsFromBase: (t) => e([], async () => {
			let e = gr.CONFIG.Actor.documentClass, n = await e.createDocuments(t.map((e) => ({
				...structuredClone(e.base),
				...e.id ? { _id: e.id } : {}
			})), { keepId: !0 }), r = [];
			for (let i = 0; i < n.length; i++) {
				let a = await ft(n[i], t[i].off, t[i].state);
				if (a.problems.length) return await e.deleteDocuments(n.map((e) => e.id)), {
					kernelStatus: "error",
					problems: a.problems
				};
				r.push({
					id: n[i].id,
					...yr(n[i]),
					data: n[i].toObject(),
					base: t[i].base,
					view: a.view,
					offChoices: a.choices
				});
			}
			return r;
		}),
		buildCharacter: (t) => e([], async () => {
			let e = t.seed ?? ge(), n = [];
			for (let e of t.items) n.push({
				...e,
				data: e.data ?? await k(e.prop, e.entry)
			});
			let r = [];
			for (let e of t.equipment ?? []) r.push({
				data: e.data ?? await k(e.prop, e.entry),
				refKey: e.refKey
			});
			let i = t.starting ? await wn(t.items.filter((e) => e.entry?.startingEquipment), t.starting, t.startingExcluded) : null, a = await Or(t.name, n, [...r, ...i?.equipment ?? []], t.choices ?? {}, {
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
				...yr(a.actor)
			});
		}),
		buildSteps: (t) => e([], async () => {
			let e = gr.CONFIG.Actor.documentClass, n = new e({
				name: "Build preview",
				type: Zt,
				system: { details: { level: 1 } }
			}), r = await Er(_r().forNewItem(n, t));
			return {
				status: r.length ? "pending" : "complete",
				steps: r
			};
		}),
		importForBuild: (t, n) => e([], async () => k(t, n)),
		importerProps: ut,
		importerMeta: dt,
		actorTypes: (t, n) => e([], async () => Qt(t, n)),
		rebuildCharacter: (t) => e([], async () => {
			let e = t.seed?.trim() || t.name;
			_e(e);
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
			[...i.actor.items].filter((e) => e.type === "class").length > 1 && await $t(i.actor, t.choices, [...t.items, ...t.equipment]);
			let a = i.actor.toObject(), o = await ft(i.actor, t.off, t.state);
			return o.problems.length ? (await i.actor.delete(), {
				kernelStatus: "error",
				problems: o.problems
			}) : {
				id: i.actor.id,
				seed: e,
				...yr(i.actor),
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
	let r = _r().forDeletedItem(e, t, { automaticApplication: !0 });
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
				let n = xr(br(t.data ? structuredClone(t.data) : await k(t.prop, t.entry))), r = new Set(e.items.map((e) => e.id)), o = _r().forNewItem(e, n, { automaticApplication: !0 });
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
				...yr(e),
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
			} : (a === "class" && o ? await hr(e, o, 0) : a === "subclass" && s && await hr(e, s, 0, !1, Infinity, c), (a === "class" || a === "subclass") && jr(e, l, "删除这个职业"), {
				...yr(e),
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
		let e = O?.DataConverterRace?._getRaceType(s, {});
		return e ? zr(e) : null;
	}
	if (s.type == null) return null;
	let c = Lr.Parser.monTypeToFullObj(s.type), l = c.types[0];
	return c.types.length === 1 && l in Lr.CONFIG.DND5E.creatureTypes ? zr({
		value: l,
		subtype: c.tags.join(", ").toTitleCase(),
		swarm: O?.VET_SIZE_TO_ABV?.[c.swarmSize]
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
			let t = n.data ?? await k(n.prop, n.entry);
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
var Wr = globalThis, Gr = (e) => (t) => Wr.UrlUtil.URL_TO_HASH_BUILDER[e](t), Kr = (e, t) => new Map(e.map((e) => [t(e.entry), e])), qr = [{
	field: "featProgression",
	kind: "feat",
	primer: "DataPrimerFauxFeatureClassSubclassFeat"
}, {
	field: "optionalfeatureProgression",
	kind: "optionalfeature",
	primer: "DataPrimerFauxFeatureClassSubclassOptionalfeature"
}];
function Jr(e, t) {
	let n = "dataSources", r = "isGmUseBlocklist", i = e.Config.get(n, r);
	e.Config.setTemp(n, r, !1, { isSkipPermissionCheck: !0 });
	try {
		return t();
	} finally {
		e.Config.setTemp(n, r, i, { isSkipPermissionCheck: !0 });
	}
}
function Yr(e, t) {
	let n = t === "classFeature" ? Wr.DataUtil.class.unpackUidClassFeature : Wr.DataUtil.class.unpackUidSubclassFeature;
	return (e[`${t}s`] ?? []).flat(Infinity).map((e) => {
		let r = e?.[t] ?? e;
		return typeof r == "string" ? {
			...n.call(Wr.DataUtil.class, r),
			...typeof e == "object" ? e : {},
			[t]: r
		} : e;
	});
}
function Xr(e, t, n, r, i, a) {
	let o = structuredClone(t.entry);
	if (o.classFeatures = Yr(o, "classFeature"), o.subclasses = [], e.Charactermancer_Class_Util.getAllFeatures(o).find((e) => e.gainSubclassFeature)?.level === r) {
		let e = new Set([o, a].filter(Boolean).map((e) => Wr.UrlUtil.URL_TO_HASH_BUILDER.class(e))), s = (n.subclass ?? []).filter((t) => [t.entry, t.local].filter(Boolean).some((t) => e.has(Wr.UrlUtil.URL_TO_HASH_BUILDER.class({
			name: t.className,
			source: t.classSource
		}))));
		i.extras.push({
			id: `${t.refKey}|subclass|${r}`,
			kind: "subclass",
			title: o.subclassTitle ? l(String(o.subclassTitle)) : A(Wr.game.i18n.localize("DND5E.ADVANCEMENT.Subclass.Title")),
			count: 1,
			candidates: s.map(({ key: e }) => ({ key: e }))
		});
	}
}
function Zr(e, t, n, i, a) {
	let o = t.entry;
	for (let { field: s, kind: c, primer: u } of qr) {
		if (!o[s]?.length) continue;
		let d = new e[u](), f = Gr(c), p = Kr(n[c] ?? [], f), m = d._addFauxFeatureFeatures_getFauxFeature, h = 0;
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
		if (t.prop === "class" && (g.classFeatures = Yr(g, "classFeature")), t.prop === "subclass") {
			g.subclassFeatures = Yr(g, "subclassFeature");
			let t = {
				name: g.className,
				source: g.classSource,
				subclasses: [g]
			};
			Jr(e, () => d.addFauxFeatureFeatures([t], [...p.values()].map(({ entry: e }) => e)));
		} else t.prop === "class" && Jr(e, () => d.addFauxFeatureFeatures([g], [...p.values()].map(({ entry: e }) => e)));
	}
}
async function Qr(e, t, n, i, a) {
	let o = t.entry.feats;
	if (e.StatGenUtilAdditionalFeats.isNoChoice(o)) return;
	if (o.length !== 1) {
		a.blocked.push(r("专长有多套备选方案，建卡暂时无法在方案间切换"));
		return;
	}
	let s = await i(), c = Kr(n, Gr("feat")), l = new e.Charactermancer_AdditionalFeatsSelect({
		available: o,
		modalFilterFeats: s,
		modalFilterSpells: {},
		availableProficiencyManager: {}
	});
	l._render_renderPtStatic = () => void 0, l._render_renderPtChooseFromFilter = ({ count: e, filterExpression: n, titleNote: r, featsAdditionType: i }) => {
		let o = s.getEntitiesMatchingFilterExpression({ filterExpression: n }), l = r ? [...new Set(o.map((e) => e.category).filter((e) => !!e))] : [], d = S([u(Wr.Parser.getPropDisplayName("feat"), [
			"Parser",
			"CAT_ID_TO_FULL",
			String(Wr.Parser.CAT_ID_FEAT)
		]), ...l.map((e) => u(Wr.Parser.featCategoryToFull(e), [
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
				let t = c.get(Gr("feat")(e));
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
function $r(e, t, n, r) {
	t.candidates = t.candidates.filter((t) => {
		let i = r.get(t.key)?.entry, a = i?.prerequisite;
		if (!Array.isArray(a) || !a.length) return !0;
		let [o] = a;
		if (a.length === 1 && typeof o?.level == "number" && Object.keys(o).length === 1) {
			let t = e.UtilDataConverter.getPrerequisiteLevelNumber({ prereqs: a });
			return new Wr.CONFIG.Item.documentClass({
				name: i?.name,
				type: "feat",
				system: { prerequisites: { level: t } }
			}).system.assertPrerequisites(n) === !0;
		}
		return t.needsCheck = !0, !0;
	});
}
async function ei(e, t, n, r) {
	if (!O) throw Error("此版本 Plutonium 缺少建卡选择入口");
	let i = O, a = t.feat ?? [], o = new Map(Object.values(t).flat().map((e) => [e.key, e])), s, c = () => s ??= i.Charactermancer_AdditionalFeatsSelect._pGetUserInput_pGetModalFilterFeats({ allData: { feat: a.map(({ entry: { prerequisite: e, ...t } }) => t) } }), l = [];
	for (let s of e) {
		let e = {
			refKey: s.refKey,
			extras: [],
			blocked: []
		};
		s.prop === "class" && Xr(i, s, t, 1, e, r[s.refKey]), (s.prop === "class" || s.prop === "subclass") && Zr(i, s, t, 1, e), s.entry.feats?.length && await Qr(i, s, a, c, e);
		for (let t of e.extras) $r(i, t, n, o);
		l.push(e);
	}
	return l;
}
// src/rules/kernel/frame/advancement-title.ts
function ti(e) {
	let t = (e?.constructor?.typeName ?? e?.type) === "Trait" ? Wt(e) : null, n = e?._source?.name || e?._source?.title, r = e?.name ?? e?.title;
	return t ? A(t) : n ? l(String(n), Dt(String(n))) : r ? A(String(r)) : null;
}
// src/rules/kernel/frame/commands-options.ts
var ni = (e, t = []) => Object.entries(e ?? {}).flatMap(([e, n]) => n?.children ? ni(n.children, [...t, A(String(n.label ?? e))]) : [{
	value: e,
	label: String(n?.label ?? e),
	path: t
}]), ri = {
	Trait: async (e, t, n) => {
		let { available: r } = await e.unfulfilledChoices(), i = r.filter((e) => e.type === "grant").flatMap((e) => ni(e.choices)), a = /* @__PURE__ */ new Map();
		for (let e of r.filter((e) => e.type === "choice")) {
			let t = a.get(e.choiceIdx) ?? {
				count: 0,
				options: ni(e.choices)
			};
			t.count++, a.set(e.choiceIdx, t);
		}
		let o = i[0]?.value ?? [...a.values()][0]?.options[0]?.value, c = n.get(e.id), l = c?.choices.length ? c.choices : void 0;
		if (!a.size && !l) return null;
		let u = [...a.values()], d = await jn([...i, ...u.flatMap((e) => e.options)].map((e) => e.value)), f = (e) => {
			let t = c?.names.get(e.value) ?? (d[e.value] ? s(e.label, d[e.value], !0) : A(e.label)), n = t.$t === "name" ? t.ids : [];
			return {
				...e,
				label: t,
				...n.length === 1 ? { author: n[0] } : {}
			};
		};
		return {
			kind: "trait",
			trait: e.configuration?.type ?? o?.split(":")[0] ?? null,
			grants: i.map(f),
			slots: u.map((e) => ({
				...e,
				options: e.options.map(f)
			})),
			...l ? { plans: l } : {}
		};
	},
	AbilityScoreImprovement: async (e, t) => Jt(e, t)
}, ii = /* @__PURE__ */ new Set([
	"HitPoints",
	"ScaleValue",
	"Size",
	"ItemGrant",
	"Subclass"
]);
async function ai(e, t = [], n, r) {
	let i = [];
	for (let a of e.steps) {
		let e = a.flow?.advancement;
		if (!e) continue;
		let o = e.constructor?.typeName ?? e.type, s = await a.flow.getAutomaticApplicationValue?.() !== !1, c = null, l = !1, d = t.find((t) => t.id === e.id && (t.level ?? null) === (a.flow.level ?? null))?.value;
		ri[o] ? c = await ri[o](r.get(e.id) ?? e, d, n) : !s && !ii.has(o) && (l = !0);
		let f = ti(e), p = o === "Trait" && e.hint ? S(String(e.hint).split("\n").map((e) => u(e, Yn(e))), "\n") : void 0;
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
function oi(e) {
	return { buildOptions: (t) => e([], async () => {
		let e = [];
		for (let n of t.items) e.push({
			...n,
			data: n.data ?? await k(n.prop, n.entry)
		});
		let n = [], r = await Or("选项预览", e, [], t.choices ?? {}, {
			strict: !1,
			picks: t.picks,
			blank: t.blank,
			traitScope: t.traitScope,
			onManager: async ({ manager: e, key: t, unsupported: r, picks: i, traitPlans: a, expertise: o }) => {
				n.push({
					refKey: t,
					steps: await ai(e, i, a, o),
					unsupported: r
				});
			}
		}), i = r.actor ?? r.created;
		try {
			let e = t.extraPools && Object.keys(t.extraPools).length ? await ei(t.items, t.extraPools, i, t.local ?? {}) : [], a = new Map(n.map((e) => [e.refKey, e]));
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
					labels: Object.fromEntries(Object.entries(Lt("abilities")).map(([e, t]) => [e, A(t)]))
				}
			};
		} finally {
			await (r.actor ?? r.created)?.delete?.();
		}
	}) };
}
// src/rules/kernel/frame/registry-keys.ts
var si = globalThis, ci = null, li = (e) => typeof e?.label == "string" ? e.label : typeof e?.name == "string" ? e.name : typeof e?.labels?.title == "string" ? e.labels.title : null;
function ui(e, t = []) {
	if (!e || typeof e != "object" || Array.isArray(e)) return t;
	for (let [n, r] of Object.entries(e)) t.push([n, r]), r?.children && ui(r.children, t);
	return t;
}
function di() {
	let e = (e) => typeof e == "string" ? e : li(e);
	ci = {
		tables: Object.fromEntries(Object.entries(si.CONFIG.DND5E ?? {}).map(([t, n]) => [t, Object.fromEntries(ui(n).flatMap(([t, n]) => {
			let r = e(n);
			return r ? [[t, r]] : [];
		}))])),
		statuses: Object.fromEntries((si.CONFIG.statusEffects ?? []).filter((e) => typeof e?.name == "string").map((e) => [e.id, e.name]))
	};
}
var fi = () => ci !== null, pi = null;
function mi(e) {
	let t = si.game.i18n, n = pi;
	if (!n || n.i18n !== t) {
		let e = /* @__PURE__ */ new Map(), r = (t, n) => {
			for (let [i, a] of Object.entries(t ?? {})) typeof a == "string" ? e.set(a, [...e.get(a) ?? [], [...n, i].join(".")]) : a && typeof a == "object" && r(a, [...n, i]);
		};
		r(t.translations, []), r(t._fallback, []), n = pi = {
			i18n: t,
			byText: e
		};
	}
	return (n.byText.get(e) ?? []).filter((e) => t.has(e));
}
function P(e, t) {
	return Ot([.../* @__PURE__ */ new Set([...t && si.game.i18n.has(t) ? [t] : [], ...mi(e)])], e);
}
function F(e, t) {
	let n = {};
	for (let [r, i] of ui(t)) {
		let t = ci?.tables[e]?.[r] ?? null, a = t && si.game.i18n.has(t) ? t : null, o = typeof i == "string" ? i : li(i);
		if (!o || !a && typeof i == "string") continue;
		let s = P(a ? si.game.i18n.localize(a) : o, a);
		s && (n[r] = s);
	}
	return n;
}
function hi() {
	return ci ? /* @__PURE__ */ new Set([...Object.values(ci.tables).flatMap((e) => Object.keys(e)), ...Object.keys(ci.statuses)]) : /* @__PURE__ */ new Set();
}
var gi = (e) => ci?.statuses[e] ?? null, _i = globalThis;
function vi(e, t, n) {
	let r = [], i = [], a = [], o = (e) => String(_i.UrlUtil.encodeForHash(e)), s = n.replace(/\s*\.\.\.$/, "").trim().toLowerCase(), c = (e, n, l, u = !1) => {
		if (Array.isArray(e)) e.forEach((e, t) => c(e, n, [...l, t], u));
		else if (typeof e == "string") u && s.length >= 8 && String(_i.Renderer.stripTags(e)).trim().toLowerCase().startsWith(s) && a.push({
			entry: n,
			path: l
		});
		else if (e && typeof e == "object") {
			if (l.length && typeof e.name == "string") {
				let a = String(_i.Renderer.stripTags(e.name)), s = a.replace(/\s*\([^()]*\)\s*$/, "").replace(/\s*[.?!]$/, ""), c = O?.UtilEntityBackgroundFeature?._getEntityAliases_name_noFeature?.({ name: a }) ?? null;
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
function I(e, t) {
	let n = e.flags?.plutonium, r = n && !n.propDroppable && typeof n.page == "string" && n.page.endsWith(".html") ? _i.UrlUtil?.PAGE_TO_PROPS?.[n.page]?.[0] : null, i = n && !n.propDroppable && typeof n.page == "string" && !n.page.endsWith(".html") && typeof _i.UrlUtil?.URL_TO_HASH_BUILDER?.[n.page] == "function" ? n.page : null, a = r ? {
		...n,
		propDroppable: r
	} : i ? {
		...n,
		propDroppable: i
	} : n, o = !!a?.propDroppable && typeof a.page == "string" && a.page.endsWith(".html") && !a.isDirectImport, c = e.flags?.["tavern-trpg"]?.named === !0;
	if (a?.propDroppable && typeof a.hash == "string") {
		let n = {
			propDroppable: a.propDroppable,
			...a.source ? { source: a.source } : {},
			hash: a.hash
		};
		if (c) return {
			name: p(String(e.name ?? "")),
			author: n
		};
		if (i) {
			let r = vi(t, a.hash, String(e.name ?? ""));
			return {
				name: x(e.name, n, r ? l(e.name, void 0, r) : P(String(e.name ?? ""), null) ?? l(e.name, Nt(String(e.name ?? "")))),
				author: n
			};
		}
		return {
			name: o ? l(e.name, x(e.name, n, P(String(e.name ?? ""), null) ?? Nt(String(e.name ?? "")))) : s(e.name, n),
			author: n
		};
	}
	if (c) return { name: p(String(e.name ?? "")) };
	let u = typeof a?.hash == "string" ? vi(t, a.hash, String(e.name ?? "")) : null;
	return u ? { name: l(e.name, void 0, u) } : { name: P(String(e.name ?? ""), null) ?? l(e.name, Nt(String(e.name ?? ""))) };
}
// src/rules/kernel/frame/feature-source.ts
function yi(e, t) {
	let [n, i] = String(e.flags?.dnd5e?.advancementOrigin ?? e.flags?.dnd5e?.advancementRoot ?? "").split("."), a = n ? [...t.items].find((e) => e.id === n) : null;
	if (!a) return null;
	let o = (e) => I(e, []).name, s = Number(a.advancement?.byId?.[i]?.level);
	if (a.type === "class") return s > 0 ? r("{0} {1}", o(a), p(String(s))) : o(a);
	if (a.type === "subclass") {
		let e = [...t.items].find((e) => e.type === "class" && e.system?.identifier === a.system?.classIdentifier);
		return e && s > 0 ? r("{0} {1}（{2}）", o(e), p(String(s)), o(a)) : s > 0 ? r("{0} {1}", o(a), p(String(s))) : o(a);
	}
	return o(a);
}
function bi(e, t) {
	let n = e.flags?.plutonium?.hash;
	if (typeof n != "string" || e.flags?.["tavern-trpg"]?.described === !0) return null;
	let r = vi(t, n, String(e.name ?? ""));
	if (!r || r.path[r.path.length - 1] !== "name") return null;
	let i = r.path.slice(0, -1), a = i.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, t[r.entry]), o = (Array.isArray(a?.entries) ? a.entries : []).flatMap((e, t) => typeof e == "string" && e.trim() ? [l(e, void 0, {
		entry: r.entry,
		path: [
			...i,
			"entries",
			t
		]
	})] : []);
	return o.length ? S(o, "\n\n") : null;
}
// src/rules/kernel/frame/action-list.ts
var L = globalThis, xi = [
	"action",
	"bonus",
	"reaction",
	"legendary",
	"mythic",
	"lair",
	"crew",
	"special"
], Si = /* @__PURE__ */ new Set([
	"potion",
	"scroll",
	"ammo",
	"poison",
	"wand",
	"rod"
]), Ci = /* @__PURE__ */ new Set(["food", "trinket"]), wi = /* @__PURE__ */ new Set([
	"weapon",
	"equipment",
	"consumable",
	"spell",
	"feat",
	"tool",
	"loot"
]), Ti = (e) => e.system.activities?.contents?.[0]?.activation?.type, Ei = (e) => !!(e.system.hasLimitedUses && e.system.uses?.recovery?.length), Di = (e) => String(e.system.method ?? e.system.preparation?.mode ?? ""), Oi = () => L.CONFIG.DND5E.spellPreparationStates ?? {};
function ki(e) {
	if (!(e.system.level > 0)) return !1;
	let t = e.system.prepared;
	return e.system.canPrepare && t === Oi().prepared?.value || e.system.canPrepare && t === Oi().always?.value || Di(e) === "atwill" && !Ei(e) || Di(e) === "innate" && !Ei(e) || Ei(e) && e.system.uses?.value > 0 || !!e.system.linkedActivity?.item;
}
function Ai(e) {
	let t = e.system.activities;
	return !!(t?.getByType?.("attack")?.[0] ?? t?.getByType?.("damage")?.[0] ?? t?.getByType?.("save")?.[0])?.damage?.parts?.length;
}
function ji(e) {
	let t = e && e !== "none" ? e : "";
	if (!t || [
		"minute",
		"hour",
		"day"
	].includes(t)) return {
		key: "passive",
		label: r("被动"),
		passive: !0
	};
	let n = xi.includes(t) ? t : "other", i = L.CONFIG.DND5E.activityActivationTypes?.[n]?.label;
	return {
		key: n,
		label: i ? A(L.game.i18n.localize(i)) : r("其他"),
		passive: !1
	};
}
function Mi(e) {
	if (e.type !== "spell") return "none";
	let t = e.system.linkedActivity?.item, n = !!t && (t.system.attunement !== "required" || t.system.attuned);
	if (Number(e.system.level ?? 0) === 0) return t && !n ? "unprepared" : "cantrip";
	if (!ki(e) && !n) return "unprepared";
	let r = Ti(e), i = e.system.duration ?? {};
	return r === "reaction" || r === "bonus" || Ai(e) || i.units === "minute" && Number(i.value) === 1 || i.units === "round" && Number(i.value) === 1 || e.effects?.size ? "combat" : "castable";
}
function Ni(e) {
	return e.type === "weapon" ? "weapon" : e.type === "spell" ? "spell" : e.type === "feat" ? "feat" : e.type === "equipment" || e.type === "consumable" || e.type === "tool" || e.type === "loot" ? "gear" : "other";
}
function Pi(e, t) {
	let n = e.system.linkedActivity?.item;
	if (n) return {
		kind: "item",
		key: `item:${n.id}`,
		label: I(n, []).name
	};
	if (e.type === "spell") {
		let n = [...t.items].filter((e) => e.type === "class"), i = e.system.sourceClass, a = (i ? n.find((e) => e.system?.identifier === i || e.id === i) : null) ?? (n.length === 1 ? n[0] : null);
		return a ? {
			kind: "class",
			key: `class:${a.id}`,
			label: I(a, []).name
		} : {
			kind: "other",
			key: "other:spell",
			label: r("其他法术")
		};
	}
	if (e.type === "feat") {
		let n = yi(e, t), i = String(e.flags?.dnd5e?.advancementOrigin ?? e.flags?.dnd5e?.advancementRoot ?? ""), a = i.split(".")[0] ? t.items.get(i.split(".")[0]) : null;
		if (a) {
			if (a.type === "class" || a.type === "subclass") {
				let e = (a.type === "subclass" ? [...t.items].find((e) => e.type === "class" && e.system?.identifier === a.system?.classIdentifier) : a) ?? a;
				return {
					kind: "class",
					key: `class:${e.id}`,
					label: I(e, []).name
				};
			}
			if (a.type === "race") return {
				kind: "race",
				key: `race:${a.id}`,
				label: I(a, []).name
			};
			if (a.type === "background") return {
				kind: "background",
				key: `bg:${a.id}`,
				label: I(a, []).name
			};
		}
		return n ? {
			kind: "other",
			key: "other:feat",
			label: n
		} : {
			kind: "other",
			key: "other:feat",
			label: r("专长与其他")
		};
	}
	return {
		kind: "gear",
		key: "gear",
		label: r("随身武器与装备")
	};
}
function Fi(e, t, n) {
	let r = e.flags?.["tavern-trpg"]?.actionList, i = r === !0 || r !== !1 && null, a = e.type === "consumable" ? String(e.system.type?.value ?? "") : "", o = [...e.system.activities?.contents ?? []], s = o.some((e) => [
		"attack",
		"damage",
		"heal",
		"save"
	].includes(String(e.type))), c = e.type === "consumable" && !Ci.has(a) && (Si.has(a) || s), l = ji(Ti(e)), u = Mi(e), d = Pi(e, t), f = o.find((e) => e.type === "attack") ?? null, p = (f?.damage?.parts?.length ? f : null) ?? o.find((e) => e.damage?.parts?.length) ?? o.find((e) => e.type === "heal") ?? null, m = o.find((e) => e.type === "save") ?? null, h = m?.save?.ability ? [...m.save.ability][0] : "", g = Number(m?.save?.dc?.value ?? 0);
	return {
		itemType: String(e.type ?? ""),
		category: Ni(e),
		consumableSub: a,
		isCombatConsumable: c,
		equipped: !!e.system.equipped,
		isNpcActor: n,
		inContainer: !!(e.system.container && t.items.has(e.system.container)),
		activationType: e.type === "weapon" && l.passive ? "action" : l.key,
		activationLabel: e.type === "weapon" && l.passive ? A(L.game.i18n.localize(L.CONFIG.DND5E.activityActivationTypes?.action?.label ?? "DND5E.Action")) : l.label,
		isPassive: e.type === "weapon" || u === "combat" ? !1 : l.passive,
		spellBucket: u,
		spellLevel: e.type === "spell" ? Number(e.system.level ?? 0) : null,
		spellMethod: e.type === "spell" ? Di(e) : "",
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
function Ii(e) {
	let t = (e, t) => A(L.game.i18n.localize(L.CONFIG.DND5E.activityActivationTypes?.[e]?.label ?? t));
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
			label: A(L.game.i18n.localize("DND5E.Concentration"))
		},
		{
			key: "ritual",
			label: A(L.game.i18n.localize("DND5E.Ritual"))
		},
		{
			key: "mgc",
			label: A(L.game.i18n.localize("DND5E.ITEM.Property.Magical"))
		},
		{
			key: "sr",
			label: A(L.game.i18n.localize("DND5E.REST.Short.Label"))
		},
		{
			key: "lr",
			label: A(L.game.i18n.localize("DND5E.REST.Long.Label"))
		}
	];
}
function Li(e, t, n) {
	let i = t instanceof L.dnd5e.applications.actor.NPCActorSheet, a = /* @__PURE__ */ new Map();
	if (i) for (let t of n.features?.sections ?? []) for (let n of t.items ?? []) n?.id && a.set(String(n.id), e.items.get(n.id) ?? n);
	for (let t of e.items) (wi.has(t.type) || t.flags?.["tavern-trpg"]?.actionList === !0) && a.set(String(t.id), t);
	let o = [...a.values()], s = Object.fromEntries(o.map((t) => [String(t.id), Fi(t, e, i)]));
	return {
		sections: [{
			id: "all",
			label: r("行动"),
			items: o
		}],
		meta: s,
		listControls: {
			label: r("搜行动"),
			sorting: [{
				key: "m",
				label: r("手动排序")
			}, {
				key: "a",
				label: r("按名字排序")
			}],
			grouping: [
				{
					key: "category",
					label: r("按类别（含来源）")
				},
				{
					key: "origin",
					label: r("按来源")
				},
				{
					key: "economy",
					label: r("按动作经济")
				}
			],
			filters: Ii(i)
		}
	};
}
// src/rules/kernel/frame/known-spells.ts
var Ri = "__trpgKnownSpells";
function zi(e, t) {
	let n = (t) => e._spellDatas.filter((n) => n.level === t && e.getExistingSpellMeta_?.(n)?.isLearned).length, r = t.map((e, t) => Math.max(0, Number(e || 0) - n(t + 1)));
	return r.some((e) => e > 0) ? r : null;
}
async function Bi(e, t, n, r) {
	let i = O, a = i.Charactermancer_Spell_Util.getExistingCasterMeta({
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
	let l = zi(c, o);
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
function Vi(e) {
	if (e[Ri]) return;
	e[Ri] = !0;
	let t = e._pImportCasterCantrips.bind(e);
	e._pImportCasterCantrips = async (e, n, r, i, a) => {
		await t(e, n, r, i, a), !i.isCancelled && await Bi(e, n, i, a);
	};
}
// src/rules/kernel/frame/class-import.ts
var Hi = globalThis, Ui = (e, t) => Array.from({ length: Math.max(0, t - e + 1) }, (t, n) => e + n);
async function Wi(e) {
	let t = Hi.UrlUtil, n = await Hi.DataLoader.pCacheAndGet("raw_class", e.source, t.URL_TO_HASH_BUILDER[t.PG_CLASSES]({
		name: e.name,
		source: e.source
	}), { isCopy: !0 });
	if (!n) throw Error(`作者资料里找不到职业「${e.name}」（${e.source}）`);
	return n;
}
async function Gi(e) {
	let t = await Hi.DataLoader.pCacheAndGet("raw_subclass", e.source, Hi.UrlUtil.URL_TO_HASH_BUILDER.subclass({
		name: e.name,
		shortName: e.shortName,
		source: e.source,
		className: e.className,
		classSource: e.classSource
	}), { isCopy: !0 });
	if (!t) throw Error(`作者资料里找不到子职业「${e.name}」（${e.source}）`);
	return t;
}
function Ki(e) {
	let t = [e?.classFeatures ?? []].flat(2).filter((e) => e?.gainSubclassFeature).map((e) => Number(e.level ?? (e.classFeature ? Hi.DataUtil.class.unpackUidClassFeature(String(e.classFeature))?.level : NaN))).filter((e) => Number.isFinite(e));
	return t.length ? Math.min(...t) : null;
}
var qi = (e, t) => O.Charactermancer_Class_Util.getExistingClassItems(e, t)?.[0] ?? null, Ji = (e, t) => e.items.find((e) => e.type === "subclass" && e.system?.classIdentifier === t.system?.identifier) ?? null, Yi = (e) => e.items.filter((e) => e.type === "class").reduce((e, t) => e + Number(t.system?.levels ?? 0), 0);
async function Xi(e, t) {
	if (t.prop === "subclass") {
		let n = await Wi({
			name: t.entry.className,
			source: t.entry.classSource
		}), r = qi(e, n);
		return {
			kind: "subclass",
			classId: r?.id ?? null,
			classLevel: Number(r?.system?.levels ?? 0),
			total: Yi(e),
			className: n.name,
			classSource: n.source
		};
	}
	let n = await Wi(t.entry), r = qi(e, n), i = r ? Ji(e, r) : null;
	return {
		kind: "class",
		classId: r?.id ?? null,
		classLevel: Number(r?.system?.levels ?? 0),
		hasSubclass: !!i,
		total: Yi(e),
		subclassLevel: Ki(n),
		className: n.name,
		classSource: n.source
	};
}
async function Zi(e, t, n, r, i) {
	if (!n.levels?.length && !n.subclass) return null;
	let a = O;
	if (Vi(r), t.prop === "subclass") {
		let o = await Gi(t.entry), s = await Wi({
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
	let o = await Wi(t.entry), s = qi(e, o), c = null, l;
	if (s) {
		let t = a.Charactermancer_Class_Util.getClassSubclassItemTuples({
			classItems: [s],
			subclassItems: e.items.filter((e) => e.type === "subclass")
		})[0], r = await a.SheetLevelUpButtonManager._pGetAvailableClassSubclass(t);
		if (r.errors?.length) throw Error(r.errors.join("；"));
		if (o = r.cls, c = r.sc ?? null, l = r.filterValues, n.fresh) {
			let t = Ji(e, s);
			await hr(e, String(s.system?.identifier ?? ""), 0);
			for (let n of [s.id, t?.id].filter(Boolean)) if (e.items.get(n) && await Pr(e, n)) throw Error("官方拿掉这个职业的步骤没走完，不能重选第 1 级");
			s = null;
		}
	} else l = await r.constructor.pGetDefaultFilterValues();
	!c && n.subclass && (c = await Gi(n.subclass.entry)), o = structuredClone(o), delete o.subclasses;
	let u = (await a.DataPrimer.pGetPrimedJson({
		class: [o],
		subclass: [c].filter(Boolean)
	})).class[0];
	!s && Yi(e) > 0 && (u._foundryStartingProficiencyMode = a.Charactermancer_Class_ProficiencyImportModeSelect.MODE_MULTICLASS);
	let d = n.levels ?? (s ? Ui(Number(s.system.levels) + 1, Number(s.system.levels) + 1) : [1]);
	return () => r.pImportEntryClass(u, new i({
		actor: e,
		levels: d,
		filterValues: l
	}));
}
// src/rules/kernel/frame/sheet-view.ts
var Qi = globalThis, $i = (e) => !!e && e.constructor === Qi.foundry.data.fields.StringField;
function ea(e, t, n) {
	if (e == null || !t) return n;
	if (typeof e == "string") return $i(t) && e.trim() && n.add(e), n;
	if (typeof e != "object") return n;
	let r = t.element ?? (t.model instanceof Qi.foundry.data.fields.DataField ? t.model : null), i = t.fields;
	for (let [t, a] of Object.entries(e)) {
		let e = i ? i[t] : r;
		e && ea(a, e, n);
	}
	return n;
}
function ta(e, t, n, r = /* @__PURE__ */ new Set(), i = 0) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (i > 10 || r.has(e) || e === Qi.CONFIG || e === Qi.CONFIG?.DND5E || e === Qi.game || n.has(e)) return;
	let a = Qi.foundry;
	if (e instanceof a.abstract.Document) {
		if (e.documentName !== "Item") return {
			documentName: e.documentName,
			id: e.id ?? null
		};
		let a = e.labels ? ta(e.labels, t, n, r, i + 1) : void 0;
		return {
			documentName: "Item",
			id: e.id,
			...I(e, t),
			...a ? { labels: a } : {}
		};
	}
	if (!(e instanceof a.data.fields.DataField || e instanceof a.applications.api.ApplicationV2)) {
		r.add(e);
		try {
			if (e instanceof Set) return [...e].map((e) => ta(e, t, n, r, i + 1));
			if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, a]) => [e, ta(a, t, n, r, i + 1)]));
			if (Array.isArray(e)) return e.map((e) => ta(e, t, n, r, i + 1));
			let a = {};
			for (let o of Object.keys(e)) {
				if (o.startsWith("_")) continue;
				let s = ta(e[o], t, n, r, i + 1);
				s !== void 0 && (a[o] = s);
			}
			return a;
		} finally {
			r.delete(e);
		}
	}
}
function na(e, t) {
	let n = /* @__PURE__ */ new Set();
	return [...e.items].map((e) => String(e.name ?? "")).filter((e) => e.length >= 3 && /[A-Za-z]/.test(e) && !n.has(e) && n.add(e)).sort((e, t) => t.length - e.length).map((n) => ({
		re: RegExp(`(?<![A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
		text: I([...e.items].find((e) => e.name === n), t).name
	}));
}
async function ra(e) {
	let t = Qi.CONFIG.DND5E, n = Qi.dnd5e.documents.Trait, r = /* @__PURE__ */ new Set([
		...[...e.system.traits?.weaponProf?.value ?? []].filter((e) => t.weaponIds?.[e]),
		...[...e.system.traits?.armorProf?.value ?? []].filter((e) => t.armorIds?.[e] || t.shieldIds?.[e]),
		...Object.keys(e.system.tools ?? {}).filter((e) => t.tools?.[e])
	]);
	if (!r.size) return [];
	let i = await Be(), a = [];
	for (let e of r) {
		let r = String(n.getBaseItem(t.weaponIds?.[e] ?? t.armorIds?.[e] ?? t.shieldIds?.[e] ?? t.tools?.[e]?.id ?? e, { indexOnly: !0 })?.name ?? ""), o = i.get(e);
		r && /[A-Za-z]/.test(r) && o && a.push({
			re: RegExp(`(?<![A-Za-z])${r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z])`),
			text: s(r, o, !0)
		});
	}
	return a;
}
function ia(e, t) {
	if (!/[A-Za-z]/.test(e)) return null;
	for (let { re: n, text: r } of t) {
		let i = n.exec(e);
		if (!i) continue;
		let a = e.slice(0, i.index), o = e.slice(i.index + i[0].length), s = (e) => e ? [ia(e, t) ?? p(e)] : [];
		return S([
			...s(a),
			r,
			...s(o)
		], "");
	}
	return null;
}
function aa(e, t, n, r) {
	if (typeof e == "string") {
		if (e.includes(".") && !/\s/.test(e) || /^[A-Z][A-Za-z]{2,}$/.test(e)) {
			let t = j(e);
			if (t) return t;
		}
		return t.has(e) && !n.has(e) && /\p{L}/u.test(e) ? P(e, null) ?? l(e) : ia(e, r) ?? e;
	}
	return !e || typeof e != "object" || typeof e.$t == "string" ? e : Array.isArray(e) ? e.map((e) => aa(e, t, n, r)) : Object.fromEntries(Object.entries(e).map(([e, i]) => [e, e === "author" ? i : e === "meta" && i && typeof i == "object" && !Array.isArray(i) ? Object.fromEntries(Object.entries(i).map(([e, i]) => [e, i && typeof i == "object" ? {
		...i,
		originLabel: aa(i.originLabel, t, n, r),
		activationLabel: aa(i.activationLabel, t, n, r)
	} : i])) : (e === "activities" || e === "allActivities") && Array.isArray(i) ? i.map((e) => oa(e, t, n, r)) : aa(i, t, n, r)]));
}
function oa(e, t, n, r) {
	let i = {
		...aa({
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
	let a = Nt(e.name), o = a.$t === "system" ? a : aa(e.name, t, n, r);
	return {
		...i,
		name: typeof o == "string" && /[A-Za-z]/.test(o) ? l(e.name) : o
	};
}
async function sa(e, t, n) {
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
async function ca(e, t, n, r = !0) {
	let i = e.sheet, a = (e) => JSON.parse(JSON.stringify(e)), o = Object.keys(i.constructor.PARTS ?? {}), s = await i._prepareContext(a({ parts: o }));
	await sa(e, i, s);
	let c = !n || n.includes("actions"), l = c && i instanceof Qi.dnd5e.applications.actor.NPCActorSheet, u = {};
	for (let e of o) {
		if (n && !n.includes(e) && !(l && e === "features")) continue;
		let t = await i._preparePartContext(e, Object.assign({}, s), a({}));
		u[e] = Object.fromEntries(Object.entries(t).filter(([e]) => !(e in s)));
	}
	let d = ea(e.toObject().system, e.system.schema, /* @__PURE__ */ new Set());
	for (let t of e.items) ea(t.toObject().system, t.system.schema, d);
	let f = hi(), p = new Set([e._source].filter(Boolean));
	c && (u.actions = await la(e, i, u)), r && await ua(e, s.itemContext);
	for (let t of e.items) t.system?.activities?.size && (((s.itemContext ??= {})[t.id] ??= {}).allActivities = [...t.system.activities].map((e) => ({
		id: e.id,
		name: e.name,
		labels: e.prepareSheetContext().labels,
		hidden: !!e.isHidden,
		canUse: e.canUse !== !1
	})));
	let m = [...na(e, t), ...await ra(e)];
	return {
		sheet: i.constructor.name,
		base: r ? aa(ta(s, t, p), d, f, m) : null,
		parts: aa(ta(u, t, p), d, f, m),
		...r ? {} : { itemContext: aa(ta(s.itemContext ?? {}, t, p), d, f, m) }
	};
}
async function la(e, t, n) {
	return Li(e, t, n);
}
async function ua(e, t) {
	if (!t) return;
	let n = new Set([...e.items].filter((e) => e.type === "subclass").map((e) => e.system?.classIdentifier));
	for (let r of [...e.items].filter((e) => e.type === "class")) {
		let e = t[r.id], i = r.flags?.plutonium;
		if (!e || !i?.source || !i?.hash) continue;
		let a = await Qi.DataLoader.pCacheAndGet(Qi.UrlUtil.PG_CLASSES, i.source, i.hash).catch(() => null), o = Ki(a);
		e.subclassLevel = o;
		let s = a?.subclassTitle;
		e.subclassTitle = s ? l(String(s), p(String(s))) : null, !e.needsSubclass && !n.has(r.system?.identifier) && o !== null && Number(r.system?.levels ?? 0) >= o && (e.needsSubclass = !0);
	}
}
// src/rules/kernel/frame/shell-rows.ts
var da = globalThis;
function fa(e) {
	return P(String(e.name ?? ""), null) ?? l(e.name);
}
function pa(e) {
	let { value: t, units: n } = e._source?.duration ?? {};
	return !Number.isFinite(t) || t <= 0 || !n ? null : S([p(String(t)), j(`EFFECT.DURATION.UNITS.${n}`) ?? p(n)], " ");
}
function ma(e) {
	let t = da.CONFIG.DND5E.conditionTypes?.[e];
	return !!t && !t.pseudo && !da.dnd5e.dataModels.activeEffect.ConditionData?.hasLevels(e) && e !== "exhaustion";
}
function ha(e) {
	return e.flatMap((e) => !e.active || e.isConcealed ? [] : e.statuses?.has(da.CONFIG.specialStatusEffects.CONCENTRATING) ? [{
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
function ga(e, t, n) {
	return ha(t).flatMap(({ effect: t, kind: i }) => {
		let a = [...t.statuses ?? []];
		if (i === "status" && a.length === 1 && a[0] === "exhaustion") return [];
		let o = t.parent?.documentName === "Item" ? t.parent : null, s = t.parent === e || o?.parent === e, c = a.length === 1 ? a[0] : void 0, l = c && da.CONFIG.statusEffects[c]?._id, u = i === "status" && s && !o && c && ma(c) && (t.id === l || t.id === da.dnd5e.utils.staticID(`dnd5e${c}`)) ? c : null, d = i === "concentration" ? t.getFlag("dnd5e", "item") : null, f = d?.id ? e.items.get(d.id) ?? d.data : null;
		return [{
			id: t.id,
			itemId: o?.id ?? null,
			kind: i,
			statusId: u,
			name: f?.name ? I(f, n).name : i === "concentration" && !d ? r("专注") : fa(t),
			source: o ? I(o, n).name : null,
			duration: pa(t),
			removable: i === "status" ? !!u : s
		}];
	});
}
function _a(e) {
	return Object.entries(e.system.spells ?? {}).flatMap(([e, t]) => {
		let n = Number(t?.override ?? t?.max ?? 0), r = Math.min(Number(t?.value ?? 0), n);
		if (!t?.type || !t.label || n <= 0) return [];
		let i = Number(t.level);
		return [{
			key: e,
			label: P(t.label, null) ?? p(t.label),
			level: i > 0 ? i : null,
			pact: t.type === "pact",
			max: n,
			value: r
		}];
	}).sort((e, t) => Number(e.pact) - Number(t.pact) || (e.level ?? 0) - (t.level ?? 0));
}
function va(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.items) (n.type === "class" || n.type === "subclass") && t.set(`${n.type}:${n.system?.identifier}`, String(n.system?.spellcasting?.progression ?? "none"));
	return [...e.items].filter((e) => e.type === "spell" && e.system?.method === "spell" && Number(e.system?.level) >= 1 && t.get(String(e.system?.sourceItem ?? "")) === "pact").map((e) => String(e.id));
}
// src/rules/kernel/frame/sheet-trait-lines.ts
var ya = globalThis, ba = () => ya.dnd5e?.documents?.Trait, R = () => ya.CONFIG?.DND5E ?? {}, xa = [
	"armor",
	"weapon",
	"tool",
	"languages",
	"dr",
	"di",
	"dv",
	"dm",
	"ci"
], Sa = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), Ca = {
	size: "DND5E.Size",
	type: "DND5E.CreatureType",
	movement: "DND5E.Speed",
	senses: "DND5E.Senses"
}, z = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return j(t) ?? P(t, null) ?? u(t, null);
}, wa = (e) => typeof e == "string" ? z(e) : e, Ta = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], Ea = (e, t) => ya.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")), Da = (e) => Number.isFinite(e) ? e >= 0 ? `+${e}` : `−${Math.abs(e)}` : "", Oa = (e, t) => !!t && e.some((e) => v(e, t)), ka = (e, t) => t.includes(":") ? t : `${e}:${t}`;
function Aa(e, t) {
	let n = ka(e, t);
	return String(ba()?.keyLabel?.(n, { trait: e }) ?? t);
}
function ja(e) {
	return F("traits", R().traits ?? {})[e] ?? z(ba()?.traitLabel?.(e) ?? e);
}
function Ma(e) {
	return j(Ca[e]) ?? z(e);
}
function Na(e) {
	return j(`TYPES.Item.${e}`) ?? z(e);
}
function Pa(e, t, n) {
	let i = e.items?.get?.(t);
	return i ? r("{0}-{1}", Na(String(i.type ?? "")), I(i, n).name) : null;
}
function Fa(e, t, n) {
	return Pa(e, t.itemId, n) ?? (t.itemType ? Na(t.itemType) : null);
}
function Ia(e, t, n) {
	let r = ka(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
function La(e, t) {
	return {
		ref: e.ref,
		advancement: e.advancement,
		level: e.level,
		part: t
	};
}
function Ra(e, t) {
	return e.find((e) => e.gained && e.ref === t.ref && e.advancement === t.advancement && (t.level === void 0 || e.level === t.level)) ?? null;
}
function za(e, t, n) {
	let r = n?.get(t);
	return r ? s(Aa(e, t), r, !0) : z(Aa(e, t));
}
function Ba(e) {
	return String(e?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter(Boolean);
}
function Va(e, t, n) {
	if (![
		"dr",
		"di",
		"dv"
	].includes(e)) return;
	let r = Ta(n?.bypasses);
	if (!r.length || !R().damageTypes?.[t]?.isPhysical) return;
	let i = r.map((e) => String(R().itemProperties?.[e]?.label ?? e)), o = ya.game?.i18n?.getListFormatter?.({ type: "unit" })?.format(i) ?? i.join("、"), s = Aa(e, t), c = ya.game?.i18n?.format?.("DND5E.DAMAGE.PhysicalBypass.Description", {
		damageTypes: s,
		bypassTypes: o
	});
	return c ? a(c) : void 0;
}
function Ha(e) {
	if (!/^[+-]?\d+(?:\.\d+)?$/.test(e.trim())) return r("公式：{0}", p(e));
}
function Ua(e, t) {
	let n;
	try {
		n = Number(ya.dnd5e?.utils?.simplifyBonus?.(t, e.getRollData?.({ deterministic: !0 }) ?? {})) || 0;
	} catch {
		n = 0;
	}
	return {
		text: p(Da(n)),
		detail: Ha(t)
	};
}
function Wa(e, t) {
	let n = String(t?.key ?? "");
	if (n === `${e}.value`) return String(t.value ?? "").split(/[;；,]/).map((e) => e.trim()).filter(Boolean);
	let r = n.startsWith(`${e}.`) ? n.slice(e.length + 1) : "", i = /^(?:amount\.([^.]+)|communication\.([^.]+)\.value|([^.]+)\.value)$/.exec(r);
	return i ? [i[1] ?? i[2] ?? i[3]] : [];
}
var Ga = (e) => e.system?.changes ?? e.changes ?? [], Ka = (e) => String(ba()?.actorKeyPath?.(e) ?? `system.traits.${e}`), qa = (e, t) => t ? I(t, []).name : a(String(e.name ?? "效果")), Ja = (e, t, n) => ({
	id: String(e.id),
	...t ? { itemId: String(t.id) } : {},
	disabled: n
});
function Ya(e, t, n) {
	let r = Ka(t);
	for (let t of e.allApplicableEffects?.() ?? []) if (!(t.disabled || t.isSuppressed)) for (let [e, i] of Ga(t).entries()) {
		if (!Wa(r, i).includes(n)) continue;
		let a = t.parent?.documentName === "Item" ? t.parent : null, o = a ? h(a) : null;
		return {
			source: qa(t, a),
			effect: Ja(t, a, !1),
			...o ? { off: {
				ref: o,
				effect: t.id,
				change: e
			} } : {}
		};
	}
	return null;
}
function Xa(e, t, n, r) {
	let i = Ka(t), a = [];
	for (let o of e.allApplicableEffects?.() ?? []) {
		if (!o.disabled || o.isSuppressed || o.flags?.trpg?.offController) continue;
		let e = o.parent?.documentName === "Item" ? o.parent : null, s = e ? h(e) : null;
		if (!(s && n.some((e) => e.ref === s && (e.effect === o.id || e.advancement === void 0 && e.part === void 0 && e.effect === void 0)))) for (let n of Ga(o)) for (let s of Wa(i, n)) {
			let i = t === "dm" || String(n.key).includes(".communication.");
			a.push({
				id: `${t}:${s}:fx:${o.id}`,
				label: t === "languages" && String(n.key).includes(".communication.") ? z(R().communicationTypes?.[s]?.label ?? s) : za(t, s, r),
				...i ? { text: p(String(n.value ?? "")) } : {},
				source: qa(o, e),
				automatic: !0,
				manual: !1,
				effect: Ja(o, e, !0),
				takenDown: !1
			});
		}
	}
	return a;
}
function Za(e, t, n, i, a = "手动") {
	return i && t.species ? Pa(e, t.species.id, n) ?? r(a) : r(a);
}
function Qa(e, t, n, r) {
	let i = t.type !== "character", o = e.size.species ? F("actorSizes", R().actorSizes ?? {})[e.size.species] : null, s = e.size.value ? F("actorSizes", R().actorSizes ?? {})[e.size.value] ?? z(e.size.value) : null, c = !!s, l = c && !Oa(r, e.size.off ?? void 0) && (i || !!e.size.species && e.size.value === e.size.species), u = [];
	if (s && u.push({
		id: "size",
		label: wa(s),
		source: Za(t, e, n, l, l && !e.size.species ? "模板" : "手动"),
		automatic: l,
		manual: !l,
		...e.size.off ? { off: e.size.off } : {},
		takenDown: !1
	}), e.size.off && Oa(r, e.size.off)) {
		let i = o ?? a(String(r.find((t) => v(t, e.size.off))?.label ?? "体型"));
		u.push({
			id: "size:off",
			label: wa(i),
			source: Za(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: e.size.off,
			takenDown: !0
		});
	}
	return {
		key: "size",
		title: Ma("size"),
		group: "body",
		edit: "body",
		values: u,
		empty: !c
	};
}
function $a(e, t, n) {
	let i = t.type !== "character", a = e.type;
	if (!a?.value && !a?.custom) return {
		key: "type",
		title: Ma("type"),
		group: "body",
		edit: "body",
		values: [],
		empty: !0
	};
	let o = a.value && a.value !== "custom" ? z(R().creatureTypes?.[a.value]?.label ?? a.value) : z(a.custom || a.value), s = a.subtypeLabel ? r("{0}（{1}）", o, a.subtypeLabel) : o, c = a.original, l = i || !!c && c.value === a.value && c.subtype === a.subtype && c.custom === a.custom && (c.swarm ?? "") === (a.swarm ?? "");
	return {
		key: "type",
		title: Ma("type"),
		group: "body",
		edit: "body",
		empty: !1,
		values: [{
			id: "type",
			label: s,
			source: Za(t, e, n, l, l ? "模板" : "手动"),
			automatic: l,
			manual: !l,
			takenDown: !1
		}]
	};
}
function eo(e, t, n, i) {
	let o = t.type !== "character", s = j("DND5E.MOVEMENT.Unit") ?? z(R().movementUnits?.[e.movement.units]?.label ?? e.movement.units), c = [];
	for (let i of e.movement.rows) {
		if (!i.value && !i.own || R().movementTypes?.[i.key]?.hidden) continue;
		let a = o || !!i.species && !i.own, l = i.key === "walk" ? j("DND5E.MOVEMENT.Type.Walk") ?? z(R().movementTypes?.walk?.label ?? i.key) : z(R().movementTypes?.[i.key]?.label ?? i.key);
		c.push({
			id: `movement:${i.key}`,
			label: l,
			text: r("{0} {1}", p(String(i.value)), s),
			source: o ? r("模板") : a ? Za(t, e, n, !0) : i.own ? r("手动") : r("物品或效果"),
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
			label: r.label ? a(r.label) : z(R().movementTypes?.[i]?.label ?? i),
			source: Za(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: r,
			takenDown: !0
		});
	}
	return {
		key: "movement",
		title: Ma("movement"),
		group: "body",
		edit: "body",
		values: c,
		empty: !c.some((e) => !e.takenDown)
	};
}
function to(e, t, n, i) {
	let o = t.type !== "character", s = z(R().movementUnits?.[e.senses.units]?.label ?? e.senses.units), c = [];
	for (let i of e.senses.rows) {
		if (!i.value && !i.own) continue;
		let a = o || !!i.species && !i.own;
		c.push({
			id: `senses:${i.key}`,
			label: z(R().senses?.[i.key]?.label ?? i.key),
			text: r("{0} {1}", p(String(i.value)), s),
			source: o ? r("模板") : a ? Za(t, e, n, !0) : i.own ? r("手动") : r("物品或效果"),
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
			label: r.label ? a(r.label) : z(R().senses?.[i]?.label ?? i),
			source: Za(t, e, n, !0),
			automatic: !0,
			manual: !1,
			off: r,
			takenDown: !0
		});
	}
	return {
		key: "senses",
		title: Ma("senses"),
		group: "body",
		edit: "body",
		values: c,
		empty: !c.some((e) => !e.takenDown)
	};
}
function no(e, t, n, i, o, s) {
	let c = t.type !== "character", l = Ea(t, String(ba()?.actorKeyPath?.(e) ?? `system.traits.${e}`)) ?? {}, u = [], d = (a, d) => {
		if (u.some((t) => t.id === `${e}:${a}`)) return;
		let f = Ia(i, e, a), p = f.find((e) => !Oa(o, La(e.level, e.key.key))) ?? f[0], m = p ? La(p.level, p.key.key) : void 0, h = !!p, g = Ya(t, e, a), _ = za(e, a, s), v = s?.get(a);
		if (e === "dm" && d) {
			let i = Ua(t, d);
			u.push({
				id: `${e}:${a}`,
				label: _,
				...i,
				source: p ? Fa(t, p.level, n) ?? r("成长") : g?.source ?? r(c ? "模板" : "手动"),
				automatic: h || !!g || c,
				manual: !h && !g && !c,
				...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
				takenDown: !1
			});
		} else (e !== "languages" || a !== "communication") && u.push({
			id: `${e}:${a}`,
			label: _,
			...e === "dr" || e === "di" || e === "dv" ? { detail: Va(e, a, l) } : {},
			...p?.key.author ? { author: p.key.author } : v ? { author: v } : {},
			source: p ? Fa(t, p.level, n) ?? r("成长") : g?.source ?? r(c ? "模板" : "手动"),
			automatic: h || !!g || c,
			manual: !h && !g && !c,
			...m ? { off: m } : g?.off ? { off: g.off } : g ? { effect: g.effect } : {},
			takenDown: !1
		});
	};
	if (e === "tool") for (let e of Object.keys(l ?? {})) d(e);
	else if (e === "dm") for (let [e, t] of Object.entries(l?.amount ?? {})) d(e, String(t ?? ""));
	else for (let e of Ta(l?.value)) d(e);
	for (let t of Ba(l)) u.push({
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
		let o = Ya(t, e, n), s = z(R().communicationTypes?.[n]?.label ?? n), c = z(R().movementUnits?.[a.units]?.label ?? a.units ?? "");
		u.push({
			id: `languages:communication:${n}`,
			label: s,
			text: r("{0} {1}", p(String(a.value)), c),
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
		let l = Ra(i, c);
		u.push({
			id: `${e}:${c.part}:off`,
			label: c.label ? a(c.label) : za(e, o, s),
			source: l ? Fa(t, l, n) ?? r("已取下") : r("已取下"),
			automatic: !!l,
			manual: !l,
			off: c,
			takenDown: !0
		});
	}
	u.push(...Xa(t, e, o, s));
	let f = !u.some((e) => !e.takenDown && !e.effect?.disabled), m = Sa.has(e) || e === "ci" ? "defense" : "proficiency";
	return {
		key: e,
		title: ja(e),
		group: m,
		edit: "trait",
		values: u,
		empty: f
	};
}
function ro(e, t, n, r, i, a) {
	return [
		Qa(e, t, n, i),
		$a(e, t, n),
		eo(e, t, n, i),
		to(e, t, n, i),
		...xa.map((e) => no(e, t, n, r, i, a))
	];
}
// src/rules/kernel/frame/alignment-text.ts
var io = globalThis, ao = ["Parser", "_ALIGNMENT_ABV_TO_FULL"], oo = (e) => typeof e.toTitleCase == "function" ? e.toTitleCase() : e, so = null;
function co() {
	if (so) return so;
	so = /* @__PURE__ */ new Map();
	let e = Object.keys(io.Parser?._ALIGNMENT_ABV_TO_FULL ?? {});
	for (let t = 1; t < 1 << e.length; t++) {
		let n = e.filter((e, n) => t & 1 << n);
		if (!(n.length > 2)) try {
			let e = oo(String(io.Parser.alignmentListToFull(n)));
			so.has(e) || so.set(e, n);
		} catch {}
	}
	return so;
}
function lo() {
	let e = io.CONFIG?.DND5E?.alignments ?? {};
	return new Set(Object.values(e).map((e) => String(io.game?.i18n?.localize?.(String(e)) ?? e)));
}
function uo(e) {
	if (!e || lo().has(e)) return a(e);
	let t = co().get(e);
	if (!t) return a(e);
	let n = t.map((e) => u(oo(String(io.Parser.alignmentAbvToFull(e))), [...ao, e]));
	return n.length === 1 ? n[0] : S(n, " ");
}
// src/rules/kernel/frame/sheet-traits.ts
var fo = (e) => typeof e == "number" && Number.isFinite(e) ? e : Number(e) || 0, po = (e) => e.constructor?.typeName ?? e.type;
function mo(e, t = [], n = [], r = [], i) {
	let a = e.system, o = e._source?.system ?? {}, s = e.type === "character" && a.details?.race && typeof a.details.race == "object" ? a.details.race : null, l = s ? h(s) : null, u = s ? Object.values(s.advancement?.byId ?? {}).find((e) => po(e) === "Size") : null, d = (e, t, n, r) => Object.keys(e ?? {}).map((i) => {
		let a = fo(n?.[i]);
		return {
			key: i,
			value: fo(e?.[i]),
			own: fo(t?.[i]),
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
			codes: { ...O?.VET_SIZE_TO_ABV ?? {} }
		},
		type: {
			...f,
			subtypeLabel: c(f.subtype),
			original: p && {
				...p,
				subtypeLabel: c(p.subtype)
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
		alignment: String(o.details?.alignment ?? ""),
		alignmentLabel: uo(String(o.details?.alignment ?? ""))
	};
	return {
		...m,
		rows: ro(m, e, t, n, r, i)
	};
}
// src/rules/kernel/frame/sheet-levels.ts
var ho = globalThis;
function go(e) {
	return typeof e != "string" || !e.trim() ? null : j(e) ?? P(e, null) ?? u(e, null);
}
function _o(e) {
	let t = ho.dnd5e?.documents?.Trait, n = typeof t?.keyLabel == "function" ? t.keyLabel(e) : null;
	return n && n !== e ? n : ho.CONFIG?.DND5E?.abilities?.[e]?.label ?? e;
}
var vo = (e) => String(e ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim(), yo = (e) => e == null ? null : typeof e == "number" ? e : String(e).replace(/&frac18;/g, "⅛").replace(/&frac14;/g, "¼").replace(/&frac12;/g, "½").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]*>/g, "").trim(), bo = (e) => e === "avg" ? "average" : e === "max" ? "max" : e === "min" ? "min" : typeof e == "number" ? "roll" : e == null ? "none" : "custom";
async function xo(e, t) {
	let n = e.constructor?.typeName ?? e.type, r = vo(typeof e.summaryForLevel == "function" ? await e.summaryForLevel(t) : ""), i = r ? l(r, p(r)) : null, a = typeof e.configuredForLevel == "function" ? e.configuredForLevel(t) ? "complete" : "unconfigured" : "complete", o = null;
	if (n === "HitPoints" && typeof e.valueForLevel == "function") {
		let n = e.valueForLevel(t);
		n != null && (o = {
			value: Number(n),
			mode: bo(e.value?.[t])
		});
	}
	let s = [];
	if (n === "ScaleValue" && typeof e.valueForLevel == "function") {
		let n = yo(e.valueForLevel(t)?.display);
		if (n != null) {
			let r = yo(e.valueForLevel(t - 1)?.display);
			s = [{
				label: ti(e),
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
async function So(e, t) {
	let n = Number(e.system?.details?.level ?? 1), r = _(e, !0), i = (t ? r.filter(t) : r).map((e) => ({
		r: e,
		parts: d(e.adv, e.level)
	})), a = await jn([...new Set(i.flatMap((e) => e.parts.keys))]), o = (e) => {
		let t = _o(e), n = a[e] ?? [];
		return n.length ? {
			key: e,
			label: s(t, n, !0),
			...n.length === 1 ? { author: n[0] } : {}
		} : {
			key: e,
			label: go(t)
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
			keys: [...t.keys.map(o), ...t.amounts.map((e) => ({
				key: e.key,
				label: go(_o(e.key)),
				value: e.value
			}))]
		}
	}));
}
async function Co(e) {
	let t = Number(e.system?.details?.level ?? 1);
	return (await So(e, (e) => e.level === 0 || e.level <= t)).map((e) => e.growth);
}
async function wo(e, t) {
	let n = await So(e, t);
	return Promise.all(n.map(async ({ r: t, items: n, growth: r }) => ({
		...r,
		type: t.type,
		title: ti(t.adv),
		...await xo(t.adv, t.level),
		items: n.filter((t) => e.items.has(t.id))
	})));
}
// src/rules/kernel/frame/origin-view.ts
var To = (e) => String(e?.flags?.plutonium?.source ?? e?.system?.source?.book ?? ""), Eo = (e) => (e?.availableLevels ?? []).map((e) => ({
	delta: Number(e.value ?? 0),
	disabled: !!e.disabled
})), Do = (e) => {
	let t = e?.system?.multiclassing?.requirements;
	return t && typeof t == "object" ? Object.entries(t).filter(([, e]) => typeof e == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	})) : null;
}, Oo = (e) => {
	let t = e?.system?.hd;
	if (!t) return null;
	let n = Number(t.spent ?? 0), r = Number(t.max ?? e?.system?.levels ?? 0);
	return {
		value: Number(t.value ?? Math.max(r - n, 0)),
		spent: n,
		max: r,
		denomination: String(t.denomination ?? "")
	};
}, ko = (e) => {
	let t = e?.system?.spellcasting;
	return t?.ability ? {
		ability: String(t.ability),
		dc: Number(t.save ?? t.dc ?? 0)
	} : null;
};
function Ao(e, t, n, r) {
	let i = t ?? {}, a = [...e.items].filter((e) => e.type === "class"), o = [...e.items].filter((e) => e.type === "subclass"), s = (e) => a.find((t) => t.system?.identifier === e.system?.classIdentifier) ?? null, c = (e) => [
		...n?.classes ?? [],
		...n?.subclasses ?? [],
		...n?.races ?? [],
		...n?.backgrounds ?? []
	].find((t) => t.id === e)?.ref, l = [];
	for (let t of [...a, ...o]) {
		let n = t.type === "subclass", a = n ? s(t) : null, o = n ? i[a?.id] : i[t.id], u = I(t, r), d = {
			key: `${n ? "sub" : "class"}:${t.id}`,
			kind: n ? "subclass" : "class",
			itemId: String(t.id),
			parentId: a ? String(a.id) : null,
			name: u.name,
			source: To(t),
			level: Number(n ? a?.system?.levels ?? 0 : t.system?.levels ?? 0),
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {},
			...n ? { spellcasting: ko(t) } : {
				original: String(e.system?.details?.originalClass ?? "") === String(t.id),
				levelsMenu: Eo(i[t.id]),
				subclassTitle: o?.subclassTitle ? jo(o.subclassTitle) : null,
				subclassLevel: o?.subclassLevel !== void 0 && o?.subclassLevel !== null ? Number(o.subclassLevel) : null,
				needsSubclass: !!o?.needsSubclass,
				spellcasting: ko(t),
				hitDice: Oo(t),
				multiclass: Do(t)
			}
		};
		l.push(d);
	}
	for (let t of [...e.items].filter((e) => e.type === "race" || e.type === "background")) {
		let e = I(t, r);
		l.push({
			key: String(t.type),
			kind: t.type,
			itemId: String(t.id),
			parentId: null,
			name: e.name,
			source: To(t),
			level: 0,
			...t.img ? { img: String(t.img) } : {},
			...c(t.id) ? { ref: c(t.id) } : {}
		});
	}
	return l;
}
function jo(e) {
	return e && typeof e == "object" && "$t" in e ? e : l(String(e ?? ""));
}
function Mo(e, t, n) {
	let r = {};
	for (let i of t) {
		if (!i.gained || i.level < 0 || !i.items.length && !i.keys.length && !i.hp) continue;
		let t = i.items.flatMap((t) => {
			let r = e.items?.get?.(t.id);
			if (!r) return [];
			let i = I(r, n);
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
var No = {
	weapon: "equipment",
	equipment: "equipment",
	tool: "equipment",
	consumable: "equipment",
	container: "equipment",
	loot: "equipment",
	feat: "features",
	spell: "spells"
}, Po = {
	skills: "proficiencies",
	languages: "proficiencies"
}, Fo = /* @__PURE__ */ new Set(["ItemGrant", "ItemChoice"]), Io = (e) => e === "race" || e === "background", Lo = Ot(["DND5E.ADVANCEMENT.Size.Title"], "体型"), Ro = Ot(["DND5E.HitPoints"], "生命值"), zo = Ot(["DND5E.CreatureType"], "生物类型"), Bo = [{
	data: "movement",
	values: "speeds",
	names: "movementTypes",
	units: "movementUnits",
	title: Ot(["DND5E.Speed"], "速度")
}, {
	data: "senses",
	values: "ranges",
	names: "senses",
	units: "movementUnits",
	title: Ot(["DND5E.Senses"], "感官")
}];
function Vo(e) {
	let t = No[e.type] ?? "other";
	if (t === "features" && e.system?.type?.value === "race" && e.flags?.plutonium?.page === "raceFeature") {
		let t = e.system.activities;
		if (!(t?.size ?? Object.keys(t ?? {}).length) && !e.effects?.size && !Object.keys(e.advancement?.byId ?? {}).length) return null;
	}
	return t;
}
function Ho(e, t, n) {
	typeof e == "string" ? n(e, t) : Array.isArray(e) ? e.forEach((e, r) => Ho(e, {
		...t,
		path: [...t.path, r]
	}, n)) : e && typeof e == "object" && "entries" in e && Ho(e.entries, {
		...t,
		path: [...t.path, "entries"]
	}, n);
}
var Uo = globalThis;
function Wo(e, t, n) {
	let r = e.system?.description?.value;
	if (typeof r != "string" || !r.trim()) return;
	let i = document.createElement("template");
	i.innerHTML = r;
	let a = i.content;
	a.querySelectorAll("script, style, .ve-rd__h").forEach((e) => e.remove());
	let o = (e) => String(Uo.Renderer?.stripTags(e) ?? e).replace(/\s+/g, " ").trim(), s = a.querySelectorAll(".ve-rd__b p, .ve-rd__b li"), c = (s.length ? [...s] : [...a.querySelectorAll("p, li")]).map((e) => o(e.textContent ?? "")).filter(Boolean), u = c.filter((e) => e.length >= 44), d = u.length ? u : c, f = d[0] ?? o(a.textContent ?? "");
	if (!f) return;
	let m = e.flags?.plutonium, h = Uo.UrlUtil?.URL_TO_HASH_BUILDER?.[m?.propDroppable], g = t.$t === "entry" && t.at ? [{
		entry: t.at.entry,
		path: t.at.path.slice(0, -1)
	}] : n.flatMap((e, t) => h && e?.name && (!e.__prop || e.__prop === m.propDroppable) && h(e) === m.hash ? [{
		entry: t,
		path: []
	}] : []), _ = new Map(d.map((e) => [e, []]));
	for (let e of g) Ho(e.path.reduce((e, t) => e && typeof e == "object" ? e[t] : void 0, n[e.entry]), e, (e, t) => {
		_.get(o(e))?.push(t);
	});
	for (let [e, t] of _) if (t.length === 1) return l(e, p(e), t[0]);
	return l(f, p(f));
}
function Go(e, t, n) {
	let i = {}, a = (e, t) => {
		let n = i[e] ??= [];
		n.some((e) => e.id === t.id) || (t.group === "other" && (t.title ??= r("成长项目")), n.push(t));
	};
	for (let i of t) {
		if (!i.gained || !Io(i.itemType)) continue;
		let { ref: t, advancement: o, level: s, type: c, itemId: l } = i, u = `${o}:${s}`, d = (e) => ({
			ref: t,
			advancement: o,
			level: s,
			...e ? { part: e } : {}
		});
		if (Fo.has(c)) for (let { id: t, part: o } of i.items) {
			let u = e.items.get(t);
			if (!u) continue;
			let f = Vo(u);
			if (!f) continue;
			let p = I(u, n);
			a(l, {
				id: `item:${t}`,
				group: f,
				type: c,
				level: s,
				label: p.name,
				...f === "other" ? { title: i.title ?? r("授予条目") } : {},
				...p.author ? { author: p.author } : {},
				...f === "features" ? { summary: Wo(u, p.name, n) } : {},
				...f === "features" && !p.author && p.name.$t === "entry" && p.name.at ? { linkToOrigin: !0 } : {},
				...o ? { target: d(o) } : {}
			});
		}
		else {
			for (let e of i.keys) {
				let t = c === "AbilityScoreImprovement" ? "abilities" : c === "Trait" ? Po[e.key.split(":", 1)[0]] ?? "other" : "other", n = e.label ?? p(e.key);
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
				title: i.title ?? Ro,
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
				title: c === "Size" ? Lo : i.title ?? void 0,
				...c === "Size" ? { target: d() } : {}
			});
		}
	}
	for (let t of e.items) {
		if (t.type !== "race") continue;
		let n = h(t), i = Uo.CONFIG.DND5E, o = t.system?.type?.value;
		o && a(t.id, {
			id: "creatureType",
			group: "other",
			type: "CreatureType",
			level: 0,
			title: zo,
			label: F("creatureTypes", i.creatureTypes)[o] ?? p(o)
		});
		for (let o of Bo) {
			let s = t.system?.[o.data], c = F(o.names, i[o.names]), l = s?.units || e.system.attributes?.[o.data]?.units || "", u = F(o.units, i[o.units])[l] ?? p(l);
			for (let e of Object.keys(i[o.names])) {
				let i = s?.[o.values]?.[e];
				if (typeof i != "number" && typeof i != "string" || !String(i).trim() || Number(i) <= 0) continue;
				let l = `system.${o.data}.${o.values}.${e}`, d = o.data === "movement" && e === "walk" ? Ot(["DND5E.MOVEMENT.Type.Walk"], "步行") : c[e] ?? p(e);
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
async function Ko(e, t, n, r = [], i) {
	let a = Go(e, t, n), o = new Set([...e.items].filter((e) => Io(e.type)).map(h)), s = r.filter((e) => o.has(e.ref) && (e.advancement || e.part));
	if (i && s.length) {
		let t = new e.constructor(structuredClone(i)), r = await wo(t, (e) => Io(e.item.type));
		for (let [e, i] of Object.entries(Go(t, r, n))) {
			let t = new Map((a[e] ?? []).map((e) => [e.id, e]));
			a[e] = [...i.flatMap((e) => {
				let n = t.get(e.id);
				t.delete(e.id);
				let r = e.target;
				return r && s.some((e) => v(e, r)) ? [e] : n ? [n] : [];
			}), ...t.values()];
		}
	}
	for (let e of Object.values(a)) for (let t of e) {
		let e = t.target;
		e && s.some((t) => v(t, e)) && (t.takenDown = !0);
	}
	return a;
}
// src/rules/kernel/frame/activities.ts
var qo = globalThis, Jo = /^system\.activities\.([^.]+)(?:\.(.+))?$/;
function Yo(e) {
	let t = Jo.exec(e);
	return t ? {
		id: t[1],
		rest: t[2] ?? null
	} : null;
}
var Xo = /^(_id|type)$/;
function Zo(e, t) {
	let n = Yo(t);
	if (!n) return;
	let r = e.system?.activities?.get?.(n.id);
	if (!r) return;
	let i = r.constructor?.schema;
	return n.rest ? i?.getField?.(n.rest) : i;
}
function Qo(e, t) {
	let n = Yo(t);
	return n ? !n.rest || Xo.test(n.rest.split(".")[0]) ? !1 : !!Zo(e, t) : null;
}
function $o(e, t) {
	let n = qo.CONFIG?.DND5E?.activityTypes ?? {}, r = Object.values(n)[0]?.documentClass;
	return (typeof r?._createDialogTypes == "function" ? r._createDialogTypes(e) : Object.keys(n)).filter((e) => n[e]?.documentClass).map((e) => ({
		value: e,
		label: t(n[e].documentClass.metadata?.title),
		img: n[e].documentClass.metadata?.img ?? null
	}));
}
async function es(e, t) {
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
var B = globalThis, V = (e) => Object.entries(e ?? {}).map(([e, t]) => [e, typeof t == "string" ? t : t?.label ?? t?.name ?? e]), ts = () => V(B.CONFIG.DND5E.abilities), H = (e) => RegExp(`^system\\.activities\\.[^.]+\\.${e}$`), ns = (e, t) => t?.system?.activities?.get?.(Yo(e)?.id ?? ""), rs = {
	"activation\\.type": () => [...Object.entries(B.CONFIG.DND5E.activityActivationTypes).map(([e, t]) => [e, t.label]), ["", "DND5E.NoneActionLabel"]],
	"duration\\.units": () => [
		["inst", "DND5E.TimeInst"],
		...V(B.CONFIG.DND5E.scalarTimePeriods),
		...V(B.CONFIG.DND5E.permanentTimePeriods),
		["spec", "DND5E.Special"]
	],
	"range\\.units": () => [...V(B.CONFIG.DND5E.rangeTypes), ...V(B.CONFIG.DND5E.movementUnits)],
	"duration\\.expiry": () => [["", "DND5E.None"], ...(B.CONFIG.ActiveEffect?.documentClass?.expiryOptions ?? []).map((e) => [e.value, e.label])],
	"target\\.affects\\.type": () => [["", "DND5E.None"], ...V(B.CONFIG.DND5E.individualTargetTypes)],
	"target\\.template\\.type": () => [["", "DND5E.None"], ...V(B.CONFIG.DND5E.areaTargetTypes)],
	"target\\.template\\.units": () => V(B.CONFIG.DND5E.movementUnits)
}, is = [
	...Object.entries(rs).map(([e, t]) => ({
		path: H(e),
		options: t
	})),
	{
		path: H("attack\\.ability"),
		options: () => [
			["", "DND5E.Default"],
			["none", "DND5E.None"],
			["spellcasting", "DND5E.Spellcasting"],
			...ts()
		]
	},
	{
		path: H("attack\\.abilities"),
		options: () => ts()
	},
	{
		path: H("attack\\.type\\.value"),
		options: () => [["", "DND5E.Default"], ...V(B.CONFIG.DND5E.attackTypes)]
	},
	{
		path: H("attack\\.type\\.classification"),
		options: () => [["", "DND5E.Default"], ...V(B.CONFIG.DND5E.attackClassifications)]
	},
	{
		path: H("save\\.ability"),
		options: () => ts()
	},
	{
		path: H("(save|check)\\.dc\\.calculation"),
		options: () => [
			["", "DND5E.SAVE.FIELDS.save.dc.CustomFormula"],
			["spellcasting", "DND5E.SpellAbility"],
			...ts()
		]
	},
	{
		path: H("check\\.ability"),
		options: () => [
			["", "DND5E.Default"],
			["spellcasting", "DND5E.SpellAbility"],
			...ts()
		]
	},
	{
		path: H("check\\.associated"),
		options: () => [...V(B.CONFIG.DND5E.skills), ...Object.keys(B.CONFIG.DND5E.tools ?? {}).map((e) => [e, B.dnd5e?.documents?.Trait?.keyLabel?.(e, { trait: "tool" }) ?? e])]
	},
	{
		path: H("damage\\.onSave"),
		options: () => [
			["none", "DND5E.SAVE.FIELDS.damage.onSave.None"],
			["half", "DND5E.SAVE.FIELDS.damage.onSave.Half"],
			["full", "DND5E.SAVE.FIELDS.damage.onSave.Full"]
		]
	},
	{
		path: H("spell\\.ability"),
		options: () => [["", "DND5E.Default"], ...ts()]
	},
	{
		path: H("spell\\.properties"),
		options: () => [...B.CONFIG.DND5E.validProperties?.spell ?? []].map((e) => [e, B.CONFIG.DND5E.itemProperties?.[e]?.label ?? e])
	},
	{
		path: H("damage\\.parts\\.types"),
		options: () => [...V(B.CONFIG.DND5E.damageTypes), ["maximum", "DND5E.HEAL.Type.Maximum"]]
	},
	{
		path: H("healing\\.types"),
		options: () => V(B.CONFIG.DND5E.healingTypes)
	},
	{
		path: H("(damage\\.parts|healing)\\.scaling\\.mode"),
		options: () => [["", "DND5E.DAMAGE.Scaling.None"], ...Object.entries(B.CONFIG.DND5E.damageScalingModes).map(([e, t]) => [e, t.label])]
	},
	{
		path: H("consumption\\.targets\\.type"),
		options: (e, t) => {
			let n = ns(e, t)?.validConsumptionTypes;
			return V(B.CONFIG.DND5E.activityConsumptionTypes).filter(([e]) => !n || n.has(e));
		}
	},
	{
		path: H("consumption\\.targets\\.scaling\\.mode"),
		options: () => [["", "DND5E.CONSUMPTION.Scaling.None"], ["amount", "DND5E.CONSUMPTION.Scaling.Amount"]]
	},
	{
		path: H("uses\\.recovery\\.period"),
		options: () => [...Object.entries(B.CONFIG.DND5E.limitedUsePeriods).filter(([, e]) => !e.deprecated).map(([e, t]) => [e, t.label]), ["recharge", "DND5E.USES.Recovery.Recharge.Label"]]
	},
	{
		path: H("uses\\.recovery\\.type"),
		options: () => [
			["recoverAll", "DND5E.USES.Recovery.Type.RecoverAll"],
			["loseAll", "DND5E.USES.Recovery.Type.LoseAll"],
			["formula", "DND5E.USES.Recovery.Type.Formula"]
		]
	},
	{
		path: H("activity\\.id"),
		options: (e, t) => [...t?.system?.activities ?? []].filter((t) => t.type !== "forward" && t.id !== Yo(e)?.id).map((e) => [e.id, e.name || e.constructor?.metadata?.title || e.id])
	}
], U = globalThis;
function W(e) {
	return typeof e != "string" || !e.trim() ? null : j(e) || (P(e, null) ?? u(e, null));
}
var as = (e) => Object.entries(e ?? {}).map(([e, t]) => [e, typeof t == "string" ? t : t?.label ?? t?.name ?? e]), os = /* @__PURE__ */ new Map();
function ss(e) {
	let t = U.CONFIG.DND5E, n = e?.type === "equipment" ? {
		...t.armorIds,
		...t.shieldIds
	} : t[`${e?.type}Ids`];
	if (!n || typeof n != "object") return [];
	let r = Object.keys(n).filter((e) => os.has(e)).map((e) => [e, s(e, os.get(e))]);
	if (!r.length) return [];
	let i = String(e?.system?._source?.type?.baseItem ?? e?.system?.type?.baseItem ?? "");
	return [
		["", "DND5E.None"],
		...i && !(i in n) ? [[i, i]] : [],
		...r
	];
}
var cs = [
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
		options: () => [0, 1].map((e) => [e, U.CONFIG.DND5E.proficiencyLevels[e]])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.value$/,
		options: () => Object.entries(U.CONFIG.DND5E.proficiencyLevels).map(([e, t]) => [Number(e), t])
	},
	{
		path: /^system\.(skills|tools)\.[^.]+\.ability$|^system\.attributes\.spellcasting$/,
		options: () => Object.entries(U.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(init|concentration)\.ability$/,
		options: (e) => [["", vs(e)], ...Object.entries(U.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])]
	},
	{
		path: /^system\.attributes\.ac\.calcs?$/,
		options: () => Object.entries(U.CONFIG.DND5E.armorClasses).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.attributes\.(movement|senses)\.units$/,
		options: () => Object.entries(U.CONFIG.DND5E.movementUnits).map(([e, t]) => [e, t.label])
	},
	{
		path: /^system\.type\.value$/,
		options: (e, t) => as({
			weapon: U.CONFIG.DND5E.weaponTypes,
			equipment: U.CONFIG.DND5E.equipmentTypes,
			consumable: U.CONFIG.DND5E.consumableTypes,
			tool: U.CONFIG.DND5E.toolTypes,
			loot: U.CONFIG.DND5E.lootTypes,
			feat: U.CONFIG.DND5E.featureTypes
		}[t?.type] ?? {})
	},
	{
		path: /^system\.type\.subtype$/,
		options: (e, t) => as({
			consumable: U.CONFIG.DND5E.consumableTypes,
			loot: U.CONFIG.DND5E.lootTypes,
			feat: U.CONFIG.DND5E.featureTypes
		}[t?.type]?.[t?.system?.type?.value]?.subtypes)
	},
	{
		path: /^system\.type\.baseItem$/,
		options: (e, t) => ss(t)
	},
	{
		path: /^system\.ammunition\.type$/,
		options: () => [["", "DND5E.None"], ...as(U.CONFIG.DND5E.consumableTypes?.ammo?.subtypes)]
	},
	{
		path: /^system\.properties$/,
		options: (e, t) => [...U.CONFIG.DND5E.validProperties?.[t?.type] ?? []].map((e) => [e, U.CONFIG.DND5E.itemProperties?.[e]?.label ?? e])
	},
	{
		path: /^system\.mastery$/,
		options: () => [["", "DND5E.None"], ...as(U.CONFIG.DND5E.weaponMasteries)]
	},
	{
		path: /^system\.attunement$/,
		options: () => [["", "DND5E.AttunementNone"], ...as(U.CONFIG.DND5E.attunementTypes)]
	},
	{
		path: /^system\.proficient$/,
		options: (e, t) => Object.entries(t?.type === "tool" ? U.CONFIG.DND5E.proficiencyLevels : U.CONFIG.DND5E.weaponAndArmorProficiencyLevels).map(([e, t]) => [Number(e), t])
	},
	{
		path: /^system\.ability$/,
		options: (e, t) => t?.documentName === "Item" ? [["", "DND5E.Default"], ...Object.entries(U.CONFIG.DND5E.abilities).map(([e, t]) => [e, t.label])] : []
	},
	{
		path: /^system\.method$/,
		options: (e, t) => t?.type === "spell" ? Object.entries(U.CONFIG.DND5E.spellcasting).map(([e, t]) => [e, t.label ?? e]) : []
	},
	{
		path: /^system\.school$/,
		options: (e, t) => t?.type === "spell" ? as(U.CONFIG.DND5E.spellSchools) : []
	},
	{
		path: /^system\.level$/,
		options: (e, t) => t?.type === "spell" ? Object.entries(U.CONFIG.DND5E.spellLevels).map(([e, t]) => [Number(e), t]) : []
	},
	{
		path: /^system\.prepared$/,
		options: (e, t) => t?.type === "spell" ? Object.values(U.CONFIG.DND5E.spellPreparationStates).map((e) => [Number(e.value), e.label]) : []
	},
	{
		path: /^system\.sourceItem$/,
		options: (e, t) => {
			if (t?.type !== "spell" || !t.actor) return [];
			let n = String(t.system?._source?.sourceItem ?? ""), r = [...t.actor.items].filter((e) => e.type === "class" || e.type === "subclass").map((e) => [`${e.type}:${e.system.identifier}`, I(e, []).name]);
			return [
				["", "DND5E.None"],
				...n && !r.some(([e]) => e === n) ? [[n, n]] : [],
				...r
			];
		}
	},
	{
		path: /^system\.(weight\.units|capacity\.weight\.units)$/,
		options: () => as(U.CONFIG.DND5E.weightUnits)
	},
	{
		path: /^system\.capacity\.volume\.units$/,
		options: () => as(U.CONFIG.DND5E.volumeUnits)
	},
	{
		path: /^system\.range\.units$/,
		options: (e, t) => t?.type === "spell" ? rs["range\\.units"]() : [["", "DND5E.None"], ...as(U.CONFIG.DND5E.movementUnits)]
	},
	...Object.entries(rs).filter(([e]) => e !== "range\\.units").map(([e, t]) => ({
		path: RegExp(`^system\\.${e}$`),
		options: (e, n) => n?.type === "spell" ? t() : []
	})),
	...is
], ls = { "system.attributes.ac.calcs": (e, t) => {
	let n = e.system?.attributes?.ac ?? {};
	return Object.fromEntries(t.flatMap((e) => {
		let t = U.CONFIG.DND5E.armorClasses?.[e];
		if (!t) return [];
		let r = (typeof t.armored != "boolean" || t.armored === !!n.equippedArmor) && (typeof t.shielded != "boolean" || t.shielded === !!n.equippedShield);
		return [[e, e === n.calc ? "live" : r ? "lower" : "unfit"]];
	}));
} }, us = {
	msak: "近战法术攻击",
	mwak: "近战武器攻击",
	rsak: "远程法术攻击",
	rwak: "远程武器攻击"
}, ds = {
	check: "属性检定",
	save: "属性豁免",
	skill: "技能检定",
	tool: "工具检定"
}, fs = [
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
		label: (e) => `全局${ds[e[1]]}调整值`
	},
	{
		path: /^system\.rolls\.attack\.bonus$/,
		label: "全局攻击调整值"
	},
	{
		path: /^system\.rolls\.attack\.(msak|mwak|rsak|rwak)\.bonus$/,
		label: (e) => `${us[e[1]]}调整值`
	},
	{
		path: /^system\.rolls\.damage\.(msak|mwak|rsak|rwak)\.bonus$/,
		label: (e) => `${us[e[1]]}伤害调整值`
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
], ps = String.raw`^system\.(?:damage\.(?:base|versatile)|activities\.[^.]+\.damage\.parts)`, ms = [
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
		path: RegExp(`${ps}\\.number$`),
		key: "DND5E.Number"
	},
	{
		path: RegExp(`${ps}\\.denomination$`),
		key: "DND5E.Die"
	},
	{
		path: RegExp(`${ps}\\.bonus$`),
		key: "DND5E.Bonus"
	},
	{
		path: RegExp(`${ps}\\.modifiers$`),
		key: "DND5E.RollModifiers"
	},
	{
		path: RegExp(`${ps}\\.types$`),
		key: "DND5E.Type"
	},
	{
		path: RegExp(`${ps}\\.custom\\.enabled$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.enabled.label"
	},
	{
		path: RegExp(`${ps}\\.custom\\.formula$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.custom.formula.label"
	},
	{
		path: RegExp(`${ps}\\.scaling\\.mode$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.mode.label"
	},
	{
		path: RegExp(`${ps}\\.scaling\\.number$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.number.label"
	},
	{
		path: RegExp(`${ps}\\.scaling\\.formula$`),
		key: "DND5E.DAMAGE.FIELDS.damage.parts.FIELDS.scaling.formula.label"
	}
], hs = (e) => {
	let t = ms.find((t) => t.path.test(e));
	return t ? j(t.key) : null;
}, gs = [/^system\.attributes\.ac\.formulas$/];
function _s(e, t) {
	let n = `DND5E.ARMORCLASS.FIELDS.${e.replace(/^system\./, "")}.element.${t}`;
	return [
		{
			value: "any",
			label: r("不限")
		},
		{
			value: "true",
			label: j(`${n}.required`) ?? p("true")
		},
		{
			value: "false",
			label: j(`${n}.excluded`) ?? p("false")
		}
	];
}
function vs(e) {
	let t = e.includes(".concentration.") ? "concentration" : "initiative", n = U.CONFIG.DND5E.defaultAbilities?.[t], i = W(U.CONFIG.DND5E.abilities?.[n]?.label);
	return i ? r("默认（{0}）", i) : "DND5E.Default";
}
var ys = (e, t) => {
	let n = cs.find((t) => t.path.test(e))?.options(e, t);
	if (n?.length) return n.map(([e, t]) => ({
		value: String(e),
		label: (typeof t == "string" ? W(t) : b(t) ? t : null) ?? p(String(e))
	}));
};
function bs(e) {
	let t = e?.choices;
	if (typeof t == "function" && (t = t()), t) return (Array.isArray(t) ? t.map((e) => [String(e), e]) : Object.entries(t)).map(([e, t]) => ({
		value: e,
		label: W(typeof t == "string" ? t : t?.label ?? t?.name ?? e) ?? p(e)
	}));
}
function xs(e) {
	let t = U.foundry.data.fields, n = U.dnd5e?.dataModels?.fields ?? {};
	if (e instanceof t.BooleanField) return "boolean";
	if (e instanceof t.NumberField) return "number";
	if (e instanceof t.HTMLField) return "html";
	if (e instanceof t.SetField || e instanceof t.ArrayField) {
		let n = e.element;
		return n instanceof t.StringField ? bs(n) ? "multi" : "tags" : null;
	}
	return n.FormulaField && e instanceof n.FormulaField ? "formula" : e instanceof t.StringField ? bs(e) ? "select" : "text" : null;
}
function Ss(e, t, n, r) {
	let i = U.foundry.data.fields;
	return Object.entries(e).flatMap(([e, a]) => {
		if (e.startsWith("_")) return [];
		let o = t ? `${t}.${e}` : e;
		if (a instanceof i.SchemaField) return Ss(a.fields, o, n, r);
		let s = a instanceof i.BooleanField && !!a.nullable, c = ys(`${n}.${o}`, r), l = s ? "select" : c && a instanceof i.SetField ? "multi" : c && (a instanceof i.StringField || a instanceof i.NumberField) ? "select" : xs(a);
		return l ? [{
			path: o,
			label: W(a.label) ?? hs(`${n}.${o}`),
			hint: W(a.hint),
			kind: l,
			...s ? {
				tri: !0,
				choices: _s(n, e)
			} : c ? {
				choices: c,
				...a instanceof i.NumberField ? { numeric: !0 } : {}
			} : {}
		}] : [];
	});
}
function Cs(e, t, n, i, a) {
	let o = U.foundry.data.fields, s = {
		path: t,
		label: W(e.label) ?? hs(t),
		hint: W(e.hint)
	};
	if (e instanceof o.SchemaField && !(e instanceof o.EmbeddedDataField && !e.fields)) {
		if (i > 4) return null;
		let r = Object.entries(e.fields ?? {}).map(([e, r]) => Cs(r, `${t}.${e}`, n?.[e], i + 1, a)).filter((e) => !!e);
		return r.length ? {
			...s,
			children: r
		} : null;
	}
	if (e.model instanceof o.DataField && e instanceof o.ObjectField && n && typeof n == "object") {
		if (i > 4) return null;
		let r = Object.keys(n).map((r) => Cs(e.model, `${t}.${r}`, n[r], i + 1, a)).filter((e) => !!e);
		return r.length ? {
			...s,
			children: r
		} : null;
	}
	if ((gs.some((e) => e.test(t)) || Yo(t)) && e instanceof o.ArrayField && e.element instanceof o.SchemaField) {
		if (Yo(t) && "_id" in e.element.fields) return null;
		let r = Ss(e.element.fields, "", t, a);
		return r.length ? {
			...s,
			kind: "records",
			fields: r,
			...Yo(t) ? { keepOrder: !0 } : {},
			blank: e.element.getInitialValue?.() ?? {},
			value: (Array.isArray(n) ? n : []).map((e) => JSON.parse(JSON.stringify(e)))
		} : null;
	}
	let c = ys(t, a), l = c && e instanceof o.SetField ? "multi" : c && (e instanceof o.StringField || e instanceof o.NumberField) ? "select" : xs(e);
	if (!l) return null;
	let u = e.options?.persisted === !1, d = u ? ws(a, t) : n, f = {
		...s,
		kind: l,
		value: d instanceof Set ? [...d] : d ?? null,
		...u ? { derived: !0 } : {}
	};
	c ? (f.choices = c, e instanceof o.NumberField && (f.numeric = !0)) : l === "select" && (f.choices = bs(e)), l === "multi" && !c && (f.choices = bs(e.element)), l === "multi" && ls[t] && Array.isArray(f.value) && (f.chipStates = ls[t](a, f.value));
	let p = fs.find((e) => e.path.test(t));
	return p && (l === "formula" && (f.stepper = !0), p.label && (f.label = r(typeof p.label == "function" ? p.label(t.match(p.path)) : p.label))), l === "number" && Object.assign(f, {
		min: e.min,
		max: e.max,
		step: e.step,
		integer: !!e.integer,
		nullable: !!e.nullable
	}), f;
}
var ws = (e, t) => t.split(".").reduce((e, t) => e == null ? void 0 : e instanceof Map ? e.get(t) : e[t], e);
function Ts(e, t) {
	let n = t.split(".");
	for (let t = n.length; t > 0; t--) {
		let r = n.slice(0, t).join("."), i = (r.startsWith("system.") ? e.system?.schema?.getField(r.slice(7)) : e.schema?.getField(r))?.label;
		if (typeof i == "string" && i) return i;
	}
	return null;
}
function Es(e, t) {
	let n = U.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {}, r = (e) => typeof e.type == "string" ? e.type : (Object.entries(U.CONST.ACTIVE_EFFECT_MODES ?? {}).find(([, t]) => t === e.mode)?.[0] ?? "").toLowerCase(), i = (e) => W(String(n[e]?.label ?? e));
	return [...e.allApplicableEffects?.() ?? []].flatMap((n) => [...n.system?.changes ?? n.changes ?? []].map((e, t) => ({
		c: e,
		changeIndex: t
	})).filter(({ c: e }) => e.key === t || e.key.startsWith(`${t}.`) || t.startsWith(`${e.key}.`)).map(({ c: t, changeIndex: a }) => {
		let o = n.parent && n.parent !== e ? I(n.parent, []).name : null, s = r(t);
		return {
			effect: n.id,
			itemId: n.parent && n.parent !== e ? n.parent.id : null,
			name: W(n.name),
			origin: o,
			active: !n.disabled && !n.isSuppressed,
			disabled: !!n.disabled,
			manual: !!n.flags?.["tavern-trpg"]?.manual,
			key: t.key,
			keyLabel: W(Ts(e, t.key)),
			mode: s ? i(s) : null,
			modeCode: s,
			value: t.value,
			changeIndex: a
		};
	}));
}
function Ds(e, t) {
	return {
		fieldInfo: (n, r) => e([], async () => {
			let e = t(n), i = r.itemId ? e.items.get(r.itemId) : e;
			if (!i) throw Error(`没有这件物品：${r.itemId}`);
			let { path: a } = r;
			r.itemId && /^(weapon|equipment|tool)$/.test(i.type) && (os = await Be().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，基础物品先不给下拉", e), /* @__PURE__ */ new Map())));
			let o = Zo(i, a) ?? (a === "system" ? i.system?.schema : a.startsWith("system.") ? i.system?.schema?.getField(a.slice(7)) : i.schema?.getField(a));
			if (!o) throw Error(`官方没有这个字段：${a}`);
			let s = Cs(o, a, ws(i._source, a), 0, i), c = r.itemId ? [] : Es(e, a), l = U.CONFIG.ActiveEffect.documentClass.CHANGE_TYPES ?? {};
			return {
				tree: s,
				effects: c,
				attribution: null,
				derived: null,
				modes: Object.entries(l).map(([e, t]) => ({
					value: e,
					label: W(String(t.label ?? e)) ?? p(e)
				})),
				durationUnits: [...U.CONST.ACTIVE_EFFECT_DURATION_UNITS ?? []].map((e) => ({
					value: e,
					label: W(`EFFECT.DURATION.UNITS.${e}`) ?? p(e)
				})),
				...r.itemId && i.system?.activities ? { activityTypes: $o(i, W) } : {}
			};
		}),
		specialTraits: (n) => e([], async () => {
			let e = t(n), i = e._source?.flags?.dnd5e ?? {}, a = e.flags?.dnd5e ?? {}, o = /* @__PURE__ */ new Map(), s = [];
			for (let [t, n] of Object.entries(U.CONFIG.DND5E.characterFlags ?? {})) {
				let r = U.foundry.utils.getProperty(i, t), c = U.foundry.utils.getProperty(a, t);
				if (n.deprecated && !r && !c) continue;
				let l = n.type === Boolean ? "boolean" : n.type === Number ? "number" : "string", u = n.choices ? Object.entries(n.choices).map(([e, t]) => ({
					value: e,
					label: W(String(typeof t == "string" ? t : t?.label ?? e))
				})) : null, d = String(n.section ?? "");
				o.has(d) || o.set(d, {
					group: "flags",
					label: W(d),
					fields: []
				});
				let f = Es(e, `flags.dnd5e.${t}`).filter((e) => e.active).map((e) => ({
					name: e.name,
					origin: e.origin
				})), p = W(String(n.name ?? t));
				o.get(d).fields.push({
					key: t,
					path: `flags.dnd5e.${t}`,
					name: p,
					hint: W(String(n.hint ?? "")),
					type: l,
					choices: u,
					value: r ?? null,
					placeholder: n.placeholder ?? null,
					granted: f
				}), c != null && c !== "" && c !== !1 && s.push({
					key: t,
					name: p,
					value: l === "boolean" ? null : c,
					by: f
				});
			}
			let c = U.foundry.data.fields, l = [], u = (t, n, r) => {
				if (t instanceof c.SchemaField) {
					Object.entries(t.fields).forEach(([e, t]) => u(t, `${n}.${e}`, r));
					return;
				}
				if (r && !n.endsWith(".bonus")) return;
				let i = Cs(t, n, ws(e._source, n), 0, e);
				i?.kind && l.push({
					key: n,
					path: n,
					name: i.label,
					hint: i.hint,
					type: i.kind === "formula" ? "formula" : i.kind === "number" ? "number" : "string",
					choices: null,
					value: i.value ?? null,
					placeholder: null,
					granted: Es(e, n).filter((e) => e.active).map((e) => ({
						name: e.name,
						origin: e.origin
					})),
					stepper: !!i.stepper
				});
			}, d = e.system?.schema?.fields ?? {};
			d.bonuses && u(d.bonuses, "system.bonuses", !1), d.rolls && u(d.rolls, "system.rolls", !0);
			let f = [...o.values()];
			return l.length && f.push({
				group: "bonuses",
				label: r("全局调整值"),
				fields: l
			}), {
				sections: f,
				active: s
			};
		})
	};
}
// src/rules/kernel/frame/hp-breakdown.ts
var Os = (e, t, n) => (t ?? []).map((t) => {
	let r = t.document?.parent;
	return {
		name: W(String(t.document?.name ?? t.label ?? "")) ?? p(String(t.label ?? "")),
		value: String(t.value ?? ""),
		origin: r && r !== e && r.documentName === "Item" ? I(r, n).name : null
	};
});
function ks(e, t, n) {
	if (!t) return null;
	let r = e.system?._source?.attributes?.hp ?? {}, i = t.data ?? {}, a = globalThis, o = Number(e.system?.abilities?.[a.CONFIG?.DND5E?.defaultAbilities?.hitPoints ?? "con"]?.mod ?? 0);
	return {
		levels: Number(t.levels ?? 0),
		classes: (t.classes ?? []).map((t) => {
			let r = e.items.get(t.id), i = r?.advancement?.byType?.HitPoints?.[0], a = Number(r?.system?.levels ?? 0);
			return {
				id: String(t.id),
				name: r ? I(r, n).name : p(String(t.name ?? "")),
				total: Number(t.total ?? 0),
				levels: a,
				recorded: i ? Object.keys(i.value ?? {}).length : 0,
				adjusted: Number(i ? i.getAdjustedTotal(o) : t.total ?? 0)
			};
		}),
		ability: t.ability ? {
			name: p(String(t.ability.name ?? "")),
			mod: Number(t.ability.mod ?? 0)
		} : null,
		bonuses: {
			level: String(r.bonuses?.level ?? ""),
			overall: String(r.bonuses?.overall ?? "")
		},
		effects: {
			max: Os(e, t.effects?.max, n),
			level: Os(e, t.effects?.bonuses, n),
			overall: Os(e, t.effects?.overall, n)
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
async function As(e, t) {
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
var js = globalThis, G = (e, t) => j(e) ?? p(t), Ms = (e) => W(js.CONFIG?.DND5E?.abilities?.[e]?.label) ?? p(e), Ns = (e) => !!js.CONFIG?.DND5E?.abilities?.[e], K = (e, t, n, r = null, i) => ({
	id: e,
	label: t,
	of: r,
	n,
	value: i ?? String(n)
}), Ps = (e) => e.reduce((e, t) => e + t.n, 0), Fs = (e, t) => Number(js.dnd5e?.utils?.simplifyBonus?.(e, t) ?? 0);
function Is(e, t, n) {
	let r = e.match(/^(?:attributes\.ac\.clamped\.([a-z]+)|attributes\.ac\.(dex)|abilities\.([a-z]+)\.mod)$/i), i = r ? (r[1] ?? r[2] ?? r[3]).toLowerCase() : null;
	return i && Ns(i) ? K(`term:${e}`, G("DND5E.AbilityModifier", ""), n, Ms(i), t) : e === "attributes.ac.flat" ? K("flat", G("DND5E.Flat", ""), n, null, t) : e === "attributes.prof" ? K("prof", G("DND5E.ProficiencyBonus", ""), n, null, t) : K(`term:${e}`, p(`@${e}`), n, null, t);
}
function Ls(e, t) {
	let n = e.system?.attributes?.ac;
	if (!n) return null;
	let i = Number(n.value ?? 0), a = (e) => G(`DND5E.ARMORCLASS.FIELDS.attributes.ac.${e}.label`, e);
	if (Number.isFinite(n.override)) return {
		total: i,
		formula: null,
		override: !0,
		rows: [K("override", a("override"), Number(n.override))]
	};
	let o = e.getRollData({ deterministic: !0 }), s = o.attributes?.ac ?? n, c = [], l = Number(s.base ?? 0), u = [];
	for (let [, e] of String(s.formula ?? "").matchAll(/@([a-z.0-9_-]+)/gi)) {
		let t = String(js.foundry.utils.getProperty(o, e));
		if (e === "attributes.ac.armor" || t === "0") continue;
		let n = Number(t);
		Number.isFinite(n) ? (l -= n, u.push(Is(e, t, n))) : u.push(Is(e, t, 0));
	}
	let d = String(s.formula ?? "").includes("@attributes.ac.armor"), f = n.equippedArmor, m = n.activeFormula?.label ?? n.label, h = d ? f ? I(f, t).name : G("DND5E.ARMORCLASS.Calculation.Unarmored", "Unarmored") : W(String(n.label ?? "")) ?? G("DND5E.PropertyBase", "Base");
	if (l ? c.push(K("base", h, l)) : u[0]?.id === "flat" && (u[0] = {
		...u[0],
		label: h,
		of: null
	}), c.push(...u), Number(n.shield) && c.push(K("shield", n.equippedShield ? I(n.equippedShield, t).name : G("DND5E.EquipmentShield", "Shield"), Number(n.shield))), Number(n.bonus)) {
		let t = (e._prepareActiveEffectAttributions?.("system.attributes.ac.bonus") ?? []).filter((e) => e.type === "add");
		for (let e of t) c.push(K(`effect:${e.document?.id ?? c.length}`, W(String(e.document?.name ?? e.label ?? "")) ?? p(String(e.label ?? "")), Number.isFinite(Number(e.value)) ? Number(e.value) : 0, null, String(e.value)));
		let r = Number(n.bonus) - Ps(t.length ? c.filter((e) => e.id.startsWith("effect:")) : []);
		r && c.push(K("bonus", a("bonus"), r));
	}
	Number(n.cover) && c.push(K("cover", a("cover"), Number(n.cover)));
	let g = i - Ps(c);
	return g && c.push(K(Number(n.min) === i ? "min" : "other", Number(n.min) === i ? a("min") : r("其他"), g)), {
		total: i,
		formula: m ? W(String(m)) : null,
		override: !1,
		rows: c
	};
}
function Rs(e) {
	let t = e.system?.attributes?.init;
	if (!t) return null;
	let n = String(t.ability || js.CONFIG?.DND5E?.defaultAbilities?.initiative || "dex"), i = [K("mod", G("DND5E.AbilityModifier", ""), Number(t.mod ?? 0), Ms(n))];
	Number.isNumeric?.(t.prof?.term) && Number(t.prof?.flat) && i.push(K("prof", G("DND5E.ProficiencyBonus", ""), Number(t.prof.flat)));
	let a = Fs(t.roll?.bonus, e.getRollData());
	a && i.push(K("bonus", W(e.system.schema?.getField?.("attributes.init.roll.bonus")?.label) ?? r("先攻加值"), a));
	let o = Number(t.total ?? 0), s = o - Ps(i);
	return s && i.push(K("other", r("其他加值"), s)), {
		total: o,
		formula: null,
		override: !1,
		rows: i
	};
}
function zs(e) {
	let t = e.system?.attributes?.concentration;
	if (!t) return null;
	let n = String(t.ability || js.CONFIG?.DND5E?.defaultAbilities?.concentration || "con"), i = [K("save", G("DND5E.SavingThrow", ""), Number(e.system?.abilities?.[n]?.save?.value ?? 0), Ms(n))], a = Fs(t.roll?.bonus, e.getRollData());
	a && i.push(K("bonus", W(e.system.schema?.getField?.("attributes.concentration.roll.bonus")?.label) ?? r("专注加值"), a));
	let o = Number(t.save ?? 0), s = o - Ps(i);
	return s && i.push(K("other", r("其他加值"), s)), {
		total: o,
		formula: null,
		override: !1,
		rows: i,
		limit: Number(t.limit ?? 1)
	};
}
function Bs(e) {
	let t = e.system?.skills;
	if (!t) return null;
	let n = e.getRollData(), i = {};
	for (let [e, a] of Object.entries(t)) {
		let t = [K("mod", G("DND5E.AbilityModifier", ""), Number(a.mod ?? 0), Ms(String(a.ability)))];
		Number(a.prof?.flat) && t.push(K("prof", G("DND5E.ProficiencyBonus", ""), Number(a.prof.flat)));
		let o = Fs(a.roll?.bonus, n);
		o && t.push(K("bonus", r("调整值"), o));
		let s = Number(a.total ?? 0), c = s - Ps(t);
		c && t.push(K("other", r("其他调整值"), c)), i[e] = {
			total: s,
			formula: null,
			override: !1,
			rows: t
		};
	}
	return i;
}
function Vs(e) {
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
var q = globalThis, Hs = { configure: !1 }, Us = { create: !1 }, Ws = () => [
	0,
	...Array.from({ length: 7 }, (e, t) => (t + 1) / 8).filter((e) => q.dnd5e.utils.formatCR(e, { narrow: !1 }).includes("/")),
	...Object.keys(q.CONFIG.DND5E.CR_EXP_LEVELS).map(Number).filter((e) => e > 0)
], Gs = {
	challengeRating: "challengeRating",
	totalLevel: "totalLevel"
}, Ks = (e, t) => {
	let n = e.flags?.["tavern-trpg"]?.[Gs[t]];
	return typeof n == "number" && Number.isFinite(n) ? n : null;
}, qs = (e) => {
	if (e.system.isNPC) return Number.isFinite(e.system.details?.xp?.value) ? e.system.details.xp.value : null;
	let t = Ks(e, "challengeRating");
	return t === null ? null : e.getCRExp(t);
}, Js = [
	/^_id$/,
	/^_stats(\.|$)/,
	/^type$/,
	/^items(\.|$)/,
	/^effects(\.|$)/,
	/^flags\.plutonium(\.|$)/,
	/^system\.advancement(\.|$)/
];
function Ys(e, t) {
	if (!t || Js.some((e) => e.test(t))) return !1;
	if (t.startsWith("flags.")) return t.split(".").length >= 3;
	let n = Qo(e, t);
	return n === null ? t.startsWith("system.") ? !!e.system?.schema?.getField?.(t.slice(7)) : !!e.schema?.getField?.(t) : n;
}
function Xs(e, t, n, r) {
	if (!Ys(e, t)) throw Error(`不能改这个字段：${t}`);
	if (!r) return { [t]: n };
	let i = t.lastIndexOf(".");
	return { [`${t.slice(0, i)}.-=${t.slice(i + 1)}`]: null };
}
var Zs = (e, t) => t ? e.items.get(t, { strict: !0 }) : e, Qs = (e) => JSON.parse(JSON.stringify(e ?? null, (e, t) => e === "document" || e === "anchor" || e === "fields" || e === "field" || e === "parent" ? void 0 : t));
function $s(e) {
	let t = /* @__PURE__ */ new Set([Object.prototype, q.foundry.abstract.DataModel.prototype]), n = [];
	for (let r = Object.getPrototypeOf(e); r && !t.has(r); r = Object.getPrototypeOf(r)) for (let [e, t] of Object.entries(Object.getOwnPropertyDescriptors(r))) t.get && !n.some(([t]) => t === e) && n.push([e, t.get]);
	return n;
}
function ec(e, t = 0, n = /* @__PURE__ */ new WeakSet()) {
	if (typeof e == "function") return;
	if (typeof e != "object" || !e) return e;
	if (t > 12 || n.has(e) || e instanceof q.foundry.abstract.Document) return;
	if (n.add(e), e instanceof Set) return [...e].map((e) => ec(e, t + 1, n));
	if (e instanceof Map) return Object.fromEntries([...Map.prototype.entries.call(e)].map(([e, r]) => [e, ec(r, t + 1, n)]));
	if (Array.isArray(e)) return e.map((e) => ec(e, t + 1, n));
	let r = {};
	for (let i of Object.keys(e)) {
		if (i === "parent" || i.startsWith("_")) continue;
		let a = ec(e[i], t + 1, n);
		a !== void 0 && (r[i] = a);
	}
	for (let [i, a] of $s(e)) {
		if (i in r || i === "parent" || i.startsWith("_")) continue;
		let o;
		try {
			o = a.call(e);
		} catch {
			o = void 0;
		}
		let s = ec(o, t + 1, n);
		s !== void 0 && (r[i] = s);
	}
	return r;
}
async function tc(e, t) {
	if (!e) return null;
	let n = new e({ document: t }), r = await n._prepareContext({ parts: [] });
	return n._preparePartContext(Object.keys(e.PARTS ?? {})[0] ?? "config", r, {});
}
var nc = {
	ability: (e, t) => e.rollAbilityCheck({ ability: t }, Hs, Us),
	tool: (e, t) => e.rollToolCheck({ tool: t }, Hs, Us),
	death: (e) => e.rollDeathSave({}, Hs, Us),
	hitDie: (e, t) => e.rollHitDie(t ? { denomination: t } : {}, Hs, Us),
	initiative: async (e) => {
		let t = e.getInitiativeRoll();
		return t ? (await t.evaluate({ allowInteractive: !1 }), [t]) : null;
	}
};
function rc(e, t, n) {
	return {
		sheet: (n, r = [], i, a) => e([], async () => {
			let e = t(n);
			if (i?.kind === "levels") {
				let t = await wo(e);
				return {
					levels: t,
					originGrowth: Mo(e, t, r),
					originGrants: await Ko(e, t, r, a?.off, a?.base)
				};
			}
			if (i?.kind === "parts") {
				let t = await ca(e, r, i.parts, !1);
				return {
					parts: t.parts,
					itemContext: t.itemContext
				};
			}
			let o = q.dnd5e?.applications?.actor ?? {}, s = g(), c = [...e.allApplicableEffects()], l = {
				id: e.id,
				name: e.name,
				img: e.img,
				type: e.type,
				maxLevel: q.CONFIG.DND5E.maxLevel,
				challengeRatings: Ws(),
				rewardXp: qs(e),
				levelingXp: q.game.settings.get("dnd5e", "levelingMode") !== "noxp",
				flags: Qs(e.flags ?? {}),
				system: ec(e.system),
				statuses: [...e.statuses ?? []],
				items: [...e.items].map((e) => ({
					...je(e),
					img: e.img,
					sort: e.sort,
					flags: Qs(e.flags ?? {}),
					system: ec(e.system),
					labels: Qs(e.labels ?? {})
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
					duration: Qs(e.duration),
					durationSource: Qs(e._source?.duration ?? null),
					changes: Qs(e.system?.changes ?? e.changes ?? [])
				}))
			};
			s.lap("data");
			let u = {
				items: [...e.items].map((t) => {
					let n = yi(t, e), i = bi(t, r);
					return {
						id: t.id,
						...I(t, r),
						...n ? { requirements: n } : {},
						...i ? { description: i } : {}
					};
				}),
				effects: c.map((e) => ({
					id: e.id,
					itemId: e.parent?.documentName === "Item" ? e.parent.id : null,
					name: fa(e),
					durationNote: pa(e)
				}))
			};
			s.lap("names");
			let d = await ca(e, r, i?.parts);
			s.lap("view");
			let f = await Co(e);
			s.lap("levels");
			let p = await Be().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), m = mo(e, r, f, a?.off ?? [], p);
			s.lap("traits");
			let h = d.base, _ = i?.kind === "page" ? Ao(e, h?.itemContext, h?.itemCategories, r) : void 0;
			s.lap("origins");
			let v = {
				hp: ks(e, await tc(o.HitPointsConfig, e), r),
				ac: Ls(e, r),
				init: Rs(e),
				concentration: zs(e),
				skills: Bs(e),
				proficiency: Vs(e)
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
					effects: ga(e, c, r),
					slots: _a(e),
					misfiled: va(e)
				},
				ms: s.done()
			};
		}),
		roster: (t) => e([], async () => {
			let e = F("actorSizes", q.CONFIG.DND5E.actorSizes), n = F("creatureTypes", q.CONFIG.DND5E.creatureTypes);
			return [...q.game.actors].filter((e) => !t || t.includes(e.id)).map((t) => {
				let r = ha([...t.allApplicableEffects()]), i = [e[t.system?.traits?.size], n[t.system?.details?.type?.value]].filter(Boolean);
				return {
					id: t.id,
					name: t.name,
					img: t.img,
					type: t.type,
					system: ec(t.system),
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
						classIdentifier: e.system?.classIdentifier ?? null,
						spellDc: e.system?.spellcasting?.ability && Number(e.system?.spellcasting?.save ?? e.system?.spellcasting?.dc ?? 0) || null
					})),
					conditions: r.filter(({ kind: e }) => e !== "effect").map(({ effect: e }) => fa(e)),
					effects: r.filter(({ kind: e }) => e === "effect").map(({ effect: e }) => fa(e)),
					kind: i
				};
			});
		}),
		difficulty: (t, n) => e([], async () => {
			let e = q.CONFIG.Actor.documentClass, r = (e) => e.map((e) => q.game.actors.get(e)).filter(Boolean), i = new e({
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
			}), o = i.system.level, s = i.system.creatures.length, [c, l, u] = (q.CONFIG.DND5E.ENCOUNTER_DIFFICULTY[o] ?? []).map((e) => e * s), d = await a.system.getDifficulty(i);
			return {
				rating: d,
				label: d ? j(`DND5E.ENCOUNTER.Difficulty.${d}`) : null,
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
			for (let t of r) if (t.kind === "set") await e.update(Xs(e, t.path, t.value, t.remove));
			else if (t.kind === "item") {
				let n = e.items.get(t.itemId, { strict: !0 });
				await n.update(Xs(n, t.path, t.value, t.remove));
			} else if (t.kind === "itemDelete") await e.deleteEmbeddedDocuments("Item", [t.itemId]);
			else if (t.kind === "effect") {
				let n = Zs(e, t.itemId).effects.get(t.effectId, { strict: !0 });
				await n.update(Xs(n, t.path, t.value, t.remove));
			} else if (t.kind === "effectCreate") await Zs(e, t.itemId).createEmbeddedDocuments("ActiveEffect", [t.data]);
			else if (t.kind === "effectDelete") await Zs(e, t.itemId).deleteEmbeddedDocuments("ActiveEffect", [t.effectId]);
			else if (t.kind === "status") await e.toggleStatusEffect(t.statusId, t.levels === void 0 ? { active: t.active ?? !0 } : { levels: t.levels });
			else if (t.kind === "activity") await es(e, t);
			else throw Error(`不认识的改动：${t.kind}`);
			return { edits: r.length };
		}, [n]),
		previewChallenge: (n, r) => e([], async () => {
			let e = t(n);
			if (r !== null && !Ws().includes(r)) throw Error("挑战等级不在可选范围内");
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
			return await q.dnd5e.applications.Award.awardXP(r, [e]), { value: e.system.details.xp.value };
		}, [n]),
		awardExperienceTo: (n, r, i) => e([], async () => {
			let e = [...new Set(n)].map((e) => t(e));
			if (!e.length) throw Error("请至少选一个接收经验的人物");
			let a = e.filter((e) => !e.system.isCharacter).map((e) => e.name);
			if (a.length) throw Error(`只有玩家角色类型能记经验：${a.join("、")}`);
			if (!Number.isSafeInteger(r) || r <= 0) throw Error("请输入有效的正整数经验值");
			if (!i && Math.floor(r / e.length) < 1) throw Error(`${r} XP 平分给 ${e.length} 人，每人不足 1 点`);
			let o = e.map((e) => Number(e.system.details.xp.value ?? 0));
			return await q.dnd5e.applications.Award.awardXP(r, e, { each: i }), e.map((e, t) => ({
				id: e.id,
				name: e.name,
				gained: Number(e.system.details.xp.value) - o[t],
				value: Number(e.system.details.xp.value)
			}));
		}, n),
		hitDieForPool: (n, r, i) => e(i, () => As(t(n), r), [n]),
		check: (r, i, a, o = []) => e(o, async () => {
			let e = nc[i];
			if (!e) throw Error(`没有这种检定：${i}`);
			return (await e(t(r), a))?.map(n) ?? null;
		}, [r]),
		glossary: () => e([], async () => {
			if (!fi()) throw Error("开机时没有记下登记表原值（registry-keys.ts）");
			let e = Object.fromEntries(Object.entries(q.CONFIG.DND5E ?? {}).map(([e, t]) => [e, F(e, t)]).filter(([, e]) => Object.keys(e).length)), t = [...q.Parser?.COIN_ABVS ?? []];
			return t.length && (e.currencies = Object.fromEntries(t.map((e) => [e, i(e, t)]))), {
				tables: e,
				statuses: (q.CONFIG.statusEffects ?? []).flatMap((e) => typeof e?.name == "string" ? [{
					id: e.id,
					name: P(e.name, gi(e.id)) ?? u(e.name, null),
					img: e.img ?? null,
					manualCondition: ma(e.id),
					hud: e.hud !== !1,
					special: Object.entries(q.CONFIG.specialStatusEffects ?? {}).find(([, t]) => t === e.id)?.[0] ?? null
				}] : [])
			};
		}),
		fieldLabels: (t) => e([], async () => t.map(({ actorId: e, path: t }) => {
			let n = q.game.actors.get(e), r = /^state\.(?:actor|items\.(.+?))\.((?:system|name|img|flags)(?:\..*)?)$/.exec(t);
			if (!n || !r) return null;
			let i = r[1] ? f([...n.items], r[1]) : n;
			if (!i) return null;
			let a = r[2].split(".");
			for (let e = a.length; e > 0; e--) {
				let t = a.slice(0, e).join("."), n = (t.startsWith("system.") ? i.system?.schema?.getField(t.slice(7)) : i.schema?.getField(t))?.label;
				if (typeof n == "string" && n) return {
					field: j(n) ?? P(n, null) ?? u(n, null),
					...r[1] ? { item: I(i, []).name } : {}
				};
			}
			return null;
		})),
		deleteActors: (t) => e([], async () => {
			let e = t.filter((e) => q.game.actors.get(e));
			return e.length && await q.CONFIG.Actor.documentClass.deleteDocuments(e), { deleted: e };
		})
	};
}
// src/rules/kernel/frame/commands-checks.ts
var ic = globalThis, ac = { configure: !1 }, oc = { create: !1 };
function sc(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return t ? t.replace(/^\+\s*/, "").trim() : "";
}
function cc(e, t = !0) {
	let n = {};
	e.mode === "adv" ? n.advantage = !0 : e.mode === "dis" && (n.disadvantage = !0), t && typeof e.target == "number" && Number.isFinite(e.target) && (n.target = e.target);
	let r = sc(e.bonus);
	return r && (n.rolls = [{ parts: [r] }]), n;
}
function lc(e, t) {
	let n = t.getFlag?.("dnd5e", "item"), i = n?.id ? e.items?.get?.(n.id) ?? n.data : null;
	return i?.name ? I(i, []).name : n ? fa(t) : r("专注");
}
function uc(e, t, n, r) {
	let i = ic.dnd5e?.dataModels?.shared?.D20RollModificationField;
	if (!i?.combineFields) return Number(ic.foundry?.utils?.getProperty?.(e.system, `${t.at(-1)}.mode`) ?? 0);
	let { advantage: a, disadvantage: o } = i.combineFields(e.system, t, { rules: {
		category: n,
		actor: e,
		rollData: r
	} });
	return a && !o ? 1 : !a && o ? -1 : 0;
}
function dc(e, t) {
	let n = e.system?.attributes?.death;
	if (!n) return null;
	let i = Number(e.system?.attributes?.hp?.value ?? 0), a = Number(n.success ?? 0), o = Number(n.failure ?? 0), s = null;
	i > 0 ? s = r("当前生命大于 0，无需死亡豁免") : a >= 3 ? s = r("死亡豁免已达 3 次成功") : o >= 3 && (s = r("死亡豁免已达 3 次失败"));
	let c = t ? uc(e, ["attributes.death.roll", "rolls.ability.save"], "save", t) : Number(n.roll?.mode ?? 0);
	return {
		available: !s,
		reason: s,
		success: a,
		failure: o,
		hp: i,
		mode: c
	};
}
var fc = (e) => ({
	success: Number(e.system?.attributes?.death?.success ?? 0),
	failure: Number(e.system?.attributes?.death?.failure ?? 0),
	hp: Number(e.system?.attributes?.hp?.value ?? 0),
	statuses: [...e.statuses ?? []].map(String)
});
function pc(e) {
	let t = (e?.dice?.find((e) => e.faces === 20))?.results?.find((e) => e.active)?.result;
	return t === 20 ? 20 : t === 1 ? 1 : null;
}
function mc(e) {
	return e?.hasAdvantage ? "adv" : e?.hasDisadvantage ? "dis" : "normal";
}
var hc = {
	ability: async (e, t, n) => {
		let r = String(t.key ?? "");
		if (!e.system?.abilities?.[r]) throw Error(`没有这项属性：${r}`);
		let i = (await e.rollAbilityCheck({
			ability: r,
			...cc(t)
		}, ac, oc))?.[0];
		if (!i) throw Error("属性检定未掷出");
		return gc("ability", r, r, i, n);
	},
	save: async (e, t, n) => {
		let r = String(t.key ?? "");
		if (!e.system?.abilities?.[r]) throw Error(`没有这项属性豁免：${r}`);
		let i = (await e.rollSavingThrow({
			ability: r,
			...cc(t)
		}, ac, oc))?.[0];
		if (!i) throw Error("属性豁免未掷出");
		return gc("save", r, r, i, n);
	},
	skill: async (e, t, n) => {
		let r = String(t.key ?? ""), i = e.system?.skills?.[r];
		if (!i) throw Error(`没有这项技能：${r}`);
		let a = t.ability && e.system?.abilities?.[t.ability] ? t.ability : String(i.ability ?? ""), o = (await e.rollSkill({
			skill: r,
			...t.ability ? { ability: a } : {},
			...cc(t)
		}, ac, oc))?.[0];
		if (!o) throw Error("技能检定未掷出");
		return gc("skill", r, a || null, o, n);
	},
	tool: async (e, t, n) => {
		let r = String(t.key ?? ""), i = e.system?.tools?.[r];
		if (!i) throw Error(`没有这项工具熟练：${r}`);
		let a = t.ability && e.system?.abilities?.[t.ability] ? t.ability : String(i.ability ?? ""), o = (await e.rollToolCheck({
			tool: r,
			...t.ability ? { ability: a } : {},
			...cc(t)
		}, ac, oc))?.[0];
		if (!o) throw Error("工具检定未掷出");
		return gc("tool", r, a || null, o, n);
	},
	initiative: async (e, t, n) => {
		if (!e.system?.attributes?.init) throw Error("这个人物没有先攻字段");
		let r = e.getInitiativeRollConfig();
		if (!r) throw Error("无法生成先攻掷骰配置");
		t.mode === "adv" ? r.options.advantage = !0 : t.mode === "dis" && (r.options.disadvantage = !0);
		let i = sc(t.bonus);
		i && r.parts.push(i), typeof t.target == "number" && Number.isFinite(t.target) && (r.options.target = t.target);
		let a = r.options?.fixed !== void 0, o = a ? new ic.CONFIG.Dice.BasicRoll(String(r.options.fixed), r.data, r.options) : new ic.CONFIG.Dice.D20Roll(["1d20", ...r.parts].join(" + "), r.data, r.options);
		return await o.evaluate({ allowInteractive: !1 }), {
			...gc("initiative", null, String(r.options?.ability ?? e.system.attributes.init.ability ?? "dex"), o, n),
			fixed: a
		};
	},
	concentration: async (e, t, n) => {
		let r = e.system?.attributes?.concentration;
		if (!r) throw Error("这个人物不支持专注检定");
		let i = t.dcFrom ?? (typeof t.damage == "number" && Number.isFinite(t.damage) ? "damage" : typeof t.target == "number" && Number.isFinite(t.target) ? "manual" : "default"), a = i === "damage" && typeof t.damage == "number" && Number.isFinite(t.damage) && t.damage >= 0 ? t.damage : null, o = i === "damage" && a !== null ? Number(e.getConcentrationDC(a)) : i === "manual" && typeof t.target == "number" && Number.isFinite(t.target) && t.target >= 0 ? t.target : 10, s = [...e.concentration?.effects ?? []].map((e) => String(e.id)), c = (await e.rollConcentration({
			...cc(t, !1),
			target: o
		}, ac, oc))?.[0];
		if (!c) throw Error("专注检定未掷出");
		let l = c.total >= o;
		!l && s.length > 0 && await e.endConcentration();
		let u = [...e.concentration?.effects ?? []].map((e) => String(e.id));
		return {
			...gc("concentration", null, String(r.ability || ic.CONFIG?.DND5E?.defaultAbilities?.concentration || "con"), c, n),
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
		let r = dc(e);
		if (!r) throw Error("这个人物不支持死亡豁免");
		if (!r.available) throw r.hp > 0 ? Error("当前生命大于 0，无需死亡豁免") : r.success >= 3 ? Error("死亡豁免已达 3 次成功") : Error("死亡豁免已达 3 次失败");
		let i = fc(e), a = (await e.rollDeathSave({ ...cc(t, !1) }, ac, oc))?.[0];
		if (!a) throw Error("死亡豁免未掷出");
		let o = fc(e);
		return {
			...gc("death", null, null, a, n),
			target: 10,
			success: a.total >= 10,
			death: {
				before: i,
				after: o
			}
		};
	}
};
function gc(e, t, n, r, i) {
	let a = i(r), o = typeof r.options?.target == "number" && Number.isFinite(r.options.target) ? r.options.target : null, s = o === null ? null : a.total >= o;
	return {
		kind: e,
		key: t,
		ability: n,
		formula: String(a.formula ?? ""),
		total: Number(a.total ?? 0),
		target: o,
		success: s,
		natural: pc(a),
		mode: mc(r),
		isCritical: !!a.isCritical,
		isFumble: !!a.isFumble,
		fixed: !1,
		dice: a.dice ?? []
	};
}
function _c(e, t, n) {
	return {
		checkOptions: (n) => e([], async () => {
			let e = t(n), i = ic.CONFIG.DND5E, a = ic.dnd5e.documents.Trait, o = e.getRollData({ roll: !0 }), c = F("abilities", i.abilities), l = F("skills", i.skills), u = Object.keys(i.abilities ?? {}).filter((t) => e.system?.abilities?.[t]).map((t) => {
				let n = e.system.abilities[t], r = Number(n.mod ?? 0), i = Number(e.system?.attributes?.prof ?? 0);
				return {
					key: t,
					label: c[t] ?? p(t),
					mod: r,
					save: Number(n.save?.value ?? n.save ?? 0),
					dc: Number(n.dc ?? 8 + i + r),
					checkMode: uc(e, [`abilities.${t}.check.roll`, "rolls.ability.check"], "check", o),
					saveMode: uc(e, [`abilities.${t}.save.roll`, "rolls.ability.save"], "save", o)
				};
			}), d = Object.keys(i.skills ?? {}).filter((t) => e.system?.skills?.[t]).map((t) => {
				let n = e.system.skills[t], r = String(n.ability ?? i.skills[t]?.ability ?? "");
				return {
					key: t,
					label: l[t] ?? p(t),
					ability: r,
					total: Number(n.total ?? 0),
					passive: Number(n.passive ?? 0),
					proficient: Number(n.proficient ?? 0),
					mode: uc(e, [
						`abilities.${r}.check.roll`,
						"rolls.ability.check",
						"rolls.ability.skill",
						`skills.${t}.roll`
					], "check", o)
				};
			}), f = Object.keys(e.system?.tools ?? {}), m = f.length ? await Be().catch((e) => (console.warn("[trpg-assistant] 基础物品编号读取失败", e), /* @__PURE__ */ new Map())) : /* @__PURE__ */ new Map(), h = f.map((t) => {
				let n = e.system.tools[t], r = i.tools?.[t]?.id ?? t, c = String(a.getBaseItem(r, { indexOnly: !0 })?.name ?? a.keyLabel(t, { trait: "tool" }) ?? t), l = m.get(t), u = l ? s(c, l, !0) : P(c, null) ?? p(c), d = String(n.ability ?? i.tools?.[t]?.ability ?? "int");
				return {
					key: t,
					label: u,
					ability: d,
					total: Number(n.total ?? 0),
					proficient: Number(n.proficient ?? 0),
					mode: uc(e, [
						`abilities.${d}.check.roll`,
						"rolls.ability.check",
						"rolls.ability.tool",
						`tools.${t}.roll`
					], "check", o)
				};
			}), g = e.system?.attributes?.init, _ = g ? e.getInitiativeRollConfig() : null, v = String(g?.ability || i.defaultAbilities?.initiative || "dex"), y = g ? {
				total: Number(g.total ?? 0),
				ability: v,
				fixed: typeof _?.options?.fixed == "number" ? _.options.fixed : null,
				mode: uc(e, [
					`abilities.${v}.check.roll`,
					"attributes.init.roll",
					"rolls.ability.check"
				], "check", o)
			} : null, b = [...e.items ?? []].filter((e) => (e.type === "class" || e.type === "subclass") && e.system?.spellcasting?.ability).flatMap((e) => {
				let t = Number(e.system.spellcasting.save ?? e.system.spellcasting.dc ?? 0);
				return t > 0 ? [{
					id: String(e.id),
					label: I(e, []).name,
					ability: String(e.system.spellcasting.ability),
					dc: t
				}] : [];
			}), x = Number(e.system?.attributes?.spell?.dc ?? 0);
			!b.length && x > 0 && b.push({
				id: "actor-spell",
				label: r("施法豁免"),
				ability: String(e.system?.attributes?.spellcasting || ""),
				dc: x
			});
			let S = e.system?.attributes?.concentration, C = String(S?.ability || i.defaultAbilities?.concentration || "con"), w = S ? {
				save: Number(S.save ?? 0),
				ability: C,
				mode: uc(e, [
					`abilities.${C}.save.roll`,
					"attributes.concentration.roll",
					"rolls.ability.save"
				], "save", o),
				effects: [...e.concentration?.effects ?? []].map((t) => ({
					id: String(t.id),
					name: lc(e, t)
				}))
			} : null;
			return {
				id: e.id,
				name: String(e.name ?? ""),
				isNPC: !!e.system?.isNPC,
				abilities: u,
				skills: d,
				tools: h,
				spellDcs: b,
				init: y,
				concentration: w,
				death: dc(e, o)
			};
		}),
		checkRoll: (r, i, a = []) => e(a, async () => {
			let e = hc[i.kind];
			if (!e) throw Error(`不支持的检定类型：${String(i.kind)}`);
			return e(t(r), i, n);
		}, [r])
	};
}
// src/rules/kernel/frame/commands-activity-roll.ts
var vc = globalThis, yc = { configure: !1 }, bc = { create: !1 };
function xc(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return t ? t.replace(/^\+\s*/, "").trim() : "";
}
function Sc(e) {
	return e?.hasAdvantage ? "adv" : e?.hasDisadvantage ? "dis" : "normal";
}
function Cc(e) {
	let t = (e?.dice?.find((e) => e.faces === 20))?.results?.find((e) => e.active)?.result;
	return t === 20 ? 20 : t === 1 ? 1 : null;
}
function wc(e) {
	if (!e) return null;
	let t = vc.CONFIG.DND5E, n = t?.damageTypes?.[e]?.label ?? t?.healingTypes?.[e]?.label;
	return n ? String(vc.game.i18n.localize(n)) : null;
}
function Tc(e, t, n) {
	return {
		activityAttackRoll: (r, i, a = []) => e(a, async () => {
			let e = t(r).items.get(i.itemId, { strict: !0 }), a = [...e.system.activities?.contents ?? []], o = (i.activityId ? e.system.activities?.get(i.activityId) : null) ?? a.find((e) => e.type === "attack");
			if (!o || typeof o.rollAttack != "function") throw Error("这项物品没有可用的命中动作");
			let s = xc(i.bonus), c = {};
			i.mode === "adv" ? c.advantage = !0 : i.mode === "dis" && (c.disadvantage = !0);
			let l = {
				ammunition: !1,
				rolls: [{
					options: c,
					...s ? { parts: [s] } : {}
				}],
				...typeof i.target == "number" && Number.isFinite(i.target) ? { target: i.target } : {}
			}, u = (await o.rollAttack(l, yc, bc))?.[0];
			if (!u) throw Error("未能掷出攻击检定");
			let d = n(u), f = typeof u.options?.target == "number" && Number.isFinite(u.options.target) ? u.options.target : null, p = (o.damage?.parts?.length ? o : null) ?? a.find((e) => e.damage?.parts?.length) ?? a.find((e) => e.type === "heal") ?? null;
			return {
				itemId: String(e.id),
				activityId: String(o.id),
				formula: String(d.formula ?? ""),
				total: Number(d.total ?? 0),
				target: f,
				success: f === null ? null : Number(d.total ?? 0) >= f,
				natural: Cc(d),
				mode: Sc(u),
				isCritical: !!d.isCritical,
				isFumble: !!d.isFumble,
				dice: d.dice ?? [],
				hasDamage: !!p,
				damageActivityId: p ? String(p.id) : null
			};
		}, [r]),
		activityDamageRoll: (r, i, a = []) => e(a, async () => {
			let e = t(r).items.get(i.itemId, { strict: !0 }), a = [...e.system.activities?.contents ?? []], o = (i.activityId ? e.system.activities?.get(i.activityId) : null) ?? a.find((e) => e.damage?.parts?.length) ?? a.find((e) => e.type === "heal");
			if (!o || typeof o.rollDamage != "function") throw Error("这项物品没有可用的伤害或治疗公式");
			let s = xc(i.bonus), c = String(o.damage?.parts?.[0]?.types?.first?.() ?? o.healing?.types?.first?.() ?? ""), l = {
				isCritical: !!i.critical,
				...s ? { rolls: [{
					parts: [s],
					data: o.getRollData?.() ?? {},
					options: c ? { type: c } : {}
				}] } : {}
			}, u = await o.rollDamage(l, yc, bc);
			if (!u?.length) throw Error("未能掷出伤害公式");
			let d = u.map((e) => {
				let t = n(e), r = String(e.options?.type ?? e.options?.types?.[0] ?? "");
				return {
					formula: String(t.formula ?? ""),
					total: Number(t.total ?? 0),
					type: r,
					typeLabel: wc(r),
					dice: t.dice ?? []
				};
			});
			return {
				itemId: String(e.id),
				activityId: String(o.id),
				isCritical: d.some((e, t) => !!u[t]?.isCritical) || !!i.critical,
				isHealing: o.type === "heal",
				total: d.reduce((e, t) => e + t.total, 0),
				formula: d.map((e) => e.formula).filter(Boolean).join(" + "),
				parts: d
			};
		}, [r])
	};
}
// src/rules/kernel/frame/workflow-helpers.ts
var Ec = globalThis, Dc = /* @__PURE__ */ new Set([
	"summon",
	"enchant",
	"transform",
	"teleport",
	"order"
]);
function Oc(e) {
	return String(e ?? "").replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
}
function kc(e) {
	let t = typeof e == "string" ? e.trim() : "";
	return t ? t.replace(/^\+\s*/, "").trim() : "";
}
function Ac(e) {
	return e?.hasAdvantage ? "adv" : e?.hasDisadvantage ? "dis" : "normal";
}
function jc(e) {
	let t = ((e?.dice)?.find((e) => e.faces === 20))?.results?.find((e) => e.active)?.result;
	return t === 20 ? 20 : t === 1 ? 1 : null;
}
function Mc(e, t) {
	let n = String(e ?? "");
	if (!n) return "";
	try {
		return String(t ? Ec.game.i18n.format(n, t) : Ec.game.i18n.localize(n));
	} catch {
		return n;
	}
}
function Nc(e) {
	if (!e) return null;
	let t = Ec.CONFIG?.DND5E, n = t?.damageTypes?.[e]?.label ?? t?.healingTypes?.[e]?.label;
	return n ? Mc(n) : null;
}
function Pc(e) {
	return e === "adv" ? { advantage: !0 } : e === "dis" ? { disadvantage: !0 } : {};
}
function Fc(e, t) {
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
var Ic = {
	summon: "召唤单位需要场地位置，本次仅完成资源/专注消耗与战报记录，请在场上手动放置召唤物。",
	enchant: "附魔/强化物品暂不在行动弹窗内修改目标物品，本次仅完成资源消耗与战报记录。",
	transform: "变形/变身形态替换请配合人物详情手动调整，本次仅完成资源消耗与战报记录。",
	teleport: "传送位移需要地图坐标，本次仅完成资源消耗与战报记录。",
	order: "据点/设施指令暂不直接改据点数据，本次仅完成消耗与战报记录。"
};
function Lc(e, t, n, r = 0) {
	let i = e.items.get(t, { strict: !0 }), a = [...i.system.activities?.contents ?? []].filter((e) => !e.isHidden && e.canUse !== !1), o = (n ? i.system.activities?.get(n) : null) ?? a[0];
	if (!o) throw Error("这项物品没有可用的活动");
	let s = i, c = o, l = null;
	if (o.type === "forward") {
		let e = o.activity?.id, t = e ? i.system.activities?.get(e) : null;
		t && (l = o, c = t);
	} else if (o.type === "cast") {
		let e = o.cachedSpell;
		e && (l = o, s = e, c = [...e.system.activities?.contents ?? []].filter((e) => !e.isHidden)[0] ?? o);
	}
	let u = Fc(s, r), d = u.system.activities?.get(c.id) ?? c, f = String(d.type || "utility"), p = Dc.has(f);
	return {
		sourceItem: i,
		sourceActivity: o,
		effectiveItem: u,
		effectiveActivity: d,
		linkedCauseActivity: l,
		degraded: p,
		degradedReason: p ? Ic[f] ?? "该类型活动涉及地图/扩展操作，本次仅完成资源与战报记录。" : null
	};
}
function Rc(e) {
	let t = e.flags?.["trpg-assistant"]?.category;
	return t === "party" || t === "npc" || t === "enemy" ? t : e.type === "npc" ? "npc" : "party";
}
function zc(e, t) {
	let n = e.system?.traits?.[t]?.value, r = n instanceof Set ? [...n] : Array.isArray(n) ? n : [], i = t === "ci" ? Ec.CONFIG?.DND5E?.conditionTypes : Ec.CONFIG?.DND5E?.damageTypes;
	return r.map((e) => Mc(i?.[e]?.label || e));
}
function Bc(e) {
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
		category: Rc(e),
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
			di: zc(e, "di"),
			dr: zc(e, "dr"),
			dv: zc(e, "dv"),
			ci: zc(e, "ci")
		}
	};
}
function Vc(e) {
	let t = e?.damage?.parts ?? [], n = [];
	for (let e of t) {
		let t = String(e?.formula ?? "").trim();
		if (!t) continue;
		let r = Nc(String(e?.types?.first?.() ?? ""));
		n.push(r ? `${t} ${r}` : t);
	}
	if (!n.length && e?.healing?.formula) {
		let t = Nc(String(e.healing.types?.first?.() ?? "healing"));
		n.push(t ? `${e.healing.formula} ${t}` : String(e.healing.formula));
	}
	return n.join(" + ");
}
function Hc(e, t, n) {
	let r = e.system.attributes.hp, i = Number(r.value ?? 0), a = Number(r.temp ?? 0), o = Number(r.effectiveMax ?? Number(r.max ?? 0) + Number(r.tempmax ?? 0)), s = Number.isFinite(Number(r.damage)) ? Number(r.damage) : Math.max(0, o - i), c = e.calculateDamage(Ec.foundry.utils.deepClone(t), { ...n });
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
// src/rules/kernel/frame/workflow-commit.ts
var Uc = globalThis, Wc = { configure: !1 }, Gc = { create: !1 };
function Kc(e, t) {
	let n = {
		subsequentActions: !1,
		legacy: !1
	};
	e.spellSlot && (n.spell = { slot: e.spellSlot }), typeof e.scalingValue == "number" && Number.isFinite(e.scalingValue) && (n.scaling = Math.max(0, Math.trunc(e.scalingValue) - 1));
	let r = {};
	return e.consumeAction !== void 0 && (r.action = e.consumeAction), e.consumeSpellSlot !== void 0 && (r.spellSlot = e.consumeSpellSlot), e.consumeResources !== void 0 && (r.resources = e.consumeResources), Object.keys(r).length && (n.consume = r), t && (n.cause = { resources: e.causeResources ?? !0 }), (e.concentrationBegin !== void 0 || e.concentrationEnd !== void 0) && (n.concentration = {
		...e.concentrationBegin === void 0 ? {} : { begin: e.concentrationBegin },
		...e.concentrationEnd ? { end: e.concentrationEnd } : {}
	}), n;
}
async function qc(e, t) {
	let n = e(t.casterId), r = Lc(n, t.itemId, t.activityId, 0), { sourceItem: i, sourceActivity: a, degradedReason: o } = r, s = r.effectiveActivity, c = r.effectiveItem, l = Kc(t.usage, !!r.linkedCauseActivity);
	if (a.type === "cast") {
		let e = a.cachedSpell;
		if (!e && typeof a.getCachedSpellData == "function") {
			let t = await a.getCachedSpellData();
			t && (e = (await n.createEmbeddedDocuments("Item", [t]))?.[0]);
		}
		if (e) {
			c = e;
			let n = [...e.system?.activities?.contents ?? []].filter((e) => !e.isHidden);
			n[0] && (s = n[0], l.cause = {
				activity: a.relativeUUID,
				resources: t.usage.causeResources ?? !0
			});
		}
	} else a.type === "forward" && r.linkedCauseActivity && (l.cause = {
		activity: a.relativeUUID,
		resources: t.usage.causeResources ?? !0
	});
	if (!await s.use(l, Wc, Gc)) throw Error("活动消耗未完成（资源、法术位或专注上限不足）");
	if (t.usage.ammunition) {
		let e = n.items?.get?.(t.usage.ammunition), r = Number(e?.system?.quantity ?? 0), i = Math.min(r, Math.max(1, Math.trunc(Number(t.ammoSpent ?? 1))));
		e && r > 0 && i > 0 && await e.update({ "system.quantity": r - i });
	}
	let u = [];
	if (t.usage.consumeSpellSlot && t.usage.spellSlot) {
		let e = n.system?.spells?.[t.usage.spellSlot];
		u.push(`消耗 ${e?.label ?? t.usage.spellSlot}（余 ${e?.value ?? 0}/${e?.max ?? 0}）`);
	}
	let d = n.items?.get?.(i.id);
	if (d) {
		let e = d.system?.uses;
		e?.max && u.push(`${d.name} 次数余 ${e.value}/${e.max}`), Number.isFinite(d.system?.quantity) && d.system.quantity !== i.system?.quantity && u.push(`${d.name} 数量余 ${d.system.quantity}`);
	}
	t.usage.concentrationBegin && u.push(`已进入专注（${i.name}）`);
	let f = [];
	if (t.applyToTargets) {
		let n = [...c.effects ?? [], ...i.effects ?? []];
		for (let r of t.targets) {
			let t = e(r.actorId), a = t.system?.attributes?.hp ?? {}, o = Number(a.value ?? 0), s = Number(a.temp ?? 0);
			r.damages.length > 0 && r.multiplier > 0 && await t.applyDamage(Uc.foundry.utils.deepClone(r.damages), { multiplier: r.multiplier }), r.endConcentration && typeof t.endConcentration == "function" && await t.endConcentration();
			let l = [];
			if (r.effectIds.length > 0) {
				let e = [], a = /* @__PURE__ */ new Set();
				for (let t of r.effectIds) {
					if (a.has(t)) continue;
					a.add(t);
					let r = n.find((e) => String(e.id) === t);
					if (!r) continue;
					let o = r.toObject();
					delete o._id, o.transfer = !1, o.origin = o.origin ?? c.uuid ?? i.uuid, e.push(o), l.push(String(o.name ?? "状态效果"));
				}
				e.length && await t.createEmbeddedDocuments("ActiveEffect", e);
			}
			let u = t.system?.attributes?.hp ?? {};
			f.push({
				actorId: String(t.id),
				actorName: String(t.name ?? ""),
				hpBefore: o,
				hpAfter: Number(u.value ?? o),
				tempBefore: s,
				tempAfter: Number(u.temp ?? s),
				concentrationEnded: !!r.endConcentration,
				effectsApplied: l
			});
		}
	}
	return {
		casterId: String(n.id),
		casterName: String(n.name ?? ""),
		itemName: String(i.name ?? ""),
		activityName: String(a.name ?? s.name ?? ""),
		degradedReason: o,
		casterSummary: u,
		targetResults: f
	};
}
// src/rules/kernel/frame/workflow-prepare-parts.ts
var Jc = globalThis, Yc = {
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
function Xc(e) {
	let t = String(e.type || "utility"), n = t === "summon" || t === "enchant" || t === "transform" || t === "teleport" || t === "order", r = e.labels?.activation ?? (e.activation?.type ? Mc(Jc.CONFIG?.DND5E?.activityActivationTypes?.[e.activation.type]?.label) : ""), i = String(e.name || "").trim(), a = Yc[t] ?? String(Mc(e.metadata?.title) || t), o = !i || i.toLowerCase() === t || i === String(e.metadata?.title) ? a : Yc[i.toLowerCase()] ?? i;
	return {
		id: String(e.id),
		name: o,
		type: t,
		resolvedType: t,
		activationLabel: String(r || ""),
		rangeLabel: String(e.labels?.range ?? ""),
		targetLabel: String(e.labels?.target ?? ""),
		isSpell: !!e.isSpell,
		isHeal: t === "heal",
		hasAttack: t === "attack",
		hasSave: t === "save",
		hasDamage: t === "heal" || !!e.damage?.parts?.length,
		hasCheck: t === "check",
		hasFormula: t === "utility" && !!String(e.roll?.formula ?? "").trim(),
		degraded: n,
		degradedReason: null
	};
}
function Zc(e) {
	if (!e) return {};
	let t = {};
	e.spellSlot !== void 0 && (t.spell = { slot: e.spellSlot }), typeof e.scalingValue == "number" && Number.isFinite(e.scalingValue) && (t.scaling = Math.max(0, Math.trunc(e.scalingValue) - 1));
	let n = {}, r = !1;
	return e.consumeAction !== void 0 && (n.action = e.consumeAction, r = !0), e.consumeSpellSlot !== void 0 && (n.spellSlot = e.consumeSpellSlot, r = !0), e.consumeResources !== void 0 && (n.resources = e.consumeResources, r = !0), r && (t.consume = n), e.causeResources !== void 0 && (t.cause = { resources: e.causeResources }), (e.concentrationBegin !== void 0 || e.concentrationEnd !== void 0) && (t.concentration = {
		...e.concentrationBegin === void 0 ? {} : { begin: e.concentrationBegin },
		...e.concentrationEnd === void 0 ? {} : { end: e.concentrationEnd }
	}), t;
}
function Qc(e, t, n, r, i, a) {
	if (!n.requiresSpellSlot || i.scaling === !1) return [];
	let o = e.system?.spells ?? {};
	if (r) {
		let e = r.consumption?.scaling, n = r.getRollData?.({ deterministic: !0 }) ?? {}, i = e?.max ? Number(Jc.dnd5e?.utils?.simplifyBonus?.(e.max, n) ?? 1) : 9, a = Number(r.spell?.level ?? t.system?.level ?? 1), o = e?.allowed ? e.max ? a + i - 1 : 9 : a;
		return Object.entries(Jc.CONFIG?.DND5E?.spellLevels ?? {}).filter(([e]) => Number(e) >= a && Number(e) <= o).map(([e, t]) => ({
			value: `spell${e}`,
			label: String(t),
			level: Number(e),
			available: 1,
			max: 1,
			disabled: !1,
			type: "linked"
		}));
	}
	let s = Number(t.system?.level ?? 1), c = Object.values(o).reduce((e, t) => t?.max ? Math.max(e, Number(t.level ?? 0)) : e, 0), l = Jc.CONFIG?.DND5E?.spellcasting?.[t.system?.method], u = [];
	for (let [e, n] of Object.entries(o)) {
		if (!n?.max || Number(n.level ?? 0) < s || Number(n.level ?? 0) > c || !n.type || l?.exclusive?.spells && t.system.method !== n.type) continue;
		let r = Jc.CONFIG?.DND5E?.spellcasting?.[n.type];
		if (r?.exclusive?.slots && t.system.method !== n.type) continue;
		let i = r?.isSingleLevel ? n.level : n.label, o = Mc(`DND5E.SpellLevel${String(n.type).charAt(0).toUpperCase()}${String(n.type).slice(1)}`, {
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
function $c(e, t, n) {
	let r = [], i = t === "consume.resources" ? n.consume?.resources : n.cause?.resources, a = Array.isArray(i);
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		if (s.hasZeroCost?.(n)) continue;
		let c = a ? i.includes(o) : i !== !1 && n.consume !== !1, l = s.getConsumptionLabels?.(n, c) ?? {}, u = Oc(l.hint);
		r.push({
			keyPath: t,
			index: o,
			label: Oc(l.label) || `消耗项 ${o + 1}`,
			hint: u,
			checked: c,
			warn: c ? !!l.warn : !1,
			warnText: c && l.warn ? u || "可用次数或数量不足" : null,
			hasCost: !0
		});
	}
	return r;
}
function el(e, t) {
	if (e.type !== "check") return null;
	let n = [...e.check?.associated ?? []];
	!n.length && t.type === "tool" && t.system?.type?.baseItem && n.push(t.system.type.baseItem);
	let r = n[0] ?? "", i = Jc.CONFIG?.DND5E, a = r && r in (i?.skills ?? {}) ? "skill" : r && r in (i?.tools ?? {}) ? "tool" : "ability", o = String((r ? e.getAbility?.(r) : null) ?? e.check?.ability ?? "") || null, s = Number(e.check?.dc?.value), c = a === "skill" ? Mc(i?.skills?.[r]?.label || r) : a === "tool" ? i?.tools?.[r]?.label ? Mc(i.tools[r].label) : r : Mc(i?.abilities?.[o ?? ""]?.label || o || "属性检定");
	return {
		kind: a,
		key: r || o || "str",
		ability: o,
		dc: Number.isFinite(s) ? s : null,
		label: c
	};
}
function tl(e) {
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
var nl = globalThis, rl = {
	half: "豁免通过半伤",
	none: "豁免通过免伤",
	full: "豁免通过仍受全伤"
};
function il(e, t) {
	let n = typeof t.overrides?.scalingValue == "number" && Number.isFinite(t.overrides.scalingValue) ? Math.max(0, Math.trunc(t.overrides.scalingValue) - 1) : 0, { sourceItem: r, sourceActivity: i, effectiveItem: a, effectiveActivity: o, linkedCauseActivity: s, degraded: c, degradedReason: l } = Lc(e, t.itemId, t.overrides?.activityId ?? t.activityId, n), u = o._prepareUsageConfig(Zc(t.overrides)), d = o, f = a, p = r.getFlag?.("dnd5e", "spellLevel"), m = 0;
	if (p) m = Math.max(0, Number(p.value ?? 0) - Number(p.base ?? 0));
	else if (o.isSpell && !s && u.spell?.slot) {
		let t = Number(e.system?.spells?.[u.spell.slot]?.level ?? 0);
		t && (m = Math.max(0, t - Number(a.system?.level ?? 0)));
	} else typeof u.scaling == "number" && (m = Math.max(0, u.scaling));
	if (m !== n) {
		let n = Lc(e, t.itemId, i.id, m);
		d = n.effectiveActivity, f = n.effectiveItem;
	}
	let h = !s && !!(d.requiresSpellSlot && d.consumption?.spellSlot) && (u.consume === !0 || u.consume?.spellSlot !== !1), g = Qc(e, f, d, s, u, h), _ = u.spell?.slot && g.some((e) => e.value === u.spell.slot) ? u.spell.slot : g.find((e) => !e.disabled)?.value ?? g[0]?.value ?? null, v = nl.CONFIG?.DND5E?.activityActivationTypes?.[d.activation?.type], y = !1, b = null, x = !1, S = !1;
	if (v?.consume) {
		let t = nl.foundry?.utils?.getProperty?.(e.system, v.consume.property);
		if (t) {
			y = !0;
			let e = Number(d.activation?.value ?? 1);
			S = u.consume !== !1 && u.consume?.action !== !1, b = `${Mc(v.label)}（需 ${e}，余 ${t.value}）`, x = S && Number(t.value ?? 0) < e;
		}
	}
	let C = [...$c([...d.consumption?.targets ?? []], "consume.resources", u), ...s && (!d.isSpell || d.consumption?.spellSlot) ? $c([...s.consumption?.targets ?? []], "cause.resources", u) : []], w = (s ?? d).consumption?.scaling, T = null, ee = !1;
	if (!d.requiresSpellSlot && w?.allowed && u.scaling !== !1) {
		let e = (s ?? d).getRollData?.({ deterministic: !0 }) ?? {}, t = w.max ? Number(nl.dnd5e?.utils?.simplifyBonus?.(w.max, e) ?? 1) : 99;
		t > 1 && (ee = !0, T = t);
	}
	let te = !!nl.game?.settings?.get?.("dnd5e", "disableConcentration"), E = !!d.requiresConcentration && !te, ne = Number(e.system?.attributes?.concentration?.limit ?? 1), re = [...e.concentration?.effects ?? []].map((t) => {
		let n = t.getFlag?.("dnd5e", "item") ?? t.flags?.dnd5e?.item;
		return {
			id: String(t.id),
			label: String(n?.data?.name ?? e.items?.get?.(n?.id)?.name ?? t.name ?? "专注效果")
		};
	}), ie = E ? t.overrides?.concentrationBegin ?? u.concentration?.begin ?? !0 : !1, ae = E && ie && ne > 0 && re.length >= ne, D = t.overrides?.concentrationEnd === void 0 ? u.concentration?.end ?? null : t.overrides.concentrationEnd, oe = (f.system?.attackModes ?? []).map((e) => ({
		value: String(e.value),
		label: String(e.label)
	})), se = (f.system?.ammunitionOptions ?? []).map((e) => ({
		value: String(e.value),
		label: String(e.label)
	})), ce = t.overrides?.attackMode ?? f.getFlag?.("dnd5e", `last.${d.id}.attackMode`) ?? oe[0]?.value ?? "", le = t.overrides?.ammunition ?? f.getFlag?.("dnd5e", `last.${d.id}.ammunition`) ?? se[0]?.value ?? "", ue = [...d.save?.ability ?? []].map((e) => ({
		key: e,
		label: Mc(nl.CONFIG?.DND5E?.abilities?.[e]?.label || e)
	})), de = String(d.damage?.onSave ?? "half"), fe = de === "none" || de === "full" ? de : "half", pe = d.type === "save" ? {
		abilities: ue.length ? ue : [{
			key: "dex",
			label: "敏捷"
		}],
		dc: Number(d.save?.dc?.value ?? 10),
		onSave: fe,
		onSaveLabel: rl[fe]
	} : null, me = d.type === "heal" ? {
		isTempHp: d.healing?.types?.has?.("temphp") || String(d.healing?.types?.first?.() ?? "") === "temphp",
		formula: String(d.healing?.formula ?? "")
	} : null, he = d.type === "utility" && String(d.roll?.formula ?? "").trim() ? {
		formula: String(d.roll.formula),
		label: String(d.roll?.name || d.roll?.label || "杂项公式")
	} : null, ge = [...d.applicableEffects ?? []].map((e) => ({
		id: String(e.id),
		name: String(e.name ?? "状态效果"),
		img: e.img ? String(e.img) : null,
		durationLabel: String(e.duration?.label ?? "")
	})), _e = tl({
		actionWarn: x,
		actionLabel: b,
		consumeSpellSlot: h,
		finalAct: d,
		selectedSlot: _,
		slotOptions: g,
		resources: C,
		mustReplace: ae,
		concEnd: D,
		activeConc: re,
		concLimit: ne,
		requiresConc: E,
		concBegin: !!ie
	}), ve = [...r.system.activities?.contents ?? []].filter((e) => !e.isHidden && e.canUse !== !1).map(Xc), ye = {
		...Xc(d),
		id: String(i.id),
		degraded: c,
		degradedReason: l
	};
	return {
		actorId: String(e.id),
		actorName: String(e.name ?? ""),
		itemId: String(r.id),
		itemName: String(r.name ?? ""),
		itemType: String(r.type ?? ""),
		spellLevel: f.type === "spell" ? Number(f.system?.level ?? 0) : null,
		spellLevelFixed: !!p,
		activities: ve,
		selected: ye,
		effectiveActivityId: String(d.id),
		linkedActorItemId: s && f.id !== r.id ? String(f.id) : null,
		usage: {
			spellSlot: _,
			scaling: m,
			scalingValue: m + 1,
			scalingMax: T,
			hasScalingNumber: ee,
			consumeAction: S,
			hasActionConsume: y,
			actionLabel: b,
			actionWarn: x,
			consumeSpellSlot: h,
			hasSpellSlotConsume: !s && !!(d.requiresSpellSlot && d.consumption?.spellSlot),
			consumeResources: C.filter((e) => e.keyPath === "consume.resources" && e.checked).map((e) => e.index),
			causeResources: C.filter((e) => e.keyPath === "cause.resources" && e.checked).map((e) => e.index),
			concentrationBegin: !!ie,
			concentrationEnd: D ? String(D) : null,
			attackMode: String(ce),
			ammunition: String(le)
		},
		slotOptions: g,
		resources: C,
		attackModes: oe,
		ammunitionOptions: se,
		concentration: {
			requires: E,
			limit: ne,
			mustReplace: ae,
			activeEffects: re
		},
		saveSpec: pe,
		checkSpec: el(d, f),
		utilitySpec: he,
		healSpec: me,
		damageHint: Vc(d),
		targetHint: {
			selfOnly: String(d.target?.affects?.type ?? "") === "self" || String(d.range?.units ?? "") === "self",
			count: Number.isFinite(Number(d.target?.affects?.count)) ? Number(d.target.affects.count) : null,
			typeLabel: String(d.labels?.target ?? "")
		},
		effects: ge,
		blockers: _e
	};
}
function al(e) {
	return e.filter(Boolean).map(Bc);
}
// src/rules/kernel/frame/damage-rows.ts
var ol = globalThis, sl = {
	immunity: "Immunity",
	resistance: "Resistance",
	vulnerability: "Vulnerability",
	modification: "Modification"
}, cl = (e, t) => String(ol.game.i18n.localize(String(e ?? t)));
function ll(e) {
	let t = [], n = (e, n) => {
		let r = sl[e];
		r && t.push(String(ol.game.i18n.format(`DND5E.DamageApplication.Change.${r}`, { type: n })));
	}, r = cl(ol.CONFIG.DND5E.damageTypes?.[e.type]?.label, String(e.type ?? ""));
	for (let t of Object.values(e.active ?? {})) if (t && typeof t == "object") {
		for (let [e, i] of Object.entries(t)) if (i === !0) n(e, r);
		else if (i && typeof i == "object") for (let [t, r] of Object.entries(i)) r === !0 && n(t, cl(ol.CONFIG.DND5E.damageResistanceTypes?.[e]?.label, e));
	}
	return e.active?.threshold && t.push(String(ol.game.i18n.localize("DND5E.DamageApplication.Change.Threshold"))), t;
}
function ul(e, t, n) {
	let r = e.calculateDamage(ol.foundry.utils.deepClone(t), { ...n });
	return r ? [...r].map((e, n) => ({
		type: String(e.type ?? ""),
		from: Number(t[n]?.value ?? 0),
		to: Number(e.value ?? 0),
		notes: ll(e)
	})) : null;
}
// src/rules/kernel/frame/workflow-rolls.ts
var dl = { configure: !1 }, fl = { create: !1 };
async function pl(e, t, n) {
	let { effectiveActivity: r } = Lc(e, t.itemId, t.activityId, t.scaling ?? 0);
	if (typeof r.rollAttack != "function") throw Error("当前活动不支持攻击命中掷骰");
	let i = kc(t.bonus), a = {
		ammunition: !1,
		...t.attackMode ? { attackMode: t.attackMode } : {},
		rolls: [{
			options: Pc(t.mode),
			...i ? { parts: [i] } : {}
		}],
		...typeof t.targetAc == "number" && Number.isFinite(t.targetAc) ? { target: t.targetAc } : {}
	}, o = (await r.rollAttack(a, dl, fl))?.[0];
	if (!o) throw Error("未能掷出命中检定");
	let s = n(o), c = Number(s.total ?? 0), l = typeof t.targetAc == "number" && Number.isFinite(t.targetAc) ? t.targetAc : null, u = s.isCritical ? !0 : s.isFumble ? !1 : l === null ? null : c >= l;
	return {
		formula: String(s.formula ?? ""),
		total: c,
		targetAc: l,
		hit: u,
		natural: jc(s),
		isCritical: !!s.isCritical,
		isFumble: !!s.isFumble,
		mode: Ac(o),
		dice: s.dice ?? []
	};
}
async function ml(e, t, n, r) {
	let { effectiveActivity: i } = Lc(e, n.itemId, n.activityId, n.scaling ?? 0), a = kc(n.bonus || i.save?.bonus), o = [];
	for (let e of n.targets) {
		let i = t(e.actorId), s = {
			ability: n.ability,
			target: n.dc,
			...Pc(e.mode),
			...a ? { rolls: [{ parts: [a] }] } : {}
		}, c = (await i.rollSavingThrow(s, dl, fl))?.[0];
		if (!c) throw Error(`未能为「${i.name}」掷出豁免检定`);
		let l = r(c), u = Number(l.total ?? 0);
		o.push({
			actorId: String(i.id),
			actorName: String(i.name ?? ""),
			formula: String(l.formula ?? ""),
			total: u,
			dc: n.dc,
			passed: u >= n.dc,
			natural: jc(l),
			mode: Ac(c),
			dice: l.dice ?? []
		});
	}
	return o;
}
async function hl(e, t, n) {
	let { effectiveActivity: r } = Lc(e, t.itemId, t.activityId, t.scaling ?? 0), i = kc(t.bonus), a = null;
	if (r.type === "utility" && typeof r.rollFormula == "function") {
		let e = i ? { rolls: [{
			parts: [i],
			data: r.getRollData?.() ?? {}
		}] } : {};
		a = await r.rollFormula(e, dl, fl);
	} else if (typeof r.rollDamage == "function") {
		let e = String(r.damage?.parts?.[0]?.types?.first?.() ?? r.healing?.types?.first?.() ?? ""), n = {
			isCritical: !!t.critical,
			...i ? { rolls: [{
				parts: [i],
				data: r.getRollData?.() ?? {},
				options: e ? { type: e } : {}
			}] } : {}
		};
		a = await r.rollDamage(n, dl, fl);
	}
	if (!a?.length) throw Error("当前活动没有可掷出的伤害、治疗或公式");
	let o = a.map((e) => {
		let t = n(e), r = String(e.options?.type ?? e.options?.types?.[0] ?? "");
		return {
			formula: String(t.formula ?? ""),
			total: Number(t.total ?? 0),
			type: r,
			typeLabel: Nc(r),
			dice: t.dice ?? []
		};
	}), s = r.type === "heal", c = s && o.some((e) => e.type === "temphp");
	return {
		isCritical: o.some((e, t) => !!a[t]?.isCritical) || !!t.critical,
		isHealing: s,
		isTempHp: c,
		total: o.reduce((e, t) => e + t.total, 0),
		formula: o.map((e) => e.formula).filter(Boolean).join(" + "),
		parts: o
	};
}
function gl(e, t, n) {
	return n.map((n) => {
		let r = e(n.actorId), i = r.system?.attributes?.hp ?? {}, a = Number(i.value ?? 0), o = Number(i.temp ?? 0), s = Number(i.max ?? 0);
		if (!t.length || n.multiplier <= 0) return {
			actorId: String(r.id),
			actorName: String(r.name ?? ""),
			hpBefore: a,
			hpAfter: a,
			max: s,
			tempBefore: o,
			tempAfter: o,
			appliedAmount: 0,
			tempApplied: 0,
			rows: [],
			concentrationCheck: null
		};
		let c = { multiplier: n.multiplier }, l = ul(r, t, c) ?? [], u = Hc(r, t, c), d = [...r.concentration?.effects ?? []], f = u.lost > 0 && d.length ? {
			dc: Number(r.getConcentrationDC(u.lost)),
			lost: u.lost,
			effectIds: d.map((e) => String(e.id))
		} : null;
		return {
			actorId: String(r.id),
			actorName: String(r.name ?? ""),
			hpBefore: a,
			hpAfter: u.hpAfter,
			max: s,
			tempBefore: o,
			tempAfter: u.tempAfter,
			appliedAmount: u.appliedAmount,
			tempApplied: u.tempApplied,
			rows: l,
			concentrationCheck: f
		};
	});
}
async function _l(e, t, n) {
	let r = e(t.targetId), i = kc(t.bonus), a = {
		target: t.dc,
		...Pc(t.mode),
		...i ? { rolls: [{ parts: [i] }] } : {}
	}, o = (await r.rollConcentration(a, dl, fl))?.[0];
	if (!o) throw Error(`未能为「${r.name}」掷出专注检定`);
	let s = n(o), c = Number(s.total ?? 0);
	return {
		targetId: String(r.id),
		formula: String(s.formula ?? ""),
		total: c,
		dc: t.dc,
		passed: c >= t.dc,
		natural: jc(s),
		mode: Ac(o),
		dice: s.dice ?? []
	};
}
// src/rules/kernel/frame/workflow-commands.ts
function vl(e, t, n) {
	return {
		workflowPrepare: (n, r) => e([], async () => il(t(n), r), []),
		workflowTargetsInfo: (n) => e([], async () => al(n.map((e) => t(e))), []),
		workflowRollAttack: (r, i, a = []) => e(a, () => pl(t(r), i, n), [r]),
		workflowRollSaves: (r, i, a = []) => e(a, () => ml(t(r), t, i, n), i.targets.map((e) => e.actorId)),
		workflowRollDamage: (r, i, a = []) => e(a, () => hl(t(r), i, n), [r]),
		workflowPreviewTargets: (n, r) => e([], async () => gl(t, n, r), []),
		workflowRollConcentration: (r, i = []) => e(i, () => _l(t, r, n), [r.targetId]),
		workflowCommit: (n, r = []) => e(r, () => qc(t, n), [.../* @__PURE__ */ new Set([n.casterId, ...n.applyToTargets ? n.targets.map((e) => e.actorId) : []])])
	};
}
// src/rules/kernel/frame/commands-preview.ts
function yl(e, t) {
	return {
		levelPreview: (n, r, i, a = []) => e([], async () => {
			let e = t(n), o = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: I(e, a).name
			})), s = Number(e.system.attributes?.hp?.max ?? 0), c = Number(e.system.details?.level ?? 0), l = e.items.get(r), u = String(l?.system?.identifier ?? ""), d = Number(l?.system?.levels ?? 0) + i;
			if (!(await wr(_r().forLevelChange(e, r, i, { automaticApplication: !0 }), void 0)).finished) return {
				kernelStatus: "pending",
				reason: "advancement-manager-not-complete"
			};
			i < 0 && u && await hr(e, u, d);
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
			let o = I(a, i).name, s = a.type, c = [...e.items].map((e) => ({
				id: e.id,
				type: e.type,
				name: I(e, i).name,
				system: e.system
			})), l = Number(e.system.attributes?.hp?.max ?? 0), u = Number(e.system.details?.level ?? 0), d = String(a.system?.identifier ?? ""), f = String(a.system?.classIdentifier ?? ""), p = s === "class" && d ? await hr(e, d, 0, !0) : s === "subclass" && f ? await hr(e, f, 0, !0, Infinity, String(a.system?.identifier ?? "")) : [], m = await Fr(e, r);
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
var bl = globalThis, xl = [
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
], Sl = (e) => String(e ?? "").replace(/\s+/g, "");
function Cl(e, t) {
	return {
		evalFormula: (n, r, i) => e([], async () => {
			let e = t(n), a = r.itemId ? e.items.get(r.itemId, { strict: !0 }) : e, o = bl.dnd5e.utils.simplifyBonus(String(i ?? ""), a.getRollData({ deterministic: !0 }));
			return { value: Number.isFinite(o) ? o : 0 };
		}),
		prepareInfo: (n, r) => e([], async () => {
			let e = t(n).items.get(r, { strict: !0 }), i = e.system.spellcasting ?? {}, a = {
				ability: String(i.ability ?? ""),
				id: String(e.type === "subclass" ? e.system.classIdentifier ?? "" : e.system.identifier ?? ""),
				scale: [...e.advancement?.byType?.ScaleValue ?? []].some((e) => e.identifier === "max-prepared")
			}, o = xl.flatMap((e) => {
				let t = e.formula(a);
				return t ? [{
					...e,
					written: t
				}] : [];
			}), s = o.map((e) => ({
				key: e.key,
				label: e.label,
				formula: e.written
			})), c = String(i.preparation?.formula ?? ""), l = o.find((e) => [e.written, ...e.aliases?.(a) ?? []].some((e) => Sl(e) === Sl(c)))?.key ?? null;
			return {
				itemId: r,
				formula: c,
				max: Number(i.preparation?.max ?? 0),
				value: Number(i.preparation?.value ?? 0),
				modes: s,
				current: l
			};
		})
	};
}
// src/rules/kernel/frame/commands-traits.ts
var wl = globalThis, Tl = () => wl.dnd5e?.documents?.Trait, J = () => wl.CONFIG?.DND5E ?? {}, El = /* @__PURE__ */ new Set([
	"dr",
	"di",
	"dv",
	"dm"
]), Dl = (e) => {
	let t = typeof e == "string" ? e : String(e ?? "");
	return j(t) ?? P(t, null) ?? u(t, null);
}, Ol = (e) => typeof e == "object" && e && "$t" in e ? e : Dl(e), kl = (e) => Array.isArray(e) ? e.map(String) : e instanceof Set ? [...e].map(String) : e == null || e === "" ? [] : [String(e)], Al = (e, t) => t.includes(":") ? t : `${e}:${t}`, Y = (e) => e.includes(":") ? e.split(":").at(-1) : e, jl = (e) => F("traits", J().traits ?? {})[e] ?? Dl(Tl()?.traitLabel?.(e) ?? e), Ml = (e, t) => Dl(String(Tl()?.keyLabel?.(Al(e, t), { trait: e }) ?? t));
function Nl(e, t) {
	return {
		raw: wl.foundry.utils.getProperty(e._source, t) ?? {},
		now: wl.foundry.utils.getProperty(e.system, t.replace(/^system\./, "")) ?? {}
	};
}
async function Pl(e) {
	let t = await Tl().choices(e, { prefixed: !0 }), n = [], r = /* @__PURE__ */ new Map(), i = (e, t) => {
		for (let [a, o] of Object.entries(e ?? {})) n.push(a), t && r.set(a, [...r.get(a) ?? [], t]), o?.children && i(o.children, a);
	};
	return i(t, null), {
		tree: t,
		all: n,
		parents: r
	};
}
function Fl(e, t, n) {
	let { raw: r } = Nl(e, String(Tl().actorKeyPath(t))), i = t === "tool" ? Object.keys(r ?? {}) : t === "dm" ? Object.keys(r?.amount ?? {}) : kl(r?.value), a = /* @__PURE__ */ new Set();
	for (let e of i) {
		let r = Al(t, e);
		if (n.includes(r)) a.add(r);
		else {
			let t = n.find((t) => t.split(":").at(-1) === e);
			t && a.add(t);
		}
	}
	return a;
}
function Il(e, t) {
	let n = [], r = (t) => {
		for (let i of e.get(t) ?? []) n.push(i), r(i);
	};
	return r(t), n;
}
function Ll(e, t, n) {
	let r = Al(t, n), i = [];
	for (let a of e) if (a.gained) for (let e of a.keys) (e.key === r || e.key === n || e.key.startsWith(`${t}:`) && e.key.split(":").at(-1) === n) && i.push({
		level: a,
		key: e
	});
	return i;
}
var Rl = (e, t) => ({
	ref: e.ref,
	advancement: e.advancement,
	level: e.level,
	part: t
}), zl = (e, t) => !!t && e.some((e) => v(e, t));
function Bl(e, t) {
	let n = e.items?.get?.(t.itemId);
	return n ? r("{0}-{1}", j(`TYPES.Item.${n.type}`) ?? Dl(String(n.type ?? "")), I(n, []).name) : r("成长");
}
function Vl(e, t, n, i, a, o, c, l, u, d) {
	let f = Ll(l, t, Y(n)), p = f.find((e) => !zl(u, Rl(e.level, e.key))) ?? f[0], m = p ? Rl(p.level, n) : void 0, h = u.find((e) => !e.effect && !!e.part && (e.part === n || e.part.startsWith(`${t}:`) && e.part.split(":").at(-1) === Y(n))), g = o.has(Al(t, "ALL")) || Il(c, n).some((e) => o.has(e)), _ = !g && !o.has(n) && (zl(u, m) || !!h), v = !!p || !!h, y = d.get(Y(n));
	return {
		key: n,
		label: y ? s(String(i?.label ?? n), y, !0) : Ol(i?.label ?? n),
		depth: a,
		...c.get(n)?.[0] ? { parent: c.get(n)[0] } : {},
		selectable: i?.selectable !== !1,
		chosen: o.has(n),
		covered: g,
		takenDown: _,
		automatic: v,
		...J().damageTypes?.[Y(n)]?.isPhysical ? { physical: !0 } : {},
		...p ? {
			source: Bl(e, p.level),
			...p.key.author ? { author: p.key.author } : y ? { author: y } : {},
			...m ? { off: m } : {}
		} : h ? {
			source: r("已取下"),
			off: h
		} : y ? { author: y } : {}
	};
}
function Hl(e, t, n) {
	let { raw: r } = Nl(e, String(Tl().actorKeyPath(t))), i = {};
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
			r = Number(wl.dnd5e?.utils?.simplifyBonus?.(n, o));
		} catch {
			r = null;
		}
		return {
			key: e,
			label: Ml(t, e),
			formula: n,
			total: r
		};
	});
	return {
		raw: r,
		state: {
			chosen: [...n],
			custom: String(r?.custom ?? ""),
			bypasses: kl(r?.bypasses),
			communication: i,
			amounts: a
		},
		amountsView: s
	};
}
function Ul(e, t, n, r) {
	let i = /* @__PURE__ */ new Set();
	for (let r of t.chosen ?? []) {
		let t = Al(e, String(r));
		if (n.includes(t)) i.add(t);
		else {
			let e = n.find((e) => e.split(":").at(-1) === Y(String(r)));
			if (!e) throw Error(`没有这个特质选项：${r}`);
			i.add(e);
		}
	}
	for (let e of [...i]) Il(r, e).some((e) => i.has(e)) && i.delete(e);
	return {
		chosen: [...i],
		leaves: [...new Set([...i].map(Y))]
	};
}
var Wl = (e, t, n) => Object.fromEntries(Object.keys(t ?? {}).filter((e) => !n(e)).map((t) => [`${e}.-=${t}`, null]));
function Gl(e) {
	if (e.trim()) {
		if (typeof wl.Roll?.validate == "function" && !wl.Roll.validate(e)) throw Error(`伤害修正公式不正确：${e}`);
		try {
			new wl.Roll(e);
		} catch {
			throw Error(`伤害修正公式不正确：${e}`);
		}
	}
}
function Kl(e, t) {
	return {
		traitChoices: (n, r, i = []) => e([], async () => {
			let e = t(n);
			if (!J().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = await wo(e), o = await Be().catch((e) => (console.warn("[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示", e), /* @__PURE__ */ new Map())), { tree: s, all: c, parents: l } = await Pl(r), u = Fl(e, r, c), d = [], f = (t, n, s) => {
				let c = Vl(e, r, t, n, s, u, l, a, i, o);
				return d.push(c), c;
			}, p = [], m = [], h = () => {
				if (!m.length) return;
				let e = El.has(r) ? Dl("DND5E.DamageTypes") : r === "ci" ? Dl("DND5E.Conditions") : jl(r);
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
			for (let [e, t] of Object.entries(s)) if (e === Al(r, "ALL")) {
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
			let { raw: g, state: _, amountsView: v } = Hl(e, r, u), y = El.has(r) ? Object.entries(J().itemProperties ?? {}).filter(([, e]) => e?.isPhysical).map(([e, t]) => ({
				key: e,
				label: Dl(t.label ?? e)
			})) : [], b = Object.entries(J().communicationTypes ?? {}).map(([e, t]) => {
				let n = g?.communication?.[e];
				return {
					key: e,
					label: Dl(t?.label ?? e),
					value: Number(n?.value ?? 0) || null,
					units: String(n?.units ?? ""),
					unitsOptions: Object.entries(J().movementUnits ?? {}).map(([e, t]) => ({
						value: e,
						label: Dl(t?.label ?? e)
					}))
				};
			}), x = r === "dm" ? W("DND5E.DamageModification.Hint") ?? void 0 : void 0, S = El.has(r) ? W(r === "dm" ? "DND5E.DamageModification.BypassHint" : "DND5E.DAMAGE.PhysicalBypass.Hint") ?? void 0 : void 0;
			return {
				trait: r,
				path: String(Tl().actorKeyPath(r)),
				label: jl(r),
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
			if (!J().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let a = String(Tl().actorKeyPath(r)), { raw: o } = Nl(e, a), s = JSON.parse(JSON.stringify(o ?? {})), c = i.startsWith(`${r}:`) ? i.slice(r.length + 1) : i;
			if (c.startsWith("custom:")) {
				let e = c.slice(7);
				s.custom = String(o?.custom ?? "").split(/[;；]/).map((e) => e.trim()).filter((t) => t && t !== e).join(";");
			} else if (c.startsWith("communication:")) {
				let e = c.slice(14);
				s.communication && delete s.communication[e];
			} else {
				let e = Y(c);
				r === "tool" ? delete s[e] : r === "dm" ? delete s.amount?.[e] : s.value = kl(o?.value).filter((t) => t !== e);
			}
			await e.update({ [a]: s });
			let l = c.startsWith("communication:") ? { [`${a}.communication.-=${c.slice(14)}`]: null } : c.startsWith("custom:") ? {} : r === "tool" ? { [`${a}.-=${Y(c)}`]: null } : r === "dm" ? { [`${a}.amount.-=${Y(c)}`]: null } : {};
			return Object.keys(l).length && await e.update(l), {
				trait: r,
				id: i
			};
		}),
		traitApply: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!J().traits?.[r]) throw Error(`官方没有这种特质：${r}`);
			let { all: a, parents: o } = await Pl(r), { chosen: s, leaves: c } = Ul(r, i, a, o), { raw: l } = Nl(e, String(Tl().actorKeyPath(r))), u = JSON.parse(JSON.stringify(l ?? {}));
			if (r === "tool") {
				let t = (e) => a.some((t) => (o.get(t) ?? []).includes(e)), n = [...new Set(s.flatMap((e) => {
					let n = a.filter((n) => !t(n) && Il(o, n).includes(e));
					return n.length ? n.map(Y) : [Y(e)];
				}))], i = JSON.parse(JSON.stringify(wl.foundry.utils.getProperty(e._source, "system.tools") ?? {})), c = Wl("system.tools", i, (e) => n.includes(e));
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
					let i = Al(r, e);
					if (!a.includes(i) && !a.some((t) => t.split(":").at(-1) === Y(e))) throw Error(`没有这种伤害类型：${e}`);
					Gl(String(n)), t[Y(e)] = String(n).trim();
				}
				let n = (i.bypasses ?? []).filter((e) => {
					if (!J().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
					return !0;
				});
				u.amount = t, u.bypasses = n;
				let o = String(Tl().actorKeyPath(r));
				return await e.update({
					[o]: u,
					...Wl(`${o}.amount`, l?.amount, (e) => e in t)
				}), {
					trait: r,
					count: Object.keys(t).length
				};
			}
			if (u.value = c, ("custom" in (l ?? {}) || r !== "languages") && (u.custom = String(i.custom ?? "")), El.has(r) && (u.bypasses = (i.bypasses ?? []).filter((e) => {
				if (!J().itemProperties?.[e]?.isPhysical) throw Error(`没有这种武器属性：${e}`);
				return !0;
			})), r === "languages") {
				let e = {};
				for (let [t, n] of Object.entries(i.communication ?? {})) {
					if (!J().communicationTypes?.[t]) throw Error(`没有这种交流方式：${t}`);
					let r = Number(n?.value ?? 0);
					if (!Number.isFinite(r) || r <= 0) continue;
					let i = String(n?.units || wl.dnd5e?.utils?.defaultUnits?.("length") || Object.keys(J().movementUnits ?? {})[0] || "");
					if (!J().movementUnits?.[i]) throw Error(`没有这种距离单位：${i}`);
					e[t] = {
						value: Math.round(r),
						units: i
					};
				}
				u.communication = e;
			}
			let d = String(Tl().actorKeyPath(r));
			return await e.update({
				[d]: u,
				...r === "languages" ? Wl(`${d}.communication`, l?.communication, (e) => e in (u.communication ?? {})) : {}
			}), {
				trait: r,
				count: c.length
			};
		})
	};
}
// src/rules/kernel/frame/attribute-panel.ts
var ql = globalThis, Jl = [
	"race",
	"background",
	"class",
	"growth",
	"feat",
	"item",
	"other",
	"manual",
	"override"
], Yl = /* @__PURE__ */ new Set([
	"equipment",
	"weapon",
	"loot",
	"consumable",
	"container",
	"tool"
]), Xl = (e) => Object.keys(e.system?.abilities ?? {}), Zl = (e) => {
	let t = ql.CONFIG?.DND5E?.abilities?.[e]?.label;
	return p(t ? String(t) : e);
}, Ql = (e) => e ? e.type === "race" ? "race" : e.type === "background" ? "background" : e.type === "class" || e.type === "subclass" ? "class" : e.type === "feat" ? "feat" : Yl.has(e.type) ? "item" : "other" : "other", $l = (e, t) => t === "AbilityScoreImprovement" && (e?.type === "class" || e?.type === "subclass") ? "growth" : Ql(e), eu = (e) => {
	let t = e?.flags?.plutonium?.prop;
	return t === "classFeature" || t === "subclassFeature" ? "class" : Ql(e);
}, tu = (e, t) => !!e && !!t && e.ref === t.ref && (e.advancement ?? "") === (t.advancement ?? "") && (e.level ?? -1) === (t.level ?? -1) && (e.part ?? "") === (t.part ?? "") && (e.effect ?? "") === (t.effect ?? "") && (e.change ?? -1) === (t.change ?? -1), nu = (e, t) => !!t && e.some((e) => tu(e, t)), ru = () => Jl.reduce((e, t) => (e[t] = [], e), {}), iu = (e) => Number.isFinite(Number(e)) ? Number(e) : 0, au = (e, t) => _(e).filter((e) => e.type === "AbilityScoreImprovement").flatMap((e) => d(e.adv, e.level).amounts).filter((e) => e.key === t).reduce((e, t) => e + iu(t.value), 0);
function ou(e, t, n = []) {
	let r = Xl(e), i = Object.fromEntries(r.map((e) => [e, ru()])), a = [], o = (e) => e ? I(e, t).name : null, s = (e, t) => {
		let n = i[e];
		n?.[t.column] && n[t.column].push(t);
	};
	for (let t of _(e)) {
		if (t.type !== "AbilityScoreImprovement") continue;
		let r = t.item, i = $l(r, t.type);
		for (let a of d(t.adv, t.level).amounts) {
			let c = String(a.key);
			if (!Xl(e).includes(c)) continue;
			let l = h(r) ? {
				ref: h(r),
				advancement: t.adv.id,
				level: t.level,
				part: c
			} : null;
			s(c, {
				id: `adv:${r.id}:${t.adv.id}:${t.level}:${c}`,
				key: c,
				column: i,
				sourceName: o(r),
				effectName: p(String(t.adv.title ?? t.type)),
				sourceItemId: r.id,
				sourceType: String(r.type ?? ""),
				effectId: null,
				changeIndex: null,
				value: String(a.value),
				modeCode: "add",
				modeLabel: null,
				label: null,
				off: l,
				takenDown: nu(n, l),
				manual: !1
			});
		}
	}
	for (let t of n) {
		if (!t.advancement || !t.part) continue;
		let n = [...e.items].find((e) => h(e) === t.ref);
		if (!n) continue;
		let r = n.advancement?.byId?.[t.advancement];
		if (!r) continue;
		let a = $l(n, String(r.constructor?.typeName ?? r.type));
		i[t.part] && (i[t.part][a].some((e) => tu(e.off, t)) || s(t.part, {
			id: `off-adv:${t.ref}:${t.advancement}:${t.level ?? 0}:${t.part}`,
			key: t.part,
			column: a,
			sourceName: o(n),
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
	for (let t of Xl(e)) for (let r of Es(e, `system.abilities.${t}.value`)) {
		let i = r.itemId ? e.items.get(r.itemId) : null, a = !!r.manual, c = a ? r.modeCode === "override" ? "override" : "manual" : eu(i), l = [...i?.effects?.get(r.effect)?.system?.changes ?? i?.effects?.get(r.effect)?.changes ?? []], u = i && h(i) ? {
			ref: h(i),
			effect: r.effect,
			...l.length > 1 ? {
				change: r.changeIndex ?? 0,
				part: t
			} : {}
		} : null;
		s(t, {
			id: `fx:${r.effect}:${r.changeIndex ?? 0}:${t}`,
			key: t,
			column: c,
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
			takenDown: !!r.disabled || nu(n, u),
			manual: a
		});
	}
	for (let t of n) {
		if (!t.effect || t.change === void 0) continue;
		let n = [...e.items].find((e) => h(e) === t.ref);
		n && !Object.values(i).some((e) => e[eu(n)].some((e) => e.effectId === t.effect && e.changeIndex === t.change)) && t.part && s(t.part, {
			id: `off-fx:${t.ref}:${t.effect}:${t.change}`,
			key: t.part,
			column: eu(n),
			sourceName: o(n),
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
		abilities: Xl(e).map((t) => {
			let n = iu(e._source?.system?.abilities?.[t]?.value), r = au(e, t), a = e.system.abilities[t];
			return {
				key: t,
				label: Zl(t),
				original: n - r,
				storedBase: n,
				advancementTotal: r,
				final: iu(a?.value),
				mod: iu(a?.mod),
				save: iu(a?.save?.value ?? a?.save),
				saveProf: iu(a?.proficient),
				cap: iu(ql.CONFIG?.DND5E?.maxAbilityScore ?? a?.max ?? 20),
				columns: i[t]
			};
		}),
		columns: Jl,
		warnings: a
	};
}
function su(e, t) {
	return {
		attributePanel: (n, r = [], i = []) => e([], async () => ou(t(n), r, i)),
		setAbilityOriginal: (n, r, i) => e([], async () => {
			let e = t(n);
			if (!e.system?.abilities?.[r]) throw Error(`没有这个属性：${r}`);
			if (!Number.isInteger(i) || i < 0) throw Error("原始值要是 0 以上的整数");
			let a = au(e, r), o = iu(ql.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[r].max ?? 20), s = i + a;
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
				let r = au(e, t), o = iu(ql.CONFIG?.DND5E?.maxAbilityScore ?? e.system.abilities[t].max ?? 20), s = n + r;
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
var cu = globalThis;
async function lu(e, t) {
	let n = O, r = [];
	if (e instanceof n.Charactermancer_ImmResVulnSelect) return {
		slots: Bn(n, e) ?? [],
		cleanup: r
	};
	let i = (e._available ?? [])[t];
	return e._state.ixSet = t, e instanceof n.Charactermancer_ExpertiseSelect ? {
		slots: zn(n, e, i, r),
		cleanup: r
	} : ((i?.all?.length || i?.choose?.some((e) => e.fromFilter)) && await e.pNotRender(), {
		slots: Rn(n, e, i ?? {}, r),
		cleanup: r
	});
}
var uu = (e) => ({
	title: e.hints?.length ? M(e.hints.join(" ")) : null,
	count: e.count,
	options: e.options.map((t) => ({ label: t.text ?? i(t.label, e.options.map((e) => e.label), A(t.label)) }))
}), du = {
	async read({ comp: e, opts: t }, n) {
		let i = O.Charactermancer_ImmResVulnSelect && e instanceof O.Charactermancer_ImmResVulnSelect ? 1 : Math.max(1, (e._available ?? []).length), a = [];
		for (let t = 0; t < i; t++) {
			let { slots: n, cleanup: o } = await lu(e, t);
			try {
				a.push({
					label: i > 1 ? r("方案 {0}", p(String(t + 1))) : null,
					groups: n.map(uu)
				});
			} finally {
				for (let e of o) e();
			}
		}
		return {
			kind: n,
			title: M(e.modalTitle),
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
		let { slots: n, cleanup: r } = await lu(e, t.set ?? 0);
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
}, fu = {
	read({ comp: e, opts: t }, n) {
		let r = e.constructor, i = r._PROP_METAS.map((t) => {
			let n = e._tables[t.prop];
			return {
				title: M(r._PROP_TO_FULL?.[t.prop]),
				count: t.count || 1,
				custom: !0,
				options: (n?.rows ?? []).map((e) => ({ label: l(cu.Renderer.stripTags(String(e?.[1] ?? ""))) }))
			};
		});
		return {
			kind: n,
			title: M(e.modalTitle),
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
function pu(e) {
	let t = String(e?.entity?.name ?? e?.name ?? ""), n = cu.UrlUtil?.PAGE_TO_PROPS?.[e?.page]?.[0];
	return n && e?.hash && e?.source ? s(t, {
		propDroppable: n,
		source: e.source,
		hash: e.hash,
		page: e.page
	}) : l(t);
}
var mu = (e) => A(Lt("abilities")[e] ?? e), hu = {
	read({ comp: e, opts: t }, n) {
		let { count: i, required: a } = e._getOptionsNameAndCount(), o = e._optionsSet.map((e, t) => ({
			label: pu(e),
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
		return t.default || await hu.select(e, t), e.pGetFormData();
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
}, gu = {
	read({ comp: e, opts: t }, n) {
		let i = e.constructor, a = e._ability.map((t, n) => {
			let a = Object.keys(Lt("abilities")).filter((e) => t[e]).map((e) => r("{0} {1}", mu(e), p(`${t[e] > 0 ? "+" : ""}${t[e]}`))), o = [];
			if (t.choose?.from) o.push({
				title: r("选 {0} 项，各 +{1}", p(String(t.choose.count || 1)), p(String(t.choose.amount || 1))),
				count: t.choose.count || 1,
				options: t.choose.from.map((e) => ({ label: mu(e) }))
			});
			else if (t.choose?.weighted) {
				let e = i._getSortedWeightedFrom(t);
				for (let n of i._getSortedWeights(t)) o.push({
					title: r("+{0}", p(String(n))),
					count: 1,
					options: e.map((e) => ({ label: mu(e) }))
				});
			}
			return {
				label: a.length ? S(a, "，") : e._ability.length > 1 ? r("方案 {0}", p(String(n + 1))) : null,
				groups: o
			};
		});
		return {
			kind: n,
			title: M(e.modalTitle),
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
}, _u = {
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
			label: mu(e),
			value: Number(n._state[e] ?? 0)
		}));
		return {
			kind: t,
			title: M("Ability Score Improvement"),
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
}, vu = (e) => s(String(e.name), {
	propDroppable: "spell",
	source: e.source,
	hash: cu.UrlUtil.URL_TO_HASH_BUILDER[cu.UrlUtil.PG_SPELLS](e)
}, !0);
function yu(e) {
	let t = [];
	return e._spellDatas.forEach((n, r) => {
		n.level === 0 && (e.isAvailableClassSpell_(n) || e.isAvailableSubclassSpell_(n) || e.isAvailableExpandedSpell_(n)) && (e.isAlwaysKnownSpell_?.(n) || e.getExistingSpellMeta_?.(n) || t.push(r));
	}), t.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
function bu(e, t) {
	let n = [];
	return e._spellDatas.forEach((r, i) => {
		r.level === t && (e.isAvailableClassSpell_(r) || e.isAvailableSubclassSpell_(r) || e.isAvailableExpandedSpell_(r)) && (e.isAlwaysKnownSpell_?.(r) || e.isAlwaysPreparedSpell_?.(r) || e.getExistingSpellMeta_?.(r) || n.push(i));
	}), n.sort((t, n) => String(e._spellDatas[t].name).localeCompare(String(e._spellDatas[n].name)));
}
var xu = (e) => e.__knownSpellsLeft.map((e, t) => [t + 1, e]).filter(([, e]) => e > 0), Su = {
	read({ comp: e, opts: t }, n) {
		if (e.__knownSpellsLeft) {
			let i = xu(e).map(([t, n]) => ({
				title: r("{0} 环", p(String(t))),
				count: n,
				options: bu(e, t).map((t) => ({ label: vu(e._spellDatas[t]) }))
			}));
			return {
				kind: n,
				title: r("选择已学法术"),
				note: null,
				form: {
					type: "choose",
					sets: [{
						label: null,
						groups: i
					}],
					set: 0
				},
				skippable: !t?.isUnskippable
			};
		}
		let i = yu(e), a = Number(e._state.maxLearnedCantrips ?? 0) - Number(e._state.cntLearnedCantrips ?? 0);
		return {
			kind: n,
			title: M(e.modalTitle),
			note: null,
			form: {
				type: "choose",
				sets: [{
					label: null,
					groups: [{
						title: null,
						count: Math.max(0, a),
						options: i.map((t) => ({ label: vu(e._spellDatas[t]) }))
					}]
				}],
				set: 0
			},
			skippable: !t?.isUnskippable
		};
	},
	async write({ comp: e }, t) {
		if (t.default) return e.pGetFormData();
		if (e.__knownSpellsLeft) return xu(e).forEach(([n], r) => {
			let i = bu(e, n), a = e._compsLevel[n];
			for (let e of t.picks?.[r] ?? []) {
				let t = i[e];
				if (t == null) throw Error("已学法术不在作者给的候选里");
				a._state[a.constructor._getProps(t).ixLearned] = !0;
			}
		}), e.pGetFormData();
		let n = yu(e), r = e._compsLevel[0], i = t.picks?.[0] ?? [];
		for (let e of i) {
			let t = n[e];
			if (t == null) throw Error("戏法不在作者给的候选里");
			r._state[r.constructor._getProps(t).ixLearned] = !0;
		}
		return e.cntLearnedCantrips = Number(e.cntLearnedCantrips ?? 0) + i.length, e.pGetFormData();
	}
};
// src/rules/kernel/frame/author-ask-equipment.ts
async function Cu(e) {
	let t = await bn(e);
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
var wu = {
	async read({ comp: e }, t) {
		let n = e._compCurrency.startingEquipment?.defaultData ?? [], r = [];
		for (let e of n) {
			let t = [];
			for (let [, n] of Object.entries(e)) t.push({ entries: await Promise.all(n.map(Cu)) });
			r.push({ choices: t });
		}
		let i = e._compGold?.isAvailable ? e._compCurrency.rollableExpressionGold ?? null : null;
		return {
			kind: t,
			title: M(e._compCurrency.rollableExpressionGold ? "Starting Equipment" : "Equipment"),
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
}, Tu = globalThis, Eu = () => O.veE(document.createElement("div"));
function Du(e) {
	return e.type === "choose" ? e.sets.length > 1 || e.sets.some((e) => e.groups.some((e) => e.count > 0 && e.options.length > 0)) : e.type !== "enum" || e.options.length > 1;
}
var Ou = (e) => !!e._isChooseOptionsFeatures?.() && !!e._optionsSet?.[0]?.optionsMeta, ku = /* @__PURE__ */ new WeakSet();
async function Au(e, t = !1) {
	(!ku.has(e) || t) && (ku.add(e), await e.pRender(Eu()));
}
function ju(e) {
	async function t(t) {
		let n = [];
		for (let r of t._subCompManagers ?? []) for (let t of r._subComps ?? []) {
			if (!t) continue;
			let r = t.constructor?.name ?? "?", i = await (e()[r] ?? e()["*"]).read({
				comp: t,
				opts: {}
			}, r);
			Du(i.form) && n.push({
				sub: t,
				kind: r,
				part: i
			});
		}
		return n;
	}
	let n = {
		read: async ({ comp: e }, n) => {
			await Au(e);
			let r = await t(e), i = e._getSelectedLoadeds?.()?.[0] ?? e._optionsSet?.[0];
			return {
				kind: n,
				title: i ? pu(i) : M(e.modalTitle),
				note: null,
				form: {
					type: "parts",
					parts: r.map((e) => e.part)
				},
				skippable: !1
			};
		},
		write: async ({ comp: n }, r) => {
			await Au(n);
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
			auto: async ({ comp: e }) => Ou(e) ? Ju : (await Au(e), (await t(e)).length ? Ju : e.pGetFormData()),
			read: async (e, t) => Ou(e.comp) ? hu.read(e, t) : {
				...await n.read(e, r),
				kind: t
			},
			write: async (e, i) => {
				let { comp: a } = e;
				return Ou(a) ? i.default ? a.pGetFormData() : (await hu.select(a, i), await Au(a, !0), (await t(a)).length ? new qu(r, {
					comp: a,
					opts: {}
				}) : a.pGetFormData()) : n.write(e, i);
			}
		},
		[r]: n
	};
}
var Mu = (e) => Tu.DataUtil.proxy.unpackUid("spell", e, "spell");
function Nu(e, t) {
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
				options: t.map((e) => ({ label: vu(e) }))
			},
			apply: (n, r) => r.forEach((r, i) => {
				let a = t[r];
				if (!a || !e[i]) throw Error("法术不在作者给的候选里");
				n._state[e[i].key] = Tu.DataUtil.proxy.getUid("spell", a);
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
				options: t.map((e) => ({ label: vu(Mu(e.uid)) }))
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
			title: M("Spellcasting Ability"),
			count: 1,
			options: c.map((e) => ({ label: mu(e) }))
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
var Pu = (e, t, n) => e > 1 ? typeof n == "string" && n ? l(n) : r("方案 {0}", p(String(t + 1))) : null, Fu = (e) => {
	let t = M("Additional Spells") ?? p("Additional Spells"), n = typeof e?._sourceHintText == "string" ? e._sourceHintText.trim() : "";
	return n ? r("{0}（{1}）", t, l(n, A(n))) : t;
}, Iu = {
	read: ({ comp: e, opts: t }, n) => {
		let r = e._additionalSpellsFlat.map((t, n) => ({
			label: Pu(e._additionalSpellsFlat.length, n, t?.meta?.name),
			groups: Nu(e, n).map((e) => e.group)
		}));
		return {
			kind: n,
			title: Fu(e),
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
		return e._state.ixSet = n, Nu(e, n).forEach((n, r) => n.apply(e, t.picks?.[r] ?? [])), e.pGetFormData();
	}
}, Lu = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: M(e.modalTitle),
		note: null,
		skippable: !t?.isUnskippable,
		form: {
			type: "enum",
			options: e._sizes.map((e) => {
				let t = Tu.Parser.sizeAbvToFull(e);
				return { label: M(t) ?? p(t) };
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
}, Ru = (e) => s(String(e.name), {
	propDroppable: "feat",
	source: e.source,
	hash: Tu.UrlUtil.URL_TO_HASH_BUILDER[Tu.UrlUtil.PG_FEATS](e)
}, !0);
function zu(e, t) {
	let n = e._available[t] ?? {}, i = [], a = (t, n, r, a) => {
		let o = new Set(e._modalFilterFeats.getEntitiesMatchingFilterExpression({ filterExpression: r }).map((e) => Tu.UrlUtil.URL_TO_HASH_BUILDER[Tu.UrlUtil.PG_FEATS](e))), s = e._featDatas.map((e, t) => o.has(e._hash) ? t : -1).filter((e) => e >= 0).sort((t, n) => String(e._featDatas[t].name).localeCompare(String(e._featDatas[n].name)));
		i.push({
			type: t,
			ixs: s,
			group: {
				title: a,
				count: n,
				options: s.map((t) => ({ label: Ru(e._featDatas[t]) }))
			}
		});
	};
	if (n.any && a("choose", n.any, "Category=", r("任选 {0} 个专长", p(String(n.any)))), n.anyFromCategory) {
		let e = n.anyFromCategory.count || 1;
		a("chooseCategory", e, `Category=${n.anyFromCategory.category.join(";")}`, r("选 {0} 个专长", p(String(e))));
	}
	return i;
}
var Bu = {
	read: ({ comp: e, opts: t }, n) => {
		let i = e._available.map((t, n) => {
			let i = (O.StatGenUtilAdditionalFeats?.getUidsStatic?.(t) ?? []).map((e) => Ru(Tu.DataUtil.proxy.unpackUid("feat", e, "feat")));
			return {
				label: i.length ? r("固定：{0}", S(i, "、")) : Pu(e._available.length, n),
				groups: zu(e, n).map((e) => e.group)
			};
		});
		return {
			kind: n,
			title: M(e.modalTitle),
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
		return e._state.ixSet = n, zu(e, n).forEach(({ type: n, ixs: r, group: i }, a) => {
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
}, Vu = "Charactermancer_Background_Features.other", Hu = "Charactermancer_Background_Features.manual", Uu = (e) => {
	let t = e.constructor;
	return [
		O.UtilsEntityBackground?.isCustomBackground?.(e._background) ? null : t._MODE_DEFAULT,
		t._MODE_OTHER_BACKGROUND,
		t._MODE_MANUAL
	].filter((e) => e != null);
}, Wu = (e) => s(String(e.name), {
	propDroppable: "background",
	source: e.source,
	hash: Tu.UrlUtil.URL_TO_HASH_BUILDER[Tu.UrlUtil.PG_BACKGROUNDS](e)
}, !0), Gu = (e) => (e._modalFilter?.allData ?? []).map((e, t) => t).filter((t) => e._modalFilter.allData[t] !== e._background && e.constructor.getFeatureEntries(e._modalFilter.allData[t]).length).sort((t, n) => String(e._modalFilter.allData[t].name).localeCompare(String(e._modalFilter.allData[n].name))), Ku = {
	Charactermancer_Background_Features: {
		read: ({ comp: e, opts: t }, n) => {
			let r = Uu(e), i = r.indexOf(e._state.mode);
			return {
				kind: n,
				title: M(e.modalTitle),
				note: null,
				skippable: !t?.isUnskippable,
				form: {
					type: "enum",
					options: r.map((t) => ({ label: M(e.constructor._MODE_TO_FULL[t]) ?? p(String(t)) })),
					selected: i >= 0 ? i : null
				}
			};
		},
		write: ({ comp: e }, t) => {
			if (t.default) return e.getFormData();
			let n = Uu(e)[Number(t.value)];
			if (n == null) throw Error("选项不在作者给的范围里");
			e._state.mode = n;
			let r = e.constructor;
			return n === r._MODE_OTHER_BACKGROUND ? new qu(Vu, {
				comp: e,
				opts: {}
			}) : n === r._MODE_MANUAL ? new qu(Hu, {
				comp: e,
				opts: {}
			}) : e.getFormData();
		}
	},
	[Vu]: {
		read: ({ comp: e }, t) => ({
			kind: t,
			title: M("Choose Background"),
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
						options: Gu(e).map((t) => ({ label: Wu(e._modalFilter.allData[t]) }))
					}]
				}]
			}
		}),
		write: ({ comp: e }, t) => {
			let n = Gu(e)[t.picks?.[0]?.[0] ?? -1];
			if (n == null) throw Error("背景不在作者给的候选里");
			return e._state.ixBackgroundOther = n, e.getFormData();
		}
	},
	[Hu]: {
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
}, qu = class {
	kind;
	subject;
	constructor(e, t) {
		this.kind = e, this.subject = t;
	}
}, Ju = Symbol("ask"), Yu = (e) => typeof e == "string" ? e.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "", Xu = {
	read: ({ comp: e, opts: t }, n) => ({
		kind: n,
		title: M(e?.modalTitle ?? t?.title),
		note: M(Yu(t?.htmlDescription)),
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
}, Zu = globalThis, Qu = (e, t, n, r, i) => ({
	kind: e,
	title: t,
	note: M(Yu(i ?? r?.htmlDescription)),
	form: n,
	skippable: !!r?.isSkippable || (r && "isUnskippable" in r ? !r.isUnskippable : !1)
});
function $u(e) {
	let t = document.createElement("div");
	return e.render(O.veE(t)), t;
}
var ed = (e) => [...e.querySelectorAll("select")], td = {
	read: ({ comp: e, opts: t }, n) => {
		let r = ed($u(e))[0];
		return r ? Qu(n, M(e.modalTitle), {
			type: "enum",
			options: [...r.options].map((e) => ({
				label: M(e.text) ?? p(e.text),
				disabled: e.disabled
			})),
			selected: r.selectedIndex
		}, t) : Xu.read({
			comp: e,
			opts: t
		}, n);
	},
	write: async ({ comp: e }, t) => {
		if (t.default) return e.pGetFormData();
		let n = ed($u(e))[0], r = Number(t.value);
		if (!n || !Number.isInteger(r) || r < 0 || r >= n.options.length) throw Error("选项不在作者给的范围里");
		return n.selectedIndex = r, n.dispatchEvent(new Event("change")), e.pGetFormData();
	}
}, nd = (e) => {
	let t = e.subclassFeature || e.__prop === "subclassFeature" || e.subclassSource ? "subclassFeature" : "classFeature", n = t === "subclassFeature" ? e.subclassFeature : e.classFeature, r = typeof n == "string" ? Zu.DataUtil?.class?.[t === "subclassFeature" ? "unpackUidSubclassFeature" : "unpackUidClassFeature"]?.(n) : null, i = {
		...r ?? {},
		...e,
		...r ? {
			className: r.className,
			classSource: r.classSource,
			level: r.level,
			source: e.source ?? r.source
		} : {}
	}, a = Zu.UrlUtil?.URL_TO_HASH_BUILDER?.[t]?.(i), o = String(e.tableDisplayName || e.name || "");
	return a && i.source ? s(o, {
		propDroppable: t,
		source: i.source,
		hash: a,
		page: t
	}, !0) : M(o) ?? p(o);
}, rd = {
	"*": Xu,
	"InputUiUtil.pGetUserBoolean": {
		read: ({ opts: e }, t) => Qu(t, M(e.title), {
			type: "boolean",
			yes: M(e.textYes ?? "Yes"),
			no: M(e.textNo ?? "No")
		}, e),
		write: (e, t) => t.default ? !0 : !!t.value
	},
	"InputUiUtil.pGetUserEnum": {
		read: ({ opts: e }, t) => Qu(t, M(e.title), {
			type: "enum",
			options: (e.values ?? []).map((t) => {
				let n = e.fnDisplay ? e.fnDisplay(t) : t;
				return { label: typeof n == "string" ? M(n) ?? p(n) : p(String(n)) };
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
		read: ({ opts: e }, t) => Qu(t, M(e.title), {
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
		read: ({ opts: e }, t) => Qu(t, M(e.title), {
			type: "string",
			value: String(e.default ?? "")
		}, e),
		write: ({ opts: e }, t) => String(t.default ? e.default ?? "" : t.value ?? "")
	},
	Charactermancer_Class_HpIncreaseModeSelect: td,
	Charactermancer_OtherProficiencySelect: du,
	Charactermancer_ExpertiseSelect: du,
	Charactermancer_DamageResistanceSelect: du,
	Charactermancer_DamageImmunitySelect: du,
	Charactermancer_DamageVulnerabilitySelect: du,
	Charactermancer_ConditionImmunitySelect: du,
	Charactermancer_Background_Characteristics: fu,
	Charactermancer_AdditionalSpellsSelect: Iu,
	Charactermancer_Race_SizeSelect: Lu,
	Charactermancer_AdditionalFeatsSelect: Bu,
	Charactermancer_AbilityScoreSelect: gu,
	EquipmentApp: wu,
	Charactermancer_Spell_Modal: Su,
	ActorAbilityScoreIncrease: _u,
	Charactermancer_Class_ProficiencyImportModeSelect: td,
	Charactermancer_Class_LevelSelect: {
		read: ({ comp: e, opts: t }, n) => {
			let i = e._maxPreviousLevel || 0, a = e._featureArr.map((t, n) => ({
				label: r("{0} 级", p(String(n + 1))),
				note: t.length ? S(t.map(nd), "、") : null,
				disabled: !e._isSubclass && n < i
			}));
			return Qu(n, M(e.modalTitle), {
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
Object.assign(rd, ju(() => rd), Ku);
// src/rules/kernel/frame/author-ask.ts
var id = () => globalThis.VeCt?.SYM_UI_SKIP, ad = [
	"pGetUserBoolean",
	"pGetUserEnum",
	"pGetUserNumber",
	"pGetUserString",
	"pGetUserGenericButton"
], od = ["EquipmentApp", "ActorAbilityScoreIncrease"];
function sd(e, t) {
	let n = O;
	if (!n?.UtilApplications || !n?.InputUiUtil) throw Error("此版本 Plutonium 缺少提问入口（UtilApplications / InputUiUtil）");
	let r = 0, i = !1, a = null, o = [], s = null, c = (e) => {
		if (s) {
			let t = s;
			s = null, t(e);
		} else o.push(e);
	}, l = async (e, t, n) => n.skip ? e.skip ? e.skip() : id() : e.write(t, n), u = async (e) => {
		let t = e;
		for (; t instanceof qu;) t = await d(t.kind, t.subject);
		return t;
	}, d = async (t, n) => {
		if (i) return null;
		let o = rd[t] ?? rd["*"];
		if (o.auto) {
			let e = await o.auto(n);
			if (e !== Ju) return e;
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
	}, f = n.UtilApplications, p = n.InputUiUtil, m = f.pGetImportCompApplicationFormData, h = Object.fromEntries(ad.map((e) => [e, p[e]]));
	f.pGetImportCompApplicationFormData = (e) => d(e?.comp?.constructor?.name ?? "?", {
		comp: e.comp,
		opts: e
	});
	for (let e of ad) p[e] = (t = {}) => d(`InputUiUtil.${e}`, { opts: t });
	let g = od.map((e) => ({
		name: e,
		proto: n[e]?.prototype
	})).filter((e) => e.proto), _ = g.map(({ proto: e }) => ({
		render: Object.getOwnPropertyDescriptor(e, "render"),
		wait: e.pWaitForUserInput
	}));
	for (let { name: e, proto: t } of g) t.render = async function() {
		return this;
	}, t.pWaitForUserInput = async function() {
		return "_cntModesAvailable" in this && !this._cntModesAvailable ? id() : (typeof this.pInit == "function" && await this.pInit(), d(e, {
			comp: this,
			opts: {}
		}));
	};
	let v = n.Config, y = [["isGmForceSelectAllowedSources", !0], ["isGmUseBlocklist", !1]], b = y.map(([e]) => v?.get?.("dataSources", e));
	for (let [e, t] of y) v?.setTemp?.("dataSources", e, t, { isSkipPermissionCheck: !0 });
	let x = () => {
		y.forEach(([e], t) => v?.setTemp?.("dataSources", e, b[t], { isSkipPermissionCheck: !0 })), f.pGetImportCompApplicationFormData = m;
		for (let e of ad) p[e] = h[e];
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
			a = null, t.resolve(n instanceof qu ? u(n) : n);
		},
		abort() {
			i = !0;
			let e = a;
			a = null, e?.resolve(null);
		}
	};
}
// src/rules/kernel/frame/multiclass-gate.ts
var cd = globalThis;
function ld(e, t) {
	let n = (e) => Object.entries(e ?? {}).filter(([e, n]) => t.includes(e) && typeof n == "number").map(([e, t]) => ({
		key: e,
		min: Number(t)
	}));
	if (!e || typeof e != "object") return [];
	if (Array.isArray(e.or) && e.or.length) return e.or.map(n).filter((e) => e.length);
	let r = n(e);
	return r.length ? [r] : [];
}
function ud(e, t) {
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
async function dd(e, t) {
	try {
		return ld((await Wi({
			name: e.name,
			source: e.flags?.plutonium?.source ?? e.system?.source?.book
		}))?.multiclassing?.requirements, t);
	} catch {
		return ld(e.system?.multiclassing?.requirements, t);
	}
}
async function fd(e, t) {
	let n = Object.keys(cd.CONFIG?.DND5E?.abilities ?? {}), r = Object.fromEntries(n.map((t) => [t, Number(e.system?.abilities?.[t]?.value ?? 0)])), i = e.items.filter((e) => e.type === "class"), a = await Promise.all(i.map(async (e) => ({
		item: e,
		groups: await dd(e, n)
	}))), o = [];
	for (let e of t) try {
		let t = await Wi(e.entry), i = [], s = ud(ld(t?.multiclassing?.requirements, n), r);
		s.ok || i.push({
			who: "new",
			groups: s.groups
		});
		for (let e of a) {
			let t = ud(e.groups, r);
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
var pd = globalThis, md = (e) => ({
	$t: "data",
	text: String(e)
}), hd = (e, ...t) => ({
	$t: "plugin",
	text: e,
	args: t
}), gd = (e) => [...e instanceof Set || Array.isArray(e) ? e : []].map(String);
function _d(e) {
	let t = e.system ?? {}, n = (t) => {
		let n = pd.dnd5e?.documents?.Trait?.actorKeyPath?.(t);
		if (!n) return [];
		let r = vd(e, n);
		return t === "skills" || t === "tool" ? Object.entries(r ?? {}).filter(([, e]) => Number(e?.value ?? e?.proficient ?? 0) > 0).map(([e]) => e) : gd(r?.value);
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
var vd = (e, t) => pd.foundry?.utils?.getProperty?.(e, t) ?? t.split(".").reduce((e, t) => e?.[t], e);
async function yd(e, t) {
	let n = _d(t), r = [], i = Lt("abilities"), a = Object.keys(n.abilities).filter((t) => n.abilities[t] !== e.abilities[t]);
	a.length && r.push({
		title: hd("属性值"),
		text: S(a.map((t) => hd("{0} {1} → {2}", A(i[t] ?? t), md(e.abilities[t] ?? 0), md(n.abilities[t]))), "、")
	}), n.hpMax !== e.hpMax && r.push({
		title: hd("生命上限"),
		text: hd("{0} → {1}", md(e.hpMax), md(n.hpMax))
	});
	let o = pd.dnd5e?.documents?.Trait;
	for (let t of Object.keys(n.traits)) {
		let i = n.traits[t].filter((n) => !e.traits[t]?.includes(n));
		if (!i.length) continue;
		let a = pd.CONFIG?.DND5E?.traits?.[t]?.labels?.title, c = [
			"weapon",
			"armor",
			"tool"
		].includes(t) ? await Be() : null;
		r.push({
			title: a ? A(pd.game.i18n.localize(a), a) : md(t),
			text: S(i.map((e) => {
				let n = String(o?.keyLabel?.(e, { trait: t }) ?? e), r = c?.get(e);
				return r ? s(n, r, !0) : go(n) ?? md(n);
			}), "、")
		});
	}
	let c = Lt("currencies"), l = Object.keys(n.currency).filter((t) => n.currency[t] !== (e.currency[t] ?? 0));
	return l.length && r.push({
		title: hd("钱币"),
		text: S(l.map((t) => hd("{0} {1}", A(c[t] ?? t), md(`${n.currency[t] - (e.currency[t] ?? 0) > 0 ? "+" : ""}${n.currency[t] - (e.currency[t] ?? 0)}`))), "、")
	}), r;
}
// src/rules/kernel/frame/commands-import.ts
var bd = globalThis, xd = null;
function Sd(e, t) {
	async function n(e) {
		if ("question" in e) return {
			kernelStatus: "pending",
			pending: { question: e.question },
			question: e.question
		};
		let { actorId: n, entry: r, before: i, grant: a, snap: o, original: s, origin: c, prop: l } = xd;
		if (xd = null, "error" in e) throw e.error;
		let u = t(n);
		(l === "class" || l === "subclass") && jr(u, c, "这次职业导入"), s && u.items.get(s) && String(u.system?.details?.originalClass ?? "") !== s && await u.update({ "system.details.originalClass": s });
		let d = e.value;
		if (a && typeof d?.status == "symbol" && d.status.description === "taskExitComplete") {
			let e = u.items.filter((e) => !i.has(e.id)), t = a.subclass ? e.find((e) => e.type === "subclass")?.system?.identifier ?? void 0 : void 0;
			await mr(u, a.cls, a.levels, e.map((e) => e.id), t);
		}
		let f = () => u.items.filter((e) => !i.has(e.id)), p = f().flatMap((e) => {
			let t = e.flags?.plutonium, n = t && !t.propDroppable && typeof t.page == "string" && t.page.endsWith(".html") ? bd.UrlUtil?.PAGE_TO_PROPS?.[t.page]?.[0] : null;
			return n ? [{
				_id: e.id,
				"flags.plutonium.propDroppable": n
			}] : [];
		});
		p.length && await u.updateEmbeddedDocuments("Item", p);
		let m = f().map((e) => ({
			_id: e.id,
			name: e.name,
			label: I(e, [r]).name,
			type: e.type,
			typeLabel: j(String(bd.CONFIG.Item.typeLabels?.[e.type] ?? "")),
			flags: { plutonium: e.flags?.plutonium ?? null }
		}));
		return {
			exit: typeof d?.status == "symbol" ? d.status.description ?? null : null,
			added: m,
			facts: await yd(o, u)
		};
	}
	return {
		importPlan: (n, r) => e([], async () => Xi(t(n), r)),
		multiclassGate: (n, r) => e([], async () => fd(t(n), r)),
		pickKinds: (t) => e([], async () => {
			let e = O?.UtilsFoundryItem?.getFoundryItemType;
			return t.map(({ entry: t }) => typeof e == "function" && t && typeof t == "object" && String(e.call(O.UtilsFoundryItem, t) ?? "") || null);
		}),
		importBegin: (r, i, a = [], o, s) => e([], async () => {
			if (xd) throw Error("上一次导入还没结束");
			let e = t(r), c = Ar(e);
			if (o) {
				let t = e.items.get(o), n = t?.type, r = String(t?.system?.classIdentifier ?? ""), i = String(t?.system?.identifier ?? ""), a = String(t?.system?.identifier ?? ""), s = await Fr(e, o);
				if (s) return {
					kernelStatus: "pending",
					reason: "remove-step-not-complete",
					step: s
				};
				n === "subclass" && r ? await hr(e, r, 0, !1, Infinity, i) : n === "class" && a && await hr(e, a, 0);
			}
			let l = bd.game.modules.get("plutonium")?.api, u = await l?.importer?.pGetImporter({ prop: i.prop });
			if (!u) throw Error(`作者没有「${i.prop}」的导入器`);
			let d = new Set(e.items.map((e) => e.id)), f = _d(e), p = s ? await Zi(e, i, s, u, l.importer.ImportOpts) : null, m = structuredClone(i.entry);
			m && typeof m == "object" && !Array.isArray(m.entries) && (m.entries = []);
			let h = sd(a, p ?? (() => u.pImportEntry(m, new l.importer.ImportOpts({ actor: e })))), g = s?.levels, _ = i.prop === "class" ? i.entry?.name : i.prop === "subclass" ? i.entry?.className : null;
			return xd = {
				run: h,
				actorId: r,
				prop: i.prop,
				origin: c,
				original: String(e.system?.details?.originalClass ?? ""),
				entry: i.entry,
				before: d,
				snap: f,
				...g?.length && _ ? { grant: {
					cls: fr(String(_)),
					levels: g,
					subclass: i.prop === "subclass"
				} } : {}
			}, n(await h.next());
		}, [r]),
		importAnswer: (t) => e([], async () => {
			if (!xd) throw Error("没有进行中的导入");
			return await xd.run.answer(t), n(await xd.run.next());
		}),
		importAbort: () => e([], async () => {
			if (!xd) return { actorId: null };
			let { run: e, actorId: t } = xd;
			e.abort();
			for (let t = await e.next(); "question" in t; t = await e.next()) e.abort();
			return xd = null, { actorId: t };
		})
	};
}
// src/rules/kernel/frame/derived-sync.ts
var Cd = globalThis;
function wd(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) {
		let e = n.parentUuid ? /^Actor\.([^.]+)/.exec(n.parentUuid)?.[1] : void 0;
		e ? t.add(e) : n.type === "Actor" && n.action !== "delete" && typeof n.data?._id == "string" && t.add(n.data._id);
	}
	return [...t];
}
async function Td(e) {
	let t = Cd.dnd5e?.documents?.ActiveEffect5e?.ID?.BLOODIED;
	if (t) for (let n of wd(e)) {
		let e = Cd.game.actors.get(n), r = e?.system?.attributes?.hp;
		e?.updateBloodied && r?.effectiveMax && e.effects.get(t) && (r.pct === 100 || r.pct > r.bloodied) && await e.updateBloodied();
	}
}
// src/rules/kernel/frame/rest-rows.ts
var Ed = globalThis, Dd = "system.hd.spent", Od = "system.attributes.hd.spent";
function kd(e) {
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
function Ad(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = (e) => t.skip.includes(e), a = (e, t) => Ed.foundry.utils.getProperty(e, t);
	function o(e, o, s) {
		let c = {};
		for (let [l, u] of Object.entries(Ed.foundry.utils.flattenObject(o ?? {}))) {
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
			let f = /^system\.activities\.([^.]+)\.uses\.spent$/.exec(l)?.[1], p = /^system\.spells\.([^.]+)\.value$/.exec(l)?.[1], m = /^system\.resources\.([^.]+)\.(?:value|spent)$/.exec(l)?.[1], h = l === Dd || l === Od, g = l === "system.uses.spent" || !!f, _ = h ? "dice" : g ? "uses" : p ? "slots" : m ? "resource" : l.startsWith("system.attributes.hp.") ? "health" : "status", v = h || g || l.endsWith(".spent") ? Number(a(e, l.replace(/\.spent$/, ".max"))) : p || m ? Number(a(e, l.replace(/\.value$/, ".max"))) : NaN, y = l.endsWith(".spent") && Number.isFinite(v), b = (e) => y ? v - e : e, x = b(Number(d ?? 0)), S = b(u), C = n.get(o), w = (p || m || g) && Number.isFinite(v), T = t.targets[o], ee = i(o) ? C?.before ?? x : w && Number.isFinite(T) ? Math.max(0, Math.min(v, Math.trunc(T))) : S;
			if ((C || x !== S) && n.set(o, {
				key: o,
				kind: _,
				path: l,
				itemId: s,
				activityId: f,
				before: C?.before ?? x,
				suggested: S,
				after: ee,
				...w ? {
					min: 0,
					max: v
				} : {},
				...r.has(o) ? { period: r.get(o) } : {},
				...m ? { label: a(e, `system.resources.${m}.label`) || m } : {}
			}), !i(o)) {
				let e = y ? v - ee : ee;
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
			let t = Ed.foundry.utils.flattenObject(e)[Dd];
			return typeof t == "number" ? [{
				id: e._id,
				spent: t
			}] : [];
		});
		typeof Ed.foundry.utils.flattenObject(c)[Od] == "number" && l.push({
			id: "body",
			spent: Ed.foundry.utils.flattenObject(c)[Od]
		});
		let u = new Map(kd(e).map((e) => [e.id, e.max - e.value])), d = l.reduce((e, t) => e + Math.max(0, (u.get(t.id) ?? 0) - t.spent), 0);
		if (t.returns && t.kind === "long") {
			let e = d;
			for (let [n, r] of u) {
				let i = Math.min(e, r, Math.max(0, Math.trunc(t.returns[n] ?? 0)));
				if (e -= i, n === "body") c[Od] = r - i;
				else {
					let e = a.find((e) => e._id === n);
					e || (e = { _id: n }, a.push(e)), e.system?.hd && delete e.system.hd.spent, e[Dd] = r - i;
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
var jd = globalThis, Md = [
	"dawn",
	"dusk",
	"day"
], Nd = (e, t = 0) => Number.isFinite(e) ? Number(e) : t, Pd = (e, t = 0) => Math.max(0, Math.trunc(Nd(e, t))), Fd = (e) => e.system.attributes.hp, Id = (e) => jd.CONFIG.DND5E.restTypes[e], Ld = (e) => Array.from(e.system.activities ?? []), Rd = () => jd.CONFIG.DND5E.spellPreparationStates, zd = /* @__PURE__ */ new Map([["arcane-recovery", {
	source: "wizard",
	ceiling: 5
}], ["natural-recovery", {
	source: "druid",
	ceiling: 5
}]]);
function Bd(e, t) {
	let n = zd.get(t.system.identifier);
	if (!n) return null;
	let r = e.classes?.[n.source];
	if (!r) return null;
	let i = Pd(r.system.levels);
	return i ? {
		budget: jd.dnd5e.utils.simplifyBonus("ceil(@level/2)", { level: i }),
		ceiling: n.ceiling
	} : null;
}
function Vd(e) {
	let t = [...e.items].filter((e) => ["class", "subclass"].includes(e.type) && Number(e.system.spellcasting?.preparation?.max) > 0), n = Rd();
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
function Hd(e, t) {
	let n = Id(t).activationPeriods ?? [], r = Object.values(e.system.spells ?? {}).some((e) => e.type === "spell" && e.max > e.value);
	return [...e.items].filter((e) => !e.isHidden && !e.getFlag("dnd5e", "cachedFor")).flatMap((i) => {
		let a = t === "short" && r ? Bd(e, i) : null;
		return a && i.system.uses?.max && i.system.uses.value > 0 ? [{
			id: `${i.id}:slots`,
			itemId: i.id,
			activityId: "",
			manual: !1,
			description: "",
			...a
		}] : Ld(i).filter((e) => n.includes(e.activation?.type) && e.canUse).map((e) => ({
			id: `${i.id}:${e.id}`,
			itemId: i.id,
			activityId: e.id,
			manual: !0,
			description: ""
		}));
	});
}
function Ud(e, t) {
	for (let n of [e.system.uses, ...Ld(e).map((e) => e.uses)]) if (n?.max) for (let e of n.recovery ?? []) Md.includes(e.period) && (e.type === "loseAll" ? n.spent < n.max : n.spent > 0) && t.add(e.period);
}
function Wd(e) {
	let t = {}, n = {}, r = {};
	for (let t of e.effects ?? []) r[`actor:${t.id}`] = fa(t);
	for (let i of e.items ?? []) {
		t[String(i.id)] = String(i.name ?? "");
		for (let e of Ld(i)) n[`${i.id}:${e.id}`] = String(e.name ?? "");
		for (let e of i.effects ?? []) r[`${i.id}:${e.id}`] = fa(e);
	}
	return {
		items: t,
		activities: n,
		effects: r,
		slots: _a(e)
	};
}
function Gd(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let t of e.items) t.isHidden || Ud(t, n);
	let r = Id(t);
	return {
		duration: r.duration[jd.game.settings.get("dnd5e", "restVariant")] ?? r.duration.normal,
		pools: kd(e),
		periods: [...n],
		actions: Hd(e, t),
		casters: t === "long" ? Vd(e) : [],
		meta: Wd(e)
	};
}
async function Kd(e, t) {
	if (t.kind !== "long" || !Object.keys(t.prepared).length) return;
	let n = Rd(), r = [], i = /* @__PURE__ */ new Set();
	for (let a of Vd(e)) {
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
async function qd(e, t, n) {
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
async function Jd(e, t, n, r) {
	if (t.health === "dice") {
		let i = kd(e), a = [...i].sort((e, n) => (t.order?.indexOf(e.id) ?? 0) - (t.order?.indexOf(n.id) ?? 0)), o = Pd(t.diceLimit, i.reduce((e, t) => e + t.value, 0));
		for (let i of a) {
			let a = Math.min(i.value, Pd(t.spend?.[i.id], i.value));
			for (let s = 0; s < a && o > 0; s++, o--) {
				let a = Fd(e);
				if (a.value >= Math.min(a.effectiveMax, Pd(t.goal, a.effectiveMax))) return;
				let o = `health:${i.id}:${s}`, c = await n.group(o, () => As(e, i.id === "body" ? null : i.id));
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
		let i = Fd(e), a = t.health === "formula" ? (await n.group(`health:formula:${r}`, () => new jd.CONFIG.Dice.BasicRoll(r, e.getRollData()).evaluate())).total : t.health === "percent" ? i.effectiveMax * Math.min(Pd(t.amount), 100) / 100 : t.amount;
		if (!Number.isFinite(a)) throw Error("回血骰式没有得到数值");
		Pd(a) && await e.applyDamage(-Pd(a));
	}
}
function Yd(e, t, n) {
	let r = Object.getOwnPropertyDescriptor(e, t);
	return Object.defineProperty(e, t, {
		value: n(e[t]),
		configurable: !0,
		writable: !0
	}), () => {
		r ? Object.defineProperty(e, t, r) : delete e[t];
	};
}
async function Xd(e, t, n) {
	let r = Fd(e).value, i = Ad(e, t), a = {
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
	}, o = Hd(e, t.kind), s = Md.filter((e) => t.periods.includes(e)), c = [Yd(e, "performBulkUpdate", (t) => (n, r) => t.call(e, r?.isRest ? i.select(n) : n, r))], l, u = jd.Hooks.on("error", (e, t) => {
		e === "UsesField#recoverUses" && (l = t.message);
	});
	try {
		c.push(Yd(jd.dnd5e.dataModels.shared.UsesField, "recoverUses", (t) => async function(r, a) {
			let o = this.item ?? this.parent;
			if (o?.actor !== e) return t.call(this, r, a);
			let c = new Map([...s.map((e) => [e, 1]), ...r]), l = [...c.keys()].find((e) => this.uses?.recovery?.some((t) => t.period === e));
			if (!l) return t.call(this, c, a);
			let u = this.item ? String(this.id) : null, d = u ? `system.activities.${u}.uses.spent` : "system.uses.spent";
			return i.reasons.set(`i:${o.id}:${d}`, l), n.group(`recovery:${o.id}:${u ?? "item"}:${l}`, () => t.call(this, c, a));
		}));
		let u = Fd(e).tempmax, d = Fd(e).temp;
		if (t.kind === "long" && t.health !== "full" && !i.skipped("system.attributes.hp.tempmax") && u && await e.update({ "system.attributes.hp.tempmax": 0 }), await Jd(e, t, n, a), t.kind === "short" && await qd(e, t, o), !await e.initiateRest({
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
		t.kind === "long" && await Kd(e, t);
		let f = Fd(e), p = Math.max(0, f.effectiveMax);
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
			after: Fd(e).value,
			max: p
		}, a;
	} finally {
		for (let e of c.reverse()) e();
		jd.Hooks.off("error", u);
	}
}
function Zd(e, t) {
	return {
		restOptions: (n, r) => e([], async () => Gd(t(n), r)),
		restPreview: (n, r, i, a) => e([], async () => null, [n], { rest: {
			points: i,
			fresh: a,
			run: (e) => Xd(t(n), r, e)
		} })
	};
}
// src/rules/kernel/frame/rest-rolls.ts
function Qd(e, t, n) {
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
// src/rules/kernel/frame/commands.ts
var X = globalThis, $d = class extends Error {
	request;
	constructor(e) {
		super("KERNEL_NEEDS_DICE"), this.request = e;
	}
}, ef = class extends Error {
	where;
	constructor(e) {
		super("KERNEL_NEEDS_INPUT"), this.where = e;
	}
};
function tf(e, t) {
	let n = X.CONFIG.Dice, r = n.randomUniform, i = X.foundry.dice.terms.Die.prototype, a = Object.hasOwn(i, "roll"), o = i.roll, s = 0, c = 0;
	i.roll = function(...e) {
		return c = this.faces, o.apply(this, e);
	}, n.randomUniform = () => {
		if (s >= e.length) throw new $d({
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
		if (l(), e instanceof $d) return {
			used: s,
			needs: e.request
		};
		if (e instanceof ef) return {
			used: s,
			input: e.where
		};
		throw e;
	});
}
async function nf(e, t) {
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
		return t && (await t(i, n), await se()), {
			value: n,
			changes: i.filter((e) => e.action !== "get" && e.type !== "ChatMessage")
		};
	} finally {
		n.emit = r;
	}
}
function rf(e) {
	let t = X.foundry.applications.api.ApplicationV2.prototype, n = X.foundry.applications.sidebar?.AbstractSidebarTab, r = t.render;
	return t.render = function() {
		if (n && this instanceof n) return Promise.resolve(this);
		throw new ef(this.constructor.name);
	}, e().finally(() => {
		t.render = r;
	});
}
function af(e) {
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
function of(e) {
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
var sf = Promise.resolve();
function Q(e, t, n = [], r = {}) {
	let i = sf.then(() => cf(e, t, n, r));
	return sf = i.then(() => void 0, () => void 0), i;
}
async function cf(e, t, n, { ui: r = !1, rest: i }) {
	let a, o = [];
	try {
		({value: a, changes: o} = await nf(() => (i ? rf(() => Qd(i.points, i.fresh, i.run)).then((e) => ({
			value: e,
			used: 0,
			needs: void 0,
			input: void 0
		})) : tf(e, () => r ? t() : rf(t))).then(async (e) => (await se(), e)), async (e, t) => {
			!t.needs && !t.input && await Td(e);
		}));
	} catch (e) {
		return {
			status: "error",
			error: e instanceof Error ? e.message : String(e),
			stack: e instanceof Error ? e.stack ?? null : null,
			changes: o
		};
	}
	let s = n.flatMap((e) => Oe(Z(e))), c = a.value;
	return {
		status: a.needs ? "missing" : a.input ? "pending" : c?.kernelStatus ?? (s.length ? "unsupported" : "complete"),
		result: c ?? null,
		sources: of(o),
		changes: o,
		diceUsed: a.used,
		missing: a.needs ? { dice: a.needs } : a.missing ?? null,
		pending: a.input ? { input: a.input } : c?.pending ?? null,
		unsupported: s
	};
}
var lf = Pe(Q, Z), uf = qe(Q, Z), df = xt(Q), ff = kr(Q, Z), pf = Ir(Q, Z), mf = Ur(Q), hf = rc(Q, Z, af), gf = _c(Q, Z, af), _f = Tc(Q, Z, af), vf = vl(Q, Z, af), yf = yl(Q, Z), bf = Ds(Q, Z), xf = Cl(Q, Z), Sf = Kl(Q, Z), Cf = su(Q, Z), wf = oi(Q), Tf = En(Q), Ef = Sd(Q, Z), Df = { configure: !1 }, Of = 15e3, kf = { create: !1 }, Af = {
	warmImport: () => mn(),
	...Ef,
	...lf,
	...Zd(Q, Z),
	...uf,
	...df,
	...ff,
	...pf,
	...mf,
	...hf,
	...gf,
	..._f,
	...vf,
	...yf,
	...bf,
	...xf,
	...Sf,
	...Cf,
	...wf,
	...Tf,
	roll: (e, t = {}, n = [], r = {}) => Q(n, async () => {
		let n = {
			basic: X.CONFIG.Dice.BasicRoll,
			d20: X.CONFIG.Dice.D20Roll,
			damage: X.CONFIG.Dice.DamageRoll
		}, i = new (r.kind ? n[r.kind] : X.Roll)(e, t, r.options ? structuredClone(r.options) : void 0);
		return await i.evaluate({ allowInteractive: !1 }), af(i);
	}),
	damage: (e, t, n = [], r = {}) => Q(n, async () => {
		let n = Z(e), i = n.system.attributes.hp, a = Number(i.value ?? 0) + Number(i.temp ?? 0), o = Array.isArray(t) ? ul(n, t, r) : null;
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
	save: (e, t, n = []) => Q(n, async () => (await Z(e).rollSavingThrow({ ability: t }, Df, kf))?.map(af) ?? null, [e]),
	skill: (e, t, n = []) => Q(n, async () => (await Z(e).rollSkill({ skill: t }, Df, kf))?.map(af) ?? null, [e]),
	attack: (e, t, n = []) => Q(n, async () => {
		let n = Z(e).items.get(t, { strict: !0 }).system.activities.find((e) => e.type === "attack");
		if (!n) return null;
		let r = await n.rollAttack({}, Df, kf), i = await n.rollDamage({}, Df, kf);
		return {
			attack: r?.map(af) ?? null,
			damage: i?.map(af) ?? null
		};
	}, [e]),
	attribution: (e, t) => Object.fromEntries(t.map((t) => [t, (Z(e)._prepareActiveEffectAttributions(t) ?? []).map((e) => ({
		label: e.label,
		mode: e.mode,
		value: e.value
	}))])),
	unsupported: () => X.game.actors.contents.flatMap((e) => Oe(e)),
	convert: async (e, t, n = {}) => {
		let r = await Le(), i = {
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
				t = setTimeout(() => n(Error(`PROBE_TIMEOUT ${Of}`)), Of);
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
}, jf = (e) => e instanceof Error ? e.message : String(e);
async function Mf(e, r, i) {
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
async function Nf(e, t) {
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
	], l = c.map((e) => o[e]), u = new Set(Object.values(r).filter((e) => typeof e?.pMergeCopy == "function")), { accepted: d, errors: f } = await Mf(e, new Set(Object.keys(i.SOURCE_JSON_TO_FULL).map((e) => e.toLowerCase())), async (e) => {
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
			return jf(e);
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
var Pf = globalThis;
function Ff(e, t) {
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
function If(e) {
	if (!e || !Object.keys(e).length) return;
	let t = Pf.fetch.bind(Pf);
	Pf.fetch = async (n, r) => {
		let i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, a = Ff(e, new URL(i, location.href));
		if (!a) return t(n, r);
		let o = await t(n instanceof Request ? new Request(a, n) : a, r);
		return o.status === 404 ? t(n, r) : o;
	};
}
// src/ui/styles/build-frame.css?inline
var Lf = "html,body{color:var(--text);font-family:var(--font-sans);font-size:var(--fs-md);line-height:var(--lh-ui);--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;background:var(--bg)!important}@media (prefers-color-scheme:dark){html,body{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark}}body,.application,.window-app{--background:var(--surface);--color-header-background:var(--head-bg);--color-border:var(--line);--color-tabs-border:var(--line);--color-fieldset-border:var(--line);--color-form-hint:var(--text3);--color-form-hint-hover:var(--text2);--color-form-label:var(--text2);--color-form-label-hover:var(--text);--color-text-emphatic:var(--text);--color-text-primary:var(--text);--color-text-secondary:var(--text2);--color-text-subtle:var(--text3);--color-text-selection:var(--text);--color-text-selection-bg:var(--primary-tint);--table-background-color:var(--surface);--table-header-bg-color:var(--bg-sunk);--table-header-border-color:var(--line);--table-header-text-color:var(--text);--table-row-color-even:var(--bg-sunk);--table-row-color-odd:transparent;--table-row-color-highlight:var(--primary-tint);--content-link-background:var(--primary-tint);--content-link-border-color:var(--primary-tint-line);--content-link-text-color:var(--primary-text);--content-link-icon-color:var(--primary-text);--color-text-dark-primary:var(--text);--hotbar-height:0px;--color-scheme:light}@media (prefers-color-scheme:dark){body,.application,.window-app{--color-scheme:dark}}.application,.window-app{overflow:hidden;color-scheme:var(--color-scheme)!important;background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border:var(--border) solid var(--line)!important;border-radius:var(--r-lg)!important;box-shadow:var(--shadow-3)!important}.application .window-header,.window-app .window-header{min-height:var(--hit);background:var(--head-bg)!important;color:var(--head-ink)!important;border:0!important;border-bottom:var(--border) solid var(--head-line)!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;padding:0 var(--sp-3)!important}.window-title{font-family:var(--font-sans)!important;font-size:var(--fs-md)!important;font-weight:var(--fw-semibold)!important;color:inherit!important}.window-header button,.window-header .header-control,.window-header a{box-shadow:none!important;color:var(--head-ink2)!important;background:0 0!important;border:0!important;min-height:0!important}.window-header button:hover,.window-header .header-control:hover,.window-header a:hover{color:var(--head-ink)!important;background:var(--head-hover)!important}.window-content{background:var(--surface)!important;color:var(--text)!important;-webkit-backdrop-filter:none!important;font-family:var(--font-sans)!important;font-size:var(--fs-md)!important}.window-resize-handle{opacity:.5;filter:none!important}.ve-app-window,.ve-window,.ve-ui-modal__overlay,.ve-hwin,.ve-ui-tab-side__wrp-tab{background:var(--surface)!important;color:var(--text)!important}.window-content a{color:var(--primary-text)!important}.window-content hr{border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important}.window-content h1,.window-content h2,.window-content h3,.window-content h4,.window-content h5{border:0;color:var(--text)!important;font-family:var(--font-sans)!important;text-shadow:none!important}.window-content table,.window-content th,.window-content td{color:var(--text)!important;border-color:var(--line)!important}.window-content button,.window-content .ve-btn{font:inherit;min-height:30px;padding:0 var(--sp-3);cursor:pointer;font-size:var(--fs-sm)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important}.window-content button:hover,.window-content .ve-btn:hover{background:var(--bg-hover)!important}.window-content .ve-btn-primary,.window-content button.ve-btn-primary{background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-btn-primary:hover{background:var(--primary-hover)!important}.window-content .ve-btn.active,.window-content button.active{background:var(--primary-tint)!important;border-color:var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content button:disabled,.window-content .ve-btn:disabled{opacity:.5;cursor:default}.window-content input[type=text],.window-content input[type=number],.window-content input[type=search],.window-content select,.window-content textarea{font:inherit;min-height:30px;font-size:var(--fs-sm)!important;color:var(--text)!important;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;box-shadow:none!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary)}.window-content button:focus-visible,.window-content input:focus-visible,.window-content select:focus-visible,.window-content textarea:focus-visible{outline-offset:1px;outline:2px solid var(--focus)!important}.window-content .ve-muted,.window-content .ve-text-muted{color:var(--text2)!important}", Rf = ".application.trpg-main{box-shadow:none!important;border:0!important;border-radius:0!important}.application.trpg-main>.window-header{display:none!important}.application.trpg-main>.window-content{padding:0!important}.application:not(.trpg-main)>.window-header{min-height:52px;background:var(--surface)!important;color:var(--text)!important;border-bottom:var(--border) solid var(--line)!important;padding:0 var(--sp-3) 0 var(--sp-5)!important}.application:not(.trpg-main) .window-title{font-size:var(--fs-xl)!important}.window-header [data-action=close]{border-radius:var(--r-sm);width:32px;height:32px;color:var(--text2)!important;font-size:0!important}.window-header [data-action=close]:before{content:\"✕\";font:16px/1 var(--font-sans)}.window-header [data-action=close]:hover{background:var(--bg-hover)!important;color:var(--text)!important}.ve-ui-tab__wrp-tab-heads--border{gap:var(--sp-1);counter-reset:trpg-step;flex-wrap:wrap;padding:var(--sp-3) var(--sp-4)!important;border:0!important;border-bottom:var(--border) solid var(--line)!important;background:var(--surface)!important;display:flex!important}.window-content .ve-ui-tab__btn-tab-head{counter-increment:trpg-step;align-items:center;gap:var(--sp-2);min-height:32px!important;padding:0 var(--sp-3)!important;border-radius:var(--r-pill)!important;color:var(--text2)!important;font-size:var(--fs-sm)!important;background:0 0!important;border:0!important;width:auto!important;transition:none!important;display:inline-flex!important}.window-content .ve-ui-tab__btn-tab-head:before{content:counter(trpg-step);border:var(--border) solid var(--line-ctrl);width:20px;height:20px;font-size:var(--fs-xs);border-radius:50%;place-items:center;display:inline-grid}.window-content .ve-ui-tab__btn-tab-head:hover{background:var(--bg-hover)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active{font-weight:var(--fw-semibold);background:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-ui-tab__btn-tab-head.ve-active:before{border-color:currentColor}.window-content hr.ve-hr-1.ve-w-100:has(+.ve-flex-h-right){display:none}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary){gap:var(--sp-2);border-top:var(--border) solid var(--line-ctrl);padding:var(--sp-3) var(--sp-4)!important;background:var(--bg-side)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn{font-weight:var(--fw-semibold);min-height:var(--hit)!important;padding:0 var(--sp-5)!important;font-size:var(--fs-md)!important}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-btn-group{gap:var(--sp-2)}.window-content .ve-flex-h-right.ve-no-shrink:has(>.ve-btn-primary) .ve-vr-2{display:none}.window-content .ve-flex-col:has(>hr.ve-hr-2:first-child){padding:var(--sp-3) 0;border:0;border-top:var(--border) solid var(--line);border-radius:0;margin:0;background:0 0!important}.window-content .ve-flex-col>hr.ve-hr-2:first-child{display:none}.window-content .ve-bold{font-weight:var(--fw-semibold)}.window-content .veapp__bg-foundry{background:var(--surface)!important}.window-content .stripe-even,.window-content .stripe-odd,.window-content .stripe-odd-table tr,.window-content .ve-cls-tbl__stripe-odd,.window-content .stripe-odd-table tbody tr:nth-child(odd){background:0 0!important}.window-content input[type=checkbox],.window-content input[type=radio]{accent-color:var(--primary);margin:0;appearance:auto!important;background:0 0!important;border:0!important;width:16px!important;height:16px!important}.window-content input[type=checkbox]:before,.window-content input[type=checkbox]:after,.window-content input[type=radio]:before,.window-content input[type=radio]:after{content:none!important;display:none!important}:is(.window-content label:not(.p6-choice-option):has(>label>input[type=checkbox]),.window-content label:not(.p6-choice-option):has(>label>input[type=radio])){margin:0 0 var(--sp-1);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);cursor:pointer;padding:var(--sp-1) var(--sp-2)!important;background:var(--surface)!important}.window-content label:not(.p6-choice-option):has(>label>input:checked){border-color:var(--primary);background:var(--primary-tint)!important}.window-content .veapp__list-row,.window-content .manc__list-row{border-bottom:var(--border) solid var(--line);align-items:center;min-height:36px;background:var(--surface)!important}.window-content .veapp__list-row-hoverable:hover,.window-content .manc__list-row:hover{background:var(--bg-hover)!important}.window-content .veapp__list-row:has(input:checked){box-shadow:inset 3px 0 0 var(--primary);font-weight:var(--fw-semibold);background:var(--primary-tint)!important}:is(.window-content .ve-input-group:has(>.ve-btn-5et)>.ve-btn,.window-content .sortlabel .ve-btn,.window-content .ve-btn.sort){font-weight:var(--fw-semibold);background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important;font-size:var(--fs-xs)!important;border-radius:0!important}.window-content .manc-sp__btn-learn-spell,.window-content .manc-sp__btn-prepare,.window-content .ve-fltr__mini-pill{border-radius:var(--r-sm)!important}.window-content .manc-sp__btn-learn-spell.ve-active,.window-content .manc-sp__btn-prepare.ve-active,.window-content .ve-btn.ve-active:not(.ve-ui-tab__btn-tab-head){background:var(--primary)!important;border-color:var(--primary)!important;color:var(--on-primary)!important}.window-content .ve-fltr__mini-pill{background:var(--primary-tint)!important;border:var(--border) solid var(--primary-tint-line)!important;color:var(--primary-text)!important}.window-content .ve-ui-sel2__ipt-display,.window-content .ve-ui-sel2__ipt-search{min-height:var(--hit)!important;padding:0 var(--sp-3)!important;background:var(--surface)!important;color:var(--text)!important;font-size:var(--fs-md)!important}.window-content .ve-ui-sel2__wrp-options{border-radius:var(--r-sm);box-shadow:var(--shadow-2);z-index:20;background:var(--surface)!important;border:var(--border) solid var(--line-ctrl)!important}.window-content .ve-ui-sel2__disp-option{border-bottom:var(--border) solid var(--line);min-height:40px;font-weight:var(--fw-semibold);padding:0 var(--sp-4)!important;background:var(--surface)!important;color:var(--text)!important}.window-content .ve-ui-sel2__disp-option:hover,.window-content .ve-ui-sel2__disp-option:focus{box-shadow:inset 3px 0 0 var(--primary);outline:0;background:var(--bg-hover)!important}.window-content .ve-rd__h,.window-content .entry-title-inner,.window-content .ve-rd__h .entry-title-inner{font-family:var(--font-sans)!important;font-variant:normal!important;font-weight:var(--fw-semibold)!important;letter-spacing:0!important;color:var(--text)!important}.window-content table th,.window-content .ve-rd__table thead th,.window-content .ve-cls-tbl th{font-weight:var(--fw-semibold);font-size:var(--fs-xs);background:var(--bg-sunk)!important;color:var(--text2)!important}.window-content table td,.window-content table th{padding:var(--sp-1) var(--sp-2);border:0!important;border-bottom:var(--border) solid var(--line)!important}.window-content table{background:var(--surface)!important;color:var(--text)!important;font-family:var(--font-sans)!important;border-color:var(--line)!important}.window-content table tr{background:0 0!important}.window-content .ve-tbl-border{background:var(--line)!important}.window-content .ve-stats__th-name{background:var(--surface)!important;border-bottom:var(--border) solid var(--line)!important}.window-content .ve-stats__h-name{font-family:var(--font-sans)!important;font-variant:normal!important;font-size:var(--fs-lg)!important;font-weight:var(--fw-semibold)!important;color:var(--text)!important}.window-content .ve-stats__wrp-h-source,.window-content .ve-stats__wrp-h-source a{font-family:var(--font-sans)!important;font-size:var(--fs-xs)!important;color:var(--text3)!important}.application.trpg-main .ve-ui-tab__wrp-tab-body{padding:var(--sp-3) var(--sp-4)!important;background:var(--surface)!important;border:0!important}.window-content input[readonly],.window-content input:disabled{background:var(--bg-sunk)!important;border-color:var(--line)!important;color:var(--text2)!important}", zf = ".p6-builder{width:100%;height:100%;min-height:0;font-family:var(--font-sans);flex-direction:column;display:flex}.p6-builder [hidden],.p6-builder .p6-builder-inactive{display:none!important}.p6-builder-nav{align-items:center;gap:var(--sp-1);padding:var(--sp-3) var(--sp-4);border-bottom:var(--border) solid var(--line);flex:none;display:flex;overflow-x:auto}.p6-builder button.p6-builder-tab,.p6-builder button.p6-builder-btn,.p6-builder button.p6-picker-row{color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);min-height:var(--hit);padding:0 var(--sp-3);font:inherit;cursor:pointer;transition:none}.p6-builder button.p6-builder-btn:hover,.p6-builder button.p6-builder-tab:hover,.p6-builder button.p6-picker-row:hover{background:var(--bg-hover)}.p6-builder .p6-builder-tab{align-items:center;gap:var(--sp-2);white-space:nowrap;flex:none;display:inline-flex}.p6-builder button.p6-builder-tab{min-height:32px;color:var(--text2);font-size:var(--fs-sm);border-radius:var(--r-pill)!important;background:0 0!important;border-color:#0000!important}.p6-builder button.p6-builder-tab:hover{background:var(--bg-hover)!important}.p6-builder-tab i{border:var(--border) solid var(--line-ctrl);border-radius:50%;place-items:center;width:20px;height:20px;font-style:normal;display:inline-grid}.p6-builder .p6-builder-tab[data-done=true] i{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}.p6-builder .p6-builder-past{padding:0 var(--sp-3);color:var(--text2);font-size:var(--fs-sm)}.p6-builder button.p6-builder-tab[aria-current],.p6-builder button.p6-builder-primary,.p6-builder button.p6-builder-btn[aria-pressed=true]{background:var(--primary)!important;color:var(--on-primary)!important}.p6-builder button.p6-builder-tab[aria-current] i{border-color:currentColor}.p6-builder button:disabled{cursor:not-allowed}.p6-builder button.p6-builder-btn:disabled{opacity:.55}.p6-builder .p6-builder-step{flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden;padding:0!important}.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-columns:minmax(175px,5fr) minmax(0,7fr);display:grid!important}.p6-builder-panel{flex-direction:column;min-width:0;min-height:0;display:flex;overflow:auto}.p6-native-body{padding:var(--sp-3) var(--sp-4);min-width:0}.p6-builder-selection{align-items:center;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);z-index:2;background:var(--surface);border-bottom:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex;position:sticky;top:0}.p6-builder-selection-title{min-width:4em;font-size:var(--fs-lg);font-weight:var(--fw-semibold);flex:1;margin:0}.p6-builder-selection .p6-builder-btn{min-height:32px!important}.p6-builder-split .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-flex-col{width:100%!important;overflow:visible!important}.p6-builder-split .p6-native-body>.ve-flex>.ve-vr-1{display:none!important}.p6-builder-split .p6-native-body>.ve-flex:has(>.ve-vr-1)>.ve-vr-1+.ve-flex-col{display:none!important}.p6-builder-rail{border-right:var(--border) solid var(--line);min-width:0;min-height:0}.p6-picker{flex-direction:column;height:100%;min-height:0;display:flex}.p6-picker-search{min-height:var(--hit);width:auto;margin:var(--sp-3) var(--sp-4) var(--sp-2);color:var(--text);background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);flex:none}.p6-picker-list{flex-direction:column;flex:1;min-height:0;display:flex;overflow:auto}.p6-builder button.p6-picker-row{justify-content:space-between;align-items:center;gap:var(--sp-2);text-align:left;flex:none;width:100%;display:flex;border:0!important;border-bottom:var(--border) solid var(--line)!important;border-radius:0!important}.p6-builder button.p6-picker-row[data-preview=true]{background:var(--primary-tint)!important;box-shadow:inset 2px 0 var(--accent)!important}.p6-builder .p6-picker-row[aria-pressed=true] .p6-picker-source:before{content:\"✓\";margin-right:var(--sp-2);color:var(--text)}.p6-picker-source,.p6-picker-status{color:var(--text2);font-size:var(--fs-xs)}.p6-picker-status{padding:var(--sp-2) var(--sp-4);flex:none;margin:0}.p6-builder-footer{justify-content:flex-end;align-items:center;gap:var(--sp-2);padding:var(--sp-3) var(--sp-4);background:var(--bg-side);border-top:var(--border) solid var(--line);flex-wrap:wrap;flex:none;display:flex}.p6-builder-hint{color:var(--text2);font-size:var(--fs-xs);margin-right:auto}.p6-builder-feedback{color:var(--danger-text);flex-basis:100%;margin:0}.p6-builder-feedback:empty{display:none}.p6-builder-switch{gap:var(--sp-2);padding:var(--sp-2) var(--sp-4);border-bottom:var(--border) solid var(--line);display:flex}.p6-builder-review{min-height:0;padding:var(--sp-4) var(--sp-5);flex:1;overflow:auto}.p6-builder-review h2{margin:0 0 var(--sp-4);font-size:var(--fs-xl)}.p6-builder-summary{gap:var(--sp-2) var(--sp-3);grid-template-columns:minmax(64px,100px) 1fr;margin:0;display:grid}.p6-builder-summary dt{color:var(--text2)}.p6-builder-summary dd{margin:0}.p6-builder-todo{margin-top:var(--sp-4);padding:var(--sp-3);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--warn-bg)}.p6-builder-todo-row{justify-content:space-between;gap:var(--sp-2);padding-top:var(--sp-2);align-items:center;display:flex}.p6-level{justify-content:space-between;align-items:center;gap:var(--sp-2);padding:var(--sp-1) 0;display:flex}.p6-level select{width:auto;min-height:34px;padding:0 var(--sp-3)}.p6-choice-progress{color:var(--accent-text);width:100%}.p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.p6-builder button[title]:has(>.fa-magnifying-glass:only-child):after{content:attr(title)}.window-content button.ve-btn-xxs:has(>.fa-check:only-child){width:auto!important;padding-inline:var(--sp-2)!important}.window-content button.ve-btn-xxs:has(>.fa-check:only-child):after{content:\"选择\"}.p6-builder-spells .p6-native-body>.ve-flex{flex-direction:column;height:auto!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-flex-col{flex:none!important;height:auto!important;overflow:visible!important}.p6-builder-spells .p6-native-body>.ve-flex>.ve-vr-1,.p6-builder-spells .manc__list-row>:is(:nth-child(2),:nth-child(3),:nth-child(4),:nth-child(5),:nth-child(6)){display:none!important}.p6-builder-spells .p6-native-body .manc__list:has(.manc__list-row)~.ve-input-group{display:none!important}.p6-builder-spells .manc__list-row{gap:var(--sp-2);min-height:var(--hit);justify-content:space-between}.p6-builder-spells .manc__list-row>:first-child{flex:1;width:auto!important}.p6-builder-spells .manc__list-row>:nth-child(7){flex:0 0 4.5em;text-align:right!important;width:auto!important}.p6-builder-spells .manc__list-row>:last-child{gap:var(--sp-1);flex:none;display:flex;width:auto!important}@media (width<=520px){.p6-builder-rail{border-right:0}.p6-builder-nav,.p6-builder-footer,.p6-builder-review{padding-inline:var(--sp-3)}.p6-builder-attributes .p6-native-body{padding-inline:var(--sp-2);overflow-x:auto}.p6-builder-attributes .ve-statgen-pb__cell{min-width:0!important}.p6-builder-attributes .ve-statgen-shared__ipt:not(.ve-statgen-pb__ipt-budget){width:41px!important;padding-inline:var(--sp-1)!important}.p6-builder-attributes select.ve-statgen-shared__ipt{appearance:none;text-align:center;padding-inline:0!important}}.p6-choice-instruction{display:none!important}.p6-ability-methods{gap:var(--sp-1);flex-wrap:wrap;display:flex}.p6-builder-attributes .ve-statgen-shared__wrp-header{gap:var(--sp-3);flex-wrap:wrap}.p6-builder-attributes:not([data-mode=pointbuy]) .ve-mobile-sm__flex-col.ve-mb-2:has(.ve-statgen-pb__ipt-budget){display:none!important}.p6-builder [onmouseover*=Renderer\\.hover],.p6-builder [onclick*=Renderer\\.hover]{pointer-events:none!important;color:inherit!important;cursor:inherit!important;text-decoration:none!important}.p6-builder .veapp__btn-filter,.p6-builder .ve-fltr__mini-view{display:none!important}.p6-builder button:has(>.glyphicon-filter){display:none!important}.p6-builder button:has(>.glyphicon-resize-small){display:none!important}.p6-builder .ve-btn-group:has(>button>.glyphicon-refresh){display:none!important}:is(.p6-builder .ve-btn-group:has(.ve-ui-sel2__wrp[style*=none]),.p6-builder .ve-bold:has(+.ve-btn-group .ve-ui-sel2__wrp[style*=none])){display:none!important}.p6-builder-spells .manc__list-row>:nth-child(7),.p6-builder-spells .manc__list-row>:nth-child(7) *{font-size:var(--fs-xs);color:var(--text3)!important}.p6-builder-card{padding:var(--sp-3) var(--sp-4) var(--sp-5);border-top:var(--border) solid var(--line);color:var(--text);font-size:var(--fs-sm);line-height:1.65}.p6-builder-card>table{width:100%;border:0!important}.p6-builder-card td,.p6-builder-card th{padding:var(--sp-1) 0!important;border:0!important}.p6-builder-card-note{margin:0 0 var(--sp-2);color:var(--text2)}.p6-builder .p6-choice-group{align-items:center;gap:var(--sp-2);flex-wrap:wrap;background:0 0!important;border:0!important;height:auto!important;min-height:0!important;padding:0!important;display:flex!important;overflow:visible!important}.p6-builder .p6-choice-group>:not(.p6-choice-option){flex-basis:100%;width:100%!important}.p6-builder .p6-choice-group>hr{margin:var(--sp-1) 0}.p6-builder .p6-choice-progress{color:var(--accent-text);font-size:var(--fs-xs)}.p6-builder .p6-choice-progress[data-done=true]{color:var(--success-text)}.p6-builder .p6-choice-option{white-space:nowrap;align-items:center;gap:var(--sp-1);border-radius:var(--r-sm);min-height:36px;color:var(--text);cursor:pointer;flex:none;position:relative;width:auto!important;padding:0 var(--sp-3)!important;border:var(--border) solid var(--line-ctrl)!important;background:var(--surface)!important;justify-content:flex-start!important;margin:0!important;display:inline-flex!important}.p6-builder .p6-choice-option>label:has(>input){clip-path:inset(50%);margin:0;padding:0;overflow:hidden;width:1px!important;height:1px!important;position:absolute!important}.p6-builder .p6-choice-option>div,.p6-builder .p6-choice-option .ve-w-100{white-space:nowrap;flex:none!important;width:auto!important;max-width:none!important;padding:0!important}.p6-builder .p6-choice-option .ve-help{border-bottom:0!important;text-decoration:none!important}.p6-builder .p6-choice-option:hover{background:var(--bg-hover)!important}.p6-builder .p6-choice-option:has(input:checked){color:var(--on-primary);background:var(--primary)!important;border-color:var(--primary)!important}.p6-builder .p6-choice-option:has(input:checked):before{content:\"✓\";font-size:var(--fs-xs)}.p6-builder .p6-choice-option:has(input:checked) .ve-muted{opacity:.8;color:inherit!important}.p6-builder .p6-choice-option:has(input:disabled):not(:has(input:checked)){color:var(--disabled-text);cursor:not-allowed;background:var(--disabled-bg)!important}.p6-builder .p6-choice-option:has(input:focus-visible){outline:2px solid var(--focus);outline-offset:2px}.p6-builder .p6-choice-option .veapp__msg-warning:empty{display:none}.p6-builder .p6-choice-option .veapp__msg-warning:has(.fa-check){display:none!important}.p6-builder .p6-choice-option:has(.veapp__msg-warning .fa-check):after{content:\"已有\";margin-left:var(--sp-1);color:var(--text3);font-size:var(--fs-xs)}.p6-builder-equipment .imp-cls__wrp-equi-group{gap:var(--sp-2);padding:var(--sp-3) 0!important;border:0!important;border-top:var(--border) solid var(--line)!important;background:0 0!important;margin:0!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div{min-height:var(--hit);padding:var(--sp-2) var(--sp-3) var(--sp-2) 40px;border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);background:var(--surface);position:relative;justify-content:flex-start!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.ve-active){border-color:var(--primary);background:var(--primary-tint)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key,.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key.ve-active{z-index:0;inset:0;border-radius:var(--r-sm)!important;color:#0000!important;width:auto!important;height:auto!important;box-shadow:none!important;background:0 0!important;border:0!important;margin:0!important;font-size:0!important;position:absolute!important}.p6-builder-equipment .imp-cls__disp-equi-choice-key:before{content:\"\";left:var(--sp-3);border:2px solid var(--line-ctrl);box-sizing:border-box;border-radius:50%;width:16px;height:16px;margin-top:-8px;position:absolute;top:50%}.p6-builder-equipment .imp-cls__disp-equi-choice-key.ve-active:before{border:5px solid var(--primary)}.p6-builder-equipment .imp-cls__disp-equi-choice-key:focus-visible{outline:2px solid var(--focus)!important}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100{z-index:1;pointer-events:none;position:relative}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100 :is(button,input,select){pointer-events:auto}.p6-builder-equipment .imp-cls__wrp-equi-group>div:has(>.imp-cls__disp-equi-choice-key:disabled){padding-left:var(--sp-3);border-color:var(--line);background:var(--bg-sunk)}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled{visibility:hidden!important;display:none!important}.p6-builder-equipment .imp-cls__wrp-equi-group .ve-btn.imp-cls__disp-equi-choice-key:disabled:before{content:none!important}.p6-builder-equipment button:has(>.fa-magnifying-glass){align-items:center;gap:var(--sp-1);min-height:32px;width:auto!important;padding:0 var(--sp-2)!important;border:var(--border) solid var(--line-ctrl)!important;border-radius:var(--r-sm)!important;background:var(--surface)!important;color:var(--text)!important;display:inline-flex!important}.p6-builder-equipment button:has(>.fa-magnifying-glass)>.fa-magnifying-glass{display:none}.p6-builder-equipment button:has(>.fa-magnifying-glass):after{content:attr(title) \" ▾\"!important}.p6-equip-picker{z-index:30;pointer-events:auto;background:var(--surface);border:var(--border) solid var(--line-ctrl);border-radius:var(--r-sm);width:min(340px,100%);box-shadow:var(--shadow-2);flex-direction:column;display:flex;position:absolute;top:calc(100% + 4px);left:0}.p6-builder-equipment .imp-cls__wrp-equi-group>div>.ve-w-100:has(.p6-equip-picker){z-index:20}.p6-equip-picker .p6-picker-search{margin:var(--sp-2)}.p6-equip-picker-list{border-top:var(--border) solid var(--line);max-height:220px;overflow:auto}.p6-builder button.p6-equip-picker-clear{min-height:32px;margin:var(--sp-1) var(--sp-2);padding:0 var(--sp-2);color:var(--primary-text);font:inherit;font-size:var(--fs-sm);cursor:pointer;background:0 0;border:0;align-self:flex-start}.p6-builder-to-list{display:none}@media (width<=520px){.p6-builder .p6-builder-split:not(.p6-builder-inactive){grid-template-rows:minmax(0,1fr)!important;grid-template-columns:1fr!important}.p6-builder-split[data-view=list]>.p6-builder-panel,.p6-builder-split[data-view=card]>.p6-builder-rail{display:none!important}.p6-builder-split .p6-builder-rail{border-bottom:0}.p6-builder button.p6-builder-to-list{color:var(--primary-text);align-items:center;display:inline-flex;padding:0 var(--sp-1)!important;background:0 0!important;border:0!important}}", Bf = globalThis;
function Vf(e = [
	y,
	m,
	Lf,
	Rf,
	zf
]) {
	return e.join("\n").replace(/:host\b/g, ":root").replace(/^\s*all:\s*initial;\s*$/m, "").replace(/^\s*pointer-events:\s*inherit;.*$/m, "");
}
var Hf = JSON.stringify({ colorScheme: {
	applications: "",
	interface: ""
} });
function Uf(e) {
	return new Promise((t) => {
		let n = Object.assign(document.createElement("link"), {
			rel: "stylesheet",
			href: e
		});
		n.onload = n.onerror = () => t(), document.head.append(n);
	});
}
var Wf = [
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
function Gf(e) {
	for (let t of Array.from(e)) {
		let e = t.style;
		if (e) {
			e.backgroundImage?.includes("url(") && (e.backgroundImage = "none");
			for (let t of Wf) e.getPropertyPriority(t) === "important" && e.setProperty(t, e.getPropertyValue(t));
		}
		let n = t.cssRules;
		n && Gf(n);
	}
}
function Kf(e) {
	let t = (e) => Array.from(e).some((e) => e.selectorText === ".ve-hidden"), n = Array.from(e.cssRules).filter((e) => typeof CSSLayerBlockRule < "u" && e instanceof CSSLayerBlockRule), r = new Set(n.filter((e) => t(e.cssRules)).map((e) => e.name));
	for (let e of r) {
		let t = n.filter((t) => t.name === e).at(-1);
		t?.insertRule(".ve-hidden { display: none !important; }", t.cssRules.length);
	}
	t(e.cssRules) && e.insertRule(".ve-hidden { display: none !important; }", e.cssRules.length);
}
var qf = 0, Jf = 160, Yf = () => Math.max(Jf, document.documentElement.clientHeight - Jf), Xf = /* @__PURE__ */ new WeakSet();
function Zf(e) {
	e.setPosition({
		left: qf,
		top: qf,
		width: innerWidth - 0,
		height: innerHeight - 0
	});
}
function Qf() {
	Bf.Hooks.on("renderApplicationV2", (e, t, n, r) => {
		r?.isFirstRender && e?.options?.window?.resizable && (Math.abs(Number(e.position?.height) - Yf()) > 2 || (Xf.add(e), e.element?.classList.add("trpg-main"), Zf(e)));
	});
	let e = 0;
	addEventListener("resize", () => {
		clearTimeout(e), e = setTimeout(() => {
			for (let e of Bf.foundry.applications.instances.values()) e.rendered && Xf.has(e) && Zf(e);
		}, 150);
	});
}
async function $f(e, t) {
	Qf();
	let n = [Bf.game.system, ...Bf.game.modules.filter((e) => e.active)].flatMap((e) => [...e.styles ?? []].map((e) => String(e.src ?? e))), r = [...e.styles, ...n].map((e) => {
		let n = new URL(e, location.href);
		return (Ff(t, n) ?? n).href;
	}), i = new Set(e.styles.map((e) => new URL(e, location.href).href)), a = r.map(async (e) => {
		if (await Uf(e), i.has(e)) return;
		let t = [...document.styleSheets].find((t) => t.href === e);
		t && (Gf(t.cssRules), Kf(t));
	}), o = document.createElement("style");
	o.dataset.trpgTheme = "build", o.textContent = Vf(), document.head.append(o), new MutationObserver(() => {
		document.head.lastElementChild !== o && document.head.append(o);
	}).observe(document.head, { childList: !0 }), await Promise.all(a);
}
// src/rules/kernel/frame/main.ts
var $ = globalThis, ep = new URLSearchParams(location.search).get("frame") ?? "", tp = $.__trpgFrameErrors ?? [];
async function np(e) {
	let t = await fetch(new URL(e, location.href));
	if (!t.ok) throw Error(`${t.status}: ${e}`);
	return t.text();
}
async function rp(e) {
	let t = await ne({
		op: "file",
		path: `packs/${e}.json`
	});
	if (typeof t != "string") throw Error(`Pack is not available: ${e}`);
	return JSON.parse(t);
}
var ip;
async function ap(e) {
	if (ip) throw Error("Kernel is already booted");
	let t = [], { foundry: n, Hooks: r } = $;
	_e(e.seed ?? "kernel"), If(e.moduleRoots), $.release = new n.config.ReleaseData(e.release);
	let i = ae(e);
	$.packages = {
		System: new n.utils.Collection([[i.system.id, new n.packages.System(i.system)]]),
		Module: new n.utils.Collection(i.modules.map((e) => [e.id, new n.packages.Module(e)]))
	};
	let a = $.io({
		autoConnect: !1,
		forceNew: !0
	});
	ip = {
		...ce(a, {
			userId: e.userId,
			worldTime: e.worldTime,
			readPack: rp,
			readText: np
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
	}, $.game.nue && ($.game.nue.initialize = () => void 0), $.game.settings.storage.get("client").setItem("core.noCanvas", "true"), e.display && $.game.settings.storage.get("client").setItem("core.uiConfig", Hf), await lp(`systems/${i.system.id}/dnd5e.js`);
	for (let e of i.modules) for (let t of e.esmodules ?? []) await Xe(new URL(t, location.href));
	r.once("init", di), r.once("setup", () => {
		$.CONFIG.DND5E?.calendar && ($.CONFIG.DND5E.calendar.application = null), De();
	}), await $.game.initialize(), e.display && await $f(e.display, e.moduleRoots);
	let c = Date.now() + 3e4;
	for (; i.modules.some((e) => e.id === "plutonium") && typeof $.game.modules.get("plutonium")?.api != "object";) {
		if (Date.now() > c) throw Error("Plutonium API was not ready within 30 seconds");
		await new Promise((e) => setTimeout(e, 50));
	}
	return op();
}
function op() {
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
		errors: [...tp]
	};
}
function sp(e) {
	return (e ? e.map((e) => $.game.actors.get(e)).filter(Boolean) : $.game.actors.contents).map((e) => ({
		source: e.toObject(),
		system: e.system.toObject(!1),
		name: e.name,
		validation: e.validationFailures
	}));
}
var cp = {
	...Af,
	boot: ap,
	loadBrews: Nf,
	status: op,
	preparedActors: sp,
	presentActorIds: () => [...$.game.actors.keys()],
	reserveActorIds: (e) => {
		if (!ip) throw Error("Kernel is not booted");
		ip.reserve(e);
	},
	changes: () => ip?.changes ?? [],
	calls: () => ip?.calls ?? [],
	steps: () => ip?.steps ?? []
};
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || t?.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: T,
		type: "result",
		frame: ep,
		id: t.id,
		...e
	}, location.origin), r = cp[t.fn];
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
function lp(e) {
	return new Promise((t, n) => {
		let r = document.createElement("script");
		r.src = e, r.onload = () => t(), r.onerror = () => n(Error(`Failed to load ${e}`)), document.head.append(r);
	});
}
async function up() {
	$.SIGNED_EULA = !0, $.ROUTE_PREFIX = new URL(".", location.href).pathname.replace(/^\/+|\/+$/g, ""), $.MESSAGES = null, await import(
		/* @vite-ignore */
		new URL("scripts/foundry.mjs", location.href).href
);
	let e = {
		channel: T,
		type: "ready",
		frame: ep,
		codeSet: "foundry",
		authorVersion: $.foundry?.CONST?.vtt ?? null,
		present: { foundry: !!$.foundry?.Game },
		errors: [...tp]
	};
	parent.postMessage(e, location.origin);
}
document.readyState === "complete" ? up() : addEventListener("load", () => {
	up();
}, { once: !0 });
