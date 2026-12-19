import { C as e, N as t, d as n, i as r, n as i, p as a, s as o, t as s, u as c } from "./corpus-shape-DNAuDIJx.js";
import { s as l, t as u } from "./protocol-C5I08McI.js";
// src/core/yield-budget.ts
function d(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var f = globalThis, p = null;
function m() {
	let e = f.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = f.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = f.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function h() {
	return p ??= (async () => {
		f.Renderer.get().setBaseUrl(""), m(), await f.PrereleaseUtil.pInit(), await f.BrewUtil2.pInit(), await f.ExcludeUtil.pInitialise();
	})(), p;
}
function g(e, t) {
	return e ? e[t] ?? e[f.DataLoader.getPropPage(t)] ?? null : null;
}
function _(e, t) {
	let n = g(f.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function v(e, t) {
	let n = f.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = f.DataLoader.getPropPage(e);
	return !n || !t?.ENG_name || !n[r] ? null : n[r](t);
}
function y(e) {
	return f.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function b(e) {
	let t = f.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function ee(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: o, ixNamedSection: s } = f.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: b(n),
		part: {
			chapter: a ?? null,
			section: o ?? null,
			ixNamedSection: s ?? null
		}
	};
}
async function te(e, t) {
	await h();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return ee(n, t);
	let r;
	try {
		r = f.Renderer.utils.getTagMeta(n, t);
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
		props: b(i)
	};
}
async function ne(e) {
	await h();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await te(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of f.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = f.Renderer.splitFirstSpace(i.slice(1, -1));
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
async function re() {
	await h();
	let e = f.Parser.ABIL_ABVS;
	return {
		skills: Object.keys(f.Parser.SKILL_TO_ATB_ABV),
		abilities: e.map((e) => ({
			abv: e,
			name: String(f.Parser.attAbvToFull(e))
		}))
	};
}
async function ie(e, t, n, r) {
	if (await h(), e === "book" || e === "adventure") return `{@${e} ${t}|${r ?? n ?? ""}}`;
	let i = f.Parser.getPropTag(e);
	if (!i) return null;
	try {
		f.Renderer.tag.getTagInfo(`@${i}`, { isRequired: !0 });
	} catch {
		return null;
	}
	return `{@${i} ${t}${n ? `|${n}` : ""}}`;
}
// src/library/runtime/frame/author-markup.ts
function ae(e, t) {
	let n = e.href;
	if (n.type === "external") return n.url ? {
		kind: "external",
		url: n.url
	} : null;
	if (n.type !== "internal" || !n.path) return null;
	if (n.hash === f.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(f.HASH_PART_SEP), o = n ?? "";
		try {
			o = decodeURIComponent(o);
		} catch {
			return null;
		}
		return {
			kind: "library",
			meta: ee(r === "book.html" ? "@book" : "@adventure", [
				"",
				e,
				t,
				o,
				a
			].join("|"))
		};
	}
	let a = b(r);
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
			hash: o ? i : f.UrlUtil.encodeForHash(i)
		}
	};
}
function oe(e, { tables: n = !0 } = {}) {
	let r = f.Renderer.get(), i = t(), a = [], o = [], s = [], c = r._renderTable;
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
					let n = ae(t, r._renderLink_getHref(t));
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
async function se(e, { tables: t = !0 } = {}) {
	await h();
	let { value: n, marker: r, links: i, tables: a, dice: o } = oe(() => String(f.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {},
		...o.length ? { dice: o } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var x = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), ce = (e) => Array.isArray(e) ? e.map(x).filter(Boolean).join("、") : x(e), le = {
	spell: (e) => [["成分", e.components ? f.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? f.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => f.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? f.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? f.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? f.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? f.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? f.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function ue(e, t) {
	await h();
	let n = le[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a, dice: o } = oe(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? ce(n) : x(n), s = typeof n == "string" && n.includes(i) ? {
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
		i = Array.from({ length: 20 }, (e, t) => `+${f.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var de = {
	"bestiary.html": () => Promise.all([f.DataUtil.monster.pPreloadLegendaryGroupsSite(), f.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => f.Renderer.item.pPopulatePropertyAndTypeReference()
}, S = /* @__PURE__ */ new Map();
async function fe(e) {
	let t = de[e];
	if (!t) return;
	let n = S.get(e);
	n || (n = t().catch((t) => {
		throw S.delete(e), t;
	}), S.set(e, n)), await n;
}
async function C(e) {
	await h(), await fe(f.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function pe(e) {
	let t = f.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (f.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return f.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var me = () => f.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function he(e, t) {
	let { value: n, marker: r, links: i, tables: a, dice: o } = oe(() => String(e(t) ?? ""));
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
async function ge(e, t) {
	await h(), await C(e);
	let n = pe(e);
	if (n) try {
		return he(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return he(me(), t);
}
// src/library/runtime/frame/entry-commands.ts
var _e = { itemProperty: (e) => f.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function ve(e, t) {
	await h();
	let n = _e[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function ye(e) {
	await h();
	let t = f.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function be(e) {
	await h();
	let t = f.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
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
var xe = (e) => ["js/filter-common.js", `js/filter-${e}.js`], Se = /* @__PURE__ */ new Set();
async function Ce(e) {
	Se.has(e) || (Se.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function w(e) {
	await h();
	let t = String(f.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of xe(t)) await Ce(e);
	let n = Object.keys(f).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof f[n] == "function" ? {
		Cls: f[n],
		page: t
	} : null;
}
function we(e, t) {
	let n = f.UrlUtil.getCurrentPage;
	f.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		f.UrlUtil.getCurrentPage = n;
	}
}
async function Te(e) {
	let t = await w(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function Ee(e, t) {
	await C(t);
	let n = [...await f.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await f.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return we(e.page, () => {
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
async function De(e, t, n) {
	let r = await w(e);
	if (!r || !(await Te(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: o } = await Ee(r, e);
	return we(r.page, () => {
		let r = {
			_filteredItems: o,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: f.List
		}, s = f.List.prototype.getSortedItems.call(r, { items: [...o] }), c = new Map(o.map((e, t) => [e, t])), l = {};
		return s.forEach((t, n) => {
			let r = _(e, a[c.get(t)]);
			r && !(r in l) && (l[r] = n);
		}), l;
	});
}
async function Oe(e) {
	let t = await w(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await Ee(t, e), a = {};
	return i.forEach((t, i) => {
		let o = _(e, r[i]);
		if (!o || o in a) return;
		let s = [...t.ele?.firstElementChild?.children ?? []].map((e) => String(e.textContent ?? "").replace(/\s+/g, " ").trim());
		a[o] = n.map((e, t) => s[s.length - n.length + t] ?? "");
	}), {
		columns: n,
		cells: a
	};
}
// src/library/runtime/frame/read-commands.ts
function ke(e, t, n) {
	let r = y(t);
	return r ? f.DataLoader.getPropPage(e) === f.UrlUtil.PG_ITEMS && f.Renderer.item.isExcluded(t, { hash: n }) ? !0 : f.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function Ae(e, t = "site") {
	if (await h(), !f.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await C(e);
	let n = await (t === "brew" ? f.DataLoader.pCacheAndGetAllBrew(e) : f.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], a = d();
	for (let t of n) {
		let n = a();
		n && await n;
		let o = _(e, t);
		r.push(o), i.push(ke(e, t, o));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function je(e, t, n) {
	await h(), await C(e);
	let r = n ? await f.DataLoader.pCacheAndGet(e, n, t) : await f.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await f.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: y(r),
		excluded: ke(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: v(e, r)
	};
}
async function Me(e, t = null) {
	await h();
	let n = t === null ? null : await Ne(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await f.OmnisearchBacking.pGetResults(f.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: f.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function Ne() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function Pe(e = {}) {
	await h();
	let t = await Ne();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function Fe() {
	await h();
	let e = f.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function Ie(e) {
	await h(), f.SearchUtil._initSearchIndex_getFnFold();
	let t = f.OmnisearchBacking;
	return t._searchIndex = f.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function T(e) {
	await h();
	let t = f.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var E = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function Le() {
	return T(() => f.BrewUtil2.pGetCombinedIndexes());
}
async function Re() {
	return await h(), (await f.BrewUtil2.pGetBrew()).map(E);
}
async function ze() {
	await h();
	let e = [];
	for (let [t, n] of [["brew", f.BrewUtil2], ["prerelease", f.PrereleaseUtil]]) {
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
async function Be(e) {
	let t = await T(() => f.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function Ve() {
	await h();
	let e = f.BrewUtil2, t = await e._LOCK.pLock();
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
async function He(e) {
	return await h(), T(async () => {
		let t = f.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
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
async function Ue(e) {
	let t = await T(async () => {
		let t = [], n = [], r = new Set((await f.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await f.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await f.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await f.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await f.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
			notFound: [...t, ...n]
		};
	});
	return {
		errors: t.errors,
		value: {
			added: t.value.added.map(E),
			notFound: t.value.notFound
		}
	};
}
async function We(e) {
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
	let r = await T(async () => {
		let [e, t] = n.segregate((e) => f.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await f.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await f.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(E),
			notJson: t
		}
	};
}
async function Ge(e) {
	return T(async () => {
		let t = new Set(e), n = (await f.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await f.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function Ke(e = null) {
	let t = await T(async () => {
		let t = e ? (await f.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return f.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function qe(e, t) {
	return await h(), ((await f.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: f.SourceUtil.getEntitySource(e),
		hash: f.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function Je(e = null) {
	return T(async () => {
		let t = f.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await f.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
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
async function Ye(e) {
	await h(), await C(e);
	let t = await f.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => _(e, t)),
		sources: t.map((e) => y(e))
	};
}
function Xe(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = _("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: y(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = _("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function Ze(e) {
	await h();
	let t = {};
	for (let n of new Set(f.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (f.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === f.UrlUtil.PG_ITEMS || r === f.UrlUtil.PG_RACES ? f.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let o = new Set(e[n] ?? []);
			if (i && r === f.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => f.UrlUtil.URL_TO_HASH_BUILDER[e] === f.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) o.add(n);
			await C(n);
			let s = (await f.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = _(n, t);
				return !r || !Xe(n, t, r, o, e) ? [] : [{
					hash: r,
					item: t,
					source: y(t),
					excluded: ke(n, t, r)
				}];
			});
			s.length && (t[n] = s);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function Qe(e) {
	await h();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new f.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: f.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of f.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await f.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await f.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of f.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await f.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function $e(e) {
	await h();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = f.DataUtil.loadRawJSON(e), t.set(e, n)), n;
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
		let i = t.locator, a = i ? f.Omnidexer.getProperty(e, i.prop) : null, o = (e) => e?.name === i.name && (i.source == null || e.source === i.source), s = a?.filter((e) => e.source === i.source && e.page === i.page) || [], c = null, l = a?.filter(o) ?? [], u = l.length > 1 && a?.length === i.count && l.includes(a[i.ix]) ? a[i.ix] : l[0];
		u ? c = "name" : (u = Object.values(e).filter(Array.isArray).flat().find(o)) ? c = "name-any-array" : (u = a?.length === i.count ? a[i.ix] : null) ? c = "position" : (u = s[i.ixSourcePage]) && (c = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: u ? _(i.prop, u) : null,
			enSource: u ? y(u) : null,
			via: c
		});
	}
	return r;
}
async function et() {
	return await h(), ((await f.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function tt(e) {
	await h();
	let t = {};
	for (let n of e) {
		let e = await f.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = _(n, r);
			if (!e) continue;
			let i = f.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => _(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var nt = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function rt(t) {
	await h();
	let n = {}, r = await f.BrewUtil2.pGetBrew();
	for (let i of t) n[i] = f.BrewUtil2.hasSourceJson(i) && e(r, i) ? {
		classic: null,
		basis: "brew-meta"
	} : f.BrewUtil2.hasSourceJson(i) || f.PrereleaseUtil.hasSourceJson(i) ? {
		classic: !!f.SourceUtil.isClassicSource(i),
		basis: "brew-meta"
	} : f.Parser.sourceJsonToDate(i) ? {
		classic: !!f.SourceUtil.isClassicSource(i),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return n;
}
async function it(e) {
	return await h(), Object.fromEntries(e.map((e) => [e, {
		full: f.Parser.sourceJsonToFull(e),
		abv: f.Parser.sourceJsonToAbv(e)
	}]));
}
var at = (e) => {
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
			hash: _(t, n)
		});
	}
	return t;
};
async function ot() {
	return await h(), (await f.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? _(e, t) : null)])),
		requires: at(e.body)
	}));
}
async function st(e = null) {
	await h();
	let t = await f.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function ct(e) {
	await h();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await C(n), await f.DataLoader.pCacheAndGetAllBrew(n);
		let e = await f.DataLoader.pCacheAndGetHash(n, r);
		e && ((await f.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function lt(e, t) {
	return await h(), `data/${e}/${e}-${f.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function ut(e) {
	let t = (await st([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function dt(e, t) {
	await h();
	try {
		return {
			fluff: await f.Renderer.utils.pGetProxyFluff({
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
async function ft(e, t) {
	await h();
	let n = {}, r = d();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = _(e, i);
		if (a) try {
			n[a] = {
				fluff: await f.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: v(e, i)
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
async function pt() {
	return await h(), f.ExcludeUtil.getList();
}
async function D() {
	return await h(), f.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function mt(e) {
	return ((await D()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await f.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await D()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function ht(e, t) {
	await h();
	let n = t.uniqueId ? ((await f.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? f.CryptUtil.uid()
	};
	return await f.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: _(e, r),
		previousHash: n ? _(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? f.MiscUtil.copyFast(n) : null
	};
}
async function gt(e) {
	await h();
	let t = e.toLowerCase();
	return Object.keys(f.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!f.BrewUtil2.hasSourceJson(e) || !!f.PrereleaseUtil.hasSourceJson(e);
}
async function _t(e, t) {
	await h();
	let { PropOrder: n } = await nt("utils-proporder.js"), r = await D(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let o = Math.round(Date.now() / 1e3), s = { _meta: {
		sources: [f.MiscUtil.copyFast(a)],
		dateAdded: o,
		dateLastModified: o,
		edition: t
	} }, c = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			s[e] = r.map((t) => n.getOrdered(f.DataUtil.cleanJson(f.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (c[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(c).length && (s._meta.dependencies = Object.fromEntries(Object.entries(c).map(([e, t]) => [e, [...t]]))), {
		filename: `${f.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: s
	};
}
async function vt(e) {
	return await h(), f.DataUtil.cleanJson(f.MiscUtil.copyFast(e));
}
async function yt(e, t, n) {
	await h();
	let r = f.MiscUtil.copyFast(await D()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await f.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function bt(e, t) {
	await h();
	let n = ((await f.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => f.MiscUtil.copyFast(e));
	return await f.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function xt(e) {
	let t = f.MiscUtil.copyFast(await D()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await f.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var St = (e) => e instanceof Error ? e.message : String(e);
async function Ct() {
	await h();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of f.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = f.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => f.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function wt(e) {
	await h();
	let t = [];
	for (let n of e) try {
		let e = (await f.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => lt(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: St(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => f.SourceUtil.getEntitySource(e))))], r = n.length ? await rt(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: f.Parser.sourceJsonToFull(e),
		abv: f.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: f.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await Ct()
	};
}
// src/library/runtime/frame/dice-commands.ts
var Tt = (e) => f.Renderer.dice.lang.getTree3(e)?.tree ?? null, O = (e) => e.replace(/<[^>]+>/g, "");
async function Et(e, t) {
	return await h(), f.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function Dt(e) {
	await h();
	let t = Tt(e);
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
async function Ot(e) {
	if (await h(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!f.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: O(e instanceof Error ? e.message : String(e))
		};
	}
	let t = f.Renderer.dice.tk, n = f.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, o = 0;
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
async function k(e, t) {
	await h();
	let n = Tt(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = f.RollerUtil._randomise, i = [], a = null;
	f.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: o } = e;
		if (n > o) return 0;
		if (n === o) return o;
		if (!t) {
			let t = r.call(f.RollerUtil, e);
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
		f.RollerUtil._randomise = r;
	}
}
var kt = (e) => {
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
}, At = (e) => typeof e.toRoll == "string" ? e.toRoll : f.Renderer.legacyDiceToString(e.toRoll);
function jt(e) {
	let t = f.Renderer.dice.lang.getTree3(e)?.meta ?? {};
	return {
		pb: !!t.hasPb,
		spellLevel: !!t.hasSummonSpellLevel,
		classLevel: !!t.hasSummonClassLevel
	};
}
var Mt = (e) => e.successThresh == null ? null : {
	atLeast: (e.successMax || 100) - e.successThresh + 1,
	successText: e.chanceSuccessText ? O(f.Renderer.get().render(e.chanceSuccessText)) : null,
	failureText: e.chanceFailureText ? O(f.Renderer.get().render(e.chanceFailureText)) : null
};
async function A(e) {
	if (await h(), !e || e.toRoll == null) return {
		ok: !1,
		reason: "这颗骰子没有骰式"
	};
	let t = At(e).split(";").map((e) => e.trim()).filter(Boolean).map((e) => {
		let t = [...e.matchAll(f.Renderer.dice.RE_PROMPT)].map((e) => kt(e[1] ?? "")), n = 0, r = e.replace(f.Renderer.dice.RE_PROMPT, () => String(t[n++]?.default ?? 0));
		return {
			formula: e,
			label: e.replace(/#\$prompt_number[^$]*\$#/g, "(𝑛)"),
			prompts: t,
			needs: jt(r)
		};
	}), n = e.prompt, r = n?.options ? {
		title: n.entry ?? "",
		mode: n.mode === "psi" ? "psi" : "spell",
		levels: Object.keys(n.options).sort(f.SortUtil.ascSortLower).map((e) => ({
			key: e,
			add: n.options?.[e] || null
		}))
	} : null, i = e.subType === "damage" ? "damage" : e.subType === "d20" ? "d20" : null;
	return {
		ok: !0,
		name: e.name ?? null,
		display: O(f.Renderer.getEntryDiceDisplayText(e)),
		options: t,
		scaling: r,
		modifiers: i,
		success: Mt(e)
	};
}
async function Nt(e, t = {}) {
	await h();
	let n = await A(e);
	if (!n.ok) return n;
	let r = n.options[t.option ?? 0];
	if (!r) return {
		ok: !1,
		reason: "没有这种骰式"
	};
	let i = t.prompts ?? [], a = 0, o = r.formula.replace(f.Renderer.dice.RE_PROMPT, () => {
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
	}, l = f.Renderer.dice.getEventModifiedRollMeta({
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
	let p = Tt(u);
	return p ? {
		ok: !0,
		formula: String(p.toString()).replace(/\s+/g, " ").trim(),
		levelKey: s,
		success: n.success
	} : {
		ok: !1,
		reason: "作者骰子程序读不了这个骰式"
	};
}
async function Pt(e) {
	let t = await A(e);
	if (!t.ok || t.scaling) return null;
	let n = t.options[0];
	if (!n || n.prompts.length || n.needs.pb || n.needs.spellLevel || n.needs.classLevel) return null;
	let r = await Nt(e, { option: 0 });
	if (!r.ok) return null;
	let i = await k(r.formula);
	if (i.status !== "complete") return null;
	let a = r.success, o = a ? i.total >= a.atLeast ? a.successText ?? "成功" : a.failureText ?? "失败" : null;
	return {
		total: i.total,
		outcome: o
	};
}
// src/library/table-roll.ts
var Ft = "#\\$prompt_number:?([^$]*)\\$#", j = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function It(e, t = Ft) {
	return [...e.matchAll(new RegExp(t, "g"))].map((e) => {
		let t = {};
		for (let n of (e[1] ?? "").split(",").map((e) => e.trim()).filter(Boolean)) {
			let [e, r] = n.split("=").map((e) => e.trim());
			t[e] = r;
		}
		return {
			raw: e[0],
			title: t.title ?? null,
			default: j(t.default, 0),
			min: j(t.min, 0),
			max: t.max === void 0 || j(t.max, Infinity) === Infinity ? null : j(t.max, 0)
		};
	});
}
function Lt(e, t, n = Ft) {
	let r = It(e, n);
	if (t.length !== r.length) throw Error(`要填 ${r.length} 个数，给了 ${t.length} 个`);
	r.forEach((e, n) => {
		let r = t[n];
		if (!Number.isFinite(r)) throw Error(`第 ${n + 1} 个数不是数字`);
		if (r < e.min || e.max !== null && r > e.max) throw Error(`${e.title ?? `第 ${n + 1} 个数`}要在 ${e.min}～${e.max ?? "不限"} 之间`);
	});
	let i = 0;
	return e.replace(new RegExp(n, "g"), () => String(t[i++]));
}
function Rt(e) {
	return e.split(";").map((e) => e.trim()).filter(Boolean);
}
function zt(e, t) {
	let n = e.findIndex((e) => {
		if (!e) return !1;
		let n = e.pad && t === 100 ? 0 : t;
		return e.exact == null ? e.min != null && e.max != null && e.min <= n && n <= e.max : e.exact === n;
	});
	return n >= 0 ? n : null;
}
// src/library/runtime/frame/table-roll-commands.ts
var Bt = (e) => e?.type === "row" ? e.row : e;
function Vt(e, t) {
	let n = e.rows ?? [];
	return n.map((e, r) => {
		let i = Bt(e);
		return Array.isArray(i) ? f.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === f.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function Ht(e, t) {
	await h();
	let n = f.Renderer.table.getAutoConvertedRollMode(e);
	return n ? {
		rollable: !0,
		mode: n,
		index: zt(Vt(e, n), t)
	} : {
		rollable: !1,
		mode: n,
		index: null
	};
}
function Ut(e) {
	let t = f.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = f.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? f.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function M(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => M(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => M(e, t)), t;
}
function Wt(e) {
	let t = [];
	for (let n of M(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = f.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
		typeof n?.toRoll == "string" && !/#\$prompt/.test(n.toRoll) && t.push({
			tag: `@${e[1]}`,
			text: e[2],
			formula: n.toRoll
		});
	} catch {}
	return t;
}
var Gt = (e) => e.replace(/<[^>]+>/g, "");
async function Kt(e, t = {}) {
	await h();
	let n = f.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = Ut(e);
	if (!r) return { status: "not-rollable" };
	let i = f.Renderer.dice.RE_PROMPT.source, a = Rt(r).map((e) => ({
		formula: e,
		prompts: It(e, i)
	}));
	if (a.length > 1 && t.formulaIndex === void 0) return {
		status: "choose",
		options: a
	};
	let o = a[t.formulaIndex ?? 0];
	if (!o) return {
		status: "error",
		error: `没有第 ${t.formulaIndex} 种骰式`
	};
	let s = o.formula;
	if (o.prompts.length) {
		if (!t.promptValues) return {
			status: "needs-input",
			formula: s,
			prompts: o.prompts
		};
		try {
			s = Lt(s, t.promptValues, i);
		} catch (e) {
			return {
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			};
		}
	}
	let c = Vt(e, n), l = !!e.isNameGenerator, u = f.Renderer.table.getHeaderRowMetas(e), d = l ? (u?.at(-1)?.length ?? 1) - 1 : 1, p = t.points ? [...t.points] : void 0, m = async (e) => {
		let t = await k(e, p);
		return p && t.status === "complete" && (p = p.slice(t.used.length)), t;
	}, g = [];
	for (let t = 0; t < d; t++) {
		let n = await m(s);
		if (n.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${n.missing.dice.max}`
		};
		if (n.status !== "complete") return {
			status: "error",
			error: n.status === "unsupported" ? n.reason : n.status === "error" ? n.error : "掷骰失败"
		};
		let r = zt(c, n.total), i = r === null ? [] : Bt((e.rows ?? [])[r]).slice(1);
		g.push({
			label: l ? Gt(String(u.at(-1)[t + 1] ?? "")) : null,
			formula: s,
			total: n.total,
			used: n.used,
			detail: n.text,
			rowIndex: r,
			cells: l ? [i[t]].filter((e) => e !== void 0) : i
		});
	}
	let _ = [];
	for (let e of g) for (let t of Wt(e.cells)) {
		let e = await m(t.formula);
		if (e.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${e.missing.dice.max}`
		};
		e.status === "complete" && _.push({
			...t,
			total: e.total,
			used: e.used,
			detail: e.text
		});
	}
	return {
		status: "complete",
		mode: n,
		nameGenerator: l,
		rolls: g,
		inline: _
	};
}
// src/library/runtime/frame/ai-roll-commands.ts
async function qt(e, t) {
	let r = {
		dice: [],
		tables: {}
	};
	for (let t of e) try {
		r.dice.push(await Pt(n(t)));
	} catch (e) {
		console.warn("[trpg-assistant] 给 AI 的骰子没掷成", e), r.dice.push(null);
	}
	for (let e of t) try {
		r.tables[e] = await Kt(n(e));
	} catch (t) {
		r.tables[e] = {
			status: "error",
			error: t instanceof Error ? t.message : String(t)
		};
	}
	return r;
}
// src/library/runtime/frame/image-commands.ts
var Jt = {
	monster: "monster",
	object: "object",
	vehicle: "vehicle"
};
async function Yt(e, t) {
	await h();
	let n = Jt[e];
	if (!n || !f.Renderer[n]?.getTokenUrl) return { state: "none" };
	let r;
	try {
		r = !!f.Renderer.generic.hasToken(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Xt(e)
		};
	}
	if (!r) return { state: "none" };
	let i;
	try {
		i = f.Renderer[n].getTokenUrl(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Xt(e)
		};
	}
	return i ? {
		state: "ok",
		path: /^https?:/.test(i) ? i : a(i)
	} : {
		state: "failed",
		reason: "作者声明了棋子图，但没有给出地址"
	};
}
var Xt = (e) => `作者程序没能算出棋子图地址（${e instanceof Error ? e.message : String(e)}）`.slice(0, 200);
async function Zt(e, t) {
	let n = await Yt(e, t);
	if (n.state === "failed") throw Error(n.reason);
	return n.state === "ok" ? n.path : null;
}
async function Qt() {
	return await h(), Object.entries(Jt).filter(([, e]) => f.Renderer[e]?.getTokenUrl).map(([e]) => e);
}
// src/library/runtime/frame/map-commands.ts
var N = (e, t = 0) => Array.isArray(e) ? `[${e.length}]${e.length && t < 2 ? N(e[0], t + 1) : ""}` : e && typeof e == "object" ? `{${Object.keys(e).slice(0, 8).map((n) => t < 2 ? `${n}:${N(e[n], t + 1)}` : n).join(",")}}` : typeof e;
async function $t(e, t, n, r) {
	let a = r ? i(r) : null;
	if (a && String(a.id).toLowerCase() === n.toLowerCase()) return a;
	let o = (e) => String(e?.id).toLowerCase() === n.toLowerCase(), s = ((await f.DataUtil.loadJSON(`data/${e}`))?.[t] ?? []).find(o);
	if (s) return s;
	let c = ((await f.BrewUtil2.pGetBrewProcessed())?.[t] ?? []).find(o);
	if (c) return c;
	throw Error(`作者书目 ${e} 和已装自制里都没有「${n}」`);
}
var en = null, tn = () => en ??= import(
	/* @vite-ignore */
	new URL("js/maps-util.js", document.baseURI).href
).then((e) => e.MapsUtil);
async function nn(e, t, n, r) {
	await h();
	let i = await $t(e, t, n, r), a = s(r);
	if (!a) throw Error(`「${n}」的正文不是作者的章节数组（外形：${N(r)}）`);
	let o = (await tn()).getImageData({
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
async function rn(e, t, n) {
	return await h(), structuredClone(await $t(e, t, n));
}
async function an(e, t) {
	await h();
	let n = s(e);
	if (!n) throw Error("正文不是作者的章节数组");
	let r = f.Renderer.adventureBook.getEntryIdLookup(n, { isSilent: !0 }), i = {};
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
async function on() {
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
async function sn(e, t, n = null) {
	await h();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await on(), a = t ?? await f.DataLoader.pCacheAndGetAllSite(e) ?? [], o = [], s = [];
	for (let t of a) {
		let a = _(e, t);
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
				parentSource: y(t) ?? n,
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
var P = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function cn(e, t, n) {
	let r = await (await fetch(new URL(`js/${e}`, location.href))).text(), i = [];
	for (let e of r.matchAll(/import\s*\{\s*(\w+)\s*\}\s*from\s*["']\.\/([\w/.-]+\.js)["']/g)) e[2].startsWith(`${t}/`) && n.test(e[1]) && i.push({
		cls: e[1],
		file: e[2]
	});
	return i;
}
var F = null;
function I() {
	return F ??= (async () => {
		await h();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: o }, { ConverterItem: s }, { RaceTraitTag: c }, { InstrumentBaseItemTag: l }] = await Promise.all([
			P("converter/converterutils-tags.js"),
			P("converter/converterutils-entries.js"),
			P("converter/converterutils-creature.js"),
			P("converter/converter-item.js"),
			P("converter/converterutils-race.js"),
			P("converter/converterutils-item.js")
		]), [u, d, p, m, g, _] = await Promise.all([
			f.DataUtil.spell.pLoadAll(),
			f.Renderer.item.pBuildList(),
			f.DataUtil.item.loadRawJSON(),
			f.DataUtil.legendaryGroup.pLoadAll(),
			f.DataUtil.class.loadJSON(),
			f.BrewUtil2.pGetBrewProcessed()
		]), v = d.filter((e) => !e._isItemGroup);
		o.init(u), s.init(v, g), r.init(v), t.init({
			legendaryGroups: m,
			spells: u
		}), await n.pInit({ spells: u }), c.init({ itemsRaw: p }), a.init({ items: d }), i.init({ items: d }), await e.pInit({ conditionsBrew: _.condition }), l.init({ items: v });
	})(), F.catch(() => {
		F = null;
	}), F;
}
var L = null;
function R() {
	return L ??= (async () => {
		await h();
		let e = await f.DataUtil.loadJSON(`${f.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await cn("converter.js", "converter", /.ConverterUi$/)) {
			let a = (await P(i))[r];
			typeof a == "function" && n.push(new a({
				ui: t,
				converterData: e
			}));
		}
		return n;
	})(), L.catch(() => {
		L = null;
	}), L;
}
var ln = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function un() {
	return (await R()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!ln(e, t))
	}));
}
async function dn(e, t, n) {
	let r = (await R()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), ln(r, t)) : null;
}
async function fn(e, t, n, r) {
	let i = (await R()).find((t) => t.converterId === e);
	if (!i) throw Error(`作者没有这个转换器：${e}`);
	if (!i._modes.includes(t)) throw Error(`作者的 ${e} 转换器不支持这种格式：${t}（支持 ${i._modes.join("、")}）`);
	await I(), Object.assign(i._state, {
		mode: t,
		...r.styleHint ? { styleHint: r.styleHint } : {}
	}), "source" in i._state && (i._state.source = r.source), "page" in i._state && (i._state.page = r.page ?? 0);
	let a = [], o = [];
	return i.handleParse(n, (e) => a.push(e), (e) => o.push(String(e)), !1), {
		outputs: a,
		warnings: o
	};
}
var z = null;
function pn() {
	return z ??= (async () => {
		await h();
		let e = [];
		for (let { cls: t, file: n } of await cn("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
			let r = (await P(n))[t];
			if (typeof r != "function") continue;
			let i = new r()._prop;
			typeof i == "string" && e.push({
				prop: i,
				proto: r.prototype
			});
		}
		return e;
	})(), z.catch(() => {
		z = null;
	}), z;
}
async function mn(e) {
	let t = (await pn()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function B() {
	return await h(), Object.values(f.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function hn() {
	await h();
	let e = f.UrlUtil, t = await B(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await pn()).map((e) => e.prop)), a = await un(), o = (e) => {
		let t = f.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? o(t);
		return {
			prop: t,
			name: String(f.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function gn(e) {
	await h();
	let t = f.UrlUtil, n = f.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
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
var _n = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), vn = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function V(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await vn(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function yn(e) {
	let t = (await R()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await V("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await V(r)).get(n);
	if (!i) return [];
	let a = (await _n(i))[n], o = await V(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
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
			let n = (await _n(t))[e[1]], r = `${e[1]}.${e[2]}`;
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
var H = () => void 0, bn = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? l([...e].map(String).sort()) === l([...t].map(String).sort()) : l(e) === l(t);
};
async function xn(e, t, n, r) {
	await h();
	let i = await yn(e);
	if (!i.length) return {
		calls: [],
		fields: {}
	};
	await I();
	let a = {
		cbWarning: H,
		cbMan: H,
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
		r.tried++, n[t] !== void 0 && bn(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function Sn(e, t, n, r) {
	await h();
	let i = await yn(e);
	if (!i.length || !n.length) return {};
	await I();
	let a = structuredClone(t);
	for (let e of n) delete a[e];
	let o = {
		cbWarning: H,
		cbMan: H,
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
var U = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), W = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase();
async function G(e) {
	await h();
	let t = (await f.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return f.MiscUtil.copyFast(t);
}
async function Cn(e, t, n) {
	let r = ((await G(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && _(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? f.CryptUtil.uid()
		},
		hash: _(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function wn(e, t, n, r = {}) {
	let i = await G(e), a = i.body[t] ??= [], o = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	o < 0 && r.replaceHash && (o = a.findIndex((e) => !e?.uniqueId && _(t, e) === r.replaceHash)), o < 0 && r.replaceId && (o = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let s = o >= 0 ? f.MiscUtil.copyFast(a[o]) : null, c = {
		...n,
		uniqueId: n.uniqueId ?? f.CryptUtil.uid()
	};
	return o >= 0 ? a[o] = c : a.push(c), await f.BrewUtil2.pUpdateBrew(i), {
		uniqueId: c.uniqueId,
		hash: _(t, c),
		previousHash: s ? _(t, s) : null,
		previous: s ? {
			name: String(s.name ?? ""),
			source: String(s.source ?? "")
		} : null,
		previousEntity: s
	};
}
async function Tn(e, t, n, r = {}) {
	let i = await G(e), a = i.body?.[t] ?? [], o = new Set(n), s = new Set(r.hashes ?? []), c = new Set((r.ids ?? []).map((e) => e.toLowerCase())), l = (e) => o.has(e?.uniqueId) || s.size > 0 && s.has(_(t, e) ?? "") || c.size > 0 && c.has(String(e?.id ?? "").toLowerCase()), u = a.filter(l).map((e) => ({
		...f.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? f.CryptUtil.uid()
	}));
	return u.length ? (i.body[t] = a.filter((e) => !l(e)), await f.BrewUtil2.pUpdateBrew(i), u) : [];
}
async function En(e, t, n, r) {
	let i = await G(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && W(t.name, n.name) && W(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await f.BrewUtil2.pUpdateBrew(i), a;
}
async function Dn(e, t, n) {
	let r = await G(e), i = (r.body?._meta?.sources ?? []).find((e) => W(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await f.BrewUtil2.pUpdateBrew(r);
}
async function On(e, t) {
	let { PropOrder: n } = await U("utils-proporder.js"), r = await G(e), i = { _meta: {
		...f.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(f.DataUtil.cleanJson(f.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${f.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function kn(e, t, n, r) {
	let i = await G(e), a = f.DataLoader.getPropPage(t), o = f.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], s, c = t;
	for (let e of /* @__PURE__ */ new Set([t, ...o])) {
		let r = (i.body?.[e] ?? []).filter((e) => _(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			s = r[0], c = e;
			break;
		}
	}
	if (s ||= r, !s || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let l = f.MiscUtil.copyFast(i.body._meta), u = s._copy?.source;
	u && l.sources.some((e) => W(e.json, u)) && r && !r._copy && (s = r, c = t);
	let d = {
		_meta: l,
		[c]: [f.DataUtil.cleanJson(f.MiscUtil.copyFast(s))]
	}, p = (await B()).find((e) => e.head === c), m = p && s.id ? i.body[p.body]?.find((e) => W(e?.id, String(s.id))) : void 0;
	return p && m && (d[p.body] = [f.DataUtil.cleanJson(f.MiscUtil.copyFast(m))]), d;
}
async function An() {
	await h();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([U("utils-dataloader/utils-dataloader-const.js"), U("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(f.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let i = [...r.constructor.PROPS ?? []];
		if (!i.length) continue;
		let a = t.getCleanPage({ page: i[0] });
		try {
			await C(i[0]), await r.pGetSiteData({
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
		paths: [...f.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function jn(e, t) {
	let n = await G(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await f.BrewUtil2.pUpdateBrew(n);
}
async function Mn(e) {
	await h();
	let t = new Set(Object.keys(f.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function Nn(e) {
	await h();
	let t = f.MiscUtil.copyFast(await f.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => W(t?.json, e));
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
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), o.size && (i._meta.internalCopies = [...o]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await f.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: s
	};
}
async function Pn(e, t) {
	let n = await G(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), o = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let s = t.filter((e) => !r.has(JSON.stringify(e)));
		o += t.length - s.length, n.body[e] = s, s.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await f.BrewUtil2.pUpdateBrew(n), {
		removed: o,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var Fn = (e) => e.charAt(0).toUpperCase() + e.slice(1), K = (e) => String(e ?? "").toLowerCase(), In = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function Ln(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var Rn = (e, t, n) => {
	let r = Ln(e, t);
	return !!r && K(e[r.name]) === K(In(n, r.name)) && K(e[r.source]) === K(n.source);
};
async function zn(e, t, n, r) {
	let i = await G(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => Rn(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: _(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function Bn(e) {
	let t = `packUid${Fn(e)}`, n = Object.values(f.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function Vn(e, t, n, r) {
	await h();
	let i = Bn(t), a = r ?? n;
	if (!i || !a) return null;
	let o = await G(e), s = `${t}s`, c = Object.keys(o.body ?? {}).filter((e) => Ln(a, e)).map((e) => ({
		q: e,
		ent: (o.body[e] ?? []).find((t) => Rn(a, e, t))
	})).filter((e) => e.ent), l = c.find((e) => !c.some((t) => t !== e && Ln(t.ent, e.q)));
	if (l) {
		let e = l.q, a = l.ent, c = (e) => K(typeof e == "string" ? e : e?.[t]), u = n ? K(i(n)) : null, d = (a[s] ?? []).filter((e) => c(e) !== u);
		return r && !d.some((e) => c(e) === K(i(r))) && d.push(i(r)), a[s] = d, await f.BrewUtil2.pUpdateBrew(o), {
			parentProp: e,
			field: s
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var q = (e) => String(e ?? "").toLowerCase();
async function Hn(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await h();
	let i = new Set(t.map(q)), a = f.MiscUtil.copyFast(e), o = 0, s = /* @__PURE__ */ new Map(), c = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], l = a?._copy?.source;
		if (!(typeof l != "string" || i.has(q(l)) || n && !f.SourceUtil.isSiteSource(l))) try {
			let n = await f.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [l] } }, f.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = f.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), o++;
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
async function Un(e) {
	let t = await G(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await Hn(t.body, n);
	return r.flattened && (t.body = r.json, await f.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function Wn(e, t) {
	await h();
	let n = t?._copy?.source;
	if (typeof n != "string") return f.DataUtil.cleanJson(f.MiscUtil.copyFast(t));
	let r = await f.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, f.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return f.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var J = /[㐀-鿿]/, Y = null;
function Gn() {
	if (Y) return Y;
	Y = [];
	for (let [e, t] of Object.entries(f.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || Y.push({
			name: e,
			map: t
		});
	}
	let e = f.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && Y.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), Y;
}
function Kn() {
	return Object.entries(f.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function qn(e) {
	let t = Kn().flatMap(({ name: t, fn: n }) => {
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
async function Jn(e, t) {
	if (await h(), t === "category") {
		let t = new Map(Object.entries(f.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, f.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? f.Parser.pageCategoryToFull(Number(n)) : f.Parser.getPropDisplayName(e))];
		})));
	}
	let n = Gn();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return qn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => J.test(e))) - Number(Object.values(e.map).some((e) => J.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function Yn(e) {
	return await h(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, f);
		return typeof t == "string" ? t : null;
	});
}
async function Xn(e) {
	return await h(), e.map((e) => {
		let t = Array.isArray(e) ? f.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function Zn(e) {
	await h();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await Yn([e.path]))[0] ?? null,
		requirement: async (e) => (await Xn([e.raw]))[0] ?? null,
		render: async (e) => await ye(e.text) || null,
		proficiency: async (e) => f.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Jn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var Qn = () => new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "en";
function $n(e) {
	let t = f.Renderer.tag, n = t?.TAG_LOOKUP?.[e.replace(/^@/, "")];
	return n ? n instanceof t._TagDiceFlavorScaling ? "scale" : n instanceof t._TagDiceFlavor || n instanceof t.TagCoinflip ? "dice" : null : null;
}
var X = "__trpgNoRollMarks", er = 0, tr = null;
function nr() {
	let e = f.RendererMarkdown.prototype, t = Qn(), n = e._renderString_renderTag, i = e._renderTable;
	e._renderString_renderTag = function(e, r, i, a, s) {
		if (n.call(this, e, r, i, a, s), this[X]) return;
		let c = $n(a);
		if (c) try {
			let n = c === "scale" ? f.Renderer.parseScaleDice(a, s) : f.Renderer.utils.getTagEntry(a, s);
			n && n.rollable !== !1 && (e[0] += o(t, n));
		} catch (e) {
			console.debug("[trpg-assistant] 给 AI 的骰子记号没打上", a, s, e);
		}
	}, e._renderTable = function(e, n, a, o) {
		let s;
		try {
			s = !this[X] && !!f.Renderer.table.getAutoConvertedRollMode(e);
		} catch {
			s = !1;
		}
		s && (n[0] += `\n${c(t, e)}\n`), i.call(this, e, n, a, o), s && (n[0] += `\n${r}\n`);
	}, tr = () => {
		e._renderString_renderTag = n, e._renderTable = i;
	};
}
async function rr(e) {
	er++ === 0 && nr();
	try {
		return await e();
	} finally {
		--er === 0 && (tr?.(), tr = null);
	}
}
var ir = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function ar(e) {
	await h();
	let t = f.RendererMarkdown.get();
	t[X] = !0, t._renderString = (e, t) => {
		t[0] += e;
	};
	try {
		return String(t.render({ entries: f.MiscUtil.copyFast(e) }) ?? "").trim();
	} finally {
		delete t._renderString;
	}
}
async function or(e) {
	return await h(), rr(async () => String(f.RendererMarkdown.get().render({ entries: f.MiscUtil.copyFast(e) }) ?? "").trim());
}
var sr = (e) => !!e && typeof e == "object" && !Array.isArray(e) && typeof e.name == "string" && !!e.name, cr = (e) => {
	if (sr(e)) return String(e.name);
	let t = e && typeof e == "object" && Array.isArray(e.entries) ? e.entries.find(sr) : null;
	return t ? String(t.name) : null;
};
async function lr(e, t) {
	return await h(), rr(() => ur(e, t));
}
async function ur(e, t) {
	await C(e);
	let n = f.MiscUtil.copyFast(t), r = f.RendererMarkdown.exporting;
	if (!f.RendererMarkdown.hover.getFnRenderCompact(e)) {
		console.debug(`[trpg-assistant] 作者没有「${e}」的 Markdown 整条渲染，用通用正文`);
		let t = String(f.RendererMarkdown.get().render({ entries: n.entries ?? [] }) ?? "").trim(), r = [n.name ? `## ${n.name}` : "", t].filter(Boolean).join("\n\n");
		return {
			whole: r,
			body: r,
			pieces: null,
			fluff: null
		};
	}
	let i = f.RendererMarkdown.generic, a = i.getCompactRenderedString, o = null;
	i.getCompactRenderedString = function(e, t = {}) {
		return !o && e && e.name === n.name && Array.isArray(e.entries) && (o = e.entries.map((e) => ({
			name: cr(e),
			level: e && typeof e == "object" && typeof e.level == "number" ? e.level : null,
			text: f.RendererMarkdown.utils.getNormalizedNewlines(i.getRenderedSubEntry(e, t)).trim()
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
				let n = await f.Renderer.utils.pGetProxyFluff({
					entity: t,
					prop: e
				});
				return s = (n?.entries || []).map((e) => f.RendererMarkdown.get().render(e)).join("\n\n"), n;
			}
		}) ?? "").trim();
	} finally {
		i.getCompactRenderedString = a;
	}
	let l = s ? String(f.RendererMarkdown.get().render(`## ${n.name}\n\n${s}`) ?? "").trim() : "", u = !!l && c.endsWith(l);
	return l && !u && console.warn(`[trpg-assistant] 「${n.name}」的描述没在整条文字末尾找到，描述不单独成块`), {
		whole: c,
		body: u ? c.slice(0, c.length - l.length).trim() : c,
		pieces: o,
		fluff: u ? l : null
	};
}
async function dr(e) {
	await h();
	let t = f.MarkdownConverter.getEntries(e), { DiceConvert: n } = await ir("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var Z = (e) => Array.isArray(e) ? e.map(Z) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, Z(e[t])])) : e, fr = (e, t) => JSON.stringify(Z(e)) === JSON.stringify(Z(t));
function pr(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function mr(e) {
	let t = await ar([e]);
	try {
		let n = f.MarkdownConverter.getEntries(t);
		return n.length === 1 && fr(pr(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function hr(e, t) {
	let n = await dr(e);
	return n.length === 1 && t !== void 0 ? [pr(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Q = null, gr = !1, _r = /cache|get/i;
function vr() {
	if (gr) return;
	gr = !0;
	let e = f.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!_r.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Q && typeof e[0] == "string" && Q.add(e[0]), n.apply(this, e);
		});
	}
}
function yr(e) {
	let t = f.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[f.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function br() {
	await h(), vr(), Q = /* @__PURE__ */ new Set();
}
async function xr() {
	let e = Q ?? /* @__PURE__ */ new Set();
	return Q = null, [...new Set([...e].flatMap(yr))].sort();
}
function Sr(e) {
	let t = -2128831035, n = -1756908916;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 2246822519);
	}
	return `${(t >>> 0).toString(16)}${(n >>> 0).toString(16)}:${e.length}`;
}
async function Cr() {
	await h();
	let e = await f.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, r] of Object.entries(e)) Array.isArray(r) && r.length && (t[n] = Sr(JSON.stringify(r)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function wr() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of f.DataLoader._DATA_TYPE_LOADER_LIST) {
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
async function Tr(e) {
	await h();
	let t = await f.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => _(e, t)),
		sources: t.map((e) => y(e))
	};
}
async function Er(e, t, n) {
	return await h(), ((await f.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: f.SourceUtil.getEntitySource(e),
		hash: f.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function Dr(e, t, n) {
	return await h(), f.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function Or(e) {
	await h();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = d(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = f.Omnidexer.decompressIndex(await f.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = f.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function kr(e, t) {
	await h();
	let n = f.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await f.ExcludeUtil.pSetList(r), await f.ExcludeUtil._pSave(), f.ExcludeUtil.getList();
}
async function Ar(e, t, n) {
	return await h(), f.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function jr(e, t) {
	return await h(), t.map((t) => _(e, t));
}
async function Mr() {
	return [...f.__trpgFrameErrors];
}
async function Nr() {
	let e = f.__trpgStorageFlush;
	return e ? e() : [];
}
var Pr = {
	frameErrors: Mr,
	init: h,
	loaders: wr,
	parseProp: Tr,
	corpusList: Er,
	parseCorpus: Dr,
	searchIndexHashes: Or,
	setSourceExcluded: kr,
	isExcluded: Ar,
	excludedFlags: Ae,
	detail: je,
	search: Me,
	searchIndexDump: Fe,
	searchIndexLoad: Ie,
	searchSettings: Pe,
	englishLocators: Qe,
	englishMatch: $e,
	variantTemplateNames: et,
	versionOrder: tt,
	brewCatalog: Le,
	brewInstalled: Re,
	brewStorage: ze,
	brewAddUrl: Be,
	brewAddSources: Ue,
	brewAddFiles: We,
	brewDelete: Ge,
	brewPull: Ke,
	brewCheckUpdates: Je,
	brewCorpusList: qe,
	brewPackRows: Ze,
	parseBrewProp: Ye,
	rawHashes: jr,
	storageFlush: Nr,
	editionOf: rt,
	sourceNames: it,
	corpusFile: lt,
	brewDocIndex: ot,
	brewItemsByHash: ct,
	brewRaw: st,
	brewExport: ut,
	fluffOf: dt,
	fluffOfMany: ft,
	excludeList: pt,
	editableDoc: D,
	editableEnsureSource: mt,
	editablePut: ht,
	editableRemove: bt,
	editableRetargetCopies: yt,
	editableAddDependencies: xt,
	cleanEntity: vt,
	editableExport: _t,
	sourceTaken: gt,
	converters: un,
	converterSample: dn,
	convertText: fn,
	entryTemplate: mn,
	entryTypes: hn,
	corpusPairs: B,
	rawProp: gn,
	autoFieldProbe: xn,
	autoTag: Sn,
	packChildren: zn,
	linkParent: Vn,
	packEntity: Cn,
	packPut: wn,
	packRemove: Tn,
	packRetargetCopies: En,
	packRenameSource: Dn,
	packExport: On,
	packExportEntry: kn,
	authorDataFiles: An,
	packAddDependencies: jn,
	officialSourcesOf: Mn,
	editableTake: Nn,
	packFixOldCopy: Pn,
	flattenCopies: Hn,
	packFlattenCopies: Un,
	mergeOne: Wn,
	valueLabels: Jn,
	authorAt: Yn,
	authorTexts: Zn,
	prerequisiteText: Xn,
	blockMarkdown: mr,
	markdownBlocks: hr,
	aiMarkdown: lr,
	aiEntries: or,
	tokenInfo: Yt,
	tokenProps: Qt,
	diceTag: Et,
	diceStats: Dt,
	diceRead: Ot,
	diceRoll: k,
	dicePlan: A,
	diceResolve: Nt,
	aiRolls: qt,
	tableRow: Ht,
	tableRoll: Kt,
	tagMeta: te,
	tagRefs: ne,
	checkOptions: re,
	refTag: ie,
	brewDependencyPreview: He,
	brewMergeCheck: Ve,
	sortColumns: Te,
	sortRanks: De,
	listCells: Oe,
	authorFields: ue,
	displayName: ve,
	renderText: ye,
	renderContent: se,
	renderEntity: ge,
	statblockMeta: be,
	tokenPath: Zt,
	corpusMaps: nn,
	corpusAreas: an,
	corpusHead: rn,
	extractTables: sn,
	directory: wt,
	sourceFiles: Ct,
	traceStart: br,
	traceTake: xr,
	brewPropPrints: Cr
}, Fr = [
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
], $ = globalThis, Ir = new URLSearchParams(location.search).get("frame") ?? "";
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: u,
		type: "result",
		frame: Ir,
		id: t.id,
		...e
	}, location.origin), r = Pr[t.fn];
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
var Lr = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", Rr = {
	channel: u,
	type: "ready",
	frame: Ir,
	codeSet: Lr,
	authorVersion: typeof $.VERSION_NUMBER == "string" ? $.VERSION_NUMBER : null,
	present: Object.fromEntries(Fr.map((e) => [e, $[e] !== void 0])),
	errors: [...$.__trpgFrameErrors ?? []]
};
parent.postMessage(Rr, location.origin);
