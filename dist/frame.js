import { S as e, f as t, n } from "./images-IVrEhrNR.js";
import { s as r, t as i } from "./protocol-C5I08McI.js";
// src/core/yield-budget.ts
function a(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var o = globalThis, s = null;
function c() {
	let e = o.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = o.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = o.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function l() {
	return s ??= (async () => {
		o.Renderer.get().setBaseUrl(""), c(), await o.PrereleaseUtil.pInit(), await o.BrewUtil2.pInit(), await o.ExcludeUtil.pInitialise();
	})(), s;
}
function u(e, t) {
	return e ? e[t] ?? e[o.DataLoader.getPropPage(t)] ?? null : null;
}
function d(e, t) {
	let n = u(o.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function f(e, t) {
	let n = o.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = o.DataLoader.getPropPage(e);
	return !n || !t?.ENG_name || !n[r] ? null : n[r](t);
}
function p(e) {
	return o.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function m(e) {
	let t = o.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function h(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: s, ixNamedSection: c } = o.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: m(n),
		part: {
			chapter: a ?? null,
			section: s ?? null,
			ixNamedSection: c ?? null
		}
	};
}
async function g(e, t) {
	await l();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return h(n, t);
	let r;
	try {
		r = o.Renderer.utils.getTagMeta(n, t);
	} catch {
		return null;
	}
	if (!r) return null;
	let i = r.pageHover ?? r.page, a = r.hashHover ?? r.hash, s = r.sourceHover ?? r.source;
	return {
		tag: n,
		name: String(r.name ?? ""),
		displayText: String(r.displayText ?? r.linkText ?? r.name ?? ""),
		source: s ?? null,
		page: i,
		hash: a,
		props: m(i)
	};
}
async function _(e) {
	await l();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await g(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of o.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = o.Renderer.splitFirstSpace(i.slice(1, -1));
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
function v(e, t) {
	let n = e.href;
	if (n.type === "external") return n.url ? {
		kind: "external",
		url: n.url
	} : null;
	if (n.type !== "internal" || !n.path) return null;
	if (n.hash === o.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(o.HASH_PART_SEP), s = n ?? "";
		try {
			s = decodeURIComponent(s);
		} catch {
			return null;
		}
		return {
			kind: "library",
			meta: h(r === "book.html" ? "@book" : "@adventure", [
				"",
				e,
				t,
				s,
				a
			].join("|"))
		};
	}
	let a = m(r);
	if (!a.length) return null;
	let s = n.hover?.hash ? n.hover.hashPreEncoded : n.hashPreEncoded;
	return {
		kind: "library",
		meta: {
			tag: "",
			name: "",
			displayText: "",
			page: r,
			props: a,
			source: n.hover?.source ?? null,
			hash: s ? i : o.UrlUtil.encodeForHash(i)
		}
	};
}
function y(t, { tables: n = !0 } = {}) {
	let r = o.Renderer.get(), i = e(), a = [], s = [], c = r._renderTable;
	n && (r._renderTable = function(e, t, n, r) {
		let a = s.push(JSON.parse(JSON.stringify(e))) - 1;
		t[0] += `<div data-trpg-table="${i}:${a}">`, c.call(this, e, t, n, r), t[0] += "</div>";
	});
	try {
		return {
			value: r.withPlugin({
				pluginTypes: ["link"],
				fnPlugin: (e, { input: t }) => {
					let n = v(t, r._renderLink_getHref(t));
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
			tables: s
		};
	} finally {
		n && (r._renderTable = c);
	}
}
async function ee(e, { tables: t = !0 } = {}) {
	await l();
	let { value: n, marker: r, links: i, tables: a } = y(() => String(o.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var b = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), te = (e) => Array.isArray(e) ? e.map(b).filter(Boolean).join("、") : b(e), ne = {
	spell: (e) => [["成分", e.components ? o.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? o.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => o.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? o.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? o.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? o.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? o.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? o.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function re(e, t) {
	await l();
	let n = ne[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a } = y(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? te(n) : b(n), o = typeof n == "string" && n.includes(i) ? {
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
		i = Array.from({ length: 20 }, (e, t) => `+${o.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var ie = {
	"bestiary.html": () => Promise.all([o.DataUtil.monster.pPreloadLegendaryGroupsSite(), o.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => o.Renderer.item.pPopulatePropertyAndTypeReference()
}, x = /* @__PURE__ */ new Map();
async function ae(e) {
	let t = ie[e];
	if (!t) return;
	let n = x.get(e);
	n || (n = t().catch((t) => {
		throw x.delete(e), t;
	}), x.set(e, n)), await n;
}
async function S(e) {
	await l(), await ae(o.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function oe(e) {
	let t = o.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (o.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return o.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var se = () => o.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function C(e, t) {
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
async function ce(e, t) {
	await l(), await S(e);
	let n = oe(e);
	if (n) try {
		return C(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return C(se(), t);
}
// src/library/runtime/frame/entry-commands.ts
var le = { itemProperty: (e) => o.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function ue(e, t) {
	await l();
	let n = le[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function de(e) {
	await l();
	let t = o.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function fe(e) {
	await l();
	let t = o.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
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
var pe = (e) => ["js/filter-common.js", `js/filter-${e}.js`], me = /* @__PURE__ */ new Set();
async function he(e) {
	me.has(e) || (me.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function w(e) {
	await l();
	let t = String(o.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of pe(t)) await he(e);
	let n = Object.keys(o).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof o[n] == "function" ? {
		Cls: o[n],
		page: t
	} : null;
}
function ge(e, t) {
	let n = o.UrlUtil.getCurrentPage;
	o.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		o.UrlUtil.getCurrentPage = n;
	}
}
async function _e(e) {
	let t = await w(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function ve(e, t) {
	await S(t);
	let n = [...await o.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await o.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return ge(e.page, () => {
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
async function ye(e, t, n) {
	let r = await w(e);
	if (!r || !(await _e(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: s } = await ve(r, e);
	return ge(r.page, () => {
		let r = {
			_filteredItems: s,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: o.List
		}, c = o.List.prototype.getSortedItems.call(r, { items: [...s] }), l = new Map(s.map((e, t) => [e, t])), u = {};
		return c.forEach((t, n) => {
			let r = d(e, a[l.get(t)]);
			r && !(r in u) && (u[r] = n);
		}), u;
	});
}
async function be(e) {
	let t = await w(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await ve(t, e), a = {};
	return i.forEach((t, i) => {
		let o = d(e, r[i]);
		if (!o || o in a) return;
		let s = [...t.ele?.firstElementChild?.children ?? []].map((e) => String(e.textContent ?? "").replace(/\s+/g, " ").trim());
		a[o] = n.map((e, t) => s[s.length - n.length + t] ?? "");
	}), {
		columns: n,
		cells: a
	};
}
// src/library/runtime/frame/read-commands.ts
function T(e, t, n) {
	let r = p(t);
	return r ? o.DataLoader.getPropPage(e) === o.UrlUtil.PG_ITEMS && o.Renderer.item.isExcluded(t, { hash: n }) ? !0 : o.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function xe(e, t = "site") {
	if (await l(), !o.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await S(e);
	let n = await (t === "brew" ? o.DataLoader.pCacheAndGetAllBrew(e) : o.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], s = a();
	for (let t of n) {
		let n = s();
		n && await n;
		let a = d(e, t);
		r.push(a), i.push(T(e, t, a));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function Se(e, t, n) {
	await l(), await S(e);
	let r = n ? await o.DataLoader.pCacheAndGet(e, n, t) : await o.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await o.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: p(r),
		excluded: T(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: f(e, r)
	};
}
async function Ce(e, t = null) {
	await l();
	let n = t === null ? null : await we(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await o.OmnisearchBacking.pGetResults(o.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: o.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function we() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function Te(e = {}) {
	await l();
	let t = await we();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function Ee() {
	await l();
	let e = o.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function De(e) {
	await l(), o.SearchUtil._initSearchIndex_getFnFold();
	let t = o.OmnisearchBacking;
	return t._searchIndex = o.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function E(e) {
	await l();
	let t = o.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var D = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function Oe() {
	return E(() => o.BrewUtil2.pGetCombinedIndexes());
}
async function ke() {
	return await l(), (await o.BrewUtil2.pGetBrew()).map(D);
}
async function Ae() {
	await l();
	let e = [];
	for (let [t, n] of [["brew", o.BrewUtil2], ["prerelease", o.PrereleaseUtil]]) {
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
async function je(e) {
	let t = await E(() => o.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(D)
	};
}
async function Me() {
	await l();
	let e = o.BrewUtil2, t = await e._LOCK.pLock();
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
async function Ne(e) {
	return await l(), E(async () => {
		let t = o.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
			urlRoot: await t.pGetCustomUrl(),
			isIgnoreNetworkErrors: !0
		}), { available: i, unavailable: a } = t._getBrewDependencySources({
			brewDoc: n,
			brewIndex: r
		}), s = new Set((await t.pGetBrew()).flatMap((e) => (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean)));
		return {
			sources: (n.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
			dependencies: i.map((e) => ({
				source: e,
				file: String(r[e] ?? "").split("/").pop() ?? e,
				installed: s.has(e)
			})),
			unavailable: a
		};
	});
}
async function Pe(e) {
	let t = await E(async () => {
		let t = [], n = [], r = new Set((await o.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await o.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await o.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await o.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await o.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
			notFound: [...t, ...n]
		};
	});
	return {
		errors: t.errors,
		value: {
			added: t.value.added.map(D),
			notFound: t.value.notFound
		}
	};
}
async function Fe(e) {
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
	let r = await E(async () => {
		let [e, t] = n.segregate((e) => o.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await o.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await o.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(D),
			notJson: t
		}
	};
}
async function Ie(e) {
	return E(async () => {
		let t = new Set(e), n = (await o.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await o.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function Le(e = null) {
	let t = await E(async () => {
		let t = e ? (await o.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return o.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(D)
	};
}
async function Re(e, t) {
	return await l(), ((await o.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: o.SourceUtil.getEntitySource(e),
		hash: o.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function ze(e = null) {
	return E(async () => {
		let t = o.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await o.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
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
async function Be(e) {
	await l(), await S(e);
	let t = await o.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => d(e, t)),
		sources: t.map((e) => p(e))
	};
}
function Ve(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = d("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: p(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = d("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function He(e) {
	await l();
	let t = {};
	for (let n of new Set(o.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (o.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === o.UrlUtil.PG_ITEMS || r === o.UrlUtil.PG_RACES ? o.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let s = new Set(e[n] ?? []);
			if (i && r === o.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => o.UrlUtil.URL_TO_HASH_BUILDER[e] === o.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) s.add(n);
			await S(n);
			let c = (await o.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = d(n, t);
				return !r || !Ve(n, t, r, s, e) ? [] : [{
					hash: r,
					item: t,
					source: p(t),
					excluded: T(n, t, r)
				}];
			});
			c.length && (t[n] = c);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function Ue(e) {
	await l();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new o.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: o.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of o.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await o.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await o.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of o.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await o.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function We(e) {
	await l();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = o.DataUtil.loadRawJSON(e), t.set(e, n)), n;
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
		let i = t.locator, a = i ? o.Omnidexer.getProperty(e, i.prop) : null, s = (e) => e?.name === i.name && (i.source == null || e.source === i.source), c = a?.filter((e) => e.source === i.source && e.page === i.page) || [], l = null, u = a?.filter(s) ?? [], f = u.length > 1 && a?.length === i.count && u.includes(a[i.ix]) ? a[i.ix] : u[0];
		f ? l = "name" : (f = Object.values(e).filter(Array.isArray).flat().find(s)) ? l = "name-any-array" : (f = a?.length === i.count ? a[i.ix] : null) ? l = "position" : (f = c[i.ixSourcePage]) && (l = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: f ? d(i.prop, f) : null,
			enSource: f ? p(f) : null,
			via: l
		});
	}
	return r;
}
async function Ge() {
	return await l(), ((await o.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function Ke(e) {
	await l();
	let t = {};
	for (let n of e) {
		let e = await o.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = d(n, r);
			if (!e) continue;
			let i = o.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => d(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var qe = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function O(e) {
	await l();
	let n = {}, r = await o.BrewUtil2.pGetBrew();
	for (let i of e) n[i] = o.BrewUtil2.hasSourceJson(i) && t(r, i) ? {
		classic: null,
		basis: "brew-meta"
	} : o.BrewUtil2.hasSourceJson(i) || o.PrereleaseUtil.hasSourceJson(i) ? {
		classic: !!o.SourceUtil.isClassicSource(i),
		basis: "brew-meta"
	} : o.Parser.sourceJsonToDate(i) ? {
		classic: !!o.SourceUtil.isClassicSource(i),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return n;
}
async function Je(e) {
	return await l(), Object.fromEntries(e.map((e) => [e, {
		full: o.Parser.sourceJsonToFull(e),
		abv: o.Parser.sourceJsonToAbv(e)
	}]));
}
var Ye = (e) => {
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
			hash: d(t, n)
		});
	}
	return t;
};
async function Xe() {
	return await l(), (await o.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? d(e, t) : null)])),
		requires: Ye(e.body)
	}));
}
async function Ze(e = null) {
	await l();
	let t = await o.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function Qe(e) {
	await l();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await S(n), await o.DataLoader.pCacheAndGetAllBrew(n);
		let e = await o.DataLoader.pCacheAndGetHash(n, r);
		e && ((await o.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function $e(e, t) {
	return await l(), `data/${e}/${e}-${o.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function et(e) {
	let t = (await Ze([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function tt(e, t) {
	await l();
	try {
		return {
			fluff: await o.Renderer.utils.pGetProxyFluff({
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
async function nt(e, t) {
	await l();
	let n = {}, r = a();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = d(e, i);
		if (a) try {
			n[a] = {
				fluff: await o.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: f(e, i)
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
async function rt() {
	return await l(), o.ExcludeUtil.getList();
}
async function k() {
	return await l(), o.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function it(e) {
	return ((await k()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await o.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await k()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function at(e, t) {
	await l();
	let n = t.uniqueId ? ((await o.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? o.CryptUtil.uid()
	};
	return await o.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: d(e, r),
		previousHash: n ? d(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? o.MiscUtil.copyFast(n) : null
	};
}
async function ot(e) {
	await l();
	let t = e.toLowerCase();
	return Object.keys(o.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!o.BrewUtil2.hasSourceJson(e) || !!o.PrereleaseUtil.hasSourceJson(e);
}
async function st(e, t) {
	await l();
	let { PropOrder: n } = await qe("utils-proporder.js"), r = await k(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let s = Math.round(Date.now() / 1e3), c = { _meta: {
		sources: [o.MiscUtil.copyFast(a)],
		dateAdded: s,
		dateLastModified: s,
		edition: t
	} }, u = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			c[e] = r.map((t) => n.getOrdered(o.DataUtil.cleanJson(o.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (u[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(u).length && (c._meta.dependencies = Object.fromEntries(Object.entries(u).map(([e, t]) => [e, [...t]]))), {
		filename: `${o.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: c
	};
}
async function ct(e) {
	return await l(), o.DataUtil.cleanJson(o.MiscUtil.copyFast(e));
}
async function lt(e, t, n) {
	await l();
	let r = o.MiscUtil.copyFast(await k()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await o.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function ut(e, t) {
	await l();
	let n = ((await o.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => o.MiscUtil.copyFast(e));
	return await o.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function dt(e) {
	let t = o.MiscUtil.copyFast(await k()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await o.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var ft = (e) => e instanceof Error ? e.message : String(e);
async function pt() {
	await l();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of o.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = o.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => o.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function mt(e) {
	await l();
	let t = [];
	for (let n of e) try {
		let e = (await o.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => $e(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: ft(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => o.SourceUtil.getEntitySource(e))))], r = n.length ? await O(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: o.Parser.sourceJsonToFull(e),
		abv: o.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: o.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await pt()
	};
}
// src/library/runtime/frame/dice-commands.ts
var ht = (e) => o.Renderer.dice.lang.getTree3(e)?.tree ?? null, gt = (e) => e.replace(/<[^>]+>/g, "");
async function _t(e, t) {
	return await l(), o.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function vt(e) {
	await l();
	let t = ht(e);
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
async function yt(e) {
	if (await l(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!o.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: gt(e instanceof Error ? e.message : String(e))
		};
	}
	let t = o.Renderer.dice.tk, n = o.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, s = 0;
	for (; s < n.length;) {
		let e = 1;
		if (n[s] === t.ADD || n[s] === t.SUB) e = n[s] === t.SUB ? -1 : 1, s++;
		else if (s > 0) return {
			ok: !0,
			simple: !1
		};
		let o = r(n[s]);
		if (n[s] === t.DICE || n[s + 1] === t.DICE) {
			let a = n[s] === t.DICE ? s : s + 1, c = r(n[a + 1]);
			if (c === null) return {
				ok: !0,
				simple: !1
			};
			i.push({
				count: a === s ? 1 : o ?? 0,
				sides: c,
				sign: e
			}), s = a + 2;
		} else if (o !== null) a += e * o, s++;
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
async function bt(e, t) {
	await l();
	let n = ht(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = o.RollerUtil._randomise, i = [], a = null;
	o.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: s } = e;
		if (n > s) return 0;
		if (n === s) return s;
		if (!t) {
			let t = r.call(o.RollerUtil, e);
			return i.push({
				min: n,
				max: s,
				value: t
			}), t;
		}
		if (i.length >= t.length) throw a = {
			min: n,
			max: s
		}, Error("KERNEL_NEEDS_DICE");
		let c = t[i.length];
		if (!Number.isInteger(c) || c < n || c > s) throw Error(`骰点 ${c} 不在 ${n}～${s} 之间`);
		return i.push({
			min: n,
			max: s,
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
		o.RollerUtil._randomise = r;
	}
}
// src/library/table-roll.ts
var xt = "#\\$prompt_number:?([^$]*)\\$#", A = (e, t) => {
	let n = Number(e);
	return e !== void 0 && e !== "" && Number.isFinite(n) ? n : t;
};
function St(e, t = xt) {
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
function Ct(e, t, n = xt) {
	let r = St(e, n);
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
		return Array.isArray(i) ? o.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === o.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function Ot(e, t) {
	await l();
	let n = o.Renderer.table.getAutoConvertedRollMode(e);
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
	let t = o.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = o.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? o.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function j(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => j(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => j(e, t)), t;
}
function At(e) {
	let t = [];
	for (let n of j(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = o.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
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
	await l();
	let n = o.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = kt(e);
	if (!r) return { status: "not-rollable" };
	let i = o.Renderer.dice.RE_PROMPT.source, a = wt(r).map((e) => ({
		formula: e,
		prompts: St(e, i)
	}));
	if (a.length > 1 && t.formulaIndex === void 0) return {
		status: "choose",
		options: a
	};
	let s = a[t.formulaIndex ?? 0];
	if (!s) return {
		status: "error",
		error: `没有第 ${t.formulaIndex} 种骰式`
	};
	let c = s.formula;
	if (s.prompts.length) {
		if (!t.promptValues) return {
			status: "needs-input",
			formula: c,
			prompts: s.prompts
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
	let u = Dt(e, n), d = !!e.isNameGenerator, f = o.Renderer.table.getHeaderRowMetas(e), p = d ? (f?.at(-1)?.length ?? 1) - 1 : 1, m = t.points ? [...t.points] : void 0, h = async (e) => {
		let t = await bt(e, m);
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
		let r = Tt(u, n.total), i = r === null ? [] : Et((e.rows ?? [])[r]).slice(1);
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
	await l();
	let r = Nt[e];
	if (!r || !o.Renderer[r]?.getTokenUrl || !o.Renderer.generic.hasToken(t)) return null;
	let i = o.Renderer[r].getTokenUrl(t);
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
	await l();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await Ft(), a = t ?? await o.DataLoader.pCacheAndGetAllSite(e) ?? [], s = [], c = [];
	for (let t of a) {
		let a = d(e, t);
		if (a) try {
			let o = new i({ isRequireIncludes: !1 }), l = t.source ?? n, u = {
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
					state: o,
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
			if (!o._tables.length) continue;
			let d = o._tables;
			o.getStacks().table.forEach((e, r) => s.push({
				parentHash: a,
				parentName: String(t.name ?? ""),
				parentSource: p(t) ?? n,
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
		tables: s,
		skipped: c
	};
}
// src/library/runtime/frame/entry-types-commands.ts
var M = (e) => import(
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
var N = null;
function P() {
	return N ??= (async () => {
		await l();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: s }, { ConverterItem: c }, { RaceTraitTag: u }, { InstrumentBaseItemTag: d }] = await Promise.all([
			M("converter/converterutils-tags.js"),
			M("converter/converterutils-entries.js"),
			M("converter/converterutils-creature.js"),
			M("converter/converter-item.js"),
			M("converter/converterutils-race.js"),
			M("converter/converterutils-item.js")
		]), [f, p, m, h, g, _] = await Promise.all([
			o.DataUtil.spell.pLoadAll(),
			o.Renderer.item.pBuildList(),
			o.DataUtil.item.loadRawJSON(),
			o.DataUtil.legendaryGroup.pLoadAll(),
			o.DataUtil.class.loadJSON(),
			o.BrewUtil2.pGetBrewProcessed()
		]), v = p.filter((e) => !e._isItemGroup);
		s.init(f), c.init(v, g), r.init(v), t.init({
			legendaryGroups: h,
			spells: f
		}), await n.pInit({ spells: f }), u.init({ itemsRaw: m }), a.init({ items: p }), i.init({ items: p }), await e.pInit({ conditionsBrew: _.condition }), d.init({ items: v });
	})(), N.catch(() => {
		N = null;
	}), N;
}
var F = null;
function I() {
	return F ??= (async () => {
		await l();
		let e = await o.DataUtil.loadJSON(`${o.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await Lt("converter.js", "converter", /.ConverterUi$/)) {
			let a = (await M(i))[r];
			typeof a == "function" && n.push(new a({
				ui: t,
				converterData: e
			}));
		}
		return n;
	})(), F.catch(() => {
		F = null;
	}), F;
}
var L = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function Rt() {
	return (await I()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!L(e, t))
	}));
}
async function zt(e, t, n) {
	let r = (await I()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), L(r, t)) : null;
}
async function Bt(e, t, n, r) {
	let i = (await I()).find((t) => t.converterId === e);
	if (!i) throw Error(`作者没有这个转换器：${e}`);
	if (!i._modes.includes(t)) throw Error(`作者的 ${e} 转换器不支持这种格式：${t}（支持 ${i._modes.join("、")}）`);
	await P(), Object.assign(i._state, {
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
function Vt() {
	return R ??= (async () => {
		await l();
		let e = [];
		for (let { cls: t, file: n } of await Lt("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
			let r = (await M(n))[t];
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
async function Ht(e) {
	let t = (await Vt()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function z() {
	return await l(), Object.values(o.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function Ut() {
	await l();
	let e = o.UrlUtil, t = await z(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await Vt()).map((e) => e.prop)), a = await Rt(), s = (e) => {
		let t = o.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? s(t);
		return {
			prop: t,
			name: String(o.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function Wt(e) {
	await l();
	let t = o.UrlUtil, n = o.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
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
var Gt = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), Kt = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function B(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await Kt(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function qt(e) {
	let t = (await I()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await B("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await B(r)).get(n);
	if (!i) return [];
	let a = (await Gt(i))[n], o = await B(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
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
			let n = (await Gt(t))[e[1]], r = `${e[1]}.${e[2]}`;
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
var V = () => void 0, Jt = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? r([...e].map(String).sort()) === r([...t].map(String).sort()) : r(e) === r(t);
};
async function Yt(e, t, n, r) {
	await l();
	let i = await qt(e);
	if (!i.length) return {
		calls: [],
		fields: {}
	};
	await P();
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
		r.tried++, n[t] !== void 0 && Jt(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function Xt(e, t, n, r) {
	await l();
	let i = await qt(e);
	if (!i.length || !n.length) return {};
	await P();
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
	await l();
	let t = (await o.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return o.MiscUtil.copyFast(t);
}
async function Zt(e, t, n) {
	let r = ((await W(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && d(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? o.CryptUtil.uid()
		},
		hash: d(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function Qt(e, t, n, r = {}) {
	let i = await W(e), a = i.body[t] ??= [], s = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	s < 0 && r.replaceHash && (s = a.findIndex((e) => !e?.uniqueId && d(t, e) === r.replaceHash)), s < 0 && r.replaceId && (s = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let c = s >= 0 ? o.MiscUtil.copyFast(a[s]) : null, l = {
		...n,
		uniqueId: n.uniqueId ?? o.CryptUtil.uid()
	};
	return s >= 0 ? a[s] = l : a.push(l), await o.BrewUtil2.pUpdateBrew(i), {
		uniqueId: l.uniqueId,
		hash: d(t, l),
		previousHash: c ? d(t, c) : null,
		previous: c ? {
			name: String(c.name ?? ""),
			source: String(c.source ?? "")
		} : null,
		previousEntity: c
	};
}
async function $t(e, t, n, r = {}) {
	let i = await W(e), a = i.body?.[t] ?? [], s = new Set(n), c = new Set(r.hashes ?? []), l = new Set((r.ids ?? []).map((e) => e.toLowerCase())), u = (e) => s.has(e?.uniqueId) || c.size > 0 && c.has(d(t, e) ?? "") || l.size > 0 && l.has(String(e?.id ?? "").toLowerCase()), f = a.filter(u).map((e) => ({
		...o.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? o.CryptUtil.uid()
	}));
	return f.length ? (i.body[t] = a.filter((e) => !u(e)), await o.BrewUtil2.pUpdateBrew(i), f) : [];
}
async function en(e, t, n, r) {
	let i = await W(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && U(t.name, n.name) && U(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await o.BrewUtil2.pUpdateBrew(i), a;
}
async function tn(e, t, n) {
	let r = await W(e), i = (r.body?._meta?.sources ?? []).find((e) => U(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await o.BrewUtil2.pUpdateBrew(r);
}
async function nn(e, t) {
	let { PropOrder: n } = await H("utils-proporder.js"), r = await W(e), i = { _meta: {
		...o.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(o.DataUtil.cleanJson(o.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${o.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function rn(e, t, n, r) {
	let i = await W(e), a = o.DataLoader.getPropPage(t), s = o.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], c, l = t;
	for (let e of /* @__PURE__ */ new Set([t, ...s])) {
		let r = (i.body?.[e] ?? []).filter((e) => d(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			c = r[0], l = e;
			break;
		}
	}
	if (c ||= r, !c || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let u = o.MiscUtil.copyFast(i.body._meta), f = c._copy?.source;
	f && u.sources.some((e) => U(e.json, f)) && r && !r._copy && (c = r, l = t);
	let p = {
		_meta: u,
		[l]: [o.DataUtil.cleanJson(o.MiscUtil.copyFast(c))]
	}, m = (await z()).find((e) => e.head === l), h = m && c.id ? i.body[m.body]?.find((e) => U(e?.id, String(c.id))) : void 0;
	return m && h && (p[m.body] = [o.DataUtil.cleanJson(o.MiscUtil.copyFast(h))]), p;
}
async function an() {
	await l();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([H("utils-dataloader/utils-dataloader-const.js"), H("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(o.DataLoader._DATA_TYPE_LOADER_LIST)) {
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
		paths: [...o.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function on(e, t) {
	let n = await W(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await o.BrewUtil2.pUpdateBrew(n);
}
async function sn(e) {
	await l();
	let t = new Set(Object.keys(o.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function cn(e) {
	await l();
	let t = o.MiscUtil.copyFast(await o.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => U(t?.json, e));
	if (!n) throw Error(`可编辑自制里没有来源 ${e}`);
	let r = Math.round(Date.now() / 1e3), i = { _meta: {
		sources: [n],
		dateAdded: r,
		dateLastModified: r
	} }, a = {}, s = /* @__PURE__ */ new Set(), c = [];
	for (let [n, r] of Object.entries(t.body)) {
		if (n.startsWith("_") || !Array.isArray(r)) continue;
		let o = r.filter((t) => U(t?.source, e));
		if (o.length) {
			i[n] = o, t.body[n] = r.filter((t) => !U(t?.source, e));
			for (let t of o) {
				t.uniqueId && c.push(t.uniqueId);
				let r = t?._copy?.source;
				typeof r == "string" && (U(r, e) ? s.add(n) : (a[n] ??= /* @__PURE__ */ new Set()).add(r));
			}
		}
	}
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), s.size && (i._meta.internalCopies = [...s]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await o.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: c
	};
}
async function ln(e, t) {
	let n = await W(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), s = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let o = t.filter((e) => !r.has(JSON.stringify(e)));
		s += t.length - o.length, n.body[e] = o, o.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await o.BrewUtil2.pUpdateBrew(n), {
		removed: s,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var un = (e) => e.charAt(0).toUpperCase() + e.slice(1), G = (e) => String(e ?? "").toLowerCase(), dn = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function K(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var fn = (e, t, n) => {
	let r = K(e, t);
	return !!r && G(e[r.name]) === G(dn(n, r.name)) && G(e[r.source]) === G(n.source);
};
async function pn(e, t, n, r) {
	let i = await W(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => fn(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: d(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function mn(e) {
	let t = `packUid${un(e)}`, n = Object.values(o.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function hn(e, t, n, r) {
	await l();
	let i = mn(t), a = r ?? n;
	if (!i || !a) return null;
	let s = await W(e), c = `${t}s`, u = Object.keys(s.body ?? {}).filter((e) => K(a, e)).map((e) => ({
		q: e,
		ent: (s.body[e] ?? []).find((t) => fn(a, e, t))
	})).filter((e) => e.ent), d = u.find((e) => !u.some((t) => t !== e && K(t.ent, e.q)));
	if (d) {
		let e = d.q, a = d.ent, l = (e) => G(typeof e == "string" ? e : e?.[t]), u = n ? G(i(n)) : null, f = (a[c] ?? []).filter((e) => l(e) !== u);
		return r && !f.some((e) => l(e) === G(i(r))) && f.push(i(r)), a[c] = f, await o.BrewUtil2.pUpdateBrew(s), {
			parentProp: e,
			field: c
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var q = (e) => String(e ?? "").toLowerCase();
async function gn(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await l();
	let i = new Set(t.map(q)), a = o.MiscUtil.copyFast(e), s = 0, c = /* @__PURE__ */ new Map(), u = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], l = a?._copy?.source;
		if (!(typeof l != "string" || i.has(q(l)) || n && !o.SourceUtil.isSiteSource(l))) try {
			let n = await o.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [l] } }, o.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = o.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), s++;
			let i = c.get(e) ?? /* @__PURE__ */ new Set();
			i.add(q(l)), c.set(e, i);
		} catch (t) {
			u.push({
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
		flattened: s,
		failed: u
	};
}
async function _n(e) {
	let t = await W(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await gn(t.body, n);
	return r.flattened && (t.body = r.json, await o.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function vn(e, t) {
	await l();
	let n = t?._copy?.source;
	if (typeof n != "string") return o.DataUtil.cleanJson(o.MiscUtil.copyFast(t));
	let r = await o.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, o.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return o.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var J = /[㐀-鿿]/, Y = null;
function yn() {
	if (Y) return Y;
	Y = [];
	for (let [e, t] of Object.entries(o.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || Y.push({
			name: e,
			map: t
		});
	}
	let e = o.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && Y.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), Y;
}
function bn() {
	return Object.entries(o.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function xn(e) {
	let t = bn().flatMap(({ name: t, fn: n }) => {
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
async function Sn(e, t) {
	if (await l(), t === "category") {
		let t = new Map(Object.entries(o.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, o.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? o.Parser.pageCategoryToFull(Number(n)) : o.Parser.getPropDisplayName(e))];
		})));
	}
	let n = yn();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return xn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => J.test(e))) - Number(Object.values(e.map).some((e) => J.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function Cn(e) {
	return await l(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, o);
		return typeof t == "string" ? t : null;
	});
}
async function wn(e) {
	return await l(), e.map((e) => {
		let t = Array.isArray(e) ? o.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function Tn(e) {
	await l();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await Cn([e.path]))[0] ?? null,
		requirement: async (e) => (await wn([e.raw]))[0] ?? null,
		render: async (e) => await de(e.text) || null,
		proficiency: async (e) => o.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Sn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var En = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function Dn(e) {
	await l();
	let t = o.RendererMarkdown.get();
	t._renderString = (e, t) => {
		t[0] += e;
	};
	try {
		return String(t.render({ entries: o.MiscUtil.copyFast(e) }) ?? "").trim();
	} finally {
		delete t._renderString;
	}
}
async function On(e) {
	return await l(), String(o.RendererMarkdown.get().render({ entries: o.MiscUtil.copyFast(e) }) ?? "").trim();
}
var kn = (e) => !!e && typeof e == "object" && !Array.isArray(e) && typeof e.name == "string" && !!e.name, An = (e) => {
	if (kn(e)) return String(e.name);
	let t = e && typeof e == "object" && Array.isArray(e.entries) ? e.entries.find(kn) : null;
	return t ? String(t.name) : null;
};
async function jn(e, t) {
	await l(), await S(e);
	let n = o.MiscUtil.copyFast(t), r = o.RendererMarkdown.exporting;
	if (!o.RendererMarkdown.hover.getFnRenderCompact(e)) {
		console.debug(`[trpg-assistant] 作者没有「${e}」的 Markdown 整条渲染，用通用正文`);
		let t = String(o.RendererMarkdown.get().render({ entries: n.entries ?? [] }) ?? "").trim(), r = [n.name ? `## ${n.name}` : "", t].filter(Boolean).join("\n\n");
		return {
			whole: r,
			body: r,
			pieces: null,
			fluff: null
		};
	}
	let i = o.RendererMarkdown.generic, a = i.getCompactRenderedString, s = null;
	i.getCompactRenderedString = function(e, t = {}) {
		return !s && e && e.name === n.name && Array.isArray(e.entries) && (s = e.entries.map((e) => ({
			name: An(e),
			level: e && typeof e == "object" && typeof e.level == "number" ? e.level : null,
			text: o.RendererMarkdown.utils.getNormalizedNewlines(i.getRenderedSubEntry(e, t)).trim()
		}))), a.call(this, e, t);
	};
	let c = "", u;
	try {
		u = String(await r.pGetMarkdownDoc({
			ents: [n],
			prop: e,
			isIncludeFluff: !0,
			pageBreakMode: r.PAGE_BREAK_MODE__NONE,
			pFnGetFluff: async (t) => {
				let n = await o.Renderer.utils.pGetProxyFluff({
					entity: t,
					prop: e
				});
				return c = (n?.entries || []).map((e) => o.RendererMarkdown.get().render(e)).join("\n\n"), n;
			}
		}) ?? "").trim();
	} finally {
		i.getCompactRenderedString = a;
	}
	let d = c ? String(o.RendererMarkdown.get().render(`## ${n.name}\n\n${c}`) ?? "").trim() : "", f = !!d && u.endsWith(d);
	return d && !f && console.warn(`[trpg-assistant] 「${n.name}」的描述没在整条文字末尾找到，描述不单独成块`), {
		whole: u,
		body: f ? u.slice(0, u.length - d.length).trim() : u,
		pieces: s,
		fluff: f ? d : null
	};
}
async function Mn(e) {
	await l();
	let t = o.MarkdownConverter.getEntries(e), { DiceConvert: n } = await En("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var X = (e) => Array.isArray(e) ? e.map(X) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, X(e[t])])) : e, Nn = (e, t) => JSON.stringify(X(e)) === JSON.stringify(X(t));
function Z(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function Pn(e) {
	let t = await Dn([e]);
	try {
		let n = o.MarkdownConverter.getEntries(t);
		return n.length === 1 && Nn(Z(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function Fn(e, t) {
	let n = await Mn(e);
	return n.length === 1 && t !== void 0 ? [Z(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Q = null, In = !1, Ln = /cache|get/i;
function Rn() {
	if (In) return;
	In = !0;
	let e = o.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!Ln.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Q && typeof e[0] == "string" && Q.add(e[0]), n.apply(this, e);
		});
	}
}
function zn(e) {
	let t = o.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[o.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function Bn() {
	await l(), Rn(), Q = /* @__PURE__ */ new Set();
}
async function Vn() {
	let e = Q ?? /* @__PURE__ */ new Set();
	return Q = null, [...new Set([...e].flatMap(zn))].sort();
}
function Hn(e) {
	let t = -2128831035, n = -1756908916;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 2246822519);
	}
	return `${(t >>> 0).toString(16)}${(n >>> 0).toString(16)}:${e.length}`;
}
async function Un() {
	await l();
	let e = await o.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, r] of Object.entries(e)) Array.isArray(r) && r.length && (t[n] = Hn(JSON.stringify(r)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function Wn() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of o.DataLoader._DATA_TYPE_LOADER_LIST) {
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
async function Gn(e) {
	await l();
	let t = await o.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => d(e, t)),
		sources: t.map((e) => p(e))
	};
}
async function Kn(e, t, n) {
	return await l(), ((await o.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: o.SourceUtil.getEntitySource(e),
		hash: o.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function qn(e, t, n) {
	return await l(), o.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function Jn(e) {
	await l();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = a(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = o.Omnidexer.decompressIndex(await o.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = o.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function Yn(e, t) {
	await l();
	let n = o.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await o.ExcludeUtil.pSetList(r), await o.ExcludeUtil._pSave(), o.ExcludeUtil.getList();
}
async function Xn(e, t, n) {
	return await l(), o.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function Zn(e, t) {
	return await l(), t.map((t) => d(e, t));
}
async function Qn() {
	return [...o.__trpgFrameErrors];
}
async function $n() {
	let e = o.__trpgStorageFlush;
	return e ? e() : [];
}
var er = {
	frameErrors: Qn,
	init: l,
	loaders: Wn,
	parseProp: Gn,
	corpusList: Kn,
	parseCorpus: qn,
	searchIndexHashes: Jn,
	setSourceExcluded: Yn,
	isExcluded: Xn,
	excludedFlags: xe,
	detail: Se,
	search: Ce,
	searchIndexDump: Ee,
	searchIndexLoad: De,
	searchSettings: Te,
	englishLocators: Ue,
	englishMatch: We,
	variantTemplateNames: Ge,
	versionOrder: Ke,
	brewCatalog: Oe,
	brewInstalled: ke,
	brewStorage: Ae,
	brewAddUrl: je,
	brewAddSources: Pe,
	brewAddFiles: Fe,
	brewDelete: Ie,
	brewPull: Le,
	brewCheckUpdates: ze,
	brewCorpusList: Re,
	brewPackRows: He,
	parseBrewProp: Be,
	rawHashes: Zn,
	storageFlush: $n,
	editionOf: O,
	sourceNames: Je,
	corpusFile: $e,
	brewDocIndex: Xe,
	brewItemsByHash: Qe,
	brewRaw: Ze,
	brewExport: et,
	fluffOf: tt,
	fluffOfMany: nt,
	excludeList: rt,
	editableDoc: k,
	editableEnsureSource: it,
	editablePut: at,
	editableRemove: ut,
	editableRetargetCopies: lt,
	editableAddDependencies: dt,
	cleanEntity: ct,
	editableExport: st,
	sourceTaken: ot,
	converters: Rt,
	converterSample: zt,
	convertText: Bt,
	entryTemplate: Ht,
	entryTypes: Ut,
	corpusPairs: z,
	rawProp: Wt,
	autoFieldProbe: Yt,
	autoTag: Xt,
	packChildren: pn,
	linkParent: hn,
	packEntity: Zt,
	packPut: Qt,
	packRemove: $t,
	packRetargetCopies: en,
	packRenameSource: tn,
	packExport: nn,
	packExportEntry: rn,
	authorDataFiles: an,
	packAddDependencies: on,
	officialSourcesOf: sn,
	editableTake: cn,
	packFixOldCopy: ln,
	flattenCopies: gn,
	packFlattenCopies: _n,
	mergeOne: vn,
	valueLabels: Sn,
	authorAt: Cn,
	authorTexts: Tn,
	prerequisiteText: wn,
	blockMarkdown: Pn,
	markdownBlocks: Fn,
	aiMarkdown: jn,
	aiEntries: On,
	diceTag: _t,
	diceStats: vt,
	diceRead: yt,
	diceRoll: bt,
	tableRow: Ot,
	tableRoll: Mt,
	tagMeta: g,
	tagRefs: _,
	brewDependencyPreview: Ne,
	brewMergeCheck: Me,
	sortColumns: _e,
	sortRanks: ye,
	listCells: be,
	authorFields: re,
	displayName: ue,
	renderText: de,
	renderContent: ee,
	renderEntity: ce,
	statblockMeta: fe,
	tokenPath: Pt,
	extractTables: It,
	directory: mt,
	sourceFiles: pt,
	traceStart: Bn,
	traceTake: Vn,
	brewPropPrints: Un
}, tr = [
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
], $ = globalThis, nr = new URLSearchParams(location.search).get("frame") ?? "";
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: i,
		type: "result",
		frame: nr,
		id: t.id,
		...e
	}, location.origin), r = er[t.fn];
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
var rr = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", ir = {
	channel: i,
	type: "ready",
	frame: nr,
	codeSet: rr,
	authorVersion: typeof $.VERSION_NUMBER == "string" ? $.VERSION_NUMBER : null,
	present: Object.fromEntries(tr.map((e) => [e, $[e] !== void 0])),
	errors: [...$.__trpgFrameErrors ?? []]
};
parent.postMessage(ir, location.origin);
