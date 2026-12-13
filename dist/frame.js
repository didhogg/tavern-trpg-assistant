import { a as e, c as t, d as n, j as r, l as i, n as a, x as o } from "./roll-marks-BWiXnQlK.js";
import { s, t as c } from "./protocol-C5I08McI.js";
// src/core/yield-budget.ts
function l(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var u = globalThis, d = null;
function f() {
	let e = u.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = u.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = u.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function p() {
	return d ??= (async () => {
		u.Renderer.get().setBaseUrl(""), f(), await u.PrereleaseUtil.pInit(), await u.BrewUtil2.pInit(), await u.ExcludeUtil.pInitialise();
	})(), d;
}
function m(e, t) {
	return e ? e[t] ?? e[u.DataLoader.getPropPage(t)] ?? null : null;
}
function h(e, t) {
	let n = m(u.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function g(e, t) {
	let n = u.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = u.DataLoader.getPropPage(e);
	return !n || !t?.ENG_name || !n[r] ? null : n[r](t);
}
function _(e) {
	return u.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function v(e) {
	let t = u.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function ee(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: o, ixNamedSection: s } = u.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: v(n),
		part: {
			chapter: a ?? null,
			section: o ?? null,
			ixNamedSection: s ?? null
		}
	};
}
async function te(e, t) {
	await p();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return ee(n, t);
	let r;
	try {
		r = u.Renderer.utils.getTagMeta(n, t);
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
		props: v(i)
	};
}
async function ne(e) {
	await p();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await te(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of u.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = u.Renderer.splitFirstSpace(i.slice(1, -1));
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
	await p();
	let e = u.Parser.ABIL_ABVS;
	return {
		skills: Object.keys(u.Parser.SKILL_TO_ATB_ABV),
		abilities: e.map((e) => ({
			abv: e,
			name: String(u.Parser.attAbvToFull(e))
		}))
	};
}
async function ie(e, t, n, r) {
	if (await p(), e === "book" || e === "adventure") return `{@${e} ${t}|${r ?? n ?? ""}}`;
	let i = u.Parser.getPropTag(e);
	if (!i) return null;
	try {
		u.Renderer.tag.getTagInfo(`@${i}`, { isRequired: !0 });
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
	if (n.hash === u.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(u.HASH_PART_SEP), o = n ?? "";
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
	let a = v(r);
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
			hash: o ? i : u.UrlUtil.encodeForHash(i)
		}
	};
}
function y(e, { tables: t = !0 } = {}) {
	let n = u.Renderer.get(), i = r(), a = [], o = [], s = [], c = n._renderTable;
	t && (n._renderTable = function(e, t, n, r) {
		let a = s.push(JSON.parse(JSON.stringify(e))) - 1;
		t[0] += `<div data-trpg-table="${i}:${a}">`, c.call(this, e, t, n, r), t[0] += "</div>";
	});
	try {
		return {
			value: n.withPlugin({
				pluginTypes: ["link", "dice"],
				fnPlugin: (e, { input: t }) => {
					if (t.type === "dice") {
						if (t.rollable !== !0) return;
						let e = o.push(JSON.parse(JSON.stringify(t))) - 1;
						return { additionalData: { "data-trpg-dice": `${i}:${e}` } };
					}
					let r = ae(t, n._renderLink_getHref(t));
					if (!r) return { isDisableEvents: !0 };
					let s = a.push(r) - 1;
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
		t && (n._renderTable = c);
	}
}
async function oe(e, { tables: t = !0 } = {}) {
	await p();
	let { value: n, marker: r, links: i, tables: a, dice: o } = y(() => String(u.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {},
		...o.length ? { dice: o } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var b = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), se = (e) => Array.isArray(e) ? e.map(b).filter(Boolean).join("、") : b(e), ce = {
	spell: (e) => [["成分", e.components ? u.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? u.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => u.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? u.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? u.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? u.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? u.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? u.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function le(e, t) {
	await p();
	let n = ce[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a, dice: o } = y(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? se(n) : b(n), s = typeof n == "string" && n.includes(i) ? {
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
		i = Array.from({ length: 20 }, (e, t) => `+${u.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var ue = {
	"bestiary.html": () => Promise.all([u.DataUtil.monster.pPreloadLegendaryGroupsSite(), u.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => u.Renderer.item.pPopulatePropertyAndTypeReference()
}, x = /* @__PURE__ */ new Map();
async function de(e) {
	let t = ue[e];
	if (!t) return;
	let n = x.get(e);
	n || (n = t().catch((t) => {
		throw x.delete(e), t;
	}), x.set(e, n)), await n;
}
async function S(e) {
	await p(), await de(u.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function fe(e) {
	let t = u.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (u.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return u.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var pe = () => u.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function me(e, t) {
	let { value: n, marker: r, links: i, tables: a, dice: o } = y(() => String(e(t) ?? ""));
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
async function he(e, t) {
	await p(), await S(e);
	let n = fe(e);
	if (n) try {
		return me(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return me(pe(), t);
}
// src/library/runtime/frame/entry-commands.ts
var ge = { itemProperty: (e) => u.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function _e(e, t) {
	await p();
	let n = ge[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function ve(e) {
	await p();
	let t = u.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function ye(e) {
	await p();
	let t = u.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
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
var be = (e) => ["js/filter-common.js", `js/filter-${e}.js`], xe = /* @__PURE__ */ new Set();
async function Se(e) {
	xe.has(e) || (xe.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function C(e) {
	await p();
	let t = String(u.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of be(t)) await Se(e);
	let n = Object.keys(u).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof u[n] == "function" ? {
		Cls: u[n],
		page: t
	} : null;
}
function Ce(e, t) {
	let n = u.UrlUtil.getCurrentPage;
	u.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		u.UrlUtil.getCurrentPage = n;
	}
}
async function we(e) {
	let t = await C(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function Te(e, t) {
	await S(t);
	let n = [...await u.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await u.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return Ce(e.page, () => {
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
async function Ee(e, t, n) {
	let r = await C(e);
	if (!r || !(await we(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: o } = await Te(r, e);
	return Ce(r.page, () => {
		let r = {
			_filteredItems: o,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: u.List
		}, s = u.List.prototype.getSortedItems.call(r, { items: [...o] }), c = new Map(o.map((e, t) => [e, t])), l = {};
		return s.forEach((t, n) => {
			let r = h(e, a[c.get(t)]);
			r && !(r in l) && (l[r] = n);
		}), l;
	});
}
async function De(e) {
	let t = await C(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await Te(t, e), a = {};
	return i.forEach((t, i) => {
		let o = h(e, r[i]);
		if (!o || o in a) return;
		let s = [...t.ele?.firstElementChild?.children ?? []].map((e) => String(e.textContent ?? "").replace(/\s+/g, " ").trim());
		a[o] = n.map((e, t) => s[s.length - n.length + t] ?? "");
	}), {
		columns: n,
		cells: a
	};
}
// src/library/runtime/frame/read-commands.ts
function w(e, t, n) {
	let r = _(t);
	return r ? u.DataLoader.getPropPage(e) === u.UrlUtil.PG_ITEMS && u.Renderer.item.isExcluded(t, { hash: n }) ? !0 : u.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function Oe(e, t = "site") {
	if (await p(), !u.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await S(e);
	let n = await (t === "brew" ? u.DataLoader.pCacheAndGetAllBrew(e) : u.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], a = l();
	for (let t of n) {
		let n = a();
		n && await n;
		let o = h(e, t);
		r.push(o), i.push(w(e, t, o));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function ke(e, t, n) {
	await p(), await S(e);
	let r = n ? await u.DataLoader.pCacheAndGet(e, n, t) : await u.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await u.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: _(r),
		excluded: w(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: g(e, r)
	};
}
async function Ae(e, t = null) {
	await p();
	let n = t === null ? null : await je(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await u.OmnisearchBacking.pGetResults(u.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: u.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function je() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function Me(e = {}) {
	await p();
	let t = await je();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function Ne() {
	await p();
	let e = u.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function Pe(e) {
	await p(), u.SearchUtil._initSearchIndex_getFnFold();
	let t = u.OmnisearchBacking;
	return t._searchIndex = u.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function T(e) {
	await p();
	let t = u.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var E = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function Fe() {
	return T(() => u.BrewUtil2.pGetCombinedIndexes());
}
async function Ie() {
	return await p(), (await u.BrewUtil2.pGetBrew()).map(E);
}
async function Le() {
	await p();
	let e = [];
	for (let [t, n] of [["brew", u.BrewUtil2], ["prerelease", u.PrereleaseUtil]]) {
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
async function Re(e) {
	let t = await T(() => u.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function ze() {
	await p();
	let e = u.BrewUtil2, t = await e._LOCK.pLock();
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
async function Be(e) {
	return await p(), T(async () => {
		let t = u.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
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
async function Ve(e) {
	let t = await T(async () => {
		let t = [], n = [], r = new Set((await u.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await u.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await u.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await u.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await u.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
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
async function He(e) {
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
		let [e, t] = n.segregate((e) => u.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await u.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await u.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(E),
			notJson: t
		}
	};
}
async function Ue(e) {
	return T(async () => {
		let t = new Set(e), n = (await u.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await u.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function We(e = null) {
	let t = await T(async () => {
		let t = e ? (await u.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return u.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function Ge(e, t) {
	return await p(), ((await u.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: u.SourceUtil.getEntitySource(e),
		hash: u.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function Ke(e = null) {
	return T(async () => {
		let t = u.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await u.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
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
async function qe(e) {
	await p(), await S(e);
	let t = await u.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => h(e, t)),
		sources: t.map((e) => _(e))
	};
}
function Je(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = h("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: _(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = h("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function Ye(e) {
	await p();
	let t = {};
	for (let n of new Set(u.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (u.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === u.UrlUtil.PG_ITEMS || r === u.UrlUtil.PG_RACES ? u.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let o = new Set(e[n] ?? []);
			if (i && r === u.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => u.UrlUtil.URL_TO_HASH_BUILDER[e] === u.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) o.add(n);
			await S(n);
			let s = (await u.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = h(n, t);
				return !r || !Je(n, t, r, o, e) ? [] : [{
					hash: r,
					item: t,
					source: _(t),
					excluded: w(n, t, r)
				}];
			});
			s.length && (t[n] = s);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function Xe(e) {
	await p();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new u.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: u.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of u.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await u.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await u.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of u.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await u.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function Ze(e) {
	await p();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = u.DataUtil.loadRawJSON(e), t.set(e, n)), n;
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
		let i = t.locator, a = i ? u.Omnidexer.getProperty(e, i.prop) : null, o = (e) => e?.name === i.name && (i.source == null || e.source === i.source), s = a?.filter((e) => e.source === i.source && e.page === i.page) || [], c = null, l = a?.filter(o) ?? [], d = l.length > 1 && a?.length === i.count && l.includes(a[i.ix]) ? a[i.ix] : l[0];
		d ? c = "name" : (d = Object.values(e).filter(Array.isArray).flat().find(o)) ? c = "name-any-array" : (d = a?.length === i.count ? a[i.ix] : null) ? c = "position" : (d = s[i.ixSourcePage]) && (c = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: d ? h(i.prop, d) : null,
			enSource: d ? _(d) : null,
			via: c
		});
	}
	return r;
}
async function Qe() {
	return await p(), ((await u.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function $e(e) {
	await p();
	let t = {};
	for (let n of e) {
		let e = await u.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = h(n, r);
			if (!e) continue;
			let i = u.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => h(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var et = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function tt(e) {
	await p();
	let t = {}, n = await u.BrewUtil2.pGetBrew();
	for (let r of e) t[r] = u.BrewUtil2.hasSourceJson(r) && o(n, r) ? {
		classic: null,
		basis: "brew-meta"
	} : u.BrewUtil2.hasSourceJson(r) || u.PrereleaseUtil.hasSourceJson(r) ? {
		classic: !!u.SourceUtil.isClassicSource(r),
		basis: "brew-meta"
	} : u.Parser.sourceJsonToDate(r) ? {
		classic: !!u.SourceUtil.isClassicSource(r),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return t;
}
async function nt(e) {
	return await p(), Object.fromEntries(e.map((e) => [e, {
		full: u.Parser.sourceJsonToFull(e),
		abv: u.Parser.sourceJsonToAbv(e)
	}]));
}
var rt = (e) => {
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
			hash: h(t, n)
		});
	}
	return t;
};
async function it() {
	return await p(), (await u.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? h(e, t) : null)])),
		requires: rt(e.body)
	}));
}
async function at(e = null) {
	await p();
	let t = await u.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function ot(e) {
	await p();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await S(n), await u.DataLoader.pCacheAndGetAllBrew(n);
		let e = await u.DataLoader.pCacheAndGetHash(n, r);
		e && ((await u.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function st(e, t) {
	return await p(), `data/${e}/${e}-${u.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function ct(e) {
	let t = (await at([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function lt(e, t) {
	await p();
	try {
		return {
			fluff: await u.Renderer.utils.pGetProxyFluff({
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
async function ut(e, t) {
	await p();
	let n = {}, r = l();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = h(e, i);
		if (a) try {
			n[a] = {
				fluff: await u.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: g(e, i)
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
async function dt() {
	return await p(), u.ExcludeUtil.getList();
}
async function D() {
	return await p(), u.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function ft(e) {
	return ((await D()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await u.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await D()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function pt(e, t) {
	await p();
	let n = t.uniqueId ? ((await u.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? u.CryptUtil.uid()
	};
	return await u.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: h(e, r),
		previousHash: n ? h(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? u.MiscUtil.copyFast(n) : null
	};
}
async function mt(e) {
	await p();
	let t = e.toLowerCase();
	return Object.keys(u.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!u.BrewUtil2.hasSourceJson(e) || !!u.PrereleaseUtil.hasSourceJson(e);
}
async function ht(e, t) {
	await p();
	let { PropOrder: n } = await et("utils-proporder.js"), r = await D(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let o = Math.round(Date.now() / 1e3), s = { _meta: {
		sources: [u.MiscUtil.copyFast(a)],
		dateAdded: o,
		dateLastModified: o,
		edition: t
	} }, c = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			s[e] = r.map((t) => n.getOrdered(u.DataUtil.cleanJson(u.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (c[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(c).length && (s._meta.dependencies = Object.fromEntries(Object.entries(c).map(([e, t]) => [e, [...t]]))), {
		filename: `${u.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: s
	};
}
async function gt(e) {
	return await p(), u.DataUtil.cleanJson(u.MiscUtil.copyFast(e));
}
async function _t(e, t, n) {
	await p();
	let r = u.MiscUtil.copyFast(await D()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await u.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function vt(e, t) {
	await p();
	let n = ((await u.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => u.MiscUtil.copyFast(e));
	return await u.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function yt(e) {
	let t = u.MiscUtil.copyFast(await D()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await u.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var bt = (e) => e instanceof Error ? e.message : String(e);
async function xt() {
	await p();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of u.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = u.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => u.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function St(e) {
	await p();
	let t = [];
	for (let n of e) try {
		let e = (await u.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => st(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: bt(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => u.SourceUtil.getEntitySource(e))))], r = n.length ? await tt(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: u.Parser.sourceJsonToFull(e),
		abv: u.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: u.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await xt()
	};
}
// src/library/runtime/frame/dice-commands.ts
var O = (e) => u.Renderer.dice.lang.getTree3(e)?.tree ?? null, k = (e) => e.replace(/<[^>]+>/g, "");
async function Ct(e, t) {
	return await p(), u.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function wt(e) {
	await p();
	let t = O(e);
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
async function Tt(e) {
	if (await p(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!u.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: k(e instanceof Error ? e.message : String(e))
		};
	}
	let t = u.Renderer.dice.tk, n = u.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, o = 0;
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
async function A(e, t) {
	await p();
	let n = O(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = u.RollerUtil._randomise, i = [], a = null;
	u.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: o } = e;
		if (n > o) return 0;
		if (n === o) return o;
		if (!t) {
			let t = r.call(u.RollerUtil, e);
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
		u.RollerUtil._randomise = r;
	}
}
var Et = (e) => {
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
}, Dt = (e) => typeof e.toRoll == "string" ? e.toRoll : u.Renderer.legacyDiceToString(e.toRoll);
function Ot(e) {
	let t = u.Renderer.dice.lang.getTree3(e)?.meta ?? {};
	return {
		pb: !!t.hasPb,
		spellLevel: !!t.hasSummonSpellLevel,
		classLevel: !!t.hasSummonClassLevel
	};
}
var kt = (e) => e.successThresh == null ? null : {
	atLeast: (e.successMax || 100) - e.successThresh + 1,
	successText: e.chanceSuccessText ? k(u.Renderer.get().render(e.chanceSuccessText)) : null,
	failureText: e.chanceFailureText ? k(u.Renderer.get().render(e.chanceFailureText)) : null
};
async function j(e) {
	if (await p(), !e || e.toRoll == null) return {
		ok: !1,
		reason: "这颗骰子没有骰式"
	};
	let t = Dt(e).split(";").map((e) => e.trim()).filter(Boolean).map((e) => {
		let t = [...e.matchAll(u.Renderer.dice.RE_PROMPT)].map((e) => Et(e[1] ?? "")), n = 0, r = e.replace(u.Renderer.dice.RE_PROMPT, () => String(t[n++]?.default ?? 0));
		return {
			formula: e,
			label: e.replace(/#\$prompt_number[^$]*\$#/g, "(𝑛)"),
			prompts: t,
			needs: Ot(r)
		};
	}), n = e.prompt, r = n?.options ? {
		title: n.entry ?? "",
		mode: n.mode === "psi" ? "psi" : "spell",
		levels: Object.keys(n.options).sort(u.SortUtil.ascSortLower).map((e) => ({
			key: e,
			add: n.options?.[e] || null
		}))
	} : null, i = e.subType === "damage" ? "damage" : e.subType === "d20" ? "d20" : null;
	return {
		ok: !0,
		name: e.name ?? null,
		display: k(u.Renderer.getEntryDiceDisplayText(e)),
		options: t,
		scaling: r,
		modifiers: i,
		success: kt(e)
	};
}
async function At(e, t = {}) {
	await p();
	let n = await j(e);
	if (!n.ok) return n;
	let r = n.options[t.option ?? 0];
	if (!r) return {
		ok: !1,
		reason: "没有这种骰式"
	};
	let i = t.prompts ?? [], a = 0, o = r.formula.replace(u.Renderer.dice.RE_PROMPT, () => {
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
	}, l = u.Renderer.dice.getEventModifiedRollMeta({
		shiftKey: t.mod === "shift",
		ctrlKey: t.mod === "ctrl",
		metaKey: !1
	}, c), d = String(l.entry.toRoll), f = [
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
	for (let [e, t, n] of f) if (n) {
		if (t == null || !Number.isFinite(t)) return {
			ok: !1,
			reason: "还有要填的数"
		};
		d = d.replace(e, `(${t})`);
	}
	let m = O(d);
	return m ? {
		ok: !0,
		formula: String(m.toString()).replace(/\s+/g, " ").trim(),
		levelKey: s,
		success: n.success
	} : {
		ok: !1,
		reason: "作者骰子程序读不了这个骰式"
	};
}
async function jt(e) {
	let t = await j(e);
	if (!t.ok || t.scaling) return null;
	let n = t.options[0];
	if (!n || n.prompts.length || n.needs.pb || n.needs.spellLevel || n.needs.classLevel) return null;
	let r = await At(e, { option: 0 });
	if (!r.ok) return null;
	let i = await A(r.formula);
	if (i.status !== "complete") return null;
	let a = r.success, o = a ? i.total >= a.atLeast ? a.successText ?? "成功" : a.failureText ?? "失败" : null;
	return {
		total: i.total,
		outcome: o
	};
}
// src/library/table-roll.ts
var Mt = "#\\$prompt_number:?([^$]*)\\$#", M = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function Nt(e, t = Mt) {
	return [...e.matchAll(new RegExp(t, "g"))].map((e) => {
		let t = {};
		for (let n of (e[1] ?? "").split(",").map((e) => e.trim()).filter(Boolean)) {
			let [e, r] = n.split("=").map((e) => e.trim());
			t[e] = r;
		}
		return {
			raw: e[0],
			title: t.title ?? null,
			default: M(t.default, 0),
			min: M(t.min, 0),
			max: t.max === void 0 || M(t.max, Infinity) === Infinity ? null : M(t.max, 0)
		};
	});
}
function Pt(e, t, n = Mt) {
	let r = Nt(e, n);
	if (t.length !== r.length) throw Error(`要填 ${r.length} 个数，给了 ${t.length} 个`);
	r.forEach((e, n) => {
		let r = t[n];
		if (!Number.isFinite(r)) throw Error(`第 ${n + 1} 个数不是数字`);
		if (r < e.min || e.max !== null && r > e.max) throw Error(`${e.title ?? `第 ${n + 1} 个数`}要在 ${e.min}～${e.max ?? "不限"} 之间`);
	});
	let i = 0;
	return e.replace(new RegExp(n, "g"), () => String(t[i++]));
}
function Ft(e) {
	return e.split(";").map((e) => e.trim()).filter(Boolean);
}
function It(e, t) {
	let n = e.findIndex((e) => {
		if (!e) return !1;
		let n = e.pad && t === 100 ? 0 : t;
		return e.exact == null ? e.min != null && e.max != null && e.min <= n && n <= e.max : e.exact === n;
	});
	return n >= 0 ? n : null;
}
// src/library/runtime/frame/table-roll-commands.ts
var Lt = (e) => e?.type === "row" ? e.row : e;
function Rt(e, t) {
	let n = e.rows ?? [];
	return n.map((e, r) => {
		let i = Lt(e);
		return Array.isArray(i) ? u.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === u.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function zt(e, t) {
	await p();
	let n = u.Renderer.table.getAutoConvertedRollMode(e);
	return n ? {
		rollable: !0,
		mode: n,
		index: It(Rt(e, n), t)
	} : {
		rollable: !1,
		mode: n,
		index: null
	};
}
function Bt(e) {
	let t = u.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = u.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? u.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function N(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => N(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => N(e, t)), t;
}
function Vt(e) {
	let t = [];
	for (let n of N(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = u.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
		typeof n?.toRoll == "string" && !/#\$prompt/.test(n.toRoll) && t.push({
			tag: `@${e[1]}`,
			text: e[2],
			formula: n.toRoll
		});
	} catch {}
	return t;
}
var Ht = (e) => e.replace(/<[^>]+>/g, "");
async function Ut(e, t = {}) {
	await p();
	let n = u.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = Bt(e);
	if (!r) return { status: "not-rollable" };
	let i = u.Renderer.dice.RE_PROMPT.source, a = Ft(r).map((e) => ({
		formula: e,
		prompts: Nt(e, i)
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
			s = Pt(s, t.promptValues, i);
		} catch (e) {
			return {
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			};
		}
	}
	let c = Rt(e, n), l = !!e.isNameGenerator, d = u.Renderer.table.getHeaderRowMetas(e), f = l ? (d?.at(-1)?.length ?? 1) - 1 : 1, m = t.points ? [...t.points] : void 0, h = async (e) => {
		let t = await A(e, m);
		return m && t.status === "complete" && (m = m.slice(t.used.length)), t;
	}, g = [];
	for (let t = 0; t < f; t++) {
		let n = await h(s);
		if (n.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${n.missing.dice.max}`
		};
		if (n.status !== "complete") return {
			status: "error",
			error: n.status === "unsupported" ? n.reason : n.status === "error" ? n.error : "掷骰失败"
		};
		let r = It(c, n.total), i = r === null ? [] : Lt((e.rows ?? [])[r]).slice(1);
		g.push({
			label: l ? Ht(String(d.at(-1)[t + 1] ?? "")) : null,
			formula: s,
			total: n.total,
			used: n.used,
			detail: n.text,
			rowIndex: r,
			cells: l ? [i[t]].filter((e) => e !== void 0) : i
		});
	}
	let _ = [];
	for (let e of g) for (let t of Vt(e.cells)) {
		let e = await h(t.formula);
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
async function Wt(e, t) {
	let n = {
		dice: [],
		tables: {}
	};
	for (let t of e) try {
		n.dice.push(await jt(i(t)));
	} catch (e) {
		console.warn("[trpg-assistant] 给 AI 的骰子没掷成", e), n.dice.push(null);
	}
	for (let e of t) try {
		n.tables[e] = await Ut(i(e));
	} catch (t) {
		n.tables[e] = {
			status: "error",
			error: t instanceof Error ? t.message : String(t)
		};
	}
	return n;
}
// src/library/runtime/frame/image-commands.ts
var Gt = {
	monster: "monster",
	object: "object",
	vehicle: "vehicle"
};
async function Kt(e, t) {
	await p();
	let r = Gt[e];
	if (!r || !u.Renderer[r]?.getTokenUrl || !u.Renderer.generic.hasToken(t)) return null;
	let i = u.Renderer[r].getTokenUrl(t);
	return i ? /^https?:/.test(i) ? i : n(i) : null;
}
// src/library/runtime/frame/table-extract-commands.ts
async function qt() {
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
async function Jt(e, t, n = null) {
	await p();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await qt(), a = t ?? await u.DataLoader.pCacheAndGetAllSite(e) ?? [], o = [], s = [];
	for (let t of a) {
		let a = h(e, t);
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
				parentSource: _(t) ?? n,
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
async function Yt(e, t, n) {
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
		await p();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: o }, { ConverterItem: s }, { RaceTraitTag: c }, { InstrumentBaseItemTag: l }] = await Promise.all([
			P("converter/converterutils-tags.js"),
			P("converter/converterutils-entries.js"),
			P("converter/converterutils-creature.js"),
			P("converter/converter-item.js"),
			P("converter/converterutils-race.js"),
			P("converter/converterutils-item.js")
		]), [d, f, m, h, g, _] = await Promise.all([
			u.DataUtil.spell.pLoadAll(),
			u.Renderer.item.pBuildList(),
			u.DataUtil.item.loadRawJSON(),
			u.DataUtil.legendaryGroup.pLoadAll(),
			u.DataUtil.class.loadJSON(),
			u.BrewUtil2.pGetBrewProcessed()
		]), v = f.filter((e) => !e._isItemGroup);
		o.init(d), s.init(v, g), r.init(v), t.init({
			legendaryGroups: h,
			spells: d
		}), await n.pInit({ spells: d }), c.init({ itemsRaw: m }), a.init({ items: f }), i.init({ items: f }), await e.pInit({ conditionsBrew: _.condition }), l.init({ items: v });
	})(), F.catch(() => {
		F = null;
	}), F;
}
var L = null;
function R() {
	return L ??= (async () => {
		await p();
		let e = await u.DataUtil.loadJSON(`${u.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await Yt("converter.js", "converter", /.ConverterUi$/)) {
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
var Xt = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function Zt() {
	return (await R()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!Xt(e, t))
	}));
}
async function Qt(e, t, n) {
	let r = (await R()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), Xt(r, t)) : null;
}
async function $t(e, t, n, r) {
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
function en() {
	return z ??= (async () => {
		await p();
		let e = [];
		for (let { cls: t, file: n } of await Yt("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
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
async function tn(e) {
	let t = (await en()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function B() {
	return await p(), Object.values(u.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function nn() {
	await p();
	let e = u.UrlUtil, t = await B(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await en()).map((e) => e.prop)), a = await Zt(), o = (e) => {
		let t = u.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? o(t);
		return {
			prop: t,
			name: String(u.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function rn(e) {
	await p();
	let t = u.UrlUtil, n = u.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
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
var an = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), on = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function V(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await on(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function sn(e) {
	let t = (await R()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await V("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await V(r)).get(n);
	if (!i) return [];
	let a = (await an(i))[n], o = await V(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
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
			let n = (await an(t))[e[1]], r = `${e[1]}.${e[2]}`;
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
var H = () => void 0, cn = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? s([...e].map(String).sort()) === s([...t].map(String).sort()) : s(e) === s(t);
};
async function ln(e, t, n, r) {
	await p();
	let i = await sn(e);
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
		r.tried++, n[t] !== void 0 && cn(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function un(e, t, n, r) {
	await p();
	let i = await sn(e);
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
	await p();
	let t = (await u.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return u.MiscUtil.copyFast(t);
}
async function dn(e, t, n) {
	let r = ((await G(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && h(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? u.CryptUtil.uid()
		},
		hash: h(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function fn(e, t, n, r = {}) {
	let i = await G(e), a = i.body[t] ??= [], o = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	o < 0 && r.replaceHash && (o = a.findIndex((e) => !e?.uniqueId && h(t, e) === r.replaceHash)), o < 0 && r.replaceId && (o = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let s = o >= 0 ? u.MiscUtil.copyFast(a[o]) : null, c = {
		...n,
		uniqueId: n.uniqueId ?? u.CryptUtil.uid()
	};
	return o >= 0 ? a[o] = c : a.push(c), await u.BrewUtil2.pUpdateBrew(i), {
		uniqueId: c.uniqueId,
		hash: h(t, c),
		previousHash: s ? h(t, s) : null,
		previous: s ? {
			name: String(s.name ?? ""),
			source: String(s.source ?? "")
		} : null,
		previousEntity: s
	};
}
async function pn(e, t, n, r = {}) {
	let i = await G(e), a = i.body?.[t] ?? [], o = new Set(n), s = new Set(r.hashes ?? []), c = new Set((r.ids ?? []).map((e) => e.toLowerCase())), l = (e) => o.has(e?.uniqueId) || s.size > 0 && s.has(h(t, e) ?? "") || c.size > 0 && c.has(String(e?.id ?? "").toLowerCase()), d = a.filter(l).map((e) => ({
		...u.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? u.CryptUtil.uid()
	}));
	return d.length ? (i.body[t] = a.filter((e) => !l(e)), await u.BrewUtil2.pUpdateBrew(i), d) : [];
}
async function mn(e, t, n, r) {
	let i = await G(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && W(t.name, n.name) && W(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await u.BrewUtil2.pUpdateBrew(i), a;
}
async function hn(e, t, n) {
	let r = await G(e), i = (r.body?._meta?.sources ?? []).find((e) => W(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await u.BrewUtil2.pUpdateBrew(r);
}
async function gn(e, t) {
	let { PropOrder: n } = await U("utils-proporder.js"), r = await G(e), i = { _meta: {
		...u.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(u.DataUtil.cleanJson(u.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${u.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function _n(e, t, n, r) {
	let i = await G(e), a = u.DataLoader.getPropPage(t), o = u.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], s, c = t;
	for (let e of /* @__PURE__ */ new Set([t, ...o])) {
		let r = (i.body?.[e] ?? []).filter((e) => h(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			s = r[0], c = e;
			break;
		}
	}
	if (s ||= r, !s || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let l = u.MiscUtil.copyFast(i.body._meta), d = s._copy?.source;
	d && l.sources.some((e) => W(e.json, d)) && r && !r._copy && (s = r, c = t);
	let f = {
		_meta: l,
		[c]: [u.DataUtil.cleanJson(u.MiscUtil.copyFast(s))]
	}, p = (await B()).find((e) => e.head === c), m = p && s.id ? i.body[p.body]?.find((e) => W(e?.id, String(s.id))) : void 0;
	return p && m && (f[p.body] = [u.DataUtil.cleanJson(u.MiscUtil.copyFast(m))]), f;
}
async function vn() {
	await p();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([U("utils-dataloader/utils-dataloader-const.js"), U("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(u.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let i = [...r.constructor.PROPS ?? []];
		if (!i.length) continue;
		let a = t.getCleanPage({ page: i[0] });
		try {
			await S(i[0]), await r.pGetSiteData({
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
		paths: [...u.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function yn(e, t) {
	let n = await G(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await u.BrewUtil2.pUpdateBrew(n);
}
async function bn(e) {
	await p();
	let t = new Set(Object.keys(u.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function xn(e) {
	await p();
	let t = u.MiscUtil.copyFast(await u.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => W(t?.json, e));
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
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), o.size && (i._meta.internalCopies = [...o]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await u.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: s
	};
}
async function Sn(e, t) {
	let n = await G(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), o = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let s = t.filter((e) => !r.has(JSON.stringify(e)));
		o += t.length - s.length, n.body[e] = s, s.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await u.BrewUtil2.pUpdateBrew(n), {
		removed: o,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var Cn = (e) => e.charAt(0).toUpperCase() + e.slice(1), K = (e) => String(e ?? "").toLowerCase(), wn = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function q(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var Tn = (e, t, n) => {
	let r = q(e, t);
	return !!r && K(e[r.name]) === K(wn(n, r.name)) && K(e[r.source]) === K(n.source);
};
async function En(e, t, n, r) {
	let i = await G(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => Tn(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: h(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function Dn(e) {
	let t = `packUid${Cn(e)}`, n = Object.values(u.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function On(e, t, n, r) {
	await p();
	let i = Dn(t), a = r ?? n;
	if (!i || !a) return null;
	let o = await G(e), s = `${t}s`, c = Object.keys(o.body ?? {}).filter((e) => q(a, e)).map((e) => ({
		q: e,
		ent: (o.body[e] ?? []).find((t) => Tn(a, e, t))
	})).filter((e) => e.ent), l = c.find((e) => !c.some((t) => t !== e && q(t.ent, e.q)));
	if (l) {
		let e = l.q, a = l.ent, c = (e) => K(typeof e == "string" ? e : e?.[t]), d = n ? K(i(n)) : null, f = (a[s] ?? []).filter((e) => c(e) !== d);
		return r && !f.some((e) => c(e) === K(i(r))) && f.push(i(r)), a[s] = f, await u.BrewUtil2.pUpdateBrew(o), {
			parentProp: e,
			field: s
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var J = (e) => String(e ?? "").toLowerCase();
async function kn(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await p();
	let i = new Set(t.map(J)), a = u.MiscUtil.copyFast(e), o = 0, s = /* @__PURE__ */ new Map(), c = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], l = a?._copy?.source;
		if (!(typeof l != "string" || i.has(J(l)) || n && !u.SourceUtil.isSiteSource(l))) try {
			let n = await u.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [l] } }, u.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = u.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), o++;
			let i = s.get(e) ?? /* @__PURE__ */ new Set();
			i.add(J(l)), s.set(e, i);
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
		let e = new Set([...r, ...Object.values(a._meta?.includes ?? {}).flat()].map(J));
		for (let [t, r] of Object.entries(l)) {
			let i = r.filter((r) => n && (!s.get(t)?.has(J(r)) || e.has(J(r))) || (a[t] ?? []).some((e) => J(e?._copy?.source) === J(r)));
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
async function An(e) {
	let t = await G(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await kn(t.body, n);
	return r.flattened && (t.body = r.json, await u.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function jn(e, t) {
	await p();
	let n = t?._copy?.source;
	if (typeof n != "string") return u.DataUtil.cleanJson(u.MiscUtil.copyFast(t));
	let r = await u.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, u.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return u.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var Y = /[㐀-鿿]/, X = null;
function Mn() {
	if (X) return X;
	X = [];
	for (let [e, t] of Object.entries(u.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || X.push({
			name: e,
			map: t
		});
	}
	let e = u.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && X.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), X;
}
function Nn() {
	return Object.entries(u.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function Pn(e) {
	let t = Nn().flatMap(({ name: t, fn: n }) => {
		try {
			let r = e.map((e) => [e, n(e)]);
			if (!r.every(([, e]) => typeof e == "string" && e && e !== void 0)) return [];
			let i = r.map(([, e]) => String(e));
			return i.some((t, n) => t !== e[n] && Y.test(t)) ? [{
				name: t,
				labels: i
			}] : [];
		} catch {
			return [];
		}
	});
	t.sort((e, t) => t.labels.filter((e) => Y.test(e)).length - e.labels.filter((e) => Y.test(e)).length || e.name.localeCompare(t.name));
	let n = t[0];
	return n ? Object.fromEntries(e.map((e, t) => [e, n.labels[t]])) : null;
}
async function Fn(e, t) {
	if (await p(), t === "category") {
		let t = new Map(Object.entries(u.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, u.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? u.Parser.pageCategoryToFull(Number(n)) : u.Parser.getPropDisplayName(e))];
		})));
	}
	let n = Mn();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return Pn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => Y.test(e))) - Number(Object.values(e.map).some((e) => Y.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function In(e) {
	return await p(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, u);
		return typeof t == "string" ? t : null;
	});
}
async function Ln(e) {
	return await p(), e.map((e) => {
		let t = Array.isArray(e) ? u.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function Rn(e) {
	await p();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await In([e.path]))[0] ?? null,
		requirement: async (e) => (await Ln([e.raw]))[0] ?? null,
		render: async (e) => await ve(e.text) || null,
		proficiency: async (e) => u.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Fn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var zn = () => new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "en";
function Bn(e) {
	let t = u.Renderer.tag, n = t?.TAG_LOOKUP?.[e.replace(/^@/, "")];
	return n ? n instanceof t._TagDiceFlavorScaling ? "scale" : n instanceof t._TagDiceFlavor || n instanceof t.TagCoinflip ? "dice" : null : null;
}
var Vn = "__trpgNoRollMarks", Hn = 0, Un = null;
function Wn() {
	let n = u.RendererMarkdown.prototype, r = zn(), i = n._renderString_renderTag, o = n._renderTable;
	n._renderString_renderTag = function(t, n, a, o, s) {
		if (i.call(this, t, n, a, o, s), this[Vn]) return;
		let c = Bn(o);
		if (c) try {
			let n = c === "scale" ? u.Renderer.parseScaleDice(o, s) : u.Renderer.utils.getTagEntry(o, s);
			n && n.rollable !== !1 && (t[0] += e(r, n));
		} catch (e) {
			console.debug("[trpg-assistant] 给 AI 的骰子记号没打上", o, s, e);
		}
	}, n._renderTable = function(e, n, i, s) {
		let c;
		try {
			c = !this[Vn] && !!u.Renderer.table.getAutoConvertedRollMode(e);
		} catch {
			c = !1;
		}
		c && (n[0] += `\n${t(r, e)}\n`), o.call(this, e, n, i, s), c && (n[0] += `\n${a}\n`);
	}, Un = () => {
		n._renderString_renderTag = i, n._renderTable = o;
	};
}
async function Gn(e) {
	Hn++ === 0 && Wn();
	try {
		return await e();
	} finally {
		--Hn === 0 && (Un?.(), Un = null);
	}
}
var Kn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function qn(e) {
	await p();
	let t = u.RendererMarkdown.get();
	t[Vn] = !0, t._renderString = (e, t) => {
		t[0] += e;
	};
	try {
		return String(t.render({ entries: u.MiscUtil.copyFast(e) }) ?? "").trim();
	} finally {
		delete t._renderString;
	}
}
async function Jn(e) {
	return await p(), Gn(async () => String(u.RendererMarkdown.get().render({ entries: u.MiscUtil.copyFast(e) }) ?? "").trim());
}
var Yn = (e) => !!e && typeof e == "object" && !Array.isArray(e) && typeof e.name == "string" && !!e.name, Xn = (e) => {
	if (Yn(e)) return String(e.name);
	let t = e && typeof e == "object" && Array.isArray(e.entries) ? e.entries.find(Yn) : null;
	return t ? String(t.name) : null;
};
async function Zn(e, t) {
	return await p(), Gn(() => Qn(e, t));
}
async function Qn(e, t) {
	await S(e);
	let n = u.MiscUtil.copyFast(t), r = u.RendererMarkdown.exporting;
	if (!u.RendererMarkdown.hover.getFnRenderCompact(e)) {
		console.debug(`[trpg-assistant] 作者没有「${e}」的 Markdown 整条渲染，用通用正文`);
		let t = String(u.RendererMarkdown.get().render({ entries: n.entries ?? [] }) ?? "").trim(), r = [n.name ? `## ${n.name}` : "", t].filter(Boolean).join("\n\n");
		return {
			whole: r,
			body: r,
			pieces: null,
			fluff: null
		};
	}
	let i = u.RendererMarkdown.generic, a = i.getCompactRenderedString, o = null;
	i.getCompactRenderedString = function(e, t = {}) {
		return !o && e && e.name === n.name && Array.isArray(e.entries) && (o = e.entries.map((e) => ({
			name: Xn(e),
			level: e && typeof e == "object" && typeof e.level == "number" ? e.level : null,
			text: u.RendererMarkdown.utils.getNormalizedNewlines(i.getRenderedSubEntry(e, t)).trim()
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
				let n = await u.Renderer.utils.pGetProxyFluff({
					entity: t,
					prop: e
				});
				return s = (n?.entries || []).map((e) => u.RendererMarkdown.get().render(e)).join("\n\n"), n;
			}
		}) ?? "").trim();
	} finally {
		i.getCompactRenderedString = a;
	}
	let l = s ? String(u.RendererMarkdown.get().render(`## ${n.name}\n\n${s}`) ?? "").trim() : "", d = !!l && c.endsWith(l);
	return l && !d && console.warn(`[trpg-assistant] 「${n.name}」的描述没在整条文字末尾找到，描述不单独成块`), {
		whole: c,
		body: d ? c.slice(0, c.length - l.length).trim() : c,
		pieces: o,
		fluff: d ? l : null
	};
}
async function $n(e) {
	await p();
	let t = u.MarkdownConverter.getEntries(e), { DiceConvert: n } = await Kn("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var Z = (e) => Array.isArray(e) ? e.map(Z) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, Z(e[t])])) : e, er = (e, t) => JSON.stringify(Z(e)) === JSON.stringify(Z(t));
function tr(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function nr(e) {
	let t = await qn([e]);
	try {
		let n = u.MarkdownConverter.getEntries(t);
		return n.length === 1 && er(tr(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function rr(e, t) {
	let n = await $n(e);
	return n.length === 1 && t !== void 0 ? [tr(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Q = null, ir = !1, ar = /cache|get/i;
function or() {
	if (ir) return;
	ir = !0;
	let e = u.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!ar.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Q && typeof e[0] == "string" && Q.add(e[0]), n.apply(this, e);
		});
	}
}
function sr(e) {
	let t = u.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[u.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function cr() {
	await p(), or(), Q = /* @__PURE__ */ new Set();
}
async function lr() {
	let e = Q ?? /* @__PURE__ */ new Set();
	return Q = null, [...new Set([...e].flatMap(sr))].sort();
}
function ur(e) {
	let t = -2128831035, n = -1756908916;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 2246822519);
	}
	return `${(t >>> 0).toString(16)}${(n >>> 0).toString(16)}:${e.length}`;
}
async function dr() {
	await p();
	let e = await u.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, r] of Object.entries(e)) Array.isArray(r) && r.length && (t[n] = ur(JSON.stringify(r)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function fr() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of u.DataLoader._DATA_TYPE_LOADER_LIST) {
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
async function pr(e) {
	await p();
	let t = await u.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => h(e, t)),
		sources: t.map((e) => _(e))
	};
}
async function mr(e, t, n) {
	return await p(), ((await u.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: u.SourceUtil.getEntitySource(e),
		hash: u.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function hr(e, t, n) {
	return await p(), u.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function gr(e) {
	await p();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = l(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = u.Omnidexer.decompressIndex(await u.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = u.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function _r(e, t) {
	await p();
	let n = u.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await u.ExcludeUtil.pSetList(r), await u.ExcludeUtil._pSave(), u.ExcludeUtil.getList();
}
async function vr(e, t, n) {
	return await p(), u.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function yr(e, t) {
	return await p(), t.map((t) => h(e, t));
}
async function br() {
	return [...u.__trpgFrameErrors];
}
async function xr() {
	let e = u.__trpgStorageFlush;
	return e ? e() : [];
}
var Sr = {
	frameErrors: br,
	init: p,
	loaders: fr,
	parseProp: pr,
	corpusList: mr,
	parseCorpus: hr,
	searchIndexHashes: gr,
	setSourceExcluded: _r,
	isExcluded: vr,
	excludedFlags: Oe,
	detail: ke,
	search: Ae,
	searchIndexDump: Ne,
	searchIndexLoad: Pe,
	searchSettings: Me,
	englishLocators: Xe,
	englishMatch: Ze,
	variantTemplateNames: Qe,
	versionOrder: $e,
	brewCatalog: Fe,
	brewInstalled: Ie,
	brewStorage: Le,
	brewAddUrl: Re,
	brewAddSources: Ve,
	brewAddFiles: He,
	brewDelete: Ue,
	brewPull: We,
	brewCheckUpdates: Ke,
	brewCorpusList: Ge,
	brewPackRows: Ye,
	parseBrewProp: qe,
	rawHashes: yr,
	storageFlush: xr,
	editionOf: tt,
	sourceNames: nt,
	corpusFile: st,
	brewDocIndex: it,
	brewItemsByHash: ot,
	brewRaw: at,
	brewExport: ct,
	fluffOf: lt,
	fluffOfMany: ut,
	excludeList: dt,
	editableDoc: D,
	editableEnsureSource: ft,
	editablePut: pt,
	editableRemove: vt,
	editableRetargetCopies: _t,
	editableAddDependencies: yt,
	cleanEntity: gt,
	editableExport: ht,
	sourceTaken: mt,
	converters: Zt,
	converterSample: Qt,
	convertText: $t,
	entryTemplate: tn,
	entryTypes: nn,
	corpusPairs: B,
	rawProp: rn,
	autoFieldProbe: ln,
	autoTag: un,
	packChildren: En,
	linkParent: On,
	packEntity: dn,
	packPut: fn,
	packRemove: pn,
	packRetargetCopies: mn,
	packRenameSource: hn,
	packExport: gn,
	packExportEntry: _n,
	authorDataFiles: vn,
	packAddDependencies: yn,
	officialSourcesOf: bn,
	editableTake: xn,
	packFixOldCopy: Sn,
	flattenCopies: kn,
	packFlattenCopies: An,
	mergeOne: jn,
	valueLabels: Fn,
	authorAt: In,
	authorTexts: Rn,
	prerequisiteText: Ln,
	blockMarkdown: nr,
	markdownBlocks: rr,
	aiMarkdown: Zn,
	aiEntries: Jn,
	diceTag: Ct,
	diceStats: wt,
	diceRead: Tt,
	diceRoll: A,
	dicePlan: j,
	diceResolve: At,
	aiRolls: Wt,
	tableRow: zt,
	tableRoll: Ut,
	tagMeta: te,
	tagRefs: ne,
	checkOptions: re,
	refTag: ie,
	brewDependencyPreview: Be,
	brewMergeCheck: ze,
	sortColumns: we,
	sortRanks: Ee,
	listCells: De,
	authorFields: le,
	displayName: _e,
	renderText: ve,
	renderContent: oe,
	renderEntity: he,
	statblockMeta: ye,
	tokenPath: Kt,
	extractTables: Jt,
	directory: St,
	sourceFiles: xt,
	traceStart: cr,
	traceTake: lr,
	brewPropPrints: dr
}, Cr = [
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
], $ = globalThis, wr = new URLSearchParams(location.search).get("frame") ?? "";
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: c,
		type: "result",
		frame: wr,
		id: t.id,
		...e
	}, location.origin), r = Sr[t.fn];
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
var Tr = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", Er = {
	channel: c,
	type: "ready",
	frame: wr,
	codeSet: Tr,
	authorVersion: typeof $.VERSION_NUMBER == "string" ? $.VERSION_NUMBER : null,
	present: Object.fromEntries(Cr.map((e) => [e, $[e] !== void 0])),
	errors: [...$.__trpgFrameErrors ?? []]
};
parent.postMessage(Er, location.origin);
