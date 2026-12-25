import { D as e, L as t, _ as n, f as r, h as i, i as a, l as o, m as s, n as c, o as l, p as u, r as d, t as f } from "./table-roll-7cL0Be-T.js";
import { s as p, t as m } from "./protocol-C5I08McI.js";
// src/core/yield-budget.ts
function h(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var g = globalThis, _ = null;
function ee() {
	let e = g.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = g.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = g.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function v() {
	return _ ??= (async () => {
		g.Renderer.get().setBaseUrl(""), ee(), await g.PrereleaseUtil.pInit(), await g.BrewUtil2.pInit(), await g.ExcludeUtil.pInitialise();
	})(), _;
}
function y(e, t) {
	return e ? e[t] ?? e[g.DataLoader.getPropPage(t)] ?? null : null;
}
function b(e, t) {
	let n = y(g.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function te(e, t) {
	let n = g.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = g.DataLoader.getPropPage(e);
	return !n || !t?.ENG_name || !n[r] ? null : n[r](t);
}
function x(e) {
	return g.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function S(e) {
	let t = g.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function ne(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: o, ixNamedSection: s } = g.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: S(n),
		part: {
			chapter: a ?? null,
			section: o ?? null,
			ixNamedSection: s ?? null
		}
	};
}
async function re(e, t) {
	await v();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return ne(n, t);
	let r;
	try {
		r = g.Renderer.utils.getTagMeta(n, t);
	} catch {
		return null;
	}
	if (!r) return null;
	let i = r.pageHover ?? r.page, a = r.hashHover ?? r.hash, o = r.sourceHover ?? r.source;
	return {
		tag: n,
		name: String(r.name ?? ""),
		displayText: String(r.displayText ?? r.linkText ?? r.name ?? ""),
		source: o ?? null,
		page: i,
		hash: a,
		props: S(i)
	};
}
async function ie(e) {
	await v();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await re(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of g.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = g.Renderer.splitFirstSpace(i.slice(1, -1));
			for (let r of await n(e, a)) t.add(r);
			await r(a, t);
		}
	}, i = async (e, t) => {
		if (typeof e == "string") return r(e, t);
		if (Array.isArray(e)) for (let n of e) await i(n, t);
		else if (e && typeof e == "object") for (let n of Object.values(e)) await i(n, t);
	}, a = [];
	for (let t of e) {
		let e = /* @__PURE__ */ new Set();
		await i(t, e), a.push([...e]);
	}
	return a;
}
async function ae() {
	await v();
	let e = g.Parser.ABIL_ABVS;
	return {
		skills: Object.keys(g.Parser.SKILL_TO_ATB_ABV),
		abilities: e.map((e) => ({
			abv: e,
			name: String(g.Parser.attAbvToFull(e))
		}))
	};
}
async function oe(e, t, n, r) {
	if (await v(), e === "book" || e === "adventure") return `{@${e} ${t}|${r ?? n ?? ""}}`;
	let i = g.Parser.getPropTag(e);
	if (!i) return null;
	try {
		g.Renderer.tag.getTagInfo(`@${i}`, { isRequired: !0 });
	} catch {
		return null;
	}
	return `{@${i} ${t}${n ? `|${n}` : ""}}`;
}
// src/library/runtime/frame/author-markup.ts
function se(e, t) {
	let n = e.href;
	if (n.type === "external") return n.url ? {
		kind: "external",
		url: n.url
	} : null;
	if (n.type !== "internal" || !n.path) return null;
	if (n.hash === g.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(g.HASH_PART_SEP), o = n ?? "";
		try {
			o = decodeURIComponent(o);
		} catch {
			return null;
		}
		return {
			kind: "library",
			meta: ne(r === "book.html" ? "@book" : "@adventure", [
				"",
				e,
				t,
				o,
				a
			].join("|"))
		};
	}
	let a = S(r);
	if (!a.length) return null;
	let o = n.hover?.hash ? n.hover.hashPreEncoded : n.hashPreEncoded;
	return {
		kind: "library",
		meta: {
			tag: "",
			name: "",
			displayText: "",
			page: r,
			props: a,
			source: n.hover?.source ?? null,
			hash: o ? i : g.UrlUtil.encodeForHash(i)
		}
	};
}
function C(e, { tables: n = !0 } = {}) {
	let r = g.Renderer.get(), i = t(), a = [], o = [], s = [], c = r._renderTable;
	n && (r._renderTable = function(e, t, n, r) {
		let a = s.push(JSON.parse(JSON.stringify(e))) - 1;
		t[0] += `<div data-trpg-table="${i}:${a}">`, c.call(this, e, t, n, r), t[0] += "</div>";
	});
	try {
		return {
			value: r.withPlugin({
				pluginTypes: ["link", "dice"],
				fnPlugin: (e, { input: t }) => {
					if (t.type === "dice") {
						if (t.rollable !== !0) return;
						let e = o.push(JSON.parse(JSON.stringify(t))) - 1;
						return { additionalData: { "data-trpg-dice": `${i}:${e}` } };
					}
					let n = se(t, r._renderLink_getHref(t));
					if (!n) return { isDisableEvents: !0 };
					let s = a.push(n) - 1;
					return {
						isDisableEvents: !0,
						attributes: `data-trpg-link="${i}:${s}"`
					};
				},
				fn: e
			}),
			marker: i,
			links: a,
			tables: s,
			dice: o
		};
	} finally {
		n && (r._renderTable = c);
	}
}
async function ce(e, { tables: t = !0 } = {}) {
	await v();
	let { value: n, marker: r, links: i, tables: a, dice: o } = C(() => String(g.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {},
		...o.length ? { dice: o } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var w = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), le = (e) => Array.isArray(e) ? e.map(w).filter(Boolean).join("、") : w(e), ue = {
	spell: (e) => [["成分", e.components ? g.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? g.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => g.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? g.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? g.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? g.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? g.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? g.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function de(e, t) {
	await v();
	let n = ue[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a, dice: o } = C(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? le(n) : w(n), s = typeof n == "string" && n.includes(i) ? {
				html: n,
				marker: i,
				links: a,
				...o.length ? { dice: o } : {}
			} : void 0;
			(e || s) && r.push({
				label: t,
				value: e,
				...s ? { markup: s } : {}
			});
		}
	} catch (e) {
		r.push({
			label: "读取失败",
			value: e instanceof Error ? e.message : String(e)
		});
	}
	let i = null;
	if (e === "class") try {
		i = Array.from({ length: 20 }, (e, t) => `+${g.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var fe = {
	"bestiary.html": () => Promise.all([g.DataUtil.monster.pPreloadLegendaryGroupsSite(), g.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => g.Renderer.item.pPopulatePropertyAndTypeReference()
}, T = /* @__PURE__ */ new Map();
async function pe(e) {
	let t = fe[e];
	if (!t) return;
	let n = T.get(e);
	n || (n = t().catch((t) => {
		throw T.delete(e), t;
	}), T.set(e, n)), await n;
}
async function E(e) {
	await v(), await pe(g.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function me(e) {
	let t = g.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (g.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return g.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var he = () => g.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function ge(e, t) {
	let { value: n, marker: r, links: i, tables: a, dice: o } = C(() => String(e(t) ?? ""));
	if (!n.trim()) return null;
	let s = document.createElement("template");
	return s.innerHTML = `<table>${n}</table>`, s.content.querySelectorAll("th.ve-stats__th-name").forEach((e) => e.closest("tr")?.remove()), {
		html: s.innerHTML,
		marker: r,
		links: i,
		tables: a,
		...o.length ? { dice: o } : {}
	};
}
async function _e(e, t) {
	await v(), await E(e);
	let n = me(e);
	if (n) try {
		return ge(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return ge(he(), t);
}
// src/library/runtime/frame/entry-commands.ts
var ve = { itemProperty: (e) => g.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function ye(e, t) {
	await v();
	let n = ve[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function be(e) {
	await v();
	let t = g.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function xe(e) {
	await v();
	let t = g.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
	return {
		prop: n,
		target: r ? n.replace(/Fluff$/, "") : n,
		source: t.source ?? null,
		hash: t.hash ?? null,
		displayName: t.displayName ?? null,
		isFluff: r
	};
}
// src/library/runtime/frame/sort-commands.ts
var Se = (e) => ["js/filter-common.js", `js/filter-${e}.js`], Ce = /* @__PURE__ */ new Set();
async function we(e) {
	Ce.has(e) || (Ce.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function Te(e) {
	await v();
	let t = String(g.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of Se(t)) await we(e);
	let n = Object.keys(g).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof g[n] == "function" ? {
		Cls: g[n],
		page: t
	} : null;
}
function Ee(e, t) {
	let n = g.UrlUtil.getCurrentPage;
	g.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		g.UrlUtil.getCurrentPage = n;
	}
}
async function De(e) {
	let t = await Te(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function Oe(e, t) {
	await E(t);
	let n = [...await g.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await g.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return Ee(e.page, () => {
		let t = new e.Cls({ namespace: "trpg-sort" }), r = n.map((e) => structuredClone(e));
		r.forEach((e) => t._pageFilter.mutateAndAddToFilters(e));
		let i = {
			_previewButtonHandler: { bindPreviewButton() {} },
			_isRadio: !1,
			_getNameStyle: () => ""
		};
		return {
			inst: t,
			entities: r,
			items: r.map((n, r) => e.Cls.prototype._getListItem.call(i, t._pageFilter, n, r))
		};
	});
}
async function ke(e, t, n) {
	let r = await Te(e);
	if (!r || !(await De(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: o } = await Oe(r, e);
	return Ee(r.page, () => {
		let r = {
			_filteredItems: o,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: g.List
		}, s = g.List.prototype.getSortedItems.call(r, { items: [...o] }), c = new Map(o.map((e, t) => [e, t])), l = {};
		return s.forEach((t, n) => {
			let r = b(e, a[c.get(t)]);
			r && !(r in l) && (l[r] = n);
		}), l;
	});
}
async function Ae(e) {
	let t = await Te(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await Oe(t, e), a = {};
	return i.forEach((t, i) => {
		let o = b(e, r[i]);
		if (!o || o in a) return;
		let s = [...t.ele?.firstElementChild?.children ?? []].map((e) => String(e.textContent ?? "").replace(/\s+/g, " ").trim());
		a[o] = n.map((e, t) => s[s.length - n.length + t] ?? "");
	}), {
		columns: n,
		cells: a
	};
}
// src/library/runtime/frame/read-commands.ts
function je(e, t, n) {
	let r = x(t);
	return r ? g.DataLoader.getPropPage(e) === g.UrlUtil.PG_ITEMS && g.Renderer.item.isExcluded(t, { hash: n }) ? !0 : g.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function Me(e, t = "site") {
	if (await v(), !g.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await E(e);
	let n = await (t === "brew" ? g.DataLoader.pCacheAndGetAllBrew(e) : g.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], a = h();
	for (let t of n) {
		let n = a();
		n && await n;
		let o = b(e, t);
		r.push(o), i.push(je(e, t, o));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function Ne(e, t, n) {
	await v(), await E(e);
	let r = n ? await g.DataLoader.pCacheAndGet(e, n, t) : await g.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await g.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: x(r),
		excluded: je(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: te(e, r)
	};
}
async function Pe(e, t = null) {
	await v();
	let n = t === null ? null : await Fe(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await g.OmnisearchBacking.pGetResults(g.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: g.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function Fe() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function Ie(e = {}) {
	await v();
	let t = await Fe();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function Le() {
	await v();
	let e = g.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function Re(e) {
	await v(), g.SearchUtil._initSearchIndex_getFnFold();
	let t = g.OmnisearchBacking;
	return t._searchIndex = g.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function D(e) {
	await v();
	let t = g.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var O = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function ze() {
	return D(() => g.BrewUtil2.pGetCombinedIndexes());
}
async function Be() {
	return await v(), (await g.BrewUtil2.pGetBrew()).map(O);
}
async function Ve() {
	await v();
	let e = [];
	for (let [t, n] of [["brew", g.BrewUtil2], ["prerelease", g.PrereleaseUtil]]) {
		let r = new Set((await n.pGetBrew()).map((e) => e.head.docIdLocal));
		for (let i of await n._pGetBrewRaw() ?? []) e.push({
			kind: t,
			head: i.head,
			sources: (i.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
			shown: r.has(i.head.docIdLocal)
		});
	}
	return e;
}
async function He(e) {
	let t = await D(() => g.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(O)
	};
}
async function Ue() {
	await v();
	let e = g.BrewUtil2, t = await e._LOCK.pLock();
	try {
		return e._cache_brewsProc = null, await e._pGetBrewProcessed_({ lockToken: t }), {
			ok: !0,
			error: null,
			missing: []
		};
	} catch (n) {
		e._cache_brewsProc = null;
		let r = n instanceof Error ? n.message : String(n), i = /^Could not find prerelease\/brew URL for source "([^"]+)"$/.exec(r)?.[1];
		if (!i) return {
			ok: !1,
			error: r,
			missing: []
		};
		let a = {
			source: i,
			packs: []
		};
		for (let n of await e.pGetBrew({ lockToken: t })) {
			let { available: t, unavailable: r } = e._getBrewDependencySources({
				brewDoc: n,
				brewIndex: {}
			});
			[...t, ...r].some((e) => e.toLowerCase() === i.toLowerCase()) && a.packs.push({
				docIdLocal: String(n.head?.docIdLocal ?? ""),
				filename: n.head?.filename ?? null
			});
		}
		return {
			ok: !1,
			error: r,
			missing: [a]
		};
	} finally {
		e._LOCK.unlock();
	}
}
async function We(e) {
	return await v(), D(async () => {
		let t = g.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
			urlRoot: await t.pGetCustomUrl(),
			isIgnoreNetworkErrors: !0
		}), { available: i, unavailable: a } = t._getBrewDependencySources({
			brewDoc: n,
			brewIndex: r
		}), o = new Set((await t.pGetBrew()).flatMap((e) => (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean)));
		return {
			sources: (n.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
			dependencies: i.map((e) => ({
				source: e,
				file: String(r[e] ?? "").split("/").pop() ?? e,
				installed: o.has(e)
			})),
			unavailable: a
		};
	});
}
async function Ge(e) {
	let t = await D(async () => {
		let t = [], n = [], r = new Set((await g.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await g.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await g.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await g.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await g.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
			notFound: [...t, ...n]
		};
	});
	return {
		errors: t.errors,
		value: {
			added: t.value.added.map(O),
			notFound: t.value.notFound
		}
	};
}
async function Ke(e) {
	let t = [], n = [];
	for (let r of e) try {
		n.push({
			name: r.name,
			json: JSON.parse(r.text)
		});
	} catch (e) {
		t.push({
			name: r.name,
			error: e instanceof Error ? e.message : String(e)
		});
	}
	let r = await D(async () => {
		let [e, t] = n.segregate((e) => g.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await g.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await g.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(O),
			notJson: t
		}
	};
}
async function qe(e) {
	return D(async () => {
		let t = new Set(e), n = (await g.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await g.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function Je(e = null) {
	let t = await D(async () => {
		let t = e ? (await g.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return g.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(O)
	};
}
async function Ye(e, t) {
	return await v(), ((await g.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: g.SourceUtil.getEntitySource(e),
		hash: g.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function Xe(e = null) {
	return D(async () => {
		let t = g.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await g.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
				r.push({
					docIdLocal: e.head.docIdLocal,
					filename: e.head.filename ?? null,
					url: e.head.url,
					local: t,
					remote: i,
					hasUpdate: i > t,
					approxBytes: new TextEncoder().encode(JSON.stringify(n)).length,
					error: null
				});
			} catch (n) {
				r.push({
					docIdLocal: e.head.docIdLocal,
					filename: e.head.filename ?? null,
					url: e.head.url,
					local: t,
					remote: 0,
					hasUpdate: !1,
					approxBytes: null,
					error: n instanceof Error ? n.message : String(n)
				});
			}
		}
		return r;
	});
}
async function Ze(e) {
	await v(), await E(e);
	let t = await g.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => b(e, t)),
		sources: t.map((e) => x(e))
	};
}
function Qe(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = b("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: x(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = b("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function $e(e) {
	await v();
	let t = {};
	for (let n of new Set(g.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (g.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === g.UrlUtil.PG_ITEMS || r === g.UrlUtil.PG_RACES ? g.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let o = new Set(e[n] ?? []);
			if (i && r === g.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => g.UrlUtil.URL_TO_HASH_BUILDER[e] === g.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) o.add(n);
			await E(n);
			let s = (await g.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = b(n, t);
				return !r || !Qe(n, t, r, o, e) ? [] : [{
					hash: r,
					item: t,
					source: x(t),
					excluded: je(n, t, r)
				}];
			});
			s.length && (t[n] = s);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function et(e) {
	await v();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new g.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: g.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of g.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await g.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await g.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of g.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await g.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function tt(e) {
	await v();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = g.DataUtil.loadRawJSON(e), t.set(e, n)), n;
	}, r = [];
	for (let t of e) {
		let e;
		try {
			e = await n(t.file);
		} catch (e) {
			r.push({
				prop: t.prop,
				hash: t.hash,
				enHash: null,
				enSource: null,
				via: null,
				error: e instanceof Error ? e.message : String(e)
			});
			continue;
		}
		let i = t.locator, a = i ? g.Omnidexer.getProperty(e, i.prop) : null, o = (e) => e?.name === i.name && (i.source == null || e.source === i.source), s = a?.filter((e) => e.source === i.source && e.page === i.page) || [], c = null, l = a?.filter(o) ?? [], u = l.length > 1 && a?.length === i.count && l.includes(a[i.ix]) ? a[i.ix] : l[0];
		u ? c = "name" : (u = Object.values(e).filter(Array.isArray).flat().find(o)) ? c = "name-any-array" : (u = a?.length === i.count ? a[i.ix] : null) ? c = "position" : (u = s[i.ixSourcePage]) && (c = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: u ? b(i.prop, u) : null,
			enSource: u ? x(u) : null,
			via: c
		});
	}
	return r;
}
async function nt() {
	return await v(), ((await g.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function rt(e) {
	await v();
	let t = {};
	for (let n of e) {
		let e = await g.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = b(n, r);
			if (!e) continue;
			let i = g.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => b(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var it = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function at(t) {
	await v();
	let n = {}, r = await g.BrewUtil2.pGetBrew();
	for (let i of t) n[i] = g.BrewUtil2.hasSourceJson(i) && e(r, i) ? {
		classic: null,
		basis: "brew-meta"
	} : g.BrewUtil2.hasSourceJson(i) || g.PrereleaseUtil.hasSourceJson(i) ? {
		classic: !!g.SourceUtil.isClassicSource(i),
		basis: "brew-meta"
	} : g.Parser.sourceJsonToDate(i) ? {
		classic: !!g.SourceUtil.isClassicSource(i),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return n;
}
async function ot(e) {
	return await v(), Object.fromEntries(e.map((e) => [e, {
		full: g.Parser.sourceJsonToFull(e),
		abv: g.Parser.sourceJsonToAbv(e)
	}]));
}
var st = (e) => {
	let t = [], n = /* @__PURE__ */ new Set(), r = (e) => {
		let r = `${e.kind}|${e.prop}|${String(e.source).toLowerCase()}|${e.hash ?? ""}`;
		n.has(r) || (n.add(r), t.push(e));
	};
	for (let t of ["dependencies", "includes"]) for (let [n, i] of Object.entries(e?._meta?.[t] ?? {})) for (let e of Array.isArray(i) ? i : []) r({
		kind: t === "dependencies" ? "dependency" : "include",
		prop: n,
		source: String(e)
	});
	for (let [t, n] of Object.entries(e?._meta?.otherSources ?? {})) for (let e of Object.keys(n ?? {})) r({
		kind: "otherSource",
		prop: t,
		source: e
	});
	for (let [t, n] of Object.entries(e ?? {})) if (!t.startsWith("_") && Array.isArray(n)) for (let e of n) {
		let n = e?._copy;
		if (!n || typeof n != "object") continue;
		let i = String(n.source ?? "");
		i && r({
			kind: "copy",
			prop: t,
			source: i,
			hash: b(t, n)
		});
	}
	return t;
};
async function ct() {
	return await v(), (await g.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? b(e, t) : null)])),
		requires: st(e.body)
	}));
}
async function lt(e = null) {
	await v();
	let t = await g.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function ut(e) {
	await v();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await E(n), await g.DataLoader.pCacheAndGetAllBrew(n);
		let e = await g.DataLoader.pCacheAndGetHash(n, r);
		e && ((await g.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function dt(e, t) {
	return await v(), `data/${e}/${e}-${g.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function ft(e) {
	let t = (await lt([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function pt(e, t) {
	await v();
	try {
		return {
			fluff: await g.Renderer.utils.pGetProxyFluff({
				entity: t,
				prop: e
			}) ?? null,
			fluffError: null
		};
	} catch (e) {
		return {
			fluff: null,
			fluffError: e instanceof Error ? e.message : String(e)
		};
	}
}
async function mt(e, t) {
	await v();
	let n = {}, r = h();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = b(e, i);
		if (a) try {
			n[a] = {
				fluff: await g.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: te(e, i)
			};
		} catch (e) {
			n[a] = {
				fluff: null,
				fluffError: e instanceof Error ? e.message : String(e),
				engSiteHash: null
			};
		}
	}
	return n;
}
async function ht() {
	return await v(), g.ExcludeUtil.getList();
}
async function k() {
	return await v(), g.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function gt(e) {
	return ((await k()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await g.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await k()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function _t(e, t) {
	await v();
	let n = t.uniqueId ? ((await g.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? g.CryptUtil.uid()
	};
	return await g.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: b(e, r),
		previousHash: n ? b(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? g.MiscUtil.copyFast(n) : null
	};
}
async function vt(e) {
	await v();
	let t = e.toLowerCase();
	return Object.keys(g.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!g.BrewUtil2.hasSourceJson(e) || !!g.PrereleaseUtil.hasSourceJson(e);
}
async function yt(e, t) {
	await v();
	let { PropOrder: n } = await it("utils-proporder.js"), r = await k(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let o = Math.round(Date.now() / 1e3), s = { _meta: {
		sources: [g.MiscUtil.copyFast(a)],
		dateAdded: o,
		dateLastModified: o,
		edition: t
	} }, c = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			s[e] = r.map((t) => n.getOrdered(g.DataUtil.cleanJson(g.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (c[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(c).length && (s._meta.dependencies = Object.fromEntries(Object.entries(c).map(([e, t]) => [e, [...t]]))), {
		filename: `${g.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: s
	};
}
async function bt(e) {
	return await v(), g.DataUtil.cleanJson(g.MiscUtil.copyFast(e));
}
async function xt(e, t, n) {
	await v();
	let r = g.MiscUtil.copyFast(await k()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await g.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function St(e, t) {
	await v();
	let n = ((await g.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => g.MiscUtil.copyFast(e));
	return await g.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function Ct(e) {
	let t = g.MiscUtil.copyFast(await k()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await g.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var wt = (e) => e instanceof Error ? e.message : String(e);
async function Tt() {
	await v();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of g.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = g.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => g.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function Et(e) {
	await v();
	let t = [];
	for (let n of e) try {
		let e = (await g.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => dt(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: wt(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => g.SourceUtil.getEntitySource(e))))], r = n.length ? await at(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: g.Parser.sourceJsonToFull(e),
		abv: g.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: g.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await Tt()
	};
}
// src/library/runtime/frame/dice-commands.ts
var A = (e) => g.Renderer.dice.lang.getTree3(e)?.tree ?? null, j = (e) => e.replace(/<[^>]+>/g, "");
async function Dt(e, t) {
	return await v(), g.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function Ot(e) {
	await v();
	let t = A(e);
	return t ? {
		ok: !0,
		average: t.avg({}),
		min: t.min({}),
		max: t.max({})
	} : {
		ok: !1,
		average: null,
		min: null,
		max: null
	};
}
async function kt(e) {
	if (await v(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!g.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: j(e instanceof Error ? e.message : String(e))
		};
	}
	let t = g.Renderer.dice.tk, n = g.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, o = 0;
	for (; o < n.length;) {
		let e = 1;
		if (n[o] === t.ADD || n[o] === t.SUB) e = n[o] === t.SUB ? -1 : 1, o++;
		else if (o > 0) return {
			ok: !0,
			simple: !1
		};
		let s = r(n[o]);
		if (n[o] === t.DICE || n[o + 1] === t.DICE) {
			let a = n[o] === t.DICE ? o : o + 1, c = r(n[a + 1]);
			if (c === null) return {
				ok: !0,
				simple: !1
			};
			i.push({
				count: a === o ? 1 : s ?? 0,
				sides: c,
				sign: e
			}), o = a + 2;
		} else if (s !== null) a += e * s, o++;
		else return {
			ok: !0,
			simple: !1
		};
		if (i.some((e) => !e.count)) return {
			ok: !0,
			simple: !1
		};
	}
	return {
		ok: !0,
		simple: !0,
		dice: i,
		mod: a
	};
}
async function M(e, t) {
	await v();
	let n = A(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = g.RollerUtil._randomise, i = [], a = null;
	g.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: o } = e;
		if (n > o) return 0;
		if (n === o) return o;
		if (!t) {
			let t = r.call(g.RollerUtil, e);
			return i.push({
				min: n,
				max: o,
				value: t
			}), t;
		}
		if (i.length >= t.length) throw a = {
			min: n,
			max: o
		}, Error("KERNEL_NEEDS_DICE");
		let s = t[i.length];
		if (!Number.isInteger(s) || s < n || s > o) throw Error(`骰点 ${s} 不在 ${n}～${o} 之间`);
		return i.push({
			min: n,
			max: o,
			value: s
		}), s;
	};
	try {
		let t = {};
		return {
			status: "complete",
			formula: e,
			total: n.evl(t),
			used: i,
			text: t.text?.join?.("").replace(/\s+/g, " ").trim() ?? null
		};
	} catch (t) {
		return a ? {
			status: "missing",
			formula: e,
			used: i,
			missing: { dice: a }
		} : {
			status: "error",
			formula: e,
			error: t instanceof Error ? t.message : String(t)
		};
	} finally {
		g.RollerUtil._randomise = r;
	}
}
var At = (e) => {
	let t = {};
	for (let n of e.split(",")) {
		let [e, r] = n.split("=").map((e) => e.trim());
		e && (t[e] = r);
	}
	let n = (e) => e == null || e === "" || Number.isNaN(Number(e)) ? null : Number(e);
	return {
		min: n(t.min) ?? 0,
		max: n(t.max),
		default: n(t.default) ?? 0
	};
}, jt = (e) => typeof e.toRoll == "string" ? e.toRoll : g.Renderer.legacyDiceToString(e.toRoll);
function Mt(e) {
	let t = g.Renderer.dice.lang.getTree3(e)?.meta ?? {};
	return {
		pb: !!t.hasPb,
		spellLevel: !!t.hasSummonSpellLevel,
		classLevel: !!t.hasSummonClassLevel
	};
}
var Nt = (e) => e.successThresh == null ? null : {
	atLeast: (e.successMax || 100) - e.successThresh + 1,
	successText: e.chanceSuccessText ? j(g.Renderer.get().render(e.chanceSuccessText)) : null,
	failureText: e.chanceFailureText ? j(g.Renderer.get().render(e.chanceFailureText)) : null
};
async function N(e) {
	if (await v(), !e || e.toRoll == null) return {
		ok: !1,
		reason: "这颗骰子没有骰式"
	};
	let t = jt(e).split(";").map((e) => e.trim()).filter(Boolean).map((e) => {
		let t = [...e.matchAll(g.Renderer.dice.RE_PROMPT)].map((e) => At(e[1] ?? "")), n = 0, r = e.replace(g.Renderer.dice.RE_PROMPT, () => String(t[n++]?.default ?? 0));
		return {
			formula: e,
			label: e.replace(/#\$prompt_number[^$]*\$#/g, "(𝑛)"),
			prompts: t,
			needs: Mt(r)
		};
	}), n = e.prompt, r = n?.options ? {
		title: n.entry ?? "",
		mode: n.mode === "psi" ? "psi" : "spell",
		levels: Object.keys(n.options).sort(g.SortUtil.ascSortLower).map((e) => ({
			key: e,
			add: n.options?.[e] || null
		}))
	} : null, i = e.subType === "damage" ? "damage" : e.subType === "d20" ? "d20" : null;
	return {
		ok: !0,
		name: e.name ?? null,
		display: j(g.Renderer.getEntryDiceDisplayText(e)),
		options: t,
		scaling: r,
		modifiers: i,
		success: Nt(e)
	};
}
async function Pt(e, t = {}) {
	await v();
	let n = await N(e);
	if (!n.ok) return n;
	let r = n.options[t.option ?? 0];
	if (!r) return {
		ok: !1,
		reason: "没有这种骰式"
	};
	let i = t.prompts ?? [], a = 0, o = r.formula.replace(g.Renderer.dice.RE_PROMPT, () => {
		let e = r.prompts[a], t = i[a++] ?? e?.default ?? 0;
		return String(t);
	}), s = null;
	if (n.scaling) {
		let e = n.scaling.levels.find((e) => e.key === t.level) ?? n.scaling.levels[0];
		s = e?.key ?? null, e?.add && (o += `+${e.add}`);
	}
	let c = {
		...JSON.parse(JSON.stringify(e)),
		toRoll: o
	}, l = g.Renderer.dice.getEventModifiedRollMeta({
		shiftKey: t.mod === "shift",
		ctrlKey: t.mod === "ctrl",
		metaKey: !1
	}, c), u = String(l.entry.toRoll), d = [
		[
			/\bpb\b/gi,
			t.pb,
			r.needs.pb
		],
		[
			/summonspelllevel/gi,
			t.spellLevel,
			r.needs.spellLevel
		],
		[
			/summonclasslevel/gi,
			t.classLevel,
			r.needs.classLevel
		]
	];
	for (let [e, t, n] of d) if (n) {
		if (t == null || !Number.isFinite(t)) return {
			ok: !1,
			reason: "还有要填的数"
		};
		u = u.replace(e, `(${t})`);
	}
	let f = A(u);
	return f ? {
		ok: !0,
		formula: String(f.toString()).replace(/\s+/g, " ").trim(),
		levelKey: s,
		success: n.success
	} : {
		ok: !1,
		reason: "作者骰子程序读不了这个骰式"
	};
}
async function Ft(e) {
	let t = await N(e);
	if (!t.ok || t.scaling) return null;
	let n = t.options[0];
	if (!n || n.prompts.length || n.needs.pb || n.needs.spellLevel || n.needs.classLevel) return null;
	let r = await Pt(e, { option: 0 });
	if (!r.ok) return null;
	let i = await M(r.formula);
	if (i.status !== "complete") return null;
	let a = r.success, o = a ? i.total >= a.atLeast ? a.successText ?? "成功" : a.failureText ?? "失败" : null;
	return {
		total: i.total,
		outcome: o
	};
}
// src/library/runtime/frame/table-roll-commands.ts
var It = (e) => e?.type === "row" ? e.row : e;
function Lt(e, t) {
	let n = e.rows ?? [];
	return n.map((e, r) => {
		let i = It(e);
		return Array.isArray(i) ? g.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === g.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function Rt(e, t) {
	await v();
	let n = g.Renderer.table.getAutoConvertedRollMode(e);
	return n ? {
		rollable: !0,
		mode: n,
		index: d(Lt(e, n), t)
	} : {
		rollable: !1,
		mode: n,
		index: null
	};
}
function zt(e) {
	let t = g.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = g.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? g.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function P(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => P(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => P(e, t)), t;
}
function Bt(e) {
	let t = [];
	for (let n of P(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = g.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
		typeof n?.toRoll == "string" && !/#\$prompt/.test(n.toRoll) && t.push({
			tag: `@${e[1]}`,
			text: e[2],
			formula: n.toRoll
		});
	} catch {}
	return t;
}
var Vt = (e) => e.replace(/<[^>]+>/g, "");
async function Ht(e, t = {}) {
	await v();
	let n = g.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = zt(e);
	if (!r) return { status: "not-rollable" };
	let i = g.Renderer.dice.RE_PROMPT.source, o = a(r).map((e) => ({
		formula: e,
		prompts: c(e, i)
	}));
	if (o.length > 1 && t.formulaIndex === void 0) return {
		status: "choose",
		options: o
	};
	let s = o[t.formulaIndex ?? 0];
	if (!s) return {
		status: "error",
		error: `没有第 ${t.formulaIndex} 种骰式`
	};
	let l = s.formula;
	if (s.prompts.length) {
		if (!t.promptValues) return {
			status: "needs-input",
			formula: l,
			prompts: s.prompts
		};
		try {
			l = f(l, t.promptValues, i);
		} catch (e) {
			return {
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			};
		}
	}
	let u = Lt(e, n), p = !!e.isNameGenerator, m = g.Renderer.table.getHeaderRowMetas(e), h = p ? (m?.at(-1)?.length ?? 1) - 1 : 1, _ = t.points ? [...t.points] : void 0, ee = async (e) => {
		let t = await M(e, _);
		return _ && t.status === "complete" && (_ = _.slice(t.used.length)), t;
	}, y = [];
	for (let t = 0; t < h; t++) {
		let n = await ee(l);
		if (n.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${n.missing.dice.max}`
		};
		if (n.status !== "complete") return {
			status: "error",
			error: n.status === "unsupported" ? n.reason : n.status === "error" ? n.error : "掷骰失败"
		};
		let r = d(u, n.total), i = r === null ? [] : It((e.rows ?? [])[r]).slice(1);
		y.push({
			label: p ? Vt(String(m.at(-1)[t + 1] ?? "")) : null,
			formula: l,
			total: n.total,
			used: n.used,
			detail: n.text,
			rowIndex: r,
			cells: p ? [i[t]].filter((e) => e !== void 0) : i
		});
	}
	let b = [];
	for (let e of y) for (let t of Bt(e.cells)) {
		let e = await ee(t.formula);
		if (e.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${e.missing.dice.max}`
		};
		e.status === "complete" && b.push({
			...t,
			total: e.total,
			used: e.used,
			detail: e.text
		});
	}
	return {
		status: "complete",
		mode: n,
		nameGenerator: p,
		rolls: y,
		inline: b
	};
}
// src/library/runtime/frame/ai-roll-commands.ts
async function Ut(e, t) {
	let n = {
		dice: [],
		tables: {}
	};
	for (let t of e) try {
		n.dice.push(await Ft(u(t)));
	} catch (e) {
		console.warn("[trpg-assistant] 给 AI 的骰子没掷成", e), n.dice.push(null);
	}
	for (let e of t) try {
		n.tables[e] = await Ht(u(e));
	} catch (t) {
		n.tables[e] = {
			status: "error",
			error: t instanceof Error ? t.message : String(t)
		};
	}
	return n;
}
// src/library/runtime/frame/image-commands.ts
var Wt = {
	monster: "monster",
	object: "object",
	vehicle: "vehicle"
};
async function Gt(e, t) {
	await v();
	let r = Wt[e];
	if (!r || !g.Renderer[r]?.getTokenUrl) return { state: "none" };
	let i;
	try {
		i = !!g.Renderer.generic.hasToken(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Kt(e)
		};
	}
	if (!i) return { state: "none" };
	let a;
	try {
		a = g.Renderer[r].getTokenUrl(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Kt(e)
		};
	}
	return a ? {
		state: "ok",
		path: /^https?:/.test(a) ? a : n(a)
	} : {
		state: "failed",
		reason: "作者声明了棋子图，但没有给出地址"
	};
}
var Kt = (e) => `作者程序没能算出棋子图地址（${e instanceof Error ? e.message : String(e)}）`.slice(0, 200);
async function qt(e, t) {
	let n = await Gt(e, t);
	if (n.state === "failed") throw Error(n.reason);
	return n.state === "ok" ? n.path : null;
}
async function Jt() {
	return await v(), Object.entries(Wt).filter(([, e]) => g.Renderer[e]?.getTokenUrl).map(([e]) => e);
}
// src/library/runtime/frame/map-commands.ts
var F = (e, t = 0) => Array.isArray(e) ? `[${e.length}]${e.length && t < 2 ? F(e[0], t + 1) : ""}` : e && typeof e == "object" ? `{${Object.keys(e).slice(0, 8).map((n) => t < 2 ? `${n}:${F(e[n], t + 1)}` : n).join(",")}}` : typeof e;
async function Yt(e, t, n, r) {
	let a = r ? i(r) : null;
	if (a && String(a.id).toLowerCase() === n.toLowerCase()) return a;
	let o = (e) => String(e?.id).toLowerCase() === n.toLowerCase(), s = ((await g.DataUtil.loadJSON(`data/${e}`))?.[t] ?? []).find(o);
	if (s) return s;
	let c = ((await g.BrewUtil2.pGetBrewProcessed())?.[t] ?? []).find(o);
	if (c) return c;
	throw Error(`作者书目 ${e} 和已装自制里都没有「${n}」`);
}
var Xt = null, Zt = () => Xt ??= import(
	/* @vite-ignore */
	new URL("js/maps-util.js", document.baseURI).href
).then((e) => e.MapsUtil);
async function Qt(e, t, n, r) {
	await v();
	let i = await Yt(e, t, n, r), a = s(r);
	if (!a) throw Error(`「${n}」的正文不是作者的章节数组（外形：${F(r)}）`);
	let o = (await Zt()).getImageData({
		prop: t,
		head: i,
		body: a
	}), c = o ? Object.values(o)[0] : null;
	return {
		head: {
			id: i.id,
			name: i.name,
			source: i.source,
			parentSource: i.parentSource ?? null,
			contents: i.contents ?? []
		},
		chapters: c?.chapters ?? []
	};
}
async function $t(e, t, n) {
	return await v(), structuredClone(await Yt(e, t, n));
}
async function en(e, t) {
	await v();
	let n = s(e);
	if (!n) throw Error("正文不是作者的章节数组");
	let r = g.Renderer.adventureBook.getEntryIdLookup(n, { isSilent: !0 }), i = {};
	for (let e of t) {
		let t = r[e];
		t && (i[e] = {
			chapter: t.chapter,
			name: t.name ?? null,
			depth: t.depth ?? null
		});
	}
	return i;
}
// src/library/runtime/frame/table-extract-commands.ts
async function tn() {
	let e = new URL("js/generate-tables-data/", location.href).href, [t, n] = await Promise.all([import(
		/* @vite-ignore */
		`${e}generate-tables-data-utils.js`
), import(
		/* @vite-ignore */
		`${e}generate-tables-data-models.js`
)]);
	return {
		UtilGenTables: t.UtilGenTables,
		RecursiveSearchStateGeneric: n.RecursiveSearchStateGeneric
	};
}
async function nn(e, t, n = null) {
	await v();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await tn(), a = t ?? await g.DataLoader.pCacheAndGetAllSite(e) ?? [], o = [], s = [];
	for (let t of a) {
		let a = b(e, t);
		if (a) try {
			let c = new i({ isRequireIncludes: !1 }), l = t.source ?? n, u = {
				metaType: e,
				name: t.name,
				source: l,
				className: t.className ?? t.name,
				classSource: t.classSource ?? t.source,
				subclassName: t.name,
				subclassShortName: t.shortName,
				subclassSource: t.source ?? t.classSource
			};
			for (let [e, n] of Object.entries(t)) if (Array.isArray(n) && !e.startsWith("_")) try {
				for (let e of n) r._doSearch({
					state: c,
					tmpMeta: u,
					section: t.name,
					entry: e
				});
			} catch (n) {
				s.push({
					name: `${t.name ?? a}.${e}`,
					error: n instanceof Error ? n.message : String(n)
				});
			}
			if (!c._tables.length) continue;
			let d = c._tables;
			c.getStacks().table.forEach((e, r) => o.push({
				parentHash: a,
				parentName: String(t.name ?? ""),
				parentSource: x(t) ?? n,
				table: e,
				path: d[r]?.path ?? [],
				sectionIndex: d[r]?.sectionIndex ?? null
			}));
		} catch (e) {
			s.push({
				name: String(t.name ?? a),
				error: e instanceof Error ? e.message : String(e)
			});
		}
	}
	return {
		tables: o,
		skipped: s
	};
}
// src/library/runtime/frame/entry-types-commands.ts
var I = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function rn(e, t, n) {
	let r = await (await fetch(new URL(`js/${e}`, location.href))).text(), i = [];
	for (let e of r.matchAll(/import\s*\{\s*(\w+)\s*\}\s*from\s*["']\.\/([\w/.-]+\.js)["']/g)) e[2].startsWith(`${t}/`) && n.test(e[1]) && i.push({
		cls: e[1],
		file: e[2]
	});
	return i;
}
var L = null;
function R() {
	return L ??= (async () => {
		await v();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: o }, { ConverterItem: s }, { RaceTraitTag: c }, { InstrumentBaseItemTag: l }] = await Promise.all([
			I("converter/converterutils-tags.js"),
			I("converter/converterutils-entries.js"),
			I("converter/converterutils-creature.js"),
			I("converter/converter-item.js"),
			I("converter/converterutils-race.js"),
			I("converter/converterutils-item.js")
		]), [u, d, f, p, m, h] = await Promise.all([
			g.DataUtil.spell.pLoadAll(),
			g.Renderer.item.pBuildList(),
			g.DataUtil.item.loadRawJSON(),
			g.DataUtil.legendaryGroup.pLoadAll(),
			g.DataUtil.class.loadJSON(),
			g.BrewUtil2.pGetBrewProcessed()
		]), _ = d.filter((e) => !e._isItemGroup);
		o.init(u), s.init(_, m), r.init(_), t.init({
			legendaryGroups: p,
			spells: u
		}), await n.pInit({ spells: u }), c.init({ itemsRaw: f }), a.init({ items: d }), i.init({ items: d }), await e.pInit({ conditionsBrew: h.condition }), l.init({ items: _ });
	})(), L.catch(() => {
		L = null;
	}), L;
}
var z = null;
function B() {
	return z ??= (async () => {
		await v();
		let e = await g.DataUtil.loadJSON(`${g.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await rn("converter.js", "converter", /.ConverterUi$/)) {
			let a = (await I(i))[r];
			typeof a == "function" && n.push(new a({
				ui: t,
				converterData: e
			}));
		}
		return n;
	})(), z.catch(() => {
		z = null;
	}), z;
}
var an = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function on() {
	return (await B()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!an(e, t))
	}));
}
async function sn(e, t, n) {
	let r = (await B()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), an(r, t)) : null;
}
async function cn(e, t, n, r) {
	let i = (await B()).find((t) => t.converterId === e);
	if (!i) throw Error(`作者没有这个转换器：${e}`);
	if (!i._modes.includes(t)) throw Error(`作者的 ${e} 转换器不支持这种格式：${t}（支持 ${i._modes.join("、")}）`);
	await R(), Object.assign(i._state, {
		mode: t,
		...r.styleHint ? { styleHint: r.styleHint } : {}
	}), "source" in i._state && (i._state.source = r.source), "page" in i._state && (i._state.page = r.page ?? 0);
	let a = [], o = [];
	return i.handleParse(n, (e) => a.push(e), (e) => o.push(String(e)), !1), {
		outputs: a,
		warnings: o
	};
}
var V = null;
function ln() {
	return V ??= (async () => {
		await v();
		let e = [];
		for (let { cls: t, file: n } of await rn("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
			let r = (await I(n))[t];
			if (typeof r != "function") continue;
			let i = new r()._prop;
			typeof i == "string" && e.push({
				prop: i,
				proto: r.prototype
			});
		}
		return e;
	})(), V.catch(() => {
		V = null;
	}), V;
}
async function un(e) {
	let t = (await ln()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function H() {
	return await v(), Object.values(g.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function dn() {
	await v();
	let e = g.UrlUtil, t = await H(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await ln()).map((e) => e.prop)), a = await on(), o = (e) => {
		let t = g.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? o(t);
		return {
			prop: t,
			name: String(g.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function fn(e) {
	await v();
	let t = g.UrlUtil, n = g.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
	for (let i of [e, ...r ? t.PAGE_TO_PROPS[r] : []]) {
		let t = n?.[i];
		if (typeof t?.loadRawJSON == "function") try {
			let n = await t.loadRawJSON();
			if (Array.isArray(n?.[e])) return n[e];
		} catch (e) {
			console.debug(`[trpg-assistant] 作者 ${i} 原文件没读到`, e);
		}
	}
	return null;
}
// src/library/runtime/frame/auto-field-commands.ts
var pn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), mn = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function hn(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await mn(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function gn(e) {
	let t = (await B()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await hn("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await hn(r)).get(n);
	if (!i) return [];
	let a = (await pn(i))[n], o = await hn(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
		if (c.has(e) || typeof a[e] != "function") return;
		c.add(e);
		let t = String(a[e]);
		for (let e of t.matchAll(/\b(Tag\w*|[A-Z]\w*(?:Tag|Tagger|Tags))\.(try\w+)\(|\bthis\.(_\w+)\(/g)) {
			if (e[3]) {
				await u(e[3]);
				continue;
			}
			let t = o.get(e[1]);
			if (!t || !/converterutils/.test(t)) continue;
			let n = (await pn(t))[e[1]], r = `${e[1]}.${e[2]}`;
			typeof n?.[e[2]] == "function" && !l.some((e) => e.label === r) && l.push({
				cls: n,
				method: e[2],
				label: r
			});
		}
	};
	for (let e of s) await u(e);
	return l;
}
var U = () => void 0, _n = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? p([...e].map(String).sort()) === p([...t].map(String).sort()) : p(e) === p(t);
};
async function vn(e, t, n, r) {
	await v();
	let i = await gn(e);
	if (!i.length) return {
		calls: [],
		fields: {}
	};
	await R();
	let a = {
		cbWarning: U,
		cbMan: U,
		styleHint: r,
		isTagInflicted: !0
	}, o = {};
	for (let e of t) for (let t of n) {
		if (e[t] === void 0) continue;
		let n = structuredClone(e);
		delete n[t];
		for (let e of i) try {
			e.cls[e.method](n, a);
		} catch (t) {
			console.debug(`[trpg-assistant] 打标签 ${e.label} 没跑通`, t);
		}
		let r = o[t] ??= {
			tried: 0,
			back: 0
		};
		r.tried++, n[t] !== void 0 && _n(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function yn(e, t, n, r) {
	await v();
	let i = await gn(e);
	if (!i.length || !n.length) return {};
	await R();
	let a = structuredClone(t);
	for (let e of n) delete a[e];
	let o = {
		cbWarning: U,
		cbMan: U,
		styleHint: r,
		isTagInflicted: !0
	};
	for (let e of i) try {
		e.cls[e.method](a, o);
	} catch (t) {
		console.debug(`[trpg-assistant] 打标签 ${e.label} 没跑通`, t);
	}
	return Object.fromEntries(n.map((e) => [e, a[e] ?? null]));
}
// src/library/runtime/frame/pack-commands.ts
var bn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), W = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase();
async function G(e) {
	await v();
	let t = (await g.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return g.MiscUtil.copyFast(t);
}
async function xn(e, t, n) {
	let r = ((await G(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && b(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? g.CryptUtil.uid()
		},
		hash: b(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function Sn(e, t, n, r = {}) {
	let i = await G(e), a = i.body[t] ??= [], o = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	o < 0 && r.replaceHash && (o = a.findIndex((e) => !e?.uniqueId && b(t, e) === r.replaceHash)), o < 0 && r.replaceId && (o = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let s = o >= 0 ? g.MiscUtil.copyFast(a[o]) : null, c = {
		...n,
		uniqueId: n.uniqueId ?? g.CryptUtil.uid()
	};
	return o >= 0 ? a[o] = c : a.push(c), await g.BrewUtil2.pUpdateBrew(i), {
		uniqueId: c.uniqueId,
		hash: b(t, c),
		previousHash: s ? b(t, s) : null,
		previous: s ? {
			name: String(s.name ?? ""),
			source: String(s.source ?? "")
		} : null,
		previousEntity: s
	};
}
async function Cn(e, t, n, r = {}) {
	let i = await G(e), a = i.body?.[t] ?? [], o = new Set(n), s = new Set(r.hashes ?? []), c = new Set((r.ids ?? []).map((e) => e.toLowerCase())), l = (e) => o.has(e?.uniqueId) || s.size > 0 && s.has(b(t, e) ?? "") || c.size > 0 && c.has(String(e?.id ?? "").toLowerCase()), u = a.filter(l).map((e) => ({
		...g.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? g.CryptUtil.uid()
	}));
	return u.length ? (i.body[t] = a.filter((e) => !l(e)), await g.BrewUtil2.pUpdateBrew(i), u) : [];
}
async function wn(e, t, n, r) {
	let i = await G(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && W(t.name, n.name) && W(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await g.BrewUtil2.pUpdateBrew(i), a;
}
async function Tn(e, t, n) {
	let r = await G(e), i = (r.body?._meta?.sources ?? []).find((e) => W(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await g.BrewUtil2.pUpdateBrew(r);
}
async function En(e, t) {
	let { PropOrder: n } = await bn("utils-proporder.js"), r = await G(e), i = { _meta: {
		...g.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(g.DataUtil.cleanJson(g.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${g.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function Dn(e, t, n, r) {
	let i = await G(e), a = g.DataLoader.getPropPage(t), o = g.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], s, c = t;
	for (let e of /* @__PURE__ */ new Set([t, ...o])) {
		let r = (i.body?.[e] ?? []).filter((e) => b(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			s = r[0], c = e;
			break;
		}
	}
	if (s ||= r, !s || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let l = g.MiscUtil.copyFast(i.body._meta), u = s._copy?.source;
	u && l.sources.some((e) => W(e.json, u)) && r && !r._copy && (s = r, c = t);
	let d = {
		_meta: l,
		[c]: [g.DataUtil.cleanJson(g.MiscUtil.copyFast(s))]
	}, f = (await H()).find((e) => e.head === c), p = f && s.id ? i.body[f.body]?.find((e) => W(e?.id, String(s.id))) : void 0;
	return f && p && (d[f.body] = [g.DataUtil.cleanJson(g.MiscUtil.copyFast(p))]), d;
}
async function On() {
	await v();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([bn("utils-dataloader/utils-dataloader-const.js"), bn("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(g.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let i = [...r.constructor.PROPS ?? []];
		if (!i.length) continue;
		let a = t.getCleanPage({ page: i[0] });
		try {
			await E(i[0]), await r.pGetSiteData({
				pageClean: a,
				sourceClean: e.SOURCE_SITE_ALL
			});
		} catch (e) {
			n.push({
				props: i,
				error: e instanceof Error ? e.message : String(e)
			});
		}
	}
	return {
		paths: [...g.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function kn(e, t) {
	let n = await G(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await g.BrewUtil2.pUpdateBrew(n);
}
async function An(e) {
	await v();
	let t = new Set(Object.keys(g.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function jn(e) {
	await v();
	let t = g.MiscUtil.copyFast(await g.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => W(t?.json, e));
	if (!n) throw Error(`可编辑自制里没有来源 ${e}`);
	let r = Math.round(Date.now() / 1e3), i = { _meta: {
		sources: [n],
		dateAdded: r,
		dateLastModified: r
	} }, a = {}, o = /* @__PURE__ */ new Set(), s = [];
	for (let [n, r] of Object.entries(t.body)) {
		if (n.startsWith("_") || !Array.isArray(r)) continue;
		let c = r.filter((t) => W(t?.source, e));
		if (c.length) {
			i[n] = c, t.body[n] = r.filter((t) => !W(t?.source, e));
			for (let t of c) {
				t.uniqueId && s.push(t.uniqueId);
				let r = t?._copy?.source;
				typeof r == "string" && (W(r, e) ? o.add(n) : (a[n] ??= /* @__PURE__ */ new Set()).add(r));
			}
		}
	}
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), o.size && (i._meta.internalCopies = [...o]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await g.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: s
	};
}
async function Mn(e, t) {
	let n = await G(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), o = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let s = t.filter((e) => !r.has(JSON.stringify(e)));
		o += t.length - s.length, n.body[e] = s, s.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await g.BrewUtil2.pUpdateBrew(n), {
		removed: o,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var Nn = (e) => e.charAt(0).toUpperCase() + e.slice(1), K = (e) => String(e ?? "").toLowerCase(), Pn = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function Fn(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var In = (e, t, n) => {
	let r = Fn(e, t);
	return !!r && K(e[r.name]) === K(Pn(n, r.name)) && K(e[r.source]) === K(n.source);
};
async function Ln(e, t, n, r) {
	let i = await G(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => In(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: b(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function Rn(e) {
	let t = `packUid${Nn(e)}`, n = Object.values(g.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function zn(e, t, n, r) {
	await v();
	let i = Rn(t), a = r ?? n;
	if (!i || !a) return null;
	let o = await G(e), s = `${t}s`, c = Object.keys(o.body ?? {}).filter((e) => Fn(a, e)).map((e) => ({
		q: e,
		ent: (o.body[e] ?? []).find((t) => In(a, e, t))
	})).filter((e) => e.ent), l = c.find((e) => !c.some((t) => t !== e && Fn(t.ent, e.q)));
	if (l) {
		let e = l.q, a = l.ent, c = (e) => K(typeof e == "string" ? e : e?.[t]), u = n ? K(i(n)) : null, d = (a[s] ?? []).filter((e) => c(e) !== u);
		return r && !d.some((e) => c(e) === K(i(r))) && d.push(i(r)), a[s] = d, await g.BrewUtil2.pUpdateBrew(o), {
			parentProp: e,
			field: s
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var q = (e) => String(e ?? "").toLowerCase();
async function Bn(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await v();
	let i = new Set(t.map(q)), a = g.MiscUtil.copyFast(e), o = 0, s = /* @__PURE__ */ new Map(), c = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], l = a?._copy?.source;
		if (!(typeof l != "string" || i.has(q(l)) || n && !g.SourceUtil.isSiteSource(l))) try {
			let n = await g.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [l] } }, g.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = g.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), o++;
			let i = s.get(e) ?? /* @__PURE__ */ new Set();
			i.add(q(l)), s.set(e, i);
		} catch (t) {
			c.push({
				prop: e,
				name: String(a?.name ?? ""),
				reason: t instanceof Error ? t.message : String(t)
			});
		}
	}
	let l = a._meta?.dependencies;
	if (l) {
		let e = new Set([...r, ...Object.values(a._meta?.includes ?? {}).flat()].map(q));
		for (let [t, r] of Object.entries(l)) {
			let i = r.filter((r) => n && (!s.get(t)?.has(q(r)) || e.has(q(r))) || (a[t] ?? []).some((e) => q(e?._copy?.source) === q(r)));
			i.length ? l[t] = i : delete l[t];
		}
		Object.keys(l).length || delete a._meta.dependencies;
	}
	return {
		json: a,
		flattened: o,
		failed: c
	};
}
async function Vn(e) {
	let t = await G(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await Bn(t.body, n);
	return r.flattened && (t.body = r.json, await g.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function Hn(e, t) {
	await v();
	let n = t?._copy?.source;
	if (typeof n != "string") return g.DataUtil.cleanJson(g.MiscUtil.copyFast(t));
	let r = await g.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, g.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return g.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var J = /[㐀-鿿]/, Y = null;
function Un() {
	if (Y) return Y;
	Y = [];
	for (let [e, t] of Object.entries(g.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || Y.push({
			name: e,
			map: t
		});
	}
	let e = g.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && Y.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), Y;
}
function Wn() {
	return Object.entries(g.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function Gn(e) {
	let t = Wn().flatMap(({ name: t, fn: n }) => {
		try {
			let r = e.map((e) => [e, n(e)]);
			if (!r.every(([, e]) => typeof e == "string" && e && e !== void 0)) return [];
			let i = r.map(([, e]) => String(e));
			return i.some((t, n) => t !== e[n] && J.test(t)) ? [{
				name: t,
				labels: i
			}] : [];
		} catch {
			return [];
		}
	});
	t.sort((e, t) => t.labels.filter((e) => J.test(e)).length - e.labels.filter((e) => J.test(e)).length || e.name.localeCompare(t.name));
	let n = t[0];
	return n ? Object.fromEntries(e.map((e, t) => [e, n.labels[t]])) : null;
}
async function Kn(e, t) {
	if (await v(), t === "category") {
		let t = new Map(Object.entries(g.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, g.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? g.Parser.pageCategoryToFull(Number(n)) : g.Parser.getPropDisplayName(e))];
		})));
	}
	let n = Un();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return Gn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => J.test(e))) - Number(Object.values(e.map).some((e) => J.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function qn(e) {
	return await v(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, g);
		return typeof t == "string" ? t : null;
	});
}
async function Jn(e) {
	return await v(), e.map((e) => {
		let t = Array.isArray(e) ? g.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function Yn(e) {
	await v();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await qn([e.path]))[0] ?? null,
		requirement: async (e) => (await Jn([e.raw]))[0] ?? null,
		render: async (e) => await be(e.text) || null,
		proficiency: async (e) => g.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Kn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var Xn = () => new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "en";
function Zn(e) {
	let t = g.Renderer.tag, n = t?.TAG_LOOKUP?.[e.replace(/^@/, "")];
	return n ? n instanceof t._TagDiceFlavorScaling ? "scale" : n instanceof t._TagDiceFlavor || n instanceof t.TagCoinflip ? "dice" : null : null;
}
var X = "__trpgNoRollMarks", Qn = 0, $n = null;
function er() {
	let e = g.RendererMarkdown.prototype, t = Xn(), n = e._renderString_renderTag, i = e._renderTable;
	e._renderString_renderTag = function(e, r, i, a, s) {
		if (n.call(this, e, r, i, a, s), this[X]) return;
		let c = Zn(a);
		if (c) try {
			let n = c === "scale" ? g.Renderer.parseScaleDice(a, s) : g.Renderer.utils.getTagEntry(a, s);
			n && n.rollable !== !1 && (e[0] += o(t, n));
		} catch (e) {
			console.debug("[trpg-assistant] 给 AI 的骰子记号没打上", a, s, e);
		}
	}, e._renderTable = function(e, n, a, o) {
		let s;
		try {
			s = !this[X] && !!g.Renderer.table.getAutoConvertedRollMode(e);
		} catch {
			s = !1;
		}
		s && (n[0] += `\n${r(t, e)}\n`), i.call(this, e, n, a, o), s && (n[0] += `\n${l}\n`);
	}, $n = () => {
		e._renderString_renderTag = n, e._renderTable = i;
	};
}
async function tr(e) {
	Qn++ === 0 && er();
	try {
		return await e();
	} finally {
		--Qn === 0 && ($n?.(), $n = null);
	}
}
var nr = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function rr(e) {
	await v();
	let t = g.RendererMarkdown.get();
	t[X] = !0, t._renderString = (e, t) => {
		t[0] += e;
	};
	try {
		return String(t.render({ entries: g.MiscUtil.copyFast(e) }) ?? "").trim();
	} finally {
		delete t._renderString;
	}
}
async function ir(e) {
	return await v(), tr(async () => String(g.RendererMarkdown.get().render({ entries: g.MiscUtil.copyFast(e) }) ?? "").trim());
}
var ar = (e) => !!e && typeof e == "object" && !Array.isArray(e) && typeof e.name == "string" && !!e.name, or = (e) => {
	if (ar(e)) return String(e.name);
	let t = e && typeof e == "object" && Array.isArray(e.entries) ? e.entries.find(ar) : null;
	return t ? String(t.name) : null;
};
async function sr(e, t) {
	return await v(), tr(() => cr(e, t));
}
async function cr(e, t) {
	await E(e);
	let n = g.MiscUtil.copyFast(t), r = g.RendererMarkdown.exporting;
	if (!g.RendererMarkdown.hover.getFnRenderCompact(e)) {
		console.debug(`[trpg-assistant] 作者没有「${e}」的 Markdown 整条渲染，用通用正文`);
		let t = String(g.RendererMarkdown.get().render({ entries: n.entries ?? [] }) ?? "").trim(), r = [n.name ? `## ${n.name}` : "", t].filter(Boolean).join("\n\n");
		return {
			whole: r,
			body: r,
			pieces: null,
			fluff: null
		};
	}
	let i = g.RendererMarkdown.generic, a = i.getCompactRenderedString, o = null;
	i.getCompactRenderedString = function(e, t = {}) {
		return !o && e && e.name === n.name && Array.isArray(e.entries) && (o = e.entries.map((e) => ({
			name: or(e),
			level: e && typeof e == "object" && typeof e.level == "number" ? e.level : null,
			text: g.RendererMarkdown.utils.getNormalizedNewlines(i.getRenderedSubEntry(e, t)).trim()
		}))), a.call(this, e, t);
	};
	let s = "", c;
	try {
		c = String(await r.pGetMarkdownDoc({
			ents: [n],
			prop: e,
			isIncludeFluff: !0,
			pageBreakMode: r.PAGE_BREAK_MODE__NONE,
			pFnGetFluff: async (t) => {
				let n = await g.Renderer.utils.pGetProxyFluff({
					entity: t,
					prop: e
				});
				return s = (n?.entries || []).map((e) => g.RendererMarkdown.get().render(e)).join("\n\n"), n;
			}
		}) ?? "").trim();
	} finally {
		i.getCompactRenderedString = a;
	}
	let l = s ? String(g.RendererMarkdown.get().render(`## ${n.name}\n\n${s}`) ?? "").trim() : "", u = !!l && c.endsWith(l);
	return l && !u && console.warn(`[trpg-assistant] 「${n.name}」的描述没在整条文字末尾找到，描述不单独成块`), {
		whole: c,
		body: u ? c.slice(0, c.length - l.length).trim() : c,
		pieces: o,
		fluff: u ? l : null
	};
}
async function lr(e) {
	await v();
	let t = g.MarkdownConverter.getEntries(e), { DiceConvert: n } = await nr("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var Z = (e) => Array.isArray(e) ? e.map(Z) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, Z(e[t])])) : e, ur = (e, t) => JSON.stringify(Z(e)) === JSON.stringify(Z(t));
function dr(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function fr(e) {
	let t = await rr([e]);
	try {
		let n = g.MarkdownConverter.getEntries(t);
		return n.length === 1 && ur(dr(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function pr(e, t) {
	let n = await lr(e);
	return n.length === 1 && t !== void 0 ? [dr(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Q = null, mr = !1, hr = /cache|get/i;
function gr() {
	if (mr) return;
	mr = !0;
	let e = g.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!hr.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Q && typeof e[0] == "string" && Q.add(e[0]), n.apply(this, e);
		});
	}
}
function _r(e) {
	let t = g.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[g.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function vr() {
	await v(), gr(), Q = /* @__PURE__ */ new Set();
}
async function yr() {
	let e = Q ?? /* @__PURE__ */ new Set();
	return Q = null, [...new Set([...e].flatMap(_r))].sort();
}
function br(e) {
	let t = -2128831035, n = -1756908916;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 2246822519);
	}
	return `${(t >>> 0).toString(16)}${(n >>> 0).toString(16)}:${e.length}`;
}
async function xr() {
	await v();
	let e = await g.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, r] of Object.entries(e)) Array.isArray(r) && r.length && (t[n] = br(JSON.stringify(r)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function Sr() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of g.DataLoader._DATA_TYPE_LOADER_LIST) {
		if (e.has(n)) continue;
		e.add(n);
		let r = [...n.constructor.PROPS], i = n.constructor.PAGE ?? null;
		r.some((e) => e === "bookData" || e === "adventureData") ? t.push({
			props: r,
			page: i,
			kind: "corpus",
			index: n._filename
		}) : t.push({
			props: r,
			page: i,
			kind: "site"
		});
	}
	return t;
}
async function Cr(e) {
	await v();
	let t = await g.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => b(e, t)),
		sources: t.map((e) => x(e))
	};
}
async function wr(e, t, n) {
	return await v(), ((await g.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: g.SourceUtil.getEntitySource(e),
		hash: g.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function Tr(e, t, n) {
	return await v(), g.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function Er(e) {
	await v();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = h(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = g.Omnidexer.decompressIndex(await g.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = g.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function Dr(e, t) {
	await v();
	let n = g.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await g.ExcludeUtil.pSetList(r), await g.ExcludeUtil._pSave(), g.ExcludeUtil.getList();
}
async function Or(e, t, n) {
	return await v(), g.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function kr(e, t) {
	return await v(), t.map((t) => b(e, t));
}
async function Ar() {
	return [...g.__trpgFrameErrors];
}
async function jr() {
	let e = g.__trpgStorageFlush;
	return e ? e() : [];
}
var Mr = {
	frameErrors: Ar,
	init: v,
	loaders: Sr,
	parseProp: Cr,
	corpusList: wr,
	parseCorpus: Tr,
	searchIndexHashes: Er,
	setSourceExcluded: Dr,
	isExcluded: Or,
	excludedFlags: Me,
	detail: Ne,
	search: Pe,
	searchIndexDump: Le,
	searchIndexLoad: Re,
	searchSettings: Ie,
	englishLocators: et,
	englishMatch: tt,
	variantTemplateNames: nt,
	versionOrder: rt,
	brewCatalog: ze,
	brewInstalled: Be,
	brewStorage: Ve,
	brewAddUrl: He,
	brewAddSources: Ge,
	brewAddFiles: Ke,
	brewDelete: qe,
	brewPull: Je,
	brewCheckUpdates: Xe,
	brewCorpusList: Ye,
	brewPackRows: $e,
	parseBrewProp: Ze,
	rawHashes: kr,
	storageFlush: jr,
	editionOf: at,
	sourceNames: ot,
	corpusFile: dt,
	brewDocIndex: ct,
	brewItemsByHash: ut,
	brewRaw: lt,
	brewExport: ft,
	fluffOf: pt,
	fluffOfMany: mt,
	excludeList: ht,
	editableDoc: k,
	editableEnsureSource: gt,
	editablePut: _t,
	editableRemove: St,
	editableRetargetCopies: xt,
	editableAddDependencies: Ct,
	cleanEntity: bt,
	editableExport: yt,
	sourceTaken: vt,
	converters: on,
	converterSample: sn,
	convertText: cn,
	entryTemplate: un,
	entryTypes: dn,
	corpusPairs: H,
	rawProp: fn,
	autoFieldProbe: vn,
	autoTag: yn,
	packChildren: Ln,
	linkParent: zn,
	packEntity: xn,
	packPut: Sn,
	packRemove: Cn,
	packRetargetCopies: wn,
	packRenameSource: Tn,
	packExport: En,
	packExportEntry: Dn,
	authorDataFiles: On,
	packAddDependencies: kn,
	officialSourcesOf: An,
	editableTake: jn,
	packFixOldCopy: Mn,
	flattenCopies: Bn,
	packFlattenCopies: Vn,
	mergeOne: Hn,
	valueLabels: Kn,
	authorAt: qn,
	authorTexts: Yn,
	prerequisiteText: Jn,
	blockMarkdown: fr,
	markdownBlocks: pr,
	aiMarkdown: sr,
	aiEntries: ir,
	tokenInfo: Gt,
	tokenProps: Jt,
	diceTag: Dt,
	diceStats: Ot,
	diceRead: kt,
	diceRoll: M,
	dicePlan: N,
	diceResolve: Pt,
	aiRolls: Ut,
	tableRow: Rt,
	tableRoll: Ht,
	tagMeta: re,
	tagRefs: ie,
	checkOptions: ae,
	refTag: oe,
	brewDependencyPreview: We,
	brewMergeCheck: Ue,
	sortColumns: De,
	sortRanks: ke,
	listCells: Ae,
	authorFields: de,
	displayName: ye,
	renderText: be,
	renderContent: ce,
	renderEntity: _e,
	statblockMeta: xe,
	tokenPath: qt,
	corpusMaps: Qt,
	corpusAreas: en,
	corpusHead: $t,
	extractTables: nn,
	directory: Et,
	sourceFiles: Tt,
	traceStart: vr,
	traceTake: yr,
	brewPropPrints: xr
}, Nr = [
	"DataLoader",
	"DataUtil",
	"BrewUtil2",
	"PrereleaseUtil",
	"ExcludeUtil",
	"StorageUtil",
	"Renderer",
	"Omnidexer",
	"UrlUtil",
	"Hist",
	"Parser",
	"SourceUtil"
], $ = globalThis, Pr = new URLSearchParams(location.search).get("frame") ?? "";
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: m,
		type: "result",
		frame: Pr,
		id: t.id,
		...e
	}, location.origin), r = Mr[t.fn];
	r ? r(...t.args).then((e) => n({
		ok: !0,
		value: e
	}), (e) => n({
		ok: !1,
		error: e instanceof Error ? e.stack ?? e.message : String(e)
	})) : n({
		ok: !1,
		error: `小窗没有这个指令：${t.fn}`
	});
});
var Fr = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", Ir = {
	channel: m,
	type: "ready",
	frame: Pr,
	codeSet: Fr,
	authorVersion: typeof $.VERSION_NUMBER == "string" ? $.VERSION_NUMBER : null,
	present: Object.fromEntries(Nr.map((e) => [e, $[e] !== void 0])),
	errors: [...$.__trpgFrameErrors ?? []]
};
parent.postMessage(Ir, location.origin);
