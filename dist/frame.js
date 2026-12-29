import { r as e } from "./__vite-browser-external-VjcEsiHP.js";
import { V as t, j as n, n as r, t as i, x as a } from "./corpus-shape-DlTh_6hU.js";
import { s as o, t as s } from "./protocol-C5I08McI.js";
import { _ as c, b as l, c as u, d, f, l as p, m, n as ee, u as h, x as g } from "./rolltable-BQdU-1sN.js";
import { t as _ } from "./item-property-template-BEwQai-W.js";
// src/core/yield-budget.ts
function v(e = 16) {
	let t = performance.now();
	return () => {
		if (!(performance.now() - t < e)) return new Promise((e) => setTimeout(() => {
			t = performance.now(), e();
		}, 0));
	};
}
// src/library/runtime/frame/author.ts
var y = globalThis, b = null;
function x() {
	let e = y.UrlUtil.URL_TO_HASH_BUILDER;
	for (let [t, n] of Object.entries(e)) {
		let r = y.DataUtil[t];
		if (r?._PAGE !== null || typeof r.pMergeCopy != "function") continue;
		let i = y.DataLoader.getPropPage(t);
		i && typeof n == "function" && n === e[i] && (r._PAGE = i);
	}
}
function S() {
	return b ??= (async () => {
		_(y.Renderer), y.Renderer.get().setBaseUrl(""), x(), await y.PrereleaseUtil.pInit(), await y.BrewUtil2.pInit(), await y.ExcludeUtil.pInitialise();
	})(), b;
}
function te(e, t) {
	return e ? e[t] ?? e[y.DataLoader.getPropPage(t)] ?? null : null;
}
function C(e, t) {
	let n = te(y.UrlUtil.URL_TO_HASH_BUILDER, e);
	try {
		return n ? n(t) : null;
	} catch {
		return null;
	}
}
function ne(e, t) {
	let n = y.UrlUtil.URL_TO_ENG_HASH_BUILDER, r = y.DataLoader.getPropPage(e);
	if (!n || !t?.ENG_name || !n[r]) return null;
	let i = n[r](t);
	return typeof i == "string" ? i : null;
}
function w(e) {
	return y.SourceUtil.getEntitySource(e) ?? null;
}
// src/library/runtime/frame/tag-commands.ts
function T(e) {
	let t = y.DataLoader._PROP_TO_HASH_PAGE, n = Object.entries(t).filter(([, t]) => t === e).map(([e]) => e);
	return n.length ? n : Object.keys(t).filter((t) => t.toLowerCase() === e.toLowerCase());
}
function re(e, t) {
	let n = e === "@book" ? "book.html" : "adventure.html", { displayText: r, id: i, ixChapter: a, sectionName: o, ixNamedSection: s } = y.UidUtil.unpackUidAdventureBook(t);
	return {
		tag: e,
		name: String(r ?? i ?? ""),
		displayText: String(r ?? i ?? ""),
		source: i ?? null,
		page: n,
		hash: String(i ?? "").toLowerCase(),
		props: T(n),
		part: {
			chapter: a ?? null,
			section: o ?? null,
			ixNamedSection: s ?? null
		}
	};
}
async function ie(e, t) {
	await S();
	let n = e.startsWith("@") ? e : `@${e}`;
	if (n === "@book" || n === "@adventure") return re(n, t);
	let r;
	try {
		r = y.Renderer.utils.getTagMeta(n, t);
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
		props: T(i)
	};
}
async function ae(e) {
	await S();
	let t = /* @__PURE__ */ new Map(), n = async (e, n) => {
		let r = `${e} ${n}`, i = t.get(r);
		if (!i) {
			let a = await ie(e, n);
			i = a && a.hash ? a.props.map((e) => `${e}|${a.hash}`) : [], t.set(r, i);
		}
		return i;
	}, r = async (e, t) => {
		if (e.includes("{@")) for (let i of y.Renderer.splitByTags(e)) {
			if (!i.startsWith("{@")) continue;
			let [e, a] = y.Renderer.splitFirstSpace(i.slice(1, -1));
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
async function oe() {
	await S();
	let e = y.Parser.ABIL_ABVS;
	return {
		skills: Object.keys(y.Parser.SKILL_TO_ATB_ABV),
		abilities: e.map((e) => ({
			abv: e,
			name: String(y.Parser.attAbvToFull(e))
		}))
	};
}
async function se(e) {
	await S();
	let t = document.createElement("template");
	return e.map((e) => {
		try {
			return t.innerHTML = String(y.Renderer.get().render(e)), (t.content.textContent ?? "").trim();
		} catch {
			return "";
		}
	});
}
async function ce(e, t, n, r) {
	if (await S(), e === "book" || e === "adventure") return `{@${e} ${t}|${r ?? n ?? ""}}`;
	let i = y.Parser.getPropTag(e);
	if (!i) return null;
	try {
		y.Renderer.tag.getTagInfo(`@${i}`, { isRequired: !0 });
	} catch {
		return null;
	}
	return `{@${i} ${t}${n ? `|${n}` : ""}}`;
}
// src/library/runtime/frame/author-markup.ts
function le(e, t) {
	let n = e.href;
	if (n.type === "external") return n.url ? {
		kind: "external",
		url: n.url
	} : null;
	if (n.type !== "internal" || !n.path) return null;
	if (n.hash === y.HASH_BLANK) return {
		kind: "filter",
		path: t
	};
	let r = n.hover?.page ?? n.path, i = n.hover?.hash ?? n.hash;
	if (!i) return null;
	if (r === "book.html" || r === "adventure.html") {
		let [e, t, n, a] = i.split(y.HASH_PART_SEP), o = n ?? "";
		try {
			o = decodeURIComponent(o);
		} catch {
			return null;
		}
		return {
			kind: "library",
			meta: re(r === "book.html" ? "@book" : "@adventure", [
				"",
				e,
				t,
				o,
				a
			].join("|"))
		};
	}
	let a = T(r);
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
			hash: o ? i : y.UrlUtil.encodeForHash(i)
		}
	};
}
function ue(e, { tables: n = !0 } = {}) {
	let r = y.Renderer.get(), i = t(), a = [], o = [], s = [], c = r._renderTable;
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
					let n = le(t, r._renderLink_getHref(t));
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
async function de(e, { tables: t = !0 } = {}) {
	await S();
	let { value: n, marker: r, links: i, tables: a, dice: o } = ue(() => String(y.Renderer.get().render(e)), { tables: t });
	return {
		html: n,
		marker: r,
		links: i,
		...a.length ? { tables: a } : {},
		...o.length ? { dice: o } : {}
	};
}
// src/library/runtime/frame/field-commands.ts
var fe = (e) => String(e ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(), pe = (e) => Array.isArray(e) ? e.map(fe).filter(Boolean).join("、") : fe(e), me = {
	spell: (e) => [["成分", e.components ? y.Parser.spComponentsToFull(e.components, e.level, { isPlainText: !0 }) : ""], ["持续时间", e.duration ? y.Parser.spDurationToFull(e.duration, { isPlainText: !0 }) : ""]],
	class: (e) => {
		let t = e.startingProficiencies ?? {}, n = { styleHint: e.edition ?? "classic" };
		return [
			["豁免熟练", Array.isArray(e.proficiency) ? e.proficiency.map((e) => y.Parser.attAbvToFull(e)) : ""],
			["护甲受训", t.armor ? y.Renderer.class.getRenderedArmorProfs(t.armor, n) : ""],
			["武器熟练", t.weapons ? y.Renderer.class.getRenderedWeaponProfs(t.weapons, n) : ""],
			["工具熟练", t.tools ? y.Renderer.class.getRenderedToolProfs(t.tools, n) : ""],
			["技能熟练", t.skills ? y.Renderer.class.getRenderedSkillProfs(t.skills, n) : ""],
			["起始装备", Array.isArray(e.startingEquipment?.default) ? e.startingEquipment.default.join("；") : ""]
		];
	},
	deity: (e) => [
		["神系", e.pantheon],
		["阵营", Array.isArray(e.alignment) ? y.Parser.alignmentListToFull(e.alignment) : ""],
		["类别", e.category],
		["领域", Array.isArray(e.domains) ? e.domains.join("、") : ""],
		["权能", e.province],
		["象征", e.symbol]
	]
};
async function he(e, t) {
	await S();
	let n = me[e], r = [];
	if (n) try {
		let { value: e, marker: i, links: a, dice: o } = ue(() => n(t), { tables: !1 });
		for (let [t, n] of e) {
			let e = Array.isArray(n) ? pe(n) : fe(n), s = typeof n == "string" && n.includes(i) ? {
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
		i = Array.from({ length: 20 }, (e, t) => `+${y.Parser.levelToPb(t + 1)}`);
	} catch {
		i = null;
	}
	return {
		lines: r,
		pb: i
	};
}
// src/library/runtime/frame/page-prepare.ts
var ge = {
	"bestiary.html": () => Promise.all([y.DataUtil.monster.pPreloadLegendaryGroupsSite(), y.DataUtil.monster.pUpdatePreloadLegendaryGroupsBrew()]),
	"items.html": () => y.Renderer.item.pPopulatePropertyAndTypeReference()
}, E = /* @__PURE__ */ new Map();
async function _e(e) {
	let t = ge[e];
	if (!t) return;
	let n = E.get(e);
	n || (n = t().catch((t) => {
		throw E.delete(e), t;
	}), E.set(e, n)), await n;
}
async function D(e) {
	await S(), await _e(y.DataLoader.getPropPage(e) ?? "");
}
// src/library/runtime/frame/entity-render.ts
function ve(e) {
	let t = y.DataLoader.getPropPage(e);
	for (let n of [t, e]) if (n) try {
		if (y.Renderer.hover._getFnRenderCompact({
			page: n,
			isStatic: !0
		})) return y.Renderer.hover.getFnRenderCompact(n, { isStatic: !0 });
	} catch {}
	return null;
}
var ye = () => y.Renderer.hover.getFnRenderCompact("generic", { isStatic: !0 });
function be(e, t) {
	let { value: n, marker: r, links: i, tables: a, dice: o } = ue(() => String(e(t) ?? ""));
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
async function xe(e, t) {
	await S(), await D(e);
	let n = ve(e);
	if (n) try {
		return be(n, t);
	} catch (t) {
		console.warn(`[trpg-assistant] 作者的「${e}」整条渲染出错，改用通用渲染`, t);
	}
	return be(ye(), t);
}
// src/library/runtime/frame/entry-commands.ts
var Se = { itemProperty: (e) => y.Renderer.itemProperty.getItemPropertyRenderableEntriesMeta(e).entryFaux.name };
async function Ce(e, t) {
	await S();
	let n = Se[e], r = n ? n(t) : t?.name;
	return typeof r == "string" && r ? r : null;
}
async function we(e) {
	await S();
	let t = y.Renderer.get().render(e), n = document.createElement("div");
	return n.innerHTML = t, (n.textContent ?? "").replace(/\s+/g, " ").trim();
}
async function Te(e) {
	await S();
	let t = y.Renderer.utils.getStatblockEntryMeta(e), n = String(t.prop ?? ""), r = !!t.isFluff;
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
var Ee = (e) => ["js/filter-common.js", `js/filter-${e}.js`], De = /* @__PURE__ */ new Set();
async function Oe(e) {
	De.has(e) || (De.add(e), await new Promise((t) => {
		let n = document.createElement("script");
		n.src = e, n.onload = () => t(), n.onerror = () => t(), document.head.appendChild(n);
	}));
}
async function O(e) {
	await S();
	let t = String(y.DataLoader.getPropPage(e) ?? "").replace(/\.html$/, "");
	if (!t) return null;
	for (let e of Ee(t)) await Oe(e);
	let n = Object.keys(y).find((e) => e.startsWith("ModalFilter") && e.toLowerCase() === `modalfilter${t}`);
	return n && typeof y[n] == "function" ? {
		Cls: y[n],
		page: t
	} : null;
}
function ke(e, t) {
	let n = y.UrlUtil.getCurrentPage;
	y.UrlUtil.getCurrentPage = () => `${e}.html`;
	try {
		return t();
	} finally {
		y.UrlUtil.getCurrentPage = n;
	}
}
async function Ae(e) {
	let t = await O(e);
	return t ? t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})).filter((e) => !!e.sort) : [];
}
async function je(e, t) {
	await D(t);
	let n = [...await y.DataLoader.pCacheAndGetAllSite(t) ?? [], ...await y.DataLoader.pCacheAndGetAllBrew(t) ?? []];
	return ke(e.page, () => {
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
async function Me(e, t, n) {
	let r = await O(e);
	if (!r || !(await Ae(e)).some((e) => e.sort === t)) return null;
	let { inst: i, entities: a, items: o } = await je(r, e);
	return ke(r.page, () => {
		let r = {
			_filteredItems: o,
			_sortBy: t,
			_sortDir: n,
			_fnSort: i._fnSort,
			_wrpList: { previousElementSibling: { querySelector: () => ({}) } },
			constructor: y.List
		}, s = y.List.prototype.getSortedItems.call(r, { items: [...o] }), c = new Map(o.map((e, t) => [e, t])), l = {};
		return s.forEach((t, n) => {
			let r = C(e, a[c.get(t)]);
			r && !(r in l) && (l[r] = n);
		}), l;
	});
}
async function Ne(e) {
	let t = await O(e);
	if (!t) return null;
	let n = t.Cls.prototype._getColumnHeaders.call({}).map((e) => ({
		sort: e.getAttribute("data-sort"),
		text: e.textContent ?? "",
		title: e.getAttribute("title")
	})), { entities: r, items: i } = await je(t, e), a = {};
	return i.forEach((t, i) => {
		let o = C(e, r[i]);
		if (!o || o in a) return;
		let s = [...t.ele?.firstElementChild?.children ?? []].map((e) => String(e.textContent ?? "").replace(/\s+/g, " ").trim());
		a[o] = n.map((e, t) => s[s.length - n.length + t] ?? "");
	}), {
		columns: n,
		cells: a
	};
}
// src/library/runtime/frame/read-commands.ts
function k(e, t, n) {
	let r = w(t);
	return r ? y.DataLoader.getPropPage(e) === y.UrlUtil.PG_ITEMS && y.Renderer.item.isExcluded(t, { hash: n }) ? !0 : y.ExcludeUtil.isExcluded(n ?? "", t.__prop ?? e, r, { isNoCount: !0 }) : !1;
}
async function Pe(e, t = "site") {
	if (await S(), !y.ExcludeUtil.getList().length) return {
		hashes: [],
		excluded: null
	};
	await D(e);
	let n = await (t === "brew" ? y.DataLoader.pCacheAndGetAllBrew(e) : y.DataLoader.pCacheAndGetAllSite(e)) ?? [], r = [], i = [], a = v();
	for (let t of n) {
		let n = a();
		n && await n;
		let o = C(e, t);
		r.push(o), i.push(k(e, t, o));
	}
	return {
		hashes: r,
		excluded: i
	};
}
async function Fe(e, t, n) {
	await S(), await D(e);
	let r = n ? await y.DataLoader.pCacheAndGet(e, n, t) : await y.DataLoader.pCacheAndGetHash(e, t);
	if (!r) return null;
	let i = null, a = null;
	try {
		i = await y.Renderer.utils.pGetProxyFluff({
			entity: r,
			prop: e
		}) ?? null;
	} catch (e) {
		a = e instanceof Error ? e.message : String(e);
	}
	return {
		item: r,
		hash: t,
		source: w(r),
		excluded: k(e, r, t),
		fluff: i,
		fluffError: a,
		engSiteHash: ne(e, r)
	};
}
async function Ie(e, t = null) {
	await S();
	let n = t === null ? null : await Le(), r = n?.isShowLegacy;
	n && (n.isShowLegacy = t);
	try {
		return (await y.OmnisearchBacking.pGetResults(y.CleanUtil.getCleanString(e))).map((e) => ({
			score: e.score,
			prop: y.Parser.pageCategoryToProp(e.doc.c),
			doc: e.doc
		}));
	} finally {
		n && (n.isShowLegacy = r);
	}
}
async function Le() {
	return (await import(
		/* @vite-ignore */
		new URL("js/omnisearch/omnisearch-state.js", location.href).href
)).OmnisearchState;
}
async function Re(e = {}) {
	await S();
	let t = await Le();
	for (let [n, r] of Object.entries(e)) {
		if (!(n in t._DEFAULT_STATE)) throw Error(`作者的搜索设置里没有这一项：${n}`);
		n === "partneredMode" ? t.setPartneredMode(r) : t[n] = r;
	}
	return t._getComp().toObject();
}
async function ze() {
	await S();
	let e = y.OmnisearchBacking;
	return await e._pInit(), {
		json: JSON.stringify(e._searchIndex.toJSON()),
		maxId: e._maxId ?? null,
		categoryCounts: e._CATEGORY_COUNTS ?? {},
		adventureBookLookup: e._adventureBookLookup ?? {}
	};
}
async function Be(e) {
	await S(), y.SearchUtil._initSearchIndex_getFnFold();
	let t = y.OmnisearchBacking;
	return t._searchIndex = y.elasticlunr.Index.load(JSON.parse(e.json)), t._maxId = e.maxId, t._CATEGORY_COUNTS = e.categoryCounts, t._adventureBookLookup = e.adventureBookLookup, t._pLoadSearch = Promise.resolve(), t._initReInCategory(), !0;
}
// src/library/runtime/frame/brew-commands.ts
async function A(e) {
	await S();
	let t = y.__trpgFrameErrors, n = t.length, r = await e();
	return await new Promise((e) => setTimeout(e, 50)), {
		value: r,
		errors: t.slice(n)
	};
}
var j = (e) => ({
	head: e.head,
	meta: e.body?._meta ?? null
});
function Ve() {
	return A(() => y.BrewUtil2.pGetCombinedIndexes());
}
async function He() {
	return await S(), (await y.BrewUtil2.pGetBrew()).map(j);
}
async function Ue() {
	await S();
	let e = [];
	for (let [t, n] of [["brew", y.BrewUtil2], ["prerelease", y.PrereleaseUtil]]) {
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
async function We(e) {
	let t = await A(() => y.BrewUtil2.pAddBrewFromUrl(e));
	return {
		...t,
		value: (t.value ?? []).map(j)
	};
}
async function Ge() {
	await S();
	let e = y.BrewUtil2, t = await e._LOCK.pLock();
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
async function Ke(e) {
	return await S(), A(async () => {
		let t = y.BrewUtil2, n = await t._pGetBrewDocFromUrl({ url: e }), r = await t._pGetBrewDependencies_getBrewIndex({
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
async function qe(e) {
	let t = await A(async () => {
		let t = [], n = [], r = new Set((await y.BrewUtil2.pGetBrew()).map((e) => e.head.docIdLocal));
		return await Promise.all(e.map(async (e) => {
			let r = await y.BrewUtil2.pGetSourceUrl(e);
			if (!r) t.push(e);
			else try {
				await y.BrewUtil2.pAddBrewFromUrl(r, { isLazy: !0 });
			} catch {
				n.push(e);
			}
		})), await y.BrewUtil2.pAddBrewsLazyFinalize(), {
			added: (await y.BrewUtil2.pGetBrew()).filter((e) => !r.has(e.head.docIdLocal)),
			notFound: [...t, ...n]
		};
	});
	return {
		errors: t.errors,
		value: {
			added: t.value.added.map(j),
			notFound: t.value.notFound
		}
	};
}
async function Je(e) {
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
	let r = await A(async () => {
		let [e, t] = n.segregate((e) => y.BrewUtil2.constructor._isPrereleaseDroppedJson(e.json)), r = [];
		return e.length && r.push(...await y.PrereleaseUtil.pAddBrewsFromFiles(e) ?? []), t.length && r.push(...await y.BrewUtil2.pAddBrewsFromFiles(t) ?? []), r;
	});
	return {
		errors: r.errors,
		value: {
			added: r.value.map(j),
			notJson: t
		}
	};
}
async function Ye(e) {
	return A(async () => {
		let t = new Set(e), n = (await y.BrewUtil2.pGetBrew()).filter((e) => t.has(e.head.docIdLocal));
		return await y.BrewUtil2.pDeleteBrews(n), n.length;
	});
}
async function Xe(e = null) {
	let t = await A(async () => {
		let t = e ? (await y.BrewUtil2.pGetBrew()).filter((t) => e.includes(t.head.docIdLocal)) : null;
		return y.BrewUtil2.pPullAllBrews({ brews: t });
	});
	return {
		...t,
		value: (t.value ?? []).map(j)
	};
}
async function Ze(e, t) {
	return await S(), ((await y.BrewUtil2.pGetBrewProcessed())?.[e] ?? []).map((e) => ({
		id: e.id,
		name: e.name,
		source: y.SourceUtil.getEntitySource(e),
		hash: y.UrlUtil.URL_TO_HASH_BUILDER[t](e)
	}));
}
async function Qe(e = null) {
	return A(async () => {
		let t = y.BrewUtil2, n = (await t.pGetBrew()).filter((n) => t.isPullable(n) && (!e || e.includes(n.head.docIdLocal))), r = [];
		for (let e of n) {
			let t = e.body._meta?.dateLastModified ?? 0;
			try {
				let n = await y.DataUtil.loadRawJSON(e.head.url, { isBustCache: !0 }), i = n._meta?.dateLastModified ?? 0;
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
async function $e(e) {
	await S(), await D(e);
	let t = await y.DataLoader.pCacheAndGetAllBrew(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => C(e, t)),
		sources: t.map((e) => w(e))
	};
}
function et(e, t, n, r, i) {
	if (t._versionBase_hash) return r.has(t._versionBase_hash);
	if (t._isSubRace && t._subraceName) {
		let e = C("subrace", {
			name: t._subraceName,
			raceName: t._baseName,
			source: w(t)
		});
		return !!e && (i.subrace ?? []).includes(e);
	}
	if (t.genericVariant) {
		let e = C("magicvariant", t.genericVariant);
		return !!e && (i.magicvariant ?? []).includes(e);
	}
	return e === "item" && t._isItemGroup ? (i.itemGroup ?? []).includes(n) : r.has(n);
}
async function tt(e) {
	await S();
	let t = {};
	for (let n of new Set(y.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let r = n.constructor.PAGE;
		if (y.UrlUtil._PAGE_TO_PROPS_CORPUS[r]) continue;
		let i = n.constructor.PROPS, a = r === y.UrlUtil.PG_ITEMS || r === y.UrlUtil.PG_RACES ? y.UrlUtil.PAGE_TO_PROPS[r] ?? [] : [];
		for (let n of i) {
			if (n.startsWith("raw_")) continue;
			let i = n === a[0];
			if (!e[n]?.length && !(i && a.some((t) => e[t]?.length))) continue;
			let o = new Set(e[n] ?? []);
			if (i && r === y.UrlUtil.PG_ITEMS) for (let t of a.filter((e) => y.UrlUtil.URL_TO_HASH_BUILDER[e] === y.UrlUtil.URL_TO_HASH_BUILDER[r])) for (let n of e[t] ?? []) o.add(n);
			await D(n);
			let s = (await y.DataLoader.pCacheAndGetAllBrew(n) ?? []).flatMap((t) => {
				let r = C(n, t);
				return !r || !et(n, t, r, o, e) ? [] : [{
					hash: r,
					item: t,
					source: w(t),
					excluded: k(n, t, r)
				}];
			});
			s.length && (t[n] = s);
		}
	}
	return t;
}
// src/library/runtime/frame/english-commands.ts
async function nt(e) {
	await S();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = [], r = async (e, r, i) => {
		let a = new y.Omnidexer();
		await a.pAddToIndex(e, r, {
			isNoFilter: !0,
			isIncludeEntityLocator: !0
		});
		for (let e of a.getIndex().x) {
			if (!e._entityLocator) continue;
			let r = e._entityLocator.source ? String(e._entityLocator.source).toUpperCase() : null;
			t && r && !t.has(r) || n.push({
				prop: y.Parser.pageCategoryToProp(e.c),
				hash: e.u,
				file: i,
				locator: e._entityLocator
			});
		}
	};
	for (let e of y.Omnidexer.TO_INDEX__FROM_INDEX_JSON) {
		let t = await y.DataUtil.loadRawJSON(`data/${e.dir}/index.json`);
		for (let n of Object.values(t)) {
			let t = `data/${e.dir}/${n}`;
			await r(e, await y.DataUtil.loadRawJSON(t), t);
		}
	}
	for (let e of y.Omnidexer.TO_INDEX) {
		let t = `data/${e.file}`;
		await r(e, await y.DataUtil.loadJSON(t), t);
	}
	return n;
}
async function rt(e) {
	await S();
	let t = /* @__PURE__ */ new Map(), n = (e) => {
		let n = t.get(e);
		return n || (n = y.DataUtil.loadRawJSON(e), t.set(e, n)), n;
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
		let i = t.locator, a = i ? y.Omnidexer.getProperty(e, i.prop) : null, o = (e) => e?.name === i.name && (i.source == null || e.source === i.source), s = a?.filter((e) => e.source === i.source && e.page === i.page) || [], c = null, l = a?.filter(o) ?? [], u = l.length > 1 && a?.length === i.count && l.includes(a[i.ix]) ? a[i.ix] : l[0];
		u ? c = "name" : (u = Object.values(e).filter(Array.isArray).flat().find(o)) ? c = "name-any-array" : (u = a?.length === i.count ? a[i.ix] : null) ? c = "position" : (u = s[i.ixSourcePage]) && (c = "source-page"), r.push({
			prop: t.prop,
			hash: t.hash,
			enHash: u ? C(i.prop, u) : null,
			enSource: u ? w(u) : null,
			via: c
		});
	}
	return r;
}
async function it() {
	return await S(), ((await y.DataUtil.item.loadRawJSON())?.magicvariant ?? []).map((e) => ({
		name: e.name,
		eng: e.ENG_name ?? null,
		source: e.inherits?.source ?? e.source ?? null
	}));
}
async function at(e) {
	await S();
	let t = {};
	for (let n of e) {
		let e = await y.DataLoader.pCacheAndGetAllSite(n) ?? [];
		for (let r of e) {
			if (!r?._versions?.length) continue;
			let e = C(n, r);
			if (!e) continue;
			let i = y.DataUtil.generic.getVersions(r);
			(t[n] ??= {})[e] = i.map((e) => C(n, e)).filter((e) => !!e);
		}
	}
	return t;
}
// src/library/runtime/frame/edit-commands.ts
var ot = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function st(e) {
	await S();
	let t = {}, r = await y.BrewUtil2.pGetBrew();
	for (let i of e) t[i] = y.BrewUtil2.hasSourceJson(i) && n(r, i) ? {
		classic: null,
		basis: "brew-meta"
	} : y.BrewUtil2.hasSourceJson(i) || y.PrereleaseUtil.hasSourceJson(i) ? {
		classic: !!y.SourceUtil.isClassicSource(i),
		basis: "brew-meta"
	} : y.Parser.sourceJsonToDate(i) ? {
		classic: !!y.SourceUtil.isClassicSource(i),
		basis: "date"
	} : {
		classic: null,
		basis: null
	};
	return t;
}
async function ct(e) {
	return await S(), Object.fromEntries(e.map((e) => [e, {
		full: y.Parser.sourceJsonToFull(e),
		abv: y.Parser.sourceJsonToAbv(e)
	}]));
}
var lt = (e) => {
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
			hash: C(t, n)
		});
	}
	return t;
};
async function ut() {
	return await S(), (await y.BrewUtil2.pGetBrew()).map((e, t) => ({
		docIdLocal: e.head.docIdLocal,
		filename: e.head.filename ?? null,
		url: e.head.url ?? null,
		timeAdded: e.head.timeAdded ?? 0,
		order: t,
		isEditable: !!e.head.isEditable,
		sources: (e.body?._meta?.sources ?? []).map((e) => e?.json).filter(Boolean),
		props: Object.fromEntries(Object.entries(e.body ?? {}).filter(([e, t]) => !e.startsWith("_") && Array.isArray(t)).map(([e, t]) => [e, t.map((t) => t && typeof t == "object" ? C(e, t) : null)])),
		requires: lt(e.body)
	}));
}
async function dt(e = null) {
	await S();
	let t = await y.BrewUtil2.pGetBrew();
	return e ? t.filter((t) => e.includes(t.head.docIdLocal)) : t;
}
async function ft(e) {
	await S();
	let t = {};
	for (let { prop: n, hash: r } of e) {
		await D(n), await y.DataLoader.pCacheAndGetAllBrew(n);
		let e = await y.DataLoader.pCacheAndGetHash(n, r);
		e && ((await y.DataLoader.pCacheAndGetAllSite(n) ?? []).includes(e) || (t[`${n}|${r}`] = e));
	}
	return t;
}
async function pt(e, t) {
	return await S(), `data/${e}/${e}-${y.UrlUtil.encodeForHash(t.toLowerCase())}.json`;
}
async function mt(e) {
	let t = (await dt([e]))[0];
	return t ? {
		filename: t.head.filename ?? null,
		body: t.body
	} : null;
}
async function ht(e, t) {
	await S();
	try {
		return {
			fluff: await y.Renderer.utils.pGetProxyFluff({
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
async function gt(e, t) {
	await S();
	let n = {}, r = v();
	for (let i of t) {
		let t = r();
		t && await t;
		let a = C(e, i);
		if (a) try {
			n[a] = {
				fluff: await y.Renderer.utils.pGetProxyFluff({
					entity: i,
					prop: e
				}) ?? null,
				fluffError: null,
				engSiteHash: ne(e, i)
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
async function _t() {
	return await S(), y.ExcludeUtil.getList();
}
async function M() {
	return await S(), y.BrewUtil2.pGetOrCreateEditableBrewDoc();
}
async function vt(e) {
	return ((await M()).body?._meta?.sources ?? []).some((t) => String(t.json).toLowerCase() === e.json.toLowerCase()) || await y.BrewUtil2.pAddSource({
		authors: [],
		convertedBy: [],
		version: "1",
		...e
	}), ((await M()).body?._meta?.sources ?? []).map((e) => e.json);
}
async function yt(e, t) {
	await S();
	let n = t.uniqueId ? ((await y.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).find((e) => e?.uniqueId === t.uniqueId) : null, r = {
		...t,
		uniqueId: t.uniqueId ?? y.CryptUtil.uid()
	};
	return await y.BrewUtil2.pPersistEditableBrewEntity(e, r), {
		uniqueId: r.uniqueId,
		hash: C(e, r),
		previousHash: n ? C(e, n) : null,
		previous: n ? {
			name: String(n.name ?? ""),
			source: String(n.source ?? "")
		} : null,
		previousEntity: n ? y.MiscUtil.copyFast(n) : null
	};
}
async function bt(e) {
	await S();
	let t = e.toLowerCase();
	return Object.keys(y.Parser.SOURCE_JSON_TO_FULL ?? {}).some((e) => e.toLowerCase() === t) || !!y.BrewUtil2.hasSourceJson(e) || !!y.PrereleaseUtil.hasSourceJson(e);
}
async function xt(e, t) {
	await S();
	let { PropOrder: n } = await ot("utils-proporder.js"), r = await M(), i = (t) => String(t ?? "").toLowerCase() === e.toLowerCase(), a = (r.body?._meta?.sources ?? []).find((e) => i(e?.json));
	if (!a) throw Error(`可编辑自制里没有来源 ${e}`);
	let o = Math.round(Date.now() / 1e3), s = { _meta: {
		sources: [y.MiscUtil.copyFast(a)],
		dateAdded: o,
		dateLastModified: o,
		edition: t
	} }, c = {};
	for (let [e, t] of Object.entries(r.body ?? {})) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let r = t.filter((e) => i(e?.source));
		if (r.length) {
			s[e] = r.map((t) => n.getOrdered(y.DataUtil.cleanJson(y.MiscUtil.copyFast(t)), e));
			for (let t of r) t?._copy?.source && !i(t._copy.source) && (c[e] ??= /* @__PURE__ */ new Set()).add(String(t._copy.source));
		}
	}
	return Object.keys(c).length && (s._meta.dependencies = Object.fromEntries(Object.entries(c).map(([e, t]) => [e, [...t]]))), {
		filename: `${y.DataUtil.getCleanFilename(a.full ?? a.json)}.json`,
		body: s
	};
}
async function St(e) {
	return await S(), y.DataUtil.cleanJson(y.MiscUtil.copyFast(e));
}
async function Ct(e, t, n) {
	await S();
	let r = y.MiscUtil.copyFast(await M()), i = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase(), a = 0;
	for (let o of r.body?.[e] ?? []) {
		let e = o?._copy;
		e && i(e.name, t.name) && i(e.source, t.source) && (e.name = n.name, e.source = n.source, a++);
	}
	return a && await y.BrewUtil2.pSetEditableBrewDoc(r), a;
}
async function wt(e, t) {
	await S();
	let n = ((await y.BrewUtil2.pGetOrCreateEditableBrewDoc()).body?.[e] ?? []).filter((e) => t.includes(e?.uniqueId)).map((e) => y.MiscUtil.copyFast(e));
	return await y.BrewUtil2.pRemoveEditableBrewEntities(e, t), n;
}
async function Tt(e) {
	let t = y.MiscUtil.copyFast(await M()), n = t.body._meta.dependencies ??= {};
	for (let [t, r] of Object.entries(e)) n[t] = [.../* @__PURE__ */ new Set([...n[t] ?? [], ...r])];
	return await y.BrewUtil2.pSetEditableBrewDoc(t), n;
}
// src/library/runtime/frame/directory-commands.ts
var Et = (e) => e instanceof Error ? e.message : String(e);
async function Dt() {
	await S();
	let e = {}, t = /* @__PURE__ */ new Set();
	for (let n of y.DataLoader._DATA_TYPE_LOADER_LIST) for (let r of n.constructor.PROPS) {
		if (t.has(r) || r.startsWith("raw_")) continue;
		t.add(r);
		let n = y.DataUtil[r];
		if (!n || typeof n.pLoadIndex != "function") continue;
		let i = String(n._DIR ?? "");
		if (!i) continue;
		let a = await n.pLoadIndex();
		e[r] = {
			dir: i,
			indexPath: `data/${i}/${n._isFluff ? "fluff-" : ""}index.json`,
			index: a,
			bySource: Object.keys(a).some((e) => y.Parser.hasSourceJson(e))
		};
	}
	return {
		maps: e,
		classFiles: [...new Set(Object.values(e).filter((e) => !e.bySource).flatMap(({ dir: e, index: t }) => Object.values(t).map((t) => `data/${e}/${t}`)))]
	};
}
async function Ot(e) {
	await S();
	let t = [];
	for (let n of e) try {
		let e = (await y.DataUtil.loadJSON(`data/${n.index}`))[n.prop] ?? [];
		t.push({
			prop: n.prop,
			items: e,
			files: await Promise.all(e.map((e) => pt(n.prop, String(e.id)))),
			error: null
		});
	} catch (e) {
		t.push({
			prop: n.prop,
			items: [],
			files: [],
			error: Et(e).split("\n")[0]
		});
	}
	let n = [...new Set(t.flatMap((e) => e.items.map((e) => y.SourceUtil.getEntitySource(e))))], r = n.length ? await st(n) : {}, i = {};
	for (let e of n) i[e] = {
		full: y.Parser.sourceJsonToFull(e),
		abv: y.Parser.sourceJsonToAbv(e),
		edition: r[e]
	};
	return {
		groups: y.SourceUtil.ADV_BOOK_GROUPS.map((e) => ({ ...e })),
		corpora: t,
		sources: i,
		sourceFiles: await Dt()
	};
}
// src/library/runtime/frame/dice-commands.ts
var N = (e) => y.Renderer.dice.lang.getTree3(e)?.tree ?? null, P = (e) => e.replace(/<[^>]+>/g, "");
async function kt(e, t) {
	return await S(), y.Renderer.utils.getTagEntry(e.startsWith("@") ? e : `@${e}`, t);
}
async function At(e) {
	await S();
	let t = N(e);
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
async function jt(e) {
	if (await S(), !e.trim()) return {
		ok: !0,
		simple: !0,
		dice: [],
		mod: 0
	};
	try {
		if (!y.Renderer.dice.lang.getTree3(e, !1)?.tree) return {
			ok: !1,
			error: "作者骰子程序读不了这个骰式"
		};
	} catch (e) {
		return {
			ok: !1,
			error: P(e instanceof Error ? e.message : String(e))
		};
	}
	let t = y.Renderer.dice.tk, n = y.Renderer.dice.lang._lex3(e).lexed, r = (e) => e?.type === t.TYP_NUMBER && /^\d+$/.test(String(e.value)) ? Number(e.value) : null, i = [], a = 0, o = 0;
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
async function F(e, t) {
	await S();
	let n = N(e);
	if (!n) return {
		status: "unsupported",
		reason: "作者骰子程序读不了这个骰式",
		formula: e
	};
	let r = y.RollerUtil._randomise, i = [], a = null;
	y.RollerUtil._randomise = (e) => {
		let { min: n = 1, max: o } = e;
		if (n > o) return 0;
		if (n === o) return o;
		if (!t) {
			let t = r.call(y.RollerUtil, e);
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
		y.RollerUtil._randomise = r;
	}
}
var Mt = (e) => {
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
}, Nt = (e) => typeof e.toRoll == "string" ? e.toRoll : y.Renderer.legacyDiceToString(e.toRoll);
function Pt(e) {
	let t = y.Renderer.dice.lang.getTree3(e)?.meta ?? {};
	return {
		pb: !!t.hasPb,
		spellLevel: !!t.hasSummonSpellLevel,
		classLevel: !!t.hasSummonClassLevel
	};
}
var Ft = (e) => e.successThresh == null ? null : {
	atLeast: (e.successMax || 100) - e.successThresh + 1,
	successText: e.chanceSuccessText ? P(y.Renderer.get().render(e.chanceSuccessText)) : null,
	failureText: e.chanceFailureText ? P(y.Renderer.get().render(e.chanceFailureText)) : null
};
async function I(e) {
	if (await S(), !e || e.toRoll == null) return {
		ok: !1,
		reason: "这颗骰子没有骰式"
	};
	let t = Nt(e).split(";").map((e) => e.trim()).filter(Boolean).map((e) => {
		let t = [...e.matchAll(y.Renderer.dice.RE_PROMPT)].map((e) => Mt(e[1] ?? "")), n = 0, r = e.replace(y.Renderer.dice.RE_PROMPT, () => String(t[n++]?.default ?? 0));
		return {
			formula: e,
			label: e.replace(/#\$prompt_number[^$]*\$#/g, "(𝑛)"),
			prompts: t,
			needs: Pt(r)
		};
	}), n = e.prompt, r = n?.options ? {
		title: n.entry ?? "",
		mode: n.mode === "psi" ? "psi" : "spell",
		levels: Object.keys(n.options).sort(y.SortUtil.ascSortLower).map((e) => ({
			key: e,
			add: n.options?.[e] || null
		}))
	} : null, i = e.subType === "damage" ? "damage" : e.subType === "d20" ? "d20" : null;
	return {
		ok: !0,
		name: e.name ?? null,
		display: P(y.Renderer.getEntryDiceDisplayText(e)),
		options: t,
		scaling: r,
		modifiers: i,
		success: Ft(e)
	};
}
async function It(e, t = {}) {
	await S();
	let n = await I(e);
	if (!n.ok) return n;
	let r = n.options[t.option ?? 0];
	if (!r) return {
		ok: !1,
		reason: "没有这种骰式"
	};
	let i = t.prompts ?? [], a = 0, o = r.formula.replace(y.Renderer.dice.RE_PROMPT, () => {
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
	}, l = y.Renderer.dice.getEventModifiedRollMeta({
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
	let f = N(u);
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
async function Lt(e) {
	let t = await I(e);
	if (!t.ok || t.scaling) return null;
	let n = t.options[0];
	if (!n || n.prompts.length || n.needs.pb || n.needs.spellLevel || n.needs.classLevel) return null;
	let r = await It(e, { option: 0 });
	if (!r.ok) return null;
	let i = await F(r.formula);
	if (i.status !== "complete") return null;
	let a = r.success, o = a ? i.total >= a.atLeast ? a.successText ?? "成功" : a.failureText ?? "失败" : null;
	return {
		total: i.total,
		outcome: o
	};
}
// src/library/runtime/frame/table-roll-commands.ts
var Rt = (e) => e?.type === "row" ? e.row : e;
function zt(e, t) {
	let n = e.rows ?? [];
	return n.map((e, r) => {
		let i = Rt(e);
		return Array.isArray(i) ? y.Renderer.getRollableRow(i, {
			isForceInfiniteResults: t === y.RollerUtil.ROLL_COL_VARIABLE,
			isFirstRow: r === 0,
			isLastRow: r === n.length - 1
		})?.[0]?.roll ?? null : null;
	});
}
async function Bt(e, t) {
	await S();
	let n = y.Renderer.table.getAutoConvertedRollMode(e);
	return n ? {
		rollable: !0,
		mode: n,
		index: d(zt(e, n), t)
	} : {
		rollable: !1,
		mode: n,
		index: null
	};
}
function Vt(e) {
	let t = y.Renderer.table.getHeaderRowMetas(e)?.at(-1)?.[0];
	if (typeof t != "string") return null;
	let n = y.RollerUtil.getFullRollCol(t), r = /^\{@dice (?<inner>.*)\}$/s.exec(n);
	return r?.groups ? y.Renderer.utils.getTagEntry("@dice", r.groups.inner)?.toRoll ?? null : null;
}
function L(e, t = []) {
	return typeof e == "string" ? t.push(e) : Array.isArray(e) ? e.forEach((e) => L(e, t)) : e && typeof e == "object" && Object.values(e).forEach((e) => L(e, t)), t;
}
function Ht(e) {
	let t = [];
	for (let n of L(e)) for (let e of n.matchAll(/\{@(\w+) ([^}]*)\}/g)) try {
		let n = y.Renderer.utils.getTagEntry(`@${e[1]}`, e[2]);
		typeof n?.toRoll == "string" && !/#\$prompt/.test(n.toRoll) && t.push({
			tag: `@${e[1]}`,
			text: e[2],
			formula: n.toRoll
		});
	} catch {}
	return t;
}
var Ut = (e) => e.replace(/<[^>]+>/g, "");
function Wt(t, n) {
	let r = 0, i = (t) => typeof t == "string" ? t.replace(/\{@(\w+) ([^}]*)\}/g, (t, i, a) => {
		let o = n[r];
		return !o || o.tag !== `@${i}` || o.text !== a ? t : (r++, `${e(t)}＝${o.total}`);
	}) : Array.isArray(t) ? t.map(i) : t && typeof t == "object" ? Object.fromEntries(Object.entries(t).map(([e, t]) => [e, i(t)])) : t;
	return i(t);
}
async function Gt(e, t = {}) {
	await S();
	let n = y.Renderer.table.getAutoConvertedRollMode(e);
	if (!n) return { status: "not-rollable" };
	let r = Vt(e);
	if (!r) return { status: "not-rollable" };
	let i = y.Renderer.dice.RE_PROMPT.source, a = f(r).map((e) => ({
		formula: e,
		prompts: p(e, i)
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
			s = u(s, t.promptValues, i);
		} catch (e) {
			return {
				status: "error",
				error: e instanceof Error ? e.message : String(e)
			};
		}
	}
	let c = zt(e, n), l = !!e.isNameGenerator, m = y.Renderer.table.getHeaderRowMetas(e), g = l ? (m?.at(-1)?.length ?? 1) - 1 : 1, _ = t.points ? [...t.points] : void 0, v = async (e) => {
		let t = await F(e, _);
		return _ && t.status === "complete" && (_ = _.slice(t.used.length)), t;
	};
	if (t.allow && !h(c, t.allow, ee(s))) return { status: "exhausted" };
	let b = [];
	for (let n = 0; n < g; n++) {
		let r, i, a = 0;
		do {
			if (a++ >= 1e4) return { status: "stuck" };
			if (r = await v(s), r.status === "missing") return {
				status: "missing",
				reason: `已给的骰点不够，还要一颗 d${r.missing.dice.max}`
			};
			if (r.status !== "complete") return {
				status: "error",
				error: r.status === "unsupported" ? r.reason : r.status === "error" ? r.error : "掷骰失败"
			};
			i = d(c, r.total);
		} while (t.allow && i !== null && !t.allow.includes(i));
		let o = i === null ? [] : Rt((e.rows ?? [])[i]).slice(1);
		b.push({
			label: l ? Ut(String(m.at(-1)[n + 1] ?? "")) : null,
			formula: s,
			total: r.total,
			used: r.used,
			detail: r.text,
			rowIndex: i,
			cells: l ? [o[n]].filter((e) => e !== void 0) : o
		});
	}
	let x = [];
	for (let e of b) {
		let t = [];
		for (let n of Ht(e.cells)) {
			let e = await v(n.formula);
			if (e.status === "missing") return {
				status: "missing",
				reason: `已给的骰点不够，还要一颗 d${e.missing.dice.max}`
			};
			e.status === "complete" && t.push({
				...n,
				total: e.total,
				used: e.used,
				detail: e.text
			});
		}
		x.push(...t), e.shown = Wt(e.cells, t);
	}
	return {
		status: "complete",
		mode: n,
		nameGenerator: l,
		rolls: b,
		inline: x
	};
}
// src/library/runtime/frame/ai-roll-commands.ts
async function Kt(e, t) {
	let n = {
		dice: [],
		tables: {}
	};
	for (let t of e) try {
		n.dice.push(await Lt(g(t)));
	} catch (e) {
		console.warn("[trpg-assistant] 给 AI 的骰子没掷成", e), n.dice.push(null);
	}
	for (let e of t) try {
		n.tables[e] = await Gt(g(e));
	} catch (t) {
		n.tables[e] = {
			status: "error",
			error: t instanceof Error ? t.message : String(t)
		};
	}
	return n;
}
// src/library/runtime/frame/image-commands.ts
var qt = {
	monster: "monster",
	object: "object",
	vehicle: "vehicle"
};
async function Jt(e, t) {
	await S();
	let n = qt[e];
	if (!n || !y.Renderer[n]?.getTokenUrl) return { state: "none" };
	let r;
	try {
		r = !!y.Renderer.generic.hasToken(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Yt(e)
		};
	}
	if (!r) return { state: "none" };
	let i;
	try {
		i = y.Renderer[n].getTokenUrl(t);
	} catch (e) {
		return {
			state: "failed",
			reason: Yt(e)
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
var Yt = (e) => `作者程序没能算出棋子图地址（${e instanceof Error ? e.message : String(e)}）`.slice(0, 200);
async function Xt(e, t) {
	let n = await Jt(e, t);
	if (n.state === "failed") throw Error(n.reason);
	return n.state === "ok" ? n.path : null;
}
async function Zt() {
	return await S(), Object.entries(qt).filter(([, e]) => y.Renderer[e]?.getTokenUrl).map(([e]) => e);
}
// src/library/runtime/frame/map-commands.ts
var R = (e, t = 0) => Array.isArray(e) ? `[${e.length}]${e.length && t < 2 ? R(e[0], t + 1) : ""}` : e && typeof e == "object" ? `{${Object.keys(e).slice(0, 8).map((n) => t < 2 ? `${n}:${R(e[n], t + 1)}` : n).join(",")}}` : typeof e;
async function Qt(e, t, n, i) {
	let a = i ? r(i) : null;
	if (a && String(a.id).toLowerCase() === n.toLowerCase()) return a;
	let o = (e) => String(e?.id).toLowerCase() === n.toLowerCase(), s = ((await y.DataUtil.loadJSON(`data/${e}`))?.[t] ?? []).find(o);
	if (s) return s;
	let c = ((await y.BrewUtil2.pGetBrewProcessed())?.[t] ?? []).find(o);
	if (c) return c;
	throw Error(`作者书目 ${e} 和已装自制里都没有「${n}」`);
}
var $t = null, en = () => $t ??= import(
	/* @vite-ignore */
	new URL("js/maps-util.js", document.baseURI).href
).then((e) => e.MapsUtil);
async function tn(e, t, n, r) {
	await S();
	let a = await Qt(e, t, n, r), o = i(r);
	if (!o) throw Error(`「${n}」的正文不是作者的章节数组（外形：${R(r)}）`);
	let s = (await en()).getImageData({
		prop: t,
		head: a,
		body: o
	}), c = s ? Object.values(s)[0] : null;
	return {
		head: {
			id: a.id,
			name: a.name,
			source: a.source,
			parentSource: a.parentSource ?? null,
			contents: a.contents ?? []
		},
		chapters: c?.chapters ?? []
	};
}
async function nn(e, t, n) {
	return await S(), structuredClone(await Qt(e, t, n));
}
async function rn(e, t) {
	await S();
	let n = i(e);
	if (!n) throw Error("正文不是作者的章节数组");
	let r = y.Renderer.adventureBook.getEntryIdLookup(n, { isSilent: !0 }), a = {};
	for (let e of t) {
		let t = r[e];
		t && (a[e] = {
			chapter: t.chapter,
			name: t.name ?? null,
			depth: t.depth ?? null
		});
	}
	return a;
}
// src/library/runtime/frame/table-extract-commands.ts
async function an() {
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
async function on(e, t, n = null) {
	await S();
	let { UtilGenTables: r, RecursiveSearchStateGeneric: i } = await an(), a = t ?? await y.DataLoader.pCacheAndGetAllSite(e) ?? [], o = [], s = [];
	for (let t of a) {
		let a = C(e, t);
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
				parentSource: w(t) ?? n,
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
var z = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function sn(e, t, n) {
	let r = await (await fetch(new URL(`js/${e}`, location.href))).text(), i = [];
	for (let e of r.matchAll(/import\s*\{\s*(\w+)\s*\}\s*from\s*["']\.\/([\w/.-]+\.js)["']/g)) e[2].startsWith(`${t}/`) && n.test(e[1]) && i.push({
		cls: e[1],
		file: e[2]
	});
	return i;
}
var B = null;
function cn() {
	return B ??= (async () => {
		await S();
		let [{ TagCondition: e, TaggerUtils: t }, { TagJsons: n }, { AcConvert: r, AttachedItemTag: i, MiscTag: a, SpellcastingTraitConvert: o }, { ConverterItem: s }, { RaceTraitTag: c }, { InstrumentBaseItemTag: l }] = await Promise.all([
			z("converter/converterutils-tags.js"),
			z("converter/converterutils-entries.js"),
			z("converter/converterutils-creature.js"),
			z("converter/converter-item.js"),
			z("converter/converterutils-race.js"),
			z("converter/converterutils-item.js")
		]), [u, d, f, p, m, ee] = await Promise.all([
			y.DataUtil.spell.pLoadAll(),
			y.Renderer.item.pBuildList(),
			y.DataUtil.item.loadRawJSON(),
			y.DataUtil.legendaryGroup.pLoadAll(),
			y.DataUtil.class.loadJSON(),
			y.BrewUtil2.pGetBrewProcessed()
		]), h = d.filter((e) => !e._isItemGroup);
		o.init(u), s.init(h, m), r.init(h), t.init({
			legendaryGroups: p,
			spells: u
		}), await n.pInit({ spells: u }), c.init({ itemsRaw: f }), a.init({ items: d }), i.init({ items: d }), await e.pInit({ conditionsBrew: ee.condition }), l.init({ items: h });
	})(), B.catch(() => {
		B = null;
	}), B;
}
var V = null;
function H() {
	return V ??= (async () => {
		await S();
		let e = await y.DataUtil.loadJSON(`${y.Renderer.get().baseUrl}data/converter.json`).catch(() => ({ converterSample: [] })), t = { saveSettingsDebounced: () => void 0 }, n = [];
		for (let { cls: r, file: i } of await sn("converter.js", "converter", /.ConverterUi$/)) {
			let a = (await z(i))[r];
			typeof a == "function" && n.push(new a({
				ui: t,
				converterData: e
			}));
		}
		return n;
	})(), V.catch(() => {
		V = null;
	}), V;
}
var ln = (e, t) => {
	try {
		return e._getSample(t) ?? null;
	} catch {
		return null;
	}
};
async function un() {
	return (await H()).map((e) => ({
		id: e.converterId,
		prop: e.prop ?? null,
		modes: [...e._modes],
		canSave: !!e.canSaveLocal,
		samples: e._modes.filter((t) => !!ln(e, t))
	}));
}
async function dn(e, t, n) {
	let r = (await H()).find((t) => t.converterId === e);
	return r ? (n && (r._state.styleHint = n), ln(r, t)) : null;
}
async function fn(e, t, n, r) {
	let i = (await H()).find((t) => t.converterId === e);
	if (!i) throw Error(`作者没有这个转换器：${e}`);
	if (!i._modes.includes(t)) throw Error(`作者的 ${e} 转换器不支持这种格式：${t}（支持 ${i._modes.join("、")}）`);
	await cn(), Object.assign(i._state, {
		mode: t,
		...r.styleHint ? { styleHint: r.styleHint } : {}
	}), "source" in i._state && (i._state.source = r.source), "page" in i._state && (i._state.page = r.page ?? 0);
	let a = [], o = [];
	return i.handleParse(n, (e) => a.push(e), (e) => o.push(String(e)), !1), {
		outputs: a,
		warnings: o
	};
}
var U = null;
function pn() {
	return U ??= (async () => {
		await S();
		let e = [];
		for (let { cls: t, file: n } of await sn("makebrew.js", "makebrew", /(?<!Base)Builder$/)) {
			let r = (await z(n))[t];
			if (typeof r != "function") continue;
			let i = new r()._prop;
			typeof i == "string" && e.push({
				prop: i,
				proto: r.prototype
			});
		}
		return e;
	})(), U.catch(() => {
		U = null;
	}), U;
}
async function mn(e) {
	let t = (await pn()).find((t) => t.prop === e);
	return t ? t.proto._getInitialState.call(Object.create(t.proto)) : null;
}
async function hn() {
	return await S(), Object.values(y.UrlUtil._PAGE_TO_PROPS_CORPUS ?? {}).map((e) => ({
		head: String(e.propHead),
		body: String(e.propBody)
	}));
}
async function gn() {
	await S();
	let e = y.UrlUtil, t = await hn(), n = new Set(t.map((e) => e.body)), r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e.PAGE_TO_PROPS ?? {})) for (let e of n) r.has(e) || r.set(e, t);
	let i = new Set((await pn()).map((e) => e.prop)), a = await un(), o = (e) => {
		let t = y.DataUtil?.[e]?._PAGE;
		return typeof t == "string" && t.endsWith(".html") ? t : void 0;
	};
	return Object.keys(e.URL_TO_HASH_BUILDER ?? {}).filter((e) => !n.has(e)).map((t) => {
		let n = r.get(t) ?? o(t);
		return {
			prop: t,
			name: String(y.Parser.getPropDisplayName(t)),
			group: n ? {
				page: n,
				name: String(e.PG_TO_NAME?.[n] ?? n)
			} : null,
			builder: i.has(t),
			converters: a.filter((e) => e.prop === t).map((e) => e.id)
		};
	});
}
async function _n(e) {
	await S();
	let t = y.UrlUtil, n = y.DataUtil, r = Object.entries(t.PAGE_TO_PROPS ?? {}).find(([, t]) => t.includes(e))?.[0];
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
var vn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), yn = async (e) => (await fetch(new URL(`js/${e}`, location.href))).text();
async function bn(e) {
	let t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Map();
	for (let r of (await yn(e)).matchAll(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([\w./-]+\.js)["']/g)) for (let e of r[1].split(",").map((e) => e.trim().split(/\s+as\s+/).pop()).filter(Boolean)) n.set(e, `${t}${r[2]}`);
	return n;
}
async function xn(e) {
	let t = (await H()).find((t) => t.prop === e);
	if (!t) return [];
	let n = /(Converter\w+)\.doParse/.exec(String(t.constructor))?.[1], r = [...await bn("converter.js")].find(([e]) => e === t.constructor.name)?.[1];
	if (!n || !r) return [];
	let i = (await bn(r)).get(n);
	if (!i) return [];
	let a = (await vn(i))[n], o = await bn(i), s = Object.getOwnPropertyNames(a).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(a))).filter((e) => /^_do\w*PostProcess$/.test(e) && typeof a[e] == "function"), c = /* @__PURE__ */ new Set(), l = [], u = async (e) => {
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
			let n = (await vn(t))[e[1]], r = `${e[1]}.${e[2]}`;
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
var W = () => void 0, Sn = (e, t) => {
	let n = (e) => Array.isArray(e) && e.every((e) => typeof e != "object" || !e);
	return n(e) && n(t) ? o([...e].map(String).sort()) === o([...t].map(String).sort()) : o(e) === o(t);
};
async function Cn(e, t, n, r) {
	await S();
	let i = await xn(e);
	if (!i.length) return {
		calls: [],
		fields: {}
	};
	await cn();
	let a = {
		cbWarning: W,
		cbMan: W,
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
		r.tried++, n[t] !== void 0 && Sn(n[t], e[t]) && r.back++;
	}
	return {
		calls: i.map((e) => e.label),
		fields: o
	};
}
async function wn(e, t, n, r) {
	await S();
	let i = await xn(e);
	if (!i.length || !n.length) return {};
	await cn();
	let a = structuredClone(t);
	for (let e of n) delete a[e];
	let o = {
		cbWarning: W,
		cbMan: W,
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
var Tn = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
), G = (e, t) => String(e ?? "").toLowerCase() === t.toLowerCase();
async function K(e) {
	await S();
	let t = (await y.BrewUtil2.pGetBrew()).find((t) => t.head.docIdLocal === e);
	if (!t) throw Error(`作者存储里没有这个包：${e}`);
	return y.MiscUtil.copyFast(t);
}
async function En(e, t, n) {
	let r = ((await K(e)).body?.[t] ?? []).find((e) => n.uniqueId && e?.uniqueId === n.uniqueId || n.hash && C(t, e) === n.hash || n.id && String(e?.id ?? "").toLowerCase() === n.id.toLowerCase());
	return r ? {
		entity: {
			...r,
			uniqueId: r.uniqueId ?? y.CryptUtil.uid()
		},
		hash: C(t, r),
		hadId: !!r.uniqueId
	} : null;
}
async function Dn(e, t, n, r = {}) {
	let i = await K(e), a = i.body[t] ??= [], o = n.uniqueId ? a.findIndex((e) => e?.uniqueId === n.uniqueId) : -1;
	o < 0 && r.replaceHash && (o = a.findIndex((e) => !e?.uniqueId && C(t, e) === r.replaceHash)), o < 0 && r.replaceId && (o = a.findIndex((e) => !e?.uniqueId && String(e?.id ?? "").toLowerCase() === r.replaceId.toLowerCase()));
	let s = o >= 0 ? y.MiscUtil.copyFast(a[o]) : null, c = {
		...n,
		uniqueId: n.uniqueId ?? y.CryptUtil.uid()
	};
	return o >= 0 ? a[o] = c : a.push(c), await y.BrewUtil2.pUpdateBrew(i), {
		uniqueId: c.uniqueId,
		hash: C(t, c),
		previousHash: s ? C(t, s) : null,
		previous: s ? {
			name: String(s.name ?? ""),
			source: String(s.source ?? "")
		} : null,
		previousEntity: s
	};
}
async function On(e, t, n, r = {}) {
	let i = await K(e), a = i.body?.[t] ?? [], o = new Set(n), s = new Set(r.hashes ?? []), c = new Set((r.ids ?? []).map((e) => e.toLowerCase())), l = (e) => o.has(e?.uniqueId) || s.size > 0 && s.has(C(t, e) ?? "") || c.size > 0 && c.has(String(e?.id ?? "").toLowerCase()), u = a.filter(l).map((e) => ({
		...y.MiscUtil.copyFast(e),
		uniqueId: e.uniqueId ?? y.CryptUtil.uid()
	}));
	return u.length ? (i.body[t] = a.filter((e) => !l(e)), await y.BrewUtil2.pUpdateBrew(i), u) : [];
}
async function kn(e, t, n, r) {
	let i = await K(e), a = 0;
	for (let e of i.body?.[t] ?? []) {
		let t = e?._copy;
		t && G(t.name, n.name) && G(t.source, n.source) && (t.name = r.name, t.source = r.source, a++);
	}
	return a && await y.BrewUtil2.pUpdateBrew(i), a;
}
async function An(e, t, n) {
	let r = await K(e), i = (r.body?._meta?.sources ?? []).find((e) => G(e?.json, t));
	if (!i) throw Error(`这个包里没有来源 ${t}`);
	Object.assign(i, Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "string" && e.trim()).map(([e, t]) => [e, t.trim()]))), r.body._meta.dateLastModified = Math.round(Date.now() / 1e3), await y.BrewUtil2.pUpdateBrew(r);
}
async function jn(e, t) {
	let { PropOrder: n } = await Tn("utils-proporder.js"), r = await K(e), i = { _meta: {
		...y.MiscUtil.copyFast(r.body._meta ?? {}),
		dateLastModified: Math.round(Date.now() / 1e3),
		...t ? { edition: t } : {}
	} };
	for (let [e, t] of Object.entries(r.body ?? {})) !e.startsWith("_") && Array.isArray(t) && (i[e] = t.map((t) => n.getOrdered(y.DataUtil.cleanJson(y.MiscUtil.copyFast(t)), e)));
	let a = r.body._meta?.sources?.at(-1);
	return {
		filename: r.head.filename ?? `${y.DataUtil.getCleanFilename(a?.full ?? a?.json ?? "pack")}.json`,
		body: i
	};
}
async function Mn(e, t, n, r) {
	let i = await K(e), a = y.DataLoader.getPropPage(t), o = y.UrlUtil.PAGE_TO_PROPS?.[a] ?? [], s, c = t;
	for (let e of /* @__PURE__ */ new Set([t, ...o])) {
		let r = (i.body?.[e] ?? []).filter((e) => C(t, e) === n);
		if (r.length > 1) throw Error("这个包内有多个相同编号，无法确认要导出哪一条");
		if (r.length === 1) {
			s = r[0], c = e;
			break;
		}
	}
	if (s ||= r, !s || !i.body?._meta?.sources?.length) throw Error("这个条目没有可导出的作者数据");
	let l = y.MiscUtil.copyFast(i.body._meta), u = s._copy?.source;
	u && l.sources.some((e) => G(e.json, u)) && r && !r._copy && (s = r, c = t);
	let d = {
		_meta: l,
		[c]: [y.DataUtil.cleanJson(y.MiscUtil.copyFast(s))]
	}, f = (await hn()).find((e) => e.head === c), p = f && s.id ? i.body[f.body]?.find((e) => G(e?.id, String(s.id))) : void 0;
	return f && p && (d[f.body] = [y.DataUtil.cleanJson(y.MiscUtil.copyFast(p))]), d;
}
async function Nn() {
	await S();
	let [{ DataLoaderConst: e }, { DataLoaderInternalUtil: t }] = await Promise.all([Tn("utils-dataloader/utils-dataloader-const.js"), Tn("utils-dataloader/utils-dataloader-internal-util.js")]), n = [];
	for (let r of new Set(y.DataLoader._DATA_TYPE_LOADER_LIST)) {
		let i = [...r.constructor.PROPS ?? []];
		if (!i.length) continue;
		let a = t.getCleanPage({ page: i[0] });
		try {
			await D(i[0]), await r.pGetSiteData({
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
		paths: [...y.__trpgSitePaths ?? /* @__PURE__ */ new Set()].filter((e) => e.startsWith("data/")).sort(),
		failed: n
	};
}
async function Pn(e, t) {
	let n = await K(e), r = n.body._meta.dependencies ??= {}, i = !1;
	for (let [e, n] of Object.entries(t)) {
		let t = r[e] ?? [], a = [.../* @__PURE__ */ new Set([...t, ...n])];
		a.length !== t.length && (r[e] = a, i = !0);
	}
	i && await y.BrewUtil2.pUpdateBrew(n);
}
async function Fn(e) {
	await S();
	let t = new Set(Object.keys(y.Parser.SOURCE_JSON_TO_FULL ?? {}).map((e) => e.toLowerCase()));
	return e.filter((e) => t.has(e.toLowerCase()));
}
async function In(e) {
	await S();
	let t = y.MiscUtil.copyFast(await y.BrewUtil2.pGetOrCreateEditableBrewDoc()), n = (t.body._meta?.sources ?? []).find((t) => G(t?.json, e));
	if (!n) throw Error(`可编辑自制里没有来源 ${e}`);
	let r = Math.round(Date.now() / 1e3), i = { _meta: {
		sources: [n],
		dateAdded: r,
		dateLastModified: r
	} }, a = {}, o = /* @__PURE__ */ new Set(), s = [];
	for (let [n, r] of Object.entries(t.body)) {
		if (n.startsWith("_") || !Array.isArray(r)) continue;
		let c = r.filter((t) => G(t?.source, e));
		if (c.length) {
			i[n] = c, t.body[n] = r.filter((t) => !G(t?.source, e));
			for (let t of c) {
				t.uniqueId && s.push(t.uniqueId);
				let r = t?._copy?.source;
				typeof r == "string" && (G(r, e) ? o.add(n) : (a[n] ??= /* @__PURE__ */ new Set()).add(r));
			}
		}
	}
	return Object.keys(a).length && (i._meta.dependencies = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, [...t]]))), o.size && (i._meta.internalCopies = [...o]), t.body._meta.sources = t.body._meta.sources.filter((e) => e !== n), await y.BrewUtil2.pSetEditableBrewDoc(t), {
		body: i,
		uniqueIds: s
	};
}
async function Ln(e, t) {
	let n = await K(e), r = new Set(t), i = (n.body._meta?.sources ?? []).map((e) => String(e?.json ?? "").toLowerCase()), a = new Set(n.body._meta?.internalCopies ?? []), o = 0;
	for (let [e, t] of Object.entries(n.body)) {
		if (e.startsWith("_") || !Array.isArray(t)) continue;
		let s = t.filter((e) => !r.has(JSON.stringify(e)));
		o += t.length - s.length, n.body[e] = s, s.some((e) => typeof e?._copy?.source == "string" && i.includes(e._copy.source.toLowerCase())) && a.add(e);
	}
	return a.size && (n.body._meta.internalCopies = [...a]), await y.BrewUtil2.pUpdateBrew(n), {
		removed: o,
		internalCopies: [...a]
	};
}
// src/library/runtime/frame/child-commands.ts
var Rn = (e) => e.charAt(0).toUpperCase() + e.slice(1), q = (e) => String(e ?? "").toLowerCase(), zn = (e, t) => t.endsWith("ShortName") ? e.shortName ?? e.name : e.name;
function Bn(e, t) {
	let n = [`${t}ShortName`, `${t}Name`].find((t) => e?.[t] !== void 0);
	return n && e?.[`${t}Source`] !== void 0 ? {
		name: n,
		source: `${t}Source`
	} : null;
}
var Vn = (e, t, n) => {
	let r = Bn(e, t);
	return !!r && q(e[r.name]) === q(zn(n, r.name)) && q(e[r.source]) === q(n.source);
};
async function Hn(e, t, n, r) {
	let i = await K(e), a = {};
	for (let e of r) a[e] = (i.body?.[e] ?? []).filter((e) => Vn(e, t, n)).map((t) => ({
		name: String(t.name ?? ""),
		hash: C(e, t),
		uniqueId: t.uniqueId ?? null,
		level: typeof t.level == "number" ? t.level : null
	})).sort((e, t) => (e.level ?? 0) - (t.level ?? 0) || e.name.localeCompare(t.name));
	return a;
}
function Un(e) {
	let t = `packUid${Rn(e)}`, n = Object.values(y.DataUtil).find((e) => typeof e?.[t] == "function");
	return n ? (e) => n[t](e, { isMaintainCase: !0 }) : null;
}
async function Wn(e, t, n, r) {
	await S();
	let i = Un(t), a = r ?? n;
	if (!i || !a) return null;
	let o = await K(e), s = `${t}s`, c = Object.keys(o.body ?? {}).filter((e) => Bn(a, e)).map((e) => ({
		q: e,
		ent: (o.body[e] ?? []).find((t) => Vn(a, e, t))
	})).filter((e) => e.ent), l = c.find((e) => !c.some((t) => t !== e && Bn(t.ent, e.q)));
	if (l) {
		let e = l.q, a = l.ent, c = (e) => q(typeof e == "string" ? e : e?.[t]), u = n ? q(i(n)) : null, d = (a[s] ?? []).filter((e) => c(e) !== u);
		return r && !d.some((e) => c(e) === q(i(r))) && d.push(i(r)), a[s] = d, await y.BrewUtil2.pUpdateBrew(o), {
			parentProp: e,
			field: s
		};
	}
	return null;
}
// src/library/runtime/frame/copy-flatten-commands.ts
var J = (e) => String(e ?? "").toLowerCase();
async function Gn(e, t, { officialOnly: n = !1, includedSources: r = [] } = {}) {
	await S();
	let i = new Set(t.map(J)), a = y.MiscUtil.copyFast(e), o = 0, s = /* @__PURE__ */ new Map(), c = [];
	for (let [e, t] of Object.entries(a)) if (!e.startsWith("_") && Array.isArray(t)) for (let r = 0; r < t.length; r++) {
		let a = t[r], l = a?._copy?.source;
		if (!(typeof l != "string" || i.has(J(l)) || n && !y.SourceUtil.isSiteSource(l))) try {
			let n = await y.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [l] } }, y.MiscUtil.copyFast(a));
			if (!n || n._copy) throw Error("作者没有拼出完整的一条");
			t[r] = y.DataUtil.cleanJson(n, { isDeleteUniqueId: !1 }), o++;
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
async function Kn(e) {
	let t = await K(e), n = (t.body._meta?.sources ?? []).map((e) => String(e?.json ?? "")), r = await Gn(t.body, n);
	return r.flattened && (t.body = r.json, await y.BrewUtil2.pUpdateBrew(t)), {
		flattened: r.flattened,
		failed: r.failed
	};
}
async function qn(e, t) {
	await S();
	let n = t?._copy?.source;
	if (typeof n != "string") return y.DataUtil.cleanJson(y.MiscUtil.copyFast(t));
	let r = await y.DataUtil.pDoMetaMergeSingle(e, { dependencies: { [e]: [n] } }, y.MiscUtil.copyFast(t));
	if (!r || r._copy) throw Error("作者没有拼出完整的一条（原件找不到）");
	return y.DataUtil.cleanJson(r);
}
// src/library/runtime/frame/field-value-commands.ts
var Y = /[㐀-鿿]/, X = null;
function Jn() {
	if (X) return X;
	X = [];
	for (let [e, t] of Object.entries(y.Parser)) {
		if (!t || typeof t != "object" || Array.isArray(t)) continue;
		let n = Object.entries(t);
		n.length < 2 || !n.every(([, e]) => typeof e == "string") || X.push({
			name: e,
			map: t
		});
	}
	let e = y.SourceUtil?.ADV_BOOK_GROUPS;
	return Array.isArray(e) && X.push({
		name: "SourceUtil.ADV_BOOK_GROUPS",
		map: Object.fromEntries(e.filter((e) => typeof e.group == "string" && typeof e.displayName == "string").map((e) => [e.group, e.displayName]))
	}), X;
}
function Yn() {
	return Object.entries(y.Parser).filter(([e, t]) => /ToCn$/.test(e) && typeof t == "function").map(([e, t]) => ({
		name: e,
		fn: t
	}));
}
function Xn(e) {
	let t = Yn().flatMap(({ name: t, fn: n }) => {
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
async function Zn(e, t) {
	if (await S(), t === "category") {
		let t = new Map(Object.entries(y.Parser.CAT_ID_TO_PROP).map(([e, t]) => [t, e]));
		return e.map((e) => Object.fromEntries(e.map((e) => {
			let n = t.get(e);
			return [e, y.Parser.PROP_TO_DISPLAY_NAME[e] ?? (n ? y.Parser.pageCategoryToFull(Number(n)) : y.Parser.getPropDisplayName(e))];
		})));
	}
	let n = Jn();
	return e.map((e) => {
		if (!e.length) return null;
		let t = n.filter(({ map: t }) => e.every((e) => e in t));
		if (!t.length) return Xn(e);
		t.sort((e, t) => Number(Object.values(t.map).some((e) => Y.test(e))) - Number(Object.values(e.map).some((e) => Y.test(e))) || Object.keys(e.map).length - Object.keys(t.map).length);
		let r = t[0].map;
		return Object.fromEntries(e.map((e) => [e, r[e]]));
	});
}
async function Qn(e) {
	return await S(), e.map((e) => {
		let t = e.reduce((e, t) => e && (typeof e == "object" || typeof e == "function") ? e[t] : void 0, y);
		return typeof t == "string" ? t : null;
	});
}
async function $n(e) {
	return await S(), e.map((e) => {
		let t = Array.isArray(e) ? y.Renderer.utils.prerequisite.getText(e, { isSkipPrefix: !0 }) : null;
		return typeof t == "string" && t.trim() ? t.trim() : null;
	});
}
async function er(e) {
	await S();
	let t = /* @__PURE__ */ new Map(), n = {
		author: async (e) => (await Qn([e.path]))[0] ?? null,
		requirement: async (e) => (await $n([e.raw]))[0] ?? null,
		render: async (e) => await we(e.text) || null,
		proficiency: async (e) => y.Renderer.generic.getMappedAnyProficiency({
			keyAny: e.key,
			countRaw: e.count
		})?.name ?? null,
		value: async (e) => {
			let n = JSON.stringify([e.group, e.kind]);
			return t.has(n) || t.set(n, Zn([e.group], e.kind).then((e) => e[0])), (await t.get(n))?.[e.key] ?? null;
		}
	}, r = (e) => n[e.source](e);
	return Promise.all(e.map((e) => r(e)));
}
// src/library/runtime/frame/markdown-commands.ts
var tr = () => new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "en";
function nr(e) {
	let t = y.Renderer.tag, n = t?.TAG_LOOKUP?.[e.replace(/^@/, "")];
	return n ? n instanceof t._TagDiceFlavorScaling ? "scale" : n instanceof t._TagDiceFlavor || n instanceof t.TagCoinflip ? "dice" : null : null;
}
var rr = "__trpgNoRollMarks", ir = 0, ar = null;
function or() {
	let e = y.RendererMarkdown.prototype, t = tr(), n = e._renderString_renderTag, r = e._renderTable;
	e._renderString_renderTag = function(e, r, i, a, o) {
		if (n.call(this, e, r, i, a, o), this[rr]) return;
		let s = nr(a);
		if (s) try {
			let n = s === "scale" ? y.Renderer.parseScaleDice(a, o) : y.Renderer.utils.getTagEntry(a, o);
			n && n.rollable !== !1 && (e[0] += c(t, n));
		} catch (e) {
			console.debug("[trpg-assistant] 给 AI 的骰子记号没打上", a, o, e);
		}
	}, e._renderTable = function(e, n, i, a) {
		let o;
		try {
			o = !this[rr] && !!y.Renderer.table.getAutoConvertedRollMode(e);
		} catch {
			o = !1;
		}
		o && (n[0] += `\n${l(t, e)}\n`), r.call(this, e, n, i, a), o && (n[0] += `\n${m}\n`);
	}, ar = () => {
		e._renderString_renderTag = n, e._renderTable = r;
	};
}
async function sr(e) {
	ir++ === 0 && or();
	try {
		return await e();
	} finally {
		--ir === 0 && (ar?.(), ar = null);
	}
}
var cr = (e) => import(
	/* @vite-ignore */
	new URL(`js/${e}`, location.href).href
);
async function lr(e) {
	await S();
	let t = y.RendererMarkdown.get();
	t[rr] = !0, t._renderString = (e, t) => {
		t[0] += e;
	};
	try {
		return String(t.render({ entries: y.MiscUtil.copyFast(e) }) ?? "").trim();
	} finally {
		delete t._renderString;
	}
}
async function ur(e) {
	return await S(), sr(async () => String(y.RendererMarkdown.get().render({ entries: y.MiscUtil.copyFast(e) }) ?? "").trim());
}
var dr = (e) => !!e && typeof e == "object" && !Array.isArray(e) && typeof e.name == "string" && !!e.name, fr = (e) => {
	if (dr(e)) return String(e.name);
	let t = e && typeof e == "object" && Array.isArray(e.entries) ? e.entries.find(dr) : null;
	return t ? String(t.name) : null;
};
async function pr(e, t) {
	return await S(), sr(() => mr(e, t));
}
async function mr(e, t) {
	await D(e);
	let n = y.MiscUtil.copyFast(t), r = y.RendererMarkdown.exporting;
	if (!y.RendererMarkdown.hover.getFnRenderCompact(e)) {
		console.debug(`[trpg-assistant] 作者没有「${e}」的 Markdown 整条渲染，用通用正文`);
		let t = String(y.RendererMarkdown.get().render({ entries: n.entries ?? [] }) ?? "").trim(), r = [n.name ? `## ${n.name}` : "", t].filter(Boolean).join("\n\n");
		return {
			whole: r,
			body: r,
			pieces: null,
			fluff: null
		};
	}
	let i = y.RendererMarkdown.generic, a = i.getCompactRenderedString, o = null;
	i.getCompactRenderedString = function(e, t = {}) {
		return !o && e && e.name === n.name && Array.isArray(e.entries) && (o = e.entries.map((e) => ({
			name: fr(e),
			level: e && typeof e == "object" && typeof e.level == "number" ? e.level : null,
			text: y.RendererMarkdown.utils.getNormalizedNewlines(i.getRenderedSubEntry(e, t)).trim()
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
				let n = await y.Renderer.utils.pGetProxyFluff({
					entity: t,
					prop: e
				});
				return s = (n?.entries || []).map((e) => y.RendererMarkdown.get().render(e)).join("\n\n"), n;
			}
		}) ?? "").trim();
	} finally {
		i.getCompactRenderedString = a;
	}
	let l = s ? String(y.RendererMarkdown.get().render(`## ${n.name}\n\n${s}`) ?? "").trim() : "", u = !!l && c.endsWith(l);
	return l && !u && console.warn(`[trpg-assistant] 「${n.name}」的描述没在整条文字末尾找到，描述不单独成块`), {
		whole: c,
		body: u ? c.slice(0, c.length - l.length).trim() : c,
		pieces: o,
		fluff: u ? l : null
	};
}
async function hr(e) {
	await S();
	let t = y.MarkdownConverter.getEntries(e), { DiceConvert: n } = await cr("converter/converterutils-tags.js");
	return t.map((e) => n.getTaggedEntry(e));
}
var Z = (e) => Array.isArray(e) ? e.map(Z) : e && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, Z(e[t])])) : e, gr = (e, t) => JSON.stringify(Z(e)) === JSON.stringify(Z(t));
function _r(e, t) {
	if (!e || !t || typeof e != "object" || typeof t != "object" || Array.isArray(e) || Array.isArray(t)) return e;
	let n = e, r = t;
	if (n.type !== r.type) return e;
	let i = { ...n };
	for (let [e, t] of Object.entries(r)) e in i || (i[e] = t);
	return i;
}
async function vr(e) {
	let t = await lr([e]);
	try {
		let n = y.MarkdownConverter.getEntries(t);
		return n.length === 1 && gr(_r(n[0], e), e) ? t : null;
	} catch (e) {
		return console.debug("[trpg-assistant] 这一段转不回来，留给 JSON", e), null;
	}
}
async function yr(e, t) {
	let n = await hr(e);
	return n.length === 1 && t !== void 0 ? [_r(n[0], t)] : n;
}
// src/library/runtime/frame/trace-commands.ts
var Q = null, br = !1, xr = /cache|get/i;
function Sr() {
	if (br) return;
	br = !0;
	let e = y.DataLoader;
	for (let t of Object.getOwnPropertyNames(e)) {
		if (!xr.test(t)) continue;
		let n = e[t];
		typeof n != "function" || /^class\s/.test(Function.prototype.toString.call(n)) || (e[t] = function(...e) {
			return Q && typeof e[0] == "string" && Q.add(e[0]), n.apply(this, e);
		});
	}
}
function Cr(e) {
	let t = y.UrlUtil.PAGE_TO_PROPS ?? {}, n = t[e] ?? [e], r = n.flatMap((e) => t[y.DataLoader.getPropPage?.(e)] ?? []);
	return [...new Set([...n, ...r].map((e) => e.replace(/^raw_/, "")))];
}
async function wr() {
	await S(), Sr(), Q = /* @__PURE__ */ new Set();
}
async function Tr() {
	let e = Q ?? /* @__PURE__ */ new Set();
	return Q = null, [...new Set([...e].flatMap(Cr))].sort();
}
function Er(e) {
	let t = -2128831035, n = -1756908916;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t = Math.imul(t ^ i, 16777619), n = Math.imul(n ^ i, 2246822519);
	}
	return `${(t >>> 0).toString(16)}${(n >>> 0).toString(16)}:${e.length}`;
}
async function Dr() {
	await S();
	let e = await y.BrewUtil2.pGetBrewProcessed() ?? {}, t = {};
	for (let [n, r] of Object.entries(e)) Array.isArray(r) && r.length && (t[n] = Er(JSON.stringify(r)));
	return t;
}
// src/library/runtime/frame/commands.ts
async function Or() {
	let e = /* @__PURE__ */ new Set(), t = [];
	for (let n of y.DataLoader._DATA_TYPE_LOADER_LIST) {
		if (e.has(n)) continue;
		e.add(n);
		let r = [...n.constructor.PROPS], i = n.constructor.PAGE ?? null;
		r.some((e) => e === "bookData" || e === "adventureData") ? t.push({
			props: r,
			page: i,
			kind: "corpus",
			index: y.DataUtil[r[0]]?._FILENAME
		}) : t.push({
			props: r,
			page: i,
			kind: "site"
		});
	}
	return t;
}
async function kr(e) {
	await S();
	let t = await y.DataLoader.pCacheAndGetAllSite(e) ?? [];
	return {
		items: t,
		hashes: t.map((t) => C(e, t)),
		sources: t.map((e) => w(e))
	};
}
async function Ar(e, t, n) {
	return await S(), ((await y.DataUtil.loadJSON(`data/${e}`))[t] ?? []).map((e) => ({
		id: e.id,
		source: y.SourceUtil.getEntitySource(e),
		hash: y.UrlUtil.URL_TO_HASH_BUILDER[n](e),
		...typeof e.name == "string" ? { name: e.name } : {}
	}));
}
async function jr(e, t, n) {
	return await S(), y.DataLoader.pCacheAndGet(e, t, n, { isRequired: !0 });
}
async function Mr(e) {
	await S();
	let t = e ? new Set(e.map((e) => e.toUpperCase())) : null, n = v(), r = {};
	for (let e of ["search/index.json", "search/index-item.json"]) {
		let i = y.Omnidexer.decompressIndex(await y.DataUtil.loadRawJSON(e));
		for (let e of i) {
			let i = n();
			if (i && await i, t && e.s && !t.has(String(e.s).toUpperCase())) continue;
			let a = y.Parser.CAT_ID_TO_PROP[e.c] ?? `cat:${e.c}`;
			(r[a] ??= []).push(e.u);
		}
	}
	return r;
}
async function Nr(e, t) {
	await S();
	let n = y.ExcludeUtil.getList().filter((t) => t.hash !== "*" || t.category !== "*" || String(t.source).toLowerCase() !== e.toLowerCase()), r = t ? [...n, {
		displayName: e,
		hash: "*",
		category: "*",
		source: e,
		isAuto: !1
	}] : n;
	return await y.ExcludeUtil.pSetList(r), await y.ExcludeUtil._pSave(), y.ExcludeUtil.getList();
}
async function Pr(e, t, n) {
	return await S(), y.ExcludeUtil.isExcluded(e, t, n, { isNoCount: !0 });
}
async function Fr(e, t) {
	return await S(), t.map((t) => C(e, t));
}
async function Ir() {
	return [...y.__trpgFrameErrors];
}
async function Lr() {
	let e = y.__trpgStorageFlush;
	return e ? e() : [];
}
var Rr = {
	frameErrors: Ir,
	init: S,
	loaders: Or,
	parseProp: kr,
	corpusList: Ar,
	parseCorpus: jr,
	searchIndexHashes: Mr,
	setSourceExcluded: Nr,
	isExcluded: Pr,
	excludedFlags: Pe,
	detail: Fe,
	search: Ie,
	searchIndexDump: ze,
	searchIndexLoad: Be,
	searchSettings: Re,
	englishLocators: nt,
	englishMatch: rt,
	variantTemplateNames: it,
	versionOrder: at,
	brewCatalog: Ve,
	brewInstalled: He,
	brewStorage: Ue,
	brewAddUrl: We,
	brewAddSources: qe,
	brewAddFiles: Je,
	brewDelete: Ye,
	brewPull: Xe,
	brewCheckUpdates: Qe,
	brewCorpusList: Ze,
	brewPackRows: tt,
	parseBrewProp: $e,
	rawHashes: Fr,
	storageFlush: Lr,
	editionOf: st,
	sourceNames: ct,
	corpusFile: pt,
	brewDocIndex: ut,
	brewItemsByHash: ft,
	brewRaw: dt,
	brewExport: mt,
	fluffOf: ht,
	fluffOfMany: gt,
	excludeList: _t,
	editableDoc: M,
	editableEnsureSource: vt,
	editablePut: yt,
	editableRemove: wt,
	editableRetargetCopies: Ct,
	editableAddDependencies: Tt,
	cleanEntity: St,
	editableExport: xt,
	sourceTaken: bt,
	converters: un,
	converterSample: dn,
	convertText: fn,
	entryTemplate: mn,
	entryTypes: gn,
	corpusPairs: hn,
	rawProp: _n,
	autoFieldProbe: Cn,
	autoTag: wn,
	packChildren: Hn,
	linkParent: Wn,
	packEntity: En,
	packPut: Dn,
	packRemove: On,
	packRetargetCopies: kn,
	packRenameSource: An,
	packExport: jn,
	packExportEntry: Mn,
	authorDataFiles: Nn,
	packAddDependencies: Pn,
	officialSourcesOf: Fn,
	editableTake: In,
	packFixOldCopy: Ln,
	flattenCopies: Gn,
	packFlattenCopies: Kn,
	mergeOne: qn,
	valueLabels: Zn,
	authorAt: Qn,
	authorTexts: er,
	prerequisiteText: $n,
	blockMarkdown: vr,
	markdownBlocks: yr,
	aiMarkdown: pr,
	aiEntries: ur,
	tokenInfo: Jt,
	tokenProps: Zt,
	diceTag: kt,
	diceStats: At,
	diceRead: jt,
	diceRoll: F,
	dicePlan: I,
	diceResolve: It,
	aiRolls: Kt,
	tableRow: Bt,
	tableRoll: Gt,
	tagMeta: ie,
	tagRefs: ae,
	checkOptions: oe,
	refTag: ce,
	tagLabels: se,
	brewDependencyPreview: Ke,
	brewMergeCheck: Ge,
	sortColumns: Ae,
	sortRanks: Me,
	listCells: Ne,
	authorFields: he,
	displayName: Ce,
	renderText: we,
	renderContent: de,
	renderEntity: xe,
	statblockMeta: Te,
	tokenPath: Xt,
	corpusMaps: tn,
	corpusAreas: rn,
	corpusHead: nn,
	extractTables: on,
	directory: Ot,
	sourceFiles: Dt,
	traceStart: wr,
	traceTake: Tr,
	brewPropPrints: Dr
}, zr = [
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
], $ = globalThis, Br = new URLSearchParams(location.search).get("frame") ?? "";
function Vr(e, t = "", n = /* @__PURE__ */ new Set()) {
	if (typeof e == "function" || typeof e == "symbol") return `${t} 是 ${typeof e}`;
	if (!e || typeof e != "object" || n.has(e)) return null;
	n.add(e);
	for (let [r, i] of e instanceof Map || e instanceof Set ? [...e.entries()] : Object.entries(e)) {
		let e = Vr(i, `${t}.${String(r)}`, n);
		if (e) return e;
	}
	try {
		structuredClone(e);
	} catch {
		return `${t} 是 ${Object.prototype.toString.call(e)}`;
	}
	return null;
}
addEventListener("message", (e) => {
	let t = e.data;
	if (e.source !== parent || !t || t.channel !== "trpg-library" || t.type !== "call") return;
	let n = (e) => parent.postMessage({
		channel: s,
		type: "result",
		frame: Br,
		id: t.id,
		...e
	}, location.origin), r = (e) => {
		try {
			n(e);
		} catch (r) {
			n({
				ok: !1,
				error: `${t.fn} 的结果传不回来（${Vr(e) ?? String(r)}）`
			});
		}
	}, i = Rr[t.fn];
	i ? i(...t.args).then((e) => r({
		ok: !0,
		value: e
	}), (e) => r({
		ok: !1,
		error: e instanceof Error ? e.stack ?? e.message : String(e)
	})) : r({
		ok: !1,
		error: `小窗没有这个指令：${t.fn}`
	});
});
var Hr = new URL(".", location.href).pathname.split("/").filter(Boolean).at(-1) ?? "", Ur = {
	channel: s,
	type: "ready",
	frame: Br,
	codeSet: Hr,
	authorVersion: typeof $.VERSION_NUMBER == "string" ? $.VERSION_NUMBER : null,
	present: Object.fromEntries(zr.map((e) => [e, $[e] !== void 0])),
	errors: [...$.__trpgFrameErrors ?? []]
};
parent.postMessage(Ur, location.origin);
