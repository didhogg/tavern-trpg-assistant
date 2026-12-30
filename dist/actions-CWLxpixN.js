import { f as e } from "./__vite-browser-external-DtNnt-_f.js";
import { $r as t, Dd as n, G as r, Gf as i, Mp as a, Td as o, V as s, W as c, _d as l, ff as u, gd as d, gp as f, hd as p, ho as m, id as h, md as g, t as _, up as v, vd as y, vf as b, wd as x, yp as S } from "./Checkbox-IAlxCTK5.js";
import { U as C, q as w } from "./corpus-shape-7h4DsD6D.js";
// src/stores/libnotice.ts
var T = m("libnotice", () => {
	let e = S([]);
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
}), E = m("updates", () => {
	let e = f(!1), t = S([]), n = S([]), r = g(() => t.value.filter((e) => e.status === "available")), i = (e) => !!(e.added || e.changed || e.removed || e.shared), a = g(() => r.value.reduce((e, t) => e + Math.max(1, (t.objects ?? []).filter(i).length), 0) + n.value.length);
	function o(e, r) {
		t.value = e, n.value = r;
	}
	function s(e, t, n, a) {
		let o = r.value.find((t) => t.setId === e), s = o?.objects?.find((e) => e.kind === t && (n ? e.id === n : e.source === a) && i(e));
		return o && s ? {
			check: o,
			name: s.name || s.id
		} : null;
	}
	function c(e) {
		return e ? n.value.find((t) => t.docIdLocal === e) ?? null : null;
	}
	function l(e, r) {
		r ? n.value = n.value.filter((e) => e.docIdLocal !== r) : t.value = t.value.filter((t) => t.setId !== e);
	}
	function u(e, n, i) {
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
		} else l(e);
		let c = T(), u = c.notices.find((e) => e.key === "update:available");
		a.value ? u && c.show({
			...u,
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
		officialOf: s,
		brewOf: c,
		done: l,
		published: u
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
var A = m("downloads", () => {
	let e = S([]), n = /* @__PURE__ */ new Map(), r = f(!1), i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = null, s, c, l = S(/* @__PURE__ */ new Set());
	async function u(e, t, n, r, i, a) {
		let o = "";
		o = e.startBrew(t, n, async (e, t) => {
			let n = await i(t, e);
			return n === null || typeof n == "string" ? n : (l.value = /* @__PURE__ */ new Set([...l.value, o]), n.reported);
		}), x(o, r, a);
		let s = await e.wait(o);
		return T(), s;
	}
	let d = g(() => ce(e.value, n)), p = g(() => ie(d.value.filter((e) => e.status === "running"))), m = g(() => d.value.filter((e) => e.status === "failed" && !l.value.has(e.taskId))), h = g(() => p.value.length), _ = g(() => {
		let e = p.value.map((e) => e.pct).filter((e) => e !== null);
		return e.length ? e.reduce((e, t) => e + t, 0) / e.length : 0;
	}), v = g(() => p.value.length ? p.value.every((e) => e.pct === null) ? "spin" : "running" : r.value ? "done" : "none");
	function y(e) {
		l.value = /* @__PURE__ */ new Set([...l.value, e.taskId]);
	}
	function b(e, t, r) {
		n.set(`${e}/${t.toLowerCase()}`, r);
	}
	function x(e, t, r) {
		n.set(`task:${e}`, t), r && C.set(e, r), T();
	}
	let C = /* @__PURE__ */ new Map();
	function w(e) {
		return C.get(e.taskId);
	}
	function T() {
		if (!o) return;
		e.value = o().filter((e) => e.kind !== "precompute");
		for (let t of e.value) {
			if (t.kind !== "official" || a.has(t.id)) continue;
			let e = t.result?.update;
			e && (E().published(t.set, e.target, e.selection), a.add(t.id));
		}
		let n = new Set(e.value.filter((e) => e.status === "running").map((e) => e.id)), s = [...i].filter((e) => !n.has(e)).map((t) => e.value.find((e) => e.id === t));
		i.size && !n.size && s.length && s.every((e) => e?.status === "done") && (r.value = !0, t().success("资料已就绪"), clearTimeout(c), c = setTimeout(() => {
			r.value = !1;
		}, 2e3)), i = n;
	}
	function D(e, t = 1e3) {
		return o = e, T(), s = setInterval(T, t), () => {
			clearInterval(s), clearTimeout(c), o = null;
		};
	}
	return {
		tasks: e,
		items: d,
		running: p,
		failedAll: m,
		count: h,
		pct: _,
		ring: v,
		justDone: r,
		rememberName: b,
		rememberTask: x,
		retryOf: w,
		refresh: T,
		start: D,
		trackBrew: u,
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
}, R = { class: "trpg-confirm__h" }, z = { class: "trpg-confirm__details" }, he = { class: "trpg-confirm__actions" }, ge = /* @__PURE__ */ n({
	__name: "DependencyPreviewPage",
	props: {
		name: {},
		previews: {},
		onAnswer: { type: Function }
	},
	setup(e) {
		let t = e, n = (e, t) => [...new Map(e.map((e) => [t(e), e])).values()], r = g(() => n(t.previews.flatMap((e) => e.brew.filter((e) => !e.installed)), (e) => e.source)), s = g(() => n(t.previews.flatMap((e) => e.brew.filter((e) => e.installed)), (e) => e.source)), c = g(() => n(t.previews.flatMap((e) => e.official.filter((e) => !e.installed)), (e) => e.source)), m = g(() => n(t.previews.flatMap((e) => e.official.filter((e) => e.installed)), (e) => e.source)), v = g(() => [...new Set(t.previews.flatMap((e) => e.unknown))]), S = f(Object.fromEntries(c.value.filter((e) => e.book).map((e) => [e.source, !0]))), C = f(!1), w = (e) => e.replace(/\.json$/, "");
		function T(e) {
			t.onAnswer({
				ok: e,
				dontAsk: C.value,
				books: c.value.filter((e) => e.book && S.value[e.source]).map((e) => e.book)
			});
		}
		return (t, n) => (u(), y("div", le, [
			p("p", ue, "下载《" + a(e.name) + "》时，它依赖的包会按作者程序一起装上，缺了它们这个包读不出来。", 1),
			p("div", de, [
				r.value.length ? (u(), y("section", fe, [
					p("h4", pe, [n[3] ||= x("会一起下载的依赖包", -1), p("small", null, a(r.value.length), 1)]),
					p("ul", me, [(u(!0), y(h, null, b(r.value, (e) => (u(), y("li", { key: e.source }, a(w(e.file)), 1))), 128))]),
					n[4] ||= p("p", { class: "lib-muted lib-small" }, "它们自己的依赖也会一起装上。", -1)
				])) : l("", !0),
				c.value.length ? (u(), y("section", j, [p("h4", M, [n[5] ||= x("还需要这些官方书", -1), p("small", null, a(c.value.length), 1)]), (u(!0), y(h, null, b(c.value, (e) => (u(), y(h, { key: e.source }, [e.book ? (u(), d(_, {
					key: 0,
					modelValue: S.value[e.source],
					"onUpdate:modelValue": (t) => S.value[e.source] = t
				}, {
					default: i(() => [x("一起下载《" + a(e.book.name) + "》", 1)]),
					_: 2
				}, 1032, ["modelValue", "onUpdate:modelValue"])) : (u(), y("p", N, a(e.source) + "（书目里找不到，请到【下载】页的官方资料里找）", 1))], 64))), 128))])) : l("", !0),
				v.value.length ? (u(), y("section", P, [
					p("h4", F, [n[6] ||= x("找不到的依赖", -1), p("small", null, a(v.value.length), 1)]),
					p("ul", I, [(u(!0), y(h, null, b(v.value, (e) => (u(), y("li", { key: e }, a(e), 1))), 128))]),
					n[7] ||= p("p", { class: "lib-muted lib-small" }, "自制仓库和官方书目里都没有，这个包可能读不全。", -1)
				])) : l("", !0),
				s.value.length || m.value.length ? (u(), y("section", L, [p("h4", R, [n[8] ||= x("已经装好的依赖", -1), p("small", null, a(s.value.length + m.value.length), 1)]), p("ul", z, [(u(!0), y(h, null, b(s.value, (e) => (u(), y("li", { key: e.source }, a(w(e.file)), 1))), 128)), (u(!0), y(h, null, b(m.value, (e) => (u(), y("li", { key: e.source }, a(e.book?.name ?? e.source), 1))), 128))])])) : l("", !0)
			]),
			o(_, {
				modelValue: C.value,
				"onUpdate:modelValue": n[0] ||= (e) => C.value = e,
				"data-testid": "dependency-dont-ask"
			}, {
				default: i(() => [...n[9] ||= [x("以后下载不再提示（依赖仍会自动一起装）", -1)]]),
				_: 1
			}, 8, ["modelValue"]),
			p("div", he, [p("button", {
				class: "trpg-btn",
				type: "button",
				onClick: n[1] ||= (e) => T(!1)
			}, "取消"), p("button", {
				class: "trpg-btn trpg-btn--primary",
				type: "button",
				"data-autofocus": "",
				onClick: n[2] ||= (e) => T(!0)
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
async function _e(e, t, n, i, a) {
	if (i) return [];
	let o = [];
	for (let t of n) o.push(await e.backend.library.brewDependencyPreview(t.setId, t.url));
	if (!o.some((e) => e.brew.length || e.official.length || e.unknown.length)) return [];
	let s = await r({
		key: `deps:${t}`,
		title: "一起下载的依赖",
		component: v(ge),
		props: (e) => ({
			name: t,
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
async function X(e, t, n, r, i) {
	if (t.some((e) => e.kind === "brew" && !e.docIdLocals.length)) return i.error("找不到这个包的安装记录"), !1;
	if (!t.length) return !1;
	let a = t.every((e) => e.kind === "official"), o = a ? "卸载" : "删除", l = n.length === 1 ? `《${n[0]}》` : `选中的 ${n.length} 项`;
	for (let u = 0; u < 2; u++) try {
		let [s, d] = await Promise.all([e.backend.removalImpactMany(t), e.backend.removalSizes(t).catch(() => null)]), f = Ce(s, t);
		if ((!r || s.packs.some((e) => e.mustRemove) || u > 0 || n.length > 1) && !await c({
			title: `${o}${l}？`,
			message: [
				u > 0 ? "刚才的预览之后资料有变化，下面是重新算的影响。" : "",
				f ? `另一种语言的同一份（${f} 项）也会一起${o}。` : "",
				d?.total == null ? "占用大小暂时算不出。" : a ? `所选文件最多约 ${K(d.total)}，其他资料仍需要的文件会保留。` : `共占用约 ${K(d.total)}。`,
				a ? "之后可以在【下载】页重新下载。" : ""
			].filter(Boolean).join(""),
			sections: Y(s, n),
			confirmLabel: `确认${o}`,
			danger: !0
		})) return !1;
		let p = await e.backend.removalExecuteMany(s);
		return i.success(`已${o}${l}${p.reclaim ? `，腾出约 ${K(p.reclaim.bytes)}` : ""}`), !0;
	} catch (r) {
		let a = r instanceof Error ? r.message : String(r);
		if (u === 0 && /重新预览/.test(a)) continue;
		let c = r.remaining;
		return await s().refresh(e), await W(e, r, `${o}${l}`, i, () => void X(e, c?.length ? c : t, n, !1, i)), !1;
	}
	return !1;
}
function Z(e, t, n, r, i) {
	return X(e, [t], [n], r, i);
}
function Q(e, t, n, r) {
	return X(e, [J(t)], [t.name], n, r);
}
async function $(e, n, r, i) {
	if (!await c({
		title: "复制成我的",
		message: `把《${n.name}》整本复制一份，放进【我的库】成为一个新包：`,
		details: [
			"新包名字后面带「副本」，可以随便改",
			"原书以后更新、卸载都不影响副本",
			"同一本书可以复制多份，每份是一个包"
		],
		confirmLabel: "复制"
	})) return !1;
	let a = t(), o = a.push("status", `正在复制《${n.name}》…大书要十几秒`);
	try {
		let t = w(n.set).codeSet, c;
		if (w(n.set).kind === "official") c = await e.backend.library.custom.saveToMine(t, {
			kind: "source",
			source: n.source
		});
		else {
			let i = await q(e, n);
			if (!i) return a.dismiss(o), r.error("找不到这个包的安装记录"), !1;
			c = await e.backend.library.custom.saveToMine(t, {
				kind: "pack",
				docIdLocal: i.docIdLocal
			});
		}
		return a.dismiss(o), a.push("success", `已复制成我的：${c.full ?? n.name}`, i ? { actions: [{
			label: "打开",
			run: () => i(c.id)
		}] } : void 0), await s().loadPairs(e), !0;
	} catch (e) {
		return a.dismiss(o), console.error("[trpg-assistant] 复制成我的失败", e), r.error(e instanceof Error ? e.message : "复制没有成功"), !1;
	}
}
export { A as _, J as a, ye as c, _e as d, B as f, k as g, oe as h, $ as i, ve as l, W as m, Z as n, xe as o, V as p, X as r, K as s, Q as t, be as u, E as v, T as y };
