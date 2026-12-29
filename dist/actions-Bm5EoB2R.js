import { f as e } from "./__vite-browser-external-VjcEsiHP.js";
import { G as t, Lu as n, V as r, W as i, Xc as a, _l as o, cd as s, cl as c, dd as l, gl as u, iu as d, li as f, ll as p, nd as m, ol as h, sl as g, t as _, ul as v, uu as y, vn as b, wd as x, yl as S } from "./Checkbox-DV6HRTAn.js";
import { U as C, q as w } from "./corpus-shape-DlTh_6hU.js";
// src/stores/libnotice.ts
var T = f("libnotice", () => {
	let e = l([]);
	function t(t) {
		e.value = [...e.value.filter((e) => e.key !== t.key), t];
	}
	function n(t) {
		e.value = e.value.filter((e) => e.key !== t);
	}
	return {
		notices: e,
		show: t,
		dismiss: n
	};
}), E = f("updates", () => {
	let e = s(!1), t = l([]), n = l([]), r = h(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = h(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
	function o(e, r) {
		t.value = e, n.value = r;
	}
	function c(e, t, n, a) {
		let o = r.value.find((t) => t.setId === e), s = o?.objects?.find((e) => e.kind === t && (n ? e.id === n : e.source === a) && i(e));
		return o && s ? {
			check: o,
			name: s.name || s.id
		} : null;
	}
	function u(e) {
		return e ? n.value.find((t) => t.docIdLocal === e) ?? null : null;
	}
	function d(e, r) {
		r ? n.value = n.value.filter((e) => e.docIdLocal !== r) : t.value = t.value.filter((t) => t.setId !== e);
	}
	function f(e, n, i) {
		let o = r.value.find((t) => t.setId === e && t.latest === n);
		if (!o) return;
		let s = i ? (o.objects ?? []).filter((e) => !(e.kind === "book" ? i.bookIds?.includes(e.id) : i.adventureIds?.includes(e.id))) : [];
		if (s.length) {
			let e = s.reduce((e, t) => ({
				added: e.added + t.added,
				changed: e.changed + t.changed,
				removed: e.removed + t.removed,
				bytes: e.bytes + t.bytes
			}), {
				added: 0,
				changed: 0,
				removed: 0,
				bytes: 0
			});
			t.value = t.value.map((t) => t === o ? {
				...t,
				objects: s,
				changed: e
			} : t);
		} else d(e);
		let c = T(), l = c.notices.find((e) => e.key === "update:available");
		a.value ? l && c.show({
			...l,
			text: `有 ${a.value} 项资料可以更新；有更新的书 / 包在书架上标了【有更新】。`
		}) : c.dismiss("update:available");
	}
	return {
		checking: e,
		official: t,
		brew: n,
		available: r,
		count: a,
		set: o,
		officialOf: c,
		brewOf: u,
		done: d,
		published: f
	};
}), D = [
	{
		label: "下载文件",
		stages: [
			"start",
			"download",
			"mirror"
		]
	},
	{
		label: "整理资料",
		stages: [
			"open-frame",
			"author-init",
			"loaders",
			"parse",
			"parse-corpus",
			"parse-prop",
			"documents",
			"index",
			"precompute",
			"save"
		]
	},
	{
		label: "配对中英",
		stages: ["pair"]
	}
], ee = (e) => {
	let t = D.findIndex((t) => t.stages.includes(e));
	return t < 0 ? 1 : t;
}, te = {
	zh: "中",
	en: "英"
}, O = (e) => C.find((t) => t.id === e);
function ne(e) {
	let t = O(e.set);
	if (e.kind === "brew" || !t?.pair) return null;
	let n = e.kind === "adventure" ? e.item ?? "" : new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []).get("books") ?? "all";
	return `${e.kind}:${[t.id, t.pair].sort().join("+")}/${n.toLowerCase()}`;
}
var re = (e) => e.replace(/（(中文|英文)）$/, "");
function ie(e) {
	let t = [], n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = ne(r), i = {
			lang: te[O(r.set)?.lang ?? ""] ?? "",
			stage: r.stage,
			pct: r.pct,
			taskId: r.taskId
		}, a = e === null ? void 0 : n.get(e);
		if (e === null || a === void 0) {
			e !== null && n.set(e, t.length), t.push({
				...r,
				sides: e === null ? void 0 : [i]
			});
			continue;
		}
		let o = t[a], s = [...o.sides ?? [], i].sort((e, t) => e.lang === "中" ? -1 : +(t.lang === "中")), c = s.map((e) => e.pct).filter((e) => e !== null);
		t[a] = {
			...o,
			key: e,
			label: re(o.label),
			sides: s,
			pct: c.length ? c.reduce((e, t) => e + t, 0) / s.length : null
		};
	}
	return t;
}
var ae = {
	download: "下载文件（含依赖）",
	parse: "整理资料",
	publish: "放进书架"
}, oe = (e) => ae[e];
function k(e, t = []) {
	let n = C.find((t) => t.id === e)?.lang, r = n === "zh" ? "（中文）" : n === "en" ? "（英文）" : "";
	return t.length ? `${t[0]}${t.length > 1 ? `等 ${t.length} 本` : ""}${r}` : `整套官方资料${r}`;
}
function se(e, t) {
	let n = new Map(e.item?.split(";").map((e) => e.split("=", 2)) ?? []);
	return ([
		"updateBooks",
		"updateAdventures",
		"books",
		"sources"
	].map((e) => n.get(e)).find((e) => e && e !== "all")?.split(",") ?? []).map((n) => t.get(`${e.set}/${n.toLowerCase()}`) ?? n);
}
function ce(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e) t.kind !== "precompute" && n.set(`${t.kind}:${t.set}/${t.item ?? "all"}`, t);
	let r = [];
	for (let [e, i] of n) {
		if (i.kind === "precompute" || i.status !== "running" && i.status !== "failed") continue;
		let { stage: n, done: a, total: o } = i.progress, s = t.get(`task:${i.id}`) ?? (i.kind === "official" ? k(i.set, se(i, t)) : i.kind === "brew" ? "自制包" : `冒险《${t.get(`${i.set}/${i.item?.toLowerCase()}`) ?? i.item ?? ""}》`), c = O(i.set), l = c?.pair && i.kind !== "brew" && !/（(中文|英文)）$/.test(s) ? `${s}${c.lang === "zh" ? "（中文）" : "（英文）"}` : s, u = ee(n), d = o > 0 ? Math.min(1, a / o) : null, f = i.status === "running" && d !== null ? i.kind === "brew" ? d : (u + d) / D.length : null;
		r.push({
			key: e,
			kind: i.kind,
			label: l,
			stage: i.kind === "brew" && n !== "start" ? n : D[u].label,
			status: i.status === "running" ? "running" : "failed",
			error: i.error,
			pct: f,
			set: i.set,
			item: i.item ?? void 0,
			taskId: i.id
		});
	}
	return r;
}
var A = f("downloads", () => {
	let e = l([]), t = /* @__PURE__ */ new Map(), n = s(!1), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = null, o, c, u = l(/* @__PURE__ */ new Set());
	async function d(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (u.value = /* @__PURE__ */ new Set([...u.value, o]), n.reported);
		}), S(o, r, a);
		let s = await e.wait(o);
		return T(), s;
	}
	let f = h(() => ce(e.value, t)), p = h(() => ie(f.value.filter((e) => e.status === "running"))), m = h(() => f.value.filter((e) => e.status === "failed" && !u.value.has(e.taskId))), g = h(() => p.value.length), _ = h(() => {
		let e = p.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), v = h(() => p.value.length ? p.value.every((e) => e.pct === null) ? "spin" : "running" : n.value ? "done" : "none");
	function y(e) {
		u.value = /* @__PURE__ */ new Set([...u.value, e.taskId]);
	}
	function x(e, n, r) {
		t.set(`${e}/${n.toLowerCase()}`, r);
	}
	function S(e, n, r) {
		t.set(`task:${e}`, n), r && C.set(e, r), T();
	}
	let C = /* @__PURE__ */ new Map();
	function w(e) {
		return C.get(e.taskId);
	}
	function T() {
		if (!a) return;
		e.value = a().filter((e) => e.kind !== "precompute");
		for (let t of e.value) {
			if (t.kind !== "official" || i.has(t.id)) continue;
			let e = t.result?.update;
			e && (E().published(t.set, e.target, e.selection), i.add(t.id));
		}
		let t = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), o = [...r].filter((e) => !t.has(e)).map((t) => e.value.find((e) => e.id === t));
		r.size && !t.size && o.length && o.every((e) => e?.status === "done") && (n.value = !0, b().success("资料已就绪"), clearTimeout(c), c = setTimeout(() => {
			n.value = !1;
		}, 2e3)), r = t;
	}
	function D(e, t = 1e3) {
		return a = e, T(), o = setInterval(T, t), () => {
			clearInterval(o), clearTimeout(c), a = null;
		};
	}
	return {
		tasks: e,
		items: f,
		running: p,
		failedAll: m,
		count: g,
		pct: _,
		ring: v,
		justDone: n,
		rememberName: x,
		rememberTask: S,
		retryOf: w,
		refresh: T,
		start: D,
		trackBrew: d,
		dismiss: y
	};
}), le = {
	class: "trpg-confirm",
	"data-testid": "dependency-preview"
}, ue = { class: "trpg-confirm__message" }, de = {
	class: "trpg-confirm__scroll",
	tabindex: "0"
}, fe = {
	key: 0,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, pe = { class: "trpg-confirm__h" }, me = { class: "trpg-confirm__details" }, j = {
	key: 1,
	class: "trpg-confirm__section",
	"data-tone": "must"
}, M = { class: "trpg-confirm__h" }, N = {
	key: 1,
	class: "lib-muted"
}, P = {
	key: 2,
	class: "trpg-confirm__section",
	"data-tone": "info"
}, F = { class: "trpg-confirm__h" }, I = { class: "trpg-confirm__details" }, L = {
	key: 3,
	class: "trpg-confirm__section",
	"data-tone": "keep"
}, R = { class: "trpg-confirm__h" }, z = { class: "trpg-confirm__details" }, he = { class: "trpg-confirm__actions" }, ge = /* @__PURE__ */ S({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, r = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], i = h(() => r(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), l = h(() => r(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), f = h(() => r(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), m = h(() => r(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), b = h(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), S = s(Object.fromEntries(f.value.filter((e) => e.book).map((e) => [e.source, !0]))), C = s(!1), w = (e) => e.replace(/\.json$/, "");
		function T(e) {
			t.onAnswer({
				ok: e,
				dontAsk: C.value,
				books: f.value.filter((e) => e.book && S.value[e.source]).map((e) => e.book)
			});
		}
		return (t, r) => (d(), v("div", le, [
			g("p", ue, "下载《" + x(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			g("div", de, [
				i.value.length ? (d(), v("section", fe, [
					g("h4", pe, [r[3] ||= u("会一起下载的依赖包", -1), g("small", null, x(i.value.length), 1)]),
					g("ul", me, [(d(!0), v(a, null, y(i.value, (e) => (d(), v("li", { key: e.source }, x(w(e.file)), 1))), 128))]),
					r[4] ||= g("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : p("", !0),
				f.value.length ? (d(), v("section", j, [g("h4", M, [r[5] ||= u("还需要这些官方书", -1), g("small", null, x(f.value.length), 1)]), (d(!0), v(a, null, y(f.value, (e) => (d(), v(a, { key: e.source }, [e.book ? (d(), c(_, {
					key: 0,
					modelValue: S.value[e.source],
					"onUpdate:modelValue": (t) => S.value[e.source] = t
				}, {
					default: n(() => [u("一起下载《" + x(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (d(), v("p", N, x(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : p("", !0),
				b.value.length ? (d(), v("section", P, [
					g("h4", F, [r[6] ||= u("找不到的依赖", -1), g("small", null, x(b.value.length), 1)]),
					g("ul", I, [(d(!0), v(a, null, y(b.value, (e) => (d(), v("li", { key: e }, x(e), 1))), 128))]),
					r[7] ||= g("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : p("", !0),
				l.value.length || m.value.length ? (d(), v("section", L, [g("h4", R, [r[8] ||= u("已经装好的依赖", -1), g("small", null, x(l.value.length + m.value.length), 1)]), g("ul", z, [(d(!0), v(a, null, y(l.value, (e) => (d(), v("li", { key: e.source }, x(w(e.file)), 1))), 128)), (d(!0), v(a, null, y(m.value, (e) => (d(), v("li", { key: e.source }, x(e.book?.name ?? e.source), 1))), 128))])])) : p("", !0)
			]),
			o(_, {
				modelValue: C.value,
				"onUpdate:modelValue": r[0] ||= (e) => C.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: n(() => [...r[9] ||= [u("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			g("div", he, [g("button", {
				class: "trpg-btn",
				type: "button",
				onClick: r[1] ||= (e) => T(!1)
			}, "取消"), g("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: r[2] ||= (e) => T(!0)
			}, "下载")])
		]));
	}
});
// src/ui/libview/deps-flow.ts
async function B(e, t) {
	let n = A(), r = () => void B(e, t);
	try {
		let i = t.kind === "adventure" ? await e.backend.library.downloads.adventure(t.set, t.id) : await e.backend.library.downloads.official(t.set, { books: [t.id] });
		for (let e of i.tasks) n.rememberTask(e.taskId, t.kind === "adventure" ? `冒险《${t.name}》` : k(e.setId, [t.name]), r);
		n.refresh();
	} catch (n) {
		await W(e, n, `下载《${t.name}》`, {
			success: () => {},
			error: () => {}
		}, r);
	}
}
async function V(e, t, n, r, i, a) {
	let o = [...n].map(String), s = null;
	return (await A().trackBrew(e.backend.library.tasks, t, `deps:${t}:${o.join(",")}`, r, async (n, c) => {
		let l;
		try {
			l = (await e.backend.library.downloads.brewSources(t, o, c)).result;
		} catch (t) {
			return c.throwIfAborted(), console.error("[trpg-assistant] 补装依赖失败", t), s = t instanceof Error ? t.message : String(t), H(t) ? (await W(e, t, `补装${r}`, i), { reported: s }) : s;
		}
		return c.throwIfAborted(), l.value.notFound.length ? s = `自制仓库里找不到：${l.value.notFound.join("、")}` : l.value.added.length || (s = l.errors[0] ?? "没有装上任何包"), l.value.added.length && a && a().catch((e) => console.error("[trpg-assistant] 装完依赖后刷新失败", e)), s || (i.success(`已装好 ${l.value.added.length} 个依赖包`), null);
	}, () => void V(e, t, o, r, i, a))).status === "cancelled" ? "已取消下载" : s;
}
async function _e(e, n, r, i, a) {
	if (i) return [];
	let o = [];
	for (let t of r) o.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!o.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let s = await t({
		key: `deps:${n}`,
		title: "一起下载的依赖",
		component: m(ge),
		props: (e) => ({
			name: n,
			previews: o,
			onAnswer: e
		})
	}, {
		ok: !1,
		dontAsk: !1,
		books: []
	});
	return s.ok ? (s.dontAsk && await a(), s.books) : null;
}
var H = (e) => !!e && typeof e == "object" && e.name === "BrewDependencyError" && Array.isArray(e.missing) && e.missing.length > 0, U = (e, t) => (e ?? t).replace(/\.json$/, "").replace(/^[^;]+;\s*/, "");
async function W(e, t, n, r, i) {
	console.error(`[trpg-assistant] ${n}没有成功`, t);
	let a = T(), o = `err:${n}`, s = () => a.dismiss(o);
	if (!H(t)) {
		let e = t instanceof Error ? t.message : String(t);
		a.show({
			key: o,
			text: `${n}没有成功：${e}`,
			actions: i ? [{
				label: "重试",
				run: () => {
					s(), i();
				}
			}] : []
		});
		return;
	}
	let c = t.missing.map((e) => e.source), l = [...new Map(t.missing.flatMap((e) => e.packs).map((e) => [e.docIdLocal, e])).values()], u = new Set((await e.backend.library.brewPacks.list(t.setId).catch(() => [])).map((e) => e.docIdLocal)), d = [];
	c.length && d.push({
		label: "下载依赖包",
		run: () => {
			s(), V(e, t.setId, c, `依赖包 ${c.join("、")}`, r);
		}
	});
	for (let n of l.filter((e) => u.has(e.docIdLocal))) d.push({
		label: `删除《${U(n.filename, n.docIdLocal)}》`,
		run: () => {
			Promise.resolve().then(() => Se).then(({ removeTarget: i }) => i(e, {
				kind: "brew",
				setId: t.setId,
				docIdLocals: [n.docIdLocal]
			}, U(n.filename, n.docIdLocal), !1, r)).then((e) => {
				e && s();
			});
		}
	});
	i && d.push({
		label: "重试",
		run: () => {
			s(), i();
		}
	});
	let f = l.map((e) => `《${U(e.filename, e.docIdLocal)}》`).join("、");
	a.show({
		key: o,
		text: `${n}没有完成：缺依赖包 ${c.join("、")}${f ? `（${f}需要它）` : ""}。这次改动已取消，原有内容没有变化。`,
		actions: d
	});
}
// src/ui/format.ts
var G = (e) => String(e).padStart(2, "0");
function ve(e) {
	let t = new Date(e);
	return `${t.getMonth() + 1}月${t.getDate()}日 ${G(t.getHours())}:${G(t.getMinutes())}`;
}
function ye(e) {
	let t = new Date(e);
	return `${G(t.getHours())}:${G(t.getMinutes())}`;
}
function K(e) {
	return e >= 1048576 ? `${(e / 1024 / 1024).toFixed(1).replace(/\.0$/, "")}MB` : e >= 1024 ? `${Math.round(e / 1024)}KB` : `${e}B`;
}
function be(e) {
	let { partyNames: t, location: n, round: r } = e.summary;
	return [
		t.slice(0, 3).join("、"),
		n,
		r ? `第 ${r} 轮` : ""
	].filter(Boolean).join(" · ");
}
function xe(e) {
	return e instanceof Error ? e.message : String(e);
}
// src/ui/libview/actions.ts
var Se = /* @__PURE__ */ e({
	impactSections: () => Y,
	removeSource: () => Q,
	removeTarget: () => Z,
	removeTargets: () => X,
	saveToMine: () => $,
	targetOf: () => J
}), q = async (e, t) => {
	let n = await e.backend.library.brewPacks.list(t.set);
	return t.pack ? n.find((e) => e.docIdLocal === t.pack.docIdLocal) ?? null : n.find((e) => e.sources.some((e) => e.toLowerCase() === t.source.toLowerCase())) ?? null;
};
function J(e) {
	return w(e.set).kind === "official" ? e.kind === "adventure" && e.id ? {
		kind: "official",
		setId: e.set,
		adventureIds: [e.id]
	} : {
		kind: "official",
		setId: e.set,
		...e.id ? { bookIds: [e.id] } : {},
		bookSources: [e.source]
	} : {
		kind: "brew",
		setId: e.set,
		docIdLocals: e.pack ? [e.pack.docIdLocal] : []
	};
}
function Y(e, t) {
	let n = e.packs.filter((e) => e.mustRemove), r = e.packs.filter((e) => !e.mustRemove), i = [
		...e.houseRules.length ? [`${e.houseRules.length} 条房规用到它`] : [],
		...e.choices.length ? [`${e.choices.length} 处编辑 / 覆盖（按包编号保存，重装后自动套用）`] : [],
		...e.saves.map((e) => `战役「${e.ownerLabel}」${e.saveId ? `的存档「${e.name}」` : "的当前数据"}${e.deleted ? "（已删存档）" : ""}：${e.why.join("、")}`)
	];
	return [
		{
			title: "本次选中",
			items: Array.isArray(t) ? t : [t],
			tone: "info"
		},
		...n.length ? [{
			title: "会一起删除（它们依赖要删的数据，按作者程序缺了会读不出）",
			items: n.map((e) => `${e.filename ?? e.docIdLocal}：${e.why}`),
			tone: "must"
		}] : [],
		...r.length ? [{
			title: "受影响，但保留",
			items: r.map((e) => `${e.filename ?? e.docIdLocal}：${e.why}`),
			tone: "keep"
		}] : [],
		...i.length ? [{
			title: "引用提醒（存档不会被改）",
			items: i,
			tone: "info"
		}] : []
	];
}
var Ce = (e, t) => {
	let n = new Set(t.map((e) => e.setId));
	return e.targets.filter((e) => !n.has(e.setId)).reduce((e, t) => e + (t.kind === "brew" ? t.docIdLocals.length : (t.bookIds?.length ?? 0) + (t.adventureIds?.length ?? 0) || 1), 0);
};
async function X(e, t, n, a, o) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return o.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let s = t.every((e) => e.kind === "official"), c = s ? "卸载" : "删除", l = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let u = 0; u < 2; u++) try {
		let [r, d] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), f = Ce(r, t);
		if ((!a || r.packs.some((e) => e.mustRemove) || u > 0 || n.length > 1) && !await i({
			title: `${c}${l}？`,
			message: [
				u > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				f ? `另一种语言的同一份（${f} 项）也会一起${c}。` : "",
				d?.total == null ? "占用大小暂时算不出。" : s ? `所选文件最多约 ${K(d.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${K(d.total)}。`,
				s ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: Y(r, n),
			confirmLabel: `确认${c}`,
			danger: !0
		})) return !1;
		let p = await e.backend.removalExecuteMany(r);
		return o.success(`已${c}${l}${p.reclaim ? `，腾出约 ${K(p.reclaim.bytes)}` : ""}`), !0;
	} catch (i) {
		let a = i instanceof Error ? i.message : String(i);
		if (u === 0 && /重新预览/.test(a)) continue;
		let s = i.remaining;
		return await r().refresh(e), await W(e, i, `${c}${l}`, o, () => void X(e, s?.length ? s : t, n, !1, o)), !1;
	}
	return !1;
}
function Z(e, t, n, r, i) {
	return X(e, [t], [n], r, i);
}
function Q(e, t, n, r) {
	return X(e, [J(t)], [t.name], n, r);
}
async function $(e, t, n, a) {
	if (!await i({
		title: "复制成我的",
		message: `把《${t.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let o = b(), s = o.push("status", `正在复制《${t.name}》…大书要十几秒`);
	try {
		let i = w(t.set).codeSet, c;
		if (w(t.set).kind === "official") c = await e.backend.library.custom.saveToMine(i, {
			kind: "source",
			source: t.source
		});
		else {
			let r = await q(e, t);
			if (!r) return o.dismiss(s), n.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(i, {
				kind: "pack",
				docIdLocal: r.docIdLocal
			});
		}
		return o.dismiss(s), o.push("success", `已复制成我的：${c.full ?? t.name}`, a ? { actions: [{
			label: "打开",
			run: () => a(c.id)
		}] } : void 0), await r().loadPairs(e), !0;
	} catch (e) {
		return o.dismiss(s), console.error("[trpg-assistant] 复制成我的失败", e), n.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { A as _, J as a, ye as c, _e as d, B as f, k as g, oe as h, $ as i, ve as l, W as m, Z as n, xe as o, V as p, X as r, K as s, Q as t, be as u, E as v, T as y };
