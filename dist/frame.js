import { S as e, f as t, n } from "./images-IVrEhrNR.js";
import { o as r, s as i, t as a } from "./protocol-C5I08McI.js";
// src/core/yield-budget.ts
function o(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var s = globalThis, c = null;
function l() {
	let e = s.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = s.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = s.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function u() {
	return c ??= (async () => {
		s.Renderer.get().setBaseUrl(""), l(), await s.PrereleaseUtil.pInit(), await s.BrewUtil2.pInit(), await s.ExcludeUtil.pInitialise();
	})(), c;
}
function d(e, t) {
	return e ? e[t] ?? e[s.DataLoader.getPropPage(t)] ?? null : null;
}
function f(e, t) {
	let n = d(s.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function p(e, t) {
	let n = s.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = s.DataLoader.getPropPage(e);
	return !n || !t?.ENG_name || !n[r] ? null : n[r](t);
}
function m(e) {
	return s.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function h(e) {
	let t = s.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function g(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: o, ixNamedSection: c } = s.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: h(n),
		part: {
			chapter: a ?? null,
			section: o ?? null,
			ixNamedSection: c ?? null
		}
	};
}
async function _(e, t) {
	await u();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return g(n, t);
	let r;
	try {
		r = s.Renderer.utils.getTagMeta(n, t);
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
		props: h(i)
	};
}
async function v(e) {
	await u();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await _(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of s.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = s.Renderer.splitFirstSpace(i.slice(1, -1));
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
// src/library/runtime/frame/author-markup.ts
function ee(e, t) {
	let n = e.href;
	if (n.type === "external") return n.url ? {
		kind: "external",
		url: n.url
	} : null;
	if (n.type !== "internal" || !n.path) return null;
	if (n.hash === s.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(s.HASH_PART_SEP), o = n ?? "";
		try {
			o = decodeURIComponent(o);
		} catch {
			return null;
		}
		return {
			kind: "library",
			meta: g(r === "book.html" ? "@book" : "@adventure", [
				"",
				e,
				t,
				o,
				a
			].join("|"))
		};
	}
	let a = h(r);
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
			hash: o ? i : s.UrlUtil.encodeForHash(i)
		}
	};
}
function y(t, { tables: n = !0 } = {}) {
	let r = s.Renderer.get(), i = e(), a = [], o = [], c = r._renderTable;
	n && (r._renderTable = function(e, t, n, r) {
		let a = o.push(JSON.parse(JSON.stringify(e))) - 1;
		t[0] += `<div data-trpg-table="${i}:${a}">`, c.call(this, e, t, n, r), t[0] += "</div>";
	});
	try {
		return {
			value: r.withPlugin({
				pluginTypes: ["link"],
				fnPlugin: (e, { input: t }) => {
					let n = ee(t, r._renderLink_getHref(t));
					if (!n) return { isDisableEvents: !0 };
					let o = a.push(n) - 1;
					return {
						isDisableEvents: !0,
						attributes: `data-trpg-link="${i}:${o}"`
					};
				},
				fn: t
			}),
			marker: i,
			links: a,
			tables: o
		};
	} finally {
		n && (r._renderTable = c);
	}
}
async function te(e, { tables: t = !0 } = {}) {
	await u();
	let { value: n, marker: r, links: i, tables: a } = y(() => String(s.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var b = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), ne = (e) => Array.isArray(e) ? e.map(b).filter(Boolean).join("、") : b(e), re = {
	spell: (e) => [["成分", e.components ? s.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? s.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => s.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? s.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? s.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? s.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? s.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? s.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function ie(e, t) {
	await u();
	let n = re[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a } = y(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? ne(n) : b(n), o = typeof n == "string" && n.includes(i) ? {
				html: n,
				marker: i,
				links: a
			} : void 0;
			(e || o) && r.push({
				label: t,
				value: e,
				...o ? { markup: o } : {}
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
		i = Array.from({ length: 20 }, (e, t) => `+${s.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var ae = {
	"bestiary.html": () => Promise.all([s.DataUtil.monster.pPreloadLegendaryGroupsSite(), s.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => s.Renderer.item.pPopulatePropertyAndTypeReference()
}, x = /* @__PURE__ */ new Map();
async function oe(e) {
	let t = ae[e];
	if (!t) return;
	let n = x.get(e);
	n || (n = t().catch((t) => {
		throw x.delete(e), t;
	}), x.set(e, n)), await n;
}
async function S(e) {
	await u(), await oe(s.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function se(e) {
	let t = s.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (s.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return s.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var ce = () => s.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function le(e, t) {
	let { value: n, marker: r, links: i, tables: a } = y(() => String(e(t) ?? ""));
	if (!n.trim()) return null;
	let o = document.createElement("template");
	return o.innerHTML = `<table>${n}</table>`, o.content.querySelectorAll("th.ve-stats__th-name").forEach((e) => e.closest("tr")?.remove()), {
		html: o.innerHTML,
		marker: r,
		links: i,
		tables: a
	};
}
async function ue(e, t) {
	await u(), await S(e);
	let n = se(e);
	if (n) try {
		return le(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return le(ce(), t);
}
// src/library/runtime/frame/entry-commands.ts
var de = { itemProperty: (e) => s.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function fe(e, t) {
	await u();
	let n = de[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function pe(e) {
	await u();
	let t = s.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function me(e) {
	await u();
	let t = s.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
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
var he = (e) => ["js/filter-common.js", `js/filter-${e}.js`], ge = /* @__PURE__ */ new Set();
async function _e(e) {
	ge.has(e) || (ge.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function C(e) {
	await u();
	let t = String(s.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of he(t)) await _e(e);
	let n = Object.keys(s).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof s[n] == "function" ? {
		Cls: s[n],
		page: t
	} : null;
}
function ve(e, t) {
	let n = s.UrlUtil.getCurrentPage;
	s.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		s.UrlUtil.getCurrentPage = n;
	}
}
async function ye(e) {
	let t = await C(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function be(e, t) {
	await S(t);
	let n = [...await s.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await s.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return ve(e.page, () => {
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
async function xe(e, t, n) {
	let r = await C(e);
	if (!r || !(await ye(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: o } = await be(r, e);
	return ve(r.page, () => {
		let r = {
			_filteredItems: o,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: s.List
		}, c = s.List.prototype.getSortedItems.call(r, { items: [...o] }), l = new Map(o.map((e, t) => [e, t])), u = {};
		return c.forEach((t, n) => {
			let r = f(e, a[l.get(t)]);
			r && !(r in u) && (u[r] = n);
		}), u;
	});
}
async function Se(e) {
	let t = await C(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await be(t, e), a = {};
	return i.forEach((t, i) => {
		let o = f(e, r[i]);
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
	let r = m(t);
	return r ? s.DataLoader.getPropPage(e) === s.UrlUtil.PG_ITEMS && s.Renderer.item.isExcluded(t, { hash: n }) ? !0 : s.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function Ce(e, t = "site") {
	if (await u(), !s.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await S(e);
	let n = await (t === "brew" ? s.DataLoader.pCacheAndGetAllBrew(e) : s.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], a = o();
	for (let t of n) {
		let n = a();
		n && await n;
		let o = f(e, t);
		r.push(o), i.push(w(e, t, o));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function we(e, t, n) {
	await u(), await S(e);
	let r = n ? await s.DataLoader.pCacheAndGet(e, n, t) : await s.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await s.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: m(r),
		excluded: w(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: p(e, r)
	};
}
async function Te(e, t = null) {
	await u();
	let n = t === null ? null : await Ee(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await s.OmnisearchBacking.pGetResults(s.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: s.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function Ee() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function De(e = {}) {
	await u();
	let t = await Ee();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function Oe() {
	await u();
	let e = s.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function ke(e) {
	await u(), s.SearchUtil._initSearchIndex_getFnFold();
	let t = s.OmnisearchBacking;
	return t._searchIndex = s.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function T(e) {
	await u();
	let t = s.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var E = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function Ae() {
	return T(() => s.BrewUtil2.pGetCombinedIndexes());
}
async function je() {
	return await u(), (await s.BrewUtil2.pGetBrew()).map(E);
}
async function Me() {
	await u();
	let e = [];
	for (let [t, n] of [["brew", s.BrewUtil2], ["prerelease", s.PrereleaseUtil]]) {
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
async function Ne(e) {
	let t = await T(() => s.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function Pe() {
	await u();
	let e = s.BrewUtil2, t = await e._LOCK.pLock();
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
async function Fe(e) {
	return await u(), T(async () => {
		let t = s.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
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
async function Ie(e) {
	let t = await T(async () => {
		let t = [], n = [], r = new Set((await s.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await s.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await s.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await s.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await s.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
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
async function Le(e) {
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
		let [e, t] = n.segregate((e) => s.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await s.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await s.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(E),
			notJson: t
		}
	};
}
async function Re(e) {
	return T(async () => {
		let t = new Set(e), n = (await s.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await s.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function ze(e = null) {
	let t = await T(async () => {
		let t = e ? (await s.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return s.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(E)
	};
}
async function Be(e, t) {
	return await u(), ((await s.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: s.SourceUtil.getEntitySource(e),
		hash: s.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function Ve(e = null) {
	return T(async () => {
		let t = s.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await s.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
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
async function He(e) {
	await u(), await S(e);
	let t = await s.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => f(e, t)),
		sources: t.map((e) => m(e))
	};
}
function Ue(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = f("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: m(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = f("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function We(e) {
	await u();
	let t = {};
	for (let n of new Set(s.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (s.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === s.UrlUtil.PG_ITEMS || r === s.UrlUtil.PG_RACES ? s.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let o = new Set(e[n] ?? []);
			if (i && r === s.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => s.UrlUtil.URL_TO_HASH_BUILDER[e] === s.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) o.add(n);
			await S(n);
			let c = (await s.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = f(n, t);
				return !r || !Ue(n, t, r, o, e) ? [] : [{
					hash: r,
					item: t,
					source: m(t),
					excluded: w(n, t, r)
				}];
			});
			c.length && (t[n] = c);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function Ge(e) {
	await u();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new s.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: s.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of s.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await s.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await s.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of s.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await s.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function Ke(e) {
	await u();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = s.DataUtil.loadRawJSON(e), t.set(e, n)), n;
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
		let i = t.locator, a = i ? s.Omnidexer.getProperty(e, i.prop) : null, o = (e) => e?.name === i.name && (i.source == null || e.source === i.source), c = a?.filter((e) => e.source === i.source && e.page === i.page) || [], l = null, u = a?.filter(o) ?? [], d = u.length > 1 && a?.length === i.count && u.includes(a[i.ix]) ? a[i.ix] : u[0];
		d ? l = "name" : (d = Object.values(e).filter(Array.isArray).flat().find(o)) ? l = "name-any-array" : (d = a?.length === i.count ? a[i.ix] : null) ? l = "position" : (d = c[i.ixSourcePage]) && (l = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: d ? f(i.prop, d) : null,
			enSource: d ? m(d) : null,
			via: l
		});
	}
	return r;
}
async function qe() {
	return await u(), ((await s.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function Je(e) {
	await u();
	let t = {};
	for (let n of e) {
		let e = await s.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = f(n, r);
			if (!e) continue;
			let i = s.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => f(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var Ye = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function D(e) {
	await u();
	let n = {}, r = await s.BrewUtil2.pGetBrew();
	for (let i of e) n[i] = s.BrewUtil2.hasSourceJson(i) && t(r, i) ? {
		classic: null,
		basis: "brew-meta"
	} : s.BrewUtil2.hasSourceJson(i) || s.PrereleaseUtil.hasSourceJson(i) ? {
		classic: !!s.SourceUtil.isClassicSource(i),
		basis: "brew-meta"
	} : s.Parser.sourceJsonToDate(i) ? {
		classic: !!s.SourceUtil.isClassicSource(i),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return n;
}
async function Xe(e) {
	return await u(), Object.fromEntries(e.map((e) => [e, {
		full: s.Parser.sourceJsonToFull(e),
		abv: s.Parser.sourceJsonToAbv(e)
	}]));
}
var Ze = (e) => {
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
			hash: f(t, n)
		});
	}
	return t;
};
async function Qe() {
	return await u(), (await s.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? f(e, t) : null)])),
		requires: Ze(e.body)
	}));
}
async function O(e = null) {
	await u();
	let t = await s.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function $e(e) {
	await u();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await S(n), await s.DataLoader.pCacheAndGetAllBrew(n);
		let e = await s.DataLoader.pCacheAndGetHash(n, r);
		e && ((await s.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function et(e, t) {
	return await u(), `data/${e}/${e}-${s.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function tt(e) {
	let t = (await O([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function nt(e, t) {
	await u();
	try {
		return {
			fluff: await s.Renderer.utils.pGetProxyFluff({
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
async function rt(e, t) {
	await u();
	let n = {}, r = o();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = f(e, i);
		if (a) try {
			n[a] = {
				fluff: await s.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: p(e, i)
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
async function it() {
	return await u(), s.ExcludeUtil.getList();
}
async function k() {
	return await u(), s.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function at(e) {
	return ((await k()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await s.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await k()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function ot(e, t) {
	await u();
	let n = t.uniqueId ? ((await s.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? s.CryptUtil.uid()
	};
	return await s.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: f(e, r),
		previousHash: n ? f(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? s.MiscUtil.copyFast(n) : null
	};
}
async function st(e) {
	await u();
	let t = e.toLowerCase();
	return Object.keys(s.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!s.BrewUtil2.hasSourceJson(e) || !!s.PrereleaseUtil.hasSourceJson(e);
}
async function ct(e, t) {
	await u();
	let { PropOrder: n } = await Ye("utils-proporder.js"), r = await k(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let o = Math.round(Date.now() / 1e3), c = { _meta: {
		sources: [s.MiscUtil.copyFast(a)],
		dateAdded: o,
		dateLastModified: o,
		edition: t
	} }, l = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			c[e] = r.map((t) => n.getOrdered(s.DataUtil.cleanJson(s.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (l[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(l).length && (c._meta.dependencies = Object.fromEntries(Object.entries(l).map(([e, t]) => [e, [...t]]))), {
		filename: `${s.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: c
	};
}
async function lt(e) {
	return await u(), s.DataUtil.cleanJson(s.MiscUtil.copyFast(e));
}
async function ut(e, t, n) {
	await u();
	let r = s.MiscUtil.copyFast(await k()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await s.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function dt(e, t) {
	await u();
	let n = ((await s.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => s.MiscUtil.copyFast(e));
	return await s.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function ft(e) {
	let t = s.MiscUtil.copyFast(await k()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await s.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var pt = (e) => e instanceof Error ? e.message : String(e);
async function mt() {
	await u();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of s.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = s.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => s.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function ht(e) {
	await u();
	let t = [];
	for (let n of e) try {
		let e = (await s.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => et(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: pt(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => s.SourceUtil.getEntitySource(e))))], r = n.length ? await D(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: s.Parser.sourceJsonToFull(e),
		abv: s.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: s.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await mt()
	};
}
// src/library/runtime/frame/dice-commands.ts
var gt = (e) => s.Renderer.dice.lang.getTree3(e)?.tree ?? null, _t = (e) => e.replace(/<[^>]+>/g, "");
async function vt(e, t) {
	return await u(), s.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function yt(e) {
	await u();
	let t = gt(e);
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
async function bt(e) {
	if (await u(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!s.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: _t(e instanceof Error ? e.message : String(e))
		};
	}
	let t = s.Renderer.dice.tk, n = s.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, o = 0;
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
async function xt(e, t) {
	await u();
	let n = gt(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = s.RollerUtil._randomise, i = [], a = null;
	s.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: o } = e;
		if (n > o) return 0;
		if (n === o) return o;
		if (!t) {
			let t = r.call(s.RollerUtil, e);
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
		let c = t[i.length];
		if (!Number.isInteger(c) || c < n || c > o) throw Error(`骰点 ${c} 不在 ${n}～${o} 之间`);
		return i.push({
			min: n,
			max: o,
			value: c
		}), c;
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
		s.RollerUtil._randomise = r;
	}
}
// src/library/table-roll.ts
var St = "#\\$prompt_number:?([^$]*)\\$#", A = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function j(e, t = St) {
	return [...e.matchAll(new RegExp(t, "g"))].map((e) => {
		let t = {};
		for (let n of (e[1] ?? "").split(",").map((e) => e.trim()).filter(Boolean)) {
			let [e, r] = n.split("=").map((e) => e.trim());
			t[e] = r;
		}
		return {
			raw: e[0],
			title: t.title ?? null,
			default: A(t.default, 0),
			min: A(t.min, 0),
			max: t.max === void 0 || A(t.max, Infinity) === Infinity ? null : A(t.max, 0)
		};
	});
}
function Ct(e, t, n = St) {
	let r = j(e, n);
	if (t.length !== r.length) throw Error(`要填 ${r.length} 个数，给了 ${t.length} 个`);
	r.forEach((e, n) => {
		let r = t[n];
		if (!Number.isFinite(r)) throw Error(`第 ${n + 1} 个数不是数字`);
		if (r < e.min || e.max !== null && r > e.max) throw Error(`${e.title ?? `第 ${n + 1} 个数`}要在 ${e.min}～${e.max ?? "不限"} 之间`);
	});
	let i = 0;
	return e.replace(new RegExp(n, "g"), () => String(t[i++]));
}
function wt(e) {
	return e.split(";").map((e) => e.trim()).filter(Boolean);
}
function Tt(e, t) {
	let n = e.findIndex((e) => {
		if (!e) return !1;
		let n = e.pad && t === 100 ? 0 : t;
		return e.exact == null ? e.min != null && e.max != null && e.min <= n && n <= e.max : e.exact === n;
	});
	return n >= 0 ? n : null;
}
// src/library/runtime/frame/table-roll-commands.ts
var Et = (e) => e?.type === "row" ? e.row : e;
function Dt(e, t) {
	let n = e.rows ?? [];
	return n.map((e, r) => {
		let i = Et(e);
		return Array.isArray(i) ? s.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === s.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function Ot(e, t) {
	await u();
	let n = s.Renderer.table.getAutoConvertedRollMode(e);
	return n ? {
		rollable: !0,
		mode: n,
		index: Tt(Dt(e, n), t)
	} : {
		rollable: !1,
		mode: n,
		index: null
	};
}
function kt(e) {
	let t = s.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = s.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? s.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function M(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => M(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => M(e, t)), t;
}
function At(e) {
	let t = [];
	for (let n of M(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = s.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
		typeof n?.toRoll == "string" && !/#\$prompt/.test(n.toRoll) && t.push({
			tag: `@${e[1]}`,
			text: e[2],
			formula: n.toRoll
		});
	} catch {}
	return t;
}
var jt = (e) => e.replace(/<[^>]+>/g, "");
async function Mt(e, t = {}) {
	await u();
	let n = s.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = kt(e);
	if (!r) return { status: "not-rollable" };
	let i = s.Renderer.dice.RE_PROMPT.source, a = wt(r).map((e) => ({
		formula: e,
		prompts: j(e, i)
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
	let c = o.formula;
	if (o.prompts.length) {
		if (!t.promptValues) return {
			status: "needs-input",
			formula: c,
			prompts: o.prompts
		};
		try {
			c = Ct(c, t.promptValues, i);
		} catch (e) {
			return {
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			};
		}
	}
	let l = Dt(e, n), d = !!e.isNameGenerator, f = s.Renderer.table.getHeaderRowMetas(e), p = d ? (f?.at(-1)?.length ?? 1) - 1 : 1, m = t.points ? [...t.points] : void 0, h = async (e) => {
		let t = await xt(e, m);
		return m && t.status === "complete" && (m = m.slice(t.used.length)), t;
	}, g = [];
	for (let t = 0; t < p; t++) {
		let n = await h(c);
		if (n.status === "missing") return {
			status: "missing",
			reason: `已给的骰点不够，还要一颗 d${n.missing.dice.max}`
		};
		if (n.status !== "complete") return {
			status: "error",
			error: n.status === "unsupported" ? n.reason : n.status === "error" ? n.error : "掷骰失败"
		};
		let r = Tt(l, n.total), i = r === null ? [] : Et((e.rows ?? [])[r]).slice(1);
		g.push({
			label: d ? jt(String(f.at(-1)[t + 1] ?? "")) : null,
			formula: c,
			total: n.total,
			used: n.used,
			detail: n.text,
			rowIndex: r,
			cells: d ? [i[t]].filter((e) => e !== void 0) : i
		});
	}
	let _ = [];
	for (let e of g) for (let t of At(e.cells)) {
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
		nameGenerator: d,
		rolls: g,
		inline: _
	};
}
// src/library/runtime/frame/image-commands.ts
var Nt = {
	monster: "monster",
	object: "object",
	vehicle: "vehicle"
};
async function Pt(e, t) {
	await u();
	let r = Nt[e];
	if (!r || !s.Renderer[r]?.getTokenUrl || !s.Renderer.generic.hasToken(t)) return null;
	let i = s.Renderer[r].getTokenUrl(t);
	return i ? /^https?:/.test(i) ? i : n(i) : null;
}
// src/library/runtime/frame/table-extract-commands.ts
async function Ft() {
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
async function It(e, t, n = null) {
	await u();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await Ft(), a = t ?? await s.DataLoader.pCacheAndGetAllSite(e) ?? [], o = [], c = [];
	for (let t of a) {
		let a = f(e, t);
		if (a) try {
			let s = new i({ isRequireIncludes: !1 }), l = t.source ?? n, u = {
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
					state: s,
					tmpMeta: u,
					section: t.name,
					entry: e
				});
			} catch (n) {
				c.push({
					name: `${t.name ?? a}.${e}`,
					error: n instanceof Error ? n.message : String(n)
				});
			}
			if (!s._tables.length) continue;
			let d = s._tables;
			s.getStacks().table.forEach((e, r) => o.push({
				parentHash: a,
				parentName: String(t.name ?? ""),
				parentSource: m(t) ?? n,
				table: e,
				path: d[r]?.path ?? [],
				sectionIndex: d[r]?.sectionIndex ?? null
			}));
		} catch (e) {
			c.push({
				name: String(t.name ?? a),
				error: e instanceof Error ? e.message : String(e)
			});
		}
	}
	return {
		tables: o,
		skipped: c
	};
}
// src/library/runtime/frame/entry-types-commands.ts
var N = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function Lt(e, t, n) {
	let r = await (await fetch(new URL(`js/${e}`, location.href))).text(), i = [];
	for (let e of r.matchAll(/import\s*\{\s*(\w+)\s*\}\s*from\s*["']\.\/([\w/.-]+\.js)["']/g)) e[2].startsWith(`${t}/`) && n.test(e[1]) && i.push({
		cls: e[1],
		file: e[2]
	});
	return i;
}
var P = null;
function F() {
	return P ??= (async () => {
		await u();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: o }, { ConverterItem: c }, { RaceTraitTag: l }, { InstrumentBaseItemTag: d }] = await Promise.all([
			N("converter/converterutils-tags.js"),
			N("converter/converterutils-entries.js"),
			N("converter/converterutils-creature.js"),
			N("converter/converter-item.js"),
			N("converter/converterutils-race.js"),
			N("converter/converterutils-item.js")
		]), [f, p, m, h, g, _] = await Promise.all([
			s.DataUtil.spell.pLoadAll(),
			s.Renderer.item.pBuildList(),
			s.DataUtil.item.loadRawJSON(),
			s.DataUtil.legendaryGroup.pLoadAll(),
			s.DataUtil.class.loadJSON(),
			s.BrewUtil2.pGetBrewProcessed()
		]), v = p.filter((e) => !e._isItemGroup);
		o.init(f), c.init(v, g), r.init(v), t.init({
			legendaryGroups: h,
			spells: f
		}), await n.pInit({ spells: f }), l.init({ itemsRaw: m }), a.init({ items: p }), i.init({ items: p }), await e.pInit({ conditionsBrew: _.condition }), d.init({ items: v });
	})(), P.catch(() => {
		P = null;
	}), P;
}
var I = null;
function L() {
	return I ??= (async () => {
		await u();
		let e = await s.DataUtil.loadJSON(`${s.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await Lt("converter.js", "converter", /.ConverterUi$/)) {
			let a = (await N(i))[r];
			typeof a == "function" && n.push(new a({
				ui: t,
				converterData: e
			}));
		}
		return n;
	})(), I.catch(() => {
		I = null;
	}), I;
}
var Rt = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function zt() {
	return (await L()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!Rt(e, t))
	}));
}
async function Bt(e, t, n) {
	let r = (await L()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), Rt(r, t)) : null;
}
async function Vt(e, t, n, r) {
	let i = (await L()).find((t) => t.converterId === e);
	if (!i) throw Error(`作者没有这个转换器：${e}`);
	if (!i._modes.includes(t)) throw Error(`作者的 ${e} 转换器不支持这种格式：${t}（支持 ${i._modes.join("、")}）`);
	await F(), Object.assign(i._state, {
		mode: t,
		...r.styleHint ? { styleHint: r.styleHint } : {}
	}), "source" in i._state && (i._state.source = r.source), "page" in i._state && (i._state.page = r.page ?? 0);
	let a = [], o = [];
	return i.handleParse(n, (e) => a.push(e), (e) => o.push(String(e)), !1), {
		outputs: a,
		warnings: o
	};
}
var R = null;
function Ht() {
	return R ??= (async () => {
		await u();
		let e = [];
		for (let { cls: t, file: n } of await Lt("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
			let r = (await N(n))[t];
			if (typeof r != "function") continue;
			let i = new r()._prop;
			typeof i == "string" && e.push({
				prop: i,
				proto: r.prototype
			});
		}
		return e;
	})(), R.catch(() => {
		R = null;
	}), R;
}
async function Ut(e) {
	let t = (await Ht()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function z() {
	return await u(), Object.values(s.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function Wt() {
	await u();
	let e = s.UrlUtil, t = await z(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await Ht()).map((e) => e.prop)), a = await zt(), o = (e) => {
		let t = s.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? o(t);
		return {
			prop: t,
			name: String(s.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function Gt(e) {
	await u();
	let t = s.UrlUtil, n = s.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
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
var Kt = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), qt = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function B(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await qt(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function Jt(e) {
	let t = (await L()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await B("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await B(r)).get(n);
	if (!i) return [];
	let a = (await Kt(i))[n], o = await B(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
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
			let n = (await Kt(t))[e[1]], r = `${e[1]}.${e[2]}`;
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
var V = () => void 0, Yt = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? i([...e].map(String).sort()) === i([...t].map(String).sort()) : i(e) === i(t);
};
async function Xt(e, t, n, r) {
	await u();
	let i = await Jt(e);
	if (!i.length) return {
		calls: [],
		fields: {}
	};
	await F();
	let a = {
		cbWarning: V,
		cbMan: V,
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
		r.tried++, n[t] !== void 0 && Yt(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function Zt(e, t, n, r) {
	await u();
	let i = await Jt(e);
	if (!i.length || !n.length) return {};
	await F();
	let a = structuredClone(t);
	for (let e of n) delete a[e];
	let o = {
		cbWarning: V,
		cbMan: V,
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
var H = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), U = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase();
async function W(e) {
	await u();
	let t = (await s.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return s.MiscUtil.copyFast(t);
}
async function Qt(e, t, n) {
	let r = ((await W(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && f(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? s.CryptUtil.uid()
		},
		hash: f(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function $t(e, t, n, r = {}) {
	let i = await W(e), a = i.body[t] ??= [], o = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	o < 0 && r.replaceHash && (o = a.findIndex((e) => !e?.uniqueId && f(t, e) === r.replaceHash)), o < 0 && r.replaceId && (o = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let c = o >= 0 ? s.MiscUtil.copyFast(a[o]) : null, l = {
		...n,
		uniqueId: n.uniqueId ?? s.CryptUtil.uid()
	};
	return o >= 0 ? a[o] = l : a.push(l), await s.BrewUtil2.pUpdateBrew(i), {
		uniqueId: l.uniqueId,
		hash: f(t, l),
		previousHash: c ? f(t, c) : null,
		previous: c ? {
			name: String(c.name ?? ""),
			source: String(c.source ?? "")
		} : null,
		previousEntity: c
	};
}
async function en(e, t, n, r = {}) {
	let i = await W(e), a = i.body?.[t] ?? [], o = new Set(n), c = new Set(r.hashes ?? []), l = new Set((r.ids ?? []).map((e) => e.toLowerCase())), u = (e) => o.has(e?.uniqueId) || c.size > 0 && c.has(f(t, e) ?? "") || l.size > 0 && l.has(String(e?.id ?? "").toLowerCase()), d = a.filter(u).map((e) => ({
		...s.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? s.CryptUtil.uid()
	}));
	return d.length ? (i.body[t] = a.filter((e) => !u(e)), await s.BrewUtil2.pUpdateBrew(i), d) : [];
}
async function tn(e, t, n, r) {
	let i = await W(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && U(t.name, n.name) && U(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await s.BrewUtil2.pUpdateBrew(i), a;
}
async function nn(e, t, n) {
	let r = await W(e), i = (r.body?._meta?.sources ?? []).find((e) => U(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await s.BrewUtil2.pUpdateBrew(r);
}
async function rn(e, t) {
	let { PropOrder: n } = await H("utils-proporder.js"), r = await W(e), i = { _meta: {
		...s.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(s.DataUtil.cleanJson(s.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${s.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function an(e, t, n, r) {
	let i = await W(e), a = s.DataLoader.getPropPage(t), o = s.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], c, l = t;
	for (let e of /* @__PURE__ */ new Set([t, ...o])) {
		let r = (i.body?.[e] ?? []).filter((e) => f(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			c = r[0], l = e;
			break;
		}
	}
	if (c ||= r, !c || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let u = s.MiscUtil.copyFast(i.body._meta), d = c._copy?.source;
	d && u.sources.some((e) => U(e.json, d)) && r && !r._copy && (c = r, l = t);
	let p = {
		_meta: u,
		[l]: [s.DataUtil.cleanJson(s.MiscUtil.copyFast(c))]
	}, m = (await z()).find((e) => e.head === l), h = m && c.id ? i.body[m.body]?.find((e) => U(e?.id, String(c.id))) : void 0;
	return m && h && (p[m.body] = [s.DataUtil.cleanJson(s.MiscUtil.copyFast(h))]), p;
}
async function on() {
	await u();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([H("utils-dataloader/utils-dataloader-const.js"), H("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(s.DataLoader._DATA_TYPE_LOADER_LIST)) {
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
		paths: [...s.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function sn(e, t) {
	let n = await W(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await s.BrewUtil2.pUpdateBrew(n);
}
async function cn(e) {
	await u();
	let t = new Set(Object.keys(s.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function ln(e) {
	await u();
	let t = s.MiscUtil.copyFast(await s.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => U(t?.json, e));
	if (!n) throw Error(`可编辑自制里没有来源 ${e}`);
	let r = Math.round(Date.now() / 1e3), i = { _meta: {
		sources: [n],
		dateAdded: r,
		dateLastModified: r
	} }, a = {}, o = /* @__PURE__ */ new Set(), c = [];
	for (let [n, r] of Object.entries(t.body)) {
		if (n.startsWith("_") || !Array.isArray(r)) continue;
		let s = r.filter((t) => U(t?.source, e));
		if (s.length) {
			i[n] = s, t.body[n] = r.filter((t) => !U(t?.source, e));
			for (let t of s) {
				t.uniqueId && c.push(t.uniqueId);
				let r = t?._copy?.source;
				typeof r == "string" && (U(r, e) ? o.add(n) : (a[n] ??= /* @__PURE__ */ new Set()).add(r));
			}
		}
	}
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), o.size && (i._meta.internalCopies = [...o]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await s.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: c
	};
}
async function un(e, t) {
	let n = await W(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), o = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let s = t.filter((e) => !r.has(JSON.stringify(e)));
		o += t.length - s.length, n.body[e] = s, s.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await s.BrewUtil2.pUpdateBrew(n), {
		removed: o,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var dn = (e) => e.charAt(0).toUpperCase() + e.slice(1), G = (e) => String(e ?? "").toLowerCase(), fn = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function K(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var pn = (e, t, n) => {
	let r = K(e, t);
	return !!r && G(e[r.name]) === G(fn(n, r.name)) && G(e[r.source]) === G(n.source);
};
async function mn(e, t, n, r) {
	let i = await W(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => pn(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: f(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function hn(e) {
	let t = `packUid${dn(e)}`, n = Object.values(s.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function gn(e, t, n, r) {
	await u();
	let i = hn(t), a = r ?? n;
	if (!i || !a) return null;
	let o = await W(e), c = `${t}s`, l = Object.keys(o.body ?? {}).filter((e) => K(a, e)).map((e) => ({
		q: e,
		ent: (o.body[e] ?? []).find((t) => pn(a, e, t))
	})).filter((e) => e.ent), d = l.find((e) => !l.some((t) => t !== e && K(t.ent, e.q)));
	if (d) {
		let e = d.q, a = d.ent, l = (e) => G(typeof e == "string" ? e : e?.[t]), u = n ? G(i(n)) : null, f = (a[c] ?? []).filter((e) => l(e) !== u);
		return r && !f.some((e) => l(e) === G(i(r))) && f.push(i(r)), a[c] = f, await s.BrewUtil2.pUpdateBrew(o), {
			parentProp: e,
			field: c
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var q = (e) => String(e ?? "").toLowerCase();
async function _n(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await u();
	let i = new Set(t.map(q)), a = s.MiscUtil.copyFast(e), o = 0, c = /* @__PURE__ */ new Map(), l = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], u = a?._copy?.source;
		if (!(typeof u != "string" || i.has(q(u)) || n && !s.SourceUtil.isSiteSource(u))) try {
			let n = await s.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [u] } }, s.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = s.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), o++;
			let i = c.get(e) ?? /* @__PURE__ */ new Set();
			i.add(q(u)), c.set(e, i);
		} catch (t) {
			l.push({
				prop: e,
				name: String(a?.name ?? ""),
				reason: t instanceof Error ? t.message : String(t)
			});
		}
	}
	let d = a._meta?.dependencies;
	if (d) {
		let e = new Set([...r, ...Object.values(a._meta?.includes ?? {}).flat()].map(q));
		for (let [t, r] of Object.entries(d)) {
			let i = r.filter((r) => n && (!c.get(t)?.has(q(r)) || e.has(q(r))) || (a[t] ?? []).some((e) => q(e?._copy?.source) === q(r)));
			i.length ? d[t] = i : delete d[t];
		}
		Object.keys(d).length || delete a._meta.dependencies;
	}
	return {
		json: a,
		flattened: o,
		failed: l
	};
}
async function vn(e) {
	let t = await W(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await _n(t.body, n);
	return r.flattened && (t.body = r.json, await s.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function yn(e, t) {
	await u();
	let n = t?._copy?.source;
	if (typeof n != "string") return s.DataUtil.cleanJson(s.MiscUtil.copyFast(t));
	let r = await s.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, s.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return s.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var J = /[㐀-鿿]/, Y = null;
function bn() {
	if (Y) return Y;
	Y = [];
	for (let [e, t] of Object.entries(s.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || Y.push({
			name: e,
			map: t
		});
	}
	let e = s.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && Y.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), Y;
}
function xn() {
	return Object.entries(s.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function Sn(e) {
	let t = xn().flatMap(({ name: t, fn: n }) => {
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
async function Cn(e, t) {
	if (await u(), t === "category") {
		let t = new Map(Object.entries(s.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, s.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? s.Parser.pageCategoryToFull(Number(n)) : s.Parser.getPropDisplayName(e))];
		})));
	}
	let n = bn();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return Sn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => J.test(e))) - Number(Object.values(e.map).some((e) => J.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function wn(e) {
	return await u(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, s);
		return typeof t == "string" ? t : null;
	});
}
async function Tn(e) {
	return await u(), e.map((e) => {
		let t = Array.isArray(e) ? s.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function En(e) {
	await u();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await wn([e.path]))[0] ?? null,
		requirement: async (e) => (await Tn([e.raw]))[0] ?? null,
		render: async (e) => await pe(e.text) || null,
		proficiency: async (e) => s.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Cn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var Dn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function On(e) {
	await u();
	let t = s.RendererMarkdown.get();
	return t._renderString = (e, t) => {
		t[0] += e;
	}, String(t.render({ entries: s.MiscUtil.copyFast(e) }) ?? "").trim();
}
async function kn(e) {
	await u();
	let t = s.MarkdownConverter.getEntries(e), { DiceConvert: n } = await Dn("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var X = (e) => Array.isArray(e) ? e.map(X) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, X(e[t])])) : e, An = (e, t) => JSON.stringify(X(e)) === JSON.stringify(X(t));
function jn(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function Mn(e) {
	let t = await On([e]);
	try {
		let n = s.MarkdownConverter.getEntries(t);
		return n.length === 1 && An(jn(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function Nn(e, t) {
	let n = await kn(e);
	return n.length === 1 && t !== void 0 ? [jn(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Z = null, Pn = !1, Fn = /cache|get/i;
function In() {
	if (Pn) return;
	Pn = !0;
	let e = s.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!Fn.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Z && typeof e[0] == "string" && Z.add(e[0]), n.apply(this, e);
		});
	}
}
function Ln(e) {
	let t = s.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[s.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function Rn() {
	await u(), In(), Z = /* @__PURE__ */ new Set();
}
async function zn() {
	let e = Z ?? /* @__PURE__ */ new Set();
	return Z = null, [...new Set([...e].flatMap(Ln))].sort();
}
async function Bn() {
	await u();
	let e = await s.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, i] of Object.entries(e)) Array.isArray(i) && i.length && (t[n] = r(JSON.stringify(i)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function Vn() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of s.DataLoader._DATA_TYPE_LOADER_LIST) {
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
async function Hn(e) {
	await u();
	let t = await s.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => f(e, t)),
		sources: t.map((e) => m(e))
	};
}
async function Un(e, t, n) {
	return await u(), ((await s.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: s.SourceUtil.getEntitySource(e),
		hash: s.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function Wn(e, t, n) {
	return await u(), s.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function Gn(e) {
	await u();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = o(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = s.Omnidexer.decompressIndex(await s.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = s.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function Kn(e, t) {
	await u();
	let n = s.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await s.ExcludeUtil.pSetList(r), await s.ExcludeUtil._pSave(), s.ExcludeUtil.getList();
}
async function qn(e, t, n) {
	return await u(), s.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function Jn(e, t) {
	return await u(), t.map((t) => f(e, t));
}
async function Yn() {
	return [...s.__trpgFrameErrors];
}
async function Xn() {
	let e = s.__trpgStorageFlush;
	return e ? e() : [];
}
var Zn = {
	frameErrors: Yn,
	init: u,
	loaders: Vn,
	parseProp: Hn,
	corpusList: Un,
	parseCorpus: Wn,
	searchIndexHashes: Gn,
	setSourceExcluded: Kn,
	isExcluded: qn,
	excludedFlags: Ce,
	detail: we,
	search: Te,
	searchIndexDump: Oe,
	searchIndexLoad: ke,
	searchSettings: De,
	englishLocators: Ge,
	englishMatch: Ke,
	variantTemplateNames: qe,
	versionOrder: Je,
	brewCatalog: Ae,
	brewInstalled: je,
	brewStorage: Me,
	brewAddUrl: Ne,
	brewAddSources: Ie,
	brewAddFiles: Le,
	brewDelete: Re,
	brewPull: ze,
	brewCheckUpdates: Ve,
	brewCorpusList: Be,
	brewPackRows: We,
	parseBrewProp: He,
	rawHashes: Jn,
	storageFlush: Xn,
	editionOf: D,
	sourceNames: Xe,
	corpusFile: et,
	brewDocIndex: Qe,
	brewItemsByHash: $e,
	brewRaw: O,
	brewExport: tt,
	fluffOf: nt,
	fluffOfMany: rt,
	excludeList: it,
	editableDoc: k,
	editableEnsureSource: at,
	editablePut: ot,
	editableRemove: dt,
	editableRetargetCopies: ut,
	editableAddDependencies: ft,
	cleanEntity: lt,
	editableExport: ct,
	sourceTaken: st,
	converters: zt,
	converterSample: Bt,
	convertText: Vt,
	entryTemplate: Ut,
	entryTypes: Wt,
	corpusPairs: z,
	rawProp: Gt,
	autoFieldProbe: Xt,
	autoTag: Zt,
	packChildren: mn,
	linkParent: gn,
	packEntity: Qt,
	packPut: $t,
	packRemove: en,
	packRetargetCopies: tn,
	packRenameSource: nn,
	packExport: rn,
	packExportEntry: an,
	authorDataFiles: on,
	packAddDependencies: sn,
	officialSourcesOf: cn,
	editableTake: ln,
	packFixOldCopy: un,
	flattenCopies: _n,
	packFlattenCopies: vn,
	mergeOne: yn,
	valueLabels: Cn,
	authorAt: wn,
	authorTexts: En,
	prerequisiteText: Tn,
	blockMarkdown: Mn,
	markdownBlocks: Nn,
	diceTag: vt,
	diceStats: yt,
	diceRead: bt,
	diceRoll: xt,
	tableRow: Ot,
	tableRoll: Mt,
	tagMeta: _,
	tagRefs: v,
	brewDependencyPreview: Fe,
	brewMergeCheck: Pe,
	sortColumns: ye,
	sortRanks: xe,
	listCells: Se,
	authorFields: ie,
	displayName: fe,
	renderText: pe,
	renderContent: te,
	renderEntity: ue,
	statblockMeta: me,
	tokenPath: Pt,
	extractTables: It,
	directory: ht,
	sourceFiles: mt,
	traceStart: Rn,
	traceTake: zn,
	brewPropPrints: Bn
}, Qn = [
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
], Q = globalThis, $ = new URLSearchParams(location.search).get("frame") ?? "";
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: a,
		type: "result",
		frame: $,
		id: t.id,
		...e
	}, location.origin), r = Zn[t.fn];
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
var $n = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", er = {
	channel: a,
	type: "ready",
	frame: $,
	codeSet: $n,
	authorVersion: typeof Q.VERSION_NUMBER == "string" ? Q.VERSION_NUMBER : null,
	present: Object.fromEntries(Qn.map((e) => [e, Q[e] !== void 0])),
	errors: [...Q.__trpgFrameErrors ?? []]
};
parent.postMessage(er, location.origin);
